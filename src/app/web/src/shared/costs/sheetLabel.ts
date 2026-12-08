import type { Sheet } from "@/core/sheet";

/** Le nom d'une feuille, ou celui de son premier produit nommé. */
export function sheetLabel(sheet: Sheet): string {
  return sheet.nom.trim() || sheet.produits.find((product) => product.nom.trim() !== "")?.nom.trim() || "Feuille sans nom";
}

/** Une feuille où rien n'a été saisi n'a rien à montrer. */
export function isStarted(sheet: Sheet): boolean {
  return (
    sheet.nom.trim() !== "" ||
    sheet.charges.length > 0 ||
    sheet.produits.some((p) => p.nom.trim() !== "" || p.volume !== null || p.coutDirect.lignes.length > 0 || p.coutDirect.total !== null)
  );
}
