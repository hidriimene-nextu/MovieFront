import { createPortal } from "react-dom";

// petit toast en portal, message + erreur ou ok
export default function ToastPopup({ toast }) {
  if (!toast?.message) return null;
  const isError = toast.variant === "error";

  return createPortal(
    <div
      role="status"
      aria-live="polite"
      className={
        isError
          ? "fixed bottom-4 right-4 z-50 max-w-sm rounded-md border border-red-200 bg-red-50 px-4 py-2 text-right text-sm text-red-800 shadow"
          : "fixed bottom-4 right-4 z-50 max-w-sm rounded-md border border-stone-200 bg-white px-4 py-2 text-right text-sm text-stone-800 shadow"
      }
    >
      {toast.message}
    </div>,
    document.body
  );
}
