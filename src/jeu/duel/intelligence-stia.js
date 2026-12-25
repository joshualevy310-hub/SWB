/* Bots qui apprennent tes habitudes pendant le combat */

SWB.duel.stiaCreate = function () {
  return {
    pa: newAttackCounts(),
    last: [],
    tr: {},
    prevA: null,
    dg: newAttackCounts(),
    ht: newAttackCounts(),
    pf: newAttackCounts(),
    early: 0,
    trap: 0,
    read: 0,
    pfeint: 0,
    patk: 0,
    rt: [],
    frt: [],
    emoAt: 0,
    said: {},
    sayAt: 0,
    botStreak: 0,
    reads: 0,
    fast: 0,
    mem: 0,
  };
};

SWB.duel.stiaLevel = function (fight) {
  return !fight || fight.online || !fight.ai ? 0 : fight.d.stia != null ? fight.d.stia : 0.5;
};

SWB.duel.stiaSay = function (fight, t, s) {
  const n = fight.ai;
  if (!(n.said[t] || game.t - n.sayAt < 5000 || !fight.started)) {
    n.said[t] = 1;
    n.sayAt = game.t;
    SWB.ui.fx(SWB.duel.tagStrategy(fight, t, s), viewW / 2, viewH * 0.2, "#2de1ff", 17, 1800);
  }
};

SWB.duel.stiaReactionTime = function (fight) {
  const t = fight.ai;
  return t && t.rt.length >= 3 ? median(t.rt) : 0;
};

SWB.duel.stiaRecall = function (fight) {
  const stiaLevel = SWB.duel.stiaLevel(fight);
  const botMemory = SWB.duel.botMemory(fight, false);
  if (!stiaLevel || !botMemory || !botMemory.n) return;
  const n = fight.ai;
  const a = Math.min(1, stiaLevel + 0.2) * 0.6;
  for (const l of ["pa", "dg", "ht", "pf"])
    for (const attackType of ATTACK_TYPES) n[l][attackType] = (botMemory[l][attackType] || 0) * a;
  for (const l of ["early", "trap", "read", "pfeint", "patk"]) n[l] = (botMemory[l] || 0) * a;
  n.rt = (botMemory.rt || []).slice(-6);
  n.frt = (botMemory.frt || []).slice(-4);
  n.last = (botMemory.last || []).slice(-6);
  n.prevA = n.last[n.last.length - 1] || null;
  for (const key in botMemory.tr || {}) {
    n.tr[key] = newAttackCounts();
    for (const attackType of ATTACK_TYPES) n.tr[key][attackType] = (botMemory.tr[key][attackType] || 0) * a;
  }
  n.mem = botMemory.n;
};

SWB.duel.stiaRemember = function (fight) {
  if (!SWB.duel.stiaLevel(fight)) return;
  const t = fight.ai;
  const botMemory = SWB.duel.botMemory(fight, true);
  const n = (a, l) => {
    for (const attackType of ATTACK_TYPES)
      a[attackType] = (a[attackType] || 0) * (fight.mind46 ? 0.3 : 0.6) + (l[attackType] || 0);
  };
  n(botMemory.pa, t.pa);
  n(botMemory.dg, t.dg);
  n(botMemory.ht, t.ht);
  n(botMemory.pf, t.pf);
  for (const a of ["early", "trap", "read", "pfeint", "patk"])
    botMemory[a] = (botMemory[a] || 0) * (fight.mind46 ? 0.3 : 0.6) + (t[a] || 0);
  for (const key in t.tr) {
    botMemory.tr[key] = botMemory.tr[key] || newAttackCounts();
    n(botMemory.tr[key], t.tr[key]);
  }
  botMemory.rt = (botMemory.rt || []).concat(t.rt).slice(-12);
  botMemory.frt = (botMemory.frt || []).concat(t.frt).slice(-8);
  botMemory.last = t.last.slice(-8);
  botMemory.n++;
};

