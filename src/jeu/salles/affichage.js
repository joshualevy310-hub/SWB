/* Assemble et garde en mémoire les couches d'une salle */

/* ---- assemblage ---- */

/* tant que la police n'est pas chargée, on redessinera les textes */
const readyFonts = new Set();

const isFontReady = (o) =>
  readyFonts.has(o) || (document.fonts?.check ? document.fonts.check(o) && !!readyFonts.add(o) : true);
const haloCache = new Map();
const hallLayerCache = new Map();

/* halo prêt à poser : une petite image, jamais recalculée */
const haloSprite = (c) => {
  if (!haloCache.has(c)) {
    const canvas = document.createElement("canvas");
    canvas.width = canvas.height = 64;
    const pen = canvas.getContext("2d");
    const gradient = pen.createRadialGradient(32, 32, 0, 32, 32, 32);
    gradient.addColorStop(0, c + "cc");
    gradient.addColorStop(0.4, c + "4d");
    gradient.addColorStop(1, c + "00");
    pen.fillStyle = gradient;
    pen.fillRect(0, 0, 64, 64);
    haloCache.set(c, canvas);
  }
  return haloCache.get(c);
};

/* n : vrai = sans nom, nombre = hauteur du nom à l'écran */
const hallFrame = function (pen, width, height, circuitShowcase, n) {
  const k = (height * 0.565) / HALL_FLOOR_Y;
  const sy = Math.min(196, Math.max(128, (n > 1 ? n : 0) / k));
  return {
    d: pen,
    k,
    hw: width / 2 / k,
    bot: height / k,
    sy,
    nm: n !== true,
    name: HALL_NAMES[circuitShowcase][0].toUpperCase(),
    win: { x: -46, y: sy + 26, w: 92, h: 40 },
    rnd: decor.rnd(6200 + circuitShowcase * 31),
    spr(x, y, r, c, a = 1) {
      const globalAlpha = pen.globalAlpha;
      pen.globalAlpha = globalAlpha * a;
      pen.drawImage(haloSprite(c), x - r, y - r, 2 * r, 2 * r);
      pen.globalAlpha = globalAlpha;
    },
  };
};

/* netteté : la carte de boxeur est déjà en pleine définition, inutile de la doubler */
const hallSharpness = (cardWidth, cardHeight) =>
  cardWidth * cardHeight > 1000000 ? 1 : Math.min(2, window.devicePixelRatio || 1);

/* le sol de la salle, autour du ring */
const drawHallFloor = function (circle, V, out) {
  circle.r(-V.hw, 479, 2 * V.hw, V.bot - 479, circle.v(479, V.bot, out[0], out[1]));
  for (let k = -14; k <= 14; k++) {
    if (Math.abs(k) > 2) {
      circle.l(out[2], 1.6, [...projectFloor(k * 64, 1), ...projectFloor(k * 64, 2.7)]);
    }
  }
  for (let f = 1.12; f < 2.7; f *= 1.2)
    circle.l(out[2], 1.2 * f, [-V.hw, projectFloor(0, f)[1], V.hw, projectFloor(0, f)[1]]);
};

