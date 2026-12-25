/* Connexion, amis et recherche d'adversaire */

SWB.engine.netRetry = async function (e) {
  if (window.swbPlayer41 && !((net.db && !e) || netRetryBusy)) {
    netRetryBusy = true;
    clearTimeout(netRetryTimer);
    try {
      await SWB.network.initNet();
    } catch (err) {
      SWB.engine.reportIncident("engine.netRetry.1", err);
    }
    netRetryBusy = false;
    if (!net.db) {
      netRetryCount++;
      netRetryTimer = setTimeout(SWB.engine.netRetry, Math.min(60000, 3000 * netRetryCount));
    } else {
      netRetryCount = 0;
      try {
        SWB.account.accountRender();
      } catch (err) {
        SWB.engine.reportIncident("engine.netRetry.2", err);
      }
    }
  }
};

SWB.network.initNet = async function () {
  if (!window.swbPlayer41) return;
  const claude = window.claude;
  if (!claude || typeof claude.use != "function") {
    SWB.network.renderOnline();
    return;
  }
  let t = null;
  let s = null;
  let room = null;
  const list = await Promise.allSettled([claude.use("db"), claude.use("user"), claude.use("room")]);
  [t, s, room] = list.map((l) => (l.status === "fulfilled" ? l.value : null));
  net.err = [
    ...new Set(
      list
        .filter((l) => l.status === "rejected")
        .map((l) => (l.reason && (l.reason.message || l.reason.msg || l.reason.error_description)) || String(l.reason)),
    ),
  ].join(" · ");
  net.db = t;
  net.user = s;
  net.room = room;
  try {
    if (s) {
      net.me = await s.id();
    }
  } catch (err) {
    SWB.engine.reportIncident("network.initNet.1", err);
  }
  try {
    if (!labLocked && s && (await s.isOwner())) {
      net.owner = true;
      if (!save.testAcc) {
        byId("playF").hidden = false;
        byId("playRep").hidden = false;
        net.dev = true;
        SWB.ui.hud();
        SWB.tools.replayCount();
      }
    }
  } catch (err) {
    SWB.engine.reportIncident("network.initNet.2", err);
  }
  if (t && net.me)
    try {
      const [doc, doc2] = await Promise.all([t.doc("players/" + net.me).get(), t.doc("runs/" + net.me).get()]);
      if (doc.exists) {
        Object.assign(net.profile, doc.data());
      }
      if (doc2.exists && Array.isArray(doc2.data()?.list)) {
        net.runs = doc2.data().list.slice();
      }
      net.ready = true;
      net.unBoard?.();
      net.unBoard = t
        .collection("players")
        .orderBy("elo", "desc")
        .limit(50)
        .onSnapshot(
          (d) => {
            net.board = d.docs.map((doc) => Object.assign({ id: doc.id }, doc.data()));
            SWB.network.playerNames(net.board.map((f) => f.id)).then(SWB.network.renderOnline);
            SWB.network.renderOnline();
          },
          () => {},
        );
    } catch {
      net.ready = false;
    }
  if (room && net.ready && window.swbPlayer41 === net.me) {
    net.roomOk = true;
    net.social = null;
    SWB.network.friendLobby("poll");
    net.unPeers?.();
    net.unPeers = room.onPeers(
      () => {
        if (net.room === room && net.ready) {
          net.roomOk = true;
        }
        SWB.network.renderOnline();
      },
      () => {
        net.roomOk = false;
        SWB.stats.recordEvent("disconnect", { mode: SWB.stats.modeTelemetry() });
        SWB.network.renderOnline();
      },
    );
    pushPresence({ st: "idle", elo: net.profile.elo, cc: save.country || "" });
  }
  if (save.devTools && !save.testAcc) {
    SWB.network.enableTools();
  }
  SWB.ui.renderMenu();
  SWB.network.renderOnline();
};

SWB.network.enableTools = function () {
  if (!save.testAcc) {
    net.tools = true;
    byId("playF").hidden = false;
    byId("playRep").hidden = false;
    try {
      SWB.tools.replayCount();
    } catch (err) {
      SWB.engine.reportIncident("network.enableTools.1", err);
    }
  }
};

SWB.network.developerOfflineUnlock = function () {
  if (!devUnlocked) return;
  for (const item of ITEMS) save.owned[item.id] = true;
  const passState = SWB.progress.passState();
  passState.plus = true;
  for (let i = 0; i < activePass.tiers.length; i++) {
    passState.got[i + "f"] = passState.got[i + "f"] || 1;
    passState.got[i + "p"] = passState.got[i + "p"] || 1;
  }
  SWB.engine.persist();
};

