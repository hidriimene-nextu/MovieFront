// form inscription
import { Link } from "react-router-dom";
import { useTranslation } from "react-i18next";
import ToastPopup from "../../../components/ToastPopup";

export default function RegisterView({
  username,
  email,
  password,
  onUsernameChange,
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
        <h1>{t("auth.registerTitle")}</h1>
        <p>{t("auth.registerSubtitle")}</p>

        <form onSubmit={onSubmit} noValidate>
          <div className="form-group">
            <label htmlFor="register-username">{t("auth.username")}</label>
            <input
              id="register-username"
              type="text"
              name="username"
              autoComplete="username"
              value={username}
              onChange={(e) => onUsernameChange(e.target.value)}
              placeholder={t("auth.usernamePlaceholder")}
              required
              aria-invalid={error ? true : undefined}
              aria-describedby={error ? "register-error" : undefined}
            />
          </div>

          <div className="form-group">
            <label htmlFor="register-email">{t("auth.email")}</label>
            <input
              id="register-email"
              type="email"
              name="email"
              autoComplete="email"
              value={email}
              onChange={(e) => onEmailChange(e.target.value)}
              placeholder={t("auth.emailPlaceholder")}
              required
              aria-invalid={error ? true : undefined}
              aria-describedby={error ? "register-error" : undefined}
            />
          </div>

          <div className="form-group">
            <label htmlFor="register-password">{t("auth.password")}</label>
            <input
              id="register-password"
              type="password"
              name="password"
              autoComplete="new-password"
              value={password}
              onChange={(e) => onPasswordChange(e.target.value)}
              placeholder={t("auth.passwordPlaceholder")}
              required
              minLength={6}
              aria-invalid={error ? true : undefined}
              aria-describedby={error ? "register-error" : undefined}
            />
          </div>

          {error && (
            <p id="register-error" className="form-error" role="alert">
              {error}
            </p>
          )}

          <button type="submit" className="btn btn-primary form-submit" disabled={loading}>
            {loading ? t("auth.submitRegisterLoading") : t("auth.submitRegister")}
          </button>
        </form>

        <p className="auth-footer">
          {t("auth.footerHasAccount")} <Link to="/login">{t("auth.footerLogin")}</Link>
        </p>
      </div>

      <ToastPopup toast={toast} />
    </div>
  );
}
