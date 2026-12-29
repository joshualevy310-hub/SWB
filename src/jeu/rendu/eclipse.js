/* La rareté Éclipse : noir pur, et l'or seulement en contour lumineux */

const ECL_GOLD = "#ffb21a";
const ECL_LIGHT = "#fff1c0";
const ECL_BLACK = "#050507";

/* un trait d'or lumineux : halo large et transparent, or, puis cœur clair. Suit le chemin en cours. */
const eclRim = (pen, w, power = 1) => {
  pen.lineCap = "round";
  pen.lineJoin = "round";
  for (const [color, width, alpha] of [
    ["#ff8a00", 4.2, 0.16],
    [ECL_GOLD, 2.3, 0.34],
    [ECL_GOLD, 1.15, 1],
    [ECL_LIGHT, 0.5, 1],
  ]) {
    pen.save();
    pen.globalAlpha *= Math.min(1, alpha * power);
    pen.strokeStyle = color;
    pen.lineWidth = w * width;
    pen.stroke();
    pen.restore();
  }
};

const eclPoly = (pen, points, color) => {
  pen.fillStyle = color;
  pen.beginPath();
  points.forEach(([x, y], index) => (index ? pen.lineTo(x, y) : pen.moveTo(x, y)));
  pen.closePath();
  pen.fill();
};

/* la couronne solaire (disque noir, anneau, flammes) : peinte une fois, puis tournée */
let eclCorona = null;
const eclCoronaSprite = () => {
  if (eclCorona) return eclCorona;
  const size = 360;
  eclCorona = document.createElement("canvas");
  eclCorona.width = eclCorona.height = size;
  const pen = eclCorona.getContext("2d");
  const random = (n) => {
    const value = Math.sin(n * 78.233 + 12.9) * 43758.5453;
    return value - Math.floor(value);
  };
  pen.translate(size / 2, size / 2);
  pen.scale(size / 2, size / 2);
  const glow = pen.createRadialGradient(0, 0, 0.5, 0, 0, 1);
  glow.addColorStop(0, "rgba(255,178,26,.6)");
  glow.addColorStop(0.35, "rgba(255,138,0,.24)");
  glow.addColorStop(1, "rgba(255,110,0,0)");
  pen.fillStyle = glow;
  pen.fillRect(-1, -1, 2, 2);
  pen.globalCompositeOperation = "lighter";
  for (let i = 0; i < 150; i++) {
    const angle = (i / 150) * Math.PI * 2 + random(i) * 0.04;
    const long = 0.6 + 0.4 * random(i * 3 + 1) ** 2.2;
    const ray = pen.createLinearGradient(0.52, 0, long, 0);
    ray.addColorStop(0, "rgba(255,214,120,.42)");
    ray.addColorStop(1, "rgba(255,140,10,0)");
    pen.save();
    pen.rotate(angle);
    pen.fillStyle = ray;
    pen.beginPath();
    pen.moveTo(0.52, -0.026);
    pen.quadraticCurveTo(0.7, -0.012 + 0.05 * (random(i + 9) - 0.5), long, 0.05 * (random(i + 5) - 0.5));
    pen.quadraticCurveTo(0.7, 0.014, 0.52, 0.026);
    pen.fill();
    pen.restore();
  }
  return eclCorona;
};

