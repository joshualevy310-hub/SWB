/* Les huit types de l'Urbain : tenue, visage et chaussures de rue.
   Tout est dessiné dans le repère du boxeur : l'origine est le centre de la tête, qui a un rayon de 0,5 ;
   les épaules sont à 0,7, la taille à 2 et les pieds vers 3,5. La tête et le haut sont peints une fois (voir planches). */

const SKIN = "#f1ebdf";
const DENIM = "#33507d";

/* tone : gants et repères ; shade : couleur sombre du corps ; guard : place des mains (écart, hauteur sous le cou) ;
   tall : place prise par la coiffe, au-dessus de la tête ;
   sleeve : manche (couleur, largeur, longueur de 0 à 1) ; pants : bas ; alt : les couleurs du deuxième du même type */
const STREET_STYLES = {
  voyou: {
    tone: "#f08a34",
    shade: "#2c3140",
    guard: [0.5, 0.06],
    pants: {
      color: "#7d8594",
      wide: 0.36,
      cuff: "#5f6675",
      fold: "#a3abba",
      rolled: 1,
      shoe: "#f4f5f7",
      sole: "#f08a34",
    },
    alt: { tone: "#4f9bf0", pants: { color: "#33405c", cuff: "#26314a", fold: "#5b6c92", sole: "#4f9bf0" } },
  },
  bagarreur: {
    tone: "#dd3b30",
    shade: "#451c22",
    guard: [0.44, 0.02],
    sleeve: { color: "#b52a26", wide: 0.3, long: 1, band: "#5e1517" },
    pants: { color: "#a58a5f", wide: 0.36, cuff: "#7f6843", pocket: "#8c7350", shoe: "#d8a659", sole: "#4a3520" },
    alt: {
      sleeve: { color: "#3b4250", band: "#1f242e" },
      pants: { color: "#4d5548", cuff: "#3a4137", pocket: "#434a3f" },
    },
  },
  rapide: {
    tone: "#9b6cf5",
    shade: "#17181d",
    guard: [0.42, 0],
    sleeve: { color: "#1b1c22", wide: 0.29, long: 1, band: "#0d0e12" },
    pants: { color: "#17181d", wide: 0.28, cuff: "#0d0e12", stripe: "#9b6cf5", shoe: "#2a2c35", sole: "#f4f5f7" },
  },
  costaud: {
    tone: "#46b27c",
    shade: "#3c4a30",
    guard: [0.6, 0.12],
    sleeve: { color: "#55663f", wide: 0.44, long: 1, band: "#3c4a30" },
    pants: { color: "#30333c", wide: 0.4, cuff: "#23252c", stripe: "#e9ecf0", shoe: "#3a2c20", sole: "#15110d" },
  },
  peureux: {
    tone: "#8fb6de",
    shade: "#4c617c",
    guard: [0.27, -0.02],
    tall: 0.24,
    sleeve: { color: "#8199b5", wide: 0.4, long: 1, band: "#627a97" },
    pants: { color: "#4a5568", wide: 0.38, cuff: "#394253", shoe: "#dfe5ee", sole: "#8fb6de" },
  },
  profiteur: {
    tone: "#efbd3d",
    shade: "#1d1f27",
    guard: [0.56, 0.1],
    tall: 0.12,
    sleeve: { color: "#1d1f27", wide: 0.32, long: 1, band: "#efbd3d" },
    pants: { color: "#1d1f27", wide: 0.35, cuff: "#101218", stripe: "#efbd3d", shoe: "#ffffff", sole: "#efbd3d" },
  },
  impulsif: {
    tone: "#ff4778",
    shade: "#2a1720",
    guard: [0.5, -0.02],
    tall: 0.24,
    sleeve: { color: "#efe6d6", wide: 0.33, long: 1, band: "#d92f5f" },
    pants: { color: DENIM, wide: 0.35, cuff: "#a9bedd", torn: "#c9d8ee", shoe: "#d92f5f", sole: "#ffffff" },
  },
  indecis: {
    tone: "#4a8bf2",
    other: "#f3f6fb",
    shade: "#20304f",
    guard: [0.48, 0.04],
    sleeve: { color: "#2f6fe0", other: "#eef2f8", wide: 0.32, long: 1, band: "#1d4796", otherBand: "#b9c5d8" },
    pants: {
      color: "#eef2f8",
      other: "#2f6fe0",
      wide: 0.36,
      cuff: "#b9c5d8",
      shoe: "#2f6fe0",
      otherShoe: "#ffffff",
      sole: "#20304f",
    },
  },
};

for (const style of Object.values(STREET_STYLES)) {
  if (!style.alt) continue;
  const alt = { ...style, ...style.alt };
  for (const part of ["pants", "sleeve"]) alt[part] = style[part] && { ...style[part], ...style.alt[part] };
  style.alt = alt;
}

SWB.render.streetStyle = (type, variant) => {
  const style = STREET_STYLES[type];
  return (variant && style?.alt) || style;
};

/* `side` : -1 à gauche de l'image, 1 à droite. L'Indécis n'a pas la même couleur des deux côtés. */
SWB.render.streetTone = (style, side) => (side > 0 && style.other) || style.tone;

/* ---------- Outils ---------- */

/* une forme pleine avec son contour d'encre */
const patch = (pen, d, fill, line = 0.05) => {
  const path = d instanceof Path2D ? d : new Path2D(d);
  if (fill) {
    pen.fillStyle = fill;
    pen.fill(path);
  }
  if (line) {
    pen.strokeStyle = COLORS.ink;
    pen.lineWidth = line;
    pen.stroke(path);
  }
  return path;
};

const thread = (pen, d, color, width) => {
  pen.strokeStyle = color;
  pen.lineWidth = width;
  pen.stroke(new Path2D(d));
};

const spot = (pen, x, y, r, color) => {
  pen.fillStyle = color;
  pen.beginPath();
  pen.arc(x, y, r, 0, Math.PI * 2);
  pen.fill();
};

