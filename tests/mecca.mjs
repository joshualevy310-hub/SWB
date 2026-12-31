/* Mecca-2099 : il se porte seul, ses poings partent et reviennent, son bouclier s'ouvre ; et toutes les bulles d'emote sont traduites. */
import { openGame, check, done } from "./commun.mjs";

const { page, errors } = await openGame();
const run = (fn, arg) => page.evaluate(fn, arg);

/* ----- l'article ----- */
const item = await run(() => {
  const { SWB, ev } = window.__T;
  const mecca = ev("ITEM_BY_ID")["o-mecca"];
  const texts = [mecca.note, ev("ITEM_NOTES")[mecca.id], "Il se porte seul : ton look d’avant est revenu"];
  return {
    price: mecca.price,
    ecl: mecca.ecl,
    out: ev("isOut")(mecca),
    missing: texts.filter((text) => !["en", "es", "pt"].every((lang) => ev("TRANSLATIONS")[text]?.[lang])),
  };
});
check("une pièce Éclipse à 8 000, en boutique", item.price === 8000 && item.ecl && item.out);
check("ses textes sont traduits", !item.missing.length, item.missing.join(" | "));

/* ----- il se porte seul ----- */
const alone = await run(() => {
  const { SWB, ev } = window.__T;
  const save = ev("save");
  const OLD = { outfit: "o-cyber", gloves: "g-cyber", hair: "longs", shoes: "sh-beta" };
  for (const id of ["o-mecca", "o-ecl", "o-cyber", "g-cyber", "g-ecl", "longs", "sh-beta"]) save.owned[id] = true;
  const plain = ev("DEFAULT_SAVE").equip;
  const keys = [...Object.keys(OLD)];
  const start = () => {
    save.whole = null;
    save.equip = { ...plain, ...OLD };
    SWB.engine.persist();
  };
  const put = (pieces) => {
    Object.assign(save.equip, pieces);
    SWB.engine.persist();
    return keys.map((key) => save.equip[key]).join();
  };
  const result = {};
  start();
  result.on = put({ outfit: "o-mecca" });
  result.kept = !!save.whole;
  result.stored = JSON.parse(localStorage.getItem("stickman-esquive-v2")).whole?.outfit;
  /* une emote ou une corpulence ne le dérangent pas */
  put({ emote: "e-coeur", size: "z-grand" });
  result.still = save.equip.outfit;
  result.glove = put({ gloves: "g-ecl" });
  start();
  put({ outfit: "o-mecca" });
  result.off = put({ outfit: plain.outfit });
  put({ outfit: "o-mecca" });
  result.other = put({ outfit: "o-ecl" });
  /* même une vieille sauvegarde mélangée ne montre que lui */
  const look = SWB.engine.lookFrom({
    ...OLD,
    outfit: "o-mecca",
    aura: "a-exo",
    mask: "m-ninja",
    extra: "cape-abysses",
  });
  result.look = [look.mec, look.gfx, look.hair, look.aura, look.mask, look.extra].join();
  const bare = SWB.engine.lookFrom({ outfit: "o-mecca" });
  result.bare = [bare.mec, bare.gfx, bare.hair, bare.aura, bare.mask, bare.extra].join();
  result.bots = Array.from({ length: 4000 }, () => SWB.duel.botLook(3200)).some((bot) => bot.outfit === "o-mecca");
  return result;
});
check("il range l'ancien look", alone.on.startsWith("o-mecca,") && !alone.on.includes("g-cyber"), alone.on);
check("et le garde dans la sauvegarde", alone.kept && alone.stored === "o-cyber");
check("une emote et une corpulence passent avec lui", alone.still === "o-mecca");
check("ajouter des gants rend l'ancien look", alone.glove === "o-cyber,g-ecl,longs,sh-beta", alone.glove);
check("l'enlever aussi", alone.off === "o-cyber,g-cyber,longs,sh-beta", alone.off);
check("changer de tenue garde le reste de l'ancien look", alone.other === "o-ecl,g-cyber,longs,sh-beta", alone.other);
check("rien ne se dessine par-dessus lui", alone.look === alone.bare, alone.look);
check("seuls les joueurs le portent, jamais un bot", !alone.bots);

