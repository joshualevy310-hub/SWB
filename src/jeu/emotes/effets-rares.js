/* Effets des emotes obsidienne et hémorragiques */

SWB.emotes.harvestImages = function () {
  if (harvestSprites.f) return harvestSprites;
  const e = (width, height, n) => {
    const canvas = document.createElement("canvas");
    canvas.width = width;
    canvas.height = height;
    n(canvas.getContext("2d"), width, height);
    return canvas;
  };
  harvestSprites.f = e(64, 128, (pen, width, height) => {
    pen.globalCompositeOperation = "lighter";
    for (let i = 0; i < 9; i++) {
      const l = i / 8;
      const r = height * (0.76 - l * 0.6);
      const d = width * (0.36 - l * 0.27);
      const f = width / 2 + Math.sin(l * 3.2) * width * 0.06;
      const gradient = pen.createRadialGradient(f, r, 0, f, r, d);
      gradient.addColorStop(
        0,
        l < 0.25 ? "rgba(255,150,90,0.6)" : l < 0.6 ? "rgba(255,30,10,0.55)" : "rgba(200,0,0,0.45)",
      );
      gradient.addColorStop(0.55, l < 0.4 ? "rgba(240,20,10,0.32)" : "rgba(150,0,0,0.22)");
      gradient.addColorStop(1, "rgba(120,0,0,0)");
      pen.fillStyle = gradient;
      pen.fillRect(0, 0, width, height);
    }
  });
  harvestSprites.p = e(64, 64, (pen, width, height) => {
    const gradient = pen.createRadialGradient(width / 2, height / 2, 0, width / 2, height / 2, width / 2);
    gradient.addColorStop(0, "rgba(150,0,10,0.6)");
    gradient.addColorStop(0.5, "rgba(90,0,6,0.3)");
    gradient.addColorStop(1, "rgba(50,0,4,0)");
    pen.fillStyle = gradient;
    pen.fillRect(0, 0, width, height);
  });
  harvestSprites.g = e(64, 64, (pen, width, height) => {
    const gradient = pen.createRadialGradient(width / 2, height / 2, 0, width / 2, height / 2, width / 2);
    gradient.addColorStop(0, "rgba(255,40,20,0.45)");
    gradient.addColorStop(0.4, "rgba(190,0,10,0.2)");
    gradient.addColorStop(1, "rgba(120,0,0,0)");
    pen.fillStyle = gradient;
    pen.fillRect(0, 0, width, height);
  });
  return harvestSprites;
};

SWB.emotes.rageImages = function () {
  if (rageSprites) return rageSprites;
  const e = (t, s, n, a) => {
    const canvas = document.createElement("canvas");
    canvas.width = canvas.height = 64;
    const pen = canvas.getContext("2d");
    const gradient = pen.createRadialGradient(32, 32, 0, 32, 32, 32);
    gradient.addColorStop(0, `rgba(${t},${s},${n},${a})`);
    gradient.addColorStop(0.55, `rgba(${t},${s},${n},${a * 0.45})`);
    gradient.addColorStop(1, `rgba(${t},${s},${n},0)`);
    pen.fillStyle = gradient;
    pen.fillRect(0, 0, 64, 64);
    return canvas;
  };
  return (rageSprites = [e(0, 0, 0, 0.75), e(122, 0, 16, 0.8), e(255, 106, 114, 0.7)]);
};

SWB.emotes.drawRageAstral = function (pen, t, y2, n, a, l, r) {
  const rageImages = SWB.emotes.rageImages();
  const height = n - y2;
  const u = (g) => SWB.ui.shardRandom(g);
  const p = Math.PI;
  const c = a * 0.55;
  pen.save();
  if (r) {
    const gradient = pen.createRadialGradient(t, y2 + height * 0.45, 0, t, y2 + height * 0.45, c * 1.3);
    gradient.addColorStop(0, `rgba(90,0,12,${0.22 + 0.08 * Math.sin(l / 400)})`);
    gradient.addColorStop(1, "rgba(90,0,12,0)");
    pen.fillStyle = gradient;
    pen.fillRect(t - c * 1.4, y2, c * 2.8, height);
  }
  const h = r ? 30 : 10;
  for (let i = 0; i < h; i++) {
    const b = i + (r ? 0 : 500);
    const y = 1500 + u(b + 9000) * 1200;
    const v = ((l + u(b + 9100) * y) % y) / y;
    const A = u(b + 9200) < 0.5 ? -1 : 1;
    const S = t + A * c * (0.15 + u(b + 9300) * 0.55);
    const P = y2 + height * (0.2 + u(b + 9400) * 0.75);
    const x = S + A * v * c * 0.25 + Math.sin(l / 500 + i) * c * 0.06;
    const k = P - v * height * 0.38;
    const L = c * (0.16 + 0.3 * v) * (0.75 + u(b + 9500) * 0.5);
    const R = v * 2;
    const I = Math.floor(Math.min(1.999, R));
    const E = R - I;
    const D = Math.sin(v * p) * (r ? 0.8 : 0.5);
    pen.globalAlpha = auraOpacity * (D * (1 - E));
    pen.drawImage(rageImages[I], x - L, k - L, L * 2, L * 2);
    pen.globalAlpha = auraOpacity * (D * E);
    pen.drawImage(rageImages[I + 1], x - L, k - L, L * 2, L * 2);
  }
  pen.restore();
};

SWB.emotes.drawRageShield = function (pen, x, y, radius, strength, ratio, r) {
  const d = 0.55 + 0.45 * Math.sin(game.vt / 300);
  pen.save();
  pen.globalAlpha = 0.45 + 0.5 * ratio;
  const gradient = pen.createRadialGradient(x, y, radius * 0.3, x, y, radius);
  gradient.addColorStop(0, "rgba(0,0,0,0.15)");
  gradient.addColorStop(0.75, "rgba(10,0,2,0.7)");
  gradient.addColorStop(1, `rgba(120,0,16,${0.55 + 0.3 * d})`);
  pen.fillStyle = gradient;
  pen.beginPath();
  pen.arc(x, y, radius, Math.PI * 1.08, Math.PI * 1.92);
  pen.lineTo(x, y);
  pen.closePath();
  pen.fill();
  pen.shadowColor = "#ff1a2a";
  pen.shadowBlur = r * 0.4 * d;
  pen.strokeStyle = strength > 0.5 ? "#c4001f" : strength > 0.25 ? "#ff5a3a" : "#ff9a8a";
  pen.lineWidth = Math.max(2, r * 0.1);
  pen.setLineDash(strength < 0.3 ? [r * 0.25, r * 0.18] : []);
  pen.beginPath();
  pen.arc(x, y, radius, Math.PI * 1.08, Math.PI * 1.92);
  pen.stroke();
  pen.setLineDash([]);
  pen.shadowBlur = 0;
  pen.strokeStyle = "#050102";
  pen.lineWidth = Math.max(1, r * 0.04);
  pen.beginPath();
  pen.arc(x, y, radius * 0.93, Math.PI * 1.12, Math.PI * 1.88);
  pen.stroke();
  pen.globalAlpha = 1;
  SWB.chests.abyssGem(pen, x, y - radius * 0.62, r * 0.22, d);
  pen.restore();
};

SWB.emotes.nefariousCanvas = function () {
  const width = ringCanvas.width;
  const height = ringCanvas.height;
  if (!nefariousLayer || nefariousLayer.cv.width !== width || nefariousLayer.cv.height !== height) {
    const canvas = document.createElement("canvas");
    canvas.width = width;
    canvas.height = height;
    nefariousLayer = { cv: canvas, c: canvas.getContext("2d") };
  }
  return nefariousLayer;
};

SWB.emotes.drawNefarious = function (playerGeometry, rig, body, look) {
  const fight = game.vs;
  if (!fight || fight.over || game.mode !== "play") return;
  const stance = game.player.stance || "center";
  if (stance !== fight.nefLast) {
    if (stance !== "center" && (!fight.nefLast || fight.nefLast === "center")) {
      fight.nef = { t0: game.vt, fx: fight.nefOx || 0, fy: fight.nefOy || 0 };
    }
    fight.nefLast = stance;
  }
  if (stance === "center") {
    fight.nefOx = rig.ox;
    fight.nefOy = rig.oy;
  }
  if (!fight.nef) return;
  const r = game.vt - fight.nef.t0;
  if (r > 650) {
    fight.nef = null;
    return;
  }
  const nefariousCanvas = SWB.emotes.nefariousCanvas();
  const pen = nefariousCanvas.c;
  const matrix = ctx.getTransform();
  const p = 1 - r / 650;
  const merged = Object.assign({}, look, { aura: null, trail: null });
  const h = ["rgba(0,0,0,0.85)", "#5a0010", "#a3001a", "#ff6a72"];
  for (let i = 0; i < 4; i++) {
    const b = (i + 1) / 5;
    const merged2 = Object.assign({}, rig, {
      ox: lerp(fight.nef.fx, rig.ox, b),
      oy: lerp(fight.nef.fy, rig.oy, b),
      hit: 0,
      hitDir: 0,
      stun: false,
      punchK: 0,
      emo: null,
      phys: Object.assign({}, rig.phys),
    });
    pen.setTransform(1, 0, 0, 1, 0, 0);
    pen.globalCompositeOperation = "source-over";
    pen.globalAlpha = 1;
    pen.clearRect(0, 0, nefariousCanvas.cv.width, nefariousCanvas.cv.height);
    pen.setTransform(matrix.a, matrix.b, matrix.c, matrix.d, matrix.e, matrix.f);
    SWB.catalog.drawFighter(pen, merged2, body, merged, 0);
    pen.setTransform(1, 0, 0, 1, 0, 0);
    pen.globalCompositeOperation = "source-in";
    pen.fillStyle = h[i];
    pen.fillRect(0, 0, nefariousCanvas.cv.width, nefariousCanvas.cv.height);
    ctx.save();
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.globalAlpha = (SWB.render.auraIntensity() / 100) * (0.18 + 0.1 * i) * p;
    ctx.drawImage(nefariousCanvas.cv, 0, 0);
    ctx.restore();
  }
};

