/* Clones, faux et traînées */

SWB.render.drawScythe = function (pen, t, s, n, a, l, r, d, f) {
  const angle = Math.atan2(a - s, n - t);
  const distance = Math.hypot(n - t, a - s);
  const c = -Math.sin(angle);
  const h = Math.cos(angle);
  const g = l * 0.1;
  const b = l * 0.08;
  pen.save();
  pen.lineJoin = "round";
  pen.lineCap = "round";
  pen.beginPath();
  pen.moveTo(t + c * g, s + h * g);
  pen.lineTo(n + c * b, a + h * b);
  pen.lineTo(n - c * b, a - h * b);
  pen.lineTo(t - c * g, s - h * g);
  pen.closePath();
  const gradient = pen.createLinearGradient(t + c * g, s + h * g, t - c * g, s - h * g);
  gradient.addColorStop(0, "#8a6038");
  gradient.addColorStop(0.45, "#5a3a1e");
  gradient.addColorStop(1, "#2a1a0c");
  pen.fillStyle = gradient;
  pen.strokeStyle = COLORS.ink;
  pen.lineWidth = Math.max(1.2, l * 0.04);
  pen.fill();
  pen.stroke();
  pen.strokeStyle = "rgba(30,18,8,0.45)";
  pen.lineWidth = Math.max(1, l * 0.015);
  for (const S of [0.15, 0.48, 0.8]) {
    const lerp2 = lerp(t, n, S);
    const lerp3 = lerp(s, a, S);
    pen.beginPath();
    pen.moveTo(lerp2 + c * g * 0.4 - Math.cos(angle) * l * 0.12, lerp3 + h * g * 0.4 - Math.sin(angle) * l * 0.12);
    pen.lineTo(lerp2 - c * g * 0.2 + Math.cos(angle) * l * 0.12, lerp3 - h * g * 0.2 + Math.sin(angle) * l * 0.12);
    pen.stroke();
  }
  for (const S of [0.3, 0.62]) {
    const lerp2 = lerp(t, n, S);
    const lerp3 = lerp(s, a, S);
    const k = g * 1.35;
    pen.fillStyle = "#1f1410";
    pen.beginPath();
    pen.moveTo(lerp2 + c * k - Math.cos(angle) * l * 0.1, lerp3 + h * k - Math.sin(angle) * l * 0.1);
    pen.lineTo(lerp2 + c * k + Math.cos(angle) * l * 0.1, lerp3 + h * k + Math.sin(angle) * l * 0.1);
    pen.lineTo(lerp2 - c * k + Math.cos(angle) * l * 0.1, lerp3 - h * k + Math.sin(angle) * l * 0.1);
    pen.lineTo(lerp2 - c * k - Math.cos(angle) * l * 0.1, lerp3 - h * k - Math.sin(angle) * l * 0.1);
    pen.closePath();
    pen.fill();
    pen.strokeStyle = "rgba(255,255,255,0.12)";
    pen.lineWidth = Math.max(1, l * 0.015);
    SWB.engine.line(
      pen,
      lerp2 + c * k * 0.6 - Math.cos(angle) * l * 0.08,
      lerp3 + h * k * 0.6 - Math.sin(angle) * l * 0.08,
      lerp2 + c * k * 0.6 + Math.cos(angle) * l * 0.08,
      lerp3 + h * k * 0.6 + Math.sin(angle) * l * 0.08,
    );
  }
  pen.fillStyle = "#6b7484";
  pen.strokeStyle = COLORS.ink;
  pen.lineWidth = Math.max(1, l * 0.03);
  pen.beginPath();
  pen.arc(t, s, g * 1.25, 0, Math.PI * 2);
  pen.fill();
  pen.stroke();
  pen.translate(n, a);
  pen.rotate(angle);
  if (f) {
    pen.scale(1, -1);
  }
  const v = l * 2.05;
  pen.fillStyle = "#8a95a6";
  pen.beginPath();
  if (pen.roundRect) {
    pen.roundRect(-l * 0.18, -l * 0.11, l * 0.26, l * 0.22, l * 0.04);
  } else {
    pen.rect(-l * 0.18, -l * 0.11, l * 0.26, l * 0.22);
  }
  pen.fill();
  pen.stroke();
  pen.beginPath();
  pen.moveTo(l * 0.02, -l * 0.1);
  pen.quadraticCurveTo(-v * 0.12, -v * 0.58, -v * 0.88, -v * 0.44);
  pen.quadraticCurveTo(-v * 0.62, -v * 0.48, -v * 0.38, -v * 0.38);
  pen.quadraticCurveTo(-v * 0.15, -v * 0.28, -l * 0.04, l * 0.1);
  pen.closePath();
  const gradient2 = pen.createLinearGradient(0, 0, -v * 0.85, -v * 0.45);
  gradient2.addColorStop(0, "#3a4252");
  gradient2.addColorStop(0.5, "#9aa6b8");
  gradient2.addColorStop(0.85, "#e6edf5");
  gradient2.addColorStop(1, "#ffffff");
  pen.fillStyle = gradient2;
  pen.lineWidth = Math.max(1.4, l * 0.045);
  pen.fill();
  pen.stroke();
  pen.strokeStyle = "rgba(40,48,60,0.45)";
  pen.lineWidth = Math.max(1, l * 0.025);
  pen.beginPath();
  pen.moveTo(-l * 0.05, -l * 0.02);
  pen.quadraticCurveTo(-v * 0.2, -v * 0.4, -v * 0.75, -v * 0.43);
  pen.stroke();
  pen.strokeStyle = "rgba(255,255,255,0.85)";
  pen.lineWidth = Math.max(1, l * 0.025);
  pen.beginPath();
  pen.moveTo(l * 0, -l * 0.12);
  pen.quadraticCurveTo(-v * 0.12, -v * 0.56, -v * 0.86, -v * 0.445);
  pen.stroke();
  if (d) {
    pen.globalCompositeOperation = "lighter";
    const S = 0.5 + 0.5 * Math.sin(r / 260);
    pen.shadowColor = "#5cff9d";
    pen.shadowBlur = l * 0.6 * S;
    pen.strokeStyle = `rgba(92,255,157,${0.35 + 0.35 * S})`;
    pen.lineWidth = Math.max(1, l * 0.05);
    pen.beginPath();
    pen.moveTo(-l * 0.04, l * 0.1);
    pen.quadraticCurveTo(-v * 0.15, -v * 0.28, -v * 0.38, -v * 0.38);
    pen.quadraticCurveTo(-v * 0.62, -v * 0.48, -v * 0.88, -v * 0.44);
    pen.stroke();
  }
  pen.restore();
};

