/* Auras, ailes, particules et effets premium */

SWB.render.flower = function (pen, x, y, n, color) {
  pen.fillStyle = color;
  for (let i = 0; i < 5; i++) {
    const angle = (i / 5) * Math.PI * 2 - Math.PI / 2;
    pen.beginPath();
    pen.ellipse(
      x + Math.cos(angle) * n * 0.55,
      y + Math.sin(angle) * n * 0.55,
      n * 0.42,
      n * 0.3,
      angle,
      0,
      Math.PI * 2,
    );
    pen.fill();
  }
  pen.fillStyle = "#ff7a00";
  pen.beginPath();
  pen.arc(x, y, n * 0.26, 0, Math.PI * 2);
  pen.fill();
};

SWB.render.heart = function (pen, t, s, n, color) {
  pen.fillStyle = color;
  pen.beginPath();
  pen.moveTo(t, s + n * 0.35);
  pen.bezierCurveTo(t - n * 0.9, s - n * 0.25, t - n * 0.45, s - n * 0.95, t, s - n * 0.4);
  pen.bezierCurveTo(t + n * 0.45, s - n * 0.95, t + n * 0.9, s - n * 0.25, t, s + n * 0.35);
  pen.fill();
};

SWB.render.drawAura = function (pen, t, x, n, a, scaleX, r) {
  const y = (n + a) / 2;
  const scaleY = (a - n) / 2;
  pen.save();
  pen.globalCompositeOperation = "lighter";
  if (!(scaleX > 0 && scaleY > 0)) {
    pen.restore();
    return;
  }
  pen.save();
  pen.translate(x, y);
  pen.scale(scaleX, scaleY);
  for (const side of [-1, 1]) {
    pen.save();
    pen.scale(side, 1);
    const color = t === "rainbow" ? rainbow(r, side * 46) : t;
    const gradient = pen.createLinearGradient(0, 1, 0, -1);
    gradient.addColorStop(0, "transparent");
    gradient.addColorStop(0.33, color);
    gradient.addColorStop(0.7, color);
    gradient.addColorStop(1, "transparent");
    pen.fillStyle = pen.strokeStyle = gradient;
    for (let i = 0; i < 2; i++) {
      const g = 0.1 * Math.sin(r / 440 + side * 2 + i * 2.7);
      const b = 0.94 - i * 0.23;
      pen.beginPath();
      pen.moveTo(0.19, 0.97);
      pen.bezierCurveTo(b + 0.32, 0.53, b + g, -0.41, 0.4 + g, -1.03);
      pen.bezierCurveTo(b - 0.07, -0.32, 0.19, 0.19, 0.19, 0.97);
      pen.globalAlpha = auraOpacity * (0.26 + i * 0.08);
      pen.fill();
      pen.globalAlpha = auraOpacity * 0.53;
      pen.lineWidth = 0.011;
      pen.stroke();
    }
    pen.restore();
  }
  pen.restore();
  pen.globalAlpha = auraOpacity * 0.85;
  for (let i = 0; i < 8; i++) {
    const p = a - n;
    const y = a - ((r * 0.18 + (i * p) / 8) % p);
    const x2 = x + Math.sin(i * 12.9 + r / 400) * scaleX * 0.75;
    pen.fillStyle = t === "rainbow" ? `hsl(${(r / 4 + i * 45) % 360},100%,70%)` : t;
    pen.beginPath();
    pen.arc(x2, y, Math.max(1, scaleX * 0.035), 0, Math.PI * 2);
    pen.fill();
  }
  pen.restore();
};

SWB.render.star = function (pen, t, s, n, color, l = 0) {
  pen.fillStyle = color;
  pen.beginPath();
  for (let i = 0; i < 10; i++) {
    const d = l - Math.PI / 2 + (i * Math.PI) / 5;
    const f = i % 2 ? n * 0.45 : n;
    pen.lineTo(t + Math.cos(d) * f, s + Math.sin(d) * f);
  }
  pen.closePath();
  pen.fill();
};

SWB.render.drawFire = function (pen, t, s, n, a, l, tint) {
  const f = n - s;
  pen.save();
  pen.globalCompositeOperation = "lighter";
  for (const [color, p, c] of tint === "blue"
    ? [
        ["#0040ff", 1, 0.32],
        ["#2d9bff", 0.78, 0.36],
        ["#bff4ff", 0.52, 0.4],
      ]
    : [
        ["#ff3d00", 1, 0.3],
        ["#ff8a00", 0.78, 0.34],
        ["#ffd43b", 0.52, 0.38],
      ]) {
    pen.globalAlpha = auraOpacity * c;
    pen.fillStyle = color;
    for (let i = 0; i < 11; i++) {
      const g = i / 10 - 0.5;
      const b = t + g * a * 1.7 * p;
      const y = f * (0.6 + 0.5 * (1 - Math.abs(g) * 1.5)) * p * (0.82 + 0.22 * Math.sin(l / 65 + i * 1.9));
      const v = Math.sin(l / 110 + i) * a * 0.14;
      const A = a * 0.3 * p;
      pen.beginPath();
      pen.moveTo(b - A, n);
      pen.quadraticCurveTo(b - A * 0.9, n - y * 0.5, b + v, n - y);
      pen.quadraticCurveTo(b + A * 0.9, n - y * 0.5, b + A, n);
      pen.closePath();
      pen.fill();
    }
  }
  pen.globalAlpha = auraOpacity * 0.9;
  for (let i = 0; i < 12; i++) {
    const y = n - ((l * 0.24 + (i * f) / 12) % (f * 1.1));
    const x = t + Math.sin(i * 7.3 + l / 300) * a * 0.95;
    pen.fillStyle = tint === "blue" ? (i % 2 ? "#bff4ff" : "#2d9bff") : i % 2 ? "#ffd43b" : "#ff7a1a";
    pen.beginPath();
    pen.arc(x, y, Math.max(1, a * 0.03), 0, Math.PI * 2);
    pen.fill();
  }
  pen.restore();
};

SWB.render.drawVoid = function (pen, x, s, n, a, l) {
  const lerp2 = lerp(s, n, 0.45);
  const d = n - s;
  pen.save();
  const gradient = pen.createRadialGradient(x, lerp2, a * 0.2, x, lerp2, a * 1.35);
  gradient.addColorStop(0, "rgba(8,8,14,0.34)");
  gradient.addColorStop(0.7, "rgba(8,8,14,0.14)");
  gradient.addColorStop(1, "rgba(8,8,14,0)");
  pen.fillStyle = gradient;
  pen.beginPath();
  pen.ellipse(x, lerp2, a * 1.3, d * 0.62, 0, 0, Math.PI * 2);
  pen.fill();
  pen.fillStyle = "rgba(10,10,18,0.3)";
  for (let i = 0; i < 9; i++) {
    const p = Math.PI + (i * Math.PI) / 8;
    const c = x + Math.cos(p) * a * 0.95;
    const y = lerp2 + Math.sin(p) * d * 0.5;
    const g = a * (0.22 + 0.2 * Math.abs(Math.sin(l / 130 + i * 1.7)));
    const b = Math.sin(l / 210 + i) * a * 0.08;
    pen.beginPath();
    pen.moveTo(c - a * 0.12, y);
    pen.quadraticCurveTo(c - a * 0.02, y - g * 0.45, c + b, y - g);
    pen.quadraticCurveTo(c + a * 0.06, y - g * 0.45, c + a * 0.12, y);
    pen.closePath();
    pen.fill();
  }
  for (let i = 0; i < 7; i++) {
    const p = (l / 2300 + i / 7) % 1;
    pen.globalAlpha = auraOpacity * (0.55 * (1 - p));
    pen.fillStyle = "#0a0a12";
    pen.beginPath();
    pen.arc(
      x + Math.sin(i * 4.1 + l / 650) * a * 0.9,
      n - p * d * 1.05,
      Math.max(1, a * 0.035 * (1 - p * 0.5)),
      0,
      Math.PI * 2,
    );
    pen.fill();
  }
  pen.restore();
};

SWB.render.drawRays = function (pen, x, y, n, a, tint) {
  pen.save();
  pen.globalCompositeOperation = "lighter";
  pen.translate(x, y);
  pen.rotate(a / 3000);
  for (let i = 0; i < 12; i++) {
    pen.rotate(Math.PI / 6);
    pen.globalAlpha = auraOpacity * (0.1 + 0.06 * Math.sin(a / 200 + i));
    pen.fillStyle = tint;
    pen.beginPath();
    pen.moveTo(0, 0);
    pen.lineTo(-n * 0.08, -n);
    pen.lineTo(n * 0.08, -n);
    pen.closePath();
    pen.fill();
  }
  pen.restore();
};

SWB.render.shard = function (pen, x, y, y2, angle) {
  pen.save();
  pen.translate(x, y);
  pen.rotate(angle);
  pen.fillStyle = "rgba(223,246,255,0.88)";
  pen.strokeStyle = "#7fd4ff";
  pen.lineWidth = Math.max(1, y2 * 0.12);
  pen.beginPath();
  pen.moveTo(0, -y2);
  pen.lineTo(y2 * 0.4, 0);
  pen.lineTo(0, y2);
  pen.lineTo(-y2 * 0.4, 0);
  pen.closePath();
  pen.fill();
  pen.stroke();
  pen.restore();
};

SWB.render.petal = function (pen, x, y, radiusX, angle) {
  pen.save();
  pen.translate(x, y);
  pen.rotate(angle);
  pen.fillStyle = "#ffb3cf";
  pen.globalAlpha *= 0.92;
  pen.beginPath();
  pen.ellipse(0, 0, radiusX, radiusX * 0.55, 0, 0, Math.PI * 2);
  pen.fill();
  pen.fillStyle = "#ff7fae";
  pen.beginPath();
  pen.ellipse(-radiusX * 0.3, 0, radiusX * 0.35, radiusX * 0.18, 0, 0, Math.PI * 2);
  pen.fill();
  pen.restore();
};

SWB.render.boltLine = function (pen, x, y, x2, y2, l, r, d) {
  pen.beginPath();
  pen.moveTo(x, y);
  for (let i = 1; i < r; i++) {
    const u = i / r;
    pen.lineTo(
      lerp(x, x2, u) + (hashNoise(l + i) * 2 - 1) * d,
      lerp(y, y2, u) + (hashNoise(l + i * 3.7) * 2 - 1) * d * 0.35,
    );
  }
  pen.lineTo(x2, y2);
  pen.stroke();
};

