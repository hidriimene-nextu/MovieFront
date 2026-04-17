import { useId } from "react";
import { useTranslation } from "react-i18next";
import { SORT_OPTIONS, RATING_OPTIONS } from "../constants";

// barre filtres, zero state interne tout est en props
export default function HomeSmartbarView({
  search,
  onSearchChange,
  onClearSearch,
  sort,
  onSortChange,
  rating,
  onRatingChange,
  genre,
  onGenreChange,
  genres,
}) {
  const { t } = useTranslation("common");
  const uid = useId();
  const searchInputId = `smartbar-search-${uid}`;

  return (
    <div className="smartbar" role="search" aria-label={t("a11y.searchRegion")}>
      <div className="smartbar__inner">
        <div className="smartbar__search">
          <span className="smartbar__icon" aria-hidden="true">
            ⌕
          </span>
          <label htmlFor={searchInputId} className="sr-only">
            {t("a11y.searchLabel")}
          </label>
          <input
            id={searchInputId}
            type="search"
            autoComplete="off"
            className="smartbar__input"
            placeholder={t("home.searchPlaceholder")}
            value={search}
            onChange={(e) => onSearchChange(e.target.value)}
          />
          {search && (
            <button
              type="button"
              className="smartbar__clear"
              onClick={onClearSearch}
              aria-label={t("a11y.clearSearch")}
            >
              <span aria-hidden="true">×</span>
            </button>
          )}
        </div>

        <div className="smartbar__sep" aria-hidden="true" />

        <select
          className="smartbar__select"
          value={sort}
          onChange={(e) => onSortChange(e.target.value)}
          aria-label={t("a11y.sortBy")}
        >
          {SORT_OPTIONS.map((o) => (
            <option key={o.value} value={o.value}>
              {t(`home.${o.labelKey}`)}
            </option>
          ))}
        </select>

        <select
          className="smartbar__select"
          value={rating}
          onChange={(e) => onRatingChange(Number(e.target.value))}
          aria-label={t("a11y.minRating")}
        >
          {RATING_OPTIONS.map((o) => (
            <option key={o.value} value={o.value}>
              {o.labelKey ? t(`home.${o.labelKey}`) : o.suffix}
            </option>
          ))}
        </select>

        <select
          className="smartbar__select"
          value={genre}
          onChange={(e) => onGenreChange(e.target.value)}
          aria-label={t("a11y.genreFilter")}
        >
          <option value="">{t("home.allGenres")}</option>
          {genres.map((g) => (
            <option key={g.id} value={g.id}>
              {g.name}
            </option>
          ))}
        </select>
      </div>
    </div>
  );
}
