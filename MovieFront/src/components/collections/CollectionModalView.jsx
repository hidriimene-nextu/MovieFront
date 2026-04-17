import { useTranslation } from "react-i18next";

// formulaire collection, le parent garde le state
export default function CollectionModalView({
  isEdit,
  name,
  description,
  coverUrl,
  saving,
  error,
  onNameChange,
  onDescriptionChange,
  onCoverUrlChange,
  onSubmit,
  onClose,
  nameInputRef,
}) {
  const { t } = useTranslation("common");

  return (
    <>
      <div className="mb-5 flex items-start justify-between gap-4">
        <h2
          id="collection-modal-title"
          className="display-font min-w-0 flex-1 text-2xl font-extrabold leading-tight text-[var(--text)]"
        >
          {isEdit ? t("collectionModal.titleEdit") : t("collectionModal.titleNew")}
        </h2>
        <button
          type="button"
          className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full border border-[var(--border-light)] bg-[var(--surface2)] text-sm font-semibold text-[var(--text-muted)] transition hover:border-[var(--accent-muted)] hover:bg-[var(--accent-light)] hover:text-[var(--accent)]"
          onClick={onClose}
          aria-label={t("collectionModal.closeAria")}
        >
          ×
        </button>
      </div>

      <form onSubmit={onSubmit} className="space-y-5">
        <label className="block">
          <span className="field-label">{t("collectionModal.nameLabel")}</span>
          <input
            ref={nameInputRef}
            className="field-input"
            type="text"
            value={name}
            onChange={(e) => onNameChange(e.target.value)}
            placeholder={t("collectionModal.namePlaceholder")}
            maxLength={80}
          />
        </label>

        <label className="block">
          <span className="field-label">{t("collectionModal.descriptionLabel")}</span>
          <textarea
            className="field-input min-h-24 resize-y"
            value={description}
            onChange={(e) => onDescriptionChange(e.target.value)}
            placeholder={t("collectionModal.descriptionPlaceholder")}
            rows={3}
            maxLength={300}
          />
        </label>

        <label className="block">
          <span className="field-label">{t("collectionModal.coverLabel")}</span>
          <input
            className="field-input"
            type="url"
            value={coverUrl}
            onChange={(e) => onCoverUrlChange(e.target.value)}
            placeholder={t("collectionModal.coverPlaceholder")}
          />
          {coverUrl && (
            <img
              className="mt-3 h-32 w-full rounded-2xl border object-cover"
              style={{ borderColor: "var(--border-light)" }}
              src={coverUrl}
              alt={t("collectionModal.previewAlt")}
              onError={(e) => {
                e.target.style.display = "none";
              }}
            />
          )}
        </label>

        {error && <p className="rounded-2xl bg-red-50 px-4 py-3 text-sm text-red-700">{error}</p>}

        <div className="flex flex-col-reverse gap-3 pt-1 sm:flex-row sm:justify-end">
          <button type="button" className="btn-ghost" onClick={onClose}>
            {t("collectionModal.cancel")}
          </button>
          <button type="submit" className="btn-primary" disabled={saving}>
            {saving ? t("collectionModal.saving") : isEdit ? t("collectionModal.update") : t("collectionModal.create")}
          </button>
        </div>
      </form>
    </>
  );
}
