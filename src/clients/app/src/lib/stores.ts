import { z } from "zod";
import { persist, type PersistStorage, type StorageValue } from "zustand/middleware";
import { createStore, type StoreApi } from "zustand/vanilla";
import { MAX_LOSS_PCT, type PriceVerdict } from "@prix-malin/domain";
import { findActivity, type ActivityId } from "./activity";
import {
  applyType,
  calculSchema,
  MAX_VAT_RATE_PCT,
  chargeLineSchema,
  newCalcul,
  newId,
  type Calcul,
  type ChargeLineItem,
  type CostLineItem,
  type InputMode,
  type ResultMode,
  type MaterialItem,
  type VariableFeeItem,
} from "./model";
import { convertProjection } from "./projection";
import { createBilansStore, type BilansState } from "./bilans";
import { jsonStorage, type ReadFlags } from "./persist";
import { STORAGE_KEYS, type StorageAdapter } from "./storage";

/*
 * Stores de l'app (ADR-0012) : zustand + persistance versionnée. Chaque lecture est validée par zod (NFR-09) :
 * un contenu abîmé ne fait jamais planter l'app, on repart d'un état sain et on dit ce qui a été perdu (E14).
 */

const PERSIST_VERSION = 1;

/** Version de l'onboarding : l'augmenter le fait rejouer à tout le monde (docs/14, `onboarding_vu`). */
export const ONBOARDING_VERSION = 1;

const nowIso = (): string => new Date().toISOString();

/* ------------------------------------------------------------------ brouillon */