SWB.render.drawPremiumAura = function (pen, style, s, n, a, l, r, d) {
  const f = a - n;
  const lerp2 = lerp(n, a, 0.45);
  pen.save();
  pen.lineCap = "round";
  pen.lineJoin = "round";
  if (style === "ui")
    if (d) {
      const gradient = pen.createRadialGradient(s, lerp2, l * 0.1, s, lerp2, l * 1.4);
      gradient.addColorStop(0, "rgba(110,160,240,0.35)");
      gradient.addColorStop(1, "rgba(90,140,240,0)");
      pen.fillStyle = gradient;
      pen.beginPath();
      pen.ellipse(s, lerp2, l * 1.25, f * 0.62, 0, 0, Math.PI * 2);
      pen.fill();
      for (let i = 0; i < 11; i++) {
        const h = (r / 650 + hashNoise(i)) % 1;
        const x = s + (hashNoise(i + 9) * 2 - 1) * l * 0.85;
        const y2 = a - h * f * 1.05;
        const y = f * 0.3 * (1 - h * 0.5);
        pen.strokeStyle = i % 2 ? `rgba(225,240,255,${0.9 * (1 - h)})` : `rgba(70,130,235,${0.75 * (1 - h)})`;
        pen.lineWidth = l * 0.09 * (1 - h * 0.6);
        pen.beginPath();
        pen.moveTo(x, y2);
        pen.quadraticCurveTo(
          x + Math.sin(r / 170 + i) * l * 0.28,
          y2 - y * 0.5,
          x + Math.sin(r / 230 + i * 2) * l * 0.16,
          y2 - y,
        );
        pen.stroke();
      }
    } else {
      for (let i = 0; i < 2; i++) {
        const c = (r / (520 + i * 260) + i * 2.1) % (Math.PI * 2);
        pen.strokeStyle = i ? "rgba(70,130,235,0.7)" : "rgba(255,255,255,0.9)";
        pen.lineWidth = l * 0.045;
        pen.beginPath();
        pen.ellipse(s, lerp2 + (i ? f * 0.12 : -f * 0.05), l * 0.95, f * 0.11, i ? -0.3 : 0.3, c, c + 1.9);
        pen.stroke();
      }
      for (let i = 0; i < 8; i++) {
        const c = (r / 480 + hashNoise(i + 3)) % 1;
        pen.fillStyle = i % 2 ? `rgba(70,130,235,${1 - c})` : `rgba(255,255,255,${1 - c})`;
        pen.beginPath();
        pen.arc(s + (hashNoise(i) * 2 - 1) * l * 0.75, a - c * f, l * 0.03, 0, Math.PI * 2);
        pen.fill();
      }
    }
  else if (style === "foudre") {
    if (d) {
      SWB.render.drawVoid(pen, s, n, a, l, r);
    }
    const p = Math.floor(r / 80);
    const c = d ? 3 : 2;
    pen.globalCompositeOperation = "lighter";
    for (let i = 0; i < c; i++) {
      const g = p * 7 + i * 31 + (d ? 0 : 500);
      if (hashNoise(g) < 0.3) continue;
      const b = hashNoise(g + 1) * Math.PI * 2;
      const y = s + Math.cos(b) * l * 0.25;
      const v = lerp2 + Math.sin(b) * f * 0.2;
      const A = s + Math.cos(b) * l * (0.9 + hashNoise(g + 2) * 0.5);
      const S = lerp2 + Math.sin(b) * f * 0.55;
      pen.strokeStyle = "rgba(140,0,12,0.85)";
      pen.lineWidth = l * 0.1;
      SWB.render.boltLine(pen, y, v, A, S, g, 6, l * 0.3);
      pen.strokeStyle = "#ff3b3b";
      pen.lineWidth = l * 0.045;
      SWB.render.boltLine(pen, y, v, A, S, g, 6, l * 0.3);
      pen.strokeStyle = "#ffe0e0";
      pen.lineWidth = l * 0.016;
      SWB.render.boltLine(pen, y, v, A, S, g, 6, l * 0.3);
    }
    if (!d)
      for (let i = 0; i < 5; i++) {
        const g = (r / 300 + hashNoise(i + 40)) % 1;
        pen.fillStyle = `rgba(255,70,70,${1 - g})`;
        pen.fillRect(
          s + (hashNoise(i + 50) * 2 - 1) * l * 0.7,
          lerp2 + (hashNoise(i + 60) * 2 - 1) * f * 0.4 - g * f * 0.15,
          l * 0.03,
          l * 0.03,
        );
      }
  } else if (style === "phenix") {
    if (d) {
      const p = Math.sin(r / 230) * 0.28;
      const c = n + f * 0.34;
      for (const side of [-1, 1])
        for (let i = 0; i < 7; i++) {
          const y = 0.95 - i * 0.24 + p;
          const v = l * (1.55 - Math.abs(i - 2) * 0.1) * (0.93 + 0.07 * Math.sin(r / 80 + i));
          const x2 = s + side * l * 0.12;
          const y2 = c;
          const P = x2 + side * Math.cos(y) * v;
          const x = y2 - Math.sin(y) * v;
          const k = -Math.sin(y) * side;
          const L = -Math.cos(y);
          pen.fillStyle = `rgba(${255 - i * 6},${70 + i * 22},${20 + i * 4},${0.82 - i * 0.05})`;
          pen.strokeStyle = "rgba(160,30,10,0.55)";
          pen.lineWidth = l * 0.02;
          pen.beginPath();
          pen.moveTo(x2, y2);
          pen.quadraticCurveTo(lerp(x2, P, 0.5) + k * l * 0.2, lerp(y2, x, 0.5) + L * l * 0.2, P, x);
          pen.quadraticCurveTo(lerp(x2, P, 0.5) - k * l * 0.12, lerp(y2, x, 0.5) - L * l * 0.12, x2, y2);
          pen.fill();
          pen.stroke();
        }
      const gradient = pen.createRadialGradient(s, lerp2, l * 0.1, s, lerp2, l * 1.2);
      gradient.addColorStop(0, "rgba(255,120,30,0.3)");
      gradient.addColorStop(1, "rgba(255,60,20,0)");
      pen.fillStyle = gradient;
      pen.beginPath();
      pen.ellipse(s, lerp2, l * 1.1, f * 0.6, 0, 0, Math.PI * 2);
      pen.fill();
    }
    for (let i = 0; i < (d ? 6 : 9); i++) {
      const c = (r / (d ? 900 : 650) + hashNoise(i + (d ? 70 : 90))) % 1;
      pen.fillStyle = `rgba(255,${150 + Math.round(hashNoise(i) * 90)},40,${1 - c})`;
      pen.beginPath();
      pen.arc(
        s + (hashNoise(i + 80) * 2 - 1) * l * 0.8 + Math.sin(r / 200 + i) * l * 0.08,
        a - c * f * 1.1,
        l * 0.035 * (1 - c * 0.5),
        0,
        Math.PI * 2,
      );
      pen.fill();
    }
  }
  pen.restore();
};

SWB.render.drawPremiumSignature = function (pen, t, s, n) {
  const premFx = game.premFx;
  if (!premFx) return;
  const l = (game.vt - premFx.t0) / 500;
  if (l >= 1) {
    game.premFx = null;
    return;
  }
  pen.save();
  pen.lineCap = "round";
  if (premFx.k === "ui") {
    pen.strokeStyle = `rgba(70,130,235,${1 - l})`;
    pen.lineWidth = n * 0.12 * (1 - l);
    pen.beginPath();
    pen.arc(t, s, n * (0.5 + l * 2.4), 0, Math.PI * 2);
    pen.stroke();
    for (let i = 0; i < 10; i++) {
      const d = (i / 10) * Math.PI * 2 + premFx.t0;
      const f = n * (0.6 + l * 1.6);
      const u = f + n * 0.7 * (1 - l);
      pen.strokeStyle = `rgba(255,255,255,${0.95 * (1 - l)})`;
      pen.lineWidth = n * 0.06;
      pen.beginPath();
      pen.moveTo(t + Math.cos(d) * f, s + Math.sin(d) * f);
      pen.lineTo(t + Math.cos(d) * u, s + Math.sin(d) * u);
      pen.stroke();
    }
  } else if (premFx.k === "foudre") {
    if (l < 0.5) {
      const r = 1 - l * 2;
      const d = Math.floor(premFx.t0);
      const f = t + (hashNoise(d) * 2 - 1) * n * 1.5;
      pen.strokeStyle = `rgba(140,0,12,${r})`;
      pen.lineWidth = n * 0.3;
      SWB.render.boltLine(pen, f, 0, t, s, d, 9, n * 0.7);
      pen.strokeStyle = `rgba(255,60,60,${r})`;
      pen.lineWidth = n * 0.14;
      SWB.render.boltLine(pen, f, 0, t, s, d, 9, n * 0.7);
      pen.strokeStyle = `rgba(255,235,235,${r})`;
      pen.lineWidth = n * 0.05;
      SWB.render.boltLine(pen, f, 0, t, s, d, 9, n * 0.7);
      pen.globalCompositeOperation = "source-over";
      pen.fillStyle = `rgba(160,0,20,${0.14 * r})`;
      pen.fillRect(0, 0, viewW, viewH);
    }
  } else if (premFx.k === "phenix")
    for (let i = 0; i < 12; i++) {
      const angle = (i / 12) * Math.PI * 2 + premFx.t0 * 0.01;
      const f = n * (0.4 + l * 2.2);
      const x = t + Math.cos(angle) * f;
      const y = s + Math.sin(angle) * f - l * n * 0.6;
      pen.fillStyle = `rgba(255,${80 + (i % 3) * 50},20,${1 - l})`;
      pen.beginPath();
      pen.ellipse(x, y, n * 0.3 * (1 - l * 0.5), n * 0.1, angle, 0, Math.PI * 2);
      pen.fill();
    }
  pen.restore();
};

