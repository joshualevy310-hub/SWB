/* Après un K.O. : la scène reste ouverte, on fait son emote, puis on passe quand on veut */

const END_SCENE = {
  hint: 2000 /* « Appuyez pour passer » s'affiche, et toucher l'écran fait passer */,
  quick: 600 /* sans emote de fin : presque tout de suite, juste de quoi ne pas passer avec la dernière frappe */,
  auto: 30000 /* sans aucun geste, l'écran de fin arrive quand même */,
  chain: 8000 /* Sangsue : la table suivante arrive toute seule */,
  menu: 400 /* l'écran de fin ignore les touchers pendant ce temps : ils visaient encore le combat */,
};

/* attente avant de pouvoir passer : 2 s, le temps de l'emote de fin ou du verdict des juges ; sinon, rien */
SWB.duel.endSceneWait = function (judges) {
  return judges || victoryEmote() ? END_SCENE.hint : END_SCENE.quick;
};

/* garde la scène ouverte ; `next` ouvre la suite (écran de fin ou table suivante) */
SWB.duel.endScene = function (next, { judges = false, auto = END_SCENE.auto } = {}) {
  clearTimeout(game.overT);
  game.overAt = game.t;
  game.overHint = SWB.duel.endSceneWait(judges);
  game.overFn = next;
  game.overT = setTimeout(SWB.duel.endSceneNext, auto);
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

/* le vainqueur peut encore choisir son emote */
SWB.duel.endSceneEmote = function () {
  const fight = game.vs;
  return SWB.duel.endSceneOpen() && game.game === "vs" && !!fight?.over && game.hp > 0 && !fight.film452;
};

/* emotes proposées après le K.O. : les emotes de victoire d'abord, puis les emotes de combat */
SWB.duel.endSceneEmotes = function () {
  const mine = victoryEmote();
  const wins = ITEMS.filter(
    (item) =>
      item.cat === "emote" &&
      item.fin &&
      !item.retired &&
      EMOTES[item.id] &&
      isOwned(item.id) &&
      emoteAllowed(item.id) &&
      (item.id === mine || !SWB.emotes.isFilmCinematic(item.id)),
  )
    .map((item) => item.id)
    .sort((a, b) => (b === mine) - (a === mine));
  const others = SWB.emotes.favoriteEmotes();
  const room = Math.max(3, MAX_EMOTES - others.length);
  return [...wins.slice(0, room), ...others].slice(0, MAX_EMOTES);
};

SWB.duel.endSceneTick = function () {
  const hint = byId("skipHint");
  const ready = SWB.duel.endSceneReady() && game.overHint != null;
  if (hint.hidden === ready) {
    hint.hidden = !ready;
  }
  if (game.mode !== "over") return;
  const emoBtnEl = byId("emoBtn");
  const emote = SWB.duel.endSceneEmote() && SWB.duel.endSceneEmotes().length > 0;
  if (emoBtnEl.hidden === emote) {
    emoBtnEl.hidden = !emote;
  }
  emoBtnEl.classList.toggle("call", emote && !game.player.emo && !emoteFan);
};
