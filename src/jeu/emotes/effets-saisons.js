/* Effets des emotes de saison (Noël, Halloween, saisons 3 et 4) */

SWB.emotes.drawSeason3EmoteFx = function (pen, emoteFrame, s, n, a, ground) {
  const r = emoteFrame.ms;
  if (emoteFrame.fx === "confet") {
    const random = SWB.combat.mulberry32(27);
    const f = ["#ffd23f", "#ff5fa2", "#5fe3c8", "#7fb4ff", "#c06bff", "#ffffff"];
    const u = 2700;
    const p = (r - u) / 1000;
    if (p > 0) {
      for (let i = 0; i < 46; i++) {
        const h = (random() - 0.5) * a * 7;
        const g = -a * (3 + random() * 3);
        const b = random() * 6;
        const x = s + h * Math.min(p, 1.2) * 0.55;
        const y = n - a * 0.6 + g * p + a * 4.5 * p * p;
        const angle = b + r / 120;
        if (!(y > ground)) {
          pen.save();
          pen.translate(x, y);
          pen.rotate(angle);
          pen.globalAlpha = clamp(2.2 - p, 0, 1);
          pen.fillStyle = f[i % f.length];
          pen.fillRect(-a * 0.09, -a * 0.04, a * 0.18, a * 0.08);
          pen.restore();
        }
      }
      pen.save();
      pen.globalCompositeOperation = "lighter";
      SWB.render.drawSeason3Fireworks(pen, s, n - a * 0.6, a * 1.4, r - u, 3, 1);
      pen.restore();
    }
  }
  if (emoteFrame.fx === "eggs") {
    const d = ["#ffb3cf", "#9fe8d0", "#c9b6ff", "#fff1a8"];
    for (let i = 0; i < 5; i++) {
      const u = (r / 1600 + i / 5) % 1;
      const x = s + (i - 2) * a * 0.9 + Math.sin(u * Math.PI * 2) * a * 0.2;
      const y = ground - a * 0.2 - Math.abs(Math.sin(u * Math.PI * 3)) * a * 0.5;
      const h = a * 0.22;
      pen.save();
      pen.translate(x, y);
      pen.rotate(Math.sin(u * 9) * 0.4);
      pen.fillStyle = d[i % 4];
      pen.strokeStyle = "rgba(20,10,30,.6)";
      pen.lineWidth = Math.max(1, h * 0.12);
      pen.beginPath();
      pen.ellipse(0, 0, h * 0.75, h, 0, 0, Math.PI * 2);
      pen.fill();
      pen.stroke();
      pen.strokeStyle = "#ffffff";
      pen.lineWidth = Math.max(1, h * 0.14);
      pen.beginPath();
      pen.moveTo(-h * 0.7, 0);
      pen.lineTo(-h * 0.3, h * 0.2);
      pen.lineTo(0, 0);
      pen.lineTo(h * 0.3, h * 0.2);
      pen.lineTo(h * 0.7, 0);
      pen.stroke();
      pen.restore();
    }
  }
};

SWB.emotes.drawStrollerFx = function (pen, emoteFrame, s, ground, a, l, r, look, f, u) {
  const p = emoteFrame.ms0 != null ? emoteFrame.ms0 : emoteFrame.ms;
  if (p > STROLLER_GONE + 200) return;
  const c = -l;
  const strollerX2 = strollerX(p);
  const g = s + c * strollerX2 * a;
  const b = p < 2650;
  const y = strollerX2 * 1.3;
  pen.save();
  pen.lineJoin = "round";
  pen.lineCap = "round";
  pen.strokeStyle = COLORS.ink;
  pen.lineWidth = Math.max(1.5, a * 0.06);
  const color = "#2c4a7a";
  const y2 = ground - 2 * a;
  const S = ground - 0.95 * a;
  const P = 1.05 * a;
  const x = (x) => {
    const y2 = ground - 0.36 * a;
    const I = 0.36 * a;
    pen.fillStyle = "#22252d";
    pen.beginPath();
    pen.arc(x, y2, I, 0, Math.PI * 2);
    pen.fill();
    pen.stroke();
    pen.fillStyle = "#c9d3df";
    pen.beginPath();
    pen.arc(x, y2, I * 0.32, 0, Math.PI * 2);
    pen.fill();
    pen.strokeStyle = "#8a93a3";
    pen.lineWidth = Math.max(1, a * 0.03);
    for (let i = 0; i < 4; i++) {
      const D = y + (i * Math.PI) / 4;
      SWB.engine.line(
        pen,
        x + Math.cos(D) * I * 0.3,
        y2 + Math.sin(D) * I * 0.3,
        x + Math.cos(D) * I * 0.85,
        y2 + Math.sin(D) * I * 0.85,
      );
      SWB.engine.line(
        pen,
        x - Math.cos(D) * I * 0.3,
        y2 - Math.sin(D) * I * 0.3,
        x - Math.cos(D) * I * 0.85,
        y2 - Math.sin(D) * I * 0.85,
      );
    }
    pen.strokeStyle = COLORS.ink;
    pen.lineWidth = Math.max(1.5, a * 0.06);
  };
  const k = () => {
    pen.fillStyle = color;
    pen.beginPath();
    pen.moveTo(g - P, y2);
    pen.lineTo(g + P, y2);
    pen.quadraticCurveTo(g + P * 1.02, S, g + P * 0.6, S);
    pen.lineTo(g - P * 0.6, S);
    pen.quadraticCurveTo(g - P * 1.02, S, g - P, y2);
    pen.closePath();
    pen.fill();
    pen.stroke();
    pen.strokeStyle = "#ffffff";
    pen.lineWidth = Math.max(1, a * 0.08);
    SWB.engine.line(pen, g - P * 0.96, y2 + 0.08 * a, g + P * 0.96, y2 + 0.08 * a);
    pen.strokeStyle = "#ffd23f";
    pen.lineWidth = Math.max(1, a * 0.04);
    for (let L = -2; L <= 2; L++) {
      pen.beginPath();
      pen.arc(g + L * 0.36 * a, (y2 + S) / 2 + 0.05 * a, 0.07 * a, 0, Math.PI * 2);
      pen.stroke();
    }
    pen.strokeStyle = COLORS.ink;
    pen.lineWidth = Math.max(1.5, a * 0.06);
  };
  if (r === "back") {
    const L = a * 1.22;
    const R = s + c * (strollerX2 - 2.25) * a;
    if (!strollerDadLook) {
      strollerDadLook = SWB.engine.lookFrom({
        outfit: "o-robe",
        hair: "longs",
        hcolor: "brun",
        gloves: "g-rien",
        face: "f-heureux",
        shorts: "s-bleu",
      });
    }
    const merged = Object.assign({}, strollerDadLook, {
      skinHead: look.skinHead,
      bodyCol: look.bodyCol,
      aura: null,
      trail: null,
    });
    const rig =
      strollerDadRig ||
      (strollerDadRig = { ox: 0, oy: 0, sc: 1, sq: 0, hit: 0, hitDir: 0, stun: false, phys: newHairPhysics() });
    rig.emo = { id: "x-maman", t0: game.vt - p };
    if (p < STROLLER_GONE) {
      SWB.catalog.drawFighter(pen, rig, { x: R, y: ground - 3.6 * L, u: L, ground: ground }, merged, f || 16, u);
    }
    pen.fillStyle = "#3b5f96";
    pen.beginPath();
    pen.moveTo(g - c * P, y2);
    pen.arc(g - c * 0.15 * a, y2, P * 0.9, c > 0 ? Math.PI : 0, c > 0 ? Math.PI * 1.55 : -Math.PI * 0.55, c < 0);
    pen.lineTo(g - c * 0.15 * a, y2);
    pen.closePath();
    pen.fill();
    pen.stroke();
    pen.strokeStyle = "rgba(255,255,255,0.35)";
    pen.lineWidth = Math.max(1, a * 0.05);
    for (const F of [0.45, 0.75]) {
      pen.beginPath();
      pen.arc(g - c * 0.15 * a, y2, P * 0.9 * F, c > 0 ? Math.PI : 0, c > 0 ? Math.PI * 1.55 : -Math.PI * 0.55, c < 0);
      pen.stroke();
    }
    pen.strokeStyle = COLORS.ink;
    pen.lineWidth = Math.max(1.5, a * 0.06);
    const D = g - c * P * 0.95;
    const O = y2 + 0.1 * a;
    const x = R + c * 0.42 * L;
    const y = ground - 1.95 * L;
    pen.strokeStyle = "#c9d3df";
    pen.lineWidth = a * 0.1;
    SWB.engine.line(pen, D, O, x, y);
    pen.strokeStyle = COLORS.ink;
    pen.lineWidth = Math.max(1, a * 0.03);
    SWB.engine.line(pen, D, O, x, y);
    pen.fillStyle = "#15171d";
    pen.beginPath();
    pen.arc(x, y, a * 0.09, 0, Math.PI * 2);
    pen.fill();
    pen.strokeStyle = "#8a93a3";
    pen.lineWidth = a * 0.07;
    SWB.engine.line(pen, g - 0.75 * a, ground - 0.36 * a, g, S);
    SWB.engine.line(pen, g + 0.75 * a, ground - 0.36 * a, g, S);
    pen.strokeStyle = COLORS.ink;
    pen.lineWidth = Math.max(1.5, a * 0.06);
    if (!b) {
      k();
    }
  } else {
    if (b) {
      k();
    }
    x(g - 0.75 * a);
    x(g + 0.75 * a);
  }
  pen.restore();
};

