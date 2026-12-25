/* Échanges avec l'autre joueur */

SWB.combat.duelClock = function () {
  if (game.t < ONLINE_DUEL.count) return { phase: "count", k: -1, left: ONLINE_DUEL.count - game.t };
  const e = game.t - ONLINE_DUEL.count;
  const t = ONLINE_DUEL.session + ONLINE_DUEL.gap;
  const s = Math.floor(e / t);
  if (s >= ONLINE_DUEL.n) return { phase: "end", k: ONLINE_DUEL.n, over: e - (ONLINE_DUEL.n * t - ONLINE_DUEL.gap) };
  const n = e - s * t;
  return n < ONLINE_DUEL.session
    ? { phase: "fight", k: s, left: ONLINE_DUEL.session - n }
    : { phase: "break", k: s, left: t - n };
};

SWB.combat.newDuel = function (e) {
  return Object.assign(
    {
      myPts: 0,
      oppPts: 0,
      queue: [],
      myAtk: null,
      atkSeq: 0,
      atkFree: 0,
      feintArmed: false,
      oppStance: "center",
      fst: { ox: 0, oy: 0, sc: 1 },
      lastK: -2,
      en: 3,
      lock: false,
      lastUse: -1e9,
      sentEn: null,
      oppEn: 5,
      oppLock: false,
      pending: [],
      botBusy: 0,
      botEn: 5,
      botLock: false,
      botLast: -1e9,
      role: "wait",
      resolved: new Set(),
      finished: false,
      started: false,
      left: false,
      botNext: 0,
      myHits: 0,
      myDodges: 0,
    },
    e,
  );
};

