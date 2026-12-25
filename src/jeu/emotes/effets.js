/* Effets visuels des emotes */

SWB.emotes.drawHeroFx = function (pen, emoteFrame, s, n, a, ground) {
  const r = emoteFrame.ms;
  const d = pen.canvas.width / ((pen.getTransform && pen.getTransform().a) || 1);
  let acol = emoteFrame.acol || "#9fe8ff";
  if (acol === "rainbow") {
    acol = rainbow(game.vt, 0);
  }
  if (!/^#[0-9a-f]{6}$/i.test(acol)) {
    acol = "#9fe8ff";
  }
  const u = hexAlpha;
  const p = hexToRgb(acol) < 0.32;
  const shade = SWB.engine.shade(acol, p ? 2.2 : 1.35);
  const x2 = s;
  const g = r - 380;
  if (g >= 0) {
    const ratio = clamp(g / 1600, 0, 1);
    const v = r < 2300 ? 1 : Math.max(0, 1 - (r - 2300) / 600);
    pen.save();
    pen.globalAlpha = 0.8 * v;
    pen.fillStyle = "rgba(20,16,12,0.55)";
    pen.beginPath();
    pen.ellipse(x2, ground, a * 1.5, a * 0.28, 0, 0, Math.PI * 2);
    pen.fill();
    pen.strokeStyle = "rgba(25,20,15,0.85)";
    pen.lineWidth = Math.max(1.2, a * 0.05);
    for (let i = 0; i < 9; i++) {
      const S = (i / 9) * Math.PI * 2 + 0.3;
      const P = a * (1.1 + (i % 3) * 0.55) * Math.min(1, g / 140);
      pen.beginPath();
      pen.moveTo(x2, ground);
      pen.lineTo(x2 + Math.cos(S) * P * 0.55, ground + Math.sin(S) * P * 0.1);
      pen.lineTo(x2 + Math.cos(S) * P, ground + Math.sin(S) * P * 0.2);
      pen.stroke();
    }
    pen.restore();
    if (g < 700) {
      const A = g / 700;
      pen.strokeStyle = `rgba(255,248,230,${(1 - A) * 0.9})`;
      pen.lineWidth = Math.max(2, a * 0.22 * (1 - A));
      pen.beginPath();
      pen.ellipse(x2, ground, a * (0.6 + A * 7), a * (0.12 + A * 1.1), 0, 0, Math.PI * 2);
      pen.stroke();
      pen.fillStyle = `rgba(215,205,190,${(1 - A) * 0.6})`;
      for (let i = 0; i < 10; i++) {
        const P = i % 2 ? 1 : -1;
        const x = a * (0.4 + A * 3) * (0.6 + (i % 4) * 0.15);
        pen.beginPath();
        pen.ellipse(
          x2 + P * x,
          ground - a * (0.15 + (i % 3) * 0.15) - A * a * 0.6,
          a * (0.4 + A * 0.7),
          a * (0.2 + A * 0.3),
          0,
          0,
          Math.PI * 2,
        );
        pen.fill();
      }
    }
    for (const heroShard of HERO_SHARDS) {
      const S = g / 1000;
      if (S > 1.6) break;
      let x = x2 + heroShard.vx * a * S;
      let y = ground - a * 0.1 + (heroShard.vy * S + 7 * S * S) * a;
      if (y > ground) {
        y = ground;
      }
      const angle = heroShard.rot + heroShard.vr * S;
      pen.save();
      pen.globalAlpha = Math.min(1, (1.6 - S) * 2);
      pen.translate(x, y);
      pen.rotate(angle);
      pen.fillStyle = heroShard.c;
      pen.strokeStyle = COLORS.ink;
      pen.lineWidth = Math.max(1, a * 0.035);
      pen.beginPath();
      for (let i = 0; i < heroShard.n; i++) {
        const R = (i / heroShard.n) * Math.PI * 2;
        const I = a * heroShard.s * (0.7 + 0.3 * Math.sin(i * 2.7 + heroShard.rot));
        if (i) {
          pen.lineTo(Math.cos(R) * I, Math.sin(R) * I);
        } else {
          pen.moveTo(Math.cos(R) * I, Math.sin(R) * I);
        }
      }
      pen.closePath();
      pen.fill();
      pen.stroke();
      pen.restore();
    }
    if (g < 120 && !reducedMotion) {
      game.shake = Math.max(game.shake || 0, 22);
    }
  }
  const b = r - 2250;
  if (emoteFrame.fx === "haura" && b >= 0) {
    const lerp2 = lerp(n, ground, 0.45);
    const v = 0.85 + 0.15 * Math.sin(game.vt / 45);
    const A = clamp(1 - b / 1300, 0.35, 1);
    pen.save();
    pen.globalCompositeOperation = p ? "source-over" : "lighter";
    const gradient = pen.createRadialGradient(s, lerp2, a * 0.2, s, lerp2, a * 6.5);
    gradient.addColorStop(0, u(p ? acol : shade, 0.45 * A * v));
    gradient.addColorStop(0.35, u(acol, 0.35 * A));
    gradient.addColorStop(1, u(acol, 0));
    pen.fillStyle = gradient;
    pen.fillRect(s - a * 8, lerp2 - a * 8, a * 16, a * 16);
    pen.fillStyle = u(p ? acol : shade, 0.28 * A * v);
    pen.fillRect(s - a * 1.3, -a * 2, a * 2.6, ground + a * 2);
    pen.globalCompositeOperation = "source-over";
    {
      const ratio = clamp(b / 260, 0, 1);
      const k = a * (1.6 + ratio * 1.8) * (0.95 + 0.08 * Math.sin(game.vt / 70));
      pen.save();
      pen.globalAlpha = 0.6;
      SWB.render.drawAura(pen, acol, s, n - a * (1.5 + ratio * 2.2), ground + a * 0.2, k * 1.3, game.vt);
      pen.globalAlpha = 0.4;
      SWB.render.drawAura(pen, shade, s, n - a * (0.8 + ratio * 1.6), ground + a * 0.2, k * 0.95, game.vt + 300);
      pen.restore();
    }
    pen.globalCompositeOperation = p ? "source-over" : "lighter";
    for (let i = 0; i < 22; i++) {
      const k = (game.vt / 520 + i / 22) % 1;
      const L = i * 2.39;
      const R = a * (0.8 + k * 4.5);
      pen.fillStyle = u(i % 2 ? acol : shade, (1 - k) * 0.9);
      pen.beginPath();
      pen.arc(
        s + Math.cos(L) * R,
        lerp2 - k * a * 3 + Math.sin(L) * R * 0.35,
        Math.max(1.5, a * 0.09 * (1 - k * 0.5)),
        0,
        Math.PI * 2,
      );
      pen.fill();
    }
    for (let i = 0; i < 16; i++) {
      const k = (game.vt / 260 + i / 16) % 1;
      const x = s + Math.sin(i * 1.7 + game.vt / 180) * a * (0.6 + (i % 4) * 0.3);
      pen.strokeStyle = u(i % 2 ? acol : shade, (1 - k) * 0.9);
      pen.lineWidth = Math.max(2, a * 0.14 * (1 - k));
      pen.beginPath();
      pen.moveTo(x, ground - k * a * 6);
      pen.lineTo(x + Math.sin(i) * a * 0.2, ground - k * a * 6 - a * 0.9);
      pen.stroke();
    }
    for (let i = 0; i < 5; i++) {
      const k = b - i * 170;
      if (k < 0) continue;
      const L = k / 900;
      if (!(L > 1)) {
        pen.strokeStyle = u(i % 2 ? acol : shade, (1 - L) * 0.95);
        pen.lineWidth = Math.max(2, a * 0.32 * (1 - L));
        pen.beginPath();
        pen.ellipse(s, lerp2, a * (1 + L * 12), a * (1 + L * 9), 0, 0, Math.PI * 2);
        pen.stroke();
      }
    }
    pen.globalCompositeOperation = "source-over";
    const P = clamp(b / 250, 0, 1) * clamp((1100 - (b - 0)) / 600 + 0.4, 0.4, 1);
    pen.lineCap = "round";
    for (let i = 0; i < 14; i++) {
      const k = SWB.combat.mulberry32(77 + i)();
      const L = i % 2 ? 1 : -1;
      const y = ground - a * (0.1 + k * 6.5);
      const I = (game.vt * (1.4 + k) + i * 137) % (d * 0.9);
      const x = s + L * (a * 1.6 + I);
      const D = a * (1.2 + k * 2);
      pen.strokeStyle = i % 3 ? `rgba(255,255,255,${0.35 * P})` : u(shade, 0.45 * P);
      pen.lineWidth = Math.max(1.4, a * (0.05 + k * 0.08));
      pen.beginPath();
      pen.moveTo(x, y);
      pen.lineTo(x + L * D, y + (k - 0.5) * a * 0.2);
      pen.stroke();
    }
    for (let i = 0; i < 12; i++) {
      const k = SWB.combat.mulberry32(300 + i)();
      const L = i % 2 ? 1 : -1;
      const R = (b / 1000 + k) % 1.2;
      const x = s + L * (a * 0.8 + R * d * 0.7);
      const y = ground - a * (0.3 + k * 2) - Math.sin(R * 3) * a * 0.5;
      pen.save();
      pen.translate(x, y);
      pen.rotate(R * 12 * L);
      pen.fillStyle = i % 3 ? "#7d7466" : "#c8b48a";
      pen.fillRect(-a * 0.09, -a * 0.06, a * 0.18, a * 0.12);
      pen.restore();
    }
    {
      const x = b / 1000;
      if (x < 1.4) {
        const x2 = s - d * 0.65 + (x / 1.4) * d * 1.45;
        const y = ground - a * 1.8 - Math.sin(Math.min(1, x / 1.1) * Math.PI) * a * 2.6 + (x > 1 ? (x - 1) * a * 4 : 0);
        const angle = x * 11 * 1;
        const E = a * 0.7;
        pen.save();
        pen.translate(x2, y);
        pen.rotate(angle);
        pen.strokeStyle = COLORS.ink;
        pen.lineCap = "round";
        pen.lineWidth = Math.max(1.5, E * 0.17);
        const D = Math.sin(game.vt / 50) * 0.6;
        pen.beginPath();
        pen.moveTo(0, -E * 0.5);
        pen.lineTo(0, E * 0.9);
        pen.stroke();
        pen.beginPath();
        pen.moveTo(0, -E * 0.2);
        pen.lineTo(-E * 0.9, -E * (0.7 + D * 0.4));
        pen.moveTo(0, -E * 0.2);
        pen.lineTo(E * 0.9, -E * (0.6 - D * 0.4));
        pen.stroke();
        pen.beginPath();
        pen.moveTo(0, E * 0.9);
        pen.lineTo(-E * 0.6, E * (1.8 + D * 0.3));
        pen.moveTo(0, E * 0.9);
        pen.lineTo(E * 0.7, E * (1.6 - D * 0.3));
        pen.stroke();
        pen.fillStyle = "#4a5568";
        pen.fillRect(-E * 0.36, -E * 0.45, E * 0.72, E * 1.2);
        pen.lineWidth = Math.max(1, E * 0.06);
        pen.strokeRect(-E * 0.36, -E * 0.45, E * 0.72, E * 1.2);
        pen.fillStyle = "#eee6d8";
        pen.beginPath();
        pen.arc(0, -E * 0.95, E * 0.42, 0, Math.PI * 2);
        pen.fill();
        pen.stroke();
        pen.fillStyle = "#e07a2e";
        pen.beginPath();
        pen.arc(0, -E * 1.05, E * 0.44, Math.PI, 0);
        pen.fill();
        pen.stroke();
        pen.strokeStyle = COLORS.ink;
        pen.lineWidth = Math.max(1, E * 0.07);
        pen.beginPath();
        pen.arc(-E * 0.14, -E * 0.95, E * 0.08, 0, Math.PI * 2);
        pen.arc(E * 0.14, -E * 0.95, E * 0.08, 0, Math.PI * 2);
        pen.stroke();
        pen.beginPath();
        pen.ellipse(0, -E * 0.72, E * 0.1, E * 0.13, 0, 0, Math.PI * 2);
        pen.stroke();
        pen.restore();
        if (x < 0.3) {
          pen.font = `800 ${Math.round(a * 0.42)}px "Barlow Condensed", sans-serif`;
          pen.textAlign = "center";
          pen.fillStyle = "#fff";
          pen.strokeStyle = COLORS.ink;
          pen.lineWidth = 3;
          pen.strokeText(SWB.catalog.translate("AAAAH !"), x2, y - a * 1.4);
          pen.fillText(SWB.catalog.translate("AAAAH !"), x2, y - a * 1.4);
        }
      }
    }
    if (b < 650 && !reducedMotion) {
      game.shake = Math.max(game.shake || 0, b < 120 ? 26 : 10);
    }
    pen.restore();
  }
};

