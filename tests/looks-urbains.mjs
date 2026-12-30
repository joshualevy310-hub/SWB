/* Les looks de l'Urbain (gagnés en y jouant, jamais ailleurs), l'emote « Même sans gants » et l'annonce des K.O. groupés. */
import { openGame, check, done } from "./commun.mjs";

/* une sauvegarde d'avant la 6.13 : 9 parties d'Urbain, dont 1 abandonnée */
const { page, errors } = await openGame({
  stored: { eco230: 1, tuto: true, total: 60, coins: 500, st: { m: { urbain: { g: 9, q: 1 } } } },
});
const run = (fn, arg) => page.evaluate(fn, arg);
await run(() => {
  const { SWB } = window.__T;
  window.incidents = [];
  const report = SWB.engine.reportIncident;
  SWB.engine.reportIncident = (place, err) => {
    window.incidents.push(place + " : " + err?.message);
    report(place, err);
  };
});

/* ---- les paliers ---- */
const start = await run(() => {
  const { SWB, ev } = window.__T;
  /* l'essai remet `owned` à zéro après l'ouverture : on redemande ce qui est dû */
  const won = SWB.progress.streetRewards().map((reward) => reward.rue);
  return {
    runs: SWB.progress.streetRuns(),
    won,
    owned: Object.keys(ev("save").owned).filter((id) => id.includes("rue-")),
  };
});
check("les abandons ne comptent pas", start.runs === 8, start.runs + " parties");
check("les anciennes parties comptent", start.won.join() === "voyou,bagarreur", start.won.join(", "));
check("la tenue et la tête arrivent ensemble", start.owned.length === 4, start.owned.join(", "));

/* une vraie partie, finie ou abandonnée */
const play = (how, before) =>
  run(
    async ([how, before]) => {
      const { SWB, ev } = window.__T;
      ev("save").st.m.urbain.g = before + ev("save").st.m.urbain.q;
      SWB.combat.start.picked = true;
      SWB.combat.start("urban");
      if (how === "free") ev("game").free = { ...ev("save").free };
      if (how === "quit") SWB.stats.statsRun("urbain", "quit");
      else {
        ev("game").hp = 0;
        SWB.combat.gameOver();
      }
      await new Promise((wait) => setTimeout(wait, 1700));
      const goal = document.getElementById("streetGoal");
      const seen = { runs: SWB.progress.streetRuns(), text: goal.hidden ? "" : goal.textContent };
      seen.owned = Object.keys(ev("save").owned).filter((id) => id.startsWith("o-rue-")).length;
      SWB.ui.show("menu");
      return seen;
    },
    [how, before],
  );
const quit = await play("quit", 14);
check("abandonner au bord du palier ne donne rien", quit.runs === 14 && quit.owned === 2);
const free = await play("free", 14);
check("le mode libre ne compte pas", free.runs === 14 && free.owned === 2 && !free.text, free.text);
const near = await play("end", 12);
check("la fin de partie montre le prochain look", near.owned === 2 && near.text.includes("13/15"), near.text);
const reached = await play("end", 14);
check("la 15e partie donne le Voleur", reached.owned === 3 && /Voleur.*Débloquée/.test(reached.text), reached.text);

/* ---- nulle part ailleurs ---- */
const places = await run(() => {
  const { SWB, ev } = window.__T;
  const items = ev("ITEMS").filter((item) => item.rue);
  const shelves = ["outfit", "face"].flatMap((cat) => SWB.duel.botShelf(cat));
  return {
    count: items.length,
    shop: items.filter((item) => ev("isShopItem")(item) || ev("isSpecialItem")(item)).length,
    chest: items.filter((item) => ev("isChestItem")(item)).length,
    bots: shelves.filter((item) => item.rue).length,
    order: ev("STREET_REWARDS").every((reward, i, all) => !i || reward.runs > all[i - 1].runs),
  };
});
check("16 articles, paliers croissants", places.count === 16 && places.order);
check("ni en boutique, ni en coffre", !places.shop && !places.chest);
check("jamais sur un bot", !places.bots);

