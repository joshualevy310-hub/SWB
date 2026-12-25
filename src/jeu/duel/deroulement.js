/* Le duel : tes attaques, impacts, esquives, rounds et fin */

SWB.duel.decisionBias = function (fight) {
  return fight.d.rank ? 0.3 : 1;
};

SWB.duel.decisionWeight = function (fight, t, s) {
  const n = fight.mind46;
  if (!n) return s;
  const a = fight.botHp <= fight.botMax * 0.38;
  const stance = n.stance;
  const r = fight.bAtk.v < 3.6;
  if (t === "rest") {
    const p =
      [
        n.turn % 2 ? 0.83 : 1.22,
        n.turn % 3 === 2 ? 1.68 : 1.06,
        1.05,
        r ? 1.32 : 0.78,
        n.wasFake ? 0.51 : 0.8,
        1,
        a ? 0.74 : 1.18,
      ][stance] *
      (n.conserve ? 1.32 : n.impatient ? 0.76 : n.patient ? 1.14 : 1) *
      (stance === 1 && n.lastBurst ? 1.44 : 1);
    const c =
      fight.d.rank && fight.endAt - game.t < 12000
        ? fight.botHp > game.hp + 8
          ? 1 + 0.7 * fight.d.skill
          : fight.botHp < game.hp - 8
            ? 1 - 0.36 * fight.d.skill
            : 1
        : 1;
    return s * c * (1 + (p - 1) * SWB.duel.decisionBias(fight));
  }
  const f =
    {
      guard: [-0.03, -0.025, 0.04, 0.105, -0.035, 0, a ? -0.09 : 0.045],
      counter: [0.02, -0.055, 0.24, -0.03, 0, 0, a ? 0.12 : -0.04],
      interrupt: [-0.05, -0.05, 0.19, -0.12, -0.015, 0, a ? 0.13 : -0.05],
      switch: [0.065, 0.04, -0.01, -0.025, 0.18, 0, a ? -0.035 : 0.012],
    }[t][stance] * SWB.duel.decisionBias(fight);
  return fight.d.rank
    ? clamp(s + f * (t === "switch" ? fight.d.skill : 1), 0.01, t === "guard" ? 0.35 : t === "switch" ? 0.28 : 0.9)
    : clamp(s + f, 0, t === "guard" ? 0.35 : t === "switch" ? 0.28 : 0.9);
};

SWB.duel.fightUpdate = function (e) {
  const fight = game.vs;
  if (!fight || fight.over) return;
  try {
    SWB.combat.adaptationDanceTick(fight);
  } catch (err) {
    SWB.engine.reportIncident("duel.fightUpdate.1", err);
  }
  try {
    SWB.combat.guardTick(fight, e);
  } catch (err) {
    SWB.engine.reportIncident("duel.fightUpdate.2", err);
  }
  {
    const n = game.player.stance === "center" && !(fight.my && !fight.my.resolved) && !fight.guard;
    const a = game.bot.phase === "idle" && fight.botStance === "center";
    SWB.combat.staminaTick(fight.pAtk, e, n);
    if (fight.bAtk !== fight.pAtk) {
      SWB.combat.staminaTick(fight.bAtk, e, a);
    }
  }
  if (!fight.started) {
    if (game.t < (fight.cEnd || COUNTDOWN_MS)) return;
    if (fight.round === 2 && !fight.r2Healed) {
      fight.r2Healed = true;
      const pMax = fight.pMax || 100;
      const botMax = fight.botMax || 100;
      const knockdownHpLoss2 = knockdownHpLoss(game.hp, pMax);
      const knockdownHpLoss3 = knockdownHpLoss(fight.botHp, botMax);
      if (fight.meter50) {
        fight.meter50.heal = { player: knockdownHpLoss2, opponent: knockdownHpLoss3 };
      }
      game.hp = Math.min(pMax, game.hp + knockdownHpLoss2);
      fight.botHp = Math.min(botMax, fight.botHp + knockdownHpLoss3);
      SWB.ui.fx(`ROUND 2 · +${knockdownHpLoss2} PV`, viewW / 2, viewH * 0.62, "#5fe39a", 26, 1400);
      try {
        SFX.trophy();
      } catch (err) {
        SWB.engine.reportIncident("duel.fightUpdate.3", err);
      }
    }
    fight.started = true;
    fight.round = fight.round || 1;
    if (!fight.startT0) {
      fight.startT0 = game.t;
    }
    fight.startT = fight.startT0;
    fight.rStart = game.t;
    fight.pLastAct = game.t;
    fight.bLastAct = game.t;
    fight.endAt =
      fight.train || fight.sg
        ? Infinity
        : hasRounds(fight)
          ? game.t + (fight.round === 1 ? ROUND1_MS : ROUND2_MS)
          : game.t + NO_TIME_LIMIT;
    if (fight.train) {
      setTimeout(
        () =>
          SWB.training.trainingTip(
            "go",
            SWB.training.drillTraining(fight)
              ? "Crochet G ↔ direct  ·  Crochet D ↔ uppercut"
              : fight.noAtk
                ? "Frappe quand tu veux : chaque coup qui touche te redonne de l’endurance."
                : "Esquive pendant l’armé : quand son gant recule, bouge.",
          ),
        900,
      );
    }
    SFX.bell();
    fight.boxeT = game.t;
  }
  SWB.combat.trackRhythm(fight, e);
  SWB.combat.recordRoundMetrics(fight, e);
  if (
    fight.q &&
    fight.q.length &&
    fight.my &&
    fight.my.resolved &&
    game.t - fight.my.t0 >= fight.my.w + BOT_STRIKE.strike + SWB.training.recoveryTime(fight)
  ) {
    const atk = fight.q.shift();
    if (game.t >= game.player.stunUntil) {
      SWB.duel.fightAttack(atk, true);
    } else {
      fight.q = [];
    }
  }
  const s = fight.my;
  if (fight.online) {
    if (s && !s.resolved && game.t - s.t0 > 2500) {
      s.resolved = true;
    }
    fight.botStance = STANCE_OFFSETS[fight.online.oppStance] ? fight.online.oppStance : "center";
    fight.botStanceUntil = game.t + 100;
  } else if (s && !s.resolved) {
    const n = game.t - s.t0;
    /* feinte avancée du joueur : le doigt du bot était déjà parti pour le coup montré, il ne peut plus le retenir */
    if (s.fooled && game.t >= s.fooled.reactAt) {
      const shown = s.fooled;
      s.fooled = null;
      shown.reacted = true;
      SWB.duel.botReact(shown);
    }
    /* un bot classé qui avait prévu d'attendre la fin de la feinte l'a bien lue : bouger sur la même image n'est pas mordre */
    const outwaited = fight.d.rank && s.feint && s.reactAt >= s.t0 + s.w + (s.plan?.hold ? 0 : SWB.duel.botLag(false));
    if (!s.reacted && !outwaited && (game.t >= s.reactAt || (!fight.d.rank && s.feint && n >= s.w - 40))) {
      s.reacted = true;
      SWB.duel.botReact(s);
    }
    if (s.feint && n >= s.w && !SWB.duel.botPressing(fight, s)) {
      s.resolved = true;
      if (s.moved) {
        s.bit = true;
      }
      SWB.duel.fightFeintEnd(s);
    } else {
      if (!s.feint && n >= s.w + BOT_STRIKE.strike) {
        s.resolved = true;
        SWB.duel.fightImpact(s);
      }
    }
  }
  if (
    !fight.over &&
    (fight.botStance !== "center" && game.t >= fight.botStanceUntil && (fight.botStance = "center"),
    SWB.duel.botThink(e),
    !fight.over)
  ) {
    try {
      SWB.duel.reportTick(fight, e);
    } catch (err) {
      SWB.engine.reportIncident("duel.fightUpdate.4", err);
    }
    if (game.t >= fight.endAt) {
      if (hasRounds(fight) && fight.round === 1) {
        SWB.duel.fightRoundBreak(fight);
      } else if (hasRounds(fight)) {
        SWB.duel.fightJudges(fight);
      } else {
        SWB.duel.fightEnd("time");
      }
    }
    SWB.ui.hud();
  }
};

SWB.duel.fightRoundBreak = function (fight) {
  if (fight.meter50) {
    fight.meter50.hp1 = game.hp;
  }
  fight.step50 = null;
  fight.round = 2;
  fight.pG = Math.min(1, guardLevel(fight, "p") + 0.25);
  fight.bG = Math.min(1, guardLevel(fight, "b") + 0.25);
  fight.parryAt = 0;
  fight.bGuard = null;
  fight.guard = null;
  fight.started = false;
  fight.cEnd = game.t + ROUND_BREAK_MS;
  fight.my = null;
  fight.q = [];
  fight.botStance = "center";
  Object.assign(game.bot, { phase: "idle", start: game.t, dur: ROUND_BREAK_MS + 700, att: null, queue: [] });
  game.player.stance = "center";
  try {
    const lca = fight.lca;
    if (lca) {
      lca.t = SWB.training.activeFightTime(fight);
      lca.r1 = SWB.duel.reportSnapshot(lca);
      fight.judgeR1 = SWB.duel.judgeCards({ p: lca.p, b: lca.b, t: lca.t, ev: lca.ev });
      fight.judgeR1.t0 = game.vt;
    }
  } catch (err) {
    SWB.engine.reportIncident("duel.fightRoundBreak.1", err);
  }
  try {
    SWB.engine.soundPlay("imp_heavy", { gain: 0.4 });
  } catch (err) {
    SWB.engine.reportIncident("duel.fightRoundBreak.2", err);
  }
};