SWB.duel.stiaSeeAttack = function (fight, type, feintArmed) {
  const n = fight.ai;
  if (!SWB.duel.stiaLevel(fight)) return;
  n.patk++;
  if (feintArmed) {
    n.pfeint++;
    if (n.patk >= 6 && n.pfeint / n.patk > 0.35) {
      SWB.duel.stiaSay(fight, "pfeint", "trop de feintes : elle ne mord plus");
    }
    return;
  }
  n.pT = (n.pT || []).concat(game.t).slice(-10);
  n.pa[type]++;
  n.last.push(type);
  if (n.last.length > (fight.d.memory || 12)) {
    n.last.shift();
  }
  if (n.prevA) {
    const r = (n.tr[n.prevA] = n.tr[n.prevA] || newAttackCounts());
    r[type]++;
  }
  n.prevA = type;
  const totalAttacks2 = totalAttacks(n.pa);
  if (totalAttacks2 >= 6) {
    const r = ATTACK_TYPES.reduce((total, f) => (n.pa[f] > n.pa[total] ? f : total), "jab");
    if (n.pa[r] / totalAttacks2 > 0.4) {
      SWB.duel.stiaSay(fight, "fav", `a repéré ton coup préféré : ${ATTACK_NAMES[r]}`);
    }
  }
  if ((fight.pGapN || 0) >= 3) {
    SWB.duel.stiaSay(fight, "tempo", "a calé ton rythme, elle va t'interrompre");
  }
};

SWB.duel.stiaPredict = function (fight) {
  const t = fight.ai;
  if (!t || t.last.length < 3) return null;
  const prevA = t.prevA && t.tr[t.prevA];
  const n = prevA ? totalAttacks(prevA) : 0;
  const a = n >= 2 ? prevA : t.pa;
  let type = "jab";
  let r = 0;
  for (const attackType of ATTACK_TYPES) {
    r += a[attackType];
    if (a[attackType] > a[type]) {
      type = attackType;
    }
  }
  return r ? { type: type, p: a[type] / r } : null;
};

SWB.duel.stiaSpam = function (fight, type) {
  const last = fight.ai.last;
  return last.length >= 3 && last.slice(-3).every((n) => n === type);
};

SWB.duel.stiaDodgeChance = function (fight, attack) {
  const stiaLevel = SWB.duel.stiaLevel(fight);
  const dodgeP = fight.d.dodgeP;
  if (!stiaLevel) return dodgeP;
  const stiaPredict = SWB.duel.stiaPredict(fight);
  let l = dodgeP + 0.1 * SWB.duel.botDanger(fight);
  if (stiaPredict && stiaPredict.type === attack.type) {
    l += stiaLevel * 0.8 * Math.max(0, stiaPredict.p - 0.25);
  }
  if (SWB.duel.stiaSpam(fight, attack.type)) {
    l += stiaLevel * 0.45;
  }
  if (isSmartBot(fight) && SWB.duel.stiaSummary(fight).press) {
    l += stiaLevel * 0.12;
  }
  return Math.min(0.97, l);
};

SWB.duel.stiaForesaw = function (fight, type) {
  if (SWB.duel.stiaLevel(fight) < 0.2) return false;
  const stiaPredict = SWB.duel.stiaPredict(fight);
  return (!!stiaPredict && stiaPredict.type === type && stiaPredict.p > 0.35) || SWB.duel.stiaSpam(fight, type);
};

SWB.duel.stiaSeeDodge = function (fight, t) {
  const stiaLevel = SWB.duel.stiaLevel(fight);
  if (stiaLevel < 0.2) return;
  if (SWB.duel.stiaForesaw(fight, t.type)) {
    fight.ai.reads++;
    if (Math.random() < 0.35 + stiaLevel * 0.6) {
      fight.ctrAt = t.t0 + BOT_STRIKE.wind + BOT_STRIKE.strike + SWB.duel.botLag(true);
      fight.stiaCtr = true;
    }
    const foePosition = SWB.duel.foePosition();
    SWB.ui.fx("LU !", foePosition.x, foePosition.y - 34, "#2de1ff", 22, 700);
    if (fight.ai.reads >= 2) {
      SWB.duel.stiaSay(fight, "reads", "lit tes coups : varie !");
    }
  }
};

