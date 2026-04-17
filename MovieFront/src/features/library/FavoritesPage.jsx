// favoris + collections type favoris
import { useTranslation } from "react-i18next";
import UserLibraryPageView from "./components/UserLibraryPageView";
import { useUserLibraryPage } from "./hooks/useUserLibraryPage";

export default function FavoritesPage() {
  const { t } = useTranslation("common");
  const s = useUserLibraryPage("favorites");

  const copy = {
    pageTitle: t("library.favoritesTitle"),
    moviesSectionTitle: t("library.favoritesSection"),
    moviesEmptyTitle: t("library.favoritesEmpty"),
    moviesEmptySub: t("library.favoritesEmptySub"),
    removeMovieAria: t("library.removeAria"),
    deleteCollectionMessage: (name) => t("library.deleteCollectionFavorites", { name }),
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
