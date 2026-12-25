/* Gestes, boutons et joystick */

SWB.combat.drawHandGlow = function (pen, x, y, n) {
  const a = 0.7 + 0.3 * Math.sin(game.vt / 160);
  pen.save();
  pen.globalCompositeOperation = "lighter";
  const gradient = pen.createRadialGradient(x, y, n * 0.4, x, y, n * 2.3);
  gradient.addColorStop(0, `rgba(255,214,90,${0.95 * a})`);
  gradient.addColorStop(0.5, `rgba(255,190,60,${0.45 * a})`);
  gradient.addColorStop(1, "rgba(255,190,60,0)");
  pen.fillStyle = gradient;
  pen.beginPath();
  pen.arc(x, y, n * 2.3, 0, Math.PI * 2);
  pen.fill();
  pen.globalCompositeOperation = "source-over";
  pen.strokeStyle = `rgba(255,214,90,${0.9 * a})`;
  pen.lineWidth = Math.max(1.5, n * 0.14);
  pen.beginPath();
  pen.arc(x, y, n * 1.35, 0, Math.PI * 2);
  pen.stroke();
  pen.restore();
};

SWB.combat.handText = function (hand) {
  const stance = STANCES[stanceSide(hand)];
  return stance[1] ? `${stance[0]} · ${stance[1]}` : stance[0];
};

SWB.combat.paintPad = function () {
  for (const key in DODGE_BUTTONS) DODGE_BUTTONS[key].classList.toggle("on", game.player.stance === key);
  if (game.game === "duel") {
    SWB.combat.sendStance();
  } else {
    if (game.game === "vs" && game.vs && game.vs.online && game.vs.online.room) {
      game.vs.online.room
        .presence({ stance: game.player.stance })
        .catch((err) => SWB.engine.reportIncident("P12279", err));
    }
  }
};

SWB.combat.press = function (heldDirection, t = 420) {
  if (game.paused || game.mode !== "play") return;
  if (game.game === "ultimate" && game.uInv > game.t && !game.uiSeq) {
    SWB.combat.urbanPunch(COUNTER_BY_DIRECTION[heldDirection] || "jab");
    return;
  }
  if (game.game === "duel" && net.match && net.match.role === "atk") {
    SWB.combat.duelAttack(heldDirection);
    return;
  }
  if (game.player.emo && !game.player.emo.win) {
    game.player.emo = null;
  }
  if (game.game === "vs" && game.vs && game.player.stance !== heldDirection) {
    const fight = game.vs;
    if (game.t < game.player.stunUntil || (fight.my?.chain === 3 && !fight.my.resolved)) return;
    SWB.combat.noteDodge(fight, false, fight.pDef.v < 1 && !fight.pDef.free481);
    if (fight.d.rank) {
      fight.parryAt = 0;
      if (fight.guard) {
        fight.guard = null;
        fight.pGOff = game.t;
      }
    }
    fight.ps.dodgeTry++;
    SWB.combat.staminaUse(fight.pDef);
    if (fight.my && !fight.my.resolved && game.t - fight.my.t0 < fight.my.w) {
      fight.my = null;
    }
    fight.q = [];
  }
  if (
    game.tuto &&
    (game.bot.phase === "windup" || game.bot.phase === "strike") &&
    game.player.stance !== heldDirection
  ) {
    game.tuto.mark = game.bot.phase === "windup" ? game.t - game.bot.start : game.tuto.P.wind + game.t - game.bot.start;
  }
  if (game.game === "duel" && net.match && net.match.role === "def" && game.player.stance !== heldDirection) {
    const match = net.match;
    if (!SWB.combat.energyCanUse(match) || game.t < game.player.stunUntil) return;
    SWB.combat.energyUse(match, 1);
  }
  const player = game.player;
  if (game.t < player.stunUntil) return;
  if (player.stance === heldDirection) {
    player.held = true;
    player.minUntil = Math.max(player.minUntil, game.t + t);
    return;
  }
  player.stance = heldDirection;
  player.held = true;
  player.inputAt = game.t;
  player.minUntil = game.t + t;
  SFX.move(heldDirection);
  const bot = game.bot;
  if (
    game.game === "vs" &&
    game.vs &&
    game.vs.ai &&
    !bot.rtDone &&
    ["windup", "strike", "fstrike"].includes(bot.phase)
  ) {
    bot.rtDone = true;
    const a =
      bot.phase === "strike" || bot.phase === "fstrike" ? (bot.wind || 0) + game.t - bot.start : game.t - bot.start;
    const l = game.vs.ai;
    (bot.feint ? l.frt : l.rt).push(a);
    if (l.rt.length > 10) {
      l.rt.shift();
    }
    if (l.frt.length > 10) {
      l.frt.shift();
    }
  }
  {
    const a = game.t - bot.start;
    if (
      game.game !== "urban" &&
      bot.feint &&
      ((bot.phase === "windup" && a >= bot.dur * FEINT_TRAP_POINT) ||
        (bot.phase === "fstrike" && a < FEINT_TRAP_LATE_MS))
    ) {
      bot.trapped = true;
    }
  }
  if (game.game === "urban")
    for (const enemy of game.enemies) {
      if (
        !enemy.ko &&
        enemy.phase === "windup" &&
        enemy.feint &&
        game.t - enemy.start >= enemy.dur * FEINT_TRAP_POINT
      ) {
        enemy.trapped = true;
      }
    }
  SWB.combat.paintPad();
};

