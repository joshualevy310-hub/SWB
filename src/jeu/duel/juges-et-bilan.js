/* Bilan coup par coup et vote des trois juges */

SWB.duel.reportSideNew = function () {
  return {
    parry: 0,
    att: 0,
    hit: 0,
    dmg: 0,
    dodge: 0,
    fine: 0,
    early: 0,
    taken: 0,
    feint: 0,
    feintOk: 0,
    quick: 0,
    combo: 0,
    streak: 0,
    streakMax: 0,
    streaks3: 0,
    rep: 0,
    repMax: 0,
    lastType: "",
    repRun: 0,
    passive: 0,
    audace: 0,
    pretent: 0,
    emotes: 0,
    dom: 0,
    cornered: 0,
    react: [],
    byType: { jab: 0, hookL: 0, hookR: 0, upper: 0 },
    punish: 0,
    clutch: 0,
    calmMax: 0,
    lastTaken: 0,
    winded: 0,
    out: 0,
    inter: 0,
    comboHit: 0,
    lead: 0,
    first: 0,
    behind: 0,
    feintRead: 0,
  };
};

SWB.duel.reportNew = function () {
  return {
    p: SWB.duel.reportSideNew(),
    b: SWB.duel.reportSideNew(),
    poss: 0,
    ev: [],
    prev: null,
    lastDodge: { p: -1e9, b: -1e9 },
    lastAct: { p: 0, b: 0 },
    emo: { p: null, b: null },
    curl: { p: 0, b: 0 },
    winA: { p: 0, b: 0 },
    winD: { p: 0, b: 0 },
    winT: 0,
    t: 0,
  };
};

SWB.duel.reportCounts = function (fight) {
  const myStats = fight.ps;
  const foeStats = fight.bs;
  const n = (a) => Object.values(a || {}).reduce((total, r) => total + r, 0);
  return {
    pInt: myStats.interrupts || 0,
    bInt: fight.cuts || 0,
    bFine: foeStats.dFine || 0,
    bEarly: foeStats.dEarly || 0,
    pRead: myStats.botFeintRead || 0,
    pT: n(myStats.tries),
    pL: n(myStats.land),
    pDg: myStats.dodged,
    pOK: n(myStats.dodgeOK),
    pFine: (myStats.dodgeOK.perfect || 0) + (myStats.dodgeOK.just || 0),
    pEarly: myStats.dodgeOK.early || 0,
    pTk: myStats.taken,
    pDmg: myStats.dmg,
    bDmg: myStats.dmgTaken,
    pF: myStats.feint,
    pFB: myStats.feintBit,
    bA: foeStats.atk,
    bH: foeStats.hit,
    bD: foeStats.dodges,
    bF: foeStats.feint || 0,
    bFT: foeStats.feintTrap || 0,
    tries: Object.assign({}, myStats.tries),
    pE: game.player.emo && !game.player.emo.win && !game.player.emo.entry ? game.player.emo.t0 : null,
    bE: fight.foeEmo ? fight.foeEmo.t0 : null,
  };
};

SWB.duel.reportEvent = function (lca, who, s, n) {
  const merged = Object.assign({ t: lca.t, r: (game.vs && game.vs.round) || 1, who: who, k: s }, n || {});
  lca.ev.push(merged);
  if (lca.ev.length > 600) {
    lca.ev.shift();
  }
  return merged;
};

SWB.duel.reportHit = function (lca, t) {
  const s = lca[t];
  const n = lca[t === "p" ? "b" : "p"];
  const a = t === "p" ? "b" : "p";
  s.hit++;
  s.streak = 0;
  n.streak++;
  n.streakMax = Math.max(n.streakMax, n.streak);
  if (n.streak === 3) {
    n.streaks3++;
  }
  n.calmMax = Math.max(n.calmMax, lca.t - n.lastTaken);
  n.lastTaken = lca.t;
  {
    const fight = game.vs;
    if (
      fight &&
      (t === "p"
        ? game.bot.phase === "stagger" || game.t < (fight.botOpen || 0) || SWB.combat.staminaWinded(fight.bAtk)
        : game.t < game.player.stunUntil || SWB.combat.staminaWinded(fight.pAtk))
    ) {
      s.punish++;
      SWB.duel.reportEvent(lca, t, "punish");
    }
  }
  if (lca.t - lca.lastDodge[t] < 900) {
    s.quick++;
    s.react.push(lca.t - lca.lastDodge[t]);
  }
  for (const l of ["p", "b"]) {
    const r = lca.emo[l];
    if (!(!r || lca.t - r.t > 1600 || r.done)) {
      if (l === t) {
        lca[l].audace++;
        r.done = true;
        SWB.duel.reportEvent(lca, l, "audace");
      } else {
        lca[l].pretent++;
        r.done = true;
        SWB.duel.reportEvent(lca, l, "pretent");
      }
    }
  }
  lca.poss = clamp(lca.poss + (t === "p" ? 0.22 : -0.22), -1, 1);
  lca.lastAct[t] = lca.t;
};

