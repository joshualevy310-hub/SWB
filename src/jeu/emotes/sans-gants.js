/* « Même sans gants » : les gants qui tombent, le haut qui se déchire, le torse, l'aura (temps : STRIP) */

/* ce qui se porte sur la main sans être un gant : rien à enlever */
const BARE_HANDS = new Set(["bare", "wrap", "daily", "potele", "knuckle"]);
/* du bas de la tenue, tout ce qui reste une fois le haut arraché */
const BOTTOM_KEYS = [
  "pants",
  "stripe",
  "baggy",
  "slim",
  "camo",
  "jogAsym",
  "socks",
  "shortcol",
  "tail",
  "tailKind",
  "sol",
];
const BLACK_TEE = "o-tee-du-corps";
const stripStates = new WeakMap();
const stripLooks = new WeakMap();
const bareLooks = new WeakMap();
const emptyLooks = new WeakMap();

/* la tenue sans son haut */
const topless = function (id) {
  const outfit = OUTFITS[id];
  if (!outfit) return "o-aucune";
  const bottom = "torse:" + id;
  if (!OUTFITS[bottom]) {
    const kept = BOTTOM_KEYS.filter((key) => outfit[key]).map((key) => [key, outfit[key]]);
    OUTFITS[bottom] = outfit.rue ? { rue: outfit.rue, topless: true } : Object.fromEntries(kept);
    if (outfit.pants && outfit.fx && !outfit.dress) OUTFITS[bottom].legsOf = id;
  }
  return bottom;
};

/* le même boxeur, mains nues */
SWB.emotes.handLook = function (look) {
  let bare = bareLooks.get(look);
  if (!bare) {
    bare = { ...look, gtype: "bare", gid: "g-mains", gloves: null, gfx: null, gpat: null, gwrist: null };
    Object.assign(bare, { ghemo: false, gglow: false, grain: false, tierGlove39: 0 });
    if (mecWorn(look)) Object.assign(bare, mecInk.hand);
    bareLooks.set(look, bare);
  }
  return bare;
};

/* et ses gants sans personne dedans : plus de doigts qui en sortent */
SWB.emotes.emptyGloves = function (look) {
  let empty = emptyLooks.get(look);
  if (!empty) emptyLooks.set(look, (empty = { ...look, empty: true, skinHead: "#241c2b" }));
  return empty;
};

/* les apparences dont l'emote a besoin, calculées une seule fois par équipement */
SWB.emotes.stripLooks = function (look) {
  let looks = stripLooks.get(look);
  if (looks) return looks;
  const outfit = OUTFITS[look.outfit];
  /* un robot n'a pas de haut à déchirer */
  const covered = !!(outfit?.top || outfit?.rue) && !look.mec;
  const nude = look.mec || look.body === "b-athlete" || !!outfit?.ath || !!look.bodyCol;
  OUTFITS[BLACK_TEE] ??= { top: "#1b1e29", sleeve: "short" };
  looks = {
    gloves: !BARE_HANDS.has(look.gtype),
    top: covered || !nude,
    /* sans tenue, le corps noir se déchire comme un t-shirt noir */
    dressed: covered ? look : { ...look, outfit: BLACK_TEE },
    calm: { ...look, aura: null },
    bare: look.mec
      ? { ...look, aura: null }
      : {
          ...look,
          aura: null,
          body: "b-athlete",
          legCol: look.bodyCol || (nude ? null : COLORS.ink),
          outfit: topless(look.outfit),
          tierOut39: 0,
        },
    hand: SWB.emotes.handLook(look),
  };
  looks.shining = { ...looks.bare, aura: look.aura };
  stripLooks.set(look, looks);
  return looks;
};

/* où en est l'emote : le temps saute ce qui n'a pas lieu d'être */
SWB.emotes.stripTime = function (looks, ms) {
  if (!looks.gloves && ms > STRIP.look) ms += STRIP.shirt - STRIP.look;
  if (!looks.top && ms > STRIP.shirt) ms += STRIP.wide - STRIP.shirt;
  return ms;
};

