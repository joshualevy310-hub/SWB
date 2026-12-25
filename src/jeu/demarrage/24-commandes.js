/* Branche les gestes, le clavier et le joystick */

const dodgePad = byId("pad");
const DODGE_BUTTONS = { left: byId("bLeft"), down: byId("bDown"), back: byId("bBack"), right: byId("bRight") };
let heldDirection = null;

dodgePad.addEventListener("pointerdown", (event) => {
  const target = event.target.closest("button");
  if (target) {
    event.preventDefault();
    SWB.engine.audio();
    if (target.dataset.act === "counter") {
      SWB.combat.counter();
      target.classList.add("hit");
      setTimeout(() => target.classList.remove("hit"), 120);
      return;
    }
    if (heldPointer === null) {
      heldPointer = event.pointerId;
      heldPointerAt = performance.now();
      try {
        dodgePad.setPointerCapture(event.pointerId);
      } catch (err) {
        SWB.engine.reportIncident("074-entrees.1", err);
      }
      heldDirection = target.dataset.dir;
      SWB.combat.press(heldDirection);
    }
  }
});

dodgePad.addEventListener("pointermove", (event) => {
  if (event.pointerId !== heldPointer) return;
  const e = document.elementFromPoint(event.clientX, event.clientY);
  const target = e && e.closest ? e.closest("[data-dir]") : null;
  if (target && target.dataset.dir !== heldDirection) {
    heldDirection = target.dataset.dir;
    SWB.combat.press(heldDirection);
  }
});

dodgePad.addEventListener("pointerup", releaseHeldButton);
dodgePad.addEventListener("pointercancel", releaseHeldButton);
dodgePad.addEventListener("lostpointercapture", releaseHeldButton);
dodgePad.addEventListener("contextmenu", (event) => event.preventDefault());

const KEY_DIRECTIONS = {
  ArrowLeft: "left",
  KeyA: "left",
  KeyQ: "left",
  ArrowRight: "right",
  KeyD: "right",
  ArrowDown: "down",
  KeyS: "down",
  ArrowUp: "back",
  KeyW: "back",
  KeyZ: "back",
};

addEventListener("keydown", (event) => {
  if (
    byId("fittingRoom")?.open ||
    event.target.matches?.("input,textarea,select") ||
    game.paused ||
    game.mode !== "play"
  )
    return;
  if (game.game === "vs") {
    {
      const s = { Digit1: 0, Digit2: 1, Digit3: 2, Digit4: 3, Digit5: 4 }[event.code];
      if (s !== undefined && !event.repeat) {
        const favoriteEmotes = SWB.emotes.favoriteEmotes();
        if (favoriteEmotes[s]) {
          event.preventDefault();
          SWB.emotes.playEmote(favoriteEmotes[s]);
          return;
        }
      }
    }
    const atk = { KeyJ: "hookL", KeyK: "jab", KeyI: "upper", KeyL: "hookR" }[event.code];
    if (atk && !event.repeat) {
      event.preventDefault();
      SWB.combat.queueAttack(atk, false);
      return;
    }
    if (event.code === "Space" && !event.repeat) {
      event.preventDefault();
      if (SWB.combat.canInputControl() && !game.vs.q?.length) {
        game.vs.feintArmed = !game.vs.feintArmed;
        SWB.duel.paintAttackBar();
      }
      return;
    }
    if (event.code === "KeyG" || event.code === "ShiftLeft" || event.code === "ShiftRight") {
      event.preventDefault();
      guardKeyHeld = true;
      return;
    }
  }
  const keyDirection = KEY_DIRECTIONS[event.code];
  if (keyDirection) {
    event.preventDefault();
    if (!event.repeat) {
      SWB.combat.press(keyDirection);
    }
  } else {
    if ((event.code === "Space" || event.code === "KeyJ") && !event.repeat) {
      event.preventDefault();
      SWB.combat.counter();
    }
  }
});

addEventListener("keyup", (event) => {
  if (event.code === "KeyG" || event.code === "ShiftLeft" || event.code === "ShiftRight") {
    guardKeyHeld = false;
  }
  heldKeys.delete(event.code);
  const keyDirection = KEY_DIRECTIONS[event.code];
  if (keyDirection) {
    SWB.combat.release(keyDirection);
  }
});

addEventListener("keydown", (event) => {
  if (
    !byId("fittingRoom")?.open &&
    !event.target.matches?.("input,textarea,select") &&
    !game.paused &&
    KEY_DIRECTIONS[event.code]
  ) {
    heldKeys.add(event.code);
  }
});

addEventListener("blur", SWB.combat.forgetFingers);

document.addEventListener("visibilitychange", () => {
  if (document.hidden) {
    SWB.combat.forgetFingers();
  }
});

addEventListener("touchstart", SWB.combat.ghostFinger, { capture: true, passive: true });

