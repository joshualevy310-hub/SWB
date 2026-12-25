/* Verdict du marteau et capuche des abysses */

SWB.chests.sentenceShards = function (pen, x, s, n, a, l, r) {
  if (a < 0 || a > 1400) return;
  const random = SWB.combat.mulberry32(l);
  const f = r ? 18 : 14;
  const u = a / 1000;
  {
    const ratio = clamp(a / 350, 0, 1);
    const alpha = Math.max(0, 1 - a / 900);
    pen.save();
    pen.globalAlpha = alpha;
    pen.strokeStyle = "#ffd0c0";
    pen.lineWidth = Math.max(1, n * 0.08 * (1 - ratio));
    pen.beginPath();
    pen.ellipse(x, s, n * (0.4 + 2.6 * ratio), n * (0.12 + 0.7 * ratio), 0, 0, Math.PI * 2);
    pen.stroke();
    pen.restore();
  }
  pen.save();
  for (let i = 0; i < f; i++) {
    const c = -Math.PI * (0.1 + 0.8 * random());
    const h = n * (2.2 + 3.5 * random()) * (r ? 1.2 : 1);
    const g = Math.cos(c) * h;
    const b = Math.sin(c) * h;
    const x2 = x + g * u;
    const y = s + b * u + 9 * n * u * u;
    const A = n * (0.07 + 0.12 * random());
    const angle = random() * 6 + u * 8 * (random() - 0.5);
    if (!(y > s + n * 0.3)) {
      pen.globalAlpha = Math.max(0, 1 - a / 1300);
      pen.save();
      pen.translate(x2, y);
      pen.rotate(angle);
      pen.fillStyle = i % 3 ? "#3a2c2a" : "#6a5550";
      pen.strokeStyle = "#0a0506";
      pen.lineWidth = Math.max(0.5, n * 0.02);
      pen.beginPath();
      pen.moveTo(-A, -A * 0.4);
      pen.lineTo(A * 0.2, -A);
      pen.lineTo(A, A * 0.2);
      pen.lineTo(-A * 0.3, A * 0.8);
      pen.closePath();
      pen.fill();
      pen.stroke();
      if (i % 4 === 0) {
        pen.fillStyle = "#ff2a3a";
        pen.fillRect(-A * 0.2, -A * 0.2, A * 0.4, A * 0.4);
      }
      pen.restore();
    }
  }
  pen.restore();
  {
    const alpha = Math.max(0, 1 - a / 2600);
    const random = SWB.combat.mulberry32(l + 7);
    pen.save();
    pen.globalAlpha = alpha;
    pen.shadowColor = "#ff1a2a";
    pen.shadowBlur = n * 0.3;
    pen.strokeStyle = "#ff2a3a";
    pen.lineWidth = Math.max(1, n * 0.05);
    pen.lineCap = "round";
    for (let i = 0; i < 7; i++) {
      const g = Math.PI * (i / 7) + random() * 0.3 - 0.15 + (i % 2 ? Math.PI : 0) * 0;
      const b = n * (0.8 + 1.4 * random()) * Math.min(1, a / 250);
      let x2 = x;
      let y = s;
      pen.beginPath();
      pen.moveTo(x2, y);
      for (let i = 1; i <= 3; i++) {
        x2 = x + (Math.cos(g) * b * i) / 3 + (random() - 0.5) * n * 0.2;
        y = s + ((Math.sin(g) * b * i) / 3) * 0.3;
        pen.lineTo(x2, y);
      }
      pen.stroke();
    }
    pen.restore();
  }
  {
    const p = Math.max(0, 1 - a / 1200);
    pen.save();
    pen.globalAlpha = p * 0.6;
    const gradient = pen.createRadialGradient(x, s, 0, x, s, n * 2.4);
    gradient.addColorStop(0, "rgba(150,130,120,0.6)");
    gradient.addColorStop(1, "rgba(150,130,120,0)");
    pen.fillStyle = gradient;
    pen.beginPath();
    pen.ellipse(x, s - n * 0.3 * (a / 1200), n * 2.4, n * 0.9, 0, 0, Math.PI * 2);
    pen.fill();
    pen.restore();
  }
};

