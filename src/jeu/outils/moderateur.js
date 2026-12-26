/* Réglages du modérateur local */

SWB.tools.modeLabel = function () {
  const game2 = game.game;
  return game2 === "classic"
    ? "Classique"
    : game2 === "ultimate"
      ? "Ultime"
      : game2 === "urban"
        ? game.boss
          ? "Boss " + game.boss.B.name
          : game.free
            ? "Mode libre"
            : "Urbain"
        : game2 === "vs"
          ? "Combat 1v1 " + (game.vs ? game.vs.d.name : "")
          : game2 === "duel"
            ? "Duel"
            : game2;
};

SWB.tools.modExit = function () {
  let doc = null;
  try {
    doc = JSON.parse(localStorage.getItem(MOD_BACKUP_KEY) || "null");
  } catch (err) {
    SWB.engine.reportIncident("tools.modExit.1", err);
  }
  if (doc) {
    SWB.account.accountApply(doc);
  } else {
    delete save.modAcc;
    delete save.modEco;
    SWB.engine.persist();
  }
  try {
    localStorage.removeItem(MOD_BACKUP_KEY);
  } catch (err) {
    SWB.engine.reportIncident("tools.modExit.2", err);
  }
  delete save.modAcc;
  SWB.engine.persist();
  byId("modEco").hidden = true;
  try {
    SWB.tools.modApply();
    SWB.ui.renderMenu();
    SWB.ui.hud();
    SWB.chests.renderChests();
  } catch (err) {
    SWB.engine.reportIncident("tools.modExit.3", err);
  }
  SWB.ui.toast("Mode modérateur quitté", "Ta vraie sauvegarde est revenue", "Compte");
};

/* tous les coffres du jeu ; ceux des modes, une fois par palier : [clé, palier, nom] */
SWB.tools.modChestList = () =>
  Object.keys(CHESTS).flatMap((key) =>
    isModeChest({ t: key })
      ? MODE_CHEST_STEPS.map((step, index) => [key, index + 1, `${CHESTS[key][1]} ${step}`])
      : [[key, 0, CHESTS[key][1]]],
  );

SWB.tools.modChestPick = function (e) {
  const keys = SWB.tools.modChestList();
  byId("chPopCard").className = "elocard";
  byId("chPopCard").innerHTML =
    `<div class="headrow"><h2>\uE114 Emplacement ${e + 1}</h2></div><p class="small">Choisis le coffre : il sera prêt tout de suite.</p>
    <label class="mrow"><span>Rang (coffre de rang)</span><select id="mcRk">${RANKS.map((rank, index) => `<option value="${index}" ${index === 3 ? "selected" : ""}>${rank[1]}</option>`).join("")}</select></label>
    <label class="mrow"><span>Version hors ligne<small>récompenses plus faibles</small></span><input type="checkbox" id="mcOff"></label>
    <label class="mrow"><span>Niveau (Sangsue et Hémorragique)<small>1 à 100</small></span><input type="number" id="mcLv" inputmode="numeric" min="1" max="100" value="${clamp(+save.mcLv60 || 23, 1, 100)}"></label><div class="levelPicks">${[10, 23, 50, 75, 100].map((s) => `<button type="button" class="ghost" data-mclv="${s}">${s}</button>`).join("")}</div>
    <div class="mcgrid">${keys.map(([key, lv, name]) => `<button type="button" class="ghost" data-mct="${e}:${key}:${lv || ""}" style="border-color:${CHESTS[key][4]};color:${CHESTS[key][4]}">${name}</button>`).join("")}</div><div class="btnrow"><button class="ghost" type="button" data-chx="1">Fermer</button></div>`;
  byId("chPop").hidden = false;
};

SWB.tools.modSimulate = function (value, t, off) {
  const owned = save.owned;
  const obsCry = save.obsCry;
  save.owned = Object.assign({}, owned);
  save.obsCry = 0;
  const [kind, lv] = String(value).split(":");
  const l = { n: t, coins: 0, items: 0, dup: 0, cry: 0, obs: 0, obsCry: 0, rar: {}, firstObs: null };
  let r = 0;
  try {
    for (let i = 0; i < t; i++) {
      const rollChest = SWB.chests.rollChest({
        t: kind,
        lv: +lv || undefined,
        rk: +(byId("meRk") ? byId("meRk").value : 3),
        off: off,
      });
      l.coins += rollChest.coins || 0;
      r += rollChest.cry || 0;
      l.cry += rollChest.cry || 0;
      if (r >= 4) {
        r -= 4;
        l.obsCry++;
        if (l.firstObs == null) {
          l.firstObs = i + 1;
        }
      }
      for (const u of rollChest.items || []) {
        l.items++;
        if (save.owned[u.id]) {
          l.dup++;
        }
        save.owned[u.id] = true;
        const p = u.obs ? "Obsidienne" : rarityOf(u)[0];
        l.rar[p] = (l.rar[p] || 0) + 1;
        if (u.obs) {
          l.obs++;
          if (l.firstObs == null) {
            l.firstObs = i + 1;
          }
        }
      }
    }
  } finally {
    save.owned = owned;
    save.obsCry = obsCry;
  }
  return l;
};

