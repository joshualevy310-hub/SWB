/* Réflexion des bots : choix des coups, esquive, feinte, contre */

SWB.duel.feintFallChance = function (fight) {
  if (fight.d.rank) return SWB.duel.stiaFeintFall(fight);
  const t = fight.d;
  const dodgeP = t.dodgeP || 0;
  const biteP = t.biteP || 0;
  if (!dodgeP && !biteP) return 0;
  const a = clamp(0.35 - biteP, 0.05, 0.3);
  let l = Math.min(0.85, Math.max(biteP, dodgeP * (1 - a)));
  const stiaLevel = SWB.duel.stiaLevel(fight);
  const d = fight.ai;
  if (stiaLevel && d && d.patk >= 4) {
    l *= 1 - stiaLevel * Math.min(0.45, Math.max(0, d.pfeint / d.patk - 0.2) * 1.5);
  }
  return Math.max(0.05, l);
};

SWB.duel.strikeWind = function (fight, type, s) {
  const wind = TRAINING_STRIKES[type].wind;
  return !fight.d.rank || fight.online ? wind : wind + { jab: 50, hookL: 60, hookR: 60, upper: 70 }[type];
};

SWB.duel.dodgeStops = function (chain, t) {
  return chain >= 3 || t === "just" || (chain === 2 && t === "perfect");
};

SWB.duel.breakSeries = function (fight, t) {
  if (t) {
    game.bot.queue = [];
    game.bot.cleanHits = 0;
  } else {
    fight.q = [];
    fight.chainLand = 0;
    SWB.combat.badgesControl(fight);
  }
};

/* force d'un bot classé : la ligne du rang dans RANK_BOTS (donnees/bots-et-duel.js) */
SWB.duel.competitiveRules = function (rank) {
  const level = Math.max(0, Math.min(8, rank));
  const row = RANK_BOTS[level];
  return {
    ...row,
    ...(rank > 8 ? TOP_SMURF : null),
    level: level,
    rank: Math.max(1, level),
    hp: 100,
    inf: false,
    dmg: 1,
    bRegen: STAMINA_REGEN_MS,
    wind: 220 / row.speed,
    biteP: 0.74 - 0.51 * row.skill,
    openK: 1,
    openDodge: 0,
    parry: 0.055 + 0.46 * row.skill,
    keepChain: level >= 4,
    stia: 0.15 + 0.69 * row.skill,
    reward: 0,
  };
};

SWB.duel.setupCompetitor = function (fight) {
  const t = fight.train?.type === "duel" ? fight.train.lvl : fight.key;
  if (fight.aca || !Object.hasOwn(BOTS, t)) return;
  const rank = { facile: 1, normal: 3, difficile: 5, legende: 7 }[t];
  fight.d = { ...fight.d, ...SWB.duel.competitiveRules(rank), reward: fight.d.reward };
  fight.bAtk.regen = STAMINA_REGEN_MS;
};

SWB.duel.chooseGuardTime = function (fight) {
  const skill = fight.d.skill;
  return skill == null
    ? randomBetween(BOT_GUARD.min, BOT_GUARD.max)
    : randomBetween(1150 - 850 * skill, 2050 - 1350 * skill);
};

SWB.duel.dodgeChance = function (fight, attack) {
  if (!fight.d.rank) return SWB.duel.stiaDodgeChance(fight, attack);
  const skill = fight.d.skill;
  return clamp(
    fight.d.dodgeP +
      0.1 * SWB.duel.botDanger(fight) +
      (SWB.duel.underPressure(fight) ? 0.08 + 0.04 * skill : 0) -
      (attack.adv ? 0.23 - 0.05 * skill : 0),
    0.08,
    0.88 + 0.07 * SWB.duel.readerForce(fight, "alert"),
  );
};

SWB.duel.underPressure = function (fight) {
  const t = fight.ai?.pT;
  if (!fight.d.rank || !t) return false;
  const s = fight.d.rank <= 3 ? 5 : 4;
  return t.length >= s && game.t - t[t.length - s] < (s === 5 ? 2950 : 2600);
};

SWB.duel.riposteChance = function (fight) {
  const chance = SWB.duel.underPressure(fight)
    ? 0.18 + 0.62 * fight.d.skill
    : SWB.duel.decisionWeight(fight, "counter", fight.d.ctr ?? 0.19);
  return lerp(chance, 1, 0.35 * SWB.duel.readerForce(fight, "defend"));
};

SWB.duel.abandonWindup = function (fight, bot, s) {
  if (!fight.d.rank || bot.chainPos >= 2 || bot.phase !== "windup" || fight.bAtk.v < 1) return;
  const force = SWB.duel.readerForce(fight, "defend");
  const alert = SWB.duel.readerForce(fight, "alert");
  /* lâcher sa propre feinte pour se défendre : le joueur le peut aussi */
  if (bot.feint && !(Math.random() < alert)) return;
  const n = bot.start + bot.dur - game.t;
  const a = s.t0 + SWB.duel.strikeWind(fight, s.type) + BOT_STRIKE.strike - game.t;
  /* avec la lecture, elle compte aussi le temps de sa frappe : inutile de partir si le joueur touche avant */
  if (a < 40 || (!bot.feint && n + (force ? BOT_STRIKE.strike - 20 : 0) < a)) return;
  const l =
    (SWB.duel.underPressure(fight) ? 0.14 : 0.04) +
    fight.d.skill * 0.36 +
    force * 0.35 +
    0.2 * alert +
    0.25 * SWB.duel.botCareful(fight);
  if (!(Math.random() >= l)) {
    bot.queue = [];
    bot.feint = false;
    bot.stepShot = null;
    bot.adv = false;
    SWB.combat.setPhase("recover", 160);
  }
};

SWB.duel.exposure = function (chain, t) {
  return (t ? [300, 450, 700] : [180, 300, 600])[chain - 1] ?? (t ? 300 : 180);
};

SWB.duel.observe = function (fight, type) {
  var n;
  const list = (n = fight.ai).history ?? (n.history = []);
  list.push({ type: type, at: game.t });
  if (list.length > fight.d.memory) {
    list.shift();
  }
};

SWB.duel.readPattern = function (fight) {
  const t = fight.ai.history || [];
  if (t.length < 3) return null;
  const attackCounts = newAttackCounts();
  let n = 0;
  for (let i = 0; i < t.length; i++) {
    const r = 0.84 ** (t.length - 1 - i) * (i && t[i - 1].type === t.at(-1).type ? 2 : 1);
    attackCounts[t[i].type] += r;
    n += r;
  }
  const type = ATTACK_TYPES.reduce((total, r) => (attackCounts[total] >= attackCounts[r] ? total : r));
  return { type: type, p: attackCounts[type] / n };
};

