/* La fluidité : pendant un combat, rien de lourd ne se fabrique et chaque image demande peu de coups de crayon.
   Une image par seizième de seconde simulée, sans attendre l'écran : le résultat ne dépend pas de l'ordinateur. */
import { check, done, openGame } from "./commun.mjs";

const { page, browser, errors } = await openGame({ height: 780, scale: 2 });

const HEAVY = { outfit: "o-h-joker", gloves: "g-obs-verre", extra: "cape-abysses", hair: "longs", shoes: "sh-beta" };
const FIGHTS = [
  ["Duel", "vs", "normal", "low", 175],
  ["Duel classé", "vs", "ranked", "low", 175],
  ["Sangsue", "vs", "sangsue", "low", 175],
  ["Urbain", "urban", "", "low", 230],
  ["Classique", "classic", "", "low", 175],
  ["Duel en Normale", "vs", "normal", "standard", 330],
  /* le robot des deux côtés : ses poings volent, son bouclier s'ouvre */
  ["Mecca contre Mecca", "vs", "normal", "low", 175, "o-mecca"],
  ["Mecca Éclipse en Normale", "vs", "normal", "standard", 330, "o-mecca-ecl"],
];

/* joue `seconds` secondes et compte tout ce qui coûte */
const play = (mode, foe, quality, seconds, whole) =>
  page.evaluate(
    ([mode, foe, quality, seconds, heavy, whole]) => {
      const { SWB, ev } = window.__T;
      const count = { ops: 0, plates: 0, canvas: 0, saves: 0, ring: 0, bars: 0, most: 0 };
      const undo = [];
      const spy = (owner, name, seen) => {
        const real = owner[name];
        owner[name] = function (...args) {
          seen(...args);
          return real.apply(this, args);
        };
        undo.push(() => (owner[name] = real));
      };
      window.requestAnimationFrame = () => 0;
      let seed = 11;
      Math.random = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
      ev(`(SWB.engine.pickQuality("${quality}"), Object.assign(save.equip, ${JSON.stringify(heavy)}), 0)`);
      if (whole) ev(`(save.equip = { ...DEFAULT_SAVE.equip, outfit: "${whole}" }, 0)`);
      ev(`(game.sg = "${foe}" === "sangsue" ? { n: 1, hp: 100, coins: 0, healed: 0, t0: 0 } : null,
        game.vsKey = "${foe}", SWB.combat.start.picked = true, SWB.combat.start("${mode}"), 0)`);
      if (whole) ev("game").vs.look = SWB.engine.lookFrom({ outfit: whole });
      const keys = ["ArrowLeft", "j", "ArrowRight", "l", " ", "i", "ArrowDown", "k", "ArrowUp"];
      let now = (window.__now ||= performance.now() + 1e5);
      const run = (frames) => {
        let most = 0;
        for (let i = 0; i < frames; i++) {
          const key = keys[Math.floor(i / 13) % keys.length];
          const type = { 0: "keydown", 5: "keyup" }[i % 13];
          if (type) document.body.dispatchEvent(new KeyboardEvent(type, { key, code: key, bubbles: true }));
          ev("(game.hp = 100, game.vs && (game.vs.botHp = 100), 0)");
          const before = count.ops;
          SWB.engine.frame((window.__now = now += 16.7));
          most = Math.max(most, count.ops - before);
        }
        return most;
      };
      run(200);
      const pen = CanvasRenderingContext2D.prototype;
      for (const name of ["fill", "stroke", "clip", "drawImage", "fillRect", "strokeRect", "fillText", "strokeText"])
        spy(pen, name, () => count.ops++);
      for (const name of ["createRadialGradient", "createLinearGradient"]) spy(pen, name, () => count.ops++);
      spy(SWB.render, "paintPlate", () => count.plates++);
      spy(SWB.engine, "writeSave", () => count.saves++);
      spy(document, "createElement", (tag) => tag === "canvas" && count.canvas++);
      const ring = document.getElementById("ring");
      const size = ring.width + "x" + ring.height;
      const bars = new MutationObserver(() => {});
      bars.observe(document.querySelector("header"), {
        subtree: true,
        childList: true,
        characterData: true,
        attributes: true,
      });
      const frames = seconds * 60;
      count.most = run(frames);
      count.bars = bars.takeRecords().length / seconds;
      bars.disconnect();
      count.ops = Math.round(count.ops / frames);
      count.ring = size === ring.width + "x" + ring.height ? 0 : 1;
      count.mode = ev("game.mode");
      for (const back of undo) back();
      return count;
    },
    [mode, foe, quality, seconds, HEAVY, whole],
  );