SWB.combat.release = function (e) {
  const player = game.player;
  if (!e || player.stance === e) {
    player.held = false;
  }
};

SWB.combat.localPoint = function (event) {
  const box = ringCanvas.getBoundingClientRect();
  return { x: event.clientX - box.left, y: event.clientY - box.top };
};

SWB.combat.joystickDirection = function () {
  const e = joystick.x - joystick.ax;
  const t = joystick.y - joystick.ay;
  return Math.hypot(e, t) < JOYSTICK_DEADZONE
    ? null
    : Math.abs(e) > Math.abs(t)
      ? e < 0
        ? "left"
        : "right"
      : t > 0
        ? "down"
        : "back";
};

SWB.combat.canInputControl = function () {
  const fight = game.vs;
  return (
    game.game === "vs" &&
    game.mode === "play" &&
    fight &&
    fight.started &&
    !fight.over &&
    !game.paused &&
    !(game.t < game.player.stunUntil)
  );
};

SWB.combat.badgesControl = function (fight) {
  const t = fight?.q;
  const chain = fight?.my?.chain || 1;
  const n = t?.length ? chain + t[0] + (t[1] || "") : "";
  if (n !== attackBarSignature) {
    attackBarSignature = n;
    for (const element of byId("atkbar").querySelectorAll("[data-atk]")) {
      const l = t ? t.indexOf(element.dataset.atk) : -1;
      if (l >= 0) {
        element.dataset.rank = chain + l + 1;
      } else {
        delete element.dataset.rank;
      }
    }
  }
};

SWB.combat.fightTap = function (point) {
  const t = point ? point.x : viewW / 2;
  const s = point ? point.y : 0;
  const atk = t < viewW * 0.33 ? "hookL" : t > viewW * 0.67 ? "hookR" : s > viewH * 0.62 ? "upper" : "jab";
  return SWB.combat.queueAttack(atk, true);
};

/* dernier moment pour changer son coup en feinte avancée (ms après le premier appui).
   0,35 s quel que soit le coup, mais toujours avant qu'il touche ; en ligne, l'adversaire doit encore voir l'armé */
SWB.combat.advancedLimit = function (fight, attack) {
  return fight.online ? attack.w : Math.max(attack.w, Math.min(ADVANCED_FEINT_MS, attack.w + BOT_STRIKE.strike - 30));
};

