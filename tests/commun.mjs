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

/* `phone` : décalage de l'heure du téléphone (ms) ; `offline` : le site ne donne pas l'heure ; `stored` : sauvegarde déjà là */
export async function openGame({ width = 390, height = 844, scale = 1, phone = 0, offline = false, stored } = {}) {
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
  if (offline) await context.route(/heure=/, (route) => route.abort());
  if (phone) {
    await context.addInitScript((gap) => {
      const Real = Date;
      window.Date = class extends Real {
        constructor(...args) {
          super(...(args.length ? args : [Real.now() + gap]));
        }
        static now() {
          return Real.now() + gap;
        }
      };
    }, phone);
  }
  if (stored)
    await context.addInitScript((save) => localStorage.setItem("stickman-esquive-v2", save), JSON.stringify(stored));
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

/* pour les emotes : possède `owned`, note les incidents et les bruits ; le jeu n'avance plus que quand le test le demande */
export const watch = (page, owned) =>
  page.evaluate((owned) => {
    const { SWB, ev } = window.__T;
    window.incidents = [];
    const report = SWB.engine.reportIncident;
    SWB.engine.reportIncident = (place, err) => {
      window.incidents.push(place + " : " + err?.message);
      report(place, err);
    };
    window.requestAnimationFrame = () => 0;
    window.heard = [];
    const toon = SWB.engine.toonSound;
    SWB.engine.toonSound = (name, loud) => {
      window.heard.push(name);
      return toon(name, loud);
    };
    for (const id of owned) ev("save").owned[id] = true;
  }, owned);

/* gagne un vrai duel avec cette emote de fin, image par image. `how` : "ko" ou "time" */
export const winFight = (page, emote, how) =>
  page.evaluate(
    ([emote, how]) => {
      const { SWB, ev } = window.__T;
      const game = ev("game");
      ev("save").equip.emote = emote;
      SWB.ui.show("menu");
      game.vsKey = "ranked";
      SWB.combat.start.picked = true;
      SWB.combat.start("vs");
      const real = performance.now;
      let now = real.call(performance) + 1e5;
      performance.now = () => now;
      const step = () => SWB.engine.frame((now += 16.7));
      for (let i = 0; i < 430; i++) {
        game.hp = 100;
        if (game.vs) game.vs.botHp = 100;
        step();
      }
      game.vs.botHp = how === "ko" ? 0 : 40;
      window.heard.length = 0;
      SWB.duel.fightEnd(how);
      let made = 0;
      const create = document.createElement;
      document.createElement = function (name, ...rest) {
        if (name === "canvas") made++;
        return create.call(document, name, ...rest);
      };
      step();
      const film = game.vs.film452;
      /* les canvas créés une fois la scène lancée : autant d'à-coups possibles */
      let late = 0;
      for (let i = 0; i < 800; i++) {
        const before = made;
        step();
        if (i > 150) late += made - before;
      }
      document.createElement = create;
      performance.now = real;
      return { film: film?.id, late, heard: [...window.heard], over: game.vs.over };
    },
    [emote, how],
  );

/* une ligne par vérification, et un code de sortie à la fin */
let failed = 0;
export function check(label, ok, detail = "") {
  if (!ok) failed++;
  console.log(`${ok ? "ok   " : "ÉCHEC"} ${label}${detail === "" ? "" : " · " + detail}`);
}
export function done(errors) {
  check("aucune erreur de page", !errors.length, errors.join(" | "));
  process.exit(failed ? 1 : 0);
}
