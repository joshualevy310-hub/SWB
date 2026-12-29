/* ÉQUILIBRAGE des coffres : durées, chances et contenu */

const MYTHIC_ODDS = 0.002;

const CHEST_TIER_ODDS = [
  [1, 0.85],
  [2, 0.125],
  [3, 0.022],
  [4, 0.003],
];

let tapTracker = null;
byId("connectButton").onclick = () => byId("accBtn").click();

/* nom, chance par victoire (%), durée d'ouverture (comptée double : 80 = 40 min en jeu), couleur */
const CHESTS = {
  rang: ["rang", "Coffre de rang", 71.95, 80, "#7fb4ff"],
  or: ["or", "Coffre d’or", 12, 40, "#ffd23f"],
  perdu: ["perdu", "Coffret perdu", 6, 230, "#8fbf6a"],
  gros: ["gros", "Gros coffre", 4, 300, "#ff9a4d"],
  luxe: ["luxe", "Coffre de luxe", 2.5, 600, "#c06bff"],
  intelligent: ["intelligent", "Coffre intelligent", 3, 300, "#3fe0c5"],
  interdit: ["interdit", "Coffre interdit", 0.35, 900, "#9b5cff"],
  legendaire: ["legendaire", "Coffre légendaire", 0.15, 900, "#ffb52e"],
  obsidienne: ["obsidienne", "Coffre d’obsidienne", 0.05, 1800, "#5a1fd1"],
  sang: ["sang", "Coffre de la Sangsue", 0, 40, "#e0303a"],
  hemo: ["hemo", "Coffre hémorragique", 0, 600, "#c4001f"],
  classique: ["classique", "Coffre classique", 0, 80, "#5fa8ff"],
  urbain: ["urbain", "Coffre urbain", 0, 80, "#17c9b2"],
  ultime: ["ultime", "Coffre ultime", 0, 80, "#a35cff"],
  /* une récompense, jamais un coffre de victoire : un épique que le joueur n'a pas */
  epique: ["epique", "Coffre épique", 0, 600, "#b46bff"],
};

/* Coffres de mode : un seul par partie, au meilleur palier atteint. `goals` : où commence chaque palier. */
const MODE_CHESTS = {
  classic: { t: "classique", goals: [5, 10, 15], reached: () => game.round || 0, goal: "Atteins le round " },
  urban: { t: "urbain", goals: [5, 10, 15], reached: () => game.wave || 0, goal: "Atteins la vague " },
  ultimate: { t: "ultime", goals: [25, 50, 75], reached: () => game.streak || 0, goal: "Atteins une série de " },
};
const MODE_CHEST_STEPS = ["I", "II", "III"];
const MODE_CHEST_ODDS = [
  [92, 7.5, 0.5, 0],
  [72, 23, 4.5, 0.5],
  [45, 40, 13, 2],
];
/* durée d'ouverture, comptée comme CHESTS : 80 = 40 min en jeu */
const MODE_CHEST_MINUTES = [80, 180, 300];
/* chaque coffre de mode a ses rayons : on sait ce qu'on vient chercher */
const MODE_CHEST_THEMES = {
  classique: ["gloves", "shorts"],
  urbain: ["outfit", "hair", "head", "mask", "face", "extra"],
  ultime: ["aura", "aemit", "emote", "entree", "hcolor"],
};

const CHEST_ORDER = ["obsidienne", "legendaire", "interdit", "intelligent", "luxe", "gros", "perdu", "or", "rang"];

const RANK_CHEST_ODDS = [
  [98, 2, 0, 0],
  [97, 2.8, 0.2, 0],
  [96, 3.6, 0.4, 0],
  [95, 4.4, 0.6, 0],
  [93, 6, 0.9, 0.1],
  [91, 7.6, 1.2, 0.2],
  [88, 10, 1.7, 0.3],
  [85, 12.2, 2.4, 0.4],
  [81, 15.2, 3.2, 0.6],
];

const CHEST_ODDS = {
  perdu: [55, 42, 3, 0],
  luxe: [0, 74, 24, 2],
  interdit: [0, 0, 0, 100],
  gros: [88, 11, 1, 0],
  intelligent: [58, 34, 7, 1],
  legendaire: [0, 0, 0, 100],
  epique: [0, 0, 100, 0],
  obsidienne: [0, 0, 0, 0],
};

const HEMO_ODDS = {
  sang: MYTHIC_ODDS,
  hemo: 0.01,
  classique: MYTHIC_ODDS,
  urbain: MYTHIC_ODDS,
  ultime: MYTHIC_ODDS,
  rang: MYTHIC_ODDS,
  perdu: MYTHIC_ODDS,
  luxe: MYTHIC_ODDS,
  interdit: 0.01,
  or: 0,
  gros: MYTHIC_ODDS,
  intelligent: MYTHIC_ODDS,
  legendaire: 0.02,
  epique: 0,
  obsidienne: 0,
};

const HEMO_ODDS_BASE = {
  sang: 0.003,
  hemo: 0.03,
  classique: 0.003,
  urbain: 0.003,
  ultime: 0.003,
  rang: 0.0015,
  perdu: 0.003,
  gros: 0.004,
  luxe: 0.006,
  intelligent: 0.005,
  interdit: 0.03,
  legendaire: 0.04,
  epique: 0,
  or: 0,
  obsidienne: 0,
};

