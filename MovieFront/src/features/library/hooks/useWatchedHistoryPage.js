// historique des films vus
import { useCallback, useEffect, useState } from "react";
import { useTranslation } from "react-i18next";
import api from "../../../api/axios";
import { useToast } from "../../../hooks/useToast";

export function useWatchedHistoryPage() {
  const { t } = useTranslation("common");
  const { toast, showToast } = useToast();
  const [movies, setMovies] = useState([]);
  const [loading, setLoading] = useState(true);
  const [removingId, setRemovingId] = useState(null);

  const load = useCallback(() => {
    setLoading(true);
    api
      .get("/users/watched")
      .then((res) => setMovies(Array.isArray(res.data) ? res.data : []))
      .finally(() => setLoading(false));
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  async function removeMovie(id) {
    setRemovingId(id);
    try {
      await api.delete(`/users/watched/${id}`);
      setMovies((p) => p.filter((m) => m.id !== id));
      showToast(t("library.toastRemovedHistory"), "success");
    } catch {
      showToast(t("library.toastRemoveError"), "error");
    } finally {
      setRemovingId(null);
    }
  }

  return { movies, loading, removingId, removeMovie, toast };
}
