/* Salle d'entraînement */

SWB.training.trainingConfig = function () {
  const train = save.train || {};
  return {
    type: ["duel", "atk", "dodge", "passif"].includes(train.type) ? train.type : "duel",
    lvl: Object.hasOwn(DIFFICULTY_LABELS, train.lvl) ? train.lvl : "normal",
    inf: train.inf === "1" ? "1" : "0",
    energy: train.energy === "1" ? "1" : "0",
  };
};

SWB.training.matchTraining = function (trainingConfig) {
  return (
    trainingConfig.type === "duel" &&
    trainingConfig.inf === "0" &&
    trainingConfig.energy === "0" &&
    trainingConfig.lvl !== "impossible"
  );
};

SWB.training.renderTrain = function () {
  const trainingConfig = SWB.training.trainingConfig();
  const t = trainingConfig.type === "duel";
  const matchTraining = SWB.training.matchTraining(trainingConfig);
  const n = trainingConfig.inf === "1";
  const a = trainingConfig.lvl === "impossible";
  for (const element of document.querySelectorAll("[data-tkey]"))
    for (const element2 of element.querySelectorAll("button"))
      element2.setAttribute("aria-pressed", String(trainingConfig[element.dataset.tkey] === element2.dataset.v));
  byId("tLvl").hidden = byId("tLvlL").hidden = trainingConfig.type === "passif";
  byId("train").querySelector(".mindPanel").hidden = !t;
  const text = matchTraining ? "Match sans Elo" : "Séance libre";
  byId("trainingFormat").textContent = text;
  byId("tGo").textContent = matchTraining ? "Boxer · " + DIFFICULTY_LABELS[trainingConfig.lvl] : "Démarrer la séance";
  const text2 =
    trainingConfig.type === "passif"
      ? "Il ne frappe ni ne défend. Travaille ton rythme et tes combos."
      : trainingConfig.type === "atk"
        ? "Il attaque sans se défendre. Lis le départ du gant et décale-toi."
        : a
          ? "Il évite les coups simples hors ouverture. Fais-le mordre ou change de coup pendant l’armé."
          : trainingConfig.type === "dodge"
            ? "Il esquive sans riposter. Trompe sa lecture avant d’enchaîner."
            : "Travaille attaque et défense.";
  byId("tDesc").textContent = text2;
  byId("trainingTerms").textContent = matchTraining
    ? "30 + 45 s · gains actifs · " + (save.vsWins?.[trainingConfig.lvl] || 0) + " V"
    : (n ? "PV fixes" : "Fin au premier K.O.") + " · sans chrono ni gains";
};

SWB.training.sparringRules = function (merged) {
  const bot = BOTS[merged.lvl] || BOTS.legende;
  return {
    ...bot,
    hp: 100,
    wind: bot.wind * 1.06,
    react: bot.react * 1.12,
    dodgeP: bot.dodgeP * 0.9,
    dmg: bot.dmg * 0.92,
    reward: 0,
  };
};

SWB.training.drillTraining = function (fight) {
  return fight.train?.lvl === "impossible" && !fight.aca && !fight.noDef;
};

SWB.training.windupDuration = function (event, t) {
  return event.d?.rank
    ? Math.round(t)
    : (event.ranked
          ? event.ranked.opp >= 1500
          : event.train
            ? ["difficile", "legende", "impossible"].includes(event.train.lvl)
            : event.phase451 != null ||
              event.sg ||
              event.stia ||
              event.ghost ||
              event.career ||
              ["difficile", "legende"].includes(event.key)) &&
        !event.online &&
        !event.aca
      ? Math.max(235, Math.round(t * 1.075))
      : Math.max(150, t);
};

SWB.training.activeFightTime = function (fight) {
  if (fight.round === 2 && fight.lca?.r1 && fight.rStart != null)
    return fight.lca.r1.t + clamp(game.t - fight.rStart, 0, ROUND2_MS);
  const t = Math.max(0, game.t - (fight.startT0 ?? fight.startT ?? 0));
  return hasRounds(fight) && fight.round === 1 ? Math.min(ROUND1_MS, t) : t;
};

SWB.training.recoveryTime = function (fight) {
  return fight.online ? 60 : save.equip.gloves === "g-hemo-sentence" ? BOT_STRIKE.follow : 110;
};

SWB.training.trainingDifficulty = function (merged) {
  if (merged && merged.d)
    return Object.assign(SWB.training.trainingDifficulty(Object.assign({}, merged, { d: null })), merged.d);
  if (merged.type === "duel") return SWB.training.sparringRules(merged);
  if (merged.type === "atk" && ["legende", "impossible"].includes(merged.lvl))
    return {
      ...SWB.training.sparringRules(merged),
      wind: merged.lvl === "impossible" ? 296 : 390,
      feint: 0.28,
      advP: 0.18,
      combo: 0.55,
    };
  if (merged.type === "dodge" && ["legende", "impossible"].includes(merged.lvl))
    return {
      ...SWB.training.trainingDifficulty({ ...merged, lvl: "difficile" }),
      react: 130,
      dodgeP: 0.98,
      biteP: 0.44,
    };
  const t = {
    name: "Sac de frappe",
    wind: 9999,
    idle: [1000000, 1000000],
    react: 9999,
    dodgeP: 0,
    biteP: 0,
    feint: 0,
    combo: 0,
    dmg: 0.8,
    hp: 100,
    stia: 0,
  };
  return merged.type === "atk"
    ? Object.assign(
        t,
        { name: "Attaquant " + merged.lvl, dodgeP: 0, biteP: 0, react: 9999 },
        {
          facile: { wind: 950, idle: [1300, 2200], feint: 0, combo: 0.05, dmg: 0.7, stia: 0 },
          normal: { wind: 660, idle: [700, 1400], feint: 0.14, combo: 0.32, dmg: 0.9, stia: 0.3 },
          difficile: {
            wind: 470,
            idle: [380, 900],
            feint: 0.3,
            combo: 0.6,
            burst: 0.2,
            alt: true,
            intr: 0.4,
            dmg: 1,
            stia: 0.85,
            bRegen: 380,
          },
        }[merged.lvl],
      )
    : merged.type === "dodge"
      ? Object.assign(
          t,
          { name: "Esquiveur " + merged.lvl },
          {
            facile: { react: 250, dodgeP: 0.33, biteP: 0.7 },
            normal: { react: 215, dodgeP: 0.5, biteP: 0.45 },
            difficile: { react: 170, dodgeP: 0.94, biteP: 0.55, inf: true },
          }[merged.lvl],
        )
      : t;
};

SWB.training.trainingTip = function (e, t) {
  const fight = game.vs;
  if (!fight || !fight.train || fight.over) return;
  const n = (fight.tips = fight.tips || { n: {}, at: 0 });
  if (!((n.n[e] || 0) >= 2 || game.t - n.at < 3500)) {
    n.n[e] = (n.n[e] || 0) + 1;
    n.at = game.t;
    SWB.ui.fx(SWB.catalog.translate(t), viewW / 2, viewH * 0.8, "#9dffc4", 17, 2600);
  }
};
