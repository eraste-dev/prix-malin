import { useGSAP } from "@gsap/react";
import gsap from "gsap";
import { useId, useRef } from "react";
import { cn } from "@/lib/utils";
import { GRID_BACKDROP, motionAllowed } from "@/shared/lib/motion";

gsap.registerPlugin(useGSAP);

const CELL = 48;

/** Carreaux qui se teintent (colonne, ligne) : choisis à la main pour rester épars. */
const LIT_CELLS = [[1, 1], [6, 0], [4, 3], [0, 5], [7, 4], [2, 7], [5, 8]] as const;

/** Quadrillage décoratif dont quelques carreaux s'allument à tour de rôle ; immobile sous « réduire les animations ». */
export function GridBackdrop({ className }: { readonly className?: string }) {
  const ref = useRef<SVGSVGElement>(null);
  const patternId = useId();

  useGSAP(
    () => {
      if (!motionAllowed() || ref.current === null) return;
      gsap.to("[data-cell]", {
        opacity: 1,
        duration: GRID_BACKDROP.fadeSeconds,
        ease: "sine.inOut",
        stagger: { each: GRID_BACKDROP.stagger, from: "random", repeat: -1, yoyo: true, repeatDelay: GRID_BACKDROP.pauseSeconds },
      });
    },
    { scope: ref },
  );

  return (
    <svg
      ref={ref}
      aria-hidden="true"
      className={cn(
        "pointer-events-none [mask-image:radial-gradient(closest-side,black_35%,transparent)]",
        className,
      )}
    >
      <defs>
        <pattern id={patternId} width={CELL} height={CELL} patternUnits="userSpaceOnUse">
          <path d={`M ${CELL} 0 H 0 V ${CELL}`} fill="none" className="stroke-border" />
        </pattern>
      </defs>
      <rect width="100%" height="100%" fill={`url(#${patternId})`} />
      {LIT_CELLS.map(([column, row]) => (
        <rect
          key={`${column}-${row}`}
          data-cell
          x={column * CELL + 1}
          y={row * CELL + 1}
          width={CELL - 1}
          height={CELL - 1}
          opacity={0}
          className="fill-primary/8"
        />
      ))}
    </svg>
  );
}
