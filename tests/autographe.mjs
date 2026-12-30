/* L'emote de fin « Autographe » : la photo, le feutre, la signature et le retour à l'envoyeur. */
import { openGame, check, done, watch, winFight } from "./commun.mjs";

const { page, errors } = await openGame();
const run = (fn, arg) => page.evaluate(fn, arg);
await watch(page, ["e-autographe"]);

/* ---- l'article ---- */
const item = await run(() => {
  const { SWB, ev } = window.__T;
  const sign = ev("ITEM_BY_ID")["e-autographe"];
  const texts = [sign.name, sign.note, "OUISTITI !", "CLIC !", "PAF !", "À MON FAN N°1", "DE RIEN !"];
  return {
    fin: sign.fin,
    sold: ev("isShopItem")(sign) || ev("isChestItem")(sign),
    film: SWB.emotes.isFilmCinematic(sign.id),
    missing: texts.filter((text) => !["en", "es", "pt"].every((lang) => ev("TRANSLATIONS")[text]?.[lang])),
  };
});
check("c'est une emote de fin, filmée, qu'on peut obtenir", item.fin && item.film && item.sold);
check("tous ses textes sont traduits", !item.missing.length, item.missing.join(" | "));

/* ---- les moments, dans l'ordre ---- */
const story = await run(() => {
  const SIGN = window.__T.ev("SIGN");
  const steps = "leap land out say flash eject pick drop shake close beard word sign dot back blow toss hit text end";
  const times = steps.split(" ").map((step) => SIGN[step]);
  return { order: times.every((time, i) => time > 0 && (!i || time > times[i - 1])), length: SIGN.end };
});
check("les étapes se suivent", story.order);
check("tout tient en 12 s", story.length <= 12000, story.length + " ms");

/* ---- une vraie victoire, image par image ---- */
const ko = await winFight(page, "e-autographe", "ko");
check("un K.O. lance la scène", ko.film === "e-autographe");
check(
  "les bruits sonnent dans l'ordre",
  ["thud", "shutter", "motor", "paper", "squeak", "plop", "puff", "slap"].every(
    (name, i, all) => ko.heard.indexOf(name) > (i ? ko.heard.indexOf(all[i - 1]) : -1),
  ),
  [...new Set(ko.heard)].join(" "),
);
check("la photo n'est peinte qu'une fois", ko.late <= 1, ko.late + " canvas en cours de film");
const points = await winFight(page, "e-autographe", "time");
check("une victoire sans K.O. aussi", points.film === "e-autographe");

/* ---- la photo finit sur la tête de l'adversaire, où qu'il soit ---- */
const landed = await run(() => {
  const { SWB, ev } = window.__T;
  const SIGN = ev("SIGN");
  const [width, height] = [390, 844];
  const canvas = Object.assign(document.createElement("canvas"), { width, height });
  const pen = canvas.getContext("2d");
  const draw = CanvasRenderingContext2D.prototype.drawImage;
  const places = {
    gauche: { x: 195, y: 560, u: 78, fx: 95, fy: 525, fu: 48, ang: -1.49 },
    droite: { x: 195, y: 560, u: 78, fx: 295, fy: 525, fu: 48, ang: 1.49 },
    debout: { x: 195, y: 560, u: 78, fx: 195, fy: 350, fu: 48, ang: 0 },
    inconnue: null,
  };
  const result = {};
  for (const [name, origin] of Object.entries(places)) {
    const scene = { ...SWB.emotes.castCinematic(), id: SIGN.id, origin };
    scene.me = SWB.engine.lookFrom({ gloves: "g-bleu" });
    scene.them = SWB.engine.lookFrom({ gloves: "g-rouge" });
    let photo = null;
    let head = null;
    const body = SWB.emotes.bodyCinematic;
    SWB.emotes.bodyCinematic = function (ink, actor, look, x, y, ...rest) {
      if (actor === scene.foe) head = ink.getTransform().transformPoint({ x, y });
      return body.call(this, ink, actor, look, x, y, ...rest);
    };
    CanvasRenderingContext2D.prototype.drawImage = function (image, ...rest) {
      if (image === scene.photo?.canvas) photo = this.getTransform().transformPoint({ x: 0, y: 0 });
      return draw.call(this, image, ...rest);
    };
    try {
      for (const ms of [SIGN.close, SIGN.hit + 400]) SWB.emotes.sceneCinematic(pen, scene, width, height, ms);
    } finally {
      SWB.emotes.bodyCinematic = body;
      CanvasRenderingContext2D.prototype.drawImage = draw;
    }
    result[name] = Math.round(Math.hypot(photo.x - head.x, photo.y - head.y));
    result[name + " visible"] = head.x > 0 && head.x < width && head.y > 0 && head.y < height;
  }
  return result;
});
check(
  "la photo arrive toujours en pleine figure, à l'écran",
  Object.values(landed).every((value) => value === true || value < 8),
  JSON.stringify(landed),
);

/* ---- toutes les tenues, coiffures et masques, chez l'un comme chez l'autre ---- */
const drawn = await run(() => {
  const { SWB, ev } = window.__T;
  const SIGN = ev("SIGN");
  const canvas = Object.assign(document.createElement("canvas"), { width: 156, height: 300 });
  const pen = canvas.getContext("2d");
  const looks = ev("ITEMS")
    .filter((item) => ["outfit", "hair", "mask", "face", "gloves", "extra", "body"].includes(item.cat))
    .map((item) => ({ gloves: "g-bleu", outfit: "o-tee", [item.cat]: item.id }));
  for (const look of looks) {
    const scene = { ...SWB.emotes.castCinematic(), id: SIGN.id };
    scene.me = scene.them = SWB.engine.lookFrom(look);
    for (const ms of [SIGN.leap + 200, SIGN.pick, SIGN.sign + 300, SIGN.text + 400])
      SWB.emotes.sceneCinematic(pen, scene, 156, 300, ms);
  }
  return looks.length;
});
check("dessinée avec tous les looks", drawn > 200, drawn + " looks");

const incidents = await run(() => [...new Set(window.incidents)]);
check("aucun incident pendant le dessin", !incidents.length, incidents.join(" | "));
done(errors);
