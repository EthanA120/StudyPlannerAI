import { Course } from "../models/Course.js";
import { Task } from "../models/Task.js";
import handleServerError from "../utils/errorHandler.js";

/**
 * GET /api/courses/:id/tasks
 * Returns all tasks for a specific course (after verifying ownership).
 */
export const getTasksByCourse = async (req, res) => {
  try {
    const { id: courseId } = req.params;

    // Verify that the course exists and belongs to the logged-in user
    const course = await Course.findOne({ _id: courseId, userId: req.user._id });
    if (!course) {
      return res.status(404).json({ message: "Course not found." });
    }

    const tasks = await Task.find({ courseId }).sort({ dueDate: 1 });
    return res.status(200).json(tasks);
  } catch (err) {
    return handleServerError(res, err);
  }
};

/**
 * POST /api/courses/:id/tasks
 * Creates a new task under the specified course.
 */
export const createTask = async (req, res) => {
  try {
    const { id: courseId } = req.params;
    const { title, description, dueDate } = req.body;

    // Verify course ownership
    const course = await Course.findOne({ _id: courseId, userId: req.user._id });
    if (!course) {
      return res.status(404).json({ message: "Course not found." });
    }

    if (!title || !title.trim()) {
      return res.status(400).json({ message: "Task title is required." });
    }

    if (!dueDate || isNaN(Date.parse(dueDate))) {
      return res.status(400).json({ message: "A valid due date is required." });
    }

    const task = new Task({
      title: title.trim(),
      description: description ? description.trim() : "",
      dueDate: new Date(dueDate),
      completed: false,
      courseId: course._id,
    });

    await task.save();
    return res.status(201).json(task);
  } catch (err) {
    return handleServerError(res, err);
  }
};

/**
 * PUT /api/tasks/:id
 * Updates task details or completion status (after verifying course ownership).
 */
export const updateTask = async (req, res) => {
  try {
    const { id } = req.params;
    const { title, description, dueDate, completed } = req.body;

    const task = await Task.findById(id);
    if (!task) {
      return res.status(404).json({ message: "Task not found." });
    }

    // Verify that the user owns the course this task belongs to
    const course = await Course.findOne({ _id: task.courseId, userId: req.user._id });
    if (!course) {
      return res.status(404).json({ message: "Task not found." });
    }

    if (title !== undefined) {
      if (!title.trim()) {
        return res.status(400).json({ message: "Task title cannot be empty." });
      }
      task.title = title.trim();
    }

    if (description !== undefined) {
      task.description = description.trim();
    }

    if (dueDate !== undefined) {
      if (isNaN(Date.parse(dueDate))) {
        return res.status(400).json({ message: "Invalid due date." });
      }
      task.dueDate = new Date(dueDate);
    }

    if (completed !== undefined) {
      task.completed = Boolean(completed);
    }

    // Note: courseId is intentionally NOT updated here so tasks cannot be moved between courses
    await task.save();
    return res.status(200).json(task);
  } catch (err) {
    return handleServerError(res, err);
  }
};

/**
 * DELETE /api/tasks/:id
 * Deletes a task (after verifying course ownership).
 */
export const deleteTask = async (req, res) => {
  try {
    const { id } = req.params;

    const task = await Task.findById(id);
    if (!task) {
      return res.status(404).json({ message: "Task not found." });
    }

    const course = await Course.findOne({ _id: task.courseId, userId: req.user._id });
    if (!course) {
      return res.status(404).json({ message: "Task not found." });
    }

    await task.deleteOne();
    return res.status(200).json({ message: "Task deleted successfully." });
  } catch (err) {
    return handleServerError(res, err);
  }
};