/* Le verre obsidienne : gants, visage et tenue à facettes */

/* ===== ENSEMBLE « VERRE NOIR » : visage, cuirasse et gants d'obsidienne =====
     Obsidienne = verre volcanique : cassure en facettes, arêtes vives, reflets qui balaient la matière.
     Les gants ont leur propre cycle (aucun avantage de jeu, purement visuel) :
     chaque coup fêle et chauffe le verre ; au 5e, il éclate en lames, le cœur en fusion apparaît,
     puis les éclats reviennent et le poing se reforge. */
const glassRandom = (o) => {
  const e = Math.sin(o * 91.7 + 47.3) * 43758.5453;
  return e - Math.floor(e);
};

const glassRamp = (o) => {
  const list = [];
  for (let i = 0; i <= 40; i++) {
    const s = i / 40;
    let n = 0;
    for (; n < o.length - 2 && s > o[n + 1][0];) {
      n++;
    }
    const a = o[n];
    const l = o[n + 1];
    const r = (s - a[0]) / (l[0] - a[0]);
    list.push("rgb(" + [1, 2, 3].map((d) => Math.round(a[d] + (l[d] - a[d]) * r)).join(",") + ")");
  }
  return list;
};

const glassNoir = glassRamp([
  [0, 5, 3, 11],
  [0.32, 23, 13, 46],
  [0.62, 66, 38, 134],
  [0.84, 158, 126, 240],
  [1, 247, 240, 255],
]);
const glassAqua = glassRamp([
  [0, 8, 52, 110],
  [0.32, 20, 96, 178],
  [0.62, 46, 168, 224],
  [0.84, 140, 240, 232],
  [1, 250, 255, 255],
]);
let glassPalette = glassNoir;

const glassTone = (o) => glassPalette[Math.max(0, Math.min(40, Math.round(o * 40)))];

/* maille de facettes dans le disque unité : [triangles], [contour] */
const glassMesh = (o, e, t, s, n) => {
  const list = [];
  const list2 = [];
  for (let i = 0; i < e; i++) {
    const p = ((i + 0.5 * (glassRandom(o + i) - 0.5)) / e) * Math.PI * 2;
    const c = s[0] + (s[1] - s[0]) * glassRandom(o * 3 + i);
    list.push([Math.cos(p) * c, Math.sin(p) * c, p]);
  }
  for (let i = 0; i < t; i++) {
    const p = ((i + 0.35 + 0.4 * glassRandom(o + 50 + i)) / t) * Math.PI * 2;
    const c = 0.46 + 0.16 * glassRandom(o + 70 + i);
    list2.push([Math.cos(p) * c, Math.sin(p) * c, p]);
  }
  const list3 = [];
  const d = (u) => ((u % (Math.PI * 2)) + Math.PI * 2) % (Math.PI * 2);
  const f = (list, p) => {
    let c = 0;
    let h = 9;
    list.forEach((g, index) => {
      const y = Math.abs(((d(g[2]) - d(p) + Math.PI * 3) % (Math.PI * 2)) - Math.PI);
      if (y < h) {
        h = y;
        c = index;
      }
    });
    return list[c];
  };
  const push = (u, p, c) => {
    const h = (u[0] + p[0] + c[0]) / 3;
    const g = (u[1] + p[1] + c[1]) / 3;
    const count = list3.length;
    list3.push([
      u,
      p,
      c,
      h + (glassRandom(o + count * 5) - 0.5) * 0.75,
      g + (glassRandom(o + count * 7) - 0.5) * 0.75,
      glassRandom(o + count * 11),
    ]);
  };
  list.forEach((u, index) => {
    const c = list[(index + 1) % e];
    push(u, c, f(list2, u[2] + d(c[2] - u[2]) / 2));
  });
  list2.forEach((u, index) => {
    const c = list2[(index + 1) % t];
    const h = u[2] + d(c[2] - u[2]) / 2;
    push(u, c, f(list, h));
    push(u, c, n);
  });
  return { tri: list3, rim: list };
};

const glassFist = glassMesh(7, 9, 5, [0.93, 1.07], [0.1, -0.08]);
const glassHead = glassMesh(23, 11, 6, [1.02, 1.06], [0.05, -0.05]);

const glassCracks = [
  [
    [0.92, -0.14],
    [0.55, -0.05],
    [0.34, -0.26],
    [0.02, -0.14],
    [-0.22, -0.32],
  ],
  [
    [0.55, -0.05],
    [0.42, 0.24],
    [0.6, 0.52],
  ],
  [
    [0.02, -0.14],
    [-0.06, 0.2],
    [-0.36, 0.34],
    [-0.4, 0.68],
  ],
  [
    [0.34, -0.26],
    [0.3, -0.62],
    [0.08, -0.86],
  ],
  [
    [-0.06, 0.2],
    [0.2, 0.46],
    [0.12, 0.8],
  ],
  [
    [-0.22, -0.32],
    [-0.52, -0.2],
    [-0.8, -0.36],
  ],
];

const glassPath = (pen, e, t = 1) => {
  const s = (e.length - 1) * t;
  pen.beginPath();
  pen.moveTo(e[0][0], e[0][1]);
  for (let i = 1; i < e.length; i++) {
    const a = Math.min(1, s - i + 1);
    if (a <= 0) break;
    pen.lineTo(lerp(e[i - 1][0], e[i][0], a), lerp(e[i - 1][1], e[i][1], a));
  }
};

