/* Tableau des statistiques et export */

SWB.stats.statsState = function () {
  return fillDefaults(save.st || (save.st = {}), {
    v: 1,
    since: Date.now(),
    base: save.total || 0,
    conn: 0,
    app: 0,
    games: 0,
    secs: 0,
    m: {},
    days: {},
  });
};

SWB.stats.statsMode = function (currentStatsMode) {
  const statsState = SWB.stats.statsState();
  return fillDefaults(statsState.m[currentStatsMode] || (statsState.m[currentStatsMode] = {}), {
    g: 0,
    w: 0,
    l: 0,
    d: 0,
    q: 0,
    c: 0,
    s: 0,
    dodge: 0,
    perf: 0,
    just: 0,
    ko: 0,
    kod: 0,
    hit: 0,
    ctr: 0,
    feint: 0,
    bc: 0,
    bs: 0,
  });
};

SWB.stats.statsDay = function (dayKey2 = dayKey()) {
  const statsState = SWB.stats.statsState();
  const fillDefaults2 = fillDefaults(statsState.days[dayKey2] || (statsState.days[dayKey2] = {}), {
    c: 0,
    s: 0,
    g: 0,
    w: 0,
    l: 0,
  });
  const keys = Object.keys(statsState.days).sort();
  for (; keys.length > 60;) {
    delete statsState.days[keys.shift()];
  }
  return fillDefaults2;
};

SWB.stats.currentStatsMode = function () {
  if (game.game === "vs" && game.vs) {
    const fight = game.vs;
    return fight.online
      ? "duel"
      : fight.ranked
        ? "duel hors ligne"
        : fight.ghost && String(fight.ghost).startsWith("demo:")
          ? "bot special"
          : "bot";
  }
  return game.boss
    ? "boss"
    : game.game === "urban"
      ? "urbain"
      : game.game === "ultimate"
        ? "ultime"
        : game.game || "classic";
};

SWB.stats.statsHook = function (e, t = 1) {
  if (game.mode !== "play" || game.free || game.tuto) return;
  const s = { dodges: "dodge", perfect: "perf", just: "just", kos: "ko", hit: "hit", counters: "ctr", feints: "feint" }[
    e
  ];
  if (s) {
    SWB.stats.statsMode(SWB.stats.currentStatsMode())[s] += t;
  }
};

SWB.stats.statsRun = function (currentStatsMode, t) {
  if (game.free || game.tuto || game.stDone) return;
  game.stDone = true;
  const secs = Math.round((game.t || 0) / 1000);
  const runCoins = game.runCoins || 0;
  const dayKey2 = dayKey();
  const statsMode = SWB.stats.statsMode(currentStatsMode);
  const statsState = SWB.stats.statsState();
  const statsDay = SWB.stats.statsDay(dayKey2);
  statsMode.g++;
  statsMode.s += secs;
  statsState.games++;
  statsState.secs += secs;
  statsDay.s += secs;
  statsDay.g++;
  if (isUrbanMode(currentStatsMode)) {
    if (t === "quit") {
      statsMode.q++;
    }
  } else if (t === "win") {
    statsMode.w++;
    statsDay.w++;
  } else if (t === "loss") {
    statsMode.l++;
    statsDay.l++;
  } else if (t === "draw") {
    statsMode.d++;
  } else {
    statsMode.q++;
  }
  SWB.ui.unlocksMenu();
  if (secs > statsMode.bs) {
    statsMode.bs = secs;
  }
  const f = Math.max(0, Math.round(runCoins));
  statsMode.c += f;
  statsDay.c += f;
  statsMode.bc = Math.max(statsMode.bc, f);
  const coins = save.periods57?.coins;
  if (coins) {
    coins.best ?? (coins.best = {});
    coins.best[currentStatsMode] = Math.max(coins.best[currentStatsMode] || 0, f);
  }
  SWB.engine.persist();
};

