/* Elo, rangs et adversaire classé */

const OFFLINE_START = { elo: 1000, games: 0, wins: 0, losses: 0, draws: 0, peak: 1000 };

SWB.network.offlineStats = function () {
  /* toujours le même objet : une valeur changée ici est bien celle qui sera enregistrée */
  const off = save.off || (save.off = {});
  for (const key in OFFLINE_START) off[key] ??= OFFLINE_START[key];
  off.hist ??= [];
  off.peak = Math.max(off.peak || 0, off.elo, ...off.hist.filter((t) => !t.provisional).map((t) => +t.e || 0));
  return off;
};

SWB.network.fallbackDifficulty = function (elo) {
  const ratio = clamp((elo - 500) / 1000, 0, 1);
  const ratio2 = clamp((elo - 1500) / 600, 0, 1);
  const ratio3 = clamp((elo - 2100) / 400, 0, 1);
  const a = (l, r) => l + (r - l) * ratio;
  return {
    wind: a(800, 280) - ratio2 * 40 - ratio3 * 20,
    idle: [a(1200, 150), a(2000, 450) - ratio2 * 120],
    react: a(380, 135) - ratio2 * 15,
    dodgeP: Math.min(0.96, a(0.45, 0.92) + ratio2 * 0.04),
    biteP: a(0.45, 0.04),
    feint: a(0.08, 0.3),
    combo: a(0.15, 0.72),
    intr: a(0.08, 0.55) + ratio2 * 0.1,
    ctr: a(0.08, 0.62) + ratio2 * 0.13,
    dmg: a(0.95, 1.3) + ratio2 * 0.15 + ratio3 * 0.08,
    hp: Math.round(a(95, 170) + ratio2 * 30 + ratio3 * 15),
    reward: 0,
    openK: a(1, 0.6) - ratio2 * 0.1,
    openDodge: a(0.05, 0.4) + ratio2 * 0.12,
    keepChain: ratio > 0.4,
    inf: elo >= 1700,
    stia: Math.min(1, a(0.2, 0.85) + ratio2 * 0.15),
  };
};

/* chance de tomber sur un smurf : toujours possible, plus forte quand les victoires s'enchaînent */
const smurfChance = (run) => (run >= 5 ? 0.28 : run === 4 ? 0.2 : run === 3 ? 0.14 : run === 2 ? 0.08 : 0.03);

SWB.network.rankedOpponent = function () {
  const name = BOT_NAMES[Math.floor(Math.random() * BOT_NAMES.length)];
  if (SWB.network.scouting()) {
    /* reconnaissance : le niveau du rival suit les combats déjà joués, et reste caché */
    const level = SWB.network.scoutRival();
    const opp = SCOUT_RIVAL_ELO[level];
    return { elo: opp, level, name, equip: SWB.render.styleOutfit(opp), d: SWB.duel.competitiveRules(level) };
  }
  const offlineStats = SWB.network.offlineStats();
  const elo = offlineStats.elo;
  const rankIndexOf2 = rankIndexOf(elo);
  const smurf = !offlineStats.lastSmurf50 && Math.random() < smurfChance(offlineStats.run50 || 0);
  const elo2 = clamp(elo + Math.floor(Math.random() * 141) - 70, 100, 4000);
  /* un smurf vaut un ou deux rangs de plus ; en Royale, il existe un niveau au-dessus de tous */
  const level = smurf
    ? Math.min(rankIndexOf2 === 8 ? 9 : 8, rankIndexOf2 + 1 + +(Math.random() < 0.4))
    : rankIndexOf(elo2);
  const styleOutfit = SWB.render.styleOutfit(elo2);
  return {
    elo: elo2,
    smurf: smurf,
    name: `${name} · ${elo2}`,
    equip: styleOutfit,
    d: SWB.duel.competitiveRules(level),
  };
};

SWB.network.transferElo = function (elo, opp) {
  const n = clamp(opp - elo, -70, 70);
  const a = Math.round(30 + n / 7);
  return Math.max(0, Math.min(a, opp - 100, 4000 - elo));
};

