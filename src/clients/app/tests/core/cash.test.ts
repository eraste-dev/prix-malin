import { describe, expect, test } from "vitest";
import { EMPTY_CASH, estimateCash } from "@/core/cash";

describe("RG-24 — argent en caisse", () => {
  test("retire la hausse des créances et du stock, ajoute l'usure", () => {
    const input = { owedStart: 0, owedEnd: 150_000, stockStart: 40_000, stockEnd: 30_000, wear: 5_000 };

    expect(estimateCash(200_000, input).cash).toBe(65_000);
  });

  test("ignore un couple début / fin incomplet", () => {
    expect(estimateCash(200_000, { ...EMPTY_CASH, owedEnd: 150_000 }).cash).toBe(200_000);
  });
});
