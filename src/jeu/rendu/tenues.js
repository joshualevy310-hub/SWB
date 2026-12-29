/* Tenues, capes et épaulières */

SWB.render.patternIn = function (pen, x, s, n, a, l, r, d, f, u, p = true, path = null) {
  const c = pen.getTransform();
  const list = [];
  const g = (y, v) => {
    const point = c.transformPoint(new DOMPoint(y, v));
    return path ? pen.isPointInPath(path, point.x, point.y) : pen.isPointInPath(point.x, point.y);
  };
  let b = 0;
  for (let y = s + f; y <= l - f * 0.5; y += d, b++) {
    const v = p && b % 2 ? r / 2 : 0;
    const A = Math.ceil((a - n) / r) + 1;
    for (let S = -A; S <= A; S++) {
      const P = x + v + S * r;
      if (!(P < n || P > a)) {
        if (
          g(P, y) &&
          g(P - f, y - f) &&
          g(P + f, y - f) &&
          g(P - f, y + f) &&
          g(P + f, y + f) &&
          g(P, y - f * 1.1) &&
          g(P, y + f * 1.1)
        ) {
          list.push([P, y]);
        }
      }
    }
  }
  pen.save();
  if (path) pen.clip(path);
  else pen.clip();
  list.forEach(([y, v], index) => u(y, v, index));
  pen.restore();
};

SWB.render.cardChain = function (pen, point, point2, n, a, l, r, d) {
  const f = Math.atan2(point2.y - point.y, point2.x - point.x) - Math.PI / 2;
  for (let i = 0; i < n; i++) {
    const p = (i + 0.5) / n;
    const shardRandom = SWB.ui.shardRandom(r + i * 7.3);
    SWB.emotes.royalCard(
      pen,
      lerp(point.x, point2.x, p) + (shardRandom - 0.5) * a * 0.25,
      lerp(point.y, point2.y, p),
      a,
      a * 1.38,
      f + (shardRandom - 0.5) * 0.5 + Math.sin(l / 520 + r + i) * 0.05,
      1,
      d && (r + i) % 5 === 0,
      1,
    );
  }
};

SWB.render.drawCarteOutfit = function (pen, t, s, n, a, l) {
  const { neck: point, hip: point2, u: f, t: u, front: p, SV: c } = s;
  const h = p && !c;
  let g = 0;
  a((limb) => {
    g++;
    const v = Math.sign(limb.kx - point2.x) || (g === 1 ? -1 : 1);
    const point = { x: point2.x + v * 0.16 * f, y: point2.y };
    SWB.render.cardChain(pen, point, { x: limb.kx, y: limb.ky }, 3, f * 0.3, u, 40 + g * 11, h);
    SWB.render.cardChain(pen, { x: limb.kx, y: limb.ky }, { x: limb.fx, y: limb.fy }, 3, f * 0.28, u, 70 + g * 11, h);
  });
  let b = 0;
  for (let i = 0; i < 6; i++)
    for (const v of i % 2 ? [-0.55, 0.55] : [-0.75, 0, 0.75]) {
      const point = n(0.06 + i * 0.17, v);
      const shardRandom = SWB.ui.shardRandom(b * 3.7 + 5);
      SWB.emotes.royalCard(
        pen,
        point.x,
        point.y,
        f * 0.34,
        f * 0.46,
        (shardRandom - 0.5) * 0.6 + Math.sin(u / 600 + b) * 0.05,
        1,
        h && b % 4 === 1,
        1,
      );
      b++;
    }
  for (let i = 0; i < 3; i++) {
    const v = u / 1400 + i * 2.09;
    const A = Math.sin(v);
    if (!(l ? A > 0 : A < 0)) {
      SWB.emotes.royalCard(
        pen,
        lerp(point.x, point2.x, 0.5) + Math.cos(v) * f * 1.25,
        lerp(point.y, point2.y, 0.3 + i * 0.25) + Math.sin(u / 900 + i) * f * 0.15,
        f * 0.22,
        f * 0.3,
        v * 2,
        Math.cos(u / 300 + i),
        h,
        0.9,
      );
    }
  }
};

SWB.render.cardArm = function (pen, point3, point4, point2, a, l, r, d) {
  SWB.render.cardChain(pen, point3, point4, 3, a * 0.27, l, r > 0 ? 100 : 130, d);
  SWB.render.cardChain(pen, point4, point2, 2, a * 0.25, l, r > 0 ? 160 : 190, d);
};

SWB.render.drawObsidianOutfit = function (pen, t, s, n, a, l) {
  const { neck: point, hip: point2, cbx: f, bot: u, hw: p, sw2: c, u: h, t: g, front: b, SV: y } = s;
  const v = b && !y;
  const color = "#d4a84a";
  const color2 = "#ffe3a0";
  const P = (k, L, R, I) => {
    const gradient = pen.createLinearGradient(k, L, R, I);
    gradient.addColorStop(0, "#2a0b55");
    gradient.addColorStop(0.5, "#5a1fd1");
    gradient.addColorStop(1, "#14052b");
    return gradient;
  };
  const x = (k, L, R, I, E, D) => {
    pen.save();
    pen.globalCompositeOperation = "lighter";
    for (let i = 0; i < E; i++) {
      const x = k + (SWB.ui.shardRandom(i + D) - 0.5) * R;
      const y = L + (SWB.ui.shardRandom(i * 3 + D) - 0.5) * I;
      const alpha = 0.4 + 0.6 * Math.abs(Math.sin(g / (380 + i * 40) + i));
      pen.globalAlpha = alpha;
      pen.fillStyle = i % 4 ? "#e9d8ff" : "#ffffff";
      pen.beginPath();
      pen.arc(x, y, Math.max(0.7, h * 0.025 * (0.6 + SWB.ui.shardRandom(i + 50))), 0, Math.PI * 2);
      pen.fill();
    }
    pen.globalAlpha = 0.55;
    pen.fillStyle = "#b46bff";
    pen.font = `700 ${Math.round(h * 0.2)}px serif`;
    pen.textAlign = "center";
    pen.textBaseline = "middle";
    for (let i = 0; i < 2; i++)
      pen.fillText(
        "♦",
        k + (SWB.ui.shardRandom(i + D + 9) - 0.5) * R * 0.7,
        L + (SWB.ui.shardRandom(i + D + 4) - 0.5) * I * 0.7,
      );
    pen.restore();
  };
  pen.save();
  pen.clip();
  {
    const gradient = pen.createLinearGradient(point.x - p * 1.3, 0, point.x + p * 1.3, 0);
    gradient.addColorStop(0, "#221833");
    gradient.addColorStop(0.5, "#0d0a14");
    gradient.addColorStop(1, "#050308");
    pen.fillStyle = gradient;
    pen.fillRect(point.x - h * 3, point.y - h, h * 6, u - point.y + h * 3);
  }
  if (v) {
    const point = n(0.05, -0.3);
    const point2 = n(1, -0.42);
    const point3 = n(1, 0.42);
    const point4 = n(0.05, 0.3);
    pen.fillStyle = P(point.x, point.y, point3.x, point3.y);
    pen.beginPath();
    pen.moveTo(point.x, point.y);
    pen.lineTo(point2.x, point2.y);
    pen.lineTo(n(1.05, 0).x, n(1.05, 0).y + h * 0.12);
    pen.lineTo(point3.x, point3.y);
    pen.lineTo(point4.x, point4.y);
    pen.closePath();
    pen.fill();
    pen.strokeStyle = "rgba(255,227,160,.35)";
    pen.lineWidth = Math.max(1, h * 0.02);
    for (const O of [0.3, 0.55, 0.8]) {
      const point = n(O, -0.35);
      const point2 = n(O, 0.35);
      SWB.engine.line(pen, point.x, point.y, point2.x, point2.y);
    }
    pen.fillStyle = color;
    for (const O of [0.38, 0.56, 0.74]) {
      const point = n(O, 0);
      pen.beginPath();
      pen.arc(point.x, point.y, h * 0.035, 0, Math.PI * 2);
      pen.fill();
    }
    for (const side of [-1, 1]) {
      const point = n(0.02, side * 0.32);
      const point2 = n(0.6, side * 0.55);
      const point3 = n(0.62, side * 0.98);
      const point4 = n(0.02, side * 1);
      pen.fillStyle = "#0d0a14";
      pen.beginPath();
      pen.moveTo(point.x, point.y);
      pen.lineTo(point2.x, point2.y);
      pen.lineTo(point3.x, point3.y);
      pen.lineTo(point4.x, point4.y);
      pen.closePath();
      pen.fill();
      pen.strokeStyle = color;
      pen.lineWidth = Math.max(1, h * 0.03);
      SWB.engine.line(pen, point.x, point.y, point2.x, point2.y);
      const point5 = n(0.06, side * 0.36);
      const K = n(0.4, side * 0.5);
      pen.fillStyle = "#5a1fd1";
      pen.beginPath();
      pen.moveTo(point5.x, point5.y);
      pen.lineTo(K.x, K.y);
      pen.lineTo(n(0.2, side * 0.75).x, n(0.2, side * 0.75).y);
      pen.closePath();
      pen.fill();
    }
    pen.strokeStyle = color2;
    pen.lineWidth = Math.max(1, h * 0.022);
    pen.setLineDash([h * 0.04, h * 0.03]);
    const point5 = n(0.62, 0.05);
    const D = n(0.8, 0.5);
    pen.beginPath();
    pen.moveTo(point5.x, point5.y);
    pen.quadraticCurveTo((point5.x + D.x) / 2, D.y + h * 0.18, D.x, D.y);
    pen.stroke();
    pen.setLineDash([]);
  } else if (l) {
    pen.strokeStyle = "rgba(212,168,74,.55)";
    pen.lineWidth = Math.max(1, h * 0.03);
    const point = n(0.15, 0);
    const point2 = n(1, 0);
    SWB.engine.line(pen, point.x, point.y, point2.x, point2.y);
    pen.beginPath();
    const point3 = n(0.55, 0);
    pen.moveTo(point3.x, point3.y - h * 0.22);
    pen.quadraticCurveTo(point3.x + h * 0.25, point3.y, point3.x, point3.y + h * 0.22);
    pen.quadraticCurveTo(point3.x - h * 0.25, point3.y, point3.x, point3.y - h * 0.22);
    pen.stroke();
  }
  {
    const k = ((g / 2200) % 1.6) - 0.3;
    const lerp2 = lerp(point.x - p * 1.5, point.x + p * 1.5, k);
    const gradient = pen.createLinearGradient(lerp2 - h * 0.35, 0, lerp2 + h * 0.35, 0);
    gradient.addColorStop(0, "rgba(180,107,255,0)");
    gradient.addColorStop(0.5, "rgba(180,107,255,0.22)");
    gradient.addColorStop(1, "rgba(180,107,255,0)");
    pen.fillStyle = gradient;
    pen.fillRect(point.x - h * 3, point.y - h, h * 6, h * 6);
  }
  pen.restore();
  {
    const k = Math.sin(g / 420) * h * 0.12;
    const L = 1.35 * h;
    for (const R of y ? [-y] : [-1, 1]) {
      const I = point2.x + R * p * 0.15;
      const E = point2.x + R * p * 1.1;
      const D = point2.y - 0.05 * h;
      pen.save();
      pen.beginPath();
      pen.moveTo(I, D);
      pen.lineTo(E, D);
      pen.quadraticCurveTo(E + R * h * 0.25 + k, D + L * 0.6, E + R * h * 0.1 + k, D + L);
      pen.lineTo(I + R * h * 0.25 + k * 0.7, D + L * 0.85);
      pen.closePath();
      pen.fillStyle = "#0d0a14";
      pen.fill();
      pen.strokeStyle = COLORS.ink;
      pen.lineWidth = h * 0.035;
      pen.stroke();
      pen.clip();
      pen.globalAlpha = l || y ? 1 : 0.55;
      pen.fillStyle = P(I, D, E, D + L);
      pen.fillRect(Math.min(I, E) - h, D + L * 0.25, Math.abs(E - I) + h * 2, L);
      x((I + E) / 2 + R * h * 0.1, D + L * 0.65, Math.abs(E - I) + h * 0.3, L * 0.6, 7, R > 0 ? 11 : 23);
      pen.restore();
      pen.save();
      pen.strokeStyle = color;
      pen.lineWidth = Math.max(1, h * 0.035);
      pen.beginPath();
      pen.moveTo(E, D + h * 0.05);
      pen.quadraticCurveTo(E + R * h * 0.25 + k, D + L * 0.6, E + R * h * 0.1 + k, D + L);
      pen.lineTo(I + R * h * 0.25 + k * 0.7, D + L * 0.85);
      pen.stroke();
      pen.restore();
    }
  }
  for (const k of y ? [-y] : [-1, 1]) {
    pen.save();
    pen.strokeStyle = COLORS.ink;
    pen.lineWidth = h * 0.035;
    const x = point.x + k * 0.1 * h;
    const y = point.y + 0.06 * h;
    pen.fillStyle = "#0d0a14";
    pen.beginPath();
    pen.moveTo(x, y);
    pen.lineTo(point.x + k * 0.78 * h, point.y - 0.25 * h);
    pen.lineTo(point.x + k * 1 * h, point.y - 1.05 * h);
    pen.quadraticCurveTo(point.x + k * 0.45 * h, point.y - 0.55 * h, point.x + k * 0.3 * h, point.y - 0.5 * h);
    pen.quadraticCurveTo(point.x + k * 0.22 * h, point.y - 0.1 * h, x, y);
    pen.closePath();
    pen.fill();
    pen.stroke();
    if (!l) {
      pen.fillStyle = P(point.x, point.y - h, point.x + k * h, point.y);
      pen.beginPath();
      pen.moveTo(x + k * 0.07 * h, y - 0.05 * h);
      pen.lineTo(point.x + k * 0.7 * h, point.y - 0.28 * h);
      pen.lineTo(point.x + k * 0.88 * h, point.y - 0.9 * h);
      pen.quadraticCurveTo(point.x + k * 0.45 * h, point.y - 0.5 * h, point.x + k * 0.3 * h, point.y - 0.42 * h);
      pen.closePath();
      pen.fill();
    }
    pen.strokeStyle = color;
    pen.lineWidth = Math.max(1, h * 0.03);
    pen.beginPath();
    pen.moveTo(point.x + k * 0.78 * h, point.y - 0.25 * h);
    pen.lineTo(point.x + k * 1 * h, point.y - 1.05 * h);
    pen.stroke();
    pen.restore();
  }
  if (!l) {
    const x = point.x + (y ? y * 0.1 * h : 0);
    const y2 = point.y + 0.14 * h;
    const R = 0.5 + 0.5 * Math.sin(g / 320);
    pen.save();
    pen.shadowColor = "#b46bff";
    pen.shadowBlur = h * (0.25 + 0.3 * R);
    pen.fillStyle = "#9b5cff";
    pen.strokeStyle = color;
    pen.lineWidth = Math.max(1, h * 0.03);
    pen.beginPath();
    pen.moveTo(x, y2 - h * 0.13);
    pen.lineTo(x + h * 0.09, y2);
    pen.lineTo(x, y2 + h * 0.13);
    pen.lineTo(x - h * 0.09, y2);
    pen.closePath();
    pen.fill();
    pen.stroke();
    pen.shadowBlur = 0;
    pen.fillStyle = "rgba(255,255,255,.8)";
    pen.beginPath();
    pen.moveTo(x - h * 0.02, y2 - h * 0.08);
    pen.lineTo(x + h * 0.02, y2 - h * 0.02);
    pen.lineTo(x - h * 0.03, y2);
    pen.closePath();
    pen.fill();
    pen.restore();
  }
  a((limb) => {
    pen.save();
    pen.lineCap = "butt";
    const lerp2 = lerp(limb.ky, limb.fy, 0.78);
    const lerp3 = lerp(limb.ky, limb.fy, 0.86);
    const lerp4 = lerp(limb.kx, limb.fx, 0.78);
    const lerp5 = lerp(limb.kx, limb.fx, 0.86);
    pen.strokeStyle = color;
    pen.lineWidth = h * 0.2;
    SWB.engine.line(pen, lerp4, lerp2, lerp5, lerp3);
    pen.restore();
  });
};

