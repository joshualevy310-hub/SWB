/* Mesure les bots dans de vrais combats joués en accéléré, avec les vraies règles du jeu.
   En face, un joueur-test tenu par le script : le même pour tous les bots, à trois niveaux.
   Usage : npm run essai, puis node outils/servir.mjs essai 8101,
           puis node outils/fiches/mesurer.mjs <sortie.json> <liste> <combats>
   Liste : "rang:1,rang:2" ou "niveau:facile" ou "table:5" */
import fs from "node:fs";
import { openGame } from "../../tests/commun.mjs";

const [out = "mesures.json", list = "rang:1", countText = "40", levels = "debutant,regulier,fort"] =
  process.argv.slice(2);

/* esquive : part des coups qu'il essaie d'esquiver · avance : quand il bouge avant l'impact (ms, puis écart)
   lecture : part des feintes reconnues · garde : part des coups pris en garde · repos : pause entre ses attaques */
const PLAYERS = {
  debutant: {
    esquive: 0.5,
    avance: [190, 95],
    lecture: 0.25,
    garde: 0.1,
    contre: 0.35,
    serie: 0.15,
    feinte: 0.03,
    repos: [900, 1900],
  },
  regulier: {
    esquive: 0.72,
    avance: [140, 65],
    lecture: 0.45,
    garde: 0.12,
    contre: 0.6,
    serie: 0.3,
    feinte: 0.08,
    repos: [650, 1400],
  },
  fort: {
    esquive: 0.88,
    avance: [100, 45],
    lecture: 0.7,
    garde: 0.1,
    contre: 0.8,
    serie: 0.42,
    feinte: 0.12,
    repos: [500, 1100],
  },
};

