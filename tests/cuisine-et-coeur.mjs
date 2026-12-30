/* L'emote de fin « Prépare ta défaite » (la cuisine) et l'emote « Cœur ». */
import { openGame, check, done } from "./commun.mjs";

const { page, errors } = await openGame();
const run = (fn, arg) => page.evaluate(fn, arg);
await run(() => {
  const { SWB, ev } = window.__T;
  window.incidents = [];
  const report = SWB.engine.reportIncident;
  SWB.engine.reportIncident = (place, err) => {
    window.incidents.push(place + " : " + err?.message);
    report(place, err);
  };
  /* le jeu n'avance que quand le test le demande */
  window.requestAnimationFrame = () => 0;
  window.heard = [];
  const toon = SWB.engine.toonSound;
  SWB.engine.toonSound = (name, loud) => {
    window.heard.push(name);
    return toon(name, loud);
  };
  for (const id of ["e-defaite", "e-coeur"]) ev("save").owned[id] = true;
});

/* ---- les deux articles ---- */
const items = await run(() => {
  const { SWB, ev } = window.__T;
  const [cook, heart] = ["e-defaite", "e-coeur"].map((id) => ev("ITEM_BY_ID")[id]);
  const sold = (item) => ev("isShopItem")(item) || ev("isChestItem")(item);
  const texts = [cook.name, cook.note, heart.name, heart.note, "Attends…", "DÉFAITE SERVIE !", "PLAT DU JOUR"];
  for (const [, , , , cry] of ev("COOK_JUGGLE")) if (cry) texts.push(cry);
  texts.push("TA DÉFAITE", "FARINE", "LARMES", "SAUCE K.O.", "SEL", "CLAC !", "BAM !", "DRIIING !");
  return {
    fin: [cook.fin, heart.fin],
    sold: [sold(cook), sold(heart)],
    film: ["e-defaite", "e-coeur"].map((id) => SWB.emotes.isFilmCinematic(id)),
    bots: ["streak", "lead"].every((moment) => ev("BOT_TAUNTS")[moment].includes("e-coeur")),
    missing: texts.filter((text) => !["en", "es", "pt"].every((lang) => ev("TRANSLATIONS")[text]?.[lang])),
  };
});
check("la cuisine est une emote de fin, le cœur se joue en plein duel", items.fin[0] && !items.fin[1]);
check("les deux peuvent s'obtenir", items.sold.every(Boolean));
check("seule la cuisine est une scène filmée", items.film.join() === "true,false");
check("les adversaires donnent aussi leur cœur", items.bots);
check("tous leurs textes sont traduits", !items.missing.length, items.missing.join(" | "));

/* ---- la recette, dans l'ordre ---- */
const recipe = await run(() => {
  const COOK = window.__T.ev("COOK");
  const steps =
    "snap wall counter hat crack beat flour tears sauce salt mix pour grab throw oven land sleep ring open take ouch toss splat text end";
  const times = steps.split(" ").map((step) => COOK[step]);
  const juggle = window.__T.ev("COOK_JUGGLE");
  return {
    order: times.every((time, i) => time > 0 && (!i || time > times[i - 1])),
    length: COOK.end,
    juggle: juggle.every(([when], i) => !i || when - juggle[i - 1][0] >= 150),
    hands: new Set(juggle.map(([, , hand]) => hand)).size,
  };
});
check("les étapes se suivent", recipe.order);
check("tout tient en 13 s", recipe.length <= 13000, recipe.length + " ms");
check("le moule passe partout avant de tomber", recipe.juggle && recipe.hands === 4);

/* ---- une vraie victoire, image par image ---- */
const win = (how, key = "ranked") =>
  run(
    ([how, key]) => {
      const { SWB, ev } = window.__T;
      const game = ev("game");
      const save = ev("save");
      save.equip.emote = "e-defaite";
      SWB.ui.show("menu");
      game.vsKey = key;
      SWB.combat.start.picked = true;
      SWB.combat.start("vs");
      const real = performance.now;
      let now = real.call(performance) + 1e5;
      performance.now = () => now;
      const step = () => SWB.engine.frame((now += 16.7));
      for (let i = 0; i < 430; i++) {
        game.hp = 100;
        if (game.vs) game.vs.botHp = 100;
        step();
      }
      game.vs.botHp = how === "ko" ? 0 : 40;
      window.heard.length = 0;
      SWB.duel.fightEnd(how);
      let made = 0;
      const create = document.createElement;
      document.createElement = function (name, ...rest) {
        if (name === "canvas") made++;
        return create.call(document, name, ...rest);
      };
      step();
      const film = game.vs.film452;
      let late = 0;
      for (let i = 0; i < 800; i++) {
        const before = made;
        step();
        if (i > 150) late += made - before;
      }
      document.createElement = create;
      performance.now = real;
      return { film: film?.id, late, heard: [...window.heard], over: game.vs.over };
    },
    [how, key],
  );
