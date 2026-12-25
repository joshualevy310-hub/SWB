/* Les traits humains des bots (duel/traits-humains.js) : chaque trait est provoqué à la main dans un vrai duel arrêté,
   puis on regarde ce que le bot en fait. */
import { openGame } from "./commun.mjs";

const TOOLS = `(() => {
  window.requestAnimationFrame = () => 0;
  let clock = 0;
  performance.now = () => clock;
  const ELO = [500, 925, 1075, 1275, 1550, 1850, 2250, 2750, 3300];
  /* un duel contre ce rang, arrêté juste après le gong */
  const duel = (rank) => {
    save.off.elo = ELO[rank];
    game.vsKey = "ranked";
    SWB.combat.start.picked = true;
    SWB.combat.start("vs");
    for (let i = 0; i < 900 && !game.vs.started; i++) {
      clock += 1000 / 60; game.vt += 1000 / 60; game.t += 1000 / 60;
      SWB.duel.fightUpdate(1000 / 60);
    }
    return game.vs;
  };
  const share = (count, test) => { let n = 0; for (let i = 0; i < count; i++) n += +!!test(); return n / count; };
  window.TRAITS = {
    /* 1 · jamais deux fois le même temps, mais toujours dans la fourchette */
    temps() {
      const fight = duel(8), lags = [], choices = [];
      for (let i = 0; i < 4000; i++) { SWB.duel.botPulse(fight); lags.push(SWB.duel.botLag(false)); choices.push(SWB.duel.botChoice(fight)); }
      const mean = lags.reduce((a, b) => a + b) / lags.length;
      const spread = Math.sqrt(lags.reduce((a, b) => a + (b - mean) ** 2, 0) / lags.length);
      const middle = lags.filter((lag) => Math.abs(lag - 100) < 7).length / lags.length;
      return {
        ok: Math.min(...lags) >= 80 && Math.max(...lags) <= 120 && Math.abs(mean - 100) < 1 && spread > 3 && middle > 0.6 && new Set(lags).size > 3900,
        dit: "voir + appuyer : " + Math.min(...lags).toFixed(0) + " à " + Math.max(...lags).toFixed(0) + " ms, moyenne " + mean.toFixed(0) + ", choix " + Math.min(...choices).toFixed(0) + " à " + Math.max(...choices).toFixed(0) + " ms",
      };
    },
    /* 2 · il lit les barres */
    barres() {
      const fight = duel(8), at = (hp) => { fight.botHp = hp; return SWB.duel.botDanger(fight); };
      const levels = [100, 40, 20, 9, 1].map(at);
      const dodge = (hp) => { fight.botHp = hp; return SWB.duel.dodgeChance(fight, { type: "jab" }); };
      const calm = dodge(100), scared = dodge(1);
      const pick = (hp, mine) => { fight.botHp = hp; game.hp = mine; return share(3000, () => SWB.duel.readerTarget(fight, "") === "upper"); };
      const usual = pick(100, 100), afraid = pick(1, 100), kill = pick(100, 5);
      fight.botHp = 1; game.hp = 100;
      const spare = SWB.duel.restThreshold(fight);
      fight.botHp = 100;
      const normal = SWB.duel.restThreshold(fight);
      fight.botHp = 1; fight.online = true;
      const online = SWB.duel.botDanger(fight);
      fight.online = false;
      return {
        ok: levels[0] === 0 && levels[1] === 0 && levels[2] > 0 && levels[2] < 1 && levels[3] === 1 && levels[4] === 1 && scared > calm && afraid < usual * 0.7 && kill < usual && spare > normal && online === 0,
        dit: "danger à 100/40/20/9/1 PV : " + levels.map((n) => n.toFixed(1)).join(" ") + " · uppercuts " + Math.round(100 * usual) + " %, à 1 PV " + Math.round(100 * afraid) + " %, pour finir un joueur à 5 PV " + Math.round(100 * kill) + " %",
      };
    },
    /* 3 · une mémoire d'humain : peu d'habitudes, et elles s'effacent */
    memoire() {
      const fight = duel(8), kept = [];
      for (const bot of RANK_BOTS) kept.push(bot.memory);
      for (let i = 0; i < 60; i++) fight.reader.seen["habitude " + i] = { types: { jab: 1, hookL: 0, hookR: 0, upper: 0 }, n: 1, lure: 0, at: game.t - 1000 * i };
      game.t += 2000;
      SWB.duel.fightAttack("jab");
      SWB.duel.readerSees(fight, fight.my, false);
      const size = Object.keys(fight.reader.seen).length;
      return { ok: Math.max(...kept) <= 9 && Math.min(...kept) >= 2 && size === fight.d.memory + 3, dit: "coups retenus par rang : " + kept.join(" ") + " · habitudes gardées par Royale : " + size + " sur 60" };
    },
    /* 4 · il vise ce qui passe, et change d'avis si ça ne passe plus */
    coup_faible() {
      const fight = duel(8);
      const learn = (weak, count) => { for (let i = 0; i < count; i++) for (const type of ATTACK_TYPES) SWB.duel.botSawResult(fight, type, type === weak); };
      const jab = () => share(3000, () => SWB.duel.readerTarget(fight, "") === "jab");
      const upper = () => share(3000, () => SWB.duel.readerTarget(fight, "") === "upper");
      const before = jab();
      learn("jab", 4);
      const after = jab();
      learn("upper", 4);
      const back = jab(), moved = upper();
      return { ok: after > before + 0.15 && back < after - 0.2 && moved > back, dit: "directs : " + [before, after, back].map((n) => Math.round(100 * n) + " %").join(" → ") + " (le joueur les rate, puis il rate les uppercuts : " + Math.round(100 * moved) + " %)" };
    },
    /* 5 · la double esquive : bon côté, un souffle, une seule fois */
    double_esquive() {
      const luck = Math.random, results = [];
      for (const rank of [0, 4, 8]) {
        let done = 0, wrong = 0, cost = 0;
        for (let i = 0; i < 400; i++) {
          const fight = i ? game.vs : duel(rank);
          game.bot.phase = "idle";
          fight.bGuard = null;
          fight.bAtk.v = 9;
          fight.botStance = dodgeDirection("jab");
          const attack = { type: "hookL", from481: "jab", adv: true };
          SWB.duel.botSecondDodge(fight, attack);
          if (fight.botStance === dodgeDirection("jab")) continue;
          done++;
          wrong += +(fight.botStance !== dodgeDirection("hookL"));
          cost += 9 - fight.bAtk.v;
          fight.botStance = dodgeDirection("jab");
          SWB.duel.botSecondDodge(fight, attack);
          wrong += +(fight.botStance !== dodgeDirection("jab"));
        }
        results.push({ done: done / 400, wrong, cost: cost / done });
      }
      Math.random = luck;
      return {
        ok: results.every((r) => !r.wrong && r.done > 0.03 && r.done < 0.6 && r.cost > 0.5) && results[2].done > results[0].done,
        dit: "se rattrape (rang 1, 5, 9) : " + results.map((r) => Math.round(100 * r.done) + " %").join(", ") + " · souffle par rattrapage : " + results[2].cost.toFixed(1),
      };
    },
    /* 6 · il reconnaît celui qui ne fait qu'attendre, et celui qui se remet à attaquer */
    attente() {
      const fight = duel(8), reader = fight.reader, start = reader.patient;
      const strike = (reply) => {
        SWB.duel.readerMark(fight, reply ? "dodged" : "missed");
        game.t += reply ? 300 : 1200;
        game.player.stunUntil = 0;
        fight.my = null;
        fight.pAtk.v = 9;
        SWB.duel.fightAttack("jab");
      };
      for (let i = 0; i < 12; i++) strike(true);
      const waits = reader.patient, state = SWB.duel.readerState(fight);
      for (let i = 0; i < 12; i++) strike(false);
      const comes = reader.patient;
      reader.strikes.push(game.t);
      for (let i = 0; i < 600; i++) { game.t += 1000 / 60; SWB.duel.readerTick(fight, 1000 / 60); }
      const still = reader.patient;
      return {
        ok: start < 0.5 && waits > 0.6 && state === "counter" && comes < 0.3 && still > 0.6,
        dit: "attente vue : " + [start, waits, comes, still].map((n) => Math.round(100 * n) + " %").join(" → ") + " (départ, ne fait que répondre, attaque, 10 s sans rien faire)",
      };
    },
    /* 7 · il arrête les séries qui le laissent figé, et les reprend si elles passent */
    series() {
      const results = [];
      for (const rank of [0, 4, 8]) {
        const fight = duel(rank), learn = (won, frozen) => { for (let i = 0; i < 6; i++) { fight.reader.shot = "chain"; game.bot.chainPos = 1; game.bot.feint = game.bot.adv = false; SWB.duel.readerLearns(fight, won, frozen); } };
        const stops = [SWB.duel.readerStops(fight)];
        learn(false, true);
        stops.push(SWB.duel.readerStops(fight));
        learn(true, false);
        stops.push(SWB.duel.readerStops(fight));
        results.push(stops);
      }
      const [low, middle, top] = results;
      return {
        ok: low.every((n) => !n) && middle[1] > 0 && middle[1] < 0.5 && top[0] < 0.1 && top[1] > 0.8 && !top[2],
        dit: "envie d'arrêter une série (rang 1, 5, 9) : " + results.map((list) => list.map((n) => Math.round(100 * n) + " %").join(" → ")).join(" · ") + " (départ, il est figé 6 fois, elles passent 6 fois)",
      };
    },
    /* 8 · il reste attentif pendant qu'il frappe : il lâche sa feinte pour se défendre */
    attentif() {
      const drops = [0, 4, 8].map((rank) => {
        const fight = duel(rank), bot = game.bot;
        return share(600, () => {
          Object.assign(bot, { phase: "windup", start: game.t - 60, dur: 360, att: "hookL", feint: true, chainPos: 0, queue: [] });
          fight.bAtk.v = 9;
          SWB.duel.abandonWindup(fight, bot, { type: "jab", t0: game.t - 40, w: 230 });
          return bot.phase === "recover" && !bot.feint;
        });
      });
      return { ok: !drops[0] && drops[1] < 0.15 && drops[2] > 0.7, dit: "lâche sa feinte quand ton coup part (rang 1, 5, 9) : " + drops.map((n) => Math.round(100 * n) + " %").join(", ") };
    },
  };
})()`;

const { browser, page, errors } = await openGame();
await page.evaluate((code) => window.__T.ev(code), TOOLS);
let failures = 0;
for (const name of ["temps", "barres", "memoire", "coup_faible", "double_esquive", "attente", "series", "attentif"]) {
  const { ok, dit } = await page.evaluate((name) => window.TRAITS[name](), name);
  failures += +!ok;
  console.log(`${ok ? "OK" : "KO"}  ${name.replace("_", " ")} : ${dit}`);
}
await browser.close();
if (errors.length) console.log("erreurs :", errors.slice(0, 3));
if (failures || errors.length) process.exit(1);