SWB.emotes.drawHemoVapor = function (pen, t, s, n, a, l, r) {
  const harvestImages = SWB.emotes.harvestImages();
  const f = n - s;
  const u = (c) => SWB.ui.shardRandom(c);
  const p = Math.PI;
  pen.save();
  pen.globalCompositeOperation = "lighter";
  if (r) {
    pen.globalAlpha = auraOpacity * (0.75 + 0.2 * Math.sin(l / 380));
    pen.drawImage(harvestImages.g, t - a * 1.5, s - f * 0.05, a * 3, f * 1.1);
    pen.globalCompositeOperation = "source-over";
    for (let i = 0; i < 14; i++) {
      const h = 2600 + u(i + 7000) * 2200;
      const g = ((l + u(i + 7100) * h) % h) / h;
      const b = i % 2 ? 1 : -1;
      const y = t + b * a * (0.35 + u(i + 7200) * 1.1);
      const v = s + f * (0.15 + u(i + 7300) * 0.9);
      const A = y + b * g * a * 0.5 + Math.sin(l / 900 + i) * a * 0.12;
      const S = v - g * f * 0.55;
      const P = a * (0.35 + 0.6 * g) * (0.7 + u(i + 7400) * 0.6);
      pen.globalAlpha = auraOpacity * (0.85 * Math.sin(g * p));
      pen.drawImage(harvestImages.p, A - P, S - P, P * 2, P * 2);
    }
    pen.globalCompositeOperation = "lighter";
    for (let i = 0; i < 22; i++) {
      const h = 900 + u(i + 7500) * 900;
      const g = ((l + u(i + 7600) * h) % h) / h;
      const b = u(i + 7700) < 0.5 ? -1 : 1;
      const y = s + f * (0.18 + u(i + 7800) * 0.75);
      const x = t + b * a * (0.15 + u(i + 7900) * 0.4) + b * g * a * 0.35 + Math.sin(g * 5 + i) * a * 0.08;
      const y2 = y - g * f * 0.32;
      const width = a * (0.22 + 0.25 * u(i + 8000)) * (0.5 + Math.sin(g * p) * 0.8);
      const angle = b * (0.25 + g * 0.5) + Math.sin(l / 300 + i) * 0.15;
      pen.globalAlpha = auraOpacity * (Math.sin(g * p) * 0.95);
      pen.save();
      pen.translate(x, y2);
      pen.rotate(angle);
      pen.drawImage(harvestImages.f, -width / 2, -width * 2, width, width * 2);
      pen.restore();
    }
    for (let i = 0; i < 5; i++) {
      const h = 1100 + i * 130;
      const g = ((l + i * 313) % h) / h;
      const x = t + (i - 2) * a * 0.28 + Math.sin(l / 260 + i * 1.7) * a * 0.05;
      const y = s + f * (0.22 + Math.abs(i - 2) * 0.06);
      const width = a * (0.55 - Math.abs(i - 2) * 0.1) * (0.75 + 0.3 * Math.sin(g * p * 2));
      pen.globalAlpha = auraOpacity * (0.6 + 0.3 * Math.sin(g * p));
      pen.save();
      pen.translate(x, y);
      pen.rotate((i - 2) * 0.18 + Math.sin(l / 340 + i) * 0.08);
      pen.drawImage(harvestImages.f, -width / 2, -width * 2.1, width, width * 2.1);
      pen.restore();
    }
  } else {
    for (let i = 0; i < 7; i++) {
      const h = 1200 + u(i + 8100) * 800;
      const g = ((l + u(i + 8200) * h) % h) / h;
      const b = i % 2 ? 1 : -1;
      const x = t + b * a * (0.1 + u(i + 8300) * 0.35) + Math.sin(g * 4 + i) * a * 0.1;
      const y = s + f * (0.35 + u(i + 8400) * 0.6) - g * f * 0.3;
      const width = a * 0.18 * (0.5 + Math.sin(g * p));
      pen.globalAlpha = auraOpacity * (0.45 * Math.sin(g * p));
      pen.save();
      pen.translate(x, y);
      pen.rotate(b * 0.3);
      pen.drawImage(harvestImages.f, -width / 2, -width * 2, width, width * 2);
      pen.restore();
    }
    pen.globalAlpha = auraOpacity * 1;
    for (let i = 0; i < 18; i++) {
      const h = 2200 + u(i + 8500) * 1800;
      const g = ((l + u(i + 8600) * h) % h) / h;
      const x = t + (u(i + 8700) - 0.5) * a * 2.6 + Math.sin(l / 500 + i) * a * 0.1;
      const y = n - g * f * 1.25;
      const v = Math.max(1, a * 0.035 * (1 - g * 0.5));
      pen.fillStyle = `rgba(255,${120 + (i % 3) * 40},${80 + (i % 2) * 30},${0.9 * Math.sin(g * p)})`;
      pen.fillRect(x, y, v, v);
    }
  }
  pen.restore();
};

SWB.emotes.drawPanytaAura = function (pen, t, s, n, a, l, r) {
  const d = (s + n) / 2;
  const f = (n - s) / 2;
  const u = 30;
  const p = (v, A) => {
    pen.beginPath();
    for (let i = 0; i <= u; i++) {
      const P = (i / u) * Math.PI * 2;
      const x = Math.sin(P) < 0;
      const k = x
        ? 1 + 0.42 * Math.abs(Math.sin(l / 95 + i * 2.1 + A)) * (0.5 - Math.sin(P) * 0.5)
        : 1 + 0.05 * Math.sin(l / 70 + i);
      const x2 = t + Math.cos(P) * a * v * (x ? 0.9 : 1);
      const y = d + Math.sin(P) * f * v * k - (x ? f * 0.18 * (k - 1) * 2 : 0);
      if (i) {
        pen.lineTo(x2, y);
      } else {
        pen.moveTo(x2, y);
      }
    }
    pen.closePath();
  };
  pen.save();
  pen.globalCompositeOperation = "lighter";
  const c = l / 900;
  const h = Math.cos(c) * a;
  const g = Math.sin(c) * f;
  const gradient = pen.createLinearGradient(t - h, d - g, t + h, d + g);
  gradient.addColorStop(0, r ? "rgba(255,30,50,0.8)" : "rgba(155,92,255,0.75)");
  gradient.addColorStop(0.3, r ? "rgba(255,140,90,0.6)" : "rgba(90,240,255,0.6)");
  gradient.addColorStop(0.55, r ? "rgba(255,225,200,0.65)" : "rgba(255,230,170,0.65)");
  gradient.addColorStop(0.8, r ? "rgba(200,0,30,0.7)" : "rgba(255,90,220,0.6)");
  gradient.addColorStop(1, r ? "rgba(255,30,50,0.8)" : "rgba(155,92,255,0.75)");
  for (let i = 0; i < 2; i++) {
    p(1.06 - i * 0.08, i * 1.7);
    pen.globalAlpha = auraOpacity * (0.35 + 0.15 * Math.sin(l / 140 + i));
    pen.strokeStyle = gradient;
    pen.lineWidth = a * (0.16 - i * 0.05);
    pen.shadowColor = r ? "#ff4a5a" : "#c9a8ff";
    pen.shadowBlur = a * 0.35;
    pen.stroke();
  }
  pen.globalCompositeOperation = "source-over";
  pen.shadowBlur = 0;
  p(0.92, 0.6);
  const gradient2 = pen.createRadialGradient(t, d + f * 0.15, 0, t, d, Math.max(a, f));
  gradient2.addColorStop(0, "rgba(0,0,0,0.92)");
  gradient2.addColorStop(0.55, r ? "rgba(22,0,4,0.78)" : "rgba(6,2,14,0.78)");
  gradient2.addColorStop(0.85, r ? "rgba(60,0,8,0.45)" : "rgba(26,8,48,0.45)");
  gradient2.addColorStop(1, r ? "rgba(90,0,12,0)" : "rgba(40,10,80,0)");
  pen.globalAlpha = auraOpacity * 1;
  pen.fillStyle = gradient2;
  pen.fill();
  pen.globalCompositeOperation = "lighter";
  for (let i = 0; i < 7; i++) {
    const A = l / 700 + i * 0.9;
    const S = (Math.sin(l / 260 + i * 2) + 1) / 2;
    const P = t + Math.cos(A) * a * 0.98;
    const x = d + Math.sin(A) * f * 0.95;
    pen.globalAlpha = auraOpacity * (0.3 + 0.6 * S);
    SWB.render.star(
      pen,
      P,
      x,
      a * 0.09 * (0.6 + S * 0.6),
      i % 3 === 0 ? (r ? "#ffd0c0" : "#bff8ff") : i % 3 === 1 ? (r ? "#fff0e0" : "#fff0c2") : r ? "#ff8a90" : "#e9d2ff",
      l / 300 + i,
    );
  }
  if (r) {
    pen.globalCompositeOperation = "lighter";
    for (let i = 0; i < 9; i++) {
      const A = (l / 1700 + i / 9) % 1;
      const S = t + Math.sin(i * 2.3 + l / 600) * a * 0.8 * (1 - A * 0.4);
      const P = n - A * (n - s) * 1.25;
      const x = a * (0.12 + 0.22 * A);
      pen.globalAlpha = auraOpacity * (0.28 * Math.sin(A * Math.PI));
      const gradient = pen.createRadialGradient(S, P, 0, S, P, x);
      gradient.addColorStop(0, "rgba(255,60,70,0.9)");
      gradient.addColorStop(1, "rgba(160,0,20,0)");
      pen.fillStyle = gradient;
      pen.fillRect(S - x, P - x, x * 2, x * 2);
    }
  }
  pen.restore();
};

