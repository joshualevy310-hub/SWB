/* Le boxeur entier : corps, bras, jambes, ordre des couches */

SWB.catalog.levitationTarget = function (rig, t) {
  const s = rig === game.player || Object.getPrototypeOf(rig) === game.player;
  const n = s && game.mode !== "menu" && !(game.vs && game.vs.over);
  const a = n ? 0.26 + 0.09 * Math.sin(game.vt / 650 + 0.5) : 0.55 + 0.12 * Math.sin(game.vt / 650 + 0.5);
  const emo = rig.emo;
  if (
    (s && game.game === "vs" && game.player.stance === "down") ||
    (s && game.pKoAt && game.mode === "over") ||
    rig.stance === "down"
  )
    return 0;
  if (emo && emo.id === "en-sentence") {
    const r = game.vt - emo.t0;
    return r < HAMMER_TIMELINE.pick + 150 ? 0 : a * easeInOutQuad(clamp((r - HAMMER_TIMELINE.pick - 150) / 450, 0, 1));
  }
  return a;
};

SWB.catalog.drawFighter = function (pen, rig, body, look, a, l = false) {
  if (look && look.guard === "gd-levitation" && !mirrorPass) {
    const levitationTarget = SWB.catalog.levitationTarget(rig, look);
    const d = rig.levH == null ? levitationTarget : rig.levH;
    const f = a || 16;
    rig.levH = levitationTarget < d ? Math.max(levitationTarget, d - f / 70) : Math.min(levitationTarget, d + f / 420);
    const u = body.u * (rig.sc || 1);
    const p = rig.levH * u;
    const y = body.ground + 0.4 * u;
    if (p > 0.5) {
      pen.save();
      pen.globalAlpha *= clamp(1 - rig.levH * 0.6, 0.3, 1) * 0.5;
      const gradient = pen.createRadialGradient(body.x, y, 0, body.x, y, u * 1.1);
      gradient.addColorStop(0, "rgba(120,0,16,0.55)");
      gradient.addColorStop(1, "rgba(0,0,0,0)");
      pen.fillStyle = gradient;
      pen.beginPath();
      pen.ellipse(body.x, y, u * 1.1, u * 0.28, 0, 0, Math.PI * 2);
      pen.fill();
      pen.restore();
    }
    pen.save();
    pen.translate(0, -p);
    try {
      return SWB.catalog.drawFighterFacing(pen, rig, body, look, a, l);
    } finally {
      pen.restore();
    }
  }
  return SWB.catalog.drawFighterFacing(pen, rig, body, look, a, l);
};

SWB.catalog.drawFighterFacing = function (pen, rig, point, look, a, l = false) {
  if (look && look.guard === "gd-obs-dos" && !mirrorPass) {
    const r = SWB.emotes.emoteActive(rig.emo) || rig.punchK > 0.01 ? 0 : 1;
    rig.dosK = rig.dosK == null ? r : rig.dosK + clamp(r - rig.dosK, -(a || 16) / 110, (a || 16) / 110);
    if (rig.dosK > 0.5) {
      l = !l;
    }
    const scaleX = Math.max(0.1, Math.abs(1 - 2 * rig.dosK));
    if (scaleX < 0.999) {
      pen.save();
      pen.translate(point.x, 0);
      pen.scale(scaleX, 1);
      pen.translate(-point.x, 0);
      try {
        return SWB.catalog.drawFighterBackSwap(pen, rig, point, look, a, l);
      } finally {
        pen.restore();
      }
    }
  }
  return SWB.catalog.drawFighterBackSwap(pen, rig, point, look, a, l);
};

SWB.catalog.agilityArming = function (rig) {
  try {
    const fight = game.vs;
    return game.game !== "vs" || !fight || game.mode !== "play"
      ? false
      : rig === game.player
        ? !!(fight.my && !fight.my.resolved)
        : ["windup", "strike", "follow", "fstrike"].includes(game.bot.phase);
  } catch {
    return false;
  }
};

SWB.catalog.drawFighterBackSwap = function (pen, rig, body, look, a, l) {
  if (
    look &&
    look.guard === "gd-obs-agitation" &&
    !rig.__hop &&
    !SWB.emotes.emoteActive(rig.emo) &&
    !(rig.punchK > 0.01) &&
    !rig.stun &&
    (!rig.stance || rig.stance === "center") &&
    !SWB.catalog.agilityArming(rig)
  ) {
    const u = (game.vt / 300) % 1;
    const p = Math.sin(u * Math.PI) * 0.16 * body.u;
    rig.__hop = true;
    pen.save();
    pen.translate(0, -p);
    try {
      return SWB.catalog.drawFighterBackSwap(pen, rig, body, look, a, l);
    } finally {
      pen.restore();
      rig.__hop = false;
    }
  }
  if (look && !rig.__echo)
    try {
      SWB.render.reflexTrack(pen, rig, body, look, a, l);
    } catch (err) {
      SWB.engine.reportIncident("catalog.drawFighterBackSwap.1", err);
    }
  const bodyScale = BODY_SCALES[look && look.size] || 1;
  if (bodyScale === 1) return SWB.render.drawFighterWithEffects(pen, rig, body, look, a, l);
  const x = body.x + (rig.ox || 0) * 0.3;
  const y = body.ground + 0.4 * body.u * (rig.sc || 1);
  pen.save();
  pen.translate(x, y);
  pen.scale(bodyScale, bodyScale);
  pen.translate(-x, -y);
  SWB.render.drawFighterWithEffects(pen, rig, body, look, a, l);
  pen.restore();
};

SWB.render.poseAngle = function (att, t, side, n) {
  const a = -Math.PI / 2 + side * 0.45;
  let l;
  let r;
  let d = 0;
  if (att === "upper") {
    l = t ? 1.66 : 2.06;
    r = -1.42;
    d = t ? 0.26 : 0.08;
  } else if (att === "jab") {
    l = t ? 0.72 : a;
    r = t ? 1.57 : a;
  } else {
    l = -Math.PI / 2 + side * (att === "hookR" && t ? 2.02 : t ? 1.72 : 1.28);
    r = -Math.PI / 2 - side * (t ? 0.82 : 0.61);
    d = side * (t ? 0.24 : 0.12);
  }
  const smoothPose = SWB.render.smoothPose(n.strike);
  const u = lerp(lerp(a, l, n.wind), r, smoothPose) + d * Math.sin(smoothPose * Math.PI);
  return lerpAngle(u, a, n.returning);
};

SWB.render.poseArc = function (pen, point, ang, n, strike, side) {
  if (!(reducedMotion || strike <= 0.06 || strike >= 0.98)) {
    pen.save();
    pen.lineCap = "round";
    pen.globalAlpha *= Math.sin(Math.PI * strike) * 0.72;
    for (let i = 0; i < 2; i++) {
      pen.strokeStyle = i ? "#ffd4bd" : "#ff294a";
      pen.lineWidth = Math.max(0.8, n * (i ? 0.035 : 0.065));
      pen.beginPath();
      pen.arc(point.x, point.y, n * (1.12 + i * 0.14), ang + side * (i ? 0.63 : 0.94), ang, side > 0);
      pen.stroke();
    }
    pen.restore();
  }
};

SWB.render.posePass = function (pen, foeHammerPose, s, n, a, l, r, att, f) {
  const point = s[foeHammerPose.from * n];
  const point2 = s[foeHammerPose.to * n];
  if (!point || !point2) return;
  const smoothPose = SWB.render.smoothPose(foeHammerPose.k);
  const h = foeHammerPose.from * n;
  const g = { x: (point.x + point2.x) / 2, y: Math.min(point.y, point2.y) - a * (foeHammerPose.hi ? 3.4 : 1.68) };
  const b = (S) => -Math.PI / 2 + S * 0.45;
  const y = b(h);
  const v =
    foeHammerPose.to === 1
      ? b(-h)
      : SWB.render.poseAngle(att, f, -h, {
          wind: SWB.render.smoothPose(att === "jab" ? 0.6 : f ? 1 : 0.75),
          strike: 0,
          returning: 0,
        });
  const lerp2 = lerpAngle(y, v, smoothPose) - h * Math.PI * 2 * smoothPose * (foeHammerPose.hi ? 2 : 1);
  SWB.render.hammerFlight(pen, point, point2, g, smoothPose, l, l, r, lerp2, !!foeHammerPose.hi);
};

SWB.render.drawFighterWithEffects = function (pen, rig, body, look, a, l = false) {
  const emoteActive = SWB.emotes.emoteActive(rig.emo);
  if (emoteActive && emoteActive.id === "en-clones" && !rig.__clone)
    try {
      SWB.render.drawClones(pen, rig, body, look, a, l, emoteActive);
      return;
    } catch (err) {
      SWB.engine.reportIncident("render.drawFighterWithEffects.1", err);
    }
  if (!emoteActive) return SWB.render.drawFighterRaw(pen, rig, body, look, a, l, null);
  if (emoteActive.id === "en-sentence" && !emoteActive.go) {
    const loadScrEl = byId("loadScr");
    if (loadScrEl && !loadScrEl.hidden && !loadScrEl.classList.contains("out")) {
      emoteActive.t0 = game.vt;
    } else {
      emoteActive.go = true;
    }
  }
  /* « Même sans gants » : le corps change en cours de route (emotes/sans-gants.js) */
  const strip = SWB.emotes.stripScene(emoteActive, rig, look);
  /* « Sur mon téléphone » : les gants s'enlèvent pour de vrai (emotes/telephone.js) */
  const phoneFrame = SWB.emotes.phoneScene(emoteActive, look, l);
  const ms0 = strip ? strip.ms : game.vt - emoteActive.t0;
  const emoteFrame = strip ? strip.frame : phoneFrame || SWB.emotes.emoteFrame(emoteActive.id, ms0);
  const u = body.u * (rig.sc || 1);
  if (
    emoteFrame &&
    look &&
    look.guard === "gd-levitation" &&
    emoteActive.id === "e-hemo-verdict" &&
    ms0 < HAMMER_TIMELINE.vTurn
  ) {
    const v = { k: [0.3, 0.52], f: [0.2, 0.97] };
    emoteFrame.LR = v;
    emoteFrame.LL = { k: [0.36, 0.5], f: [0.3, 0.95] };
    emoteFrame.dy = 0;
  }
  if (!rig.__echo && !rig.quiet)
    try {
      SWB.engine.emoteSound(pen, strip?.sound || phoneFrame?.phone.sound || emoteActive, ms0, rig.phys || rig);
    } catch (err) {
      SWB.engine.reportIncident("render.drawFighterWithEffects.2", err);
    }
  if (!emoteFrame) return SWB.render.drawFighterRaw(pen, rig, body, look, a, l, null);
  const merged = Object.assign(Object.create(rig), {
    ox: (rig.ox || 0) + emoteFrame.lean * u * (l ? -1 : 1),
    oy: rig.oy || 0,
    sq: clamp((rig.sq || 0) + emoteFrame.sq, 0, 1),
  });
  const c = l ? -1 : 1;
  const h = body.x + (rig.ox || 0) * 0.3;
  const ground = body.ground;
  if (emoteFrame.fx === "lit") {
    pen.save();
    try {
      SWB.ui.drawLitFx(pen, emoteFrame, h, ground, u, c, "back");
    } catch (err) {
      SWB.engine.reportIncident("render.drawFighterWithEffects.3", err);
    }
    pen.restore();
  }
  if (emoteFrame.fx === "show") {
    emoteFrame.ms0 = ms0;
    pen.save();
    try {
      SWB.emotes.drawShowFx(pen, emoteFrame, h, ground, u, c, "back");
    } catch (err) {
      SWB.engine.reportIncident("render.drawFighterWithEffects.4", err);
    }
    pen.restore();
  }
  if (emoteFrame.fx === "stroller") {
    emoteFrame.ms0 = ms0;
    pen.save();
    try {
      SWB.emotes.drawStrollerFx(pen, emoteFrame, h, ground, u, c, "back", look, a, l);
    } catch (err) {
      SWB.engine.reportIncident("render.drawFighterWithEffects.5", err);
    }
    pen.restore();
  }
  pen.save();
  pen.translate(emoteFrame.bx * u * c, emoteFrame.dy * u);
  if (emoteFrame.rot) {
    const v = u * (emoteFrame.pv != null ? emoteFrame.pv : 0.2);
    pen.translate(h, ground - v);
    pen.rotate(emoteFrame.rot * c);
    pen.translate(-h, -(ground - v));
  }
  if (Math.abs(emoteFrame.sx - 1) > 0.01) {
    const x = body.x + (rig.ox || 0);
    pen.translate(x, 0);
    pen.scale(
      emoteActive.id === "e-breakdance"
        ? Math.sign(emoteFrame.sx || 1) * Math.sqrt(0.16 + 0.84 * emoteFrame.sx * emoteFrame.sx)
        : Math.abs(emoteFrame.sx) < 0.08
          ? 0.08 * Math.sign(emoteFrame.sx || 1)
          : emoteFrame.sx,
      1,
    );
    pen.translate(-x, 0);
  }
  if (emoteFrame.fx === "reapIn") {
    pen.save();
    pen.beginPath();
    pen.rect(-100000, -100000, 200000, ground - emoteFrame.dy * u + 100000 + 2);
    pen.clip();
  }
  if (emoteFrame.fx === "obsL") {
    emoteFrame.fl = c;
    pen.save();
    try {
      SWB.ui.drawLaughFx(
        pen,
        emoteFrame,
        body.x + (rig.ox || 0) + emoteFrame.bx * u * c,
        body.y + (rig.oy || 0) + emoteFrame.dy * u,
        u,
        ground,
        "back",
      );
    } catch (err) {
      SWB.engine.reportIncident("render.drawFighterWithEffects.6", err);
    }
    pen.restore();
  }
  const place = strip && { x: h, y: body.y + (rig.oy || 0), u, ground: ground + 0.4 * u };
  if (strip) {
    merged.dbg = strip.dbg;
    if (ms0 >= STRIP.rip && strip.looks.top && !strip.state.cloth) {
      /* le haut est peint à part, une seule fois, pour être coupé en deux */
      const { a: sharp } = pen.getTransform();
      const scale = clamp(Math.abs(sharp) || 1, 1, 2);
      const cut = (ink, x, y) => {
        ink.scale(scale, scale);
        const at = {
          x: x / scale,
          y: y / scale - 0.55 * u,
          u: body.u,
          ground: y / scale - 0.55 * u + body.ground - body.y,
        };
        /* sa propre physique : sinon la cape et les cheveux sautent d'un endroit à l'autre */
        const still = Object.assign(Object.create(rig), { ox: 0, oy: 0, dbg: null, phys: newHairPhysics() });
        SWB.render.drawFighterRaw(ink, still, at, strip.looks.dressed, 0, l, emoteActive, { ...emoteFrame, cut: true });
      };
      strip.state.cloth = SWB.emotes.cutCloth(cut, u * scale);
    }
    SWB.emotes.drawStrip(pen, strip, place, look, "back");
  }
  if (phoneFrame) SWB.emotes.phoneHammer(pen, look, h, u, ground + 0.4 * u);
  if (emoteFrame.fx === "coeur") emoteFrame.marks = {};
  SWB.emotes.holdProp(emoteActive, emoteFrame, u);
  laughClock = emoteActive.id === "e-obs-rictus" ? ms0 : -1;
  if (!(emoteActive.id === "en-obs-royal" && ms0 >= ROYAL_SHATTER_END && ms0 < ROYAL_BUILD_END)) {
    SWB.render.drawFighterRaw(
      pen,
      merged,
      body,
      emoteActive.id === "en-obs-royal" && ms0 < ROYAL_SHATTER_END
        ? SWB.emotes.royalFake(emoteActive, look)
        : strip
          ? strip.look
          : look,
      a,
      l,
      emoteActive,
      emoteFrame,
    );
  }
  laughClock = -1;
  if (strip) SWB.emotes.drawStrip(pen, strip, place, look, "front");
  if (emoteFrame.fx === "reapIn") {
    pen.restore();
  }
  pen.restore();
  if (emoteActive.id === "en-sentence")
    try {
      SWB.chests.drawSentenceFx(pen, emoteActive, ms0, emoteFrame, body, rig, u, l, c);
    } catch (err) {
      SWB.engine.reportIncident("render.drawFighterWithEffects.7", err);
    }
  const b = body.x + (rig.ox || 0) + emoteFrame.bx * u * c;
  const y = body.y + (rig.oy || 0) + emoteFrame.dy * u;
  emoteFrame.fl = c;
  emoteFrame.front = l;
  emoteFrame.acol = auraColorOf(look);
  emoteFrame.ms0 = ms0;
  emoteFrame.__vsMain = rig === game.player && game.game === "vs" && !!game.vs && !!game.vs.over;
  if (emoteFrame.fx === "show" || emoteFrame.fx === "sweep") {
    emoteFrame.ms0 = ms0;
    try {
      SWB.emotes.drawShowFx(pen, emoteFrame, h, ground, u, c, "front", b, y);
    } catch (err) {
      SWB.engine.reportIncident("render.drawFighterWithEffects.8", err);
    }
  } else if (emoteFrame.fx === "stroller") {
    emoteFrame.ms0 = ms0;
    try {
      SWB.emotes.drawStrollerFx(pen, emoteFrame, h, ground, u, c, "front", look, a, l);
    } catch (err) {
      SWB.engine.reportIncident("render.drawFighterWithEffects.9", err);
    }
  } else if (emoteFrame.fx === "lit")
    try {
      pen.save();
      SWB.ui.drawLitFx(pen, emoteFrame, h, ground, u, c, "front");
      pen.restore();
    } catch (err) {
      SWB.engine.reportIncident("render.drawFighterWithEffects.10", err);
    }
  else if (emoteFrame.fx === "coeur")
    try {
      SWB.emotes.drawHeartFx(pen, emoteFrame, look, u, emoteFrame.bx * u * c, emoteFrame.dy * u, ground);
    } catch (err) {
      SWB.engine.reportIncident("render.drawFighterWithEffects.11", err);
    }
  else {
    if (emoteFrame.fx === "blabla") {
      SWB.emotes.drawBlabla(pen, emoteFrame.ms, b, y, u);
    } else if (emoteFrame.fx === "tomato") {
      SWB.emotes.drawTomatoFx(pen, emoteFrame, b, y, u, emoteActive.held);
    } else {
      if (emoteFrame.fx && !strip) {
        SWB.emotes.drawEmoteFx(
          pen,
          emoteFrame,
          emoteFrame.rot < -1 ? b - u * 2.6 * c : b,
          emoteFrame.rot < -1 ? ground - u * 0.6 : y,
          u,
          ground,
        );
      }
    }
  }
  if (!(emoteActive.id === "e-sieste" && emoteFrame.rot < -1)) {
    SWB.emotes.drawEmoteText(pen, emoteActive.id, b, y - u * 1.25, u, ms0 % 1600, emoteFrame.say);
  }
};

SWB.render.guardPose = function (guard, t, s, n, point, l, r, d) {
  const f = t;
  const u = (p, c) => ({ x: point.x + f * (l + p) * r, y: point.y + c * r });
  switch (guard) {
    case "gd-relachee": {
      const p = Math.sin(d / 420 + f * 1.3);
      return {
        gl: { x: s + f * (0.78 + 0.06 * p) * r, y: point.y + (f > 0 ? 1.15 : 1.3) * r + p * 0.08 * r },
        el: u(0.32, 0.78),
      };
    }
    case "gd-peekaboo":
      return { gl: { x: s + f * 0.36 * r, y: n + 0.02 * r }, el: u(0.12, 0.62) };
    case "gd-philly":
      return f > 0
        ? { gl: { x: s + 0.5 * r, y: n + 0.38 * r }, el: u(0.38, 0.8) }
        : { gl: { x: point.x + 0.05 * r, y: point.y + 1.05 * r }, el: u(0.3, 0.72) };
    case "gd-longue":
      return f < 0
        ? { gl: { x: s - 1.25 * r, y: n + 0.3 * r }, el: u(0.62, 0.38) }
        : { gl: { x: s + 0.55 * r, y: n + 0.15 * r }, el: u(0.35, 0.72) };
    case "gd-muay":
      return { gl: { x: s + f * 0.82 * r, y: n - 0.28 * r }, el: u(0.55, 0.42) };
    case "gd-gaucher":
      return f > 0
        ? { gl: { x: s + 1.05 * r, y: n + 0.85 * r }, el: u(0.55, 0.62) }
        : { gl: { x: s - 0.48 * r, y: n + 0.08 * r }, el: u(0.3, 0.68) };
    case "gd-ui":
      return { gl: { x: point.x + f * Math.max(0.1, l - 0.04) * r, y: point.y + 1.42 * r }, el: u(-0.02, 0.74) };
    case "gd-obs-croise": {
      const p = Math.sin(d / 900) * 0.025 * r;
      return f > 0
        ? { gl: { x: point.x - (l - 0.02) * r, y: point.y + 0.62 * r + p }, el: u(0.12, 0.84) }
        : { gl: { x: point.x + (l - 0.16) * r, y: point.y + 0.78 * r + p }, el: u(0.16, 0.94) };
    }
    case "gd-obs-agitation": {
      const p = Math.sin(d / 140 + f) * 0.04 * r;
      return { gl: { x: s + f * 0.3 * r, y: n + 0.5 * r + p }, el: u(0.18, 0.66) };
    }
    case "gd-obs-dos": {
      const p = Math.max(0, Math.sin(d / 140)) * Math.max(0, Math.sin(d / 1700)) * 0.09 * r;
      return { gl: { x: point.x + f * (l + 0.3) * r, y: point.y + 1.32 * r - p }, el: u(0.22, 0.72 - p / r) };
    }
    case "gd-boxeur": {
      const p = d / 260 + (f > 0 ? 0 : Math.PI);
      return {
        gl: { x: point.x + f * 0.55 * r + Math.cos(p) * 0.14 * r, y: point.y + 0.95 * r + Math.sin(p) * 0.12 * r },
        el: u(0.3, 0.75),
      };
    }
  }
  return null;
};

