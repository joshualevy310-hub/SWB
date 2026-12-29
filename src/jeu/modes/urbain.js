/* Mode Urbain : vagues d'ennemis, bonus et événements */

SWB.combat.waveList = function (e) {
  if (game.boss) return ["__boss"];
  if (game.free) return game.free.lineup.slice(0, game.free.n);
  if (e <= WAVES.length) return WAVES[e - 1];
  /* chaque type spécial une fois au plus : un seul Peureux, sinon personne ne serait jamais « le dernier » */
  const pick = (list) => list.splice(Math.floor(Math.random() * list.length), 1)[0];
  const specials = Object.keys(SPECIAL_TYPES);
  const wave = Array.from({ length: specialsInWave(e) }, () => pick(specials));
  while (wave.length < 4) wave.push(REGULAR_CROWD[Math.floor(Math.random() * REGULAR_CROWD.length)]);
  return Array.from({ length: 4 }, () => pick(wave));
};

/* le Peureux se cache tant qu'un autre que lui tient debout */
SWB.combat.isHiding = (enemy) =>
  !!enemy.T.coward && !enemy.ko && standingEnemies().some((one) => one !== enemy && !one.T.coward);

/* celui derrière qui il se cache : le plus proche encore debout */
SWB.combat.coverFor = (enemy) =>
  standingEnemies()
    .filter((one) => !one.T.coward)
    .reduce((a, b) => (Math.abs(b.slot - enemy.slot) < Math.abs(a.slot - enemy.slot) ? b : a));

/* la place de chacun dans la rue, en part de la largeur */
SWB.combat.enemyHome = (enemy) => {
  if (!SWB.combat.isHiding(enemy)) return enemy.slot;
  const cover = SWB.combat.coverFor(enemy);
  return cover.slot + (enemy.slot < cover.slot ? -0.125 : 0.125) * cover.T.sc;
};

SWB.combat.urbanParams = function () {
  const urbanParamsBase = SWB.combat.urbanParamsBase();
  if (isBeginner() && !game.free && !game.boss) {
    urbanParamsBase.mul *= 1.3;
    urbanParamsBase.open += 150;
  }
  return urbanParamsBase;
};

SWB.combat.urbanParamsBase = function () {
  if (game.boss)
    return { mul: 1, open: game.boss.rage ? 360 : 460, gap: 200, maxAtk: 1, strike: game.boss.rage ? 135 : 150 };
  if (game.free) {
    const freeSpeed = FREE_SPEEDS[game.free.speed] || 1;
    return {
      mul: freeSpeed,
      open: 650,
      gap: Math.max(130, 300 * freeSpeed),
      maxAtk: game.free.maxAtk,
      strike: Math.max(110, 170 * Math.min(1, freeSpeed + 0.15)),
    };
  }
  const wave = game.wave;
  return {
    mul: Math.max(0.5, 1 - (wave - 1) * 0.06),
    open: Math.max(420, 720 - (wave - 1) * 35),
    gap: Math.max(160, 340 - (wave - 1) * 25),
    maxAtk: wave <= 2 ? 1 : wave <= 5 ? 2 : 3,
    strike: Math.max(120, 170 - Math.max(0, wave - 5) * 8),
  };
};

SWB.combat.urbanFixedWind = function (e, t, s) {
  const n = game.modRun ? +modSettings().uSpeed : 0;
  if (!n) return {};
  const wind = Math.max(60, 820 / n);
  const l = wind / e;
  return { wind: wind, strike: Math.max(60, t * l), idle: Math.max(25, s * l) };
};

SWB.combat.urbanStreak = function () {
  let e = Math.max(0, (game.streak || 0) - (game.uBonus || 0));
  if (game.uResetAt != null) {
    const t = (game.uResetBase || 0) + (e - game.uResetAt) * ((game.modRun && +modSettings().resetK) || 2);
    if (t >= e) {
      game.uResetAt = null;
    } else {
      e = Math.max(0, t);
    }
  }
  return e;
};

SWB.combat.trapped = function (e, t) {
  const player = game.player;
  SWB.combat.styleFeint(true);
  SFX.trap();
  SWB.ui.unlock("piege");
  if (coachHint("cFeint")) {
    SWB.ui.fx(
      "C’ÉTAIT UNE FEINTE : RESTE IMMOBILE",
      viewW / 2,
      viewH * 0.31,
      "#7fe9ff",
      Math.min(20, viewW * 0.045),
      1700,
    );
  }
  player.stunUntil = game.t + (game.game === "vs" ? TRAP_STUN_MS : 450);
  player.stance = "center";
  player.held = false;
  SWB.combat.paintPad();
  if (game.game === "classic") {
    game.hp -= 6;
    game.streak = 0;
    SWB.ui.fx("PIÉGÉ · -6", e, t, COLORS.red, 26);
    if (game.hp <= 0) {
      game.hp = 0;
      SWB.combat.gameOver();
    }
  } else {
    SWB.ui.fx(game.game === "vs" ? "PIÉGÉ · PARALYSÉ" : "PIÉGÉ · SONNÉ", e, t, COLORS.red, 26);
  }
};

SWB.combat.feintReveal = function () {
  if (game.tuto) return SWB.training.tutorialFeint();
  const bot = game.bot;
  const playerGeometry = SWB.engine.playerGeometry();
  const s = playerGeometry.bfy - playerGeometry.bu * 4.6;
  if (bot.trapped) {
    SWB.combat.trapped(playerGeometry.bx, s);
  } else {
    game.feintsRead++;
    SFX.coin();
    SWB.progress.addDaily("feints");
    SWB.combat.styleFeint(false);
    if (game.game === "classic") {
      game.score += 5;
    }
    SWB.ui.fx("LU !", playerGeometry.bx, s, COLORS.gold, 26);
    SWB.ui.checkRun();
  }
  SWB.ui.hud();
};

SWB.combat.spawnWave = function (e) {
  game.wave = e;
  SWB.chests.modeChestWatch();
  if (!game.free && !game.boss && !game.skipped42) {
    SWB.progress.addDaily("wave", e);
  }
  const waveList = SWB.combat.waveList(e);
  const wavePosition = WAVE_POSITIONS[waveList.length];
  game.enemies = waveList.map((n, index) => {
    const enemy = n === "__boss" ? game.boss.T : ENEMY_TYPES[n];
    const slot = wavePosition[index];
    return {
      type: n,
      T: enemy,
      slot: slot,
      xf: slot < 0.5 ? -0.25 : 1.25,
      hp: enemy.hp,
      phase: "idle",
      start: game.t,
      dur: 1300 + index * 500,
      att: null,
      side: 1,
      strike: 170,
      openUntil: 0,
      openGrade: "normal",
      evadeAt: -1e9,
      evadeDir: 1,
      ko: false,
      koT: 0,
      flashUntil: 0,
      dodged: false,
      feint: false,
      trapped: false,
      impactAt: 0,
      chainLeft: 0,
      back: enemy.coward ? 1 : 0, // en retrait : 0 devant, 1 caché
      behind: !!enemy.coward,
      bob: Math.random() * 6,
      ...SWB.combat.urbanStyle(e),
    };
  });
  if ((e === 1 || e % 5 === 0 || game.boss) && !game.free) {
    for (const enemy of game.enemies) {
      enemy.dur += 2400;
    }
    if (e === 1) {
      game.player.emo = SWB.duel.myEntree();
    }
  }
  SFX.wave();
  SWB.ui.fx(
    game.boss ? game.boss.B.name.toUpperCase() : game.free ? "MODE LIBRE" : `VAGUE ${e}`,
    viewW / 2,
    viewH * 0.16 + (game.boss ? 30 : 0),
    game.boss ? COLORS.gold : COLORS.text,
    44,
    1300,
  );
  if (!game.boss) {
    SWB.ui.fx(`${waveList.length} CONTRE 1`, viewW / 2, viewH * 0.16 + 42, COLORS.gold, 26, 1300);
  }
  /* la première fois qu'on croise un type spécial, on dit qui c'est */
  const newcomer = !game.boss && !game.free && WAVES[e - 1]?.find((type) => SPECIAL_TYPES[type]);
  if (newcomer) {
    const { title, tip } = SPECIAL_TYPES[newcomer];
    const tone = SWB.render.streetStyle(newcomer).tone;
    SWB.ui.fx(title, viewW / 2, viewH * 0.16 + 80, tone, 30, 2600);
    SWB.ui.fx(tip, viewW / 2, viewH * 0.16 + 108, COLORS.text, 18, 2600);
  }
  SWB.ui.hud();
};

SWB.combat.urbanStyle = function (t) {
  if ((t === 1 || t % 5 === 0 || game.boss) && !game.free) {
    const list = ["en-gants", "en-echauffe", "en-cote", "en-ciel", "en-salto"].concat(
      game.boss || t >= 10 ? ["en-teleport", "en-aura"] : [],
    );
    const r = list[Math.floor(Math.random() * list.length)];
    if (EMOTES[r]) return { emo: { id: r, t0: game.vt } };
  }
  return {};
};

SWB.combat.enemyPhase = function (enemy, phase, s) {
  enemy.phase = phase;
  enemy.start = game.t;
  enemy.dur = s;
  if (phase === "windup") {
    enemy.wind = s;
  }
};

/* ce que l'ennemi va tenter : un enchaînement, une feinte ou un coup simple */
SWB.combat.planAttack = function (enemy) {
  const combo = SWB.combat.comboLen(enemy);
  return { combo, feint: combo === 1 && Math.random() < enemy.T.feint };
};