SWB.duel.reportDodge = function (lca, who) {
  const s = lca[who];
  s.dodge++;
  if ((who === "p" && lca.poss < -0.3) || (who === "b" && lca.poss > 0.3)) {
    s.clutch++;
    SWB.duel.reportEvent(lca, who, "clutch");
  }
  s.streak = 0;
  lca.lastDodge[who] = lca.t;
  lca.poss = clamp(lca.poss + (who === "p" ? 0.08 : -0.08), -1, 1);
  const n = lca.emo[who];
  if (n && !n.done && lca.t - n.t < 1600) {
    s.audace++;
    n.done = true;
    SWB.duel.reportEvent(lca, who, "audace");
  }
};

SWB.duel.reportTick = function (fight, t) {
  if (!fight.started || fight.over) return;
  const lca = fight.lca || (fight.lca = SWB.duel.reportNew());
  lca.t = SWB.training.activeFightTime(fight);
  const reportCounts = SWB.duel.reportCounts(fight);
  const prev = lca.prev || reportCounts;
  lca.prev = reportCounts;
  const l = (r) => (reportCounts[r] || 0) - (prev[r] || 0);
  for (let i = 0; i < l("pT"); i++) {
    let d = "";
    for (const u of ATTACK_SEQUENCE) {
      if ((reportCounts.tries[u] || 0) > (prev.tries[u] || 0)) {
        d = u;
      }
    }
    const f = lca.p;
    f.att++;
    if (d) {
      f.byType[d]++;
      if (d === f.lastType) {
        f.repRun++;
        if (f.repRun === 3) {
          f.rep++;
        }
      } else {
        f.lastType = d;
        f.repRun = 0;
      }
      f.repMax = Math.max(f.repMax, f.repRun + 1);
    }
    lca.lastAct.p = lca.t;
    lca.winA.p++;
    lca.poss = clamp(lca.poss + 0.03, -1, 1);
    SWB.duel.reportEvent(lca, "p", "att", { ty: d });
  }
  for (let i = 0; i < l("bA"); i++) {
    if (game.bot.att && lca.b.byType[game.bot.att] !== undefined) {
      lca.b.byType[game.bot.att]++;
    }
    lca.b.att++;
    lca.lastAct.b = lca.t;
    lca.winA.b++;
    lca.poss = clamp(lca.poss - 0.03, -1, 1);
    SWB.duel.reportEvent(lca, "b", "att");
  }
  for (let i = 0; i < l("pL"); i++) {
    SWB.duel.reportHit(lca, "p");
    SWB.duel.reportEvent(lca, "p", "hit");
  }
  for (let i = 0; i < l("bH"); i++) {
    SWB.duel.reportHit(lca, "b");
    SWB.duel.reportEvent(lca, "b", "hit");
    if ((game.bot.chainPos || 0) >= 1) {
      lca.b.comboHit++;
    }
  }
  if (!lca.firstDone && (lca.p.hit || lca.b.hit)) {
    lca.firstDone = true;
    lca[lca.p.hit ? "p" : "b"].first = 1;
    SWB.duel.reportEvent(lca, lca.p.hit ? "p" : "b", "first");
  }
  lca.b.fine += Math.max(0, l("bFine"));
  lca.b.early += Math.max(0, l("bEarly"));
  lca.p.inter = reportCounts.pInt;
  lca.b.inter = reportCounts.bInt;
  lca.p.feintRead = reportCounts.pRead;
  lca.b.feintRead = Math.max(0, reportCounts.pF - reportCounts.pFB - (fight.my?.feint && !fight.my.resolved ? 1 : 0));
  lca.p.parry = fight.ps.parry || 0;
  lca.b.parry = fight.bs.parry || 0;
  {
    const fight = game.vs;
    const d = Math.max(0, game.hp) - Math.max(0, fight.botHp);
    lca.p.lead = Math.max(lca.p.lead, d);
    lca.b.lead = Math.max(lca.b.lead, -d);
    if (d <= -20) {
      lca.p.behind = 1;
    }
    if (d >= 20) {
      lca.b.behind = 1;
    }
    if (SWB.combat.staminaWinded(fight.pAtk)) {
      lca.p.winded += t;
    }
    if (SWB.combat.staminaWinded(fight.bAtk)) {
      lca.b.winded += t;
    }
    if (game.player.stance !== "center") {
      lca.p.out += t;
    }
    if (fight.botStance !== "center") {
      lca.b.out += t;
    }
    if (fight.ps.comboFull > (lca.pCF || 0)) {
      lca.p.comboHit += (fight.ps.comboFull - (lca.pCF || 0)) * 2;
      lca.pCF = fight.ps.comboFull;
    }
  }
  for (let i = 0; i < l("pOK"); i++) {
    SWB.duel.reportDodge(lca, "p");
    lca.winD.p++;
    SWB.duel.reportEvent(lca, "p", "dodge");
  }
  lca.p.fine += Math.max(0, l("pFine"));
  lca.p.early += Math.max(0, l("pEarly"));
  for (let i = 0; i < l("bD"); i++) {
    SWB.duel.reportDodge(lca, "b");
    lca.winD.b++;
    SWB.duel.reportEvent(lca, "b", "dodge");
  }
  lca.p.taken = reportCounts.pTk;
  lca.b.taken = reportCounts.pL;
  lca.p.dmg = reportCounts.pDmg;
  lca.b.dmg = reportCounts.bDmg;
  lca.p.feint = reportCounts.pF;
  lca.p.feintOk = reportCounts.pFB;
  lca.b.feint = reportCounts.bF;
  lca.b.feintOk = reportCounts.bFT;
  if (reportCounts.pE && reportCounts.pE !== prev.pE) {
    lca.emo.p = { t: lca.t, done: false };
    lca.p.emotes++;
    SWB.duel.reportEvent(lca, "p", "emote");
  }
  if (reportCounts.bE && reportCounts.bE !== prev.bE) {
    lca.emo.b = { t: lca.t, done: false };
    lca.b.emotes++;
    SWB.duel.reportEvent(lca, "b", "emote");
  }
  lca.poss *= Math.exp(-t / 5000);
  if (lca.poss > 0.18) {
    lca.p.dom += t;
  } else {
    if (lca.poss < -0.18) {
      lca.b.dom += t;
    }
  }
  if (lca.poss > 0.5) {
    lca.b.cornered += t;
  } else {
    if (lca.poss < -0.5) {
      lca.p.cornered += t;
    }
  }
  if (lca.t - lca.winT > 8000) {
    for (const r of ["p", "b"]) {
      if (lca.winD[r] >= 2 && lca.winA[r] === 0) {
        lca[r].passive++;
        SWB.duel.reportEvent(lca, r, "passif");
      }
    }
    lca.winT = lca.t;
    lca.winA = { p: 0, b: 0 };
    lca.winD = { p: 0, b: 0 };
  }
};

