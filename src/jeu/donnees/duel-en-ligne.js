/* Règles et cadences du duel contre un vrai joueur */

const ONLINE_DUEL = {
  windLive: 300,
  wind: 460,
  strike: 170,
  follow: 200,
  recover: 200,
  session: 30000,
  gap: 3000,
  count: 3000,
  n: 4,
  hitPts: 2,
  trapPts: 1,
  dodgePts: 1,
};
const ATTACK_BY_DIRECTION = { left: "hookL", down: "jab", back: "upper", right: "hookR" };
const ATTACK_PAD_LABELS = {
  left: ["Crochet", "G"],
  down: ["Direct", "↓"],
  back: ["Uppercut", "↑"],
  right: ["Crochet", "D"],
};
const ENERGY = { atk: { max: 4, regen: 550, full: 0 }, def: { max: 5, regen: 600, full: 0 }, idle: 450 };
let TICK_MS = 16;
