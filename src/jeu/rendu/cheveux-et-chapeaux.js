/* Coiffures et couvre-chefs */

SWB.render.hairPhys = function (phys, t, s, n, a) {
  if (!(n > 0)) return;
  if (
    phys.lx == null ||
    Math.abs(t - phys.lx) > 2.6 * n ||
    Math.abs(s - phys.ly) > 2.6 * n ||
    Math.abs((phys.unit482 || n) / n - 1) > 0.24 ||
    reducedMotion
  )
    phys.ox = phys.oy = phys.vx = phys.vy = 0;
  else if (a > 0) {
    phys.ox -= clamp((t - phys.lx) / n, -0.88, 0.88) * 0.82;
    phys.oy -= clamp((s - phys.ly) / n, -0.72, 0.72) * 0.74;
    const r = Math.min(3, a / 16.667);
    const d = Math.ceil(r);
    const f = r / d;
    for (let i = 0; i < d; i++) {
      phys.vx -= (0.141 * phys.ox + 0.247 * phys.vx) * f;
      phys.vy -= (0.163 * phys.oy + 0.286 * phys.vy) * f;
      phys.ox = clamp(phys.ox + phys.vx * f, -1.45, 1.45);
      phys.oy = clamp(phys.oy + phys.vy * f, -1.1, 1.1);
    }
  }
  phys.lx = t;
  phys.ly = s;
  phys.unit482 = n;
  if (a > 0) {
    phys.t += a;
  } /* l'horloge du boxeur ne recule jamais */
};

SWB.render.hairCap = function (pen, t, s, n, color) {
  pen.fillStyle = color;
  SWB.engine.circle(pen, t, s, n * 1.02);
  pen.fill();
  pen.stroke();
  pen.save();
  pen.clip();
  const gradient = pen.createRadialGradient(t - 0.29 * n, s - 0.52 * n, 0.02 * n, t, s, 1.04 * n);
  gradient.addColorStop(0, "#f5eaff39");
  gradient.addColorStop(0.57, "#ffffff00");
  gradient.addColorStop(1, "#05061b50");
  pen.fillStyle = gradient;
  pen.fill();
  pen.strokeStyle = "#fff4da30";
  pen.lineWidth = 0.033 * n;
  for (const side of [-1, 1])
    for (let i = 0; i < 3; i++) {
      pen.beginPath();
      pen.moveTo(t + side * n * (0.1 + 0.2 * i), s - n * 0.88);
      pen.quadraticCurveTo(
        t + side * n * (0.55 + 0.18 * i),
        s - n * 0.69,
        t + side * n * (0.41 + 0.22 * i),
        s - n * (0.36 - 0.04 * i),
      );
      pen.stroke();
    }
  pen.restore();
  pen.strokeStyle = SWB.engine.shade(color, 0.7);
  pen.lineWidth = n * 0.06;
  for (let r = -1; r <= 1; r++) {
    pen.beginPath();
    pen.moveTo(t + r * n * 0.35, s - n * 0.9);
    pen.quadraticCurveTo(t + r * n * 0.5, s, t + r * n * 0.3, s + n * 0.8);
    pen.stroke();
  }
  pen.strokeStyle = COLORS.ink;
};