SWB.duel.reportSnapshot = function (lca) {
  return JSON.parse(JSON.stringify({ p: lca.p, b: lca.b, t: lca.t }));
};

SWB.duel.reportRound = function (lca, t, s) {
  const n = lca[s];
  const a = lca.r1 ? lca.r1[s] : null;
  if (t === 1) return a || n;
  if (!a) return SWB.duel.reportSideNew();
  const l = {};
  const r = { calmMax: 1, lead: 1, behind: 1 };
  for (const key in n) l[key] = typeof n[key] == "number" && !r[key] ? n[key] - (a[key] || 0) : n[key];
  l.lastTaken = Math.max(0, n.lastTaken - lca.r1.t);
  l.byType = Object.fromEntries(ATTACK_SEQUENCE.map((d) => [d, Math.max(0, n.byType[d] - a.byType[d])]));
  l.react = n.react.slice(a.react.length);
  l.calmMax = Math.min(Math.max(0, lca.t - lca.r1.t), n.calmMax > a.calmMax ? n.calmMax : 0);
  return l;
};

SWB.duel.criteriaRival = function (index, lca, s) {
  const n = lca[s];
  const a = s === "p" ? "b" : "p";
  const l = lca[a];
  const r = Math.max(1, lca.t);
  const d = r / 60000;
  if (index === 0)
    return {
      "coups placés": n.hit * 3,
      "volume offensif": Math.min(n.att, n.hit * 3 + 2) * 0.48,
      dégâts: n.dmg * 0.15,
      précision: (n.hit / Math.max(4, n.att)) * 7,
      combos: n.comboHit * 1.5,
      initiative: n.first * 2,
      "équilibre entre esquive et attaque": -Math.max(0, n.dodge - n.att) * 1.5,
      "temps hors action": (-n.out / 1000) * 0.3,
    };
  if (index === 1)
    return {
      "défense réussie": ((n.dodge + (n.parry || 0) + 2) / (n.dodge + (n.parry || 0) + n.taken + 4)) * 24,
      parades: Math.min(5, n.parry || 0) * 1.25,
      "esquives de justesse": n.fine * 2,
      anticipation: n.early * 1.5,
      "temps de réaction": Math.max(0, 700 - averageReaction(n)) / 50,
      "feintes réussies": n.feintOk * 2.5,
      "lecture des feintes": n.feintRead * 1.5,
      "temps sans encaisser": Math.min(15, longestCalm(n, lca) / 1000) * 0.35,
      "moins de coups encaissés": -n.taken * 1.5,
      "gestion du souffle": (-n.winded / 1000) * 0.5,
    };
  const reportRound = SWB.duel.reportRound(lca, 1, s);
  const reportRound2 = SWB.duel.reportRound(lca, 2, s);
  const reportRound3 = SWB.duel.reportRound(lca, 1, a);
  const reportRound4 = SWB.duel.reportRound(lca, 2, a);
  const adaptationentrelesrounds =
    lca.r1 && lca.t > lca.r1.t
      ? (reportRound.taken <= reportRound3.taken ? 2 : 0) +
        ((reportRound2.hit - reportRound4.hit) * lca.r1.t > (reportRound.hit - reportRound3.hit) * (lca.t - lca.r1.t)
          ? 4
          : 0)
      : 0;
  return {
    "exploitation des ouvertures": n.punish * 3,
    "réactions sous pression": n.clutch * 2.5,
    interruptions: n.inter * 2.5,
    variété: attackVariety(n) * 8,
    "adaptation entre les rounds": adaptationentrelesrounds,
    remontée: n.behind && n.lead >= 10 ? 5 : 0,
    audace: Math.min(n.audace, 2) * 1.5,
    "provocations sanctionnées": -n.pretent * 4,
    "séries encaissées": -n.streaks3 * 3,
    répétitions: -n.rep * 2,
    passivité: -n.passive * 3,
    "gestion du souffle": (-n.winded / 1000) * 0.6,
    domination: (n.dom / r) * 8,
    "écart de touches": (n.hit - l.hit) * 0.4,
  };
};

