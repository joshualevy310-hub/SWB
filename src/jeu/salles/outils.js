/* Pinceau commun des salles classées : public, ring, cordes, briques, chat… */

/* ===== SALLES CLASSÉES 6.2 : neuf lieux, une seule histoire =====
     Repère commun : x = 0 au centre, sol à y = 480, bas de l'écran vers 850.
     Chaque salle a deux couches fixes (la pièce, puis le ring) et une couche vivante entre les deux. */
const HALL_FLOOR_Y = 480;
const HALL_HORIZON_Y = 250;
const HALL_DEPTH = 230;

const projectFloor = (x, f) => [x * f, HALL_HORIZON_Y + HALL_DEPTH * f];

const createPen = function (pen) {
  pen.lineJoin = "round";
  pen.lineCap = "round";
  /* les dégradés sont gardés : on n'en recrée pas à chaque image */
  const memo = new Map();
  const grad = (x, y, X, Y, list) => {
    const k = x + "," + y + "," + X + "," + Y + list;
    let gradient = memo.get(k);
    if (!gradient) {
      if (memo.size > 160) {
        memo.clear();
      }
      gradient = pen.createLinearGradient(x, y, X, Y);
      list.forEach((o, index) => gradient.addColorStop(index / (list.length - 1), o));
      memo.set(k, gradient);
    }
    return gradient;
  };
  const ink = (color, color2, w) => {
    if (color) {
      pen.fillStyle = color;
      pen.fill();
    }
    if (color2) {
      pen.strokeStyle = color2;
      pen.lineWidth = w || 2;
      pen.stroke();
    }
  };
  const T = {
    d: pen,
    r: (x, y, width, height, color) => {
      pen.fillStyle = color;
      return pen.fillRect(x, y, width, height);
    },
    p(f, q, s, w) {
      pen.beginPath();
      for (let k = 0; k < q.length; k += 2) pen.lineTo(q[k], q[k + 1]);
      pen.closePath();
      ink(f, s, w);
    },
    l(s, w, q) {
      pen.beginPath();
      for (let k = 0; k < q.length; k += 2) pen.lineTo(q[k], q[k + 1]);
      ink(0, s, w);
    },
    q(s, w, q, f) {
      pen.beginPath();
      pen.moveTo(q[0], q[1]);
      for (let k = 2; k < q.length; k += 4) pen.quadraticCurveTo(q[k], q[k + 1], q[k + 2], q[k + 3]);
      ink(f, s, w);
    },
    e: (x, y, radiusX, radiusY, f, s, w, u = 0, v = Math.PI * 2, angle = 0) => {
      pen.beginPath();
      pen.ellipse(x, y, radiusX, radiusY, angle, u, v);
      return ink(f, s, w);
    },
    b: (x, y, width, height, radius, f, s, z) => {
      pen.beginPath();
      if (pen.roundRect) {
        pen.roundRect(x, y, width, height, radius);
      } else {
        pen.rect(x, y, width, height);
      }
      return ink(f, s, z);
    },
    v: (a, b, ...c) => grad(0, a, 0, b, c),
    h: (a, b, ...c) => grad(a, 0, b, 0, c),
    /* halo */
    g(x, y, r, c, a = "88", scaleY = 1) {
      const gradient = pen.createRadialGradient(0, 0, 0, 0, 0, r);
      gradient.addColorStop(0, c + a);
      gradient.addColorStop(0.45, c + ("0" + Math.round(parseInt(a, 16) * 0.38).toString(16)).slice(-2));
      gradient.addColorStop(1, c + "00");
      pen.save();
      pen.translate(x, y);
      pen.scale(1, scaleY);
      pen.fillStyle = gradient;
      pen.fillRect(-r, -r, 2 * r, 2 * r);
      pen.restore();
    },
    /* faisceau de lumière */
    k(x, y, w, X, Y, W, c, a = "55") {
      const h = Y - y;
      pen.save();
      pen.transform(1, 0, (X - x) / h, 1, x, y);
      T.p(grad(0, 0, 0, h, [c + a, c + "00"]), [-w, 0, w, 0, W, h, -W, h]);
      pen.restore();
    },
    t(x, y, px, text, color, o = {}) {
      pen.save();
      pen.translate(x, y);
      if (o.rot) {
        pen.rotate(o.rot);
      }
      if (o.sk) {
        pen.transform(1, 0, o.sk, 1, 0, 0);
      }
      pen.font = displayFont(px);
      pen.textAlign = "center";
      pen.textBaseline = "middle";
      if (o.sp && "letterSpacing" in pen) {
        pen.letterSpacing = o.sp + "px";
      }
      if (o.s) {
        pen.strokeStyle = o.s;
        pen.lineWidth = o.w || 3;
        pen.strokeText(text, 0, 0, o.max);
      }
      if (o.hi) {
        pen.fillStyle = o.hi;
        pen.fillText(text, 0, o.dy || 1.4, o.max);
      }
      pen.fillStyle = color;
      pen.fillText(text, 0, 0, o.max);
      pen.restore();
    },
    in(x, y, fn, angle = 0, scaleX = 1, scaleY = scaleX) {
      pen.save();
      pen.translate(x, y);
      if (angle) {
        pen.rotate(angle);
      }
      if (scaleX !== 1 || scaleY !== 1) {
        pen.scale(scaleX, scaleY);
      }
      fn();
      pen.restore();
    },
    clip(q, fn) {
      pen.save();
      pen.beginPath();
      for (let k = 0; k < q.length; k += 2) pen.lineTo(q[k], q[k + 1]);
      pen.closePath();
      pen.clip();
      fn();
      pen.restore();
    },
  };
  return T;
};

