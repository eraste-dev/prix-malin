import { z } from "zod";
import { calculSchema, chargeLineSchema } from "@/core/model";
import { sheetsFromLegacy, type Sheet } from "@/core/sheet";
import { STORAGE_KEYS, type StorageAdapter } from "@/data/storage";

/* Les données d'avant les feuilles (ADR-0019) : lues et validées entrée par entrée, jamais effacées ici. */

export const LEGACY_KEYS = [STORAGE_KEYS.draft, STORAGE_KEYS.prices, STORAGE_KEYS.activity] as const;

const priceSchema = z.object({ id: z.string().min(1).max(64), nom: z.string().max(80), calcul: calculSchema });
const draftSchema = z.object({ calcul: calculSchema, linkedPriceId: z.string().nullable() });

function stateOf(adapter: StorageAdapter, key: string): Record<string, unknown> {
  try {
    const parsed: unknown = JSON.parse(adapter.getItem(key) ?? "null");
    const state = (parsed as { state?: unknown } | null)?.state;
    return typeof state === "object" && state !== null ? (state as Record<string, unknown>) : {};
  } catch {
    return {};
  }
}

function listOf<T>(raw: unknown, schema: z.ZodType<T>): T[] {
  return (Array.isArray(raw) ? raw : []).flatMap((entry) => {
    const parsed = schema.safeParse(entry);
    return parsed.success ? [parsed.data] : [];
  });
}

export function readLegacySheets(adapter: StorageAdapter): readonly Sheet[] {
  const draft = stateOf(adapter, STORAGE_KEYS.draft);
  const activity = stateOf(adapter, STORAGE_KEYS.activity);
  const percents = z.record(z.string(), z.number().min(0).max(100)).safeParse(activity.percents);
  return sheetsFromLegacy({
    prices: listOf(stateOf(adapter, STORAGE_KEYS.prices).prices, priceSchema),
    // Le tout premier format n'avait qu'un brouillon, sans liste.
    drafts: listOf(draft.drafts ?? [draft], draftSchema),
    charges: listOf(activity.charges, chargeLineSchema),
    percents: percents.success ? percents.data : {},
  });
}
