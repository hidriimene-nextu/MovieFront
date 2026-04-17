// bouton favoris/watchlist + modale collection
import { useState, useEffect, useRef } from "react";
import { useTranslation } from "react-i18next";
import api from "../api/axios";
import CollectionModal from "./CollectionModal";
import ToastPopup from "./ToastPopup";

export default function FavDropdown({
  movieId,
  type,
  label,
  directEndpoint,
  onSaved,
  directBlocked = false,
  directBlockedTitle = "",
}) {
  const { t } = useTranslation("common");
  const [open, setOpen] = useState(false);
  const [collections, setColl] = useState([]);
  const [loadingColl, setLoading] = useState(false);
  const [adding, setAdding] = useState(null);
  const [toast, setToast] = useState(null);
  const [showNewColl, setNewColl] = useState(false);
  const wrapRef = useRef(null);

  useEffect(() => {
    function onDoc(e) {
      if (wrapRef.current && !wrapRef.current.contains(e.target)) setOpen(false);
    }
    if (open) document.addEventListener("mousedown", onDoc);
    return () => document.removeEventListener("mousedown", onDoc);
  }, [open]);

  useEffect(() => {
    if (directBlocked) setOpen(false);
  }, [directBlocked]);

  async function handleOpen() {
    if (directBlocked) return;
    setOpen((v) => !v);
    if (!open && collections.length === 0) {
      setLoading(true);
      try {
        const res = await api.get(`/users/collections?type=${type}`);
        setColl(Array.isArray(res.data) ? res.data : []);
      } finally {
        setLoading(false);
      }
    }
  }

  function flash(message, variant = "success") {
    setToast({ message, variant });
    setTimeout(() => setToast(null), 3500);
  }

  async function addDirect() {
    setAdding("direct");
    try {
      await api.post(`${directEndpoint}/${movieId}`);
      flash(type === "favorites" ? t("favDropdown.addedFavorites") : t("favDropdown.addedWatchlist"));
      onSaved?.();
      setOpen(false);
    } catch (err) {
      flash(err.response?.data?.error || t("favDropdown.error"), "error");
    } finally {
      setAdding(null);
    }
  }

  async function addToCollection(col) {
    setAdding(col.id);
    try {
      await api.post(`/users/collections/${col.id}/movies/${movieId}`);
      flash(t("favDropdown.addedCollection", { name: col.name }));
      onSaved?.();
      setOpen(false);
    } catch (err) {
      flash(err.response?.data?.error || t("favDropdown.error"), "error");
    } finally {
      setAdding(null);
    }
  }

  async function handleCreateCollection(data) {
    const res = await api.post("/users/collections", { ...data, type });
    setColl((prev) => [{ ...res.data, movie_count: 0 }, ...prev]);
    setNewColl(false);
    await addToCollection(res.data);
  }

  const addDirectLabel =
    type === "favorites" ? t("favDropdown.addToFavorites") : t("favDropdown.addToWatchlist");

  return (
    <div className="relative" ref={wrapRef}>
      <button
        type="button"
        className="btn-secondary"
        onClick={handleOpen}
        disabled={directBlocked}
        title={directBlocked ? directBlockedTitle : undefined}
        aria-disabled={directBlocked || undefined}
      >
        <span>{label}</span>
        <span className="text-[10px] text-[var(--text-muted)]">{open ? "▲" : "▼"}</span>
      </button>

      {open && (
        <div
          className="absolute right-0 top-[calc(100%+8px)] z-40 min-w-[250px] overflow-hidden rounded-3xl border bg-[var(--surface)] shadow-[var(--shadow-lg)]"
          style={{ borderColor: "var(--border-light)" }}
        >
          <button
            className="w-full border-b px-4 py-3 text-left text-sm font-semibold text-[var(--accent)] transition hover:bg-[var(--accent-light)]"
            style={{ borderColor: "var(--border-light)" }}
            onClick={addDirect}
            disabled={adding === "direct"}
          >
            {adding === "direct" ? "…" : addDirectLabel}
          </button>

          <div
            className="border-b bg-[var(--surface2)] px-4 py-2 text-[11px] font-bold uppercase tracking-[0.12em] text-[var(--text-muted)]"
            style={{ borderColor: "var(--border-light)" }}
          >
            <span>{t("favDropdown.orCollection")}</span>
          </div>

          {loadingColl ? (
            <p
              className="border-b px-4 py-3 text-sm text-[var(--text-muted)]"
              style={{ borderColor: "var(--border-light)" }}
            >
              {t("favDropdown.loading")}
            </p>
          ) : collections.length === 0 ? (
            <p
              className="border-b px-4 py-3 text-sm text-[var(--text-muted)]"
              style={{ borderColor: "var(--border-light)" }}
            >
              {t("favDropdown.noCollections")}
            </p>
          ) : (
            <ul className="max-h-52 overflow-y-auto">
              {collections.map((col) => (
                <li key={col.id}>
                  <button
                    className="flex w-full items-center justify-between gap-3 border-b px-4 py-3 text-left text-sm transition hover:bg-[var(--accent-light)]"
                    style={{ borderColor: "var(--border-light)" }}
                    onClick={() => addToCollection(col)}
                    disabled={adding === col.id}
                  >
                    <span className="truncate font-medium text-[var(--text)]">{col.name}</span>
                    <span className="shrink-0 text-xs text-[var(--text-muted)]">
                      {t("home.filmCount", { count: col.movie_count })}
                    </span>
                    {adding === col.id && <span>…</span>}
                  </button>
                </li>
              ))}
            </ul>
          )}

          <button
            className="w-full px-4 py-3 text-left text-sm font-semibold text-[var(--accent)] transition hover:bg-[var(--accent-light)]"
            onClick={() => {
              setOpen(false);
              setNewColl(true);
            }}
          >
            {t("favDropdown.newCollection")}
          </button>
        </div>
      )}

      <ToastPopup toast={toast} />

      {showNewColl && (
        <CollectionModal onSave={handleCreateCollection} onClose={() => setNewColl(false)} />
      )}
    </div>
  );
}