SWB.combat.tryAttack = function (enemy) {
  const urbanParams = SWB.combat.urbanParams();
  const others = standingEnemies().filter((one) => one !== enemy);
  const attackers = others.filter((one) => one.phase === "windup" || one.phase === "strike");
  const chained = enemy.chainLeft > 0;
  if (!chained) {
    enemy.plan ??= SWB.combat.planAttack(enemy);
    const { feint } = enemy.plan;
    /* une feinte attend que la rue soit calme, et les autres lui laissent son tour : esquiver l'un ne doit jamais te faire piéger par l'autre */
    const wait = feint
      ? attackers.length > 0 || others.some((one) => one.chainLeft > 0)
      : attackers.length >= urbanParams.maxAtk || others.some((one) => one.plan?.feint && one.phase === "idle");
    if (wait) {
      enemy.dur += feint ? 40 : 120;
      return;
    }
  }
  const att = attacksForPosition(enemy.slot)[Math.floor(Math.random() * 4)];
  let wind = chained
    ? Math.max(260, enemy.T.wind * urbanParams.mul * 0.62)
    : enemy.T.wind * urbanParams.mul * randomBetween(0.85, 1.15);
  /* le Profiteur traîne plus ou moins longtemps, puis accélère toujours pareil */
  if (enemy.T.snap) wind = enemy.T.snap + Math.max(180, wind - enemy.T.snap) * randomBetween(0.7, 1.9);
  const strike = urbanParams.strike;
  const impactAt = game.t + wind + strike;
  /* pendant une feinte, on ne peut partir que pour frapper bien après elle */
  const tooClose = (one) =>
    one.feint ? impactAt < one.start + one.dur + FEINT_MARGIN_MS : Math.abs(one.impactAt - impactAt) < urbanParams.gap;
  if (attackers.some(tooClose)) {
    enemy.dur += chained ? 60 : 120;
    return;
  }
  if (chained) enemy.chainLeft--;
  else {
    const { combo } = enemy.plan;
    enemy.chainLeft = combo - 1;
    if (combo > 1) {
      const enemyFrame = SWB.combat.enemyFrame(SWB.engine.playerGeometry(), enemy);
      SWB.ui.fx(
        `COMBO x${combo}`,
        enemyFrame.x,
        enemyFrame.hy - enemyFrame.u * 1.7,
        COLORS.red,
        Math.max(14, enemyFrame.u * 0.4),
        700,
      );
    }
  }
  Object.assign(enemy, {
    att: att,
    side: SWB.combat.sideFor(att, enemy.slot),
    strike: strike,
    impactAt: impactAt,
    feint: enemy.plan.feint,
    trapped: false,
    dodged: false,
  });
  SWB.combat.enemyPhase(enemy, "windup", wind);
};

/* son tour est fini : il lâche la scène et réfléchira à la suite */
SWB.combat.endPlan = function (enemy) {
  enemy.plan = null;
  enemy.chainLeft = 0;
};

SWB.combat.enemyFrame = function (playerGeometry, enemy) {
  const back = enemy.back || 0;
  const s = playerGeometry.eu * enemy.T.sc * (1 - 0.08 * back);
  const n = (game.t - (enemy.evadeAt || -1e9)) / 420;
  const a = n >= 0 && n < 1 ? Math.sin(n * Math.PI) * s * 1.3 * enemy.evadeDir : 0;
  /* le Peureux tremble */
  const shiver = back && !reducedMotion ? Math.sin(game.vt / 26) * s * 0.025 * back : 0;
  const l = enemy.xf * viewW + Math.sin(game.vt / 450 + enemy.bob) * s * 0.12 + a + shiver;
  const efy = (playerGeometry.efy || playerGeometry.bfy) - 0.28 * s * back;
  const guard = SWB.render.streetStyle(enemy.type)?.guard;
  return { u: s, x: l, fy: efy, hip: efy - 1.6 * s, neck: efy - 3 * s, hy: efy - 3.55 * s, guard };
};

SWB.combat.resolveUrban = function (enemy) {
  const player = game.player;
  const attack = ATTACKS[enemy.att];
  const playerGeometry = SWB.engine.playerGeometry();
  const urbanParams = SWB.combat.urbanParams();
  const phx = playerGeometry.phx;
  const r = playerGeometry.phy - playerGeometry.pu * 1.4;
  if (SWB.render.clearsStrike(player, attack)) {
    enemy.dodged = true;
    const grade = SWB.ui.grade(game.t - player.inputAt, enemy.strike, enemy.wind);
    const f = grade === "just" || grade === "perfect";
    game.dodgeGrades[grade]++;
    game.dodgeLeads.push(Math.round(game.t - player.inputAt));
    game.streak++;
    game.dodges++;
    if (f) {
      game.perfects++;
    }
    if (grade === "just") {
      game.justs = (game.justs || 0) + 1;
      if (game.justs >= 10) {
        SWB.ui.unlock("just10");
      }
      if (game.justs >= 25) {
        SWB.ui.unlock("just25");
      }
    }
    SWB.ui.flowDodge();
    SWB.progress.addDaily("dodges");
    if (grade === "just") {
      SWB.progress.addDaily("just");
    }
    if (f) {
      SWB.progress.addDaily("perfect");
    }
    SWB.combat.eventAdd("bdodge");
    if (!(enemy.chainLeft > 0) && !(game.free && !game.free.counter) && !(enemy.T.strict && !f)) {
      /* caché, il ne s'ouvre pas : pas de « ! », et ton contre passerait dans le vide */
      enemy[SWB.combat.isHiding(enemy) ? "fleeUntil" : "openUntil"] = game.t + urbanParams.open;
      enemy.openGrade = grade;
    }
    /* le Profiteur saute sur l'occasion : tu viens d'esquiver quelqu'un d'autre */
    for (const one of standingEnemies())
      if (one !== enemy && one.T.snap && one.phase === "idle" && Math.random() < 0.6)
        one.dur = Math.min(one.dur, game.t - one.start + 90);
    const score = (grade === "just" ? 20 : f ? 15 : grade === "early" ? 5 : 10) * (1 + Math.floor(game.streak / 5));
    game.score += score;
    SWB.combat.dodgeFeedback(grade);
    const p = {
      just: ["JUSTESSE", "#ff7a5f", 30],
      perfect: ["PARFAIT", COLORS.gold, 28],
      normal: ["ESQUIVÉ", COLORS.text, 24],
      early: ["TROP TÔT", COLORS.muted, 22],
    }[grade];
    SWB.ui.fx(p[0], phx, r, p[1], p[2], 650);
    SWB.ui.checkRun();
  } else SWB.combat.takeHit(enemy.att, enemy.T.dmg, phx, r);
  SWB.ui.hud();
};

SWB.combat.scytheState = function (playerGeometry, player, body) {
  const scythe = game.scythe;
  if (!scythe) return null;
  const a = Math.max(0, game.t - scythe.t0);
  if (a > SCYTHE_TOTAL_MS) return null;
  const enemy = scythe.e;
  const enemyFrame = SWB.combat.enemyFrame(playerGeometry, enemy);
  const side = scythe.side;
  const point = { x: body.x + player.ox + side * body.u * 0.3, y: body.y + player.oy + body.u * 0.75 };
  const u = enemyFrame.hy + enemyFrame.u * 0.25;
  const p = Math.max(viewW * 0.42, enemyFrame.u * 6);
  const c = enemyFrame.x - side * p;
  const h = enemyFrame.x + side * p * 0.7;
  const path = (x) => ({
    x: lerp(c, h, x),
    y: u - Math.sin(x * Math.PI) * enemyFrame.u * 0.9 + (1 - x) * enemyFrame.u * 0.6,
  });
  const point2 = { x: point.x - side * body.u * 1.6, y: point.y - body.u * 2.9 };
  let point3;
  let v = 0;
  if (a < SCYTHE_RAISE_MS) {
    const x = a / SCYTHE_RAISE_MS;
    const k = 1 - Math.pow(1 - x, 2);
    const point = path(0);
    point3 = { x: lerp(point2.x, point.x, k), y: lerp(point2.y, point.y, k) - Math.sin(x * Math.PI) * body.u * 0.8 };
  } else if (a < SCYTHE_RAISE_MS + SCYTHE_SWEEP_MS) {
    const x = (a - SCYTHE_RAISE_MS) / SCYTHE_SWEEP_MS;
    v = x * x * (3 - 2 * x);
    point3 = path(v);
  } else {
    const x = Math.min(
      1,
      (a - SCYTHE_RAISE_MS - SCYTHE_SWEEP_MS) / (SCYTHE_TOTAL_MS - SCYTHE_RAISE_MS - SCYTHE_SWEEP_MS),
    );
    const k = 1 - Math.pow(1 - x, 3);
    const point2 = path(1);
    const point4 = { x: point.x + side * body.u * 1.6, y: point.y - body.u * 2.6 };
    v = 1;
    point3 = { x: lerp(point2.x, point4.x, k * k), y: lerp(point2.y, point4.y, k * k) };
  }
  const point4 = { x: point.x + (point.x - point3.x) * 0.08, y: point.y + (point.y - point3.y) * 0.08 + body.u * 0.3 };
  const grip = { x: lerp(point4.x, point3.x, 0.12), y: lerp(point4.y, point3.y, 0.12) };
  const arm = a < SCYTHE_TOTAL_MS - 180 ? 1 : Math.max(0, (SCYTHE_TOTAL_MS - a) / 180);
  return {
    k: a,
    q: v,
    C: point,
    tip: point3,
    butt: point4,
    grip: grip,
    arm: arm,
    hand: -side,
    sd: side,
    f: enemyFrame,
    e: enemy,
    path: path,
    alpha: a < SCYTHE_TOTAL_MS - 220 ? 1 : Math.max(0, (SCYTHE_TOTAL_MS - a) / 220),
  };
};

SWB.combat.drawScytheBlade = function (pen, x, y, angle, a, l, r) {
  pen.save();
  pen.translate(x, y);
  pen.rotate(angle);
  if (l) {
    pen.scale(1, -1);
  }
  pen.beginPath();
  pen.moveTo(0, -a * 0.05);
  pen.quadraticCurveTo(a * 0.25, -a * 0.62, a * 0.95, -a * 0.5);
  pen.quadraticCurveTo(a * 0.4, -a * 0.42, a * 0.02, a * 0.08);
  pen.closePath();
  const gradient = pen.createLinearGradient(0, 0, a * 0.9, -a * 0.5);
  gradient.addColorStop(0, "#3a4252");
  gradient.addColorStop(0.45, "#9aa6b8");
  gradient.addColorStop(1, "#eef3f8");
  pen.fillStyle = gradient;
  pen.strokeStyle = COLORS.ink;
  pen.lineWidth = Math.max(1.5, a * 0.035);
  pen.fill();
  pen.stroke();
  pen.globalCompositeOperation = "lighter";
  pen.shadowColor = "#5cff9d";
  pen.shadowBlur = a * 0.25;
  pen.strokeStyle = "rgba(160,255,200,0.9)";
  pen.lineWidth = Math.max(1, a * 0.03);
  pen.beginPath();
  pen.moveTo(a * 0.05, a * 0.04);
  pen.quadraticCurveTo(a * 0.42, -a * 0.4, a * 0.95, -a * 0.5);
  pen.stroke();
  pen.restore();
};