SWB.duel.trainEnd = function (fight, judge, s) {
  if (!s) {
    fight.koAt = game.vt;
    if (!judge) {
      game.pKoAt = game.vt;
    }
  }
  if (judge && !s) {
    playVictoryEmote(fight);
  }
  if (!s) {
    SWB.ui.fx(judge ? "K.O. !" : "K.O.", viewW / 2, viewH * 0.35, judge ? COLORS.gold : COLORS.red, 60, 1400);
  }
  game.coinDetail = "";
  const overFn = () => {
    byId("koTitle").textContent = SWB.catalog.translate("Séance terminée");
    byId("koTitle").className = "draw";
    const myStats = fight.ps;
    const a = Object.values(myStats.dodgeOK).reduce((total, d) => total + d, 0);
    [
      ["Coups placés", fight.hits],
      ["Esquives réussies", a],
      ["Feintes qui ont mordu", myStats.feintBit],
      ["Touches en FA", myStats.advHit || 0],
    ].forEach(([r, text], index) => {
      byId("l" + (index + 1)).textContent = SWB.catalog.translate(r);
      byId("v" + (index + 1)).textContent = text;
      byId("v" + (index + 1)).classList.remove("new");
    });
    byId("gain").textContent = SWB.catalog.translate("Entraînement : pas de pièces, pas d’Elo, pas de stats.");
    byId("again").textContent = SWB.catalog.translate("Recommencer");
    byId("dsBtn").hidden = !fight.ps;
    game.player.stance = "center";
    SWB.combat.paintPad();
    SWB.ui.show("over");
  };
  if (s) {
    clearTimeout(game.overT);
    game.overFn = null;
    overFn();
    return;
  }
  SWB.duel.endScene(overFn, {
    hint: judge ? END_SCENE.hint : END_SCENE.hintLost,
    auto: fight.film452 ? SWB.emotes.emoteLength(fight.film452.id) : END_SCENE.auto,
  });
};

SWB.duel.fightEnd = function (e) {
  if (game.vs) {
    game.vs.end44 = e;
  }
  if (game.vs?.quit) {
    SWB.stats.recordFight("duel", "quit");
  }
  const fight = game.vs;
  if (!fight || fight.over) return;
  fight.elapsed481 = fight.started || fight.startT0 ? SWB.training.activeFightTime(fight) : 0;
  fight.over = true;
  game.mode = "over";
  fight.bGuard = null;
  {
    const bot = game.bot;
    if (bot && ["windup", "strike", "follow", "fstrike"].includes(bot.phase)) {
      bot.phase = "idle";
      bot.start = game.t;
      bot.dur = 1000000;
      bot.queue = [];
      bot.att = null;
    }
  }
  const judge =
    e === "forfeit" ||
    (fight.botHp <= 0 && game.hp > 0) ||
    (e === "time" && !fight.d.koOnly && game.hp > fight.botHp) ||
    (e === "judges" && fight.judge && fight.judge.res === 1);
  if (String(fight.key).startsWith("acaexam") && game.aca) return SWB.training.academyExamEnd(fight, judge);
  if (fight.aca && game.aca && !game.aca.done) return SWB.training.academyFightEnd(fight, judge);
  if (fight.train) return SWB.duel.trainEnd(fight, judge);
  if (fight.sg && judge) {
    try {
      SWB.duel.fightLogAdd(fight, true, false);
    } catch (err) {
      SWB.engine.reportIncident("duel.fightEnd.1", err);
    }
    return SWB.combat.sangsueWin(fight);
  }
  if (fight.sg && !fight.quit && game.sg && !game.sg.dead && !game.sg.cont && !game.sg.offered) {
    try {
      SWB.duel.fightLogAdd(fight, false, false);
    } catch (err) {
      SWB.engine.reportIncident("duel.fightEnd.2", err);
    }
    SWB.progress.settleEconomy("Sangsue", "loss");
    SWB.combat.sangsueOfferContinue(fight);
    return;
  }
  if (fight.sg && (SWB.combat.sangsueLose(fight), !fight.logged))
    try {
      SWB.duel.fightLogAdd(fight, false, false);
    } catch (err) {
      SWB.engine.reportIncident("duel.fightEnd.3", err);
    }
  if (fight.key === "intro" && game.tuto) return SWB.training.tutorialFightEnd(fight, judge);
  const judge2 =
    (e === "time" && !fight.d.koOnly && game.hp === fight.botHp) ||
    (e === "judges" && fight.judge && fight.judge.res === 0.5);
  SWB.duel.trackStrategy(fight, judge, judge2);
  fight.koTech = judge && hasRounds(fight) && (fight.round || 1) === 1 && fight.botHp <= 0;
  try {
    SWB.combat.streakApply(fight, judge, judge2);
  } catch (err) {
    console.error(err);
  }
  try {
    SWB.duel.fightLogAdd(fight, judge, judge2);
  } catch (err) {
    console.error(err);
  }
  try {
    if (fight.lca) {
      fight.lca.t = SWB.training.activeFightTime(fight);
      fight.lca.fin = SWB.duel.reportSnapshot(fight.lca);
      fight.judgeRounds = SWB.duel.judgeRounds(fight);
    }
  } catch (err) {
    SWB.engine.reportIncident("duel.fightEnd.4", err);
  }
  if (judge && !fight.online?.friendly) {
    if (
      !game.free &&
      !game.tuto &&
      !game.aca &&
      !fight.train &&
      !fight.quit &&
      save.equip.gloves === HAMMER_GLOVES &&
      fight.ps?.dmg > 0
    ) {
      const r = save.master49 || (save.master49 = { wins: 0, seen: {} });
      r.wins++;
      if (r.wins >= 25 && Object.keys(r.seen).length >= 12 && !save.owned["e-imprevisibilite"]) {
        save.owned["e-imprevisibilite"] = true;
        SWB.ui.toast("Imprévisibilité", "Maîtrise du marteau", "Hémorragique");
      }
    }
    try {
      const dropChest = SWB.chests.dropChest(fight);
      fight.chestWon = dropChest;
      if (dropChest) {
        game.coinDetail = (game.coinDetail || "") + ` · ${chestName(dropChest)} gagné`;
        setTimeout(() => {
          try {
            SFX.trophy();
            SWB.ui.toast(
              chestName(dropChest),
              `Coffre gagné · délai ${formatDuration(chestDurationMs(dropChest))} · onglet Duel`,
              "Coffres",
            );
          } catch (err) {
            SWB.engine.reportIncident("duel.fightEnd.5", err);
          }
        }, 1500);
      }
    } catch (err) {
      SWB.engine.reportIncident("duel.fightEnd.6", err);
    }
    if (fight.ghost && String(fight.ghost).startsWith("demo:")) {
      SWB.ui.weekAdd("spwin");
      const ghost = fight.ghost.slice(5);
      const trophy = TROPHIES.find((trophy) => trophy.bot === ghost);
      if (trophy) {
        SWB.ui.unlock(trophy.id);
      }
      if (TROPHIES.filter((trophy) => trophy.bot).every((trophy) => save.trophies[trophy.id])) {
        SWB.ui.unlock("b-tous");
      }
    }
    if (fight.ghost === "demo:carmo" && !carmoBeaten()) {
      SWB.ui.unlock("carmo");
      save.chGift = (save.chGift || 0) + 2;
      SWB.chests.chestSlots();
      setTimeout(() => {
        try {
          SFX.trophy();
          SWB.ui.toast(
            "2 coffres hémorragiques niv. 23",
            "L’ensemble démoniaque peut maintenant sortir des coffres hémorragiques · onglet Duel",
            "Coffres",
          );
        } catch (err) {
          SWB.engine.reportIncident("duel.fightEnd.7", err);
        }
      }, 2600);
    }
    if (fight.ghost === "demo:champion") {
      SWB.ui.unlock("champion");
      if (fight.taken === 0) {
        SWB.ui.unlock("premUI");
      }
      if (fight.taken === 0 && (fight.emoN || 0) >= 3) {
        SWB.ui.unlock("provoc");
      }
    }
    if (fight.key === "legende") {
      SWB.ui.unlock("vsleg");
    }
    save.vsWins = save.vsWins || {};
    save.vsWins[fight.key] = (save.vsWins[fight.key] || 0) + 1;
    SWB.engine.persist();
  }
  if (fight.online) {
    const online = fight.online;
    const d = judge ? 1 : judge2 ? 0.5 : 0;
    SWB.account.stopRival(online);
    SWB.account.opponentSummary(fight, judge, judge2, e);
    SWB.account.settleRival(fight, d, e);
    setTimeout(() => {
      online.finished = true;
      SWB.combat.leaveMatch(online);
      if (net.match === online) {
        net.match = null;
        SWB.network.renderOnline();
      }
    }, 1500);
  }
  if (fight.ranked) {
    fight.eloRes = SWB.network.rankedSettle(fight, judge ? 1 : judge2 ? 0.5 : 0);
  }
  game.coinDetail = "";
  game.lastGhost = null;
  byId("ghResult").hidden = true;
  byId("ghResOut").hidden = true;
  byId("crNext").hidden = true;
  if (fight.career) {
    const careerState2 = careerState();
    const crFight = game.crFight || {};
    if (judge && crFight.train && !careerState2.trained[crFight.stage]) {
      careerState2.trained[crFight.stage] = 1;
      careerState2.stars += 1;
      SWB.ui.fx("+1 ★", viewW / 2, viewH * 0.45, COLORS.gold, 40, 1400);
    } else {
      if (judge && !crFight.train && crFight.stage === careerState2.stage) {
        careerState2.stars += CAREER_STAGES[careerState2.stage].stars;
        SWB.ui.fx(`+${CAREER_STAGES[careerState2.stage].stars} ★`, viewW / 2, viewH * 0.45, COLORS.gold, 40, 1400);
        careerState2.stage++;
        if (careerState2.stage >= CAREER_STAGES.length) {
          SWB.ui.unlock("champion");
        }
      }
    }
    SWB.engine.persist();
    byId("crNext").hidden = false;
    byId("crNext").textContent = judge ? "Continuer la carrière" : "Retour à la carrière";
  }
  if (fight.ghost) {
    const ghostById = SWB.network.ghostById(fight.ghost);
    if (ghostById) {
      if (ghostById.demo) {
        const d = (save.ghostRec || {})[ghostById.name.toLowerCase()];
        if (d) {
          ghostById.w = Math.max(ghostById.w || 0, d.w || 0);
          ghostById.l = Math.max(ghostById.l || 0, d.l || 0);
        }
      }
      if (judge) {
        ghostById.w = (ghostById.w || 0) + 1;
      } else {
        if (!judge2) {
          ghostById.l = (ghostById.l || 0) + 1;
        }
      }
      save.ghostRec = save.ghostRec || {};
      save.ghostRec[ghostById.name.toLowerCase()] = { w: ghostById.w || 0, l: ghostById.l || 0 };
      SWB.engine.persist();
      game.lastGhost = {
        win: judge,
        score: `${Math.max(0, game.hp)} PV à ${Math.max(0, fight.botHp)}`,
        name: ghostById.name,
      };
      byId("ghResult").textContent = "Envoyer le résultat à " + ghostById.name;
      byId("ghResult").hidden = judge2 || !!ghostById.demo;
    }
  }
  try {
    if (!fight.online && !game.free) {
      SWB.duel.stiaRemember(fight);
      if (fight.mind46) {
        SWB.engine.persist();
      }
    }
  } catch (err) {
    SWB.engine.reportIncident("duel.fightEnd.8", err);
  }
  fight.koAt = game.vt;
  if (!judge && !judge2 && e !== "time") {
    game.pKoAt = game.vt;
  }
  try {
    if (!judge2 && e !== "time" && (judge ? fight.botHp <= 0 && game.hp >= 70 : game.hp <= 0 && fight.botHp >= 70)) {
      SWB.render.tomatoStart(fight, !judge);
    }
  } catch (err) {
    SWB.engine.reportIncident("duel.fightEnd.9", err);
  }
  if (!judge && !judge2 && e !== "time") {
    SWB.stats.statsMode(SWB.stats.currentStatsMode()).kod++;
  }
  SWB.network.logRun(
    fight.online
      ? "duel"
      : fight.ranked
        ? "duel hors ligne"
        : fight.ghost && String(fight.ghost).startsWith("demo:")
          ? "bot special"
          : "bot",
    judge ? "win" : judge2 ? "draw" : "loss",
  );
  if (fight.ranked && account.active) {
    queueMicrotask(() => SWB.account.pushProgress());
  }
  if (judge) {
    playVictoryEmote(fight);
  } else {
    if (!judge2 && !fight.online) {
      fight.foeEmo = {
        id: (fight.look && SWB.combat.ghostEmote(fight)) || SWB.combat.botWinEmo(fight),
        t0: game.vt,
        loop: true,
      };
    }
  }
  if (SWB.engine.crowdOn()) {
    SFX.crowd(judge || judge2 ? "cheer" : "ooh", 0.15);
  }
  SWB.ui.fx(
    judge ? "VICTOIRE" : judge2 ? "ÉGALITÉ" : "K.O.",
    viewW / 2,
    viewH * 0.35,
    judge ? COLORS.gold : judge2 ? COLORS.text : COLORS.red,
    60,
    1400,
  );
  const overFn = () => {
    byId("koTitle").textContent = fight.koTech ? "K.O. technique" : judge ? "Victoire" : judge2 ? "Égalité" : "Défaite";
    byId("koTitle").className = judge ? "win" : judge2 ? "draw" : "ko";
    [
      ["Toi", `${Math.max(0, game.hp)} PV`],
      [
        (fight.ghost && !String(fight.ghost).startsWith("demo:")
          ? "Fantôme de "
          : fight.ghost || fight.key === "clone" || fight.career || fight.online
            ? ""
            : "Bot ") + fight.d.name,
        `${fight.botHp} PV`,
      ],
      ["Coups placés", fight.hits],
      ["Coups encaissés", fight.taken],
    ].forEach(([label, value], index) => {
      SWB.ui.resultLine(index + 1, label, value);
    });
    SWB.ui.renderGain();
    byId("again").textContent = fight.online
      ? fight.online.friendly
        ? "Revanche amicale"
        : "Chercher un nouveau duel"
      : "Revanche";
    byId("dsBtn").hidden = !fight.ps;
    if (fight.online || fight.ranked) {
      const eloRes = fight.eloRes;
      byId("l3").textContent = fight.ranked ? "Elo hors ligne" : "Elo";
      byId("v3").textContent = eloRes?.scout
        ? "Reconnaissance " + eloRes.scout + "/" + SCOUT_MATCHES
        : eloRes
          ? `${eloRes.after} (${eloRes.after - eloRes.before >= 0 ? "+" : ""}${eloRes.after - eloRes.before})`
          : "—";
      byId("l4").textContent = "Coups placés · encaissés";
      byId("v4").textContent = `${fight.hits} · ${fight.taken}`;
    }
    try {
      SWB.duel.richResult(fight, judge, judge2);
    } catch (err) {
      console.error(err);
    }
    const cornerEl = byId("cornerAdvice");
    cornerEl.hidden = !!(judge || judge2 || !fight.ps);
    if (!cornerEl.hidden) {
      cornerEl.querySelector("span").textContent = SWB.duel.tipControl(fight.ps, fight);
    }
    if (fight.sg) {
      SWB.combat.sangsueOver(fight);
    }
    game.player.stance = "center";
    SWB.combat.paintPad();
    SWB.ui.show("over");
  };
  SWB.duel.endScene(overFn, {
    hint: (e === "judges" ? END_SCENE.judges : 0) + (judge ? END_SCENE.hint : END_SCENE.hintLost),
    auto: fight.film452 ? SWB.emotes.emoteLength(fight.film452.id) : END_SCENE.auto,
  });
};

