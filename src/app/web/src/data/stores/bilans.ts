import { z } from "zod";
import { persist } from "zustand/middleware";
import { createStore, type StoreApi } from "zustand/vanilla";
import { analyzeVariance, type VarianceBreakdown } from "@prix-malin/domain";
import { newId, type Calcul } from "@/core/model";
import { computeOutcome } from "@/core/outcome";
import { jsonStorage, type ReadFlags } from "@/data/persist";
import { STORAGE_KEYS, type StorageAdapter } from "@/data/storage";

/*
 * Bilan du mois (RG-22, ADR-0016) : ce qui s'est vraiment passé, rangé à côté de ce qui était prévu.
 * Le prévu est figé à la saisie : modifier ensuite le prix ne réécrit pas l'histoire.
 */

export const MAX_BILANS = 600;
const MAX_AMOUNT = 1_000_000_000;
const amount = z.number().min(0).max(MAX_AMOUNT);

export const bilanSchema = z.object({
  id: z.string().min(1).max(100),
  priceId: z.string().min(1).max(100),
  nom: z.string().max(200),
  /** Mois concerné, `AAAA-MM`. */
  mois: z.string().regex(/^\d{4}-(0[1-9]|1[0-2])$/),
  plan: z.object({ volume: amount, priceExclVat: amount, unitCost: amount, fixedCosts: amount, feePct: z.number().min(0).max(20) }),
  reel: z.object({ volume: amount, priceExclVat: amount, unitCost: amount, fixedCosts: amount }),
});
export type Bilan = z.infer<typeof bilanSchema>;
export type BilanPlan = Bilan["plan"];
export type BilanReel = Bilan["reel"];

const bilansSchema = z.object({ bilans: z.array(z.unknown()).max(MAX_BILANS) });

/** Un produit d'une feuille, avec le calcul tel que le moteur le reçoit. */
export interface PlannedProduct {
  readonly id: string;
  readonly nom: string;
  readonly calcul: Calcul;
}

/** Le prévu d'un produit ; `null` si son calcul n'aboutit pas ou n'a pas de ventes prévues. */
export function planOf(price: PlannedProduct): BilanPlan | null {
  const volume = price.calcul.volume;
  const outcome = computeOutcome(price.calcul);
  if (volume === null || "message" in outcome) return null;
  const { priceExclVat, fee, directCost, fixedTotal } = outcome.data;
  const feePct = priceExclVat > 0 ? Math.min(20, Math.round((fee / priceExclVat) * 1e6) / 1e4) : 0;
  return { volume, priceExclVat, unitCost: directCost, fixedCosts: fixedTotal, feePct };
}

export function varianceOf(bilan: Bilan): VarianceBreakdown | null {
  const result = analyzeVariance(bilan.plan, bilan.reel);
  return result.ok ? result.data : null;
}

/** Le mois en cours au format `AAAA-MM` (fuseau de l'appareil). */
export function currentMonth(now: Date = new Date()): string {
  return `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, "0")}`;
}

export interface BilansState {
  readonly bilans: readonly Bilan[];
  /** Enregistre un bilan ; un mois déjà saisi pour le même prix est remplacé. */
  readonly record: (price: PlannedProduct, mois: string, reel: BilanReel) => Bilan | null;
  readonly remove: (id: string) => void;
  readonly restore: (bilan: Bilan, index: number) => void;
  /** Ajoute les bilans absents (import) ; renvoie le nombre ajouté. */
  readonly merge: (incoming: readonly unknown[]) => number;
  readonly clear: () => void;
}

export function createBilansStore(adapter: StorageAdapter): StoreApi<BilansState> {
  const flags: ReadFlags = { unreadable: false };
  return createStore<BilansState>()(
    persist<BilansState, [], [], { bilans: readonly Bilan[] }>(
      (set, get) => ({
        bilans: [],
        record: (price, mois, reel) => {
          const plan = planOf(price);
          if (plan === null) return null;
          const parsed = bilanSchema.safeParse({ id: newId(), priceId: price.id, nom: price.nom, mois, plan, reel });
          if (!parsed.success) return null;
          const kept = get().bilans.filter((b) => !(b.priceId === price.id && b.mois === mois));
          set({ bilans: [...kept, parsed.data].slice(-MAX_BILANS) });
          return parsed.data;
        },
        remove: (id) => set((state) => ({ bilans: state.bilans.filter((b) => b.id !== id) })),
        restore: (bilan, index) =>
          set((state) =>
            state.bilans.some((b) => b.id === bilan.id)
              ? state
              : { bilans: [...state.bilans.slice(0, index), bilan, ...state.bilans.slice(index)] },
          ),
        merge: (incoming) => {
          const known = new Set(get().bilans.map((b) => b.id));
          const fresh = incoming.flatMap((entry) => {
            const parsed = bilanSchema.safeParse(entry);
            return parsed.success && !known.has(parsed.data.id) ? [parsed.data] : [];
          });
          if (fresh.length > 0) set((state) => ({ bilans: [...state.bilans, ...fresh].slice(-MAX_BILANS) }));
          return fresh.length;
        },
        clear: () => set({ bilans: [] }),
      }),
      {
        name: STORAGE_KEYS.bilans,
        version: 1,
        storage: jsonStorage<{ bilans: readonly Bilan[] }>(adapter, flags),
        partialize: (state) => ({ bilans: state.bilans }),
        migrate: (persisted) => persisted as { bilans: readonly Bilan[] },
        // Une entrée abîmée est écartée, les autres restent.
        merge: (persisted, current) => {
          const parsed = bilansSchema.safeParse(persisted);
          if (!parsed.success) return current;
          const bilans = parsed.data.bilans.flatMap((entry) => {
            const one = bilanSchema.safeParse(entry);
            return one.success ? [one.data] : [];
          });
          return { ...current, bilans };
        },
      },
    ),
  );
}