SWB.duel.judgeScore = function (index, reportRoundLoser, s) {
  return Object.values(SWB.duel.criteriaRival(index, reportRoundLoser, s)).reduce((total, a) => total + a, 0);
};

SWB.duel.reasonRival = function (card, lca) {
  if (card.w === 0.5) return "Écart inférieur à 1,5 point. Vote nul.";
  const criteriaRival = SWB.duel.criteriaRival(card.j, lca, "p");
  const criteriaRival2 = SWB.duel.criteriaRival(card.j, lca, "b");
  const a = (r) => (criteriaRival[r] - criteriaRival2[r]) * (card.w === 1 ? 1 : -1);
  const l = Object.keys(criteriaRival).sort((r, d) => a(d) - a(r))[0];
  return (
    (card.w === 1 ? "Ton avantage" : "Avantage adverse") +
    " · " +
    l +
    " (+" +
    a(l).toLocaleString("fr-FR", { maximumFractionDigits: 2 }) +
    " pts)"
  );
};

SWB.duel.judgeCards = function (reportRoundLoser) {
  const list = JUDGES.map((judge, index) => {
    const judgeScore = SWB.duel.judgeScore(index, reportRoundLoser, "p");
    const judgeScore2 = SWB.duel.judgeScore(index, reportRoundLoser, "b");
    const p = (g, b) => {
      const y = g - b;
      return Math.abs(y) < 1.5 ? [10, 10] : y > 0 ? [10, 9 - (y > 15 ? 1 : 0)] : [9 - (y < -15 ? 1 : 0), 10];
    };
    const [c, h] = p(judgeScore, judgeScore2);
    return {
      j: index,
      a: Math.round(judgeScore * 10) / 10,
      b: Math.round(judgeScore2 * 10) / 10,
      pp: c,
      bb: h,
      w: c > h ? 1 : h > c ? 0 : 0.5,
    };
  });
  const count = list.filter((r) => r.w === 1).length;
  const count2 = list.filter((r) => r.w === 0).length;
  const res = count > count2 ? 1 : count2 > count ? 0 : 0.5;
  const label =
    res === 0.5
      ? "match nul"
      : (count === 3 || count2 === 3
          ? "décision unanime"
          : count + count2 === 3
            ? "décision partagée"
            : "décision majoritaire") + ` ${Math.max(count, count2)}-${Math.min(count, count2)}`;
  return { cards: list, res: res, label: label };
};

