/* Premier combat guidé */

SWB.training.tutorialStart = function (tutorialFirstTest = 0) {
  SWB.stats.recordEvent("step", { step: "Tutoriel commencé" });
  game.tuto = { i: tutorialFirstTest };
  SWB.combat.start("classic");
  game.foeLook = SWB.engine.lookFrom({ gloves: "g-rouge", outfit: "o-survet-blanc" });
  SWB.training.tutorialGo(tutorialFirstTest, 1800);
};

SWB.training.tutorialGo = function (tutorialFirstTest, delay = 1500) {
  if (!save.tuto) {
    save.tutoStep484 = tutorialFirstTest;
    SWB.engine.persist();
  }
  game.tuto.tip484 = null;
  if (TUTORIAL_STEPS[tutorialFirstTest] && TUTORIAL_STEPS[tutorialFirstTest].kind === "vs") {
    const tuto = game.tuto;
    tuto.i = tutorialFirstTest;
    tuto.step = TUTORIAL_STEPS[tutorialFirstTest];
    tuto.P = { wind: 1600, strike: 200, idle: 1000 };
    tuto.holdUntil = Infinity;
    SWB.training.tutorialText();
    setTimeout(() => {
      if (game.tuto === tuto) {
        SWB.training.tutorialFight();
      }
    }, delay);
    return;
  }
  const tuto = game.tuto;
  tuto.i = tutorialFirstTest;
  tuto.step = TUTORIAL_STEPS[tutorialFirstTest];
  tuto.n = 0;
  tuto.att = 0;
  tuto.hits = 0;
  tuto.perf = 0;
  tuto.chain = 0;
  tuto.flowSeen = false;
  tuto.mark = null;
  tuto.P = Object.assign(
    { wind: 1600, strike: 200, idle: 1000, upper: true, feint: 0, combo: 0, triple: false },
    tuto.step.P || {},
  );
  tuto.holdUntil = game.t + delay;
  game.bot.queue = [];
  SWB.training.tutorialText();
};

SWB.training.tutorialText = function () {
  const tuto = game.tuto;
  const step = tuto.step;
  const tutoBoxEl = byId("tutoBox");
  tutoBoxEl.hidden = false;
  byId("tutoSkip").hidden = false;
  byId("tutoSkip").textContent = tuto.i < TUTORIAL_FIRST_TEST ? "Passer aux tests →" : "Passer l’intro →";
  byId("tStep").textContent = `Tutoriel · étape ${tuto.i + 1}/${TUTORIAL_STEPS.length}`;
  byId("tTitle").textContent = step.title;
  byId("tText").textContent = tuto.tip484 || TUTORIAL_STEPS[tuto.i].text;
  byId("tutorialRetry").hidden = tuto.i >= 8;
  tutoBoxEl.style.setProperty("--avance", (100 * (1 + tuto.i)) / TUTORIAL_STEPS.length + "%");
  byId("tProg").textContent =
    step.kind === "vs"
      ? "Bot : 50 PV"
      : step.kind === "test"
        ? `Coups ${tuto.att}/${step.attacks} · touches ${tuto.hits}/${step.maxHits}${step.needPerfect ? ` · parfaite ${Math.min(1, tuto.perf)}/1` : ""}`
        : step.kind === "flow"
          ? tuto.flowSeen
            ? "Tu es en flow !"
            : `Esquives d'affilée ${tuto.chain}/3`
          : `${tuto.n}/${step.goal}`;
};

SWB.training.tutorialNext = function () {
  const tuto = game.tuto;
  SWB.ui.fx("BIEN JOUÉ !", viewW / 2, viewH * 0.42, COLORS.gold, 34, 1200);
  SFX.coin();
  if (tuto.i + 1 >= TUTORIAL_STEPS.length) {
    tuto.done = true;
    tuto.holdUntil = Infinity;
    setTimeout(SWB.training.tutorialFinish, 1300);
    return;
  }
  SWB.training.tutorialGo(tuto.i + 1, 2200);
};

