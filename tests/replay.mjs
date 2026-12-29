/* Le replay : seulement le combat, vu du joueur, sans texte ni barre, et sans perdre d'image. Une soixantaine de secondes. */
import { check, done, openGame } from "./commun.mjs";

const { page, browser, errors } = await openGame({ height: 700 });
const ev = (code) => page.evaluate((c) => window.__T.ev(c), code);
const film = async (start, seconds) => {
  await ev(`(net.tools = true, SWB.engine.pickQuality("low"), ${start}, 0)`);
  await page.waitForFunction(() => window.__T.ev("recorder.rec?.state === 'recording'"), null, { timeout: 15000 });
  await page.waitForTimeout(seconds * 1000);
};
const last = () =>
  ev(`(async () => {
    const [r] = await SWB.tools.replaysAll();
    return r && { id: r.id, mode: r.mode, dur: r.dur, size: [r.width, r.height], lost: r.lost, dual: !!r.dual, bytes: r.blob.size };
  })()`);

/* ----- ce qui est filmé ----- */
await film("SWB.combat.start('classic')", 1);
const seen = await ev(`(async () => {
  const magenta = () => {
    const { data } = ctx.getImageData(0, 0, ringCanvas.width, ringCanvas.height);
    let n = 0;
    for (let i = 0; i < data.length; i += 4) if (data[i] > 230 && data[i + 1] < 40 && data[i + 2] > 230) n++;
    return n;
  };
  const shot = SWB.tools.recordShot;
  let filmed = -1;
  SWB.tools.recordShot = (now) => ((filmed = Math.max(filmed, magenta())), shot(now));
  SWB.ui.fx("TEXTE", viewW / 2, viewH / 2, "#ff00ff", 60, 3000);
  let screen = 0;
  for (let i = 0; i < 12; i++) {
    await new Promise((next) => requestAnimationFrame(() => setTimeout(next, 0)));
    screen = Math.max(screen, magenta());
  }
  SWB.tools.recordShot = shot;
  return [filmed, screen];
})()`);
check("les textes sont à l'écran, pas dans la vidéo", seen[0] === 0 && seen[1] > 100, seen.join(" / ") + " points");
await page.waitForTimeout(2500);

/* une pause ne laisse ni trou ni image figée */
const before = await ev("recorder.rec.slot");
await ev("(game.paused = true, 0)");
await page.waitForTimeout(1500);
const frozen = await ev("recorder.rec.slot");
await ev("(game.paused = false, 0)");
await page.waitForTimeout(1000);
check("en pause, la vidéo attend", frozen - before < 20, frozen - before + " cases");
await ev("(SWB.ui.quitGame(), 0)");
await page.waitForFunction(() => window.__T.ev("!!recorder.mem[0]"), null, { timeout: 8000 });
const one = await last();
check("la vidéo est rangée", one?.bytes > 20000 && one.dur > 3, JSON.stringify(one));
check("aucune image perdue", one.lost === 0, one.lost + " perdue(s)");
check(
  "un seul point de vue",
  !one.dual && one.size[0] < one.size[1] && one.size.every((n) => n % 2 === 0),
  one.size.join(" × "),
);

/* ----- les autres modes ----- */
for (const [name, start] of [
  ["Urbain", "SWB.combat.start('urban')"],
  ["Ultime", "SWB.combat.start('ultimate')"],
  ["Duel classé", "(game.vsKey = 'ranked', SWB.combat.start.picked = true, SWB.combat.start('vs'))"],
  ["Sangsue", "(game.vsKey = 'sangsue', SWB.combat.start.picked = true, SWB.combat.start('vs'))"],
]) {
  const old = (await last()).id;
  await film(start, 3);
  await ev("(SWB.tools.recordStop(true), 0)");
  await page.waitForFunction((id) => window.__T.ev("recorder.mem[0].id") !== id, old, { timeout: 8000 });
  const replay = await last();
  check(
    name + " filmé sans perte",
    replay.lost === 0 && replay.dur > 2,
    `${replay.dur.toFixed(1)} s, ${replay.lost} perdue(s)`,
  );
  await ev("(game.hp = 0, game.overFn = null, clearTimeout(game.overT), SWB.ui.show('menu'), (game.mode = 'menu'), 0)");
}

/* ----- l'écran Replays ----- */
check("trois vidéos gardées au plus", (await ev("(async () => (await SWB.tools.replaysStored()).length)()")) === 3);
await ev("(SWB.ui.show('replays'), 0)");
await page.waitForSelector("#replays video");
await page.waitForTimeout(600);
const played = await page.$eval("#replays video", async (video) => {
  video.muted = true;
  await video.play();
  await new Promise((next) => setTimeout(next, 700));
  return [video.videoWidth, video.videoHeight, video.currentTime > 0.2];
});
check("la vidéo se lit", played[2], played.join(" "));
await page.click("#recTest");
await page.waitForFunction(() => window.__T.ev("recorder.mem[0].mode === 'Test'"), null, { timeout: 9000 });
check("bouton d'essai de 3 secondes", (await last()).lost === 0);

/* un joueur normal ne filme rien */
await ev("(net.tools = net.dev = false, SWB.combat.start('classic'), 0)");
await page.waitForTimeout(500);
check("sans l'outil, rien n'est filmé", await ev("!recorder.rec"));

await browser.close();
done(errors);