SWB.emotes.drawDepartFx = function (pen, emoteFrame, s, n, a, ground) {
  const r = emoteFrame.ms;
  let acol = emoteFrame.acol || "#9fe8ff";
  if (acol === "rainbow") {
    acol = rainbow(game.vt, 0);
  }
  if (!/^#[0-9a-f]{6}$/i.test(acol)) {
    acol = "#9fe8ff";
  }
  const f = (y, v) => {
    const parseInt2 = parseInt(y.slice(1), 16);
    return `rgba(${(parseInt2 >> 16) & 255},${(parseInt2 >> 8) & 255},${parseInt2 & 255},${Math.max(0, v)})`;
  };
  const u = hexToRgb(acol) < 0.32;
  const shade = SWB.engine.shade(acol, u ? 2.2 : 1.35);
  const c = s;
  const h = n + (emoteFrame.dy || 0) * 0;
  const g = r < 1550 ? 0 : r < 1950 ? (r - 1550) / 400 : r < 3250 ? 1 : Math.max(0, 1 - (r - 3250) / 450);
  if (g > 0 && r < 3750) {
    const lerp2 = lerp(n, ground, 0.45);
    const v = 0.88 + 0.12 * Math.sin(game.vt / 55);
    pen.save();
    pen.globalAlpha = 0.65 * g;
    SWB.render.drawAura(pen, acol, c, n - a * (1.4 + 2.4 * g), ground + a * 0.2, a * (1.6 + 1.9 * g) * v, game.vt);
    pen.globalAlpha = 0.45 * g;
    SWB.render.drawAura(
      pen,
      shade,
      c,
      n - a * (0.8 + 1.6 * g),
      ground + a * 0.2,
      a * (1.1 + 1.2 * g) * v,
      game.vt + 300,
    );
    pen.restore();
    pen.save();
    pen.globalCompositeOperation = u ? "source-over" : "lighter";
    const gradient = pen.createRadialGradient(c, lerp2, a * 0.2, c, lerp2, a * 6);
    gradient.addColorStop(0, f(u ? acol : shade, 0.4 * g * v));
    gradient.addColorStop(1, f(acol, 0));
    pen.fillStyle = gradient;
    pen.fillRect(c - a * 7, lerp2 - a * 7, a * 14, a * 14);
    for (let i = 0; i < 3; i++) {
      const P = r - 1550 - i * 220;
      if (P < 0 || P > 900) continue;
      const x = P / 900;
      pen.strokeStyle = f(i % 2 ? acol : shade, (1 - x) * 0.9);
      pen.lineWidth = Math.max(2, a * 0.28 * (1 - x));
      pen.beginPath();
      pen.ellipse(c, lerp2, a * (1 + x * 10), a * (1 + x * 7.5), 0, 0, Math.PI * 2);
      pen.stroke();
    }
    for (let i = 0; i < 20; i++) {
      const P = (game.vt / 480 + i / 20) % 1;
      const x = i * 2.39;
      const k = a * (0.8 + P * 4);
      pen.fillStyle = f(i % 2 ? acol : shade, (1 - P) * 0.9 * g);
      pen.beginPath();
      pen.arc(c + Math.cos(x) * k, lerp2 - P * a * 3 + Math.sin(x) * k * 0.35, Math.max(1.5, a * 0.09), 0, Math.PI * 2);
      pen.fill();
    }
    pen.restore();
    if (r > 1550 && r < 1700 && !reducedMotion) {
      game.shake = Math.max(game.shake || 0, 12);
    }
    if (r > 3250 && r < 3700) {
      pen.save();
      pen.globalAlpha = 1 - (r - 3250) / 450;
      pen.fillStyle = "rgba(255,255,255,0.15)";
      pen.fillRect(c - a * 4, ground - a * 7, a * 8, a * 7.2);
      pen.restore();
    }
  }
  const b = r - 4100;
  if (b >= 0) {
    const x = s;
    pen.save();
    pen.fillStyle = "rgba(18,14,10,0.6)";
    pen.beginPath();
    pen.ellipse(x, ground, a * 1.7, a * 0.32, 0, 0, Math.PI * 2);
    pen.fill();
    pen.fillStyle = "rgba(60,52,44,0.6)";
    pen.beginPath();
    pen.ellipse(x, ground - a * 0.04, a * 1.15, a * 0.2, 0, 0, Math.PI * 2);
    pen.fill();
    pen.strokeStyle = "rgba(25,20,15,0.85)";
    pen.lineWidth = Math.max(1.2, a * 0.05);
    for (let i = 0; i < 10; i++) {
      const A = (i / 10) * Math.PI * 2 + 0.2;
      const S = a * (1.3 + (i % 3) * 0.6) * Math.min(1, b / 120);
      pen.beginPath();
      pen.moveTo(x + Math.cos(A) * a * 0.9, ground + Math.sin(A) * a * 0.17);
      pen.lineTo(x + Math.cos(A) * S, ground + Math.sin(A) * S * 0.2);
      pen.stroke();
    }
    if (b < 800) {
      const v = b / 800;
      pen.strokeStyle = `rgba(255,248,230,${(1 - v) * 0.9})`;
      pen.lineWidth = Math.max(2, a * 0.22 * (1 - v));
      pen.beginPath();
      pen.ellipse(x, ground, a * (0.8 + v * 7), a * (0.15 + v * 1.2), 0, 0, Math.PI * 2);
      pen.stroke();
      pen.fillStyle = `rgba(215,205,190,${(1 - v) * 0.6})`;
      for (let i = 0; i < 12; i++) {
        const S = i % 2 ? 1 : -1;
        const P = a * (0.5 + v * 3.2) * (0.6 + (i % 4) * 0.15);
        pen.beginPath();
        pen.ellipse(
          x + S * P,
          ground - a * (0.2 + (i % 3) * 0.2) - v * a * 0.9,
          a * (0.45 + v * 0.8),
          a * (0.22 + v * 0.35),
          0,
          0,
          Math.PI * 2,
        );
        pen.fill();
      }
    }
    for (const heroShard of HERO_SHARDS) {
      const A = b / 1000;
      if (A > 1.6) break;
      const x2 = x + heroShard.vx * a * A * 0.8;
      const y = Math.min(ground, ground - a * 0.1 + (heroShard.vy * A * 1.1 + 7 * A * A) * a);
      const angle = heroShard.rot + heroShard.vr * A;
      pen.save();
      pen.globalAlpha = Math.min(1, (1.6 - A) * 2);
      pen.translate(x2, y);
      pen.rotate(angle);
      pen.fillStyle = heroShard.c;
      pen.strokeStyle = COLORS.ink;
      pen.lineWidth = Math.max(1, a * 0.035);
      pen.beginPath();
      for (let i = 0; i < heroShard.n; i++) {
        const L = (i / heroShard.n) * Math.PI * 2;
        const R = a * heroShard.s * (0.7 + 0.3 * Math.sin(i * 2.7 + heroShard.rot));
        if (i) {
          pen.lineTo(Math.cos(L) * R, Math.sin(L) * R);
        } else {
          pen.moveTo(Math.cos(L) * R, Math.sin(L) * R);
        }
      }
      pen.closePath();
      pen.fill();
      pen.stroke();
      pen.restore();
    }
    if (b < 1200) {
      const v = b / 1200;
      pen.globalCompositeOperation = "lighter";
      const gradient = pen.createLinearGradient(0, ground, 0, ground - a * 22);
      gradient.addColorStop(0, f(shade, 0.55 * (1 - v)));
      gradient.addColorStop(1, f(acol, 0));
      pen.fillStyle = gradient;
      pen.fillRect(x - a * 0.5, ground - a * 22, a * 1, a * 22);
    }
    pen.restore();
    if (b < 120 && !reducedMotion) {
      game.shake = Math.max(game.shake || 0, 20);
    }
  }
};

