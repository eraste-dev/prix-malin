import { z } from "zod";
import { MAX_BILANS, type Bilan } from "@/data/stores/bilans";
import { savedPriceSchema, type AppStores, type SavedPrice } from "@/data/stores/index";

/*
 * Sauvegarde et import (EXG-44). Le fichier ne contient que les prix : lisible, versionné, sans donnée personnelle.
 * L'import valide tout (NFR-09) et ne remplace jamais ce qui existe déjà.
 */

export const BACKUP_APP = "prix-malin";
export const BACKUP_SCHEMA = 1;
/** Un fichier plus gros n'est pas une sauvegarde de cette app : on ne le lit pas (protège le téléphone). */
export const MAX_BACKUP_BYTES = 5 * 1024 * 1024;
/** Plus de prix qu'aucun commerçant n'en gardera ; borne aussi la place prise dans le stockage. */
export const MAX_BACKUP_PRICES = 1000;

const envelopeSchema = z.object({
  app: z.literal(BACKUP_APP),
  schema: z.number().int(),
  exportedAt: z.string().max(40),
  prices: z.array(z.unknown()).max(MAX_BACKUP_PRICES),
  // Absent des sauvegardes d'avant le lot G4 : le schéma reste 1, le champ est facultatif.
  bilans: z.array(z.unknown()).max(MAX_BILANS).default([]),
});

export function backupFileName(now: Date = new Date()): string {
  return `prix-malin-${now.toISOString().slice(0, 10)}.json`;
}

export function buildBackup(prices: readonly SavedPrice[], now: Date = new Date(), bilans: readonly Bilan[] = []): string {
  const body = { app: BACKUP_APP, schema: BACKUP_SCHEMA, exportedAt: now.toISOString(), prices, ...(bilans.length > 0 ? { bilans } : {}) };
  return JSON.stringify(body, null, 2);
}

export type BackupFailure = "UNREADABLE" | "NOT_A_BACKUP" | "NEWER_VERSION" | "TOO_LARGE";

export type BackupRead =
  | { readonly ok: true; readonly prices: readonly SavedPrice[]; readonly bilans: readonly unknown[]; readonly rejected: number }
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

  const prices = envelope.data.prices.flatMap((entry) => {
    const parsed = savedPriceSchema.safeParse(entry);
    return parsed.success ? [parsed.data] : [];
  });
  return { ok: true, prices, bilans: envelope.data.bilans, rejected: envelope.data.prices.length - prices.length };
}

export type ImportReport =
  | { readonly ok: true; readonly added: number; readonly skipped: number; readonly rejected: number; readonly bilansAdded: number }
  | { readonly ok: false; readonly reason: BackupFailure };

/** Ajoute les prix absents ; un prix déjà présent (même identifiant) est ignoré : importer deux fois ne duplique rien. */
export function importBackup(stores: AppStores, text: string): ImportReport {
  const read = readBackup(text);
  if (!read.ok) return read;
  const { added, skipped } = stores.prices.getState().merge(read.prices);
  const bilansAdded = stores.bilans.getState().merge(read.bilans);
  return { ok: true, added, skipped, rejected: read.rejected, bilansAdded };
}
