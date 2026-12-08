import type { Cash } from "@/core/cash";
import { persist } from "zustand/middleware";
import { MAX_LOSS_PCT } from "@prix-malin/domain";
import { createStore, type StoreApi } from "zustand/vanilla";
import type { ActivityId } from "@/core/activity";
import {
  applyType,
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
import { sheetSchema, type Sheet } from "@/core/sheet";
import { LEGACY_KEYS, readLegacySheets } from "@/data/legacy";
import { jsonStorage, type ReadFlags } from "@/data/persist";
import { STORAGE_KEYS, type StorageAdapter } from "@/data/storage";
import { clamp, nowIso, PERSIST_VERSION } from "./common";

/* ------------------------------------------------------------------ feuilles */

export interface RemovedProduct {
  readonly sheetId: string;
  readonly calcul: Calcul;
  readonly index: number;
}

export interface RemovedSheet {
  readonly sheet: Sheet;
  readonly index: number;
}

/** Rien n'a été saisi : ce produit peut être réutilisé au lieu d'en ouvrir un autre. */
const isBlank = (c: Calcul): boolean =>
  c.nom.trim() === "" &&
  [c.coutDirect.total, c.volume, c.concurrent, c.prixActuel].every((value) => value === null) &&
  [c.coutDirect.lignes, c.matieres, c.fraisVariables].every((lines) => lines.length === 0);

const isBlankSheet = (sheet: Sheet): boolean =>
  sheet.nom.trim() === "" && sheet.charges.length === 0 && sheet.produits.every(isBlank);

function newSheet(calcul: Calcul = newCalcul()): Sheet {
  return { id: newId(), nom: "", charges: [], percents: {}, produits: [calcul] };
}

export interface CalcState {
  /** Toutes les feuilles, enregistrées automatiquement (ADR-0019). */
  readonly sheets: readonly Sheet[];
  /** La feuille ouverte. */
  readonly sheetId: string;
  /** Le produit affiché, dans la feuille ouverte. */
  readonly calcul: Calcul;
  /** Des données stockées étaient abîmées. */
  readonly integrity: { readonly draftLost: boolean };
  /** Ajoute un produit à la feuille ouverte (ou réutilise celui affiché s'il est vierge). */
  readonly add: () => void;
  readonly select: (calculId: string) => void;
  /** Retire un produit ; le dernier d'une feuille est remplacé par un produit vierge. */
  readonly remove: (calculId: string) => RemovedProduct | null;
  readonly restore: (removed: RemovedProduct) => void;
  /** Ouvre une feuille neuve (ou reste sur la feuille ouverte si elle est vierge). */
  readonly addSheet: () => void;
  readonly openSheet: (sheetId: string) => void;
  readonly renameSheet: (nom: string) => void;
  readonly setCaisse: (caisse: Cash) => void;
  readonly removeSheet: (sheetId: string) => RemovedSheet | null;
  readonly restoreSheet: (removed: RemovedSheet) => void;
  /** Ajoute les feuilles dont aucun produit n'existe déjà (import) ; renvoie le nombre ajouté. */
  readonly mergeSheets: (incoming: readonly Sheet[]) => number;
  /** Charges du mois de la feuille ouverte. */
  readonly addCharge: (line?: Partial<Omit<ChargeLineItem, "id">>) => string;
  readonly updateCharge: (id: string, patch: Partial<Omit<ChargeLineItem, "id">>) => void;
  readonly removeCharge: (id: string) => void;
  /** Coche ou décoche une charge courante ; renvoie l'identifiant de la ligne ajoutée, ou `null`. */
  readonly toggleCharge: (label: string) => string | null;
  readonly restoreCharge: (sheetId: string, line: ChargeLineItem, index: number) => void;
  /** Fixe à la main la part d'un produit, en % ; `null` revient au prorata des ventes. */
  readonly setPercent: (calculId: string, percent: number | null) => void;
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
  /** Efface toutes les feuilles, y compris les anciennes données. */
  readonly reset: () => void;
  /** Ouvre ce calcul dans sa propre feuille, avec ses charges (exemple guidé). */
  readonly load: (calcul: Calcul) => void;
  readonly dismissIntegrity: () => void;
}

interface SheetsData {
  readonly sheets: readonly Sheet[];
  readonly sheetId: string;
  readonly calculId: string;
}

export type RemovedLine =
  | { readonly kind: "cost"; readonly item: CostLineItem }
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
    case "material":
      return { ...c, matieres: insertAt(c.matieres, line.item, index) };
    case "fee":
      return { ...c, fraisVariables: insertAt(c.fraisVariables, line.item, index) };
  }
}

