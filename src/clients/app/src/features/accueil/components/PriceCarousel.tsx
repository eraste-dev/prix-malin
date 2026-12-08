import { Link } from "react-router";
import { findActivity, type ActivityId } from "@/core/activity";
import { formatAmount } from "@/core/amount";
import { HOME } from "@/shared/lib/motion";
import { SCENE_CLEAR, useScene } from "@/shared/lib/useScene";

export interface CarouselItem {
  readonly id: string;
  readonly nom: string;
  readonly price: number;
  readonly type: ActivityId;
}

interface PriceCarouselProps {
  readonly prices: readonly CarouselItem[];
  /** Appelé quand on ouvre un prix (affiche son produit avant la navigation). */
  readonly onOpen: (price: CarouselItem) => void;
}

/** Derniers prix en carrousel horizontal : la carte suivante dépasse, elles arrivent de la droite une à une. */
export function PriceCarousel({ prices, onOpen }: PriceCarouselProps) {
  const ref = useScene<HTMLUListElement>((_root, part, timeline) => {
    timeline.from(part("card"), {
      x: HOME.cardSlidePx,
      opacity: 0,
      duration: HOME.cardDuration,
      stagger: HOME.cardStagger,
      ease: "power3.out",
      clearProps: SCENE_CLEAR,
    });
  });

  return (
    <ul
      ref={ref}
      aria-label="Derniers prix"
      className="-mx-5 flex list-none snap-x snap-mandatory gap-3 overflow-x-auto p-0 px-5 pb-2"
    >
      {prices.map((price) => (
        <li key={price.id} data-part="card" className="w-56 shrink-0 snap-start">
          <Link
            to="/calculer"
            onClick={() => onOpen(price)}
            className="grid h-full content-between gap-4 rounded-3xl bg-card p-5 outline-offset-4 focus-visible:outline-3 focus-visible:outline-ring"
          >
            <span className="truncate text-lg">{price.nom === "" ? "Sans nom" : price.nom}</span>{" "}
            <span className="text-4xl font-light tabular-nums">{formatAmount(price.price)} F</span>{" "}
            <span className="text-base text-muted-foreground">{findActivity(price.type).label}</span>
          </Link>
        </li>
      ))}
    </ul>
  );
}