SWB.chests.drawSentenceFx = function (pen, emoteActive, ms0, emoteFrame, body, rig, r, d, f) {
  const u = rig === game.player && game.mode !== "menu";
  const p = u ? body.y + 1.95 * r : body.ground + 0.4 * r;
  const c = body.x + (rig.ox || 0) + 1.55 * r;
  const h = r * 0.78;
  const angle = Math.PI / 2;
  const point = { x: c, y: p - 0.15 * h - 1.12 * h };
  if (u) {
    if (ms0 >= HAMMER_TIMELINE.fall && !emoteActive.sh1) {
      emoteActive.sh1 = true;
      game.shake = Math.max(game.shake || 0, reducedMotion ? 0 : 11);
      try {
        SWB.engine.soundPlay("imp_heavy", { gain: 0.8, rate: 0.7 });
      } catch (err) {
        SWB.engine.reportIncident("chests.drawSentenceFx.1", err);
      }
    }
    if (ms0 >= HAMMER_TIMELINE.land && !emoteActive.sh2) {
      emoteActive.sh2 = true;
      game.shake = Math.max(game.shake || 0, reducedMotion ? 0 : 14);
      try {
        SWB.engine.soundPlay("imp_heavy", { gain: 0.9, rate: 0.6 });
      } catch (err) {
        SWB.engine.reportIncident("chests.drawSentenceFx.2", err);
      }
    }
  }
  SWB.chests.sentenceShards(pen, c, p, r, ms0 - HAMMER_TIMELINE.fall, 11, false);
  SWB.chests.sentenceShards(
    pen,
    body.x + (rig.ox || 0),
    p + (u ? 0.1 * r : 0),
    r,
    ms0 - HAMMER_TIMELINE.land,
    23,
    true,
  );
  const point2 =
    hammerGrip && hammerGrip[1]
      ? { x: hammerGrip[1].x + emoteFrame.bx * r * f, y: hammerGrip[1].y + emoteFrame.dy * r }
      : null;
  if (!(ms0 < HAMMER_TIMELINE.drop))
    if (ms0 < HAMMER_TIMELINE.fall) {
      const easeInQuad2 = easeInQuad(
        clamp((ms0 - HAMMER_TIMELINE.drop) / (HAMMER_TIMELINE.fall - HAMMER_TIMELINE.drop), 0, 1),
      );
      const lerp2 = lerp(point.y - 16 * r, point.y, easeInQuad2);
      pen.save();
      pen.globalAlpha = 0.25;
      for (let i = 1; i <= 3; i++)
        SWB.render.drawHammer(pen, c, lerp2 - i * r * 0.7, angle, h, game.vt, { noDrip: true });
      pen.restore();
      SWB.render.drawHammer(pen, c, lerp2, angle, h, game.vt);
    } else if (ms0 < HAMMER_TIMELINE.grab)
      SWB.render.drawHammer(
        pen,
        c,
        point.y,
        angle + Math.sin(Math.max(0, 250 - (ms0 - HAMMER_TIMELINE.fall)) / 40) * 0.05,
        h,
        game.vt,
      );
    else if (ms0 < HAMMER_TIMELINE.pick) {
      const ratio = clamp((ms0 - HAMMER_TIMELINE.grab) / (HAMMER_TIMELINE.pick - HAMMER_TIMELINE.grab), 0, 1);
      const point3 = point2 ? { x: lerp(c, point2.x, ratio), y: lerp(point.y, point2.y, ratio) } : point;
      SWB.render.drawHammer(pen, point3.x, point3.y, lerpAngle(angle, -Math.PI / 2 + 0.45, ratio), h, game.vt);
    } else {
      if (point2 && ms0 < HAMMER_TIMELINE.len) {
        SWB.render.drawHammer(pen, point2.x, point2.y, -Math.PI / 2 + 0.45, h, game.vt);
      }
    }
};