/* facettes : la lumière est fixe dans la scène, donc le verre scintille quand la pièce tourne */
const glassFill = (pen, tri, angle, s, n, alpha = 1) => {
  const l = Math.cos(angle);
  const r = Math.sin(angle);
  const d = s / 1500;
  pen.save();
  pen.lineWidth = 0.02;
  pen.lineJoin = "round";
  pen.globalAlpha *= alpha;
  for (const [f, u, p, c, h, g] of tri) {
    const b = c * l - h * r;
    const y = c * r + h * l;
    const v = Math.max(0, -0.5 * b - 0.78 * y);
    const A = Math.pow(Math.max(0, Math.cos(d + g * 6.3)), 26);
    const glassTone2 = glassTone(n + 0.1 * g + 0.62 * v * v + 0.2 * v + 0.55 * A);
    pen.fillStyle = pen.strokeStyle = glassTone2;
    pen.beginPath();
    pen.moveTo(f[0], f[1]);
    pen.lineTo(u[0], u[1]);
    pen.lineTo(p[0], p[1]);
    pen.closePath();
    pen.fill();
    pen.stroke();
  }
  pen.strokeStyle = "rgba(214,190,255,.32)";
  pen.lineWidth = 0.022;
  pen.beginPath();
  for (const [f, u, p] of tri) {
    pen.moveTo(f[0], f[1]);
    pen.lineTo(p[0], p[1]);
    pen.lineTo(u[0], u[1]);
  }
  pen.stroke();
  pen.restore();
};

const glassGlowLine = (pen, alpha, lineWidth, s = 1, color = "#a855ff") => {
  pen.strokeStyle = color;
  pen.globalAlpha = 0.45 * alpha;
  pen.lineWidth = lineWidth * 3.4;
  pen.stroke();
  pen.globalAlpha = alpha;
  pen.strokeStyle = s > 0.5 ? "#ffe9ff" : "#d9b8ff";
  pen.lineWidth = lineWidth;
  pen.stroke();
};

const glassShard = (pen, x, y, s, angle, alpha = 1) => {
  pen.save();
  pen.translate(x, y);
  pen.rotate(angle);
  pen.scale(s, s);
  pen.globalAlpha *= alpha;
  const list = [
    [0, -1.25],
    [0.52, -0.25],
    [0.26, 0.95],
    [-0.34, 0.72],
    [-0.5, -0.3],
  ];
  const r = Math.max(0, Math.sin(angle * 2.1));
  pen.fillStyle = "#0d0719";
  pen.strokeStyle = "#08040f";
  pen.lineWidth = 0.34;
  pen.lineJoin = "round";
  pen.beginPath();
  list.forEach(([x, y], index) => (index ? pen.lineTo(x, y) : pen.moveTo(x, y)));
  pen.closePath();
  pen.stroke();
  pen.fill();
  pen.fillStyle = glassTone(0.42 + 0.3 * r);
  pen.beginPath();
  pen.moveTo(0, -1.25);
  pen.lineTo(0.52, -0.25);
  pen.lineTo(0.26, 0.95);
  pen.lineTo(-0.02, -0.1);
  pen.closePath();
  pen.fill();
  pen.fillStyle = glassTone(0.66 + 0.34 * r);
  pen.beginPath();
  pen.moveTo(0, -1.25);
  pen.lineTo(-0.02, -0.1);
  pen.lineTo(-0.5, -0.3);
  pen.closePath();
  pen.fill();
  pen.restore();
};

SWB.render.glassSkull = function (pen, x, y, s, n) {
  pen.save();
  pen.translate(x, y);
  pen.scale(s, s);
  pen.beginPath();
  pen.arc(0, 0, 0.94, 0, Math.PI * 2);
  pen.clip();
  glassFill(pen, glassHead.tri, 0, n, 0.1);
  pen.globalCompositeOperation = "lighter";
  glassPath(pen, [
    [0.5, -0.8],
    [0.3, -0.42],
    [0.42, -0.1],
    [0.16, 0.2],
    [0.26, 0.6],
  ]);
  glassGlowLine(pen, 0.4 + 0.25 * Math.sin(n / 430), 0.035);
  pen.restore();
};

const glassStates = new WeakMap();
const GLASS = { hits: 5, out: 240, hold: 430, back: 470, cool: 460 };
let activeGlass = null;

SWB.render.glassTick = function (rig, now, look) {
  if (look.gfx !== "verre" && look.outfit !== "o-obs-verre" && look.face !== "f-obs-verre") return (activeGlass = null);
  let glassState = glassStates.get(rig);
  if (!glassState || now < glassState.now - 50) {
    glassState = { heat: 0, k: 0, hit: -1e9, burst: -1e9, side: 1, now: now, seed: 1 };
    glassStates.set(rig, glassState);
  }
  glassState.now = now;
  const n = game.mode === "menu" && !(rig.punchK > 0);
  const a = rig !== game.player && game.mode === "play" && game.game !== "urban" && game.bot?.phase === "strike";
  if (n) {
    /* vitrine : le cycle complet tourne tout seul, un poing puis l'autre */
    const r = Math.floor(now / 1100);
    const d = r % 7;
    glassState.demo = true;
    glassState.heat = d < 5 ? d : 0;
    glassState.hit = r * 1100;
    if (d === 5 && glassState.burst < r * 1100 - 600) {
      glassState.burst = r * 1100;
      glassState.side = Math.floor(r / 7) % 2 ? -1 : 1;
      glassState.seed++;
    }
  } else {
    if (glassState.demo) {
      glassState.demo = false;
      glassState.heat = 0;
      glassState.burst = -1e9;
    }
    const r = rig.punchReturn ? 0 : Math.max(a ? 1 : 0, clamp(rig.punchK || 0, 0, 1));
    if (r > 0.8 && glassState.k <= 0.8) {
      SWB.render.glassStrike(glassState, a ? game.bot.side || 1 : rig.punchSide || 1, true);
    }
    glassState.k = r;
  }
  glassState.ext = clamp(rig.punchK || 0, 0, 1);
  glassState.extSide = rig.punchSide || 0;
  glassState.pain = rig.hit || 0;
  return (activeGlass = glassState);
};