SWB.render.drawFighterRaw = function (pen, rig, body, look, a, l, r, d) {
  const f = body.u * rig.sc;
  const u = look.guard === "gd-ui" && !r;
  const p = u && look.gdv === "pivot";
  const c = mirrorPass;
  const h = c ? 1 : p ? Math.min(1, Math.abs(rig.ox) / (1.6 * f)) : 0;
  const g = c || Math.sign(rig.ox || 1);
  const b = body.x + rig.ox * (p ? 0.8 : u ? 0.04 : 0.3);
  const y = l ? -1 : 1;
  const v = d && d.hs ? d.hs * f * y : 0;
  const A = (reducedMotion ? 0.16 : 1) * rig.hit * rig.hit * (2 - rig.hit);
  let S = body.x + rig.ox * (p ? 0.82 : u ? 0.5 : 1) + rig.hitDir * A * 0.47 * f + (d ? (d.hdx || 0) * f * y : 0);
  let P =
    body.y +
    rig.oy -
    A * (rig.hitKind39 === "upper" ? 0.35 : rig.hitKind39 === "jab" ? 0.13 : 0.22) * f +
    (d ? (d.hdy || 0) * f : 0);
  const x = 0.5 * f;
  const point = { x: lerp(b, S, p ? 0.85 : u ? 0.3 : 0.85), y: P + 0.55 * f };
  const point2 = {
    x: b + rig.ox * (p || u ? 0 : 0.25) + v,
    y: Math.max(point.y + 0.9 * f, body.y + 0.55 * body.u + 1.4 * f * (1 - 0.2 * rig.sq) + rig.oy * 0.35),
  };
  if (!r && !c && !reducedMotion && !u && (rig === game.player || rig.frontDodge)) {
    const ratio = clamp(Math.abs(rig.ox) / f, 0, 1);
    point2.y += ratio * 0.084 * f;
    point2.x += rig.ox * 0.055;
    point.y += ratio * 0.046 * f;
  }
  const transfer =
    !r && !c && !reducedMotion && game.game === "vs" && game.vs?.started && !game.vs.over && game.mode === "play"
      ? rig === game.player
        ? SWB.render.transfer(false)
        : rig.transfer
      : null;
  if (transfer) {
    const Y = transfer;
    S += Y.x * f;
    P += Y.y * f;
    point.x += Y.x * 0.91 * f;
    point.y += Y.y * f;
    point2.x += Y.hip * f;
    point2.y += Y.bend * f;
  } else if (!r && !c && !reducedMotion && !rig.fake31 && rig.punchK > 0 && rig.punchType) {
    const ratio = clamp(rig.punchK, 0, 1);
    const punchSide = rig.punchSide || 1;
    const ne = Math.sin(ratio * Math.PI);
    const oe = rig.punchType === "upper";
    const ce = rig.punchType === "jab";
    const Pe = rig.punchReturn ? 0 : ne;
    const we = f * (oe ? 0.19 * Pe - 0.09 * ratio : ce ? -0.04 * ratio : 0.07 * Pe);
    const Fe =
      (rig.hamA?.type === "hookR" && rig.hamA.v === 1 ? 1.45 : 1) *
      f *
      punchSide *
      (ce ? -0.065 * ratio : oe ? 0.08 * Pe - 0.105 * ratio : 0.135 * Pe - 0.19 * ratio);
    S += Fe;
    P += we;
    point.x += Fe * 0.88;
    point.y += we;
    point2.x += Fe * 0.51;
    point2.y += we * 0.74;
  }
  const I = body.ground + 0.4 * f;
  SWB.render.hairPhys(rig.phys, S, P, f, a);
  const phys = rig.phys;
  const D = phys.ox * f;
  let O = phys.t;
  /* en combat : planches toutes prêtes (planches.js), sauf pendant une emote, une chute ou un reflet */
  const plates = c || r || d || rig.trip || rig.dbg ? null : SWB.render.plateSet(rig, look);
  const $ = look.body === "b-athlete" || !!(OUTFITS[look.outfit] && OUTFITS[look.outfit].ath);
  const G = look.body === "b-muscle" || $;
  /* muscles contractés : tout s'élargit un peu */
  const flex = 1 + 0.19 * (d?.flex || 0);
  const F = (look.body === "b-fin" ? 0.7 : $ ? 1.18 : look.body === "b-muscle" ? 1.3 : 1) * flex;
  const V =
    (look.body === "b-fin" ? 0.52 : $ ? 0.62 : look.body === "b-muscle" ? 0.74 : 0.62) *
    flex *
    (1 - 0.82 * h) *
    (transfer?.width ?? 1);
  pen.lineCap = "round";
  pen.lineJoin = "round";
  if (look.trail) {
    rig.trail = rig.trail || [];
    rig.trail.push({ x: S, y: P });
    if (rig.trail.length > 9) {
      rig.trail.shift();
    }
    SWB.render.drawTrail(pen, rig, look.trail, x, O);
  }
  const bodyScale = BODY_SCALES[look.size] || 1;
  const lerp2 = lerp(S, point2.x, 0.4);
  const X = P - x * (2.6 + (bodyScale > 1 ? 1.6 : 0));
  const H = Math.min(I, body.ground - 2);
  const ae = f * 1.55 * (bodyScale > 1 ? 1.08 : 1);
  SWB.render.glassTick(rig, O, look);
  SWB.render.streetTick(rig, O, look);
  const hoodie = SWB.render.hoodie(look, d);
  soulGlow = rig === game.player && game.mode !== "menu" ? (game.souls || 0) / 12 : rig.__souls || 0;
  if (look.aura && SWB.render.auraIntensity() && save.settings.dfx !== "off") {
    pen.save();
    try {
      pen.globalAlpha *= SWB.render.auraIntensity() / 100;
      if (plainAuras()) {
        SWB.render.plainAura(pen, look, lerp2, P, H, f, O);
      } else {
        SWB.render.fieldOutfit(pen, look, lerp2, P, H, f, reducedMotion ? 0 : O, rig);
        SWB.wardrobe.highAuraCosmetic(pen, look, lerp2, P, f, O);
      }
    } finally {
      pen.restore();
    }
    SWB.render.drawAuraFx(pen, look.aura, lerp2, X, H, ae, O, true);
  }
  if (look.extra === "ailes-ange") {
    SWB.render.drawWings(pen, "ange", point, f, O, point2);
  }
  if (look.extra === "ailes-demon") {
    SWB.render.drawWings(pen, "demon", point, f, O, point2);
  }
  const ee =
    look.extra === "faux" &&
    !(r && d && (d.pR === "scythe" || d.pL === "scythe")) &&
    !(rig === game.player && game.scythe && game.game === "urban");
  if (ee && (l || c))
    try {
      SWB.render.drawBackScythe(pen, rig, point, point2, f, O, a, l, c);
    } catch (err) {
      SWB.engine.reportIncident("render.drawFighterRaw.1", err);
    }
  if (OUTFITS[look.outfit] && OUTFITS[look.outfit].miniwings) {
    SWB.render.drawWings(pen, "demon", point, f * 0.5, O, point2);
  }
  const color = look.hrain ? rainbow(plates ? PLATE_TIME : O) : look.hcolor;
  const hglow = look.hglow || look.hrain;
  hairBackPass = l;
  let Te = null;
  const Ee = () => {
    hairRage = SWB.render.rageFor(rig === game.player || Object.getPrototypeOf(rig) === game.player);
    if (hglow) {
      pen.save();
      pen.shadowColor = color;
      pen.shadowBlur = x * (1.2 + 0.3 * Math.sin(O / 120));
    }
    Te = SWB.render.drawHair(pen, hoodie.up > 0.5 ? "rase" : look.hair, color, S, P, x, phys, f, look.solar39);
    if (hglow) {
      pen.restore();
    }
  };
  const bodyCol = look.bodyCol || ($ ? look.skinHead || DEFAULT_SKIN : COLORS.ink);
  const Ue = bodyCol !== COLORS.ink;
  /* torse nu d'une emote : les jambes gardent leur couleur */
  let limbCol = look.legCol || bodyCol;
  const $e = (lineWidth, ..._) => {
    if (limbCol !== COLORS.ink) {
      pen.strokeStyle = COLORS.ink;
      pen.lineWidth = lineWidth + Math.max(2, f * 0.07);
      SWB.engine.line(pen, ..._);
    }
    pen.strokeStyle = limbCol;
    pen.lineWidth = lineWidth;
    SWB.engine.line(pen, ..._);
    pen.strokeStyle = COLORS.ink;
  };
  const tt = look.solar39 === "obs" || look.solar39 === "hemo";
  const ht =
    tt && look.extra === "cape-sol"
      ? {
          ...CAPES[look.extra],
          solar39: look.solar39,
          col: look.solar39 === "obs" ? "#38156b" : "#720b20",
          trim: look.solar39 === "obs" ? "#deacff" : "#ff3e32",
        }
      : CAPES[look.extra];
  if (ht && (l || c)) {
    SWB.render.drawCape(
      pen,
      ht,
      rig.phys || rig,
      c ? { x: point.x - c * 0.3 * f, y: point.y } : point,
      c ? { x: point2.x - c * 0.42 * f, y: point2.y } : point2,
      f,
      c ? 0.38 : 1 - 0.55 * h,
      O,
      !!look.aura,
      l || c,
    );
  }
  const headPose = { x: S, y: P, unit: x };
  const headMood = plates ? [l, rig.hit > 0.32 ? 2 : rig.hit > 0.04 ? 1 : 0, rig.out482, rig.mood482].join() : "";
  let onInk = false; /* vrai pendant qu'une planche se peint */
  const onPlate = (paint) => (ink) => {
    const live = [pen, O];
    [pen, O, onInk] = [ink, PLATE_TIME, true];
    try {
      return paint();
    } finally {
      [pen, O] = live;
      onInk = false;
    }
  };
  if (l) {
    const nape = plates && SWB.render.plate(pen, plates, "nape", PLATE_BOXES.head, headPose, headMood, onPlate(Ee));
    if (nape) SWB.render.putPlate(pen, nape, headPose);
    else Ee();
  }
  pen.strokeStyle = COLORS.ink;
  pen.lineWidth = f * 0.2 * F;
  const na = 0.4 + 0.45 * rig.sq;
  const Le = {};
  for (const side of [-1, 1]) {
    const _ = d ? (side > 0 ? d.LR : d.LL) : null;
    const ne = l ? -side : side;
    Le[side] = _
      ? {
          kx: point2.x - v * 0.5 + side * _.k[0] * f,
          ky: lerp(point2.y, I, _.k[1]),
          fx: point2.x - v + side * _.f[0] * f,
          fy: lerp(point2.y, I, _.f[1]),
        }
      : look.guard === "gd-obs-croise" && !r && !rig.stun
        ? /* debout, bien droit : chaque genou reste sur la ligne entre la hanche et le pied */
          {
            kx: (point2.x + b) / 2 + side * (0.25 + 0.4 * rig.sq) * f,
            ky: lerp(point2.y, I, 0.5),
            fx: b + side * 0.38 * f,
            fy: I,
          }
        : { kx: point2.x + side * na * f, ky: lerp(point2.y, I, 0.5), fx: b + side * 0.55 * f, fy: I };
    if ((p || c) && !_ && h > 0.02) {
      const oe = g;
      const ce = h;
      const limb = Le[side];
      const limb2 =
        side === oe
          ? { kx: point2.x + oe * 0.24 * f, ky: lerp(point2.y, I, 0.5), fx: b + oe * 0.36 * f, fy: I }
          : { kx: point2.x - oe * 0.14 * f, ky: lerp(point2.y, I, 0.53), fx: b - oe * 0.5 * f, fy: I - 0.05 * f };
      Le[side] = {
        kx: lerp(limb.kx, limb2.kx, ce),
        ky: lerp(limb.ky, limb2.ky, ce),
        fx: lerp(limb.fx, limb2.fx, ce),
        fy: lerp(limb.fy, limb2.fy, ce),
      };
    }
    if (rig.trip && !_) {
      const oe = rig.trip.step * (side === rig.trip.side ? 1 : 0.35);
      Le[side].fy -= oe * f * 0.16;
      Le[side].fx += rig.trip.side * oe * f * 0.36;
      Le[side].kx += rig.trip.side * oe * f * 0.19;
    }
    if (transfer && !_) {
      Le[side].kx += f * side * Math.max(0, transfer.bend) * 0.9;
    }
  }
  if (!rig.__echo && !rig.fake31 && !rig.out482 && d?.face452 !== "out" && d?.fx !== "lit" && f > 9) {
    SWB.render.groundFace(pen, Le, point2, point, S, P, x, f, I);
  }
  if (rig.dbg) {
    rig.dbg.m = pen.getTransform();
    rig.dbg.u = f;
    rig.dbg.HS = v;
    rig.dbg.feetY = I;
    rig.dbg.head = { x: S, y: P };
    rig.dbg.neck = { ...point };
    rig.dbg.hip = { ...point2 };
    rig.dbg.legs = { "-1": { ...Le[-1] }, 1: { ...Le[1] } };
  }
  const outfit = OUTFITS[look.outfit];
  if ((outfit?.tail || look.outfit === "o-dino") && (l || c)) {
    SWB.render.animalTail(pen, outfit, look, point2, f, O, D, true);
  }
  /* les jambes de Mecca-2099 sont dessinées avec sa carrosserie */
  if (!look.mec) {
    $e(f * 0.2 * F, point2.x, point2.y, Le[-1].kx, Le[-1].ky, Le[-1].fx, Le[-1].fy);
    $e(f * 0.2 * F, point2.x, point2.y, Le[1].kx, Le[1].ky, Le[1].fx, Le[1].fy);
  }
  limbCol = bodyCol;
  const J =
    tt && look.outfit === "o-solstice"
      ? { ...OUTFITS[look.outfit], sleeveCol: look.solar39 === "obs" ? "#6924b2" : "#ab0016" }
      : OUTFITS[look.outfit];
  const Se = J?.sol || J?.rue || look.mec ? null : J && J.pants ? J : look.jog ? look.jog : null;
  if (!J?.top && !Se && !G) {
    pen.save();
    pen.lineCap = "round";
    for (const side of [-1, 1]) {
      const { kx: _, ky: ne, fx: oe, fy: ce } = Le[side];
      pen.strokeStyle = "#c5d5ff24";
      pen.lineWidth = 0.033 * f * F;
      SWB.engine.line(pen, _ - 0.036 * f * F, ne, lerp(_, oe, 0.78) - 0.036 * f * F, lerp(ne, ce, 0.78));
      pen.strokeStyle = bodyCol;
      pen.lineWidth = 0.145 * f * F;
      SWB.engine.line(pen, oe, ce, oe + side * 0.074 * f, ce + 0.006 * f);
    }
    pen.restore();
  }
  const qe = (color, lineWidth) => {
    for (const side of [-1, 1]) {
      pen.strokeStyle = color;
      pen.lineWidth = lineWidth;
      SWB.engine.line(pen, point2.x + side * 0.12 * f, point2.y, Le[side].kx, Le[side].ky, Le[side].fx, Le[side].fy);
    }
  };
  if (Se && Se.pants) {
    const Y = Se.baggy ? 1.8 : Se.slim ? 0.84 : 1;
    if (Se.jogAsym) {
      const _ = l ? -1 : 1;
      for (const side of [-1, 1]) {
        const limb = Le[side];
        const ce = point2.x + side * 0.12 * f;
        const point = { x: lerp(limb.kx, limb.fx, 0.08), y: lerp(limb.ky, limb.fy, 0.08) };
        if (side === _) {
          pen.strokeStyle = COLORS.ink;
          pen.lineWidth = f * 0.44 * F;
          SWB.engine.line(pen, ce, point2.y, point.x, point.y);
          pen.strokeStyle = Se.pants;
          pen.lineWidth = f * 0.34 * F;
          SWB.engine.line(pen, ce, point2.y, point.x, point.y);
          pen.fillStyle = "#2a2d36";
          pen.strokeStyle = COLORS.ink;
          pen.lineWidth = Math.max(1, f * 0.04);
          pen.beginPath();
          pen.ellipse(
            point.x,
            point.y,
            f * 0.26 * F,
            f * 0.11,
            Math.atan2(limb.fy - limb.ky, limb.fx - limb.kx) + Math.PI / 2,
            0,
            Math.PI * 2,
          );
          pen.fill();
          pen.stroke();
        } else {
          pen.strokeStyle = COLORS.ink;
          pen.lineWidth = f * 0.5 * F;
          SWB.engine.line(pen, ce, point2.y, limb.kx, limb.ky, limb.fx, limb.fy - 0.06 * f);
          pen.strokeStyle = Se.pants;
          pen.lineWidth = f * 0.4 * F;
          SWB.engine.line(pen, ce, point2.y, limb.kx, limb.ky, limb.fx, limb.fy - 0.06 * f);
          pen.strokeStyle = "#2c2f38";
          pen.lineWidth = Math.max(1, f * 0.035);
          for (const we of [0.55, 0.72, 0.86]) {
            const lerp2 = lerp(limb.kx, limb.fx, we);
            const lerp3 = lerp(limb.ky, limb.fy, we);
            pen.beginPath();
            pen.moveTo(lerp2 - f * 0.17, lerp3 - f * 0.03);
            pen.quadraticCurveTo(lerp2, lerp3 + f * 0.05, lerp2 + f * 0.17, lerp3 - f * 0.03);
            pen.stroke();
          }
          pen.fillStyle = Se.pants;
          pen.strokeStyle = COLORS.ink;
          pen.lineWidth = Math.max(1, f * 0.04);
          pen.beginPath();
          pen.ellipse(limb.fx, limb.fy - 0.07 * f, f * 0.25 * F, f * 0.1, 0, 0, Math.PI * 2);
          pen.fill();
          pen.stroke();
        }
      }
      if (Se.stripe) {
        pen.strokeStyle = Se.stripe;
        pen.lineWidth = f * 0.05;
        const ne = -_;
        const limb = Le[ne];
        SWB.engine.line(
          pen,
          point2.x + ne * 0.24 * f,
          point2.y + 0.1 * f,
          limb.kx + ne * 0.13 * f,
          limb.ky,
          limb.fx + ne * 0.12 * f,
          limb.fy - 0.1 * f,
        );
      }
      pen.strokeStyle = COLORS.ink;
    } else {
      qe(COLORS.ink, f * 0.42 * F * Y);
      qe(Se.pants, f * 0.32 * F * Y);
      if (Se.gloss) {
        const _ = 0.45 + 0.35 * Math.sin(O / 500);
        for (const side of [-1, 1]) {
          const limb = Le[side];
          pen.strokeStyle = `rgba(215,180,255,${_})`;
          pen.lineWidth = Math.max(1, f * 0.07);
          SWB.engine.line(
            pen,
            point2.x + side * 0.05 * f,
            point2.y + 0.12 * f,
            limb.kx - side * 0.06 * f,
            limb.ky,
            limb.fx - side * 0.05 * f,
            limb.fy - 0.15 * f,
          );
        }
        pen.strokeStyle = COLORS.ink;
      }
    }
    if (Se.camo) {
      const random = SWB.combat.mulberry32(91);
      for (const side of [-1, 1]) {
        const limb = Le[side];
        for (let i = 0; i < 6; i++) {
          const Pe = 0.1 + i * 0.15;
          const point =
            i < 3
              ? { x: lerp(point2.x + side * 0.12 * f, limb.kx, Pe * 2), y: lerp(point2.y, limb.ky, Pe * 2) }
              : { x: lerp(limb.kx, limb.fx, (Pe - 0.45) * 1.8), y: lerp(limb.ky, limb.fy, (Pe - 0.45) * 1.8) };
          pen.fillStyle = Se.camo[(i + (side > 0 ? 1 : 0)) % Se.camo.length];
          pen.beginPath();
          pen.ellipse(point.x + (random() - 0.5) * f * 0.12, point.y, f * 0.1, f * 0.07, random() * 3, 0, Math.PI * 2);
          pen.fill();
        }
      }
    }
    if (Se.baggy) {
      pen.strokeStyle = SWB.engine.shade(Se.pants, 0.7);
      pen.lineWidth = Math.max(1, f * 0.04);
      for (const side of [-1, 1]) {
        const limb = Le[side];
        for (const oe of [0.35, 0.62]) {
          const lerp2 = lerp(limb.kx, limb.fx, oe);
          const lerp3 = lerp(limb.ky, limb.fy, oe);
          SWB.engine.line(pen, lerp2 - f * 0.2, lerp3 - f * 0.05, lerp2 + f * 0.2, lerp3 + f * 0.05);
        }
        pen.fillStyle = SWB.engine.shade(Se.pants, 0.82);
        pen.strokeStyle = COLORS.ink;
        pen.lineWidth = Math.max(1, f * 0.04);
        pen.beginPath();
        pen.ellipse(limb.fx, limb.fy - f * 0.08, f * 0.34, f * 0.12, 0, 0, Math.PI * 2);
        pen.fill();
        pen.stroke();
      }
    }
    if (Se.stripe && !Se.jogAsym)
      for (const side of [-1, 1]) {
        pen.strokeStyle = Se.stripe;
        pen.lineWidth = f * 0.06;
        SWB.engine.line(
          pen,
          point2.x + side * 0.2 * f,
          point2.y + 0.1 * f,
          Le[side].kx + side * 0.1 * f,
          Le[side].ky,
          Le[side].fx + side * 0.1 * f,
          Le[side].fy - 0.04 * f,
        );
      }
    pen.strokeStyle = COLORS.ink;
  }
  if (J?.rue) SWB.render.wornStreetLegs(pen, J.rue, Le, point2, f, l || !!c, !!PREMIUM_SHOES[look.shoes]);
  if (J && J.socks) {
    for (const side of [-1, 1]) {
      const point = { x: Le[side].kx, y: Le[side].ky };
      const point2 = { x: Le[side].fx, y: Le[side].fy };
      const point3 = { x: lerp(point.x, point2.x, 0.3), y: lerp(point.y, point2.y, 0.3) };
      pen.strokeStyle = COLORS.ink;
      pen.lineWidth = f * 0.36 * F;
      SWB.engine.line(pen, point3.x, point3.y, point2.x, point2.y);
      pen.strokeStyle = J.socks;
      pen.lineWidth = f * 0.26 * F;
      SWB.engine.line(pen, point3.x, point3.y, point2.x, point2.y);
      pen.strokeStyle = "#ffffff";
      pen.lineWidth = f * 0.05;
      SWB.engine.line(
        pen,
        lerp(point3.x, point2.x, 0.12) - f * 0.12,
        lerp(point3.y, point2.y, 0.12),
        lerp(point3.x, point2.x, 0.12) + f * 0.12,
        lerp(point3.y, point2.y, 0.12),
      );
    }
    pen.strokeStyle = COLORS.ink;
  }
  if (J?.sol && !PREMIUM_SHOES[look.shoes]) {
    SWB.render.solarCosmetic(look.solar39).boots37(pen, Le, f, F, l);
  }
  try {
    if (plates && PREMIUM_SHOES[look.shoes]) {
      for (const side of [-1, 1]) {
        const { kx, ky, fx, fy } = Le[side];
        /* la tige suit la jambe, la semelle reste à plat */
        const lean = (fx - kx) / Math.max(fy - ky, 0.2 * f);
        const shoePose = { x: fx, y: fy, unit: f, hip: { x: lean * f, y: f }, wide: f };
        const paint = (ink) => SWB.emotes.drawShoes(ink, look, { [side]: Le[side] }, f, F, l);
        const shoe = SWB.render.plate(pen, plates, "shoe" + side, PLATE_BOXES.shoe, shoePose, "", paint);
        if (shoe) SWB.render.putPlate(pen, shoe, shoePose);
        else paint(pen);
      }
    } else {
      SWB.emotes.drawShoes(pen, look, Le, f, F, l);
    }
  } catch (err) {
    SWB.engine.reportIncident("render.drawFighterRaw.2", err);
  }
  if (J && J.bones) {
    pen.strokeStyle = J.bones;
    pen.lineWidth = f * 0.08;
    for (const side of [-1, 1])
      SWB.engine.line(
        pen,
        point2.x + side * 0.12 * f,
        point2.y + 0.1 * f,
        Le[side].kx,
        Le[side].ky,
        Le[side].fx,
        Le[side].fy - 0.1 * f,
      );
    pen.fillStyle = J.bones;
    for (const side of [-1, 1]) {
      pen.beginPath();
      pen.arc(Le[side].kx, Le[side].ky, f * 0.09, 0, Math.PI * 2);
      pen.fill();
    }
    pen.strokeStyle = COLORS.ink;
  }
  const pen2 = new Path2D();
  const list = [];
  {
    const Y = point2.y - 0.16 * f;
    const _ = 0.44 * f * (1 - 0.45 * h);
    list.push([point2.x - _, Y], [point2.x + _, Y]);
    const ne = (Pe) => {
      const point = { x: point2.x + Pe * 0.17 * f * (1 - 0.6 * h), y: point2.y };
      const point3 = { x: Le[Pe].kx, y: Le[Pe].ky };
      const Gt = point3.x - point.x;
      const W = point3.y - point.y;
      const distance = Math.hypot(Gt, W) || 1;
      const point4 = { x: point.x + Gt * 0.6, y: point.y + W * 0.6 };
      let ue = W / distance;
      let de = -Gt / distance;
      if (ue * Pe < 0) {
        ue = -ue;
        de = -de;
      }
      const De = 0.3 * f;
      const Ne = 0.27 * f;
      return {
        ot: [point2.x + Pe * _, point2.y + 0.04 * f],
        ob: [point4.x + ue * Ne, point4.y + de * Ne],
        ib: [point4.x - ue * Ne * 0.85, point4.y - de * Ne * 0.85],
      };
    };
    const oe = ne(1);
    const ce = ne(-1);
    list.push(oe.ot, oe.ob, oe.ib, [point2.x, point2.y + 0.16 * f], ce.ib, ce.ob, ce.ot);
    pen2.moveTo(...list[0]);
    for (let i = 1; i < list.length; i++) pen2.lineTo(...list[i]);
    pen2.closePath();
  }
  const it = Math.min(...list.map((Y) => Y[0]));
  const pt = Math.min(...list.map((Y) => Y[1]));
  const Mt = Math.max(...list.map((Y) => Y[0])) - it;
  const At = Math.max(...list.map((Y) => Y[1])) - pt;
  const li = (!J?.sol && look.spat === "couche") || !!(J && J.diaper);
  const skirt = !!rig.rival || li || (!J?.sol && !!look.jog) || (J && (J.pants || J.dress || J.skirt || J.rue));
  if (li && !(J && (J.pants || J.dress)))
    try {
      SWB.emotes.drawDiaper(pen, point2, f, l, h, O);
    } catch (err) {
      SWB.engine.reportIncident("render.drawFighterRaw.3", err);
    }
  if (skirt && Se && Se.pants) {
    if (!["verre", "eclipse", "carte", "mecca"].includes(J?.fx)) {
      pen.fillStyle = Se.pants;
      pen.fill(pen2);
    }
  } else {
    if (!skirt) {
      pen.fillStyle = J && J.shortcol ? J.shortcol : look.spat === "galaxie" ? "#2b1650" : look.shorts;
      pen.fill(pen2);
    }
  }
  if (!skirt && !c) {
    pen.save();
    pen.clip(pen2);
    const Y = point2.y - 0.16 * f;
    if (l) {
      pen.strokeStyle = "rgba(255,255,255,0.9)";
      pen.lineWidth = Math.max(1, f * 0.035);
      pen.beginPath();
      pen.ellipse(point2.x - 0.07 * f, Y + 0.09 * f, 0.07 * f, 0.04 * f, 0.3, 0, Math.PI * 2);
      pen.ellipse(point2.x + 0.07 * f, Y + 0.09 * f, 0.07 * f, 0.04 * f, -0.3, 0, Math.PI * 2);
      pen.stroke();
      SWB.engine.line(pen, point2.x - 0.02 * f, Y + 0.1 * f, point2.x - 0.06 * f, Y + 0.26 * f);
      SWB.engine.line(pen, point2.x + 0.02 * f, Y + 0.1 * f, point2.x + 0.07 * f, Y + 0.25 * f);
    } else {
      pen.strokeStyle = "rgba(0,0,0,0.38)";
      pen.lineWidth = Math.max(1, f * 0.035);
      SWB.engine.line(pen, point2.x, Y + 0.04 * f, point2.x, point2.y + 0.18 * f);
      pen.fillStyle = "#f4f1e8";
      pen.fillRect(point2.x - 0.06 * f, Y, 0.12 * f, 0.08 * f);
      pen.strokeStyle = "rgba(0,0,0,0.3)";
      pen.lineWidth = Math.max(1, f * 0.025);
      pen.strokeRect(point2.x + 0.12 * f, Y + 0.12 * f, 0.17 * f, 0.15 * f);
    }
    pen.strokeStyle = "rgba(0,0,0,0.25)";
    pen.lineWidth = Math.max(1, f * 0.03);
    SWB.engine.line(pen, point2.x - 0.5 * f, Y + (l ? 0.05 : 0.07) * f, point2.x + 0.5 * f, Y + (l ? 0.05 : 0.07) * f);
    pen.restore();
  }
  if (J && J.skirt) {
    const Y = D * 0.5 + Math.sin(O / 200) * 0.05 * f;
    const y = point2.y - 0.2 * f;
    const y2 = point2.y + 0.75 * f;
    const oe = 0.85 * f;
    const ce = 0.4 * f;
    const Pe = 7;
    pen.fillStyle = J.skirt;
    pen.strokeStyle = COLORS.ink;
    pen.lineWidth = f * 0.06;
    pen.beginPath();
    pen.moveTo(point2.x - ce, y);
    pen.lineTo(point2.x + ce, y);
    pen.lineTo(point2.x + oe + Y, y2);
    for (let i = 1; i <= Pe; i++) pen.lineTo(point2.x + oe - (i * oe * 2) / Pe + Y, y2 + (i % 2 ? 0.08 * f : 0));
    pen.closePath();
    pen.fill();
    pen.stroke();
    pen.strokeStyle = "rgba(0,0,0,0.28)";
    pen.lineWidth = f * 0.035;
    for (let i = 1; i < Pe; i++) {
      const Fe = i / Pe;
      SWB.engine.line(
        pen,
        lerp(point2.x - ce, point2.x + ce, Fe),
        y + 0.05 * f,
        lerp(point2.x - oe, point2.x + oe, Fe) + Y,
        y2,
      );
    }
    pen.strokeStyle = J.trim;
    pen.lineWidth = f * 0.07;
    SWB.engine.line(pen, point2.x - oe + Y + 0.05 * f, y2 - 0.07 * f, point2.x + oe + Y - 0.05 * f, y2 - 0.07 * f);
    pen.fillStyle = J.trim;
    pen.fillRect(point2.x - ce, y, ce * 2, 0.12 * f);
    pen.strokeStyle = COLORS.ink;
  }
  if (look.spat && !skirt && !(J && J.shortcol)) {
    const spat = look.spat;
    pen.save();
    pen.clip(pen2);
    if (spat === "gala58") {
      pen.fillStyle = "#24152f";
      pen.fillRect(it, pt, Mt, At * 0.19);
      for (const side of [-1, 1]) {
        pen.strokeStyle = "#24152f";
        pen.lineWidth = 0.14 * f;
        SWB.engine.line(pen, point2.x + side * 0.34 * f, pt, point2.x + side * 0.45 * f, pt + At);
        SWB.render.star(pen, point2.x + side * 0.25 * f, pt + At * 0.54, 0.106 * f, "#fff6ca", 0);
      }
    }
    if (spat === "coeurs" || spat === "etoiles") {
      pen.beginPath();
      pen.rect(it, pt, Mt, At);
      if (spat === "coeurs") {
        SWB.render.patternIn(
          pen,
          it + Mt / 2,
          pt + f * 0.02,
          it,
          it + Mt,
          pt + At,
          f * 0.27,
          f * 0.21,
          f * 0.075,
          (_, ne) => SWB.render.heart(pen, _, ne + f * 0.03, f * 0.13, "#e0245e"),
        );
      } else {
        SWB.render.patternIn(
          pen,
          it + Mt / 2,
          pt + f * 0.02,
          it,
          it + Mt,
          pt + At,
          f * 0.25,
          f * 0.2,
          f * 0.07,
          (_, ne) => SWB.render.star(pen, _, ne, f * 0.065, "#ffffff", 0),
        );
      }
    } else if (spat === "camo")
      for (const [_, ne, oe, color] of [
        [0.2, 0.3, 0.14, "#3b4726"],
        [0.65, 0.25, 0.12, "#8a8f55"],
        [0.45, 0.7, 0.15, "#2e3a1f"],
        [0.85, 0.75, 0.11, "#3b4726"],
        [0.1, 0.85, 0.1, "#8a8f55"],
      ]) {
        pen.fillStyle = color;
        pen.beginPath();
        pen.ellipse(it + _ * Mt, pt + ne * At, oe * f * 1.3, oe * f * 0.8, _ * 3, 0, Math.PI * 2);
        pen.fill();
      }
    else if (spat === "flammes")
      for (const [color, ne, oe] of [
        ["#ff7a1a", 0.25, 0.25],
        ["#ffd43b", 0.6, 0.15],
      ]) {
        pen.fillStyle = color;
        pen.beginPath();
        pen.moveTo(it, pt + At);
        for (let i = 0; i <= 5; i++) {
          pen.lineTo(it + Mt * (i / 5 - 0.1), pt + At * (ne + (i % 2) * oe));
          pen.lineTo(it + Mt * (i / 5), pt + At);
        }
        pen.closePath();
        pen.fill();
      }
    else if (spat === "zebre") {
      pen.fillStyle = "#1d1b22";
      for (let i = 0; i < 6; i++) {
        pen.beginPath();
        pen.moveTo(it + Mt * (i / 5 - 0.1), pt);
        pen.quadraticCurveTo(it + Mt * (i / 5 + 0.05), pt + At * 0.5, it + Mt * (i / 5 - 0.05), pt + At);
        pen.lineTo(it + Mt * (i / 5 + 0.03), pt + At);
        pen.quadraticCurveTo(it + Mt * (i / 5 + 0.12), pt + At * 0.5, it + Mt * (i / 5), pt);
        pen.closePath();
        pen.fill();
      }
    } else if (spat === "couche") {
      pen.strokeStyle = "rgba(120,150,190,0.45)";
      pen.lineWidth = Math.max(1, f * 0.025);
      pen.setLineDash([f * 0.05, f * 0.05]);
      for (const _ of [0.35, 0.65]) SWB.engine.line(pen, it, pt + At * _, it + Mt, pt + At * _ + f * 0.04);
      pen.setLineDash([]);
      pen.fillStyle = "#7fb8f0";
      for (const side of [-1, 1])
        pen.fillRect(point2.x + side * 0.36 * f - 0.07 * f, point2.y - 0.14 * f, 0.14 * f, 0.1 * f);
      if (l) {
        pen.fillStyle = "#ffd23f";
        pen.beginPath();
        pen.arc(point2.x, pt + At * 0.45, f * 0.05, 0, Math.PI * 2);
        pen.fill();
      }
    } else if (spat === "damier") {
      pen.fillStyle = "#1d1b22";
      const _ = 6;
      const ne = 3;
      for (let i = 0; i < _; i++)
        for (let j = 0; j < ne; j++) {
          if ((i + j) % 2) {
            pen.fillRect(it + (Mt * i) / _, pt + (At * j) / ne, Mt / _ + 0.5, At / ne + 0.5);
          }
        }
    } else if (spat === "arc") {
      const list = ["#ff4d4d", "#ff9f1a", "#ffd43b", "#4dff9a", "#4fc3ff", "#b46bff"];
      list.forEach((ne, index) => {
        pen.fillStyle = ne;
        pen.fillRect(it, pt + (At * index) / list.length, Mt, At / list.length + 0.5);
      });
    } else if (spat === "galaxie")
      for (let i = 0; i < 12; i++) {
        const random = SWB.combat.mulberry32(i * 29 + 5);
        pen.globalAlpha = 0.4 + 0.6 * Math.abs(Math.sin(O / 250 + i));
        pen.fillStyle = i % 3 ? "#ffffff" : "#d7b8ff";
        pen.beginPath();
        pen.arc(it + random() * Mt, pt + random() * At, Math.max(0.8, f * 0.025), 0, Math.PI * 2);
        pen.fill();
      }
    pen.restore();
    pen.strokeStyle = COLORS.ink;
  }
  if (!J && !skirt && !li) {
    pen.save();
    pen.clip(pen2);
    const gradient = pen.createLinearGradient(it, pt, it + Mt, pt);
    ["#00011766", "#ffffff26", "#ffffff00", "#05082442", "#ffffff17", "#00021455"].forEach((_, index) =>
      gradient.addColorStop(index / 5, _),
    );
    pen.fillStyle = gradient;
    pen.fill(pen2);
    pen.translate(it, pt);
    pen.scale(Mt, At);
    pen.lineWidth = 0.024;
    pen.strokeStyle = "#fffbdfac";
    for (const _ of [0, 1]) {
      pen.save();
      if (_) {
        pen.translate(1, 0);
        pen.scale(-1, 1);
      }
      pen.beginPath();
      pen.moveTo(0.155, 0.1);
      pen.lineTo(0.055, 0.91);
      pen.lineTo(0.386, 0.963);
      pen.stroke();
      pen.restore();
    }
    if (l || c) {
      pen.fillStyle = "#111833";
      pen.fillRect(0.402, 0.018, 0.196, 0.134);
      pen.fillStyle = "#ffe9b1";
      pen.fillRect(0.439, 0.055, 0.12, 0.038);
    }
    pen.restore();
  }
  if (J?.sol && !skirt) {
    SWB.render.solarCosmetic(look.solar39).shorts37(pen, pen2, it, pt, Mt, At);
  }
  if (
    !c &&
    !rig.rival &&
    !li &&
    Se?.pants &&
    (!J?.fx || J.fx === "rank") &&
    J?.hood !== "street" &&
    !(J && (J.dress || J.skirt || J.box))
  ) {
    if (l ? !J : !J?.belt) {
      SWB.render.trouserSide(pen, pen2, point2, f, l);
    }
  }
  if (
    !rig.rival &&
    !li &&
    !["verre", "eclipse", "carte", "mecca"].includes(J?.fx) &&
    !(J && (J.dress || J.skirt || J.rue))
  ) {
    pen.strokeStyle = COLORS.ink;
    pen.lineWidth = f * 0.05;
    pen.stroke(pen2);
    pen.strokeStyle = "rgba(0,0,0,0.25)";
    pen.lineWidth = f * 0.03;
    SWB.engine.line(
      pen,
      point2.x - 0.42 * f * (1 - 0.45 * h),
      point2.y - 0.06 * f,
      point2.x + 0.42 * f * (1 - 0.45 * h),
      point2.y - 0.06 * f,
    );
    pen.strokeStyle = COLORS.ink;
  }
  let A0 = null;
  let pen3 = null;
  /* le buste et sa tenue */
  /* ce que le décor d'une tenue doit savoir du corps ; sur une planche, il se peint sans les jambes */
  const outfitFrame = (own) => ({
    neck: point,
    hip: point2,
    cbx: point2.x,
    bot: point2.y + 0.04 * f,
    hw: 0.34 * f * (1 - 0.5 * h),
    sw2: (V + 0.06) * f,
    u: f,
    t: O,
    front: l,
    SV: c,
    YAW: h,
    LEGP: onInk ? null : Le,
    st: rig,
    lk: look,
    ...own,
  });
  const paintTrunk = () => {
    if (J?.rue && !J.topless) {
      torsoPath = pen3 = SWB.render.wornStreetTop(pen, look, point, point2, f, l || !!c, 1 - 0.5 * h, bodyCol);
      return { skin: null, top: pen3 };
    }
    if ($) {
      A0 = SWB.combat.drawAthlete(pen, point, point2, f * flex, h, l, bodyCol);
      pen.strokeStyle = COLORS.ink;
    } else if (G) {
      pen.fillStyle = bodyCol;
      pen.strokeStyle = COLORS.ink;
      pen.lineWidth = Ue ? Math.max(2, f * 0.05) : 0.01;
      pen.beginPath();
      const Y = 1 - 0.82 * h;
      const _ = 1 - 0.6 * h;
      const ne = 1 - 0.4 * h;
      pen.moveTo(point.x - 0.66 * Y * f, point.y + 0.02 * f);
      pen.lineTo(point.x + 0.66 * Y * f, point.y + 0.02 * f);
      pen.quadraticCurveTo(
        lerp(point.x, point2.x, 0.5) + 0.5 * _ * f,
        lerp(point.y, point2.y, 0.45),
        point2.x + 0.26 * ne * f,
        point2.y - 0.1 * f,
      );
      pen.lineTo(point2.x - 0.26 * ne * f, point2.y - 0.1 * f);
      pen.quadraticCurveTo(
        lerp(point.x, point2.x, 0.5) - 0.5 * _ * f,
        lerp(point.y, point2.y, 0.45),
        point.x - 0.66 * Y * f,
        point.y + 0.02 * f,
      );
      pen.closePath();
      pen.fill();
      if (Ue) {
        pen.stroke();
      }
    } else {
      if (!J?.top && !c) {
        A0 = SWB.render.torsoWardrobe(pen, point, point2, f, F, V, bodyCol, l);
      } else {
        $e(f * 0.2 * F, point.x, point.y, point2.x, point2.y);
      }
    }

    if (J?.legsOf) {
      /* torse nu : le décor du pantalon, sans celui du haut */
      const line = point2.y - 0.06 * f;
      pen.save();
      pen.beginPath();
      pen.rect(point.x - 9 * f, line, 18 * f, 9 * f);
      pen.clip();
      /* le dessin du haut se découpe sur le tracé en cours : vide, il ne laisse rien */
      pen.beginPath();
      try {
        SWB.render.drawOutfitFx(pen, OUTFITS[J.legsOf], outfitFrame());
      } catch (err) {
        SWB.engine.reportIncident("render.drawFighterRaw.4", err);
      }
      pen.restore();
      pen.strokeStyle = COLORS.ink;
    }
    torsoPath = null;
    if (J && J.top) {
      const Y = (V + (J.puffer || J.puffy ? 0.22 : J.tank ? -0.12 : 0.06)) * f;
      const _ = (J.puffer ? 0.48 : J.puffy ? 0.44 : J.tank ? 0.28 : 0.34) * f * (G ? 1.1 : 1) * (1 - 0.5 * h);
      const ne = J.dress
        ? point2.y + (J.long ? 1.9 : 0.95) * f
        : J.crop
          ? lerp(point.y, point2.y, J.crop)
          : point2.y + (J.puffer ? 0.12 : 0.04) * f;
      const oe = J.dress ? (J.long ? 1.15 : 0.85) * f : _;
      const ce = J.dress ? D * 0.6 + Math.sin(O / 240) * 0.06 * f : 0;
      pen.fillStyle = J.top;
      pen.strokeStyle = COLORS.ink;
      pen.lineWidth = f * 0.06;
      pen3 = new Path2D();
      torsoPath = pen3;
      const Pe = point.y + 0.04 * f;
      const we = Math.min(0.16 * f, Y * 0.32);
      pen3.moveTo(point.x - Y + we, Pe);
      pen3.quadraticCurveTo(point.x, point.y - 0.09 * f, point.x + Y - we, Pe);
      pen3.quadraticCurveTo(point.x + Y + 0.02 * f, Pe, point.x + Y - 0.035 * f, Pe + 0.14 * f);
      const Fe = J.crop ? lerp(point.x, point2.x, J.crop) : point2.x;
      const Gt = J.crop ? J.crop * 0.5 : 0.5;
      pen3.quadraticCurveTo(
        lerp(point.x, point2.x, Gt) + _ * 1.05,
        lerp(point.y, point2.y, Gt),
        Fe + _,
        J.dress ? point2.y - 0.15 * f : ne,
      );
      if (J.dress) {
        pen3.lineTo(point2.x + oe + ce, ne);
        for (let i = 1; i < 6; i++) pen3.lineTo(point2.x + oe - (i * oe * 2) / 6 + ce, ne + (i % 2 ? 0.12 * f : 0));
        pen3.lineTo(point2.x - oe + ce, ne);
        pen3.lineTo(point2.x - _, point2.y - 0.15 * f);
      } else pen3.lineTo(Fe - _, ne);
      pen3.quadraticCurveTo(
        lerp(point.x, point2.x, Gt) - _ * 1.05,
        lerp(point.y, point2.y, Gt),
        point.x - Y + 0.035 * f,
        Pe + 0.14 * f,
      );
      pen3.quadraticCurveTo(point.x - Y - 0.02 * f, Pe, point.x - Y + we, Pe);
      pen3.closePath();
      pen.fill(pen3);
      pen.stroke(pen3);
      if (!J.gloss && !J.box) {
        const gradient = pen.createLinearGradient(point.x - Y, point.y, point.x + Y, point.y);
        gradient.addColorStop(0, "rgba(215,232,255,.23)");
        gradient.addColorStop(0.4, "rgba(255,255,255,.025)");
        gradient.addColorStop(0.86, "rgba(4,8,22,.20)");
        gradient.addColorStop(1, "rgba(156,203,255,.15)");
        pen.save();
        pen.fillStyle = gradient;
        pen.fill(pen3);
        pen.restore();
      }
      if (J.gloss) {
        pen.save();
        pen.clip(pen3);
        const W = Math.min(point.x, Fe) - _ * 1.4;
        const se = Math.max(point.x, Fe) + _ * 1.4;
        const le = point.y;
        const ue = ne;
        const gradient = pen.createLinearGradient(W, le, se, ue);
        gradient.addColorStop(0, "rgba(255,255,255,0.28)");
        gradient.addColorStop(0.35, "rgba(255,255,255,0.04)");
        gradient.addColorStop(0.7, "rgba(0,0,0,0.25)");
        gradient.addColorStop(1, "rgba(0,0,0,0.4)");
        pen.fillStyle = gradient;
        pen.fillRect(W, le, se - W, ue - le);
        const De = ((O / 1600) % 1.6) - 0.3;
        const lerp2 = lerp(W, se, De);
        const gradient2 = pen.createLinearGradient(lerp2 - f * 0.35, 0, lerp2 + f * 0.35, 0);
        gradient2.addColorStop(0, "rgba(230,200,255,0)");
        gradient2.addColorStop(0.5, "rgba(240,220,255,0.75)");
        gradient2.addColorStop(1, "rgba(230,200,255,0)");
        pen.fillStyle = gradient2;
        pen.save();
        pen.translate(lerp2, (le + ue) / 2);
        pen.rotate(0.45);
        pen.fillRect(-f * 0.35, -(ue - le), f * 0.7, (ue - le) * 2);
        pen.restore();
        pen.strokeStyle = "rgba(200,160,255,0.55)";
        pen.lineWidth = Math.max(1, f * 0.035);
        pen.beginPath();
        pen.moveTo(point.x - Y * 0.85, point.y + 0.12 * f);
        pen.quadraticCurveTo(
          lerp(point.x, point2.x, 0.4) - _ * 0.95,
          lerp(point.y, point2.y, 0.4),
          Fe - _ * 0.9,
          ne - 0.06 * f,
        );
        pen.stroke();
        pen.restore();
        pen.lineWidth = f * 0.06;
        pen.strokeStyle = COLORS.ink;
        pen.stroke(pen3);
      }
      if (J.camo) {
        pen.save();
        clipTorso(pen);
        const camo = J.camo;
        const se = Math.min(point.x, Fe) - _ * 1.4;
        const le = _ * 2.8 + Math.abs(point.x - Fe);
        const ue = point.y;
        const de = ne - point.y;
        const random = SWB.combat.mulberry32(77);
        for (let i = 0; i < 16; i++) {
          const x = se + random() * le;
          const y = ue + random() * de;
          const radiusX = f * (0.12 + random() * 0.16);
          const radiusY = f * (0.07 + random() * 0.1);
          pen.fillStyle = camo[i % camo.length];
          pen.beginPath();
          pen.ellipse(x, y, radiusX, radiusY, random() * 3, 0, Math.PI * 2);
          pen.fill();
        }
        pen.restore();
        pen.lineWidth = f * 0.06;
        pen.strokeStyle = COLORS.ink;
        pen.stroke(pen3);
      }
      if (J.hstripes) {
        pen.save();
        clipTorso(pen);
        const W = 7;
        const se = point.y;
        const le = ne;
        pen.fillStyle = J.hstripes;
        for (let i = 0; i < W; i++)
          if (i % 2 === 0) {
            const lerp2 = lerp(se, le, (i + 0.5) / W);
            pen.fillRect(Math.min(point.x, Fe) - _ * 2, lerp2, _ * 4, ((le - se) / W) * 0.55);
          }
        pen.restore();
        pen.lineWidth = f * 0.06;
        pen.strokeStyle = COLORS.ink;
        pen.stroke();
      }
      if (J.fx) {
        try {
          pen.save();
          SWB.render.drawOutfitFx(pen, J, outfitFrame({ cbx: Fe, bot: ne, hw: _, sw2: Y }));
        } catch (err) {
          SWB.engine.reportIncident("render.drawFighterRaw.4", err);
        }
        pen.restore();
        pen.strokeStyle = COLORS.ink;
      }
      if (!l && !c && !J.tank && !look.mec) {
        pen.save();
        pen.clip(pen3);
        pen.lineCap = "round";
        const W = J.xk === "santa" || J.xk === "santa-n";
        pen.beginPath();
        pen.moveTo(point.x - Y * 0.72, Pe - 0.02 * f);
        pen.quadraticCurveTo(point.x, Pe + 0.17 * f, point.x + Y * 0.72, Pe - 0.02 * f);
        pen.lineWidth = (W ? 0.19 : 0.075) * f;
        pen.strokeStyle = "#05091a77";
        pen.stroke();
        pen.lineWidth = (W ? 0.14 : 0.025) * f;
        pen.strokeStyle = W ? "#fff9e9" : "#ffffff55";
        pen.stroke();
        if (W) {
          pen.fillStyle = "#fff9e9";
          for (let se = -4; se <= 4; se++) {
            pen.beginPath();
            pen.arc(point.x + se * 0.15 * Y, Pe + (0.09 - se * se * 0.005) * f, 0.073 * f, 0, Math.PI * 2);
            pen.fill();
          }
        }
        pen.restore();
      }
      if (J.crystal) {
        pen.save();
        clipTorso(pen);
        const W = Math.min(point.x, Fe) - _ * 1.3;
        const se = Math.max(point.x, Fe) + _ * 1.3;
        const le = point.y;
        const ue = ne;
        const gradient = pen.createLinearGradient(W, le, se, ue);
        gradient.addColorStop(0, "#174fb0");
        gradient.addColorStop(0.5, "#25a8d8");
        gradient.addColorStop(1, "#8dffc0");
        pen.globalAlpha = 0.85;
        pen.fillStyle = gradient;
        pen.fillRect(W, le, se - W, ue - le);
        pen.globalAlpha = 1;
        pen.strokeStyle = "rgba(230,255,250,0.55)";
        pen.lineWidth = Math.max(1, f * 0.03);
        const De = (ue - le) / 3;
        for (let i = 0; i < 4; i++)
          for (let j = 0; j < 3; j++) {
            const lerp2 = lerp(W, se, i / 3);
            const y = le + j * De;
            pen.beginPath();
            pen.moveTo(lerp2, y);
            pen.lineTo(lerp2 + (se - W) / 6, y + De / 2);
            pen.lineTo(lerp2, y + De);
            pen.stroke();
          }
        const Ne = ((O / 1400) % 1.6) - 0.3;
        const lerp2 = lerp(W, se, Ne);
        const gradient2 = pen.createLinearGradient(lerp2 - f * 0.4, 0, lerp2 + f * 0.4, 0);
        gradient2.addColorStop(0, "rgba(255,255,255,0)");
        gradient2.addColorStop(0.5, "rgba(255,255,255,0.7)");
        gradient2.addColorStop(1, "rgba(255,255,255,0)");
        pen.fillStyle = gradient2;
        pen.save();
        pen.translate(lerp2, (le + ue) / 2);
        pen.rotate(0.5);
        pen.fillRect(-f * 0.4, -(ue - le), f * 0.8, (ue - le) * 2);
        pen.restore();
        pen.restore();
      }
      if (J.flowers) {
        const W = [J.flowers, "#ffffff", "#ff4d8d"];
        SWB.render.patternIn(
          pen,
          lerp(point.x, point2.x, 0.5),
          point.y + 0.12 * f,
          Math.min(point.x, Fe) - _ * 1.2,
          Math.max(point.x, Fe) + _ * 1.2,
          ne,
          f * 0.44,
          f * 0.38,
          f * 0.13,
          (se, le, ue) => SWB.render.flower(pen, se, le, f * 0.15, W[ue % 3]),
          true,
          pen3,
        );
      }
      if (J.sequins) {
        const sequins = J.sequins;
        SWB.render.patternIn(
          pen,
          lerp(point.x, point2.x, 0.5),
          point.y + 0.1 * f,
          Math.min(point.x, Fe) - _ * 1.2,
          Math.max(point.x, Fe) + _ * 1.2,
          ne,
          f * 0.15,
          f * 0.13,
          f * 0.05,
          (x, y, ue) => {
            const de = 0.5 + 0.5 * Math.sin(O / 260 + ue * 1.7);
            pen.fillStyle = sequins[ue % 3];
            pen.globalAlpha = 0.55 + 0.45 * de;
            pen.beginPath();
            pen.arc(x, y, f * 0.04, 0, Math.PI * 2);
            pen.fill();
            if (de > 0.93) {
              pen.globalAlpha = 1;
              SWB.render.star(pen, x, y, f * 0.06, "#ffffff", O / 400);
            }
          },
          true,
          pen3,
        );
        pen.globalAlpha = 1;
      }
      if (J.knit) {
        const lerp2 = lerp(point.y, point2.y, 0.3);
        const lerp3 = lerp(point.y, point2.y, 0.5);
        const lerp4 = lerp(point.x, point2.x, 0.4);
        pen.fillStyle = SWB.engine.shade(J.top, 0.75);
        pen.fillRect(lerp4 - _ * 1.6, lerp2, _ * 3.2, lerp3 - lerp2);
        pen.strokeStyle = J.knit;
        pen.lineWidth = Math.max(1, f * 0.03);
        for (const ue of [lerp2 + f * 0.02, lerp3 - f * 0.02])
          SWB.engine.line(pen, lerp4 - _ * 1.6, ue, lerp4 + _ * 1.6, ue);
        for (let ue = -2; ue <= 2; ue++)
          SWB.render.star(pen, lerp4 + ue * _ * 0.42, (lerp2 + lerp3) / 2, f * 0.06, J.knit, 0);
        pen.strokeStyle = COLORS.ink;
      }
      if (J.belly && l && !c) {
        const lerp2 = lerp(point.x, point2.x, 0.52);
        const lerp3 = lerp(point.y, point2.y, 0.52);
        pen.fillStyle = J.belly;
        pen.beginPath();
        pen.ellipse(lerp2, lerp3, _ * 0.6, (point2.y - point.y) * 0.2, 0, 0, Math.PI * 2);
        pen.fill();
      }
      if (J.zip && l && !c) {
        pen.strokeStyle = J.zip;
        pen.lineWidth = Math.max(1, f * 0.035);
        SWB.engine.line(pen, point.x, point.y + 0.12 * f, lerp(point.x, point2.x, 0.32), lerp(point.y, point2.y, 0.32));
        pen.fillStyle = J.zip;
        pen.beginPath();
        pen.arc(lerp(point.x, point2.x, 0.32), lerp(point.y, point2.y, 0.32) + f * 0.04, f * 0.045, 0, Math.PI * 2);
        pen.fill();
        pen.strokeStyle = COLORS.ink;
      }
      if (J.foil) {
        const lerp2 = lerp(point.y, point2.y, 0.3);
        const lerp3 = lerp(point.x, point2.x, 0.3);
        const height = f * 0.2;
        const ue = _ * 1.12;
        pen.fillStyle = J.foil;
        pen.strokeStyle = COLORS.ink;
        pen.lineWidth = Math.max(0.8, f * 0.025);
        pen.fillRect(lerp3 - ue, lerp2 - height / 2, ue * 2, height);
        pen.strokeRect(lerp3 - ue, lerp2 - height / 2, ue * 2, height);
        pen.fillStyle = "rgba(255,255,255,0.5)";
        for (let de = -2; de <= 2; de++)
          pen.fillRect(lerp3 + de * ue * 0.38 - f * 0.012, lerp2 - height / 2, f * 0.024, height);
        if (l && !c && J.bowc) {
          pen.fillStyle = J.bowc;
          pen.strokeStyle = COLORS.ink;
          pen.lineWidth = Math.max(0.8, f * 0.025);
          for (const side of [-1, 1]) {
            pen.beginPath();
            pen.moveTo(lerp3, lerp2);
            pen.lineTo(lerp3 + side * f * 0.2, lerp2 - f * 0.12);
            pen.lineTo(lerp3 + side * f * 0.2, lerp2 + f * 0.12);
            pen.closePath();
            pen.fill();
            pen.stroke();
          }
          pen.beginPath();
          pen.arc(lerp3, lerp2, f * 0.05, 0, Math.PI * 2);
          pen.fill();
          pen.stroke();
        }
        pen.strokeStyle = COLORS.ink;
      }
      if (J.torn) {
        const random = SWB.combat.mulberry32(13);
        const x = Fe - _;
        const x2 = Fe + _;
        const ue = 9;
        pen.fillStyle = J.top;
        pen.strokeStyle = COLORS.ink;
        pen.lineWidth = Math.max(1, f * 0.035);
        pen.beginPath();
        pen.moveTo(x, ne - 0.02 * f);
        for (let i = 0; i <= ue; i++) {
          const lerp2 = lerp(x, x2, i / ue);
          pen.lineTo(lerp2, ne + (i % 2 ? (0.08 + random() * 0.14) * f : 0.01 * f));
        }
        pen.lineTo(x2, ne - 0.02 * f);
        pen.closePath();
        pen.fill();
        pen.stroke();
        if (l && !c) {
          pen.strokeStyle = "rgba(0,0,0,0.55)";
          pen.lineWidth = Math.max(1, f * 0.03);
          for (const [de, De] of [
            [0.25, -0.45],
            [0.62, 0.5],
          ]) {
            const x = lerp(point.x, point2.x, de) + De * _;
            const lerp2 = lerp(point.y, ne, de);
            pen.beginPath();
            pen.moveTo(x - 0.06 * f, lerp2 - 0.05 * f);
            pen.lineTo(x, lerp2 + 0.02 * f);
            pen.lineTo(x + 0.05 * f, lerp2 - 0.04 * f);
            pen.stroke();
          }
        }
        pen.strokeStyle = COLORS.ink;
      }
      if ((J.team58 || J.street58) && !c) {
        pen.save();
        pen.clip(pen3);
        pen.lineJoin = "round";
        const W = (ue, de) => [lerp(point.x, Fe, ue) + de * lerp(Y, _, ue), lerp(point.y, ne, ue)];
        const se = (color, de, ...list) => {
          pen.strokeStyle = color;
          pen.lineWidth = f * de;
          SWB.engine.line(pen, ...list.flat());
        };
        const le = (ue, text, De, color) => {
          pen.font = "italic 1000 " + De * f + "px sans-serif";
          pen.fillStyle = color;
          pen.textAlign = "center";
          pen.textBaseline = "middle";
          pen.fillText(text, ...W(ue, 0), _ * 1.65);
        };
        if (J.team58) {
          const color = "#57ffe0";
          const color2 = "#faf5e8";
          const gradient = pen.createLinearGradient(...W(0, -1), ...W(1, 1));
          gradient.addColorStop(0, "#6162be");
          gradient.addColorStop(0.42, "#292e65");
          gradient.addColorStop(1, "#11172e");
          pen.fillStyle = gradient;
          pen.fill(pen3);
          for (const side of [-1, 1]) {
            se("#131935", 0.16, W(0.25, side * 0.96), W(0.62, side * 0.65), W(1, side * 0.76));
            se(color, 0.033, W(0.26, side), W(0.6, side * 0.68), W(1, side * 0.8));
            if (l) {
              se(color2, 0.035, W(0.7, side * 0.65), W(0.85, side * 0.34));
            }
          }
          se(color2, 0.105, W(0.1, -1), W(0.32, 0), W(0.1, 1));
          se(color, 0.045, W(0.18, -1), W(0.4, 0), W(0.18, 1));
          se("#0c1128", 0.13, W(0.97, -1), W(0.97, 1));
          se(color, 0.03, W(0.92, -1), W(0.92, 1));
          if (l) {
            se("#101629", 0.066, W(0, 0), W(1, 0));
            se("#afc2e0", 0.019, W(0, 0), W(1, 0));
            se(color, 0.05, W(0.21, 0), W(0.29, 0));
            pen.fillStyle = color2;
            pen.font = "italic 900 " + f * 0.135 + "px sans-serif";
            pen.textAlign = "center";
            pen.fillText("SWB", ...W(0.52, 0.39), _ * 0.6);
          } else {
            le(0.54, "SWB", 0.29, color2);
            le(0.71, "01", 0.18, color);
          }
        } else {
          se("#111924", 0.32, W(0.58, -1), W(0.36, 1));
          se("#ff854d", 0.062, W(0.49, -1), W(0.27, 1));
          if (l) {
            se("#adc7cc", 0.025, W(0.02, 0), W(1, 0));
            for (const side of [-1, 1]) se("#111924", 0.06, W(0.72, 0.67 * side), W(0.85, 0.25 * side));
          } else le(0.69, "08", 0.4, "#ffb07a");
        }
        pen.restore();
      }
      if (J.swbLogo && !c) {
        const lerp2 = lerp(point.x, point2.x, 0.36);
        const lerp3 = lerp(point.y, point2.y, 0.36);
        const le = f * 0.42;
        pen.save();
        pen.lineJoin = "round";
        pen.lineCap = "round";
        if (l) {
          const gradient = pen.createLinearGradient(lerp2 - le, lerp3 - le, lerp2 + le, lerp3 + le);
          gradient.addColorStop(0, "#d8398a");
          gradient.addColorStop(0.55, "#7a2ab0");
          gradient.addColorStop(1, "#4a2ad0");
          pen.fillStyle = gradient;
          pen.beginPath();
          if (pen.roundRect) {
            pen.roundRect(lerp2 - le, lerp3 - le, le * 2, le * 2, le * 0.35);
          } else {
            pen.rect(lerp2 - le, lerp3 - le, le * 2, le * 2);
          }
          pen.fill();
          pen.strokeStyle = "rgba(255,255,255,0.35)";
          pen.lineWidth = Math.max(1, f * 0.025);
          pen.stroke();
          const de = le * 0.42;
          const De = lerp2;
          const Ne = lerp3 + le * 0.05;
          pen.fillStyle = "#14101c";
          pen.beginPath();
          pen.moveTo(De - de * 0.35, Ne - de * 0.85);
          pen.lineTo(De - de * 0.28, Ne - de * 1.7);
          pen.lineTo(De - de * 0.1, Ne - de * 0.95);
          pen.lineTo(De, Ne - de * 1.9);
          pen.lineTo(De + de * 0.1, Ne - de * 0.95);
          pen.lineTo(De + de * 0.28, Ne - de * 1.65);
          pen.lineTo(De + de * 0.35, Ne - de * 0.85);
          pen.closePath();
          pen.fill();
          pen.fillStyle = "#f3ead8";
          pen.strokeStyle = "#14101c";
          pen.lineWidth = Math.max(1, f * 0.03);
          pen.beginPath();
          pen.arc(De, Ne, de, 0, Math.PI * 2);
          pen.fill();
          pen.stroke();
          pen.lineWidth = Math.max(1, f * 0.025);
          SWB.engine.line(pen, De - de * 0.55, Ne - de * 0.2, De - de * 0.15, Ne - de * 0.05);
          SWB.engine.line(pen, De + de * 0.55, Ne - de * 0.2, De + de * 0.15, Ne - de * 0.05);
          SWB.engine.line(pen, De - de * 0.2, Ne + de * 0.4, De + de * 0.2, Ne + de * 0.4);
          pen.strokeStyle = "#d6322a";
          SWB.engine.line(pen, De + de * 0.35, Ne - de * 0.6, De + de * 0.5, Ne - de * 0.05);
          SWB.engine.line(pen, De + de * 0.28, Ne - de * 0.4, De + de * 0.52, Ne - de * 0.45);
          SWB.engine.line(pen, De + de * 0.32, Ne - de * 0.2, De + de * 0.55, Ne - de * 0.25);
          for (const side of [-1, 1]) {
            pen.fillStyle = "#2f6fd6";
            pen.strokeStyle = "#14101c";
            pen.beginPath();
            pen.arc(De + side * de * 1.45, Ne + de * 0.1, de * 0.55, 0, Math.PI * 2);
            pen.fill();
            pen.stroke();
            pen.fillStyle = "rgba(255,255,255,0.35)";
            pen.beginPath();
            pen.arc(De + side * de * 1.45 - de * 0.15, Ne - de * 0.1, de * 0.16, 0, Math.PI * 2);
            pen.fill();
          }
        } else {
          pen.font = `400 ${Math.round(f * 0.42)}px "Anton", Impact, sans-serif`;
          pen.textAlign = "center";
          pen.textBaseline = "middle";
          pen.lineWidth = Math.max(1.5, f * 0.05);
          pen.strokeStyle = "#14101c";
          const gradient = pen.createLinearGradient(lerp2 - le, 0, lerp2 + le, 0);
          gradient.addColorStop(0, "#ff5aa8");
          gradient.addColorStop(1, "#8a5aff");
          pen.fillStyle = gradient;
          pen.strokeText("SWB", lerp2, lerp3);
          pen.fillText("SWB", lerp2, lerp3);
        }
        pen.restore();
        pen.strokeStyle = COLORS.ink;
      }
      if (J.obsLogo && l && !c) {
        const lerp2 = lerp(point.x, point2.x, 0.33);
        const lerp3 = lerp(point.y, point2.y, 0.33);
        const le = f * 0.27;
        pen.save();
        pen.lineJoin = "round";
        pen.fillStyle = "#0c0218";
        pen.strokeStyle = "#e8d6ff";
        pen.lineWidth = Math.max(1, f * 0.03);
        pen.beginPath();
        pen.moveTo(lerp2, lerp3 - le * 0.8);
        pen.lineTo(lerp2 + le * 0.42, lerp3 - le * 0.2);
        pen.lineTo(lerp2 + le * 0.22, lerp3 + le * 0.72);
        pen.lineTo(lerp2 - le * 0.22, lerp3 + le * 0.72);
        pen.lineTo(lerp2 - le * 0.42, lerp3 - le * 0.2);
        pen.closePath();
        pen.fill();
        pen.stroke();
        pen.strokeStyle = "rgba(185,140,255,0.7)";
        pen.beginPath();
        pen.moveTo(lerp2, lerp3 - le * 0.8);
        pen.lineTo(lerp2, lerp3 + le * 0.72);
        pen.moveTo(lerp2 - le * 0.42, lerp3 - le * 0.2);
        pen.lineTo(lerp2 + le * 0.42, lerp3 - le * 0.2);
        pen.stroke();
        pen.strokeStyle = "#e8283a";
        pen.lineWidth = Math.max(1.5, f * 0.06);
        pen.beginPath();
        pen.arc(lerp2, lerp3, le, 0, Math.PI * 2);
        pen.stroke();
        SWB.engine.line(pen, lerp2 - le * 0.7, lerp3 + le * 0.7, lerp2 + le * 0.7, lerp3 - le * 0.7);
        pen.restore();
        pen.strokeStyle = COLORS.ink;
      }
      if (J.hemoLogo && l && !c) {
        const lerp2 = lerp(point.x, point2.x, 0.33);
        const lerp3 = lerp(point.y, point2.y, 0.33);
        const le = f * 0.27;
        const now = performance.now();
        const de = 0.55 + 0.45 * Math.sin(now / 320);
        pen.save();
        pen.lineJoin = "round";
        pen.lineCap = "round";
        pen.strokeStyle = `rgba(255,40,50,${0.35 + 0.35 * de})`;
        pen.lineWidth = Math.max(1.2, f * 0.05);
        for (const Ne of [
          [
            [0, 0],
            [-0.5, 0.35],
            [-0.42, 0.8],
            [-0.7, 1.2],
          ],
          [
            [0, 0],
            [0.55, 0.2],
            [0.5, 0.7],
            [0.78, 1.05],
          ],
          [
            [0, 0],
            [-0.2, -0.6],
            [-0.55, -0.9],
          ],
          [
            [0, 0],
            [0.3, -0.55],
            [0.6, -0.8],
          ],
          [
            [-0.42, 0.8],
            [-0.1, 1.15],
          ],
        ]) {
          pen.beginPath();
          Ne.forEach(([st, Dt], index) => {
            const x = lerp2 + st * _ * 0.95;
            const y = lerp3 + Dt * le * 1.4;
            if (index) {
              pen.lineTo(x, y);
            } else {
              pen.moveTo(x, y);
            }
          });
          pen.stroke();
        }
        pen.strokeStyle = `rgba(255,200,190,${0.4 * de})`;
        pen.lineWidth = Math.max(0.6, f * 0.018);
        pen.beginPath();
        pen.moveTo(lerp2 - _ * 0.45, lerp3 + le * 0.5);
        pen.lineTo(lerp2 - _ * 0.4, lerp3 + le * 1.1);
        pen.stroke();
        const gradient = pen.createLinearGradient(lerp2, lerp3 - le, lerp2, lerp3 + le);
        gradient.addColorStop(0, "#ffb0b0");
        gradient.addColorStop(0.35, "#e0102a");
        gradient.addColorStop(1, "#3a0008");
        pen.fillStyle = gradient;
        pen.strokeStyle = "#ffd6d6";
        pen.lineWidth = Math.max(1, f * 0.03);
        pen.beginPath();
        pen.moveTo(lerp2, lerp3 - le * 0.8);
        pen.lineTo(lerp2 + le * 0.42, lerp3 - le * 0.15);
        pen.lineTo(lerp2, lerp3 + le * 0.62);
        pen.lineTo(lerp2 - le * 0.42, lerp3 - le * 0.15);
        pen.closePath();
        pen.fill();
        pen.stroke();
        pen.strokeStyle = "rgba(255,220,220,0.7)";
        pen.beginPath();
        pen.moveTo(lerp2, lerp3 - le * 0.8);
        pen.lineTo(lerp2, lerp3 + le * 0.62);
        pen.moveTo(lerp2 - le * 0.42, lerp3 - le * 0.15);
        pen.lineTo(lerp2 + le * 0.42, lerp3 - le * 0.15);
        pen.stroke();
        pen.fillStyle = "#c4001f";
        for (const [Ne, st, Dt] of [
          [-0.12, 0.9, 0],
          [0.1, 1.4, 1.7],
          [0.02, 0.6, 3.1],
        ]) {
          const ia = (now / 1400 + Dt) % 1;
          const Re = le * st * (0.6 + 0.4 * ia);
          const x = lerp2 + Ne * le;
          pen.beginPath();
          pen.moveTo(x - le * 0.06, lerp3 + le * 0.5);
          pen.lineTo(x - le * 0.04, lerp3 + le * 0.5 + Re);
          pen.arc(x, lerp3 + le * 0.5 + Re, le * 0.07, Math.PI, 0, true);
          pen.lineTo(x + le * 0.06, lerp3 + le * 0.5);
          pen.closePath();
          pen.fill();
        }
        pen.restore();
        pen.strokeStyle = COLORS.ink;
      }
      if (J.navel && J.crop) {
        const W = ne;
        const se = point2.y - 0.1 * f;
        const lerp2 = lerp(point.x, point2.x, 0.85);
        pen.fillStyle = look.bodyCol || look.skinHead || DEFAULT_SKIN;
        pen.strokeStyle = COLORS.ink;
        pen.lineWidth = Math.max(1, f * 0.04);
        pen.beginPath();
        pen.ellipse(lerp2, (W + se) / 2, _ * 0.95, Math.max(f * 0.08, (se - W) / 2 + f * 0.04), 0, 0, Math.PI * 2);
        pen.fill();
        pen.stroke();
        if (l && !c) {
          pen.strokeStyle = "rgba(0,0,0,0.45)";
          pen.lineWidth = Math.max(1, f * 0.035);
          pen.beginPath();
          pen.arc(lerp2, (W + se) / 2 + f * 0.02, f * 0.05, 0.2, Math.PI - 0.2);
          pen.stroke();
        }
        pen.strokeStyle = COLORS.ink;
      }
      if (J.btail && !l && !c) {
        const x = point2.x;
        const y = point2.y - 0.02 * f;
        pen.fillStyle = J.btail;
        pen.strokeStyle = COLORS.ink;
        pen.lineWidth = Math.max(0.8, f * 0.025);
        for (let i = 0; i < 7; i++) {
          const ue = (i / 7) * Math.PI * 2;
          pen.beginPath();
          pen.arc(x + Math.cos(ue) * f * 0.09, y + Math.sin(ue) * f * 0.09, f * 0.08, 0, Math.PI * 2);
          pen.fill();
          pen.stroke();
        }
        pen.beginPath();
        pen.arc(x, y, f * 0.12, 0, Math.PI * 2);
        pen.fill();
      }
      if (J.pj) {
        const color = J.pj;
        const top = J.top;
        SWB.render.patternIn(
          pen,
          lerp(point.x, point2.x, 0.5),
          point.y + 0.14 * f,
          Math.min(point.x, Fe) - _ * 1.2,
          Math.max(point.x, Fe) + _ * 1.2,
          ne,
          f * 0.34,
          f * 0.3,
          f * 0.09,
          (x, y, de) => {
            if (de % 2) {
              SWB.render.star(pen, x, y, f * 0.065, color, 0);
            } else {
              pen.fillStyle = color;
              pen.beginPath();
              pen.arc(x, y, f * 0.085, 0, Math.PI * 2);
              pen.fill();
              pen.fillStyle = top;
              pen.beginPath();
              pen.arc(x + f * 0.045, y - f * 0.035, f * 0.072, 0, Math.PI * 2);
              pen.fill();
            }
          },
          true,
          pen3,
        );
        if (l && !c) {
          pen.strokeStyle = SWB.engine.shade(top, 0.7);
          pen.lineWidth = Math.max(1, f * 0.03);
          SWB.engine.line(pen, point.x, point.y + 0.2 * f, point2.x, point2.y - 0.02 * f);
          pen.fillStyle = "#f4f6ff";
          pen.strokeStyle = COLORS.ink;
          pen.lineWidth = Math.max(0.8, f * 0.02);
          for (const le of [0.32, 0.55, 0.78]) {
            pen.beginPath();
            pen.arc(lerp(point.x, point2.x, le) + f * 0.05, lerp(point.y, point2.y, le), f * 0.04, 0, Math.PI * 2);
            pen.fill();
            pen.stroke();
          }
        }
        pen.strokeStyle = COLORS.ink;
      }
      if (J.chevron && l && !c) {
        pen.strokeStyle = J.chevron;
        pen.lineWidth = f * 0.09;
        const lerp2 = lerp(point.y, ne, 0.35);
        const lerp3 = lerp(point.x, Fe, 0.35);
        SWB.engine.line(
          pen,
          lerp3 - _ * 0.85,
          lerp2 - 0.12 * f,
          lerp3,
          lerp2 + 0.12 * f,
          lerp3 + _ * 0.85,
          lerp2 - 0.12 * f,
        );
        pen.lineWidth = f * 0.05;
        SWB.engine.line(pen, Fe - _ * 0.95, ne - 0.06 * f, Fe + _ * 0.95, ne - 0.06 * f);
      }
      if (J.num && c) {
        const lerp2 = lerp(point.x, point2.x, 0.45);
        const lerp3 = lerp(point.y, point2.y, 0.45);
        pen.font = `700 ${Math.round(f * 0.5)}px "Barlow Condensed", sans-serif`;
        pen.textAlign = "center";
        pen.textBaseline = "middle";
        pen.lineWidth = f * 0.08;
        pen.strokeStyle = COLORS.ink;
        pen.strokeText(J.num, lerp2, lerp3);
        pen.fillStyle = "#ffffff";
        pen.fillText(J.num, lerp2, lerp3);
      }
      if (J.collar2 && l && !c) {
        pen.fillStyle = J.collar2;
        pen.strokeStyle = COLORS.ink;
        pen.lineWidth = f * 0.04;
        for (const side of [-1, 1]) {
          pen.beginPath();
          pen.moveTo(point.x, point.y + 0.22 * f);
          pen.lineTo(point.x + side * 0.3 * f, point.y + 0.02 * f);
          pen.lineTo(point.x + side * 0.12 * f, point.y + 0.02 * f);
          pen.closePath();
          pen.fill();
          pen.stroke();
        }
      }
      if (J.lapel && l && !c) {
        pen.fillStyle = J.lapelEdge ? SWB.engine.shade(J.top, 0.6) : "#2a2d36";
        pen.strokeStyle = J.lapelEdge || COLORS.ink;
        pen.lineWidth = f * (J.lapelEdge ? 0.045 : 0.03);
        for (const side of [-1, 1]) {
          pen.beginPath();
          pen.moveTo(point.x + side * 0.12 * f, point.y + 0.08 * f);
          pen.lineTo(point.x + side * 0.42 * f, point.y + 0.1 * f);
          pen.lineTo(lerp(point.x, point2.x, 0.55) + side * 0.05 * f, lerp(point.y, point2.y, 0.55));
          pen.closePath();
          pen.fill();
          pen.stroke();
        }
      }
      if (J.bones && (l || c)) {
        pen.strokeStyle = J.bones;
        pen.lineWidth = f * 0.07;
        SWB.engine.line(pen, point.x, point.y + 0.1 * f, point2.x, point2.y - 0.1 * f);
        pen.lineWidth = f * 0.06;
        for (let i = 0; i < 4; i++) {
          const se = 0.18 + i * 0.13;
          const lerp2 = lerp(point.x, point2.x, se);
          const lerp3 = lerp(point.y, point2.y, se);
          const de = _ * (0.95 - i * 0.12);
          for (const side of [-1, 1]) {
            pen.beginPath();
            pen.moveTo(lerp2, lerp3);
            pen.quadraticCurveTo(lerp2 + side * de * 0.8, lerp3 - 0.06 * f, lerp2 + side * de, lerp3 + 0.1 * f);
            pen.stroke();
          }
        }
        pen.beginPath();
        pen.ellipse(point2.x, point2.y - 0.12 * f, _ * 0.7, 0.12 * f, 0, 0, Math.PI * 2);
        pen.stroke();
      }
      if (J.belly && l && !c) {
        pen.fillStyle = J.belly;
        pen.beginPath();
        pen.ellipse(
          lerp(point.x, point2.x, 0.62),
          lerp(point.y, point2.y, 0.62),
          _ * 0.62,
          (point2.y - point.y) * 0.3,
          Math.atan2(point2.x - point.x, point2.y - point.y) * -1,
          0,
          Math.PI * 2,
        );
        pen.fill();
      }
      if (J.fur) {
        pen.strokeStyle = J.fur;
        pen.lineWidth = f * 0.07;
        for (let i = 0; i < 3; i++) {
          const se = 0.25 + i * 0.2;
          const lerp2 = lerp(point.x, point2.x, se);
          const lerp3 = lerp(point.y, point2.y, se);
          for (const side of [-1, 1])
            SWB.engine.line(pen, lerp2 + side * _ * 1, lerp3, lerp2 + side * _ * 0.6, lerp3 + 0.06 * f);
        }
      }
      if (J.circuit && (l || c)) {
        pen.save();
        pen.strokeStyle = J.circuit;
        pen.shadowColor = J.circuit;
        pen.shadowBlur = f * 0.25 * (0.8 + 0.2 * Math.sin(O / 200));
        pen.lineWidth = f * 0.045;
        const W = (ue, de) => [lerp(point.x, point2.x, de) + ue * _, lerp(point.y, point2.y, de)];
        for (const side of [-1, 1]) {
          SWB.engine.line(
            pen,
            ...W(side * 0.25, 0.12),
            ...W(side * 0.25, 0.4),
            ...W(side * 0.7, 0.55),
            ...W(side * 0.7, 0.85),
          );
          pen.fillStyle = J.circuit;
          const de = W(side * 0.7, 0.85);
          pen.beginPath();
          pen.arc(de[0], de[1], f * 0.05, 0, Math.PI * 2);
          pen.fill();
        }
        pen.strokeStyle = "#ff2bd6";
        pen.shadowColor = "#ff2bd6";
        SWB.engine.line(pen, ...W(0, 0.3), ...W(0, 0.75));
        const se = (O / 700) % 1;
        const le = W(0, lerp(0.3, 0.75, se));
        pen.fillStyle = "#ffffff";
        pen.beginPath();
        pen.arc(le[0], le[1], f * 0.045, 0, Math.PI * 2);
        pen.fill();
        pen.restore();
      }
      if (J.box) {
        const W = _ * 1.45;
        const y = point.y - 0.02 * f;
        const y2 = point2.y + 0.32 * f;
        const ue = point.x;
        const de = point2.x;
        pen.fillStyle = SWB.engine.shade(J.box, 0.82);
        pen.strokeStyle = COLORS.ink;
        pen.lineWidth = f * 0.05;
        for (const side of [-1, 1]) {
          pen.beginPath();
          pen.moveTo(ue + side * W * 0.05, y);
          pen.lineTo(ue + side * W, y);
          pen.lineTo(ue + side * W * 1.25, y - 0.32 * f);
          pen.lineTo(ue + side * W * 0.25, y - 0.28 * f);
          pen.closePath();
          pen.fill();
          pen.stroke();
        }
        pen.fillStyle = J.box;
        pen.beginPath();
        pen.moveTo(ue - W, y);
        pen.lineTo(ue + W, y);
        pen.lineTo(de + W, y2);
        pen.lineTo(de - W, y2);
        pen.closePath();
        pen.fill();
        pen.stroke();
        pen.strokeStyle = "rgba(0,0,0,0.18)";
        pen.lineWidth = f * 0.025;
        for (let i = 1; i < 4; i++) {
          const Dt = i / 4;
          SWB.engine.line(
            pen,
            lerp(ue, de, Dt) - W * 0.9,
            lerp(y, y2, Dt),
            lerp(ue, de, Dt) + W * 0.9,
            lerp(y, y2, Dt),
          );
        }
        pen.strokeStyle = "rgba(245,232,185,0.9)";
        pen.lineWidth = f * 0.16;
        if (!l && !c) {
          /* dos du carton : ruban en travers, code-barres, « haut » */
          SWB.engine.line(pen, ue - W * 0.97, lerp(y, y2, 0.5), ue + W * 0.97, lerp(y, y2, 0.5));
          pen.fillStyle = "#2a1d0f";
          for (let i = 0; i < 9; i++)
            pen.fillRect(ue - W * 0.7 + i * f * 0.055, lerp(y, y2, 0.66), f * (i % 3 ? 0.022 : 0.038), f * 0.3);
          pen.beginPath();
          pen.moveTo(ue + W * 0.4, lerp(y, y2, 0.1));
          pen.lineTo(ue + W * 0.68, lerp(y, y2, 0.24));
          pen.lineTo(ue + W * 0.12, lerp(y, y2, 0.24));
          pen.closePath();
          pen.fill();
          pen.fillRect(ue + W * 0.32, lerp(y, y2, 0.23), W * 0.16, f * 0.22);
        } else {
          SWB.engine.line(pen, ue, y, de, y2);
          const x = lerp(ue, de, 0.55) + W * 0.45;
          const lerp2 = lerp(y, y2, 0.55);
          pen.fillStyle = "#2f8f3a";
          pen.font = `700 ${Math.round(f * 0.34)}px sans-serif`;
          pen.textAlign = "center";
          pen.textBaseline = "middle";
          pen.fillText("\uE121", x, lerp2);
          pen.fillStyle = "rgba(60,40,20,0.55)";
          pen.font = `700 ${Math.round(f * 0.13)}px "Barlow Condensed", sans-serif`;
          pen.fillText("FRAGILE", lerp(ue, de, 0.3) - W * 0.3, lerp(y, y2, 0.3));
        }
        pen.strokeStyle = COLORS.ink;
      }
      if (J.tank) {
        pen.strokeStyle = J.top;
        pen.lineWidth = f * 0.1;
        for (const side of [-1, 1])
          SWB.engine.line(
            pen,
            point.x + side * 0.18 * f,
            point.y + 0.06 * f,
            point.x + side * 0.08 * f,
            point.y - 0.08 * f,
          );
      }
      if (J.puffer) {
        pen.strokeStyle = "rgba(0,0,0,0.3)";
        pen.lineWidth = f * 0.04;
        for (let i = 1; i <= 4; i++) {
          const lerp2 = lerp(point.y, ne, i / 5);
          SWB.engine.line(
            pen,
            lerp(point.x, point2.x, i / 5) - _ * 1.05,
            lerp2,
            lerp(point.x, point2.x, i / 5) + _ * 1.05,
            lerp2,
          );
        }
        pen.fillStyle = SWB.engine.shade(J.top, 0.75);
        pen.beginPath();
        pen.ellipse(point.x, point.y + 0.02 * f, 0.55 * f, 0.22 * f, 0, 0, Math.PI * 2);
        pen.fill();
      }
      if (J.bib && (l || c)) {
        pen.fillStyle = J.bib;
        pen.strokeStyle = COLORS.ink;
        pen.lineWidth = f * 0.05;
        const lerp2 = lerp(point.y, point2.y, 0.45);
        pen.fillRect(point2.x - _ * 0.9, lerp2, _ * 1.8, ne - lerp2);
        pen.strokeRect(point2.x - _ * 0.9, lerp2, _ * 1.8, ne - lerp2);
        pen.strokeStyle = J.bib;
        pen.lineWidth = f * 0.12;
        for (const side of [-1, 1])
          SWB.engine.line(pen, point2.x + side * _ * 0.6, lerp2, point.x + side * 0.3 * f, point.y + 0.06 * f);
        pen.strokeStyle = J.stripe;
        pen.lineWidth = f * 0.07;
        SWB.engine.line(pen, point2.x - _ * 0.9, lerp(lerp2, ne, 0.5), point2.x + _ * 0.9, lerp(lerp2, ne, 0.5));
      }
      if (J.belt) {
        pen.fillStyle = J.belt;
        pen.fillRect(point2.x - _ * 1.02, point2.y - 0.16 * f, _ * 2.04, 0.14 * f);
        /* le nœud est devant : de dos, la ceinture est lisse */
        for (const side of l || c ? [-1, 1] : []) {
          pen.strokeStyle = J.belt;
          pen.lineWidth = f * 0.09;
          SWB.engine.line(
            pen,
            point2.x + side * 0.1 * f,
            point2.y - 0.1 * f,
            point2.x + side * 0.25 * f + D * 0.5,
            point2.y + 0.45 * f + phys.oy * f * 0.3,
          );
        }
      }
      if (J.spikes) {
        pen.fillStyle = J.spikes;
        pen.strokeStyle = COLORS.ink;
        pen.lineWidth = f * 0.03;
        for (let i = 0; i < 5; i++) {
          const se = (i + 0.5) / 5;
          const lerp2 = lerp(point.x, point2.x, se);
          const lerp3 = lerp(point.y + 0.1 * f, point2.y, se);
          const de = f * (0.22 - i * 0.02);
          pen.beginPath();
          pen.moveTo(lerp2 - de * 0.6, lerp3 + de * 0.5);
          pen.lineTo(lerp2, lerp3 - de * 0.6);
          pen.lineTo(lerp2 + de * 0.6, lerp3 + de * 0.5);
          pen.closePath();
          pen.fill();
          pen.stroke();
        }
      }
      if (J.gi && l && !c) {
        const W = point2.y - 0.2 * f;
        const se = point.y + 0.82 * f;
        const lineWidth = f * 0.15;
        const lerp2 = lerp(point.x, point2.x, 0.55);
        pen.strokeStyle = "rgba(0,0,0,0.3)";
        pen.lineWidth = f * 0.035;
        SWB.engine.line(pen, lerp2 + 0.04 * f, se, point2.x + 0.06 * f, W);
        for (const [de, De] of [
          [point.x - 0.27 * f, lerp2 + 0.07 * f],
          [point.x + 0.27 * f, lerp2 - 0.05 * f],
        ]) {
          pen.strokeStyle = COLORS.ink;
          pen.lineWidth = lineWidth + f * 0.06;
          SWB.engine.line(pen, de, point.y + 0.02 * f, De, se);
          pen.strokeStyle = J.gi;
          pen.lineWidth = lineWidth;
          SWB.engine.line(pen, de, point.y + 0.02 * f, De, se);
        }
      }
      if (!c) {
        SWB.render.outfitSide(pen, pen3, J, {
          id: look.outfit,
          neck: point,
          hip: point2,
          hw: _,
          u: f,
          front: l,
          skin: look.bodyCol || look.skinHead || DEFAULT_SKIN,
          now: O,
        });
      }
      if (J.collar) {
        if (l) {
          pen.fillStyle = "#ffffff";
          pen.strokeStyle = COLORS.ink;
          pen.lineWidth = f * 0.04;
          pen.beginPath();
          pen.ellipse(point.x, point.y + 0.06 * f, 0.32 * f, 0.11 * f, 0, 0, Math.PI * 2);
          pen.fill();
          pen.stroke();
        } else {
          pen.strokeStyle = COLORS.ink;
          pen.lineWidth = f * 0.13;
          pen.beginPath();
          pen.ellipse(point.x, point.y + 0.02 * f, 0.3 * f, 0.1 * f, 0, Math.PI * 1.05, Math.PI * 1.95);
          pen.stroke();
          pen.strokeStyle = "#ffffff";
          pen.lineWidth = f * 0.07;
          pen.stroke();
        }
      }
      pen.strokeStyle = COLORS.ink;
    }
    /* les ombres de tissu : pas sur une coque de robot */
    if (pen3 && f > 16 && !look.mec) {
      pen.save();
      pen.clip(pen3);
      const gradient = pen.createLinearGradient(point.x - 0.66 * f, point.y, point.x + 0.61 * f, point.y + 0.17 * f);
      gradient.addColorStop(0, "#fffff652");
      gradient.addColorStop(0.24, "#fffffa0a");
      gradient.addColorStop(0.66, "#03092009");
      gradient.addColorStop(1, "#02081c68");
      pen.fillStyle = gradient;
      pen.fill(pen3);
      const gradient2 = pen.createRadialGradient(S, P + 0.41 * f, 0.08 * f, S, P + 0.44 * f, 0.54 * f);
      gradient2.addColorStop(0, "#0b081c77");
      gradient2.addColorStop(1, "#0b081c00");
      pen.fillStyle = gradient2;
      pen.fill(pen3);
      pen.restore();
    }
    if (!l && !c && (J?.tail || look.outfit === "o-dino")) {
      SWB.render.animalTail(pen, J, look, point2, f, O, D, false);
    }
    if (J && pen3 && !c && !look.mec) {
      SWB.render.tailorOutfit(pen, pen3, look, point, point2, f, l, h, J);
    }
    if (J && !J.sol && pen3 && !c) {
      SWB.wardrobe.trimCosmetic(pen, pen3, point, point2, f, look.tierOut39 || 0, O);
    }
    if (J?.sol && pen3) {
      SWB.render.solarCosmetic(look.solar39).tunic37(pen, pen3, point, point2, f, l, 1 - 0.49 * h);
    }
    return { skin: A0, top: pen3 };
  };
  /* ce qui se porte par-dessus : cape, faux dans le dos, ceinture… */
  const paintOver = () => {
    if (ht && !l && !c) {
      SWB.render.drawCape(pen, ht, rig.phys || rig, point, point2, f, 1 - 0.55 * h, O, !!look.aura, false);
    }
    if (ee && !l && !c)
      try {
        SWB.render.drawBackScythe(pen, rig, point, point2, f, O, a, l, c);
      } catch (err) {
        SWB.engine.reportIncident("render.drawFighterRaw.5", err);
      }
    if (ht && ht.emblem && l && !c) {
      const lerp2 = lerp(point.x, point2.x, 0.35);
      const lerp3 = lerp(point.y, point2.y, 0.35);
      const ne = f * 0.32;
      pen.fillStyle = "#f2c14e";
      pen.strokeStyle = COLORS.ink;
      pen.lineWidth = f * 0.04;
      pen.beginPath();
      pen.moveTo(lerp2 - ne, lerp3 - ne * 0.7);
      pen.lineTo(lerp2 + ne, lerp3 - ne * 0.7);
      pen.lineTo(lerp2 + ne * 0.8, lerp3 + ne * 0.2);
      pen.lineTo(lerp2, lerp3 + ne);
      pen.lineTo(lerp2 - ne * 0.8, lerp3 + ne * 0.2);
      pen.closePath();
      pen.fill();
      pen.stroke();
      SWB.render.star(pen, lerp2, lerp3 - ne * 0.05, ne * 0.55, "#d6322a", 0);
    }
    if (look.extra === "ceinture") {
      pen.fillStyle = "#e9b93a";
      pen.lineWidth = f * 0.05;
      pen.fillRect(point2.x - 0.5 * f, point2.y - 0.2 * f, f, 0.22 * f);
      pen.strokeRect(point2.x - 0.5 * f, point2.y - 0.2 * f, f, 0.22 * f);
      if (l || c) {
        pen.fillStyle = "#f7dc85";
        pen.fillRect(point2.x - 0.2 * f, point2.y - 0.26 * f, 0.4 * f, 0.34 * f);
        pen.strokeRect(point2.x - 0.2 * f, point2.y - 0.26 * f, 0.4 * f, 0.34 * f);
      } else {
        /* de dos : la sangle de cuir et ses pressions */
        pen.fillStyle = "#5a3416";
        pen.fillRect(point2.x - 0.24 * f, point2.y - 0.18 * f, 0.48 * f, 0.18 * f);
        pen.strokeRect(point2.x - 0.24 * f, point2.y - 0.18 * f, 0.48 * f, 0.18 * f);
        pen.fillStyle = "#f7dc85";
        for (const x of [-0.14, 0, 0.14]) {
          SWB.engine.circle(pen, point2.x + x * f, point2.y - 0.09 * f, 0.035 * f);
          pen.fill();
        }
      }
    }
    if (look.extra === "cape-abysses" && !c && l && look.abHood)
      try {
        SWB.chests.drawAbyssHood(pen, S, P, x, f, O, true, "back");
      } catch (err) {
        SWB.engine.reportIncident("render.drawFighterRaw.6", err);
      }
    if (rig.rival) {
      SWB.combat.drawRivalPortrait(pen, { x: S, hy: P, u: f, legs: Le }, rig.rival, rig.variant, "legs");
      SWB.render.rivalPlate(pen, rig, look, { x: S, y: P, unit: f }, "vest");
    }
  };
  const angle = d && d.ht ? d.ht * y : 0;
  /* la tête, du crâne au chapeau */
  const paintHead = () => {
    drawHead();
    return { hair: Te };
  };
  /* une tête de l'Urbain vient entière : ni cheveux, ni chapeau, et la capuche de la tenue reste baissée */
  const streetHead = SWB.render.streetHeadOf(look);
  const drawStreetHead = () => {
    const mood = SWB.render.expressionMood(rig, look, r, d);
    SWB.render.wornStreetHead(pen, streetHead, S, P, x, l || !!c, look.skinHead || DEFAULT_SKIN, mood);
    if (rig.hit > 0) {
      pen.fillStyle = `rgba(214,50,42,${rig.hit * 0.5})`;
      SWB.engine.circle(pen, S, P, x);
      pen.fill();
    }
    if (look.mask && look.mask !== "m-aucun") SWB.render.drawMask(pen, look.mask, S, P, x, O, l);
  };
  const drawHead = () => {
    if (angle) {
      pen.save();
      pen.translate(point.x, point.y);
      pen.rotate(angle);
      pen.translate(-point.x, -point.y);
    }
    if (streetHead || look.mec) {
      if (mecWorn(look)) SWB.render.mecHead(pen, S, P, x, l, c);
      else drawStreetHead();
      if (angle) pen.restore();
      return;
    }
    pen.fillStyle = look.skinHead || DEFAULT_SKIN;
    pen.strokeStyle = COLORS.ink;
    pen.lineWidth = Math.max(1.5, x * 0.12);
    SWB.engine.circle(pen, S, P, x);
    pen.fill();
    pen.stroke();
    SWB.render.headLightFace(pen, S, P, x);
    if (look.face === "f-obs-verre") {
      SWB.render.glassSkull(pen, S, P, x, O);
    } else if (look.face === "f-ecl") {
      SWB.render.eclSkull(pen, S, P, x);
    } else if (look.face === "f-beta-enseigne") {
      SWB.render.signSkull(pen, S, P, x);
      if (!l) SWB.render.signBack(pen, S, P, x, O);
    }
    if (l) {
      const expressionMood = SWB.render.expressionMood(rig, look, r, d);
      const _ = (ne) =>
        SWB.render.portraitFace(pen, look.face, ne, P, x, O, look.skinHead || DEFAULT_SKIN, expressionMood);
      if (c) {
        pen.save();
        SWB.engine.circle(pen, S, P, x * 0.97);
        pen.clip();
        pen.beginPath();
        pen.rect(c > 0 ? S + x * 0.08 : S - x * 2, P - x * 2, x * 1.92, x * 4);
        pen.clip();
        pen.translate(S + c * x * 0.42, 0);
        pen.scale(0.78, 1);
        pen.translate(-S, 0);
        _(S);
        pen.restore();
      } else {
        _(S + (p ? g * h * x * 0.42 : 0));
      }
      pen.save();
      pen.beginPath();
      pen.rect(S - x * 6, P - x * 8, x * 12, x * 8 - x * 0.42);
      pen.clip();
      Ee();
      pen.restore();
      if (c) {
        pen.save();
        pen.beginPath();
        pen.rect(c > 0 ? S - x * 8 : S + x * 0.55, P - x * 8, x * 7.45, x * 16);
        pen.moveTo(S - c * 0.8 * x + x * 0.92, P - 0.15 * x);
        pen.arc(S - c * 0.8 * x, P - 0.15 * x, x * 0.92, 0, Math.PI * 2);
        pen.clip();
        hairBackPass = false;
        Ee();
        hairBackPass = true;
        pen.restore();
      }
    } else {
      Ee();
      if (!c) {
        const Y = look.face !== "f-beta-enseigne" && (!look.hair || look.hair === "rase" || look.hair === "aucun");
        if (Y) {
          pen.save();
          SWB.engine.circle(pen, S, P, x * 0.94);
          pen.clip();
          pen.fillStyle = "rgba(47,43,60,0.105)";
          pen.beginPath();
          pen.ellipse(S, P - x * 0.25, x * 1.05, x * 0.95, 0, 0, Math.PI * 2);
          pen.fill();
          pen.fillStyle = "rgba(30,22,18,0.18)";
          for (let i = 0; i < 26; i++) {
            const ne = SWB.ui.shardRandom(i + 3) * Math.PI * 2;
            const oe = Math.sqrt(SWB.ui.shardRandom(i + 61)) * x * 0.8;
            pen.fillRect(
              S + Math.cos(ne) * oe,
              P - x * 0.25 + Math.sin(ne) * oe * 0.85,
              Math.max(1, x * 0.04),
              Math.max(1, x * 0.04),
            );
          }
          pen.strokeStyle = "rgba(30,22,18,0.26)";
          pen.lineWidth = Math.max(1, x * 0.05);
          pen.beginPath();
          for (let i = 0; i <= 18; i++) {
            const ne = i * 0.55;
            const oe = x * 0.02 + i * x * 0.012;
            if (i) {
              pen.lineTo(S + x * 0.12 + Math.cos(ne) * oe, P - x * 0.55 + Math.sin(ne) * oe);
            } else {
              pen.moveTo(S + x * 0.12 + Math.cos(ne) * oe, P - x * 0.55 + Math.sin(ne) * oe);
            }
          }
          pen.stroke();
          pen.restore();
        }
        if (Y) {
          pen.save();
          pen.strokeStyle = "rgba(0,0,0,0.24)";
          pen.lineWidth = Math.max(1, x * 0.07);
          SWB.engine.line(pen, S - x * 0.18, P + x * 0.82, S - x * 0.12, P + x * 1.02);
          SWB.engine.line(pen, S + x * 0.18, P + x * 0.82, S + x * 0.12, P + x * 1.02);
          pen.restore();
        }
      }
    }
    if (rig.hit > 0) {
      pen.fillStyle = `rgba(214,50,42,${rig.hit * 0.5})`;
      SWB.engine.circle(pen, S, P, x);
      pen.fill();
    }
    if (look.extra === "bandeau") {
      const Y = P - x * 0.25;
      pen.strokeStyle = COLORS.ink;
      pen.lineWidth = x * 0.36;
      SWB.engine.line(pen, S - x * 0.98, Y, S + x * 0.98, Y);
      pen.strokeStyle = "#d6322a";
      pen.lineWidth = x * 0.24;
      SWB.engine.line(pen, S - x * 0.98, Y, S + x * 0.98, Y);
      for (const side of l && !c ? [] : [-1, 1]) {
        const point = {
          x: S + side * x * 0.35 + D * 1 + Math.sin(O / 300 + side) * 0.05 * f,
          y: Y + x * 1.5 + phys.oy * f * 0.4,
        };
        for (const [lineWidth, color] of [
          [x * 0.26, COLORS.ink],
          [x * 0.15, "#d6322a"],
        ]) {
          pen.strokeStyle = color;
          pen.lineWidth = lineWidth;
          pen.beginPath();
          pen.moveTo(S, Y);
          pen.quadraticCurveTo(S + side * x * 0.2 + D * 0.3, Y + x * 0.7, point.x, point.y);
          pen.stroke();
        }
      }
      pen.fillStyle = "#d6322a";
      pen.strokeStyle = COLORS.ink;
      pen.lineWidth = x * 0.06;
      if (!l || c) {
        SWB.engine.circle(pen, S, Y, x * 0.16);
        pen.fill();
        pen.stroke();
      }
    }
    if (look.face === "f-beta-bandana" && !l && !(hoodie.up > 0.5)) {
      SWB.render.bandanaKnot(pen, S, P, x, O, D);
    }
    if (hoodie.up > 0) {
      SWB.render.streetHood(pen, S, P, x, {
        ...hoodie,
        front: l,
        side: c,
        mood: l ? SWB.render.expressionMood(rig, look, r, d) : "base",
        now: O,
      });
    }
    if (J && J.hood && J.hood !== "street" && !(look.mask && /^m-(dino|ninja)/.test(look.mask))) {
      pen.fillStyle = J.top;
      pen.strokeStyle = COLORS.ink;
      pen.lineWidth = Math.max(1.5, x * 0.1);
      if (J.hood === "dragon") {
        for (const side of [-1, 1]) {
          pen.fillStyle = J.spikes;
          pen.beginPath();
          pen.moveTo(S + side * x * 0.4, P - x * 0.85);
          pen.quadraticCurveTo(S + side * x * 1, P - x * 1.3, S + side * x * 1.2 + D * 0.05, P - x * 1.95);
          pen.quadraticCurveTo(S + side * x * 0.7, P - x * 1.2, S + side * x * 0.8, P - x * 0.62);
          pen.closePath();
          pen.fill();
          pen.stroke();
        }
        pen.fillStyle = J.top;
      }
      SWB.engine.circle(pen, S, P - x * 0.05, x * 1.14);
      pen.fill();
      pen.stroke();
      pen.fillStyle = J.spikes;
      pen.lineWidth = Math.max(1, x * 0.06);
      for (let Y = -2; Y <= 2; Y++) {
        const _ = -Math.PI / 2 + Y * 0.42;
        const ne = S + Math.cos(_) * x * 1.1;
        const oe = P - x * 0.05 + Math.sin(_) * x * 1.1;
        const ce = x * (0.36 - Math.abs(Y) * 0.05);
        pen.beginPath();
        pen.moveTo(ne + Math.cos(_ - 1.4) * ce * 0.6, oe + Math.sin(_ - 1.4) * ce * 0.6);
        pen.lineTo(ne + Math.cos(_) * ce, oe + Math.sin(_) * ce);
        pen.lineTo(ne + Math.cos(_ + 1.4) * ce * 0.6, oe + Math.sin(_ + 1.4) * ce * 0.6);
        pen.closePath();
        pen.fill();
        pen.stroke();
      }
      if (l) {
        pen.fillStyle = "#ddf2cb";
        pen.lineWidth = 0.075 * x;
        SWB.engine.circle(pen, S, P + 0.13 * x, 0.8 * x);
        pen.fill();
        pen.stroke();
        pen.fillStyle = COLORS.ink;
        for (const side of [-1, 1]) {
          SWB.engine.circle(pen, S + side * 0.31 * x, P + 0.08 * x, x * 0.095);
          pen.fill();
        }
      }
    }
    if (J && J.veil) {
      pen.save();
      pen.globalAlpha = 0.6;
      pen.fillStyle = "#ffffff";
      pen.strokeStyle = "rgba(180,190,205,0.9)";
      pen.lineWidth = Math.max(1, x * 0.05);
      const Y = point2.y + 0.4 * f + phys.oy * f * 0.3;
      const _ = Math.sin(O / 260) * 0.06 * f;
      pen.beginPath();
      pen.moveTo(S - x * 0.85, P - x * 0.55);
      pen.quadraticCurveTo(S - x * 1.4 + D * 0.4, P + x * 1.5, S - 1.05 * f + D * 1.1 + _, Y);
      for (let i = 1; i <= 6; i++)
        pen.lineTo(S - 1.05 * f + D * 1.1 + _ + (i * 2.1 * f) / 6, Y + (i % 2 ? 0.08 * f : 0));
      pen.quadraticCurveTo(S + x * 1.4 + D * 0.4, P + x * 1.5, S + x * 0.85, P - x * 0.55);
      pen.arc(S, P, x * 1, -0.6, Math.PI + 0.6, true);
      pen.closePath();
      pen.fill();
      pen.stroke();
      pen.restore();
    }
    if (J && J.mask && (!look.mask || look.mask === "m-aucun")) {
      pen.fillStyle = J.top;
      pen.strokeStyle = COLORS.ink;
      pen.lineWidth = Math.max(1.5, x * 0.1);
      SWB.engine.circle(pen, S, P, x * 1.04);
      pen.fill();
      pen.stroke();
      if (l) {
        pen.fillStyle = "#efe2c8";
        pen.beginPath();
        pen.ellipse(S, P + 0.1 * x, 0.76 * x, 0.24 * x, 0, 0, Math.PI * 2);
        pen.fill();
        pen.fillStyle = COLORS.ink;
        for (const side of [-1, 1]) {
          SWB.engine.circle(pen, S + side * 0.32 * x, P + 0.11 * x, 0.088 * x);
          pen.fill();
        }
      }
      pen.strokeStyle = J.belt;
      pen.lineWidth = x * 0.22;
      SWB.engine.line(pen, S - x * 0.98, P - x * 0.3, S + x * 0.98, P - x * 0.3);
      if (!l)
        for (const side of [-1, 1]) {
          pen.lineWidth = x * 0.16;
          pen.beginPath();
          pen.moveTo(S, P - x * 0.3);
          pen.quadraticCurveTo(
            S + side * x * 0.3 + D * 0.4,
            P + x * 0.5,
            S + side * x * 0.5 + D * 1.1,
            P + x * 1.5 + phys.oy * f * 0.4,
          );
          pen.stroke();
        }
    }
    if (J && J.bow && l && !c) {
      const x = point.x;
      const y = point.y + 0.12 * f;
      const ne = 0.22 * f;
      const oe = Math.sin(O / 180) * 0.02 * f;
      pen.fillStyle = J.bow;
      pen.strokeStyle = "#3a3e4a";
      pen.lineWidth = f * 0.03;
      for (const side of [-1, 1]) {
        pen.beginPath();
        pen.moveTo(x, y);
        pen.lineTo(x + side * ne, y - 0.1 * f + oe);
        pen.lineTo(x + side * ne, y + 0.1 * f - oe);
        pen.closePath();
        pen.fill();
        pen.stroke();
      }
      pen.beginPath();
      pen.arc(x, y, f * 0.05, 0, Math.PI * 2);
      pen.fill();
      pen.stroke();
      pen.strokeStyle = COLORS.ink;
    }
    if (J && J.fx === "mort" && l && !c)
      try {
        const Y = (V + 0.06) * f;
        const _ = 0.34 * f * (G ? 1.1 : 1) * (1 - 0.5 * h);
        const ne = point2.x;
        const oe = point2.y + 0.04 * f;
        const ce = 0.55 + 0.45 * Math.sin(O / 240);
        const color = "#050203";
        const we = (W, se) => ({ x: lerp(point.x, ne, W) + se * lerp(Y, _, W), y: lerp(point.y, oe, W) });
        const Fe = (list, color, color2, lineWidth) => {
          pen.beginPath();
          list.forEach((de, index) => (index ? pen.lineTo(de.x, de.y) : pen.moveTo(de.x, de.y)));
          pen.closePath();
          if (color) {
            pen.fillStyle = color;
            pen.fill();
          }
          if (color2) {
            pen.strokeStyle = color2;
            pen.lineWidth = lineWidth;
            pen.stroke();
          }
        };
        const Gt = (point, radius, le) => {
          pen.save();
          pen.shadowColor = "#ff1a2a";
          pen.shadowBlur = f * 0.15 * ce;
          pen.fillStyle = le || "#e0102a";
          pen.beginPath();
          pen.arc(point.x, point.y, radius, 0, Math.PI * 2);
          pen.fill();
          pen.restore();
          pen.fillStyle = "rgba(255,255,255,0.65)";
          pen.beginPath();
          pen.arc(point.x - radius * 0.3, point.y - radius * 0.35, radius * 0.32, 0, Math.PI * 2);
          pen.fill();
        };
        pen.save();
        pen.lineJoin = "round";
        pen.lineCap = "round";
        Fe(
          [
            { x: point.x - f * 0.17, y: point.y + 0.06 * f },
            { x: point.x + f * 0.17, y: point.y + 0.06 * f },
            we(0.5, 0.05),
            we(0.5, -0.05),
          ],
          "#f2eeee",
          color,
          Math.max(0.8, f * 0.025),
        );
        Fe(
          [we(0.28, -0.3), we(0.32, 0), we(0.28, 0.3), we(0.84, 0.34), we(0.96, 0), we(0.84, -0.34)],
          "#1d080b",
          "#c4001f",
          Math.max(0.8, f * 0.025),
        );
        for (const W of [0.5, 0.63, 0.76]) Gt(we(W, 0), f * 0.032);
        {
          const point = we(0.63, 0);
          const point2 = we(0.72, 0.3);
          pen.fillStyle = "#ff3a4a";
          for (let i = 0; i <= 8; i++) {
            const ue = i / 8;
            pen.beginPath();
            pen.arc(
              lerp(point.x, point2.x, ue),
              lerp(point.y, point2.y, ue) + Math.sin(ue * Math.PI) * f * 0.09,
              f * 0.016,
              0,
              Math.PI * 2,
            );
            pen.fill();
          }
        }
        {
          const point2 = { x: point.x, y: point.y + 0.08 * f };
          const point3 = { x: point.x, y: point.y + 0.2 * f };
          const point4 = we(0.62, 0);
          const ue = f * 0.07;
          const de = f * 0.13;
          pen.save();
          pen.shadowColor = "#ff1a2a";
          pen.shadowBlur = f * 0.18 * ce;
          Fe(
            [
              { x: point2.x - de, y: point2.y },
              { x: point2.x + de, y: point2.y },
              { x: point3.x + ue, y: point3.y },
              { x: point3.x - ue, y: point3.y },
            ],
            "#d0001f",
            color,
            Math.max(0.8, f * 0.025),
          );
          Fe(
            [
              { x: point3.x - ue, y: point3.y },
              { x: point3.x + ue, y: point3.y },
              { x: point4.x + de, y: point4.y - f * 0.09 },
              point4,
              { x: point4.x - de, y: point4.y - f * 0.09 },
            ],
            "#c4001f",
            color,
            Math.max(0.8, f * 0.025),
          );
          pen.restore();
          pen.strokeStyle = "rgba(255,200,200,0.4)";
          pen.lineWidth = Math.max(0.5, f * 0.012);
          for (const De of [0.3, 0.55, 0.8]) {
            const lerp2 = lerp(point3.x, point4.x, De);
            const lerp3 = lerp(point3.y, point4.y, De);
            SWB.engine.line(pen, lerp2 - de * 0.7, lerp3 + f * 0.02, lerp2 + de * 0.7, lerp3 - f * 0.02);
          }
        }
        for (const side of [-1, 1])
          Fe(
            [
              { x: point.x + side * f * 0.06, y: point.y + 0.05 * f },
              { x: point.x + side * f * 0.24, y: point.y + 0.02 * f },
              { x: point.x + side * f * 0.12, y: point.y + 0.2 * f },
            ],
            "#ffffff",
            color,
            Math.max(0.8, f * 0.022),
          );
        for (const side of [-1, 1]) {
          const se = [
            { x: point.x + side * f * 0.22, y: point.y + 0.03 * f },
            we(0.1, side * 0.78),
            we(0.26, side * 0.62),
            we(0.34, side * 0.72),
            we(0.7, side * 0.3),
            we(0.62, side * 0.2),
            we(0.3, side * 0.12),
          ];
          Fe(se, "#1f0a0d", color, Math.max(0.8, f * 0.03));
          pen.save();
          pen.shadowColor = "#ff1a2a";
          pen.shadowBlur = f * 0.22 * ce;
          pen.strokeStyle = `rgba(255,35,50,${0.65 + 0.35 * ce})`;
          pen.lineWidth = Math.max(1, f * 0.04);
          pen.beginPath();
          pen.moveTo(se[0].x, se[0].y);
          for (const le of [se[6], se[5], se[4]]) pen.lineTo(le.x, le.y);
          pen.stroke();
          pen.restore();
        }
        for (const side of [-1, 1]) Gt(we(0.76, side * 0.36), f * 0.03);
        {
          const point = we(0.33, 0.52);
          Fe(
            [
              { x: point.x - f * 0.1, y: point.y },
              { x: point.x - f * 0.05, y: point.y - f * 0.1 },
              { x: point.x, y: point.y - f * 0.03 },
              { x: point.x + f * 0.05, y: point.y - f * 0.09 },
              { x: point.x + f * 0.1, y: point.y },
            ],
            "#f4eeee",
            color,
            Math.max(0.6, f * 0.02),
          );
          pen.strokeStyle = "#e0102a";
          pen.lineWidth = Math.max(0.8, f * 0.03);
          SWB.engine.line(pen, point.x - f * 0.13, point.y + f * 0.01, point.x + f * 0.13, point.y + f * 0.01);
        }
        pen.strokeStyle = "#e0102a";
        pen.lineWidth = Math.max(0.8, f * 0.03);
        for (const side of [-1, 1]) {
          const point = we(0.88, side * 0.6);
          SWB.engine.line(pen, point.x - f * 0.12, point.y, point.x + f * 0.12, point.y);
        }
        pen.restore();
      } catch (err) {
        SWB.engine.reportIncident("render.drawFighterRaw.7", err);
      }
    if (J && J.tie && l && !c) {
      const Y = point.x + 0.35 * f + D * 1.1 + Math.sin(O / 200) * 0.05 * f;
      const _ = point.y + 0.8 * f + phys.oy * f * 0.35;
      pen.strokeStyle = COLORS.ink;
      pen.lineWidth = f * 0.2;
      pen.beginPath();
      pen.moveTo(point.x + 0.05 * f, point.y + 0.05 * f);
      pen.quadraticCurveTo(point.x + 0.3 * f + D * 0.3, point.y + 0.25 * f, Y, _);
      pen.stroke();
      pen.strokeStyle = J.tie;
      pen.lineWidth = f * 0.13;
      pen.beginPath();
      pen.moveTo(point.x + 0.05 * f, point.y + 0.05 * f);
      pen.quadraticCurveTo(point.x + 0.3 * f + D * 0.3, point.y + 0.25 * f, Y, _);
      pen.stroke();
    }
    if (look.mask && look.mask !== "m-aucun") {
      SWB.render.drawMask(pen, look.mask, S, P, x, O, l);
    }
    let X0 = 0;
    let Gr = 1;
    if (d && !c && (d.hR === "L" || d.hL === "L")) {
      const Y = d.hR === "L" ? 1 : -1;
      const _ = Y > 0 ? d.R : d.L;
      const ne = point.x + Y * V * f + Y * _.h[0] * f;
      const oe = point.y + 0.12 * f + _.h[1] * f;
      X0 = clamp(1 - (Math.hypot(ne - S, oe - P) - x * 1.3) / (x * 1), 0, 1);
      Gr = Y;
    }
    if (X0 > 0) {
      pen.save();
      pen.translate(S, P);
      pen.rotate(-Gr * 0.6 * X0);
      pen.translate(-S - Gr * x * 0.95 * X0, -P - x * 0.2 * X0);
    }
    if (J && J.xhat && !(look.mask && look.mask !== "m-aucun" && /^m-(pn|renne|ours|doc)/.test(look.mask))) {
      SWB.render.drawChristmasHat(
        pen,
        J.xhat,
        S,
        P,
        x,
        O,
        D,
        l,
        c,
        look.skinHead || DEFAULT_SKIN,
        !!(look.mask && look.mask !== "m-aucun"),
      );
    }
    if (
      J &&
      J.hhat &&
      !(
        look.mask &&
        look.mask !== "m-aucun" &&
        J.hhat !== "witch" &&
        J.hhat !== "scare" &&
        J.hhat !== "joker" &&
        J.hhat !== "illu" &&
        J.hhat !== "carte"
      )
    ) {
      SWB.render.drawHalloweenHat(pen, J.hhat, S, P, x, O, D, l, c, !!(look.mask && look.mask !== "m-aucun"));
    }
    if (
      !/^m-(dino|ninja)/.test(look.mask || "") &&
      look.head &&
      look.head !== "t-aucun" &&
      !(J && (J.mask || J.hood || J.xhat || J.hhat)) &&
      !(hoodie.up > 0.35)
    ) {
      SWB.render.drawHeadItem(pen, look.head, S, P, x, O, D, color, l && !c);
    }
    if (X0 > 0) {
      pen.restore();
    }
    if (angle) {
      pen.restore();
    }
    if (look.extra === "cape-abysses" && !c)
      try {
        if (look.abHood) {
          SWB.chests.drawAbyssHood(pen, S, P, x, f, O, l, "top");
        }
        SWB.chests.abyssCollar(pen, point, f, V, O, l);
      } catch (err) {
        SWB.engine.reportIncident("render.drawFighterRaw.8", err);
      }
    if (l && !c && look.mask !== "m-solstice") {
      SWB.wardrobe.maskEdgeCosmetic(pen, S, P, x, look.tierMask39);
    }
    if (look.mask === "m-solstice") {
      SWB.render.solarCosmetic(look.solar39).diadem37(pen, S, P, x, l);
    }
  };
  const trunkPose = {
    x: point.x,
    y: point.y,
    unit: f,
    hip: { x: point2.x - point.x, y: point2.y - point.y },
    wide: V * f,
  };
  const trunk = plates && SWB.render.plate(pen, plates, "trunk", PLATE_BOXES.trunk, trunkPose, "", onPlate(paintTrunk));
  const face =
    plates && SWB.render.plate(pen, plates, "head", PLATE_BOXES.head, headPose, headMood, onPlate(paintHead));
  /* Mecca-2099 : ce qui bouge dans sa carrosserie, posé sur les planches */
  const mecBody = { neck: point, hip: point2, u: f, front: l, side: c, wide: (V + 0.06) * f };
  const mecFace = () => {
    pen.save();
    if (angle) {
      pen.translate(point.x, point.y);
      pen.rotate(angle);
      pen.translate(-point.x, -point.y);
    }
    mecTint(look.mec);
    SWB.render.mecAliveHead(pen, S, P, x, {
      front: l,
      side: c,
      mood: SWB.render.expressionMood(rig, look, r, d),
      talking: !!(d?.say && l),
      shift: p ? clamp(g * h * 0.42, -0.07, 0.07) : 0,
      hurt: rig.hit || 0,
    });
    pen.restore();
  };
  const paintBody = () => {
    if (trunk) {
      const legsOutfit = J?.legsOf ? OUTFITS[J.legsOf] : J;
      if (legsOutfit?.fx) SWB.render.putOutfitLegs(pen, plates, legsOutfit, outfitFrame());
      SWB.render.putTrunk(pen, trunk, trunkPose);
    } else paintTrunk();
    if (mecWorn(look)) SWB.render.mecAliveTrunk(pen, { ...mecBody, path: pen3 });
    else if (d?.flex) SWB.emotes.drawTraps(pen, point, f, bodyCol, V);
    if (d?.tear && l) SWB.emotes.drawTear(pen, point, point2, f, d.tear, look.bodyCol || look.skinHead || DEFAULT_SKIN);
    paintOver();
    if (d?.chef && l) SWB.emotes.drawApron(pen, point, point2, f, V, d.chef);
    if (face) SWB.render.putPlate(pen, face, headPose);
    else paintHead();
    if (look.mec) mecFace();
    if (d?.chef) SWB.emotes.drawToque(pen, S, P, x, d.chef);
    if (streetHead && f > 16) SWB.render.streetAlive(pen, streetHead, S, P, f, O);
  };
  /* de dos, les bras passent derrière le corps : avec les planches, il suffit de poser le corps après eux */
  const bodyLast = !!(trunk && face && !l && !rig.torsoOnly2);
  if (d?.cut) {
    /* seulement le haut et le début de ses manches, pour l'emote qui le déchire */
    pen.clearRect(point.x - 9 * f, point.y - 9 * f, 18 * f, 18 * f);
    const sleeve = J?.rue
      ? STREET_STYLES[J.rue].sleeve?.color
      : J?.sleeve && J.sleeve !== "none"
        ? J.sleeveCol || J.top
        : null;
    if (sleeve)
      for (const [color, lineWidth] of [
        [COLORS.ink, 0.42],
        [sleeve, 0.33],
      ])
        for (const side of [-1, 1]) {
          pen.strokeStyle = color;
          pen.lineWidth = lineWidth * f;
          const x = point.x + side * (V - 0.06) * f;
          SWB.engine.line(pen, x, point.y + 0.2 * f, x + side * 0.26 * f, point.y + 0.42 * f);
        }
    paintTrunk();
    /* seul le haut se déchire : le pantalon reste sur lui */
    if (J?.pants && !J.dress && !J.skirt) pen.clearRect(point.x - 9 * f, point2.y + 0.2 * f, 18 * f, 9 * f);
    return;
  }
  if (trunk) {
    /* les contours gardés avec la planche suivent le boxeur, comme elle */
    const follow = (path, plate, pose) => {
      if (!path) return null;
      const moved = new Path2D();
      moved.addPath(path, SWB.render.plateMatrix(plate, pose));
      return moved;
    };
    A0 = follow(trunk.mark.skin, trunk, trunkPose);
    pen3 = follow(trunk.mark.top, trunk, trunkPose);
    if (face && !l && !rig.torsoOnly2) Te = follow(face.mark.hair, face, headPose);
  }
  if (!bodyLast) paintBody();

  if (rig.torsoOnly2) {
    rig.shoulderX = point.x;
    rig.shoulderY = point.y;
    if (!rig.rival && !A0 && !(J && J.top) && !G)
      for (const side of [-1, 1])
        $e(0.17 * f * F, point.x, point.y + 0.04 * f, point.x + side * 0.5 * f, point.y + 0.15 * f);
    return;
  }
  const paintArms = () => {
    const punchK = rig.punchK || 0;
    const punchSide = rig.punchSide || 0;
    const punchTarget = rig.punchTarget;
    pen.strokeStyle = COLORS.ink;
    pen.lineWidth = f * 0.17 * F;
    if (!A0 && !(J && J.top) && !G)
      for (const side of [-1, 1])
        $e(
          f * 0.17 * F,
          point.x,
          point.y + 0.04 * f,
          point.x + side * V * f,
          point.y + (0.12 + side * (transfer?.tilt || 0)) * f,
        );
    const Vd = !l && !c;
    const brush = { x: S, y: P, r: x * (look.mask && look.mask !== "m-aucun" ? 1.105 : 1.02) };
    const gloves = [];
    function zu() {
      const Y = (ce) => {
        const path = new Path2D();
        path.rect(-100000, -100000, 200000, 200000);
        path.addPath(ce);
        pen.clip(path, "evenodd");
      };
      const pen2 = new Path2D();
      pen2.arc(S, P, brush.r, 0, 2 * Math.PI);
      Y(pen2);
      if (look.mec) for (const part of SWB.render.mecHeadPaths(S, P, x)) Y(part);
      const pen4 = new Path2D();
      const oe = (G ? 0.36 : 0.135) * f * F;
      pen4.moveTo(point.x - oe, point.y - 0.12 * f);
      pen4.lineTo(point.x + oe, point.y - 0.12 * f);
      pen4.lineTo(point2.x + oe, point2.y + 0.28 * f);
      pen4.lineTo(point2.x - oe, point2.y + 0.28 * f);
      pen4.closePath();
      Y(pen4);
      if (Vd && Te)
        if (angle) {
          const path = new Path2D();
          path.addPath(
            Te,
            new DOMMatrix()
              .translate(point.x, point.y)
              .rotate((angle * 180) / Math.PI)
              .translate(-point.x, -point.y),
          );
          Y(path);
        } else Y(Te);
      if (A0) {
        Y(A0);
      }
      if (pen3) {
        Y(pen3);
      }
      if (ht && Vd) {
        const point = capeState.get(rig.phys || rig);
        if (point) {
          const Pe = pen.getTransform();
          const pen2 = new Path2D();
          for (let i = 0; i < CAPE_ROWS; i++) pen2.lineTo(point.x[i * CAPE_COLUMNS], point.y[i * CAPE_COLUMNS]);
          for (let Fe = CAPE_ROWS - 1; Fe >= 0; Fe--)
            pen2.lineTo(point.x[Fe * CAPE_COLUMNS + 2], point.y[Fe * CAPE_COLUMNS + 2]);
          pen2.closePath();
          pen.resetTransform();
          Y(pen2);
          pen.setTransform(Pe);
        }
      }
    }
    if (rig.hamA?.done && (!rig.hamA.m || rig.hamA.m !== game.vs?.my)) {
      rig.hamA = null;
    }
    const S0 = r && (r.id === "en-sentence" || r.id === "e-hemo-verdict" || r.id === "e-hemo-switch") ? r.id : null;
    const di = S0 ? game.vt - r.t0 : 0;
    const hammerPose = look.gfx === "hammer" && !c && d?.bare == null ? SWB.render.hammerPose(rig.hamA, game.t) : null;
    const Ga = l ? -1 : 1;
    /* Mecca-2099 : ses poings et son bouclier avancent une fois par image */
    const mec = look.mec && !c && !rig.torsoOnly2 ? SWB.render.mecStep(rig, SWB.render.mecGuarding(rig, r)) : null;
    /* de dos, il tient son bouclier de côté : on le voit dépasser */
    const mecShield = () => {
      mecTint(look.mec);
      if (l) SWB.render.mecShield(pen, rig, S + Ga * 0.3 * f, P + 0.98 * f, 1.18 * f, f);
      else SWB.render.mecShield(pen, rig, S + Ga * 0.78 * f, P + 0.66 * f, 1.3 * f, f);
    };
    if (mec?.shield && !l) mecShield();
    const Aa = {};
    let Po = null;
    const Qu =
      S0 === "en-sentence"
        ? di < HAMMER_TIMELINE.len
        : S0 === "e-hemo-verdict"
          ? di >= HAMMER_TIMELINE.vThrow
          : S0 === "e-hemo-switch";
    for (const Y of c
      ? [-c, c]
      : hammerPose && hammerPose.two && punchSide
        ? [punchSide, -punchSide]
        : d && d.top === "L"
          ? [1, -1]
          : [-1, 1]) {
      const point3 = { x: point.x + Y * V * f, y: point.y + (0.12 + Y * (transfer?.tilt || 0)) * f };
      let point4 = { x: point.x + Y * (V + 0.43) * f, y: point.y + 0.75 * f };
      let point5 = { x: S + Y * 0.62 * f, y: P + 0.2 * f };
      let ce = 0.34 * f;
      {
        const guardPose = SWB.render.guardPose(look.guard, Y, S, P, point, V, f, O);
        if (guardPose) {
          point5 = guardPose.gl;
          point4 = guardPose.el;
        } else if (A0 && !r) {
          const Oe = reducedMotion ? 0 : 0.027 * Math.sin(O / 440 + Y * 0.4);
          point4 = { x: point.x + Y * (V + 0.37) * f, y: point.y + (0.83 + Oe) * f };
          point5 = { x: S + Y * (0.66 + Oe * 0.35) * f, y: P + (0.215 + Oe + 0.045 * Y) * f };
        }
      }
      /* au vestiaire, les bras glissent d'une pose à l'autre */
      if (rig.softArms && !r) SWB.render.easeArms(rig.softArms, Y, point3, point5, point4, f, a);
      if (transfer && !hammerPose && !rig.stun) {
        point5.y += transfer.limp * f;
        point4.y += transfer.limp * f;
      }
      if (c) {
        const Re = Y === c;
        point5 = { x: S + c * (Re ? 0.72 : 0.98) * f, y: P + (Re ? 0.32 : 0.12) * f };
        point4 = { x: point.x + c * (Re ? 0.18 : 0.32) * f, y: point.y + (Re ? 0.82 : 0.72) * f };
      }
      const Pe =
        d &&
        !(r && String(r.id).startsWith("en-") && look.guard && look.guard !== "gd-classique" && (Y > 0 ? d.gR : d.gL))
          ? Y > 0
            ? d.R
            : d.L
          : null;
      const we = { x: point5.x, y: point5.y };
      const mecRest = mec && !Pe && { hand: we, elbow: { x: point4.x, y: point4.y } };
      if (Pe) {
        point5 = { x: point3.x + Y * Pe.h[0] * f, y: point3.y + Pe.h[1] * f };
        point4 = Pe.e
          ? { x: point3.x + Y * Pe.e[0] * f, y: point3.y + Pe.e[1] * f }
          : { x: (point3.x + point5.x) / 2 + Y * 0.28 * f, y: (point3.y + point5.y) / 2 + 0.12 * f };
        ce = 0.32 * f;
      }
      if (Pe && !c)
        try {
          const armIK = SWB.render.armIK(
            point3,
            point5,
            point4,
            f,
            point,
            point2,
            S,
            P,
            x,
            (d && (Y > 0 ? d.hR : d.hL)) || (r && EMOTE_HANDS[r.id] && EMOTE_HANDS[r.id][Y > 0 ? "R" : "L"]),
          );
          point5 = armIK.gl;
          point4 = armIK.el;
        } catch (err) {
          SWB.engine.reportIncident("render.drawFighterRaw.9", err);
        }
      else if (punchK > 0 && Y === punchSide && punchTarget) {
        const punchType = rig.punchType || "jab";
        const point = { x: point5.x, y: point5.y };
        const point2 = { x: lerp(point.x, punchTarget.x, 0.978), y: lerp(point.y, punchTarget.y, 0.978) };
        const Qe = punchK;
        const Ze = 1 - Qe;
        const Et = (point.x + point2.x) / 2;
        const Ut = (point.y + point2.y) / 2;
        const Wt =
          punchType === "hookL" || punchType === "hookR"
            ? { x: Et + Y * (rig.punchReturn ? 0.55 : 1.55) * f, y: Ut - 0.21 * f }
            : punchType === "upper"
              ? { x: Et + Y * 0.25 * f, y: Math.max(point.y, point2.y) + 1.3 * f }
              : { x: Et, y: Ut };
        point5 = {
          x: Ze * Ze * point.x + 2 * Ze * Qe * Wt.x + Qe * Qe * point2.x,
          y: Ze * Ze * point.y + 2 * Ze * Qe * Wt.y + Qe * Qe * point2.y,
        };
        const Kt = (point3.x + point5.x) / 2;
        const Sa = (point3.y + point5.y) / 2;
        const Ha =
          punchType === "hookL" || punchType === "hookR"
            ? { x: Kt + Y * 0.85 * f, y: Sa - 0.1 * f }
            : punchType === "upper"
              ? { x: Kt + Y * 0.3 * f, y: Sa + 0.6 * f }
              : { x: Kt, y: Sa };
        point4 = { x: lerp(point4.x, Ha.x, punchK), y: lerp(point4.y, Ha.y, punchK) };
        ce = lerp(0.34 * f, 0.22 * f, punchK);
        if (punchType === "upper") {
          const smoothPose = SWB.render.smoothPose(Qe / 0.29);
          const ratio = clamp((Qe - 0.29) / 0.71, 0, 1);
          const point22 = { x: point3.x + Y * 0.24 * f, y: point3.y + 0.54 * f };
          const point2 = { x: punchTarget.x + Y * 0.12 * f, y: punchTarget.y + 0.09 * f };
          if (rig.punchReturn) {
            point5 = SWB.render.mixPose(point, point2, SWB.render.smoothPose(Qe));
            point5.x += Y * 0.22 * f * Math.sin(Math.PI * Qe);
          } else {
            point5 = SWB.render.mixPose(point, point22, smoothPose);
            point5.x = lerp(point5.x, point2.x, SWB.render.smoothPose(ratio / 0.88));
            point5.y = lerp(point5.y, point2.y, ratio * ratio * (2.25 - 1.25 * ratio));
          }
          const smoothPose2 = rig.punchReturn ? SWB.render.smoothPose(Qe) : SWB.render.smoothPose(Qe / 0.37);
          const Ju = Math.max(0.56 * f, (point3.y - point5.y) * 0.57 + 0.22 * f);
          point4 = SWB.render.mixPose(
            point4,
            { x: point5.x + Y * (0.035 + 0.16 * (1 - Qe)) * f, y: point5.y + Ju },
            smoothPose2,
          );
          ce = f * (0.34 - 0.075 * Qe + 0.021 * Math.sin(Qe * Math.PI));
        }
      }
      if (hammerPose?.flight && !Pe && Y === punchSide) {
        const Re = Math.sin(punchK * Math.PI * 0.85);
        const Oe = rig.hamA.type === "upper" || rig.hamA.type === "jab";
        point5 = { x: we.x + Y * f * (Oe ? 0.16 : 0.68) * Re, y: we.y + f * (Oe ? 0.78 : -0.13) * Re };
        point4 = { x: lerp(point5.x, point3.x, 0.55) + Y * 0.32 * f, y: point3.y + 0.72 * f };
        ce = 0.34 * f;
      }
      if (
        hammerPose &&
        !hammerPose.plain &&
        !hammerPose.flight &&
        rig.hamA &&
        !Pe &&
        Y === punchSide &&
        !rig.hamA.feint
      ) {
        const hamA = rig.hamA;
        const Oe = game.t - hamA.t0;
        const _e = SWB.render.smoothPose(Oe / hamA.w) * (1 - SWB.render.smoothPose((Oe - hamA.w) / hamA.sk));
        if (_e > 0) {
          const type = hamA.type;
          const point =
            hamA.v && type === "upper"
              ? { x: Y * 0.55, y: 1.5 }
              : hamA.v && type === "hookR"
                ? { x: Y * 0.95, y: -0.12 }
                : type === "upper"
                  ? { x: Y * 0.3, y: 0.85 }
                  : type === "jab"
                    ? { x: Y * 0.2, y: -0.9 }
                    : { x: Y * 0.65, y: -0.45 };
          point5 = { x: point5.x + point.x * f * _e, y: point5.y + point.y * f * _e };
          point4 = { x: point4.x + point.x * f * _e * 0.5, y: point4.y + point.y * f * _e * 0.5 };
        }
      }
      let Fe = null;
      if (
        hammerPose &&
        !hammerPose.plain &&
        !hammerPose.flight &&
        rig.hamA &&
        !Pe &&
        Y === punchSide &&
        punchTarget &&
        !rig.hamA.feint &&
        punchK > 0
      ) {
        const hamA = rig.hamA;
        const clockPoseNotification = SWB.render.clockPoseNotification(hamA);
        const strike = clockPoseNotification.strike;
        const Qe = Y;
        if (hamA.type === "upper") {
          const smoothPose2 = clockPoseNotification.wind * (1 - clockPoseNotification.returning);
          const smoothPose = SWB.render.smoothPose((strike - 0.05) / 0.95);
          const point = { x: point3.x + Qe * (hamA.v ? 0.64 : 0.43) * f, y: point3.y + (hamA.v ? 0.64 : 0.36) * f };
          const point2 = { x: punchTarget.x + Qe * 0.12 * f, y: punchTarget.y + 0.72 * f };
          point5 = SWB.render.mixPose(we, SWB.render.mixPose(point, point2, smoothPose), smoothPose2);
          point5.x += Qe * Math.sin(smoothPose * Math.PI) * f * (hamA.v ? 0.44 : 0.24) * smoothPose2;
          point4 = SWB.render.mixPose(
            point4,
            {
              x: lerp(point3.x, point5.x, 0.55) + Qe * 0.29 * f,
              y: Math.max(point5.y + 0.44 * f, lerp(point3.y, point5.y, 0.36) + 0.24 * f),
            },
            smoothPose2,
          );
        }
        if (hamA.type === "jab" && !hamA.v) {
          const smoothPose = SWB.render.smoothPose((clockPoseNotification.progress - 0.25) / 0.75);
          point5.x = lerp(point5.x, we.x + Qe * 0.12 * f, smoothPose);
          point5.y = lerp(point5.y, we.y - 0.44 * f, smoothPose);
          point4.x = lerp(point4.x, point3.x + Qe * 0.3 * f, smoothPose);
          point4.y = lerp(point4.y, point3.y + 0.25 * f, smoothPose);
        } else if (hammerPose.h) {
          const poseAngle = SWB.render.poseAngle(hamA.type, hamA.v, Qe, clockPoseNotification);
          const Et = f * 0.78 * clamp(ce / (0.34 * f), 0.55, 1.2);
          const Ut = hammerPose.pom ? -0.36 : 1.12;
          const smoothPose = SWB.render.smoothPose((strike - 0.44) / 0.56);
          const point = SWB.wardrobe.zonesHammer(0, 0, poseAngle, Et).point(Ut);
          const Sa = punchTarget.x - point.x;
          const Ha = punchTarget.y - point.y;
          const eo = smoothPose * (1 - clockPoseNotification.returning);
          point5.x = lerp(point5.x, Sa, eo);
          point5.y = lerp(point5.y, Ha, eo);
          point4.x = lerp(point4.x, lerp(point3.x, point5.x, 0.5) + Qe * f * (hamA.type === "upper" ? 0.31 : 0.49), eo);
          point4.y = lerp(point4.y, lerp(point3.y, point5.y, 0.5) + (hamA.type === "upper" ? 0.55 : 0.1) * f, eo);
          Fe = { angle: poseAngle, z: clockPoseNotification };
        }
      }
      if (
        hammerPose &&
        hammerPose.two &&
        Po &&
        !Pe &&
        Y === -punchSide &&
        rig.hamA &&
        game.t - rig.hamA.t0 < rig.hamA.w + rig.hamA.sk + rig.hamA.fl
      ) {
        const smoothPose =
          SWB.render.smoothPose((game.t - rig.hamA.t0) / (0.82 * rig.hamA.w)) *
          (1 - SWB.render.smoothPose((game.t - rig.hamA.t0 - rig.hamA.w - rig.hamA.sk) / rig.hamA.fl));
        const point = point5;
        const point2 = point4;
        point5 = SWB.wardrobe.zonesHammer(Po.x, Po.y, Po.a, Po.s).point(-0.31);
        point4 = { x: (point3.x + point5.x) / 2 + Y * 0.12 * f, y: (point3.y + point5.y) / 2 + 0.42 * f };
        point5 = SWB.render.mixPose(point, point5, smoothPose);
        point4 = SWB.render.mixPose(point2, point4, smoothPose);
        ce = lerp(ce, Po.gr * 0.92, smoothPose);
      }
      if (rig.target452?.[Y]?.m) {
        const point2 = rig.target452[Y];
        const smoothPose = point2.m;
        point5 = SWB.render.mixPose(point5, point2, smoothPose);
        const _e = point2.y < point3.y ? Math.max(point5.y + 0.41 * f, point3.y + 0.16 * f) : point3.y + 0.65 * f;
        point4 = SWB.render.mixPose(point4, { x: point3.x + Y * 0.38 * f, y: _e }, smoothPose);
        ce = lerp(ce, point2.r * f, smoothPose);
      }
      let Gt = null;
      let W = 0;
      if ((Pe && d ? (Y > 0 ? d.hR : d.hL) : null) === "L" && !c) {
        const distance = Math.hypot(point5.x - S, point5.y - P);
        W = clamp(1 - (distance - x * 1.3) / (x * 1), 0, 1);
        if (W > 0) {
          const _e = ce / 0.44;
          const Qe = { x: S + Y * x * 0.12, y: P - x * 0.38 + 0.17 * _e };
          point5 = { x: lerp(point5.x, Qe.x, W), y: lerp(point5.y, Qe.y - 0.5 * _e * 0.72, W) };
          Gt = -Math.PI / 2;
          try {
            point4 = SWB.render.armIK(point3, point5, point4, f, point, point2, S, P, x, "L").el;
          } catch (err) {
            SWB.engine.reportIncident("render.drawFighterRaw.10", err);
          }
        }
      }
      let se = null;
      if (!Pe && punchK > 0.02 && Y === punchSide && punchTarget && look.gfx === "farceur" && !rig.fake31) {
        hemoGlovePass = !!look.ghemo;
        const Re = punchTarget.x - we.x;
        const Oe = punchTarget.y - we.y;
        const distance = Math.hypot(Re, Oe) || 1;
        const dirA = { x: Re / distance, y: Oe / distance };
        const punchR = rig.punchR || f * 0.3;
        const punchType = rig.punchType || "hook";
        const point = { x: we.x + Re * 0.9 * 0.25, y: we.y + Oe * 0.9 * 0.25 };
        const smoothPose = SWB.render.smoothPose((punchK - 0.035) / 0.17);
        let point2, Sa;
        if (punchType === "upper") {
          point2 = { x: 0, y: -1 };
          Sa = { x: punchTarget.x, y: punchTarget.y + punchR * 1.05 };
        } else if (punchType === "jab") {
          point2 = { x: 0, y: 1 };
          Sa = { x: punchTarget.x, y: punchTarget.y - punchR * 0.2 };
        } else {
          const fi = punchType === "hookL" ? -1 : punchType === "hookR" ? 1 : Y;
          point2 = { x: -fi * 0.97, y: 0.22 };
          Sa = { x: punchTarget.x + fi * punchR * 1.1, y: punchTarget.y + punchR * 0.05 };
        }
        const gap = punchR * 2.1;
        const eo = { x: Sa.x - point2.x * gap, y: Sa.y - point2.y * gap };
        se = {
          pA: point,
          pB: eo,
          dirA: dirA,
          dir: point2,
          open: smoothPose,
          emerge: clamp((punchK - 0.25) / 0.75, 0, 1),
          gap: gap,
          R: punchR,
        };
        const smoothPose2 = SWB.render.smoothPose(punchK / 0.25);
        point5 = SWB.render.mixPose(we, point, smoothPose2);
        point4 = SWB.render.mixPose(
          point4,
          { x: lerp(point3.x, point.x, 0.5) + Y * 0.32 * f, y: lerp(point3.y, point.y, 0.5) + 0.28 * f },
          smoothPose2,
        );
        ce = f * 0.34 * (1 - 0.82 * SWB.render.smoothPose((punchK - 0.14) / 0.11));
      }
      if (rig === game.player && !Pe && !c && Y === punchSide && rig.hamA?.m) {
        /* feinte avancée : le bras glisse de l'endroit où il était vers le nouveau geste */
        const attack = rig.hamA.m;
        const rest = attack.fromArm ? 1 - SWB.render.smoothPose((game.t - attack.t0) / 140) : 0;
        if (rest > 0) {
          point5 = SWB.render.mixPose(point5, attack.fromArm.glove, rest);
          point4 = SWB.render.mixPose(point4, attack.fromArm.elbow, rest);
          ce = lerp(ce, attack.fromArm.size, rest);
        }
        attack.arm = { glove: point5, elbow: point4, size: ce };
      }
      if (mecRest) {
        const arm = SWB.render.mecArmPose(rig, Y, mecRest, f, Y === Ga ? mec.shield : 0);
        if (arm) {
          [point5, point4] = [arm.hand, arm.elbow];
          ce = 0.34 * f;
        }
      }
      const mecGone = !!mecRest && SWB.render.mecAway(rig, Y);
      let angle = Math.atan2(point5.y - point4.y, point5.x - point4.x);
      let ue = Pe && Pe.w ? Pe.w * Y : 0;
      let de = { x: point5.x - Math.cos(angle) * ce * 0.72, y: point5.y - Math.sin(angle) * ce * 0.72 };
      if (Gt != null) {
        const Re = ce / 0.44;
        const point = { x: S + Y * x * 0.12, y: P - x * 0.38 + 0.17 * Re };
        de = { x: lerp(de.x, point.x, W), y: lerp(de.y, point.y, W) };
        const _e = angle + ue;
        ue = 0;
        angle = _e + (((Gt - _e + Math.PI * 3) % (Math.PI * 2)) - Math.PI) * W;
      }
      if (ue) {
        point5 = { x: de.x + Math.cos(angle + ue) * ce * 0.72, y: de.y + Math.sin(angle + ue) * ce * 0.72 };
      }
      const De = !!(Pe && d && d.bk && d.bk.includes(Y > 0 ? "R" : "L"));
      const Ne = !c && (l ? De : !De);
      pen.save();
      if (Ne && !bodyLast) {
        zu();
      }
      if (d?.phone && Y < 0) SWB.emotes.phoneUnderArm(pen, d.phone, point3, f, Y);
      $e(f * 0.17 * F, point3.x, point3.y, point4.x, point4.y, de.x, de.y);
      if (mecWorn(look)) {
        const arm = { shoulder: point3, elbow: point4, hand: point5, wrist: de, u: f, side: Y, away: mecGone };
        SWB.render.mecArm(pen, arm);
      }
      if (!J?.top && !G && !c) {
        pen.save();
        pen.strokeStyle = "#a0bde52e";
        pen.lineWidth = 0.031 * f;
        SWB.engine.line(pen, point4.x, point4.y - 0.04 * f, de.x, de.y);
        pen.restore();
      }
      if (J && J.fx === "carte")
        try {
          SWB.render.cardArm(pen, point3, point4, de, f, O, Y, l && !c);
        } catch (err) {
          SWB.engine.reportIncident("render.drawFighterRaw.11", err);
        }
      if (J?.rue && !J.topless) {
        SWB.render.drawStreetSleeve(pen, STREET_STYLES[J.rue], l || c ? Y : -Y, point3, point4, point5, f);
        pen.strokeStyle = COLORS.ink;
        pen.lineWidth = f * 0.17 * F;
      }
      if (J && J.sleeve && J.sleeve !== "none") {
        const Re = f * (J.puffer ? 0.42 : J.sleeve === "puff" ? 0.36 : 0.3) * Math.max(1, F * 0.9);
        const Oe =
          J.sleeve === "short" || J.sleeve === "puff"
            ? [
                point3.x,
                point3.y,
                lerp(point3.x, point4.x, J.sleeve === "puff" ? 0.4 : 0.55),
                lerp(point3.y, point4.y, J.sleeve === "puff" ? 0.4 : 0.55),
              ]
            : J.sleeve === "three"
              ? [point3.x, point3.y, point4.x, point4.y, lerp(point4.x, point5.x, 0.45), lerp(point4.y, point5.y, 0.45)]
              : [point3.x, point3.y, point4.x, point4.y, lerp(point4.x, point5.x, 0.7), lerp(point4.y, point5.y, 0.7)];
        pen.strokeStyle = COLORS.ink;
        pen.lineWidth = Re + f * 0.08;
        SWB.engine.line(pen, ...Oe);
        pen.strokeStyle = J.sleeveCol || J.top;
        pen.lineWidth = J.sleeveCol ? Re * 0.55 : Re;
        SWB.engine.line(pen, ...Oe);
        SWB.combat.drawSleeve(pen, J, point3, Oe, Re);
        SWB.render.shoulderLuxe(pen, J, point3, point4, point5, Re, Y, O);
        if (J.cuffc) {
          const count = Oe.length;
          const Qe = Oe[count - 2];
          const Ze = Oe[count - 1];
          const angle = Math.atan2(Ze - Oe[count - 3], Qe - Oe[count - 4]);
          const Ut = -Math.sin(angle) * Re * 0.62;
          const Wt = Math.cos(angle) * Re * 0.62;
          pen.lineCap = "round";
          pen.strokeStyle = COLORS.ink;
          pen.lineWidth = f * 0.2;
          SWB.engine.line(pen, Qe - Ut, Ze - Wt, Qe + Ut, Ze + Wt);
          pen.strokeStyle = J.cuffc;
          pen.lineWidth = f * 0.13;
          SWB.engine.line(pen, Qe - Ut, Ze - Wt, Qe + Ut, Ze + Wt);
          pen.lineCap = "butt";
          if (J.fx === "mort") {
            pen.fillStyle = "#e0102a";
            for (const Kt of [0.12, 0.22]) {
              pen.beginPath();
              pen.arc(
                Qe - Math.cos(angle) * f * Kt + Ut * 0.45,
                Ze - Math.sin(angle) * f * Kt + Wt * 0.45,
                f * 0.03,
                0,
                Math.PI * 2,
              );
              pen.fill();
            }
          }
        }
        if (J.bones) {
          pen.strokeStyle = J.bones;
          pen.lineWidth = f * 0.06;
          SWB.engine.line(pen, ...Oe);
        }
        if (J.puffer) {
          pen.strokeStyle = "rgba(0,0,0,0.25)";
          pen.lineWidth = f * 0.03;
          const lerp2 = lerp(point3.x, point4.x, 0.5);
          const lerp3 = lerp(point3.y, point4.y, 0.5);
          SWB.engine.line(pen, lerp2 - Re * 0.4, lerp3 - Re * 0.1, lerp2 + Re * 0.4, lerp3 + Re * 0.1);
        }
        pen.strokeStyle = COLORS.ink;
        pen.lineWidth = f * 0.17 * F;
      }
      if (G && !(J && J.sleeve && J.sleeve !== "none")) {
        pen.fillStyle = bodyCol;
        if ($) {
          $e(0.275 * f, point3.x, point3.y, point4.x, point4.y);
          pen.fillStyle = bodyCol;
        } else {
          if (G) {
            pen.strokeStyle = COLORS.ink;
            pen.lineWidth = Math.max(1.5, f * 0.04);
            pen.beginPath();
            pen.ellipse(
              lerp(point3.x, point4.x, 0.5),
              lerp(point3.y, point4.y, 0.5),
              f * 0.24,
              f * 0.17,
              Math.atan2(point4.y - point3.y, point4.x - point3.x),
              0,
              Math.PI * 2,
            );
            pen.fill();
            pen.stroke();
            pen.beginPath();
            pen.arc(point3.x, point3.y, f * 0.2, 0, Math.PI * 2);
            pen.fill();
            pen.stroke();
            pen.lineWidth = f * 0.17 * F;
          }
        }
        pen.beginPath();
        pen.ellipse(
          lerp(point3.x, point4.x, 0.5),
          lerp(point3.y, point4.y, 0.5),
          f * 0.2,
          f * 0.14,
          Math.atan2(point4.y - point3.y, point4.x - point3.x),
          0,
          Math.PI * 2,
        );
        pen.fill();
        pen.beginPath();
        pen.arc(point3.x, point3.y, f * 0.17, 0, Math.PI * 2);
        pen.fill();
      }
      if (d?.flex && !look.mec) SWB.emotes.drawPump(pen, point3, point4, de, f, bodyCol, d.flex, Y);
      if (
        se &&
        (SWB.render.drawPortal(pen, se.pA, se.dirA, f, se.open, O, 0),
        SWB.render.drawPortal(pen, se.pB, se.dir, se.R * 2.1, SWB.render.smoothPose((punchK - 0.135) / 0.16), O, 1),
        punchK > 0.25)
      ) {
        const Re = se.R * 0.64 * (0.16 + 0.84 * SWB.render.smoothPose(se.emerge / 0.32));
        const Oe = se.gap * SWB.render.smoothPose(se.emerge);
        ce = Re;
        point5 = { x: se.pB.x + se.dir.x * Oe, y: se.pB.y + se.dir.y * Oe };
        angle = Math.atan2(se.dir.y, se.dir.x);
        de = { x: point5.x - Math.cos(angle) * ce * 0.72, y: point5.y - Math.sin(angle) * ce * 0.72 };
        pen.save();
        pen.lineCap = "round";
        pen.strokeStyle = COLORS.ink;
        pen.lineWidth = se.R * 0.36;
        SWB.engine.line(pen, se.pB.x, se.pB.y, de.x, de.y);
        if (J && J.sleeve && J.sleeve !== "none" && J.sleeve !== "short" && J.sleeve !== "puff") {
          pen.strokeStyle = J.sleeveCol || J.top;
          pen.lineWidth = se.R * 0.46;
          SWB.engine.line(pen, se.pB.x, se.pB.y, lerp(se.pB.x, de.x, 0.6), lerp(se.pB.y, de.y, 0.6));
        }
        pen.restore();
      }
      if (se) {
        pen.globalAlpha *=
          punchK > 0.25 ? SWB.render.smoothPose(se.emerge / 0.18) : 1 - SWB.render.smoothPose((punchK - 0.16) / 0.09);
      }
      const st = Pe
        ? (d && (Y > 0 ? d.hR : d.hL)) || (r && EMOTE_HANDS[r.id] && EMOTE_HANDS[r.id][Y > 0 ? "R" : "L"])
        : null;
      if (rig.dbg) {
        (rig.dbg.arms = rig.dbg.arms || {})[Y] = {
          sh: { ...point3 },
          el: { ...point4 },
          wr: { ...de },
          gl: { ...point5 },
          shape: st || "poing",
        };
      }
      /* une emote peut demander où sont les mains, ou glisser un objet sous le gant */
      if (d?.marks) Object.assign(d.marks, { hip: point2, neck: point, [Y]: { x: point5.x, y: point5.y, r: ce } });
      if (d?.grip) d.grip(pen, Y, point5, angle + ue, ce);
      const Dt = Pe && d && (Y > 0 ? d.pR : d.pL);
      const pose = st && st !== "poing" ? st : "glove";
      if (Dt === "bell") {
        SWB.emotes.drawBellProp(pen, point5, angle + ue, ce, f, O);
      } else if (Dt === "bucket") {
        SWB.emotes.drawBucketProp(pen, point5, ce, f, O);
      } else {
        if (Dt === "scythe") {
          SWB.render.drawScythe(
            pen,
            point5.x + Y * f * 0.1,
            point5.y + f * 1.9,
            point5.x - Y * f * 0.05,
            point5.y - f * 1.75,
            f,
            O,
            true,
          );
        }
      }
      if (
        (hammerPose || S0) &&
        ((Aa[Y] = { x: point5.x, y: point5.y, gr: ce }),
        S0 && (hammerGrip = Aa),
        (hammerPose && hammerPose.h ? (hammerPose.h > 0 ? Ga : -Ga) : 0) === Y && !Dt && !Qu)
      ) {
        const Oe = -Math.PI / 2 + Y * 0.45;
        let _e = Oe;
        if (!hammerPose.plain && punchK > 0 && Y === punchSide && punchTarget) {
          const hamA = rig.hamA;
          const punchType = rig.punchType || "jab";
          const angle = Math.atan2(punchTarget.y - point5.y, punchTarget.x - point5.x);
          const Ut =
            punchType === "upper"
              ? Math.PI / 2 + Y * 0.55
              : punchType === "jab"
                ? -Math.PI / 2 - Y * 0.3
                : -Math.PI / 2 + Y * 1.3;
          const Wt = hamA && hamA.v;
          const Kt =
            Wt && punchType === "hookR"
              ? -Math.PI / 2 + Y * 1.85
              : Wt && punchType === "upper"
                ? Math.PI / 2 + Y * 0.15
                : hammerPose.pom
                  ? angle + Math.PI - Y * 0.35
                  : Ut;
          const Sa = hammerPose.pom ? angle + Math.PI : angle;
          const ratio = clamp(hamA ? (game.t - hamA.t0) / hamA.w : punchK / 0.12, 0, 1);
          const ratio2 = clamp((punchK - 0.12) / 0.88, 0, 1);
          _e = Fe ? Fe.angle : lerpAngle(lerpAngle(Oe, Kt, ratio), Sa, easeInQuad(ratio2));
          if (Fe && !rig.punchReturn) {
            SWB.render.poseArc(pen, point5, _e, f * 0.78 * clamp(ce / (0.34 * f), 0.55, 1.2), Fe.z.strike, Y);
          }
          Po = {
            x: point5.x,
            y: point5.y,
            a: _e,
            s: f * 0.78 * clamp(ce / (0.34 * f), 0.55, 1.2),
            gr: ce,
            sk: ratio2,
            cw: ratio,
            back: rig.punchReturn,
          };
        }
        try {
          SWB.render.drawHammer(pen, point5.x, point5.y, _e, f * 0.78 * clamp(ce / (0.34 * f), 0.55, 1.2), O, {
            ph: Y * 0.3,
          });
        } catch (err) {
          SWB.engine.reportIncident("render.drawFighterRaw.12", err);
        }
        if (Po && Y === punchSide)
          try {
            SWB.render.hammerVariantFx(pen, hammerPose, Po, rig.hamA, f, O);
          } catch (err) {
            SWB.engine.reportIncident("render.drawFighterRaw.13", err);
          }
      }
      /* une main qui vient de quitter son gant */
      const worn = d?.bare?.includes(Y > 0 ? "R" : "L") ? d.bareLook : look;
      const place = d?.phone && { wrist: de, at: point5, angle: angle + ue, size: ce, u: f, out: Y };
      if (mecGone) {
        const floor = rig === game.player && game.mode !== "menu" ? null : I;
        if (!rig.twin && mecWorn(look)) SWB.render.mecThrow(pen, rig, Y, point5, angle, f, ce, floor);
      } else if (
        !(mec && Y === Ga && mec.shield > 0.5) &&
        !(place && SWB.emotes.phoneHand(pen, d, Y > 0 ? "R" : "L", place)) &&
        !SWB.render.gloveGestureStudio(
          pen,
          rig,
          worn,
          Y,
          pose,
          de,
          point5,
          ce,
          angle + ue,
          pose === "L" && W > 0.5 ? (l ? 1 : -1) : l ? -Y : Y,
          punchK,
          { hip: point2, u: f, busy: !!Pe },
        )
      ) {
        if (pose !== "glove") {
          SWB.render.drawHandShape(
            pen,
            de,
            angle + ue,
            ce,
            worn,
            pose === "L" && W > 0.5 ? (l ? 1 : -1) : l ? -Y : Y,
            pose,
            ["bare", "wrap", "knuckle", "mitten", "daily", "potele"].includes(worn.gtype) ||
              !/^#/.test(worn.gloves || "")
              ? null
              : worn.gloves,
          );
        } else if (Pe && ["bare", "wrap", "knuckle", "mitten", "daily", "potele"].includes(worn.gtype)) {
          SWB.render.drawEmoHand(
            pen,
            point5,
            ue ? { x: de.x - Math.cos(angle + ue) * ce, y: de.y - Math.sin(angle + ue) * ce } : point4,
            ce,
            worn,
            O,
            l ? -Y : Y,
            "fist",
          );
        } else {
          const strong = game.game === "vs" && (rig.twin || rig) === game.player && Y === stanceSign(save.hand, l);
          if (plates) {
            const put = () => SWB.render.gloveOn(pen, rig, "glove", ...at, worn, Y, turn, { strong });
            const at = [point5.x, point5.y, ce];
            const turn = angle;
            put();
            if (bodyLast) gloves.push(put);
          } else {
            if (strong) SWB.combat.drawHandGlow(pen, point5.x, point5.y, ce);
            SWB.render.drawPlayerGlove(pen, point5.x, point5.y, ce * (Pe ? 0.95 : 1), worn, O, Y, angle + ue);
          }
          if (worn.gid === "g-reflex") {
            SWB.render.drawReflexGlove(pen, point5, ce, rig, Y, O, f);
          }
        }
      }
      pen.restore();
      pen.strokeStyle = COLORS.ink;
      pen.lineWidth = f * 0.17 * F;
    }
    if (mec?.shield && l) mecShield();
    /* de dos, sans planche, ses épaules passaient sur le bord de la coque */
    if (Vd && pen3 && !bodyLast && mecWorn(look)) {
      SWB.render.mecEdge(pen, pen3, f);
    }
    if (bodyLast) {
      paintBody();
      /* une grosse coiffure, un chapeau ou une capuche passe derrière les gants, jamais devant */
      const bare =
        look.hair === "rase" &&
        look.head === "t-aucun" &&
        look.mask === "m-aucun" &&
        !(hoodie.up > 0 || J?.hhat || ht || streetHead);
      if (gloves.length && !bare) {
        pen.save();
        zu();
        for (const put of gloves) put();
        pen.restore();
      }
    }
    if (S0 === "e-hemo-switch" && Aa[1] && Aa[-1])
      try {
        const _ = Math.floor(di / 140);
        const ne = (di % 140) / 140;
        const oe = _ % 2 ? -1 : 1;
        const point = Aa[oe];
        const point2 = Aa[-oe];
        const we = ne * ne * (3 - 2 * ne);
        const Fe = { x: (point.x + point2.x) / 2, y: Math.min(point.y, point2.y) - 0.55 * f };
        SWB.render.hammerFlight(
          pen,
          point,
          point2,
          Fe,
          we,
          f * 0.78,
          f * 0.78,
          O,
          -Math.PI / 2 + (oe > 0 ? -1 : 1) * 0.5 + we * Math.PI * (oe > 0 ? 1 : -1),
          true,
        );
      } catch (err) {
        SWB.engine.reportIncident("render.drawFighterRaw.14", err);
      }
    if (hammerPose?.flight && !r) {
      SWB.wardrobe.sparkHammer(pen, rig, S, P, x, l);
      SWB.wardrobe.flyingHammer(pen, rig, Aa, Ga, f, O, I);
    }
    if (hammerPose && (hammerPose.air || hammerPose.thr))
      try {
        const Y = f * 0.78;
        const hamA = rig.hamA;
        if (hammerPose.air) SWB.render.posePass(pen, hammerPose, Aa, Ga, f, Y, O, hamA.type, hamA.v);
        else if (hamA && hamA.tg) {
          const ne = { x: hamA.tg.x, y: hamA.tg.y - 0.6160000000000001 * Y };
          if (hammerPose.thr === "out") {
            if (!hamA.rel && Aa[-Ga]) {
              hamA.rel = { x: Aa[-Ga].x, y: Aa[-Ga].y };
            }
            const rel = hamA.rel || Aa[-Ga] || hamA.tg;
            const ce = hammerPose.k;
            const Pe = { x: (rel.x + hamA.tg.x) / 2, y: Math.min(rel.y, hamA.tg.y) - 0.9 * f };
            SWB.render.hammerFlight(
              pen,
              rel,
              ne,
              Pe,
              ce,
              Y,
              Y * 0.55,
              O,
              lerp(-Math.PI / 2 - Ga * 0.45, Math.PI * 2.5, ce),
            );
            if (ce > 0.8) {
              const we = (ce - 0.8) / 0.2;
              pen.save();
              pen.globalAlpha = 1 - we;
              pen.strokeStyle = "#ff2a3a";
              pen.shadowColor = "#ff1a2a";
              pen.shadowBlur = f * 0.4;
              pen.lineWidth = Math.max(1.5, f * 0.08);
              pen.beginPath();
              pen.arc(hamA.tg.x, hamA.tg.y, f * (0.3 + 0.7 * we), 0, Math.PI * 2);
              pen.stroke();
              pen.restore();
            }
          } else {
            const point = Aa[Ga];
            if (point) {
              const ce = hammerPose.k;
              const Pe = ce * ce * (3 - 2 * ce);
              const we = { x: hamA.tg.x + Ga * 2.6 * f, y: (hamA.tg.y + point.y) / 2 - 0.7 * f };
              SWB.render.hammerFlight(
                pen,
                ne,
                point,
                we,
                Pe,
                Y * 0.55,
                Y,
                O,
                lerp(Math.PI * 2.5, Math.PI * 5.5 + Ga * 0.45, Pe),
              );
            }
          }
        }
      } catch (err) {
        SWB.engine.reportIncident("render.drawFighterRaw.15", err);
      }
  };
  paintArms();
  soulGlow = rig === game.player && game.mode !== "menu" ? (game.souls || 0) / 12 : rig.__souls || 0;
  if (look.aura) {
    pen.save();
    try {
      pen.globalAlpha *= 0.78;
      SWB.render.drawAuraFx(pen, look.aura, lerp2, X, H, ae, O, false);
    } finally {
      pen.restore();
    }
  }
  if (rig.stun)
    for (let i = 0; i < 3; i++) {
      const _ = O / 180 + (i * Math.PI * 2) / 3;
      pen.fillStyle = COLORS.gold;
      SWB.engine.circle(pen, S + Math.cos(_) * x * 1.3, P - x * 1.5 + Math.sin(_) * x * 0.35, x * 0.14);
      pen.fill();
    }
};

