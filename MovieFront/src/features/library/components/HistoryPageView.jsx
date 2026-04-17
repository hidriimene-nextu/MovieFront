// liste historique avec cartes
import { Link } from "react-router-dom";
import { useTranslation } from "react-i18next";
import ToastPopup from "../../../components/ToastPopup";
import LibraryMovieCard from "./LibraryMovieCard";

export default function HistoryPageView({ loading, movies, removingId, onRemoveMovie, toast }) {
  const { t } = useTranslation("common");

  if (loading) return <div className="loading">{t("library.loading")}</div>;

  return (
    <div className="page">
      <div className="listpage-header">
        <div>
          <p className="listpage-header__eyebrow">{t("library.eyebrow")}</p>
          <h1 className="listpage-header__title">{t("library.historyTitle")}</h1>
        </div>
        <div className="listpage-header__meta">
          <span className="listpage-badge">{t("library.filmCount", { count: movies.length })}</span>
          <Link to="/profile" className="btn btn-ghost">
            {t("library.profileLink")}
          </Link>
        </div>
      </div>

      <div className="fav-section">
        <div className="fav-section__head">
          <h2 className="fav-section__title">
            {t("library.historySection")}
            {movies.length > 0 && <span className="fav-section__count">{movies.length}</span>}
          </h2>
        </div>
        {movies.length === 0 ? (
          <div className="col-empty" style={{ padding: "2.5rem 1rem" }}>
            <p className="col-empty__title">{t("library.historyEmpty")}</p>
            <p className="col-empty__sub">{t("library.historyEmptySub")}</p>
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
                removeAriaLabel={t("library.removeHistoryAria")}
              />
            ))}
          </div>
        )}
      </div>

      <ToastPopup toast={toast} />
    </div>
  );
}
