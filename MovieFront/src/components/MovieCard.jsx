// carte film grille (poster + note)
import { Link } from "react-router-dom";

const TMDB_BASE = "https://image.tmdb.org/t/p/";

function resolveImage(path, size = "w300") {
  if (!path) return null;
  if (path.startsWith("http") || path.startsWith("/uploads")) return path;
  return `${TMDB_BASE}${size}${path}`;
}

export default function MovieCard({ movie }) {
  const year = movie.release_date
    ? new Date(movie.release_date).getFullYear()
    : "-";

  const rating = movie.vote_average
    ? Number(movie.vote_average).toFixed(1)
    : null;

  const posterSrc = resolveImage(movie.poster_path);

  return (
    <Link
      to={`/movies/${movie.id}`}
      className="surface-card-strong movie-card-link group flex flex-col overflow-hidden transition duration-200 hover:-translate-y-1 hover:shadow-[var(--shadow-lg)]"
    >
      {posterSrc ? (
        <img
          className="aspect-[2/3] w-full bg-[var(--surface2)] object-cover"
          src={posterSrc}
          alt={movie.title}
          loading="lazy"
        />
      ) : (
        <div className="flex aspect-[2/3] w-full items-center justify-center bg-[linear-gradient(160deg,var(--surface2)_0%,#f0e0cc_100%)] text-sm font-semibold text-[var(--text-light)]">N/A</div>
      )}

      <div className="flex flex-1 flex-col gap-1 p-3">
        <p className="line-clamp-2 text-sm font-semibold leading-5 text-[var(--text)]">{movie.title}</p>
        <div className="mt-auto flex items-center justify-between text-xs text-[var(--text-muted)]">
          <span>{year}</span>
          {rating && <span className="font-semibold text-[var(--star)]">{rating}/10</span>}
        </div>
      </div>
    </Link>
  );
}
