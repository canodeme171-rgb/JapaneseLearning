import path from "path";
import Course from "../models/Course.js";
import Review from "../models/Review.js";
import User from "../models/User.js";
import { hydrateCourseContent } from "../utils/courseContent.js";

const formatFileSize = (bytes = 0) => {
  if (!bytes) return "0 KB";

  const units = ["B", "KB", "MB", "GB"];
  const exponent = Math.min(Math.floor(Math.log(bytes) / Math.log(1024)), units.length - 1);
  const value = bytes / 1024 ** exponent;

  return `${value >= 10 || exponent === 0 ? value.toFixed(0) : value.toFixed(1)} ${units[exponent]}`;
};

const buildCoursePayload = (data = {}) => ({
  title: data.title,
  description: data.description,
  price: Number(data.price) || 0,
  image: data.image,
  instructor: data.instructor,
  level: data.level,
  duration: data.duration,
  paymentQr: data.paymentQr || null,
  materials: Array.isArray(data.materials) ? data.materials : [],
  modules: Array.isArray(data.modules) ? data.modules : [],
  isFeatured: Boolean(data.isFeatured),
});

const validateCourseStructure = (payload = {}) => {
  const modules = Array.isArray(payload.modules) ? payload.modules : [];

  for (const [moduleIndex, module] of modules.entries()) {
    const lessons = Array.isArray(module.lessons) ? module.lessons : [];
    if (!lessons.length) {
      return `Module ${moduleIndex + 1} must include at least one lesson.`;
    }

    const finalLesson = lessons[lessons.length - 1];
    if (String(finalLesson?.type || "").toLowerCase() !== "quiz") {
      return `Module ${moduleIndex + 1} must end with a quiz lesson.`;
    }

    const invalidQuiz = lessons.find(
      (lesson, lessonIndex) =>
        String(lesson.type || "").toLowerCase() === "quiz" && lessonIndex !== lessons.length - 1
    );

    if (invalidQuiz) {
      return `Module ${moduleIndex + 1} can only have a quiz as the final lesson.`;
    }

    if (Number(finalLesson.quiz?.passingScore) < 80) {
      return `Module ${moduleIndex + 1} quiz passing score must be at least 80%.`;
    }
  }

  return null;
};

const buildCourseQuery = (query = {}) => {
  const filter = {};
  const search = String(query.search || "").trim();

  if (search) {
    filter.$or = [
      { title: { $regex: search, $options: "i" } },
      { description: { $regex: search, $options: "i" } },
      { instructor: { $regex: search, $options: "i" } },
      { level: { $regex: search, $options: "i" } },
    ];
  }

  if (query.level) {
    filter.level = { $regex: String(query.level).trim(), $options: "i" };
  }

  const price = {};
  if (query.minPrice !== undefined && query.minPrice !== "") {
    price.$gte = Number(query.minPrice) || 0;
  }
  if (query.maxPrice !== undefined && query.maxPrice !== "") {
    price.$lte = Number(query.maxPrice) || 0;
  }
  if (Object.keys(price).length) {
    filter.price = price;
  }

  return filter;
};

const buildCourseSort = (sort = "") => {
  if (sort === "price-asc") return { price: 1, createdAt: -1 };
  if (sort === "price-desc") return { price: -1, createdAt: -1 };
  if (sort === "title-asc") return { title: 1 };
  if (sort === "rating-desc") return null;
  return { createdAt: -1 };
};

const getReviewSummaries = async (courseIds = []) => {
  const summaries = await Review.aggregate([
    { $match: { course: { $in: courseIds } } },
    {
      $lookup: {
        from: "users",
        localField: "user",
        foreignField: "_id",
        as: "reviewer",
      },
    },
    { $unwind: "$reviewer" },
    {
      $match: {
        "reviewer.role": "user",
        $expr: { $in: ["$course", "$reviewer.enrolledCourses"] },
      },
    },
    {
      $group: {
        _id: "$course",
        averageRating: { $avg: "$rating" },
        reviewCount: { $sum: 1 },
      },
    },
  ]);

  return new Map(
    summaries.map((item) => [
      item._id.toString(),
      {
        averageRating: Number(item.averageRating.toFixed(1)),
        reviewCount: item.reviewCount,
      },
    ])
  );
};

