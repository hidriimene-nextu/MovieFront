// backoffice : stats + liste films + genres
import { useEffect, useState, useRef, useCallback } from "react";
import { Link } from "react-router-dom";
import { useTranslation } from "react-i18next";
import api from "../../api/axios";
import i18n from "../../i18n";
import ToastPopup from "../../components/ToastPopup";
import { useToast } from "../../hooks/useToast";
import { resolveTmdbImage } from "../../lib/tmdb";

function GenreChip({ genre, onDelete, onUpdate, showToast }) {
  const { t } = useTranslation("common");
  const [editing, setEditing] = useState(false);
  const [name, setName] = useState(genre.name);
  const [busy, setBusy] = useState(false);
  const inputRef = useRef(null);

  function startEdit() {
    setEditing(true);
    setTimeout(() => inputRef.current?.select(), 50);
  }

  async function save() {
    if (!name.trim() || name.trim() === genre.name) {
      setEditing(false);
      setName(genre.name);
      return;
    }
    setBusy(true);
    try {
      const res = await api.put(`/admin/genres/${genre.id}`, { name: name.trim() });
      onUpdate(res.data);
      setEditing(false);
      showToast(t("admin.toastGenreUpdated"), "success");
    } catch (err) {
      showToast(err.response?.data?.error || t("admin.genreEditError"), "error");
      setName(genre.name);
      setEditing(false);
    } finally {
      setBusy(false);
    }
  }

  async function remove() {
    if (!confirm(t("admin.confirmDeleteGenre", { name: genre.name }))) return;
    setBusy(true);
    try {
      await api.delete(`/admin/genres/${genre.id}`);
      onDelete(genre.id);
      showToast(t("admin.toastGenreDeleted"), "success");
    } catch {
      showToast(t("admin.genreDeleteError"), "error");
    } finally {
      setBusy(false);
    }
  }

  if (editing) {
    return (
      <div className="admin-genre-edit-chip">
        <input
          ref={inputRef}
          value={name}
          onChange={(e) => setName(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === "Enter") save();
            if (e.key === "Escape") {
              setEditing(false);
              setName(genre.name);
            }
          }}
          className="admin-input admin-genre-edit-chip__input"
        />
        <button type="button" onClick={save} disabled={busy} className="admin-genre-edit-chip__save">
          {busy ? "..." : t("admin.ok")}
        </button>
      </div>
    );
  }

  return (
    <div className="admin-genre-chip-wrap">
      <span className="admin-genre-chip" title={t("admin.genreChipTitle")} onDoubleClick={startEdit}>
        {genre.name}
      </span>
      <button
        type="button"
        className="admin-genre-chip-del"
        onClick={remove}
        disabled={busy}
        title={t("admin.genreDeleteTitle")}
      >
        ×
      </button>
    </div>
  );
}