SWB.network.rankedSettle = function (fight, t) {
  if (SWB.network.scouting()) return SWB.network.scoutSettle(fight, t);
  const offlineStats = SWB.network.offlineStats();
  const elo = offlineStats.elo;
  const opp = fight.ranked.opp;
  const smurf = !!fight.ranked.smurf;
  const r = t === 1 ? SWB.network.transferElo(elo, opp) : t === 0 ? -SWB.network.transferElo(opp, elo) : 0;
  const d = elo + r;
  offlineStats.lastSmurf50 = smurf;
  if (t === 1) {
    offlineStats.run50 = (offlineStats.run50 || 0) + 1;
  } else {
    if (!smurf && t === 0) {
      offlineStats.run50 = 0;
    }
  }
  offlineStats.elo = d;
  offlineStats.games++;
  if (t === 1) {
    offlineStats.wins++;
  } else if (t === 0) {
    offlineStats.losses++;
  } else {
    offlineStats.draws++;
  }
  offlineStats.peak = Math.max(offlineStats.peak, d);
  offlineStats.ratedPeak = Math.max(offlineStats.ratedPeak ?? offlineStats.peak, d);
  setTimeout(SWB.network.rankRewards, 1200);
  offlineStats.hist.push({
    provisional: false,
    peak: offlineStats.ratedPeak ?? offlineStats.peak,
    smurf: smurf,
    e: d,
    d: d - elo,
    o: fight.ranked.opp,
    r: t,
    at: Date.now(),
  });
  offlineStats.hist = offlineStats.hist.slice(-200);
  SWB.engine.persist();
  return { before: elo, after: d };
};

