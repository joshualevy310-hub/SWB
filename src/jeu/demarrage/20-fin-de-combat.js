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

/* l'écran de fin s'ouvre parfois sous le doigt : ce toucher-là ne doit pas appuyer sur « Revanche ».
   Un bouton ne répond que si l'appui a commencé dessus, une fois l'écran bien ouvert. */
let endMenuPress = false;

SWB.duel.endMenuOpen = () => performance.now() - (game.overShownAt || 0) >= END_SCENE.menu;

byId("over").addEventListener("pointerdown", () => (endMenuPress = SWB.duel.endMenuOpen()), true);

byId("over").addEventListener(
  "click",
  (event) => {
    const ok = event.detail ? endMenuPress : SWB.duel.endMenuOpen(); /* detail 0 : clavier */
    endMenuPress = false;
    if (!event.isTrusted || ok) return;
    event.preventDefault();
    event.stopImmediatePropagation();
  },
  true,
);

const topBarState = { sig: "", cv: null, c: null };
