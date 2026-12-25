/* Boutons du modérateur local */

byId("modEco").addEventListener("click", (event) => {
  if (event.target === byId("modEco")) {
    byId("modEco").hidden = true;
    return;
  }
  const target = event.target.closest("[data-me]");
  if (!target) return;
  SWB.engine.audio();
  const text = target.dataset.me;
  if (text === "coins") save.coins = Math.max(0, Math.floor(+byId("meCoins").value || 0));
  else if (text.startsWith("add:")) {
    save.coins += +text.slice(4);
  } else if (text === "zero") save.coins = 0;
  else if (text === "xp")
    try {
      SWB.progress.addPassXp(1000);
    } catch (err) {
      SWB.engine.reportIncident("078-compte-moderateur-local.1", err);
    }
  else if (text === "all") {
    try {
      SWB.progress.testerItems();
    } catch (err) {
      SWB.engine.reportIncident("078-compte-moderateur-local.2", err);
    }
    const items = ITEMS.concat(typeof ghostItems < "u" ? ghostItems : []);
    for (const item of items) save.owned[item.id] = true;
    try {
      const passState = SWB.progress.passState();
      passState.plus = true;
      for (let i = 0; i < activePass.tiers.length; i++) {
        passState.got[i + "f"] = passState.got[i + "f"] || 1;
        passState.got[i + "p"] = passState.got[i + "p"] || 1;
      }
    } catch (err) {
      SWB.engine.reportIncident("078-compte-moderateur-local.3", err);
    }
    try {
      SWB.progress.renderShop();
    } catch (err) {
      SWB.engine.reportIncident("078-compte-moderateur-local.4", err);
    }
    SWB.ui.toast(
      "Tous les cosmétiques",
      `${items.length} cosmétiques (fantômes, exotiques, obsidiennes et premium compris), Pass+`,
      "Modérateur",
    );
  } else if (text === "none") {
    const owned = {};
    for (const key in save.owned) {
      if (ITEM_BY_ID[key] && !ITEM_BY_ID[key].price) {
        owned[key] = true;
      }
    }
    save.owned = owned;
    save.obsCry = 0;
    SWB.ui.toast("Collection remise à zéro", "Parfait pour tester les probas comme un nouveau joueur", "Modérateur");
  } else if (text === "fill") {
    const chestSlots = SWB.chests.chestSlots();
    const n = ["interdit", "luxe", "gros", "intelligent"];
    for (let i = 0; i < 4; i++) chestSlots[i] = { t: n[i], rk: 3, off: false, st: "ready", at: Date.now() };
    SWB.chests.renderChests();
  } else if (text === "sim") {
    const value = byId("meT").value;
    const n = +byId("meN").value;
    modEconomy()._t = value;
    const modSimulate = SWB.tools.modSimulate(value, n, false);
    const l = (r) => ((r / Math.max(1, modSimulate.items)) * 100).toFixed(1).replace(".", ",") + " %";
    byId("meOut").innerHTML =
      `<table class="chodds"><tr><td>Coffres ouverts</td><td>${formatNumber(n)}</td></tr><tr><td>Cosmétiques</td><td>${formatNumber(modSimulate.items)} (${(modSimulate.items / n).toFixed(2).replace(".", ",")} / coffre)</td></tr>${Object.entries(
        modSimulate.rar,
      )
        .map(([r, d]) => `<tr><td>${r}</td><td>${formatNumber(d)} · ${l(d)}</td></tr>`)
        .join(
          "",
        )}<tr><td>Doublons</td><td>${l(modSimulate.dup)}</td></tr><tr><td>Pièces (moyenne)</td><td>${Math.round(modSimulate.coins / n)}</td></tr><tr><td>Cristaux</td><td>${formatNumber(modSimulate.cry)} → ${modSimulate.obsCry} obsidienne${modSimulate.obsCry > 1 ? "s" : ""}</td></tr><tr><td>Obsidiennes directes</td><td>${modSimulate.obs}</td></tr><tr><td>1re obsidienne au coffre n°</td><td>${modSimulate.firstObs || "—"}</td></tr></table>`;
    return;
  } else if (text === "modo") {
    byId("modEco").hidden = true;
    SWB.ui.show("modo");
    return;
  } else if (text === "exit") {
    SWB.tools.modExit();
    return;
  } else if (text === "close") {
    byId("modEco").hidden = true;
    return;
  }
  SWB.engine.persist();
  try {
    SWB.ui.hud();
    SWB.chests.renderChests();
  } catch (err) {
    SWB.engine.reportIncident("078-compte-moderateur-local.5", err);
  }
  SWB.tools.renderModEco();
});

byId("modEco").addEventListener("change", (event) => {
  const target = event.target;
  const modEconomy2 = modEconomy();
  if (target.dataset.mek) {
    modEconomy2[target.dataset.mek] = target.type === "checkbox" ? target.checked : +target.value;
    save.modEco = modEconomy2;
  } else if (target.dataset.mev === "obsCry") save.obsCry = clamp(Math.floor(+target.value || 0), 0, 3);
  else if (target.dataset.mev === "fans") save.fans = Math.max(0, Math.floor(+target.value || 0));
  else if (target.dataset.mev === "elo") {
    const offlineStats = SWB.network.offlineStats();
    offlineStats.elo = clamp(Math.round(+target.value || 1000), 0, 4000);
    offlineStats.peak = Math.max(offlineStats.peak || 0, offlineStats.elo);
    try {
      SWB.network.rankRewards();
    } catch (err) {
      SWB.engine.reportIncident("078-compte-moderateur-local.6", err);
    }
  }
  SWB.engine.persist();
  try {
    SWB.ui.hud();
    SWB.chests.renderChests();
  } catch (err) {
    SWB.engine.reportIncident("078-compte-moderateur-local.7", err);
  }
});

