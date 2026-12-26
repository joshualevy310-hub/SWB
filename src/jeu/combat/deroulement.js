/* Début, coups reçus, esquive et fin d'un combat solo */

SWB.combat.comboLen = function (enemy, t) {
  if (enemy.T.boss) {
    let a = 1;
    for (; a < enemy.T.comboMax && Math.random() < enemy.T.comboP;) {
      a++;
    }
    return a;
  }
  let s;
  if (game.free) {
    s = game.free.combos ? Math.min(0.75, COMBO_CHANCE[enemy.type] * 1.5 + 0.1) : 0;
  } else {
    s = game.wave < 3 || t ? 0 : Math.min(0.55, COMBO_CHANCE[enemy.type] + (game.wave - 3) * 0.03);
  }
  if (game.free && t) {
    s *= 0.4;
  }
  let n = 1;
  if (Math.random() < s) {
    n = 2;
    if ((game.free ? enemy.type === "rapide" || game.free.combos : game.wave >= 7) && !t && Math.random() < s * 0.6) {
      n = 3;
    }
  }
  return n;
};

SWB.combat.sideFor = function (att, slot) {
  return att === "hookL" ? -1 : att === "hookR" ? 1 : att === "jab" ? (slot > 0.55 ? -1 : 1) : slot > 0.55 ? 1 : -1;
};

