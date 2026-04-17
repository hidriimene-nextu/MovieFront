export const LIMIT = 20;

// cles de tri, les libelles cest dans les traductions
export const SORT_OPTIONS = [
  { value: "release_date|desc", labelKey: "sortDateDesc" },
  { value: "release_date|asc", labelKey: "sortDateAsc" },
  { value: "vote_average|desc", labelKey: "sortRatingDesc" },
  { value: "vote_average|asc", labelKey: "sortRatingAsc" },
  { value: "title|asc", labelKey: "sortTitleAz" },
];

// filtre note mini, 0 = pas de filtre
export const RATING_OPTIONS = [
  { value: 0, labelKey: "ratingAll" },
  { value: 5, suffix: "5+" },
  { value: 6, suffix: "6+" },
  { value: 7, suffix: "7+" },
  { value: 8, suffix: "8+" },
  { value: 9, suffix: "9+" },
];

export const ALLOWED_SORT = new Set(SORT_OPTIONS.map((o) => o.value));
export const DEFAULT_SORT = "release_date|desc";