SWB.combat.beginMatch = async function (mid, t, duel, first) {
  net.searching = false;
  clearInterval(net.timer);
  const match = (net.match = SWB.combat.newDuel({
    mid: mid,
    live: true,
    bot: false,
    first: first,
    oppPeer: duel.peer,
    oppId: duel.by,
    friendly: !!duel.friendly,
    oppElo: clamp(+duel.presence.elo || 1000, 100, 4000),
    seen: false,
    room: null,
  }));
  match.name47 = duel.presence.nm;
  net.fr = null;
  net.names[match.oppId] = match.name47;
  match.ticket47 = SWB.account.reportRival(match).catch(() => "failed");
  SWB.network.playerNames([match.oppId]);
  byId("oStatus").textContent = "Adversaire trouvé, connexion…";
  try {
    match.room = await net.room.join(mid);
    if (net.match !== match) {
      await match.room.leave();
      return;
    }
    SWB.account.linkRival(match);
    match.room.on("atk", (l) => {
      if (net.match === match && !l.sameTab && l.by === match.oppId && l.peer === match.oppPeer) {
        if (game.vs && game.vs.online === match) {
          SWB.duel.netAttack(l.data);
        } else {
          SWB.combat.onAttack(l.data);
        }
      }
    });
    match.room.on("res", (l) => {
      if (net.match === match && !l.sameTab && l.by === match.oppId && l.peer === match.oppPeer) {
        if (game.vs && game.vs.online === match) {
          SWB.duel.netResult(l.data);
        } else {
          SWB.combat.onResult(l.data);
        }
      }
    });
    match.room.onPeers(
      (l) => {
        if (net.match !== match) return;
        const peer = l.peers.find(
          (peer) => !peer.sameTab && peer.peer === match.oppPeer && peer.by === match.oppId && peer.presence.ready,
        );
        if (peer) {
          match.gone47 = 0;
          if (game.vs?.online === match && !game.vs.over && Number.isFinite(peer.presence.stamina)) {
            game.vs.bAtk.v = clamp(peer.presence.stamina, 0, 10);
            game.vs.bGuard = peer.presence.guard ? game.vs.bGuard || { t0: game.t } : null;
          }
          const presence = peer.presence && peer.presence.stance;
          if (STANCE_OFFSETS[presence]) {
            match.oppStance = presence;
          }
          if (Number.isFinite(+peer.presence.en)) {
            match.oppEn = clamp(Math.floor(+peer.presence.en), 0, 5);
          }
          match.oppLock = !!peer.presence.lk;
          if (peer.presence && peer.presence.equip && typeof peer.presence.equip == "object") {
            match.oppEquip = SWB.engine.cleanEquipment(peer.presence.equip);
          }
          if (
            Number.isFinite(+(peer.presence && peer.presence.hp)) &&
            game.vs &&
            game.vs.online === match &&
            !game.vs.over
          ) {
            game.vs.botHp = Math.min(game.vs.botHp, clamp(+peer.presence.hp, 0, 200));
          }
          if (peer.presence && peer.presence.prep) {
            match.oppPrep = peer.presence.prep;
          }
          if (
            game.vs &&
            game.vs.online === match &&
            peer.presence &&
            peer.presence.equip &&
            typeof peer.presence.equip == "object" &&
            JSON.stringify(peer.presence.equip) !== match.eqSig
          ) {
            match.eqSig = JSON.stringify(peer.presence.equip);
            game.vs.oppEq = { ...match.oppEquip };
            game.vs.look = SWB.engine.lookFrom(game.vs.oppEq);
          }
          if (!match.seen) {
            match.seen = true;
            if (!match.started && !match.prep) {
              SWB.ui.startPrep(match);
            }
          }
        }
        if (!peer && l.left.some((d) => d.peer === match.oppPeer) && match.prep && !match.started && !match.finished) {
          match.finished = true;
          clearInterval(match.prepTimer);
          SWB.combat.leaveMatch(match);
          net.match = null;
          SWB.ui.toast("Adversaire parti", "Il a quitté avant le combat", "Duel");
          SWB.ui.show("online");
          return;
        }
        if (!peer && l.left.some((d) => d.peer === match.oppPeer) && match.started && !match.finished && !match.left) {
          match.gone47 = Date.now();
          SWB.ui.fx("RECONNEXION…", viewW / 2, viewH * 0.24, COLORS.muted, 24, 1400);
        }
      },
      () => {},
    );
    match.room.presence({ ready: true, stance: "center", hp: 100, equip: Object.assign({}, save.equip) });
  } catch {
    if (net.match !== match) return;
    SWB.combat.leaveMatch(match);
    net.match = null;
    net.match = null;
    SWB.ui.show("online");
    SWB.ui.toast("Duel interrompu", "Impossible de joindre le ring. Réessaie.", "Duel");
    return;
  }
  if (net.db && match.oppId) {
    net.db
      .doc("players/" + match.oppId)
      .get()
      .then((doc) => {
        if (doc.exists && net.match === match) {
          const data = doc.data();
          match.oppElo = clamp(+data.elo || match.oppElo, 100, 4000);
          match.oppPeak = Math.max(match.oppElo, Number(data.peak) || 0);
          if (match.prep && !match.started) {
            byId("prepVs").textContent =
              "contre " + match.name47 + " · " + match.oppElo + " Elo · pic " + match.oppPeak;
          }
          if (data.stat && (data.stat.v > 0 || data.stat.level484 != null)) {
            match.oppStat = data.stat;
            if (byId("statueFoe")) {
              byId("statueFoe").textContent = SWB.ui.statueLabel(data.stat);
            }
            try {
              byId("prepVs").textContent +=
                ` · \uE11E statue niv ${statueLevelSum(data.stat)} (${formatNumber(data.stat.v)})`;
            } catch (err) {
              SWB.engine.reportIncident("combat.beginMatch.1", err);
            }
          }
        }
      })
      .catch((err) => SWB.engine.reportIncident("P9367", err));
  }
  setTimeout(() => {
    if (net.match === match && !match.seen && !match.finished) {
      match.finished = true;
      SWB.combat.leaveMatch(match);
      game.mode = "menu";
      net.match = null;
      SWB.ui.show("online");
      SWB.ui.toast("Duel interrompu", "Impossible de joindre le ring. Réessaie.", "Duel");
    }
  }, 9000);
};

SWB.combat.startBotDuel = function () {
  if (net.searching) {
    SWB.network.cancelSearch();
  }
  const elo = net.profile.elo;
  game.pvp = null;
  net.match = null;
  net.lastBot = true;
  game.vsKey = elo < 950 ? "facile" : elo < 1250 ? "normal" : elo < 1550 ? "difficile" : "legende";
  SWB.combat.start("vs");
};

SWB.combat.sendStance = function () {
  const match = net.match;
  if (game.game === "duel" && match && match.live && match.room && match.role === "def") {
    match.room.presence({ stance: game.player.stance }).catch((err) => SWB.engine.reportIncident("P9386", err));
  }
};

SWB.combat.onAttack = function (data) {
  const match = net.match;
  if (!match || !data || !ATTACKS[data.type]) return;
  const duelClock = SWB.combat.duelClock();
  if (!(duelClock.phase !== "fight" || duelClock.k !== data.s || isMyTurn(duelClock.k))) {
    if (match.queue.length < 4) {
      match.queue.push({ id: +data.id || 0, type: data.type, feint: !!data.feint });
    }
  }
};

