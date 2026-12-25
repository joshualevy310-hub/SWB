/* Lecture du joueur pendant le match : que fait-il ? comment j'y réponds ?
   1. l'IA regarde ce que fait le joueur dans chaque situation (après une esquive, un coup pris, une pause…)
   2. elle en déduit son prochain coup, son moment et s'il risque d'être une feinte
   3. elle choisit une réponse (READER_ANSWERS), l'essaie deux secondes, et garde ce qui marche
   Elle ne lit jamais les commandes : elle ne connaît que les coups déjà vus.
   Ce que chaque rang sait faire de cette lecture se règle dans RANK_BOTS (donnees/bots-et-duel.js, `reading`). */

/* Réponses possibles, par situation. Chaque nombre est une préférence de départ. */
const READER_ANSWERS = {
  /* il n'attaque plus : je le presse, je le teste, ou j'attends aussi */
  passive: { press: 0.42, probe: 0.4, wait: 0.18 },
  /* il attaque beaucoup : je le coupe, je le laisse venir, j'en fais plus, ou je lui tends un piège */
  active: { cut: 0.36, wait: 0.3, press: 0.18, bait: 0.16 },
  /* il vient de placer plusieurs coups : je casse son temps fort */
  hot: { cut: 0.4, wait: 0.36, press: 0.24 },
  /* il se cache derrière sa garde */
  guard: { probe: 0.62, press: 0.38 },
  /* il n'a plus de souffle (sa jauge est affichée) */
  winded: { press: 0.8, probe: 0.2 },
  /* il ne fait qu'attendre mon coup pour contrer : je feinte, ou j'attends plus longtemps que lui */
  counter: { probe: 0.58, wait: 0.32, bait: 0.1 },
  /* il feinte beaucoup : je ne bouge plus au premier geste */
  tricky: { cut: 0.4, press: 0.34, wait: 0.26 },
  /* il est presque KO et moi non : je fais croire à une ouverture */
  finish: { bait: 0.5, probe: 0.26, press: 0.24 },
  /* un seul coup peut le coucher : il laisse venir, il teste, il coupe, il ne se jette plus */
  danger: { wait: 0.36, probe: 0.3, cut: 0.24, press: 0.1 },
  /* rien de net */
  open: { press: 0.27, probe: 0.28, cut: 0.2, wait: 0.13, bait: 0.12 },
};

const READER_TIME = { press: 2500, probe: 2400, cut: 2300, wait: 1500, bait: 1900, stall: 700, rush: 900 };

/* tempo : part de la pause normale entre deux attaques · weapons : envie de chaque arme */
const READER_STYLE = {
  press: { pace: 0.5, direct: 0.1, feint: -0.08, change: 0, chain: 0.22 },
  probe: { pace: 0.85, direct: -0.18, feint: 0.2, change: 0.16, chain: -0.12 },
  cut: { pace: 0.8, direct: 0.14, feint: -0.05, change: 0.02, chain: 0 },
  wait: { pace: 1.25, direct: 0, feint: 0, change: 0.04, chain: 0 },
  bait: { pace: 1.1, direct: 0, feint: 0.04, change: 0.05, chain: 0.12 },
  rush: { pace: 0.35, direct: 0.1, feint: 0, change: 0, chain: 0.25 },
  stall: { pace: 1.5, direct: 0, feint: 0, change: 0, chain: 0 },
};

/* envie de parer selon la réponse en cours */
const READER_PARRY = { wait: 1.5, stall: 1.8, cut: 1, press: 0.8, probe: 0.8, bait: 0.6, rush: 0.4 };

/* goût de chaque personnalité pour les réponses (même ordre que STRATEGIES) */
const READER_TASTE = [
  { cut: 0.12, probe: 0.08 },
  { press: 0.24, wait: -0.12 },
  { wait: 0.16, cut: 0.14, press: -0.08 },
  { wait: 0.14, probe: 0.06, press: -0.06 },
  { bait: 0.22, probe: 0.1 },
  {},
  { press: 0.06, bait: 0.08 },
];