SWB.render.drawOutfitFx = function (pen, t, s) {
  const {
    neck: point,
    cbx: a,
    bot: l,
    hw: r,
    sw2: d,
    u: f,
    t: u,
    front: p,
    SV: c,
    YAW: h,
    LEGP: g,
    st: rig,
    lk: y,
  } = s;
  const v = !p && !c;
  const A = (P, x) => ({ x: lerp(point.x, a, P) + x * lerp(d, r, P), y: lerp(point.y, l, P) });
  const S = (P) => {
    if (g)
      for (const side of [-1, 1]) {
        const k = g[side];
        if (k) {
          P(k, side);
        }
      }
  };
  if (t.fx === "xmas") {
    try {
      SWB.render.drawChristmasOutfit(pen, t, s, A, S, v);
    } catch (err) {
      SWB.engine.reportIncident("render.drawOutfitFx.1", err);
    }
    return;
  }
  if (t.fx === "mort") {
    const hip = s.hip || { x: a, y: l };
    const x = 0.55 + 0.45 * Math.sin(u / 240);
    const k = (R, I) => ({ x: lerp(point.x, a, R) + I * lerp(d, r, R), y: lerp(point.y, l, R) });
    const L = (R, I) => {
      pen.save();
      pen.lineCap = "round";
      pen.lineJoin = "round";
      pen.shadowColor = "#ff1a2a";
      pen.shadowBlur = f * 0.28 * x;
      pen.strokeStyle = `rgba(255,35,50,${0.5 + 0.45 * x})`;
      pen.lineWidth = Math.max(1, f * I);
      for (const E of R) {
        pen.beginPath();
        E.forEach((D, index) => (index ? pen.lineTo(D.x, D.y) : pen.moveTo(D.x, D.y)));
        pen.stroke();
      }
      pen.shadowBlur = 0;
      pen.strokeStyle = `rgba(255,190,170,${0.35 + 0.35 * x})`;
      pen.lineWidth = Math.max(0.5, f * I * 0.35);
      for (const E of R) {
        pen.beginPath();
        E.forEach((D, index) => (index ? pen.lineTo(D.x, D.y) : pen.moveTo(D.x, D.y)));
        pen.stroke();
      }
      pen.restore();
    };
    pen.save();
    try {
      clipTorso(pen);
    } catch (err) {
      SWB.engine.reportIncident("render.drawOutfitFx.2", err);
    }
    if (p && !c) {
      L(
        [
          [k(0.12, -0.92), k(0.26, -0.7), k(0.38, -0.84), k(0.55, -0.66), k(0.7, -0.8), k(0.92, -0.6)],
          [k(0.38, -0.84), k(0.46, -1)],
          [k(0.62, -0.7), k(0.74, -0.52)],
          [k(0.18, 0.95), k(0.34, 0.74), k(0.5, 0.9), k(0.64, 0.7), k(0.86, 0.86)],
          [k(0.5, 0.9), k(0.58, 1.02)],
          [k(0.7, 0.75), k(0.8, 0.58)],
        ],
        0.04,
      );
    } else if (v) {
      pen.strokeStyle = "rgba(0,0,0,0.5)";
      pen.lineWidth = Math.max(1, f * 0.03);
      const point = k(0.06, 0);
      const point2 = k(1, 0);
      SWB.engine.line(pen, point.x, point.y, point2.x, point2.y);
      L(
        [
          [k(0.1, -0.7), k(0.3, -0.4), k(0.42, -0.62), k(0.62, -0.3), k(0.8, -0.55), k(1, -0.2)],
          [k(0.15, 0.8), k(0.35, 0.45), k(0.55, 0.72), k(0.75, 0.38), k(0.95, 0.6)],
          [k(0.42, -0.62), k(0.5, -0.9)],
          [k(0.55, 0.72), k(0.68, 0.95)],
        ],
        0.04,
      );
    }
    pen.restore();
    if (!c) {
      const R = l - f * 0.02;
      const I = f * 0.62;
      const E = (list) => {
        pen.save();
        pen.shadowColor = "#ff1a2a";
        pen.shadowBlur = f * 0.22 * x;
        pen.strokeStyle = `rgba(255,40,55,${0.6 + 0.35 * x})`;
        pen.lineWidth = Math.max(1, f * 0.045);
        pen.lineCap = "round";
        pen.beginPath();
        list.forEach(($, index) => (index ? pen.lineTo($.x, $.y) : pen.moveTo($.x, $.y)));
        pen.stroke();
        pen.restore();
      };
      const D = Math.sin(u / 420) * f * 0.03;
      if (p)
        for (const side of [-1, 1]) {
          const point = { x: a + side * r * 1.02, y: R };
          const point2 = { x: a + side * f * 0.05, y: R };
          const point3 = { x: a + side * f * 0.24 + D, y: R + I };
          const point4 = { x: a + side * (r + f * 0.14) + D, y: R + I * 0.92 };
          pen.fillStyle = "#140608";
          pen.strokeStyle = "#000";
          pen.lineWidth = Math.max(1, f * 0.05);
          pen.beginPath();
          pen.moveTo(point.x, point.y);
          pen.lineTo(point2.x, point2.y);
          pen.quadraticCurveTo(a + side * f * 0.1, R + I * 0.5, point3.x, point3.y);
          pen.lineTo(point4.x, point4.y);
          pen.closePath();
          pen.fill();
          pen.stroke();
          E([point2, { x: a + side * f * 0.1, y: R + I * 0.5 }, point3]);
          L(
            [
              [
                { x: lerp(point.x, point4.x, 0.2), y: lerp(point.y, point4.y, 0.2) },
                { x: lerp(point.x, point3.x, 0.45), y: R + I * 0.45 },
                { x: lerp(point.x, point4.x, 0.75) - side * f * 0.05, y: R + I * 0.8 },
              ],
            ],
            0.03,
          );
        }
      else {
        const point = { x: a - r * 1.02, y: R };
        const point2 = { x: a + r * 1.02, y: R };
        const point3 = { x: a - r - f * 0.12 + D, y: R + I };
        const point4 = { x: a + r + f * 0.12 + D, y: R + I };
        pen.fillStyle = "#140608";
        pen.strokeStyle = "#000";
        pen.lineWidth = Math.max(1, f * 0.05);
        pen.beginPath();
        pen.moveTo(point.x, point.y);
        pen.lineTo(point2.x, point2.y);
        pen.lineTo(point4.x, point4.y);
        pen.lineTo(point3.x, point3.y);
        pen.closePath();
        pen.fill();
        pen.stroke();
        pen.strokeStyle = "rgba(0,0,0,0.7)";
        pen.lineWidth = Math.max(1, f * 0.035);
        SWB.engine.line(pen, a + D * 0.5, R + I * 0.35, a + D, R + I);
        L(
          [
            [
              { x: lerp(point.x, point3.x, 0.3), y: R + I * 0.3 },
              { x: a - f * 0.12, y: R + I * 0.55 },
              { x: lerp(point.x, point3.x, 0.9) + f * 0.1, y: R + I * 0.9 },
            ],
            [
              { x: lerp(point2.x, point4.x, 0.2), y: R + I * 0.2 },
              { x: a + f * 0.15, y: R + I * 0.6 },
            ],
          ],
          0.03,
        );
      }
    }
    if (!c) {
      S((limb, I) => {
        const E = { x: lerp(hip.x, limb.kx, 0.25) + I * f * 0.06, y: lerp(hip.y, limb.ky, 0.25) };
        const D = { x: limb.kx, y: limb.ky };
        const point = { x: limb.fx, y: limb.fy };
        const $ = (point, point2, V, U) => ({ x: lerp(point.x, point2.x, V) + U * f, y: lerp(point.y, point2.y, V) });
        L(
          [
            [
              E,
              $(E, D, 0.4, 0.07 * I),
              $(E, D, 0.75, -0.05 * I),
              D,
              $(D, point, 0.35, 0.06 * I),
              $(D, point, 0.7, -0.04 * I),
            ],
            [$(E, D, 0.4, 0.07 * I), $(E, D, 0.55, 0.15 * I)],
            [$(D, point, 0.35, 0.06 * I), $(D, point, 0.48, -0.08 * I)],
          ],
          0.035,
        );
        pen.save();
        pen.fillStyle = "#0b0506";
        pen.strokeStyle = "#000";
        pen.lineWidth = Math.max(1, f * 0.035);
        pen.beginPath();
        pen.ellipse(point.x + I * f * 0.05, point.y - f * 0.06, f * 0.27, f * 0.12, 0, 0, Math.PI * 2);
        pen.fill();
        pen.stroke();
        pen.shadowColor = "#ff1a2a";
        pen.shadowBlur = f * 0.2 * x;
        pen.strokeStyle = "#e0102a";
        pen.lineWidth = Math.max(1, f * 0.045);
        pen.beginPath();
        pen.ellipse(point.x + I * f * 0.05, point.y - f * 0.04, f * 0.27, f * 0.1, 0, 0.15 * Math.PI, 0.85 * Math.PI);
        pen.stroke();
        pen.shadowBlur = 0;
        pen.fillStyle = "rgba(255,255,255,0.25)";
        pen.beginPath();
        pen.ellipse(point.x + I * f * 0.02, point.y - f * 0.12, f * 0.1, f * 0.03, 0, 0, Math.PI * 2);
        pen.fill();
        pen.restore();
      });
    }
    return;
  }
  if (t.fx === "hallo") {
    try {
      SWB.render.drawHalloweenOutfit(pen, t, s, A, S, v);
    } catch (err) {
      SWB.engine.reportIncident("render.drawOutfitFx.3", err);
    }
    return;
  }
  if (t.fx === "obsi") {
    try {
      SWB.render.drawObsidianOutfit(pen, t, s, A, S, v);
    } catch (err) {
      SWB.engine.reportIncident("render.drawOutfitFx.4", err);
    }
    return;
  }
  if (t.fx === "verre") {
    try {
      SWB.render.glassOutfit(pen, t, s, A, S, v);
    } catch (err) {
      SWB.engine.reportIncident("render.glassOutfit", err);
    }
    return;
  }
  if (t.fx === "eclipse") {
    try {
      SWB.render.eclOutfit(pen, t, s, A, S);
    } catch (err) {
      SWB.engine.reportIncident("render.eclOutfit", err);
    }
    return;
  }
  if (t.fx === "carte") {
    try {
      SWB.render.drawCarteOutfit(pen, t, s, A, S, v);
    } catch (err) {
      SWB.engine.reportIncident("render.drawOutfitFx.5", err);
    }
    return;
  }
  if (t.fx === "hero") {
    S((limb) => {
      const lerp2 = lerp(limb.kx, limb.fx, 0.42);
      const lerp3 = lerp(limb.ky, limb.fy, 0.42);
      pen.lineCap = "round";
      pen.strokeStyle = COLORS.ink;
      pen.lineWidth = f * 0.42;
      SWB.engine.line(pen, lerp2, lerp3, limb.fx, limb.fy);
      pen.strokeStyle = "#c81e3a";
      pen.lineWidth = f * 0.32;
      SWB.engine.line(pen, lerp2, lerp3, limb.fx, limb.fy);
      pen.strokeStyle = "#f2c14e";
      pen.lineWidth = f * 0.1;
      const angle = Math.atan2(limb.fy - lerp3, limb.fx - lerp2);
      const R = -Math.sin(angle) * f * 0.17;
      const I = Math.cos(angle) * f * 0.17;
      SWB.engine.line(pen, lerp2 - R, lerp3 - I, lerp2 + R, lerp3 + I);
      pen.strokeStyle = "rgba(255,255,255,0.25)";
      pen.lineWidth = f * 0.06;
      SWB.engine.line(
        pen,
        lerp(lerp2, limb.fx, 0.2) - R * 0.4,
        lerp(lerp3, limb.fy, 0.2) - I * 0.4,
        lerp(lerp2, limb.fx, 0.85) - R * 0.4,
        lerp(lerp3, limb.fy, 0.85) - I * 0.4,
      );
    });
    pen.save();
    clipTorso(pen);
    {
      const point2 = A(0, -1);
      const point3 = A(1, 1);
      const gradient = pen.createLinearGradient(point2.x, point2.y, point3.x, point3.y);
      gradient.addColorStop(0, "#3f6cf0");
      gradient.addColorStop(0.45, "#1b3fae");
      gradient.addColorStop(1, "#0d1f66");
      pen.fillStyle = gradient;
      pen.fillRect(point.x - f * 3, point.y - f, f * 6, l - point.y + f * 2);
    }
    for (const side of [-1, 1]) {
      pen.strokeStyle = "#c81e3a";
      pen.lineWidth = f * 0.16;
      pen.beginPath();
      for (let i = 0; i <= 6; i++) {
        const point = A(0.12 + i * 0.15, side * 0.98);
        if (i) {
          pen.lineTo(point.x, point.y);
        } else {
          pen.moveTo(point.x, point.y);
        }
      }
      pen.stroke();
      pen.strokeStyle = "#f2c14e";
      pen.lineWidth = f * 0.03;
      pen.beginPath();
      for (let i = 0; i <= 6; i++) {
        const point = A(0.12 + i * 0.15, side * 0.82);
        if (i) {
          pen.lineTo(point.x, point.y);
        } else {
          pen.moveTo(point.x, point.y);
        }
      }
      pen.stroke();
    }
    if (!c) {
      pen.strokeStyle = "rgba(0,0,20,0.28)";
      pen.lineWidth = Math.max(1, f * 0.04);
      if (v) {
        const point = A(0.08, 0);
        const point2 = A(0.95, 0);
        SWB.engine.line(pen, point.x, point.y, point2.x, point2.y);
        for (const side of [-1, 1]) {
          const point = A(0.3, side * 0.45);
          pen.beginPath();
          pen.ellipse(point.x, point.y, r * 0.4, f * 0.22, side * 0.5, Math.PI * 0.2, Math.PI * 1.1);
          pen.stroke();
        }
      } else {
        for (const side of [-1, 1]) {
          const point = A(0.3, side * 0.42);
          pen.beginPath();
          pen.ellipse(point.x, point.y, r * 0.42 * (1 - 0.5 * h), f * 0.16, 0, 0.1 * Math.PI, 0.9 * Math.PI);
          pen.stroke();
        }
        for (const x of [0.52, 0.66, 0.8])
          for (const side of [-1, 1]) {
            const point = A(x, side * 0.04);
            const point2 = A(x + 0.02, side * 0.36);
            SWB.engine.line(pen, point.x, point.y, point2.x, point2.y);
          }
      }
      pen.fillStyle = "rgba(255,255,255,0.16)";
      const point = A(0.25, -0.55);
      pen.beginPath();
      pen.ellipse(point.x, point.y, f * 0.1, f * 0.3, 0.25, 0, Math.PI * 2);
      pen.fill();
    }
    pen.restore();
    if (p && !c) {
      const point = A(0.3, 0);
      const x = f * 0.36 * (1 - 0.4 * h);
      const k = 0.5 + 0.5 * Math.sin(u / 300);
      const L = () => {
        pen.beginPath();
        pen.moveTo(point.x - x, point.y - x * 0.7);
        pen.lineTo(point.x + x, point.y - x * 0.7);
        pen.lineTo(point.x + x * 0.82, point.y + x * 0.25);
        pen.lineTo(point.x, point.y + x * 1.05);
        pen.lineTo(point.x - x * 0.82, point.y + x * 0.25);
        pen.closePath();
      };
      pen.save();
      pen.shadowColor = "#ffd36a";
      pen.shadowBlur = f * (0.35 + 0.25 * k);
      pen.fillStyle = "#f2c14e";
      pen.strokeStyle = COLORS.ink;
      pen.lineWidth = f * 0.045;
      L();
      pen.fill();
      pen.restore();
      L();
      pen.stroke();
      pen.save();
      L();
      pen.clip();
      const gradient = pen.createLinearGradient(point.x, point.y - x, point.x, point.y + x);
      gradient.addColorStop(0, "#e0283a");
      gradient.addColorStop(1, "#7a0a16");
      pen.fillStyle = gradient;
      pen.beginPath();
      pen.moveTo(point.x - x * 0.78, point.y - x * 0.55);
      pen.lineTo(point.x + x * 0.78, point.y - x * 0.55);
      pen.lineTo(point.x + x * 0.64, point.y + x * 0.18);
      pen.lineTo(point.x, point.y + x * 0.85);
      pen.lineTo(point.x - x * 0.64, point.y + x * 0.18);
      pen.closePath();
      pen.fill();
      SWB.render.cometGlyph(pen, point.x, point.y + x * 0.05, x * 0.55, "#fff4c8");
      const I = (u % 2600) / 2600;
      if (I < 0.35) {
        const x2 = point.x - x * 1.4 + (I / 0.35) * x * 2.8;
        pen.globalCompositeOperation = "lighter";
        const gradient = pen.createLinearGradient(x2 - x * 0.3, 0, x2 + x * 0.3, 0);
        gradient.addColorStop(0, "rgba(255,255,255,0)");
        gradient.addColorStop(0.5, "rgba(255,255,255,0.75)");
        gradient.addColorStop(1, "rgba(255,255,255,0)");
        pen.fillStyle = gradient;
        pen.save();
        pen.translate(x2, point.y);
        pen.rotate(0.5);
        pen.fillRect(-x * 0.3, -x * 2, x * 0.6, x * 4);
        pen.restore();
      }
      pen.restore();
    }
    if (v)
      for (const side of [-1, 1]) {
        const point = A(0.03, side * 0.85);
        pen.fillStyle = "#f2c14e";
        pen.strokeStyle = COLORS.ink;
        pen.lineWidth = f * 0.03;
        pen.beginPath();
        pen.arc(point.x, point.y, f * 0.09, 0, Math.PI * 2);
        pen.fill();
        pen.stroke();
      }
    {
      const point = A(0.9, -1.05);
      const point2 = A(0.9, 1.05);
      pen.strokeStyle = COLORS.ink;
      pen.lineWidth = f * 0.2;
      SWB.engine.line(pen, point.x, point.y, point2.x, point2.y);
      pen.strokeStyle = "#f2c14e";
      pen.lineWidth = f * 0.13;
      SWB.engine.line(pen, point.x, point.y, point2.x, point2.y);
      if (!v) {
        const point = A(0.9, c ? 0.7 * c * (p ? 1 : -1) : 0);
        pen.fillStyle = "#ffe08a";
        pen.strokeStyle = COLORS.ink;
        pen.lineWidth = f * 0.03;
        pen.beginPath();
        pen.arc(point.x, point.y, f * 0.13, 0, Math.PI * 2);
        pen.fill();
        pen.stroke();
        SWB.render.star(pen, point.x, point.y, f * 0.08, "#c81e3a", 0);
      }
    }
    return;
  }
  if (t.fx === "reflex") {
    const P = reflexState.get(rig.phys || rig) || { last: -1e9, n: 0, ok: -1e9 };
    const x = game.vt - P.last;
    const k = game.vt - (P.ok || -1e9);
    const L = Math.max(Math.exp(-x / 380), 1.25 * Math.exp(-k / 450));
    const ratio = clamp((P.n - 1) / 7, 0, 1);
    const mixHex = SWB.render.mixHex("#5ff7ff", "#ff4fd8", ratio);
    const alpha = 0.16 + 0.84 * Math.min(1, L);
    const D = (list) => {
      pen.beginPath();
      list.forEach((V, index) => (index ? pen.lineTo(V.x, V.y) : pen.moveTo(V.x, V.y)));
      pen.stroke();
    };
    S((limb) => {
      pen.save();
      pen.strokeStyle = mixHex;
      pen.globalAlpha = alpha;
      pen.lineWidth = f * 0.05;
      pen.shadowColor = mixHex;
      pen.shadowBlur = f * 0.5 * L;
      pen.lineCap = "round";
      D([
        { x: s.hip.x, y: s.hip.y + f * 0.05 },
        { x: limb.kx, y: limb.ky },
        { x: lerp(limb.kx, limb.fx, 0.6) + f * 0.04, y: lerp(limb.ky, limb.fy, 0.6) },
        { x: limb.fx, y: limb.fy - f * 0.08 },
      ]);
      pen.restore();
    });
    pen.save();
    clipTorso(pen);
    {
      const point2 = A(0, 0);
      const point3 = A(1, 0);
      const gradient = pen.createLinearGradient(point2.x, point2.y, point3.x, point3.y);
      gradient.addColorStop(0, "#161c30");
      gradient.addColorStop(1, "#07090f");
      pen.fillStyle = gradient;
      pen.fillRect(point.x - f * 3, point.y - f, f * 6, l - point.y + f * 2);
    }
    pen.strokeStyle = "rgba(120,200,255,0.07)";
    pen.lineWidth = 1;
    for (let i = 0; i < 9; i++) {
      const point = A(i / 8, -1.2);
      const point2 = A(i / 8 + 0.08, 1.2);
      SWB.engine.line(pen, point.x, point.y, point2.x, point2.y);
    }
    const point2 = A(v ? 0.35 : 0.32, c ? -0.2 * c : 0);
    const list = c
      ? [
          [
            [0.05, 0.2],
            [0.35, 0.3],
            [0.6, 0.1],
            [0.95, 0.35],
          ],
          [
            [0.1, -0.5],
            [0.4, -0.3],
            [0.7, -0.55],
            [1, -0.3],
          ],
        ]
      : [
          [
            [0.32, 0],
            [0.18, -0.45],
            [0.05, -0.85],
          ],
          [
            [0.32, 0],
            [0.18, 0.45],
            [0.05, 0.85],
          ],
          [
            [0.32, 0],
            [0.55, -0.3],
            [0.75, -0.25],
            [0.98, -0.6],
          ],
          [
            [0.32, 0],
            [0.55, 0.3],
            [0.75, 0.25],
            [0.98, 0.6],
          ],
          [
            [0.32, 0],
            [0.62, 0],
            [0.98, 0],
          ],
          [
            [0.45, -0.85],
            [0.6, -0.55],
            [0.85, -0.85],
          ],
          [
            [0.45, 0.85],
            [0.6, 0.55],
            [0.85, 0.85],
          ],
        ];
    const G = Math.max(2, Math.round(list.length * (0.45 + 0.55 * Math.max(ratio, Math.min(1, L)))));
    pen.lineCap = "round";
    pen.lineJoin = "round";
    list.forEach((F, index) => {
      const U = index < G;
      const K = F.map(([re, fe]) => A(re, fe));
      pen.save();
      pen.strokeStyle = mixHex;
      pen.globalAlpha = U ? alpha : 0.12;
      pen.lineWidth = f * 0.055;
      if (U) {
        pen.shadowColor = mixHex;
        pen.shadowBlur = f * 0.6 * Math.min(1, L) + f * 0.1;
      }
      D(K);
      const X = (((u / 700 + index * 0.37) % 1) + 1) % 1;
      const H = Math.min(K.length - 2, Math.floor(X * (K.length - 1)));
      const ae = X * (K.length - 1) - H;
      const point = { x: lerp(K[H].x, K[H + 1].x, ae), y: lerp(K[H].y, K[H + 1].y, ae) };
      pen.globalAlpha = U ? 0.5 + 0.5 * Math.min(1, L) : 0.2;
      pen.fillStyle = "#ffffff";
      pen.beginPath();
      pen.arc(point.x, point.y, f * 0.035, 0, Math.PI * 2);
      pen.fill();
      pen.restore();
    });
    pen.restore();
    {
      const F = f * 0.15 * (1 + 0.25 * Math.min(1, L));
      pen.save();
      pen.translate(point2.x, point2.y);
      pen.rotate(u / 900 + L);
      pen.shadowColor = mixHex;
      pen.shadowBlur = f * (0.3 + 0.8 * Math.min(1, L));
      pen.fillStyle = "#0b0e16";
      pen.strokeStyle = mixHex;
      pen.lineWidth = f * 0.04;
      pen.beginPath();
      for (let i = 0; i < 6; i++) {
        const U = (i * Math.PI) / 3;
        if (i) {
          pen.lineTo(Math.cos(U) * F, Math.sin(U) * F);
        } else {
          pen.moveTo(Math.cos(U) * F, Math.sin(U) * F);
        }
      }
      pen.closePath();
      pen.fill();
      pen.stroke();
      pen.globalAlpha = 0.35 + 0.65 * Math.min(1, L);
      pen.fillStyle = mixHex;
      pen.beginPath();
      pen.arc(0, 0, F * 0.45, 0, Math.PI * 2);
      pen.fill();
      pen.restore();
    }
    return;
  }
  if (t.fx === "rank") {
    const tier = t.tier || 1;
    const rankColor = RANK_COLORS[tier];
    pen.save();
    clipTorso(pen);
    {
      const point2 = A(0, -1);
      const point3 = A(1, 1);
      const gradient = pen.createLinearGradient(point2.x, point2.y, point3.x, point3.y);
      gradient.addColorStop(0, "rgba(255,255,255,0.32)");
      gradient.addColorStop(0.35, "rgba(255,255,255,0)");
      gradient.addColorStop(0.7, "rgba(0,0,0,0.12)");
      gradient.addColorStop(1, "rgba(0,0,0,0.25)");
      pen.fillStyle = gradient;
      pen.fillRect(point.x - f * 3, point.y - f, f * 6, l - point.y + f * 2);
    }
    if (tier === 5) {
      pen.strokeStyle = "rgba(235,248,255,0.55)";
      pen.lineWidth = Math.max(1, f * 0.025);
      for (let k = -3; k < 6; k++) {
        const point = A(0, -1.3 + k * 0.45);
        const point2 = A(1, -0.3 + k * 0.45);
        const point3 = A(1, -2.3 + k * 0.45);
        SWB.engine.line(pen, point.x, point.y, point2.x, point2.y);
        SWB.engine.line(pen, point.x, point.y, point3.x, point3.y);
      }
      for (let i = 0; i < 5; i++) {
        const L = (u / 1300 + i * 0.23) % 1;
        const point = A(0.15 + ((i * 0.37) % 0.8), -0.7 + ((i * 0.53) % 1.4));
        if (L < 0.25) {
          SWB.render.star(pen, point.x, point.y, f * 0.07 * (1 - Math.abs(L - 0.125) * 8), "#ffffff", 0);
        }
      }
    }
    if (tier === 4) {
      pen.strokeStyle = "#5fd3c4";
      pen.lineWidth = f * 0.07;
      for (const k of [0.62, 0.78]) {
        const point = A(k, -1.1);
        const point2 = A(k + 0.1, 0);
        const point3 = A(k, 1.1);
        pen.beginPath();
        pen.moveTo(point.x, point.y);
        pen.lineTo(point2.x, point2.y);
        pen.lineTo(point3.x, point3.y);
        pen.stroke();
      }
    }
    if (tier === 6) {
      pen.strokeStyle = "#f2c14e";
      pen.lineWidth = f * 0.09;
      for (const side of [-1, 1]) {
        const point = A(0, side * 0.35);
        const point2 = A(1, side * 0.6);
        SWB.engine.line(pen, point.x, point.y, point2.x, point2.y);
      }
    }
    if (tier === 7) SWB.render.legendNight(pen, A, f, u, v);
    if (tier === 8) SWB.render.royalRobe(pen, A, f, u, v);
    pen.restore();
    pen.strokeStyle = tier === 2 ? "#ffffff" : tier >= 6 ? "#f2c14e" : rankColor;
    pen.lineWidth = f * 0.07;
    {
      const point2 = A(0.02, -0.75);
      const point3 = A(0.02, 0.75);
      pen.beginPath();
      pen.moveTo(point2.x, point2.y);
      pen.quadraticCurveTo(point.x, point.y + f * 0.3, point3.x, point3.y);
      pen.stroke();
    }
    /* Royale : le col d'hermine prend le haut, le blason descend un peu */
    const drop = tier === 8 ? 0.13 : 0;
    if (p && !c) {
      const point = A(0.3 + drop, 0.5);
      SWB.render.rankCrest(pen, point.x, point.y, f * 0.17 * (1 - 0.3 * h), tier, false);
    } else if (v) {
      const point = A(0.42 + drop, 0);
      SWB.render.rankCrest(pen, point.x, point.y, f * (tier >= 6 ? 0.3 : 0.34), tier, true);
      const text = SWB.catalog.translate(RANK_NAMES[tier]).toUpperCase();
      const point2 = A(tier === 8 ? 0.1 : 0.13, 0);
      pen.save();
      let I = f * (tier === 6 || tier === 8 ? 0.24 : 0.22);
      pen.font = `700 ${Math.round(I)}px "Barlow Condensed", sans-serif`;
      {
        const width = pen.measureText(text).width;
        const D = d * 1.75;
        if (width > D) {
          I *= D / width;
          pen.font = `700 ${Math.max(6, Math.round(I))}px "Barlow Condensed", sans-serif`;
        }
      }
      pen.textAlign = "center";
      pen.textBaseline = "middle";
      pen.lineWidth = f * 0.06;
      pen.strokeStyle = COLORS.ink;
      pen.strokeText(text, point2.x, point2.y);
      pen.fillStyle = tier >= 6 ? "#ffd76a" : tier === 3 ? "#15171d" : "#ffffff";
      if (tier === 3) {
        pen.strokeStyle = "#fff3c4";
        pen.strokeText(text, point2.x, point2.y);
      }
      pen.fillText(text, point2.x, point2.y);
      pen.restore();
    } else {
      const point = A(0.35, 0);
      SWB.render.rankCrest(pen, point.x, point.y, f * 0.14, tier, false);
    }
  }
};