SWB.tools.renderModEco = function () {
  const modEconomy2 = modEconomy();
  const offlineStats = SWB.network.offlineStats();
  const keys = SWB.tools.modChestList();
  byId("modEcoCard").innerHTML =
    `<div class="headrow"><h2>\uE114 Modérateur</h2></div><p class="small">Compte local de test : rien n’est envoyé en ligne. Ta vraie sauvegarde revient quand tu quittes.</p>
    <h3>Pièces</h3><div class="mcrow"><input type="number" id="meCoins" value="${Math.floor(save.coins)}" min="0" step="1"><button class="cta" type="button" data-me="coins">Appliquer</button></div>
    <div class="mcgrid">${[1000, 10000, 100000].map((n) => `<button class="ghost" type="button" data-me="add:${n}">+${formatNumber(n)}</button>`).join("")}<button class="ghost" type="button" data-me="zero">0</button></div>
    <h3>Avantages</h3>
    <label class="mrow"><span>Clés de coffre illimitées</span><input type="checkbox" data-mek="keys" ${modEconomy2.keys ? "checked" : ""}></label>
    <label class="mrow"><span>Achats gratuits<small>boutique, pass, campagnes</small></span><input type="checkbox" data-mek="free" ${modEconomy2.free ? "checked" : ""}></label>
    <label class="mrow"><span>Chance d’obsidienne ×<small>1 = normal</small></span><input type="number" data-mek="obsK" value="${modEconomy2.obsK}" min="0" max="1000" step="1"></label>
    <label class="mrow"><span>Cristaux d’obsidienne</span><input type="number" data-mev="obsCry" value="${save.obsCry || 0}" min="0" max="3" step="1"></label>
    <label class="mrow"><span>Fans</span><input type="number" data-mev="fans" value="${Math.floor(save.fans || 0)}" min="0" step="1"></label>
    <label class="mrow"><span>Elo classé hors ligne</span><input type="number" data-mev="elo" value="${offlineStats.elo}" min="0" max="4000" step="10"></label>
    <button class="cta" type="button" data-me="all" style="width:100%;margin:8px 0">\uE104 Avoir TOUS les cosmétiques</button><div class="mcgrid"><button class="ghost" type="button" data-me="xp">+1 000 XP de pass</button><button class="ghost" type="button" data-me="none">Repartir de zéro</button><button class="ghost" type="button" data-me="fill">4 coffres prêts</button></div>
    <h3>Simulateur de coffres</h3><p class="small">Ouvre des coffres pour de faux et donne les vraies stats (ta collection évolue pendant la simulation, comme en vrai).</p>
    <div class="mcrow"><select id="meT">${keys.map(([key, lv, name]) => `<option value="${key}:${lv || ""}" ${`${key}:${lv || ""}` === (modEconomy2._t || "interdit:") ? "selected" : ""}>${name}</option>`).join("")}</select><select id="meRk">${RANKS.map((rank, index) => `<option value="${index}" ${index === 3 ? "selected" : ""}>${rank[1]}</option>`).join("")}</select><select id="meN"><option>100</option><option selected>1000</option><option>10000</option></select><button class="cta" type="button" data-me="sim">Simuler</button></div>
    <div id="meOut"></div>
    <h3>Jeu</h3><div class="mcgrid"><button class="ghost" type="button" data-me="modo">Réglages de jeu (invincible, vitesse, bots…)</button></div>
    <div class="btnrow"><button class="ghost" type="button" data-me="exit" style="color:#ff7a5f">Quitter le compte modérateur</button><button class="ghost" type="button" data-me="close">Fermer</button></div>`;
};

