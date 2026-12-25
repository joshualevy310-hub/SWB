/* Touche pour passer l'écran de fin */

document.addEventListener(
  "pointerdown",
  (event) => {
    /* le bouton d'emotes et son éventail restent utilisables ; le premier toucher ailleurs range l'éventail */
    if (!SWB.duel.endSceneReady() || emoteFan || event.target.closest?.("#emoBtn,#emoWheel")) return;
    SWB.duel.endSceneNext();
  },
  true,
);

const topBarState = { sig: "", cv: null, c: null };
