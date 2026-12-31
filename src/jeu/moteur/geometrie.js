/* Position du corps, de la garde et des gants à chaque instant */

SWB.engine.playerGeometry = function () {
  const e = game.game === "urban" && game.mode !== "menu";
  const t = Math.min(viewH * 0.075, viewW * 0.105) * 1.14;
  const s = Math.min(viewH * 0.1, viewW * 0.15);
  const count = Math.max(2, game.enemies.length);
  const a = Math.min(
    viewH * 0.068 * 1.45,
    viewW * (count >= 6 ? 0.05 : count === 5 ? 0.058 : count >= 4 ? 0.07 : count === 3 ? 0.08 : 0.095) * 1.3,
  );
  return {
    bu: t,
    eu: a,
    pu: s,
    bx: viewW / 2 + Math.sin(game.vt / 430) * t * 0.18,
    bfy: viewH * 0.63,
    efy: viewH * 0.665,
    phx: viewW / 2,
    phy: viewH * 0.71,
  };
};

SWB.engine.bezier = function (point, point2, point3, n) {
  const a = 1 - n;
  return {
    x: a * a * point.x + 2 * a * n * point2.x + n * n * point3.x,
    y: a * a * point.y + 2 * a * n * point2.y + n * n * point3.y,
  };
};

SWB.engine.botFrame = function (playerGeometry) {
  const t = playerGeometry.bu;
  const s = playerGeometry.bx;
  const bfy = playerGeometry.bfy;
  return { u: t, x: s, fy: bfy, hip: bfy - 1.6 * t, neck: bfy - 3 * t, hy: bfy - 3.55 * t };
};

SWB.engine.guardPos = function (body, side) {
  const [wide, low] = body.guard || [0.32, -0.15];
  return { x: body.x + side * wide * body.u, y: body.neck + low * body.u, r: 0.26 * body.u };
};

SWB.engine.windPos = function (body, att, side) {
  switch (att) {
    case "jab":
      return { x: body.x + side * 0.22 * body.u, y: body.neck + 0.35 * body.u };
    case "hookL":
      return { x: body.x - 1.55 * body.u, y: body.neck - 0.05 * body.u };
    case "hookR":
      return { x: body.x + 1.55 * body.u, y: body.neck - 0.05 * body.u };
    case "upper":
      return { x: body.x + side * 0.6 * body.u, y: body.hip + 0.25 * body.u };
  }
};