SWB.combat.queueAttack = function (atk, t) {
  if (!SWB.combat.canInputControl() || !ATTACKS[atk]) return;
  const fight = game.vs;
  const n = fight.my;
  const now = performance.now();
  if (n && ((!fight.online && !n.resolved) || game.t - n.t0 < n.w + BOT_STRIKE.strike + BOT_STRIKE.follow)) {
    if (n.denied || fight.feintArmed) return;
    const foePosition = SWB.duel.foePosition();
    fight.q = fight.q || [];
    if (atk === n.type && !fight.q.length) {
      if (!(
        t &&
        !n.adv &&
        !n.feint &&
        !n.resolved &&
        n.chain === 1 &&
        now - lastAttackAt < CHAIN_WINDOW_MS &&
        game.t - n.t0 < n.w
      )) {
        if (!n.feint) {
          SWB.ui.fx("COMBO : CHANGE DE ZONE", viewW / 2, viewH * 0.58, COLORS.muted, 16, 500);
        }
        return;
      }
      {
        if (game.aca?.id === "endurance") {
          SWB.training.academyEvent("banned");
          fight.q = [];
          return;
        }
        if (fight.d.rank && n.moved) {
          n.bit = true;
        }
        Object.assign(fight.pA, n.rhythm, { restSince: null });
        if (fight.tactics) {
          const shot = fight.tactics.shots[atk];
          shot.spent -= n.cost50;
          shot.attempts--;
          if (n.weak) {
            fight.tactics.creditShots--;
          }
        }
        n.feint = true;
        n.feintAt = game.t;
        n.weak = n.cost50 < 1 && !fight.pAtk.free481;
        n.w = n.weak ? 576 : 360;
        fight.pAtk.creditUntil = n.weak ? n.t0 + n.w + BOT_STRIKE.follow : 0;
        lastAttackAt = 0;
        fight.q = [];
        fight.ps.tries[n.type]--;
        fight.ps.feint++;
        if (fight.online) {
          if (n.type === "upper") {
            SWB.combat.staminaGain(fight.pAtk);
          }
        } else {
          const f = Math.max(0, n.cost50 - 1);
          if (!fight.pAtk.free481) {
            SWB.combat.staminaGain(fight.pAtk, f);
            fight.ps.endSpent = Math.max(0, fight.ps.endSpent - f);
          }
          if (n.moved50) {
            fight.ps.advancedShots--;
          }
          n.moved50 = false;
          n.power50 = null;
        }
        if (fight.online) {
          SWB.duel.netSendAttack("atk", { id: n.id, type: n.type, feint: true, upd: 1 });
        }
        if (!ignoresStyle()) {
          const playerStyle = SWB.combat.playerStyle();
          playerStyle.feints++;
          if (playerStyle.atk[n.type] > 0) {
            playerStyle.atk[n.type]--;
          }
        }
        SWB.ui.fx("FEINTE", foePosition.x, foePosition.y - 20, COLORS.muted, 20, 500);
      }
      return;
    }
    const d = fight.q.length ? fight.q[fight.q.length - 1] : n.type;
    if (n.feint) {
      SWB.ui.fx("PAS DE COMBO SUR UNE FEINTE", viewW / 2, viewH * 0.58, COLORS.muted, 16, 500);
      return;
    }
    if (
      !n.adv &&
      !n.resolved &&
      (n.chain || 1) === 1 &&
      fight.q.length === 1 &&
      fight.q[0] === atk &&
      now - (fight.qAt || 0) < CHAIN_WINDOW_MS &&
      game.t - n.t0 < SWB.combat.advancedLimit(fight, n)
    ) {
      if (n.weak) {
        fight.q = [];
        SWB.combat.badgesControl(fight);
        SWB.ui.fx("FA INDISPONIBLE", viewW * 0.5, viewH * 0.55, COLORS.gold, 16, 450);
        return;
      }
      const f = COUNTER_OF[n.type];
      if (atk !== f) {
        fight.q = [];
        SWB.combat.badgesControl(fight);
        SWB.ui.fx("FA → " + ATTACKS[f].name, viewW / 2, viewH * 0.58, COLORS.gold, 17, 770);
        return;
      }
      /* même prix que pour un bot : le coup montré est remboursé, on paie 1 barre et le vrai coup */
      const refund = fight.pAtk.free481 ? 0 : n.cost50;
      if (!SWB.combat.hasStamina(fight, 1 + SWB.combat.cost(n.rhythm, atk) - refund)) {
        fight.q = [];
        SWB.combat.badgesControl(fight);
        return;
      }
      fight.q = [];
      fight.ps.tries[n.type] = Math.max(0, fight.ps.tries[n.type] - 1);
      if (game.aca?.id === "endurance") {
        SWB.training.academyEvent("banned");
        fight.q = [];
        return;
      }
      Object.assign(fight.pA, n.rhythm, { restSince: null });
      if (fight.tactics) {
        const shot = fight.tactics.shots[n.type];
        shot.attempts--;
        shot.spent -= refund;
      }
      fight.ps.adv = (fight.ps.adv || 0) + 1;
      SWB.combat.staminaGain(fight.pAtk, refund);
      fight.ps.endSpent = Math.max(0, fight.ps.endSpent - refund);
      SWB.combat.staminaUse(fight.pAtk, 1);
      /* le poing déjà parti glisse vers le nouveau coup au lieu de sauter */
      const pose = SWB.render.transfer(false);
      fight.my = null;
      SWB.duel.fightAttack(atk);
      if (fight.my) {
        fight.lastTransfer = pose;
        fight.my.fromArm = n.arm;
        const u = fight.my.w;
        const p = Math.max(0, u - SWB.duel.strikeWind(fight, atk, false));
        fight.my.w = QUEUE_DELAY[atk] + p;
        fight.my.reactAt += fight.my.w - u;
        fight.my.adv = true;
        if (!fight.online) {
          /* personne ne devine une feinte avancée ; et un bot qui allait appuyer dans l'instant appuie quand même */
          if (fight.my.foreseen) {
            fight.my.foreseen = false;
            fight.my.reactAt += SWB.duel.botLag(false);
          }
          fight.my.fooled = !n.reacted && n.reactAt - game.t < SWB.duel.botLag(false) ? n : null;
        }
        fight.my.from481 = n.type;
        if (fight.online) {
          SWB.duel.netSendAttack("atk", { id: fight.my.id, type: atk, switch55: true, w: fight.my.w });
        }
      }
      SWB.ui.fx("FA · " + ATTACKS[atk].name, viewW / 2, viewH * 0.58, "#2de1ff", 18, 600);
      return;
    }
    if (n.weak || n.adv) return;
    if (fight.q.length && atk !== d) {
      SWB.ui.fx("ATTENDS LE 2e COUP", viewW * 0.5, viewH * 0.58, COLORS.muted, 15, 350);
      return;
    }
    if (!n.feint && atk !== d && !fight.q.length && (n.chain || 1) < 3) {
      fight.q.push(atk);
      fight.qAt = now;
      SWB.combat.badgesControl(fight);
      SWB.ui.fx(`COMBO ×${(n.chain || 1) + fight.q.length}`, viewW / 2, viewH * 0.58, COLORS.gold, 20, 500);
    } else if (!n.feint && atk === d) {
      SWB.ui.fx("COMBO : CHANGE DE ZONE", viewW / 2, viewH * 0.58, COLORS.muted, 16, 500);
    } else {
      if (!n.feint) {
        SWB.ui.fx("COMBO ×3 MAX", viewW / 2, viewH * 0.58, COLORS.muted, 16, 500);
      }
    }
    return;
  }
  lastAttackAt = t ? now : -1 / 0;
  fight.q = [];
  SWB.duel.fightAttack(atk);
};

