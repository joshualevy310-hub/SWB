/* Le violon et la tomate : posés dans les mains du boxeur, là où elles sont vraiment */

/* ce qu'il faut savoir des mains pendant l'emote ; ne fait rien pour les autres emotes */
SWB.emotes.holdProp = function (emote, frame, u) {
  if (emote.id === "e-violon") {
    frame.marks = {};
    frame.grip = (pen, side, hand, angle) => {
      if (side < 0) SWB.emotes.drawViolin(pen, frame.marks.neck, hand, u);
      else SWB.emotes.drawBow(pen, hand, violinLine(frame.marks.neck, frame.marks[-1], u), u);
    };
  } else if (frame.fx === "tomato" && frame.ms < TOMATO.release) {
    frame.grip = (pen, side, hand, angle, size) => {
      if (side < 0) return;
      /* au creux de la main, sous les doigts */
      const at = { x: hand.x + Math.cos(angle) * size * 0.75, y: hand.y + Math.sin(angle) * size * 0.75 };
      emote.held = at;
      SWB.emotes.drawTomato(pen, at.x, at.y, u);
    };
  }
};

const TOMATO = { release: 480, splash: 920, end: 1700 };

SWB.emotes.drawTomato = function (pen, x, y, u, size = 1) {
  pen.save();
  pen.translate(x, y);
  pen.scale(u * size, u * size);
  pen.fillStyle = "#e8301c";
  pen.strokeStyle = COLORS.ink;
  pen.lineWidth = 0.04;
  pen.beginPath();
  pen.arc(0, 0, 0.2, 0, Math.PI * 2);
  pen.fill();
  pen.stroke();
  pen.fillStyle = "#3fae3a";
  for (let i = 0; i < 5; i++) {
    const angle = -Math.PI / 2 + (i - 2) * 0.5;
    pen.beginPath();
    pen.ellipse(Math.cos(angle) * 0.08, -0.17 + Math.sin(angle) * 0.03, 0.06, 0.025, angle, 0, Math.PI * 2);
    pen.fill();
  }
  pen.fillStyle = "rgba(255,255,255,0.55)";
  pen.beginPath();
  pen.arc(-0.07, -0.06, 0.05, 0, Math.PI * 2);
  pen.fill();
  pen.restore();
};

/* la tomate en l'air, puis écrasée. `x`, `y` : la tête du lanceur ; `from` : l'endroit où sa main l'a lâchée */
SWB.emotes.drawTomatoFx = function (pen, { ms, front }, x, y, u, from) {
  if (ms < TOMATO.release) return;
  from ??= { x: x + 0.6 * u, y: y - 0.8 * u };
  const to = front ? { x, y: y + 4.4 * u, size: 4.6 } : { x, y: y - 4.3 * u, size: 0.4 };
  if (ms < TOMATO.splash) {
    const p = (ms - TOMATO.release) / (TOMATO.splash - TOMATO.release);
    const arc = Math.sin(p * Math.PI) * u * (front ? 1.2 : 0.9);
    SWB.emotes.drawTomato(pen, lerp(from.x, to.x, p), lerp(from.y, to.y, p) - arc, u, lerp(1, to.size, p));
    return;
  }
  const p = (ms - TOMATO.splash) / (TOMATO.end - TOMATO.splash);
  const wide = u * to.size * 1.25 * (1 + p * 0.15);
  const random = SWB.combat.mulberry32(7);
  const blob = (dx, dy, radius) => {
    pen.beginPath();
    pen.arc(to.x + dx, to.y + dy, radius, 0, Math.PI * 2);
    pen.fill();
  };
  pen.save();
  pen.globalAlpha = Math.max(0, 1 - p * p);
  pen.fillStyle = "#d8261a";
  blob(0, 0, 0.22 * wide);
  for (let i = 0; i < 9; i++) {
    const angle = (i / 9) * Math.PI * 2 + random();
    const far = wide * (0.22 + random() * 0.2);
    blob(Math.cos(angle) * far, Math.sin(angle) * far, wide * (0.05 + random() * 0.07));
  }
  for (let i = 0; i < 3; i++) {
    const dx = (random() - 0.5) * wide * 0.35;
    const drip = wide * (0.15 + random() * 0.25) * Math.min(1, p * 3);
    pen.fillRect(to.x + dx - wide * 0.03, to.y, wide * 0.06, wide * 0.15 + drip);
    blob(dx, wide * 0.15 + drip, wide * 0.04);
  }
  pen.fillStyle = "#ffd23f";
  for (let i = 0; i < 6; i++) {
    const [dx, dy] = [random() - 0.5, random() - 0.5];
    pen.beginPath();
    pen.ellipse(to.x + dx * wide * 0.3, to.y + dy * wide * 0.3, wide * 0.025, wide * 0.015, i, 0, Math.PI * 2);
    pen.fill();
  }
  pen.restore();
};

/* du menton jusqu'à la main gauche : la ligne que suit le violon */
const violinLine = (neck, hand, u) => {
  const x = neck.x + 0.17 * (hand.x - neck.x);
  const y = neck.y + 0.06 * u;
  return { x, y, angle: Math.atan2(hand.y - y, hand.x - x) };
};

