// affiche compteurs like/dislike + boutons
import { useTranslation } from "react-i18next";

export default function ReviewReactionsView({
  likes,
  dislikes,
  mine,
  busy,
  disabled,
  onLike,
  onDislike,
  likeTitle,
  dislikeTitle,
}) {
  const { t } = useTranslation("common");

  return (
    <div className="review-reactions">
      <button
        type="button"
        className={`review-reactions__btn${mine === "like" ? " review-reactions__btn--active" : ""}`}
        onClick={onLike}
        disabled={busy || disabled}
        title={likeTitle}
      >
        <span className="review-reactions__label">{t("reviews.likeLabel")}</span>
        <span className="review-reactions__count">{likes}</span>
      </button>
      <button
        type="button"
        className={`review-reactions__btn review-reactions__btn--down${mine === "dislike" ? " review-reactions__btn--active" : ""}`}
        onClick={onDislike}
        disabled={busy || disabled}
        title={dislikeTitle}
      >
        <span className="review-reactions__label">{t("reviews.dislikeLabel")}</span>
        <span className="review-reactions__count">{dislikes}</span>
      </button>
    </div>
  );
}
