// resultats grille quand tu filtres sur laccueil
import { useTranslation } from "react-i18next";
import MovieCard from "../../../components/MovieCard";

export default function FilteredMovieResultsView({
  error,
  total,
  loading,
  movies,
  loadingMore,
  sentinelRef,
}) {
  const { t } = useTranslation("common");

  if (error) {
    return (
      <div className="page" style={{ paddingTop: "1.5rem" }} role="alert">
        <div className="loading">{error}</div>
      </div>
    );
  }

  return (
    <section
      className="page"
      style={{ paddingTop: "1.5rem" }}
      aria-label={t("a11y.filteredResults")}
      aria-busy={loading}
    >
      {total > 0 && (
        <p className="results-count" style={{ marginBottom: "1rem" }} aria-live="polite">
          {t("home.filmCount", { count: total })}
        </p>
      )}

      {loading ? (
        <div className="loading" role="status" aria-live="polite">
          {t("home.loading")}
        </div>
      ) : movies.length === 0 ? (
        <div className="empty-state" role="status">
          {t("home.empty")}
        </div>
      ) : (
        <>
          <div className="movie-grid">
            {movies.map((movie) => (
              <MovieCard key={movie.id} movie={movie} />
            ))}
          </div>
          {loadingMore && (
            <div className="loading-more" role="status" aria-live="polite">
              {t("home.loading")}
            </div>
          )}
          {!loadingMore && movies.length >= total && movies.length > 0 && (
            <div className="end-of-results" role="status">
              {t("home.endCatalog")}
            </div>
          )}
          <div ref={sentinelRef} className="sentinel" aria-hidden="true" />
        </>
      )}
    </section>
  );
}
