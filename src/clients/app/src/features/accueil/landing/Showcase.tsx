import { useGSAP } from "@gsap/react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { Smartphone, UserX, WifiOff } from "lucide-react";
import type { ReactNode } from "react";
import { useId, useRef } from "react";
import { cn } from "@/lib/utils";
import { Container } from "@/shared/layout/Container";
import { SHOWCASE, motionAllowed } from "@/shared/lib/motion";

gsap.registerPlugin(useGSAP);

const RING = "absolute rounded-full border border-dashed border-hero-foreground/15";

/**
 * Le décor commun : une orbite carrée qui tourne lentement, avec ses pastilles posées sur le cercle extérieur (chacune
 * se contre-tourne pour rester droite) et deux cercles intérieurs en pointillés qui tournent dans l'autre sens.
 */
function Orbit({ chips }: { readonly chips: ReactNode }) {
  return (
    <div data-orbit-wrap className="absolute inset-0 grid place-items-center">
      <div data-orbit className="relative aspect-square h-[88%]">
        <span className={cn(RING, "inset-0")} />
        <span data-ring className={cn(RING, "inset-[16%]")} />
        <span data-ring className={cn(RING, "inset-[32%]")} />
        {chips}
      </div>
    </div>
  );
}

type ChipSpot = "top" | "right" | "bottom" | "left";

const SPOTS: Readonly<Record<ChipSpot, string>> = {
  top: "inset-x-0 top-0 -translate-y-1/2 justify-center",
  bottom: "inset-x-0 bottom-0 translate-y-1/2 justify-center",
  left: "inset-y-0 left-0 -translate-x-1/2 items-center",
  right: "inset-y-0 right-0 translate-x-1/2 items-center",
};

/** Pastille posée sur l'orbite, au milieu d'un côté du carré. */
function Chip({ spot, children }: { readonly spot: ChipSpot; readonly children: ReactNode }) {
  return (
    <span className={cn("absolute flex", SPOTS[spot])}>
      <span data-chip>
        <span
          data-chip-inner
          className="block rounded-full border border-hero-foreground/20 bg-hero px-4 py-1.5 text-base whitespace-nowrap text-hero-foreground/80"
        >
          {children}
        </span>
      </span>
    </span>
  );
}

/** Le prix tel que l'app le montre : l'objet clair au centre de chaque visuel. */
function PriceCard({ badge }: { readonly badge: ReactNode }) {
  return (
    <div className="relative grid w-4/5 max-w-64 gap-3 rounded-2xl bg-hero-foreground p-5 text-hero shadow-xl">
      <p className="text-base font-medium">{badge}</p>
      <p className="text-base">Bissap, 1 litre</p>
      <div className="flex items-baseline justify-between border-t border-hero/15 pt-3">
        <span className="text-base">Prix conseillé</span>
        <span className="text-3xl font-light whitespace-nowrap tabular-nums">450 F</span>
      </div>
    </div>
  );
}

function Panel({ chips, children }: { readonly chips: ReactNode; readonly children: ReactNode }) {
  return (
    <div
      aria-hidden="true"
      className="relative grid aspect-[4/3] place-items-center overflow-hidden rounded-3xl bg-hero-foreground/5 ring-1 ring-hero-foreground/10 lg:aspect-auto lg:h-80"
    >
      <Orbit chips={chips} />
      {children}
    </div>
  );
}

interface ShowcaseCard {
  readonly title: string;
  readonly text: string;
  readonly visual: ReactNode;
}