SWB.duel.reportRoundLoser = function (lca, t) {
  const s = { p: SWB.duel.reportRound(lca, t, "p"), b: SWB.duel.reportRound(lca, t, "b"), ev: lca.ev };
  s.t = t === 1 ? (lca.r1 ? lca.r1.t : lca.t) : Math.max(1, lca.t - (lca.r1 ? lca.r1.t : 0));
  return s;
};

SWB.duel.judgeRounds = function (fight) {
  const lca = fight.lca;
  if (!lca) return [];
  const list = [];
  const n = lca.r1 ? 2 : 1;
  for (let i = 1; i <= n; i++) {
    const reportRoundLoser = SWB.duel.reportRoundLoser(lca, i);
    const judgeCards = SWB.duel.judgeCards(reportRoundLoser);
    judgeCards.r = i;
    judgeCards.partial = i === n && !fight.judge && (fight.botHp <= 0 || game.hp <= 0);
    judgeCards.dur = reportRoundLoser.t;
    list.push(judgeCards);
  }
  return list;
};

SWB.duel.fightJudges = function (fight) {
  const lca = fight.lca || (fight.lca = SWB.duel.reportNew());
  lca.t = SWB.training.activeFightTime(fight);
  fight.judge = Object.assign(SWB.duel.judgeCards(lca), { t0: game.vt });
  SWB.duel.fightEnd("judges");
};

SWB.duel.drawJudges = function () {
  const fight = game.vs;
  if (!fight) return;
  const t = false;
  const judge = fight.judge;
  if (!judge || game.mode !== "over") return;
  const n = (game.vt - judge.t0) / 1000;
  if (n > 4.2) return;
  const pen = ctx;
  const alpha = clamp(n * 3, 0, 1) * clamp((4.2 - n) * 3, 0, 1);
  pen.save();
  pen.globalAlpha = alpha;
  pen.fillStyle = "rgba(6,8,16,.82)";
  pen.fillRect(0, viewH * 0.16, viewW, viewH * 0.5);
  SWB.render.drawText(
    t ? "ROUND 1 · DÉCISION DES JUGES" : "DÉCISION DES JUGES",
    viewW / 2,
    viewH * 0.22,
    Math.min(30, viewW * 0.07),
    COLORS.gold,
  );
  const r = Math.min(viewW * 0.29, 150);
  const d = (viewW - r * 3) / 4;
  judge.cards.forEach((card, index) => {
    if (!(n > 0.5 + index * 0.7)) return;
    const c = d + index * (r + d);
    const h = viewH * 0.27;
    const g = viewH * 0.27;
    const judge = JUDGES[index];
    pen.fillStyle = "rgba(20,28,52,.95)";
    pen.strokeStyle = judge.c;
    pen.lineWidth = 2;
    pen.beginPath();
    pen.roundRect(c, h, r, g, 12);
    pen.fill();
    pen.stroke();
    pen.textAlign = "center";
    pen.fillStyle = judge.c;
    pen.font = `800 ${Math.round(r * 0.12)}px "Barlow Condensed", sans-serif`;
    pen.fillText(judge.n.toUpperCase(), c + r / 2, h + g * 0.16);
    pen.fillStyle = "#aab6cc";
    pen.font = `700 ${Math.round(r * 0.09)}px "Barlow Condensed", sans-serif`;
    pen.fillText(judge.s, c + r / 2, h + g * 0.28);
    pen.font = `400 ${Math.round(r * 0.26)}px "Bebas Neue", "Barlow Condensed", sans-serif`;
    pen.fillStyle = card.w === 1 ? "#7fd6ff" : "#cfd6e2";
    pen.fillText(String(card.pp), c + r * 0.3, h + g * 0.62);
    pen.fillStyle = "#aab6cc";
    pen.fillText("-", c + r / 2, h + g * 0.62);
    pen.fillStyle = card.w === 0 ? "#ff8a7a" : "#cfd6e2";
    pen.fillText(String(card.bb), c + r * 0.7, h + g * 0.62);
    pen.font = `800 ${Math.round(r * 0.1)}px "Barlow Condensed", sans-serif`;
    pen.fillStyle = card.w === 1 ? "#7fd6ff" : card.w === 0 ? "#ff8a7a" : "#cfd6e2";
    pen.fillText(card.w === 1 ? "POUR TOI" : card.w === 0 ? "POUR LUI" : "ÉGALITÉ", c + r / 2, h + g * 0.86);
  });
  if (n > 2.7) {
    SWB.render.drawText(
      t
        ? (judge.res === 1 ? "ROUND 1 POUR TOI · " : judge.res === 0 ? "ROUND 1 POUR LUI · " : "ROUND 1 NUL · ") +
            judge.label.toUpperCase()
        : judge.res === 1
          ? "TU GAGNES · " + judge.label.toUpperCase()
          : judge.res === 0
            ? "IL GAGNE · " + judge.label.toUpperCase()
            : "MATCH NUL",
      viewW / 2,
      viewH * 0.61,
      Math.min(t ? 19 : 22, viewW * 0.05),
      judge.res === 1 ? COLORS.gold : judge.res === 0 ? COLORS.red : COLORS.text,
    );
  }
  pen.restore();
};

