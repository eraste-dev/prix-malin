import { useGSAP } from "@gsap/react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useRef } from "react";
import { cn } from "@/lib/utils";
import { PARALLAX, motionAllowed } from "@/shared/lib/motion";

gsap.registerPlugin(useGSAP);

/** Étiquettes de prix flottantes : la signature du produit (étiquette à œillet), à trois profondeurs. */
const TAGS = [
  { price: "450 F", className: "top-[12%] left-[46%]", depth: 0.5 },
  { price: "1 200 F", className: "top-[58%] left-[4%]", depth: 1 },
  { price: "75 F", className: "top-[70%] right-[6%]", depth: 1.6 },
] as const;

const RINGS = [
  { className: "-top-1/3 -right-24 size-[34rem]", depth: 0.3 },
  { className: "-bottom-1/2 -left-32 size-[40rem]", depth: 0.7 },
] as const;

/**
 * Le décor de l'appel final : des cercles pointillés et des étiquettes de prix qui défilent à des vitesses différentes
 * quand on descend (parallaxe), les étiquettes flottant doucement en plus. Décoratif (masqué aux lecteurs d'écran) ;
 * immobile sous « réduire les animations ».
 */
export function ParallaxBackdrop({ trigger }: { readonly trigger: React.RefObject<HTMLElement | null> }) {
  const ref = useRef<HTMLDivElement>(null);

  useGSAP(
    () => {
      if (!motionAllowed() || ref.current === null || trigger.current === null) return;
      gsap.registerPlugin(ScrollTrigger); // ici et non à l'import : le plugin lit `matchMedia`, absent hors navigateur
      gsap.utils.toArray<HTMLElement>("[data-depth]").forEach((layer) => {
        const depth = Number(layer.dataset["depth"] ?? 1);
        gsap.fromTo(
          layer,
          { yPercent: PARALLAX.travelPct * depth },
          {
            yPercent: -PARALLAX.travelPct * depth,
            ease: "none",
            scrollTrigger: { trigger: trigger.current, start: "top bottom", end: "bottom top", scrub: PARALLAX.scrub },
          },
        );
      });
      gsap.to("[data-float]", {
        y: PARALLAX.floatPx,
        rotation: 2,
        duration: PARALLAX.floatSeconds,
        ease: "sine.inOut",
        yoyo: true,
        repeat: 1,
        stagger: { each: PARALLAX.floatStagger, from: "start" },
      });
    },
    { scope: ref },
  );

  return (
    <div ref={ref} aria-hidden="true" className="pointer-events-none absolute inset-0 overflow-hidden">
      {RINGS.map((ring) => (
        <div key={ring.className} data-depth={ring.depth} className={cn("absolute", ring.className)}>
          <span className="absolute inset-0 rounded-full border border-dashed border-hero-foreground/15" />
          <span className="absolute inset-[18%] rounded-full border border-dashed border-hero-foreground/10" />
        </div>
      ))}
      {TAGS.map((tag) => (
        <div key={tag.price} data-depth={tag.depth} className={cn("absolute", tag.className)}>
          <span
            data-float
            className="relative block rounded-2xl border border-hero-foreground/20 bg-hero/70 py-2 pr-5 pl-9 text-lg font-light text-hero-foreground/70 tabular-nums"
          >
            <span className="absolute top-1/2 left-3.5 size-2 -translate-y-1/2 rounded-full bg-hero-foreground/30" />
            {tag.price}
          </span>
        </div>
      ))}
    </div>
  );
}
