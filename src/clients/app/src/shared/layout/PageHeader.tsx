import type { ReactNode } from "react";
import { formatToday } from "@/shared/lib/dateLabel";
import { BEAT } from "@/shared/lib/motion";
import { Reveal } from "./Reveal";

interface PageHeaderProps {
  /** Le titre de la page (h1). */
  readonly children: ReactNode;
}

/** En-tête commun : date discrète, gros titre léger (docs/ui-ux). */
export function PageHeader({ children }: PageHeaderProps) {
  return (
    <header className="flex items-start justify-between gap-4">
      <div className="grid gap-1">
        <Reveal
          as="p"
          beat={BEAT.top}
          data-testid="today"
          className="text-base text-muted-foreground first-letter:uppercase"
        >
          {formatToday(new Date())}
        </Reveal>
        <Reveal as="h1" beat={BEAT.title} className="text-4xl leading-tight font-light">
          {children}
        </Reveal>
      </div>
    </header>
  );
}
