import { Link } from "react-router-dom";
import { useTranslation } from "react-i18next";
import CollectionModal from "../../../components/CollectionModal";
import ToastPopup from "../../../components/ToastPopup";
import LibraryMovieCard from "./LibraryMovieCard";
import UserCollectionCarousel from "./UserCollectionCarousel";
import ConfirmModal from "./ConfirmModal";

// affiche les listes + modales, tout vient du parent
export default function UserLibraryPageView({
  loading,
  copy,
  movies,
  collections,
  removingId,
  onRemoveMovie,
  showModal,
  onCloseModal,
  onOpenModal,
  onSaveCollection,
  confirmDel,
  onRequestDeleteCollection,
  onCancelDeleteCollection,
  onConfirmDeleteCollection,
  toast,
}) {
  const { t } = useTranslation("common");

  if (loading) return <div className="loading">{t("library.loading")}</div>;

  return (
    <div className="page">
      <div className="listpage-header">
        <div>
          <p className="listpage-header__eyebrow">{t("library.eyebrow")}</p>
          <h1 className="listpage-header__title">{copy.pageTitle}</h1>
        </div>
        <div className="listpage-header__meta">
          <span className="listpage-badge">{t("library.filmCount", { count: movies.length })}</span>
        </div>
      </div>

      <div className="fav-section">
        <div className="fav-section__head">
          <h2 className="fav-section__title">
            {t("library.collections")}
            {collections.length > 0 && <span className="fav-section__count">{collections.length}</span>}
          </h2>
          <button type="button" className="btn btn-outline fav-section__new" onClick={onOpenModal}>
            {t("library.newCollection")}
          </button>
        </div>
        {collections.length === 0 ? (
          <p className="fav-section__empty">
            {t("library.noCollection")}{" "}
            <button type="button" className="fav-section__link" onClick={onOpenModal}>
              {t("library.createOne")}
            </button>
          </p>
        ) : (
          <UserCollectionCarousel collections={collections} onDeleteRequest={onRequestDeleteCollection} />
        )}
      </div>

      <div className="fav-section">
        <div className="fav-section__head">
          <h2 className="fav-section__title">
            {copy.moviesSectionTitle}
            {movies.length > 0 && <span className="fav-section__count">{movies.length}</span>}
          </h2>
        </div>
        {movies.length === 0 ? (
          <div className="col-empty" style={{ padding: "2.5rem 1rem" }}>
            <p className="col-empty__title">{copy.moviesEmptyTitle}</p>
            <p className="col-empty__sub">{copy.moviesEmptySub}</p>
            <Link to="/" className="btn-primary" style={{ marginTop: "1rem" }}>
              {t("library.explorer")}
            </Link>
          </div>
        ) : (
          <div className="col-grid col-grid--compact">
            {movies.map((m) => (
              <LibraryMovieCard
                key={m.id}
                movie={m}
                removingId={removingId}
                onRemove={onRemoveMovie}
                removeAriaLabel={copy.removeMovieAria}
              />
            ))}
          </div>
        )}
      </div>

      {showModal && <CollectionModal onSave={onSaveCollection} onClose={onCloseModal} />}

      {confirmDel && (
        <ConfirmModal
          title={t("library.confirmDeleteTitle")}
          message={copy.deleteCollectionMessage(confirmDel.name)}
          onCancel={onCancelDeleteCollection}
          onConfirm={onConfirmDeleteCollection}
        />
      )}

      <ToastPopup toast={toast} />
    </div>
  );
}
