import { vi } from "vitest";

/**
 * jsdom n'a pas `matchMedia` : sans lui, l'app considère le mouvement interdit (rien n'est animé).
 * Ce simulateur permet de tester les deux préférences : `reduced = true` (réduire les animations) ou non,
 * et la taille d'écran : `desktop = true` simule `min-width: 1024px` (barre de site au lieu de la pilule).
 */
export function setViewport({ reduced = false, desktop = false }: { reduced?: boolean; desktop?: boolean } = {}): void {
  vi.stubGlobal("matchMedia", (query: string) => ({
    matches: query.includes("reduce") ? reduced : query.includes("min-width: 1024px") ? desktop : false,
    media: query,
    addEventListener: () => undefined,
    removeEventListener: () => undefined,
  }));
}

export function setReducedMotion(reduced: boolean): void {
  setViewport({ reduced });
}