SWB.duel.drawReport = function () {
  const fight = game.vs;
  if (
    !fight ||
    game.game !== "vs" ||
    game.mode !== "play" ||
    !fight.started ||
    save.settings.lca === "off" ||
    !fight.lca
  )
    return;
  const pen = ctx;
  const n = game.vt;
  const a = (x, y2, g, color, y) => {
    const radius = g * (y ? 1 + (reducedMotion ? 0 : 0.045 * Math.sin(n / 94)) : 1);
    pen.setLineDash(y ? [] : [5, 4]);
    pen.globalAlpha = y ? 0.83 : 0.36;
    pen.strokeStyle = "rgba(6,10,20,.8)";
    pen.lineWidth = y ? 3 : 2;
    pen.beginPath();
    pen.arc(x, y2, radius, 0, Math.PI * 2);
    pen.stroke();
    pen.strokeStyle = color;
    pen.lineWidth = y ? 1.65 : 1.1;
    pen.beginPath();
    pen.arc(x, y2, radius, 0, Math.PI * 2);
    pen.stroke();
  };
  pen.save();
  const l = fight.zP;
  const r = fight.zB;
  const d = fight.my && !fight.my.resolved;
  const f = ["windup", "strike"].includes(game.bot.phase);
  const u = game.player.stance !== "center";
  const p = fight.botStance !== "center";
  if (r) {
    a(r.hx, r.hy, r.r * 1.13, p ? "#5fe39a" : "#ff8a7a", p);
    for (const c of r.g) a(c[0], c[1], r.r * 0.59, "#ff8a7a", f);
  }
  if (l) {
    a(l.hx, l.hy, l.r * 1.1, u ? "#5fe39a" : "#7fd6ff", u);
    for (const c of l.g) a(c[0], c[1], l.r * 0.57, "#7fd6ff", d);
  }
  pen.setLineDash([]);
  pen.globalAlpha = 1;
  pen.restore();
};

