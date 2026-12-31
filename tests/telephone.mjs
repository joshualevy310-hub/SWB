/* L'emote « Sur mon téléphone » : gants enlevés et coincés sous le bras, mains nues, chez les deux boxeurs. */
import { openGame, check, done } from "./commun.mjs";

const { page, errors } = await openGame();
const run = (fn, arg) => page.evaluate(fn, arg);

const film = await run(() => {
  const { SWB, ev } = window.__T;
  const PHONE = ev("PHONE");
  const steps = "offR offL tuckL out wait minute lol busy away onR pullL onL end".split(" ").map((step) => PHONE[step]);
  const texts = ["Attends…", "1 minute.", "mdr", "Je suis occupé là."];
  return {
    order: steps.every((time, i) => time > 0 && (!i || time > steps[i - 1])),
    length: PHONE.end,
    films: ["", ":nues", ":dos", ":dos:nues"].every((kind) => ev("EMOTES")[PHONE.id + kind]?.len === PHONE.end),
    missing: texts.filter((text) => !["en", "es", "pt"].every((lang) => ev("TRANSLATIONS")[text]?.[lang])),
    old: "drawPhone" in SWB.render,
  };
});
check("les étapes se suivent, en moins de 9 s", film.order && film.length < 9000, film.length + " ms");
check("un film de face, un de dos, avec et sans gants", film.films);
check("les bulles sont traduites", !film.missing.length, film.missing.join(" | "));
check("l'ancien dessin a disparu", !film.old);

/* une image tous les 60 ms, pour chaque paire de gants : on compte les gants réellement dessinés */
const gloves = await run(() => {
  const { SWB, ev } = window.__T;
  const PHONE = ev("PHONE");
  const game = ev("game");
  const bareTypes = ev("BARE_HANDS");
  window.requestAnimationFrame = () => 0;
  const canvas = Object.assign(document.createElement("canvas"), { width: 240, height: 340 });
  const pen = canvas.getContext("2d");
  let worn = 0;
  let phones = 0;
  const drawGlove = SWB.render.drawPlayerGlove;
  SWB.render.drawPlayerGlove = function (...args) {
    if (!bareTypes.has(args[4].gtype)) worn++;
    return drawGlove.apply(this, args);
  };
  const drawPhone = SWB.emotes.drawHeldPhone;
  SWB.emotes.drawHeldPhone = function (...args) {
    phones++;
    return drawPhone.apply(this, args);
  };
  const lost = [];
  const noPhone = [];
  const t0 = game.vt + 20000;
  /* les mitaines, une fois portées, se dessinent comme une main : on ne peut pas les compter ainsi */
  const ids = ev("ITEMS").filter((item) => item.cat === "gloves" && item.gtype !== "mitten");
  for (const { id } of ids)
    for (const front of [true, false]) {
      const look = SWB.engine.lookFrom({ gloves: id, outfit: "o-tee" });
      const expected = bareTypes.has(look.gtype) ? 0 : 2;
      const phys = ev("newHairPhysics")();
      const rig = { ox: 0, oy: 0, sc: 1, sq: 0, hit: 0, hitDir: 0, phys, punchK: 0, stance: "center" };
      rig.emo = { id: PHONE.id, t0, loop: true };
      for (let ms = 60; ms < PHONE.end; ms += 620) {
        game.vt = t0 + ms;
        worn = phones = 0;
        SWB.catalog.drawFighter(pen, rig, { x: 120, y: 80, u: 55, ground: 270 }, look, 16, front);
        if (worn !== expected) lost.push(`${id} ${front ? "face" : "dos"} ${ms} : ${worn}`);
        if (phones !== +(ms >= PHONE.out && ms < PHONE.away)) noPhone.push(`${id} ${ms}`);
      }
    }
  return { count: ids.length, lost, noPhone };
});
check(
  `toujours deux gants visibles, ni plus ni moins (${gloves.count} paires)`,
  !gloves.lost.length,
  gloves.lost.slice(0, 4).join(" | "),
);
check("le téléphone sort et se range au bon moment", !gloves.noPhone.length, gloves.noPhone.slice(0, 4).join(" | "));

/* l'adversaire, en duel */
const foe = await run(() => {
  const { SWB, ev } = window.__T;
  const PHONE = ev("PHONE");
  const game = ev("game");
  const t0 = game.vt + 20000;
  const body = { x: 200, u: 40, hy: 99, neck: 121, hip: 177, fy: 241 };
  const seen = { hands: 0, phones: 0, tucked: 0 };
  for (const [key, name] of [
    ["hands", "phoneHand"],
    ["phones", "drawHeldPhone"],
    ["tucked", "phoneUnderArm"],
  ]) {
    const real = SWB.emotes[name];
    SWB.emotes[name] = function (...args) {
      seen[key]++;
      return real.apply(this, args);
    };
  }
  const look = SWB.engine.lookFrom({ gloves: "g-hemo-sentence", outfit: "o-tee" });
  game.vt = t0 + PHONE.minute;
  SWB.render.drawFoe(body, null, { alpha: 1, look, emo: { id: PHONE.id, t0 } });
  const during = { ...seen };
  SWB.render.drawFoe(body, null, { alpha: 1, look, emo: null });
  return { during, after: { ...seen } };
});
check("l'adversaire tient aussi son téléphone, gants sous le bras", Object.values(foe.during).join() === "2,1,1");
check("et rien ne reste une fois l'emote finie", JSON.stringify(foe.after) === JSON.stringify(foe.during));

done(errors);
