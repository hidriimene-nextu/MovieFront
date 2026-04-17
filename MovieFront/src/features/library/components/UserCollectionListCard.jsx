// carte resume dune collection sur le profil
import { Link } from "react-router-dom";
import { useTranslation } from "react-i18next";
import { resolveTmdbImage } from "../../../lib/tmdb";

export default function UserCollectionListCard({ collection, onDeleteRequest }) {
  const { t } = useTranslation("common");
  const cover = collection.cover_url
    ? collection.cover_url
    : collection.first_poster
      ? resolveTmdbImage(collection.first_poster, "w300")
      : null;

  return (
    <div className="coll-card">
      <Link to={`/collections/${collection.id}`} className="coll-card__cover-wrap">
        {cover ? (
          <img className="coll-card__cover" src={cover} alt={collection.name} loading="lazy" />
        ) : (
          <div className="coll-card__cover--empty">
            <span>COL</span>
          </div>
        )}
        <div className="coll-card__overlay-badge">{t("collections.filmCount", { count: collection.movie_count })}</div>
      </Link>
      <div className="coll-card__body">
        <Link to={`/collections/${collection.id}`} className="coll-card__name">
          {collection.name}
        </Link>
        {collection.description && <p className="coll-card__desc">{collection.description}</p>}
      </div>
      <button
        type="button"
        className="coll-card__delete"
        onClick={() => onDeleteRequest(collection)}
        aria-label={t("collections.deleteAria")}
      >
        X
      </button>
    </div>
  );
}