/* peint `draw` à l'intérieur d'une forme */
const within = (pen, path, draw) => {
  pen.save();
  pen.clip(path);
  draw();
  pen.restore();
};

const TORSO = "M-.3 .52 L-.62 .68 Q-.66 1.3 -.5 2.08 Q0 2.16 .5 2.08 Q.66 1.3 .62 .68 L.3 .52 Q0 .74 -.3 .52Z";

/* une ombre d'un côté, une lumière de l'autre : le volume du tissu */
const drape = (pen, path, wide = 0.64) => {
  within(pen, path, () => {
    const fold = pen.createLinearGradient(-wide, 0, wide, 0.1);
    fold.addColorStop(0, "rgba(255,255,255,.14)");
    fold.addColorStop(0.35, "rgba(255,255,255,0)");
    fold.addColorStop(0.7, "rgba(0,0,0,0)");
    fold.addColorStop(1, "rgba(0,0,0,.3)");
    pen.fillStyle = fold;
    pen.fillRect(-1.4, 0.3, 2.8, 2.9);
  });
};

/* ---------- Le haut ---------- */

const STREET_TOPS = {
  /* débardeur blanc côtelé et petite chaîne */
  voyou(pen) {
    const top = patch(
      pen,
      "M-.32 .55 L-.17 .55 Q-.15 .98 0 1 Q.15 .98 .17 .55 L.32 .55 Q.33 .98 .5 1.1 Q.45 1.6 .47 2.1 Q0 2.18 -.47 2.1 Q-.45 1.6 -.5 1.1 Q-.33 .98 -.32 .55Z",
      "#f5f6f8",
    );
    within(pen, top, () => {
      for (let x = -0.44; x < 0.46; x += 0.11) thread(pen, `M${x} .5 L${x * 0.95} 2.2`, "rgba(90,100,122,.2)", 0.022);
      thread(pen, "M-.42 1.5 Q-.2 1.62 -.05 1.56 M.44 1.78 Q.2 1.9 .02 1.84", "rgba(70,80,102,.4)", 0.03);
    });
    drape(pen, top, 0.5);
    thread(pen, "M-.21 .57 Q0 1.24 .21 .57", "#c4cad6", 0.042);
  },

  /* chemise à carreaux ouverte sur un tee-shirt blanc */
  bagarreur(pen, style) {
    patch(pen, TORSO, "#f0f1f4");
    thread(pen, "M-.2 .64 Q0 .82 .2 .64", "rgba(70,80,102,.5)", 0.03);
    for (const side of [-1, 1]) {
      const flap = new Path2D();
      flap.addPath(
        new Path2D("M.28 .5 L.62 .68 Q.67 1.3 .56 2.26 L.2 2.2 Q.13 1.3 .14 .72Z"),
        new DOMMatrix([side, 0, 0, 1, 0, 0]),
      );
      patch(pen, flap, style.sleeve.color, 0);
      within(pen, flap, () => {
        pen.globalAlpha = 0.75;
        for (let x = 0.18; x < 0.7; x += 0.17) thread(pen, `M${side * x} .4 L${side * x} 2.4`, style.sleeve.band, 0.06);
        for (let y = 0.7; y < 2.3; y += 0.24) thread(pen, `M0 ${y} L${side * 0.8} ${y}`, style.sleeve.band, 0.06);
        pen.globalAlpha = 0.35;
        for (let y = 0.82; y < 2.3; y += 0.24) thread(pen, `M0 ${y} L${side * 0.8} ${y}`, "#ffffff", 0.018);
      });
      patch(pen, flap, null);
      patch(
        pen,
        `M${side * 0.28} .5 L${side * 0.1} .78 L${side * 0.36} .94 L${side * 0.46} .6Z`,
        style.sleeve.color,
        0.04,
      );
    }
    drape(pen, new Path2D(TORSO));
  },

  /* sweat noir de Bitume et sacoche en bandoulière */
  rapide(pen, style) {
    const top = patch(pen, TORSO, "#1b1c22");
    drape(pen, top);
    thread(pen, "M0 .76 L0 2.06", "#050608", 0.05);
    thread(pen, "M-.13 .72 L-.16 1.16 M.13 .72 L.15 1.26", "#e8ebf2", 0.034);
    thread(pen, "M-.44 1.54 L-.26 1.86", "rgba(0,0,0,.7)", 0.05);
    thread(pen, "M-.47 .64 Q-.05 1.1 .34 1.56", COLORS.ink, 0.13);
    thread(pen, "M-.47 .64 Q-.05 1.1 .34 1.56", "#4b3a78", 0.075);
    patch(
      pen,
      "M.06 1.42 L.5 1.4 Q.56 1.41 .56 1.48 L.54 1.8 Q.53 1.87 .46 1.87 L.1 1.88 Q.04 1.87 .04 1.8 L.02 1.48Z",
      style.tone,
    );
    thread(pen, "M.08 1.56 L.52 1.55", "#3b2a66", 0.034);
    patch(pen, "M.4 1.52 L.47 1.52 L.47 1.64 L.4 1.64Z", "#e8ebf2", 0.02);
  },

  /* long manteau kaki ouvert sur un sweat gris, col de fourrure */
  costaud(pen, style) {
    patch(pen, TORSO, "#5d636f");
    thread(pen, "M-.09 .74 L-.11 1.2 M.09 .74 L.1 1.1", "#e9ecf0", 0.03);
    for (const side of [-1, 1]) {
      const flap = new Path2D();
      flap.addPath(
        new Path2D("M.24 .46 L.72 .64 Q.88 1.4 .84 2.86 Q.5 3 .24 2.84 Q.2 1.7 .16 .76Z"),
        new DOMMatrix([side, 0, 0, 1, 0, 0]),
      );
      patch(pen, flap, style.sleeve.color);
      drape(pen, flap, 0.86);
      thread(pen, `M${side * 0.24} .96 L${side * 0.3} 2.78`, "rgba(0,0,0,.35)", 0.03);
      patch(
        pen,
        `M${side * 0.36} 1.86 L${side * 0.74} 1.82 L${side * 0.76} 2.3 L${side * 0.38} 2.34Z`,
        style.sleeve.band,
        0.04,
      );
      patch(pen, `M${side * 0.34} 1.8 L${side * 0.76} 1.76 L${side * 0.75} 1.96 L${side * 0.36} 2Z`, "#66794c", 0.04);
      patch(
        pen,
        `M${side * 0.36} 1.08 L${side * 0.66} 1.05 L${side * 0.66} 1.34 L${side * 0.37} 1.36Z`,
        "#4a5a37",
        0.034,
      );
    }
    /* la fourrure : des touffes serrées autour du cou */
    pen.strokeStyle = COLORS.ink;
    pen.lineWidth = 0.05;
    const fur = [];
    for (let i = 0; i <= 12; i++) {
      const angle = Math.PI * (0.13 + (0.74 * i) / 12);
      fur.push([Math.cos(angle) * 0.6, 0.44 + Math.sin(angle) * 0.36, 0.13 + 0.03 * grit(i)]);
    }
    for (const [x, y, r] of fur) {
      pen.beginPath();
      pen.arc(x, y, r, 0, Math.PI * 2);
      pen.stroke();
    }
    for (const [x, y, r] of fur) spot(pen, x, y, r, "#b89a6c");
    for (const [x, y, r] of fur) spot(pen, x - 0.03, y - 0.04, r * 0.55, "#d9bf92");
  },

  /* sweat trois tailles trop grand, poche kangourou */
  peureux(pen, style) {
    const top = patch(
      pen,
      "M-.3 .5 L-.7 .7 Q-.86 1.5 -.72 2.36 Q0 2.5 .72 2.36 Q.86 1.5 .7 .7 L.3 .5 Q0 .76 -.3 .5Z",
      style.sleeve.color,
    );
    drape(pen, top, 0.8);
    within(pen, top, () => {
      thread(pen, "M-.8 2.26 Q0 2.4 .8 2.26", style.sleeve.band, 0.16);
      thread(
        pen,
        "M-.5 1.04 Q-.36 1.3 -.5 1.5 M.52 1 Q.4 1.2 .5 1.42 M-.2 2.1 Q0 2.18 .22 2.1",
        "rgba(40,54,76,.4)",
        0.04,
      );
    });
    patch(pen, "M-.34 1.6 L.34 1.6 L.5 2.1 L-.5 2.1Z", "#748ca8", 0.036);
    thread(pen, "M-.26 .62 Q0 .86 .26 .62", style.sleeve.band, 0.09);
    pen.fillStyle = "#e6edf6";
    pen.font = '400 .3px "Anton", sans-serif';
    pen.textAlign = "center";
    pen.textBaseline = "middle";
    pen.fillText("SWB", 0, 1.24);
  },

  /* survêtement satiné, col relevé, grosse chaîne en or */
  profiteur(pen, style) {
    const top = patch(pen, TORSO, style.sleeve.color);
    within(pen, top, () => {
      patch(pen, "M-.66 .6 L-.46 .6 L-.34 2.2 L-.6 2.2Z", style.tone, 0.03);
      patch(pen, "M.66 .6 L.46 .6 L.34 2.2 L.6 2.2Z", style.tone, 0.03);
      thread(pen, "M-.6 1.98 Q0 2.08 .6 1.98", "#0f1117", 0.12);
      thread(pen, "M-.2 .9 L-.12 1.9", "rgba(255,255,255,.2)", 0.05);
    });
    drape(pen, top);
    patch(pen, "M-.3 .46 L-.42 .72 L-.02 1.12 L0 .76Z", "#2b2e39", 0.04);
    patch(pen, "M.3 .46 L.42 .72 L.02 1.12 L0 .76Z", "#2b2e39", 0.04);
    thread(pen, "M0 1.1 L0 2.02", "#d8dde8", 0.028);
    const chain = "M-.3 .66 Q-.2 1.36 0 1.42 Q.2 1.36 .3 .66";
    thread(pen, chain, COLORS.ink, 0.13);
    thread(pen, chain, "#b9821b", 0.085);
    pen.setLineDash([0.07, 0.035]);
    thread(pen, chain, "#ffdf7d", 0.075);
    pen.setLineDash([]);
    pen.lineWidth = 0.045;
    pen.strokeStyle = COLORS.ink;
    spot(pen, 0, 1.52, 0.17, "#efbd3d");
    pen.stroke();
    pen.fillStyle = "#7a5310";
    pen.font = '400 .22px "Anton", sans-serif';
    pen.textAlign = "center";
    pen.textBaseline = "middle";
    pen.fillText("S", 0, 1.535);
  },

  /* teddy : corps rose vif, manches de cuir clair, grande lettre */
  impulsif(pen, style) {
    const top = patch(pen, TORSO, "#c62a57");
    drape(pen, top);
    within(pen, top, () => {
      thread(pen, "M-.62 1.98 Q0 2.08 .62 1.98", "#efe6d6", 0.2);
      thread(pen, "M-.62 1.94 Q0 2.04 .62 1.94 M-.62 2.03 Q0 2.13 .62 2.03", style.sleeve.band, 0.03);
    });
    patch(pen, "M-.3 .5 Q0 1.02 .3 .5 L.24 .5 Q0 .82 -.24 .5Z", "#1c1015", 0.03);
    thread(pen, "M-.31 .54 Q0 1.1 .31 .54", "#efe6d6", 0.07);
    thread(pen, "M0 .98 L0 1.9", "#7d1533", 0.036);
    for (const y of [1.1, 1.36, 1.62, 1.86]) spot(pen, 0.05, y, 0.036, "#efe6d6");
    pen.font = '400 .46px "Anton", sans-serif';
    pen.textAlign = "center";
    pen.textBaseline = "middle";
    pen.lineJoin = "round";
    pen.lineWidth = 0.09;
    pen.strokeStyle = "#5e0f27";
    pen.strokeText("S", -0.27, 1.26);
    pen.fillStyle = "#efe6d6";
    pen.fillText("S", -0.27, 1.26);
  },

  /* coupe-vent coupé en deux, un point d'interrogation à la bombe */
  indecis(pen, style) {
    const top = patch(pen, TORSO, style.sleeve.color);
    within(pen, top, () => {
      pen.fillStyle = style.sleeve.other;
      pen.fillRect(0, 0.4, 1, 2);
      pen.fillStyle = "#12234a";
      pen.beginPath();
      pen.moveTo(-0.7, 0.4);
      pen.lineTo(0.7, 0.4);
      pen.lineTo(0.7, 0.82);
      pen.lineTo(0, 1.02);
      pen.lineTo(-0.7, 0.82);
      pen.fill();
      thread(pen, "M-.6 2.02 Q0 2.1 0 2.1", style.sleeve.band, 0.1);
      thread(pen, "M0 2.1 Q.4 2.08 .6 2.02", style.sleeve.otherBand, 0.1);
    });
    drape(pen, top);
    thread(pen, "M0 .74 L0 2.12", "#0d1730", 0.036);
    pen.font = '400 .84px "Anton", sans-serif';
    pen.textAlign = "center";
    pen.textBaseline = "middle";
    pen.lineJoin = "round";
    pen.lineWidth = 0.1;
    pen.strokeStyle = "#0d1730";
    pen.strokeText("?", 0, 1.48);
    pen.fillStyle = "#ffd23f";
    pen.fillText("?", 0, 1.48);
    thread(pen, "M-.09 1.62 L-.09 1.86 M.12 1.3 L.12 1.4", "#ffd23f", 0.026);
  },
};

