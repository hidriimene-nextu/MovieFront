// avis + pagination + form avis sur la fiche
import { useCallback, useEffect, useRef, useState } from "react";
import { useTranslation } from "react-i18next";
import api from "../../../api/axios";
import { useToast } from "../../../hooks/useToast";

export function useMovieReviews(movieId, user) {
  const { t } = useTranslation("common");
  const { toast, showToast } = useToast();
  const [payload, setPayload] = useState(null);
  const [loading, setLoading] = useState(true);
  const [rating, setRating] = useState(7);
  const [comment, setComment] = useState("");
  const [busy, setBusy] = useState(false);
  const [formErr, setFormErr] = useState("");
  const [openMenuId, setOpenMenuId] = useState(null);
  const [editingId, setEditingId] = useState(null);
  const [editRating, setEditRating] = useState(7);
  const [editComment, setEditComment] = useState("");
  const menuRef = useRef(null);

  const loadReviews = useCallback(() => {
    setLoading(true);
    return api
      .get(`/movies/${movieId}/reviews`, { params: { limit: 50 } })
      .then((res) => setPayload(res.data))
      .catch(() => setPayload({ reviews: [], total: 0, average_rating: null, count: 0 }))
      .finally(() => setLoading(false));
  }, [movieId]);

  useEffect(() => {
    loadReviews();
  }, [loadReviews]);

  const myUid = user?.id != null ? Number(user.id) : null;
  const myReview = payload?.reviews?.find((r) => Number(r.user_id) === myUid) ?? null;

  useEffect(() => {
    if (!user?.id || myReview) return;
    setRating(7);
    setComment("");
  }, [user?.id, myReview?.id]);

  useEffect(() => {
    function close(e) {
      if (openMenuId == null) return;
      if (menuRef.current && !menuRef.current.contains(e.target)) setOpenMenuId(null);
    }
    document.addEventListener("mousedown", close);
    return () => document.removeEventListener("mousedown", close);
  }, [openMenuId]);

  async function handleSubmitNew(e) {
    e.preventDefault();
    setFormErr("");
    setBusy(true);
    try {
      await api.put(`/movies/${movieId}/reviews`, {
        rating: Number(rating),
        comment: comment.trim() || null,
      });
      setRating(7);
      setComment("");
      showToast(t("reviews.toastPublished"), "success");
      await loadReviews();
    } catch (err) {
      const msg = err.response?.data?.error || t("reviews.submitError");
      setFormErr(msg);
      showToast(msg, "error");
    } finally {
      setBusy(false);
    }
  }

  async function handleDeleteMine() {
    if (!confirm(t("reviews.confirmDelete"))) return;
    setBusy(true);
    setFormErr("");
    setOpenMenuId(null);
    setEditingId(null);
    try {
      await api.delete(`/movies/${movieId}/reviews`);
      showToast(t("reviews.toastDeleted"), "success");
      await loadReviews();
    } catch (err) {
      const msg = err.response?.data?.error || t("reviews.deleteError");
      setFormErr(msg);
      showToast(msg, "error");
    } finally {
      setBusy(false);
    }
  }

  async function handleSaveEdit(e) {
    e.preventDefault();
    setFormErr("");
    setBusy(true);
    try {
      await api.put(`/movies/${movieId}/reviews`, {
        rating: Number(editRating),
        comment: editComment.trim() || null,
      });
      setEditingId(null);
      showToast(t("reviews.toastUpdated"), "success");
      await loadReviews();
    } catch (err) {
      const msg = err.response?.data?.error || t("reviews.saveEditError");
      setFormErr(msg);
      showToast(msg, "error");
    } finally {
      setBusy(false);
    }
  }

  function beginEdit(r) {
    setOpenMenuId(null);
    setEditingId(r.id);
    setEditRating(Number(r.rating));
    setEditComment(r.comment || "");
  }

  return {
    user,
    movieId,
    payload,
    loading,
    rating,
    setRating,
    comment,
    setComment,
    busy,
    formErr,
    openMenuId,
    setOpenMenuId,
    editingId,
    setEditingId,
    editRating,
    setEditRating,
    editComment,
    setEditComment,
    menuRef,
    myUid,
    myReview,
    loadReviews,
    handleSubmitNew,
    handleDeleteMine,
    handleSaveEdit,
    beginEdit,
    toast,
  };
}