SWB.emotes.drawMeteorFx = function (pen, emoteFrame, s, n, a, ground) {
  const r = emoteFrame.ms;
  const d = emoteFrame.fl || 1;
  pen.save();
  pen.lineCap = "round";
  if (r < 640) {
    const h = r / 640;
    const g = 6 * d;
    const b = 14;
    const distance = Math.hypot(g, b);
    const v = g / distance;
    const A = b / distance;
    const S = a * (4 + 4 * h);
    const x2 = s;
    const y = n + a * 1.1;
    pen.globalCompositeOperation = "lighter";
    for (const [L, emoteColor, I] of [
      [2.6, "#ff3d00", 0.35],
      [1.7, "#ff8a00", 0.55],
      [0.9, "#fff2b0", 0.85],
    ]) {
      const gradient = pen.createLinearGradient(x2 - v * S, y - A * S, x2, y);
      gradient.addColorStop(0, hexAlpha(emoteColor, 0));
      gradient.addColorStop(1, hexAlpha(emoteColor, I));
      pen.strokeStyle = gradient;
      pen.lineWidth = a * L;
      pen.beginPath();
      pen.moveTo(x2 - v * S, y - A * S);
      pen.lineTo(x2, y);
      pen.stroke();
    }
    const gradient = pen.createRadialGradient(x2, y, 0, x2, y, a * 2);
    gradient.addColorStop(0, "rgba(255,250,220,0.9)");
    gradient.addColorStop(0.4, "rgba(255,140,40,0.6)");
    gradient.addColorStop(1, "rgba(255,60,0,0)");
    pen.fillStyle = gradient;
    pen.beginPath();
    pen.arc(x2, y, a * 2, 0, Math.PI * 2);
    pen.fill();
    for (let i = 0; i < 10; i++) {
      const R = (r / 90 + i * 0.37) % 1;
      const x = x2 - v * S * R + Math.sin(i * 3.1 + r / 60) * a * 0.5;
      const y2 = y - A * S * R + Math.cos(i * 2.3) * a * 0.4;
      pen.fillStyle = hexAlpha(i % 2 ? "#ffd27a" : "#ff6a1a", 1 - R);
      pen.beginPath();
      pen.arc(x, y2, a * 0.09 * (1 - R), 0, Math.PI * 2);
      pen.fill();
    }
    pen.restore();
    return;
  }
  const f = r - 640;
  const ratio = clamp(1 - (f - 1800) / 900, 0, 1);
  const x = s;
  pen.fillStyle = `rgba(25,10,6,${0.85 * ratio})`;
  pen.beginPath();
  pen.ellipse(x, ground - a * 0.05, a * 2.3, a * 0.5, 0, 0, Math.PI * 2);
  pen.fill();
  pen.globalCompositeOperation = "lighter";
  const c = ratio * (0.6 + 0.4 * Math.sin(r / 140));
  pen.strokeStyle = `rgba(255,120,30,${0.8 * c})`;
  pen.lineWidth = a * 0.12;
  pen.beginPath();
  pen.ellipse(x, ground - a * 0.05, a * 2.2, a * 0.46, 0, 0, Math.PI * 2);
  pen.stroke();
  for (let i = 0; i < 12; i++) {
    const g = i * 0.5236 + 0.2;
    const b = a * 0.5;
    const y = a * (2.4 + (i % 3) * 0.6);
    pen.strokeStyle = `rgba(255,${100 + (i % 3) * 50},20,${0.75 * c})`;
    pen.lineWidth = Math.max(1.5, a * 0.07);
    pen.beginPath();
    pen.moveTo(x + Math.cos(g) * b, ground - a * 0.05 + Math.sin(g) * b * 0.22);
    pen.lineTo(
      x + (Math.cos(g) * (b + y)) / 2 + Math.sin(i) * a * 0.15,
      ground - a * 0.05 + ((Math.sin(g) * (b + y)) / 2) * 0.22,
    );
    pen.lineTo(x + Math.cos(g) * y, ground - a * 0.05 + Math.sin(g) * y * 0.22);
    pen.stroke();
  }
  if (f < 500) {
    const h = f / 500;
    pen.strokeStyle = `rgba(255,220,160,${1 - h})`;
    pen.lineWidth = a * 0.25 * (1 - h) + 1;
    pen.beginPath();
    pen.ellipse(x, ground - a * 0.05, a * (1 + h * 6), a * (0.25 + h * 1.3), 0, 0, Math.PI * 2);
    pen.stroke();
    const gradient = pen.createRadialGradient(x, ground - a, 0, x, ground - a, a * (2 + h * 4));
    gradient.addColorStop(0, `rgba(255,240,200,${0.9 * (1 - h)})`);
    gradient.addColorStop(1, "rgba(255,120,30,0)");
    pen.fillStyle = gradient;
    pen.beginPath();
    pen.arc(x, ground - a, a * (2 + h * 4), 0, Math.PI * 2);
    pen.fill();
  }
  if (f < 2200) {
    const h = 1 - f / 2200;
    for (let i = 0; i < 12; i++) {
      const b = i / 11 - 0.5;
      const lerp2 = x + b * a * 4;
      const v = Math.sin(r / 55 + i * 2.1);
      const A = a * (1.2 + 2.2 * (1 - Math.abs(b) * 1.5)) * h * (0.8 + 0.25 * v);
      SWB.render.emoteTongue(
        pen,
        lerp2,
        ground - a * 0.05,
        Math.sin(r / 120 + i) * 0.2,
        -1,
        A,
        a * 0.35,
        "#ff5a14",
        0.4,
      );
      SWB.render.emoteTongue(
        pen,
        lerp2,
        ground - a * 0.05,
        Math.sin(r / 120 + i) * 0.2,
        -1,
        A * 0.6,
        a * 0.2,
        "#ffd27a",
        0.5,
      );
    }
  }
  pen.globalCompositeOperation = "source-over";
  if (f < 1000) {
    const h = f / 1000;
    for (let i = 0; i < 12; i++) {
      const b = -Math.PI * (0.1 + 0.8 * (i / 11));
      const y = a * (5 + (i % 4) * 1.6);
      const x2 = x + Math.cos(b) * y * h * 1.4;
      const y2 = ground - a * 0.2 + Math.sin(b) * y * h * 1.8 + h * h * a * 9;
      const S = a * (0.14 + (i % 3) * 0.07);
      pen.fillStyle = `rgba(${60 + (i % 3) * 20},${40 + (i % 3) * 10},30,${1 - h * 0.6})`;
      pen.save();
      pen.translate(x2, y2);
      pen.rotate(h * 8 + i);
      pen.fillRect(-S, -S * 0.7, S * 2, S * 1.4);
      pen.restore();
    }
  }
  for (let i = 0; i < 7; i++) {
    const g = (f / 1600 + i / 7) % 1;
    if (f < 250) break;
    const x2 = x + Math.sin(i * 2.4) * a * 1.6;
    const y = ground - a * 0.4 - g * a * 5;
    const radius = a * (0.5 + g * 1.1);
    pen.fillStyle = `rgba(70,60,60,${0.32 * (1 - g) * ratio})`;
    pen.beginPath();
    pen.arc(x2, y, radius, 0, Math.PI * 2);
    pen.fill();
  }
  pen.globalCompositeOperation = "lighter";
  for (let i = 0; i < 16; i++) {
    const g = (r / 1300 + i * 0.137) % 1;
    const x2 = x + Math.sin(i * 2.7) * a * 2 + Math.sin(r / 300 + i) * a * 0.3;
    const y = ground - g * a * 6;
    pen.fillStyle = hexAlpha(i % 2 ? "#ffd27a" : "#ff6a1a", (1 - g) * ratio);
    pen.beginPath();
    pen.arc(x2, y, a * 0.06, 0, Math.PI * 2);
    pen.fill();
  }
  pen.restore();
};

