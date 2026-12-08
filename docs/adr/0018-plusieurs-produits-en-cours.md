# ADR-0018 — Plusieurs produits en cours de saisie

- Date : 2026-12-08
- Statut : accepté

## Contexte

Calculer ne gardait qu'un brouillon : commencer un autre calcul écrasait le précédent s'il n'était pas enregistré.

## Décision

Le store du brouillon garde une liste `drafts` ; le produit affiché reste exposé par `calcul` et `linkedPriceId`.
La liste est ajoutée à la même clé de stockage : un ancien brouillon est relu comme premier produit (ADR-0012).
« Mes prix » reste distinct : seuls les prix enregistrés comptent dans la répartition des charges partagées.

## Conséquences

- Aucune migration de version ; revenir à une version antérieure ne garde que le produit affiché.
- La sauvegarde JSON ne contient toujours pas les brouillons.
- Une vue d'ensemble des produits reste à faire (docs/20, lot E1).