SWB.render.clearsStrike = function (player, attack) {
  const [s, n, , , a = 0] = STANCE_OFFSETS[player.stance] || STANCE_OFFSETS.center;
  const l = 0.5;
  const r = 0.46;
  switch (attack) {
    case ATTACKS.jab:
      return n - l > r;
    case ATTACKS.hookL:
      return s - l > r;
    case ATTACKS.hookR:
      return s + l < -r;
    case ATTACKS.upper:
      return a > l + r;
    default:
      return false;
  }
};

SWB.render.easeArms = function (arms, side, shoulder, glove, elbow, unit, elapsed) {
  const speed = reducedMotion ? 1 : 1 - Math.exp(-(elapsed || 16) / 60);
  for (const [name, point] of [
    ["glove" + side, glove],
    ["elbow" + side, elbow],
  ]) {
    const x = (point.x - shoulder.x) / unit;
    const y = (point.y - shoulder.y) / unit;
    const kept = (arms[name] ||= { x, y });
    kept.x = lerp(kept.x, x, speed);
    kept.y = lerp(kept.y, y, speed);
    point.x = shoulder.x + kept.x * unit;
    point.y = shoulder.y + kept.y * unit;
  }
};

SWB.render.stepStance = function (e, t, s, n, a = false) {
  const stanceOffset = STANCE_OFFSETS[t];
  const r =
    1 -
    Math.exp(
      (-n *
        (t !== "center" && (a || (e === game.player && game.game === "vs" && game.vs?.playerStep?.weak)) ? 0.6 : 1)) /
        40,
    );
  const frontView = t === "back" && e.frontView;
  e.ox = lerp(e.ox, stanceOffset[0] * s, r);
  e.oy = lerp(e.oy, (frontView ? -0.15 : stanceOffset[1]) * s, r);
  e.sc = lerp(e.sc, frontView ? 2 - stanceOffset[2] : stanceOffset[2], r);
  e.sq = lerp(e.sq, stanceOffset[3], r);
};