SWB.chests.verdictActive = function () {
  const player = game.player && game.player.emo;
  return !!(player && player.id === "e-hemo-verdict" && game.game === "vs" && game.vs && game.vs.over);
};

SWB.chests.drawVerdictPlayer = function (playerGeometry, player, body, look, a) {
  const emo = player.emo;
  const r = game.vt - emo.t0;
  const botFrame = SWB.engine.botFrame(playerGeometry);
  const f = (botFrame.fy - botFrame.hy) / 3.6;
  const easeInOutQuad2 = easeInOutQuad(clamp(r / HAMMER_TIMELINE.vWalk, 0, 1));
  const body2 = { x: botFrame.x + f * 1.7, y: botFrame.hy, u: f, ground: botFrame.fy };
  const point = {
    x: lerp(body.x, body2.x, easeInOutQuad2),
    y: lerp(body.y, body2.y, easeInOutQuad2),
    u: lerp(body.u, body2.u, easeInOutQuad2),
    ground: lerp(body.ground, body2.ground, easeInOutQuad2),
  };
  const merged = Object.assign(Object.create(player), { ox: 0, oy: 0, punchK: 0, hit: 0 });
  const ratio = clamp((r - HAMMER_TIMELINE.vWalk) / (HAMMER_TIMELINE.vTurn - HAMMER_TIMELINE.vWalk), 0, 1);
  const b = ratio >= 0.5;
  const scaleX = Math.max(0.06, Math.abs(Math.cos(ratio * Math.PI)));
  emo.B2 = point;
  ctx.save();
  if (scaleX < 0.999) {
    ctx.translate(point.x, 0);
    ctx.scale(scaleX, 1);
    ctx.translate(-point.x, 0);
  }
  SWB.catalog.drawFighter(ctx, merged, point, look, a, b);
  ctx.restore();
};