SWB.duel.fightOpp = function (fight, t) {
  const name =
    fight.d && fight.d.name
      ? ((fight.ghost && !String(fight.ghost).startsWith("demo:") ? "Fantôme de " : "") + fight.d.name).replace(
          / · \d+$/,
          "",
        )
      : "Adversaire";
  const elo = Math.round(
    fight.online
      ? fight.online.oppElo || 1000
      : fight.ranked
        ? fight.ranked.opp
        : fight.sg
          ? 850 + 110 * ((game.sg && game.sg.n) || 1)
          : BOT_ELO[fight.key] || 1000,
  );
  return {
    hand: fight.online ? fight.oppHand : fight.d.hand,
    name: name,
    elo: fight.ranked?.scout ? 0 : elo /* rival de reconnaissance : niveau caché */,
    peak: fight.online?.oppPeak,
    smurf: !!fight.ranked?.smurf,
    eq: { ...(fight.oppEq || {}) },
    visual: fight.look || null,
    st: fight.online && fight.online.oppStat ? fight.online.oppStat : null,
    real: !!(fight.online || (fight.ranked && !fight.ranked.scout)),
  };
};

SWB.duel.fightInit = function () {
  const vsKey = game.vsKey || "normal";
  let ghostById = vsKey.startsWith("ghost:") ? SWB.network.ghostById(vsKey.slice(6)) : null;
  const parts = vsKey.startsWith("career:") ? vsKey.split(":") : null;
  const rankedOpponent = vsKey === "ranked" ? SWB.network.rankedOpponent() : null;
  if (rankedOpponent) {
    ghostById = { id: null, name: rankedOpponent.name, equip: rankedOpponent.equip, d: rankedOpponent.d };
  }
  const sangsueOpponent = vsKey === "sangsue" ? SWB.combat.sangsueOpponent() : null;
  if (sangsueOpponent) {
    ghostById = sangsueOpponent;
  }
  const stiaOpponent = vsKey === "stia" ? SWB.network.stiaOpponent() : null;
  if (stiaOpponent) {
    ghostById = { id: null, name: stiaOpponent.name, equip: stiaOpponent.equip, d: stiaOpponent.d };
  }
  const pvp = vsKey === "online" && game.pvp ? game.pvp : null;
  if (pvp) {
    ghostById = {
      id: null,
      name: playerNameOf(pvp.oppId),
      equip: pvp.oppEquip || {},
      d: { wind: 300, idle: [0, 0], react: 0, dodgeP: 0, biteP: 0, feint: 0, combo: 0, dmg: 1, hp: 100 },
    };
  }
  if (parts) {
    const careerStage = CAREER_STAGES[+parts[1]] || CAREER_STAGES[0];
    const p = parts[2] === "t";
    ghostById = {
      id: null,
      name: p ? "Partenaire de sparring" : careerStage.foe.name,
      equip: p
        ? { skin: "c-clair", face: "f-neutre", shorts: "s-blanc", gloves: "g-blanc", head: "casque" }
        : careerStage.foe.equip,
      d: p
        ? {
            wind: 560 + 40 * Math.max(0, 3 - +parts[1]),
            idle: [900, 1500],
            react: 330,
            dodgeP: 0.45,
            biteP: 0.45,
            feint: 0.1,
            combo: 0.15,
            dmg: 0.7,
            hp: 80,
          }
        : careerStage.foe.d,
    };
  }
  game.vs = {
    key: vsKey,
    ghost: ghostById ? ghostById.id : null,
    look: ghostById ? SWB.engine.lookFrom(ghostById.equip) : null,
    oppEq: ghostById ? ghostById.equip : null,
    d:
      vsKey === "clone"
        ? Object.assign(SWB.combat.cloneDifficulty(), { name: "Ton clone" })
        : ghostById
          ? Object.assign({}, ghostById.d, { name: ghostById.name })
          : BOTS[vsKey] ||
            (vsKey === "intro"
              ? SPARRING_BOT
              : vsKey === "acaexam"
                ? Object.assign({}, BOTS.normal, { name: "Examen de l’Académie", reward: 0 })
                : vsKey === "acaexam2"
                  ? Object.assign({}, BOTS.normal, {
                      name: "Examen 02",
                      reward: 0,
                      hp: 150,
                      wind: Math.round(BOTS.normal.wind * 0.85),
                      idle: BOTS.normal.idle.map((u) => Math.round(u * 0.85)),
                    })
                  : BOTS.normal),
    botHp: 100,
    pAtk: null,
    pDef: null,
    bAtk: null,
    bDef: null,
    my: null,
    feintArmed: false,
    botStance: "center",
    botStanceUntil: 0,
    botOpen: 0,
    botOpenMul: 1,
    fst: { ox: 0, oy: 0, sc: 1 },
    foeFlash: 0,
    started: false,
    endAt: Infinity,
    hits: 0,
    taken: 0,
    over: false,
  };
  game.vs.pAtk = game.vs.pDef = SWB.combat.newStamina(STAMINA_MAX, 450, 0);
  game.vs.bAtk = game.vs.bDef = SWB.combat.newStamina(STAMINA_MAX, 450, 0);
  game.vs.pA = SWB.combat.adaptationNew();
  game.vs.bA = SWB.combat.adaptationNew();
  if (game.vs.d.inf) {
    game.vs.bAtk = game.vs.bDef = SWB.combat.newStamina(99, 1, 1);
  }
  game.vs.pAtk.who = "p";
  game.vs.bAtk.who = "b";
  game.vs.pLastAct = 0;
  game.vs.bLastAct = 0;
  game.vs.passWarn = false;
  Object.assign(game.vs, { pRun: 0, bRun: 0, pFeintRun: 0, bFeintRun: 0, pVuln: false, bVuln: false, pExposed: 0 });
  game.vs.hpLog = [];
  game.vs.ps = SWB.duel.fightStatsNew();
  game.vs.bs = { atk: 0, hit: 0, dodged: 0, feint: 0, feintTrap: 0, dodges: 0, bites: 0, winded: 0 };
  if (!game.vs.look) {
    game.vs.oppEq =
      vsKey === "clone"
        ? { ...save.equip }
        : Object.hasOwn(DIFFICULTY_LABELS, vsKey)
          ? SWB.render.styleOutfit(BOT_ELO[vsKey] || 1000)
          : { gloves: "g-rouge" };
    game.vs.look = SWB.engine.lookFrom(game.vs.oppEq);
  }
  if (game.vs.d.bRegen) {
    game.vs.bAtk.regen = game.vs.d.bRegen;
  }
  if (ghostById?.champ) SWB.wardrobe.eliteHammer(game.vs);
  else if (!pvp && !rankedOpponent) {
    const u = game.vs.d;
    game.vs.d = Object.assign({}, u, {
      hp: game.vs.key === "acaexam2" || vsKey === "sangsue" ? u.hp || 150 : Math.min(100, u.hp || 100),
      react: (u.react || 250) * 1.12,
      dodgeP: (u.dodgeP || 0.5) * 0.9,
      wind: (u.wind || 500) * 1.06,
      dmg: (u.dmg || 1) * 0.92,
      stia: u.stia != null ? u.stia : vsKey.startsWith("ghost:demo:") ? 0.55 : 0.5,
    });
  }
  if (vsKey === "train" && game.free && game.free.train) {
    const train = game.free.train;
    game.vs.train = train;
    game.vs.d = SWB.training.trainingDifficulty(train);
    game.vs.d.name =
      train.type === "passif"
        ? "Sac de frappe"
        : { duel: "Duel", atk: "Attaquant", dodge: "Esquiveur" }[train.type] + " · " + DIFFICULTY_LABELS[train.lvl];
    game.vs.noAtk = !["atk", "duel"].includes(train.type);
    game.vs.noDef = !["dodge", "duel"].includes(train.type);
    game.vs.inf = train.inf === "1";
    game.vs.aca = train.aca || null;
    game.vs.pAtk.free481 = !train.aca && train.energy === "1";
    if (SWB.training.drillTraining(game.vs)) {
      game.vs.d.noGuard = true;
    }
    if (train.aca) {
      const academyLesson = ACADEMY_LESSONS.find((academyLesson) => academyLesson.id === train.aca);
      game.vs.d.name = "Leçon · " + (academyLesson ? academyLesson.t : "");
      game.vs.acaGuard = !!(academyLesson && academyLesson.bot.guard);
    }
    game.vs.bAtk = game.vs.bDef = game.vs.d.inf
      ? SWB.combat.newStamina(99, 1, 1)
      : SWB.combat.newStamina(STAMINA_MAX, 450, 0);
    game.vs.bAtk.who = "b";
    if (game.vs.d.bRegen) {
      game.vs.bAtk.regen = game.vs.d.bRegen;
    }
  }
  if (game.vs.train?.type === "duel" && !game.vs.aca) {
    game.vs.oppEq = SWB.render.styleOutfit(BOT_ELO[game.vs.train.lvl] || 2100);
    game.vs.look = SWB.engine.lookFrom(game.vs.oppEq);
  }
  SWB.duel.setupCompetitor(game.vs);
  SWB.duel.assignPersonality(game.vs);
  game.vs.ai = SWB.duel.stiaCreate();
  game.vs.reader = game.vs.d.reading ? SWB.duel.readerNew(game.vs.d) : null;
  if (!pvp && vsKey !== "train") {
    SWB.duel.stiaRecall(game.vs);
  }
  game.vs.tactics = SWB.combat.tactics();
  save.hand = stanceSide(save.hand);
  const f = [...String(game.vs.d.name || vsKey)].reduce((total, p) => (total * 31 + p.codePointAt(0)) >>> 0, 0);
  game.vs.d = { ...game.vs.d, hand: f % 2 ? "Gp" : "Dp" };
  game.vs.botMax = game.vs.d.hp || 100;
  game.vs.botHp = game.vs.botMax;
  game.arena =
    pvp || vsKey === "ranked" || vsKey === "online" ? "ar-elo" : vsKey === "ghost:demo:carmo" ? "ar-hemo" : null;
  if (sangsueOpponent) {
    game.arena = "ar-colisee";
    game.colTable = game.sg.n;
    game.vs.sg = true;
    game.vs.ghost = null;
  } else {
    if (game.arena === "ar-colisee") {
      game.colTable = (game.colTable || 0) + 1;
    }
  }
  if (vsKey !== "intro" && !game.tuto && !save.dkeysDone) {
    save.vsN = (save.vsN || 0) + 1;
    if (save.vsN > 10) {
      save.dkeysDone = true;
      save.settings.dkeys = "off";
    }
  }
  game.vs.career = !!parts;
  game.vs.ghost = parts || pvp || rankedOpponent || stiaOpponent ? null : game.vs.ghost;
  game.vs.stia = !!stiaOpponent;
  game.vs.ranked = rankedOpponent
    ? {
        opp: rankedOpponent.elo,
        smurf: !!rankedOpponent.smurf,
        level: rankedOpponent.level,
        scout: SWB.network.scouting(),
      }
    : null;
  game.vs.online = pvp;
  game.vs.seq = 0;
  game.vs.hammer452 = !parts && save.equip.gloves === "g-hemo-sentence" && isOwned("g-hemo-sentence");
  BOT_STRIKE.wind = 220;
  BOT_STRIKE.strike = 150;
  styleWindowBonus = 0;
  CHAIN_WINDOW_MS = 260;
  game.vs.pMax = 100;
  game.vs.pow = 1;
  if (parts) {
    const careerModifiers = SWB.combat.careerModifiers();
    BOT_STRIKE.wind = careerModifiers.wind;
    BOT_STRIKE.strike = careerModifiers.strike;
    styleWindowBonus = careerModifiers.perf;
    CHAIN_WINDOW_MS = careerModifiers.fwin;
    game.hp = game.vs.pMax = careerModifiers.hp;
    game.vs.pow = careerModifiers.pow;
    game.vs.pDef.regen = careerModifiers.dregen;
    game.vs.d = Object.assign({}, game.vs.d, { biteP: Math.min(0.9, (game.vs.d.biteP || 0.3) + careerModifiers.bite) });
  }
  Object.assign(game.bot, {
    phase: "idle",
    start: 0,
    dur: COUNTDOWN_MS + 900,
    att: null,
    queue: [],
    chainPos: 0,
    chainLen: 1,
    feint: false,
    swap: null,
    shown: null,
  });
  SWB.duel.paintAttackBar();
  {
    const entranceVariant2 = entranceVariant(save.equip.entree, save.equip.guard);
    game.player.emo =
      entranceVariant2 &&
      entranceVariant2 !== "en-aucune" &&
      isOwned(save.equip.entree) &&
      EMOTES[entranceVariant2] &&
      !(ITEM_BY_ID[entranceVariant2] && ITEM_BY_ID[entranceVariant2].needHam && save.equip.gloves !== "g-hemo-sentence")
        ? { id: entranceVariant2, t0: game.vt, entry: true }
        : null;
    const botEntrances = BOT_ENTRANCES.filter((botEntrance) => botEntrance !== "en-aucune");
    const fight = game.vs;
    const look = fight.look && fight.look.entree;
    const entree =
      pvp || (look && look !== "en-aucune")
        ? look
        : Math.random() < 0.8
          ? botEntrances[Math.floor(Math.random() * botEntrances.length)]
          : null;
    const entranceVariant3 = entranceVariant(entree, fight.look && fight.look.guard);
    fight.foeEmo =
      entranceVariant3 && entranceVariant3 !== "en-aucune" && EMOTES[entranceVariant3]
        ? { id: entranceVariant3, t0: game.vt, entry: true }
        : null;
    SWB.duel.introStart(fight);
    if (pvp) {
      fight.clock47 = performance.now();
    }
  }
  if (sangsueOpponent) {
    game.hp = game.sg.hp;
    game.vs.lagP = null;
  }
  if (game.vs.ranked && !game.vs.online) {
    const roll = Math.random();
    game.vs.oppStk =
      roll < 0.55
        ? 0
        : roll < 0.75
          ? 1 + Math.floor(Math.random() * 2)
          : 3 + Math.floor(Math.random() * Math.random() * 7);
    const stk = (save.stk && save.stk.w) || 0;
    game.vs.awaited = stk >= 3 && game.vs.oppStk >= 3;
  }
};

