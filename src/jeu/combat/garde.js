/* Garde : la lever, la casser, la recharger, pour toi et pour le bot */

SWB.combat.guardTick = function (fight, t) {
  const player = game.player;
  const n = joystick.id !== null && !joystick.moved && !joystick.dir;
  const a = n && joystick.pr > 0.62 && performance.now() - joystick.t0 > 50;
  const l = (n && (performance.now() - joystick.t0 > GUARD_HOLD.hold || a)) || guardKeyHeld;
  if (l && joystick.id !== null) {
    joystick.gd = true;
  }
  const r =
    (fight.guard || guardLevel(fight, "p") >= 0.01) &&
    game.mode === "play" &&
    fight.started &&
    !fight.over &&
    game.t >= player.stunUntil &&
    game.t >= (fight.guardLock || 0) &&
    player.stance === "center" &&
    !(fight.my && !fight.my.resolved && game.t - fight.my.t0 < (fight.my.w || BOT_STRIKE.wind) + BOT_STRIKE.strike);
  if (l && r && !fight.guard) {
    fight.parryAt = 0;
    fight.guard = { t0: game.t };
    fight.ps.guards = (fight.ps.guards || 0) + 1;
    if (player.emo && !player.emo.win) {
      player.emo = null;
    }
    try {
      SFX.move("center");
    } catch (err) {
      SWB.engine.reportIncident("combat.guardTick.1", err);
    }
  }
  if (fight.pG == null) {
    fight.pG = 1;
  }
  if (fight.guard && (!l || !r)) {
    if (!l && r && game.t - fight.guard.t0 >= PARRY.minHold) {
      fight.ps.attempts = (fight.ps.attempts || 0) + 1;
      fight.parryAt = game.t;
      const f = game.t < (fight.recover47 || 0) && !fight.aca;
      fight.parryWin = f ? Math.round(parryWindow(fight.pG) * 0.79) : parryWindow(fight.pG);
      if (
        f &&
        ((fight.pG = Math.max(0, fight.pG - 0.04)),
        (fight.ps.repeatParry47 = (fight.ps.repeatParry47 || 0) + 1),
        !fight.pG)
      ) {
        SWB.combat.guardBreak(fight);
        return;
      }
      fight.recover47 = game.t + 2300;
    }
    fight.guard = null;
    fight.pGOff = game.t;
    return;
  }
  if (!fight.guard) {
    if (fight.started && !fight.over && game.t - (fight.pGOff || 0) > GUARD.delay) {
      const f = fight.pG;
      fight.pG = Math.min(1, f + (SWB.combat.guardRegen(fight.pAtk) * t) / 1000);
      fight.ps.recovered50 = (fight.ps.recovered50 || 0) + fight.pG - f;
    }
    return;
  }
  const d = Math.min(fight.pG, (SWB.combat.guardDrain(game.t - fight.guard.t0) * t) / 1000);
  fight.ps.idle50 = (fight.ps.idle50 || 0) + d;
  fight.pG -= d;
  if (fight.pG <= 0) {
    SWB.combat.guardBreak(fight);
    return;
  }
  if (!fight.pAtk.free481) {
    fight.pAtk.v = Math.max(0, fight.pAtk.v - (t / 1000) * GUARD.drain);
  }
  fight.pAtk.last = game.t;
  if (fight.pAtk.v < 0.3 && fight.online) {
    fight.pGOff = game.t;
    fight.guard = null;
    fight.guardLock = game.t + GUARD_HOLD.lock;
    SWB.ui.fx("GARDE BRISÉE · PLUS D’ENDURANCE", viewW / 2, viewH * 0.62, COLORS.red, 20, 900);
  }
};

SWB.combat.guardBreak = function (fight) {
  SWB.ui.guardLoan(false, true);
  fight.ps.breaks = (fight.ps.breaks || 0) + 1;
  fight.pG = 0;
  fight.guard = null;
  fight.pGOff = game.t;
  fight.parryAt = 0;
  game.player.stunUntil = Math.max(game.player.stunUntil || 0, game.t + GUARD.stun);
  fight.guardLock = game.t + GUARD.stun + GUARD.lock;
  fight.ps.gBreak = (fight.ps.gBreak || 0) + 1;
  SWB.ui.fx("GARDE BRISÉE", viewW / 2, viewH * 0.56, COLORS.red, 26, 1000);
  game.shake = reducedMotion ? 0 : 7;
  try {
    SWB.engine.soundPlay("imp_heavy", { gain: 0.5, rate: 0.8 });
  } catch (err) {
    SWB.engine.reportIncident("combat.guardBreak.1", err);
  }
};

