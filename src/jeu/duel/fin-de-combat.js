/* Après un K.O. : le vainqueur fait son emote de fin, puis on passe quand on veut */

const END_SCENE = {
  max: 6000 /* une emote plus longue se passe quand même au bout de 6 s */,
  judges: 2000 /* le verdict des juges, sans emote */,
  quick: 600 /* aucune emote à regarder : juste de quoi ne pas passer avec la dernière frappe */,
  auto: 30000 /* sans aucun geste, l'écran de fin arrive quand même */,
  chain: 8000 /* Sangsue : la table suivante arrive toute seule */,
  menu: 400 /* l'écran de fin ignore les touchers pendant ce temps : ils visaient encore le combat */,
};

/* attente avant de pouvoir passer : la fin de l'emote du vainqueur (la mienne ou celle de l'adversaire), 6 s au plus */
SWB.duel.endSceneWait = function (judges) {
  const foe = game.vs?.foeEmo;
  const emote = game.player.emo?.win
    ? game.player.emo
    : foe?.loop
      ? foe
      : null; /* « loop » : sa victoire, pas une provocation */
  const floor = judges ? END_SCENE.judges : END_SCENE.quick;
  return emote ? Math.max(floor, Math.min(END_SCENE.max, SWB.emotes.emoteLength(emote.id))) : floor;
};

/* garde la scène ouverte ; `next` ouvre la suite (écran de fin ou table suivante) */
SWB.duel.endScene = function (next, { judges = false, auto = END_SCENE.auto } = {}) {
  clearTimeout(game.overT);
  game.overAt = game.t;
  game.overHint = SWB.duel.endSceneWait(judges);
  game.overFn = next;
  game.overT = setTimeout(SWB.duel.endSceneNext, auto);
  SWB.emotes.updateEmoteButton(); /* plus de bouton d'emotes après le K.O. */
};

SWB.duel.endSceneNext = function () {
  const next = game.overFn;
  clearTimeout(game.overT);
  game.overFn = null;
  SWB.duel.endSceneTick();
  if (next) {
    next();
  }
};

SWB.duel.endSceneOpen = function () {
  return game.mode === "over" && !!game.overFn && byId("over").hidden;
};

/* l'écran peut être touché pour passer */
SWB.duel.endSceneReady = function () {
  return SWB.duel.endSceneOpen() && game.t - (game.overAt || 0) >= (game.overHint ?? 700);
};

SWB.duel.endSceneTick = function () {
  const hint = byId("skipHint");
  const ready = SWB.duel.endSceneReady() && game.overHint != null;
  if (hint.hidden === ready) {
    hint.hidden = !ready;
  }
};