/* ---- petits personnages et objets communs ---- */
const drawCrown = function (T, x, y, w, a = "#ffd55a", b = "#a8641c", gem = "#ff5a5f") {
  T.in(x, y, () => {
    T.p(
      T.v(-0.62 * w, 0, "#fff3b8", a, b),
      [
        -0.5 * w,
        0,
        -0.56 * w,
        -0.46 * w,
        -0.25 * w,
        -0.24 * w,
        0,
        -0.64 * w,
        0.25 * w,
        -0.24 * w,
        0.56 * w,
        -0.46 * w,
        0.5 * w,
        0,
      ],
      "#3a1a14",
      Math.max(1, 0.05 * w),
    );
    T.r(-0.49 * w, -0.13 * w, 0.98 * w, 0.045 * w, "#fff3b8");
    for (const k of [-0.56, 0, 0.56])
      T.e(k * w, k ? -0.49 * w : -0.67 * w, 0.06 * w, 0.06 * w, gem, "#3a1a14", Math.max(0.7, 0.03 * w));
    for (const k of [-0.28, 0, 0.28]) T.e(k * w, -0.06 * w, 0.045 * w, 0.035 * w, gem);
  });
};

const drawStickman = function (T, x, y, u, look = {}) {
  const ink = look.ink || "#141122";
  const w = Math.max(1, 0.15 * u);
  const skin = look.skin || "#f3eee4";
  const face = look.face ?? 1;
  const limb = (c, z, list) => {
    T.l(
      ink,
      z * u + 2 * w,
      list.map((v, index) => (index % 2 ? y : x) + v * u),
    );
    return T.l(
      c,
      z * u,
      list.map((v, index) => (index % 2 ? y : x) + v * u),
    );
  };
  if (!look.bust) {
    const pants = look.pants || "#232842";
    const sit = look.sit;
    for (const side of [-1, 1]) {
      limb(
        pants,
        0.42,
        sit
          ? [0.3 * side, 2.3, 0.75 * side, 2.55, 0.75 * side, 3.5]
          : [0.3 * side, 2.3, 0.42 * side, 3.05, 0.45 * side, 3.6],
      );
      T.b(
        x + (sit ? 0.75 : 0.45) * side * u - 0.34 * u,
        y + (sit ? 3.42 : 3.5) * u,
        0.72 * u,
        0.36 * u,
        0.15 * u,
        look.shoe || "#e9e4da",
        ink,
        w * 0.8,
      );
    }
  }
  const arms = look.arms || [-1.15, 1.7, -0.8, 2.4, 1.15, 1.7, 0.8, 2.4];
  if (!look.behind) {
    [0, 4].forEach((k) =>
      limb(look.sleeve || look.top, 0.4, [k ? 0.7 : -0.7, 1.25, arms[k], arms[k + 1], arms[k + 2], arms[k + 3]]),
    );
  }
  T.p(
    look.top,
    [x - 0.8 * u, y + 1.02 * u, x + 0.8 * u, y + 1.02 * u, x + 0.62 * u, y + 2.45 * u, x - 0.62 * u, y + 2.45 * u],
    ink,
    w,
  );
  if (look.mark) {
    T.r(x - 0.1 * u, y + 1.1 * u, 0.2 * u, 1.3 * u, look.mark);
  }
  [0, 4].forEach((k) => {
    if (look.behind) {
      limb(look.sleeve || look.top, 0.4, [k ? 0.7 : -0.7, 1.25, arms[k], arms[k + 1], arms[k + 2], arms[k + 3]]);
    }
    T.e(
      x + arms[k + 2] * u,
      y + arms[k + 3] * u,
      (look.fist || 0.27) * u,
      (look.fist || 0.27) * u,
      look.glove || skin,
      ink,
      w * 0.8,
    );
  });
  T.e(x, y, u, u, skin, ink, w);
  T.e(x + 0.1 * u, y + 0.12 * u, 0.86 * u, 0.86 * u, "#0000", "#00000018", 0.16 * u, 0.1, 1.9);
  if (face) {
    const look2 = look.look || 0;
    for (const side of [-1, 1])
      T.e(x + (0.34 * side + look2 * 0.3) * u, y - 0.02 * u, 0.1 * u, (look.blink ? 0.03 : 0.15) * u, "#141122");
    if (look.open) {
      T.e(x + look2 * 0.3 * u, y + 0.46 * u, 0.24 * u, 0.2 * u, "#5c1622", ink, w * 0.5);
    } else {
      T.q("#141122", 0.1 * u, [
        x + (look2 * 0.3 - 0.26) * u,
        y + 0.42 * u,
        x + look2 * 0.3 * u,
        y + 0.62 * u,
        x + (look2 * 0.3 + 0.26) * u,
        y + 0.42 * u,
      ]);
    }
  }
  if (look.cap) {
    T.e(x, y - 0.22 * u, 1.05 * u, 0.86 * u, look.cap, ink, w, Math.PI, Math.PI * 2);
    T.b(x + (look.look || 0.3) * u - 0.85 * u, y - 0.36 * u, 1.7 * u, 0.28 * u, 0.12 * u, look.cap, ink, w * 0.8);
  }
  if (look.hair) T.e(x, y - 0.12 * u, 1.04 * u, 0.98 * u, look.hair, ink, w, Math.PI * 1.02, Math.PI * 1.98);
  if (look.bear) {
    T.b(
      x - 0.95 * u,
      y - 2.35 * u,
      1.9 * u,
      2.2 * u,
      0.85 * u,
      T.h(x - u, x + u, "#1c1420", "#40303f", "#1a1220"),
      ink,
      w,
    );
    T.r(x - 0.95 * u, y - 0.4 * u, 1.9 * u, 0.2 * u, "#e6b24a");
  }
  if (look.crown) {
    drawCrown(T, x, y - 0.72 * u, 1.35 * u);
  }
};

