import { useEffect, useState } from "react";

/** Small localStorage-backed state for UI preferences (owner routes are client-only). */
export function usePersistentState<T>(key: string | undefined, initial: T) {
  const [v, setV] = useState<T>(() => {
    if (!key || typeof window === "undefined") return initial;
    try {
      const raw = window.localStorage.getItem(`cafehub_ui:${key}`);
      return raw ? (JSON.parse(raw) as T) : initial;
    } catch {
      return initial;
    }
  });

  useEffect(() => {
    if (!key) return;
    try {
      window.localStorage.setItem(`cafehub_ui:${key}`, JSON.stringify(v));
    } catch {
      /* ignore */
    }
  }, [key, v]);

  return [v, setV] as const;
}
