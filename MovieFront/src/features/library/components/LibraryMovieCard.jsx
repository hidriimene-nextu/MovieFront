import { Link } from "react-router-dom";
import { resolveTmdbImage } from "../../../lib/tmdb";

// carte avec bouton retirer selon la page
export default function LibraryMovieCard({ movie, removingId, onRemove, removeAriaLabel }) {
  const year = movie.release_date ? new Date(movie.release_date).getFullYear() : null;
  const rating = movie.vote_average ? Number(movie.vote_average).toFixed(1) : null;
  const busy = removingId === movie.id;
  const poster = resolveTmdbImage(movie.poster_path, "w300");

  return (
    <div className="col-card">
      <Link to={`/movies/${movie.id}`} className="col-card__poster-wrap">
        {poster ? (
          <img className="col-card__poster" src={poster} alt={movie.title} loading="lazy" />
        ) : (
          <div className="col-card__poster--placeholder">N/A</div>
        )}
        <div className="col-card__overlay">
          <button
            type="button"
            className={`col-card__remove${busy ? " col-card__remove--busy" : ""}`}
            aria-label={removeAriaLabel}
            tabIndex={-1}
            onClick={(e) => {
              e.preventDefault();
              e.stopPropagation();
              if (!busy) onRemove(movie.id);
            }}
          >
            {busy ? "..." : "X"}
          </button>
        </div>
      </Link>
      <div className="col-card__info">
        <p className="col-card__title">{movie.title}</p>
        <div className="col-card__meta">
          {year && <span>{year}</span>}
          {rating && <span className="col-card__rating">{rating}/10</span>}
        </div>
      </div>
    </div>
  );
}