SWB.duel.pressureEstimate = function (fight) {
  if (!fight.d.rank) return fight.pAtk.v < 2;
  const t = fight.ai?.history || [];
  return (t.length >= 3 && game.t - t.at(-3).at < 2100) || game.t < (fight.observedFatigue || 0);
};

SWB.duel.readMotion = function (fight, bot, s) {
  const skill = fight.d.skill;
  const a = game.t - s.t0;
  /* un coup répété s'arme plus lentement, et ça se voit ; une feinte, elle, passe pour un vrai coup */
  const alert = SWB.duel.readerForce(fight, "alert");
  const usual = s.adv ? QUEUE_DELAY[s.type] : SWB.duel.strikeWind(fight, s.type);
  const l = (s.feint ? usual : lerp(usual, s.w, alert)) + BOT_STRIKE.strike;
  if (s.adv && fight.botStance !== "center" && ["idle", "recover"].includes(bot.phase) && !fight.bGuard) {
    SWB.duel.botSecondDodge(fight, s);
    return;
  }
  if (!s.plan) {
    s.plan = SWB.duel.readerDefend(fight, s, l);
  }
  if (!s.plan) {
    const pattern = SWB.duel.readPattern(fight);
    const committed = pattern && pattern.p > 0.5 && Math.random() < skill * pattern.p * 0.64;
    const p = !committed && Math.random() < 0.08 + 0.68 * skill ? l - bellBetween(8, 185 - 88 * skill) : a;
    s.plan = { at: s.t0 + p, guess: committed ? pattern.type : s.type, committed: committed };
  }
  if (game.t < s.plan.at) {
    s.reacted = false;
    s.reactAt = s.plan.at;
    return;
  }
  if (a >= l + 65 || bot.phase === "stagger" || game.t < fight.botOpen || s.openStart) return;
  if (fight.bGuard) {
    const bGuard = fight.bGuard;
    if (!bGuard.release && Math.random() < fight.d.parry) {
      bGuard.release = Math.max(bGuard.t0 + PARRY.minHold, s.t0 + l - bellBetween(12, 223 - 95 * skill));
    }
    return;
  }
  SWB.duel.abandonWindup(fight, bot, s);
  /* il a vu ton coup partir pendant qu'il frappait : dès que son bras a fini, il s'en occupe */
  if (["windup", "strike"].includes(bot.phase) && !bot.feint && !s.again) {
    const free = bot.start + bot.dur + (bot.phase === "windup" ? BOT_STRIKE.strike : 0) + 17;
    if (free < s.t0 + l - 20 && Math.random() < alert) {
      s.again = true;
      s.reacted = false;
      s.reactAt = Math.max(free, game.t + SWB.duel.botLag(true));
      s.plan.at = Math.min(s.plan.at, s.reactAt);
      return;
    }
  }
  if (
    ["windup", "strike"].includes(bot.phase) ||
    (bot.chainPos >= 2 && bot.phase === "follow") ||
    fight.botStance !== "center"
  )
    return;
  if (s.plan.parry) {
    if (bot.phase === "recover") {
      SWB.combat.setPhase("idle", 420);
    }
    /* garde usée : la parade dure moins longtemps, il la lâche plus près du coup */
    const early = Math.min(138 - 40 * skill, 0.75 * parryWindow(fight.bG) + 63 * (1 - skill));
    const release = s.t0 + l - bellBetween(12, early);
    fight.bGuard = { t0: game.t, until: release + 260, release: Math.max(game.t + PARRY.minHold, release) };
    return;
  }
  if (
    bot.phase === "idle" &&
    !SWB.duel.readerBluff(fight) &&
    game.t >= (fight.bGuardCd || 0) &&
    fight.bG > 0.2 &&
    Math.random() < fight.d.guardP * SWB.duel.botCover(fight)
  ) {
    fight.bGuard = { t0: game.t, until: game.t + SWB.duel.chooseGuardTime(fight) };
    return;
  }
  if (
    (fight.bAtk.v < 1 && Math.random() < 0.6 * skill) ||
    (!s.plan.committed && Math.random() >= SWB.duel.dodgeChance(fight, s) + SWB.duel.readerDodge(fight, s.plan))
  )
    return;
  const type = Math.random() < 0.16 * (1 - skill) ? ATTACK_TYPES[Math.floor(Math.random() * 4)] : s.plan.guess;
  fight.pendingWeakDodge = fight.bAtk.v < 1;
  SWB.combat.staminaUse(fight.bDef);
  SWB.duel.botMove(dodgeDirection(type));
  s.moved = true;
  if (fight.reader) {
    SWB.duel.readerTells(fight, s.plan.right);
  }
  if (Math.random() < SWB.duel.riposteChance(fight)) {
    fight.ctrAt = s.t0 + l + SWB.duel.botLag(s.foreseen) + bellBetween(0, 205 - 160 * skill);
  }
};

SWB.duel.selectedProfile = function () {
  const e = Number(save.style46);
  return Number.isInteger(e) && e >= 0 && e < STRATEGIES.length ? e : -1;
};

SWB.duel.renderProfilePicker = function () {
  SWB.duel.crestStrategy();
  SWB.duel.recordsStrategy();
  const mindEl = byId("mindPanel");
  mindEl.value = String(SWB.duel.selectedProfile());
  byId("mindHint").textContent = STRATEGIES[SWB.duel.selectedProfile()]?.[1] || "Une personnalité tirée à chaque duel.";
  byId("mindForget").hidden = !save.mem46 || !Object.keys(save.mem46).length;
};

SWB.duel.assignPersonality = function (fight) {
  if (!Object.prototype.hasOwnProperty.call(BOTS, fight.key) && fight.key !== "ranked" && fight.train?.type !== "duel")
    return;
  let selectedProfile = SWB.duel.selectedProfile();
  if (selectedProfile < 0 || fight.key === "ranked") {
    const last = SWB.duel.assignPersonality.last;
    selectedProfile = Math.floor(Math.random() * (last == null ? 7 : 6));
    if (selectedProfile >= last && last != null) {
      selectedProfile++;
    }
    SWB.duel.assignPersonality.last = selectedProfile;
  }
  fight.mind46 = {
    id: selectedProfile,
    turn: 0,
    phase: 0,
    def: 0,
    attacks: 0,
    chain: 0,
    stance: selectedProfile,
    lastChange: 0,
  };
  fight.d = { ...fight.d, hand: "amb", name: fight.d.name + " · " + STRATEGIES[selectedProfile][0] };
};