SWB.network.isTestMode = function () {
  if (save.testAcc) {
    net.dev = false;
    net.tools = false;
    save.devTools = false;
    save.statsRole = false;
    try {
      if (devUnlocked) {
        devUnlocked = false;
        localStorage.removeItem("swb-ghost");
        SWB.catalog.ghostApply();
      }
    } catch (err) {
      SWB.engine.reportIncident("network.isTestMode.1", err);
    }
    try {
      SWB.tools.modApply();
    } catch (err) {
      SWB.engine.reportIncident("network.isTestMode.2", err);
    }
    try {
      byId("playF").hidden = true;
      byId("playRep").hidden = true;
    } catch (err) {
      SWB.engine.reportIncident("network.isTestMode.3", err);
    }
    try {
      const passState = SWB.progress.passState();
      if (passState.plusDev) {
        passState.plus = false;
      }
    } catch (err) {
      SWB.engine.reportIncident("network.isTestMode.4", err);
    }
    try {
      SWB.engine.persist();
      SWB.ui.renderMenu();
      SWB.ui.hud();
    } catch (err) {
      SWB.engine.reportIncident("network.isTestMode.5", err);
    }
  }
};

SWB.network.developerPerks = function () {
  if (save.testAcc) {
    SWB.network.isTestMode();
    return;
  }
  if (devUnlocked) {
    net.dev = true;
    save.devTools = true;
    try {
      SWB.network.enableTools();
    } catch (err) {
      SWB.engine.reportIncident("network.developerPerks.1", err);
    }
    try {
      SWB.ui.hud();
    } catch (err) {
      SWB.engine.reportIncident("network.developerPerks.2", err);
    }
  }
};

SWB.network.logRun = function (mode, result) {
  if (!game.tuto) {
    save.lastPlay = Date.now();
    save.fansIdleApplied = 0;
  }
  if (
    game.modRun ||
    (SWB.progress.settleEconomy(mode, result),
    SWB.stats.statsRun(mode, result || "loss"),
    !game.free && !game.tuto && SWB.ui.weekAdd("games"),
    game.free || game.tuto || !net.db || !net.db.logRun)
  )
    return;
  const s = game.t;
  const runCoins = game.runCoins;
  const a = net.db;
  setTimeout(() => {
    if (net.db === a && net.ready) {
      a.logRun({ mode: mode, coins: Math.max(0, Math.round(runCoins || 0)), seconds: Math.round(s / 1000) }).catch(
        (err) => SWB.engine.reportIncident("P9174", err),
      );
    }
  }, 2500);
};

SWB.network.renderHand = function () {
  const e = (save.hand = stanceSide(save.hand));
  document
    .querySelectorAll("#handSeg [data-h]")
    .forEach((element) => element.setAttribute("aria-pressed", element.dataset.h === e));
};