/* ---------- La tête ---------- */

/* la peau et l'encre du visage : celles de l'Urbain, ou celles du joueur quand il porte cette tête (tenues-de-rue.js) */
let faceSkin = SKIN;
let faceInk;

/* les yeux quand le coup est arrivé : plissés, ou en croix une fois K.O. */
const hurtEyes = (pen, mood, color = faceInk) => {
  pen.strokeStyle = color;
  pen.lineWidth = 0.07;
  for (const side of [-1, 1]) {
    pen.beginPath();
    if (mood === "out") {
      pen.moveTo(side * 0.19 - 0.07, -0.13);
      pen.lineTo(side * 0.19 + 0.07, 0.01);
      pen.moveTo(side * 0.19 + 0.07, -0.13);
      pen.lineTo(side * 0.19 - 0.07, 0.01);
    } else {
      pen.moveTo(side * 0.29, -0.14);
      pen.lineTo(side * 0.12, -0.05);
      pen.lineTo(side * 0.29, 0.03);
    }
    pen.stroke();
  }
};

const skull = (pen, color = faceSkin) => {
  pen.beginPath();
  pen.arc(0, 0, 0.5, 0, Math.PI * 2);
  pen.fillStyle = color;
  pen.fill();
  const light = pen.createRadialGradient(-0.16, -0.2, 0.05, 0, 0, 0.55);
  light.addColorStop(0, "rgba(255,255,255,.35)");
  light.addColorStop(0.55, "rgba(255,255,255,0)");
  light.addColorStop(1, "rgba(30,22,34,.22)");
  pen.fillStyle = light;
  pen.fill();
  pen.strokeStyle = COLORS.ink;
  pen.lineWidth = 0.065;
  pen.stroke();
};