SWB.combat.defResolve = function (e) {
  const match = net.match;
  const bot = game.bot;
  const playerGeometry = SWB.engine.playerGeometry();
  const phx = playerGeometry.phx;
  const l = playerGeometry.phy - playerGeometry.pu * 1.4;
  const player = game.player;
  const duelClock = SWB.combat.duelClock();
  if (e === "hit") {
    match.oppPts += ONLINE_DUEL.hitPts;
    player.hitUntil = game.t + 420;
    player.hitKind39 = bot.att;
    player.hitDir = bot.att === "hookL" ? 1 : bot.att === "hookR" ? -1 : 0;
    game.shake = reducedMotion ? 0 : 12;
    game.flash = 1;
    SFX.hit();
    game.streak = 0;
    SWB.ui.fx(`TOUCHÉ · +${ONLINE_DUEL.hitPts} ADV.`, phx, l, COLORS.red, 26);
  } else if (e === "trap") {
    match.oppPts += ONLINE_DUEL.trapPts;
    SFX.trap();
    SWB.ui.unlock("piege");
    player.stunUntil = game.t + 420;
    player.stance = "center";
    player.held = false;
    SWB.combat.paintPad();
    SWB.ui.fx(`PIÉGÉ · +${ONLINE_DUEL.trapPts} ADV.`, phx, l, COLORS.red, 24);
    SWB.combat.energyUse(match, 1);
  } else {
    match.myPts += ONLINE_DUEL.dodgePts;
    match.myDodges++;
    game.dodges++;
    game.streak++;
    if (e === "dodge") {
      SFX.whoosh();
    } else {
      SFX.coin();
    }
    SWB.ui.fx(
      e === "dodge" ? `ESQUIVÉ +${ONLINE_DUEL.dodgePts}` : `FEINTE LUE +${ONLINE_DUEL.dodgePts}`,
      phx,
      l,
      COLORS.gold,
      26,
    );
    SWB.ui.checkRun();
  }
  if (match.live && match.room) {
    match.room
      .emit("res", { s: duelClock.k, id: bot.aid, r: e })
      .catch((err) => SWB.engine.reportIncident("P9416", err));
  }
  SWB.ui.hud();
};

SWB.combat.duelDefUpdate = function (duelClock) {
  const match = net.match;
  const bot = game.bot;
  const n = game.t - bot.start;
  if (
    match.bot &&
    !match.botLock &&
    match.botEn >= 1 &&
    match.queue.length < 2 &&
    game.t >= match.botNext &&
    duelClock.left > ONLINE_DUEL.wind + ONLINE_DUEL.strike
  ) {
    const feint = Math.random() < 0.18;
    match.queue.push({
      id: ++match.atkSeq,
      type: ["jab", "hookL", "hookR", "upper"][Math.floor(Math.random() * 4)],
      feint: feint,
    });
    if (!feint) {
      SWB.combat.botEnergyUse(match);
    }
    const r = !match.botLock && Math.random() < 0.55 + match.botSkill * 0.3;
    match.botNext = game.t + (r ? randomBetween(330, 450) : randomBetween(500, 1200) + (1 - match.botSkill) * 500);
  }
  const a = match.queue.length > 0;
  if (bot.phase === "idle") {
    if (match.queue.length) {
      const l = match.queue.shift();
      Object.assign(bot, {
        att: l.type,
        side: ATTACKS[l.type].side,
        feint: l.feint,
        aid: l.id,
        strike: ONLINE_DUEL.strike,
        trapped: false,
        dodged: false,
      });
      SWB.combat.setPhase("windup", match.live ? ONLINE_DUEL.windLive : bot.chainIn ? 380 : ONLINE_DUEL.wind);
    }
  } else if (bot.phase === "windup" && n >= bot.dur) {
    if (bot.feint) {
      SWB.combat.defResolve(bot.trapped ? "trap" : "read");
      SWB.combat.setPhase("recover", a ? 60 : ONLINE_DUEL.recover);
    } else {
      SWB.combat.setPhase("strike", bot.strike);
    }
  } else if (bot.phase === "strike" && n >= bot.dur) {
    const clearsStrike = SWB.render.clearsStrike(game.player, ATTACKS[bot.att]);
    bot.dodged = clearsStrike;
    SWB.combat.defResolve(clearsStrike ? "dodge" : "hit");
    SWB.combat.setPhase("follow", a ? 90 : ONLINE_DUEL.follow);
  } else {
    if (bot.phase === "follow" && n >= bot.dur) {
      SWB.combat.setPhase("recover", a ? 30 : 160);
    } else {
      if (bot.phase === "recover" && n >= bot.dur) {
        bot.chainIn = match.queue.length > 0;
        SWB.combat.setPhase("idle", 0);
      }
    }
  }
};

