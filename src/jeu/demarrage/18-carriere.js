/* Boutons de la Carrière */

byId("playK").addEventListener("click", () => {
  SWB.engine.audio();
  SWB.combat.renderCareer();
  SWB.ui.show("career");
});

byId("crFight").addEventListener("click", () => {
  SWB.engine.audio();
  SWB.combat.careerStartFight(false);
});

byId("crTrain").addEventListener("click", () => {
  SWB.engine.audio();
  SWB.combat.careerStartFight(true);
});

byId("crReset").addEventListener("click", () => {
  const crResetEl = byId("crReset");
  if (!crResetEl.dataset.sure) {
    crResetEl.dataset.sure = "1";
    crResetEl.textContent = "Sûr ? Étoiles et stats à zéro. Touche encore pour confirmer";
    setTimeout(() => {
      delete crResetEl.dataset.sure;
      crResetEl.textContent = "Recommencer la carrière";
    }, 4000);
    return;
  }
  delete crResetEl.dataset.sure;
  crResetEl.textContent = "Recommencer la carrière";
  save.career = null;
  SWB.engine.persist();
  SWB.combat.renderCareer();
});

byId("crNext").addEventListener("click", () => {
  SWB.engine.audio();
  SWB.combat.renderCareer();
  SWB.ui.show("career");
});
