/* Choix et dessin de l'arène, public */

SWB.render.arenaTempCanvas = function (e, width, height) {
  let arenaTempCanvase = arenaTempCanvases[e];
  if (!arenaTempCanvase) {
    arenaTempCanvase = arenaTempCanvases[e] = document.createElement("canvas");
  }
  if (arenaTempCanvase.width !== width || arenaTempCanvase.height !== height) {
    arenaTempCanvase.width = width;
    arenaTempCanvase.height = height;
  }
  return arenaTempCanvase;
};

SWB.render.arenaNoise = function () {
  if (noiseTexture) return noiseTexture;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 128;
  const pen = canvas.getContext("2d");
  const doc = pen.createImageData(128, 128);
  const random = SWB.combat.mulberry32(77);
  for (let a = 0; a < doc.data.length; a += 4) {
    const l = 128 + (random() - 0.5) * 120;
    doc.data[a] = doc.data[a + 1] = doc.data[a + 2] = l;
    doc.data[a + 3] = 255;
  }
  pen.putImageData(doc, 0, 0);
  return (noiseTexture = canvas);
};

SWB.render.arenaPolish = function (canvas, currentArena, viewW, viewH) {
  const a = ARENA_LIGHTING[currentArena];
  if (!a) return;
  const width = canvas.width;
  const height = canvas.height;
  const pen = canvas.getContext("2d");
  const f = a.hz * height;
  pen.save();
  pen.setTransform(1, 0, 0, 1, 0, 0);
  if (a.dof && a.dofOn) {
    const dof = Math.max(2, a.dof);
    const width2 = Math.max(2, Math.round(width / dof));
    const height2 = Math.max(2, Math.round(height / dof));
    const arenaTempCanvas = SWB.render.arenaTempCanvas("s1", width2, height2);
    const pen2 = arenaTempCanvas.getContext("2d");
    pen2.imageSmoothingEnabled = true;
    pen2.clearRect(0, 0, width2, height2);
    pen2.drawImage(canvas, 0, 0, width2, height2);
    const arenaTempCanvas2 = SWB.render.arenaTempCanvas("s2", width, height);
    const pen3 = arenaTempCanvas2.getContext("2d");
    pen3.globalCompositeOperation = "source-over";
    pen3.clearRect(0, 0, width, height);
    pen3.imageSmoothingEnabled = true;
    pen3.drawImage(arenaTempCanvas, 0, 0, width, height);
    const gradient = pen3.createLinearGradient(0, 0, 0, height);
    gradient.addColorStop(0, "rgba(0,0,0,0.55)");
    gradient.addColorStop(Math.max(0, a.hz - 0.06), "rgba(0,0,0,0.35)");
    gradient.addColorStop(Math.min(1, a.hz + 0.02), "rgba(0,0,0,0)");
    gradient.addColorStop(1, "rgba(0,0,0,0)");
    pen3.globalCompositeOperation = "destination-in";
    pen3.fillStyle = gradient;
    pen3.fillRect(0, 0, width, height);
    pen3.globalCompositeOperation = "source-over";
    pen.drawImage(arenaTempCanvas2, 0, 0);
  }
  {
    const gradient = pen.createLinearGradient(0, f - height * 0.14, 0, f + height * 0.07);
    const fog = a.fog;
    const parseInt2 = parseInt(fog.slice(1), 16);
    const h = `${(parseInt2 >> 16) & 255},${(parseInt2 >> 8) & 255},${parseInt2 & 255}`;
    gradient.addColorStop(0, `rgba(${h},0)`);
    gradient.addColorStop(0.72, `rgba(${h},0.1)`);
    gradient.addColorStop(1, `rgba(${h},0)`);
    pen.fillStyle = gradient;
    pen.fillRect(0, f - height * 0.14, width, height * 0.21);
  }
  {
    const [u, p, c, h] = a.L;
    const parseInt2 = parseInt(c.slice(1), 16);
    const b = `${(parseInt2 >> 16) & 255},${(parseInt2 >> 8) & 255},${parseInt2 & 255}`;
    pen.globalCompositeOperation = "screen";
    const gradient = pen.createRadialGradient(u * width, p * height, 0, u * width, p * height, height * 0.6);
    gradient.addColorStop(0, `rgba(${b},${h * 0.4})`);
    gradient.addColorStop(0.4, `rgba(${b},${h * 0.12})`);
    gradient.addColorStop(1, `rgba(${b},0)`);
    pen.fillStyle = gradient;
    pen.fillRect(0, 0, width, height);
    const y = height * 0.62;
    const gradient2 = pen.createRadialGradient(width / 2, y, 0, width / 2, y, width * 0.62);
    gradient2.addColorStop(0, `rgba(${b},${h * 0.45})`);
    gradient2.addColorStop(1, `rgba(${b},0)`);
    pen.save();
    pen.translate(width / 2, y);
    pen.scale(1, 0.32);
    pen.translate(-width / 2, -y);
    pen.fillStyle = gradient2;
    pen.fillRect(0, y - width, width, width * 2);
    pen.restore();
    pen.globalCompositeOperation = "multiply";
    const gradient3 = pen.createRadialGradient(width / 2, height * 0.6, 0, width / 2, height * 0.6, width * 0.2);
    gradient3.addColorStop(0, "rgba(0,0,0,0.45)");
    gradient3.addColorStop(1, "rgba(0,0,0,0)");
    pen.save();
    pen.translate(width / 2, height * 0.6);
    pen.scale(1, 0.18);
    pen.translate(-width / 2, -height * 0.6);
    pen.fillStyle = gradient3;
    pen.fillRect(0, height * 0.6 - width * 0.3, width, width * 0.6);
    pen.restore();
  }
  if (a.bl >= 0.6) {
    const width2 = Math.max(2, Math.round(width / 8));
    const height2 = Math.max(2, Math.round(height / 8));
    const arenaTempCanvas = SWB.render.arenaTempCanvas("b1", width2, height2);
    const pen2 = arenaTempCanvas.getContext("2d");
    pen2.globalCompositeOperation = "source-over";
    pen2.imageSmoothingEnabled = true;
    pen2.clearRect(0, 0, width2, height2);
    pen2.drawImage(canvas, 0, 0, width2, height2);
    pen2.globalCompositeOperation = "multiply";
    pen2.drawImage(arenaTempCanvas, 0, 0);
    pen2.drawImage(arenaTempCanvas, 0, 0);
    pen2.drawImage(arenaTempCanvas, 0, 0);
    pen2.globalCompositeOperation = "source-over";
    const arenaTempCanvas2 = SWB.render.arenaTempCanvas("b2", Math.max(2, width2 >> 1), Math.max(2, height2 >> 1));
    const pen3 = arenaTempCanvas2.getContext("2d");
    pen3.imageSmoothingEnabled = true;
    pen3.clearRect(0, 0, arenaTempCanvas2.width, arenaTempCanvas2.height);
    pen3.drawImage(arenaTempCanvas, 0, 0, arenaTempCanvas2.width, arenaTempCanvas2.height);
    pen.globalCompositeOperation = "screen";
    pen.globalAlpha = a.bl * 0.55;
    pen.imageSmoothingEnabled = true;
    pen.drawImage(arenaTempCanvas2, 0, 0, width, height);
    pen.drawImage(arenaTempCanvas, 0, 0, width, height);
    pen.globalAlpha = 1;
  }
  {
    pen.globalCompositeOperation = "soft-light";
    const gradient = pen.createLinearGradient(0, 0, 0, height);
    gradient.addColorStop(0, "rgba(128,128,128,0)");
    gradient.addColorStop(0.6, "rgba(128,128,128,0)");
    gradient.addColorStop(1, a.g[0]);
    pen.globalAlpha = 0.3;
    pen.fillStyle = gradient;
    pen.fillRect(0, 0, width, height);
    pen.globalAlpha = 1;
    pen.globalCompositeOperation = "multiply";
    const gradient2 = pen.createRadialGradient(
      width / 2,
      height * 0.58,
      Math.min(width, height) * 0.3,
      width / 2,
      height * 0.58,
      Math.max(width, height) * 0.75,
    );
    gradient2.addColorStop(0, "rgba(255,255,255,0)");
    gradient2.addColorStop(1, a.g[0]);
    pen.globalAlpha = 0.3;
    pen.fillStyle = gradient2;
    pen.fillRect(0, 0, width, height);
    pen.globalAlpha = 1;
  }
  pen.globalCompositeOperation = "overlay";
  pen.globalAlpha = 0.07;
  pen.fillStyle = pen.createPattern(SWB.render.arenaNoise(), "repeat");
  pen.fillRect(0, 0, width, height);
  pen.globalAlpha = 1;
  pen.globalCompositeOperation = "source-over";
  pen.restore();
};