SWB.duel.reportKeys = function (fight) {
  const lca = fight.lca;
  if (!lca) return [];
  const s = lca.p;
  const n = lca.b;
  const a = Math.max(1, lca.t);
  const list = [];
  const r = (c, h, g) => list.push([h, g, c]);
  const d = s.dom / a;
  const f = n.dom / a;
  if (Math.abs(d - f) > 0.08) {
    r(
      Math.abs(d - f) * 40,
      d > f ? "\uE105" : "\uE11C",
      d > f
        ? `Tu as dominé ${Math.round(d * 100)} % du combat, lui ${Math.round(f * 100)} %`
        : `Il a dominé ${Math.round(f * 100)} % du combat, toi ${Math.round(d * 100)} %`,
    );
  }
  if (s.quick + n.quick) {
    r(
      Math.abs(s.quick - n.quick) * 4,
      s.quick >= n.quick ? "\uE106" : "\uE120",
      s.quick >= n.quick
        ? `${s.quick} ripostes éclair (lui ${n.quick})`
        : `Il a riposté ${n.quick} fois en moins d'une seconde, toi ${s.quick}`,
    );
  }
  if (s.streaks3 || n.streaks3) {
    r(
      Math.max(s.streaks3, n.streaks3) * 6,
      s.streaks3 > n.streaks3 ? "\uE11E" : "\uE114",
      s.streaks3 > n.streaks3
        ? `Tu as encaissé ${s.streaks3} série${s.streaks3 > 1 ? "s" : ""} de 3 coups : le juge 3 n'aime pas les têtus`
        : `Tu l'as enfermé dans ${n.streaks3} série${n.streaks3 > 1 ? "s" : ""} de 3 coups`,
    );
  }
  const u = s.dodge + s.taken ? s.dodge / (s.dodge + s.taken) : 0;
  const p = n.dodge + n.taken ? n.dodge / (n.dodge + n.taken) : 0;
  if (s.dodge + s.taken + n.dodge + n.taken > 6) {
    r(
      Math.abs(u - p) * 30,
      u >= p ? "\uE121" : "\uE116",
      `Esquive : ${Math.round(u * 100)} % des attaques évitées, lui ${Math.round(p * 100)} %`,
    );
  }
  if (s.punish + n.punish) {
    r(
      Math.abs(s.punish - n.punish) * 4,
      s.punish >= n.punish ? "\uE116" : "\uE123",
      s.punish >= n.punish
        ? `${s.punish} coups placés au bon moment (adversaire ouvert ou essoufflé)`
        : `Il t'a puni ${n.punish} fois quand tu étais ouvert`,
    );
  }
  if (s.audace || s.pretent) {
    r(
      (s.audace + s.pretent) * 6,
      (s.audace >= s.pretent, "\uE123"),
      s.audace >= s.pretent
        ? `Audace : ${s.audace} emote${s.audace > 1 ? "s" : ""} suivie${s.audace > 1 ? "s" : ""} d'un coup ou d'une esquive`
        : `Prétention : ${s.pretent} emote${s.pretent > 1 ? "s" : ""} punie${s.pretent > 1 ? "s" : ""} aussitôt`,
    );
  }
  if (s.winded > 3000 || n.winded > 3000) {
    r(
      (Math.abs(s.winded - n.winded) / 1000) * 2,
      s.winded > n.winded ? "\uE123\u200D\uE122" : "\uE11D",
      `Essoufflé ${Math.round(s.winded / 1000)} s, lui ${Math.round(n.winded / 1000)} s`,
    );
  }
  if (s.rep || n.rep) {
    r(s.rep * 4, "\uE121", `Même coup répété 3 fois de suite : ${s.rep} fois (lui ${n.rep})`);
  }
  return list.sort((c, h) => h[2] - c[2]).slice(0, 3);
};

