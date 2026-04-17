// champs email mdp + erreurs
import { Link } from "react-router-dom";
import { useTranslation } from "react-i18next";
import ToastPopup from "../../../components/ToastPopup";

export default function LoginView({
  email,
  password,
  onEmailChange,
  onPasswordChange,
  error,
  loading,
  onSubmit,
  toast,
}) {
  const { t } = useTranslation("common");

  return (
    <div className="auth-wrapper">
      <div className="auth-card">
        <h1>{t("auth.loginTitle")}</h1>
        <p>{t("auth.loginSubtitle")}</p>

        <form onSubmit={onSubmit} noValidate>
          <div className="form-group">
            <label htmlFor="login-email">{t("auth.email")}</label>
            <input
              id="login-email"
              type="email"
              name="email"
              autoComplete="email"
              value={email}
              onChange={(e) => onEmailChange(e.target.value)}
              placeholder={t("auth.emailPlaceholder")}
              required
              aria-invalid={error ? true : undefined}
              aria-describedby={error ? "login-error" : undefined}
            />
          </div>

          <div className="form-group">
            <label htmlFor="login-password">{t("auth.password")}</label>
            <input
              id="login-password"
              type="password"
              name="password"
              autoComplete="current-password"
              value={password}
              onChange={(e) => onPasswordChange(e.target.value)}
              placeholder={t("auth.passwordPlaceholder")}
              required
              aria-invalid={error ? true : undefined}
              aria-describedby={error ? "login-error" : undefined}
            />
          </div>

          {error && (
            <p id="login-error" className="form-error" role="alert">
              {error}
            </p>
          )}

          <button type="submit" className="btn btn-primary form-submit" disabled={loading}>
            {loading ? t("auth.submitLoginLoading") : t("auth.submitLogin")}
          </button>
        </form>

        <p className="auth-footer">
          {t("auth.footerNoAccount")} <Link to="/register">{t("auth.footerSignup")}</Link>
        </p>
      </div>

      <ToastPopup toast={toast} />
    </div>
  );
}