SWB.combat.duelAttack = function (key) {
  const match = net.match;
  const duelClock = SWB.combat.duelClock();
  if (!match || duelClock.phase !== "fight" || !isMyTurn(duelClock.k) || game.t < match.atkFree) return;
  if (!SWB.combat.energyCanUse(match)) {
    if (match.lock) {
      SWB.ui.fx("RECHARGE", viewW / 2, viewH * 0.2, COLORS.muted, 20, 400);
    }
    return;
  }
  const type = ATTACK_BY_DIRECTION[key];
  if (!type) return;
  const feintArmed = match.feintArmed;
  match.feintArmed = false;
  const l = ++match.atkSeq;
  match.myAtk = { id: l, type: type, feint: feintArmed, t0: game.t, k: duelClock.k };
  match.atkFree = game.t + 70;
  SWB.combat.energyUse(match, 1);
  if (match.bot) {
    const botSkill = match.botSkill;
    const d = !match.botLock && match.botEn >= 1;
    let f;
    let move = null;
    if (feintArmed) {
      f = d && Math.random() < 0.3 ? "trap" : "read";
      if (f === "trap") {
        move = ["left", "right", "down", "back"][Math.floor(Math.random() * 4)];
      }
    } else if (d && Math.random() < botSkill) {
      f = "dodge";
      move = dodgeDirection(type);
    } else {
      f = "hit";
      if (d && Math.random() < 0.5) {
        move = ["left", "right", "down", "back"].filter((g) => g !== dodgeDirection(type))[
          Math.floor(Math.random() * 3)
        ];
      }
    }
    if (move) {
      SWB.combat.botEnergyUse(match);
    }
    if (f === "trap") {
      SWB.combat.botEnergyUse(match);
    }
    const botBusy = Math.max(game.t, match.botBusy || 0);
    const c = botBusy > game.t ? 380 : ONLINE_DUEL.wind;
    const resolveAt = botBusy + c + (feintArmed ? 0 : ONLINE_DUEL.strike);
    match.botBusy = resolveAt + (feintArmed ? 120 : 160);
    match.pending.push({
      id: l,
      r: f,
      move: move,
      moveAt: botBusy + c * 0.55,
      resolveAt: resolveAt,
      endAt: resolveAt + 250,
    });
  } else {
    if (match.room) {
      match.room
        .emit("atk", { s: duelClock.k, id: l, type: type, feint: feintArmed })
        .catch((err) => SWB.engine.reportIncident("P9499", err));
    }
  }
  byId("bCounter").classList.remove("ready");
  SFX.whoosh();
};

SWB.combat.onResult = function (data) {
  const match = net.match;
  if (!match || !data) return;
  const s = +data.id;
  if (match.resolved.has(s) || !["hit", "trap", "dodge", "read"].includes(data.r) || s > match.atkSeq) return;
  match.resolved.add(s);
  const playerGeometry = SWB.engine.playerGeometry();
  const botFrame = SWB.engine.botFrame(playerGeometry);
  const l = botFrame.hy - botFrame.u * 1.2;
  const r = botFrame.x + match.fst.ox;
  if (data.r === "hit") {
    match.myPts += ONLINE_DUEL.hitPts;
    match.myHits++;
    SFX.punch();
    match.foeFlash = game.t + 260;
    game.shake = reducedMotion ? 0 : 5;
    SWB.ui.fx(`TOUCHÉ +${ONLINE_DUEL.hitPts}`, r, l, COLORS.gold, 28);
  } else if (data.r === "trap") {
    match.myPts += ONLINE_DUEL.trapPts;
    SFX.coin();
    SWB.ui.fx(`PIÉGÉ +${ONLINE_DUEL.trapPts} · CHARGE RENDUE`, r, l, COLORS.gold, 24);
    if (match.role === "atk") {
      match.en = Math.min(ENERGY.atk.max, match.en + 1);
      if (match.lock && match.en >= 1) {
        match.lock = false;
      }
      SWB.combat.energySend(match);
    }
  } else if (data.r === "dodge") {
    match.oppPts += ONLINE_DUEL.dodgePts;
    SWB.ui.fx("ESQUIVÉ", r, l, COLORS.muted, 24);
  } else {
    match.oppPts += ONLINE_DUEL.dodgePts;
    SWB.ui.fx("FEINTE LUE", r, l, COLORS.muted, 24);
  }
  SWB.ui.hud();
};