document.addEventListener(
  "click",
  (event) => {
    if (!(!save.modAcc || !event.target.closest(".purse") || game.mode === "play")) {
      event.preventDefault();
      event.stopPropagation();
      SWB.tools.renderModEco();
      byId("modEco").hidden = false;
    }
  },
  true,
);

for (const key in ENEMY_TYPES) {
  originalEnemies[key] = {};
  for (const [e] of MOD_ENEMY_FIELDS) originalEnemies[key][e] = ENEMY_TYPES[key][e];
}

for (const key in BOTS) {
  originalBots[key] = {};
  for (const [e] of MOD_BOT_FIELDS) originalBots[key][e] = BOTS[key][e];
}

byId("modCard").addEventListener("change", (event) => {
  const target = event.target;
  const modSettings2 = modSettings();
  if (target.dataset.mk) {
    const s = target.dataset.mk;
    modSettings2[s] = target.dataset.bool
      ? target.value === "1"
      : target.tagName === "SELECT"
        ? target.value
        : +target.value;
  } else if (target.dataset.msel) {
    modSettings2[target.dataset.msel] = target.value;
    SWB.engine.persist();
    SWB.tools.renderModo();
    return;
  } else if (target.dataset.mt) {
    const s = modSettings2[target.dataset.mt];
    const mkey = target.dataset.mkey;
    s[mkey] = s[mkey] || {};
    if (target.value === "") {
      delete s[mkey][target.dataset.mf];
    } else {
      s[mkey][target.dataset.mf] = +target.value;
    }
  }
  save.mod = modSettings2;
  SWB.tools.modApply();
  SWB.engine.persist();
});

byId("modCard").addEventListener("click", (event) => {
  const target = event.target.closest("[data-mreset]");
  const target2 = event.target.closest("[data-mgo]");
  const modSettings2 = modSettings();
  if (target) {
    const [n, a] = target.dataset.mreset.split(":");
    if (a === "*") {
      modSettings2[n] = {};
    } else {
      delete modSettings2[n][a];
    }
    save.mod = modSettings2;
    SWB.tools.modApply();
    SWB.engine.persist();
    SWB.tools.renderModo();
    return;
  }
  if (target2) {
    SWB.engine.audio();
    SWB.combat.start.picked = true;
    if (target2.dataset.mgo === "vs") {
      game.vsKey = modSettings2._vd || "normal";
    }
    SWB.combat.start(target2.dataset.mgo);
  }
});

byId("modQ").addEventListener("click", (event) => {
  event.stopPropagation();
  const modPanelEl = byId("modPanel");
  modPanelEl.hidden = !modPanelEl.hidden;
  if (!modPanelEl.hidden) {
    SWB.tools.modQuick();
  }
});

byId("modPanel").addEventListener("pointerdown", (event) => event.stopPropagation());

byId("modPanel").addEventListener("click", (event) => {
  event.stopPropagation();
  const target = event.target.closest("[data-q]");
  if (!target) return;
  const [t, s] = target.dataset.q.split(":");
  const modSettings2 = modSettings();
  if (t === "drop") {
    game.uMom = {
      type: s,
      t0: game.t,
      dur: modSettings2.momFall || 2100,
      hit: false,
      dodged: false,
      x: (Math.random() - 0.5) * 0.5,
    };
    SWB.ui.fx("MOMENTUM ! " + URBAN_BOOSTS[s][0], viewW / 2, viewH * 0.17, URBAN_BOOSTS[s][1], 24, 1000);
  } else if (t === "give") SWB.combat.urbanBoostGrant(s);
  else if (t === "adv") SWB.combat.urbanEventStart(s);
  else if (t === "streak") {
    game.streak += 10;
    game.score = game.streak;
    game.speed = 820 / SWB.combat.params().wind;
    SWB.ui.hud();
  } else if (t === "clear") {
    game.uUI = 0;
    game.uiSeq = null;
    game.uAdv = null;
    game.uInv = 0;
    game.uShield = 0;
    game.uResetAt = null;
    game.uMom = null;
    SWB.ui.hud();
  } else if (t === "wave" || t === "wave5") {
    if (t === "wave5") {
      game.wave += 4;
    }
    for (const standingEnemy of standingEnemies()) {
      standingEnemy.hp = 0;
      standingEnemy.ko = true;
      standingEnemy.koT = game.t;
    }
    SWB.combat.waveCleared();
  } else if (t === "bot1" && game.vs) game.vs.botHp = 1;
  else if (t === "me1") game.hp = 1;
  else if (t === "god") modSettings2.god = !modSettings2.god;
  else if (t === "ts") modSettings2.ts = +s;
  else if (t === "close") {
    byId("modPanel").hidden = true;
    return;
  }
  save.mod = modSettings2;
  SWB.engine.persist();
  SWB.tools.modQuick();
});