SWB.combat.guardHit = function (fight) {
  if (!fight.guard) return 1;
  if (fight.pG == null) {
    fight.pG = 1;
  }
  const t = guardDamageShare(fight.pG) * (game.t - fight.guard.t0 < 550 ? 0.74 : 1);
  const s = fight.pG;
  fight.pG = Math.max(0, fight.pG - (game.bot && game.bot.att === "upper" ? GUARD.hitUp : GUARD.hit));
  fight.ps.impact50 = (fight.ps.impact50 || 0) + s - fight.pG;
  fight.pGOff = game.t;
  if (fight.pG <= 0) {
    SWB.combat.guardBreak(fight);
    return t;
  }
  {
    SWB.combat.staminaUse(fight.pAtk, game.t - fight.guard.t0 < 550 ? 0.28 : 0.5);
    fight.ps.guarded = (fight.ps.guarded || 0) + 1;
    SWB.ui.fx(
      `GARDE ${Math.round(fight.pG * 100)} % · −${Math.round((1 - t) * 100)} %`,
      viewW / 2,
      viewH * 0.56,
      "#7fd6ff",
      22,
      700,
    );
    if (game.aca && /parade|paradev/.test(game.aca.id)) {
      SWB.ui.fx("LÂCHE UN PEU AVANT L’IMPACT", viewW / 2, viewH * 0.5, "#ff9a4d", 18, 900);
    }
    SWB.training.academyEvent("guard");
    try {
      SWB.engine.soundPlay("imp_light", { gain: 0.35, rate: 0.7 });
    } catch (err) {
      SWB.engine.reportIncident("combat.guardHit.1", err);
    }
    if (fight.pAtk.v < 0.3 && fight.online) {
      fight.pGOff = game.t;
      fight.guard = null;
      fight.guardLock = game.t + GUARD_HOLD.lock;
    }
    return t;
  }
  fight.guard = null;
  fight.guardLock = game.t + GUARD_HOLD.lock;
  SWB.ui.fx("GARDE TRAVERSÉE", viewW / 2, viewH * 0.56, COLORS.red, 22, 800);
  return 1;
};

SWB.combat.applyGuardFeint = function (fight) {
  return fight.guard
    ? ((fight.pG = Math.max(0, guardLevel(fight, "p") - GUARD.feint)),
      (fight.pGOff = game.t),
      fight.pG
        ? SWB.ui.fx("FEINTE · GARDE −10", viewW / 2, viewH * 0.58, "#ffb465", 18, 650)
        : SWB.combat.guardBreak(fight),
      true)
    : false;
};

SWB.combat.botGuardTick = function (fight, bot, s, n = 16) {
  const a = n / 1000;
  if (fight.acaGuard && fight.started && !fight.over && bot.phase === "idle") {
    if (fight.bGuard && game.t >= fight.bGuard.until) {
      fight.bGuard = null;
      fight.bGuardCd = game.t + 600;
    }
    if (!fight.bGuard && game.t >= (fight.bGuardCd || 0) && game.t >= fight.botOpen) {
      fight.bG = 1;
      fight.bGuard = { t0: game.t, until: game.t + 3200 };
    }
    return;
  }
  if (
    ((fight.train || fight.inf) && fight.train?.type !== "duel" && !fight.acaGuard) ||
    !fight.started ||
    fight.over ||
    fight.d.noGuard
  ) {
    fight.bGuard = null;
    return;
  }
  if (
    fight.d.rank &&
    fight.bGuard?.release <= game.t &&
    bot.phase === "idle" &&
    game.t < fight.bGuard.until &&
    game.t >= fight.botOpen
  ) {
    const d = game.t < (fight.bRecover47 || 0);
    fight.bGuard = null;
    fight.bGOff = game.t;
    fight.bGuardCd = game.t + BOT_GUARD.cd;
    fight.bParryUntil = game.t + Math.round(parryWindow(fight.bG) * (d ? 0.79 : 1));
    fight.bRecover47 = game.t + 2300;
    if (d) {
      fight.bG = Math.max(0, fight.bG - 0.04);
      if (!fight.bG) {
        fight.bParryUntil = 0;
        SWB.combat.botGuardBreak(fight);
      }
    }
    return;
  }
  if (fight.bGuard) {
    if (game.t >= fight.bGuard.until || bot.phase !== "idle" || game.t < fight.botOpen) {
      fight.bGuard = null;
      fight.bGOff = game.t;
      fight.bGuardCd = game.t + BOT_GUARD.cd;
      return;
    }
    if (s >= bot.dur - 60) {
      bot.dur = s + 120;
    }
    fight.bG = Math.max(0, guardLevel(fight, "b") - SWB.combat.guardDrain(game.t - fight.bGuard.t0) * a);
    fight.bAtk.v = Math.max(0, fight.bAtk.v - GUARD.drain * a);
    if (fight.bG <= 0) {
      SWB.combat.botGuardBreak(fight);
    }
    return;
  }
  if (fight.bG == null) {
    fight.bG = 1;
  }
  if (game.t - (fight.bGOff || 0) > GUARD.delay) {
    fight.bG = Math.min(1, fight.bG + SWB.combat.guardRegen(fight.bAtk) * a);
  }
  if (
    fight.bG < 0.15 ||
    bot.phase !== "idle" ||
    game.t < (fight.bGuardCd || 0) ||
    game.t < fight.botOpen ||
    fight.botStance !== "center" ||
    (!fight.d.rank && fight.bAtk.v < 1.5) ||
    game.t < (fight.bGuardNext || 0)
  )
    return;
  fight.bGuardNext = game.t + BOT_GUARD.every;
  const stia = fight.d.stia || 0;
  const r = game.t - (fight.lastPAtkT || -1e9) < 1600;
  if (
    Math.random() <
    (SWB.duel.underPressure(fight) ? 0.05 : 0) +
      SWB.duel.decisionWeight(fight, "guard", fight.d.guardP ?? 0.05 + 0.18 * stia) *
        (r ? 1.6 : 1) *
        SWB.duel.botCover(fight)
  ) {
    fight.bGuard = { t0: game.t, until: game.t + SWB.duel.chooseGuardTime(fight) };
    bot.dur = Math.max(bot.dur, s + 120);
  }
};

