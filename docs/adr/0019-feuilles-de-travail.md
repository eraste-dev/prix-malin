# ADR-0019 — Feuilles de travail

- Date : 2026-12-08
- Statut : accepté (mise en œuvre en cours) ; remplacera l'ADR-0018

## Contexte

Calculer n'a qu'une liste de produits en cours et « Mes prix » range des produits un par un. Un commerçant a
plusieurs activités (un étal, un atelier), chacune avec ses produits et ses charges.

## Décision

- Une **feuille** a un nom, des produits et ses **charges du mois**. On peut avoir plusieurs feuilles.
- Les charges d'une feuille sont réparties entre ses produits au prorata des ventes (part réglable en %).
- **Enregistrement automatique** : plus de distinction entre produit en cours et prix enregistré.
- Chaque produit garde son analyse ; la feuille a une **analyse finale** (RG-29).
- « Mes prix » devient « Mes feuilles » ; « Mon activité » (charges, répartition, bilan) passe dans la feuille.

## Reprise des données

Aucun prix ne doit changer : les produits qui partageaient les charges de « Mon activité » forment une feuille avec
ces charges ; chaque produit qui avait ses propres charges devient une feuille à lui. Les anciennes clés de stockage
ne sont pas effacées par la reprise.

## Conséquences

- La sauvegarde JSON change de format ; l'ancien format reste importable.
- Déplacer un produit d'une feuille à une autre n'est pas prévu au premier lot.