SWB.stats.renderStats = function () {
  const e = (b) =>
    b >= 3600
      ? `${Math.floor(b / 3600)} h ${String(Math.floor((b % 3600) / 60)).padStart(2, "0") + " min"}`
      : b >= 60
        ? `${Math.floor(b / 60)} min`
        : `${b} s`;
  const t = (b) => Math.round(b).toLocaleString("fr-FR");
  const packetTools = SWB.stats.packetTools;
  function n(b, y) {
    return (
      '<details class="statsPanel stx"><summary>' + STATS_SECTIONS[b] + "</summary>" + y + packetTools(b) + "</details>"
    );
  }
  function a(b) {
    const periodData = SWB.stats.periodData(b);
    const list = STATS_MODES.map(([k, L]) => [k, L, periodData.m?.[k]]).filter(
      (k) => k[2] && Object.values(k[2]).some(Boolean),
    );
    const list2 = list.filter(([mode]) => !isUrbanMode(mode));
    const S = (k) => (["w", "l", "d"].includes(k) ? list2 : list).reduce((total, R) => total + (R[2][k] || 0), 0);
    const cIn = S("c");
    const secs = periodData.secs || 0;
    return {
      T: periodData,
      rows: list,
      results: list2,
      sum: S,
      cIn: cIn,
      sIn: secs,
      W: S("w"),
      Lo: S("l"),
      Dr: S("d"),
      Q: S("q"),
      cph: secs > 60 ? cIn / (secs / 3600) : 0,
      other: Math.max(0, (periodData.gain || 0) - cIn),
    };
  }
  const html = '<p class="stnote">Aucune partie sur cette période.</p>';
  const r = save.periods57?.all?.at || SWB.stats.statsState().since;
  byId("stSince").textContent =
    "depuis le " + new Date(r).toLocaleDateString("fr-FR", { day: "numeric", month: "short" });
  const { T: d, sIn: f, W: u } = a("summary");
  const { sum: p } = a("reflex");
  const periodData = SWB.stats.periodData("records");
  byId("stBody").innerHTML = `<div class="bossFacts">${SWB.combat.statTiles([
    [t(d.games), "Combats"],
    [t(u), "Victoires"],
    [e(f), "Sur le ring"],
  ])}</div>${packetTools("summary")}
  <div class="statsPanel"><h4>Mes réflexes</h4>${SWB.duel.meterHtml("Esquives réussies", p("dodge"), p("dodge") + p("hit"))}${SWB.duel.meterHtml("Dont parfaites", p("perf"), p("dodge"))}<p>${t(p("ctr"))} contres · ${t(p("ko"))} K.O.</p>${packetTools("reflex")}</div>
  <div class="statsPanel"><h4>Mes records de période</h4><label>Urbain <b>${t(periodData.bestR || 0)} pts</b></label><label>Ultime <b>${t(periodData.bestU || 0)} de suite</b></label>${packetTools("records")}</div>
`;
  const h = (b, y) => `<div><b>${b}</b><span>${y}</span></div>`;
  let g = "";
  {
    const { T: b, cIn: y, sIn: v, W: A, Lo: S, cph: P } = a("overview");
    let x = "";
    x = `<div class="stg">${h(t(y), "pièces gagnées en jeu")}${h(t(P), "pièces / h · bonus inclus")}${h(e(v), "temps de jeu total")}${h(t(b.games), "parties lancées")}${h(t(A), "victoires")}${h(t(S), "défaites")}${h(t(b.conn), "connexions")}${h(e(b.app || 0), "temps dans l'appli")}</div>`;
    g += n("overview", x);
  }
  {
    const { T: b, rows: list, other: v } = a("coins");
    let A = "";
    if (!list.length) A = html;
    else {
      const S = Math.max(1, ...list.map((P) => P[2].c));
      A +=
        '<table class="stt"><tr><th>Mode</th><th>Pièces</th><th>Par heure</th><th>Record</th></tr>' +
        list
          .map(
            ([P, x, k]) =>
              `<tr><td>${x}<i class="br" style="width:${Math.round((k.c / S) * 100)}%"></i></td><td>${t(k.c)}</td><td>${k.s > 60 ? t(k.c / (k.s / 3600)) : "–"}</td><td>${t(k.bc)}</td></tr>`,
          )
          .join("") +
        "</table>";
      A += `<p class="stnote">Hors parties (pass, défis, connexion, palmarès…) : <b>${t(v)}</b> pièces · dépensées sur la période : <b>${t(b.spent)}</b> · solde : <b>${t(save.coins)}</b></p>`;
    }
    g += n("coins", A);
  }
  {
    const { rows: list } = a("time");
    let y = "";
    if (!list.length) y = html;
    else {
      const v = Math.max(1, ...list.map((A) => A[2].s));
      y +=
        '<table class="stt"><tr><th>Mode</th><th>Temps</th><th>Parties</th><th>Durée moy.</th></tr>' +
        list
          .map(
            ([A, S, P]) =>
              `<tr><td>${S}<i class="br" style="width:${Math.round((P.s / v) * 100)}%;background:#4fc3ff"></i></td><td>${e(P.s)}</td><td>${P.g}</td><td>${e(Math.round(P.s / P.g))}</td></tr>`,
          )
          .join("") +
        "</table>";
    }
    g += n("time", y);
  }
  {
    const { rows: b, results: list, W: v, Lo: A, Dr: S, Q: P } = a("results");
    let x = "";
    if (!b.length) x = html;
    else {
      const k = Math.max(0, ...list.map((R) => R[2].l));
      const text = list
        .filter((R) => R[2].l === k && k > 0)
        .map((R) => R[1])
        .join(", ");
      x +=
        '<table class="stt"><tr><th>Mode</th><th>V</th><th>D</th><th>Nul</th><th>Abandon</th><th>% vict.</th></tr>' +
        list
          .map(
            ([R, I, E]) =>
              `<tr class="${E.l === k && k > 0 ? "hot" : ""}"><td>${I}</td><td>${E.w}</td><td>${E.l}</td><td>${E.d}</td><td>${E.q}</td><td>${E.w + E.l + E.d ? Math.round((E.w / (E.w + E.l + E.d)) * 100) + " %" : "–"}</td></tr>`,
          )
          .join("") +
        `<tr><td><b>Total</b></td><td><b>${v}</b></td><td><b>${A}</b></td><td><b>${S}</b></td><td><b>${P}</b></td><td><b>${v + A + S ? Math.round((v / (v + A + S)) * 100) + " %" : "–"}</b></td></tr></table>`;
      if (text) {
        x += `<p class="stnote">C'est en <b style="color:#ff9d93">${text}</b> que tu perds le plus (${k} défaite${k > 1 ? "s" : ""}${A ? `, ${Math.round((k / A) * 100)} % de tes défaites` : ""}). Urbain et Ultime se mesurent au record.</p>`;
      }
    }
    g += n("results", x);
  }
  {
    const { T: b } = a("urban");
    let y = "";
    const urbain = b.m.urbain;
    y += `<div class="stg">${h(t(urbain.ko), "K.O. infligés")}${h(t(urbain.kod), "K.O. subis")}${h(t(urbain.ctr), "contre-attaques")}${h(urbain.kod ? (urbain.ko / urbain.kod).toFixed(1) : "–", "K.O. infligés par K.O. subi")}${h(t(b.kos || 0), "K.O. sur la période")}${h(t(b.bestR || 0), "record")}</div>`;
    g += n("urban", y);
  }
  {
    const { T: b, rows: list } = a("dodge");
    let v = "";
    const life = b.life;
    const dodges = life.dodges || 0;
    const perfect = life.perfect || 0;
    const just = life.just || 0;
    v += `<div class="stg">${h(t(Math.max(0, perfect - just)), "parfaites")}${h(t(just), "de justesse")}${h(t(Math.max(0, dodges - perfect)), "normales")}${h(t(dodges), "au total")}</div>`;
    if (list.length) {
      v +=
        '<table class="stt"><tr><th>Mode</th><th>Parfaites</th><th>Justesse</th><th>Normales</th><th>Coups reçus</th></tr>' +
        list
          .map(
            ([k, L, R]) =>
              `<tr><td>${L}</td><td>${R.perf - R.just}</td><td>${R.just}</td><td>${Math.max(0, R.dodge - R.perf)}</td><td>${R.hit}</td></tr>`,
          )
          .join("") +
        '</table><p class="stnote">Une parfaite = zone dorée, une de justesse = zone rouge au tout dernier moment.</p>';
    }
    g += n("dodge", v);
  }
  {
    const { T: b } = a("days");
    let y = "";
    const list = [];
    for (let i = 13; i >= 0; i--) {
      const date = new Date();
      date.setDate(date.getDate() - i);
      const dayKey2 = dayKey(date);
      list.push([dayKey2, (b.days[dayKey2] || {}).c || 0, (b.days[dayKey2] || {}).s || 0, date]);
    }
    const A = Math.max(1, ...list.map((x) => x[1]));
    const list2 = list.filter((x) => x[2] > 0);
    const P = Math.max(1, ...list.map((x) => x[2]));
    byId("stBody")
      .querySelector(".bossFacts")
      .insertAdjacentHTML(
        "afterend",
        '<div class="hudActivity"><div><small>14 DERNIERS JOURS</small><strong>' +
          list2.length +
          " jour" +
          (list2.length > 1 ? "s" : "") +
          ' de jeu</strong></div><div class="hudTicks" role="img" aria-label="Temps de jeu quotidien">' +
          list
            .map(
              (x, index) =>
                '<span title="' +
                x[3].toLocaleDateString("fr-FR") +
                " · " +
                e(x[2]) +
                '" style="height:' +
                Math.max(7, Math.round((100 * x[2]) / P)) +
                "%;background:" +
                (x[2] ? "#6df5cf" : "#64778e") +
                '"></span>',
            )
            .join("") +
          "</div></div>",
      );
    y += `<div class="stbars">${list.map((x) => `<div style="height:${Math.round((x[1] / A) * 100)}%">${x[1] ? `<span>${x[1]}</span>` : ""}</div>`).join("")}</div><div class="stlab">${list.map((x) => `<span>${x[3].getDate()}</span>`).join("")}</div>`;
    y += `<p class="stnote">${list2.length} jour${list2.length > 1 ? "s" : ""} joué${list2.length > 1 ? "s" : ""} sur 14 · moyenne ${t(list2.length ? list2.reduce((total, k) => total + k[1], 0) / list2.length : 0)} pièces et ${e(Math.round(list2.length ? list2.reduce((total, k) => total + k[2], 0) / list2.length : 0))} de jeu par jour joué</p>`;
    g += n("days", y);
  }
  {
    const { T: b, sIn: y, sum: v } = a("misc");
    let A = "";
    const profile = net.profile || {};
    const offlineStats = SWB.network.offlineStats();
    A += `<div class="stg">${h(e(Math.round((b.app || 0) / Math.max(1, b.conn || 0))), "durée moyenne d'une connexion")}${h(b.games ? e(Math.round(y / b.games)) : "–", "durée moyenne d'une partie")}${h(t(v("hit")), "coups encaissés")}${h(t(v("feint")), "feintes lues")}${h(`${profile.elo || 1000}`, "Elo en ligne")}${h(`${offlineStats.elo}`, "Elo hors ligne")}${h(`${SWB.progress.passLevel()}/${activePass.tiers.length}`, "niveau du pass")}${h(t(ITEMS.filter((item) => item.price && save.owned[item.id]).length), "cosmétiques possédés")}</div>`;
    g += n("misc", A);
  }
  byId("stBody").insertAdjacentHTML("beforeend", g);
  byId("stBody").insertAdjacentHTML("afterbegin", SWB.progress.sessionHTMLEconomy() + SWB.stats.statisticsPanel());
  for (const element of byId("stBody").querySelectorAll("table")) {
    const element2 = document.createElement("div");
    element2.className = "hudTable";
    element.before(element2);
    element2.append(element);
  }
  byId("packetActions").innerHTML = packetTools("all");
};