SWB.duel.fightAttack = function (atk, t = false) {
  const fight = game.vs;
  if (
    !fight ||
    game.mode !== "play" ||
    fight.over ||
    !fight.started ||
    game.paused ||
    game.t < game.player.stunUntil ||
    (!t &&
      fight.my &&
      (!fight.my.resolved ||
        game.t - fight.my.t0 < (fight.my.w || BOT_STRIKE.wind) + BOT_STRIKE.strike + BOT_STRIKE.follow))
  )
    return;
  if (fight.guard) {
    fight.guard = null;
    fight.pGOff = game.t;
  }
  if (game.player.emo && !game.player.emo.win) {
    try {
      SWB.combat.adaptationDanceTick(fight);
      if (fight.pA && fight.pA.danceT0 && game.t - fight.pA.danceT0 >= ADAPTATION.danceMin) {
        fight.pA.danceEnd = game.t;
        fight.pA.danceOk = true;
        fight.pA.danceT0 = 0;
      } else {
        if (fight.pA) {
          fight.pA.danceT0 = 0;
        }
      }
    } catch (err) {
      SWB.engine.reportIncident("duel.fightAttack.1", err);
    }
    game.player.emo = null;
  }
  if (fight.feintArmed && game.aca?.id === "endurance") {
    fight.feintArmed = false;
    SWB.duel.paintAttackBar();
    SWB.training.academyEvent("banned");
    return;
  }
  const feintArmed = fight.feintArmed;
  fight.feintArmed = false;
  SWB.duel.paintAttackBar();
  fight.pLastAct = game.t;
  fight.passWarn = false;
  const chain = t && fight.my ? (fight.my.chain || 1) + 1 : 1;
  fight.pRun = 0;
  if (feintArmed) {
    fight.pFeintRun = (fight.pFeintRun || 0) + 1;
  } else {
    fight.pFeintRun = 0;
  }
  const endSpent = feintArmed ? (fight.pFeintRun >= 2 ? 2 : 1) : SWB.combat.cost(fight.pA, atk, chain);
  const weak = !fight.pAtk.free481 && fight.pAtk.v < endSpent;
  if (chain > 1 && (weak || fight.my?.weak)) {
    fight.q = [];
    SWB.combat.badgesControl(fight);
    SWB.ui.fx("SOUFFLE INSUFFISANT", viewW / 2, viewH * 0.6, COLORS.gold, 16, 480);
    return;
  }
  const spent = fight.pAtk.free481 ? 0 : Math.min(endSpent, fight.pAtk.v);
  const rhythm = { last: fight.pA.last, run: fight.pA.run };
  if (fight.d.rank) {
    fight.parryAt = 0;
  }
  if (game.player.stance !== "center") {
    if (joystick.id !== null && joystick.dir) {
      joystick.consumed = true;
    }
    game.player.stance = "center";
    game.player.held = false;
    game.player.minUntil = game.t;
    SWB.combat.paintPad();
  }
  SWB.combat.staminaUse(fight.pAtk, endSpent);
  if (feintArmed && fight.pFeintRun >= 3) {
    SWB.ui.fx("FEINTE LISIBLE", viewW / 2, viewH * 0.62, COLORS.muted, 18, 600);
  }
  {
    const myStats = fight.ps;
    if (feintArmed) {
      myStats.feint++;
    } else {
      myStats.tries[atk]++;
    }
    const b = t && fight.my ? (fight.my.chain || 1) + 1 : 1;
    if (b === 2) {
      myStats.combo2++;
    }
    if (b === 3) {
      myStats.combo3++;
    }
  }
  SWB.combat.styleAttack(atk, feintArmed);
  if (!fight.d.rank) {
    SWB.duel.stiaSeeAttack(fight, atk, feintArmed);
  }
  if (fight.lastPAtkT !== undefined) {
    const g = game.t - fight.lastPAtkT;
    if (g > 250 && g < 3500) {
      fight.pGap = fight.pGap ? fight.pGap * 0.7 + g * 0.3 : g;
      fight.pGapN = (fight.pGapN || 0) + 1;
    }
  }
  fight.lastPAtkT = game.t;
  fight.preTried = false;
  fight.seq = (fight.seq || 0) + 1;
  const u = t && fight.my ? fight.my.chain || 1 : 0;
  const adaptationSwing = SWB.combat.adaptationSwing(fight.pA, atk, feintArmed);
  if (adaptationSwing > 1) {
    SWB.ui.fx(
      fight.pA.run >= 3 ? "RÉPÉTÉ · +0,5 SOUFFLE" : "RÉPÉTÉ · PLUS LENT",
      viewW / 2,
      viewH * 0.64,
      COLORS.muted,
      15,
      500,
    );
  }
  const c = feintArmed ? 360 : SWB.duel.strikeWind(fight, atk, false);
  const h = Math.round(c * (chain === 2 ? 0.9 : 1) * adaptationSwing * (weak ? 1.6 : 1));
  fight.lastTransfer = chain > 1 ? SWB.render.transfer(false) : null;
  fight.my = {
    id: fight.seq,
    type: atk,
    feint: feintArmed,
    tell: feintArmed && fight.pFeintRun >= 3,
    t0: game.t,
    w: h,
    weak: weak,
    chain: chain,
    openStart: game.t < fight.botOpen && fight.botOpen !== fight.parryEnd42,
    openMul: 1,
    resolved: false,
    reactAt: game.t + SWB.duel.botChoice(fight),
    reacted: false,
    bit: false,
    cost50: spent,
    rhythm: rhythm,
    linked: chain > 1 ? fight.my.type : null,
  };
  SWB.duel.readerStart(fight, fight.my);
  SWB.duel.botPulse(fight);
  if (!fight.online) {
    /* `react` est le temps de choisir ; un bot surpris doit en plus voir le coup, puis appuyer */
    fight.my.foreseen = SWB.duel.botForesaw(fight, fight.my);
    if (!fight.my.foreseen) {
      fight.my.reactAt += SWB.duel.botLag(false);
    }
  }
  if (weak) {
    fight.pAtk.creditUntil = game.t + h + (feintArmed ? 0 : BOT_STRIKE.strike) + BOT_STRIKE.follow;
  }
  if (!feintArmed && fight.tactics) {
    const shot = fight.tactics.shots[atk];
    shot.attempts++;
    shot.spent += spent;
    if (weak) {
      fight.tactics.creditShots++;
    }
    if (chain > 1) {
      fight.tactics.chains[chain].starts++;
    }
  }
  fight.my.variant451 = feintArmed ? 0 : SWB.wardrobe.chooseHammer(atk);
  SWB.combat.badgesControl(fight);
  if (!byId("atkbar").hidden) {
    const element = byId("atkbar").querySelector('[data-atk="' + atk + '"]');
    if (element) {
      clearTimeout(element.glow33);
      element.classList.add("hit");
      element.glow33 = setTimeout(() => element.classList.remove("hit"), 120);
    }
  }
  if (fight.online) {
    SWB.duel.netSendAttack("atk", {
      id: fight.my.id,
      variant451: fight.my.variant451,
      type: atk,
      feint: !!feintArmed,
      h: save.hand || "amb",
      w: h,
      chain: chain,
      mul: 1,
    });
  }
  SFX.whoosh();
};