SWB.render.drawEmit = function (pen, emit, col, x2, a, y2, r, d, f, tint) {
  const emoteColor = SWB.render.emoteColor(col, d, tint);
  const c = hexToRgb(emoteColor) < 0.25;
  const mixColors2 = mixColors(emoteColor, "#ffffff", c ? 0.3 : 0.65);
  const g = y2 - a;
  const lerp2 = lerp(a, y2, 0.45);
  pen.save();
  pen.globalCompositeOperation = c ? "source-over" : "lighter";
  pen.lineCap = "round";
  pen.lineJoin = "round";
  const y = (y, A, S, P) => {
    const gradient = pen.createRadialGradient(x2, y, 0, x2, y, Math.max(A, S));
    gradient.addColorStop(0, hexAlpha(emoteColor, P));
    gradient.addColorStop(1, hexAlpha(emoteColor, 0));
    pen.fillStyle = gradient;
    pen.save();
    pen.translate(x2, y);
    pen.scale(A / Math.max(A, S), S / Math.max(A, S));
    pen.beginPath();
    pen.arc(0, 0, Math.max(A, S), 0, Math.PI * 2);
    pen.fill();
    pen.restore();
  };
  if (emit === "em-v")
    if (f) {
      y(lerp2, r * 1.1, g * 0.55, 0.28);
      for (const side of [-1, 1]) {
        const A = x2;
        const S = y2 - g * 0.04;
        const P = x2 + side * r * 1.55;
        const x = a - g * 0.12;
        const distance = Math.hypot(P - A, x - S);
        const L = (P - A) / distance;
        const R = (x - S) / distance;
        for (let i = 0; i < 12; i++) {
          const E = i / 11;
          const lerp2 = lerp(A, P, E);
          const lerp3 = lerp(S, x, E);
          const $ = 0.75 + 0.35 * Math.sin(d / 70 + i * 1.7 + side);
          const G = L * 0.55 + side * 0.45;
          const F = R * 0.8 - 0.4;
          const distance = Math.hypot(G, F);
          SWB.render.emoteTongue(
            pen,
            lerp2,
            lerp3,
            G / distance,
            F / distance,
            g * (0.2 + 0.18 * (1 - E)) * $,
            r * (0.22 - E * 0.1),
            emoteColor,
            0.32,
          );
          SWB.render.emoteTongue(
            pen,
            lerp2,
            lerp3,
            G / distance,
            F / distance,
            g * (0.12 + 0.1 * (1 - E)) * $,
            r * (0.12 - E * 0.05),
            mixColors2,
            0.42,
          );
        }
      }
      pen.strokeStyle = hexAlpha(mixColors2, 0.5);
      pen.lineWidth = r * 0.08;
      for (const side of [-1, 1]) {
        pen.beginPath();
        pen.moveTo(x2, y2 - g * 0.04);
        pen.lineTo(x2 + side * r * 1.5, a - g * 0.08);
        pen.stroke();
      }
    } else
      for (let i = 0; i < 8; i++) {
        const A = (d / 900 + i / 8) % 1;
        const S = i % 2 ? 1 : -1;
        const lerp2 = lerp(x2, x2 + S * r * 1.6, A);
        const lerp3 = lerp(y2, a - g * 0.15, A);
        pen.fillStyle = hexAlpha(mixColors2, 0.9 * (1 - A));
        pen.beginPath();
        pen.arc(lerp2, lerp3, r * 0.04 * (1 - A * 0.5), 0, Math.PI * 2);
        pen.fill();
      }
  else if (emit === "em-flamme")
    if (f) {
      y(lerp2, r * 1.2, g * 0.6, 0.25);
      for (let i = 0; i < 3; i++) {
        const A = [1, 0.75, 0.45][i];
        const emoteColor2 = [emoteColor, mixColors(emoteColor, "#ffd27a", 0.45), "#fff4d0"][i];
        const P = [0.32, 0.36, 0.42][i];
        for (let i = 0; i < 13; i++) {
          const k = i / 12 - 0.5;
          const lerp2 = x2 + k * r * 1.9 * A;
          const R = Math.sin(d / 60 + i * 2.3) + 0.5 * Math.sin(d / 37 + i * 5.1);
          const I = g * (0.55 + 0.55 * (1 - Math.abs(k) * 1.6)) * A * (0.85 + 0.15 * R);
          const E = Math.sin(d / 120 + i) * 0.25 + k * 0.3;
          const distance = Math.hypot(E, 1);
          SWB.render.emoteTongue(pen, lerp2, y2, E / distance, -1 / distance, I, r * 0.24 * A, emoteColor2, P);
        }
      }
    } else
      for (let i = 0; i < 14; i++) {
        const A = (d / 1300 + i * 0.137) % 1;
        const x = x2 + Math.sin(i * 2.7) * r * 0.8 + Math.sin(d / 300 + i) * r * 0.15;
        const lerp2 = lerp(y2, a - g * 0.3, A);
        pen.fillStyle = hexAlpha(i % 3 ? mixColors(emoteColor, "#ffd27a", 0.5) : "#fff4d0", 1 - A);
        pen.beginPath();
        pen.arc(x, lerp2, r * 0.035 * (1 - A * 0.6), 0, Math.PI * 2);
        pen.fill();
      }
  else if (emit === "em-elec") {
    let A = Math.floor(d / 65) * 9301 + 49297;
    const S = () => (A = (A * 9301 + 49297) % 233280) / 233280;
    const P = (x, k, L, R, I, E) => {
      const list = [[x, k]];
      let O = x;
      let $ = k;
      let G = L;
      for (let i = 0; i < I; i++) {
        G += (S() - 0.5) * 1.2;
        O += (Math.cos(G) * R) / I;
        $ += (Math.sin(G) * R) / I;
        list.push([O, $]);
      }
      for (const [lineWidth, emoteColor2, U] of [
        [E * 3.2, emoteColor, 0.25],
        [E * 1.6, emoteColor, 0.6],
        [E * 0.7, "#ffffff", 0.95],
      ]) {
        pen.strokeStyle = hexAlpha(emoteColor2, U);
        pen.lineWidth = lineWidth;
        pen.beginPath();
        list.forEach((K, index) => (index ? pen.lineTo(K[0], K[1]) : pen.moveTo(K[0], K[1])));
        pen.stroke();
      }
      if (S() < 0.5) {
        const F = list[Math.floor(list.length / 2)];
        pen.strokeStyle = hexAlpha(emoteColor, 0.5);
        pen.lineWidth = E * 0.8;
        pen.beginPath();
        pen.moveTo(F[0], F[1]);
        pen.lineTo(F[0] + (S() - 0.5) * r * 0.6, F[1] + (S() - 0.5) * r * 0.6);
        pen.stroke();
      }
    };
    if (f) {
      y(lerp2, r * 1.05, g * 0.55, 0.18 + 0.08 * Math.sin(d / 40));
      for (let i = 0; i < 6; i++) {
        const k = S() * Math.PI * 2;
        const L = x2 + Math.cos(k) * r * 0.55;
        const R = lerp2 + Math.sin(k) * g * 0.42;
        P(L, R, k + (S() - 0.5), r * (0.6 + S() * 0.7), 5, Math.max(1, r * 0.035));
      }
    } else {
      for (let i = 0; i < 2; i++) {
        const lerp2 = lerp(a, y2, 0.25 + S() * 0.5);
        P(x2 - r * 0.9, lerp2, (S() - 0.5) * 0.6, r * 1.8, 7, Math.max(1, r * 0.03));
      }
      for (let i = 0; i < 10; i++) {
        const x = x2 + (S() - 0.5) * r * 2;
        const y = a + S() * g;
        pen.fillStyle = hexAlpha("#ffffff", 0.9);
        pen.fillRect(x, y, 2, 2);
      }
    }
  } else if (emit === "em-explo") {
    const A = (d % 1150) / 1150;
    const S = Math.floor(d / 1150);
    if (f)
      if (A > 0.55) {
        const P = (A - 0.55) / 0.45;
        y(lerp2, r * (0.6 + P * 0.5), g * (0.35 + P * 0.25), 0.15 + 0.45 * P);
        for (let i = 0; i < 10; i++) {
          const k = i * 0.628 + S;
          const L = r * (1.6 - P * 1.3);
          const x = x2 + Math.cos(k) * L;
          const y = lerp2 + Math.sin(k) * L * 1.3;
          pen.fillStyle = hexAlpha(mixColors2, 0.8 * P);
          pen.beginPath();
          pen.arc(x, y, r * 0.04, 0, Math.PI * 2);
          pen.fill();
        }
      } else {
        const P = A / 0.55;
        const x = 1 - Math.pow(1 - P, 3);
        y(lerp2, r * (1.1 + x * 1.6), g * (0.6 + x * 0.5), 0.8 * (1 - P * 0.8));
        pen.strokeStyle = hexAlpha(mixColors2, 1 - P * 0.7);
        pen.lineWidth = r * 0.2 * (1 - P) + 2;
        pen.beginPath();
        pen.ellipse(x2, lerp2, r * (0.5 + x * 2.4), g * (0.35 + x * 0.75), 0, 0, Math.PI * 2);
        pen.stroke();
        pen.strokeStyle = hexAlpha(emoteColor, 0.6 * (1 - P));
        pen.lineWidth = r * 0.2 * (1 - P) + 1;
        pen.beginPath();
        pen.ellipse(x2, y2, r * (0.4 + x * 3), r * (0.12 + x * 0.6), 0, 0, Math.PI * 2);
        pen.stroke();
        for (let i = 0; i < 14; i++) {
          const L = i * 0.4488 + S * 0.7;
          const R = r * (0.5 + x * 0.8);
          const I = r * (0.9 + x * 2.2);
          pen.strokeStyle = hexAlpha(i % 2 ? mixColors2 : emoteColor, 1 - P * 0.6);
          pen.lineWidth = r * 0.1 * (1 - P) + 1.5;
          pen.beginPath();
          pen.moveTo(x2 + Math.cos(L) * R, lerp2 + Math.sin(L) * R * 1.25);
          pen.lineTo(x2 + Math.cos(L) * I, lerp2 + Math.sin(L) * I * 1.25);
          pen.stroke();
        }
      }
    else if (A < 0.55) {
      const P = A / 0.55;
      for (let i = 0; i < 16; i++) {
        const k = i * 0.3927 + S;
        const L = r * (1 + (i % 4) * 0.5);
        const x = x2 + Math.cos(k) * L * P * 2;
        const y = lerp2 + Math.sin(k) * L * P * 2 + P * P * g * 0.6;
        pen.fillStyle = hexAlpha(i % 2 ? mixColors2 : emoteColor, 1 - P);
        pen.beginPath();
        pen.arc(x, y, r * 0.05 * (1 - P * 0.5), 0, Math.PI * 2);
        pen.fill();
      }
    }
  } else if (emit === "em-tornade") {
    const A = d / 260;
    for (let i = 0; i < 6; i++) {
      const P = i / 5;
      const lerp2 = lerp(y2 - g * 0.05, a - g * 0.05, P);
      const k = r * (0.55 + P * 0.9);
      const L = r * (0.12 + P * 0.12);
      const R = A * (1.4 - P * 0.6) + i * 1.3;
      const I = f ? Math.PI : 0;
      const E = f ? Math.PI * 2 : Math.PI;
      for (const [lineWidth, emoteColor2, $] of [
        [r * 0.16, emoteColor, 0.25],
        [r * 0.07, mixColors2, 0.65],
      ]) {
        pen.strokeStyle = hexAlpha(emoteColor2, $);
        pen.lineWidth = lineWidth;
        pen.beginPath();
        for (let i = 0; i <= 24; i++) {
          const lerp3 = lerp(I, E, i / 24);
          if ((((lerp3 + R) % (Math.PI * 2)) + Math.PI * 2) % (Math.PI * 2) > Math.PI * 1.3) {
            pen.moveTo(x2 + Math.cos(lerp3) * k, lerp2 + Math.sin(lerp3) * L);
            continue;
          }
          pen.lineTo(x2 + Math.cos(lerp3) * k, lerp2 + Math.sin(lerp3) * L);
        }
        pen.stroke();
      }
    }
    if (f) y(lerp2, r * 1.1, g * 0.55, 0.16);
    else
      for (let i = 0; i < 10; i++) {
        const P = A * 2 + i * 0.628;
        const x = (i * 0.17 + d / 3000) % 1;
        const lerp2 = lerp(y2, a, x);
        const L = r * (0.55 + x * 0.9);
        if (!(Math.sin(P) < 0)) {
          pen.fillStyle = hexAlpha(mixColors2, 0.85);
          pen.beginPath();
          pen.arc(x2 + Math.cos(P) * L, lerp2 + Math.sin(P) * r * 0.18, r * 0.04, 0, Math.PI * 2);
          pen.fill();
        }
      }
  } else if (emit === "em-onde")
    if (f) {
      y(lerp2, r * 0.9, g * 0.5, 0.14);
      for (let i = 0; i < 3; i++) {
        const A = (d / 750 + i / 3) % 1;
        pen.strokeStyle = hexAlpha(i % 2 ? mixColors2 : emoteColor, 0.75 * (1 - A));
        pen.lineWidth = r * 0.1 * (1 - A) + 1;
        pen.beginPath();
        pen.ellipse(x2, y2, r * (0.3 + A * 2.8), r * (0.08 + A * 0.55), 0, 0, Math.PI * 2);
        pen.stroke();
      }
      for (let i = 0; i < 9; i++) {
        const A = i / 8 - 0.5;
        const S = x2 + A * r * 1.8;
        const P = (d / 600 + i * 0.31) % 1;
        const lerp2 = lerp(y2, a, P * 0.7);
        const k = g * 0.22 * (1 - P);
        pen.strokeStyle = hexAlpha(emoteColor, 0.35 * (1 - P));
        pen.lineWidth = Math.max(1, r * 0.04);
        pen.beginPath();
        pen.moveTo(S + Math.sin(d / 90 + i) * r * 0.05, lerp2);
        pen.lineTo(S + Math.sin(d / 90 + i + 1) * r * 0.05, lerp2 - k);
        pen.stroke();
      }
    } else {
      const v = (d % 750) / 750;
      if (v < 0.12) {
        pen.fillStyle = hexAlpha(mixColors2, 0.25 * (1 - v / 0.12));
        pen.beginPath();
        pen.ellipse(x2, y2, r * 1.2, r * 0.3, 0, 0, Math.PI * 2);
        pen.fill();
      }
    }
  pen.restore();
};

SWB.render.drawChristmasAura = function (pen, t, s, n, a, l, r) {
  const d = n - s;
  const lerp2 = lerp(s, n, 0.45);
  pen.save();
  if (r) {
    pen.globalCompositeOperation = "lighter";
    {
      const gradient = pen.createRadialGradient(t, lerp2, a * 0.2, t, lerp2, a * 2.2);
      gradient.addColorStop(0, "rgba(120,255,210,0.22)");
      gradient.addColorStop(0.5, "rgba(60,140,255,0.1)");
      gradient.addColorStop(1, "rgba(60,140,255,0)");
      pen.fillStyle = gradient;
      pen.fillRect(t - a * 2.4, s - d * 0.6, a * 4.8, d * 1.9);
    }
    {
      const p = a * 2.1;
      for (let i = 0; i < 34; i++) {
        const h = i / 33;
        const g = t + (h - 0.5) * 2 * p + Math.sin(l / 900 + h * 9) * a * 0.08;
        const b = Math.pow(Math.sin(h * Math.PI), 1.6);
        const y = 0.55 + 0.45 * Math.sin(h * 11 + l / 650) * Math.sin(h * 5 - l / 1100);
        const v = s - d * (0.3 + 0.12 * Math.sin(h * 6 + l / 800));
        const A = n - d * (0.05 + 0.1 * Math.sin(h * 4 - l / 700));
        const S = 0.2 * b * y;
        if (S < 0.01) continue;
        const P = 0.5 + 0.5 * Math.sin(h * 3.2 + l / 1600);
        const lerp2 = Math.round(lerp(70, 160, 1 - P));
        const lerp3 = Math.round(lerp(255, 120, 1 - P));
        const lerp4 = Math.round(lerp(190, 255, 1 - P));
        const gradient = pen.createLinearGradient(0, v, 0, A);
        gradient.addColorStop(0, `rgba(${lerp2},${lerp3},${lerp4},0)`);
        gradient.addColorStop(0.25, `rgba(${lerp2},${lerp3},${lerp4},${S})`);
        gradient.addColorStop(0.6, `rgba(${lerp2},${lerp3},${lerp4},${S * 0.55})`);
        gradient.addColorStop(1, "rgba(255,120,220,0)");
        pen.fillStyle = gradient;
        pen.fillRect(g - (p / 34) * 0.7, v, (p / 34) * 1.4, A - v);
      }
    }
    {
      const u = 0.6 + 0.4 * Math.sin(l / 260);
      const p = s - d * 0.22;
      pen.globalCompositeOperation = "lighter";
      const gradient = pen.createRadialGradient(t, p, 0, t, p, a * 0.7);
      gradient.addColorStop(0, `rgba(255,240,170,${0.8 * u})`);
      gradient.addColorStop(1, "rgba(255,240,170,0)");
      pen.fillStyle = gradient;
      pen.fillRect(t - a, p - a, a * 2, a * 2);
      pen.strokeStyle = `rgba(255,245,200,${0.7 * u})`;
      pen.lineWidth = Math.max(1, a * 0.025);
      for (let i = 0; i < 4; i++) {
        const g = (i * Math.PI) / 4 + l / 3000;
        SWB.engine.line(
          pen,
          t - Math.cos(g) * a * 0.55 * u,
          p - Math.sin(g) * a * 0.55 * u,
          t + Math.cos(g) * a * 0.55 * u,
          p + Math.sin(g) * a * 0.55 * u,
        );
      }
    }
  } else {
    for (let i = 0; i < 26; i++) {
      const c = (l / 2600 + i / 26) % 1;
      const h = c * Math.PI * 4 + (i % 2) * Math.PI;
      const x = t + Math.cos(h) * a * (1.05 + 0.15 * Math.sin(i));
      const lerp2 = lerp(n, s - d * 0.15, c);
      const y = Math.sin(h);
      if (y < -0.2) continue;
      const v = a * (0.06 + (0.05 * ((i * 7) % 3)) / 2) * (0.7 + 0.3 * y);
      pen.globalAlpha = auraOpacity * (Math.min(1, Math.sin(c * Math.PI) * 1.4) * (0.6 + 0.4 * y));
      pen.save();
      pen.translate(x, lerp2);
      pen.rotate(l / 700 + i);
      pen.strokeStyle = "#ffffff";
      pen.shadowColor = "#9ff5ff";
      pen.shadowBlur = v * 2;
      pen.lineWidth = Math.max(1, v * 0.25);
      for (let i = 0; i < 3; i++) {
        pen.rotate(Math.PI / 3);
        SWB.engine.line(pen, -v, 0, v, 0);
        SWB.engine.line(pen, v * 0.5, 0, v * 0.72, -v * 0.24);
        SWB.engine.line(pen, -v * 0.5, 0, -v * 0.72, v * 0.24);
      }
      pen.restore();
    }
    pen.globalAlpha = auraOpacity * 1;
    const u = [
      ["#e8262f", "#ff9aa0"],
      ["#f2c14e", "#fff2bf"],
      ["#3fa9ff", "#c9ecff"],
    ];
    for (let i = 0; i < 3; i++) {
      const c = l / 900 + (i * Math.PI * 2) / 3;
      const h = Math.sin(c);
      const x = t + Math.cos(c) * a * 1.25;
      const y2 = lerp2 + Math.sin(c * 2) * d * 0.06 - d * 0.05;
      const y = a * 0.16 * (0.8 + 0.25 * h);
      if (h < -0.35) continue;
      pen.globalAlpha = auraOpacity * (0.7 + 0.3 * h);
      pen.save();
      pen.shadowColor = u[i][0];
      pen.shadowBlur = y * 1.6;
      const gradient = pen.createRadialGradient(x - y * 0.35, y2 - y * 0.35, y * 0.1, x, y2, y);
      gradient.addColorStop(0, u[i][1]);
      gradient.addColorStop(0.5, u[i][0]);
      gradient.addColorStop(1, SWB.engine.shade(u[i][0], 0.45));
      pen.fillStyle = gradient;
      pen.beginPath();
      pen.arc(x, y2, y, 0, Math.PI * 2);
      pen.fill();
      pen.restore();
      pen.fillStyle = "#c9ccd4";
      pen.fillRect(x - y * 0.25, y2 - y * 1.18, y * 0.5, y * 0.26);
      pen.strokeStyle = "rgba(255,255,255,0.8)";
      pen.lineWidth = Math.max(1, y * 0.1);
      pen.beginPath();
      pen.arc(x, y2, y * 0.62, Math.PI * 1.1, Math.PI * 1.5);
      pen.stroke();
      pen.globalCompositeOperation = "lighter";
      for (let j = 0; j < 3; j++) {
        const S = l / 200 + j * 2.1 + i;
        const x2 = x + Math.cos(S) * y * 1.5;
        const y3 = y2 + Math.sin(S) * y * 1.5;
        const k = y * 0.22 * (0.5 + 0.5 * Math.sin(l / 120 + j));
        pen.fillStyle = u[i][1];
        pen.beginPath();
        pen.moveTo(x2, y3 - k * 2);
        pen.lineTo(x2 + k * 0.5, y3);
        pen.lineTo(x2, y3 + k * 2);
        pen.lineTo(x2 - k * 0.5, y3);
        pen.closePath();
        pen.fill();
      }
      pen.globalCompositeOperation = "source-over";
    }
    pen.globalAlpha = auraOpacity * 1;
  }
  pen.restore();
};