/* tout ce que le dessin d'une image demande ; rend null pour les autres emotes */
SWB.emotes.stripScene = function (emo, rig, look) {
  if (emo.id !== STRIP.id || !look) return null;
  const looks = SWB.emotes.stripLooks(look);
  const ms = SWB.emotes.stripTime(looks, game.vt - emo.t0);
  const frame = SWB.emotes.emoteFrame(emo.id, ms);
  /* déjà torse nu : les bras glissent au lieu de sauter le passage du haut */
  if (!looks.top && ms > STRIP.wide && ms < STRIP.wide + 260) {
    const from = SWB.emotes.emoteFrame(emo.id, STRIP.shirt);
    Object.assign(frame, SWB.emotes.emoteMix(from, frame, easeInOutQuad((ms - STRIP.wide) / 260)));
  }
  const off = (side) => looks.gloves && ms >= STRIP["off" + side];
  frame.bare = (off("R") ? "R" : "") + (off("L") ? "L" : "");
  frame.bareLook = looks.hand;
  if (looks.gloves ? frame.bare === "RL" : ms > STRIP.look) {
    const grip = ms < STRIP.dropL ? "R" : ms > STRIP.shirt + 120 && ms < STRIP.wide ? "RL" : "";
    if (grip.includes("R")) frame.hR = "griffe";
    if (grip.includes("L")) frame.hL = "griffe";
  }
  frame.tear = looks.top && ms > STRIP.rip - 330 && ms < STRIP.rip ? (ms - STRIP.rip + 330) / 330 : 0;
  frame.flex = ms < STRIP.slam ? 0 : 1 + 0.35 * Math.max(0, 1 - (ms - STRIP.slam) / 260) + 0.16 * Math.sin(ms / 111);
  if (ms >= STRIP.slam && ms < STRIP.slam + 420 && !reducedMotion) frame.bx += 0.03 * Math.sin(ms * 0.9);
  if (ms >= STRIP.say) frame.say = "Même sans gants.";
  const phys = rig.phys || rig;
  let state = stripStates.get(phys);
  if (!state || state.look !== look || Math.abs(state.t0 - emo.t0) > 1) {
    state = { look, t0: emo.t0, held: {}, cloth: null };
    stripStates.set(phys, state);
  }
  return {
    ms,
    frame,
    looks,
    state,
    dbg: {},
    sound: { id: STRIP.id + (looks.gloves ? "" : ":nues") + (looks.top ? "" : ":torse"), t0: emo.t0 },
    look: ms < STRIP.rip && looks.top ? looks.calm : ms < STRIP.slam ? looks.bare : looks.shining,
  };
};

/* la fente qui s'ouvre au col quand il tire */
SWB.emotes.drawTear = function (pen, neck, hip, u, k, skin) {
  const depth = (0.16 + 0.62 * k * k) * (hip.y - neck.y);
  const wide = (0.13 + 0.13 * k) * u;
  const at = (side, t) => [
    lerp(neck.x, hip.x, (t * depth) / (hip.y - neck.y)) + side * wide * (1 - t),
    neck.y - 0.03 * u + t * depth,
  ];
  pen.save();
  pen.beginPath();
  pen.moveTo(...at(-1, 0));
  for (const t of [0.25, 0.5, 0.75]) {
    const [x, y] = at(-1, t);
    pen.lineTo(x + 0.05 * u, y - 0.03 * u);
    pen.lineTo(x - 0.02 * u, y + 0.02 * u);
  }
  pen.lineTo(...at(0, 1));
  for (const t of [0.7, 0.45, 0.2]) {
    const [x, y] = at(1, t);
    pen.lineTo(x + 0.02 * u, y + 0.02 * u);
    pen.lineTo(x - 0.05 * u, y - 0.03 * u);
  }
  pen.lineTo(...at(1, 0));
  pen.closePath();
  pen.fillStyle = skin;
  pen.strokeStyle = COLORS.ink;
  pen.lineWidth = 0.045 * u;
  pen.lineJoin = "round";
  pen.fill();
  pen.stroke();
  pen.restore();
};