SWB.duel.readerNew = function (rules) {
  /* plus le rang est haut, plus elle se méfie des feintes dès le premier échange */
  const lure = 0.1 + 0.13 * rules.reading.lure;
  return {
    moment: { key: "start", at: game.t },
    seen: {},
    strikes: [],
    trust: { moment: 0.35, after: 0.35, pair: 0.35 },
    lure: lure,
    lureOf: { jab: lure, hookL: lure, hookR: lure, upper: lure },
    /* réussite de chaque arme, à froid puis en contre */
    odds: {
      cold: { direct: 0.32, feint: 0.42, change: 0.4 },
      counter: { direct: 0.4, feint: 0.38, change: 0.36 },
    },
    /* les suites de ses séries passent-elles ? (en dessous de 0 : elles le laissent figé) */
    suite: 0.36,
    /* quelle feinte le joueur gobe-t-il ? */
    bites: { jab: 0.35, hookL: 0.35, hookR: 0.35, upper: 0.35 },
    last: "",
    run: 0,
    idle: { direct: 0, feint: 2, change: 1, chain: 0 },
    plan: "",
    state: "",
    until: 0,
    mark: null,
    worth: {},
    guardMs: 0,
    landed: [],
    /* attend-il mes coups pour répondre ? (0 : il attaque de lui-même, 1 : il ne fait que répondre) */
    patient: 0.25,
    tally: { sure: 0, right: 0, hold: 0, cut: 0, bait: 0, baitHit: 0, stall: 0, parry: 0, plans: 0 },
  };
};

SWB.duel.readerForce = function (fight, skill) {
  return fight.online || !fight.reader ? 0 : fight.d.reading[skill];
};

/* --- ce que l'IA voit --------------------------------------------------- */

/* dernier événement marquant : c'est lui qui situe l'action suivante du joueur */
SWB.duel.readerMark = function (fight, key) {
  if (fight.reader) {
    fight.reader.moment = { key: key, at: game.t };
  }
};

/* trois façons de deviner le prochain coup : la situation, le coup d'avant, les deux coups d'avant */
SWB.duel.readerKeys = function (fight, from) {
  const last = fight.ai.last;
  return { moment: from, after: "1" + (last.at(-1) || ""), pair: "2" + last.slice(-2).join("-") };
};

/* le joueur arme un coup : on retient la situation d'où il part, et ce que l'IA en attendait */
SWB.duel.readerStart = function (fight, attack) {
  const reader = fight.reader;
  if (!reader) return;
  const last = reader.moment;
  attack.from = attack.linked ? "chain-" + attack.linked : last.key;
  attack.wait = attack.linked ? 0 : game.t - last.at;
  attack.keys = SWB.duel.readerKeys(fight, attack.from);
  attack.guess = SWB.duel.readerGuess(fight, attack.keys);
  attack.reply = ["dodged", "lured"].includes(last.key) && attack.wait < 900;
  if (!attack.linked && last.key !== "hurt") {
    reader.patient = lerp(reader.patient, +attack.reply, 0.16);
  }
  reader.strikes.push(game.t);
  if (reader.strikes.length > 14) {
    reader.strikes.shift();
  }
};

/* le coup (ou la feinte) est fini : l'IA l'ajoute à ce qu'elle sait */
SWB.duel.readerSees = function (fight, attack, lure) {
  const reader = fight.reader;
  if (!reader || !attack.keys) return;
  for (const way in attack.keys) {
    const key = attack.keys[way];
    const book =
      reader.seen[key] || (reader.seen[key] = { n: 0, lure: reader.lure, types: newAttackCounts(), waits: [] });
    /* une façon de deviner qui tombe juste compte davantage la fois suivante */
    const bet = attack.guess.bets[way];
    if (bet) {
      reader.trust[way] = lerp(reader.trust[way], +(bet === attack.type), 0.2);
    }
    for (const attackType of ATTACK_TYPES) book.types[attackType] *= 0.84;
    book.types[attack.type]++;
    book.n++;
    book.at = game.t;
    book.lure = lerp(book.lure, +lure, 0.24);
    if (way === "moment" && !attack.linked && attack.wait < 3200) {
      book.waits.push(attack.wait);
      if (book.waits.length > 5) {
        book.waits.shift();
      }
    }
  }
  /* une tête humaine ne garde pas tout : la plus vieille habitude laisse sa place */
  const kept = Object.keys(reader.seen).sort((a, b) => reader.seen[b].at - reader.seen[a].at);
  for (const key of kept.slice(fight.d.memory + 3)) delete reader.seen[key];
  reader.lure = lerp(reader.lure, +lure, 0.17);
  reader.lureOf[attack.type] = lerp(reader.lureOf[attack.type], +lure, 0.26);
};

