/* Ce qui rend les bots humains : des yeux et un doigt, la peur du K.O., des habitudes qu'on retient puis qu'on oublie,
   et le réflexe de se rattraper. Les réglages sont dans donnees/bots-et-duel.js (BOT_HUMAN). */

/* --- des yeux et un doigt, comme un humain (réglages : BOT_HUMAN) --------- */

/* à chaque nouveau geste du joueur, ses yeux et son doigt mettent un temps un peu différent */
SWB.duel.botPulse = function (fight) {
  fight.pulse = { see: bellBetween(...BOT_HUMAN.see), click: bellBetween(...BOT_HUMAN.click) };
  return fight.pulse;
};

/* temps entre ce qui se passe et la réponse du bot */
SWB.duel.botLag = function (foreseen) {
  const pulse = game.vs.pulse || SWB.duel.botPulse(game.vs);
  return pulse.click + (foreseen ? 0 : pulse.see);
};

/* un temps jamais deux fois pareil : même moyenne, un peu de dispersion */
SWB.duel.botVary = function (time) {
  return time * bellBetween(1 - BOT_HUMAN.spread, 1 + BOT_HUMAN.spread);
};

/* avait-il deviné ce coup avant qu'il parte ? */
SWB.duel.botForesaw = function (fight, attack) {
  if (SWB.duel.readerForce(fight, "defend")) return attack.guess.sure > 0.42 && attack.guess.type === attack.type;
  if (!fight.d.rank) return SWB.duel.stiaForesaw(fight, attack.type);
  const pattern = SWB.duel.readPattern(fight);
  return !!pattern && pattern.p > 0.5 && pattern.type === attack.type;
};

/* il l'a lu jusqu'au bout : coup deviné, ou feinte à laquelle il s'attendait */
SWB.duel.botHasRead = function (attack) {
  return !!attack.foreseen || !!(attack.feint && attack.plan?.hold);
};

/* la feinte vient de finir, mais son doigt partait déjà pour esquiver : il ne l'a pas vue finir à temps, il va mordre
   (sauf s'il s'attendait à une feinte ; et sa garde, déjà levée, il peut la garder) */
SWB.duel.botPressing = function (fight, attack) {
  if (!fight.d.rank || attack.reacted || attack.plan?.hold) return false;
  const limit = attack.t0 + attack.w + SWB.duel.botLag(false);
  return game.t < limit && attack.reactAt < limit;
};

/* un coup du joueur occupe-t-il le bot ? Il ne le sait qu'après l'avoir vu partir, puis après l'avoir vu passer */
SWB.duel.botBusy = function (fight) {
  const attack = fight.my;
  if (!attack) return false;
  const lag = SWB.duel.botLag(SWB.duel.botHasRead(attack));
  const end = attack.t0 + attack.w + (attack.feint ? 0 : BOT_STRIKE.strike);
  return game.t - attack.t0 >= lag && (!attack.resolved || game.t < end + lag);
};

/* la garde du joueur, une fois vue */
SWB.duel.botSeesGuard = function (fight) {
  return !!fight.guard && game.t - fight.guard.t0 >= SWB.duel.botLag(false);
};

/* --- la lecture des barres ------------------------------------------------ */

/* à quel point il joue sa peau : 0 avec de la marge, 1 quand un seul coup peut le coucher */
SWB.duel.botDanger = function (fight) {
  if (!fight || fight.online || fight.aca || fight.noDef) return 0;
  return clamp((BOT_HUMAN.danger - fight.botHp) / (BOT_HUMAN.danger - DUEL_DAMAGE.upper), 0, 1);
};

/* son sang-froid : un débutant en danger panique, un champion se resserre */
SWB.duel.botCool = function (fight) {
  return fight.d.skill ?? SWB.duel.stiaLevel(fight);
};

/* en danger et lucide : il protège ce qui lui reste (0 quand le chrono l'oblige à y aller) */
SWB.duel.botCareful = function (fight) {
  const late = fight.endAt - game.t < 9500 && fight.round !== 1 && fight.botHp < game.hp;
  return late ? 0 : SWB.duel.botDanger(fight) * SWB.duel.botCool(fight);
};