/* trapèzes et bras gonflés : seulement quand il contracte */
SWB.emotes.drawTraps = function (pen, neck, u, skin, half) {
  pen.save();
  pen.fillStyle = skin;
  pen.strokeStyle = COLORS.ink;
  pen.lineWidth = 0.045 * u;
  pen.lineJoin = "round";
  for (const side of [-1, 1]) {
    pen.beginPath();
    pen.moveTo(neck.x, neck.y - 0.2 * u);
    pen.quadraticCurveTo(neck.x + side * 0.34 * u, neck.y - 0.2 * u, neck.x + side * half * 0.92 * u, neck.y + 0.1 * u);
    pen.stroke();
    pen.lineTo(neck.x, neck.y + 0.12 * u);
    pen.fill();
  }
  pen.restore();
};
SWB.emotes.drawPump = function (pen, shoulder, elbow, wrist, u, skin, k, side) {
  const angle = Math.atan2(elbow.y - shoulder.y, elbow.x - shoulder.x);
  const long = Math.hypot(elbow.x - shoulder.x, elbow.y - shoulder.y);
  const bulge = (0.2 + 0.05 * k) * u;
  const blob = (x, y, rx, ry, turn) => {
    pen.beginPath();
    pen.ellipse(x, y, rx, ry, turn, 0, Math.PI * 2);
  };
  const arm = [lerp(shoulder.x, elbow.x, 0.56), lerp(shoulder.y, elbow.y, 0.56), long * 0.4, bulge, angle];
  const fore = Math.atan2(wrist.y - elbow.y, wrist.x - elbow.x);
  const under = [lerp(elbow.x, wrist.x, 0.36), lerp(elbow.y, wrist.y, 0.36), long * 0.4, 0.17 * u, fore];
  const ball = [shoulder.x + side * 0.02 * u, shoulder.y + 0.02 * u, (0.22 + 0.03 * k) * u, (0.21 + 0.03 * k) * u, 0];
  pen.save();
  pen.strokeStyle = COLORS.ink;
  pen.lineWidth = 0.085 * u;
  for (const shape of [under, arm, ball]) {
    blob(...shape);
    pen.stroke();
  }
  pen.fillStyle = skin;
  for (const shape of [under, arm, ball]) {
    blob(...shape);
    pen.fill();
  }
  /* les creux entre les muscles */
  pen.strokeStyle = "rgba(30,18,24,.34)";
  pen.lineWidth = 0.03 * u;
  pen.lineCap = "round";
  blob(...ball);
  pen.stroke();
  pen.beginPath();
  pen.ellipse(
    arm[0],
    arm[1],
    arm[2] * 0.72,
    bulge * 0.62,
    angle,
    side > 0 ? 0.3 : 0.3 - Math.PI,
    side > 0 ? 2.4 : 2.4 - Math.PI,
  );
  pen.stroke();
  pen.restore();
};

