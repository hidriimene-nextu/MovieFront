// boutons vu / favoris / watchlist sous la fiche
import { useTranslation } from "react-i18next";
import ToastPopup from "../../../components/ToastPopup";

export default function WatchedActionView({
  toast,
  loading,
  saveState,
  busy,
  onAddWatched,
  onRemoveWatched,
}) {
  const { t } = useTranslation("common");

  if (loading || !saveState) {
    return <span className="movie-detail__watched-loading">…</span>;
  }

  return (
    <>
      <ToastPopup toast={toast} />
      {saveState.inWatched ? (
        <button type="button" className="btn btn-outline" onClick={onRemoveWatched} disabled={busy}>
          {t("watched.remove")}
        </button>
      ) : saveState.inWatchlist ? (
        <p className="movie-detail__watched-hint">{t("watched.hint")}</p>
      ) : (
        <button type="button" className="btn btn-primary" onClick={onAddWatched} disabled={busy}>
          {t("watched.add")}
        </button>
      )}
    </>
  );
}
