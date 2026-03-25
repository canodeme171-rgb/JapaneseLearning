import express from "express";
import { getAdminStats } from "../controllers/adminController.js";
import { protect } from "../middleware/authMiddleware.js";

const router = express.Router();

// 🧩 Chỉ admin mới có quyền truy cập thống kê
router.get("/stats", protect, getAdminStats);

export default router;
