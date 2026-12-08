import { assertNoOverflow, expect, fillBissap, runScenario } from "./harness.mjs";

/** Lot A : taux de TVA modifiable (RG-06) et marge en montant fixe (RG-25). Données : bissap de docs/03. */
await runScenario("lot-a", async (page, viewport, capture) => {
  await fillBissap(page);
  await page.getByTestId("price").waitFor();
  expect((await page.getByTestId("price").innerText()).includes("450"), "prix de départ 450 F");
  await capture("1-prix-450");

  // A2 — marge en F
  await page.getByRole("radio", { name: /en f/i }).click();
  await page.getByLabel(/montant que vous gardez/i).fill("150");
  await page.waitForFunction(() => document.querySelector('[data-testid="price"]')?.textContent?.includes("475"));
  expect((await page.getByTestId("margin-current").innerText()).includes("150"), "marge affichée 150 F");
  await capture("2-marge-150F");
  await page.getByRole("radio", { name: /en %/i }).click();
  await page.waitForFunction(() => document.querySelector('[data-testid="price"]')?.textContent?.includes("450"));

  // A1 — TVA à 10 %
  await page.getByRole("switch", { name: /tva/i }).click();
  expect((await page.getByTestId("price-other").innerText()).includes("531"), "TTC à 18 % = 531");
  await page.getByLabel(/taux de tva/i).fill("10");
  await page.waitForFunction(() => document.querySelector('[data-testid="price-other"]')?.textContent?.includes("495"));
  await capture("3-tva-10");

  await assertNoOverflow(page, `lot A ${viewport.name}`);

  // Rechargement : les réglages sont retrouvés (brouillon persistant)
  await page.reload();
  await page.getByTestId("price-other").waitFor();
  expect((await page.getByTestId("price-other").innerText()).includes("495"), "TVA 10 % conservée après rechargement");
});
