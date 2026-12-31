/* La fin d'un duel : on passe quand l'emote du vainqueur finit, au bout de 6 s au plus. Après le K.O., aucune autre emote
   ne se lance, et passer l'écran ne lance jamais le combat suivant. */
import { openGame } from "./commun.mjs";

const CASES = [
  { name: "victoire, emote de 3,6 s", win: true, emote: "e-s4-balayage", wait: [3400, 4600] },
  { name: "victoire, emote de 8,2 s", win: true, emote: "e-s4-spectacle", wait: [5800, 7000] },
  { name: "victoire, emote filmée de 12,5 s", win: true, emote: "e-defaite", wait: [5800, 7000] },
  { name: "victoire, sans emote de fin", win: true, wait: [0, 1400] },
  { name: "défaite, il fait 3,6 s", foe: "e-s4-balayage", wait: [3400, 4600] },
  { name: "défaite, il fait 11 s", foe: "e-hemo-trou", wait: [5800, 7000] },
  { name: "juges, sans emote de fin", win: true, judges: true, wait: [1700, 2900] },
  { name: "téléphone qui rame", win: true, slow: true, wait: [0, 1400] },
];
let failures = 0;

async function play({ name, win = false, emote = "", foe = "", judges, slow, wait }) {
  const { browser, page, errors } = await openGame();
  const ev = (code) => page.evaluate((code) => window.__T.ev(code), code);
  const until = (code) => page.waitForFunction((code) => window.__T.ev(code), code, { timeout: 25000 });
  await ev(`(() => {
    save.equip.emote = ${JSON.stringify(emote)} || "e-poing";
    save.owned[save.equip.emote] = save.owned["e-rire"] = true;
    save.emoFav = ["e-rire"];
    if (${JSON.stringify(foe)}) SWB.combat.botWinEmo = SWB.combat.ghostEmote = () => ${JSON.stringify(foe)};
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
  /* le bouton d'emotes a disparu, et une emote de combat demandée quand même ne remplace pas celle de fin */
  const alone = await ev(`(() => {
    const before = game.player.emo?.id || "";
    SWB.emotes.playEmote("e-rire");
    return byId("emoBtn").hidden && (game.player.emo?.id || "") === before && before === ${JSON.stringify(emote)};
  })()`);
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
  /* l'écran de fin met 0,7 s à s'ouvrir : le second toucher attend, et n'est traité qu'après */
  if (slow)
    await ev(`(() => {
      const next = game.overFn;
      game.overFn = () => {
        next();
        const end = performance.now() + 700;
        while (performance.now() < end);
      };
    })()`);
  const hint = await ev(`(SWB.duel.endSceneTick(), !byId("skipHint").hidden)`);
  /* deux touchers rapides pile à cet endroit : le premier passe, le second tombe sur l'écran qui s'ouvre */
  const client = await page.context().newCDPSession(page);
  const at = Date.now() / 1000;
  const touch = (type, after) =>
    client.send("Input.dispatchTouchEvent", {
      type,
      touchPoints: type === "touchEnd" ? [] : [spot],
      timestamp: at + after,
    });
  await Promise.all([
    touch("touchStart", 0),
    touch("touchEnd", 0.03),
    touch("touchStart", 0.11),
    touch("touchEnd", 0.14),
  ]);
  await page.waitForTimeout(slow ? 1500 : 700);
  const passed = await ev(`({ open: !byId("over").hidden, run: game.runId, mode: game.mode })`);
  /* puis un vrai appui sur « Revanche » marche toujours */
  await page
    .locator("#again")
    .tap({ timeout: 3000 })
    .catch(() => {}); /* absent si le combat est déjà reparti */
  await page.waitForTimeout(150);
  const again = await ev("game.runId");
  const ok =
    wait0 >= wait[0] &&
    wait0 <= wait[1] &&
    hint &&
    alone &&
    passed.open &&
    passed.run === run &&
    passed.mode === "over" &&
    again === run + 1 &&
    !errors.length;
  if (!ok) failures++;
  console.log(
    ok ? "OK " : "KO ",
    name.padEnd(33),
    JSON.stringify({ attente: wait0, hint, alone, passed, run, again, errors }),
  );
  await browser.close();
}

const list = [...CASES];
await Promise.all(
  [1, 2, 3].map(async () => {
    while (list.length) await play(list.shift());
  }),
);
process.exit(failures ? 1 : 0);