/* le haut, peint une seule fois puis coupé en deux le long d'une déchirure */
const CLOTH_BOX = { left: 1.7, top: 1.1, width: 3.4, height: 5 };
const tearLine = (pen, unit, dx = 0) => {
  for (let i = 0; i <= 26; i++) {
    const jag = (i % 2 ? 0.075 : -0.06) + 0.035 * Math.sin(i * 2.7);
    pen.lineTo((CLOTH_BOX.left + jag) * unit + dx, (i / 26) * CLOTH_BOX.height * unit);
  }
};
SWB.emotes.cutCloth = function (paint, unit) {
  const width = Math.ceil(CLOTH_BOX.width * unit);
  const height = Math.ceil(CLOTH_BOX.height * unit);
  const canvas = () => Object.assign(document.createElement("canvas"), { width, height });
  const whole = canvas();
  paint(whole.getContext("2d"), CLOTH_BOX.left * unit, CLOTH_BOX.top * unit);
  return [-1, 1].map((side) => {
    const half = canvas();
    const pen = half.getContext("2d");
    pen.beginPath();
    pen.moveTo(side < 0 ? 0 : width, 0);
    tearLine(pen, unit);
    pen.lineTo(side < 0 ? 0 : width, height);
    pen.closePath();
    pen.save();
    pen.clip();
    pen.drawImage(whole, 0, 0);
    pen.restore();
    /* le bord arraché : un trait d'encre, puis des fils clairs */
    pen.globalCompositeOperation = "source-atop";
    pen.lineJoin = "round";
    for (const [style, lineWidth, dx] of [
      [COLORS.ink, 0.1, 0],
      ["#ffffff9c", 0.03, side * 0.045],
    ]) {
      pen.strokeStyle = style;
      pen.lineWidth = lineWidth * unit;
      pen.beginPath();
      tearLine(pen, unit, dx * unit);
      pen.stroke();
    }
    return half;
  });
};

/* une chute avec deux rebonds : hauteur et avancée (0 → 1) après `t` secondes */
const bounceFall = function (height, t, bounce = 0.36, gravity = 15) {
  const first = Math.sqrt((2 * height) / gravity);
  const speed = Math.sqrt(2 * height * gravity);
  const spans = [first, (2 * speed * bounce) / gravity, (2 * speed * bounce * bounce) / gravity];
  const total = spans[0] + spans[1] + spans[2];
  const way = clamp(t / total, 0, 1);
  if (t < first) return { y: height - (gravity * t * t) / 2, way, hit: -1 };
  let rest = t - first;
  let up = speed * bounce;
  for (const span of spans.slice(1)) {
    if (rest < span) return { y: up * rest - (gravity * rest * rest) / 2, way, hit: t - first };
    rest -= span;
    up *= bounce;
  }
  return { y: 0, way, hit: t - first };
};