SWB.render.stumble = function (e, lastBlow) {
  const ratio = clamp(e / 650, 0, 1);
  const side = lastBlow === "hookR" ? -1 : 1;
  const a = Math.sin(Math.PI * ratio);
  const l = Math.sin(2 * Math.PI * ratio);
  const r = lastBlow === "upper" ? 0.43 : lastBlow === "jab" ? 0.08 : 0;
  return {
    side: side,
    step: Math.abs(l) * a,
    lean: side * (l * 0.24 + a * 0.16),
    angle: side * (l * 0.135 + a * (lastBlow ? 0.105 : 0.06)),
    bend: 0.6 * ratio * ratio - r * Math.sin(Math.PI * Math.min(1, ratio * 2)),
    drop: ratio * ratio,
  };
};

let laughClock = -1;
let soulGlow = 0;

const EMOTE_HANDS = {
  "e-salut": { R: "ouverte" },
  "e-bravo": { R: "ouverte", L: "ouverte" },
  "e-dab": { R: "index", L: "plate" },
  "e-chut": { R: "index" },
  "e-violon": { R: "v", L: "griffe" },
  "e-radar": { R: "plate" },
  "e-rire": { R: "ouverte", L: "ouverte" },
  "e-facile": { R: "ouverte", L: "ouverte" },
  "e-dodo": { R: "plate", L: "plate" },
  "e-sieste": { R: "plate", L: "plate" },
  "e-pet": { R: "plate" },
  "e-regarde": { R: "ouverte", L: "plate" },
  "e-blabla": { R: "plate" },
  "e-viens": { R: "griffe", L: "griffe" },
  "e-tomate": { R: "griffe" },
  "e-etirement": { R: "ouverte", L: "ouverte" },
  "e-scuba": { R: "plate", L: "plate" },
};

const BODY_SCALES = { "z-petit": 0.86, "z-moyen": 1, "z-grand": 1.14 };
const CAPE_ROWS = 7;
const CAPE_COLUMNS = 3;
