import { z } from "zod";
import { persist } from "zustand/middleware";
import { createStore, type StoreApi } from "zustand/vanilla";
import { chargeLineSchema, newId, type ChargeLineItem } from "@/core/model";
import { jsonStorage, type ReadFlags } from "@/data/persist";
import { STORAGE_KEYS, type StorageAdapter } from "@/data/storage";
import { PERSIST_VERSION } from "./common";

const MAX_SHARE_OVERRIDES = 1000;
const activitySchema = z.object({
  charges: z.array(chargeLineSchema).max(50),
  // Absent des sauvegardes d'avant Q-27 : on repart sans réglage manuel.
  percents: z.record(z.string().max(100), z.number().min(0).max(100)).default({}),
});

/** Parts fixées à la main, en % (0 à 100), par identifiant de prix. */
export type SharePercents = Readonly<Record<string, number>>;
interface ActivityPersisted {
  readonly charges: readonly ChargeLineItem[];
  readonly percents: SharePercents;
}

export interface ActivityState {
  /** Les charges du mois saisies une seule fois, partagées entre les produits (E10). */
  readonly charges: readonly ChargeLineItem[];
  /** Parts fixées à la main pour certains produits (Q-27) ; sans entrée, la part suit les ventes. */
  readonly percents: SharePercents;
  /** Fixe la part d'un produit (0 à 100), ou la remet en automatique avec `null`. */
  readonly setPercent: (priceId: string, percent: number | null) => void;
  readonly toggleCharge: (label: string) => string | null;
  readonly addCharge: (line?: Partial<Omit<ChargeLineItem, "id">>) => string;
  readonly updateCharge: (id: string, patch: Partial<Omit<ChargeLineItem, "id">>) => void;
  readonly removeCharge: (id: string) => void;
  readonly restoreCharge: (line: ChargeLineItem, index: number) => void;
  readonly clear: () => void;
}

/** Total des charges partagées, en F par mois (0 tant qu'aucune n'est saisie). */
export const sharedTotalOf = (charges: readonly ChargeLineItem[]): number =>
  charges.reduce((sum, line) => sum + line.amount, 0);

export function createActivityStore(adapter: StorageAdapter): StoreApi<ActivityState> {
  const flags: ReadFlags = { unreadable: false };
  return createStore<ActivityState>()(
    persist<ActivityState, [], [], ActivityPersisted>(
      (set, get) => ({
        charges: [],
        percents: {},
        setPercent: (priceId, percent) =>
          set((state) => {
            const kept = Object.entries(state.percents).filter(([id]) => id !== priceId);
            if (percent !== null) kept.push([priceId, Math.min(100, Math.max(0, percent))]);
            return { percents: Object.fromEntries(kept) };
          }),
        toggleCharge: (label) => {
          const existing = get().charges.find((line) => line.label === label);
          if (existing !== undefined) {
            set((state) => ({ charges: state.charges.filter((line) => line.id !== existing.id) }));
            return null;
          }
          return get().addCharge({ label, amount: 0 });
        },
        addCharge: (line = {}) => {
          const id = newId();
          set((state) => ({ charges: [...state.charges, { id, label: "", amount: 0, ...line }] }));
          return id;
        },
        updateCharge: (id, patch) =>
          set((state) => ({ charges: state.charges.map((line) => (line.id === id ? { ...line, ...patch } : line)) })),
        removeCharge: (id) => set((state) => ({ charges: state.charges.filter((line) => line.id !== id) })),
        restoreCharge: (line, index) =>
          set((state) =>
            state.charges.some((other) => other.id === line.id)
              ? state
              : { charges: [...state.charges.slice(0, index), line, ...state.charges.slice(index)] },
          ),
        clear: () => set({ charges: [], percents: {} }),
      }),
      {
        name: STORAGE_KEYS.activity,
        version: PERSIST_VERSION,
        storage: jsonStorage<ActivityPersisted>(adapter, flags),
        partialize: (state) => ({ charges: state.charges, percents: state.percents }),
        migrate: (persisted) => persisted as ActivityPersisted,
        // Données abîmées : on repart sans charges partagées (le calcul reste possible avec des charges propres).
        merge: (persisted, current) => {
          const parsed = activitySchema.safeParse(persisted);
          if (!parsed.success) return current;
          // Rebâti entrée par entrée : une clé `__proto__` du fichier n'a ainsi aucun effet.
          const percents = Object.fromEntries(Object.entries(parsed.data.percents).slice(0, MAX_SHARE_OVERRIDES));
          return { ...current, charges: parsed.data.charges, percents };
        },
      },
    ),
  );
}
