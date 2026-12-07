import { useMemo } from "react";
import { useNavigate } from "react-router";
import { findActivity } from "@/core/activity";
import { chargesTotalOf, directTotalOf } from "@/core/model";
import { useCalc, usePrices, useStores } from "@/data/storeContext";
import type { SavedPrice } from "@/data/stores/index";
import { PriceCarousel } from "@/features/accueil/components/PriceCarousel";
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
import { Reveal } from "@/shared/layout/Reveal";

const LAST_PRICES_COUNT = 3;

/**
 * Accueil (E01) : une landing qui sert aussi de point d'entrée de l'app. Mener à un calcul en un appui, retrouver son
 * travail (« Reprendre », derniers prix), puis expliquer le produit à qui le découvre (DESIGN.md « Accueil = landing »).
 */
export function AccueilPage() {
  const stores = useStores();
  const navigate = useNavigate();
  const calcul = useCalc((state) => state.calcul);
  const prices = usePrices((state) => state.prices);
  const latest = prices.slice(0, LAST_PRICES_COUNT);
  const tips = useMemo(() => tipsFrom(new Date()), []);

  const filled = [directTotalOf(calcul), chargesTotalOf(calcul), calcul.volume].filter((value) => value !== null).length;
  const started = filled > 0 || calcul.nom.trim() !== "";

  function startNew(testOwnPrice: boolean): void {
    const draft = stores.calc.getState();
    draft.reset();
    if (testOwnPrice) draft.setModeResultat("monPrix");
    void navigate("/calculer");
  }

  function openPrice(price: SavedPrice): void {
    stores.calc.getState().load(price.calcul, price.id);
  }

  return (
    <>
      <Hero
        lastPrice={latest[0]?.prixConseille ?? null}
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
            <PriceCarousel prices={latest} onOpen={openPrice} />
          </LandingSection>
        )}

        <HowItWorks />
        <ResultPreview />
        <Benefits />
        <FieldSection />

        <Reveal as="section" aria-label="Le conseil du moment" beat={4} className="rounded-3xl bg-card p-8">
          <TipCarousel tips={tips} />
        </Reveal>

        <Faq />
      </Container>
      <FinalCta onStart={() => startNew(false)} />
    </>
  );
}
