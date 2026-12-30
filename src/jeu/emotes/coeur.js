/* « Cœur » : la poche, ce qui en tombe, le cœur qui bat, son vol et l'éclat d'arrivée (temps : HEART) */

const HEART_RED = "#ff3158";

/* un cœur dessiné autour de (0, 0), large d'environ deux unités */
const heartPath = new Path2D(
  "M0 .92C-.42 .56-1 .2-1-.32C-1-.7-.72-.9-.47-.9C-.24-.9-.07-.76 0-.56C.07-.76 .24-.9 .47-.9C.72-.9 1-.7 1-.32C1 .2 .42 .56 0 .92Z",
);

/* le cœur du boxeur : rouge, brillant, avec un petit pansement */
SWB.emotes.drawBigHeart = function (pen, x, y, size, angle = 0) {
  pen.save();
  pen.translate(x, y);
  pen.rotate(angle);
  pen.scale(size, size);
  pen.lineJoin = "round";
  pen.strokeStyle = COLORS.ink;
  pen.lineWidth = 0.26;
  pen.stroke(heartPath);
  pen.fillStyle = HEART_RED;
  pen.fill(heartPath);
  pen.save();
  pen.clip(heartPath);
  pen.fillStyle = "rgba(120,0,40,.36)";
  pen.beginPath();
  pen.ellipse(0.62, 0.42, 0.92, 0.52, -0.9, 0, Math.PI * 2);
  pen.fill();
  pen.restore();
  pen.fillStyle = "rgba(255,255,255,.86)";
  pen.beginPath();
  pen.ellipse(-0.56, -0.48, 0.23, 0.13, -0.7, 0, Math.PI * 2);
  pen.fill();
  /* le pansement */
  pen.translate(0.36, -0.1);
  pen.rotate(-0.62);
  pen.fillStyle = "#f4cfa1";
  pen.strokeStyle = COLORS.ink;
  pen.lineWidth = 0.07;
  pen.beginPath();
  pen.roundRect(-0.4, -0.145, 0.8, 0.29, 0.14);
  pen.fill();
  pen.stroke();
  pen.fillStyle = "#e0ac74";
  pen.fillRect(-0.14, -0.12, 0.28, 0.24);
  pen.restore();
};

/* la poche : la main y disparaît */
const drawPocket = function (pen, x, y, u, color, open) {
  pen.save();
  pen.translate(x, y);
  pen.fillStyle = color;
  pen.strokeStyle = COLORS.ink;
  pen.lineWidth = 0.07 * u;
  pen.lineJoin = "round";
  pen.beginPath();
  pen.moveTo(-0.34 * u, -0.1 * u);
  pen.quadraticCurveTo(0, (-0.1 + 0.1 * open) * u, 0.34 * u, -0.1 * u);
  pen.lineTo(0.31 * u, 0.36 * u);
  pen.quadraticCurveTo(0, 0.56 * u, -0.31 * u, 0.36 * u);
  pen.closePath();
  pen.fill();
  pen.stroke();
  pen.strokeStyle = "rgba(255,255,255,.4)";
  pen.lineWidth = 0.03 * u;
  pen.setLineDash([0.07 * u, 0.06 * u]);
  pen.beginPath();
  pen.moveTo(-0.27 * u, 0.02 * u);
  pen.quadraticCurveTo(0, (0.02 + 0.1 * open) * u, 0.27 * u, 0.02 * u);
  pen.stroke();
  pen.restore();
};

