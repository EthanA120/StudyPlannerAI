import { Course } from "../models/Course.js";
import { Task } from "../models/Task.js";
import handleServerError from "../utils/errorHandler.js";

/**
 * GET /api/courses
 * Returns all courses belonging to the authenticated user.
 */
export const getCourses = async (req, res) => {
  try {
    const courses = await Course.find({ userId: req.user._id }).sort({ createdAt: -1 });
    return res.status(200).json(courses);
  } catch (err) {
    return handleServerError(res, err);
  }
};

/**
 * POST /api/courses
 * Creates a new course owned by the authenticated user.
 */
export const createCourse = async (req, res) => {
  try {
    const { name, description } = req.body;

    if (!name || !name.trim()) {
      return res.status(400).json({ message: "Course name is required." });
    }

    // Set userId from the authenticated token, never from req.body
    const course = new Course({
      name: name.trim(),
      description: description ? description.trim() : "",
      userId: req.user._id,
    });

    await course.save();
    return res.status(201).json(course);
  } catch (err) {
    return handleServerError(res, err);
  }
};

/**
 * PUT /api/courses/:id
 * Updates a course's name or description if owned by the authenticated user.
 */
export const updateCourse = async (req, res) => {
  try {
    const { id } = req.params;
    const { name, description } = req.body;

    const course = await Course.findOne({ _id: id, userId: req.user._id });
    if (!course) {
      return res.status(404).json({ message: "Course not found." });
    }

    if (name !== undefined) {
      if (!name.trim()) {
        return res.status(400).json({ message: "Course name cannot be empty." });
      }
      course.name = name.trim();
    }

    if (description !== undefined) {
      course.description = description.trim();
    }

    await course.save();
    return res.status(200).json(course);
  } catch (err) {
    return handleServerError(res, err);
  }
};

/**
 * DELETE /api/courses/:id
 * Deletes a course and all its associated tasks if owned by the authenticated user.
 */
export const deleteCourse = async (req, res) => {
  try {
    const { id } = req.params;

    const course = await Course.findOne({ _id: id, userId: req.user._id });
    if (!course) {
      return res.status(404).json({ message: "Course not found." });
    }

    // Delete all tasks linked to this course first (cascade delete)
    await Task.deleteMany({ courseId: course._id });
    await course.deleteOne();

    return res.status(200).json({ message: "Course and its tasks deleted successfully." });
  } catch (err) {
    return handleServerError(res, err);
  }
};