SWB.network.eloDetailHTML = function (e) {
  const t = e === "on";
  const s = t ? net.profile : { ...SWB.network.offlineStats(), peak: save.off.ratedPeak ?? save.off.peak };
  const list = (t ? save.onHist || [] : SWB.network.offlineStats().hist).filter((duel) => t || !duel.provisional);
  const scouting = !t && SWB.network.scouting();
  const elo = s.elo;
  const rankOf = SWB.network.rankOf(elo);
  const index = RANKS.findIndex((rank) => rank[1] === rankOf.name);
  const rank = RANKS[index + 1];
  const text = RANKS.slice()
    .reverse()
    .map(([F, V, U]) => {
      const mine = V === rankOf.name && !scouting;
      const bot = RANK_BOTS[RANKS.findIndex((rank) => rank[1] === V)];
      return `<li class="${mine ? "me" : elo >= F && !scouting ? "past" : ""}" style="--rk:${U}"><b>${V}</b><span>${F ? F + " Elo" : "dès le départ"}</span>${mine ? "<em>toi</em>" : ""}<small>${bot.sign}</small></li>`;
    })
    .join("");
  const list2 = [list.length ? list[0].e - list[0].d : 1000].concat(list.map((F) => F.e));
  const count = list2.length;
  const c = 340;
  const h = 200;
  const g = 38;
  const b = 18;
  let y = Math.min(...list2);
  let v = Math.max(...list2);
  y = Math.floor((y - 40) / 50) * 50;
  v = Math.ceil((v + 40) / 50) * 50;
  const A = (F) => g + (count <= 1 ? 0 : F / (count - 1)) * (c - g - 6);
  const S = (F) => 6 + (1 - (F - y) / (v - y)) * (h - b - 6);
  const text2 = RANKS.filter(([F]) => F > y && F < v)
    .map(
      ([F, V, U]) =>
        `<line x1="${g}" x2="${c - 4}" y1="${S(F).toFixed(1)}" y2="${S(F).toFixed(1)}" stroke="${U}" stroke-dasharray="4 4" stroke-width="1.2"/><text x="${c - 6}" y="${(S(F) - 3).toFixed(1)}" fill="${U}" font-size="10" text-anchor="end">${V} ${F}</text>`,
    )
    .join("");
  const text3 = [y, Math.round((y + v) / 2 / 10) * 10, v]
    .map(
      (F) =>
        `<text x="${g - 4}" y="${(S(F) + 3).toFixed(1)}" fill="#8e9db8" font-size="10" text-anchor="end">${F}</text>`,
    )
    .join("");
  const text4 = list2.map((F, index) => `${index ? "L" : "M"}${A(index).toFixed(1)},${S(F).toFixed(1)}`).join(" ");
  const L =
    count <= 80
      ? list2
          .slice(1)
          .map((F, index) => {
            const U = list[index].r;
            return `<circle cx="${A(index + 1).toFixed(1)}" cy="${S(F).toFixed(1)}" r="2.6" fill="${U === 1 ? "#7dff6a" : U === 0 ? "#ff7a5f" : "#c8d2e3"}"/>`;
          })
          .join("")
      : "";
  const count2 = list.filter((F) => F.r === 1).length;
  const count3 = list.filter((F) => F.r === 0).length;
  const list3 = list.slice(-10);
  const D = list3.length ? Math.round((list3.reduce((total, V) => total + V.d, 0) / list3.length) * 10) / 10 : 0;
  let O = 0;
  const list4 = list
    .filter((F) => {
      if (F.provisional) return false;
      const V = O;
      O = Math.max(O, F.peak || 0, F.e);
      return F.e > V && F.e === O;
    })
    .slice(-5)
    .reverse();
  const text5 = list
    .slice(-12)
    .reverse()
    .map(
      (F) =>
        `<li><span>${F.placed ? "Reconnaissance terminée" : (F.r === 1 ? "Victoire" : F.r === 0 ? "Défaite" : "Nul") + " · adversaire " + F.o}</span><b class="${F.d >= 0 ? "up" : "dn"}">${F.d >= 0 ? "+" : ""}${F.d}</b><small>${F.e}</small></li>`,
    )
    .join("");
  if (scouting)
    return `<div class="ehead"><div><span class="lbl">Elo hors ligne</span><b>?</b></div><span class="rank" style="--rk:#83b5bc">${scoutLine()}</span><button type="button" class="eclose" aria-label="Fermer">✕</button></div>
    ${SWB.network.scoutPips()}<p class="small">Cinq combats dans la salle Rookie. Aucun point ne bouge avant la fin : ton Elo tombe d’un coup après le cinquième.</p>
    <p class="small">Tout compte : tes victoires, ta vitesse, les coups que tu évites ou que tu prends, ta précision et le niveau de tes rivaux.</p>
    <h3>Tous les rangs</h3><ul class="eladder">${text}</ul>`;
  return `<div class="ehead"><div><span class="lbl">${t ? "Elo en ligne" : "Elo hors ligne"}</span><b>${elo}</b></div><span class="rank" style="--rk:${rankOf.color}">${rankOf.name}</span><button type="button" class="eclose" aria-label="Fermer">✕</button></div>
    <p class="small">${t && s.games < 5 ? "Reconnaissance · " + s.games + "/5 · départ à 1 000 Elo. Deux débutants jouent 60 points. Placement de 700 à 1 300." : "Classement établi."} Écart maximal de 70 Elo. Hors placement, 20 à 40 points selon le rival, 30 à égalité. Le perdant cède les points du vainqueur. Nul sans transfert.</p>
    ${rank ? `<p class="small">Prochain rang : <b style="color:${rank[2]}">${rank[1]}</b> à ${rank[0]} Elo (encore ${rank[0] - elo}).</p><div class="enext"><i style="width:${Math.round(clamp((elo - RANKS[index][0]) / (rank[0] - RANKS[index][0]), 0, 1) * 100)}%"></i></div>` : '<p class="small">Rang maximum atteint.</p>'}
    <h3>Pic Elo · ${s.peak}</h3>
    ${list4.length ? '<p class="small">Sommets sur la courbe disponible</p><ul class="offlast">' + list4.map((F) => "<li><span>" + new Date(F.at).toLocaleDateString("fr-FR") + '</span><b class="up">' + Number(F.e) + "</b></li>").join("") + "</ul>" : ""}
    <h3>Tous les rangs</h3><ul class="eladder">${text}</ul>
    <h3>Évolution · ${list.length} duel${list.length > 1 ? "s" : ""}</h3>
    ${
      list.length
        ? `<svg viewBox="0 0 ${c} ${h}" class="ebig" aria-label="Courbe d'Elo">${text2}${text3}<line x1="${g}" x2="${g}" y1="6" y2="${h - b}" stroke="#2a3858"/><path d="${text4}" fill="none" stroke="#f2c14e" stroke-width="2.4" stroke-linejoin="round"/>${L}<text x="${g}" y="${h - 4}" fill="#8e9db8" font-size="10">duel 1</text><text x="${c - 4}" y="${h - 4}" fill="#8e9db8" font-size="10" text-anchor="end">duel ${list.length}</text></svg>
      <p class="small">${count2} V · ${count3} D · pic Elo ${s.peak} · moyenne sur les 10 derniers : ${D >= 0 ? "+" : ""}${D} par duel</p><ul class="offlast elist">${text5}</ul>`
        : '<p class="small">Joue un premier duel pour voir ta courbe.</p>'
    }`;
};