const attachReviewSummary = async (courses = []) => {
  const hydratedCourses = courses.map((course) => hydrateCourseContent(course));
  const summaryMap = await getReviewSummaries(courses.map((course) => course._id));

  return hydratedCourses.map((course) => ({
    ...course,
    ratingSummary: summaryMap.get(course._id.toString()) || { averageRating: 0, reviewCount: 0 },
  }));
};

const getVisibleCourseReviews = async (courseId) => {
  const reviews = await Review.find({ course: courseId })
    .populate("user", "name email role enrolledCourses")
    .sort({ createdAt: -1 })
    .limit(50);

  return reviews
    .filter(
      (review) =>
        review.user?.role === "user" &&
        (review.user.enrolledCourses || []).some(
          (enrolledCourseId) => enrolledCourseId.toString() === courseId.toString()
        )
    )
    .slice(0, 20);
};

const formatReview = (review) => ({
  _id: review._id,
  rating: review.rating,
  comment: review.comment,
  createdAt: review.createdAt,
  userName: review.user?.name || review.user?.email || "Learner",
});

export const getCourses = async (req, res) => {
  try {
    const filter = buildCourseQuery(req.query);
    const sort = buildCourseSort(req.query.sort);
    let query = Course.find(filter);

    if (sort) {
      query = query.sort(sort);
    }

    const courses = await query;
    let response = await attachReviewSummary(courses);

    if (req.query.sort === "rating-desc") {
      response = response.sort(
        (a, b) =>
          (b.ratingSummary?.averageRating || 0) - (a.ratingSummary?.averageRating || 0) ||
          new Date(b.createdAt || 0) - new Date(a.createdAt || 0)
      );
    }

    res.json(response);
  } catch (error) {
    res.status(500).json({ message: "Error loading course list" });
  }
};

export const getFeaturedCourses = async (req, res) => {
  try {
    let courses = await Course.find({ isFeatured: true }).sort({ createdAt: -1 });

    if (!courses.length) {
      courses = await Course.find().sort({ createdAt: -1 }).limit(3);
    }

    res.json(await attachReviewSummary(courses));
  } catch (error) {
    res.status(500).json({ message: "Error loading featured courses" });
  }
};

export const createCourse = async (req, res) => {
  try {
    const payload = buildCoursePayload(req.body);
    const structureError = validateCourseStructure(payload);
    if (structureError) {
      return res.status(400).json({ message: structureError });
    }

    const newCourse = new Course(payload);

    await newCourse.save();
    const [courseWithSummary] = await attachReviewSummary([newCourse]);
    res.status(201).json(courseWithSummary);
  } catch (error) {
    res.status(500).json({ message: "Error creating course" });
  }
};

export const getCourseById = async (req, res) => {
  try {
    const course = await Course.findById(req.params.id);
    if (!course) {
      return res.status(404).json({ message: "Course not found" });
    }

    const [courseWithSummary] = await attachReviewSummary([course]);
    const reviews = await getVisibleCourseReviews(course._id);

    res.json({
      ...courseWithSummary,
      reviews: reviews.map(formatReview),
    });
  } catch (error) {
    res.status(500).json({ message: "Error loading course details" });
  }
};

