import { assertNoOverflow, expect, fillBissap, runScenario, withLevel } from "./harness.mjs";

/** Lot G1 : piloter son prix (pertes RG-13, remise RG-16, coût cible RG-17, « et si ? » RG-18, seuil RG-19). Bissap de docs/03. */
await runScenario("lot-g1", async (page, viewport, capture) => {
  await fillBissap(page);
  await page.getByTestId("price").waitFor();
  await page.getByRole("button", { name: /piloter mon prix/i }).click();
  const text = (id) => page.getByTestId(id).innerText();

  const seuil = await text("threshold-detail");
  expect(/935/.test(seuil) && /15 jours/.test(seuil) && /53 %/.test(seuil), `seuil détaillé : ${seuil}`);
  await capture("1-seuil");

  await page.getByRole("radiogroup", { name: /^remise$/i }).getByRole("radio", { name: "10 %" }).click();
  const remise = await text("discount-effect");
  expect(/2\D467/.test(remise) && /23 %/.test(remise), `remise : ${remise}`);

  await page.getByRole("radiogroup", { name: /hausse des achats/i }).getByRole("radio", { name: "+10 %" }).click();
  const et = await text("whatif-effect");
  expect(/251\D000/.test(et) && /209\D000/.test(et), `et si : ${et}`);

  await page.getByRole("radiogroup", { name: /part perdue/i }).getByRole("radio", { name: "10 %" }).click();
  const perte = await text("loss-effect");
  expect(/233,33/.test(perte), `pertes : ${perte}`);
  await page.waitForFunction(() => !document.querySelector('[data-testid="price"]')?.textContent?.startsWith("450"));
  await capture("2-pertes-remise-et-si");

  await assertNoOverflow(page, `lot G1 ${viewport.name}`);
}, { seed: withLevel(2) });