SWB.network.renderOnline = function () {
  SWB.ui.renderDuelTab();
  try {
    SWB.duel.renderFights();
  } catch (err) {
    SWB.engine.reportIncident("network.renderOnline.1", err);
  }
  SWB.network.renderHand();
  const profile = net.profile;
  const rankOf = SWB.network.rankOf(profile.elo);
  {
    const offBoxEl = byId("offBox");
    offBoxEl.hidden = false;
    {
      const offlineHtml = SWB.network.offlineHtml();
      if (offBoxEl._h !== offlineHtml) {
        offBoxEl._h = offlineHtml;
        offBoxEl.innerHTML = offlineHtml;
      }
    }
  }
  byId("oElo").textContent = profile.elo;
  if (byId("oEmb").dataset.k !== String(rankIndexOf(profile.elo))) {
    byId("oEmb").dataset.k = rankIndexOf(profile.elo);
    byId("oEmb").innerHTML = SWB.ui.rankEmblem(rankIndexOf(profile.elo));
  }
  const oRankEl = byId("oRank");
  oRankEl.textContent = profile.games < 5 ? "Reconnaissance " + profile.games + "/5" : rankOf.name;
  oRankEl.style.setProperty("--rk", rankOf.color);
  byId("oWL").textContent =
    `${profile.wins} victoire${profile.wins > 1 ? "s" : ""} · ${profile.losses} défaite${profile.losses > 1 ? "s" : ""}${profile.draws ? ` · ${profile.draws} nul${profile.draws > 1 ? "s" : ""}` : ""} · pic Elo ${profile.peak}`;
  const social = net.social;
  const ready = net.ready && social && !net.err55;
  byId("oDot").className = "dot" + (ready ? " live" : "");
  byId("oStatus").textContent = window.swbPlayer41
    ? net.err55 ||
      (ready
        ? net.match
          ? "Connexion au ring…"
          : net.searching
            ? social.mode === "invite"
              ? "Défi envoyé · " + social.seconds + " s"
              : "Recherche · " +
                Math.floor((Date.now() - net.searchStart) / 1000) +
                " s · " +
                social.waiting +
                " en file"
            : social.online +
              " en ligne · " +
              social.waiting +
              " en file · " +
              social.playing +
              " duel" +
              (social.playing === 1 ? "" : "s")
        : "Connexion au salon…")
    : "Pas connecté";
  SWB.network.renderFriends();
  SWB.account.renderRival();
  const oSearchEl = byId("oSearch");
  oSearchEl.disabled = !window.swbPlayer41 || !!net.match;
  if (net.searching) {
    SWB.ui.bigButtonText(oSearchEl, social?.mode === "invite" ? "Défi envoyé" : "Recherche en cours", "Annuler", "");
  } else if (net.err55 || !net.ready) {
    SWB.ui.bigButtonText(oSearchEl, "Connexion interrompue", "Réessayer", "");
  } else {
    SWB.ui.bigButtonText(
      oSearchEl,
      "En ligne · classé",
      "Chercher un adversaire",
      "Un joueur de ton niveau · 70 Elo d’écart maximum",
    );
  }
  SWB.ui.bigButtonText(byId("connectButton"), "En ligne · classé", "Se connecter", "Affronte de vrais joueurs");
  oSearchEl.classList.toggle("searching", net.searching);
  byId("oGhost").textContent = "Défi ultime";
  byId("oGhost").classList.toggle("hot", net.searching && Date.now() - net.searchStart > 12000);
  byId("oNote").textContent = "";
  const oBoardEl = byId("oBoard");
  oBoardEl.textContent = "";
  if (!SWB.stats.boardTelemetry().length) {
    const element = document.createElement("li");
    element.innerHTML = '<span class="empty"></span>';
    element.firstChild.textContent = net.ready
      ? "Personne n'est encore classé. Joue un match pour ouvrir le classement."
      : "Classement disponible en ligne uniquement.";
    oBoardEl.appendChild(element);
    return;
  }
  SWB.stats.boardTelemetry().forEach((d, index) => {
    const element = document.createElement("li");
    if (d.id === net.me) {
      element.className = "me";
    }
    const rankOf = SWB.network.rankOf(+d.elo || 1000);
    const c = [
      ["pos", index + 1],
      [
        "nm",
        (flagEmoji(d.id === net.me ? save.country : d.cc)
          ? flagEmoji(d.id === net.me ? save.country : d.cc) + " "
          : "") + (d.id === net.me ? "Toi" : d.name || playerNameOf(d.id)),
      ],
      ["rk", rankOf.name],
      [
        "el",
        (+d.elo || 1000) +
          `
Pic ` +
          Math.max(+d.elo || 1000, +d.peak || 0),
      ],
    ];
    for (const [className, text] of c) {
      const element2 = document.createElement("span");
      element2.className = className;
      element2.textContent = text;
      if (className === "rk") {
        element2.style.setProperty("--rk", rankOf.color);
      }
      element.appendChild(element2);
    }
    oBoardEl.appendChild(element);
  });
};

SWB.network.myPeer = function () {
  return net.room?.key;
};

SWB.network.renderFriends = function () {
  const frListEl = byId("frList");
  const inviteEl = byId("friendInvite");
  const ready = net.ready && net.social;
  byId("frAdd").disabled = !ready || !!net.err55;
  const incoming = ready?.incoming;
  inviteEl.hidden = !incoming || !!net.match || game.mode === "play" || !!net.err55;
  if (!inviteEl.hidden) {
    inviteEl.dataset.id = incoming.id;
    byId("friendChallenger").textContent = incoming.name + " te défie";
    byId("friendClock").textContent = incoming.elo + " Elo · " + incoming.seconds + " s";
  }
  const a = [...(ready?.contacts || []), ...(ready?.blocked || []).map((d) => ({ ...d, kind: "blocked" }))];
  const l = JSON.stringify([a, net.searching]);
  if (frListEl.key55 === l) return;
  frListEl.key55 = l;
  frListEl.replaceChildren();
  const r = {
    busy: "En combat",
    idle: "En ligne",
    queue: "En recherche",
    duel: "En duel",
    offline: "Hors ligne",
    invite: "Défi en cours",
  };
  for (const d of a) {
    const element = document.createElement("li");
    const element2 = document.createElement("div");
    const element3 = document.createElement("strong");
    const element4 = document.createElement("small");
    element.dataset.id = d.id;
    element3.textContent = d.name;
    element4.textContent =
      { sent: "En attente", received: "Demande reçue", blocked: "Bloqué" }[d.kind] ||
      r[d.status] + " · " + d.elo + " Elo";
    element2.append(element3, element4);
    element.append(element2);
    const h = (social, text) => {
      const button = document.createElement("button");
      button.type = "button";
      button.dataset.social = social;
      button.textContent = text;
      element.append(button);
    };
    if (d.kind === "received") {
      h("accept", "Accepter");
      h("reject", "Refuser");
    }
    if (d.kind === "sent") {
      h("reject", "Annuler");
    }
    if (d.kind === "friend") {
      if (d.status === "idle" && !net.searching) {
        h("invite", "Défier");
      }
      h("remove", "Retirer");
    }
    if (d.kind === "blocked") {
      h("unblock", "Débloquer");
    } else {
      if (d.kind !== "sent") {
        h("block", "Bloquer");
      }
    }
    frListEl.append(element);
  }
  if (!a.length && ready) {
    frListEl.textContent = "Envoie une demande avec le pseudo de ton ami.";
  }
};