/* le chat du club : il est là du premier hangar jusqu'au trône */
const drawCat = function (T, x, y, s, o = {}) {
  const col = o.col || "#17141f";
  const ink = o.ink || "#06050b";
  const t = o.t || 0;
  const eye = o.eye || "#ffcf4a";
  T.in(x, y, () => {
    const head = (hx, hy) => {
      for (const side of [-1, 1]) {
        T.p(
          col,
          [hx + side * 0.6 * s, hy - 0.22 * s, hx + side * 0.52 * s, hy - 0.95 * s, hx + side * 0.08 * s, hy - 0.5 * s],
          ink,
          0.09 * s,
        );
        T.p(o.ear || "#7a4a58", [
          hx + side * 0.5 * s,
          hy - 0.42 * s,
          hx + side * 0.46 * s,
          hy - 0.74 * s,
          hx + side * 0.24 * s,
          hy - 0.5 * s,
        ]);
      }
      T.e(hx, hy, 0.66 * s, 0.56 * s, col, ink, 0.09 * s);
      for (const side of [-1, 1]) {
        if (o.dort) {
          T.q(o.lid || "#8a8494", 0.08 * s, [
            hx + side * 0.38 * s,
            hy + 0.03 * s,
            hx + side * 0.26 * s,
            hy + 0.15 * s,
            hx + side * 0.12 * s,
            hy + 0.03 * s,
          ]);
        } else {
          T.e(hx + side * 0.27 * s, hy, 0.13 * s, (t % 4200 < 130 ? 0.03 : 0.17) * s, eye);
          T.e(hx + side * 0.27 * s, hy, 0.045 * s, (t % 4200 < 130 ? 0.02 : 0.14) * s, "#120a08");
        }
      }
      T.p("#e58a96", [hx - 0.08 * s, hy + 0.19 * s, hx + 0.08 * s, hy + 0.19 * s, hx, hy + 0.28 * s]);
    };
    const w = Math.sin(t / 620) * 0.25;
    if (o.dort) {
      const b = 1 + 0.035 * Math.sin(t / 700);
      T.e(0.25 * s, -0.5 * s * b, 1.15 * s, 0.58 * s * b, col, ink, 0.09 * s);
      T.q(ink, 0.42 * s, [1.25 * s, -0.4 * s, 1.2 * s, 0.1 * s, -0.2 * s, -0.05 * s]);
      T.q(col, 0.26 * s, [1.25 * s, -0.4 * s, 1.2 * s, 0.1 * s, -0.2 * s, -0.05 * s]);
      head(-0.72 * s, -0.5 * s);
    } else {
      const q = [0.6 * s, -0.12 * s, 1.5 * s, -0.05 * s, (1.35 + w) * s, -1.05 * s];
      T.q(ink, 0.4 * s, q);
      T.q(col, 0.24 * s, q);
      T.e(0, -0.66 * s, 0.66 * s, 0.8 * s, col, ink, 0.09 * s);
      T.e(0, -0.52 * s, 0.34 * s, 0.5 * s, o.chest || "#2b2636");
      for (const side of [-1, 1]) T.e(side * 0.26 * s, 0.06 * s, 0.22 * s, 0.14 * s, col, ink, 0.07 * s);
      if (o.scarf) {
        T.b(-0.56 * s, -1.26 * s, 1.12 * s, 0.3 * s, 0.12 * s, o.scarf, ink, 0.07 * s);
        T.r(0.12 * s, -1 * s, 0.26 * s, 0.55 * s, o.scarf);
      }
      head(0, -1.72 * s);
      if (o.crown) {
        drawCrown(T, 0, -2.18 * s, 0.86 * s);
      }
    }
  });
};

