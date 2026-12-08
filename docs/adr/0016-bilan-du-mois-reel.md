# ADR-0016 — Bilan du mois : le réel à côté du prévu

- Statut : Proposée
- Date : 2026-12-07
- Décideurs : le propriétaire (Q-37 à Q-42 validées), à confirmer à la recette

## Contexte
L'app est une combinaison de simulation et de suivi du réel (décision du propriétaire). Il faut saisir ce qui s'est passé un mois donné et le comparer au prévu, sans compte, sans serveur, sans casser les sauvegardes existantes ([docs/21](../21-controle-de-gestion.md)).

## Options
1. Champs « réel » ajoutés au calcul enregistré : mélange simulation et historique, un seul mois possible.
2. **Magasin séparé de bilans**, un enregistrement par prix et par mois, avec le **prévu figé** à la saisie.
3. Attendre le serveur : contraire à ADR-0001.

## Décision
Option 2 : `lib/bilans.ts`, magasin zustand `pm:bilans`, lu avec validation zod entrée par entrée (une entrée abîmée est écartée, les autres restent), borné à 600 bilans. Le prévu (ventes, prix HT, coût direct, charges, frais %) est copié dans le bilan : modifier le prix plus tard ne réécrit pas l'histoire. Un même mois d'un même prix est remplacé, pas dupliqué. Le calcul de l'écart est dans le moteur (`analyzeVariance`, RG-22), l'app ne fait qu'afficher.

La sauvegarde JSON reste en schéma 1 : le champ `bilans` est facultatif (absent = vide), donc une sauvegarde ancienne s'importe toujours et une nouvelle s'importe dans l'ancienne app sans les bilans. L'import n'ajoute que les bilans dont l'identifiant est inconnu.

## Conséquences
- Les données restent sur l'appareil ; « Effacer toutes mes données » vide aussi les bilans.
- Visible au niveau 3 (« Mon pilotage ») dans Mon activité ; pas de sixième entrée de navigation.
- Trésorerie (RG-24) reportée (Q-40). Rappel mensuel sur l'accueil non fait (Q-41, à décider après recette).
