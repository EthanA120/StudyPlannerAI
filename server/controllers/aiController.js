import { Course } from "../models/Course.js";
import { generateStudyPlan } from "../services/aiService.js";
import handleServerError from "../utils/errorHandler.js";

/**
 * POST /api/courses/:id/plan
 * Generates AI study plan suggestions for a specific course.
 * Does NOT automatically save the tasks to the database.
 */
export const createStudyPlan = async (req, res) => {
  try {
    const { id: courseId } = req.params;
    const { goal, availableHours } = req.body;

    // 1. Verify course exists and belongs to the authenticated user
    const course = await Course.findOne({ _id: courseId, userId: req.user._id });
    if (!course) {
      return res.status(404).json({ message: "Course not found." });
    }

    // 2. Validate user input
    if (!goal || typeof goal !== "string" || !goal.trim()) {
      return res.status(400).json({ message: "Study goal is required." });
    }

    const hours = Number(availableHours);
    if (!Number.isFinite(hours) || hours <= 0) {
      return res.status(400).json({ message: "Available hours must be a positive number." });
    }

    // 3. Call the AI service
    const suggestions = await generateStudyPlan(course.name, goal.trim(), hours);

    return res.status(200).json({
      courseId: course._id,
      courseName: course.name,
      goal: goal.trim(),
      availableHours: hours,
      suggestions,
    });
  } catch (err) {
    // Handle AI-specific errors cleanly without crashing the rest of the server
    if (
      err.message.includes("OPENAI_API_KEY") ||
      err.message.includes("AI service") ||
      err.message.includes("Empty response")
    ) {
      console.error("AI Plan Error:", err.message);
      return res.status(502).json({
        message: "Failed to generate study plan. Please try again later.",
      });
    }

    return handleServerError(res, err);
  }
};