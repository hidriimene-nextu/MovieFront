// form create / edit film (upload + acteurs + genres)
import { useEffect, useRef, useState, useCallback } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import { useTranslation } from "react-i18next";
import api from "../../api/axios";
import ToastPopup from "../../components/ToastPopup";
import { useToast } from "../../hooks/useToast";
import { resolveTmdbImage } from "../../lib/tmdb";

function FieldError({ msg }) {
  if (!msg) return null;
  return <p className="admin-field-error">{msg}</p>;
}

function ImagePicker({ t, label, mode, onModeChange, onFile, urlValue, onUrlChange, preview }) {
  const inputRef = useRef(null);

  return (
    <div className="admin-image-picker">
      <div className="admin-image-picker__header">
        <span className="admin-label">{label}</span>
        <div className="admin-mode-toggle">
          <button
            type="button"
            className={`admin-mode-btn${mode === "file" ? " admin-mode-btn--active" : ""}`}
            onClick={() => onModeChange("file")}
          >
            {t("adminForm.file")}
          </button>
          <button
            type="button"
            className={`admin-mode-btn${mode === "url" ? " admin-mode-btn--active" : ""}`}
            onClick={() => onModeChange("url")}
          >
            {t("adminForm.url")}
          </button>
        </div>
      </div>

      {mode === "file" ? (
        <div className="admin-dropzone" onClick={() => inputRef.current?.click()} role="presentation">
          {preview ? (
            <img src={preview} alt="preview" className="admin-dropzone__preview" />
          ) : (
            <div className="admin-dropzone__placeholder">
              <span className="admin-dropzone__icon">+</span>
              <span>{t("adminForm.dropzoneChoose")}</span>
              <span className="admin-dropzone__hint">{t("adminForm.dropzoneHint")}</span>
            </div>
          )}
          <input
            ref={inputRef}
            type="file"
            accept="image/*"
            className="hidden"
            onChange={(e) => {
              const f = e.target.files[0];
              if (f) onFile(f, URL.createObjectURL(f));
            }}
          />
        </div>
      ) : (
        <input
          type="url"
          placeholder="https://..."
          className="admin-input"
          value={urlValue}
          onChange={(e) => onUrlChange(e.target.value)}
        />
      )}
    </div>
  );
}

function ActorRow({ t, actor, index, onChange, onRemove }) {
  const photo = resolveTmdbImage(actor.profile_path, "w92");
  return (
    <div className="admin-actor-row">
      {photo ? (
        <img src={photo} alt={actor.name} className="admin-actor-row__photo" />
      ) : (
        <div className="admin-actor-row__photo admin-actor-row__photo--empty">?</div>
      )}
      <div className="admin-actor-row__info">
        <p className="admin-actor-row__name">{actor.name}</p>
        <input
          type="text"
          placeholder={t("adminForm.characterPlaceholder")}
          value={actor.character_name}
          onChange={(e) => onChange(index, e.target.value)}
          className="admin-input admin-actor-row__char"
        />
      </div>
      <button type="button" onClick={() => onRemove(index)} className="admin-actor-row__remove">
        ×
      </button>
    </div>
  );
}

