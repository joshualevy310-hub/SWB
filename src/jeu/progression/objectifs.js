/* Objectifs du jour, de la semaine et de la saison */

SWB.ui.weekGoals = function () {
  const weekIndex = SWB.combat.weekIndex();
  if (!save.weekq || save.weekq.w !== weekIndex) {
    save.weekq = { w: weekIndex, prog: {}, done: {} };
  }
  return save.weekq;
};

SWB.ui.seasonGoals = function () {
  const passState = SWB.progress.passState();
  passState.q = passState.q || { prog: {}, done: {} };
  return passState.q;
};

SWB.ui.seasonAdd = function (e, t = 1) {
  const s = activePass;
  activePass = SWB.progress.passActive();
  try {
    SWB.ui.seasonAddBase(e, t);
  } finally {
    activePass = s;
    SWB.progress.passState();
  }
};

SWB.ui.seasonAddBase = function (e, t = 1) {
  if (game.free || game.tuto || !activePass.quests) return;
  const seasonGoals = SWB.ui.seasonGoals();
  const plus = SWB.progress.passState().plus || net.dev;
  for (const quest of activePass.quests) {
    if (!(quest.key !== e || seasonGoals.done[quest.id] || (quest.plus && !plus))) {
      seasonGoals.prog[quest.id] = (seasonGoals.prog[quest.id] || 0) + t;
      if (seasonGoals.prog[quest.id] >= quest.goal) {
        seasonGoals.done[quest.id] = true;
        SWB.progress.addPassXp(quest.xp);
        setTimeout(
          () =>
            SWB.ui.toast(quest.ic + " " + quest.name, `+${toPassPoints(quest.xp)} XP de pass`, "Objectif de saison"),
          1500,
        );
      }
    }
  }
};

SWB.ui.weekAdd = function (e, t = 1) {
  try {
    SWB.ui.seasonAdd(e, t);
  } catch (err) {
    SWB.engine.reportIncident("ui.weekAdd.1", err);
  }
  if (game.free || game.tuto) return;
  const weekGoals = SWB.ui.weekGoals();
  const plus = SWB.progress.passState().plus || net.dev;
  for (const weeklyGoal of WEEKLY_GOALS) {
    if (!(weeklyGoal.key !== e || weekGoals.done[weeklyGoal.id] || (weeklyGoal.plus && !plus))) {
      weekGoals.prog[weeklyGoal.id] = (weekGoals.prog[weeklyGoal.id] || 0) + t;
      if (weekGoals.prog[weeklyGoal.id] >= weeklyGoal.goal) {
        weekGoals.done[weeklyGoal.id] = true;
        SWB.progress.addPassXp(weeklyGoal.xp);
        SWB.progress.addFans(10, "week");
        setTimeout(
          () =>
            SWB.ui.toast(
              weeklyGoal.txt,
              `+${toPassPoints(weeklyGoal.xp)} XP de pass`,
              weeklyGoal.plus ? "Défi XP Pass+" : "Défi XP de la semaine",
            ),
          1200,
        );
      }
    }
  }
  SWB.engine.persist();
};

