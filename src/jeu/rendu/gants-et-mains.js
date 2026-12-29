/* Gants, mains et poings */

SWB.render.drawGlove = function (pen, t, s, n, glove, l = 0, alpha = 1) {
  pen.save();
  pen.globalAlpha *= alpha;
  if (l > 0) {
    pen.shadowColor = COLORS.gold;
    pen.shadowBlur = 6 + l * 22;
  }
  pen.fillStyle = glove;
  SWB.engine.circle(pen, t, s, n);
  pen.fill();
  pen.shadowBlur = 0;
  pen.strokeStyle = COLORS.ink;
  pen.lineWidth = Math.max(1.5, n * 0.16);
  pen.stroke();
  pen.fillStyle = "rgba(255,255,255,0.28)";
  SWB.engine.circle(pen, t - n * 0.3, s - n * 0.35, n * 0.28);
  pen.fill();
  pen.restore();
};

SWB.render.drawHandShape = function (pen, point, angle, n, look, l, pose, gloves) {
  const skinHead = look.skinHead || DEFAULT_SKIN;
  const u = n / 0.44;
  const p = Math.cos(angle);
  const c = Math.sin(angle);
  const h = -c * l;
  const g = p * l;
  const b = (R, I) => ({ x: point.x + p * R * u + h * I * u, y: point.y + c * R * u + g * I * u });
  pen.save();
  pen.lineCap = "round";
  pen.lineJoin = "round";
  if (gloves) {
    pen.strokeStyle = COLORS.ink;
    pen.lineWidth = 0.2 * u + 2;
    const point = b(-0.12, 0);
    const point2 = b(0.04, 0);
    SWB.engine.line(pen, point.x, point.y, point2.x, point2.y);
    pen.strokeStyle = gloves;
    pen.lineWidth = 0.2 * u;
    SWB.engine.line(pen, point.x, point.y, point2.x, point2.y);
  }
  const y = (R, I, E, D = 0.075) => {
    const point = b(0.3, R);
    const point2 = I > 0.25 ? b(0.3 + I * 0.55, R + E * 0.4) : b(0.3 + I * 0.6, R);
    const point3 = I > 0.25 ? b(0.3 + I * (E ? 0.75 : 1), R + E) : b(0.3 + I, R);
    pen.strokeStyle = COLORS.ink;
    pen.lineWidth = D * u * 2 + 2.2;
    SWB.engine.line(pen, point.x, point.y, point2.x, point2.y, point3.x, point3.y);
    pen.strokeStyle = skinHead;
    pen.lineWidth = D * u * 2;
    SWB.engine.line(pen, point.x, point.y, point2.x, point2.y, point3.x, point3.y);
  };
  const v = {
    poing: [0.12, 0.12, 0.12, 0.12],
    ouverte: [0.34, 0.38, 0.36, 0.3],
    plate: [0.36, 0.4, 0.38, 0.32],
    index: [0.4, 0.12, 0.12, 0.1],
    v: [0.38, 0.4, 0.12, 0.1],
    pouce: [0.12, 0.12, 0.12, 0.1],
    L: [0.56, 0.12, 0.12, 0.1],
    griffe: [0.3, 0.32, 0.3, 0.26],
  }[pose] || [0.12, 0.12, 0.12, 0.12];
  const A = pose === "ouverte" ? 0.09 : pose === "v" ? 0.12 : pose === "griffe" ? 0.07 : 0.055;
  const S = pose === "griffe" ? -0.12 : 0;
  const P = [0.13, 0.045, -0.045, -0.13].map((R, index) => R * (A / 0.055) * (index < 2 && pose === "v", 1));
  for (let i = 3; i >= 0; i--) y(P[i], v[i], S);
  pen.fillStyle = gloves && isPlainGlove(look) ? gloves : skinHead;
  pen.strokeStyle = COLORS.ink;
  pen.lineWidth = Math.max(1.5, 0.05 * u);
  const point2 = b(0.17, 0);
  pen.beginPath();
  pen.ellipse(point2.x, point2.y, 0.2 * u, 0.17 * u, angle, 0, Math.PI * 2);
  pen.fill();
  pen.stroke();
  const k =
    pose === "pouce" ? 0.34 : pose === "L" ? 0.4 : pose === "poing" || pose === "index" || pose === "v" ? 0.16 : 0.24;
  const L = pose === "pouce" || pose === "L" ? 1 : pose === "plate" ? 0.35 : 0.65;
  {
    const point = b(0.1, 0.12);
    const point2 = { x: point.x + (p * (1 - L) + h * L) * k * u, y: point.y + (c * (1 - L) + g * L) * k * u };
    pen.strokeStyle = COLORS.ink;
    pen.lineWidth = 0.17 * u + 2.2;
    SWB.engine.line(pen, point.x, point.y, point2.x, point2.y);
    pen.strokeStyle = skinHead;
    pen.lineWidth = 0.17 * u;
    SWB.engine.line(pen, point.x, point.y, point2.x, point2.y);
  }
  if (pose === "poing" || pose === "index" || pose === "v" || pose === "pouce" || pose === "L") {
    pen.strokeStyle = "rgba(0,0,0,0.35)";
    pen.lineWidth = Math.max(1, 0.03 * u);
    for (const R of [0.09, 0, -0.09]) {
      const point = b(0.3, R - 0.04);
      const point2 = b(0.3, R + 0.04);
      SWB.engine.line(pen, point.x, point.y, point2.x, point2.y);
    }
  }
  pen.restore();
};

SWB.render.armIK = function (point, point2, point3, n, point4, point5, r, d, f, emoteHand) {
  let p = { x: point2.x, y: point2.y };
  if (!OPEN_HANDS.has(emoteHand)) {
    const U = p.x - r;
    const K = p.y - d;
    const distance = Math.hypot(U, K);
    const H = f * 0.55;
    if (distance < H) {
      p = distance > 0.001 ? { x: r + (U * H) / distance, y: d + (K * H) / distance } : { x: r + H, y: d };
    }
  }
  const c = (point) => {
    const K = (point.y - point4.y) / (point5.y - point4.y || 1);
    if (K < 0.18 || K > 1.05) return false;
    const lerp2 = lerp(point4.x, point5.x, K);
    return Math.abs(point.x - lerp2) < 0.24 * n;
  };
  const distance = Math.hypot(point3.x - point.x, point3.y - point.y);
  const distance2 = Math.hypot(p.x - point3.x, p.y - point3.y);
  const b = distance > 1.05 * n || distance2 > 1.1 * n;
  const y = c(point3);
  if (!b && !y) return { gl: p, el: point3 };
  const v = clamp(distance, 0.5 * n, UPPER_ARM_LENGTH * n * 1.2);
  const A = clamp(distance2, 0.3 * n, FOREARM_LENGTH * n * 1.25);
  let S = p.x - point.x;
  let P = p.y - point.y;
  let distance3 = Math.hypot(S, P) || 0.001;
  if (distance3 >= (v + A) * 0.995) {
    const U = v / (v + A);
    return { gl: p, el: { x: point.x + S * U, y: point.y + P * U } };
  }
  if (distance3 < Math.abs(v - A) + 0.05 * n) return { gl: p, el: point3 };
  const k = S / distance3;
  const L = P / distance3;
  const R = (v * v - A * A + distance3 * distance3) / (2 * distance3);
  const I = Math.sqrt(Math.max(0, v * v - R * R));
  const E = point.x + k * R;
  const D = point.y + L * R;
  const O = { x: E - L * I, y: D + k * I };
  const $ = { x: E + L * I, y: D - k * I };
  const G = (point) => Math.abs(point.x - lerp(point4.x, point5.x, (point.y - point4.y) / (point5.y - point4.y || 1)));
  let F = Math.hypot(O.x - point3.x, O.y - point3.y) <= Math.hypot($.x - point3.x, $.y - point3.y) ? O : $;
  const V = F === O ? $ : O;
  if (c(F) && (!c(V) || G(V) > G(F))) {
    F = V;
  }
  return { gl: p, el: F };
};

SWB.render.drawPhone = function (pen, point, s, n, a) {
  const l = a * 0.44;
  const r = a * 0.78;
  const angle = clamp(Math.cos(s) * 0.18, -0.2, 0.2);
  pen.save();
  pen.translate(point.x + Math.cos(s) * n * 0.35, point.y - r * 0.36);
  pen.rotate(angle);
  pen.fillStyle = "rgba(120,210,255,0.35)";
  pen.beginPath();
  if (pen.roundRect) {
    pen.roundRect(-l / 2 - a * 0.03, -r / 2 - a * 0.03, l + a * 0.06, r + a * 0.06, a * 0.08);
  } else {
    pen.rect(-l / 2, -r / 2, l, r);
  }
  pen.fill();
  pen.fillStyle = "#20232b";
  pen.strokeStyle = COLORS.ink;
  pen.lineWidth = Math.max(1.5, a * 0.04);
  pen.beginPath();
  if (pen.roundRect) {
    pen.roundRect(-l / 2, -r / 2, l, r, a * 0.07);
  } else {
    pen.rect(-l / 2, -r / 2, l, r);
  }
  pen.fill();
  pen.stroke();
  pen.fillStyle = "#3a3f4b";
  pen.beginPath();
  if (pen.roundRect) {
    pen.roundRect(-l * 0.38, -r * 0.42, l * 0.42, r * 0.26, a * 0.04);
  } else {
    pen.rect(-l * 0.38, -r * 0.42, l * 0.42, r * 0.26);
  }
  pen.fill();
  pen.fillStyle = "#0b0d12";
  for (const [f, u] of [
    [-0.24, -0.36],
    [-0.24, -0.24],
    [-0.06, -0.3],
  ]) {
    pen.beginPath();
    pen.arc(l * f, r * u, a * 0.035, 0, Math.PI * 2);
    pen.fill();
  }
  pen.fillStyle = "rgba(255,255,255,0.18)";
  pen.fillRect(l * 0.22, -r * 0.4, l * 0.08, r * 0.75);
  pen.restore();
};

