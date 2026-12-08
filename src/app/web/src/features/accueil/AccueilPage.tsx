import { useMemo, useRef } from "react";
import { useNavigate } from "react-router";
import { findActivity } from "@/core/activity";
import { chargesTotalOf, directTotalOf } from "@/core/model";
import { computeOutcome } from "@/core/outcome";
import { productInSheet } from "@/shared/costs/sheet";
import { useCalc, useStores } from "@/data/storeContext";
import { PriceCarousel, type CarouselItem } from "@/features/accueil/components/PriceCarousel";
import { ResumeCard } from "@/features/accueil/components/ResumeCard";
import { TipCarousel } from "@/features/accueil/components/TipCarousel";
import { Benefits } from "@/features/accueil/landing/Benefits";
import { Faq } from "@/features/accueil/landing/Faq";
import { Showcase } from "@/features/accueil/landing/Showcase";
import { FieldSection } from "@/features/accueil/landing/FieldSection";
import { FinalCta } from "@/features/accueil/landing/FinalCta";
import { Hero } from "@/features/accueil/landing/Hero";
import { HowItWorks } from "@/features/accueil/landing/HowItWorks";
import { LandingSection } from "@/features/accueil/landing/LandingSection";
import { ResultPreview } from "@/features/accueil/landing/ResultPreview";
import { tipsFrom } from "@/shared/content/comprendre";
import { Container } from "@/shared/layout/Container";
import { useScrollReveal } from "@/shared/lib/useScrollReveal";

const LAST_PRICES_COUNT = 3;

/**
 * Accueil (E01) : une landing qui sert aussi de point d'entrée de l'app. Mener à un calcul en un appui, retrouver son
 * travail (« Reprendre », derniers prix), puis expliquer le produit à qui le découvre (DESIGN.md « Accueil = landing »).
 */
export function AccueilPage() {
  const stores = useStores();
  const navigate = useNavigate();
  const calcul = useCalc((state) => state.calcul);
  const sheets = useCalc((state) => state.sheets);
  const sheet = useCalc((state) => state.sheets.find((item) => item.id === state.sheetId)!);
  const latest = useMemo<readonly CarouselItem[]>(
    () =>
      sheets
        .flatMap((one) => one.produits.map((product) => ({ one, product })))
        .sort((a, b) => b.product.modifieLe.localeCompare(a.product.modifieLe))
        .flatMap(({ one, product }) => {
          const outcome = computeOutcome({ ...productInSheet(one, product), modeResultat: "conseille" });
          return "data" in outcome ? [{ id: product.id, nom: product.nom, price: outcome.data.customerPrice, type: product.type }] : [];
        })
        .slice(0, LAST_PRICES_COUNT),
    [sheets],
  );
  const tips = useMemo(() => tipsFrom(new Date()), []);

  const filled = [directTotalOf(calcul), chargesTotalOf(productInSheet(sheet, calcul)), calcul.volume].filter((value) => value !== null).length;
  const started = filled > 0 || calcul.nom.trim() !== "";

  const pageRef = useRef<HTMLDivElement>(null);
  useScrollReveal(pageRef);

  function startNew(testOwnPrice: boolean): void {
    const draft = stores.calc.getState();
    draft.addSheet();
    if (testOwnPrice) draft.setModeResultat("monPrix");
    void navigate("/calculer");
  }

  function openPrice(price: CarouselItem): void {
    stores.calc.getState().select(price.id);
  }

  return (
    <div ref={pageRef}>
      <Hero
        lastPrice={latest[0]?.price ?? null}
        onStart={startNew}
        resume={
          started ? (
            <ResumeCard
              title={calcul.nom.trim() === "" ? findActivity(calcul.type).label : calcul.nom.trim()}
              filled={filled}
            />
          ) : null
        }
      />
      <Showcase />

      <Container className="grid grid-cols-[minmax(0,1fr)] gap-16 py-16 lg:gap-24 lg:py-24">
        {latest.length > 0 && (
          <LandingSection title="Mes derniers prix">
            <div data-scroll-reveal className="min-w-0">
              <PriceCarousel prices={latest} onOpen={openPrice} />
            </div>
          </LandingSection>
        )}

        <HowItWorks />
        <ResultPreview />
        <Benefits />
        <FieldSection />

        <section data-scroll-reveal aria-label="Le conseil du moment" className="rounded-3xl bg-primary/10 p-6 lg:p-12">
          <TipCarousel tips={tips} />
        </section>

        <Faq />
      </Container>
      <FinalCta onStart={() => startNew(false)} />
    </div>
  );
}
