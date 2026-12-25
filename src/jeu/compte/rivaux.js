/* Rivaux */

SWB.account.reportRival = async function (match, t = {}) {
  if (match.friendly || !window.swb41) return "offline";
  const { data: s, error: n } = await window.swb41.rpc("swb_duel47", { game_id: match.mid, rival: match.oppId, ...t });
  if (n) throw n;
  return s.status;
};

SWB.account.labelRival = function (fight, text) {
  fight.notice47 = text;
  const verdictEl = byId("verdictBox");
  if (verdictEl && game.vs === fight) {
    verdictEl.textContent = text;
  }
};

SWB.account.settleRival = async function (fight, t, s) {
  const online = fight.online;
  const a = net.me;
  if (online.friendly) return SWB.account.labelRival(fight, "Amical · sans Elo");
  if (online.left || fight.quit || s === "forfeit")
    return SWB.account.labelRival(fight, "Duel interrompu · Elo inchangé");
  SWB.account.labelRival(fight, "Résultat en attente des deux joueurs");
  const l = { mine: clamp(Math.round(game.hp), 0, 100), theirs: clamp(Math.round(fight.botHp), 0, 100) };
  try {
    await online.ticket47;
    for (const r of [0, 800, 1700, 3200, 5500]) {
      if (r) {
        await new Promise((c) => setTimeout(c, r));
      }
      if (net.me !== a) return;
      const reportRival = await SWB.account.reportRival(online, l);
      if (reportRival === "pending") continue;
      if (reportRival !== "confirmed")
        return SWB.account.labelRival(
          fight,
          reportRival === "conflict" ? "Scores divergents · Elo inchangé" : "Duel non validé · sans Elo",
        );
      const data = (await net.db.doc("players/" + a).get()).data();
      if (net.me !== a) return;
      const elo = net.profile.elo;
      const elo2 = data.elo;
      Object.assign(net.profile, data);
      save.rank = { ...net.profile };
      fight.eloRes = { before: elo, after: elo2 };
      save.onHist = [
        ...(save.onHist || []),
        {
          provisional: data.games < 5,
          peak: data.peak,
          oppPeak: online.oppPeak,
          e: elo2,
          d: elo2 - elo,
          o: online.oppElo,
          r: t,
          at: Date.now(),
        },
      ].slice(-200);
      game.rankWin49 = t === 1 ? game.runId : null;
      SWB.ui.unlock("online1");
      if (t === 1) {
        SWB.ui.unlock("win1");
      }
      if (elo2 >= 1300) {
        SWB.ui.unlock("rankOr");
      }
      if (elo2 >= 1700) {
        SWB.ui.unlock("rankDiam");
      }
      SWB.network.rankRewards();
      SWB.engine.persist();
      SWB.network.renderOnline();
      return SWB.account.labelRival(fight, "Résultat confirmé · " + elo2 + " Elo");
    }
    SWB.account.labelRival(fight, "Confirmation manquante · vérifie ton classement plus tard");
  } catch {
    SWB.account.labelRival(fight, "Validation indisponible · classement à vérifier");
  }
};

SWB.account.opponentSummary = function (fight, judge, judge2, n) {
  const online = fight.online;
  if (!online || !online.oppId || !fight.started || online.left || n === "forfeit" || fight.quit) return;
  let list = save.rivals47 || [];
  const r = list.find((d) => d.id === online.oppId) || { id: online.oppId, w: 0, l: 0, d: 0, ko: 0, run: 0, best: 0 };
  if (r.last !== online.mid) {
    r.name = online.name47;
    r.peak = Math.max(r.peak || 0, online.oppPeak || online.oppElo);
    r.elo = online.oppElo;
    r.peaks ?? (r.peaks = []);
    if (online.oppPeak && r.peaks.at(-1)?.elo !== online.oppPeak) {
      r.peaks = [...r.peaks, { at: Date.now(), elo: online.oppPeak }].slice(-12);
    }
    r.last = online.mid;
    r[judge2 ? "d" : judge ? "w" : "l"]++;
    if (judge && fight.botHp <= 0 && !fight.withdraw47) {
      r.ko++;
    }
    r.run = judge ? r.run + 1 : 0;
    r.best = Math.max(r.best, fight.best46 || 0);
    save.rivals47 = [r, ...list.filter((d) => d !== r)].slice(0, 30);
    fight.rival47 = r;
    SWB.engine.persist();
  }
};