SWB.render.glassStrike = function (glassState, side, t) {
  if (glassState.now - glassState.burst < GLASS.out + GLASS.hold + GLASS.back) return;
  glassState.hit = glassState.now;
  glassState.side = side;
  glassState.heat++;
  if (glassState.heat >= GLASS.hits) {
    glassState.heat = 0;
    glassState.burst = glassState.now;
    glassState.seed++;
    if (t) {
      SWB.render.glassSound(1);
    }
    return;
  }
  if (t) {
    SWB.render.glassSound(0, glassState.heat);
  }
};

SWB.render.glassSound = function (o, heat = 0) {
  if (game.mode !== "play" || !audioCtx) return;
  try {
    if (!o) {
      SWB.engine.noise(0.05, 0.045, 5200 + heat * 500, 9);
      return;
    }
    SWB.engine.noise(0.22, 0.13, 3600, 1.2);
    SWB.engine.noise(0.34, 0.07, 7400, 6);
    [0, 70, 130, 210].forEach((t, index) =>
      setTimeout(() => game.mode === "play" && SWB.engine.noise(0.07, 0.05, 6200 + index * 900, 14), t),
    );
    setTimeout(
      () => game.mode === "play" && SWB.engine.noise(0.16, 0.06, 2100, 5),
      GLASS.out + GLASS.hold + GLASS.back - 60,
    );
  } catch (err) {
    SWB.engine.reportIncident("render.glassSound", err);
  }
};

