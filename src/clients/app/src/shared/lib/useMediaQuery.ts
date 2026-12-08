import { useSyncExternalStore } from "react";

const DESKTOP_QUERY = "(min-width: 1024px)";

const hasMatchMedia = (): boolean => typeof window !== "undefined" && typeof window.matchMedia === "function";

/** Vrai tant que la requête média correspond ; faux si le navigateur ne sait pas la poser (mobile par défaut). */
export function useMediaQuery(query: string): boolean {
  return useSyncExternalStore(
    (notify) => {
      if (!hasMatchMedia()) return () => undefined;
      const list = window.matchMedia(query);
      list.addEventListener("change", notify);
      return () => list.removeEventListener("change", notify);
    },
    () => hasMatchMedia() && window.matchMedia(query).matches,
    () => false,
  );
}

/** À partir de `lg` (1024 px) : la barre de site remplace la pilule du bas (DESIGN.md « Navigation principale »). */
export const useIsDesktop = (): boolean => useMediaQuery(DESKTOP_QUERY);
