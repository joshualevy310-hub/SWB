/* Récompense de chaque trophée */

const TROPHY_REMAP = {
  premier: 1,
  serie10: 1,
  piege: 1,
  rue1: 1,
  flow1: 1,
  shop1: 1,
  online1: 1,
  win1: 1,
  clean: 1,
  shop5: 1,
  feintes5: 1,
  "rk-bronze": 1,
  boss1: 1,
  serie25: 2,
  parfait10: 2,
  u30: 2,
  rue3: 2,
  rue5: 2,
  contre10: 2,
  ko50: 2,
  rankOr: 2,
  login7: 2,
  shop15: 2,
  legend1: 2,
  style: 2,
  riche: 2,
  "l-dodge1": 2,
  "l-perf1": 2,
  "l-ctr1": 2,
  "l-feint1": 2,
  "l-hit1": 2,
  "l-flow1": 2,
  "l-win1": 2,
  "rk-argent": 2,
  "rk-or": 2,
  just10: 2,
  rue15: 4,
  serie100: 4,
  u75: 4,
  "exo-ult": 4,
  "exo-hero2": 4,
  "exo-rx-g": 4,
  "exo-rx-a": 4,
  "exo-arena": 4,
  "rk-legendaire": 4,
  "rk-champion": 4,
  "l-dodge4": 4,
  "l-ko3": 4,
  "l-hit2": 4,
  "exo-clone": 4,
  "exo-meteor": 4,
  "exo-storm": 4,
  "b-rage": 4,
  "exo-hero": 4,
  provoc: 5,
  "exo-urb": 5,
  "exo-hero3": 5,
  "rk-royale": 5,
  "demon-all": 5,
  premUI: 5,
  u120: 5,
  "exo-rx-o": 5,
  rue20: 5,
};

for (const trophy of TROPHIES) {
  trophy.r = trophy.id === "demon-all" ? 4500 : 10 * (TROPHY_REMAP[trophy.id] || 3);
  if (trophy.id === "rankOr") {
    trophy.desc = "Remporter 5 victoires classées à 1 300 Elo ou plus";
  }
  if (trophy.id === "rankDiam") {
    trophy.desc = "Remporter 15 victoires classées à 1 700 Elo ou plus";
  }
  if (trophy.id === "shop1") {
    trophy.desc = "Obtenir un premier cosmétique hors équipement de base";
  }
  if (trophy.id === "shop5") {
    trophy.desc = "Obtenir 5 cosmétiques hors équipement de base";
  }
}