/* Légendaire : un ciel de nuit, sa constellation, et le col d'or de ceux qui sont entrés au Panthéon */
const LEGEND_STARS = [
  [0.2, -0.5],
  [0.38, -0.12],
  [0.52, -0.45],
  [0.68, 0.02],
  [0.58, 0.5],
  [0.86, 0.32],
];
const LEGEND_LINKS = [
  [0, 1],
  [1, 2],
  [1, 3],
  [3, 4],
  [3, 5],
];

SWB.render.legendNight = function (pen, at, unit, now, back) {
  const top = at(0, 0);
  const low = at(1, 0);
  const night = pen.createLinearGradient(top.x, top.y, low.x, low.y);
  night.addColorStop(0, "rgba(152,92,255,.5)");
  night.addColorStop(0.55, "rgba(74,31,140,.12)");
  night.addColorStop(1, "rgba(12,4,34,.7)");
  pen.fillStyle = night;
  pen.fillRect(top.x - unit * 3, top.y - unit, unit * 6, low.y - top.y + unit * 2);
  const blink = (i) => (reducedMotion ? 0.8 : 0.55 + 0.45 * Math.sin(now / 430 + i * 1.9));
  for (let i = 0; i < 16; i++) {
    const star = at(0.08 + ((i * 0.377) % 0.9), -0.95 + ((i * 0.618) % 1.9));
    pen.fillStyle = `rgba(233,214,255,${0.25 + 0.55 * blink(i)})`;
    pen.beginPath();
    pen.arc(star.x, star.y, unit * (i % 3 ? 0.012 : 0.02), 0, Math.PI * 2);
    pen.fill();
  }
  /* dans le dos, le blason occupe le milieu : la constellation ne se voit que devant */
  if (!back) {
    const points = LEGEND_STARS.map(([k, x]) => at(k, x));
    pen.strokeStyle = "rgba(255,226,150,.6)";
    pen.lineWidth = Math.max(0.8, unit * 0.018);
    for (const [a, b] of LEGEND_LINKS) SWB.engine.line(pen, points[a].x, points[a].y, points[b].x, points[b].y);
    points.forEach((point, i) => SWB.render.star(pen, point.x, point.y, unit * (0.045 + 0.025 * blink(i)), "#ffe9a8"));
  }
  /* revers d'or */
  for (const side of [-1, 1]) {
    const lapel = [at(-0.02, side * 0.3), at(-0.02, side * 0.62), at(0.5, side * 1.02), at(1, side * 1.02)];
    const inner = [at(1, side * 0.82), at(0.5, side * 0.8)];
    const gold = pen.createLinearGradient(lapel[0].x, lapel[0].y, lapel[3].x, lapel[3].y);
    gold.addColorStop(0, "#fff0b4");
    gold.addColorStop(0.5, "#f2c14e");
    gold.addColorStop(1, "#a8701c");
    pen.fillStyle = gold;
    pen.strokeStyle = COLORS.ink;
    pen.lineWidth = Math.max(0.8, unit * 0.025);
    pen.beginPath();
    [...lapel, ...inner].forEach((point, i) => (i ? pen.lineTo(point.x, point.y) : pen.moveTo(point.x, point.y)));
    pen.closePath();
    pen.fill();
    pen.stroke();
  }
  /* de temps en temps, une étoile filante */
  const t = (now / 3600) % 1;
  if (!reducedMotion && t > 0 && t < 0.22) {
    const k = t / 0.22;
    const head = at(0.1 + 0.75 * k, 0.75 - 1.5 * k);
    const tail = at(0.1 + 0.75 * Math.max(0, k - 0.25), 0.75 - 1.5 * Math.max(0, k - 0.25));
    const trail = pen.createLinearGradient(tail.x, tail.y, head.x, head.y);
    trail.addColorStop(0, "rgba(255,255,255,0)");
    trail.addColorStop(1, "#ffffff");
    pen.strokeStyle = trail;
    pen.lineWidth = Math.max(1, unit * 0.04);
    SWB.engine.line(pen, tail.x, tail.y, head.x, head.y);
  }
};

/* Royale : velours damassé, col et ourlet d'hermine, chaîne d'or du sacre */
SWB.render.royalRobe = function (pen, at, unit, now, back) {
  const top = at(0, 0);
  const low = at(1, 0);
  const velvet = pen.createRadialGradient(top.x, lerp(top.y, low.y, 0.45), 0, top.x, top.y, unit * 1.9);
  velvet.addColorStop(0, "rgba(255,70,96,.34)");
  velvet.addColorStop(1, "rgba(40,0,14,.55)");
  pen.fillStyle = velvet;
  pen.fillRect(top.x - unit * 3, top.y - unit, unit * 6, low.y - top.y + unit * 2);
  /* le même damas que les murs de la salle du trône */
  for (let row = 0; row < 5; row++)
    for (let col = -2; col <= 2; col++) {
      const point = at(0.3 + row * 0.15, col * 0.42 + (row % 2) * 0.21);
      const size = unit * 0.07;
      const shine = reducedMotion ? 0.42 : 0.36 + 0.24 * Math.sin(now / 700 - row * 0.9 + col * 0.5);
      pen.fillStyle = `rgba(255,207,106,${shine})`;
      pen.beginPath();
      pen.moveTo(point.x, point.y - size);
      pen.quadraticCurveTo(point.x + size * 0.15, point.y - size * 0.15, point.x + size * 0.7, point.y);
      pen.quadraticCurveTo(point.x + size * 0.15, point.y + size * 0.15, point.x, point.y + size);
      pen.quadraticCurveTo(point.x - size * 0.15, point.y + size * 0.15, point.x - size * 0.7, point.y);
      pen.quadraticCurveTo(point.x - size * 0.15, point.y - size * 0.15, point.x, point.y - size);
      pen.fill();
    }
  /* hermine : une bande de fourrure blanche mouchetée, bordée d'or */
  const fur = (edge, spots) => {
    const up = edge.map(([k0, , x]) => at(k0, x));
    const down = edge.map(([, k1, x]) => at(k1, x)).reverse();
    pen.fillStyle = "#fbf7ef";
    pen.strokeStyle = COLORS.ink;
    pen.lineWidth = Math.max(0.8, unit * 0.03);
    pen.beginPath();
    [...up, ...down].forEach((point, i) => (i ? pen.lineTo(point.x, point.y) : pen.moveTo(point.x, point.y)));
    pen.closePath();
    pen.fill();
    pen.stroke();
    pen.strokeStyle = "#f2c14e";
    pen.lineWidth = Math.max(0.8, unit * 0.028);
    pen.beginPath();
    down.forEach((point, i) => (i ? pen.lineTo(point.x, point.y) : pen.moveTo(point.x, point.y)));
    pen.stroke();
    pen.fillStyle = "#1c1418";
    for (const [k, x] of spots) {
      const spot = at(k, x);
      pen.beginPath();
      pen.ellipse(spot.x, spot.y, unit * 0.014, unit * 0.036, 0, 0, Math.PI * 2);
      pen.fill();
    }
  };
  const collar = back
    ? [-1.3, -0.6, 0, 0.6, 1.3].map((x) => [-0.1, 0.24 - 0.05 * Math.abs(x), x])
    : [
        [-0.1, 0.16, -1.3],
        [-0.1, 0.26, -0.7],
        [-0.02, 0.36, -0.16],
        [0.1, 0.3, 0],
        [-0.02, 0.36, 0.16],
        [-0.1, 0.26, 0.7],
        [-0.1, 0.16, 1.3],
      ];
  fur(
    collar,
    back
      ? [
          [0.17, -0.85],
          [0.2, -0.5],
          [0.21, 0],
          [0.2, 0.5],
          [0.17, 0.85],
        ]
      : [
          [0.1, -0.85],
          [0.15, -0.5],
          [0.22, -0.2],
          [0.22, 0.2],
          [0.15, 0.5],
          [0.1, 0.85],
        ],
  );
  fur(
    [-1.4, 0, 1.4].map((x) => [0.9, 1.1, x]),
    [-0.75, -0.38, 0, 0.38, 0.75].map((x) => [0.96, x]),
  );
  if (back) return;
  /* chaîne et médaillon */
  pen.fillStyle = "#ffd76a";
  pen.strokeStyle = COLORS.ink;
  pen.lineWidth = Math.max(0.6, unit * 0.014);
  for (let i = -4; i <= 4; i++) {
    const link = at(0.52 - 0.013 * i * i, i * 0.17);
    pen.beginPath();
    pen.arc(link.x, link.y, unit * 0.032, 0, Math.PI * 2);
    pen.fill();
    pen.stroke();
  }
  const medal = at(0.61, 0);
  pen.beginPath();
  pen.arc(medal.x, medal.y, unit * 0.1, 0, Math.PI * 2);
  pen.fill();
  pen.lineWidth = Math.max(0.8, unit * 0.024);
  pen.stroke();
  pen.fillStyle = "#e3173f";
  pen.beginPath();
  pen.arc(medal.x, medal.y, unit * 0.055, 0, Math.PI * 2);
  pen.fill();
  pen.stroke();
  pen.fillStyle = "rgba(255,255,255,.8)";
  pen.beginPath();
  pen.arc(medal.x - unit * 0.018, medal.y - unit * 0.02, unit * 0.014, 0, Math.PI * 2);
  pen.fill();
};

