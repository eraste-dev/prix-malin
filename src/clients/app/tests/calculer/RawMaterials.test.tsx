import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it } from "vitest";
import { App } from "@/App";

/** Matières premières de « Je fabrique » (lot C, RG-28) : prix d'achat ÷ unités produites avec cet achat. */
async function fillBissap(user: ReturnType<typeof userEvent.setup>) {
  await user.type(screen.getByLabelText(/coûts directs/i), "210");
  await user.type(screen.getByLabelText(/charges fixes du mois/i), "220000");
  await user.type(screen.getByLabelText(/ventes par mois/i), "2000");
}
const openMaterials = (user: ReturnType<typeof userEvent.setup>) =>
  user.click(screen.getByRole("button", { name: /matières premières/i }));

describe("Matières premières", () => {
  it("n'existent que pour « Je fabrique » (Q-35)", async () => {
    const user = userEvent.setup();
    render(<App />);
    expect(screen.getByRole("button", { name: /matières premières/i })).toBeInTheDocument();
    await user.click(screen.getByRole("radio", { name: /achat-revente/i }));
    expect(screen.queryByRole("button", { name: /matières premières/i })).not.toBeInTheDocument();
  });

  it("une matière : sac de sucre à 25 000 F pour 400 bouteilles = 62,5 F ; le prix passe de 450 à 525 F", async () => {
    const user = userEvent.setup();
    render(<App />);
    await fillBissap(user);
    await openMaterials(user);
    await user.click(screen.getByRole("button", { name: /ajouter une matière/i }));
    await user.type(screen.getByLabelText(/nom de la matière 1/i), "Sucre");
    await user.type(screen.getByLabelText(/prix d'achat de la matière 1/i), "25000");
    await user.type(screen.getByLabelText(/unité d'achat de la matière 1/i), "sac");
    const yieldField = screen.getByLabelText(/unités produites avec cet achat \(matière 1\)/i);
    await user.clear(yieldField);
    await user.type(yieldField, "400");

    expect(screen.getByTestId("materials-per-unit")).toHaveTextContent(/62,5 F/);
    expect(screen.getByTestId("price")).toHaveTextContent("525");
  });

  it("sans coût direct saisi, les matières suffisent à calculer un prix (250 F)", async () => {
    const user = userEvent.setup();
    render(<App />);
    await user.type(screen.getByLabelText(/charges fixes du mois/i), "220000");
    await user.type(screen.getByLabelText(/ventes par mois/i), "2000");
    await openMaterials(user);
    await user.click(screen.getByRole("button", { name: /ajouter une matière/i }));
    await user.type(screen.getByLabelText(/prix d'achat de la matière 1/i), "25000");
    const yieldField = screen.getByLabelText(/unités produites avec cet achat \(matière 1\)/i);
    await user.clear(yieldField);
    await user.type(yieldField, "400");
    expect(screen.getByTestId("price")).toHaveTextContent("250");
  });

  it("supprimer la matière retrouve 450 F", async () => {
    const user = userEvent.setup();
    render(<App />);
    await fillBissap(user);
    await openMaterials(user);
    await user.click(screen.getByRole("button", { name: /ajouter une matière/i }));
    await user.type(screen.getByLabelText(/prix d'achat de la matière 1/i), "25000");
    await user.click(screen.getByRole("button", { name: /supprimer la matière 1/i }));
    expect(screen.getByTestId("price")).toHaveTextContent("450");
  });

  it("propose des unités courantes et accepte une unité libre", async () => {
    const user = userEvent.setup();
    render(<App />);
    await openMaterials(user);
    await user.click(screen.getByRole("button", { name: /ajouter une matière/i }));
    for (const unit of ["sac", "kg", "litre", "carton", "pièce"]) {
      expect(document.querySelector(`#purchase-units option[value="${unit}"]`)).not.toBeNull();
    }
    await user.type(screen.getByLabelText(/unité d'achat de la matière 1/i), "régime");
    expect(screen.getByLabelText(/unité d'achat de la matière 1/i)).toHaveValue("régime");
  });
});
