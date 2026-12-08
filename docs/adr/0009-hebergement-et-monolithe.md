# ADR-0009 — Hébergement et exploitation : un monolithe Node, SQLite au départ

- Statut : **Acceptée** pour le monolithe et SQLite ; **Proposée** pour le choix du VPS OVH
- Date : 2026-12-08
- Décideurs : propriétaire du projet

## Contexte
Premier projet, petit budget, une seule personne pour exploiter. Il faut une stack simple à déployer, sur une offre d'entrée de gamme. Les endpoints pourront plus tard être réécrits en Go ou en Python.

## Options considérées
1. Hébergement mutualisé : peu cher, mais mémoire et processus bridés, extraction d'un service très contrainte.
2. VPS d'entrée de gamme : accès root, aucune contrainte de runtime, administration à notre charge.
3. Serveur dédié « Eco » : plus cher, matériel à surveiller, puissance inutile ici.

Pour la base : PostgreSQL (prévu par l'ADR-0008) ou SQLite.

## Décision
**Un monolithe AdonisJS (TypeScript), un seul processus, avec SQLite, sur un VPS OVH, derrière Caddy (HTTPS).**

| Adresse | Contenu |
|---|---|
| `/` | App publique : la PWA actuelle, inchangée, compilée et servie en fichiers statiques |
| `/admin` | Back-office (Inertia + React) |
| `/api/v1` | Endpoints JSON |

SQLite remplace PostgreSQL pour le début (partie « données » de l'ADR-0008). L'app publique reste hors ligne (ADR-0001) et le serveur ne recalcule pas les prix.

## Emplacement (2026-12-08)
Tout le projet vit dans `src/app` : AdonisJS à la racine, l'app publique dans `src/app/web`, le moteur dans `src/app/domain`. L'ancien dossier `src/clients` a été supprimé après migration (il reste dans l'historique git) : les ADR antérieures qui le citent visent désormais `src/app/web` et `src/app/domain`.

## Règles pour pouvoir extraire un service plus tard
1. Contrat OpenAPI d'abord, vérifié par des tests (ADR-0004).
2. L'app ne connaît que `/api/v1`.
3. Logique métier hors des contrôleurs, sans dépendance au framework.
4. Accès aux données par le query builder et des migrations, sans SQL propre à SQLite ; chaque module possède ses tables.
5. API sans état ; son authentification est séparée de la session du back-office.

## Conséquences
- (+) Un langage, un déploiement, pas de serveur de base à administrer.
- (−) SQLite n'accepte qu'une écriture à la fois et suppose un seul serveur.
- (−) La sécurité et les sauvegardes du VPS sont à notre charge.

**Quand passer à PostgreSQL** : avant les comptes et la synchronisation (B3), ou dès qu'un second service ou serveur doit écrire dans la base.

## Exploitation (obligatoire avant la mise en ligne)
- SSH par clé uniquement, pare-feu, mises à jour de sécurité automatiques.
- Fichier SQLite hors du dossier servi et hors du dépôt, lisible par le seul utilisateur du service, mode WAL.
- Sauvegarde quotidienne cohérente (`.backup`, jamais une copie du fichier ouvert), chiffrée, copiée hors du serveur ; restauration testée (SYS-06).
- Second facteur sur `/admin` (ADR-0007).

## Vérification
Un déploiement reproductible depuis le dépôt, avec retour arrière (SYS-09), et une restauration de sauvegarde réussie.
