/* Ton style de combat et la façon dont les bots s'y adaptent */

SWB.combat.playerStyle = function () {
  const fightStyle = newFightStyle();
  const style = save.style || {};
  save.style = Object.assign(fightStyle, style, {
    atk: Object.assign(fightStyle.atk, style.atk || {}),
    grades: Object.assign(fightStyle.grades, style.grades || {}),
    dirs: Object.assign(fightStyle.dirs, style.dirs || {}),
  });
  return save.style;
};

SWB.combat.dodgeFeedback = function (grade) {
  {
    const n = ITEM_BY_ID[save.equip.prem];
    if (n && n.prem && save.settings.dfx !== "off" && !(game.vs && game.vs.career && game.game === "vs")) {
      game.premFx = { t0: game.vt, k: n.prem };
    }
  }
  SFX.dodge(grade);
  game.dring = { t0: game.vt, gr: grade };
  if (game.player) {
    game.player.rxOK = game.vt;
  }
  if (grade === "just" && SWB.engine.crowdOn() && Math.random() < 0.55) {
    SFX.crowd("cheer", 0.05);
  }
  if (ignoresStyle()) return;
  const playerStyle = SWB.combat.playerStyle();
  playerStyle.grades[grade]++;
  const stance = game.player.stance;
  if (playerStyle.dirs[stance] !== undefined) {
    playerStyle.dirs[stance]++;
  }
};

SWB.combat.styleHit = function () {
  if (!ignoresStyle()) {
    SWB.combat.playerStyle().hits++;
  }
};

SWB.combat.styleFeint = function (e) {
  if (ignoresStyle()) return;
  const playerStyle = SWB.combat.playerStyle();
  if (e) {
    playerStyle.trapped++;
  } else {
    playerStyle.reads++;
  }
};

SWB.combat.styleAttack = function (atk, feintArmed) {
  if (ignoresStyle()) return;
  const playerStyle = SWB.combat.playerStyle();
  const fight = game.vs;
  playerStyle.attacks++;
  if (feintArmed) {
    playerStyle.feints++;
  } else {
    playerStyle.atk[atk]++;
  }
  if (fight.lastAtk !== undefined) {
    const gapSum = game.t - fight.lastAtk;
    if (gapSum < 3000) {
      playerStyle.gapSum += gapSum;
      playerStyle.gapN++;
      if (gapSum < 520) {
        playerStyle.chains++;
      }
    }
  }
  fight.lastAtk = game.t;
  if (!feintArmed && game.t < fight.botOpen) {
    playerStyle.counters++;
  }
  SWB.engine.persist();
};

SWB.combat.styleProfile = function () {
  const playerStyle = SWB.combat.playerStyle();
  const sumValues2 = sumValues(playerStyle.grades);
  const s = sumValues2 + playerStyle.hits;
  const n = Math.max(1, playerStyle.attacks - playerStyle.feints);
  const a = {
    agg: playerStyle.gapN ? clamp(1 - (playerStyle.gapSum / playerStyle.gapN - 350) / 1400, 0, 1) : 0,
    feint: playerStyle.attacks ? clamp(playerStyle.feints / playerStyle.attacks / 0.35, 0, 1) : 0,
    counter: playerStyle.attacks ? clamp(playerStyle.counters / n / 0.4, 0, 1) : 0,
    precision: sumValues2
      ? clamp((playerStyle.grades.just + playerStyle.grades.perfect * 0.6) / sumValues2 / 0.6, 0, 1)
      : 0,
    defense: s ? sumValues2 / s : 0,
    calm: playerStyle.trapped + playerStyle.reads ? playerStyle.reads / (playerStyle.trapped + playerStyle.reads) : 0.5,
    interrupt: playerStyle.attacks ? clamp((playerStyle.interrupts || 0) / n / 0.25, 0, 1) : 0,
  };
  const list = [
    ["Agresseur", a.agg],
    ["Feinteur", a.feint],
    ["Contreur", a.counter],
    ["Sniper de justesse", a.precision],
    ["Mur", a.defense * 0.85],
    ["Interrupteur", a.interrupt],
  ];
  if (sumValues2 && playerStyle.grades.early / sumValues2 > 0.4) {
    list.push(["Prudent", 0.8]);
  }
  list.sort((f, u) => u[1] - f[1]);
  const name = list[0][1] >= 0.45 ? list[0][0] : "Équilibré";
  return {
    m: a,
    name: name,
    desc: {
      Agresseur: "Tu attaques sans arrêt et tu enchaînes vite.",
      Feinteur: "Tu mens beaucoup : une bonne partie de tes attaques sont des feintes.",
      Contreur: "Tu attends l'erreur et tu punis juste après l'esquive.",
      "Sniper de justesse": "Tu esquives au tout dernier moment.",
      Mur: "Tu esquives presque tout, tu prends très peu de coups.",
      Interrupteur:
        "Tu frappes juste avant l'adversaire pour casser ses coups. Ton fantôme anticipe le rythme de ses adversaires.",
      Prudent: "Tu esquives tôt : c'est sûr, mais tes contres sont lisibles.",
      Équilibré: "Pas encore de signature nette. Joue plus pour la révéler.",
    }[name],
    ready: playerStyle.attacks >= 25 && sumValues2 >= 20,
    s: playerStyle,
    dod: sumValues2,
  };
};