SWB.account.cardRival = function (e) {
  return `<article class="rivalCard"><small>${e.w + e.l + e.d} DUELS · ${e.ko} K.O. INFLIGÉS</small><h4>${escapeHtml(String(e.name))}</h4>
 <div><b>${e.w} V</b> · ${e.d} N · ${e.l} D</div>
 ${e.peak ? "<p>Dernier Elo · " + Number(e.elo) + " · Pic observé " + Number(e.peak) + "</p>" : ""}
 ${e.peaks?.length > 1 ? "<p>Historique des pics · " + e.peaks.map((peak) => Number(peak.elo)).join(" → ") + "</p>" : ""}
 <p>Série actuelle · ${e.run} victoire(s)<br>Meilleur enchaînement · ${e.best}/3</p>
 <button type="button" data-rematch="${escapeHtml(String(e.id))}">Revanche amicale ↗</button></article>`;
};

SWB.account.renderRival = function () {
  const rivalsEl = byId("rivalsPanel");
  const list = save.rivals47 || [];
  if (!rivalsEl) return;
  rivalsEl.hidden = !list.length;
  const text = list.map(SWB.account.cardRival).join("");
  if (rivalsEl.last47 !== text) {
    rivalsEl.last47 = text;
    byId("rivalRows").innerHTML = text;
  }
};

SWB.account.linkRival = function (match) {
  const room = match.room;
  match.last47 = Date.now();
  const s = (n) => room.emit("sync47", { ...n, from: SWB.network.myPeer(), mid: match.mid }).catch(() => {});
  room.on("sync47", ({ data: n }) => {
    if (!(net.match !== match || !n || n.from !== match.oppPeer || n.mid !== match.mid)) {
      match.last47 = Date.now();
      match.gone47 = 0;
      if (n.ping) {
        s({ pong: n.ping });
      }
      if (n.pong && n.pong === match.sent47) {
        match.rtt47 = Date.now() - n.pong;
      }
    }
  });
  match.timer47 = setInterval(() => {
    if (match.finished || net.match !== match) {
      SWB.account.stopRival(match);
      return;
    }
    match.sent47 = Date.now();
    s({ ping: match.sent47 });
    if (match.started && game.vs?.online === match && !game.vs.over) {
      room.presence({
        hp: Math.max(0, game.hp),
        stamina: game.vs.pAtk.v,
        guard: !!game.vs.guard,
        stance: game.player.stance,
      });
    }
    const n = match.sent47 - match.last47;
    const a = !!match.gone47 || n > 5000;
    const signalEl = byId("signalButton");
    signalEl.hidden = !match.started || game.mode !== "play";
    signalEl.textContent = a ? "Reconnexion…" : match.rtt47 != null ? match.rtt47 + " ms" : "Connexion…";
    signalEl.classList.toggle("poor", a || match.rtt47 > 180);
    if (
      (n > 15000 || (match.gone47 && Date.now() - match.gone47 > 10000)) &&
      match.started &&
      !game.vs?.over &&
      game.vs?.online === match
    ) {
      match.left = match.finished = true;
      SWB.account.stopRival(match);
      game.vs.over = true;
      game.mode = "menu";
      SWB.stats.recordFight("duel", "quit");
      SWB.combat.leaveMatch(match);
      net.match = null;
      game.pvp = null;
      SWB.ui.show("online");
      SWB.ui.toast("Duel interrompu", "Connexion perdue. Aucun résultat classé.", "Duel");
    }
  }, 1500);
};

SWB.account.stopRival = function (match) {
  clearInterval(match.timer47);
  if (net.match === match) {
    byId("signalButton").hidden = true;
  }
};

SWB.account.judgeRival = function (fight) {
  if (!fight.judge) return "";
  const lca = fight.lca;
  return (
    '<details class="judgesPanel"><summary>Comprendre les trois votes</summary>' +
    fight.judge.cards
      .map(
        (card, index) =>
          `<div><b>${JUDGES[index].n} · ${card.pp} – ${card.bb}</b><br>${SWB.duel.reasonRival(card, lca)}<br>Note cumulée · ${card.a.toLocaleString("fr-FR")} contre ${card.b.toLocaleString("fr-FR")}</div>`,
      )
      .join("") +
    "</details>"
  );
};