SWB.emotes.drawDiaper = function (pen, point, s, n, a, l) {
  const r = 0.54 * s * (1 - 0.4 * a);
  const y = point.y - 0.2 * s;
  pen.save();
  pen.lineJoin = "round";
  pen.strokeStyle = COLORS.ink;
  pen.lineWidth = Math.max(1.5, s * 0.05);
  const f = () => {
    pen.beginPath();
    pen.moveTo(point.x - r, y);
    pen.lineTo(point.x + r, y);
    pen.quadraticCurveTo(point.x + r * 1.12, point.y + 0.12 * s, point.x + r * 0.86, point.y + 0.26 * s);
    pen.quadraticCurveTo(point.x + r * 0.4, point.y + 0.22 * s, point.x + 0.16 * s, point.y + 0.46 * s);
    pen.quadraticCurveTo(point.x, point.y + 0.52 * s, point.x - 0.16 * s, point.y + 0.46 * s);
    pen.quadraticCurveTo(point.x - r * 0.4, point.y + 0.22 * s, point.x - r * 0.86, point.y + 0.26 * s);
    pen.quadraticCurveTo(point.x - r * 1.12, point.y + 0.12 * s, point.x - r, y);
    pen.closePath();
  };
  f();
  const gradient = pen.createLinearGradient(0, y, 0, point.y + 0.5 * s);
  gradient.addColorStop(0, "#ffffff");
  gradient.addColorStop(1, "#e6ebf2");
  pen.fillStyle = gradient;
  pen.fill();
  pen.stroke();
  pen.save();
  f();
  pen.clip();
  pen.strokeStyle = "rgba(140,160,190,0.35)";
  pen.lineWidth = Math.max(1, s * 0.025);
  for (const p of [0.1, 0.22])
    SWB.engine.line(pen, point.x - r, point.y + p * s, point.x + r, point.y + p * s + 0.02 * s);
  if (n) {
    pen.fillStyle = "#ffd23f";
    pen.strokeStyle = COLORS.ink;
    pen.lineWidth = Math.max(1, s * 0.02);
    pen.beginPath();
    pen.ellipse(point.x, point.y + 0.18 * s, 0.09 * s, 0.07 * s, 0, 0, Math.PI * 2);
    pen.fill();
    pen.stroke();
    pen.beginPath();
    pen.arc(point.x + 0.07 * s, point.y + 0.1 * s, 0.05 * s, 0, Math.PI * 2);
    pen.fill();
    pen.stroke();
    pen.fillStyle = "#ff9a3d";
    pen.beginPath();
    pen.moveTo(point.x + 0.11 * s, point.y + 0.1 * s);
    pen.lineTo(point.x + 0.16 * s, point.y + 0.11 * s);
    pen.lineTo(point.x + 0.11 * s, point.y + 0.12 * s);
    pen.fill();
  }
  pen.restore();
  pen.fillStyle = "#ffffff";
  pen.strokeStyle = COLORS.ink;
  pen.lineWidth = Math.max(1, s * 0.03);
  for (const side of [-1, 1])
    for (let i = 0; i < 3; i++) {
      const h = i / 2;
      const lerp2 = lerp(point.x + side * r * 0.86, point.x + side * 0.16 * s, h);
      const y = lerp(point.y + 0.26 * s, point.y + 0.46 * s, h) - Math.sin(h * Math.PI) * 0.06 * s;
      pen.beginPath();
      pen.arc(lerp2, y, 0.045 * s, 0, Math.PI * 2);
      pen.fill();
      pen.stroke();
    }
  pen.fillStyle = "#7fb8f0";
  for (const side of [-1, 1]) {
    pen.beginPath();
    if (pen.roundRect) {
      pen.roundRect(point.x + side * r * 0.92 - 0.08 * s, y + 0.04 * s, 0.16 * s, 0.12 * s, 0.03 * s);
    } else {
      pen.rect(point.x + side * r * 0.92 - 0.08 * s, y + 0.04 * s, 0.16 * s, 0.12 * s);
    }
    pen.fill();
    pen.stroke();
  }
  pen.fillStyle = "#cfe6ff";
  pen.fillRect(point.x - r, y, r * 2, 0.07 * s);
  pen.strokeRect(point.x - r, y, r * 2, 0.07 * s);
  pen.restore();
};