/* ce qui sort par erreur */
const POCKET_JUNK = [
  (pen) => {
    pen.fillStyle = "#ffc93c";
    pen.beginPath();
    pen.arc(0, 0, 0.5, 0, Math.PI * 2);
    pen.stroke();
    pen.fill();
    pen.fillStyle = "#c98a12";
    pen.fillRect(-0.09, -0.24, 0.18, 0.48);
  },
  (pen) => {
    pen.fillStyle = "#38c6f4";
    pen.beginPath();
    pen.moveTo(-0.36, 0);
    pen.lineTo(-0.86, -0.34);
    pen.lineTo(-0.86, 0.34);
    pen.closePath();
    pen.moveTo(0.36, 0);
    pen.lineTo(0.86, -0.34);
    pen.lineTo(0.86, 0.34);
    pen.closePath();
    pen.stroke();
    pen.fill();
    pen.beginPath();
    pen.arc(0, 0, 0.42, 0, Math.PI * 2);
    pen.fillStyle = "#ff5fa2";
    pen.stroke();
    pen.fill();
  },
  (pen) => {
    pen.fillStyle = "#f3efe4";
    const bones = new Path2D("M-.5 0H.62M-.2 -.32V.32M.06 -.28V.28M.3 -.22V.22M.62 0L.96 -.3M.62 0L.96 .3");
    pen.lineCap = "round";
    pen.lineWidth = 0.34;
    pen.stroke(bones);
    pen.beginPath();
    pen.moveTo(-1.02, 0);
    pen.quadraticCurveTo(-0.76, -0.46, -0.42, -0.26);
    pen.lineTo(-0.42, 0.26);
    pen.quadraticCurveTo(-0.76, 0.46, -1.02, 0);
    pen.lineWidth = 0.2;
    pen.stroke();
    pen.fill();
    pen.strokeStyle = "#f3efe4";
    pen.lineWidth = 0.15;
    pen.stroke(bones);
    pen.fillStyle = COLORS.ink;
    pen.beginPath();
    pen.arc(-0.7, -0.07, 0.08, 0, Math.PI * 2);
    pen.fill();
  },
];