const STREET_HEADS = {
  /* casquette à l'envers, sourire fermé */
  voyou(pen, style, mood) {
    skull(pen);
    if (mood) hurtEyes(pen, mood);
    else {
      spot(pen, -0.18, -0.02, 0.055, faceInk);
      spot(pen, 0.18, -0.02, 0.055, faceInk);
      thread(pen, "M-.28 -.13 L-.1 -.11 M.1 -.15 L.28 -.18", faceInk, 0.05);
    }
    thread(pen, mood ? "M-.12 .27 Q0 .2 .12 .27" : "M-.17 .2 Q0 .33 .19 .16 M.17 .11 Q.23 .14 .22 .2", faceInk, 0.05);
    /* la visière dépasse derrière, la languette laisse voir le front */
    patch(pen, "M-.54 -.16 Q-.6 -.7 0 -.72 Q.6 -.7 .54 -.16 Q.3 -.3 0 -.3 Q-.3 -.3 -.54 -.16Z", style.tone, 0.06);
    patch(pen, "M-.17 -.29 Q-.15 -.5 0 -.5 Q.15 -.5 .17 -.29 Q0 -.31 -.17 -.29Z", faceSkin, 0.04);
    thread(pen, "M-.55 -.18 Q-.3 -.31 0 -.31 Q.3 -.31 .55 -.18", SWB.engine.shade(style.tone, 0.68), 0.085);
    for (const x of [-0.09, 0, 0.09]) spot(pen, x, -0.31, 0.02, "#fff");
    thread(pen, "M-.3 -.36 Q-.28 -.62 0 -.7 M.3 -.36 Q.28 -.62 0 -.7", "rgba(0,0,0,.28)", 0.025);
    spot(pen, 0, -0.72, 0.045, SWB.engine.shade(style.tone, 0.68));
  },

  /* bandana noué et balafre sur l'œil gauche */
  bagarreur(pen, style, mood) {
    skull(pen);
    if (mood) hurtEyes(pen, mood);
    else {
      spot(pen, -0.18, 0, 0.055, faceInk);
      pen.fillStyle = "#dfe6ee";
      pen.strokeStyle = COLORS.ink;
      pen.lineWidth = 0.035;
      pen.beginPath();
      pen.ellipse(0.19, 0, 0.08, 0.055, 0, 0, Math.PI * 2);
      pen.fill();
      pen.stroke();
      thread(pen, "M-.31 -.15 L-.09 -.07 M.09 -.07 L.31 -.15", faceInk, 0.06);
    }
    thread(pen, "M.12 -.2 Q.24 0 .2 .3", "#8f2f2a", 0.062);
    thread(pen, "M.12 -.2 Q.24 0 .2 .3", "#e58a7c", 0.024);
    thread(pen, "M.1 -.09 L.25 -.13 M.15 .13 L.29 .1 M.13 .23 L.27 .22", "#8f2f2a", 0.028);
    thread(pen, "M-.17 .27 L.12 .25 L.16 .29", faceInk, 0.05);
    patch(pen, "M.44 -.22 L.86 -.38 L.76 -.2 L.9 -.02 L.48 -.12Z", SWB.engine.shade(style.tone, 0.8), 0.045);
    const cloth = patch(
      pen,
      "M-.52 -.12 Q-.56 -.62 0 -.64 Q.56 -.62 .52 -.12 Q.26 -.26 0 -.26 Q-.26 -.26 -.52 -.12Z",
      style.tone,
      0.06,
    );
    within(pen, cloth, () => {
      for (const [x, y] of [
        [-0.36, -0.34],
        [-0.13, -0.42],
        [0.12, -0.38],
        [0.35, -0.34],
        [-0.24, -0.54],
        [0.02, -0.57],
        [0.26, -0.52],
      ]) {
        spot(pen, x, y, 0.032, "#fff");
        spot(pen, x + 0.055, y + 0.035, 0.014, "#fff");
      }
    });
    patch(pen, "M.42 -.28 Q.56 -.3 .54 -.14 Q.44 -.1 .4 -.18Z", style.tone, 0.04);
  },

  /* la capuche de Bitume : on ne voit que les yeux */
  rapide(pen, style, mood) {
    skull(pen, "#0b0c10");
    SWB.render.streetHood(pen, 0, 0, 0.52, { front: true, mood: mood || "hard", now: 900 });
  },

  /* cagoule trois trous */
  costaud(pen, style, mood) {
    const wool = "#1d2026";
    skull(pen, wool);
    patch(pen, "M-.5 .1 Q-.46 .56 -.3 .66 L.3 .66 Q.46 .56 .5 .1 Q.42 .5 0 .52 Q-.42 .5 -.5 .1Z", wool, 0.05);
    within(pen, new Path2D("M-.47 0 A.47 .47 0 1 1 .47 0 A.47 .47 0 1 1 -.47 0Z"), () => {
      for (let x = -0.44; x < 0.46; x += 0.11)
        thread(pen, `M${x} -.6 Q${x * 1.35} 0 ${x} .6`, "rgba(255,255,255,.075)", 0.022);
    });
    for (const side of [-1, 1]) {
      pen.fillStyle = faceSkin;
      pen.strokeStyle = "#0a0b0e";
      pen.lineWidth = 0.05;
      pen.beginPath();
      pen.ellipse(side * 0.19, -0.06, 0.145, 0.105, side * 0.12, 0, Math.PI * 2);
      pen.fill();
      pen.stroke();
      if (!mood) {
        spot(pen, side * 0.17, -0.04, 0.05, faceInk);
        patch(pen, `M${side * 0.03} -.06 L${side * 0.33} -.2 L${side * 0.33} -.1 L${side * 0.06} -.01Z`, wool, 0);
      }
    }
    if (mood) hurtEyes(pen, mood);
    pen.fillStyle = "#c98f7c";
    pen.strokeStyle = "#0a0b0e";
    pen.lineWidth = 0.05;
    pen.beginPath();
    pen.ellipse(0, 0.25, 0.15, mood ? 0.09 : 0.06, 0, 0, Math.PI * 2);
    pen.fill();
    pen.stroke();
    if (!mood) thread(pen, "M-.12 .25 L.12 .25", "#3a1c18", 0.03);
  },

  /* bonnet enfoncé, grands yeux ronds, bouche qui tremble */
  peureux(pen, style, mood) {
    skull(pen);
    if (mood) hurtEyes(pen, mood);
    else
      for (const side of [-1, 1]) {
        spot(pen, side * 0.18, 0.01, 0.135, "#fff");
        pen.strokeStyle = COLORS.ink;
        pen.lineWidth = 0.04;
        pen.stroke();
        spot(pen, side * 0.165, 0.02, 0.045, COLORS.ink);
      }
    patch(
      pen,
      "M-.15 .26 L-.09 .22 L-.03 .27 L.03 .22 L.09 .27 L.15 .22 L.15 .31 L.09 .35 L.03 .3 L-.03 .35 L-.09 .3 L-.15 .34Z",
      "#fff",
      0.032,
    );
    if (!mood) thread(pen, "M-.33 -.17 L-.13 -.24 M.33 -.17 L.13 -.24", faceInk, 0.045);
    const wool = "#56779c";
    patch(pen, "M-.52 -.2 Q-.56 -.8 0 -.82 Q.56 -.8 .52 -.2Z", wool, 0.06);
    thread(
      pen,
      "M-.3 -.36 Q-.28 -.66 -.06 -.78 M.3 -.36 Q.28 -.66 .06 -.78 M0 -.36 L0 -.78",
      "rgba(18,30,50,.3)",
      0.028,
    );
    patch(pen, "M-.56 -.42 Q0 -.52 .56 -.42 L.55 -.2 Q0 -.3 -.55 -.2Z", "#7f9fc4", 0.055);
    thread(
      pen,
      "M-.42 -.42 L-.41 -.24 M-.25 -.45 L-.25 -.27 M-.08 -.47 L-.08 -.28 M.08 -.47 L.08 -.28 M.25 -.45 L.25 -.27 M.42 -.42 L.41 -.24",
      "rgba(18,30,50,.3)",
      0.026,
    );
    for (let i = 0; i < 7; i++) {
      const angle = (i / 7) * Math.PI * 2;
      spot(pen, Math.cos(angle) * 0.1, -0.88 + Math.sin(angle) * 0.1, 0.075, i % 2 ? "#dbe7f5" : "#f2f7fd");
    }
    spot(pen, 0, -0.88, 0.06, "#f2f7fd");
    pen.strokeStyle = COLORS.ink;
    pen.lineWidth = 0.04;
    pen.beginPath();
    pen.arc(0, -0.88, 0.175, 0, Math.PI * 2);
    pen.stroke();
  },

  /* bob, lunettes fumées, sourire en coin et dent en or */
  profiteur(pen, style, mood) {
    skull(pen);
    if (mood) {
      hurtEyes(pen, mood);
      thread(pen, "M-.13 .27 Q0 .18 .13 .27", faceInk, 0.05);
    } else {
      for (const side of [-1, 1])
        patch(
          pen,
          `M${side * 0.05} -.12 L${side * 0.37} -.14 Q${side * 0.38} .1 ${side * 0.2} .1 Q${side * 0.05} .08 ${side * 0.05} -.12Z`,
          "#5b3f10",
          0.045,
        );
      thread(pen, "M-.06 -.09 L.06 -.09 M-.37 -.12 L-.48 -.14 M.37 -.12 L.48 -.14", "#efbd3d", 0.04);
      thread(pen, "M-.31 -.06 L-.22 .03 M.11 -.06 L.2 .03", "rgba(255,240,200,.75)", 0.036);
      patch(pen, "M-.14 .22 Q.06 .3 .25 .13 Q.2 .37 .02 .35 Q-.1 .33 -.14 .22Z", "#fff", 0.04);
      patch(pen, "M.07 .27 L.14 .24 L.14 .32 L.08 .34Z", "#efbd3d", 0.018);
    }
    patch(pen, "M-.4 -.26 L-.33 -.68 Q0 -.78 .33 -.68 L.4 -.26Z", "#23252e", 0.06);
    patch(pen, "M-.41 -.32 Q0 -.42 .41 -.32 L.68 -.1 Q.3 -.24 0 -.24 Q-.3 -.24 -.68 -.1Z", "#2e313c", 0.06);
    thread(pen, "M-.395 -.35 Q0 -.45 .395 -.35", style.tone, 0.06);
    thread(pen, "M-.55 -.17 Q-.28 -.29 0 -.29 Q.28 -.29 .55 -.17", "rgba(255,255,255,.16)", 0.02);
  },

  /* visage rouge de colère, dents serrées, cheveux dressés ; la fumée est vivante (voir streetAlive) */
  impulsif(pen, style, mood) {
    patch(
      pen,
      "M-.52 -.06 L-.7 -.3 L-.5 -.32 L-.62 -.66 L-.36 -.52 L-.34 -.88 L-.12 -.62 L.02 -.98 L.16 -.62 L.38 -.86 L.38 -.5 L.64 -.64 L.51 -.3 L.7 -.26 L.52 -.06Z",
      "#1a1216",
      0.05,
    );
    skull(pen, "#e23a2c");
    patch(
      pen,
      "M-.47 -.14 L-.38 -.4 L-.24 -.28 L-.12 -.46 L0 -.3 L.12 -.46 L.24 -.28 L.38 -.4 L.47 -.14 Q.3 -.52 0 -.5 Q-.3 -.52 -.47 -.14Z",
      "#1a1216",
      0.03,
    );
    if (mood) hurtEyes(pen, mood, COLORS.ink);
    else {
      for (const side of [-1, 1]) {
        patch(
          pen,
          `M${side * 0.07} .01 L${side * 0.32} -.1 Q${side * 0.33} .07 ${side * 0.19} .08 Q${side * 0.1} .08 ${side * 0.07} .01Z`,
          "#fff",
          0.034,
        );
        spot(pen, side * 0.19, 0.015, 0.038, COLORS.ink);
      }
      thread(pen, "M-.36 -.19 L-.05 -.03 M.36 -.19 L.05 -.03", COLORS.ink, 0.075);
    }
    thread(pen, "M.26 -.24 L.34 -.18 M.36 -.27 L.33 -.17 L.4 -.13", "#7d120f", 0.028);
    patch(pen, "M-.2 .2 Q0 .16 .2 .2 L.22 .35 Q0 .4 -.22 .35Z", "#fff", 0.045);
    thread(pen, "M-.21 .275 L.21 .275 M-.11 .19 L-.11 .36 M0 .18 L0 .37 M.11 .19 L.11 .36", COLORS.ink, 0.022);
  },

  /* visage vide : ni yeux ni bouche, rien à lire ; casque audio sur les oreilles */
  indecis(pen, style, mood) {
    skull(pen, faceSkin === SKIN ? "#f7f5ef" : faceSkin);
    thread(pen, "M-.5 -.06 Q-.52 -.66 0 -.66 Q.52 -.66 .5 -.06", COLORS.ink, 0.15);
    thread(pen, "M-.5 -.06 Q-.52 -.66 0 -.66", style.tone, 0.085);
    thread(pen, "M0 -.66 Q.52 -.66 .5 -.06", style.other, 0.085);
    for (const side of [-1, 1]) {
      patch(
        pen,
        `M${side * 0.44} -.17 Q${side * 0.68} -.17 ${side * 0.68} .04 Q${side * 0.68} .25 ${side * 0.44} .25Z`,
        SWB.render.streetTone(style, side),
        0.055,
      );
    }
    /* K.O. : il ne reste qu'une fêlure */
    if (mood === "out") thread(pen, "M-.12 -.3 L.02 -.12 L-.08 0 L.08 .2", "rgba(30,34,48,.7)", 0.034);
  },
};