SWB.render.arenaCanvas = function (currentArena) {
  const devicePixelRatio = Math.min(maxDpr, window.devicePixelRatio || 1);
  const s =
    currentArena +
    ":" +
    Math.round(viewW) +
    "x" +
    Math.round(viewH) +
    ":" +
    devicePixelRatio +
    (currentArena === "ar-elo"
      ? ":" +
        SWB.network.rankOf(typeof displayElo == "function" ? displayElo() : 1000).name +
        ":" +
        statueLevelSum(SWB.progress.statueState())
      : "");
  if (arenaCache[s]) return arenaCache[s];
  const canvas = document.createElement("canvas");
  canvas.width = Math.max(1, viewW * devicePixelRatio);
  canvas.height = Math.max(1, viewH * devicePixelRatio);
  const pen = canvas.getContext("2d");
  pen.setTransform(devicePixelRatio, 0, 0, devicePixelRatio, 0, 0);
  try {
    ARENAS[currentArena].draw(pen, viewW, viewH, true);
  } catch (err) {
    SWB.engine.reportIncident("render.arenaCanvas.1", err);
  }
  try {
    SWB.render.arenaPolish(canvas, currentArena, viewW, viewH);
  } catch (err) {
    SWB.engine.reportIncident("render.arenaCanvas.2", err);
  }
  for (const key of Object.keys(arenaCache)) {
    if (key.startsWith(currentArena + ":")) {
      delete arenaCache[key];
    }
  }
  return (arenaCache[s] = canvas);
};