/** La feuille ouverte et son produit affiché ; `null` s'il n'y a aucune feuille. */
function view(sheets: readonly Sheet[], sheetId?: string, calculId?: string) {
  const sheet = sheets.find((item) => item.id === sheetId) ?? sheets[0];
  const calcul = sheet?.produits.find((item) => item.id === calculId) ?? sheet?.produits[0];
  return sheet === undefined || calcul === undefined ? null : { sheets, sheetId: sheet.id, calcul };
}

function fresh(calcul?: Calcul) {
  const sheet = newSheet(calcul);
  return { sheets: [sheet], sheetId: sheet.id, calcul: sheet.produits[0]! };
}

const mapSheet = (sheets: readonly Sheet[], id: string, change: (sheet: Sheet) => Sheet): readonly Sheet[] =>
  sheets.map((sheet) => (sheet.id === id ? change(sheet) : sheet));

/** Remplace ou ajoute `next` à la place de la feuille ouverte quand elle est vierge. */
function withSheet(sheets: readonly Sheet[], openId: string, next: Sheet): readonly Sheet[] {
  const kept = sheets.filter((sheet) => !(sheet.id === openId && isBlankSheet(sheet)));
  return [next, ...kept];
}

const sumLines = <T>(lines: readonly T[], value: (line: T) => number): number | null =>
  lines.length === 0 ? null : Math.round(lines.reduce((sum, line) => sum + value(line), 0));