/* ----- ses poings, en duel ----- */
const fists = await run(() => {
  const { SWB, ev } = window.__T;
  const game = ev("game");
  window.requestAnimationFrame = () => 0;
  window.incidents = [];
  const report = SWB.engine.reportIncident;
  SWB.engine.reportIncident = (place, err) => {
    window.incidents.push(`${place} : ${err?.message}`);
    report(place, err);
  };
  /* toujours le même combat */
  let seed = 11;
  Math.random = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
  ev("save").equip = { ...ev("DEFAULT_SAVE").equip, outfit: "o-mecca" };
  game.vsKey = "normal";
  SWB.combat.start.picked = true;
  SWB.combat.start("vs");
  SWB.duel.botReact = SWB.duel.botDecide = () => {};
  const windup = SWB.combat.startWindup;
  const calm = () => {
    game.bot.queue = [];
    if (game.bot.phase !== "idle") SWB.combat.setPhase("idle", 1e9);
    Object.assign(game.bot, { start: game.t, dur: 1e9, chainLen: 1, chainPos: 0 });
  };
  SWB.combat.startWindup = calm;
  const fight = game.vs;
  fight.look = SWB.engine.lookFrom({ outfit: "o-mecca" });
  let now = performance.now() + 1e5;
  /* les feintes se mesurent au doigt : même horloge que le jeu */
  performance.now = () => now;
  const step = () => {
    game.hp = fight.botHp = 100;
    SWB.engine.frame((now += 16.7));
  };
  for (let i = 0; i < 1200 && !(fight.started && game.mode === "play"); i++) step();
  const wait = (frames) => {
    for (let i = 0; i < frames; i++) {
      calm();
      step();
    }
  };
  wait(60);
  const heard = {};
  const sound = SWB.engine.mecSound;
  SWB.engine.mecSound = (name, gain) => {
    heard[name] = (heard[name] || 0) + 1;
    return sound(name, gain);
  };
  const stateOf = (rig) => ev("mecStateOf")(rig);
  /* suit un coup : combien de temps le poing est parti, jusqu'où, et s'il est bien rentré */
  const follow = (state, frames, each) => {
    const seen = { away: 0, far: 0, slam: false, sides: new Set(), jump: 0 };
    let last = null;
    for (let i = 0; i < frames; i++) {
      each();
      step();
      const hand = [-1, 1].map((side) => state().hands[side]).find((one) => one?.gone);
      if (hand?.spot) {
        seen.away++;
        seen.sides.add(hand.side);
        seen.slam ||= !!hand.slam;
        seen.first ||= hand.spot;
        seen.far = Math.max(seen.far, Math.hypot(hand.spot.x - seen.first.x, hand.spot.y - seen.first.y));
        if (last) seen.jump = Math.max(seen.jump, Math.hypot(hand.spot.x - last.x, hand.spot.y - last.y));
        last = { ...hand.spot };
      }
    }
    return {
      ...seen,
      first: undefined,
      sides: [...seen.sides].join(),
      home: ![-1, 1].some((side) => state().hands[side]),
    };
  };
  const mine = {};
  const foe = {};
  for (const type of ["jab", "hookL", "hookR", "upper"]) {
    game.player.lastPunch = -1e9;
    wait(40);
    SWB.combat.queueAttack(type, game.t);
    mine[type] = follow(() => stateOf(game.player), 85, calm);
    wait(30);
    /* le même coup, lancé par l'adversaire */
    Object.assign(game.bot, { queue: [type], chainPos: 0, chainLen: 1 });
    windup();
    game.bot.feint = false;
    foe[type] = follow(
      () => stateOf(SWB.render.foeRig(fight.look)),
      150,
      () => game.bot.phase === "idle" && calm(),
    );
    wait(30);
  }
  /* une feinte : le poing ne part pas chercher l'adversaire, et la main rentre */
  const feint = {};
  for (const type of ["jab", "upper"]) {
    wait(90);
    SWB.combat.queueAttack(type, game.t);
    let frames = 0;
    feint[type] = follow(
      () => stateOf(game.player),
      70,
      () => {
        calm();
        if (fight.my && ++frames === 6) SWB.combat.queueAttack(type, game.t);
      },
    );
  }
  /* la garde : le bouclier s'ouvre en entier, puis se range */
  const guard = (state, up, down) => {
    let most = 0;
    wait(90);
    up();
    for (let i = 0; i < 24; i++) {
      calm();
      step();
      most = Math.max(most, state().shield);
    }
    down();
    wait(40);
    return [+most.toFixed(2), state().shield];
  };
  const shield = {
    mine: guard(
      () => stateOf(game.player),
      () => ev("guardKeyHeld = true"),
      () => ev("guardKeyHeld = false"),
    ),
    foe: guard(
      () => stateOf(SWB.render.foeRig(fight.look)),
      () => (fight.bGuard = { t0: game.t, until: game.t + 9000 }),
      () => (fight.bGuard = null),
    ),
  };
  return { mine, foe, feint, shield, heard };
});
const NAMES = { jab: "le direct", hookL: "le crochet du gauche", hookR: "le crochet du droit", upper: "l'uppercut" };
for (const [who, blows] of [
  ["joueur", fists.mine],
  ["adversaire", fists.foe],
])
  for (const [type, seen] of Object.entries(blows))
    check(
      `${who} : ${NAMES[type]} part loin et revient`,
      seen.home && seen.far > 150 && seen.away > 25 && seen.away < 60 && seen.slam === (type === "upper"),
      `${Math.round(seen.far)} px, ${seen.away} images${seen.slam ? ", par le sol" : ""}`,
    );
