/* Photographie chaque salle pendant un vrai combat, sans les boutons.
   Usage : node outils/fiches/photos.mjs <dossier> <scène,scène…>
   Scènes : rang-0 … rang-8, sangsue-1, classique, ultime, urbain, boss */
import path from "node:path";
import { openGame } from "../../tests/commun.mjs";

const [folder = "docs/photos", scenes = "rang-0"] = process.argv.slice(2);
const ELO = [500, 925, 1075, 1275, 1550, 1850, 2250, 2750, 3300];

await Promise.all(
  scenes.split(",").map(async (scene) => {
    const { browser, page, errors } = await openGame({ scale: 2 });
    await page.evaluate(() => document.fonts.ready);
    await page.addStyleTag({
      content: "body *:not(#ring){visibility:hidden!important} #ring{visibility:visible!important}",
    });
    await page.evaluate(
      ({ scene, elo }) => {
        window.__T.ev(`(() => {
          const [kind, value] = "${scene}".split("-");
          const n = +value || 0;
          const look = SWB.render.styleOutfit(kind === "rang" ? Math.max(700, ${elo}) : 1900);
          if (!(kind === "rang" && n === 0)) Object.assign(save.equip, look);
          let mode = { rang: "vs", sangsue: "vs", classique: "classic", ultime: "ultimate", urbain: "urban", boss: "boss" }[kind];
          if (kind === "rang") { save.off = { elo: ${elo}, games: 24, wins: 14, losses: 10, draws: 0, peak: ${elo}, hist: [] }; game.vsKey = "ranked"; }
          if (kind === "sangsue") { game.vsKey = "sangsue"; game.sg = { n: n || 1, hp: 100, coins: 0, healed: 0, t0: Date.now() }; }
          if (kind === "urbain") SWB.combat.waveList = () => ["voyou", "impulsif", "profiteur", "costaud"];
          SWB.combat.start.picked = true;
          SWB.combat.start(mode);
          window.__shot = 0;
          let hit = n % 3 === 1, from = 0, pressed = 0;
          const watch = () => {
            requestAnimationFrame(watch);
            if (window.__shot || game.mode !== "play") return;
            if (mode === "vs") {
              const fight = game.vs, bot = game.bot;
              if (!fight || !fight.started) return;
              if (!from) from = game.t;
              game.hp = Math.max(60, game.hp); fight.botHp = Math.max(60, fight.botHp);
              if (game.t - from < 1500) return;
              if (hit) {
                if (!pressed && bot.phase === "idle" && !fight.bGuard && game.t - bot.start > 60) { fight.bot = bot; SWB.duel.botReact = () => {}; SWB.combat.queueAttack(n % 2 ? "hookR" : "upper", true); pressed = game.t; }
                if (pressed && fight.my && fight.my.resolved && game.t - fight.my.t0 > fight.my.w + 150 + 15) { game.paused = true; window.__shot = 1; }
                if (pressed && game.t - pressed > 1500) pressed = 0;
              } else {
                if (bot.phase === "strike" && !bot.feint && !pressed) { SWB.combat.press(ATTACKS[bot.att].dodge, 600); pressed = game.t; }
                if (pressed && game.t - pressed > 105) { if (bot.phase === "strike" || bot.phase === "follow") { game.paused = true; window.__shot = 1; } else pressed = 0; }
              }
            } else if (mode === "urban" || mode === "boss") {
              if (game.t < 3200) return;
              const foe = game.enemies.find((enemy) => enemy.phase === "strike" && !enemy.feint);
              if (foe && !pressed) { SWB.combat.press(ATTACKS[foe.att].dodge, 600); pressed = game.t; }
              if (pressed && game.t - pressed > 70) { game.paused = true; window.__shot = 1; }
            } else {
              const bot = game.bot;
              if (bot.phase === "strike" && !bot.feint && !pressed) { SWB.combat.press(ATTACKS[bot.att].dodge, 500); pressed = game.t; }
              if (pressed && game.t - pressed > 80 && game.t > 7000) { game.paused = true; window.__shot = 1; }
              if (pressed && game.t - pressed > 520) pressed = 0;
            }
          };
          watch();
        })()`);
      },
      { scene, elo: scene.startsWith("rang") ? ELO[+scene.split("-")[1]] : 1900 },
    );
    let ready = true;
    await page.waitForFunction(() => window.__shot, null, { timeout: 45000 }).catch(() => (ready = false));
    await page.waitForTimeout(250);
    const { x, y, width, height } = await page.locator("#ring").boundingBox();
    const top = Math.max(y, 8); /* le haut du ring reste vide sur 8 px */
    await page.screenshot({
      path: path.join(folder, scene + ".jpg"),
      type: "jpeg",
      quality: 86,
      clip: { x, y: top, width, height: y + height - top },
    });
    console.log(scene, ready ? "ok" : "PAS PRÊT", errors.slice(0, 2));
    await browser.close();
  }),
);
