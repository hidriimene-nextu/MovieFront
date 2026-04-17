// picker couleur accent + sauve api
import { useEffect, useRef, useState } from "react";
import { useTranslation } from "react-i18next";
import api from "../../../api/axios";
import ToastPopup from "../../../components/ToastPopup";
import { useAuth } from "../../../context/AuthContext";
import { applyLookToDocument } from "../../../context/ThemeContext";
import { useToast } from "../../../hooks/useToast";

function normAccent(a) {
  if (typeof a === "string" && /^#[0-9A-Fa-f]{6}$/.test(a.trim())) return a.trim();
  return "#c95e2a";
}

export default function ProfileAppearanceSection() {
  const { t } = useTranslation("common");
  const { toast, showToast } = useToast();
  const { user, setUser } = useAuth();
  const userRef = useRef(user);
  userRef.current = user;

  const [accentHex, setAccentHex] = useState(() => normAccent(user?.accent_hex));
  const [saving, setSaving] = useState(false);
  const [err, setErr] = useState(null);

  useEffect(() => {
    if (user?.accent_hex != null) {
      setAccentHex(normAccent(user.accent_hex));
    }
  }, [user?.id, user?.accent_hex]);

  useEffect(() => {
    applyLookToDocument(accentHex);
  }, [accentHex]);

  useEffect(() => {
    return () => {
      const u = userRef.current;
      if (u) {
        applyLookToDocument(normAccent(u.accent_hex));
      }
    };
  }, []);

  async function handleSave() {
    setErr(null);
    setSaving(true);
    try {
      const { data } = await api.patch("/users/preferences", {
        accent_hex: normAccent(accentHex),
      });
      setUser(data);
      showToast(t("profile.toastSaved"), "success");
    } catch (e) {
      const msg = e.response?.data?.error || t("profile.saveError");
      setErr(msg);
      showToast(msg, "error");
    } finally {
      setSaving(false);
    }
  }

  return (
    <section className="profile-section profile-appearance" aria-labelledby="profile-appearance-heading">
      <div className="profile-section__head">
        <div>
          <p className="profile-section__eyebrow">{t("profile.appearanceEyebrow")}</p>
          <h2 id="profile-appearance-heading" className="profile-section__title">
            {t("profile.appearanceTitle")}
          </h2>
          <p className="profile-appearance__hint">{t("profile.appearanceHint")}</p>
        </div>
      </div>

      <div className="profile-appearance__row profile-appearance__row--color">
        <label className="profile-appearance__label" htmlFor="accent-color">
          {t("profile.accentLabel")}
        </label>
        <div className="profile-appearance__custom">
          <input
            id="accent-color"
            type="color"
            value={accentHex.length === 7 ? accentHex : "#c95e2a"}
            onChange={(e) => setAccentHex(e.target.value)}
            className="profile-appearance__color-input"
            aria-label={t("profile.accentAria")}
          />
          <span className="profile-appearance__hex">{accentHex}</span>
        </div>
      </div>

      {err && <p className="admin-field-error profile-appearance__err">{err}</p>}

      <div className="profile-appearance__actions">
        <button type="button" className="btn-primary" disabled={saving} onClick={handleSave}>
          {saving ? t("profile.saving") : t("profile.save")}
        </button>
      </div>

      <ToastPopup toast={toast} />
    </section>
  );
}