/** Uniquement des faits vérifiables sur l'app (ADR-0001, ADR-0003) : aucun chiffre d'audience. */
const CARDS: readonly ShowcaseCard[] = [
  {
    title: "Fonctionne sans internet",
    text: "Calculez au marché, même sans réseau.",
    visual: (
      <Panel
        chips={
          <Chip spot="top">
            <WifiOff className="mr-2 inline size-4" aria-hidden="true" />
            Sans réseau
          </Chip>
        }
      >
        <PriceCard badge="Calculé sur ce téléphone" />
      </Panel>
    ),
  },
  {
    title: "Aucun compte à créer",
    text: "Vous ouvrez, vous calculez.",
    visual: (
      <Panel
        chips={
          <>
            <Chip spot="top">Ouvrir</Chip>
            <Chip spot="bottom">Calculer</Chip>
          </>
        }
      >
        <span className="relative grid size-20 place-items-center rounded-full bg-hero-foreground text-hero">
          <UserX className="size-9" strokeWidth={1.5} aria-hidden="true" />
        </span>
      </Panel>
    ),
  },
  {
    title: "Vos prix restent chez vous",
    text: "Rien n'est envoyé : tout reste sur votre téléphone.",
    visual: (
      <Panel
        chips={
          <>
            <Chip spot="top">Prix</Chip>
            <Chip spot="right">Coûts</Chip>
            <Chip spot="left">Marge</Chip>
          </>
        }
      >
        <span className="relative grid size-20 place-items-center rounded-2xl bg-hero-foreground text-hero">
          <Smartphone className="size-9" strokeWidth={1.5} aria-hidden="true" />
        </span>
      </Panel>
    ),
  },
];

/**
 * Le bloc qui suit le hero : un titre sur deux lignes, puis trois cartes à visuel sombre (la deuxième plus large sur
 * grand écran), chacune avec son titre et une phrase dessous. Même scène sombre que le hero, sans rupture.
 * Mouvement : entrée au défilement (cartes, orbites, pastilles), puis les orbites tournent quelques secondes.
 */
export function Showcase() {
  const headingId = useId();
  const ref = useRef<HTMLElement>(null);

  useGSAP(
    () => {
      if (!motionAllowed() || ref.current === null) return;
      gsap.registerPlugin(ScrollTrigger); // ici et non à l'import : le plugin lit `matchMedia`, absent hors navigateur
      const timeline = gsap.timeline({ scrollTrigger: { trigger: ref.current, start: SHOWCASE.startAt, once: true } });
      timeline
        .from("[data-card]", { y: SHOWCASE.cardPx, opacity: 0, duration: SHOWCASE.cardDuration, stagger: SHOWCASE.cardStagger, ease: "power2.out", clearProps: "transform,opacity" })
        .from("[data-orbit-wrap]", { scale: SHOWCASE.ringsFrom, duration: SHOWCASE.ringsDuration, stagger: SHOWCASE.cardStagger, ease: "power2.out", clearProps: "transform" }, "<")
        .from("[data-chip]", { scale: 0.6, opacity: 0, duration: SHOWCASE.chipDuration, stagger: SHOWCASE.chipStagger, ease: "back.out(2)", clearProps: "transform,opacity" }, "<0.3");

      // Les orbites tournent un moment puis s'arrêtent (WCAG 2.2.2) ; les pastilles se contre-tournent pour rester droites.
      const turn = { duration: SHOWCASE.orbitSeconds, ease: "power1.inOut" };
      gsap.to("[data-orbit]", { rotation: SHOWCASE.orbitDeg, ...turn });
      gsap.to("[data-chip-inner]", { rotation: -SHOWCASE.orbitDeg, ...turn });
      gsap.to("[data-ring]", { rotation: -SHOWCASE.orbitDeg, ...turn });
    },
    { scope: ref },
  );

  return (
    <section ref={ref} aria-labelledby={headingId} className="bg-hero py-16 text-hero-foreground lg:py-24">
      <Container className="grid gap-12 lg:gap-16">
        <h2 data-scroll-reveal id={headingId} className="max-w-3xl text-4xl leading-[1.08] font-light text-balance lg:text-6xl">
          Pensé pour le marché.
          <br />
          Prêt même sans réseau.
        </h2>
        <ul className="grid gap-10 lg:grid-cols-[1fr_1.4fr_1fr] lg:gap-6">
          {CARDS.map(({ title, text, visual }) => (
            <li key={title} data-card className="grid content-start gap-5">
              {visual}
              <div className="grid gap-1">
                <h3 className="text-xl font-medium">{title}</h3>
                <p className="text-hero-foreground/70">{text}</p>
              </div>
            </li>
          ))}
        </ul>
      </Container>
    </section>
  );
}