/* `place` : x, y (tête), u, ground (sol), side (sens du boxeur : 1 de dos, -1 de face) */
SWB.emotes.drawStrip = function (pen, scene, place, look, layer) {
  const { ms, looks, state, dbg } = scene;
  const { x, y, u, ground } = place;
  const since = ms - STRIP.slam;
  pen.save();
  pen.lineCap = pen.lineJoin = "round";
  if (layer === "back") {
    /* le marteau reste planté là, il n'en a plus besoin */
    if (look.gfx === "hammer")
      SWB.render.drawHammer(pen, x + 1.75 * u, ground - 0.95 * u, Math.PI / 2 + 0.12, 0.78 * u, game.vt);
    if (since >= 0) SWB.emotes.stripAura(pen, since, place, look, "back");
    pen.restore();
    return;
  }
  /* les deux moitiés du haut */
  if (looks.top && ms >= STRIP.rip && state.cloth) {
    const t = (ms - STRIP.rip) / 1000;
    const neck = y + 0.55 * u;
    const height = (ground - neck) / u - 0.75;
    for (const side of [-1, 1]) {
      const way = clamp(t / 0.95, 0, 1);
      const lift = 0.5 * Math.sin(Math.min(1, t / 0.3) * Math.PI);
      const fall = Math.max(0, t - 0.12) ** 2 * 6.4;
      const landed = clamp((fall - height) / 0.7 + 0.6, 0, 1);
      pen.save();
      pen.translate(
        x + side * (0.12 + 1.5 * (1 - (1 - way) ** 2)) * u,
        neck + (0.75 + Math.min(height - 0.4, fall) - lift * 0.4) * u,
      );
      pen.scale(1, 1 - 0.5 * landed);
      pen.rotate(side * (1.38 * easeInOutQuad(way) + 0.1 * Math.sin(t * 9) * (1 - landed)));
      pen.drawImage(
        state.cloth[side < 0 ? 0 : 1],
        -CLOTH_BOX.left * u,
        -(CLOTH_BOX.top + 0.75) * u,
        CLOTH_BOX.width * u,
        CLOTH_BOX.height * u,
      );
      pen.restore();
    }
    /* des bouts de tissu */
    if (t < 0.9 && !reducedMotion) {
      const outfit = OUTFITS[looks.dressed.outfit];
      pen.fillStyle = outfit.top;
      pen.strokeStyle = COLORS.ink;
      pen.lineWidth = 0.025 * u;
      for (let i = 0; i < 9; i++) {
        const angle = SWB.ui.shardRandom(i + 5) * Math.PI * 2;
        const speed = 1.2 + 2.4 * SWB.ui.shardRandom(i + 40);
        const size = (0.06 + 0.07 * SWB.ui.shardRandom(i + 80)) * u;
        pen.save();
        pen.globalAlpha *= Math.min(1, (0.9 - t) * 3);
        pen.translate(
          x + Math.cos(angle) * speed * t * u,
          neck + (0.7 + Math.sin(angle) * speed * t * 0.7 - t + 3.6 * t * t) * u,
        );
        pen.rotate(angle + t * (8 + i));
        pen.beginPath();
        pen.moveTo(-size, -size * 0.5);
        pen.lineTo(size, -size * 0.8);
        pen.lineTo(size * 0.2, size);
        pen.closePath();
        pen.fill();
        pen.stroke();
        pen.restore();
      }
    }
  }
  /* les gants : tenus par l'autre main, puis lâchés */
  look = SWB.emotes.emptyGloves(look);
  if (looks.gloves)
    for (const [hand, other, side] of [
      ["R", -1, 1],
      ["L", 1, -1],
    ]) {
      if (ms < STRIP["off" + hand]) continue;
      const radius = 0.32 * u;
      const drop = STRIP["drop" + hand];
      if (ms < drop) {
        const arms = dbg.arms?.[other];
        if (!arms) continue;
        const pull = easeInOutQuad(clamp((ms - STRIP["off" + hand]) / 160, 0, 1));
        const angle = lerp(side > 0 ? -0.5 : Math.PI + 0.5, Math.PI / 2, pull);
        state.held[hand] = {
          x: (arms.gl.x + Math.cos(angle) * 0.34 * u - x) / u,
          y: (ground - arms.gl.y - Math.sin(angle) * 0.34 * u) / u,
        };
        SWB.render.drawPlayerGlove(
          pen,
          x + state.held[hand].x * u,
          ground - state.held[hand].y * u,
          radius,
          look,
          game.vt,
          side,
          angle,
        );
        continue;
      }
      const held = (state.held[hand] ??= { x: other * 1.1, y: 2.5 });
      const floor = 0.02;
      const fall = bounceFall(Math.max(0.2, held.y - floor), (ms - drop) / 1000);
      const gx = x + lerp(held.x, other * 1.3, 1 - (1 - fall.way) ** 2) * u;
      const angle = Math.PI / 2 + other * (Math.PI / 2 - 0.12) * fall.way;
      if (fall.hit > 0 && fall.hit < 0.3) {
        const puff = fall.hit / 0.3;
        pen.fillStyle = `rgba(214,206,196,${0.5 * (1 - puff)})`;
        for (const way of [-1, 1]) {
          SWB.engine.circle(pen, gx + way * (0.25 + 0.45 * puff) * u, ground - 0.08 * u, (0.08 + 0.1 * puff) * u);
          pen.fill();
        }
      }
      SWB.render.drawPlayerGlove(pen, gx, ground - (fall.y + floor) * u, radius, look, game.vt, side, angle);
    }
  if (since >= 0) SWB.emotes.stripAura(pen, since, place, look, "front");
  pen.restore();
};