/* ---------- Le bas ---------- */

/* `legs` : genou (kx, ky) et pied (fx, fy) de chaque jambe, dans le repère du boxeur.
   De dos, ce qui n'est que d'un côté change de côté ; `shod` : il porte ses propres chaussures */
const drawStreetLegs = function (pen, style, legs, { front = true, shod = false } = {}) {
  const { pants } = style;
  for (const side of [-1, 1]) {
    const { kx, ky, fx, fy } = legs[side];
    const own = front ? side : -side;
    const color = (own > 0 && pants.other) || pants.color;
    const rolled = pants.rolled === own;
    const end = rolled ? 0.1 : 0.86;
    const ex = lerp(kx, fx, end);
    const ey = lerp(ky, fy, end);
    const leg = [side * 0.13, 1.95, kx, ky, ex, ey];
    if (rolled) {
      /* le mollet nu, puis la chaussette haute */
      pen.strokeStyle = COLORS.ink;
      pen.lineWidth = 0.2;
      SWB.engine.line(pen, kx, ky, fx, fy);
      pen.strokeStyle = "#eef0f4";
      pen.lineWidth = 0.17;
      SWB.engine.line(pen, lerp(kx, fx, 0.7), lerp(ky, fy, 0.7), fx, fy);
    }
    pen.strokeStyle = COLORS.ink;
    pen.lineWidth = pants.wide + 0.09;
    SWB.engine.line(pen, ...leg);
    pen.strokeStyle = color;
    pen.lineWidth = pants.wide;
    SWB.engine.line(pen, ...leg);
    if (pants.stripe) {
      pen.strokeStyle = pants.stripe;
      pen.lineWidth = 0.05;
      SWB.engine.line(pen, side * 0.25, 2.1, kx + side * 0.11, ky, ex + side * 0.1, ey);
    }
    if (pants.torn) {
      pen.strokeStyle = pants.torn;
      pen.lineWidth = 0.05;
      SWB.engine.line(pen, kx - 0.11, ky - 0.05, kx + 0.1, ky - 0.07);
      SWB.engine.line(pen, kx - 0.08, ky + 0.05, kx + 0.12, ky + 0.03);
    }
    if (pants.pocket) {
      pen.strokeStyle = pants.pocket;
      pen.lineWidth = 0.17;
      SWB.engine.line(pen, lerp(side * 0.13, kx, 0.72) + side * 0.07, lerp(1.95, ky, 0.72), kx + side * 0.07, ky);
    }
    /* le bas du pantalon : un élastique, ou deux plis épais quand il est retroussé */
    const half = pants.wide * (rolled ? 0.56 : 0.4);
    for (const dy of rolled ? [0.02, 0.14] : [0]) {
      pen.strokeStyle = COLORS.ink;
      pen.lineWidth = 0.17;
      SWB.engine.line(pen, ex - half, ey + dy, ex + half, ey + dy);
      pen.strokeStyle = rolled ? pants.fold : pants.cuff;
      pen.lineWidth = 0.1;
      SWB.engine.line(pen, ex - half, ey + dy, ex + half, ey + dy);
    }
    if (shod) continue;
    /* basket */
    pen.fillStyle = (own > 0 && pants.otherShoe) || pants.shoe;
    pen.strokeStyle = COLORS.ink;
    pen.lineWidth = 0.05;
    pen.beginPath();
    pen.moveTo(fx - side * 0.15, fy - 0.12);
    pen.lineTo(fx + side * 0.08, fy - 0.14);
    pen.quadraticCurveTo(fx + side * 0.14, fy - 0.03, fx + side * 0.3, fy);
    pen.lineTo(fx + side * 0.32, fy + 0.1);
    pen.lineTo(fx - side * 0.17, fy + 0.1);
    pen.closePath();
    pen.fill();
    pen.stroke();
    pen.strokeStyle = pants.sole;
    pen.lineWidth = 0.055;
    SWB.engine.line(pen, fx - side * 0.15, fy + 0.085, fx + side * 0.3, fy + 0.085);
  }
};

