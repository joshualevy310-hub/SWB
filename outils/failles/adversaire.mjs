/* L'adversaire qui apprend : il joue contre un bot classé, sans rien savoir au départ, et garde ce qui rapporte des PV.
   Ce fichier tourne dans la page du jeu, avec les vraies règles.

   Il a des limites humaines (HUMANS) : temps de réaction, doigt imprécis, erreurs de direction.
   Il ne voit que ce qu'un joueur voit : le coup armé, la garde, l'esquive, les jauges, les PV. Jamais « c'est une feinte ».

   Deux sortes de décisions :
   - défense : le bot arme un coup (je l'ai vu) → esquiver à tel moment, parer, bloquer, ne rien faire
   - attaque : j'ai les mains libres → attendre, me garder, coup simple, feinte, feinte avancée, combo ×2, combo ×3
   Chaque choix a une note en PV (dégâts mis − dégâts pris, puis valeur de la suite). */

export const HUMANS = {
  /* réaction : moyenne puis écart (ms) · doigt : écart sur le moment voulu (ms) · erreur : part des mauvaises directions */
  tresfort: { reaction: [210, 25], doigt: 28, erreur: 0.03 },
  bon: { reaction: [240, 35], doigt: 42, erreur: 0.06 },
  moyen: { reaction: [275, 45], doigt: 60, erreur: 0.1 },
  /* les mêmes, mais qu'on peut surprendre : contrés en pleine action, ils voient le coup plus tard, ou se figent */
  tresfortsurpris: { reaction: [210, 25], doigt: 28, erreur: 0.03, surprise: { retard: 110, fige: 0.12 } },
  bonsurpris: { reaction: [240, 35], doigt: 42, erreur: 0.06, surprise: { retard: 130, fige: 0.18 } },
};

