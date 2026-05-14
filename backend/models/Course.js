import mongoose from "mongoose";

const resourceSchema = new mongoose.Schema(
  {
    id: String,
    name: String,
    type: String,
    size: String,
    url: String,
    downloadable: { type: Boolean, default: true },
  },
  { _id: false }
);

const quizOptionSchema = new mongoose.Schema(
  {
    id: String,
    text: String,
  },
  { _id: false }
);

const quizQuestionSchema = new mongoose.Schema(
  {
    id: String,
    question: String,
    type: String,
    options: [quizOptionSchema],
    correctAnswer: mongoose.Schema.Types.Mixed,
    explanation: String,
  },
  { _id: false }
);

const quizSchema = new mongoose.Schema(
  {
    passingScore: Number,
    timeLimitMinutes: { type: Number, default: 10 },
    questions: [quizQuestionSchema],
  },
  { _id: false }
);

const videoSchema = new mongoose.Schema(
  {
    provider: String,
    url: String,
    embedUrl: String,
    transcript: String,
  },
  { _id: false }
);

const readingSchema = new mongoose.Schema(
  {
    body: String,
    url: String,
    fileName: String,
    fileType: String,
  },
  { _id: false }
);

const paymentQrSchema = new mongoose.Schema(
  {
    url: String,
    fileName: String,
    mimeType: String,
    size: Number,
  },
  { _id: false }
);

const lessonSchema = new mongoose.Schema(
  {
    id: String,
    title: String,
    type: String,
    slug: String,
    status: { type: String, default: "published" },
    order: Number,
    duration: String,
    thumbnail: String,
    objective: String,
    shortDescription: String,
    description: String,
    content: String,
    keyTakeaways: [String],
    video: videoSchema,
    reading: readingSchema,
    quiz: quizSchema,
    notesPrompt: String,
    isPreview: { type: Boolean, default: false },
  },
  { _id: false }
);

const moduleSchema = new mongoose.Schema(
  {
    id: String,
    title: String,
    description: String,
    order: Number,
    lessons: [lessonSchema],
  },
  { _id: false }
);

const courseSchema = new mongoose.Schema({
  title: String,
  description: String,
  price: Number,
  image: String,
  instructor: String,
  level: String,
  duration: String,
  paymentQr: paymentQrSchema,
  isFeatured: { type: Boolean, default: false },
  materials: [resourceSchema],
  modules: [moduleSchema],
  createdAt: { type: Date, default: Date.now },
});

export default mongoose.model("Course", courseSchema);