/* disque de rayon r : couronne qui tourne, noir, anneau fin et l'éclat du « diamant » */
SWB.render.eclDisc = function (pen, x, y, r, now, power = 1) {
  const sprite = eclCoronaSprite();
  const size = r * 3.7;
  const beat = reducedMotion ? 1 : 1 + 0.03 * Math.sin(now / 520);
  pen.save();
  pen.translate(x, y);
  pen.globalAlpha *= power;
  for (const [speed, scale] of [
    [26000, 1],
    [-41000, 0.88],
  ]) {
    pen.save();
    pen.rotate(reducedMotion ? 0 : (now / speed) * Math.PI * 2);
    pen.scale(scale * beat, scale * beat);
    pen.drawImage(sprite, -size / 2, -size / 2, size, size);
    pen.restore();
  }
  /* le noir reste plein, même quand le joueur baisse l'intensité des auras */
  pen.save();
  pen.globalAlpha = Math.min(1, pen.globalAlpha * 1.3);
  pen.fillStyle = "#020203";
  pen.beginPath();
  pen.arc(0, 0, r, 0, Math.PI * 2);
  pen.fill();
  pen.restore();
  eclRim(pen, r * 0.028, 0.8);
  /* la lumière déborde d'un côté, comme sur une vraie éclipse */
  pen.beginPath();
  pen.arc(0, 0, r, -1.15, 0.12);
  eclRim(pen, r * 0.07, 1);
  const flare = pen.createRadialGradient(r * 0.77, -r * 0.64, 0, r * 0.77, -r * 0.64, r * 0.62);
  flare.addColorStop(0, "rgba(255,250,226,1)");
  flare.addColorStop(0.16, "rgba(255,222,130,.8)");
  flare.addColorStop(1, "rgba(255,160,20,0)");
  pen.globalCompositeOperation = "lighter";
  pen.fillStyle = flare;
  pen.fillRect(r * 0.1, -r * 1.3, r * 1.35, r * 1.35);
  pen.restore();
};

SWB.render.eclAura = function (pen, x, ground, wide, now, back) {
  const u = wide / 1.55;
  const time = reducedMotion ? 0 : now;
  if (back) {
    pen.save();
    pen.globalAlpha *= 0.55;
    const pool = pen.createRadialGradient(0, 0, 0, 0, 0, 1);
    pool.addColorStop(0, "rgba(255,190,60,.75)");
    pool.addColorStop(1, "rgba(255,140,0,0)");
    pen.translate(x, ground - u * 0.05);
    pen.scale(u * 1.9, u * 0.42);
    pen.fillStyle = pool;
    pen.fillRect(-1, -1, 2, 2);
    pen.restore();
    SWB.render.eclDisc(pen, x, ground - u * 4.05, u * 1.72, now);
    return;
  }
  pen.save();
  pen.globalCompositeOperation = "lighter";
  for (let i = 0; i < 12; i++) {
    const life = (time / (2300 + 190 * (i % 5)) + i * 0.377) % 1;
    const side = i % 2 ? 1 : -1;
    const px = x + side * u * (0.75 + 0.95 * ((i * 0.618) % 1)) + Math.sin(time / 600 + i) * u * 0.12;
    const py = ground - u * 5.6 * life;
    const size = u * (0.045 + 0.03 * (i % 3)) * (1 - life * 0.6);
    pen.globalAlpha = Math.sin(Math.PI * life) * 0.9;
    pen.fillStyle = i % 3 ? ECL_GOLD : ECL_LIGHT;
    pen.beginPath();
    pen.moveTo(px, py - size * 2);
    pen.lineTo(px + size, py);
    pen.lineTo(px, py + size * 2);
    pen.lineTo(px - size, py);
    pen.fill();
  }
  pen.restore();
};

