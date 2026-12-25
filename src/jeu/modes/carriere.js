/* Mode Carrière */

SWB.combat.careerModifiers = function () {
  const e = careerState().lv;
  return {
    hp: 80 + e.hp * 12,
    wind: 270 - e.spd * 22,
    strike: 170 - e.spd * 8,
    perf: -25 + e.dodge * 18,
    dregen: 700 - e.dodge * 60,
    pow: 0.85 + e.pow * 0.09,
    fwin: 200 + e.feint * 45,
    bite: e.feint * 0.05,
  };
};

SWB.combat.renderCareer = function () {
  const careerState2 = careerState();
  const careerStage = CAREER_STAGES[Math.min(careerState2.stage, CAREER_STAGES.length - 1)];
  const hidden = careerState2.stage >= CAREER_STAGES.length;
  byId("crCh").textContent = hidden
    ? "Carrière terminée"
    : `Chapitre ${careerState2.stage + 1} / ${CAREER_STAGES.length}`;
  byId("crTitle").textContent = hidden ? "Champion du monde" : careerStage.t;
  byId("crStory").textContent = hidden
    ? `Du pont de ta ville jusqu'à Las Vegas. Tu as écrit ta légende.
Tu peux rejouer chaque combat pour le plaisir, ou recommencer une nouvelle carrière.`
    : careerStage.story;
  const crFoeEl = byId("crFoe");
  crFoeEl.textContent = "";
  if (!hidden) {
    const element = document.createElement("b");
    element.textContent = "Adversaire : " + careerStage.foe.name;
    crFoeEl.appendChild(element);
    crFoeEl.appendChild(
      document.createTextNode(
        `${careerStage.foe.desc} · ${careerStage.foe.d.hp} PV · victoire = +${careerStage.stars} ★`,
      ),
    );
  }
  byId("crFight").hidden = hidden;
  byId("crFight").textContent = hidden ? "" : "Combattre " + careerStage.foe.name;
  const a = !hidden && !careerState2.trained[careerState2.stage];
  byId("crTrain").hidden = hidden;
  byId("crTrain").disabled = !a;
  byId("crTrain").textContent = a ? `S'entraîner : ${careerStage.train} (+1 ★)` : "Entraînement du chapitre déjà fait";
  byId("crStars").textContent = `${careerState2.stars} ★`;
  const crStatsEl = byId("crStats");
  crStatsEl.textContent = "";
  const careerModifiers = SWB.combat.careerModifiers();
  const d = {
    hp: `${careerModifiers.hp} PV`,
    spd: `coup en ${Math.round(careerModifiers.wind + careerModifiers.strike)} ms`,
    dodge: `parfaite ${careerModifiers.perf >= 0 ? "+" : ""}${careerModifiers.perf} ms`,
    pow: `dégâts ×${careerModifiers.pow.toFixed(2).replace(".", ",")}`,
    feint: `double tape ${careerModifiers.fwin} ms`,
  };
  for (const [f, text] of CAREER_STATS) {
    const element = document.createElement("span");
    element.textContent = text;
    const element2 = document.createElement("div");
    element2.className = "pips";
    for (let i = 0; i < 5; i++) {
      const element = document.createElement("i");
      if (i < careerState2.lv[f]) {
        element.className = "on";
      }
      element2.appendChild(element);
    }
    const element3 = document.createElement("small");
    element3.className = "small";
    element3.textContent = d[f];
    element3.style.gridColumn = "1 / 3";
    element3.style.marginTop = "-6px";
    const button = document.createElement("button");
    button.type = "button";
    button.textContent = "+";
    button.disabled = careerState2.stars < 1 || careerState2.lv[f] >= 5;
    button.setAttribute("aria-label", "Améliorer " + text);
    button.addEventListener("click", () => {
      if (!(careerState2.stars < 1 || careerState2.lv[f] >= 5)) {
        careerState2.stars--;
        careerState2.lv[f]++;
        SWB.engine.persist();
        SFX.buy();
        SWB.combat.renderCareer();
      }
    });
    crStatsEl.appendChild(element);
    crStatsEl.appendChild(element2);
    crStatsEl.appendChild(button);
    crStatsEl.appendChild(element3);
    crStatsEl.appendChild(document.createElement("span"));
  }
  byId("mCar").textContent = hidden
    ? "Carrière terminée"
    : `Chapitre ${careerState2.stage + 1} · ${careerState2.stars} ★ à dépenser`;
};

SWB.combat.careerStartFight = function (train) {
  const careerState2 = careerState();
  if (CAREER_STAGES[careerState2.stage]) {
    game.crFight = { stage: careerState2.stage, train: train };
    game.vsKey = "career:" + careerState2.stage + (train ? ":t" : "");
    SWB.combat.start("vs");
  }
};

const careerState = () => {
  const o = (save.career = save.career || {});
  o.stage = o.stage || 0;
  o.stars = o.stars || 0;
  o.lv = Object.assign({ hp: 0, spd: 0, dodge: 0, pow: 0, feint: 0 }, o.lv || {});
  o.trained = o.trained || {};
  return o;
};