/* ---------- Entrées ---------- */

/* debout dans la rue, les jambes ne changent jamais de pose */
const STREET_STANCE = {
  "-1": { kx: -0.4, ky: 2.75, fx: -0.55, fy: 3.55 },
  1: { kx: 0.4, ky: 2.75, fx: 0.55, fy: 3.55 },
};

/* `part` : "mask" (la tête), "vest" (le haut), "legs" (le bas) ou "body" (haut et bas). `mood` : rien, "hit" ou "out" */
SWB.render.drawStreetPart = function (pen, body, type, variant, part, mood) {
  const style = SWB.render.streetStyle(type, variant);
  pen.save();
  pen.translate(body.x, body.hy);
  pen.scale(body.u, body.u);
  pen.lineJoin = "round";
  pen.lineCap = "round";
  if (part === "mask") {
    faceSkin = SKIN;
    faceInk = COLORS.ink;
    STREET_HEADS[type](pen, style, mood);
  } else if (part === "vest") STREET_TOPS[type](pen, style);
  else if (part === "body") {
    drawStreetLegs(pen, style, STREET_STANCE);
    /* le torse, visible par l'encolure et les emmanchures */
    patch(pen, "M-.54 .7Q0 .42 .54 .7L.3 1.95H-.3Z", "#141a28", 0.1);
    STREET_TOPS[type](pen, style);
  } else {
    const legs = {};
    for (const side of [-1, 1]) {
      const { kx, ky, fx, fy } = body.legs[side];
      const x = (value) => (value - body.x) / body.u;
      const y = (value) => (value - body.hy) / body.u;
      legs[side] = { kx: x(kx), ky: y(ky), fx: x(fx), fy: y(fy) };
    }
    drawStreetLegs(pen, style, legs);
  }
  pen.restore();
};