/* ---- l'emote ---- */
const emote = await run(() => {
  const { SWB, ev } = window.__T;
  const STRIP = ev("STRIP");
  const scene = (equip, ms) => {
    const look = SWB.engine.lookFrom(equip);
    return SWB.emotes.stripScene({ id: STRIP.id, t0: ev("game").vt - ms }, { phys: {} }, look);
  };
  const boxer = { gloves: "g-bleu", outfit: "o-tee" };
  const item = ev("ITEM_BY_ID")[STRIP.id];
  return {
    fin: item.fin && item.cat === "emote" && (ev("isShopItem")(item) || ev("isChestItem")(item)),
    before: scene(boxer, STRIP.look).frame.bare,
    one: scene(boxer, STRIP.offR + 50).frame.bare,
    two: scene(boxer, STRIP.offL + 50).frame.bare,
    calm: scene({ ...boxer, aura: "a-feu" }, STRIP.shirt).look.aura,
    torn: scene(boxer, STRIP.rip + 50).look.body,
    aura: scene({ ...boxer, aura: "a-feu" }, STRIP.slam + 50).look.aura,
    skipGloves: scene({ ...boxer, gloves: "h-nus" }, STRIP.look + 50).ms - STRIP.shirt,
    skipShirt: scene({ gloves: "h-nus", body: "b-athlete" }, STRIP.look + 50).ms - STRIP.wide,
    sounds: [scene(boxer, 0), scene({ gloves: "h-nus", body: "b-athlete" }, 0)].map(
      (at) => ev("EMOTE_SOUNDS")[at.sound.id].length,
    ),
  };
});
check("une emote de fin qu'on peut obtenir", emote.fin);
check("les gants partent l'un après l'autre", [emote.before, emote.one, emote.two].join() === ",R,RL");
check("le haut arraché laisse le torse", emote.torn === "b-athlete");
check("l'aura attend la contraction", !emote.calm && !!emote.aura);
check("sans gants ni haut, on saute ces passages", emote.skipGloves === 50 && emote.skipShirt === 50);
check(
  "pas de bruit de gant ni de tissu dans ce cas",
  emote.sounds[0] === 7 && emote.sounds[1] === 2,
  emote.sounds.join(),
);

/* toutes les tenues, du début à la fin, de face et de dos */
const drawn = await run(() => {
  const { SWB, ev } = window.__T;
  const canvas = Object.assign(document.createElement("canvas"), { width: 190, height: 235 });
  const pen = canvas.getContext("2d");
  const STRIP = ev("STRIP");
  const outfits = Object.keys(ev("OUTFITS")).filter((id) => !id.startsWith("torse:"));
  const start = ev("game").vt;
  for (const outfit of outfits)
    for (const front of [true, false]) {
      const look = SWB.engine.lookFrom({ outfit, gloves: "g-bleu" });
      const rig = { ox: 0, oy: 0, sc: 1, sq: 0, hit: 0, hitDir: 0, phys: ev("newHairPhysics")() };
      rig.emo = { id: STRIP.id, t0: start, win: true };
      for (const ms of [STRIP.offR + 40, STRIP.rip - 60, STRIP.rip + 40, STRIP.slam + 40, STRIP.say + 40]) {
        ev("game").vt = start + ms;
        SWB.catalog.drawFighter(pen, rig, { x: 95, y: 90, u: 34, ground: 201 }, look, 25, front);
      }
    }
  ev("game").vt = start;
  return outfits.length;
});
check("dessinée avec toutes les tenues", drawn > 40, drawn + " tenues");

/* ---- l'annonce des K.O. groupés ---- */
const titles = await run(async () => {
  const { SWB, ev } = window.__T;
  SWB.combat.start.picked = true;
  SWB.combat.start("urban");
  const wrote = [];
  const pen = CanvasRenderingContext2D.prototype;
  const { fillText } = pen;
  pen.fillText = function (text, ...rest) {
    if (/K\.O\..*!/.test(text)) {
      const size = parseFloat(this.font.match(/([\d.]+)px/)[1]);
      wrote.push([text, this.measureText(text).width / innerWidth, size]);
    }
    return fillText.call(this, text, ...rest);
  };
  const seen = {};
  for (const n of [2, 3, 4, 5]) {
    wrote.length = 0;
    ev("game").dko = { t0: performance.now(), n };
    await new Promise((wait) => setTimeout(wait, 350));
    seen[n] = wrote.at(-1);
  }
  pen.fillText = fillText;
  return seen;
});
const said = Object.values(titles).map((title) => title?.[0]);
check(
  "chaque nombre a son annonce",
  said.join() === "DOUBLE K.O. !,TRIPLE K.O. !,QUADRUPLE K.O. !,5 K.O. D’UN COUP !",
  said.join(" "),
);
check(
  "elle tient dans l'écran",
  Object.values(titles).every((title) => title && title[1] < 0.9),
);

const incidents = await run(() => [...new Set(window.incidents)]);
check("aucun incident pendant le dessin", !incidents.length, incidents.join(" | "));
done(errors);