SWB.render.drawHair = function (pen, hair, color, n, a, l, phys, d, f) {
  if (hair === "criniere-sol") return SWB.render.solarCosmetic(f).mane37(pen, n, a, l, phys, hairBackPass, color);
  if (hair === "rase") return;
  const u = Math.sin(phys.t / 520) * 0.04 * d;
  const p = phys.ox * d;
  const c = phys.oy * d;
  pen.strokeStyle = COLORS.ink;
  pen.lineWidth = Math.max(1.5, l * 0.12);
  pen.lineJoin = "round";
  pen.lineCap = "round";
  if (hair === "waves") {
    pen.fillStyle = color;
    pen.beginPath();
    pen.arc(n, a, l * 1.03, Math.PI * 0.98, Math.PI * 2.02);
    pen.quadraticCurveTo(n + l * 0.95, a - l * 0.1, n + l * 0.82, a - l * 0.05);
    pen.lineTo(n - l * 0.82, a - l * 0.05);
    pen.quadraticCurveTo(n - l * 0.95, a - l * 0.1, n - l * 1.03, a);
    pen.closePath();
    pen.fill();
    pen.stroke();
    pen.save();
    pen.clip();
    pen.strokeStyle = SWB.engine.shade(color, 1.7);
    pen.globalAlpha = 0.55;
    pen.lineWidth = Math.max(1, l * 0.07);
    const h = n + l * 0.05;
    const g = a - l * 0.85;
    for (let i = 1; i <= 6; i++) {
      const y = i * l * 0.2;
      pen.beginPath();
      for (let i = 0; i <= 40; i++) {
        const A = Math.PI * (i / 40);
        const S = y + Math.sin(A * 7) * l * 0.035;
        const x = h + Math.cos(A) * S * 1.15;
        const y2 = g + Math.sin(A) * S * 0.75;
        if (i) {
          pen.lineTo(x, y2);
        } else {
          pen.moveTo(x, y2);
        }
      }
      pen.stroke();
    }
    pen.restore();
    pen.strokeStyle = COLORS.ink;
    pen.lineWidth = Math.max(1.5, l * 0.12);
    return;
  }
  if (hair === "hemo-sauvagerie") {
    const ratio = clamp(hairRage, 0, 1);
    const g = phys.t || 0;
    const b = 0.6 + 0.4 * Math.sin(g / 240);
    const y = (L, R, I) => {
      const parseInt2 = parseInt(L.slice(1), 16);
      const parseInt3 = parseInt(R.slice(1), 16);
      const O = ($) => Math.round(lerp((parseInt2 >> $) & 255, (parseInt3 >> $) & 255, I));
      return `rgb(${O(16)},${O(8)},${O(0)})`;
    };
    const v = y("#0f0a0c", "#c8001c", ratio);
    const color = y("#050304", "#3a0006", ratio);
    const color2 = y("#3a3438", "#ff6a72", ratio);
    const P = (L, R, I, E) => {
      const D = n + Math.cos(L) * l * 0.82;
      const O = a + Math.sin(L) * l * 0.82;
      const $ = n + Math.cos(L + E) * l * (0.82 + R) + p * 0.5 + u;
      const G = a + Math.sin(L + E) * l * (0.82 + R) + c * 0.4;
      const F = -Math.sin(L);
      const V = Math.cos(L);
      const U = n + Math.cos(L + E * 0.4) * l * (0.9 + R * 0.55);
      const K = a + Math.sin(L + E * 0.4) * l * (0.9 + R * 0.55);
      const gradient = pen.createLinearGradient(D, O, $, G);
      gradient.addColorStop(0, color);
      gradient.addColorStop(0.55, v);
      gradient.addColorStop(1, ratio > 0.35 ? y("#2a0006", "#ff3a48", ratio) : v);
      pen.fillStyle = gradient;
      pen.beginPath();
      pen.moveTo(D + F * I * l, O + V * I * l);
      pen.quadraticCurveTo(U + F * I * l * 0.5, K + V * I * l * 0.5, $, G);
      pen.quadraticCurveTo(U - F * I * l * 0.5, K - V * I * l * 0.5, D - F * I * l, O - V * I * l);
      pen.closePath();
      pen.fill();
      pen.stroke();
      pen.strokeStyle = color2;
      pen.lineWidth = Math.max(0.6, l * 0.035);
      pen.beginPath();
      pen.moveTo(lerp(D, U, 0.3), lerp(O, K, 0.3));
      pen.quadraticCurveTo(U, K, lerp(U, $, 0.6), lerp(K, G, 0.6));
      pen.stroke();
      pen.strokeStyle = COLORS.ink;
      pen.lineWidth = Math.max(1.5, l * 0.1);
      return { x: $, y: G };
    };
    pen.save();
    if (ratio > 0.05) {
      pen.shadowColor = "#ff1a2a";
      pen.shadowBlur = l * (0.2 + 1.1 * ratio) * b;
    }
    const list = [];
    const k = [
      [-3.05, 0.6, 0.24, -0.55],
      [-2.8, 1, 0.28, -0.5],
      [-2.5, 1.4, 0.3, -0.4],
      [-2.25, 0.95, 0.27, -0.25],
      [-2, 1.6, 0.32, -0.15],
      [-1.78, 1.15, 0.3, -0.02],
      [-1.5, 1.7, 0.33, 0.12],
      [-1.25, 1.05, 0.29, 0.22],
      [-1, 1.45, 0.31, 0.34],
      [-0.72, 0.95, 0.28, 0.45],
      [-0.42, 1.2, 0.27, 0.55],
      [-0.15, 0.6, 0.23, 0.6],
    ];
    for (const [L, R, I, E] of k)
      list.push(P(L + Math.sin(g / 700 + L) * 0.03, R * (0.92 + 0.08 * Math.sin(g / 330 + L * 2)), I, E));
    pen.restore();
    pen.fillStyle = v;
    pen.beginPath();
    pen.arc(n, a, l * 1.04, Math.PI * 1.02, Math.PI * 1.98);
    pen.quadraticCurveTo(n + l * 0.7, a - l * 0.2, n + l * 0.5, a - l * 0.35);
    pen.lineTo(n + l * 0.25, a - l * 0.12);
    pen.lineTo(n + l * 0.05, a - l * 0.42);
    pen.lineTo(n - l * 0.2, a - l * 0.08);
    pen.lineTo(n - l * 0.42, a - l * 0.4);
    pen.lineTo(n - l * 0.62, a - l * 0.15);
    pen.quadraticCurveTo(n - l * 0.85, a - l * 0.3, n - l * 1.03, a - l * 0.02);
    pen.closePath();
    pen.fill();
    pen.stroke();
    pen.save();
    pen.clip();
    pen.strokeStyle = color2;
    pen.lineWidth = Math.max(0.6, l * 0.05);
    for (const L of [-0.6, -0.2, 0.2, 0.55]) {
      pen.beginPath();
      pen.moveTo(n + L * l, a - l * 1);
      pen.quadraticCurveTo(n + (L + 0.15) * l, a - l * 0.7, n + (L + 0.05) * l, a - l * 0.35);
      pen.stroke();
    }
    if (ratio > 0.2) {
      pen.strokeStyle = `rgba(255,60,70,${(ratio - 0.2) * 0.9 * b})`;
      pen.lineWidth = Math.max(0.8, l * 0.06);
      pen.beginPath();
      pen.moveTo(n - l * 0.7, a - l * 0.7);
      pen.lineTo(n - l * 0.3, a - l * 0.55);
      pen.lineTo(n - l * 0.1, a - l * 0.85);
      pen.moveTo(n + l * 0.3, a - l * 0.9);
      pen.lineTo(n + l * 0.45, a - l * 0.6);
      pen.stroke();
    }
    pen.restore();
    if (ratio > 0.45)
      for (let L = 0; L < list.length; L += 3) {
        const point = list[L];
        const I = (g / 1300 + L * 0.17) % 1;
        const E = l * (0.1 + 0.6 * I) * ratio;
        const alpha = ((I < 0.85 ? 1 : (1 - I) / 0.15) * (ratio - 0.45)) / 0.55;
        pen.save();
        pen.globalAlpha *= alpha;
        pen.strokeStyle = "#a3001a";
        pen.lineWidth = Math.max(0.8, l * 0.06);
        pen.beginPath();
        pen.moveTo(point.x, point.y);
        pen.lineTo(point.x, point.y + E);
        pen.stroke();
        pen.fillStyle = "#d0001e";
        pen.beginPath();
        pen.arc(point.x, point.y + E, Math.max(1, l * 0.06), 0, Math.PI * 2);
        pen.fill();
        pen.restore();
      }
    pen.strokeStyle = COLORS.ink;
    pen.lineWidth = Math.max(1.5, l * 0.12);
    return;
  }
  if (hair === "hemo-panyta") {
    const color = "#c4001f";
    const color2 = "#ffc8c8";
    const color3 = "#2a0005";
    const y = phys.t || 0;
    const v = hairBackPass ? 1 : 0;
    const A = (E, D, O, $) => {
      const gradient = pen.createLinearGradient(E, D, O, $);
      gradient.addColorStop(0, "#ff4a5a");
      gradient.addColorStop(0.45, color);
      gradient.addColorStop(1, color3);
      return gradient;
    };
    const point = { x: n + v * l * 0.55, y: a - l * 0.78 };
    const point2 = { x: n + v * l * 1.75 + p * 0.45 + u, y: a - l * 0.9 + c * 0.15 };
    const point3 = { x: n + v * l * 1.45 + p * 1.2 + u * 2, y: a + l * 2.5 + c * 0.5 };
    pen.strokeStyle = COLORS.ink;
    pen.lineWidth = l * 0.78;
    pen.beginPath();
    pen.moveTo(point.x, point.y);
    pen.quadraticCurveTo(point2.x, point2.y, point3.x, point3.y);
    pen.stroke();
    pen.strokeStyle = A(point.x - l, point.y, point3.x + l, point3.y);
    pen.lineWidth = l * 0.58;
    pen.stroke();
    pen.strokeStyle = `rgba(255,50,60,${0.5 + 0.4 * Math.sin(y / 300)})`;
    pen.lineWidth = Math.max(1, l * 0.07);
    for (let i = 0; i < 4; i++) {
      const D = 0.15 + i * 0.2;
      const lerp2 = lerp(lerp(point.x, point2.x, D), lerp(point2.x, point3.x, D), D);
      const lerp3 = lerp(lerp(point.y, point2.y, D), lerp(point2.y, point3.y, D), D);
      pen.beginPath();
      pen.moveTo(lerp2 - l * 0.2, lerp3 - l * 0.1);
      pen.lineTo(lerp2 + l * 0.05, lerp3 + l * 0.12);
      pen.lineTo(lerp2 - l * 0.1, lerp3 + l * 0.32);
      pen.stroke();
    }
    pen.strokeStyle = "rgba(255,210,210,0.75)";
    pen.lineWidth = Math.max(1, l * 0.1);
    pen.beginPath();
    pen.moveTo(point.x - l * 0.12, point.y + l * 0.1);
    pen.quadraticCurveTo(
      point2.x - l * 0.22,
      point2.y + l * 0.15,
      lerp(point2.x, point3.x, 0.55) - l * 0.18,
      lerp(point2.y, point3.y, 0.55),
    );
    pen.stroke();
    pen.fillStyle = color3;
    pen.strokeStyle = COLORS.ink;
    pen.lineWidth = Math.max(1.5, l * 0.1);
    pen.beginPath();
    pen.moveTo(point3.x - l * 0.3, point3.y - l * 0.35);
    pen.quadraticCurveTo(point3.x, point3.y + l * 0.35, point3.x + l * 0.22, point3.y - l * 0.3);
    pen.fill();
    for (const side of [-1, 1]) {
      const D = n + side * l * 0.98;
      const O = a + l * 1.15 + c * 0.25;
      pen.fillStyle = A(D, a - l, D, O);
      pen.strokeStyle = COLORS.ink;
      pen.lineWidth = Math.max(1.5, l * 0.1);
      pen.beginPath();
      pen.moveTo(n + side * l * 0.72, a - l * 0.62);
      pen.quadraticCurveTo(n + side * l * 1.22, a + l * 0.1, D + p * 0.35 + u, O);
      pen.quadraticCurveTo(n + side * l * 0.82, a + l * 0.35, n + side * l * 0.66, a - l * 0.1);
      pen.closePath();
      pen.fill();
      pen.stroke();
    }
    pen.fillStyle = A(n - l, a - l, n + l, a + l * 0.4);
    pen.strokeStyle = COLORS.ink;
    pen.lineWidth = Math.max(1.5, l * 0.12);
    pen.beginPath();
    pen.moveTo(n - l * 1.04, a + l * 0.05);
    pen.arc(n, a, l * 1.06, Math.PI * 1, Math.PI * 2);
    pen.quadraticCurveTo(n + l * 0.9, a - l * 0.3, n + l * 0.35, a - l * 0.5);
    pen.quadraticCurveTo(n - l * 0.35, a - l * 0.5, n - l * 0.8, a - l * 0.1);
    pen.closePath();
    pen.fill();
    pen.stroke();
    pen.save();
    pen.clip();
    pen.strokeStyle = "rgba(255,220,220,0.85)";
    pen.lineWidth = Math.max(1, l * 0.13);
    pen.beginPath();
    pen.arc(n + l * 0.05, a + l * 0.05, l * 0.82, Math.PI * 1.12, Math.PI * 1.42);
    pen.stroke();
    const k = n + Math.sin(y / 900) * l * 0.8;
    const gradient = pen.createRadialGradient(k, a - l * 0.75, 0, k, a - l * 0.75, l * 0.55);
    gradient.addColorStop(0, "rgba(255,255,255,0.55)");
    gradient.addColorStop(1, "rgba(255,255,255,0)");
    pen.fillStyle = gradient;
    pen.fillRect(n - l * 1.2, a - l * 1.3, l * 2.4, l * 1.2);
    pen.strokeStyle = "rgba(60,0,8,0.5)";
    pen.lineWidth = Math.max(1, l * 0.06);
    for (const E of [-0.45, 0.1, 0.6]) {
      pen.beginPath();
      pen.moveTo(n + E * l, a - l * 1);
      pen.quadraticCurveTo(n + (E + 0.25) * l, a - l * 0.75, n + (E + 0.1) * l, a - l * 0.45);
      pen.stroke();
    }
    pen.restore();
    const x = point.x;
    const y2 = point.y;
    pen.fillStyle = "#3a0008";
    pen.strokeStyle = "#ffd6d6";
    pen.lineWidth = Math.max(1, l * 0.06);
    pen.beginPath();
    pen.moveTo(x, y2 - l * 0.26);
    pen.lineTo(x + l * 0.2, y2);
    pen.lineTo(x, y2 + l * 0.24);
    pen.lineTo(x - l * 0.2, y2);
    pen.closePath();
    pen.fill();
    pen.stroke();
    pen.strokeStyle = `rgba(255,60,70,${0.55 + 0.4 * Math.sin(y / 260)})`;
    pen.beginPath();
    pen.moveTo(x - l * 0.06, y2 - l * 0.14);
    pen.lineTo(x + l * 0.04, y2);
    pen.lineTo(x - l * 0.03, y2 + l * 0.13);
    pen.stroke();
    pen.strokeStyle = COLORS.ink;
    pen.lineWidth = Math.max(1.5, l * 0.12);
    return;
  }
  if (hair === "obs-panyta") {
    const color = "#5b1fc2";
    const color2 = "#d9c2ff";
    const color3 = "#240a52";
    const y = phys.t || 0;
    const v = hairBackPass ? 1 : 0;
    const A = (E, D, O, $) => {
      const gradient = pen.createLinearGradient(E, D, O, $);
      gradient.addColorStop(0, "#9a6bff");
      gradient.addColorStop(0.45, color);
      gradient.addColorStop(1, color3);
      return gradient;
    };
    const point = { x: n + v * l * 0.55, y: a - l * 0.78 };
    const point2 = { x: n + v * l * 1.75 + p * 0.45 + u, y: a - l * 0.9 + c * 0.15 };
    const point3 = { x: n + v * l * 1.45 + p * 1.2 + u * 2, y: a + l * 2.5 + c * 0.5 };
    pen.strokeStyle = COLORS.ink;
    pen.lineWidth = l * 0.78;
    pen.beginPath();
    pen.moveTo(point.x, point.y);
    pen.quadraticCurveTo(point2.x, point2.y, point3.x, point3.y);
    pen.stroke();
    pen.strokeStyle = A(point.x - l, point.y, point3.x + l, point3.y);
    pen.lineWidth = l * 0.58;
    pen.stroke();
    pen.strokeStyle = "rgba(225,205,255,0.75)";
    pen.lineWidth = Math.max(1, l * 0.1);
    pen.beginPath();
    pen.moveTo(point.x - l * 0.12, point.y + l * 0.1);
    pen.quadraticCurveTo(
      point2.x - l * 0.22,
      point2.y + l * 0.15,
      lerp(point2.x, point3.x, 0.55) - l * 0.18,
      lerp(point2.y, point3.y, 0.55),
    );
    pen.stroke();
    pen.fillStyle = color3;
    pen.strokeStyle = COLORS.ink;
    pen.lineWidth = Math.max(1.5, l * 0.1);
    pen.beginPath();
    pen.moveTo(point3.x - l * 0.3, point3.y - l * 0.35);
    pen.quadraticCurveTo(point3.x, point3.y + l * 0.35, point3.x + l * 0.22, point3.y - l * 0.3);
    pen.fill();
    for (const side of [-1, 1]) {
      const D = n + side * l * 0.98;
      const O = a + l * 1.15 + c * 0.25;
      pen.fillStyle = A(D, a - l, D, O);
      pen.strokeStyle = COLORS.ink;
      pen.lineWidth = Math.max(1.5, l * 0.1);
      pen.beginPath();
      pen.moveTo(n + side * l * 0.72, a - l * 0.62);
      pen.quadraticCurveTo(n + side * l * 1.22, a + l * 0.1, D + p * 0.35 + u, O);
      pen.quadraticCurveTo(n + side * l * 0.82, a + l * 0.35, n + side * l * 0.66, a - l * 0.1);
      pen.closePath();
      pen.fill();
      pen.stroke();
    }
    pen.fillStyle = A(n - l, a - l, n + l, a + l * 0.4);
    pen.strokeStyle = COLORS.ink;
    pen.lineWidth = Math.max(1.5, l * 0.12);
    pen.beginPath();
    pen.moveTo(n - l * 1.04, a + l * 0.05);
    pen.arc(n, a, l * 1.06, Math.PI * 1, Math.PI * 2);
    pen.quadraticCurveTo(n + l * 0.9, a - l * 0.3, n + l * 0.35, a - l * 0.5);
    pen.quadraticCurveTo(n - l * 0.35, a - l * 0.5, n - l * 0.8, a - l * 0.1);
    pen.closePath();
    pen.fill();
    pen.stroke();
    pen.save();
    pen.clip();
    pen.strokeStyle = "rgba(235,220,255,0.85)";
    pen.lineWidth = Math.max(1, l * 0.13);
    pen.beginPath();
    pen.arc(n + l * 0.05, a + l * 0.05, l * 0.82, Math.PI * 1.12, Math.PI * 1.42);
    pen.stroke();
    const k = n + Math.sin(y / 900) * l * 0.8;
    const gradient = pen.createRadialGradient(k, a - l * 0.75, 0, k, a - l * 0.75, l * 0.55);
    gradient.addColorStop(0, "rgba(255,255,255,0.55)");
    gradient.addColorStop(1, "rgba(255,255,255,0)");
    pen.fillStyle = gradient;
    pen.fillRect(n - l * 1.2, a - l * 1.3, l * 2.4, l * 1.2);
    pen.strokeStyle = "rgba(30,8,70,0.45)";
    pen.lineWidth = Math.max(1, l * 0.06);
    for (const E of [-0.45, 0.1, 0.6]) {
      pen.beginPath();
      pen.moveTo(n + E * l, a - l * 1);
      pen.quadraticCurveTo(n + (E + 0.25) * l, a - l * 0.75, n + (E + 0.1) * l, a - l * 0.45);
      pen.stroke();
    }
    pen.restore();
    const x = point.x;
    const y2 = point.y;
    pen.fillStyle = "#0c0218";
    pen.strokeStyle = "#e8d6ff";
    pen.lineWidth = Math.max(1, l * 0.06);
    pen.beginPath();
    pen.moveTo(x, y2 - l * 0.26);
    pen.lineTo(x + l * 0.2, y2);
    pen.lineTo(x, y2 + l * 0.24);
    pen.lineTo(x - l * 0.2, y2);
    pen.closePath();
    pen.fill();
    pen.stroke();
    pen.strokeStyle = `rgba(185,140,255,${0.55 + 0.4 * Math.sin(y / 260)})`;
    pen.beginPath();
    pen.moveTo(x - l * 0.06, y2 - l * 0.14);
    pen.lineTo(x + l * 0.04, y2);
    pen.lineTo(x - l * 0.03, y2 + l * 0.13);
    pen.stroke();
    pen.strokeStyle = COLORS.ink;
    pen.lineWidth = Math.max(1.5, l * 0.12);
    return;
  }
  if (hair === "crete") {
    pen.fillStyle = color;
    pen.beginPath();
    pen.ellipse(n, a - l * 0.05, l * 0.22, l * 0.98, 0, 0, Math.PI * 2);
    pen.fill();
    pen.stroke();
    for (const h of [-1, 0, 1]) {
      pen.beginPath();
      pen.moveTo(n + h * l * 0.3 - l * 0.16, a - l * 0.75);
      pen.lineTo(n + h * l * 0.42 + p * 0.35 + u, a - l * (h === 0 ? 1.9 : 1.6) + c * 0.25);
      pen.lineTo(n + h * l * 0.3 + l * 0.16, a - l * 0.75);
      pen.closePath();
      pen.fill();
      pen.stroke();
    }
  } else if (hair === "queue") {
    SWB.render.hairCap(pen, n, a, l, color);
    const h = hairBackPass ? l * 0.85 : 0;
    const point = { x: n + h * 0.6, y: a + l * 0.2 };
    const point2 = { x: n + h + p * 0.35, y: a + l * 1.4 };
    const point3 = { x: n + h * 1.3 + p * 1.15 + u, y: a + l * 2.7 + c * 0.5 };
    for (const [lineWidth, color2] of [
      [l * 0.62, COLORS.ink],
      [l * 0.44, color],
    ]) {
      pen.strokeStyle = color2;
      pen.lineWidth = lineWidth;
      pen.beginPath();
      pen.moveTo(point.x, point.y);
      pen.quadraticCurveTo(point2.x, point2.y, point3.x, point3.y);
      pen.stroke();
    }
    pen.fillStyle = COLORS.red;
    SWB.engine.circle(pen, point.x, point.y, l * 0.18);
    pen.fill();
  } else {
    if (hair === "longs") return SWB.render.locksWardrobe(pen, n, a, l, color, phys, hair === "ondules");
    if (hair === "dreads") {
      SWB.render.hairCap(pen, n, a, l, color);
      for (let i = 0; i < 7; i++) {
        const x = n + ((i / 6) * 2 - 1) * l * 0.85;
        const y2 = a + l * 0.35 - Math.abs(i - 3) * l * 0.08;
        const y = 0.75 + (((i * 37) % 7) / 7) * 0.5;
        const point = { x: x + (x - n) * 0.3 + p * y + u * y, y: y2 + l * 1.9 * y + c * 0.5 };
        const point2 = { x: x + p * 0.35 * y, y: y2 + l };
        for (const [lineWidth, color2] of [
          [l * 0.34, COLORS.ink],
          [l * 0.21, color],
        ]) {
          pen.strokeStyle = color2;
          pen.lineWidth = lineWidth;
          pen.beginPath();
          pen.moveTo(x, y2);
          pen.quadraticCurveTo(point2.x, point2.y, point.x, point.y);
          pen.stroke();
        }
      }
    } else {
      if (hair === "ondules") return SWB.render.locksWardrobe(pen, n, a, l, color, phys, hair === "ondules");
      if (hair === "tresses") {
        SWB.render.hairCap(pen, n, a, l, color);
        for (const side of [-1, 1]) {
          const point = { x: n + side * l * 0.62, y: a + l * 0.35 };
          const point2 = { x: n + side * l * 0.8 + p * 1.05 + u, y: a + l * 2.8 + c * 0.5 };
          const point3 = { x: n + side * l * 0.75 + p * 0.4, y: a + l * 1.5 };
          for (let i = 0; i <= 7; i++) {
            const A = i / 7;
            const S = 1 - A;
            const P = S * S * point.x + 2 * S * A * point3.x + A * A * point2.x;
            const y = S * S * point.y + 2 * S * A * point3.y + A * A * point2.y;
            pen.fillStyle = color;
            pen.beginPath();
            pen.ellipse(P + (i % 2 ? l * 0.06 : -l * 0.06), y, l * 0.24 * (1 - A * 0.3), l * 0.2, 0, 0, Math.PI * 2);
            pen.fill();
            pen.stroke();
          }
          pen.fillStyle = COLORS.red;
          pen.beginPath();
          pen.arc(point2.x, point2.y, l * 0.13, 0, Math.PI * 2);
          pen.fill();
        }
      } else if (hair === "chignon") {
        SWB.render.hairCap(pen, n, a, l, color);
        const x = n + p * 0.15;
        const y = a - l * 1.05 + c * 0.1;
        pen.fillStyle = color;
        pen.beginPath();
        pen.arc(x, y, l * 0.48, 0, Math.PI * 2);
        pen.fill();
        pen.stroke();
        pen.strokeStyle = SWB.engine.shade(color, 0.7);
        pen.lineWidth = l * 0.07;
        pen.beginPath();
        pen.arc(x, y, l * 0.25, 0.4, 4.6);
        pen.stroke();
      } else if (hair === "flamme") return SWB.render.fireHair(pen, n, a, l, color, p, c, phys.t);
      else if (hair === "flamme-v5") {
        for (let h = -2; h <= 2; h++) {
          const g = l * (1.25 + 0.45 * Math.sin(phys.t / 80 + h * 1.7) - Math.abs(h) * 0.18);
          const b = n + h * l * 0.36;
          pen.fillStyle = color;
          pen.beginPath();
          pen.moveTo(b - l * 0.32, a - l * 0.55);
          pen.quadraticCurveTo(
            b - l * 0.3,
            a - l * 0.55 - g * 0.6,
            b + p * 0.35 + Math.sin(phys.t / 110 + h) * l * 0.15,
            a - l * 0.55 - g,
          );
          pen.quadraticCurveTo(b + l * 0.3, a - l * 0.55 - g * 0.6, b + l * 0.32, a - l * 0.55);
          pen.closePath();
          pen.fill();
          pen.stroke();
          pen.fillStyle = "rgba(255,255,255,0.35)";
          pen.beginPath();
          pen.moveTo(b - l * 0.12, a - l * 0.6);
          pen.quadraticCurveTo(b, a - l * 0.55 - g * 0.5, b + p * 0.3, a - l * 0.55 - g * 0.7);
          pen.quadraticCurveTo(b + l * 0.1, a - l * 0.6 - g * 0.3, b + l * 0.12, a - l * 0.6);
          pen.closePath();
          pen.fill();
        }
        SWB.render.hairCap(pen, n, a, l, color);
      } else if (hair === "pointes") {
        pen.fillStyle = color;
        for (let h = -3; h <= 3; h++) {
          const g = -Math.PI / 2 + h * 0.36;
          const b = l * (1.95 - Math.abs(h) * 0.16);
          const y = 0.17;
          const point = { x: n + Math.cos(g - y) * l * 0.95, y: a + Math.sin(g - y) * l * 0.95 };
          const point2 = { x: n + Math.cos(g + y) * l * 0.95, y: a + Math.sin(g + y) * l * 0.95 };
          const point3 = {
            x: n + Math.cos(g) * b + p * 0.3 * (1 + Math.abs(h) * 0.15) + u,
            y: a + Math.sin(g) * b + c * 0.25 + Math.sin(phys.t / 90 + h) * l * 0.04,
          };
          pen.beginPath();
          pen.moveTo(point.x, point.y);
          pen.lineTo(point3.x, point3.y);
          pen.lineTo(point2.x, point2.y);
          pen.closePath();
          pen.fill();
          pen.stroke();
        }
        for (const side of [-1, 1]) {
          pen.beginPath();
          pen.moveTo(n + side * l * 0.75, a - l * 0.3);
          pen.lineTo(n + side * l * 1.55 + p * 0.3, a + l * 0.15 + c * 0.2);
          pen.lineTo(n + side * l * 0.9, a + l * 0.2);
          pen.closePath();
          pen.fill();
          pen.stroke();
        }
        SWB.render.hairCap(pen, n, a, l, color);
      } else if (hair === "cotes" || hair === "cotes-volume") {
        const h = hair === "cotes-volume";
        pen.fillStyle = color;
        for (const side of [-1, 1]) {
          pen.beginPath();
          pen.ellipse(
            n + side * l * (h ? 1.02 : 0.92) + p * 0.15,
            a + l * 0.12,
            l * (h ? 0.42 : 0.2),
            l * (h ? 0.5 : 0.34),
            side * 0.2,
            0,
            Math.PI * 2,
          );
          pen.fill();
          pen.stroke();
        }
      } else if (hair === "mulet") {
        SWB.render.hairCap(pen, n, a, l, color);
        const h = hairBackPass ? 1 : 0.6;
        pen.fillStyle = color;
        for (const side of [-1, 1]) {
          pen.beginPath();
          pen.moveTo(n + side * l * 0.9, a);
          pen.quadraticCurveTo(
            n + side * l * 1.15 * h + p * 0.3,
            a + l * 0.9,
            n + side * l * 0.75 * h + p * 0.8 + u,
            a + l * 1.75 + c * 0.3,
          );
          pen.lineTo(n + side * l * 0.45 * h + p * 0.6, a + l * 1.5);
          pen.quadraticCurveTo(n + side * l * 0.7, a + l * 0.7, n + side * l * 0.6, a + l * 0.2);
          pen.closePath();
          pen.fill();
          pen.stroke();
        }
        if (!hairBackPass) {
          pen.beginPath();
          pen.moveTo(n - l * 0.7, a + l * 0.2);
          pen.quadraticCurveTo(n + p * 0.4, a + l * 1.9 + c * 0.3, n + l * 0.7, a + l * 0.2);
          pen.closePath();
          pen.fill();
          pen.stroke();
        }
      } else if (hair === "meche") {
        SWB.render.hairCap(pen, n, a, l, color);
        pen.fillStyle = color;
        pen.beginPath();
        pen.moveTo(n - l * 0.95, a - l * 0.35);
        pen.quadraticCurveTo(n - l * 0.1, a - l * 1.35 + c * 0.2, n + l * 0.95, a - l * 0.4);
        pen.quadraticCurveTo(
          n + l * 0.85 + p * 0.4 + u,
          a + l * 0.25 + c * 0.25,
          n + l * 0.45 + p * 0.5,
          a + l * 0.38 + c * 0.3,
        );
        pen.quadraticCurveTo(n + l * 0.35, a - l * 0.2, n - l * 0.2, a - l * 0.45);
        pen.closePath();
        pen.fill();
        pen.stroke();
        pen.strokeStyle = SWB.engine.shade(color, 0.72);
        pen.lineWidth = l * 0.06;
        for (const h of [0.1, 0.4]) {
          pen.beginPath();
          pen.moveTo(n - l * 0.5 + h * l, a - l * 0.85);
          pen.quadraticCurveTo(n + l * (0.3 + h), a - l * 0.4, n + l * (0.45 + h * 0.5) + p * 0.4, a + l * 0.15);
          pen.stroke();
        }
      } else if (hair === "hightop") {
        pen.fillStyle = color;
        pen.beginPath();
        pen.moveTo(n - l * 0.9, a - l * 0.2);
        pen.lineTo(n - l * 0.85 + p * 0.08, a - l * 1.95 + c * 0.1);
        pen.lineTo(n + l * 0.85 + p * 0.08, a - l * 1.95 + c * 0.1);
        pen.lineTo(n + l * 0.9, a - l * 0.2);
        pen.closePath();
        pen.fill();
        pen.stroke();
        pen.strokeStyle = SWB.engine.shade(color, 0.7);
        pen.lineWidth = l * 0.05;
        for (let i = 1; i < 4; i++) {
          pen.beginPath();
          pen.moveTo(n - l * 0.85, a - l * 0.2 - i * l * 0.42);
          pen.lineTo(n + l * 0.85, a - l * 0.2 - i * l * 0.42);
          pen.stroke();
        }
        SWB.render.hairCap(pen, n, a, l, color);
      } else if (hair === "twists") {
        pen.fillStyle = color;
        for (let h = -4; h <= 4; h++) {
          const g = -Math.PI / 2 + h * 0.32;
          const point = { x: n + Math.cos(g) * l * 0.9, y: a + Math.sin(g) * l * 0.9 };
          const y = l * (0.75 - Math.abs(h) * 0.04);
          const point2 = { x: point.x + Math.cos(g) * y + p * 0.25 + u, y: point.y + Math.sin(g) * y + c * 0.2 };
          pen.save();
          pen.translate((point.x + point2.x) / 2, (point.y + point2.y) / 2);
          pen.rotate(g + Math.PI / 2);
          pen.beginPath();
          pen.ellipse(0, 0, l * 0.15, y * 0.62, 0, 0, Math.PI * 2);
          pen.fill();
          pen.stroke();
          pen.strokeStyle = SWB.engine.shade(color, 0.6);
          pen.lineWidth = l * 0.04;
          for (let A = -1; A <= 1; A++) {
            pen.beginPath();
            pen.moveTo(-l * 0.13, A * y * 0.25 - l * 0.05);
            pen.lineTo(l * 0.13, A * y * 0.25 + l * 0.05);
            pen.stroke();
          }
          pen.restore();
          pen.strokeStyle = COLORS.ink;
          pen.lineWidth = Math.max(1.5, l * 0.12);
        }
        SWB.render.hairCap(pen, n, a, l, color);
      } else if (hair === "undercut") {
        pen.fillStyle = SWB.engine.shade(color, 0.55);
        pen.globalAlpha = 0.55;
        pen.beginPath();
        pen.arc(n, a, l * 1.01, Math.PI * 1.05, Math.PI * 1.95);
        pen.fill();
        pen.globalAlpha = 1;
        pen.fillStyle = color;
        pen.beginPath();
        pen.moveTo(n - l * 0.62, a - l * 0.62);
        pen.quadraticCurveTo(n - l * 0.2 + p * 0.2, a - l * 1.55 + c * 0.15, n + l * 0.75 + p * 0.3 + u, a - l * 1.2);
        pen.quadraticCurveTo(n + l * 0.9, a - l * 0.8, n + l * 0.62, a - l * 0.62);
        pen.quadraticCurveTo(n, a - l * 0.95, n - l * 0.62, a - l * 0.62);
        pen.closePath();
        pen.fill();
        pen.stroke();
      } else if (hair === "couettes") {
        SWB.render.hairCap(pen, n, a, l, color);
        for (const side of [-1, 1]) {
          const point = { x: n + side * l * 0.95, y: a - l * 0.15 };
          const point2 = {
            x: n + side * l * 1.75 + p * 0.8 + u,
            y: a + l * 0.9 + c * 0.5 + Math.abs(Math.sin(phys.t / 220)) * l * 0.12,
          };
          pen.fillStyle = color;
          pen.beginPath();
          pen.moveTo(point.x, point.y - l * 0.18);
          pen.quadraticCurveTo(n + side * l * 1.9 + p * 0.3, a - l * 0.2, point2.x, point2.y);
          pen.quadraticCurveTo(n + side * l * 1.2 + p * 0.4, a + l * 0.5, point.x, point.y + l * 0.18);
          pen.closePath();
          pen.fill();
          pen.stroke();
          pen.fillStyle = COLORS.red;
          SWB.engine.circle(pen, point.x, point.y, l * 0.15);
          pen.fill();
        }
      } else if (hair === "plaquees") {
        SWB.render.hairCap(pen, n, a, l, color);
        pen.strokeStyle = SWB.engine.shade(color, 0.55);
        pen.lineWidth = l * 0.07;
        for (let h = -2; h <= 2; h++) {
          pen.beginPath();
          pen.moveTo(n + h * l * 0.28, a - l * 0.95);
          pen.quadraticCurveTo(n + h * l * 0.36, a - l * 0.4, n + h * l * 0.42, a + l * 0.05);
          pen.stroke();
          for (let i = 0; i < 4; i++) {
            const y = a - l * 0.85 + i * l * 0.24;
            pen.beginPath();
            pen.moveTo(n + h * l * 0.3 - l * 0.06, y);
            pen.lineTo(n + h * l * 0.3 + l * 0.06, y + l * 0.08);
            pen.stroke();
          }
        }
        if (!hairBackPass)
          for (let h = -2; h <= 2; h++) {
            pen.strokeStyle = COLORS.ink;
            pen.lineWidth = l * 0.14;
            pen.beginPath();
            pen.moveTo(n + h * l * 0.3, a + l * 0.6);
            pen.lineTo(n + h * l * 0.32 + p * 0.4, a + l * 1.3 + c * 0.3);
            pen.stroke();
            pen.strokeStyle = color;
            pen.lineWidth = l * 0.08;
            pen.stroke();
          }
      } else if (hair === "carre") {
        pen.fillStyle = color;
        for (const side of [-1, 1]) {
          pen.beginPath();
          pen.moveTo(n + side * l * 1.06, a - l * 0.2);
          pen.lineTo(n + side * l * 1.12 + p * 0.4 + u, a + l * 0.78 + c * 0.2);
          pen.lineTo(n + side * l * 0.55 + p * 0.4, a + l * 0.84 + c * 0.2);
          pen.lineTo(n + side * l * 0.6, a - l * 0.1);
          pen.closePath();
          pen.fill();
          pen.stroke();
        }
        if (!hairBackPass) {
          pen.beginPath();
          pen.moveTo(n - l * 1.06, a);
          pen.lineTo(n - l * 1.1 + p * 0.4, a + l * 0.82);
          pen.lineTo(n + l * 1.1 + p * 0.4, a + l * 0.82);
          pen.lineTo(n + l * 1.06, a);
          pen.closePath();
          pen.fill();
          pen.stroke();
        }
        SWB.render.hairCap(pen, n, a, l, color);
        pen.strokeStyle = SWB.engine.shade(color, 0.7);
        pen.lineWidth = l * 0.05;
        pen.beginPath();
        pen.moveTo(n - l * 0.95, a - l * 0.42);
        pen.lineTo(n + l * 0.95, a - l * 0.42);
        pen.stroke();
      } else if (hair === "afro") {
        const h = n + p * 0.18;
        const g = a - l * 0.2 + c * 0.12;
        const b = l * 1.45 * (1 + clamp(-phys.oy, -0.3, 0.3) * 0.12);
        for (const [y, color2] of [
          [l * 0.12, COLORS.ink],
          [0, color],
        ]) {
          pen.fillStyle = color2;
          for (let i = 0; i < 14; i++) {
            const S = (i / 14) * Math.PI * 2;
            SWB.engine.circle(pen, h + Math.cos(S) * b * 0.78, g + Math.sin(S) * b * 0.72, l * 0.46 + y);
            pen.fill();
          }
          SWB.engine.circle(pen, h, g, b * 0.8 + y);
          pen.fill();
        }
      }
    }
  }
};

