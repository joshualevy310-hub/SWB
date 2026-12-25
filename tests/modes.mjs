/* Joue quelques secondes dans chaque mode, va jusqu'à l'écran de fin, et refuse la moindre erreur. */
import { openGame } from "./commun.mjs";

const MODES = {
  classique: ["classic"],
  urbain: ["urban"],
  ultime: ["ultimate"],
  "duel normal": ["vs", "normal"],
  "duel légende": ["vs", "legende"],
  "duel classé": ["vs", "ranked"],
  sangsue: ["vs", "sangsue"],
};
const KEYS = ["ArrowLeft", "j", "ArrowRight", "l", "Space", "i", "ArrowDown", "k", "ArrowUp"];
const wanted = process.argv[2] ? process.argv[2].split(",") : Object.keys(MODES);
let failures = 0;

await Promise.all(
  wanted.map(async (name) => {
    const [mode, opponent] = MODES[name];
    const { browser, page, errors } = await openGame();
    const state = () => page.evaluate(() => window.__T.ev("({ mode: game.mode, hp: game.hp, t: Math.round(game.t) })"));
    await page.evaluate(
      ([mode, opponent]) => {
        const { SWB, ev } = window.__T;
        const game = ev("game");
        if (opponent) game.vsKey = opponent;
        if (opponent === "sangsue") game.sg = { n: 1, hp: 100, coins: 0, healed: 0, t0: Date.now() };
        SWB.combat.start.picked = true;
        SWB.combat.start(mode);
      },
      [mode, opponent],
    );
    await page.waitForTimeout(700);
    await page.mouse.click(195, 300);
    for (let k = 0; k < 50 && (await state()).mode === "play"; k++) {
      await page.keyboard.press(KEYS[k % KEYS.length]);
      await page.waitForTimeout(150);
    }
    const played = await state();
    /* dernier point de vie : le combat doit se terminer tout seul */
    await page.evaluate(() => {
      const game = window.__T.ev("game");
      game.hp = Math.min(game.hp, 1);
    });
    for (let k = 0; k < 60 && (await state()).mode === "play"; k++) await page.waitForTimeout(250);
    const end = await state();
    const incidents = await page.evaluate(() => window.swbDiagnostics());
    const ok = played.t > 0 && end.mode !== "play" && !errors.length && !incidents.length;
    if (!ok) failures++;
    console.log(ok ? "OK " : "KO ", name.padEnd(13), JSON.stringify({ played, end, errors, incidents }).slice(0, 400));
    await browser.close();
  }),
);
process.exit(failures ? 1 : 0);
