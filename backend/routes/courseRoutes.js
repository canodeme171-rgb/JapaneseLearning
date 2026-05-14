import express from "express";
import fs from "fs";
import multer from "multer";
import path from "path";
import {
  getCourses,
  getFeaturedCourses,
  getCourseById,
  createCourse,
  updateCourse,
  deleteCourse,
  uploadCourseVideo,
  uploadCourseMaterial,
  uploadCoursePaymentQr,
  upsertCourseReview,
} from "../controllers/courseController.js";
import { protect } from "../middleware/authMiddleware.js";
import { authorize } from "../middleware/roleAuth.js";

const router = express.Router();

const uploadDir = path.resolve("uploads/videos");
fs.mkdirSync(uploadDir, { recursive: true });
const materialUploadDir = path.resolve("uploads/materials");
fs.mkdirSync(materialUploadDir, { recursive: true });
const paymentQrUploadDir = path.resolve("uploads/payment-qrs");
fs.mkdirSync(paymentQrUploadDir, { recursive: true });

const videoStorage = multer.diskStorage({
  destination: (req, file, cb) => cb(null, uploadDir),
  filename: (req, file, cb) => {
    const safeName = file.originalname.replace(/[^a-zA-Z0-9._-]/g, "-");
    cb(null, `${Date.now()}-${safeName}`);
  },
});

const uploadVideo = multer({
  storage: videoStorage,
  limits: { fileSize: 500 * 1024 * 1024 },
  fileFilter: (req, file, cb) => {
    if (!["video/mp4", "video/webm", "video/ogg", "video/quicktime"].includes(file.mimetype)) {
      return cb(new Error("Lesson video must be an MP4, WEBM, OGG, or MOV file"));
    }
    cb(null, true);
  },
});

const materialStorage = multer.diskStorage({
  destination: (req, file, cb) => cb(null, materialUploadDir),
  filename: (req, file, cb) => {
    const safeName = file.originalname.replace(/[^a-zA-Z0-9._-]/g, "-");
    cb(null, `${Date.now()}-${safeName}`);
  },
});

const uploadMaterial = multer({
  storage: materialStorage,
  limits: { fileSize: 100 * 1024 * 1024 },
  fileFilter: (req, file, cb) => {
    const allowedMimeTypes = [
      "application/pdf",
      "application/msword",
      "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
      "application/vnd.ms-excel",
      "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
      "application/vnd.ms-powerpoint",
      "application/vnd.openxmlformats-officedocument.presentationml.presentation",
      "application/zip",
      "application/x-zip-compressed",
      "text/plain",
      "text/csv",
      "image/jpeg",
      "image/png",
      "audio/mpeg",
      "audio/wav",
    ];

    if (!allowedMimeTypes.includes(file.mimetype)) {
      return cb(new Error("Material must be a PDF, Word, Excel, PowerPoint, ZIP, text, image, or audio file"));
    }

    cb(null, true);
  },
});

const paymentQrStorage = multer.diskStorage({
  destination: (req, file, cb) => cb(null, paymentQrUploadDir),
  filename: (req, file, cb) => {
    const safeName = file.originalname.replace(/[^a-zA-Z0-9._-]/g, "-");
    cb(null, `${Date.now()}-${safeName}`);
  },
});

const uploadPaymentQr = multer({
  storage: paymentQrStorage,
  limits: { fileSize: 5 * 1024 * 1024 },
  fileFilter: (req, file, cb) => {
    if (!["image/jpeg", "image/png", "image/webp"].includes(file.mimetype)) {
      return cb(new Error("Payment QR must be a JPG, PNG, or WEBP image"));
    }

    cb(null, true);
  },
});

router.get("/", getCourses);
router.get("/featured", getFeaturedCourses);
router.post("/", protect, authorize(["admin"]), createCourse);
router.post(
  "/uploads/video",
  protect,
  authorize(["admin"]),
  uploadVideo.single("video"),
  uploadCourseVideo
);
router.post(
  "/uploads/material",
  protect,
  authorize(["admin"]),
  uploadMaterial.single("material"),
  uploadCourseMaterial
);
router.post(
  "/uploads/payment-qr",
  protect,
  authorize(["admin"]),
  uploadPaymentQr.single("paymentQr"),
  uploadCoursePaymentQr
);
router
  .route("/:id")
  .get(getCourseById)
  .put(protect, authorize(["admin"]), updateCourse)
  .delete(protect, authorize(["admin"]), deleteCourse);
router.post("/:id/reviews", protect, upsertCourseReview);

export default router;