SWB.combat.tapAction = function (tapPointer) {
  if (game.mode === "play" && game.game === "vs") return SWB.combat.fightTap(tapPointer);
  if (!(
    game.mode === "play" &&
    ((game.game === "duel" && net.match && net.match.role === "atk") || game.game === "vs")
  ))
    return SWB.combat.counter();
  if (doubleTapTimer) {
    clearTimeout(doubleTapTimer);
    doubleTapTimer = null;
    return SWB.combat.doubleTap();
  }
  doubleTapTimer = setTimeout(() => {
    doubleTapTimer = null;
    if (game.mode === "play") {
      if (game.game === "vs") {
        SWB.duel.fightAttack("jab");
      } else {
        SWB.combat.duelAttack("down");
      }
    }
  }, 230);
};

SWB.combat.doubleTap = function () {
  const atk = ["jab", "hookL", "hookR", "upper"][Math.floor(Math.random() * 4)];
  if (game.game === "vs" && game.vs) {
    game.vs.feintArmed = true;
    SWB.duel.fightAttack(atk);
    SWB.duel.paintAttackBar();
  } else {
    if (net.match) {
      net.match.feintArmed = true;
      SWB.combat.duelAttack(Object.keys(ATTACK_BY_DIRECTION).find((key) => ATTACK_BY_DIRECTION[key] === atk));
    }
  }
};

