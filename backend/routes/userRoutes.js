import express from "express";
import { protect } from "../middleware/authMiddleware.js";
import { authorize } from "../middleware/roleAuth.js";
import {
  enrollCourse,
  getUserProfile,
  getMyLearning,
  getMyLearningCourse,
  markLessonCompleted,
  updateLessonNote,
  trackLessonStudyTime,
  getMyPlanner,
  createPlannerItem,
  deletePlannerItem,
  getMySettings,
  updateMySettings,
  changeMyPassword,
} from "../controllers/userController.js";

const router = express.Router();

router.post("/enroll", protect, authorize(["user"]), enrollCourse);
router.get("/me/learning", protect, authorize(["user"]), getMyLearning);
router.get("/me/learning/:courseId", protect, authorize(["user"]), getMyLearningCourse);
router.post("/me/progress/complete", protect, authorize(["user"]), markLessonCompleted);
router.put("/me/learning/:courseId/lessons/:lessonId/note", protect, authorize(["user"]), updateLessonNote);
router.post("/me/learning/:courseId/lessons/:lessonId/study-time", protect, authorize(["user"]), trackLessonStudyTime);
router.get("/me/planner", protect, authorize(["user"]), getMyPlanner);
router.post("/me/planner", protect, authorize(["user"]), createPlannerItem);
router.delete("/me/planner/:plannerId", protect, authorize(["user"]), deletePlannerItem);
router.get("/me/settings", protect, authorize(["user"]), getMySettings);
router.put("/me/settings", protect, authorize(["user"]), updateMySettings);
router.put("/me/password", protect, authorize(["user"]), changeMyPassword);
router.get("/:id", getUserProfile);

export default router;
