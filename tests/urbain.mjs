/* L'Urbain et ses huit types : qui enchaîne, qui feinte, qui se cache, et des vagues qui avancent toujours. */
import { openGame, check, done } from "./commun.mjs";

const { page, errors } = await openGame();
const run = (fn, arg) => page.evaluate(fn, arg);
const kinds = await run(() => Object.keys(window.__T.ev("ENEMY_TYPES")));
check("huit types", kinds.length === 8, kinds.join(", "));

/* lance l'Urbain, coupe la boucle du jeu et donne de quoi faire passer le temps soi-même */
await run(() => {
  const { SWB, ev } = window.__T;
  SWB.combat.start.picked = true;
  SWB.combat.start("urban");
  const game = ev("game");
  const real = SWB.combat.updateUrban;
  SWB.combat.updateUrban = () => {};
  window.tick = (ms = 16) => {
    game.t += ms;
    game.hp = 100;
    real(ms);
  };
  /* une vague au choix, chacun déjà à sa place */
  window.wave = (n, types) => {
    const list = SWB.combat.waveList;
    if (types) SWB.combat.waveList = () => types;
    game.waveClearAt = 0;
    SWB.combat.spawnWave(n);
    SWB.combat.waveList = list;
    for (const enemy of game.enemies) {
      enemy.xf = SWB.combat.enemyHome(enemy);
      enemy.dur = 200;
    }
    return game.enemies;
  };
});

/* 1. ce que chaque type tente, vague après vague */
const habits = await run(() => {
  const { ev } = window.__T;
  const out = {};
  for (const type of Object.keys(ev("ENEMY_TYPES")))
    for (const n of [3, 9, 14, 25]) {
      const [enemy] = window.wave(n, [type, "voyou"]);
      const seen = (out[type] ??= { combos: 0, feints: 0, longest: 1, total: 0 });
      for (let k = 0; k < 400; k++) {
        const plan = window.__T.SWB.combat.planAttack(enemy);
        seen.total++;
        if (plan.combo > 1) seen.combos++;
        if (plan.feint) seen.feints++;
        seen.longest = Math.max(seen.longest, plan.combo);
      }
    }
  return out;
});
for (const [type, seen] of Object.entries(habits)) {
  check(
    `${type} : combos`,
    type === "impulsif" ? seen.combos > 900 : seen.combos === 0,
    `${seen.combos}/${seen.total}`,
  );
  check(
    `${type} : feintes`,
    type === "indecis" ? seen.feints > 600 : seen.feints === 0,
    `${seen.feints}/${seen.total}`,
  );
}
check("trois coups d'affilée au plus", habits.impulsif.longest === 3);

/* 2. les boss gardent leurs combos et leurs feintes */
const bosses = await run(() => {
  const { SWB, ev } = window.__T;
  return ev("BOSSES").map((boss) => {
    const seen = { id: boss.id, combos: 0, feints: 0 };
    for (let k = 0; k < 2000; k++) {
      const plan = SWB.combat.planAttack({ T: { ...boss, boss: true } });
      if (plan.combo > 1) seen.combos++;
      if (plan.feint) seen.feints++;
    }
    return { ...seen, comboP: boss.comboP, feintP: boss.feint * (1 - boss.comboP) };
  });
});
for (const boss of bosses)
  check(
    `boss ${boss.id} inchangé`,
    Math.abs(boss.combos / 2000 - boss.comboP) < 0.05 && Math.abs(boss.feints / 2000 - boss.feintP) < 0.05,
    `combos ${boss.combos / 20} %, feintes ${boss.feints / 20} %`,
  );