const drawCup = function (T, x, y, s, a, b) {
  T.in(x, y, () => {
    for (const side of [-1, 1])
      T.q(b, 0.16 * s, [side * 0.45 * s, -1.45 * s, side * 1.05 * s, -1.4 * s, side * 0.3 * s, -0.8 * s]);
    T.b(-0.5 * s, -0.2 * s, s, 0.24 * s, 0.05 * s, "#2a1a16", "#0d0709", 0.08 * s);
    T.p(b, [-0.12 * s, -0.75 * s, 0.12 * s, -0.75 * s, 0.22 * s, -0.2 * s, -0.22 * s, -0.2 * s], "#1a0d0b", 0.07 * s);
    T.p(
      T.h(-0.5 * s, 0.5 * s, a, "#fff2d8", a, b),
      [
        -0.55 * s,
        -1.6 * s,
        0.55 * s,
        -1.6 * s,
        0.4 * s,
        -0.95 * s,
        0.12 * s,
        -0.68 * s,
        -0.12 * s,
        -0.68 * s,
        -0.4 * s,
        -0.95 * s,
      ],
      "#1a0d0b",
      0.09 * s,
    );
  });
};

const drawFlame = function (T, x, y, s, t, c) {
  for (let i = 0; i < c.length; i++) {
    const u = s * (1 - 0.27 * i);
    const a = Math.sin(t / 130 + i * 1.7) * 0.18 * u;
    const h = u * (1.55 + 0.28 * Math.sin(t / 97 + i * 2.1));
    T.q(
      0,
      0,
      [
        x - 0.5 * u,
        y - 0.24 * u,
        x - 0.62 * u,
        y - 0.75 * u,
        x + a,
        y - h,
        x + 0.62 * u,
        y - 0.8 * u,
        x + 0.5 * u,
        y - 0.24 * u,
        x,
        y + 0.2 * u,
        x - 0.5 * u,
        y - 0.24 * u,
      ],
      c[i],
    );
  }
};

