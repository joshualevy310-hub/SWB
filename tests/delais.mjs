/* Un bot ne réagit jamais plus vite qu'un humain : surpris, il lui faut voir puis appuyer (BOT_HUMAN).
   Chaque bot joue des combats en accéléré contre un joueur qui attaque, feinte et change de coup au hasard. */
import { openGame } from "./commun.mjs";

const BOTS = ["rang 0", "rang 4", "rang 8", "difficile", "stia", "table 6"];

const FIGHTS = `(() => {
  window.requestAnimationFrame = () => 0;
  let clock = 0;
  performance.now = () => clock;
  for (const [space, name] of [["ui","fx"],["ui","hud"],["engine","soundPlay"],["engine","tone"],["engine","persist"],["combat","badgesControl"],["combat","paintPad"],["duel","paintAttackBar"],["duel","markDuelContact"]]) SWB[space][name] = () => {};
  for (const name in SFX) if (typeof SFX[name] === "function") SFX[name] = () => {};
  SWB.duel.fightEnd = () => { game.vs.over = true; };
  const lag = (read) => SWB.duel.botLag(read) - 17; /* une image de tolérance */
  let log = null, change = null;
  const move = SWB.duel.botMove;
  SWB.duel.botMove = function () {
    const attack = game.vs.my, took = attack && game.t - attack.t0;
    if (log.reacting && attack && !attack.resolved && !attack.foreseen) {
      log.dodges++;
      /* un geste déjà lancé pour le coup montré ne compte pas : il répond à l'ancien coup */
      if (took < lag(false) && !log.late) log.bad.push("esquive " + Math.round(took) + " ms après un coup");
    }
    return move.apply(this, arguments);
  };
  const react = SWB.duel.botReact;
  SWB.duel.botReact = function (attack) { log.late = attack !== game.vs.my; log.fooled += +log.late; log.reacting = true; react(attack); log.reacting = log.late = false; };
  const setPhase = SWB.combat.setPhase;
  SWB.combat.setPhase = function (phase) {
    const fight = game.vs, bot = game.bot, attack = fight.my;
    if (phase === "windup" && fight.started && !bot.chainPos) {
      log.starts++;
      if (attack && !attack.resolved && game.t - attack.t0 < SWB.duel.botLag(false)) log.blind++;
      const end = attack && attack.t0 + attack.w + (attack.feint ? 0 : 150);
      if (attack && attack.resolved && game.t - end < lag(attack.foreseen || (attack.feint && attack.plan && attack.plan.hold))) log.bad.push("riposte " + Math.round(game.t - end) + " ms après un coup");
    }
    if (phase === "strike" && change) {
      const time = game.t - change;
      log.changes++;
      if (time < 2 * BOT_HUMAN.click[0] + QUEUE_DELAY[bot.att] - 17) log.bad.push("feinte avancée du bot en " + Math.round(time) + " ms");
      log.change = time;
    }
    if (phase !== "windup" || !bot.adv) change = null;
    return setPhase.apply(this, arguments);
  };
  window.play = (who, count, human) => {
    Object.assign(BOT_HUMAN, human);
    log = { bad: [], dodges: 0, starts: 0, blind: 0, changes: 0, fooled: 0 };
    const [kind, value] = who.split(" ");
    for (let n = 0; n < count; n++) {
      if (kind === "rang") {
        save.off.elo = [500, 925, 1075, 1275, 1550, 1850, 2250, 2750, 3300][+value];
        game.vsKey = "ranked";
      } else if (kind === "table") {
        game.vsKey = "sangsue";
        game.sg = { n: +value, hp: 100, coins: 0, healed: 0, t0: 0 };
      } else game.vsKey = kind;
      SWB.combat.start.picked = true;
      SWB.combat.start("vs");
      const fight = game.vs, bot = game.bot, types = ["jab", "hookL", "hookR", "upper"];
      let next = 0, taps = [];
      for (let i = 0; i < 3600 && !fight.over; i++) {
        clock += 1000 / 60; game.vt += 1000 / 60; game.t += 1000 / 60;
        if (fight.started) {
          fight.botHp = game.hp = 100;
          if (!taps.length && game.t >= next) {
            const type = types[Math.floor(Math.random() * 4)], roll = Math.random();
            taps = [[game.t, type]];
            if (roll < 0.25) taps.push([game.t + 100, type]);
            else if (roll < 0.6) for (const wait of [120, 120 + 80 + Math.random() * 60]) taps.push([game.t + wait, COUNTER_OF[type]]);
            next = game.t + 650 + Math.random() * 700;
          }
          while (taps.length && game.t >= taps[0][0]) SWB.combat.queueAttack(taps.shift()[1], true);
        }
        const before = bot.adv;
        SWB.duel.fightUpdate(1000 / 60);
        if (bot.adv && !before) change = game.t;
      }
    }
    return log;
  };
})()`;

const { browser, page, errors } = await openGame();
await page.evaluate((code) => window.__T.ev(code), FIGHTS);
let failures = 0;
for (const human of [
  { see: [40, 60], click: [40, 60] },
  { see: [90, 120], click: [70, 90] },
]) {
  console.log(`voir ${human.see.join("-")} ms, appuyer ${human.click.join("-")} ms`);
  for (const bot of BOTS) {
    const log = await page.evaluate(({ bot, human }) => window.play(bot, 40, human), { bot, human });
    const good = !log.bad.length && log.dodges > 3 && log.starts > 20;
    failures += +!good;
    console.log(
      `  ${good ? "OK" : "KO"}  ${bot} : ${log.dodges} esquives, ${log.starts} attaques (${log.blind} parties sans avoir vu la tienne), ` +
        `${log.changes} feintes avancées, ${log.fooled} fois piégé par la tienne` +
        (good ? "" : " → " + log.bad.length + " trop rapides : " + log.bad.slice(0, 4).join(", ")),
    );
  }
}
await browser.close();
if (errors.length) console.log("erreurs :", errors.slice(0, 3));
if (failures || errors.length) process.exit(1);
console.log("aucune réaction plus rapide qu'un humain");