SWB.render.currentArena = function () {
  return game.arena && ARENAS[game.arena] ? game.arena : null;
};

/* qualité Faible : la salle entière tient dans une seule image, refaite seulement quand il le faut */
SWB.render.arenaPosed = function (currentArena, rankIndex) {
  const sharp = Math.min(maxDpr, window.devicePixelRatio || 1);
  /* le panneau TABLE du Colisée : repeint une fois, quand son volet a fini de tomber entre deux adversaires */
  const table = currentArena === "ar-colisee" && rankIndex < 0 ? tableFlipState() : null;
  const flip = table && (table.a > FLIP_MS ? table.to : table.from);
  const key = [currentArena, rankIndex, viewW, viewH, sharp, flip, !!game.tuto, isFontReady("20px Anton")].join("/");
  if (posedArena.key === key) return posedArena.cv;
  const canvas = posedArena.cv || (posedArena.cv = document.createElement("canvas"));
  /* exactement les points de l'écran : le poser n'est qu'une copie */
  canvas.width = ringCanvas.width;
  canvas.height = ringCanvas.height;
  const pen = canvas.getContext("2d");
  pen.scale(sharp, sharp);
  if (rankIndex >= 0) {
    SWB.ui.stageShowcase(pen, viewW, viewH, rankIndex, 1300);
  } else {
    pen.drawImage(SWB.render.arenaCanvas(currentArena), 0, 0, viewW, viewH);
    pen.save();
    try {
      ARENAS[currentArena].anim?.(pen, viewW, viewH, 900);
    } catch (err) {
      SWB.engine.reportIncident("render.arenaPosed.1", err);
    }
    pen.restore();
    SWB.render.arenaShade(pen);
  }
  posedArena.key = key;
  return canvas;
};

SWB.render.drawArena = function (currentArena) {
  const rankIndex = SWB.ui.circuitShowcase();
  if (!detail().live) {
    const posed = SWB.render.arenaPosed(currentArena, rankIndex);
    const sharp = SWB.engine.resize.dpr;
    ctx.drawImage(posed, 0, 0, posed.width / sharp, posed.height / sharp);
    return;
  }
  if (rankIndex >= 0) {
    SWB.ui.stageShowcase(ctx, viewW, viewH, rankIndex, game.vt);
    return;
  }
  ctx.drawImage(SWB.render.arenaCanvas(currentArena), 0, 0, viewW, viewH);
  const s = ARENAS[currentArena];
  if (s.anim) {
    ctx.save();
    try {
      s.anim(ctx, viewW, viewH, game.vt);
    } catch (err) {
      SWB.engine.reportIncident("render.drawArena.1", err);
    }
    ctx.restore();
  }
  SWB.render.arenaShade(ctx);
};

