import express from "express";
import { getAdminStats, getCourseStats, getUsersWithStats, getUserDetail } from "../controllers/adminController.js";
import { protect } from "../middleware/authMiddleware.js";
import { authorize } from "../middleware/roleAuth.js";

const router = express.Router();

// 🧩 Only admin can access dashboard statistics
router.get("/stats", protect, authorize(["admin"]), getAdminStats);

// 📊 Get course statistics (enrollments, revenue)
router.get("/courses/stats", protect, authorize(["admin"]), getCourseStats);

// 👥 Get all users with stats
router.get("/users/stats", protect, authorize(["admin"]), getUsersWithStats);

// 👤 Get specific user details
router.get("/users/:userId", protect, authorize(["admin"]), getUserDetail);

export default router;