SWB.duel.botMemory = function (fight, t) {
  var n;
  if (!fight.mind46)
    return t
      ? (save.stiaMem ??
          (save.stiaMem = {
            n: 0,
            pa: newAttackCounts(),
            dg: newAttackCounts(),
            ht: newAttackCounts(),
            pf: newAttackCounts(),
            tr: {},
          }))
      : save.stiaMem;
  const s = fight.mind46.id;
  return t
    ? ((n = save.mem46 ?? (save.mem46 = {}))[s] ??
        (n[s] = {
          n: 0,
          pa: newAttackCounts(),
          dg: newAttackCounts(),
          ht: newAttackCounts(),
          pf: newAttackCounts(),
          tr: {},
        }))
    : save.mem46?.[s];
};

SWB.duel.planAttack = function (fight) {
  const t = fight.mind46;
  const s = fight.d;
  const n = fight.bAtk.v;
  const pressureEstimate = SWB.duel.pressureEstimate(fight);
  const counterHit = fight.counterHit || fight.preshot;
  const r = fight.botHp <= fight.botMax * 0.38;
  if (t.id === 5 && (!t.turn || t.turn - t.lastChange >= 4)) {
    const k =
      (fight.ps.guards || 0) > t.def + 1
        ? 4
        : fight.ps.dmg > t.pain + 12
          ? 3
          : pressureEstimate
            ? 1
            : t.turn % 8
              ? 2
              : 0;
    t.stance = k === t.stance ? (k + 1) % 5 : k;
    t.lastChange = t.turn;
    t.def = fight.ps.guards || 0;
    t.pain = fight.ps.dmg;
  }
  const stance = t.stance;
  const f = t.turn++;
  const last = fight.ai.last.slice(-3);
  const p = fight.botHp > game.hp + 8 && fight.endAt - game.t < 12000;
  const c = game.t - (fight.lastPAtkT || fight.rStart || 0) > 2400;
  t.conserve = stance === 3 && p;
  t.impatient = stance === 1 && c;
  t.patient = stance === 2 && !!fight.pGap && f % 3 === 1;
  t.copy =
    t.id === 5 &&
    f % 4 === 3 &&
    last.length === 3 &&
    n >= 6 &&
    new Set(last).size > 1 &&
    last.every((k) => ATTACK_TYPES.includes(k));
  const h = (stance === 1 && f % 3 === 2) || (stance === 6 && !r && f % 3 === 1);
  const stiaCombo = SWB.duel.stiaCombo(fight);
  const stiaFeintChance = SWB.duel.stiaFeintChance(fight);
  let y = 1;
  let v = false;
  if (!counterHit) {
    const k = [0.055, h ? -0.31 : 0.32, 0.015, n >= 5 ? 0.19 : -0.34, -0.055, 0, r ? 0.32 : -0.08][stance];
    const L = [0.035, -0.07, 0.07, 0.02, 0.09, 0, r ? -0.12 : 0.05][stance];
    v = n >= 2 && Math.random() < clamp(stiaFeintChance + L * SWB.duel.decisionBias(fight), 0.025, 0.5) && !t.wasFake;
    if (!v && Math.random() < clamp(stiaCombo + k * SWB.duel.decisionBias(fight) + 0.065, 0.08, 0.82)) {
      y = Math.random() < Math.min(0.55, stiaCombo * 0.65 + 0.09) ? 3 : 2;
    }
  }
  if (s.rank) {
    if (s.rank < 3) {
      y = Math.min(2, y);
    }
    if (r && Math.random() < (1 - s.skill) * 0.32) {
      y = 2;
      v = false;
    }
  }
  if (n < (s.rank ? 2 + 2 * s.skill : 4) || h) {
    y = 1;
  }
  /* en danger, le bot lucide n'ouvre plus par une série : elle le laisserait à découvert */
  if (!counterHit && Math.random() < SWB.duel.botCareful(fight)) {
    y = 1;
  }
  if (stance === 3 && (n < 6 || t.conserve)) {
    y = 1;
  }
  t.wasFake = v;
  const A = () => SWB.duel.stiaPick(fight);
  let S = A();
  if (stance === 0 && f % 3 === 0) {
    S = "jab";
  }
  if (stance === 0 && f % 3 === 1 && n >= 5) {
    S = t.previous === "hookR" ? "hookL" : t.previous === "hookL" || f % 2 ? "hookR" : "hookL";
  }
  if (stance === 1 && f % 3 === 2) {
    S = t.previous === "hookL" ? "hookR" : t.previous === "hookR" ? "hookL" : "jab";
  }
  if (stance === 1 && f % 3 === 0) {
    S = f % 6 === 0 ? "jab" : f % 4 === 1 ? "hookR" : "hookL";
  }
  if (stance === 2 && counterHit) {
    S = n >= 5 && (pressureEstimate || fight.pVuln) ? "upper" : t.previous === "jab" ? A() : "jab";
  }
  if (stance === 3 && n <= 4) {
    S = "jab";
  }
  if (stance === 4 && v) {
    S = t.previous || S;
  }
  if (stance === 6 && r && f % 2 === 0) {
    S = Math.random() < 0.58 ? "upper" : A();
  }
  if (s.rank && t.previous && !counterHit && Math.random() < 0.25 * (1 - s.skill)) {
    S = t.previous;
  }
  /* le coup que le joueur a le plus de mal à éviter passe avant les goûts du bot */
  if (s.rank && Math.random() < 0.15 + 0.6 * s.skill) {
    S = SWB.duel.readerTarget(fight, "");
  }
  if (SWB.duel.underPressure(fight)) {
    if (Math.random() < 0.6 + 0.35 * s.skill) {
      y = 1;
      v = false;
    }
    if (counterHit && Math.random() < 0.65 && t.previous !== "jab") {
      S = "jab";
    }
  }
  if (s.rank) {
    const skill = s.skill;
    const L = fight.endAt - game.t < 11500;
    const R = fight.botHp - game.hp;
    if (Math.random() < skill) {
      if (p && n < 6) {
        y = 1;
        v = false;
      } else {
        if ((pressureEstimate || (L && R < 0)) && n >= 5 && !counterHit) {
          y = n >= 7 && Math.random() < 0.35 ? 3 : 2;
          v = false;
        }
      }
      if (
        !counterHit &&
        totalAttacks(fight.ai.dg) >= 3 &&
        totalAttacks(fight.ai.pf) / totalAttacks(fight.ai.dg) > 0.5 &&
        n >= 3 &&
        Math.random() < 0.48
      ) {
        y = 1;
        v = false;
        S = f % 2 ? "jab" : "hookR";
      } else if (SWB.duel.botSeesGuard(fight) && n >= 3) {
        S = "upper";
      } else {
        if (
          !counterHit &&
          !pressureEstimate &&
          n >= 3 &&
          fight.ai.pf &&
          totalAttacks(fight.ai.pf) >= 3 &&
          Math.random() < 0.32
        ) {
          v = true;
          y = 1;
        }
      }
    }
  }
  const list = [S];
  for (let i = 1; i < y; i++) {
    const L = list[i - 1];
    const R = L === "hookL" ? "hookR" : L === "hookR" || f % 2 ? "hookL" : "hookR";
    list.push(
      stance === 1 && i === 2
        ? "jab"
        : stance === 0 || stance === 1
          ? R
          : stance === 6 && r && i === y - 1
            ? "upper"
            : A(),
    );
  }
  if (t.copy && !counterHit && !v) {
    list.splice(0, list.length, ...last);
  }
  let x = 0;
  for (const [k, L] of list.entries()) {
    if (s.rank && k && list[k] === list[k - 1]) {
      list[k] = L === "jab" ? "hookL" : "jab";
    }
    x += SWB.combat.strikeCost(list[k]) + (k === 2 ? 0.5 : 0);
    if (k && x > n - (stance === 3 ? 1 : 0)) {
      list.length = k;
      break;
    }
  }
  t.previous = S;
  t.lastBurst = list.length > 1;
  return { attacks: list, feint: v };
};