SWB.chests.drawVerdictFx = function () {
  const emo = game.player.emo;
  const t = game.vt - emo.t0;
  const overEl = byId("over");
  const vsTopCvEl = byId("vsTopCv");
  if (overEl && !overEl.hidden) {
    if (vsTopCvEl) {
      vsTopCvEl.style.visibility = "";
    }
    return;
  }
  if (vsTopCvEl) {
    vsTopCvEl.style.visibility = t >= HAMMER_TIMELINE.vThrow ? "hidden" : "";
  }
  const body = emo.B2 || { x: viewW / 2, y: viewH / 2, u: 20 };
  const point = { x: body.x - body.u * 0.9, y: body.y - body.u * 0.6 };
  const point2 = { x: viewW / 2, y: viewH * 0.44 };
  if (t >= HAMMER_TIMELINE.vThrow && t < HAMMER_TIMELINE.vHit + 160) {
    const ratio = clamp((t - HAMMER_TIMELINE.vThrow) / (HAMMER_TIMELINE.vHit - HAMMER_TIMELINE.vThrow), 0, 1);
    const easeInQuad2 = easeInQuad(ratio);
    const point3 = {
      x: lerp(point.x, point2.x, easeInQuad2),
      y: lerp(point.y, point2.y, easeInQuad2) - Math.sin(ratio * Math.PI) * viewH * 0.08,
    };
    SWB.render.drawHammer(
      ctx,
      point3.x,
      point3.y,
      -Math.PI / 2 + ratio * Math.PI * 2.4,
      lerp(body.u * 0.78, Math.min(viewW, viewH) * 0.55, easeInQuad2 * easeInQuad2),
      game.vt,
      { noDrip: ratio > 0.6 },
    );
  }
  if (t >= HAMMER_TIMELINE.vHit && !emo.hitSh) {
    emo.hitSh = true;
    game.shake = Math.max(game.shake || 0, reducedMotion ? 0 : 16);
    try {
      SWB.engine.soundPlay("imp_heavy", { gain: 1, rate: 0.5 });
    } catch (err) {
      SWB.engine.reportIncident("chests.drawVerdictFx.1", err);
    }
  }
  if (t >= HAMMER_TIMELINE.vHit) {
    const d = t - HAMMER_TIMELINE.vHit;
    const random = SWB.combat.mulberry32(4242);
    const ratio = clamp(d / 420, 0, 1);
    ctx.save();
    ctx.lineCap = "round";
    ctx.lineJoin = "round";
    if (d < 140) {
      ctx.fillStyle = `rgba(255,255,255,${0.75 * (1 - d / 140)})`;
      ctx.fillRect(0, 0, viewW, viewH);
    }
    const distance = Math.hypot(viewW, viewH);
    for (let i = 0; i < 16; i++) {
      const h = (i / 16) * Math.PI * 2 + (random() - 0.5) * 0.3;
      const g = distance * (0.35 + 0.55 * random()) * ratio;
      let b = point2.x;
      let y = point2.y;
      const list = [[b, y]];
      for (let i = 1; i <= 6; i++) {
        const S = (g * i) / 6;
        const P = (random() - 0.5) * 0.35;
        list.push([
          point2.x + Math.cos(h + P * 0.4) * S + (random() - 0.5) * 12,
          point2.y + Math.sin(h + P * 0.4) * S + (random() - 0.5) * 12,
        ]);
      }
      for (const [color, lineWidth] of [
        ["rgba(0,0,0,0.65)", 4],
        ["rgba(255,255,255,0.85)", 1.5],
      ]) {
        ctx.strokeStyle = color;
        ctx.lineWidth = lineWidth;
        ctx.beginPath();
        list.forEach((P, index) => (index ? ctx.lineTo(P[0], P[1]) : ctx.moveTo(P[0], P[1])));
        ctx.stroke();
      }
      if (i % 2 === 0) {
        const A = list[3];
        const S = h + (random() > 0.5 ? 0.6 : -0.6);
        ctx.strokeStyle = "rgba(255,255,255,0.7)";
        ctx.lineWidth = 1.2;
        ctx.beginPath();
        ctx.moveTo(A[0], A[1]);
        ctx.lineTo(A[0] + Math.cos(S) * g * 0.25, A[1] + Math.sin(S) * g * 0.25);
        ctx.stroke();
      }
    }
    for (const c of [0.06, 0.12, 0.2]) {
      ctx.strokeStyle = "rgba(255,255,255,0.55)";
      ctx.lineWidth = 1.3;
      ctx.beginPath();
      for (let i = 0; i <= 16; i++) {
        const g = (i / 16) * Math.PI * 2;
        const b = Math.min(viewW, viewH) * c * ratio * (0.85 + 0.3 * SWB.combat.mulberry32(i + c * 100)());
        if (i) {
          ctx.lineTo(point2.x + Math.cos(g) * b, point2.y + Math.sin(g) * b);
        } else {
          ctx.moveTo(point2.x + Math.cos(g) * b, point2.y + Math.sin(g) * b);
        }
      }
      ctx.stroke();
    }
    ctx.fillStyle = "rgba(255,255,255,0.12)";
    for (let i = 0; i < 5; i++) {
      const h = random() * Math.PI * 2;
      const g = random() * Math.min(viewW, viewH) * 0.2 * ratio;
      ctx.beginPath();
      ctx.moveTo(point2.x, point2.y);
      ctx.lineTo(point2.x + Math.cos(h) * g, point2.y + Math.sin(h) * g);
      ctx.lineTo(point2.x + Math.cos(h + 0.4) * g, point2.y + Math.sin(h + 0.4) * g);
      ctx.closePath();
      ctx.fill();
    }
    ctx.restore();
  }
  if (t >= HAMMER_TIMELINE.vGlitch && t < HAMMER_TIMELINE.vOff) {
    const d = t - HAMMER_TIMELINE.vGlitch;
    const width = ringCanvas.width;
    const height = ringCanvas.height;
    const p = Math.floor(game.vt / 45);
    if (!verdictLayers || verdictLayers.a.width !== width || verdictLayers.a.height !== height) {
      const v = () => {
        const canvas = document.createElement("canvas");
        canvas.width = width;
        canvas.height = height;
        return canvas;
      };
      verdictLayers = { a: v(), r: v(), c: v() };
    }
    const pen = verdictLayers.a.getContext("2d");
    const pen2 = verdictLayers.r.getContext("2d");
    const pen3 = verdictLayers.c.getContext("2d");
    pen.setTransform(1, 0, 0, 1, 0, 0);
    pen.clearRect(0, 0, width, height);
    pen.drawImage(ringCanvas, 0, 0);
    for (const [pen, color] of [
      [pen2, "#ff0000"],
      [pen3, "#00ffff"],
    ]) {
      pen.setTransform(1, 0, 0, 1, 0, 0);
      pen.globalCompositeOperation = "source-over";
      pen.clearRect(0, 0, width, height);
      pen.drawImage(verdictLayers.a, 0, 0);
      pen.globalCompositeOperation = "multiply";
      pen.fillStyle = color;
      pen.fillRect(0, 0, width, height);
      pen.globalCompositeOperation = "destination-in";
      pen.drawImage(verdictLayers.a, 0, 0);
    }
    const random = SWB.combat.mulberry32(p);
    const x = Math.round((6 + 14 * random()) * (1 + d / 600));
    ctx.save();
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.fillStyle = "#000";
    ctx.fillRect(0, 0, width, height);
    ctx.globalCompositeOperation = "lighter";
    ctx.drawImage(verdictLayers.r, x, 0);
    ctx.drawImage(verdictLayers.c, -x, 0);
    ctx.globalCompositeOperation = "source-over";
    for (let i = 0; i < 7; i++) {
      const y = Math.floor(random() * height);
      const height2 = Math.floor(height * (0.01 + 0.06 * random()));
      const P = Math.floor((random() - 0.5) * width * 0.18);
      ctx.drawImage(verdictLayers.a, 0, y, width, height2, P, y, width, height2);
    }
    if (random() < 0.22) {
      const list = ["#c0c0c0", "#c0c000", "#00c0c0", "#00c000", "#c000c0", "#c00000", "#0000c0"];
      ctx.globalAlpha = 0.85;
      list.forEach((A, index) => {
        ctx.fillStyle = A;
        ctx.fillRect((index * width) / 7, 0, width / 7 + 1, height * 0.7);
      });
      ctx.globalAlpha = 1;
    }
    ctx.fillStyle = "rgba(255,255,255,0.08)";
    for (let y = 0; y < height; y += 4) ctx.fillRect(0, y, width, 1);
    for (let i = 0; i < 160; i++) {
      ctx.fillStyle = random() < 0.5 ? "rgba(255,255,255,0.5)" : "rgba(0,0,0,0.5)";
      ctx.fillRect(random() * width, random() * height, 2 + random() * 5, 1 + random() * 2);
    }
    ctx.restore();
  }
  if (t >= HAMMER_TIMELINE.vOff) {
    const d = t - HAMMER_TIMELINE.vOff;
    const width = ringCanvas.width;
    const height = ringCanvas.height;
    ctx.save();
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.fillStyle = "#000";
    ctx.fillRect(0, 0, width, height);
    const ratio = clamp(d / 260, 0, 1);
    const ratio2 = clamp((d - 260) / 240, 0, 1);
    const ratio3 = clamp((d - 500) / 300, 0, 1);
    if (ratio3 < 1) {
      const height2 =
        ratio < 1 ? lerp(height * 0.5, height * 0.008, easeInQuad(ratio)) : Math.max(2, height * 0.008 * (1 - ratio2));
      const width2 = ratio < 1 ? width : lerp(width, width * 0.01, easeInQuad(ratio2));
      ctx.globalAlpha = 1 - ratio3;
      ctx.shadowColor = "#ffffff";
      ctx.shadowBlur = 30;
      ctx.fillStyle = ratio < 1 ? "rgba(235,245,255,0.95)" : "#ffffff";
      ctx.fillRect(width / 2 - width2 / 2, height / 2 - height2 / 2, width2, height2);
      if (ratio2 >= 1) {
        ctx.beginPath();
        ctx.arc(width / 2, height / 2, Math.max(1, 6 * (1 - ratio3)), 0, Math.PI * 2);
        ctx.fill();
      }
    }
    ctx.restore();
  }
};

