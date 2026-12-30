/* Mise en scène des emotes filmées */

SWB.emotes.isFilmCinematic = function (emoteId) {
  return [RAGEBAIT, UNPREDICTABLE, COOK.id, SIGN.id].includes(emoteId);
};

SWB.emotes.castCinematic = function () {
  return { hero: SWB.emotes.actorCinematic(), foe: SWB.emotes.actorCinematic(), cues: new Set() };
};

SWB.emotes.actorCinematic = function () {
  return { ox: 0, oy: 0, sc: 1, sq: 0, hit: 0, hitDir: 0, stance: "center", phys: newHairPhysics(), dbg: {} };
};

SWB.emotes.beginCinematic = function (fight, emoteId) {
  /* la cuisine et l'autographe n'ont pas besoin d'un adversaire au tapis : ils servent à toutes les victoires */
  const anyWin = (emoteId === COOK.id || emoteId === SIGN.id) && !!fight && !fight.quit;
  if (
    !SWB.emotes.isFilmCinematic(emoteId) ||
    (!anyWin && (fight?.end44 !== "ko" || fight.botHp > 0)) ||
    game.hp <= 0 ||
    (emoteId === UNPREDICTABLE && (!fight.hammer452 || !emoteAllowed(emoteId) || !isOwned(HAMMER_GLOVES)))
  )
    return null;
  const s = (fight.film452 = SWB.emotes.castCinematic());
  s.id = emoteId;
  s.start = performance.now();
  s.me = fight.career ? SWB.engine.lookFrom({}) : SWB.engine.look();
  s.them = fight.look || SWB.engine.lookFrom({ gloves: "g-rouge" });
  return emoteId;
};

SWB.emotes.cueCinematic = function (e, t, s, n, a) {
  if (!(!e.start || s < n || e.cues.has(t))) {
    e.cues.add(t);
    if (s - n < 220) {
      a();
    }
  }
};

SWB.emotes.shadowCinematic = function (pen, x, y, n) {
  pen.fillStyle = "#10091466";
  pen.beginPath();
  pen.ellipse(x, y, n * 1.24, n * 0.15, 0, 0, Math.PI * 2);
  pen.fill();
};

SWB.emotes.bodyCinematic = function (pen, hero, them, x, y, l, r, d, angle = 0, u = false, p = false) {
  const c = r ? SWB.emotes.emoteFrame(r, d) : pose(0, BODY_NEUTRAL);
  const body = { x: x, y: y, u: l, ground: y + 3.18 * l };
  pen.save();
  try {
    pen.translate(x, y);
    pen.rotate(angle);
    pen.translate(-x, -y);
    hero.sq = c.sq;
    const g = { id: r || "e-poing", t0: game.vt - d, loop: true };
    if (u) {
      c.ht = 0;
    }
    const b = u
      ? "out"
      : r === RAGEBAIT
        ? d > 2250 && d < 3400
          ? "breath"
          : d > 5800
            ? "smug"
            : null
        : r === UNPREDICTABLE && d > 3920 && d < 4940
          ? "fear"
          : null;
    c.face452 = b;
    if (b === "breath" && !reducedMotion) {
      c.ht += 0.055 * Math.sin(d * 0.017);
    }
    SWB.render.drawFighterRaw(pen, hero, body, them, 16, !p, g, c);
  } finally {
    pen.restore();
  }
};