SWB.duel.foePosition = function () {
  const botFrame = SWB.engine.botFrame(SWB.engine.playerGeometry());
  const fight = game.vs;
  return { x: botFrame.x + fight.fst.ox, y: botFrame.hy + fight.fst.oy - botFrame.u * 1.2 };
};

SWB.duel.paralyzeFoe = function (botOpeningMs) {
  const fight = game.vs;
  const bot = game.bot;
  fight.botOpen = game.t + botOpeningMs;
  fight.botOpenMul = 1;
  fight.botPara = game.t + botOpeningMs;
  bot.queue = [];
  fight.foeEmo = null;
  SWB.combat.setPhase("stagger", botOpeningMs);
  fight.botStance = "center";
};

SWB.duel.fightFeintEnd = function (e) {
  const fight = game.vs;
  const foePosition = SWB.duel.foePosition();
  if (fight.d.rank) {
    SWB.duel.stiaSeeAttack(fight, e.type, true);
    SWB.duel.readerSees(fight, e, true);
    SWB.duel.readerMark(fight, "missed");
  }
  if (fight.d.rank && game.t < (fight.bParryUntil || 0)) {
    e.bit = true;
    fight.bParryUntil = 0;
  }
  if (fight.d.rank && !fight.online && !e.bit && fight.bGuard) {
    fight.bGOff = game.t;
    fight.bG = Math.max(0, guardLevel(fight, "b") - GUARD.feint);
    SWB.ui.fx("FEINTE · GARDE −10", foePosition.x, foePosition.y, COLORS.gold, 17, 600);
    if (!fight.bG) {
      SWB.combat.botGuardBreak(fight);
    }
    return;
  }
  if (!e.bit && fight.bGuard && !fight.online) {
    const n = fight.acaGuard ? 1 : botParryChance(fight);
    fight.bGOff = game.t;
    fight.bG = Math.max(0, guardLevel(fight, "b") - GUARD.feint);
    if (!fight.bG) {
      SWB.combat.botGuardBreak(fight);
    }
    fight.bGuard = null;
    fight.bGuardCd = game.t + 1500;
    if (Math.random() < Math.min(0.9, n + 0.09)) {
      e.bit = true;
      SWB.training.academyEvent("botbite");
      SWB.ui.fx("IL A PARÉ DANS LE VIDE", foePosition.x, foePosition.y - 40, COLORS.gold, 18, 900);
    }
  }
  if (e.bit) {
    fight.pAtk.v = Math.min(fight.pAtk.max, fight.pAtk.v + 1);
    if (fight.pAtk.lock && fight.pAtk.v >= 1) {
      fight.pAtk.lock = false;
    }
    SWB.combat.staminaUse(fight.bDef, 1);
    fight.bVuln = true;
    fight.pFeintRun = 0;
    SWB.duel.paralyzeFoe(BOT_OPENING_MS);
    fight.ps.feintBit++;
    fight.ps.para++;
    fight.bs.bites++;
    SWB.ui.fx("IL A MORDU · PARALYSÉ !", foePosition.x, foePosition.y, COLORS.gold, 24, 1100);
    SFX.coin();
    SWB.training.academyEvent("bite");
    SWB.training.trainingTip("bite", "Il est paralysé : enchaîne maintenant");
  } else {
    SWB.combat.staminaGain(fight.bDef);
    SWB.combat.staminaUse(fight.pAtk, 0.5);
    /* feinte lue : elle répond avant qu'il puisse repartir */
    if (Math.random() < 0.8 * SWB.duel.readerForce(fight, "lure") && game.bot.phase === "idle") {
      fight.ctrAt = game.t + SWB.duel.botLag(SWB.duel.botHasRead(e));
    }
    SWB.ui.fx("FEINTE LUE · −0,5", foePosition.x, foePosition.y, COLORS.muted, 20);
  }
};