SWB.render.glassGlove = function (pen, x2, y, s, angle2, look, now, r, d) {
  const f = activeGlass || { heat: 2, hit: -1e9, burst: -1e9, side: 0, now: now, ext: 0, seed: 1 };
  const now2 = f.now;
  const p = d || f.side === r || !f.side;
  const c = p ? now2 - f.burst : 1e9;
  const h = GLASS.out + GLASS.hold;
  const g = h + GLASS.back;
  const b = c >= 0 && c < g + GLASS.cool;
  const alpha = b ? clamp((c - g) / GLASS.cool, 0, 1) : 1;
  const v = b ? 0 : f.heat / (GLASS.hits - 1);
  const A = !reducedMotion && p ? Math.max(0, 1 - (now2 - f.hit) / 220) : 0;
  const S = f.extSide === r || d ? f.ext || 0 : 0;
  const angle = d ? 0 : angle2;
  const x = d ? 1 : -(r || 1);
  pen.save();
  pen.translate(x2, y);
  pen.rotate(angle);
  pen.scale(s, s);
  pen.lineJoin = "round";
  pen.lineCap = "round";
  const lineWidth = Math.max(1.3, s * 0.12) / s;
  const L = () => {
    pen.beginPath();
    glassFist.rim.forEach(([x, I], index) => (index ? pen.lineTo(x, I * 0.92) : pen.moveTo(x, I * 0.92)));
    pen.closePath();
  };
  if (!d) {
    /* manchette : trois lames emboîtées */
    pen.strokeStyle = COLORS.ink;
    pen.lineWidth = lineWidth;
    for (const [x, y, E] of [
      [-1.62, 0.5, 0.16],
      [-1.36, 0.6, 0.3],
      [-1.08, 0.68, 0.22],
    ]) {
      pen.fillStyle = glassTone(E);
      pen.beginPath();
      pen.moveTo(x, -y);
      pen.lineTo(x + 0.42, -y * 0.86);
      pen.lineTo(x + 0.42, y * 0.86);
      pen.lineTo(x, y);
      pen.lineTo(x + 0.1, 0);
      pen.closePath();
      pen.fill();
      pen.stroke();
    }
    pen.beginPath();
    pen.moveTo(-0.84, -0.5);
    pen.lineTo(-0.76, 0);
    pen.lineTo(-0.84, 0.5);
    glassGlowLine(pen, 0.5 + 0.4 * v, 0.05);
    pen.globalAlpha = 1;
    pen.fillStyle = glassTone(0.3);
    pen.strokeStyle = COLORS.ink;
    pen.lineWidth = lineWidth;
    pen.beginPath();
    pen.moveTo(-0.5, x * 0.55);
    pen.lineTo(0.1, x * 0.98);
    pen.lineTo(0.56, x * 0.7);
    pen.lineTo(0.3, x * 0.4);
    pen.closePath();
    pen.fill();
    pen.stroke();
  }
  /* lames de phalanges : elles jaillissent avec l'allonge du coup */
  const D = b && c < g ? 0 : 0.14 + 0.62 * S + 0.1 * v;
  if (D > 0 && !d) {
    pen.strokeStyle = COLORS.ink;
    pen.lineWidth = lineWidth * 0.8;
    for (const [y, I] of [
      [-0.5, 0.75],
      [-0.16, 1],
      [0.2, 0.95],
      [0.52, 0.68],
    ]) {
      const x = 0.82 - Math.abs(y) * 0.3;
      const x2 = x + 0.22 + D * I;
      pen.fillStyle = glassTone(0.34);
      pen.beginPath();
      pen.moveTo(x, y - 0.15);
      pen.lineTo(x2, y);
      pen.lineTo(x, y + 0.15);
      pen.closePath();
      pen.fill();
      pen.stroke();
      pen.fillStyle = glassTone(0.88);
      pen.beginPath();
      pen.moveTo(x, y - 0.12);
      pen.lineTo(x2 - 0.05, y);
      pen.lineTo(x, y - 0.02);
      pen.closePath();
      pen.fill();
    }
  }
  if (b && c < g + GLASS.cool) {
    /* cœur en fusion pendant que les éclats volent */
    const radiusX = 0.74 + 0.05 * Math.sin(now2 / 55);
    const gradient = pen.createRadialGradient(0.1, -0.08, 0.05, 0, 0, radiusX);
    gradient.addColorStop(0, "#fff6ff");
    gradient.addColorStop(0.32, "#ffb3f0");
    gradient.addColorStop(0.66, "#9a3dff");
    gradient.addColorStop(1, "#250a55");
    pen.save();
    pen.shadowColor = "#c56bff";
    pen.shadowBlur = s * 1.1;
    pen.fillStyle = gradient;
    pen.beginPath();
    pen.ellipse(0, 0, radiusX, radiusX * 0.92, 0, 0, Math.PI * 2);
    pen.fill();
    pen.restore();
  }
  if (alpha > 0) {
    pen.save();
    pen.globalAlpha *= alpha;
    pen.shadowColor = "#9b5cff";
    pen.shadowBlur = s * (0.25 + 0.9 * v + A);
    pen.fillStyle = "#0a0614";
    L();
    pen.fill();
    pen.shadowBlur = 0;
    pen.save();
    L();
    pen.clip();
    pen.scale(1, 0.92);
    glassFill(pen, glassFist.tri, angle, now2 + r * 400, 0.1 + 0.07 * v + 0.3 * (1 - alpha));
    if (v > 0 || A > 0) {
      const gradient = pen.createRadialGradient(0.15, -0.05, 0, 0.15, -0.05, 0.95);
      gradient.addColorStop(0, `rgba(255,120,235,${0.5 * v + 0.35 * A})`);
      gradient.addColorStop(0.5, `rgba(150,60,255,${0.3 * v + 0.2 * A})`);
      gradient.addColorStop(1, "rgba(90,31,209,0)");
      pen.globalCompositeOperation = "lighter";
      pen.fillStyle = gradient;
      pen.fillRect(-1.2, -1.2, 2.4, 2.4);
      const I = Math.ceil(v * glassCracks.length);
      const alpha = 0.72 + 0.28 * Math.sin(now2 / 130 + r);
      for (let i = 0; i < I; i++) {
        glassPath(pen, glassCracks[i], i === I - 1 ? clamp((now2 - f.hit) / 160, 0, 1) : 1);
        glassGlowLine(pen, alpha, 0.05 + 0.02 * A);
      }
      pen.globalAlpha = 1;
    }
    pen.restore();
    pen.strokeStyle = COLORS.ink;
    pen.lineWidth = lineWidth;
    L();
    pen.stroke();
    pen.restore();
  }
  if (!reducedMotion && save.settings.dfx !== "off") {
    pen.save();
    pen.rotate(-angle);
    if (!b)
      for (let i = 0; i < f.heat; i++) {
        const I = now2 / 620 + (i / Math.max(1, f.heat)) * Math.PI * 2 + r;
        const E = 1.4 + 0.08 * Math.sin(now2 / 170 + i);
        glassShard(pen, Math.cos(I) * E, Math.sin(I) * E * 0.62, 0.17 + 0.05 * (i % 2), I * 1.7);
      }
    else {
      if (c < 340) {
        const R = c / 340;
        pen.globalAlpha = 1 - R;
        pen.strokeStyle = "#f3e6ff";
        pen.lineWidth = 0.22 * (1 - R);
        pen.beginPath();
        pen.arc(0, 0, 0.7 + 2.9 * (1 - Math.pow(1 - R, 3)), 0, Math.PI * 2);
        pen.stroke();
      }
      const R = 1 - Math.pow(1 - clamp(c / GLASS.out, 0, 1), 3);
      const smoothPose = SWB.render.smoothPose((c - h) / GLASS.back);
      const E = d ? Math.PI / 2 : angle2;
      if (smoothPose < 1)
        for (let i = 0; i < 13; i++) {
          const glassRandom2 = glassRandom(f.seed * 17 + i);
          const glassRandom3 = glassRandom(f.seed * 29 + i * 3);
          const F =
            E +
            (i < 9 ? (glassRandom2 - 0.5) * 2.3 : Math.PI + (glassRandom2 - 0.5) * 2.6) +
            smoothPose * (i % 2 ? 2.1 : -2.1);
          const V =
            (i < 9 ? 1.6 + 2.6 * glassRandom3 : 1 + 1.2 * glassRandom3) *
            R *
            (1 + 0.05 * clamp((c - GLASS.out) / GLASS.hold, 0, 1)) *
            (1 - smoothPose);
          glassShard(
            pen,
            Math.cos(F) * V,
            Math.sin(F) * V + 0.12 * R * (1 - smoothPose),
            0.2 + 0.22 * glassRandom3,
            glassRandom2 * 6 + (c / 95) * (1 - smoothPose * 0.7) * (i % 2 ? 1 : -1),
            1,
          );
        }
      if (c > g - 40 && c < g + 260) {
        const ratio = clamp((c - g + 40) / 300, 0, 1);
        pen.globalAlpha = 1 - ratio;
        pen.strokeStyle = "#d9b8ff";
        pen.lineWidth = 0.13 * (1 - ratio) + 0.02;
        pen.beginPath();
        pen.arc(0, 0, 1.9 - 0.85 * ratio, 0, Math.PI * 2);
        pen.stroke();
      }
    }
    pen.restore();
  }
  pen.restore();
};