SWB.duel.restThreshold = function (fight) {
  const t = fight.mind46;
  /* en danger, il garde de quoi esquiver deux fois de plus */
  const spare = 1.6 * SWB.duel.botCareful(fight);
  return spare + (fight.d.rank ? 1 + 2 * fight.d.skill + (t?.stance === 3 ? 0.35 : 0) : t?.stance === 3 ? 3.35 : 2.5);
};

SWB.duel.trackStrategy = function (fight, judge, judge2) {
  var l;
  if (!fight.mind46 || !BOTS[fight.key] || fight.quit || !fight.started || game.free || game.tuto) return;
  const n = fight.key + "-" + fight.mind46.id;
  const a = (l = save.record46 ?? (save.record46 = {}))[n] ?? (l[n] = { w: 0, d: 0, l: 0 });
  a[judge2 ? "d" : judge ? "w" : "l"]++;
};

SWB.duel.recordsStrategy = function () {
  const historyEl = byId("mindHistory");
  const value = byId("mindLevel").value;
  historyEl.innerHTML = STRATEGIES.map(([s], index) => {
    const a = save.record46?.[value + "-" + index];
    return `<div class="${index === SWB.duel.selectedProfile() ? "chosen" : ""}"><span>${s}</span><b>${a ? Number(a.w) + " V · " + Number(a.d) + " N · " + Number(a.l) + " D" : "–"}</b></div>`;
  }).join("");
};

SWB.duel.crestStrategy = function () {
  const [e, t] = STRATEGY_CRESTS[SWB.duel.selectedProfile() + 1];
  byId("mindCrest").setAttribute("d", t);
  byId("mindPanel").closest(".mindPanel").style.setProperty("--mind-ink", e);
};

SWB.duel.tagStrategy = function (fight, t, s) {
  if (!fight.mind46) return "STIA · " + s;
  const n = {
    mem: "Mémoire active",
    lcaPass: "Prend l’initiative",
    lcaPress: "Attend le contre",
    lcaPoss: "Prépare une série",
    pfeint: "Repère tes feintes",
    tempo: "A calé ton rythme",
    reads: "Anticipe tes coups",
    mirror: "Imite ton style",
    trap: "Teste tes réflexes",
    read: "Réduit ses feintes",
    timing: "Change de tempo",
    rt: "Retarde sa frappe",
    punish: "Saisit l’ouverture",
  };
  return STRATEGIES[fight.mind46.id][0] + " · " + (n[t] || s);
};

