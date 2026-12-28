import { useEffect, useState, useCallback } from "react";
import { Link, useParams } from "react-router-dom";
import { apiRequest } from "../api/apiClient.js";

export const CoursePage = () => {
  const { id: courseId } = useParams();

  const [course, setCourse] = useState(null);
  const [tasks, setTasks] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState("");

  // Task form state
  const [editingTaskId, setEditingTaskId] = useState(null);
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [dueDate, setDueDate] = useState("");

  // AI Study Plan state
  const [goal, setGoal] = useState("");
  const [availableHours, setAvailableHours] = useState("");
  const [aiSuggestions, setAiSuggestions] = useState([]);
  const [aiLoading, setAiLoading] = useState(false);
  const [aiError, setAiError] = useState("");
  const [suggestionDates, setSuggestionDates] = useState({});

  const loadCourseAndTasks = useCallback(async () => {
    setIsLoading(true);
    setError("");
    try {
      const [coursesData, tasksData] = await Promise.all([
        apiRequest("/courses"),
        apiRequest(`/courses/${courseId}/tasks`),
      ]);
      const foundCourse = coursesData.find((c) => c._id === courseId);
      setCourse(foundCourse || null);
      setTasks(tasksData);
    } catch (err) {
      setError(err.message);
    } finally {
      setIsLoading(false);
    }
  }, [courseId]);

  useEffect(() => {
    loadCourseAndTasks();
  }, [loadCourseAndTasks]);

  const handleSubmitTask = async (e) => {
    e.preventDefault();
    setError("");

    if (!title.trim() || !dueDate) {
      setError("Task title and due date are required.");
      return;
    }

    try {
      if (editingTaskId) {
        await apiRequest(`/tasks/${editingTaskId}`, {
          method: "PUT",
          body: JSON.stringify({ title, description, dueDate }),
        });
      } else {
        await apiRequest(`/courses/${courseId}/tasks`, {
          method: "POST",
          body: JSON.stringify({ title, description, dueDate }),
        });
      }

      setEditingTaskId(null);
      setTitle("");
      setDescription("");
      setDueDate("");
      await loadCourseAndTasks();
    } catch (err) {
      setError(err.message);
    }
  };

  const handleEditTask = (task) => {
    setEditingTaskId(task._id);
    setTitle(task.title);
    setDescription(task.description || "");
    setDueDate(task.dueDate ? task.dueDate.slice(0, 10) : "");
  };

  const handleToggleCompleted = async (task) => {
    setError("");
    try {
      await apiRequest(`/tasks/${task._id}`, {
        method: "PUT",
        body: JSON.stringify({ completed: !task.completed }),
      });
      await loadCourseAndTasks();
    } catch (err) {
      setError(err.message);
    }
  };

  const handleDeleteTask = async (taskId) => {
    setError("");
    try {
      await apiRequest(`/tasks/${taskId}`, { method: "DELETE" });
      await loadCourseAndTasks();
    } catch (err) {
      setError(err.message);
    }
  };

  const handleGeneratePlan = async (e) => {
    e.preventDefault();
    setAiError("");
    setAiSuggestions([]);

    const hours = Number(availableHours);
    if (!goal.trim() || !Number.isFinite(hours) || hours <= 0) {
      setAiError("Please enter a valid goal and a positive number of hours.");
      return;
    }

    setAiLoading(true);
    try {
      const data = await apiRequest(`/courses/${courseId}/plan`, {
        method: "POST",
        body: JSON.stringify({ goal: goal.trim(), availableHours: hours }),
      });
      setAiSuggestions(data.suggestions || []);
      setSuggestionDates({});
    } catch (err) {
      setAiError(err.message);
    } finally {
      setAiLoading(false);
    }
  };

  const handleSaveSuggestion = async (suggestion, index) => {
    const selectedDate = suggestionDates[index];
    if (!selectedDate) {
      setAiError("Please choose a due date before adding this suggestion.");
      return;
    }

    setAiError("");
    try {
      await apiRequest(`/courses/${courseId}/tasks`, {
        method: "POST",
        body: JSON.stringify({
          title: suggestion.title,
          description: `${suggestion.description} (Est. ${suggestion.estimatedHours}h)`,
          dueDate: selectedDate,
        }),
      });
      // Remove the added suggestion from the list and refresh tasks
      setAiSuggestions((prev) => prev.filter((_, i) => i !== index));
      await loadCourseAndTasks();
    } catch (err) {
      setAiError(err.message);
    }
  };

  return (
    <div className="container">
      <header className="header">
        <div>
          <Link to="/" className="back-link">
            ← Back to Dashboard
          </Link>
          <h1>{course ? course.name : "Course"}</h1>
          {course?.description && <p className="muted">{course.description}</p>}
        </div>
      </header>

      {error && <div className="alert error">{error}</div>}

      {/* Add / Edit Task form */}
      <section className="card">
        <h2>{editingTaskId ? "Edit Task" : "Add New Task"}</h2>
        <form onSubmit={handleSubmitTask} className="form inline-form">
          <input
            type="text"
            placeholder="Task title"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            required
          />
          <input
            type="text"
            placeholder="Task description"
            value={description}
            onChange={(e) => setDescription(e.target.value)}
          />
          <input
            type="date"
            value={dueDate}
            onChange={(e) => setDueDate(e.target.value)}
            required
          />
          <div className="btn-group">
            <button type="submit">
              {editingTaskId ? "Save Task" : "Add Task"}
            </button>
            {editingTaskId && (
              <button
                type="button"
                className="btn-secondary"
                onClick={() => {
                  setEditingTaskId(null);
                  setTitle("");
                  setDescription("");
                  setDueDate("");
                }}
              >
                Cancel
              </button>
            )}
          </div>
        </form>
      </section>

      {/* Tasks list */}
      <section>
        <h2>Tasks</h2>
        {isLoading ? (
          <p>Loading tasks...</p>
        ) : tasks.length === 0 ? (
          <p className="muted">No tasks for this course yet.</p>
        ) : (
          <div className="list-stack">
            {tasks.map((task) => (
              <div
                key={task._id}
                className={`card task-card ${task.completed ? "completed" : ""}`}
              >
                <div>
                  <label className="checkbox-label">
                    <input
                      type="checkbox"
                      checked={task.completed}
                      onChange={() => handleToggleCompleted(task)}
                    />
                    <span className="task-title">{task.title}</span>
                  </label>
                  {task.description && (
                    <p className="muted">{task.description}</p>
                  )}
                  <small className="muted">
                    Due: {new Date(task.dueDate).toLocaleDateString()}
                  </small>
                </div>
                <div className="btn-group">
                  <button
                    type="button"
                    className="btn-secondary"
                    onClick={() => handleEditTask(task)}
                  >
                    Edit
                  </button>
                  <button
                    type="button"
                    className="btn-danger"
                    onClick={() => handleDeleteTask(task._id)}
                  >
                    Delete
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </section>

      {/* AI Study Plan section */}
      <section className="card ai-section">
        <h2>AI Study Plan Generator</h2>
        <p className="muted">
          Enter a study goal and how many hours you have available to get suggested tasks.
        </p>

        <form onSubmit={handleGeneratePlan} className="form inline-form">
          <input
            type="text"
            placeholder="Goal (e.g. Exam on functions and arrays)"
            value={goal}
            onChange={(e) => setGoal(e.target.value)}
            required
          />
          <input
            type="number"
            placeholder="Hours"
            min="0.5"
            step="0.5"
            value={availableHours}
            onChange={(e) => setAvailableHours(e.target.value)}
            required
          />
          <button type="submit" disabled={aiLoading}>
            {aiLoading ? "Generating..." : "Generate Plan"}
          </button>
        </form>

        {aiError && <div className="alert error">{aiError}</div>}

        {aiSuggestions.length > 0 && (
          <div className="list-stack" style={{ marginTop: "1rem" }}>
            <h3>Suggested Tasks (choose a due date to add)</h3>
            {aiSuggestions.map((item, index) => (
              <div key={index} className="card suggestion-card">
                <div>
                  <strong>
                    {item.title} — {item.estimatedHours}h
                  </strong>
                  <p className="muted">{item.description}</p>
                </div>
                <div className="btn-group">
                  <input
                    type="date"
                    value={suggestionDates[index] || ""}
                    onChange={(e) =>
                      setSuggestionDates((prev) => ({
                        ...prev,
                        [index]: e.target.value,
                      }))
                    }
                  />
                  <button
                    type="button"
                    onClick={() => handleSaveSuggestion(item, index)}
                  >
                    Add as Task
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </section>
    </div>
  );
};