/* en combat : l'ombre au sol, puis le corps d'un seul coup de pinceau (sa planche). Rien n'est tracé sous les habits. */
SWB.render.drawStreetBody = function (pen, rig, look, { x, hy, u, fy }) {
  if (!rig.out482) {
    const legs = {};
    for (const side of [-1, 1]) {
      const { kx, ky, fx } = STREET_STANCE[side];
      legs[side] = { kx: x + kx * u, ky: hy + ky * u, fx: x + fx * u, fy };
    }
    SWB.render.groundFace(pen, legs, { x, y: hy + 1.95 * u }, { x, y: hy + 0.55 * u }, x, hy, 0.5 * u, u, fy);
  }
  SWB.render.rivalPlate(pen, rig, look, { x, y: hy, unit: u }, "body");
};

/* la manche, de l'épaule au poignet */
SWB.render.drawStreetSleeve = function (pen, style, side, shoulder, elbow, hand, u) {
  const { sleeve } = style;
  if (!sleeve) return;
  const wrist = { x: lerp(elbow.x, hand.x, 0.72), y: lerp(elbow.y, hand.y, 0.72) };
  const arm = [shoulder.x, shoulder.y, elbow.x, elbow.y, wrist.x, wrist.y];
  pen.strokeStyle = COLORS.ink;
  pen.lineWidth = (sleeve.wide + 0.09) * u;
  SWB.engine.line(pen, ...arm);
  pen.strokeStyle = (side > 0 && sleeve.other) || sleeve.color;
  pen.lineWidth = sleeve.wide * u;
  SWB.engine.line(pen, ...arm);
  pen.strokeStyle = (side > 0 && sleeve.otherBand) || sleeve.band;
  pen.lineWidth = sleeve.wide * 0.94 * u;
  SWB.engine.line(pen, lerp(elbow.x, wrist.x, 0.86), lerp(elbow.y, wrist.y, 0.86), wrist.x, wrist.y);
};