SWB.tools.modApply = function () {
  const modSettings2 = modSettings();
  const isModActive2 = isModActive();
  for (const key in originalEnemies)
    for (const [n] of MOD_ENEMY_FIELDS) {
      const a = isModActive2 && modSettings2.et[key] ? modSettings2.et[key][n] : null;
      ENEMY_TYPES[key][n] = a != null && a !== "" ? +a : originalEnemies[key][n];
    }
  for (const key in originalBots)
    for (const [n] of MOD_BOT_FIELDS) {
      const a = isModActive2 && modSettings2.vsd[key] ? modSettings2.vsd[key][n] : null;
      const l = a != null && a !== "" ? +a : originalBots[key][n];
      if (l === undefined) {
        delete BOTS[key][n];
      } else {
        BOTS[key][n] = l;
      }
    }
};

SWB.tools.renderModo = function () {
  const modSettings2 = modSettings();
  const t = (r, d, f, u, p, c) =>
    `<label class="mrow"><span>${d}${c ? `<small>${c}</small>` : ""}</span><input type="number" data-mk="${r}" min="${f}" max="${u}" step="${p}" value="${modSettings2[r]}"></label>`;
  const s = (r, d, f) =>
    `<label class="mrow"><span>${d}${f ? `<small>${f}</small>` : ""}</span><select data-mk="${r}" data-bool="1"><option value="1" ${modSettings2[r] ? "selected" : ""}>Oui</option><option value="0" ${modSettings2[r] ? "" : "selected"}>Non</option></select></label>`;
  const n = modSettings2._et || "voyou";
  const a = modSettings2._vd || "normal";
  const l = (r, d, list, u) =>
    list
      .map(([p, c]) => {
        const h = modSettings2[r][d] && modSettings2[r][d][p] != null ? modSettings2[r][d][p] : "";
        return `<label class="mrow"><span>${c}<small>de base : ${u[d][p] ?? "—"}</small></span><input type="number" step="any" data-mt="${r}" data-mkey="${d}" data-mf="${p}" value="${h}" placeholder="${u[d][p] ?? ""}"></label>`;
      })
      .join("");
  byId("modCard").innerHTML =
    `<h2>\uE114 Mode modérateur</h2><p class="mnote">Visible uniquement sur le compte developerOff. Pendant une partie modérateur, les records, classements, Elo et stats ne bougent pas. Bouton MOD en jeu : actions instantanées.</p>
    <h3>Général</h3>${s("on", "Activer les réglages")}${s("god", "Invincible", "Aucun coup ne te touche")}${t("ts", "Vitesse du jeu", 0.1, 3, 0.05, "1 = normal · 0,5 = ralenti")}
    <h3>Urbain</h3>${t("wave", "Vague de départ", 1, 99, 1)}
    <label class="mrow"><span>Type d'ennemi</span><select data-msel="_et">${Object.keys(originalEnemies)
      .map((key) => `<option value="${key}" ${key === n ? "selected" : ""}>${ENEMY_TYPES[key].name}</option>`)
      .join("")}</select></label>${l("et", n, MOD_ENEMY_FIELDS, originalEnemies)}
    <div class="mgo"><button class="ghost" type="button" data-mreset="et:${n}">Remettre ce type</button><button class="ghost" type="button" data-mreset="et:*">Tout remettre</button></div>
    <h3>Bots de duel</h3><label class="mrow"><span>Difficulté</span><select data-msel="_vd">${Object.keys(originalBots)
      .map((key) => `<option value="${key}" ${key === a ? "selected" : ""}>${BOTS[key].name}</option>`)
      .join("")}</select></label>${l("vsd", a, MOD_BOT_FIELDS, originalBots)}
    <div class="mgo"><button class="ghost" type="button" data-mreset="vsd:${a}">Remettre ce bot</button><button class="ghost" type="button" data-mreset="vsd:*">Tout remettre</button></div>
    <h3>Ultime</h3>${t("uStart", "Série de départ", 0, 300, 1)}${t("uSpeed", "Vitesse fixe ×", 0, 8, 0.1, "0 = progression normale")}
    ${s("momOn", "Objets qui tombent (momentums)")}${t("momEvery", "Un objet toutes les … esquives", 1, 80, 1)}
    <label class="mrow"><span>Objet forcé</span><select data-mk="momForce"><option value="">Aléatoire</option>${Object.keys(
      URBAN_BOOSTS,
    )
      .map(
        (key) =>
          `<option value="${key}" ${modSettings2.momForce === key ? "selected" : ""}>${URBAN_BOOSTS[key][0]}</option>`,
      )
      .join("")}</select></label>
    ${t("momFall", "Durée de la chute (ms)", 300, 8000, 100, "temps pour frapper + esquiver")}${t("uiN", "Le Flow : coups dans la rafale", 0, 999, 1, "0 = 300 (très long)")}${t("lifeN", "Double vie : boucliers", 0, 999, 1, "0 = illimité")}
    ${t("invS", "Inversion : durée (s)", 0, 600, 1, "0 = illimitée")}${t("resetK", "Reset : vitesse de remontée ×", 0.5, 10, 0.1)}
    ${s("advOn", "Momentums adverses")}${t("advEvery", "Un momentum adverse toutes les … esquives", 1, 80, 1)}
    <label class="mrow"><span>Momentum adverse forcé</span><select data-mk="advForce"><option value="">Aléatoire</option>${Object.keys(
      URBAN_EVENTS,
    )
      .map(
        (key) =>
          `<option value="${key}" ${modSettings2.advForce === key ? "selected" : ""}>${URBAN_EVENTS[key][0]}</option>`,
      )
      .join("")}</select></label>
    <h3>Lancer</h3><div class="mgo"><button class="cta" type="button" data-mgo="urban">Urbain</button><button class="cta" type="button" data-mgo="ultimate">Ultime</button><button class="cta" type="button" data-mgo="classic">Classique</button><button class="cta" type="button" data-mgo="vs">Duel bot</button></div>
    <button class="ghost" type="button" data-go="settings">Retour</button>`;
};

