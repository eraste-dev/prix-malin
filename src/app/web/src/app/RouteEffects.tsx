import { useEffect, useRef } from "react";
import { useLocation, useNavigationType } from "react-router";
import { useCalc } from "@/data/storeContext";
import { findArticle } from "@/shared/content/comprendre";

const TITLES: Readonly<Record<string, string>> = {
  "/calculer": "Calculer un prix",
  "/prix": "Mes feuilles",
  "/comprendre": "Guides",
  "/reglages": "Préférences",
  "/exemple": "Exemple guidé",
  "/comparer": "Comparer",
};

function titleOf(pathname: string): string {
  const slug = pathname.startsWith("/comprendre/") ? pathname.slice("/comprendre/".length) : null;
  const title = slug === null ? TITLES[pathname] : findArticle(slug)?.title;
  return title === undefined ? "Prix Malin" : `${title} · Prix Malin`;
}

/** À chaque page : titre d'onglet, retour en haut (sauf « précédent », où le navigateur restaure) et focus au contenu. */
export function RouteEffects() {
  const { pathname } = useLocation();
  const navigationType = useNavigationType();
  const previous = useRef(pathname);
  const sheetName = useCalc((state) => state.sheets.find((item) => item.id === state.sheetId)?.nom.trim() ?? "");

  // Dans Calculer, l'onglet porte le nom de la feuille ouverte.
  useEffect(() => {
    document.title = pathname === "/calculer" && sheetName !== "" ? `${sheetName} · Prix Malin` : titleOf(pathname);
  }, [pathname, sheetName]);

  useEffect(() => {
    if (previous.current === pathname) return;
    previous.current = pathname;
    if (navigationType !== "POP") window.scrollTo(0, 0);
    document.getElementById("contenu")?.focus({ preventScroll: true });
  }, [pathname, navigationType]);

  return null;
}