SWB.render.drawEmoHand = function (pen, point, point2, n, look, l, r, d) {
  const f = ["bare", "wrap", "knuckle", "mitten", "daily", "potele"].includes(look.gtype);
  const skinHead = look.skinHead || DEFAULT_SKIN;
  const p = f ? skinHead : look.grain ? rainbow(l, r * 40) : look.gloves || "#2e6be0";
  const color = /^#[0-9a-f]{6}$/i.test(p) ? SWB.engine.shade(p, 0.78) : "rgba(0,0,0,0.3)";
  let h = false;
  if (d && d.endsWith("@up")) {
    h = true;
    d = d.slice(0, -3);
  }
  const angle = h ? -Math.PI / 2 : Math.atan2(point.y - point2.y, point.x - point2.x);
  const b = Math.cos(angle);
  const y = Math.sin(angle);
  const v = -y * r;
  const A = b * r;
  pen.save();
  pen.strokeStyle = COLORS.ink;
  pen.lineWidth = Math.max(1.5, n * 0.15);
  pen.lineJoin = "round";
  pen.lineCap = "round";
  if (!f && (look.gglow || look.grain)) {
    pen.shadowColor = p;
    pen.shadowBlur = n * 1.2;
  }
  const S = (x, y, radiusX, radiusY, angle, color) => {
    pen.fillStyle = color;
    pen.beginPath();
    pen.ellipse(x, y, radiusX, radiusY, angle, 0, Math.PI * 2);
    pen.fill();
    pen.stroke();
  };
  const P = (x, k, L, lineWidth) => {
    const x2 = point.x + b * n * 0.55 + v * x * n;
    const y2 = point.y + y * n * 0.55 + A * x * n + k;
    pen.lineWidth = lineWidth + Math.max(1.5, n * 0.15) * 2;
    pen.strokeStyle = COLORS.ink;
    pen.beginPath();
    pen.moveTo(x2, y2);
    pen.lineTo(x2 + b * L, y2 + y * L);
    pen.stroke();
    pen.lineWidth = lineWidth;
    pen.strokeStyle = p;
    pen.beginPath();
    pen.moveTo(x2, y2);
    pen.lineTo(x2 + b * L, y2 + y * L);
    pen.stroke();
    pen.strokeStyle = COLORS.ink;
    pen.lineWidth = Math.max(1.5, n * 0.15);
  };
  if (!f) {
    pen.save();
    pen.translate(point.x - b * n * 0.78, point.y - y * n * 0.78);
    pen.rotate(angle);
    pen.fillStyle = look.gloves === "#ffffff" ? "#d8dee8" : color;
    pen.beginPath();
    pen.rect(-n * 0.32, -n * 0.62, n * 0.5, n * 1.24);
    pen.fill();
    pen.stroke();
    pen.restore();
  }
  if (d === "flat") {
    S(point.x + b * n * 0.2, point.y + y * n * 0.2, n * 1.25, n * 0.5, angle, p);
    if (f) {
      pen.lineWidth = Math.max(1, n * 0.06);
      for (const x of [-0.18, 0.05, 0.28]) {
        pen.beginPath();
        pen.moveTo(point.x + b * n * 0.6 + v * x * n, point.y + y * n * 0.6 + A * x * n);
        pen.lineTo(point.x + b * n * 1.3 + v * x * n, point.y + y * n * 1.3 + A * x * n);
        pen.stroke();
      }
    }
    S(
      point.x - b * n * 0.15 + v * n * 0.5,
      point.y - y * n * 0.15 + A * n * 0.5,
      n * 0.35,
      n * 0.2,
      angle - r * 0.6,
      p,
    );
  } else if (d === "open") {
    if (f) for (const x of [-0.42, -0.14, 0.14, 0.42]) P(x, 0, n * 0.65, n * 0.26);
    S(point.x, point.y, n * 0.95, n * 0.85, angle, p);
    if (!f) {
      pen.lineWidth = Math.max(1, n * 0.07);
      pen.strokeStyle = color;
      for (const x of [-0.32, 0, 0.32]) {
        pen.beginPath();
        pen.moveTo(point.x + b * n * 0.2 + v * x * n, point.y + y * n * 0.2 + A * x * n);
        pen.lineTo(point.x + b * n * 0.8 + v * x * n, point.y + y * n * 0.8 + A * x * n);
        pen.stroke();
      }
      pen.strokeStyle = COLORS.ink;
      pen.lineWidth = Math.max(1.5, n * 0.15);
    }
    S(
      point.x - b * n * 0.1 + v * n * 0.75,
      point.y - y * n * 0.1 + A * n * 0.75,
      n * 0.42,
      n * 0.24,
      angle - r * 0.9,
      p,
    );
  } else {
    if (d === "point") {
      P(-0.1, 0, n * 1.15, n * 0.34);
    }
    if (d === "two") {
      P(-0.32, 0, n * 1, n * 0.3);
      P(0.12, 0, n * 1, n * 0.3);
    }
    S(point.x, point.y, n * (f ? 0.8 : 1.02), n * (f ? 0.72 : 0.86), angle, p);
    pen.shadowBlur = 0;
    pen.lineWidth = Math.max(1, n * 0.07);
    pen.strokeStyle = f ? "rgba(0,0,0,0.35)" : color;
    pen.beginPath();
    pen.ellipse(point.x + b * n * 0.3, point.y + y * n * 0.3, n * 0.18, n * 0.62, angle, -Math.PI / 2, Math.PI / 2);
    pen.stroke();
    pen.strokeStyle = COLORS.ink;
    pen.lineWidth = Math.max(1.5, n * 0.13);
    S(
      point.x + b * n * 0.05 + v * n * 0.6,
      point.y + y * n * 0.05 + A * n * 0.6,
      n * 0.38,
      n * 0.22,
      angle + r * 0.3,
      p,
    );
    if (!f) {
      pen.fillStyle = "rgba(255,255,255,0.28)";
      pen.beginPath();
      pen.ellipse(
        point.x - b * n * 0.2 - v * n * 0.3,
        point.y - y * n * 0.2 - A * n * 0.3,
        n * 0.3,
        n * 0.18,
        angle,
        0,
        Math.PI * 2,
      );
      pen.fill();
    }
  }
  pen.restore();
};

