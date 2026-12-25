/* Ouvre la version d'essai du jeu dans un vrai navigateur (npm run essai, puis node outils/servir.mjs essai 8101). */
import { createRequire } from "node:module";

const require = createRequire(import.meta.url);
let playwright;
try {
  playwright = require("playwright");
} catch {
  playwright = createRequire(process.env.PLAYWRIGHT_DIR || "/opt/node22/lib/node_modules/")("playwright");
}

export const PORT = process.env.PORT || 8101;

/* un joueur déjà avancé, pour que tous les modes soient ouverts */
export const PLAYER = {
  coins: 3000,
  diamonds: 200,
  tuto: true,
  total: 60,
  fans: 26000,
  fansLvMax: 60,
  bestC: 34,
  bestU: 22,
  bestR: 18,
  kos: 40,
  keys: 2,
  owned: { "g-rouge": true },
  equip: { gloves: "g-rouge" },
  off: { elo: 1180, games: 24, wins: 14, losses: 10, peak: 1210 },
};

export async function openGame({ width = 390, height = 844, scale = 1 } = {}) {
  const browser = await playwright.chromium.launch();
  const context = await browser.newContext({
    viewport: { width, height },
    deviceScaleFactor: scale,
    hasTouch: true,
    isMobile: true,
    serviceWorkers: "block",
  });
  /* aucun appel vers l'extérieur pendant les tests */
  await context.route(/^https?:\/\/(?!localhost)/, (route) => route.abort());
  const page = await context.newPage();
  const errors = [];
  page.on("pageerror", (error) => errors.push(error.message));
  await page.goto(`http://localhost:${PORT}/`);
  await page.waitForFunction(() => window.__T);
  await page.evaluate((player) => {
    const { SWB, ev } = window.__T;
    Object.assign(ev("save"), player);
    SWB.engine.persist();
    SWB.ui.show("menu");
  }, PLAYER);
  return { browser, page, errors };
}