SWB.render.drawHeadItem = function (pen, head, s, n, a, l, r, color, front = true) {
  pen.save();
  pen.strokeStyle = COLORS.ink;
  pen.lineWidth = Math.max(1.5, a * 0.1);
  pen.lineJoin = "round";
  if (head === "bonnet-bebe") {
    const color = "#a9d3ff";
    const u = Math.sin(l / 300) * 0.05 + r * 0.02;
    pen.fillStyle = color;
    pen.beginPath();
    pen.moveTo(s - a * 1.05, n + a * 0.15);
    pen.quadraticCurveTo(s - a * 1.1, n - a * 1.25, s, n - a * 1.28);
    pen.quadraticCurveTo(s + a * 1.1, n - a * 1.25, s + a * 1.05, n + a * 0.15);
    pen.quadraticCurveTo(s, n - a * 0.45, s - a * 1.05, n + a * 0.15);
    pen.closePath();
    pen.fill();
    pen.stroke();
    pen.strokeStyle = SWB.engine.shade(color, 0.78);
    pen.lineWidth = Math.max(1, a * 0.06);
    for (let h = -3; h <= 3; h++) {
      pen.beginPath();
      pen.moveTo(s + h * a * 0.26, n - a * 1.2 + Math.abs(h) * a * 0.06);
      pen.quadraticCurveTo(s + h * a * 0.3, n - a * 0.7, s + h * a * 0.33, n - a * 0.42 + Math.abs(h) * a * 0.08);
      pen.stroke();
    }
    pen.strokeStyle = COLORS.ink;
    pen.lineWidth = Math.max(1.5, a * 0.1);
    pen.fillStyle = "#ffffff";
    pen.beginPath();
    pen.moveTo(s - a * 1.02, n - a * 0.05);
    pen.quadraticCurveTo(s, n - a * 0.6, s + a * 1.02, n - a * 0.05);
    pen.lineTo(s + a * 1.02, n + a * 0.12);
    pen.quadraticCurveTo(s, n - a * 0.4, s - a * 1.02, n + a * 0.12);
    pen.closePath();
    pen.fill();
    pen.stroke();
    for (const side of [-1, 1]) {
      pen.fillStyle = color;
      pen.beginPath();
      pen.moveTo(s + side * a * 1.06, n - a * 0.05);
      pen.quadraticCurveTo(s + side * a * 1.2, n + a * 0.45, s + side * a * 0.85, n + a * 0.62);
      pen.quadraticCurveTo(s + side * a * 0.82, n + a * 0.2, s + side * a * 0.86, n + a * 0.02);
      pen.closePath();
      pen.fill();
      pen.stroke();
      pen.strokeStyle = "#ffffff";
      pen.lineWidth = Math.max(1, a * 0.07);
      pen.beginPath();
      pen.moveTo(s + side * a * 0.86, n + a * 0.6);
      pen.quadraticCurveTo(s + side * a * 0.75 + u * a, n + a * 1, s + side * a * 0.55 + u * a, n + a * 1.15);
      pen.stroke();
      pen.strokeStyle = COLORS.ink;
      pen.lineWidth = Math.max(1.5, a * 0.1);
    }
    const x = s + u * a * 2;
    const y = n - a * 1.38;
    pen.fillStyle = "#ffffff";
    for (let i = 0; i < 8; i++) {
      const g = (i / 8) * Math.PI * 2;
      pen.beginPath();
      pen.arc(x + Math.cos(g) * a * 0.13, y + Math.sin(g) * a * 0.13, a * 0.12, 0, Math.PI * 2);
      pen.fill();
    }
    pen.beginPath();
    pen.arc(x, y, a * 0.2, 0, Math.PI * 2);
    pen.fill();
    pen.lineWidth = Math.max(1, a * 0.05);
    pen.stroke();
    pen.restore();
    return;
  }
  if (head === "chap-sorciere") {
    pen.restore();
    SWB.render.drawHalloweenHat(pen, "witch", s, n, a, l, r, false, 0, true);
    return;
  }
  if (head === "bonnet-noel") {
    const f = Math.sin(l / 320) * 0.12 + r * 0.02;
    const x = s + a * 1.2 + f * a;
    const y = n - a * 1;
    pen.fillStyle = "#c81e3a";
    pen.beginPath();
    pen.moveTo(s - a * 0.98, n - a * 0.45);
    pen.quadraticCurveTo(s - a * 0.5, n - a * 1.8, s + a * 0.4, n - a * 1.55);
    pen.quadraticCurveTo(s + a * 1, n - a * 1.4, x, y);
    pen.quadraticCurveTo(s + a * 0.75, n - a * 1, s + a * 0.98, n - a * 0.45);
    pen.closePath();
    pen.fill();
    pen.stroke();
    pen.fillStyle = "#f7f7f2";
    pen.beginPath();
    pen.arc(x, y, a * 0.26, 0, Math.PI * 2);
    pen.fill();
    pen.stroke();
    pen.beginPath();
    if (pen.roundRect) {
      pen.roundRect(s - a * 1.08, n - a * 0.72, a * 2.16, a * 0.38, a * 0.18);
    } else {
      pen.rect(s - a * 1.08, n - a * 0.72, a * 2.16, a * 0.38);
    }
    pen.fill();
    pen.stroke();
    pen.restore();
    return;
  }
  if (head === "chap-fete") {
    const angle = 0.25 + Math.sin(l / 400) * 0.04 + r * 0.02;
    pen.save();
    pen.translate(s + a * 0.25, n - a * 0.78);
    pen.rotate(angle);
    const u = a * 1.7;
    const x = a * 0.62;
    pen.beginPath();
    pen.moveTo(-x, 0);
    pen.lineTo(0, -u);
    pen.lineTo(x, 0);
    pen.closePath();
    pen.fillStyle = "#15171d";
    pen.fill();
    pen.save();
    pen.clip();
    pen.fillStyle = "#f2c14e";
    for (let i = 0; i < 5; i++) {
      pen.beginPath();
      pen.moveTo(-x * 2, (-u * i) / 5);
      pen.lineTo(x * 2, (-u * i) / 5 - u * 0.35);
      pen.lineTo(x * 2, (-u * i) / 5 - u * 0.24);
      pen.lineTo(-x * 2, (-u * i) / 5 + u * 0.11);
      pen.fill();
    }
    pen.restore();
    pen.beginPath();
    pen.moveTo(-x, 0);
    pen.lineTo(0, -u);
    pen.lineTo(x, 0);
    pen.closePath();
    pen.stroke();
    const x2 = Math.sin(l / 160) * a * 0.06;
    pen.fillStyle = "#ffd23f";
    pen.beginPath();
    pen.arc(x2, -u - a * 0.12, a * 0.22, 0, Math.PI * 2);
    pen.fill();
    pen.stroke();
    pen.restore();
    pen.restore();
    return;
  }
  if (head === "oreilles-lapin") {
    pen.strokeStyle = "#2a2d36";
    pen.lineWidth = a * 0.14;
    pen.beginPath();
    pen.arc(s, n, a * 1.02, Math.PI * 1.12, Math.PI * 1.88);
    pen.stroke();
    pen.strokeStyle = COLORS.ink;
    pen.lineWidth = Math.max(1.5, a * 0.1);
    for (const side of [-1, 1]) {
      const u = Math.sin(l / 260 + side) * 0.08 + r * 0.03;
      pen.save();
      pen.translate(s + side * a * 0.42, n - a * 0.88);
      pen.rotate(side * 0.18 + u);
      pen.fillStyle = "#f6f1f4";
      pen.beginPath();
      pen.ellipse(0, -a * 0.85, a * 0.3, a * 0.9, 0, 0, Math.PI * 2);
      pen.fill();
      pen.stroke();
      pen.fillStyle = "#ffb3cf";
      pen.beginPath();
      pen.ellipse(0, -a * 0.8, a * 0.15, a * 0.65, 0, 0, Math.PI * 2);
      pen.fill();
      pen.restore();
    }
    pen.restore();
    return;
  }
  if (head === "lunettes-etoiles") {
    for (const side of [-1, 1]) {
      const u = 0.5 + 0.5 * Math.sin(l / 220 + side * 1.3);
      pen.save();
      pen.shadowColor = "#ffd23f";
      pen.shadowBlur = a * 0.4 * u;
      SWB.render.star(pen, s + side * a * 0.42 + r * a * 0.1, n - a * 0.06, a * 0.42, "#ffd23f", 0.1 * side);
      pen.restore();
    }
    pen.strokeStyle = "#ffd23f";
    pen.lineWidth = a * 0.08;
    pen.beginPath();
    pen.moveTo(s - a * 0.08, n - a * 0.1);
    pen.lineTo(s + a * 0.08, n - a * 0.1);
    pen.stroke();
    pen.restore();
    return;
  }
  if (head === "bois-renne") {
    pen.strokeStyle = "#2a2d36";
    pen.lineWidth = a * 0.14;
    pen.beginPath();
    pen.arc(s, n, a * 1.02, Math.PI * 1.12, Math.PI * 1.88);
    pen.stroke();
    for (const side of [-1, 1]) {
      pen.save();
      pen.lineCap = "round";
      const x = s + side * a * 0.62;
      const y2 = n - a * 0.82;
      for (const [lineWidth, color] of [
        [a * 0.26, COLORS.ink],
        [a * 0.16, "#8a5a2b"],
      ]) {
        pen.strokeStyle = color;
        pen.lineWidth = lineWidth;
        pen.beginPath();
        pen.moveTo(x, y2);
        pen.quadraticCurveTo(x + side * a * 0.15, y2 - a * 0.8, x + side * a * 0.75, y2 - a * 1.35);
        pen.stroke();
        for (const [b, y, v] of [
          [0.4, 0.5, -0.1],
          [0.65, -0.12, -0.5],
          [0.82, 0.5, -0.2],
        ]) {
          const lerp2 = lerp(x, x + side * a * 0.75, b);
          const lerp3 = lerp(y2, y2 - a * 1.35, b);
          pen.beginPath();
          pen.moveTo(lerp2, lerp3);
          pen.lineTo(lerp2 + side * y * a, lerp3 + v * a);
          pen.stroke();
        }
      }
      pen.restore();
    }
    const f = 0.5 + 0.5 * Math.sin(l / 300);
    pen.fillStyle = "#ffd23f";
    pen.shadowColor = "#ffd23f";
    pen.shadowBlur = a * 0.6 * f;
    for (const side of [-1, 1]) {
      pen.beginPath();
      pen.arc(s + side * a * 0.42, n - a * 1.05, a * 0.1, 0, Math.PI * 2);
      pen.fill();
    }
    pen.shadowBlur = 0;
    pen.restore();
    return;
  }
  if (head === "casquette") {
    pen.fillStyle = "#d6322a";
    pen.beginPath();
    pen.arc(s, n - a * 0.05, a * 1.04, Math.PI * 1.05, Math.PI * 1.95);
    pen.closePath();
    pen.fill();
    pen.stroke();
    if (front) {
      /* portée à l'envers : devant, on voit l'ouverture et sa languette */
      pen.fillStyle = "#e9ddca";
      pen.beginPath();
      pen.arc(s, n - a * 0.34, a * 0.36, Math.PI, Math.PI * 2);
      pen.closePath();
      pen.fill();
      pen.stroke();
      pen.strokeStyle = "#a5221c";
      pen.lineWidth = a * 0.13;
      SWB.engine.line(pen, s - a * 0.38, n - a * 0.34, s + a * 0.38, n - a * 0.34);
      pen.strokeStyle = COLORS.ink;
      pen.lineWidth = Math.max(1.5, a * 0.1);
    } else {
      pen.fillStyle = "#a5221c";
      pen.beginPath();
      pen.ellipse(s + r * 0.05, n - a * 0.12, a * 0.72, a * 0.2, 0, 0, Math.PI * 2);
      pen.fill();
      pen.stroke();
    }
    pen.fillStyle = "#ffffff";
    pen.beginPath();
    pen.arc(s, n - a * 1.02, a * 0.12, 0, Math.PI * 2);
    pen.fill();
  } else if (head === "citrouille") {
    pen.shadowColor = "#ff8a1a";
    pen.shadowBlur = a * 0.5;
    pen.fillStyle = "#ff8a1a";
    for (const [f, u] of [
      [-0.55, 0.62],
      [0.55, 0.62],
      [0, 0.72],
    ]) {
      pen.beginPath();
      pen.ellipse(s + f * a, n - 0.05 * a, u * a, 1.12 * a, 0, 0, Math.PI * 2);
      pen.fill();
      pen.stroke();
    }
    pen.shadowBlur = 0;
    pen.fillStyle = "#3d7a2a";
    pen.fillRect(s - a * 0.09, n - a * 1.48, a * 0.18, a * 0.38);
    pen.strokeRect(s - a * 0.09, n - a * 1.48, a * 0.18, a * 0.38);
    pen.beginPath();
    pen.ellipse(s + a * 0.3, n - a * 1.32, a * 0.24, a * 0.1, -0.5, 0, Math.PI * 2);
    pen.fill();
    if (front) {
      /* le visage creusé */
      pen.fillStyle = "#2a1206";
      pen.beginPath();
      for (const side of [-1, 1]) {
        pen.moveTo(s + side * a * 0.16, n - a * 0.08);
        pen.lineTo(s + side * a * 0.6, n - a * 0.42);
        pen.lineTo(s + side * a * 0.62, n - a * 0.02);
        pen.closePath();
      }
      pen.moveTo(s - a * 0.62, n + a * 0.3);
      pen.lineTo(s - a * 0.3, n + a * 0.42);
      pen.lineTo(s - a * 0.2, n + a * 0.3);
      pen.lineTo(s, n + a * 0.44);
      pen.lineTo(s + a * 0.2, n + a * 0.3);
      pen.lineTo(s + a * 0.3, n + a * 0.42);
      pen.lineTo(s + a * 0.62, n + a * 0.3);
      pen.quadraticCurveTo(s, n + a * 1.05, s - a * 0.62, n + a * 0.3);
      pen.closePath();
      pen.fill();
    }
  } else if (head === "diademe") {
    pen.strokeStyle = "#d9e2ec";
    pen.lineWidth = a * 0.12;
    pen.beginPath();
    pen.arc(s, n, a * 0.98, Math.PI * 1.15, Math.PI * 1.85);
    pen.stroke();
    pen.fillStyle = "#e9eef5";
    pen.strokeStyle = COLORS.ink;
    pen.lineWidth = Math.max(1, a * 0.05);
    for (const f of [-0.45, 0, 0.45]) {
      const u = -Math.PI / 2 + f;
      const p = s + Math.cos(u) * a * 0.98;
      const y = n + Math.sin(u) * a * 0.98;
      const h = f ? a * 0.32 : a * 0.5;
      pen.beginPath();
      pen.moveTo(p - a * 0.12, y);
      pen.lineTo(p + Math.cos(u) * h, y + Math.sin(u) * h);
      pen.lineTo(p + a * 0.12, y);
      pen.closePath();
      pen.fill();
      pen.stroke();
    }
    pen.shadowColor = "#ff6fb5";
    pen.shadowBlur = a * 0.6;
    pen.fillStyle = "#ff6fb5";
    pen.beginPath();
    pen.arc(s, n - a * 1.2, a * 0.13, 0, Math.PI * 2);
    pen.fill();
  } else if (head === "couronne-fleurs")
    for (let i = 0; i < 7; i++) {
      const angle = Math.PI * 1.08 + i * ((Math.PI * 0.84) / 6);
      const x = s + Math.cos(angle) * a * 0.98;
      const y = n + Math.sin(angle) * a * 0.98;
      const color = ["#ffffff", "#ff8fbf", "#ffd43b"][i % 3];
      pen.fillStyle = "#4caf50";
      pen.beginPath();
      pen.ellipse(x + a * 0.12, y, a * 0.12, a * 0.05, angle, 0, Math.PI * 2);
      pen.fill();
      pen.fillStyle = color;
      for (let i = 0; i < 5; i++) {
        const b = (i * Math.PI * 2) / 5;
        pen.beginPath();
        pen.arc(x + Math.cos(b) * a * 0.1, y + Math.sin(b) * a * 0.1, a * 0.08, 0, Math.PI * 2);
        pen.fill();
      }
      pen.fillStyle = "#ffd43b";
      pen.beginPath();
      pen.arc(x, y, a * 0.06, 0, Math.PI * 2);
      pen.fill();
    }
  else if (head === "bonnet-camo") {
    pen.fillStyle = "#55663a";
    pen.beginPath();
    pen.arc(s, n - a * 0.1, a * 1.06, Math.PI * 1.02, Math.PI * 1.98);
    pen.closePath();
    pen.fill();
    pen.save();
    pen.clip();
    const random = SWB.combat.mulberry32(5);
    const u = ["#3b4726", "#8a8f55", "#2e3a1f"];
    for (let i = 0; i < 9; i++) {
      pen.fillStyle = u[i % 3];
      pen.beginPath();
      pen.ellipse(
        s + (random() - 0.5) * a * 2,
        n - a * 0.2 - random() * a * 0.9,
        a * (0.16 + random() * 0.14),
        a * (0.1 + random() * 0.08),
        random() * 3,
        0,
        Math.PI * 2,
      );
      pen.fill();
    }
    pen.restore();
    pen.beginPath();
    pen.arc(s, n - a * 0.1, a * 1.06, Math.PI * 1.02, Math.PI * 1.98);
    pen.closePath();
    pen.stroke();
    pen.fillStyle = "#46552f";
    pen.fillRect(s - a * 1.08, n - a * 0.3, a * 2.16, a * 0.36);
    pen.strokeRect(s - a * 1.08, n - a * 0.3, a * 2.16, a * 0.36);
    pen.strokeStyle = "rgba(0,0,0,0.25)";
    pen.lineWidth = Math.max(1, a * 0.05);
    for (let p = -4; p <= 4; p++) SWB.engine.line(pen, s + p * a * 0.24, n - a * 0.28, s + p * a * 0.24, n + a * 0.04);
    pen.strokeStyle = COLORS.ink;
  } else if (head === "bonnet" || head === "bonnet-rouge") {
    const color = head === "bonnet" ? "#2f5fa8" : "#c81e3a";
    pen.fillStyle = color;
    pen.beginPath();
    pen.arc(s, n - a * 0.1, a * 1.06, Math.PI * 1.02, Math.PI * 1.98);
    pen.closePath();
    pen.fill();
    pen.stroke();
    pen.fillStyle = SWB.engine.shade(color, 0.78);
    pen.fillRect(s - a * 1.06, n - a * 0.25, a * 2.12, a * 0.3);
    pen.strokeRect(s - a * 1.06, n - a * 0.25, a * 2.12, a * 0.3);
    pen.fillStyle = "#f1f3f6";
    pen.beginPath();
    pen.arc(s + r * 0.15, n - a * 1.2 + Math.sin(l / 200) * a * 0.03, a * 0.26, 0, Math.PI * 2);
    pen.fill();
    pen.stroke();
  } else if (head === "bob") {
    pen.fillStyle = "#e3b84b";
    pen.beginPath();
    pen.ellipse(s, n - a * 0.2, a * 1.45, a * 0.32, 0, 0, Math.PI * 2);
    pen.fill();
    pen.stroke();
    pen.beginPath();
    pen.arc(s, n - a * 0.25, a * 0.92, Math.PI, 0);
    pen.closePath();
    pen.fill();
    pen.stroke();
  } else if (head === "oreilles")
    for (const side of [-1, 1]) {
      const u = s + side * a * 0.55;
      const p = n - a * 0.72;
      const point = { x: s + side * a * 0.95 + r * 0.1, y: n - a * 1.55 };
      pen.fillStyle = "#2a2e38";
      pen.beginPath();
      pen.moveTo(u - a * 0.32, p + a * 0.12);
      pen.lineTo(point.x, point.y);
      pen.lineTo(u + a * 0.32, p - a * 0.05);
      pen.closePath();
      pen.fill();
      pen.stroke();
      pen.fillStyle = "#ff8fbf";
      pen.beginPath();
      pen.moveTo(u - a * 0.15, p + a * 0.02);
      pen.lineTo(lerp(u, point.x, 0.7), lerp(p, point.y, 0.7));
      pen.lineTo(u + a * 0.15, p - a * 0.06);
      pen.closePath();
      pen.fill();
    }
  else if (head === "casque") {
    pen.strokeStyle = COLORS.ink;
    pen.lineWidth = a * 0.32;
    pen.beginPath();
    pen.arc(s, n, a * 1.08, Math.PI * 1.08, Math.PI * 1.92);
    pen.stroke();
    pen.strokeStyle = "#2a2e38";
    pen.lineWidth = a * 0.2;
    pen.beginPath();
    pen.arc(s, n, a * 1.08, Math.PI * 1.08, Math.PI * 1.92);
    pen.stroke();
    pen.strokeStyle = COLORS.ink;
    pen.lineWidth = Math.max(1.5, a * 0.08);
    for (const side of [-1, 1]) {
      pen.fillStyle = "#d6322a";
      pen.beginPath();
      pen.ellipse(s + side * a * 1.02, n + a * 0.05, a * 0.26, a * 0.42, 0, 0, Math.PI * 2);
      pen.fill();
      pen.stroke();
    }
  } else if (head === "cornes")
    for (const side of [-1, 1]) {
      pen.fillStyle = "#b0182a";
      pen.beginPath();
      pen.moveTo(s + side * a * 0.35, n - a * 0.85);
      pen.quadraticCurveTo(s + side * a * 0.9, n - a * 1.2, s + side * a * 1.05 + r * 0.05, n - a * 1.85);
      pen.quadraticCurveTo(s + side * a * 0.6, n - a * 1.15, s + side * a * 0.75, n - a * 0.62);
      pen.closePath();
      pen.fill();
      pen.stroke();
    }
  else if (head === "couronne" || head === "couronne-rue") {
    const f = n - a * 0.8;
    const u = a * 0.8;
    const p = head === "couronne-rue";
    pen.fillStyle = p ? "#1d1f27" : "#f2c14e";
    pen.shadowColor = "#f2c14e";
    pen.shadowBlur = a * (p ? 0.8 : 0.5);
    pen.beginPath();
    pen.moveTo(s - u, f + a * 0.25);
    pen.lineTo(s - u, f - a * 0.35);
    pen.lineTo(s - u * 0.5, f - a * 0.05);
    pen.lineTo(s, f - a * 0.6);
    pen.lineTo(s + u * 0.5, f - a * 0.05);
    pen.lineTo(s + u, f - a * 0.35);
    pen.lineTo(s + u, f + a * 0.25);
    pen.closePath();
    pen.fill();
    pen.shadowBlur = 0;
    pen.stroke();
    pen.fillStyle = "#d6322a";
    pen.beginPath();
    pen.arc(s, f + a * 0.05, a * 0.12, 0, Math.PI * 2);
    pen.fill();
    pen.fillStyle = "#4fc3ff";
    for (const side of [-1, 1]) {
      pen.beginPath();
      pen.arc(s + side * u * 0.6, f + a * 0.08, a * 0.09, 0, Math.PI * 2);
      pen.fill();
    }
  } else if (head === "couronne-mondiale") {
    const f = n - a * 0.85;
    const u = a * 0.95;
    pen.fillStyle = "#b3122a";
    pen.beginPath();
    pen.ellipse(s, f - a * 0.05, u * 0.85, a * 0.42, 0, Math.PI, 0);
    pen.fill();
    pen.stroke();
    pen.fillStyle = "#f2c14e";
    pen.shadowColor = "#ffe680";
    pen.shadowBlur = a * 0.9;
    pen.beginPath();
    pen.moveTo(s - u, f + a * 0.28);
    for (let i = 0; i <= 4; i++) {
      const x = s - u + (i * u) / 2;
      pen.lineTo(x, f - a * (i % 2 ? 0.35 : 0.75));
      if (i < 4) {
        pen.lineTo(x + u / 4, f - a * 0.1);
      }
    }
    pen.lineTo(s + u, f + a * 0.28);
    pen.closePath();
    pen.fill();
    pen.shadowBlur = 0;
    pen.stroke();
    pen.fillStyle = "#fff7d6";
    pen.fillRect(s - u, f + a * 0.12, u * 2, a * 0.16);
    pen.strokeRect(s - u, f + a * 0.12, u * 2, a * 0.16);
    for (let p = 0; p <= 4; p += 2) {
      pen.fillStyle = "#fff";
      pen.beginPath();
      pen.arc(s - u + (p * u) / 2, f - a * 0.8, a * 0.1, 0, Math.PI * 2);
      pen.fill();
      pen.stroke();
    }
    pen.fillStyle = "#2e6be0";
    pen.beginPath();
    pen.arc(s, f - a * 0.12, a * 0.2, 0, Math.PI * 2);
    pen.fill();
    pen.stroke();
    pen.strokeStyle = "#4fc48a";
    pen.lineWidth = a * 0.06;
    pen.beginPath();
    pen.arc(s - a * 0.04, f - a * 0.14, a * 0.1, 0.5, 2.6);
    pen.stroke();
    pen.strokeStyle = COLORS.ink;
    if ((l / 700) % 1 < 0.2) {
      SWB.render.star(pen, s + u * 0.7, f - a * 0.55, a * 0.22, "#ffffff", l / 300);
    }
  } else if (head === "ecl-couronne") {
    SWB.render.eclCrown(pen, s, n, a, l);
  } else if (head === "halo") {
    const y = n - a * 1.55 + Math.sin(l / 400) * a * 0.12;
    pen.shadowColor = "#fff2b0";
    pen.shadowBlur = a * 0.9;
    pen.strokeStyle = "#ffe680";
    pen.lineWidth = a * 0.17;
    pen.beginPath();
    pen.ellipse(s + r * 0.1, y, a * 0.75, a * 0.22, 0, 0, Math.PI * 2);
    pen.stroke();
  }
  pen.restore();
};