SWB.ui.passGoalsHtml = function () {
  const daily = SWB.progress.daily();
  const seasonGoals = SWB.ui.seasonGoals();
  const weekGoals = SWB.ui.weekGoals();
  const plus = SWB.progress.passState().plus || net.dev;
  const theme = activePass.theme || "";
  const l = (g, b, y, v, A, S, P, x) => {
    const k = Math.min(1, v / A);
    return `<div class="pobj ${P ? "done" : ""} ${x ? "lock" : ""}"><span class="poi">${P ? "✓" : g}</span><div class="pot"><b>${b}</b><small>${y}</small><i><u style="width:${Math.round(k * 100)}%"></u></i></div><em>${P ? "Fait" : `${Math.min(v, A)}/${A}`}<br><strong>+${toPassPoints(S)} XP</strong></em></div>`;
  };
  const date = new Date();
  date.setHours(24, 0, 0, 0);
  const d = Math.max(0, Math.floor((date - new Date()) / 3600000));
  const f = Math.max(0, Math.floor((date - new Date()) / 60000) % 60);
  let html = `<div class="pobjs ${theme}">`;
  const quests = activePass.quests || [];
  const c = quests.filter((quest) => !quest.plus || plus).reduce((total, b) => total + toPassPoints(b.xp), 0);
  const h = quests.filter((quest) => seasonGoals.done[quest.id]).reduce((total, b) => total + toPassPoints(b.xp), 0);
  html += `<div class="pohd"><b>${theme === "h1" ? "\uE112 Objectifs d'Halloween" : theme === "s2" ? "\uE111 Objectifs de Noël" : theme === "s3" ? "\uE124 Objectifs du Nouvel An et de Pâques" : "Objectifs de saison"}</b><span>Toute la saison · ${h}/${c} XP gagnés</span></div>`;
  html += quests
    .map((quest) =>
      l(
        quest.ic,
        quest.name,
        quest.txt + (quest.plus && !plus ? " · Pass+" : ""),
        seasonGoals.prog[quest.id] || 0,
        quest.goal,
        quest.xp,
        !!seasonGoals.done[quest.id],
        quest.plus && !plus,
      ),
    )
    .join("");
  html += `<div class="pohd"><b>\uE124 Défis du jour</b><span>Nouveaux défis dans ${d} h ${String(f).padStart(2, "0")}</span></div>`;
  html += daily.ids
    .map((g) => {
      const b = DAILY_GOAL_BY_ID[g];
      return b ? l("◆", b.txt, `+${b.r} pièces en plus`, daily.prog[g] || 0, b.goal, 50, !!daily.done[g], false) : "";
    })
    .join("");
  html += '<div class="pohd"><b>\uE10B Défis de la semaine</b><span>Remis à zéro chaque lundi</span></div>';
  html += WEEKLY_GOALS.map((weeklyGoal) =>
    l(
      weeklyGoal.plus ? "★" : "●",
      weeklyGoal.txt,
      weeklyGoal.plus ? (plus ? "Défi Pass+" : "Réservé au Pass+") : "Défi de la semaine",
      weekGoals.prog[weeklyGoal.id] || 0,
      weeklyGoal.goal,
      weeklyGoal.xp,
      !!weekGoals.done[weeklyGoal.id],
      weeklyGoal.plus && !plus,
    ),
  ).join("");
  html += `<div class="pohd"><b>Sur le ring</b><span>${PASS_XP_PER_HOUR} XP par heure de combat, en plus des objectifs.</span></div></div>`;
  return html;
};

SWB.ui.passClaimable = function () {
  const passState = SWB.progress.passState();
  const passLevel = SWB.progress.passLevel();
  const plus = passState.plus || net.dev;
  let n = 0;
  for (let i = 0; i < passLevel; i++) {
    if (!passState.got[i + "f"]) {
      n++;
    }
    if (plus && !passState.got[i + "p"]) {
      n++;
    }
  }
  return n;
};

SWB.ui.untilMidnight = function () {
  const date = new Date();
  const date2 = new Date(date);
  date2.setHours(24, 0, 0, 0);
  const s = Math.ceil((date2 - date) / 60000);
  return `${Math.floor(s / 60)} h ${String(s % 60).padStart(2, "0")}`;
};

SWB.progress.daily = function () {
  const dayKey2 = dayKey();
  if (!save.daily || save.daily.date !== dayKey2) {
    const random = SWB.combat.mulberry32(+dayKey2.replace(/-/g, ""));
    const dailyGoals = DAILY_GOALS.filter((dailyGoal) => !dailyGoal.off);
    const list = [];
    const known = new Set();
    for (; list.length < 3 && dailyGoals.length;) {
      const l = dailyGoals.splice(Math.floor(random() * dailyGoals.length), 1)[0];
      if (!known.has(l.key)) {
        known.add(l.key);
        list.push(l.id);
      }
    }
    save.daily = { date: dayKey2, ids: list, prog: {}, done: {} };
    SWB.engine.persist();
  }
  return save.daily;
};

