import { useGSAP } from "@gsap/react";
import gsap from "gsap";
import { ArrowLeft, ArrowRight, Lightbulb, Pause, Play } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { Link } from "react-router";
import type { Tip } from "@/shared/content/comprendre";
import { TIP, motionAllowed } from "@/shared/lib/motion";
import { SCENE_CLEAR } from "@/shared/lib/useScene";

gsap.registerPlugin(useGSAP);

interface TipCarouselProps {
  readonly tips: readonly Tip[];
}

const FOCUS_RING = "outline-offset-4 focus-visible:outline-3 focus-visible:outline-ring";
const ROUND_BUTTON = `grid size-11 cursor-pointer place-items-center rounded-full bg-card transition-colors hover:bg-foreground hover:text-background ${FOCUS_RING}`;

/**
 * « Le conseil du moment » en carrousel (E01) : un conseil à la fois, qui glisse vers le suivant toutes les
 * 7 s. Le défilement s'arrête au survol, au focus et avec le bouton pause (WCAG 2.2.2), et n'existe pas sous
 * « réduire les animations » (MOV-01). Les conseils masqués restent dans le DOM (hauteur stable) mais sont
 * invisibles et hors de l'arbre d'accessibilité.
 */
export function TipCarousel({ tips }: TipCarouselProps) {
  const [index, setIndex] = useState(0);
  const [userPaused, setUserPaused] = useState(false);
  const [hovered, setHovered] = useState(false);
  const [focused, setFocused] = useState(false);
  const canMove = motionAllowed();
  const running = canMove && !userPaused && !hovered && !focused && tips.length > 1;

  const slidesRef = useRef<HTMLDivElement>(null);
  const rootRef = useRef<HTMLDivElement>(null);
  const previous = useRef(0);
  const step = (delta: number): void => setIndex((current) => (current + delta + tips.length) % tips.length);

  // Le prochain conseil arrive de la droite (ou de la gauche si l'on revient en arrière).
  useGSAP(
    () => {
      const from = previous.current;
      previous.current = index;
      const root = slidesRef.current;
      if (from === index || !canMove || root === null) return;
      const incoming = root.querySelector(`[data-slide="${index}"]`);
      if (incoming === null) return;
      gsap.from(incoming, {
        x: index > from ? TIP.slidePx : -TIP.slidePx,
        opacity: 0,
        duration: TIP.duration,
        ease: "power3.out",
        clearProps: SCENE_CLEAR,
      });
    },
    { scope: slidesRef, dependencies: [index] },
  );

  // Le segment du conseil affiché se remplit pendant le temps de lecture ; arrêté, il reste plein.
  useGSAP(
    () => {
      if (!running) return;
      gsap.from(`[data-progress="${index}"]`, {
        scaleX: 0,
        transformOrigin: "left center",
        duration: TIP.intervalMs / 1000,
        ease: "none",
        clearProps: "transform",
      });
    },
    { scope: rootRef, dependencies: [running, index], revertOnUpdate: true },
  );

  // Minuteur remis à zéro à chaque changement : un choix manuel laisse un temps de lecture complet.
  useEffect(() => {
    if (!running) return undefined;
    const timer = window.setTimeout(() => {
      setIndex((current) => (current + 1) % tips.length);
    }, TIP.intervalMs);
    return () => window.clearTimeout(timer);
  }, [running, index, tips.length]);

  return (
    <div
      ref={rootRef}
      role="group"
      aria-label="Conseils"
      aria-roledescription="carrousel"
      className="grid gap-8"
      onPointerEnter={() => setHovered(true)}
      onPointerLeave={() => setHovered(false)}
      onFocus={() => setFocused(true)}
      onBlur={() => setFocused(false)}
    >
      <p className="flex items-center gap-3 font-medium">
        <span className="grid size-11 place-items-center rounded-full bg-primary text-primary-foreground">
          <Lightbulb className="size-5" aria-hidden="true" />
        </span>
        Le conseil du moment
      </p>

      <div ref={slidesRef} className="grid overflow-hidden">
        {tips.map((tip, position) => {
          const active = position === index;
          return (
            <div
              key={tip.slug}
              data-slide={position}
              aria-hidden={!active}
              className={`col-start-1 row-start-1 grid content-between gap-6 ${active ? "" : "invisible"}`}
            >
              <p className="max-w-3xl text-2xl leading-snug font-light text-balance lg:text-4xl">{tip.text}</p>
              <Link
                to={`/comprendre/${tip.slug}`}
                tabIndex={active ? 0 : -1}
                className={`inline-flex h-12 w-fit items-center gap-2 rounded-full bg-foreground px-6 font-medium text-background ${FOCUS_RING}`}
              >
                En savoir plus
                <ArrowRight className="size-5" aria-hidden="true" />
              </Link>
            </div>
          );
        })}
      </div>

      <div className="flex flex-wrap items-center justify-between gap-4">
        <div className="flex">
          {tips.map((tip, position) => (
            <button
              key={tip.slug}
              type="button"
              aria-label={`Conseil ${position + 1} sur ${tips.length}`}
              aria-current={position === index}
              onClick={() => setIndex(position)}
              className={`grid h-11 w-11 cursor-pointer place-items-center rounded-full ${FOCUS_RING}`}
            >
              <span aria-hidden="true" className="h-1.5 w-8 overflow-hidden rounded-full bg-foreground/15">
                {position === index && <span data-progress={position} className="block h-full bg-primary" />}
              </span>
            </button>
          ))}
        </div>
        {tips.length > 1 && (
          <div className="flex gap-2">
            {canMove && (
              <button
                type="button"
                aria-label={userPaused ? "Reprendre le défilement" : "Mettre en pause le défilement"}
                onClick={() => setUserPaused((paused) => !paused)}
                className={ROUND_BUTTON}
              >
                {userPaused ? <Play className="size-5" aria-hidden="true" /> : <Pause className="size-5" aria-hidden="true" />}
              </button>
            )}
            <button type="button" aria-label="Conseil précédent" onClick={() => step(-1)} className={ROUND_BUTTON}>
              <ArrowLeft className="size-5" aria-hidden="true" />
            </button>
            <button type="button" aria-label="Conseil suivant" onClick={() => step(1)} className={ROUND_BUTTON}>
              <ArrowRight className="size-5" aria-hidden="true" />
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