SWB.chests.abyssCollar = function (pen, point, s, n, a, l) {
  const r = 0.55 + 0.45 * Math.sin(a / 300);
  const d = point.x - (n + 0.32) * s;
  const f = point.x + (n + 0.32) * s;
  const u = point.y + 0.04 * s;
  const p = 15;
  for (const h of [0, 1])
    for (let i = 0; i < p; i++) {
      const b = i / (p - 1);
      const y = lerp(d, f, b) + (h ? s * 0.05 : 0);
      const v = u - Math.sin(b * Math.PI) * s * 0.1 + h * s * 0.06;
      const A = (b - 0.5) * 2;
      const S = s * (0.26 + (0.1 * ((i * 7 + h * 3) % 3)) / 2) * (h ? 0.8 : 1);
      const point = { x: y + A * S * 0.9 + Math.sin(a / 500 + i) * s * 0.02, y: v - S * (1 - Math.abs(A) * 0.55) };
      const x = s * 0.07;
      const gradient = pen.createLinearGradient(y, v, point.x, point.y);
      gradient.addColorStop(0, "#140204");
      gradient.addColorStop(0.65, h ? "#3a050b" : "#24030a");
      gradient.addColorStop(1, `rgba(255,40,55,${0.6 + 0.35 * r})`);
      pen.fillStyle = gradient;
      pen.strokeStyle = "#050102";
      pen.lineWidth = Math.max(0.6, s * 0.02);
      pen.beginPath();
      pen.moveTo(y - x, v + s * 0.04);
      pen.quadraticCurveTo(y - x * 0.4, (v + point.y) / 2, point.x, point.y);
      pen.quadraticCurveTo(y + x * 0.6, (v + point.y) / 2, y + x, v + s * 0.04);
      pen.closePath();
      pen.fill();
      pen.stroke();
    }
  if (!l) return;
  const c = [
    { x: point.x - 0.46 * s, y: point.y + 0.24 * s },
    { x: point.x + 0.46 * s, y: point.y + 0.24 * s },
  ];
  {
    pen.fillStyle = "#ff3a4a";
    pen.strokeStyle = "#3a0006";
    pen.lineWidth = Math.max(0.5, s * 0.012);
    for (let i = 1; i < 14; i++) {
      const g = i / 14;
      const lerp2 = lerp(c[0].x, c[1].x, g);
      const y = lerp(c[0].y, c[1].y, g) + Math.sin(g * Math.PI) * s * 0.28;
      pen.beginPath();
      pen.ellipse(lerp2, y, s * 0.034, s * 0.022, i % 2 ? 0.6 : -0.6, 0, Math.PI * 2);
      pen.fill();
      pen.stroke();
    }
  }
  for (const h of c) SWB.chests.abyssGem(pen, h.x, h.y, s * 0.13, r);
};