SWB.render.reflexTrack = function (pen, rig, body, look, a, l) {
  if (!((look.aura && look.aura.style === "reflex") || look.outfit === "o-reflex" || look.gid === "g-reflex")) return;
  const phys = rig.phys || rig;
  let f = reflexState.get(phys);
  if (!f) {
    f = {
      px: rig.ox || 0,
      py: rig.oy || 0,
      psq: rig.sq || 0,
      vt: game.vt,
      last: -1e9,
      lastAny: -1e9,
      n: 0,
      ok: -1e9,
      echo: [],
      ring: [],
      ephys: newHairPhysics(),
    };
    reflexState.set(phys, f);
  }
  const u = body.u * (rig.sc || 1);
  if (f.vt !== game.vt) {
    const h = rig.ox || 0;
    const g = rig.oy || 0;
    const b = Math.abs(h) > Math.abs(f.px) + u * 0.06 || g > f.py + u * 0.06;
    const distance = Math.hypot(h - f.px, g - f.py);
    if (b && distance > u * 0.05 && game.vt - f.last > 150) {
      f.n = game.vt - f.lastAny < 1700 ? f.n + 1 : 1;
      f.last = f.lastAny = game.vt;
      f.echo.push({ ox: f.px, oy: f.py, sq: f.psq, sc: rig.sc || 1, t0: game.vt, i: f.n });
      if (f.echo.length > 5) {
        f.echo.shift();
      }
    }
    if (rig.rxOK && rig.rxOK > f.ok) {
      f.ok = rig.rxOK;
      f.ring.push({ t0: game.vt, x: body.x + h * 0.3, g: body.ground });
      if (f.ring.length > 3) {
        f.ring.shift();
      }
      f.echo.push({ ox: f.px, oy: f.py, sq: f.psq, sc: rig.sc || 1, t0: game.vt, i: f.n, big: true });
    }
    f.px = h;
    f.py = g;
    f.psq = rig.sq || 0;
    f.vt = game.vt;
  }
  if (
    !(look.aura && look.aura.style === "reflex") ||
    save.settings.dfx === "off" ||
    !SWB.render.auraIntensity() ||
    reducedMotion
  )
    return;
  const p = look.outfit === "o-reflex" && look.gid === "g-reflex";
  const merged = Object.assign({}, look, { aura: null, trail: null });
  for (const h of f.ring) {
    const g = (game.vt - h.t0) / 520;
    if (!(g > 1)) {
      pen.save();
      pen.globalAlpha *= (SWB.render.auraIntensity() / 100) * (1 - g) * 0.8;
      pen.strokeStyle = p ? SWB.render.mixHex("#5ff7ff", "#ff4fd8", g) : "#7cf4ff";
      pen.lineWidth = u * 0.08 * (1 - g) + 1;
      pen.shadowColor = pen.strokeStyle;
      pen.shadowBlur = u * 0.4;
      pen.beginPath();
      pen.ellipse(h.x, h.g - u * 0.05, u * (0.4 + g * 2.6), u * (0.12 + g * 0.6), 0, 0, Math.PI * 2);
      pen.stroke();
      pen.restore();
    }
  }
  f.echo = f.echo.filter((h) => game.vt - h.t0 < (h.big ? 560 : 420));
  for (const h of f.echo) {
    const g = (game.vt - h.t0) / (h.big ? 560 : 420);
    const color = p ? (h.i % 2 ? "#ff4fd8" : "#5ff7ff") : "#7cf4ff";
    const rig = {
      ox: h.ox,
      oy: h.oy,
      sc: h.sc,
      sq: h.sq,
      hit: 0,
      hitDir: 0,
      stun: false,
      phys: f.ephys,
      emo: null,
      punchK: 0,
      __echo: true,
    };
    pen.save();
    pen.globalAlpha *= (SWB.render.auraIntensity() / 100) * (h.big ? 0.55 : 0.4) * Math.pow(1 - g, 1.2);
    if ("filter" in pen) {
      pen.filter = `brightness(0) invert(1) drop-shadow(0 0 ${Math.round(u * 0.25)}px ${color}) drop-shadow(0 0 ${Math.round(u * 0.12)}px ${color})`;
    }
    try {
      SWB.catalog.drawFighter(pen, rig, body, merged, 0, l);
    } catch (err) {
      SWB.engine.reportIncident("render.reflexTrack.1", err);
    }
    pen.restore();
  }
};

SWB.render.drawCape = function (pen, t, phys, point, point2, l, r, d, f = false, u = false) {
  const matrix = pen.getTransform();
  const distance = Math.hypot(matrix.a, matrix.b) || 1;
  const h = (U, K) => [matrix.a * U + matrix.c * K + matrix.e, matrix.b * U + matrix.d * K + matrix.f];
  let g = point2.x - point.x;
  let b = point2.y - point.y;
  const distance2 = Math.hypot(g, b) || l;
  g /= distance2;
  b /= distance2;
  const v = b;
  const A = -g;
  const S = CAPE_ROWS;
  const P = CAPE_COLUMNS;
  const x = distance2 + (t.len || 1.25) * l;
  const k = (x / (S - 1)) * distance;
  const L = (U) => (0.61 + (0.51 * U) / (S - 1)) * l * r;
  const R = (U, K) =>
    h(
      point.x + g * ((x * U) / (S - 1) + 0.08 * l) + v * K * L(U),
      point.y + b * ((x * U) / (S - 1) + 0.08 * l) + A * K * L(U),
    );
  let I = capeState.get(phys);
  const E = R(0, 0);
  if (
    !I ||
    Math.abs(I.vt - game.vt) > 250 ||
    Math.hypot(I.ax - E[0], I.ay - E[1]) > 7 * l * distance ||
    Math.abs(I.s - distance) > distance * 0.3
  ) {
    I = { x: [], y: [], ox: [], oy: [], vt: game.vt, s: distance };
    for (let i = 0; i < S; i++)
      for (let j = 0; j < P; j++) {
        const X = R(i, j - 1);
        I.x.push(X[0]);
        I.y.push(X[1]);
        I.ox.push(X[0]);
        I.oy.push(X[1]);
      }
    capeState.set(phys, I);
  }
  const D = I.x;
  const O = I.y;
  const $ = (U, K) => U * P + K;
  const G = game.vt - I.vt;
  if (G > 0) {
    const U = Math.min(3, Math.ceil(G / 17));
    const K = Math.min(G, 50) / 16.7 / U;
    const X = 0.06 * l * distance * K * K;
    for (let i = 0; i < U; i++) {
      for (let i = 1; i < S; i++)
        for (let j = 0; j < P; j++) {
          const re = $(i, j);
          const fe = Math.pow(0.9, K);
          const Te = (D[re] - I.ox[re]) * fe;
          const Ee = (O[re] - I.oy[re]) * fe;
          I.ox[re] = D[re];
          I.oy[re] = O[re];
          D[re] += Te + Math.sin(d / 650 + i * 0.7 + j) * 0.004 * l * distance * i * K;
          O[re] += Ee + X;
        }
      for (let i = 0; i < P; i++) {
        const ee = R(0, i - 1);
        const re = $(0, i);
        I.ox[re] = D[re];
        I.oy[re] = O[re];
        D[re] = ee[0];
        O[re] = ee[1];
      }
      for (let i = 0; i < 5; i++) {
        for (let i = 1; i < 3; i++)
          for (let j = 0; j < P; j++) {
            const Te = R(i, j - 1);
            const Ee = $(i, j);
            const je = i === 1 ? 0.32 : 0.06;
            D[Ee] += (Te[0] - D[Ee]) * je;
            O[Ee] += (Te[1] - O[Ee]) * je;
          }
        const ee = (re, fe, Te, Ee) => {
          const je = D[fe] - D[re];
          const Ue = O[fe] - O[re];
          const distance = Math.hypot(je, Ue) || 0.000001;
          const tt = (distance - Te) / distance;
          if (Ee) {
            D[fe] -= je * tt;
            O[fe] -= Ue * tt;
          } else {
            D[re] += je * tt * 0.5;
            O[re] += Ue * tt * 0.5;
            D[fe] -= je * tt * 0.5;
            O[fe] -= Ue * tt * 0.5;
          }
        };
        for (let i = 0; i < S - 1; i++) for (let j = 0; j < P; j++) ee($(i, j), $(i + 1, j), k, i === 0);
        for (let i = 1; i < S; i++) {
          const fe = L(i) * distance;
          ee($(i, 0), $(i, 1), fe, false);
          ee($(i, 1), $(i, 2), fe, false);
          ee($(i, 0), $(i, 2), fe * 1.9, false);
        }
        for (let i = 0; i < S - 1; i++) {
          const fe = (L(i) + L(i + 1)) * 0.5 * distance;
          const distance2 = Math.hypot(fe, k);
          ee($(i, 0), $(i + 1, 1), distance2, i === 0);
          ee($(i, 2), $(i + 1, 1), distance2, i === 0);
        }
      }
    }
    I.vt = game.vt;
  }
  I.ax = E[0];
  I.ay = E[1];
  I.s = distance;
  const F = (U, K) => {
    const X = K * (S - 1);
    const H = Math.min(S - 2, Math.floor(X));
    const ae = X - H;
    const ee = U + 1;
    const re = Math.min(1, Math.floor(ee));
    const fe = ee - re;
    const Te = (tt, ht) => [D[$(tt, ht)], O[$(tt, ht)]];
    const Ee = Te(H, re);
    const je = Te(H, re + 1);
    const Ue = Te(H + 1, re);
    const $e = Te(H + 1, re + 1);
    return [
      lerp(lerp(Ee[0], je[0], fe), lerp(Ue[0], $e[0], fe), ae),
      lerp(lerp(Ee[1], je[1], fe), lerp(Ue[1], $e[1], fe), ae),
    ];
  };
  pen.save();
  pen.setTransform(1, 0, 0, 1, 0, 0);
  pen.lineJoin = "round";
  const V = () => {
    pen.beginPath();
    const list = [];
    const list2 = [];
    for (let i = 0; i < S; i++) {
      list.push([D[$(i, 0)], O[$(i, 0)]]);
      list2.push([D[$(i, 2)], O[$(i, 2)]]);
    }
    pen.moveTo(list[0][0], list[0][1]);
    for (let i = 1; i < S - 1; i++)
      pen.quadraticCurveTo(
        list[i][0],
        list[i][1],
        (list[i][0] + list[i + 1][0]) / 2,
        (list[i][1] + list[i + 1][1]) / 2,
      );
    pen.lineTo(list[S - 1][0], list[S - 1][1]);
    if (t.torn) {
      const X = t.abyss ? 13 : 8;
      const H = t.abyss ? [0, 1.6, 0.3, 2.2, 0, 1.3, 0.5, 2.4, 0.1, 1.7, 0.4, 2, 0] : null;
      for (let i = 1; i < X; i++) {
        const ee = -1 + (2 * i) / X;
        const re = F(ee, 1);
        const fe = F(ee, 0.9);
        const Te = H ? H[i] : (i % 2 ? 0.75 : 0) * 1.3;
        pen.lineTo(lerp(re[0], fe[0], Te), lerp(re[1], fe[1], Te));
      }
    } else {
      const X = F(0, 1);
      pen.quadraticCurveTo(X[0], X[1], list2[S - 1][0], list2[S - 1][1]);
    }
    pen.lineTo(list2[S - 1][0], list2[S - 1][1]);
    for (let X = S - 2; X > 0; X--)
      pen.quadraticCurveTo(
        list2[X][0],
        list2[X][1],
        (list2[X][0] + list2[X - 1][0]) / 2,
        (list2[X][1] + list2[X - 1][1]) / 2,
      );
    pen.lineTo(list2[0][0], list2[0][1]);
    pen.closePath();
  };
  V();
  if (t.legend) {
    const U = F(0, 0);
    const K = F(0, 1);
    const gradient = pen.createLinearGradient(U[0], U[1], K[0], K[1]);
    if (u) {
      gradient.addColorStop(0, "#8a1420");
      gradient.addColorStop(1, "#3a0610");
    } else {
      gradient.addColorStop(0, "#e0283a");
      gradient.addColorStop(0.55, "#a8101e");
      gradient.addColorStop(1, "#5a0812");
    }
    pen.fillStyle = gradient;
  } else if (t.abyss) {
    const U = F(0, 0);
    const K = F(0, 1);
    const gradient = pen.createLinearGradient(U[0], U[1], K[0], K[1]);
    if (u) {
      gradient.addColorStop(0, "#5a0010");
      gradient.addColorStop(1, "#22030a");
    } else {
      gradient.addColorStop(0, "#3a0509");
      gradient.addColorStop(0.6, "#1c0205");
      gradient.addColorStop(1, "#0d0103");
    }
    pen.fillStyle = gradient;
  } else if (t.vamp) {
    const U = F(0, 0);
    const K = F(0, 1);
    const gradient = pen.createLinearGradient(U[0], U[1], K[0], K[1]);
    if (u) {
      gradient.addColorStop(0, "#c30f22");
      gradient.addColorStop(0.6, "#7d0a16");
      gradient.addColorStop(1, "#3a040a");
    } else {
      gradient.addColorStop(0, "#24222e");
      gradient.addColorStop(0.55, "#0f0e16");
      gradient.addColorStop(1, "#5a0710");
    }
    pen.fillStyle = gradient;
  } else pen.fillStyle = t.col;
  pen.fill();
  pen.save();
  pen.clip();
  if (t.sol) {
    SWB.render.solarCosmetic(t.solar39).cape37(pen, F);
  }
  {
    pen.strokeStyle = "rgba(0,0,0,0.18)";
    pen.lineWidth = l * 0.18 * distance;
    pen.beginPath();
    for (let i = 0; i <= 10; i++) {
      const K = F(0.05, 0.12 + i * 0.088);
      if (i) {
        pen.lineTo(K[0], K[1]);
      } else {
        pen.moveTo(K[0], K[1]);
      }
    }
    pen.stroke();
  }
  if (t.legend) {
    const U = ((d / 2600) % 1) * 1.5 - 0.25;
    pen.globalCompositeOperation = "lighter";
    for (let i = 0; i < 6; i++) {
      const X = U - 0.06 + i * 0.02;
      const H = F(-1, clamp(X, 0, 1));
      const ae = F(1, clamp(X + 0.08, 0, 1));
      pen.strokeStyle = `rgba(255,190,150,${0.07 * (1 - Math.abs(i - 2.5) / 3)})`;
      pen.lineWidth = l * distance * 0.22;
      pen.beginPath();
      pen.moveTo(H[0], H[1]);
      pen.lineTo(ae[0], ae[1]);
      pen.stroke();
    }
    pen.globalCompositeOperation = "source-over";
    for (const side of [-1, 1]) {
      pen.strokeStyle = "rgba(0,0,0,0.22)";
      pen.lineWidth = l * distance * 0.08;
      pen.beginPath();
      for (let i = 0; i <= 8; i++) {
        const H = F(side * 0.55, 0.2 + i * 0.1);
        if (i) {
          pen.lineTo(H[0], H[1]);
        } else {
          pen.moveTo(H[0], H[1]);
        }
      }
      pen.stroke();
    }
    if (!u) {
      const K = F(0, 0.42);
      const X = F(0, 0.5);
      const angle = Math.atan2(X[1] - K[1], X[0] - K[0]) - Math.PI / 2;
      const ae = l * distance * 0.42;
      pen.save();
      pen.translate(K[0], K[1]);
      pen.rotate(angle);
      pen.fillStyle = "#f2c14e";
      pen.strokeStyle = "#5a0812";
      pen.lineWidth = l * distance * 0.04;
      pen.beginPath();
      pen.moveTo(-ae, -ae * 0.7);
      pen.lineTo(ae, -ae * 0.7);
      pen.lineTo(ae * 0.8, ae * 0.25);
      pen.lineTo(0, ae * 1.05);
      pen.lineTo(-ae * 0.8, ae * 0.25);
      pen.closePath();
      pen.fill();
      pen.stroke();
      pen.fillStyle = "#7a0a16";
      pen.beginPath();
      pen.moveTo(-ae * 0.78, -ae * 0.55);
      pen.lineTo(ae * 0.78, -ae * 0.55);
      pen.lineTo(ae * 0.62, ae * 0.18);
      pen.lineTo(0, ae * 0.85);
      pen.lineTo(-ae * 0.62, ae * 0.18);
      pen.closePath();
      pen.fill();
      SWB.render.cometGlyph(pen, 0, ae * 0.05, ae * 0.55, "#ffe9a8");
      pen.restore();
    }
  }
  if (t.abyss) {
    const U = 0.55 + 0.45 * Math.sin(d / 300);
    const random = SWB.combat.mulberry32(91);
    const list = [];
    for (let i = 0; i < 9; i++) {
      const list2 = [];
      for (let j = 0; j < 7; j++)
        list2.push(
          F(
            clamp(-1 + j / 3 + (random() - 0.5) * 0.25, -1, 1),
            clamp(0.06 + i * 0.115 + (random() - 0.5) * 0.05, 0, 1),
          ),
        );
      list.push(list2);
    }
    pen.save();
    pen.lineCap = "round";
    pen.lineJoin = "round";
    pen.shadowColor = "#ff1a2a";
    pen.shadowBlur = l * distance * 0.3 * U;
    pen.strokeStyle = `rgba(255,35,50,${(u ? 0.35 : 0.45) + 0.4 * U})`;
    pen.lineWidth = Math.max(1, l * distance * 0.05);
    const random2 = SWB.combat.mulberry32(137);
    pen.beginPath();
    for (let i = 0; i < 9; i++)
      for (let j = 0; j < 7; j++) {
        const re = list[i][j];
        if (j < 6 && random2() < 0.8) {
          const fe = list[i][j + 1];
          const Te = [
            (re[0] + fe[0]) / 2 + (random2() - 0.5) * l * distance * 0.2,
            (re[1] + fe[1]) / 2 + (random2() - 0.5) * l * distance * 0.25,
          ];
          pen.moveTo(re[0], re[1]);
          pen.quadraticCurveTo(Te[0], Te[1], fe[0], fe[1]);
        }
        if (i < 8 && random2() < 0.7) {
          const fe = list[i + 1][j + (random2() < 0.5 ? 0 : j < 6 ? 1 : 0)];
          const Te = [(re[0] + fe[0]) / 2 + (random2() - 0.5) * l * distance * 0.25, (re[1] + fe[1]) / 2];
          pen.moveTo(re[0], re[1]);
          pen.quadraticCurveTo(Te[0], Te[1], fe[0], fe[1]);
        }
      }
    pen.stroke();
    pen.restore();
  }
  if (t.checker) {
    pen.fillStyle = "#15171d";
    for (let i = 0; i < 12; i++)
      for (let j = 0; j < 4; j++)
        if ((i + j) % 2) {
          const ae = i / 12;
          const ee = (i + 1) / 12;
          const re = -1 + (2 * j) / 4;
          const fe = -1 + (2 * (j + 1)) / 4;
          const Te = F(re, ae);
          const Ee = F(fe, ae);
          const je = F(fe, ee);
          const Ue = F(re, ee);
          pen.beginPath();
          pen.moveTo(Te[0], Te[1]);
          pen.lineTo(Ee[0], Ee[1]);
          pen.lineTo(je[0], je[1]);
          pen.lineTo(Ue[0], Ue[1]);
          pen.closePath();
          pen.fill();
        }
  }
  if (t.stars || t.hearts) {
    let U = 0;
    for (let i = 0; i < 5; i++)
      for (let j = 0; j < 3; j++) {
        const H = -0.66 + j * 0.66 + (i % 2 ? 0.33 : 0);
        if (H > 0.95) continue;
        const ae = F(H, 0.13 + i * 0.19);
        U++;
        if (t.hearts) {
          SWB.render.heart(pen, ae[0], ae[1], l * 0.24 * distance, "#e0245e");
        } else {
          pen.globalAlpha = auraOpacity * (0.55 + 0.45 * Math.abs(Math.sin(d / 220 + U)));
          SWB.render.star(pen, ae[0], ae[1], l * 0.11 * distance, U % 2 ? "#ffffff" : "#d7b8ff", 0);
          pen.globalAlpha = auraOpacity * 1;
        }
      }
  }
  if (t.bolt) {
    const U = (X, H) => F(X, H);
    const list = [
      [0.25, 0.22],
      [-0.3, 0.52],
      [0.05, 0.52],
      [-0.2, 0.84],
      [0.4, 0.44],
      [0.08, 0.44],
    ];
    pen.fillStyle = t.trim;
    pen.strokeStyle = COLORS.ink;
    pen.lineWidth = l * 0.05 * distance;
    pen.beginPath();
    list.forEach((X, index) => {
      const ae = U(X[0], X[1]);
      if (index) {
        pen.lineTo(ae[0], ae[1]);
      } else {
        pen.moveTo(ae[0], ae[1]);
      }
    });
    pen.closePath();
    pen.fill();
    pen.stroke();
  }
  pen.restore();
  if (t.flames)
    for (let i = 0; i < 6; i++) {
      const K = -1 + (i + 0.5) / 3;
      const X = F(K, 1);
      const H = F(K, 0.88);
      const ae = H[0] - X[0];
      const ee = H[1] - X[1];
      const distance2 = Math.hypot(ae, ee) || 1;
      const fe = ae / distance2;
      const Te = ee / distance2;
      const Ee = l * distance * (0.38 + 0.18 * Math.sin(d / 90 + i * 1.7));
      const je = l * distance * 0.2 * r;
      const Ue = -Te;
      const $e = fe;
      const tt = X[0] + fe * Ee + Ue * Math.sin(d / 110 + i) * 0.06 * l * distance;
      const ht = X[1] + Te * Ee + $e * Math.sin(d / 110 + i) * 0.06 * l * distance;
      pen.fillStyle = i % 2 ? "#ff7a1a" : "#ffd23f";
      pen.beginPath();
      pen.moveTo(X[0] - Ue * je, X[1] - $e * je);
      pen.quadraticCurveTo(X[0] + fe * Ee * 0.6 - Ue * je * 0.5, X[1] + Te * Ee * 0.6 - $e * je * 0.5, tt, ht);
      pen.quadraticCurveTo(
        X[0] + fe * Ee * 0.6 + Ue * je * 0.5,
        X[1] + Te * Ee * 0.6 + $e * je * 0.5,
        X[0] + Ue * je,
        X[1] + $e * je,
      );
      pen.closePath();
      pen.fill();
    }
  V();
  pen.strokeStyle = COLORS.ink;
  pen.lineWidth = l * 0.06 * distance;
  pen.stroke();
  if (t.tag && !u) {
    SWB.render.capeTag(pen, F, l * distance);
  }
  if (t.eclipse) {
    V();
    eclRim(pen, l * 0.05 * distance, 1);
    if (!u) {
      const sun = F(0, 0.44);
      SWB.render.eclDisc(pen, sun[0], sun[1], l * distance * 0.42, d);
    }
  }
  if (t.legend) {
    if (f) {
      pen.save();
      pen.shadowColor = "#ffcf6a";
      pen.shadowBlur = l * distance * (0.5 + 0.2 * Math.sin(d / 180));
      pen.strokeStyle = "rgba(255,214,120,0.85)";
      pen.lineWidth = l * 0.07 * distance;
      V();
      pen.stroke();
      pen.restore();
    }
    pen.strokeStyle = "#f2c14e";
    pen.lineWidth = l * 0.05 * distance;
    pen.beginPath();
    for (let i = 0; i <= 16; i++) {
      const K = F(-1 + i / 8, 1);
      if (i) {
        pen.lineTo(K[0], K[1]);
      } else {
        pen.moveTo(K[0], K[1]);
      }
    }
    pen.stroke();
    for (let i = 0; i < 4; i++) {
      const K = (d / 1400 + i * 0.27) % 1;
      const X = F(-0.8 + i * 0.53, 1);
      pen.fillStyle = `rgba(255,214,120,${(1 - K) * 0.8})`;
      pen.beginPath();
      pen.arc(
        X[0] + Math.sin(d / 300 + i) * l * distance * 0.1,
        X[1] + K * l * distance * 0.9,
        l * distance * 0.04 * (1 - K * 0.5),
        0,
        Math.PI * 2,
      );
      pen.fill();
    }
  }
  if (t.abyss) {
    const U = 0.55 + 0.45 * Math.sin(d / 300);
    pen.save();
    pen.shadowColor = "#ff1a2a";
    pen.shadowBlur = l * distance * 0.35 * U;
    pen.strokeStyle = `rgba(255,40,55,${0.45 + 0.4 * U})`;
    pen.lineWidth = l * 0.04 * distance;
    V();
    pen.stroke();
    pen.restore();
    for (const [K, X] of [
      [0, -0.85],
      [1, -0.38],
      [2, 0.08],
      [3, 0.55],
      [4, 0.9],
    ]) {
      const H = (d / 1400 + K * 0.29) % 1;
      const ae = F(X, 1);
      const ee = l * distance * (0.1 + 0.7 * H);
      const alpha = H < 0.85 ? 1 : (1 - H) / 0.15;
      pen.save();
      pen.globalAlpha *= alpha;
      pen.strokeStyle = "#a3001a";
      pen.lineWidth = Math.max(1, l * distance * 0.06);
      pen.beginPath();
      pen.moveTo(ae[0], ae[1]);
      pen.lineTo(ae[0], ae[1] + ee);
      pen.stroke();
      pen.fillStyle = "#d0001e";
      pen.beginPath();
      pen.arc(ae[0], ae[1] + ee, Math.max(1.2, l * distance * 0.06), 0, Math.PI * 2);
      pen.fill();
      pen.restore();
    }
  }
  {
    const U = [D[0], O[0]];
    const K = [D[2], O[2]];
    pen.strokeStyle = t.trim;
    pen.lineWidth = l * 0.07 * distance;
    pen.lineCap = "round";
    pen.beginPath();
    pen.moveTo(U[0], U[1]);
    pen.lineTo(K[0], K[1]);
    pen.stroke();
  }
  pen.restore();
};