SWB.render.drawChristmasHat = function (pen, xhat, s, n, a, l, r, d, f, skinHead, p) {
  pen.save();
  pen.strokeStyle = COLORS.ink;
  pen.lineWidth = Math.max(1.5, a * 0.1);
  pen.lineJoin = "round";
  pen.lineCap = "round";
  const c = d && !f;
  const h = f || 0;
  const g = (color, color2) => {
    const v = Math.sin(l / 320) * 0.12 + r * 0.02;
    const x = s - a * 1.15 + v * a;
    const S = n - a * 1.55;
    pen.fillStyle = color;
    pen.beginPath();
    pen.moveTo(s - a * 0.98, n - a * 0.5);
    pen.quadraticCurveTo(s - a * 0.7, n - a * 1.75, s + a * 0.2, n - a * 1.62);
    pen.quadraticCurveTo(s - a * 0.35, n - a * 1.7, x, S + a * 0.55);
    pen.quadraticCurveTo(s + a * 0.3, n - a * 1.2, s + a * 0.98, n - a * 0.5);
    pen.closePath();
    pen.fill();
    pen.stroke();
    pen.fillStyle = "rgba(0,0,0,0.18)";
    pen.beginPath();
    pen.moveTo(s + a * 0.2, n - a * 1.62);
    pen.quadraticCurveTo(s + a * 0.5, n - a * 1.1, s + a * 0.98, n - a * 0.5);
    pen.lineTo(s + a * 0.5, n - a * 0.55);
    pen.closePath();
    pen.fill();
    pen.fillStyle = color2;
    pen.beginPath();
    pen.arc(x, S + a * 0.55, a * 0.28, 0, Math.PI * 2);
    pen.fill();
    pen.stroke();
    pen.beginPath();
    if (pen.roundRect) {
      pen.roundRect(s - a * 1.1, n - a * 0.78, a * 2.2, a * 0.42, a * 0.2);
    } else {
      pen.rect(s - a * 1.1, n - a * 0.78, a * 2.2, a * 0.42);
    }
    pen.fill();
    pen.stroke();
    pen.fillStyle = "rgba(170,190,215,0.45)";
    for (let i = 0; i < 6; i++) {
      pen.beginPath();
      pen.arc(s - a * 0.85 + i * a * 0.34, n - a * 0.52, a * 0.07, 0, Math.PI * 2);
      pen.fill();
    }
  };
  if (xhat === "santa" || xhat === "santa-n") {
    const color = "#f7f7f2";
    if (!p && !(!d && !f)) {
      const y = s + h * a * 0.35;
      pen.fillStyle = color;
      pen.beginPath();
      pen.moveTo(y - a * 0.95, n - a * 0.05);
      pen.quadraticCurveTo(y - a * 1.05, n + a * 1, y - a * 0.4, n + a * 1.55);
      pen.quadraticCurveTo(y - a * 0.2, n + a * 1.35, y, n + a * 1.7);
      pen.quadraticCurveTo(y + a * 0.2, n + a * 1.35, y + a * 0.4, n + a * 1.55);
      pen.quadraticCurveTo(y + a * 1.05, n + a * 1, y + a * 0.95, n - a * 0.05);
      pen.quadraticCurveTo(y + a * 0.6, n + a * 0.75, y, n + a * 0.62);
      pen.quadraticCurveTo(y - a * 0.6, n + a * 0.75, y - a * 0.95, n - a * 0.05);
      pen.closePath();
      pen.fill();
      pen.stroke();
      pen.strokeStyle = "rgba(160,180,210,0.6)";
      pen.lineWidth = Math.max(1, a * 0.05);
      for (const v of [-0.5, 0, 0.5]) {
        pen.beginPath();
        pen.moveTo(y + v * a, n + a * 0.85);
        pen.quadraticCurveTo(y + v * a * 1.15, n + a * 1.15, y + v * a * 0.8, n + a * 1.4);
        pen.stroke();
      }
      pen.strokeStyle = COLORS.ink;
      pen.lineWidth = Math.max(1.2, a * 0.07);
      pen.fillStyle = color;
      for (const side of [-1, 1]) {
        pen.beginPath();
        pen.ellipse(y + side * a * 0.27, n + a * 0.42, a * 0.32, a * 0.15, side * -0.25, 0, Math.PI * 2);
        pen.fill();
        pen.stroke();
      }
      if (c) {
        pen.fillStyle = "#ff8a8a";
        pen.beginPath();
        pen.arc(s, n + a * 0.25, a * 0.13, 0, Math.PI * 2);
        pen.fill();
      }
    }
    g(xhat === "santa-n" ? "#15171d" : "#c81e3a", color);
    if (xhat === "santa-n") {
      pen.strokeStyle = "#f2c14e";
      pen.lineWidth = Math.max(1, a * 0.07);
      pen.beginPath();
      pen.moveTo(s - a * 0.6, n - a * 0.8);
      pen.quadraticCurveTo(s - a * 0.3, n - a * 1.4, s + a * 0.15, n - a * 1.55);
      pen.stroke();
    }
  } else if (xhat === "elf") {
    if (!(!d && !f))
      for (const A of f ? [-f] : [-1, 1]) {
        pen.fillStyle = skinHead;
        pen.beginPath();
        pen.moveTo(s + A * a * 0.9, n - a * 0.05);
        pen.quadraticCurveTo(s + A * a * 1.6, n - a * 0.45, s + A * a * 1.75, n - a * 0.85);
        pen.quadraticCurveTo(s + A * a * 1.3, n + a * 0.25, s + A * a * 0.88, n + a * 0.3);
        pen.closePath();
        pen.fill();
        pen.stroke();
      }
    const b = Math.sin(l / 280) * 0.18 + r * 0.03;
    const x = s + a * 1.65 + b * a;
    const y = n - a * 1.35;
    pen.fillStyle = "#1f8a3b";
    pen.beginPath();
    pen.moveTo(s - a * 1, n - a * 0.5);
    pen.quadraticCurveTo(s - a * 0.4, n - a * 2.4, s + a * 0.7, n - a * 2);
    pen.quadraticCurveTo(s + a * 1.4, n - a * 1.8, x, y);
    pen.quadraticCurveTo(s + a * 0.9, n - a * 1.5, s + a * 1, n - a * 0.5);
    pen.closePath();
    pen.fill();
    pen.stroke();
    pen.fillStyle = "rgba(0,0,0,0.18)";
    pen.beginPath();
    pen.moveTo(s + a * 0.3, n - a * 1.9);
    pen.quadraticCurveTo(s + a * 0.9, n - a * 1.4, s + a * 1, n - a * 0.5);
    pen.lineTo(s + a * 0.45, n - a * 0.55);
    pen.closePath();
    pen.fill();
    pen.fillStyle = "#c81e3a";
    pen.beginPath();
    if (pen.roundRect) {
      pen.roundRect(s - a * 1.08, n - a * 0.76, a * 2.16, a * 0.34, a * 0.12);
    } else {
      pen.rect(s - a * 1.08, n - a * 0.76, a * 2.16, a * 0.34);
    }
    pen.fill();
    pen.stroke();
    pen.fillStyle = "#ffffff";
    for (let i = 0; i < 6; i++) {
      pen.beginPath();
      pen.arc(s - a * 0.85 + i * a * 0.34, n - a * 0.59, a * 0.06, 0, Math.PI * 2);
      pen.fill();
    }
    pen.fillStyle = "#f2c14e";
    pen.beginPath();
    pen.arc(x, y, a * 0.2, 0, Math.PI * 2);
    pen.fill();
    pen.stroke();
    pen.fillStyle = COLORS.ink;
    pen.beginPath();
    pen.arc(x, y + a * 0.06, a * 0.05, 0, Math.PI * 2);
    pen.fill();
  } else if (xhat === "tophat") {
    if (c && !p) {
      const b = s + a * 0.05;
      const y = n + a * 0.12;
      pen.fillStyle = "#ff7a1a";
      pen.beginPath();
      pen.moveTo(b - a * 0.1, y - a * 0.12);
      pen.lineTo(b + a * 0.75, y + a * 0.08);
      pen.lineTo(b - a * 0.1, y + a * 0.14);
      pen.closePath();
      pen.fill();
      pen.lineWidth = Math.max(1, a * 0.06);
      pen.stroke();
      pen.strokeStyle = "rgba(0,0,0,0.3)";
      pen.lineWidth = Math.max(1, a * 0.04);
      for (const v of [0.2, 0.42]) SWB.engine.line(pen, b + v * a, y - a * 0.08 + v * a * 0.2, b + v * a, y + a * 0.1);
      pen.fillStyle = "#2a2d36";
      for (const side of [-1, 1]) {
        pen.beginPath();
        pen.arc(s + side * a * 0.62, n + a * 0.35, a * 0.1, 0, Math.PI * 2);
        pen.fill();
      }
      pen.strokeStyle = COLORS.ink;
      pen.lineWidth = Math.max(1.5, a * 0.1);
    }
    pen.fillStyle = "#1b1d24";
    pen.beginPath();
    pen.ellipse(s, n - a * 0.72, a * 1.35, a * 0.24, -0.08, 0, Math.PI * 2);
    pen.fill();
    pen.stroke();
    pen.beginPath();
    pen.moveTo(s - a * 0.78, n - a * 0.75);
    pen.lineTo(s - a * 0.72, n - a * 2.05);
    pen.quadraticCurveTo(s, n - a * 2.2, s + a * 0.72, n - a * 2.05);
    pen.lineTo(s + a * 0.78, n - a * 0.75);
    pen.closePath();
    pen.fill();
    pen.stroke();
    pen.fillStyle = "#c81e3a";
    pen.fillRect(s - a * 0.76, n - a * 1.12, a * 1.52, a * 0.26);
    pen.strokeRect(s - a * 0.76, n - a * 1.12, a * 1.52, a * 0.26);
    pen.fillStyle = "#2fa36b";
    for (const side of [-1, 1]) {
      pen.beginPath();
      pen.ellipse(s + a * 0.35 + side * a * 0.17, n - a * 1, a * 0.18, a * 0.08, side * 0.5, 0, Math.PI * 2);
      pen.fill();
    }
    pen.fillStyle = "#e8261a";
    pen.beginPath();
    pen.arc(s + a * 0.35, n - a * 1.04, a * 0.08, 0, Math.PI * 2);
    pen.fill();
    pen.fillStyle = "rgba(255,255,255,0.12)";
    pen.fillRect(s - a * 0.6, n - a * 2, a * 0.18, a * 0.85);
  } else if (xhat === "shako") {
    if (c && !p) {
      pen.fillStyle = "#f2f2ea";
      pen.beginPath();
      pen.moveTo(s - a * 0.8, n + a * 0.15);
      pen.quadraticCurveTo(s - a * 0.7, n + a * 1.2, s, n + a * 1.35);
      pen.quadraticCurveTo(s + a * 0.7, n + a * 1.2, s + a * 0.8, n + a * 0.15);
      pen.quadraticCurveTo(s, n + a * 0.75, s - a * 0.8, n + a * 0.15);
      pen.closePath();
      pen.fill();
      pen.lineWidth = Math.max(1, a * 0.06);
      pen.stroke();
      pen.fillStyle = "#15171d";
      for (const side of [-1, 1]) {
        pen.beginPath();
        pen.moveTo(s, n + a * 0.32);
        pen.quadraticCurveTo(s + side * a * 0.45, n + a * 0.18, s + side * a * 0.75, n + a * 0.45);
        pen.quadraticCurveTo(s + side * a * 0.4, n + a * 0.52, s, n + a * 0.46);
        pen.closePath();
        pen.fill();
      }
      pen.fillStyle = "rgba(255,80,90,0.55)";
      for (const side of [-1, 1]) {
        pen.beginPath();
        pen.arc(s + side * a * 0.6, n + a * 0.12, a * 0.16, 0, Math.PI * 2);
        pen.fill();
      }
      pen.lineWidth = Math.max(1.5, a * 0.1);
    }
    pen.fillStyle = "#15171d";
    pen.beginPath();
    pen.moveTo(s - a * 0.95, n - a * 0.45);
    pen.lineTo(s - a * 0.85, n - a * 2.25);
    pen.lineTo(s + a * 0.85, n - a * 2.25);
    pen.lineTo(s + a * 0.95, n - a * 0.45);
    pen.closePath();
    pen.fill();
    pen.stroke();
    pen.fillStyle = "#f2c14e";
    pen.fillRect(s - a * 0.95, n - a * 0.72, a * 1.9, a * 0.22);
    pen.fillRect(s - a * 0.88, n - a * 2.2, a * 1.76, a * 0.16);
    if (!(!d && !f)) {
      SWB.render.star(pen, s + h * a * 0.4, n - a * 1.45, a * 0.36, "#f2c14e", 0);
      pen.strokeStyle = "#7a5410";
      pen.lineWidth = Math.max(1, a * 0.05);
      pen.strokeRect(s - a * 0.95, n - a * 0.72, a * 1.9, a * 0.22);
    }
    {
      const b = Math.sin(l / 240) * 0.1;
      pen.fillStyle = "#d6322a";
      pen.strokeStyle = COLORS.ink;
      pen.lineWidth = Math.max(1.2, a * 0.07);
      pen.beginPath();
      pen.ellipse(s + a * 0.1 + b * a, n - a * 2.65, a * 0.28, a * 0.5, 0.2 + b, 0, Math.PI * 2);
      pen.fill();
      pen.stroke();
      pen.fillStyle = "#ffffff";
      pen.beginPath();
      pen.ellipse(s + a * 0.02 + b * a, n - a * 2.75, a * 0.08, a * 0.25, 0.2 + b, 0, Math.PI * 2);
      pen.fill();
    }
    pen.fillStyle = "#f2f2ea";
    for (const b of f ? [-f] : [-1, 1]) {
      pen.beginPath();
      pen.ellipse(s + b * a * 0.95, n - a * 0.1, a * 0.22, a * 0.42, 0, 0, Math.PI * 2);
      pen.fill();
    }
  }
  pen.restore();
};

