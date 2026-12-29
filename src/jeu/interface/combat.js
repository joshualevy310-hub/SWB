/* Pause, textes flottants et compteurs pendant le combat */

/* une ligne du tableau de fin de combat */
SWB.ui.resultLine = function (row, label, value) {
  byId("l" + row).textContent = label;
  byId("v" + row).textContent = value;
  byId("v" + row).classList.remove("new");
};

SWB.ui.checkRun = function () {
  SWB.chests.modeChestWatch();
  const streak = game.streak;
  if (!game.free && !game.tuto && !game.modRun && !game.coachRun) {
    const t = save.best43 || (save.best43 = {});
    for (const s of ["streak", "perfects", "feintsRead", "counters", "justs", "flows"])
      t[s] = Math.max(t[s] || 0, game[s] || 0);
    t[game.game] = Math.max(t[game.game] || 0, streak || 0);
  }
  if (game.dodges >= 1) {
    SWB.ui.unlock("premier");
  }
  if (game.game === "classic" || game.game === "ultimate") {
    if (streak >= 10) {
      SWB.ui.unlock("serie10");
    }
    if (streak >= 25) {
      SWB.ui.unlock("serie25");
    }
    if (streak >= 50) {
      SWB.ui.unlock("serie50");
    }
    if (streak >= 100) {
      SWB.ui.unlock("serie100");
    }
  }
  if (game.perfects >= 10) {
    SWB.ui.unlock("parfait10");
  }
  if (game.feintsRead >= 5) {
    SWB.ui.unlock("feintes5");
  }
  if (game.game === "classic") {
    if (game.round >= 5) {
      SWB.ui.unlock("round5");
    }
    if (game.round >= 10) {
      SWB.ui.unlock("round10");
    }
  }
  if (game.game === "ultimate") {
    if (streak >= 100) {
      SWB.ui.unlock("exo-ult");
    }
    if (streak >= 30) {
      SWB.ui.unlock("u30");
    }
    if (streak >= MAX_SPEED_STREAK) {
      SWB.ui.unlock("umax");
    }
    if (streak >= 75) {
      SWB.ui.unlock("u75");
    }
    if (streak >= 120) {
      SWB.ui.unlock("u120");
    }
  }
  if (game.game === "urban") {
    if (game.counters >= 10) {
      SWB.ui.unlock("contre10");
    }
    if (save.kos >= 50) {
      SWB.ui.unlock("ko50");
    }
    if (save.kos >= 200) {
      SWB.ui.unlock("ko200");
    }
    if (streak >= 30 && !game.free) {
      SWB.ui.unlock("serie30u");
    }
  }
};

/* N'écrit dans la page que ce qui change. Une valeur réécrite, même identique, oblige le téléphone à refaire la mise en
   page : à chaque image, ça suffit à faire sauter des images. */
const hudShown = new Map();
const hudWrite = function (id, key, value) {
  const slot = id + "." + key;
  if (hudShown.get(slot) === value) return;
  hudShown.set(slot, value);
  if (key === "width" || key === "fontSize") byId(id).style[key] = value;
  else byId(id)[key] = value;
};

SWB.ui.hud = function () {
  SWB.emotes.updateEmoteButton();
  const show = SWB.ui.hudValues(game.game);
  SWB.combat.updateHud(game.game, show);
  hudWrite("score", "textContent", String(show.score));
  hudWrite("coins", "textContent", net.dev ? "∞" : String(save.coins));
  hudWrite("hpLbl", "textContent", show.label);
  hudWrite("hpFill", "width", show.bar + "%");
  hudWrite("hpFill", "className", show.tone);
  hudWrite("combo", "innerHTML", show.combo);
  hudWrite("round", "textContent", show.round);
};

/* ce que disent les barres du haut, selon le mode */
SWB.ui.hudValues = function (game2) {
  const show = { score: game2 === "ultimate" ? game.streak : game.score, label: "Toi", tone: "", combo: "" };
  if (game2 === "vs" && game.vs) {
    const fight = game.vs;
    show.score = `${Math.max(0, game.hp)} – ${fight.botHp}`;
    show.bar = (Math.max(0, game.hp) / (fight.pMax || 100)) * 100;
    show.tone = game.hp <= 35 ? "low" : "";
    if (fight.started && game.mode === "play") {
      const left = Math.max(0, Math.ceil((fight.endAt - game.t) / 1000));
      show.combo = fight.endAt === Infinity ? "∞" : `${hasRounds(fight) ? `R${fight.round || 1} · ` : ""}${left} s`;
    }
    show.round = fight.mind46 ? STRATEGIES[fight.mind46.id][0] : fight.d.name;
  } else if (game2 === "duel") {
    const match = net.match;
    const duelClock = match ? SWB.combat.duelClock() : null;
    show.score = match ? `${match.myPts} – ${match.oppPts}` : "0 – 0";
    if (duelClock && duelClock.phase === "fight") {
      show.label = `Session ${duelClock.k + 1}/${ONLINE_DUEL.n} · ${Math.ceil(duelClock.left / 1000)} s`;
      show.bar = Math.round((duelClock.left / ONLINE_DUEL.session) * 100);
      show.tone = duelClock.left < 5000 ? "low" : "gold";
    } else {
      show.label = duelClock && duelClock.phase === "break" ? "Changement de rôle" : "Duel";
      show.bar = 100;
    }
    if (match && game.mode === "play") {
      if (match.role === "atk") show.combo = match.feintArmed ? "Feinte armée" : "Tu attaques";
      else if (match.role === "def") show.combo = "Tu défends";
    }
    show.round = match && match.bot ? "Entraînement" : "Duel";
  } else if (game2 === "ultimate") {
    show.label = "Vitesse";
    show.bar = Math.round(clamp((game.speed - 1) / (820 / 160 - 1), 0, 1) * 100);
    show.tone = "gold";
    if (game.mode === "play") {
      const shield = game.uShield ? " · \uE103" + (game.uShield > 1 ? "×" + formatInfinite(game.uShield) : "") : "";
      show.combo = `x${game.speed.toFixed(1)}${shield}`;
    }
    show.round = "Ultime";
  } else {
    show.bar = Math.max(0, game.hp);
    show.tone = game.hp <= 35 ? "low" : "";
    const times = 1 + Math.floor(game.streak / 5);
    if (game.streak >= 2) show.combo = `Combo ${game.streak}${times > 1 ? " · x" + times : ""}`;
    else if (game2 === "urban" && game.mode === "play") show.combo = `${standingEnemies().length} en face`;
    if (game2 === "urban") show.round = game.boss ? "Boss" : "Vague " + game.wave;
    else show.round = game.tuto ? "Tutoriel" : "Round " + game.round;
  }
  return show;
};

