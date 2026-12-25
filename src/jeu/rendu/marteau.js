/* Marteau de la sentence */

SWB.render.hammerVariantFx = function (pen, hammerPose, s, hamA, a, l) {
  const r = Math.cos(s.a);
  const d = Math.sin(s.a);
  if (hammerPose.scrape && hamA) {
    const point = { x: s.x + r * s.s * 1.12, y: s.y + d * s.s * 1.12 };
    const u = game.t - hamA.t0;
    const p = u > hamA.w * 0.3 && u < hamA.w + hamA.sk * 0.35;
    hamA.sc = (hamA.sc || []).filter((c) => game.t - c.t < 260);
    if (p && (!hamA.sc.length || game.t - hamA.sc.at(-1).t >= 12)) {
      hamA.sc.push({ x: point.x, y: point.y + s.s * 0.5, t: game.t });
    }
    if (hamA.sc.length > 1) {
      pen.save();
      pen.lineCap = "round";
      for (let i = 1; i < hamA.sc.length; i++) {
        const point = hamA.sc[i - 1];
        const g = hamA.sc[i];
        const b = 1 - (game.t - g.t) / 260;
        pen.strokeStyle = `rgba(255,${(120 + 80 * b) | 0},60,${0.7 * b})`;
        pen.lineWidth = Math.max(1, a * 0.07 * b);
        pen.beginPath();
        pen.moveTo(point.x, point.y);
        pen.lineTo(g.x, g.y);
        pen.stroke();
      }
      pen.restore();
    }
    if (p && !reducedMotion) {
      pen.save();
      pen.globalCompositeOperation = "lighter";
      pen.lineCap = "round";
      for (let i = 0; i < 7; i++) {
        const h = -Math.PI / 2 + Math.sin(i * 17 + l * 0.018) * 1.12;
        const g = a * (0.2 + (0.5 + 0.5 * Math.cos(l * 0.031 + i * 4)) * 0.45);
        const x = point.x + Math.sin(i * 3 + l * 0.014) * s.s * 0.2;
        const y = point.y + s.s * 0.45;
        pen.strokeStyle = i % 3 ? "rgba(255,190,90,0.95)" : "rgba(255,60,60,0.95)";
        pen.lineWidth = Math.max(1, a * 0.035);
        pen.beginPath();
        pen.moveTo(x, y);
        pen.lineTo(x + Math.cos(h) * g, y + Math.sin(h) * g);
        pen.stroke();
      }
      pen.restore();
    }
  }
  if (hammerPose.pom && !s.back && s.sk > 0.85) {
    const alpha = (s.sk - 0.85) / 0.15;
    const u = s.x - r * s.s * 0.36;
    const p = s.y - d * s.s * 0.36;
    pen.save();
    pen.globalAlpha = alpha;
    pen.strokeStyle = "#ff2a3a";
    pen.shadowColor = "#ff1a2a";
    pen.shadowBlur = a * 0.35;
    pen.lineWidth = Math.max(1.2, a * 0.06);
    for (let i = 0; i < 6; i++) {
      const h = (i * Math.PI) / 3 + 0.3;
      pen.beginPath();
      pen.moveTo(u + Math.cos(h) * a * 0.12, p + Math.sin(h) * a * 0.12);
      pen.lineTo(u + Math.cos(h) * a * (0.2 + 0.25 * alpha), p + Math.sin(h) * a * (0.2 + 0.25 * alpha));
      pen.stroke();
    }
    pen.restore();
  }
};

SWB.render.hammerVariant = function (e, att) {
  const s = e + att;
  const n = hammerVariants[s] == null ? (Math.random() < 0.5 ? 0 : 1) : 1 - hammerVariants[s];
  hammerVariants[s] = n;
  return n;
};