SWB.chests.abyssGem = function (pen, x, y, n, a) {
  pen.save();
  pen.fillStyle = "#1a0306";
  pen.strokeStyle = "#ff4a5a";
  pen.lineWidth = Math.max(0.8, n * 0.14);
  pen.beginPath();
  pen.moveTo(x, y - n * 1.25);
  pen.lineTo(x + n, y);
  pen.lineTo(x, y + n * 1.25);
  pen.lineTo(x - n, y);
  pen.closePath();
  pen.fill();
  pen.stroke();
  pen.shadowColor = "#ff1020";
  pen.shadowBlur = n * (1.5 + 1.5 * a);
  const gradient = pen.createLinearGradient(x - n, y - n, x + n, y + n);
  gradient.addColorStop(0, "#ffc0c0");
  gradient.addColorStop(0.4, "#ff1a2a");
  gradient.addColorStop(1, "#5a000e");
  pen.fillStyle = gradient;
  pen.beginPath();
  pen.moveTo(x, y - n * 0.78);
  pen.lineTo(x + n * 0.62, y);
  pen.lineTo(x, y + n * 0.78);
  pen.lineTo(x - n * 0.62, y);
  pen.closePath();
  pen.fill();
  pen.restore();
  pen.fillStyle = "rgba(255,255,255,0.7)";
  pen.beginPath();
  pen.moveTo(x - n * 0.2, y - n * 0.42);
  pen.lineTo(x - n * 0.05, y - n * 0.58);
  pen.lineTo(x - n * 0.3, y - n * 0.1);
  pen.closePath();
  pen.fill();
};

