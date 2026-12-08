import { persist } from "zustand/middleware";
import { MAX_LOSS_PCT } from "@prix-malin/domain";
import { createStore, type StoreApi } from "zustand/vanilla";
import type { ActivityId } from "@/core/activity";
import {
  applyType,
  calculSchema,
  MAX_VAT_RATE_PCT,
  newCalcul,
  newId,
  type Calcul,
  type ChargeLineItem,
  type CostLineItem,
  type InputMode,
  type ResultMode,
  type MaterialItem,
  type VariableFeeItem,
} from "@/core/model";
import { convertProjection } from "@/core/projection";
import { jsonStorage, type ReadFlags } from "@/data/persist";
import { STORAGE_KEYS, type StorageAdapter } from "@/data/storage";
import { clamp, nowIso, PERSIST_VERSION } from "./common";

/* ------------------------------------------------------------------ brouillon */

/** Un produit en cours de saisie : son calcul et, le cas échéant, le prix enregistré dont il vient. */
export interface Draft {
  readonly calcul: Calcul;
  readonly linkedPriceId: string | null;
}

export interface RemovedDraft {
  readonly draft: Draft;
  readonly index: number;
}

/** Rien n'a été saisi : ce produit peut être réutilisé au lieu d'en ouvrir un autre. */
const isBlank = ({ calcul: c, linkedPriceId }: Draft): boolean =>
  linkedPriceId === null &&
  c.nom.trim() === "" &&
  [c.coutDirect.total, c.chargesFixes.total, c.volume, c.concurrent, c.prixActuel].every((value) => value === null) &&
  [c.coutDirect.lignes, c.chargesFixes.lignes, c.matieres, c.fraisVariables].every((lines) => lines.length === 0);

export interface CalcState {
  /** Tous les produits en cours, dans l'ordre d'ouverture ; celui affiché est aussi dans `calcul`. */
  readonly drafts: readonly Draft[];
  /** Ouvre un produit vierge (ou réutilise celui affiché s'il l'est encore). */
  readonly add: () => void;
  readonly select: (calculId: string) => void;
  /** Retire un produit en cours ; le dernier est remplacé par un produit vierge. */
  readonly remove: (calculId: string) => RemovedDraft | null;
  readonly restore: (removed: RemovedDraft) => void;
  /** Le prix enregistré a été supprimé : plus aucun produit en cours ne s'y rattache. */
  readonly unlink: (priceId: string) => void;
  readonly calcul: Calcul;
  /** Le prix enregistré dont ce brouillon est la version en cours d'édition (« Mettre à jour »), ou `null`. */
  readonly linkedPriceId: string | null;
  /** Le brouillon stocké était abîmé : on est reparti d'un calcul vierge. */
  readonly integrity: { readonly draftLost: boolean };
  readonly setType: (type: ActivityId) => void;
  readonly setNom: (nom: string) => void;
  readonly setUnite: (unite: string) => void;
  readonly setCostMode: (mode: InputMode) => void;
  readonly setCostTotal: (total: number | null) => void;
  /** Part du coût direct qui se perd, de 0 à 50 % (RG-13). */
  readonly setPerte: (pct: number) => void;
  readonly addCostLine: (line?: Partial<Omit<CostLineItem, "id">>) => string;
  readonly updateCostLine: (id: string, patch: Partial<Omit<CostLineItem, "id">>) => void;
  readonly removeCostLine: (id: string) => void;
  readonly setChargesMode: (mode: InputMode) => void;
  readonly setChargesTotal: (total: number | null) => void;
  readonly addChargeLine: (line?: Partial<Omit<ChargeLineItem, "id">>) => string;
  readonly updateChargeLine: (id: string, patch: Partial<Omit<ChargeLineItem, "id">>) => void;
  readonly removeChargeLine: (id: string) => void;
  /** Coche ou décoche une charge courante (pastille) ; renvoie l'identifiant de la ligne ajoutée, ou `null`. */
  readonly toggleChargePreset: (label: string) => string | null;
  /** D'où viennent les charges : saisies pour ce produit, ou partagées dans « Mon activité » (E10). */
  readonly setChargesSource: (source: Calcul["chargesFixes"]["source"]) => void;
  readonly setProjectionMode: (mode: Calcul["projection"]["mode"]) => void;
  /** Règle un mois (0 à 11) : entier ≥ 0 ; en % jusqu'à 1 000. */
  readonly setProjectionValue: (month: number, value: number) => void;
  readonly resetProjection: () => void;
  readonly addMaterial: (material?: Partial<Omit<MaterialItem, "id">>) => string;
  readonly updateMaterial: (id: string, patch: Partial<Omit<MaterialItem, "id">>) => void;
  readonly removeMaterial: (id: string) => void;
  readonly addVariableFee: (fee?: Partial<Omit<VariableFeeItem, "id">>) => string;
  readonly updateVariableFee: (id: string, patch: Partial<Omit<VariableFeeItem, "id">>) => void;
  readonly removeVariableFee: (id: string) => void;
  readonly dismissRemunerationReminder: () => void;
  /** Remet une ligne supprimée à sa place, dans le produit d'où elle vient (même si on en a changé). */
  readonly restoreLine: (calculId: string, line: RemovedLine, index: number) => void;
  readonly restoreProjection: (calculId: string, projection: Calcul["projection"]) => void;
  readonly setVolume: (volume: number | null) => void;
  readonly setMarge: (marge: number) => void;
  readonly setMargeMode: (mode: Calcul["margeMode"]) => void;
  readonly setMargeMontant: (montant: number | null) => void;
  readonly setFrais: (frais: number) => void;
  readonly setArrondi: (patch: Partial<Calcul["arrondi"]>) => void;
  readonly setTva: (patch: Partial<Calcul["tva"]>) => void;
  readonly setConcurrent: (price: number | null) => void;
  readonly setPrixActuel: (price: number | null) => void;
  readonly setModeResultat: (mode: ResultMode) => void;
  readonly reset: () => void;
  readonly load: (calcul: Calcul, linkedPriceId?: string | null) => void;
  readonly linkTo: (priceId: string | null) => void;
  readonly dismissIntegrity: () => void;
}