SWB.render.drawHalloweenAura = function (pen, style, s, n, a, l, r, d) {
  const f = a - n;
  const lerp2 = lerp(n, a, 0.45);
  const p = (g, b, y, v, A) => {
    const gradient = pen.createRadialGradient(g, b, 0, g, b, y);
    gradient.addColorStop(0, v + A + ")");
    gradient.addColorStop(1, v + "0)");
    pen.fillStyle = gradient;
    pen.fillRect(g - y, b - y, y * 2, y * 2);
  };
  const c = (g, b, y, v, A) => {
    for (let i = 0; i < b.length; i++) {
      pen.beginPath();
      const P = l * (1.25 - i * 0.22);
      const y2 = a;
      const k = n - f * y * (1 - i * 0.15);
      pen.moveTo(s - P, y2);
      for (let j = 0; j <= g; j++) {
        const I = j / g;
        const E = s - P + I * P * 2;
        const D = r / v + j * 1.7 + i;
        const O = Math.pow(Math.sin(I * Math.PI), 0.7);
        const lerp2 = lerp(y2, k, O * (0.55 + 0.45 * Math.abs(Math.sin(D))));
        pen.lineTo(E + Math.sin(D * 1.3) * l * A, lerp2);
      }
      pen.lineTo(s + P, y2);
      pen.closePath();
      const gradient = pen.createLinearGradient(0, y2, 0, k);
      gradient.addColorStop(0, b[i][0]);
      gradient.addColorStop(1, b[i][1]);
      pen.fillStyle = gradient;
      pen.fill();
    }
  };
  const h = (x2, y2, y, alpha, A) => {
    pen.save();
    pen.globalAlpha *= alpha;
    pen.fillStyle = "rgba(235,245,255,0.85)";
    pen.shadowColor = "#bfe0ff";
    pen.shadowBlur = y * 0.8;
    pen.beginPath();
    pen.arc(x2, y2, y, Math.PI, 0);
    pen.lineTo(x2 + y, y2 + y * 1.3);
    for (let i = 0; i < 4; i++) {
      const P = x2 + y - ((i + 0.5) * y) / 2;
      const x = Math.sin(r / 150 + i + x2) * y * 0.12;
      pen.lineTo(P + x, y2 + y * 1.6);
      pen.lineTo(x2 + y - ((i + 1) * y) / 2, y2 + y * 1.3);
    }
    pen.closePath();
    pen.fill();
    pen.shadowBlur = 0;
    if (A) {
      pen.fillStyle = "#1b1d2a";
      for (const side of [-1, 1]) {
        pen.beginPath();
        pen.ellipse(x2 + side * y * 0.35, y2 - y * 0.05, y * 0.14, y * 0.2, 0, 0, Math.PI * 2);
        pen.fill();
      }
      pen.beginPath();
      pen.ellipse(x2, y2 + y * 0.45, y * 0.15, y * 0.2, 0, 0, Math.PI * 2);
      pen.fill();
    }
    pen.restore();
  };
  pen.save();
  if (style === "h-fantome")
    if (d) {
      pen.globalCompositeOperation = "lighter";
      p(s, lerp2, l * 1.9, "rgba(190,220,255,", 0.28);
      for (let i = 0; i < 6; i++) {
        const b = (r / 2400 + i / 6) % 1;
        const y = s + Math.sin(i * 2.1 + r / 900) * l * 0.8;
        const lerp2 = lerp(a, n - f * 0.2, b);
        p(y, lerp2, l * 0.5, "rgba(220,235,255,", 0.22 * Math.sin(b * Math.PI));
      }
    } else
      for (let i = 0; i < 4; i++) {
        const b = (r / 3000 + i / 4) % 1;
        const y = s + Math.sin(b * 6 + i * 1.6) * l * 1.15;
        const lerp2 = lerp(a - f * 0.1, n - f * 0.25, b);
        h(y, lerp2, l * (0.16 + 0.04 * (i % 2)), Math.sin(b * Math.PI) * 0.9, true);
      }
  else if (style === "h-epou")
    if (d) {
      pen.globalCompositeOperation = "lighter";
      p(s, lerp2, l * 2.2, "rgba(255,120,20,", 0.3);
      c(
        9,
        [
          ["rgba(140,40,255,0.55)", "rgba(140,40,255,0)"],
          ["rgba(255,110,20,0.65)", "rgba(255,60,0,0)"],
          ["rgba(255,220,120,0.7)", "rgba(255,180,40,0)"],
        ],
        0.12,
        160,
        0.08,
      );
      const g = (r / 1600) % 1;
      pen.strokeStyle = `rgba(255,170,60,${0.6 * (1 - g)})`;
      pen.lineWidth = Math.max(1, l * 0.05 * (1 - g));
      pen.beginPath();
      pen.ellipse(s, a - f * 0.03, l * (0.6 + g * 2), l * (0.15 + g * 0.4), 0, 0, Math.PI * 2);
      pen.stroke();
    } else {
      pen.globalCompositeOperation = "lighter";
      for (let i = 0; i < 16; i++) {
        const b = (r / 1300 + i / 16) % 1;
        const x = s + Math.sin(i * 3.7 + b * 4) * l * 1.1;
        const lerp2 = lerp(a, n - f * 0.3, b);
        const A = l * 0.05 * (1 - b);
        pen.fillStyle = i % 3 ? "#ffb347" : "#c77dff";
        pen.beginPath();
        pen.arc(x, lerp2, Math.max(0.8, A), 0, Math.PI * 2);
        pen.fill();
      }
      pen.globalCompositeOperation = "source-over";
      for (let i = 0; i < 3; i++) {
        const b = (r / 2200 + i / 3) % 1;
        const y = b * Math.PI * 2 + i;
        const x = s + Math.cos(y) * l * (0.6 + b * 1.2);
        const y2 = lerp2 - b * f * 0.5;
        const S = l * 0.16;
        const P = Math.sin(r / 55 + i) * 0.6;
        pen.globalAlpha = auraOpacity * Math.sin(b * Math.PI);
        pen.fillStyle = "#120a1c";
        pen.beginPath();
        for (const side of [-1, 1]) {
          pen.moveTo(x, y2);
          pen.quadraticCurveTo(x + side * S * 0.5, y2 - S * (0.5 + P * 0.5), x + side * S, y2 - S * 0.1 * P);
          pen.lineTo(x + side * S * 0.6, y2 + S * 0.2);
          pen.lineTo(x, y2);
        }
        pen.fill();
      }
      pen.globalAlpha = auraOpacity * 1;
    }
  else if (style === "h-myst")
    if (d) {
      pen.globalCompositeOperation = "lighter";
      p(s, lerp2, l * 2, "rgba(150,70,255,", 0.3);
      for (const [y2, b, y, v] of [
        [a - f * 0.02, 1.5, 6000, 0.55],
        [n - f * 0.08, 0.8, -4500, 0.4],
      ]) {
        pen.save();
        pen.translate(s, y2);
        pen.scale(1, 0.28);
        pen.rotate(r / y);
        pen.strokeStyle = `rgba(190,130,255,${v})`;
        pen.lineWidth = Math.max(1, l * 0.03);
        pen.beginPath();
        pen.arc(0, 0, l * b, 0, Math.PI * 2);
        pen.stroke();
        pen.beginPath();
        pen.arc(0, 0, l * b * 0.82, 0, Math.PI * 2);
        pen.stroke();
        for (let i = 0; i < 6; i++) {
          const P = (i * Math.PI) / 3;
          pen.beginPath();
          pen.moveTo(Math.cos(P) * l * b * 0.82, Math.sin(P) * l * b * 0.82);
          pen.lineTo(Math.cos(P + (Math.PI * 2) / 3) * l * b * 0.82, Math.sin(P + (Math.PI * 2) / 3) * l * b * 0.82);
          pen.stroke();
        }
        pen.fillStyle = `rgba(220,180,255,${v + 0.2})`;
        pen.font = `${Math.round(l * 0.22 * b)}px serif`;
        pen.textAlign = "center";
        pen.textBaseline = "middle";
        const A = "ᚠᚢᚦᚨᚱᚲᚷᚹ";
        for (let i = 0; i < 8; i++) {
          const P = (i * Math.PI) / 4;
          pen.save();
          pen.translate(Math.cos(P) * l * b * 0.91, Math.sin(P) * l * b * 0.91);
          pen.rotate(P + Math.PI / 2);
          pen.fillText(A[i], 0, 0);
          pen.restore();
        }
        pen.restore();
      }
    } else {
      pen.globalCompositeOperation = "lighter";
      pen.font = `${Math.round(l * 0.2)}px serif`;
      pen.textAlign = "center";
      pen.textBaseline = "middle";
      const g = "✧ᛟᛉ✦ᛞᛗ";
      for (let i = 0; i < 6; i++) {
        const y = r / 1800 + (i * Math.PI) / 3;
        const v = Math.sin(y);
        const x = s + Math.cos(y) * l * 1.15;
        const y2 = lerp2 + Math.sin(y * 2 + i) * f * 0.12;
        if (!(v < -0.2)) {
          pen.globalAlpha = auraOpacity * (0.45 + 0.5 * v);
          pen.fillStyle = "#e2c2ff";
          pen.shadowColor = "#b46bff";
          pen.shadowBlur = l * 0.2;
          pen.fillText(g[i], x, y2);
        }
      }
    }
  else if (style === "h-spectre")
    if (d) {
      pen.globalCompositeOperation = "lighter";
      p(s, lerp2, l * 2, "rgba(60,255,200,", 0.22);
      c(
        11,
        [
          ["rgba(30,200,180,0.5)", "rgba(30,200,180,0)"],
          ["rgba(90,255,190,0.55)", "rgba(90,255,190,0)"],
          ["rgba(220,255,245,0.55)", "rgba(200,255,240,0)"],
        ],
        0.2,
        120,
        0.12,
      );
    } else {
      pen.globalCompositeOperation = "lighter";
      for (let i = 0; i < 7; i++) {
        const b = (r / 900 + i / 7) % 1;
        const y = s + (i / 6 - 0.5) * l * 2 + Math.sin(r / 200 + i) * l * 0.08;
        const lerp3 = lerp(a, lerp2, b);
        const A = l * 0.1 * (1 - b);
        const gradient = pen.createRadialGradient(y, lerp3, 0, y, lerp3, A * 2.2);
        gradient.addColorStop(0, `rgba(200,255,240,${0.8 * (1 - b)})`);
        gradient.addColorStop(1, "rgba(60,255,200,0)");
        pen.fillStyle = gradient;
        pen.beginPath();
        pen.moveTo(y, lerp3 - A * 3);
        pen.quadraticCurveTo(y + A * 1.4, lerp3, y, lerp3 + A);
        pen.quadraticCurveTo(y - A * 1.4, lerp3, y, lerp3 - A * 3);
        pen.fill();
      }
    }
  else if (style === "h-fantomat")
    if (d) {
      p(s, a - f * 0.1, l * 2.3, "rgba(120,110,150,", 0.4);
      p(s, lerp2, l * 1.6, "rgba(160,150,190,", 0.18);
      for (let i = 0; i < 4; i++) {
        const b = (r / 1800 + i / 4) % 1;
        const y = s + (i - 1.5) * l * 0.55;
        const v = Math.sin(b * Math.PI);
        const A = a - f * 0.02 - v * f * 0.3;
        const S = l * 0.14;
        if (!(v < 0.05)) {
          pen.save();
          pen.globalAlpha = auraOpacity * (v * 0.55);
          pen.strokeStyle = "rgba(210,205,230,0.9)";
          pen.lineWidth = Math.max(1, S * 0.25);
          pen.lineCap = "round";
          SWB.engine.line(pen, y, a, y, A);
          for (let P = -2; P <= 2; P++)
            SWB.engine.line(pen, y, A, y + P * S * 0.35, A - S * (0.7 - Math.abs(P) * 0.15));
          pen.restore();
        }
      }
    } else
      for (let i = 0; i < 3; i++) {
        const b = r / 1500 + (i * Math.PI * 2) / 3;
        const y = Math.sin(b);
        const v = s + Math.cos(b) * l * 1.3;
        const A = lerp2 - f * 0.05 + Math.sin(b * 2) * f * 0.08;
        if (y < -0.3) continue;
        pen.save();
        pen.globalAlpha = auraOpacity * (0.25 + 0.45 * y);
        const S = l * 0.2;
        const P = -Math.sin(b) > 0 ? 1 : -1;
        const gradient = pen.createLinearGradient(v, A, v - P * S * 5, A);
        gradient.addColorStop(0, "rgba(230,228,245,0.9)");
        gradient.addColorStop(1, "rgba(230,228,245,0)");
        pen.fillStyle = gradient;
        pen.beginPath();
        pen.arc(v, A, S, 0, Math.PI * 2);
        pen.moveTo(v, A - S);
        pen.quadraticCurveTo(
          v - P * S * 3,
          A - S * 0.6 + Math.sin(r / 200 + i) * S * 0.5,
          v - P * S * 5,
          A + Math.sin(r / 180 + i) * S,
        );
        pen.quadraticCurveTo(v - P * S * 3, A + S * 1.1, v, A + S);
        pen.fill();
        pen.fillStyle = "rgba(20,18,30,0.8)";
        for (const side of [-1, 1]) {
          pen.beginPath();
          pen.ellipse(v + P * S * 0.2 + side * S * 0.3, A - S * 0.1, S * 0.12, S * 0.18, 0, 0, Math.PI * 2);
          pen.fill();
        }
        pen.beginPath();
        pen.ellipse(v + P * S * 0.2, A + S * 0.4, S * 0.12, S * 0.22, 0, 0, Math.PI * 2);
        pen.fill();
        pen.restore();
      }
  else if (style === "h-joker")
    if (d) {
      pen.globalCompositeOperation = "lighter";
      p(s, lerp2, l * 2.2, "rgba(220,20,60,", 0.32);
      for (let i = 0; i < 10; i++) {
        const b = r / 1200 + i * 0.63;
        const y = l * (0.9 + 0.5 * Math.sin(r / 700 + i));
        const v = s + Math.cos(b) * y;
        const A = lerp2 + Math.sin(b) * y * 0.9;
        p(v, A, l * 0.6, i % 2 ? "rgba(255,200,80," : "rgba(200,0,50,", 0.25);
      }
      c(
        8,
        [
          ["rgba(150,0,40,0.5)", "rgba(150,0,40,0)"],
          ["rgba(255,190,70,0.45)", "rgba(255,190,70,0)"],
        ],
        0.05,
        140,
        0.1,
      );
    } else {
      const g = ["♠", "♥", "♣", "♦"];
      for (let i = 0; i < 6; i++) {
        const y = r / 1100 + (i * Math.PI) / 3;
        const v = Math.sin(y);
        const x = s + Math.cos(y) * l * 1.35;
        const y2 = lerp2 + Math.cos(y * 1.5 + i) * f * 0.18;
        if (v < -0.25) continue;
        const P = Math.cos(r / 300 + i * 1.3);
        const width = l * 0.3;
        const height = l * 0.42;
        pen.save();
        pen.globalAlpha = auraOpacity * (0.55 + 0.45 * v);
        pen.translate(x, y2);
        pen.rotate(Math.sin(r / 500 + i) * 0.4);
        pen.scale(Math.max(0.08, Math.abs(P)), 1);
        pen.fillStyle = P > 0 ? "#fbfbf4" : "#c4102a";
        pen.strokeStyle = "#f2c14e";
        pen.lineWidth = Math.max(1, width * 0.06);
        pen.beginPath();
        if (pen.roundRect) {
          pen.roundRect(-width / 2, -height / 2, width, height, width * 0.12);
        } else {
          pen.rect(-width / 2, -height / 2, width, height);
        }
        pen.fill();
        pen.stroke();
        if (P > 0) {
          pen.fillStyle = i % 2 ? "#c4102a" : "#121216";
          pen.font = `700 ${Math.round(width * 0.7)}px serif`;
          pen.textAlign = "center";
          pen.textBaseline = "middle";
          pen.fillText(g[i % 4], 0, 0);
        } else {
          pen.strokeStyle = "#f2c14e";
          pen.strokeRect(-width * 0.32, -height * 0.36, width * 0.64, height * 0.72);
        }
        pen.restore();
      }
      pen.font = `900 ${Math.round(l * 0.26)}px "Anton", Impact, sans-serif`;
      pen.textAlign = "center";
      pen.textBaseline = "middle";
      for (let i = 0; i < 3; i++) {
        const y = (r / 1400 + i / 3) % 1;
        const x = s + (i - 1) * l * 0.9 + Math.sin(i * 5) * l * 0.2;
        const y2 = n - f * 0.05 + (1 - y) * f * 0.25;
        pen.save();
        pen.globalAlpha = auraOpacity * Math.sin(y * Math.PI);
        pen.translate(x, y2);
        pen.rotate((i - 1) * 0.25);
        pen.scale(0.7 + y * 0.5, 0.7 + y * 0.5);
        pen.lineWidth = Math.max(2, l * 0.05);
        pen.strokeStyle = "#121216";
        pen.strokeText("HA", 0, 0);
        pen.fillStyle = i % 2 ? "#ffd23f" : "#ff3d5a";
        pen.fillText("HA", 0, 0);
        pen.restore();
      }
      pen.globalCompositeOperation = "lighter";
      for (let i = 0; i < 12; i++) {
        const y = (r / 1000 + i / 12) % 1;
        const x = s + Math.sin(i * 2.9 + y * 5) * l * 1.2;
        const lerp2 = lerp(a, n, y);
        pen.fillStyle = i % 2 ? "#ffd23f" : "#ff3d5a";
        pen.globalAlpha = auraOpacity * (1 - y);
        pen.fillRect(x, lerp2, l * 0.04, l * 0.04);
      }
    }
  else if (style === "h-mystere") {
    const g = Math.floor(r / 90) % 17 === 0 || Math.floor(r / 130) % 23 === 0;
    const b = g ? Math.sin(r * 7.3) * l * 0.12 : 0;
    if (d) {
      {
        const gradient = pen.createRadialGradient(s, lerp2, l * 0.3, s, lerp2, l * 1.9);
        gradient.addColorStop(0, "rgba(0,0,0,0.75)");
        gradient.addColorStop(0.6, "rgba(10,0,20,0.45)");
        gradient.addColorStop(1, "rgba(10,0,20,0)");
        pen.fillStyle = gradient;
        pen.fillRect(s - l * 2, n - f * 0.5, l * 4, f * 1.8);
      }
      pen.globalCompositeOperation = "lighter";
      for (const [color, v] of [
        ["rgba(255,0,60,0.55)", -1],
        ["rgba(0,240,255,0.55)", 1],
        ["rgba(255,255,255,0.25)", 0],
      ]) {
        pen.strokeStyle = color;
        pen.lineWidth = Math.max(1.5, l * 0.04);
        pen.beginPath();
        pen.ellipse(
          s + v * l * 0.06 + b * v,
          lerp2,
          l * 1.15 + Math.sin(r / 400) * l * 0.04,
          f * 0.62,
          0,
          0,
          Math.PI * 2,
        );
        pen.stroke();
      }
      for (let i = 0; i < 14; i++) {
        const v = Math.floor(r / 110) + i * 31;
        const A = ((v * 9301 + 49297) % 233280) / 233280;
        const S = ((v * 4931 + 1231) % 23328) / 23328;
        const x = s + (A - 0.5) * l * 2.8;
        const y = n - f * 0.2 + S * f * 1.2;
        pen.fillStyle = i % 3 ? "rgba(255,255,255,0.35)" : i % 2 ? "rgba(255,0,60,0.5)" : "rgba(0,240,255,0.5)";
        pen.fillRect(x, y, l * (0.05 + A * 0.2), l * 0.03);
      }
    } else {
      pen.font = `900 ${Math.round(l * 0.32)}px "Anton", Impact, sans-serif`;
      pen.textAlign = "center";
      pen.textBaseline = "middle";
      for (let i = 0; i < 5; i++) {
        const v = r / 1700 + (i * Math.PI * 2) / 5;
        const A = Math.sin(v);
        const x2 = s + Math.cos(v) * l * 1.25;
        const y = lerp2 + Math.sin(v * 1.7 + i) * f * 0.25;
        if (A < -0.3) continue;
        const x = (Math.floor(r / 70) + i) % 11 === 0;
        pen.save();
        pen.globalAlpha = auraOpacity * (0.5 + 0.5 * A);
        pen.globalCompositeOperation = "lighter";
        pen.fillStyle = "rgba(255,0,60,0.8)";
        pen.fillText("?", x2 - l * 0.04 - (x ? l * 0.1 : 0), y);
        pen.fillStyle = "rgba(0,240,255,0.8)";
        pen.fillText("?", x2 + l * 0.04 + (x ? l * 0.1 : 0), y);
        pen.globalCompositeOperation = "source-over";
        pen.fillStyle = "#ffffff";
        pen.fillText("?", x2, y);
        pen.restore();
      }
      if (g) {
        pen.globalCompositeOperation = "lighter";
        for (let i = 0; i < 4; i++) {
          const y = n + (((Math.floor(r / 50) * (i + 3)) % 100) / 100) * f;
          pen.fillStyle = i % 2 ? "rgba(255,0,60,0.35)" : "rgba(0,240,255,0.35)";
          pen.fillRect(s - l * 1.4 + b, y, l * 2.8, f * 0.02);
        }
      }
      pen.globalCompositeOperation = "source-over";
      pen.fillStyle = "rgba(0,0,0,0.12)";
      for (let y = n - f * 0.1; y < a; y += Math.max(2, f * 0.025))
        pen.fillRect(s - l * 1.3, y, l * 2.6, Math.max(1, f * 0.006));
    }
  } else if (style === "h-fauche") {
    const ratio = clamp(soulGlow, 0, 1);
    const b = game.soulPulse ? Math.max(0, 1 - (game.vt - game.soulPulse) / 700) : 0;
    const y = 1 + 0.55 * ratio;
    const v = l * y;
    const A = 1 - 0.75 * ratio;
    if (d) {
      {
        const gradient = pen.createRadialGradient(s, lerp2, l * 0.2, s, lerp2, v * 2.1);
        gradient.addColorStop(0, `rgba(0,0,0,${0.6 * A})`);
        gradient.addColorStop(0.6, `rgba(5,30,15,${0.4 * A})`);
        gradient.addColorStop(1, "rgba(0,0,0,0)");
        pen.fillStyle = gradient;
        pen.fillRect(s - v * 2.2, n - f * 0.6, v * 4.4, f * 1.9);
      }
      for (let i = 0; i < 12; i++) {
        const P = r / 700 + i * 0.52;
        const x = v * (1.6 - ((r / 2600 + i / 12) % 1) * 1.2);
        const k = s + Math.cos(P) * x;
        const L = lerp2 + Math.sin(P) * x * 0.75;
        const gradient = pen.createRadialGradient(k, L, 0, k, L, v * 0.45);
        gradient.addColorStop(0, `rgba(10,12,14,${0.5 * A})`);
        gradient.addColorStop(1, "rgba(10,12,14,0)");
        pen.fillStyle = gradient;
        pen.fillRect(k - v * 0.45, L - v * 0.45, v * 0.9, v * 0.9);
      }
      if (ratio > 0) {
        const S = 0.08 + 0.42 * ratio;
        const P = (E, D, O, $, G, F) => {
          pen.beginPath();
          const V = 12;
          const U = v * G;
          const K = a + f * 0.02;
          const X = n - f * S * (1 - E * 0.18);
          const list = [{ x: s - U, y: K }];
          for (let i = 0; i <= V; i++) {
            const re = i / V;
            const fe = s - U + re * U * 2;
            const Te = r / F + i * 1.9 + E * 2;
            const Ee = Math.pow(Math.sin(re * Math.PI), 0.8);
            const je = i % 2 ? 1 : 0.62;
            const lerp2 = lerp(K, X, Ee * je * (0.6 + 0.4 * Math.abs(Math.sin(Te))) * (0.55 + 0.45 * ratio));
            list.push({ x: fe + Math.sin(Te * 1.4) * l * 0.12, y: lerp2 });
          }
          list.push({ x: s + U, y: K });
          pen.moveTo(list[0].x, list[0].y);
          for (let i = 1; i < list.length - 1; i++) {
            const point = { x: (list[i].x + list[i + 1].x) / 2, y: (list[i].y + list[i + 1].y) / 2 };
            pen.quadraticCurveTo(list[i].x, list[i].y, point.x, point.y);
          }
          pen.lineTo(list[list.length - 1].x, list[list.length - 1].y);
          pen.closePath();
          const gradient = pen.createLinearGradient(0, K, 0, X);
          gradient.addColorStop(0, D + $ + ")");
          gradient.addColorStop(0.55, D + $ * 0.8 + ")");
          gradient.addColorStop(1, O + "0)");
          pen.fillStyle = gradient;
          pen.fill();
          return $;
        };
        pen.globalCompositeOperation = "source-over";
        P(0, "rgba(4,10,6,", "rgba(4,10,6,", 0.55 * ratio, 1.35, 150);
        pen.globalCompositeOperation = "lighter";
        P(1, "rgba(30,200,100,", "rgba(30,200,100,", 0.5 * ratio + 0.25 * b, 1.12, 120);
        P(2, "rgba(110,255,170,", "rgba(110,255,170,", 0.45 * ratio + 0.3 * b, 0.88, 95);
        P(3, "rgba(230,255,240,", "rgba(230,255,240,", 0.2 * ratio * ratio + 0.25 * b, 0.5, 80);
        pen.strokeStyle = `rgba(160,255,200,${0.25 + 0.5 * ratio})`;
        pen.lineWidth = Math.max(1, l * 0.03);
        pen.beginPath();
        const x = 12;
        const k = v * 1.12;
        const L = a;
        const R = n - f * S;
        const list = [];
        for (let i = 0; i <= x; i++) {
          const D = i / x;
          const O = s - k + D * k * 2 + Math.sin((r / 120) * 1.4 + i * 2.7) * l * 0.1;
          const $ = r / 120 + i * 1.9 + 2;
          const G = i % 2 ? 1 : 0.62;
          const lerp2 = lerp(
            L,
            R,
            Math.pow(Math.sin(D * Math.PI), 0.8) * G * (0.6 + 0.4 * Math.abs(Math.sin($))) * (0.55 + 0.45 * ratio),
          );
          list.push({ x: O, y: lerp2 });
        }
        pen.moveTo(list[0].x, list[0].y);
        for (let i = 1; i < list.length - 1; i++)
          pen.quadraticCurveTo(list[i].x, list[i].y, (list[i].x + list[i + 1].x) / 2, (list[i].y + list[i + 1].y) / 2);
        pen.lineTo(list[list.length - 1].x, list[list.length - 1].y);
        pen.globalAlpha = auraOpacity * 0.8;
        pen.stroke();
        pen.globalAlpha = auraOpacity * 1;
      }
      pen.globalCompositeOperation = "lighter";
      p(s, a - f * 0.05, v * 1.4, "rgba(60,255,140,", 0.25 + 0.2 * ratio + 0.3 * b);
      if (ratio >= 0.6 && Math.floor(r / 120) % 5 === 0) {
        pen.strokeStyle = "rgba(180,255,210,0.85)";
        pen.lineWidth = Math.max(1, l * 0.04);
        for (let i = 0; i < 2; i++) {
          let x = s + (i ? 1 : -1) * v * (0.6 + 0.3 * Math.sin(r));
          let y = n - f * 0.1;
          pen.beginPath();
          pen.moveTo(x, y);
          for (let j = 0; j < 6; j++) {
            x += Math.sin(r * 3 + j * 7 + i) * l * 0.25;
            y += f * 0.14;
            pen.lineTo(x, y);
          }
          pen.stroke();
        }
      }
    } else {
      pen.globalCompositeOperation = "lighter";
      const S = 5 + Math.round(9 * ratio);
      for (let i = 0; i < S; i++) {
        const x = (r / 2600 + i / S) % 1;
        const k = x * Math.PI * 5 + i;
        const L = v * 1.5 * (1 - x * 0.85);
        const x2 = s + Math.cos(k) * L;
        const I = lerp2 + Math.sin(k) * L * 0.7 - x * f * 0.2;
        const E = l * 0.13 * (1 - x * 0.5) * (1 + 0.3 * ratio);
        pen.save();
        pen.globalAlpha = auraOpacity * Math.sin(x * Math.PI);
        const gradient = pen.createRadialGradient(x2, I, 0, x2, I, E * 2);
        gradient.addColorStop(0, "rgba(200,255,220,0.95)");
        gradient.addColorStop(0.5, "rgba(70,255,150,0.6)");
        gradient.addColorStop(1, "rgba(20,160,80,0)");
        pen.fillStyle = gradient;
        const O = Math.cos(k) > 0 ? 1 : -1;
        pen.beginPath();
        pen.arc(x2, I, E, 0, Math.PI * 2);
        pen.moveTo(x2, I - E);
        pen.quadraticCurveTo(x2 - O * E * 2.5, I - E, x2 - O * E * 3.5, I + Math.sin(r / 120 + i) * E);
        pen.quadraticCurveTo(x2 - O * E * 2, I + E, x2, I + E);
        pen.fill();
        pen.globalCompositeOperation = "source-over";
        pen.fillStyle = "rgba(0,40,20,0.75)";
        for (const side of [-1, 1]) {
          pen.beginPath();
          pen.arc(x2 + side * E * 0.35, I - E * 0.15, E * 0.15, 0, Math.PI * 2);
          pen.fill();
        }
        pen.beginPath();
        pen.ellipse(x2, I + E * 0.35, E * 0.13, E * 0.2, 0, 0, Math.PI * 2);
        pen.fill();
        pen.restore();
        pen.globalCompositeOperation = "lighter";
      }
      {
        const P = (r % 2200) / 2200;
        if (P < 0.22) {
          const x = P / 0.22;
          const from = -2.4;
          const to = from + x * 2.6;
          pen.save();
          pen.shadowColor = "#5cff9d";
          pen.shadowBlur = l * 0.4;
          pen.strokeStyle = `rgba(190,255,215,${0.9 * (1 - x * 0.5)})`;
          pen.lineWidth = Math.max(2, l * 0.1 * (1 - x * 0.6) * (1 + 0.5 * ratio));
          pen.lineCap = "round";
          pen.beginPath();
          pen.arc(s + l * 0.2, lerp2 - f * 0.1, v * 1.3, from, to);
          pen.stroke();
          pen.strokeStyle = `rgba(60,255,150,${0.5 * (1 - x)})`;
          pen.lineWidth = Math.max(1, l * 0.25 * (1 - x));
          pen.beginPath();
          pen.arc(s + l * 0.2, lerp2 - f * 0.1, v * 1.3, Math.max(from, to - 0.8), to);
          pen.stroke();
          pen.restore();
        }
      }
      for (let i = 0; i < 10 + Math.round(10 * ratio); i++) {
        const x = (r / 1200 + i / 10) % 1;
        const x2 = s + Math.sin(i * 4.1 + x * 3) * v * 1.1;
        const lerp2 = lerp(a, n - f * 0.3 * ratio, x);
        pen.globalAlpha = auraOpacity * (1 - x);
        pen.fillStyle = "#7dffb0";
        pen.beginPath();
        pen.arc(x2, lerp2, Math.max(0.8, l * 0.025 * (1 + ratio)), 0, Math.PI * 2);
        pen.fill();
      }
      pen.globalAlpha = auraOpacity * 1;
      if (b > 0) {
        pen.strokeStyle = `rgba(200,255,225,${0.8 * b})`;
        pen.lineWidth = Math.max(1.5, l * 0.08 * b);
        pen.beginPath();
        pen.ellipse(s, lerp2, v * (1.6 - b * 0.6), f * (0.7 - b * 0.2), 0, 0, Math.PI * 2);
        pen.stroke();
      }
    }
  }
  pen.restore();
};