SWB.duel.botThink = function (e) {
  SWB.wardrobe.eliteHammer(game.vs);
  if (game.vs && game.vs.online) return SWB.duel.netBot();
  const fight = game.vs;
  const bot = game.bot;
  const n = game.t - bot.start;
  const a = fight.d;
  const l = isBeginner() && !fight.train && !a.rank ? 1.3 : 1;
  if (
    a.rank &&
    !fight.noDef &&
    bot.phase === "idle" &&
    !fight.bGuard &&
    !bot.queue.length &&
    !fight.ctrAt &&
    fight.botStance === "center" &&
    game.t >= fight.botOpen &&
    game.t >= (fight.nextFlinch || 0)
  ) {
    fight.nextFlinch = game.t + 460;
    if (
      fight.my &&
      !fight.my.resolved &&
      game.t - fight.my.t0 > Math.max(100, SWB.duel.botLag(false)) &&
      fight.bAtk.v >= 1 &&
      Math.random() < (SWB.duel.underPressure(fight) ? 0.08 : 0.3) * (1 - a.skill) ** 2
    ) {
      SWB.combat.staminaUse(fight.bDef);
      SWB.duel.botMove(["left", "right", "back", "down"][Math.floor(Math.random() * 4)]);
      fight.my.reacted = true;
      fight.my.moved = true;
      fight.bs.flinch = (fight.bs.flinch || 0) + 1;
    }
  }
  SWB.duel.readerTick(fight, e);
  if (fight.ctrAt && a.rank && game.t > fight.ctrAt + 300) {
    fight.ctrAt = 0;
  }
  if (fight.noAtk && bot.phase === "idle") {
    SWB.combat.botGuardTick(fight, bot, n, e);
    SWB.training.academyBotTick(fight, bot, n);
    bot.dur = n + 1000000;
    fight.ctrAt = 0;
    bot.queue = [];
    return;
  }
  try {
    SWB.duel.stiaMirrorTick(fight);
  } catch (err) {
    SWB.engine.reportIncident("duel.botThink.1", err);
  }
  if (
    bot.phase === "windup" &&
    !bot.feint &&
    !bot.burst &&
    !bot.advChk &&
    isSmartBot(fight) &&
    bot.chainPos === 0 &&
    bot.chainLen === 1 &&
    n >= bot.dur * (bot.turnAt ??= bellBetween(0.42, 0.74)) &&
    n < bot.dur * 0.78 &&
    game.t >= (fight.bAdvNext || 0) &&
    fight.bAtk.v >= 2 &&
    ((bot.advChk = true),
    Math.random() <
      (bot.change != null
        ? +bot.change
        : SWB.duel.decisionWeight(
            fight,
            "switch",
            fight.d.rank
              ? fight.d.advP +
                  (totalAttacks(fight.ai.dg) >= 3 && totalAttacks(fight.ai.pf) / totalAttacks(fight.ai.dg) > 0.5
                    ? 0.34 * fight.d.skill
                    : 0)
              : (fight.d.advP ?? SWB.duel.stiaLevel(fight) * 0.12),
          )))
  ) {
    const r = COUNTER_OF[bot.att];
    if (r && !bot.weak && fight.bAtk.v + (bot.paid || 0) >= 1 + SWB.combat.strikeCost(r)) {
      fight.bs.advanced = (fight.bs.advanced || 0) + 1;
      SWB.stats.botShotTelemetry(fight, bot.att, "tries", -1);
      SWB.stats.botShotTelemetry(fight, r, "tries");
      /* changer de coup lui demande deux appuis, comme au joueur : pendant ce temps son bras quitte le premier geste */
      const presses = bellBetween(...BOT_HUMAN.click) + bellBetween(...BOT_HUMAN.click);
      bot.swap = { at: game.t, ms: presses + 60, glove: bot.shown, pose: SWB.render.transfer(true) };
      bot.adv = true;
      bot.att = r;
      bot.side = ATTACKS[r].side;
      bot.dur = n + presses + QUEUE_DELAY[r];
      bot.wind = bot.dur;
      SWB.combat.staminaUse(fight.bAtk, 1 + SWB.combat.strikeCost(r) - (bot.paid || 0));
      fight.bAdvNext = game.t + (bot.change ? 1500 : 4000);
      bot.trapped = false;
      bot.dodged = false;
      fight.bs.adv = (fight.bs.adv || 0) + 1;
      const foePosition = SWB.duel.foePosition();
      SWB.ui.fx("FEINTE AVANCÉE", foePosition.x, foePosition.y - 34, "#2de1ff", 18, 600);
    }
  }
  if (!fight.online)
    try {
      SWB.combat.botGuardTick(fight, bot, n, e);
      SWB.training.academyBotTick(fight, bot, n);
    } catch (err) {
      SWB.engine.reportIncident("duel.botThink.2", err);
    }
  if (bot.phase === "idle" && !fight.online) {
    SWB.duel.stiaEmote(fight, bot, n);
    SWB.duel.stiaPunish(fight, bot, n);
    if (fight.ai.mem && !fight.ai.said.mem && fight.started) {
      SWB.duel.stiaSay(fight, "mem", `se souvient de toi (${fight.ai.mem} combat${fight.ai.mem > 1 ? "s" : ""})`);
    }
  }
  if (
    bot.phase === "idle" &&
    !fight.bGuard &&
    SWB.duel.stiaInterrupt(fight) &&
    fight.pGap &&
    n < bot.dur &&
    !fight.preTried &&
    !bot.queue.length &&
    SWB.combat.staminaAvailable(fight.bAtk) &&
    fight.botStance === "center" &&
    game.t >= fight.botOpen &&
    !SWB.duel.botBusy(fight)
  ) {
    const r = (SWB.duel.readerForce(fight, "time") && SWB.duel.readerNext(fight)) || fight.lastPAtkT + fight.pGap;
    const d = a.rank ? a.wind + BOT_STRIKE.strike : a.wind * l * BOT_WIND_SCALE + 170;
    if (game.t >= r + 90 - d) {
      fight.preTried = true;
      if (
        game.t <= r + 60 &&
        Math.random() <
          SWB.duel.decisionWeight(fight, "interrupt", SWB.duel.stiaInterrupt(fight)) * SWB.duel.readerCut(fight)
      ) {
        bot.dur = n;
        fight.preshot = true;
        if (fight.reader) {
          fight.reader.tally.cut++;
        }
      }
    }
  }
  if (
    bot.phase === "idle" &&
    !fight.bGuard &&
    fight.ctrAt &&
    game.t >= fight.ctrAt &&
    (fight.online || !SWB.duel.botBusy(fight))
  ) {
    fight.ctrAt = 0;
    if (SWB.combat.staminaAvailable(fight.bAtk) && !bot.queue.length) {
      bot.dur = n;
      fight.counterHit = true;
    }
  }
  if (
    bot.phase === "idle" &&
    n >= bot.dur &&
    !fight.online &&
    !bot.queue.length &&
    !fight.counterHit &&
    !fight.preshot &&
    fight.bAtk.v < SWB.duel.restThreshold(fight)
  ) {
    bot.dur = n + 200;
  }
  if (
    bot.phase === "idle" &&
    n >= bot.dur &&
    !bot.queue.length &&
    !fight.counterHit &&
    !fight.preshot &&
    (SWB.duel.readerHolds(fight) || SWB.duel.readerYields(fight))
  ) {
    bot.dur = n + 60;
  }
  /* il vient de lâcher sa garde pour parer : il ne frappe pas avant d'avoir paré */
  if (a.rank && bot.phase === "idle" && n >= bot.dur && game.t < (fight.bParryUntil || 0)) {
    bot.dur = n + 20;
  }
  if (
    bot.phase === "idle" &&
    n >= bot.dur &&
    !fight.online &&
    SWB.duel.botBusy(fight) &&
    (!fight.my.reacted || fight.my.resolved) &&
    !bot.queue.length
  ) {
    bot.dur = n + 40;
  }
  if (
    bot.phase === "idle" &&
    n >= bot.dur &&
    SWB.duel.underPressure(fight) &&
    !bot.queue.length &&
    !fight.counterHit &&
    !fight.preshot &&
    SWB.duel.botBusy(fight)
  ) {
    bot.dur = n + 40;
  }
  if (bot.phase === "idle" && !fight.bGuard && n >= bot.dur)
    if (
      bot.queue.length ||
      ((SWB.combat.staminaAvailable(fight.bAtk) || (a.rank && fight.counterHit)) &&
        (fight.botStance === "center" || fight.counterHit) &&
        game.t >= fight.botOpen)
    ) {
      if (!bot.queue.length) {
        if (fight.aca === "a-combo") {
          const g = [
            ["jab", "hookL", "hookR"],
            ["hookR", "jab", "upper"],
            ["hookL", "hookR", "jab"],
          ];
          bot.queue.push(...g[fight.lesson485 || 0]);
          fight.lesson485 = ((fight.lesson485 || 0) + 1) % g.length;
          fight.fake46 = false;
        } else if (fight.mind46) {
          const reads = Math.random() < SWB.duel.readerForce(fight, "attack") * 1.1;
          const planAttack = reads ? SWB.duel.readerAttack(fight) : SWB.duel.planAttack(fight);
          bot.queue.push(...planAttack.attacks);
          fight.fake46 = planAttack.feint;
          fight.change = reads ? planAttack.change : null;
        } else if (isSmartBot(fight) && !fight.preshot && !fight.counterHit && a.burst && Math.random() < a.burst) {
          const g = 2 + (Math.random() < 0.55 ? 1 : 0) + (Math.random() < 0.25 ? 1 : 0);
          for (let i = 0; i < g; i++) bot.queue.push(SWB.duel.stiaPick(fight) + "*");
          bot.queue.push(SWB.duel.stiaPick(fight) + "!");
        } else {
          const stiaCombo = SWB.duel.stiaCombo(fight);
          const b = a.chain3
            ? 3
            : Math.min(
                Math.max(1, Math.floor(fight.bAtk.v / 2)),
                fight.preshot || fight.counterHit
                  ? 1
                  : 1 + (Math.random() < stiaCombo ? 1 + (Math.random() < stiaCombo * 0.6 ? 1 : 0) : 0),
              );
          for (let i = 0; i < b; i++) {
            let stiaPick = SWB.duel.stiaPick(fight);
            if (a.alt && i > 0) {
              const A = bot.queue[i - 1];
              if (A === "hookL") {
                stiaPick = "hookR";
              } else {
                if (A === "hookR") {
                  stiaPick = "hookL";
                }
              }
            }
            bot.queue.push(stiaPick);
          }
        }
        if (!bot.queue.some((g) => /[*!]$/.test(g)))
          for (let i = 1; i < bot.queue.length; i++) {
            if (bot.queue[i] === bot.queue[i - 1]) {
              bot.queue[i] = bot.queue[i] === "jab" ? "hookL" : "jab";
            }
          }
        bot.chainLen = bot.queue.length;
        bot.chainPos = -1;
      }
      if (
        a.rank &&
        bot.chainPos === 1 &&
        bot.queue.length &&
        (fight.bAtk.v - SWB.combat.cost(fight.bA, bot.queue[0], 3) < 0 ||
          (fight.bAtk.v < 4 && fight.pG > 0.4 && game.hp > 9 && Math.random() < 0.25 + a.skill * 0.65))
      ) {
        bot.queue = [];
        SWB.combat.setPhase("recover", 120);
        return;
      }
      /* il ne se jette pas dans la suite de sa série si, contre ce joueur, elle ne passe jamais */
      if (a.rank && bot.chainPos >= 0 && Math.random() < SWB.duel.readerStops(fight)) {
        bot.queue = [];
        SWB.combat.setPhase("recover", 120);
        return;
      }
      bot.chainPos++;
      if (!bot.chainPos) {
        bot.cleanHits = 0;
      }
      bot.transferFrom = bot.chainPos ? SWB.render.transfer(true) : null;
      let r = bot.queue.shift();
      const d = r.endsWith("*");
      const f = r.endsWith("!");
      r = r.replace(/[*!]$/, "");
      bot.stepShot = null;
      if (fight.counterHit) {
        fight.botStance = "center";
        fight.botStanceUntil = 0;
      }
      if (fight.counterHit) {
        bot.feint = false;
      }
      bot.att = r;
      bot.side = ATTACKS[bot.att].side;
      bot.burst = d || f;
      bot.feint = fight.mind46
        ? !!(fight.fake46 && bot.chainPos === 0)
        : d ||
          (isSmartBot(fight) &&
            !f &&
            !fight.preshot &&
            !fight.counterHit &&
            bot.chainLen === 1 &&
            (fight.bait || Math.random() < SWB.duel.stiaFeintChance(fight)));
      fight.bait = false;
      fight.bRun = 0;
      if (bot.feint) {
        fight.bFeintRun = (fight.bFeintRun || 0) + 1;
      } else {
        if (!d) {
          fight.bFeintRun = 0;
        }
      }
      const endSpent = bot.feint ? (fight.bFeintRun >= 2 ? 2 : 1) : SWB.combat.cost(fight.bA, r, bot.chainPos + 1);
      bot.weak = !fight.bAtk.free481 && fight.bAtk.v < endSpent;
      if (bot.weak && bot.chainPos > 0) {
        bot.queue = [];
        SWB.combat.setPhase("recover", 220);
        return;
      }
      if (bot.weak) {
        bot.queue = [];
      }
      fight.bParryUntil = 0;
      bot.paid = d ? 0 : Math.min(endSpent, fight.bAtk.v);
      if (!d) {
        SWB.combat.staminaUse(fight.bAtk, endSpent);
      }
      if (bot.feint && fight.bFeintRun >= 3) {
        const foePosition = SWB.duel.foePosition();
        SWB.ui.fx("FEINTE ?", foePosition.x, foePosition.y - 20, COLORS.muted, 18, 600);
        bot.trapped = false;
        bot.tell = true;
      } else bot.tell = false;
      if (bot.feint) {
        fight.bs.feint++;
      } else {
        fight.bs.atk++;
        SWB.stats.botShotTelemetry(fight, bot.att, "tries");
      }
      if (!bot.feint && !d && bot.chainLen > 1 && bot.chainPos >= 1) {
        const foePosition = SWB.duel.foePosition();
        SWB.ui.fx(`COMBO ×${bot.chainPos + 1}`, foePosition.x, foePosition.y - 34, "#ff8a7a", 20, 500);
      }
      bot.trapped = false;
      bot.dodged = false;
      bot.rtDone = false;
      bot.strike = a.strike && fight.phase451 != null ? a.strike : 170;
      const counterHit = bot.chainPos > 0 || fight.preshot || fight.counterHit || d || f;
      const c = d ? 1 : SWB.combat.adaptationSwing(fight.bA, r, bot.feint);
      bot.adp = 1;
      let h;
      if (a.rank) {
        bot.strike = BOT_STRIKE.strike;
        h =
          (((bot.feint ? 360 : SWB.duel.strikeWind(fight, r, !!bot.stepShot)) * a.wind) / 220) *
          (bot.chainPos === 1 ? 0.9 : 1) *
          c;
      } else {
        h =
          a.wind *
          (fight.train || fight.aca || bot.feint ? 1 : TRAINING_STRIKES[r].wind / 220) *
          l *
          (counterHit ? BOT_WIND_SCALE : 1) *
          c;
        if (fight.phase451 == null && isSmartBot(fight) && !d) {
          h = SWB.duel.stiaWind(fight, bot, h, d) * SWB.duel.stiaWindFactor(fight);
        }
      }
      bot.adv = false;
      bot.swap = null;
      bot.advChk = false;
      bot.turnAt = null;
      bot.change = fight.change;
      bot.stiaCtr = !!(fight.counterHit && fight.stiaCtr);
      fight.stiaCtr = false;
      SWB.combat.setPhase("windup", Math.round(SWB.training.windupDuration(fight, h) * (bot.weak ? 1.6 : 1)));
      if (bot.weak) {
        fight.bAtk.creditUntil = game.t + bot.dur + bot.strike + 160;
      }
      fight.preshot = false;
      fight.counterHit = false;
      fight.bLastAct = game.t;
    } else {
      bot.dur += 150;
    }
  else if (bot.phase === "windup" && n >= bot.dur) {
    if (bot.feint && a.rank) {
      SWB.duel.botFeint();
      SWB.duel.readerLearns(fight, bot.trapped);
      if (a.rank && bot.trapped && fight.bAtk.v >= 1 && Math.random() < a.skill) {
        bot.queue = [];
        fight.ctrAt = game.t + SWB.duel.botVary(145);
      }
      SWB.combat.setPhase("recover", fight.ctrAt && bot.trapped ? 135 : bot.queue.length ? 110 : 260);
    } else if (bot.feint) {
      SWB.combat.setPhase("fstrike", bot.queue.length ? 110 : bot.strike + 150);
    } else {
      SWB.combat.setPhase("strike", bot.strike);
    }
  } else if (bot.phase === "fstrike" && n >= bot.dur) {
    SWB.duel.botFeint();
    SWB.combat.setPhase("recover", bot.queue.length ? 60 : 200);
  } else if (bot.phase === "strike" && n >= bot.dur) {
    SWB.duel.fightResolve();
    if (game.mode === "play" && bot.phase === "strike") {
      SWB.combat.setPhase(
        "follow",
        bot.queue.length && !fight.aca ? SWB.duel.botVary(a.rank ? 155 - 85 * a.skill : 155) : 200,
      );
    }
  } else if (bot.phase === "follow" && n >= bot.dur)
    SWB.combat.setPhase(
      "recover",
      bot.queue.length && !fight.aca ? SWB.duel.botVary(a.rank ? 125 - 95 * a.skill : 125) : 160,
    );
  else if (bot.phase === "recover" && n >= bot.dur) {
    if (a.tired && !bot.queue.length && fight.bAtk.v < 1) {
      fight.botOpen = game.t + 1100;
      fight.botOpenMul = 1.5;
      const botFrame = SWB.engine.botFrame(SWB.engine.playerGeometry());
      SWB.ui.fx("ESSOUFFLÉ", botFrame.x + fight.fst.ox, botFrame.hy - botFrame.u * 1.2, COLORS.gold, 22, 800);
    }
    if (fight.stiaExploit && !bot.queue.length) {
      fight.stiaExploit = false;
      SWB.combat.setPhase("idle", 90);
    } else {
      SWB.combat.setPhase(
        "idle",
        bot.queue.length
          ? SWB.duel.botVary(a.rank ? 80 - 60 * a.skill : 80)
          : SWB.duel.botPause(fight) *
              BOT_IDLE_SCALE *
              l *
              SWB.duel.decisionWeight(fight, "rest", SWB.duel.stiaIdleFactor(fight)) *
              SWB.duel.readerPace(fight),
      );
    }
  } else {
    if (bot.phase === "stagger" && n >= bot.dur) {
      SWB.combat.setPhase("idle", randomBetween(Math.max(450, a.idle[0]), a.idle[1] + 350) * l);
      fight.bait = Math.random() < 0.35;
      if (Math.random() < 0.3) {
        SWB.duel.botMove("back");
      }
    }
  }
};

