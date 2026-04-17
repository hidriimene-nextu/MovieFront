import { createContext, useContext, useEffect, useState } from "react";
import api from "../api/axios";

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUserState] = useState(() => {
    const stored = localStorage.getItem("user");
    return stored ? JSON.parse(stored) : null;
  });

  function login(userData, token) {
    localStorage.setItem("token", token);
    localStorage.setItem("user", JSON.stringify(userData));
    setUserState(userData);
  }

  function clearLocalSession() {
    localStorage.removeItem("token");
    localStorage.removeItem("user");
    setUserState(null);
  }

  async function logout() {
    try {
      await api.post("/auth/logout", {}, { withCredentials: true });
    } catch {
      // on sen fout si logout api plante
    }
    clearLocalSession();
  }

  useEffect(() => {
    function onRefreshed(e) {
      const { user: u } = e.detail || {};
      if (u) setUserState(u);
    }
    window.addEventListener("auth:refreshed", onRefreshed);
    return () => window.removeEventListener("auth:refreshed", onRefreshed);
  }, []);

  // au load on verifie si le token est encore ok
  useEffect(() => {
    let cancelled = false;
    api
      .get("/auth/me")
      .then(({ data }) => {
        if (!cancelled) {
          setUserState(data);
          localStorage.setItem("user", JSON.stringify(data));
        }
      })
      .catch((err) => {
        if (cancelled) return;
        if (err.response?.status === 401) {
          clearLocalSession();
        }
      });
    return () => {
      cancelled = true;
    };
  }, []);

  // maj user local ou deconnexion si null
  function setUser(next) {
    if (next == null) {
      clearLocalSession();
      return;
    }
    setUserState(next);
    localStorage.setItem("user", JSON.stringify(next));
  }

  return (
    <AuthContext.Provider value={{ user, login, logout, setUser }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  return useContext(AuthContext);
}