SWB.emotes.drawRocket = function (pen, x, y, angle, a, l) {
  pen.save();
  pen.translate(x, y);
  pen.rotate(angle);
  for (let i = 0; i < 10; i++) {
    const f = (l / 60 + i / 10) % 1;
    const x = -a * 1.1 - f * a * 3.2 + Math.sin(l / 40 + i) * a * 0.08;
    const y = Math.sin(l / 50 + i * 2) * a * 0.12 * f;
    const radius = a * (0.18 + f * 0.45);
    pen.fillStyle = `rgba(${f < 0.3 ? "255,200,120" : "200,200,215"},${0.7 * (1 - f)})`;
    pen.beginPath();
    pen.arc(x, y, radius, 0, Math.PI * 2);
    pen.fill();
  }
  pen.fillStyle = "#ffb24a";
  pen.beginPath();
  pen.moveTo(-a * 0.75, -a * 0.18);
  pen.lineTo(-a * 1.25 - Math.sin(l / 30) * a * 0.15, 0);
  pen.lineTo(-a * 0.75, a * 0.18);
  pen.fill();
  pen.fillStyle = "#d0102a";
  pen.strokeStyle = "#1a0a0a";
  pen.lineWidth = Math.max(1, a * 0.05);
  for (const side of [-1, 1]) {
    pen.beginPath();
    pen.moveTo(-a * 0.4, side * a * 0.22);
    pen.lineTo(-a * 0.85, side * a * 0.55);
    pen.lineTo(-a * 0.75, side * a * 0.18);
    pen.closePath();
    pen.fill();
    pen.stroke();
  }
  const gradient = pen.createLinearGradient(0, -a * 0.3, 0, a * 0.3);
  gradient.addColorStop(0, "#ffffff");
  gradient.addColorStop(1, "#b8c0cc");
  pen.fillStyle = gradient;
  pen.beginPath();
  pen.moveTo(-a * 0.8, -a * 0.25);
  pen.lineTo(a * 0.35, -a * 0.25);
  pen.quadraticCurveTo(a * 0.95, -a * 0.05, a * 1, 0);
  pen.quadraticCurveTo(a * 0.95, a * 0.05, a * 0.35, a * 0.25);
  pen.lineTo(-a * 0.8, a * 0.25);
  pen.closePath();
  pen.fill();
  pen.stroke();
  pen.fillStyle = "#d0102a";
  pen.beginPath();
  pen.moveTo(a * 0.62, -a * 0.17);
  pen.quadraticCurveTo(a * 0.98, -a * 0.04, a * 1, 0);
  pen.quadraticCurveTo(a * 0.98, a * 0.04, a * 0.62, a * 0.17);
  pen.closePath();
  pen.fill();
  pen.stroke();
  pen.fillStyle = "#7fd6ff";
  pen.beginPath();
  pen.arc(a * 0.1, 0, a * 0.12, 0, Math.PI * 2);
  pen.fill();
  pen.stroke();
  pen.restore();
};

