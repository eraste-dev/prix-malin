import type gsap from "gsap";

/*
 * Mouvement de l'app (ADR-0011 : GSAP). Une seule source de vérité pour tous les temps et les préférences.
 *
 * Chorégraphie d'entrée (docs/16 §3) :
 * - Un « temps fort » (beat) est une étape de la cascade : 40 ms d'écart, 6 au plus (0 à 5).
 * - Dans un même temps fort, chaque élément a son propre décalage (sub) de 20 ms, sur 3 au plus.
 *   Chaque élément s'anime donc séparément, mais l'ensemble se lit comme un seul geste.
 * - Retard maximal : 5 × 40 + 2 × 20 = 240 ms (la durée « base »), la cascade ne traîne jamais.
 */

export const STAGGER_MS = 40;
export const MAX_STAGGER = 5;
export const SUB_STAGGER_MS = 20;
export const MAX_SUB = 2;

/** Temps forts de l'écran Calculer, de haut en bas. */
export const BEAT = {
  top: 0,
  title: 1,
  field1: 2,
  field2: 3,
  field3: 4,
  footer: 5,
} as const;

/** Temps forts de la révélation du résultat (jouée une fois, à l'apparition de la carte). */
export const RESULT_BEAT = {
  caption: 1,
  price: 2,
  firstRow: 3,
  secondRow: 4,
  /** Demi-cercle de composition, puis « Pourquoi ce prix ? » (rang 1 de ce temps fort). */
  composition: 5,
} as const;

/** Retard d'entrée d'un élément, en ms : temps fort × 40 + rang × 20, plafonné à 240 ms. */
export function revealDelayMs(beat: number, sub = 0): number {
  return Math.min(beat, MAX_STAGGER) * STAGGER_MS + Math.min(sub, MAX_SUB) * SUB_STAGGER_MS;
}

export type RevealVariant = "rise" | "fade" | "emphasis";

/**
 * Entrées : `rise` (fondu + montée) pour les éléments ; `fade` (fondu seul) pour les surfaces, afin de ne pas
 * doubler le mouvement de leur contenu ; `emphasis` (fondu + léger zoom, plus lent) pour la carte résultat.
 */
export const REVEAL: Readonly<
  Record<RevealVariant, { readonly from: gsap.TweenVars; readonly duration: number; readonly ease: string }>
> = {
  rise: { from: { opacity: 0, y: 16 }, duration: 0.3, ease: "power2.out" },
  fade: { from: { opacity: 0 }, duration: 0.3, ease: "power2.out" },
  emphasis: { from: { opacity: 0, scale: 0.95 }, duration: 0.5, ease: "power3.out" },
};

/** Après une entrée, on retire les styles posés par GSAP : l'état final vit dans le DOM, pas dans l'animation. */
export const REVEAL_CLEAR_PROPS = "opacity,transform";

/** Demi-cercle de composition : arcs dessinés l'un après l'autre, puis glissants quand les valeurs changent (s). */
export const ARC = { drawDuration: 0.7, stagger: 0.12, slideDuration: 0.5 } as const;

/** Rond du stepper qui apparaît ; trait qui se remplit ; bascule d'icône ; ouverture d'un bloc repliable (s). */
export const STEP = { popDuration: 0.3, lineDuration: 0.5 } as const;
export const SWAP = { duration: 0.3, fromRotation: -90 } as const;
export const DISCLOSURE = { openDuration: 0.3, chevronDuration: 0.2 } as const;

/**
 * Onboarding illustré (DESIGN.md « Scènes »), en secondes sauf mention : chaque scène a sa chorégraphie, ces
 * valeurs en sont la seule source. Titre mot à mot, glissement de scène, tirets de progression.
 */
export const ONBOARD = {
  sceneSlidePx: 48,
  sceneDuration: 0.45,
  textDelay: 0.15,
  wordStagger: 0.04,
  wordDuration: 0.4,
  messageDelay: 0.5,
  dashDuration: 0.3,
  awningDuration: 0.45,
  bottleStagger: 0.08,
  bottleDuration: 0.4,
  tagStartAngle: 28,
  tagTapAngle: 18,
  tagSwingDuration: 1.4,
  priceCountDelay: 0.5,
  priceCountDuration: 0.9,
  rowStagger: 0.14,
  rowDuration: 0.4,
  checkDuration: 0.3,
  checkStagger: 0.18,
  shackleLift: 14,
  shackleDuration: 0.5,
  slashDuration: 0.4,
} as const;

/** Accueil (DESIGN.md « Accueil »), en secondes : segments de « Reprendre », cartes du carrousel. */
export const HOME = {
  segmentDuration: 0.15,
  segmentStagger: 0.15,
  cardSlidePx: 40,
  cardDuration: 0.4,
  cardStagger: 0.08,
} as const;