SWB.combat.cloneDifficulty = function () {
  const styleProfile = SWB.combat.styleProfile();
  const t = styleProfile.s;
  const s = styleProfile.m;
  const n = t.gapN ? t.gapSum / t.gapN : 900;
  const sumValues2 = sumValues(t.atk);
  const weights = {};
  for (const key in t.atk) weights[key] = (t.atk[key] + 1) / (sumValues2 + 4);
  return {
    name: "Ton clone",
    wind: cloneReaction(s.agg, s.precision),
    idle: [Math.max(200, n * 0.7), Math.max(500, n * 1.3)],
    react: 380 - s.precision * 200,
    dodgeP: clamp(0.3 + s.defense * 0.6, 0.3, 0.88),
    biteP: clamp(1 - s.calm, 0.08, 0.6),
    feint: clamp(t.feints / Math.max(1, t.attacks), 0.03, 0.4),
    combo: clamp((t.chains / Math.max(1, t.attacks)) * 1.2, 0.05, 0.6),
    intr: clamp(s.interrupt * 0.7, 0, 0.7),
    ctr: clamp(s.counter * 0.7, 0, 0.7),
    dmg: 1,
    reward: 50,
    weights: weights,
  };
};

SWB.combat.adaptationNew = function () {
  return { dz: 0, feints: 0, last: "", run: 0, danceT0: 0, danceEnd: -1e9, danceOk: false, justUntil: 0 };
};

SWB.combat.adaptationSwing = function (e, last, feint) {
  return e
    ? feint
      ? (e.feints++, 1)
      : (last === e.last ? e.run++ : ((e.last = last), (e.run = 0)),
        (e.restSince = null),
        1 + 0.15 * Math.min(e.run, 2))
    : 1;
};

SWB.combat.adaptationDodged = function (e) {
  if (e) {
    SWB.combat.resetRhythm(e);
  }
  if (e) {
    e.dz = Math.min(ADAPTATION.dCap / ADAPTATION.dStep, e.dz + 1);
  }
};

SWB.combat.adaptationHurt = function (e) {
  if (e) {
    e.dz = Math.floor(e.dz / 2);
  }
};

SWB.combat.adaptationDanceTick = function (fight) {
  const t = fight.pA;
  if (!t) return;
  const emo = game.player.emo;
  const n = !!(emo && !emo.win && !emo.entry && SWB.emotes.emoteActive(emo));
  if (n && !t.danceT0) {
    t.danceT0 = game.t;
  }
  if (!n && t.danceT0) {
    if (game.t - t.danceT0 >= ADAPTATION.danceMin) {
      t.danceEnd = game.t;
      t.danceOk = true;
    }
    t.danceT0 = 0;
  }
  const a = fight.bA;
  const foeEmo = fight.foeEmo && !fight.foeEmo.entry && !fight.over && SWB.emotes.emoteActive(fight.foeEmo);
  if (a) {
    if (foeEmo && !a.danceT0) {
      a.danceT0 = game.t;
    }
    if (!foeEmo && a.danceT0) {
      if (game.t - a.danceT0 >= ADAPTATION.danceMin) {
        a.danceEnd = game.t;
        a.danceOk = true;
      }
      a.danceT0 = 0;
    }
  }
};

SWB.combat.adaptationDanceHit = function (e) {
  return e && e.danceOk && game.t - e.danceEnd <= ADAPTATION.danceWin ? ((e.danceOk = false), ADAPTATION.danceMul) : 1;
};

const newFightStyle = () => ({
  atk: { jab: 0, hookL: 0, hookR: 0, upper: 0 },
  attacks: 0,
  feints: 0,
  gapSum: 0,
  gapN: 0,
  chains: 0,
  counters: 0,
  interrupts: 0,
  grades: { early: 0, normal: 0, perfect: 0, just: 0 },
  hits: 0,
  trapped: 0,
  reads: 0,
  dirs: { left: 0, right: 0, down: 0, back: 0 },
});

const ignoresStyle = () =>
  game.free || game.tuto || game.game === "duel" || (game.vs && (game.vs.key === "clone" || game.vs.career));

const sumValues = (grades) => Object.values(grades).reduce((total, t) => total + t, 0);

const cloneReaction = (agg, precision) => clamp(620 - agg * 180 - precision * 80, 360, 620);