SWB.combat.drawScytheSwing = function (pen, playerGeometry, player, body) {
  const scytheState = SWB.combat.scytheState(playerGeometry, player, body);
  if (!scytheState) return;
  const { k: l, sd: r, f: body2 } = scytheState;
  const f = body.u;
  if (!game.scythe.hit && l >= SCYTHE_HIT_MS) {
    game.scythe.hit = true;
    try {
      if (!SWB.engine.soundPlay("imp_heavy", { gain: 0.9 })) {
        SFX.crit();
      }
    } catch (err) {
      SWB.engine.reportIncident("combat.drawScytheSwing.1", err);
    }
    try {
      SFX.ko();
    } catch (err) {
      SWB.engine.reportIncident("combat.drawScytheSwing.2", err);
    }
    game.shake = reducedMotion ? 0 : 16;
    game.flash = Math.max(game.flash || 0, 0.35);
    SWB.ui.fx("FAUCHÉ !", body2.x, body2.hy - body2.u * 1.9, "#7dffb0", 34, 1100);
  }
  pen.save();
  if (l >= SCYTHE_RAISE_MS) {
    const u =
      l < SCYTHE_RAISE_MS + SCYTHE_SWEEP_MS ? 1 : Math.max(0, 1 - (l - SCYTHE_RAISE_MS - SCYTHE_SWEEP_MS) / 320);
    const p = scytheState.q;
    const c = Math.max(0, p - 0.55);
    const h = 24;
    const list = [];
    for (let i = 0; i <= h; i++) list.push(scytheState.path(lerp(c, p, i / h)));
    pen.globalCompositeOperation = "lighter";
    pen.lineCap = "round";
    for (const [b, y] of [
      [body2.u * 1.6, "rgba(40,255,140,"],
      [body2.u * 0.8, "rgba(150,255,200,"],
      [body2.u * 0.25, "rgba(255,255,255,"],
    ])
      for (let i = 1; i <= h; i++) {
        const A = i / h;
        pen.strokeStyle = y + 0.8 * A * A * u + ")";
        pen.lineWidth = Math.max(1, b * A);
        pen.beginPath();
        pen.moveTo(list[i - 1].x, list[i - 1].y);
        pen.lineTo(list[i].x, list[i].y);
        pen.stroke();
      }
    pen.globalCompositeOperation = "source-over";
  }
  {
    pen.globalAlpha = scytheState.alpha;
    const angle = Math.atan2(scytheState.tip.y - scytheState.butt.y, scytheState.tip.x - scytheState.butt.x);
    const p = -Math.sin(angle);
    const c = Math.cos(angle);
    const h = f * 0.13;
    const g = Math.max(1.5, body2.u * 0.07);
    pen.beginPath();
    pen.moveTo(scytheState.butt.x + p * h, scytheState.butt.y + c * h);
    pen.lineTo(scytheState.tip.x + p * g, scytheState.tip.y + c * g);
    pen.lineTo(scytheState.tip.x - p * g, scytheState.tip.y - c * g);
    pen.lineTo(scytheState.butt.x - p * h, scytheState.butt.y - c * h);
    pen.closePath();
    const gradient = pen.createLinearGradient(
      scytheState.butt.x + p * h,
      scytheState.butt.y + c * h,
      scytheState.butt.x - p * h,
      scytheState.butt.y - c * h,
    );
    gradient.addColorStop(0, "#7a5530");
    gradient.addColorStop(0.5, "#4a2f17");
    gradient.addColorStop(1, "#22150a");
    pen.fillStyle = gradient;
    pen.strokeStyle = COLORS.ink;
    pen.lineWidth = Math.max(1.5, f * 0.04);
    pen.fill();
    pen.stroke();
    const y = Math.max(body2.u * 2.2, f * 0.9) * (1 + 0.6 * Math.max(0, 1 - scytheState.q * 1.5));
    SWB.combat.drawScytheBlade(
      pen,
      scytheState.tip.x,
      scytheState.tip.y,
      angle + (Math.PI / 2) * r * 0.15,
      y,
      !(r < 0),
      game.vt,
    );
    pen.globalAlpha = 1;
  }
  if (l >= SCYTHE_HIT_MS) {
    const u = Math.min(1, (l - SCYTHE_HIT_MS) / 420);
    const x2 = body2.x + r * body2.u * 0.6 * u;
    const y2 = body2.hy;
    pen.globalCompositeOperation = "lighter";
    const gradient = pen.createRadialGradient(x2, y2, 0, x2, y2, body2.u * (1 + u * 3));
    gradient.addColorStop(0, `rgba(220,255,235,${0.9 * (1 - u)})`);
    gradient.addColorStop(0.4, `rgba(60,255,150,${0.55 * (1 - u)})`);
    gradient.addColorStop(1, "rgba(60,255,150,0)");
    pen.fillStyle = gradient;
    pen.fillRect(x2 - body2.u * 4, y2 - body2.u * 4, body2.u * 8, body2.u * 8);
    pen.strokeStyle = `rgba(190,255,215,${0.9 * (1 - u)})`;
    pen.lineWidth = Math.max(1.5, body2.u * 0.14 * (1 - u));
    pen.beginPath();
    pen.ellipse(x2, y2, body2.u * (0.4 + u * 2.6), body2.u * (0.15 + u * 0.9), r * 0.25, 0, Math.PI * 2);
    pen.stroke();
    const random = SWB.combat.mulberry32(13);
    for (let i = 0; i < 16; i++) {
      const P = (random() - 0.5) * 2.2 + (r > 0 ? 0 : Math.PI);
      const x = body2.u * (1.2 + random() * 2.4) * u;
      const x3 = x2 + Math.cos(P) * x;
      const y = y2 + Math.sin(P) * x * 0.6 + u * u * body2.u;
      pen.fillStyle = i % 3 ? "#7dffb0" : "#ffffff";
      pen.globalAlpha = 1 - u;
      pen.fillRect(x3, y, Math.max(1.5, body2.u * 0.1), Math.max(1.5, body2.u * 0.1));
    }
    pen.globalAlpha = 1;
    const b = Math.min(1, (l - SCYTHE_HIT_MS) / 480);
    const y = body.x + player.ox;
    const v = body.y + player.oy + body.u * 1.4;
    const A = b * b * (3 - 2 * b);
    if (b >= 1 && !game.scythe.fed) {
      game.scythe.fed = true;
      game.souls = Math.min(12, (game.souls || 0) + 1);
      game.soulPulse = game.vt;
      if (hasScytheAura()) {
        SWB.ui.fx(
          game.souls >= 12 ? "AURA RASSASIÉE" : `ÂME +1 · ${game.souls}/12`,
          y,
          v - body.u * 3.2,
          "#7dffb0",
          22,
          900,
        );
      }
    }
    if (b < 1) {
      const lerp2 = lerp(body2.x, y, A);
      const y2 = lerp(body2.hy - body2.u * 0.5, v, A) - Math.sin(b * Math.PI) * body.u * 1.1;
      const lerp3 = lerp(body2.u * 0.7, body.u * 0.5, A);
      pen.globalCompositeOperation = "lighter";
      pen.strokeStyle = `rgba(120,255,180,${0.6 * Math.sin(b * Math.PI)})`;
      pen.lineWidth = Math.max(2, lerp3 * 0.5);
      pen.lineCap = "round";
      {
        const L = Math.max(0, b - 0.18);
        const R = L * L * (3 - 2 * L);
        pen.beginPath();
        pen.moveTo(lerp(body2.x, y, R), lerp(body2.hy - body2.u * 0.5, v, R) - Math.sin(L * Math.PI) * body.u * 1.1);
        pen.lineTo(lerp2, y2);
        pen.stroke();
      }
      pen.globalAlpha = Math.min(1, 0.4 + Math.sin(b * Math.PI));
      const gradient = pen.createRadialGradient(lerp2, y2, 0, lerp2, y2, lerp3 * 2);
      gradient.addColorStop(0, "rgba(230,255,240,1)");
      gradient.addColorStop(0.5, "rgba(80,255,150,0.7)");
      gradient.addColorStop(1, "rgba(20,160,80,0)");
      pen.fillStyle = gradient;
      pen.beginPath();
      pen.arc(lerp2, y2, lerp3, 0, Math.PI * 2);
      pen.moveTo(lerp2 - lerp3, y2);
      pen.quadraticCurveTo(
        lerp2 - lerp3 * 0.4,
        y2 + lerp3 * 2.6,
        lerp2 + Math.sin(game.vt / 90) * lerp3 * 0.6,
        y2 + lerp3 * 3.2,
      );
      pen.quadraticCurveTo(lerp2 + lerp3 * 0.4, y2 + lerp3 * 1.8, lerp2 + lerp3, y2);
      pen.fill();
      pen.globalCompositeOperation = "source-over";
      pen.fillStyle = "rgba(0,40,20,0.8)";
      for (const side of [-1, 1]) {
        pen.beginPath();
        pen.arc(lerp2 + side * lerp3 * 0.35, y2 - lerp3 * 0.1, lerp3 * 0.15, 0, Math.PI * 2);
        pen.fill();
      }
      pen.beginPath();
      pen.ellipse(lerp2, y2 + lerp3 * 0.4, lerp3 * 0.13, lerp3 * 0.2, 0, 0, Math.PI * 2);
      pen.fill();
      pen.globalAlpha = 1;
    }
    pen.globalCompositeOperation = "source-over";
  }
  if (l >= SCYTHE_RAISE_MS - 40 && l < SCYTHE_HIT_MS + 260) {
    const u = (l - SCYTHE_RAISE_MS + 40) / (SCYTHE_HIT_MS + 300 - SCYTHE_RAISE_MS);
    const p = Math.sin(Math.min(1, u) * Math.PI) * 0.28;
    pen.fillStyle = `rgba(0,12,6,${p})`;
    pen.fillRect(0, 0, viewW, viewH);
  }
  pen.restore();
};

/* l'ennemi se dérobe : ton coup passe à côté */
SWB.combat.enemyDodge = function (enemy) {
  const frame = SWB.combat.enemyFrame(SWB.engine.playerGeometry(), enemy);
  enemy.openUntil = 0;
  enemy.evadeAt = game.t;
  enemy.evadeDir = enemy.slot < 0.5 ? -1 : 1;
  SFX.whoosh();
  SWB.ui.fx("IL ESQUIVE !", frame.x, frame.hy - frame.u * 1.1, COLORS.muted, 22, 700);
  SWB.combat.endPlan(enemy);
  SWB.combat.enemyPhase(enemy, "idle", 350);
  SWB.ui.hud();
};