/* couronne : bandeau noir à facettes, cinq pointes de cristal d'or */
SWB.render.eclCrown = function (pen, x, y, a, now) {
  const glint = reducedMotion ? 0.4 : (now / 2600) % 1.7;
  pen.save();
  pen.translate(x, y - a * 0.6);
  pen.scale(a, a);
  const halo = pen.createRadialGradient(0, -0.35, 0.2, 0, -0.35, 1.75);
  halo.addColorStop(0, "rgba(255,170,30,.42)");
  halo.addColorStop(1, "rgba(255,140,0,0)");
  pen.fillStyle = halo;
  pen.fillRect(-1.8, -2.1, 3.6, 3.5);
  /* le fond du bandeau, qu'on voit derrière la tête */
  pen.fillStyle = "#0b0a0c";
  pen.beginPath();
  pen.ellipse(0, 0.02, 0.93, 0.2, 0, 0, Math.PI * 2);
  pen.fill();
  const top = () => {
    pen.beginPath();
    pen.moveTo(-0.94, 0.06);
    pen.quadraticCurveTo(-1.08, -0.2, -1.24, -0.62);
    pen.quadraticCurveTo(-1.06, -0.3, -0.87, -0.3);
    pen.quadraticCurveTo(-0.79, -0.5, -0.8, -0.92);
    pen.quadraticCurveTo(-0.7, -0.4, -0.42, -0.36);
    pen.quadraticCurveTo(-0.16, -0.42, 0, -1.42);
    pen.quadraticCurveTo(0.16, -0.42, 0.42, -0.36);
    pen.quadraticCurveTo(0.7, -0.4, 0.8, -0.92);
    pen.quadraticCurveTo(0.79, -0.5, 0.87, -0.3);
    pen.quadraticCurveTo(1.06, -0.3, 1.24, -0.62);
    pen.quadraticCurveTo(1.08, -0.2, 0.94, 0.06);
  };
  top();
  eclRim(pen, 0.05, 1);
  top();
  pen.quadraticCurveTo(0, 0.52, -0.94, 0.06);
  pen.closePath();
  const body = pen.createLinearGradient(-0.9, -0.6, 0.9, 0.3);
  body.addColorStop(0, "#26262c");
  body.addColorStop(0.45, "#0b0b0e");
  body.addColorStop(1, "#1b1b20");
  pen.fillStyle = body;
  pen.fill();
  pen.save();
  pen.clip();
  /* plis de métal noir */
  for (const side of [-1, 1]) {
    eclPoly(
      pen,
      [
        [side * 0.9, -0.25],
        [side * 0.36, 0.3],
        [side * 0.62, 0.32],
        [side * 0.98, 0],
      ],
      "rgba(255,255,255,.07)",
    );
    eclPoly(
      pen,
      [
        [side * 0.42, -0.4],
        [side * 0.86, 0.16],
        [side * 0.66, 0.24],
        [side * 0.2, -0.2],
      ],
      "rgba(0,0,0,.55)",
    );
    eclPoly(
      pen,
      [
        [side * 0.16, -0.7],
        [side * 0.5, 0.3],
        [side * 0.3, 0.34],
        [side * 0.05, -0.3],
      ],
      "rgba(255,255,255,.055)",
    );
  }
  const g = -1.3 + glint * 2.6;
  const light = pen.createLinearGradient(g - 0.22, -0.1, g + 0.22, 0.1);
  light.addColorStop(0, "rgba(255,225,150,0)");
  light.addColorStop(0.5, "rgba(255,225,150,.55)");
  light.addColorStop(1, "rgba(255,225,150,0)");
  pen.fillStyle = light;
  pen.fillRect(-1.3, -1.5, 2.6, 2.1);
  pen.restore();
  /* cercle d'or du bas */
  pen.beginPath();
  pen.moveTo(-0.94, 0.06);
  pen.quadraticCurveTo(0, 0.52, 0.94, 0.06);
  eclRim(pen, 0.075, 1);
  /* pointes : une face claire, une face d'or */
  for (const side of [-1, 1]) {
    eclPoly(
      pen,
      [
        [side * 1.24, -0.62],
        [side * 0.99, -0.28],
        [side * 0.96, 0.12],
      ],
      "#ffe39a",
    );
    eclPoly(
      pen,
      [
        [side * 1.24, -0.62],
        [side * 1.09, -0.12],
        [side * 0.96, 0.12],
      ],
      "#c9780c",
    );
    eclPoly(
      pen,
      [
        [side * 0.8, -0.92],
        [side * 0.7, -0.46],
        [side * 0.78, -0.18],
      ],
      "#ffe39a",
    );
    eclPoly(
      pen,
      [
        [side * 0.8, -0.92],
        [side * 0.88, -0.42],
        [side * 0.78, -0.18],
      ],
      "#d9870f",
    );
  }
  eclPoly(
    pen,
    [
      [0, -1.42],
      [-0.17, -0.56],
      [0, 0.34],
    ],
    "#fff0bd",
  );
  eclPoly(
    pen,
    [
      [0, -1.42],
      [0.17, -0.56],
      [0, 0.34],
    ],
    "#e8961a",
  );
  eclPoly(
    pen,
    [
      [-0.17, -0.56],
      [0, -0.66],
      [0.17, -0.56],
      [0, 0.34],
    ],
    "rgba(255,250,225,.4)",
  );
  if (!reducedMotion) {
    const spark = Math.max(0, Math.sin(now / 480)) ** 6;
    if (spark > 0.05) SWB.render.star(pen, 0, -1.38, 0.3 * spark, "#fffbe8", now / 900);
  }
  pen.restore();
};

