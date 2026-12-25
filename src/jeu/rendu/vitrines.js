/* Vitrines de l'accueil */

SWB.ui.circuitShowcase = function () {
  const fight = game.vs;
  return game.tuto
    ? 0
    : game.game !== "vs" || !(fight?.ranked || (fight?.online && !fight.online.friendly))
      ? -1
      : (fight.hall484 ??
        (fight.hall484 = rankIndexOf(
          fight.online ? (net.profile?.elo ?? displayElo()) : SWB.network.offlineStats().elo,
        )));
};

/* salle figée (carte de boxeur, films) : les éléments vivants y sont posés */
SWB.ui.hallShowcase = function (cardWidth, cardHeight, rankIndexOf2, n = false) {
  return hallStill(cardWidth, cardHeight, rankIndexOf2, n);
};

SWB.ui.stageShowcase = function (ctx, viewW, viewH, circuitShowcase, a) {
  drawHall(
    ctx,
    viewW,
    viewH,
    circuitShowcase,
    !!game.tuto || Math.max(120, Math.round(viewH * 0.155)),
    reducedMotion ? 1300 : a,
  );
};
