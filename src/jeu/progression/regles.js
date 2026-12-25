/* Conditions des succès */

SWB.stats.requiredMatches = function (e) {
  return (
    {
      serie10: 3,
      serie25: 5,
      serie50: 8,
      serie100: 10,
      parfait10: 4,
      feintes5: 3,
      clean: 3,
      round5: 4,
      round10: 5,
      u30: 4,
      umax: 5,
      u75: 5,
      u120: 4,
      rue3: 3,
      rue5: 4,
      rue8: 5,
      rue10: 5,
      rue15: 3,
      serie30u: 3,
      just25: 4,
      flow5: 4,
      contre10: 4,
      just10: 3,
      vsleg: 3,
    }[e] || 1
  );
};

SWB.stats.verifyAchievement = function (e) {
  const requiredMatches = SWB.stats.requiredMatches(e);
  if (requiredMatches === 1) return true;
  if (
    !game.runId ||
    game.aca ||
    game.tuto ||
    game.free ||
    game.modRun ||
    (game.proofRun49 !== game.runId && ((game.proofRun49 = game.runId), (game.proofs49 = {})), game.proofs49[e])
  )
    return false;
  game.proofs49[e] = true;
  const s = save.proofs49 || (save.proofs49 = {});
  s[e] = (s[e] || 0) + 1;
  return s[e] >= requiredMatches;
};

SWB.stats.lessonRule = function (entry) {
  return {
    esquives: ["hurt", 0],
    timing: ["normal", 3],
    endurance: ["banned", 0],
    lire: ["hurt", 2],
    parade: ["hurt", 3],
    gardebot: ["hit", 2],
    interruption: ["hurt", 1],
    "a-danse": ["plain", 1],
    "a-punir": ["plain", 1],
    "a-paradev": ["hurt", 2],
    "a-esqadv": ["hurt", 2],
    "a-morsure": ["hurt", 2],
    "a-interr": ["hurt", 2],
    "a-combo": ["hurt", 2],
  }[entry.id];
};

SWB.stats.limitProgress = function (academyLesson, t) {
  const lessonRule = SWB.stats.lessonRule(academyLesson);
  if (!lessonRule) return "";
  const n = {
    hurt: "Coups reçus",
    normal: "Esquives normales",
    banned: "Feintes interdites",
    hit: "Coups placés",
    plain: "Frappes hors objectif",
  }[lessonRule[0]];
  return lessonRule[0] === "banned" ? n : n + " · " + (t ? (t.count49 || 0) + "/" : "max. ") + lessonRule[1];
};

SWB.stats.faultProgress = function (aca, t, s) {
  const lessonRule = SWB.stats.lessonRule(aca.L);
  return !lessonRule ||
    (t === "dodge" && s?.gr === "normal"
      ? "normal"
      : t === "hit" && lessonRule[0] === "plain" && !/APRÈS DANSE|PLEINE DANSE/.test(s?.tag)
        ? "plain"
        : t) !== lessonRule[0] ||
    ((aca.count49 = (aca.count49 || 0) + 1), aca.count49 <= lessonRule[1])
    ? false
    : ((aca.c = {}),
      (aca.count49 = 0),
      (aca.reason49 = SWB.stats.limitProgress(aca.L)),
      (aca.until49 = game.t + 1350),
      true);
};