SWB.render.drawSeason3Fireworks = function (pen, t, s, n, a, l, r) {
  pen.save();
  pen.globalCompositeOperation = "lighter";
  for (let i = 0; i < l; i++) {
    const f = 1500 + i * 310;
    const u = Math.floor((a + i * 530) / f);
    const p = ((a + i * 530) % f) / f;
    const random = SWB.combat.mulberry32(u * 31 + i * 7);
    const x2 = t + (random() - 0.5) * n * 2.2;
    const g = s - n * (0.1 + random() * 0.7);
    const b = Math.floor(random() * 6);
    const color = ["#ffd23f", "#ff5fa2", "#5fe3c8", "#7fb4ff", "#ffffff", "#c06bff"][b];
    const v = n * (0.45 + random() * 0.35) * r;
    if (p < 0.18) {
      const S = p / 0.18;
      pen.strokeStyle = color;
      pen.globalAlpha = auraOpacity * 0.8;
      pen.lineWidth = Math.max(1, n * 0.03);
      pen.beginPath();
      pen.moveTo(x2, g + n * 1.4 * (1 - S) + n * 0.2);
      pen.lineTo(x2, g + n * 1.4 * (1 - S));
      pen.stroke();
      continue;
    }
    const A = (p - 0.18) / 0.82;
    for (let i = 0; i < 16; i++) {
      const P = (i / 16) * Math.PI * 2;
      const x = v * Math.sqrt(A);
      pen.globalAlpha = auraOpacity * ((1 - A) * 0.95);
      pen.fillStyle = color;
      pen.beginPath();
      pen.arc(
        x2 + Math.cos(P) * x,
        g + Math.sin(P) * x + A * A * n * 0.3,
        Math.max(1, n * 0.03 * (1 - A * 0.5)),
        0,
        Math.PI * 2,
      );
      pen.fill();
    }
  }
  pen.restore();
};