SWB.emotes.drawSpaceBackdrop = function () {
  const e = Math.min(2, devicePixelRatio || 1);
  const t = viewW + "x" + viewH + ":" + e;
  if (spaceBackdrop.k === t) return spaceBackdrop.cv;
  const canvas = spaceBackdrop.cv || document.createElement("canvas");
  canvas.width = Math.round(viewW * e);
  canvas.height = Math.round(viewH * e);
  const pen = canvas.getContext("2d");
  pen.setTransform(e, 0, 0, e, 0, 0);
  {
    const gradient = pen.createLinearGradient(0, 0, 0, viewH);
    gradient.addColorStop(0, "#04020a");
    gradient.addColorStop(0.6, "#0a0412");
    gradient.addColorStop(1, "#050208");
    pen.fillStyle = gradient;
    pen.fillRect(0, 0, viewW, viewH);
  }
  const random = SWB.combat.mulberry32(91);
  for (let i = 0; i < 9; i++) {
    const r = random() * viewW;
    const d = random() * viewH;
    const f = Math.max(viewW, viewH) * (0.15 + random() * 0.3);
    const gradient = pen.createRadialGradient(r, d, 0, r, d, f);
    const p = i % 3 === 0 ? "120,10,40" : i % 3 === 1 ? "60,20,110" : "160,20,30";
    gradient.addColorStop(0, `rgba(${p},${0.22 + random() * 0.18})`);
    gradient.addColorStop(1, `rgba(${p},0)`);
    pen.fillStyle = gradient;
    pen.fillRect(0, 0, viewW, viewH);
  }
  for (let i = 0; i < 420; i++) {
    const x = random() * viewW;
    const y = random() * viewH;
    const f = random() < 0.08 ? 1.8 : random() < 0.3 ? 1.1 : 0.6;
    pen.fillStyle = `rgba(255,${230 + Math.round(random() * 25)},${220 + Math.round(random() * 35)},${0.35 + random() * 0.65})`;
    pen.fillRect(x, y, f, f);
  }
  {
    const x = viewW * 0.78;
    const y = viewH * 0.22;
    const d = Math.min(viewW, viewH) * 0.09;
    const gradient = pen.createRadialGradient(x - d * 0.4, y - d * 0.4, d * 0.1, x, y, d);
    gradient.addColorStop(0, "#ff8a70");
    gradient.addColorStop(0.5, "#b0201e");
    gradient.addColorStop(1, "#3a0408");
    pen.fillStyle = gradient;
    pen.beginPath();
    pen.arc(x, y, d, 0, Math.PI * 2);
    pen.fill();
    pen.strokeStyle = "rgba(255,190,160,0.55)";
    pen.lineWidth = d * 0.08;
    pen.beginPath();
    pen.ellipse(x, y, d * 1.7, d * 0.42, -0.35, Math.PI * 0.05, Math.PI * 0.95, true);
    pen.stroke();
  }
  spaceBackdrop.k = t;
  spaceBackdrop.cv = canvas;
  return canvas;
};

SWB.emotes.skyTearPath = function (pen, t, s, n, a) {
  pen.beginPath();
  for (let i = 0; i <= 64; i++) {
    const r = (i / 64) * Math.PI * 2;
    const d =
      n *
      (1 +
        0.22 * Math.sin(3 * r + 1.3 + a / 900) +
        0.12 * Math.sin(7 * r + 0.4) +
        0.07 * Math.sin(13 * r + 2 + a / 500) +
        0.04 * Math.sin(29 * r));
    const x = t + Math.cos(r) * d;
    const y = s + Math.sin(r) * d * 0.85;
    if (i) {
      pen.lineTo(x, y);
    } else {
      pen.moveTo(x, y);
    }
  }
  pen.closePath();
};

SWB.emotes.drawBlackHole = function (pen, x, y, n, a, blackHoleZoom) {
  if (blackHoleZoom <= 0.01 || n <= 0.5) return;
  pen.save();
  pen.translate(x, y);
  const gradient = pen.createRadialGradient(0, 0, 0, 0, 0, n * 2.4);
  gradient.addColorStop(0, `rgba(0,0,0,${blackHoleZoom})`);
  gradient.addColorStop(0.32, `rgba(10,0,2,${blackHoleZoom})`);
  gradient.addColorStop(0.42, `rgba(255,40,50,${0.95 * blackHoleZoom})`);
  gradient.addColorStop(0.6, `rgba(200,0,25,${0.45 * blackHoleZoom})`);
  gradient.addColorStop(1, "rgba(150,0,20,0)");
  pen.fillStyle = gradient;
  pen.beginPath();
  pen.arc(0, 0, n * 2.4, 0, Math.PI * 2);
  pen.fill();
  pen.lineCap = "round";
  for (let i = 0; i < 4; i++) {
    pen.strokeStyle = i % 2 ? `rgba(255,190,180,${0.7 * blackHoleZoom})` : `rgba(255,40,55,${0.85 * blackHoleZoom})`;
    pen.lineWidth = Math.max(1, n * 0.12);
    pen.beginPath();
    for (let j = 0; j <= 30; j++) {
      const u = j / 30;
      const p = -a / 180 + (i * Math.PI) / 2 + u * Math.PI * 2.2;
      const c = n * (2.1 - u * 1.5);
      if (j) {
        pen.lineTo(Math.cos(p) * c, Math.sin(p) * c * 0.75);
      } else {
        pen.moveTo(Math.cos(p) * c, Math.sin(p) * c * 0.75);
      }
    }
    pen.stroke();
  }
  pen.fillStyle = "#000";
  pen.beginPath();
  pen.arc(0, 0, n * 0.75, 0, Math.PI * 2);
  pen.fill();
  pen.restore();
};

SWB.emotes.drawBlackHoleBackdrop = function () {
  const fight = game.vs;
  const emo = game.player.emo;
  if (!fight || !fight.over || !emo || emo.id !== "e-hemo-trou" || !fight.hrC) return;
  const s = game.vt - emo.t0;
  const pen = ctx;
  const { x: a, y: l } = fight.hrC;
  if (s < BLACK_HOLE.peel0) return;
  const ratio = clamp((s - BLACK_HOLE.peel0) / (BLACK_HOLE.peel1 - BLACK_HOLE.peel0), 0, 1);
  const d = ratio * ratio * (3 - 2 * ratio);
  const f =
    Math.hypot(Math.max(a, viewW - a), Math.max(l, viewH - l)) *
    2.2; /* même le creux de la déchirure dépasse des coins */
  const u = Math.max(2, d * f);
  pen.save();
  pen.fillStyle = `rgba(30,0,6,${0.4 * Math.min(1, ratio * 2)})`;
  pen.fillRect(0, 0, viewW, viewH);
  pen.save();
  SWB.emotes.skyTearPath(pen, a, l, u, s);
  pen.clip();
  pen.drawImage(SWB.emotes.drawSpaceBackdrop(), 0, 0, viewW, viewH);
  for (let i = 0; i < 26; i++) {
    const c = SWB.ui.shardRandom(i + 9100) * viewW;
    const h = SWB.ui.shardRandom(i + 9200) * viewH;
    const g = Math.abs(Math.sin(game.vt / (300 + i * 31) + i));
    pen.fillStyle = `rgba(255,240,235,${0.3 + 0.7 * g})`;
    const b = 1 + g * 1.6;
    pen.fillRect(c - b / 2, h - b / 2, b, b);
  }
  if (s > BLACK_HOLE.rocket) {
    const p = ((s - BLACK_HOLE.rocket) % 5200) / 2600;
    if (p < 1) {
      const c = -viewW * 0.2 + p * viewW * 1.4;
      const h = viewH * 0.62 - p * viewH * 0.38 + Math.sin(p * 9) * viewH * 0.01;
      const angle = Math.atan2(-viewH * 0.38, viewW * 1.4);
      const b = Math.min(viewW, viewH) * 0.06;
      SWB.emotes.drawRocket(pen, c, h, angle, b, game.vt);
    }
  }
  pen.restore();
  if (ratio < 1) {
    SWB.emotes.skyTearPath(pen, a, l, u, s);
    pen.strokeStyle = "rgba(25,0,4,0.55)";
    pen.lineWidth = 22;
    pen.stroke();
    pen.strokeStyle = "rgba(120,0,15,0.45)";
    pen.lineWidth = 9;
    pen.stroke();
    SWB.emotes.skyTearPath(pen, a, l, u * 1.01, s + 40);
    pen.strokeStyle = "rgba(240,222,210,0.75)";
    pen.lineWidth = 1.6;
    pen.stroke();
    const currentArena = SWB.render.currentArena() || "ar-ring";
    const arenaCanvas = ARENAS[currentArena] ? SWB.render.arenaCanvas(currentArena) : null;
    const h = arenaCanvas ? arenaCanvas.width / viewW : 1;
    for (let i = 0; i < 28; i++) {
      const b = BLACK_HOLE.peel0 + SWB.ui.shardRandom(i + 9300) * (BLACK_HOLE.peel1 - BLACK_HOLE.peel0 - 500);
      const y = (s - b) / 850;
      if (y < 0 || y > 1) continue;
      const v = SWB.ui.shardRandom(i + 9400) * Math.PI * 2;
      const A =
        Math.max(10, (b - BLACK_HOLE.peel0) / (BLACK_HOLE.peel1 - BLACK_HOLE.peel0)) * 0 +
        Math.max(
          10,
          ((I) => I * I * (3 - 2 * I))(clamp((b - BLACK_HOLE.peel0) / (BLACK_HOLE.peel1 - BLACK_HOLE.peel0), 0, 1)) * f,
        );
      const S = a + Math.cos(v) * A;
      const P = l + Math.sin(v) * A * 0.85;
      const x = y * y;
      const lerp2 = lerp(S, a, x);
      const lerp3 = lerp(P, l, x);
      const R = Math.min(viewW, viewH) * (0.05 + SWB.ui.shardRandom(i + 9500) * 0.07) * (1 - x * 0.9);
      pen.save();
      pen.translate(lerp2, lerp3);
      pen.rotate(v + y * (6 + (i % 4)));
      pen.globalAlpha = 1 - x * 0.3;
      pen.beginPath();
      for (let j = 0; j < 7; j++) {
        const E = (j / 7) * Math.PI * 2;
        const D = R * (0.6 + 0.4 * SWB.ui.shardRandom(i * 7 + j + 9600));
        if (j) {
          pen.lineTo(Math.cos(E) * D, Math.sin(E) * D);
        } else {
          pen.moveTo(Math.cos(E) * D, Math.sin(E) * D);
        }
      }
      pen.closePath();
      pen.save();
      pen.clip();
      if (arenaCanvas) {
        const x = clamp(S - R, 0, viewW - R * 2) * h;
        const y = clamp(P - R, 0, viewH - R * 2) * h;
        try {
          pen.drawImage(arenaCanvas, x, y, R * 2 * h, R * 2 * h, -R, -R, R * 2, R * 2);
        } catch (err) {
          SWB.engine.reportIncident("emotes.drawBlackHoleBackdrop.1", err);
        }
      } else {
        pen.fillStyle = "#2a2430";
        pen.fillRect(-R, -R, R * 2, R * 2);
      }
      pen.fillStyle = "rgba(60,0,10,0.35)";
      pen.fillRect(-R, -R, R * 2, R * 2);
      pen.restore();
      pen.strokeStyle = "rgba(240,222,210,0.7)";
      pen.lineWidth = 1.2;
      pen.stroke();
      pen.restore();
    }
  }
  pen.restore();
  SWB.emotes.drawBlackHole(
    pen,
    a,
    l,
    Math.min(viewW, viewH) * 0.018 * blackHoleZoom(s),
    game.vt,
    Math.min(1, blackHoleZoom(s)),
  );
};