SWB.stats.packetTools = function (e) {
  const t = save.periods57?.[e]?.at;
  return `<details class="packet-tools"><summary>Paquet · ${STATS_SECTIONS[e]}</summary>
 ${t ? "<small>Depuis le " + new Date(t).toLocaleString("fr-FR") + "</small>" : ""}
 <button type="button" data-packet="${e}">Créer un paquet</button>
 <button type="button" data-packet="${e}" data-clear>Créer un paquet et recommencer à zéro</button></details>`;
};

SWB.stats.periodData = function (e) {
  const t = save.periods57?.[e] || {};
  const statsState = SWB.stats.statsState();
  const n = (r, d, list) => Object.fromEntries(list.map((u) => [u, Math.max(0, (r?.[u] || 0) - (d?.[u] || 0))]));
  const a = {
    summary: ["g", "s", "w"],
    reflex: ["dodge", "perf", "just", "hit", "ctr", "ko"],
    overview: ["c", "w", "l", "g", "s"],
    coins: ["c", "s", "g"],
    time: ["s", "g"],
    results: ["w", "l", "d", "q", "g"],
    urban: ["ko", "kod", "ctr", "g"],
    dodge: ["dodge", "perf", "just", "hit"],
    misc: ["hit", "feint"],
  };
  const l = {};
  if (a[e]) {
    l.m = {};
    for (const [r] of STATS_MODES) {
      if ((e === "urban" && r !== "urbain") || (e === "results" && isUrbanMode(r))) continue;
      const d = n(statsState.m[r], t.m?.[r], a[e]);
      if (e === "coins") {
        d.bc = t.at ? t.best?.[r] || 0 : statsState.m[r]?.bc || 0;
      }
      l.m[r] = d;
    }
  }
  if (["overview", "misc", "summary"].includes(e)) {
    Object.assign(l, n(statsState, t, ["games", "secs", "app", "conn"]));
  }
  if (e === "coins") {
    l.gain = Math.max(0, (save.total || 0) - (t.total ?? statsState.base ?? 0));
    l.spent = Math.max(0, l.gain + (t.balance ?? statsState.base ?? 0) - save.coins);
  }
  if (e === "records" || e === "urban") {
    l.bestR = t.at ? t.bestR || 0 : save.bestR || 0;
  }
  if (e === "records") {
    l.bestU = t.at ? t.bestU || 0 : save.bestU || 0;
  }
  if (e === "urban") {
    l.kos = Math.max(0, (save.kos || 0) - (t.kos || 0));
  }
  if (e === "dodge") {
    l.life = n(save.life, t.life, ["dodges", "perfect", "just"]);
  }
  if (e === "days") {
    l.days = {};
    for (let i = 0; i < 14; i++) {
      const date = new Date();
      date.setDate(date.getDate() - i);
      const dayKey2 = dayKey(date);
      l.days[dayKey2] = n(statsState.days[dayKey2], t.days?.[dayKey2], ["c", "s", "g", "w", "l"]);
    }
  }
  return l;
};