SWB.combat.duelAttackUpdate = function () {
  const match = net.match;
  if (!match.bot) return;
  let oppStance = "center";
  for (const s of match.pending) {
    if (s.move && game.t >= s.moveAt && game.t < s.endAt) {
      oppStance = s.move;
    }
    if (!match.resolved.has(s.id) && game.t >= s.resolveAt) {
      SWB.combat.onResult({ id: s.id, r: s.r });
    }
  }
  match.pending = match.pending.filter((s) => game.t < s.endAt);
  match.oppStance = oppStance;
};

SWB.combat.setPadMode = function (e) {
  const t = e === "atk";
  for (const key in DODGE_BUTTONS) {
    const dodgeButton = DODGE_BUTTONS[key];
    const element = dodgeButton.querySelector(".ar");
    if (!dodgeButton.dataset.orig) {
      dodgeButton.dataset.orig = dodgeButton.innerHTML;
    }
    if (t) {
      dodgeButton.innerHTML = `<span class="ar">${ATTACK_PAD_LABELS[key][1]}</span>${ATTACK_PAD_LABELS[key][0]}`;
    } else {
      dodgeButton.innerHTML = dodgeButton.dataset.orig;
    }
  }
  const bCounterEl = byId("bCounter");
  bCounterEl.hidden = !t;
  dodgePad.classList.toggle("five", t);
  bCounterEl.innerHTML = '<span class="ar">≈</span>Feinte';
};

SWB.combat.duelUpdate = function () {
  const match = net.match;
  if (!match) return;
  const duelClock = SWB.combat.duelClock();
  const role = duelClock.phase === "fight" ? (isMyTurn(duelClock.k) ? "atk" : "def") : duelClock.phase;
  if (role !== match.role || duelClock.k !== match.lastK) {
    match.role = role;
    match.lastK = duelClock.k;
    match.queue = [];
    match.myAtk = null;
    match.oppStance = "center";
    match.feintArmed = false;
    match.pending = [];
    match.botBusy = 0;
    SWB.combat.energyReset(match);
    match.botEn = match.role === "atk" ? ENERGY.def.max : ENERGY.atk.max;
    match.botLock = false;
    match.oppEn = match.botEn;
    match.oppLock = false;
    game.bot.chainIn = false;
    Object.assign(game.bot, { phase: "idle", start: game.t, dur: 0, att: null });
    game.player.stance = "center";
    game.player.held = false;
    SWB.combat.paintPad();
    SWB.combat.setPadMode(match.role === "atk" ? "atk" : "def");
    if (duelClock.phase === "fight") {
      SFX.bell();
      SWB.ui.fx(`SESSION ${duelClock.k + 1}/${ONLINE_DUEL.n}`, viewW / 2, viewH * 0.18, COLORS.text, 40, 1300);
      SWB.ui.fx(
        match.role === "atk" ? "TU ATTAQUES" : "TU DÉFENDS",
        viewW / 2,
        viewH * 0.18 + 40,
        match.role === "atk" ? COLORS.gold : COLORS.blue,
        28,
        1300,
      );
      match.botNext = game.t + 700;
    }
    SWB.combat.sendStance();
  }
  if (duelClock.phase === "fight") {
    SWB.combat.energyTick(match, TICK_MS);
    if (match.bot) {
      SWB.combat.botEnergyTick(match, TICK_MS);
    }
    if (match.role === "def") {
      SWB.combat.duelDefUpdate(duelClock);
    } else {
      SWB.combat.duelAttackUpdate();
    }
  }
  if (duelClock.phase === "end" && duelClock.over > 1500) {
    SWB.combat.finishDuel(match);
  }
  SWB.ui.hud();
};

SWB.combat.leaveMatch = function (match) {
  if (match.mid && !match.closed55) {
    match.closed55 = true;
    SWB.network.friendLobby("leave", match.mid);
  }
  SWB.account.stopRival(match);
  if (match.room) {
    match.room.leave().catch((err) => SWB.engine.reportIncident("P9571", err));
    match.room = null;
  }
  pushPresence({ st: "idle", acc: null, offer: null, elo: net.profile.elo });
};

