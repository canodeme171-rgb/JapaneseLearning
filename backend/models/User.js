import mongoose from "mongoose";

const progressSchema = new mongoose.Schema(
  {
    course: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Course",
      required: true,
    },
    completedLessons: {
      type: [String],
      default: [],
    },
    currentLessonId: {
      type: String,
      default: null,
    },
    lastAccessedAt: {
      type: Date,
      default: null,
    },
    completedAt: {
      type: Date,
      default: null,
    },
    lessonNotes: {
      type: Map,
      of: String,
      default: {},
    },
  },
  { _id: false }
);

const plannerSchema = new mongoose.Schema(
  {
    title: { type: String, required: true },
    date: { type: String, required: true },
    time: { type: String, required: true },
    duration: { type: Number, default: 45 },
    note: { type: String, default: "" },
    course: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Course",
      default: null,
    },
  },
  { timestamps: true }
);

const preferencesSchema = new mongoose.Schema(
  {
    learningGoal: { type: String, default: "Improve speaking confidence" },
    emailReminders: { type: Boolean, default: true },
    weeklyProgressReport: { type: Boolean, default: true },
    quietStudyMode: { type: Boolean, default: false },
  },
  { _id: false }
);

const userSchema = new mongoose.Schema({
  name: { type: String, required: true },
  email: { type: String, required: true, unique: true },
  password: { type: String, required: true },

  role: { type: String, enum: ["user", "admin"], default: "user" },

  // Courses the user has enrolled in
  enrolledCourses: [
    {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Course",
    }
  ],
  courseProgress: {
    type: [progressSchema],
    default: [],
  },
  planner: {
    type: [plannerSchema],
    default: [],
  },
  preferences: {
    type: preferencesSchema,
    default: () => ({}),
  },

  createdAt: { type: Date, default: Date.now },
});

export default mongoose.model("User", userSchema);
