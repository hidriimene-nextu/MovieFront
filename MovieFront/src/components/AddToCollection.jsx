import { useState, useEffect, useRef } from "react";
import { useTranslation } from "react-i18next";
import api from "../api/axios";
import ToastPopup from "./ToastPopup";

export default function AddToCollection({ movieId }) {
  const { t } = useTranslation("common");
  const [open, setOpen] = useState(false);
  const [collections, setCollections] = useState([]);
  const [loading, setLoading] = useState(false);
  const [toast, setToast] = useState(null);
  const dropdownRef = useRef(null);

  useEffect(() => {
    function handleClick(e) {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target)) {
        setOpen(false);
      }
    }
    if (open) document.addEventListener("mousedown", handleClick);
    return () => document.removeEventListener("mousedown", handleClick);
  }, [open]);

  async function handleOpen() {
    setOpen((prev) => !prev);
    if (!open && collections.length === 0) {
      setLoading(true);
      try {
        const res = await api.get("/users/collections");
        setCollections(Array.isArray(res.data) ? res.data : []);
      } finally {
        setLoading(false);
      }
    }
  }

  async function addToCollection(col) {
    try {
      await api.post(`/users/collections/${col.id}/movies/${movieId}`);
      setToast({ message: t("addToCollection.added", { name: col.name }), variant: "success" });
      setOpen(false);
      setTimeout(() => setToast(null), 3500);
    } catch {
      setToast({ message: t("addToCollection.error"), variant: "error" });
      setTimeout(() => setToast(null), 3500);
    }
  }

  return (
    <div className="atc-wrap" ref={dropdownRef}>
      <button className="btn btn-outline" onClick={handleOpen}>
        {t("addToCollection.button")}
      </button>

      {open && (
        <div className="atc-dropdown">
          <p className="atc-dropdown__label">{t("addToCollection.addTo")}</p>
          {loading ? (
            <p className="atc-dropdown__loading">{t("addToCollection.loading")}</p>
          ) : collections.length === 0 ? (
            <p className="atc-dropdown__empty">
              {t("addToCollection.empty")}{" "}
              <a href="/collections" className="atc-dropdown__link">
                {t("addToCollection.createLink")}
              </a>
            </p>
          ) : (
            <ul className="atc-dropdown__list">
              {collections.map((col) => (
                <li key={col.id}>
                  <button className="atc-dropdown__item" onClick={() => addToCollection(col)}>
                    <span className="atc-dropdown__item-name">{col.name}</span>
                    <span className="atc-dropdown__item-count">
                      {t("home.filmCount", { count: col.movie_count })}
                    </span>
                  </button>
                </li>
              ))}
            </ul>
          )}
        </div>
      )}

      <ToastPopup toast={toast} />
    </div>
  );
}
