import { BASE_URL, assertNoOverflow, expect, runScenario, withLevel } from "./harness.mjs";

/** Lot G4 : bilan du mois réel et écart prévu/réel (RG-22). Bissap de docs/03. */
const calcul = {
  schema: 1, id: "p1", type: "making", nom: "Jus de bissap", unite: "bouteille",
  coutDirect: { mode: "total", total: 210, lignes: [] },
  chargesFixes: { mode: "total", total: 220000, lignes: [], source: "propre" },
  volume: 2000, marge: 25, frais: 1, arrondi: { actif: true, pas: 25 }, tva: { actif: false, base: "HT" },
  concurrent: null, prixActuel: null, modeResultat: "conseille", remunerationRappelVu: true,
  creeLe: "2026-12-07T10:00:00.000Z", modifieLe: "2026-12-07T10:00:00.000Z",
};
const savedPrice = { id: "p1", nom: "Jus de bissap", calcul, prixConseille: 450, coutDeRevient: 320, creeLe: calcul.creeLe, modifieLe: calcul.modifieLe };
const seed = { ...withLevel(3), "pm:prices": JSON.stringify({ state: { prices: [savedPrice] }, version: 1 }) };

await runScenario("lot-g4", async (page, viewport, capture) => {
  await page.goto(`${BASE_URL}/#/activite`);
  await page.getByRole("region", { name: /bilan du mois/i }).waitFor();
  await capture("1-bilan-vide");
  await page.getByLabel(/ventes réelles/i).fill("1500");
  await page.getByLabel(/prix réellement pratiqué/i).fill("400");
  await page.getByLabel(/coût réel par unité/i).fill("230");
  await page.getByLabel(/charges réelles/i).fill("230000");
  await page.getByRole("button", { name: /enregistrer le bilan/i }).click();
  const line = page.getByTestId("bilan-line");
  await line.waitFor();
  const text = await line.innerText();
  expect(/Prévu/.test(text) && /Réel/.test(text) && /Écart/.test(text), `bilan : ${text}`);
  expect(/Ventes/.test(text) && /Prix pratiqué/.test(text) && /Coût d.achat/.test(text) && /Charges du mois/.test(text), `causes : ${text}`);
  await capture("2-bilan-ecart");
  await assertNoOverflow(page, `lot G4 ${viewport.name}`);
  await page.reload();
  await page.getByTestId("bilan-line").waitFor();
}, { seed });
