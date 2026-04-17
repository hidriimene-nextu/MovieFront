// historique films vus
import HistoryPageView from "./components/HistoryPageView";
import { useWatchedHistoryPage } from "./hooks/useWatchedHistoryPage";

export default function HistoryPage() {
  const { movies, loading, removingId, removeMovie, toast } = useWatchedHistoryPage();

  return (
    <HistoryPageView
      loading={loading}
      movies={movies}
      removingId={removingId}
      onRemoveMovie={removeMovie}
      toast={toast}
    />
  );
}
