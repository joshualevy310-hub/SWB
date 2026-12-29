/* Taille de l'écran, qualité graphique et mesure de fluidité */

SWB.engine.changeDensityControl = function (value) {
  maxDpr = clamp(value, QUALITIES[quality].floor, QUALITIES[quality].dpr);
  SWB.engine.keepSharpness();
  try {
    SWB.engine.resize();
  } catch (err) {
    SWB.engine.reportIncident("resize33", err);
  }
};

/* au début de chaque combat : un cran de netteté en plus si le précédent était parfaitement fluide */
SWB.engine.perfStartControl = function () {
  const ready = perf.ready && maxDpr < QUALITIES[quality].dpr && window.devicePixelRatio > maxDpr;
  Object.assign(perf, { ema: 16.7, n: 0, stable: 0, ready: false, slow: 0 });
  if (ready) {
    SWB.engine.changeDensityControl(maxDpr + 0.25);
  }
};

/* pendant le combat : si ça rame une seconde, on allège, du moins visible au plus visible */
SWB.engine.perfTick = function (e) {
  if (game.mode !== "play" || game.paused || document.hidden || e <= 0 || e > 200) {
    perf.n = perf.slow = perf.stable = 0;
    perf.ema = 16.7;
    return;
  }
  const t = perf;
  t.ema += 0.05 * (Math.min(50, e) - t.ema);
  t.n++;
  t.stable = t.ema < 18.5 ? t.stable + e : 0;
  t.slow = t.ema > 20 ? t.slow + e : 0;
  if (t.stable >= 12000) {
    t.ready = true;
  }
  if (t.slow > 500) {
    t.ready = false;
  }
  /* cadence de 30 images par seconde, bien régulière : lent, ou bridé par l'économie d'énergie ? */
  t.even += 0.05 * ((Math.abs(e - 33.3) < 3 ? 1 : 0) - t.even);
  if (t.capped) {
    if (t.even < 0.3) t.capped = false;
    return;
  }
  if (t.n <= 45 || t.slow < 1000) return;
  if (t.even > 0.9) {
    /* on essaie une image bien plus légère : si rien ne change, c'est bridé, et on rend la netteté */
    if (t.probe) {
      t.capped = true;
      SWB.engine.changeDensityControl(t.probe);
      t.probe = 0;
    } else {
      t.probe = maxDpr;
      SWB.engine.changeDensityControl(QUALITIES[quality].floor);
    }
    t.slow = t.stable = t.n = 0;
    return;
  }
  t.probe = 0;
  const sharp = Math.min(maxDpr, window.devicePixelRatio || 1);
  if (SWB.tools.recordSlower()) {
    /* quand on filme, c'est d'abord la vidéo qui passe de 60 à 30 images par seconde */
  } else if (sharp > QUALITIES[quality].floor + 0.01) {
    SWB.engine.changeDensityControl(sharp - (t.ema > 33 ? 0.5 : 0.25));
  } else if (!t.light) {
    t.light = true;
    SWB.engine.applyQuality();
  } else return;
  t.slow = t.stable = t.n = 0;
  t.ema = 16.7;
};

SWB.engine.resize = function () {
  const box = ringCanvas.getBoundingClientRect();
  const devicePixelRatio = Math.min(maxDpr, window.devicePixelRatio || 1);
  viewW = Math.max(1, box.width);
  viewH = Math.max(1, box.height);
  /* taille paire : c'est ce que demandent les encodeurs vidéo, et le replay filme cet écran tel quel */
  ringCanvas.width = Math.max(2, 2 * Math.floor((viewW * devicePixelRatio) / 2 + 0.05));
  ringCanvas.height = Math.max(2, 2 * Math.floor((viewH * devicePixelRatio) / 2 + 0.05));
  ctx.setTransform(devicePixelRatio, 0, 0, devicePixelRatio, 0, 0);
  crowd = [];
  let s = 7;
  const n = () => (s = (s * 16807) % 2147483647) / 2147483647;
  const a = ["#f1d3b3", "#e0b48c", "#c68e5f", "#8d5a3b", "#5c3a26", "#f6e0c8"];
  const l = ["#1b1b1f", "#4a2e1a", "#7a4a22", "#c9a35a", "#d8d8d8", "#8a2a1a"];
  const r = ["#d6322a", "#2f6fd6", "#f2c14e", "#3fbf6a", "#ffffff", "#7a4ae0", "#ff8a1a", "#22262e"];
  for (let i = 0; i < 6; i++) {
    const f = viewH * (0.07 + i * 0.068);
    const u = Math.max(3.5, Math.min(viewW, viewH) * (0.011 + i * 0.0028));
    const p = u * QUALITIES[quality].crowd;
    for (let c = (i % 2 ? p / 2 : 0) + n() * u; c < viewW + u; c += p * (0.85 + n() * 0.35))
      crowd.push({
        x: c,
        y: f + (n() - 0.5) * u * 0.6,
        r: u,
        row: i,
        a: 0.55 + i * 0.08,
        ph: n() * 6,
        sk: a[Math.floor(n() * a.length)],
        hc: l[Math.floor(n() * l.length)],
        sh: r[Math.floor(n() * r.length)],
        hair: Math.floor(n() * 4),
        sd: n(),
      });
  }
  streetLayer = null;
  SWB.engine.resize.dpr = devicePixelRatio;
};