SWB.engine.attackGlove = function (playerGeometry, body, bot) {
  const att = bot.att;
  const side =
    game.game === "vs" && game.vs && game.vs.look && game.vs.look.gfx === "hammer"
      ? att === "jab" || att === "hookL"
        ? -1
        : 1
      : bot.side;
  const l = game.t - bot.start;
  const guardPos = SWB.engine.guardPos(body, side);
  const windPos = SWB.engine.windPos(body, att, side);
  if (bot.phase === "windup") {
    /* le Profiteur : le bras part à moitié, hésite, puis finit d'un coup */
    const lure = bot.dur - (bot.T?.snap || 0);
    const late = bot.T?.snap ? clamp((l - lure) / (bot.T.snap * 0.55), 0, 1) : 0;
    const easeOutQuad2 = bot.T?.snap
      ? lerp(0.42 * easeOutQuad(Math.min(1, l / (lure * 0.5))), 1, easeOutQuad(late))
      : easeOutQuad(Math.min(1, l / (bot.dur * 0.7)));
    let x = lerp(guardPos.x, windPos.x, easeOutQuad2);
    let y = lerp(guardPos.y, windPos.y, easeOutQuad2);
    /* feinte avancée : le premier geste se défait pendant que le nouveau se forme, avec le même bras ou avec l'autre */
    const swap = bot.swap?.glove ? 1 - SWB.render.smoothPose((game.t - bot.swap.at) / bot.swap.ms) : 0;
    let leaving = null;
    if (swap > 0) {
      const last = { x: body.x + bot.swap.glove.x, y: body.neck + bot.swap.glove.y };
      const from = bot.swap.glove.side === side ? last : guardPos;
      x = lerp(x, from.x, swap);
      y = lerp(y, from.y, swap);
      leaving = from === last ? null : { ...last, side: bot.swap.glove.side, rest: swap };
    }
    bot.shown = { x: x - body.x, y: y - body.neck, side: side };
    return {
      type: att,
      x: x,
      y: y,
      leaving: leaving,
      r: guardPos.r,
      glow: bot.T?.snap ? Math.max(0.12, late) : Math.min(1, l / bot.dur),
      front: false,
      side: side,
    };
  }
  const point = {
    x: playerGeometry.phx,
    y: att === "upper" ? playerGeometry.phy + 0.15 * playerGeometry.pu : playerGeometry.phy,
  };
  let point22;
  if (att === "jab") {
    point22 = { x: (windPos.x + point.x) / 2, y: (windPos.y + point.y) / 2 };
  } else if (att === "hookL") {
    point22 = { x: playerGeometry.phx - 3.4 * playerGeometry.pu, y: (windPos.y + point.y) / 2 };
  } else if (att === "hookR") {
    point22 = { x: playerGeometry.phx + 3.4 * playerGeometry.pu, y: (windPos.y + point.y) / 2 };
  } else {
    point22 = {
      x: point.x + side * 0.12 * playerGeometry.pu,
      y: Math.max(windPos.y, point.y + 1.65 * playerGeometry.pu),
    };
  }
  let p;
  let alpha = 1;
  if (bot.phase === "strike") p = easeInQuad(Math.min(1, l / bot.dur));
  else {
    const b = Math.min(1, l / bot.dur);
    p = bot.dodged ? 1 + b * 0.45 : 1;
    alpha = 1 - b;
  }
  let point2;
  if (p <= 1) point2 = SWB.engine.bezier(windPos, point22, point, p);
  else {
    const bezier = SWB.engine.bezier(windPos, point22, point, 1);
    const bezier2 = SWB.engine.bezier(windPos, point22, point, 0.9);
    point2 = {
      x: bezier.x + (bezier.x - bezier2.x) * (p - 1) * 10,
      y: bezier.y + (bezier.y - bezier2.y) * (p - 1) * 10,
    };
  }
  const g = lerp(0.26 * body.u, 0.46 * playerGeometry.pu, Math.min(1, p)) * (p > 1 ? 1 + (p - 1) * 0.6 : 1);
  if (((game.game === "vs" && game.vs?.look) || game.foeLook)?.mec) {
    /* Mecca-2099 : le poing suit la même course, tout seul ; le bras reste chez lui (rendu/mecca-poings.js) */
    const mec = {
      from: windPos,
      bend: point22,
      to: point,
      p: Math.min(1, p),
      done: bot.phase === "follow",
      miss: bot.phase === "follow" && !!bot.dodged,
      near: 0.26 * body.u,
      far: 0.46 * playerGeometry.pu,
      unit: playerGeometry.pu,
    };
    return { type: att, x: point2.x, y: point2.y, r: g, glow: 0, front: true, side: side, mec: mec };
  }
  {
    const look = game.game === "vs" && game.vs ? game.vs.look : null;
    if (look && look.gfx === "farceur" && !bot.feint) {
      const bezier = SWB.engine.bezier(windPos, point22, point, 0.22);
      const A = playerGeometry.pu;
      let point2, P;
      if (att === "jab") {
        point2 = { x: point.x, y: point.y - 2.3 * A };
        P = { x: 0, y: 1 };
      } else if (att === "upper") {
        point2 = { x: point.x, y: point.y + 2.5 * A };
        P = { x: 0, y: -1 };
      } else {
        const G = att === "hookL" ? -1 : 1;
        point2 = { x: point.x + G * 2.6 * A, y: point.y + 0.15 * A };
        P = { x: -G * 0.97, y: -0.06 };
      }
      const point3 = { x: bezier.x - windPos.x, y: bezier.y - windPos.y };
      const distance = Math.hypot(point3.x, point3.y) || 1;
      const L = { x: point3.x / distance, y: point3.y / distance };
      const R = Math.min(1, p);
      const openA = SWB.render.smoothPose((R - 0.02) / 0.16) * alpha;
      const openB = SWB.render.smoothPose((R - 0.1) / 0.16) * alpha;
      const D = {
        pA: bezier,
        pB: point2,
        dA: L,
        dB: P,
        openA: openA,
        openB: openB,
        fu: body.u,
        pu: A,
        hemo: !!look.ghemo,
      };
      if (p < 0.25) {
        const bezier = SWB.engine.bezier(windPos, point22, point, (0.22 * p) / 0.25);
        return {
          x: bezier.x,
          y: bezier.y,
          r: lerp(0.26 * body.u, 0.3 * body.u, p / 0.25),
          entry31: 1 - SWB.render.smoothPose((p - 0.14) / 0.11),
          glow: 0,
          front: false,
          alpha: alpha,
          side: side,
          tp: D,
        };
      }
      const O = p <= 1 ? SWB.render.smoothPose((p - 0.25) / (1 - 0.25)) : (p - 0.25) / (1 - 0.25);
      const point4 =
        p <= 1
          ? { x: lerp(point2.x, point.x, O), y: lerp(point2.y, point.y, O) }
          : { x: point.x + (point.x - point2.x) * (p - 1) * 0.6, y: point.y + (point.y - point2.y) * (p - 1) * 0.6 };
      return {
        x: point4.x,
        y: point4.y,
        r:
          (0.18 + 0.82 * SWB.render.smoothPose(O / 0.22)) *
          lerp(0.3 * A, 0.46 * A, Math.min(1, O)) *
          (p > 1 ? 1 + (p - 1) * 0.6 : 1),
        glow: 0,
        front: true,
        alpha: alpha * SWB.render.smoothPose(O / 0.12),
        side: side,
        tp: D,
        arm: { x: bezier.x, y: bezier.y, r: 0.3 * body.u },
      };
    }
  }
  return { type: att, x: point2.x, y: point2.y, r: g, glow: 0, front: true, alpha: alpha, side: side };
};

SWB.engine.line = function (pen, ...t) {
  pen.beginPath();
  pen.moveTo(t[0], t[1]);
  for (let s = 2; s < t.length; s += 2) pen.lineTo(t[s], t[s + 1]);
  pen.stroke();
};

SWB.engine.circle = function (pen, x, y, n) {
  pen.beginPath();
  pen.arc(x, y, Math.max(0.5, n), 0, Math.PI * 2);
};

SWB.engine.ringCovered = function () {
  return game.mode !== "menu"
    ? !!game.cover60
    : ((overlaySections =
        overlaySections ||
        [...document.querySelectorAll("section.overlay")].filter(
          (element) => element.id === "menu" || element.classList.contains("passPlusOwned"),
        )),
      overlaySections.some((overlaySection) => !overlaySection.hidden));
};

let overlaySections = null;
