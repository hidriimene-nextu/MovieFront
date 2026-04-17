import { useEffect, useId, useRef } from "react";
import { useTranslation } from "react-i18next";

// modale oui/non, visible ou pas selon le parent
export default function ConfirmModal({ title, message, onCancel, onConfirm, confirmLabel }) {
  const { t } = useTranslation("common");
  const label = confirmLabel ?? t("confirmModal.delete");
  const titleId = useId();
  const dialogRef = useRef(null);

  useEffect(() => {
    const root = dialogRef.current;
    const focusable = root?.querySelector('button, [href], input, select, textarea, [tabindex]:not([tabindex="-1"])');
    focusable?.focus();

    function onKey(e) {
      if (e.key === "Escape") {
        e.stopPropagation();
        onCancel();
      }
    }
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [onCancel]);

  return (
    <div className="modal-backdrop" onClick={onCancel} role="presentation">
      <div
        ref={dialogRef}
        className="modal modal--confirm"
        onClick={(e) => e.stopPropagation()}
        role="dialog"
        aria-modal="true"
        aria-labelledby={titleId}
      >
        <p id={titleId} className="modal__title">
          {title}
        </p>
        <p style={{ color: "var(--text-muted)", marginBottom: "1.5rem", fontSize: "0.9rem" }}>{message}</p>
        <div className="modal__actions">
          <button type="button" className="btn btn-ghost" onClick={onCancel}>
            {t("confirmModal.cancel")}
          </button>
          <button type="button" className="btn btn-danger" onClick={onConfirm}>
            {label}
          </button>
        </div>
      </div>
    </div>
  );
}