SWB.duel.fightImpact = function (e) {
  const fight = game.vs;
  const bot = game.bot;
  const foePosition = SWB.duel.foePosition();
  const a = game.t < fight.botOpen || !!e.openStart;
  if (fight.d.rank && !fight.online) {
    SWB.duel.stiaSeeAttack(fight, e.type, false);
    SWB.duel.observe(fight, e.type);
    SWB.duel.readerSees(fight, e, !!e.adv);
    SWB.duel.readerMark(fight, "missed");
    if (e.weak) {
      fight.observedFatigue = game.t + 950;
    }
  }
  const l = () => {
    var y;
    const chain = e.chain || 1;
    const h = fight.botStep ? SWB.ui.gradeFight(game.t - fight.botStep.at, BOT_STRIKE.strike, e.w) : "normal";
    const dodgeStops = !fight.d.rank || SWB.duel.dodgeStops(chain, h);
    e.denied = dodgeStops;
    e.missed = true;
    fight.chainLand = 0;
    const dodgeOK = (y = fight.bs).dodgeOK ?? (y.dodgeOK = {});
    dodgeOK[h] = (dodgeOK[h] || 0) + 1;
    if (chain === 3 && fight.tactics) {
      fight.tactics.thirdDodged++;
    }
    if (dodgeStops) {
      SWB.duel.breakSeries(fight, false);
      game.player.stunUntil = Math.max(game.player.stunUntil, game.t + SWB.duel.exposure(chain, false));
    }
    if (fight.d.rank) {
      SWB.combat.staminaGain(fight.bAtk, h === "perfect" ? 2 : h === "early" ? 0 : 1);
      SWB.combat.staminaWhiff(fight.pAtk);
      if (SWB.duel.underPressure(fight) && e.moved) {
        fight.ctrAt = game.t + SWB.duel.botLag(e.foreseen);
      }
    }
    SWB.combat.adaptationDodged(fight.bA);
    fight.ps.dodged++;
    fight.bs.dodges++;
    if (fight.train && fight.d.dodgeP > 0.8 && fight.ps.dodged >= 3) {
      SWB.training.trainingTip("feint", "Il esquive tout : lance une feinte, puis frappe quand il a mordu");
    }
  };
  if (SWB.training.drillTraining(fight) && !a && !e.adv) {
    SWB.duel.botMove(dodgeDirection(e.type));
  }
  if (
    !a &&
    fight.botStance === dodgeDirection(e.type) &&
    SWB.combat.clearance(fight.botStep, fight.botStance) *
      { down: 1.05, back: 1.1, left: 1.6, right: 1.6 }[fight.botStance] >=
      0.96
  ) {
    l();
    SWB.ui.fx("ESQUIVÉ", foePosition.x, foePosition.y, COLORS.muted, 22);
    return;
  }
  if (
    fight.d.openDodge &&
    !(game.t < (fight.botPara || 0)) &&
    (a || e.openStart || bot.phase === "windup" || bot.phase === "strike") &&
    Math.random() < fight.d.openDodge
  ) {
    if ((fight.mind46 || fight.d.ctr) && Math.random() < SWB.duel.riposteChance(fight)) {
      fight.ctrAt = game.t + SWB.duel.botLag(e.foreseen);
    }
    if (bot.phase === "windup" || bot.phase === "strike") {
      SWB.duel.botMove(dodgeDirection(e.type));
      l();
      SWB.ui.fx("ESQUIVÉ", foePosition.x, foePosition.y, COLORS.muted, 22);
      return;
    }
    SWB.duel.botMove(dodgeDirection(e.type));
    fight.botOpen = 0;
    l();
    SWB.ui.fx("ESQUIVÉ", foePosition.x, foePosition.y, COLORS.muted, 22);
    return;
  }
  let r = false;
  const rank = fight.d.rank && game.t <= (fight.bParryUntil || -1) && !fight.bGuard;
  if ((fight.bGuard || rank) && !a && !fight.online) {
    const bGuard = fight.bGuard && game.t - fight.bGuard.t0 < 550;
    const h =
      fight.acaGuard || rank
        ? 1
        : fight.d.rank
          ? 0
          : ((fight.d.rank && game.t - fight.bGuard.t0 < PARRY.minHold ? 0 : botParryChance(fight)) *
              parryWindow(guardLevel(fight, "b")) *
              (game.t < (fight.bRecover47 || 0) ? 0.79 : 1)) /
            240;
    fight.bGuard = null;
    fight.bGuardCd = game.t + 1500;
    fight.bGOff = game.t;
    if (Math.random() < h) {
      fight.bParryUntil = 0;
      e.denied = true;
      if (e.chain === 3 && fight.tactics) {
        fight.tactics.thirdParried++;
      }
      fight.bRecover47 = game.t + 3100;
      SWB.ui.guardLoan(true, false);
      fight.bs.parry = (fight.bs.parry || 0) + 1;
      fight.bG = Math.min(1, guardLevel(fight, "b") + GUARD.parry);
      fight.chainLand = 0;
      fight.q = [];
      SWB.combat.staminaWhiff(fight.pAtk);
      game.player.stunUntil = Math.max(game.player.stunUntil, game.t + SWB.duel.exposure(e.chain, true));
      fight.ctrAt = game.t + SWB.duel.botVary(160);
      SWB.ui.fx("PARÉ !", foePosition.x, foePosition.y - 20, "#7fd6ff", 28, 900);
      SWB.ui.fx("TU ES DÉSÉQUILIBRÉ", viewW / 2, viewH * 0.62, COLORS.red, 18, 800);
      try {
        SWB.engine.soundPlay("imp_light", { gain: 0.6, rate: 1.4 });
      } catch (err) {
        SWB.engine.reportIncident("duel.fightImpact.1", err);
      }
      return;
    }
    r = guardDamageShare(guardLevel(fight, "b")) * (bGuard ? 0.74 : 1);
    SWB.combat.staminaUse(fight.bAtk, bGuard ? 0.28 : 0.5);
    fight.bG = Math.max(0, guardLevel(fight, "b") - (e.type === "upper" ? GUARD.hitUp : GUARD.hit));
    if (fight.bG <= 0) {
      SWB.combat.botGuardBreak(fight);
    }
    SWB.ui.fx(`GARDE · −${Math.round((1 - r) * 100)} %`, foePosition.x, foePosition.y - 20, "#7fd6ff", 20, 700);
  }
  let f = 1;
  let text = "";
  if (bot.phase === "windup") {
    f = 1;
    text = "INTERROMPU ";
    bot.queue = [];
    if (fight.d.rank) {
      SWB.combat.setPhase("recover", 360);
    } else {
      SWB.combat.setPhase("stagger", 500);
    }
    if (!ignoresStyle()) {
      SWB.combat.playerStyle().interrupts = (SWB.combat.playerStyle().interrupts || 0) + 1;
    }
  } else {
    if (a) {
      f = e.openStart ? e.openMul : fight.botOpenMul;
      text = "CONTRE ";
    }
  }
  if (text.startsWith("INTERROMPU")) {
    fight.ps.interrupts++;
  } else {
    if (a) {
      fight.ps.counters++;
    }
  }
  if (!r && e.chain > 1 && fight.chainLand === e.chain - 1) {
    text = "COMBO ×" + e.chain + " " + text;
  }
  fight.bVuln = false;
  fight.bRun = 0;
  if (fight.reader) {
    fight.reader.landed.push(game.t);
    SWB.duel.readerMark(fight, "landed");
  }
  SWB.combat.staminaGain(fight.pAtk, e.chain >= 2 ? 0 : 0.5);
  clearWhiff(fight.pAtk);
  if (SWB.combat.adaptationDanceHit(fight.pA) > 1) {
    text = "APRÈS DANSE " + text;
  }
  let p = damageWithStance(e.type, save.hand) - (e.adv ? 2 : 0);
  if (r) {
    const c = p;
    p = Math.max(1, Math.round(p * r));
    fight.bs.absorbed = (fight.bs.absorbed || 0) + c - p;
  }
  SWB.combat.adaptationHurt(fight.bA);
  if (isDancing(fight.bA) && (!fight.inf || fight.d.dancer)) {
    text = "PRIS EN PLEINE DANSE " + text;
    fight.bA.danceT0 = 0;
  }
  e.hit50 = game.t;
  if (e.moved50) {
    fight.ps.advancedLanded = (fight.ps.advancedLanded || 0) + 1;
  }
  if (e.adv) {
    fight.ps.advDamage = (fight.ps.advDamage || 0) + p;
  }
  if (e.adv) {
    fight.ps.advHit = (fight.ps.advHit || 0) + 1;
  }
  if (
    !game.free &&
    !game.tuto &&
    !game.aca &&
    !fight.train &&
    save.equip.gloves === HAMMER_GLOVES &&
    e.variant451 >= 0 &&
    HAMMER_ATTACK_ORDER.includes(e.type)
  ) {
    const c = save.master49 || (save.master49 = { wins: 0, seen: {} });
    c.seen[HAMMER_ATTACK_ORDER.indexOf(e.type) + 4 * e.variant451] = 1;
  }
  SWB.stats.recordHit(fight, e.type, p);
  fight.ps.land[e.type]++;
  fight.ps.dmg += p;
  if (p > fight.ps.maxHit) {
    fight.ps.maxHit = p;
  }
  fight.chainLand =
    r || game.t < (fight.botComboStun || 0) || game.t < (fight.botPara || 0) || bot.phase === "stagger"
      ? 0
      : e.chain === 1
        ? 1
        : fight.chainLand === e.chain - 1
          ? e.chain
          : 0;
  fight.best46 = Math.max(fight.best46 || 0, fight.chainLand);
  if (fight.tactics) {
    fight.tactics.shots[e.type].damage += p;
    if (fight.chainLand >= 2) {
      fight.tactics.chains[fight.chainLand].landed++;
    }
  }
  fight.botOpen = 0;
  if (fight.chainLand === 3) {
    fight.chainLand = 0;
    fight.ps.comboFull++;
    SWB.training.academyEvent("combo3");
    bot.queue = [];
    SWB.combat.setPhase("stagger", 650);
    fight.botComboStun = fight.botOpen = game.t + 650;
    fight.botOpenMul = 1;
    setTimeout(() => {
      if (game.vs !== fight || fight.over) return;
      const foePosition = SWB.duel.foePosition();
      SWB.ui.fx("COMBO COMPLET · SONNÉ", foePosition.x, foePosition.y - 40, COLORS.gold, 22, 900);
    }, 0);
  }
  if (!fight.inf) {
    fight.botHp = Math.max(0, fight.botHp - p);
  }
  fight.hits++;
  fight.foeFlash = game.t + 260;
  fight.foeEmo = null;
  if (fight.ai) {
    fight.ai.botStreak = 0;
  }
  if (f > 1) {
    SFX.crit();
  } else {
    SFX.punch();
  }
  game.shake = reducedMotion
    ? 0
    : r
      ? 1
      : f > 1 || e.chain === 3
        ? 7
        : e.type === "jab"
          ? 2
          : e.type === "upper"
            ? 5
            : 4;
  SWB.ui.impactLoan(fight, e.type, !!r, f > 1 || e.chain === 3, fight.botHp <= 0 && !fight.inf);
  SWB.duel.markDuelContact(fight, e.type, f > 1 || e.chain === 3 || e.type === "upper", !!r);
  SWB.ui.fx(
    fight.inf ? "TOUCHÉ" : `${text}-${p}`,
    foePosition.x,
    foePosition.y,
    f > 1 ? COLORS.gold : COLORS.text,
    f > 1 ? 26 : 24,
  );
  SWB.training.academyEvent("hit", { type: e.type, tag: text.trim(), adv: !!e.adv });
  SWB.progress.addDaily("vshits");
  if (fight.botHp <= 0) {
    fight.lastBlow = e.type;
    SWB.duel.fightEnd("ko");
  }
};