const hallLayers = function (viewW, viewH, circuitShowcase, n) {
  const hallSharpness2 = hallSharpness(viewW, viewH);
  const key = [
    Math.round(viewW),
    Math.round(viewH),
    circuitShowcase,
    hallSharpness2,
    n,
    isFontReady("20px Anton"),
  ].join("/");
  if (hallLayerCache.has(key)) return hallLayerCache.get(key);
  const mk = () => {
    const canvas = document.createElement("canvas");
    canvas.width = Math.ceil(viewW * hallSharpness2);
    canvas.height = Math.ceil(viewH * hallSharpness2);
    const pen = canvas.getContext("2d");
    return [canvas, pen];
  };
  const [c0, d0] = mk();
  const [c1, d1] = mk();
  const hall = HALLS[circuitShowcase];
  const go = (pen, fn) => {
    const hallFrame2 = hallFrame(pen, viewW, viewH, circuitShowcase, n);
    pen.setTransform(
      hallSharpness2 * hallFrame2.k,
      0,
      0,
      hallSharpness2 * hallFrame2.k,
      (hallSharpness2 * viewW) / 2,
      0,
    );
    fn(createPen(pen), hallFrame2);
  };
  go(d0, (circle, V) => {
    circle.r(-V.hw, 0, 2 * V.hw, V.bot, hall.floor || "#0c0f18");
    hall.back(circle, V);
    drawHallFloor(circle, V, hall.out);
    return hall.dark && hall.dark(circle, V);
  });
  go(d1, (T, V) => {
    drawHallRing(T, V, hall.ring);
    if (hall.dark) {
      d1.save();
      d1.globalCompositeOperation = "source-atop";
      hall.dark(T, V);
      d1.restore();
    }
  });
  /* la couche du ring commence sous les spectateurs : on ne garde que ce qui sert */
  const y = Math.floor(((viewH * 0.565) / HALL_FLOOR_Y) * 292 * hallSharpness2);
  const cut = document.createElement("canvas");
  let h1 = 0;
  cut.width = c1.width;
  cut.height = c1.height - y;
  h1 = c1.height - y;
  cut.getContext("2d").drawImage(c1, 0, -y);
  c1.width = c1.height = 0;
  const r = { bg: c0, ring: cut, y: y / hallSharpness2, h: h1 / hallSharpness2 };
  if (hallLayerCache.size >= 3) {
    /* la mémoire d'une salle quittée est rendue tout de suite */
    const [k, o] = hallLayerCache.entries().next().value;
    hallLayerCache.delete(k);
    o.bg.width = o.bg.height = o.ring.width = o.ring.height = 0;
  }
  hallLayerCache.set(key, r);
  return r;
};

/* une image de la salle à l'instant t */
const paintHall = function (pen, hallLayers, width, height, circuitShowcase, n, t) {
  const hall = HALLS[circuitShowcase];
  pen.drawImage(hallLayers.bg, 0, 0, width, height);
  /* crayon et repère gardés d'une image à l'autre */
  if (hallLayers.d !== pen) {
    hallLayers.d = pen;
    hallLayers.V = hallFrame(pen, width, height, circuitShowcase, n);
    hallLayers.T = createPen(pen);
  }
  const { V, T } = hallLayers;
  const go = (fn) => {
    pen.save();
    pen.translate(width / 2, 0);
    pen.scale(V.k, V.k);
    pen.lineJoin = pen.lineCap = "round";
    fn.call(hall, T, V, t);
    return pen.restore();
  };
  try {
    go(hall.live);
  } catch (err) {
    SWB.engine.reportIncident("ui.hall62", err);
  }
  pen.drawImage(hallLayers.ring, 0, hallLayers.y, width, hallLayers.h);
  if (hall.over) {
    go(hall.over);
  }
};

const drawHall = (ctx, viewW, viewH, circuitShowcase, n, t) =>
  paintHall(ctx, hallLayers(viewW, viewH, circuitShowcase, n), viewW, viewH, circuitShowcase, n, t);

/* la salle figée en une seule image */
const hallStillCache = new Map();

const hallStill = function (cardWidth, cardHeight, rankIndexOf2, n) {
  const hallSharpness2 = hallSharpness(cardWidth, cardHeight);
  const key = [
    Math.round(cardWidth),
    Math.round(cardHeight),
    rankIndexOf2,
    hallSharpness2,
    n,
    isFontReady("20px Anton"),
  ].join("/");
  if (hallStillCache.has(key)) return hallStillCache.get(key);
  const canvas = document.createElement("canvas");
  canvas.width = Math.ceil(cardWidth * hallSharpness2);
  canvas.height = Math.ceil(cardHeight * hallSharpness2);
  const pen = canvas.getContext("2d");
  pen.scale(hallSharpness2, hallSharpness2);
  paintHall(pen, hallLayers(cardWidth, cardHeight, rankIndexOf2, n), cardWidth, cardHeight, rankIndexOf2, n, 1300);
  if (hallStillCache.size >= 2) {
    hallStillCache.delete(hallStillCache.keys().next().value);
  }
  hallStillCache.set(key, canvas);
  return canvas;
};
