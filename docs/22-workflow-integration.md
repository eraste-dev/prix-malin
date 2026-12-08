# 22 — Workflow d'intégration (lots A à G4)

> Valable pour tous les lots de [docs/20](20-modifs-post-reunion.md) et [docs/21](21-controle-de-gestion.md). Décidé le 2026-12-07 : les recommandations Q-30 à Q-42 sont validées ; on intègre **un lot après l'autre, en autonomie**, et le propriétaire teste lui-même chaque livraison avec [docs/23](23-recette.md).

## Boucle d'un lot

| # | Étape | Sortie | Règle du projet |
|---|---|---|---|
| 1 | **Spécifier** : règle `RG-xx` écrite dans `docs/03` avec vecteurs de test chiffrés ; exigence `EXG-xx` dans `docs/02` | Docs à jour | SDD |
| 2 | **Test rouge** du moteur (`src/clients/domain/tests`), vu échouer | Test qui échoue | L-17 |
| 3 | **Moteur vert** : code pur, sans dépendance, couverture 100 % | `pnpm test:coverage` (domain) | L-18 |
| 4 | **Modèle de l'app** (zod, valeurs par défaut pour relire les anciens enregistrements) + test | `core/model.ts` | ADR-0012 |
| 5 | **Interface** : `docs/ui-ux/DESIGN.md` d'abord si une valeur change, composants shadcn, textes en français simple | Écrans | L-01, L-24 |
| 6 | **Tests de l'app** : `pnpm test` depuis `src/` (jamais de filtre de fichier) | Tout vert | L-35, L-39 |
| 7 | **Typage** : `pnpm typecheck` | Sans erreur | |
| 8 | **Playwright** : parcours du lot dans un vrai navigateur, captures à 360 px et à 1280 px, console sans erreur | Rapport + captures dans `docs/recette/captures/` | L-07, L-40 |
| 9 | **Revue** : relecture du diff (qualité, sécurité des saisies) avant livraison | Corrections | code-review |
| 10 | **Livrer** : cas de recette du lot ajoutés à `docs/23`, état dans `docs/20` et `docs/19`, nouvelle ligne `L-xx` si une erreur ou un contournement est apparu | Lot « à tester » | L-xx |

Pas de commit sans demande du propriétaire : chaque lot reste dans l'arbre de travail, listé dans « Fichiers touchés » du compte rendu.

## États d'un lot

`À faire` → `En cours` → `Livré, à tester` (code et tests verts, recette écrite) → `Recetté` (le propriétaire a coché la recette) → `À corriger` si une observation demande un changement.

Le lot suivant démarre **sans attendre** la recette du précédent, sauf dépendance bloquante (tableau de docs/21 §6). Les observations du propriétaire sont reprises dans un lot de correction avant la fin du chantier.

## Règles de décision en autonomie

- Une question **ouverte sans recommandation validée** : on prend le choix le plus prudent, on l'écrit dans le compte rendu du lot et dans `docs/08`, et on continue.
- Un choix **difficile à défaire** (nouvelle dépendance structurante, changement du format de sauvegarde) : ADR d'abord (L-08), numéro après lecture de `adr/README.md` (L-14).
- Le **moteur** ne reçoit aucune dépendance. Une règle de calcul sans test chiffré n'entre pas.
- Tout calcul fiscal ou comptable douteux est marqué ⚖ et **n'est pas présenté comme certain** à l'utilisateur.
- Les saisies du réel restent **sur l'appareil**, aucun appel réseau (déjà testé pour l'export).
- Rien n'est copié depuis `docs/legacy/index.html` (Simulprix) : spécification fonctionnelle seulement (Q-21, Q-33).

## Définition de « livré »

1. `pnpm test` (depuis `src/`) vert, `pnpm typecheck` sans erreur, couverture du moteur à 100 %.
2. Parcours Playwright du lot passé à 360 px **et** 1280 px, sans erreur console.
3. Cas de recette écrits, avec leurs données exactes à saisir et le résultat attendu chiffré.
4. Aucun écran existant cassé (tests existants verts, parcours de base rejoué par Playwright).
5. Compte rendu : ce qui est fait, ce qui ne l'est pas, ce qui n'a pas pu être vérifié.