SWB.combat.botGuardBreak = function (fight) {
  SWB.ui.guardLoan(true, true);
  if (fight.bs) {
    fight.bs.breaks = (fight.bs.breaks || 0) + 1;
  }
  fight.bG = 0;
  fight.bGuard = null;
  fight.bGOff = game.t;
  fight.bGuardCd = game.t + GUARD.stun + GUARD.lock;
  fight.botOpen = Math.max(fight.botOpen || 0, game.t + GUARD.stun);
  fight.botOpenMul = Math.max(fight.botOpenMul || 1, 1.2);
  const foePosition = SWB.duel.foePosition();
  SWB.ui.fx("GARDE BRISÉE", foePosition.x, foePosition.y - 30, COLORS.gold, 26, 1000);
};

SWB.combat.drawBotGuard = function (pen) {
  const fight = game.vs;
  if (!fight || !fight.bGuard || game.game !== "vs") return;
  const playerGeometry = SWB.engine.playerGeometry();
  const botFrame = SWB.engine.botFrame(playerGeometry);
  const ratio = clamp((game.t - fight.bGuard.t0) / 140, 0, 1);
  if (hasRageAura(fight.look)) {
    const p = botFrame.x + fight.fst.ox;
    const c = botFrame.hy + fight.fst.oy + botFrame.u * 1.3;
    SWB.emotes.drawRageShield(pen, p, c, botFrame.u * 1.35, guardLevel(fight, "b"), ratio, botFrame.u);
    return;
  }
  const label = () => {
    pen.font = `700 ${Math.round(Math.max(12, botFrame.u * 0.36))}px "Barlow Condensed", "Arial Narrow", sans-serif`;
    pen.textAlign = "center";
    pen.fillStyle = mecWorn(fight.look) ? mecInk.text : "#7fd6ff";
    pen.lineWidth = Math.max(2.5, botFrame.u * 0.09);
    pen.lineJoin = "round";
    pen.strokeStyle = "rgba(8,14,28,.8)";
    pen.strokeText(SWB.catalog.translate("GARDE"), x, botFrame.hy + fight.fst.oy - botFrame.u * 1.55);
    pen.fillText(SWB.catalog.translate("GARDE"), x, botFrame.hy + fight.fst.oy - botFrame.u * 1.55);
  };
  const x = botFrame.x + fight.fst.ox;
  if (fight.look?.mec) {
    /* son bouclier est dessiné avec lui (mecca-poings.js) */
    pen.save();
    pen.globalAlpha = 0.85 * ratio;
    label();
    pen.restore();
    return;
  }
  const y = botFrame.hy + fight.fst.oy + botFrame.u * 1.3;
  const radiusX = botFrame.u * 1.35 * (0.85 + 0.15 * ratio);
  const f = 0.75 + 0.25 * Math.sin(game.t / 120);
  pen.save();
  pen.globalAlpha = 0.85 * ratio;
  const gradient = pen.createRadialGradient(x, y, radiusX * 0.3, x, y, radiusX);
  gradient.addColorStop(0, "rgba(127,214,255,0)");
  gradient.addColorStop(1, "rgba(127,214,255,0.32)");
  pen.fillStyle = gradient;
  pen.beginPath();
  pen.ellipse(x, y, radiusX, radiusX * 1.15, 0, 0, Math.PI * 2);
  pen.fill();
  pen.strokeStyle = "#7fd6ff";
  pen.lineWidth = Math.max(2, botFrame.u * 0.08) * f;
  pen.shadowColor = "#7fd6ff";
  pen.shadowBlur = 10;
  pen.beginPath();
  pen.ellipse(x, y, radiusX, radiusX * 1.15, 0, Math.PI * 0.05, Math.PI * 0.95);
  pen.stroke();
  pen.shadowBlur = 0;
  label();
  pen.restore();
};

