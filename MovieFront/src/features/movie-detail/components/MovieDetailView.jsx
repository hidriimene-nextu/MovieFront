// layout fiche : poster, infos, bande annonce, casting
import { Link } from "react-router-dom";
import { useMemo } from "react";
import { useTranslation } from "react-i18next";
import { resolveTmdbImage } from "../../../lib/tmdb";
import FavDropdown from "../../../components/FavDropdown";
import CastCard from "./CastCard";
import MovieReviewsSection from "./MovieReviewsSection";
import WatchedActionView from "./WatchedActionView";

function formatUsd(value, locale) {
  if (value == null || Number(value) <= 0) return null;
  return new Intl.NumberFormat(locale, {
    style: "currency",
    currency: "USD",
    maximumFractionDigits: 0,
  }).format(Number(value));
}

export default function MovieDetailView({
  movieId,
  movie,
  cast,
  user,
  onFavWatchSaved,
  saveState,
  watchedLoading,
  watchedBusy,
  watchedToast,
  onAddWatched,
  onRemoveWatched,
}) {
  const { t, i18n } = useTranslation("common");

  const locale = useMemo(() => {
    const lang = (i18n.language || "fr").split("-")[0];
    if (lang === "en") return "en-US";
    if (lang === "it") return "it-IT";
    return "fr-FR";
  }, [i18n.language]);

  const year = movie.release_date ? new Date(movie.release_date).getFullYear() : null;
  const rating = movie.vote_average ? Number(movie.vote_average).toFixed(1) : null;
  const runtime = movie.runtime ? `${movie.runtime} min` : null;
  const backdrop = movie.backdrop_path ? resolveTmdbImage(movie.backdrop_path, "w1280") : null;
  const poster = movie.poster_path ? resolveTmdbImage(movie.poster_path, "w500") : null;

  return (
    <div className="page">
      <Link to="/" className="back-link movie-detail-back">
        {t("movie.backCatalog")}
      </Link>

      {backdrop && (
        <div
          style={{
            borderRadius: "var(--radius)",
            overflow: "hidden",
            marginBottom: "1.75rem",
            maxHeight: 320,
            position: "relative",
          }}
        >
          <img
            src={backdrop}
            alt=""
            style={{ width: "100%", height: 320, objectFit: "cover", display: "block" }}
          />
          <div
            style={{
              position: "absolute",
              inset: 0,
              background: "linear-gradient(to top, var(--bg) 0%, transparent 60%)",
            }}
          />
        </div>
      )}

      <div className="movie-detail">
        <div>
          {poster ? (
            <img className="movie-detail__poster" src={poster} alt={movie.title} />
          ) : (
            <div className="movie-detail__poster--placeholder">{t("movie.na")}</div>
          )}
        </div>

        <div>
          <h1 className="movie-detail__title">{movie.title}</h1>

          <div className="movie-detail__meta">
            {year && (
              <span>
                {t("movie.releaseLabel")} {year}
              </span>
            )}
            {runtime && (
              <span>
                {t("movie.durationLabel")} {runtime}
              </span>
            )}
            {movie.vote_count && (
              <span style={{ color: "var(--text-muted)" }}>
                {t("movie.voteCount", { count: movie.vote_count })}
              </span>
            )}
          </div>

          {Array.isArray(movie.genres) && movie.genres.length > 0 && (
            <ul className="movie-detail__genres">
              {movie.genres.map((g) => (
                <li key={g.id} className="movie-detail__genre-pill">
                  {g.name}
                </li>
              ))}
            </ul>
          )}

          {rating && (
            <div className="movie-detail__rating">
              <span className="movie-detail__rating-label">{t("movie.tmdbRating")}</span>
              <span>
                {rating} / 10
              </span>
            </div>
          )}

          <div className="movie-detail__actions">
            {user ? (
              <>
                <FavDropdown
                  movieId={movieId}
                  type="favorites"
                  label={t("movie.favorites")}
                  directEndpoint="/users/favorites"
                  onSaved={onFavWatchSaved}
                />
                <FavDropdown
                  movieId={movieId}
                  type="watchlist"
                  label={t("movie.watchlist")}
                  directEndpoint="/users/watchlist"
                  onSaved={onFavWatchSaved}
                  directBlocked={Boolean(saveState?.inWatched)}
                  directBlockedTitle={t("favDropdown.blockedBecauseWatched")}
                />
                <WatchedActionView
                  toast={watchedToast}
                  loading={watchedLoading}
                  saveState={saveState}
                  busy={watchedBusy}
                  onAddWatched={onAddWatched}
                  onRemoveWatched={onRemoveWatched}
                />
              </>
            ) : (
              <Link to="/login" className="btn btn-ghost">
                {t("movie.loginToSave")}
              </Link>
            )}
          </div>

          {movie.overview && <p className="movie-detail__overview">{movie.overview}</p>}

          <dl className="movie-detail__financials">
            <div className="movie-detail__financials-row">
              <dt>{t("movie.budget")}</dt>
              <dd>{formatUsd(movie.budget, locale) ?? t("movie.notDisclosed")}</dd>
            </div>
            <div className="movie-detail__financials-row">
              <dt>{t("movie.revenue")}</dt>
              <dd>{formatUsd(movie.revenue, locale) ?? t("movie.notDisclosed")}</dd>
            </div>
          </dl>
        </div>
      </div>

      {movie.trailer_youtube_key && (
        <div className="cast-section movie-detail__trailer">
          <h2 className="cast-section__title movie-detail__trailer-title">{t("movie.trailer")}</h2>
          <div className="movie-detail__trailer-frame">
            <iframe
              title={t("movie.trailerIframe", { title: movie.title })}
              src={`https://www.youtube.com/embed/${movie.trailer_youtube_key}`}
              allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
              allowFullScreen
            />
          </div>
        </div>
      )}

      {cast.length > 0 && (
        <div className="cast-section">
          <h2 className="cast-section__title">
            {t("movie.cast")}
            <span className="cast-section__count">{cast.length}</span>
          </h2>
          <div className="cast-carousel">
            {cast.map((actor) => (
              <CastCard key={actor.id} actor={actor} />
            ))}
          </div>
        </div>
      )}

      <MovieReviewsSection movieId={movieId} user={user} />
    </div>
  );
}