SWB.emotes.drawEmoteFx = function (pen, emoteFrame, s, n, a, ground) {
  const r = emoteFrame.ms;
  if (emoteFrame.fx === "pyTp" || emoteFrame.fx === "obsVx") {
    try {
      SWB.emotes.drawPanytaFx(pen, emoteFrame, s, n, a, ground);
    } catch (err) {
      SWB.engine.reportIncident("emotes.drawEmoteFx.1", err);
    }
    return;
  }
  if (emoteFrame.fx === "obsL") {
    pen.save();
    pen.lineCap = "round";
    try {
      SWB.ui.drawLaughFx(pen, emoteFrame, s, n, a, ground, "front");
    } catch (err) {
      SWB.engine.reportIncident("emotes.drawEmoteFx.2", err);
    }
    pen.restore();
    return;
  }
  if (emoteFrame.fx === "obr") {
    pen.save();
    try {
      SWB.emotes.drawRoyalFx(pen, emoteFrame, s, n, a, ground);
    } catch (err) {
      SWB.engine.reportIncident("emotes.drawEmoteFx.3", err);
    }
    pen.restore();
    return;
  }
  if (["rattle", "zmist", "candy", "spell", "moon", "howl", "haha", "reapIn", "reapOut"].includes(emoteFrame.fx)) {
    pen.save();
    pen.lineCap = "round";
    try {
      SWB.emotes.drawHalloFx(pen, emoteFrame, s, n, a, ground);
    } catch (err) {
      SWB.engine.reportIncident("emotes.drawEmoteFx.4", err);
    }
    pen.restore();
    return;
  }
  if (emoteFrame.fx === "xsnow" || emoteFrame.fx === "snowball" || emoteFrame.fx === "giftbox") {
    pen.save();
    pen.lineCap = "round";
    try {
      SWB.emotes.drawXmasFx(pen, emoteFrame, s, n, a, ground);
    } catch (err) {
      SWB.engine.reportIncident("emotes.drawEmoteFx.5", err);
    }
    pen.restore();
    return;
  }
  if (emoteFrame.fx === "meteor") {
    try {
      SWB.emotes.drawMeteorFx(pen, emoteFrame, s, n, a, ground);
    } catch (err) {
      SWB.engine.reportIncident("emotes.drawEmoteFx.6", err);
    }
    return;
  }
  if (emoteFrame.fx === "confet" || emoteFrame.fx === "eggs") {
    pen.save();
    pen.lineCap = "round";
    try {
      SWB.emotes.drawSeason3EmoteFx(pen, emoteFrame, s, n, a, ground);
    } catch (err) {
      SWB.engine.reportIncident("emotes.drawEmoteFx.7", err);
    }
    pen.restore();
    return;
  }
  pen.save();
  pen.lineCap = "round";
  if (emoteFrame.fx === "tears") {
    for (const side of [-1, 1])
      for (let i = 0; i < 3; i++) {
        const u = (r / 600 + i / 3 + (side > 0 ? 0.17 : 0)) % 1;
        const x = s + side * a * (0.32 + u * 0.35);
        const lerp2 = lerp(n, ground, u);
        pen.fillStyle = `rgba(90,170,255,${1 - u * 0.6})`;
        pen.beginPath();
        pen.moveTo(x, lerp2 - a * 0.12);
        pen.quadraticCurveTo(x + a * 0.08, lerp2, x, lerp2 + a * 0.06);
        pen.quadraticCurveTo(x - a * 0.08, lerp2, x, lerp2 - a * 0.12);
        pen.fill();
      }
    pen.fillStyle = "rgba(90,170,255,0.35)";
    pen.beginPath();
    pen.ellipse(s, ground, a * 0.8, a * 0.08, 0, 0, Math.PI * 2);
    pen.fill();
  } else if (emoteFrame.fx === "clac") {
    for (const d of [2150, 2450]) {
      const f = (r - d) / 220;
      if (f < 0 || f > 1) continue;
      const u = s;
      const p = n + a * 1.35;
      pen.globalAlpha = 1 - f;
      pen.strokeStyle = "#ffd43b";
      pen.lineWidth = Math.max(2, a * 0.08);
      for (let i = 0; i < 8; i++) {
        const h = (i * Math.PI) / 4 + 0.3;
        pen.beginPath();
        pen.moveTo(u + Math.cos(h) * a * (0.2 + f * 0.3), p + Math.sin(h) * a * (0.2 + f * 0.3));
        pen.lineTo(u + Math.cos(h) * a * (0.45 + f * 0.5), p + Math.sin(h) * a * (0.45 + f * 0.5));
        pen.stroke();
      }
      if (f < 0.15 && !reducedMotion) {
        game.shake = Math.max(game.shake || 0, 4);
      }
    }
    pen.globalAlpha = 1;
  } else if (emoteFrame.fx === "charge" || emoteFrame.fx === "aura") {
    let acol = emoteFrame.acol || "#9fe8ff";
    if (acol === "rainbow") {
      acol = rainbow(game.vt, 0);
    }
    if (!/^#[0-9a-f]{6}$/i.test(acol)) {
      acol = /^hsl/.test(acol) ? acol : "#9fe8ff";
    }
    const f = (text, g) => {
      if (text[0] !== "#") return text.replace(/^hsl\(/, "hsla(").replace(/\)$/, `,${g})`);
      const parseInt2 = parseInt(text.slice(1), 16);
      return `rgba(${(parseInt2 >> 16) & 255},${(parseInt2 >> 8) & 255},${parseInt2 & 255},${g})`;
    };
    const u = acol[0] === "#" && hexToRgb(acol) < 0.32;
    const p = acol[0] === "#" ? SWB.engine.shade(acol, u ? 2.2 : 1.35) : acol;
    const c = u ? "#ffffff" : p;
    pen.globalCompositeOperation = u ? "source-over" : "lighter";
    if (emoteFrame.fx === "charge") {
      const ratio = clamp(r / 1400, 0, 1);
      const lerp2 = lerp(n, ground, 0.5);
      const b = game.vt;
      const gradient = pen.createRadialGradient(s, lerp2, a * 0.3, s, lerp2, a * (1.6 + ratio * 0.8));
      gradient.addColorStop(0, f(acol, (u ? 0.45 : 0.25) * ratio));
      gradient.addColorStop(1, f(acol, 0));
      pen.fillStyle = gradient;
      pen.fillRect(s - a * 3, lerp2 - a * 3, a * 6, a * 6);
      for (let i = 0; i < 14; i++) {
        const A = (b / 700 + i / 14) % 1;
        const x = s + Math.sin(i * 2.3) * a * (0.6 + (0.6 * (i % 3)) / 2);
        const lerp2 = lerp(ground, n - a, A);
        pen.fillStyle = f(i % 3 ? acol : p, (1 - A) * 0.85 * ratio);
        pen.beginPath();
        pen.arc(x, lerp2, Math.max(1, a * 0.06), 0, Math.PI * 2);
        pen.fill();
      }
    } else {
      const h = r - 1400;
      if (h >= 0) {
        const lerp2 = lerp(n, ground, 0.45);
        const b = Math.max(0, 1 - h / 1500);
        const gradient = pen.createRadialGradient(s, lerp2, a * 0.2, s, lerp2, a * 3.2);
        gradient.addColorStop(0, f(u ? acol : p, (u ? 0.7 : 0.55) * b + 0.15));
        gradient.addColorStop(0.5, f(acol, 0.35 * b + 0.08));
        gradient.addColorStop(1, f(acol, 0));
        pen.fillStyle = gradient;
        pen.fillRect(s - a * 4, lerp2 - a * 4, a * 8, a * 8);
        pen.fillStyle = f(u ? acol : p, (u ? 0.5 : 0.35) * b);
        pen.fillRect(s - a * 0.9, n - a * 8, a * 1.8, ground - n + a * 8);
        for (let i = 0; i < 3; i++) {
          const A = h - i * 180;
          if (A < 0) continue;
          const S = A / 900;
          if (!(S > 1)) {
            pen.strokeStyle = f(acol, (1 - S) * 0.95);
            pen.lineWidth = Math.max(2, a * 0.26 * (1 - S));
            pen.beginPath();
            pen.ellipse(s, lerp2, a * (0.8 + S * 9), a * (0.8 + S * 7), 0, 0, Math.PI * 2);
            pen.stroke();
            pen.strokeStyle = f(c, (1 - S) * (u ? 0.35 : 0.7));
            pen.lineWidth = Math.max(1, a * 0.06 * (1 - S));
            pen.beginPath();
            pen.ellipse(s, lerp2, a * (0.8 + S * 9), a * (0.8 + S * 7), 0, 0, Math.PI * 2);
            pen.stroke();
            pen.strokeStyle = f(u ? acol : c, (1 - S) * 0.75);
            pen.lineWidth = Math.max(1.5, a * 0.12 * (1 - S));
            pen.beginPath();
            pen.ellipse(s, ground, a * (0.6 + S * 10), a * (0.15 + S * 1.4), 0, 0, Math.PI * 2);
            pen.stroke();
          }
        }
        for (let i = 0; i < 18; i++) {
          const A = (i / 18) * Math.PI * 2;
          const S = Math.min(1, h / 700);
          const P = a * (0.8 + S * (4 + (i % 4)));
          pen.fillStyle = f(i % 2 ? acol : p, 1 - Math.min(1, h / 1100));
          pen.beginPath();
          pen.arc(s + Math.cos(A) * P, lerp2 + Math.sin(A) * P * 0.75, Math.max(1, a * 0.08), 0, Math.PI * 2);
          pen.fill();
        }
        if (h < 90 && !reducedMotion) {
          game.shake = Math.max(game.shake || 0, 14);
        }
      }
    }
    pen.globalCompositeOperation = "source-over";
  } else if (emoteFrame.fx === "hland" || emoteFrame.fx === "haura")
    SWB.emotes.drawHeroFx(pen, emoteFrame, s, n, a, ground);
  else if (emoteFrame.fx === "depart") SWB.emotes.drawDepartFx(pen, emoteFrame, s, n, a, ground);
  else if (emoteFrame.fx === "levit") {
    const d = n + a * 1.6;
    const ratio = clamp((emoteFrame.ms - 300) / 1200, 0, 1);
    pen.save();
    pen.globalCompositeOperation = "lighter";
    const gradient = pen.createRadialGradient(s, d, a * 0.2, s, d, a * 2.6);
    gradient.addColorStop(0, `rgba(95,227,200,${0.35 * ratio})`);
    gradient.addColorStop(1, "rgba(47,155,255,0)");
    pen.fillStyle = gradient;
    pen.fillRect(s - a * 3, d - a * 3, a * 6, a * 6);
    pen.strokeStyle = `rgba(157,255,184,${0.7 * ratio})`;
    pen.lineWidth = Math.max(1.5, a * 0.07);
    pen.beginPath();
    pen.ellipse(s, ground, a * (1 + 0.15 * Math.sin(game.vt / 300)), a * 0.2, 0, 0, Math.PI * 2);
    pen.stroke();
    for (let i = 0; i < 10; i++) {
      const c = (game.vt / 1600 + i / 10) % 1;
      pen.fillStyle = i % 2 ? `rgba(157,255,184,${(1 - c) * ratio})` : `rgba(95,200,255,${(1 - c) * ratio})`;
      pen.beginPath();
      pen.arc(s + Math.sin(i * 2.4) * a * 1.1, ground - c * a * 3.2, Math.max(1, a * 0.06), 0, Math.PI * 2);
      pen.fill();
    }
    pen.globalCompositeOperation = "source-over";
    for (let i = 0; i < 5; i++) {
      const c = game.vt / 900 + (i * Math.PI * 2) / 5;
      const x = s + Math.cos(c) * a * 1.7;
      const y = d - a * 0.2 + Math.sin(c) * a * 0.45 - ratio * a * 0.3;
      const b = a * (0.16 + (i % 3) * 0.05) * (0.85 + 0.15 * Math.sin(c));
      pen.save();
      pen.globalAlpha = ratio;
      pen.translate(x, y);
      pen.rotate(c * 1.5);
      pen.fillStyle = i % 2 ? "#6f6a74" : "#8a8478";
      pen.strokeStyle = COLORS.ink;
      pen.lineWidth = Math.max(1, a * 0.035);
      pen.beginPath();
      for (let j = 0; j < 6; j++) {
        const v = (j / 6) * Math.PI * 2;
        const A = b * (0.75 + 0.25 * Math.sin(j * 2.3 + i));
        if (j) {
          pen.lineTo(Math.cos(v) * A, Math.sin(v) * A);
        } else {
          pen.moveTo(Math.cos(v) * A, Math.sin(v) * A);
        }
      }
      pen.closePath();
      pen.fill();
      pen.stroke();
      pen.strokeStyle = "rgba(157,255,184,0.8)";
      pen.lineWidth = Math.max(1, a * 0.025);
      pen.beginPath();
      pen.moveTo(-b * 0.3, 0);
      pen.lineTo(b * 0.3, 0);
      pen.moveTo(0, -b * 0.3);
      pen.lineTo(0, b * 0.3);
      pen.stroke();
      pen.restore();
    }
    pen.restore();
  } else if (emoteFrame.fx === "speedv") {
    pen.strokeStyle = "rgba(255,255,255,0.5)";
    pen.lineWidth = Math.max(1, a * 0.05);
    for (let d = -2; d <= 2; d++) {
      const x = s + d * a * 0.35;
      pen.beginPath();
      pen.moveTo(x, n - a * (1.5 + Math.abs(d) * 0.4));
      pen.lineTo(x, n - a * (4 + Math.abs(d)));
      pen.stroke();
    }
  } else if (emoteFrame.fx === "speedh") {
    pen.strokeStyle = "rgba(255,255,255,0.45)";
    pen.lineWidth = Math.max(1, a * 0.05);
    for (let d = -2; d <= 2; d++) {
      const y = lerp(n, ground, 0.4) + d * a * 0.4;
      pen.beginPath();
      pen.moveTo(s + a * 1.2, y);
      pen.lineTo(s + a * (3.4 - Math.abs(d) * 0.4), y);
      pen.stroke();
    }
  } else if (emoteFrame.fx === "dust") {
    const d = emoteFrame.ms < 1100 ? 850 : 950;
    const ratio = clamp((r - Math.min(d, 850)) / 900, 0, 1);
    for (let i = 0; i < 9; i++) {
      const p = i % 2 ? 1 : -1;
      const c = a * (0.4 + ratio * 2.4) * (0.6 + (i % 3) * 0.2);
      pen.fillStyle = `rgba(210,200,185,${(1 - ratio) * 0.55})`;
      pen.beginPath();
      pen.ellipse(
        s + p * c,
        ground - a * (0.1 + (i % 3) * 0.12) - ratio * a * 0.4,
        a * (0.35 + ratio * 0.4),
        a * (0.22 + ratio * 0.25),
        0,
        0,
        Math.PI * 2,
      );
      pen.fill();
    }
    if (ratio < 0.08 && !reducedMotion) {
      game.shake = Math.max(game.shake || 0, 9);
    }
  } else if (emoteFrame.fx === "tele") {
    const d = r - 650;
    const lerp2 = lerp(n, ground, 0.45);
    if (d < 0) {
      const u = r % 160 < 80 ? 0.5 : 0.15;
      pen.fillStyle = `rgba(200,240,255,${(u * r) / 650})`;
      pen.beginPath();
      pen.ellipse(s, ground, a * 0.9, a * 0.18, 0, 0, Math.PI * 2);
      pen.fill();
    } else {
      const u = Math.min(1, d / 700);
      pen.globalCompositeOperation = "lighter";
      const gradient = pen.createRadialGradient(s, lerp2, 0, s, lerp2, a * (1 + u * 4));
      gradient.addColorStop(0, `rgba(255,255,255,${(1 - u) * 0.9})`);
      gradient.addColorStop(1, "rgba(160,220,255,0)");
      pen.fillStyle = gradient;
      pen.fillRect(s - a * 6, lerp2 - a * 6, a * 12, a * 12);
      pen.strokeStyle = `rgba(200,240,255,${1 - u})`;
      pen.lineWidth = Math.max(1.5, a * 0.07);
      for (let i = 0; i < 6; i++) {
        const x = s + (i - 2.5) * a * 0.5;
        pen.beginPath();
        pen.moveTo(x, n - a * (2 + u * 3));
        pen.lineTo(x, ground + a * 0.2);
        pen.stroke();
      }
      pen.globalCompositeOperation = "source-over";
      if (d < 60 && !reducedMotion) {
        game.shake = Math.max(game.shake || 0, 6);
      }
    }
  } else if (emoteFrame.fx === "puff") {
    const d = (r % 300) / 300;
    if (d > 0.4) {
      const f = (d - 0.4) / 0.6;
      for (let i = 0; i < 4; i++) {
        pen.fillStyle = `rgba(160,200,90,${0.55 * (1 - f)})`;
        pen.beginPath();
        pen.arc(
          s - a * (0.7 + f * 0.8) - i * a * 0.15,
          n + a * (0.9 - i * 0.12) - f * a * 0.3,
          a * (0.15 + f * 0.25) * (1 - i * 0.15),
          0,
          Math.PI * 2,
        );
        pen.fill();
      }
    }
  } else if (emoteFrame.fx === "bubbles") {
    for (let i = 0; i < 7; i++) {
      const u = (r / 1100 + i / 7) % 1;
      const x = s + Math.sin(u * 9 + i) * a * 0.35 + (i % 2 ? a * 0.25 : -a * 0.25);
      const y = n - a * 0.3 - u * a * 2.4;
      pen.strokeStyle = `rgba(140,220,255,${1 - u})`;
      pen.lineWidth = Math.max(1, a * 0.04);
      pen.beginPath();
      pen.arc(x, y, a * (0.06 + (i % 3) * 0.04), 0, Math.PI * 2);
      pen.stroke();
    }
    const x = s + Math.sin(r / 500) * a * 1.4;
    pen.fillStyle = "#ff9d3d";
    pen.beginPath();
    pen.ellipse(x, n - a * 1.5, a * 0.16, a * 0.09, 0, 0, Math.PI * 2);
    pen.fill();
    pen.beginPath();
    pen.moveTo(x - a * 0.14, n - a * 1.5);
    pen.lineTo(x - a * 0.26, n - a * 1.6);
    pen.lineTo(x - a * 0.26, n - a * 1.4);
    pen.closePath();
    pen.fill();
  } else if (emoteFrame.fx === "notes") {
    pen.font = `700 ${Math.round(a * 0.42)}px sans-serif`;
    pen.textAlign = "center";
    for (let i = 0; i < 3; i++) {
      const f = (r / 900 + i / 3) % 1;
      pen.fillStyle = `rgba(255,255,255,${1 - f})`;
      pen.fillText(i % 2 ? "♫" : "♪", s - a * 0.4 + Math.sin(f * 6 + i) * a * 0.3, n + a * 0.4 - f * a * 1.6);
    }
  } else if (emoteFrame.fx === "zzz" && emoteFrame.rot < -1) {
    pen.font = `700 ${Math.round(a * 0.4)}px "Barlow Condensed", sans-serif`;
    pen.fillStyle = "#ffffff";
    for (let i = 0; i < 3; i++) {
      const f = (r / 1200 + i / 3) % 1;
      pen.globalAlpha = 1 - f;
      pen.fillText("z", s + f * a * 0.5, ground - a * 1.5 - f * a * 1.2 - i * a * 0.1);
    }
  }
  pen.restore();
};