SWB.network.friendLobby = function (e = "poll", who = "") {
  const s = net.me;
  const key = net.room?.key;
  if (!net.ready || !key || s !== window.swbPlayer41 || !window.swb41 || (e === "poll" && net.pending55)) return;
  net.pending55 = (net.pending55 || 0) + 1;
  const a = async () => {
    if (s === window.swbPlayer41)
      try {
        const l = new AbortController();
        const r = setTimeout(() => l.abort(), 8500);
        let d;
        try {
          d = await window.swb41
            .rpc("swb_lobby55", { cmd: e, device: key, who: who, busy: game.mode === "play" && !net.match })
            .abortSignal(l.signal);
        } finally {
          clearTimeout(r);
        }
        if (s !== window.swbPlayer41) return;
        if (d.error) throw d.error;
        const data = d.data;
        if (!data?.mode) return;
        const social = net.social;
        net.social = data;
        net.err55 = "";
        if (data.message || e !== "poll") {
          byId("frMsg").textContent = data.message || "";
        }
        if (data.message && e === "poll") {
          SWB.ui.toast("Duel", data.message, "En ligne");
        }
        if (e === "request") {
          byId("frIn").value = "";
        }
        if (
          data.contacts.some(
            (contact) =>
              contact.kind === "received" &&
              !social?.contacts?.some((contact2) => contact2.id === contact.id && contact2.kind === "received"),
          ) &&
          game.mode !== "play"
        ) {
          SWB.ui.toast("Demande d’amitié", "Ouvre Duel puis Amis pour répondre.", "En ligne");
        }
        net.searching = ["queue", "invite"].includes(data.mode);
        if (net.searching && net.cancel55) return;
        if (["queue", "yes", "invite"].includes(e)) {
          net.expect55 = true;
        }
        if (net.searching && !net.searchStart) {
          net.searchStart = Date.now();
        }
        if (!net.searching) {
          net.searchStart = 0;
        }
        if (data.duel && !net.match) {
          if (game.mode === "play" || net.cancel55 || document.hidden || (!net.expect55 && e !== "yes")) {
            SWB.network.friendLobby("leave", data.duel.mid);
            return;
          }
          net.expect55 = false;
          SWB.combat.beginMatch(data.duel.mid, 0, data.duel, data.duel.first);
        }
        if (!data.duel && !net.searching && e !== "leave") {
          net.expect55 = false;
        }
        if (byId("online").hidden) {
          SWB.network.renderFriends();
        } else {
          SWB.network.renderOnline();
        }
      } catch (err) {
        if (s !== window.swbPlayer41) return;
        const text =
          err.code === "P0001"
            ? err.message
            : err.code === "PGRST202" || err.code === "42883"
              ? "Migration Supabase 5.5 requise"
              : "Salon indisponible · vérifie la connexion";
        if (e === "queue") {
          net.searching = false;
          net.expect55 = false;
        }
        if (err.code !== "P0001" || text.includes("appareil")) {
          net.err55 = text;
        }
        byId("frMsg").textContent = text;
        if (e !== "poll") {
          SWB.ui.toast("Duel", text, "En ligne");
        }
        SWB.network.renderOnline();
      }
  };
  net.tasks55 = (net.tasks55 || Promise.resolve()).then(a, a).finally(() => {
    net.pending55--;
    net.last55 = Date.now();
  });
  return net.tasks55;
};

SWB.network.startSearch = function () {
  if (!(net.match || net.searching)) {
    net.searching = true;
    net.cancel55 = false;
    net.expect55 = true;
    net.searchStart = Date.now();
    SWB.network.friendLobby("queue");
  }
};

SWB.network.cancelSearch = function () {
  net.cancel55 = true;
  net.searching = false;
  net.expect55 = false;
  SWB.network.friendLobby("cancel");
};

let netRetryBusy = false;
let netRetryCount = 0;
let netRetryTimer = null;