SWB.combat.counter = function (e, t) {
  if (game.paused) return;
  if (game.mode === "play" && game.game === "vs") {
    SWB.duel.fightAttack("jab");
    return;
  }
  if (game.mode === "play" && game.game === "ultimate") {
    SWB.combat.urbanPunch();
    return;
  }
  if (game.mode === "play" && game.game === "duel" && net.match && net.match.role === "atk") {
    const match = net.match;
    match.feintArmed = !match.feintArmed;
    byId("bCounter").classList.toggle("ready", match.feintArmed);
    SWB.ui.hud();
    return;
  }
  if (
    game.mode !== "play" ||
    game.game !== "urban" ||
    (save.settings.counter === "auto" && !e) ||
    (game.free && !game.free.counter)
  )
    return;
  const player = game.player;
  if (game.t < player.stunUntil || game.t < game.punchUntil) return;
  let n =
    t && !t.ko
      ? t
      : standingEnemies()
          .filter((standingEnemy) => game.t < standingEnemy.openUntil)
          .sort((b, y) => y.openUntil - b.openUntil)[0];
  let a = !!(t && n === t);
  if (a) {
    n.openGrade = "normal";
  }
  {
    const b = n ? n.xf : 0.5;
    const list =
      b < 0.4 ? ["hookL", "jab", "upper"] : b > 0.6 ? ["hookR", "jab", "upper"] : ["jab", "upper", "hookL", "hookR"];
    const list2 = list.filter((x) => x !== game.lastPT);
    const A = (list2.length ? list2 : list)[Math.floor(Math.random() * (list2.length || list.length))];
    const side = A === "hookL" ? -1 : A === "hookR" ? 1 : b < 0.5 ? -1 : 1;
    const P = A === "jab" ? 200 : 250;
    game.lastPT = A;
    game.punch = { t0: game.t, e: n || null, type: A, side: side, d: P };
    game.punchUntil = game.t + P;
  }
  const playerGeometry = SWB.engine.playerGeometry();
  /* rien d'ouvert, mais le Peureux vient de frapper : il esquive et se recache, sans te déséquilibrer */
  const runner = !n && standingEnemies().find((one) => game.t < one.fleeUntil && SWB.combat.isHiding(one));
  if (runner) {
    runner.fleeUntil = 0;
    SWB.combat.enemyDodge(runner);
    return;
  }
  if (!n) {
    player.stunUntil = game.t + 380;
    SFX.trap();
    SWB.ui.fx("DANS LE VIDE", playerGeometry.phx, playerGeometry.phy - playerGeometry.pu * 1.6, COLORS.muted, 24);
    game.streak = 0;
    SWB.ui.hud();
    return;
  }
  const enemyFrame = SWB.combat.enemyFrame(playerGeometry, n);
  const openGrade = n.openGrade;
  const f = 1 + Math.floor(game.streak / 5);
  if (openGrade === "early") {
    SWB.combat.enemyDodge(n);
    return;
  }
  const flowActive2 = flowActive();
  const p = !e && !game.boss && save.settings.counter !== "auto" ? 2 : 1;
  const c =
    (a
      ? Math.max(2, Math.min(3, n.hp))
      : (openGrade === "just" ? 3 : openGrade === "perfect" ? 2 : 1) + (flowActive2 ? 1 : 0)) * p;
  const h = c > 1;
  if (!a && flowActive2) {
    const b = n;
    setTimeout(() => {
      if (game.mode !== "play" || game.game !== "urban" || !flowActive()) return;
      const y = standingEnemies()
        .filter((standingEnemy) => standingEnemy !== b && !SWB.combat.isHiding(standingEnemy))
        .sort((v, A) => v.hp - A.hp)[0];
      if (y) {
        game.punchUntil = 0;
        game.player.stunUntil = 0;
        SWB.combat.counter(true, y);
      }
    }, 170);
  }
  const isOwned2 = n.hp - c <= 0 && save.equip.extra === "faux" && isOwned("faux") && !game.scythe;
  if (isOwned2) {
    game.scythe = { t0: game.t, e: n, side: n.xf < 0.5 ? -1 : 1, hit: false };
    game.punchUntil = game.t;
    SFX.whoosh();
  }
  n.hp -= c;
  n.openUntil = 0;
  n.flashUntil = game.t + (isOwned2 ? 460 : 260);
  game.counters++;
  SWB.progress.addDaily("counters");
  if (c === 3) {
    SWB.combat.eventAdd("bjust");
  }
  game.score += (c === 3 ? 90 : h ? 50 : 25) * f;
  if (h) {
    SFX.crit();
  } else {
    SFX.punch();
  }
  if (!isOwned2) {
    SWB.duel.drawContact(
      enemyFrame.x,
      enemyFrame.hy,
      enemyFrame.u,
      game.punch?.type,
      h,
      false,
      (game.punch?.d || 0) * 0.5,
    );
  }
  game.shake = reducedMotion ? 0 : c === 3 ? 12 : h ? 8 : 4;
  if (a) {
    game.score += 80 * f;
    game.flowHitFx = { t0: performance.now(), x: enemyFrame.x, y: enemyFrame.hy };
  }
  SWB.ui.fx(
    (a ? "FLOW" : openGrade === "just" ? "CONTRE DE JUSTESSE" : openGrade === "perfect" ? "CONTRE PARFAIT" : "CONTRE") +
      " -" +
      c,
    enemyFrame.x,
    enemyFrame.hy - enemyFrame.u * 1.1,
    c === 3 ? "#ff7a5f" : h ? COLORS.gold : COLORS.text,
    c === 3 ? 26 : h ? 24 : 22,
    750,
  );
  if (n.hp <= 0) {
    n.ko = true;
    n.koT = game.t + (isOwned2 ? SCYTHE_HIT_MS : 0);
    if (isOwned2) {
      n.scyKO = game.scythe.side;
    }
    game.kos++;
    save.kos++;
    SWB.progress.addDaily("kos");
    game.score += 100 * f;
    if (!isOwned2) {
      SFX.ko();
      if (!a) {
        SWB.ui.fx("K.O.", enemyFrame.x, enemyFrame.hy - enemyFrame.u * 1.8, COLORS.red, 30, 900);
      }
    }
    {
      const now = performance.now();
      if (now - (game.lastKoAt || -1e9) < 650 && game.game === "urban") {
        game.dko = { t0: now, n: (game.dko && now - game.dko.t0 < 900 ? game.dko.n : 1) + 1 };
        game.score += 250 * f;
        game.shake = reducedMotion ? 0 : 20;
        game.flash = Math.max(game.flash || 0, 0.5);
        try {
          SFX.crit();
          SWB.engine.tone(140, 0.5, "sawtooth", 0.22, 60);
          SWB.engine.noise(0.35, 0.3, 900, 0.4);
        } catch (err) {
          SWB.engine.reportIncident("combat.counter.1", err);
        }
        if (navigator.vibrate)
          try {
            navigator.vibrate([40, 30, 70]);
          } catch (err) {
            SWB.engine.reportIncident("combat.counter.2", err);
          }
        SWB.ui.unlock("flow1");
      }
      game.lastKoAt = now;
    }
    if (!standingEnemies().length) {
      SWB.combat.waveCleared();
    }
  } else {
    SWB.combat.endPlan(n);
    SWB.combat.enemyPhase(n, "stagger", 450);
    if (game.boss && !game.boss.rage && n.hp <= game.boss.B.hp / 2) {
      game.boss.rage = true;
      const attack = n.T;
      n.T = Object.assign({}, attack, {
        wind: attack.wind * 0.8,
        idle: attack.idle * 0.7,
        comboP: Math.min(0.9, attack.comboP + 0.15),
        comboMax: attack.comboMax + 1,
        feint: Math.min(0.45, attack.feint + 0.08),
        strict: true,
      });
      SWB.combat.enemyPhase(n, "stagger", 900);
      SWB.ui.fx("ENRAGÉ !", enemyFrame.x, enemyFrame.hy - enemyFrame.u * 2, COLORS.red, 40, 1300);
      SWB.ui.fx("Seules les esquives parfaites l'ouvrent", viewW / 2, viewH * 0.16 + 40, COLORS.gold, 18, 1800);
      game.shake = reducedMotion ? 0 : 14;
    }
  }
  SWB.ui.checkRun();
  SWB.engine.persist();
  SWB.ui.hud();
};

SWB.combat.urbanEventMaybe = function () {
  const e = game.streak - (game.uBonus || 0);
  if (
    game.uAdv ||
    game.uMom ||
    game.uiSeq ||
    game.uInv > game.t ||
    game.free ||
    game.tuto ||
    game.coachRun ||
    e < (game.uAdvNext || 22)
  )
    return;
  const modSettings2 = game.modRun ? modSettings() : null;
  if (modSettings2 && !modSettings2.advOn) return;
  const keys = Object.keys(URBAN_EVENTS).filter((key) => key !== game.uLastAdv);
  const n =
    modSettings2 && modSettings2.advForce && URBAN_EVENTS[modSettings2.advForce]
      ? modSettings2.advForce
      : keys[Math.floor(Math.random() * keys.length)];
  game.uAdvNext = e + (modSettings2 ? Math.max(1, +modSettings2.advEvery || 24) : 20 + Math.floor(Math.random() * 10));
  SWB.combat.urbanEventStart(n);
};

SWB.combat.urbanEventStart = function (e) {
  const bot = game.bot;
  game.uLastAdv = e;
  game.uAdv = { type: e, t0: game.t, n0: game.attackN, k: 0, started: false };
  bot.queue = [];
  if (bot.phase === "idle" || bot.phase === "recover") {
    bot.phase = "idle";
    bot.start = game.t;
    bot.dur = 900;
  }
  SWB.ui.fx("MOMENTUM ADVERSE", viewW / 2, viewH * 0.2, "#ff7a5f", 20, 1300);
  SWB.ui.fx(URBAN_EVENTS[e][0], viewW / 2, viewH * 0.26, URBAN_EVENTS[e][1], 40, 1400);
  SWB.ui.fx(URBAN_EVENTS[e][2], viewW / 2, viewH * 0.26 + 36, COLORS.text, 16, 1700);
  SFX.trap();
  if (SWB.engine.crowdOn()) {
    SFX.crowd("ooh");
  }
  if (!reducedMotion) {
    game.shake = Math.max(game.shake || 0, 6);
  }
};

SWB.combat.urbanEventTick = function () {
  const uAdv = game.uAdv;
  if (!uAdv) return;
  const bot = game.bot;
  const s = bot.phase === "idle" && !bot.queue.length;
  const n = game.attackN - uAdv.n0;
  if (
    uAdv.type === "rage"
      ? uAdv.started && s
      : uAdv.type === "clone"
        ? n >= 10 && s
        : uAdv.type === "joga"
          ? n >= 9 && s
          : game.t - uAdv.t0 > 10000
  ) {
    game.uAdv = null;
    game.streak += 5;
    game.uBonus = (game.uBonus || 0) + 5;
    game.score = game.streak;
    SWB.ui.fx("SURVÉCU · +5", viewW / 2, viewH * 0.28, COLORS.gold, 34, 1200);
    SFX.trophy();
    SWB.ui.hud();
    if (uAdv.type === "rage") {
      bot.start = game.t;
      bot.dur = 1300;
    }
  }
};