SWB.render.drawHalloweenHat = function (pen, hhat, s, n, a, l, r, d, f, u) {
  pen.save();
  pen.strokeStyle = COLORS.ink;
  pen.lineWidth = Math.max(1.5, a * 0.1);
  pen.lineJoin = "round";
  pen.lineCap = "round";
  const p = d && !f;
  const c = !d && !f;
  const h = f ? f * a * 0.35 : 0;
  if (hhat === "nuit") {
    const g = f ? -f : 1;
    const b = Math.sin(l / 520) * 0.12;
    const y = s + h * 0.3;
    const v = n - a * 0.62;
    const A = y + g * a * (1.35 + b * 0.6);
    const S = v - a * 0.55 + Math.abs(b) * a * 0.3;
    pen.fillStyle = "#3d5bd9";
    pen.beginPath();
    pen.moveTo(y - a * 0.98, v + a * 0.08);
    pen.quadraticCurveTo(y - a * 0.55, v - a * 1.45, y + g * a * 0.35, v - a * 1.25);
    pen.quadraticCurveTo(A - g * a * 0.2, S - a * 0.45, A, S);
    pen.quadraticCurveTo(y + g * a * 0.55, v - a * 0.55, y + a * 0.98, v + a * 0.08);
    pen.closePath();
    pen.fill();
    pen.stroke();
    pen.save();
    pen.clip();
    for (const [P, x, k] of [
      [-0.45, -0.75, 1],
      [0.15, -1, 0],
      [0.5 * g + 0.1, -0.55, 1],
    ]) {
      if (k) {
        SWB.render.star(pen, y + P * a, v + x * a, a * 0.13, "#ffe08a", 0);
      } else {
        pen.fillStyle = "#ffe08a";
        pen.beginPath();
        pen.arc(y + P * a, v + x * a, a * 0.15, 0, Math.PI * 2);
        pen.fill();
        pen.fillStyle = "#3d5bd9";
        pen.beginPath();
        pen.arc(y + P * a + a * 0.08, v + x * a - a * 0.06, a * 0.13, 0, Math.PI * 2);
        pen.fill();
      }
    }
    pen.restore();
    pen.fillStyle = "#c9d6ff";
    pen.beginPath();
    pen.ellipse(y, v + a * 0.05, a * 1.05, a * 0.24, 0, 0, Math.PI * 2);
    pen.fill();
    pen.stroke();
    pen.fillStyle = "#ffffff";
    pen.beginPath();
    pen.arc(A + g * a * 0.08, S + a * 0.12, a * 0.26, 0, Math.PI * 2);
    pen.fill();
    pen.stroke();
    pen.restore();
    return;
  }
  if (hhat === "carte") {
    const g = !d || f;
    for (let i = 0; i < 5; i++) {
      const angle = -0.9 + i * 0.45 + Math.sin(l / 700 + i) * 0.04;
      SWB.emotes.royalCard(
        pen,
        s + Math.sin(angle) * a * 0.95,
        n - Math.cos(angle) * a * 0.95,
        a * 0.7,
        a * 1,
        angle,
        1,
        false,
        1,
      );
    }
    const b = a * 1.55;
    const height = a * 2.05;
    const angle = Math.sin(l / 900) * 0.04 + (f ? f * 0.15 : 0);
    pen.save();
    pen.translate(s + (f ? f * a * 0.25 : 0), n + a * 0.05);
    pen.rotate(angle);
    pen.scale(f ? 0.85 : 1, 1);
    if (g) SWB.emotes.royalCard(pen, 0, 0, b, height, 0, 1, false, 1);
    else {
      pen.beginPath();
      if (pen.roundRect) {
        pen.roundRect(-b / 2, -height / 2, b, height, b * 0.12);
      } else {
        pen.rect(-b / 2, -height / 2, b, height);
      }
      pen.fillStyle = "#f7f3ea";
      pen.fill();
      pen.strokeStyle = "#2a0b55";
      pen.lineWidth = Math.max(1.2, a * 0.08);
      pen.stroke();
      pen.strokeStyle = "#d4a84a";
      pen.lineWidth = Math.max(1, a * 0.04);
      pen.strokeRect(-b * 0.4, -height * 0.42, b * 0.8, height * 0.84);
      pen.fillStyle = "#2a0b55";
      pen.font = `700 ${Math.round(a * 0.36)}px serif`;
      pen.textAlign = "center";
      pen.textBaseline = "middle";
      pen.fillText("♠", -b * 0.32, -height * 0.36);
      pen.save();
      pen.rotate(Math.PI);
      pen.fillText("♠", -b * 0.32, -height * 0.36);
      pen.restore();
      const A = Math.floor(l / 3200) % 1 === 0 && l % 3200 < 140 ? 0.15 : 1;
      pen.save();
      pen.shadowColor = "#b46bff";
      pen.shadowBlur = a * 0.5;
      pen.fillStyle = "#9b5cff";
      for (const side of [-1, 1]) {
        pen.beginPath();
        pen.moveTo(side * a * 0.32, -a * 0.2 - a * 0.16 * A);
        pen.lineTo(side * a * 0.32 + a * 0.12, -a * 0.2);
        pen.lineTo(side * a * 0.32, -a * 0.2 + a * 0.16 * A);
        pen.lineTo(side * a * 0.32 - a * 0.12, -a * 0.2);
        pen.closePath();
        pen.fill();
      }
      pen.restore();
      pen.strokeStyle = "#2a0b55";
      pen.lineWidth = Math.max(1, a * 0.07);
      pen.beginPath();
      pen.moveTo(-a * 0.3, a * 0.35);
      pen.quadraticCurveTo(0, a * 0.55, a * 0.3, a * 0.35);
      pen.stroke();
    }
    pen.restore();
  } else if (hhat === "illu") {
    const angle = -0.08 + Math.sin(l / 1100) * 0.02;
    pen.save();
    pen.translate(s + h * 0.3, n - a * 0.72);
    pen.rotate(angle);
    pen.fillStyle = "#0d0a14";
    pen.beginPath();
    pen.ellipse(0, 0, a * 1.45, a * 0.3, 0, 0, Math.PI * 2);
    pen.fill();
    pen.stroke();
    pen.beginPath();
    pen.moveTo(-a * 0.82, -a * 0.02);
    pen.lineTo(-a * 0.92, -a * 1.75);
    pen.quadraticCurveTo(0, -a * 1.92, a * 0.92, -a * 1.75);
    pen.lineTo(a * 0.82, -a * 0.02);
    pen.quadraticCurveTo(0, a * 0.16, -a * 0.82, -a * 0.02);
    pen.closePath();
    {
      const gradient = pen.createLinearGradient(-a, 0, a, 0);
      gradient.addColorStop(0, "#2a2140");
      gradient.addColorStop(0.45, "#0d0a14");
      gradient.addColorStop(1, "#040306");
      pen.fillStyle = gradient;
    }
    pen.fill();
    pen.stroke();
    pen.fillStyle = "#5a1fd1";
    pen.beginPath();
    pen.moveTo(-a * 0.84, -a * 0.3);
    pen.lineTo(-a * 0.86, -a * 0.62);
    pen.quadraticCurveTo(0, -a * 0.72, a * 0.86, -a * 0.62);
    pen.lineTo(a * 0.84, -a * 0.3);
    pen.quadraticCurveTo(0, -a * 0.4, -a * 0.84, -a * 0.3);
    pen.closePath();
    pen.fill();
    pen.strokeStyle = "#d4a84a";
    pen.lineWidth = Math.max(1, a * 0.06);
    pen.beginPath();
    pen.moveTo(-a * 0.86, -a * 0.62);
    pen.quadraticCurveTo(0, -a * 0.72, a * 0.86, -a * 0.62);
    pen.stroke();
    pen.beginPath();
    pen.moveTo(-a * 0.84, -a * 0.3);
    pen.quadraticCurveTo(0, -a * 0.4, a * 0.84, -a * 0.3);
    pen.stroke();
    pen.beginPath();
    pen.ellipse(0, 0, a * 1.45, a * 0.3, 0, Math.PI * 0.05, Math.PI * 0.95);
    pen.stroke();
    if (!c) {
      pen.save();
      pen.translate(a * 0.42, -a * 0.78);
      pen.rotate(0.22);
      pen.fillStyle = "#f7f3ea";
      pen.strokeStyle = COLORS.ink;
      pen.lineWidth = Math.max(1, a * 0.04);
      pen.fillRect(-a * 0.22, -a * 0.32, a * 0.44, a * 0.6);
      pen.strokeRect(-a * 0.22, -a * 0.32, a * 0.44, a * 0.6);
      pen.fillStyle = "#2a0b55";
      pen.font = `700 ${Math.round(a * 0.34)}px serif`;
      pen.textAlign = "center";
      pen.textBaseline = "middle";
      pen.fillText("♠", 0, -a * 0.02);
      pen.restore();
      const b = Math.sin(l / 500) * 0.08;
      pen.save();
      pen.translate(a * 0.65, -a * 0.55);
      pen.rotate(-0.5 + b);
      const gradient = pen.createLinearGradient(0, 0, 0, -a * 1.4);
      gradient.addColorStop(0, "#2a0b55");
      gradient.addColorStop(1, "#c9a2ff");
      pen.fillStyle = gradient;
      pen.beginPath();
      pen.moveTo(0, 0);
      pen.quadraticCurveTo(a * 0.4, -a * 0.7, a * 0.05, -a * 1.45);
      pen.quadraticCurveTo(-a * 0.3, -a * 0.7, 0, 0);
      pen.fill();
      pen.strokeStyle = "rgba(233,216,255,.7)";
      pen.lineWidth = Math.max(1, a * 0.03);
      pen.beginPath();
      pen.moveTo(0, 0);
      pen.quadraticCurveTo(a * 0.08, -a * 0.7, a * 0.05, -a * 1.4);
      pen.stroke();
      for (let i = 1; i < 6; i++) {
        const A = -a * 0.22 * i;
        SWB.engine.line(pen, a * 0.04, A, a * 0.04 + (i % 2 ? 0.2 : -0.18) * a, A - a * 0.12);
      }
      pen.restore();
    }
    {
      pen.save();
      pen.beginPath();
      pen.moveTo(-a * 0.82, -a * 0.02);
      pen.lineTo(-a * 0.92, -a * 1.75);
      pen.quadraticCurveTo(0, -a * 1.92, a * 0.92, -a * 1.75);
      pen.lineTo(a * 0.82, -a * 0.02);
      pen.closePath();
      pen.clip();
      pen.globalCompositeOperation = "lighter";
      const b = ((l / 1900) % 1.5) - 0.25;
      pen.fillStyle = "rgba(180,107,255,0.22)";
      pen.beginPath();
      pen.ellipse(lerp(-a, a, b), -a * 1.1, a * 0.12, a * 0.8, -0.1, 0, Math.PI * 2);
      pen.fill();
      pen.restore();
    }
    pen.restore();
  } else if (hhat === "vamp") {
    pen.fillStyle = "#0b0b10";
    pen.beginPath();
    pen.arc(s, n - a * 0.05, a * 1.04, Math.PI * 1.02, Math.PI * 1.98);
    pen.quadraticCurveTo(s + a * 0.5, n - a * 0.62, s, n - a * 0.3);
    pen.quadraticCurveTo(s - a * 0.5, n - a * 0.62, s - a * 1.03, n - a * 0.12);
    pen.closePath();
    pen.fill();
    pen.stroke();
    pen.strokeStyle = "rgba(255,255,255,0.18)";
    pen.lineWidth = Math.max(1, a * 0.06);
    pen.beginPath();
    pen.arc(s, n - a * 0.1, a * 0.8, Math.PI * 1.25, Math.PI * 1.55);
    pen.stroke();
    if (p && !u) {
      pen.fillStyle = "#ffffff";
      pen.strokeStyle = COLORS.ink;
      pen.lineWidth = Math.max(1, a * 0.04);
      for (const side of [-1, 1]) {
        pen.beginPath();
        pen.moveTo(s + side * a * 0.12, n + a * 0.42);
        pen.lineTo(s + side * a * 0.2, n + a * 0.66);
        pen.lineTo(s + side * a * 0.27, n + a * 0.42);
        pen.closePath();
        pen.fill();
        pen.stroke();
      }
      pen.save();
      pen.globalCompositeOperation = "lighter";
      const g = 0.5 + 0.5 * Math.sin(l / 350);
      pen.fillStyle = `rgba(255,30,50,${0.25 + 0.25 * g})`;
      for (const side of [-1, 1]) {
        pen.beginPath();
        pen.arc(s + side * a * 0.38, n - a * 0.05, a * 0.2, 0, Math.PI * 2);
        pen.fill();
      }
      pen.restore();
    }
  } else if (hhat === "scare") {
    pen.strokeStyle = "#e8c25a";
    pen.lineWidth = Math.max(1, a * 0.08);
    for (let i = 0; i < 9; i++) {
      const y = Math.PI * (0.95 + i * 0.12);
      const v = s + Math.cos(y) * a * 0.95;
      const A = n - a * 0.35 + Math.sin(y) * a * 0.4;
      SWB.engine.line(pen, v, A, v + Math.cos(y) * a * 0.4 + Math.sin(l / 300 + i) * a * 0.05, A + a * 0.35);
    }
    pen.strokeStyle = COLORS.ink;
    pen.lineWidth = Math.max(1.5, a * 0.1);
    const angle = -0.12 + Math.sin(l / 900) * 0.03;
    pen.save();
    pen.translate(s, n - a * 0.62);
    pen.rotate(angle);
    pen.fillStyle = "#d9b25c";
    pen.beginPath();
    pen.ellipse(0, 0, a * 1.8, a * 0.34, 0, 0, Math.PI * 2);
    pen.fill();
    pen.stroke();
    pen.beginPath();
    pen.moveTo(-a * 0.85, -a * 0.05);
    pen.quadraticCurveTo(-a * 0.8, -a * 1.05, 0, -a * 1.1);
    pen.quadraticCurveTo(a * 0.8, -a * 1.05, a * 0.85, -a * 0.05);
    pen.closePath();
    pen.fill();
    pen.stroke();
    pen.fillStyle = "#7a3b1e";
    pen.fillRect(-a * 0.85, -a * 0.38, a * 1.7, a * 0.22);
    pen.strokeStyle = "rgba(120,80,20,0.45)";
    pen.lineWidth = Math.max(1, a * 0.04);
    for (let b = -4; b <= 4; b++) SWB.engine.line(pen, b * a * 0.4, -a * 0.25, b * a * 0.4 + a * 0.1, a * 0.25);
    {
      const b = Math.abs(Math.sin(l / 600)) * a * 0.05;
      pen.fillStyle = "#15171d";
      pen.strokeStyle = COLORS.ink;
      pen.beginPath();
      pen.ellipse(a * 1.05, -a * 0.55 - b, a * 0.32, a * 0.22, -0.2, 0, Math.PI * 2);
      pen.fill();
      pen.beginPath();
      pen.arc(a * 1.32, -a * 0.78 - b, a * 0.16, 0, Math.PI * 2);
      pen.fill();
      pen.fillStyle = "#f2a12e";
      pen.beginPath();
      pen.moveTo(a * 1.45, -a * 0.8 - b);
      pen.lineTo(a * 1.68, -a * 0.74 - b);
      pen.lineTo(a * 1.45, -a * 0.7 - b);
      pen.closePath();
      pen.fill();
      pen.fillStyle = "#ffd23f";
      pen.beginPath();
      pen.arc(a * 1.36, -a * 0.82 - b, a * 0.04, 0, Math.PI * 2);
      pen.fill();
      pen.fillStyle = "#15171d";
      pen.beginPath();
      pen.moveTo(a * 0.78, -a * 0.5 - b);
      pen.lineTo(a * 0.45, -a * 0.4 - b);
      pen.lineTo(a * 0.8, -a * 0.62 - b);
      pen.closePath();
      pen.fill();
    }
    pen.restore();
    if (p && !u) {
      pen.strokeStyle = "#3a2a14";
      pen.lineWidth = Math.max(1, a * 0.05);
      pen.beginPath();
      pen.arc(s, n + a * 0.25, a * 0.45, 0.2 * Math.PI, 0.8 * Math.PI);
      pen.stroke();
      for (let b = -2; b <= 2; b++) {
        const y = Math.PI / 2 + b * 0.25;
        const v = s + Math.cos(y) * a * 0.45;
        const A = n + a * 0.25 + Math.sin(y) * a * 0.45;
        SWB.engine.line(pen, v, A - a * 0.07, v, A + a * 0.07);
      }
      pen.fillStyle = "rgba(220,80,60,0.35)";
      for (const side of [-1, 1]) {
        pen.beginPath();
        pen.arc(s + side * a * 0.62, n + a * 0.2, a * 0.15, 0, Math.PI * 2);
        pen.fill();
      }
    }
  } else if (hhat === "ghost") {
    pen.save();
    pen.shadowColor = "#cfe6ff";
    pen.shadowBlur = a * 0.8;
    pen.fillStyle = "rgba(235,245,255,0.82)";
    pen.beginPath();
    pen.arc(s, n - a * 0.05, a * 1.16, Math.PI, 0);
    pen.lineTo(s + a * 1.16, n + a * 0.9);
    for (let i = 0; i < 5; i++) {
      const b = s + a * 1.16 - ((i + 0.5) * a * 2.32) / 5;
      const y = Math.sin(l / 200 + i) * a * 0.08;
      pen.lineTo(b + y, n + a * 1.2);
      pen.lineTo(s + a * 1.16 - ((i + 1) * a * 2.32) / 5, n + a * 0.9);
    }
    pen.closePath();
    pen.fill();
    pen.restore();
    pen.strokeStyle = "rgba(150,180,220,0.7)";
    pen.lineWidth = Math.max(1, a * 0.06);
    pen.stroke();
    if (!c) {
      pen.fillStyle = "#15171d";
      for (const g of f ? [f] : [-1, 1]) {
        pen.beginPath();
        pen.ellipse(s + g * a * 0.38 + h * 0.5, n - a * 0.1, a * 0.16, a * 0.26, 0, 0, Math.PI * 2);
        pen.fill();
      }
      pen.beginPath();
      pen.ellipse(s + h * 0.6, n + a * 0.45, a * 0.16, a * 0.22, 0, 0, Math.PI * 2);
      pen.fill();
    }
  } else if (hhat === "mummy") {
    pen.fillStyle = "#e3d9b8";
    pen.beginPath();
    pen.arc(s, n, a * 1.06, 0, Math.PI * 2);
    pen.fill();
    pen.stroke();
    pen.save();
    pen.beginPath();
    pen.arc(s, n, a * 1.04, 0, Math.PI * 2);
    pen.clip();
    pen.strokeStyle = "rgba(110,95,60,0.6)";
    pen.lineWidth = Math.max(1, a * 0.07);
    for (let g = -5; g <= 6; g++) {
      const b = n + g * a * 0.3;
      const y = g % 2 ? 1 : -1;
      SWB.engine.line(pen, s - a * 1.2, b + y * a * 0.15, s + a * 1.2, b - y * a * 0.15);
    }
    if (!c) {
      pen.fillStyle = "#15171d";
      pen.beginPath();
      pen.ellipse(s + h - a * 0.05, n - a * 0.12, a * 0.62, a * 0.13, -0.08, 0, Math.PI * 2);
      pen.fill();
      const g = 0.5 + 0.5 * Math.sin(l / 400);
      pen.shadowColor = "#ffd23f";
      pen.shadowBlur = a * 0.6 * g;
      pen.fillStyle = "#ffd23f";
      pen.beginPath();
      pen.arc(s + h + a * 0.25, n - a * 0.12, a * 0.08, 0, Math.PI * 2);
      pen.fill();
    }
    pen.restore();
    {
      const g = Math.sin(l / 260) * a * 0.2;
      pen.fillStyle = "#e3d9b8";
      pen.strokeStyle = "rgba(110,95,60,0.8)";
      pen.lineWidth = Math.max(1, a * 0.05);
      pen.beginPath();
      pen.moveTo(s + a * 0.85, n - a * 0.55);
      pen.quadraticCurveTo(s + a * 1.5 + g, n - a * 0.6, s + a * 1.8 + g * 1.5, n - a * 0.2);
      pen.lineTo(s + a * 1.7 + g * 1.5, n - a * 0.05);
      pen.quadraticCurveTo(s + a * 1.35 + g, n - a * 0.4, s + a * 0.9, n - a * 0.32);
      pen.closePath();
      pen.fill();
      pen.stroke();
    }
  } else if (hhat === "witch") {
    const g = Math.sin(l / 500) * 0.08;
    pen.fillStyle = "#2e1650";
    pen.beginPath();
    pen.ellipse(s, n - a * 0.62, a * 1.75, a * 0.32, -0.06, 0, Math.PI * 2);
    pen.fill();
    pen.stroke();
    pen.beginPath();
    pen.moveTo(s - a * 0.85, n - a * 0.7);
    pen.quadraticCurveTo(s - a * 0.4, n - a * 1.8, s + a * 0.1, n - a * 2.3);
    pen.quadraticCurveTo(s + a * 0.7 + g * a * 3, n - a * 2.55, s + a * 1.25 + g * a * 4, n - a * 2.15);
    pen.quadraticCurveTo(s + a * 0.55, n - a * 2.05, s + a * 0.85, n - a * 0.7);
    pen.closePath();
    pen.fill();
    pen.stroke();
    pen.fillStyle = "#7a3fd6";
    pen.fillRect(s - a * 0.84, n - a * 1, a * 1.68, a * 0.26);
    pen.strokeRect(s - a * 0.84, n - a * 1, a * 1.68, a * 0.26);
    pen.fillStyle = "#f2c14e";
    pen.fillRect(s - a * 0.14, n - a * 1.03, a * 0.28, a * 0.32);
    pen.fillStyle = "#7a3fd6";
    pen.fillRect(s - a * 0.06, n - a * 0.95, a * 0.12, a * 0.16);
    pen.strokeStyle = "#a7ff5c";
    pen.lineWidth = Math.max(1, a * 0.06);
    pen.globalAlpha = 0.7;
    for (const side of [-1, 1]) {
      pen.beginPath();
      pen.moveTo(s + side * a * 0.95, n - a * 0.3);
      pen.quadraticCurveTo(s + side * a * 1.15, n + a * 0.6, s + side * a * 0.95, n + a * 1.3);
      pen.stroke();
    }
    pen.globalAlpha = 1;
  } else if (hhat === "joker") {
    if (
      !u &&
      ((pen.fillStyle = "#f7f7f2"),
      pen.beginPath(),
      pen.arc(s, n, a * 1.02, 0, Math.PI * 2),
      pen.fill(),
      pen.stroke(),
      !c)
    ) {
      pen.fillStyle = "#121216";
      for (const y of f ? [f] : [-1, 1]) {
        const x = s + y * a * 0.38 + h * 0.6;
        const y2 = n - a * 0.1;
        pen.beginPath();
        pen.moveTo(x, y2 - a * 0.42);
        pen.lineTo(x + a * 0.15, y2);
        pen.lineTo(x, y2 + a * 0.42);
        pen.lineTo(x - a * 0.15, y2);
        pen.closePath();
        pen.fill();
        pen.fillStyle = "#ffd23f";
        pen.beginPath();
        pen.arc(x, y2, a * 0.06, 0, Math.PI * 2);
        pen.fill();
        pen.fillStyle = "#121216";
      }
      pen.strokeStyle = "#c4102a";
      pen.lineWidth = Math.max(1.5, a * 0.12);
      pen.beginPath();
      pen.moveTo(s - a * 0.55 + h, n + a * 0.35);
      pen.quadraticCurveTo(s + h, n + a * 0.8, s + a * 0.55 + h, n + a * 0.35);
      pen.stroke();
      pen.strokeStyle = COLORS.ink;
      pen.lineWidth = Math.max(1, a * 0.04);
      for (let y = -2; y <= 2; y++) {
        const v = s + h + y * a * 0.2;
        const A = n + a * 0.35 + (1 - Math.abs(y) / 2.5) * a * 0.32;
        SWB.engine.line(pen, v, A - a * 0.05, v, A + a * 0.05);
      }
    }
    pen.strokeStyle = COLORS.ink;
    pen.lineWidth = Math.max(1.5, a * 0.1);
    const g = ["#c4102a", "#121216", "#c4102a"];
    [
      [-1.75, -1.4, -0.4],
      [0.1, -2.35, 0],
      [1.75, -1.4, 0.4],
    ].forEach(([y, v, A], index) => {
      const P = Math.sin(l / 260 + index * 1.4) * 0.2;
      const x = s + (y + P * 0.5) * a;
      const y2 = n + v * a + Math.abs(P) * a * 0.3;
      pen.fillStyle = g[index];
      pen.beginPath();
      pen.moveTo(s - a * 0.9 + index * a * 0.6, n - a * 0.55);
      pen.quadraticCurveTo(s + (y * 0.5 - 0.3 + index * 0.3) * a, n + v * 0.75 * a, x, y2);
      pen.quadraticCurveTo(s + y * 0.4 * a, n - a * 0.9, s - a * 0.3 + index * a * 0.6, n - a * 0.55);
      pen.closePath();
      pen.fill();
      pen.stroke();
      pen.fillStyle = "#f2c14e";
      pen.beginPath();
      pen.arc(x, y2, a * 0.17, 0, Math.PI * 2);
      pen.fill();
      pen.stroke();
      pen.fillStyle = COLORS.ink;
      pen.beginPath();
      pen.arc(x, y2 + a * 0.05, a * 0.04, 0, Math.PI * 2);
      pen.fill();
    });
    pen.fillStyle = "#f2c14e";
    pen.beginPath();
    if (pen.roundRect) {
      pen.roundRect(s - a * 1.06, n - a * 0.78, a * 2.12, a * 0.3, a * 0.12);
    } else {
      pen.rect(s - a * 1.06, n - a * 0.78, a * 2.12, a * 0.3);
    }
    pen.fill();
    pen.stroke();
    pen.fillStyle = "#c4102a";
    for (let i = 0; i < 5; i++) {
      const x = s - a * 0.8 + i * a * 0.4;
      pen.beginPath();
      pen.moveTo(x, n - a * 0.74);
      pen.lineTo(x + a * 0.1, n - a * 0.63);
      pen.lineTo(x, n - a * 0.52);
      pen.lineTo(x - a * 0.1, n - a * 0.63);
      pen.closePath();
      pen.fill();
    }
  } else if (
    hhat === "reaper" &&
    ((pen.fillStyle = "#0e0f13"),
    pen.beginPath(),
    pen.moveTo(s - a * 1.3, n + a * 1.1),
    pen.quadraticCurveTo(s - a * 1.45, n - a * 1.2, s + a * 0.1, n - a * 1.5),
    pen.quadraticCurveTo(s + a * 1.45, n - a * 1.1, s + a * 1.3, n + a * 1.1),
    pen.closePath(),
    pen.fill(),
    pen.stroke(),
    (pen.strokeStyle = "rgba(255,255,255,0.08)"),
    (pen.lineWidth = Math.max(1, a * 0.08)),
    pen.beginPath(),
    pen.moveTo(s - a * 0.9, n - a * 0.9),
    pen.quadraticCurveTo(s, n - a * 1.35, s + a * 0.9, n - a * 0.9),
    pen.stroke(),
    !c)
  ) {
    pen.fillStyle = "#000000";
    pen.beginPath();
    pen.ellipse(s + h, n + a * 0.08, a * 0.82, a * 0.95, 0, 0, Math.PI * 2);
    pen.fill();
    const g = 0.55 + 0.45 * Math.sin(l / 300);
    pen.save();
    pen.shadowColor = "#5cff9d";
    pen.shadowBlur = a * (0.6 + 0.6 * g);
    pen.fillStyle = "#b8ffd6";
    for (const b of f ? [f] : [-1, 1]) {
      pen.beginPath();
      pen.ellipse(s + h + b * a * 0.3, n - a * 0.05, a * 0.12, a * 0.07, b * -0.3, 0, Math.PI * 2);
      pen.fill();
    }
    pen.restore();
    pen.strokeStyle = "rgba(216,212,200,0.18)";
    pen.lineWidth = Math.max(1, a * 0.04);
    for (let b = -2; b <= 2; b++)
      SWB.engine.line(pen, s + h + b * a * 0.1, n + a * 0.5, s + h + b * a * 0.1, n + a * 0.62);
  }
  pen.restore();
};

