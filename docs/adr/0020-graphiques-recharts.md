# ADR-0020 — Graphiques avec shadcn `chart` (Recharts)

**Statut :** accepté — 2026-12-08

## Contexte
L'analyse d'une feuille demande des graphiques (RG-29). La règle du projet préfère une dépendance éprouvée (L-33) et des composants shadcn (ADR-0010).

## Décision
Utiliser le composant `chart` de shadcn, fondé sur Recharts. Le code des graphiques est chargé à part (`React.lazy`), pour tenir NFR-04 : il ne compte pas dans le téléchargement initial. Les animations de Recharts sont désactivées (ADR-0011 : GSAP seul).

## Conséquences
- Une dépendance de plus, mise en cache par la PWA pour le hors ligne (ADR-0013).
- Des barres simples auraient pu se dessiner à la main ; Recharts évite de le faire pour les prochains graphiques.
