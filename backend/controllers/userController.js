import User from "../models/User.js";
import Course from "../models/Course.js";
import LessonStudySession from "../models/LessonStudySession.js";
import bcrypt from "bcrypt";
import jwt from "jsonwebtoken";
import { hydrateCourseContent } from "../utils/courseContent.js";
import { formatUser } from "../utils/formatters.js";

const getDefaultPreferences = (user = {}) => ({
  learningGoal: user.preferences?.learningGoal || "Improve speaking confidence",
  emailReminders: user.preferences?.emailReminders ?? true,
  weeklyProgressReport: user.preferences?.weeklyProgressReport ?? true,
  quietStudyMode: user.preferences?.quietStudyMode ?? false,
});

const getFlattenedLessons = (course) =>
  (course.modules || []).flatMap((module) =>
    (module.lessons || []).map((lesson) => ({
      ...lesson,
      moduleId: module.id,
      moduleTitle: module.title,
    }))
  );

const calculateQuizScore = (lesson, answers = {}) => {
  const questions = lesson.quiz?.questions || [];
  if (!questions.length) {
    return 100;
  }

  const correctCount = questions.reduce((count, question) => {
    return answers[question.id] === question.correctAnswer ? count + 1 : count;
  }, 0);

  return Math.round((correctCount / questions.length) * 100);
};

const buildLearningCourse = (courseDoc, progressDoc = {}) => {
  const course = hydrateCourseContent(courseDoc);
  const flatLessons = getFlattenedLessons(course);
  const validLessonIds = new Set(flatLessons.map((lesson) => lesson.id));
  const completedLessons = progressDoc.completedLessons || [];
  const completedSet = new Set(completedLessons);
  const totalLessons = flatLessons.length;
  const completedCount = [...completedSet].filter((id) => validLessonIds.has(id)).length;

  let nextLessonId = null;
  let unlocked = true;

  const modules = (course.modules || []).map((module) => {
    const lessons = (module.lessons || []).map((lesson) => {
      let status = "locked";

      if (completedSet.has(lesson.id)) {
        status = "completed";
      } else if (progressDoc.currentLessonId === lesson.id) {
        status = "in_progress";
      } else if (!nextLessonId && unlocked) {
        status = "in_progress";
        nextLessonId = lesson.id;
      } else if (unlocked) {
        status = "locked";
      }

      if (!completedSet.has(lesson.id) && !progressDoc.currentLessonId && !nextLessonId) {
        nextLessonId = lesson.id;
      }

      if (completedSet.has(lesson.id)) {
        unlocked = true;
      } else {
        unlocked = false;
      }

      return {
        ...lesson,
        status,
      };
    });

    const completedInModule = lessons.filter((lesson) => lesson.status === "completed").length;

    return {
      ...module,
      lessons,
      totalLessons: lessons.length,
      completedLessons: completedInModule,
    };
  });

  const effectiveCurrentLesson = progressDoc.currentLessonId || nextLessonId || flatLessons[0]?.id || null;
  const effectiveNextLessonId = flatLessons.find((lesson) => !completedSet.has(lesson.id))?.id || null;
  const progressPercent = totalLessons ? Math.round((completedCount / totalLessons) * 100) : 0;
  const lessonNotes =
    progressDoc.lessonNotes instanceof Map
      ? Object.fromEntries(progressDoc.lessonNotes)
      : progressDoc.lessonNotes || {};

  return {
    id: String(course._id),
    title: course.title,
    subtitle: course.description,
    description: course.description,
    instructor: course.instructor,
    level: course.level,
    duration: course.duration,
    thumbnail: course.image,
    price: course.price,
    materials: course.materials || [],
    modules,
    totalLessons,
    completedLessons: completedCount,
    progressPercent,
    currentLessonId: effectiveCurrentLesson,
    nextLessonId: effectiveNextLessonId,
    enrolledAt: progressDoc.lastAccessedAt || null,
    completedAt: progressDoc.completedAt || null,
    certificate:
      progressPercent === 100
        ? {
            id: `CERT-${String(course._id).slice(-6).toUpperCase()}-${String(progressDoc.course || course._id)
              .slice(-4)
              .toUpperCase()}`,
            issuedAt: progressDoc.completedAt || new Date(),
          }
        : null,
    lessonNotes,
  };
};