/* tourne dans la page, avec accès à tout l'intérieur du jeu */
const SIMULATOR = `(() => {
  window.requestAnimationFrame = () => 0;
  let clock = 0;
  performance.now = () => clock;
  for (const [space, name] of [["ui","fx"],["ui","hud"],["ui","guardLoan"],["ui","impactLoan"],["duel","markDuelContact"],["engine","soundPlay"],["engine","tone"],["engine","noise"],["combat","badgesControl"],["combat","paintPad"],["duel","paintAttackBar"],["engine","persist"],["stats","statsHook"],["progress","addDaily"],["progress","contactStrategy"],["combat","dodgeFeedback"],["ui","coachTip"],["ui","unlock"]])
    if (SWB[space][name]) SWB[space][name] = () => {};
  for (const name in SFX) if (typeof SFX[name] === "function") SFX[name] = () => {};
  let end = null;
  SWB.duel.fightEnd = (how) => { end = how; game.vs.over = true; };
  const normal = (mean, gap) => mean + gap * Math.sqrt(-2 * Math.log(1 - Math.random())) * Math.cos(6.2832 * Math.random());
  const between = (range) => range[0] + Math.random() * (range[1] - range[0]);
  const TYPES = ["jab", "hookL", "hookR", "upper"];
  const setPhase = SWB.combat.setPhase;
  let winds = null, waits = null;
  SWB.combat.setPhase = function (phase, time) {
    setPhase(phase, time);
    const bot = game.bot;
    if (winds && phase === "windup") winds.push({ t: game.t, type: bot.att, w: time, feint: !!bot.feint, pos: bot.chainPos, len: bot.chainLen, weak: !!bot.weak, ref: bot });
    if (waits && phase === "idle") waits.push([bot.queue.length ? 1 : 0, time]);
  };
  window.playFight = (kind, value, who) => {
    save.mem46 = {}; save.stiaMem = null; save.style46 = -1; save.hand = "amb";
    save.off = { elo: 1000, games: 20, wins: 10, losses: 10, draws: 0, peak: 1000, hist: [] };
    if (kind === "rang") {
      save.off.elo = [500, 925, 1075, 1275, 1550, 1850, 2250, 2750, 3300][+value];
      game.vsKey = "ranked";
    } else if (kind === "table") {
      game.vsKey = "sangsue";
      game.sg = { n: +value, hp: 100, coins: 0, healed: 0, t0: 0 };
    } else game.vsKey = value;
    end = null;
    SWB.combat.start.picked = true;
    SWB.combat.start("vs");
    const fight = game.vs, bot = game.bot, player = game.player, step = 1000 / 60;
    winds = []; waits = [];
    let plan = null, seen = 0, dodges = 0, next = 0, second = 0, guardMs = 0, busy = 0, fightMs = 0, advanced = new Set(), restAt = 0, foeGuards = 0, wasGuard = false;
    const hpBot = fight.botHp, dodgeLeads = [];
    const attackDone = () => !fight.my || game.t - fight.my.t0 > (fight.my.w || 220) + 150 + 160;
    guardKeyHeld = false;
    for (let i = 0; i < 15000 && !fight.over; i++) {
      clock += step; game.vt += step; game.t += step;
      const live = fight.started && !fight.over && game.mode === "play";
      if (live) {
        fightMs += step;
        if (bot.start !== seen && bot.phase === "windup") {
          seen = bot.start;
          const wait = (SWB.duel.strikeWind(fight, bot.att, false) * (fight.d.wind || 220)) / 220;
          const expected = fight.d.rank ? wait * (bot.chainPos === 1 ? 0.9 : 1) : bot.feint ? bot.dur : bot.dur;
          const read = bot.feint && Math.random() < who.lecture;
          const roll = Math.random();
          plan = read ? null : roll < who.garde ? { guard: true, at: game.t + 110, out: bot.start + expected + 150 - normal(75, 45) }
            : roll < who.garde + who.esquive ? { at: Math.max(game.t + 90, bot.start + expected + 150 - normal(...who.avance)), dir: dodgeDirection(bot.att), type: bot.att } : null;
        }
        if (plan && plan.type && bot.att !== plan.type && bot.phase === "windup" && bot.adv && Math.random() < 0.5) plan = { at: Math.max(game.t + 170, bot.start + bot.dur + 150 - normal(...who.avance)), dir: dodgeDirection(bot.att), type: bot.att };
        if (plan && plan.guard) {
          if (game.t >= plan.out) { guardKeyHeld = false; plan = null; } else if (game.t >= plan.at) guardKeyHeld = true;
        } else if (plan && game.t >= plan.at) { SWB.combat.press(plan.dir, 420); plan = null; }
        if (game.dodges > dodges) {
          dodges = game.dodges;
          if (Math.random() < who.contre) next = game.t + 70 + Math.random() * 90; else next = Math.max(next, game.t + 300);
        }
        const calm = !guardKeyHeld && !plan && game.t >= player.stunUntil && attackDone();
        const mayStart = bot.phase === "idle" || bot.phase === "recover" || bot.phase === "follow" || bot.phase === "stagger" || game.t < fight.botOpen;
        if (calm && game.t >= next && mayStart && fight.pAtk.v >= (restAt ? 4 : 2)) {
          restAt = 0;
          const type = TYPES[Math.floor(Math.random() * 4)];
          SWB.combat.queueAttack(type, true);
          if (Math.random() < who.feinte) { clock += 90; SWB.combat.queueAttack(type, true); clock -= 90; }
          else if (fight.pAtk.v >= 3 && Math.random() < who.serie) { SWB.combat.queueAttack(TYPES.filter((t) => t !== type)[Math.floor(Math.random() * 3)], true); }
          next = game.t + between(who.repos);
        } else if (calm && fight.pAtk.v < 2) restAt = 1;
        if (fight.bGuard) { guardMs += step; if (!wasGuard) foeGuards++; }
        wasGuard = !!fight.bGuard;
        if (bot.phase !== "idle") busy += step;
        if (bot.adv && winds.length) advanced.add(winds.length - 1);
      }
      SWB.duel.fightUpdate(step);
      SWB.combat.releaseStance();
    }
    const judge = fight.judge, ps = fight.ps, bs = fight.bs;
    const result = {
      end: end || "limite", win: end === "judges" ? judge.res : fight.botHp <= 0 ? 1 : game.hp <= 0 ? 0 : 0.5,
      ms: fightMs, hp: Math.max(0, game.hp), botHp: Math.max(0, fight.botHp), hpBot,
      winds: winds.map((w, i) => [w.t, w.type, w.w, +w.feint, w.pos, w.len, +w.weak, +advanced.has(i)]), waits,
      guardMs, foeGuards, busy, name: fight.d.name, mind: fight.mind46 && fight.mind46.id, rank: fight.d.rank,
      ps: { land: ps.land, tries: ps.tries, dodged: ps.dodged, dodgeOK: ps.dodgeOK, dodgeTry: ps.dodgeTry, trapped: ps.trapped, taken: ps.taken, dmg: ps.dmg, dmgTaken: ps.dmgTaken, feint: ps.feint, feintBit: ps.feintBit, parry: ps.parry || 0, winded: ps.winded, guarded: ps.guarded || 0, attempts: ps.attempts || 0, breaks: ps.breaks || 0, interrupts: ps.interrupts, counters: ps.counters, comboFull: ps.comboFull, combo2: ps.combo2, combo3: ps.combo3 },
      bs: { ...bs },
    };
    winds = waits = null;
    return result;
  };
})()`;

const { browser, page, errors } = await openGame();
await page.evaluate((code) => window.__T.ev(code), SIMULATOR);
const all = {};
const started = Date.now();
for (const item of list.split(",")) {
  const [kind, value] = item.split(":");
  for (const level of levels.split(",")) {
    all[item + "/" + level] = await page.evaluate(
      ({ kind, value, who, count }) => Array.from({ length: count }, () => window.playFight(kind, value, who)),
      { kind, value, who: PLAYERS[level], count: +countText },
    );
    fs.writeFileSync(out, JSON.stringify(all));
  }
}
const incidents = await page.evaluate(() => (window.swbDiagnostics ? window.swbDiagnostics().slice(0, 4) : []));
console.log(
  out,
  Object.keys(all).length,
  "séries,",
  ((Date.now() - started) / 1000).toFixed(1),
  "s, erreurs",
  errors.length,
  errors.slice(0, 2),
  JSON.stringify(incidents).slice(0, 400),
);
await browser.close();
