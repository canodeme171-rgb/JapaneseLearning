import express from "express";
import fs from "fs";
import path from "path";
import multer from "multer";
import {
  createOrder,
  getAdminOrders,
  getMyOrders,
  updateOrderStatus,
} from "../controllers/orderController.js";
import { protect } from "../middleware/authMiddleware.js";
import { authorize } from "../middleware/roleAuth.js";

const router = express.Router();

const uploadDir = path.resolve("uploads/payment-proofs");
fs.mkdirSync(uploadDir, { recursive: true });

const storage = multer.diskStorage({
  destination: (req, file, cb) => cb(null, uploadDir),
  filename: (req, file, cb) => {
    const safeName = file.originalname.replace(/[^a-zA-Z0-9._-]/g, "-");
    cb(null, `${Date.now()}-${Math.round(Math.random() * 1e9)}-${safeName}`);
  },
});

const uploadPaymentProof = multer({
  storage,
  limits: { fileSize: 5 * 1024 * 1024 },
  fileFilter: (req, file, cb) => {
    if (!["image/jpeg", "image/png", "image/webp", "application/pdf"].includes(file.mimetype)) {
      return cb(new Error("Payment proof must be a JPG, PNG, WEBP, or PDF file"));
    }

    cb(null, true);
  },
});

router.post("/", protect, uploadPaymentProof.single("paymentProof"), createOrder);
router.get("/me", protect, getMyOrders);
router.get("/admin", protect, authorize(["admin"]), getAdminOrders);
router.patch("/admin/:orderId/status", protect, authorize(["admin"]), updateOrderStatus);

export default router;
