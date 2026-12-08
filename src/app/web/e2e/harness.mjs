/*
 * Harnais Playwright de la recette automatisée (docs/22, étape 8).
 * Utilise le `playwright-core` installé avec le CLI global (aucune dépendance ajoutée au projet) ;
 * `PLAYWRIGHT_CORE` peut désigner un autre chemin. Le serveur de développement doit tourner (`just dev`).
 */
import { execSync } from "node:child_process";
import { existsSync, mkdirSync, readdirSync } from "node:fs";
import { createRequire } from "node:module";
import path from "node:path";

const require = createRequire(import.meta.url);

function loadPlaywright() {
  const candidates = [];
  if (process.env.PLAYWRIGHT_CORE) candidates.push(process.env.PLAYWRIGHT_CORE);
  try {
    const globalRoot = execSync("npm root -g", { encoding: "utf8" }).trim();
    candidates.push(path.join(globalRoot, "@playwright", "cli", "node_modules", "playwright-core"));
    candidates.push(path.join(globalRoot, "playwright-core"));
    candidates.push(path.join(globalRoot, "playwright"));
  } catch {
    /* npm absent : on essaie les autres chemins */
  }
  candidates.push("playwright-core");
  for (const candidate of candidates) {
    try {
      return require(candidate);
    } catch {
      /* suivant */
    }
  }
  throw new Error("playwright-core introuvable : définir PLAYWRIGHT_CORE");
}

/** Le navigateur installé le plus récent (le CLI global peut attendre une révision absente du disque). */
function findChromium() {
  if (process.env.CHROMIUM_PATH) return process.env.CHROMIUM_PATH;
  const root = path.join(process.env.LOCALAPPDATA ?? "", "ms-playwright");
  if (!existsSync(root)) return undefined;
  const revisions = readdirSync(root)
    .filter((name) => name.startsWith("chromium_headless_shell-"))
    .sort((a, b) => Number(b.split("-")[1]) - Number(a.split("-")[1]));
  for (const name of revisions) {
    const exe = path.join(root, name, "chrome-headless-shell-win64", "chrome-headless-shell.exe");
    if (existsSync(exe)) return exe;
  }
  return undefined;
}

export const BASE_URL = process.env.APP_URL ?? "http://localhost:5173";
export const VIEWPORTS = [
  { name: "mobile-360", width: 360, height: 800 },
  { name: "bureau-1280", width: 1280, height: 800 },
];
export const CAPTURES = path.resolve(import.meta.dirname, "../../../../docs/recette/captures");

/** Réglages enregistrés pour passer l'onboarding : l'app s'ouvre directement sur l'accueil. */
const SETTINGS = JSON.stringify({ state: { onboardingSeen: 1, tipsSeen: [], lastActivity: null }, version: 1 });

/** Lance Chromium ; renvoie un contexte par taille d'écran et la liste des erreurs de console. */
export async function launch(viewport, { seed = {} } = {}) {
  const { chromium } = loadPlaywright();
  const browser = await chromium.launch({ executablePath: findChromium() });
  const context = await browser.newContext({ viewport: { width: viewport.width, height: viewport.height }, locale: "fr-FR" });
  await context.addInitScript(
    ([settings, extra]) => {
      if (!localStorage.getItem("pm:__seeded")) {
        localStorage.setItem("pm:settings", settings);
        for (const [key, value] of Object.entries(extra)) localStorage.setItem(key, value);
        localStorage.setItem("pm:__seeded", "1");
      }
    },
    [SETTINGS, seed],
  );
  const page = await context.newPage();
  const problems = [];
  page.on("console", (message) => {
    if (message.type() === "error") problems.push(`console: ${message.text()}`);
  });
  page.on("pageerror", (error) => problems.push(`exception: ${error.message}`));
  return { browser, page, problems };
}

export async function shot(page, lot, viewport, name) {
  const dir = path.join(CAPTURES, lot);
  mkdirSync(dir, { recursive: true });
  await page.screenshot({ path: path.join(dir, `${name}.${viewport.name}.png`), fullPage: true });
}

/** Aucun débordement horizontal (L-40) : la page ne doit pas être plus large que l'écran. */
export async function assertNoOverflow(page, label) {
  const overflow = await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth);
  if (overflow > 1) throw new Error(`${label} : débordement horizontal de ${overflow} px`);
}

export function expect(condition, message) {
  if (!condition) throw new Error(`ÉCHEC : ${message}`);
}

/** Exécute un scénario sur chaque taille d'écran ; rend un code de sortie non nul au premier échec. */
export async function runScenario(lot, scenario, options = {}) {
  const results = [];
  for (const viewport of VIEWPORTS) {
    const { browser, page, problems } = await launch(viewport, options);
    try {
      await scenario(page, viewport, (name) => shot(page, lot, viewport, name));
      expect(problems.length === 0, `erreurs de console : ${problems.join(" | ")}`);
      results.push(`OK   ${lot} @ ${viewport.name}`);
    } catch (error) {
      await shot(page, lot, viewport, "echec").catch(() => undefined);
      results.push(`FAIL ${lot} @ ${viewport.name} : ${error.message}`);
      process.exitCode = 1;
    } finally {
      await browser.close();
    }
  }
  console.log(results.join("\n"));
}

/** Réglages avec un niveau de lecture donné (lot G2) : à passer en `seed` d'un scénario. */
export const withLevel = (niveau) => ({
  "pm:settings": JSON.stringify({ state: { onboardingSeen: 1, tipsSeen: [], lastActivity: null, niveau, tvaDefaut: 18 }, version: 1 }),
});

/** Saisie du bissap de référence (docs/03) sur l'écran Calculer. */
export async function fillBissap(page) {
  await page.goto(`${BASE_URL}/#/calculer`);
  await page.getByLabel(/coûts directs/i).fill("210");
  await page.getByLabel(/charges fixes du mois/i).fill("220000");
  await page.getByLabel(/ventes par mois/i).fill("2000");
}
