import { Router } from "express";
import { auth } from "../middlewares/authMiddleware.js";
import { createStudyPlan } from "../controllers/aiController.js";

import {
  getCourses,
  createCourse,
  updateCourse,
  deleteCourse,
} from "../controllers/courseController.js";
import {
  getTasksByCourse,
  createTask,
} from "../controllers/taskController.js";

const router = Router();

// Protect all course routes with JWT authentication
router.use(auth);

router.get("/", getCourses);
router.post("/", createCourse);
router.put("/:id", updateCourse);
router.delete("/:id", deleteCourse);

// Nested task routes under a specific course
router.get("/:id/tasks", getTasksByCourse);
router.post("/:id/tasks", createTask);
// AI study plan route
router.post("/:id/plan", createStudyPlan);

export default router;