SWB.stats.packetData = function (key) {
  const now = Date.now();
  const s = save.periods57?.[key]?.at;
  const since =
    s || (["rounds", "all", "ledger"].includes(key) ? SWB.stats.statisticsBook().since : SWB.stats.statsState().since);
  const a = {
    version: "5.8",
    section: key,
    label: STATS_SECTIONS[key],
    since: new Date(since).toISOString(),
    until: new Date(now).toISOString(),
  };
  if (key === "session") {
    const { ref: l, start: r, ...d } = SWB.progress.sessionEconomy();
    a.since = new Date(d.since || now).toISOString();
    a.data = { ...d, cosmetics: Math.max(0, Object.values(l).filter(Boolean).length - r) };
  } else if (key === "ledger") {
    a.data = (save.ledger43 || [])
      .filter((l) => l.t > (s || 0))
      .map(({ t: l, label: label, unit: unit, delta: delta, before: before, after: after }) => ({
        t: l,
        label: label,
        unit: unit,
        delta: delta,
        before: before,
        after: after,
      }));
    if (!s && a.data.length) {
      a.since = new Date(a.data.at(-1).t).toISOString();
    }
  } else if (key === "rounds") {
    const statisticsSnapshot = SWB.stats.statisticsSnapshot();
    a.data = {
      ring: statisticsSnapshot.ring,
      matches: statisticsSnapshot.matches.filter(
        (match) => match.ring?.ranked && match.result !== "quit" && (!s || Date.parse(match.date) > s),
      ),
    };
  } else {
    if (key === "all") {
      a.data = SWB.stats.statisticsSnapshot();
      a.sections = Object.keys(STATS_SECTIONS)
        .filter((key) => key !== "all")
        .map((key) => SWB.stats.packetData(key));
    } else {
      a.data = SWB.stats.periodData(key);
      if (a.data.m) {
        a.legend = {
          g: "parties",
          s: "secondes",
          w: "victoires",
          l: "défaites",
          d: "nuls",
          q: "abandons",
          c: "pièces",
          bc: "record de pièces",
          perf: "parfaites et de justesse",
          just: "de justesse",
          dodge: "esquives",
          hit: "coups reçus",
          ko: "K.O. infligés",
          kod: "K.O. subis",
          ctr: "contres",
          feint: "feintes lues",
        };
      }
      if (key === "misc") {
        a.context = {
          online: net.profile?.elo,
          solo: save.off?.elo,
          pass: SWB.progress.passLevel(),
          owned: ITEMS.filter((item) => item.price && save.owned[item.id]).length,
        };
      }
    }
  }
  return a;
};

