import { assertNoOverflow, expect, fillBissap, runScenario } from "./harness.mjs";

/** Lot C : matières premières de « Je fabrique » (RG-28). Sac de sucre 25 000 F pour 400 bouteilles = 62,5 F. */
await runScenario("lot-c", async (page, viewport, capture) => {
  await fillBissap(page);
  await page.getByTestId("price").waitFor();
  await page.getByRole("button", { name: /matières premières/i }).click();
  await page.getByRole("button", { name: /ajouter une matière/i }).click();
  await page.getByLabel(/nom de la matière 1/i).fill("Sucre");
  await page.getByLabel(/prix d'achat de la matière 1/i).fill("25000");
  await page.getByRole("button", { name: "sac" }).click();
  await page.getByLabel(/unités produites avec cet achat \(matière 1\)/i).fill("400");
  await page.waitForFunction(() => document.querySelector('[data-testid="price"]')?.textContent?.includes("525"));
  expect((await page.getByTestId("materials-per-unit").innerText()).includes("62,5"), "matières 62,5 F par unité");
  await capture("1-matiere-sucre");
  await assertNoOverflow(page, `lot C ${viewport.name}`);

  await page.getByRole("radio", { name: /achat-revente/i }).click();
  expect((await page.getByRole("button", { name: /matières premières/i }).count()) === 0, "matières masquées hors « Je fabrique »");
  await page.getByRole("radio", { name: /je fabrique/i }).click();
  await page.reload();
  await page.getByTestId("materials-per-unit").waitFor();
  expect((await page.getByTestId("materials-per-unit").innerText()).includes("62,5"), "matière conservée après rechargement");
});
