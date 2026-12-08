# ADR-0021 — Fiche prix (html-to-image, jsPDF) et raccourcis (react-hotkeys-hook)

**Statut :** accepté — 2026-12-08

## Contexte
EXG-46 demande une fiche prix en image ou PDF, EXG-66 des raccourcis clavier. L'app est hors ligne (ADR-0001) et la règle préfère des dépendances éprouvées (L-33).

## Décision
- `html-to-image` fabrique l'image à partir de la fiche affichée ; `jspdf` la place dans un PDF. Les deux sont chargés à la demande.
- `react-hotkeys-hook` pour les raccourcis, tous avec Alt (aucun déclenchement en tapant du texte, WCAG 2.1.4).
- La fiche ne montre que le nom, le prix et l'unité ; coûts et marge sont un choix explicite.

## Conséquences
- Tout est produit sur l'appareil, sans réseau.
- Le PDF contient une image : son texte n'est pas sélectionnable.
- Le rappel mensuel reste dans l'app : sans serveur, pas de notification programmée.