SWB.combat.botWinEmo = function (event) {
  const t = BOT_VICTORY_EMOTES[event.key] ? event.key : event.ranked || event.career ? "difficile" : "normal";
  const botVictoryEmote = BOT_VICTORY_EMOTES[t].filter((n) => EMOTES[n]);
  return botVictoryEmote.length ? botVictoryEmote[Math.floor(Math.random() * botVictoryEmote.length)] : "e-poing";
};

SWB.combat.ghostEmote = function (fight) {
  const ghostById = fight.ghost ? SWB.network.ghostById(fight.ghost) : null;
  const equip = ghostById && ghostById.equip && ghostById.equip.emote;
  return equip && ITEM_BY_ID[equip] && ITEM_BY_ID[equip].cat === "emote" ? equip : null;
};

SWB.combat.finishDuel = async function (match) {
  if (!match || match.finished) return;
  match.finished = true;
  game.mode = "over";
  SWB.combat.setPadMode("def");
  byId("bCounter").hidden = true;
  dodgePad.classList.remove("five");
  const left = match.left;
  const s = left || match.myPts > match.oppPts ? 1 : match.myPts < match.oppPts ? 0 : 0.5;
  const profile = net.profile;
  const elo = profile.elo;
  let l = elo;
  if (match.live) {
    const c = profile.games < 10 ? 40 : 24;
    const h = 1 / (1 + Math.pow(10, (match.oppElo - elo) / 400));
    l = Math.max(100, Math.round(elo + c * (s - h)));
    profile.elo = l;
    profile.games++;
    if (s === 1) {
      profile.wins++;
    } else if (s === 0) {
      profile.losses++;
    } else {
      profile.draws++;
    }
    profile.peak = Math.max(profile.peak, l);
    profile.at = Date.now();
    save.rank = Object.assign({}, profile);
    SWB.engine.persist();
    setTimeout(SWB.network.rankRewards, 1200);
    game.rankWin49 = s === 1 ? game.runId : null;
    SWB.ui.unlock("online1");
    if (s === 1) {
      SWB.ui.unlock("win1");
    }
    if (l >= 1300) {
      SWB.ui.unlock("rankOr");
    }
    if (l >= 1700) {
      SWB.ui.unlock("rankDiam");
    }
    setTimeout(() => SWB.combat.leaveMatch(match), 1500);
  }
  SWB.progress.settleEconomy("duel", s === 1 ? "win" : "loss");
  const koTitleEl = byId("koTitle");
  koTitleEl.textContent = s === 1 ? "Victoire" : s === 0 ? "Défaite" : "Égalité";
  koTitleEl.className = s === 1 ? "win" : s === 0 ? "ko" : "draw";
  const d = l - elo;
  const rankOf = SWB.network.rankOf(l);
  const u = match.bot ? "Bot " + SWB.network.rankOf(match.oppElo).name : playerNameOf(match.oppId);
  [
    ["Toi", match.myPts],
    [u, left ? "Abandon" : match.oppPts],
    [match.live ? "Elo" : "Entraînement", match.live ? `${l} (${d >= 0 ? "+" : ""}${d})` : "Elo inchangé"],
    ["Touches · esquives", `${match.myHits} · ${match.myDodges}`],
  ].forEach(([text, text2], index) => {
    byId("l" + (index + 1)).textContent = text;
    byId("v" + (index + 1)).textContent = text2;
    byId("v" + (index + 1)).classList.toggle("new", index === 2 && d > 0);
  });
  SWB.ui.renderGain();
  byId("again").textContent = match.bot ? "Rejouer contre le bot" : "Chercher un nouveau duel";
  net.lastBot = match.bot;
  game.player.stance = "center";
  SWB.combat.paintPad();
  setTimeout(() => {
    SWB.ui.show("over");
    SWB.ui.renderMenu();
  }, 700);
  if (match.live && net.ready && net.db)
    try {
      await net.db.doc("players/" + net.me).set(SWB.progress.publicProfile(profile));
    } catch {
      net.ready = false;
    }
};

SWB.duel.netSendAttack = function (e, t) {
  const fight = game.vs && game.vs.online;
  if (fight && fight.room) {
    fight.room.emit(e, t).catch((err) => SWB.engine.reportIncident("P10702", err));
  }
};

