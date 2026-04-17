// gros bandeau accueil avec le film mis en avant
import { Link } from "react-router-dom";
import { useTranslation } from "react-i18next";
import { useAuth } from "../context/AuthContext";

const TMDB_BASE = "https://image.tmdb.org/t/p/";

function resolveImage(path, size = "w1280") {
  if (!path) return null;
  if (path.startsWith("http") || path.startsWith("/uploads")) return path;
  return `${TMDB_BASE}${size}${path}`;
}

export default function HeroSection({ movie }) {
  const { t } = useTranslation("common");
  const { user } = useAuth();

  if (!movie) return null;

  const year = movie.release_date ? new Date(movie.release_date).getFullYear() : null;
  const rating = movie.vote_average ? Number(movie.vote_average).toFixed(1) : null;
  const runtime = movie.runtime ? `${movie.runtime} min` : null;

  return (
    <section
      className="relative mb-12 overflow-hidden rounded-[34px] border border-[rgba(232,216,200,0.85)] bg-[var(--surface2)] shadow-[var(--shadow-lg)]"
      aria-labelledby="hero-featured-title"
    >
      {movie.backdrop_path && (
        <img
          className="absolute inset-0 h-full w-full object-cover object-center md:object-[center_20%]"
          src={resolveImage(movie.backdrop_path)}
          alt=""
          aria-hidden="true"
        />
      )}

      <div
        className="absolute inset-0"
        style={{
          background:
            "linear-gradient(to right, rgba(253,247,240,0.96) 0%, rgba(253,247,240,0.6) 45%, transparent 75%), linear-gradient(to top, rgba(253,247,240,0.98) 0%, transparent 40%)",
        }}
      />

      <div className="relative mx-auto flex min-h-[320px] max-w-7xl flex-col justify-end px-5 pb-10 pt-20 sm:min-h-[380px] sm:px-8 sm:pb-14 md:min-h-[500px] lg:min-h-[600px]">
        <div className="max-w-2xl">
          <p
            className="mb-3 inline-flex rounded-full border px-3 py-1 text-[11px] font-bold uppercase tracking-[0.16em]"
            style={{
              color: "var(--accent)",
              borderColor: "rgba(201,94,42,0.18)",
              background: "rgba(255,255,255,0.55)",
            }}
          >
            {t("home.heroEyebrow")}
          </p>

          <h1
            id="hero-featured-title"
            className="display-font mb-5 text-4xl font-black leading-none text-[var(--text)] sm:text-5xl lg:text-6xl"
          >
            {movie.title}
          </h1>

          <div className="mb-5 flex flex-wrap items-center gap-2 text-sm text-[var(--text-muted)]">
            {year && <span>{year}</span>}
            {runtime && (
              <>
                <span className="h-1 w-1 rounded-full bg-[var(--border)]" />
                <span>{runtime}</span>
              </>
            )}
            {rating && (
              <>
                <span className="h-1 w-1 rounded-full bg-[var(--border)]" />
                <span className="rounded-full bg-[rgba(255,248,232,0.92)] px-2.5 py-1 font-semibold text-[var(--star)] shadow-sm">
                  {rating}/10
                </span>
              </>
            )}
          </div>

          {movie.overview && (
            <p className="mb-7 hidden max-w-xl text-sm leading-7 text-[var(--text-muted)] sm:line-clamp-4 md:block">{movie.overview}</p>
          )}

          <div className="flex flex-wrap gap-3">
            <Link to={`/movies/${movie.id}`} className="btn-primary">
              {t("home.heroMoreDetails")}
            </Link>
            {!user && (
              <Link to={`/movies/${movie.id}`} className="btn-ghost">
                {t("home.heroMoreInfo")}
              </Link>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}
