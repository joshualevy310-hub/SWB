/* Boutons de l'Académie et de l'entraînement */

document.querySelectorAll("[data-tkey]").forEach((element) =>
  element.addEventListener("click", (event) => {
    const target = event.target.closest("button");
    if (target) {
      SWB.engine.audio();
      save.train = Object.assign(SWB.training.trainingConfig(), { [element.dataset.tkey]: target.dataset.v });
      SWB.engine.persist();
      SWB.training.renderTrain();
    }
  }),
);

byId("acaList").addEventListener("click", (event) => {
  const target = event.target.closest("[data-aca]");
  if (target) {
    SWB.engine.audio();
    SWB.training.academyOpen(target.dataset.aca);
  }
});

byId("acaPop").addEventListener("click", (event) => {
  if (event.target === byId("acaPop") || event.target.closest("[data-acax]")) {
    byId("acaPop").hidden = true;
    return;
  }
  const target = event.target.closest("[data-acalv]");
  if (target) {
    SWB.engine.audio();
    save.acaLvl = target.dataset.acalv;
    SWB.engine.persist();
    const element = byId("acaCard").querySelector("[data-acago]");
    if (element) {
      SWB.training.academyOpen(element.dataset.acago);
    }
    return;
  }
  const target2 = event.target.closest("[data-acago]");
  if (target2) {
    SWB.engine.audio();
    byId("acaPop").hidden = true;
    SWB.training.academyStart(target2.dataset.acago);
  }
});

byId("tGo").addEventListener("click", () => {
  SWB.engine.audio();
  const trainingConfig = SWB.training.trainingConfig();
  game.vsKey = SWB.training.matchTraining(trainingConfig) ? trainingConfig.lvl : "train";
  SWB.combat.start(SWB.training.matchTraining(trainingConfig) ? "vs" : "trainvs");
});