SWB.chests.abyssHoodPath = function (pen, t, s, n) {
  pen.moveTo(t + n * 0.08, s - n * 1.9);
  pen.bezierCurveTo(t + n * 0.9, s - n * 1.7, t + n * 1.45, s - n * 0.9, t + n * 1.42, s - n * 0.1);
  pen.quadraticCurveTo(t + n * 1.5, s + n * 0.6, t + n * 1.3, s + n * 1.15);
  pen.quadraticCurveTo(t, s + n * 1.4, t - n * 1.3, s + n * 1.15);
  pen.quadraticCurveTo(t - n * 1.5, s + n * 0.6, t - n * 1.42, s - n * 0.1);
  pen.bezierCurveTo(t - n * 1.45, s - n * 0.9, t - n * 0.8, s - n * 1.75, t + n * 0.08, s - n * 1.9);
  pen.closePath();
};

SWB.chests.drawAbyssHood = function (pen, x, s, n, a, l, r, d) {
  const f = 0.55 + 0.45 * Math.sin(l / 300);
  const u = () => {
    const gradient = pen.createLinearGradient(x, s - n * 1.9, x, s + n * 1.3);
    gradient.addColorStop(0, "#3a050a");
    gradient.addColorStop(0.6, "#1c0205");
    gradient.addColorStop(1, "#0d0103");
    return gradient;
  };
  pen.save();
  pen.lineJoin = "round";
  pen.lineCap = "round";
  if (d === "back") {
    pen.beginPath();
    SWB.chests.abyssHoodPath(pen, x, s, n);
    pen.fillStyle = "#0a0102";
    pen.fill();
    pen.restore();
    return;
  }
  pen.beginPath();
  SWB.chests.abyssHoodPath(pen, x, s, n);
  if (r) {
    pen.ellipse(x, s + n * 0.08, n * 0.9, n * 0.96, 0, 0, Math.PI * 2);
  }
  pen.fillStyle = u();
  pen.fill("evenodd");
  pen.save();
  pen.clip("evenodd");
  pen.shadowColor = "#ff1a2a";
  pen.shadowBlur = n * 0.35 * f;
  pen.strokeStyle = `rgba(255,35,50,${0.45 + 0.45 * f})`;
  pen.lineWidth = Math.max(0.8, n * 0.06);
  for (const p of [
    [
      [-1.3, -0.4],
      [-1, -0.6],
      [-1.1, -1],
      [-0.6, -1.3],
      [-0.3, -1.7],
    ],
    [
      [1.35, 0.3],
      [1, 0],
      [1.15, -0.5],
      [0.75, -0.9],
      [0.95, -1.35],
    ],
    [
      [-1.2, 0.8],
      [-0.95, 0.5],
      [-1.25, 0.2],
    ],
    [
      [1.1, 1],
      [0.9, 0.7],
    ],
    [
      [-0.6, -1.3],
      [-0.2, -1.15],
    ],
    [
      [0.75, -0.9],
      [0.4, -1.1],
    ],
  ]) {
    pen.beginPath();
    p.forEach(([c, h], index) => (index ? pen.lineTo(x + c * n, s + h * n) : pen.moveTo(x + c * n, s + h * n)));
    pen.stroke();
  }
  pen.restore();
  pen.strokeStyle = "#050102";
  pen.lineWidth = Math.max(1.2, n * 0.09);
  pen.beginPath();
  SWB.chests.abyssHoodPath(pen, x, s, n);
  pen.stroke();
  if (r) {
    pen.save();
    pen.beginPath();
    pen.ellipse(x, s + n * 0.08, n * 0.9, n * 0.96, 0, 0, Math.PI * 2);
    pen.clip();
    pen.strokeStyle = "rgba(0,0,0,0.55)";
    pen.lineWidth = n * 0.28;
    pen.beginPath();
    pen.ellipse(x, s + n * 0.08, n * 0.9, n * 0.96, 0, Math.PI * 1.02, Math.PI * 1.98);
    pen.stroke();
    pen.restore();
    pen.save();
    pen.shadowColor = "#ff1a2a";
    pen.shadowBlur = n * 0.4 * f;
    pen.strokeStyle = `rgba(255,40,55,${0.7 + 0.3 * f})`;
    pen.lineWidth = Math.max(1, n * 0.07);
    pen.beginPath();
    pen.ellipse(x, s + n * 0.08, n * 0.92, n * 0.98, 0, Math.PI * 0.92, Math.PI * 2.08);
    pen.stroke();
    pen.restore();
    SWB.chests.abyssGem(pen, x, s - n * 1.22, n * 0.2, f);
    const p = Math.sin(l / 600) * n * 0.06;
    const point = { x: x + n * 0.9, y: s - n * 0.45 };
    pen.fillStyle = "#ff3a4a";
    pen.strokeStyle = "#3a0006";
    pen.lineWidth = Math.max(0.5, n * 0.02);
    for (let i = 0; i < 9; i++) {
      const g = i / 8;
      const x = point.x + n * 0.08 * g + p * g;
      const y = point.y + g * n * 1.4;
      pen.beginPath();
      pen.ellipse(x, y, n * (i % 2 ? 0.045 : 0.06), n * (i % 2 ? 0.07 : 0.05), 0, 0, Math.PI * 2);
      if (!(i % 2)) {
        pen.fill();
      }
      pen.stroke();
    }
  }
  for (let i = 0; i < 3; i++) {
    const c = (l / 1500 + i * 0.33) % 1;
    const x2 = x + (i - 1) * n * 0.9;
    const y = s + n * (1.15 + (i === 1 ? 0.2 : 0));
    const b = n * (0.08 + 0.5 * c);
    const alpha = c < 0.85 ? 1 : (1 - c) / 0.15;
    pen.save();
    pen.globalAlpha *= alpha;
    pen.strokeStyle = "#a3001a";
    pen.lineWidth = Math.max(0.8, n * 0.06);
    pen.beginPath();
    pen.moveTo(x2, y);
    pen.lineTo(x2, y + b);
    pen.stroke();
    pen.fillStyle = "#d0001e";
    pen.beginPath();
    pen.arc(x2, y + b, Math.max(1, n * 0.06), 0, Math.PI * 2);
    pen.fill();
    pen.restore();
  }
  pen.restore();
};

SWB.chests.abyssHoodRow = function () {
  const abHood = save.equip.abHood || "on";
  return `<div class="atelier"><b>Fourrure des abysses · capuche</b><div class="tabs" style="margin:6px 0 2px">${[
    ["on", "Avec capuche"],
    ["off", "Sans capuche"],
  ]
    .map(([t, s]) => `<button type="button" data-abh="${t}" aria-selected="${abHood === t}">${s}</button>`)
    .join(
      "",
    )}</div><span>${abHood === "on" ? "Capuche rabattue, gemme au front, chaîne qui pend." : "Capuche baissée : on voit ta tête et tes cheveux."}</span></div>`;
};

const HAMMER_TIMELINE = {
  drop: 150,
  fall: 750,
  land: 1550,
  grab: 2100,
  pick: 2300,
  len: 2950,
  vWalk: 1500,
  vTurn: 1900,
  vThrow: 2650,
  vHit: 3050,
  vGlitch: 3550,
  vOff: 4500,
  vEnd: 5200,
  vLen: 5600,
};

let hammerGrip = null;
let verdictLayers = null;
