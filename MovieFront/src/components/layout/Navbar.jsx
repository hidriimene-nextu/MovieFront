// barre nav + menu compte + langue
import { NavLink, useNavigate } from "react-router-dom";
import { useEffect, useRef, useState } from "react";
import { useTranslation } from "react-i18next";
import { useAuth } from "../../context/AuthContext";
import LanguageSwitcher from "../LanguageSwitcher";

const USER_MENU_ID = "user-account-menu";

function avatarInitials(name = "") {
  return name.slice(0, 2).toUpperCase();
}

function UserMenu({ user, onClose }) {
  const { t } = useTranslation("common");
  const { logout } = useAuth();
  const navigate = useNavigate();

  function go(path) {
    onClose();
    navigate(path);
  }

  async function handleLogout() {
    onClose();
    await logout();
    navigate("/");
  }

  return (
    <div
      id={USER_MENU_ID}
      className="nav-dropdown"
      role="menu"
      aria-label={t("a11y.userMenu")}
    >
      <div className="nav-dropdown__header">
        <div
          className="nav-dropdown__avatar"
          style={{ background: "linear-gradient(135deg, var(--accent) 0%, var(--accent-bright) 100%)" }}
          aria-hidden="true"
        >
          {avatarInitials(user.username)}
        </div>
        <div className="nav-dropdown__user-info">
          <p className="nav-dropdown__username">{user.username}</p>
          <p className="nav-dropdown__email">{user.email}</p>
        </div>
      </div>

      <div className="nav-dropdown__divider" aria-hidden="true" />

      <button type="button" className="nav-dropdown__item" role="menuitem" onClick={() => go("/profile")}>
        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" focusable="false">
          <circle cx="12" cy="8" r="4" /><path d="M4 20c0-4 3.6-7 8-7s8 3 8 7" />
        </svg>
        {t("nav.profile")}
      </button>

      <button type="button" className="nav-dropdown__item" role="menuitem" onClick={() => go("/favorites")}>
        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" focusable="false">
          <path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z" />
        </svg>
        {t("nav.favorites")}
      </button>

      <button type="button" className="nav-dropdown__item" role="menuitem" onClick={() => go("/watchlist")}>
        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" focusable="false">
          <rect x="2" y="3" width="20" height="14" rx="2" /><path d="M8 21h8M12 17v4" />
        </svg>
        {t("nav.watchlist")}
      </button>

      <button type="button" className="nav-dropdown__item" role="menuitem" onClick={() => go("/history")}>
        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" focusable="false">
          <path d="M3 3v18h18" /><path d="M7 12l3 3 7-7" />
        </svg>
        {t("nav.history")}
      </button>

      <button type="button" className="nav-dropdown__item" role="menuitem" onClick={() => go("/stats")}>
        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" focusable="false">
          <path d="M4 19V5" />
          <path d="M4 12h4l2-5 4 10 2-5h6" />
        </svg>
        {t("nav.stats")}
      </button>

      {user.role === "admin" && (
        <button type="button" className="nav-dropdown__item nav-dropdown__item--admin" role="menuitem" onClick={() => go("/admin")}>
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" focusable="false">
            <path d="M12 2L2 7l10 5 10-5-10-5z" /><path d="M2 17l10 5 10-5" /><path d="M2 12l10 5 10-5" />
          </svg>
          {t("nav.admin")}
        </button>
      )}

      <div className="nav-dropdown__divider" aria-hidden="true" />

      <button type="button" className="nav-dropdown__item nav-dropdown__item--logout" role="menuitem" onClick={handleLogout}>
        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" focusable="false">
          <path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4" /><polyline points="16 17 21 12 16 7" /><line x1="21" y1="12" x2="9" y2="12" />
        </svg>
        {t("nav.logout")}
      </button>
    </div>
  );
}

export default function Navbar() {
  const { t } = useTranslation("common");
  const { user } = useAuth();
  const [open, setOpen] = useState(false);
  const wrapperRef = useRef(null);
  const menuButtonRef = useRef(null);

  useEffect(() => {
    function handleClick(e) {
      if (wrapperRef.current && !wrapperRef.current.contains(e.target)) {
        setOpen(false);
      }
    }
    document.addEventListener("mousedown", handleClick);
    return () => document.removeEventListener("mousedown", handleClick);
  }, []);

  useEffect(() => {
    if (!open) return undefined;
    function onKeyDown(e) {
      if (e.key === "Escape") {
        setOpen(false);
        menuButtonRef.current?.focus();
      }
    }
    document.addEventListener("keydown", onKeyDown);
    return () => document.removeEventListener("keydown", onKeyDown);
  }, [open]);

  return (
    <nav
      className="sticky top-0 z-50 border-b backdrop-blur-xl"
      style={{ background: "var(--nav-bg)", borderColor: "var(--border-light)" }}
      aria-label={t("a11y.mainNav")}
    >
      <div className="mx-auto flex h-16 max-w-7xl items-center gap-4 px-4 sm:px-6">
        <NavLink
          to="/"
          className="display-font text-2xl font-black tracking-tight"
          style={{ color: "var(--accent)" }}
          aria-label={t("a11y.homeLink")}
        >
          {t("nav.brandMovie")}<span style={{ color: "var(--text)" }} className="font-bold">{t("nav.brandFront")}</span>
        </NavLink>
        <div style={{ flex: 1 }} />

        <div className="flex items-center gap-3">
          <LanguageSwitcher />
          {user ? (
            <div ref={wrapperRef} className="relative">
              <button
                ref={menuButtonRef}
                type="button"
                onClick={() => setOpen((p) => !p)}
                aria-label={t("a11y.userMenuButton")}
                aria-expanded={open}
                aria-haspopup="menu"
                aria-controls={open ? USER_MENU_ID : undefined}
                className="flex h-10 w-10 items-center justify-center rounded-full text-sm font-extrabold text-white shadow-md transition hover:scale-105"
                style={{ background: "linear-gradient(135deg, var(--accent) 0%, var(--accent-bright) 100%)" }}
              >
                <span aria-hidden="true">{avatarInitials(user.username)}</span>
              </button>

              {open && <UserMenu user={user} onClose={() => setOpen(false)} />}
            </div>
          ) : (
            <>
              <NavLink to="/login" className="btn btn-ghost">
                {t("nav.login")}
              </NavLink>
              <NavLink to="/register" className="btn btn-primary">
                {t("nav.register")}
              </NavLink>
            </>
          )}
        </div>
      </div>
    </nav>
  );
}
