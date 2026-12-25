/* Mesures de la bêta (seulement si le joueur accepte) */

SWB.stats.transactionId = function () {
  return Array.from(crypto.getRandomValues(new Uint8Array(16)), (e) => e.toString(16).padStart(2, "0")).join("");
};

SWB.stats.queueTransaction = function (e) {
  if (window.swbPlayer41 || SWB.account.hasProfile()) {
    (save.pending44 || (save.pending44 = [])).push(e);
  }
  SWB.stats.recordEvent("cash", {
    source: e.label,
    unit: e.unit,
    delta: e.delta,
    balance: e.after,
    mode: SWB.stats.modeTelemetry(),
  });
};

SWB.stats.modeTelemetry = function () {
  const fight = game.game === "vs" && game.vs;
  return game.aca
    ? "Académie"
    : game.tuto
      ? "Tutoriel"
      : game.boss && game.game === "urban"
        ? "Boss"
        : fight
          ? fight.sg
            ? "Sangsue"
            : fight.career
              ? "Carrière"
              : fight.online
                ? fight.online.friendly
                  ? "Amical"
                  : "En ligne"
                : fight.ranked
                  ? "Classé bot"
                  : fight.train
                    ? "Entraînement"
                    : "Duel bot"
          : { urban: "Urbain", ultimate: "Ultime", classic: "Classique", duel: "Duel", boss: "Boss" }[game.game] ||
            "Menu";
};

SWB.stats.recordHit = function (fight, type, s) {
  var a;
  const byHit = (a = fight.ps).byHit || (a.byHit = {});
  byHit[type] = (byHit[type] || 0) + s;
  if (game.t <= (fight.post44 || -1)) {
    fight.ps.reply = type;
    fight.ps.replyDamage = (fight.ps.replyDamage || 0) + s;
    fight.post44 = 0;
  }
};

SWB.stats.measureFrame = function (last) {
  if (game.paused || document.hidden || game.settled43) return;
  const t = game.rec44 || (game.rec44 = { frames: 0, ms: 0, slow: 0, guard: 0 });
  const s = last - t.last;
  t.last = last;
  if (s > 0 && s < 1000) {
    t.frames++;
    t.ms += s;
    if (s > 33.34) {
      t.slow++;
    }
    if (game.game === "vs" && game.vs?.guard) {
      t.guard += s;
    }
    if (game.game === "vs" && game.vs?.bGuard && game.vs.bs) {
      game.vs.bs.guard = Math.round((game.vs.bs.guard || 0) + s);
    }
  }
};

SWB.stats.recordFight = function (e, result) {
  if (game.modRun || game.tuto || game.aca || game.logged44 === game.runId) return;
  game.logged44 = game.runId;
  const fight = game.game === "vs" ? game.vs : null;
  const n = game.rec44 || {};
  const myStats = fight?.ps || {};
  const foeStats = fight?.bs || {};
  SWB.stats.recordEvent("fight", {
    mode: game.free ? "Entraînement" : e === "boss" ? "Boss" : SWB.stats.modeTelemetry(),
    result: result,
    seconds: Math.round((game.active43 || game.t || 0) / 1000),
    elo: fight?.eloRes?.before || null,
    style: save.hand || "amb",
    profile: SWB.combat.styleProfile().name,
    bot: fight && !fight.online ? (fight.key === "ghost" ? "Fantôme" : fight.key) : null,
    ko: fight ? fight.end44 === "ko" && result !== "quit" : null,
    wave: game.game === "urban" ? game.wave : null,
    table: fight?.sg ? game.sg?.n : null,
    frames: n.frames || 0,
    ms: Math.round(n.ms || 0),
    slow: n.slow || 0,
    guard: Math.round(n.guard || 0),
    fps: n.ms ? Math.round((n.frames * 1000) / n.ms) : null,
    tries: myStats.tries,
    land: myStats.land,
    damage: myStats.byHit,
    feints: myStats.feint,
    advanced: myStats.adv,
    advHit: myStats.advHit,
    bites: myStats.feintBit,
    parries: myStats.parry,
    attempts: myStats.attempts,
    absorbed: myStats.absorbed,
    breaks: myStats.breaks,
    reply: myStats.reply,
    replyDamage: myStats.replyDamage,
    combos: myStats.combo2,
    dodgeTry: myStats.dodgeTry,
    dodges: myStats.dodgeOK || game.dodgeGrades || { normal: game.dodges || 0 },
    perfect: myStats.dodgeOK?.perfect ?? game.dodgeGrades?.perfect ?? 0,
    opponent: fight && !fight.online ? foeStats : null,
  });
};

SWB.stats.chestTelemetry = function (chestSlot, list) {
  const chests = SWB.stats.statisticsBook().chests;
  const n = chestSlot.pass42 || chestSlot.t;
  chests[n] = (chests[n] || 0) + 1;
  SWB.stats.recordEvent("chest", {
    type: chestSlot.pass42 ? "Pass " + chestSlot.pass42 : chestSlot.t,
    rank: chestSlot.rk,
    table: chestSlot.lv,
    items: list.filter((a) => a.it).map((a) => ({ id: a.it.id, tier: rarityOf(a.it)[2], dup: !!a.dup })),
  });
};

