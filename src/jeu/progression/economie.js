/* Comptes de la session : pièces, fans, XP */

SWB.progress.thresholdEconomy = function (e) {
  const t = [
    [0, 0],
    [5, 300],
    [10, 1200],
    [20, 4800],
    [30, 12000],
    [40, 24000],
    [50, 42000],
    [75, 90000],
    [100, 180000],
  ];
  for (let i = 1; i < t.length; i++) {
    const [n, a] = t[i - 1];
    const [l, r] = t[i];
    if (e <= l) return a + Math.round(((e - n) * (r - a)) / (l - n));
  }
  return 180000 + (e - 100) * 3600;
};

SWB.progress.sessionEconomy = function () {
  if (!economyCache || economyCache.ref !== save.owned) {
    economyCache = {
      since: Date.now(),
      ref: save.owned,
      start: Object.keys(save.owned).filter((key) => save.owned[key]).length,
      ms: 0,
      n: 0,
      w: 0,
      duels: 0,
      hits: 0,
      tries: 0,
      gain: 0,
      cost: 0,
      xp: 0,
      fans: 0,
    };
  }
  return economyCache;
};

SWB.progress.clockEconomy = function (e) {
  if (!(
    game.mode !== "play" ||
    game.paused ||
    document.hidden ||
    game.settled43 ||
    game.free ||
    game.tuto ||
    game.modRun ||
    game.aca ||
    game.t < game.countEnd ||
    (game.game === "vs" && (!game.vs?.started || game.vs.over || game.vs.train))
  )) {
    game.active43 = (game.active43 || 0) + Math.min(50, Math.max(0, e));
  }
};

SWB.progress.tierXPEconomy = function (passState, step) {
  const s = Math.max(0, Math.min(step, activePass.tiers.length * activePass.step - passState.xp));
  passState.xp += s;
  SWB.progress.sessionEconomy().xp += s;
};

SWB.progress.payoutEconomy = function (e, t, s, n, passActive) {
  function l(r, d) {
    const f = (e[r] || 0) + t * d;
    const u = Math.floor(f / 3600000);
    e[r] = f - u * 3600000;
    return u;
  }
  return {
    coins: l("cash", ECO.combat.base + ECO.combat.win * s),
    fans: l("fan", 450 + 300 * s + n),
    xp: l(passActive.id, PASS_XP_PER_HOUR),
  };
};

SWB.progress.settleEconomy = function (e, result) {
  if (
    (game.game === "vs" && game.vs?.quit) ||
    game.settled43 ||
    !game.active43 ||
    game.free ||
    game.tuto ||
    game.modRun ||
    game.aca
  )
    return 0;
  game.settled43 = true;
  if (game.game === "vs" && game.vs?.online?.friendly) {
    game.cash49 = 0;
    game.coinDetail = "Amical · sans récompense";
    return 0;
  }
  const sessionEconomy = SWB.progress.sessionEconomy();
  const fight = game.game === "vs" ? game.vs : null;
  const a = result === "win";
  const ranked = fight && (fight.ranked || (fight.online && !fight.online.friendly));
  const r = ranked && (fight.ranked?.opp || fight.online?.oppElo) > (fight.eloRes?.before || 1000) + 50;
  const d =
    fight || e === "boss" || e === "duel"
      ? a
        ? 1
        : result === "draw"
          ? 0.5
          : 0
      : Math.min(1, ((game.dodges || 0) + (game.kos || 0) * 2) / Math.max(10, game.active43 / 3000));
  const f = ranked && a ? (r ? 30 : 0) + (fight.awaited ? 60 : 0) : 0;
  const cash = save.e43?.cash || 0;
  let {
    coins: p,
    fans: fans,
    xp: h,
  } = SWB.progress.payoutEconomy(save.e43 || (save.e43 = {}), game.active43, d, f, SWB.progress.passActive());
  if (
    fight?.ranked &&
    !fight.online &&
    a &&
    game.active43 >= 15000 &&
    Object.values(fight.ps?.land || {}).some((value) => value > 0)
  ) {
    if (!p) {
      p = 1;
      save.e43.cash = cash;
    }
  }
  const passActive = SWB.progress.passActive();
  const b = save.pass?.id === passActive.id ? save.pass : save.passArc?.[passActive.id];
  h = Math.max(0, Math.min(h, passActive.tiers.length * passActive.step - (b?.xp || 0)));
  SWB.stats.statisticsBook().fans += fans;
  SWB.stats.statisticsBook().xp += h;
  game.cash49 = p;
  sessionEconomy.ms += game.active43;
  sessionEconomy.n++;
  sessionEconomy.w += +a;
  sessionEconomy.fans += fans;
  if (fight || e === "boss" || e === "duel") {
    sessionEconomy.duels++;
  }
  if (fight?.ps) {
    const y = (v) => Object.values(v || {}).reduce((total, S) => total + Math.max(0, S), 0);
    sessionEconomy.tries += y(fight.ps.tries);
    sessionEconomy.hits += y(fight.ps.land);
  }
  if (ranked && a) {
    SWB.progress.addHype(15 + f / 6);
  }
  SWB.progress.recordTransaction(p, "Combat");
  if (fans) {
    SWB.progress.addFans(fans, "game");
  }
  if (h) {
    SWB.progress.addPassXp(h, true);
  }
  game.coinDetail = [
    game.coinDetail,
    p ? "" : "Crédit cumulé " + Math.floor(save.e43.cash / 36000) + " %",
    ((game.fans58 = fans), "+" + fans + " fans"),
  ]
    .filter(Boolean)
    .join(" · ");
  SWB.stats.recordFight(e, result);
  SWB.engine.persist();
  return p;
};