SWB.render.locksWardrobe = function (pen, x, y, n, color, phys, r) {
  const d = reducedMotion ? 0 : Math.sin(phys.t / 430);
  const f = reducedMotion ? 0 : clamp(phys.ox * 1.65, -1.16, 1.16) + d * 0.07;
  const y2 = (r ? 3.14 : 2.28) + (reducedMotion ? 0 : clamp(phys.oy, -0.3, 0.28));
  pen.save();
  pen.translate(x, y);
  pen.scale(n, n);
  pen.lineJoin = "round";
  const pen2 = new Path2D();
  pen2.arc(0, 0, 1.02, Math.PI, 2 * Math.PI);
  function c(pen, y, v) {
    const A = (S) => [
      y * (1 + 0.07 * S - 0.22 * S * S + (r ? 0.135 * Math.sin(10 * S + d) * S : 0)) + f * S * S,
      y2 * S,
    ];
    for (let i = 1; i <= 16; i++) pen.lineTo(...A(v ? 1 - i / 16 : i / 16));
  }
  c(pen2, 1, false);
  for (let i = 1; i < 8; i++) {
    const y = (i - 4) / 4;
    pen2.lineTo(f - y * (0.85 + (r ? 0.135 * Math.sin(10 + d) : 0)), y2 + (i % 2 ? 0.24 : 0) - 0.12 * y * y);
  }
  pen2.lineTo(f - (0.85 + (r ? 0.135 * Math.sin(10 + d) : 0)), y2);
  c(pen2, -1, true);
  pen2.closePath();
  const gradient = pen.createLinearGradient(-1, -0.4, 1, 0.4);
  gradient.addColorStop(0, SWB.engine.shade(color, 0.65));
  gradient.addColorStop(0.38, color);
  gradient.addColorStop(1, SWB.engine.shade(color, 0.82));
  pen.fillStyle = gradient;
  pen.strokeStyle = COLORS.ink;
  pen.lineWidth = 0.105;
  pen.fill(pen2);
  pen.stroke(pen2);
  pen.clip(pen2);
  const gradient2 = pen.createRadialGradient(-0.36, -0.38, 0, 0, 0.1, 1.3);
  gradient2.addColorStop(0, "#c7daff43");
  gradient2.addColorStop(0.64, "#ffffff00");
  gradient2.addColorStop(1, "#08061918");
  pen.fillStyle = gradient2;
  pen.fill(pen2);
  for (const b of [-3, -2, -1, 0, 1, 2, 3]) {
    const y = b * 0.243;
    pen.beginPath();
    pen.moveTo(y * 0.57, -0.94);
    pen.bezierCurveTo(y * 1.22, -0.42, y * 0.9, 0.12, y, 0.38);
    for (let i = 1; i <= 16; i++) {
      const A = i / 16;
      pen.lineTo(
        y * (1 - 0.12 * A) + f * A * A + (r ? 0.088 * Math.sin(10 * A + d + b * 0.2) * A : 0.037 * Math.sin(A * 5 + b)),
        0.38 + y2 * A,
      );
    }
    pen.strokeStyle = "#07071950";
    pen.lineWidth = 0.055;
    pen.stroke();
    pen.save();
    pen.translate(0.047, 0);
    pen.strokeStyle = "#dae5ff40";
    pen.lineWidth = 0.028;
    pen.stroke();
    pen.restore();
  }
  pen.restore();
  if (!hairBackPass) {
    const path = new Path2D();
    path.addPath(pen2, new DOMMatrix([n, 0, 0, n, x, y]));
    return path;
  }
};