/** Titre du hero : chaque ligne monte depuis un masque (durées en s). */
export const HERO_TITLE = { lineDuration: 0.9, lineStagger: 0.14, baseDelay: 0.1 } as const;

/**
 * Bloc « Pensé pour le marché », déclenché une fois quand le haut du bloc atteint 80 % de l'écran : les cartes montent, les cercles s'élargissent, les
 * pastilles apparaissent (durées en s).
 */
export const SHOWCASE = {
  startAt: "top 80%",
  cardPx: 32,
  cardDuration: 0.6,
  cardStagger: 0.12,
  chipDuration: 0.4,
  chipStagger: 0.08,
  ringsFrom: 0.85,
  ringsDuration: 0.9,
  orbitSeconds: 4.5,
  orbitDeg: 40,
} as const;

/**
 * Entrée au défilement de l'accueil (DESIGN.md « Accueil »), durées en s : un élément entre une fois quand son haut
 * atteint 85 % de l'écran ; ceux qui y arrivent ensemble se suivent.
 */
export const SCROLL_REVEAL = { startAt: "top 85%", risePx: 40, duration: 0.6, stagger: 0.1 } as const;

/** Fond quadrillé de la FAQ, en secondes : chaque carreau s'allume puis s'éteint, décalé des autres. */
export const GRID_BACKDROP = { fadeSeconds: 1.2, stagger: 0.3 } as const;

/** Carrousel de conseils de l'accueil : un conseil toutes les 7 s, glissement de 32 px (durées en s). */
export const TIP = { intervalMs: 7000, slidePx: 32, duration: 0.4 } as const;

/** Mes prix, en secondes : les étiquettes s'accrochent une à une (6 rangs au plus, comme la cascade). */
export const LIST = { dropPx: 24, tiltDeg: 3, duration: 0.5, stagger: 0.07, maxRank: 5 } as const;

/** Retard d'entrée de la n-ième étiquette : plafonné, pour qu'une longue liste n'attende jamais. */
export function listDelay(index: number): number {
  return Math.min(index, LIST.maxRank) * LIST.stagger;
}

/** Comprendre, en secondes : le chemin du prix se trace segment par segment, les étapes apparaissent l'une après l'autre. */
export const GUIDE = { lineDuration: 0.4, stepStagger: 0.12, stepDuration: 0.3, cardSlidePx: 24 } as const;

/** Réglages, en secondes : les sections montent une à une ; la carte de thème choisie fait un petit rebond. */
export const SETTINGS = { risePx: 20, duration: 0.4, stagger: 0.07, popFrom: 0.92, popDuration: 0.35 } as const;

/** Mon activité, en secondes : les barres de répartition se remplissent une à une (4 rangs au plus), puis glissent. */
export const SHARE = { duration: 0.5, stagger: 0.12, maxRank: 3 } as const;

/** Calculer, en secondes : l'étiquette du prix se balance et rebondit quand le prix change ; la tuile choisie rebondit. */
export const CALC = { bumpFrom: 1.06, bumpDuration: 0.35, popFrom: 0.94, popDuration: 0.3, tagStartAngle: 6, tagSwingDuration: 1 } as const;

const REDUCE_QUERY = "(prefers-reduced-motion: reduce)";

/**
 * Le mouvement est-il autorisé (MOV-01) ? Non si l'utilisateur a demandé de réduire les animations, ni si le
 * navigateur ne sait pas le dire : dans le doute, rien ne bouge et tout reste visible.
 */
export function motionAllowed(): boolean {
  if (typeof window === "undefined" || typeof window.matchMedia !== "function") return false;
  return !window.matchMedia(REDUCE_QUERY).matches;
}

/**
 * Exemple vivant de l’accueil (« Un prix, et pourquoi »), en secondes : un faux curseur remplit trois champs puis la
 * carte résultat s’éclaire, avant l’exemple suivant.
 */
export const LIVE_EXAMPLE = {
  moveSeconds: 0.7,
  typeSecondsPerChar: 0.12,
  revealSeconds: 0.5,
  holdSeconds: 4,
  dimmedOpacity: 0.25,
} as const;

/** Fond de l'appel final : parallaxe liée au défilement (`scrub`, en s de rattrapage) et flottement lent des étiquettes. */
export const PARALLAX = { scrub: 0.6, floatSeconds: 1.6, floatStagger: 0.4, floatPx: 12, travelPct: 28 } as const;

/** Avatar 3D de l'accueil (« Un prix, et pourquoi »), en radians et secondes : orientation vers le pointeur, lissage. */
export const AVATAR = {
  yawMaxRad: 0.6,
  pitchMaxRad: 0.22,
  followPerSecond: 5,
  pointerRangePx: 420,
  fadeSeconds: 0.25,
  bubbleSeconds: 2.6,
} as const;