/* 3. la composition des vagues */
const waves = await run(() => {
  const { SWB, ev } = window.__T;
  const specials = Object.keys(ev("SPECIAL_TYPES"));
  return Array.from({ length: 24 }, (_, i) =>
    Array.from({ length: 60 }, () => {
      const list = SWB.combat.waveList(i + 1);
      const rare = list.filter((type) => specials.includes(type));
      return { size: list.length, rare: rare.length, unique: new Set(rare).size === rare.length };
    }),
  );
});
const rareIn = (from, to) => [...new Set(waves.slice(from - 1, to).flatMap((list) => list.map((one) => one.rare)))];
check("vagues 1 à 5 : aucun type spécial", `${rareIn(1, 5)}` === "0");
check("vagues 6 à 9 : un seul", `${rareIn(6, 9)}` === "1");
check("vagues 10 à 14 : deux", `${rareIn(10, 14)}` === "2");
check("vagues 15 et plus : trois", `${rareIn(15, 24)}` === "3");
check(
  "jamais deux fois le même type spécial, quatre ennemis dès la vague 5",
  waves.flat().every((one) => one.unique) &&
    waves
      .slice(4)
      .flat()
      .every((one) => one.size === 4),
);

/* 4. le Peureux : intouchable tant qu'il est couvert, sans déséquilibrer ; normal une fois seul */
const coward = await run(() => {
  const { SWB, ev } = window.__T;
  const game = ev("game");
  ev("save").settings.counter = "manual";
  const [cover, shy] = window.wave(7, ["voyou", "peureux"]);
  const out = { hiding: SWB.combat.isHiding(shy) };
  const strike = (enemy) => {
    Object.assign(enemy, { att: "jab", wind: 800, strike: 150, phase: "strike", start: game.t - 200, dur: 150 });
    Object.assign(game.player, { stance: "left", inputAt: game.t - 60, stunUntil: 0 });
    const clears = SWB.render.clearsStrike;
    SWB.render.clearsStrike = () => true;
    SWB.combat.resolveUrban(enemy);
    SWB.render.clearsStrike = clears;
  };
  cover.dur = shy.dur = 1e9;
  strike(shy);
  out.open = game.t < shy.openUntil;
  game.punchUntil = 0;
  SWB.combat.counter();
  out.hpHidden = shy.hp;
  out.stunned = game.t < game.player.stunUntil;
  out.dodged = shy.evadeAt === game.t;
  /* le Flow ne le vise pas non plus */
  cover.ko = true;
  window.tick();
  out.alone = !SWB.combat.isHiding(shy);
  for (let k = 0; k < 120; k++) window.tick();
  out.home = Math.abs(shy.xf - shy.slot) < 0.01 && shy.back < 0.02;
  strike(shy);
  out.openAlone = game.t < shy.openUntil;
  game.punchUntil = 0;
  SWB.combat.counter();
  out.hpAlone = shy.hp;
  return out;
});
check("Peureux couvert : caché, jamais ouvert", coward.hiding && !coward.open);
check(
  "Peureux couvert : il esquive et tu gardes l'équilibre",
  coward.dodged && !coward.stunned && coward.hpHidden === 2,
);
check("Peureux seul : il revient à sa place", coward.alone && coward.home);
check("Peureux seul : il s'ouvre et prend les coups", coward.openAlone && coward.hpAlone < 2, `${coward.hpAlone} PV`);

/* 5. le Profiteur : une durée qui varie, une accélération toujours pareille */
const snap = await run(() => {
  const { SWB, ev } = window.__T;
  const game = ev("game");
  const winds = [];
  const bursts = [];
  for (let k = 0; k < 60; k++) {
    const [enemy] = window.wave(9, ["profiteur"]);
    SWB.combat.tryAttack(enemy);
    winds.push(enemy.dur);
    const geometry = SWB.engine.playerGeometry();
    const frame = SWB.combat.enemyFrame(geometry, enemy);
    const t0 = game.t;
    let from = 0;
    for (let ms = 0; ms <= enemy.dur; ms += 4) {
      game.t = t0 + ms;
      const { glow } = SWB.engine.attackGlove(geometry, frame, enemy);
      if (!from && glow > 0.13) from = ms;
    }
    bursts.push(enemy.dur - from);
    game.t = t0;
  }
  const span = (list) => [Math.min(...list), Math.max(...list)].map(Math.round);
  return { winds: span(winds), bursts: span(bursts) };
});
check("Profiteur : attente irrégulière", snap.winds[1] - snap.winds[0] > 200, snap.winds.join(" à ") + " ms");
check("Profiteur : accélération constante", snap.bursts[1] - snap.bursts[0] <= 12, snap.bursts.join(" à ") + " ms");