interface DraftData extends Draft {
  readonly drafts: readonly Draft[];
}

export type RemovedLine =
  | { readonly kind: "cost"; readonly item: CostLineItem }
  | { readonly kind: "charge"; readonly item: ChargeLineItem }
  | { readonly kind: "material"; readonly item: MaterialItem }
  | { readonly kind: "fee"; readonly item: VariableFeeItem };

function insertAt<T extends { readonly id: string }>(items: readonly T[], item: T, index: number): T[] {
  if (items.some((other) => other.id === item.id)) return [...items];
  return [...items.slice(0, index), item, ...items.slice(index)];
}

function withLine(c: Calcul, line: RemovedLine, index: number): Calcul {
  switch (line.kind) {
    case "cost":
      return { ...c, coutDirect: { ...c.coutDirect, lignes: insertAt(c.coutDirect.lignes, line.item, index) } };
    case "charge":
      return { ...c, chargesFixes: { ...c.chargesFixes, lignes: insertAt(c.chargesFixes.lignes, line.item, index) } };
    case "material":
      return { ...c, matieres: insertAt(c.matieres, line.item, index) };
    case "fee":
      return { ...c, fraisVariables: insertAt(c.fraisVariables, line.item, index) };
  }
}

/** Remplace dans la liste le produit affiché (`activeId`) par sa nouvelle version. */
const withActive = (state: DraftData, next: Draft, activeId = state.calcul.id): DraftData => ({
  ...next,
  drafts: state.drafts.map((draft) => (draft.calcul.id === activeId ? next : draft)),
});

const show = ({ calcul, linkedPriceId }: Draft) => ({ calcul, linkedPriceId });

/** Relit la liste stockée ; les entrées illisibles sont écartées, le produit affiché y figure toujours. */
function readDrafts(raw: unknown, active: Draft): readonly Draft[] {
  const stored = Array.isArray(raw) ? (raw as readonly { calcul?: unknown; linkedPriceId?: unknown }[]) : [];
  const drafts = stored.flatMap((entry) => {
    const parsed = calculSchema.safeParse(entry?.calcul);
    if (!parsed.success) return [];
    return [{ calcul: parsed.data, linkedPriceId: typeof entry.linkedPriceId === "string" ? entry.linkedPriceId : null }];
  });
  if (!drafts.some((draft) => draft.calcul.id === active.calcul.id)) return [active, ...drafts];
  return drafts.map((draft) => (draft.calcul.id === active.calcul.id ? active : draft));
}

const sumLines = <T>(lines: readonly T[], value: (line: T) => number): number | null =>
  lines.length === 0 ? null : Math.round(lines.reduce((sum, line) => sum + value(line), 0));