SWB.render.drawSeason3Eggs = function (pen, t, s, n, a, l, r, d) {
  const f = n - s;
  const u = ["#ffb3cf", "#9fe8d0", "#c9b6ff", "#fff1a8", "#7fd6ff"];
  for (let i = 0; i < d; i++) {
    const c = l / 1100 + (i / d) * Math.PI * 2;
    const h = Math.sin(c);
    if (h < 0 !== r) continue;
    const x = t + Math.cos(c) * a * 0.95;
    const y2 = s + f * (0.35 + 0.25 * Math.sin(c * 0.5 + i)) + h * a * 0.12;
    const y = a * 0.13 * (1 + h * 0.15);
    pen.save();
    pen.translate(x, y2);
    pen.rotate(Math.sin(l / 400 + i) * 0.3);
    pen.fillStyle = u[i % u.length];
    pen.strokeStyle = "rgba(20,10,30,.6)";
    pen.lineWidth = Math.max(1, y * 0.12);
    pen.beginPath();
    pen.ellipse(0, 0, y * 0.75, y, 0, 0, Math.PI * 2);
    pen.fill();
    pen.stroke();
    pen.strokeStyle = "#ffffff";
    pen.lineWidth = Math.max(1, y * 0.14);
    pen.beginPath();
    pen.moveTo(-y * 0.7, -y * 0.1);
    pen.lineTo(-y * 0.35, y * 0.12);
    pen.lineTo(0, -y * 0.1);
    pen.lineTo(y * 0.35, y * 0.12);
    pen.lineTo(y * 0.7, -y * 0.1);
    pen.stroke();
    pen.restore();
  }
};

SWB.render.drawAuraFx = function (pen, aura, x, n, a, l, r, d) {
  if (!SWB.render.auraIntensity() || save.settings.dfx === "off" || plainAuras()) return;
  const f = auraOpacity;
  pen.save();
  try {
    pen.globalAlpha *= SWB.render.auraIntensity() / 100;
    auraOpacity = pen.globalAlpha;
    SWB.render.drawAuraFxBase(pen, aura, x, n, a, l, reducedMotion ? 0 : r, d);
  } finally {
    pen.restore();
    auraOpacity = f;
  }
};