for (const [name, mode, foe, quality, limit, whole] of FIGHTS) {
  const seen = await play(mode, foe, quality, 20, whole);
  check(`${name} : toujours en combat`, seen.mode === "play", seen.mode);
  check(`${name} : au plus ${limit} coups de crayon par image`, seen.ops <= limit, `${seen.ops}, pire ${seen.most}`);
  check(`${name} : presque rien à peindre en route`, seen.plates <= 24, `${seen.plates} planches en 20 s`);
  check(
    `${name} : aucune autre image fabriquée`,
    seen.canvas <= seen.plates,
    `${seen.canvas} pour ${seen.plates} planches`,
  );
  check(`${name} : l'écran n'est jamais refait`, seen.ring === 0);
  check(`${name} : au plus une sauvegarde en 20 s`, seen.saves <= 1, seen.saves);
  check(
    `${name} : barres du haut réécrites seulement si ça change`,
    seen.bars < 20,
    `${seen.bars.toFixed(1)} par seconde`,
  );
}

/* ----- une image qui plante ne fige pas le jeu ----- */
const alive = await page.evaluate(() => {
  const { SWB } = window.__T;
  let next = 0;
  window.requestAnimationFrame = () => ++next;
  const paint = SWB.engine.paintFrame;
  SWB.engine.paintFrame = () => {
    throw new Error("panne d'essai");
  };
  let thrown = "";
  try {
    SWB.engine.frame((window.__now += 16.7));
  } catch (err) {
    thrown = err.message;
  }
  SWB.engine.paintFrame = paint;
  SWB.engine.frame((window.__now += 16.7));
  return { next, thrown };
});
check("une image qui plante ne fige pas le jeu", alive.next === 2 && alive.thrown === "panne d'essai", alive.thrown);

/* ----- la sauvegarde attend la fin de l'action, sans jamais rien perdre ----- */
const ev = (code) => page.evaluate((c) => window.__T.ev(c), code);
const kept = () => page.evaluate(() => JSON.parse(localStorage.getItem("stickman-esquive-v2")).kos);
await ev("(game.mode = 'menu', save.kos = 1, SWB.engine.persist(), 0)");
check("hors combat : écrite tout de suite", (await kept()) === 1);
await ev("(game.mode = 'play', game.paused = false, save.kos = 2, SWB.engine.persist(), SWB.engine.persistLate(), 0)");
check("en plein combat : elle attend", (await kept()) === 1);
await ev("(game.paused = true, SWB.engine.persistLate(), 0)");
check("à la pause : écrite", (await kept()) === 2);
await ev("(game.paused = false, save.kos = 3, SWB.engine.persist(), dispatchEvent(new Event('pagehide')), 0)");
check("jeu quitté en plein combat : écrite", (await kept()) === 3);
await ev("(save.kos = 4, SWB.engine.persist(), game.mode = 'over', SWB.engine.persistLate(), 0)");
check("à la fin du combat : écrite", (await kept()) === 4);
await ev("(game.mode = 'play', save.kos = 5, SWB.engine.persist(), saveLate -= 31000, SWB.engine.persistLate(), 0)");
check("au plus tard au bout de 30 secondes", (await kept()) === 5);

await browser.close();
done(errors);