/* visage : tout le crâne est en verre taillé, et il réagit */
SWB.render.glassFace = function (pen, x, y2, s, n, expressionMood, l) {
  const r = l > 0.35 ? "hit" : expressionMood === "grin" ? "joy" : expressionMood || "base";
  const d = r === "hit";
  const f = r === "out";
  const u = 0.65 + 0.35 * Math.sin(n / 430);
  const alpha = f ? 0.22 : d ? 1 : r === "sad" ? 0.55 : r === "hard" ? 1 : 0.86;
  pen.save();
  pen.translate(x, y2);
  pen.scale(s, s);
  pen.lineCap = "round";
  pen.lineJoin = "round";
  pen.save();
  pen.beginPath();
  pen.arc(0, 0, 0.985, 0, Math.PI * 2);
  pen.clip();
  glassFill(pen, glassHead.tri, 0, n, d ? 0.26 : 0.1);
  {
    const v = ((n / 3400) % 1) * 3.6 - 1.8;
    const gradient = pen.createLinearGradient(v - 0.3, -0.2, v + 0.3, 0.2);
    gradient.addColorStop(0, "rgba(255,255,255,0)");
    gradient.addColorStop(0.5, "rgba(236,222,255,.34)");
    gradient.addColorStop(1, "rgba(255,255,255,0)");
    pen.fillStyle = gradient;
    pen.fillRect(-1, -1, 2, 2);
  }
  pen.globalCompositeOperation = "lighter";
  glassPath(pen, [
    [-0.62, -0.86],
    [-0.44, -0.55],
    [-0.52, -0.36],
    [-0.36, -0.08],
    [-0.46, 0.24],
    [-0.3, 0.42],
    [-0.4, 0.8],
  ]);
  glassGlowLine(pen, f ? 0.25 : 0.35 + 0.45 * u, 0.035);
  if (d || r === "hard")
    for (const v of [
      [
        [0.9, -0.45],
        [0.6, -0.42],
        [0.5, -0.2],
        [0.62, 0.02],
      ],
      [
        [0.2, -0.95],
        [0.1, -0.6],
        [0.24, -0.4],
      ],
      [
        [0.72, 0.66],
        [0.42, 0.5],
        [0.3, 0.62],
      ],
    ]) {
      glassPath(pen, v);
      glassGlowLine(pen, d ? 1 : 0.55 * u, 0.035, d ? 1 : 0);
    }
  pen.restore();
  pen.save();
  const c = !f && !d && r !== "joy" && r !== "shock" && n % 4300 < 120;
  const color = r === "hard" ? "#ff4fd8" : "#a24dff";
  const g = (v) => {
    pen.save();
    pen.shadowColor = color;
    pen.shadowBlur = s * 0.3 * alpha;
    pen.globalAlpha = alpha;
    pen.fillStyle = color;
    v();
    pen.fill();
    pen.restore();
  };
  const b = (v, A) => {
    pen.save();
    pen.shadowColor = color;
    pen.shadowBlur = s * 0.28 * alpha;
    pen.globalAlpha = alpha;
    glassPath(pen, v);
    pen.strokeStyle = color;
    pen.lineWidth = A * 1.9;
    pen.stroke();
    pen.shadowBlur = 0;
    pen.strokeStyle = "#fbefff";
    pen.lineWidth = A * 0.75;
    pen.stroke();
    pen.restore();
  };
  const y = (list, A) => {
    pen.beginPath();
    list.forEach(([S, y], index) => (index ? pen.lineTo(S * A, y) : pen.moveTo(S * A, y)));
    pen.closePath();
  };
  for (const side of [-1, 1]) {
    const A = (list) => list.map(([P, x]) => [P * side, x]);
    if (f) {
      b(
        A([
          [0.24, -0.18],
          [0.46, 0.04],
        ]),
        0.06,
      );
      b(
        A([
          [0.46, -0.18],
          [0.24, 0.04],
        ]),
        0.06,
      );
    } else if (d)
      b(
        A([
          [0.52, -0.2],
          [0.24, -0.06],
          [0.52, 0.08],
        ]),
        0.075,
      );
    else if (r === "joy")
      b(
        A([
          [0.2, 0.02],
          [0.37, -0.2],
          [0.56, 0.02],
        ]),
        0.08,
      );
    else if (c || r === "breath")
      b(
        A([
          [0.22, -0.06],
          [0.54, -0.1],
        ]),
        0.05,
      );
    else {
      const list =
        r === "shock"
          ? [
              [0.18, -0.08],
              [0.37, -0.32],
              [0.56, -0.08],
              [0.37, 0.16],
            ]
          : r === "hard"
            ? [
                [0.14, 0.03],
                [0.6, -0.26],
                [0.52, -0.02],
                [0.3, 0.09],
              ]
            : r === "sad"
              ? [
                  [0.16, -0.18],
                  [0.36, -0.16],
                  [0.6, 0.02],
                  [0.34, 0.04],
                ]
              : [
                  [0.14, -0.03],
                  [0.36, -0.21],
                  [0.62, -0.17],
                  [0.44, 0.05],
                ];
      g(() => y(list, side));
      const P = list.reduce((total, L) => total + L[0], 0) / 4;
      const x = list.reduce((total, L) => total + L[1], 0) / 4;
      pen.globalAlpha = alpha;
      pen.fillStyle = "#fff4ff";
      y(
        list.map(([k, L]) => [P + (k - P) * 0.48, x + (L - x) * 0.42]),
        side,
      );
      pen.fill();
      pen.globalAlpha = 1;
    }
  }
  if (r === "shock") {
    g(() =>
      y(
        [
          [-0.13, 0.47],
          [0, 0.32],
          [0.13, 0.47],
          [0, 0.66],
        ],
        1,
      ),
    );
  } else {
    b(
      {
        joy: [
          [-0.42, 0.3],
          [-0.24, 0.48],
          [-0.1, 0.42],
          [0.06, 0.54],
          [0.2, 0.42],
          [0.42, 0.26],
        ],
        hard: [
          [-0.34, 0.5],
          [-0.2, 0.4],
          [-0.08, 0.52],
          [0.06, 0.4],
          [0.2, 0.52],
          [0.34, 0.42],
        ],
        sad: [
          [-0.26, 0.56],
          [-0.08, 0.44],
          [0.08, 0.48],
          [0.26, 0.58],
        ],
        hit: [
          [-0.26, 0.42],
          [-0.06, 0.52],
          [0.1, 0.4],
          [0.28, 0.5],
        ],
        out: [
          [-0.24, 0.47],
          [0.24, 0.47],
        ],
      }[r] || [
        [-0.27, 0.45],
        [-0.08, 0.41],
        [0.08, 0.48],
        [0.28, 0.42],
      ],
      0.055,
    );
  }
  pen.restore();
  pen.restore();
};

