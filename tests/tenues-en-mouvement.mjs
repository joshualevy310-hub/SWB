/* En combat, une tenue est posée par morceaux déjà peints (planches). Ce test esquive avec chaque tenue
   et compare le bas du corps au même boxeur dessiné en entier : rien ne doit dépasser ni partir de travers. */
import { openGame, check, done } from "./commun.mjs";

const { page, errors } = await openGame({ scale: 2 });
const gaps = await page.evaluate(() => {
  const { SWB, ev } = window.__T;
  window.requestAnimationFrame = () => 0;
  SWB.engine.pickQuality("ultra");
  const game = ev("game");
  const pen = ev("ctx");
  game.vsKey = "ranked";
  SWB.combat.start.picked = true;
  SWB.combat.start("vs");
  SWB.duel.botDecide = () => {};
  let now = performance.now() + 1e5;
  const step = () => {
    game.hp = 100;
    if (game.vs) game.vs.botHp = 100;
    if (game.bot) Object.assign(game.bot, { phase: "idle", next: game.t + 9e5 });
    SWB.engine.frame((now += 16.7));
  };
  for (let i = 0; i < 430; i++) step();

  /* les vraies poses du boxeur pendant une esquive tenue */
  const raw = SWB.render.drawFighterRaw;
  const poses = {};
  let seen;
  SWB.render.drawFighterRaw = function (ink, rig, body, ...rest) {
    if (rig === game.player) seen = { body: { ...body }, rig: { ox: rig.ox, oy: rig.oy, sc: rig.sc, sq: rig.sq } };
    return raw.call(this, ink, rig, body, ...rest);
  };
  for (const stance of ["center", "down", "left", "back"]) {
    for (let i = 0; i < 60; i++) step();
    for (let i = 0; i < 50 && stance !== "center"; i++) {
      SWB.combat.press(stance, 3000);
      step();
    }
    poses[stance] = seen;
  }
  SWB.render.drawFighterRaw = raw;

  const [WIDTH, HEIGHT] = [580, 388];
  let clock = 1e6;
  /* `way` : où il en est entre la garde (0) et l'esquive (1) */
  const between = (stance, part, way) => {
    const [from, to] = [poses.center[part], poses[stance][part]];
    const mixed = { ...to };
    for (const key of Object.keys(to))
      if (typeof to[key] === "number") mixed[key] = from[key] + (to[key] - from[key]) * way;
    return mixed;
  };
  const legs = (look, stance, whole, way = 1, wait = 5000) => {
    pen.setTransform(2, 0, 0, 2, 0, 0);
    pen.globalAlpha = 1;
    pen.fillStyle = "#c9a56a";
    pen.fillRect(0, 0, 390, 844);
    Object.assign(game.player, between(stance, "rig", way), { hit: 0, hitDir: 0, emo: null, punchK: 0 });
    const plateSet = SWB.render.plateSet;
    if (whole) SWB.render.plateSet = () => null;
    /* au même instant des deux côtés : certaines tenues s'animent */
    if (!whole) clock += wait;
    game.vt = clock;
    try {
      raw(pen, game.player, between(stance, "body", way), look, 0, false);
    } finally {
      SWB.render.plateSet = plateSet;
    }
    return pen.getImageData(100, 1300, WIDTH, HEIGHT).data;
  };
  const far = (a, b, i) => Math.abs(a[i] - b[i]) + Math.abs(a[i + 1] - b[i + 1]) + Math.abs(a[i + 2] - b[i + 2]);
  const result = { down: {}, left: {}, back: {} };
  for (const { id, cat } of ev("ITEMS")) {
    if (cat !== "outfit") continue;
    const look = SWB.engine.lookFrom({ outfit: id, gloves: "g-bleu" });
    for (const stance of Object.keys(result)) {
      /* il descend comme en combat : les morceaux peints en chemin servent encore à l'arrivée */
      legs(look, stance, false, 0);
      legs(look, stance, false, 0.55);
      const plates = legs(look, stance, false, 1, 16);
      const whole = legs(look, stance, true);
      let wrong = 0;
      let body = 0;
      for (let i = 0; i < whole.length; i += 4) {
        if (far(plates, whole, i) > 90) wrong++;
        if (Math.abs(whole[i] - 201) + Math.abs(whole[i + 1] - 165) + Math.abs(whole[i + 2] - 106) > 40) body++;
      }
      result[stance][id] = +((100 * wrong) / body).toFixed(1);
    }
  }
  return result;
});
const NAMES = { down: "vers le bas", left: "sur le côté", back: "en reculant" };
for (const [stance, all] of Object.entries(gaps)) {
  const worst = Object.entries(all).sort((a, b) => b[1] - a[1]);
  /* les jupes et les longs voiles bougent un peu avec le tissu : ils ont droit à plus d'écart */
  check(`${worst.length} tenues tiennent ${NAMES[stance]}`, worst[0][1] < 18, worst.slice(0, 3).join(" · "));
  const strict = [
    "o-obs-verre",
    "o-obs-carteman",
    "o-ecl",
    "o-mecca",
    "o-mecca-ecl",
    "o-mecca-hemo",
    "o-hero",
    "o-hemo-mort",
    "o-pere-noel",
  ];
  const off = strict.filter((id) => all[id] > 5);
  check(`les armures et l'Éclipse suivent les genoux ${NAMES[stance]}`, !off.length, off.join(" "));
}
done(errors);
