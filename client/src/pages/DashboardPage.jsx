import { useEffect, useState, useCallback } from "react";
import { Link, useNavigate } from "react-router-dom";
import { apiRequest } from "../api/apiClient.js";
import { useAuth } from "../context/AuthContext.jsx";
import { LanguageToggle, useTranslation } from "../context/LanguageContext.jsx";

export const DashboardPage = () => {
  const { user, logout } = useAuth();
  const { t } = useTranslation();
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
      setError(t("courseNameRequired"));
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
      t("deleteCourseConfirm")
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
          <h1>{t("appName")}</h1>
          <p className="muted">{t("welcome", { name: user?.name || t("student") })}</p>
        </div>
        <div className="header-actions">
          <LanguageToggle />
          <button type="button" className="btn-secondary" onClick={handleLogout}>
            {t("logout")}
          </button>
        </div>
      </header>

      {error && <div className="alert error">{error}</div>}

      {/* Overall progress dashboard */}
      <section className="stats-grid">
        <div className="card stat-card">
          <span className="stat-value">{stats.open}</span>
          <span className="stat-label">{t("openTasks")}</span>
        </div>
        <div className="card stat-card">
          <span className="stat-value">{stats.completed}</span>
          <span className="stat-label">{t("completedTasks")}</span>
        </div>
        <div className="card stat-card">
          <span className="stat-value">{stats.percentage}%</span>
          <span className="stat-label">{t("completionRate")}</span>
        </div>
      </section>
      <div
        className="progress-track"
        role="progressbar"
        aria-label={t("progressDescription")}
        aria-valuemin="0"
        aria-valuemax="100"
        aria-valuenow={stats.percentage}
      >
        <span style={{ width: `${stats.percentage}%` }} />
      </div>

      {/* Create / Edit Course form */}
      <section className="card">
        <h2>{editingCourseId ? t("editCourse") : t("addNewCourse")}</h2>
        <form onSubmit={handleSubmitCourse} className="form inline-form">
          <input
            type="text"
            placeholder={t("courseNamePlaceholder")}
            value={name}
            onChange={(e) => setName(e.target.value)}
            required
          />
          <input
            type="text"
            placeholder={t("shortDescriptionPlaceholder")}
            value={description}
            onChange={(e) => setDescription(e.target.value)}
          />
          <div className="btn-group">
            <button type="submit">
              {editingCourseId ? t("saveChanges") : t("addCourse")}
            </button>
            {editingCourseId && (
              <button
                type="button"
                className="btn-secondary"
                onClick={handleCancelEdit}
              >
                {t("cancel")}
              </button>
            )}
          </div>
        </form>
      </section>

      {/* Courses list */}
      <section>
        <h2>{t("yourCourses")}</h2>
        {isLoading ? (
          <p>{t("loadingCourses")}</p>
        ) : courses.length === 0 ? (
          <p className="muted">{t("noCourses")}</p>
        ) : (
          <div className="list-grid">
            {courses.map((course) => (
              <div key={course._id} className="card course-card">
                <div>
                  <h3>{course.name}</h3>
                  <p className="muted">{course.description || t("noDescription")}</p>
                </div>
                <div className="btn-group">
                  <Link to={`/courses/${course._id}`} className="btn-link">
                    {t("open")}
                  </Link>
                  <button
                    type="button"
                    className="btn-secondary"
                    onClick={() => handleEditClick(course)}
                  >
                    {t("edit")}
                  </button>
                  <button
                    type="button"
                    className="btn-danger"
                    onClick={() => handleDeleteCourse(course._id)}
                  >
                    {t("delete")}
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