const ensureProgressEntry = (user, courseId, courseDoc) => {
  if (!user.courseProgress) {
    user.courseProgress = [];
  }

  let progress = user.courseProgress.find(
    (item) => item.course.toString() === courseId.toString()
  );

  if (!progress) {
    const hydrated = hydrateCourseContent(courseDoc);
    const firstLessonId = hydrated.modules?.[0]?.lessons?.[0]?.id || null;

    progress = {
      course: courseId,
      completedLessons: [],
      currentLessonId: firstLessonId,
      lastAccessedAt: new Date(),
      completedAt: null,
    };

    user.courseProgress.push(progress);
  }

  return progress;
};

export const enrollCourse = async (req, res) => {
  try {
    const userId = req.user._id;
    const { courseId } = req.body;

    const user = await User.findById(userId);
    const course = await Course.findById(courseId);

    if (!user) {
      return res.status(404).json({ message: "User not found" });
    }

    if (!course) {
      return res.status(404).json({ message: "Course not found" });
    }

    if (!user.enrolledCourses) {
      user.enrolledCourses = [];
    }

    if (user.enrolledCourses.some((id) => id.toString() === courseId)) {
      return res.status(400).json({ message: "You are already enrolled in this course" });
    }

    user.enrolledCourses.push(courseId);
    ensureProgressEntry(user, courseId, course);
    await user.save();

    res.json({ message: "Course enrollment successful" });
  } catch (err) {
    res.status(500).json({ message: "Server error during course enrollment" });
  }
};

export const getUserProfile = async (req, res) => {
  try {
    const { id } = req.params;

    const user = await User.findById(id).populate("enrolledCourses");

    if (!user) {
      return res.status(404).json({ message: "User not found" });
    }

    res.json(user);
  } catch (err) {
    res.status(500).json({ message: "Server error while loading user data" });
  }
};

export const getMyLearning = async (req, res) => {
  try {
    const user = await User.findById(req.user._id).populate("enrolledCourses");

    const courses = (user.enrolledCourses || []).map((courseDoc) => {
      const progressDoc = (user.courseProgress || []).find(
        (item) => item.course.toString() === courseDoc._id.toString()
      );

      return buildLearningCourse(courseDoc, progressDoc || {});
    });

    res.json({ courses });
  } catch (error) {
    res.status(500).json({ message: "Server error while loading learning data" });
  }
};

export const getMyLearningCourse = async (req, res) => {
  try {
    const { courseId } = req.params;
    const user = await User.findById(req.user._id).populate("enrolledCourses");

    const courseDoc = user.enrolledCourses.find(
      (course) => course._id.toString() === courseId
    );

    if (!courseDoc) {
      return res.status(404).json({ message: "Course not found in your learning hub" });
    }

    const progressDoc = (user.courseProgress || []).find(
      (item) => item.course.toString() === courseId
    );

    res.json({ course: buildLearningCourse(courseDoc, progressDoc || {}) });
  } catch (error) {
    res.status(500).json({ message: "Server error while loading course workspace" });
  }
};