SWB.render.drawHand = function (pen, x, s, n, look, l, r) {
  const gtype = look.gtype;
  const skinHead = look.skinHead || DEFAULT_SKIN;
  pen.save();
  pen.strokeStyle = COLORS.ink;
  pen.lineWidth = Math.max(1.5, n * 0.14);
  pen.lineJoin = "round";
  const u = (radius, color) => {
    pen.fillStyle = color;
    pen.beginPath();
    pen.arc(x, s, radius, 0, Math.PI * 2);
    pen.fill();
    pen.stroke();
  };
  const p = (c, color) => {
    pen.strokeStyle = color;
    pen.lineWidth = Math.max(1, c * 0.1);
    for (let g = -1; g <= 1; g++) {
      pen.beginPath();
      pen.arc(x + g * c * 0.42, s - c * 0.25, c * 0.2, Math.PI * 1.1, Math.PI * 1.9);
      pen.stroke();
    }
    pen.strokeStyle = COLORS.ink;
  };
  if (gtype === "bare") {
    u(n * 0.72, skinHead);
    p(n * 0.72, "rgba(0,0,0,0.35)");
  } else if (gtype === "potele") {
    const gloves = look.gloves || "#f3d6c4";
    u(n * 0.86, gloves);
    pen.fillStyle = gloves;
    for (let h = -1; h <= 1; h++) {
      pen.beginPath();
      pen.arc(x + h * n * 0.36, s - n * 0.42, n * 0.27, Math.PI, 0);
      pen.fill();
      pen.stroke();
    }
    pen.strokeStyle = "rgba(160,90,70,0.45)";
    pen.lineWidth = Math.max(1, n * 0.07);
    for (const h of [0.55, 0.75]) {
      pen.beginPath();
      pen.arc(x, s + n * h, n * 0.5, Math.PI * 0.2, Math.PI * 0.8);
      pen.stroke();
    }
    pen.fillStyle = "rgba(160,90,70,0.4)";
    for (const side of [-1, 1]) {
      pen.beginPath();
      pen.arc(x + side * n * 0.3, s - n * 0.05, n * 0.05, 0, Math.PI * 2);
      pen.fill();
    }
    pen.fillStyle = "rgba(255,140,150,0.3)";
    pen.beginPath();
    pen.arc(x, s + n * 0.1, n * 0.3, 0, Math.PI * 2);
    pen.fill();
  } else if (gtype === "stone") {
    const list = [];
    for (let i = 0; i < 9; i++) {
      const b = (i / 9) * Math.PI * 2 + 0.3;
      const y = n * (0.92 + 0.14 * Math.sin(i * 2.7 + r));
      list.push([x + Math.cos(b) * y, s + Math.sin(b) * y]);
    }
    const gradient = pen.createLinearGradient(x - n, s - n, x + n, s + n);
    gradient.addColorStop(0, "#b3ad9f");
    gradient.addColorStop(0.55, "#8a8478");
    gradient.addColorStop(1, "#5c574e");
    pen.fillStyle = gradient;
    pen.beginPath();
    list.forEach((g, index) => (index ? pen.lineTo(g[0], g[1]) : pen.moveTo(g[0], g[1])));
    pen.closePath();
    pen.fill();
    pen.lineWidth = Math.max(1.5, n * 0.12);
    pen.stroke();
    pen.strokeStyle = "rgba(40,36,30,0.7)";
    pen.lineWidth = Math.max(1, n * 0.07);
    pen.beginPath();
    pen.moveTo(x - n * 0.45, s - n * 0.35);
    pen.lineTo(x - n * 0.1, s - n * 0.05);
    pen.lineTo(x - n * 0.2, s + n * 0.4);
    pen.moveTo(x - n * 0.1, s - n * 0.05);
    pen.lineTo(x + n * 0.4, s + n * 0.1);
    pen.stroke();
    pen.fillStyle = "rgba(255,255,255,0.22)";
    pen.beginPath();
    pen.moveTo(list[5][0], list[5][1]);
    pen.lineTo(list[6][0], list[6][1]);
    pen.lineTo(x, s - n * 0.2);
    pen.closePath();
    pen.fill();
    pen.fillStyle = "#6e695e";
    for (const [g, b] of [
      [-0.6, 0.6],
      [0.55, -0.55],
    ]) {
      pen.beginPath();
      pen.arc(x + g * n, s + b * n, n * 0.09, 0, Math.PI * 2);
      pen.fill();
    }
  } else if (gtype === "knuckle") {
    u(n * 0.72, skinHead);
    pen.fillStyle = look.gloves || "#c9d3df";
    pen.lineWidth = Math.max(1, n * 0.08);
    pen.beginPath();
    if (pen.roundRect) {
      pen.roundRect(x - n * 0.75, s - n * 0.55, n * 1.5, n * 0.36, n * 0.12);
    } else {
      pen.rect(x - n * 0.75, s - n * 0.55, n * 1.5, n * 0.36);
    }
    pen.fill();
    pen.stroke();
    pen.fillStyle = "#eef3f8";
    for (let i = 0; i < 4; i++) {
      pen.beginPath();
      pen.arc(x - n * 0.54 + i * n * 0.36, s - n * 0.37, n * 0.11, 0, Math.PI * 2);
      pen.fill();
      pen.stroke();
    }
    if ((l / 600 + r) % 1 < 0.15) {
      pen.globalAlpha = 0.9;
      SWB.render.star(pen, x + n * 0.4, s - n * 0.6, n * 0.35, "#ffffff", 0);
    }
  } else if (gtype === "wrap") {
    u(n * 0.78, "#f4f4f0");
    pen.strokeStyle = "#c3ccd8";
    pen.lineWidth = Math.max(1, n * 0.09);
    pen.save();
    pen.beginPath();
    pen.arc(x, s, n * 0.76, 0, Math.PI * 2);
    pen.clip();
    for (let c = -2; c <= 2; c++) {
      pen.beginPath();
      pen.moveTo(x - n, s + c * n * 0.32 - n * 0.3);
      pen.lineTo(x + n, s + c * n * 0.32 + n * 0.3);
      pen.stroke();
    }
    pen.restore();
    pen.fillStyle = skinHead;
    pen.beginPath();
    pen.arc(x, s - n * 0.55, n * 0.32, Math.PI, 0);
    pen.fill();
  } else if (gtype === "mitten") {
    u(n * 0.8, look.gloves);
    pen.fillStyle = skinHead;
    pen.beginPath();
    pen.arc(x, s - n * 0.1, n * 0.8, Math.PI * 1.12, Math.PI * 1.88);
    pen.closePath();
    pen.fill();
    pen.stroke();
    p(n * 0.8, "rgba(0,0,0,0.3)");
  } else if (gtype === "daily") {
    u(n * 0.82, look.gloves);
    pen.setLineDash([n * 0.12, n * 0.1]);
    pen.strokeStyle = "#d9b48a";
    pen.lineWidth = Math.max(1, n * 0.06);
    pen.beginPath();
    pen.arc(x, s, n * 0.6, 0, Math.PI * 2);
    pen.stroke();
    pen.setLineDash([]);
  } else if (gtype === "oven") {
    pen.fillStyle = look.gloves;
    pen.beginPath();
    pen.ellipse(x, s, n * 1.15, n * 1, 0, 0, Math.PI * 2);
    pen.fill();
    pen.stroke();
    pen.save();
    pen.beginPath();
    pen.ellipse(x, s, n * 1.13, n * 0.98, 0, 0, Math.PI * 2);
    pen.clip();
    pen.fillStyle = "#ffffff";
    const c = n * 0.4;
    for (let h = -3; h <= 3; h++)
      for (let g = -3; g <= 3; g++) {
        if ((h + g) % 2 === 0) {
          pen.fillRect(x + h * c, s + g * c, c, c);
        }
      }
    pen.restore();
    pen.fillStyle = look.gloves;
    pen.beginPath();
    pen.ellipse(x + n * 0.95, s - n * 0.2, n * 0.35, n * 0.5, 0.4, 0, Math.PI * 2);
    pen.fill();
    pen.stroke();
  } else if (gtype === "pompom") {
    const c =
      look.outfit === "o-pompom" || look.gloves === "#d6322a" ? ["#d6322a", "#ffffff"] : [look.gloves, "#ffffff"];
    const h = Math.sin(l / 70 + r * 2);
    const g = n * 1.45;
    pen.lineCap = "round";
    for (let i = 0; i < 22; i++) {
      const y = (i / 22) * Math.PI * 2 + h * 0.12;
      const v = g * (0.75 + (0.25 * ((i * 37) % 7)) / 6);
      const A = Math.sin(l / 90 + i) * 0.12;
      pen.strokeStyle = c[i % 2];
      pen.lineWidth = Math.max(1.5, n * 0.26);
      pen.beginPath();
      pen.moveTo(x, s);
      pen.quadraticCurveTo(
        x + Math.cos(y + A) * v * 0.6,
        s + Math.sin(y + A) * v * 0.6,
        x + Math.cos(y) * v,
        s + Math.sin(y) * v,
      );
      pen.stroke();
    }
    pen.fillStyle = c[0];
    pen.beginPath();
    pen.arc(x, s, n * 0.42, 0, Math.PI * 2);
    pen.fill();
  } else if (gtype === "paw") {
    u(n * 0.86, look.gloves);
    pen.fillStyle = "rgba(255,255,255,0.25)";
    pen.beginPath();
    pen.arc(x - n * 0.3, s - n * 0.35, n * 0.2, 0, Math.PI * 2);
    pen.fill();
    pen.fillStyle = "#ffb3c8";
    pen.beginPath();
    pen.ellipse(x, s + n * 0.2, n * 0.32, n * 0.25, 0, 0, Math.PI * 2);
    pen.fill();
    for (const c of [-1, 0, 1]) {
      pen.beginPath();
      pen.arc(x + c * n * 0.38, s - n * 0.3 + Math.abs(c) * n * 0.1, n * 0.13, 0, Math.PI * 2);
      pen.fill();
    }
  } else if (gtype === "carton") {
    pen.fillStyle = look.gloves;
    pen.beginPath();
    if (pen.roundRect) {
      pen.roundRect(x - n * 0.85, s - n * 0.8, n * 1.7, n * 1.6, n * 0.14);
    } else {
      pen.rect(x - n * 0.85, s - n * 0.8, n * 1.7, n * 1.6);
    }
    pen.fill();
    pen.stroke();
    pen.fillStyle = "rgba(245,232,185,0.95)";
    pen.fillRect(x - n * 0.85, s - n * 0.16, n * 1.7, n * 0.32);
    pen.strokeStyle = "rgba(0,0,0,0.22)";
    pen.lineWidth = Math.max(1, n * 0.05);
    for (const c of [-0.5, 0.5]) {
      pen.beginPath();
      pen.moveTo(x - n * 0.7, s + c * n);
      pen.lineTo(x + n * 0.7, s + c * n);
      pen.stroke();
    }
  } else if (gtype === "crab") {
    const c = 0.25 + 0.2 * Math.abs(Math.sin(l / 180 + r));
    pen.fillStyle = look.gloves;
    for (const side of [-1, 1]) {
      pen.beginPath();
      pen.moveTo(x, s + n * 0.3);
      pen.quadraticCurveTo(
        x + side * n * 1.3,
        s - n * 0.2 + side * 0,
        x + side * n * 0.35,
        s - n * (1.1 + (side > 0 ? c : 0)),
      );
      pen.quadraticCurveTo(x + side * n * 0.6, s - n * 0.2, x, s + n * 0.3);
      pen.closePath();
      pen.fill();
      pen.stroke();
    }
    pen.fillStyle = "#ffd0b8";
    pen.beginPath();
    pen.arc(x - n * 0.35, s - n * 0.2, n * 0.1, 0, Math.PI * 2);
    pen.fill();
  }
  pen.restore();
};