SWB.render.hemoDrips = function (pen, width, height, n, alpha) {
  pen.save();
  pen.globalAlpha = alpha;
  const l = Math.pow(Math.max(0, Math.sin((n / 430) * Math.PI)), 6);
  if (l > 0.01) {
    const gradient = pen.createRadialGradient(
      width / 2,
      height * 0.45,
      Math.min(width, height) * 0.2,
      width / 2,
      height * 0.45,
      Math.max(width, height) * 0.75,
    );
    gradient.addColorStop(0, "rgba(255,0,20,0)");
    gradient.addColorStop(1, `rgba(200,0,20,${0.35 * l})`);
    pen.fillStyle = gradient;
    pen.fillRect(0, 0, width, height);
  }
  for (let i = 0; i < 16; i++) {
    const x = SWB.ui.shardRandom(i + 4400) * width;
    const f = 0.05 + SWB.ui.shardRandom(i + 4500) * 0.09;
    const u = 150 + SWB.ui.shardRandom(i + 4600) * 1400;
    const p = Math.min(height * (0.12 + SWB.ui.shardRandom(i + 4700) * 0.3), Math.max(0, n - u) * f);
    const c = 3 + SWB.ui.shardRandom(i + 4800) * 7;
    if (p <= 0) continue;
    const gradient = pen.createLinearGradient(0, 0, 0, p);
    gradient.addColorStop(0, "#4a0006");
    gradient.addColorStop(0.7, "#b0001a");
    gradient.addColorStop(1, "#e0142c");
    pen.fillStyle = gradient;
    pen.beginPath();
    pen.moveTo(x - c / 2, 0);
    pen.lineTo(x - c * 0.32, p - c * 0.6);
    pen.arc(x, p, c * 0.62, Math.PI * 0.85, Math.PI * 0.15, true);
    pen.lineTo(x + c / 2, 0);
    pen.closePath();
    pen.fill();
    pen.fillStyle = "rgba(255,190,190,0.45)";
    pen.fillRect(x - c * 0.25, 0, Math.max(1, c * 0.14), p * 0.85);
    const g = n - u - p / f;
    if (g > 0) {
      const y = p + (g * g * 0.0012 * height) / 700;
      const radius = c * 0.45;
      if (y < height) {
        pen.fillStyle = "#c4001f";
        pen.beginPath();
        pen.arc(x, y, radius, 0, Math.PI * 2);
        pen.fill();
      }
    }
  }
  pen.fillStyle = "#2a0004";
  pen.fillRect(0, 0, width, 4);
  pen.restore();
};

SWB.render.hemoCore = function (pen, x, ground, n, a) {
  pen.save();
  pen.globalCompositeOperation = "lighter";
  {
    const gradient = pen.createRadialGradient(x, ground - n * 2.2, n * 0.3, x, ground - n * 2.2, n * 4.2);
    gradient.addColorStop(0, "rgba(255,40,50,0.45)");
    gradient.addColorStop(1, "rgba(120,0,10,0)");
    pen.fillStyle = gradient;
    pen.fillRect(x - n * 4.5, ground - n * 6.5, n * 9, n * 7);
  }
  for (let i = 0; i < 26; i++) {
    const r = (a / 1500 + SWB.ui.shardRandom(i + 5100)) % 1;
    const x2 = x + (SWB.ui.shardRandom(i + 5200) - 0.5) * n * 3.2 + Math.sin(a / 300 + i) * n * 0.15;
    const f = ground - r * n * 5.5;
    const u = n * (0.08 + 0.12 * SWB.ui.shardRandom(i + 5300)) * (1 - r);
    pen.fillStyle = `rgba(255,${60 + Math.round(120 * (1 - r))},${40 + Math.round(40 * (1 - r))},${0.8 * (1 - r)})`;
    pen.beginPath();
    pen.moveTo(x2, f - u * 2.4);
    pen.quadraticCurveTo(x2 + u, f, x2, f + u);
    pen.quadraticCurveTo(x2 - u, f, x2, f - u * 2.4);
    pen.fill();
  }
  pen.globalCompositeOperation = "source-over";
  pen.strokeStyle = `rgba(255,40,60,${0.55 + 0.3 * Math.sin(a / 260)})`;
  pen.lineWidth = 2;
  pen.beginPath();
  pen.ellipse(x, ground, n * 1.7, n * 0.32, 0, 0, Math.PI * 2);
  pen.stroke();
  pen.restore();
};

SWB.render.shoeFace = function (pen, limb, side, scaleY, a, premiumShoe, r) {
  const angle = clamp(Math.atan2(limb.kx - limb.fx, limb.fy - limb.ky), -0.74, 0.74);
  pen.save();
  pen.translate(limb.fx, limb.fy);
  pen.rotate(angle * 0.26);
  pen.scale(side * scaleY * Math.sqrt(a), scaleY);
  pen.strokeStyle = COLORS.ink;
  pen.lineJoin = "round";
  pen.lineCap = "round";
  pen.lineWidth = 0.044;
  const gradient = pen.createLinearGradient(-0.2, -0.4, 0.21, 0.08);
  gradient.addColorStop(0, SWB.engine.shade(premiumShoe.col, 0.58));
  gradient.addColorStop(0.45, premiumShoe.col);
  gradient.addColorStop(1, SWB.engine.shade(premiumShoe.col, 0.7));
  const u = (p, color, h = false) => {
    const path = new Path2D(p);
    pen.fillStyle = color;
    pen.fill(path);
    if (h) {
      pen.stroke(path);
    }
  };
  u(
    "M-.17 .04 L-.165 -.35 Q-.08 -.42 .115 -.35 L.137 -.21 Q.17 -.1 .32 -.083 Q.405 -.055 .368 .062 Q.08 .114 -.17 .07Z",
    gradient,
    true,
  );
  u("M-.16 -.35 Q-.05 -.295 .122 -.345 L.125 -.282 Q0 -.23 -.16 -.29Z", premiumShoe.acc);
  u("M-.164 .012 Q.124 .055 .372 -.015 L.37 .078 Q.23 .122 -.171 .092Z", "#f3eee2", true);
  pen.lineWidth = 0.025;
  pen.strokeStyle = premiumShoe.acc;
  SWB.engine.line(pen, -0.13, 0.061, 0.32, 0.052);
  if (r) {
    pen.strokeStyle = "#fff9ea";
    for (let i = 0; i < 3; i++)
      SWB.engine.line(pen, -0.027 + i * 0.034, -0.22 + 0.054 * i, 0.105 + i * 0.036, -0.236 + 0.054 * i);
  } else u("M-.105 -.25L.01 -.22L.11 -.25L.085 -.095L.01 -.036L-.09 -.095Z", premiumShoe.acc);
  if (premiumShoe.pulse) {
    u("M-.16 -.25 L-.014 -.08 L.13 -.15 L.25 -.08 L-.02 -.001Z", premiumShoe.acc);
    u("M.18 -.094 L.32 -.068 L.352 -.016 L.253 -.015Z", "#f0f8ff");
  }
  pen.strokeStyle = premiumShoe.acc;
  pen.lineWidth = 0.031;
  SWB.engine.line(pen, -0.13, -0.147, -0.07, -0.068);
  SWB.engine.line(pen, -0.07, -0.068, 0.17, -0.14);
  pen.restore();
};

SWB.render.torsoWardrobe = function (pen, point, point2, n, a, l, color, d) {
  const pen2 = new Path2D();
  const u = n * a;
  const p = n * l;
  const c = point2.y - point.y;
  const h = point2.x - point.x;
  const g = point.y + 0.12 * n;
  const b = point2.y - 0.115 * n;
  pen2.moveTo(point.x - p, g - 0.083 * u);
  pen2.quadraticCurveTo(point.x, point.y - 0.18 * u, point.x + p, g - 0.083 * u);
  pen2.arc(point.x + p, g, 0.083 * u, -Math.PI / 2, Math.PI / 2);
  pen2.bezierCurveTo(
    point.x + 0.31 * u + h * 0.2,
    g + 0.03 * n,
    point2.x + 0.09 * u - h * 0.4,
    b - 0.54 * n,
    point2.x + 0.129 * u,
    b,
  );
  pen2.quadraticCurveTo(point2.x, b + 0.04 * n, point2.x - 0.129 * u, b);
  pen2.bezierCurveTo(
    point2.x - 0.09 * u - h * 0.4,
    b - 0.54 * n,
    point.x - 0.31 * u + h * 0.2,
    g + 0.03 * n,
    point.x - p,
    g + 0.083 * u,
  );
  pen2.arc(point.x - p, g, 0.083 * u, Math.PI / 2, 1.5 * Math.PI);
  pen2.closePath();
  pen.save();
  pen.fillStyle = color;
  pen.fill(pen2);
  if (color !== COLORS.ink) {
    pen.strokeStyle = COLORS.ink;
    pen.lineWidth = 0.055 * n;
    pen.stroke(pen2);
  }
  pen.clip(pen2);
  const gradient = pen.createLinearGradient(point.x, point.y, point.x, point.y + Math.max(c, 0.1));
  gradient.addColorStop(0, "#819bc232");
  gradient.addColorStop(0.38, "#1b243614");
  gradient.addColorStop(1, "#00020b55");
  pen.fillStyle = gradient;
  pen.fill(pen2);
  pen.lineWidth = 0.022 * u;
  pen.strokeStyle = "#c9ddff44";
  for (const side of [-1, 1]) {
    pen.beginPath();
    pen.moveTo(point.x + side * p * 0.88, g - 0.033 * u);
    pen.quadraticCurveTo(
      point.x + side * p * 0.47,
      g - 0.064 * u,
      point.x + side * 0.112 * u + h * 0.14,
      g + (d ? 0.04 : 0.13) * n,
    );
    pen.stroke();
  }
  if (!d) {
    const gradient = pen.createLinearGradient(point.x - p, g, point.x + p, g);
    gradient.addColorStop(0, "#e5f6ff54");
    gradient.addColorStop(0.33, "#88a4db0b");
    gradient.addColorStop(0.65, "#09101a12");
    gradient.addColorStop(1, "#00041472");
    pen.fillStyle = gradient;
    pen.fill(pen2);
    pen.lineWidth = 0.035 * u;
    pen.strokeStyle = "#04061644";
    pen.beginPath();
    pen.moveTo(point.x, g + 0.15 * n);
    pen.quadraticCurveTo(point.x + h * 0.6, g + 0.37 * n, point2.x, b - 0.1 * n);
    pen.stroke();
  }
  pen.restore();
  return pen2;
};