SWB.emotes.drawObsVortex = function (pen, x, y, n, a, vortexZoom) {
  if (vortexZoom <= 0.01 || n <= 1) return;
  pen.save();
  pen.translate(x, y);
  pen.scale(1, 0.55);
  const gradient = pen.createRadialGradient(0, 0, 0, 0, 0, n * 1.25);
  gradient.addColorStop(0, `rgba(5,2,12,${vortexZoom})`);
  gradient.addColorStop(0.35, `rgba(42,11,85,${0.95 * vortexZoom})`);
  gradient.addColorStop(0.75, `rgba(122,60,255,${0.45 * vortexZoom})`);
  gradient.addColorStop(1, "rgba(122,60,255,0)");
  pen.fillStyle = gradient;
  pen.beginPath();
  pen.arc(0, 0, n * 1.25, 0, Math.PI * 2);
  pen.fill();
  pen.lineCap = "round";
  for (let i = 0; i < 5; i++) {
    pen.strokeStyle = i % 2 ? `rgba(210,180,255,${0.75 * vortexZoom})` : `rgba(155,92,255,${0.85 * vortexZoom})`;
    pen.lineWidth = Math.max(1.5, n * (0.07 - i * 0.008));
    pen.beginPath();
    for (let j = 0; j <= 40; j++) {
      const u = j / 40;
      const p = -a / 260 + (i * Math.PI * 2) / 5 + u * Math.PI * 2.4;
      const c = n * (1.1 - u * 0.95);
      if (j) {
        pen.lineTo(Math.cos(p) * c, Math.sin(p) * c);
      } else {
        pen.moveTo(Math.cos(p) * c, Math.sin(p) * c);
      }
    }
    pen.stroke();
  }
  for (let i = 0; i < 10; i++) {
    const f = (a / 900 + i * 0.1) % 1;
    const u = -a / 220 + i * 0.63;
    const p = n * (1.2 - f * 1.1);
    const c = n * 0.08 * (1 - f * 0.6);
    pen.save();
    pen.translate(Math.cos(u) * p, Math.sin(u) * p);
    pen.rotate(u * 2);
    pen.fillStyle = `rgba(${i % 2 ? "42,11,85" : "185,140,255"},${vortexZoom * (1 - f * 0.5)})`;
    pen.beginPath();
    pen.moveTo(0, -c);
    pen.lineTo(c * 0.55, c * 0.6);
    pen.lineTo(-c * 0.5, c * 0.4);
    pen.closePath();
    pen.fill();
    pen.restore();
  }
  pen.restore();
};

SWB.emotes.drawPanytaFx = function (pen, emoteFrame, x, n, a, ground) {
  const r = emoteFrame.ms0 != null ? emoteFrame.ms0 : emoteFrame.ms;
  if (emoteFrame.fx === "pyTp") {
    pen.save();
    const d = r < PANYTA_ARRIVAL;
    const f = d ? clamp(r / PANYTA_ARRIVAL, 0, 1) : 0;
    if (d) {
      pen.globalAlpha = 0.25 + 0.55 * f;
      pen.strokeStyle = "#b98cff";
      pen.shadowColor = "#9b5cff";
      pen.shadowBlur = a * 0.3 * f;
      pen.lineWidth = Math.max(1, a * 0.04);
      const random = SWB.combat.mulberry32(3);
      for (let i = 0; i < 6; i++) {
        const c = (i / 6) * Math.PI * 2 + random() * 0.4;
        const h = a * (0.4 + f * 1.1);
        pen.beginPath();
        pen.moveTo(x, ground - 0.02 * a);
        let x2 = x;
        let y = ground;
        for (let i = 0; i < 4; i++) {
          x2 += (Math.cos(c + (random() - 0.5) * 0.6) * h) / 4;
          y += ((Math.sin(c) * h) / 4) * 0.25;
          pen.lineTo(x2, y);
        }
        pen.stroke();
      }
      if (r > PANYTA_ARRIVAL - 700) {
        const alpha = (r - PANYTA_ARRIVAL + 700) / 700;
        for (let i = 0; i < 12; i++) {
          const h = (i / 12) * Math.PI * 2 + r / 200;
          const g = a * 2.6 * (1 - alpha);
          pen.fillStyle = i % 2 ? "#2a0b55" : "#b98cff";
          pen.globalAlpha = alpha;
          pen.beginPath();
          const x2 = x + Math.cos(h) * g;
          const y = ground - 1.8 * a + Math.sin(h) * g * 0.7;
          pen.moveTo(x2, y - a * 0.12);
          pen.lineTo(x2 + a * 0.08, y + a * 0.08);
          pen.lineTo(x2 - a * 0.08, y + a * 0.06);
          pen.closePath();
          pen.fill();
        }
      }
    } else {
      const ratio = clamp((r - PANYTA_ARRIVAL) / 450, 0, 1);
      pen.globalAlpha = 1 - ratio;
      pen.fillStyle = "#e0c8ff";
      pen.beginPath();
      pen.ellipse(x, ground - 1.8 * a, a * (0.6 + ratio * 2.2), a * (2.2 + ratio * 1.2), 0, 0, Math.PI * 2);
      pen.fill();
      pen.globalAlpha = (1 - ratio) * 0.8;
      pen.fillStyle = "#9b5cff";
      pen.beginPath();
      pen.ellipse(x, ground, a * (1 + ratio * 2), a * 0.25 * (1 + ratio), 0, 0, Math.PI * 2);
      pen.fill();
    }
    pen.restore();
    return;
  }
  if (emoteFrame.fx === "obsVx") {
    if (emoteFrame.__vsMain) return;
    const vortexZoom2 = vortexZoom(r);
    SWB.emotes.drawObsVortex(pen, x + a * 2.4, ground - a * 1.2, a * 1.4 * vortexZoom2, game.vt, vortexZoom2);
  }
};

SWB.emotes.laughBeatTime = function (e) {
  const count = laughBeats.length;
  return e < count ? laughBeats[e] : laughBeats[count - 1] + (e - count + 1) * LAUGH_MIN_GAP;
};

SWB.emotes.laughCount = function (e) {
  const count = laughBeats.length;
  if (!count || e < laughBeats[0]) return 0;
  if (e >= laughBeats[count - 1]) return count + Math.floor((e - laughBeats[count - 1]) / LAUGH_MIN_GAP);
  let s = 0;
  for (; s < count && e >= laughBeats[s];) {
    s++;
  }
  return s;
};

SWB.emotes.royalFake = function (emoteActive, look) {
  const s = emoteActive.t0 + ":" + ((look && look.outfit && look.outfit.top) || "") + ((look && look.gloves) || "");
  let royalSilhouette = royalSilhouettes.get(s);
  if (royalSilhouette) return royalSilhouette;
  const equip = save.equip || {};
  const look2 = {};
  const r = Math.abs(Math.floor(emoteActive.t0)) + 7;
  for (const d of ["outfit", "head", "gloves", "shorts", "hair", "hcolor", "skin", "face", "extra"]) {
    const items = ITEMS.filter(
      (item) =>
        item.cat === d &&
        !item.obs &&
        !item.prem &&
        isOut(item) &&
        !item.ghost &&
        item.id !== equip[d] &&
        item.price !== undefined,
    );
    if (items.length) {
      look2[d] = items[Math.floor(SWB.ui.shardRandom(r + d.length * 13 + d.charCodeAt(0)) * items.length)].id;
    }
  }
  look2.aura = "a-aucune";
  look2.guard = equip.guard;
  try {
    royalSilhouette = SWB.engine.lookFrom(look2);
  } catch {
    royalSilhouette = look;
  }
  if (royalSilhouettes.size > 20) {
    royalSilhouettes.clear();
  }
  royalSilhouettes.set(s, royalSilhouette);
  return royalSilhouette;
};

SWB.emotes.royalCard = function (pen, x, y, n, height, angle, r, d, alpha) {
  pen.save();
  pen.translate(x, y);
  pen.rotate(angle);
  pen.scale(Math.max(0.05, Math.abs(r)), 1);
  pen.globalAlpha = alpha;
  const radius = n * 0.12;
  pen.beginPath();
  if (pen.roundRect) {
    pen.roundRect(-n / 2, -height / 2, n, height, radius);
  } else {
    pen.rect(-n / 2, -height / 2, n, height);
  }
  if (d && r > 0) {
    pen.fillStyle = "#f7f3ea";
    pen.fill();
    pen.strokeStyle = "#2a0b55";
    pen.lineWidth = Math.max(0.8, n * 0.06);
    pen.stroke();
    pen.fillStyle = "#2a0b55";
    pen.font = `700 ${Math.round(height * 0.5)}px serif`;
    pen.textAlign = "center";
    pen.textBaseline = "middle";
    pen.fillText("♠", 0, height * 0.02);
  } else {
    const gradient = pen.createLinearGradient(-n / 2, -height / 2, n / 2, height / 2);
    gradient.addColorStop(0, "#2a0b55");
    gradient.addColorStop(1, "#0b0414");
    pen.fillStyle = gradient;
    pen.fill();
    pen.strokeStyle = "#d4a84a";
    pen.lineWidth = Math.max(0.8, n * 0.07);
    pen.stroke();
    pen.strokeStyle = "rgba(180,107,255,.85)";
    pen.lineWidth = Math.max(0.6, n * 0.05);
    pen.beginPath();
    pen.moveTo(0, -height * 0.3);
    pen.lineTo(n * 0.26, 0);
    pen.lineTo(0, height * 0.3);
    pen.lineTo(-n * 0.26, 0);
    pen.closePath();
    pen.stroke();
  }
  pen.restore();
};

