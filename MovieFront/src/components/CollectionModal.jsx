// modale wrapper + portal pour creer / editer collection
import { useState, useEffect, useRef } from "react";
import { createPortal } from "react-dom";
import { useTranslation } from "react-i18next";
import CollectionModalView from "./collections/CollectionModalView";

export default function CollectionModal({ initial = null, onSave, onClose }) {
  const { t } = useTranslation("common");
  const [name, setName] = useState(initial?.name ?? "");
  const [description, setDesc] = useState(initial?.description ?? "");
  const [coverUrl, setCoverUrl] = useState(initial?.cover_url ?? "");
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState(null);
  const nameRef = useRef(null);

  useEffect(() => {
    nameRef.current?.focus();
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = "";
    };
  }, []);

  useEffect(() => {
    function onKey(e) {
      if (e.key === "Escape") onClose();
    }
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [onClose]);

  async function handleSubmit(e) {
    e.preventDefault();
    if (!name.trim()) {
      setError(t("collectionModal.nameRequired"));
      return;
    }
    setSaving(true);
    setError(null);
    try {
      await onSave({
        name: name.trim(),
        description: description.trim() || null,
        cover_url: coverUrl.trim() || null,
      });
      onClose();
    } catch (err) {
      setError(err.response?.data?.error || t("collectionModal.genericError"));
    } finally {
      setSaving(false);
    }
  }

  return createPortal(
    <div
      className="fixed inset-0 z-[200] flex items-center justify-center overflow-y-auto bg-[rgba(30,14,4,0.55)] p-4 backdrop-blur-sm"
      role="presentation"
      onClick={onClose}
    >
      <div
        className="my-auto w-full max-w-xl rounded-[24px] border border-[var(--border-light)] bg-[var(--surface)] p-6 shadow-[var(--shadow-lg)] sm:p-8 max-h-[min(90dvh,720px)] overflow-y-auto"
        role="dialog"
        aria-modal="true"
        aria-labelledby="collection-modal-title"
        onClick={(e) => e.stopPropagation()}
      >
        <CollectionModalView
          isEdit={Boolean(initial)}
          name={name}
          description={description}
          coverUrl={coverUrl}
          saving={saving}
          error={error}
          onNameChange={setName}
          onDescriptionChange={setDesc}
          onCoverUrlChange={setCoverUrl}
          onSubmit={handleSubmit}
          onClose={onClose}
          nameInputRef={nameRef}
        />
      </div>
    </div>,
    document.body
  );
}