export function createCalcStore(adapter: StorageAdapter): StoreApi<CalcState> {
  const flags: ReadFlags = { unreadable: false };
  return createStore<CalcState>()(
    persist<CalcState, [], [], DraftData>(
      (set, get) => {
        const edit = (change: (calcul: Calcul) => Calcul): void => {
          set((state) => withActive(state, { calcul: { ...change(state.calcul), modifieLe: nowIso() }, linkedPriceId: state.linkedPriceId }));
        };

        /** Modifie un produit en cours, affiché ou non. */
        const editDraft = (calculId: string, change: (calcul: Calcul) => Calcul): void => {
          set((state) => {
            const apply = (draft: Draft): Draft =>
              draft.calcul.id === calculId ? { ...draft, calcul: { ...change(draft.calcul), modifieLe: nowIso() } } : draft;
            const active = apply({ calcul: state.calcul, linkedPriceId: state.linkedPriceId });
            return { ...active, drafts: state.drafts.map(apply) };
          });
        };

        const first: Draft = { calcul: newCalcul(), linkedPriceId: null };

        return {
          ...first,
          drafts: [first],
          integrity: { draftLost: false },
          setType: (type) => edit((c) => applyType(c, type)),
          setNom: (nom) => edit((c) => ({ ...c, nom: nom.slice(0, 80) })),
          setUnite: (unite) => edit((c) => ({ ...c, unite: unite.slice(0, 40) })),

          setCostMode: (mode) =>
            edit((c) => {
              const { coutDirect } = c;
              if (coutDirect.mode === mode) return c;
              if (mode === "detail") {
                const fromTotal: CostLineItem[] =
                  coutDirect.lignes.length === 0 && coutDirect.total !== null
                    ? [{ id: newId(), label: "Total", quantity: 1, unitPrice: coutDirect.total }]
                    : [...coutDirect.lignes];
                return { ...c, coutDirect: { ...coutDirect, mode, lignes: fromTotal } };
              }
              const total = sumLines(coutDirect.lignes, (line) => line.quantity * line.unitPrice);
              return { ...c, coutDirect: { ...coutDirect, mode, total: total ?? coutDirect.total } };
            }),
          setCostTotal: (total) => edit((c) => ({ ...c, coutDirect: { ...c.coutDirect, total } })),
          setPerte: (pct) =>
            edit((c) => ({
              ...c,
              coutDirect: { ...c.coutDirect, pertePct: Number.isFinite(pct) ? clamp(pct, 0, MAX_LOSS_PCT) : 0 },
            })),
          addCostLine: (line = {}) => {
            const id = newId();
            const item: CostLineItem = { id, label: "", quantity: 1, unitPrice: 0, ...line };
            edit((c) => ({ ...c, coutDirect: { ...c.coutDirect, lignes: [...c.coutDirect.lignes, item] } }));
            return id;
          },
          updateCostLine: (id, patch) =>
            edit((c) => ({
              ...c,
              coutDirect: {
                ...c.coutDirect,
                lignes: c.coutDirect.lignes.map((line) => (line.id === id ? { ...line, ...patch } : line)),
              },
            })),
          removeCostLine: (id) =>
            edit((c) => ({
              ...c,
              coutDirect: { ...c.coutDirect, lignes: c.coutDirect.lignes.filter((line) => line.id !== id) },
            })),

          setChargesMode: (mode) =>
            edit((c) => {
              const { chargesFixes } = c;
              if (chargesFixes.mode === mode) return c;
              if (mode === "detail") {
                const fromTotal: ChargeLineItem[] =
                  chargesFixes.lignes.length === 0 && chargesFixes.total !== null
                    ? [{ id: newId(), label: "Autres charges", amount: chargesFixes.total }]
                    : [...chargesFixes.lignes];
                return { ...c, chargesFixes: { ...chargesFixes, mode, lignes: fromTotal } };
              }
              const total = sumLines(chargesFixes.lignes, (line) => line.amount);
              return { ...c, chargesFixes: { ...chargesFixes, mode, total: total ?? chargesFixes.total } };
            }),
          setChargesTotal: (total) => edit((c) => ({ ...c, chargesFixes: { ...c.chargesFixes, total } })),
          addChargeLine: (line = {}) => {
            const id = newId();
            const item: ChargeLineItem = { id, label: "", amount: 0, ...line };
            edit((c) => ({ ...c, chargesFixes: { ...c.chargesFixes, lignes: [...c.chargesFixes.lignes, item] } }));
            return id;
          },
          updateChargeLine: (id, patch) =>
            edit((c) => ({
              ...c,
              chargesFixes: {
                ...c.chargesFixes,
                lignes: c.chargesFixes.lignes.map((line) => (line.id === id ? { ...line, ...patch } : line)),
              },
            })),
          removeChargeLine: (id) =>
            edit((c) => ({
              ...c,
              chargesFixes: { ...c.chargesFixes, lignes: c.chargesFixes.lignes.filter((line) => line.id !== id) },
            })),

          toggleChargePreset: (label) => {
            const existing = get().calcul.chargesFixes.lignes.find((line) => line.label === label);
            if (existing !== undefined) {
              get().removeChargeLine(existing.id);
              return null;
            }
            return get().addChargeLine({ label, amount: 0 });
          },
          setChargesSource: (source) => edit((c) => ({ ...c, chargesFixes: { ...c.chargesFixes, source } })),
          setProjectionMode: (mode) => edit((c) => ({ ...c, projection: convertProjection(c, mode) })),
          setProjectionValue: (month, value) =>
            edit((c) => {
              if (!Number.isInteger(month) || month < 0 || month >= c.projection.valeurs.length) return c;
              const cap = c.projection.mode === "pourcent" ? 1000 : 1_000_000_000;
              const next = Number.isFinite(value) ? clamp(Math.round(value), 0, cap) : 0;
              return { ...c, projection: { ...c.projection, valeurs: c.projection.valeurs.map((v, i) => (i === month ? next : v)) } };
            }),
          resetProjection: () =>
            edit((c) => ({
              ...c,
              projection: { ...c.projection, valeurs: c.projection.valeurs.map(() => (c.projection.mode === "pourcent" ? 100 : (c.volume ?? 0))) },
            })),
          addMaterial: (material = {}) => {
            const item: MaterialItem = { id: newId(), label: "", prix: 0, unite: "", rendement: 1, ...material };
            edit((c) => ({ ...c, matieres: [...c.matieres, item] }));
            return item.id;
          },
          updateMaterial: (id, patch) =>
            edit((c) => ({ ...c, matieres: c.matieres.map((material) => (material.id === id ? { ...material, ...patch } : material)) })),
          removeMaterial: (id) => edit((c) => ({ ...c, matieres: c.matieres.filter((material) => material.id !== id) })),
          addVariableFee: (fee = {}) => {
            const item: VariableFeeItem = { id: newId(), label: "", montant: 0, par: "vente", ...fee };
            edit((c) => ({ ...c, fraisVariables: [...c.fraisVariables, item] }));
            return item.id;
          },
          updateVariableFee: (id, patch) =>
            edit((c) => ({ ...c, fraisVariables: c.fraisVariables.map((fee) => (fee.id === id ? { ...fee, ...patch } : fee)) })),
          removeVariableFee: (id) => edit((c) => ({ ...c, fraisVariables: c.fraisVariables.filter((fee) => fee.id !== id) })),
          dismissRemunerationReminder: () => edit((c) => ({ ...c, remunerationRappelVu: true })),

          restoreLine: (calculId, line, index) => editDraft(calculId, (c) => withLine(c, line, index)),
          restoreProjection: (calculId, projection) => editDraft(calculId, (c) => ({ ...c, projection })),

          setVolume: (volume) =>
            edit((c) => {
              const whole = volume === null || !Number.isFinite(volume) ? 0 : Math.floor(volume);
              return { ...c, volume: whole >= 1 ? whole : null };
            }),
          setMarge: (marge) => edit((c) => ({ ...c, marge: Number.isFinite(marge) ? clamp(marge, 0, 70) : c.marge })),
          setFrais: (frais) => edit((c) => ({ ...c, frais: Number.isFinite(frais) ? clamp(frais, 0, 20) : c.frais })),
          setArrondi: (patch) =>
            edit((c) => {
              const merged = { ...c.arrondi, ...patch };
              return { ...c, arrondi: { actif: merged.actif, pas: clamp(Math.round(merged.pas), 1, 100_000) } };
            }),
          setMargeMode: (margeMode) => edit((c) => ({ ...c, margeMode })),
          setMargeMontant: (margeMontant) => edit((c) => ({ ...c, margeMontant })),
          setTva: (patch) =>
            edit((c) => {
              const { taux, ...rest } = patch;
              const next = { ...c.tva, ...rest };
              return {
                ...c,
                tva: taux === undefined ? next : { ...next, taux: Number.isFinite(taux) ? clamp(taux, 0, MAX_VAT_RATE_PCT) : next.taux },
              };
            }),
          setConcurrent: (concurrent) => edit((c) => ({ ...c, concurrent })),
          setPrixActuel: (prixActuel) => edit((c) => ({ ...c, prixActuel })),
          setModeResultat: (modeResultat) => edit((c) => ({ ...c, modeResultat })),

          reset: () => {
            const blank: Draft = { calcul: newCalcul(get().calcul.type), linkedPriceId: null };
            set({ ...blank, drafts: [blank] });
          },
          add: () =>
            set((state) => {
              const blank: Draft = { calcul: newCalcul(state.calcul.type), linkedPriceId: null };
              return isBlank(state) ? withActive(state, blank) : { ...blank, drafts: [...state.drafts, blank] };
            }),
          load: (calcul, linkedPriceId = null) =>
            set((state) => {
              // Ce prix est déjà ouvert : on y revient sans écraser ce qui y a été saisi depuis.
              const open = linkedPriceId === null ? undefined : state.drafts.find((d) => d.linkedPriceId === linkedPriceId);
              if (open !== undefined) return show(open);
              const next: Draft = { calcul, linkedPriceId };
              if (state.drafts.some((d) => d.calcul.id === calcul.id)) return withActive(state, next, calcul.id);
              return isBlank(state) ? withActive(state, next) : { ...next, drafts: [...state.drafts, next] };
            }),
          select: (calculId) =>
            set((state) => {
              const draft = state.drafts.find((d) => d.calcul.id === calculId);
              return draft === undefined ? state : show(draft);
            }),
          remove: (calculId) => {
            const { drafts, calcul } = get();
            const index = drafts.findIndex((d) => d.calcul.id === calculId);
            const draft = drafts[index];
            if (draft === undefined) return null;
            const left = drafts.filter((d) => d !== draft);
            const rest = left.length > 0 ? left : [{ calcul: newCalcul(calcul.type), linkedPriceId: null }];
            const neighbour = rest[Math.min(index, rest.length - 1)];
            set(calculId === calcul.id && neighbour !== undefined ? { ...show(neighbour), drafts: rest } : { drafts: rest });
            return { draft, index };
          },
          restore: ({ draft, index }) =>
            set((state) => {
              if (state.drafts.some((d) => d.calcul.id === draft.calcul.id)) return state;
              // Le produit vierge posé à la place du dernier retiré disparaît au retour de celui-ci.
              const kept = state.drafts.length === 1 && isBlank(state) ? [] : state.drafts;
              const at = clamp(index, 0, kept.length);
              return { ...show(draft), drafts: [...kept.slice(0, at), draft, ...kept.slice(at)] };
            }),
          linkTo: (linkedPriceId) => set((state) => withActive(state, { calcul: state.calcul, linkedPriceId })),
          unlink: (priceId) =>
            set((state) => {
              const free = <T extends Draft>(d: T): T => (d.linkedPriceId === priceId ? { ...d, linkedPriceId: null } : d);
              return { linkedPriceId: free(state).linkedPriceId, drafts: state.drafts.map(free) };
            }),
          dismissIntegrity: () => set({ integrity: { draftLost: false } }),
        };
      },
      {
        name: STORAGE_KEYS.draft,
        version: PERSIST_VERSION,
        storage: jsonStorage<DraftData>(adapter, flags),
        partialize: (state) => ({ calcul: state.calcul, linkedPriceId: state.linkedPriceId, drafts: state.drafts }),
        migrate: (persisted) => persisted as DraftData,
        merge: (persisted, current) => {
          if (persisted === undefined || persisted === null) {
            return flags.unreadable ? { ...current, integrity: { draftLost: true } } : current;
          }
          const stored = persisted as { calcul?: unknown; linkedPriceId?: unknown; drafts?: unknown };
          const parsed = calculSchema.safeParse(stored.calcul);
          if (!parsed.success) return { ...current, integrity: { draftLost: true } };
          const link = typeof stored.linkedPriceId === "string" ? stored.linkedPriceId : null;
          const active: Draft = { calcul: parsed.data, linkedPriceId: link };
          return { ...current, ...active, drafts: readDrafts(stored.drafts, active) };
        },
      },
    ),
  );
}
