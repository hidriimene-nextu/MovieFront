// watchlist + collections type wl
import { useTranslation } from "react-i18next";
import UserLibraryPageView from "./components/UserLibraryPageView";
import { useUserLibraryPage } from "./hooks/useUserLibraryPage";

export default function WatchlistPage() {
  const { t } = useTranslation("common");
  const s = useUserLibraryPage("watchlist");

  const copy = {
    pageTitle: t("library.watchlistTitle"),
    moviesSectionTitle: t("library.watchlistSection"),
    moviesEmptyTitle: t("library.watchlistEmpty"),
    moviesEmptySub: t("library.watchlistEmptySub"),
    removeMovieAria: t("library.removeAria"),
    deleteCollectionMessage: (name) => t("library.deleteCollectionWatchlist", { name }),
  };

  return (
    <UserLibraryPageView
      loading={s.loading}
      copy={copy}
      movies={s.movies}
      collections={s.collections}
      removingId={s.removingId}
      onRemoveMovie={s.removeMovie}
      showModal={s.showModal}
      onOpenModal={() => s.setShowModal(true)}
      onCloseModal={() => s.setShowModal(false)}
      onSaveCollection={s.handleCreateCollection}
      confirmDel={s.confirmDel}
      onRequestDeleteCollection={s.setConfirmDel}
      onCancelDeleteCollection={() => s.setConfirmDel(null)}
      onConfirmDeleteCollection={s.confirmDeleteCollection}
      toast={s.toast}
    />
  );
}
