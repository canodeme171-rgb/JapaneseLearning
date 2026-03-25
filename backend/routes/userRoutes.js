import express from "express";
import { protect } from "../middleware/authMiddleware.js";
import {
  registerUser,
  loginUser,
  enrollCourse,
  getUserProfile
} from "../controllers/userController.js";

const router = express.Router();

// Đăng ký
router.post("/register", registerUser);

// Đăng nhập
router.post("/login", loginUser);

// Đăng ký khóa học
router.post("/enroll", protect, enrollCourse);

// Lấy thông tin user
router.get("/:id", getUserProfile);

export default router;