SWB.emotes.drawViolin = function (pen, neck, hand, u) {
  const { x, y, angle } = violinLine(neck, hand, u);
  const mirror = Math.cos(angle) < 0 ? -1 : 1;
  pen.save();
  pen.translate(x, y);
  pen.rotate(angle);
  pen.scale(u, u * mirror);
  pen.lineJoin = pen.lineCap = "round";
  /* la volute et ses chevilles, derrière la main */
  pen.strokeStyle = COLORS.ink;
  pen.lineWidth = 0.15;
  SWB.engine.line(pen, 0.7, 0, 1.3, 0);
  pen.strokeStyle = "#7a3413";
  pen.lineWidth = 0.09;
  SWB.engine.line(pen, 0.7, 0, 1.3, 0);
  pen.lineWidth = 0.035;
  pen.strokeStyle = COLORS.ink;
  for (const at of [1.18, 1.27]) SWB.engine.line(pen, at, -0.12, at, 0.12);
  pen.fillStyle = "#7a3413";
  pen.beginPath();
  pen.arc(1.36, -0.03, 0.075, 0, Math.PI * 2);
  pen.fill();
  pen.stroke();
  /* la caisse : deux ventres et une taille */
  pen.beginPath();
  pen.moveTo(0, 0);
  pen.bezierCurveTo(-0.01, -0.25, 0.27, -0.27, 0.32, -0.15);
  pen.bezierCurveTo(0.35, -0.09, 0.43, -0.09, 0.46, -0.14);
  pen.bezierCurveTo(0.51, -0.24, 0.75, -0.19, 0.76, 0);
  pen.bezierCurveTo(0.75, 0.19, 0.51, 0.24, 0.46, 0.14);
  pen.bezierCurveTo(0.43, 0.09, 0.35, 0.09, 0.32, 0.15);
  pen.bezierCurveTo(0.27, 0.27, -0.01, 0.25, 0, 0);
  pen.closePath();
  pen.fillStyle = "#c2611f";
  pen.strokeStyle = COLORS.ink;
  pen.lineWidth = 0.055;
  pen.stroke();
  pen.fill();
  pen.save();
  pen.clip();
  pen.fillStyle = "rgba(255,196,110,.5)";
  pen.beginPath();
  pen.ellipse(0.3, -0.13, 0.33, 0.075, 0, 0, Math.PI * 2);
  pen.fill();
  pen.strokeStyle = "rgba(92,36,8,.75)";
  pen.lineWidth = 0.035;
  for (const [x, radiusX, radiusY] of [
    [0.17, 0.17, 0.2],
    [0.61, 0.15, 0.17],
  ]) {
    pen.beginPath();
    pen.ellipse(x, 0, radiusX, radiusY, 0, 0, Math.PI * 2);
    pen.stroke();
  }
  pen.restore();
  /* les ouïes, le cordier, le chevalet, la touche et les cordes */
  pen.strokeStyle = "#3a1605";
  pen.lineWidth = 0.028;
  for (const side of [-1, 1]) {
    pen.beginPath();
    pen.moveTo(0.29, side * 0.1);
    pen.quadraticCurveTo(0.38, side * 0.04, 0.47, side * 0.105);
    pen.stroke();
  }
  pen.strokeStyle = "#1c1412";
  pen.lineWidth = 0.07;
  SWB.engine.line(pen, 0.07, 0, 0.22, 0);
  SWB.engine.line(pen, 0.52, 0, 1.05, 0);
  pen.strokeStyle = "#f3dcae";
  pen.lineWidth = 0.03;
  SWB.engine.line(pen, 0.36, -0.06, 0.36, 0.06);
  pen.strokeStyle = "rgba(255,255,255,.75)";
  pen.lineWidth = 0.01;
  for (const y of [-0.021, 0.021]) SWB.engine.line(pen, 0.2, y, 1.16, y * 0.7);
  pen.restore();
};

/* l'archet, tenu par la main droite, frotte les cordes entre le chevalet et la touche */
SWB.emotes.drawBow = function (pen, hand, violin, u) {
  const string = { x: violin.x + Math.cos(violin.angle) * 0.45 * u, y: violin.y + Math.sin(violin.angle) * 0.45 * u };
  pen.save();
  pen.translate(hand.x, hand.y);
  pen.rotate(Math.atan2(string.y - hand.y, string.x - hand.x));
  pen.scale(u, u);
  pen.lineCap = "round";
  pen.strokeStyle = COLORS.ink;
  pen.lineWidth = 0.075;
  SWB.engine.line(pen, -0.12, -0.05, 1.42, -0.07);
  pen.strokeStyle = "#8a4a1c";
  pen.lineWidth = 0.035;
  SWB.engine.line(pen, -0.12, -0.05, 1.42, -0.07);
  pen.strokeStyle = COLORS.ink;
  pen.lineWidth = 0.05;
  SWB.engine.line(pen, 0.05, 0.03, 1.4, 0.0);
  pen.strokeStyle = "#fbf6e9";
  pen.lineWidth = 0.026;
  SWB.engine.line(pen, 0.05, 0.03, 1.4, 0.0);
  pen.restore();
};
