/* Écran de chargement */

SWB.ui.loadTo = function (e, t) {
  loadingBar.from = loadingBar.p;
  loadingBar.to = e;
  loadingBar.t0 = performance.now();
  loadingBar.dur = Math.max(1, t);
  if (!loadingBar.raf) {
    loadingBar.raf = requestAnimationFrame(SWB.ui.loadTick);
  }
};

SWB.ui.loadTick = function (e) {
  const loadScrEl = byId("loadScr");
  if (!loadScrEl || loadScrEl.hidden) {
    loadingBar.raf = 0;
    return;
  }
  const s = Math.min(1, (e - loadingBar.t0) / loadingBar.dur);
  const n = 1 - Math.pow(1 - s, 3);
  loadingBar.p = loadingBar.from + (loadingBar.to - loadingBar.from) * n;
  byId("loadBar").style.width = loadingBar.p.toFixed(2) + "%";
  byId("loadPct").textContent = Math.round(loadingBar.p) + " %";
  try {
    SWB.ui.loadDraw(e);
  } catch (err) {
    SWB.engine.reportIncident("ui.loadTick.1", err);
  }
  loadingBar.raf = requestAnimationFrame(SWB.ui.loadTick);
};

SWB.ui.gymBg = function (clientWidth, clientHeight, devicePixelRatio) {
  const n = Math.round(clientWidth) + "x" + Math.round(clientHeight) + ":" + devicePixelRatio;
  if (gymBackgrounds[n]) return gymBackgrounds[n];
  const canvas = document.createElement("canvas");
  canvas.width = Math.round(clientWidth * devicePixelRatio);
  canvas.height = Math.round(clientHeight * devicePixelRatio);
  const pen = canvas.getContext("2d");
  pen.setTransform(devicePixelRatio, 0, 0, devicePixelRatio, 0, 0);
  const r = clientHeight / 10.5;
  const d = clientHeight - r * 0.9;
  const f = d - r * 1.5;
  const u = Math.PI;
  let p = 421;
  const c = () => (p = (p * 16807) % 2147483647) / 2147483647;
  {
    const gradient = pen.createLinearGradient(0, 0, 0, f);
    gradient.addColorStop(0, "#1a1420");
    gradient.addColorStop(1, "#2c2129");
    pen.fillStyle = gradient;
    pen.fillRect(0, 0, clientWidth, f);
    const b = r * 0.42;
    const y = b * 2.4;
    for (let v = 0, A = 0; v < f; v += b, A++)
      for (let S = (-(A % 2) * y) / 2; S < clientWidth; S += y) {
        const P = c();
        pen.fillStyle = `rgba(${(150 + P * 40) | 0},${(70 + P * 20) | 0},${(55 + P * 15) | 0},${0.1 + P * 0.08})`;
        pen.fillRect(S + 1, v + 1, y - 2, b - 2);
      }
    pen.fillStyle = "rgba(0,0,0,0.18)";
    for (let y = 0; y < f; y += b) pen.fillRect(0, y, clientWidth, 1);
  }
  {
    const g = clientWidth * 0.17;
    const b = clientHeight * 0.23;
    const y = clientWidth * 0.05;
    const v = clientHeight * 0.08;
    pen.fillStyle = "#0d0f16";
    pen.fillRect(y - 3, v - 3, g + 6, b + 6);
    const gradient = pen.createLinearGradient(0, v, 0, v + b);
    gradient.addColorStop(0, "#2a0f14");
    gradient.addColorStop(1, "#120609");
    pen.fillStyle = gradient;
    pen.fillRect(y, v, g, b);
    pen.strokeStyle = "#c9a13e";
    pen.lineWidth = 1;
    pen.strokeRect(y + 3, v + 3, g - 6, b - 6);
    pen.textAlign = "center";
    pen.textBaseline = "middle";
    pen.fillStyle = "#f2c14e";
    pen.font = `400 ${Math.round(g * 0.34)}px Impact, "Anton", sans-serif`;
    pen.fillText("SWB", y + g / 2, v + b * 0.36);
    pen.fillStyle = "#e6e9f2";
    pen.font = `700 ${Math.round(g * 0.12)}px "Barlow Condensed", sans-serif`;
    pen.fillText("BOXING GYM", y + g / 2, v + b * 0.62);
    pen.fillStyle = "#e0453a";
    pen.fillRect(y + g * 0.2, v + b * 0.76, g * 0.6, 2);
  }
  {
    const x = clientWidth * 0.87;
    const y = clientHeight * 0.27;
    const radius = r * 0.55;
    pen.fillStyle = "#e9e4d8";
    pen.beginPath();
    pen.arc(x, y, radius, 0, u * 2);
    pen.fill();
    pen.strokeStyle = "#111";
    pen.lineWidth = r * 0.12;
    pen.stroke();
    pen.lineWidth = r * 0.08;
    pen.beginPath();
    pen.moveTo(x, y);
    pen.lineTo(x, y - radius * 0.6);
    pen.moveTo(x, y);
    pen.lineTo(x + radius * 0.45, y + radius * 0.1);
    pen.stroke();
  }
  {
    const y = clientHeight * 0.4;
    pen.strokeStyle = "#6b5a4a";
    pen.lineWidth = 1.5;
    pen.beginPath();
    pen.moveTo(clientWidth * 0.04, y);
    pen.lineTo(clientWidth * 0.22, y);
    pen.stroke();
    for (const [b, color] of [
      [0.07, "#c4252a"],
      [0.12, "#c4252a"],
      [0.17, "#2f5fb6"],
    ]) {
      const x = clientWidth * b;
      pen.beginPath();
      pen.moveTo(x, y);
      pen.lineTo(x, y + r * 0.4);
      pen.stroke();
      pen.fillStyle = color;
      pen.beginPath();
      pen.ellipse(x, y + r * 0.85, r * 0.38, r * 0.5, 0, 0, u * 2);
      pen.fill();
      pen.fillStyle = "rgba(255,255,255,0.25)";
      pen.beginPath();
      pen.arc(x - r * 0.12, y + r * 0.7, r * 0.1, 0, u * 2);
      pen.fill();
    }
  }
  pen.fillStyle = "rgba(10,8,12,0.55)";
  pen.fillRect(clientWidth * 0.9, 0, 1.5, clientHeight * 0.42);
  pen.beginPath();
  if (pen.roundRect) {
    pen.roundRect(clientWidth * 0.9 - r * 0.45, clientHeight * 0.42, r * 0.9, r * 2.6, r * 0.3);
  } else {
    pen.rect(clientWidth * 0.9 - r * 0.45, clientHeight * 0.42, r * 0.9, r * 2.6);
  }
  pen.fill();
  pen.fillStyle = "#120d12";
  pen.fillRect(0, f - r * 0.18, clientWidth, r * 0.18);
  {
    const gradient = pen.createLinearGradient(0, f, 0, clientHeight);
    gradient.addColorStop(0, "#3c2a1d");
    gradient.addColorStop(1, "#1d140d");
    pen.fillStyle = gradient;
    pen.fillRect(0, f, clientWidth, clientHeight - f);
    pen.strokeStyle = "rgba(0,0,0,0.3)";
    pen.lineWidth = 1;
    for (let b = -10; b <= 10; b++) {
      pen.beginPath();
      pen.moveTo(clientWidth / 2 + b * clientWidth * 0.07, f);
      pen.lineTo(clientWidth / 2 + b * clientWidth * 0.22, clientHeight);
      pen.stroke();
    }
    pen.strokeStyle = "rgba(255,220,170,0.06)";
    for (let i = 1; i < 5; i++) {
      const y = f + (clientHeight - f) * Math.pow(i / 5, 1.6);
      pen.beginPath();
      pen.moveTo(0, y);
      pen.lineTo(clientWidth, y);
      pen.stroke();
    }
  }
  {
    const x = clientWidth * 0.45;
    pen.strokeStyle = "#0c0c10";
    pen.lineWidth = 1.5;
    pen.beginPath();
    pen.moveTo(x, 0);
    pen.lineTo(x, clientHeight * 0.08);
    pen.stroke();
    pen.fillStyle = "#16181f";
    pen.beginPath();
    pen.moveTo(x - r * 0.7, clientHeight * 0.08 + r * 0.6);
    pen.lineTo(x - r * 0.25, clientHeight * 0.08);
    pen.lineTo(x + r * 0.25, clientHeight * 0.08);
    pen.lineTo(x + r * 0.7, clientHeight * 0.08 + r * 0.6);
    pen.closePath();
    pen.fill();
    pen.save();
    pen.globalCompositeOperation = "screen";
    const gradient = pen.createLinearGradient(0, clientHeight * 0.1, 0, clientHeight);
    gradient.addColorStop(0, "rgba(255,226,170,0.32)");
    gradient.addColorStop(1, "rgba(255,226,170,0.04)");
    pen.fillStyle = gradient;
    pen.beginPath();
    pen.moveTo(x - r * 0.65, clientHeight * 0.08 + r * 0.6);
    pen.lineTo(x + r * 0.65, clientHeight * 0.08 + r * 0.6);
    pen.lineTo(x + clientWidth * 0.42, d + r * 0.5);
    pen.lineTo(x - clientWidth * 0.42, d + r * 0.5);
    pen.closePath();
    pen.fill();
    pen.fillStyle = "#fff3d0";
    pen.beginPath();
    pen.ellipse(x, clientHeight * 0.08 + r * 0.6, r * 0.55, r * 0.12, 0, 0, u * 2);
    pen.fill();
    pen.restore();
  }
  pen.save();
  pen.globalCompositeOperation = "destination-in";
  {
    const gradient = pen.createLinearGradient(0, 0, clientWidth, 0);
    gradient.addColorStop(0, "rgba(0,0,0,0)");
    gradient.addColorStop(0.2, "rgba(0,0,0,1)");
    gradient.addColorStop(0.8, "rgba(0,0,0,1)");
    gradient.addColorStop(1, "rgba(0,0,0,0)");
    pen.fillStyle = gradient;
    pen.fillRect(0, 0, clientWidth, clientHeight);
  }
  {
    const gradient = pen.createLinearGradient(0, 0, 0, clientHeight);
    gradient.addColorStop(0, "rgba(0,0,0,0)");
    gradient.addColorStop(0.22, "rgba(0,0,0,1)");
    gradient.addColorStop(0.82, "rgba(0,0,0,1)");
    gradient.addColorStop(1, "rgba(0,0,0,0)");
    pen.fillStyle = gradient;
    pen.fillRect(0, 0, clientWidth, clientHeight);
  }
  pen.restore();
  const keys = Object.keys(gymBackgrounds);
  if (keys.length >= 3) {
    delete gymBackgrounds[keys[0]];
  }
  return (gymBackgrounds[n] = canvas);
};

