// etat favori / wl / vu pour les boutons sous la fiche
import { useCallback, useEffect, useState } from "react";
import { useTranslation } from "react-i18next";
import api from "../../../api/axios";

export function useWatchedAction(movieId, user, refreshToken = 0) {
  const { t } = useTranslation("common");
  const [saveState, setSaveState] = useState(null);
  const [loading, setLoading] = useState(true);
  const [busy, setBusy] = useState(false);
  const [toast, setToast] = useState(null);

  const load = useCallback(() => {
    if (!user) {
      setSaveState(null);
      setLoading(false);
      return;
    }
    setLoading(true);
    api
      .get(`/users/movies/${movieId}/save-state`)
      .then((r) => setSaveState(r.data))
      .catch(() => setSaveState({ inFavorites: false, inWatchlist: false, inWatched: false }))
      .finally(() => setLoading(false));
  }, [user, movieId]);

  useEffect(() => {
    load();
  }, [load, refreshToken]);

  useEffect(() => {
    if (!toast?.message) return undefined;
    const timer = setTimeout(() => setToast(null), 3200);
    return () => clearTimeout(timer);
  }, [toast]);

  async function addWatched() {
    setBusy(true);
    try {
      await api.post(`/users/watched/${movieId}`);
      setToast({ message: t("watched.toastAdded"), variant: "success" });
      await load();
    } catch (e) {
      const msg = e.response?.data?.error || t("watched.errorAdd");
      setToast({ message: msg, variant: "error" });
    } finally {
      setBusy(false);
    }
  }

  async function removeWatched() {
    setBusy(true);
    try {
      await api.delete(`/users/watched/${movieId}`);
      setToast({ message: t("watched.toastRemoved"), variant: "success" });
      await load();
    } catch {
      setToast({ message: t("watched.errorRemove"), variant: "error" });
    } finally {
      setBusy(false);
    }
  }

  return { toast, loading, saveState, busy, onAddWatched: addWatched, onRemoveWatched: removeWatched };
}
