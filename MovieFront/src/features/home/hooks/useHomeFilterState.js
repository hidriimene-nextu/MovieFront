// filtres home synchronises avec lurl (query params)
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { useSearchParams } from "react-router-dom";
import { DEFAULT_SORT } from "../constants";
import { buildSearchParamsFromState, isActiveFiltered, parseFiltersFromSearchParams } from "../searchParams";

export function useHomeFilterState() {
  const [searchParams, setSearchParams] = useSearchParams();

  const [search, setSearch] = useState(() => parseFiltersFromSearchParams(searchParams).q);
  const [debouncedSearch, setDebouncedSearch] = useState(() => parseFiltersFromSearchParams(searchParams).q);
  const [sort, setSort] = useState(() => parseFiltersFromSearchParams(searchParams).sort);
  const [rating, setRating] = useState(() => parseFiltersFromSearchParams(searchParams).minRating);
  const [genre, setGenre] = useState(() => parseFiltersFromSearchParams(searchParams).genre);

  const debounceRef = useRef(null);
  const skipFirstUrlHydrate = useRef(true);

  const filters = useMemo(
    () => ({
      search: debouncedSearch,
      genre: genre ? Number(genre) : null,
      minRating: rating,
      sort,
    }),
    [debouncedSearch, genre, rating, sort]
  );

  const isFiltered = useMemo(
    () =>
      isActiveFiltered({
        q: debouncedSearch,
        genre,
        minRating: rating,
        sort,
      }),
    [debouncedSearch, genre, rating, sort]
  );

  useEffect(() => {
    if (skipFirstUrlHydrate.current) {
      skipFirstUrlHydrate.current = false;
      return;
    }
    const f = parseFiltersFromSearchParams(searchParams);
    setSearch(f.q);
    setDebouncedSearch(f.q);
    setSort(f.sort);
    setRating(f.minRating);
    setGenre(f.genre);
  }, [searchParams]);

  useEffect(() => {
    const id = setTimeout(() => {
      setSearchParams((prev) => {
        const parsed = parseFiltersFromSearchParams(prev);
        const next = {
          q: debouncedSearch,
          genre: parsed.genre,
          minRating: parsed.minRating,
          sort: parsed.sort,
        };
        if (!isActiveFiltered(next)) return new URLSearchParams();
        const built = buildSearchParamsFromState(next);
        if (built.toString() === prev.toString()) return prev;
        return built;
      }, { replace: true });
    }, 300);
    return () => clearTimeout(id);
  }, [debouncedSearch, setSearchParams]);

  const handleSearchInputChange = useCallback((value) => {
    setSearch(value);
    clearTimeout(debounceRef.current);
    debounceRef.current = setTimeout(() => setDebouncedSearch(value), 300);
  }, []);

  const commitSelectToUrl = useCallback(
    (patch) => {
      clearTimeout(debounceRef.current);
      setDebouncedSearch(search);

      const final = {
        q: search.trim(),
        genre: patch.genre !== undefined ? patch.genre : genre,
        minRating: patch.minRating !== undefined ? patch.minRating : rating,
        sort: patch.sort !== undefined ? patch.sort : sort,
      };

      if (!isActiveFiltered(final)) {
        setSearchParams(new URLSearchParams(), { replace: false });
        return;
      }
      setSearchParams(buildSearchParamsFromState(final), { replace: false });
    },
    [genre, rating, search, setSearchParams, sort]
  );

  const handleClear = useCallback(() => {
    clearTimeout(debounceRef.current);
    setSearch("");
    setDebouncedSearch("");
    setSort(DEFAULT_SORT);
    setRating(0);
    setGenre("");
    setSearchParams(new URLSearchParams(), { replace: true });
  }, [setSearchParams]);

  const onSortSelectChange = useCallback(
    (val) => {
      setSort(val);
      commitSelectToUrl({ sort: val });
    },
    [commitSelectToUrl]
  );

  const onRatingSelectChange = useCallback(
    (val) => {
      setRating(val);
      commitSelectToUrl({ minRating: val });
    },
    [commitSelectToUrl]
  );

  const onGenreSelectChange = useCallback(
    (val) => {
      setGenre(val);
      commitSelectToUrl({ genre: val });
    },
    [commitSelectToUrl]
  );

  return {
    search,
    sort,
    rating,
    genre,
    filters,
    isFiltered,
    handleSearchInputChange,
    onSortSelectChange,
    onRatingSelectChange,
    onGenreSelectChange,
    handleClear,
  };
}