SWB.render.drawAuraFxBase = function (pen, aura, lerp22, n, a, l, r, d) {
  if (d && aura.id) {
    pen.save();
    try {
      const c = a - n;
      pen.lineCap = "round";
      pen.lineJoin = "round";
      pen.lineWidth = Math.max(0.8, l * 0.035);
      if (aura.id === "a-s1-cosmos")
        for (const side of [-1, 1]) {
          pen.strokeStyle = side > 0 ? "#62eaff" : "#fa5ade";
          pen.beginPath();
          pen.ellipse(lerp22, n + c * 0.52, l * 1.1, l * 0.38, side * 0.5, 0, Math.PI * 2);
          pen.stroke();
        }
      else if (aura.id === "a-s1-vide") {
        pen.strokeStyle = "#e795ff";
        for (let i = 0; i < 2; i++) {
          const g = r / 650 + i * Math.PI;
          pen.beginPath();
          pen.ellipse(lerp22, n + c * 0.45, l * 1.17, c * 0.48, -0.25, g, g + 1.85);
          pen.stroke();
        }
      } else if (aura.id === "a-s1-divine") {
        const y = n + l * (0.09 + 0.04 * Math.sin(r / 290));
        pen.strokeStyle = "#fff5b4";
        pen.beginPath();
        pen.ellipse(lerp22, y, 0.5 * l, 0.115 * l, 0, 0, 2 * Math.PI);
        pen.stroke();
        for (let g = -1; g <= 1; g++)
          SWB.render.star(pen, lerp22 + g * 0.32 * l, y - 0.14 * l, (g ? 0.065 : 0.105) * l, "#fffada", 0);
      } else if (aura.id === "a-pass-stars" || aura.id === "a-s2-givre") {
        const h = aura.id === "a-s2-givre";
        for (let i = 0; i < 9; i++) {
          const b = (r / (h ? 1650 : 2250) + i * 0.381) % 1;
          const x =
            lerp22 + l * ((i % 2 ? 1 : -1) * (0.73 + 0.28 * Math.sin(i * 3.7 + b * 4)) + (h ? 0.45 * (0.5 - b) : 0));
          const y = n + c * b;
          pen.save();
          pen.globalAlpha *= Math.sin(b * Math.PI);
          if (h) {
            pen.translate(x, y);
            pen.rotate(b * 4 + i);
            pen.strokeStyle = "#d2faff";
            pen.lineWidth = Math.max(0.8, l * 0.022);
            for (let i = 0; i < 3; i++) {
              SWB.engine.line(pen, -l * 0.086, 0, l * 0.086, 0);
              pen.rotate(Math.PI / 3);
            }
          } else SWB.render.star(pen, x, y, l * (0.05 + 0.045 * b), "#fff4c4", r / 600 + i);
          pen.restore();
        }
      } else {
        if (aura.id === "a-roi-rue") {
          pen.translate(lerp22, n + l * (0.13 + 0.045 * Math.sin(r / 320)));
          pen.scale(l, l);
          pen.fillStyle = "#ffcb53";
          pen.strokeStyle = "#9b4d21";
          pen.lineWidth = 0.024;
          pen.beginPath();
          pen.moveTo(-0.29, 0.08);
          pen.lineTo(-0.38, -0.2);
          pen.lineTo(-0.15, -0.08);
          pen.lineTo(0, -0.32);
          pen.lineTo(0.15, -0.08);
          pen.lineTo(0.38, -0.2);
          pen.lineTo(0.29, 0.08);
          pen.closePath();
          pen.fill();
          pen.stroke();
        }
      }
    } finally {
      pen.restore();
    }
  }
  if (aura.style === "boreal") {
    if (!d) return;
    pen.save();
    SWB.render.drawAura(pen, "#5656ee", lerp22, n, a, l, r);
    for (const side of [-1, 1]) {
      const h = lerp22 + side * l * 0.73;
      const g = a - n;
      const gradient = pen.createLinearGradient(h, n, h, a);
      gradient.addColorStop(0, "#52ffe700");
      gradient.addColorStop(0.38, "#52ffe7");
      gradient.addColorStop(0.76, "#b793ff");
      gradient.addColorStop(1, "#5158ff00");
      pen.strokeStyle = gradient;
      for (let i = 0; i < 4; i++) {
        pen.lineWidth = l * (0.055 - i * 0.011);
        const v = l * (0.17 * Math.sin(r / 680 + i * 0.36) + i * 0.09) * side;
        pen.beginPath();
        pen.moveTo(lerp22 + side * 0.25 * l, n);
        pen.bezierCurveTo(h + v + side * l * 0.78, n + g * 0.21, h - v, a - g * 0.24, h + v, a);
        pen.stroke();
      }
    }
    pen.restore();
    return;
  }
  if (aura.style === "pyhemo") {
    try {
      SWB.emotes.drawHemoVapor(pen, lerp22, n, a, l, r, d);
    } catch (err) {
      SWB.engine.reportIncident("render.drawAuraFxBase.1", err);
    }
    return;
  }
  if (aura.style === "rageastral") {
    try {
      SWB.emotes.drawRageAstral(pen, lerp22, n, a, l, r, d);
    } catch (err) {
      SWB.engine.reportIncident("render.drawAuraFxBase.2", err);
    }
    return;
  }
  if (aura.style === "pyobs") {
    if (d)
      try {
        SWB.emotes.drawPanytaAura(pen, lerp22, n, a, l, r);
      } catch (err) {
        SWB.engine.reportIncident("render.drawAuraFxBase.3", err);
      }
    return;
  }
  if (aura.style === "s3fw") {
    if (d) {
      SWB.render.drawAura(pen, "#ffd23f", lerp22, n, a, l * 0.85, r);
      SWB.render.drawSeason3Fireworks(pen, lerp22, n, l, r, 3, 1);
    }
    return;
  }
  if (aura.style === "s3eggs") {
    if (d) {
      SWB.render.drawAura(pen, "#ffb3cf", lerp22, n, a, l * 0.85, r);
    }
    SWB.render.drawSeason3Eggs(pen, lerp22, n, a, l, r, d, 6);
    return;
  }
  if (aura.style === "s3exo") {
    if (d) {
      const c = a - n;
      SWB.render.drawRays(pen, lerp22, n + c * 0.18, l * 2.6, r, "#fff1a8");
      SWB.render.drawAura(pen, "#ffd23f", lerp22, n, a, l * 1.1, r);
      SWB.render.drawAura(pen, "#ff9ccf", lerp22, n + c * 0.1, a, l * 0.7, r + 400);
      SWB.render.drawSeason3Fireworks(pen, lerp22, n, l, r, 5, 1.2);
    }
    SWB.render.drawSeason3Eggs(pen, lerp22, n, a, l * 1.1, r, d, 8);
    return;
  }
  if (aura.style && aura.style.startsWith("h-")) {
    try {
      SWB.render.drawHalloweenAura(pen, aura.style, lerp22, n, a, l, r, d);
    } catch (err) {
      SWB.engine.reportIncident("render.drawAuraFxBase.4", err);
    }
    return;
  }
  if (aura.style === "noel") {
    try {
      SWB.render.drawChristmasAura(pen, lerp22, n, a, l, r, d);
    } catch (err) {
      SWB.engine.reportIncident("render.drawAuraFxBase.5", err);
    }
    return;
  }
  if (aura.style === "obs") {
    try {
      const c = l / 1.55;
      const ground = a;
      const g = ground - c * 3.35;
      pen.save();
      SWB.ui.drawShardCore(pen, lerp22, g, c, ground, r, 1, d ? 0.95 : 0.7, d ? "back" : "front", 1.18, !d);
      pen.restore();
    } catch (err) {
      SWB.engine.reportIncident("render.drawAuraFxBase.6", err);
    }
    return;
  }
  if (aura.style === "reflex") {
    if (d) {
      SWB.render.drawReflexAura(pen, lerp22, n, a, l, r);
    }
    return;
  }
  if (aura.style && aura.style.startsWith("prem-")) {
    SWB.render.drawPremiumAura(pen, aura.style.slice(5), lerp22, n, a, l, r, d);
    return;
  }
  if (aura.emit) {
    try {
      SWB.render.drawEmit(pen, aura.emit, aura.col, lerp22, n, a, l, r, d, aura.tint);
    } catch (err) {
      SWB.engine.reportIncident("render.drawAuraFxBase.7", err);
    }
    return;
  }
  const lerp2 = lerp(n, a, 0.42);
  const u = a - n;
  const style = aura.style;
  if (d) {
    if (style === "flame") SWB.render.drawAura(pen, aura.col, lerp22, n, a, l, r);
    else if (style === "void") {
      if (aura.id === "a-noire") {
        SWB.render.auraNoire(pen, lerp22, n, a, l / 1.55, r);
      }
      SWB.render.drawVoid(pen, lerp22, n, a, l, r);
    } else if (style === "fire") SWB.render.drawFire(pen, lerp22, n, a, l, r, aura.tint);
    else if (style === "divine") {
      SWB.render.drawRays(pen, lerp22, n + u * 0.18, l * 2.6, r, aura.tint || "#fff2b0");
      SWB.render.drawAura(pen, aura.tint || "#fff2b0", lerp22, n, a, l, r);
    } else if (style === "stars") SWB.render.drawAura(pen, "#ffe680", lerp22, n, a, l * 0.9, r);
    else if (style === "bolts") SWB.render.drawAura(pen, aura.tint || "#4fc3ff", lerp22, n, a, l, r);
    else if (style === "ice") SWB.render.drawAura(pen, "#bfeaff", lerp22, n, a, l, r);
    else if (style === "petals") SWB.render.drawAura(pen, "#ffb3cf", lerp22, n, a, l * 0.9, r);
    else if (style === "cosmos") SWB.render.drawAura(pen, aura.tint || "#7b4ae0", lerp22, n, a, l * 1.05, r);
    else if (style === "exo") {
      SWB.render.drawAura(pen, "#1f7fe8", lerp22, n, a, l * 1.15, r);
      SWB.render.drawAura(pen, "#5fe3c8", lerp22, n + u * 0.08, a, l * 0.85, r + 400);
      SWB.render.drawAura(pen, "#b8ffcf", lerp22, n + u * 0.22, a, l * 0.5, r + 800);
      pen.save();
      pen.globalCompositeOperation = "lighter";
      pen.lineCap = "round";
      pen.lineJoin = "round";
      for (let i = 0; i < 3; i++) {
        const h = Math.floor(r / 90) + i * 17;
        if (h % 5 > 2) continue;
        const random = SWB.combat.mulberry32(h);
        const x = lerp22 + (random() - 0.5) * l * 1.6;
        const y = n + random() * u * 0.3;
        pen.strokeStyle = i % 2 ? "rgba(157,255,184,0.9)" : "rgba(110,210,255,0.95)";
        pen.lineWidth = Math.max(1, l * 0.035);
        pen.shadowColor = "#5fe3c8";
        pen.shadowBlur = l * 0.2;
        pen.beginPath();
        pen.moveTo(x, y);
        let x2 = x;
        let y2 = y;
        for (let i = 0; i < 6; i++) {
          x2 += (random() - 0.5) * l * 0.5;
          y2 += u * 0.12;
          pen.lineTo(x2, y2);
        }
        pen.stroke();
      }
      for (let i = 0; i < 12; i++) {
        const h = (r / 1300 + i / 12) % 1;
        const g = lerp22 + Math.sin(i * 2.1 + r / 600) * l * 0.9 * (1 - h * 0.4);
        const b = a - h * u * 1.05;
        pen.fillStyle = i % 2 ? `rgba(157,255,184,${1 - h})` : `rgba(95,200,255,${1 - h})`;
        pen.beginPath();
        for (let i = 0; i < 6; i++) {
          const v = (i / 6) * Math.PI * 2;
          const A = l * 0.05 * (1 - h * 0.5);
          if (i) {
            pen.lineTo(g + Math.cos(v) * A, b + Math.sin(v) * A);
          } else {
            pen.moveTo(g + Math.cos(v) * A, b + Math.sin(v) * A);
          }
        }
        pen.closePath();
        pen.fill();
      }
      pen.restore();
    } else if (style === "shadow") {
      pen.save();
      for (let i = 0; i < 10; i++) {
        const h = (r / 1500 + i / 10) % 1;
        const y = a - h * u * 1.1;
        const x = lerp22 + Math.sin(i * 5.1 + r / 500) * l * 0.75 * (1 - h * 0.3);
        pen.globalAlpha = auraOpacity * (0.42 * (1 - h));
        pen.fillStyle = i % 3 ? "#1c0a2b" : "#3a1458";
        pen.beginPath();
        pen.arc(x, y, l * (0.3 + h * 0.45), 0, Math.PI * 2);
        pen.fill();
      }
      pen.restore();
      SWB.render.drawAura(pen, aura.tint || "#5b2a86", lerp22, n, a, l * 0.85, r);
    }
  }
  if (style === "stars")
    for (let i = 0; i < 8; i++) {
      const h = r / 650 + (i * Math.PI * 2) / 8;
      const g = Math.sin(h);
      if (g < 0 !== d) continue;
      const b = lerp22 + Math.cos(h) * l * 1.15;
      const y = lerp2 + g * l * 0.32 + Math.sin(r / 300 + i) * l * 0.08;
      pen.save();
      pen.shadowColor = "#ffe680";
      pen.shadowBlur = l * 0.25;
      SWB.render.star(
        pen,
        b,
        y,
        l * 0.13 * (0.8 + 0.3 * Math.sin(r / 140 + i)),
        i % 3 ? "#fff6c2" : "#ffd43b",
        r / 400 + i,
      );
      pen.restore();
    }
  else if (style === "ice")
    for (let i = 0; i < 6; i++) {
      const h = r / 900 + (i * Math.PI) / 3;
      const g = Math.sin(h);
      if (g < 0 === d) {
        SWB.render.shard(
          pen,
          lerp22 + Math.cos(h) * l * 1.1,
          lerp2 + g * l * 0.3 + Math.sin(r / 300 + i) * l * 0.12,
          l * 0.17,
          r / 700 + i,
        );
      }
    }
  else if (style === "petals")
    for (let i = 0; i < 14; i++) {
      if ((i % 2 === 0) !== d) continue;
      const h = (r / 2800 + i / 14) % 1;
      SWB.render.petal(
        pen,
        lerp22 + Math.sin(i * 3.7) * l * 1.2 + Math.sin(r / 420 + i) * l * 0.25,
        n + h * u * 1.05,
        l * 0.1,
        r / 300 + i,
      );
    }
  else if (style === "bolts" && d) {
    const c = Math.floor(r / 90);
    pen.save();
    pen.globalCompositeOperation = "lighter";
    for (let i = 0; i < 3; i++) {
      const random = SWB.combat.mulberry32(c * 31 + i * 7 + 1);
      if (random() < 0.35) continue;
      const b = random() * Math.PI * 2;
      let y = lerp22 + Math.cos(b) * l * 0.9;
      let v = lerp2 + Math.sin(b) * u * 0.4;
      const list = [[y, v]];
      for (let i = 0; i < 5; i++) {
        y += (random() - 0.5) * l * 0.5;
        v += (random() - 0.65) * l * 0.45;
        list.push([y, v]);
      }
      for (const [lineWidth, color, x] of [
        [l * 0.09, aura.tint || "#4fc3ff", 0.5],
        [Math.max(1.2, l * 0.03), "#ffffff", 0.95],
      ]) {
        pen.globalAlpha = auraOpacity * x;
        pen.strokeStyle = color;
        pen.lineWidth = lineWidth;
        pen.beginPath();
        list.forEach(([x, y], index) => (index ? pen.lineTo(x, y) : pen.moveTo(x, y)));
        pen.stroke();
      }
    }
    pen.restore();
  } else if (style === "cosmos" || style === "divine") {
    pen.save();
    for (let i = 0; i < 16; i++) {
      if ((i % 2 === 0) !== d) continue;
      const random = SWB.combat.mulberry32(i * 97 + 3);
      const g = random() * Math.PI * 2;
      const b = 0.4 + random() * 0.75;
      const y = lerp22 + Math.cos(g + r / 4000) * l * b * 1.2;
      const v = lerp2 + Math.sin(g + r / 4000) * u * 0.45 * b;
      pen.globalAlpha = auraOpacity * (0.4 + 0.6 * Math.abs(Math.sin(r / (180 + i * 13) + i)));
      SWB.render.star(
        pen,
        y,
        v,
        l * (style === "divine" ? 0.07 : 0.055),
        style === "divine" ? "#fff6c2" : i % 3 ? "#ffffff" : "#d7b8ff",
        i,
      );
    }
    pen.restore();
    if (style === "cosmos") {
      pen.save();
      pen.strokeStyle = "rgba(180,107,255,0.55)";
      pen.lineWidth = Math.max(1.5, l * 0.05);
      pen.beginPath();
      pen.ellipse(lerp22, lerp2 + u * 0.12, l * 1.25, l * 0.3, -0.12, d ? Math.PI : 0, d ? Math.PI * 2 : Math.PI);
      pen.stroke();
      pen.restore();
    }
  }
};