SWB.render.makeSolarCosmetic = function (e) {
  const t = (y, v, A) => (e === 1 ? v : e === 2 ? A : y);
  const s = t("#120f1c", "#0b071c", "#100912");
  const n = t("#ffce6b", "#ceaaff", "#ff9d82");
  const a = t("#fff3cd", "#fdf4ff", "#fff3e1");
  function l(pen, v, A, S, P, ...list) {
    const gradient = pen.createLinearGradient(v, A, S, P);
    list.forEach((L, index) => gradient.addColorStop(index / (list.length - 1), L));
    return gradient;
  }
  function r(pen, v, color, color2, lineWidth = 0.025) {
    let x = v;
    if (typeof v == "string") {
      x = pathCache.get(v);
      if (!x) {
        x = new Path2D(v);
        pathCache.set(v, x);
      }
    }
    if (color) {
      pen.fillStyle = color;
      pen.fill(x);
    }
    if (color2) {
      pen.strokeStyle = color2;
      pen.lineWidth = lineWidth;
      pen.stroke(x);
    }
  }
  function d(pen, x, y, S) {
    pen.save();
    pen.translate(x, y);
    pen.scale(S, S);
    pen.lineJoin = "round";
    if (e) {
      SWB.render.emblemCosmetic(pen, e, 1);
      pen.restore();
      return;
    }
    for (let i = 0; i < 12; i++) {
      r(pen, "M-.105 -.59L0 -1.02L.105 -.59Z", i % 3 ? n : a);
      pen.rotate(Math.PI / 6);
    }
    SWB.engine.circle(pen, 0, 0, 0.52);
    pen.fillStyle = s;
    pen.fill();
    pen.strokeStyle = n;
    pen.lineWidth = 0.09;
    pen.stroke();
    r(pen, "M-.39 -.18L-.17 -.05L0 -.31L.17 -.05L.39 -.18L.24 .18H-.24Z M-.23 .23H.23V.3H-.23Z", a);
    pen.restore();
  }
  function f(pen, v, point, point2, P, x, k) {
    pen.save();
    pen.clip(v);
    pen.transform(P * k, 0, point2.x - point.x, point2.y - point.y, point.x, point.y);
    const L = l(
      pen,
      -0.47,
      0,
      0.46,
      0.32,
      t("#99501c", "#5a139b", "#af001c"),
      a,
      t("#ed952a", "#af67ff", "#ff3a27"),
      a,
      t("#ad511f", "#791be9", "#eb0b25"),
    );
    pen.fillStyle = l(
      pen,
      -0.51,
      0,
      0.51,
      0,
      t("#090815", "#0b071c", "#100912"),
      t("#45344b", "#241340", "#300d1c"),
      t("#1f1b30", "#0b071c", "#100912"),
      t("#151429", "#0b071c", "#100912"),
      t("#443044", "#241340", "#300d1c"),
      t("#110f21", "#0b071c", "#100912"),
    );
    pen.fillRect(-1, -0.2, 2, 1.5);
    for (const side of [-1, 1]) {
      pen.save();
      pen.scale(side, 1);
      r(pen, "M.03 -.06H.66L.59 .35L.09 .14Z", L);
      r(pen, "M.06 -.05H.68V.23L.3 .12Z", a);
      r(
        pen,
        "M.67 .23Q.28 .39 .175 .96L.55 1Z",
        l(
          pen,
          0.24,
          0,
          0.5,
          0,
          t("#8d172c", "#5a139b", "#af001c"),
          t("#ef4938", "#791be9", "#eb0b25"),
          t("#580724", "#241340", "#300d1c"),
        ),
        L,
        0.022,
      );
      r(pen, "M.23 .91Q.3 .55 .45 .46M.31 .81L.48 .59M.09 .26L.37 .19", null, a, 0.012);
      for (let i = 0; i < 4; i++) {
        pen.fillStyle = t("#ffcb6e", "#ceaaff", "#ff9d82");
        pen.fillRect(0.245 + i * 0.055, 0.206 - i * 0.015, 0.017, 0.012);
      }
      r(pen, "M.1 .68Q.24 .59 .32 .56L.17 .7Z", t("#f4bd8530", "#ceaaff30", "#ff9d8230"));
      pen.restore();
    }
    r(pen, "M-.31 0Q0 .39 .31 0Z", t("#7e1420", "#2c095e", "#540719"), L, 0.039);
    r(pen, "M-.22 -.01Q0 .21 .22 -.01Z", s);
    pen.save();
    pen.translate(0, x ? 0.425 : 0.57);
    pen.scale(1, (P * k) / Math.max(0.1, point2.y - point.y));
    d(pen, 0, 0, x ? 0.245 : 0.27);
    pen.restore();
    r(pen, "M-.46 .77L0 .837L.46 .77V1.1H-.46Z", t("#780c22", "#2c095e", "#540719"), L, 0.023);
    r(pen, "M-.46 .85L0 .92L.46 .85V1.05H-.46Z", s, L, 0.021);
    if (x) {
      r(pen, "M-.11 .889L0 .827L.11 .889V.978L0 1.029L-.11 .978Z", L, s, 0.018);
      r(pen, "M-.055 .919L0 .862L.055 .919L0 .975Z", t("#00898a", "#60edff", "#ff223b"), a, 0.013);
    } else {
      /* de dos : la colonne dorée descend du soleil, la ceinture n'a pas de boucle */
      r(pen, "M-.045 .02L.045 .02L.03 .3L-.03 .3Z", L, s, 0.014);
      for (let i = 0; i < 3; i++)
        r(pen, `M0 ${0.77 + i * 0.05}L.05 ${0.795 + i * 0.05}L0 ${0.82 + i * 0.05}L-.05 ${0.795 + i * 0.05}Z`, L);
    }
    pen.restore();
  }
  function u(pen, v, x, y, scaleX, scaleY) {
    pen.save();
    pen.clip(v);
    pen.translate(x, y);
    pen.scale(scaleX, scaleY);
    pen.fillStyle = l(
      pen,
      0,
      0,
      1,
      0.04,
      t("#411021", "#241340", "#300d1c"),
      t("#cb2635", "#5a139b", "#af001c"),
      t("#771226", "#2c095e", "#540719"),
      t("#350c20", "#241340", "#300d1c"),
      t("#ad1727", "#5a139b", "#af001c"),
      t("#f34e33", "#791be9", "#eb0b25"),
      t("#5b0d27", "#2c095e", "#540719"),
    );
    pen.fillRect(0, 0, 1, 1);
    for (let side of [1, -1]) {
      pen.save();
      if (side < 0) {
        pen.translate(1, 0);
        pen.scale(-1, 1);
      }
      r(pen, "M0 0H.26L.09 .76L.5 .9V1H0Z", s, n, 0.026);
      r(pen, "M.19 0L.047 .77M.48 .81L.32 .65L.35 .75", null, a, 0.02);
      r(pen, "M.26 .15L.34 .62L.385 .2Z", t("#44051f77", "#24134077", "#300d1c77"));
      pen.restore();
    }
    pen.restore();
  }
  function p(pen, v) {
    const A = (x, color) => {
      pen.beginPath();
      for (const [L, R] of x) pen.lineTo(...v(L, R));
      pen.closePath();
      pen.fillStyle = color;
      pen.fill();
    };
    const S = (x, k, L) => {
      let list = [];
      for (let i = 0; i <= 12; i++) list.push([x, i / 12]);
      for (let i = 12; i >= 0; i--) list.push([k, i / 12]);
      A(list, L);
    };
    for (let side of [-1, 1]) {
      S(side, side * 0.86, t("#190e20", "#0b071c", "#100912"));
      S(side * 0.91, side * 0.94, a);
      S(side * 0.85, side * 0.81, n);
      for (let i = 0; i < 6; i++) {
        A(
          [
            [side * 0.82, i * 0.14 + 0.06],
            [side * 0.7, i * 0.14 + 0.12],
            [side * 0.82, i * 0.14 + 0.1],
          ],
          n,
        );
      }
      A(
        [
          [0.42 * side, 0],
          [0.72 * side, 1],
          [0.34 * side, 0.94],
        ],
        t("#ff775933", "#af67ff33", "#ff3a2733"),
      );
      A(
        [
          [0.25 * side, 0],
          [0.33 * side, 1],
          [0.12 * side, 0.87],
        ],
        t("#24041855", "#0b071c55", "#10091255"),
      );
      A(
        [
          [side, 0.85],
          [0, 0.97],
          [0, 1],
          [side, 1],
        ],
        s,
      );
      A(
        [
          [side, 0.83],
          [0, 0.952],
          [0, 0.971],
          [side, 0.85],
        ],
        n,
      );
    }
    if (e) {
      for (const side of [-1, 1]) {
        A(
          (e === 1
            ? [
                [0.13, 0.14],
                [0.53, 0.28],
                [0.46, 0.17],
                [0.74, 0.4],
                [0.54, 0.34],
                [0.51, 0.49],
                [0.23, 0.32],
              ]
            : [
                [0.65, 0.08],
                [0.39, 0.24],
                [0.57, 0.29],
                [0.31, 0.43],
                [0.37, 0.31],
                [0.22, 0.25],
              ]
          ).map(([O, $]) => [O * side, $]),
          e === 1 ? "#a685ff99" : "#ff1639",
        );
        A(
          [
            [0.67 * side, 0.58],
            [0.62 * side, 0.83],
            [0.33 * side, 0.9],
            [0.55 * side, 0.78],
          ],
          n,
        );
      }
      const [x, y] = v(0, 0.56);
      const [L, R] = v(0.59, 0.56);
      pen.save();
      pen.translate(x, y);
      pen.rotate(Math.atan2(R - y, L - x));
      SWB.render.emblemCosmetic(pen, e, Math.hypot(L - x, R - y));
      pen.restore();
      return;
    }
    const P = (x, k) => [Math.cos(x) * k * 0.58, 0.56 + Math.sin(x) * k * 0.19];
    for (let i = 0; i < 16; i++) {
      const k = (i * Math.PI) / 8;
      A([P(k - 0.16, 0.52), P(k, i % 2 ? 0.83 : 1), P(k + 0.16, 0.52)], i % 2 ? n : a);
    }
    for (const [x, k] of [
      [0.5, n],
      [0.43, s],
    ]) {
      A(
        Array.from({ length: 24 }, (L, R) => P((R * Math.PI) / 12, x)),
        k,
      );
    }
    A(
      [
        [-0.2, 0.53],
        [-0.09, 0.55],
        [0, 0.51],
        [0.09, 0.55],
        [0.2, 0.53],
        [0.12, 0.59],
        [-0.12, 0.59],
      ],
      n,
    );
    A(
      [
        [0, 0.77],
        [0.07, 0.8],
        [0, 0.88],
        [-0.07, 0.8],
      ],
      a,
    );
  }
  function c(y, x2, y2, S, P, x, k) {
    y.save();
    y.translate(x2, y2);
    y.scale(S, S);
    y.lineJoin = "round";
    const L = reducedMotion ? 0 : P.t || 0;
    const R = reducedMotion ? 0 : clamp(P.ox || 0, -0.8, 0.8);
    const I = reducedMotion ? 0 : clamp(P.oy || 0, -0.55, 0.55);
    if (e) {
      k = e === 1 ? "#361968" : "#59091c";
    }
    const E = t("#171322", "#0b071c", "#100912");
    const D = l(
      y,
      -1,
      0,
      1.1,
      0.38,
      E,
      k || t("#372437", "#241340", "#300d1c"),
      t("#66414b", "#2c095e", "#540719"),
      t("#251729", "#0b071c", "#100912"),
      E,
    );
    for (const side of [-1, 1]) {
      y.save();
      y.scale(side, 1);
      for (let $ = 0; $ < 3; $++) {
        y.save();
        y.translate(0.46 + $ * 0.136, -0.42 + $ * 0.065);
        y.rotate(-0.07 - $ * 0.084 - side * R * (0.37 + $ * 0.09) + 0.056 * Math.sin(L / 310 + $ + side));
        y.scale(1, 1.14 + I * 0.16 - $ * 0.138);
        r(
          y,
          "M-.37 -.27Q.36 -.45 .33 .72C.34 1.41 .02 1.83 .46 2.98Q-.31 2.49 -.28 1.47Z",
          l(
            y,
            0,
            0,
            0.3,
            3,
            k || E,
            t("#432036", "#241340", "#300d1c"),
            t("#8e2333", "#5a139b", "#af001c"),
            t("#fc7934", "#af67ff", "#ff3a27"),
          ),
          s,
          0.075,
        );
        r(y, "M.15 .28C.25 1.5 -.16 1.94 .31 2.72Q-.19 2.2 .15 .28Z", t("#ffba7c99", "#af67ff99", "#ff3a2799"));
        y.restore();
      }
      y.restore();
    }
    r(
      y,
      "M-1 .12Q-1.23 -.56 -.66 -1.03L-.79 -1.21L-.22 -1.12Q.57 -1.45 1.05 -.59L1.21 -.7Q1.18 -.18 .83 .41L.7 -.44L.48 -.27L.54 -.76L.05 -.39L.14 -.78Q-.2 -.42 -.86 -.37L-.86 .34Z",
      D,
      s,
      0.075,
    );
    if (!x) {
      r(y, "M-1 0Q-.95 1.06 -.34 1.17L-.35 .86L-.08 1.42L.24 1.03L.61 1.28Q.92 .93 1 -.16L.84 -.74L-.76 -.68Z", D);
    }
    for (const side of [-1, 1]) {
      y.save();
      y.scale(side, 1);
      r(
        y,
        "M.03 -1.03Q.62 -1.1 .91 -.54Q.6 -.94 .03 -1.03Z M.35 -.88Q.8 -.8 .81 -.56Z",
        t("#f6ac6f99", "#af67ff99", "#ff3a2799"),
      );
      if (!x) {
        r(y, "M.18 -.63Q.74 -.12 .45 .91Q.59 -.06 .18 -.63Z", t("#ffc17877", "#ceaaff77", "#ff9d8277"));
      }
      y.restore();
    }
    y.restore();
  }
  function h(y, x2, y2, S, P) {
    y.save();
    y.translate(x2, y2);
    y.scale(S, S);
    y.lineJoin = "round";
    const x = l(
      y,
      -1,
      0,
      1,
      0,
      t("#b85521", "#791be9", "#eb0b25"),
      t("#ffe599", "#ceaaff", "#ff9d82"),
      t("#e48e24", "#af67ff", "#ff3a27"),
      a,
      t("#a34519", "#791be9", "#eb0b25"),
    );
    for (let side of [-1, 1]) {
      y.save();
      y.scale(side, 1);
      r(y, "M0 -.54L.81 -.78L1.28 -1.16L1.12 -.77L1.32 -.79L.98 -.37L.86 -.43L0 -.3Z", x, s, 0.066);
      r(y, "M.16 -.45L.91 -.65L1.04 -.8L.92 -.54Z", t("#901a26", "#5a139b", "#af001c"));
      y.restore();
    }
    r(y, "M0 -.97L.29 -.54L0 -.16L-.29 -.54Z", x, s, 0.053);
    r(
      y,
      "M0 -.8L.15 -.54L0 -.33L-.15 -.54Z",
      P ? t("#19d7bf", "#60edff", "#ff223b") : t("#be2637", "#5a139b", "#af001c"),
      a,
      0.033,
    );
    y.restore();
  }
  function g(pen, x2, y, scaleX, angle, x) {
    pen.save();
    pen.translate(x2, y);
    pen.rotate(angle);
    pen.scale(scaleX, scaleX * x);
    pen.lineJoin = "round";
    const k = l(
      pen,
      0,
      -1,
      0,
      1,
      t("#b95921", "#791be9", "#eb0b25"),
      a,
      n,
      t("#9b3d19", "#5a139b", "#af001c"),
      t("#ffe99b", "#fdf4ff", "#fff3e1"),
    );
    r(pen, "M-1.29 -.56H-.49V.56H-1.29Z", s, k, 0.1);
    r(pen, "M-1.05 -.52V.52", null, a, 0.06);
    const L = "M-.81 -.51Q-.72 -1.04 .31 -.99Q1.13 -.95 1.1 -.13Q1.16 .76 .51 .88L-.45 .77Q-.83 .68 -.81 -.51Z";
    r(
      pen,
      L,
      l(
        pen,
        -0.3,
        -1,
        0.49,
        1,
        t("#fffefa", "#fdf4ff", "#fff3e1"),
        t("#efc986", "#ceaaff", "#ff9d82"),
        t("#a56a46", "#791be9", "#eb0b25"),
        t("#301831", "#241340", "#300d1c"),
      ),
      s,
      0.111,
    );
    pen.save();
    pen.clip(new Path2D(L));
    r(
      pen,
      "M-.65 -1Q.32 -.47 .07 .98H1.34V-1.17Z",
      l(
        pen,
        0.28,
        -1,
        0.83,
        0.88,
        t("#ffb164", "#af67ff", "#ff3a27"),
        t("#e9382c", "#791be9", "#eb0b25"),
        t("#921128", "#5a139b", "#af001c"),
        t("#380a20", "#241340", "#300d1c"),
      ),
      k,
      0.075,
    );
    r(pen, "M.24 -.8Q.99 -.83 .94 -.18Q.8 -.58 .24 -.8Z", t("#fff2c6c9", "#fdf4ffc9", "#fff3e1c9"));
    r(pen, "M-.76 -.39L.09 -.13L-.31 .55L-.76 .31Z", s, k, 0.055);
    d(pen, -0.35, -0.1, 0.36);
    pen.restore();
    r(pen, "M-.59 .31Q-.13 .08 .36 .67Q.3 1.11 -.22 .91L-.66 .68Z", t("#841326", "#5a139b", "#af001c"), s, 0.095);
    r(pen, "M-.52 .42Q-.19 .29 .19 .69", null, n, 0.055);
    pen.restore();
  }
  function b(y, v, scaleY, S, P) {
    for (const side of [-1, 1]) {
      const limb = v[side];
      const angle = Math.atan2(limb.kx - limb.fx, limb.fy - limb.ky);
      y.save();
      y.translate(limb.fx, limb.fy);
      y.rotate(angle);
      y.scale(scaleY * S * side, scaleY);
      y.lineJoin = "round";
      const R = l(y, -0.15, 0, 0.29, 0, t("#af5a27", "#791be9", "#eb0b25"), a, t("#ffb541", "#af67ff", "#ff3a27"));
      r(
        y,
        "M-.145 -.49H.14L.16 -.17Q.4 -.12 .36 .09L-.14 .1Z",
        l(
          y,
          -0.12,
          0,
          0.31,
          0,
          t("#641126", "#2c095e", "#540719"),
          t("#c62733", "#5a139b", "#af001c"),
          t("#44172a", "#241340", "#300d1c"),
          t("#171325", "#0b071c", "#100912"),
        ),
        s,
        0.048,
      );
      r(y, "M-.15 -.44H.145M-.14 .066H.36", null, R, 0.045);
      r(y, "M-.135 -.37L.15 -.31L.2 -.1L-.14 -.17Z", s, R, 0.018);
      if (P) {
        r(y, "M-.069 -.29L.095 -.25M-.069 -.23L.095 -.19", null, a, 0.024);
      } else {
        r(y, "M0 -.33L.07 -.25L0 -.16L-.07 -.25Z", R);
      }
      y.restore();
    }
  }
  return { boots37: b, tunic37: f, shorts37: u, diadem37: h, mane37: c, boxing37: g, cape37: p };
};

SWB.render.solarCosmetic = function (e) {
  return solarCosmetics[e === "obs" ? 1 : e === "hemo" ? 2 : 0];
};

