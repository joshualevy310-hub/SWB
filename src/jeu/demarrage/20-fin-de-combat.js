/* Touche pour passer l'écran de fin */

document.addEventListener(
  "pointerdown",
  () => {
    if (game.overFn && game.t - (game.overAt || 0) > 700) {
      clearTimeout(game.overT);
      const overFn = game.overFn;
      game.overFn = null;
      overFn();
    }
  },
  true,
);

const topBarState = { sig: "", cv: null, c: null };