SWB.progress.lifeVal = function (key) {
  return key === "kos" ? save.kos || 0 : (save.life || {})[key] || 0;
};

SWB.progress.addDaily = function (e, t = 1) {
  if (game.free || game.tuto) return;
  SWB.stats.statsHook(e, t);
  if (["dodges", "vswin", "bosswin", "perfect", "just", "kos", "feints", "vshits"].includes(e)) {
    SWB.ui.weekAdd(e, t);
  }
  if (e !== "wave" && e !== "round" && e !== "ustreak") {
    save.life = save.life || {};
    save.life[e] = (save.life[e] || 0) + t;
    for (const trophy of TROPHIES) {
      if (trophy.key && !save.trophies[trophy.id] && SWB.progress.lifeVal(trophy.key) >= trophy.goal) {
        SWB.ui.unlock(trophy.id);
      }
    }
  }
  const daily = SWB.progress.daily();
  let n = false;
  for (const a of daily.ids) {
    const l = DAILY_GOAL_BY_ID[a];
    if (!(!l || l.key !== e || daily.done[a])) {
      daily.prog[a] = l.max ? Math.max(daily.prog[a] || 0, t) : (daily.prog[a] || 0) + t;
      n = true;
      if (daily.prog[a] >= l.goal) {
        daily.done[a] = true;
        SWB.progress.recordTransaction(l.r, "Défi du jour", "coins", "daily/" + dayKey() + "/" + a);
        SWB.progress.addFans(8, "daily");
        SWB.progress.addPassXp(50);
        SWB.ui.toast(l.txt, `+${l.r} pièces`, "Défi du jour réussi");
        SWB.ui.hud();
      }
    }
  }
  if (n) {
    SWB.engine.persist();
  }
};

SWB.stats.loginState = function () {
  return (save.login = Object.assign({ last: null, streak: 0, sets: 0 }, save.login || {}));
};

SWB.stats.checkLogin = function () {
  const loginState = SWB.stats.loginState();
  const dayKey2 = dayKey();
  if (loginState.last === dayKey2) return;
  const date = new Date();
  date.setDate(date.getDate() - 1);
  loginState.streak = loginState.last === dayKey(date) ? loginState.streak + 1 : 1;
  loginState.last = dayKey2;
  SWB.progress.recordTransaction(ECO.login, "Connexion", "coins", "login/" + dayKey2);
  SWB.progress.addFans(5, "login");
  let sub = `Jour ${loginState.streak}/7 · +${ECO.login} pièces`;
  if (loginState.streak >= 7) {
    if (loginState.sets < CLOTHING_SETS.length) {
      const clothingSet = CLOTHING_SETS[loginState.sets];
      clothingSet.items.forEach((item) => (save.owned[item] = true));
      sub = `7 jours d'affilée : ${clothingSet.name} débloqué !`;
    } else {
      SWB.progress.recordTransaction(ECO.login7, "Série de connexion");
      sub = "7 jours d'affilée : +" + ECO.login7 + " pièces";
    }
    loginState.sets++;
    loginState.streak = 0;
    loginState.lastReward = dayKey2;
    setTimeout(() => SWB.ui.unlock("login7"), 1500);
  }
  SWB.engine.persist();
  setTimeout(() => {
    SWB.ui.toast("Connexion du jour", sub, "Bon retour");
    SWB.ui.renderMenu();
  }, 700);
};

