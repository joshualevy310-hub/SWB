/* La rue et les ennemis du mode Urbain */

SWB.render.tomatoStart = function (fight, t) {
  if (SWB.engine.crowdOn()) {
    fight.tom = { t0: game.vt + 900, me: t, list: [], splat: [], next: 0 };
  }
};

SWB.render.drawTomatoes = function () {
  const fight = game.vs;
  const tom = fight && fight.tom;
  if (
    !tom ||
    game.game !== "vs" ||
    (game.mode !== "over" && game.mode !== "play") ||
    (game.mode === "over" && !game.overFn)
  )
    return;
  const s = game.vt;
  if (s < tom.t0) return;
  /* le perdant est aspiré par un trou ou un tourbillon : il n'y a plus personne à viser */
  const emo = game.player.emo;
  const pull = emo?.win && { "e-hemo-trou": blackHolePull, "e-obs-tourbillon": vortexPull }[emo.id];
  if (pull && pull(s - emo.t0) > 0) return;
  const n =
    game.koCam > 0 && !tom.me && fight.koAnc
      ? (() => {
          const d = 1 + 0.12 * game.koCam;
          const koAnc = fight.koAnc;
          return (point) => ({
            x: koAnc.x + (point.x - koAnc.x) * d,
            y: koAnc.y + (point.y - koAnc.y + game.koCam * viewH * 0.02) * d,
          });
        })()
      : (d) => d;
  const a = tom.me
    ? game.koHead
      ? [game.koHead, game.koHead.body || game.koHead]
      : [{ x: viewW * 0.3, y: viewH * 0.85 }]
    : fight.koBody
      ? [
          { x: fight.koBody.x - fight.koBody.w * 0.6, y: fight.koBody.y },
          { x: fight.koBody.x, y: fight.koBody.y + fight.koBody.h * 0.2 },
          { x: fight.koBody.x + fight.koBody.w * 0.5, y: fight.koBody.y + fight.koBody.h * 0.4 },
        ].map(n)
      : [fight.zB ? n({ x: fight.zB.hx, y: fight.zB.hy + fight.zB.r }) : { x: viewW / 2, y: viewH * 0.45 }];
  const l = Math.min(viewW, viewH);
  if (s >= tom.next && s - tom.t0 < 6500) {
    tom.next = s + 140 + Math.random() * 240;
    const d = Math.random() < 0.5 ? -1 : 1;
    const f = Math.floor(Math.random() * a.length);
    tom.list.push({
      x0: viewW / 2 + d * viewW * (0.35 + Math.random() * 0.3),
      y0: viewH * (0.02 + Math.random() * 0.25),
      t0: s,
      dur: 620 + Math.random() * 260,
      tg: f,
      dx: (Math.random() - 0.5) * l * 0.05,
      dy: (Math.random() - 0.5) * l * 0.035,
      rot: Math.random() * 6,
      sp: (Math.random() < 0.5 ? -1 : 1) * (5 + Math.random() * 6),
      arc: 0.12 + Math.random() * 0.1,
    });
  }
  const pen = ctx;
  pen.save();
  for (let i = tom.list.length - 1; i >= 0; i--) {
    const f = tom.list[i];
    const u = (s - f.t0) / f.dur;
    const point = a[Math.min(f.tg, a.length - 1)];
    const x = point.x + f.dx;
    const h = point.y + f.dy;
    if (u >= 1) {
      tom.splat.push({
        tg: f.tg,
        ox: f.dx,
        oy: f.dy,
        t0: s,
        r: l * (0.03 + Math.random() * 0.02),
        rot: f.rot,
        drops: Array.from({ length: 6 }, () => ({
          a: Math.random() * Math.PI * 2,
          v: 0.6 + Math.random() * 0.9,
          s: 0.12 + Math.random() * 0.12,
        })),
      });
      tom.list.splice(i, 1);
      try {
        SWB.engine.soundPlay("imp_light", { gain: 0.25, rate: 1.4 + Math.random() * 0.3 });
      } catch (err) {
        SWB.engine.reportIncident("render.drawTomatoes.1", err);
      }
      continue;
    }
    const g = u * u * (3 - 2 * u) * 0.35 + u * 0.65;
    const lerp2 = lerp(f.x0, x, g);
    const y = lerp(f.y0, h, g) - Math.sin(u * Math.PI) * viewH * f.arc;
    const v = l * (0.026 - u * 0.008);
    if (u > 0.55) {
      pen.save();
      pen.globalAlpha = (u - 0.55) * 0.5;
      pen.fillStyle = "#000";
      pen.beginPath();
      pen.ellipse(x, h + v * 0.8, v * 1.1 * u, v * 0.35 * u, 0, 0, Math.PI * 2);
      pen.fill();
      pen.restore();
    }
    pen.save();
    pen.translate(lerp2, y);
    pen.rotate(f.rot + u * f.sp);
    const gradient = pen.createRadialGradient(-v * 0.35, -v * 0.35, v * 0.1, 0, 0, v * 1.05);
    gradient.addColorStop(0, "#ff7a5c");
    gradient.addColorStop(0.45, "#e5301f");
    gradient.addColorStop(1, "#8f1409");
    pen.fillStyle = gradient;
    pen.beginPath();
    pen.ellipse(0, 0, v * 1.06, v * 0.92, 0, 0, Math.PI * 2);
    pen.fill();
    pen.strokeStyle = "rgba(110,12,6,0.55)";
    pen.lineWidth = Math.max(1, v * 0.08);
    pen.beginPath();
    pen.moveTo(-v * 0.15, -v * 0.85);
    pen.quadraticCurveTo(-v * 0.35, 0, -v * 0.1, v * 0.85);
    pen.moveTo(v * 0.2, -v * 0.85);
    pen.quadraticCurveTo(v * 0.45, 0, v * 0.2, v * 0.85);
    pen.stroke();
    pen.fillStyle = "#2f9a3a";
    pen.beginPath();
    for (let i = 0; i < 5; i++) {
      const P = -Math.PI / 2 + (i - 2) * 0.55;
      pen.moveTo(0, -v * 0.82);
      pen.quadraticCurveTo(
        Math.cos(P - 0.3) * v * 0.5,
        -v * 0.82 + Math.sin(P - 0.3) * v * 0.25,
        Math.cos(P) * v * 0.62,
        -v * 0.82 + Math.sin(P) * v * 0.22 + v * 0.18,
      );
    }
    pen.fill();
    pen.fillStyle = "#1f6b27";
    pen.fillRect(-v * 0.06, -v * 1.12, v * 0.12, v * 0.32);
    pen.fillStyle = "rgba(255,255,255,0.55)";
    pen.beginPath();
    pen.ellipse(-v * 0.38, -v * 0.36, v * 0.2, v * 0.12, -0.6, 0, Math.PI * 2);
    pen.fill();
    pen.restore();
  }
  for (const d of tom.splat) {
    const point = a[Math.min(d.tg, a.length - 1)];
    const x = point.x + d.ox;
    const y = point.y + d.oy;
    const c = s - d.t0;
    const ratio = clamp(c / 140, 0, 1);
    const ratio2 = clamp(1 - (c - 5000) / 1500, 0, 1);
    if (ratio2 <= 0) continue;
    pen.save();
    pen.globalAlpha = 0.92 * ratio2;
    pen.translate(x, y);
    pen.rotate(d.rot);
    pen.fillStyle = "#c8261c";
    pen.beginPath();
    for (let i = 0; i < 12; i++) {
      const v = (i / 12) * Math.PI * 2;
      const A = d.r * ratio * (i % 2 ? 0.6 : 1 + (i % 3) * 0.12);
      pen.lineTo(Math.cos(v) * A, Math.sin(v) * A * 0.8);
    }
    pen.closePath();
    pen.fill();
    pen.fillStyle = "#e5452f";
    pen.beginPath();
    pen.ellipse(0, 0, d.r * 0.55 * ratio, d.r * 0.42 * ratio, 0, 0, Math.PI * 2);
    pen.fill();
    pen.fillStyle = "#ffe1a6";
    for (let i = 0; i < 5; i++) {
      pen.beginPath();
      pen.ellipse(
        Math.cos(i * 1.7) * d.r * 0.35 * ratio,
        Math.sin(i * 2.3) * d.r * 0.28 * ratio,
        Math.max(1, d.r * 0.07),
        Math.max(0.8, d.r * 0.045),
        i,
        0,
        Math.PI * 2,
      );
      pen.fill();
    }
    pen.rotate(-d.rot);
    pen.fillStyle = "#c8261c";
    for (const drop of d.drops) {
      const ratio = clamp(c / 320, 0, 1);
      const A = d.r * (1 + drop.v * ratio * 1.2);
      pen.beginPath();
      pen.arc(
        Math.cos(drop.a) * A,
        Math.sin(drop.a) * A * 0.8 + ratio * ratio * d.r * 0.6,
        d.r * drop.s * (1 - ratio * 0.4),
        0,
        Math.PI * 2,
      );
      pen.fill();
    }
    const ratio3 = clamp((c - 200) / 2200, 0, 1);
    if (ratio3 > 0) {
      pen.fillRect(-d.r * 0.08, 0, d.r * 0.16, d.r * (0.4 + ratio3 * 1.1));
      pen.beginPath();
      pen.arc(0, d.r * (0.4 + ratio3 * 1.1), d.r * 0.12, 0, Math.PI * 2);
      pen.fill();
    }
    pen.restore();
  }
  pen.restore();
};