export const updateCourse = async (req, res) => {
  try {
    const course = await Course.findById(req.params.id);

    if (!course) {
      return res.status(404).json({ message: "Course not found" });
    }

    const payload = buildCoursePayload({
      ...course.toObject(),
      ...req.body,
      materials: req.body.materials ?? course.materials,
      modules: req.body.modules ?? course.modules,
    });

    const structureError = validateCourseStructure(payload);
    if (structureError) {
      return res.status(400).json({ message: structureError });
    }

    Object.assign(course, payload);
    await course.save();

    const [courseWithSummary] = await attachReviewSummary([course]);
    res.json(courseWithSummary);
  } catch (error) {
    res.status(500).json({ message: "Error updating course" });
  }
};

export const deleteCourse = async (req, res) => {
  try {
    const course = await Course.findById(req.params.id);

    if (!course) {
      return res.status(404).json({ message: "Course not found" });
    }

    await Review.deleteMany({ course: course._id });
    await course.deleteOne();
    res.json({ message: "Course deleted successfully" });
  } catch (error) {
    res.status(500).json({ message: "Error deleting course" });
  }
};

export const uploadCourseVideo = (req, res) => {
  if (!req.file) {
    return res.status(400).json({ message: "Please upload a video file" });
  }

  res.status(201).json({
    message: "Video uploaded successfully",
    video: {
      provider: "direct",
      url: `${req.protocol}://${req.get("host")}/uploads/videos/${req.file.filename}`,
      fileName: req.file.originalname,
      mimeType: req.file.mimetype,
      size: req.file.size,
    },
  });
};

export const uploadCourseMaterial = (req, res) => {
  if (!req.file) {
    return res.status(400).json({ message: "Please upload a material file" });
  }

  const extension = path.extname(req.file.originalname).replace(".", "").toUpperCase();

  res.status(201).json({
    message: "Material uploaded successfully",
    material: {
      name: path.basename(req.file.originalname, path.extname(req.file.originalname)),
      type: extension || req.file.mimetype,
      size: formatFileSize(req.file.size),
      url: `${req.protocol}://${req.get("host")}/uploads/materials/${req.file.filename}`,
      downloadable: true,
      fileName: req.file.originalname,
      mimeType: req.file.mimetype,
    },
  });
};

export const uploadCoursePaymentQr = (req, res) => {
  if (!req.file) {
    return res.status(400).json({ message: "Please upload a QR code image" });
  }

  res.status(201).json({
    message: "Payment QR uploaded successfully",
    paymentQr: {
      url: `${req.protocol}://${req.get("host")}/uploads/payment-qrs/${req.file.filename}`,
      fileName: req.file.originalname,
      mimeType: req.file.mimetype,
      size: req.file.size,
    },
  });
};

export const upsertCourseReview = async (req, res) => {
  try {
    const { id } = req.params;
    const rating = Number(req.body.rating);
    const comment = String(req.body.comment || "").trim();

    if (!Number.isInteger(rating) || rating < 1 || rating > 5) {
      return res.status(400).json({ message: "Rating must be between 1 and 5" });
    }

    if (req.user.role !== "user") {
      return res.status(403).json({ message: "Only learner accounts can review courses" });
    }

    const course = await Course.findById(id);
    if (!course) {
      return res.status(404).json({ message: "Course not found" });
    }

    const user = await User.findById(req.user._id);
    if (!user) {
      return res.status(404).json({ message: "User not found" });
    }

    const isEnrolled = (user.enrolledCourses || []).some(
      (courseId) => courseId.toString() === id.toString()
    );

    if (!isEnrolled) {
      return res.status(403).json({ message: "Only enrolled learners can review this course" });
    }

    await Review.findOneAndUpdate(
      { course: id, user: req.user._id },
      { rating, comment },
      { upsert: true, new: true, runValidators: true, setDefaultsOnInsert: true }
    );

    const [courseWithSummary] = await attachReviewSummary([course]);
    const reviews = await getVisibleCourseReviews(course._id);

    res.json({
      message: "Review saved successfully",
      ratingSummary: courseWithSummary.ratingSummary,
      reviews: reviews.map(formatReview),
    });
  } catch (error) {
    res.status(500).json({ message: "Error saving course review" });
  }
};
