// grille des collections + creer
import { Link } from "react-router-dom";
import { useTranslation } from "react-i18next";
import CollectionModal from "../../../components/CollectionModal";
import ToastPopup from "../../../components/ToastPopup";
import ConfirmModal from "../../library/components/ConfirmModal";
import { resolveTmdbImage } from "../../../lib/tmdb";

function CollectionGridCard({ col, onDeleteRequest }) {
  const { t } = useTranslation("common");
  const cover = col.cover_url
    ? col.cover_url
    : col.first_poster
      ? resolveTmdbImage(col.first_poster, "w300")
      : null;

  return (
    <div className="coll-card">
      <Link to={`/collections/${col.id}`} className="coll-card__cover-wrap">
        {cover ? (
          <img className="coll-card__cover" src={cover} alt={col.name} loading="lazy" />
        ) : (
          <div className="coll-card__cover--empty">
            <span>{t("movie.na")}</span>
          </div>
        )}
        <div className="coll-card__overlay-badge">{t("collections.filmCount", { count: col.movie_count })}</div>
      </Link>

      <div className="coll-card__body">
        <Link to={`/collections/${col.id}`} className="coll-card__name">
          {col.name}
        </Link>
        {col.description && <p className="coll-card__desc">{col.description}</p>}
      </div>

      <button
        type="button"
        className="coll-card__delete"
        onClick={() => onDeleteRequest(col)}
        aria-label={t("collections.deleteAria")}
      >
        X
      </button>
    </div>
  );
}

export default function CollectionsOverviewView({
  loading,
  collections,
  showModal,
  onOpenModal,
  onCloseModal,
  onSaveCollection,
  confirmDel,
  onRequestDelete,
  onCancelDelete,
  onConfirmDelete,
  toast,
}) {
  const { t } = useTranslation("common");

  if (loading) return <div className="loading">{t("collections.loading")}</div>;

  return (
    <div className="page">
      <div className="col-header">
        <div>
          <h1 className="page-title">{t("collections.pageTitle")}</h1>
          <p className="col-header__sub">{t("collections.subtitle")}</p>
        </div>
        <button type="button" className="btn btn-primary" onClick={onOpenModal}>
          {t("collections.newBtn")}
        </button>
      </div>

      {collections.length === 0 ? (
        <div className="col-empty">
          <span className="col-empty__icon">COL</span>
          <p className="col-empty__title">{t("collections.emptyTitle")}</p>
          <p className="col-empty__sub">{t("collections.emptySub")}</p>
          <button type="button" className="btn btn-primary" style={{ marginTop: "1.25rem" }} onClick={onOpenModal}>
            {t("collections.createBtn")}
          </button>
        </div>
      ) : (
        <div className="coll-grid">
          {collections.map((col) => (
            <CollectionGridCard key={col.id} col={col} onDeleteRequest={onRequestDelete} />
          ))}
        </div>
      )}

      {showModal && <CollectionModal onSave={onSaveCollection} onClose={onCloseModal} />}

      {confirmDel && (
        <ConfirmModal
          title={t("library.confirmDeleteTitle")}
          message={t("collections.deleteForever", { name: confirmDel.name })}
          onCancel={onCancelDelete}
          onConfirm={onConfirmDelete}
        />
      )}

      <ToastPopup toast={toast} />
    </div>
  );
}