SWB.render.emblemCosmetic = function (pen, t, distance) {
  pen.save();
  pen.scale(distance, distance);
  pen.lineJoin = "round";
  const n = t === 1;
  const a = (d, color, color2, lineWidth = 0.04) => {
    let c = pathCache.get(d);
    if (!c) {
      c = new Path2D(d);
      pathCache.set(d, c);
    }
    pen.fillStyle = color;
    pen.fill(c);
    if (color2) {
      pen.lineWidth = lineWidth;
      pen.strokeStyle = color2;
      pen.stroke(c);
    }
  };
  const color = n ? "#b161ff" : "#ff1735";
  const color2 = n ? "#85eeff" : "#ffbe95";
  for (const side of [-1, 1]) {
    pen.save();
    pen.scale(side, 1);
    a(
      n
        ? "M.06 -.45L.48 -.94L.43 -.45L1 -.61L.7 -.06L.95 .04L.43 .42L.27 .28Z"
        : "M.04 -.41Q.7 -.32 .91 -1L.76 -.34L1 -.44L.72 .11L.95 0L.38 .62L.24 .36Z",
      color,
      color2,
    );
    a("M.27 -.1L.8 -.4L.49 -.03L.78 .02L.31 .26Z", "#1a0929");
    pen.restore();
  }
  a(
    n ? "M0 -1L.45 -.22L0 1L-.45 -.22Z" : "M0 -1C.09 -.42 .91 .12 0 .99C-.91 .12 -.09 -.42 0 -1Z",
    "#110c24",
    color2,
    0.075,
  );
  a(n ? "M0 -.69L.3 -.18L0 .64L-.27 -.18Z" : "M0 -.5Q.5 .14 0 .67Q-.5 .14 0 -.5Z", color);
  a("M0 -.57L-.22 -.17L0 .39Z", color2);
  pen.restore();
};

SWB.render.dressOutfit = function (foeOutfit, t = true) {
  const [, outfit, gloves, aura, shoes, hair] = foeOutfit;
  return {
    outfit: outfit,
    gloves: gloves,
    ...(t ? { aura: aura } : {}),
    ...(shoes ? { shoes: shoes } : {}),
    ...(hair ? { hair: hair } : {}),
  };
};

SWB.render.styleOutfit = function (e, t = Math.random) {
  const s = t();
  const n = e >= 2000;
  const a = e >= 1400;
  if (s < (n ? 0.12 : a ? 0.19 : 0.33)) return t() < 0.5 ? {} : { gloves: "g-rouge" };
  const l = s < (n ? 0.35 : a ? 0.63 : 0.9) ? "club" : s < (n ? 0.57 : a ? 0.91 : 1) ? "star" : "luxe";
  const foeOutfits = FOE_OUTFITS.filter((foeOutfit) => foeOutfit[0] === l);
  return SWB.render.dressOutfit(
    foeOutfits[Math.floor(t() * foeOutfits.length)],
    l === "luxe" || t() < (n ? 0.9 : a ? 0.67 : 0.36),
  );
};

SWB.render.syncOutfit = function () {
  for (const element of document.querySelectorAll("[data-power]")) {
    element.value = SWB.render.auraIntensity();
    element.nextElementSibling.textContent = SWB.render.auraIntensity() + " %";
    element.disabled = save.settings.dfx === "off";
    element.setAttribute("aria-valuetext", SWB.render.auraIntensity() + " %");
  }
};

SWB.render.rangeOutfit = function () {
  return (
    '<label class="power">Aura<input type="range" min="0" max="100" step="5" aria-label="Intensité des auras" data-power value="' +
    SWB.render.auraIntensity() +
    '" ' +
    (save.settings.dfx === "off" ? "disabled" : "") +
    "><output>" +
    SWB.render.auraIntensity() +
    " %</output></label>"
  );
};

SWB.render.fieldOutfit = function (pen, look, lerp2, n, y2, l, r, rig) {
  if (l < 13 || y2 < n || save.settings.perf === "on" || look.aura.style === "eclipse") return;
  const aura = look.aura;
  const u = reducedMotion ? 0 : r / 960;
  const p = reducedMotion ? 0 : Math.sin(Math.PI * clamp(rig.punchK || 0, 0, 1));
  const color = aura.col === "rainbow" ? rainbow(r, 0) : aura.tint || aura.col || "#8cdfff";
  pen.save();
  pen.translate(lerp2, y2);
  pen.scale(l, l);
  const h = (y2 - n) / l;
  const radiusX = 1.09 + 0.18 * p;
  const gradient = pen.createRadialGradient(0, -h * 0.46, 0.16, 0, -h * 0.46, 1.9);
  gradient.addColorStop(0, color);
  gradient.addColorStop(1, "transparent");
  pen.globalAlpha *= 0.24 + 0.14 * p;
  pen.fillStyle = gradient;
  pen.fillRect(-2, -h * 0.46 - 2, 4, 4);
  pen.restore();
  pen.save();
  pen.translate(lerp2, y2);
  pen.scale(l, l);
  pen.lineCap = "round";
  pen.strokeStyle = color;
  pen.lineWidth = 0.039;
  pen.globalAlpha *= 0.74;
  const y = /feu|rouge|sang|hemo|flamme|furieux/.test(aura.id);
  const v = /obs|glace|givre|bleu|lune/.test(aura.id);
  for (let i = 0; i < 3; i++) {
    const S = u + i * 2.094;
    pen.beginPath();
    pen.ellipse(0, 0, radiusX, 0.19, 0, S, S + 1.48);
    pen.stroke();
  }
  for (const side of [-1, 1])
    for (let i = 0; i < 3; i++) {
      const P = (u * 0.43 + i / 3 + (side > 0 ? 0.16 : 0)) % 1;
      const x = side * (radiusX + 0.11 * Math.cos(u * 2 + i));
      const y2 = -h * P;
      pen.save();
      pen.translate(x, y2);
      pen.scale(side, 1);
      pen.globalAlpha *= Math.sin(P * Math.PI);
      pen.fillStyle = color;
      pen.beginPath();
      if (y) {
        pen.moveTo(0, 0);
        pen.bezierCurveTo(0.26, -0.18, -0.07, -0.32, 0.1, -0.67);
        pen.quadraticCurveTo(-0.18, -0.18, 0, 0);
      } else if (v) {
        pen.moveTo(0, -0.27);
        pen.lineTo(0.08, -0.09);
        pen.lineTo(0, 0.09);
        pen.lineTo(-0.045, -0.06);
      } else {
        pen.arc(0, 0, 0.05, 0, Math.PI * 2);
        pen.moveTo(-0.02, 0.04);
        pen.quadraticCurveTo(0.12, 0.2, 0.04, 0.5);
        pen.quadraticCurveTo(0.07, 0.18, -0.02, 0.04);
      }
      pen.fill();
      pen.restore();
    }
  pen.restore();
};

SWB.render.tailorOutfit = function (pen, pen3, look, point, point2, l, r, d, f) {
  if (l < 18 || f.sol || f.dress || f.crop || Math.abs(d) > 0.6 || point2.y - point.y < l * 0.55) return;
  const outfit = look.outfit;
  const p = [
    "o-tee",
    "o-debardeur",
    "o-jogging",
    "o-survet-blanc",
    "o-survet-ciel",
    "o-survet-bord",
    "o-saison1",
    "o-saison1b",
    "o-travail",
  ].includes(outfit);
  const c = /smoking|costume|chemise/.test(outfit);
  const puffer = f.puffer || f.puffy;
  const g = /maillot|basket|foot/.test(outfit);
  pen.save();
  pen.clip(pen3);
  pen.transform(l * (1 - 0.61 * Math.abs(d)), 0, point2.x - point.x, point2.y - point.y, point.x, point.y);
  const b = (A, color, lineWidth) => {
    pen.lineWidth = lineWidth;
    pen.strokeStyle = color;
    pen.stroke(new Path2D(A));
  };
  const y = (A, color) => {
    pen.fillStyle = color;
    pen.fill(new Path2D(A));
  };
  const color =
    outfit === "o-saison1"
      ? "#95ff70"
      : outfit === "o-survet-blanc"
        ? "#164da3"
        : outfit === "o-jogging"
          ? "#ffba42"
          : "#fff6df";
  for (const side of [-1, 1]) {
    pen.save();
    pen.scale(side, 1);
    y("M.56 0 Q.26 .45 .26 1 H.6 L.78 0Z", "#03082430");
    if (p || g) {
      b("M.51 .025 Q.28 .45 .24 .97", color, 0.031);
      b("M.46 .05 Q.22 .49 .198 .97", "#090b2855", 0.014);
      if (p) {
        y("M.2 .04 L.66 .13 L.54 .25Z", "#101b3840");
      }
    } else if (c) b("M.44 .07 Q.17 .46 .19 .94", "#ffffff55", 0.013);
    else if (puffer)
      for (let i = 1; i <= 4; i++) {
        pen.save();
        pen.translate(0, i * 0.18);
        b("M.04 0 Q.27 .036 .61 -.025", "#07081c69", 0.031);
        b("M.04 .027 Q.27 .06 .61 0", "#fffaf134", 0.015);
        pen.restore();
      }
    pen.restore();
  }
  if (p) {
    b("M-.29 .045 Q0 .22 .29 .045", "#0a102caa", 0.07);
    b("M-.29 .03 Q0 .19 .29 .03", color, 0.024);
    pen.save();
    pen.translate(r ? 0.14 : 0, r ? 0.26 : 0.32);
    pen.scale(r ? 0.55 : 1, r ? 0.55 : 1);
    y("M-.19 0 L0 .08 L.19 0 L0 .18Z", "#0a132a99");
    y("M-.19 -.025 L0 .048 L.19 -.025 L0 .113Z", color);
    y("M-.082 .114 L0 .154 L.082 .114 L0 .197Z", color);
    pen.restore();
  }
  if (p || puffer || c || g) {
    b("M-.39 .94 Q0 .98 .39 .94", "#11132588", 0.023);
    pen.setLineDash([0.026, 0.03]);
    b("M-.39 .914 Q0 .954 .39 .914", "#ffffff89", 0.012);
  }
  pen.restore();
};

SWB.render.leatherOutfit = function (pen, t, s) {
  if (t < 8) return;
  pen.save();
  pen.scale(t, t);
  const gradient = pen.createLinearGradient(-0.2, -0.8, 0.12, 0.78);
  gradient.addColorStop(0, "#ffffff50");
  gradient.addColorStop(0.38, "#ffffff00");
  gradient.addColorStop(0.8, "#0e061528");
  gradient.addColorStop(1, "#0e061575");
  pen.fillStyle = gradient;
  pen.fillRect(-1, -1, 2, 2);
  pen.strokeStyle = "#fffbec94";
  pen.lineWidth = 0.043;
  pen.beginPath();
  pen.ellipse(0, 0, 0.81, s ? 0.79 : 0.69, 0, 3.98, 5.19);
  pen.stroke();
  pen.strokeStyle = "#16142485";
  pen.lineWidth = 0.045;
  pen.beginPath();
  pen.moveTo(-0.56, -0.74);
  pen.quadraticCurveTo(-0.24, 0, -0.55, 0.76);
  pen.stroke();
  pen.setLineDash([0.057, 0.078]);
  pen.strokeStyle = "#ffffffa3";
  pen.lineWidth = 0.026;
  pen.beginPath();
  pen.moveTo(-0.47, -0.74);
  pen.quadraticCurveTo(-0.15, 0, -0.46, 0.76);
  pen.stroke();
  pen.restore();
};

SWB.wardrobe.poseCosmetic = function (rig, value, s, look, a, l, r) {
  rig.mood482 = value?.startsWith("face482-") ? value.slice(8) : null;
  const d = s % 1240;
  const f = Math.floor(s / 1240);
  const smoothPose = SWB.render.smoothPose(Math.min(d / 340, (970 - d) / 425));
  const p =
    value === "stance" && !reducedMotion
      ? Math.sin(s / 510)
      : value === "left"
        ? -smoothPose
        : value === "right"
          ? smoothPose
          : 0;
  Object.assign(rig, {
    ox: p * l * 0.6,
    oy: (value === "down" ? smoothPose * 0.68 : p * p * 0.18) * l,
    sc: value === "back" ? 1 - 0.2 * smoothPose : 1,
    sq: value === "down" ? smoothPose : p * p * 0.3,
    punchK: 0,
    hamA: null,
    hit: 0,
    hitDir: 0,
  });
  rig.emo = EMOTES[value] ? { id: value, t0: game.vt - s, loop: true, go: true } : null;
  if (value === "hit") {
    rig.hit = Math.sin(Math.PI * clamp(d / 430, 0, 1));
    rig.hitDir = f % 2 ? 1 : -1;
  }
  const c = ["jab", "hookL", "upper", "hookR"];
  const h = value === "punch" ? c[f % 4] : value;
  if (!c.includes(h)) return;
  const punchSide = (h === "hookL" || h === "jab" ? -1 : 1) * (r ? -1 : 1);
  rig.punchType = h;
  rig.punchSide = punchSide;
  rig.punchTarget = { x: a + punchSide * l * (h === "upper" ? 0.34 : 0.94), y: h === "upper" ? 172 : 161 };
  rig.punchR = 42;
  rig.punchReturn = d > 490;
  rig.punchK =
    d < 290
      ? 0.12 * SWB.render.smoothPose(d / 290)
      : d < 490
        ? 0.12 + 0.88 * SWB.render.smoothPose((d - 290) / 200)
        : 1 - SWB.render.smoothPose((d - 490) / 260);
  if (look.gfx === "hammer") {
    rig.hamA = {
      type: h,
      tg: rig.punchTarget,
      t0: game.t - d,
      w: 290,
      sk: 200,
      fl: 260,
      v: (value === "punch" ? Math.floor(f / 4) : f) % 2,
      feint: false,
    };
  }
};

SWB.wardrobe.forgeCosmetic = function (pen, x, y, n, a, l, r) {
  pen.save();
  pen.translate(x, y);
  pen.scale(n, n);
  const d = a / n;
  function f(h, g, b, y, ...list) {
    const gradient = pen.createLinearGradient(h, g, b, y);
    list.forEach((S, index) => gradient.addColorStop(index / (list.length - 1), S));
    return gradient;
  }
  function u(x, y, width, height, radius, color, color2 = "#150f17", lineWidth = 0.008) {
    pen.beginPath();
    pen.roundRect(x, y, width, height, radius);
    pen.fillStyle = color;
    pen.fill();
    if (color2) {
      pen.lineWidth = lineWidth;
      pen.strokeStyle = color2;
      pen.stroke();
    }
  }
  const color = f(0, 0, 0, d, "#fff0ae", "#c98237", "#ffcf6a", "#713218", "#f1ae57");
  const c = f(0, 0, 0, d, "#54251c", "#bd5b29", "#76311b", "#3e1a17");
  u(0, 0, 1, d, l ? 0.044 : 0.022, c);
  pen.save();
  pen.clip();
  pen.lineWidth = 0.004;
  for (let i = 0; i < (l ? 10 : 17); i++) {
    const y = (d * (i + 0.45)) / (l ? 10 : 17);
    pen.beginPath();
    pen.moveTo(0.01, y);
    pen.bezierCurveTo(0.29, y + Math.sin(i) * 0.04, 0.71, y - 0.019, 0.99, y + 0.012);
    pen.strokeStyle = i % 3 ? "#3c141768" : "#ffc87577";
    pen.stroke();
  }
  for (let i = 1; i < 6; i++) {
    pen.strokeStyle = "#32141a";
    pen.lineWidth = 0.008;
    SWB.engine.line(pen, i / 6, 0, i / 6, d);
    pen.strokeStyle = "#ffae6270";
    pen.lineWidth = 0.003;
    SWB.engine.line(pen, i / 6 + 0.007, 0, i / 6 + 0.007, d);
  }
  for (const side of [-1, 1]) {
    pen.save();
    pen.translate(0.5, 0);
    pen.scale(side, 1);
    for (const g of [0.306, 0.438]) {
      const b = f(g, 0, g + 0.062, 0, "#1c1520", "#b3c4d2", "#526274", "#232537");
      u(g, 0, 0.062, d, 0.006, b);
      for (const y of [0.044, d - 0.044]) {
        pen.beginPath();
        pen.arc(g + 0.032, y, 0.014, 0, Math.PI * 2);
        pen.fillStyle = "#160f17";
        pen.fill();
        pen.beginPath();
        pen.arc(g + 0.031, y - 0.002, 0.009, 0, Math.PI * 2);
        pen.fillStyle = "#ffcf80";
        pen.fill();
      }
    }
    pen.restore();
  }
  u(0, l ? d - 0.037 : 0, 1, 0.037, 0.005, color);
  u(0, l ? 0 : d - 0.031, 1, 0.031, 0.004, color);
  if (l) {
    u(0.38, 0.022, 0.24, d - 0.046, 0.023, "#211926", "#f1ad61");
    pen.save();
    pen.translate(0.5, d * 0.456);
    pen.scale(0.076, 0.064);
    pen.beginPath();
    for (const [x, y] of [
      [-1, -0.58],
      [-0.42, -0.06],
      [0, -0.8],
      [0.42, -0.06],
      [1, -0.58],
      [0.72, 0.59],
      [-0.72, 0.59],
    ])
      pen.lineTo(x, y);
    pen.closePath();
    pen.fillStyle = "#ffce69";
    pen.fill();
    pen.restore();
  } else {
    for (const side of [-1, 1]) {
      pen.save();
      pen.translate(0.5, d * 0.48);
      pen.scale(side, 1);
      for (let i = 0; i < 3; i++) {
        pen.strokeStyle = "#38111b";
        pen.lineWidth = 0.033;
        SWB.engine.line(pen, 0.118, 0.043 * (i - 1), 0.259 - i * 0.027, 0.043 * (i - 1) - 0.029);
        pen.strokeStyle = color;
        pen.lineWidth = 0.02;
        SWB.engine.line(pen, 0.118, 0.043 * (i - 1), 0.259 - i * 0.027, 0.043 * (i - 1) - 0.029);
      }
      pen.restore();
    }
    pen.save();
    pen.translate(0.5, d * 0.485);
    pen.rotate(Math.PI / 4);
    u(-0.102, -0.102, 0.204, 0.204, 0.023, color);
    u(-0.082, -0.082, 0.164, 0.164, 0.012, "#201e2e", "#fff2c0", 0.005);
    pen.restore();
    pen.fillStyle = "#ffdf95";
    pen.font = "900 .078px 'Barlow Condensed',sans-serif";
    pen.textAlign = "center";
    pen.textBaseline = "middle";
    pen.save();
    pen.translate(0.5, d * 0.5);
    pen.scale(0.001, 0.001);
    pen.font = "400 76px Anton,Impact,sans-serif";
    pen.fillText("XL", 0, 0);
    pen.restore();
  }
  if (!reducedMotion) {
    const h = (r % 3350) / 1800 - 0.42;
    pen.fillStyle = f(h, 0, h + 0.23, 0.07, "#ffecb000", "#ffefc53e", "#ffecb000");
    pen.fillRect(0, 0, 1, d);
  }
  pen.restore();
  pen.restore();
};

