import mongoose from "mongoose";
import dotenv from "dotenv";
import bcrypt from "bcrypt";
import Course from "../models/Course.js";
import User from "../models/User.js";
import Order from "../models/Order.js";
import Review from "../models/Review.js";
import LessonStudySession from "../models/LessonStudySession.js";
import courses from "./courses.js";
import users from "./users.js";
import { hydrateCourseContent } from "../utils/courseContent.js";

dotenv.config();

const DEFAULT_MONGO_URI = "mongodb://127.0.0.1:27017/e_learning";

const getFirstLessonId = (course) => {
  const hydratedCourse = hydrateCourseContent(course);
  return hydratedCourse.modules?.[0]?.lessons?.[0]?.id || null;
};

const buildProgress = (course, completedLessons = []) => ({
  course: course._id,
  completedLessons,
  currentLessonId: completedLessons.length
    ? completedLessons[completedLessons.length - 1]
    : getFirstLessonId(course),
  lastAccessedAt: new Date(),
  completedAt: null,
  lessonNotes: {},
});

const findLesson = (course, lessonId) => {
  const hydratedCourse = hydrateCourseContent(course);

  return (hydratedCourse.modules || [])
    .flatMap((module) =>
      (module.lessons || []).map((lesson) => ({
        ...lesson,
        moduleTitle: module.title,
      }))
    )
    .find((lesson) => lesson.id === lessonId);
};

const buildStudySession = ({ user, course, lessonId, seconds, daysAgo = 1 }) => {
  const lesson = findLesson(course, lessonId);
  if (!lesson) return null;

  const endedAt = new Date(Date.now() - daysAgo * 24 * 60 * 60 * 1000);
  const startedAt = new Date(endedAt.getTime() - seconds * 1000);

  return {
    userId: user._id,
    courseId: course._id,
    lessonId,
    courseTitle: course.title,
    moduleTitle: lesson.moduleTitle,
    lessonTitle: lesson.title,
    durationSeconds: seconds,
    startedAt,
    endedAt,
  };
};

const restoreDatabase = async () => {
  try {
    await mongoose.connect(process.env.MONGO_URI || DEFAULT_MONGO_URI);

    await Promise.all([
      Course.deleteMany(),
      User.deleteMany(),
      Order.deleteMany(),
      Review.deleteMany(),
      LessonStudySession.deleteMany(),
    ]);

    const courseDocs = await Course.insertMany(courses);
    const coursesByTitle = new Map(courseDocs.map((course) => [course.title, course]));

    const userDocs = await Promise.all(
      users.map(async (user) => {
        const enrolledCourses = user.enrolledCourseTitles
          .map((title) => coursesByTitle.get(title))
          .filter(Boolean);

        return {
          name: user.name,
          email: user.email,
          password: await bcrypt.hash(user.password, 10),
          role: user.role,
          enrolledCourses: enrolledCourses.map((course) => course._id),
          courseProgress: enrolledCourses.map((course) =>
            buildProgress(course, user.completedLessonsByCourse[course.title] || [])
          ),
          preferences: {
            learningGoal: "Improve speaking confidence",
            emailReminders: true,
            weeklyProgressReport: true,
            quietStudyMode: false,
          },
        };
      })
    );

    const insertedUsers = await User.insertMany(userDocs);
    const admin = insertedUsers.find((user) => user.role === "admin");
    const student = insertedUsers.find((user) => user.role === "user");

    const paidAt = new Date();
    const orderDocs = student
      ? await Order.insertMany(
          courseDocs.map((course, index) => ({
            userId: student._id,
            courseId: course._id,
            amount: course.price,
            status: "paid",
            paymentMethod: "manual",
            paymentReference: `RESTORE-${index + 1}`,
            payerName: student.name,
            verifiedBy: admin?._id || null,
            verifiedAt: paidAt,
            paidAt,
            note: "Sample restored paid order",
          }))
        )
      : [];

    if (student) {
      await Review.insertMany(
        courseDocs.map((course, index) => ({
          course: course._id,
          user: student._id,
          rating: index === 0 ? 5 : 4,
          comment: "Sample review restored for testing course ratings.",
        }))
      );

      const sessions = [
        buildStudySession({
          user: student,
          course: courseDocs[0],
          lessonId: "alphabet-foundation",
          seconds: 900,
          daysAgo: 3,
        }),
        buildStudySession({
          user: student,
          course: courseDocs[0],
          lessonId: "survival-phrases",
          seconds: 720,
          daysAgo: 2,
        }),
        buildStudySession({
          user: student,
          course: courseDocs[1],
          lessonId: "basic-sentence-order",
          seconds: 840,
          daysAgo: 1,
        }),
      ].filter(Boolean);

      if (sessions.length) {
        await LessonStudySession.insertMany(sessions);
      }
    }

    await Promise.all([
      Course.createCollection(),
      User.createCollection(),
      Order.createCollection(),
      Review.createCollection(),
      LessonStudySession.createCollection(),
    ]);

    console.log("Database restored successfully.");
    console.log(`Courses: ${courseDocs.length}`);
    console.log(`Users: ${insertedUsers.length}`);
    console.log(`Orders: ${orderDocs.length}`);
    console.log(`Reviews: ${student ? courseDocs.length : 0}`);
    console.log("Login accounts:");
    console.log("  Admin: admin@example.com / 123456");
    console.log("  Student: student@example.com / 123456");
  } catch (error) {
    console.error("Database restore failed:", error);
    process.exitCode = 1;
  } finally {
    await mongoose.disconnect();
  }
};

restoreDatabase();
