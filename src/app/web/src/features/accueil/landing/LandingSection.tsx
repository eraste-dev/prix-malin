import { useId, type ReactNode } from "react";
import { cn } from "@/lib/utils";

interface LandingSectionProps {
  /** Titre (h2) ; il nomme aussi la région pour les lecteurs d'écran. */
  readonly title: string;
  readonly intro?: string;
  readonly children: ReactNode;
  readonly className?: string;
}

/** Cadre commun des sections de la landing : un titre léger, une phrase, puis le contenu. */
export function LandingSection({ title, intro, children, className }: LandingSectionProps) {
  const headingId = useId();
  return (
    <section aria-labelledby={headingId} className={cn("grid gap-8 lg:gap-12", className)}>
      <div data-scroll-reveal className="grid max-w-2xl gap-3">
        <h2 id={headingId} className="text-3xl leading-tight font-light lg:text-4xl">
          {title}
        </h2>
        {intro !== undefined && <p className="text-lg text-muted-foreground">{intro}</p>}
      </div>
      {children}
    </section>
  );
}