SWB.combat.mulberry32 = function (e) {
  return () => {
    e |= 0;
    e = (e + 1831565813) | 0;
    let t = Math.imul(e ^ (e >>> 15), 1 | e);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
};

SWB.combat.params = function () {
  if (game.tuto) return game.tuto.P;
  const baseParams = SWB.combat.baseParams();
  if (isBeginner() && game.game === "classic") {
    baseParams.wind *= 1.35;
    baseParams.idle *= 1.3;
    baseParams.strike *= 1.12;
  }
  return baseParams;
};

SWB.combat.baseParams = function () {
  if (game.game === "ranked") {
    const attackN = game.attackN;
    return {
      wind: Math.max(170, 850 * Math.pow(0.965, attackN)),
      strike: Math.max(100, 170 * Math.pow(0.988, attackN)),
      idle: Math.max(60, 750 * Math.pow(0.955, attackN)),
      upper: true,
      feint: attackN >= 10 ? 0.12 : 0,
      combo: attackN >= 35 ? 0.4 : attackN >= 16 ? 0.28 : 0,
      triple: attackN >= 35,
    };
  }
  if (game.game === "ultimate") {
    const t = Math.min(SWB.combat.urbanStreak() / MAX_SPEED_STREAK, 1) * SPEEDUP_EXPONENT;
    const urbanStreak = SWB.combat.urbanStreak();
    return {
      wind: Math.max(160, 820 * Math.pow(0.972, t)),
      strike: Math.max(95, 170 * Math.pow(0.989, t)),
      idle: Math.max(40, 700 * Math.pow(0.962, t)),
      upper: true,
      feint: urbanStreak >= 15 ? 0.1 : 0,
      combo: urbanStreak >= 45 ? 0.42 : urbanStreak >= 22 ? 0.28 : 0,
      triple: urbanStreak >= 45,
      ...(game.uUI > 0 ? { wind: 42, strike: 40, idle: 12, feint: 0, combo: 0, triple: false } : urbanEventParams()),
      ...SWB.combat.urbanFixedWind(820 * Math.pow(0.972, t), 170 * Math.pow(0.989, t), 700 * Math.pow(0.962, t)),
    };
  }
  const round = game.round;
  return {
    wind: Math.max(300, 950 - (round - 1) * 85),
    strike: 170,
    idle: Math.max(220, 950 - (round - 1) * 90),
    upper: round >= 2,
    feint: round >= 3 ? 0.16 : 0,
    combo: round >= 4 ? 0.3 : 0,
    triple: false,
  };
};

SWB.combat.pickAttack = function (params) {
  const list = ["jab", "hookL", "hookR"];
  if (params.upper) {
    list.push("upper");
  }
  return list[Math.floor(gameRandom() * list.length)];
};

SWB.combat.start = function (e) {
  SWB.ui.expireLoan();
  noticeKey = "";
  if (currentNotice?.defer) {
    SWB.ui.holdNotification();
  }
  game.player.hamA = null;
  SWB.combat.forgetFingers();
  SWB.engine.perfStartControl();
  strikeInk.length = 0;
  lastAttackAt = -1 / 0;
  byId("cornerAdvice").hidden = true;
  SWB.combat.badgesControl(null);
  SWB.engine.audio();
  if (e && !SWB.combat.start.picked && !game.tuto && e === "vs") {
    if (game.vsKey !== "online") {
      game.vsKey;
    }
  }
  SWB.combat.start.picked = false;
  game.paused = false;
  try {
    byId("pauseOv").hidden = true;
  } catch (err) {
    SWB.engine.reportIncident("combat.start.1", err);
  }
  if (
    e &&
    !game.tuto &&
    !(
      e === "vs" &&
      (["ranked", "stia", "sangsue"].includes(game.vsKey) || (game.vsKey === "online" && !net.match?.friendly))
    )
  )
    try {
      SWB.ui.loadShow(
        e === "vs"
          ? { ranked: "Duel classé", stia: "STIA", online: "Duel en ligne", train: "Entraînement", sangsue: "Sangsue" }[
              game.vsKey
            ] || (String(game.vsKey || "").startsWith("career") ? "Carrière" : "Box to box")
          : game.bossNext || e === "boss"
            ? "Boss"
            : MODE_LABELS[e] || e,
        850,
      );
    } catch (err) {
      SWB.engine.reportIncident("combat.start.2", err);
    }
  if (e) {
    game.backTo = game.lastScr || "menu";
  }
  if (e && e !== "vs") {
    game.arena = null;
  }
  if (e === "vs" && game.vsKey === "train") {
    e = "trainvs";
  }
  if (e === "trainvs") {
    game.free = {
      vs: true,
      train: game.aca && game.acaCfg ? game.acaCfg : SWB.training.trainingConfig(),
      counter: true,
      combos: true,
      maxAtk: 1,
      speed: "normal",
      n: 1,
      lineup: ["voyou"],
    };
    game.boss = null;
    game.vsKey = "train";
    e = "vs";
  } else if (e === "freevs") {
    game.free = { vs: true, counter: true, combos: true, maxAtk: 1, speed: "normal", n: 1, lineup: ["voyou"] };
    game.boss = null;
    e = "vs";
  } else if (e === "free") {
    game.free = Object.assign({}, save.free);
    game.boss = null;
    e = "urban";
  } else if (e === "boss") {
    const weeklyBoss2 = weeklyBoss();
    game.boss = { B: weeklyBoss2, T: Object.assign({ boss: true }, weeklyBoss2) };
    game.free = null;
    e = "urban";
    game.arena = "ar-boss";
  } else {
    if (e) {
      game.free = null;
      game.boss = null;
    }
  }
  {
    const dsBtnEl = byId("dsBtn");
    if (dsBtnEl) {
      dsBtnEl.hidden = true;
    }
  }
  try {
    SWB.duel.richResultOff();
  } catch (err) {
    SWB.engine.reportIncident("combat.start.3", err);
  }
  game.overFn = null;
  clearTimeout(game.overT);
  game.game = e || game.game;
  game.runId = (game.runId || 0) + 1;
  game.stDone = false;
  game.scythe = null;
  game.souls = 0;
  game.soulPulse = 0;
  game.dko = null;
  game.lastKoAt = -1e9;
  game.flowHitFx = null;
  Object.assign(game, {
    mode: "play",
    t: 0,
    active43: 0,
    settled43: false,
    hp: 100,
    score: 0,
    streak: 0,
    dodges: 0,
    perfects: 0,
    feintsRead: 0,
    round: 1,
    roundDodges: 0,
    roundHits: 0,
    cash49: 0,
    rec44: null,
    runCoins: 0,
    speed: 1,
    fx: [],
    shake: 0,
    flash: 0,
    wave: 1,
    enemies: [],
    kos: 0,
    counters: 0,
    waveClearAt: 0,
    punch: null,
    punchUntil: 0,
    rng: null,
    attackN: 0,
    countEnd: 0,
    flowUntil: 0,
    flowHits: [],
    justs: 0,
    dodgeLeads: [],
    dodgeGrades: { normal: 0, early: 0, just: 0, perfect: 0 },
    flows: 0,
    bossHits: 0,
    runXP: 0,
    coinDetail: "",
    second: false,
    skipped42: false,
    chanceAsked: false,
    pKoAt: 0,
    flowChain: null,
    uMom: null,
    uiSeq: null,
    uAdv: null,
    uAdvNext: 22,
    uResetBase: 0,
    uMomNext: 12,
    uUI: 0,
    uInv: 0,
    uBonus: 0,
    uResetAt: null,
    uBotDodge: null,
    uBotFlash: 0,
    uLastPunch: 0,
    uMomN: 0,
  });
  byId("chancePop").hidden = true;
  game.modRun =
    isModActive() && !(game.game === "vs" && (game.vsKey === "online" || net.match || game.pvp)) && !game.tuto;
  if (game.modRun && !SWB.combat.start.modWarn) {
    SWB.combat.start.modWarn = true;
    setTimeout(
      () =>
        SWB.ui.toast(
          "Réglages modo actifs",
          "Ce combat ne compte pas : ni fans, ni stats, ni records. Coupe-les dans l’écran Modo.",
          "Modo",
        ),
      600,
    );
  }
  if (game.modRun) {
    const modSettings2 = modSettings();
    SWB.tools.modApply();
    if (game.game === "ultimate") {
      game.streak = game.score = Math.max(0, +modSettings2.uStart || 0);
      game.uMomNext = game.streak + (modSettings2.momEvery || 18);
      try {
        game.speed = 820 / SWB.combat.params().wind;
      } catch (err) {
        SWB.engine.reportIncident("combat.start.4", err);
      }
    }
  }
  if (game.game !== "vs") {
    game.vs = null;
  }
  game.foeEmo = null;
  game.foeLook = null;
  game.foeEq = null;
  game.uShield = 0;
  game.uBreath = 0;
  game.chestStep = 0;
  game.chestWon = game.offer50 = null;
  setTimeout(SWB.tools.recordStart, 0);
  byId("atkbar").hidden = true;
  if (!game.tuto) {
    byId("tutoBox").hidden = true;
    byId("tutoSkip").hidden = true;
  }
  Object.assign(game.player, { stance: "center", held: false, minUntil: 0, stunUntil: 0, hitUntil: 0 });
  Object.assign(game.bot, {
    phase: "idle",
    start: 0,
    dur: 1100,
    att: null,
    queue: [],
    chainPos: 0,
    chainLen: 1,
    feint: false,
    swap: null,
    shown: null,
  });
  SCREENS.forEach((screen) => (byId(screen).hidden = true));
  document.querySelector(".app").classList.remove("inmenu", "tabs-on");
  document.querySelector(".app").classList.toggle("vsm", game.game === "vs");
  byId("tabbar").hidden = true;
  byId("quitBtn").hidden = false;
  byId("quitBtn").textContent = "✕";
  delete byId("quitBtn").dataset.sure;
  const t = game.game === "urban";
  byId("bCounter").hidden = !t;
  dodgePad.classList.toggle("five", t);
  if (t) {
    byId("bCounter").innerHTML = '<span class="ar">✱</span>Contre';
    SWB.combat.spawnWave(
      game.modRun && !game.boss && !game.free ? clamp(Math.round(modSettings().wave) || 1, 1, 99) : 1,
    );
  } else if (game.game === "duel") {
    game.bot.dur = 0;
    SWB.combat.setPadMode("def");
  } else if (game.game === "vs") {
    SWB.duel.fightInit();
    try {
      SWB.ui.oppCardShow(game.vs);
    } catch (err) {
      SWB.engine.reportIncident("combat.start.5", err);
    }
  } else {
    SFX.bell();
    SWB.ui.fx(
      game.tuto ? "TUTORIEL" : game.game === "ultimate" ? "ULTIME" : "ROUND 1",
      viewW / 2,
      viewH * 0.2,
      game.game === "ultimate" ? COLORS.gold : COLORS.text,
      44,
      1100,
    );
    if (!game.tuto) {
      game.foeEq = SWB.duel.randEquip(game.game === "ultimate");
      game.foeLook = SWB.engine.lookFrom(game.foeEq);
      const entranceVariant2 = entranceVariant(SWB.duel.pickEntree(game.foeEq.entree), game.foeEq.guard);
      game.foeEmo = EMOTES[entranceVariant2] ? { id: entranceVariant2, t0: game.vt } : null;
      game.player.emo = SWB.duel.myEntree();
      game.bot.dur = Math.max(
        2900,
        Math.min(
          4800,
          (game.foeEmo
            ? Math.max(
                SWB.emotes.emoteLength(game.foeEmo.id),
                EMOTES[game.foeEmo.id].f[EMOTES[game.foeEmo.id].f.length - 1].t,
              )
            : 0) + 350,
        ),
      );
    }
  }
  game.runEmoFans = 0;
  game.runFans = 0;
  if (game.player.emo && game.player.emo.entry) {
    SWB.progress.addFans(1, "entree");
  }
  game.coachRun = coachActive();
  if (game.coachRun) {
    SWB.ui.fx(
      "ENTRAÎNEUR ACTIF · SANS RECORD NI PALMARÈS",
      viewW / 2,
      viewH * 0.3,
      "#7fe9ff",
      Math.min(20, viewW * 0.045),
      1600,
    );
  }
  SWB.ui.hud();
  SWB.combat.paintPad();
};

SWB.combat.setPhase = function (phase, t) {
  game.bot.phase = phase;
  game.bot.start = game.t;
  game.bot.dur = t;
  if (phase === "windup") {
    game.bot.wind = t;
  }
};

SWB.combat.startWindup = function () {
  const bot = game.bot;
  const params = SWB.combat.params();
  if (game.tuto && game.t < game.tuto.holdUntil) {
    SWB.combat.setPhase("idle", Math.min(400, game.tuto.holdUntil - game.t));
    return;
  }
  if (!bot.queue.length && game.tuto && game.tuto.step.kind === "flow") {
    bot.queue = [SWB.combat.pickAttack(params), SWB.combat.pickAttack(params), SWB.combat.pickAttack(params)];
    bot.chainPos = 0;
    bot.chainLen = 3;
  } else if ((game.game === "ultimate" && SWB.combat.urbanEventQueue(bot, params)) || bot.queue.length) {
    bot.chainPos++;
  } else {
    bot.queue.push(SWB.combat.pickAttack(params));
    if (gameRandom() < params.combo) {
      bot.queue.push(SWB.combat.pickAttack(params));
      if (params.triple && gameRandom() < 0.4) {
        bot.queue.push(SWB.combat.pickAttack(params));
      }
    }
    bot.chainPos = 0;
    bot.chainLen = bot.queue.length;
  }
  bot.att = bot.queue.shift();
  bot.side = ATTACKS[bot.att].side;
  game.attackN++;
  bot.feint = bot.chainLen === 1 && gameRandom() < params.feint;
  if (game.game === "ultimate" && game.uAdv && game.uAdv.type === "joga") {
    bot.feint = game.uAdv.k++ % 4 !== 3;
  }
  bot.trapped = false;
  bot.dodged = false;
  bot.strike = params.strike;
  SWB.combat.setPhase("windup", params.wind * (bot.chainPos > 0 ? 0.75 : 1));
};

SWB.combat.resolve = function () {
  if (game.tuto) return SWB.training.tutorialResolve();
  const bot = game.bot;
  const player = game.player;
  const attack = ATTACKS[bot.att];
  const playerGeometry = SWB.engine.playerGeometry();
  const phx = playerGeometry.phx;
  const l = playerGeometry.phy - playerGeometry.pu * 1.4;
  const r = game.game === "ultimate" && game.uUI > 0;
  if (r) {
    player.stance = attack.dodge;
    player.inputAt = game.t - Math.min(40, bot.strike * 0.5);
    game.uUI--;
    game.uUIdone = (game.uUIdone || 0) + 1;
    game.uUIret = game.t + 45;
    player.minUntil = game.t + 45;
    SWB.ui.fx(
      "×" + game.uUIdone,
      viewW / 2 + (Math.random() - 0.5) * viewW * 0.3,
      viewH * (0.5 + Math.random() * 0.1),
      "#e6efff",
      30,
      320,
    );
    if (!game.uUI) {
      SWB.ui.fx("LE FLOW · " + game.uUIdone + " ESQUIVES", viewW / 2, viewH * 0.3, "#e6efff", 26, 1100);
      game.uUIdone = 0;
      game.bot.start = game.t;
      game.bot.phase = "idle";
      game.bot.dur = 700;
    }
    game.premFx = { t0: game.vt, k: "ui" };
  }
  if (SWB.render.clearsStrike(player, attack)) {
    bot.dodged = true;
    const grade = SWB.ui.grade(game.t - player.inputAt, bot.strike, bot.wind);
    const f = grade === "just" || grade === "perfect";
    const u = grade === "just";
    game.dodgeGrades[grade]++;
    game.dodgeLeads.push(Math.round(game.t - player.inputAt));
    game.streak++;
    game.dodges++;
    if (f) {
      game.perfects++;
    }
    if (u) {
      game.justs = (game.justs || 0) + 1;
      if (game.justs >= 10) {
        SWB.ui.unlock("just10");
      }
      if (game.justs >= 25) {
        SWB.ui.unlock("just25");
      }
    }
    if (!r) {
      SWB.ui.flowDodge();
    }
    if (!r) {
      SWB.progress.addDaily("dodges");
      if (u) {
        SWB.progress.addDaily("just");
      }
      if (f) {
        SWB.progress.addDaily("perfect");
      }
    }
    if (game.game === "ultimate") {
      if (u && !r) {
        SWB.ui.fx("JUSTESSE", phx, l - 30, "#ff7a5f", 24, 600);
      }
      game.score = game.streak;
      if (!r) {
        game.speed = 820 / SWB.combat.params().wind;
      }
      SWB.combat.dodgeFeedback(grade);
      if (!r) {
        SWB.combat.urbanBoostDodge();
        SWB.combat.urbanBoostMaybe();
        SWB.combat.urbanEventMaybe();
      }
      if (!r) {
        SWB.ui.fx("+1", phx, l, f ? COLORS.gold : COLORS.text, 30, 600);
      }
      if (game.streak === MAX_SPEED_STREAK) {
        SWB.ui.fx("VITESSE MAX", viewW / 2, viewH * 0.28, COLORS.red, 36, 1200);
      }
      if (game.streak % 10 === 0) {
        bot.queue = [];
        game.uBreath = game.t + 1500;
        SWB.ui.fx(`PALIER ${game.streak} · SOUFFLE`, viewW / 2, viewH * 0.24, "#7fe9ff", 24, 1200);
      }
      if (game.streak % 25 === 0 && !game.uShield) {
        game.uShield = 1;
        SFX.trophy();
        SWB.ui.fx("BOUCLIER GAGNÉ : 1 COUP ENCAISSÉ", viewW / 2, viewH * 0.32, "#7fe9ff", 20, 1500);
        SWB.ui.hud();
      }
      if (game.streak === 20 || game.streak === 40) {
        SWB.duel.urbanEvolve(game.streak);
      }
      SWB.progress.addDaily("ustreak", game.streak);
    } else {
      game.roundDodges++;
      SWB.combat.dodgeFeedback(grade);
      const score = (u ? 30 : f ? 20 : 10) * (1 + Math.floor(game.streak / 5));
      game.score += score;
      if (u) {
        SWB.ui.fx("JUSTESSE +" + score, phx, l, "#ff7a5f", 32);
      } else if (f) {
        SWB.ui.fx("PARFAIT +" + score, phx, l, COLORS.gold, 30);
      } else {
        SWB.ui.fx("ESQUIVÉ +" + score, phx, l, COLORS.text, 26);
      }
      if (game.roundDodges >= 8) {
        const c = game.roundHits === 0;
        game.round++;
        game.roundDodges = 0;
        game.roundHits = 0;
        game.hp = Math.min(100, game.hp + 10);
        SWB.progress.addDaily("round", game.round);
        if (c) {
          SWB.ui.unlock("clean");
        }
        setTimeout(() => {
          if (game.mode === "play") {
            SFX.bell();
            SWB.ui.fx("ROUND " + game.round, viewW / 2, viewH * 0.2, COLORS.text, 44, 1100);
            SWB.ui.fx(c ? "ROUND PROPRE" : "EN GARDE", viewW / 2, viewH * 0.2 + 40, COLORS.gold, 22, 1100);
          }
        }, 350);
      }
    }
    SWB.ui.checkRun();
  } else SWB.combat.takeHit(bot.att, attack.dmg, phx, l);
  SWB.ui.hud();
};

SWB.combat.takeHit = function (att, dmg, phx, n) {
  if (isModRun() && modSettings().god) {
    SWB.ui.fx("INVINCIBLE", phx, n, "#9ff5e2", 20, 400);
    return;
  }
  const player = game.player;
  player.hitUntil = game.t + 420;
  player.hitKind39 = att;
  player.hitDir = att === "hookL" ? 1 : att === "hookR" ? -1 : 0;
  SWB.stats.statsHook("hit");
  game.shake = reducedMotion ? 0 : 14;
  game.flash = 1;
  SFX.hit();
  if (game.game === "ultimate") {
    if (game.uShield) {
      game.uShield--;
      SFX.shield();
      game.shake = reducedMotion ? 0 : 8;
      SWB.ui.fx(
        game.uShield
          ? `BOUCLIER ! · ${formatInfinite(game.uShield)} restant${game.uShield > 1 ? "s" : ""}`
          : "BOUCLIER !",
        phx,
        n,
        "#7fe9ff",
        34,
      );
      SWB.ui.coachTip(att);
      SWB.ui.hud();
      return;
    }
    SWB.ui.fx("TOUCHÉ", phx, n, COLORS.red, 34);
    SWB.combat.gameOver();
    return;
  }
  if (game.boss) {
    game.bossHits++;
    if (game.boss.rage) {
      game.boss.rageHit = true;
    }
  }
  SWB.combat.styleHit();
  SWB.ui.coachTip(att);
  game.hp -= dmg;
  game.streak = 0;
  game.roundHits++;
  if (game.game === "urban") {
    game.flowHits = [];
  }
  SWB.ui.fx("-" + dmg, phx, n, COLORS.red, 34);
  if (game.hp <= 0) {
    game.hp = 0;
    SWB.combat.gameOver();
  }
};

SWB.combat.gameOver = function () {
  if (game.boss) return SWB.combat.bossEnd(false);
  if (
    game.game === "urban" &&
    !game.free &&
    !game.tuto &&
    !game.coachRun &&
    game.wave >= 9 &&
    !game.second &&
    !game.chanceAsked
  ) {
    game.chanceAsked = true;
    game.mode = "chance";
    byId("chancePop").querySelector("[data-watch-video]")?.remove();
    byId("chanceNo").insertAdjacentHTML(
      "beforebegin",
      SWB.progress.videoButtonReward("wave", "Passer la vague · hors classement"),
    );
    byId("chancePop").hidden = false;
    byId("chanceTxt").textContent = `Vague ${game.wave} · ${game.score} points`;
    return;
  }
  byId("chancePop").hidden = true;
  game.pKoAt = game.vt;
  if (!game.free && !game.tuto) {
    SWB.stats.statsMode(SWB.stats.currentStatsMode()).kod++;
  }
  game.mode = "over";
  SWB.network.logRun(game.game === "urban" ? "urbain" : game.game === "ultimate" ? "ultime" : game.game, "loss");
  SWB.ui.fx("K.O.", viewW / 2, viewH * 0.35, COLORS.red, 70, 1400);
  const game2 = game.game;
  const t = game2 === "ultimate" ? game.streak : game.score;
  const s = game2 === "ultimate" ? "bestU" : game2 === "urban" ? (game.free ? "bestF" : "bestR") : "bestC";
  const n = !game.coachRun && !game.second && !game.modRun && t > (save[s] || 0);
  if (n) {
    save[s] = t;
  }
  if (!game.free && !game.coachRun && !game.second && !game.modRun && !game.tuto)
    for (const r of ["records", "urban"]) {
      const d = save.periods57?.[r];
      if (d && ["bestR", "bestU"].includes(s)) {
        d[s] = Math.max(d[s] || 0, t);
      }
    }
  let a = 0;
  if (game.second) {
    setTimeout(
      () => SWB.ui.toast("Hors classement", "Score avec seconde chance : il ne compte pas au classement", "Urbain"),
      1300,
    );
  }
  if (
    !game.free &&
    !game.coachRun &&
    !game.tuto &&
    !game.second &&
    !game.modRun &&
    (game2 === "urban" || game2 === "ultimate") &&
    t > 0
  ) {
    const r = game2 === "urban" ? "topR" : "topU";
    const d = (save[r] = SWB.engine.topList(r));
    const now = Date.now();
    d.push({ s: t, at: now, x: game2 === "urban" ? game.wave : game.perfects });
    d.sort((u, p) => p.s - u.s || u.at - p.at);
    d.splice(5);
    a = d.findIndex((u) => u.at === now) + 1;
  }
  SWB.engine.persist();
  SWB.chests.dropModeChest();
  if (a) {
    setTimeout(
      () =>
        SWB.ui.toast(
          `${a === 1 ? "1er" : a + "e"} de ton top 5`,
          `${game2 === "urban" ? "Urbain" : "Ultime"} · ${t}`,
          "Classement",
        ),
      1300,
    );
  }
  const runId = game.runId;
  setTimeout(() => {
    if (game.runId !== runId || game.mode !== "over") return;
    (game2 === "ultimate"
      ? [
          ["Série", game.streak],
          ["Vitesse max", "x" + game.speed.toFixed(1)],
          ["Esquives parfaites", game.perfects],
          ["Record", save.bestU],
        ]
      : game2 === "urban"
        ? [
            ["Score", game.score],
            ["Vague atteinte", game.wave],
            ["Adversaires K.O.", game.kos],
            ["Record", game.free ? save.bestF || 0 : save.bestR],
          ]
        : [
            ["Score", game.score],
            ["Esquives", game.dodges],
            ["Round atteint", game.round],
            ["Record", save.bestC],
          ]
    ).forEach(([text, text2], index) => {
      byId("l" + (index + 1)).textContent = text;
      byId("v" + (index + 1)).textContent = text2;
      byId("v" + (index + 1)).classList.toggle("new", index === 3 && n);
    });
    byId("koTitle").textContent = "K.O.";
    byId("koTitle").className = "ko";
    byId("again").textContent = "Revanche";
    SWB.ui.renderGain();
    game.player.stance = "center";
    SWB.combat.paintPad();
    SWB.combat.renderResult(false, n);
    byId("endTip").hidden = false;
    SWB.ui.show("over");
    byId("again").focus({ preventScroll: true });
  }, 900);
};

SWB.combat.update = function () {
  if (game.game === "ultimate" && (SWB.combat.urbanTick(), SWB.combat.urbanEventTick(), SWB.combat.flowSequenceTick()))
    return;
  const bot = game.bot;
  const t = game.t - bot.start;
  if (bot.phase === "idle" && t >= bot.dur) {
    if (game.game === "ultimate" && game.uInv > game.t) {
      bot.start = game.t;
      bot.dur = 200;
    } else {
      SWB.combat.startWindup();
    }
  } else if (bot.phase === "windup" && t >= bot.dur) {
    if (bot.feint) {
      SWB.combat.feintReveal();
      if (game.mode === "play") {
        SWB.combat.setPhase("recover", 300);
      }
    } else {
      SWB.combat.setPhase("strike", bot.strike);
      if (game.game === "ultimate" && game.uUI > 0 && bot.att && ATTACKS[bot.att]) {
        game.player.stance = ATTACKS[bot.att].dodge;
        game.player.minUntil = game.t + bot.strike + 45;
        game.uUIret = 0;
      }
    }
  } else if (bot.phase === "strike" && t >= bot.dur) {
    SWB.combat.resolve();
    if (game.mode === "play") {
      SWB.combat.setPhase("follow", game.game === "ultimate" && game.uUI > 0 ? 18 : Math.min(240, bot.strike * 1.4));
    }
  } else if (bot.phase === "follow" && t >= bot.dur)
    SWB.combat.setPhase(
      "recover",
      game.game === "ultimate" ? (game.uUI > 0 ? 4 : Math.min(180, SWB.combat.params().idle * 0.5)) : 180,
    );
  else if (bot.phase === "recover" && t >= bot.dur) {
    const params = SWB.combat.params();
    const n = game.game === "ultimate" && game.uBreath > game.t ? game.uBreath - game.t : 0;
    SWB.combat.setPhase(
      "idle",
      Math.max(n, bot.queue.length ? Math.min(120, params.idle) : params.idle * (0.7 + gameRandom() * 0.6)),
    );
  }
};

SWB.combat.recordRoundMetrics = function (fight, t) {
  if (!fight.started || fight.over || fight.online) return;
  const s = fight.meter50 || (fight.meter50 = { time: 0, energy: 0, empty: 0, rounds: [0, 0], hp1: null });
  s.time += t;
  s.energy += t * fight.pAtk.v;
  s.rounds[(fight.round || 1) - 1] += t;
  if (fight.pAtk.v < 1) {
    s.empty += t;
  }
};

SWB.combat.clearance = function (botStep, botStance) {
  return botStep?.weak ? 1 - Math.exp((-Math.max(0, game.t - botStep.at) * 0.6) / 40) : 1;
};

SWB.combat.tactics = function () {
  return {
    chains: { 2: { starts: 0, landed: 0 }, 3: { starts: 0, landed: 0 } },
    thirdDodged: 0,
    thirdParried: 0,
    exhaustedMs: 0,
    creditShots: 0,
    shots: Object.fromEntries(["jab", "hookL", "hookR", "upper"].map((e) => [e, { attempts: 0, spent: 0, damage: 0 }])),
  };
};

const gameRandom = () => (game.rng ? game.rng() : Math.random());

const isModActive = () => (devUnlocked || !!save.modAcc) && !!(save.mod && save.mod.on);

const urbanEventParams = () => {
  const uAdv = game.uAdv;
  return uAdv
    ? uAdv.type === "rage"
      ? { wind: 820 / 2.2, strike: 120, idle: 70, feint: 0, combo: 0, triple: false }
      : uAdv.type === "clone"
        ? { feint: 0, combo: 0, triple: false }
        : uAdv.type === "joga"
          ? { combo: 0, triple: false }
          : {}
    : {};
};
