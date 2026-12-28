import { useEffect, useState, useCallback } from "react";
import { Link, useNavigate } from "react-router-dom";
import { apiRequest } from "../api/apiClient.js";
import { useAuth } from "../context/AuthContext.jsx";

export const DashboardPage = () => {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const [courses, setCourses] = useState([]);
  const [stats, setStats] = useState({ open: 0, completed: 0, percentage: 0 });
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState("");

  // Course form state (used for both creating and editing)
  const [editingCourseId, setEditingCourseId] = useState(null);
  const [name, setName] = useState("");
  const [description, setDescription] = useState("");

  const loadDashboardData = useCallback(async () => {
    setIsLoading(true);
    setError("");
    try {
      const coursesData = await apiRequest("/courses");
      setCourses(coursesData);

      // Fetch tasks for all courses in parallel to calculate overall progress
      const tasksArrays = await Promise.all(
        coursesData.map((course) => apiRequest(`/courses/${course._id}/tasks`))
      );
      const allTasks = tasksArrays.flat();

      const completed = allTasks.filter((task) => task.completed).length;
      const open = allTasks.length - completed;
      const percentage =
        allTasks.length === 0 ? 0 : Math.round((completed / allTasks.length) * 100);

      setStats({ open, completed, percentage });
    } catch (err) {
      setError(err.message);
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    loadDashboardData();
  }, [loadDashboardData]);

  const handleSubmitCourse = async (e) => {
    e.preventDefault();
    setError("");

    if (!name.trim()) {
      setError("Course name is required.");
      return;
    }

    try {
      if (editingCourseId) {
        await apiRequest(`/courses/${editingCourseId}`, {
          method: "PUT",
          body: JSON.stringify({ name, description }),
        });
      } else {
        await apiRequest("/courses", {
          method: "POST",
          body: JSON.stringify({ name, description }),
        });
      }

      setEditingCourseId(null);
      setName("");
      setDescription("");
      await loadDashboardData();
    } catch (err) {
      setError(err.message);
    }
  };

  const handleEditClick = (course) => {
    setEditingCourseId(course._id);
    setName(course.name);
    setDescription(course.description || "");
  };

  const handleCancelEdit = () => {
    setEditingCourseId(null);
    setName("");
    setDescription("");
  };

  const handleDeleteCourse = async (courseId) => {
    const confirmed = window.confirm(
      "Delete this course and all of its associated tasks?"
    );
    if (!confirmed) return;

    setError("");
    try {
      await apiRequest(`/courses/${courseId}`, { method: "DELETE" });
      await loadDashboardData();
    } catch (err) {
      setError(err.message);
    }
  };

  const handleLogout = () => {
    logout();
    navigate("/login");
  };

  return (
    <div className="container">
      <header className="header">
        <div>
          <h1>Study Planner AI</h1>
          <p className="muted">Welcome, {user?.name || "Student"}</p>
        </div>
        <button type="button" className="btn-secondary" onClick={handleLogout}>
          Logout
        </button>
      </header>

      {error && <div className="alert error">{error}</div>}

      {/* Overall progress dashboard */}
      <section className="stats-grid">
        <div className="card stat-card">
          <span className="stat-value">{stats.open}</span>
          <span className="stat-label">Open Tasks</span>
        </div>
        <div className="card stat-card">
          <span className="stat-value">{stats.completed}</span>
          <span className="stat-label">Completed Tasks</span>
        </div>
        <div className="card stat-card">
          <span className="stat-value">{stats.percentage}%</span>
          <span className="stat-label">Completion Rate</span>
        </div>
      </section>

      {/* Create / Edit Course form */}
      <section className="card">
        <h2>{editingCourseId ? "Edit Course" : "Add New Course"}</h2>
        <form onSubmit={handleSubmitCourse} className="form inline-form">
          <input
            type="text"
            placeholder="Course name (e.g. JavaScript)"
            value={name}
            onChange={(e) => setName(e.target.value)}
            required
          />
          <input
            type="text"
            placeholder="Short description"
            value={description}
            onChange={(e) => setDescription(e.target.value)}
          />
          <div className="btn-group">
            <button type="submit">
              {editingCourseId ? "Save Changes" : "Add Course"}
            </button>
            {editingCourseId && (
              <button
                type="button"
                className="btn-secondary"
                onClick={handleCancelEdit}
              >
                Cancel
              </button>
            )}
          </div>
        </form>
      </section>

      {/* Courses list */}
      <section>
        <h2>Your Courses</h2>
        {isLoading ? (
          <p>Loading courses...</p>
        ) : courses.length === 0 ? (
          <p className="muted">No courses yet. Add your first course above!</p>
        ) : (
          <div className="list-grid">
            {courses.map((course) => (
              <div key={course._id} className="card course-card">
                <div>
                  <h3>{course.name}</h3>
                  <p className="muted">{course.description || "No description"}</p>
                </div>
                <div className="btn-group">
                  <Link to={`/courses/${course._id}`} className="btn-link">
                    Open
                  </Link>
                  <button
                    type="button"
                    className="btn-secondary"
                    onClick={() => handleEditClick(course)}
                  >
                    Edit
                  </button>
                  <button
                    type="button"
                    className="btn-danger"
                    onClick={() => handleDeleteCourse(course._id)}
                  >
                    Delete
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