SWB.duel.fightResolve = function () {
  const fight = game.vs;
  const bot = game.bot;
  const player = game.player;
  const playerGeometry = SWB.engine.playerGeometry();
  const phx = playerGeometry.phx;
  const l = playerGeometry.phy - playerGeometry.pu * 1.4;
  const r = game.t < (fight.pExposed || 0);
  if (r) {
    fight.pExposed = 0;
  }
  const f =
    SWB.combat.clearance(fight.playerStep, player.stance) *
      (player.stance === "back"
        ? 1.1
        : Math.max(Math.abs(STANCE_OFFSETS[player.stance][0]), STANCE_OFFSETS[player.stance][1])) <
    0.96;
  if (f && SWB.render.clearsStrike(player, ATTACKS[bot.att])) {
    SWB.ui.fx("TROP LENT", phx, l - 40, COLORS.red, 18, 500);
  }
  if (SWB.render.clearsStrike(player, ATTACKS[bot.att]) && !r && !f) {
    bot.dodged = true;
    bot.cleanHits = 0;
    const gradeFight = SWB.ui.gradeFight(game.t - player.inputAt, bot.strike, bot.wind);
    (game.dodgeLeads ?? (game.dodgeLeads = [])).push(Math.round(game.t - player.inputAt));
    if ((fight.d.rank || fight.online) && SWB.duel.dodgeStops(bot.chainPos + 1, gradeFight)) {
      SWB.duel.breakSeries(fight, true);
      fight.botOpen = fight.botPara = game.t + SWB.duel.exposure(bot.chainPos + 1, false);
      fight.botOpenMul = 1;
    }
    SWB.duel.botSawResult(fight, bot.att, false, game.t < fight.botOpen);
    if (fight.ai) {
      fight.ai.botStreak = 0;
    }
    SWB.duel.readerLearns(fight, false, game.t < fight.botOpen);
    SWB.duel.readerMark(fight, "dodged");
    SWB.training.academyEvent("dodge", {
      gr: gradeFight,
      adv: !!bot.adv,
      bit: game.t - (fight.pBitAt || -1e9) < 4000,
      chainLen: bot.chainLen,
      chainPos: bot.chainPos,
    });
    game.dodges++;
    game.streak++;
    if (gradeFight === "just" || gradeFight === "perfect") {
      game.perfects++;
    }
    SWB.ui.flowDodge();
    SWB.progress.addDaily("dodges");
    if (gradeFight === "just") {
      SWB.progress.addDaily("just");
    }
    if (gradeFight === "just" || gradeFight === "perfect") {
      SWB.progress.addDaily("perfect");
    }
    if (fight.d.rank || fight.online) {
      if (gradeFight === "perfect") {
        fight.pG = Math.min(1, (fight.pG ?? 1) + GUARD.perf);
      }
    } else {
      const h = fight.d.keepChain && bot.queue.length ? 0 : fight.d.openK || 1;
      fight.botOpenMul = 1;
      fight.botOpen =
        !h || gradeFight === "normal"
          ? 0
          : game.t + (gradeFight === "just" ? 480 * h : gradeFight === "perfect" ? 340 * h : 300);
      if (h && gradeFight === "perfect") {
        fight.pG = Math.min(1, (fight.pG ?? 1) + GUARD.perf);
      }
      if (!fight.d.keepChain && (gradeFight === "just" || gradeFight === "perfect")) {
        bot.queue = [];
      }
    }
    SWB.combat.adaptationDodged(fight.pA);
    SWB.combat.staminaWhiff(fight.bAtk);
    const p = fight.pAtk.v;
    SWB.combat.staminaGain(fight.pAtk, gradeFight === "perfect" ? 2 : gradeFight === "early" ? 0 : 1);
    fight.ps.dodgeGain50 = (fight.ps.dodgeGain50 || 0) + fight.pAtk.v - p;
    if (fight.ai) {
      if (gradeFight === "just" || gradeFight === "perfect") {
        fight.ai.pf[bot.att]++;
      }
      if (gradeFight === "early") {
        fight.ai.early++;
      }
    }
    fight.ps.dodgeOK[gradeFight] = (fight.ps.dodgeOK[gradeFight] || 0) + 1;
    const c = {
      just: ["JUSTESSE · +1", "#ff7a5f"],
      perfect: ["PARFAIT · +2 ENDURANCE", COLORS.gold],
      normal: ["ESQUIVÉ · +1", COLORS.text],
      early: ["TROP TÔT", COLORS.muted],
    }[gradeFight];
    SWB.ui.fx(c[0], phx, l, c[1], 22, 700);
    SWB.combat.dodgeFeedback(gradeFight);
    if (fight.online) {
      SWB.duel.netSendAttack("res", { k: "dodge", id: bot.aid, g: gradeFight });
    }
  } else if (fight.parryAt && game.t - fight.parryAt <= (fight.parryWin || PARRY.win) && game.t >= player.stunUntil) {
    fight.parryAt = 0;
    fight.pG = Math.min(1, (fight.pG != null ? fight.pG : 1) + GUARD.parry);
    fight.recover47 = game.t + 3100;
    bot.dodged = true;
    fight.ps.parry = (fight.ps.parry || 0) + 1;
    fight.bs.parried = (fight.bs.parried || 0) + 1;
    if (fight.ai) {
      fight.ai.botStreak = 0;
    }
    SWB.ui.guardLoan(false, false);
    fight.post44 = game.t + 850;
    fight.botOpen = fight.parryEnd42 = fight.botPara = game.t + SWB.duel.exposure(bot.chainPos + 1, true);
    fight.botOpenMul = 1;
    bot.queue = [];
    SWB.duel.readerLearns(fight, false, true);
    SWB.duel.readerMark(fight, "dodged");
    SWB.combat.staminaWhiff(fight.bAtk);
    SWB.ui.fx("PARADE !", phx, l, "#7fd6ff", 30, 900);
    SWB.training.academyEvent("parry", { adv: !!bot.adv });
    game.shake = reducedMotion ? 0 : 6;
    try {
      SWB.engine.soundPlay("imp_light", { gain: 0.6, rate: 1.4 });
      SFX.coin();
    } catch (err) {
      SWB.engine.reportIncident("duel.fightResolve.1", err);
    }
    if (fight.online) {
      SWB.duel.netSendAttack("res", { k: "dodge", id: bot.aid, g: "parry" });
    }
  } else {
    SWB.training.academyEvent("hurt");
    if (fight.parryAt && game.t - fight.parryAt < 900) {
      SWB.ui.fx("PARADE TROP TÔT", viewW / 2, viewH * 0.5, "#ff9a4d", 20, 800);
    }
    const cut = fight.my && !fight.my.resolved && game.t - fight.my.t0 < (fight.my.w || BOT_STRIKE.wind);
    const p = r ? 1.5 : 1;
    fight.pVuln = false;
    fight.pRun = 0;
    if (r) {
      SWB.ui.fx("OUVERT", phx, l - 60, COLORS.red, 20, 600);
    }
    let c = damageWithStance(bot.att, fight.online ? fight.oppHand : fight.d.hand) - (bot.adv ? 2 : 0);
    const guardHit = SWB.combat.guardHit(fight);
    if (fight.d.rank && !fight.online) {
      bot.cleanHits =
        guardHit < 1 || game.t < player.stunUntil
          ? 0
          : bot.chainPos === 0
            ? 1
            : bot.cleanHits === bot.chainPos
              ? bot.chainPos + 1
              : 0;
    }
    {
      const g = c;
      if (guardHit < 1) {
        c = Math.max(1, Math.round(c * guardHit));
      }
      fight.ps.absorbed = (fight.ps.absorbed || 0) + g - c;
    }
    SWB.combat.adaptationHurt(fight.pA);
    if (isDancing(fight.pA)) {
      SWB.ui.fx("PRIS EN PLEINE DANSE", viewW / 2, viewH * 0.5, COLORS.red, 24, 1200);
      fight.pA.danceT0 = 0;
    }
    if (game.player.emo && !game.player.emo.win) {
      game.player.emo = null;
    }
    SWB.ui.coachTip(bot.att);
    fight.ps.taken++;
    fight.ps.dmgTaken += c;
    if (bot.adv) {
      fight.bs.advHit = (fight.bs.advHit || 0) + 1;
    }
    SWB.stats.botShotTelemetry(fight, bot.att, "land");
    SWB.stats.botShotTelemetry(fight, bot.att, "byHit", c);
    fight.bs.hit++;
    fight.bs.damage = (fight.bs.damage || 0) + c;
    if (cut) {
      fight.ps.cut++;
    }
    fight.repeat33 = fight.last33 === bot.att ? fight.repeat33 + 1 : 1;
    fight.last33 = bot.att;
    if (!fight.inf && !(isModRun() && modSettings().god)) {
      game.hp -= c;
    }
    game.streak = 0;
    fight.taken++;
    SWB.combat.styleHit();
    SWB.stats.statsHook("hit");
    SWB.duel.botSawResult(fight, bot.att, true);
    if (fight.ai) {
      fight.ai.botStreak++;
    }
    SWB.duel.readerLearns(fight, true);
    SWB.duel.readerMark(fight, "hurt");
    if (cut) {
      SWB.ui.fx("INTERROMPU", phx, l - 34, COLORS.red, 22, 700);
      fight.cuts = (fight.cuts || 0) + 1;
    }
    player.hitUntil = game.t + (guardHit < 1 ? 170 : 420);
    player.hitKind39 = bot.att;
    player.hitDir = bot.att === "hookL" ? 1 : bot.att === "hookR" ? -1 : 0;
    game.shake = reducedMotion ? 0 : guardHit < 1 ? 2 : bot.att === "jab" ? 4 : bot.att === "upper" ? 9 : 7;
    game.flash = guardHit < 1 ? 0.18 : 0.78;
    SWB.progress.contactStrategy(bot.att, guardHit < 1, true, game.hp <= 0);
    if (guardHit < 1) {
      SWB.engine.tone(164, 0.09, "triangle", 0.12, 66);
    } else {
      SFX.hit();
    }
    SWB.ui.fx(fight.inf ? "TOUCHÉ" : "-" + c, phx, l, COLORS.red, 30);
    clearWhiff(fight.bAtk);
    if (!fight.online) {
      SWB.combat.staminaGain(fight.bAtk, bot.chainPos >= 1 ? 0 : 0.5);
    }
    if (!fight.online && fight.d.stun) {
      player.stunUntil = Math.max(player.stunUntil, game.t + fight.d.stun);
      player.stance = "center";
      player.held = false;
      SWB.ui.fx("SONNÉ", phx, l - 60, COLORS.red, 20, 500);
    }
    if (fight.d.rank && !fight.online && bot.cleanHits === 3 && game.hp > 0) {
      bot.cleanHits = 0;
      player.stunUntil = Math.max(player.stunUntil || 0, game.t + 650);
      player.stance = "center";
      player.held = false;
      fight.step50 = null;
      fight.parryAt = 0;
      fight.playerComboStun = player.stunUntil;
      SWB.ui.fx("COMBO COMPLET · SONNÉ", phx, l - 38, COLORS.gold, 17, 650);
    }
    if (fight.online) {
      SWB.duel.netSendAttack("res", {
        k: "hit",
        id: bot.aid,
        dmg: c,
        blocked: guardHit < 1,
        hp: Math.max(0, game.hp),
        cut: cut,
        mul: bot.mul || 1,
      });
      if (fight.my && !fight.my.resolved && game.t - fight.my.t0 < (fight.my.w || BOT_STRIKE.wind)) {
        SWB.duel.netSendAttack("res", { k: "cancel", id: fight.my.id });
      }
      if (fight.online.room) {
        fight.online.room
          .presence({ hp: Math.max(0, game.hp) })
          .catch((err) => SWB.engine.reportIncident("P10685", err));
      }
    }
    if (fight.my && !fight.my.resolved && game.t - fight.my.t0 < fight.my.w) {
      fight.my = null;
    }
    fight.q = [];
    if (game.hp <= 0) {
      fight.lastBlow = bot.att;
      game.hp = 0;
      if (fight.online) {
        SWB.duel.netSendAttack("res", { k: "ko" });
      }
      SWB.duel.fightEnd("ko");
    } else {
      if (fight.train && !fight.over) {
        SWB.training.trainingTip(
          "hit",
          fight.d.rank
            ? guardHit < 1
              ? "Garde efficace. Relâche juste avant le contact pour parer."
              : cut
                ? "Ton armement a été interrompu. Défends avant de repartir."
                : (bot.adv ? "Dernier geste · " : "") + ATTACKS[bot.att].name + " · " + ATTACKS[bot.att].hint
            : bot.feint
              ? "Attends le vrai coup"
              : "Regarde l’armé : bouge au moment où le gant recule",
        );
      }
    }
  }
  SWB.ui.hud();
};

