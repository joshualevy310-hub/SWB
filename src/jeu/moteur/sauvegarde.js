/* Lecture, écriture et réparation de la sauvegarde, journal des incidents */

SWB.engine.reportIncident = function (site, entry) {
  const count = (incidentCounts.get(site)?.count || 0) + 1;
  const type = entry instanceof Error ? entry.name : "Exception";
  incidentCounts.set(site, { site: site, type: type, count: count });
  if (count === 1)
    try {
      SWB.stats.recordEvent("error", { site: String(site).slice(0, 40), type: type });
    } catch {}
  if (count === 1) {
    console.warn("[SWB]", site, type);
  }
};

SWB.engine.warnSaveFailure = function (err, t = false) {
  SWB.engine.reportIncident("stockage", err);
  if (!saveFailureReason) {
    saveFailureReason = t;
  }
  let element = document.getElementById("storageV1");
  if (!element) {
    element = document.createElement("div");
    element.id = "storageV1";
    element.setAttribute("role", "alert");
    element.style.cssText =
      "position:fixed;z-index:2147483647;inset:auto 10px max(8px,env(safe-area-inset-bottom));background:#412331;border:1px solid #ffbc82;border-radius:12px;padding:10px;color:white;font:14px system-ui;text-align:center";
    document.body.append(element);
  }
  element.textContent = saveFailureReason
    ? "Profil illisible préservé. Session temporaire sans sauvegarde. Recharge après récupération du profil."
    : "Écriture impossible. Libère de l’espace pour sauvegarder.";
};

SWB.engine.writeSave = function (save) {
  if (saveFailureReason) return false;
  if (clock.at) save.clock = serverNow();
  try {
    localStorage.setItem(SAVE_KEY, JSON.stringify(save));
    document.getElementById("storageV1")?.remove();
    return true;
  } catch (err) {
    SWB.engine.warnSaveFailure(err);
    return false;
  }
};

SWB.engine.load = function () {
  let e = null;
  try {
    const s = localStorage.getItem(SAVE_KEY);
    if (s !== null) {
      e = JSON.parse(s);
      const n = (a) => a !== null && typeof a == "object" && !Array.isArray(a);
      if (!n(e) || ["owned", "equip", "trophies", "settings"].some((a) => a in e && !n(e[a])))
        throw new Error("Profil invalide");
      if (!e.eco230) {
        localStorage.setItem(SAVE_KEY + "-avant-v1", s);
      }
    }
  } catch (err) {
    e = null;
    SWB.engine.warnSaveFailure(err, true);
  }
  const data = JSON.parse(JSON.stringify(DEFAULT_SAVE));
  if (e && typeof e == "object") {
    Object.assign(data, e);
    data.equip = Object.assign({}, DEFAULT_SAVE.equip, e.equip || {});
    data.settings = Object.assign({}, DEFAULT_SAVE.settings, e.settings || {});
    data.owned = e.owned || {};
    data.trophies = e.trophies || {};
  } else
    try {
      data.bestC = +localStorage.getItem("stickman-esquive-best") || 0;
    } catch (err) {
      SWB.engine.reportIncident("engine.load.1", err);
    }
  for (const key in data.equip) {
    if (!(key === "solar39" && ["sun", "obs", "hemo"].includes(data.equip[key]))) {
      if (!ITEM_BY_ID[data.equip[key]] || isHiddenGhost(data.equip[key], data.owned)) {
        data.equip[key] = DEFAULT_SAVE.equip[key];
      }
    }
  }
  for (const key in data.equip) {
    const n = data.equip[key];
    if ((ITEM_BY_ID[n]?.src === "atelier" || ["e-ragebait", "e-imprevisibilite"].includes(n)) && !data.owned[n]) {
      data.equip[key] = DEFAULT_SAVE.equip[key];
    }
  }
  if (!Object.values(data.equip).some((value) => ITEM_BY_ID[value]?.src === "atelier")) {
    delete data.equip.solar39;
  }
  if (!data.road49) {
    data.road49 = { base: Math.max(0, data.fansLvMax || 0), got: {} };
  }
  data.diamonds =
    (Number.isSafeInteger(data.diamonds) ? Math.max(0, data.diamonds) : 0) +
    (Number.isSafeInteger(data.blox) ? Math.max(0, data.blox) : 0);
  delete data.blox;
  SWB.progress.migrateFansEconomy(data);
  return data;
};

SWB.engine.fixGhosts = function () {
  for (const e of save.ghosts || [])
    if (e.code && e.d && e.d.wind > 620)
      try {
        const parseGhost = SWB.network.parseGhost(e.code);
        e.d.wind = parseGhost.d.wind;
      } catch (err) {
        SWB.engine.reportIncident("engine.fixGhosts.1", err);
      }
};

SWB.engine.topList = function (e) {
  const list = Array.isArray(save[e]) ? save[e] : [];
  const s = e === "topR" ? save.bestR : save.bestU;
  if (!list.length && s) {
    list.push({ s, at: 0, x: null });
  }
  return list;
};

/* un article ajouté à un trophée revient aussi à ceux qui avaient déjà pris leur récompense */
SWB.engine.trophyGifts = function () {
  for (const item of ITEMS) {
    if (item.troph && isOut(item) && save.trophies && save.trophies[item.troph] && !save.trophyDue?.[item.troph]) {
      if (!save.owned[item.id] && item.id.startsWith("o-rk-")) {
        setTimeout(() => SWB.ui.toast(item.name, "Nouvelle tenue de rang, déjà dans ton vestiaire", "Palmarès"), 4000);
      }
      save.owned[item.id] = true;
    }
  }
};

/* Pendant l'action, la sauvegarde attend : l'écrire à chaque coup faisait sauter des images. Elle part dès que le combat
   s'arrête (fin, pause, jeu quitté : voir 05-partie.js), et au plus tard au bout de 30 secondes. */
let saveLate = 0;
const SAVE_WAIT_MS = 30000;

SWB.engine.persist = function () {
  SWB.wardrobe.settleWhole();
  if (game.mode !== "play" || game.paused || document.hidden) SWB.engine.persistNow();
  else saveLate ||= performance.now();
};

SWB.engine.persistLate = function (force) {
  if (!saveLate) return;
  if (force || game.mode !== "play" || game.paused || performance.now() - saveLate > SAVE_WAIT_MS)
    SWB.engine.persistNow();
};

SWB.engine.persistNow = function () {
  saveLate = 0;
  try {
    if (save.trophies && !save.trophies["demon-all"] && HAMMER_SET.every((e) => save.owned[e])) {
      setTimeout(() => {
        try {
          SWB.ui.unlock("demon-all");
        } catch (err) {
          SWB.engine.reportIncident("engine.persist.1", err);
        }
      }, 0);
    }
  } catch (err) {
    SWB.engine.reportIncident("engine.persist.2", err);
  }
  SWB.engine.hemoTheme();
  if (ownedGhosts !== save.owned) {
    ownedGhosts = save.owned;
  }
  try {
    SWB.catalog.ghostOwned();
  } catch (err) {
    SWB.engine.reportIncident("engine.persist.3", err);
  }
  SWB.engine.writeSave(save);
  if (typeof SWB.account.markDirty == "function") {
    SWB.account.markDirty();
  }
};

const incidentCounts = new Map();
const SAVE_KEY = "stickman-esquive-v2";