SWB.tools.modQuick = function () {
  const e = game.game === "ultimate";
  const t = game.game === "urban";
  const modSettings2 = modSettings();
  byId("modPanel").innerHTML =
    (e
      ? "<b>OBJET QUI TOMBE</b>" +
        Object.keys(URBAN_BOOSTS)
          .map((key) => `<button type="button" data-q="drop:${key}">${URBAN_BOOSTS[key][0]}</button>`)
          .join("") +
        "<b>EFFET IMMÉDIAT</b>" +
        Object.keys(URBAN_BOOSTS)
          .map((key) => `<button type="button" data-q="give:${key}">${URBAN_BOOSTS[key][0]}</button>`)
          .join("") +
        "<b>MOMENTUM ADVERSE</b>" +
        Object.keys(URBAN_EVENTS)
          .map((key) => `<button type="button" data-q="adv:${key}">${URBAN_EVENTS[key][0]}</button>`)
          .join("") +
        '<button type="button" data-q="streak">+10 série</button><button type="button" data-q="clear">Retirer effets</button>'
      : "") +
    (t
      ? '<b>URBAIN</b><button type="button" data-q="wave">Vague suivante</button><button type="button" data-q="wave5">+5 vagues</button>'
      : "") +
    (game.game === "vs" && game.vs
      ? '<b>DUEL</b><button type="button" data-q="bot1">Bot à 1 PV</button><button type="button" data-q="me1">Moi à 1 PV</button>'
      : "") +
    `<b>GÉNÉRAL</b><button type="button" data-q="god" class="${modSettings2.god ? "on" : ""}">Invincible</button>` +
    [0.25, 0.5, 1, 2]
      .map(
        (n) =>
          `<button type="button" data-q="ts:${n}" class="${modSettings2.ts === n ? "on" : ""}">Vitesse ×${n}</button>`,
      )
      .join("") +
    '<button type="button" data-q="close">Fermer</button>';
};

SWB.tools.modButton = function () {
  const isModRun2 = isModRun() && game.mode === "play";
  if (byId("modQ").hidden === isModRun2) {
    byId("modQ").hidden = !isModRun2;
    if (!isModRun2) {
      byId("modPanel").hidden = true;
    }
  }
};

const MOD_BACKUP_KEY = "swb-mod-backup";

const MOD_ENEMY_FIELDS = [
  ["hp", "PV"],
  ["wind", "Armé (ms)"],
  ["idle", "Pause (ms)"],
  ["dmg", "Dégâts"],
  ["feint", "Feintes (0-1)"],
  ["sc", "Taille"],
];

const MOD_BOT_FIELDS = [
  ["wind", "Armé (ms)"],
  ["react", "Réaction (ms)"],
  ["dodgeP", "Esquive (0-1)"],
  ["biteP", "Mord aux feintes (0-1)"],
  ["feint", "Feintes (0-1)"],
  ["combo", "Combos (0-1)"],
  ["dmg", "Dégâts ×"],
  ["bRegen", "Récup. endurance (ms)"],
];

const originalEnemies = {};
const originalBots = {};