SWB.combat.urbanEventQueue = function (bot, params) {
  const uAdv = game.uAdv;
  return !uAdv || bot.queue.length
    ? false
    : uAdv.type === "rage" && !uAdv.started
      ? ((uAdv.started = true),
        (bot.queue = Array.from({ length: 12 + Math.floor(Math.random() * 4) }, () => SWB.combat.pickAttack(params))),
        (bot.chainPos = -1),
        (bot.chainLen = bot.queue.length),
        SWB.ui.fx("!!!", viewW / 2, viewH * 0.34, "#ff3b2e", 44, 600),
        true)
      : uAdv.type === "clone"
        ? ((bot.queue = [SWB.combat.pickAttack(params), SWB.combat.pickAttack(params)]),
          (bot.chainPos = -1),
          (bot.chainLen = 2),
          true)
        : false;
};

SWB.combat.urbanEventFrame = function (body) {
  const uAdv = game.uAdv;
  if (!uAdv || uAdv.type !== "clone") return null;
  const ratio = clamp((game.t - uAdv.t0) / 400, 0, 1);
  const n = body.u * 1.25 * ratio;
  return {
    main: Object.assign({}, body, { x: body.x - n }),
    twin: Object.assign({}, body, { x: body.x + n }),
    twinAtk: game.bot.chainPos % 2 === 1 && game.bot.chainLen === 2,
  };
};

SWB.combat.drawUrbanEventLabel = function (body) {
  const uAdv = game.uAdv;
  if (!uAdv) return;
  const pen = ctx;
  const [n, color] = URBAN_EVENTS[uAdv.type];
  if (uAdv.type === "rage") {
    const gradient = pen.createRadialGradient(
      viewW / 2,
      viewH * 0.55,
      Math.min(viewW, viewH) * 0.25,
      viewW / 2,
      viewH * 0.55,
      Math.max(viewW, viewH) * 0.75,
    );
    gradient.addColorStop(0, "rgba(255,40,20,0)");
    gradient.addColorStop(1, `rgba(255,40,20,${0.28 + 0.1 * Math.sin(game.vt / 90)})`);
    pen.fillStyle = gradient;
    pen.fillRect(0, 0, viewW, viewH);
    pen.save();
    pen.globalCompositeOperation = "lighter";
    for (let i = 0; i < 10; i++) {
      const u = (game.vt / 700 + i * 0.1) % 1;
      const x = body.x + Math.sin(i * 2.3) * body.u * 0.9;
      const y = body.hy + body.u * 2.6 - u * body.u * 4;
      pen.fillStyle = `rgba(255,${60 + (i % 3) * 40},30,${0.7 * (1 - u)})`;
      pen.beginPath();
      pen.arc(x, y, body.u * 0.12 * (1 - u * 0.5), 0, Math.PI * 2);
      pen.fill();
    }
    pen.restore();
  }
  if (uAdv.type === "joga") {
    pen.save();
    pen.globalCompositeOperation = "lighter";
    for (let i = 0; i < 6; i++) {
      const f = game.vt / 400 + i * 1.047;
      pen.fillStyle = ["rgba(255,210,63,0.6)", "rgba(40,200,90,0.55)"][i % 2];
      pen.beginPath();
      pen.arc(
        body.x + Math.cos(f) * body.u * 1.3,
        body.hy + body.u * 0.8 + Math.sin(f) * body.u * 0.4,
        body.u * 0.09,
        0,
        Math.PI * 2,
      );
      pen.fill();
    }
    pen.restore();
  }
  later(() => {
    pen.save();
    pen.font = '700 13px "Barlow Condensed", sans-serif';
    pen.textAlign = "center";
    pen.lineWidth = 3;
    pen.strokeStyle = "rgba(8,10,20,0.85)";
    const text =
      SWB.catalog.translate(n) +
      (uAdv.type === "dark"
        ? ` · ${Math.max(0, Math.ceil((10000 - (game.t - uAdv.t0)) / 1000))} s`
        : uAdv.type === "clone"
          ? ` · ${Math.max(0, 10 - (game.attackN - uAdv.n0))}`
          : uAdv.type === "joga"
            ? ` · ${Math.max(0, 9 - (game.attackN - uAdv.n0))}`
            : "");
    const y = viewH * 0.17 + (game.uInv > game.t ? 34 : 0);
    pen.strokeText(text, viewW / 2, y);
    pen.fillStyle = color;
    pen.fillText(text, viewW / 2, y);
    pen.restore();
  });
};

SWB.combat.drawUrbanBlackout = function () {
  const uAdv = game.uAdv;
  if (!uAdv || uAdv.type !== "dark" || game.game !== "ultimate") return;
  const pen = ctx;
  const alpha = clamp((game.t - uAdv.t0) / 600, 0, 1) * clamp((10000 - (game.t - uAdv.t0)) / 500, 0, 1);
  if (alpha <= 0) return;
  pen.save();
  pen.globalAlpha = 0.94 * alpha;
  pen.fillStyle = "#050508";
  pen.fillRect(0, 0, viewW, viewH);
  for (let i = 0; i < 14; i++) {
    const l = (game.vt / 5000 + i * 0.071) % 1;
    const r = ((i * 0.37 + l * 0.3) % 1) * viewW;
    const d = viewH * (0.15 + ((i * 0.53) % 1) * 0.8);
    const f = Math.min(viewW, viewH) * (0.18 + (i % 4) * 0.05);
    const gradient = pen.createRadialGradient(r, d, 0, r, d, f);
    gradient.addColorStop(0, "rgba(40,40,48,0.5)");
    gradient.addColorStop(1, "rgba(40,40,48,0)");
    pen.fillStyle = gradient;
    pen.fillRect(r - f, d - f, f * 2, f * 2);
  }
  pen.restore();
  const uDarkG = game.uDarkG;
  if (uDarkG) {
    pen.save();
    pen.globalCompositeOperation = "lighter";
    for (const a of uDarkG) {
      const gradient = pen.createRadialGradient(a.x, a.y, 0, a.x, a.y, a.r * 2.6);
      gradient.addColorStop(0, `rgba(255,90,60,${0.55 * alpha})`);
      gradient.addColorStop(1, "rgba(255,60,40,0)");
      pen.fillStyle = gradient;
      pen.beginPath();
      pen.arc(a.x, a.y, a.r * 2.6, 0, Math.PI * 2);
      pen.fill();
    }
    pen.globalCompositeOperation = "source-over";
    pen.globalAlpha = alpha;
    for (const a of uDarkG) {
      pen.fillStyle = "#e8342a";
      pen.strokeStyle = "#ffb3a8";
      pen.lineWidth = 2;
      pen.beginPath();
      pen.arc(a.x, a.y, a.r, 0, Math.PI * 2);
      pen.fill();
      pen.stroke();
    }
    pen.restore();
  }
};

SWB.combat.urbanBoostMaybe = function () {
  if (
    game.uMom ||
    game.uAdv ||
    game.uUI > 0 ||
    game.uiSeq ||
    game.uInv > game.t ||
    game.free ||
    game.tuto ||
    game.coachRun ||
    game.streak - (game.uBonus || 0) < (game.uMomNext || 12)
  )
    return;
  const modSettings2 = game.modRun ? modSettings() : null;
  if (modSettings2 && !modSettings2.momOn) return;
  const keys = Object.keys(URBAN_BOOSTS).filter((key) => key !== game.uLastMom);
  const s =
    modSettings2 && modSettings2.momForce && URBAN_BOOSTS[modSettings2.momForce]
      ? modSettings2.momForce
      : keys[Math.floor(Math.random() * keys.length)];
  game.uMom = {
    type: s,
    t0: game.t,
    dur: modSettings2 ? clamp(+modSettings2.momFall || 2100, 200, 20000) : 2100,
    hit: false,
    dodged: false,
    x: (Math.random() - 0.5) * 0.5,
  };
  game.uLastMom = s;
  game.uMomN = (game.uMomN || 0) + 1;
  game.uMomNext =
    game.streak -
    (game.uBonus || 0) +
    (modSettings2 ? Math.max(1, +modSettings2.momEvery || 18) : 14 + Math.floor(Math.random() * 10));
  SFX.whoosh();
  SWB.ui.fx("MOMENTUM ! " + URBAN_BOOSTS[s][0], viewW / 2, viewH * 0.17, URBAN_BOOSTS[s][1], 24, 1200);
  if (game.uMomN <= 2 || (save.uMomSeen || 0) < 3) {
    save.uMomSeen = (save.uMomSeen || 0) + 1;
    SWB.ui.fx("Tape pour le frapper ET esquive son coup", viewW / 2, viewH * 0.17 + 30, COLORS.text, 16, 1700);
  }
};

SWB.combat.urbanBoostDodge = function () {
  if (game.uMom) {
    game.uMom.dodged = true;
    SWB.combat.urbanBoostCheck();
  }
};

SWB.combat.urbanBoostCheck = function () {
  const uMom = game.uMom;
  if (!(!uMom || !uMom.hit || !uMom.dodged)) {
    game.uMom = null;
    SWB.combat.urbanBoostGrant(uMom.type);
  }
};

SWB.combat.urbanBoostGrant = function (type) {
  SFX.trophy();
  game.flash = 0.4;
  const [text, color, text2] = URBAN_BOOSTS[type];
  const modSettings2 = game.modRun ? modSettings() : null;
  if (type === "ui") {
    game.uUI = 0;
    game.premFx = { t0: game.vt, k: "ui" };
    game.bot.queue = [];
    const l = modSettings2 ? +modSettings2.uiN || 300 : 30;
    game.uiSeq = { t0: game.t + 260, n: l, dur: l * 52, k: -1, last: null, hist: [] };
  } else if (type === "life") game.uShield = (game.uShield || 0) + (modSettings2 ? +modSettings2.lifeN || Infinity : 2);
  else if (type === "reset") {
    const urbanStreak = SWB.combat.urbanStreak();
    game.uResetAt = Math.max(0, game.streak - (game.uBonus || 0));
    game.uResetBase = Math.max(0, urbanStreak - 20);
    game.speed = 820 / SWB.combat.params().wind;
  } else {
    if (type === "inv") {
      game.uCombo = 0;
      game.uInvHist = [];
      game.uInv = modSettings2 ? (+modSettings2.invS ? game.t + modSettings2.invS * 1000 : Infinity) : game.t + 12000;
      game.bot.queue = [];
    }
  }
  SWB.ui.fx(text, viewW / 2, viewH * 0.26, color, 40, 1400);
  SWB.ui.fx(text2, viewW / 2, viewH * 0.26 + 40, COLORS.text, 18, 1600);
  SWB.ui.hud();
};