/* les bords s'assombrissent, pour garder l'œil sur les boxeurs : un voile flou, peint une fois en petit */
SWB.render.arenaShade = function (pen) {
  const key = viewW + "/" + viewH;
  if (arenaVeil.key !== key) {
    arenaVeil.key = key;
    arenaVeil.cv ||= document.createElement("canvas");
    arenaVeil.cv.width = Math.ceil(viewW / 4);
    arenaVeil.cv.height = Math.ceil(viewH / 4);
    const veil = arenaVeil.cv.getContext("2d");
    const middle = [arenaVeil.cv.width / 2, arenaVeil.cv.height * 0.6];
    const gradient = veil.createRadialGradient(
      ...middle,
      Math.min(viewW, viewH) * 0.0875,
      ...middle,
      Math.max(viewW, viewH) * 0.2,
    );
    gradient.addColorStop(0, "rgba(0,0,0,0)");
    gradient.addColorStop(1, "rgba(0,0,0,0.35)");
    veil.fillStyle = gradient;
    veil.fillRect(0, 0, arenaVeil.cv.width, arenaVeil.cv.height);
  }
  pen.drawImage(arenaVeil.cv, 0, 0, viewW, viewH);
};

SWB.render.ringLive = function () {
  if (game.game === "ultimate" && game.mode !== "menu" && game.speed > 2) {
    const ratio = clamp((game.speed - 2) / 3, 0, 1);
    const gradient = ctx.createRadialGradient(
      viewW / 2,
      viewH * 0.55,
      Math.min(viewW, viewH) * 0.3,
      viewW / 2,
      viewH * 0.55,
      Math.max(viewW, viewH) * 0.75,
    );
    gradient.addColorStop(0, "rgba(214,50,42,0)");
    gradient.addColorStop(1, `rgba(214,50,42,${0.35 * ratio})`);
    ctx.fillStyle = gradient;
    ctx.fillRect(0, 0, viewW, viewH);
  }
};

SWB.render.crowdMood = function () {
  if (game.mode === "over" || game.mode === "chance") {
    const fight = game.vs;
    return fight && fight.tom ? "mock" : fight && fight.botHp <= 0 ? "cheer" : game.hp <= 0 ? "ooh" : "cheer";
  }
  return game.mode === "play" && game.t - (game.lastLandT || -1e9) < 500 ? "ooh" : "idle";
};

/* Le public : toutes ses poses sont peintes d'avance, avant le gong. Pendant le combat on ne fait que passer de l'une à
   l'autre. Chaque pose : [humeur, instant]. */
const CROWD_POSES = { idle: [0, 1400], ooh: [0], cheer: [0, 260, 520] };

SWB.render.drawCrowdCached = function (pen, list, s) {
  if (!list || !list.length) return;
  let n = crowdCache.get(s);
  const sharp = Math.min(detail().fine ? 2 : 1.5, maxDpr, window.devicePixelRatio || 1);
  if (!n || n.sharp !== sharp || n.list !== list || n.W !== viewW || n.H !== viewH) {
    n = SWB.render.paintCrowd(list, sharp, n);
    crowdCache.set(s, n);
  }
  const mood = SWB.render.crowdMood();
  const poses = n.poses[mood === "mock" ? "cheer" : mood];
  const beat = reducedMotion || !detail().live ? 1200 : mood === "idle" ? 700 : 130;
  pen.drawImage(poses[Math.floor(game.vt / beat) % poses.length], 0, n.y0, viewW, n.y1 - n.y0);
};

SWB.render.paintCrowd = function (list, sharp, old) {
  let top = Infinity;
  let bottom = -Infinity;
  for (const u of list) {
    top = Math.min(top, u.y - u.r * 2.2);
    bottom = Math.max(bottom, u.y + u.r * 2.6);
  }
  top = Math.max(0, Math.floor(top));
  bottom = Math.min(viewH, Math.ceil(bottom));
  const poses = {};
  for (const [mood, times] of Object.entries(CROWD_POSES)) {
    poses[mood] = times.map((time, k) => {
      const canvas = old?.poses[mood][k] || document.createElement("canvas");
      canvas.width = Math.max(1, Math.round(viewW * sharp));
      canvas.height = Math.max(1, Math.round((bottom - top) * sharp));
      const pen = canvas.getContext("2d");
      pen.setTransform(sharp, 0, 0, sharp, 0, -top * sharp);
      SWB.render.drawCrowdFaces(pen, list, mood, time);
      return canvas;
    });
  }
  return { sharp, list, poses, W: viewW, H: viewH, y0: top, y1: bottom };
};

