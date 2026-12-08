/** Version de persistance partagée par tous les stores (ADR-0012). */
export const PERSIST_VERSION = 1;

export const nowIso = (): string => new Date().toISOString();

export const clamp = (value: number, min: number, max: number): number => Math.min(max, Math.max(min, value));