SWB.combat.keyPress = function (event) {
  const pressure = event.pressure;
  return !(pressure > 0) || pressure === 0.5 || event.pointerType === "mouse" ? 0 : pressure;
};

/* oublie tous les doigts et toutes les touches : le téléphone ne prévient pas toujours quand un doigt se lève
   (écran qui change, notification), et un doigt fantôme tiendrait la garde pour toujours */
SWB.combat.forgetFingers = function () {
  Object.assign(joystick, { id: null, dir: null, consumed: false, moved: false, gd: false, pr: 0 });
  tapPointers.clear();
  heldPointer = null;
  heldDirection = null;
  heldKeys.clear();
  guardKeyHeld = false;
  clearTimeout(doubleTapTimer);
  doubleTapTimer = null;
  if (game.player) {
    game.player.held = false;
  }
};

/* un doigt se pose et il est seul sur l'écran : celui que le jeu croyait encore tenir est un fantôme */
SWB.combat.ghostFinger = function (event) {
  const now = performance.now();
  if (event.touches.length !== 1 || now - Math.max(joystick.id === null ? 0 : joystick.t0, heldPointerAt) < 60) return;
  if (joystick.id === null && heldPointer === null) return;
  const [real] = [...tapPointers].filter(([, tap]) => now - tap.t < 60);
  SWB.combat.forgetFingers();
  if (real) {
    /* ce doigt avait été pris pour un deuxième doigt : il redevient le joystick */
    const [id, tap] = real;
    Object.assign(joystick, { id, ax: tap.x, ay: tap.y, x: tap.x, y: tap.y, t0: tap.t });
  }
};

SWB.combat.joystickEnd = function (event) {
  if (event.pointerId === joystick.id) {
    const t = game.mode === "play" && game.game === "vs" ? GUARD_HOLD.hold : 260;
    if (event.type === "pointerup" && !joystick.moved && !joystick.gd && performance.now() - joystick.t0 < t) {
      SWB.combat.tapAction({ x: joystick.ax, y: joystick.ay });
    }
    if (joystick.dir || game.player.held) {
      SWB.combat.release(heldPointer === null && !heldKeys.size ? null : joystick.dir);
    }
    joystick.id = null;
    joystick.dir = null;
    joystick.consumed = false;
  } else if (tapPointers.has(event.pointerId)) {
    const tapPointer = tapPointers.get(event.pointerId);
    tapPointers.delete(event.pointerId);
    const localPoint = SWB.combat.localPoint(event);
    if (
      event.type === "pointerup" &&
      performance.now() - tapPointer.t < 300 &&
      Math.hypot(localPoint.x - tapPointer.x, localPoint.y - tapPointer.y) < 20
    ) {
      SWB.combat.tapAction(tapPointer);
    }
  }
};

SWB.combat.releaseStance = function () {
  const player = game.player;
  if (player.held && joystick.id === null && heldPointer === null && !heldKeys.size) {
    player.held = false;
  }
  if (player.stance !== "center" && !player.held && game.t >= player.minUntil) {
    player.stance = "center";
    SWB.combat.paintPad();
  }
  if (
    joystick.id !== null &&
    joystick.dir &&
    !joystick.consumed &&
    player.stance !== joystick.dir &&
    game.t >= player.stunUntil &&
    !(game.game === "duel" && net.match && net.match.role === "atk")
  ) {
    SWB.combat.press(joystick.dir, 120);
  }
  dodgePad.classList.toggle("stun", game.t < player.stunUntil);
};

let heldPointer = null;
let heldPointerAt = 0;

const releaseHeldButton = (event) => {
  if (event.pointerId === heldPointer) {
    SWB.combat.release(heldDirection);
    heldPointer = null;
    heldDirection = null;
  }
};

const heldKeys = new Set();
const tapPointers = new Map();
let doubleTapTimer = null;
let lastAttackAt = 0;
let attackBarSignature = "";
