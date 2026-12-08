import type { LucideIcon } from "lucide-react";
import type { ComponentProps } from "react";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

type CtaButtonProps = Omit<ComponentProps<typeof Button>, "size"> & {
  /** L'icône, posée dans une pastille à droite du libellé. */
  readonly icon: LucideIcon;
};

/**
 * Le bouton d'appel à l'action : le `Button` shadcn, plus une icône dans une pastille et un cadre qui s'écarte et
 * apparaît au survol et au focus clavier (couleur du texte du bouton). Le mouvement n'existe pas sous
 * « réduire les animations » (`motion-safe`), mais le cadre reste visible au focus.
 */
export function CtaButton({ icon: Icon, className, children, ...props }: CtaButtonProps) {
  return (
    <Button
      {...props}
      className={cn(
        "group/cta relative h-14 gap-4 rounded-full pr-2.5 pl-7 text-lg",
        "before:pointer-events-none before:absolute before:-inset-1 before:rounded-full before:border-2 before:border-current before:opacity-0",
        "motion-safe:before:transition-all motion-safe:before:duration-300",
        "hover:before:-inset-2 hover:before:opacity-40 focus-visible:before:-inset-2 focus-visible:before:opacity-60",
        className,
      )}
    >
      {children}
      <span className="grid size-9 place-items-center rounded-full bg-current/15">
        <Icon className="size-5 motion-safe:transition-transform motion-safe:duration-300 motion-safe:group-hover/cta:translate-x-0.5 motion-safe:group-hover/cta:-rotate-12" aria-hidden="true" />
      </span>
    </Button>
  );
}
