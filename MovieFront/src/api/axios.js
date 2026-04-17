import axios from "axios";

// instance api : token dans le header, si 401 on refresh le cookie puis on refait la requete
const api = axios.create({
  baseURL: "/api",
  withCredentials: true,
});

api.interceptors.request.use((config) => {
  const token = localStorage.getItem("token");
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

api.interceptors.response.use(
  (response) => response,
  async (error) => {
    const original = error.config;
    const status = error.response?.status;
    const url = String(original?.url || "");

    if (status !== 401 || !original || original._retry) {
      return Promise.reject(error);
    }

    // on evite la boucle sur les routes auth
    if (
      url.includes("/auth/refresh") ||
      url.includes("/auth/login") ||
      url.includes("/auth/register")
    ) {
      return Promise.reject(error);
    }

    original._retry = true;

    try {
      const { data } = await api.post("/auth/refresh", {}, { withCredentials: true });
      if (data.token) {
        localStorage.setItem("token", data.token);
      }
      if (data.user) {
        localStorage.setItem("user", JSON.stringify(data.user));
        window.dispatchEvent(
          new CustomEvent("auth:refreshed", { detail: { token: data.token, user: data.user } })
        );
      }
      original.headers.Authorization = `Bearer ${data.token}`;
      return api(original);
    } catch {
      localStorage.removeItem("token");
      localStorage.removeItem("user");
      return Promise.reject(error);
    }
  }
);

export default api;
