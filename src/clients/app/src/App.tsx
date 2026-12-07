import { HashRouter, Navigate, Outlet, Route, Routes, useLocation } from "react-router";
import { Toaster } from "sonner";
import { cn } from "@/lib/utils";
import { BottomNav } from "@/app/BottomNav";
import { IntegrityBanners } from "@/app/IntegrityBanners";
import { PwaStatus } from "@/app/PwaStatus";
import { AppErrorBoundary } from "@/app/AppErrorBoundary";
import { AccueilPage } from "@/features/accueil/AccueilPage";
import { ActivitePage } from "@/features/activite/ActivitePage";
import { CalculerPage } from "@/features/calculer/CalculerPage";
import { ComprendrePage } from "@/features/comprendre/ComprendrePage";
import { ExamplePage } from "@/features/calculer/example/ExamplePage";
import { MesPrixPage } from "@/features/mes-prix/MesPrixPage";
import { OnboardingPage } from "@/features/onboarding/OnboardingPage";
import { ReglagesPage } from "@/features/reglages/ReglagesPage";
import type { StorageAdapter } from "@/data/storage";
import { StoreProvider, useSettings } from "@/data/storeContext";
import { ThemeProvider, useThemeContext } from "@/shared/theme/themeContext";

/** Cadre commun des pages : colonne de contenu et barre de navigation flottante. */
function Layout() {
  const { effective } = useThemeContext();
  // Calculer seul va plus loin à `lg` : deux zones côte à côte (docs/16 « Étendue », RSP-02 ; DESIGN.md Layout).
  const isCalculer = useLocation().pathname.startsWith("/calculer");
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
          "mx-auto grid grid-cols-[minmax(0,1fr)] gap-12 px-5 pt-6 pb-32 outline-none lg:pt-24 lg:pb-16",
          isCalculer ? "max-w-xl md:max-w-2xl lg:max-w-[1200px]" : "max-w-xl md:max-w-2xl lg:max-w-3xl",
        )}
      >
        <IntegrityBanners />
        <Outlet />
      </main>
      <BottomNav />
      <PwaStatus />
      {/* Messages d'état discrets (« Prix enregistré »), 16 px comme le reste (NFR-07). */}
      <Toaster position="top-center" theme={effective} toastOptions={{ style: { fontSize: "1rem" } }} />
    </>
  );
}

/** Premier lancement : la présentation d'abord (docs/14) ; ensuite, l'accueil. */
function HomeGate() {
  const needsOnboarding = useSettings((state) => state.needsOnboarding());
  return needsOnboarding ? <Navigate to="/bienvenue" replace /> : <AccueilPage />;
}

function AppRoutes() {
  return (
    <Routes>
      <Route path="bienvenue" element={<OnboardingPage />} />
      <Route element={<Layout />}>
        <Route index element={<HomeGate />} />
        <Route path="calculer" element={<CalculerPage />} />
        <Route path="exemple" element={<ExamplePage />} />
        <Route path="prix" element={<MesPrixPage />} />
        <Route path="activite" element={<ActivitePage />} />
        <Route path="comprendre" element={<ComprendrePage />} />
        <Route path="comprendre/:slug" element={<ComprendrePage />} />
        <Route path="reglages" element={<ReglagesPage />} />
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