SWB.render.drawBaseGlove = function (pen, t, s, n, angle, look, r, d, f) {
  if (look.gfx === "verre") return SWB.render.glassGlove(pen, t, s, n, angle, look, r, d, f);
  if (look.gfx === "eclipse") return SWB.render.eclGlove(pen, t, s, n, angle, look, r, d, f);
  if (look.gfx === "bandes") return SWB.render.wrapGlove(pen, t, s, n, angle, d, f);
  if (look.gfx === "tubes") return SWB.render.tubeGlove(pen, t, s, n, angle, r, d, f);
  hemoGlovePass = !!look.ghemo;
  const gfx = look.gfx || "";
  const p = gfx === "heavy";
  if (p) {
    n *= 1.15;
  }
  let color = look.grain ? rainbow(r, d * 40) : look.gloves || "#2e6be0";
  if (!/^#|^hsl|^rgb/.test(color)) {
    color = "#b46bff";
  }
  const h = /^#[0-9a-f]{6}$/i.test(color);
  const color2 = h ? SWB.engine.shade(color, 0.58) : "rgba(0,0,0,0.35)";
  const color3 = h ? SWB.engine.shade(color, 1.45) : "#ffffff";
  const y = gfx === "neon" || gfx === "futur";
  const color4 =
    {
      carte: "#9b5cff",
      farceur: obsidianOrHemo("#b46bff", "#ff2a3a"),
      exo: "#5fe3c8",
      elec: "#4fc3ff",
      toxic: "#7dff3a",
      energy: "#b14dff",
      futur: "#2de1ff",
      neon: color,
      crystal: "#ff8fe6",
      ice: "#bfeaff",
      reaper: "#5cff9d",
    }[gfx] || (look.gglow ? color : null);
  const lineWidth = Math.max(1.4, n * 0.13);
  const S = Math.sin(angle);
  const P = f ? 1 : -(d || 1);
  pen.save();
  pen.translate(t, s);
  pen.rotate(f ? 0 : angle);
  pen.lineJoin = "round";
  pen.lineCap = "round";
  pen.strokeStyle = COLORS.ink;
  pen.lineWidth = lineWidth;
  if (color4) {
    pen.shadowColor = color4;
    pen.shadowBlur = n * (1.1 + 0.35 * Math.sin(r / 120 + d));
  }
  const x = () => {
    pen.beginPath();
    if (f) {
      pen.arc(0, 0, n * 0.98, 0, Math.PI * 2);
    } else {
      pen.ellipse(0, 0, n, n * 0.86, 0, 0, Math.PI * 2);
    }
  };
  const k = () => {
    if (gfx === "metal") {
      const gradient = pen.createLinearGradient(-n, -n, n * 0.6, n);
      gradient.addColorStop(0, color3);
      gradient.addColorStop(0.35, color);
      gradient.addColorStop(0.5, "#ffffff");
      gradient.addColorStop(0.62, color);
      gradient.addColorStop(1, color2);
      return gradient;
    }
    if (y) return gfx === "futur" ? "#0b1a2e" : "#0d0d18";
    if (gfx === "elite") return "#111216";
    if (gfx === "carte") return "#1b0838";
    if (gfx === "farceur") {
      const I = r / 1100 + d;
      const gradient = pen.createLinearGradient(-Math.cos(I) * n, -Math.sin(I) * n, Math.cos(I) * n, Math.sin(I) * n);
      gradient.addColorStop(0, obsidianOrHemo("#0b0414", "#140002"));
      gradient.addColorStop(0.35, obsidianOrHemo("#2a0b55", "#4a0008"));
      gradient.addColorStop(0.62, obsidianOrHemo("#5a1fd1", "#b0001a"));
      gradient.addColorStop(0.82, obsidianOrHemo("#c43fd6", "#ff3a4a"));
      gradient.addColorStop(1, obsidianOrHemo("#3fa9ff", "#ffb8a8"));
      return gradient;
    }
    if (gfx === "exo") {
      const I = r / 900 + d;
      const gradient = pen.createLinearGradient(-Math.cos(I) * n, -Math.sin(I) * n, Math.cos(I) * n, Math.sin(I) * n);
      gradient.addColorStop(0, "#123c9e");
      gradient.addColorStop(0.45, "#1f8fe0");
      gradient.addColorStop(0.75, "#22c2a8");
      gradient.addColorStop(1, "#a8ffc0");
      return gradient;
    }
    const gradient = pen.createRadialGradient(n * 0.3, -n * 0.35, n * 0.1, 0, 0, n * 1.15);
    gradient.addColorStop(0, color3);
    gradient.addColorStop(0.45, color);
    gradient.addColorStop(1, color2);
    return gradient;
  };
  if (
    !f &&
    ((pen.fillStyle = look.gcuff || color2),
    pen.beginPath(),
    pen.roundRect
      ? pen.roundRect(-n * 1.62, -n * 0.56, n * 0.9, n * 1.12, n * 0.22)
      : pen.rect(-n * 1.62, -n * 0.56, n * 0.9, n * 1.12),
    pen.fill(),
    pen.stroke(),
    gfx !== "metal" &&
      gfx !== "steel" &&
      ((pen.fillStyle = gfx === "elite" ? "#ffffff" : "rgba(255,255,255,0.8)"),
      pen.fillRect(-n * 1.22, -n * 0.5, n * 0.12, n * 1)),
    n > 7 &&
      (pen.save(),
      (pen.strokeStyle = "rgba(255,255,255,.48)"),
      (pen.lineWidth = 0.055 * n),
      pen.setLineDash([0.09 * n, 0.07 * n]),
      SWB.engine.line(pen, -1.47 * n, -0.38 * n, -1.47 * n, 0.38 * n),
      pen.restore()),
    look.gmotif === "damier")
  ) {
    pen.fillStyle = "#ffffff";
    for (let i = 0; i < 3; i++)
      for (let j = 0; j < 4; j++) {
        if ((i + j) % 2) {
          pen.fillRect(-n * 1.58 + i * n * 0.12, -n * 0.5 + j * n * 0.25, n * 0.12, n * 0.25);
        }
      }
  }
  if (gfx === "spikes") {
    pen.fillStyle = "#d9dee6";
    for (let i = 0; i < 7; i++) {
      const I = -Math.PI * 0.75 + (i * Math.PI * 1.5) / 6;
      const E = Math.cos(I) * n * 0.86;
      const D = Math.sin(I) * n * 0.74;
      pen.beginPath();
      pen.moveTo(E - Math.sin(I) * n * 0.13, D + Math.cos(I) * n * 0.13);
      pen.lineTo(E + Math.cos(I) * n * 0.5, D + Math.sin(I) * n * 0.5);
      pen.lineTo(E + Math.sin(I) * n * 0.13, D - Math.cos(I) * n * 0.13);
      pen.closePath();
      pen.fill();
      pen.stroke();
    }
  }
  if (!f) {
    pen.fillStyle = k();
    pen.beginPath();
    pen.ellipse(n * 0.02, P * n * 0.64, n * 0.52, n * 0.3, P * 0.28, 0, Math.PI * 2);
    pen.fill();
    pen.stroke();
  }
  pen.fillStyle = k();
  x();
  pen.fill();
  pen.shadowBlur = 0;
  if (y) {
    pen.save();
    pen.strokeStyle = gfx === "futur" ? "#2de1ff" : color;
    pen.lineWidth = n * 0.16;
    pen.shadowColor = pen.strokeStyle;
    pen.shadowBlur = n * 0.9;
    x();
    pen.stroke();
    pen.restore();
  }
  x();
  pen.stroke();
  if (f) {
    pen.strokeStyle = "rgba(0,0,0,0.3)";
    pen.lineWidth = Math.max(1, n * 0.07);
    for (let R = -1; R <= 2; R++) {
      pen.beginPath();
      pen.arc(-n * 0.15 + R * n * 0.3 - n * 0.15, -n * 0.25, n * 0.17, Math.PI * 1.1, Math.PI * 1.9);
      pen.stroke();
    }
    pen.fillStyle = k();
    pen.beginPath();
    pen.ellipse(0, n * 0.45, n * 0.55, n * 0.25, 0, 0, Math.PI * 2);
    pen.fill();
    pen.strokeStyle = COLORS.ink;
    pen.lineWidth = lineWidth;
    pen.stroke();
  } else {
    pen.strokeStyle = y ? (gfx === "futur" ? "rgba(45,225,255,0.7)" : color) : "rgba(0,0,0,0.28)";
    pen.lineWidth = Math.max(1, n * 0.08);
    pen.beginPath();
    pen.ellipse(n * 0.38, 0, n * 0.3, n * 0.68, 0, -Math.PI / 2, Math.PI / 2);
    pen.stroke();
  }
  if (!gfx || p || gfx === "metal") {
    pen.save();
    x();
    pen.clip();
    SWB.render.leatherOutfit(pen, n, f);
    pen.restore();
  }
  const L = (color) => {
    pen.strokeStyle = color;
    pen.lineWidth = Math.max(1, n * 0.08);
  };
  if (gfx === "steel") {
    L("rgba(0,0,0,0.45)");
    for (const R of [-0.3, 0.25]) {
      pen.beginPath();
      pen.moveTo(R * n, -n * 0.82);
      pen.lineTo(R * n, n * 0.82);
      pen.stroke();
    }
    pen.fillStyle = "#e6eaf0";
    for (const [R, I] of [
      [-0.6, -0.45],
      [-0.6, 0.45],
      [0.55, -0.5],
      [0.55, 0.5],
      [0, -0.7],
      [0, 0.7],
    ]) {
      pen.beginPath();
      pen.arc(R * n, I * n, n * 0.07, 0, Math.PI * 2);
      pen.fill();
    }
  }
  if (gfx === "ice" || gfx === "crystal") {
    L("rgba(255,255,255,0.75)");
    pen.beginPath();
    pen.moveTo(-n * 0.7, -n * 0.2);
    pen.lineTo(-n * 0.1, -n * 0.7);
    pen.lineTo(n * 0.5, -n * 0.3);
    pen.lineTo(n * 0.2, n * 0.35);
    pen.lineTo(-n * 0.4, n * 0.6);
    pen.lineTo(-n * 0.7, -n * 0.2);
    pen.moveTo(-n * 0.1, -n * 0.7);
    pen.lineTo(n * 0.2, n * 0.35);
    pen.moveTo(-n * 0.7, -n * 0.2);
    pen.lineTo(n * 0.5, -n * 0.3);
    pen.stroke();
  }
  if (gfx === "skull") {
    L("#f2f2ea");
    pen.lineWidth = n * 0.1;
    for (let R = -1; R <= 2; R++) {
      const y = (R - 0.5) * n * 0.32;
      pen.beginPath();
      pen.moveTo(-n * 0.45, y);
      pen.lineTo(n * 0.55, y);
      pen.stroke();
      pen.fillStyle = "#f2f2ea";
      pen.beginPath();
      pen.arc(n * 0.6, y, n * 0.08, 0, Math.PI * 2);
      pen.fill();
    }
  }
  if (gfx === "futur") {
    L("#2de1ff");
    pen.shadowColor = "#2de1ff";
    pen.shadowBlur = n * 0.6;
    pen.beginPath();
    pen.arc(n * 0.05, 0, n * 0.38, 0, Math.PI * 2);
    pen.stroke();
    pen.beginPath();
    pen.arc(n * 0.05, 0, n * 0.16, 0, Math.PI * 2);
    pen.stroke();
    pen.shadowBlur = 0;
  }
  if (gfx === "carte") {
    pen.save();
    x();
    pen.clip();
    pen.shadowBlur = 0;
    for (let i = 0; i < 6; i++) {
      const D = -0.9 + i * 0.36 + Math.sin(r / 700 + i + d) * 0.03;
      const O = Math.cos(D + Math.PI / 2) * n * 0.1;
      const $ = n * 0.25 - i * n * 0.08;
      SWB.emotes.royalCard(pen, O + (i - 2.5) * n * 0.2, $, n * 0.62, n * 0.9, D * 0.6, 1, false, 1);
    }
    const width = n * 0.78;
    const height = n * 0.6;
    pen.save();
    pen.translate(n * 0.12, -n * 0.18);
    pen.rotate(-0.08);
    pen.beginPath();
    if (pen.roundRect) {
      pen.roundRect(-width / 2, -height / 2, width, height, n * 0.08);
    } else {
      pen.rect(-width / 2, -height / 2, width, height);
    }
    pen.fillStyle = "#f7f3ea";
    pen.fill();
    pen.strokeStyle = "#2a0b55";
    pen.lineWidth = Math.max(1, n * 0.06);
    pen.stroke();
    pen.fillStyle = "#2a0b55";
    pen.font = `700 ${Math.round(n * 0.5)}px serif`;
    pen.textAlign = "center";
    pen.textBaseline = "middle";
    pen.fillText("♠", 0, n * 0.02);
    pen.restore();
    pen.strokeStyle = "#d4a84a";
    pen.lineWidth = Math.max(1, n * 0.07);
    pen.beginPath();
    pen.moveTo(-n, n * 0.42);
    pen.quadraticCurveTo(0, n * 0.62, n, n * 0.42);
    pen.stroke();
    pen.restore();
  }
  if (gfx === "farceur") {
    pen.save();
    x();
    pen.clip();
    pen.globalCompositeOperation = "lighter";
    for (let i = 0; i < 3; i++) {
      const I = (r / 700) * (i % 2 ? -1 : 1) + i * 2.1 + d;
      const E = Math.cos(I) * n * 0.35;
      const D = Math.sin(I) * n * 0.3;
      const gradient = pen.createRadialGradient(E, D, 0, E, D, n * 0.75);
      gradient.addColorStop(
        0,
        i === 1
          ? obsidianOrHemo("rgba(255,95,210,.45)", "rgba(255,140,100,.45)")
          : obsidianOrHemo("rgba(155,92,255,.5)", "rgba(255,30,50,.5)"),
      );
      gradient.addColorStop(1, obsidianOrHemo("rgba(90,31,209,0)", "rgba(120,0,10,0)"));
      pen.fillStyle = gradient;
      pen.fillRect(-n * 1.6, -n * 1.6, n * 3.2, n * 3.2);
    }
    for (let i = 0; i < 9; i++) {
      const alpha = 0.3 + 0.7 * Math.abs(Math.sin(r / (260 + i * 37) + i * 1.7));
      const x = (SWB.ui.shardRandom(i + d * 20) - 0.5) * n * 1.6;
      const y = (SWB.ui.shardRandom(i * 3 + d * 20) - 0.5) * n * 1.4;
      pen.globalAlpha = alpha;
      pen.fillStyle = i % 3 ? "#ffffff" : obsidianOrHemo("#ffd6fb", "#ffc8c0");
      pen.beginPath();
      pen.arc(x, y, Math.max(0.6, n * 0.055 * (0.6 + SWB.ui.shardRandom(i + 9))), 0, Math.PI * 2);
      pen.fill();
    }
    pen.globalAlpha = 1;
    pen.restore();
  }
  if (gfx === "reaper") {
    pen.save();
    x();
    pen.clip();
    const gradient = pen.createRadialGradient(-n * 0.3, -n * 0.35, n * 0.1, 0, 0, n * 1.2);
    gradient.addColorStop(0, "#3a3e48");
    gradient.addColorStop(0.6, "#15171d");
    gradient.addColorStop(1, "#050507");
    pen.fillStyle = gradient;
    pen.fillRect(-n * 1.6, -n * 1.6, n * 3.2, n * 3.2);
    pen.strokeStyle = "#d8d2c2";
    pen.lineCap = "round";
    for (const E of [-0.48, -0.16, 0.16, 0.48]) {
      pen.lineWidth = n * 0.11;
      SWB.engine.line(pen, -n * 0.15, E * n, n * 0.38, E * n * 1.05);
      SWB.engine.line(pen, n * 0.42, E * n * 1.05, n * 0.78, E * n * 1.12);
      pen.fillStyle = "#efe9da";
      for (const D of [-0.15, 0.4, 0.78]) {
        pen.beginPath();
        pen.arc(D * n, E * n * (1 + D * 0.15), n * 0.075, 0, Math.PI * 2);
        pen.fill();
      }
    }
    pen.lineWidth = n * 0.14;
    SWB.engine.line(pen, -n * 0.8, -n * 0.3, -n * 0.25, -n * 0.1);
    SWB.engine.line(pen, -n * 0.8, n * 0.3, -n * 0.25, n * 0.1);
    const I = 0.55 + 0.45 * Math.sin(r / 240 + d);
    pen.shadowColor = "#5cff9d";
    pen.shadowBlur = n * 0.6 * I;
    pen.strokeStyle = `rgba(92,255,157,${0.55 + 0.4 * I})`;
    pen.lineWidth = Math.max(1, n * 0.06);
    pen.beginPath();
    pen.arc(-n * 0.5, 0, n * 0.22, 0, Math.PI * 2);
    pen.stroke();
    pen.beginPath();
    pen.moveTo(-n * 0.5, -n * 0.22);
    pen.lineTo(-n * 0.5, n * 0.22);
    pen.moveTo(-n * 0.66, -n * 0.08);
    pen.lineTo(-n * 0.34, n * 0.08);
    pen.stroke();
    pen.restore();
    pen.strokeStyle = COLORS.ink;
    pen.lineWidth = lineWidth;
    x();
    pen.stroke();
    pen.fillStyle = "#9aa4b4";
    pen.strokeStyle = COLORS.ink;
    pen.lineWidth = Math.max(1, n * 0.04);
    for (const E of [-0.5, -0.17, 0.17, 0.5]) {
      pen.beginPath();
      pen.moveTo(n * 0.88, E * n - n * 0.08);
      pen.lineTo(n * 1.18, E * n);
      pen.lineTo(n * 0.88, E * n + n * 0.08);
      pen.closePath();
      pen.fill();
      pen.stroke();
    }
    pen.save();
    pen.globalCompositeOperation = "lighter";
    for (let i = 0; i < 4; i++) {
      const D = (r / 900 + i / 4 + d * 0.13) % 1;
      const O = -n * 0.3 + Math.sin(i * 2.1 + r / 300) * n * 0.4;
      const $ = -n * 0.6 - D * n * 1.6;
      const G = n * (0.25 + D * 0.35);
      const gradient = pen.createRadialGradient(O, $, 0, O, $, G);
      gradient.addColorStop(0, `rgba(80,255,150,${0.35 * (1 - D)})`);
      gradient.addColorStop(1, "rgba(80,255,150,0)");
      pen.fillStyle = gradient;
      pen.fillRect(O - G, $ - G, G * 2, G * 2);
    }
    pen.restore();
  }
  if (gfx === "claws" || gfx === "boneg" || gfx === "pumpkin") {
    pen.save();
    x();
    pen.clip();
    if (gfx === "claws") {
      pen.strokeStyle = "rgba(60,35,15,0.55)";
      pen.lineWidth = Math.max(1, n * 0.07);
      for (let i = 0; i < 14; i++) {
        const I = i * 2.4;
        const E = Math.cos(I) * n * 0.75 * ((i % 3) / 3 + 0.3);
        const D = Math.sin(I) * n * 0.7 * ((i % 3) / 3 + 0.3);
        SWB.engine.line(pen, E, D, E + n * 0.12, D + n * 0.18);
      }
    } else if (gfx === "boneg") {
      pen.strokeStyle = "#f2f2ea";
      pen.lineCap = "round";
      pen.lineWidth = n * 0.13;
      for (const R of [-0.42, -0.14, 0.14, 0.42]) {
        SWB.engine.line(pen, -n * 0.35, R * n, n * 0.45, R * n);
        pen.fillStyle = "#f2f2ea";
        pen.beginPath();
        pen.arc(n * 0.5, R * n, n * 0.1, 0, Math.PI * 2);
        pen.fill();
      }
      pen.lineWidth = n * 0.18;
      SWB.engine.line(pen, -n * 0.75, -n * 0.25, -n * 0.5, n * 0.25);
    } else {
      pen.strokeStyle = "rgba(140,60,0,0.6)";
      pen.lineWidth = Math.max(1, n * 0.07);
      for (const R of [-0.5, 0, 0.5]) {
        pen.beginPath();
        pen.ellipse(R * n, 0, n * 0.28, n * 0.95, 0, 0, Math.PI * 2);
        pen.stroke();
      }
      pen.save();
      pen.rotate(Math.PI / 2);
      pen.shadowColor = "#ffd23f";
      pen.shadowBlur = n * 0.6;
      pen.fillStyle = "#ffd86a";
      for (const side of [-1, 1]) {
        pen.beginPath();
        pen.moveTo(side * n * 0.32, -n * 0.22);
        pen.lineTo(side * n * 0.12, -n * 0.22);
        pen.lineTo(side * n * 0.22, -n * 0.42);
        pen.closePath();
        pen.fill();
      }
      pen.beginPath();
      pen.moveTo(-n * 0.4, n * 0.1);
      for (let i = 0; i <= 4; i++) pen.lineTo(-n * 0.4 + i * n * 0.2, n * (i % 2 ? 0.22 : 0.1));
      pen.quadraticCurveTo(0, n * 0.5, -n * 0.4, n * 0.1);
      pen.fill();
      pen.restore();
    }
    pen.restore();
    pen.strokeStyle = COLORS.ink;
    pen.lineWidth = lineWidth;
    x();
    pen.stroke();
    if (gfx === "claws") {
      pen.fillStyle = "#f2ecdc";
      pen.lineWidth = Math.max(1, n * 0.05);
      for (const R of [-0.55, -0.18, 0.18, 0.55]) {
        const x = n * 0.85;
        const E = R * n;
        pen.beginPath();
        pen.moveTo(x, E - n * 0.1);
        pen.quadraticCurveTo(x + n * 0.45, E - n * 0.05, x + n * 0.55, E + n * 0.18);
        pen.quadraticCurveTo(x + n * 0.3, E + n * 0.05, x, E + n * 0.1);
        pen.closePath();
        pen.fill();
        pen.stroke();
      }
    }
    if (gfx === "pumpkin") {
      pen.fillStyle = "#3d7a2a";
      pen.fillRect(-n * 0.1, -n * 1.1, n * 0.2, n * 0.25);
    }
  }
  if (gfx === "candy" || gfx === "knit") {
    pen.save();
    x();
    pen.clip();
    if (gfx === "candy") {
      pen.strokeStyle = "#ffffff";
      pen.lineWidth = n * 0.3;
      for (let R = -4; R <= 4; R++) {
        pen.beginPath();
        pen.moveTo(R * n * 0.62 - n * 1.2, -n * 1.3);
        pen.lineTo(R * n * 0.62 + n * 1.2, n * 1.3);
        pen.stroke();
      }
      pen.strokeStyle = "rgba(46,160,90,0.9)";
      pen.lineWidth = n * 0.08;
      for (let R = -4; R <= 4; R++) {
        pen.beginPath();
        pen.moveTo(R * n * 0.62 - n * 1, -n * 1.3);
        pen.lineTo(R * n * 0.62 + n * 1.4, n * 1.3);
        pen.stroke();
      }
      pen.fillStyle = "rgba(255,255,255,0.45)";
      pen.beginPath();
      pen.ellipse(-n * 0.3, -n * 0.45, n * 0.35, n * 0.16, -0.5, 0, Math.PI * 2);
      pen.fill();
    } else {
      pen.fillStyle = "#ffffff";
      for (const R of [-0.42, 0.42]) {
        pen.beginPath();
        for (let I = -5; I <= 5; I++) {
          const x = I * n * 0.24;
          pen.moveTo(x, R * n + n * 0.1);
          pen.lineTo(x + n * 0.12, R * n - n * 0.1);
          pen.lineTo(x + n * 0.24, R * n + n * 0.1);
        }
        pen.fill();
      }
      pen.strokeStyle = "#ffffff";
      pen.lineWidth = Math.max(1, n * 0.07);
      pen.save();
      pen.translate(n * 0.05, 0);
      for (let i = 0; i < 3; i++) {
        pen.rotate(Math.PI / 3);
        SWB.engine.line(pen, -n * 0.22, 0, n * 0.22, 0);
      }
      pen.restore();
      pen.strokeStyle = "rgba(0,0,0,0.18)";
      pen.lineWidth = Math.max(1, n * 0.04);
      for (let R = -4; R <= 4; R++) {
        pen.beginPath();
        pen.moveTo(R * n * 0.2, -n);
        pen.lineTo(R * n * 0.2, n);
        pen.stroke();
      }
    }
    pen.restore();
    pen.strokeStyle = COLORS.ink;
    pen.lineWidth = lineWidth;
    x();
    pen.stroke();
  }
  if (gfx === "elite") {
    pen.fillStyle = "#c81e3a";
    pen.beginPath();
    pen.ellipse(-n * 0.1, 0, n * 0.12, n * 0.8, 0, 0, Math.PI * 2);
    pen.fill();
  }
  if (look.gmotif && look.gmotif !== "none" && look.gmotif !== "damier") {
    const gmotif = look.gmotif;
    pen.save();
    pen.rotate(Math.PI / 2);
    if (gmotif === "eclair") {
      pen.fillStyle = "#ffd23f";
      pen.beginPath();
      pen.moveTo(-n * 0.05, -n * 0.55);
      pen.lineTo(-n * 0.3, n * 0.05);
      pen.lineTo(-n * 0.02, n * 0.05);
      pen.lineTo(-n * 0.15, n * 0.55);
      pen.lineTo(n * 0.3, -n * 0.1);
      pen.lineTo(n * 0.02, -n * 0.1);
      pen.closePath();
      pen.fill();
      pen.lineWidth = Math.max(1, n * 0.05);
      pen.stroke();
    } else if (gmotif === "etoile") SWB.render.star(pen, 0, 0, n * 0.42, "#ffffff", 0);
    else if (gmotif === "flamme") {
      pen.fillStyle = "#ff8a1a";
      pen.beginPath();
      pen.moveTo(0, -n * 0.55);
      pen.quadraticCurveTo(n * 0.45, -n * 0.05, n * 0.15, n * 0.45);
      pen.quadraticCurveTo(0, n * 0.2, -n * 0.15, n * 0.45);
      pen.quadraticCurveTo(-n * 0.45, -n * 0.05, 0, -n * 0.55);
      pen.fill();
      pen.fillStyle = "#ffd23f";
      pen.beginPath();
      pen.ellipse(0, n * 0.15, n * 0.1, n * 0.2, 0, 0, Math.PI * 2);
      pen.fill();
    } else if (gmotif === "rayures") {
      pen.strokeStyle = "rgba(255,255,255,0.85)";
      pen.lineWidth = n * 0.12;
      for (const I of [-0.35, 0, 0.35]) {
        pen.beginPath();
        pen.moveTo(I * n - n * 0.2, -n * 0.6);
        pen.lineTo(I * n + n * 0.2, n * 0.6);
        pen.stroke();
      }
    } else if (gmotif === "coeur") {
      pen.fillStyle = "#ff3d81";
      pen.beginPath();
      pen.moveTo(0, n * 0.4);
      pen.bezierCurveTo(-n * 0.6, 0, -n * 0.3, -n * 0.5, 0, -n * 0.18);
      pen.bezierCurveTo(n * 0.3, -n * 0.5, n * 0.6, 0, 0, n * 0.4);
      pen.fill();
    } else if (gmotif === "crane") {
      pen.fillStyle = "#f2f2ea";
      pen.beginPath();
      pen.arc(0, -n * 0.08, n * 0.3, 0, Math.PI * 2);
      pen.fill();
      pen.fillRect(-n * 0.15, n * 0.1, n * 0.3, n * 0.18);
      pen.fillStyle = "#111";
      for (const side of [-1, 1]) {
        pen.beginPath();
        pen.arc(side * n * 0.12, -n * 0.08, n * 0.08, 0, Math.PI * 2);
        pen.fill();
      }
    }
    pen.restore();
  }
  if (!y) {
    pen.fillStyle = gfx === "metal" ? "rgba(255,255,255,0.75)" : "rgba(255,255,255,0.3)";
    pen.beginPath();
    pen.ellipse(f ? -n * 0.3 : n * 0.05, -n * 0.45, n * 0.4, n * 0.14, f ? -0.5 : 0, 0, Math.PI * 2);
    pen.fill();
  }
  pen.restore();
  pen.save();
  if (gfx === "fire") {
    pen.globalCompositeOperation = "lighter";
    for (let R = -1; R <= 1; R++) {
      const I = n * (1.1 + 0.35 * Math.sin(r / 60 + R * 2 + d));
      pen.globalAlpha = 0.65;
      pen.fillStyle = look.gtint === "blue" ? (R ? "#2d9bff" : "#bff4ff") : R ? "#ff8a00" : "#ffd43b";
      pen.beginPath();
      pen.moveTo(t + R * n * 0.5 - n * 0.28, s - n * 0.6);
      pen.quadraticCurveTo(
        t + R * n * 0.55,
        s - n * 0.6 - I * 0.6,
        t + R * n * 0.45 + Math.sin(r / 90 + R) * n * 0.15,
        s - n * 0.6 - I,
      );
      pen.quadraticCurveTo(t + R * n * 0.55, s - n * 0.6 - I * 0.6, t + R * n * 0.5 + n * 0.28, s - n * 0.6);
      pen.closePath();
      pen.fill();
    }
  } else if (gfx === "elec") {
    const random = SWB.combat.mulberry32(Math.floor(r / 70) + d * 7);
    pen.strokeStyle = "#bfeaff";
    pen.shadowColor = "#4fc3ff";
    pen.shadowBlur = n * 0.8;
    pen.lineWidth = Math.max(1, n * 0.07);
    for (let i = 0; i < 3; i++) {
      let E = random() * Math.PI * 2;
      let x = t + Math.cos(E) * n * 0.8;
      let y = s + Math.sin(E) * n * 0.7;
      pen.beginPath();
      pen.moveTo(x, y);
      for (let $ = 0; $ < 4; $++) {
        x += Math.cos(E) * n * 0.22 + (random() - 0.5) * n * 0.35;
        y += Math.sin(E) * n * 0.22 + (random() - 0.5) * n * 0.35;
        pen.lineTo(x, y);
      }
      pen.stroke();
    }
  } else if (gfx === "toxic") {
    pen.fillStyle = "#7dff3a";
    pen.shadowColor = "#7dff3a";
    pen.shadowBlur = n * 0.5;
    for (let i = 0; i < 2; i++) {
      const I = (r / 900 + i * 0.5 + d * 0.13) % 1;
      pen.globalAlpha = 1 - I;
      const x = t + (i ? n * 0.35 : -n * 0.25);
      const D = s + n * 0.75 + I * n * 1.6;
      pen.beginPath();
      pen.moveTo(x, D - n * 0.18);
      pen.quadraticCurveTo(x + n * 0.12, D, x, D + n * 0.1);
      pen.quadraticCurveTo(x - n * 0.12, D, x, D - n * 0.18);
      pen.fill();
    }
  } else if (gfx === "energy" || gfx === "crystal" || gfx === "ice") {
    const R = gfx === "ice" ? 4 : 6;
    for (let i = 0; i < R; i++) {
      const E = r / 700 + (i / R) * Math.PI * 2 + d;
      const D = n * (1.25 + 0.15 * Math.sin(r / 200 + i));
      const x = t + Math.cos(E) * D;
      const y = s + Math.sin(E) * D * 0.85;
      if (gfx === "ice") {
        pen.strokeStyle = "#e6f8ff";
        pen.lineWidth = Math.max(1, n * 0.05);
        for (let i = 0; i < 3; i++) {
          const F = (i * Math.PI) / 3;
          pen.beginPath();
          pen.moveTo(x - Math.cos(F) * n * 0.1, y - Math.sin(F) * n * 0.1);
          pen.lineTo(x + Math.cos(F) * n * 0.1, y + Math.sin(F) * n * 0.1);
          pen.stroke();
        }
      } else {
        pen.globalAlpha = 0.5 + 0.5 * Math.sin(r / 150 + i);
        pen.fillStyle = gfx === "energy" ? "#c48bff" : "#ffd1f4";
        pen.beginPath();
        pen.arc(x, y, n * 0.08, 0, Math.PI * 2);
        pen.fill();
      }
    }
  } else if (gfx === "diamond") {
    const R = (r / 700 + d * 0.5) % 1;
    if (R < 0.25) {
      pen.globalAlpha = 1 - R * 4;
      SWB.render.star(pen, t - n * 0.4, s - n * 0.5, n * 0.5, "#ffffff", 0);
    }
  } else if (gfx === "galaxy")
    for (let i = 0; i < 6; i++) {
      const random = SWB.combat.mulberry32(i * 13 + d * 101);
      pen.globalAlpha = 0.5 + 0.5 * Math.abs(Math.sin(r / 200 + i));
      pen.fillStyle = i % 2 ? "#ffffff" : "#d7b8ff";
      pen.beginPath();
      pen.arc(t + (random() - 0.5) * n * 1.2, s + (random() - 0.5) * n * 1.2, Math.max(0.8, n * 0.08), 0, Math.PI * 2);
      pen.fill();
    }
  else if (gfx === "metal") {
    const R = (r / 900 + d * 0.37) % 1;
    if (R < 0.2) {
      pen.globalAlpha = 1 - R * 5;
      SWB.render.star(pen, t + n * 0.3, s - n * 0.4, n * 0.45, "#ffffff", 0);
    }
  }
  pen.restore();
};