SWB.stats.summaryTelemetry = function () {
  const keys = Object.keys(save.owned).filter((key) => save.owned[key] && ITEM_BY_ID[key] && ITEM_BY_ID[key].price > 0);
  const pass = save.pass || {};
  const tiers = Array(8).fill(0);
  for (const key of keys) tiers[rarityOf(ITEM_BY_ID[key])[2]]++;
  return {
    items: keys.length,
    tiers: tiers,
    coins: save.coins,
    diamonds: save.diamonds,
    total: save.total,
    fans: save.fans || 0,
    level: SWB.progress.fanLevel(save.fans).L,
    pass: pass.id || "",
    plus: !!pass.plus,
    passLevel: Math.floor((pass.xp || 0) / 100),
    trophies: Object.keys(save.trophies).filter((key) => save.trophies[key]).length,
    tutorial: !!save.tuto,
    gear: Object.values(save.equip).filter((value) => typeof value == "string" && ITEM_BY_ID[value]),
    elo: net.profile?.elo,
  };
};

SWB.stats.recordEvent = function (kind, t) {
  if (kind === "fight") {
    SWB.stats.logFight(t);
  }
  if (!(!telemetry.on || !telemetry.owner || telemetry.owner !== window.swbPlayer41)) {
    telemetry.q.push({ id: SWB.stats.transactionId(), kind: kind, data: { ...t, version: "5.8" }, at: Date.now() });
    if (telemetry.q.length > 400) {
      telemetry.q.shift();
    }
    if (!telemetry.timer) {
      telemetry.timer = setTimeout(SWB.stats.flushEvents, 3500);
    }
  }
};

SWB.stats.connectTelemetry = function () {
  telemetry.owner = account.id;
  telemetry.on = false;
  telemetry.q = [];
  try {
    telemetry.on = localStorage.getItem("swb-consent44:" + account.id) === "1";
    if (telemetry.on) {
      telemetry.q = JSON.parse(localStorage.getItem("swb-queue44:" + account.id) || "[]").slice(-400);
    }
  } catch {
    telemetry.q = [];
  }
  if (telemetry.on) {
    SWB.stats.recordEvent("visit", {
      load: Math.round(performance.getEntriesByType("navigation")[0]?.domContentLoadedEventEnd || 0),
      tutorial: !!save.tuto,
    });
  }
  SWB.stats.settingsTelemetry();
};

SWB.stats.settingsTelemetry = function () {
  byId("betaOptIn").disabled = !window.swbPlayer41;
  byId("betaOptIn").checked = telemetry.on;
  byId("betaState").textContent = window.swbPlayer41
    ? telemetry.on
      ? "Partage activé sur cet appareil."
      : "Partage désactivé."
    : "Connecte-toi sur le site pour participer.";
};

SWB.stats.keepTelemetry = function () {
  if (telemetry.on)
    try {
      localStorage.setItem("swb-queue44:" + telemetry.owner, JSON.stringify(telemetry.q));
    } catch {}
};

SWB.stats.flushEvents = async function () {
  clearTimeout(telemetry.timer);
  telemetry.timer = 0;
  const e = telemetry;
  const owner = e.owner;
  if (!(!e.on || e.busy || !e.q.length || owner !== window.swbPlayer41 || !account.active)) {
    SWB.stats.keepTelemetry();
    e.busy = true;
    try {
      const list = e.q.slice(0, 40);
      if ((await cloud.auth.getSession()).data.session?.user.id !== owner || !e.on || e.owner !== owner) return;
      SWB.account.onlineResult(await cloud.rpc("swb_events44", { batch: list, summary: SWB.stats.summaryTelemetry() }));
      if (e.owner === owner) {
        const known = new Set(list.map((a) => a.id));
        e.q = e.q.filter((a) => !known.has(a.id));
        SWB.stats.keepTelemetry();
      }
    } catch {
      byId("betaState").textContent = "Statistiques en attente. Nouvelle tentative automatique.";
    } finally {
      e.busy = false;
    }
  }
};

SWB.stats.failureTelemetry = function (event) {
  SWB.stats.recordEvent("error", {
    site: "save",
    type: event.message?.includes("SWB_WALLET") ? "wallet" : String(event.code || "sync").slice(0, 32),
  });
};

SWB.stats.boardTelemetry = function () {
  return telemetry.filter ? telemetry.local || [] : net.board;
};

SWB.stats.botShotTelemetry = function (fight, att, s, n = 1) {
  var l;
  if (!fight.bs || !["jab", "upper", "hookL", "hookR"].includes(att)) return;
  const a = (l = fight.bs)[s] || (l[s] = {});
  a[att] = (a[att] || 0) + n;
};

const telemetry = { owner: null, on: false, q: [], busy: false, local: null, filter: false };