const drawGlint = function (T, x, y, s, pulseAt, c = "#ffffff") {
  if (pulseAt <= 0.02) return;
  T.d.globalAlpha = Math.min(1, pulseAt);
  T.p(c, [
    x,
    y - s,
    x + 0.13 * s,
    y - 0.13 * s,
    x + s,
    y,
    x + 0.13 * s,
    y + 0.13 * s,
    x,
    y + s,
    x - 0.13 * s,
    y + 0.13 * s,
    x - s,
    y,
    x - 0.13 * s,
    y - 0.13 * s,
  ]);
  T.d.globalAlpha = 1;
};

const pulseAt = (t, p, o, l = 0.12) => {
  const a = ((((t + o) % p) + p) % p) / p;
  return a < l ? Math.sin((a / l) * Math.PI) : 0;
};

/* rangée de spectateurs : têtes blanches de stickman, vêtements de couleur, bras levés */
const drawSpectators = function (T, x0, x1, y, u, look) {
  const rnd = look.rnd;
  for (let x = x0 + rnd() * u; x < x1; x += u * (look.gap || 2.15) * (0.86 + 0.28 * rnd())) {
    const rnd2 = rnd();
    const z = look.pal[Math.floor(rnd2 * look.pal.length)];
    const Y = (typeof y === "function" ? y(x) : y) + (rnd() - 0.5) * u * 0.5;
    if (look.skip && look.skip(x, Y)) continue;
    const up = rnd() < (look.up || 0);
    if (up)
      for (const side of [-1, 1]) {
        if (side > 0 || rnd() < 0.6) {
          T.l(look.arm || z, 0.5 * u, [
            x + side * 0.8 * u,
            Y + 1.2 * u,
            x + side * 1.15 * u,
            Y - (0.6 + rnd() * 0.7) * u,
          ]);
        }
      }
    T.e(x, Y + 2.1 * u, 1.05 * u, 1.35 * u, z);
    T.e(x, Y, 0.78 * u, 0.78 * u, look.skin[Math.floor(rnd() * look.skin.length)]);
    if (look.hair && rnd() < 0.5) {
      T.e(x, Y - 0.1 * u, 0.82 * u, 0.8 * u, look.hair, 0, 0, Math.PI, Math.PI * 2);
    }
  }
};

