// parse / serialise q genre min sort dans la barre durl
import { ALLOWED_SORT, DEFAULT_SORT } from "./constants";

export function parseFiltersFromSearchParams(sp) {
  const sortRaw = sp.get("sort") || DEFAULT_SORT;
  const sort = ALLOWED_SORT.has(sortRaw) ? sortRaw : DEFAULT_SORT;
  const minRaw = Number(sp.get("min"));
  const minRating = Number.isFinite(minRaw) ? Math.min(9, Math.max(0, minRaw)) : 0;
  const g = sp.get("genre");
  const genre = g && /^\d+$/.test(g) ? g : "";
  const q = sp.get("q") ?? "";
  return { q, genre, minRating, sort };
}

export function buildSearchParamsFromState(state) {
  const { q, genre, minRating, sort } = state;
  const n = new URLSearchParams();
  const t = (q ?? "").trim();
  if (t) n.set("q", t);
  if (genre) n.set("genre", String(genre));
  if (minRating > 0) n.set("min", String(minRating));
  if (sort && sort !== DEFAULT_SORT) n.set("sort", sort);
  return n;
}

export function isActiveFiltered(state) {
  return (
    (state.q ?? "").trim() !== "" ||
    Boolean(state.genre) ||
    state.minRating > 0 ||
    state.sort !== DEFAULT_SORT
  );
}