SWB.render.drawBackScythe = function (pen, rig, point, point2, a, l, r, d, f) {
  const phys = rig.phys || rig;
  let scythePhysic = scythePhysics.get(phys);
  if (!scythePhysic) {
    scythePhysic = { a: 0, v: 0, x: point.x, y: point.y, ok: false };
    scythePhysics.set(phys, scythePhysic);
  }
  const c = Math.max(1, Math.min(50, r || 16));
  const h =
    scythePhysic.ok && Math.hypot(point.x - scythePhysic.x, point.y - scythePhysic.y) < 2 * a
      ? (point.x - scythePhysic.x) / c
      : 0;
  const g =
    scythePhysic.ok && Math.hypot(point.x - scythePhysic.x, point.y - scythePhysic.y) < 2 * a
      ? (point.y - scythePhysic.y) / c
      : 0;
  scythePhysic.x = point.x;
  scythePhysic.y = point.y;
  scythePhysic.ok = true;
  const b = clamp((-h / a) * 14 - (g / a) * 3, -0.28, 0.28);
  scythePhysic.v += ((b - scythePhysic.a) * 0.0009 - scythePhysic.v * 0.012) * c;
  scythePhysic.a = clamp(scythePhysic.a + scythePhysic.v * c, -0.28, 0.28);
  const y = !d && !f;
  const v = f ? -f : y ? -1 : 1;
  const point3 = { x: lerp(point.x, point2.x, 0.35), y: lerp(point.y, point2.y, 0.35) };
  const S = (point, L) => ({
    x: point3.x + (point.x - point3.x) * Math.cos(L) - (point.y - point3.y) * Math.sin(L),
    y: point3.y + (point.x - point3.x) * Math.sin(L) + (point.y - point3.y) * Math.cos(L),
  });
  const point4 = S({ x: point2.x - v * 0.9 * a, y: point2.y + 1.25 * a }, scythePhysic.a);
  const point5 = S({ x: point.x + v * 0.95 * a, y: point.y - 1.75 * a }, scythePhysic.a);
  SWB.render.drawScythe(pen, point4.x, point4.y, point5.x, point5.y, a, l, true, y);
  if (y) {
    const point3 = { x: point.x + v * 0.32 * a, y: point.y + 0.12 * a };
    const L = { x: point2.x - v * 0.38 * a, y: point2.y - 0.1 * a };
    pen.save();
    pen.lineCap = "butt";
    pen.strokeStyle = COLORS.ink;
    pen.lineWidth = a * 0.2;
    SWB.engine.line(pen, point3.x, point3.y, L.x, L.y);
    pen.strokeStyle = "#3a2414";
    pen.lineWidth = a * 0.14;
    SWB.engine.line(pen, point3.x, point3.y, L.x, L.y);
    pen.strokeStyle = "rgba(255,255,255,0.12)";
    pen.lineWidth = Math.max(1, a * 0.02);
    SWB.engine.line(pen, point3.x - a * 0.03, point3.y, L.x - a * 0.03, L.y);
    const R = { x: lerp(point3.x, L.x, 0.42), y: lerp(point3.y, L.y, 0.42) };
    pen.fillStyle = "#c9a24a";
    pen.strokeStyle = COLORS.ink;
    pen.lineWidth = Math.max(1, a * 0.03);
    pen.fillRect(R.x - a * 0.1, R.y - a * 0.08, a * 0.2, a * 0.16);
    pen.strokeRect(R.x - a * 0.1, R.y - a * 0.08, a * 0.2, a * 0.16);
    pen.fillStyle = "#3a2414";
    pen.fillRect(R.x - a * 0.045, R.y - a * 0.035, a * 0.09, a * 0.07);
    const I = { x: lerp(point4.x, point5.x, 0.45), y: lerp(point4.y, point5.y, 0.45) };
    pen.strokeStyle = COLORS.ink;
    pen.lineWidth = a * 0.13;
    SWB.engine.line(pen, I.x - a * 0.14, I.y - a * 0.1, I.x + a * 0.14, I.y + a * 0.1);
    pen.strokeStyle = "#3a2414";
    pen.lineWidth = a * 0.08;
    SWB.engine.line(pen, I.x - a * 0.14, I.y - a * 0.1, I.x + a * 0.14, I.y + a * 0.1);
    pen.restore();
  }
};

