import { Pencil } from "lucide-react";
import { Input } from "@/components/ui/input";

interface SheetTitleProps {
  readonly value: string;
  readonly onChange: (value: string) => void;
}

/** Le nom de la feuille s'écrit dans le titre de la page, comme dans un document : pas de cadre, pas de bouton. */
export function SheetTitle({ value, onChange }: SheetTitleProps) {
  return (
    <label className="group flex items-center gap-3 border-b-2 border-transparent transition-colors hover:border-hero-foreground/40 focus-within:border-hero-foreground">
      <span className="sr-only">Nom de la feuille</span>
      <Input
        type="text"
        autoComplete="off"
        spellCheck={false}
        maxLength={80}
        placeholder="Nommez votre feuille"
        value={value}
        onChange={(event) => onChange(event.target.value)}
        onKeyDown={(event) => {
          if (event.key === "Enter" || event.key === "Escape") event.currentTarget.blur();
        }}
        className="h-auto min-w-0 rounded-none border-0 bg-transparent px-0 py-1 text-4xl leading-tight font-light text-hero-foreground shadow-none placeholder:text-hero-foreground/60 focus-visible:ring-0 md:text-4xl lg:text-6xl dark:bg-transparent"
      />
      <Pencil className="size-6 shrink-0 text-hero-foreground/70 group-focus-within:invisible" aria-hidden="true" />
    </label>
  );
}