export function createCalcStore(adapter: StorageAdapter): StoreApi<CalcState> {
  const flags: ReadFlags = { unreadable: false };
  return createStore<CalcState>()(
    persist<CalcState, [], [], SheetsData>(
      (set, get) => {
        /** Modifie un produit, affiché ou non. */
        const editDraft = (calculId: string, change: (calcul: Calcul) => Calcul): void => {
          set((state) => {
            const apply = (calcul: Calcul): Calcul =>
              calcul.id === calculId ? { ...change(calcul), modifieLe: nowIso() } : calcul;
            return {
              calcul: apply(state.calcul),
              sheets: state.sheets.map((sheet) =>
                sheet.produits.some((item) => item.id === calculId) ? { ...sheet, produits: sheet.produits.map(apply) } : sheet,
              ),
            };
          });
        };
        const edit = (change: (calcul: Calcul) => Calcul): void => editDraft(get().calcul.id, change);
        const editSheet = (change: (sheet: Sheet) => Sheet, id = get().sheetId): void => {
          set((state) => ({ sheets: mapSheet(state.sheets, id, change) }));
        };

        const legacy = readLegacySheets(adapter);

        return {
          ...(view(legacy) ?? fresh()),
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

          addCharge: (line = {}) => {
            const id = newId();
            const item: ChargeLineItem = { id, label: "", amount: 0, ...line };
            editSheet((sheet) => ({ ...sheet, charges: [...sheet.charges, item] }));
            return id;
          },
          updateCharge: (id, patch) =>
            editSheet((sheet) => ({ ...sheet, charges: sheet.charges.map((line) => (line.id === id ? { ...line, ...patch } : line)) })),
          removeCharge: (id) => editSheet((sheet) => ({ ...sheet, charges: sheet.charges.filter((line) => line.id !== id) })),
          toggleCharge: (label) => {
            const { sheets, sheetId } = get();
            const existing = sheets.find((sheet) => sheet.id === sheetId)?.charges.find((line) => line.label === label);
            if (existing !== undefined) {
              get().removeCharge(existing.id);
              return null;
            }
            return get().addCharge({ label, amount: 0 });
          },
          restoreCharge: (sheetId, line, index) =>
            editSheet((sheet) => ({ ...sheet, charges: insertAt(sheet.charges, line, index) }), sheetId),
          setPercent: (calculId, percent) =>
            editSheet((sheet) => {
              const others = Object.entries(sheet.percents).filter(([id]) => id !== calculId);
              const own = percent === null || !Number.isFinite(percent) ? [] : [[calculId, clamp(percent, 0, 100)] as const];
              return { ...sheet, percents: Object.fromEntries([...others, ...own]) };
            }),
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
            for (const key of LEGACY_KEYS) adapter.removeItem(key);
            set(fresh(newCalcul(get().calcul.type)));
          },
          add: () => {
            const { calcul, sheetId } = get();
            const blank = newCalcul(calcul.type);
            editSheet((sheet) => ({ ...sheet, produits: [...sheet.produits, blank] }), sheetId);
            set({ calcul: blank });
          },
          select: (calculId) =>
            set((state) => {
              const sheet = state.sheets.find((item) => item.produits.some((product) => product.id === calculId));
              return sheet === undefined ? state : (view(state.sheets, sheet.id, calculId) ?? state);
            }),
          remove: (calculId) => {
            const { sheets, sheetId, calcul } = get();
            const sheet = sheets.find((item) => item.id === sheetId);
            const index = sheet?.produits.findIndex((item) => item.id === calculId) ?? -1;
            const removed = sheet?.produits[index];
            if (sheet === undefined || removed === undefined) return null;
            const left = sheet.produits.filter((item) => item !== removed);
            const produits = left.length > 0 ? left : [newCalcul(calcul.type)];
            const neighbour = produits[Math.min(index, produits.length - 1)]!;
            set({
              sheets: mapSheet(sheets, sheetId, (item) => ({ ...item, produits })),
              calcul: calculId === calcul.id ? neighbour : calcul,
            });
            return { sheetId, calcul: removed, index };
          },
          restore: (removed) =>
            set((state) => {
              const sheets = mapSheet(state.sheets, removed.sheetId, (sheet) => {
                // Le produit vierge posé à la place du dernier retiré disparaît au retour de celui-ci.
                const kept = sheet.produits.length === 1 && isBlank(sheet.produits[0]!) ? [] : sheet.produits;
                return { ...sheet, produits: insertAt(kept, removed.calcul, clamp(removed.index, 0, kept.length)) };
              });
              return view(sheets, removed.sheetId, removed.calcul.id) ?? state;
            }),
          addSheet: () => {
            const { sheets, sheetId, calcul } = get();
            const open = sheets.find((sheet) => sheet.id === sheetId);
            if (open !== undefined && isBlankSheet(open)) return;
            const sheet = newSheet(newCalcul(calcul.type));
            set({ sheets: [sheet, ...sheets], sheetId: sheet.id, calcul: sheet.produits[0]! });
          },
          openSheet: (id) => set((state) => view(state.sheets, id) ?? state),
          setCaisse: (caisse) => editSheet((sheet) => ({ ...sheet, caisse })),
          renameSheet: (nom) => editSheet((sheet) => ({ ...sheet, nom: nom.slice(0, 80) })),
          removeSheet: (id) => {
            const { sheets, sheetId, calcul } = get();
            const index = sheets.findIndex((sheet) => sheet.id === id);
            const sheet = sheets[index];
            if (sheet === undefined) return null;
            const left = sheets.filter((item) => item !== sheet);
            const next = left.length === 0 ? fresh() : view(left, sheetId, calcul.id);
            if (next !== null) set(next);
            return { sheet, index };
          },
          restoreSheet: ({ sheet, index }) =>
            set((state) => {
              const kept = state.sheets.length === 1 && isBlankSheet(state.sheets[0]!) ? [] : state.sheets;
              return view(insertAt(kept, sheet, index), sheet.id) ?? state;
            }),
          mergeSheets: (incoming) => {
            const { sheets } = get();
            const known = new Set(sheets.flatMap((sheet) => sheet.produits.map((product) => product.id)));
            const added = incoming.filter((sheet) => sheet.produits.every((product) => !known.has(product.id)));
            if (added.length === 0) return 0;
            const kept = sheets.filter((sheet) => !isBlankSheet(sheet));
            const next = view([...added, ...kept], get().sheetId, get().calcul.id);
            if (next !== null) set(next);
            return added.length;
          },
          load: (calcul) => {
            const { chargesFixes } = calcul;
            const charges =
              chargesFixes.mode === "detail"
                ? chargesFixes.lignes
                : chargesFixes.total === null
                  ? []
                  : [{ id: newId(), label: "Autres charges", amount: chargesFixes.total }];
            const sheet: Sheet = { ...newSheet(calcul), nom: calcul.nom, charges };
            set((state) => ({ sheets: withSheet(state.sheets, state.sheetId, sheet), sheetId: sheet.id, calcul }));
          },
          dismissIntegrity: () => set({ integrity: { draftLost: false } }),
        };
      },
      {
        name: STORAGE_KEYS.sheets,
        version: PERSIST_VERSION,
        storage: jsonStorage<SheetsData>(adapter, flags),
        partialize: (state) => ({ sheets: state.sheets, sheetId: state.sheetId, calculId: state.calcul.id }),
        migrate: (persisted) => persisted as SheetsData,
        merge: (persisted, current) => {
          if (persisted === undefined || persisted === null) {
            return flags.unreadable ? { ...current, integrity: { draftLost: true } } : current;
          }
          const stored = persisted as { sheets?: unknown; sheetId?: string; calculId?: string };
          const entries = Array.isArray(stored.sheets) ? stored.sheets : [];
          const sheets = entries.flatMap((entry) => {
            const parsed = sheetSchema.safeParse(entry);
            return parsed.success ? [parsed.data] : [];
          });
          const integrity = { draftLost: sheets.length < entries.length || entries.length === 0 };
          return { ...current, ...(view(sheets, stored.sheetId, stored.calculId) ?? fresh()), integrity };
        },
      },
    ),
  );
}
