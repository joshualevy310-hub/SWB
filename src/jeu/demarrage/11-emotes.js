/* Barre d'emotes */

byId("emoBar").addEventListener("pointerdown", (event) => {
  const target = event.target.closest("[data-qe]");
  if (target) {
    event.preventDefault();
    event.stopPropagation();
    SWB.emotes.playEmote(target.dataset.qe);
  }
});
