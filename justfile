# Prix Malin - raccourcis CLI. Le projet est dans src/app/.
# Usage : `just` (ou `just --list`) liste les recettes.

set windows-shell := ["powershell.exe", "-NoLogo", "-NoProfile", "-Command"]

pnpm := "pnpm --dir src/app"

# Liste les commandes
default:
    @just --list

# Installe les dependances
install:
    {{pnpm}} install

# Premiere installation : dependances, .env, cle secrete et base locale
setup: install
    if (-not (Test-Path src/app/.env)) { Copy-Item src/app/.env.example src/app/.env; Set-Location src/app; node ace generate:key }
    {{pnpm}} exec node ace migration:run

# Lance tout : app publique (http://localhost:5173) et back-office (http://localhost:3333/admin)
dev:
    {{pnpm}} --parallel --filter prix-malin --filter "@prix-malin/app" run dev

# Lance seulement le serveur et le back-office
server:
    {{pnpm}} dev

# Lance seulement l'app publique
web:
    {{pnpm}} dev:web

# Cree un compte du back-office
admin:
    {{pnpm}} exec node ace admin:create

# Applique les migrations de la base
migrate:
    {{pnpm}} exec node ace migration:run

# Construit le monolithe de production (src/app/build)
build:
    {{pnpm}} build

# Sert le build de l'app
preview:
    {{pnpm}} --dir web preview

# Lance tous les tests
test:
    {{pnpm}} test

# Tests de l'app en mode watch
test-watch:
    {{pnpm}} --dir web test:watch

# Couverture : moteur (seuil 100 %) puis app (seuils 90 / 85 / 90 / 90)
coverage:
    pnpm --dir src/app/domain test:coverage
    pnpm --dir src/app/web test:coverage

# Genere les icones de l'app depuis public/icon.svg
icons:
    pnpm --dir src/app/web icons

# Previsualise le build de production (service worker actif : test du hors ligne)
preview-offline:
    pnpm --dir src/app/web build
    pnpm --dir src/app/web preview

# Verifie les types de tous les paquets
typecheck:
    {{pnpm}} typecheck

# Typecheck + tests
check: typecheck test