SWB.training.tutorialCheck = function () {
  const tuto = game.tuto;
  const step = tuto.step;
  if ((step.kind === "basic" || step.kind === "grade" || step.kind === "feint") && tuto.n >= step.goal)
    return SWB.training.tutorialNext();
  if (step.kind === "test" && tuto.att >= step.attacks) {
    if (tuto.hits <= step.maxHits && (!step.needPerfect || tuto.perf >= 1)) return SWB.training.tutorialNext();
    SWB.ui.fx("RATÉ, ON RECOMMENCE", viewW / 2, viewH * 0.42, COLORS.red, 26, 1500);
    tuto.att = 0;
    tuto.hits = 0;
    tuto.perf = 0;
    tuto.holdUntil = game.t + 1800;
  }
  SWB.training.tutorialText();
};

SWB.training.tutorialResolve = function () {
  const tuto = game.tuto;
  const step = tuto.step;
  const bot = game.bot;
  const player = game.player;
  const playerGeometry = SWB.engine.playerGeometry();
  const phx = playerGeometry.phx;
  const r = playerGeometry.phy - playerGeometry.pu * 1.4;
  tuto.tip484 = null;
  if (SWB.render.clearsStrike(player, ATTACKS[bot.att])) {
    bot.dodged = true;
    const grade = SWB.ui.grade(game.t - player.inputAt, bot.strike, bot.wind);
    const tutorialGrade = TUTORIAL_GRADES[grade];
    SWB.ui.fx(tutorialGrade[0], phx, r, tutorialGrade[1], 26, 800);
    SWB.combat.dodgeFeedback(grade);
    if (step.kind === "basic") {
      tuto.n++;
    } else if (step.kind === "grade")
      if (grade === step.grade) {
        tuto.n++;
      } else {
        const u = ["early", "normal", "perfect", "just"];
        tuto.tip484 =
          (u.indexOf(grade) < u.indexOf(step.grade) ? "Un peu plus tard. " : "Un peu plus tôt. ") +
          TUTORIAL_STEPS[tuto.i].text;
      }
    else {
      if (step.kind === "flow") {
        tuto.chain++;
        if (tuto.chain >= 3 && !flowActive()) {
          game.flowUntil = performance.now() + FLOW.dur;
          SWB.ui.fx("FLOW", viewW / 2, viewH * 0.26, "#7fe9ff", 56, 1100);
          SWB.engine.tone(220, 0.6, "sine", 0.25, 110);
          SWB.engine.noise(0.5, 0.25, 600, 0.5);
        }
      } else {
        if (step.kind === "test") {
          tuto.att++;
          if (grade === "just" || grade === "perfect") {
            tuto.perf++;
          }
        }
      }
    }
  } else {
    player.hitUntil = game.t + 420;
    player.hitKind39 = bot.att;
    player.hitDir = bot.att === "hookL" ? 1 : bot.att === "hookR" ? -1 : 0;
    game.shake = reducedMotion ? 0 : 10;
    game.flash = 0.7;
    SFX.hit();
    if (step.hints) {
      tuto.tip484 =
        "Sur ce coup, " +
        ATTACKS[bot.att].hint
          .replace(/[←→↑↓]/g, "")
          .trim()
          .toLowerCase() +
        ". " +
        TUTORIAL_STEPS[tuto.i].text;
    }
    SWB.ui.fx("TOUCHÉ", phx, r, COLORS.red, 26);
    if (step.kind === "flow") {
      tuto.chain = 0;
    }
    if (step.kind === "test") {
      tuto.att++;
      tuto.hits++;
    }
  }
  SWB.training.tutorialCheck();
};

SWB.training.tutorialFeint = function () {
  const tuto = game.tuto;
  const bot = game.bot;
  const playerGeometry = SWB.engine.playerGeometry();
  const n = playerGeometry.bfy - playerGeometry.bu * 4.6;
  const player = game.player;
  tuto.tip484 = bot.trapped ? "Tu as réagi au départ du bras. Attends de voir si le poing avance." : null;
  if (bot.trapped) {
    SFX.trap();
    player.stunUntil = game.t + 450;
    player.stance = "center";
    player.held = false;
    SWB.combat.paintPad();
    SWB.ui.fx("TU AS BOUGÉ : SONNÉ", playerGeometry.bx, n, COLORS.red, 22);
  } else {
    SFX.coin();
    SWB.ui.fx("FEINTE LUE !", playerGeometry.bx, n, COLORS.gold, 24);
    if (tuto.step.kind === "feint") {
      tuto.n++;
    }
  }
  SWB.training.tutorialCheck();
};