SWB.emotes.lensCinematic = function (pen, t, width, height, a, l, r) {
  const height2 = Math.round((height * 300) / width);
  if (!t.fog) {
    t.fog = document.createElement("canvas");
    t.fog.width = 300;
    t.fog.height = height2;
  }
  const pen2 = t.fog.getContext("2d");
  const smoothPose = SWB.render.smoothPose((r - 2390) / 760);
  const c = 300 * (0.06 + 0.75 * smoothPose);
  pen2.clearRect(0, 0, 300, height2);
  const h = (a * 300) / width;
  const g = (l * height2) / height;
  const gradient = pen2.createRadialGradient(h, g, 1, h, g, c);
  gradient.addColorStop(0, "#edfaffed");
  gradient.addColorStop(0.63, "#c9e5f4c9");
  gradient.addColorStop(1, "#c9eaff00");
  pen2.fillStyle = gradient;
  pen2.fillRect(0, 0, 300, height2);
  for (let i = 1; i < 96; i++) {
    const S = i * 2.4;
    const P = c * 0.88 * Math.sqrt(i / 96);
    pen2.fillStyle = "#ffffff65";
    pen2.beginPath();
    pen2.arc(h + Math.cos(S) * P, g + Math.sin(S) * P, 0.65 + (i % 5) * 0.24, 0, 7);
    pen2.fill();
  }
  const ratio = clamp((r - 3480) / 1040, 0, 1);
  const v = (ratio) => SWB.emotes.wipeCinematic(width, height, l, ratio);
  if (ratio > 0) {
    pen2.save();
    pen2.globalCompositeOperation = "destination-out";
    pen2.lineCap = "round";
    pen2.lineJoin = "round";
    pen2.lineWidth = 300 * 0.32;
    pen2.strokeStyle = "#000";
    pen2.beginPath();
    for (let i = 0; i <= 44; i++) {
      const point = v((ratio * i) / 44);
      pen2.lineTo((point.x * 300) / width, (point.y * height2) / height);
    }
    pen2.stroke();
    pen2.restore();
  }
  pen.save();
  pen.globalAlpha *= smoothPose * (1 - SWB.render.smoothPose((r - 4220) / 470));
  pen.drawImage(t.fog, 0, 0, width, height);
  pen.restore();
};

SWB.emotes.wipeCinematic = function (width, height, s, ratio) {
  return {
    x: width * (0.5 - 0.46 * Math.cos(ratio * 2 * Math.PI)),
    y: s + Math.min(height * 0.38, width * 0.6) * (ratio - 0.5) - height * 0.04 * Math.sin(ratio * 2 * Math.PI),
  };
};

SWB.emotes.finderCinematic = function (pen, width, height, n) {
  const a = Math.min(width, height) * 0.065;
  pen.save();
  pen.strokeStyle = "#fff9ed";
  pen.lineWidth = Math.max(1, width * 0.006);
  for (const side of [-1, 1])
    for (const side2 of [-1, 1]) {
      const d = side < 0 ? a : width - a;
      const f = side2 < 0 ? a : height - a;
      SWB.engine.line(pen, d - side * a, f, d, f, d, f - side2 * a);
    }
  pen.fillStyle = "#ff4d56";
  SWB.engine.circle(pen, a * 2, a * 1.65, 0.16 * a);
  pen.fill();
  pen.fillStyle = "#fff";
  pen.font = "bold " + a * 0.55 + "px 'Barlow Condensed',sans-serif";
  pen.textAlign = "left";
  pen.fillText("SWB   /   CAM 01", a * 2.4, a * 1.86);
  if (n > 6830 && !reducedMotion && save.settings.dflash !== "off") {
    pen.globalAlpha *= 0.66 * (1 - SWB.render.smoothPose((n - 6830) / 220));
    pen.fillRect(0, 0, width, height);
  }
  pen.restore();
};

