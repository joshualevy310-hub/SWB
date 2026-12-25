/* Noms des coups, adaptation des bots, juges */

const ATTACK_TYPES = ["jab", "hookL", "hookR", "upper"];
const ATTACK_NAMES = { jab: "le direct", hookL: "le crochet gauche", hookR: "le crochet droit", upper: "l'uppercut" };

const ADAPTATION = {
  dStep: 0.04,
  dCap: 0.3,
  repSlow: 1.25,
  repDmg: 0.65,
  fStep: 0.03,
  fFloor: 0.7,
  danceMin: 900,
  danceWin: 2000,
  danceMul: 1.3,
  danceHurt: 1.5,
  justWin: 1500,
  justWind: 0.55,
};

const STANCES = { Gp: ["Gaucher", "Crochet gauche +1"], Dp: ["Droitier", "Crochet droit +1"] };
const ATTACK_SEQUENCE = ["jab", "hookL", "hookR", "upper"];

const JUDGES = [
  { n: "Juge 1", s: "La bagarre", c: "#ff7a5f" },
  { n: "Juge 2", s: "L’esquive", c: "#7fd6ff" },
  { n: "Juge 3", s: "La tactique", c: "#ffd23f" },
];

const resultScreen = { st: null, win: false, t0: 0, raf: 0 };