SWB.render.drawStreet = function () {
  if (!streetLayer || streetLayer.phase49 !== Math.min(4, Math.floor((game.wave || 1) / 5))) {
    streetLayer = SWB.engine.buildStreet(SWB.engine.resize.dpr || 1);
  }
  if (streetLayer) {
    ctx.drawImage(streetLayer, 0, 0, viewW, viewH);
  }
  const e = 0.85 + 0.15 * Math.sin(game.vt / 90) * Math.sin(game.vt / 37);
  ctx.fillStyle = `rgba(255,231,168,${0.05 * e})`;
  ctx.fillRect(0, 0, viewW, viewH);
};

SWB.render.foeRig = function (look) {
  if (!foeRigs.has(look)) {
    foeRigs.set(look, { ox: 0, oy: 0, sq: 0, hitDir: 0, sc: 1, phys: newHairPhysics(), torsoOnly2: true });
  }
  return foeRigs.get(look);
};

/* pendant une emote, l'adversaire se dessine en entier, comme au vestiaire : tête, jambes, et tout ce qu'il a en main */
SWB.render.drawFoeEmote = function (pen, body, look, { emo, flash }) {
  const foeRig = SWB.render.foeRig(look);
  const stance = body.stance;
  const oy = stance?.oy ?? 0;
  const rig = (foeRig.whole ??= { ...foeRig, torsoOnly2: false, frontDodge: false, transfer: null });
  Object.assign(rig, { emo, hit: flash ? 0.38 : 0, ox: stance?.ox ?? 0, oy, sq: stance?.sq ?? 0 });
  /* les entrées des deux boxeurs se jouent ensemble : on n'entend que la sienne */
  rig.quiet = !!emo.entry;
  const place = { x: body.baseX ?? body.x, y: body.hy - oy, u: body.u, ground: body.fy - 0.4 * body.u };
  SWB.render.drawFighterWithEffects(pen, rig, place, look, 16, true);
};

