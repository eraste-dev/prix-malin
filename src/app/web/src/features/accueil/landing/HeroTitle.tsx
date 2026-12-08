import { useGSAP } from "@gsap/react";
import gsap from "gsap";
import { useRef } from "react";
import { HERO_TITLE, motionAllowed } from "@/shared/lib/motion";

gsap.registerPlugin(useGSAP);

/**
 * Le titre du hero : une ligne par élément, chacune monte depuis un masque (révélation « éditoriale »).
 * Sous « réduire les animations », le texte est simplement là. Le titre reste une seule phrase pour les lecteurs d'écran.
 */
export function HeroTitle({ lines, className }: { readonly lines: readonly string[]; readonly className?: string }) {
  const ref = useRef<HTMLHeadingElement>(null);

  useGSAP(
    () => {
      if (!motionAllowed() || ref.current === null) return;
      gsap.from(ref.current.querySelectorAll("[data-line]"), {
        yPercent: 110,
        duration: HERO_TITLE.lineDuration,
        stagger: HERO_TITLE.lineStagger,
        delay: HERO_TITLE.baseDelay,
        ease: "power3.out",
        clearProps: "transform",
      });
    },
    { scope: ref },
  );

  return (
    <h1 ref={ref} className={className}>
      {lines.map((line) => (
        <span key={line} className="block overflow-hidden pb-[0.12em]">
          <span data-line className="block">
            {line}{" "}
          </span>
        </span>
      ))}
    </h1>
  );
}