SWB.render.drawMitt = function (pen, x, y, n, look, l, r, angle) {
  const skinHead = look.skinHead || DEFAULT_SKIN;
  let color = look.grain ? rainbow(l, r * 40) : look.gloves || "#2e6be0";
  if (!/^#|^hsl|^rgb/.test(color)) {
    color = "#2e6be0";
  }
  const p = n * 0.74;
  const lineWidth = Math.max(1.4, n * 0.13);
  pen.save();
  pen.translate(x, y);
  pen.rotate(angle + Math.PI / 2);
  pen.lineJoin = "round";
  pen.strokeStyle = COLORS.ink;
  pen.lineWidth = lineWidth;
  if (look.gglow || look.grain) {
    pen.shadowColor = color;
    pen.shadowBlur = n * 1.1;
  }
  pen.fillStyle = color;
  pen.beginPath();
  if (pen.roundRect) {
    pen.roundRect(-p, -p * 0.85, p * 2, p * 1.85, p * 0.55);
  } else {
    pen.rect(-p, -p * 0.85, p * 2, p * 1.85);
  }
  pen.fill();
  pen.shadowBlur = 0;
  pen.stroke();
  pen.save();
  pen.clip();
  const gradient = pen.createLinearGradient(-p, -p, p, p);
  gradient.addColorStop(0, "rgba(255,255,255,.38)");
  gradient.addColorStop(0.48, "rgba(255,255,255,0)");
  gradient.addColorStop(1, "rgba(2,7,22,.35)");
  pen.fillStyle = gradient;
  pen.fill();
  pen.restore();
  pen.fillStyle = skinHead;
  pen.beginPath();
  if (pen.roundRect) {
    pen.roundRect(-p * 0.92, -p * 1.2, p * 1.84, p * 0.62, p * 0.28);
  } else {
    pen.rect(-p * 0.92, -p * 1.2, p * 1.84, p * 0.62);
  }
  pen.fill();
  pen.stroke();
  pen.strokeStyle = "rgba(0,0,0,0.38)";
  pen.lineWidth = Math.max(1, n * 0.07);
  for (const b of [-0.46, 0, 0.46]) {
    pen.beginPath();
    pen.moveTo(p * b, -p * 1.15);
    pen.lineTo(p * b, -p * 0.66);
    pen.stroke();
  }
  pen.strokeStyle = "rgba(0,0,0,0.25)";
  pen.beginPath();
  pen.moveTo(-p * 0.8, p * 0.55);
  pen.lineTo(p * 0.8, p * 0.55);
  pen.stroke();
  pen.strokeStyle = COLORS.ink;
  pen.lineWidth = lineWidth;
  pen.fillStyle = skinHead;
  const g = r >= 0 ? 1 : -1;
  pen.beginPath();
  pen.ellipse(g * p * 0.88, -p * 0.35, p * 0.28, p * 0.42, g * 0.5, 0, Math.PI * 2);
  pen.fill();
  pen.stroke();
  pen.restore();
};