/* prochain coup probable : type, confiance (0 à 1), risque de feinte */
SWB.duel.readerGuess = function (fight, keys) {
  const reader = fight.reader;
  const bets = {};
  let type = "";
  let sure = 0;
  let lure = 1.4 * reader.lure;
  let weight = 1.4;
  for (const way in keys) {
    const book = reader.seen[keys[way]];
    if (!book) continue;
    /* souvenir frais ou presque oublié ? */
    const fresh = 0.5 ** ((game.t - book.at) / BOT_HUMAN.forget);
    lure += book.lure * Math.min(1, (book.n * fresh) / 3);
    weight += Math.min(1, (book.n * fresh) / 3);
    if (book.n * fresh < 1.5) continue;
    const best = ATTACK_TYPES.reduce((top, attackType) =>
      book.types[attackType] > book.types[top] ? attackType : top,
    );
    bets[way] = best;
    const trust =
      (book.types[best] / (totalAttacks(book.types) + 0.3)) * (0.35 + 0.65 * reader.trust[way]) * (0.6 + 0.4 * fresh);
    if (trust > sure) {
      sure = trust;
      type = best;
    }
  }
  return { type: type, sure: sure, lure: lure / weight, bets: bets };
};

/* moment où le joueur devrait repartir à l'attaque (0 : pas assez régulier pour le dire) */
SWB.duel.readerNext = function (fight) {
  const reader = fight.reader;
  const book = reader.seen[reader.moment.key];
  if (!book || book.waits.length < 2) return 0;
  const middle = median(book.waits);
  return median(book.waits.map((wait) => Math.abs(wait - middle))) < 210 ? reader.moment.at + middle : 0;
};

/* --- que fait le joueur ? ------------------------------------------------ */

SWB.duel.readerState = function (fight) {
  const reader = fight.reader;
  const recent = reader.strikes.filter((at) => game.t - at < 4000).length;
  const quiet = game.t - Math.max(reader.strikes.at(-1) || 0, fight.rStart || 0);
  const landed = reader.landed.filter((at) => game.t - at < 3200).length;
  if (game.hp <= 16 && fight.botHp > game.hp + 14) return "finish";
  if (SWB.duel.botCareful(fight) > 0.4) return "danger";
  if (fight.pAtk.v < 1.6 && fight.pAtk.max < 99) return "winded";
  if (reader.patient > 0.6) return "counter";
  if (fight.guard || reader.guardMs > 900) return "guard";
  if (landed >= 2) return "hot";
  if (quiet > 2100) return "passive";
  if (reader.lure > 0.34) return "tricky";
  if (recent >= 4) return "active";
  return "open";
};

/* --- comment j'y réponds ? ----------------------------------------------- */

/* chrono et points de vie passent avant tout le reste */
SWB.duel.readerClock = function (fight) {
  const left = fight.endAt - game.t;
  if (!hasRounds(fight) || !(left < 12000)) return "";
  const lead = fight.botHp - game.hp;
  if (fight.round === 1) {
    /* presque KO avant la pause : tenir, pour récupérer des PV */
    return fight.botHp <= 24 && left < 4200 + 220 * (24 - fight.botHp) && game.hp > 7 ? "stall" : "";
  }
  if (lead >= 10 && left < 5200) return "stall";
  if (lead <= -8 && left < 9500) return "rush";
  return "";
};