SWB.progress.sessionHTMLEconomy = function () {
  const passActive = SWB.progress.passActive();
  const t = save.pass?.id === passActive.id ? save.pass : save.passArc?.[passActive.id];
  const count = Math.min(passActive.tiers.length, Math.floor((t?.xp || 0) / passActive.step));
  const sessionEconomy = SWB.progress.sessionEconomy();
  const a = Math.floor(sessionEconomy.ms / 60000);
  const l = Math.floor(sessionEconomy.ms / 1000) % 60;
  const text = (save.ledger43 || [])
    .filter((d) => d.t > (save.periods57?.ledger?.at || 0))
    .map(
      (d) =>
        `<div><span>${new Date(d.t).toLocaleString("fr-FR", { day: "2-digit", month: "2-digit", hour: "2-digit", minute: "2-digit" })} · ${escapeHtml(d.label)}</span><b>${d.delta > 0 ? "+" : ""}${Number(d.delta)} ${d.unit === "coins" ? "p" : "gem."} · ${Number(d.before)} → ${Number(d.after)}</b></div>`,
    )
    .join("");
  return `<section class="questSummary"><strong>Combat actif · ${a} min ${l} s</strong>
 <div><span>${sessionEconomy.n} combats terminés</span><b>${sessionEconomy.w}/${sessionEconomy.duels} victoires en face-à-face</b></div>
 <div><span>Précision en duel</span><b>${sessionEconomy.tries ? Math.round((sessionEconomy.hits / sessionEconomy.tries) * 100) + " %" : "—"}</b></div>
 <div><span>Pièces</span><b>+${sessionEconomy.gain} / −${sessionEconomy.cost}</b></div>
 <div><span>+${sessionEconomy.fans} fans · +${sessionEconomy.xp} XP</span><b>+${Math.max(0, Object.values(save.owned).filter(Boolean).length - sessionEconomy.start)} cosmétiques</b></div>
 <div><span>Pass actif · palier ${count}/${passActive.tiers.length}</span><b>${count === passActive.tiers.length ? "Terminé" : ((t?.xp || 0) % passActive.step) + " / " + passActive.step + " XP"}</b></div>
 <div><span>Prochaine pièce de combat</span><b>${Math.floor((save.e43?.cash || 0) / 36000)} %</b></div>
 ${SWB.stats.packetTools("session")}<details><summary>Journal · 60 dernières opérations</summary>${text || "Aucune opération enregistrée."}${SWB.stats.packetTools("ledger")}</details></section>`;
};

let economyCache;
