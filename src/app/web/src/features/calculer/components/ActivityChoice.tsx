import { useGSAP } from "@gsap/react";
import gsap from "gsap";
import { Check, ChefHat, ShoppingBag, Wrench, type LucideIcon } from "lucide-react";
import { useRef } from "react";
import { ToggleGroup, ToggleGroupItem } from "@/components/ui/toggle-group";
import { ACTIVITIES, type ActivityId } from "@/core/activity";
import { CALC, motionAllowed } from "@/shared/lib/motion";

const ICONS: Readonly<Record<ActivityId, LucideIcon>> = {
  resale: ShoppingBag,
  making: ChefHat,
  service: Wrench,
};

interface ActivityChoiceProps {
  readonly value: ActivityId;
  readonly onChange: (id: ActivityId) => void;
}

/** Q1 « Que vendez-vous ? » : trois choix en rangée (icône, nom, exemple), empilés sur mobile (docs/15 E02). */
export function ActivityChoice({ value, onChange }: ActivityChoiceProps) {
  const ref = useRef<HTMLDivElement>(null);
  const mounted = useRef(false);

  // La tuile choisie fait un petit rebond (GSAP) ; pas au premier affichage, ni sous « réduire les animations ».
  useGSAP(
    () => {
      if (!mounted.current) {
        mounted.current = true;
        return;
      }
      const selected = ref.current?.querySelector('[data-state="on"]');
      if (!motionAllowed() || selected === null || selected === undefined) return;
      gsap.fromTo(
        selected,
        { scale: CALC.popFrom },
        { scale: 1, duration: CALC.popDuration, ease: "back.out(2)", clearProps: "transform" },
      );
    },
    { dependencies: [value], scope: ref },
  );

  function handleChange(next: string): void {
    // Radix renvoie "" quand on reclique l'option active : on garde le choix.
    const match = ACTIVITIES.find((activity) => activity.id === next);
    if (match !== undefined) onChange(match.id);
  }

  return (
    <div ref={ref}>
    <ToggleGroup
      type="single"
      aria-label="Que vendez-vous ?"
      value={value}
      onValueChange={handleChange}
      variant="outline"
      spacing={2}
      className="grid w-full grid-cols-1 items-stretch gap-3 md:grid-cols-3"
    >
      {ACTIVITIES.map((activity) => {
        const Icon = ICONS[activity.id];
        return (
          <ToggleGroupItem
            key={activity.id}
            value={activity.id}
            className="group/activity h-full min-h-20 w-full min-w-0 justify-start gap-3 rounded-2xl border-2 bg-card p-3 text-left whitespace-normal data-[state=on]:border-primary data-[state=on]:bg-primary/5 data-[state=on]:text-foreground"
          >
            <span className="grid size-11 shrink-0 place-items-center rounded-xl bg-muted group-data-[state=on]/activity:bg-primary group-data-[state=on]/activity:text-primary-foreground">
              <Icon className="size-5" aria-hidden="true" />
            </span>
            <span className="grid min-w-0 flex-1 gap-0.5">
              <span className="text-base font-semibold break-words hyphens-auto">{activity.label}</span>
              <span className="text-base leading-snug font-normal text-muted-foreground">{activity.example}</span>
            </span>
            <span aria-hidden="true" className="grid size-5 shrink-0 place-items-center self-start rounded-full border border-border group-data-[state=on]/activity:border-primary group-data-[state=on]/activity:bg-primary group-data-[state=on]/activity:text-primary-foreground">
              <Check className="size-3 opacity-0 group-data-[state=on]/activity:opacity-100" />
            </span>
          </ToggleGroupItem>
        );
      })}
    </ToggleGroup>
    </div>
  );
}