SWB.combat.drawGuard = function (pen, body, player) {
  const fight = game.vs;
  if (!fight || !fight.guard || game.game !== "vs") return;
  const guardLevel2 = guardLevel(fight, "p");
  const ratio = clamp((game.t - fight.guard.t0) / 140, 0, 1);
  const x = body.x + player.ox;
  const y = body.y + player.oy + body.u * 0.25;
  const radius = body.u * 1.25 * (0.85 + 0.15 * ratio);
  const whole = OUTFITS[save.equip.outfit]?.whole;
  if (whole) {
    /* son bouclier est dessiné avec lui (mecca-poings.js) */
    pen.save();
    pen.font = `700 ${Math.round(Math.max(11, body.u * 0.32))}px "Barlow Condensed", "Arial Narrow", sans-serif`;
    pen.textAlign = "center";
    pen.fillStyle = guardLevel2 > 0.5 ? mecTint(whole.look.mec).text : guardLevel2 > 0.3 ? "#ffd23f" : "#ff6a5f";
    pen.fillText(`GARDE ${Math.round(guardLevel2 * 100)} %`, x, y - radius - 6);
    pen.restore();
    return;
  }
  if (hasRageAura(SWB.engine.look())) {
    SWB.emotes.drawRageShield(pen, x, y, radius, guardLevel2, ratio, body.u);
    pen.save();
    pen.font = `700 ${Math.round(Math.max(11, body.u * 0.32))}px "Barlow Condensed", "Arial Narrow", sans-serif`;
    pen.textAlign = "center";
    pen.fillStyle = "#ff3a4a";
    pen.fillText(`GARDE ${Math.round(guardLevel2 * 100)} %`, x, y - radius - 6);
    pen.restore();
    return;
  }
  pen.save();
  pen.globalAlpha = 0.25 + 0.55 * guardLevel2 * ratio;
  const gradient = pen.createRadialGradient(x, y, radius * 0.4, x, y, radius);
  gradient.addColorStop(0, "rgba(127,214,255,0)");
  gradient.addColorStop(1, `rgba(127,214,255,${0.35 * guardLevel2})`);
  pen.fillStyle = gradient;
  pen.beginPath();
  pen.arc(x, y, radius, Math.PI * 1.08, Math.PI * 1.92);
  pen.lineTo(x, y);
  pen.closePath();
  pen.fill();
  pen.strokeStyle = guardLevel2 > 0.5 ? "#7fd6ff" : guardLevel2 > 0.3 ? "#ffd23f" : "#ff6a5f";
  pen.lineWidth = Math.max(2, body.u * 0.09);
  pen.setLineDash(guardLevel2 < 0.35 ? [body.u * 0.25, body.u * 0.18] : []);
  pen.beginPath();
  pen.arc(x, y, radius, Math.PI * 1.08, Math.PI * 1.92);
  pen.stroke();
  pen.setLineDash([]);
  pen.globalAlpha = 1;
  pen.font = `700 ${Math.round(Math.max(11, body.u * 0.32))}px "Barlow Condensed", "Arial Narrow", sans-serif`;
  pen.textAlign = "center";
  pen.fillStyle = pen.strokeStyle;
  pen.fillText(`GARDE ${Math.round(guardLevel2 * 100)} %`, x, y - radius - 6);
  pen.restore();
};

SWB.combat.guardRegen = function (stamina) {
  const t = Math.floor(stamina.v);
  return t >= 9 ? 0.045 : t >= 7 ? 0.035 : t >= 5 ? 0.025 : t >= 3 ? 0.015 : 0.01;
};

SWB.combat.guardDrain = function (e) {
  return GUARD.hold + Math.min(0.035, Math.max(0, e - 3000) * 0.000007);
};

const hasRageAura = (look) =>
  !!(!plainAuras() && SWB.render.auraIntensity() && look && look.aura && look.aura.style === "rageastral");

const guardDamageShare = (level) => 0.5 + 0.3 * (1 - clamp(level, 0, 1));

const parryWindow = (o) => Math.round(90 + 50 * clamp(o, 0, 1));