/* visage : une tête noire, un croissant de lumière sur le bord et deux fentes d'or */
SWB.render.eclSkull = function (pen, x, y, s) {
  pen.save();
  pen.beginPath();
  pen.arc(x, y, s * 0.97, 0, Math.PI * 2);
  eclRim(pen, s * 0.035, 0.75);
  pen.beginPath();
  pen.arc(x, y, s * 0.96, -1.35, 0.25);
  eclRim(pen, s * 0.085, 1);
  pen.restore();
};

SWB.render.eclFace = function (pen, x, y, s, now, expressionMood, hurt) {
  const mood = hurt > 0.35 ? "hit" : expressionMood === "grin" ? "joy" : expressionMood || "base";
  const blink = !reducedMotion && mood !== "out" && now % 4200 < 110;
  const beat = reducedMotion ? 1 : 0.85 + 0.15 * Math.sin(now / 380);
  pen.save();
  pen.translate(x, y);
  pen.scale(s, s);
  for (const side of [-1, 1]) {
    pen.beginPath();
    if (mood === "out") {
      pen.moveTo(side * 0.36 - 0.13, -0.2);
      pen.lineTo(side * 0.36 + 0.13, 0.06);
      pen.moveTo(side * 0.36 + 0.13, -0.2);
      pen.lineTo(side * 0.36 - 0.13, 0.06);
      eclRim(pen, 0.05, 0.45);
      continue;
    }
    if (blink || mood === "hit" || mood === "breath") {
      pen.moveTo(side * 0.2, mood === "hit" ? 0.04 : -0.06);
      pen.lineTo(side * 0.54, mood === "hit" ? -0.12 : -0.06);
      eclRim(pen, 0.065, beat);
      continue;
    }
    if (mood === "joy") {
      pen.moveTo(side * 0.18, 0);
      pen.quadraticCurveTo(side * 0.36, -0.26, side * 0.55, 0);
      eclRim(pen, 0.075, beat);
      continue;
    }
    const open = mood === "shock" ? 0.22 : mood === "sad" ? 0.1 : 0.15;
    const tilt = mood === "sad" ? 0.12 : mood === "hard" ? -0.2 : -0.12;
    pen.moveTo(side * 0.16, -0.02 - tilt * 0.4);
    pen.quadraticCurveTo(side * 0.34, -0.06 - open, side * 0.6, -0.06 + tilt);
    pen.quadraticCurveTo(side * 0.42, -0.02 + open, side * 0.16, -0.02 - tilt * 0.4);
    pen.closePath();
    eclRim(pen, 0.06, beat);
    pen.fillStyle = "#fffbe8";
    pen.fill();
  }
  pen.beginPath();
  if (mood === "joy") {
    pen.moveTo(-0.3, 0.38);
    pen.quadraticCurveTo(0, 0.64, 0.3, 0.38);
  } else if (mood === "shock") {
    pen.ellipse(0, 0.48, 0.1, 0.13, 0, 0, Math.PI * 2);
  } else if (mood === "sad" || mood === "out") {
    pen.moveTo(-0.2, 0.52);
    pen.quadraticCurveTo(0, 0.4, 0.2, 0.52);
  } else {
    pen.moveTo(-0.17, 0.47);
    pen.lineTo(0.17, 0.47);
  }
  eclRim(pen, 0.035, 0.8);
  pen.restore();
};