SWB.emotes.royalRabbit = function (pen, x, ground, n, a, scaleX) {
  const r = Math.abs(Math.sin(a * Math.PI));
  const y = ground - r * n * 0.9;
  const f = 0.85 + r * 0.35;
  pen.save();
  pen.translate(x, y);
  pen.scale(scaleX, 1);
  pen.fillStyle = "#f7f5f0";
  pen.strokeStyle = COLORS.ink;
  pen.lineWidth = Math.max(1.2, n * 0.06);
  pen.beginPath();
  pen.ellipse(-n * 0.15, -n * 0.42, n * 0.55 * f, (n * 0.38) / f, -0.2 * r, 0, Math.PI * 2);
  pen.fill();
  pen.stroke();
  pen.beginPath();
  pen.arc(-n * 0.68, -n * 0.5, n * 0.16, 0, Math.PI * 2);
  pen.fill();
  pen.stroke();
  pen.beginPath();
  pen.ellipse(n * 0.12, -n * 0.15 + r * n * 0.1, n * 0.36, n * 0.13, 0.3 + r * 0.6, 0, Math.PI * 2);
  pen.fill();
  pen.stroke();
  pen.beginPath();
  pen.arc(n * 0.42, -n * 0.72, n * 0.27, 0, Math.PI * 2);
  pen.fill();
  pen.stroke();
  for (const [u, angle] of [
    [0.3, -0.5 - r * 0.4],
    [0.48, -0.25 - r * 0.4],
  ]) {
    pen.save();
    pen.translate(n * u, -n * 0.92);
    pen.rotate(angle);
    pen.beginPath();
    pen.ellipse(0, -n * 0.32, n * 0.1, n * 0.36, 0, 0, Math.PI * 2);
    pen.fill();
    pen.stroke();
    pen.fillStyle = "#f4b8c8";
    pen.beginPath();
    pen.ellipse(0, -n * 0.32, n * 0.045, n * 0.26, 0, 0, Math.PI * 2);
    pen.fill();
    pen.restore();
  }
  pen.fillStyle = COLORS.ink;
  pen.beginPath();
  pen.arc(n * 0.55, -n * 0.77, n * 0.045, 0, Math.PI * 2);
  pen.fill();
  pen.fillStyle = "#f4b8c8";
  pen.beginPath();
  pen.arc(n * 0.68, -n * 0.68, n * 0.04, 0, Math.PI * 2);
  pen.fill();
  pen.restore();
};

SWB.emotes.drawRoyalFx = function (pen, emoteFrame, s, n, a, ground) {
  const r = emoteFrame.ms;
  const d = emoteFrame.fl || 1;
  const f = (u) => 1 - Math.pow(1 - clamp(u, 0, 1), 3);
  if (r >= ROYAL_SHATTER_START && r < ROYAL_SHATTER_END) {
    const u = (r - ROYAL_SHATTER_START) / (ROYAL_SHATTER_END - ROYAL_SHATTER_START);
    pen.save();
    pen.globalCompositeOperation = "lighter";
    for (let i = 0; i < 8; i++) {
      if (SWB.ui.shardRandom(Math.floor(r / 70) + i * 13) > 0.25 + u * 0.6) continue;
      const royalShard = ROYAL_SHARDS[(i * 17 + Math.floor(r / 70)) % ROYAL_SHARDS.length];
      pen.globalAlpha = 0.25 + 0.5 * u;
      pen.strokeStyle = "#c9a2ff";
      pen.lineWidth = Math.max(1, a * 0.03);
      pen.save();
      pen.translate(s + royalShard.x * a, n + royalShard.y * a);
      pen.rotate(royalShard.rot);
      pen.strokeRect(-a * 0.11, -a * 0.16, a * 0.22, a * 0.32);
      pen.restore();
    }
    pen.restore();
  }
  {
    const u = (r - ROYAL_SHATTER_END) / 650;
    if (u >= 0 && u < 1) {
      pen.save();
      for (let i = 0; i < 14; i++) {
        const c = (i / 14) * Math.PI * 2 + 0.4;
        const h = a * (0.3 + f(u) * 1.6) * (0.6 + 0.4 * SWB.ui.shardRandom(i));
        const g = s + Math.cos(c) * h;
        const b = n + a * 1.5 + Math.sin(c) * h * 0.9 - u * a * 0.4;
        const y = a * (0.45 + u * 0.6);
        const gradient = pen.createRadialGradient(g, b, 0, g, b, y);
        gradient.addColorStop(0, `rgba(233,216,255,${0.75 * (1 - u)})`);
        gradient.addColorStop(0.5, `rgba(155,92,255,${0.45 * (1 - u)})`);
        gradient.addColorStop(1, "rgba(90,31,209,0)");
        pen.fillStyle = gradient;
        pen.fillRect(g - y, b - y, y * 2, y * 2);
      }
      {
        const p = a * (1 + u * 0.8);
        const c = n + a * 1.5 - u * a * 0.3;
        const gradient = pen.createRadialGradient(s, c, 0, s, c, p);
        gradient.addColorStop(0, `rgba(255,255,255,${0.9 * (1 - u)})`);
        gradient.addColorStop(0.5, `rgba(201,162,255,${0.6 * (1 - u)})`);
        gradient.addColorStop(1, "rgba(90,31,209,0)");
        pen.fillStyle = gradient;
        pen.fillRect(s - p, c - p, p * 2, p * 2);
      }
      pen.globalCompositeOperation = "lighter";
      pen.fillStyle = "#fff";
      for (let i = 0; i < 12; i++) {
        const c = SWB.ui.shardRandom(i + 80) * Math.PI * 2;
        const h = a * f(u) * 2.4;
        pen.globalAlpha = 1 - u;
        pen.beginPath();
        pen.arc(s + Math.cos(c) * h, n + a * 1.4 + Math.sin(c) * h, Math.max(1, a * 0.05), 0, Math.PI * 2);
        pen.fill();
      }
      pen.restore();
    }
  }
  if (r >= ROYAL_SHATTER_END && r < ROYAL_BUILD_END + 400) {
    const ratio = clamp((r - ROYAL_SHATTER_END) / 700, 0, 1);
    const x = s + Math.sin(ratio * 9) * a * 0.5 * (1 - ratio) + a * 0.35;
    const lerp2 = lerp(n + a * 0.8, ground - a * 0.03, f(ratio));
    const h = ratio >= 1;
    const alpha = r > ROYAL_BUILD_END ? 1 - (r - ROYAL_BUILD_END) / 400 : 1;
    if (h) {
      pen.save();
      pen.translate(x, lerp2);
      pen.scale(1, 0.28);
      SWB.emotes.royalCard(pen, 0, 0, a * 0.36, a * 0.52, 0.5, 1, true, alpha);
      pen.restore();
    } else {
      SWB.emotes.royalCard(pen, x, lerp2, a * 0.32, a * 0.46, Math.sin(r / 90) * 0.8, Math.cos(r / 70), true, alpha);
    }
  }
  {
    const u = r - ROYAL_SHATTER_END - 60;
    if (u >= 0 && u < 1300) {
      const p = d > 0 ? 1 : -1;
      const c = u < 320;
      const h = c ? 0 : (u - 320) / 980;
      const g = s + p * Math.pow(h, 1.5) * a * 12;
      SWB.emotes.royalRabbit(
        pen,
        g,
        ground,
        a * 0.85,
        c ? (u > 160 ? 0.18 * Math.abs(Math.sin(u / 40)) : 0) : (h * 6) % 1,
        c && u < 200 ? -p : p,
      );
    }
  }
  if (r >= ROYAL_BUILD_START - 50) {
    const count = ROYAL_SHARDS.length;
    const p = ROYAL_BUILD_END - ROYAL_BUILD_START - 450;
    const c = 420;
    const ratio = clamp((r - ROYAL_BUILD_END) / 550, 0, 1);
    const ratio2 = clamp((r - (ROYAL_BUILD_END - 260)) / 260, 0, 1);
    if (ratio < 1) {
      pen.save();
      for (let i = 0; i < count; i++) {
        const royalShard = ROYAL_SHARDS[i];
        const v = ROYAL_BUILD_START + (i / count) * p + SWB.ui.shardRandom(i + 900) * 60;
        const A = (r - v) / c;
        if (A < 0) continue;
        const S = f(A);
        const P = s + Math.cos(royalShard.a0) * a * 11;
        const x = n + Math.sin(royalShard.a0) * a * 8 - a * 2;
        const k = s + royalShard.x * a;
        const L = n + royalShard.y * a;
        let lerp2 = lerp(P, k, S);
        let I = lerp(x, L, S) - Math.sin(S * Math.PI) * a * 1.2;
        let lerp3 = lerp(royalShard.a0 * 3, royalShard.rot, S);
        let D = A < 1 ? Math.cos((1 - S) * Math.PI * 3) : 1;
        if (A >= 1) {
          lerp2 += Math.sin(r / 160 + i) * a * 0.01;
        }
        if (ratio > 0) {
          const O = Math.atan2(L - (n + a * 1.6), k - s) + (SWB.ui.shardRandom(i + 40) - 0.5) * 0.6;
          const $ = f(ratio) * a * (3 + SWB.ui.shardRandom(i) * 3);
          lerp2 += Math.cos(O) * $;
          I += Math.sin(O) * $ - ratio * a;
          lerp3 += ratio * 6;
        }
        SWB.emotes.royalCard(pen, lerp2, I, a * 0.24, a * 0.34, lerp3, D, i % 9 === 0, 1 - ratio);
      }
      if (ratio2 > 0 && ratio < 1) {
        pen.globalCompositeOperation = "lighter";
        const gradient = pen.createRadialGradient(s, n + a * 1.5, 0, s, n + a * 1.5, a * 2.6);
        gradient.addColorStop(0, `rgba(233,216,255,${0.85 * ratio2 * (1 - ratio)})`);
        gradient.addColorStop(0.5, `rgba(155,92,255,${0.45 * ratio2 * (1 - ratio)})`);
        gradient.addColorStop(1, "rgba(90,31,209,0)");
        pen.fillStyle = gradient;
        pen.fillRect(s - a * 2.6, n - a * 1.1, a * 5.2, a * 5.2);
      }
      pen.restore();
    }
    {
      const b = (r - ROYAL_BUILD_END) / 800;
      if (b >= 0 && b < 1) {
        pen.save();
        pen.globalCompositeOperation = "lighter";
        pen.globalAlpha = 1 - b;
        pen.strokeStyle = "#e9d8ff";
        pen.lineWidth = Math.max(1, a * 0.12 * (1 - b));
        pen.beginPath();
        pen.ellipse(s, ground, a * (0.5 + f(b) * 3), a * (0.12 + f(b) * 0.7), 0, 0, Math.PI * 2);
        pen.stroke();
        for (let i = 0; i < 18; i++) {
          const x = s + (SWB.ui.shardRandom(i + 700) - 0.5) * a * 3;
          const y = n - a * 1.2 + b * a * 4 + SWB.ui.shardRandom(i + 720) * a;
          pen.fillStyle = i % 3 ? "#ffe3a0" : "#e9d8ff";
          pen.beginPath();
          pen.arc(x, y, Math.max(1, a * 0.04), 0, Math.PI * 2);
          pen.fill();
        }
        pen.restore();
      }
    }
  }
};