SWB.wardrobe.trimCosmetic = function (pen, pen3, point, point2, a, l, r) {
  /* l'Éclipse a déjà son contour d'or */
  if (l < 4 || l > 7 || !pen3) return;
  const color = l === 4 ? "#ffd77d" : l === 5 ? "#84ffec" : l === 6 ? "#dbe9ff" : "#ff4245";
  pen.save();
  pen.clip(pen3);
  pen.lineJoin = "round";
  pen.lineWidth = 0.043 * a;
  pen.strokeStyle = color;
  pen.globalAlpha *= 0.67;
  pen.stroke(pen3);
  pen.transform(a, 0, point2.x - point.x, point2.y - point.y, point.x, point.y);
  for (const side of [-1, 1]) {
    pen.save();
    pen.scale(side, 1);
    const alpha = reducedMotion ? 0.7 : 0.72 + 0.18 * Math.cos(r / 420);
    pen.globalAlpha *= alpha;
    pen.fillStyle = color;
    if (l === 6)
      for (let i = 0; i < 3; i++) {
        pen.beginPath();
        pen.moveTo(0.29, 0.38 + i * 0.135);
        pen.lineTo(0.455, 0.225 + i * 0.135);
        pen.lineTo(0.39, 0.381 + i * 0.135);
        pen.closePath();
        pen.fill();
      }
    else if (l === 7) {
      pen.lineWidth = 0.024;
      pen.strokeStyle = color;
      SWB.engine.line(pen, 0.57, 0.13, 0.35, 0.32, 0.412, 0.4, 0.27, 0.54, 0.39, 0.66, 0.29, 0.88);
      pen.lineWidth = 0.009;
      SWB.engine.line(pen, 0.412, 0.4, 0.46, 0.53, 0.42, 0.59);
    } else {
      pen.strokeStyle = color;
      pen.lineWidth = 0.012;
      SWB.engine.line(pen, 0.54, 0.22, 0.355, 0.49, 0.3, 0.81);
      if (l === 5)
        for (let i = 0; i < 3; i++) {
          const y = 0.32 + 0.083 * i;
          pen.beginPath();
          pen.ellipse(0.412 - 0.031 * i, y, 0.024, 0.016, 0, 0, 7);
          pen.fill();
        }
    }
    pen.restore();
  }
  pen.restore();
};

SWB.wardrobe.cuffCosmetic = function (pen, x, y, n, angle, l, r) {
  if (l < 4 || n < 4) return;
  pen.save();
  pen.translate(x, y);
  pen.rotate(angle);
  pen.scale(n, n);
  const color = ["#ffcf60", "#86ffdf", "#dbe9ff", "#ff353d", "#ffb21a"][l - 4];
  pen.strokeStyle = "#151122";
  pen.lineWidth = 0.22;
  SWB.engine.line(pen, -0.96, -0.44, -0.96, 0.44);
  pen.strokeStyle = color;
  pen.lineWidth = 0.105;
  SWB.engine.line(pen, -0.96, -0.44, -0.96, 0.44);
  if (l >= 5) {
    pen.fillStyle = "#fff7e2";
    pen.beginPath();
    pen.moveTo(-0.97, -0.23);
    pen.lineTo(-0.79, 0);
    pen.lineTo(-0.97, 0.23);
    pen.lineTo(-1.12, 0);
    pen.fill();
  }
  pen.restore();
};

SWB.wardrobe.highAuraCosmetic = function (pen, look, x, y, a, l) {
  const r = look.tierAura39;
  if (!r || r < 5 || r > 7 || save.settings.dauraf === "on" || save.settings.dfx === "off") return;
  pen.save();
  pen.translate(x, y);
  pen.scale(a, a);
  const d = reducedMotion ? 0 : l / 1050;
  const color = r === 5 ? "#b8ffe6" : r === 6 ? "#dbe9ff" : "#ff343f";
  pen.globalAlpha *= 0.76;
  pen.strokeStyle = color;
  pen.lineWidth = 0.024;
  for (let i = 0; i < 6; i++) {
    const p = d + i * 2.39;
    pen.save();
    pen.translate((i % 2 ? 1 : -1) * (1.26 + 0.13 * Math.cos(p)), 0.1 + (i % 3) * 1.3 + 0.24 * Math.sin(p));
    pen.rotate(r === 6 ? 0.37 * Math.sin(p) : 0);
    pen.beginPath();
    if (r === 5) {
      pen.moveTo(0, -0.17);
      pen.lineTo(0.027, -0.03);
      pen.lineTo(0.13, 0);
      pen.lineTo(0.027, 0.03);
      pen.lineTo(0, 0.17);
      pen.lineTo(-0.027, 0.03);
      pen.lineTo(-0.13, 0);
      pen.lineTo(-0.027, -0.03);
    } else if (r === 6) {
      pen.moveTo(0, -0.18);
      pen.lineTo(0.08, -0.02);
      pen.lineTo(0, 0.17);
      pen.lineTo(-0.068, 0.02);
    } else {
      pen.moveTo(0, -0.18);
      pen.bezierCurveTo(0.032, -0.05, 0.14, 0.08, 0, 0.11);
      pen.bezierCurveTo(-0.16, 0.08, -0.022, -0.05, 0, -0.18);
    }
    pen.closePath();
    pen.fillStyle = r === 6 ? "#0d0f18" : color;
    pen.fill();
    pen.stroke();
    pen.restore();
  }
  pen.restore();
};

SWB.wardrobe.maskEdgeCosmetic = function (pen, x, y, n, a) {
  if (a < 4 || !a) return;
  pen.save();
  pen.translate(x, y);
  pen.scale(n, n);
  const color = ["#ffd487", "#96efde", "#dbe9ff", "#ff4936", "#ffb21a"][a - 4];
  for (const side of [-1, 1]) {
    pen.save();
    pen.scale(side, 1);
    pen.lineJoin = "round";
    pen.beginPath();
    pen.moveTo(0.94, -0.36);
    pen.lineTo(1, 0.02);
    pen.lineTo(0.79, 0.43);
    pen.lineTo(0.85, 0.05);
    pen.closePath();
    pen.fillStyle = "#171224";
    pen.fill();
    pen.strokeStyle = color;
    pen.lineWidth = 0.046;
    pen.stroke();
    pen.restore();
  }
  pen.restore();
};

SWB.wardrobe.impactCosmetic = function (pen, t, s, n, a) {
  if (!(t > 0.74 || save.settings.dfx === "off")) {
    pen.save();
    pen.globalAlpha *= 1 - t / 0.74;
    pen.scale(s, s);
    if (a) {
      pen.strokeStyle = "#c1faff";
      pen.lineWidth = 0.047;
      pen.beginPath();
      pen.arc(0, 0, 0.43 + 0.28 * t, -1.3, 1.3);
      pen.stroke();
    } else {
      pen.fillStyle = n ? "#ffe9a8" : "#fff7e2";
      for (const side of [-1, 1]) {
        pen.beginPath();
        pen.moveTo(0.04, side * 0.04);
        pen.lineTo(0.36 + 0.62 * t, side * (0.18 + 0.16 * t));
        pen.lineTo(0.29, side * 0.03);
        pen.fill();
      }
    }
    pen.restore();
  }
};

const withGlassPalette = (glassAqua, e) => {
  glassPalette = glassAqua;
  e();
  glassPalette = glassNoir;
};

/* épaules : la tenue de rang gagne une pièce d'armure à chaque palier, les tenues exotiques ont la leur */
const RANK_ARMOR_COLORS = [
  null,
  ["#d99a63", "#7a4a26"],
  ["#eef3fa", "#8492a8"],
  ["#ffe48c", "#bd8519"],
  ["#f6fffd", "#45b3a3"],
  ["#e4f3ff", "#3f82ea"],
  ["#ffe48c", "#b01a20"],
  ["#ffe9a8", "#7a35d0"],
  ["#fff0b8", "#c98a1e"],
];

SWB.render.shoulderLuxe = function (pen, e, point, point2, point3, a, scaleX, r) {
  if (e.fx === "verre") return SWB.render.glassArm(pen, point, point2, point3, a, r);
  if (e.fx === "eclipse") return SWB.render.eclArm(pen, point, point2, point3, a);
  const d = a / 0.3;
  const lineWidth = Math.max(1, d * 0.045);
  if (e.fx === "reflex" && !reducedMotion) {
    const u = (r / 760 + (scaleX > 0 ? 0 : 0.5)) % 1;
    const p = (c) =>
      c < 0.5
        ? { x: lerp(point.x, point2.x, c * 2), y: lerp(point.y, point2.y, c * 2) }
        : { x: lerp(point2.x, point3.x, c * 1.5 - 0.75), y: lerp(point2.y, point3.y, c * 1.5 - 0.75) };
    pen.save();
    pen.lineCap = "round";
    pen.shadowColor = "#3df0e0";
    pen.shadowBlur = d * 0.3;
    pen.strokeStyle = "rgba(61,240,224,.4)";
    pen.lineWidth = d * 0.035;
    SWB.engine.line(pen, point.x, point.y, point2.x, point2.y, p(1).x, p(1).y);
    for (let i = 0; i < 4; i++) {
      const point = p(clamp(u - i * 0.05, 0, 1));
      pen.globalAlpha = 1 - i * 0.24;
      pen.fillStyle = "#c9fffa";
      pen.beginPath();
      pen.arc(point.x, point.y, d * (0.075 - i * 0.012), 0, Math.PI * 2);
      pen.fill();
    }
    pen.restore();
    return;
  }
  if (e.crystal) {
    withGlassPalette(glassAqua, () => {
      for (const [u, p, c] of [
        [-1.25, 0.4, 0.12],
        [-0.62, 0.52, 0.13],
        [0.02, 0.36, 0.11],
      ])
        glassBlade(
          pen,
          point.x - scaleX * 0.04 * d,
          point.y + 0.03 * d,
          scaleX > 0 ? u : Math.PI - u,
          d * p,
          d * c,
          lineWidth,
        );
      const list = [
        [-0.22, 0.05],
        [0, -0.17],
        [0.23, 0.02],
        [0.14, 0.24],
        [-0.14, 0.24],
      ].map(([p, c]) => ({ x: point.x + p * d * scaleX, y: point.y + c * d }));
      glassPlate(pen, list, 0.5, COLORS.ink, lineWidth);
      glassPlate(pen, [list[0], list[1], list[2], { x: point.x, y: point.y + 0.06 * d }], 0.9);
    });
    return;
  }
  if (e.fx !== "rank" || !e.tier) return;
  const rankArmorColor = RANK_ARMOR_COLORS[e.tier];
  const tier = e.tier;
  const c = tier >= 5 ? 3 : tier >= 3 ? 2 : 1;
  if (tier === 1 && scaleX > 0) return;
  pen.save();
  pen.translate(point.x, point.y - 0.02 * d);
  pen.scale(scaleX, 1);
  pen.rotate(0.24);
  pen.strokeStyle = COLORS.ink;
  pen.lineWidth = lineWidth;
  pen.lineJoin = "round";
  for (let h = c - 1; h >= 0; h--) {
    const g = 0.3 + 0.035 * tier * 0.6 - h * 0.02;
    const b = h * 0.12;
    const gradient = pen.createLinearGradient(-g * d, -0.2 * d, g * d, 0.2 * d);
    gradient.addColorStop(0, rankArmorColor[0]);
    gradient.addColorStop(0.45, neonShade(rankArmorColor[0], -0.12));
    gradient.addColorStop(1, rankArmorColor[1]);
    pen.fillStyle = gradient;
    pen.beginPath();
    pen.moveTo(-g * d, (0.08 + b) * d);
    pen.quadraticCurveTo(-g * 0.8 * d, (-0.25 + b) * d, 0, (-0.25 + b) * d);
    pen.quadraticCurveTo(g * 1.05 * d, (-0.22 + b) * d, g * 1.08 * d, (0.14 + b) * d);
    pen.quadraticCurveTo(0, (0 + b) * d, -g * d, (0.08 + b) * d);
    pen.closePath();
    pen.fill();
    pen.stroke();
  }
  if (tier >= 3) {
    pen.fillStyle = { 4: "#0f6e63", 5: "#bfe6ff", 7: "#c77dff", 8: "#e3173f" }[tier] || "#fff7d8";
    pen.beginPath();
    pen.arc(0.02 * d, -0.13 * d, 0.055 * d, 0, Math.PI * 2);
    pen.fill();
    pen.lineWidth = lineWidth * 0.6;
    pen.stroke();
    pen.lineWidth = lineWidth;
  }
  if (tier === 4 || tier === 5)
    for (const h of tier === 5 ? [-0.14, 0.08, 0.28] : [0.2]) {
      pen.fillStyle = rankArmorColor[0];
      pen.beginPath();
      pen.moveTo((h - 0.06) * d, -0.2 * d);
      pen.lineTo((h + 0.05) * d, (tier === 5 ? -0.5 : -0.4) * d);
      pen.lineTo((h + 0.09) * d, -0.17 * d);
      pen.closePath();
      pen.fill();
      pen.stroke();
    }
  if (tier === 7)
    /* une aile d'or se relève sur l'épaule */
    for (let i = 0; i < 3; i++) {
      pen.fillStyle = i % 2 ? "#f2c14e" : "#ffe9a8";
      pen.beginPath();
      pen.moveTo((0.02 + i * 0.09) * d, -0.2 * d);
      pen.quadraticCurveTo((0.12 + i * 0.12) * d, (-0.5 + i * 0.07) * d, (0.36 + i * 0.12) * d, (-0.62 + i * 0.13) * d);
      pen.quadraticCurveTo((0.34 + i * 0.1) * d, (-0.34 + i * 0.08) * d, (0.16 + i * 0.08) * d, -0.12 * d);
      pen.closePath();
      pen.fill();
      pen.stroke();
    }
  if (tier === 8) {
    /* l'hermine déborde de l'épaulière, une pointe de couronne au-dessus */
    pen.fillStyle = "#fbf7ef";
    pen.beginPath();
    pen.moveTo(-0.34 * d, 0.14 * d);
    pen.quadraticCurveTo(0, 0.04 * d, 0.4 * d, 0.2 * d);
    pen.lineTo(0.38 * d, 0.36 * d);
    pen.quadraticCurveTo(0, 0.2 * d, -0.34 * d, 0.29 * d);
    pen.closePath();
    pen.fill();
    pen.stroke();
    pen.fillStyle = "#1c1418";
    for (const x of [-0.22, -0.02, 0.18]) {
      pen.beginPath();
      pen.ellipse(x * d, (0.19 + 0.04 * Math.abs(x)) * d, 0.018 * d, 0.045 * d, 0, 0, Math.PI * 2);
      pen.fill();
    }
    pen.fillStyle = "#ffd76a";
    pen.beginPath();
    pen.moveTo(-0.13 * d, -0.22 * d);
    pen.lineTo(-0.16 * d, -0.42 * d);
    pen.lineTo(-0.04 * d, -0.32 * d);
    pen.lineTo(0.04 * d, -0.5 * d);
    pen.lineTo(0.12 * d, -0.32 * d);
    pen.lineTo(0.24 * d, -0.4 * d);
    pen.lineTo(0.2 * d, -0.19 * d);
    pen.closePath();
    pen.fill();
    pen.stroke();
  }
  if (tier === 6) {
    pen.strokeStyle = "#ffd76a";
    pen.lineCap = "round";
    pen.lineWidth = d * 0.05;
    for (let i = 0; i < 7; i++) {
      const g = (-0.27 + i * 0.1) * d;
      SWB.engine.line(pen, g, 0.3 * d, g + (reducedMotion ? 0 : Math.sin(r / 260 + i) * 0.02 * d), 0.47 * d);
    }
  }
  if (tier >= 3) {
    const h = ((r / 2300) % 1.7) - 0.35;
    pen.globalCompositeOperation = "lighter";
    pen.strokeStyle = "rgba(255,255,255,.55)";
    pen.lineWidth = d * 0.05;
    if (h > 0 && h < 1) {
      SWB.engine.line(pen, (-0.28 + h * 0.56) * d, -0.2 * d, (-0.33 + h * 0.56) * d, 0.02 * d);
    }
  }
  pen.restore();
};

const RANK_NAMES = ["Rookie", "Bronze", "Argent", "Or", "Platine", "Diamant", "Champion", "Légendaire", "Royale"];

const FOE_OUTFITS = [
  ["club", "o-tee", "g-rouge", "a-rouge", "sh-club482", "queue"],
  ["club", "o-debardeur", "g-bleu", "a-bleu", "sh-night482", "afro"],
  ["club", "o-survet-blanc", "g-chrome", "a-glace", "sh-club482", "tresses"],
  ["club", "o-kimono-noir", "g-dore", "a-or", "sh-night482", "longs"],
  ["club", "o-survet-bord", "g-bordeaux", "a-sang", "sh-club482", "queue"],
  ["club", "o-saison1", "g-vert", "a-saison1", "sh-pulse483", "afro"],
  ["club", "o-spatial", "g-elec", "a-plasma", "sh-pulse483"],
  ["club", "o-jogging", "g-noir", "a-ombre", "sh-night482", "tresses"],
  ["star", "o-champion", "g-elite", "a-maitre", "sh-night482"],
  ["star", "o-cyber", "g-cyber", "a-bleuflamme", "sh-pulse483"],
  ["star", "o-reflex", "g-reflex", "a-reflex", "sh-pulse483", "queue"],
  ["star", "o-solstice", "g-solstice", "a-aube", null, "longs"],
  ["star", "o-exo", "g-exo", "a-exo", "sh-pulse483"],
  ["luxe", "o-obs-verre", "g-obs-verre", "a-obs", "sh-obs-panyta"],
  ["luxe", "o-obs-carteman", "g-obs-carte", "a-obs", "sh-obs-panyta"],
  ["luxe", "o-obs-illu", "g-obs-farceur", "a-obs-panyta", "sh-obs-panyta"],
  ["luxe", "o-obs-panyta", "g-obs-carte", "a-obs-panyta", "sh-obs-panyta"],
  ["luxe", "o-ecl", "g-ecl", "a-ecl"],
  ["luxe", "o-hemo-mort", "g-hemo-farceur", "a-hemo-rage"],
  ["luxe", "o-hemo-panyta", "g-hemo-farceur", "a-hemo-panyta"],
];

const reflexState = new WeakMap();
const capeState = new WeakMap();
const pathCache = new Map();
