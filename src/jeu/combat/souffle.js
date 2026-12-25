/* Souffle : coût des coups, récupération, essoufflement */

SWB.combat.newStamina = function (staminaMax, t, full) {
  return {
    v: staminaMax >= 99 ? staminaMax : STAMINA_MAX,
    max: staminaMax >= 99 ? staminaMax : STAMINA_MAX,
    regen: staminaMax >= 99 ? t : STAMINA_REGEN_MS,
    full: full,
    lock: false,
    last: -1e9,
  };
};

SWB.combat.staminaAvailable = function (foeAttack) {
  return foeAttack.v >= 1;
};

SWB.combat.staminaWinded = function (myAttack) {
  return !!myAttack && myAttack.max < 99 && myAttack.v < 1;
};

SWB.combat.staminaPassive = function (fight, t) {
  if (!fight || !fight.started || fight.train) return false;
  const s = t === "p" ? fight.pLastAct : fight.bLastAct;
  return game.t - (s || fight.startT || 0) > PASSIVITY_MS;
};

SWB.combat.staminaUse = function (e, endSpent = 1) {
  if (e.free481) return;
  endSpent = Math.min(endSpent, e.v);
  const s = e.v >= 1;
  e.v = Math.max(0, e.v - endSpent);
  e.last = game.t;
  const fight = game.vs;
  if (fight && fight.ps && e.who === "p") {
    fight.ps.endSpent += endSpent;
  }
  if (s && e.v < 1 && e.max < 99) {
    if (fight && e.who === "p") {
      fight.ps.winded++;
      SWB.ui.fx("ESSOUFFLÉ", viewW / 2, viewH * 0.66, COLORS.red, 24, 900);
      SWB.training.trainingTip(
        "wind",
        "À 0 : tes coups sont lents et tes esquives en retard. Touche pour récupérer, ou souffle en garde au centre",
      );
    } else if (fight && e.who === "b") {
      fight.bs.winded++;
      const foePosition = SWB.duel.foePosition();
      SWB.ui.fx("ESSOUFFLÉ", foePosition.x, foePosition.y - 30, COLORS.gold, 24, 900);
    }
  }
};

SWB.combat.staminaGain = function (e, t = 1) {
  e.v = Math.min(e.max, e.v + t);
};

SWB.combat.staminaWhiff = function (myAttack) {
  if (
    !(myAttack?.free481 || !myAttack || myAttack.max >= 99) &&
    ((myAttack.whiff = Math.min(WHIFF.max, (myAttack.whiff || 0) + 1)),
    (myAttack.whiffT = game.t),
    myAttack.who === "p" &&
      myAttack.whiff >= 2 &&
      (SWB.ui.fx(
        `SOUFFLE COURT · ×${(1 + WHIFF.k * myAttack.whiff).toFixed(1).replace(".", ",")}`,
        viewW / 2,
        viewH * 0.7,
        "#ff9a4d",
        18,
        900,
      ),
      myAttack.whiff === 2))
  )
    try {
      SWB.training.trainingTip("whiff", "Tes coups ratés te coupent le souffle : feinte ou garde avant de relancer");
    } catch (err) {
      SWB.engine.reportIncident("combat.staminaWhiff.1", err);
    }
};

SWB.combat.staminaTick = function (myAttack, t, s) {
  if (game.t < (myAttack.creditUntil || 0) || game.t - myAttack.last <= STAMINA_DELAY_MS) return;
  const fight = game.vs;
  if (fight && ((fight.guard && myAttack.who === "p") || (fight.bGuard && myAttack.who === "b"))) return;
  if (fight && myAttack.who === "p" && SWB.combat.staminaPassive(fight, "p")) {
    if (!fight.passWarn) {
      fight.passWarn = true;
      SWB.ui.fx("PASSIF · ATTAQUE POUR RESPIRER", viewW / 2, viewH * 0.7, COLORS.red, 18, 1200);
    }
    return;
  }
  if (myAttack.whiff && game.t - (myAttack.whiffT || 0) > WHIFF.decay) {
    myAttack.whiff--;
    myAttack.whiffT = game.t;
  }
  const a = 1 + WHIFF.k * (myAttack.whiff || 0);
  myAttack.v = Math.min(
    myAttack.max,
    myAttack.v + t / (((myAttack.v < 1 ? myAttack.regen * 1.3 : myAttack.regen) * a) / (s ? 1.35 : 0.85)),
  );
};

SWB.combat.strikeCost = function (e) {
  return e === "upper" ? 2 : e === "jab" ? 1 : 1.5;
};

SWB.combat.hasStamina = function (fight, t) {
  return fight.pAtk.free481 || fight.pAtk.v >= t
    ? true
    : (SWB.ui.fx("SOUFFLE · " + String(t).replace(".", ","), viewW * 0.5, viewH * 0.59, COLORS.gold, 17, 530), false);
};

SWB.combat.cost = function (e, atk, s = 1) {
  return SWB.combat.strikeCost(atk) + (s === 3 ? 0.5 : 0) + (e?.last === atk && e.run >= 2 ? 0.5 : 0);
};

SWB.combat.resetRhythm = function (e) {
  if (e) {
    e.last = "";
    e.run = 0;
    e.restSince = null;
  }
};

SWB.combat.rest = function (e, stance, emo) {
  if (e?.last) {
    if (emo || stance !== e.restPose) {
      e.restSince = null;
      e.restPose = stance;
    }
    if (!emo) {
      e.restSince ?? (e.restSince = game.t);
      if (game.t - e.restSince >= 2000) {
        SWB.combat.resetRhythm(e);
      }
    }
  }
};

SWB.combat.trackRhythm = function (fight, exhaustedMs) {
  const bot = game.bot;
  const player = game.player;
  const a = fight.my;
  const l = a && (!a.resolved || game.t < a.t0 + a.w + BOT_STRIKE.strike + BOT_STRIKE.follow);
  SWB.combat.rest(
    fight.pA,
    player.stance,
    l || fight.guard || game.t < player.stunUntil || player.emo || fight.q?.length,
  );
  SWB.combat.rest(fight.bA, fight.botStance, bot.phase !== "idle" || fight.bGuard || fight.foeEmo || bot.queue.length);
  const tactics = fight.tactics;
  if (tactics && fight.pAtk.v < 1) {
    tactics.exhaustedMs += exhaustedMs;
  }
};

SWB.combat.noteDodge = function (fight, t, weak) {
  const n = t ? fight.bDef : fight.pDef;
  const a = t ? "botStep" : "playerStep";
  fight[a] = { at: game.t, weak: weak };
  if (weak) {
    n.last = game.t + 180;
  }
  const l = t ? fight.bA : fight.pA;
  if (l) {
    l.restSince = null;
  }
};
