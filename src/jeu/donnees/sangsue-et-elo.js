/* Règles du mode Sangsue, Elo des bots, durées d'exposition */

const SANGSUE_HP = { hp0: 50, hpStep: 20, hpMax: 320, heal: 0.2 };

const SANGSUE_NAMES = [
  "Le Novice",
  "Le Gamin du coin",
  "Le Videur",
  "Le Docker",
  "La Brute",
  "Le Tatoué",
  "Le Rital",
  "Le Gaucher",
  "Le Boucher",
  "Le Requin",
  "Le Spectre",
  "Le Prince",
  "Le Vétéran",
  "La Machine",
  "Le Roi de la nuit",
];

const SANGSUE_RULES = { run: 60, cont: 50, contHp: 50 };
const sangsueChestSprite = { lv: -1, cv: null };
const BOT_ELO = { facile: 750, normal: 1000, difficile: 1300, expert: 1650, legende: 2050, clone: 1100 };
const BOT_ENTRANCES = [
  "en-gants",
  "en-echauffe",
  "en-cote",
  "en-ciel",
  "en-salto",
  "en-teleport",
  "en-aura",
  "en-salut",
  "en-hero",
  "en-obs-royal",
];
const strikeInk = [];
const BOT_OPENING_MS = 650;
const TRAP_STUN_MS = 650;
const FEINT_TRAP_POINT = 0.5;
const FEINT_TRAP_LATE_MS = 110;