SWB.emotes.sceneCinematic = function (pen, t, width, height, a) {
  if (t.id === COOK.id) return SWB.emotes.cookScene(pen, t, width, height, a);
  if (t.id === SIGN.id) return SWB.emotes.signScene(pen, t, width, height, a);
  const l = t.id === RAGEBAIT;
  const r = Math.min(a, EMOTES[t.id].len - 1);
  const d = (y, v) => SWB.render.smoothPose((r - y) / (v - y));
  const f = l ? d(1550, 2320) : 0;
  const u = l ? d(4790, 6030) : 0;
  const p = Math.min(width * 0.2, height * 0.147);
  const c = width * 0.5;
  const h = height * 0.87;
  const g =
    !l && r >= 4940 && !reducedMotion && save.settings.dshake !== "off"
      ? Math.sin((r - 4940) * 0.06) * (1 - d(4940, 5160)) * p * 0.094
      : 0;
  const angle = reducedMotion ? 0 : l ? Math.sin(u * Math.PI) * 0.145 - u * 0.085 : 0;
  pen.save();
  try {
    pen.beginPath();
    pen.rect(0, 0, width, height);
    pen.clip();
    pen.translate(c, height / 2 + g);
    pen.rotate(angle);
    pen.translate(-c, -height / 2);
    if (t.bg) {
      const R = 1.02 + 0.18 * f + 0.23 * u;
      pen.drawImage(t.bg, c * (1 - R) - width * 0.055 * u, height * 0.55 * (1 - R), width * R, height * R);
    } else {
      const gradient = pen.createLinearGradient(0, 0, 0, height);
      gradient.addColorStop(0, "#1a1120");
      gradient.addColorStop(0.64, "#702536");
      gradient.addColorStop(0.65, "#cfbda5");
      gradient.addColorStop(1, "#776477");
      pen.fillStyle = gradient;
      pen.fillRect(-width, -height, width * 3, height * 3);
      for (let i = 0; i < 3; i++) {
        pen.strokeStyle = i === 1 ? "#e7dcdc" : "#ee384b";
        pen.lineWidth = 0.04 * p;
        SWB.engine.line(pen, -width, height * (0.41 + i * 0.09), 2 * width, height * (0.41 + i * 0.09));
      }
    }
    const gradient = pen.createRadialGradient(
      c,
      height * 0.48,
      width * 0.22,
      c,
      height * 0.48,
      Math.hypot(width, height) * 0.6,
    );
    gradient.addColorStop(0, "#0c001000");
    gradient.addColorStop(1, "#0c0010ad");
    pen.fillStyle = gradient;
    pen.fillRect(-width, -height, width * 3, height * 3);
    const origin = t.origin;
    const A = d(1350, 2090);
    const S = (R, I) => (origin ? lerp(origin[R], I, A) : I);
    const P = Math.sin(A * Math.PI) * Math.sin(r * 0.023);
    const x = S("fu", lerp(p * 0.62, Math.min(width * 0.42, height * 0.34), u));
    const k = S("fx", lerp(width * (origin?.ang > 0 ? 0.75 : 0.25), width * 0.264, u));
    const L = S("fy", lerp(height * (l ? 0.625 : 0.54), height * 0.807, u));
    SWB.emotes.shadowCinematic(pen, k + (origin?.ang > 0 ? -x : x), L + x * 0.48, x * 1.6);
    SWB.emotes.bodyCinematic(pen, t.foe, t.them, k, L, x, null, 0, S("ang", origin?.ang > 0 ? 1.49 : -1.49), true);
    if (l) {
      const R = S(
        "u",
        lerp(lerp(p, Math.min(0.72 * width, 0.67 * height), f), Math.min(width * 0.477, height * 0.444), u),
      );
      const I = S("x", lerp(c, width * 0.692, u)) + 0.035 * R * P;
      const E =
        S("y", lerp(lerp(h - p * 3.58, height * 0.435, f), height * 0.348, u)) +
        0.036 * R * P +
        0.013 * R * Math.sin(r * 0.009) * u;
      const D = d(1350, 1700);
      pen.save();
      pen.translate(I, 0);
      pen.scale(0.16 + 0.84 * Math.abs(2 * D - 1), 1);
      pen.translate(-I, 0);
      const O = d(3200, 3480) * (1 - d(4500, 4690));
      const $ = d(4550, 4900) * (1 - d(5120, 5780));
      const wipeCinematic = SWB.emotes.wipeCinematic(width, height, E + R * 0.205, clamp((r - 3480) / 1040, 0, 1));
      t.hero.target452 = {
        "-1":
          O > 0
            ? { ...wipeCinematic, m: O, r: 0.26 }
            : $ > 0
              ? { x: width * 0.05, y: height * 0.62, m: $, r: 0.29 }
              : { x: I - R * 0.82, y: E - R * 0.12, m: u, r: 0.255 },
        1:
          $ > 0
            ? { x: width * 0.95, y: height * 0.62, m: $, r: 0.29 }
            : { x: I + R * 0.56, y: E + R * 1.72, m: u, r: 0.32 },
      };
      SWB.emotes.bodyCinematic(pen, t.hero, { ...t.me, gfx: null }, I, E, R, RAGEBAIT, r, -0.1 * u, false, D < 0.5);
      pen.restore();
      if (r > 2380 && r < 4700) {
        SWB.emotes.lensCinematic(pen, t, width, height, I, E + R * 0.205, r);
      }
      SWB.emotes.cueCinematic(t, "photo", r, 6830, () => {
        SWB.engine.tone(1050, 0.03, "triangle", 0.075, 310);
        SWB.engine.tone(720, 0.045, "triangle", 0.07, 135, 0.06);
      });
    } else {
      const R = d(1850, 2330) * (1 - d(3620, 3850));
      const I = S("u", p);
      const E = S("x", width * 0.55) + I * (0.07 * P + 0.095 * R * Math.sin(r * 0.016));
      const D = S("y", h - 3.58 * I) + I * (0.036 * P + 0.06 * R * Math.sin(r * 0.024));
      const O = 4940;
      const ratio = clamp((r - O) / 630, 0, 1);
      const G = ratio * ratio * (2 - ratio);
      const F = r >= 5570 ? Math.sin(Math.PI * d(5570, 5810)) * 0.06 : 0;
      const V = G * 1.54 - F;
      const x = E + Math.sin(V) * I * 1.32;
      const K = D + I * 3.08 * (1 - Math.cos(V));
      SWB.emotes.shadowCinematic(pen, E, h, I);
      const X = d(1350, 1820);
      pen.save();
      pen.translate(x, 0);
      pen.scale(0.21 + 0.79 * Math.abs(2 * X - 1), 1);
      pen.translate(-x, 0);
      SWB.emotes.bodyCinematic(
        pen,
        t.hero,
        { ...t.me, gfx: null },
        x,
        K,
        I,
        UNPREDICTABLE,
        r,
        V + 0.09 * R * Math.sin(r * 0.014),
        r >= O,
        X < 0.5,
      );
      pen.restore();
      const arms = t.hero.dbg.arms;
      const point = arms[-1].gl;
      const ee = d(1900, 2170) * (1 - d(3660, 3830));
      const mixPose = SWB.render.mixPose(point, arms[1].gl, ee * 0.45);
      const fe = V + 0.09 * R * Math.sin(r * 0.014);
      const Te = mixPose.x - x;
      const Ee = mixPose.y - K;
      mixPose.x = x + (0.21 + 0.79 * Math.abs(2 * X - 1)) * (Math.cos(fe) * Te - Math.sin(fe) * Ee);
      mixPose.y = K + Math.sin(fe) * Te + Math.cos(fe) * Ee;
      const je = Math.sin(r * 0.028) * 0.13 * ee;
      let Ue = I * 0.77;
      let angle = -Math.PI * 0.5 - 0.4 * (1 - ee) + je;
      if (r < 3670) {
        t.release = { ...mixPose };
        SWB.render.drawHammer(pen, mixPose.x, mixPose.y, angle, Ue, r);
      } else if (r < 4300) {
        const ratio = clamp((r - 3670) / 540, 0, 1);
        const release = t.release || { x: E, y: D - I };
        SWB.render.drawHammer(
          pen,
          lerp(release.x, E, ratio) + Math.sin(ratio * Math.PI) * I * 0.42,
          lerp(release.y, -I * 2, ratio * ratio),
          angle + 6.28 * ratio,
          Ue,
          r,
        );
      } else if (r >= 4520) {
        const ratio = clamp((r - 4520) / (O - 4520), 0, 1);
        const lerp2 = lerp(-I, D - I * 0.32, ratio * ratio);
        const na = d(O, 5620);
        const Le = E - I * 1.94 * na;
        const Ae = lerp(lerp2, height - Ue * 0.77, na) - Math.sin(na * Math.PI) * I * 1.72;
        angle = Math.PI / 2 + Math.PI * 2 * na + 0.38 * (1 - ratio) + 1.57 * na;
        SWB.render.drawHammer(pen, Le - Math.cos(angle) * 1.12 * Ue, Ae - Math.sin(angle) * 1.12 * Ue, angle, Ue, r);
        if (r >= O && r < 5210 && !reducedMotion && save.settings.dfx !== "off") {
          const J = d(O, 5210);
          pen.save();
          pen.translate(E, D - 0.4 * I);
          pen.globalAlpha *= 1 - J;
          pen.lineWidth = 0.068 * I;
          pen.strokeStyle = "#ffcb6e";
          for (let i = 0; i < 10; i++) {
            pen.rotate(Math.PI / 5);
            SWB.engine.line(pen, I * (0.3 + J), 0, I * (0.83 + J), 0);
          }
          pen.restore();
        }
      }
      SWB.emotes.cueCinematic(t, "up", r, 3670, () => SFX.whoosh());
      SWB.emotes.cueCinematic(t, "bang", r, O, () => SWB.engine.soundPlay("imp_heavy", { gain: 0.7, rate: 0.86 }));
      SWB.emotes.cueCinematic(t, "fall", r, 5570, () => SWB.engine.tone(112, 0.16, "sine", 0.13, 39));
    }
  } finally {
    pen.restore();
  }
  if (l && r >= 6000) {
    SWB.emotes.finderCinematic(pen, width, height, r);
  }
};

