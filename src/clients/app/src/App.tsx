import { HashRouter, Navigate, Outlet, Route, Routes, useLocation } from "react-router";
import { Toaster } from "sonner";
import { cn } from "@/lib/utils";
import { AppNav } from "@/app/AppNav";
import { SiteFooter } from "@/app/footer/SiteFooter";
import { IntegrityBanners } from "@/app/IntegrityBanners";
import { MonthlyReminder } from "@/app/MonthlyReminder";
import { Shortcuts } from "@/app/Shortcuts";
import { RouteEffects } from "@/app/RouteEffects";
import { PwaStatus } from "@/app/PwaStatus";
import { AppErrorBoundary } from "@/app/AppErrorBoundary";
import { AccueilPage } from "@/features/accueil/AccueilPage";
import { CalculerPage } from "@/features/calculer/CalculerPage";
import { ComprendrePage } from "@/features/comprendre/ComprendrePage";
import { ExamplePage } from "@/features/calculer/example/ExamplePage";
import { MesPrixPage } from "@/features/mes-prix/MesPrixPage";
import { OnboardingPage } from "@/features/onboarding/OnboardingPage";
import { ComparerPage } from "@/features/comparer/ComparerPage";
import { ReglagesPage } from "@/features/reglages/ReglagesPage";
import type { StorageAdapter } from "@/data/storage";
import { StoreProvider } from "@/data/storeContext";
import { Container } from "@/shared/layout/Container";
import { ThemeProvider, useThemeContext } from "@/shared/theme/themeContext";

/** Cadre commun des pages : colonne de contenu et barre de navigation flottante. */
function Layout() {
  const { effective } = useThemeContext();
  const { pathname } = useLocation();
  // Calculer prend tout l'écran (DESIGN.md « Calculer en pleine largeur ») ; l'Accueil est pleine largeur (DESIGN.md Layout).
  const isHome = pathname === "/";
  // Pages qui ouvrent sur un hero de bord à bord : elles posent leurs propres marges.
  const fullBleed = isHome || pathname === "/calculer";
  // Écrans de tâche (Calculer, exemple guidé) : pas de pied de page, le rail fixe et le résultat collant l'ignorent.
  const hasFooter = !pathname.startsWith("/calculer") && !pathname.startsWith("/exemple");
  return (
    <>
      {/* Lien d'évitement : un bouton, car une ancre « #contenu » changerait l'adresse du routeur (ADR-0014). */}
      <button
        type="button"
        onClick={() => document.getElementById("contenu")?.focus()}
        className="sr-only focus:not-sr-only focus:fixed focus:top-3 focus:left-3 focus:z-50 focus:rounded-full focus:bg-foreground focus:px-5 focus:py-3 focus:text-background"
      >
        Aller au contenu
      </button>
      <main
        id="contenu"
        tabIndex={-1}
        className={cn(
          "outline-none",
          fullBleed
            ? "grid grid-cols-[minmax(0,1fr)] content-start"
            : "mx-auto grid grid-cols-[minmax(0,1fr)] gap-12 px-5 pt-6 lg:pt-24",
            hasFooter ? (isHome ? "pb-0" : "pb-12") : !fullBleed && "pb-32 lg:pb-16",
          !fullBleed && (pathname === "/prix" ? "w-full max-w-xl md:max-w-3xl lg:max-w-[1200px]" : "max-w-xl md:max-w-2xl lg:max-w-3xl"),
        )}
      >
        {fullBleed ? (
          // Pleine largeur : le hero déborde du conteneur ; les avertissements gardent le conteneur du site.
          <Container className="pt-6 empty:hidden lg:pt-24">
            <IntegrityBanners />
            <MonthlyReminder />
          </Container>
        ) : (
          <>
            <IntegrityBanners />
            <MonthlyReminder />
          </>
        )}
        <Outlet />
      </main>
      {hasFooter && <SiteFooter continuesLanding={isHome} />}
      <AppNav />
      <RouteEffects />
      <Shortcuts />
      <PwaStatus />
      {/* Messages d'état discrets (« Annuler »), 16 px comme le reste (NFR-07). */}
      <Toaster position="top-center" theme={effective} toastOptions={{ style: { fontSize: "1rem" } }} />
    </>
  );
}

function AppRoutes() {
  return (
    <Routes>
      <Route path="bienvenue" element={<OnboardingPage />} />
      <Route element={<Layout />}>
        <Route index element={<AccueilPage />} />
        <Route path="calculer" element={<CalculerPage hero />} />
        <Route path="exemple" element={<ExamplePage />} />
        <Route path="prix" element={<MesPrixPage />} />
        <Route path="activite" element={<Navigate to="/prix" replace />} />
        <Route path="comprendre" element={<ComprendrePage />} />
        <Route path="comprendre/:slug" element={<ComprendrePage />} />
        <Route path="reglages" element={<ReglagesPage />} />
        <Route path="comparer" element={<ComparerPage />} />
      </Route>
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
}

interface AppProps {
  /** Le stockage des données ; par défaut `localStorage` (les tests passent un stockage en mémoire). */
  readonly storage?: StorageAdapter | undefined;
}

export function App({ storage }: AppProps) {
  return (
    <StoreProvider storage={storage}>
      <ThemeProvider>
        <HashRouter>
          <AppErrorBoundary>
            <AppRoutes />
          </AppErrorBoundary>
        </HashRouter>
      </ThemeProvider>
    </StoreProvider>
  );
}