/* cuirasse : plaques de verre, cœur battant, épaules et dos en lames */
const glassPlate = (pen, list, t, ink, lineWidth) => {
  pen.fillStyle = glassTone(t);
  pen.beginPath();
  list.forEach((a, index) => (index ? pen.lineTo(a.x, a.y) : pen.moveTo(a.x, a.y)));
  pen.closePath();
  pen.fill();
  if (ink) {
    pen.strokeStyle = ink;
    pen.lineWidth = lineWidth;
    pen.stroke();
  }
};

const glassBlade = (pen, e, t, s, n, a, lineWidth) => {
  const r = Math.cos(s);
  const d = Math.sin(s);
  const f = -d * a;
  const u = r * a;
  const p = { x: e + r * n, y: t + d * n };
  glassPlate(pen, [{ x: e + f, y: t + u }, p, { x: e - f, y: t - u }], 0.2, COLORS.ink, lineWidth);
  glassPlate(
    pen,
    [
      { x: e + f * 0.8, y: t + u * 0.8 },
      { x: e + r * n * 0.93, y: t + d * n * 0.93 },
      { x: e + f * 0.05, y: t + u * 0.05 },
    ],
    0.72,
  );
};

const glassLimb = (pen, point, point2, s, n, a, l, r, lineWidth, f) => {
  const u = point2.x - point.x;
  const p = point2.y - point.y;
  const distance = Math.hypot(u, p) || 1;
  const h = (-p / distance) * s;
  const g = (u / distance) * s;
  const b = (v, A) => ({ x: point.x + u * v + h * A, y: point.y + p * v + g * A });
  const y = (v) => 0.12 * Math.sin(r / 800 + f + v * 2.1);
  glassPlate(
    pen,
    [
      b(0.02, -n * 0.8),
      b(0.2, -n),
      b(0.6, -a * 1.12),
      b(0.94, -a * 0.8),
      b(1, 0),
      b(0.94, a * 0.8),
      b(0.6, a * 1.12),
      b(0.2, n),
      b(0.02, n * 0.8),
    ],
    0.12,
    COLORS.ink,
    lineWidth,
  );
  glassPlate(pen, [b(0.02, -n * 0.75), b(0.2, -n * 0.92), b(0.42, 0), b(0.05, 0.02)], 0.4 + y(0));
  glassPlate(pen, [b(0.2, -n * 0.92), b(0.6, -a * 1.02), b(0.42, 0)], 0.6 + y(1));
  glassPlate(pen, [b(0.6, -a * 1.02), b(0.96, -a * 0.6), b(0.98, 0), b(0.42, 0)], 0.32 + y(2));
  glassPlate(pen, [b(0.42, 0), b(0.98, 0), b(0.6, a)], 0.2 + y(3));
  glassPlate(pen, [b(0.05, 0.02), b(0.42, 0), b(0.24, n * 0.9)], 0.26 + y(4));
};

