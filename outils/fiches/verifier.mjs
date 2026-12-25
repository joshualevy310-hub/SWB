/* Vérifie dans le jeu les fenêtres de parade et d'esquive, et la vitesse de tes coups.
   Chaque essai est joué pour de vrai : on bouge (ou on lâche la garde) X ms avant l'impact et on lit le résultat.
   Usage : node outils/fiches/verifier.mjs <sortie.json> */
import fs from "node:fs";
import { openGame } from "../../tests/commun.mjs";

const out = process.argv[2] || "fenetres.json";
const { browser, page, errors } = await openGame();
const result = await page.evaluate(
  (code) => window.__T.ev(code),
  `(() => {
    window.requestAnimationFrame = () => 0;
    let clock = 0;
    performance.now = () => clock;
    for (const [space, name] of [["ui","fx"],["ui","hud"],["ui","guardLoan"],["ui","impactLoan"],["duel","markDuelContact"],["engine","soundPlay"],["engine","tone"],["engine","noise"],["combat","badgesControl"],["combat","paintPad"],["duel","paintAttackBar"],["engine","persist"],["stats","statsHook"],["combat","dodgeFeedback"],["ui","coachTip"],["ui","unlock"],["progress","addDaily"],["progress","contactStrategy"]]) if (SWB[space][name]) SWB[space][name] = () => {};
    for (const name in SFX) if (typeof SFX[name] === "function") SFX[name] = () => {};
    SWB.duel.fightEnd = () => { game.vs.over = true; };
    const step = 1;
    const think = SWB.duel.botThink;
    let script = null;
    /* le bot ne décide plus rien : il joue seulement le coup demandé */
    SWB.duel.botThink = function (dt) {
      const bot = game.bot, n = game.t - bot.start;
      if (bot.phase === "idle") { bot.dur = 1e9; if (!script) return; script(bot); script = null; return; }
      return think(dt);
    };
    const start = (key, elo) => {
      save.off = { elo, games: 20, wins: 10, losses: 10, draws: 0, peak: elo, hist: [] };
      save.hand = "Dp"; save.equip.gloves = "g-rouge"; save.mem46 = {}; save.stiaMem = null;
      game.vsKey = key; if (key === "sangsue") game.sg = { n: 5, hp: 100, coins: 0, healed: 0, t0: 0 };
      SWB.combat.start.picked = true; SWB.combat.start("vs"); guardKeyHeld = false;
      const fight = game.vs;
      const go = () => { clock += step; game.vt += step; game.t += step; SWB.duel.fightUpdate(step); SWB.combat.releaseStance(); };
      for (let i = 0; i < 9000 && !fight.started; i++) go();
      for (let i = 0; i < 400; i++) go();
      return { fight, go };
    };
    const strikeAt = (type, wind, pos) => (script = (bot) => {
      Object.assign(bot, { att: type, side: ATTACKS[type].side, feint: false, trapped: false, dodged: false, burst: false, adv: false, advChk: true, weak: false, chainPos: pos || 0, chainLen: (pos || 0) + 1, queue: [], strike: 150, rtDone: false });
      SWB.combat.setPhase("windup", wind);
    });
    const res = { esquive: {}, essoufflee: {}, garde: {}, coups: {}, suite: {} };
    const DIR = { jab: "down", hookL: "right", hookR: "left", upper: "back" };
    /* 1. esquive : on bouge X ms avant l'impact */
    const dodge = (type, lead, tired, elo, key) => {
      const { fight, go } = start(key || "ranked", elo);
      const wind = Math.max(500, lead + 60);
      strikeAt(type, wind); go();
      const impact = game.t + wind + 150;
      if (tired) { fight.pAtk.v = 0; fight.pAtk.last = game.t + 5000; }
      while (game.t < impact - lead - 0.5) go();
      SWB.combat.press(DIR[type], 900);
      const hp = game.hp;
      for (let i = 0; i < lead + 60; i++) go();
      const ok = fight.ps.dodgeOK;
      return game.hp < hp ? "touché" : ["just", "perfect", "normal", "early"].find((k) => ok[k]) || "?";
    };
    for (const type of ["jab", "hookL", "hookR", "upper"]) {
      const seen = [];
      for (let lead = 0; lead <= 700; lead += 5) { const r = dodge(type, lead, false, 1550); if (!seen.length || seen.at(-1)[1] !== r) seen.push([lead, r]); }
      res.esquive[type] = seen;
      const tired = [];
      for (let lead = 0; lead <= 260; lead += 2) { const r = dodge(type, lead, true, 1550); if (!tired.length || tired.at(-1)[1] !== r) tired.push([lead, r]); }
      res.essoufflee[type] = tired;
    }
    /* 2. parade : on lâche la garde X ms avant l'impact */
    const guard = (level, lead, repeat) => {
      const { fight, go } = start("ranked", 1550);
      fight.pG = level;
      strikeAt("jab", 900); go();
      const impact = game.t + 900 + 150;
      while (game.t < impact - lead - 200) go();
      if (repeat) fight.recover47 = game.t + 2300;
      guardKeyHeld = true;
      while (game.t < impact - lead - 1) { go(); fight.pG = level; }
      guardKeyHeld = false;
      const hp = game.hp;
      for (let i = 0; i < lead + 60; i++) go();
      return fight.ps.parry ? "parade" : game.hp < hp ? "touché" : "?";
    };
    for (const [name, level, repeat] of [["100", 1], ["75", 0.75], ["50", 0.5], ["25", 0.25], ["1", 0.011], ["100 répétée", 1, true], ["50 répétée", 0.5, true]]) {
      const seen = [];
      for (let lead = 1; lead <= 170; lead += 1) { const r = guard(level, lead, repeat); if (!seen.length || seen.at(-1)[1] !== r) seen.push([lead, r]); }
      res.garde[name] = seen;
    }
    /* 3. tes coups : temps entre l'appui et l'impact, dégâts, souffle */
    for (const key of ["ranked", "sangsue"]) for (const type of ["jab", "hookL", "hookR", "upper"]) {
      const { fight, go } = start(key, 1550);
      const react = SWB.duel.botReact; SWB.duel.botReact = () => {};
      const t0 = game.t, hp = fight.botHp, breath = fight.pAtk.v;
      SWB.combat.queueAttack(type, true);
      const used = breath - fight.pAtk.v;
      let i = 0; while (fight.botHp === hp && i++ < 2000) go();
      const hit = game.t - t0, damage = hp - fight.botHp;
      let next = 0; while (next++ < 2000) { go(); const id = fight.my && fight.my.id; SWB.combat.queueAttack(type === "jab" ? "jab" : type, true); if (fight.my && fight.my.id !== id) break; fight.q = []; }
      res.coups[key + ":" + type] = { hit, damage, used, cycle: game.t - t0 };
      SWB.duel.botReact = react;
    }
    return res;
  })()`,
);
fs.writeFileSync(out, JSON.stringify(result, null, 1));
for (const k in result) console.log(k, JSON.stringify(result[k]));
console.log("erreurs", errors);
await browser.close();
