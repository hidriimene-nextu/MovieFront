// favoris ou watchlist + collections selon la variante
import { useCallback, useEffect, useState } from "react";
import { useTranslation } from "react-i18next";
import api from "../../../api/axios";
import { useToast } from "../../../hooks/useToast";

const VARIANTS = {
  favorites: {
    moviesEndpoint: "/users/favorites",
    deleteMovie: (id) => `/users/favorites/${id}`,
    collectionsQuery: "type=favorites",
    collectionType: "favorites",
  },
  watchlist: {
    moviesEndpoint: "/users/watchlist",
    deleteMovie: (id) => `/users/watchlist/${id}`,
    collectionsQuery: "type=watchlist",
    collectionType: "watchlist",
  },
};

export function useUserLibraryPage(variant) {
  const { t } = useTranslation("common");
  const { toast, showToast } = useToast();
  const cfg = VARIANTS[variant];
  const [movies, setMovies] = useState([]);
  const [collections, setCollections] = useState([]);
  const [loading, setLoading] = useState(true);
  const [removingId, setRemovingId] = useState(null);
  const [showModal, setShowModal] = useState(false);
  const [confirmDel, setConfirmDel] = useState(null);

  const loadAll = useCallback(() => {
    setLoading(true);
    Promise.all([
      api.get(cfg.moviesEndpoint),
      api.get(`/users/collections?${cfg.collectionsQuery}`),
    ])
      .then(([listRes, colRes]) => {
        setMovies(Array.isArray(listRes.data) ? listRes.data : []);
        setCollections(Array.isArray(colRes.data) ? colRes.data : []);
      })
      .finally(() => setLoading(false));
  }, [cfg.collectionsQuery, cfg.moviesEndpoint]);

  useEffect(() => {
    loadAll();
  }, [loadAll]);

  async function removeMovie(id) {
    setRemovingId(id);
    try {
      await api.delete(cfg.deleteMovie(id));
      setMovies((p) => p.filter((m) => m.id !== id));
      showToast(t("library.toastRemovedMovie"), "success");
    } catch {
      showToast(t("library.toastRemoveError"), "error");
    } finally {
      setRemovingId(null);
    }
  }

  async function handleCreateCollection(data) {
    try {
      const res = await api.post("/users/collections", { ...data, type: cfg.collectionType });
      setCollections((p) => [{ ...res.data, movie_count: 0, first_poster: null }, ...p]);
      setShowModal(false);
      showToast(t("library.toastCollectionCreated"), "success");
    } catch (e) {
      showToast(t("library.toastCollectionError"), "error");
      throw e;
    }
  }

  async function confirmDeleteCollection() {
    if (!confirmDel) return;
    try {
      await api.delete(`/users/collections/${confirmDel.id}`);
      setCollections((p) => p.filter((c) => c.id !== confirmDel.id));
      setConfirmDel(null);
      showToast(t("library.toastCollectionDeleted"), "success");
    } catch {
      showToast(t("library.toastCollectionDeleteError"), "error");
    }
  }

  return {
    movies,
    collections,
    loading,
    removingId,
    showModal,
    setShowModal,
    confirmDel,
    setConfirmDel,
    removeMovie,
    handleCreateCollection,
    confirmDeleteCollection,
    toast,
  };
}