SWB.network.openElo = function (e) {
  byId("eloCard").innerHTML = SWB.network.eloDetailHTML(e);
  byId("eloPop").hidden = false;
  byId("eloPop").scrollTop = 0;
};

SWB.network.eloPeak = function () {
  let e = 0;
  try {
    const profile = net.profile;
    if (profile && profile.games >= 5) {
      e = Math.max(e, profile.peak || profile.elo || 0);
    }
  } catch (err) {
    SWB.engine.reportIncident("network.eloPeak.1", err);
  }
  try {
    const offlineStats = SWB.network.offlineStats();
    if (offlineStats.games >= 5) {
      e = Math.max(e, offlineStats.ratedPeak ?? offlineStats.peak ?? offlineStats.elo ?? 0);
    }
  } catch (err) {
    SWB.engine.reportIncident("network.eloPeak.2", err);
  }
  return e;
};

SWB.network.rankRewards = function () {
  const eloPeak = SWB.network.eloPeak();
  if (eloPeak) {
    for (const [t, s] of [
      [850, "rk-bronze"],
      [1000, "rk-argent"],
      [1150, "rk-or"],
      [1400, "rk-platine"],
      [1700, "rk-diamant"],
      [2000, "rk-champion"],
      [2500, "rk-legendaire"],
      [3000, "rk-royale"],
    ]) {
      if (eloPeak >= t) {
        SWB.ui.unlock(s);
      }
    }
    if (eloPeak >= 1850) {
      SWB.ui.unlock("exo-arena");
    }
  }
};

SWB.network.rankOf = function (e) {
  let rank = RANKS[0];
  for (const rank2 of RANKS) {
    if (e >= rank2[0]) {
      rank = rank2;
    }
  }
  return { name: rank[1], color: rank[2] };
};

SWB.network.playerNames = async function (list) {
  list = list.filter(Boolean);
  if (!(!net.user || !list.length))
    try {
      const t = await net.user.profiles(list);
      for (const s of list) net.names[s] = (t[s] && t[s].name) || "";
    } catch (err) {
      SWB.engine.reportIncident("network.playerNames.1", err);
    }
};