const ko = await win("ko");
check("un K.O. lance la cuisine", ko.film === "e-defaite");
check(
  "les bruits sonnent dans l'ordre",
  ["egg", "whisk", "puff", "grains", "pour", "door", "tick", "ring", "hot", "yelp", "splat"].every(
    (name, i, all) => ko.heard.indexOf(name) > (i ? ko.heard.indexOf(all[i - 1]) : -1),
  ),
  [...new Set(ko.heard)].join(" "),
);
check("le décor n'est peint qu'une fois", ko.late <= 1, ko.late + " canvas en cours de film");
const points = await win("time");
check("une victoire sans K.O. aussi", points.film === "e-defaite");

/* ---- toutes les tenues, coiffures et masques ---- */
const drawn = await run(() => {
  const { SWB, ev } = window.__T;
  const COOK = ev("COOK");
  const canvas = Object.assign(document.createElement("canvas"), { width: 156, height: 300 });
  const pen = canvas.getContext("2d");
  const looks = ev("ITEMS")
    .filter((item) => ["outfit", "hair", "mask", "face", "gloves", "extra", "body"].includes(item.cat))
    .map((item) => ({ gloves: "g-bleu", outfit: "o-tee", [item.cat]: item.id }));
  const scene = SWB.emotes.castCinematic();
  scene.id = COOK.id;
  scene.them = SWB.engine.lookFrom({ gloves: "g-rouge" });
  for (const look of looks) {
    scene.me = SWB.engine.lookFrom(look);
    scene.wear = scene.nap = null;
    for (const ms of [COOK.crack + 120, COOK.sleep + 200, COOK.ring + 200, COOK.text + 400])
      SWB.emotes.sceneCinematic(pen, scene, 156, 300, ms);
  }
  return looks.length;
});
check("dessinée avec tous les looks", drawn > 200, drawn + " looks");

/* ---- le cœur, donné et reçu ---- */
const heart = await run(() => {
  const { SWB, ev } = window.__T;
  const HEART = ev("HEART");
  const game = ev("game");
  const big = SWB.emotes.drawBigHeart;
  const seen = [];
  SWB.emotes.drawBigHeart = (pen, x, y, size, turn) => {
    seen.push({ x, y, size });
    big(pen, x, y, size, turn);
  };
  const canvas = Object.assign(document.createElement("canvas"), { width: 190, height: 400 });
  const pen = canvas.getContext("2d");
  const start = game.vt;
  const give = (front, ms) => {
    seen.length = 0;
    const rig = { ox: 0, oy: 0, sc: 1, sq: 0, hit: 0, hitDir: 0, phys: ev("newHairPhysics")() };
    rig.emo = { id: HEART.id, t0: start };
    game.vt = start + ms;
    const look = SWB.engine.lookFrom({ gloves: "g-bleu", outfit: "o-tee" });
    SWB.catalog.drawFighter(pen, rig, { x: 95, y: 250, u: 34, ground: 361 }, look, 25, front);
    return seen[0];
  };
  const result = {
    search: give(true, HEART.found - 100),
    held: give(true, HEART.out + 400),
    front: give(true, HEART.land - 60),
    back: give(false, HEART.land - 60),
    gone: give(true, HEART.land + 100),
  };
  /* celui de l'adversaire, sur son corps allégé */
  seen.length = 0;
  game.vt = start + HEART.out + 400;
  const body = { x: 95, u: 34, fy: 361, emoteHand: { x: 80, y: 270 } };
  SWB.emotes.foeHeart(pen, body, SWB.engine.lookFrom({}), { id: HEART.id, t0: start });
  result.foe = seen[0];
  SWB.emotes.drawBigHeart = big;
  game.vt = start;
  return result;
});
check("il cherche d'abord, puis le sort", !heart.search && !!heart.held);
check("de face il vient vers nous", heart.front.size > heart.held.size * 2);
check("de dos il part vers l'adversaire", heart.back.y < heart.held.y - 80 && heart.back.size < heart.held.size);
check("puis il éclate", !heart.gone);
check("on voit aussi le cœur de l'adversaire", !!heart.foe);

const incidents = await run(() => [...new Set(window.incidents)]);
check("aucun incident pendant le dessin", !incidents.length, incidents.join(" | "));
done(errors);
