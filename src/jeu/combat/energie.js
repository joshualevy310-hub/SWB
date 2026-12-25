/* Énergie du duel en ligne */

SWB.combat.energyReset = function (match) {
  const enemy = match.role === "def" ? ENERGY.def : ENERGY.atk;
  match.en = enemy.max;
  match.lock = false;
  match.lastUse = -1e9;
  match.sentEn = null;
};

SWB.combat.energyCanUse = function (match) {
  return !match.lock && match.en >= 1;
};

SWB.combat.energyUse = function (match, t) {
  match.en -= t;
  match.lastUse = game.t;
  if (match.en < 1) {
    match.en = Math.max(0, match.en);
    const playerGeometry = SWB.engine.playerGeometry();
    SWB.ui.fx("À SEC", playerGeometry.phx, playerGeometry.phy - playerGeometry.pu * 2.2, COLORS.muted, 22, 600);
  }
  SWB.combat.energySend(match);
};

SWB.combat.energyTick = function (match, tickMs) {
  const s = match.role === "def" ? ENERGY.def : ENERGY.atk;
  if (!(match.role !== "atk" && match.role !== "def")) {
    match.lock = false;
    if (game.t - match.lastUse > ENERGY.idle) {
      match.en = Math.min(s.max, match.en + tickMs / (match.en < 1 ? s.regen * 1.5 : s.regen));
    }
    SWB.combat.energySend(match);
  }
};

SWB.combat.energySend = function (match) {
  const sentEn = Math.floor(match.en + 0.000001) + (match.lock ? 100 : 0);
  if (sentEn !== match.sentEn) {
    match.sentEn = sentEn;
    if (match.live && match.room) {
      match.room
        .presence({ en: Math.floor(match.en + 0.000001), lk: !!match.lock })
        .catch((err) => SWB.engine.reportIncident("P9439", err));
    }
  }
};

SWB.combat.botEnergyTick = function (match, tickMs) {
  const s = match.role === "atk" ? "def" : "atk";
  const n = ENERGY[s];
  if (match.botLock) {
    match.botEn += (tickMs / n.full) * n.max;
    if (match.botEn >= n.max) {
      match.botEn = n.max;
      match.botLock = false;
    }
  } else {
    if (game.t - match.botLast > ENERGY.idle) {
      match.botEn = Math.min(n.max, match.botEn + tickMs / n.regen);
    }
  }
  match.oppEn = Math.floor(match.botEn + 0.000001);
  match.oppLock = match.botLock;
};

SWB.combat.botEnergyUse = function (match) {
  match.botEn -= 1;
  match.botLast = game.t;
  if (match.botEn < 1) {
    match.botEn = Math.max(0, match.botEn);
    match.botLock = true;
  }
};
