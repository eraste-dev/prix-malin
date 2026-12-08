import { beforeEach, describe, expect, it } from "vitest";
import { MAX_BILANS, currentMonth, planOf, varianceOf } from "@/data/stores/bilans";
import { buildBackup, importBackup, readBackup } from "@/features/reglages/lib/backup";
import { memoryStorage } from "@/data/storage";
import { createAppStores, wipeAll } from "@/data/stores/index";
import { bissap } from "../helpers";

const reel = { volume: 1500, priceExclVat: 400, unitCost: 230, fixedCosts: 230000 };

function setup() {
  const storage = memoryStorage();
  const stores = createAppStores(storage);
  const id = stores.prices.getState().save(bissap(), { prixConseille: 450, coutDeRevient: 320 }, "Bissap");
  const price = stores.prices.getState().prices.find((p) => p.id === id)!;
  return { storage, stores, price };
}

describe("Bilan du mois (RG-22)", () => {
  beforeEach(() => localStorage.clear());

  it("le prévu d'un prix vient de son calcul", () => {
    const { price } = setup();
    const plan = planOf(price)!;
    expect(plan.volume).toBe(2000);
    expect(plan.fixedCosts).toBe(220000);
    expect(plan.unitCost).toBe(210);
  });

  it("pas de prévu sans ventes par mois", () => {
    const { stores } = setup();
    const id = stores.prices.getState().save(bissap({ volume: null }), { prixConseille: 450, coutDeRevient: 320 }, "Sans ventes");
    expect(planOf(stores.prices.getState().prices.find((p) => p.id === id)!)).toBeNull();
  });

  it("enregistre un bilan et remplace le même mois du même prix", () => {
    const { stores, price } = setup();
    stores.bilans.getState().record(price, "2026-11", reel);
    stores.bilans.getState().record(price, "2026-11", { ...reel, volume: 1000 });
    stores.bilans.getState().record(price, "2026-12", reel);
    expect(stores.bilans.getState().bilans.map((b) => [b.mois, b.reel.volume])).toEqual([["2026-11", 1000], ["2026-12", 1500]]);
  });

  it("refuse un mois mal formé ou un montant négatif", () => {
    const { stores, price } = setup();
    expect(stores.bilans.getState().record(price, "novembre", reel)).toBeNull();
    expect(stores.bilans.getState().record(price, "2026-11", { ...reel, volume: -1 })).toBeNull();
  });

  it("les quatre causes expliquent l'écart", () => {
    const { stores, price } = setup();
    const bilan = stores.bilans.getState().record(price, "2026-11", reel)!;
    const v = varianceOf(bilan)!;
    expect(v.volumeEffect + v.priceEffect + v.costEffect + v.fixedEffect).toBeCloseTo(v.gap, 6);
  });

  it("se relit après rechargement et écarte une entrée abîmée", () => {
    const { storage, stores, price } = setup();
    stores.bilans.getState().record(price, "2026-11", reel);
    const raw = JSON.parse(storage.getItem("pm:bilans")!);
    raw.state.bilans.push({ id: "x", mois: "oups" });
    storage.setItem("pm:bilans", JSON.stringify(raw));
    expect(createAppStores(storage).bilans.getState().bilans).toHaveLength(1);
  });

  it("ignore un stockage qui n'a pas la bonne forme", () => {
    const storage = memoryStorage({ "pm:bilans": JSON.stringify({ state: { bilans: "non" }, version: 1 }) });
    expect(createAppStores(storage).bilans.getState().bilans).toEqual([]);
  });

  it("borne le nombre de bilans gardés", () => {
    const { stores, price } = setup();
    for (let i = 0; i < MAX_BILANS + 5; i += 1) {
      stores.bilans.getState().record(price, `${2000 + Math.floor(i / 12)}-${String((i % 12) + 1).padStart(2, "0")}`, reel);
    }
    expect(stores.bilans.getState().bilans).toHaveLength(MAX_BILANS);
  });

  it("supprime un bilan, et « tout effacer » les vide", () => {
    const { stores, price } = setup();
    const bilan = stores.bilans.getState().record(price, "2026-11", reel)!;
    stores.bilans.getState().remove(bilan.id);
    expect(stores.bilans.getState().bilans).toEqual([]);
    stores.bilans.getState().record(price, "2026-11", reel);
    wipeAll(stores);
    expect(stores.bilans.getState().bilans).toEqual([]);
  });

  it("le mois en cours s'écrit AAAA-MM", () => {
    expect(currentMonth(new Date(2026, 0, 5))).toBe("2026-01");
  });
});

describe("Sauvegarde avec bilans", () => {
  it("exporte et réimporte les bilans, sans doublon", () => {
    const { stores, price } = setup();
    stores.bilans.getState().record(price, "2026-11", reel);
    const text = buildBackup(stores.prices.getState().prices, new Date(), stores.bilans.getState().bilans);
    const target = createAppStores(memoryStorage());
    expect(importBackup(target, text)).toMatchObject({ ok: true, bilansAdded: 1 });
    expect(importBackup(target, text)).toMatchObject({ ok: true, bilansAdded: 0 });
  });

  it("une sauvegarde d'avant les bilans reste lisible", () => {
    const text = JSON.stringify({ app: "prix-malin", schema: 1, exportedAt: "2026-01-01", prices: [] });
    expect(readBackup(text)).toMatchObject({ ok: true, bilans: [] });
  });

  it("n'écrit pas de champ bilans quand il n'y en a aucun", () => {
    expect(JSON.parse(buildBackup([]))).not.toHaveProperty("bilans");
  });
});
