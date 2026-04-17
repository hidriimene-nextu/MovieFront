import { createContext, useCallback, useContext, useEffect } from "react";
import { useAuth } from "./AuthContext";

const STORAGE_KEY = "moviefront-ui";

const ThemeContext = createContext(null);

function normalizeAccent(a) {
  if (typeof a === "string" && /^#[0-9A-Fa-f]{6}$/.test(a.trim())) return a.trim();
  return "#c95e2a";
}

// met la couleur accent sur le :root
export function applyLookToDocument(accentHex) {
  const root = document.documentElement;
  root.removeAttribute("data-theme");
  const a = normalizeAccent(accentHex);
  root.style.setProperty("--accent", a);
}

export function readStoredUi() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return null;
    const p = JSON.parse(raw);
    return { accent_hex: normalizeAccent(p.accent_hex) };
  } catch {
    return null;
  }
}

export function writeStoredUi(accent_hex) {
  localStorage.setItem(STORAGE_KEY, JSON.stringify({ accent_hex: normalizeAccent(accent_hex) }));
}

export function ThemeProvider({ children }) {
  const { user } = useAuth();

  const applyLook = useCallback((accentHex, { persistGuest } = {}) => {
    applyLookToDocument(accentHex);
    if (persistGuest) {
      writeStoredUi(accentHex);
    }
  }, []);

  useEffect(() => {
    if (user) {
      const a = normalizeAccent(user.accent_hex ?? "#c95e2a");
      applyLookToDocument(a);
      writeStoredUi(a);
      return;
    }
    const stored = readStoredUi();
    if (stored) {
      applyLookToDocument(stored.accent_hex);
    } else {
      applyLookToDocument("#c95e2a");
    }
  }, [user]);

  return (
    <ThemeContext.Provider value={{ applyLook }}>{children}</ThemeContext.Provider>
  );
}

export function useTheme() {
  const ctx = useContext(ThemeContext);
  if (!ctx) throw new Error("useTheme must be used within ThemeProvider");
  return ctx;
}