SWB.emotes.drawEmoteFxExtra = function (pen, emoteFrame, s, n, a, ground) {
  const r = emoteFrame.ms;
  const d = 1;
  pen.save();
  pen.lineCap = "round";
  if (emoteFrame.fx === "blabla") {
    pen.font = `700 ${Math.round(a * 0.3)}px "Barlow Condensed", sans-serif`;
    pen.textAlign = "center";
    for (let i = 0; i < 3; i++) {
      const u = (r / 700 + i / 3) % 1;
      pen.globalAlpha = 1 - u;
      pen.fillStyle = i % 2 ? "#ffd23f" : "#ffffff";
      pen.fillText(["bla", "bla", "bla…"][i], s + d * a * (1.1 + u * 0.9), n - a * 0.15 - u * a * 0.7 + i * a * 0.05);
    }
  } else if (emoteFrame.fx === "tomato") {
    const f = (x, y, h) => {
      pen.fillStyle = "#e8301c";
      pen.strokeStyle = COLORS.ink;
      pen.lineWidth = Math.max(1, a * 0.04 * h);
      pen.beginPath();
      pen.arc(x, y, a * 0.2 * h, 0, Math.PI * 2);
      pen.fill();
      pen.stroke();
      pen.fillStyle = "#3fae3a";
      for (let i = 0; i < 5; i++) {
        const angle = -Math.PI / 2 + (i - 2) * 0.5;
        pen.beginPath();
        pen.ellipse(
          x + Math.cos(angle) * a * 0.08 * h,
          y - a * 0.17 * h + Math.sin(angle) * a * 0.03 * h,
          a * 0.06 * h,
          a * 0.025 * h,
          angle,
          0,
          Math.PI * 2,
        );
        pen.fill();
      }
      pen.fillStyle = "rgba(255,255,255,0.55)";
      pen.beginPath();
      pen.arc(x - a * 0.07 * h, y - a * 0.06 * h, a * 0.05 * h, 0, Math.PI * 2);
      pen.fill();
    };
    const u = (p) =>
      emoteFrame.front
        ? [s + d * a * 0.6 * (1 - p), n - a * 0.8 + p * a * 5.2 - Math.sin(p * Math.PI) * a * 1.2, 1 + p * 3.6]
        : [s + d * a * 0.6 * (1 - p), n - a * 0.9 - p * a * 3.4 - Math.sin(p * Math.PI) * a * 0.9, 1 - 0.6 * p];
    if (r < 480) f(s + d * a * 0.75, n - a * 0.85 + (r > 380 ? (-(r - 380) / 100) * a * 0.2 : 0), 1);
    else if (r < 920) {
      const [p, c, h] = u((r - 480) / 440);
      f(p, c, h);
    } else {
      const p = (r - 920) / 780;
      const [x, y, g] = u(1);
      const b = g * 1.25 * (1 + p * 0.15);
      const random = SWB.combat.mulberry32(7);
      pen.globalAlpha = Math.max(0, 1 - p * p);
      pen.fillStyle = "#d8261a";
      pen.beginPath();
      pen.arc(x, y, a * 0.22 * b, 0, Math.PI * 2);
      pen.fill();
      for (let i = 0; i < 9; i++) {
        const A = (i / 9) * Math.PI * 2 + random();
        const S = a * b * (0.22 + random() * 0.2);
        pen.beginPath();
        pen.arc(x + Math.cos(A) * S, y + Math.sin(A) * S, a * b * (0.05 + random() * 0.07), 0, Math.PI * 2);
        pen.fill();
      }
      for (let i = 0; i < 3; i++) {
        const A = (random() - 0.5) * a * b * 0.35;
        const S = a * b * (0.15 + random() * 0.25) * Math.min(1, p * 3);
        pen.fillRect(x + A - a * b * 0.03, y, a * b * 0.06, a * b * 0.15 + S);
        pen.beginPath();
        pen.arc(x + A, y + a * b * 0.15 + S, a * b * 0.04, 0, Math.PI * 2);
        pen.fill();
      }
      pen.fillStyle = "#ffd23f";
      for (let i = 0; i < 6; i++) {
        pen.beginPath();
        pen.ellipse(
          x + (random() - 0.5) * a * b * 0.3,
          y + (random() - 0.5) * a * b * 0.3,
          a * b * 0.025,
          a * b * 0.015,
          random() * 3,
          0,
          Math.PI * 2,
        );
        pen.fill();
      }
    }
  }
  pen.restore();
};

