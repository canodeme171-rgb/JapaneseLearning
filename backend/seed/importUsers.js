import mongoose from "mongoose";
import dotenv from "dotenv";
import bcrypt from "bcrypt";
import User from "../models/User.js";
import Course from "../models/Course.js";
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
  currentLessonId: completedLessons.length ? completedLessons[completedLessons.length - 1] : getFirstLessonId(course),
  lastAccessedAt: new Date(),
  completedAt: null,
  lessonNotes: {},
});

const importData = async () => {
  try {
    await mongoose.connect(process.env.MONGO_URI || DEFAULT_MONGO_URI);

    const courses = await Course.find();
    const coursesByTitle = new Map(courses.map((course) => [course.title, course]));

    await User.deleteMany();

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

    await User.insertMany(userDocs);

    console.log("Import users thanh cong!");
    process.exit();
  } catch (error) {
    console.error("Import users that bai:", error);
    process.exit(1);
  }
};

importData();
