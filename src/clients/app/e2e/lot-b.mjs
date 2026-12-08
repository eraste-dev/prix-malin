import { assertNoOverflow, expect, fillBissap, runScenario } from "./harness.mjs";

/** Lot B : frais variables par vente (RG-26) et charges suggérées selon l'activité. Bissap de docs/03. */
await runScenario("lot-b", async (page, viewport, capture) => {
  await fillBissap(page);
  await page.getByTestId("price").waitFor();
  expect((await page.getByTestId("price").innerText()).includes("450"), "prix de départ 450 F");

  await page.getByRole("button", { name: /frais par vente/i }).click();
  await page.getByRole("button", { name: /ajouter un frais/i }).click();
  await page.getByLabel(/nom du frais 1/i).fill("Transport");
  await page.getByLabel(/montant du frais 1/i).fill("30");
  await page.waitForFunction(() => document.querySelector('[data-testid="price"]')?.textContent?.includes("475"));
  expect((await page.getByTestId("fees-per-sale").innerText()).includes("30"), "30 F par vente");

  await page.getByRole("button", { name: /ajouter un frais/i }).click();
  await page.getByLabel(/montant du frais 2/i).fill("40000");
  await page.getByRole("radiogroup", { name: /périodicité du frais 2/i }).getByRole("radio", { name: /par mois/i }).click();
  await page.waitForFunction(() => document.querySelector('[data-testid="fees-per-sale"]')?.textContent?.includes("50"));
  await capture("1-frais-variables");

  await page.getByRole("button", { name: /détailler mes charges/i }).click();
  for (const label of ["Internet", "Usure du matériel", "Énergie de production"]) {
    await page.getByRole("button", { name: label }).waitFor();
  }
  await capture("2-charges-suggerees");
  await assertNoOverflow(page, `lot B ${viewport.name}`);

  await page.reload();
  await page.getByTestId("fees-per-sale").waitFor();
  expect((await page.getByTestId("fees-per-sale").innerText()).includes("50"), "frais conservés après rechargement");
});