/* son aura éclate : onde au sol, flammes, étincelles. Sans aura équipée, il en a une dorée le temps de l'emote */
SWB.emotes.stripAura = function (pen, since, { x, y, u, ground }, look, layer) {
  const color = SWB.render.emoteColor(auraColorOf(look) || "#ffcf4a", game.vt);
  const rise = Math.min(1, since / 240);
  const burst = rise < 1 ? 1.25 * Math.sin((rise * Math.PI) / 2) : 1 + 0.25 * Math.max(0, 1 - (since - 240) / 420);
  const time = reducedMotion ? 0 : game.vt;
  const middle = y + 1.4 * u;
  if (layer === "back") {
    const strong = look.aura ? 0.62 : 1;
    const glow = pen.createRadialGradient(x, middle, 0.2 * u, x, middle, 3.6 * u * burst);
    glow.addColorStop(0, hexAlpha(color, 0.95 * strong));
    glow.addColorStop(0.45, hexAlpha(color, 0.45 * strong));
    glow.addColorStop(1, hexAlpha(color, 0));
    pen.fillStyle = glow;
    pen.fillRect(x - 5 * u, middle - 5 * u, 10 * u, 10 * u);
    /* trois nappes de flammes, de la plus large à la plus claire */
    const tall = (ground - y) / u + 1.5;
    for (const [scale, alpha, tint, seed] of [
      [1, 0.55, color, 0],
      [0.82, 0.6, SWB.render.mixHex(color, "#ffffff", 0.35), 2],
      [0.62, 0.62, SWB.render.mixHex(color, "#ffffff", 0.75), 5],
    ]) {
      pen.fillStyle = hexAlpha(tint, alpha * strong);
      pen.beginPath();
      pen.moveTo(x - 0.6 * u * scale, ground + 0.16 * u);
      const count = 11;
      const tip = (i) => {
        const at = i / count;
        const edge = Math.sin((0.06 + 0.88 * at) * Math.PI);
        const flick = 0.42 * Math.sin(time / 88 + i * 2.3 + seed) + 0.26 * Math.sin(time / 47 + i * 4.9 + seed);
        return {
          x: x + (at * 2 - 1) * (1.5 + 0.35 * edge) * u * (0.35 + 0.65 * scale) * burst,
          y: ground - Math.max(0.5, (0.7 + (tall - 0.7) * edge ** 0.75) * scale * burst + flick * (0.5 + edge)) * u,
          low: ground - (0.35 + (tall - 1.3) * edge ** 0.9) * scale * burst * u,
        };
      };
      for (let i = 0; i <= count; i++) {
        const a = tip(i);
        const sway = 0.1 * Math.sin(time / 70 + i + seed) * u;
        pen.quadraticCurveTo(a.x - 0.16 * u, lerp(a.low, a.y, 0.35), a.x + sway, a.y);
        const b = tip(Math.min(count, i + 0.5));
        pen.quadraticCurveTo(a.x + 0.1 * u, lerp(a.low, a.y, 0.4), b.x, Math.min(b.low, ground - 0.1 * u));
      }
      pen.quadraticCurveTo(x + 1.3 * u * scale, ground + 0.1 * u, x + 0.6 * u * scale, ground + 0.16 * u);
      pen.lineTo(x - 0.6 * u * scale, ground + 0.16 * u);
      pen.closePath();
      pen.fill();
    }
    /* onde de choc, puis une vague de temps en temps */
    for (const start of [0, 130, 1400 * Math.floor(since / 1400)]) {
      const wave = (since - start) / 620;
      if (wave < 0 || wave > 1 || (start && since < 1400 && start !== 130)) continue;
      pen.strokeStyle = hexAlpha(color, 0.85 * (1 - wave));
      pen.lineWidth = (0.2 * (1 - wave) + 0.03) * u;
      pen.beginPath();
      pen.ellipse(x, ground, (0.6 + 3.6 * wave) * u, (0.16 + 0.8 * wave) * u, 0, 0, Math.PI * 2);
      pen.stroke();
    }
    return;
  }
  if (since < 170 && !reducedMotion) {
    const flash = pen.createRadialGradient(x, middle, 0, x, middle, 4.5 * u);
    flash.addColorStop(0, `rgba(255,255,255,${0.9 * (1 - since / 170)})`);
    flash.addColorStop(1, "rgba(255,255,255,0)");
    pen.fillStyle = flash;
    pen.fillRect(x - 5 * u, middle - 5 * u, 10 * u, 10 * u);
  }
  if (since < 420) {
    const way = since / 420;
    pen.strokeStyle = hexAlpha(color, 1 - way);
    pen.lineWidth = 0.07 * u;
    for (let i = 0; i < 12; i++) {
      const angle = (i * Math.PI) / 6 + 0.2;
      const from = (1.5 + 2 * way) * u;
      SWB.engine.line(
        pen,
        x + Math.cos(angle) * from,
        middle + Math.sin(angle) * from,
        x + Math.cos(angle) * (from + 0.6 * u * (1 - way)),
        middle + Math.sin(angle) * (from + 0.6 * u * (1 - way)),
      );
    }
  }
  if (reducedMotion) return;
  for (let i = 0; i < 10; i++) {
    const way = (game.vt / (700 + 60 * i) + i * 0.37) % 1;
    const px = x + (SWB.ui.shardRandom(i + 9) * 2 - 1) * 1.5 * u + Math.sin(way * 6 + i) * 0.1 * u;
    pen.fillStyle = hexAlpha(i % 3 ? color : "#ffffff", 0.9 * (1 - way) * rise);
    SWB.engine.circle(pen, px, ground - way * 4.2 * u, (0.035 + 0.03 * (i % 3)) * u);
    pen.fill();
  }
};

