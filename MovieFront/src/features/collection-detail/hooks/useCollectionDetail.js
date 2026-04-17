// une collection perso + films + modifs
import { useEffect, useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { useTranslation } from "react-i18next";
import api from "../../../api/axios";
import { useToast } from "../../../hooks/useToast";

export function useCollectionDetail() {
  const { t } = useTranslation("common");
  const { toast, showToast } = useToast();
  const { id } = useParams();
  const navigate = useNavigate();
  const [collection, setCollection] = useState(null);
  const [movies, setMovies] = useState([]);
  const [loading, setLoading] = useState(true);
  const [removingId, setRemovingId] = useState(null);
  const [showEdit, setShowEdit] = useState(false);
  const [confirmDel, setConfirmDel] = useState(false);

  useEffect(() => {
    api
      .get(`/users/collections/${id}`)
      .then((res) => {
        setCollection(res.data);
        setMovies(Array.isArray(res.data.movies) ? res.data.movies : []);
      })
      .catch(() => navigate("/collections"))
      .finally(() => setLoading(false));
  }, [id, navigate]);

  async function handleRemoveMovie(movieId) {
    setRemovingId(movieId);
    try {
      await api.delete(`/users/collections/${id}/movies/${movieId}`);
      setMovies((prev) => prev.filter((m) => m.id !== movieId));
      showToast(t("collectionDetail.toastMovieRemoved"), "success");
    } catch {
      showToast(t("collectionDetail.toastMovieRemoveError"), "error");
    } finally {
      setRemovingId(null);
    }
  }

  async function handleUpdate(data) {
    try {
      const res = await api.put(`/users/collections/${id}`, data);
      setCollection(res.data);
      showToast(t("collectionDetail.toastCollectionUpdated"), "success");
    } catch (e) {
      showToast(t("collectionDetail.toastCollectionUpdateError"), "error");
      throw e;
    }
  }

  async function handleDelete() {
    try {
      await api.delete(`/users/collections/${id}`);
      showToast(t("collectionDetail.toastCollectionDeleted"), "success");
      setTimeout(() => navigate("/collections"), 400);
    } catch {
      showToast(t("collectionDetail.toastCollectionDeleteError"), "error");
    }
  }

  return {
    id,
    navigate,
    collection,
    movies,
    loading,
    removingId,
    showEdit,
    setShowEdit,
    confirmDel,
    setConfirmDel,
    handleRemoveMovie,
    handleUpdate,
    handleDelete,
    toast,
  };
}