SWB.duel.stiaFeintFall = function (fight) {
  const stiaLevel = SWB.duel.stiaLevel(fight);
  const s = fight.ai;
  const biteP = fight.d.biteP;
  return !stiaLevel || s.patk < 4
    ? biteP
    : Math.max(0.05, biteP * (1 - stiaLevel * Math.min(0.5, (s.pfeint / s.patk) * 1.2)));
};

SWB.duel.stiaInterrupt = function (fight) {
  const stiaLevel = SWB.duel.stiaLevel(fight);
  const intr = fight.d.intr || 0;
  return stiaLevel && (fight.pGapN || 0) >= 2 ? Math.max(intr, stiaLevel * 0.7) : intr;
};

SWB.duel.stiaMirrorTick = function (fight) {
  if (!isSmartBot(fight) || !fight.ai || fight.online) return;
  const t = SWB.duel.stiaReadLevel(fight) >= 0.6 && totalAttacks(fight.ai.pa) >= 8;
  if (t && !fight.mirror) {
    fight.mirror = true;
    SWB.duel.stiaSay(fight, "mirror", "te copie : ton style, ton rythme");
  } else {
    if (!t && fight.mirror && SWB.duel.stiaReadLevel(fight) < 0.5) {
      fight.mirror = false;
    }
  }
};

SWB.duel.stiaSummary = function (fight) {
  const t = fight.ai;
  const myStats = fight.ps || {};
  const foeStats = fight.bs || {};
  if (!t) return {};
  const a = (p) => Object.values(p || {}).reduce((total, h) => total + h, 0);
  const started = fight.started && game.t - Math.max(fight.lastPAtkT || 0, fight.rStart || 0) > 3500;
  const count = (t.pT || []).filter((p) => game.t - p < 4000).length;
  const press = count >= 4;
  const poss = a(myStats.land) - (foeStats.hit || 0);
  const winded = fight.d.rank ? SWB.duel.pressureEstimate(fight) : SWB.combat.staminaWinded(fight.pAtk);
  if (started) {
    SWB.duel.stiaSay(fight, "lcaPass", "tu es passif : elle prend la possession");
  } else if (press) {
    SWB.duel.stiaSay(fight, "lcaPress", "tu presses : elle attend ton erreur pour contrer");
  } else {
    if (poss >= 4) {
      SWB.duel.stiaSay(fight, "lcaPoss", "tu mènes la possession : elle accélère les combos");
    }
  }
  return { passive: started, press: press, poss: poss, winded: winded };
};

SWB.duel.stiaPick = function (fight) {
  const stiaLevel = SWB.duel.stiaLevel(fight);
  const s = fight.ai;
  const n = fight.d;
  if (!stiaLevel) return SWB.duel.botPickAttack(n);
  if (fight.mirror && Math.random() < 0.7) {
    const totalAttacks2 = totalAttacks(s.pa);
    let c = Math.random() * totalAttacks2;
    for (const attackType of ATTACK_TYPES) {
      c -= s.pa[attackType];
      if (c <= 0) return attackType;
    }
  }
  const a = ATTACK_TYPES.reduce((total, c) => total + s.dg[c] + s.ht[c], 0);
  if (a < 4) return SWB.duel.botPickAttack(n);
  const l = {};
  let r = 0;
  let d = "jab";
  let f = -1;
  for (const attackType of ATTACK_TYPES) {
    const c = s.dg[attackType] + s.ht[attackType];
    const h = SWB.duel.botTouch(fight)[attackType];
    const g = (s.pf[attackType] + 0.3) / (s.dg[attackType] + 1);
    if (c >= 2 && h > f) {
      f = h;
      d = attackType;
    }
    l[attackType] =
      Math.max(0.03, n.weights ? n.weights[attackType] : 0.25) *
      (1 + stiaLevel * 8 * h * h) *
      (1 - stiaLevel * 0.5 * Math.min(1, g)) *
      SWB.duel.botReadsBars(fight, attackType);
    r += l[attackType];
  }
  if (f > 0.4 && a >= 6) {
    SWB.duel.stiaSay(fight, "weak", `vise ton point faible : ${ATTACK_NAMES[d]}`);
  }
  let u = Math.random() * r;
  for (const attackType of ATTACK_TYPES) {
    u -= l[attackType];
    if (u <= 0) return attackType;
  }
  return "jab";
};