SWB.duel.readerPlan = function (fight) {
  const reader = fight.reader;
  const force = SWB.duel.readerForce(fight, "plan");
  /* bilan de la réponse précédente : ce qui marche revient plus souvent */
  if (reader.mark && reader.plan) {
    const gain = (reader.mark.hp - game.hp - (reader.mark.botHp - fight.botHp)) / 14;
    reader.worth[reader.plan] = lerp(reader.worth[reader.plan] || 0, clamp(gain, -1, 1), 0.38);
  }
  const clock = Math.random() < SWB.duel.readerForce(fight, "clock") * 1.25 ? SWB.duel.readerClock(fight) : "";
  reader.state = SWB.duel.readerState(fight);
  let plan = clock;
  if (!plan) {
    const taste = READER_TASTE[fight.mind46?.id] || {};
    const answers = READER_ANSWERS[reader.state];
    let total = 0;
    const list = Object.keys(answers).map((key) => {
      const weight =
        Math.max(0.03, answers[key] + (taste[key] || 0)) *
        Math.exp(1.5 * force * (reader.worth[key] || 0)) *
        (key === reader.plan ? 0.62 : 1);
      total += weight;
      return [key, weight];
    });
    let roll = Math.random() * total;
    for (const [key, weight] of list) {
      roll -= weight;
      if (roll <= 0) {
        plan = key;
        break;
      }
    }
    plan = plan || list[0][0];
  }
  /* pas de fausse ouverture sans souffle : ce serait une vraie */
  if (plan === "bait" && (fight.bAtk.v < 3.5 || Math.random() > SWB.duel.readerForce(fight, "bait") * 1.2)) {
    plan = "wait";
  }
  if (plan !== reader.plan) {
    reader.tally.plans++;
  }
  if (plan === "bait") {
    reader.tally.bait++;
  }
  reader.plan = plan;
  reader.since = game.t;
  reader.mark = { hp: game.hp, botHp: fight.botHp };
  reader.until = game.t + READER_TIME[plan] * randomBetween(0.8, 1.25);
};

SWB.duel.readerTick = function (fight, elapsed) {
  const reader = fight.reader;
  if (!reader || !fight.started || !SWB.duel.readerForce(fight, "plan")) return;
  reader.guardMs = fight.guard
    ? Math.min(2400, reader.guardMs + elapsed)
    : Math.max(0, reader.guardMs - elapsed * 0.45);
  /* il laisse passer le temps sans rien tenter */
  if (game.t - Math.max(reader.strikes.at(-1) || 0, fight.rStart || 0) > 1600 && game.t >= game.player.stunUntil) {
    reader.patient = Math.min(1, reader.patient + elapsed / 9000);
  }
  const clock = game.t >= (reader.clockAt || 0) && ((reader.clockAt = game.t + 260), SWB.duel.readerClock(fight));
  if (
    game.t >= reader.until ||
    (clock && clock !== reader.plan && Math.random() < SWB.duel.readerForce(fight, "clock")) ||
    /* une nouvelle situation nette demande une nouvelle réponse */
    (game.t > reader.until - 1300 &&
      ["finish", "danger", "winded", "guard", "hot"].includes(SWB.duel.readerState(fight)) &&
      SWB.duel.readerState(fight) !== reader.state)
  ) {
    SWB.duel.readerPlan(fight);
  }
};

/* l'IA garde ses poings : elle attend, elle temporise ou elle joue la fausse ouverture */
SWB.duel.readerHolds = function (fight) {
  const reader = fight.reader;
  const force = SWB.duel.readerForce(fight, "plan");
  if (!force || !fight.started) return false;
  if (reader.plan === "stall") return true;
  if (!["wait", "bait"].includes(reader.plan) || game.t >= reader.until) return false;
  /* rester immobile trop longtemps se verrait : au plus 2,2 s sans rien faire
     (3,4 s s'il mène contre quelqu'un qui attend : c'est à l'autre de venir) */
  const lead = fight.botHp > game.hp + 4 ? 1200 * reader.patient : 0;
  return game.t - (fight.bLastAct || 0) < 700 + (1500 + lead) * force;
};

/* fausse ouverture : les poings tombent comme s'il était vidé, alors que sa jauge de souffle est pleine
   (0 : en garde, 1 : bras ballants) */
SWB.duel.readerBluff = function (fight) {
  const reader = fight.reader;
  return !reader || reader.plan !== "bait" || game.bot.phase !== "idle" || fight.bGuard || fight.over
    ? 0
    : clamp((game.t - Math.max(reader.since, game.bot.start)) / 260, 0, 1);
};

/* --- défense -------------------------------------------------------------- */

