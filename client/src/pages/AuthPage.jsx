import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { apiRequest } from "../api/apiClient.js";
import { useAuth } from "../context/AuthContext.jsx";

export const AuthPage = () => {
  const [isRegisterMode, setIsRegisterMode] = useState(false);
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");
  const [isLoading, setIsLoading] = useState(false);

  const { login } = useAuth();
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setMessage("");
    setIsLoading(true);

    try {
      if (isRegisterMode) {
        await apiRequest("/auth/register", {
          method: "POST",
          body: JSON.stringify({ name, email, password }),
        });
        setMessage("Registration successful! You can now log in.");
        setIsRegisterMode(false);
        setPassword("");
      } else {
        const data = await apiRequest("/auth/login", {
          method: "POST",
          body: JSON.stringify({ email, password }),
        });
        login(data.token, data.user);
        navigate("/");
      }
    } catch (err) {
      setError(err.message);
    } finally {
      setIsLoading(false);
    }
  };

  const toggleMode = () => {
    setIsRegisterMode((prev) => !prev);
    setError("");
    setMessage("");
  };

  return (
    <div className="container auth-container">
      <h1>Study Planner AI</h1>
      <h2>{isRegisterMode ? "Create Account" : "Sign In"}</h2>

      {error && <div className="alert error">{error}</div>}
      {message && <div className="alert success">{message}</div>}

      <form onSubmit={handleSubmit} className="card form">
        {isRegisterMode && (
          <label>
            Name
            <input
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="Your full name"
              required
            />
          </label>
        )}

        <label>
          Email
          <input
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="name@example.com"
            required
          />
        </label>

        <label>
          Password
          <input
            type="password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            placeholder="At least 6 characters"
            minLength={6}
            required
          />
        </label>

        <button type="submit" disabled={isLoading}>
          {isLoading
            ? "Please wait..."
            : isRegisterMode
            ? "Register"
            : "Login"}
        </button>
      </form>

      <p className="muted">
        {isRegisterMode ? "Already have an account?" : "Don't have an account?"}{" "}
        <button type="button" className="link-btn" onClick={toggleMode}>
          {isRegisterMode ? "Sign In" : "Register"}
        </button>
      </p>
    </div>
  );
};