SWB.duel.botMistake = function (attack) {
  const fight = game.vs;
  if (fight.noDef || !SWB.combat.staminaAvailable(fight.bDef) || Math.random() > (1 - fight.d.dodgeP) * 0.45) return;
  SWB.combat.staminaUse(fight.bDef);
  const list = ["left", "right", "down", "back"].filter((n) => n !== dodgeDirection(attack.type));
  SWB.duel.botMove(list[Math.floor(Math.random() * list.length)]);
};

SWB.duel.botMove = function (dodgeDirection) {
  SWB.combat.noteDodge(game.vs, true, !!game.vs.pendingWeakDodge);
  game.vs.pendingWeakDodge = false;
  game.vs.botStance = dodgeDirection;
  game.vs.botStanceUntil = game.t + 480;
};

SWB.duel.botReact = function (e) {
  const fight = game.vs;
  const bot = game.bot;
  if (fight.noDef) return;
  if (SWB.training.drillTraining(fight) && !e.openStart && game.t >= fight.botOpen && !e.adv) {
    if (e.feint && e.tell) return;
    SWB.duel.botMove(dodgeDirection(e.type));
    if (e.feint) {
      e.bit = true;
    } else {
      e.moved = true;
    }
    return;
  }
  if (SWB.training.drillTraining(fight) && e.adv) {
    fight.botStance = "center";
    return;
  }
  if (fight.d.rank && !fight.aca) return SWB.duel.readMotion(fight, bot, e);
  SWB.duel.abandonWindup(fight, bot, e);
  if (
    bot.phase === "windup" ||
    bot.phase === "strike" ||
    (bot.chainPos >= 2 && bot.phase === "follow") ||
    bot.phase === "stagger" ||
    game.t < fight.botOpen ||
    e.openStart ||
    (!fight.d.rank && SWB.combat.staminaWinded(fight.bAtk))
  )
    return;
  if (
    SWB.duel.underPressure(fight) &&
    bot.phase === "idle" &&
    fight.botStance === "center" &&
    !fight.bGuard &&
    game.t >= (fight.bGuardCd || 0) &&
    guardLevel(fight, "b") > 0.2 &&
    Math.random() < 0.42
  ) {
    fight.bGuard = { t0: game.t, until: game.t + SWB.duel.chooseGuardTime(fight) };
    bot.dur = Math.max(bot.dur, game.t - bot.start + 180);
    return;
  }
  const dodgeDirection2 = dodgeDirection(e.type);
  /* une feinte trop fraîche est encore un vrai coup pour ses yeux */
  if (e.feint && !(game.t - e.feintAt < SWB.duel.botLag(false))) {
    if (fight.d.rank && fight.bGuard) {
      if (
        !e.tell &&
        game.t - fight.bGuard.t0 >= PARRY.minHold &&
        Math.random() < botParryChance(fight) * SWB.duel.feintFallChance(fight)
      ) {
        fight.bGuard = null;
        fight.bGuardCd = game.t + 1500;
        fight.bGOff = game.t;
        e.bit = true;
        SWB.ui.fx("PARADE DANS LE VIDE", viewW * 0.5, viewH * 0.33, COLORS.gold, 16, 600);
      }
      return;
    }
    if (!e.tell && SWB.combat.staminaAvailable(fight.bDef) && Math.random() < SWB.duel.feintFallChance(fight)) {
      SWB.combat.staminaUse(fight.bDef);
      SWB.duel.botMove(dodgeDirection2);
      e.bit = true;
    }
    return;
  }
  if (
    !fight.bGuard &&
    (fight.d.rank || SWB.combat.staminaAvailable(fight.bDef)) &&
    Math.random() < SWB.duel.dodgeChance(fight, e)
  ) {
    fight.pendingWeakDodge = fight.bDef.v < 1;
    SWB.combat.staminaUse(fight.bDef);
    if (!fight.d.rank) {
      SWB.combat.staminaGain(fight.bAtk, 0.5);
      SWB.combat.staminaWhiff(fight.pAtk);
    }
    SWB.duel.botMove(dodgeDirection2);
    e.moved = true;
    {
      const a = (e.w || BOT_STRIKE.wind) + BOT_STRIKE.strike;
      const l = a - (game.t - e.t0);
      if (l / a > 0.55) {
        fight.bs.dEarly = (fight.bs.dEarly || 0) + 1;
      } else {
        if (l < 60) {
          fight.bs.dFine = (fight.bs.dFine || 0) + 1;
        }
      }
    }
    if ((fight.mind46 || fight.d.ctr) && Math.random() < SWB.duel.riposteChance(fight)) {
      fight.ctrAt = e.t0 + BOT_STRIKE.wind + BOT_STRIKE.strike + SWB.duel.botLag(e.foreseen);
    }
    SWB.duel.stiaSeeDodge(fight, e);
    if (fight.d.rank && fight.ctrAt) {
      fight.ctrAt = e.t0 + e.w + BOT_STRIKE.strike + SWB.duel.botLag(e.foreseen);
    }
  } else {
    if (!e.feint) {
      SWB.duel.botMistake(e);
    }
  }
};