export interface CalcState {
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

interface DraftData {
  readonly calcul: Calcul;
  readonly linkedPriceId: string | null;
}

const clamp = (value: number, min: number, max: number): number => Math.min(max, Math.max(min, value));
const sumLines = <T>(lines: readonly T[], value: (line: T) => number): number | null =>
  lines.length === 0 ? null : Math.round(lines.reduce((sum, line) => sum + value(line), 0));

export function createCalcStore(adapter: StorageAdapter): StoreApi<CalcState> {
  const flags: ReadFlags = { unreadable: false };
  return createStore<CalcState>()(
    persist<CalcState, [], [], DraftData>(
      (set, get) => {
        const edit = (change: (calcul: Calcul) => Calcul): void => {
          set((state) => ({ calcul: { ...change(state.calcul), modifieLe: nowIso() } }));
        };

        return {
          calcul: newCalcul(),
          linkedPriceId: null,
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

          reset: () => set({ calcul: newCalcul(get().calcul.type), linkedPriceId: null }),
          load: (calcul, linkedPriceId = null) => set({ calcul, linkedPriceId }),
          linkTo: (linkedPriceId) => set({ linkedPriceId }),
          dismissIntegrity: () => set({ integrity: { draftLost: false } }),
        };
      },
      {
        name: STORAGE_KEYS.draft,
        version: PERSIST_VERSION,
        storage: jsonStorage<DraftData>(adapter, flags),
        partialize: (state) => ({ calcul: state.calcul, linkedPriceId: state.linkedPriceId }),
        migrate: (persisted) => persisted as DraftData,
        merge: (persisted, current) => {
          if (persisted === undefined || persisted === null) {
            return flags.unreadable ? { ...current, integrity: { draftLost: true } } : current;
          }
          const stored = persisted as { calcul?: unknown; linkedPriceId?: unknown };
          const parsed = calculSchema.safeParse(stored.calcul);
          if (!parsed.success) return { ...current, integrity: { draftLost: true } };
          const link = typeof stored.linkedPriceId === "string" ? stored.linkedPriceId : null;
          return { ...current, calcul: parsed.data, linkedPriceId: link };
        },
      },
    ),
  );
}

/* ------------------------------------------------------------ prix enregistrés */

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

/* ---------------------------------------------------------------- réglages */

const settingsSchema = z.object({
  onboardingSeen: z.number().int().min(0).max(1000),
  tipsSeen: z.array(z.string().max(40)).max(100),
  lastActivity: z.enum(["resale", "making", "service"]).nullable(),
  /** Niveau de lecture : 1 Mon prix, 2 Mes marges, 3 Mon pilotage (docs/21, Q-38). Absent des anciens réglages. */
  niveau: z.number().int().min(1).max(3).default(1),
  /** Taux de TVA proposé quand on l'active sur un prix (Q-34). Absent des anciens réglages. */
  tvaDefaut: z.number().min(0).max(MAX_VAT_RATE_PCT).default(18),
});

type SettingsData = z.infer<typeof settingsSchema>;

export interface SettingsState extends SettingsData {
  readonly needsOnboarding: () => boolean;
  readonly markOnboardingSeen: () => void;
  readonly resetOnboarding: () => void;
  readonly hasSeenTip: (key: string) => boolean;
  readonly markTip: (key: string) => void;
  readonly resetTips: () => void;
  readonly setLastActivity: (activity: ActivityId) => void;
  readonly setNiveau: (niveau: 1 | 2 | 3) => void;
  readonly setTvaDefaut: (taux: number) => void;
  readonly resetAll: () => void;
}

const DEFAULT_SETTINGS: SettingsData = { onboardingSeen: 0, tipsSeen: [], lastActivity: null, niveau: 1, tvaDefaut: 18 };

export function createSettingsStore(adapter: StorageAdapter): StoreApi<SettingsState> {
  const flags: ReadFlags = { unreadable: false };
  return createStore<SettingsState>()(
    persist<SettingsState, [], [], SettingsData>(
      (set, get) => ({
        ...DEFAULT_SETTINGS,
        needsOnboarding: () => get().onboardingSeen < ONBOARDING_VERSION,
        markOnboardingSeen: () => set({ onboardingSeen: ONBOARDING_VERSION }),
        resetOnboarding: () => set({ onboardingSeen: 0 }),
        hasSeenTip: (key) => get().tipsSeen.includes(key),
        markTip: (key) => set((state) => (state.tipsSeen.includes(key) ? state : { tipsSeen: [...state.tipsSeen, key] })),
        resetTips: () => set({ tipsSeen: [] }),
        setLastActivity: (lastActivity) => set({ lastActivity }),
        setNiveau: (niveau) => set({ niveau: clamp(Math.round(niveau), 1, 3) }),
        setTvaDefaut: (taux) => set((state) => ({ tvaDefaut: Number.isFinite(taux) ? clamp(taux, 0, MAX_VAT_RATE_PCT) : state.tvaDefaut })),
        resetAll: () => set({ ...DEFAULT_SETTINGS }),
      }),
      {
        name: STORAGE_KEYS.settings,
        version: PERSIST_VERSION,
        storage: jsonStorage<SettingsData>(adapter, flags),
        partialize: (state) => ({
          onboardingSeen: state.onboardingSeen,
          tipsSeen: state.tipsSeen,
          lastActivity: state.lastActivity,
          niveau: state.niveau,
          tvaDefaut: state.tvaDefaut,
        }),
        migrate: (persisted) => persisted as SettingsData,
        // Un réglage illisible est traité comme un premier lancement : jamais d'erreur (docs/14).
        merge: (persisted, current) => {
          const parsed = settingsSchema.safeParse(persisted);
          return parsed.success ? { ...current, ...parsed.data } : current;
        },
      },
    ),
  );
}

/* ------------------------------------------------------------ Mon activité */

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

/* ----------------------------------------------------------------- ensemble */

export interface AppStores {
  readonly calc: StoreApi<CalcState>;
  readonly prices: StoreApi<PricesState>;
  readonly settings: StoreApi<SettingsState>;
  readonly activity: StoreApi<ActivityState>;
  readonly bilans: StoreApi<BilansState>;
}

export function createAppStores(adapter: StorageAdapter): AppStores {
  return {
    calc: createCalcStore(adapter),
    prices: createPricesStore(adapter),
    settings: createSettingsStore(adapter),
    activity: createActivityStore(adapter),
    bilans: createBilansStore(adapter),
  };
}

/** « Effacer toutes mes données » (E13) : prix, brouillon, activité et réglages. */
export function wipeAll(stores: AppStores): void {
  stores.prices.getState().clear();
  stores.activity.getState().clear();
  stores.bilans.getState().clear();
  stores.calc.getState().reset();
  stores.settings.getState().resetAll();
}

export { findActivity };