/* moment et sens de l'esquive (ou parade), décidés à partir de ce qui a déjà été vu */
SWB.duel.readerDefend = function (fight, attack, impact) {
  const reader = fight.reader;
  if (!reader) return null;
  const force = SWB.duel.readerForce(fight, "defend");
  const guess = attack.guess;
  const known = guess.sure > 0.42 && guess.type === attack.type;
  const lure = 0.6 * guess.lure + 0.4 * reader.lureOf[attack.type];
  /* parade : plus tentante sur un coup déjà connu, moins s'il feinte souvent (parer une feinte paralyse) */
  const parry =
    fight.d.parryP *
    (READER_PARRY[reader.plan] || 1) *
    (1 - 0.35 * SWB.duel.botCareful(fight)) *
    (known ? 1 + 0.6 * force : 1) *
    /* il répond toujours juste après son esquive : la parade est déjà prête */
    (attack.reply ? 1 + 1.4 * reader.patient * SWB.duel.readerForce(fight, "plan") : 1) *
    clamp(1.25 - 1.7 * lure * SWB.duel.readerForce(fight, "lure"), 0.25, 1.1);
  const ready =
    ["idle", "recover"].includes(game.bot.phase) &&
    !fight.bGuard &&
    fight.botStance === "center" &&
    fight.bG > 0.2 &&
    game.t >= (fight.bGuardCd || 0) - 900;
  if (ready && !attack.adv && Math.random() < parry) {
    reader.tally.parry++;
    return { at: game.t, guess: attack.type, parry: true };
  }
  if (!force || Math.random() > 0.3 + 0.7 * force) return null;
  /* en danger, le doigt est déjà sur l'esquive : il se retient moins bien de bouger au premier geste */
  const jumpy = 1 - SWB.duel.botDanger(fight) * (0.65 - 0.35 * SWB.duel.botCool(fight));
  const calm = (reader.plan === "bait" ? 0.45 : reader.plan === "stall" ? 0.7 : 1) * jumpy;
  /* il feinte souvent ici : ne pas bouger au premier geste (mais l'esquive devient plus serrée) */
  if (!attack.adv && Math.random() < SWB.duel.readerForce(fight, "lure") * calm * clamp((lure - 0.05) * 2.9, 0, 0.92)) {
    reader.tally.hold++;
    return { at: attack.t0 + Math.max(364, impact - bellBetween(8, 58)), guess: attack.type, hold: true };
  }
  const sure = guess.sure > 0.42 && Math.random() < force * (0.45 + guess.sure * 0.6);
  const right = sure && guess.type === attack.type;
  if (sure) {
    reader.tally.sure++;
    reader.tally.right += +right;
  }
  /* mauvaise lecture : elle peut encore se corriger, sinon elle part du mauvais côté */
  const wrong = sure && !right && Math.random() > 0.45 + 0.45 * force;
  return {
    at: attack.t0 + Math.min(impact - bellBetween(28, 124), bellBetween(260, 364)),
    guess: wrong ? guess.type : attack.type,
    right: right,
    late: sure && !right,
  };
};

/* bonus ou malus d'esquive selon la lecture */
SWB.duel.readerDodge = function (fight, plan) {
  const force = SWB.duel.readerForce(fight, "defend");
  if (!plan || !force) return 0;
  const reader = fight.reader;
  return (
    (plan.hold ? -0.3 + 0.13 * force : 0.08 * force) +
    (plan.right ? 0.2 * force : 0) -
    (plan.late ? 0.1 : 0) +
    (["wait", "bait", "stall"].includes(reader.plan) ? 0.09 * force : 0)
  );
};

/* --- attaque --------------------------------------------------------------- */

/* coup que le joueur encaisse le plus : c'est celui qu'elle veut placer
   (avec `feared`, le meilleur à feinter : celui qu'il esquive toujours, et surtout celui dont il a déjà gobé la feinte) */
SWB.duel.readerTarget = function (fight, avoid, feared) {
  const touch = SWB.duel.botTouch(fight);
  const sharp = 2 + 4.5 * SWB.duel.readerForce(fight, "attack");
  let total = 0;
  const list = ATTACK_TYPES.map((attackType) => {
    const weak = feared ? 0.4 * (1 - touch[attackType]) + fight.reader.bites[attackType] : touch[attackType];
    const weight =
      Math.exp(sharp * weak) *
      (attackType === avoid ? 0.45 : 1) *
      (feared ? 1 : SWB.duel.botReadsBars(fight, attackType));
    total += weight;
    return [attackType, weight];
  });
  let roll = Math.random() * total;
  for (const [attackType, weight] of list) {
    roll -= weight;
    if (roll <= 0) return attackType;
  }
  return list[0][0];
};