SWB.emotes.drawShowFx = function (pen, emoteFrame, s, ground, a, l, r, d, f) {
  const u = emoteFrame.ms0 != null ? emoteFrame.ms0 : emoteFrame.ms;
  const p = -l;
  pen.save();
  pen.lineJoin = "round";
  pen.lineCap = "round";
  pen.strokeStyle = COLORS.ink;
  pen.lineWidth = Math.max(1.5, a * 0.06);
  const c = (x, y, v) => {
    pen.save();
    pen.translate(x, y);
    pen.scale(v, v);
    pen.fillStyle = "#b5512a";
    const A = (x, y, width, height) => {
      pen.beginPath();
      if (pen.roundRect) {
        pen.roundRect(x, y, width, height, a * 0.04);
      } else {
        pen.rect(x, y, width, height);
      }
      pen.fill();
      pen.stroke();
    };
    A(-0.6 * a, -2.3 * a, 1.2 * a, 0.22 * a);
    A(-0.58 * a, -2.15 * a, 0.12 * a, 1.2 * a);
    A(0.46 * a, -2.15 * a, 0.12 * a, 1.2 * a);
    A(-0.65 * a, -1.05 * a, 1.3 * a, 0.18 * a);
    A(-0.58 * a, -0.9 * a, 0.12 * a, 0.9 * a);
    A(0.46 * a, -0.9 * a, 0.12 * a, 0.9 * a);
    pen.restore();
  };
  const h = emoteFrame.bx || 0;
  const g = s + h * a * l;
  if (u < SHOW_WALK_END) {
    if (r === "front" && u > 1900 && f != null) {
      c(d, f + 2.75 * a, 0.6);
    }
  } else {
    if (r === "back") {
      c(s, ground, 1);
    }
  }
  if (r === "front" && u > SHOW_BACKDROP_END + 200) {
    const b = s + p * 0.05 * a;
    const y = ground - 1.55 * a;
    pen.fillStyle = "#ffffff";
    pen.beginPath();
    pen.moveTo(b - 0.32 * a, y - 0.4 * a);
    pen.lineTo(b + 0.32 * a, y - 0.4 * a);
    pen.lineTo(b + 0.24 * a, y + 0.15 * a);
    pen.lineTo(b - 0.24 * a, y + 0.15 * a);
    pen.closePath();
    pen.fill();
    pen.stroke();
    pen.save();
    pen.clip();
    pen.fillStyle = "#d6322a";
    for (let A = -2; A <= 2; A += 2) pen.fillRect(b + A * 0.11 * a - 0.05 * a, y - 0.45 * a, 0.1 * a, 0.65 * a);
    pen.restore();
    pen.fillStyle = "#fff6c9";
    for (let i = 0; i < 7; i++) {
      pen.beginPath();
      pen.arc(b - 0.25 * a + i * 0.085 * a, y - 0.46 * a - (i % 2) * 0.06 * a, 0.08 * a, 0, Math.PI * 2);
      pen.fill();
      pen.lineWidth = Math.max(1, a * 0.025);
      pen.stroke();
    }
    const v = ((u - 4000) % 900) / 900;
    if (v > 0.25 && v < 0.55) {
      const A = (v - 0.25) / 0.3;
      pen.fillStyle = "#fff6c9";
      pen.beginPath();
      pen.arc(
        lerp(b, d, A),
        lerp(y - 0.5 * a, f + 0.2 * a, A) - Math.sin(A * Math.PI) * 0.3 * a,
        0.06 * a,
        0,
        Math.PI * 2,
      );
      pen.fill();
      pen.stroke();
    }
  }
  if (emoteFrame.fx === "sweep" && r === "front") {
    pen.fillStyle = "rgba(215,205,190,0.5)";
    for (let i = 0; i < 5; i++) {
      const y = u / 120 + i;
      pen.beginPath();
      pen.ellipse(s + Math.cos(y) * 1.4 * a, ground - 0.05 * a, 0.35 * a, 0.1 * a, 0, 0, Math.PI * 2);
      pen.fill();
    }
  }
  pen.restore();
};

SWB.emotes.drawBellProp = function (pen, point, s, n, a, l) {
  const angle = Math.sin(l / 70) * 0.5;
  const x = point.x;
  const y = point.y + n * 0.6;
  pen.save();
  pen.translate(x, y);
  pen.rotate(angle);
  pen.strokeStyle = "#c81e3a";
  pen.lineWidth = Math.max(1, a * 0.05);
  SWB.engine.line(pen, 0, -n * 0.4, 0, n * 0.2);
  pen.fillStyle = "#f2c14e";
  pen.strokeStyle = COLORS.ink;
  pen.lineWidth = Math.max(1, a * 0.03);
  pen.beginPath();
  pen.arc(0, n * 0.75, n * 0.62, 0, Math.PI * 2);
  pen.fill();
  pen.stroke();
  pen.fillStyle = "rgba(255,255,255,0.6)";
  pen.beginPath();
  pen.arc(-n * 0.2, n * 0.55, n * 0.15, 0, Math.PI * 2);
  pen.fill();
  pen.strokeStyle = "#7a5410";
  SWB.engine.line(pen, -n * 0.45, n * 0.85, n * 0.45, n * 0.85);
  pen.fillStyle = COLORS.ink;
  pen.beginPath();
  pen.arc(0, n * 1.2, n * 0.12, 0, Math.PI * 2);
  pen.fill();
  pen.restore();
};

