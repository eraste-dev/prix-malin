import { useGSAP } from "@gsap/react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import type { RefObject } from "react";
import { SCROLL_REVEAL, motionAllowed } from "@/shared/lib/motion";

gsap.registerPlugin(useGSAP);

/**
 * Fait entrer au défilement chaque élément `[data-scroll-reveal]` contenu dans `scope`, une seule fois.
 * L'opacité seule masque : l'élément reste focalisable et lu par les lecteurs d'écran.
 */
export function useScrollReveal(scope: RefObject<HTMLElement | null>): void {
  useGSAP(
    (_context, contextSafe) => {
      if (!motionAllowed() || scope.current === null || contextSafe === undefined) return;
      gsap.registerPlugin(ScrollTrigger); // ici et non à l'import : le plugin lit `matchMedia`, absent hors navigateur
      const targets = gsap.utils.toArray<HTMLElement>("[data-scroll-reveal]");
      if (targets.length === 0) return;
      // `transition: none` : les cartes qui se soulèvent au survol ont une transition CSS qui freinerait GSAP.
      gsap.set(targets, { opacity: 0, y: SCROLL_REVEAL.risePx, transition: "none" });
      const enter = contextSafe((batch: Element[]) => {
        gsap.to(batch, {
          opacity: 1,
          y: 0,
          duration: SCROLL_REVEAL.duration,
          stagger: SCROLL_REVEAL.stagger,
          ease: "power2.out",
          clearProps: "opacity,transform,transition",
        });
      });
      ScrollTrigger.batch(targets, { start: SCROLL_REVEAL.startAt, once: true, onEnter: enter });
    },
    { scope },
  );
}
