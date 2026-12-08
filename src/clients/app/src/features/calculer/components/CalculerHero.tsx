import { useCalc, useStores } from "@/data/storeContext";
import { formatToday } from "@/shared/lib/dateLabel";
import { BEAT } from "@/shared/lib/motion";
import { Reveal } from "@/shared/layout/Reveal";
import { SheetTitle } from "./SheetTitle";

/** Bandeau d'ouverture de Calculer : plus court que celui de l'Accueil, la barre du haut transparente dessus. */
export function CalculerHero() {
  const stores = useStores();
  const name = useCalc((state) => state.sheets.find((item) => item.id === state.sheetId)?.nom ?? "");
  return (
    // `z-[25]` : passe devant le rail des étapes (fixe) et sous la barre du haut.
    <header className="relative isolate z-[25] flex min-h-72 items-end overflow-hidden bg-hero pb-8 text-hero-foreground lg:min-h-[22rem] lg:pb-10">
      <img src="/assets/images/hero-poster.webp" alt="" className="absolute inset-0 -z-10 size-full -scale-x-100 object-cover" />
      <div aria-hidden="true" className="absolute inset-0 -z-10 bg-gradient-to-r from-hero/95 via-hero/70 to-hero/20" />


      <div className="mx-auto grid w-full max-w-[2000px] gap-2 px-5 md:px-8 lg:px-12">
        <Reveal as="p" beat={BEAT.top} data-testid="today" className="text-base text-hero-foreground/80 first-letter:uppercase">
          {formatToday(new Date())}
        </Reveal>
        <h1 className="sr-only">{name.trim() || "Calculer un prix"}</h1>
        <Reveal as="div" beat={BEAT.title}>
          <SheetTitle value={name} onChange={(nom) => stores.calc.getState().renameSheet(nom)} />
        </Reveal>
        <Reveal as="p" beat={BEAT.field1} className="max-w-xl text-lg text-hero-foreground/90">
          Trois nombres suffisent. Vos chiffres restent sur votre téléphone.
        </Reveal>
      </div>
    </header>
  );
}