SWB.duel.netAttack = function (data) {
  const fight = game.vs;
  const bot = game.bot;
  if (!(!fight || fight.over || !data)) {
    if (data.emo) {
      if (ITEM_BY_ID[data.emo] && ITEM_BY_ID[data.emo].cat === "emote") {
        fight.foeEmo = { id: data.emo, t0: game.vt };
      }
      return;
    }
    if (!(!Object.hasOwn(ATTACKS, data.type) || !Number.isSafeInteger(data.id) || data.id < 1)) {
      if (data.switch55) {
        if (bot.aid === data.id && bot.phase === "windup") {
          bot.adv = true;
          bot.wind = bot.dur = clamp(+data.w || 300, 180, 1200);
          bot.start = game.t;
        }
        return;
      }
      if (data.upd) {
        if (bot.aid === data.id && bot.phase === "windup") {
          bot.feint = true;
        }
        return;
      }
      if (!(data.id <= (fight.lastAtk45 || 0))) {
        fight.lastAtk45 = data.id;
        if (STANCES[data.h]) {
          fight.oppHand = data.h;
        }
        Object.assign(bot, {
          variant451: [-1, 0, 1, 2].includes(data.variant451) ? data.variant451 : null,
          att: data.type,
          side: ATTACKS[data.type].side,
          feint: !!data.feint,
          aid: data.id,
          mul: clamp(+data.mul || 1, 0.5, 2.6),
          adv: !!data.adv,
          chainPos: clamp((data.chain | 0) - 1, 0, 2),
          wind: clamp(+data.w || 300, 180, 1200),
          strike: BOT_STRIKE.strike,
          trapped: false,
          dodged: false,
          queue: [],
        });
        if (data.feint) {
          fight.bs.feint++;
        } else {
          fight.bs.atk++;
        }
        SWB.combat.setPhase("windup", bot.wind);
      }
    }
  }
};

SWB.duel.netResult = function (data) {
  const fight = game.vs;
  if (!fight || fight.over || !data) return;
  if (data.k !== "cancel" && data.k !== "ko") {
    if (
      !["hit", "dodge", "feint"].includes(data.k) ||
      !Number.isSafeInteger(data.id) ||
      data.id < 1 ||
      data.id > fight.seq ||
      data.id <= (fight.lastRes45 || 0) ||
      (data.k === "hit" && (!Number.isFinite(data.dmg) || data.dmg < 0))
    )
      return;
    fight.lastRes45 = data.id;
  }
  const foePosition = SWB.duel.foePosition();
  const n = fight.my && fight.my.id === data.id;
  if (data.k === "hit" && n && fight.my) {
    fight.ps.land[fight.my.type]++;
    SWB.stats.recordHit(fight, fight.my.type, +data.dmg || 0);
    const a = +data.dmg || 0;
    fight.ps.dmg += a;
    if (a > fight.ps.maxHit) {
      fight.ps.maxHit = a;
    }
  }
  if (data.k === "dodge" && n) {
    fight.my.denied = true;
    fight.ps.dodged++;
    fight.bs.dodges++;
    SWB.combat.staminaWhiff(fight.pAtk);
    if (data.g === "parry" || SWB.duel.dodgeStops(fight.my.chain, data.g)) {
      fight.q = [];
      game.player.stunUntil = Math.max(
        game.player.stunUntil || 0,
        game.t + SWB.duel.exposure(fight.my.chain, data.g === "parry"),
      );
    }
  }
  if (data.k === "hit") {
    if (n) {
      fight.netChain46 = fight.my.chain === 1 ? 1 : fight.netChain46 === fight.my.chain - 1 ? fight.my.chain : 0;
      fight.best46 = Math.max(fight.best46 || 0, fight.netChain46);
      SWB.ui.impactLoan(fight, fight.my.type, !!data.blocked, data.mul > 1 || data.cut, data.hp === 0);
      SWB.duel.markDuelContact(fight, fight.my.type, fight.my.chain === 3 || fight.my.type === "upper", !!data.blocked);
    }
    fight.botHp = clamp(Number.isFinite(+data.hp) ? +data.hp : fight.botHp - (+data.dmg || 0), 0, fight.botHp);
    fight.hits++;
    fight.foeFlash = game.t + 260;
    SFX.punch();
    game.shake = reducedMotion ? 0 : 5;
    SWB.ui.fx(
      `${data.cut ? "INTERROMPU " : data.mul > 1 ? "CONTRE " : ""}-${+data.dmg || 0}`,
      foePosition.x,
      foePosition.y,
      data.mul > 1 || data.cut ? COLORS.gold : COLORS.text,
      24,
    );
    SWB.progress.addDaily("vshits");
    if (fight.botHp <= 0) {
      SWB.duel.fightEnd("ko");
    }
  } else if (data.k === "dodge" && data.g === "parry") {
    SWB.ui.guardLoan(true, false);
    fight.q = [];
    game.player.stunUntil = Math.max(game.player.stunUntil || 0, game.t + SWB.duel.exposure(fight.my?.chain, true));
    SWB.ui.fx("PARÉ", foePosition.x, foePosition.y, COLORS.gold, 20);
  } else if (data.k === "dodge") {
    SWB.ui.fx("ESQUIVÉ", foePosition.x, foePosition.y, COLORS.muted, 22);
    SWB.duel.botMove(fight.my ? dodgeDirection(fight.my.type) : "left");
    if ((data.g === "just" || data.g === "perfect") && n && SWB.duel.dodgeStops(fight.my.chain, data.g)) {
      SWB.ui.fx("TU ES OUVERT", viewW / 2, viewH * 0.62, COLORS.red, 22, 600);
    }
  } else if (data.k === "feint") {
    if (data.bit) {
      SWB.ui.fx("IL A MORDU · PARALYSÉ !", foePosition.x, foePosition.y, COLORS.gold, 24, 1100);
      fight.botOpen = game.t + BOT_OPENING_MS;
      fight.botOpenMul = 1;
      fight.botPara = game.t + BOT_OPENING_MS;
      SWB.combat.staminaGain(fight.pAtk, 2);
      SFX.coin();
    } else if (data.blocked) {
      SWB.ui.fx("GARDE −10", foePosition.x, foePosition.y, COLORS.gold, 20);
    } else {
      SWB.ui.fx("FEINTE LUE", foePosition.x, foePosition.y, COLORS.muted, 20);
    }
  } else if (data.k === "cancel") {
    const bot = game.bot;
    if (bot.aid === data.id && (bot.phase === "windup" || bot.phase === "strike")) {
      SWB.combat.setPhase("stagger", 450);
    }
  } else {
    if (data.k === "ko") {
      fight.withdraw47 = !!data.withdraw47;
      fight.botHp = 0;
      SWB.duel.fightEnd("ko");
    }
  }
  if (n && data.k !== "cancel") {
    fight.my.resolved = true;
  }
};

