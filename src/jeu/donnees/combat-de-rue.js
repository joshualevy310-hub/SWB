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

const ENEMY_TYPES = {
  voyou: {
    name: "Voyou",
    hp: 2,
    wind: 950,
    idle: 1500,
    dmg: 15,
    feint: 0,
    sc: 1,
    hat: "cap",
    col: "#e07a2e",
    shirt: "#4a5568",
  },
  bagarreur: {
    name: "Bagarreur",
    hp: 3,
    wind: 780,
    idle: 1250,
    dmg: 18,
    feint: 0.08,
    sc: 1.05,
    hat: "bandana",
    col: "#d6322a",
    shirt: "#2d3748",
  },
  rapide: {
    name: "Rapide",
    hp: 2,
    wind: 540,
    idle: 1000,
    dmg: 14,
    feint: 0.3,
    sc: 0.94,
    hat: "hood",
    col: "#7b4ae0",
    shirt: "#7b4ae0",
  },
  costaud: {
    name: "Costaud",
    hp: 4,
    wind: 1080,
    idle: 1600,
    dmg: 28,
    feint: 0,
    sc: 1.25,
    hat: "none",
    col: "#3d4452",
    shirt: "#1f6f5c",
  },
};

const WAVES = [
  ["voyou", "voyou"],
  ["voyou", "bagarreur"],
  ["voyou", "bagarreur", "rapide"],
  ["bagarreur", "costaud", "rapide"],
  ["voyou", "bagarreur", "rapide", "costaud"],
];

const WAVE_POSITIONS = { 1: [0.5], 2: [0.3, 0.7], 3: [0.2, 0.5, 0.8], 4: [0.13, 0.38, 0.62, 0.87] };
for (let i = 5; i <= 7; i++) WAVE_POSITIONS[i] = Array.from({ length: i }, (e, t) => 0.08 + (t * 0.84) / (i - 1));
const FREE_SPEEDS = { lent: 1.25, normal: 1, rapide: 0.75, fou: 0.55 };
const COMBO_CHANCE = { voyou: 0.1, bagarreur: 0.3, rapide: 0.42, costaud: 0.15 };