/* le gant en garde se pose par planche ; quand il s'illumine, il se peint en direct */
SWB.render.streetGloveOn = function (pen, rig, look, side, { x, y, r }, color, angle, glow) {
  const set = glow > 0 ? null : SWB.render.plateSet(rig, look);
  const pose = { x, y, unit: r, angle };
  const paint = (ink) => SWB.render.drawStreetGlove(ink, x, y, r, color, angle);
  const plate = set && SWB.render.plate(pen, set, "fist" + side, PLATE_BOXES.fist, pose, color, paint);
  if (plate) SWB.render.putPlate(pen, plate, pose);
  else SWB.render.drawStreetGlove(pen, x, y, r, color, angle, glow);
};

/* un gant mat, bandé au poignet : du cuir, pas du néon */
SWB.render.drawStreetGlove = function (pen, x, y, r, color, angle, glow = 0) {
  pen.save();
  pen.translate(x, y);
  pen.rotate(angle);
  pen.lineCap = "butt";
  pen.strokeStyle = COLORS.ink;
  pen.lineWidth = r * 1.42;
  SWB.engine.line(pen, -r * 1.32, 0, -r * 0.6, 0);
  pen.strokeStyle = "#e9e3d5";
  pen.lineWidth = r * 1.12;
  SWB.engine.line(pen, -r * 1.2, 0, -r * 0.6, 0);
  if (glow > 0) {
    pen.shadowColor = COLORS.gold;
    pen.shadowBlur = 6 + glow * 22;
  }
  pen.fillStyle = color;
  SWB.engine.circle(pen, 0, 0, r);
  pen.fill();
  pen.shadowBlur = 0;
  pen.strokeStyle = COLORS.ink;
  pen.lineWidth = Math.max(1.4, r * 0.17);
  pen.stroke();
  /* le pli du pouce et un peu de lumière */
  pen.lineWidth = Math.max(1, r * 0.13);
  pen.beginPath();
  pen.arc(-r * 0.1, r * 0.55, r * 0.5, -Math.PI * 0.8, -Math.PI * 0.1);
  pen.stroke();
  pen.restore();
  pen.fillStyle = "rgba(255,255,255,.22)";
  SWB.engine.circle(pen, x - r * 0.28, y - r * 0.4, r * 0.24);
  pen.fill();
};

/* ce qui bouge autour de la tête : la fumée de l'Impulsif, la sueur du Peureux */
SWB.render.streetAlive = function (pen, type, x, y, u, now) {
  if (type === "impulsif") {
    pen.save();
    pen.fillStyle = "#d9dbe2";
    for (const side of [-1, 1])
      for (let i = 0; i < 3; i++) {
        const life = reducedMotion ? 0.25 + i * 0.25 : (now / 900 + i / 3 + (side > 0 ? 0.17 : 0)) % 1;
        pen.globalAlpha = 0.62 * (1 - life) * Math.min(1, life * 6);
        SWB.engine.circle(
          pen,
          x + side * (0.56 + life * 0.42 + 0.05 * Math.sin(life * 9 + i)) * u,
          y - (0.02 + life * 0.82) * u,
          (0.09 + life * 0.17) * u,
        );
        pen.fill();
      }
    pen.restore();
  } else if (type === "peureux") {
    const life = reducedMotion ? 0.3 : (now / 1300) % 1;
    pen.save();
    pen.globalAlpha = Math.min(1, (1 - life) * 2.4);
    pen.fillStyle = "#7fd0ff";
    pen.strokeStyle = COLORS.ink;
    pen.lineWidth = 0.03 * u;
    pen.translate(x + 0.6 * u, y - (0.16 - life * 0.42) * u);
    pen.beginPath();
    pen.moveTo(0, -0.14 * u);
    pen.quadraticCurveTo(0.11 * u, 0.02 * u, 0, 0.07 * u);
    pen.quadraticCurveTo(-0.11 * u, 0.02 * u, 0, -0.14 * u);
    pen.fill();
    pen.stroke();
    pen.restore();
  }
};