SWB.render.drawPlayerGlove = function (pen, t, s, n, look, l, r, angle = -Math.PI / 2, f = false) {
  if (look.gid === "g-solstice") return SWB.render.solarCosmetic(look.solar39).boxing37(pen, t, s, n, angle, r || 1);
  if (look.gtype) {
    if (look.gwrist) {
      const x = t - Math.cos(angle) * n * 0.95;
      const y = s - Math.sin(angle) * n * 0.95;
      pen.save();
      pen.translate(x, y);
      pen.rotate(angle);
      pen.fillStyle = look.gwrist;
      pen.strokeStyle = COLORS.ink;
      pen.lineWidth = Math.max(1.2, n * 0.1);
      pen.beginPath();
      if (pen.roundRect) {
        pen.roundRect(-n * 0.32, -n * 0.42, n * 0.5, n * 0.84, n * 0.12);
      } else {
        pen.rect(-n * 0.32, -n * 0.42, n * 0.5, n * 0.84);
      }
      pen.fill();
      pen.stroke();
      pen.strokeStyle = "rgba(255,255,255,0.35)";
      pen.lineWidth = n * 0.06;
      pen.beginPath();
      pen.moveTo(-n * 0.07, -n * 0.36);
      pen.lineTo(-n * 0.07, n * 0.36);
      pen.stroke();
      pen.restore();
    }
    SWB.render.drawHand(pen, t, s, n, look, l, r);
    return;
  }
  if (isPlainGlove(look)) {
    SWB.render.drawMitt(pen, t, s, n, look, l, r, angle);
    return;
  }
  SWB.render.drawBoxGlove(pen, t, s, n, angle, look, l, r, f);
  if (!(f || ["verre", "eclipse", "bandes", "tubes"].includes(look.gfx))) {
    SWB.wardrobe.cuffCosmetic(pen, t, s, n, angle, look.tierGlove39 || 0, l);
  }
  if (look.gfx === "carte")
    for (let i = 0; i < 2; i++) {
      const p = (l / 800) * (i ? -1 : 1) + i * 3 + r;
      const c = t + Math.cos(p) * n * 1.35;
      const h = s + Math.sin(p) * n * 0.8;
      try {
        SWB.emotes.royalCard(pen, c, h, n * 0.32, n * 0.45, p * 1.5, Math.cos(l / 250 + i), i === 0, 0.9);
      } catch (err) {
        SWB.engine.reportIncident("render.drawPlayerGlove.1", err);
      }
    }
  if (look.gfx === "hammer") {
    pen.save();
    pen.beginPath();
    pen.arc(t, s, n * 0.96, 0, Math.PI * 2);
    pen.clip();
    pen.strokeStyle = "rgba(45,0,8,0.8)";
    pen.lineWidth = Math.max(0.6, n * 0.07);
    pen.lineCap = "round";
    for (const u of [
      [
        [-0.6, -0.3],
        [-0.2, -0.1],
        [0.05, -0.45],
      ],
      [
        [0.55, 0.1],
        [0.2, 0.25],
        [0.1, 0.6],
      ],
      [
        [-0.2, -0.1],
        [-0.3, 0.35],
      ],
    ]) {
      pen.beginPath();
      u.forEach(([p, c], index) => (index ? pen.lineTo(t + p * n, s + c * n) : pen.moveTo(t + p * n, s + c * n)));
      pen.stroke();
    }
    pen.restore();
    for (let i = 0; i < 2; i++) {
      const p = (l / 1500 + i * 0.5 + r * 0.27) % 1;
      const x = t + (i ? 0.32 : -0.22) * n;
      const y = s + n * 0.82;
      const g = n * (0.12 + 0.75 * p);
      const alpha = p < 0.85 ? 1 : (1 - p) / 0.15;
      pen.save();
      pen.globalAlpha *= alpha;
      pen.strokeStyle = "#a3001a";
      pen.lineWidth = Math.max(0.8, n * 0.09);
      pen.beginPath();
      pen.moveTo(x, y);
      pen.lineTo(x, y + g);
      pen.stroke();
      pen.fillStyle = "#d0001e";
      pen.beginPath();
      pen.arc(x, y + g, Math.max(1, n * 0.1), 0, Math.PI * 2);
      pen.fill();
      pen.restore();
    }
  }
  if (look.gfx === "farceur") {
    hemoGlovePass = !!look.ghemo;
    pen.save();
    pen.globalCompositeOperation = "lighter";
    for (let i = 0; i < 5; i++) {
      const p = (l / 520) * (i % 2 ? -1 : 1) + i * 1.26 + r;
      const x = t + Math.cos(p) * n * 1.3;
      const y = s + Math.sin(p) * n * 0.7;
      const g = Math.max(1, n * 0.1 * (0.6 + 0.4 * Math.sin(l / 110 + i)));
      pen.fillStyle =
        i % 2
          ? obsidianOrHemo("rgba(255,150,240,.9)", "rgba(255,170,150,.9)")
          : obsidianOrHemo("rgba(190,150,255,.95)", "rgba(255,60,70,.95)");
      pen.beginPath();
      pen.moveTo(x, y - g * 2);
      pen.lineTo(x + g * 0.5, y);
      pen.lineTo(x, y + g * 2);
      pen.lineTo(x - g * 0.5, y);
      pen.closePath();
      pen.fill();
    }
    pen.restore();
  }
  if (look.gfx === "exo") {
    pen.save();
    pen.globalCompositeOperation = "lighter";
    for (let i = 0; i < 4; i++) {
      const p = l / 420 + (i * Math.PI) / 2 + r;
      const x = t + Math.cos(p) * n * 1.35;
      const y = s + Math.sin(p) * n * 0.75;
      pen.fillStyle = i % 2 ? "rgba(157,255,184,0.9)" : "rgba(95,200,255,0.9)";
      pen.beginPath();
      pen.arc(x, y, Math.max(1, n * 0.12 * (0.7 + 0.3 * Math.sin(l / 90 + i))), 0, Math.PI * 2);
      pen.fill();
    }
    pen.restore();
  }
};