SWB.render.drawCrowdFaces = function (pen, list, mood, n) {
  for (const a of list) {
    const l = a.r;
    const r = mood === "cheer";
    const d = r ? Math.abs(Math.sin(n / (170 + a.sd * 90) + a.ph)) * l * 0.6 : Math.sin(n / 900 + a.ph) * l * 0.08;
    const x = a.x;
    const y = a.y - d;
    pen.globalAlpha = a.a;
    pen.save();
    pen.translate(x, y);
    pen.scale(l, l);
    pen.lineCap = "round";
    pen.lineJoin = "round";
    pen.strokeStyle = "#0a0c1a";
    pen.lineWidth = 0.2;
    pen.fillStyle = a.sh;
    pen.beginPath();
    pen.moveTo(-1.17, 1.76);
    pen.quadraticCurveTo(-1, 0.52, 0, 0.62);
    pen.quadraticCurveTo(1, 0.52, 1.17, 1.76);
    pen.fill();
    pen.stroke();
    if (r && a.sd > 0.35) {
      pen.strokeStyle = a.sh;
      pen.lineWidth = 0.36;
      for (const side of [-1, 1]) {
        pen.beginPath();
        pen.moveTo(0.68 * side, 1.2);
        pen.lineTo(1.24 * side, 0.5);
        pen.lineTo(side * (1.15 + 0.18 * Math.sin(n / 145 + a.ph)), -0.8);
        pen.stroke();
      }
    }
    pen.fillStyle = a.sd < 0.38 ? "#d8e2fa" : a.sk;
    pen.strokeStyle = "#0a0c1a";
    pen.lineWidth = 0.21;
    pen.beginPath();
    pen.arc(0, 0, 0.87, 0, Math.PI * 2);
    pen.fill();
    pen.stroke();
    if (a.hair < 3) {
      pen.fillStyle = a.hair === 0 ? a.sh : a.hc;
      pen.beginPath();
      pen.arc(0, -0.18, 0.92, Math.PI, 2 * Math.PI);
      pen.fill();
      if (a.hair === 0) {
        pen.fillRect(-0.93, -0.35, 2.14, 0.24);
      }
    }
    pen.fillStyle = "#0a0c1a";
    if (a.sd > 0.83) pen.fillRect(-0.83, -0.12, 1.66, 0.35);
    else for (const side of [-1, 1]) pen.fillRect(0.31 * side - 0.105, -0.05, 0.21, 0.27);
    if (r || mood === "ooh") {
      pen.beginPath();
      pen.arc(0, 0.51, 0.18, 0, Math.PI * 2);
      pen.fill();
    }
    pen.restore();
  }
  pen.globalAlpha = 1;
};

const arenaCache = {};

const ARENA_LIGHTING = {
  "ar-ring": {
    hz: 0.5,
    L: [0.5, 0.05, "#fff1d0", 0.25],
    fog: "#3a4a78",
    g: ["#0b1030", "#ffe6c0"],
    bl: 0.55,
    dof: 2.2,
  },
  "ar-elo": { hz: 0.5, L: [0.5, 0.05, "#fff1e0", 0.22], fog: "#2a3148", g: ["#06070c", "#ffefd8"], bl: 0.45, dof: 2 },
  "ar-boss": { hz: 0.5, L: [0.5, 0.4, "#ff8a4a", 0.4], fog: "#5a2014", g: ["#0a0303", "#ffc890"], bl: 0.6, dof: 2.2 },
  "ar-hemo": { hz: 0.5, L: [0.5, 0.3, "#ff2a3a", 0.45], fog: "#3a0008", g: ["#050001", "#ffb0b8"], bl: 0.6, dof: 2.2 },
  "ar-colisee": {
    hz: 0.56,
    L: [0.5, 0, "#dfe6ff", 0.3],
    fog: "#5a4440",
    g: ["#0a0608", "#ffe0b8"],
    bl: 0.65,
    dof: 2.4,
  },
};

const arenaTempCanvases = {};
let noiseTexture = null;
const crowdCache = new Map();

const posedArena = { key: "", cv: null };
const arenaVeil = { key: "", cv: null };
