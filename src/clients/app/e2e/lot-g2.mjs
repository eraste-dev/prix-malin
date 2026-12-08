import { assertNoOverflow, expect, fillBissap, runScenario } from "./harness.mjs";

/** Lot G2 : niveaux de lecture (Q-38) et TVA par défaut dans Réglages (Q-34). */
await runScenario("lot-g2", async (page, viewport, capture) => {
  await fillBissap(page);
  await page.getByTestId("price").waitFor();
  expect((await page.getByRole("button", { name: /piloter mon prix/i }).count()) === 0, "niveau 1 : pas de pilotage");
  await capture("1-niveau-1");

  await page.getByRole("button", { name: /plus d'outils/i }).click();
  await page.getByRole("button", { name: /piloter mon prix/i }).waitFor();
  await capture("2-niveau-2-via-lien");

  await page.goto(`${page.url().split("#")[0]}#/reglages`);
  await page.getByRole("radio", { name: /mon pilotage/i }).click();
  expect((await page.getByTestId("level-help").innerText()).includes("prévu"), "aide du niveau 3");
  const vat = page.getByLabel(/taux de tva par défaut/i);
  await vat.fill("10");
  await capture("3-reglages");
  await assertNoOverflow(page, `lot G2 ${viewport.name}`);

  await page.goto(`${page.url().split("#")[0]}#/calculer`);
  await page.getByRole("switch", { name: /tva/i }).click();
  expect((await page.getByLabel(/taux de tva$/i).inputValue()) === "10", "TVA par défaut 10 % appliquée");
});