SWB.render.drawReflexGlove = function (pen, point, s, rig, a, l, r) {
  const d = reflexState.get(rig.phys || rig);
  if (!d) return;
  const f = game.vt - d.last;
  const u = game.vt - (d.ok || -1e9);
  const p = Math.min(1, Math.max(Math.exp(-f / 300), 1.3 * Math.exp(-u / 380)));
  const mixHex = SWB.render.mixHex("#5ff7ff", "#ff4fd8", clamp((d.n - 1) / 7, 0, 1));
  d.gp = d.gp || {};
  const list = (d.gp[a] = d.gp[a] || []);
  if (!list.length || list[list.length - 1].vt !== game.vt) {
    list.push({ x: point.x, y: point.y, vt: game.vt });
    if (list.length > 8) {
      list.shift();
    }
  }
  pen.save();
  pen.lineCap = "round";
  if (p > 0.05 && list.length > 2) {
    pen.globalCompositeOperation = "lighter";
    for (let i = 1; i < list.length; i++) {
      const b = i / list.length;
      pen.strokeStyle = mixHex;
      pen.globalAlpha = auraOpacity * (b * 0.55 * p);
      pen.lineWidth = s * 1.1 * b;
      pen.beginPath();
      pen.moveTo(list[i - 1].x, list[i - 1].y);
      pen.lineTo(list[i].x, list[i].y);
      pen.stroke();
    }
    pen.globalCompositeOperation = "source-over";
    pen.globalAlpha = auraOpacity * 1;
  }
  pen.shadowColor = mixHex;
  pen.shadowBlur = s * (0.6 + 1.6 * p);
  pen.strokeStyle = mixHex;
  pen.globalAlpha = auraOpacity * (0.55 + 0.45 * p);
  pen.lineWidth = Math.max(1.2, s * 0.13);
  pen.beginPath();
  pen.arc(point.x, point.y, s * 1.02, 0, Math.PI * 2);
  pen.stroke();
  if (p > 0.3) {
    pen.globalCompositeOperation = "lighter";
    const gradient = pen.createRadialGradient(point.x, point.y, 0, point.x, point.y, s * 2.4);
    gradient.addColorStop(0, `rgba(255,255,255,${0.6 * p})`);
    gradient.addColorStop(0.4, mixHex + "88");
    gradient.addColorStop(1, mixHex + "00");
    pen.fillStyle = gradient;
    pen.beginPath();
    pen.arc(point.x, point.y, s * 2.4, 0, Math.PI * 2);
    pen.fill();
  }
  pen.restore();
};

SWB.render.gloveGestureStudio = function (pen, rig, look, n, pose, point, point2, point3, f, angle2, p, time, punchK) {
  const phys = rig.phys || rig;
  const b = pose !== "glove";
  let y = gestureState.get(phys);
  if (!y && !b) return false;
  if (!y) {
    y = {};
    gestureState.set(phys, y);
  }
  const v = y[n] || (y[n] = { v: 0, time: time - 16 });
  if (!b && !v.v) return false;
  if (look.gtype || punchK > 0.04) {
    v.v = 0;
    return false;
  }
  if (b) {
    v.pose = pose;
  }
  const A = clamp(time - v.time, 0, 45);
  v.time = time;
  v.v = reducedMotion ? +b : clamp(v.v + (b ? A / 185 : -A / 160), 0, 1);
  if (v.v === 0 && !b) return false;
  const smoothPose = SWB.render.smoothPose(v.v);
  const angle = Math.atan2(point.y - point3.y, point.x - point3.x);
  const x =
    lerp(point2.x, lerp(point.x, point3.x, 0.59), smoothPose) -
    Math.sin(angle) * p * f * Math.sin(smoothPose * 2.35) * 0.66;
  const k =
    lerp(point2.y, lerp(point.y, point3.y, 0.59), smoothPose) +
    Math.cos(angle) * p * f * Math.sin(smoothPose * 2.35) * 0.66;
  pen.save();
  if (smoothPose > 0.01) {
    pen.strokeStyle = GESTURE_INK;
    pen.lineWidth = 0.25 * f;
    SWB.engine.line(pen, point.x, point.y, x, k);
    pen.strokeStyle = look.gcuff || look.gloves || GESTURE_CUFF;
    pen.lineWidth = 0.12 * f;
    SWB.engine.line(pen, point.x, point.y, x, k);
    const L = 0.44 + 0.56 * SWB.render.smoothPose(smoothPose / 0.66);
    SWB.render.drawHandShape(pen, point, angle2, f * L, look, p, v.pose, look.gloves);
  }
  SWB.render.drawPlayerGlove(
    pen,
    x,
    k,
    f * (0.95 - 0.34 * smoothPose),
    look,
    time,
    n,
    lerpAngle(angle2, angle + p * 2.52, smoothPose),
  );
  pen.restore();
  return true;
};