const CHEST_ITEM_COUNT = {
  rang: [1, 1],
  perdu: [1, 1],
  gros: [3, 3],
  luxe: [1, 1],
  intelligent: [1, 1],
  interdit: [1, 1],
  legendaire: [1, 1],
  obsidienne: [1, 1],
  classique: [1, 1],
  urbain: [1, 1],
  ultime: [1, 1],
  epique: [1, 1],
};
const SPECIAL_CHESTS = { intelligent: 1, interdit: 1, legendaire: 1, obsidienne: 1, epique: 1 };
const SANGSUE_CHEST = { durMax: 600 };
const HAMMER_SET_WEIGHT = 3;
const HEMO_PITY = 8;

const CHEST_ODDS_PLUS = {
  perdu: [60, 38, 2, 0],
  luxe: [0, 80, 19, 1],
  interdit: [0, 0, 0, 100],
  gros: [90, 9.5, 0.5, 0],
  intelligent: [62, 31.5, 6, 0.5],
  legendaire: [0, 0, 0, 100],
  epique: [0, 0, 100, 0],
  obsidienne: [0, 0, 0, 0],
};

const pendingChests = [];

const RANK_CHEST_STYLES = {
  Rookie: { body: ["#a87a4a", "#6e4a26"], band: "#c9a46a", acc: "rope" },
  Bronze: { body: ["#6e3f1f", "#3e2010"], band: "#c8814a", acc: "rivets" },
  Argent: { body: ["#8a96a8", "#4c5666"], band: "#e3e9f2", acc: "brushed", metal: true },
  Or: { body: ["#2a2f52", "#151832"], band: "#f2c14e", acc: "shine", aura: "rgba(255,210,80," },
  Platine: { body: ["#cfe9e6", "#7fa9a6"], band: "#5fd3c4", acc: "sheen", metal: true, aura: "rgba(95,211,196," },
  Diamant: { body: ["#9fd0ff", "#3a6fc4"], band: "#e6f4ff", acc: "facets", aura: "rgba(127,180,255," },
  Champion: { body: ["#c8322b", "#6e1410"], band: "#f2c14e", acc: "belt", aura: "rgba(255,106,95," },
  Légendaire: { body: ["#4a1f7a", "#22093f"], band: "#f2c14e", acc: "stars", aura: "rgba(199,125,255," },
  Royale: { body: ["#7a0f2a", "#3a0512"], band: "#ffd34d", acc: "crown", aura: "rgba(255,211,77," },
};

const CHEST_STYLES = {
  or: ["#ffce48", "#9a370a", "#ffbd32", "#fff5a8", "#ff932f"],
  luxe: ["#6d338b", "#220e48", "#edaf59", "#ffe1b3", "#fa68c1"],
  perdu: ["#477064", "#11252b", "#ac7751", "#ffdc99", "#89ffb7"],
  intelligent: ["#17576c", "#03132d", "#51b6ca", "#cbffff", "#36ffe5"],
  interdit: ["#4b435e", "#100e22", "#878398", "#eeecff", "#ff592d"],
  legendaire: ["#245596", "#0e193e", "#e8a237", "#fff6a2", "#43ceff"],
  sang: ["#64223c", "#1c081e", "#af8d83", "#fff1d2", "#ff3553"],
  hemo: ["#740d2b", "#180418", "#d93344", "#ffd49d", "#ff1e46"],
  obsidienne: ["#43257e", "#0b0625", "#9260ed", "#f6dfff", "#bd6aff"],
  classique: ["#e9eef6", "#9aa9c0", "#d7263d", "#ffffff", "#5fa8ff"],
  urbain: ["#2f8f86", "#0f3a3a", "#f3b63f", "#e8fff9", "#17c9b2"],
  ultime: ["#2a1748", "#0d0720", "#b98cff", "#fff6c9", "#a35cff"],
  epique: ["#23252d", "#0c0d12", "#b46bff", "#f0dcff", "#ff4fc3"],
};

const CHEST_LID_TIMES = {
  rang: 750,
  or: 800,
  perdu: 900,
  gros: 1000,
  luxe: 950,
  intelligent: 1150,
  interdit: 1350,
  legendaire: 1500,
  obsidienne: 1550,
  hemo: 1450,
  sang: 1150,
  classique: 950,
  urbain: 1000,
  ultime: 850,
  epique: 1100,
};

const CHEST_TAGLINES = {
  rang: "Coffre de rang",
  or: "Une pluie d’or",
  perdu: "Oublié depuis longtemps…",
  gros: "3 cosmétiques",
  luxe: "Rare, épique ou légendaire",
  intelligent: "Analyse de ta collection…",
  interdit: "Brise les chaînes",
  legendaire: "Légendaire ou compensation",
  obsidienne: "Le cœur du cristal",
  hemo: "Pulsation écarlate",
  sang: "Les ailes de la nuit",
  classique: "Gants ou short",
  urbain: "Le style de la rue",
  ultime: "À pleine vitesse",
  epique: "Un épique que tu n’as pas",
};