SWB.training.tutorialTick = function () {
  const tuto = game.tuto;
  if (!(!tuto || tuto.done || tuto.step.kind !== "flow")) {
    if (flowActive()) {
      if (!tuto.flowSeen) {
        tuto.flowSeen = true;
        SWB.training.tutorialText();
      }
    } else {
      if (tuto.flowSeen) {
        tuto.flowSeen = false;
        SWB.training.tutorialNext();
      }
    }
  }
};

SWB.training.tutorialFight = function () {
  const tuto = game.tuto;
  if (tuto) {
    game.vsKey = "intro";
    SWB.combat.start("vs");
    game.vs.look = SWB.engine.lookFrom({ gloves: "g-rouge", outfit: "o-survet-blanc" });
    byId("tutoBox").hidden = true;
    SWB.training.tutorialText();
    byId("tutoBox").hidden = true;
    setTimeout(() => {
      if (game.tuto === tuto && game.vs && !game.vs.over) {
        SWB.ui.fx("TEST 2/2 · METS-LE K.O.", viewW / 2, viewH * 0.5, COLORS.gold, 26, 1800);
      }
    }, 600);
  }
};

SWB.training.tutorialFightEnd = function (fight, judge) {
  const tuto = game.tuto;
  SWB.ui.fx(
    judge ? "TEST RÉUSSI !" : "K.O. · ON RECOMMENCE",
    viewW / 2,
    viewH * 0.35,
    judge ? COLORS.gold : COLORS.red,
    judge ? 44 : 30,
    1600,
  );
  if (judge) {
    SFX.coin();
    game.player.emo = { id: isOwned(save.equip.emote) ? save.equip.emote : "e-poing", t0: game.vt, win: true };
    setTimeout(() => {
      if (game.tuto === tuto) {
        SWB.training.tutorialFinish();
      }
    }, 2600);
  } else {
    setTimeout(() => {
      if (game.tuto === tuto) {
        SWB.training.tutorialFight();
      }
    }, 2200);
  }
};

SWB.training.tutorialSkipAll = function () {
  if (game.mode === "play" || game.mode === "over" || game.mode === "chance") {
    SWB.ui.quitGame();
  }
  SWB.training.tutorialFinish(true);
};

SWB.training.tutorialFinish = function (e) {
  const t = !save.tuto;
  game.tuto = null;
  delete save.tutoStep484;
  save.tuto = true;
  SWB.stats.recordEvent("step", { step: e ? "Intro passée" : "Tutoriel terminé" });
  if (t) {
    save.settings.diff = "debutant";
    if (!e) {
      SWB.progress.recordTransaction(ECO.tutorial, "Tutoriel", "coins", "intro");
    }
  }
  SWB.engine.persist();
  byId("tutoBox").hidden = true;
  byId("tutoSkip").hidden = true;
  SWB.ui.show("menu");
  SWB.ui.toast(
    e ? "Intro passée" : "Tutoriel terminé",
    t
      ? e
        ? "Difficulté Débutant (modifiable dans Réglages) · tu peux refaire le tutoriel dans Réglages"
        : "+" + ECO.tutorial + " pièces · difficulté Débutant (modifiable dans Réglages)"
      : "Bon combat",
    e ? "Tutoriel" : "Bravo",
  );
  SWB.stats.checkLogin();
};

SWB.training.tutorialGaugeY = function () {
  const tutoBoxEl = byId("tutoBox");
  return tutoBoxEl.hidden ? 12 : tutoBoxEl.offsetHeight + 22;
};