SWB.duel.botFeint = function () {
  const fight = game.vs;
  const bot = game.bot;
  const botFrame = SWB.engine.botFrame(SWB.engine.playerGeometry());
  if (!(!bot.trapped && SWB.combat.applyGuardFeint(fight))) {
    if (!bot.trapped && fight.parryAt && game.t - fight.parryAt <= PARRY.feintWin) {
      bot.trapped = true;
      fight.parryAt = 0;
      SWB.ui.fx("PARADE DANS LE VIDE", viewW / 2, viewH * 0.56, COLORS.red, 18, 800);
    }
    if (bot.trapped && fight.mind46?.stance === 4 && fight.bAtk.v >= 2 && Math.random() < 0.7) {
      bot.queue.push(bot.att === "hookR" ? "hookL" : "hookR");
      bot.chainLen = 2;
    }
    if (bot.trapped) {
      if (fight.d.rank) {
        fight.parryAt = 0;
        fight.step50 = null;
        fight.guard = null;
        SWB.duel.breakSeries(fight, false);
      }
      fight.pBitAt = game.t;
      fight.bAtk.v = Math.min(fight.bAtk.max, fight.bAtk.v + 1);
      SWB.combat.staminaUse(fight.pDef, 1);
      fight.pVuln = true;
      fight.bFeintRun = 0;
      SWB.combat.trapped(botFrame.x + fight.fst.ox, botFrame.hy - botFrame.u * 1.2);
      fight.ps.trapped++;
      fight.bs.feintTrap++;
      SWB.training.trainingTip("trap", "Piégé par une feinte : un vrai coup a un armé plus long");
      if (fight.ai) {
        fight.ai.trap++;
        if (SWB.duel.stiaLevel(fight) > 0.3 && !bot.queue.length) {
          fight.stiaExploit = true;
          fight.justTrapped = true;
        }
      }
    } else if (fight.d.rank) {
      SWB.duel.readerMark(fight, "lured");
      SWB.duel.breakSeries(fight, true);
      SWB.combat.styleFeint(false);
      SWB.combat.staminaGain(fight.pDef);
      SWB.combat.staminaUse(fight.bAtk, 0.5);
      SWB.ui.fx("FEINTE LUE", botFrame.x + fight.fst.ox, botFrame.hy - botFrame.u * 1.2, COLORS.gold, 20);
      SWB.progress.addDaily("feints");
    } else if (bot.queue.length) {
      SWB.combat.styleFeint(false);
      SWB.ui.fx("FEINTE", botFrame.x + fight.fst.ox, botFrame.hy - botFrame.u * 1.2, COLORS.muted, 18, 380);
    } else {
      SWB.combat.styleFeint(false);
      SWB.combat.staminaGain(fight.pDef);
      SWB.combat.staminaUse(fight.bAtk, 1);
      fight.botOpen = game.t + 400;
      fight.botOpenMul = 1.2;
      SWB.ui.fx("FEINTE LUE", botFrame.x + fight.fst.ox, botFrame.hy - botFrame.u * 1.2, COLORS.gold, 22);
      SWB.training.academyEvent("read");
      SWB.progress.addDaily("feints");
      SWB.training.trainingTip("read", "Bien lu : tu n’as pas bougé sur la feinte, il est ouvert");
      fight.ps.botFeintRead++;
      if (fight.ai) {
        fight.ai.read++;
      }
    }
  }
};