/* `marks` : où sont la main et la hanche ce coup-ci ; (dx, dy) : le déplacement du corps pendant l'emote */
SWB.emotes.drawHeartFx = function (pen, frame, look, u, dx, dy, ground) {
  const { marks, front } = frame;
  const t = frame.ms;
  const side = marks?.[1];
  if (!side) return;
  const hand = { x: side.x + dx, y: side.y + dy };
  const hip = { x: marks.hip.x + dx, y: marks.hip.y + dy };
  const smooth = SWB.render.smoothPose;
  const spot = { x: hip.x + 0.5 * u, y: hip.y + 0.02 * u };
  pen.save();
  pen.lineCap = "round";
  const pocket = smooth((t - 120) / 180) * (1 - smooth((t - 1560) / 160));
  if (pocket > 0) {
    const outfit = OUTFITS[look.outfit];
    const worn = [outfit?.pants, look.jog?.pants, look.shorts].find((color) => /^#[0-9a-f]{6}$/i.test(color || ""));
    pen.globalAlpha = pocket;
    drawPocket(pen, spot.x, spot.y, u, SWB.render.mixHex(worn || "#39415a", "#ffffff", 0.12), smooth(t / HEART.dig));
    pen.globalAlpha = 1;
  }
  HEART.junk.forEach((from, i) => {
    const at = (t - from) / 620;
    if (at <= 0 || at >= 1.25) return;
    const far = 0.95 + i * 0.32;
    const floor = Math.max(1, (ground + 0.3 * u - spot.y) / u);
    const fly = Math.min(1, at);
    pen.save();
    pen.globalAlpha = 1 - smooth((at - 1) / 0.25);
    pen.translate(spot.x + (0.1 + far * fly) * u, spot.y + (-0.2 - 3.4 * fly + (3.4 + 0.2 + floor) * fly * fly) * u);
    pen.rotate(fly * (i % 2 ? -7 : 8));
    pen.scale(0.26 * u, 0.26 * u);
    pen.strokeStyle = COLORS.ink;
    pen.lineWidth = 0.3;
    pen.lineJoin = "round";
    POCKET_JUNK[i](pen);
    pen.restore();
  });
  if (t >= HEART.found && t < HEART.found + 320) {
    /* trouvé ! */
    pen.globalAlpha = 1 - smooth((t - HEART.found - 140) / 180);
    pen.strokeStyle = "#ffe27a";
    pen.lineWidth = 0.09 * u;
    for (let i = 0; i < 5; i++) {
      const angle = -Math.PI / 2 + (i - 2) * 0.5 + 0.3;
      const far = (0.5 + 0.5 * smooth((t - HEART.found) / 200)) * u;
      SWB.engine.line(
        pen,
        spot.x + Math.cos(angle) * far * 0.7,
        spot.y + Math.sin(angle) * far * 0.7,
        spot.x + Math.cos(angle) * far * 1.15,
        spot.y + Math.sin(angle) * far * 1.15,
      );
    }
    pen.globalAlpha = 1;
  }
  const bloom = clamp((t - HEART.out) / 260, 0, 1);
  if (bloom > 0 && t < HEART.land) {
    const flight = clamp((t - HEART.give) / (HEART.land - HEART.give), 0, 1);
    const beat = [120, 290, 560, 730].reduce(
      (sum, at) => sum + Math.max(0, 1 - Math.abs(t - HEART.out - at) / 85) * 0.2,
      0,
    );
    const open = 1 + 2.4 * (bloom - 1) ** 3 + 1.4 * (bloom - 1) ** 2;
    /* de face il vient vers nous et grandit ; de dos il part vers l'adversaire */
    const goal = front ? { x: hip.x, y: hip.y - 0.9 * u, size: 1.75 } : { x: hip.x, y: hip.y - 5.6 * u, size: 0.26 };
    const go = flight * flight * (3 - 2 * flight);
    const x = lerp(hand.x, goal.x, go) + Math.sin(flight * Math.PI) * 0.35 * u;
    const y = lerp(hand.y - 0.5 * u, goal.y, go) - Math.sin(flight * Math.PI) * 0.75 * u;
    const size = lerp(0.42, goal.size, flight ** 1.6) * open * (1 + beat) * u;
    if (!flight && !plainAuras()) {
      const glow = pen.createRadialGradient(x, y, 0, x, y, 1.25 * u);
      glow.addColorStop(0, `rgba(255,120,160,${0.55 * bloom})`);
      glow.addColorStop(1, "rgba(255,90,140,0)");
      pen.fillStyle = glow;
      pen.fillRect(x - 1.3 * u, y - 1.3 * u, 2.6 * u, 2.6 * u);
    }
    if (bloom < 1) {
      pen.strokeStyle = "#ffe27a";
      pen.lineWidth = 0.07 * u;
      pen.globalAlpha = 1 - bloom;
      for (let i = 0; i < 8; i++) {
        const angle = (i * Math.PI) / 4 + 0.2;
        const far = (0.5 + 0.6 * bloom) * u;
        SWB.engine.line(
          pen,
          x + Math.cos(angle) * far,
          y + Math.sin(angle) * far,
          x + Math.cos(angle) * far * 1.4,
          y + Math.sin(angle) * far * 1.4,
        );
      }
      pen.globalAlpha = 1;
    }
    for (let i = 1; flight > 0 && i < 5; i++) {
      const back = clamp(go - i * 0.16, 0, 1);
      if (!back) continue;
      pen.globalAlpha = 0.75 - i * 0.14;
      SWB.render.heart(
        pen,
        lerp(hand.x, goal.x, back) + Math.sin(i * 2.4 + t / 90) * 0.28 * u,
        lerp(hand.y - 0.5 * u, goal.y, back) + 0.12 * i * u,
        0.26 * u * lerp(1, goal.size, back),
        "#ff7d9c",
      );
      pen.globalAlpha = 1;
    }
    SWB.emotes.drawBigHeart(pen, x, y, size, 0.12 * Math.sin(t / 130) + flight * 0.5 * Math.sin(flight * 7));
  }
  const burst = (t - HEART.land) / 780;
  if (burst >= 0 && burst < 1) {
    /* il éclate en petits cœurs qui montent */
    const x = hip.x;
    const y = hip.y - (front ? 0.9 : 5.6) * u;
    const scale = front ? 1 : 0.55;
    const out = 1 - (1 - burst) ** 3;
    pen.globalAlpha = 1 - smooth((burst - 0.45) / 0.55);
    for (let i = 0; i < 11; i++) {
      const angle = i * 2.4;
      const far = (0.5 + (0.9 + (i % 3) * 0.55) * out) * u * scale;
      SWB.render.heart(
        pen,
        x + Math.cos(angle) * far,
        y + Math.sin(angle) * far * 0.8 - burst * 0.8 * u * scale,
        (0.5 - 0.12 * (i % 3)) * u * scale,
        i % 3 ? HEART_RED : "#ffb3c6",
      );
    }
  }
  pen.restore();
};

/* le même cœur quand c'est l'adversaire qui le donne en plein duel : son corps est allégé et ses bras sont en miroir */
SWB.emotes.foeHeart = function (pen, body, look, emote) {
  const frame = SWB.emotes.emoteFrame(emote.id, game.vt - emote.t0);
  if (frame.fx !== "coeur" || !body.emoteHand) return;
  frame.front = true;
  frame.marks = {
    1: { x: 2 * body.x - body.emoteHand.x, y: body.emoteHand.y },
    hip: { x: body.x, y: body.fy - 1.6 * body.u },
  };
  SWB.engine.emoteSound(pen, emote, frame.ms0, emote);
  pen.save();
  try {
    pen.translate(2 * body.x, 0);
    pen.scale(-1, 1);
    SWB.emotes.drawHeartFx(pen, frame, look, body.u, 0, 0, body.fy);
  } finally {
    pen.restore();
  }
};