SWB.network.stiaOpponent = function () {
  const elo = net.profile.elo || 1000;
  const fallbackDifficulty = SWB.network.fallbackDifficulty(elo);
  const styleProfile = SWB.combat.styleProfile();
  let merged = Object.assign({}, fallbackDifficulty, { reward: 30 });
  if (styleProfile && styleProfile.s && styleProfile.s.attacks >= 8) {
    const cloneDifficulty = SWB.combat.cloneDifficulty();
    merged = Object.assign(merged, {
      weights: cloneDifficulty.weights,
      feint: (fallbackDifficulty.feint + cloneDifficulty.feint) / 2,
      combo: (fallbackDifficulty.combo + cloneDifficulty.combo) / 2,
      intr: (fallbackDifficulty.intr + cloneDifficulty.intr) / 2,
      ctr: (fallbackDifficulty.ctr + cloneDifficulty.ctr) / 2,
      idle: [
        (fallbackDifficulty.idle[0] + cloneDifficulty.idle[0]) / 2,
        (fallbackDifficulty.idle[1] + cloneDifficulty.idle[1]) / 2,
      ],
    });
  }
  return { name: `STIA · ${SWB.network.rankOf(elo).name}`, equip: SWB.render.styleOutfit(elo), d: merged };
};

/* ===== INTERFACE 5.9 : accueil en un écran, duel en premier ===== */
const rankStep = function (elo) {
  const rankIndexOf2 = rankIndexOf(elo);
  const rank = RANKS[rankIndexOf2];
  const rank2 = RANKS[rankIndexOf2 + 1];
  return {
    k: rankIndexOf2,
    name: rank[1],
    color: rank[2],
    next: rank2 || null,
    pct: rank2 ? clamp((elo - rank[0]) / (rank2[0] - rank[0]), 0, 1) : 1,
    left: rank2 ? Math.max(1, Math.ceil(rank2[0] - elo)) : 0,
  };
};

/* page Duel : un choix clair, puis trois onglets */
SWB.network.offlineHtml = function () {
  const offlineStats = SWB.network.offlineStats();
  if (SWB.network.scouting())
    return `<div class="offcard localBoard" style="--rk:#83b5bc"><i class="rankEmblem">${scoutEmblem()}</i><div class="offtop"><div><span class="lbl">Classé solo</span><b>${offlineStats.games}/${SCOUT_MATCHES}</b></div><span class="rank" style="--rk:#83b5bc">Reconnaissance</span></div>
    ${SWB.network.scoutPips()}<span class="wl">Ton Elo tombe d’un coup après le cinquième combat.</span></div>`;
  const rankStep2 = rankStep(offlineStats.elo);
  const duels = offlineStats.hist.filter((duel) => !duel.provisional);
  const list = [duels.length ? duels[0].e - duels[0].d : 1000].concat(duels.map((d) => d.e)).slice(-30);
  const s = Math.min(...list) - 20;
  const n = Math.max(...list) + 20;
  const list2 = list.map((d, index) => [
    ((index / Math.max(1, list.length - 1)) * 300).toFixed(1),
    (60 - ((d - s) / (n - s)) * 60).toFixed(1),
  ]);
  const text = list2.map((d, index) => (index ? "L" : "M") + d.join(",")).join(" ");
  return `<div class="offcard localBoard" style="--rk:${rankStep2.color}"><i class="rankEmblem">${SWB.ui.rankEmblem(rankStep2.k)}</i><div class="offtop"><div><span class="lbl">Classé solo</span><b>${offlineStats.elo}</b></div><span class="rank" style="--rk:${rankStep2.color}">${rankStep2.name}</span></div>
    <div class="rankLadder big"><u><s style="width:${Math.round(100 * Math.max(0.04, rankStep2.pct))}%"></s></u><small>${SWB.ui.ladderLine(rankStep2)}</small></div>
    <span class="wl">${offlineStats.wins} V · ${offlineStats.losses} D${offlineStats.draws ? ` · ${offlineStats.draws} N` : ""} · pic Elo ${offlineStats.ratedPeak ?? offlineStats.peak}</span>
    ${list.length > 2 ? `<svg viewBox="0 0 300 62" preserveAspectRatio="none" class="offgraph" role="img" aria-label="Évolution de ton Elo"><path d="${text} L300,62 L0,62 Z" class="fill"/><path d="${text}" class="line" vector-effect="non-scaling-stroke"/></svg>` : ""}
    </div>`;
};