const playVictoryEmote = (fight, e, chosen) => {
  let victoryEmote2 = chosen || victoryEmote();
  if (SWB.emotes.isFilmCinematic(victoryEmote2)) {
    victoryEmote2 = SWB.emotes.beginCinematic(fight || game.vs, victoryEmote2);
  }
  game.player.emo = victoryEmote2 ? Object.assign({ id: victoryEmote2, t0: game.vt, win: true }, e || {}) : null;
};

const botParryChance = (fight) =>
  fight.d.parry != null ? fight.d.parry : clamp(0.15 + 0.6 * (fight.d.stia || 0), 0, 0.7);

const clearWhiff = (myAttack) => {
  if (myAttack) {
    myAttack.whiff = 0;
  }
};

const knockdownHpLoss = (botHp, pMax = 100) => (botHp <= 0 ? 0 : Math.min(Math.max(0, pMax - botHp), 20));

const hasRounds = (fight) => !!fight && !fight.train && !fight.online && !(fight.d && fight.d.koOnly) && !fight.career;

const isDancing = (o) => !!(o && o.danceT0 && game.t - o.danceT0 > 150);

const damageWithStance = (type, hand) =>
  DUEL_DAMAGE[type] + +(type === (stanceSide(hand) === "Gp" ? "hookL" : "hookR"));
const HAMMER_ATTACK_ORDER = ["jab", "hookL", "upper", "hookR"];