/* bras et jambes : le contour s'allume, l'intérieur reste noir */
const eclLimb = (pen, points, w) => {
  const path = () => {
    pen.beginPath();
    points.forEach((point, index) => (index ? pen.lineTo(point.x, point.y) : pen.moveTo(point.x, point.y)));
  };
  pen.save();
  pen.lineCap = "round";
  pen.lineJoin = "round";
  for (const [color, width, alpha] of [
    ["#ff8a00", 1.62, 0.2],
    [ECL_GOLD, 1.3, 1],
    [ECL_LIGHT, 1.14, 1],
    [ECL_BLACK, 1.04, 1],
  ]) {
    path();
    pen.save();
    pen.globalAlpha *= alpha;
    pen.strokeStyle = color;
    pen.lineWidth = w * width;
    pen.stroke();
    pen.restore();
  }
  /* reflet discret, pour garder du volume */
  path();
  pen.strokeStyle = "rgba(255,255,255,.09)";
  pen.lineWidth = w * 0.3;
  pen.stroke();
  pen.restore();
};

const eclRing = (pen, from, to, at, w, u) => {
  const x = lerp(from.x, to.x, at);
  const y = lerp(from.y, to.y, at);
  const angle = Math.atan2(to.y - from.y, to.x - from.x) + Math.PI / 2;
  pen.beginPath();
  pen.moveTo(x - Math.cos(angle) * w, y - Math.sin(angle) * w);
  pen.lineTo(x + Math.cos(angle) * w, y + Math.sin(angle) * w);
  eclRim(pen, u * 0.06, 0.9);
};

SWB.render.eclOutfit = function (pen, e, t, at, legs) {
  const { u, t: now, front } = t;
  const hip = t.hip || { x: t.cbx, y: t.bot };
  legs((limb, side) => {
    const knee = { x: limb.kx, y: limb.ky };
    const foot = { x: limb.fx, y: limb.fy };
    eclLimb(pen, [{ x: hip.x + side * 0.12 * u, y: hip.y + 0.1 * u }, knee, foot], u * 0.36);
    eclRing(pen, knee, foot, 0.72, u * 0.2, u);
  });
  pen.save();
  clipTorso(pen);
  const top = at(0, 0);
  const low = at(1, 0);
  const cloth = pen.createLinearGradient(at(0.2, -1).x, 0, at(0.2, 1).x, 0);
  cloth.addColorStop(0, "#17171b");
  cloth.addColorStop(0.5, ECL_BLACK);
  cloth.addColorStop(1, "#1f1f24");
  pen.fillStyle = cloth;
  pen.fillRect(top.x - u * 3, top.y - u, u * 6, low.y - top.y + u * 2);
  if (front) {
    /* plis en lames, comme sur la couronne */
    for (const side of [-1, 1]) {
      const fold = [at(0.02, side * 0.25), at(0.52, side * 0.95), at(0.72, side * 0.7), at(0.2, side * 0.1)];
      eclPoly(
        pen,
        fold.map((point) => [point.x, point.y]),
        "rgba(255,255,255,.06)",
      );
      const belly = [at(0.98, side * 0.1), at(0.6, side * 0.95), at(0.98, side * 0.95)];
      eclPoly(
        pen,
        belly.map((point) => [point.x, point.y]),
        "rgba(0,0,0,.5)",
      );
    }
  }
  for (const side of [-1, 1]) {
    pen.beginPath();
    for (let i = 0; i <= 7; i++) {
      const point = at(i / 7, side * 0.98);
      if (i) pen.lineTo(point.x, point.y);
      else pen.moveTo(point.x, point.y);
    }
    eclRim(pen, u * 0.055, 1);
  }
  const belt = [at(0.93, -1), at(0.93, 1)];
  pen.beginPath();
  pen.moveTo(belt[0].x, belt[0].y);
  pen.quadraticCurveTo(low.x, belt[0].y + u * 0.08, belt[1].x, belt[1].y);
  eclRim(pen, u * 0.05, 0.9);
  pen.restore();
  /* au cœur, l'éclipse ; dans le dos, elle est deux fois plus grande */
  const heart = at(front ? 0.33 : 0.4, 0);
  SWB.render.eclDisc(pen, heart.x, heart.y, u * (front ? 0.2 : 0.36), now, front ? 0.9 : 1);
};