SWB.emotes.drawXmasFx = function (pen, emoteFrame, s, n, a, ground) {
  const r = emoteFrame.ms;
  const d = emoteFrame.fl || 1;
  const f = (x, y, c, angle) => {
    pen.save();
    pen.translate(x, y);
    pen.rotate(angle);
    pen.strokeStyle = "#ffffff";
    pen.lineWidth = Math.max(1, c * 0.22);
    for (let i = 0; i < 3; i++) {
      pen.rotate(Math.PI / 3);
      SWB.engine.line(pen, -c, 0, c, 0);
      SWB.engine.line(pen, c * 0.5, 0, c * 0.7, -c * 0.22);
      SWB.engine.line(pen, -c * 0.5, 0, -c * 0.7, c * 0.22);
    }
    pen.restore();
  };
  if (emoteFrame.fx === "xsnow") {
    const random = SWB.combat.mulberry32(11);
    for (let i = 0; i < 18; i++) {
      const c = s + (random() - 0.5) * a * 5;
      const h = 0.6 + random() * 0.6;
      const g = ((r / 1000) * h * 0.45 + random()) % 1;
      const lerp2 = lerp(n - a * 2.2, ground, g);
      const y = c + Math.sin(g * 8 + i) * a * 0.25;
      pen.globalAlpha = Math.sin(g * Math.PI) * 0.9;
      f(y, lerp2, a * (0.07 + random() * 0.07), r / 800 + i);
    }
    return;
  }
  if (emoteFrame.fx === "snowball") {
    const u = (x, y, g) => {
      const gradient = pen.createRadialGradient(x - a * 0.06 * g, y - a * 0.06 * g, a * 0.02 * g, x, y, a * 0.2 * g);
      gradient.addColorStop(0, "#ffffff");
      gradient.addColorStop(1, "#c4d8ef");
      pen.fillStyle = gradient;
      pen.strokeStyle = COLORS.ink;
      pen.lineWidth = Math.max(1, a * 0.035 * g);
      pen.beginPath();
      pen.arc(x, y, a * 0.2 * g, 0, Math.PI * 2);
      pen.fill();
      pen.stroke();
    };
    const p = (c) =>
      emoteFrame.front
        ? [s + d * a * 0.6 * (1 - c), n - a * 0.8 + c * a * 5.2 - Math.sin(c * Math.PI) * a * 1.2, 1 + c * 3.6]
        : [s + d * a * 0.6 * (1 - c), n - a * 0.9 - c * a * 3.4 - Math.sin(c * Math.PI) * a * 0.9, 1 - 0.6 * c];
    if (r < 350) {
      const c = r / 350;
      for (let i = 0; i < 4; i++)
        f(s + (i - 1.5) * a * 0.35, ground - a * 0.15 - c * a * 0.5 - i * a * 0.06, a * 0.07, r / 200 + i);
    } else if (r < 1150)
      u(s, n + a * 0.95 - Math.min(1, (r - 350) / 600) * a * 0.15, 0.6 + Math.min(1, (r - 350) / 600) * 0.4);
    else if (r < 1300) u(s + d * a * 0.75, n - a * 0.85, 1);
    else if (r < 1750) {
      const [c, h, g] = p((r - 1300) / 450);
      u(c, h, g);
    } else {
      const c = (r - 1750) / 900;
      const [x, y2, b] = p(1);
      const y = b * 1.2;
      const random = SWB.combat.mulberry32(5);
      pen.globalAlpha = Math.max(0, 1 - c * c);
      pen.fillStyle = "#f4f8ff";
      pen.beginPath();
      pen.arc(x, y2, a * 0.24 * y, 0, Math.PI * 2);
      pen.fill();
      for (let i = 0; i < 12; i++) {
        const S = (i / 12) * Math.PI * 2 + random();
        const P = a * y * (0.25 + c * 0.6 + random() * 0.2);
        pen.beginPath();
        pen.arc(
          x + Math.cos(S) * P,
          y2 + Math.sin(S) * P + c * c * a * y * 0.4,
          a * y * (0.04 + random() * 0.06),
          0,
          Math.PI * 2,
        );
        pen.fill();
      }
      for (let i = 0; i < 5; i++)
        f(x + (random() - 0.5) * a * y * 0.9, y2 + (random() - 0.5) * a * y * 0.6, a * y * 0.07, i + r / 300);
    }
    return;
  }
  if (emoteFrame.fx === "giftbox") {
    const u = a * 1.75;
    const p = a * 2.7;
    const c = s - d * (emoteFrame.bx || 0) * a;
    const y2 = ground - a * 0.05;
    const g = r >= 1300;
    const ratio = clamp((r - 1950) / 650, 0, 1);
    if (ratio >= 1) return;
    const x = g ? 0 : Math.sin(r / 35) * a * 0.05 * clamp((r - 300) / 600, 0, 1);
    const v = !g && r > 700 ? Math.abs(Math.sin(r / 90)) * a * 0.08 : 0;
    pen.save();
    pen.globalAlpha = 1 - ratio;
    pen.strokeStyle = COLORS.ink;
    pen.lineWidth = Math.max(1.5, a * 0.06);
    pen.lineJoin = "round";
    const A = (x, y, width, height) => {
      const gradient = pen.createLinearGradient(x, 0, x + width, 0);
      gradient.addColorStop(0, "#e8303a");
      gradient.addColorStop(1, "#a1121d");
      pen.fillStyle = gradient;
      pen.fillRect(x, y, width, height);
      pen.strokeRect(x, y, width, height);
      pen.fillStyle = "#f2c14e";
      pen.fillRect(x + width * 0.42, y, width * 0.16, height);
      pen.strokeRect(x + width * 0.42, y, width * 0.16, height);
      pen.fillStyle = "rgba(255,255,255,0.18)";
      pen.fillRect(x + width * 0.08, y + height * 0.08, width * 0.08, height * 0.75);
    };
    if (ratio > 0) {
      for (const side of [-1, 1]) {
        pen.save();
        pen.translate(c + (side * u) / 2, y2);
        pen.rotate((side * ratio * Math.PI) / 2);
        A(side > 0 ? 0 : -u * 0.3, -p, u * 0.3, p);
        pen.restore();
      }
      pen.save();
      pen.translate(c, y2);
      pen.scale(1, 1 - ratio);
      A(-u / 2, -p, u, p);
      pen.restore();
    } else {
      pen.save();
      pen.translate(x, -v);
      A(c - u / 2, y2 - p, u, p);
      pen.restore();
    }
    const ratio2 = clamp((r - 1300) / 650, 0, 1);
    const x2 = c + x + d * ratio2 * a * 1.6;
    const y = y2 - p - v - Math.sin(ratio2 * Math.PI) * a * 2.2 + ratio2 * ratio2 * a * 1.5;
    const angle = ratio2 * d * 2.6;
    if (ratio2 < 1) {
      pen.save();
      pen.globalAlpha *= 1 - ratio2 * 0.7;
      pen.translate(x2, y);
      pen.rotate(angle);
      const gradient = pen.createLinearGradient(-u * 0.6, 0, u * 0.6, 0);
      gradient.addColorStop(0, "#ff3a44");
      gradient.addColorStop(1, "#b0141f");
      pen.fillStyle = gradient;
      pen.fillRect(-u * 0.58, -a * 0.32, u * 1.16, a * 0.32);
      pen.strokeRect(-u * 0.58, -a * 0.32, u * 1.16, a * 0.32);
      pen.fillStyle = "#f2c14e";
      pen.fillRect(-u * 0.08, -a * 0.32, u * 0.16, a * 0.32);
      for (const side of [-1, 1]) {
        pen.beginPath();
        pen.moveTo(0, -a * 0.32);
        pen.quadraticCurveTo(side * a * 0.55, -a * 0.95, side * a * 0.18, -a * 0.32);
        pen.closePath();
        pen.fill();
        pen.stroke();
      }
      pen.restore();
    }
    if (g && r < 2600) {
      const L = (r - 1300) / 1300;
      const random = SWB.combat.mulberry32(9);
      const I = ["#ffd23f", "#ff3d81", "#4fc3ff", "#7dff6a", "#ffffff"];
      for (let i = 0; i < 26; i++) {
        const D = -Math.PI / 2 + (random() - 0.5) * 2.4;
        const O = a * (2 + random() * 2.5);
        const x = c + Math.cos(D) * O * L;
        const y = y2 - p + Math.sin(D) * O * L + L * L * a * 3;
        pen.globalAlpha = (1 - L) * (1 - ratio);
        pen.fillStyle = I[i % 5];
        pen.save();
        pen.translate(x, y);
        pen.rotate(L * 8 + i);
        pen.fillRect(-a * 0.06, -a * 0.03, a * 0.12, a * 0.06);
        pen.restore();
      }
      if (L < 0.4) {
        pen.globalAlpha = 1 - L / 0.4;
        pen.globalCompositeOperation = "lighter";
        const gradient = pen.createRadialGradient(c, y2 - p, 0, c, y2 - p, a * 2);
        gradient.addColorStop(0, "rgba(255,240,180,0.9)");
        gradient.addColorStop(1, "rgba(255,240,180,0)");
        pen.fillStyle = gradient;
        pen.fillRect(c - a * 2, y2 - p - a * 2, a * 4, a * 4);
      }
    }
    pen.restore();
    return;
  }
};

