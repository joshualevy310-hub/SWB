/* Atelier de la statue */

SWB.ui.statueProgress = function () {
  const statueState = SWB.progress.statueState();
  const peak = Math.max(save.off?.peak || 0, save.off?.elo || 1000);
  const wins = save.off?.wins || 0;
  statueState.level484 = Math.max(statueState.level484 || 0, rankIndexOf(peak));
  statueState.m = Math.max(statueState.m || 0, Math.min(7, statueState.level484));
  statueState.s = Math.max(statueState.s || 0, Math.min(5, Math.floor(wins / 5)));
  statueState.l = Math.max(statueState.l || 0, Math.min(5, Math.floor(wins / 10)));
  statueState.z = Math.max(statueState.z || 0, Math.min(10, Math.floor(wins / 10)));
  statueState.finish484 = 1;
  return { score: peak, T: statueState };
};

SWB.ui.boundedStyleIndex = function (e, t = 8) {
  return Number.isInteger(e) && e >= 0 && e <= t ? e : 0;
};

SWB.ui.publicStatue = function () {
  const { T: e } = SWB.ui.statueProgress();
  return {
    level484: SWB.ui.boundedStyleIndex(e.level484),
    pose484: SWB.ui.boundedStyleIndex(e.pose484, 2),
    plain484: +!!e.plain484,
    finish484: +!!e.finish484,
    title484: SWB.ui.boundedStyleIndex(e.title484, 2),
  };
};

SWB.ui.statueLabel = function (e) {
  const boundedStyleIndex = SWB.ui.boundedStyleIndex(e.level484);
  return [
    STATUE_NAMES[boundedStyleIndex],
    STATUE_FINISHES[boundedStyleIndex][0],
    "SWB  •  " + String(boundedStyleIndex + 1).padStart(2, "0"),
  ][SWB.ui.boundedStyleIndex(e.title484, 2)];
};

SWB.ui.renderStatueWorkshop = function () {
  const { T: e, score: t } = SWB.ui.statueProgress();
  const boundedStyleIndex = SWB.ui.boundedStyleIndex(e.level484);
  byId("statInfo").textContent =
    STATUE_FINISHES[boundedStyleIndex][0] +
    "  ·  " +
    (boundedStyleIndex === 8
      ? "Sommet atteint"
      : t + " / " + STATUE_ELO_STEPS[boundedStyleIndex + 1] + " Elo  →  " + STATUE_FINISHES[boundedStyleIndex + 1][0]);
  const n = {
    pose484: ["Victoire", "Garde", "Défi"],
    plain484: ["Tenue actuelle", "Classique"],
    title484: ["Titre", "Matière", "Numéro"],
  };
  byId("statue").innerHTML =
    '<progress max="' +
    (STATUE_ELO_STEPS[boundedStyleIndex + 1] || 3000) +
    '" value="' +
    t +
    '"></progress><small>Matière selon ton meilleur rang solo. Socle toutes les 5 victoires classées, lumière et taille toutes les 10. Maximum 5 améliorations par élément et 10 pour la taille.</small>' +
    Object.entries(n)
      .map(
        ([a, l], index) =>
          '<button type="button" data-choice="' +
          a +
          '"><small>' +
          ["Pose", "Tenue", "Plaque"][index] +
          "</small>" +
          l[e[a] || 0] +
          "</button>",
      )
      .join("");
  byId("statue").onclick = (event) => {
    const choice = event.target.closest("button")?.dataset.choice;
    if (Object.hasOwn(n, choice)) {
      e[choice] = ((e[choice] || 0) + 1) % n[choice].length;
      SWB.engine.persist();
      SWB.progress.publishProfile();
      SWB.ui.renderStatueWorkshop();
    }
  };
};

const STATUE_NAMES = [
  "Premier pas",
  "Poings de bronze",
  "Éclat d’argent",
  "Gants d’or",
  "Élite platine",
  "Cœur de diamant",
  "Champion",
  "Légende",
  "Couronne royale",
];

const STATUE_ELO_STEPS = [0, 850, 1000, 1150, 1400, 1700, 2000, 2500, 3000];