SWB.duel.stiaFeintChance = function (fight) {
  const stiaLevel = SWB.duel.stiaLevel(fight);
  const s = fight.ai;
  const feint = fight.d.feint || 0;
  if (!stiaLevel) return feint;
  const a = s.trap + s.read;
  const l = (s.trap + 1) / (a + 3);
  const totalAttacks2 = totalAttacks(s.dg);
  const d = totalAttacks2 >= 4 ? s.early / totalAttacks2 : 0;
  const stiaReactionTime = SWB.duel.stiaReactionTime(fight);
  const u = stiaReactionTime && stiaReactionTime < 300 ? stiaLevel * 0.12 : 0;
  if (a >= 2 && l > 0.5) {
    SWB.duel.stiaSay(fight, "trap", "tu mords aux feintes : elle va en abuser");
  }
  if (a >= 4 && l < 0.25) {
    SWB.duel.stiaSay(fight, "read", "tu lis ses feintes : elle arrête");
  }
  return clamp(feint + stiaLevel * 0.55 * (l - 0.3) + stiaLevel * 0.35 * d + u, 0.01, 0.6);
};

SWB.duel.stiaCombo = function (fight) {
  const stiaLevel = SWB.duel.stiaLevel(fight);
  const combo = fight.d.combo || 0;
  if (!stiaLevel) return combo;
  const n = isSmartBot(fight) ? SWB.duel.stiaSummary(fight) : {};
  return Math.min(
    0.9,
    combo +
      (SWB.duel.pressureEstimate(fight) ||
      (fight.d.rank ? SWB.duel.pressureEstimate(fight) : SWB.combat.staminaWinded(fight.pAtk))
        ? stiaLevel * 0.45
        : 0) +
      (game.hp < 35 ? stiaLevel * 0.2 : 0) +
      (n.poss >= 4 ? stiaLevel * 0.15 : 0) +
      (n.passive ? stiaLevel * 0.1 : 0),
  );
};

SWB.duel.stiaWindFactor = function (fight) {
  const stiaLevel = SWB.duel.stiaLevel(fight);
  const s = fight.ai;
  if (!stiaLevel) return 1;
  const totalAttacks2 = totalAttacks(s.dg);
  const a = totalAttacks2 >= 4 ? totalAttacks(s.pf) / totalAttacks2 : 0;
  if (a > 0.45 && totalAttacks2 >= 6) {
    SWB.duel.stiaSay(fight, "timing", "tu esquives trop bien : elle casse le tempo");
  }
  const l = stiaLevel * 0.45 * a;
  return l > 0.02 ? randomBetween(1, 1 + l) : 1;
};

SWB.duel.stiaWind = function (fight, bot, s, n) {
  const stiaLevel = SWB.duel.stiaLevel(fight);
  const stiaReactionTime = SWB.duel.stiaReactionTime(fight);
  if (!stiaLevel || !stiaReactionTime || n) return s;
  if (bot.feint) {
    const r = fight.ai.frt.length >= 2 ? median(fight.ai.frt) : stiaReactionTime;
    return Math.max(s, Math.min(s * 1.2, r + 60));
  }
  return stiaReactionTime < 320 && Math.random() < stiaLevel * 0.45
    ? (fight.ai.fast++,
      fight.ai.fast >= 2 && SWB.duel.stiaSay(fight, "rt", "retient ses coups pour te faire bouger trop tôt"),
      s * randomBetween(1.15, 1.4))
    : s;
};