SWB.ui.fx = function (text, t, s, color, size = 28, life = 800) {
  /* un même message répété au même endroit se prolonge au lieu de s'empiler */
  const r =
    typeof text === "string" &&
    !/\d/.test(text) &&
    game.fx.find((d) => d.text === text && game.vt - d.t0 < d.life && Math.abs(d.x - t) < 30 && Math.abs(d.y - s) < 60);
  if (r) {
    r.t0 = Math.max(r.t0, game.vt - r.life * 0.25);
    return;
  }
  game.fx.push({
    text: text,
    x: t,
    y: s,
    color: color,
    size: size,
    t0: game.vt,
    life: life,
    badge37: game.mode === "play" && !game.tuto ? SWB.ui.classifyStudio(text, t, s, color, size) : null,
  });
};

SWB.ui.pauseQuitText = function () {
  const fight = game.vs;
  return game.game === "vs" &&
    fight &&
    !fight.over &&
    !fight.aca &&
    !fight.train &&
    fight.key !== "intro" &&
    game.mode === "play"
    ? "Abandonner (défaite)"
    : "Quitter la partie";
};

SWB.ui.pauseSet = function (e) {
  byId("pauseQuit").textContent = SWB.ui.pauseQuitText();
  byId("pauseMute").textContent = "Son : " + (soundOn ? "activé" : "coupé");
  if (e && !canPauseOffline()) {
    if (game.mode !== "play") return;
    game.paused = false;
    byId("pauseOv").hidden = false;
    byId("pauseSub").textContent = "Le combat continue : pas de pause ici";
    return;
  }
  if (!e && !canPauseOffline()) {
    byId("pauseOv").hidden = true;
    game.paused = false;
    return;
  }
  game.paused = !!e;
  byId("pauseOv").hidden = !game.paused;
  if (e && game.paused) {
    SWB.combat.forgetFingers();
  }
  if (game.paused) {
    const t = { classic: "Classique", ultimate: "Ultime", urban: "Urbain", vs: "Box to box", boss: "Boss" };
    byId("pauseSub").textContent = game.boss
      ? game.boss.B.name
      : (t[game.game] || "") + (game.game === "urban" && game.wave ? " · vague " + game.wave : "");
    try {
      SWB.combat.release();
    } catch (err) {
      SWB.engine.reportIncident("ui.pauseSet.1", err);
    }
    guardKeyHeld = false;
  }
};

SWB.ui.quitGame = function () {
  if (game.mode === "play") {
    SWB.stats.recordFight(game.game, "quit");
  }
  game.overFn = null;
  clearTimeout(game.overT);
  SWB.chests.dropModeChest(true);
  if (game.game === "vs" && game.vs && game.vs.aca) {
    game.aca = null;
    game.vs.over = true;
    game.mode = "over";
    SWB.ui.backAfterGame();
    return;
  }
  if (game.game === "vs" && game.vs && game.vs.train && !game.vs.over && game.mode === "play") {
    game.vs.over = true;
    game.mode = "over";
    SWB.duel.trainEnd(game.vs, false, true);
    return;
  }
  if (game.game === "vs" && game.vs && game.vs.online && !game.vs.over) {
    game.hp = 0;
    game.vs.withdraw47 = true;
    SWB.duel.netSendAttack("res", { k: "ko", withdraw47: true });
    SWB.duel.fightEnd("ko");
    return;
  }
  if (
    game.game === "vs" &&
    game.vs &&
    !game.vs.over &&
    game.mode === "play" &&
    !game.vs.aca &&
    game.vs.key !== "intro" &&
    !game.tuto
  ) {
    game.vs.quit = true;
    game.hp = 0;
    SWB.duel.fightEnd("ko");
    return;
  }
  if (game.game === "duel" && net.match) {
    try {
      SWB.combat.leaveMatch(net.match);
    } catch (err) {
      SWB.engine.reportIncident("ui.quitGame.1", err);
    }
    net.match = null;
  }
  if (game.mode === "play" && !game.free && !game.tuto) {
    SWB.stats.statsRun(SWB.stats.currentStatsMode(), "quit");
  }
  if (game.vs) {
    game.vs.over = true;
  }
  if (game.tuto) {
    game.tuto = null;
  }
  byId("tutoBox").hidden = true;
  byId("tutoSkip").hidden = true;
  byId("emoBtn").hidden = true;
  byId("emoWheel").hidden = true;
  game.aca = null;
  game.mode = "menu";
  SWB.ui.backAfterGame();
};

const canPauseOffline = () =>
  game.mode === "play" && !game.tuto && game.game !== "duel" && !(game.game === "vs" && game.vs && game.vs.online);
