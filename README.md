# Prix Malin

Application qui aide les petits commerçants, artisans et prestataires à fixer le **bon prix de vente** : couvrir tous leurs coûts, garder une vraie marge, rester cohérent face à la concurrence.

> **Statut : lot 1 fonctionnel.** L'app publique (web, installable, hors ligne) est écrite et testée : calcul, test du prix actuel, enregistrement, partage, apprentissage. Le back-office n'est qu'un squelette. Voir [docs/19-etat-lot-1.md](docs/19-etat-lot-1.md).

## Pourquoi

Beaucoup de petits commerces fixent leurs prix en copiant le voisin et oublient leur salaire, le transport, les pertes ou les frais de paiement. Prix Malin donne un prix conseillé en trois questions, explique ses calculs en langage simple, fonctionne hors ligne et garde les données sur l'appareil.

## Le système

| Composant | Dossier | Rôle | État |
|---|---|---|---|
| Moteur de calcul | [src/app/domain](src/app/domain/README.md) | Règles de prix, pures et testées | Fait (P1) |
| App publique | [src/app/web](src/app/web/) | Web (PWA) ; Android et iOS via Capacitor ([docs/18](docs/18-emballage-natif.md)) | **Fait** (lot 1) ; emballage natif à essayer sur appareil |
| Back-office et API | [src/app](src/app/) | Contenu, statistiques, comptes, support | Squelette (lot 2) |

Ordre de construction : app publique d'abord (valider le design et l'expérience), puis API et back-office, puis site public. Détail dans [docs/09-vision-systeme.md](docs/09-vision-systeme.md).

## Démarrage rapide

Prérequis : Node.js 24 ou plus, pnpm 10.

```bash
cd src/app
pnpm install
pnpm test          # tous les tests
pnpm typecheck     # vérification des types
```

Ou, depuis la racine, avec [just](https://just.systems) (`winget install Casey.Just`) : `just dev` lance l'app, `just check` vérifie les types et les tests, `just coverage` mesure la couverture, `just` liste tout.

Les commandes pnpm se lancent depuis `src/app/`.

## Structure

```
prix-malin/
├── docs/            Documentation produit, spécifications, décisions (ADR)
├── src/
│   └── app/         Le projet : monolithe AdonisJS (back-office, API)
│       ├── web/     App publique (PWA)
│       └── domain/  Moteur de calcul (TypeScript pur)
├── justfile
└── README.md
```

## Méthode de travail

- **SDD** (Spec-Driven Development) : les spécifications sont la source de vérité ; aucune fonctionnalité sans exigence numérotée et critères d'acceptation.
- **TDD** : chaque critère devient un test avant le code ; les règles de calcul sont verrouillées par des vecteurs de test.
- **ADR** : chaque décision d'architecture est tracée et justifiée dans [docs/adr](docs/adr/README.md).

## Documentation

Point d'entrée : [docs/README.md](docs/README.md). Les plus utiles pour commencer :

| Besoin | Document |
|---|---|
| Comprendre le produit | [01 — Vision](docs/01-vision.md) |
| Savoir ce qu'on construit | [02 — Cahier des charges](docs/02-cahier-des-charges.md), [04 — MVP](docs/04-mvp.md) |
| Connaître les formules | [03 — Règles métier](docs/03-regles-metier.md) |
| Voir les écrans et parcours | [13](docs/13-parcours-utilisateur.md), [15](docs/15-ecrans.md), [16](docs/16-responsive-et-mouvement.md) |
| Comprendre la stack | [11 — Propositions de stack](docs/11-propositions-stack.md), [ADR-0008](docs/adr/0008-choix-de-la-stack.md) |
| Décisions et questions en cours | [08 — Questions](docs/08-questions-ouvertes.md) |

## Stack

React + Vite + Capacitor (app), monolithe AdonisJS (API et back-office), SQLite au départ ([ADR-0009](docs/adr/0009-hebergement-et-monolithe.md)), TypeScript partout. Choix acceptés sous réserve de POC : [ADR-0008](docs/adr/0008-choix-de-la-stack.md).

## Licence et propriété

À définir. Le statut du projet et la propriété du code, du nom et du contenu sont une question ouverte (voir Q-16 et Q-21 dans [docs/08-questions-ouvertes.md](docs/08-questions-ouvertes.md)). En attendant : tous droits réservés.