SWB.stats.resetPeriod = function (e, since) {
  const statsState = SWB.stats.statsState();
  const n = { ...save.periods57 };
  const a = e === "all" ? Object.keys(STATS_SECTIONS) : [e];
  for (const r of a) {
    const d = { at: since };
    const periodData = SWB.stats.periodData(r);
    if (periodData.m) {
      d.m = {};
      for (const [key, value] of Object.entries(periodData.m)) {
        const c = statsState.m[key];
        if (c) {
          d.m[key] = Object.fromEntries(Object.keys(value).map((key) => [key, c[key] || 0]));
        }
      }
    }
    if (periodData.days) {
      d.days = JSON.parse(JSON.stringify(statsState.days));
    }
    if (periodData.life) {
      d.life = { dodges: save.life?.dodges, perfect: save.life?.perfect, just: save.life?.just };
    }
    if (r === "urban") {
      d.kos = save.kos || 0;
    }
    if (r === "coins") {
      d.total = save.total || 0;
      d.balance = save.coins || 0;
    }
    if (periodData.games != null) {
      Object.assign(d, { games: statsState.games, secs: statsState.secs, app: statsState.app, conn: statsState.conn });
    }
    n[r] = d;
  }
  const save2 = { ...save, periods57: n };
  if (e === "all") {
    save2.stats49 = {
      since: since,
      app: statsState.app,
      byMode: {},
      income: {},
      expenses: {},
      matches: [],
      chests: {},
      xp: 0,
      fans: 0,
    };
  }
  return SWB.engine.writeSave(save2)
    ? ((save.periods57 = n),
      e === "all" && (save.stats49 = save2.stats49),
      a.includes("session") && (economyCache = null),
      SWB.account.markDirty(),
      true)
    : false;
};

