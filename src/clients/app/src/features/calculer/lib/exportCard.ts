/** Nom de fichier sûr, tiré du nom du produit. */
export function cardFileName(title: string, extension: "png" | "pdf"): string {
  const base = title
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 40);
  return `fiche-${base || "prix"}.${extension}`;
}

/** L'image de la fiche, fabriquée sur l'appareil : rien n'est envoyé. */
const PIXEL_RATIO = 3;

async function toImage(node: HTMLElement): Promise<Blob> {
  const { toBlob } = await import("html-to-image");
  const blob = await toBlob(node, { pixelRatio: PIXEL_RATIO });
  if (blob === null) throw new Error("Image vide");
  return blob;
}

async function toPdf(node: HTMLElement): Promise<Blob> {
  const { jsPDF } = await import("jspdf");
  const { toPng } = await import("html-to-image");
  const image = await toPng(node, { pixelRatio: PIXEL_RATIO });
  const { offsetWidth: width, offsetHeight: height } = node;
  const pdf = new jsPDF({ unit: "px", format: [width, height], orientation: width > height ? "landscape" : "portrait" });
  pdf.addImage(image, "PNG", 0, 0, width, height);
  return pdf.output("blob");
}

/** Partage le fichier si l'appareil le permet, sinon le télécharge. */
export async function exportCard(node: HTMLElement, title: string, kind: "png" | "pdf"): Promise<void> {
  const blob = kind === "pdf" ? await toPdf(node) : await toImage(node);
  const file = new File([blob], cardFileName(title, kind), { type: blob.type });
  if (navigator.canShare?.({ files: [file] })) {
    await navigator.share({ files: [file], title });
    return;
  }
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = file.name;
  document.body.append(link);
  link.click();
  link.remove();
  URL.revokeObjectURL(url);
}