check(
  "le poing glisse, sans jamais sauter d'un bout à l'autre",
  Object.values(fists.mine).every((seen) => seen.jump < 75) &&
    Object.values(fists.foe).every((seen) => seen.jump < 110),
);
check(
  "une feinte n'envoie rien au loin",
  Object.values(fists.feint).every((seen) => seen.home && seen.far < 100),
  Object.values(fists.feint)
    .map((seen) => Math.round(seen.far))
    .join(" et ") + " px",
);
check(
  "le bouclier s'ouvre et se range",
  fists.shield.mine.join() === "1,0" && fists.shield.foe.join() === "1,0",
  JSON.stringify(fists.shield),
);
check(
  "il a ses bruits",
  ["launch", "slam", "dock", "shield"].every((name) => fists.heard[name] > 0),
);

/* ----- toutes les emotes, de face et de dos ----- */
const emotes = await run(() => {
  const { SWB, ev } = window.__T;
  const game = ev("game");
  const EMOTES = ev("EMOTES");
  game.mode = "menu";
  const canvas = Object.assign(document.createElement("canvas"), { width: 240, height: 340 });
  const pen = canvas.getContext("2d");
  const look = SWB.engine.lookFrom({ outfit: "o-mecca" });
  const ids = ev("ITEMS")
    .filter((one) => EMOTES[one.id])
    .map((one) => one.id);
  for (const id of ids)
    for (const front of [true, false]) {
      const t0 = game.vt + 20000;
      const rig = { ox: 0, oy: 0, sc: 1, sq: 0, hit: 0, hitDir: 0, phys: ev("newHairPhysics")(), punchK: 0 };
      Object.assign(rig, { stance: "center", emo: { id, t0, loop: true } });
      for (let i = 0; i < 12; i++) {
        game.vt = t0 + ((i + 0.5) / 12) * SWB.emotes.emoteLength(id);
        SWB.catalog.drawFighter(pen, rig, { x: 120, y: 80, u: 55, ground: 270 }, look, 16, front);
      }
    }
  return ids.length;
});
const incidents = await run(() => window.incidents);
check(
  `${emotes} emotes jouées par Mecca, sans incident`,
  emotes > 50 && !incidents.length,
  incidents.slice(0, 3).join(" | "),
);

/* ----- les bulles de toutes les emotes sont traduites ----- */
const bubbles = await run(() => {
  const { ev } = window.__T;
  const said = new Set();
  const look = (node, depth = 0) => {
    if (!node || typeof node !== "object" || depth > 5) return;
    for (const [key, value] of Object.entries(node))
      if (key === "say" && typeof value === "string") said.add(value);
      else look(value, depth + 1);
  };
  look(ev("EMOTES"));
  for (const text of Object.values(ev("EMOTE_TEXTS")))
    for (const one of [text].flat()) typeof one === "string" && said.add(one);
  /* des chiffres ou des points : les mêmes partout */
  const words = [...said].filter((text) => /\p{L}/u.test(text));
  return {
    count: words.length,
    missing: words.filter((text) => !["en", "es", "pt"].every((lang) => ev("TRANSLATIONS")[text]?.[lang])),
  };
});
check(
  `${bubbles.count} bulles d'emote traduites`,
  bubbles.count > 60 && !bubbles.missing.length,
  bubbles.missing.join(" | "),
);
done(errors);
