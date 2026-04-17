// ligne horizontale de cartes (carrousel maison)
import { Link } from "react-router-dom";
import { useId } from "react";
import { useTranslation } from "react-i18next";

const TMDB_BASE = "https://image.tmdb.org/t/p/";

function resolveImage(path, size = "w300") {
  if (!path) return null;
  if (path.startsWith("http") || path.startsWith("/uploads")) return path;
  return `${TMDB_BASE}${size}${path}`;
}

function RowCard({ movie }) {
  const year = movie.release_date
    ? new Date(movie.release_date).getFullYear()
    : null;

  const posterSrc = resolveImage(movie.poster_path);

  return (
    <Link
      to={`/movies/${movie.id}`}
      className="surface-card-strong group w-[110px] shrink-0 overflow-hidden transition duration-200 hover:-translate-y-1 hover:shadow-[var(--shadow-md)] sm:w-[130px]"
    >
      {posterSrc ? (
        <img
          className="aspect-[2/3] w-full bg-[var(--surface2)] object-cover transition duration-300 group-hover:scale-[1.03]"
          src={posterSrc}
          alt={movie.title}
          loading="lazy"
        />
      ) : (
        <div className="flex aspect-[2/3] w-full items-center justify-center bg-[linear-gradient(160deg,var(--surface2)_0%,#f0e0cc_100%)] text-xs font-semibold text-[var(--text-light)]">
          N/A
        </div>
      )}
      <div className="p-2.5">
        <p className="line-clamp-2 text-xs font-semibold leading-4 text-[var(--text)]">{movie.title}</p>
        {year && <p className="mt-1 text-[11px] text-[var(--text-muted)]">{year}</p>}
      </div>
    </Link>
  );
}

export default function MovieRow({ genre }) {
  const { t } = useTranslation("common");
  const headingId = useId();

  if (!genre?.movies?.length) return null;

  const exploreTo = genre.id != null ? `/?genre=${genre.id}` : "/";

  return (
    <section className="movie-row__surface space-y-4" aria-labelledby={headingId}>
      <div className="flex items-center justify-between gap-3">
        <h2 id={headingId} className="display-font text-xl font-bold text-[var(--text)]">
          {genre.name}
        </h2>
        <Link
          to={exploreTo}
          className="text-xs font-semibold uppercase tracking-[0.12em] text-[var(--accent)] transition hover:opacity-80"
          aria-label={t("a11y.exploreGenreRow", { name: genre.name })}
        >
          {t("home.exploreRow")}
        </Link>
      </div>

      <div className="flex gap-3 overflow-x-auto pb-3 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
        {genre.movies.map((movie) => (
          <RowCard key={movie.id} movie={movie} />
        ))}
      </div>
    </section>
  );
}