export const LEARNER = `(() => {
  window.requestAnimationFrame = () => 0;
  let clock = 0;
  performance.now = () => clock;
  for (const [space, name] of [["ui","fx"],["ui","hud"],["ui","guardLoan"],["ui","impactLoan"],["duel","markDuelContact"],["engine","soundPlay"],["engine","tone"],["engine","noise"],["combat","badgesControl"],["combat","paintPad"],["duel","paintAttackBar"],["engine","persist"],["stats","statsHook"],["progress","addDaily"],["progress","contactStrategy"],["combat","dodgeFeedback"],["ui","coachTip"],["ui","unlock"],["training","trainingTip"]])
    if (SWB[space][name]) SWB[space][name] = () => {};
  for (const name in SFX) if (typeof SFX[name] === "function") SFX[name] = () => {};
  let end = null;
  SWB.duel.fightEnd = (how) => { end = how; game.vs.over = true; };

  const TYPES = ["jab", "hookL", "hookR", "upper"];
  const ELO = [500, 925, 1075, 1275, 1550, 1850, 2250, 2750, 3300];
  const STEP = 1000 / 60;
  const gauss = (mean, gap) => mean + gap * Math.sqrt(-2 * Math.log(1 - Math.random())) * Math.cos(6.2832 * Math.random());
  const breath = (v) => (v < 2 ? 0 : v < 5 ? 1 : 2);

  /* actions possibles */
  const DEFENSE = ["rien", "esq10", "esq30", "esq50", "esq75", "esq105", "esq145", "par25", "par55", "par85", "garde"];
  const KINDS = ["attend", "garde", "simple", "feinte", "fa", "x2", "x3"];

  /* correction essayée sans toucher au jeu : bouger à l'image où la feinte est déjà finie, ce n'est plus mordre */
  const react0 = SWB.duel.botReact;
  window.fixFeint = false;
  SWB.duel.botReact = function (e) { if (window.fixFeint && e.feint && game.t - e.t0 >= e.w) return; return react0.apply(this, arguments); };

  /* notes : clé « état » → une note par action */
  let Q = {};
  window.setBook = (book) => { Q = book; };
  let sums = {};
  const valueOf = (key, n, heat, allowed) => {
    const row = Q[key];
    if (!row) return { value: 0, odds: null };
    let known = 0, mean = 0;
    for (let i = 0; i < n; i++) if (row[i] != null) { known++; mean += row[i]; }
    mean = known ? mean / known : 0;
    let top = -1e9;
    const list = [];
    for (let i = 0; i < n; i++) { const v = allowed && !allowed(i) ? null : row[i] ?? mean + 1; list.push(v); if (v != null && v > top) top = v; }
    let total = 0;
    const odds = list.map((v) => { const w = v == null ? 0 : Math.exp((v - top) / heat); total += w; return w; });
    let value = 0;
    for (let i = 0; i < n; i++) { odds[i] /= total; if (list[i] != null) value += odds[i] * list[i]; }
    return { value, odds };
  };
  /* un joueur ordinaire, qui n'a rien appris, plus une ou plusieurs consignes simples (recettes) à suivre 8 fois sur 10.
     recettes : feintedirect, uppercut (punir avec), pare (les crochets), tard (esquiver au dernier moment), patient (ne jamais ouvrir) */
  let habits = null;
  const among = (odds) => { let roll = Math.random() * Object.values(odds).reduce((a, b) => a + b, 0); for (const k in odds) { roll -= odds[k]; if (roll <= 0) return k; } return Object.keys(odds)[0]; };
  const habit = (key) => {
    const k = key.split("|"), on = (name) => habits.has(name) && Math.random() < 0.8;
    if (k[0] === "D") {
      if (on("pare") && (k[1] === "hookL" || k[1] === "hookR")) return DEFENSE.indexOf(among({ par25: 1, par55: 1 }));
      if (on("tard")) return DEFENSE.indexOf(k[1] === "jab" ? among({ esq10: 1, esq30: 1 }) : among({ esq30: 1, esq50: 1 }));
      return DEFENSE.indexOf(among({ rien: 10, garde: 5, esq50: 25, esq75: 30, esq105: 30 }));
    }
    const punish = k[2] === "ouvert" || k[3] === "ouvert" || /^(esquive|parade|mordu|leurre)/.test(k[0] === "A" ? k[1] : k[2]);
    if (k[0] === "A") {
      if (k[2] === "ouvert" || punish) return KINDS.indexOf(among({ attend: 12, simple: 55, x2: 33 }));
      if (on("feintedirect") && k[2] !== "esquive") return KINDS.indexOf("feinte");
      if (habits.has("patient")) return KINDS.indexOf(among({ attend: 9, garde: 1 }));
      return KINDS.indexOf(among({ attend: 48, garde: 4, simple: 28, x2: 9, feinte: 8, fa: 3 }));
    }
    if (k[0] === "T") {
      if (k[1] === "feinte" && habits.has("feintedirect")) return 0;
      if (punish && k[1] !== "feinte" && on("uppercut")) return 3;
    }
    return Math.floor(Math.random() * (k[0] === "T3" ? 5 : 4));
  };
  const choose = (key, n, heat, allowed) => {
    if (habits) { for (let i = 0; i < 40; i++) { const pick = habit(key); if (!allowed || allowed(pick)) return { pick, value: 0 }; } }
    const { value, odds } = valueOf(key, n, heat, allowed);
    let pick = -1;
    if (odds) { let roll = Math.random(); for (let i = 0; i < n; i++) if (odds[i] > 0) { pick = i; roll -= odds[i]; if (roll <= 0) break; } }
    else { const list = []; for (let i = 0; i < n; i++) if (!allowed || allowed(i)) list.push(i); pick = list[Math.floor(Math.random() * list.length)]; }
    return { pick, value };
  };

  /* un combat : renvoie le résultat, et ajoute ce qu'il a appris dans sums
     rules : { heat, human, ban: [actions interdites], only, trace } */
  window.learnFight = (rank, rules) => {
    const { heat, human } = rules;
    const ban = new Set(rules.ban || []);
    habits = rules.habits ? new Set(rules.habits) : null;
    if (!rules.memory) { save.mem46 = {}; save.stiaMem = null; }
    save.style46 = -1; save.hand = "amb";
    save.off = { elo: ELO[rank], games: 20, wins: 10, losses: 10, draws: 0, peak: 1000, hist: [] };
    game.vsKey = "ranked";
    end = null;
    SWB.combat.start.picked = true;
    SWB.combat.start("vs");
    const fight = game.vs, bot = game.bot, player = game.player, ps = fight.ps, bs = fight.bs;
    guardKeyHeld = false;
    let taps = [], seen = 0, perceive = 0, plan = null, next = 0, guardUntil = 0, adv = false, lastType = "", chainFor = 0;
    let event = "rien", eventAt = -1e9, round = 1, wasFeint = false, wasPhase = "idle", myFeint = null, ms = 0;
    const old = { dodges: game.dodges, hurt: bs.hit, parry: ps.parry || 0, dodged: ps.dodged, bparry: bs.parry || 0, hits: fight.hits, bit: ps.feintBit, trap: ps.trapped };
    /* suite des décisions du combat, notée à la fin */
    const story = [];
    let hp = 100, foe = fight.botHp;
    const react = () => Math.max(170, gauss(...human.reaction));
    const mark = (name, wait) => { event = name; eventAt = game.t; next = Math.min(Math.max(next, game.t), game.t + wait); };
    const decide = (parts, value) => { story.push({ t: game.t, hp: Math.max(0, game.hp), foe: Math.max(0, fight.botHp), parts, value }); };
    const mine = () => fight.my && (!fight.my.resolved || game.t - fight.my.t0 < fight.my.w + 150 + 160);
    const starts = [];

    for (let i = 0; i < 12000 && !fight.over; i++) {
      clock += STEP; game.vt += STEP; game.t += STEP;
      if (fight.started && !fight.over && game.mode === "play") {
        ms += STEP;
        if (fight.round !== round) { round = fight.round; taps = []; plan = null; guardKeyHeld = false; next = game.t + 300; }
        /* --- ce qui vient de se passer --- */
        if (game.dodges > old.dodges) { old.dodges = game.dodges; mark("esquive", gauss(95, 22)); }
        if ((ps.parry || 0) > old.parry) { old.parry = ps.parry; mark("parade", gauss(110, 25)); }
        if (bs.hit > old.hurt) { old.hurt = bs.hit; taps = []; mark("pris", react()); }
        if (ps.trapped > old.trap) { old.trap = ps.trapped; mark("piege", react()); }
        if (ps.dodged > old.dodged) { old.dodged = ps.dodged; mark("rate", react()); }
        if ((bs.parry || 0) > old.bparry) { old.bparry = bs.parry; mark("pare", react()); }
        if (fight.hits > old.hits) { old.hits = fight.hits; mark("touche", gauss(110, 25)); }
        if (ps.feintBit > old.bit) { old.bit = ps.feintBit; mark("mordu", react()); }
        if (fight.my && fight.my.feint && fight.my.resolved && myFeint !== fight.my) { myFeint = fight.my; if (!fight.my.bit) mark("feintelue", react()); }
        if (wasPhase === "windup" && wasFeint && bot.phase === "recover" && !bot.trapped) mark("leurre", react());
        wasPhase = bot.phase; wasFeint = !!bot.feint;

        /* --- défense : je vois son coup, un temps de réaction après --- */
        if (bot.phase === "windup" && bot.start !== seen) { 
          seen = bot.start; adv = false; perceive = game.t + react();
          const busy = fight.my && game.t - (fight.my.t0 + fight.my.w + 150) < 450;
          starts.push([busy ? 1 : 0, bot.feint ? 1 : 0, bot.att, ms, bot.chainPos]);
          if (busy && human.surprise) { perceive += Math.max(0, gauss(human.surprise.retard, 40)); if (Math.random() < human.surprise.fige) perceive = 0; }
        }
        if (bot.phase === "windup" && bot.adv && !adv) { adv = true; perceive = game.t + react(); if (plan) plan.type = plan.type; }
        if (perceive && game.t >= perceive) {
          perceive = 0;
          if (bot.phase === "windup" || bot.phase === "strike") {
            const wind = adv ? bot.dur : SWB.duel.strikeWind(fight, bot.att, false) * (bot.chainPos === 1 ? 0.9 : 1);
            const start = bot.phase === "strike" ? game.t - bot.start - wind : 0;
            const impact = bot.phase === "strike" ? bot.start + 150 : bot.start + wind + 150;
            const my = fight.my && !fight.my.resolved ? (fight.my.feint ? 3 : fight.my.t0 + fight.my.w + 150 < impact - 10 ? 1 : 2) : 0;
            const kind = bot.tell ? "tell" : adv ? "fa" : Math.min(2, bot.chainPos);
            const key = "D|" + bot.att + "|" + kind + "|" + my + "|" + breath(fight.pAtk.v) + (guardKeyHeld ? "|g" : "");
            const { pick, value } = choose(key, DEFENSE.length, heat, (a) => !ban.has(DEFENSE[a]) && !(ban.has("esquive") && DEFENSE[a].startsWith("esq")) && !(ban.has("parade") && DEFENSE[a].startsWith("par")));
            decide([[key, pick, DEFENSE.length]], value);
            const action = DEFENSE[pick];
            const n = +action.slice(3);
            plan = action === "rien" ? null
              : action === "garde" ? { guard: true, out: impact + 40 }
              : action[0] === "e" ? { at: impact - Math.max(-20, gauss(n, human.doigt)), type: bot.att, impact }
              : { guard: true, parry: true, out: impact - gauss(n, human.doigt) };
            if (plan && !plan.guard && Math.random() < human.erreur) plan.type = TYPES[Math.floor(Math.random() * 4)];
          }
        }
        if (plan) {
          if (plan.guard) {
            if (!plan.up) { plan.up = game.t; taps = []; guardKeyHeld = true; if (plan.parry) plan.out = Math.max(plan.out, game.t + (fight.guard ? 0 : 135)); }
            if (game.t >= plan.out) { guardKeyHeld = false; plan = null; next = Math.max(next, game.t + 60); }
          } else if (game.t >= plan.at) {
            if (game.t >= player.stunUntil) { taps = []; guardKeyHeld = false; SWB.combat.press(dodgeDirection(plan.type), 420); plan = null; next = Math.max(next, game.t + 160); }
            else if (game.t > plan.impact) plan = null;
          }
        }
        if (guardUntil && game.t >= guardUntil) { guardUntil = 0; if (!plan) guardKeyHeld = false; }

        /* --- gestes déjà décidés (double tape, combo) --- */
        while (taps.length && game.t >= taps[0][0]) { const [, type] = taps.shift(); SWB.combat.queueAttack(type, true); }
        /* troisième coup : décidé quand le deuxième part */
        if (chainFor && fight.my && fight.my.chain === 2 && fight.my.id !== chainFor.id && !(fight.q || []).length && game.t - fight.my.t0 > 60) {
          const prev = TYPES.indexOf(fight.my.type);
          const key = "T3|" + fight.my.type + "|" + (fight.chainLand || 0);
          const { pick, value } = choose(key, 5, heat, (a) => a !== prev);
          decide([[key, pick, 5]], value);
          if (pick < 4) SWB.combat.queueAttack(TYPES[pick], true);
          chainFor = 0;
        }

        /* --- attaque : mains libres --- */
        if (!plan && !taps.length && game.t >= next && game.t >= player.stunUntil && !mine() && !(bot.start === seen && !perceive && (bot.phase === "windup" || bot.phase === "strike"))) {
          const age = game.t - eventAt;
          const situation = age > 750 ? "rien" : event + (age < 260 ? "0" : "1");
          const open = game.t < fight.botOpen || bot.phase === "stagger" ? "ouvert" : fight.bGuard ? "garde" : fight.botStance !== "center" ? "esquive" : SWB.duel.readerBluff(fight) > 0.5 ? "bras" : bot.phase === "follow" || bot.phase === "recover" ? "fin" : "debout";
          const v = fight.pAtk.v;
          const key = "A|" + situation + "|" + open + "|" + breath(v) + "|" + (fight.bAtk.v < 3 ? 0 : 1);
          const { pick, value } = choose(key, KINDS.length, heat, (a) => !ban.has(KINDS[a]) && (a < 2 || !rules.style || (rules.style === "attend") === /^(esquive|parade|leurre)/.test(situation) || (open === "ouvert" && !/^(esquive|parade|leurre)/.test(situation))) && (a < 2 || v >= [0, 0, 1, 1, 3, 2.5, 4][a]));
          const kind = KINDS[pick];
          const parts = [[key, pick, KINDS.length]];
          if (kind === "attend") next = game.t + 110;
          else if (kind === "garde") { guardKeyHeld = true; guardUntil = game.t + 420; next = game.t + 440; }
          else {
            const key1 = "T|" + kind + "|" + situation + "|" + open + "|" + lastType;
            const first = choose(key1, 4, heat, (a) => !ban.has(TYPES[a])).pick;
            const type = TYPES[first];
            parts.push([key1, first, 4]);
            const gap = Math.max(50, gauss(95, 18));
            taps = [[game.t, type]];
            chainFor = 0;
            if (kind === "feinte") taps.push([game.t + gap, type]);
            if (kind === "fa") { const other = COUNTER_OF[type]; taps.push([game.t + gap, other], [game.t + 2 * gap, other]); }
            if (kind === "x2" || kind === "x3") {
              const key2 = "T2|" + kind + "|" + situation + "|" + type;
              const second = choose(key2, 4, heat, (a) => a !== first && !ban.has(TYPES[a])).pick;
              parts.push([key2, second, 4]);
              taps.push([game.t + gap, TYPES[second]]);
              if (kind === "x3") chainFor = { id: -1 };
            }
            lastType = kind === "fa" ? COUNTER_OF[type] : type;
            next = game.t + 120;
          }
          decide(parts, value);
        }
      } else if (!fight.started) guardKeyHeld = false;
      SWB.duel.fightUpdate(STEP);
      SWB.combat.releaseStance();
    }
    guardKeyHeld = false;
    const win = end === "judges" ? fight.judge.res : fight.botHp <= 0 ? 1 : game.hp <= 0 ? 0 : 0.5;
    const last = { t: game.t, hp: Math.max(0, game.hp), foe: Math.max(0, fight.botHp) };
    /* notes : on remonte le combat de la fin au début (récompense = PV mis − PV pris, la suite compte un peu moins) */
    if (!rules.frozen) {
      let gain = (win - 0.5) * 30, value = gain;
      for (let i = story.length - 1; i >= 0; i--) {
        const now = story[i], then = story[i + 1] || last;
        const reward = now.foe - then.foe - (now.hp - then.hp);
        const keep = Math.pow(0.86, (then.t - now.t) / 1000);
        gain = reward + keep * (0.25 * value + 0.75 * gain);
        value = now.value;
        for (const [key, pick, n] of now.parts) {
          const row = sums[key] || (sums[key] = { n, sum: Array(n).fill(0), count: Array(n).fill(0) });
          row.sum[pick] += gain; row.count[pick]++;
        }
      }
    }
    const out = { starts, win, ko: end === "ko", hp: last.hp, foe: last.foe, ms, mind: fight.mind46.id };
    if (rules.trace) {
      /* ce que rapporte chaque choix dans les 1,6 s qui suivent */
      out.story = story.map((now, i) => {
        let j = i; while (j + 1 < story.length && story[j + 1].t - now.t < 1600) j++;
        const then = story[j + 1] || last;
        return [now.parts, now.foe - then.foe, now.hp - then.hp];
      });
      out.ps = { land: ps.land, tries: ps.tries, dodged: ps.dodged, feint: ps.feint, bit: ps.feintBit, trapped: ps.trapped, taken: ps.taken, parry: ps.parry || 0, winded: ps.winded, dodgeOK: ps.dodgeOK, dodgeTry: ps.dodgeTry, adv: ps.adv || 0, advHit: ps.advHit || 0, combo2: ps.combo2, combo3: ps.combo3, comboFull: ps.comboFull, interrupts: ps.interrupts };
      out.bs = { atk: bs.atk, feint: bs.feint, hit: bs.hit, dodges: bs.dodges, parry: bs.parry || 0, winded: bs.winded, breaks: bs.breaks || 0 };
    }
    return out;
  };

  window.learnBatch = (rank, rules, count) => {
    sums = {};
    const list = [];
    for (let i = 0; i < count; i++) list.push(window.learnFight(rank, rules));
    return { list, sums };
  };
})()`;