SWB.combat.flowSequenceTick = function () {
  const uiSeq = game.uiSeq;
  if (!uiSeq) return false;
  const t = game.t - uiSeq.t0;
  const bot = game.bot;
  const player = game.player;
  if (t < 0) {
    bot.phase = "idle";
    bot.start = game.t;
    bot.dur = 9999;
    bot.att = null;
    return true;
  }
  const a = uiSeq.dur / uiSeq.n;
  const l = Math.floor(t / a);
  if (l >= uiSeq.n) {
    game.uiSeq = null;
    bot.phase = "idle";
    bot.start = game.t;
    bot.dur = 750;
    bot.att = null;
    bot.queue = [];
    player.stance = "center";
    player.minUntil = 0;
    try {
      SWB.combat.paintPad();
    } catch (err) {
      SWB.engine.reportIncident("combat.flowSequenceTick.1", err);
    }
    game.streak += 10;
    game.score = game.streak;
    game.speed = 820 / SWB.combat.params().wind;
    game.flash = 0.6;
    game.shake = reducedMotion ? 0 : 14;
    SWB.ui.fx(`${uiSeq.n} COUPS · 0 TOUCHÉ`, viewW / 2, viewH * 0.3, "#e6efff", 34, 1300);
    SWB.ui.fx("+10", viewW / 2, viewH * 0.38, COLORS.gold, 40, 1100);
    SFX.crit();
    SWB.ui.hud();
    return true;
  }
  if (l !== uiSeq.k) {
    uiSeq.k = l;
    const list = ["jab", "hookL", "hookR", "upper"].filter((f) => ATTACKS[f] && ATTACKS[f].dodge !== uiSeq.last);
    const d = list[Math.floor(Math.random() * list.length)] || "jab";
    uiSeq.last = ATTACKS[d].dodge;
    bot.att = d;
    bot.phase = "strike";
    bot.start = game.t;
    bot.dur = a * 0.85;
    player.stance = ATTACKS[d].dodge;
    player.minUntil = game.t + a * 1.2;
    uiSeq.hist.push({ a: d, vt: game.vt, side: d === "hookL" ? -1 : d === "hookR" || l % 2 ? 1 : -1 });
    if (uiSeq.hist.length > 8) {
      uiSeq.hist.shift();
    }
    if (l % 2 === 0) {
      SFX.move(player.stance);
    }
    if (l % 3 === 0) {
      SFX.punch();
    }
    if (!reducedMotion) {
      game.shake = Math.max(game.shake || 0, 5);
    }
    if (l % 3 === 2) {
      SWB.ui.fx(
        "×" + (l + 1),
        viewW / 2 + (Math.random() - 0.5) * viewW * 0.5,
        viewH * (0.45 + Math.random() * 0.15),
        "#e6efff",
        20 + Math.min(20, l),
        220,
      );
    }
  }
  return true;
};

SWB.combat.urbanTick = function () {
  if (game.uUIret && game.t >= game.uUIret) {
    game.uUIret = 0;
    game.player.stance = "center";
    try {
      SWB.combat.paintPad();
    } catch (err) {
      SWB.engine.reportIncident("combat.urbanTick.1", err);
    }
  }
  const uMom = game.uMom;
  if (uMom && game.t > uMom.t0 + uMom.dur) {
    game.uMom = null;
    SWB.ui.fx("RATÉ", viewW / 2, viewH * 0.3, COLORS.muted, 24, 700);
  }
  if (game.uInv && game.uInv <= game.t) {
    game.uInv = 0;
    SWB.ui.fx("FIN DE L’INVERSION", viewW / 2, viewH * 0.26, "#ff9a4f", 26, 1000);
    game.bot.start = game.t;
    game.bot.dur = 800;
  }
};

SWB.combat.urbanPunch = function (type) {
  if (game.paused) return;
  const t = game.uInv > game.t;
  if ((!t && !(game.uMom && !game.uMom.hit)) || game.t - (game.uLastPunch || -1e9) < (t ? 120 : 260)) return;
  game.uLastPunch = game.t;
  if (!type) {
    type = (game.uJab = !game.uJab) ? "jab" : Math.random() < 0.5 ? "hookL" : "hookR";
  }
  const side = type === "hookL" ? -1 : type === "hookR" ? 1 : (game.uPS = -(game.uPS || 1));
  game.punch = { t0: game.t, e: null, side: side, d: t ? 110 : 220, type: type };
  game.punchUntil = game.t + (t ? 110 : 200);
  if (t) {
    const uBotHead = game.uBotHead || { x: viewW / 2, y: viewH * 0.4 };
    game.uInvHist = game.uInvHist || [];
    if (Math.random() < 0.85) {
      const dir = type === "hookL" ? 1 : type === "hookR" || Math.random() < 0.5 ? -1 : 1;
      game.uBotDodge = { t0: game.t, dir: dir, kind: type === "upper" ? "back" : type === "jab" ? "side" : "duck" };
      SFX.whoosh();
      game.uCombo = 0;
      game.uInvHist.push({ vt: game.vt, side: side, type: type, hit: false });
      SWB.ui.fx("ESQUIVÉ", uBotHead.x, uBotHead.y - 40, COLORS.muted, 18, 380);
    } else {
      game.streak++;
      game.uBonus = (game.uBonus || 0) + 1;
      game.score = game.streak;
      game.uBotFlash = game.t + 140;
      game.uBotHit = { t0: game.t, dir: side, type: type };
      game.uCombo = game.t - (game.uLastHitT || -1e9) < 700 ? (game.uCombo || 0) + 1 : 1;
      game.uLastHitT = game.t;
      game.uInvHist.push({ vt: game.vt, side: side, type: type, hit: true });
      (type === "upper" || game.uCombo % 4 === 0 ? SFX.crit : SFX.punch)();
      game.shake = reducedMotion ? 0 : type === "upper" ? 9 : 5;
      SWB.duel.drawContact(
        uBotHead.x,
        uBotHead.y,
        SWB.engine.playerGeometry().bu,
        type,
        type === "upper" || game.uCombo % 4 === 0,
        false,
        55,
      );
      SWB.ui.fx("+1", uBotHead.x + side * 40 + (Math.random() - 0.5) * 30, uBotHead.y - 20, "#ff9a4f", 24, 380);
      if (game.uCombo >= 3) {
        SWB.ui.fx(
          `COMBO ×${game.uCombo}`,
          viewW / 2,
          viewH * 0.27,
          game.uCombo >= 10 ? "#ff4f2e" : "#ffb86b",
          Math.min(44, 22 + game.uCombo),
          500,
        );
      }
      SWB.ui.hud();
    }
    if (game.uInvHist.length > 10) {
      game.uInvHist.shift();
    }
    return;
  }
  game.uMom.hit = true;
  game.uBotFlash = game.t + 240;
  SFX.punch();
  game.shake = reducedMotion ? 0 : 5;
  SWB.ui.fx("TOUCHÉ !", viewW / 2, viewH * 0.36, COLORS.gold, 24, 600);
  SWB.combat.urbanBoostCheck();
};

SWB.combat.urbanEnemyFrame = function (body2) {
  let body = body2;
  const uBotDodge = game.uBotDodge;
  const uBotHit = game.uBotHit;
  if (uBotDodge && game.t - uBotDodge.t0 < 240) {
    const a = Math.sin(((game.t - uBotDodge.t0) / 240) * Math.PI);
    body =
      uBotDodge.kind === "duck"
        ? Object.assign({}, body, {
            hy: body.hy + a * body.u * 0.75,
            neck: body.neck + a * body.u * 0.6,
            x: body.x + uBotDodge.dir * a * body.u * 0.3,
          })
        : uBotDodge.kind === "back"
          ? Object.assign({}, body, {
              hy: body.hy + a * body.u * 0.2,
              neck: body.neck + a * body.u * 0.1,
              u: body.u * (1 - 0.12 * a),
            })
          : Object.assign({}, body, {
              x: body.x + uBotDodge.dir * a * body.u * 1.2,
              hy: body.hy + a * body.u * 0.1,
              neck: body.neck + a * body.u * 0.1,
            });
  }
  if (uBotHit && game.t - uBotHit.t0 < 200) {
    const a = Math.sin(((game.t - uBotHit.t0) / 200) * Math.PI);
    const l = uBotHit.type === "upper";
    body = Object.assign({}, body, {
      x: body.x + (l ? 0 : uBotHit.dir) * a * body.u * 0.35,
      hy: body.hy - (l ? a * body.u * 0.35 : 0) + (uBotHit.type === "jab" ? -a * body.u * 0.08 : 0),
    });
  }
  return body;
};

SWB.combat.drawShieldFx = function (urbanEnemyFrame) {
  const uInvHist = game.uInvHist;
  if (!uInvHist || !uInvHist.length) return;
  const pen = ctx;
  const playerGeometry = SWB.engine.playerGeometry();
  const a = game.vt;
  pen.save();
  pen.lineCap = "round";
  for (const l of uInvHist) {
    const r = (a - l.vt) / (l.hit ? 320 : 220);
    if (r > 1) continue;
    const d = playerGeometry.phx + l.side * playerGeometry.pu * 0.7;
    const f = playerGeometry.phy + playerGeometry.pu * (l.type === "upper" ? 0.6 : 0.2);
    const x = urbanEnemyFrame.x + (l.hit ? 0 : l.side * urbanEnemyFrame.u * 0.9);
    const y2 = urbanEnemyFrame.hy + (l.type === "upper" ? urbanEnemyFrame.u * 0.25 : 0);
    const gradient = pen.createLinearGradient(d, f, x, y2);
    gradient.addColorStop(0, "rgba(255,170,90,0)");
    gradient.addColorStop(1, `rgba(255,${l.hit ? 150 : 220},80,${0.8 * (1 - r)})`);
    pen.strokeStyle = gradient;
    pen.lineWidth = playerGeometry.pu * 0.3 * (1 - r * 0.5);
    pen.beginPath();
    pen.moveTo(d, f);
    pen.lineTo(x, y2);
    pen.stroke();
    if (l.hit) {
      pen.globalCompositeOperation = "lighter";
      const h = urbanEnemyFrame.u * (0.35 + r * 0.9);
      const gradient = pen.createRadialGradient(x, y2, 0, x, y2, h);
      gradient.addColorStop(0, `rgba(255,240,200,${0.9 * (1 - r)})`);
      gradient.addColorStop(1, "rgba(255,120,40,0)");
      pen.fillStyle = gradient;
      pen.beginPath();
      pen.arc(x, y2, h, 0, Math.PI * 2);
      pen.fill();
      pen.strokeStyle = `rgba(255,230,160,${1 - r})`;
      pen.lineWidth = 2.5;
      for (let i = 0; i < 7; i++) {
        const y = i * 0.8976 + l.vt * 0.01;
        pen.beginPath();
        pen.moveTo(x + Math.cos(y) * h * 0.5, y2 + Math.sin(y) * h * 0.5);
        pen.lineTo(x + Math.cos(y) * h * 1.2, y2 + Math.sin(y) * h * 1.2);
        pen.stroke();
      }
      pen.globalCompositeOperation = "source-over";
    }
  }
  pen.restore();
};