SWB.render.drawTrail = function (pen, rig, trail, n, a) {
  const trail2 = rig.trail;
  if (!trail2 || trail2.length < 3) return;
  let r = 0;
  for (let i = 1; i < trail2.length; i++) {
    r += Math.hypot(trail2[i].x - trail2[i - 1].x, trail2[i].y - trail2[i - 1].y);
  }
  if (!(r < n * 0.4)) {
    pen.save();
    pen.lineCap = "round";
    if (trail.style === "confetti") {
      const d = ["#ffd23f", "#ff5fa2", "#5fe3c8", "#7fb4ff", "#c06bff", "#ffffff"];
      for (let i = 1; i < trail2.length; i++) {
        const alpha = i / trail2.length;
        for (let j = 0; j < 2; j++) {
          const c = i * 7 + j * 3;
          const x = trail2[i].x + Math.sin(c * 1.7 + a / 180) * n * 0.7;
          const y = trail2[i].y + Math.cos(c * 1.3) * n * 0.5 + (1 - alpha) * n * 0.9;
          pen.save();
          pen.translate(x, y);
          pen.rotate(c + a / 150);
          pen.globalAlpha = alpha;
          pen.fillStyle = d[c % d.length];
          pen.fillRect(-n * 0.14, -n * 0.06, n * 0.28, n * 0.12);
          pen.restore();
        }
      }
    } else if (trail.style === "eggs") {
      const d = ["#ffb3cf", "#9fe8d0", "#c9b6ff", "#fff1a8"];
      for (let f = 2; f < trail2.length; f += 3) {
        const alpha = f / trail2.length;
        const x = trail2[f].x;
        const y = trail2[f].y + (1 - alpha) * n * 0.6;
        const h = n * 0.32 * (0.5 + alpha);
        pen.save();
        pen.translate(x, y);
        pen.rotate(f + a / 300);
        pen.globalAlpha = alpha;
        pen.fillStyle = d[f % d.length];
        pen.strokeStyle = "rgba(20,10,30,.5)";
        pen.lineWidth = Math.max(1, h * 0.12);
        pen.beginPath();
        pen.ellipse(0, 0, h * 0.75, h, 0, 0, Math.PI * 2);
        pen.fill();
        pen.stroke();
        pen.fillStyle = "#ffffff";
        pen.fillRect(-h * 0.7, -h * 0.08, h * 1.4, h * 0.16);
        pen.restore();
      }
    } else if (trail.style === "exo") {
      pen.globalCompositeOperation = "lighter";
      for (let i = 1; i < trail2.length; i++) {
        const f = i / trail2.length;
        const u = Math.sin(i * 0.9 - a / 120) * n * 0.35 * f;
        const point = trail2[i - 1];
        const point2 = trail2[i];
        const lerp2 = Math.round(lerp(58, 157, f));
        const lerp3 = Math.round(lerp(150, 255, f));
        const lerp4 = Math.round(lerp(255, 184, f));
        pen.globalAlpha = f * 0.75;
        pen.strokeStyle = `rgb(${lerp2},${lerp3},${lerp4})`;
        pen.lineWidth = n * 1.9 * f;
        pen.beginPath();
        pen.moveTo(point.x, point.y + u);
        pen.lineTo(point2.x, point2.y + u);
        pen.stroke();
        if (i % 3 === 0) {
          pen.globalAlpha = f;
          pen.fillStyle = "#ffffff";
          pen.beginPath();
          pen.arc(
            point2.x + Math.sin(i + a / 80) * n * 0.6,
            point2.y - Math.cos(i * 1.7 + a / 90) * n * 0.6,
            Math.max(1, n * 0.12),
            0,
            Math.PI * 2,
          );
          pen.fill();
        }
      }
    } else if (trail.style === "bats")
      for (let d = 1; d < trail2.length; d += 2) {
        const f = d / trail2.length;
        const x = trail2[d].x + Math.sin(d * 1.9 + a / 200) * n * 0.5;
        const y = trail2[d].y + Math.cos(d * 1.3 + a / 240) * n * 0.4 - (1 - f) * n * 0.8;
        const c = n * 0.42 * (f + 0.3);
        const h = Math.sin(a / 60 + d) * 0.5;
        pen.globalAlpha = f * 0.95;
        pen.fillStyle = "#120a1c";
        pen.strokeStyle = "rgba(180,107,255,0.6)";
        pen.lineWidth = Math.max(1, c * 0.06);
        pen.beginPath();
        pen.moveTo(x, y);
        for (const side of [-1, 1]) {
          pen.moveTo(x, y);
          pen.quadraticCurveTo(x + side * c * 0.5, y - c * (0.5 + h * 0.5), x + side * c, y - c * 0.1 * h);
          pen.lineTo(x + side * c * 0.75, y + c * 0.15);
          pen.lineTo(x + side * c * 0.5, y + c * 0.05);
          pen.lineTo(x + side * c * 0.25, y + c * 0.2);
          pen.lineTo(x, y);
        }
        pen.fill();
        pen.stroke();
        pen.beginPath();
        pen.arc(x, y, c * 0.18, 0, Math.PI * 2);
        pen.fill();
        pen.fillStyle = "#ff4d4d";
        for (const side of [-1, 1]) {
          pen.beginPath();
          pen.arc(x + side * c * 0.07, y - c * 0.03, Math.max(0.6, c * 0.04), 0, Math.PI * 2);
          pen.fill();
        }
      }
    else if (trail.style === "wisp") {
      pen.globalCompositeOperation = "lighter";
      for (let i = 1; i < trail2.length; i++) {
        const f = i / trail2.length;
        pen.globalAlpha = f * 0.35;
        pen.strokeStyle = "#3dff8a";
        pen.lineWidth = n * 1.2 * f;
        pen.beginPath();
        pen.moveTo(trail2[i - 1].x, trail2[i - 1].y);
        pen.lineTo(trail2[i].x, trail2[i].y);
        pen.stroke();
      }
      for (let d = 0; d < trail2.length; d += 3) {
        const f = d / trail2.length;
        const u = trail2[d].x + Math.sin(d + a / 150) * n * 0.3;
        const p = trail2[d].y - (1 - f) * n * 1;
        const c = n * 0.45 * (f + 0.25);
        const gradient = pen.createRadialGradient(u, p, 0, u, p, c);
        gradient.addColorStop(0, `rgba(230,255,240,${f})`);
        gradient.addColorStop(0.4, `rgba(80,255,150,${0.7 * f})`);
        gradient.addColorStop(1, "rgba(20,160,80,0)");
        pen.globalAlpha = 1;
        pen.fillStyle = gradient;
        pen.beginPath();
        pen.moveTo(u, p - c * 1.6);
        pen.quadraticCurveTo(u + c, p - c * 0.2, u, p + c);
        pen.quadraticCurveTo(u - c, p - c * 0.2, u, p - c * 1.6);
        pen.fill();
      }
    } else if (trail.style === "snow") {
      pen.globalCompositeOperation = "lighter";
      for (let i = 1; i < trail2.length; i++) {
        const f = i / trail2.length;
        pen.globalAlpha = f * 0.35;
        pen.strokeStyle = "#bfe6ff";
        pen.lineWidth = n * 1.4 * f;
        pen.beginPath();
        pen.moveTo(trail2[i - 1].x, trail2[i - 1].y);
        pen.lineTo(trail2[i].x, trail2[i].y);
        pen.stroke();
      }
      pen.globalCompositeOperation = "source-over";
      for (let d = 0; d < trail2.length - 1; d += 2) {
        const f = d / trail2.length;
        const u = n * 0.32 * (f + 0.35);
        const x = trail2[d].x + Math.sin(d * 1.7 + a / 300) * n * 0.4;
        const y = trail2[d].y + Math.cos(d * 1.3) * n * 0.4 + (1 - f) * n * 0.5;
        pen.globalAlpha = f * 0.95;
        pen.save();
        pen.translate(x, y);
        pen.rotate(a / 900 + d);
        pen.strokeStyle = "#ffffff";
        pen.lineWidth = Math.max(1, u * 0.22);
        for (let i = 0; i < 3; i++) {
          pen.rotate(Math.PI / 3);
          SWB.engine.line(pen, -u, 0, u, 0);
          SWB.engine.line(pen, u * 0.55, 0, u * 0.75, -u * 0.2);
          SWB.engine.line(pen, -u * 0.55, 0, -u * 0.75, u * 0.2);
        }
        pen.restore();
      }
    } else if (trail.style === "lights") {
      pen.strokeStyle = "#0f5a2a";
      pen.lineWidth = Math.max(1.5, n * 0.16);
      pen.beginPath();
      for (let i = 0; i < trail2.length; i++) {
        const u = Math.sin(i * 0.8) * n * 0.25;
        if (i) {
          pen.lineTo(trail2[i].x, trail2[i].y + u);
        } else {
          pen.moveTo(trail2[i].x, trail2[i].y + u);
        }
      }
      pen.globalAlpha = 0.85;
      pen.stroke();
      const d = ["#ff3d3d", "#ffd23f", "#4fc3ff", "#7dff6a", "#ff6bd5"];
      for (let f = 1; f < trail2.length; f += 2) {
        const alpha = f / trail2.length;
        const p = (a / 250 + f * 0.5) % 2 < 1.3;
        const color = d[f % d.length];
        const x = trail2[f].x;
        const g = trail2[f].y + Math.sin(f * 0.8) * n * 0.25;
        pen.globalAlpha = alpha;
        pen.save();
        if (p) {
          pen.shadowColor = color;
          pen.shadowBlur = n * 0.9;
        }
        pen.fillStyle = p ? color : SWB.engine.shade(color, 0.5);
        pen.beginPath();
        pen.ellipse(x, g + n * 0.16, n * 0.13, n * 0.2, 0, 0, Math.PI * 2);
        pen.fill();
        pen.restore();
        pen.fillStyle = "#3a3e4a";
        pen.fillRect(x - n * 0.06, g - n * 0.04, n * 0.12, n * 0.08);
      }
    } else if (trail.style === "stars")
      for (let i = 0; i < trail2.length - 1; i++) {
        pen.globalAlpha = i / trail2.length;
        SWB.render.star(
          pen,
          trail2[i].x,
          trail2[i].y,
          n * 0.35 * (i / trail2.length + 0.3),
          i % 2 ? "#fff6c2" : "#ffd43b",
          a / 200 + i,
        );
      }
    else {
      if (trail.col !== "#2a0f3d") {
        pen.globalCompositeOperation = "lighter";
      }
      for (let i = 1; i < trail2.length; i++) {
        const f = i / trail2.length;
        pen.globalAlpha = f * 0.7;
        pen.strokeStyle =
          trail.col === "rainbow"
            ? rainbow(a, i * 30)
            : trail.style === "fire"
              ? i > trail2.length * 0.6
                ? "#ffd43b"
                : "#ff5a1a"
              : trail.col;
        pen.lineWidth = n * 1.8 * f;
        pen.beginPath();
        pen.moveTo(trail2[i - 1].x, trail2[i - 1].y);
        pen.lineTo(trail2[i].x, trail2[i].y);
        pen.stroke();
      }
    }
    pen.restore();
  }
};