/* choisit l'arme : coup franc, feinte, feinte avancée ou série */
SWB.duel.readerAttack = function (fight) {
  const reader = fight.reader;
  const force = SWB.duel.readerForce(fight, "attack");
  const breath = fight.bAtk.v;
  const counter = !!(fight.counterHit || fight.preshot);
  const mode = counter ? "counter" : "cold";
  const odds = reader.odds[mode];
  const style = READER_STYLE[reader.plan] || READER_STYLE.cut;
  const stunned = game.player.stunUntil - game.t;
  let target = SWB.duel.readerTarget(fight, fight.mind46.previous);
  let kind = "direct";
  if (stunned > 390) {
    /* il ne peut plus bouger : le plus gros coup qui a le temps d'arriver, puis la suite si elle passe d'habitude */
    kind = breath >= 3.5 && Math.random() >= SWB.duel.readerStops(fight) ? "chain" : "direct";
    target = stunned > 520 && breath >= 4 ? "upper" : stunned > 450 ? (Math.random() < 0.5 ? "hookR" : "hookL") : "jab";
  } else if (fight.preshot) {
    /* couper son élan : le coup le plus rapide */
    target = Math.random() < 0.72 ? "jab" : target;
  } else {
    /* juste après une esquive, c'est ce qui a déjà touché qui décide, plus que l'idée du moment :
       un vrai contre passe souvent, une feinte seulement si ce joueur les gobe */
    const lean = counter ? 0.4 : 1;
    const wish = {
      direct: odds.direct + style.direct * lean,
      feint: breath >= 2.5 ? odds.feint * 1.25 + 0.07 + style.feint * lean : -1,
      change: breath >= 3.5 && game.t >= (fight.bAdvNext || 0) ? odds.change * 1.12 + 0.05 + style.change : -1,
      chain: breath >= 4 ? reader.suite * 1.1 - 0.02 + style.chain - 0.25 * SWB.duel.botCareful(fight) : -1,
    };
    /* varier son jeu : une arme délaissée redevient tentante, une arme répétée lasse */
    for (const key in wish) wish[key] += 0.035 * Math.min(6, reader.idle[key]);
    for (const key in fight.d.arms) wish[key] += fight.d.arms[key];
    if (reader.last && reader.run >= 2) {
      wish[reader.last] -= 0.3;
    }
    /* contre quelqu'un qui repart dès qu'il a esquivé, le deuxième coup l'attend */
    if (reader.seen.dodged && median(reader.seen.dodged.waits) < 380 && reader.seen.dodged.waits.length >= 2) {
      wish.chain += 0.12 * force;
    }
    if (SWB.duel.botSeesGuard(fight)) {
      wish.feint += 0.15;
      target = "upper";
    }
    const sharp = 3 + 2.6 * force;
    let total = 0;
    const list = Object.keys(wish)
      .filter((key) => wish[key] > -0.9)
      .map((key) => {
        const weight = Math.exp(sharp * wish[key]);
        total += weight;
        return [key, weight];
      });
    let roll = Math.random() * total;
    for (const [key, weight] of list) {
      roll -= weight;
      if (roll <= 0) {
        kind = key;
        break;
      }
    }
  }
  if (kind === "feint") {
    target = SWB.duel.readerTarget(fight, "", true);
  }
  for (const key in reader.idle) reader.idle[key] = key === kind ? 0 : reader.idle[key] + 1;
  reader.run = kind === reader.last ? reader.run + 1 : 1;
  reader.last = kind;
  reader.mode = mode;
  reader.shot = kind;
  fight.mind46.turn++;
  fight.mind46.wasFake = kind === "feint";
  /* feinte avancée : montrer l'autre coup, puis placer celui qu'il encaisse */
  const first = kind === "change" ? COUNTER_OF[target] : target;
  const list = [first];
  if (kind === "chain") {
    /* le troisième coup, s'il est esquivé, le laisse figé à tous les coups : seulement si ses suites passent */
    const trust = 1 - force * (1 - clamp(2.5 * reader.suite, 0, 1));
    const size = breath >= 6 && Math.random() < (0.3 + 0.35 * force) * trust ? 3 : 2;
    for (let i = 1; i < size; i++) list.push(SWB.duel.readerTarget(fight, list[i - 1]));
    for (let i = 1; i < size; i++) {
      if (list[i] === list[i - 1]) {
        list[i] = list[i] === "jab" ? "hookL" : "jab";
      }
    }
    let cost = 0;
    for (const [i, attackType] of list.entries()) {
      cost += SWB.combat.strikeCost(attackType) + (i === 2 ? 0.5 : 0);
      if (i && cost > breath) {
        list.length = i;
        break;
      }
    }
  }
  fight.mind46.previous = target;
  fight.mind46.lastBurst = list.length > 1;
  return { attacks: list, feint: kind === "feint", change: kind === "change" };
};

