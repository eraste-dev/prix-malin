import { ToggleGroup, ToggleGroupItem } from "@/components/ui/toggle-group";

export interface SegmentOption<T extends string> {
  readonly value: T;
  readonly label: string;
}

interface SegmentedProps<T extends string> {
  /** Nom accessible du groupe (lu par les lecteurs d'écran). */
  readonly label: string;
  readonly value: T;
  readonly options: readonly SegmentOption<T>[];
  readonly onChange: (value: T) => void;
}

/**
 * Contrôle segmenté : choix exclusif de 2 à 3 libellés courts (Total/Détail, HT/TTC…), docs/ui-ux.
 * Radix : rôle radiogroup, flèches du clavier.
 */
export function Segmented<T extends string>({ label, value, options, onChange }: SegmentedProps<T>) {
  function handleChange(next: string): void {
    // Radix renvoie "" quand on reclique l'option active : on garde le choix.
    const match = options.find((option) => option.value === next);
    if (match !== undefined) onChange(match.value);
  }

  return (
    <ToggleGroup
      type="single"
      aria-label={label}
      value={value}
      onValueChange={handleChange}
      spacing={1}
      className="h-12 w-fit rounded-xl border border-input bg-card p-[3px] shadow-xs"
    >
      {options.map((option) => (
        <ToggleGroupItem
          key={option.value}
          value={option.value}
          className="relative h-10 min-w-16 rounded-lg px-4 text-base after:absolute after:inset-x-0 after:-inset-y-1 data-[state=on]:bg-primary data-[state=on]:text-primary-foreground"
        >
          {option.label}
        </ToggleGroupItem>
      ))}
    </ToggleGroup>
  );
}