/* plus aucun doigt sur l'écran : plus rien n'est tenu, même si le « lever » n'est pas arrivé au bon endroit */
for (const type of ["touchend", "touchcancel"])
  addEventListener(
    type,
    (event) => {
      if (event.touches.length || (joystick.id === null && heldPointer === null)) return;
      const held = [joystick.id, heldPointer];
      /* un instant de marge : le « lever » normal peut arriver juste après, et doit garder son coup */
      setTimeout(() => {
        if (joystick.id === held[0] && heldPointer === held[1]) {
          SWB.combat.forgetFingers();
        }
      }, 80);
    },
    { capture: true, passive: true },
  );

const JOYSTICK_DEADZONE = 24;
const joystick = { id: null, ax: 0, ay: 0, x: 0, y: 0, dir: null, consumed: false, t0: 0, moved: false };

ringCanvas.addEventListener("pointerdown", (event) => {
  SWB.engine.audio();
  event.preventDefault();
  const localPoint = SWB.combat.localPoint(event);
  try {
    ringCanvas.setPointerCapture(event.pointerId);
  } catch (err) {
    SWB.engine.reportIncident("074-entrees.3", err);
  }
  if (joystick.id === null) {
    Object.assign(joystick, {
      id: event.pointerId,
      ax: localPoint.x,
      ay: localPoint.y,
      x: localPoint.x,
      y: localPoint.y,
      dir: null,
      consumed: false,
      t0: performance.now(),
      moved: false,
      gd: false,
      pr: SWB.combat.keyPress(event),
    });
  } else {
    tapPointers.set(event.pointerId, { x: localPoint.x, y: localPoint.y, t: performance.now() });
  }
});

ringCanvas.addEventListener("pointermove", (event) => {
  if (event.pointerId !== joystick.id) return;
  const localPoint = SWB.combat.localPoint(event);
  joystick.x = localPoint.x;
  joystick.y = localPoint.y;
  joystick.pr = SWB.combat.keyPress(event);
  let t = joystick.x - joystick.ax;
  let s = joystick.y - joystick.ay;
  let distance = Math.hypot(t, s);
  if (distance > 12) {
    joystick.moved = true;
  }
  if (distance > JOYSTICK_RADIUS) {
    joystick.ax = joystick.x - (t / distance) * JOYSTICK_RADIUS;
    joystick.ay = joystick.y - (s / distance) * JOYSTICK_RADIUS;
  }
  const joystickDirection = SWB.combat.joystickDirection();
  if (joystickDirection !== joystick.dir) {
    joystick.consumed = false;
    joystick.dir = joystickDirection;
    if (joystickDirection) {
      SWB.combat.press(joystickDirection, 120);
    } else {
      SWB.combat.release();
    }
  }
});

ringCanvas.addEventListener("pointerup", SWB.combat.joystickEnd);
ringCanvas.addEventListener("pointercancel", SWB.combat.joystickEnd);
ringCanvas.addEventListener("lostpointercapture", SWB.combat.joystickEnd);

byId("again").addEventListener("click", () => {
  if (game.game === "vs" && game.vs && game.vs.sg) SWB.combat.sangsuePay(() => SWB.combat.start());
  else {
    if (game.game === "vs" && game.vs && game.vs.online) {
      const online = game.vs.online;
      SWB.ui.show("online");
      if (net.match === online) {
        SWB.combat.leaveMatch(online);
        net.match = null;
      }
      if (online.friendly) {
        net.cancel55 = false;
        net.expect55 = true;
        SWB.network.friendLobby("invite", online.oppId);
      } else {
        SWB.network.startSearch();
      }
      return;
    }
    if (game.game !== "duel") return SWB.combat.start();
    if (net.lastBot) return SWB.combat.startBotDuel();
    SWB.ui.show("online");
    SWB.network.startSearch();
  }
});

byId("heroVest").addEventListener("click", () => {
  const element = document.querySelector("#tabbar [data-tab=vest]");
  if (element) {
    element.click();
  }
});

byId("heroPv").addEventListener("click", () => byId("heroVest").click());

byId("chanceYes").addEventListener("click", () => {
  if (game.mode === "chance") {
    SWB.engine.audio();
    game.second = true;
    game.hp = 50;
    game.mode = "play";
    byId("chancePop").hidden = true;
    for (const standingEnemy of standingEnemies()) {
      standingEnemy.chainLeft = 0;
      standingEnemy.openUntil = 0;
      SWB.combat.enemyPhase(standingEnemy, "idle", 1400);
    }
    game.player.hitUntil = 0;
    game.player.stunUntil = 0;
    SWB.ui.fx("SECONDE CHANCE", viewW / 2, viewH * 0.3, COLORS.gold, 40, 1400);
    SWB.ui.hud();
  }
});

byId("sgContYes").addEventListener("click", () => SWB.combat.sangsueResumeReward(false));

byId("sgContNo").addEventListener("click", () => {
  SWB.engine.audio();
  byId("sgContPop").hidden = true;
  const fight = game.vs;
  if (!(!fight || !fight.sg)) {
    fight.over = false;
    SWB.duel.fightEnd("ko");
  }
});

byId("chanceNo").addEventListener("click", () => {
  if (game.mode === "chance") {
    SWB.engine.audio();
    byId("chancePop").hidden = true;
    game.mode = "play";
    game.hp = 0;
    SWB.combat.gameOver();
  }
});