/* ===== FINITIONS PAR RARETÉ =====
     Chaque objet dont le rendu ne valait pas sa rareté est repris ici : la forme de base reste celle
     du jeu, on ajoute la matière et le mouvement. Rien ici ne touche au combat. */
const neonShade = (color, e) =>
  typeof color === "string" && /^#[0-9a-f]{6}$/i.test(color)
    ? SWB.render.mixHex(color, e < 0 ? "#05060c" : "#ffffff", Math.abs(e))
    : color;

/* cheveux de feu : de vraies flammes, orange par défaut, teintées si une couleur vive est portée */
SWB.render.fireHair = function (pen, e, t, s, color, a, l, r) {
  const d = (() => {
    const parseInt2 = parseInt(String(color).slice(1), 16);
    const p = [parseInt2 >> 16, (parseInt2 >> 8) & 255, parseInt2 & 255];
    return /^#[0-9a-f]{6}$/i.test(color) && Math.max(...p) - Math.min(...p) > 110 && Math.max(...p) > 170
      ? [neonShade(color, -0.4), color, neonShade(color, 0.55), "#ffffff"]
      : ["#b81d08", "#ff5a14", "#ffb21f", "#fff3b8"];
  })();
  SWB.render.hairCap(pen, e, t, s, d[0]);
  pen.save();
  pen.lineJoin = "round";
  const f = (color, p, c, h) => {
    pen.fillStyle = color;
    pen.beginPath();
    for (let i = 0; i < 7; i++) {
      const b = (i - 3) / 3;
      const y = -Math.PI / 2 + b * 1.18;
      const v = reducedMotion ? 0.5 : 0.5 + 0.5 * Math.sin(r / (78 + i * 7) + i * 1.9 + h);
      const A = s * (1.18 + (1 - b * b) * 0.62 + 0.34 * v) * p + s * (1 - p) * 0.72;
      const S = e + Math.cos(y) * s * 0.88;
      const P = t + Math.sin(y) * s * 0.88;
      const x = -Math.sin(y) * s * 0.3 * c;
      const k = Math.cos(y) * s * 0.3 * c;
      const L = e + Math.cos(y) * A * 1.02 + a * 0.35 + (reducedMotion ? 0 : Math.sin(r / 130 + i * 1.3) * s * 0.1);
      const R = t + Math.sin(y) * A * 1.12 + l * 0.2 - s * 0.12 * p;
      pen.moveTo(S - x, P - k);
      pen.quadraticCurveTo(lerp(S, L, 0.55) - x * 1.5, lerp(P, R, 0.5) - k * 1.5, L, R);
      pen.quadraticCurveTo(lerp(S, L, 0.45) + x * 1.4, lerp(P, R, 0.5) + k * 1.4, S + x, P + k);
      pen.closePath();
    }
    pen.fill();
  };
  pen.save();
  pen.shadowColor = d[1];
  pen.shadowBlur = s * 0.55;
  pen.strokeStyle = COLORS.ink;
  pen.lineWidth = s * 0.13;
  f(d[0], 1, 1.15, 0);
  pen.stroke();
  pen.restore();
  f(d[0], 1, 1.15, 0);
  f(d[1], 0.86, 0.95, 0.4);
  f(d[2], 0.62, 0.68, 0.9);
  f(d[3], 0.36, 0.4, 1.4);
  if (!reducedMotion)
    for (let i = 0; i < 4; i++) {
      const p = (r / 900 + i * 0.27) % 1;
      pen.globalAlpha = 1 - p;
      pen.fillStyle = d[2];
      pen.beginPath();
      pen.arc(
        e + Math.sin(i * 2.4 + r / 260) * s * 0.7 + a * 0.5,
        t - s * (1.35 + p * 1.15),
        s * 0.055 * (1 - p * 0.5),
        0,
        Math.PI * 2,
      );
      pen.fill();
    }
  pen.restore();
};

let hairBackPass = false;