SWB.render.drawFoe = function (body, t, s) {
  const n = body.u;
  const x = body.x;
  const pen = ctx;
  pen.save();
  if (s.rot) {
    pen.translate(x, body.fy);
    pen.rotate(s.rot);
    pen.translate(-x, -body.fy);
  }
  pen.globalAlpha = s.alpha ?? 1;
  pen.strokeStyle = COLORS.ink;
  pen.lineCap = "round";
  pen.lineJoin = "round";
  let r = x;
  let neck = body.neck;
  const look =
    s.look || (game.classicLook ?? (game.classicLook = SWB.engine.lookFrom({ gloves: "g-rouge", shorts: "s-rouge" })));
  const outfit = OUTFITS[look.outfit];
  const street = SWB.render.streetStyle(s.rival, s.variant);
  if (street) body.guard = street.guard;
  if (look && look.guard === "gd-levitation" && !s.ko && game.vs) {
    const fight = game.vs;
    const y = fight.botStance === "down" ? 0 : 0.45 + 0.1 * Math.sin(game.vt / 650);
    const v = fight.fLev == null ? y : fight.fLev;
    fight.fLev = y < v ? Math.max(y, v - 0.25) : Math.min(y, v + 0.04);
    pen.translate(0, -fight.fLev * n);
  }
  if (s.emo && !t && !s.ko && !s.rival) {
    SWB.render.drawFoeEmote(pen, body, look, s);
    pen.restore();
    return;
  }
  const transfer =
    !reducedMotion &&
    !s.ko &&
    !s.emo &&
    game.mode === "play" &&
    game.game === "vs" &&
    game.vs?.started &&
    !game.vs.over &&
    look === game.vs.look
      ? SWB.render.transfer(true)
      : null;
  {
    const foeRig = SWB.render.foeRig(look);
    foeRig.hit = s.flash ? 0.38 : 0;
    foeRig.out482 = !!s.ko;
    foeRig.transfer = transfer;
    foeRig.rival = s.rival;
    foeRig.variant = s.variant;
    if (street) SWB.render.drawStreetBody(pen, foeRig, look, body);
    pen.save();
    const stance = body.stance;
    foeRig.trip = body.trip;
    foeRig.frontDodge = !!stance;
    foeRig.ox = stance?.ox ?? 0;
    foeRig.oy = stance?.oy ?? 0;
    foeRig.sq = stance?.sq ?? 0;
    try {
      if (!street)
        SWB.render.drawFighterRaw(
          pen,
          foeRig,
          { x: body.baseX ?? x, y: body.hy - foeRig.oy, u: n, ground: body.fy - 0.4 * n },
          look,
          16,
          true,
          null,
          null,
        );
      if (stance) {
        r = foeRig.shoulderX;
        neck = foeRig.shoulderY;
      }
    } finally {
      pen.restore();
    }
  }
  if (s.rival) {
    const head = { x: body.x, y: body.hy, unit: body.u };
    SWB.render.rivalPlate(pen, SWB.render.foeRig(look), look, head, "mask", street ? s.mood : "");
    if (street && s.flash) {
      pen.fillStyle = "rgba(214,50,42,.3)";
      SWB.engine.circle(pen, x, body.hy, 0.5 * n);
      pen.fill();
    }
    if (street && !s.ko && s.mood !== "out") SWB.render.streetAlive(pen, s.rival, x, body.hy, n, game.vt);
    pen.strokeStyle = COLORS.ink;
  }
  if (s.open) {
    const b = 0.6 + 0.4 * Math.sin(game.vt / 70);
    pen.save();
    pen.shadowColor = COLORS.gold;
    pen.shadowBlur = 16 * b;
    pen.strokeStyle = COLORS.gold;
    pen.lineWidth = n * 0.1;
    SWB.engine.circle(pen, x, body.hy, 0.62 * n);
    pen.stroke();
    pen.restore();
  }
  pen.lineWidth = n * 0.15;
  const foeHammerPose =
    look && look.gfx === "hammer" && game.game === "vs" && game.vs && look === game.vs.look && !s.ko
      ? SWB.render.foeHammerPose(game.vs)
      : null;
  /* Mecca-2099 : ses poings partent, son gant droit se fait bouclier (mecca-poings.js) */
  const mecRig = look.mec && !s.ko && !s.rival ? SWB.render.foeRig(look) : null;
  const mec = mecRig && SWB.render.mecFoe(mecRig, look, t);
  const h = {};
  const g =
    foeHammerPose && foeHammerPose.two && t && t.side === 1 ? { sh: { x: r - 0.5 * n, y: neck + 0.15 * n } } : null;
  for (const side of [-1, 1]) {
    const point = {
      x: r + side * 0.5 * (transfer?.width ?? 1) * n,
      y: neck + (0.15 + side * (transfer?.tilt || 0)) * n,
    };
    if (g && side === -1) continue;
    const v = t && t.side === side;
    const emotePose = !v && s.emo ? SWB.emotes.emotePose(s.emo.id, game.vt - s.emo.t0, -side) : null;
    const guardPose =
      !s.ko && !emotePose && !v && s.look && s.look.guard && s.look.guard !== "gd-classique"
        ? SWB.render.guardPose(s.look.guard, -side, x, body.hy, { x: x, y: body.neck }, 0.5, n, game.vt)
        : null;
    const P = s.ko ? clamp(s.ko, 0, 1) : 0;
    const brush = P
      ? {
          x: point.x + side * lerp(0.5, side > 0 ? -0.1 : 0.55, P) * n,
          y: point.y + lerp(0.95, side > 0 ? 1.35 : 1.15, P) * n,
          r: 0.24 * n,
        }
      : emotePose
        ? { x: point.x + side * emotePose.h[0] * n * 0.85, y: point.y + emotePose.h[1] * n * 0.85, r: 0.26 * n }
        : v
          ? t.arm || t
          : guardPose
            ? { x: 2 * x - guardPose.gl.x, y: guardPose.gl.y + 0.15 * n, r: 0.26 * n }
            : SWB.engine.guardPos(body, side);
    const reach = mec && SWB.render.mecFoeReach(mecRig, side, SWB.engine.guardPos(body, side));
    if (reach) Object.assign(brush, reach);
    if (body.trip && !v) {
      brush.y += n * body.trip.drop * 0.78;
      brush.x += side * n * body.trip.drop * 0.17;
    }
    if (!v && t?.leaving?.side === side) {
      brush.x = lerp(brush.x, t.leaving.x, t.leaving.rest);
      brush.y = lerp(brush.y, t.leaving.y, t.leaving.rest);
    }
    if (transfer && !v && !g) {
      brush.x += transfer.x * n;
      brush.y += (transfer.y + transfer.limp) * n;
    }
    if (v && foeHammerPose?.flight) {
      Object.assign(brush, SWB.engine.guardPos(body, side));
      t.hide31 = true;
    }
    if (v && foeHammerPose && t.front) {
      const hamF = game.vs.hamF;
      if (foeHammerPose.thr) {
        const guardPos = SWB.engine.guardPos(body, side);
        const smoothPose = foeHammerPose.thr === "back" ? 1 : SWB.render.smoothPose(foeHammerPose.k);
        const mixPose = SWB.render.mixPose(brush, guardPos, smoothPose);
        t.hide31 = true;
        Object.assign(brush, mixPose, { r: lerp(brush.r, guardPos.r, smoothPose) });
      } else if (foeHammerPose.h === side) {
        const strike = hamF.ph === "follow" ? 1 : hamF.k;
        const poseAngle = SWB.render.poseAngle(hamF.att, hamF.v, side, { wind: 1, strike: strike, returning: 0 });
        const E = t.r * 1.55 * (foeHammerPose.pom ? -0.36 : 1.12) * SWB.render.smoothPose((strike - 0.44) / 0.56);
        brush.x -= E * Math.cos(poseAngle);
        brush.y -= E * Math.sin(poseAngle);
      }
    }
    const point2 = P
      ? { x: (point.x + brush.x) / 2 + side * (side > 0 ? 0.02 : 0.22) * n, y: (point.y + brush.y) / 2 }
      : emotePose && emotePose.e
        ? { x: point.x + side * emotePose.e[0] * n * 0.85, y: point.y + emotePose.e[1] * n * 0.85 }
        : v && t.type === "upper"
          ? {
              x: lerp(point.x, brush.x, 0.52) + side * 0.32 * n,
              y: Math.max(brush.y + 0.46 * n, lerp(point.y, brush.y, 0.36) + 0.32 * n),
            }
          : guardPose
            ? { x: 2 * x - guardPose.el.x, y: guardPose.el.y + 0.15 * n }
            : { x: (point.x + brush.x) / 2 + side * 0.45 * n, y: (point.y + brush.y) / 2 + 0.35 * n };
    pen.save();
    pen.globalAlpha *= v && t.alpha !== undefined ? Math.max(0.15, t.alpha) : 1;
    pen.lineWidth = (s.rival ? 0.17 : 0.15) * n;
    pen.strokeStyle = look?.bodyCol || (look?.body === "b-athlete" ? look.skinHead : COLORS.ink);
    if (!street?.sleeve) SWB.engine.line(pen, point.x, point.y, point2.x, point2.y, brush.x, brush.y);
    if (street) SWB.render.drawStreetSleeve(pen, street, side, point, point2, brush, n);
    else if (s.rival) {
      pen.strokeStyle = SWB.combat.fighterIdentity(s.rival)[1];
      pen.lineWidth = n * (s.big ? 0.26 : 0.19);
      SWB.engine.line(pen, point.x, point.y, point2.x, point2.y);
      pen.strokeStyle = s.glove;
      pen.lineWidth = 0.105 * n;
      SWB.engine.line(pen, lerp(point2.x, brush.x, 0.62), lerp(point2.y, brush.y, 0.62), brush.x, brush.y);
    }
    if (outfit?.rue) SWB.render.drawStreetSleeve(pen, STREET_STYLES[outfit.rue], side, point, point2, brush, n);
    if (mecWorn(look))
      SWB.render.mecArm(pen, { shoulder: point, elbow: point2, hand: brush, u: n, side, away: !!reach });
    if (outfit?.sleeve && outfit.sleeve !== "none") {
      const L = outfit.sleeve === "short" ? 0.55 : outfit.sleeve === "puff" ? 0.4 : 1;
      const lineWidth = n * (outfit.puffer ? 0.42 : outfit.sleeve === "puff" ? 0.36 : 0.3);
      const list = [point.x, point.y, lerp(point.x, point2.x, L), lerp(point.y, point2.y, L)];
      if (L === 1) {
        const E = outfit.sleeve === "three" ? 0.45 : 0.74;
        list.push(lerp(point2.x, brush.x, E), lerp(point2.y, brush.y, E));
      }
      pen.strokeStyle = COLORS.ink;
      pen.lineWidth = lineWidth + 0.08 * n;
      SWB.engine.line(pen, ...list);
      pen.strokeStyle = outfit.sleeveCol || outfit.top || COLORS.ink;
      pen.lineWidth = lineWidth;
      SWB.engine.line(pen, ...list);
      SWB.combat.drawSleeve(pen, outfit, point, list, lineWidth);
    }
    pen.restore();
    if (v && t.tp) {
      hemoGlovePass = t.tp.hemo;
      try {
        SWB.render.drawPortal(pen, t.tp.pA, t.tp.dA, t.tp.fu * 1.15, t.tp.openA, game.vt, 0);
      } catch (err) {
        SWB.engine.reportIncident("render.drawFoe.1", err);
      }
      hemoGlovePass = false;
    }
    if (foeHammerPose && ((h[side] = { x: brush.x, y: brush.y, r: brush.r || 0.26 * n }), foeHammerPose.h === side)) {
      const hamF = game.vs.hamF;
      const att = hamF && hamF.att;
      const I = -Math.PI / 2 + side * 0.45;
      if (v && t.front && !foeHammerPose.plain) {
        const strike = hamF.ph === "follow" ? 1 : hamF.k;
        t.ham = {
          ang: SWB.render.poseAngle(att, hamF.v, side, { wind: 1, strike: strike, returning: 0 }),
          two: !!foeHammerPose.two,
          pom: !!foeHammerPose.pom,
          k: strike,
        };
        if (g) {
          g.front = true;
        }
      } else {
        const smoothPose = v && hamF && hamF.ph === "windup" ? hamF.k : 0;
        const D = foeHammerPose.two
          ? -Math.PI / 2 + side * 1.9
          : foeHammerPose.scrape
            ? Math.PI / 2 + side * 0.1
            : att === "upper"
              ? Math.PI / 2 + side * 0.55
              : -Math.PI / 2 + side * 1.25;
        const angle =
          smoothPose && !hamF.feint
            ? SWB.render.poseAngle(att, hamF.v, side, {
                wind: SWB.render.smoothPose(smoothPose),
                strike: 0,
                returning: 0,
              })
            : lerpAngle(I, D, smoothPose);
        const $ = n * 0.65 * (foeHammerPose.scrape ? 1 + 0.25 * smoothPose : 1);
        try {
          SWB.render.drawHammer(pen, brush.x, brush.y, angle, $, game.vt, { ph: 0.5 });
        } catch (err) {
          SWB.engine.reportIncident("render.drawFoe.2", err);
        }
        if (g) {
          g.g = {
            x: brush.x - Math.cos(angle) * $ * 0.24,
            y: brush.y - Math.sin(angle) * $ * 0.24,
            r: (brush.r || 0.26 * n) * 0.92,
          };
        }
        if (foeHammerPose.scrape && smoothPose > 0.3)
          try {
            SWB.render.hammerVariantFx(
              pen,
              { scrape: 1 },
              { x: brush.x, y: brush.y, a: angle, s: $, sk: 0 },
              (hamF.fx = hamF.fx || { t0: game.t - 10, w: 1, sk: 1e9 }),
              n,
              game.vt,
            );
          } catch (err) {
            SWB.engine.reportIncident("render.drawFoe.3", err);
          }
      }
    }
    if (mec) {
      const angle = Math.atan2(brush.y - point2.y, brush.x - point2.x);
      SWB.render.mecSocket(mecRig, side, { x: brush.x, y: brush.y, r: 0.247 * n, angle });
    }
    const shielded = side < 0 && mec?.shield > 0.5;
    if (!(v && t.front && !t.hide31) && !reach && !shielded) {
      if (street) {
        const tone = SWB.render.streetTone(street, side);
        const angle = Math.atan2(brush.y - point2.y, brush.x - point2.x);
        const fist = { x: brush.x, y: brush.y, r: brush.r * 0.85 };
        SWB.render.streetGloveOn(pen, SWB.render.foeRig(look), look, side, fist, tone, angle, v ? t.glow : 0);
      } else if (s.fist) {
        SWB.render.drawGlove(pen, brush.x, brush.y, brush.r * 0.85, s.glove, v ? t.glow : 0);
      } else {
        if (v && t.glow) {
          pen.save();
          pen.globalAlpha = Math.min(1, t.glow);
          pen.fillStyle = "rgba(242,193,78,0.45)";
          pen.shadowColor = COLORS.gold;
          pen.shadowBlur = 8 + t.glow * 24;
          SWB.engine.circle(pen, brush.x, brush.y, brush.r * 1.05);
          pen.fill();
          pen.restore();
        }
        pen.save();
        if (v && t.tp) {
          pen.globalAlpha *= t.entry31 ?? 1;
        }
        const strong =
          game.game === "vs" &&
          game.vs &&
          !s.ko &&
          side === stanceSign(game.vs.online ? game.vs.oppHand : game.vs.d.hand, true);
        const gloveLook = s.look || { gloves: s.glove, box: true };
        const angle = Math.atan2(brush.y - point2.y, brush.x - point2.x);
        const rig = SWB.render.foeRig(look);
        SWB.render.gloveOn(pen, rig, "glove", brush.x, brush.y, brush.r * 0.95, gloveLook, side, angle, { strong });
        pen.restore();
      }
    }
  }
  if (mec?.shield) SWB.render.mecShield(pen, mecRig, x - 0.22 * n, body.hy + 1.02 * n, 1.2 * n, n);
  if (g && !g.front && g.g)
    try {
      const brush = g.g;
      const point = g.sh;
      const point2 = { x: (point.x + brush.x) / 2 - 0.15 * n, y: (point.y + brush.y) / 2 + 0.4 * n };
      pen.strokeStyle = COLORS.ink;
      pen.lineWidth = n * 0.15;
      SWB.engine.line(pen, point.x, point.y, point2.x, point2.y, brush.x, brush.y);
      SWB.render.drawPlayerGlove(
        pen,
        brush.x,
        brush.y,
        brush.r * 0.95,
        s.look || { gloves: s.glove, box: true },
        game.vt,
        -1,
        Math.atan2(brush.y - point2.y, brush.x - point2.x),
      );
    } catch (err) {
      SWB.engine.reportIncident("render.drawFoe.4", err);
    }
  if (foeHammerPose?.flight) {
    SWB.wardrobe.rivalHammer(game.vs, game.bot, h, n);
  }
  if (foeHammerPose && (foeHammerPose.air || foeHammerPose.thr))
    try {
      const b = n * 0.65;
      const hamF = game.vs.hamF;
      if (foeHammerPose.air) SWB.render.posePass(pen, foeHammerPose, h, 1, n, b, game.vt, hamF.att, hamF.v);
      else {
        const playerGeometry = SWB.engine.playerGeometry();
        const point = { x: playerGeometry.phx, y: playerGeometry.phy - 0.85 * 1.12 * playerGeometry.pu };
        const S = playerGeometry.pu * 0.85;
        if (foeHammerPose.thr === "out") {
          if (hamF && !hamF.rel && h[-1]) {
            hamF.rel = { x: h[-1].x, y: h[-1].y };
          }
          const rel = (hamF && hamF.rel) || h[-1] || { x: x, y: body.hy };
          foePunchTrace = {
            p0: rel,
            p1: point,
            ctrl: { x: (rel.x + point.x) / 2, y: Math.min(rel.y, point.y) - n },
            k: foeHammerPose.k,
            s0: b,
            s1: S,
            spin: lerp(-Math.PI / 2 - 0.45, Math.PI * 2.5, foeHammerPose.k),
            out: true,
          };
        } else if (h[1]) {
          const P = foeHammerPose.k;
          const x = P * P * (3 - 2 * P);
          foePunchTrace = {
            p0: point,
            p1: h[1],
            ctrl: { x: point.x + 3 * playerGeometry.pu, y: (point.y + h[1].y) / 2 - playerGeometry.pu },
            k: x,
            s0: S,
            s1: b,
            spin: lerp(Math.PI * 2.5, Math.PI * 5.5 + 0.45, x),
          };
        }
      }
    } catch (err) {
      SWB.engine.reportIncident("render.drawFoe.5", err);
    }
  /* points de vie et « ! » : des repères pour le joueur, jamais dans la vidéo */
  const marks = () => {
    const top = body.hy - (street?.tall || 0) * n;
    if (s.pips) {
      const maxPips = s.maxPips;
      const y = 0.22 * n;
      for (let i = 0; i < maxPips; i++) {
        pen.fillStyle = i < s.pips ? COLORS.red : "rgba(255,255,255,0.18)";
        pen.fillRect(x - (maxPips * y) / 2 + i * y + 1, top - 0.95 * n, y - 2, 0.12 * n);
      }
    }
    if (s.open) {
      pen.font = `${Math.round(n * 0.7)}px ${DISPLAY_FONT}`;
      pen.textAlign = "center";
      pen.textBaseline = "middle";
      pen.lineWidth = 4;
      pen.strokeStyle = COLORS.ink;
      pen.strokeText("!", x, top - 1.4 * n);
      pen.fillStyle = COLORS.gold;
      pen.fillText("!", x, top - 1.4 * n);
    }
  };
  if (s.pips || s.open) {
    if (s.later) s.later(marks);
    else marks();
  }
  pen.restore();
};

SWB.render.stepFoe = function (fst, oppStance, s, n, weak, look) {
  const pose = fst.pose ?? (fst.pose = { frontView: true, ox: 0, oy: 0, sc: 1, sq: 0 });
  const d = oppStance === "left" ? "right" : oppStance === "right" ? "left" : oppStance;
  SWB.render.stepStance(pose, STANCE_OFFSETS[d] ? d : "center", s, n, weak);
  fst.ox = pose.ox * (look?.guard === "gd-ui" ? (look.gdv === "pivot" ? 0.82 : 0.5) : 1);
  fst.oy = pose.oy;
  fst.sc = pose.sc;
};

let streetLayer = null;

const stanceSign = (hand, e) =>
  !hand || !/^[GD]/.test(hand) || !STANCES[hand] ? 0 : (hand[0] === "G" ? -1 : 1) * (e ? -1 : 1);
const foeRigs = new WeakMap();
