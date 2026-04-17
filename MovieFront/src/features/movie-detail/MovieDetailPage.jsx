// assemble hooks + vue fiche film
import { useState } from "react";
import { useTranslation } from "react-i18next";
import { useAuth } from "../../context/AuthContext";
import MovieDetailView from "./components/MovieDetailView";
import { useMovieDetail } from "./hooks/useMovieDetail";
import { useWatchedAction } from "./hooks/useWatchedAction";

export default function MovieDetailPage() {
  const { t } = useTranslation("common");
  const { user } = useAuth();
  const { id, movie, cast, loading, error } = useMovieDetail();
  const [favWatchTick, setFavWatchTick] = useState(0);
  const watched = useWatchedAction(id, user, favWatchTick);

  if (loading) return <div className="loading">{t("movie.loading")}</div>;
  if (error) return <div className="loading">{error}</div>;
  if (!movie) return null;

  return (
    <MovieDetailView
      movieId={id}
      movie={movie}
      cast={cast}
      user={user}
      onFavWatchSaved={() => setFavWatchTick((tick) => tick + 1)}
      saveState={watched.saveState}
      watchedLoading={watched.loading}
      watchedBusy={watched.busy}
      watchedToast={watched.toast}
      onAddWatched={watched.onAddWatched}
      onRemoveWatched={watched.onRemoveWatched}
    />
  );
}