SWB.duel.botPickAttack = function (e) {
  if (!e.weights) return ["jab", "hookL", "hookR", "upper"][Math.floor(Math.random() * 4)];
  let roll = Math.random();
  for (const key in e.weights) {
    roll -= e.weights[key];
    if (roll <= 0) return key;
  }
  return "jab";
};

const TRAINING_STRIKES = {
  jab: { pos: "back", wind: 180 },
  hookL: { pos: "left", wind: 220 },
  hookR: { pos: "right", wind: 220 },
  upper: { pos: "down", wind: 280 },
};

const newAttackCounts = () => ({ jab: 0, hookL: 0, hookR: 0, upper: 0 });

const STRATEGIES = [
  ["Technicien", "Sonde au direct et alterne les côtés. Casse son rythme avant son deuxième coup."],
  ["Bagarreur", "Presse par rafales puis reprend son souffle. Réponds après la série."],
  ["Punisseur", "Cherche le contre et les interruptions. Varie tes temps d’arrêt."],
  ["Calculateur", "Garde une réserve de souffle. Fais-lui dépenser sa garde avec une feinte."],
  ["Provocateur", "Montre de fausses ouvertures. Attends que son poing parte vraiment."],
  ["Caméléon", "Change de plan après plusieurs échanges. Alterne pression et patience."],
  ["Desperado", "Observe au début et engage davantage quand il est blessé. Garde du souffle pour la fin."],
];

const STRATEGY_CRESTS = [
  ["#ffc774", "M6 9h6l12 14h6m-5-5 5 5-5 5M6 23h6L24 9h6m-5-5 5 5-5 5"],
  ["#6bdaf6", "M17 3v7m0 14v7M3 17h7m14 0h7M17 7a10 10 0 1 0 .1 0M17 15v4m-2-2h4"],
  ["#ff875a", "M6 7l9 10-9 10m12-20 9 10-9 10"],
  ["#fdbe61", "M5 10h14a10 10 0 0 1 0 20h-5M12 3l-7 7 7 7m9-1-6 7"],
  ["#6fe7c5", "M17 3 6 8v9q0 8 11 14 11-6 11-14V8ZM12 17l4 4 6-8"],
  ["#ec91da", "M4 9q13 5 26 0l-2 12-6 5-5-5-5 5-6-5ZM10 15l4 2m10-2-4 2"],
  ["#b2acff", "M28 12a12 12 0 1 0 1 8M23 12h6V6m-9 16a6 6 0 1 1 2-7l-4 3"],
  ["#ff767b", "M19 3 7 19h9l-2 12 13-17h-9Z"],
];