SWB.combat.urbanBoostIcon = function (pen, type, x, lerp2, a, l) {
  pen.save();
  pen.lineJoin = "round";
  pen.lineCap = "round";
  if (type === "ui") {
    const gradient = pen.createRadialGradient(x - a * 0.3, lerp2 - a * 0.3, 0, x, lerp2, a);
    gradient.addColorStop(0, "#ffffff");
    gradient.addColorStop(1, "#9fb4d8");
    pen.fillStyle = gradient;
    pen.beginPath();
    pen.arc(x, lerp2, a, 0, Math.PI * 2);
    pen.fill();
    pen.strokeStyle = "#2a3550";
    pen.lineWidth = a * 0.12;
    pen.beginPath();
    pen.moveTo(x - a * 0.7, lerp2);
    pen.quadraticCurveTo(x, lerp2 - a * 0.6, x + a * 0.7, lerp2);
    pen.quadraticCurveTo(x, lerp2 + a * 0.6, x - a * 0.7, lerp2);
    pen.stroke();
    pen.fillStyle = "#2a3550";
    pen.beginPath();
    pen.arc(x, lerp2, a * 0.2, 0, Math.PI * 2);
    pen.fill();
  } else if (type === "life") {
    pen.fillStyle = "#1b2440";
    pen.strokeStyle = "#ffd0da";
    pen.lineWidth = a * 0.1;
    pen.beginPath();
    pen.moveTo(x - a, lerp2 - a * 0.8);
    pen.lineTo(x + a, lerp2 - a * 0.8);
    pen.lineTo(x + a * 0.85, lerp2 + a * 0.3);
    pen.quadraticCurveTo(x, lerp2 + a * 1.2, x - a * 0.85, lerp2 + a * 0.3);
    pen.closePath();
    pen.fill();
    pen.stroke();
    for (const [r, d] of [
      [-0.42, -0.25],
      [0.42, -0.25],
      [0, 0.32],
    ])
      SWB.render.heart(pen, x + r * a, lerp2 + d * a, a * 0.42, "#ff5a7a");
  } else if (type === "reset") {
    pen.fillStyle = "#10243a";
    pen.strokeStyle = "#7fe9ff";
    pen.lineWidth = a * 0.12;
    pen.beginPath();
    pen.arc(x, lerp2, a, 0, Math.PI * 2);
    pen.fill();
    pen.beginPath();
    pen.arc(x, lerp2, a * 0.62, -Math.PI * 0.35, Math.PI * 1.35);
    pen.stroke();
    const r = -Math.PI * 0.35;
    const d = x + Math.cos(r) * a * 0.62;
    const f = lerp2 + Math.sin(r) * a * 0.62;
    pen.fillStyle = "#7fe9ff";
    pen.beginPath();
    pen.moveTo(d + a * 0.22, f - a * 0.05);
    pen.lineTo(d - a * 0.15, f - a * 0.25);
    pen.lineTo(d - a * 0.05, f + a * 0.2);
    pen.closePath();
    pen.fill();
    pen.font = `700 ${Math.round(a * 0.5)}px "Barlow Condensed", sans-serif`;
    pen.textAlign = "center";
    pen.textBaseline = "middle";
    pen.fillText("1.0", x, lerp2 + a * 0.05);
  } else {
    pen.fillStyle = "#2a1408";
    pen.strokeStyle = "#ff9a4f";
    pen.lineWidth = a * 0.12;
    pen.beginPath();
    pen.arc(x, lerp2, a, 0, Math.PI * 2);
    pen.fill();
    pen.stroke();
    for (const side of [-1, 1]) {
      const y = lerp2 + side * a * 0.25;
      pen.beginPath();
      pen.moveTo(x - side * a * 0.55, y);
      pen.lineTo(x + side * a * 0.55, y);
      pen.stroke();
      pen.fillStyle = "#ff9a4f";
      pen.beginPath();
      pen.moveTo(x + side * a * 0.7, y);
      pen.lineTo(x + side * a * 0.42, y - a * 0.2);
      pen.lineTo(x + side * a * 0.42, y + a * 0.2);
      pen.closePath();
      pen.fill();
    }
  }
  pen.restore();
};

SWB.combat.drawFlowSequence = function (body) {
  const uiSeq = game.uiSeq;
  if (!uiSeq || game.t < uiSeq.t0) return;
  const pen = ctx;
  const playerGeometry = SWB.engine.playerGeometry();
  const phx = playerGeometry.phx;
  const phy = playerGeometry.phy;
  const r = game.vt;
  pen.save();
  pen.lineCap = "round";
  for (const d of uiSeq.hist) {
    const f = (r - d.vt) / 300;
    if (f > 1) continue;
    const u = body.x + d.side * body.u * 0.45;
    const p = body.neck + body.u * 0.25;
    const x = phx + d.side * playerGeometry.pu * 0.15;
    const y2 = phy - playerGeometry.pu * 0.1;
    const gradient = pen.createLinearGradient(u, p, x, y2);
    gradient.addColorStop(0, "rgba(214,50,42,0)");
    gradient.addColorStop(0.6, `rgba(214,50,42,${0.35 * (1 - f)})`);
    gradient.addColorStop(1, `rgba(255,70,50,${0.85 * (1 - f)})`);
    pen.strokeStyle = gradient;
    pen.lineWidth = playerGeometry.pu * 0.42 * (1 - f * 0.5);
    pen.beginPath();
    pen.moveTo(u, p);
    pen.lineTo(x, y2);
    pen.stroke();
    pen.globalAlpha = 0.9 * (1 - f);
    pen.fillStyle = "#d6322a";
    pen.strokeStyle = COLORS.ink;
    pen.lineWidth = 2;
    pen.beginPath();
    pen.arc(x, y2, playerGeometry.pu * 0.3, 0, Math.PI * 2);
    pen.fill();
    pen.stroke();
    pen.globalAlpha = 1;
    pen.strokeStyle = `rgba(255,255,255,${0.7 * (1 - f)})`;
    pen.lineWidth = 2;
    for (let i = 0; i < 5; i++) {
      const y = i * 1.256 + d.vt;
      pen.beginPath();
      pen.moveTo(x + Math.cos(y) * playerGeometry.pu * 0.4, y2 + Math.sin(y) * playerGeometry.pu * 0.4);
      pen.lineTo(
        x + Math.cos(y) * playerGeometry.pu * (0.6 + f * 0.4),
        y2 + Math.sin(y) * playerGeometry.pu * (0.6 + f * 0.4),
      );
      pen.stroke();
    }
  }
  pen.globalCompositeOperation = "lighter";
  for (let i = 0; i < 26; i++) {
    const f = i * 0.2417 * Math.PI * 2 + r / 90;
    const u = Math.min(viewW, viewH) * (0.42 + ((i * 37 + Math.floor(r / 40)) % 10) / 40);
    pen.strokeStyle = `rgba(230,240,255,${0.18 + 0.12 * Math.sin(r / 30 + i)})`;
    pen.lineWidth = 2;
    pen.beginPath();
    pen.moveTo(viewW / 2 + Math.cos(f) * u, viewH * 0.55 + Math.sin(f) * u);
    pen.lineTo(
      viewW / 2 + Math.cos(f) * (u + Math.min(viewW, viewH) * 0.18),
      viewH * 0.55 + Math.sin(f) * (u + Math.min(viewW, viewH) * 0.18),
    );
    pen.stroke();
  }
  pen.fillStyle = `rgba(220,235,255,${0.06 + 0.06 * Math.abs(Math.sin(r / 45))})`;
  pen.fillRect(0, 0, viewW, viewH);
  pen.restore();
};

