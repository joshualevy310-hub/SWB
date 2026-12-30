/* ÉQUILIBRAGE du solo : coups, ennemis, vagues, fenêtres d'esquive */

const ATTACKS = {
  jab: { name: "DIRECT", dodge: "down", hint: "↓  BAISSE-TOI", dmg: 18, side: 1 },
  hookL: { name: "CROCHET GAUCHE", dodge: "right", hint: "PENCHE À DROITE  →", dmg: 20, side: -1 },
  hookR: { name: "CROCHET DROIT", dodge: "left", hint: "←  PENCHE À GAUCHE", dmg: 20, side: 1 },
  upper: { name: "UPPERCUT", dodge: "back", hint: "↑  RECULE", dmg: 25, side: -1 },
};

const MAX_SPEED_STREAK = 58;
const MAX_SPEEDUP = 2.2;
const SPEEDUP_EXPONENT = Math.log(1 / MAX_SPEEDUP) / Math.log(0.972);
const JUST_WINDOW = 90;
const PERFECT_MARGIN = 70;
const EARLY_LEAD = 700;
const FLOW = { need: 3, window: 1300, dur: 4500, scale: 0.6 };
const FLOW_DODGE = { need: 5, window: 3200 };
const DUEL_WINDOWS = { just: 40, perf: 110, early: 0.9, earlyMin: 520 };

/* Les types de l'Urbain (leurs dessins : rendu/gens-de-la-rue.js). Seul l'Impulsif enchaîne, seul l'Indécis feinte.
   combo, feint : chance à chaque attaque ; snap : durée de l'accélération finale du Profiteur, toujours la même.
   Les quatre premiers gardent leur ancien identifiant : il est écrit dans les sauvegardes (mode libre). */
const ENEMY_TYPES = {
  voyou: { name: "Malfrat", hp: 2, wind: 950, idle: 1500, dmg: 15, feint: 0, combo: 0, sc: 1 },
  bagarreur: { name: "Bandit", hp: 3, wind: 780, idle: 1250, dmg: 18, feint: 0, combo: 0, sc: 1.05 },
  rapide: { name: "Voleur", hp: 2, wind: 540, idle: 1000, dmg: 14, feint: 0, combo: 0, sc: 0.94 },
  costaud: { name: "Brute", hp: 4, wind: 1080, idle: 1600, dmg: 28, feint: 0, combo: 0, sc: 1.25 },
  impulsif: { name: "Impulsif", hp: 3, wind: 720, idle: 1300, dmg: 16, feint: 0, combo: 0.75, sc: 1.02 },
  peureux: { name: "Peureux", hp: 2, wind: 820, idle: 1500, dmg: 12, feint: 0, combo: 0, sc: 0.95, coward: true },
  indecis: { name: "Indécis", hp: 2, wind: 760, idle: 1100, dmg: 16, feint: 0.55, combo: 0, sc: 1 },
  profiteur: { name: "Profiteur", hp: 3, wind: 860, idle: 1300, dmg: 20, feint: 0, combo: 0, sc: 1.03, snap: 300 },
};

/* les types spéciaux arrivent un par un, de la vague 6 à la vague 9 */
const SPECIAL_TYPES = {
  impulsif: { title: "L’IMPULSIF", tip: "Il enchaîne les coups" },
  peureux: { title: "LE PEUREUX", tip: "Il se cache derrière les autres" },
  indecis: { title: "L’INDÉCIS", tip: "Il fait semblant de frapper" },
  profiteur: { title: "LE PROFITEUR", tip: "Il attend ton esquive pour frapper" },
};

const WAVES = [
  ["voyou", "voyou"],
  ["voyou", "bagarreur"],
  ["voyou", "bagarreur", "rapide"],
  ["bagarreur", "costaud", "rapide"],
  ["voyou", "bagarreur", "rapide", "costaud"],
  ["voyou", "impulsif", "bagarreur", "rapide"],
  ["rapide", "bagarreur", "costaud", "peureux"],
  ["bagarreur", "indecis", "rapide", "costaud"],
  ["rapide", "costaud", "profiteur", "bagarreur"],
];

/* ensuite, les vagues se tirent au sort : deux types spéciaux, puis trois à partir de la vague 15 */
const REGULAR_CROWD = ["bagarreur", "rapide", "costaud", "bagarreur", "rapide"];
const specialsInWave = (wave) => (wave >= 15 ? 3 : 2);

const WAVE_POSITIONS = { 1: [0.5], 2: [0.3, 0.7], 3: [0.2, 0.5, 0.8], 4: [0.13, 0.38, 0.62, 0.87] };
for (let i = 5; i <= 7; i++) WAVE_POSITIONS[i] = Array.from({ length: i }, (e, t) => 0.08 + (t * 0.84) / (i - 1));

/* plusieurs K.O. dans la même fraction de seconde : au-delà de quatre, on écrit le nombre */
const MULTI_KO = { 2: "DOUBLE K.O. !", 3: "TRIPLE K.O. !", 4: "QUADRUPLE K.O. !" };

const FREE_SPEEDS = { lent: 1.25, normal: 1, rapide: 0.75, fou: 0.55 };
