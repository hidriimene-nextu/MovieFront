import { useCallback, useEffect, useRef, useState } from "react";
import api from "../../../api/axios";
import i18n from "../../../i18n";
import { LIMIT } from "../constants";

export function useFilteredMovieList(filters, enabled) {
  const [movies, setMovies] = useState([]);
  const [total, setTotal] = useState(0);
  const [page, setPage] = useState(1);
  const [loading, setLoading] = useState(false);
  const [loadingMore, setLoadingMore] = useState(false);
  const [error, setError] = useState(null);

  const sentinelRef = useRef(null);
  const fetchingRef = useRef(false);

  const fetchMovies = useCallback(async (f, p, replace) => {
    if (fetchingRef.current) return;
    fetchingRef.current = true;
    replace ? setLoading(true) : setLoadingMore(true);

    try {
      const [sortBy, order] = f.sort.split("|");
      const params = { limit: LIMIT, page: p, sortBy, order };
      if (f.search) params.search = f.search;
      if (f.genre) params.genre = f.genre;
      if (f.minRating) params.minRating = f.minRating;

      const res = await api.get("/movies", { params });
      const { movies: rows, total: t } = res.data;
      setMovies((prev) => (replace ? rows : [...prev, ...rows]));
      setTotal(t);
    } catch {
      setError(i18n.t("home.loadError"));
    } finally {
      replace ? setLoading(false) : setLoadingMore(false);
      fetchingRef.current = false;
    }
  }, []);

  useEffect(() => {
    if (!enabled) return undefined;
    setPage(1);
    fetchMovies(filters, 1, true);
  }, [filters, fetchMovies, enabled]);

  useEffect(() => {
    if (!enabled || page === 1) return undefined;
    fetchMovies(filters, page, false);
    // chargement page suivante seulement, pas le meme effet que le changement de filtres
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [page]);

  useEffect(() => {
    if (!enabled) return undefined;
    const el = sentinelRef.current;
    if (!el) return undefined;
    const observer = new IntersectionObserver(
      (entries) => {
        if (entries[0].isIntersecting && movies.length < total && !loadingMore && !loading) {
          setPage((p) => p + 1);
        }
      },
      { threshold: 0.1 }
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, [enabled, movies.length, total, loadingMore, loading]);

  return { movies, total, loading, loadingMore, error, sentinelRef };
}
