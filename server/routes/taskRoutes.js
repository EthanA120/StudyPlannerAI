import { Router } from "express";
import { auth } from "../middlewares/authMiddleware.js";
import { updateTask, deleteTask } from "../controllers/taskController.js";

const router = Router();

// Protect all task routes with JWT authentication
router.use(auth);

router.put("/:id", updateTask);
router.delete("/:id", deleteTask);

export default router;