/* après le K.O. : il s'avance à côté du perdant et se tourne vers la caméra, sinon on ne verrait que son dos */
SWB.emotes.stripOnStage = function () {
  return game.player?.emo?.id === STRIP.id && game.game === "vs" && !!game.vs?.over && game.hp > 0;
};

SWB.emotes.drawStripStage = function (player, body, look, a) {
  const ms = game.vt - player.emo.t0;
  const tall = (body.ground - body.y) / body.u;
  const u = body.u * 1.12;
  const ground = Math.min(body.ground, viewH * 0.9 - 0.4 * u);
  const way = easeInOutQuad(clamp(ms / 480, 0, 1));
  const place = {
    x: lerp(body.x, viewW / 2, way),
    y: lerp(body.y, ground - tall * u, way),
    u: lerp(body.u, u, way),
    ground: lerp(body.ground, ground, way),
  };
  const turn = clamp((ms - 300) / 260, 0, 1);
  const wide = Math.max(0.08, Math.abs(Math.cos(turn * Math.PI)));
  const still = Object.assign(Object.create(player), { ox: 0, oy: 0, punchK: 0, hit: 0 });
  /* la salle s'assombrit quand il inspire : l'aura n'en ressort que plus */
  const dark = clamp((SWB.emotes.stripTime(SWB.emotes.stripLooks(look), ms) - STRIP.breath) / 420, 0, 1);
  ctx.save();
  if (dark) {
    ctx.fillStyle = `rgba(6,8,22,${0.62 * dark})`;
    ctx.fillRect(-viewW, -viewH, 3 * viewW, 3 * viewH);
  }
  if (wide < 0.999) {
    ctx.translate(place.x, 0);
    ctx.scale(wide, 1);
    ctx.translate(-place.x, 0);
  }
  SWB.catalog.drawFighter(ctx, still, place, look, a, turn >= 0.5);
  ctx.restore();
};