SWB.duel.stiaIdleFactor = function (fight) {
  const stiaLevel = SWB.duel.stiaLevel(fight);
  if (!stiaLevel || fight.d.inf) return 1;
  const s = isSmartBot(fight) ? SWB.duel.stiaSummary(fight) : {};
  return fight.mirror && fight.pGap
    ? clamp(fight.pGap / (((fight.d.idle[0] + fight.d.idle[1]) / 2) * BOT_IDLE_SCALE), 0.5, 1.6)
    : (fight.bAtk.v < 2 ? 1 + stiaLevel * 0.6 : SWB.duel.pressureEstimate(fight) ? 1 - stiaLevel * 0.5 : 1) *
        (s.passive ? 1 - stiaLevel * 0.4 : s.press ? 1 + stiaLevel * 0.3 : 1);
};

SWB.duel.stiaPunish = function (fight, bot, s) {
  const lag = SWB.duel.botLag(false);
  if (!(
    SWB.duel.stiaLevel(fight) < 0.3 ||
    bot.phase !== "idle" ||
    !SWB.combat.staminaAvailable(fight.bAtk) ||
    bot.dur - s < lag + 60
  )) {
    if (
      (fight.d.rank ? SWB.duel.pressureEstimate(fight) : SWB.combat.staminaWinded(fight.pAtk)) ||
      game.t < game.player.stunUntil
    ) {
      bot.dur = s + lag;
      SWB.duel.stiaSay(fight, "punish", "punit tes temps morts");
    }
  }
};

SWB.duel.stiaReadLevel = function (fight) {
  const stiaLevel = SWB.duel.stiaLevel(fight);
  const s = fight.ai;
  if (!stiaLevel) return 0;
  const stiaPredict = SWB.duel.stiaPredict(fight);
  const a = totalAttacks(s.dg) + totalAttacks(s.ht) + totalAttacks(s.pa);
  return Math.min(
    1,
    Math.min(1, a / 14) *
      (0.45 * (stiaPredict ? Math.min(1, stiaPredict.p * 1.6) : 0) +
        0.3 * (s.rt.length >= 3 ? 1 : s.rt.length / 3) +
        0.25 * Math.min(1, (s.trap + s.read) / 4)) *
      (0.5 + stiaLevel * 0.5),
  );
};

SWB.duel.stiaEmote = function (fight, bot, s) {
  const stiaLevel = SWB.duel.stiaLevel(fight);
  const a = fight.ai;
  if (stiaLevel < 0.3 || !fight.started || game.t - a.emoAt < 14000 || bot.dur - s < 300) return;
  const l = (fight.botHp / (fight.botMax || 100)) * 100 - game.hp;
  const r =
    a.botStreak >= 3
      ? "streak"
      : fight.justTrapped
        ? "trap"
        : l >= 30
          ? "lead"
          : a.last.length >= 6 && a.last.slice(-5).every((f) => f === a.last[a.last.length - 1])
            ? "spam"
            : null;
  if (!r || Math.random() > stiaLevel * (fight.mind46?.stance === 4 ? 0.86 : 0.6)) {
    if (r) {
      a.emoAt = game.t - 9000;
    }
    return;
  }
  const d = {
    streak: ["e-facile", "e-viens", "e-rire"],
    trap: ["e-rire", "e-tomate"],
    lead: ["e-radar", "e-ignore", "e-tomate", "e-facile"],
    spam: ["e-blabla", "e-ignore"],
  }[r];
  a.emoAt = game.t;
  a.botStreak = 0;
  fight.justTrapped = false;
  fight.foeEmo = { id: d[Math.floor(Math.random() * d.length)], t0: game.vt };
  bot.dur = s + 1700;
  fight.botOpen = game.t + 1600;
  fight.botOpenMul = 1.25;
};

const totalAttacks = (o) => ATTACK_TYPES.reduce((total, t) => total + (o[t] || 0), 0);

const median = (frt) => {
  if (!frt.length) return 0;
  const list = [...frt].sort((t, s) => t - s);
  return list[Math.floor(list.length / 2)];
};

const isSmartBot = (event) =>
  !!event &&
  (event.mind46 ||
    event.phase451 != null ||
    game.vsKey === "stia" ||
    !!event.ranked ||
    (!!event.train && (event.d.feint || 0) > 0) ||
    String(event.key).startsWith("acaexam"));