SWB.engine.buildStreet = function (dpr) {
  const canvas = document.createElement("canvas");
  const s = viewW / 400;
  const n = viewH / 800;
  canvas.width = viewW * dpr;
  canvas.height = viewH * dpr;
  const pen = canvas.getContext("2d");
  pen.scale(dpr * s, dpr * n);
  let l = 301;
  const r = () => (l = (l * 16807) % 2147483647) / 2147483647;
  const d = (x, y, width, height, color) => {
    pen.fillStyle = color;
    pen.fillRect(x, y, width, height);
  };
  const f = (h, g, ...list) => {
    let gradient = pen.createLinearGradient(0, h, 0, g);
    list.forEach((v, index) => gradient.addColorStop(index / (list.length - 1), v));
    return gradient;
  };
  function u(color, lineWidth, ...b) {
    pen.beginPath();
    for (let y = 0; y < b.length; y += 2) pen.lineTo(b[y], b[y + 1]);
    pen.strokeStyle = color;
    pen.lineWidth = lineWidth;
    pen.stroke();
  }
  function p(h, g, b, color) {
    let gradient = pen.createRadialGradient(h, g, 0, h, g, b);
    gradient.addColorStop(0, color);
    gradient.addColorStop(1, color.slice(0, 7) + "00");
    d(h - b, g - b, b * 2, b * 2, gradient);
  }
  const c = Math.min(4, Math.floor((game.wave || 1) / 5));
  d(0, 0, 400, 800, f(0, 445, "#080c1a", "#322345", "#cb5c51", "#ffbd76"));
  p(263, 238, 115, "#ffb157aa");
  for (let i = 0; i < 80; i++) d(r() * 400, 40 + r() * 190, 1, 1, "#ffddbdaa");
  for (let i = 0; i < 3; i++)
    for (let g = -5; g < 400;) {
      const b = 17 + r() * 39;
      const y = 126 + i * 63 + r() * 103;
      d(g, y, b, 460 - y, ["#473453", "#2e243e", "#1a192c"][i]);
      d(g + b * 0.16, y - 9, b * 0.37, 10, "#2c233f");
      if (r() < 0.4) {
        d(g + 5, y - 37, 1, 37, "#1a192c");
        d(g + 4, y - 39, 3, 2, "#ff6732");
      }
      for (let v = g + 4; v < g + b - 4; v += 7)
        for (let A = y + 7; A < 410; A += 11) {
          if (r() < 0.38) {
            d(v, A, 3, 5, r() < 0.25 ? "#7fb0bb80" : "#ffb66c80");
          }
        }
      g += b + 1;
    }
  for (let h of [0, 1]) {
    pen.save();
    if (h) {
      pen.translate(400, 0);
      pen.scale(-1, 1);
    }
    d(0, 0, 67, 448, "#141322");
    for (let b = 42; b < 385; b += 52) {
      for (let y = 8; y < 60; y += 24) d(y, b, 14, 24, r() < 0.5 ? "#fd935d77" : "#292439");
      d(0, b + 27, 76, 5, "#080c16");
      u("#090b15", 2, 0, b + 12, 76, b + 12, 76, b + 29);
      for (let y = 0; y < 74; y += 7) d(y, b + 12, 1, 16, "#080915");
      u("#090b15", 4, 18, b + 28, 60, b + 79);
    }
    d(57, 92, 24, 124, "#090d18");
    let color = h ? "#52e1de" : "#ff5949";
    p(68, 155, 90, color + "44");
    d(61, 95, 2, 118, color);
    pen.fillStyle = color;
    pen.font = "bold 14px sans-serif";
    [...(h ? "NIGHT" : "FIGHT")].forEach((b, index) => pen.fillText(b, 66, 117 + 21 * index));
    pen.restore();
  }
  for (let i = 0; i < 3; i++) {
    pen.beginPath();
    pen.moveTo(0, 20 + i * 16);
    pen.quadraticCurveTo(195, 167 + i * 7, 400, 31 + i * 25);
    pen.strokeStyle = "#120e1c";
    pen.lineWidth = 2;
    pen.stroke();
  }
  d(0, 328, 400, 143, f(328, 460, "#242334", "#0e101c"));
  for (let h = -150; h < 560; h += 15) {
    u("#54495e70", 1, h, 328, h + 129, 457);
    u("#54495e70", 1, h, 328, h - 129, 457);
  }
  for (let h = 0; h < 410; h += 99) d(h, 325, 4, 138, "#0a0a13");
  d(0, 324, 400, 4, "#191727");
  pen.save();
  pen.translate(199, 226);
  pen.globalAlpha = 0.72;
  pen.transform(0.86, -0.1, -0.19, 0.86, 0, 0);
  pen.textAlign = "center";
  pen.font = "italic 1000 63px sans-serif";
  pen.strokeStyle = "#181321";
  pen.lineWidth = 10;
  pen.strokeText("SWB", 0, 0);
  pen.fillStyle = "#ff4932";
  pen.fillText("SWB", 0, 4);
  pen.fillStyle = "#ffe0a2";
  pen.fillText("SWB", 0, 0);
  u("#ffd69a", 3, -78, 14, 82, 8, -14, 22);
  pen.restore();
  for (let i = 0; i < c * 10; i++) {
    const g = r() * 400;
    const b = 398 - r() * 42;
    pen.fillStyle = "#090c17";
    pen.beginPath();
    pen.arc(g, b, 7, 0, 7);
    pen.fill();
    d(g - 9, b + 6, 18, 55, "#090c17");
    if (i % 3 === 0) {
      u("#0c0c18", 5, g, b + 14, g + 12, b - 8);
      d(g + 10, b - 12, 5, 8, "#9bfbff");
      p(g + 12, b - 9, 15, "#72ddff88");
    }
  }
  d(0, 432, 400, 32, "#1c1c2a");
  d(0, 431, 400, 3, "#765261");
  for (let h = 0; h < 400; h += 49) d(h, 440, 29, 5, "#b1764c");
  d(0, 461, 400, 339, f(461, 800, "#403446", "#222637", "#111322"));
  for (let i = 0; i < 3300; i++) {
    let g = r() * 400;
    let b = r() * 338;
    d(g, 461 + b, 1 + r() * 4, 1, r() < 0.5 ? "#fff5cd10" : "#070a1f33");
    if (i % 4 === 0) {
      d((i % 8 ? 350 : 40) + r() * 60 - 30, 462 + b, 3 + r() * 31, 1, i % 8 ? "#58e2ec33" : "#ff713244");
    }
  }
  for (let i = 0; i < 4; i++) {
    const g = 475 + i * 83;
    d(198 - i * 2, g, 4 + i * 3, 27 + i * 8, "#ffdaa428");
  }
  for (let i = 0; i < 14; i++) {
    let g = r() * 400;
    let b = 480 + r() * 300;
    u("#0c122377", 1, g, b, g + 14, b + 3, g + 18, b + 12, g + 56, b + 16);
  }
  for (let h of [19, 381]) {
    let color = h < 100 ? "#ff6439" : "#4de1f1";
    p(h, 442, 90 + c * 12, color + "57");
    d(h - 13, 435, 26, 4, color);
  }
  canvas.phase49 = c;
  return canvas;
};

SWB.engine.fitScreen = function () {
  if (window.matchMedia("(display-mode: standalone)").matches || navigator.standalone) {
    const innerHeight = Math.max(window.innerHeight, document.documentElement.clientHeight);
    const s = innerHeight >= window.innerWidth;
    const width = s ? Math.max(screen.width, screen.height) : Math.min(screen.width, screen.height);
    const a = width > innerHeight && width - innerHeight <= 140 ? width : innerHeight;
    document.documentElement.style.setProperty("--app-h", Math.round(a) + "px");
    document.documentElement.classList.add("standalone");
    window.scrollTo(0, 0);
    return;
  }
  const visualViewport = (window.visualViewport && window.visualViewport.height) || window.innerHeight;
  document.documentElement.style.setProperty("--app-h", Math.round(visualViewport) + "px");
  window.scrollTo(0, 0);
};

let crowd = [];
const perf = { ema: 16.7, n: 0, stable: 0, ready: false, slow: 0, light: false, even: 0, probe: 0, capped: false };
