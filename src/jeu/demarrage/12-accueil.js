/* Boutons de l'accueil et liste des modes */

byId("wallet").onclick = openGems;
byId("shopCoins").parentElement.onclick = openGems;

/* chaque mode : nom, promesse en une phrase, couleur, record, prochain cap, lancement */
const HOME_MODES = {
  ranked: {
    n: "Combattre",
    card: "Duel classé",
    d: "Un adversaire de ton niveau. Gagne : ton rang monte et tu reçois un coffre.",
    c: "#ff4350",
    rec: () => {
      const offlineStats = SWB.network.offlineStats();
      return offlineStats.games < SCOUT_MATCHES ? scoutLine() : displayElo() + " Elo";
    },
    sub: () => {
      const offlineStats = SWB.network.offlineStats();
      const e = winStreaks().w;
      return offlineStats.games < SCOUT_MATCHES
        ? "Elo donné après 5 combats"
        : e >= 2
          ? e + " victoires de suite"
          : "Victoire : Elo et coffre";
    },
    go: () => SWB.ui.rankedSolo(),
  },
  online: {
    n: "En ligne",
    d: "Les mêmes duels, contre de vrais joueurs.",
    c: "#4b86ff",
    rec: () => (net.ready && net.social && !net.err55 ? net.social.online + " en ligne" : "Vrais joueurs"),
    go: () => {
      SWB.ui.show("online");
    },
  },
  classic: {
    n: "Classique",
    d: "Esquive le plus longtemps possible. Un coffre dès le round 5.",
    c: "#5fa8ff",
    rec: () => (save.bestC ? "Record " + save.bestC : "Survie"),
    val: () => save.bestC || 0,
    caps: [10, 25, 50, 100, 150, 200, 300],
    unit: "esquives",
    go: () => SWB.combat.start("classic"),
  },
  urban: {
    n: "Urbain",
    d: "Seul contre tous dans la rue. Un coffre dès la vague 5.",
    c: "#17c9b2",
    dark: 1,
    rec: () => (bestWave() ? "Record vague " + bestWave() : save.bestR ? "Record " + save.bestR : "Seul contre tous"),
    val: bestWave,
    /* anciennes sauvegardes : des points, mais pas encore de vague retenue */
    alt: () => (save.bestR ? save.bestR + " points" : ""),
    caps: [3, 5, 8, 10, 15, 20, 25, 30, 40, 50],
    unit: "vagues",
    go: () => SWB.combat.start("urban"),
  },
  boss: {
    n: "Boss",
    d: "Un géant différent chaque semaine, avec sa récompense.",
    c: "#ffb020",
    dark: 1,
    rec: () => SWB.catalog.translate(weeklyBoss().name),
    go: () => SWB.ui.show("bossScr"),
  },
  ultimate: {
    n: "Ultime",
    d: "De plus en plus vite, un coup et c’est fini. Un coffre dès 25 esquives.",
    c: "#a35cff",
    rec: () => (save.bestU ? "Record " + save.bestU : "Mort subite"),
    val: () => save.bestU || 0,
    caps: [30, 50, 75, 100, 120, 150, 200],
    unit: "esquives",
    go: () => SWB.combat.start("ultimate"),
  },
  sangsue: {
    n: "Sangsue",
    d: "Enchaîne les adversaires avec les mêmes PV. Ton coffre grossit à chaque table.",
    c: "#d3123c",
    rec: () =>
      SWB.combat.sangsueReady() ? (save.bestSg ? "Record table " + save.bestSg : "Tiens la table") : "Fans niv. 5",
    val: () => save.bestSg || 0,
    caps: [1, 3, 5, 8, 10, 15, 20, 25, 30, 40, 50, 75, 100],
    unit: "tables",
    lock: () => !SWB.combat.sangsueReady(),
    go: () =>
      SWB.combat.sangsuePay(() => {
        game.sg = null;
        game.vsKey = "sangsue";
        SWB.combat.start.picked = true;
        return SWB.combat.start("vs");
      }),
  },
};

byId("homeGoals").onclick = (event) => {
  const target = event.target.closest("[data-g]");
  const homeGoal = target && homeGoals[+target.dataset.g];
  if (homeGoal) {
    SWB.ui.toggleSheet("goalsSheet", false);
    if (homeGoal.go) {
      homeGoal.go();
    } else {
      HOME_MODES[SWB.ui.homeMode()].go();
    }
  }
};

byId("openModes").onclick = () => SWB.ui.toggleModeSheet(true);
byId("modeSheetClose").onclick = () => SWB.ui.toggleModeSheet(false);
byId("openGoals").onclick = () => SWB.ui.toggleSheet("goalsSheet", true);
byId("goalsSheetClose").onclick = () => SWB.ui.toggleSheet("goalsSheet", false);

byId("goalsSheet").addEventListener("click", (event) => {
  if (event.target === byId("goalsSheet")) SWB.ui.toggleSheet("goalsSheet", false);
});

byId("modeSheet").addEventListener("click", (event) => {
  const target = event.target.closest("[data-mode-key]");
  if (target) return SWB.ui.pickMode(target.dataset.modeKey);
  if (event.target === byId("modeSheet") || event.target.closest(".moreLinks button")) {
    byId("modeSheet").hidden = true;
  }
});

addEventListener(
  "keydown",
  (event) => {
    const open = event.key === "Escape" && Object.keys(HOME_SHEETS).find((id) => !byId(id).hidden);
    if (open) {
      event.stopImmediatePropagation();
      SWB.ui.toggleSheet(open, false);
    }
  },
  true,
);

byId("duelGo").onclick = () => {
  SWB.engine.audio();
  return HOME_MODES[SWB.ui.homeMode()].go();
};

byId("rankButton").onclick = () => {
  SWB.engine.audio();
  return SWB.ui.renderModePlate(SWB.ui.homeMode()).go();
};
