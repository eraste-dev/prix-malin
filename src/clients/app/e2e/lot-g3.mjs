import { assertNoOverflow, expect, fillBissap, runScenario, withLevel } from "./harness.mjs";

/** Lot G3 : projection sur 12 mois (RG-21) et « qui paie mes charges ? » (RG-20). Bissap de docs/03. */
const calcul = {
  schema: 1, id: "p1", type: "making", nom: "Jus de bissap", unite: "bouteille",
  coutDirect: { mode: "total", total: 210, lignes: [] },
  chargesFixes: { mode: "total", total: 220000, lignes: [], source: "propre" },
  volume: 2000, marge: 25, frais: 1, arrondi: { actif: true, pas: 25 }, tva: { actif: false, base: "HT" },
  concurrent: null, prixActuel: null, modeResultat: "conseille", remunerationRappelVu: true,
  creeLe: "2026-12-07T10:00:00.000Z", modifieLe: "2026-12-07T10:00:00.000Z",
};
const savedPrice = { id: "p1", nom: "Jus de bissap", calcul, prixConseille: 450, coutDeRevient: 320, creeLe: calcul.creeLe, modifieLe: calcul.modifieLe };
const seed = { ...withLevel(2), "pm:prices": JSON.stringify({ state: { prices: [savedPrice] }, version: 1 }) };

await runScenario("lot-g3", async (page, viewport, capture) => {
  await fillBissap(page);
  await page.getByTestId("price").waitFor();
  await page.getByRole("button", { name: /projeter mes 12 mois/i }).click();
  const summary = () => page.getByTestId("projection-summary").innerText();
  expect(/3\D012\D000/.test(await summary()), `projection de départ : ${await summary()}`);

  const first = page.getByLabel("Ventes du mois 1", { exact: true });
  await first.fill("0");
  await page.waitForFunction(() => document.querySelector('[data-testid="projection-month-1"]')?.textContent?.includes("220"));
  expect(/le mois 2/.test(await summary()), `premier mois bénéficiaire : ${await summary()}`);
  await capture("1-projection");
  await assertNoOverflow(page, `lot G3 projection ${viewport.name}`);

  await page.goto(`${page.url().split("#")[0]}#/activite`);
  await page.getByRole("region", { name: /qui paie mes charges/i }).waitFor();
  const portfolio = await page.getByTestId("portfolio").innerText();
  expect(/471\D000/.test(portfolio) && /100 %/.test(portfolio), `portefeuille : ${portfolio}`);
  await capture("2-qui-paie");
  await assertNoOverflow(page, `lot G3 activité ${viewport.name}`);
}, { seed });
