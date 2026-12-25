/* Mesure les bots dans de vrais combats joués en accéléré, avec les vraies règles du jeu.
   En face, un joueur-test tenu par le script : le même pour tous les bots, à huit niveaux (trois par défaut).
   Usage : npm run essai, puis node outils/servir.mjs essai 8101,
           puis node outils/fiches/mesurer.mjs <sortie.json> <liste> <combats>
   Liste : "rang:1,rang:2" ou "niveau:facile" ou "table:5" */
import fs from "node:fs";
import { openGame } from "../../tests/commun.mjs";

const [out = "mesures.json", list = "rang:1", countText = "40", levels = "debutant,regulier,fort"] =
  process.argv.slice(2);

/* reflexe : temps pour voir le coup, choisir entre quatre côtés et appuyer sur un écran (ms, puis écart) : trop tard, il est touché
   erreur : part des esquives du mauvais côté
   esquive : part des coups qu'il essaie d'esquiver · avance : quand il bouge avant l'impact (ms, puis écart)
   lecture : part des feintes reconnues · garde : part des coups pris en garde · repos : pause entre ses attaques */
const PLAYERS = {
  debutant: {
    reflexe: [520, 110],
    erreur: 0.18,
    esquive: 0.5,
    avance: [190, 95],
    lecture: 0.15,
    garde: 0.1,
    contre: 0.35,
    serie: 0.15,
    feinte: 0.03,
    repos: [900, 1900],
  },
  regulier: {
    reflexe: [440, 80],
    erreur: 0.12,
    esquive: 0.68,
    avance: [140, 65],
    lecture: 0.28,
    garde: 0.12,
    contre: 0.6,
    serie: 0.3,
    feinte: 0.08,
    repos: [650, 1400],
  },
  fort: {
    reflexe: [390, 65],
    erreur: 0.08,
    esquive: 0.8,
    avance: [100, 45],
    lecture: 0.4,
    garde: 0.1,
    contre: 0.8,
    serie: 0.42,
    feinte: 0.12,
    repos: [500, 1100],
  },
  /* un très bon joueur humain : il punit les ouvertures, feinte, hésite quand l'adversaire feinte beaucoup */
  expert: {
    reflexe: [355, 52],
    erreur: 0.05,
    esquive: 0.86,
    avance: [85, 32],
    lecture: 0.45,
    hesite: 0.55,
    garde: 0.04,
    contre: 0.9,
    serie: 0.55,
    feinte: 0.24,
    punit: 0.85,
    repos: [320, 760],
  },
  /* le même, mais toujours la même suite de coups au même rythme : l'IA doit le lire et le battre */
  repetitif: {
    reflexe: [355, 52],
    erreur: 0.05,
    esquive: 0.86,
    avance: [85, 32],
    lecture: 0.45,
    hesite: 0.55,
    garde: 0.04,
    contre: 0.9,
    serie: 0,
    feinte: 0,
    punit: 0.85,
    suite: ["jab", "hookR"],
    repos: [520, 580],
  },
  /* il fonce : il attaque même quand l'adversaire arme déjà son coup */
  fonceur: {
    reflexe: [390, 65],
    erreur: 0.08,
    esquive: 0.68,
    avance: [105, 45],
    lecture: 0.4,
    hesite: 0.3,
    garde: 0.03,
    contre: 0.9,
    serie: 0.6,
    feinte: 0.1,
    punit: 0.8,
    fonce: 0.6,
    repos: [200, 520],
  },
  /* le meilleur joueur-test : réflexes et lecture de très haut niveau */
  champion: {
    reflexe: [335, 45],
    erreur: 0.04,
    esquive: 0.9,
    avance: [68, 22],
    lecture: 0.55,
    hesite: 0.65,
    garde: 0.02,
    contre: 0.95,
    serie: 0.6,
    feinte: 0.3,
    punit: 0.95,
    lit: 0.75,
    repos: [260, 640],
  },
  /* comme l'expert, mais il lit l'IA : il change selon ce qui marche, attend quand elle tend un piège, presse quand elle se cache */
  lecteur: {
    reflexe: [350, 50],
    erreur: 0.05,
    esquive: 0.87,
    avance: [80, 28],
    lecture: 0.5,
    hesite: 0.75,
    garde: 0.05,
    contre: 0.85,
    serie: 0.5,
    feinte: 0.3,
    punit: 0.92,
    lit: 0.7,
    repos: [320, 900],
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
  const side = (who) => (Math.random() < who.erreur ? ["left", "right", "down", "back"][Math.floor(Math.random() * 4)] : ATTACKS[game.bot.att].dodge);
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
    let feintRate = 0.1, turn = 0, bites = 1, tried = 3, lastBites = 0;
    let plan = null, seen = 0, dodges = 0, next = 0, second = 0, guardMs = 0, busy = 0, fightMs = 0, advanced = new Set(), restAt = 0, foeGuards = 0, wasGuard = false;
    const hpBot = fight.botHp, dodgeLeads = [], ps0 = fight.ps;
    let thirdFor = 0, staggerSeen = 0, dared = false;
    const attackDone = () => !fight.my || game.t - fight.my.t0 > (fight.my.w || 220) + 150 + 160;
    guardKeyHeld = false;
    for (let i = 0; i < 15000 && !fight.over; i++) {
      clock += step; game.vt += step; game.t += step;
      const live = fight.started && !fight.over && game.mode === "play";
      if (live) {
        fightMs += step;
        if (bot.start !== seen && bot.phase === "windup") {
          seen = bot.start;
          dared = false;
          const wait = (SWB.duel.strikeWind(fight, bot.att, false) * (fight.d.wind || 220)) / 220;
          const expected = fight.d.rank ? wait * (bot.chainPos === 1 ? 0.9 : 1) : bot.feint ? bot.dur : bot.dur;
          const read = bot.feint
            ? Math.random() < Math.max(who.lecture, (who.hesite || 0) * feintRate * 2)
            : !!who.hesite && bot.chainPos === 0 && Math.random() < who.hesite * Math.max(0, feintRate - 0.12);
          if (bot.chainPos === 0) feintRate = feintRate * 0.86 + (bot.feint ? 0.14 : 0);
          const roll = Math.random();
          const reflex = Math.max(170, normal(...who.reflexe));
          plan = read ? null : roll < who.garde ? { guard: true, at: game.t + 0.7 * reflex, out: bot.start + expected + 150 - normal(75, 45) }
            : roll < who.garde + who.esquive ? { at: Math.max(game.t + reflex, bot.start + expected + 150 - normal(...who.avance)), dir: side(who), type: bot.att } : null;
        }
        if (plan && plan.type && bot.att !== plan.type && bot.phase === "windup" && bot.adv && Math.random() < 0.5) plan = { at: Math.max(game.t + Math.max(170, normal(...who.reflexe)), bot.start + bot.dur + 150 - normal(...who.avance)), dir: side(who), type: bot.att };
        if (plan && plan.guard) {
          if (game.t >= plan.out) { guardKeyHeld = false; plan = null; } else if (game.t >= plan.at) guardKeyHeld = true;
        } else if (plan && game.t >= plan.at) { SWB.combat.press(plan.dir, 420); plan = null; }
        if (game.dodges > dodges) {
          dodges = game.dodges;
          if (Math.random() < who.contre) next = game.t + 70 + Math.random() * 90; else next = Math.max(next, game.t + 300);
        }
        const calm = !guardKeyHeld && !plan && game.t >= player.stunUntil && attackDone();
        const mayStart = (who.fonce && bot.phase === "windup" && !dared && (dared = true) && Math.random() < who.fonce) || bot.phase === "idle" || bot.phase === "recover" || bot.phase === "follow" || bot.phase === "stagger" || game.t < fight.botOpen;
        if (calm && game.t >= next && mayStart && fight.pAtk.v >= (restAt ? 4 : 2)) {
          restAt = 0;
          const trap = who.lit && fight.reader && fight.reader.plan === "bait" && game.t >= fight.botOpen;
          if (trap && Math.random() < who.lit * 0.06) { next = game.t + 260; }
          const type = who.suite ? who.suite[turn++ % who.suite.length] : TYPES[Math.floor(Math.random() * 4)];
          SWB.combat.queueAttack(type, true);
          const feintWish = who.lit ? Math.min(0.6, 0.08 + (0.7 * bites) / tried) * (trap ? 1.4 : 1) : who.feinte;
          const open = game.t < fight.botOpen || bot.phase === "stagger";
          if (ps0.feintBit > lastBites) { bites += ps0.feintBit - lastBites; lastBites = ps0.feintBit; }
          if (!open && Math.random() < feintWish) { tried++; bites *= 0.97; tried *= 0.97; clock += 90; SWB.combat.queueAttack(type, true); clock -= 90; }
          else if (fight.pAtk.v >= 3 && Math.random() < (open && who.punit ? who.punit : who.serie)) { SWB.combat.queueAttack(TYPES.filter((t) => t !== type)[Math.floor(Math.random() * 3)], true); }
          next = game.t + between(who.repos);
        } else if (calm && fight.pAtk.v < 2) restAt = 1;
        /* il enchaîne le troisième coup quand le deuxième part */
        if (who.punit && fight.my && fight.my.chain === 2 && !fight.my.denied && !(fight.q || []).length && fight.pAtk.v >= 2 && thirdFor !== fight.my.id && game.t - fight.my.t0 > 80) {
          thirdFor = fight.my.id;
          if (Math.random() < who.punit * 0.8) SWB.combat.queueAttack(TYPES.filter((t) => t !== fight.my.type)[Math.floor(Math.random() * 3)], true);
        }
        if (who.punit && bot.phase === "stagger" && staggerSeen !== bot.start) { staggerSeen = bot.start; if (Math.random() < who.punit) next = Math.min(next, game.t + 130 + Math.random() * 70); }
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
      reads: fight.reader ? { ...fight.reader.tally } : null, cuts: fight.cuts || 0,
      dom: fight.lca ? [fight.lca.p.dom / fight.lca.t, fight.lca.b.dom / fight.lca.t] : [0, 0],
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
