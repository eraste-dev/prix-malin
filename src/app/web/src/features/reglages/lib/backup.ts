import { z } from "zod";
import { MAX_BILANS, type Bilan } from "@/data/stores/bilans";
import { sheetSchema, sheetsFromLegacy, type Sheet } from "@/core/sheet";
import { savedPriceSchema } from "@/data/stores/prices";
import type { AppStores } from "@/data/stores/index";

/*
 * Sauvegarde et import (EXG-44). Le fichier contient les feuilles et les bilans : lisible, versionné, sans donnée personnelle.
 * L'import valide tout (NFR-09) et ne remplace jamais ce qui existe déjà.
 */

export const BACKUP_APP = "prix-malin";
export const BACKUP_SCHEMA = 2;
/** Un fichier plus gros n'est pas une sauvegarde de cette app : on ne le lit pas (protège le téléphone). */
export const MAX_BACKUP_BYTES = 5 * 1024 * 1024;
/** Plus de prix qu'aucun commerçant n'en gardera ; borne aussi la place prise dans le stockage. */
export const MAX_BACKUP_PRICES = 1000;

const envelopeSchema = z.object({
  app: z.literal(BACKUP_APP),
  schema: z.number().int(),
  exportedAt: z.string().max(40),
  sheets: z.array(z.unknown()).max(MAX_BACKUP_PRICES).default([]),
  /** Sauvegardes d'avant les feuilles (schéma 1). */
  prices: z.array(z.unknown()).max(MAX_BACKUP_PRICES).default([]),
  // Absent des sauvegardes d'avant le lot G4 : le schéma reste 1, le champ est facultatif.
  bilans: z.array(z.unknown()).max(MAX_BILANS).default([]),
});

export function backupFileName(now: Date = new Date()): string {
  return `prix-malin-${now.toISOString().slice(0, 10)}.json`;
}

export function buildBackup(sheets: readonly Sheet[], now: Date = new Date(), bilans: readonly Bilan[] = []): string {
  const body = { app: BACKUP_APP, schema: BACKUP_SCHEMA, exportedAt: now.toISOString(), sheets, ...(bilans.length > 0 ? { bilans } : {}) };
  return JSON.stringify(body, null, 2);
}

export type BackupFailure = "UNREADABLE" | "NOT_A_BACKUP" | "NEWER_VERSION" | "TOO_LARGE";

export type BackupRead =
  | { readonly ok: true; readonly sheets: readonly Sheet[]; readonly bilans: readonly unknown[]; readonly rejected: number }
  | { readonly ok: false; readonly reason: BackupFailure };

export function readBackup(text: string): BackupRead {
  if (text.length > MAX_BACKUP_BYTES) return { ok: false, reason: "TOO_LARGE" };
  let json: unknown;
  try {
    json = JSON.parse(text);
  } catch {
    return { ok: false, reason: "UNREADABLE" };
  }
  const envelope = envelopeSchema.safeParse(json);
  if (!envelope.success) return { ok: false, reason: "NOT_A_BACKUP" };
  if (envelope.data.schema > BACKUP_SCHEMA) return { ok: false, reason: "NEWER_VERSION" };

  const valid = <T>(entries: readonly unknown[], schema: z.ZodType<T>): T[] =>
    entries.flatMap((entry) => {
      const parsed = schema.safeParse(entry);
      return parsed.success ? [parsed.data] : [];
    });
  const sheets = valid(envelope.data.sheets, sheetSchema);
  const prices = valid(envelope.data.prices, savedPriceSchema);
  const legacy = sheetsFromLegacy({ prices, drafts: [], charges: [], percents: {} });
  const rejected = envelope.data.sheets.length - sheets.length + (envelope.data.prices.length - prices.length);
  return { ok: true, sheets: [...sheets, ...legacy], bilans: envelope.data.bilans, rejected };
}

export type ImportReport =
  | { readonly ok: true; readonly added: number; readonly skipped: number; readonly rejected: number; readonly bilansAdded: number }
  | { readonly ok: false; readonly reason: BackupFailure };

/** Ajoute les prix absents ; un prix déjà présent (même identifiant) est ignoré : importer deux fois ne duplique rien. */
export function importBackup(stores: AppStores, text: string): ImportReport {
  const read = readBackup(text);
  if (!read.ok) return read;
  const added = stores.calc.getState().mergeSheets(read.sheets);
  const skipped = read.sheets.length - added;
  const bilansAdded = stores.bilans.getState().merge(read.bilans);
  return { ok: true, added, skipped, rejected: read.rejected, bilansAdded };
}