SWB.ui.loadDraw = function (e, t) {
  const element = byId(t || "loadCv");
  const devicePixelRatio = Math.min(2, window.devicePixelRatio || 1);
  const clientWidth = element.clientWidth || 240;
  const clientHeight = element.clientHeight || 190;
  if (
    element.width !== Math.round(clientWidth * devicePixelRatio) ||
    element.height !== Math.round(clientHeight * devicePixelRatio)
  ) {
    element.width = Math.round(clientWidth * devicePixelRatio);
    element.height = Math.round(clientHeight * devicePixelRatio);
  }
  const pen = element.getContext("2d");
  pen.setTransform(devicePixelRatio, 0, 0, devicePixelRatio, 0, 0);
  pen.clearRect(0, 0, clientWidth, clientHeight);
  try {
    pen.drawImage(SWB.ui.gymBg(clientWidth, clientHeight, devicePixelRatio), 0, 0, clientWidth, clientHeight);
  } catch (err) {
    SWB.engine.reportIncident("ui.loadDraw.1", err);
  }
  const d = Math.min(clientHeight / 10.5, clientWidth / 10.1);
  const f = clientHeight - d * 0.9;
  const u = clientWidth * 0.3;
  const p = e;
  const c = Math.PI;
  const h = (J, Se, qe) => J + (Se - J) * qe;
  const g = 1150;
  const b = (p % g) / g;
  const y = (J, Se) => (b >= J && b < Se ? Math.sin(((b - J) / (Se - J)) * c) : 0);
  const v = y(0.04, 0.24);
  const A = y(0.42, 0.64);
  const S = Math.sin((p / g) * c * 4) * d * 0.1;
  const P = A * d * 0.35 + v * d * 0.12;
  const x = b >= 0.14 ? (b >= 0.53 ? 0.53 : 0.14) : 0.53 - 1;
  const k = (b - x) * g;
  const L = b >= 0.53 ? 1.4 : 1;
  const R = 0.16 * L * Math.exp(-k / 520) * Math.sin(k / 105);
  const x2 = u + d * 5.1;
  const y2 = 0;
  const D = f - d * 7.9;
  const O = d * 4.3;
  const $ = d * 1.5;
  {
    const gradient = pen.createRadialGradient(clientWidth / 2, f, 0, clientWidth / 2, f, clientWidth * 0.45);
    gradient.addColorStop(0, "rgba(255,236,190,0.16)");
    gradient.addColorStop(1, "rgba(255,236,190,0)");
    pen.fillStyle = gradient;
    pen.beginPath();
    pen.ellipse(clientWidth / 2, f, clientWidth * 0.45, d * 0.9, 0, 0, Math.PI * 2);
    pen.fill();
    pen.fillStyle = "rgba(0,0,0,0.35)";
    pen.beginPath();
    pen.ellipse(u + P * 0.5, f + d * 0.08, d * 1.7, d * 0.22, 0, 0, c * 2);
    pen.fill();
    pen.beginPath();
    pen.ellipse(x2 + Math.sin(R) * O * 0.9, f + d * 0.08, d * 0.9, d * 0.14, 0, 0, c * 2);
    pen.fill();
  }
  pen.save();
  pen.translate(x2, y2);
  pen.rotate(-R);
  const G = D - y2;
  pen.strokeStyle = "#8e97ab";
  pen.lineWidth = Math.max(1, d * 0.07);
  pen.beginPath();
  pen.moveTo(0, 0);
  pen.lineTo(0, G - d * 0.5);
  pen.moveTo(0, G - d * 0.5);
  pen.lineTo(-$ * 0.42, G + d * 0.05);
  pen.moveTo(0, G - d * 0.5);
  pen.lineTo($ * 0.42, G + d * 0.05);
  pen.stroke();
  {
    const gradient = pen.createLinearGradient(-$ / 2, 0, $ / 2, 0);
    gradient.addColorStop(0, "#5a0f12");
    gradient.addColorStop(0.35, "#c4252a");
    gradient.addColorStop(0.55, "#e0453a");
    gradient.addColorStop(1, "#4a0a0d");
    pen.fillStyle = gradient;
    pen.beginPath();
    if (pen.roundRect) {
      pen.roundRect(-$ / 2, G, $, O, $ * 0.32);
    } else {
      pen.rect(-$ / 2, G, $, O);
    }
    pen.fill();
    pen.strokeStyle = "#1a0406";
    pen.lineWidth = Math.max(1.2, d * 0.08);
    pen.stroke();
    pen.fillStyle = "#14161d";
    pen.fillRect(-$ / 2, G + O * 0.38, $, O * 0.2);
    pen.fillStyle = "#f2c14e";
    pen.font = `400 ${Math.round(O * 0.15)}px ${getComputedStyle(document.body).getPropertyValue("--f-display") || "Impact"}, Impact, sans-serif`;
    pen.textAlign = "center";
    pen.textBaseline = "middle";
    pen.fillText("SWB", 0, G + O * 0.485);
    pen.fillStyle = "rgba(255,255,255,0.22)";
    pen.fillRect(-$ * 0.3, G + O * 0.08, $ * 0.1, O * 0.26);
    pen.fillRect(-$ * 0.3, G + O * 0.64, $ * 0.1, O * 0.26);
  }
  pen.restore();
  const point = { x: u + P * 0.4, y: f - d * 3.1 + S };
  const point2 = { x: u + d * 0.65 + P, y: f - d * 5.8 + S };
  const point3 = { x: point2.x + d * 0.22, y: point2.y - d * 0.95 };
  const color = "#eef1f8";
  const X = Math.max(2, d * 0.3);
  const H = (point, point2, point3, color, lineWidth) => {
    pen.strokeStyle = color;
    pen.lineWidth = lineWidth;
    pen.lineCap = "round";
    pen.lineJoin = "round";
    pen.beginPath();
    pen.moveTo(point.x, point.y);
    pen.quadraticCurveTo(point2.x, point2.y, point3.x, point3.y);
    pen.stroke();
  };
  const ae = (point, color, color2) => {
    const ot = d * 0.55;
    const gradient = pen.createRadialGradient(point.x - ot * 0.35, point.y - ot * 0.35, ot * 0.1, point.x, point.y, ot);
    gradient.addColorStop(0, color);
    gradient.addColorStop(1, color2);
    pen.fillStyle = gradient;
    pen.beginPath();
    pen.arc(point.x, point.y, ot, 0, c * 2);
    pen.fill();
    pen.strokeStyle = "#0a0d16";
    pen.lineWidth = Math.max(1, d * 0.08);
    pen.stroke();
    pen.fillStyle = "rgba(255,255,255,0.5)";
    pen.beginPath();
    pen.arc(point.x - ot * 0.32, point.y - ot * 0.32, ot * 0.2, 0, c * 2);
    pen.fill();
  };
  const point4 = { x: point2.x - d * 0.05, y: point2.y + d * 0.35 };
  const re = x2 - $ / 2 - d * 0.5;
  const point5 = { x: point3.x + d * 0.55, y: point3.y + d * 0.75 };
  const Te = { x: point3.x + d * 0.95, y: point3.y + d * 0.35 };
  const Ee = { x: h(point5.x, re + R * d * 2, A), y: h(point5.y, point2.y + d * 0.1, A) };
  const je = { x: h(Te.x, re + R * d * 2, v), y: h(Te.y, point2.y - d * 0.1, v) };
  const Ue = (point, Se) => ({
    x: h(point4.x, point.x, 0.45) - d * 0.15 * (1 - Se),
    y: h(point4.y, point.y, 0.5) + d * 0.9 * (1 - Se),
  });
  const $e = { x: u - d * 1.45, y: f };
  const tt = { x: u + d * 1.4, y: f };
  H(point, { x: h(point.x, $e.x, 0.5) - d * 0.1, y: h(point.y, $e.y, 0.5) + d * 0.15 }, $e, "#b9c2d6", X);
  H(point4, Ue(Ee, A), Ee, "#b9c2d6", X * 0.9);
  ae(Ee, "#4f8dff", "#1c47b0");
  H(point, { x: h(point.x, tt.x, 0.5) + d * 0.55, y: h(point.y, tt.y, 0.5) - d * 0.25 }, tt, color, X);
  H(point, { x: h(point.x, point2.x, 0.5) - d * 0.1, y: h(point.y, point2.y, 0.5) }, point2, color, X * 1.05);
  pen.save();
  pen.translate(point.x, point.y);
  pen.scale(d, d);
  const ht = (point2.x - point.x) / d;
  pen.transform(1, 0, -ht / 2.7, 1, 0, 0);
  pen.lineWidth = 0.09;
  pen.strokeStyle = "#120f1c";
  pen.fillStyle = "#28201f";
  const path = new Path2D("M-.34 .12 L-.71 -2.02 Q-.68 -2.77 -.27 -2.8 L.22 -2.59 Q.74 -2.32 .42 -1.32 L.36 .12Z");
  pen.fill(path);
  pen.stroke(path);
  pen.strokeStyle = "#ffba4a";
  SWB.engine.line(pen, -0.52, -2.46, -0.38, -1.7, -0.14, -0.2);
  pen.fillStyle = "#f84d39";
  pen.fillRect(-0.37, -0.14, 0.86, 0.27);
  pen.restore();
  pen.save();
  pen.translate(point.x, point.y);
  pen.scale(d, d);
  pen.strokeStyle = "#170f1c";
  pen.lineWidth = 0.08;
  pen.fillStyle = "#d2372c";
  const path2 = new Path2D("M-.39 0L.43 0L1.09 .99L.37 1.28L0 .71L-.3 1.25L-.99 1Z");
  pen.fill(path2);
  pen.stroke(path2);
  pen.strokeStyle = "#ffc45d";
  pen.lineWidth = 0.11;
  SWB.engine.line(pen, -0.39, 0.06, 0.42, 0.06);
  SWB.engine.line(pen, 0.43, 0.09, 0.91, 0.94);
  pen.restore();
  for (const J of [$e, tt]) {
    pen.strokeStyle = "#151526";
    pen.lineWidth = 0.47 * d;
    SWB.engine.line(pen, J.x, J.y - 0.2 * d, J.x + 0.44 * d, J.y - 0.09 * d);
    pen.strokeStyle = "#ffb747";
    pen.lineWidth = 0.09 * d;
    SWB.engine.line(pen, J.x - 0.12 * d, f + 0.1 * d, J.x + 0.6 * d, f + 0.1 * d);
  }
  {
    const J = d * 0.95;
    const gradient = pen.createRadialGradient(point3.x - J * 0.3, point3.y - J * 0.35, J * 0.1, point3.x, point3.y, J);
    gradient.addColorStop(0, "#ffffff");
    gradient.addColorStop(1, "#cfd6e6");
    pen.fillStyle = gradient;
    pen.beginPath();
    pen.arc(point3.x, point3.y, J, 0, c * 2);
    pen.fill();
    pen.strokeStyle = "#0a0d16";
    pen.lineWidth = Math.max(1, d * 0.1);
    pen.stroke();
    pen.fillStyle = "#0a0d16";
    pen.beginPath();
    pen.ellipse(point3.x + J * 0.5, point3.y - J * 0.1, J * 0.1, J * 0.16, 0, 0, c * 2);
    pen.fill();
    pen.strokeStyle = "#0a0d16";
    pen.lineWidth = Math.max(1, d * 0.08);
    pen.beginPath();
    pen.moveTo(point3.x + J * 0.28, point3.y - J * 0.4);
    pen.lineTo(point3.x + J * 0.72, point3.y - J * 0.32);
    pen.stroke();
  }
  pen.strokeStyle = "#d43625";
  pen.lineWidth = 0.23 * d;
  SWB.engine.line(pen, point3.x - 0.9 * d, point3.y - 0.32 * d, point3.x + 0.85 * d, point3.y - 0.48 * d);
  SWB.engine.line(pen, point3.x - 0.8 * d, point3.y - 0.32 * d, point3.x - 1.42 * d, point3.y - 0.05 * d);
  H(point4, Ue(je, v), je, color, X * 0.9);
  ae(je, "#6aa2ff", "#2557c8");
  const alpha = Math.max(y(0.12, 0.2), y(0.51, 0.59));
  if (alpha > 0.05) {
    const J = re + d * 0.55;
    const Se = point2.y;
    pen.save();
    pen.globalAlpha = alpha;
    pen.strokeStyle = "#ffd23f";
    pen.lineWidth = Math.max(1, d * 0.1);
    pen.lineCap = "round";
    for (let i = 0; i < 6; i++) {
      const ot = -c * 0.85 + i * c * 0.34;
      const vt = d * 0.55;
      const it = d * (0.9 + alpha * 0.5);
      pen.beginPath();
      pen.moveTo(J + Math.cos(ot) * vt, Se + Math.sin(ot) * vt);
      pen.lineTo(J + Math.cos(ot) * it, Se + Math.sin(ot) * it);
      pen.stroke();
    }
    pen.restore();
  }
};

