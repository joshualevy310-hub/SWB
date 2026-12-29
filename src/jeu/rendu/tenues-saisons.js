/* Tenues de Noël et d'Halloween */

SWB.render.drawChristmasOutfit = function (pen, t, s, n, a, l) {
  const { neck: point, hip: point2, cbx: f, bot: u, hw: p, sw2: c, u: h, t: g, front: b, SV: y, YAW: v } = s;
  const A = t.xk;
  const S = b && !y;
  const P = (L, R, I, E, D, color) => {
    pen.save();
    pen.strokeStyle = color;
    pen.lineCap = "round";
    pen.lineWidth = D;
    SWB.engine.line(pen, L, R, I, E);
    const $ = Math.max(3, Math.round(Math.hypot(I - L, E - R) / (D * 0.55)));
    pen.fillStyle = color;
    for (let i = 0; i <= $; i++) {
      const F = i / $;
      const lerp2 = lerp(L, I, F);
      const lerp3 = lerp(R, E, F);
      for (const side of [-1, 1]) {
        pen.beginPath();
        pen.arc(lerp2 + side * Math.sin(i * 2.1) * D * 0.12, lerp3 + side * D * 0.42, D * 0.26, 0, Math.PI * 2);
        pen.fill();
      }
    }
    pen.strokeStyle = "rgba(160,180,210,0.35)";
    pen.lineWidth = Math.max(1, D * 0.12);
    for (let G = 1; G < $; G += 2) {
      const F = G / $;
      const lerp2 = lerp(L, I, F);
      const lerp3 = lerp(R, E, F);
      pen.beginPath();
      pen.arc(lerp2, lerp3 + D * 0.15, D * 0.18, 0.2, 2.6);
      pen.stroke();
    }
    pen.restore();
  };
  const x = (color, color2, I) =>
    a((limb, D) => {
      const lerp2 = lerp(limb.kx, limb.fx, I ? 0.62 : 0.45);
      const lerp3 = lerp(limb.ky, limb.fy, I ? 0.62 : 0.45);
      pen.save();
      pen.lineCap = "round";
      pen.strokeStyle = COLORS.ink;
      pen.lineWidth = h * 0.4;
      SWB.engine.line(pen, lerp2, lerp3, limb.fx, limb.fy);
      pen.strokeStyle = color;
      pen.lineWidth = h * 0.3;
      SWB.engine.line(pen, lerp2, lerp3, limb.fx, limb.fy);
      pen.strokeStyle = "rgba(255,255,255,0.22)";
      pen.lineWidth = h * 0.06;
      SWB.engine.line(
        pen,
        lerp(lerp2, limb.fx, 0.2) - h * 0.06,
        lerp(lerp3, limb.fy, 0.2),
        lerp(lerp2, limb.fx, 0.8) - h * 0.06,
        lerp(lerp3, limb.fy, 0.8),
      );
      if (I) {
        const G = y || D;
        const F = limb.fx + G * h * 0.5;
        const V = limb.fy - h * 0.28;
        pen.strokeStyle = COLORS.ink;
        pen.lineWidth = h * 0.22;
        pen.beginPath();
        pen.moveTo(limb.fx, limb.fy);
        pen.quadraticCurveTo(limb.fx + G * h * 0.42, limb.fy + h * 0.06, F, V);
        pen.stroke();
        pen.strokeStyle = color;
        pen.lineWidth = h * 0.13;
        pen.beginPath();
        pen.moveTo(limb.fx, limb.fy);
        pen.quadraticCurveTo(limb.fx + G * h * 0.42, limb.fy + h * 0.06, F, V);
        pen.stroke();
        const U = Math.sin(g / 140 + D) * h * 0.04;
        pen.fillStyle = "#f2c14e";
        pen.strokeStyle = COLORS.ink;
        pen.lineWidth = Math.max(1, h * 0.03);
        pen.beginPath();
        pen.arc(F + U, V - h * 0.02, h * 0.085, 0, Math.PI * 2);
        pen.fill();
        pen.stroke();
      }
      if (color2) {
        const angle = Math.atan2(limb.fy - lerp3, limb.fx - lerp2);
        const F = -Math.sin(angle) * h * 0.2;
        const V = Math.cos(angle) * h * 0.2;
        if (color2 === "fur") {
          P(lerp2 - F, lerp3 - V, lerp2 + F, lerp3 + V, h * 0.17, "#f7f7f2");
        } else {
          pen.strokeStyle = COLORS.ink;
          pen.lineWidth = h * 0.15;
          SWB.engine.line(pen, lerp2 - F, lerp3 - V, lerp2 + F, lerp3 + V);
          pen.strokeStyle = color2;
          pen.lineWidth = h * 0.09;
          SWB.engine.line(pen, lerp2 - F, lerp3 - V, lerp2 + F, lerp3 + V);
        }
      }
      pen.restore();
    });
  const k = (color, color2) => {
    const I = point2.y - 0.1 * h;
    const x = point2.x - p * 1.04;
    const D = point2.x + p * 1.04;
    pen.save();
    pen.fillStyle = color;
    pen.strokeStyle = COLORS.ink;
    pen.lineWidth = h * 0.04;
    pen.fillRect(x, I - 0.09 * h, D - x, 0.18 * h);
    pen.strokeRect(x, I - 0.09 * h, D - x, 0.18 * h);
    if (!l) {
      const O = y ? point2.x + y * p * 0.55 : point2.x;
      pen.fillStyle = color2;
      pen.fillRect(O - 0.16 * h, I - 0.14 * h, 0.32 * h, 0.28 * h);
      pen.strokeRect(O - 0.16 * h, I - 0.14 * h, 0.32 * h, 0.28 * h);
      pen.fillStyle = color;
      pen.fillRect(O - 0.08 * h, I - 0.07 * h, 0.16 * h, 0.14 * h);
      pen.fillStyle = "rgba(255,255,255,0.55)";
      pen.fillRect(O - 0.13 * h, I - 0.12 * h, 0.05 * h, 0.1 * h);
    }
    pen.restore();
  };
  if (A === "santa" || A === "santa-n") {
    const fur = t.fur || "#f7f7f2";
    pen.save();
    clipTorso(pen);
    {
      const gradient = pen.createLinearGradient(point.x - p, 0, point.x + p * 1.2, 0);
      gradient.addColorStop(0, SWB.engine.shade(t.top, 1.18));
      gradient.addColorStop(0.55, t.top);
      gradient.addColorStop(1, SWB.engine.shade(t.top, 0.72));
      pen.fillStyle = gradient;
      pen.fillRect(point.x - h * 3, point.y - h, h * 6, u - point.y + h * 2);
    }
    if (t.trim) {
      pen.strokeStyle = t.trim;
      pen.lineWidth = h * 0.035;
      for (const side of [-1, 1]) {
        const point = n(0.1, side * 0.9);
        const point2 = n(0.98, side * 0.9);
        SWB.engine.line(pen, point.x, point.y, point2.x, point2.y);
      }
    }
    pen.restore();
    P(lerp(point.x, f, 0.96) - p * 1.02, u - 0.08 * h, lerp(point.x, f, 0.96) + p * 1.02, u - 0.08 * h, h * 0.22, fur);
    if (S) {
      const point = n(0.08, 0);
      const point2 = n(0.86, 0);
      P(point.x, point.y, point2.x, point2.y, h * 0.17, fur);
    }
    k("#15171d", t.trim || "#f2c14e");
    x("#15171d", "fur");
    if (S)
      for (const R of [0.25, 0.42]) {
        const point = n(R, 0.001);
        pen.fillStyle = "#15171d";
        pen.beginPath();
        pen.arc(point.x + 0.17 * h, point.y, h * 0.045, 0, Math.PI * 2);
        pen.fill();
      }
    return;
  }
  if (A === "elf") {
    pen.save();
    clipTorso(pen);
    {
      const gradient = pen.createLinearGradient(point.x - p, 0, point.x + p * 1.2, 0);
      gradient.addColorStop(0, SWB.engine.shade(t.top, 1.2));
      gradient.addColorStop(1, SWB.engine.shade(t.top, 0.75));
      pen.fillStyle = gradient;
      pen.fillRect(point.x - h * 3, point.y - h, h * 6, u - point.y + h * 2);
    }
    if (S) {
      pen.fillStyle = "#f2c14e";
      for (const L of [0.3, 0.5]) {
        const point = n(L, 0);
        pen.beginPath();
        pen.arc(point.x, point.y, h * 0.06, 0, Math.PI * 2);
        pen.fill();
      }
    }
    pen.restore();
    {
      const x = lerp(point.x, f, 0.98) - p * 1.05;
      const I = lerp(point.x, f, 0.98) + p * 1.05;
      const y = u - 0.05 * h;
      const D = Math.sin(g / 260) * 0.04 * h;
      pen.save();
      pen.fillStyle = t.top;
      pen.strokeStyle = COLORS.ink;
      pen.lineWidth = h * 0.04;
      pen.beginPath();
      pen.moveTo(x, y);
      for (let i = 0; i < 7; i++) {
        const lerp2 = lerp(x, I, (i + 0.5) / 7);
        const lerp3 = lerp(x, I, (i + 1) / 7);
        pen.lineTo(lerp2 + D, y + 0.34 * h);
        pen.lineTo(lerp3, y);
      }
      pen.closePath();
      pen.fill();
      pen.stroke();
      pen.fillStyle = t.trimc || "#c81e3a";
      for (let i = 0; i < 7; i++) {
        const lerp2 = lerp(x, I, (i + 0.5) / 7);
        pen.beginPath();
        pen.arc(lerp2 + D, y + 0.34 * h, h * 0.05, 0, Math.PI * 2);
        pen.fill();
      }
      pen.restore();
    }
    if (S) {
      pen.save();
      pen.fillStyle = t.trimc || "#c81e3a";
      pen.strokeStyle = COLORS.ink;
      pen.lineWidth = h * 0.035;
      pen.beginPath();
      pen.moveTo(point.x - 0.42 * h, point.y + 0.04 * h);
      for (let i = 0; i < 5; i++) {
        const x = point.x - 0.42 * h + (i + 0.5) * 0.168 * h;
        const x2 = point.x - 0.42 * h + (i + 1) * 0.168 * h;
        pen.lineTo(x, point.y + 0.3 * h);
        pen.lineTo(x2, point.y + 0.04 * h);
      }
      pen.closePath();
      pen.fill();
      pen.stroke();
      pen.restore();
    }
    k("#15171d", "#f2c14e");
    a((limb, R) => {
      pen.save();
      pen.lineCap = "butt";
      for (let i = 0; i < 5; i++) {
        const E = 0.08 + i * 0.1;
        const point = { x: lerp(limb.kx, limb.fx, E), y: lerp(limb.ky, limb.fy, E) };
        const point2 = { x: lerp(limb.kx, limb.fx, E + 0.05), y: lerp(limb.ky, limb.fy, E + 0.05) };
        pen.strokeStyle = "#ffffff";
        pen.lineWidth = h * 0.2;
        SWB.engine.line(pen, point.x, point.y, point2.x, point2.y);
      }
      pen.restore();
    });
    x(t.boot || "#c81e3a", null, true);
    return;
  }
  if (A === "snow") {
    pen.save();
    clipTorso(pen);
    {
      const point2 = n(0.35, -0.4);
      const gradient = pen.createRadialGradient(point2.x, point2.y, h * 0.1, point2.x, point2.y, p * 2.2);
      gradient.addColorStop(0, "#ffffff");
      gradient.addColorStop(0.7, "#eaf3ff");
      gradient.addColorStop(1, "#bcd4ef");
      pen.fillStyle = gradient;
      pen.fillRect(point.x - h * 3, point.y - h, h * 6, u - point.y + h * 2);
    }
    pen.fillStyle = "rgba(170,200,235,0.5)";
    for (let i = 0; i < 6; i++) {
      const point = n(0.15 + ((i * 0.37) % 0.8), ((i * 0.61) % 1.6) - 0.8);
      pen.beginPath();
      pen.arc(point.x, point.y, h * 0.03, 0, Math.PI * 2);
      pen.fill();
    }
    pen.restore();
    {
      const L = p * 1.32;
      const x = point2.x;
      const y = point2.y + 0.18 * h;
      pen.save();
      const gradient = pen.createRadialGradient(x - L * 0.35, y - L * 0.4, L * 0.1, x, y, L * 1.05);
      gradient.addColorStop(0, "#ffffff");
      gradient.addColorStop(0.75, "#e6f0fc");
      gradient.addColorStop(1, "#a9c3e4");
      pen.fillStyle = gradient;
      pen.strokeStyle = COLORS.ink;
      pen.lineWidth = h * 0.05;
      pen.beginPath();
      pen.ellipse(x, y, L, L * 0.82, 0, 0, Math.PI * 2);
      pen.fill();
      pen.stroke();
      pen.restore();
    }
    if (!l) {
      pen.fillStyle = "#1b1d24";
      const L = y ? y * p * 0.5 : 0;
      for (const R of [0.3, 0.55, 0.8]) {
        const point = n(R, 0);
        pen.beginPath();
        pen.arc(point.x + L, point.y, h * 0.075, 0, Math.PI * 2);
        pen.fill();
        pen.fillStyle = "rgba(255,255,255,0.35)";
        pen.beginPath();
        pen.arc(point.x + L - h * 0.025, point.y - h * 0.025, h * 0.022, 0, Math.PI * 2);
        pen.fill();
        pen.fillStyle = "#1b1d24";
      }
      pen.beginPath();
      pen.arc(point2.x + L, point2.y + 0.2 * h, h * 0.075, 0, Math.PI * 2);
      pen.fill();
    }
    {
      const L = Math.sin(g / 230) * 0.12 * h;
      const R = point.y + 0.1 * h;
      pen.save();
      pen.lineCap = "round";
      pen.strokeStyle = COLORS.ink;
      pen.lineWidth = h * 0.3;
      SWB.engine.line(pen, point.x - 0.36 * h, R, point.x + 0.36 * h, R);
      pen.strokeStyle = "#d6322a";
      pen.lineWidth = h * 0.22;
      SWB.engine.line(pen, point.x - 0.36 * h, R, point.x + 0.36 * h, R);
      const I = point.x + (y ? -y : 1) * 0.22 * h;
      const E = [
        I,
        R,
        I + (y ? -y : 1) * 0.3 * h + L,
        R + 0.5 * h,
        I + (y ? -y : 1) * 0.55 * h + L * 1.6,
        R + 0.95 * h,
      ];
      pen.strokeStyle = COLORS.ink;
      pen.lineWidth = h * 0.24;
      SWB.engine.line(pen, ...E);
      pen.strokeStyle = "#d6322a";
      pen.lineWidth = h * 0.16;
      SWB.engine.line(pen, ...E);
      pen.strokeStyle = "#2fa36b";
      pen.lineWidth = h * 0.16;
      pen.lineCap = "butt";
      for (const D of [0.35, 0.7]) {
        const lerp2 = lerp(E[2], E[4], D - 0.3);
        const lerp3 = lerp(E[3], E[5], D - 0.3);
        SWB.engine.line(pen, lerp2 - h * 0.04, lerp3 - h * 0.05, lerp2 + h * 0.04, lerp3 + h * 0.05);
      }
      pen.strokeStyle = "#2fa36b";
      pen.lineWidth = h * 0.06;
      for (const D of [-0.2, 0.05, 0.28])
        SWB.engine.line(pen, point.x + D * h, R - 0.09 * h, point.x + D * h, R + 0.09 * h);
      pen.restore();
    }
    return;
  }
  if (A === "nut") {
    pen.save();
    clipTorso(pen);
    {
      const gradient = pen.createLinearGradient(point.x - p, 0, point.x + p * 1.2, 0);
      gradient.addColorStop(0, SWB.engine.shade(t.top, 1.25));
      gradient.addColorStop(0.6, t.top);
      gradient.addColorStop(1, SWB.engine.shade(t.top, 0.7));
      pen.fillStyle = gradient;
      pen.fillRect(point.x - h * 3, point.y - h, h * 6, u - point.y + h * 2);
    }
    if (!l) {
      for (let i = 0; i < 4; i++) {
        const E = 0.2 + i * 0.17;
        const point = n(E, -0.62);
        const point2 = n(E, 0.62);
        pen.strokeStyle = "#7a5410";
        pen.lineWidth = h * 0.1;
        SWB.engine.line(pen, point.x, point.y, point2.x, point2.y);
        pen.strokeStyle = "#f2c14e";
        pen.lineWidth = h * 0.06;
        SWB.engine.line(pen, point.x, point.y, point2.x, point2.y);
        pen.fillStyle = "#ffe9a3";
        for (const $ of [point, point2]) {
          pen.beginPath();
          pen.arc($.x, $.y, h * 0.055, 0, Math.PI * 2);
          pen.fill();
        }
      }
      const point = n(0.1, 0);
      const point2 = n(0.95, 0);
      pen.strokeStyle = "#f2c14e";
      pen.lineWidth = h * 0.04;
      SWB.engine.line(pen, point.x, point.y, point2.x, point2.y);
    }
    pen.restore();
    if (!y)
      for (const side of [-1, 1]) {
        const x = point.x + side * (c + 0.05 * h);
        const y = point.y + 0.1 * h;
        pen.save();
        pen.fillStyle = "#f2c14e";
        pen.strokeStyle = COLORS.ink;
        pen.lineWidth = h * 0.035;
        pen.beginPath();
        pen.ellipse(x, y, 0.24 * h, 0.1 * h, side * 0.25, 0, Math.PI * 2);
        pen.fill();
        pen.stroke();
        pen.strokeStyle = "#e0a92e";
        pen.lineWidth = h * 0.035;
        for (let E = -3; E <= 3; E++) {
          const D = x + E * 0.06 * h;
          const O = Math.sin(g / 200 + E) * 0.02 * h;
          SWB.engine.line(pen, D, y + 0.06 * h, D + O, y + 0.24 * h);
        }
        pen.restore();
      }
    k("#f4f4f0", "#f2c14e");
    x("#15171d", "#f2c14e");
    return;
  }
  if (A === "ugly") {
    pen.save();
    clipTorso(pen);
    const x = point.x - h * 3;
    const width = h * 6;
    pen.fillStyle = t.top;
    pen.fillRect(x, point.y - h, width, u - point.y + h * 2);
    const I = (E, height, color, color2) => {
      const point = n(E, 0);
      const F = point.y;
      pen.fillStyle = color;
      pen.fillRect(x, F - height / 2, width, height);
      pen.fillStyle = color2;
      const V = 18;
      const U = width / V;
      pen.beginPath();
      for (let i = 0; i < V; i++) {
        pen.moveTo(x + i * U, F + height * 0.3);
        pen.lineTo(x + (i + 0.5) * U, F - height * 0.3);
        pen.lineTo(x + (i + 1) * U, F + height * 0.3);
      }
      pen.fill();
    };
    I(0.2, h * 0.26, "#c81e3a", "#ffffff");
    I(0.88, h * 0.24, "#c81e3a", "#ffffff");
    pen.fillStyle = "#ffffff";
    for (let i = 0; i < 9; i++) {
      const point = n(0.36 + (i % 3) * 0.15, ((i * 0.37) % 1.6) - 0.8);
      const O = h * 0.07;
      pen.save();
      pen.translate(point.x, point.y);
      pen.strokeStyle = "#ffffff";
      pen.lineWidth = Math.max(1, h * 0.025);
      for (let $ = 0; $ < 3; $++) {
        pen.rotate(Math.PI / 3);
        SWB.engine.line(pen, -O, 0, O, 0);
      }
      pen.restore();
    }
    if (S) {
      const point = n(0.55, 0);
      const D = h * 0.32;
      pen.fillStyle = "#0f5a2a";
      pen.strokeStyle = "#ffffff";
      pen.lineWidth = Math.max(1, h * 0.025);
      pen.beginPath();
      pen.moveTo(point.x, point.y - D);
      pen.lineTo(point.x + D * 0.7, point.y + D * 0.6);
      pen.lineTo(point.x - D * 0.7, point.y + D * 0.6);
      pen.closePath();
      pen.fill();
      pen.stroke();
      SWB.render.star(pen, point.x, point.y - D, D * 0.22, "#ffd23f", 0);
      const O = ["#ff3d3d", "#ffd23f", "#4fc3ff"];
      [
        [-0.25, 0.1],
        [0.2, 0.25],
        [0, -0.25],
        [-0.05, 0.4],
      ].forEach(([$, G], index) => {
        pen.fillStyle = (g / 400 + index) % 2 < 1 ? O[index % 3] : "#ffffff";
        pen.beginPath();
        pen.arc(point.x + $ * D, point.y + G * D, h * 0.04, 0, Math.PI * 2);
        pen.fill();
      });
    }
    pen.restore();
    return;
  }
};

