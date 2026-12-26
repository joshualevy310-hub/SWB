/* Coffres de mode : gagnés au bon palier en Classique, Urbain et Ultime, une seule fois par partie, et à thème. */
import { openGame } from "./commun.mjs";

const only = process.argv[2]; /* classic, urban, ultimate ou contenu ; rien = tout, en parallèle */
let failed = 0;
const check = (name, ok, detail = "") => {
  if (!ok) failed++;
  console.log(`${ok ? "OK " : "NON"} ${name}${detail ? " · " + detail : ""}`);
};

/* lance un mode, place le joueur au palier voulu, puis termine la partie */
const play = (page, mode, value, { quit = false, full = false, extra = {} } = {}) =>
  page.evaluate(
    async ([mode, value, quit, full, extra]) => {
      const { SWB, ev } = window.__T;
      const game = ev("game");
      const save = ev("save");
      save.chests = [];
      const slots = SWB.chests.chestSlots();
      for (let i = 0; i < slots.length; i++)
        slots[i] = full ? { t: "rang", rk: 0, st: "lock", at: Date.now(), off: false } : null;
      save.reserve50 = [];
      SWB.combat.start(mode);
      await new Promise((done) => setTimeout(done, 60));
      /* la seconde chance d'Urbain (dès la vague 9) est déjà passée */
      Object.assign(game, { chanceAsked: true }, extra);
      game[{ classic: "round", urban: "wave", ultimate: "streak" }[mode]] = value;
      game.mode = "play";
      SWB.ui.checkRun();
      const announced = game.chestStep || 0;
      if (quit) SWB.ui.quitGame();
      else SWB.combat.gameOver();
      await new Promise((done) => setTimeout(done, quit ? 200 : 1300));
      const box = document.getElementById("modeChest");
      const over = !document.getElementById("over").hidden;
      SWB.chests.dropModeChest();
      return {
        announced,
        chests: SWB.chests
          .chestSlots()
          .filter((chest) => chest && chest.t !== "rang")
          .map((chest) => `${chest.t} ${chest.lv}`),
        offer: game.offer50 ? `${game.offer50.t} ${game.offer50.lv}` : "",
        over,
        shown: over && !box.hidden,
        text: box.innerText.replace(/\s+/g, " ").trim(),
      };
    },
    [mode, value, quit, full, extra],
  );

const steps = { classic: ["classique", 5, 10, 15], urban: ["urbain", 5, 10, 15], ultimate: ["ultime", 25, 50, 75] };

async function testMode(mode) {
  const { browser, page, errors } = await openGame();
  const [type, ...goals] = steps[mode];
  const none = await play(page, mode, goals[0] - 1);
  check(`${type} : rien avant le palier I`, !none.chests.length && none.shown, none.text);
  for (let i = 0; i < 3; i++) {
    const won = await play(page, mode, goals[i] + (i === 2 ? 9 : 0));
    const name = `${type} ${i + 1}`;
    check(`${type} : palier ${i + 1}`, won.chests.join() === name && won.announced === i + 1 && won.shown, won.text);
  }
  const quit = await play(page, mode, goals[1], { quit: true });
  check(`${type} : gardé si on quitte`, quit.chests.join() === `${type} 2` && !quit.over);
  const drill = await play(page, mode, goals[2], { extra: { coachRun: true } });
  check(`${type} : rien en entraînement`, !drill.chests.length && !drill.announced);
  const full = await play(page, mode, goals[1], { full: true });
  check(`${type} : places pleines, offre`, !full.chests.length && full.offer === `${type} 2` && full.shown, full.text);

  /* l'offre se paie, et le coffre part en réserve */
  const before = await page.evaluate(() => window.__T.ev("save").coins);
  await page.locator('#modeChest [data-vault="yes"]').tap();
  const pay = page.locator("dialog[open] button, .paypop button").first();
  if (await pay.isVisible().catch(() => false)) await pay.tap();
  await page.waitForTimeout(300);
  const after = await page.evaluate(() => {
    const save = window.__T.ev("save");
    return { coins: save.coins, reserve: save.reserve50.map((chest) => `${chest.t} ${chest.lv}`).join() };
  });
  check(`${type} : offre payée`, after.reserve === `${type} 2` && after.coins < before, `${before} → ${after.coins}`);
  check(`${type} : aucune erreur`, !errors.length, errors.join(" | "));
  await browser.close();
}

/* le contenu vient du bon rayon, avec les pièces annoncées */
async function testLoot() {
  const { browser, page, errors } = await openGame();
  const draws = await page.evaluate(() => {
    const { SWB, ev } = window.__T;
    const themes = ev("MODE_CHEST_THEMES");
    const odds = ev("MODE_CHEST_ODDS");
    const rarityOf = ev("rarityOf");
    const result = [];
    for (const t of Object.keys(themes))
      for (let lv = 1; lv <= 3; lv++) {
        const count = {};
        let outside = 0;
        let coins = [1e9, 0];
        for (let i = 0; i < 1000; i++) {
          const loot = SWB.chests.rollChest(SWB.chests.modeChest(t, lv));
          coins = [Math.min(coins[0], loot.coins), Math.max(coins[1], loot.coins)];
          for (const item of loot.items) {
            if (!themes[t].includes(item.cat) && !item.obs) outside++;
            const name = item.obs ? "Obsidienne" : rarityOf(item)[0];
            count[name] = (count[name] || 0) + 1;
          }
        }
        result.push({ t, lv, outside, coins, count, odds: odds[lv - 1] });
      }
    return result;
  });
  for (const { t, lv, outside, coins, count, odds } of draws)
    check(`${t} ${lv} : bon rayon`, outside === 0, `${JSON.stringify(count)} · pièces ${coins} · chances ${odds}`);
  check("contenu : aucune erreur", !errors.length, errors.join(" | "));
  await browser.close();
}

const jobs = {
  ...Object.fromEntries(Object.keys(steps).map((mode) => [mode, () => testMode(mode)])),
  contenu: testLoot,
};
await Promise.all(Object.entries(jobs).map(([name, job]) => (only && only !== name ? null : job())));
process.exit(failed ? 1 : 0);