SWB.stats.statisticsBook = function () {
  return (
    save.stats49 ||
    (save.stats49 = {
      since: Date.now(),
      app: SWB.stats.statsState().app || 0,
      byMode: {},
      income: {},
      expenses: {},
      matches: [],
      chests: {},
      xp: 0,
      fans: 0,
    })
  );
};

SWB.stats.logTransaction = function (e) {
  const statisticsBook = SWB.stats.statisticsBook();
  const s = e.delta > 0 ? statisticsBook.income : statisticsBook.expenses;
  const n = e.unit + " · " + e.label.split(" · ")[0];
  s[n] = (s[n] || 0) + Math.abs(e.delta);
};

SWB.stats.logFight = function (e) {
  var h, g;
  if (isUrbanMode(e.mode) && e.result !== "quit") {
    e = { ...e, result: "survie" };
  }
  const statisticsBook = SWB.stats.statisticsBook();
  const s = (h = statisticsBook.byMode)[(g = e.mode)] || (h[g] = { played: 0, wins: 0, losses: 0, ms: 0, coins: 0 });
  s.played++;
  s.wins += +(e.result === "win");
  s.losses += +(e.result === "loss");
  const msActive = game.active43 || 0;
  const coins = game.cash49 || 0;
  s.ms += msActive;
  s.coins += coins;
  const { opponent: l, profile: r, ...d } = e;
  const fight = game.game === "vs" ? game.vs : null;
  const u = fight?.meter50;
  if (u?.time) {
    const myStats = fight.ps;
    d.ring = {
      opponentElo: fight.ranked?.opp ?? fight.online?.oppElo,
      opponentPeak: fight.online?.oppPeak,
      profileId: fight.mind46?.id,
      botDodges: fight.bs.dodgeOK || {},
      round: fight.round || 1,
      judges: !!fight.judge,
      smurf: !!fight.ranked?.smurf,
      ranked: !!fight.ranked,
      end: fight.end44,
      roundMs: u.rounds.slice(),
      roundLimits: [ROUND1_MS, ROUND2_MS],
      recovery: u.heal,
      hpAfterFirst: u.hp1,
      meanEnergy: +(u.energy / u.time).toFixed(2),
      emptyMs: u.empty,
      tactics: fight.tactics ? JSON.parse(JSON.stringify(fight.tactics)) : null,
      interruptions: myStats.interrupts || 0,
      dodgeGain: myStats.dodgeGain50 || 0,
      guardIdle: Math.round((myStats.idle50 || 0) * 100),
      guardImpact: Math.round((myStats.impact50 || 0) * 100),
      guardRegen: Math.round((myStats.recovered50 || 0) * 100),
    };
  }
  d.rules = "5.8";
  d.dodgeLeads = game.dodgeLeads || [];
  d.advancedDamage = fight?.ps.advDamage || 0;
  d.comboHits = fight?.tactics?.chains;
  d.comboFull = (game.game === "vs" && game.vs?.ps?.comboFull) || 0;
  d.exhaustion = (game.game === "vs" && game.vs?.ps?.winded) || 0;
  d.damageTaken = (game.game === "vs" && game.vs?.ps?.dmgTaken) || 0;
  const p = (b) => Object.values(b || {}).reduce((total, v) => total + Number(v || 0), 0);
  const advice =
    e.result !== "loss"
      ? ""
      : e.attempts >= 3 && !(e.parries > 0)
        ? "Tes parades ont toutes échoué. Entraîne le relâchement juste avant l’impact."
        : e.feints >= 3 && !e.bites
          ? "Tes feintes ne déclenchent pas de réaction. Essaie un direct."
          : p(e.tries) >= 5 && p(e.land) < p(e.tries) * 0.35
            ? "Moins de 35 % de tes coups touchent. Attends une ouverture après son attaque."
            : "";
  statisticsBook.matches.unshift({
    ...d,
    msActive: msActive,
    coins: coins,
    date: new Date().toISOString(),
    advice: advice,
  });
  statisticsBook.matches.length = Math.min(100, statisticsBook.matches.length);
};