SWB.render.drawHammer = function (pen, x2, y2, angle, a, l, r = {}) {
  const d = a * 1.12;
  const f = a * 0.27;
  const u = a * 0.6;
  const p = Math.PI;
  const c = 0.6 + 0.4 * Math.sin(l / 240);
  const color = "#0a0506";
  pen.save();
  pen.translate(x2, y2);
  pen.rotate(angle);
  if (r.alpha != null) {
    pen.globalAlpha *= r.alpha;
  }
  pen.lineCap = "round";
  pen.lineJoin = "round";
  pen.strokeStyle = color;
  pen.lineWidth = a * 0.21;
  SWB.engine.line(pen, -a * 0.3, 0, d - f, 0);
  {
    const gradient = pen.createLinearGradient(0, -a * 0.07, 0, a * 0.07);
    gradient.addColorStop(0, "#5a1218");
    gradient.addColorStop(0.5, "#2e070b");
    gradient.addColorStop(1, "#140205");
    pen.strokeStyle = gradient;
  }
  pen.lineWidth = a * 0.13;
  SWB.engine.line(pen, -a * 0.3, 0, d - f, 0);
  pen.strokeStyle = "#d0102a";
  pen.lineWidth = a * 0.04;
  for (let i = 0; i < 6; i++) {
    const P = -a * 0.2 + i * a * 0.16;
    pen.beginPath();
    pen.moveTo(P - a * 0.045, -a * 0.064);
    pen.lineTo(P + a * 0.045, a * 0.064);
    pen.stroke();
  }
  pen.fillStyle = "#c4001f";
  pen.strokeStyle = color;
  pen.lineWidth = a * 0.04;
  pen.beginPath();
  pen.arc(-a * 0.35, 0, a * 0.09, 0, p * 2);
  pen.fill();
  pen.stroke();
  pen.fillStyle = "rgba(255,255,255,0.35)";
  pen.beginPath();
  pen.arc(-a * 0.37, -a * 0.03, a * 0.03, 0, p * 2);
  pen.fill();
  pen.fillStyle = "#1b1113";
  pen.strokeStyle = color;
  pen.lineWidth = a * 0.035;
  pen.beginPath();
  pen.rect(d - f - a * 0.1, -a * 0.12, a * 0.13, a * 0.24);
  pen.fill();
  pen.stroke();
  const x3 = d - f;
  const b = d + f;
  const y = a * 0.09;
  const v = () => {
    pen.beginPath();
    pen.moveTo(x3 + y, -u);
    pen.lineTo(b - y, -u);
    pen.lineTo(b, -u + y);
    pen.lineTo(b, u - y);
    pen.lineTo(b - y, u);
    pen.lineTo(x3 + y, u);
    pen.lineTo(x3, u - y);
    pen.lineTo(x3, -u + y);
    pen.closePath();
  };
  pen.save();
  pen.shadowColor = "#ff1a2a";
  pen.shadowBlur = a * (0.35 + 0.35 * c);
  const gradient = pen.createLinearGradient(x3, 0, b, 0);
  gradient.addColorStop(0, "#34211f");
  gradient.addColorStop(0.45, "#1a1012");
  gradient.addColorStop(1, "#0a0607");
  pen.fillStyle = gradient;
  v();
  pen.fill();
  pen.restore();
  pen.save();
  v();
  pen.clip();
  for (const side of [-1, 1]) {
    pen.fillStyle = "#0d0708";
    pen.fillRect(x3, side > 0 ? u - a * 0.17 : -u, b - x3, a * 0.17);
    pen.fillStyle = "rgba(255,70,80,0.28)";
    pen.fillRect(x3, side > 0 ? u - a * 0.17 : -u + a * 0.15, b - x3, a * 0.02);
  }
  pen.shadowColor = "#ff1a2a";
  pen.shadowBlur = a * 0.25 * c;
  pen.strokeStyle = `rgba(255,40,55,${0.55 + 0.4 * c})`;
  pen.lineWidth = Math.max(0.8, a * 0.032);
  for (const S of [
    [
      [x3, -u * 0.5],
      [d - f * 0.35, -u * 0.38],
      [d - f * 0.12, -u * 0.72],
      [d + f * 0.2, -u * 0.8],
    ],
    [
      [b, u * 0.35],
      [d + f * 0.25, u * 0.52],
      [d - f * 0.25, u * 0.42],
      [x3, u * 0.72],
    ],
    [
      [d + f * 0.55, -u],
      [d + f * 0.22, -u * 0.62],
    ],
    [
      [d - f * 0.5, u],
      [d - f * 0.3, u * 0.72],
    ],
  ]) {
    pen.beginPath();
    S.forEach(([x, y], index) => (index ? pen.lineTo(x, y) : pen.moveTo(x, y)));
    pen.stroke();
  }
  pen.restore();
  pen.strokeStyle = color;
  pen.lineWidth = a * 0.05;
  v();
  pen.stroke();
  pen.strokeStyle = "rgba(255,255,255,0.22)";
  pen.lineWidth = a * 0.028;
  pen.beginPath();
  pen.moveTo(x3 + y * 0.9, -u + y * 1.6);
  pen.lineTo(x3 + y * 0.9, u - y * 1.6);
  pen.stroke();
  {
    const S = a * 0.2;
    pen.fillStyle = "#2a0006";
    pen.strokeStyle = "#7a0012";
    pen.lineWidth = a * 0.04;
    pen.beginPath();
    pen.moveTo(d, -S * 1.3);
    pen.lineTo(d + S * 1.05, 0);
    pen.lineTo(d, S * 1.3);
    pen.lineTo(d - S * 1.05, 0);
    pen.closePath();
    pen.fill();
    pen.stroke();
    pen.save();
    pen.shadowColor = "#ff1020";
    pen.shadowBlur = a * (0.4 + 0.5 * c);
    const gradient = pen.createLinearGradient(d - S, -S, d + S, S);
    gradient.addColorStop(0, "#ffc0c0");
    gradient.addColorStop(0.4, "#ff1a2a");
    gradient.addColorStop(1, "#5a000e");
    pen.fillStyle = gradient;
    pen.beginPath();
    pen.moveTo(d, -S * 0.82);
    pen.lineTo(d + S * 0.66, 0);
    pen.lineTo(d, S * 0.82);
    pen.lineTo(d - S * 0.66, 0);
    pen.closePath();
    pen.fill();
    pen.restore();
    pen.fillStyle = "rgba(255,255,255,0.7)";
    pen.beginPath();
    pen.moveTo(d - S * 0.2, -S * 0.45);
    pen.lineTo(d - S * 0.05, -S * 0.6);
    pen.lineTo(d - S * 0.32, -S * 0.12);
    pen.closePath();
    pen.fill();
  }
  pen.restore();
  if (!r.noDrip) {
    const S = Math.cos(angle);
    const P = Math.sin(angle);
    const x = (L, R) => ({ x: x2 + S * L - P * R, y: y2 + P * L + S * R });
    [x(x3 + y, -u), x(b - y, -u), x(x3 + y, u), x(b - y, u), x(d, u), x(d, -u)]
      .sort((L, R) => R.y - L.y)
      .slice(0, 3)
      .forEach((L, index) => {
        const I = (l / 1250 + index * 0.37 + (r.ph || 0)) % 1;
        const E = a * (0.06 + 0.42 * I);
        const D = I < 0.85 ? 1 : (1 - I) / 0.15;
        pen.save();
        pen.globalAlpha *= D * (r.alpha != null ? r.alpha : 1);
        pen.strokeStyle = "#a3001a";
        pen.lineWidth = Math.max(0.8, a * 0.045);
        pen.beginPath();
        pen.moveTo(L.x, L.y);
        pen.lineTo(L.x, L.y + E);
        pen.stroke();
        pen.fillStyle = "#d0001e";
        pen.beginPath();
        pen.arc(L.x, L.y + E, Math.max(0.9, a * 0.045), 0, Math.PI * 2);
        pen.fill();
        pen.restore();
      });
  }
};