SWB.emotes.rollCinematic = function (e) {
  const sound = game.vs?.film452;
  const hidden =
    sound &&
    game.mode === "over" &&
    game.game === "vs" &&
    byId("over").hidden &&
    game.overFn &&
    e - sound.start >= FILM_FADE_MS;
  if (document.body.classList.contains("cinemaShot") !== !!hidden) {
    document.body.classList.toggle("cinemaShot", !!hidden);
  }
  if (!hidden) return;
  const n = e - sound.start;
  if (!(n < FILM_FADE_MS)) {
    ctx.save();
    try {
      ctx.globalAlpha = SWB.render.smoothPose((n - FILM_FADE_MS) / 180);
      SWB.emotes.sceneCinematic(ctx, sound, viewW, viewH, n);
    } finally {
      ctx.restore();
    }
  }
};

SWB.emotes.previewFilmCinematic = function (emoteId) {
  if (!filmPreview || emoteId !== filmPreview.id || filmPreview.eq !== save.equip.gloves) {
    filmPreview = {
      ...SWB.emotes.castCinematic(),
      id: emoteId,
      startPreview: game.vt,
      eq: save.equip.gloves,
      me: SWB.engine.look(),
      them: SWB.engine.lookFrom({ gloves: "g-rouge" }),
    };
  }
  const t =
    FILM_FADE_MS + ((game.vt - filmPreview.startPreview) % (SWB.emotes.emoteLength(emoteId) - FILM_FADE_MS + 500));
  SWB.emotes.sceneCinematic(previewCtx, filmPreview, previewW, previewH, t);
};

const gestureFrame = (o, e, t, s, n = 0) =>
  pose(o, { L: arm(-0.44 - t, e, 0.28 - t, e + 0.61), R: arm(-0.39 + t, e + 0.24, 0.29 + t, e + 0.74), sq: s, ht: n });
let filmCast;