SWB.ui.laughLevel = function (e) {
  if (e < LAUGH_START) return 0;
  const laughCount = SWB.emotes.laughCount(e);
  const s = laughCount ? SWB.emotes.laughBeatTime(laughCount - 1) : LAUGH_START;
  const laughBeatTime = SWB.emotes.laughBeatTime(laughCount);
  const ratio = clamp((e - s) / Math.max(1, laughBeatTime - s), 0, 1);
  const l = laughCount + ratio * 0.6;
  return Math.min(1, l / LAUGH_LEVELS);
};

SWB.ui.laughGrow = function (e) {
  const laughBeatTime = SWB.emotes.laughBeatTime(LAUGH_LEVELS - 1);
  return e <= laughBeatTime ? 1 : 1 + Math.pow(Math.min(1, (e - laughBeatTime) / 150000), 0.8);
};

SWB.ui.shardRandom = function (e) {
  const t = Math.sin(e * 127.1 + 311.7) * 43758.5453;
  return t - Math.floor(t);
};

SWB.ui.drawShard = function (pen, x, y, n, angle, alpha) {
  pen.save();
  pen.translate(x, y);
  pen.rotate(angle);
  pen.globalAlpha = alpha;
  pen.beginPath();
  pen.moveTo(0, -n);
  pen.lineTo(n * 0.55, -n * 0.2);
  pen.lineTo(n * 0.32, n * 0.8);
  pen.lineTo(-n * 0.3, n * 0.7);
  pen.lineTo(-n * 0.5, -n * 0.25);
  pen.closePath();
  const gradient = pen.createLinearGradient(-n, -n, n, n);
  gradient.addColorStop(0, "#e9d8ff");
  gradient.addColorStop(0.25, "#7d3cff");
  gradient.addColorStop(0.6, "#1b0838");
  gradient.addColorStop(1, "#05020a");
  pen.fillStyle = gradient;
  pen.fill();
  pen.strokeStyle = "#c9a2ff";
  pen.lineWidth = Math.max(1, n * 0.08);
  pen.stroke();
  pen.strokeStyle = "rgba(255,255,255,.85)";
  pen.lineWidth = Math.max(0.8, n * 0.05);
  pen.beginPath();
  pen.moveTo(0, -n);
  pen.lineTo(-n * 0.1, n * 0.3);
  pen.stroke();
  pen.restore();
};

SWB.ui.drawShardCore = function (pen, t, s, n, ground, l, r, d, f, laughGrow = 1, p = false) {
  const c = (s + ground) / 2 + n * 0.15;
  n = n * laughGrow;
  if (f === "back") {
    {
      const y = n * (1.7 + 1.3 * r);
      const gradient = pen.createRadialGradient(t, c, 0, t, c, y);
      gradient.addColorStop(0, `rgba(11,4,20,${0.6 * d})`);
      gradient.addColorStop(0.55, `rgba(58,15,122,${0.32 * d})`);
      gradient.addColorStop(1, "rgba(90,31,209,0)");
      pen.fillStyle = gradient;
      pen.fillRect(t - y, c - y, y * 2, y * 2);
    }
    const g = (y, v, A) => {
      const P = n * (1 + 0.5 * r) * y;
      const x = n * (1.85 + 0.45 * r) * y;
      const list = [];
      for (let i = 0; i < 46; i++) {
        const R = (i / 46) * Math.PI * 2;
        const I = Math.max(0, -Math.sin(R));
        const E = Math.abs(Math.cos(R));
        const D =
          Math.pow(Math.abs(Math.sin(R * 6 + l * 0.0055 + A)), 3) * (0.6 + 0.4 * Math.sin(l * 0.013 + i * 2.3 + A));
        const O = 1 + 0.06 * Math.sin(R * 5 - l * 0.009 + A);
        list.push({
          x: t + Math.cos(R) * P * O * (1 + 0.12 * D * E),
          y:
            c +
            n * 0.35 +
            Math.sin(R) * x * O * (Math.sin(R) > 0 ? 0.62 : 1) -
            I * x * v * (0.22 + D * 1.35) * (0.6 + 0.4 * I),
        });
      }
      pen.beginPath();
      pen.moveTo((list[0].x + list[45].x) / 2, (list[0].y + list[45].y) / 2);
      for (let i = 0; i < 46; i++) {
        const point = list[i];
        const point2 = list[(i + 1) % 46];
        pen.quadraticCurveTo(point.x, point.y, (point.x + point2.x) / 2, (point.y + point2.y) / 2);
      }
      pen.closePath();
    };
    pen.globalCompositeOperation = "lighter";
    g(1.12, 0.55 + 0.65 * r, 0.7);
    pen.fillStyle = `rgba(125,60,255,${0.32 * d})`;
    pen.fill();
    pen.globalCompositeOperation = "source-over";
    g(0.92, 0.45 + 0.55 * r, 2.1);
    {
      const gradient = pen.createLinearGradient(0, ground, 0, s - n * (1 + 1.4 * r));
      gradient.addColorStop(0, `rgba(11,4,20,${0.85 * d})`);
      gradient.addColorStop(0.5, `rgba(58,15,122,${0.75 * d})`);
      gradient.addColorStop(1, `rgba(180,107,255,${0.55 * d})`);
      pen.fillStyle = gradient;
      pen.fill();
    }
    pen.globalCompositeOperation = "lighter";
    g(0.7, 0.35 + 0.45 * r, 4.3);
    pen.fillStyle = `rgba(155,92,255,${0.28 * d})`;
    pen.fill();
    pen.strokeStyle = `rgba(233,216,255,${0.35 * d})`;
    pen.lineWidth = Math.max(1, n * 0.03);
    g(0.92, 0.45 + 0.55 * r, 2.1);
    pen.stroke();
    pen.globalCompositeOperation = "source-over";
    const b = Math.round(3 + 9 * r);
    for (let i = 0; i < b; i++) {
      const v = (i % 2 ? 1 : -1) * (0.0011 + 0.0004 * (i % 3));
      const A = l * v + i * 2.1;
      if (!(Math.sin(A) >= 0)) {
        SWB.ui.drawShard(
          pen,
          t + Math.cos(A) * n * (1.35 + 0.6 * r),
          c + (SWB.ui.shardRandom(i) - 0.5) * n * 2.8 + Math.sin(l / 500 + i) * n * 0.15,
          n * (0.13 + 0.09 * SWB.ui.shardRandom(i + 9)) * (0.8 + 0.4 * r),
          l / 420 + i,
          d * 0.75,
        );
      }
    }
    return;
  }
  pen.globalCompositeOperation = "lighter";
  if (!p) {
    const radiusX = n * (1 + 1.6 * r);
    const gradient = pen.createRadialGradient(t, ground, 0, t, ground, radiusX);
    gradient.addColorStop(0, `rgba(155,92,255,${0.45 * d})`);
    gradient.addColorStop(1, "rgba(90,31,209,0)");
    pen.fillStyle = gradient;
    pen.beginPath();
    pen.ellipse(t, ground, radiusX, radiusX * 0.24, 0, 0, Math.PI * 2);
    pen.fill();
    pen.strokeStyle = "#b46bff";
    pen.lineWidth = Math.max(1, n * 0.04);
    pen.globalAlpha = d * 0.8;
    for (let i = 0; i < 9; i++) {
      const v = (i / 9) * Math.PI * 2 + 0.3;
      const A = radiusX * (0.55 + 0.45 * SWB.ui.shardRandom(i + 40));
      pen.beginPath();
      let x = t;
      let y = ground;
      pen.moveTo(x, y);
      for (let j = 1; j <= 4; j++) {
        x = t + (Math.cos(v + (SWB.ui.shardRandom(i * 7 + j) - 0.5) * 0.5) * A * j) / 4;
        y = ground + (Math.sin(v) * A * 0.24 * j) / 4;
        pen.lineTo(x, y);
      }
      pen.stroke();
    }
    pen.globalAlpha = 1;
  }
  const h = Math.round(3 + 9 * r);
  pen.globalCompositeOperation = "source-over";
  for (let i = 0; i < h; i++) {
    const b = (i % 2 ? 1 : -1) * (0.0011 + 0.0004 * (i % 3));
    const y = l * b + i * 2.1;
    const v = Math.sin(y);
    if (!(v < 0)) {
      SWB.ui.drawShard(
        pen,
        t + Math.cos(y) * n * (1.35 + 0.6 * r),
        c + (SWB.ui.shardRandom(i) - 0.5) * n * 2.8 + Math.sin(l / 500 + i) * n * 0.15,
        n * (0.13 + 0.09 * SWB.ui.shardRandom(i + 9)) * (0.8 + 0.4 * r) * (1 + v * 0.25),
        l / 420 + i,
        d,
      );
    }
  }
  pen.globalCompositeOperation = "lighter";
  {
    const g = Math.floor(l / 85);
    const b = p ? 1 : 1 + Math.round(3 * r);
    pen.lineJoin = "round";
    for (let i = 0; i < b; i++) {
      const shardRandom = SWB.ui.shardRandom(g * 13 + i);
      const A = shardRandom * Math.PI * 2;
      const x2 = t + Math.cos(A) * n * (1.4 + 0.6 * r);
      const y = c + (SWB.ui.shardRandom(g * 7 + i) - 0.5) * n * 2.6;
      const x = t + (SWB.ui.shardRandom(g + i * 5) - 0.5) * n * 0.5;
      const y2 = c + (SWB.ui.shardRandom(g * 3 + i) - 0.5) * n * 1.8;
      pen.beginPath();
      pen.moveTo(x2, y);
      for (let j = 1; j < 6; j++) {
        const R = j / 6;
        pen.lineTo(
          x2 + (x - x2) * R + (SWB.ui.shardRandom(g * 31 + i * 11 + j) - 0.5) * n * 0.45,
          y + (y2 - y) * R + (SWB.ui.shardRandom(g * 17 + i * 3 + j) - 0.5) * n * 0.45,
        );
      }
      pen.lineTo(x, y2);
      pen.globalAlpha = d * 0.35;
      pen.strokeStyle = "#9b5cff";
      pen.lineWidth = n * 0.14;
      pen.stroke();
      pen.globalAlpha = d * 0.95;
      pen.strokeStyle = "#f3e8ff";
      pen.lineWidth = Math.max(1, n * 0.035);
      pen.stroke();
    }
  }
  for (let i = 0; i < 8 + Math.round(14 * r); i++) {
    const b = (l / 1400 + SWB.ui.shardRandom(i + 70)) % 1;
    const x = t + (SWB.ui.shardRandom(i + 90) - 0.5) * n * (3.2 + 1.6 * r);
    const y = ground - n * 0.2 - b * n * (3.4 + 1.5 * r);
    const A = n * 0.07 * (0.6 + SWB.ui.shardRandom(i)) * Math.sin(b * Math.PI);
    pen.globalAlpha = d * Math.sin(b * Math.PI);
    pen.fillStyle = i % 3 ? "#e9d8ff" : "#ffffff";
    pen.beginPath();
    pen.moveTo(x, y - A * 2);
    pen.lineTo(x + A * 0.4, y - A * 0.4);
    pen.lineTo(x + A * 2, y);
    pen.lineTo(x + A * 0.4, y + A * 0.4);
    pen.lineTo(x, y + A * 2);
    pen.lineTo(x - A * 0.4, y + A * 0.4);
    pen.lineTo(x - A * 2, y);
    pen.lineTo(x - A * 0.4, y - A * 0.4);
    pen.closePath();
    pen.fill();
  }
};