SWB.stats.statisticsSnapshot = function () {
  const statisticsBook = SWB.stats.statisticsBook();
  const list = Object.entries(statisticsBook.byMode).map(([mode, b]) => ({
    mode: mode,
    ...b,
    coinsHour: b.ms ? Math.round((b.coins * 3600000) / b.ms) : null,
  }));
  const s = list.reduce((total, b) => total + b.ms, 0);
  const n = Object.entries(statisticsBook.income).reduce(
    (total, [text, y]) => total + (text.startsWith("coins · ") ? y : 0),
    0,
  );
  const sessionSeconds = Math.max(0, SWB.stats.statsState().app - statisticsBook.app);
  for (const g of list) {
    if (isUrbanMode(g.mode)) {
      delete g.wins;
      delete g.losses;
    }
  }
  const l = save.periods57?.rounds?.at || 0;
  const matches = statisticsBook.matches.filter(
    (match) => match.ring?.ranked && match.result !== "quit" && (!l || Date.parse(match.date) > l),
  );
  const list2 = matches.filter((match) => match.ko);
  const f = Object.entries(statisticsBook.income).reduce(
    (total, [b, y]) => total + (/^coins · (Palmarès|Remboursement)/.test(b) ? y : 0),
    0,
  );
  const list3 = matches
    .filter((match) => match.ring.roundMs?.[0] > 0)
    .map((match) => {
      const roundLimits = match.ring.roundLimits || [30000, 45000];
      const [y, v] = match.ring.roundMs;
      return [Math.min(roundLimits[0], y), Math.min(roundLimits[1], v || 0)];
    });
  const list4 = list3.filter((g) => g[1] > 0);
  const c = (list, b) =>
    list.length ? +(list.reduce((total, v) => total + b(v), 0) / list.length / 1000).toFixed(1) : null;
  return {
    version: "5.8",
    ring: {
      measured: list3.length,
      firstSeconds: c(list3, (g) => g[0]),
      secondSeconds: c(list4, (g) => g[1]),
      activeSeconds: c(list3, (g) => g[0] + g[1]),
      duels: matches.length,
      round2: list4.length,
      judges: matches.filter((match) => match.ring.judges).length,
      technical: list2.filter((g) => g.ring.round === 1).length,
      koSeconds: c(list2, (g) => g.msActive),
    },
    coinsHourNoTrophies: s ? Math.round(((n - f) * 3600000) / s) : null,
    since: new Date(statisticsBook.since).toISOString(),
    sessionSeconds: sessionSeconds,
    activeSeconds: s / 1000,
    coinsHourCombat: s ? Math.round((list.reduce((total, reward) => total + reward.coins, 0) * 3600000) / s) : null,
    coinsHourAllActive: s ? Math.round((n * 3600000) / s) : null,
    coinsHourSession: sessionSeconds ? Math.round((n * 3600) / sessionSeconds) : null,
    coins: save.coins,
    diamonds: save.diamonds || 0,
    fans: save.fans || 0,
    earnedFans: statisticsBook.fans,
    xp: statisticsBook.xp,
    passXP: save.pass?.xp || 0,
    trophies: Object.values(save.trophies).filter(Boolean).length,
    diagnostics: swbDiagnostics().length,
    modes: list,
    income: statisticsBook.income,
    expenses: statisticsBook.expenses,
    treasurySaved: statisticsBook.saved50 || 0,
    chestsMissedFull: Math.max(0, (statisticsBook.full || 0) - (statisticsBook.saved50 || 0)),
    duelChestsReceived: statisticsBook.received || {},
    chests: statisticsBook.chests,
    openings: statisticsBook.openings || [],
    matches: statisticsBook.matches.map((match) =>
      isUrbanMode(match.mode) && match.result !== "quit" ? { ...match, result: "survie" } : match,
    ),
    ledger: (save.ledger43 || [])
      .filter((g) => g.t >= statisticsBook.since)
      .map(({ t: g, label: label, unit: unit, delta: delta, after: after }) => ({
        date: new Date(g).toISOString(),
        label: label,
        unit: unit,
        delta: delta,
        after: after,
      })),
  };
};