SWB.combat.drawUrbanBoost = function (body) {
  game.uBotHead = { x: body.x, y: body.hy };
  try {
    SWB.combat.drawFlowSequence(body);
  } catch (err) {
    SWB.engine.reportIncident("combat.drawUrbanBoost.1", err);
  }
  if (game.uInv > game.t || (game.uInvHist && game.uInvHist.length))
    try {
      SWB.combat.drawShieldFx(SWB.combat.urbanEnemyFrame(body));
    } catch (err) {
      SWB.engine.reportIncident("combat.drawUrbanBoost.2", err);
    }
  const pen = ctx;
  const uMom = game.uMom;
  if (uMom) {
    const ratio = clamp((game.t - uMom.t0) / uMom.dur, 0, 1);
    const color = URBAN_BOOSTS[uMom.type][1];
    const x = body.x + uMom.x * viewW * 0.5;
    const lerp2 = lerp(-viewH * 0.06, body.fy - body.u * 0.3, Math.pow(ratio, 1.7));
    const d = Math.max(14, body.u * 0.55);
    pen.save();
    pen.globalCompositeOperation = "lighter";
    const gradient = pen.createLinearGradient(x, lerp2 - viewH * 0.3, x, lerp2);
    gradient.addColorStop(0, color + "00");
    gradient.addColorStop(1, color + "aa");
    pen.strokeStyle = gradient;
    pen.lineWidth = d * 0.9;
    pen.beginPath();
    pen.moveTo(x, lerp2 - viewH * 0.3 * Math.min(1, ratio * 4 + 0.2));
    pen.lineTo(x, lerp2);
    pen.stroke();
    const gradient2 = pen.createRadialGradient(x, lerp2, 0, x, lerp2, d * 2.6);
    gradient2.addColorStop(0, color + "cc");
    gradient2.addColorStop(1, color + "00");
    pen.fillStyle = gradient2;
    pen.beginPath();
    pen.arc(x, lerp2, d * 2.6, 0, Math.PI * 2);
    pen.fill();
    pen.restore();
    pen.save();
    pen.translate(x, lerp2);
    pen.beginPath();
    for (let i = 0; i < 6; i++) {
      let h = (i * Math.PI) / 3;
      pen.lineTo(Math.cos(h) * d * 1.35, Math.sin(h) * d * 1.35);
    }
    pen.closePath();
    pen.fillStyle = "#131527ee";
    pen.fill();
    pen.strokeStyle = color;
    pen.lineWidth = 2;
    pen.stroke();
    pen.beginPath();
    pen.arc(0, 0, d * 1.51, -Math.PI / 2, Math.PI * (1.5 - 2 * ratio));
    pen.strokeStyle = "#fff9da";
    pen.stroke();
    pen.restore();
    SWB.combat.urbanBoostIcon(pen, uMom.type, x, lerp2, d, game.vt);
    pen.save();
    pen.font = `700 ${Math.round(Math.max(11, d * 0.55))}px "Barlow Condensed", sans-serif`;
    pen.textAlign = "center";
    pen.textBaseline = "middle";
    pen.lineWidth = 3;
    pen.strokeStyle = "rgba(8,10,20,0.85)";
    const text = (uMom.hit ? "✓ " : "") + gradient("FRAPPE") + "   " + (uMom.dodged ? "✓ " : "") + gradient("ESQUIVE");
    pen.strokeText(text, x, lerp2 + d * 1.7);
    pen.fillStyle = color;
    pen.fillText(text, x, lerp2 + d * 1.7);
    pen.restore();
  }
  if (game.uInv > game.t) {
    const n = game.modRun ? (+modSettings().invS || 0) * 1000 || Infinity : 12000;
    const a = isFinite(game.uInv) ? (game.uInv - game.t) / n : 1;
    const width = Math.min(viewW * 0.7, 280);
    const x = viewW / 2 - width / 2;
    const d = viewH * 0.17;
    pen.save();
    pen.fillStyle = "rgba(10,14,26,0.75)";
    pen.fillRect(x - 4, d - 18, width + 8, 34);
    pen.fillStyle = "rgba(255,255,255,0.15)";
    pen.fillRect(x, d + 6, width, 6);
    pen.fillStyle = "#ff9a4f";
    pen.fillRect(x, d + 6, width * a, 6);
    pen.font = '700 13px "Barlow Condensed", sans-serif';
    pen.textAlign = "center";
    pen.fillStyle = "#ffd8b8";
    pen.fillText(
      SWB.catalog.translate(
        `INVERSION · ${isFinite(game.uInv) ? Math.ceil((game.uInv - game.t) / 1000) : "∞"} s · GLISSE OU TAPE POUR FRAPPER · +${game.uBonus || 0}`,
      ),
      viewW / 2,
      d - 2,
    );
    pen.restore();
  }
  if (game.uUI > 0) {
    pen.save();
    pen.font = '700 13px "Barlow Condensed", sans-serif';
    pen.textAlign = "center";
    pen.fillStyle = "#e6efff";
    pen.fillText(
      SWB.catalog.translate(`LE FLOW · ${formatInfinite(game.uUI)} ESQUIVES AUTO`),
      viewW / 2,
      viewH * 0.17 + (game.uInv > game.t ? 34 : 0),
    );
    pen.restore();
  }
};

SWB.combat.waveCleared = function () {
  if (game.boss) return SWB.combat.bossEnd(true);
  const wave = game.wave;
  game.score += 200 * wave;
  game.hp = Math.min(100, game.hp + 15);
  if (!game.skipped42) {
    if (!game.free && !game.tuto && !game.modRun) {
      const t = save.best43 || (save.best43 = {});
      t.wave = Math.max(wave, t.wave || 0);
    }
    if (wave >= 25 && !game.free) {
      SWB.ui.unlock("exo-urb");
    }
    if (wave >= 1) {
      SWB.ui.unlock("rue1");
    }
    if (wave >= 3) {
      SWB.ui.unlock("rue3");
    }
    if (wave >= 5) {
      SWB.ui.unlock("rue5");
    }
    if (wave >= 8) {
      SWB.ui.unlock("rue8");
    }
    if (wave >= 10) {
      SWB.ui.unlock("rue10");
    }
    if (wave >= 15) {
      SWB.ui.unlock("rue15");
    }
    if (wave >= 20) {
      SWB.ui.unlock("rue20");
    }
  }
  SWB.ui.fx(`VAGUE ${wave} NETTOYÉE`, viewW / 2, viewH * 0.2, COLORS.gold, 34, 1400);
  SWB.ui.fx("+15 PV", viewW / 2, viewH * 0.2 + 38, COLORS.text, 22, 1400);
  game.waveClearAt = game.t + 1800;
};

/* plus personne pour le couvrir : il sort de sa cachette */
SWB.combat.cowardAlone = function (enemy) {
  const frame = SWB.combat.enemyFrame(SWB.engine.playerGeometry(), enemy);
  SWB.ui.fx("PLUS OÙ SE CACHER", frame.x, frame.hy - frame.u * 1.5, COLORS.gold, 20, 1300);
  SWB.combat.endPlan(enemy);
  SWB.combat.enemyPhase(enemy, "idle", 700);
};

SWB.combat.updateUrban = function (e) {
  if (game.waveClearAt && game.t >= game.waveClearAt) {
    game.waveClearAt = 0;
    SWB.combat.spawnWave(game.wave + 1);
    return;
  }
  const urbanParams = SWB.combat.urbanParams();
  const s = 1 - Math.exp(-e / 260);
  for (const enemy of game.enemies) {
    if (enemy.ko) continue;
    const home = SWB.combat.enemyHome(enemy);
    enemy.xf = lerp(enemy.xf, home, s);
    if (enemy.T.coward) {
      const hiding = SWB.combat.isHiding(enemy);
      if (enemy.hiding && !hiding) SWB.combat.cowardAlone(enemy);
      enemy.hiding = hiding;
      /* il passe devant le temps de frapper : son gant ne doit jamais partir de derrière quelqu'un */
      enemy.behind = hiding && !["windup", "strike"].includes(enemy.phase);
      enemy.back = lerp(enemy.back, enemy.behind ? 1 : 0, s);
    }
    const a = game.t - enemy.start;
    if (enemy.phase === "idle" && a >= enemy.dur) {
      if ((game.t < enemy.openUntil && !(enemy.chainLeft > 0)) || Math.abs(enemy.xf - home) > 0.04) {
        enemy.dur += 100;
      } else {
        SWB.combat.tryAttack(enemy);
      }
    } else if (enemy.phase === "windup" && a >= enemy.dur)
      if (enemy.feint) {
        const playerGeometry = SWB.engine.playerGeometry();
        const enemyFrame = SWB.combat.enemyFrame(playerGeometry, enemy);
        if (enemy.trapped) {
          SWB.combat.trapped(enemyFrame.x, enemyFrame.hy - enemyFrame.u * 1.2);
        } else {
          game.feintsRead++;
          SFX.coin();
          SWB.progress.addDaily("feints");
          SWB.combat.styleFeint(false);
          if (!(game.free && !game.free.counter)) {
            enemy.openUntil = game.t + urbanParams.open;
          }
          enemy.openGrade = "normal";
          SWB.ui.fx("LU !", enemyFrame.x, enemyFrame.hy - enemyFrame.u * 1.2, COLORS.gold, 22);
          SWB.ui.checkRun();
        }
        SWB.combat.enemyPhase(enemy, "recover", 300);
      } else SWB.combat.enemyPhase(enemy, "strike", enemy.strike);
    else if (enemy.phase === "strike" && a >= enemy.dur) {
      SWB.combat.resolveUrban(enemy);
      if (game.mode !== "play") return;
      SWB.combat.enemyPhase(enemy, "follow", 220);
    } else {
      if (enemy.phase === "follow" && a >= enemy.dur) {
        SWB.combat.enemyPhase(enemy, "recover", enemy.chainLeft > 0 ? 40 : 160);
      } else if (enemy.phase === "recover" && a >= enemy.dur) {
        if (!(enemy.chainLeft > 0)) SWB.combat.endPlan(enemy);
        const [short, long] = enemy.T.snap ? [0.4, 1.6] : [0.7, 1.3];
        SWB.combat.enemyPhase(
          enemy,
          "idle",
          enemy.chainLeft > 0 ? 30 : enemy.T.idle * urbanParams.mul * randomBetween(short, long),
        );
      } else {
        if (enemy.phase === "stagger" && a >= enemy.dur) {
          SWB.combat.enemyPhase(enemy, "idle", 500 * urbanParams.mul);
        }
      }
    }
  }
  byId("bCounter").classList.toggle(
    "ready",
    standingEnemies().some((standingEnemy) => game.t < standingEnemy.openUntil),
  );
  if (
    save.settings.counter === "auto" &&
    !(game.free && !game.free.counter) &&
    game.t >= game.punchUntil &&
    game.t >= game.player.stunUntil &&
    standingEnemies().find(
      (standingEnemy) =>
        game.t < standingEnemy.openUntil && game.t - (standingEnemy.openUntil - urbanParams.open) > 110,
    )
  ) {
    SWB.combat.counter(true);
  }
};

SWB.duel.urbanEvolve = function (streak) {
  if (game.foeEq) {
    if (streak >= 20) {
      const items = ITEMS.filter((item) => item.cat === "aura" && item.price && isOut(item));
      if (items.length) {
        game.foeEq.aura = items[Math.floor(Math.random() * items.length)].id;
      }
    }
    if (streak >= 40) {
      const items = ITEMS.filter((item) => item.cat === "prem");
      if (items.length) {
        game.foeEq.prem = items[Math.floor(Math.random() * items.length)].id;
      }
    }
    game.foeLook = SWB.engine.lookFrom(game.foeEq);
    game.bot.queue = [];
    SWB.ui.fx(
      streak >= 40 ? "IL PASSE EN MODE LÉGENDE" : "IL MONTE EN PUISSANCE",
      viewW / 2,
      viewH * 0.36,
      COLORS.red,
      22,
      1400,
    );
  }
};

const attacksForPosition = (slot) =>
  slot < 0.45
    ? ["jab", "hookL", "upper", "hookL"]
    : slot > 0.55
      ? ["jab", "hookR", "upper", "hookR"]
      : ["jab", "hookL", "hookR", "upper"];

const standingEnemies = () => game.enemies.filter((enemy) => !enemy.ko);
const FEINT_MARGIN_MS = 320;
const SCYTHE_RAISE_MS = 150;
const SCYTHE_SWEEP_MS = 150;
const SCYTHE_HIT_MS = 235;
const SCYTHE_TOTAL_MS = 760;

const hasScytheAura = () => save.equip.aura === "a-h-fauchement" && isOwned("a-h-fauchement");