SWB.emotes.drawBucketProp = function (pen, point, s, n, a) {
  const l = point.x;
  const r = point.y + s * 1.35;
  const d = s * 1.05;
  pen.save();
  pen.strokeStyle = COLORS.ink;
  pen.lineWidth = Math.max(1, n * 0.04);
  pen.beginPath();
  pen.arc(l, r - d * 0.2, d * 0.85, Math.PI * 1.1, Math.PI * 1.9);
  pen.stroke();
  const gradient = pen.createRadialGradient(l - d * 0.3, r - d * 0.3, d * 0.1, l, r, d * 1.1);
  gradient.addColorStop(0, "#ffb35a");
  gradient.addColorStop(1, "#e8701a");
  pen.fillStyle = gradient;
  pen.beginPath();
  pen.ellipse(l, r + d * 0.25, d * 1.05, d * 0.85, 0, 0, Math.PI * 2);
  pen.fill();
  pen.stroke();
  pen.fillStyle = "#15171d";
  for (const side of [-1, 1]) {
    pen.beginPath();
    pen.moveTo(l + side * d * 0.15, r + d * 0.1);
    pen.lineTo(l + side * d * 0.55, r + d * 0.1);
    pen.lineTo(l + side * d * 0.35, r - d * 0.2);
    pen.closePath();
    pen.fill();
  }
  pen.beginPath();
  pen.moveTo(l - d * 0.55, r + d * 0.4);
  pen.quadraticCurveTo(l, r + d * 0.95, l + d * 0.55, r + d * 0.4);
  pen.quadraticCurveTo(l, r + d * 0.6, l - d * 0.55, r + d * 0.4);
  pen.fill();
  const u = ["#ff3d81", "#4fc3ff", "#ffd23f", "#7dff6a"];
  for (let i = 0; i < 4; i++) {
    pen.fillStyle = u[i];
    pen.beginPath();
    pen.ellipse(
      l + (i - 1.5) * d * 0.35,
      r - d * 0.55 + Math.abs(i - 1.5) * d * 0.1,
      d * 0.16,
      d * 0.11,
      i,
      0,
      Math.PI * 2,
    );
    pen.fill();
  }
  pen.restore();
};

