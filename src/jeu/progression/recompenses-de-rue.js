/* Les tenues et les têtes de l'Urbain : on les gagne en y jouant (paliers : STREET_REWARDS, donnees/articles/9-urbain.js) */

/* les parties d'Urbain jouées jusqu'au bout */
SWB.progress.streetRuns = function () {
  const mode = save.st?.m?.urbain;
  return mode ? Math.max(0, (mode.g || 0) - (mode.q || 0)) : 0;
};

/* donne ce qui est gagné ; rend les paliers qui viennent de tomber */
SWB.progress.streetRewards = function () {
  const runs = SWB.progress.streetRuns();
  const won = STREET_REWARDS.filter((reward) => runs >= reward.runs && !save.owned["o-rue-" + reward.rue]);
  if (!won.length) return won;
  for (const { rue } of won) save.owned["o-rue-" + rue] = save.owned["f-rue-" + rue] = true;
  SWB.engine.persist();
  SWB.wardrobe.paintNewDot();
  const [first] = won;
  SWB.ui.toast(
    won.length > 1 ? won.length + " looks de l’Urbain débloqués" : ITEM_BY_ID["o-rue-" + first.rue].name,
    won.length > 1 ? "Tenues et têtes à essayer au vestiaire" : "Débloquée avec sa tête · à essayer au vestiaire",
    "Look de l’Urbain",
  );
  return won;
};

/* « 7/15 », pour une tenue ou une tête qui n'est pas encore gagnée */
SWB.progress.streetCount = (item) => Math.min(SWB.progress.streetRuns(), item.runs) + "/" + item.runs;

/* écran de fin de l'Urbain : le look qui vient de tomber, ou le prochain */
SWB.progress.renderStreetGoal = function () {
  const goalEl = byId("streetGoal");
  const played = game.game === "urban" && !game.boss && !game.free && !game.tuto && !game.coachRun && !game.modRun;
  const won = game.streetWon;
  const next = won || STREET_REWARDS.find((reward) => !save.owned["o-rue-" + reward.rue]);
  goalEl.hidden = !played || !next;
  if (goalEl.hidden) return;
  const item = ITEM_BY_ID["o-rue-" + next.rue];
  const runs = Math.min(SWB.progress.streetRuns(), next.runs);
  goalEl.classList.toggle("won", !!won);
  goalEl.style.setProperty("--p", (100 * runs) / next.runs + "%");
  goalEl.innerHTML = `<b>${item.name}</b><span>${won ? "Débloquée, avec sa tête" : `${runs}/${next.runs} parties`}</span>`;
};