SWB.render.eclArm = function (pen, shoulder, elbow, hand, size) {
  const u = size / 0.3;
  const wrist = { x: lerp(elbow.x, hand.x, 0.82), y: lerp(elbow.y, hand.y, 0.82) };
  eclLimb(pen, [shoulder, elbow, wrist], u * 0.29);
  eclRing(pen, elbow, wrist, 0.86, u * 0.17, u);
};

/* gants : cuir noir, cercle d'or au poignet et croissant sur les phalanges */
SWB.render.eclGlove = function (pen, x, y, s, angle, look, now, side, facing) {
  const beat = reducedMotion ? 0.8 : 0.75 + 0.25 * Math.sin(now / 420 + (side || 0));
  const flip = facing ? 1 : -(side || 1);
  pen.save();
  pen.translate(x, y);
  pen.rotate(facing ? 0 : angle);
  pen.scale(s, s);
  const glow = pen.createRadialGradient(0, 0, 0.8, 0, 0, 1.75);
  glow.addColorStop(0, "rgba(255,170,30," + 0.42 * beat + ")");
  glow.addColorStop(1, "rgba(255,140,0,0)");
  pen.fillStyle = glow;
  pen.fillRect(-1.8, -1.8, 3.6, 3.6);
  if (!facing) {
    pen.fillStyle = "#0c0c0f";
    pen.beginPath();
    pen.moveTo(-0.72, -0.6);
    pen.lineTo(-1.52, -0.52);
    pen.lineTo(-1.52, 0.52);
    pen.lineTo(-0.72, 0.6);
    pen.closePath();
    eclRim(pen, 0.07, 0.9);
    pen.fill();
    for (const at of [-1.42, -1.02]) {
      pen.beginPath();
      pen.moveTo(at, -0.53);
      pen.quadraticCurveTo(at - 0.1, 0, at, 0.53);
      eclRim(pen, 0.1, 1);
    }
  }
  const fist = () => {
    pen.beginPath();
    if (facing) pen.arc(0, 0, 0.98, 0, Math.PI * 2);
    else pen.ellipse(0, 0, 1.02, 0.88, 0, 0, Math.PI * 2);
  };
  fist();
  eclRim(pen, 0.1, 1);
  fist();
  const leather = pen.createRadialGradient(0.35, -0.4, 0.05, 0, 0, 1.05);
  leather.addColorStop(0, "#3a3a42");
  leather.addColorStop(0.4, "#131317");
  leather.addColorStop(1, "#030304");
  pen.fillStyle = leather;
  pen.fill();
  /* pouce */
  if (!facing) {
    pen.beginPath();
    pen.ellipse(-0.02, flip * 0.62, 0.5, 0.27, flip * 0.24, 0, Math.PI * 2);
    eclRim(pen, 0.045, 0.8);
    pen.fillStyle = "#0e0e11";
    pen.fill();
  }
  /* croissant */
  pen.beginPath();
  pen.arc(facing ? 0 : 0.36, facing ? -0.08 : -flip * 0.14, facing ? 0.46 : 0.33, -1.7, 0.75);
  eclRim(pen, 0.075, 0.6 + 0.5 * beat);
  pen.restore();
};
