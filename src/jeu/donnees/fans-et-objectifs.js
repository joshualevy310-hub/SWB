/* Objectifs du jour, paliers de fans, statues */

const DAILY_GOALS = [
  { id: "flow1", txt: "Entrer 2 fois en état de flow", key: "flow", goal: 2, r: 10 },
  { id: "flow3", txt: "Entrer 5 fois en flow", key: "flow", goal: 5, r: 20 },
  { id: "dodge30", txt: "Réussir 60 esquives", key: "dodges", goal: 60, r: 10 },
  { id: "dodge80", txt: "Réussir 150 esquives", key: "dodges", goal: 150, r: 20 },
  { id: "just5", txt: "8 esquives de justesse", key: "just", goal: 8, r: 15 },
  { id: "perf15", txt: "25 esquives parfaites", key: "perfect", goal: 25, r: 15 },
  { id: "cnt10", txt: "20 contre-attaques en Urbain", key: "counters", goal: 20, r: 15 },
  { id: "feint3", txt: "Lire 6 feintes", key: "feints", goal: 6, r: 10 },
  { id: "ko8", txt: "Mettre 15 adversaires K.O.", key: "kos", goal: 15, r: 15 },
  { id: "wave3", txt: "Atteindre la vague 5 en Urbain", key: "wave", goal: 5, r: 15, max: true },
  { id: "wave6", txt: "Atteindre la vague 8 en Urbain", key: "wave", goal: 8, r: 25, max: true },
  { id: "boss1d", txt: "Battre le boss de la semaine", key: "bosswin", goal: 1, r: 20 },
  { id: "round4", txt: "Atteindre le round 4 en Classique", key: "round", goal: 4, r: 15, max: true, off: true },
  { id: "ult25", txt: "Série de 40 en Ultime", key: "ustreak", goal: 40, r: 20, max: true },
  { id: "vs1", txt: "Gagner 2 combats 1v1", key: "vswin", goal: 2, r: 15 },
  { id: "hits10", txt: "Toucher 10 fois en combat 1v1", key: "vshits", goal: 10, r: 10, off: true },
];

const DAILY_GOAL_BY_ID = Object.fromEntries(DAILY_GOALS.map((dailyGoal) => [dailyGoal.id, dailyGoal]));
const FANS_DURING_FIGHT = new Set(["game"]);

const FAN_TITLES = [
  [0, "Inconnu"],
  [5, "Espoir du quartier"],
  [10, "Star locale"],
  [20, "Idole nationale"],
  [30, "Icône mondiale"],
  [40, "Légende vivante"],
  [50, "Mythe"],
];

const FAN_SOURCES = {
  statue: ["\uE11E", "Bouche à oreille"],
  camp: ["\uE10F", "Campagne"],
  game: ["\uE10A", "Combat"],
  trophy: ["\uE107", "Trophée"],
  week: ["\uE10B", "Défi de la semaine"],
  daily: ["\uE124", "Défi du jour"],
  emote: ["\uE11F", "Emote en combat"],
  entree: ["\uE124", "Entrée"],
  buy: ["\uE119", "Achat"],
  chest: ["\uE104", "Coffre"],
  set: ["\uE118", "Ensemble"],
  arena: ["\uE11E", "Arène"],
  pass: ["\uE119", "Pass+"],
  login: ["\uE124", "Connexion"],
  coins: ["\uE113", "Pièces gagnées"],
  steal: ["\uE102", "Vol de fans"],
  stolen: ["\uE11B", "Fans volés"],
  loss: ["\uE123", "Défaite"],
  doubt: ["\uE123", "Victoire serrée"],
  idle: ["\uE122", "Absence"],
};

const FAN_MILESTONES = {
  25: ["en-hero", "Entrée Super-héros + Départ"],
  35: ["o-hero", "Tenue de Légende"],
  50: ["cape-legende", "Cape de Légende"],
};

const STATUE_MATERIALS = [
  ["Pierre", 0, ["#b9bec6", "#5c626b"]],
  ["Bronze", 75, ["#f0b070", "#6e3f14"]],
  ["Argent", 200, ["#ffffff", "#8792a0"]],
  ["Or", 500, ["#fff1a8", "#b07812"]],
  ["Marbre", 1100, ["#ffffff", "#cfc6b2"]],
  ["Cristal", 2250, ["#e8fbff", "#4fb0e8"]],
  ["Diamant", 2250, ["#ffffff", "#8fe6ff"]],
  ["Arc-en-ciel", 4500, null],
];

const STATUE_BASES = [
  ["Bloc", 0],
  ["Gravé", 50],
  ["Colonnes", 150],
  ["Marches", 400],
  ["Fontaine", 500],
  ["Temple", 1250],
];

const STATUE_LIGHTS = [
  ["Aucune", 0],
  ["Projecteur", 40],
  ["Halo", 125],
  ["Rayons", 350],
  ["Feux d’artifice", 450],
  ["Aurore", 1125],
];

const HYPE_MINIMUM = 100;
let publishTimer = 0;
