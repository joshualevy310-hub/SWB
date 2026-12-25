/* Un doigt dont le « lever » se perd (écran qui change, notification) ne doit jamais bloquer la garde ni les esquives. */
import { openGame } from "./commun.mjs";

const CASES = {
  /* le lever se perd à la victoire, puis on relance un combat */
  "combat suivant": async ({ finger, state, start, win, lose }) => {
    await finger("touchStart", 195, 600);
    await lose(true);
    await win();
    await finger("touchEnd");
    await lose(false);
    await start();
    return state();
  },
  /* le lever se perd en plein combat : le toucher suivant doit tout remettre d'aplomb */
  "plein combat": async ({ finger, state, lose, page }) => {
    await finger("touchStart", 195, 600);
    await page.waitForTimeout(300);
    await lose(true);
    await finger("touchEnd");
    await lose(false);
    await page.waitForTimeout(200);
    return state();
  },
};
let failures = 0;

/* le jeu normal : frappes, feinte, et une esquive tenue d'un doigt pendant que l'autre frappe */
async function normal() {
  const { browser, page, errors } = await openGame();
  const ev = (code) => page.evaluate((code) => window.__T.ev(code), code);
  const touch = await page.context().newCDPSession(page);
  /* force 0,5 : un toucher normal ; plus fort, le jeu y lit une garde */
  const send = (type, ...points) =>
    touch.send("Input.dispatchTouchEvent", {
      type,
      touchPoints: points.map(([id, x, y]) => ({ id, x, y, force: 0.5 })),
    });
  await ev(`game.vsKey = "normal"; SWB.combat.start.picked = true; SWB.combat.start("vs")`);
  await page.waitForFunction(() => window.__T.ev("game.vs && game.vs.started && game.mode === 'play'"), null, {
    timeout: 20000,
  });
  await ev(`window.sent = []; (() => { const f = SWB.combat.queueAttack;
    SWB.combat.queueAttack = function (atk) { window.sent.push(atk); return f.apply(this, arguments); };
    setInterval(() => { game.bot.phase = "idle"; game.bot.dur = 1e9; game.player.stunUntil = 0; game.hp = 100; game.vs.botHp = 100; }, 8); })()`);
  const tap = async (x, y) => {
    await send("touchStart", [1, x, y]);
    await page.waitForTimeout(30);
    await send("touchEnd");
  };
  for (let k = 0; k < 5; k++) {
    await tap(195, 420);
    await page.waitForTimeout(750);
  }
  const taps = await ev("window.sent.length");
  await tap(195, 420);
  await page.waitForTimeout(70);
  await tap(195, 420);
  await page.waitForTimeout(60);
  const feint = await ev("!!game.vs.my?.feint || game.vs.ps.feint > 0");
  await page.waitForTimeout(900);
  await send("touchStart", [1, 100, 650]);
  await send("touchMove", [1, 60, 650]);
  await send("touchMove", [1, 20, 650]);
  await page.waitForTimeout(150);
  const before = await ev("window.sent.length");
  await send("touchStart", [1, 20, 650], [2, 300, 420]);
  await page.waitForTimeout(40);
  /* le navigateur de test ne sait pas lever un seul doigt sur deux : on envoie ce signal à la main */
  await ev(`ringCanvas.dispatchEvent(new PointerEvent("pointerup",
    { pointerId: [...tapPointers.keys()][0], pointerType: "touch", clientX: 300, clientY: 420, bubbles: true }))`);
  await page.waitForTimeout(200);
  const both = await ev(
    `({ frappe: window.sent.length - ${before}, esquive: game.player.stance, tenue: joystick.id !== null })`,
  );
  await send("touchEnd");
  await page.waitForTimeout(700);
  const end = await ev("({ esquive: game.player.stance, doigt: joystick.id, garde: !!game.vs.guard })");
  const ok =
    taps === 5 && feint && both.frappe === 1 && both.tenue && end.doigt === null && !end.garde && !errors.length;
  if (!ok) failures++;
  console.log(ok ? "OK " : "KO ", "jeu normal".padEnd(16), JSON.stringify({ taps, feint, both, end, errors }));
  await browser.close();
}

/* seul d'abord : une machine chargée transformerait un appui court en garde */
await normal();
await Promise.all(
  Object.entries(CASES).map(async ([name, play]) => {
    const { browser, page, errors } = await openGame();
    const ev = (code) => page.evaluate((code) => window.__T.ev(code), code);
    const touch = await page.context().newCDPSession(page);
    const finger = (type, x, y) =>
      touch.send("Input.dispatchTouchEvent", {
        type,
        touchPoints: type === "touchEnd" ? [] : [{ x, y, id: 1, force: 0.5 }],
      });
    const start = async () => {
      await ev(`game.vsKey = "normal"; SWB.combat.start.picked = true; SWB.combat.start("vs")`);
      await page.waitForFunction(() => window.__T.ev("game.vs && game.vs.started && game.mode === 'play'"), null, {
        timeout: 20000,
      });
      /* un bot immobile : on ne teste que les doigts */
      await ev(`SWB.duel.botDecide = () => {}; game.bot.dur = 1e9; game.player.stunUntil = 0`);
      await page.waitForTimeout(400);
    };
    /* coupe les signaux de fin de toucher, comme quand le téléphone les avale */
    const lose = (on) => page.evaluate((on) => (window.lost = on), on);
    const win = async () => {
      await ev(`SWB.duel.fightEnd("ko")`);
      await page.waitForTimeout(600);
    };
    const state = () => ev(`({ garde: !!game.vs.guard, doigt: joystick.id })`);
    await page.addInitScript(() => {
      for (const type of ["pointerup", "pointercancel", "lostpointercapture", "touchend", "touchcancel"])
        window.addEventListener(type, (event) => window.lost && event.stopImmediatePropagation(), true);
    });
    await page.reload();
    await page.waitForFunction(() => window.__T);
    await start();
    const after = await play({ finger, state, start, win, lose, page });
    /* un glissé vers la gauche doit esquiver */
    await finger("touchStart", 195, 600);
    await finger("touchMove", 150, 600);
    await finger("touchMove", 110, 600);
    await page.waitForTimeout(50);
    const dodge = await ev("game.player.stance");
    await finger("touchEnd");
    await page.waitForTimeout(700);
    const end = await state();
    /* et la garde doit toujours marcher, puis redescendre */
    await finger("touchStart", 195, 600);
    await page.waitForTimeout(450);
    const held = await state();
    await finger("touchEnd");
    await page.waitForTimeout(150);
    const released = await state();
    const ok =
      (name === "plein combat" || !after.garde) &&
      dodge === "left" &&
      !end.garde &&
      end.doigt === null &&
      held.garde &&
      !released.garde &&
      !errors.length;
    if (!ok) failures++;
    console.log(ok ? "OK " : "KO ", name.padEnd(16), JSON.stringify({ after, dodge, end, held, released, errors }));
    await browser.close();
  }),
);
process.exit(failures ? 1 : 0);