export default function AdminDashboardPage() {
  const { t } = useTranslation("common");
  const { toast, showToast } = useToast();
  const [movies, setMovies] = useState([]);
  const [moviesTotal, setMoviesTotal] = useState(0);
  const [genres, setGenres] = useState([]);
  const [loadingM, setLoadingM] = useState(true);
  const [search, setSearch] = useState("");
  const [debouncedSearch, setDebouncedSearch] = useState("");

  const [newGenre, setNewGenre] = useState("");
  const [addingG, setAddingG] = useState(false);
  const [genreErr, setGenreErr] = useState("");

  const [deletingId, setDeletingId] = useState(null);

  const [stats, setStats] = useState(null);
  const [statsLoading, setStatsLoading] = useState(true);
  const [statsErr, setStatsErr] = useState(null);

  useEffect(() => {
    api
      .get("/admin/stats")
      .then((r) => setStats(r.data))
      .catch(() => setStatsErr(i18n.t("admin.statsError")))
      .finally(() => setStatsLoading(false));
  }, []);

  useEffect(() => {
    const timer = setTimeout(() => setDebouncedSearch(search.trim()), 350);
    return () => clearTimeout(timer);
  }, [search]);

  const fetchMovies = useCallback(() => {
    setLoadingM(true);
    const q = debouncedSearch;
    const params = q
      ? { search: q, limit: 5000, sortBy: "title", order: "asc" }
      : { limit: 5, sortBy: "id", order: "desc" };
    return api
      .get("/movies", { params })
      .then((r) => {
        setMovies(r.data.movies || []);
        setMoviesTotal(typeof r.data.total === "number" ? r.data.total : (r.data.movies || []).length);
      })
      .finally(() => setLoadingM(false));
  }, [debouncedSearch]);

  useEffect(() => {
    fetchMovies();
  }, [fetchMovies]);

  useEffect(() => {
    api.get("/genres").then((r) => setGenres(r.data));
  }, []);

  async function handleDeleteMovie(id) {
    setDeletingId(id);
    try {
      await api.delete(`/admin/movies/${id}`);
      await fetchMovies();
      showToast(t("admin.toastMovieDeleted"), "success");
    } catch {
      showToast(t("admin.cannotDeleteMovie"), "error");
    } finally {
      setDeletingId(null);
    }
  }

  async function handleAddGenre() {
    if (!newGenre.trim()) return;
    setAddingG(true);
    setGenreErr("");
    try {
      const res = await api.post("/admin/genres", { name: newGenre.trim() });
      setGenres((prev) => [...prev, res.data].sort((a, b) => a.name.localeCompare(b.name)));
      setNewGenre("");
      showToast(t("admin.toastGenreAdded"), "success");
    } catch (err) {
      setGenreErr(err.response?.data?.error || t("admin.genreAddError"));
    } finally {
      setAddingG(false);
    }
  }

  const isSearchMode = Boolean(debouncedSearch);

  return (
    <div className="page">
      <div className="admin-header">
        <div className="admin-header__band" />
        <div className="admin-header__body">
          <div>
            <p className="admin-header__eyebrow">{t("admin.eyebrow")}</p>
            <h1 className="admin-header__title">{t("admin.title")}</h1>
          </div>
          <div className="flex items-center gap-3">
            <Link to="/" className="btn btn-ghost">
              {t("admin.backSite")}
            </Link>
            <Link to="/admin/movies/new" className="btn-primary">
              {t("admin.addMovie")}
            </Link>
          </div>
        </div>
      </div>

      <div className="admin-kpi-grid" aria-label={t("admin.kpiAria")}>
        {statsLoading ? (
          <p className="loading col-span-full">{t("admin.statsLoading")}</p>
        ) : statsErr ? (
          <p className="admin-field-error col-span-full">{statsErr}</p>
        ) : stats ? (
          <>
            <div className="admin-kpi-card">
              <p className="admin-kpi-card__value">{stats.users}</p>
              <p className="admin-kpi-card__label">{t("admin.users")}</p>
            </div>
            <div className="admin-kpi-card">
              <p className="admin-kpi-card__value">{stats.movies}</p>
              <p className="admin-kpi-card__label">{t("admin.movies")}</p>
            </div>
            <div className="admin-kpi-card">
              <p className="admin-kpi-card__value">{stats.genres}</p>
              <p className="admin-kpi-card__label">{t("admin.genres")}</p>
            </div>
            <div className="admin-kpi-card">
              <p className="admin-kpi-card__value">{stats.reviews}</p>
              <p className="admin-kpi-card__label">{t("admin.reviews")}</p>
            </div>
            <div className="admin-kpi-card">
              <p className="admin-kpi-card__value">{stats.persons}</p>
              <p className="admin-kpi-card__label">{t("admin.persons")}</p>
            </div>
            <div className="admin-kpi-card">
              <p className="admin-kpi-card__value">{stats.favorites}</p>
              <p className="admin-kpi-card__label">{t("admin.favoritesEntries")}</p>
            </div>
            <div className="admin-kpi-card">
              <p className="admin-kpi-card__value">{stats.watchlist}</p>
              <p className="admin-kpi-card__label">{t("admin.watchlistEntries")}</p>
            </div>
          </>
        ) : null}
      </div>

      <div className="admin-section">
        <div className="admin-section__head">
          <div className="flex flex-col gap-3 w-full sm:flex-row sm:items-start sm:justify-between">
            <div>
              <span className="admin-label">
                {isSearchMode ? t("admin.searchResults", { count: moviesTotal }) : t("admin.lastAdded")}
              </span>
              <p className="admin-movies-hint" />
            </div>
            <input
              type="search"
              placeholder={t("admin.searchPlaceholder")}
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="admin-input w-full sm:max-w-xs shrink-0"
            />
          </div>
        </div>

        {loadingM ? (
          <p className="loading">{t("admin.loading")}</p>
        ) : movies.length === 0 ? (
          <p className="loading">{isSearchMode ? t("admin.emptySearch") : t("admin.emptyCatalog")}</p>
        ) : (
          <div className="admin-movie-table">
            {movies.map((movie) => {
              const year = movie.release_date ? new Date(movie.release_date).getFullYear() : "—";
              const poster = resolveTmdbImage(movie.poster_path, "w92");
              const busy = deletingId === movie.id;

              return (
                <div key={movie.id} className="admin-movie-row">
                  {poster ? (
                    <img src={poster} alt="" className="admin-movie-row__thumb" />
                  ) : (
                    <div className="admin-movie-row__thumb admin-movie-row__thumb--empty">N/A</div>
                  )}
                  <div className="admin-movie-row__info">
                    <p className="admin-movie-row__title">{movie.title}</p>
                    <p className="admin-movie-row__year">{year}</p>
                  </div>
                  <div className="admin-movie-row__actions">
                    <Link to={`/admin/movies/${movie.id}/edit`} className="admin-action-btn admin-action-btn--edit">
                      {t("admin.edit")}
                    </Link>
                    <button
                      type="button"
                      disabled={busy}
                      onClick={() => {
                        if (confirm(t("admin.confirmDeleteMovie", { title: movie.title }))) {
                          handleDeleteMovie(movie.id);
                        }
                      }}
                      className="admin-action-btn admin-action-btn--delete"
                    >
                      {busy ? "..." : t("admin.delete")}
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>

      <div className="admin-section">
        <div className="admin-section__head">
          <span className="admin-label">{t("admin.genresLabel", { count: genres.length })}</span>
        </div>

        <div className="admin-genres-list">
          {genres.map((g) => (
            <GenreChip
              key={g.id}
              genre={g}
              showToast={showToast}
              onDelete={(id) => setGenres((prev) => prev.filter((x) => x.id !== id))}
              onUpdate={(updated) => setGenres((prev) => prev.map((x) => (x.id === updated.id ? updated : x)))}
            />
          ))}
        </div>

        <div className="admin-genre-add" style={{ marginTop: "1rem" }}>
          <input
            type="text"
            value={newGenre}
            onChange={(e) => {
              setNewGenre(e.target.value);
              setGenreErr("");
            }}
            onKeyDown={(e) => e.key === "Enter" && (e.preventDefault(), handleAddGenre())}
            placeholder={t("admin.genrePlaceholder")}
            className="admin-input admin-genre-add__input"
            maxLength={100}
          />
          <button
            type="button"
            onClick={handleAddGenre}
            disabled={addingG || !newGenre.trim()}
            className="admin-genre-add__btn"
          >
            {addingG ? "..." : t("admin.addGenre")}
          </button>
        </div>
        {genreErr && (
          <p className="admin-field-error" style={{ marginTop: "0.5rem" }}>
            {genreErr}
          </p>
        )}
        <p className="admin-genre-hint">{t("admin.genreHint")}</p>
      </div>

      <ToastPopup toast={toast} />
    </div>
  );
}
