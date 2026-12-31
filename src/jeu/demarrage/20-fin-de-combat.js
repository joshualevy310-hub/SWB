/* Touche pour passer l'écran de fin */

document.addEventListener(
  "pointerdown",
  () => {
    if (SWB.duel.endSceneReady()) SWB.duel.endSceneNext();
  },
  true,
);

/* l'écran de fin s'ouvre parfois sous le doigt : ce toucher-là ne doit pas appuyer sur « Revanche ».
   Un bouton ne répond que si l'appui a commencé dessus, une fois l'écran bien ouvert. */
let endMenuPress = false;

/* `when` : l'heure où le doigt a touché, pas celle où le jeu traite l'appui (sur un téléphone qui rame, il arrive en retard) */
SWB.duel.endMenuOpen = (when) => when - (game.overShownAt || 0) >= END_SCENE.menu;

byId("over").addEventListener("pointerdown", (event) => (endMenuPress = SWB.duel.endMenuOpen(event.timeStamp)), true);

byId("over").addEventListener(
  "click",
  (event) => {
    const ok = event.detail ? endMenuPress : SWB.duel.endMenuOpen(event.timeStamp); /* detail 0 : clavier */
    endMenuPress = false;
    if (!event.isTrusted || ok) return;
    event.preventDefault();
    event.stopImmediatePropagation();
  },
  true,
);

const topBarState = { sig: "", cv: null, c: null };