SWB.render.drawWings = function (pen, t, point, n, a, point2) {
  pen.save();
  const lerp2 = lerp(point.x, point2.x, 0.24);
  const lerp3 = lerp(point.y, point2.y, 0.24);
  pen.translate(lerp2, lerp3);
  pen.rotate(Math.atan2(point.x - point2.x, point2.y - point.y) * 0.86);
  pen.translate(-point.x, -point.y - 0.35 * n);
  const f = Math.sin(a / 260) * 0.14;
  for (const side of [-1, 1]) {
    pen.save();
    pen.translate(point.x + side * 0.3 * n, point.y + 0.35 * n);
    pen.scale(side, 1);
    pen.rotate(-f);
    pen.lineJoin = "round";
    if (t === "ange") {
      pen.fillStyle = "#f4f7fb";
      pen.strokeStyle = "#9aa6bd";
      pen.lineWidth = n * 0.05;
      pen.beginPath();
      pen.moveTo(0, 0);
      pen.bezierCurveTo(0.6 * n, -1.3 * n, 1.5 * n, -1.9 * n, 2.2 * n, -1.5 * n);
      pen.quadraticCurveTo(2.45 * n, -1 * n, 2 * n, -0.75 * n);
      pen.quadraticCurveTo(2.25 * n, -0.3 * n, 1.75 * n, -0.1 * n);
      pen.quadraticCurveTo(1.9 * n, 0.35 * n, 1.35 * n, 0.35 * n);
      pen.quadraticCurveTo(1.3 * n, 0.75 * n, 0.8 * n, 0.6 * n);
      pen.quadraticCurveTo(0.4 * n, 0.7 * n, 0, 0.3 * n);
      pen.closePath();
      pen.fill();
      pen.stroke();
      pen.strokeStyle = "rgba(154,166,189,0.7)";
      pen.lineWidth = n * 0.035;
      for (const [p, c, h, g] of [
        [0.4, 0, 1.9, -1.1],
        [0.4, 0.15, 1.6, -0.35],
        [0.35, 0.25, 1.15, 0.2],
      ]) {
        pen.beginPath();
        pen.moveTo(p * n, c * n);
        pen.quadraticCurveTo(((p + h) / 2) * n, ((c + g) / 2) * n - 0.15 * n, h * n, g * n);
        pen.stroke();
      }
    } else {
      pen.fillStyle = "#5a0e1a";
      pen.strokeStyle = COLORS.ink;
      pen.lineWidth = n * 0.05;
      const p = [
        [2.1, -1.55],
        [2.3, -0.45],
        [1.8, 0.4],
        [0.95, 0.75],
      ];
      pen.beginPath();
      pen.moveTo(0, 0);
      pen.lineTo(p[0][0] * n, p[0][1] * n);
      for (let i = 1; i < p.length; i++) {
        const [h, g] = p[i - 1];
        const [b, y] = p[i];
        pen.quadraticCurveTo(((h + b) / 2 - 0.35) * n, ((g + y) / 2 - 0.05) * n, b * n, y * n);
      }
      pen.quadraticCurveTo(0.4 * n, 0.5 * n, 0, 0.3 * n);
      pen.closePath();
      pen.fill();
      pen.stroke();
      pen.strokeStyle = "#2a050c";
      pen.lineWidth = n * 0.06;
      for (const [c, h] of p) {
        pen.beginPath();
        pen.moveTo(0.15 * n, -0.1 * n);
        pen.lineTo(c * n, h * n);
        pen.stroke();
      }
    }
    pen.restore();
  }
  pen.restore();
};

SWB.render.drawPortal = function (pen, point, point2, n, a, l, r) {
  if (a <= 0) return;
  const angle = Math.atan2(point2.y, point2.x);
  const radiusX = n * 0.2 * a;
  const u = n * 0.62 * a;
  pen.save();
  pen.translate(point.x, point.y);
  pen.rotate(angle);
  pen.globalCompositeOperation = "lighter";
  {
    const gradient = pen.createRadialGradient(0, 0, 0, 0, 0, u * 1.6);
    gradient.addColorStop(0, hemoGlovePass ? `rgba(255,30,50,${0.55 * a})` : `rgba(155,92,255,${0.55 * a})`);
    gradient.addColorStop(1, obsidianOrHemo("rgba(90,31,209,0)", "rgba(120,0,10,0)"));
    pen.fillStyle = gradient;
    pen.fillRect(-u * 1.6, -u * 1.6, u * 3.2, u * 3.2);
  }
  pen.globalCompositeOperation = "source-over";
  pen.beginPath();
  pen.ellipse(0, 0, radiusX, u, 0, 0, Math.PI * 2);
  {
    const gradient = pen.createRadialGradient(0, 0, 0, 0, 0, u);
    gradient.addColorStop(0, obsidianOrHemo("#05020a", "#0a0001"));
    gradient.addColorStop(0.6, obsidianOrHemo("#14052b", "#2a0005"));
    gradient.addColorStop(1, obsidianOrHemo("#5a1fd1", "#c4001f"));
    pen.fillStyle = gradient;
  }
  pen.fill();
  pen.save();
  pen.clip();
  pen.globalCompositeOperation = "lighter";
  for (let i = 0; i < 7; i++) {
    const c = (l / 700 + i / 7) % 1;
    const h = i * 2.4 + (l / 400) * (r ? -1 : 1);
    const g = c * u;
    pen.globalAlpha = 1 - c;
    pen.fillStyle = i % 2 ? obsidianOrHemo("#ffd6fb", "#ffc8c0") : "#ffffff";
    pen.beginPath();
    pen.arc((Math.cos(h) * g * radiusX) / u, Math.sin(h) * g, Math.max(0.6, n * 0.025), 0, Math.PI * 2);
    pen.fill();
  }
  pen.restore();
  pen.globalCompositeOperation = "lighter";
  pen.lineCap = "round";
  for (let i = 0; i < 3; i++) {
    const c = l / (r ? -160 : 160) + i * 2.1;
    pen.globalAlpha = 0.9 * a;
    pen.strokeStyle =
      i === 1
        ? obsidianOrHemo("#ff7ae6", "#ff7a6a")
        : i === 2
          ? obsidianOrHemo("#7fd6ff", "#ffd0a0")
          : obsidianOrHemo("#e9d8ff", "#ffe0e0");
    pen.lineWidth = Math.max(1, n * (0.07 - i * 0.015));
    pen.beginPath();
    pen.ellipse(0, 0, radiusX * (1 + i * 0.12), u * (1 + i * 0.08), 0, c, c + 2.4);
    pen.stroke();
  }
  pen.globalAlpha = a;
  pen.strokeStyle = obsidianOrHemo("#c9a2ff", "#ff6a78");
  pen.lineWidth = Math.max(1, n * 0.035);
  pen.beginPath();
  pen.ellipse(0, 0, radiusX, u, 0, 0, Math.PI * 2);
  pen.stroke();
  pen.globalAlpha = a * 0.96;
  pen.lineWidth = Math.max(1, n * 0.029);
  pen.strokeStyle = obsidianOrHemo("#f5e1ff", "#ffdbb0");
  for (let i = 0; i < 4; i++) {
    const c = (i * Math.PI) / 2 + l * (r ? -0.003 : 0.003);
    pen.beginPath();
    pen.ellipse(0, 0, radiusX * 1.35, u * 1.13, 0, c, c + 0.18);
    pen.stroke();
  }
  pen.restore();
};

SWB.render.cometGlyph = function (pen, t, s, n, color) {
  pen.save();
  pen.strokeStyle = color;
  pen.lineCap = "round";
  for (const [l, r, d] of [
    [-0.28, 0.12, 1],
    [0, 0.16, 1.25],
    [0.28, 0.12, 0.95],
  ]) {
    pen.lineWidth = n * r;
    pen.globalAlpha = 0.9;
    pen.beginPath();
    pen.moveTo(t - n * 0.15, s + n * l * 0.6);
    pen.lineTo(t - n * d, s + n * l * 1.6 + n * 0.35);
    pen.stroke();
  }
  pen.globalAlpha = 1;
  SWB.render.star(pen, t + n * 0.1, s - n * 0.1, n * 0.42, color, 0);
  pen.restore();
};

SWB.render.drawReflexAura = function (pen, t, s, n, a, l) {
  pen.save();
  pen.globalCompositeOperation = "lighter";
  for (let i = 0; i < 7; i++) {
    const d = (l / 1500 + i / 7) % 1;
    const x = t + Math.sin(i * 2.3) * a * 0.55;
    const lerp2 = lerp(n, s, d);
    pen.strokeStyle = `rgba(95,247,255,${0.35 * (1 - d)})`;
    pen.lineWidth = 1.5;
    pen.beginPath();
    pen.moveTo(x, lerp2);
    pen.lineTo(x, lerp2 + a * 0.25);
    pen.stroke();
  }
  for (let i = 0; i < 4; i++) {
    const d = (l / 2600 + i / 4) % 1;
    const f = t + Math.cos(i * 1.7 + l / 900) * a * 0.6;
    const lerp2 = lerp(n, s, d);
    const p = a * 0.05;
    pen.strokeStyle = `rgba(255,79,216,${0.4 * (1 - d)})`;
    pen.lineWidth = 1.2;
    pen.beginPath();
    for (let i = 0; i < 6; i++) {
      const h = (i * Math.PI) / 3 + l / 700;
      if (i) {
        pen.lineTo(f + Math.cos(h) * p, lerp2 + Math.sin(h) * p);
      } else {
        pen.moveTo(f + Math.cos(h) * p, lerp2 + Math.sin(h) * p);
      }
    }
    pen.closePath();
    pen.stroke();
  }
  pen.restore();
};

/* le réglage du joueur, celui du curseur */
SWB.render.auraSetting = function () {
  const e = save.settings.aura483;
  return Number.isFinite(e) ? clamp(e, 0, 100) : save.settings.dauraf === "on" ? 40 : 80;
};

/* ce qui est vraiment dessiné : en qualité Faible, presque rien pendant un combat */
SWB.render.auraIntensity = () => SWB.render.auraSetting() * (plainAuras() ? 0.35 : 1);

/* qualité Faible : un voile de la couleur de l'aura, rien d'autre */
SWB.render.plainAura = function (pen, look, x, top, ground, size, now) {
  const { aura } = look;
  const color = aura.col === "rainbow" ? rainbow(now, 0) : aura.tint || aura.col || "#8cdfff";
  const gradient = pen.createRadialGradient(0, 0, 0.1, 0, 0, 1);
  gradient.addColorStop(0, color);
  gradient.addColorStop(1, "transparent");
  pen.translate(x, (top + ground) / 2);
  pen.scale(size * 1.9, (ground - top) * 0.62);
  pen.fillStyle = gradient;
  pen.fillRect(-1, -1, 2, 2);
};

const hashNoise = (o) => {
  const e = Math.sin(o * 127.1 + 311.7) * 43758.5453;
  return e - Math.floor(e);
};

const hexAlpha = (emoteColor, e) => {
  const parseInt2 = parseInt(emoteColor.slice(1), 16);
  return `rgba(${(parseInt2 >> 16) & 255},${(parseInt2 >> 8) & 255},${parseInt2 & 255},${clamp(e, 0, 1)})`;
};

const mixColors = (emoteColor, e, t) => SWB.render.mixHex(emoteColor, e, clamp(t, 0, 1));
let auraOpacity = 1;
