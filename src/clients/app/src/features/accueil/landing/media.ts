import type { LandingMedia } from "./MediaSlot";

/**
 * Les visuels de la landing. Pour en mettre un : déposer le fichier dans `public/landing/` et le déclarer ici,
 * par exemple `{ kind: "image", src: "/landing/hero.webp", alt: "Une vendeuse de bissap derrière son étal" }`
 * ou `{ kind: "video", src: "/landing/hero.mp4", poster: "/landing/hero.jpg", label: "Un marché d'Abidjan" }`.
 * Tant qu'un emplacement est `undefined`, une illustration le remplace.
 *
 * Médias optimisés (originaux dans docs/legacy/medias-sources/) : photos en WebP ≤ 40 Ko, vidéo ≈ 300 Ko (MP4 + WebM, 24 i/s,
 * sans son) et affiche WebP. Même méthode pour un nouveau média : WebP qualité ~70, vidéo CRF 31 (H.264) / 40 (VP9).
 * Conseils : WebP ou AVIF pour les photos (≤ 200 Ko), MP4 H.264 muet de moins de 3 Mo pour la vidéo.
 * Le hero est un fond pleine largeur, recadré au centre (`object-cover`) : tournez en 16:9, sujet au centre ou à droite,
 * la moitié gauche calme (le texte s'y pose). « Sur le terrain » est en 4:3 sur mobile et remplit la hauteur de sa colonne en `lg`.
 */
export const LANDING_MEDIA: {
  readonly hero: LandingMedia | undefined;
  readonly field: LandingMedia | undefined;
} = {
  hero: {
    kind: "video",
    src: "/assets/videos/hero.mp4",
    webm: "/assets/videos/hero.webm",
    poster: "/assets/images/hero-poster.webp",
    label: "Une commerçante au téléphone, des documents en main",
  },
  field: {
    kind: "image",
    src: "/assets/images/marche-vetements.webp",
    alt: "Trois femmes choisissent des vêtements devant un étal de marché",
  },
};
