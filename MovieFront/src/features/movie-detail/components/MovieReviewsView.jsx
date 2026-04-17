// liste avis + formulaire note / texte
import { Link } from "react-router-dom";
import { useTranslation } from "react-i18next";
import { formatReviewDate } from "../../../lib/format";
import { RATING_STEPS } from "../constants";
import ReviewReactions from "./ReviewReactions";

export default function MovieReviewsView({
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
}) {
  const { t } = useTranslation("common");
  const reviews = payload?.reviews ?? [];
  const total = payload?.total ?? 0;
  const avg = payload?.average_rating;

  return (
    <div className="reviews-section">
      <h2 className="cast-section__title reviews-section__title">
        {t("reviews.spectatorTitle")}
        {total > 0 && <span className="cast-section__count">{total}</span>}
      </h2>

      {avg != null && total > 0 && (
        <p className="reviews-section__avg">
          {t("reviews.avgSpectators", { rating: Number(avg).toFixed(1) })}
        </p>
      )}

      {!user && (
        <p className="reviews-section__login-hint">
          <Link to="/login">{t("reviews.loginLink")}</Link> {t("reviews.loginHintRest")}
        </p>
      )}

      {formErr && <p className="review-form__error reviews-section__err">{formErr}</p>}

      {user && !myReview && (
        <form className="review-form" onSubmit={handleSubmitNew}>
          <p className="review-form__hint">{t("reviews.publishHeading")}</p>
          <label className="review-form__label" htmlFor="review-rating-new">
            {t("reviews.ratingRequired")}
          </label>
          <select
            id="review-rating-new"
            className="review-form__select"
            value={rating}
            onChange={(e) => setRating(Number(e.target.value))}
            disabled={busy}
          >
            {RATING_STEPS.map((v) => (
              <option key={v} value={v}>
                {v} / 10
              </option>
            ))}
          </select>
          <label className="review-form__label" htmlFor="review-comment-new">
            {t("reviews.commentOptional")}
          </label>
          <textarea
            id="review-comment-new"
            className="review-form__textarea"
            rows={4}
            maxLength={2000}
            placeholder={t("reviews.placeholder")}
            value={comment}
            onChange={(e) => setComment(e.target.value)}
            disabled={busy}
          />
          <div className="review-form__actions">
            <button type="submit" className="btn-primary" disabled={busy}>
              {busy ? t("reviews.publishing") : t("reviews.publish")}
            </button>
          </div>
        </form>
      )}

      {loading ? (
        <p className="loading reviews-section__loading">{t("reviews.loading")}</p>
      ) : reviews.length === 0 ? (
        <p className="reviews-section__empty">{t("reviews.empty")}</p>
      ) : (
        <ul className="reviews-list">
          {reviews.map((r) => {
            const isMine = myUid != null && Number(r.user_id) === myUid;
            const isEditing = editingId === r.id;

            return (
              <li key={r.id} className="review-card">
                {isEditing ? (
                  <form className="review-card__edit" onSubmit={handleSaveEdit}>
                    <label className="review-form__label">{t("reviews.ratingLabel")}</label>
                    <select
                      className="review-form__select"
                      value={editRating}
                      onChange={(e) => setEditRating(Number(e.target.value))}
                      disabled={busy}
                    >
                      {RATING_STEPS.map((v) => (
                        <option key={v} value={v}>
                          {v} / 10
                        </option>
                      ))}
                    </select>
                    <label className="review-form__label">{t("reviews.commentLabel")}</label>
                    <textarea
                      className="review-form__textarea"
                      rows={4}
                      maxLength={2000}
                      value={editComment}
                      onChange={(e) => setEditComment(e.target.value)}
                      disabled={busy}
                    />
                    <div className="review-form__actions">
                      <button type="submit" className="btn-primary" disabled={busy}>
                        {t("reviews.saveEdit")}
                      </button>
                      <button
                        type="button"
                        className="btn btn-ghost"
                        disabled={busy}
                        onClick={() => setEditingId(null)}
                      >
                        {t("reviews.cancel")}
                      </button>
                    </div>
                  </form>
                ) : (
                  <>
                    <div className="review-card__head">
                      <div className="review-card__head-main">
                        <span className="review-card__user">{r.username}</span>
                        <span className="review-card__rating">{Number(r.rating).toFixed(1)} / 10</span>
                        <span className="review-card__date">{formatReviewDate(r.created_at)}</span>
                      </div>
                      {isMine && (
                        <div className="review-card__menu-wrap" ref={openMenuId === r.id ? menuRef : null}>
                          <button
                            type="button"
                            className="review-card__menu-trigger"
                            aria-expanded={openMenuId === r.id}
                            aria-haspopup="true"
                            onClick={() => setOpenMenuId((id) => (id === r.id ? null : r.id))}
                            title={t("reviews.moreActions")}
                          >
                            <span className="review-card__dots" aria-hidden>
                              …
                            </span>
                          </button>
                          {openMenuId === r.id && (
                            <ul className="review-card__dropdown" role="menu">
                              <li>
                                <button
                                  type="button"
                                  role="menuitem"
                                  className="review-card__dropdown-item"
                                  onClick={() => beginEdit(r)}
                                >
                                  {t("reviews.edit")}
                                </button>
                              </li>
                              <li>
                                <button
                                  type="button"
                                  role="menuitem"
                                  className="review-card__dropdown-item review-card__dropdown-item--danger"
                                  onClick={() => {
                                    setOpenMenuId(null);
                                    handleDeleteMine();
                                  }}
                                >
                                  {t("reviews.delete")}
                                </button>
                              </li>
                            </ul>
                          )}
                        </div>
                      )}
                    </div>
                    {r.comment && <p className="review-card__comment">{r.comment}</p>}
                    {!isMine && (
                      <ReviewReactions
                        movieId={movieId}
                        review={r}
                        user={user}
                        disabled={busy}
                        onUpdated={loadReviews}
                      />
                    )}
                  </>
                )}
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
}