SWB.render.glassOutfit = function (pen, e, t, s, n, a) {
  const { u: l, t: r, st: d, front: f, SV: u, neck: point } = t;
  const c = activeGlass;
  const h = c ? c.heat / 4 : 0;
  const hit = Math.max(0, d.hit || 0);
  const lineWidth = Math.max(1, l * 0.045);
  const y = !reducedMotion && c ? Math.max(0, 1 - (r - c.burst) / 700) : 0;
  const v = 0.5 + 0.5 * Math.sin(r / 330);
  /* jambes : cuissot, genou en lame, tibia */
  n((limb, R) => {
    const hip = t.hip || { x: t.cbx, y: t.bot };
    glassLimb(
      pen,
      { x: hip.x + R * 0.12 * l, y: hip.y + 0.1 * l },
      { x: limb.kx, y: limb.ky },
      l,
      0.23,
      0.15,
      R,
      r,
      lineWidth,
      3,
    );
    glassLimb(pen, { x: limb.kx, y: limb.ky }, { x: limb.fx, y: limb.fy }, l, 0.2, 0.13, R, r, lineWidth, 8);
    glassPlate(
      pen,
      [
        [-0.17, -0.02],
        [0, -0.2],
        [0.17, -0.02],
        [0.05, 0.2],
        [-0.05, 0.2],
      ].map(([E, D]) => ({ x: limb.kx + E * l, y: limb.ky + D * l })),
      0.3,
      COLORS.ink,
      lineWidth,
    );
    glassPlate(
      pen,
      [
        [-0.13, -0.02],
        [0, -0.16],
        [0, 0.15],
      ].map(([E, D]) => ({ x: limb.kx + E * l, y: limb.ky + D * l })),
      0.78,
    );
  });
  /* tassettes : trois lames qui protègent les hanches */
  {
    const hip = t.hip || { x: t.cbx, y: t.bot };
    const R = u ? 0.6 : 1;
    const I = (list) => list.map(([D, O]) => ({ x: hip.x + D * R * l, y: hip.y + O * l }));
    for (const side of [-1, 1]) {
      glassPlate(
        pen,
        I([
          [0.1 * side, -0.14],
          [0.42 * side, -0.16],
          [0.5 * side, 0.26],
          [0.33 * side, 0.52],
          [0.16 * side, 0.24],
        ]),
        0.18,
        COLORS.ink,
        lineWidth,
      );
      glassPlate(
        pen,
        I([
          [0.12 * side, -0.12],
          [0.4 * side, -0.14],
          [0.33 * side, 0.46],
        ]),
        side < 0 ? 0.6 : 0.4,
      );
    }
    glassPlate(
      pen,
      I([
        [-0.17, -0.14],
        [0.17, -0.14],
        [0.13, 0.22],
        [0, 0.46],
        [-0.13, 0.22],
      ]),
      0.24,
      COLORS.ink,
      lineWidth,
    );
    glassPlate(
      pen,
      I([
        [-0.15, -0.12],
        [0.02, -0.12],
        [0, 0.41],
        [-0.11, 0.2],
      ]),
      0.7,
    );
  }
  /* torse */
  pen.save();
  clipTorso(pen);
  const list = [];
  for (let i = 0; i <= 5; i++) {
    const list2 = [];
    for (let j = 0; j <= 4; j++) {
      const E = i * 9 + j;
      const D = i > 0 && i < 5 ? (glassRandom(E) - 0.5) * 0.1 : 0;
      const O = j > 0 && j < 4 ? (glassRandom(E + 40) - 0.5) * 0.24 : 0;
      list2.push(s(i / 5 + D, (j / 4) * 2.3 - 1.15 + O));
    }
    list.push(list2);
  }
  for (let i = 0; i < 5; i++)
    for (let j = 0; j < 4; j++) {
      const I = list[i][j];
      const E = list[i][j + 1];
      const D = list[i + 1][j + 1];
      const O = list[i + 1][j];
      [
        [I, E, O],
        [E, D, O],
      ].forEach(($, index) => {
        const F = i * 8 + j * 2 + index;
        const glassRandom2 = glassRandom(F + 3);
        const U = (j - 1.5) / 2 + (glassRandom2 - 0.5);
        const K = Math.pow(Math.max(0, Math.cos(r / 1300 + glassRandom2 * 6.3 + (d.ox || 0) * 0.02)), 22);
        glassPlate(
          pen,
          $,
          0.1 + 0.3 * Math.max(0, -U * 0.7 + (2 - i) * 0.16) + 0.1 * glassRandom2 + 0.5 * K + 0.25 * hit,
        );
        pen.strokeStyle = "rgba(200,170,255,.22)";
        pen.lineWidth = Math.max(0.6, l * 0.012);
        pen.stroke();
      });
    }
  /* veines de fusion : elles suivent la chaleur des gants et s'embrasent quand on encaisse */
  const point2 = f || u ? s(0.34, 0) : s(0.3, 0);
  const alpha = Math.min(1, 0.4 + 0.3 * v + 0.45 * h + hit + y);
  const x = (list, R) => {
    const I = list.map(([E, D]) => {
      const point = s(E, D);
      return [point.x, point.y];
    });
    glassPath(pen, I, R);
    glassGlowLine(pen, alpha, Math.max(0.9, l * 0.026), h + hit + y);
  };
  pen.globalCompositeOperation = "lighter";
  for (const L of f || u
    ? [
        [
          [0.34, 0],
          [0.2, 0.42],
          [0.24, 0.72],
          [0.1, 1],
        ],
        [
          [0.34, 0],
          [0.24, -0.4],
          [0.12, -0.62],
          [0.14, -1],
        ],
        [
          [0.34, 0],
          [0.55, 0.26],
          [0.6, 0.6],
          [0.84, 0.72],
        ],
        [
          [0.34, 0],
          [0.52, -0.3],
          [0.7, -0.24],
          [0.86, -0.66],
        ],
        [
          [0.34, 0],
          [0.62, 0.02],
          [0.78, 0.14],
          [1, 0.02],
        ],
      ]
    : [
        [
          [0.06, 0],
          [0.24, 0.08],
          [0.42, -0.08],
          [0.6, 0.07],
          [0.8, -0.05],
          [1, 0],
        ],
        [
          [0.24, 0.08],
          [0.2, 0.5],
          [0.08, 0.86],
        ],
        [
          [0.42, -0.08],
          [0.4, -0.5],
          [0.24, -0.9],
        ],
      ])
    x(L, 1);
  pen.globalAlpha = 1;
  pen.globalCompositeOperation = "source-over";
  pen.restore();
  /* cœur de cristal */
  if (f || u) {
    const L = l * 0.2 * (1 + 0.05 * v + 0.16 * (h + y));
    const R = u ? point2.x + t.YAW * 0 : point2.x;
    const gradient = pen.createRadialGradient(R, point2.y, 0, R, point2.y, L * 2.4);
    gradient.addColorStop(0, `rgba(214,130,255,${0.55 + 0.35 * v})`);
    gradient.addColorStop(1, "rgba(120,40,255,0)");
    pen.save();
    pen.globalCompositeOperation = "lighter";
    pen.fillStyle = gradient;
    pen.fillRect(R - L * 2.4, point2.y - L * 2.4, L * 4.8, L * 4.8);
    pen.restore();
    const list = [
      [0, -1.15],
      [0.8, -0.35],
      [0.5, 0.85],
      [0, 1.25],
      [-0.5, 0.85],
      [-0.8, -0.35],
    ].map(([D, O]) => ({ x: R + D * L * (u ? 0.6 : 1), y: point2.y + O * L }));
    glassPlate(pen, list, 0.6, COLORS.ink, lineWidth);
    list.forEach((D, index) =>
      glassPlate(pen, [{ x: R, y: point2.y }, D, list[(index + 1) % 6]], [0.95, 0.74, 0.56, 0.5, 0.7, 0.88][index]),
    );
  }
  /* épaulières */
  for (const side of [-1, 1]) {
    const point = s(0.03, side * 0.98);
    const I = side > 0 ? 0 : Math.PI;
    if (u && side < 0) continue;
    for (const [E, D, O] of [
      [0.15, 0.36, 0.11],
      [-0.42, 0.46, 0.12],
      [-1, 0.36, 0.1],
    ])
      glassBlade(
        pen,
        point.x - side * 0.05 * l,
        point.y + 0.06 * l,
        I + side * E,
        l * (D + 0.03 * v + 0.12 * y),
        l * O,
        lineWidth,
      );
    const list = [
      [-0.24, 0.02],
      [0.02, -0.12],
      [0.24, 0.05],
      [0.16, 0.24],
      [-0.12, 0.26],
    ].map(([D, O]) => ({ x: point.x + D * l * side, y: point.y + (O + 0.02) * l }));
    glassPlate(pen, list, 0.24, COLORS.ink, lineWidth);
    glassPlate(pen, [list[0], list[1], list[2], { x: point.x, y: point.y + 0.12 * l }], 0.66);
  }
  /* dos : crête de lames */
  if (a)
    for (let i = 0; i < 4; i++) {
      const point = s(0.12 + i * 0.21, 0);
      glassPlate(
        pen,
        [
          { x: point.x - 0.13 * l, y: point.y },
          { x: point.x, y: point.y - (0.2 - i * 0.015) * l },
          { x: point.x + 0.13 * l, y: point.y },
          { x: point.x, y: point.y + 0.14 * l },
        ],
        0.3,
        COLORS.ink,
        lineWidth,
      );
      glassPlate(
        pen,
        [
          { x: point.x - 0.1 * l, y: point.y },
          { x: point.x, y: point.y - 0.17 * l },
          { x: point.x, y: point.y + 0.11 * l },
        ],
        0.8,
      );
    }
  /* col taillé */
  if (!a)
    for (const side of [-1, 1])
      glassPlate(
        pen,
        [
          { x: point.x + side * 0.05 * l, y: point.y + 0.16 * l },
          { x: point.x + side * 0.42 * l, y: point.y - 0.14 * l },
          { x: point.x + side * 0.36 * l, y: point.y + 0.12 * l },
        ],
        0.62,
        COLORS.ink,
        lineWidth,
      );
  /* éclats arrachés quand on prend un coup */
  if (hit > 0.15 && !reducedMotion && save.settings.dfx !== "off")
    for (let i = 0; i < 5; i++) {
      const R = 1 - hit;
      const point = s(0.2 + 0.5 * glassRandom(i), 0);
      const E = (glassRandom(i + 9) - 0.5) * 3.4;
      glassShard(
        pen,
        point.x + E * l * (0.3 + R),
        point.y - l * 0.5 * R + l * 1.7 * R * R,
        l * 0.13,
        R * 9 + i,
        Math.min(1, hit * 1.6),
      );
    }
};

SWB.render.glassArm = function (pen, point3, point, point2, n, a) {
  const l = n / 0.3;
  const lineWidth = Math.max(1, l * 0.045);
  glassLimb(pen, point3, point, l, 0.17, 0.14, 1, a, lineWidth, 5);
  glassLimb(
    pen,
    point,
    { x: lerp(point.x, point2.x, 0.86), y: lerp(point.y, point2.y, 0.86) },
    l,
    0.18,
    0.13,
    1,
    a,
    lineWidth,
    11,
  );
  glassPlate(
    pen,
    [
      [-0.15, 0],
      [0, -0.16],
      [0.15, 0],
      [0, 0.16],
    ].map(([d, f]) => ({ x: point.x + d * l, y: point.y + f * l })),
    0.62,
    COLORS.ink,
    lineWidth,
  );
};
