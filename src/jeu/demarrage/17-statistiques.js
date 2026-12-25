/* Boutons des statistiques */

byId("hypeBox").addEventListener("click", (event) => {
  const target = event.target.closest("[data-camp]");
  if (!(!target || target.disabled)) {
    SWB.engine.audio();
    SWB.progress.buyCampaign(target.dataset.camp);
  }
});

(() => {
  const statsState = SWB.stats.statsState();
  statsState.conn++;
  statsState.lastOpen = Date.now();
  setTimeout(() => SWB.engine.persist(), 1500);
  let e = 0;
  document.addEventListener("visibilitychange", () => {
    const statsState = SWB.stats.statsState();
    if (document.visibilityState === "hidden") {
      e = Date.now();
      SWB.engine.persist();
    } else {
      if (e && Date.now() - e > 30 * 60000) {
        statsState.conn++;
        statsState.lastOpen = Date.now();
        SWB.engine.persist();
      }
    }
  });
  setInterval(() => {
    if (document.visibilityState === "visible") {
      SWB.stats.statsState().app += 15;
    }
  }, 15000);
})();

let activeTrial = null;

byId("stats").addEventListener("click", (event) => {
  const target = event.target.closest("[data-packet]");
  if (!target) return;
  const packet = target.dataset.packet;
  if (!Object.hasOwn(STATS_SECTIONS, packet)) return;
  const packetData = SWB.stats.packetData(packet);
  const download = "SWB-5.8-" + packet + "-" + packetData.until.replace(/[:.]/g, "-") + ".json";
  const link = document.createElement("a");
  try {
    link.href = URL.createObjectURL(new Blob([JSON.stringify(packetData, null, 2)], { type: "application/json" }));
    link.download = download;
    document.body.append(link);
    link.click();
  } catch {
    SWB.ui.toast("Téléchargement impossible", "Aucune statistique modifiée.", "Statistiques");
    return;
  } finally {
    link.remove();
    setTimeout(() => URL.revokeObjectURL(link.href), 60000);
  }
  if (!target.hasAttribute("data-clear")) {
    SWB.ui.toast("Paquet créé", "Tes compteurs continuent.", "Statistiques");
    return;
  }
  activeTrial = {
    id: packet,
    owner: save.owned,
    at: Date.parse(packetData.until),
    games: SWB.stats.statsState().games,
    tx: save.ledger43?.[0]?.id,
  };
  byId("packetFile").textContent = STATS_SECTIONS[packet] + " · " + download;
  byId("packetDialog").showModal();
});

byId("packetKeep").onclick = () => byId("packetDialog").close();

byId("packetDialog").onclose = () => {
  activeTrial = null;
};

byId("packetConfirm").onclick = () => {
  const o = activeTrial;
  activeTrial = null;
  byId("packetDialog").close();
  if (!o || o.owner !== save.owned || saveFailureReason) return;
  if (o.games !== SWB.stats.statsState().games || o.tx !== save.ledger43?.[0]?.id) {
    SWB.ui.toast("Nouvelles données", "Refais le paquet avant de repartir à zéro.", "Statistiques");
    return;
  }
  const e = [...byId("stBody").querySelectorAll("details")].map((t) => t.open);
  if (SWB.stats.resetPeriod(o.id, o.at)) {
    SWB.stats.renderStats();
    byId("stBody")
      .querySelectorAll("details")
      .forEach((element, index) => (element.open = !!e[index]));
    SWB.ui.toast("Nouvelle période", STATS_SECTIONS[o.id], "Statistiques");
  }
};