SWB.stats.downloadStatistics = function (e) {
  const statisticsSnapshot = SWB.stats.statisticsSnapshot();
  const list = [["Section", "Index", "Mesure", "Valeur"]];
  function n(r, d = []) {
    for (const [key, value] of Object.entries(r)) {
      if (value != null) {
        if (typeof value == "object") {
          n(value, [...d, key]);
        } else {
          list.push([d[0] || "Bilan", d.slice(1).join("/"), key, value]);
        }
      }
    }
  }
  n(statisticsSnapshot);
  const a =
    "\uFEFF" +
    list.map((r) => r.map((d) => '"' + String(d).replace(/"/g, '""') + '"').join(";")).join(`\r
`);
  const link = document.createElement("a");
  link.href = URL.createObjectURL(
    new Blob([e === "csv" ? a : JSON.stringify(statisticsSnapshot, null, 2)], {
      type: e === "csv" ? "text/csv;charset=utf-8" : "application/json",
    }),
  );
  link.download = "SWB-5.8-" + new Date().toISOString().slice(0, 10) + "." + e;
  document.body.append(link);
  link.click();
  link.remove();
  setTimeout(() => URL.revokeObjectURL(link.href), 30000);
};

SWB.stats.statisticsPanel = function () {
  const statisticsSnapshot = SWB.stats.statisticsSnapshot();
  const advice = statisticsSnapshot.matches.find((match) => match.advice)?.advice;
  return `<details class="settingsOdds" open><summary>Durée des rounds · classé solo</summary>
 <p>${statisticsSnapshot.ring.measured} duels chronométrés · hors pauses et abandons</p>
 ${[
   ["Combat actif", statisticsSnapshot.ring.activeSeconds],
   ["Round 1", statisticsSnapshot.ring.firstSeconds],
   ["Round 2 · si atteint", statisticsSnapshot.ring.secondSeconds],
   ["K.O. uniquement", statisticsSnapshot.ring.koSeconds],
 ]
   .map(([s, n]) => '<div class="statLine">' + s + "<b>" + (n == null ? "—" : n + " s") + "</b></div>")
   .join("")}
 <p>${statisticsSnapshot.ring.round2} sur ${statisticsSnapshot.ring.duels} au round 2 · ${statisticsSnapshot.ring.technical} K.O. techniques · ${statisticsSnapshot.ring.judges} aux points</p><small>Format actuel · 2 × 35 s. Les anciens formats restent inclus jusqu’au prochain paquet avec remise à zéro.</small>${SWB.stats.packetTools("rounds")}</details>
 <details class="settingsOdds"><summary>Télécharger mes données</summary>
 <p>Coffres manqués faute de place · ${statisticsSnapshot.chestsMissedFull}</p><p>Maîtrise du marteau · ${Math.min(25, save.master49?.wins || 0)}/25 victoires · ${Object.keys(save.master49?.seen || {}).length}/12 techniques réussies</p>
 <p>Période de suivi · pièces par heure</p>
 ${[
   ["Combat seul", statisticsSnapshot.coinsHourCombat],
   ["Hors palmarès / temps actif", statisticsSnapshot.coinsHourNoTrophies],
   ["Tous gains / temps actif", statisticsSnapshot.coinsHourAllActive],
   ["Tous gains / temps visible", statisticsSnapshot.coinsHourSession],
 ]
   .map(([s, n]) => `<div class="statLine">${s}<b>${n ?? "—"}</b></div>`)
   .join("")}
 <p>${statisticsSnapshot.modes.map((mode) => mode.mode + " · " + mode.coins + " pièces").join(" / ")}</p>
 <p>${advice || ""}</p><small>100 derniers combats et 60 dernières opérations au maximum. Aucun identifiant de compte.</small>
 <div class="statLine"><button data-export="json">JSON ↓</button><button data-export="csv">CSV ↓</button></div>${SWB.stats.packetTools("all")}</details>`;
};

const isUrbanMode = (mode) => /^(urbain|ultime|urban|ultimate)$/i.test(mode);

const STATS_MODES = [
  ["classic", "Classique"],
  ["ultime", "Ultime"],
  ["urbain", "Urbain"],
  ["boss", "Boss"],
  ["duel", "Duel en ligne"],
  ["duel hors ligne", "Duel classé hors ligne"],
  ["bot", "Entraînement bot"],
  ["bot special", "Bots spéciaux"],
];

const fillDefaults = (day, e) => {
  for (const key in e) {
    if (day[key] === undefined) {
      day[key] = e[key];
    }
  }
  return day;
};

const STATS_SECTIONS = {
  session: "Session en cours",
  ledger: "Journal",
  rounds: "Durée des rounds",
  summary: "Bilan des combats",
  reflex: "Mes réflexes",
  records: "Mes records",
  overview: "Pièces et temps de jeu",
  coins: "Pièces par mode",
  time: "Temps par mode",
  results: "Victoires et défaites",
  urban: "Urbain",
  dodge: "Esquives",
  days: "Activité sur 14 jours",
  misc: "Divers",
  all: "Toutes les statistiques",
};