SWB.ui.drawLaughFx = function (pen, emoteFrame, s, n, a, ground, r) {
  const d = emoteFrame.ms0 != null ? emoteFrame.ms0 : emoteFrame.ms;
  const f = emoteFrame.fl || 1;
  const laughLevel = SWB.ui.laughLevel(d);
  const p = Math.min(1, laughLevel);
  const c = (S) => 1 - Math.pow(1 - clamp(S, 0, 1), 3);
  const h = d >= LAUGH_START ? c((d - LAUGH_START) / 320) : 0;
  const g = 0.25 + 0.75 * laughLevel;
  const y2 = (n + ground) / 2 + a * 0.15;
  const y = d;
  if (r === "back") {
    if (d > 3300 && d < LAUGH_START + 80) {
      const ratio = clamp((d - 3300) / 1000, 0, 1);
      pen.globalCompositeOperation = "lighter";
      for (let i = 0; i < 14; i++) {
        const x = (d / 600 + i / 14) % 1;
        const k = i * 2.4;
        const L = a * (2.4 * (1 - x) + 0.15);
        const x2 = s + Math.cos(k) * L;
        const y = n - a * 0.25 + Math.sin(k) * L * 0.8;
        pen.globalAlpha = ratio * x * 0.9;
        pen.fillStyle = i % 3 ? "#9b5cff" : "#e9d8ff";
        pen.beginPath();
        pen.arc(x2, y, Math.max(1, a * 0.05 * x + 1), 0, Math.PI * 2);
        pen.fill();
      }
      pen.globalAlpha = 1;
      pen.globalCompositeOperation = "source-over";
    }
    if (h <= 0) return;
    SWB.ui.drawShardCore(pen, s, n, a, ground, y, g, h, "back", SWB.ui.laughGrow(d));
    return;
  }
  if (h <= 0) return;
  SWB.ui.drawShardCore(pen, s, n, a, ground, y, g, h, "front", SWB.ui.laughGrow(d));
  pen.globalCompositeOperation = "lighter";
  const laughCount = SWB.emotes.laughCount(d);
  for (let S = Math.max(0, laughCount - 4); S < laughCount; S++) {
    const laughBeatTime = SWB.emotes.laughBeatTime(S);
    const x = (d - laughBeatTime) / 420;
    if (x < 0 || x > 1) continue;
    const k = S % 2 ? -1 : 1;
    const L = s + k * f * a * 1.4;
    const R = a * (1.9 + x * (1.3 + Math.min(S, 30) * 0.08));
    pen.globalAlpha = h * (1 - x) * (1 - x) * 0.7;
    pen.strokeStyle = "#c9a2ff";
    pen.lineWidth = Math.max(1, a * 0.06 * (1 - x));
    pen.beginPath();
    pen.ellipse(s, y2, R * 0.8, R * 1.2, 0, 0, Math.PI * 2);
    pen.stroke();
    for (let i = 0; i < 5; i++) {
      const E = -Math.PI / 2 + (SWB.ui.shardRandom(S * 9 + i) - 0.5) * 2.4;
      const D = a * 2.2 * x;
      pen.fillStyle = "#e9d8ff";
      pen.beginPath();
      pen.arc(
        L + Math.cos(E) * D,
        ground - a * 1.2 + Math.sin(E) * D + x * x * a,
        Math.max(1, a * 0.05 * (1 - x)),
        0,
        Math.PI * 2,
      );
      pen.fill();
    }
  }
  for (const [S, P] of [[LAUGH_START, 1]]) {
    const x = (d - S) / 750;
    if (x < 0 || x > 1) continue;
    const gradient = pen.createRadialGradient(s, y2, 0, s, y2, a * 4 * P);
    gradient.addColorStop(0, `rgba(243,232,255,${0.8 * (1 - x)})`);
    gradient.addColorStop(0.3, `rgba(155,92,255,${0.5 * (1 - x)})`);
    gradient.addColorStop(1, "rgba(90,31,209,0)");
    pen.globalAlpha = 1;
    pen.fillStyle = gradient;
    pen.fillRect(s - a * 4 * P, y2 - a * 4 * P, a * 8 * P, a * 8 * P);
    pen.globalAlpha = 1 - x;
    pen.strokeStyle = "#e9d8ff";
    pen.lineWidth = Math.max(1, a * 0.16 * (1 - x));
    pen.beginPath();
    pen.arc(s, y2, a * (0.4 + c(x) * 3.6 * P), 0, Math.PI * 2);
    pen.stroke();
    pen.globalCompositeOperation = "source-over";
    for (let i = 0; i < 10; i++) {
      const R = (i / 10) * Math.PI * 2 + 0.2;
      const I = a * (0.5 + c(x) * 3 * P);
      SWB.ui.drawShard(pen, s + Math.cos(R) * I, y2 + Math.sin(R) * I * 0.8, a * 0.14 * P, x * 8 + i, 1 - x);
    }
    pen.globalCompositeOperation = "lighter";
  }
  pen.globalCompositeOperation = "source-over";
  pen.globalAlpha = 1;
  const list = d < LAUGH_START + 1200 ? [[LAUGH_START + 60, 0, 0, 0]] : [];
  for (let S = Math.max(0, laughCount - 3); S < laughCount; S++)
    list.push([
      SWB.emotes.laughBeatTime(S) + 30,
      Math.min(LAUGH_TEXTS.length - 1, Math.floor((S * LAUGH_TEXTS.length) / laughBeats.length)),
      0,
      S + 1,
    ]);
  pen.textAlign = "center";
  pen.textBaseline = "middle";
  list.forEach(([S, P, x, k]) => {
    const L = (d - S) / (x ? 1500 : 950);
    if (L < 0 || L > 1) return;
    const laughText = LAUGH_TEXTS[P];
    const I = P / (LAUGH_TEXTS.length - 1);
    const E = x ? 0 : k % 2 ? -1 : 1;
    const D = L < 0.12 ? 0.5 + (L / 0.12) * 0.7 : 1.2 - Math.min(0.2, (L - 0.12) * 0.6);
    const O = Math.min(a * (0.3 + 0.38 * I + (x ? 0.25 : 0)), (a * (x ? 4.2 : 2.6)) / (laughText.length * 0.5)) * D;
    const x2 = s + E * a * (1.05 + 0.25 * I) + Math.sin(d / (30 - 12 * I)) * a * 0.05 * (1 + 3 * I);
    const y = n - a * (0.6 + L * 1.1) - (x ? a * 1.2 : 0);
    pen.save();
    pen.globalAlpha = Math.min(1, (1 - L) * 2.2) * h;
    pen.translate(x2, y);
    pen.rotate(E * (0.12 + 0.12 * I) + Math.sin(d / 70) * 0.04 * I);
    pen.font = `900 ${Math.round(O)}px "Anton", Impact, sans-serif`;
    pen.lineWidth = O * 0.16;
    pen.strokeStyle = "#05020a";
    pen.strokeText(laughText, 0, 0);
    const gradient = pen.createLinearGradient(0, -O / 2, 0, O / 2);
    gradient.addColorStop(0, "#ffffff");
    gradient.addColorStop(0.5, "#e9d8ff");
    gradient.addColorStop(1, "#9b5cff");
    pen.fillStyle = gradient;
    pen.fillText(laughText, 0, 0);
    pen.globalCompositeOperation = "lighter";
    pen.globalAlpha *= 0.35;
    pen.lineWidth = O * 0.06;
    pen.strokeStyle = "#b46bff";
    pen.strokeText(laughText, 0, 0);
    pen.restore();
  });
};