SWB.emotes.drawHalloFx = function (pen, emoteFrame, s, n, a, ground) {
  const r = emoteFrame.ms;
  const d = emoteFrame.fl || 1;
  if (emoteFrame.fx === "rattle") {
    if (r % 300 < 120) {
      pen.font = `700 ${Math.round(a * 0.3)}px "Barlow Condensed", sans-serif`;
      pen.textAlign = "center";
      pen.fillStyle = "#f2f2ea";
      pen.strokeStyle = COLORS.ink;
      pen.lineWidth = Math.max(1.5, a * 0.05);
      const f = Math.floor(r / 300) % 2 ? 1 : -1;
      pen.strokeText("clac", s + f * a * 1.3, n + a * 1.6);
      pen.fillText("clac", s + f * a * 1.3, n + a * 1.6);
    }
    return;
  }
  if (emoteFrame.fx === "zmist") {
    for (let i = 0; i < 8; i++) {
      const u = (r / 2600 + i / 8) % 1;
      const p = s + (i - 3.5) * a * 0.55 + Math.sin(u * 5 + i) * a * 0.3;
      const c = ground - a * 0.2 - u * a * 0.6;
      const h = a * (0.4 + u * 0.5);
      const gradient = pen.createRadialGradient(p, c, 0, p, c, h);
      gradient.addColorStop(0, `rgba(120,200,90,${0.35 * (1 - u)})`);
      gradient.addColorStop(1, "rgba(120,200,90,0)");
      pen.fillStyle = gradient;
      pen.fillRect(p - h, c - h, h * 2, h * 2);
    }
    return;
  }
  if (emoteFrame.fx === "candy") {
    const f = ["#ff3d81", "#4fc3ff", "#ffd23f", "#7dff6a", "#b46bff"];
    for (let i = 0; i < 6; i++) {
      const p = ((r - 600) / 500 + i / 6) % 1;
      if (r < 600) break;
      const x = s - d * a * 0.9 + Math.sin(i * 2.3) * a * 0.4;
      const y = n + a * 1.4 - p * a * 1.2 + p * p * a * 1;
      pen.globalAlpha = 1 - p;
      pen.fillStyle = f[i % 5];
      pen.save();
      pen.translate(x, y);
      pen.rotate(p * 6 + i);
      pen.beginPath();
      pen.ellipse(0, 0, a * 0.1, a * 0.06, 0, 0, Math.PI * 2);
      pen.fill();
      pen.fillRect(-a * 0.17, -a * 0.03, a * 0.07, a * 0.06);
      pen.fillRect(a * 0.1, -a * 0.03, a * 0.07, a * 0.06);
      pen.restore();
    }
    pen.globalAlpha = 1;
    return;
  }
  if (emoteFrame.fx === "spell") {
    const ratio = clamp((r - 2200) / 600, 0, 1);
    const u = s + d * a * 2.1;
    const p = n - a * 0.3;
    pen.globalCompositeOperation = "lighter";
    for (let i = 0; i < 14; i++) {
      const g = (i / 14) * Math.PI * 2 + r / 300;
      const b = a * (0.2 + ratio * 0.9) * (0.6 + 0.4 * Math.sin(i * 3 + r / 150));
      pen.fillStyle = i % 2 ? "#c77dff" : "#7dffb0";
      pen.globalAlpha = 0.9 * (1 - ratio * 0.5);
      pen.beginPath();
      pen.arc(u + Math.cos(g) * b, p + Math.sin(g) * b, Math.max(1, a * 0.06), 0, Math.PI * 2);
      pen.fill();
    }
    const gradient = pen.createRadialGradient(u, p, 0, u, p, a * 0.9);
    gradient.addColorStop(0, `rgba(200,120,255,${0.5 * ratio})`);
    gradient.addColorStop(1, "rgba(200,120,255,0)");
    pen.fillStyle = gradient;
    pen.globalAlpha = 1;
    pen.fillRect(u - a, p - a, a * 2, a * 2);
    pen.globalCompositeOperation = "source-over";
    return;
  }
  if (emoteFrame.fx === "howl") {
    const x = s + d * a * 0.15;
    const y = n - a * 1.05;
    const c = (n + ground) / 2;
    const ratio = clamp((r - 1220) / 260, 0, 1);
    const g = 1 - clamp((r - 3520) / 700, 0, 1);
    const b = ratio * g;
    const alpha = clamp(r / 700, 0, 1) * (1 - clamp((r - 4120) / 600, 0, 1));
    {
      const x2 = s - d * a * 2.3;
      const y = n - a * 2;
      const S = a * (0.8 + b * 0.12);
      pen.save();
      pen.globalAlpha = alpha;
      const gradient = pen.createRadialGradient(x2, y, S * 0.6, x2, y, S * (2.6 + b * 1.6));
      gradient.addColorStop(0, `rgba(210,225,255,${0.35 + b * 0.3})`);
      gradient.addColorStop(1, "rgba(120,140,220,0)");
      pen.fillStyle = gradient;
      pen.fillRect(x2 - S * 4.5, y - S * 4.5, S * 9, S * 9);
      pen.fillStyle = "#eef3ff";
      pen.beginPath();
      pen.arc(x2, y, S, 0, Math.PI * 2);
      pen.fill();
      pen.fillStyle = "rgba(150,165,205,.45)";
      for (const [x, k, L] of [
        [-0.3, -0.2, 0.2],
        [0.28, 0.22, 0.14],
        [0.05, -0.45, 0.1],
        [-0.15, 0.4, 0.08],
      ]) {
        pen.beginPath();
        pen.arc(x2 + x * S, y + k * S, L * S, 0, Math.PI * 2);
        pen.fill();
      }
      pen.restore();
    }
    if (r > 300 && r < 1420) {
      const v = clamp((r - 300) / 500, 0, 1) * (1 - clamp((r - 1220) / 200, 0, 1));
      for (let i = 0; i < 12; i++) {
        const R = ((r - 300) / 900 + i / 12) % 1;
        const I = i % 2 ? 1 : -1;
        const E = s + I * a * (2.6 - R * 2.3);
        const D = ground - a * 0.12 - Math.sin(i * 1.7) * a * 0.12;
        const O = a * (0.28 + (1 - R) * 0.3);
        const gradient = pen.createRadialGradient(E, D, 0, E, D, O);
        gradient.addColorStop(0, `rgba(170,185,230,${0.32 * v * R})`);
        gradient.addColorStop(1, "rgba(170,185,230,0)");
        pen.fillStyle = gradient;
        pen.fillRect(E - O, D - O, O * 2, O * 2);
      }
      const A = (r % 420) / 420;
      const x = s + d * a * (0.45 + A * 0.5);
      const y = n + a * 0.15 - A * a * 0.2;
      const radius = a * (0.08 + A * 0.22);
      pen.globalAlpha = v * (1 - A) * 0.7;
      pen.fillStyle = "#dfe8ff";
      pen.beginPath();
      pen.arc(x, y, radius, 0, Math.PI * 2);
      pen.fill();
      pen.globalAlpha = 1;
      pen.save();
      pen.globalAlpha = v * 0.9;
      pen.font = `800 ${Math.round(a * 0.3)}px "Barlow Condensed", sans-serif`;
      pen.textAlign = "center";
      pen.fillStyle = "#c9d4f5";
      pen.strokeStyle = "#0b0d18";
      pen.lineWidth = Math.max(1.5, a * 0.05);
      const k = Math.sin(r / 23) * a * 0.03;
      pen.strokeText("grrr…", s + d * a * 1.25 + k, n - a * 0.15);
      pen.fillText("grrr…", s + d * a * 1.25 + k, n - a * 0.15);
      pen.restore();
    }
    if (b > 0) {
      pen.save();
      pen.globalCompositeOperation = "lighter";
      {
        const ratio = clamp((r - 1220) / 650, 0, 1);
        if (ratio < 1) {
          pen.globalAlpha = (1 - ratio) * 0.85;
          pen.strokeStyle = "#c7d6ff";
          pen.lineWidth = Math.max(1, a * 0.12 * (1 - ratio));
          pen.beginPath();
          pen.ellipse(s, ground, a * (0.6 + ratio * 3.4), a * (0.16 + ratio * 0.7), 0, 0, Math.PI * 2);
          pen.stroke();
        }
      }
      for (let i = 0; i < 9; i++) {
        const S = 1 + (i % 3) * 0.35;
        const P = ((r / 520) * S + i / 9) % 1;
        const x = P * Math.PI * 2 * (d > 0 ? 1 : -1) + i;
        const y = ground - a * 0.25 - ((r / 1500 + i * 0.37) % 1) * a * 3.6;
        const radiusX = a * (1.25 + (i % 4) * 0.22) * (0.85 + b * 0.25);
        const radiusY = radiusX * 0.28;
        const alpha = b * (0.28 + 0.18 * Math.sin(i + r / 300)) * (1 - Math.abs((y - c) / (a * 2.4)) * 0.5);
        if (!(alpha <= 0)) {
          pen.globalAlpha = alpha;
          pen.strokeStyle = i % 3 ? "#b9c8ff" : "#e6eeff";
          pen.lineWidth = Math.max(1, a * (0.05 + (i % 2) * 0.03));
          pen.lineCap = "round";
          pen.beginPath();
          pen.ellipse(s, y, radiusX, radiusY, 0, x, x + 1.6 + (i % 3) * 0.5);
          pen.stroke();
        }
      }
      for (let i = 0; i < 10; i++) {
        const S = (r / 1700 + i / 10) % 1;
        const angle = S * Math.PI * 5 + i * 1.3;
        const x = a * (1 + S * 1.4);
        const x2 = s + Math.cos(angle) * x;
        const y = ground - a * 0.15 - S * a * 3.2 + Math.sin(angle) * x * 0.25;
        pen.globalAlpha = b * (1 - S) * 0.75;
        pen.fillStyle = i % 3 ? "#9aa6c8" : "#7a5a3a";
        pen.save();
        pen.translate(x2, y);
        pen.rotate(angle);
        pen.fillRect(-a * 0.05, -a * 0.025, a * 0.1, a * 0.05);
        pen.restore();
      }
      for (let i = 0; i < 12; i++) {
        const S = 1220 + i * 210;
        if (r < S) continue;
        const P = (r - S) / 1400;
        if (P > 1) continue;
        const radius = a * (0.45 + P * 4.4);
        const lineWidth = Math.max(0.8, a * 0.13 * (1 - P));
        const alpha = (1 - P) * (1 - P) * g * 0.95;
        pen.globalAlpha = alpha;
        pen.strokeStyle = i % 2 ? "#d9e4ff" : "#9fb6ff";
        pen.lineWidth = lineWidth;
        pen.shadowColor = "#9fb6ff";
        pen.shadowBlur = a * 0.3;
        const R = i * 0.7 + P * 0.8;
        for (let i = 0; i < 4; i++) {
          const from = R + (i * Math.PI) / 2;
          pen.beginPath();
          pen.arc(x, y, radius, from, from + Math.PI / 2 - 0.35);
          pen.stroke();
        }
      }
      pen.shadowBlur = 0;
      const gradient = pen.createRadialGradient(x, y, 0, x, y, a * 1.1);
      gradient.addColorStop(0, `rgba(215,228,255,${0.3 * b})`);
      gradient.addColorStop(1, "rgba(160,180,255,0)");
      pen.globalAlpha = 1;
      pen.fillStyle = gradient;
      pen.fillRect(x - a * 1.1, y - a * 1.1, a * 2.2, a * 2.2);
      pen.restore();
    }
    pen.globalAlpha = 1;
    return;
  }
  if (emoteFrame.fx === "moon") {
    const x = s - d * a * 1.6;
    const y = n - a * 1.9;
    const radius = a * 0.75;
    const alpha = clamp(r / 600, 0, 1) * (1 - clamp((r - 3200) / 400, 0, 1));
    pen.globalAlpha = alpha;
    pen.save();
    pen.shadowColor = "#fff2c0";
    pen.shadowBlur = a * 0.9;
    pen.fillStyle = "#fff6d6";
    pen.beginPath();
    pen.arc(x, y, radius, 0, Math.PI * 2);
    pen.fill();
    pen.restore();
    pen.globalAlpha = alpha;
    pen.fillStyle = "rgba(200,190,150,0.5)";
    for (const [h, g, b] of [
      [-0.3, -0.2, 0.18],
      [0.25, 0.25, 0.13],
      [0.1, -0.4, 0.09],
    ]) {
      pen.beginPath();
      pen.arc(x + h * radius, y + g * radius, b * radius, 0, Math.PI * 2);
      pen.fill();
    }
    pen.globalAlpha = 1;
    return;
  }
  if (emoteFrame.fx === "haha") {
    pen.font = `900 ${Math.round(a * 0.5)}px "Anton", Impact, sans-serif`;
    pen.textAlign = "center";
    pen.textBaseline = "middle";
    for (let i = 0; i < 5; i++) {
      const p = 900 + i * 620;
      if (r < p) continue;
      const c = ((r - p) / 1300) % 1;
      const x = s + (i % 2 ? 1 : -1) * a * (1 + c * 0.8);
      const y = n - a * 0.5 - c * a * 1.6;
      pen.save();
      pen.globalAlpha = Math.sin(c * Math.PI);
      pen.translate(x, y);
      pen.rotate((i % 2 ? 1 : -1) * 0.3);
      const b = 0.6 + c * 0.7;
      pen.scale(b, b);
      pen.lineWidth = a * 0.09;
      pen.strokeStyle = "#121216";
      pen.strokeText("HA", 0, 0);
      pen.fillStyle = i % 2 ? "#ffd23f" : "#ff3d5a";
      pen.fillText("HA", 0, 0);
      pen.restore();
    }
    const f = ["♠", "♥", "♣", "♦"];
    if (r > 2900 && r < 4400) {
      const u = (r - 2900) / 1500;
      for (let i = 0; i < 10; i++) {
        const c = -Math.PI / 2 + (i / 9 - 0.5) * 2.6;
        const h = a * 3.2 * u;
        const x = s + Math.cos(c) * h;
        const y = n - a * 0.3 + Math.sin(c) * h + u * u * a * 2;
        pen.save();
        pen.globalAlpha = 1 - u;
        pen.translate(x, y);
        pen.rotate(u * 7 + i);
        pen.fillStyle = "#fbfbf4";
        pen.strokeStyle = "#f2c14e";
        pen.lineWidth = Math.max(1, a * 0.03);
        pen.fillRect(-a * 0.15, -a * 0.21, a * 0.3, a * 0.42);
        pen.strokeRect(-a * 0.15, -a * 0.21, a * 0.3, a * 0.42);
        pen.fillStyle = i % 2 ? "#c4102a" : "#121216";
        pen.font = `700 ${Math.round(a * 0.25)}px serif`;
        pen.fillText(f[i % 4], 0, 0);
        pen.restore();
      }
    }
    return;
  }
  if (emoteFrame.fx === "reapIn" || emoteFrame.fx === "reapOut") {
    const f = emoteFrame.fx === "reapIn";
    const u = f
      ? clamp(r / 500, 0, 1) * (1 - clamp((r - 3600) / 700, 0, 1))
      : clamp(r / 600, 0, 1) * (1 - clamp((r - 5400) / 800, 0, 1));
    pen.save();
    {
      const gradient = pen.createRadialGradient(s, n + a, a * 1.2, s, n + a, a * 7);
      gradient.addColorStop(0, "rgba(0,0,0,0)");
      gradient.addColorStop(1, `rgba(0,0,0,${0.75 * u})`);
      pen.fillStyle = gradient;
      pen.fillRect(s - a * 9, n - a * 8, a * 18, a * 16);
    }
    const p = f ? [0, 1100, 2200] : [0, 900, 1800];
    for (const c of p) {
      const h = (r - c) / 900;
      if (!(h < 0 || h > 1)) {
        pen.strokeStyle = `rgba(180,255,210,${0.6 * (1 - h)})`;
        pen.lineWidth = Math.max(1, a * 0.08 * (1 - h));
        pen.beginPath();
        pen.arc(s, n - a * 0.4, a * (0.8 + h * 5), 0, Math.PI * 2);
        pen.stroke();
      }
    }
    if (f) {
      for (let i = 0; i < 12; i++) {
        const g = (r / 1600 + i / 12) % 1;
        const b = s + (i - 5.5) * a * 0.35 + Math.sin(g * 4 + i) * a * 0.3;
        const y = ground - g * a * 3.2;
        const v = a * (0.5 + g * 0.7);
        const A = (1 - g) * (1 - clamp((r - 3000) / 900, 0, 1));
        const gradient = pen.createRadialGradient(b, y, 0, b, y, v);
        gradient.addColorStop(0, `rgba(8,10,12,${0.85 * A})`);
        gradient.addColorStop(1, "rgba(8,10,12,0)");
        pen.fillStyle = gradient;
        pen.fillRect(b - v, y - v, v * 2, v * 2);
      }
      pen.globalCompositeOperation = "lighter";
      const c = clamp((r - 2700) / 400, 0, 1) * (1 - clamp((r - 3300) / 600, 0, 1));
      if (c > 0) {
        const gradient = pen.createRadialGradient(s, ground, 0, s, ground, a * 3);
        gradient.addColorStop(0, `rgba(92,255,157,${0.45 * c})`);
        gradient.addColorStop(1, "rgba(92,255,157,0)");
        pen.fillStyle = gradient;
        pen.fillRect(s - a * 3, ground - a * 3, a * 6, a * 6);
      }
    } else {
      const c = clamp((r - 2620) / 260, 0, 1) * (1 - clamp((r - 3000) / 400, 0, 1));
      if (c > 0) {
        pen.globalCompositeOperation = "lighter";
        pen.shadowColor = "#5cff9d";
        pen.shadowBlur = a * 0.6;
        pen.strokeStyle = `rgba(200,255,220,${0.9 * c})`;
        pen.lineWidth = Math.max(2, a * 0.18 * c);
        pen.lineCap = "round";
        pen.beginPath();
        pen.arc(s + d * a * 0.6, n - a * 0.2, a * 2.4, d > 0 ? -1.9 : Math.PI + 1.9 - 2.2, d > 0 ? 0.3 : Math.PI + 1.9);
        pen.stroke();
        pen.shadowBlur = 0;
        pen.globalCompositeOperation = "source-over";
      }
      const ratio = clamp((r - 2800) / 1600, 0, 1);
      if (ratio > 0 && ratio < 1) {
        const lerp2 = lerp(s + d * a * 2.6, s + d * a * 1.1, ratio * ratio);
        const lerp3 = lerp(ground - a * 0.3, n - a * 1.6, ratio);
        const y = a * 0.32 * (1 - ratio * 0.7);
        pen.globalAlpha = Math.sin(ratio * Math.PI);
        pen.globalCompositeOperation = "lighter";
        const gradient = pen.createRadialGradient(lerp2, lerp3, 0, lerp2, lerp3, y * 2.2);
        gradient.addColorStop(0, "rgba(220,255,235,1)");
        gradient.addColorStop(0.5, "rgba(80,255,150,0.7)");
        gradient.addColorStop(1, "rgba(20,160,80,0)");
        pen.fillStyle = gradient;
        pen.beginPath();
        pen.arc(lerp2, lerp3, y, 0, Math.PI * 2);
        pen.moveTo(lerp2 - y, lerp3);
        pen.quadraticCurveTo(lerp2 - y * 0.5, lerp3 + y * 3, lerp2 + Math.sin(r / 120) * y, lerp3 + y * 3.5);
        pen.quadraticCurveTo(lerp2 + y * 0.5, lerp3 + y * 2, lerp2 + y, lerp3);
        pen.fill();
        pen.globalCompositeOperation = "source-over";
        pen.fillStyle = "rgba(0,40,20,0.8)";
        for (const side of [-1, 1]) {
          pen.beginPath();
          pen.arc(lerp2 + side * y * 0.35, lerp3 - y * 0.1, y * 0.16, 0, Math.PI * 2);
          pen.fill();
        }
        pen.beginPath();
        pen.ellipse(lerp2, lerp3 + y * 0.4, y * 0.14, y * 0.22, 0, 0, Math.PI * 2);
        pen.fill();
        pen.globalAlpha = 1;
      }
    }
    pen.restore();
    return;
  }
};