export const markLessonCompleted = async (req, res) => {
  try {
    const { courseId, lessonId, answers = {} } = req.body;
    const user = await User.findById(req.user._id).populate("enrolledCourses");
    const courseDoc = user.enrolledCourses.find(
      (course) => course._id.toString() === courseId
    );

    if (!courseDoc) {
      return res.status(404).json({ message: "Course not found in your learning hub" });
    }

    const hydratedCourse = hydrateCourseContent(courseDoc);
    const flatLessons = getFlattenedLessons(hydratedCourse);
    const currentIndex = flatLessons.findIndex((lesson) => lesson.id === lessonId);

    if (currentIndex === -1) {
      return res.status(404).json({ message: "Lesson not found" });
    }

    const progress = ensureProgressEntry(user, courseId, courseDoc);
    const completedSet = new Set(progress.completedLessons || []);
    const lesson = flatLessons[currentIndex];
    const previousLesson = flatLessons[currentIndex - 1];

    if (previousLesson && !completedSet.has(previousLesson.id)) {
      return res.status(400).json({
        message: "Please complete the previous lesson before continuing.",
      });
    }

    const lessonModule = (hydratedCourse.modules || []).find((module) =>
      (module.lessons || []).some((item) => item.id === lessonId)
    );
    const moduleLessons = lessonModule?.lessons || [];
    const moduleLessonIndex = moduleLessons.findIndex((item) => item.id === lessonId);
    const isFinalModuleLesson = moduleLessonIndex === moduleLessons.length - 1;

    if (lesson.type === "quiz") {
      if (!isFinalModuleLesson) {
        return res.status(400).json({ message: "Module quizzes must be the final lesson." });
      }

      const incompleteModuleLesson = moduleLessons
        .slice(0, moduleLessonIndex)
        .find((item) => !completedSet.has(item.id));

      if (incompleteModuleLesson) {
        return res.status(400).json({
          message: "Complete all lessons in this module before taking the quiz.",
        });
      }

      const quizScore = calculateQuizScore(lesson, answers);
      const passingScore = Number(lesson.quiz?.passingScore) || 80;
      if (quizScore < passingScore) {
        return res.status(400).json({
          message: `Quiz score ${quizScore}% is below the required ${passingScore}%.`,
          quizScore,
          passingScore,
        });
      }
    }

    if (!progress.completedLessons.includes(lessonId)) {
      progress.completedLessons.push(lessonId);
    }

    const validLessonIds = new Set(flatLessons.map((item) => item.id));
    progress.completedLessons = [...new Set(progress.completedLessons)].filter((id) =>
      validLessonIds.has(id)
    );
    progress.currentLessonId = flatLessons[currentIndex + 1]?.id || lessonId;
    progress.lastAccessedAt = new Date();

    if (progress.completedLessons.length >= flatLessons.length) {
      progress.completedAt = new Date();
      progress.currentLessonId = null;
    }

    await user.save();

    res.json({
      message: "Lesson progress updated successfully",
      course: buildLearningCourse(courseDoc, progress),
    });
  } catch (error) {
    res.status(500).json({ message: "Server error while updating lesson progress" });
  }
};

export const updateLessonNote = async (req, res) => {
  try {
    const { courseId, lessonId } = req.params;
    const { note = "" } = req.body;

    const user = await User.findById(req.user._id).populate("enrolledCourses");
    const courseDoc = user.enrolledCourses.find(
      (course) => course._id.toString() === courseId
    );

    if (!courseDoc) {
      return res.status(404).json({ message: "Course not found in your learning hub" });
    }

    const hydratedCourse = hydrateCourseContent(courseDoc);
    const lesson = getFlattenedLessons(hydratedCourse).find((item) => item.id === lessonId);

    if (!lesson) {
      return res.status(404).json({ message: "Lesson not found" });
    }

    if (!["video", "reading"].includes(lesson.type)) {
      return res.status(400).json({ message: "Notes are only available for video and reading lessons" });
    }

    const progress = ensureProgressEntry(user, courseId, courseDoc);
    if (!progress.lessonNotes) {
      progress.lessonNotes = new Map();
    }

    progress.lessonNotes.set(lessonId, String(note).slice(0, 3000));
    progress.lastAccessedAt = new Date();
    await user.save();

    res.json({
      message: "Lesson note saved successfully",
      note: progress.lessonNotes.get(lessonId) || "",
    });
  } catch (error) {
    res.status(500).json({ message: "Server error while saving lesson note" });
  }
};

export const trackLessonStudyTime = async (req, res) => {
  try {
    const { courseId, lessonId } = req.params;
    const { durationSeconds, startedAt, endedAt } = req.body;
    const seconds = Math.round(Number(durationSeconds) || 0);

    if (seconds < 3) {
      return res.json({ message: "Study time ignored because it was too short." });
    }

    const user = await User.findById(req.user._id).populate("enrolledCourses");
    const courseDoc = user.enrolledCourses.find(
      (course) => course._id.toString() === courseId
    );

    if (!courseDoc) {
      return res.status(404).json({ message: "Course not found in your learning hub" });
    }

    const hydratedCourse = hydrateCourseContent(courseDoc);
    const lesson = getFlattenedLessons(hydratedCourse).find((item) => item.id === lessonId);

    if (!lesson) {
      return res.status(404).json({ message: "Lesson not found" });
    }

    const cappedSeconds = Math.min(seconds, 4 * 60 * 60);

    await LessonStudySession.create({
      userId: req.user._id,
      courseId,
      lessonId,
      courseTitle: hydratedCourse.title,
      moduleTitle: lesson.moduleTitle,
      lessonTitle: lesson.title,
      durationSeconds: cappedSeconds,
      startedAt: startedAt ? new Date(startedAt) : new Date(Date.now() - cappedSeconds * 1000),
      endedAt: endedAt ? new Date(endedAt) : new Date(),
    });

    res.status(201).json({
      message: "Lesson study time tracked successfully",
      durationSeconds: cappedSeconds,
    });
  } catch (error) {
    console.error("Error tracking lesson study time:", error);
    res.status(500).json({ message: "Server error while tracking lesson study time" });
  }
};