SWB.ui.renderDaily = function () {
  const daily = SWB.progress.daily();
  const loginState = SWB.stats.loginState();
  const dListEl = byId("dList");
  dListEl.textContent = "";
  for (const r of daily.ids) {
    const d = DAILY_GOAL_BY_ID[r];
    const goal = Math.min(d.goal, daily.prog[r] || 0);
    const u = !!daily.done[r];
    const element = document.createElement("li");
    element.className = u ? "got" : "";
    element.innerHTML =
      '<span class="ct"></span><span class="cr"><i class="coin"></i><b></b></span><span class="cb"><i></i></span><span class="cp"></span>';
    element.querySelector(".ct").textContent = d.txt;
    element.querySelector(".cr b").textContent = `${d.r} · +${toPassPoints(50)} XP`;
    element.querySelector(".cb i").style.width = (goal / d.goal) * 100 + "%";
    element.querySelector(".cp").textContent = u ? "Réussi" : `${goal}/${d.goal}`;
    dListEl.appendChild(element);
  }
  const dLoginEl = byId("dLogin");
  dLoginEl.textContent = "";
  const a = loginState.lastReward === dayKey() ? 7 : loginState.streak;
  for (let i = 0; i < 7; i++) {
    const element = document.createElement("span");
    element.className = i < a ? "on" : i === a ? "nextDay" : "";
    element.textContent = i + 1;
    dLoginEl.appendChild(element);
  }
  const clothingSet = CLOTHING_SETS[loginState.sets];
  byId("dLoginTxt").textContent = clothingSet
    ? `Connecte-toi 7 jours d'affilée pour débloquer l'${clothingSet.name} (cheveux, gants et aura exclusifs). Un jour manqué remet la série à zéro.`
    : "Connecte-toi 7 jours d'affilée : " + ECO.login7 + " pièces à la clé. Un jour manqué remet la série à zéro.";
};

SWB.progress.recordTransaction = function (e, label, s = "coins", claim = null) {
  if (!e) return;
  const sessionEconomy = SWB.progress.sessionEconomy();
  const before = save[s] || 0;
  save[s] = before + e;
  if (s === "coins") {
    if (e > 0) {
      save.total = (save.total || 0) + e;
      sessionEconomy.gain += e;
      if (game.mode === "play" || (game.mode === "over" && label === "Combat")) {
        game.runCoins = (game.runCoins || 0) + e;
      }
    } else {
      sessionEconomy.cost -= e;
    }
  }
  const list = save.ledger43 || (save.ledger43 = []);
  const d = {
    id: SWB.stats.transactionId(),
    claim: claim,
    t: Date.now(),
    label: label,
    delta: e,
    unit: s,
    before: before,
    after: save[s],
  };
  SWB.stats.queueTransaction(d);
  SWB.stats.logTransaction(d);
  list.unshift(d);
  list.splice(60);
  if (s === "coins" && e > 0 && save.total >= 500 && !save.trophies.riche) {
    SWB.ui.unlock("riche");
  }
};

const WEEKLY_GOALS = [
  { id: "w-games", txt: "Jouer 15 parties (tous modes)", key: "games", goal: 15, xp: 250 },
  { id: "w-win", txt: "Gagner 5 combats 1v1 (bots ou duels)", key: "vswin", goal: 5, xp: 250 },
  { id: "w-dodge", txt: "Esquiver 400 coups", key: "dodges", goal: 400, xp: 200 },
  { id: "w-boss", txt: "Battre le boss de la semaine", key: "bosswin", goal: 1, xp: 200 },
  { id: "w-duel", txt: "Gagner 3 duels en ligne", key: "duelwin", goal: 3, xp: 300 },
  { id: "p-perf", txt: "Réussir 60 esquives parfaites", key: "perfect", goal: 60, xp: 300, plus: true },
  { id: "p-just", txt: "Réussir 15 esquives de justesse", key: "just", goal: 15, xp: 350, plus: true },
  { id: "p-ko", txt: "Mettre 40 adversaires K.O. en Urbain", key: "kos", goal: 40, xp: 300, plus: true },
  { id: "p-feint", txt: "Lire 20 feintes", key: "feints", goal: 20, xp: 250, plus: true },
  { id: "p-hits", txt: "Placer 150 coups en 1v1", key: "vshits", goal: 150, xp: 250, plus: true },
  { id: "p-spe", txt: "Battre le Champion du monde", key: "spwin", goal: 1, xp: 350, plus: true },
];

const toPassPoints = (o) => Math.max(1, Math.round(o / 10));