/* ---- le ring ---- */
const drawRope = function (T, list, k, a, b, w = 1) {
  /* q = points de la corde, k = matière */
  const L = (c, z, dy = 0) => T.l(c, z * w, dy ? list.map((v, index) => (index % 2 ? v + dy * w : v)) : list);
  const along = (step, fn) => {
    let r = 0;
    let m0 = 0;
    for (let n = 2; n < list.length; n += 2) {
      const dx = list[n] - list[n - 2];
      const dy = list[n + 1] - list[n - 1];
      const distance = Math.hypot(dx, dy);
      const angle = Math.atan2(dy, dx);
      for (; r <= distance; r += step)
        fn(list[n - 2] + (dx * r) / distance, list[n - 1] + (dy * r) / distance, angle, m0++);
      r -= distance;
    }
  };
  if (k === "chanvre") {
    L("#0d0a0c", 7);
    L(a, 4.6);
    along(6 * w, (x, y, g) => T.in(x, y, () => T.l(b, 1.2 * w, [-1.6 * w, -2 * w, 1.6 * w, 2 * w]), g));
  } else if (k === "rubalise") {
    L("#0b0a0f", 6.6);
    L(a, 5);
    along(13 * w, (x, y, g) =>
      T.in(x, y, () => T.p(b, [-4 * w, 2.5 * w, 0, -2.5 * w, 5 * w, -2.5 * w, w, 2.5 * w]), g),
    );
  } else if (k === "cable") {
    L("#0e0b14", 7.6);
    L(a, 5.2);
    L(b, 1.3, -1.2);
    L("#00000040", 1.3, 1.9);
  } else if (k === "bande") {
    L("#0e0b14", 8.4);
    L(a, 6);
    L("#ffffff50", 1.3, -1.6);
    along(46 * w, (x, y, g) =>
      T.in(
        x,
        y,
        () => {
          T.r(-6 * w, -3.4 * w, 12 * w, 6.8 * w, b);
          return T.r(-6 * w, -3.4 * w, 1 * w, 6.8 * w, "#0004");
        },
        g,
      ),
    );
  } else if (k === "laser") {
    L(a + "2e", 13);
    L(a + "66", 6.4);
    L("#ffffff", 1.9);
  } else if (k === "perles") {
    L("#ffffff66", 1.4);
    along(9 * w, (x, y, g, n) => {
      T.in(
        x,
        y,
        () =>
          T.p(
            n % 5 ? a : "#ffffff",
            [-4 * w, 0, 0, -(n % 5 ? 3.2 : 5) * w, 4 * w, 0, 0, (n % 5 ? 3.2 : 5) * w],
            b,
            0.8 * w,
          ),
        g,
      );
      return T.r(x - 0.8 * w, y - 1.8 * w, 1.4 * w, 1.4 * w, "#fff");
    });
  } else if (k === "chaine")
    along(7 * w, (x, y, g, n) =>
      T.in(
        x,
        y,
        () =>
          n % 2
            ? T.b(-4.6 * w, -1.3 * w, 9.2 * w, 2.6 * w, 1.2 * w, b, "#2a1608", 0.9 * w)
            : (T.e(0, 0, 4.8 * w, 3.2 * w, "#0000", "#2a1608", 3.4 * w),
              T.e(0, 0, 4.8 * w, 3.2 * w, "#0000", a, 1.9 * w)),
        g,
      ),
    );
  else if (k === "velours") {
    L("#24050f", 11.5);
    L(a, 9);
    L(b, 2, -2.2);
    along(8 * w, (x, y, g) =>
      T.in(x, y, () => T.q("#0000003a", 1.1 * w, [-2 * w, -4 * w, 2.4 * w, 0, -1 * w, 4 * w]), g),
    );
  }
};

const ROPE_HEIGHTS = [343, 398, 453];

const drawHallRing = function (T, V, ring) {
  const { hw, bot } = V;
  const X = (V.X = Math.min(hw * 0.9, ring.x || 320));
  const F = (bot - HALL_HORIZON_Y) / HALL_DEPTH + 0.15;
  const projectFloor2 = projectFloor(X, 1);
  const projectFloor3 = projectFloor(X, F);
  const q = [
    -projectFloor2[0],
    projectFloor2[1],
    projectFloor2[0],
    projectFloor2[1],
    projectFloor3[0],
    projectFloor3[1],
    -projectFloor3[0],
    projectFloor3[1],
  ];
  /* bord du tapis */
  for (const side of [-1, 1]) {
    const projectFloor4 = projectFloor(X * 1.055, 1);
    const projectFloor5 = projectFloor(X * 1.055, F);
    T.p(
      ring.edge,
      [
        side * projectFloor2[0],
        projectFloor2[1],
        side * projectFloor4[0],
        projectFloor4[1],
        side * projectFloor5[0],
        projectFloor5[1],
        side * projectFloor3[0],
        projectFloor3[1],
      ],
      ring.edgeInk || "#0c0a14",
      1.5,
    );
    if (ring.skirt) {
      T.p(ring.skirt, [
        side * projectFloor4[0],
        projectFloor4[1],
        side * projectFloor4[0],
        projectFloor4[1] + 26,
        side * projectFloor5[0],
        projectFloor5[1] + 90,
        side * projectFloor5[0],
        projectFloor5[1],
      ]);
    }
  }
  T.p(T.v(HALL_FLOOR_Y, bot, ...ring.mat), q);
  T.clip(q, () => ring.deco(T, V, X, F));
  T.d.save();
  T.d.translate(0, 669);
  T.d.scale(1, 0.43);
  ring.logo(T, V);
  T.d.restore();
  T.p(T.v(HALL_FLOOR_Y, HALL_FLOOR_Y + 16, "#0000004d", "#00000000"), [
    -projectFloor2[0],
    HALL_FLOOR_Y,
    projectFloor2[0],
    HALL_FLOOR_Y,
    projectFloor2[0] + 10,
    HALL_FLOOR_Y + 16,
    -projectFloor2[0] - 10,
    HALL_FLOOR_Y + 16,
  ]);
  T.l(ring.line || "#0c0a14", 3, [-projectFloor2[0], projectFloor2[1], projectFloor2[0], projectFloor2[1]]);
  /* cordes : les côtés viennent vers nous */
  ring.ropes.forEach((rope, index) => {
    if (!rope) return;
    const ropeHeight = ROPE_HEIGHTS[index];
    const h = HALL_FLOOR_Y - ropeHeight;
    const s = rope[3] || 0;
    for (const side of [-1, 1]) {
      const projectFloor2 = projectFloor(X, F);
      const e = projectFloor2[1] - h * F;
      drawRope(T, [side * X, ropeHeight, side * projectFloor2[0], e], rope[0], rope[1], rope[2], (rope[4] || 1) * 1.35);
    }
    const list = [];
    for (let i = 0; i <= 16; i++) list.push(-X + (i / 8) * X, ropeHeight + s * (1 - (i / 8 - 1) ** 2));
    drawRope(T, list, rope[0], rope[1], rope[2], rope[4] || 1);
  });
  if (ring.extra) {
    ring.extra(T, V, X);
  }
  for (const side of [-1, 1]) T.in(side * X, 0, () => ring.post(T, side, V));
};

