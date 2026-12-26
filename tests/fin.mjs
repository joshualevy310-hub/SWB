/* La fin d'un duel : 2 s pour l'emote (rien sans emote), et passer l'écran ne lance jamais le combat suivant. */
import { openGame } from "./commun.mjs";

const CASES = [
  { name: "victoire, avec emote", win: true, emote: true, wait: [1700, 2900] },
  { name: "victoire, sans emote", win: true, emote: false, wait: [0, 1400] },
  { name: "défaite, avec emote", win: false, emote: true, wait: [1700, 2900] },
  { name: "défaite, sans emote", win: false, emote: false, wait: [0, 1400] },
  { name: "juges, sans emote", win: true, emote: false, judges: true, wait: [1700, 2900] },
];
let failures = 0;

async function play({ name, win, emote, judges, wait }) {
  const { browser, page, errors } = await openGame();
  const ev = (code) => page.evaluate((code) => window.__T.ev(code), code);
  const until = (code) => page.waitForFunction((code) => window.__T.ev(code), code, { timeout: 25000 });
  await ev(`(() => {
    const id = ITEMS.find((i) => i.cat === "emote" && i.fin && !i.retired && EMOTES[i.id] && !SWB.emotes.isFilmCinematic(i.id)).id;
    save.owned[id] = true;
    save.equip.emote = ${emote} ? id : null;
    game.vsKey = "ranked";
    SWB.combat.start.picked = true;
    SWB.combat.start("vs");
  })()`);
  await until("game.vs && game.vs.started && game.mode === 'play'");
  const run = await ev("game.runId");
  const wait0 = await ev(`new Promise((done) => {
    SWB.duel.botDecide = () => {};
    ${win ? "game.vs.botHp" : "game.hp"} = ${judges ? 60 : 0};
    ${judges ? "SWB.duel.fightJudges(game.vs)" : 'SWB.duel.fightEnd("ko")'};
    const t0 = performance.now();
    const look = () => (SWB.duel.endSceneReady() ? done(Math.round(performance.now() - t0)) : setTimeout(look, 20));
    look();
  })`);
  /* où sera « Revanche » ? on ouvre l'écran une première fois sans le doigt */
  const spot = await ev(`(() => {
    const over = byId("over");
    const next = game.overFn;
    next();
    game.overFn = next;
    const box = byId("again").getBoundingClientRect();
    over.hidden = true;
    return { x: box.x + box.width / 2, y: Math.min(box.y + box.height / 2, innerHeight - 8) };
  })()`);
  const hint = await ev(`(SWB.duel.endSceneTick(), !byId("skipHint").hidden)`);
  /* deux touchers rapides pile à cet endroit : le premier passe, le second tombe sur l'écran qui s'ouvre */
  await page.touchscreen.tap(spot.x, spot.y);
  await page.waitForTimeout(80);
  await page.touchscreen.tap(spot.x, spot.y);
  await page.waitForTimeout(700);
  const passed = await ev(`({ open: !byId("over").hidden, run: game.runId, mode: game.mode })`);
  /* puis un vrai appui sur « Revanche » marche toujours */
  await page.locator("#again").tap();
  await page.waitForTimeout(150);
  const again = await ev("game.runId");
  const ok =
    wait0 >= wait[0] &&
    wait0 <= wait[1] &&
    hint &&
    passed.open &&
    passed.run === run &&
    passed.mode === "over" &&
    again === run + 1 &&
    !errors.length;
  if (!ok) failures++;
  console.log(
    ok ? "OK " : "KO ",
    name.padEnd(22),
    JSON.stringify({ attente: wait0, hint, passed, run, again, errors }),
  );
  await browser.close();
}

const list = [...CASES];
await Promise.all(
  [1, 2].map(async () => {
    while (list.length) await play(list.shift());
  }),
);
process.exit(failures ? 1 : 0);
