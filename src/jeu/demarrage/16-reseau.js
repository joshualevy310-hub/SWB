/* Boutons du jeu en ligne */

byId("eloPop").addEventListener("click", (event) => {
  if (event.target === byId("eloPop") || event.target.closest(".eclose")) {
    byId("eloPop").hidden = true;
  }
});

const net = {
  db: null,
  user: null,
  room: null,
  me: null,
  ready: false,
  roomOk: false,
  profile: Object.assign({ elo: 1000, games: 0, wins: 0, losses: 0, draws: 0, peak: 1000 }, save.rank || {}),
  runs: [],
  board: [],
  names: {},
  searching: false,
  searchStart: 0,
  offer: null,
  timer: null,
  match: null,
  lastBot: false,
};

setTimeout(() => {
  try {
    SWB.network.developerPerks();
  } catch (err) {
    SWB.engine.reportIncident("041-en-ligne-elo-et-matchmaking.1", err);
  }
}, 0);

byId("handSeg").addEventListener("click", (event) => {
  const target = event.target.closest("[data-h]");
  if (target && game.mode !== "play") {
    save.hand = stanceSide(target.dataset.h);
    SWB.engine.persist();
    SWB.network.renderHand();
    SWB.ui.toast("Style : " + SWB.combat.handText(save.hand), "Appliquée en box to box (duels et bots)", "Réglage");
  }
});

byId("dsBtn").addEventListener("click", () => {
  byId("dsCard").innerHTML = SWB.duel.fightStatsHtml();
  byId("dsPop").hidden = false;
  byId("dsPop").scrollTop = byId("dsCard").scrollTop = 0;
});

byId("dsPop").addEventListener("click", (event) => {
  if (event.target.id === "dsClose" || event.target === byId("dsPop")) {
    byId("dsPop").hidden = true;
  }
});

setInterval(() => {
  if (!byId("online").hidden) {
    SWB.network.renderOnline();
  }
}, 1000);

setInterval(() => {
  if (!net.ready || document.hidden) return;
  const o = net.err55
    ? 6000
    : net.searching || net.social?.incoming
      ? 850
      : net.match
        ? 4200
        : byId("online").hidden
          ? 3500
          : 1800;
  if (Date.now() - (net.last55 || 0) >= o) {
    SWB.network.friendLobby();
  }
}, 300);

document.addEventListener("visibilitychange", () => {
  if (net.ready) {
    if (document.hidden && !net.match) {
      net.cancel55 = true;
      net.expect55 = false;
      net.searching = false;
      SWB.network.friendLobby("away");
    } else {
      if (!document.hidden) {
        SWB.network.friendLobby();
      }
    }
  }
});

byId("frAdd").onclick = () => {
  const text = byId("frIn").value.trim();
  if (text) {
    SWB.network.friendLobby("request", text);
  }
};

byId("frIn").addEventListener("keydown", (event) => {
  if (event.key === "Enter") {
    byId("frAdd").click();
  }
});

document.addEventListener("click", (event) => {
  const target = event.target.closest("[data-social]");
  if (!target || net.match) return;
  const social = target.dataset.social;
  const who = target.closest("[data-id]").dataset.id;
  if (social === "invite" || social === "yes") {
    SWB.engine.audio();
    net.cancel55 = false;
    net.expect55 = true;
  }
  SWB.network.friendLobby(social, who);
});

byId("oSearch").onclick = () => {
  SWB.engine.audio();
  if (!net.ready || !net.roomOk) {
    SWB.engine.netRetry(true);
    return;
  }
  if (net.searching) {
    SWB.network.cancelSearch();
  } else if (net.err55) {
    SWB.network.friendLobby("poll");
  } else {
    SWB.network.startSearch();
  }
};

byId("oGhost").addEventListener("click", () => {
  SWB.engine.audio();
  SWB.ui.show("train");
  byId("train").classList.add("onlyOnce");
});

document.querySelector("#online .elo-card").addEventListener("click", () => SWB.network.openElo("on"));

byId("offBox").addEventListener("click", (event) => {
  if (event.target.closest(".offtop, .offgraph, .wl, .rankEmblem, .rankLadder")) {
    SWB.network.openElo("off");
    return;
  }
});