SWB.ui.welcomeAnim = function () {
  if (SWB.ui.welcomeAnim.on) return;
  SWB.ui.welcomeAnim.on = true;
  let e = -1 / 0;
  let t = 0;
  function s(n) {
    const welcomeEl = byId("welcome");
    if (!welcomeEl || welcomeEl.hidden) {
      SWB.ui.welcomeAnim.on = false;
      return;
    }
    if (!document.hidden && (reducedMotion ? t !== byId("wCv").clientWidth : n - e >= 1000 / 60 - 0.6)) {
      t = byId("wCv").clientWidth;
      e = n;
      try {
        SWB.ui.loadDraw(reducedMotion ? 80 : n, "wCv");
      } catch (err) {
        SWB.engine.reportIncident("welcome", err);
      }
    }
    requestAnimationFrame(s);
  }
  requestAnimationFrame(s);
};

SWB.ui.loadShow = function (e, delay = 900) {
  if (currentNotice?.defer) {
    SWB.ui.holdNotification();
    setTimeout(SWB.ui.nextToast, delay + 100);
  }
  const loadScrEl = byId("loadScr");
  if (loadScrEl) {
    clearTimeout(loadingTimer);
    loadScrEl.hidden = false;
    loadScrEl.classList.remove("out");
    byId("loadMode").textContent = e || "Stickman World Boxing";
    byId("loadTip").textContent = LOADING_TIPS[Math.floor(Math.random() * LOADING_TIPS.length)];
    loadingBar.p = 0;
    SWB.ui.loadTo(100, delay * 0.85);
    loadingTimer = setTimeout(SWB.ui.loadHide, delay);
  }
};