/* envie d'arrêter une série là (0 à 1) : la suite de ses séries passe-t-elle, ou le laisse-t-elle figé ? */
SWB.duel.readerStops = function (fight) {
  const force = SWB.duel.readerForce(fight, "attack");
  return force ? force * clamp(0.5 - 1.5 * fight.reader.suite, 0, 0.95) : 0;
};

/* résultat d'une arme : l'IA retient ce qui passe, et ce qui lui coûte cher (`frozen` : figé, il offre un coup gratuit) */
SWB.duel.readerLearns = function (fight, won, frozen) {
  const reader = fight.reader;
  if (!reader || !reader.shot) return;
  const bot = game.bot;
  /* le premier coup d'une série est un coup comme un autre : c'est la suite qui juge la série */
  const kind = bot.adv ? "change" : bot.feint ? "feint" : bot.chainPos > 0 ? "chain" : "direct";
  const odds = reader.odds[reader.mode];
  const worth = won ? 1 : frozen ? -0.7 : 0;
  if (kind === "chain") {
    reader.suite = lerp(reader.suite, worth, BOT_HUMAN.learn);
  } else {
    odds[kind] = lerp(odds[kind], worth, 0.24);
  }
  if (kind === "feint") {
    reader.bites[bot.att] = lerp(reader.bites[bot.att], +won, BOT_HUMAN.learn);
  }
};

/* rythme entre deux attaques, selon la réponse en cours */
SWB.duel.readerPace = function (fight) {
  const force = SWB.duel.readerForce(fight, "plan");
  if (!force || !fight.reader.plan) return 1;
  const pace = READER_STYLE[fight.reader.plan].pace;
  return 1 + (pace - 1) * force;
};

/* ne pas lancer un coup qui arriverait après le sien */
SWB.duel.readerYields = function (fight) {
  return SWB.duel.botBusy(fight) && Math.random() < SWB.duel.readerForce(fight, "defend") * 0.9;
};

/* envie de couper l'élan du joueur juste avant qu'il parte */
SWB.duel.readerCut = function (fight) {
  const force = SWB.duel.readerForce(fight, "time");
  if (!force) return 1;
  const plan = fight.reader.plan;
  if (plan === "stall") return 0;
  const sure = SWB.duel.readerNext(fight) ? 1.35 : 0.7;
  return 1 + force * (sure * (plan === "cut" ? 1.6 : plan === "bait" || plan === "wait" ? 0.35 : 1) - 1);
};

/* petit mot quand elle avait vraiment deviné le coup, ou quand le joueur est tombé dans la fausse ouverture */
SWB.duel.readerTells = function (fight, right) {
  const reader = fight.reader;
  const trap = SWB.duel.readerBluff(fight) > 0.5;
  if (trap) {
    reader.tally.baitHit++;
  }
  if (!trap && !right) return;
  if (game.t < (reader.toldAt || 0)) return;
  reader.toldAt = game.t + 2600;
  const foePosition = SWB.duel.foePosition();
  SWB.ui.fx(trap ? "PIÈGE !" : "LU !", foePosition.x, foePosition.y - 34, trap ? COLORS.gold : "#2de1ff", 22, 700);
};
