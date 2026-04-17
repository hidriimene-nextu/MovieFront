// like / dislike sur un avis (pas le sien)
import { useState } from "react";
import { useTranslation } from "react-i18next";
import api from "../../../api/axios";
import { useToast } from "../../../hooks/useToast";

export function useReviewReaction({ movieId, review, user, disabled, onUpdated }) {
  const { t } = useTranslation("common");
  const { toast, showToast } = useToast();
  const [busy, setBusy] = useState(false);
  const likes = Number(review.like_count) || 0;
  const dislikes = Number(review.dislike_count) || 0;
  const mine = review.my_reaction || null;

  async function send(kind) {
    if (!user || disabled) return;
    setBusy(true);
    try {
      await api.put(`/movies/${movieId}/reviews/${review.id}/reaction`, { kind });
      await onUpdated();
    } catch {
      showToast(t("reviews.toastReactionError"), "error");
    } finally {
      setBusy(false);
    }
  }

  return {
    likes,
    dislikes,
    mine,
    busy,
    toast,
    onLike: () => {
      if (!user) return;
      send(mine === "like" ? null : "like");
    },
    onDislike: () => {
      if (!user) return;
      send(mine === "dislike" ? null : "dislike");
    },
    likeTitle: user ? t("reviews.likeUndo") : t("reviews.likeLogin"),
    dislikeTitle: user ? t("reviews.dislikeUndo") : t("reviews.dislikeLogin"),
    disabledReactions: busy || disabled || !user,
  };
}
