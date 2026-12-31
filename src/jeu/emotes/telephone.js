/* « Sur mon téléphone » : les gants coincés sous le bras, les mains nues, le téléphone tenu pour de vrai (temps : PHONE) */

/* la bande qui dépasse du poignet : sous ses gants, un boxeur a les mains bandées */
const HAND_WRAP = "#f4efe3";

/* RÉGLAGE : la taille du téléphone et de la main qui le tient */
const PHONE_SIZE = 1.1;

/* tout ce que le dessin d'une image demande ; rend null pour les autres emotes */
SWB.emotes.phoneScene = function (emo, look, front) {
  if (emo?.id !== PHONE.id || !look) return null;
  const gloves = !BARE_HANDS.has(look.gtype);
  const frame = SWB.emotes.emoteFrame(PHONE.id + phoneFilm(front, gloves), game.vt - emo.t0);
  const { ms } = frame;
  const during = (from, to) => gloves && ms >= from && ms < to;
  const bareR = !gloves || during(PHONE.offR, PHONE.onR);
  const bareL = !gloves || during(PHONE.offL, PHONE.onL);
  frame.bare = (bareR ? "R" : "") + (bareL ? "L" : "");
  frame.bareLook = gloves ? SWB.emotes.handLook(look) : look;
  if (frame.bk) frame.hR = "plate";
  else if (bareR) frame.hR = "griffe";
  if (bareL) frame.hL ??= "griffe";
  frame.phone = {
    ms,
    front,
    look,
    sound: { id: PHONE.id + (gloves ? "" : ":nues"), t0: emo.t0 },
    held: ms >= PHONE.out && ms < PHONE.away,
    tuckR: during(PHONE.offR, PHONE.onR),
    tuckL: during(PHONE.tuckL, PHONE.pullL),
    /* le gant gauche, dans la main droite */
    carried: during(PHONE.offL, PHONE.tuckL) || during(PHONE.pullL, PHONE.onL),
  };
  return frame;
};

/* où les gants sont coincés, depuis l'épaule gauche (x vers l'extérieur) */
const TUCKED = { R: [-0.1, 0.5, 2.0], L: [-0.06, 0.84, 1.75] };
const drawTucked = function (pen, look, side, x, y, u, out, turn) {
  look = SWB.emotes.emptyGloves(look);
  SWB.render.drawPlayerGlove(pen, x, y, 0.285 * u, look, game.vt, side, out > 0 ? turn : Math.PI - turn);
};

/* sous le bras gauche, avant de le dessiner. `out` : le côté de l'écran où ce bras s'écarte */
SWB.emotes.phoneUnderArm = function (pen, { look, tuckR, tuckL }, shoulder, u, out) {
  for (const [hand, side, there] of [
    ["R", 1, tuckR],
    ["L", -1, tuckL],
  ]) {
    if (!there) continue;
    const [x, y, turn] = TUCKED[hand];
    drawTucked(pen, look, side, shoulder.x + out * x * u, shoulder.y + y * u, u, out, turn);
  }
};

/* une main nue, à la place du gant */
SWB.emotes.phoneHand = function (pen, frame, hand, { wrist, at, angle, size, u, out }) {
  const { phone, bare, bareLook } = frame;
  if (!bare.includes(hand)) return false;
  if (hand === "R" && phone.carried) {
    const turn = 0.12;
    drawTucked(pen, phone.look, -1, at.x - out * 0.27 * u, at.y + 0.03 * u, u, out, turn);
  }
  pen.save();
  pen.lineCap = "round";
  pen.lineJoin = "round";
  if (hand === "R" && phone.held) SWB.emotes.drawHeldPhone(pen, phone, wrist, angle, u, out, bareLook);
  else {
    wrap(pen, wrist, angle, u, bareLook);
    const pose = hand === "R" ? frame.hR : frame.hL;
    /* le pouce reste côté corps, ou vers le haut */
    const thumb = Math.sin(angle) * out - 0.9 * Math.cos(angle) < 0 ? -1 : 1;
    SWB.render.drawHandShape(pen, wrist, angle, size, bareLook, thumb, pose, null);
  }
  pen.restore();
  return true;
};

/* deux tours de bande au poignet */
const wrap = function (pen, wrist, angle, u, look) {
  if (mecWorn(look)) return mecCuff(pen, wrist, angle, 0.44 * u);
  const dx = Math.cos(angle) * u;
  const dy = Math.sin(angle) * u;
  pen.save();
  pen.lineCap = "butt";
  pen.strokeStyle = COLORS.ink;
  pen.lineWidth = 0.3 * u;
  SWB.engine.line(pen, wrist.x - dx * 0.2, wrist.y - dy * 0.2, wrist.x + dx * 0.1, wrist.y + dy * 0.1);
  pen.strokeStyle = HAND_WRAP;
  pen.lineWidth = 0.22 * u;
  SWB.engine.line(pen, wrist.x - dx * 0.165, wrist.y - dy * 0.165, wrist.x + dx * 0.1, wrist.y + dy * 0.1);
  pen.strokeStyle = "rgba(120,100,80,.55)";
  pen.lineWidth = 0.022 * u;
  for (const t of [-0.1, -0.02]) {
    const x = wrist.x + dx * t;
    const y = wrist.y + dy * t;
    SWB.engine.line(pen, x - dy * 0.11 - dx * 0.02, y + dx * 0.11 - dy * 0.02, x + dy * 0.11, y - dx * 0.11);
  }
  pen.restore();
};