SWB.duel.reportHtml = function (fight) {
  const lca = fight.lca;
  if (!lca) return "";
  const s = lca.p;
  const n = lca.b;
  const a = Math.max(1, lca.t);
  const l = (g) => (Math.round(g * 10) / 10).toString().replace(".", ",");
  const r = (list) => (list.length ? Math.round(list.reduce((total, y) => total + y, 0) / list.length) + " ms" : "–");
  const d = (g, b, y) => `<tr><td>${g}</td><td>${b}</td><td>${y}</td></tr>`;
  const list = lca.ev.filter((g) => ["hit", "dodge", "audace", "pretent", "emote", "passif"].includes(g.k));
  const u = 300;
  const p = Math.max(1, lca.t);
  let html = `<svg viewBox="0 0 ${u} 46"><line x1="0" y1="23" x2="${u}" y2="23" stroke="rgba(255,255,255,.15)"/>`;
  if (lca.r1) {
    html += `<line x1="${((lca.r1.t / p) * u).toFixed(1)}" y1="2" x2="${((lca.r1.t / p) * u).toFixed(1)}" y2="44" stroke="#ffd23f" stroke-dasharray="3 3"/><text x="${((lca.r1.t / p) * u + 3).toFixed(1)}" y="10" fill="#ffd23f" font-size="8">R2</text>`;
  }
  for (const g of list) {
    const b = ((g.t / p) * u).toFixed(1);
    const y = g.who === "p" ? 14 : 32;
    const v =
      g.k === "hit"
        ? g.who === "p"
          ? "#7fd6ff"
          : "#ff8a7a"
        : g.k === "dodge"
          ? "#5fe39a"
          : g.k === "audace"
            ? "#ffd23f"
            : g.k === "pretent"
              ? "#ff5fa2"
              : g.k === "emote"
                ? "#c06bff"
                : "#8892a6";
    html +=
      g.k === "hit"
        ? `<rect x="${b}" y="${y - 5}" width="2.5" height="10" fill="${v}"/>`
        : `<circle cx="${b}" cy="${y}" r="2.6" fill="${v}"/>`;
  }
  html +=
    '<text x="0" y="9" fill="#7fd6ff" font-size="7">TOI</text><text x="0" y="44" fill="#ff8a7a" font-size="7">LUI</text></svg>';
  const reportKeys = SWB.duel.reportKeys(fight);
  return `${reportKeys.length ? `<div class="dskeys"><h4>Les clés du combat</h4>${reportKeys.map((reportKey) => `<p><i>${reportKey[0]}</i>${reportKey[1]}</p>`).join("")}</div>` : ""}<div class="dsgrid"><div class="wide"><h4>Déroulé du combat</h4>${html}<div class="dslg"><span><i style="background:#7fd6ff"></i>tes coups</span><span><i style="background:#ff8a7a"></i>ses coups</span><span><i style="background:#5fe39a"></i>esquive</span><span><i style="background:#ffd23f"></i>audace</span><span><i style="background:#ff5fa2"></i>prétention</span><span><i style="background:#c06bff"></i>emote</span></div></div></div>
  <table class="stt dst"><tr><th>Comparatif</th><th>Toi</th><th>Lui</th></tr>${d("Temps de domination", Math.round(s.dom / 1000) + " s", Math.round(n.dom / 1000) + " s")}${d("Temps acculé", Math.round(s.cornered / 1000) + " s", Math.round(n.cornered / 1000) + " s")}
  ${d("Ripostes rapides (coup < 0,9 s après une esquive)", s.quick, n.quick)}${d("Temps de réaction moyen", r(s.react), r(n.react))}${d("Esquives fines (parfaites + justesse / au dernier moment)", s.fine, n.fine)}${d("Plus longue série de coups encaissés", s.streakMax, n.streakMax)}
  ${d("Séries de 3 coups encaissés", s.streaks3, n.streaks3)}${d("Même coup répété 3 fois de suite", s.rep, n.rep)}${d("Phases passives (esquive sans attaquer, 8 s)", s.passive, n.passive)}${d("Emotes en combat", s.emotes, n.emotes)}${d("Audace (emote puis esquive / coup)", s.audace, n.audace)}${d("Prétention (emote puis coup encaissé)", s.pretent, n.pretent)}
  ${d("Premier coup touché", s.first ? "✓" : "", n.first ? "✓" : "")}${d("Plus grosse avance (PV)", s.lead, n.lead)}${d("Coups en combo qui touchent", s.comboHit, n.comboHit)}${d("Coups qui interrompent un armé", s.inter, n.inter)}${d("Esquives en avance", s.early, n.early)}${d("Feintes adverses lues", s.feintRead, n.feintRead)}${d("Temps essoufflé", Math.round(s.winded / 1000) + " s", Math.round(n.winded / 1000) + " s")}${d("Temps hors de la garde (en esquive)", Math.round(s.out / 1000) + " s", Math.round(n.out / 1000) + " s")}${d("Coups placés sur un adversaire ouvert", s.punish, n.punish)}${d("Esquives quand acculé", s.clutch, n.clutch)}${d("Variété des coups", Math.round(attackVariety(s) * 100) + " %", Math.round(attackVariety(n) * 100) + " %")}${d("Plus long moment sans être touché", Math.round(longestCalm(s, lca) / 1000) + " s", Math.round(longestCalm(n, lca) / 1000) + " s")}${d("Coups par minute", l((s.att / a) * 60000), l((n.att / a) * 60000))}</table>
  ${(fight.judgeRounds || []).map((judgeRound) => `<div class="dsgrid"><div class="wide"><h4>Round ${judgeRound.r}${judgeRound.partial ? " (interrompu par K.O.)" : ""} · ${Math.round(judgeRound.dur / 1000)} s · ${judgeRound.res === 1 ? "pour toi" : judgeRound.res === 0 ? "pour lui" : "nul"} · ${judgeRound.label}</h4><table class="stt dst">${judgeRound.cards.map((card, index) => `<tr><td>${JUDGES[index].n} · ${JUDGES[index].s}</td><td>${card.pp}</td><td>${card.bb}</td></tr>`).join("")}</table></div></div>`).join("")}
  ${fight.judge ? `<div class="dsgrid"><div class="wide"><h4>Décision finale des juges · ${fight.judge.label}</h4><table class="stt dst">${fight.judge.cards.map((card, index) => `<tr><td>${JUDGES[index].n} · ${JUDGES[index].s}</td><td>${card.pp}</td><td>${card.bb}</td></tr>`).join("")}</table></div></div>` : ""}`;
};

const attackVariety = (o) => {
  const values = Object.values(o.byType || {});
  const t = values.reduce((total, a) => total + a, 0);
  if (t < 3) return 0;
  let s = 0;
  for (const value of values) {
    if (value) {
      s -= (value / t) * Math.log(value / t);
    }
  }
  return s / Math.log(4);
};

const longestCalm = (o, lca) => Math.max(o.calmMax || 0, lca.t - (o.lastTaken || 0));

const averageReaction = (o) =>
  o.react && o.react.length ? o.react.reduce((total, t) => total + t, 0) / o.react.length : 900;