SWB.emotes.drawEmoteText = function (pen, t, x, y, a, l = 999, say) {
  const emoteText = say || EMOTE_TEXTS[t];
  if (!emoteText) return;
  pen.save();
  {
    const p = Math.min(1, Math.max(0, l) / 220);
    const c = p < 1 ? 0.3 + 0.7 * (1 + 2.2 * Math.pow(p - 1, 3) + 1.2 * Math.pow(p - 1, 2)) : 1;
    pen.translate(x, y);
    pen.scale(c, c);
    pen.translate(-x, -y);
  }
  pen.font = `700 ${Math.round(Math.max(12, a * 0.38))}px "Barlow Condensed", "Arial Narrow", sans-serif`;
  pen.textAlign = "center";
  pen.textBaseline = "middle";
  const width = pen.measureText(emoteText).width + a * 0.5;
  const height = a * 0.6;
  pen.fillStyle = "#ffffff";
  pen.strokeStyle = COLORS.ink;
  pen.lineWidth = Math.max(1.5, a * 0.05);
  pen.beginPath();
  if (pen.roundRect) {
    pen.roundRect(x - width / 2, y - height / 2, width, height, height / 2);
  } else {
    pen.rect(x - width / 2, y - height / 2, width, height);
  }
  pen.fill();
  pen.stroke();
  pen.beginPath();
  pen.moveTo(x - a * 0.12, y + height / 2 - 1);
  pen.lineTo(x, y + height / 2 + a * 0.2);
  pen.lineTo(x + a * 0.12, y + height / 2 - 1);
  pen.closePath();
  pen.fill();
  pen.stroke();
  pen.fillStyle = COLORS.ink;
  pen.fillText(emoteText, x, y);
  pen.restore();
};
