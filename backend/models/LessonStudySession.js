import mongoose from "mongoose";

const lessonStudySessionSchema = new mongoose.Schema(
  {
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
      index: true,
    },
    courseId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Course",
      required: true,
      index: true,
    },
    lessonId: {
      type: String,
      required: true,
      index: true,
    },
    courseTitle: {
      type: String,
      default: "",
    },
    moduleTitle: {
      type: String,
      default: "",
    },
    lessonTitle: {
      type: String,
      default: "",
    },
    durationSeconds: {
      type: Number,
      required: true,
      min: 1,
    },
    startedAt: {
      type: Date,
      required: true,
    },
    endedAt: {
      type: Date,
      required: true,
    },
  },
  { timestamps: true }
);

lessonStudySessionSchema.index({ courseId: 1, lessonId: 1, createdAt: -1 });

export default mongoose.model("LessonStudySession", lessonStudySessionSchema);