SWB.render.hammerFlight = function (pen, point, point2, point22, a, l, r, d, width, u = true) {
  const p = (h) =>
    point22
      ? SWB.engine.bezier(point, point22, point2, h)
      : { x: lerp(point.x, point2.x, h), y: lerp(point.y, point2.y, h) };
  if (u && !reducedMotion && a > 0.005 && a < 0.995) {
    pen.save();
    pen.lineCap = "round";
    for (let i = 0; i < 5; i++) {
      const point = p(Math.max(0, a - i * 0.036));
      const point2 = p(Math.max(0, a - (i + 1) * 0.036));
      pen.strokeStyle = i ? "#ff3657" : "#ffc4b3";
      pen.globalAlpha = 0.48 * (1 - i / 5) * Math.min(1, (1 - a) * 7);
      pen.lineWidth = Math.max(0.85, l * (0.115 - i * 0.018));
      SWB.engine.line(pen, point.x, point.y, point2.x, point2.y);
    }
    pen.restore();
  }
  const point3 = p(a);
  SWB.render.drawHammer(pen, point3.x, point3.y, width, lerp(l, r, a), d);
  return point3;
};

SWB.render.hammerPose = function (hamA, t) {
  if (hamA?.v === -1) return { h: 1, plain: true };
  if (hamA?.v === 2)
    return hamA.tg && t - hamA.t0 < hamA.w + hamA.sk + hamA.fl ? { flight: true } : { h: 1, plain: true };
  if (!hamA) return { h: 1 };
  const s = t - hamA.t0;
  const n = hamA.w;
  const a = hamA.sk;
  const l = hamA.fl;
  if (hamA.v && !hamA.feint) {
    const r = n + a + l;
    if (hamA.type === "hookR") {
      if (s > r + 60) {
        hamA.done = true;
      }
      return { h: 1, two: 1 };
    }
    if (hamA.type === "upper") {
      if (s > r + 60) {
        hamA.done = true;
      }
      return { h: 1, scrape: 1 };
    }
    if (hamA.type === "hookL")
      return s < n
        ? { air: 1, from: 1, to: -1, k: s / n, hi: 1 }
        : s < r
          ? { h: -1 }
          : s < r + 260
            ? { air: 1, from: -1, to: 1, k: (s - r) / 260 }
            : ((hamA.done = true), { h: 1 });
    if (hamA.type === "jab")
      return s < n * 0.6
        ? { air: 1, from: 1, to: -1, k: s / (n * 0.6) }
        : s < r
          ? { h: -1, pom: 1 }
          : s < r + 260
            ? { air: 1, from: -1, to: 1, k: (s - r) / 260 }
            : ((hamA.done = true), { h: 1 });
  }
  if (hamA.feint || hamA.type === "hookR" || hamA.type === "upper") {
    if (s > n + a + l + 60) {
      hamA.done = true;
    }
    return { h: 1 };
  }
  if (hamA.type === "hookL") {
    const r = n * 0.75;
    const d = n + a + l;
    const f = d + 260;
    return s < r
      ? { air: 1, from: 1, to: -1, k: s / r }
      : s < d
        ? { h: -1 }
        : s < f
          ? { air: 1, from: -1, to: 1, k: (s - d) / 260 }
          : ((hamA.done = true), { h: 1 });
  }
  if (hamA.type === "jab") {
    const r = n * 0.6;
    const d = n + a * 0.25;
    const f = n + a;
    const u = f + l + 340;
    return s < r
      ? { air: 1, from: 1, to: -1, k: s / r }
      : s < d
        ? { h: -1 }
        : s < f
          ? { thr: "out", k: (s - d) / (f - d) }
          : s < u
            ? { thr: "back", k: (s - f) / (u - f) }
            : ((hamA.done = true), { h: 1 });
  }
  return { h: 1 };
};