SWB.ui.drawLitFx = function (pen, emoteFrame, s, ground, a, l, r) {
  const d = emoteFrame.ms;
  const f = -l;
  const u = ground + 0.5 * a;
  const p = u - 0.95 * a;
  const c = s - f * 3.15 * a;
  const h = s + f * 2.45 * a;
  const g = Math.min(c, h);
  const b = Math.max(c, h);
  const alpha = 1 - clamp((d - LIT_FLASH_START) / 500, 0, 1);
  const v = d < LIT_FALL_END;
  pen.lineJoin = "round";
  pen.lineCap = "round";
  pen.strokeStyle = COLORS.ink;
  pen.lineWidth = Math.max(1.5, a * 0.06);
  const A = (x, y, width, height, radius) => {
    pen.beginPath();
    if (pen.roundRect) {
      pen.roundRect(x, y, width, height, radius);
    } else {
      pen.rect(x, y, width, height);
    }
  };
  const S = () => {
    A(g + a * 0.05, p + a * 0.3, b - g - a * 0.1, u - p - a * 0.3, a * 0.06);
    pen.fillStyle = "#c9a36a";
    pen.fill();
    pen.stroke();
    pen.strokeStyle = "rgba(0,0,0,0.18)";
    pen.lineWidth = Math.max(1, a * 0.03);
    for (let i = 1; i < 7; i++) {
      const x = g + ((b - g) * i) / 7;
      pen.beginPath();
      pen.moveTo(x, p + a * 0.38);
      pen.lineTo(x, u - a * 0.06);
      pen.stroke();
    }
    pen.strokeStyle = COLORS.ink;
    pen.lineWidth = Math.max(1.5, a * 0.06);
  };
  const P = (D, O, $, angle = 0, x = 0, y = 0) => {
    pen.save();
    if (angle) {
      pen.translate(x, y);
      pen.rotate(angle);
      pen.translate(-x, -y);
    }
    const U = Math.min(D, O);
    const K = Math.max(D, O);
    pen.beginPath();
    pen.moveTo(U - a * 0.12, p + a * 0.75);
    pen.quadraticCurveTo(U - a * 0.2, $ + a * 0.1, U + a * 0.3, $);
    for (let i = 1; i <= 4; i++) {
      const H = U + a * 0.3 + ((K - U - a * 0.3) * i) / 4;
      pen.quadraticCurveTo(H - (K - U) * 0.06, $ - a * 0.12, H, $ + (i % 2 ? a * 0.04 : 0));
    }
    pen.quadraticCurveTo(K + a * 0.15, $ + a * 0.2, K + a * 0.05, p + a * 0.75);
    pen.closePath();
    pen.fillStyle = "#334671";
    pen.fill();
    pen.save();
    pen.clip();
    pen.fillStyle = "#6276a4";
    for (let x = U; x < K + a * 0.3; x += a * 0.42) pen.fillRect(x, $ - a * 0.3, a * 0.06, a * 2);
    pen.fillStyle = "#f6c771";
    pen.fillRect(U, $ + a * 0.14, K - U, a * 0.055);
    pen.restore();
    pen.stroke();
    pen.restore();
  };
  pen.save();
  pen.globalAlpha *= alpha;
  if (r === "back") {
    const x = s + f * 3.05 * a;
    A(x - a * 0.42, u - a * 1.05, a * 0.84, a * 1.05, a * 0.05);
    pen.fillStyle = "#8a5a34";
    pen.fill();
    pen.stroke();
    pen.beginPath();
    pen.moveTo(x - a * 0.42, u - a * 0.55);
    pen.lineTo(x + a * 0.42, u - a * 0.55);
    pen.stroke();
    pen.fillStyle = "#f2c14e";
    pen.beginPath();
    pen.arc(x, u - a * 0.8, a * 0.05, 0, Math.PI * 2);
    pen.fill();
    const O = d > 1400 && d < 2500;
    const $ = O ? Math.sin(d / 22) * a * 0.05 : 0;
    const G = O ? Math.abs(Math.sin(d / 40)) * a * 0.05 : 0;
    const x2 = x + $;
    const y = u - a * 1.38 - G;
    for (const side of [-1, 1]) {
      pen.fillStyle = "#d6322a";
      pen.beginPath();
      pen.arc(x2 + side * a * 0.2, y - a * 0.26, a * 0.11, Math.PI, 0);
      pen.fill();
      pen.stroke();
    }
    pen.fillStyle = "#d6322a";
    pen.beginPath();
    pen.arc(x2, y, a * 0.3, 0, Math.PI * 2);
    pen.fill();
    pen.stroke();
    pen.fillStyle = "#fffaf0";
    pen.beginPath();
    pen.arc(x2, y, a * 0.22, 0, Math.PI * 2);
    pen.fill();
    pen.lineWidth = Math.max(1, a * 0.04);
    pen.beginPath();
    pen.moveTo(x2, y);
    pen.lineTo(x2, y - a * 0.15);
    pen.moveTo(x2, y);
    pen.lineTo(x2 + a * 0.1, y + a * 0.04);
    pen.stroke();
    pen.lineWidth = Math.max(1.5, a * 0.06);
    for (const side of [-1, 1]) {
      pen.beginPath();
      pen.moveTo(x2 + side * a * 0.18, y + a * 0.22);
      pen.lineTo(x2 + side * a * 0.26, y + a * 0.33);
      pen.stroke();
    }
    if (O) {
      pen.strokeStyle = "#ffe14b";
      pen.lineWidth = Math.max(1, a * 0.05);
      for (const side of [-1, 1])
        for (let i = 0; i < 2; i++) {
          const radius = a * (0.45 + i * 0.18 + ((d / 180) % 1) * 0.1);
          pen.beginPath();
          pen.arc(x2, y, radius, side > 0 ? -0.6 : Math.PI - 0.6, side > 0 ? 0.6 : Math.PI + 0.6);
          pen.stroke();
        }
      pen.font = `900 ${Math.round(a * 0.34)}px "Anton", Impact, sans-serif`;
      pen.textAlign = "center";
      pen.lineWidth = a * 0.08;
      pen.strokeStyle = COLORS.ink;
      pen.strokeText("DRIIING", x2 + Math.sin(d / 30) * a * 0.04, y - a * 0.75);
      pen.fillStyle = "#ffe14b";
      pen.fillText("DRIIING", x2 + Math.sin(d / 30) * a * 0.04, y - a * 0.75);
      pen.strokeStyle = COLORS.ink;
      pen.lineWidth = Math.max(1.5, a * 0.06);
    }
    const U = (H, ae, ee) => {
      A(H - ee / 2, u - ae, ee, ae, ee * 0.45);
      pen.fillStyle = "#8a5a34";
      pen.fill();
      pen.stroke();
    };
    A(Math.min(h, h + f * 0.1 * a) - a * 0.08, u - a * 2.35, a * 0.3, a * 2.35, a * 0.12);
    U(h + f * 0.05 * a, a * 2.35, a * 0.3);
    pen.fillStyle = "#6e4426";
    A(h - (f > 0 ? a * 0.02 : -a * 0.02) - (f > 0, 0), u - a * 2.2, 0, 0, 0);
    U(c - f * 0.05 * a, a * 1.45, a * 0.26);
    A(g + a * 0.05, p + a * 0.28, b - g - a * 0.1, a * 0.22, a * 0.05);
    pen.fillStyle = "#a77a48";
    pen.fill();
    pen.stroke();
    A(g + a * 0.12, p - a * 0.05, b - g - a * 0.24, a * 0.36, a * 0.14);
    pen.fillStyle = "#f4f6fb";
    pen.fill();
    pen.stroke();
    const K = a * 1.05;
    const x3 = h - f * 0.75 * a;
    pen.fillStyle = "#ffffff";
    pen.beginPath();
    pen.ellipse(x3, p - a * 0.18, K / 2, a * 0.24, 0, 0, Math.PI * 2);
    pen.fill();
    pen.stroke();
    if (!v) {
      S();
    }
    pen.restore();
    return;
  }
  const smoothPose = SWB.render.smoothPose((d - 1790) / 1110);
  const k = Math.sin(Math.PI * smoothPose);
  const L = c - f * 0.12 * a * smoothPose;
  const lerp2 = lerp(s + f * 1.04 * a, c + f * 1.14 * a, smoothPose);
  const I = p - a * (1.38 - 1.13 * smoothPose + 0.48 * k + 0.03 * Math.sin(d / 230) * (1 - smoothPose));
  P(L, lerp2, I, 0.19 * k * f, (L + lerp2) / 2, I);
  if (v && (S(), d < 1500)) {
    pen.font = `700 ${Math.round(a * 0.42)}px "Barlow Condensed", sans-serif`;
    pen.textAlign = "center";
    pen.fillStyle = "#ffffff";
    for (let i = 0; i < 3; i++) {
      const O = (d / 1100 + i / 3) % 1;
      pen.globalAlpha = alpha * Math.sin(O * Math.PI) * (1 - clamp((d - 1350) / 150, 0, 1));
      pen.font = `700 ${Math.round(a * (0.3 + O * 0.25))}px "Barlow Condensed", sans-serif`;
      pen.fillText("z", s + f * (1.2 + O * 0.6) * a, p - a * (1.4 + O * 1.1));
    }
  }
  pen.restore();
  const E = (d - LIT_FLASH_START) / 650;
  if (E > 0 && E < 1) {
    pen.save();
    pen.globalAlpha = (1 - E) * 0.85;
    pen.fillStyle = "#e9edf5";
    for (let i = 0; i < 9; i++) {
      const lerp2 = lerp(g, b, i / 8);
      const y = p - a * 0.2 + Math.sin(i * 2.1) * a * 0.3 - E * a * 0.6;
      pen.beginPath();
      pen.arc(lerp2, y, a * (0.35 + E * 0.5) * (0.8 + (0.4 * ((i * 37) % 10)) / 10), 0, Math.PI * 2);
      pen.fill();
    }
    pen.restore();
  }
};

const laughGap = (o) => Math.max(LAUGH_MIN_GAP, Math.round(520 * Math.pow(0.995, o)));

const LAUGH_TEXTS = [
  "hé…",
  "hé hé",
  "hé hé hé",
  "ha ha",
  "HA HA",
  "HA HA HA",
  "HAHAHA",
  "HAHAHAHA",
  "HAHAHAHAHA",
  "MOUAHAHA",
  "MOUAHAHAHA",
  "MOUAHAHAHAHA",
];

const LIT_FALL_END = 3150;
const LIT_FLASH_START = 4900;