/* le téléphone dans la main. De face, on en voit le dos et les doigts qui le tiennent ; de dos, l'écran et le pouce */
SWB.emotes.drawHeldPhone = function (pen, { ms, front }, wrist, angle, u, out, look) {
  const skin = look.skinHead || DEFAULT_SKIN;
  const ink = look.handInk || COLORS.ink;
  /* le pouce fait défiler l'écran par petits coups */
  const beat = reducedMotion ? 0 : ms / 430;
  const flick = beat % 1 < 0.45 ? Math.sin(((beat % 1) / 0.45) * Math.PI) : 0;
  const finger = (width, ...points) => {
    pen.strokeStyle = ink;
    pen.lineWidth = width + 0.06;
    SWB.engine.line(pen, ...points);
    pen.strokeStyle = skin;
    pen.lineWidth = width;
    SWB.engine.line(pen, ...points);
  };
  const palm = (x, y, rx, ry) => {
    pen.fillStyle = skin;
    pen.strokeStyle = ink;
    pen.lineWidth = 0.045;
    pen.beginPath();
    pen.ellipse(x, y, rx, ry, 0, 0, Math.PI * 2);
    pen.fill();
    pen.stroke();
  };
  const slab = (x, y, width, height, radius) => {
    pen.beginPath();
    pen.roundRect(x, y, width, height, radius);
  };
  wrap(pen, wrist, angle, u, look);
  pen.save();
  /* la paume prolonge le poignet */
  pen.translate(wrist.x + Math.cos(angle) * 0.12 * u, wrist.y + Math.sin(angle) * 0.12 * u);
  pen.scale(out * PHONE_SIZE * u, PHONE_SIZE * u);
  pen.rotate(front ? 0.1 : 0.14);
  pen.translate(-0.17, -0.23);
  if (front) {
    /* le pouce, de l'autre côté */
    finger(0.12, 0.17, 0.2, 0.215, -0.02 - 0.07 * flick);
  } else {
    for (let i = 0; i < 4; i++) finger(0.1, 0.05, 0.02 + i * 0.12, -0.225, 0.01 + i * 0.12);
    palm(0.15, 0.25, 0.17, 0.21);
  }
  pen.fillStyle = "rgba(130,214,255,.45)";
  slab(-0.25, -0.56, 0.5, 0.9, 0.11);
  pen.fill();
  pen.fillStyle = front ? "#e8edf6" : "#20242f";
  pen.strokeStyle = COLORS.ink;
  pen.lineWidth = 0.045;
  slab(-0.205, -0.515, 0.41, 0.81, 0.075);
  pen.fill();
  pen.stroke();
  if (front) phoneBack(pen, slab);
  else phoneScreen(pen, slab, beat);
  if (front) {
    /* la paume derrière, quatre doigts qui passent sur le dos du téléphone */
    palm(0.17, 0.23, 0.15, 0.2);
    for (let i = 3; i >= 0; i--) {
      const y = 0.03 + i * 0.112;
      finger(0.098, 0.15, y + 0.035, 0.0, y, -0.185, y + 0.012);
      pen.strokeStyle = look.handInk || "rgba(60,34,24,.3)";
      pen.lineWidth = 0.02;
      SWB.engine.line(pen, 0.035, y - 0.03, 0.035, y + 0.035);
      SWB.engine.line(pen, -0.09, y - 0.03, -0.09, y + 0.038);
    }
  } else {
    /* le pouce sur l'écran, avec son ongle */
    const x = 0.01;
    const y = 0.06 - 0.13 * flick;
    finger(0.125, 0.2, 0.27, 0.14, 0.14 - 0.04 * flick, x, y);
    pen.fillStyle = "rgba(255,255,255,.5)";
    pen.beginPath();
    pen.ellipse(x - 0.012, y - 0.014, 0.043, 0.03, 0.75, 0, Math.PI * 2);
    pen.fill();
  }
  pen.restore();
};

const phoneBack = function (pen, slab) {
  pen.fillStyle = "rgba(70,90,130,.2)";
  slab(0.115, -0.49, 0.065, 0.76, 0.03);
  pen.fill();
  pen.fillStyle = "#aebbd0";
  slab(-0.165, -0.475, 0.19, 0.2, 0.05);
  pen.fill();
  for (const [x, y] of [
    [-0.115, -0.425],
    [-0.115, -0.33],
    [-0.028, -0.378],
  ]) {
    for (const [color, radius, shift] of [
      ["#0b0d14", 0.037, 0],
      ["#7fd0ff", 0.012, -0.011],
    ]) {
      pen.fillStyle = color;
      pen.beginPath();
      pen.arc(x + shift, y + shift, radius, 0, Math.PI * 2);
      pen.fill();
    }
  }
};

/* une conversation qui défile */
const phoneScreen = function (pen, slab, beat) {
  pen.save();
  pen.fillStyle = "#eaf1fb";
  slab(-0.17, -0.475, 0.34, 0.73, 0.045);
  pen.fill();
  pen.clip();
  const step = Math.floor(beat);
  const part = Math.min(1, (beat - step) / 0.45);
  const scroll = step + part * (2 - part);
  for (let i = Math.floor(scroll); i < scroll + 7; i++) {
    const mine = (i * 7) % 5 < 2;
    const width = 0.13 + 0.1 * (((i * 13) % 7) / 6);
    pen.fillStyle = mine ? "#35c46a" : "#c3cede";
    slab(mine ? 0.145 - width : -0.145, -0.385 + (i - scroll) * 0.115, width, 0.082, 0.035);
    pen.fill();
  }
  pen.fillStyle = "#2b6cf0";
  pen.fillRect(-0.2, -0.5, 0.4, 0.095);
  pen.restore();
};

/* le marteau, s'il en a un, reste planté à côté de lui */
SWB.emotes.phoneHammer = function (pen, look, x, u, ground) {
  if (look.gfx === "hammer")
    SWB.render.drawHammer(pen, x + 1.75 * u, ground - 0.95 * u, Math.PI / 2 + 0.12, 0.78 * u, game.vt);
};