SWB.render.drawHalloweenOutfit = function (pen, t, s, n, a, l) {
  const { neck: point, hip: point2, cbx: f, bot: u, hw: p, sw2: c, u: h, t: g, front: b, SV: y, YAW: v } = s;
  const A = t.hk;
  const S = b && !y;
  const P = (color, color2, color3) => {
    const gradient = pen.createLinearGradient(point.x - p * 1.2, 0, point.x + p * 1.2, 0);
    gradient.addColorStop(0, color);
    gradient.addColorStop(0.55, color2);
    gradient.addColorStop(1, color3);
    pen.fillStyle = gradient;
    pen.fillRect(point.x - h * 3, point.y - h, h * 6, u - point.y + h * 3);
  };
  const x = (color, L, R, I, E) => {
    const x = lerp(point.x, f, 0.98) - p * 1.08;
    const O = lerp(point.x, f, 0.98) + p * 1.08;
    const y = u - 0.04 * h;
    pen.save();
    pen.fillStyle = color;
    pen.strokeStyle = E || COLORS.ink;
    pen.lineWidth = h * 0.035;
    pen.beginPath();
    pen.moveTo(x, y);
    for (let i = 0; i < L; i++) {
      const lerp2 = lerp(x, O, (i + 0.5) / L);
      const lerp3 = lerp(x, O, (i + 1) / L);
      const U = R * (0.6 + 0.4 * Math.sin(i * 2.3 + 1));
      const K = Math.sin(g / (I || 260) + i) * 0.06 * h;
      pen.lineTo(lerp2 + K, y + U);
      pen.lineTo(lerp3, y);
    }
    pen.closePath();
    pen.fill();
    pen.stroke();
    pen.restore();
  };
  if (A === "vamp") {
    for (const k of y ? [-y] : [-1, 1]) {
      pen.save();
      pen.strokeStyle = COLORS.ink;
      pen.lineWidth = h * 0.04;
      const x = point.x + k * 0.12 * h;
      const y = point.y + 0.05 * h;
      pen.fillStyle = "#0d0d12";
      pen.beginPath();
      pen.moveTo(x, y);
      pen.lineTo(point.x + k * 0.85 * h, point.y - 0.35 * h);
      pen.lineTo(point.x + k * 0.95 * h, point.y - 1.15 * h);
      pen.lineTo(point.x + k * 0.55 * h, point.y - 0.85 * h);
      pen.lineTo(point.x + k * 0.35 * h, point.y - 1.2 * h);
      pen.quadraticCurveTo(point.x + k * 0.3 * h, point.y - 0.4 * h, x, y);
      pen.closePath();
      pen.fill();
      pen.stroke();
      if (!l) {
        pen.fillStyle = "#a80d18";
        pen.beginPath();
        pen.moveTo(x + k * 0.06 * h, y - 0.05 * h);
        pen.lineTo(point.x + k * 0.75 * h, point.y - 0.38 * h);
        pen.lineTo(point.x + k * 0.82 * h, point.y - 1 * h);
        pen.lineTo(point.x + k * 0.5 * h, point.y - 0.78 * h);
        pen.quadraticCurveTo(point.x + k * 0.36 * h, point.y - 0.35 * h, x + k * 0.06 * h, y - 0.05 * h);
        pen.closePath();
        pen.fill();
      }
      pen.restore();
    }
    pen.save();
    clipTorso(pen);
    P("#2a2d36", "#111216", "#050507");
    if (S) {
      const point = n(0.06, -0.38);
      const point2 = n(0.92, -0.32);
      const point3 = n(0.92, 0.32);
      const point4 = n(0.06, 0.38);
      const gradient = pen.createLinearGradient(point.x, 0, point3.x, 0);
      gradient.addColorStop(0, "#c81e2e");
      gradient.addColorStop(1, "#6a0a14");
      pen.fillStyle = gradient;
      pen.beginPath();
      pen.moveTo(point.x, point.y);
      pen.lineTo(point2.x, point2.y);
      pen.lineTo(point3.x, point3.y);
      pen.lineTo(point4.x, point4.y);
      pen.closePath();
      pen.fill();
      pen.fillStyle = "#f2c14e";
      for (const D of [0.4, 0.55, 0.7, 0.85]) {
        const point = n(D, 0);
        pen.beginPath();
        pen.arc(point.x, point.y, h * 0.04, 0, Math.PI * 2);
        pen.fill();
      }
      pen.strokeStyle = "rgba(255,255,255,0.12)";
      pen.lineWidth = h * 0.03;
      for (const side of [-1, 1]) {
        const point = n(0.1, side * 0.42);
        const point2 = n(0.95, side * 0.38);
        SWB.engine.line(pen, point.x, point.y, point2.x, point2.y);
      }
    }
    pen.restore();
    x("#111216", 4, 0.55 * h, 340);
    if (S) {
      pen.save();
      pen.fillStyle = "#f4f4f0";
      pen.strokeStyle = COLORS.ink;
      pen.lineWidth = h * 0.03;
      for (let i = 0; i < 3; i++) {
        const R = point.y + 0.12 * h + i * 0.13 * h;
        pen.beginPath();
        pen.moveTo(point.x, R - 0.06 * h);
        pen.quadraticCurveTo(point.x - 0.22 * h, R + 0.05 * h, point.x, R + 0.12 * h);
        pen.quadraticCurveTo(point.x + 0.22 * h, R + 0.05 * h, point.x, R - 0.06 * h);
        pen.fill();
        pen.stroke();
      }
      pen.strokeStyle = "#c99a2e";
      pen.lineWidth = h * 0.03;
      pen.beginPath();
      pen.moveTo(point.x - 0.25 * h, point.y + 0.08 * h);
      pen.quadraticCurveTo(point.x, point.y + 0.7 * h, point.x + 0.25 * h, point.y + 0.08 * h);
      pen.stroke();
      const k = 0.5 + 0.5 * Math.sin(g / 300);
      pen.fillStyle = "#f2c14e";
      pen.beginPath();
      pen.arc(point.x, point.y + 0.6 * h, h * 0.1, 0, Math.PI * 2);
      pen.fill();
      pen.stroke();
      pen.shadowColor = "#ff2d3d";
      pen.shadowBlur = h * 0.3 * k;
      pen.fillStyle = "#d0102a";
      pen.beginPath();
      pen.arc(point.x, point.y + 0.6 * h, h * 0.055, 0, Math.PI * 2);
      pen.fill();
      pen.restore();
    }
    return;
  }
  if (A === "scare") {
    pen.save();
    clipTorso(pen);
    P("#c9a46a", "#a8834a", "#7d5f31");
    pen.strokeStyle = "rgba(80,55,20,0.35)";
    pen.lineWidth = Math.max(1, h * 0.02);
    for (let L = -8; L <= 8; L++) {
      SWB.engine.line(pen, point.x + L * h * 0.12, point.y - h, point.x + L * h * 0.12 + h * 0.3, u + h);
      SWB.engine.line(pen, point.x - h * 2, point.y + L * h * 0.14 + h, point.x + h * 2, point.y + L * h * 0.14 + h);
    }
    if (!y)
      for (const [L, R, color, E] of S
        ? [
            [0.3, -0.45, "#6f8f3a", 0.3],
            [0.62, 0.4, "#b5452f", 0.26],
            [0.82, -0.2, "#4f6fa0", 0.24],
          ]
        : [[0.46, 0.1, "#b5452f", 0.62]]) {
        const point = n(L, R);
        pen.fillStyle = color;
        pen.fillRect(point.x - (E * h) / 2, point.y - (E * h) / 2, E * h, E * h * 0.9);
        pen.strokeStyle = "#f2e6c8";
        pen.lineWidth = Math.max(1, h * 0.025);
        pen.setLineDash([h * 0.05, h * 0.04]);
        pen.strokeRect(
          point.x - (E * h) / 2 + h * 0.03,
          point.y - (E * h) / 2 + h * 0.03,
          E * h - h * 0.06,
          E * h * 0.9 - h * 0.06,
        );
        pen.setLineDash([]);
      }
    pen.restore();
    const k = (L, R, I, E, D) => {
      pen.save();
      pen.strokeStyle = "#e8c25a";
      pen.lineWidth = Math.max(1, h * 0.035);
      for (let i = 0; i < E; i++) {
        const $ = I + (i - E / 2) * 0.25 + Math.sin(g / 300 + i) * 0.08;
        const G = D * (0.7 + (0.3 * ((i * 37) % 7)) / 7);
        SWB.engine.line(
          pen,
          L + (i - E / 2) * h * 0.04,
          R,
          L + (i - E / 2) * h * 0.04 + Math.cos($) * G,
          R + Math.sin($) * G,
        );
      }
      pen.restore();
    };
    for (let i = 0; i < 6; i++) {
      const R = (i + 0.5) / 6;
      const lerp2 = lerp(lerp(point.x, f, 0.98) - p, lerp(point.x, f, 0.98) + p, R);
      k(lerp2, u - 0.02 * h, Math.PI / 2, 3, h * 0.3);
    }
    if (!l) {
      k(point.x, point.y + 0.08 * h, -Math.PI / 2, 7, h * 0.22);
    }
    {
      const L = point2.y - 0.12 * h;
      pen.save();
      pen.strokeStyle = "#7a5a2a";
      pen.lineWidth = h * 0.09;
      SWB.engine.line(pen, point2.x - p * 1.02, L, point2.x + p * 1.02, L);
      pen.strokeStyle = "rgba(0,0,0,0.3)";
      pen.lineWidth = Math.max(1, h * 0.02);
      for (let i = 0; i < 9; i++) {
        const lerp2 = lerp(point2.x - p, point2.x + p, i / 8);
        SWB.engine.line(pen, lerp2 - h * 0.03, L - h * 0.04, lerp2 + h * 0.03, L + h * 0.04);
      }
      if (!l) {
        pen.strokeStyle = "#7a5a2a";
        pen.lineWidth = h * 0.06;
        const R = Math.sin(g / 250) * h * 0.05;
        SWB.engine.line(pen, point2.x + p * 0.4, L, point2.x + p * 0.5 + R, L + h * 0.4);
        SWB.engine.line(pen, point2.x + p * 0.4, L, point2.x + p * 0.25 + R, L + h * 0.38);
      }
      pen.restore();
    }
    a((limb) => {
      pen.save();
      pen.fillStyle = "#b5452f";
      const point = { x: lerp(limb.kx, limb.fx, 0.2), y: lerp(limb.ky, limb.fy, 0.2) };
      pen.fillRect(point.x - h * 0.1, point.y - h * 0.08, h * 0.2, h * 0.18);
      pen.restore();
    });
    return;
  }
  if (A === "ghost") {
    pen.save();
    clipTorso(pen);
    const gradient = pen.createLinearGradient(0, point.y, 0, u);
    gradient.addColorStop(0, "rgba(235,245,255,0.85)");
    gradient.addColorStop(0.7, "rgba(200,225,255,0.55)");
    gradient.addColorStop(1, "rgba(180,210,255,0.15)");
    pen.globalCompositeOperation = "source-over";
    pen.fillStyle = gradient;
    pen.fillRect(point.x - h * 3, point.y - h, h * 6, u - point.y + h * 3);
    pen.strokeStyle = "rgba(150,180,220,0.4)";
    pen.lineWidth = Math.max(1, h * 0.03);
    for (const L of [-0.5, 0, 0.5]) {
      pen.beginPath();
      for (let i = 0; i <= 8; i++) {
        const point = n(0.1 + i * 0.1, L + Math.sin(i + g / 500) * 0.05);
        if (i) {
          pen.lineTo(point.x, point.y);
        } else {
          pen.moveTo(point.x, point.y);
        }
      }
      pen.stroke();
    }
    pen.restore();
    x("rgba(200,225,255,0.4)", 7, 0.45 * h, 200, "rgba(160,190,230,0.6)");
    if (!y) {
      pen.save();
      pen.strokeStyle = "#8a919c";
      pen.lineWidth = Math.max(1.2, h * 0.04);
      const point = n(0.2, -0.9);
      const point2 = n(0.7, 0.9);
      const I = 9;
      for (let i = 0; i < I; i++) {
        const D = i / I;
        const lerp2 = lerp(point.x, point2.x, D);
        const y = lerp(point.y, point2.y, D) + Math.sin(D * Math.PI) * h * 0.15;
        pen.beginPath();
        pen.ellipse(lerp2, y, h * 0.07, h * 0.045, i % 2 ? 0.6 : -0.9, 0, Math.PI * 2);
        pen.stroke();
      }
      pen.fillStyle = "#5a6170";
      pen.strokeStyle = COLORS.ink;
      pen.lineWidth = h * 0.03;
      pen.fillRect(point2.x - h * 0.1, point2.y - h * 0.05, h * 0.2, h * 0.24);
      pen.strokeRect(point2.x - h * 0.1, point2.y - h * 0.05, h * 0.2, h * 0.24);
      pen.restore();
    }
    return;
  }
  if (A === "mummy") {
    pen.save();
    clipTorso(pen);
    P("#efe6c8", "#d9cfb0", "#a89d7c");
    pen.strokeStyle = "rgba(110,95,60,0.55)";
    pen.lineWidth = Math.max(1, h * 0.03);
    for (let k = -2; k < 14; k++) {
      const L = point.y + k * h * 0.17;
      const R = k % 2 ? 1 : -1;
      SWB.engine.line(pen, point.x - h * 1.5, L + R * h * 0.12, point.x + h * 1.5, L - R * h * 0.12);
    }
    pen.fillStyle = "rgba(120,100,60,0.18)";
    for (let i = 0; i < 5; i++) {
      const point = n(0.15 + i * 0.18, ((i * 0.71) % 1.4) - 0.7);
      pen.beginPath();
      pen.ellipse(point.x, point.y, h * 0.12, h * 0.06, 0.4, 0, Math.PI * 2);
      pen.fill();
    }
    pen.restore();
    if (!l) {
      const point = n(0.75, 0.9);
      const L = Math.sin(g / 240) * 0.15 * h;
      pen.save();
      pen.fillStyle = "#d9cfb0";
      pen.strokeStyle = "rgba(110,95,60,0.8)";
      pen.lineWidth = h * 0.03;
      pen.beginPath();
      pen.moveTo(point.x, point.y);
      pen.quadraticCurveTo(point.x + 0.3 * h + L, point.y + 0.3 * h, point.x + 0.2 * h + L * 1.5, point.y + 0.75 * h);
      pen.lineTo(point.x + 0.05 * h + L * 1.5, point.y + 0.72 * h);
      pen.quadraticCurveTo(point.x + 0.12 * h + L, point.y + 0.3 * h, point.x - 0.12 * h, point.y + 0.06 * h);
      pen.closePath();
      pen.fill();
      pen.stroke();
      pen.restore();
    }
    a((limb) => {
      pen.save();
      pen.strokeStyle = "rgba(110,95,60,0.6)";
      pen.lineWidth = Math.max(1, h * 0.03);
      for (let i = 1; i < 6; i++) {
        const R = i / 6;
        const lerp2 = lerp(limb.kx, limb.fx, R);
        const lerp3 = lerp(limb.ky, limb.fy, R);
        SWB.engine.line(pen, lerp2 - h * 0.12, lerp3 - h * 0.05, lerp2 + h * 0.12, lerp3 + h * 0.05);
      }
      pen.restore();
    });
    return;
  }
  if (A === "witch") {
    pen.save();
    clipTorso(pen);
    P("#4a2a72", "#2e1650", "#160a28");
    pen.fillStyle = "rgba(255,230,140,0.85)";
    for (let i = 0; i < 7; i++) {
      const point = n(0.15 + ((i * 0.13) % 0.8), ((i * 0.53) % 1.6) - 0.8);
      const alpha = 0.5 + 0.5 * Math.sin(g / 300 + i * 1.7);
      pen.globalAlpha = alpha;
      SWB.render.star(pen, point.x, point.y, h * 0.07, "#ffe68a", 0);
    }
    pen.globalAlpha = 1;
    pen.restore();
    x("#2e1650", 9, 0.3 * h, 300);
    {
      const k = point2.y - 0.12 * h;
      pen.save();
      pen.fillStyle = "#15171d";
      pen.fillRect(point2.x - p * 1.02, k - 0.07 * h, p * 2.04, 0.14 * h);
      if (!l) {
        pen.strokeStyle = "#f2c14e";
        pen.lineWidth = h * 0.04;
        pen.strokeRect(point2.x - 0.12 * h, k - 0.1 * h, 0.24 * h, 0.2 * h);
      }
      pen.restore();
    }
    return;
  }
  if (A === "joker") {
    pen.save();
    clipTorso(pen);
    const k = point.x - h * 2;
    const L = point.y - h * 0.2;
    const R = h * 0.36;
    const I = h * 0.44;
    for (let D = -6; D < 7; D++)
      for (let i = 0; i < 9; i++) {
        const x = point.x + D * R + ((i % 2) * R) / 2;
        const y = L + (i * I) / 2;
        pen.fillStyle = (D + i * 7) % 2 ? "#c4102a" : "#121216";
        pen.beginPath();
        pen.moveTo(x, y - I / 2);
        pen.lineTo(x + R / 2, y);
        pen.lineTo(x, y + I / 2);
        pen.lineTo(x - R / 2, y);
        pen.closePath();
        pen.fill();
      }
    const E = ((g / 1600) % 1.8) - 0.4;
    pen.strokeStyle = "#f2c14e";
    pen.lineWidth = Math.max(1, h * 0.025);
    for (let D = -6; D < 7; D++) {
      SWB.engine.line(pen, point.x + D * R - h * 2, L - h * 2 * 1.22, point.x + D * R + h * 2, L + h * 2 * 1.22);
      SWB.engine.line(pen, point.x + D * R + h * 2, L - h * 2 * 1.22, point.x + D * R - h * 2, L + h * 2 * 1.22);
    }
    {
      const lerp2 = lerp(point.x - p * 1.5, point.x + p * 1.5, E);
      const gradient = pen.createLinearGradient(lerp2 - h * 0.4, 0, lerp2 + h * 0.4, 0);
      gradient.addColorStop(0, "rgba(255,240,180,0)");
      gradient.addColorStop(0.5, "rgba(255,240,180,0.55)");
      gradient.addColorStop(1, "rgba(255,240,180,0)");
      pen.fillStyle = gradient;
      pen.fillRect(point.x - h * 3, point.y - h, h * 6, h * 6);
    }
    if (S) {
      const point = n(0.5, 0);
      pen.save();
      pen.shadowColor = "#ff2d4d";
      pen.shadowBlur = h * 0.4 * (0.6 + 0.4 * Math.sin(g / 220));
      pen.fillStyle = "#ffffff";
      pen.font = `700 ${Math.round(h * 0.5)}px serif`;
      pen.textAlign = "center";
      pen.textBaseline = "middle";
      pen.fillText("♠", point.x, point.y);
      pen.restore();
    }
    pen.restore();
    {
      const O = lerp(point.x, f, 0.98) - p * 1.1;
      const $ = lerp(point.x, f, 0.98) + p * 1.1;
      const y = u - 0.04 * h;
      pen.save();
      pen.strokeStyle = COLORS.ink;
      pen.lineWidth = h * 0.035;
      for (let i = 0; i < 5; i++) {
        const lerp2 = lerp(O, $, i / 5);
        const lerp3 = lerp(O, $, (i + 1) / 5);
        const x = (lerp2 + lerp3) / 2 + Math.sin(g / 200 + i) * h * 0.05;
        const y2 = y + 0.42 * h;
        pen.fillStyle = i % 2 ? "#121216" : "#c4102a";
        pen.beginPath();
        pen.moveTo(lerp2, y);
        pen.lineTo(x, y2);
        pen.lineTo(lerp3, y);
        pen.closePath();
        pen.fill();
        pen.stroke();
        pen.fillStyle = "#f2c14e";
        pen.beginPath();
        pen.arc(x, y2 + h * 0.05, h * 0.065, 0, Math.PI * 2);
        pen.fill();
        pen.stroke();
      }
      pen.restore();
    }
    if (!y) {
      pen.save();
      const D = 12;
      pen.fillStyle = "#f7f7f2";
      pen.strokeStyle = COLORS.ink;
      pen.lineWidth = h * 0.03;
      pen.beginPath();
      for (let i = 0; i <= D; i++) {
        const $ = Math.PI + (i / D) * Math.PI;
        const G = (i % 2 ? 0.55 : 0.42) * h;
        const x = point.x + Math.cos($) * G * 1.15;
        const y = point.y + 0.08 * h - Math.sin($) * G * 0.42;
        if (i) {
          pen.lineTo(x, y);
        } else {
          pen.moveTo(x, y);
        }
      }
      for (let O = D; O >= 0; O--) {
        const $ = Math.PI + (O / D) * Math.PI;
        pen.lineTo(point.x + Math.cos($) * 0.2 * h, point.y + 0.02 * h - Math.sin($) * 0.06 * h);
      }
      pen.closePath();
      pen.fill();
      pen.stroke();
      pen.strokeStyle = "rgba(0,0,0,0.25)";
      for (let i = 1; i < D; i++) {
        const $ = Math.PI + (i / D) * Math.PI;
        SWB.engine.line(
          pen,
          point.x + Math.cos($) * 0.22 * h,
          point.y + 0.02 * h - Math.sin($) * 0.06 * h,
          point.x + Math.cos($) * 0.5 * h * 1.15,
          point.y + 0.08 * h - Math.sin($) * 0.5 * h * 0.42,
        );
      }
      pen.restore();
    }
    {
      pen.save();
      pen.globalCompositeOperation = "lighter";
      const D = ["♠", "♥", "♣", "♦"];
      pen.font = `700 ${Math.round(h * 0.32)}px serif`;
      pen.textAlign = "center";
      pen.textBaseline = "middle";
      for (let i = 0; i < 4; i++) {
        const $ = (g / 1800 + i / 4) % 1;
        const G = $ * Math.PI * 2;
        const x = point2.x + Math.cos(G) * p * 1.9;
        const y = lerp(point.y, point2.y, 0.5) + Math.sin(G) * h * 0.25 - $ * h * 0.2;
        const U = Math.sin(G);
        if (!(U < -0.3)) {
          pen.globalAlpha = 0.5 + 0.4 * U;
          pen.fillStyle = i % 2 ? "#ff4d6d" : "#ffe08a";
          pen.shadowColor = pen.fillStyle;
          pen.shadowBlur = h * 0.3;
          pen.fillText(D[i], x, y);
        }
      }
      pen.restore();
    }
    a((limb, O) => {
      pen.save();
      pen.lineCap = "round";
      pen.strokeStyle = O > 0 ? "#c4102a" : "#121216";
      pen.lineWidth = h * 0.16;
      SWB.engine.line(pen, limb.kx, limb.ky, limb.fx, limb.fy);
      pen.restore();
    });
    return;
  }
  if (A === "reaper") {
    pen.save();
    clipTorso(pen);
    P("#24262e", "#0e0f13", "#030304");
    pen.strokeStyle = "rgba(255,255,255,0.06)";
    pen.lineWidth = h * 0.06;
    for (const k of [-0.6, -0.2, 0.25, 0.65]) {
      const point = n(0.1, k);
      const point2 = n(1, k * 1.3);
      SWB.engine.line(pen, point.x, point.y, point2.x, point2.y);
    }
    pen.restore();
    x("#0e0f13", 8, 0.6 * h, 180);
    {
      pen.save();
      const k = u + 0.5 * h;
      for (let i = 0; i < 9; i++) {
        const R = (g / 1400 + i / 9) % 1;
        const I = lerp(point.x - p * 1.6, point.x + p * 1.6, (i * 0.37) % 1) + Math.sin(g / 500 + i) * h * 0.2;
        const E = k - R * h * 0.8;
        const D = h * (0.25 + R * 0.45);
        const gradient = pen.createRadialGradient(I, E, 0, I, E, D);
        gradient.addColorStop(0, `rgba(20,22,28,${0.55 * (1 - R)})`);
        gradient.addColorStop(1, "rgba(20,22,28,0)");
        pen.fillStyle = gradient;
        pen.fillRect(I - D, E - D, D * 2, D * 2);
      }
      pen.restore();
    }
    {
      const k = point2.y - 0.12 * h;
      pen.save();
      pen.fillStyle = "#2a1d10";
      pen.fillRect(point2.x - p * 1.02, k - 0.06 * h, p * 2.04, 0.12 * h);
      if (!l) {
        const L = 0.5 + 0.5 * Math.sin(g / 260);
        pen.shadowColor = "#5cff9d";
        pen.shadowBlur = h * 0.4 * L;
        pen.fillStyle = "#5cff9d";
        pen.font = `700 ${Math.round(h * 0.16)}px serif`;
        pen.textAlign = "center";
        pen.textBaseline = "middle";
        pen.fillText("ᛟ ᚦ ᛗ", point2.x, k + h * 0.005);
      }
      pen.restore();
    }
    if (S) {
      pen.save();
      pen.strokeStyle = "#d8d4c8";
      pen.lineWidth = h * 0.035;
      for (let i = 0; i < 4; i++) {
        const point = n(0.16 + i * 0.1, 0);
        SWB.engine.line(pen, point.x - h * 0.14, point.y, point.x + h * 0.14, point.y);
      }
      pen.restore();
    }
    return;
  }
};
