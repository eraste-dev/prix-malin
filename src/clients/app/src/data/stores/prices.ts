import { z } from "zod";
import { persist } from "zustand/middleware";
import { createStore, type StoreApi } from "zustand/vanilla";
import type { PriceVerdict } from "@prix-malin/domain";
import { calculSchema, newId, type Calcul } from "@/core/model";
import { jsonStorage, type ReadFlags } from "@/data/persist";
import { STORAGE_KEYS, type StorageAdapter } from "@/data/storage";
import { clamp, nowIso, PERSIST_VERSION } from "./common";

const verdictSchema = z.enum(["LOSS_PER_SALE", "FIXED_COSTS_NOT_COVERED", "PROFITABLE"]);

export const savedPriceSchema = z.object({
  id: z.string().min(1).max(64),
  nom: z.string().max(80),
  calcul: calculSchema,
  prixConseille: z.number().min(0).max(1e12),
  coutDeRevient: z.number().min(0).max(1e12),
  verdict: verdictSchema.nullable().optional(),
  creeLe: z.string().max(40),
  modifieLe: z.string().max(40),
});

export type SavedPrice = z.infer<typeof savedPriceSchema>;

/** Les chiffres figés au moment de l'enregistrement (docs/15, `PrixEnregistré`). */
export interface PriceSnapshot {
  readonly prixConseille: number;
  readonly coutDeRevient: number;
  readonly verdict?: PriceVerdict | null;
}

export interface RemovedPrice {
  readonly item: SavedPrice;
  readonly index: number;
}

export interface PricesState {
  /** Du plus récent au plus ancien. */
  readonly prices: readonly SavedPrice[];
  /** Nombre d'éléments illisibles écartés au chargement. */
  readonly integrity: { readonly lost: number };
  readonly save: (calcul: Calcul, snapshot: PriceSnapshot, nom: string) => string;
  readonly update: (id: string, calcul: Calcul, snapshot: PriceSnapshot, nom?: string) => void;
  readonly duplicate: (id: string) => string | null;
  readonly remove: (id: string) => RemovedPrice | null;
  readonly restore: (removed: RemovedPrice) => void;
  /** Ajoute les prix absents (import d'une sauvegarde) ; ceux dont l'identifiant existe déjà sont ignorés. */
  readonly merge: (items: readonly SavedPrice[]) => { readonly added: number; readonly skipped: number };
  readonly clear: () => void;
  readonly dismissIntegrity: () => void;
}

export function createPricesStore(adapter: StorageAdapter): StoreApi<PricesState> {
  const flags: ReadFlags = { unreadable: false };
  return createStore<PricesState>()(
    persist<PricesState, [], [], { prices: readonly SavedPrice[] }>(
      (set, get) => ({
        prices: [],
        integrity: { lost: 0 },
        save: (calcul, snapshot, nom) => {
          const id = newId();
          const now = nowIso();
          const item: SavedPrice = { id, nom: nom.slice(0, 80), calcul, ...snapshot, creeLe: now, modifieLe: now };
          set((state) => ({ prices: [item, ...state.prices] }));
          return id;
        },
        update: (id, calcul, snapshot, nom) =>
          set((state) => ({
            prices: state.prices.map((price) =>
              price.id === id
                ? { ...price, calcul, ...snapshot, nom: (nom ?? price.nom).slice(0, 80), modifieLe: nowIso() }
                : price,
            ),
          })),
        duplicate: (id) => {
          const { prices } = get();
          const index = prices.findIndex((price) => price.id === id);
          const original = prices[index];
          if (original === undefined) return null;
          const copyId = newId();
          const now = nowIso();
          const copy: SavedPrice = {
            ...original,
            id: copyId,
            nom: `${original.nom} (copie)`.slice(0, 80),
            calcul: { ...original.calcul, id: newId() },
            creeLe: now,
            modifieLe: now,
          };
          set({ prices: [...prices.slice(0, index), copy, ...prices.slice(index)] });
          return copyId;
        },
        remove: (id) => {
          const { prices } = get();
          const index = prices.findIndex((price) => price.id === id);
          const item = prices[index];
          if (item === undefined) return null;
          set({ prices: prices.filter((price) => price.id !== id) });
          return { item, index };
        },
        restore: ({ item, index }) =>
          set((state) => {
            if (state.prices.some((price) => price.id === item.id)) return state;
            const at = clamp(index, 0, state.prices.length);
            return { prices: [...state.prices.slice(0, at), item, ...state.prices.slice(at)] };
          }),
        merge: (items) => {
          const known = new Set(get().prices.map((price) => price.id));
          const fresh = items.filter((item, index) => !known.has(item.id) && items.findIndex((x) => x.id === item.id) === index);
          if (fresh.length > 0) set((state) => ({ prices: [...state.prices, ...fresh] }));
          return { added: fresh.length, skipped: items.length - fresh.length };
        },
        clear: () => set({ prices: [] }),
        dismissIntegrity: () => set({ integrity: { lost: 0 } }),
      }),
      {
        name: STORAGE_KEYS.prices,
        version: PERSIST_VERSION,
        storage: jsonStorage<{ prices: readonly SavedPrice[] }>(adapter, flags),
        partialize: (state) => ({ prices: state.prices }),
        migrate: (persisted) => persisted as { prices: readonly SavedPrice[] },
        merge: (persisted, current) => {
          if (persisted === undefined || persisted === null) {
            return flags.unreadable ? { ...current, integrity: { lost: 1 } } : current;
          }
          const raw = (persisted as { prices?: unknown }).prices;
          if (!Array.isArray(raw)) return { ...current, integrity: { lost: 1 } };
          const readable = raw.flatMap((entry) => {
            const parsed = savedPriceSchema.safeParse(entry);
            return parsed.success ? [parsed.data] : [];
          });
          return { ...current, prices: readable, integrity: { lost: raw.length - readable.length } };
        },
      },
    ),
  );
}
