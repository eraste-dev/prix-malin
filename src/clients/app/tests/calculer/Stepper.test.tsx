import { describe, expect, it } from "vitest";
import { computeStepStatuses, describeSteps } from "@/features/calculer/lib/steps";

/** Logique des étapes de Calculer : une étape se débloque quand la précédente est faite. */
describe("computeStepStatuses (logique de déblocage)", () => {
  it("au départ : le type est en cours, les chiffres disponibles, le reste verrouillé", () => {
    expect(computeStepStatuses({ hasCost: false, hasResult: false })).toEqual({
      type: "current",
      numbers: "available",
      result: "locked",
      adjust: "locked",
    });
  });

  it("dès le coût saisi, le type est fait et les chiffres sont en cours", () => {
    expect(computeStepStatuses({ hasCost: true, hasResult: false })).toEqual({
      type: "done",
      numbers: "current",
      result: "locked",
      adjust: "locked",
    });
  });

  it("avec un prix : tout est fait sauf Ajuster, qui est en cours", () => {
    expect(computeStepStatuses({ hasCost: true, hasResult: true })).toEqual({
      type: "done",
      numbers: "done",
      result: "done",
      adjust: "current",
    });
  });

  it("une seule étape est en cours à la fois", () => {
    for (const hasCost of [false, true]) {
      for (const hasResult of hasCost ? [false, true] : [false]) {
        const current = Object.values(computeStepStatuses({ hasCost, hasResult })).filter((s) => s === "current");
        expect(current).toHaveLength(1);
      }
    }
  });
});

describe("describeSteps (résumés des info-bulles)", () => {
  const base = {
    activityLabel: "Je fabrique",
    cost: null,
    fixed: null,
    volume: null,
    price: null,
    marginPct: 25,
    feePct: 1,
  } as const;

  it("au départ : activité par défaut, 0 valeur renseignée, suite indisponible", () => {
    const text = describeSteps(base);
    expect(text.type).toContain("Je fabrique");
    expect(text.type).toMatch(/par défaut/i);
    expect(text.numbers).toMatch(/0 sur 3/);
    expect(text.result).toMatch(/disponible/i);
    expect(text.adjust).toMatch(/disponible/i);
  });

  it("n'emploie pas de formules « fait » / « à faire »", () => {
    const states = [base, { ...base, cost: 210 }, { ...base, cost: 210, fixed: 1, volume: 1, price: 450 }];
    for (const state of states) {
      for (const sentence of Object.values(describeSteps(state))) {
        expect(sentence).not.toMatch(/\b(fait|à faire)\b/i);
      }
    }
  });

  it("compte les nombres remplis", () => {
    expect(describeSteps({ ...base, cost: 210 }).numbers).toMatch(/1 sur 3/);
    expect(describeSteps({ ...base, cost: 210, fixed: 220000 }).numbers).toMatch(/2 sur 3/);
  });

  it("avec un prix : résume l'activité, les nombres, le prix, la marge et les frais", () => {
    const text = describeSteps({ ...base, cost: 210, fixed: 220000, volume: 2000, price: 450 });
    expect(text.type).toContain("Je fabrique");
    expect(text.type).not.toMatch(/par défaut/i);
    expect(text.numbers).toMatch(/210/);
    expect(text.numbers).toMatch(/220\D000/);
    expect(text.result).toContain("450");
    expect(text.adjust).toContain("25 %");
    expect(text.adjust).toContain("1 %");
  });
});