function PersonSearch({ t, onSelect, selectedIds }) {
  const [query, setQuery] = useState("");
  const [results, setResults] = useState([]);
  const [open, setOpen] = useState(false);
  const debounceRef = useRef(null);

  function search(q) {
    clearTimeout(debounceRef.current);
    if (!q.trim()) {
      setResults([]);
      setOpen(false);
      return;
    }
    debounceRef.current = setTimeout(async () => {
      try {
        const res = await api.get(`/persons?search=${encodeURIComponent(q)}`);
        setResults(res.data);
        setOpen(true);
      } catch {
        setResults([]);
      }
    }, 280);
  }

  function pick(person) {
    onSelect(person);
    setQuery("");
    setResults([]);
    setOpen(false);
  }

  return (
    <div className="admin-person-search">
      <input
        type="text"
        value={query}
        onChange={(e) => {
          setQuery(e.target.value);
          search(e.target.value);
        }}
        onBlur={() => setTimeout(() => setOpen(false), 200)}
        placeholder={t("admin.searchActorPlaceholder")}
        className="admin-input"
      />
      {open && results.length > 0 && (
        <ul className="admin-person-dropdown">
          {results.map((p) => {
            const already = selectedIds.includes(p.id);
            const photo = resolveTmdbImage(p.profile_path, "w92");
            return (
              <li key={p.id}>
                <button
                  type="button"
                  disabled={already}
                  onClick={() => pick(p)}
                  className={`admin-person-dropdown__item${already ? " admin-person-dropdown__item--already" : ""}`}
                >
                  {photo && <img src={photo} alt="" className="admin-person-dropdown__photo" />}
                  <span>{p.name}</span>
                  {already && <span className="admin-person-dropdown__badge">{t("admin.alreadyAdded")}</span>}
                </button>
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
}

export default function AdminMovieFormPage() {
  const { t } = useTranslation("common");
  const { movieId } = useParams();
  const isEdit = Boolean(movieId);
  const navigate = useNavigate();

  const [form, setForm] = useState({ title: "", overview: "", release_date: "", runtime: "" });
  const [errors, setErrors] = useState({});

  const [genres, setGenres] = useState([]);
  const [selectedGenres, setSelG] = useState([]);
  const [newGenreName, setNewGName] = useState("");
  const [addingG, setAddingG] = useState(false);
  const [genreErr, setGenreErr] = useState("");

  const [actors, setActors] = useState([]);

  const [posterMode, setPosterMode] = useState("file");
  const [backdropMode, setBackdropMode] = useState("file");
  const [posterFile, setPosterFile] = useState(null);
  const [backdropFile, setBackdropFile] = useState(null);
  const [posterUrl, setPosterUrl] = useState("");
  const [backdropUrl, setBackdropUrl] = useState("");
  const [posterPreview, setPosterPrev] = useState(null);
  const [backdropPreview, setBDPrev] = useState(null);

  const [submitting, setSubmitting] = useState(false);
  const [loading, setLoading] = useState(isEdit);
  const { toast, showToast } = useToast();

  useEffect(() => {
    api.get("/genres").then((r) => setGenres(r.data)).catch(() => {});
  }, []);

  const loadMovie = useCallback(async () => {
    if (!isEdit) return;
    try {
      const [movieRes, castRes, genreRes] = await Promise.all([
        api.get(`/movies/${movieId}`),
        api.get(`/movies/${movieId}/cast`),
        api.get(`/admin/movies/${movieId}/genres`),
      ]);
      const m = movieRes.data;
      setForm({
        title: m.title || "",
        overview: m.overview || "",
        release_date: m.release_date ? m.release_date.slice(0, 10) : "",
        runtime: m.runtime ? String(m.runtime) : "",
      });
      if (m.poster_path) {
        setPosterPrev(resolveTmdbImage(m.poster_path, "w185"));
        setPosterMode("file");
      }
      if (m.backdrop_path) {
        setBDPrev(resolveTmdbImage(m.backdrop_path, "w300"));
        setBackdropMode("file");
      }
      setSelG(genreRes.data.map((g) => g.id));
      setActors(
        (castRes.data || []).map((a) => ({
          id: a.id,
          name: a.name,
          profile_path: a.profile_path,
          character_name: a.character_name || "",
        }))
      );
    } catch {
      setErrors({ _global: t("adminForm.loadError") });
    } finally {
      setLoading(false);
    }
  }, [isEdit, movieId, t]);

  useEffect(() => {
    loadMovie();
  }, [loadMovie]);

  function handleField(e) {
    const { name, value } = e.target;
    setForm((f) => ({ ...f, [name]: value }));
    setErrors((prev) => ({ ...prev, [name]: undefined }));
  }

  function toggleGenre(id) {
    setSelG((prev) => (prev.includes(id) ? prev.filter((g) => g !== id) : [...prev, id]));
    setErrors((prev) => ({ ...prev, genres: undefined }));
  }

  async function handleAddGenre() {
    if (!newGenreName.trim()) return;
    setAddingG(true);
    setGenreErr("");
    try {
      const res = await api.post("/admin/genres", { name: newGenreName.trim() });
      setGenres((prev) => [...prev, res.data].sort((a, b) => a.name.localeCompare(b.name)));
      setSelG((prev) => [...prev, res.data.id]);
      setNewGName("");
      showToast(t("admin.toastGenreAdded"), "success");
    } catch (err) {
      setGenreErr(err.response?.data?.error || t("adminForm.genreCreateError"));
    } finally {
      setAddingG(false);
    }
  }

  function addActor(person) {
    setActors((prev) => [...prev, { ...person, character_name: "" }]);
  }

  function updateCharacter(index, value) {
    setActors((prev) => prev.map((a, i) => (i === index ? { ...a, character_name: value } : a)));
  }

  function removeActor(index) {
    setActors((prev) => prev.filter((_, i) => i !== index));
  }

  function validate() {
    const e = {};
    if (!form.title.trim()) e.title = t("adminForm.validateTitle");
    else if (form.title.trim().length > 500) e.title = t("adminForm.validateTitleLong");
    if (!form.release_date) e.release_date = t("adminForm.validateRelease");
    if (form.runtime) {
      const rt = parseInt(form.runtime, 10);
      if (isNaN(rt) || rt <= 0) e.runtime = t("adminForm.validateRuntime");
    }
    if (selectedGenres.length === 0) e.genres = t("adminForm.validateGenres");
    return e;
  }

  async function handleSubmit(e) {
    e.preventDefault();
    const errs = validate();
    if (Object.keys(errs).length > 0) {
      setErrors(errs);
      window.scrollTo({ top: 0, behavior: "smooth" });
      return;
    }

    setSubmitting(true);
    const fd = new FormData();
    fd.append("title", form.title.trim());
    if (form.overview.trim()) fd.append("overview", form.overview.trim());
    fd.append("release_date", form.release_date);
    if (form.runtime) fd.append("runtime", form.runtime);
    selectedGenres.forEach((gid) => fd.append("genres", gid));
    fd.append(
      "actors",
      JSON.stringify(actors.map((a) => ({ person_id: a.id, character_name: a.character_name })))
    );

    if (posterMode === "file" && posterFile) fd.append("poster", posterFile);
    else if (posterMode === "url" && posterUrl.trim()) fd.append("poster_url", posterUrl.trim());

    if (backdropMode === "file" && backdropFile) fd.append("backdrop", backdropFile);
    else if (backdropMode === "url" && backdropUrl.trim()) fd.append("backdrop_url", backdropUrl.trim());

    try {
      let res;
      if (isEdit) {
        res = await api.put(`/admin/movies/${movieId}`, fd, {
          headers: { "Content-Type": "multipart/form-data" },
        });
        showToast(t("adminForm.toastUpdated"), "success");
      } else {
        res = await api.post("/admin/movies", fd, { headers: { "Content-Type": "multipart/form-data" } });
        showToast(t("adminForm.toastCreated"), "success");
      }
      setTimeout(() => navigate(`/movies/${res.data.id}`), 1600);
    } catch (err) {
      const serverErrors = err.response?.data?.errors;
      if (serverErrors) {
        setErrors(serverErrors);
        window.scrollTo({ top: 0, behavior: "smooth" });
      } else {
        const msg = err.response?.data?.error || t("adminForm.submitError");
        setErrors({ _global: msg });
        showToast(msg, "error");
      }
    } finally {
      setSubmitting(false);
    }
  }

  if (loading) return <div className="loading">{t("admin.loading")}</div>;

  const selectedActorIds = actors.map((a) => a.id);

  return (
    <div className="page">
      <ToastPopup toast={toast} />

      <div className="admin-header">
        <div className="admin-header__band" />
        <div className="admin-header__body">
          <div>
            <p className="admin-header__eyebrow">{t("admin.eyebrow")}</p>
            <h1 className="admin-header__title">{isEdit ? t("admin.editMovie") : t("admin.addMovieTitle")}</h1>
          </div>
          <Link to="/admin" className="btn btn-ghost">
            {t("admin.backDashboard")}
          </Link>
        </div>
      </div>

      {errors._global && <div className="admin-global-error">{errors._global}</div>}

      <form onSubmit={handleSubmit} noValidate>
        <div className="admin-grid">
          <div className="admin-col">
            <div className="admin-field">
              <label className="admin-label" htmlFor="title">
                {t("adminForm.title")} <span className="admin-required">{t("adminForm.requiredStar")}</span>
              </label>
              <input
                id="title"
                name="title"
                type="text"
                value={form.title}
                onChange={handleField}
                placeholder={t("adminForm.titlePlaceholder")}
                maxLength={500}
                className={`admin-input${errors.title ? " admin-input--error" : ""}`}
              />
              <FieldError msg={errors.title} />
            </div>

            <div className="admin-field">
              <label className="admin-label" htmlFor="overview">
                {t("adminForm.synopsis")}
              </label>
              <textarea
                id="overview"
                name="overview"
                value={form.overview}
                onChange={handleField}
                placeholder={t("admin.descPlaceholder")}
                rows={5}
                className="admin-textarea"
              />
            </div>

            <div className="admin-row">
              <div className="admin-field">
                <label className="admin-label" htmlFor="release_date">
                  {t("adminForm.releaseDate")} <span className="admin-required">{t("adminForm.requiredStar")}</span>
                </label>
                <input
                  id="release_date"
                  name="release_date"
                  type="date"
                  value={form.release_date}
                  onChange={handleField}
                  className={`admin-input${errors.release_date ? " admin-input--error" : ""}`}
                />
                <FieldError msg={errors.release_date} />
              </div>

              <div className="admin-field">
                <label className="admin-label" htmlFor="runtime">
                  {t("adminForm.durationMin")}
                </label>
                <input
                  id="runtime"
                  name="runtime"
                  type="number"
                  min="1"
                  value={form.runtime}
                  onChange={handleField}
                  placeholder="120"
                  className={`admin-input${errors.runtime ? " admin-input--error" : ""}`}
                />
                <FieldError msg={errors.runtime} />
              </div>
            </div>
          </div>

          <div className="admin-col">
            <ImagePicker
              t={t}
              label={t("adminForm.poster")}
              mode={posterMode}
              onModeChange={setPosterMode}
              onFile={(f, p) => {
                setPosterFile(f);
                setPosterPrev(p);
              }}
              urlValue={posterUrl}
              onUrlChange={setPosterUrl}
              preview={posterPreview}
            />
            <ImagePicker
              t={t}
              label={t("adminForm.backdrop")}
              mode={backdropMode}
              onModeChange={setBackdropMode}
              onFile={(f, p) => {
                setBackdropFile(f);
                setBDPrev(p);
              }}
              urlValue={backdropUrl}
              onUrlChange={setBackdropUrl}
              preview={backdropPreview}
            />
          </div>
        </div>

        <div className="admin-section">
          <div className="admin-section__head">
            <span className="admin-label">{t("adminForm.actors")}</span>
          </div>

          <PersonSearch t={t} onSelect={addActor} selectedIds={selectedActorIds} />

          {actors.length > 0 && (
            <div className="admin-actors-list">
              {actors.map((actor, i) => (
                <ActorRow
                  key={`${actor.id}-${i}`}
                  t={t}
                  actor={actor}
                  index={i}
                  onChange={updateCharacter}
                  onRemove={removeActor}
                />
              ))}
            </div>
          )}
        </div>

        <div className="admin-section">
          <div className="admin-section__head">
            <span className="admin-label">
              {t("adminForm.genres")} <span className="admin-required">{t("adminForm.requiredStar")}</span>
            </span>
          </div>

          <div className="admin-genres">
            {genres.map((g) => {
              const checked = selectedGenres.includes(g.id);
              return (
                <button
                  key={g.id}
                  type="button"
                  onClick={() => toggleGenre(g.id)}
                  className={`admin-genre-chip${checked ? " admin-genre-chip--active" : ""}`}
                >
                  {checked && <span className="admin-genre-chip__check">✓</span>}
                  {g.name}
                </button>
              );
            })}
          </div>

          <FieldError msg={errors.genres} />

          <div className="admin-genre-add">
            <input
              type="text"
              value={newGenreName}
              onChange={(e) => {
                setNewGName(e.target.value);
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
              disabled={addingG || !newGenreName.trim()}
              className="admin-genre-add__btn"
            >
              {addingG ? "..." : t("admin.addGenre")}
            </button>
          </div>
          {genreErr && <p className="admin-field-error">{genreErr}</p>}
        </div>

        <div className="admin-submit-bar">
          <Link to="/admin" className="btn btn-ghost">
            {t("admin.cancel")}
          </Link>
          <button type="submit" disabled={submitting} className="btn-primary admin-submit-bar__btn">
            {submitting
              ? isEdit
                ? t("admin.saving")
                : t("admin.adding")
              : isEdit
                ? t("admin.saveChanges")
                : t("admin.addFilm")}
          </button>
        </div>
      </form>
    </div>
  );
}