const NEON_GLOVES = {
  /* tube néon : cuir noir, contour en verre lumineux qui grésille */
  tube: {
    base: "elite0",
    col: "#10111a",
    paint(pen, e, t, s) {
      const neon = s.neon || "#3ff7ff";
      const a = reducedMotion ? 1 : Math.sin(e / 37 + t) > 0.96 ? 0.45 : 0.85 + 0.15 * Math.sin(e / 210 + t);
      pen.strokeStyle = neon;
      pen.lineCap = "round";
      pen.shadowColor = neon;
      pen.shadowBlur = 14;
      for (const [lineWidth, alpha] of [
        [0.17, 0.35 * a],
        [0.075, a],
      ]) {
        pen.globalAlpha = alpha;
        pen.lineWidth = lineWidth;
        pen.beginPath();
        pen.ellipse(0, 0, 0.8, 0.66, 0, 0, Math.PI * 2);
        pen.stroke();
        for (const d of [-0.32, 0, 0.32]) {
          pen.beginPath();
          pen.moveTo(0.2, d);
          pen.quadraticCurveTo(0.55, d * 1.1, 0.7, d * 0.8);
          pen.stroke();
        }
      }
      pen.strokeStyle = "#ffffff";
      pen.shadowBlur = 0;
      pen.lineWidth = 0.03;
      pen.globalAlpha = 0.9 * a;
      pen.beginPath();
      pen.ellipse(0, 0, 0.8, 0.66, 0, 0, Math.PI * 2);
      pen.stroke();
      const l = ((e / 900 + t * 0.5) % 1) * Math.PI * 2;
      pen.fillStyle = "#ffffff";
      pen.globalAlpha = 1;
      pen.beginPath();
      pen.arc(Math.cos(l) * 0.8, Math.sin(l) * 0.66, 0.075, 0, Math.PI * 2);
      pen.fill();
    },
  },
  /* lever de soleil peint sur le cuir */
  aube: {
    base: "",
    col: "#ff9c5a",
    paint(pen, e, t) {
      const gradient = pen.createLinearGradient(-0.9, 0, 0.95, 0);
      gradient.addColorStop(0, "#3b1c5e");
      gradient.addColorStop(0.38, "#c2416b");
      gradient.addColorStop(0.66, "#ff8a4a");
      gradient.addColorStop(1, "#ffe08a");
      pen.fillStyle = gradient;
      pen.fillRect(-1.1, -1.1, 2.2, 2.2);
      const n = reducedMotion ? 0 : e / 2600;
      pen.save();
      pen.translate(-0.12, 0);
      for (let i = 0; i < 12; i++) {
        pen.fillStyle = i % 2 ? "rgba(255,240,190,.42)" : "rgba(255,214,130,.2)";
        pen.beginPath();
        pen.moveTo(0, 0);
        pen.arc(0, 0, 1.6, n + (i * Math.PI) / 6, n + ((i + 0.55) * Math.PI) / 6);
        pen.closePath();
        pen.fill();
      }
      pen.fillStyle = "#fff6d2";
      pen.shadowColor = "#ffd27a";
      pen.shadowBlur = 16;
      pen.beginPath();
      pen.arc(0, 0, 0.3 + 0.02 * Math.sin(e / 300), 0, Math.PI * 2);
      pen.fill();
      pen.restore();
    },
  },
  /* viseur : la mire se referme par à-coups, comme une esquive au millimètre */
  mire: {
    base: "",
    col: "#1a1420",
    paint(pen, e, t) {
      const s = reducedMotion ? 0.5 : (e / 1200 + t * 0.25) % 1;
      const radius = 0.72 - 0.4 * SWB.render.smoothPose(Math.min(1, s * 2.2));
      pen.strokeStyle = "rgba(255,122,95,.35)";
      pen.lineWidth = 0.025;
      for (let a = -4; a <= 4; a++) {
        pen.beginPath();
        pen.moveTo(a * 0.2, -1);
        pen.lineTo(a * 0.2, 1);
        pen.moveTo(-1, a * 0.2);
        pen.lineTo(1, a * 0.2);
        pen.stroke();
      }
      pen.strokeStyle = "#ff7a5f";
      pen.lineWidth = 0.09;
      pen.shadowColor = "#ff5a3a";
      pen.shadowBlur = 10;
      for (let i = 0; i < 4; i++) {
        pen.beginPath();
        pen.arc(0.05, 0, radius, (i * Math.PI) / 2 + 0.3 + s, (i * Math.PI) / 2 + 1.27 + s);
        pen.stroke();
      }
      pen.lineWidth = 0.055;
      pen.beginPath();
      pen.moveTo(-0.85, 0);
      pen.lineTo(-0.16, 0);
      pen.moveTo(0.26, 0);
      pen.lineTo(0.95, 0);
      pen.moveTo(0.05, -0.8);
      pen.lineTo(0.05, -0.2);
      pen.moveTo(0.05, 0.2);
      pen.lineTo(0.05, 0.8);
      pen.stroke();
      pen.fillStyle = s > 0.45 && s < 0.6 ? "#ffffff" : "#ffd2c4";
      pen.beginPath();
      pen.arc(0.05, 0, 0.09, 0, Math.PI * 2);
      pen.fill();
    },
  },
  /* or massif : lingots rivetés */
  lingot: {
    base: "metal",
    col: "#e9b93a",
    paint(pen, e, t) {
      for (const [x, n] of [
        [-0.62, 0],
        [-0.14, 1],
        [0.34, 0],
      ])
        for (let a = -2; a < 3; a++) {
          const l = a * 0.44 + (n ? 0.22 : 0);
          pen.fillStyle = "#fff0b0";
          pen.fillRect(x, l - 0.2, 0.42, 0.07);
          pen.fillStyle = "rgba(120,72,6,.55)";
          pen.fillRect(x, l + 0.14, 0.42, 0.07);
          pen.fillRect(x + 0.42, l - 0.2, 0.05, 0.41);
        }
      const x = ((e / 1700 + t * 0.2) % 1.6) * 2.6 - 1.7;
      pen.fillStyle = "rgba(255,255,240,.6)";
      pen.beginPath();
      pen.moveTo(x, -1);
      pen.lineTo(x + 0.26, -1);
      pen.lineTo(x - 0.2, 1);
      pen.lineTo(x - 0.46, 1);
      pen.closePath();
      pen.fill();
    },
  },
  /* hologramme : film irisé dont la teinte suit l'angle du poing */
  irise: {
    base: "",
    col: "#dff6ff",
    paint(pen, e, t, s, n) {
      const a = (reducedMotion ? 0 : e / 14) + n * 90 + t * 60;
      for (let i = 0; i < 9; i++) {
        pen.fillStyle = `hsla(${(a + i * 34) % 360},95%,${68 + (i % 2) * 12}%,.8)`;
        pen.beginPath();
        pen.moveTo(-1.1 + i * 0.27, -1);
        pen.lineTo(-0.78 + i * 0.27, -1);
        pen.lineTo(-1.25 + i * 0.27, 1);
        pen.lineTo(-1.57 + i * 0.27, 1);
        pen.closePath();
        pen.fill();
      }
      pen.strokeStyle = "rgba(255,255,255,.75)";
      pen.lineWidth = 0.035;
      for (const [x, y] of [
        [-0.4, -0.3],
        [0.2, 0.32],
        [0.45, -0.28],
      ]) {
        pen.beginPath();
        pen.moveTo(x - 0.17, y);
        pen.lineTo(x, y - 0.17);
        pen.lineTo(x + 0.17, y);
        pen.lineTo(x, y + 0.17);
        pen.closePath();
        pen.stroke();
      }
    },
  },
};

SWB.render.drawBoxGlove = function (pen, x, y, n, angle, look, r, d, f) {
  const neonGlove = NEON_GLOVES[look.gfx];
  if (!neonGlove) return SWB.render.drawBaseGlove(pen, x, y, n, angle, look, r, d, f);
  const neon = look.gloves && /^#/.test(look.gloves) ? look.gloves : neonGlove.col;
  if (look.gglow && save.settings.dfx !== "off") {
    const gradient = pen.createRadialGradient(x, y, n * 0.7, x, y, n * 2);
    gradient.addColorStop(0, SWB.render.mixHex(neon, "#ffffff", 0.1) + "b0");
    gradient.addColorStop(1, neon + "00");
    pen.fillStyle = gradient;
    pen.fillRect(x - n * 2, y - n * 2, n * 4, n * 4);
  }
  SWB.render.drawBaseGlove(
    pen,
    x,
    y,
    n,
    angle,
    {
      ...look,
      gfx: neonGlove.base === "metal" ? "metal" : "",
      gloves: neonGlove.col,
      gcuff: look.gcuff || neonShade(neon, -0.45),
      gglow: false,
    },
    r,
    d,
    f,
  );
  pen.save();
  pen.translate(x, y);
  pen.rotate(f ? 0 : angle);
  pen.scale(n, n);
  pen.beginPath();
  if (f) {
    pen.arc(0, 0, 0.92, 0, Math.PI * 2);
  } else {
    pen.ellipse(0, 0, 0.94, 0.8, 0, 0, Math.PI * 2);
  }
  pen.clip();
  try {
    neonGlove.paint(pen, r, d || 1, { neon: neon }, angle);
  } catch (err) {
    SWB.engine.reportIncident("render.luxGlove", err);
  }
  const gradient = pen.createRadialGradient(0.3, -0.35, 0.1, 0, 0, 1.05);
  pen.shadowBlur = 0;
  pen.globalAlpha = 1;
  gradient.addColorStop(0, "rgba(255,255,255,.28)");
  gradient.addColorStop(0.5, "rgba(255,255,255,0)");
  gradient.addColorStop(1, "rgba(6,4,20,.42)");
  pen.fillStyle = gradient;
  pen.fillRect(-1.1, -1.1, 2.2, 2.2);
  pen.restore();
  pen.save();
  pen.translate(x, y);
  pen.rotate(f ? 0 : angle);
  pen.strokeStyle = COLORS.ink;
  pen.lineWidth = Math.max(1.4, n * 0.13);
  pen.beginPath();
  if (f) {
    pen.arc(0, 0, n * 0.98, 0, Math.PI * 2);
  } else {
    pen.ellipse(0, 0, n, n * 0.86, 0, 0, Math.PI * 2);
  }
  pen.stroke();
  pen.restore();
};

const UPPER_ARM_LENGTH = 0.72;
const FOREARM_LENGTH = 0.72;
const OPEN_HANDS = new Set(["plate", "ouverte", "index", "v", "pouce", "L", "griffe"]);

const obsidianOrHemo = (o, e) => (hemoGlovePass ? e : o);

const isPlainGlove = (look) => !!look && !look.gtype && !look.gfx && !look.gpat && !look.box;
const GESTURE_INK = "#120f1c";
const gestureState = new WeakMap();