export const getMyPlanner = async (req, res) => {
  try {
    const user = await User.findById(req.user._id).populate("planner.course", "title");
    res.json({ planner: user.planner || [] });
  } catch (error) {
    res.status(500).json({ message: "Server error while loading planner" });
  }
};

export const createPlannerItem = async (req, res) => {
  try {
    const { title, date, time, duration, note, courseId } = req.body;
    const user = await User.findById(req.user._id);

    if (!user.planner) {
      user.planner = [];
    }

    user.planner.push({
      title,
      date,
      time,
      duration: Number(duration) || 45,
      note: note || "",
      course: courseId || null,
    });

    await user.save();
    await user.populate("planner.course", "title");

    res.status(201).json({
      message: "Planner item created successfully",
      planner: user.planner,
    });
  } catch (error) {
    res.status(500).json({ message: "Server error while creating planner item" });
  }
};

export const deletePlannerItem = async (req, res) => {
  try {
    const { plannerId } = req.params;
    const user = await User.findById(req.user._id);

    user.planner = (user.planner || []).filter((item) => item._id.toString() !== plannerId);
    await user.save();
    await user.populate("planner.course", "title");

    res.json({
      message: "Planner item deleted successfully",
      planner: user.planner,
    });
  } catch (error) {
    res.status(500).json({ message: "Server error while deleting planner item" });
  }
};

export const getMySettings = async (req, res) => {
  try {
    const user = await User.findById(req.user._id).select("-password");

    if (!user) {
      return res.status(404).json({ message: "User not found" });
    }

    res.json({
      profile: formatUser(user),
      preferences: getDefaultPreferences(user),
    });
  } catch (error) {
    res.status(500).json({ message: "Server error while loading settings" });
  }
};

export const updateMySettings = async (req, res) => {
  try {
    const { learningGoal, emailReminders, weeklyProgressReport, quietStudyMode } = req.body;
    const user = await User.findById(req.user._id);

    if (!user) {
      return res.status(404).json({ message: "User not found" });
    }

    user.preferences = {
      ...getDefaultPreferences(user),
      ...(typeof learningGoal === "string" ? { learningGoal: learningGoal.trim() || "Improve speaking confidence" } : {}),
      ...(typeof emailReminders === "boolean" ? { emailReminders } : {}),
      ...(typeof weeklyProgressReport === "boolean" ? { weeklyProgressReport } : {}),
      ...(typeof quietStudyMode === "boolean" ? { quietStudyMode } : {}),
    };

    await user.save();

    res.json({
      message: "Settings updated successfully",
      profile: formatUser(user),
      preferences: getDefaultPreferences(user),
    });
  } catch (error) {
    res.status(500).json({ message: "Server error while updating settings" });
  }
};

export const changeMyPassword = async (req, res) => {
  try {
    const { currentPassword, newPassword, confirmPassword } = req.body;

    if (!currentPassword || !newPassword || !confirmPassword) {
      return res.status(400).json({ message: "Please fill in all password fields" });
    }

    if (newPassword.length < 6) {
      return res.status(400).json({ message: "New password must be at least 6 characters" });
    }

    if (newPassword !== confirmPassword) {
      return res.status(400).json({ message: "New passwords do not match" });
    }

    const user = await User.findById(req.user._id);

    if (!user) {
      return res.status(404).json({ message: "User not found" });
    }

    const isMatch = await bcrypt.compare(currentPassword, user.password);
    if (!isMatch) {
      return res.status(400).json({ message: "Current password is incorrect" });
    }

    const isSamePassword = await bcrypt.compare(newPassword, user.password);
    if (isSamePassword) {
      return res.status(400).json({ message: "New password must be different from the current password" });
    }

    user.password = await bcrypt.hash(newPassword, 10);
    await user.save();

    res.json({ message: "Password changed successfully" });
  } catch (error) {
    res.status(500).json({ message: "Server error while changing password" });
  }
};