/* doigt déjà posé sur l'esquive : il choisit plus vite (mais il mord plus aux feintes, voir readMotion) */
SWB.duel.botChoice = function (fight) {
  return fight.d.react * bellBetween(0.66, 1.38) * (1 - 0.2 * SWB.duel.botDanger(fight));
};

/* se couvrir : le débutant se recroqueville, le champion sait qu'un coup bloqué fait encore mal et préfère esquiver */
SWB.duel.botCover = function (fight) {
  const cool = SWB.duel.botCool(fight);
  return 1 + SWB.duel.botDanger(fight) * (0.6 * (1 - cool) - 0.75 * cool);
};

/* pause avant sa prochaine attaque : le champion en danger prend son temps, le débutant se précipite */
SWB.duel.botPause = function (fight) {
  const [low, high] = fight.d.idle;
  const wider = 0.3 * (high - low);
  const rush = SWB.duel.botDanger(fight) * (1 - SWB.duel.botCool(fight));
  return bellBetween(low - wider, high + wider) * (1 + 0.4 * SWB.duel.botCareful(fight) - 0.2 * rush);
};

/* envie de chaque coup selon les PV : le plus rapide de ceux qui finissent le joueur, et rien de lent quand il est en danger */
SWB.duel.botReadsBars = function (fight, type) {
  const slow = { jab: 0, hookL: 0.3, hookR: 0.3, upper: 0.7 }[type];
  const kill = game.hp <= DUEL_DAMAGE[type] ? 1 + (1.6 - slow) * SWB.duel.botCool(fight) : 1;
  return kill * (1 - slow * SWB.duel.botCareful(fight));
};

/* --- quel coup passe, quel coup ne passe pas ? ---------------------------- */

/* le bot compte surtout ses derniers essais ; un coup laissé de côté redevient peu à peu une question ouverte */
SWB.duel.botTouch = function (fight) {
  const { dg: dodged, ht: hurt } = fight.ai;
  return (fight.ai.touch ??= Object.fromEntries(
    /* au départ : ce qu'il se rappelle des combats d'avant */
    ATTACK_TYPES.map((type) => [type, (hurt[type] + 1) / (hurt[type] + dodged[type] + 2)]),
  ));
};

SWB.duel.botSawResult = function (fight, type, hit, frozen) {
  if (!fight.ai) return;
  const touch = SWB.duel.botTouch(fight);
  for (const other of ATTACK_TYPES) touch[other] = lerp(touch[other], 0.5, 0.03);
  /* un coup qui le laisse figé compte double : il offre un coup gratuit */
  touch[type] = Math.max(0, lerp(touch[type], hit ? 1 : frozen ? -0.5 : 0, BOT_HUMAN.learn));
  fight.ai[hit ? "ht" : "dg"][type]++;
};

/* --- la double esquive ----------------------------------------------------- */

/* le joueur a changé de coup et le bot est parti du mauvais côté : il a vu le bras changer, il se rattrape.
   Mêmes règles que pour le joueur : on peut changer d'esquive quand on veut, et chacune coûte du souffle. */
SWB.duel.botSecondDodge = function (fight, attack) {
  const cool = SWB.duel.botCool(fight);
  const side = dodgeDirection(attack.type);
  if (!attack.adv || attack.second || fight.botStance === side || fight.bAtk.v < 1) return;
  attack.second = true;
  if (Math.random() >= 0.1 + 0.32 * cool + 0.1 * SWB.duel.botDanger(fight)) return;
  SWB.combat.staminaUse(fight.bDef);
  SWB.duel.botMove(side);
  /* rattrapé de justesse : il n'est plus placé pour contrer */
  fight.ctrAt = 0;
  fight.bs.second = (fight.bs.second || 0) + 1;
  const foePosition = SWB.duel.foePosition();
  SWB.ui.fx("DOUBLE ESQUIVE", foePosition.x, foePosition.y - 34, "#2de1ff", 20, 700);
};
