import { describe, expect, it } from "vitest";
import { whatIf } from "@/features/calculer/lib/whatIf";
import { bissap } from "../helpers";

/** « Et si ? » (RG-18) : même prix de vente, coûts et ventes qui bougent. Bissap de docs/03 : bénéfice 251 000 F par mois à 450 F. */
describe("whatIf (RG-18)", () => {
  const calcul = bissap();

  it("sans changement, avant et après sont identiques", () => {
    expect(whatIf(calcul, 450, 0, 0)).toEqual({ ok: true, before: 251000, after: 251000 });
  });

  it("achats +10 % : coût direct 231 F, bénéfice 209 000 F", () => {
    expect(whatIf(calcul, 450, 10, 0)).toEqual({ ok: true, before: 251000, after: 209000 });
  });

  it("ventes −20 % : 1 600 ventes, bénéfice 156 800 F", () => {
    expect(whatIf(calcul, 450, 0, -20)).toEqual({ ok: true, before: 251000, after: 156800 });
  });

  it("les deux ensemble : 123 200 F", () => {
    expect(whatIf(calcul, 450, 10, -20)).toEqual({ ok: true, before: 251000, after: 123200 });
  });

  it("peut devenir négatif (perte)", () => {
    const r = whatIf(calcul, 450, 0, -90);
    expect(r.ok && r.after).toBeLessThan(0);
  });

  it("ne descend jamais sous 1 vente", () => {
    expect(whatIf({ ...calcul, volume: 1 }, 450, 0, -50).ok).toBe(true);
  });

  it("refuse un calcul incomplet", () => {
    expect(whatIf({ ...calcul, volume: null }, 450, 10, 0)).toEqual({ ok: false });
  });
});