SWB.render.foeHammerTick = function (fight) {
  const bot = game.bot;
  if (!bot) return;
  if (bot.att && ["windup", "fstrike", "strike", "follow"].includes(bot.phase)) {
    const dur = Math.max(1, bot.dur);
    const a = bot.phase === "fstrike" ? "strike" : bot.phase;
    const hamF = fight.hamF;
    const live = hamF && hamF.live && hamF.att === bot.att && !(a === "windup" && hamF.ph !== "windup");
    fight.hamF = {
      flight: live ? hamF.flight : null,
      fx: live ? hamF.fx : null,
      att: bot.att,
      ph: a,
      k: clamp((game.t - bot.start) / dur, 0, 1),
      feint: !!bot.feint,
      v: live
        ? hamF.v
        : bot.feint
          ? 0
          : fight.online && bot.variant451 != null
            ? bot.variant451
            : SWB.render.hammerVariant("f", bot.att),
      live: true,
      F: a === "follow" ? dur : (hamF && hamF.F) || 160,
      rel: live ? hamF.rel : null,
    };
  } else {
    if (fight.hamF && fight.hamF.live) {
      fight.hamF = Object.assign({}, fight.hamF, { live: false, ret: game.t });
    }
  }
};

SWB.render.foeHammerPose = function (fight) {
  const hamF = fight.hamF;
  if (!hamF) return { h: 1 };
  if (hamF.v === -1) return { h: 1, plain: true };
  if (hamF.v === 2) return hamF.live && !hamF.feint ? { flight: true } : { h: 1 };
  if (hamF.v && !hamF.feint) {
    const n = hamF.live ? 0 : game.t - hamF.ret;
    if (hamF.att === "hookR" || hamF.att === "upper")
      return !hamF.live && n > 60
        ? ((fight.hamF = null), { h: 1 })
        : hamF.att === "hookR"
          ? { h: 1, two: 1 }
          : { h: 1, scrape: 1 };
    if (hamF.att === "hookL" || hamF.att === "jab")
      return hamF.live
        ? hamF.ph === "windup" && (hamF.att !== "jab" || hamF.k < 0.6)
          ? hamF.att === "jab"
            ? { air: 1, from: 1, to: -1, k: hamF.k / 0.6 }
            : { air: 1, from: 1, to: -1, k: hamF.k, hi: 1 }
          : { h: -1, pom: hamF.att === "jab" ? 1 : 0 }
        : n < 260
          ? { air: 1, from: -1, to: 1, k: n / 260 }
          : ((fight.hamF = null), { h: 1 });
  }
  if (hamF.feint || hamF.att === "hookR" || hamF.att === "upper") return { h: 1 };
  const s = hamF.live ? 0 : game.t - hamF.ret;
  if (hamF.att === "hookL")
    return hamF.live
      ? hamF.ph === "windup" && hamF.k < 0.75
        ? { air: 1, from: 1, to: -1, k: hamF.k / 0.75 }
        : { h: -1 }
      : s < 260
        ? { air: 1, from: -1, to: 1, k: s / 260 }
        : ((fight.hamF = null), { h: 1 });
  if (hamF.att === "jab") {
    if (hamF.live)
      return hamF.ph === "windup"
        ? hamF.k < 0.6
          ? { air: 1, from: 1, to: -1, k: hamF.k / 0.6 }
          : { h: -1 }
        : hamF.ph === "strike"
          ? hamF.k < 0.25
            ? { h: -1 }
            : { thr: "out", k: (hamF.k - 0.25) / 0.75 }
          : { thr: "back", k: (hamF.k * hamF.F) / (hamF.F + 340) };
    const n = (hamF.F + s) / (hamF.F + 340);
    return n < 1 ? { thr: "back", k: n } : ((fight.hamF = null), { h: 1 });
  }
  return { h: 1 };
};

const hammerVariants = {};
