// vue profil : infos + liens + section theme
import { Link, useNavigate } from "react-router-dom";
import { useTranslation } from "react-i18next";
import { formatMemberSince, formatReviewDate, initialsFromName } from "../../../lib/format";
import { resolveTmdbImage } from "../../../lib/tmdb";
import ProfileAppearanceSection from "./ProfileAppearanceSection";

function reviewPosterUrl(path) {
  return resolveTmdbImage(path, "w92");
}

export default function ProfilePageView({
  loading,
  profile,
  favCount,
  watchCount,
  watchedCount,
  myReviews,
  userRole,
  onLogout,
}) {
  const { t } = useTranslation("common");
  const navigate = useNavigate();

  if (loading) return <div className="loading">{t("profile.loading")}</div>;

  const memberSince = profile?.created_at ? formatMemberSince(profile.created_at) : null;

  return (
    <div className="page">
      <div className="profile-hero">
        <div className="profile-hero__band" />
        <div className="profile-hero__body">
          <div className="profile-hero__avatar">{initialsFromName(profile?.username)}</div>

          <div className="profile-hero__info">
            <h1 className="profile-hero__name">{profile?.username}</h1>
            <p className="profile-hero__email">{profile?.email}</p>
            {memberSince && (
              <p className="profile-hero__since">
                {t("profile.memberSince")} <strong>{memberSince}</strong>
              </p>
            )}

            <div className="profile-hero__stats">
              <Link to="/favorites" className="profile-pill profile-pill--link">
                <span className="profile-pill__num">{favCount}</span>
                <span className="profile-pill__label">{t("profile.favorites")}</span>
              </Link>
              <Link to="/watchlist" className="profile-pill profile-pill--link">
                <span className="profile-pill__num">{watchCount}</span>
                <span className="profile-pill__label">{t("profile.toWatch")}</span>
              </Link>
              <Link to="/history" className="profile-pill profile-pill--link">
                <span className="profile-pill__num">{watchedCount}</span>
                <span className="profile-pill__label">{t("profile.watched")}</span>
              </Link>
            </div>
          </div>

          <button
            type="button"
            className="btn btn-ghost profile-hero__logout"
            onClick={async () => {
              await onLogout();
              navigate("/login");
            }}
          >
            {t("profile.logout")}
          </button>
        </div>
      </div>

      <div className="profile-quicklinks">
        <Link to="/favorites" className="profile-ql-card">
          <div className="profile-ql-card__icon">
            <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
              <path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z" />
            </svg>
          </div>
          <div className="profile-ql-card__body">
            <p className="profile-ql-card__title">{t("profile.myFavorites")}</p>
            <p className="profile-ql-card__sub">{t("profile.favoritesSub", { count: favCount })}</p>
          </div>
          <svg className="profile-ql-card__arrow" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <polyline points="9 18 15 12 9 6" />
          </svg>
        </Link>

        <Link to="/watchlist" className="profile-ql-card">
          <div className="profile-ql-card__icon">
            <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
              <rect x="2" y="3" width="20" height="14" rx="2" />
              <path d="M8 21h8M12 17v4" />
            </svg>
          </div>
          <div className="profile-ql-card__body">
            <p className="profile-ql-card__title">{t("profile.myWatchlist")}</p>
            <p className="profile-ql-card__sub">{t("profile.watchlistSub", { count: watchCount })}</p>
          </div>
          <svg className="profile-ql-card__arrow" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <polyline points="9 18 15 12 9 6" />
          </svg>
        </Link>

        <Link to="/history" className="profile-ql-card">
          <div className="profile-ql-card__icon">
            <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
              <path d="M3 3v18h18" />
              <path d="M7 12l3 3 7-7" />
            </svg>
          </div>
          <div className="profile-ql-card__body">
            <p className="profile-ql-card__title">{t("profile.watchedTitle")}</p>
            <p className="profile-ql-card__sub">{t("profile.watchedSub", { count: watchedCount })}</p>
          </div>
          <svg className="profile-ql-card__arrow" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <polyline points="9 18 15 12 9 6" />
          </svg>
        </Link>

        <Link to="/stats" className="profile-ql-card">
          <div className="profile-ql-card__icon">
            <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
              <path d="M4 19V5" />
              <path d="M4 12h4l2-5 4 10 2-5h6" />
            </svg>
          </div>
          <div className="profile-ql-card__body">
            <p className="profile-ql-card__title">{t("profile.statsCard")}</p>
            <p className="profile-ql-card__sub">{t("profile.statsSub")}</p>
          </div>
          <svg className="profile-ql-card__arrow" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <polyline points="9 18 15 12 9 6" />
          </svg>
        </Link>

        {userRole === "admin" && (
          <Link to="/admin" className="profile-ql-card profile-ql-card--admin">
            <div className="profile-ql-card__icon">
              <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
                <path d="M12 2L2 7l10 5 10-5-10-5z" />
                <path d="M2 17l10 5 10-5" />
                <path d="M2 12l10 5 10-5" />
              </svg>
            </div>
            <div className="profile-ql-card__body">
              <p className="profile-ql-card__title">{t("profile.adminCard")}</p>
              <p className="profile-ql-card__sub">{t("profile.adminSub")}</p>
            </div>
            <svg className="profile-ql-card__arrow" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <polyline points="9 18 15 12 9 6" />
            </svg>
          </Link>
        )}
      </div>

      <section className="profile-section" aria-labelledby="profile-reviews-heading">
        <div className="profile-section__head">
          <div>
            <p className="profile-section__eyebrow">{t("profile.reviewsEyebrow")}</p>
            <h2 id="profile-reviews-heading" className="profile-section__title">
              {t("profile.reviewsTitle")}
              {myReviews.length > 0 && <span className="profile-section__count">{myReviews.length}</span>}
            </h2>
          </div>
        </div>
        {myReviews.length === 0 ? (
          <p className="profile-section__empty">{t("profile.reviewsEmpty")}</p>
        ) : (
          <ul className="profile-review-list">
            {myReviews.map((r) => {
              const poster = reviewPosterUrl(r.movie_poster_path);
              const title = r.movie_title || t("profile.movieFallback", { id: r.movie_id });
              const note = r.rating != null ? Number(r.rating).toFixed(1) : "—";
              const when = formatReviewDate(r.updated_at || r.created_at);
              return (
                <li key={r.id}>
                  <Link to={`/movies/${r.movie_id}`} className="profile-review-card">
                    {poster ? (
                      <img className="profile-review-card__poster" src={poster} alt="" width={56} height={84} loading="lazy" />
                    ) : (
                      <div className="profile-review-card__poster profile-review-card__poster--empty" aria-hidden>
                        {t("movie.na")}
                      </div>
                    )}
                    <div className="profile-review-card__body">
                      <p className="profile-review-card__title">{title}</p>
                      <p className="profile-review-card__meta">
                        <span className="profile-review-card__rating">{note} / 10</span>
                        {when && <span className="profile-review-card__date">{when}</span>}
                      </p>
                      {r.comment && <p className="profile-review-card__comment">{r.comment}</p>}
                    </div>
                  </Link>
                </li>
              );
            })}
          </ul>
        )}
      </section>

      <ProfileAppearanceSection />
    </div>
  );
}