SWB.render.drawClones = function (pen, rig, body, look, a, l, emoteActive) {
  const d = game.vt - emoteActive.t0;
  const f = body.u * (rig.sc || 1);
  const phys = rig.phys || rig;
  const p = l ? -1 : 1;
  const c = pen.canvas.width / (Math.hypot(pen.getTransform().a, pen.getTransform().b) || 1);
  const h = Math.min(2.6 * f, c * 0.19);
  let cloneShow = cloneShows.get(phys);
  if (!cloneShow || cloneShow.t0 !== emoteActive.t0) {
    cloneShow = { t0: emoteActive.t0, ph: [0, 1, 2, 3, 4].map(() => newHairPhysics()), flash: false };
    cloneShows.set(phys, cloneShow);
  }
  const b = [
    { id: "en-cote", d: 0 },
    { id: "portal", d: 300 },
    { id: "en-teleport", d: 1000 },
    { id: "en-ciel", d: 700 },
    { id: "en-cote", d: 200 },
  ];
  const y = (x, emo) => {
    const L =
      x === 2
        ? Object.create(rig)
        : {
            ox: 0,
            oy: 0,
            sc: rig.sc || 1,
            sq: 0,
            hit: 0,
            hitDir: 0,
            stun: false,
            phys: cloneShow.ph[x],
            punchK: 0,
            __clone: true,
          };
    L.emo = emo;
    return L;
  };
  const v = d > CLONES_MERGE_START ? Math.min(1, (d - CLONES_MERGE_START) / CLONES_MERGE_MS) : 0;
  const A = v * v * (3 - 2 * v);
  const emoteColor = SWB.render.emoteColor(auraColorOf(look) || "#b46bff", game.vt);
  const P = [0, 4, 1, 3, 2];
  for (const x of P) {
    const k = b[x];
    const L = emoteActive.t0 + k.d;
    const R = game.vt - L;
    if (R < 0) continue;
    const I = CLONE_OFFSETS[x] * h * (1 - A) * p;
    const merged = Object.assign({}, body, { x: body.x + I });
    const ground = body.ground;
    pen.save();
    if (x !== 2) {
      pen.globalAlpha *= 1 - v * 0.9;
    }
    if (x === 4 || (x === 0 && false)) {
      pen.translate(merged.x * 2, 0);
      pen.scale(-1, 1);
    }
    if (k.id === "portal") {
      const $ = clamp(R / 280, 0, 1) * (1 - clamp((R - 1250) / 300, 0, 1));
      const ratio = clamp((R - 250) / 700, 0, 1);
      const F = 1 - Math.pow(1 - ratio, 3);
      const x2 = merged.x;
      const y2 = ground - f * 0.1;
      const K = f * 1.1 * $;
      if ($ > 0) {
        pen.save();
        const gradient = pen.createRadialGradient(x2, y2, 0, x2, y2, K);
        gradient.addColorStop(0, "rgba(10,0,30,0.95)");
        gradient.addColorStop(0.7, hexAlpha(emoteColor, 0.55));
        gradient.addColorStop(1, hexAlpha(emoteColor, 0));
        pen.fillStyle = gradient;
        pen.beginPath();
        pen.ellipse(x2, y2, K, K * 0.3, 0, 0, Math.PI * 2);
        pen.fill();
        pen.globalCompositeOperation = "lighter";
        pen.strokeStyle = hexAlpha(emoteColor, 0.9);
        pen.lineWidth = Math.max(1.5, f * 0.06);
        for (let i = 0; i < 3; i++) {
          pen.beginPath();
          pen.ellipse(
            x2,
            y2,
            K * (0.55 + i * 0.2),
            K * (0.55 + i * 0.2) * 0.3,
            0,
            game.vt / 200 + i * 2,
            game.vt / 200 + i * 2 + Math.PI * 1.3,
          );
          pen.stroke();
        }
        pen.restore();
      }
      if (ratio > 0) {
        pen.save();
        pen.beginPath();
        pen.rect(x2 - f * 4, -10000, f * 8, y2 + 10000);
        pen.clip();
        pen.translate(0, (1 - F) * f * 4.6);
        const rig = y(x, null);
        SWB.render.drawFighterRaw(pen, rig, merged, look, a, l, null);
        pen.restore();
        if (ratio < 1) {
          pen.save();
          pen.globalCompositeOperation = "lighter";
          for (let i = 0; i < 6; i++) {
            const ae = i * 1.05 + game.vt / 150;
            pen.fillStyle = hexAlpha(emoteColor, 0.8 * (1 - ratio));
            pen.beginPath();
            pen.arc(
              x2 + Math.cos(ae) * K * 0.8,
              y2 - ((R % 400) / 400) * f * 2.2 - i * f * 0.15,
              f * 0.05,
              0,
              Math.PI * 2,
            );
            pen.fill();
          }
          pen.restore();
        }
      }
    } else {
      const rig = y(
        x,
        R < SWB.emotes.emoteLength(k.id)
          ? cloneShow["e" + x] && cloneShow["e" + x].t0 === L
            ? cloneShow["e" + x]
            : (cloneShow["e" + x] = { id: k.id, t0: L })
          : null,
      );
      SWB.render.drawFighterWithEffects(pen, rig, merged, look, a, l);
    }
    pen.restore();
    if (v > 0 && v < 1 && x !== 2) {
      pen.save();
      pen.globalCompositeOperation = "lighter";
      pen.strokeStyle = hexAlpha(emoteColor, 0.6 * (1 - v));
      pen.lineWidth = f * 0.5 * (1 - v);
      pen.lineCap = "round";
      pen.beginPath();
      pen.moveTo(body.x + CLONE_OFFSETS[x] * h * p * (1 - Math.max(0, A - 0.25)), body.y + f * 1.6);
      pen.lineTo(merged.x, body.y + f * 1.6);
      pen.stroke();
      pen.restore();
    }
  }
  if (d > CLONES_MERGE_START + CLONES_MERGE_MS - 60) {
    const ratio = clamp((d - CLONES_MERGE_START - CLONES_MERGE_MS + 60) / 450, 0, 1);
    if (!cloneShow.flash) {
      cloneShow.flash = true;
      if (pen === ctx) {
        game.flash = Math.max(game.flash || 0, 0.5);
        if (!reducedMotion) {
          game.shake = Math.max(game.shake || 0, 10);
        }
      }
    }
    if (ratio < 1) {
      pen.save();
      pen.globalCompositeOperation = "lighter";
      const y = body.y + f * 1.4;
      const gradient = pen.createRadialGradient(body.x, y, 0, body.x, y, f * (1 + ratio * 3));
      gradient.addColorStop(0, `rgba(255,255,255,${0.8 * (1 - ratio)})`);
      gradient.addColorStop(0.4, hexAlpha(emoteColor, 0.6 * (1 - ratio)));
      gradient.addColorStop(1, hexAlpha(emoteColor, 0));
      pen.fillStyle = gradient;
      pen.beginPath();
      pen.arc(body.x, y, f * (1 + ratio * 3), 0, Math.PI * 2);
      pen.fill();
      pen.strokeStyle = hexAlpha(emoteColor, 0.9 * (1 - ratio));
      pen.lineWidth = f * 0.12 * (1 - ratio) + 1;
      pen.beginPath();
      pen.ellipse(body.x, body.ground - f * 0.1, f * (0.6 + ratio * 3.5), f * (0.15 + ratio * 0.8), 0, 0, Math.PI * 2);
      pen.stroke();
      pen.restore();
    }
  }
};

const scythePhysics = new WeakMap();
const cloneShows = new WeakMap();
const CLONE_OFFSETS = [-2, -1, 0, 1, 2];
const CLONES_MERGE_START = 2700;
const CLONES_MERGE_MS = 650;

/* calque réduit des images rémanentes */
const ghostView = { cv: null, c: null, k: 0.2 };

SWB.render.ghostLayer = function () {
  if (!ghostView.cv) {
    ghostView.cv = document.createElement("canvas");
    ghostView.c = ghostView.cv.getContext("2d");
  }
  const width = Math.max(1, Math.round(ringCanvas.width * ghostView.k));
  const height = Math.max(1, Math.round(ringCanvas.height * ghostView.k));
  if (ghostView.cv.width !== width || ghostView.cv.height !== height) {
    ghostView.cv.width = width;
    ghostView.cv.height = height;
  }
  return ghostView;
};