SWB.duel.netBot = function () {
  const fight = game.vs;
  const bot = game.bot;
  const s = game.t - bot.start;
  if (bot.phase === "windup" && s >= bot.dur && bot.feint) SWB.combat.setPhase("fstrike", 300);
  else if (bot.phase === "fstrike" && s >= bot.dur) {
    if (fight.parryAt && game.t - fight.parryAt <= PARRY.feintWin) {
      bot.trapped = true;
      fight.parryAt = 0;
    }
    const guardFeint = !bot.trapped && SWB.combat.applyGuardFeint(fight);
    SWB.duel.netSendAttack("res", { k: "feint", id: bot.aid, bit: !!bot.trapped, blocked: guardFeint });
    if (bot.trapped) {
      fight.pBitAt = game.t;
      game.player.stunUntil = game.t + BOT_OPENING_MS;
      game.player.stance = "center";
      game.player.held = false;
      SWB.combat.paintPad();
      SWB.ui.fx("PIÉGÉ · PARALYSÉ", viewW / 2, viewH * 0.62, COLORS.red, 24, 1100);
      SFX.trap();
      SWB.combat.styleFeint(true);
    } else {
      if (!guardFeint) {
        SWB.combat.staminaGain(fight.pDef);
        SWB.combat.styleFeint(false);
        SWB.ui.fx("FEINTE LUE", viewW / 2, viewH * 0.62, COLORS.gold, 22, 600);
        SWB.progress.addDaily("feints");
      }
    }
    SWB.combat.setPhase("recover", 200);
  } else {
    if (bot.phase === "windup" && s >= bot.dur) {
      SWB.combat.setPhase("strike", bot.strike);
    } else if (bot.phase === "strike" && s >= bot.dur) {
      SWB.duel.fightResolve();
      if (game.mode === "play") {
        SWB.combat.setPhase("follow", 200);
      }
    } else if (bot.phase === "follow" && s >= bot.dur) {
      SWB.combat.setPhase("recover", 160);
    } else {
      if ((bot.phase === "recover" || bot.phase === "stagger") && s >= bot.dur) {
        SWB.combat.setPhase("idle", 1e9);
      }
    }
  }
};

const isMyTurn = (o) => o >= 0 && o < ONLINE_DUEL.n && (o % 2 === 0) === net.match.first;
