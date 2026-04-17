import { useCallback, useEffect, useState } from "react";

const DEFAULT_MS = 3500;

// state toast + timeout pour le faire partir tout seul
export function useToast(durationMs = DEFAULT_MS) {
  const [toast, setToast] = useState(null);

  useEffect(() => {
    if (!toast?.message) return undefined;
    const id = setTimeout(() => setToast(null), durationMs);
    return () => clearTimeout(id);
  }, [toast, durationMs]);

  const showToast = useCallback((message, variant = "success") => {
    setToast({ message, variant });
  }, []);

  const dismissToast = useCallback(() => setToast(null), []);

  return { toast, showToast, dismissToast };
}