/* 6. un joueur parfait traverse les vagues : jamais de blocage, jamais un coup à esquiver pendant la feinte d'un autre */
const long = await run(() => {
  const { SWB, ev } = window.__T;
  const game = ev("game");
  SWB.render.clearsStrike = () => true;
  const out = { quiet: 0, mixed: 0, attacks: 0, slowest: 0 };
  for (let n = 1; n <= 30; n++) {
    window.wave(n);
    const start = game.t;
    let last = game.t;
    while (game.wave === n && !game.waveClearAt && game.t - start < 240000) {
      game.player.inputAt = game.t - 60;
      game.player.stunUntil = 0;
      for (const enemy of game.enemies) if (enemy.feint) enemy.trapped = false;
      window.tick();
      const up = game.enemies.filter((enemy) => !enemy.ko);
      const busy = up.filter((enemy) => ["windup", "strike"].includes(enemy.phase));
      if (busy.length) {
        out.quiet = Math.max(out.quiet, game.t - last);
        last = game.t;
      }
      out.attacks += busy.filter((enemy) => enemy.start === game.t).length;
      if (
        busy.some(
          (one) => one.feint && busy.some((other) => other !== one && other.impactAt < one.start + one.dur + 300),
        )
      )
        out.mixed++;
      if (up.some((enemy) => game.t < enemy.openUntil)) {
        game.punchUntil = 0;
        SWB.combat.counter();
      }
    }
    if (!game.waveClearAt) return { ...out, stuck: n };
    out.slowest = Math.max(out.slowest, game.t - start);
  }
  return out;
});
check("trente vagues sans blocage", !long.stuck, long.stuck ? `vague ${long.stuck}` : `${long.attacks} attaques`);
check("jamais plus de 4 s sans attaque", long.quiet < 4000, `${Math.round(long.quiet)} ms`);
check("aucun coup à esquiver pendant une feinte", long.mixed === 0, `${long.mixed}`);

/* 7. les noms dans les quatre langues */
const names = await run(() => {
  const { SWB, ev } = window.__T;
  const texts = Object.values(ev("ENEMY_TYPES")).map((one) => one._fr?.name || one.name);
  for (const one of Object.values(ev("SPECIAL_TYPES"))) texts.push(one.title, one.tip);
  texts.push("PLUS OÙ SE CACHER", "Survis le plus longtemps possible aux vagues de malfrats.");
  const table = ev("TRANSLATIONS");
  return texts.filter((text) => !["en", "es", "pt"].every((code) => table[text]?.[code]));
});
check("tout est traduit en anglais, espagnol et portugais", !names.length, names.join(" | "));

/* 8. chaque type de rue et chaque boss a bien une tête, un haut et un bas */
const naked = await run(() => {
  const { SWB, ev } = window.__T;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 400;
  const pen = canvas.getContext("2d", { willReadFrequently: true });
  const legs = { "-1": { kx: 170, ky: 260, fx: 160, fy: 330 }, 1: { kx: 230, ky: 260, fx: 240, fy: 330 } };
  const missing = [];
  for (const rival of [...Object.keys(ev("ENEMY_TYPES")), ...ev("BOSSES").map((boss) => boss.id)])
    for (const part of ["mask", "vest", "legs"]) {
      pen.clearRect(0, 0, 400, 400);
      SWB.combat.drawRivalPortrait(pen, { x: 200, hy: 60, u: 80, legs }, rival, false, part, "");
      const { data } = pen.getImageData(0, 0, 400, 400);
      let painted = 0;
      for (let i = 3; i < data.length; i += 4) if (data[i] > 200) painted++;
      if (painted < 2000) missing.push(`${rival} ${part}`);
    }
  return missing;
});
check("chaque ennemi et chaque boss est habillé de la tête aux pieds", !naked.length, naked.join(", "));

const incidents = await run(() => window.swbDiagnostics());
check("aucun incident relevé", !incidents.length, JSON.stringify(incidents).slice(0, 300));
done(errors);
