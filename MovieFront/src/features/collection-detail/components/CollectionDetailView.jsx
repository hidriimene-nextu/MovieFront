// detail collection : films + boutons editer
import { Link } from "react-router-dom";
import { useTranslation } from "react-i18next";
import CollectionModal from "../../../components/CollectionModal";
import ToastPopup from "../../../components/ToastPopup";
import LibraryMovieCard from "../../library/components/LibraryMovieCard";
import ConfirmModal from "../../library/components/ConfirmModal";

export default function CollectionDetailView({
  onBack,
  collection,
  movies,
  removingId,
  onRemoveMovie,
  heroImg,
  showEdit,
  onOpenEdit,
  onCloseEdit,
  onSaveEdit,
  confirmDel,
  onOpenDeleteConfirm,
  onCloseDeleteConfirm,
  onConfirmDelete,
  toast,
}) {
  const { t } = useTranslation("common");

  if (!collection) return null;

  return (
    <div className="page">
      <button type="button" className="back-link coll-detail-back" onClick={onBack}>
        {t("collectionDetail.backLink")}
      </button>

      <div className="coll-detail-hero">
        {heroImg && <img className="coll-detail-hero__bg" src={heroImg} alt="" aria-hidden />}
        <div className="coll-detail-hero__content">
          <div className="coll-detail-hero__meta">
            <span className="coll-detail-hero__badge">{t("collections.filmCount", { count: movies.length })}</span>
          </div>
          <h1 className="coll-detail-hero__title">{collection.name}</h1>
          {collection.description && <p className="coll-detail-hero__desc">{collection.description}</p>}
          <div className="coll-detail-hero__actions">
            <button type="button" className="btn btn-secondary" onClick={onOpenEdit}>
              {t("admin.edit")}
            </button>
            <button type="button" className="btn btn-danger-ghost" onClick={onOpenDeleteConfirm}>
              {t("admin.delete")}
            </button>
          </div>
        </div>
      </div>

      {movies.length === 0 ? (
        <div className="col-empty" style={{ paddingTop: "3rem" }}>
          <span className="col-empty__icon">VIDE</span>
          <p className="col-empty__title">{t("collectionDetail.emptyTitle")}</p>
          <p className="col-empty__sub">{t("collectionDetail.emptySub")}</p>
          <Link to="/" className="btn btn-primary" style={{ marginTop: "1.25rem" }}>
            {t("library.explorer")}
          </Link>
        </div>
      ) : (
        <div className="col-grid" style={{ marginTop: "2rem" }}>
          {movies.map((movie) => (
            <LibraryMovieCard
              key={movie.id}
              movie={movie}
              removingId={removingId}
              onRemove={onRemoveMovie}
              removeAriaLabel={t("library.removeAria")}
            />
          ))}
        </div>
      )}

      {showEdit && <CollectionModal initial={collection} onSave={onSaveEdit} onClose={onCloseEdit} />}

      {confirmDel && (
        <ConfirmModal
          title={t("collectionDetail.confirmTitle")}
          message={t("collectionDetail.confirmMsg")}
          onCancel={onCloseDeleteConfirm}
          onConfirm={onConfirmDelete}
        />
      )}

      <ToastPopup toast={toast} />
    </div>
  );
}
