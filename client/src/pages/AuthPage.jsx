import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { apiRequest } from "../api/apiClient.js";
import { useAuth } from "../context/AuthContext.jsx";
import { LanguageToggle, useTranslation } from "../context/LanguageContext.jsx";

export const AuthPage = () => {
  const [isRegisterMode, setIsRegisterMode] = useState(false);
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");
  const [isLoading, setIsLoading] = useState(false);

  const { login } = useAuth();
  const { t } = useTranslation();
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
        setMessage(t("registrationSuccess"));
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
      <header className="header auth-header">
        <h1>{t("appName")}</h1>
        <LanguageToggle />
      </header>
      <h2>{isRegisterMode ? t("createAccount") : t("signIn")}</h2>

      {error && <div className="alert error">{error}</div>}
      {message && <div className="alert success">{message}</div>}

      <form onSubmit={handleSubmit} className="card form">
        {isRegisterMode && (
          <label>
            {t("name")}
            <input
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder={t("fullNamePlaceholder")}
              required
            />
          </label>
        )}

        <label>
          {t("email")}
          <input
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder={t("emailPlaceholder")}
            required
          />
        </label>

        <label>
          {t("password")}
          <input
            type="password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            placeholder={t("passwordPlaceholder")}
            minLength={6}
            required
          />
        </label>

        <button type="submit" disabled={isLoading}>
          {isLoading
            ? t("pleaseWait")
            : isRegisterMode
            ? t("register")
            : t("login")}
        </button>
      </form>

      <p className="muted">
        {isRegisterMode ? t("alreadyHaveAccount") : t("noAccount")}{" "}
        <button type="button" className="link-btn" onClick={toggleMode}>
          {isRegisterMode ? t("signIn") : t("register")}
        </button>
      </p>
    </div>
  );
};