SWB.ui.loadHide = function () {
  const loadScrEl = byId("loadScr");
  if (loadScrEl) {
    loadScrEl.classList.add("out");
    clearTimeout(loadingTimer);
    loadingTimer = setTimeout(() => {
      loadScrEl.hidden = true;
    }, 450);
  }
};

const LOADING_TIPS = [
  "Esquive de justesse : ton coup suivant part comme un éclair.",
  "Esquive parfaite : ton endurance se recharge en entier.",
  "Plus tu esquives, plus tes coups font mal (jusqu’à +40 %).",
  "Le même coup deux fois de suite part plus lentement. Au 3e, il fait moins mal.",
  "Chaque feinte lancée retire un peu de puissance à tes coups.",
  "Danser en plein combat ? Touché = dégâts ×1,5. Mais ton coup suivant fait ×1,3.",
  "Parade : tiens la garde, puis lâche-la pile avant l’impact. 0 dégât et il est déséquilibré.",
  "Tes coups ratés te coupent le souffle : feinte ou garde avant de relancer.",
  "Jab → crochet → jab : un combo peut revenir à sa première zone.",
  "Feinte avancée contre le bot · crochet gauche ↔ direct, crochet droit ↔ uppercut.",
  "En Urbain, 5 esquives d’affilée dans la même vague déclenchent le FLOW.",
  "La STIA t’observe : varie tes coups et ton rythme.",
  "Reste appuyé sans glisser : une garde brève absorbe jusqu’à 63 % des dégâts. Une feinte l’use.",
  "Les fractions de pièce se cumulent à chaque combat. Retrouve tes gains dans Statistiques.",
];

const MODE_LABELS = {
  classic: "Classique",
  ultimate: "Ultime",
  urban: "Urbain",
  vs: "Box to box",
  duel: "Duel",
  boss: "Boss",
  free: "Libre",
};
let loadingTimer = null;
const loadingBar = { p: 0, from: 0, to: 0, t0: 0, dur: 1, raf: 0 };
const gymBackgrounds = {};