SWB.training.drawTutorialGauge = function () {
  const tuto = game.tuto;
  if (!tuto || !tuto.step.gauge) return;
  const bot = game.bot;
  const s = tuto.P.wind + tuto.P.strike;
  const tutorialGaugeY = SWB.training.tutorialGaugeY();
  const a = Math.min(viewW - 40, 320);
  const l = (viewW - a) / 2;
  const r = 14;
  const d = s - SWB.ui.earlyLead(tuto.P.strike, tuto.P.wind);
  const f = s - (tuto.P.strike + PERFECT_MARGIN);
  const u = s - JUST_WINDOW;
  const p = (h) => l + a * clamp(h / s, 0, 1);
  ctx.save();
  ctx.fillStyle = "rgba(13,20,36,0.8)";
  ctx.fillRect(l - 6, tutorialGaugeY - 6, a + 12, r + 26);
  for (const [h, g, color] of [
    [0, d, "#5b6478"],
    [d, f, COLORS.blue],
    [f, u, COLORS.gold],
    [u, s, "#ff7a5f"],
  ]) {
    ctx.fillStyle = color;
    ctx.fillRect(p(h), tutorialGaugeY, p(g) - p(h), r);
  }
  ctx.font = '700 10px "Barlow Condensed", "Arial Narrow", sans-serif';
  ctx.fillStyle = COLORS.text;
  ctx.textAlign = "center";
  ctx.fillText("TROP TÔT", (p(0) + p(d)) / 2, tutorialGaugeY + r + 11);
  ctx.fillText("NORMALE", (p(d) + p(f)) / 2, tutorialGaugeY + r + 11);
  ctx.textAlign = "right";
  /* PARFAITE s'arrête avant JUSTESSE : les deux mots se chevauchaient */
  ctx.fillText(
    "PARFAITE",
    l + a - ctx.measureText(SWB.catalog.translate("JUSTESSE")).width - 7,
    tutorialGaugeY + r + 11,
  );
  ctx.fillStyle = "#ff7a5f";
  ctx.fillText("JUSTESSE", l + a, tutorialGaugeY - 1 > 0 ? tutorialGaugeY + r + 11 : tutorialGaugeY);
  let c = null;
  if (bot.phase === "windup") {
    c = game.t - bot.start;
  } else {
    if (bot.phase === "strike") {
      c = tuto.P.wind + (game.t - bot.start);
    }
  }
  if (c !== null) {
    ctx.fillStyle = "#ffffff";
    ctx.fillRect(p(c) - 1.5, tutorialGaugeY - 4, 3, r + 8);
  }
  if (tuto.mark !== null && (bot.phase === "windup" || bot.phase === "strike" || bot.phase === "follow")) {
    ctx.fillStyle = "#7fe9ff";
    ctx.beginPath();
    ctx.moveTo(p(tuto.mark), tutorialGaugeY - 2);
    ctx.lineTo(p(tuto.mark) - 5, tutorialGaugeY - 9);
    ctx.lineTo(p(tuto.mark) + 5, tutorialGaugeY - 9);
    ctx.closePath();
    ctx.fill();
  }
  ctx.restore();
};

SWB.ui.drawTutorialGesture = function (bot) {
  const dodge = ATTACKS[bot.att].dodge;
  const x = viewW * 0.5;
  const y = SWB.training.tutorialGaugeY() + (game.tuto.step.gauge ? 53 : 21);
  ctx.save();
  ctx.translate(x, y);
  const a = dodge === "left" ? -1 : dodge === "right" ? 1 : 0;
  const l = dodge === "back" ? -1 : dodge === "down" ? 1 : 0;
  const r = reducedMotion ? 1 : SWB.render.smoothPose(((game.t - bot.start) % 740) / 520);
  ctx.fillStyle = "#0c101eee";
  ctx.beginPath();
  ctx.roundRect(-95, -21, 190, 42, 18);
  ctx.fill();
  ctx.strokeStyle = "#ffcb60";
  ctx.lineWidth = 2;
  ctx.translate(-64, 0);
  SWB.engine.line(ctx, -a * 11, -l * 11, a * 11, l * 11);
  ctx.beginPath();
  ctx.arc(a * (r * 22 - 11), l * (r * 22 - 11), 5, 0, Math.PI * 2);
  ctx.fillStyle = "#ffcb60";
  ctx.fill();
  ctx.restore();
  SWB.render.drawText(ATTACKS[bot.att].hint, x + 15, y + 2, 15, COLORS.text);
};