const strollerX = (o) =>
  o < STROLLER_ENTER_END
    ? lerp(-6, 0, 1 - Math.pow(1 - o / STROLLER_ENTER_END, 2))
    : o < STROLLER_PUSH_START
      ? 0
      : o < STROLLER_PUSH_END
        ? lerp(0, -2.6, easeInOutQuad((o - STROLLER_PUSH_START) / (STROLLER_PUSH_END - STROLLER_PUSH_START)))
        : o < STROLLER_GONE
          ? lerp(-2.6, -10, (o - STROLLER_PUSH_END) / (STROLLER_GONE - STROLLER_PUSH_END))
          : -10;

/* « Feu d'artifice 2027 » : fusées qui montent, bouquets dans le ciel, « 2027 » doré et confettis.
   Réutilise le feu d'artifice de la saison 3. (s, n) = tête du boxeur, a = unité, ground = sol. */
SWB.emotes.drawNewYearFx = function (pen, emoteFrame, s, n, a, ground) {
  const r = emoteFrame.ms;
  const sky = n - a * 2;
  pen.save();
  pen.lineCap = "round";

  /* 1) les fusées qui montent depuis les mains, juste avant chaque bouquet */
  const rockets = [
    [520, -0.35, -2.3, "#ffd23f"],
    [1500, 0.45, -2.7, "#ff5fa2"],
    [2050, -0.15, -3, "#7fb4ff"],
  ];
  pen.globalCompositeOperation = "lighter";
  for (const [t0, dx, topY, col] of rockets) {
    const f = (r - t0) / 560;
    if (f < 0 || f > 1) continue;
    const x = s + dx * a * (1 + f * 0.3);
    const y = lerp(ground - a, n + topY * a, f);
    pen.strokeStyle = col;
    pen.globalAlpha = 0.9 * (1 - f * 0.3);
    pen.lineWidth = Math.max(1.5, a * 0.05);
    pen.beginPath();
    pen.moveTo(x, y + a * 0.55 * (1 - f));
    pen.lineTo(x, y);
    pen.stroke();
    pen.globalAlpha = 1;
    pen.fillStyle = "#ffffff";
    pen.beginPath();
    pen.arc(x, y, Math.max(1.5, a * 0.06), 0, Math.PI * 2);
    pen.fill();
  }
  pen.globalCompositeOperation = "source-over";

  /* 2) les bouquets dans le ciel : une grande salve haute, une seconde plus basse et décalée */
  if (r > 1050) {
    try {
      SWB.render.drawSeason3Fireworks(pen, s, n - a * 3.6, a * 2.6, r - 1050, 7, 1.35);
      SWB.render.drawSeason3Fireworks(pen, s, n - a * 2.4, a * 1.9, r - 760, 4, 1.1);
    } catch (err) {
      SWB.engine.reportIncident("emotes.drawNewYearFx.1", err);
    }
  }

  /* 3) « 2027 » qui s'allume en or au-dessus du boxeur */
  const yearT = (r - 1900) / 420;
  if (yearT > 0) {
    const grow = yearT < 1 ? 1 - Math.pow(1 - yearT, 3) : 1;
    const pulse = 1 + 0.03 * Math.sin(r / 180);
    pen.save();
    pen.translate(s, sky - a * 0.3);
    pen.scale(grow * pulse, grow * pulse);
    pen.textAlign = "center";
    pen.textBaseline = "middle";
    pen.font = `900 ${Math.round(a * 1.5)}px system-ui, Arial, sans-serif`;
    pen.lineJoin = "round";
    pen.shadowColor = "#ffcf3f";
    pen.shadowBlur = a * 0.9;
    pen.fillStyle = "#ffe27a";
    pen.fillText("2027", 0, 0);
    pen.shadowBlur = 0;
    pen.lineWidth = Math.max(1.5, a * 0.06);
    pen.strokeStyle = "rgba(60,30,0,.55)";
    pen.strokeText("2027", 0, 0);
    pen.fillStyle = "#fff6d0";
    pen.fillText("2027", 0, -a * 0.03);
    pen.restore();
  }

  /* 4) confettis qui retombent sur la fin */
  const confT = r - 1300;
  if (confT > 0) {
    const random = SWB.combat.mulberry32(2027);
    const cols = ["#ffd23f", "#ff5fa2", "#5fe3c8", "#7fb4ff", "#c06bff", "#ffffff"];
    for (let i = 0; i < 44; i++) {
      const sp = 0.6 + random() * 0.8;
      const u = ((r / 1000) * sp + random()) % 1.4;
      if (u > 1.2) continue;
      const x = s + (random() - 0.5) * a * 7;
      const y = n - a * 3.2 + u * a * 5.2;
      if (y > ground) continue;
      pen.save();
      pen.translate(x, y);
      pen.rotate(r / 160 + i);
      pen.globalAlpha = clamp(1.3 - u, 0, 1);
      pen.fillStyle = cols[i % cols.length];
      pen.fillRect(-a * 0.08, -a * 0.035, a * 0.16, a * 0.07);
      pen.restore();
    }
  }
  pen.globalAlpha = 1;
  pen.restore();
};