/* lignes de perspective du sol */
const drawFloorLanes = (T, X, F, n, c, w) => {
  for (let k = -n; k <= n; k++) {
    const projectFloor2 = projectFloor((k / n) * X, 1);
    const projectFloor3 = projectFloor((k / n) * X, F);
    T.l(c, w, [...projectFloor2, ...projectFloor3]);
  }
};

const drawFloorRows = (T, X, list, c, w) =>
  list.forEach((f) => T.l(c, w * f, [...projectFloor(-X, f), ...projectFloor(X, f)]));

/* le gros bouton rouge du club */
const drawClubButton = function (T, r = 104, a = ["#ff7d68", "#e8313c", "#b51a2f"], b = "#5d0a18", w = "#ffffff") {
  T.e(0, 0.15 * r, r, r, b);
  T.e(0, 0, r, r, T.v(-r, r, ...a));
  T.e(0, 0, 0.885 * r, 0.885 * r, 0, w, 0.048 * r);
  T.t(0, 0.06 * r, 0.74 * r, "SWB", w, { sk: -0.16 });
};

const HALLS = [];

/* fissure ramifiée */
const drawCrack = function (T, c, x, y, n, s, a, col, w = 1.6) {
  const list = [x, y];
  for (let i = 0; i < n; i++) {
    a += (c() - 0.5) * 0.9;
    x += Math.cos(a) * s * (0.6 + c() * 0.8);
    y += Math.sin(a) * s * (0.6 + c() * 0.8);
    list.push(x, y);
    if (i > 0 && c() < 0.4 && n > 3) {
      drawCrack(T, c, x, y, Math.floor(n / 2), s * 0.7, a + (c() < 0.5 ? 0.9 : -0.9), col, w * 0.6);
    }
  }
  T.l(
    "#ffffff12",
    w,
    list.map((v, index) => (index % 2 ? v + w : v + w)),
  );
  T.l(col, w, list);
};

const drawBricks = function (circle, c, x0, y0, x1, y1, w, h, pal, mortar) {
  circle.r(x0, y0, x1 - x0, y1 - y0, mortar);
  for (let r = 0, y = y0; y < y1; r++, y += h)
    for (let x = Math.floor(x0 / w) * w - (r % 2) * w * 0.5; x < x1; x += w) {
      const a = Math.max(x + 0.8, x0);
      const b = Math.min(x + w - 0.8, x1);
      if (b <= a) continue;
      circle.r(a, y + 0.8, b - a, h - 1.6, pal[Math.floor(c() ** 1.4 * pal.length)]);
      circle.r(a, y + 0.8, b - a, 1.1, "#ffffff14");
    }
};
