/* Barre du haut, compteur de table, notes de contact */

SWB.duel.topBarName = function (event) {
  return event.mind46 && !event.ranked
    ? STRATEGIES[event.mind46.id][0].toUpperCase()
    : (
        (event.ghost && !String(event.ghost).startsWith("demo:")
          ? "Fantôme de "
          : event.ghost || event.ranked || event.key === "clone" || event.career || event.online || event.sg
            ? ""
            : "Bot ") + event.d.name
      ).toUpperCase();
};

SWB.duel.topBarLayout = function () {
  const s = Math.min(94, viewW * 0.245);
  const n = viewW / 2 - s / 2;
  return { y0: 8, hh: 56, cw: s, ci: n };
};

SWB.duel.topBarSides = function (topBarLayout) {
  return [-1, 1].map((t) => {
    const blue = t < 0;
    const n = blue ? 4 : viewW - 4;
    const a = blue ? topBarLayout.ci + 8 : viewW - topBarLayout.ci - 8;
    const tx0 = blue ? 58 : viewW - 58;
    const tx1 = a + t * 12;
    return {
      side: t,
      blue: blue,
      rgb: blue ? "70,150,255" : "255,64,64",
      xo: n,
      xi: a,
      tx0: tx0,
      tx1: tx1,
      tw: Math.abs(tx1 - tx0),
      bx: Math.min(tx0, tx1),
    };
  });
};

SWB.duel.topBarImage = function (fight, topBarLayout) {
  const devicePixelRatio = Math.min(maxDpr, window.devicePixelRatio || 1);
  const topBarName = SWB.duel.topBarName(fight);
  const text = [Math.round(viewW), devicePixelRatio, topBarName].join("|");
  if (topBarCache.key === text && topBarCache.cv) return topBarCache.cv;
  const height = topBarLayout.y0 + topBarLayout.hh + 16;
  const canvas = topBarCache.cv || document.createElement("canvas");
  canvas.width = Math.ceil(viewW * devicePixelRatio);
  canvas.height = Math.ceil(height * devicePixelRatio);
  const pen = canvas.getContext("2d");
  const f = Math.PI;
  pen.setTransform(devicePixelRatio, 0, 0, devicePixelRatio, 0, 0);
  pen.clearRect(0, 0, viewW, height);
  const { y0: u, hh: p, cw: c, ci: h } = topBarLayout;
  for (const topBarSide of SWB.duel.topBarSides(topBarLayout)) {
    const { side: b, blue: y, rgb: v, xo: x2, xi: x3, tx0: x4, tw: x, bx: k } = topBarSide;
    pen.beginPath();
    pen.moveTo(x2, u);
    pen.lineTo(x3, u);
    pen.lineTo(x3 - b * 14, u + p);
    pen.lineTo(x2, u + p);
    pen.closePath();
    {
      const gradient = pen.createLinearGradient(0, u, 0, u + p);
      gradient.addColorStop(0, "rgba(8,12,24,0.62)");
      gradient.addColorStop(1, "rgba(8,12,24,0.18)");
      pen.fillStyle = gradient;
      pen.fill();
    }
    {
      const gradient = pen.createLinearGradient(x2, 0, x3, 0);
      gradient.addColorStop(0, `rgba(${v},0)`);
      gradient.addColorStop(0.35, `rgba(${v},0.9)`);
      gradient.addColorStop(1, `rgba(${v},0.5)`);
      pen.strokeStyle = gradient;
      pen.lineWidth = 1.6;
      pen.shadowColor = `rgba(${v},0.9)`;
      pen.shadowBlur = 8;
      pen.beginPath();
      pen.moveTo(x2 - b * 8, u + 0.8);
      pen.lineTo(x3, u + 0.8);
      pen.lineTo(x3 - b * 14, u + p);
      pen.stroke();
      pen.shadowBlur = 0;
      pen.strokeStyle = `rgba(${v},0.25)`;
      pen.lineWidth = 1;
      pen.beginPath();
      pen.moveTo(x2, u + p);
      pen.lineTo(x3 - b * 14, u + p);
      pen.stroke();
    }
    pen.textAlign = y ? "left" : "right";
    pen.textBaseline = "alphabetic";
    pen.fillStyle = "#f4f7ff";
    pen.shadowColor = "rgba(0,0,0,0.7)";
    pen.shadowBlur = 4;
    {
      const [L, text] = y ? ["TOI", ""] : topBarName.split(" · ");
      let R = 18;
      for (pen.font = displayFont(R); R > 12 && pen.measureText(L).width > x;) {
        R -= 1;
        pen.font = displayFont(R);
      }
      let I = L;
      if (pen.measureText(I).width > x) {
        for (; I.length > 2 && pen.measureText(I + "…").width > x;) I = I.slice(0, -1);
        I += "…";
      }
      pen.fillText(I, x4, u + 21);
      const T = pen.measureText(I).width + 5;
      if (text && /^\d+$/.test(text)) {
        pen.font = '700 13px "Barlow Condensed", "Arial Narrow", sans-serif';
        if (T + pen.measureText(text).width <= x + 2) {
          pen.fillStyle = "#ffb3a6";
          pen.fillText(text, x4 - T, u + 20);
        }
      }
    }
    pen.shadowBlur = 0;
    {
      const y = u + 26;
      const width = (x - 15) / 6;
      for (let i = 0; i < 6; i++) {
        const x = k + i * (width + 3);
        pen.fillStyle = "rgba(255,255,255,0.08)";
        pen.fillRect(x, y, width, 10);
        pen.strokeStyle = "rgba(255,255,255,0.22)";
        pen.lineWidth = 1;
        pen.strokeRect(x + 0.5, y + 0.5, width - 1, 9);
      }
    }
  }
  {
    const b = u + 22;
    const y = 20;
    pen.beginPath();
    for (let i = 0; i < 6; i++) {
      const S = f / 6 + (i * f) / 3;
      pen.lineTo(30 + Math.cos(S) * y, b + Math.sin(S) * y);
    }
    pen.closePath();
    const gradient = pen.createRadialGradient(30, b - 6, 2, 30, b, y);
    gradient.addColorStop(0, "rgba(40,80,160,0.65)");
    gradient.addColorStop(1, "rgba(8,14,30,0.55)");
    pen.fillStyle = gradient;
    pen.fill();
    pen.strokeStyle = "rgba(90,160,255,0.95)";
    pen.lineWidth = 1.6;
    pen.shadowColor = "rgba(70,150,255,0.9)";
    pen.shadowBlur = 10;
    pen.stroke();
    pen.shadowBlur = 0;
    pen.strokeStyle = "#bcd8ff";
    pen.lineWidth = 1.7;
    pen.lineJoin = "round";
    pen.beginPath();
    pen.moveTo(22, b + 5);
    pen.lineTo(21, b - 4);
    pen.lineTo(26, b);
    pen.lineTo(30, b - 7);
    pen.lineTo(34, b);
    pen.lineTo(39, b - 4);
    pen.lineTo(38, b + 5);
    pen.closePath();
    pen.stroke();
    pen.fillStyle = "#bcd8ff";
    for (const A of [-9, 0, 9]) {
      pen.beginPath();
      pen.arc(30 + A, b + (A ? -5.5 : -8.5), 1.4, 0, f * 2);
      pen.fill();
    }
  }
  {
    const x = h;
    const x2 = h + c;
    const y = u + 6;
    const v = 32;
    const A = 12;
    pen.beginPath();
    pen.moveTo(x + A, y);
    pen.lineTo(x2 - A, y);
    pen.lineTo(x2, y + v / 2);
    pen.lineTo(x2 - A, y + v);
    pen.lineTo(x + A, y + v);
    pen.lineTo(x, y + v / 2);
    pen.closePath();
    const gradient = pen.createLinearGradient(0, y, 0, y + v);
    gradient.addColorStop(0, "rgba(26,30,44,0.72)");
    gradient.addColorStop(1, "rgba(8,10,18,0.6)");
    pen.fillStyle = gradient;
    pen.fill();
    pen.strokeStyle = "rgba(255,255,255,0.28)";
    pen.lineWidth = 1.2;
    pen.stroke();
  }
  topBarCache.cv = canvas;
  topBarCache.key = text;
  topBarCache.h = height;
  return canvas;
};

SWB.duel.topBarText = function (fight) {
  return fight.sg
    ? "TABLE " + String(game.sg.n).padStart(2, "0")
    : fight.started
      ? fight.endAt === Infinity
        ? fight.inf
          ? "PV ∞"
          : "∞"
        : `${hasRounds(fight) ? `R${fight.round || 1} · ` : ""}${Math.max(0, Math.ceil((fight.endAt - game.t) / 1000))}s`
      : hasRounds(fight) && fight.round === 2
        ? "PAUSE"
        : "PRÊTS";
};

SWB.duel.drawTopBar = function (fight) {
  const t = topBarState;
  if (!t.cv) {
    t.cv = byId("vsTopCv");
    t.c = t.cv.getContext("2d");
  }
  const pMax = fight.pMax || 100;
  const botMax = fight.botMax || 100;
  const ratio = clamp(game.hp / pMax, 0, 1);
  const ratio2 = clamp(fight.botHp / botMax, 0, 1);
  fight.lagP = fight.lagP == null ? ratio : Math.max(ratio, fight.lagP - 0.012);
  fight.lagB = fight.lagB == null ? ratio2 : Math.max(ratio2, fight.lagB - 0.012);
  const devicePixelRatio = Math.min(maxDpr, window.devicePixelRatio || 1);
  const width = Math.round(viewW * devicePixelRatio);
  const height = Math.round(96 * devicePixelRatio);
  const u = (ratio <= 0.25 && ratio > 0) || (ratio2 <= 0.25 && ratio2 > 0);
  const text = [
    width,
    Math.round(ratio * 1000),
    Math.round(ratio2 * 1000),
    Math.round(fight.lagP * 200),
    Math.round(fight.lagB * 200),
    fight.bAtk.lock ? -1 : Math.floor(fight.bAtk.v),
    !reducedMotion && (fight.pAtk.v < 1 || fight.bAtk.v < 1) ? Math.floor(game.t / 90) : 0,
    SWB.duel.topBarText(fight),
    fight.sg ? SWB.duel.tableCounterKey() : 0,
    fight.started && fight.endAt - game.t < 10000 ? 1 : 0,
    u ? Math.floor(game.t / 60) : 0,
    SWB.duel.topBarName(fight),
    Math.round(guardLevel(fight, "p") * 100) +
      ":" +
      Math.round(guardLevel(fight, "b") * 100) +
      ":" +
      (fight.guard ? 1 : 0) +
      (fight.bGuard ? 1 : 0),
    fight.pAtk
      ? Math.round(fight.pAtk.v * 6) +
        ":" +
        fight.pAtk.max +
        ":" +
        (fight.pAtk.lock ? 1 : 0) +
        ":" +
        (SWB.combat.staminaWinded(fight.pAtk) ? 1 : 0) +
        ":" +
        (SWB.combat.staminaPassive(fight, "p") ? 1 : 0)
      : "",
  ].join("|");
  if (text === t.sig) return;
  t.sig = text;
  if (t.cv.width !== width || t.cv.height !== height) {
    t.cv.width = width;
    t.cv.height = height;
  }
  const pen = t.c;
  pen.setTransform(devicePixelRatio, 0, 0, devicePixelRatio, 0, 0);
  pen.clearRect(0, 0, viewW, 96);
  const topBarLayout = SWB.duel.topBarLayout();
  const { y0: g, hh: b } = topBarLayout;
  const topBarImage = SWB.duel.topBarImage(fight, topBarLayout);
  pen.save();
  pen.drawImage(topBarImage, 0, 0, viewW, topBarCache.h);
  for (const topBarSide of SWB.duel.topBarSides(topBarLayout)) {
    const { blue: A, rgb: S, tx0: x2, tw: width, bx: k } = topBarSide;
    const L = 6;
    const R = 3;
    const I = 10;
    const y = g + 26;
    const D = (width - R * (L - 1)) / L;
    const O = A ? ratio : ratio2;
    const $ = A ? fight.lagP : fight.lagB;
    const G = O <= 0.25 && O > 0;
    const gradient = pen.createLinearGradient(0, y, 0, y + I);
    gradient.addColorStop(0, A ? "#9fd4ff" : "#ff9a8a");
    gradient.addColorStop(0.5, `rgb(${S})`);
    gradient.addColorStop(1, A ? "#1d5fd0" : "#b01818");
    if (G) {
      pen.globalAlpha = 0.6 + 0.4 * Math.sin(game.t / 120);
    }
    for (let i = 0; i < L; i++) {
      const U = A ? i : L - 1 - i;
      const K = k + i * (D + R);
      const ratio = clamp(O * L - U, 0, 1);
      const ratio2 = clamp($ * L - U, 0, 1);
      const ae = (ee) => (A ? [K, ee] : [K + D - ee, ee]);
      if (ratio2 > ratio) {
        const [x, width] = ae(D * ratio2);
        pen.fillStyle = "rgba(255,255,255,0.75)";
        pen.fillRect(x, y, width, I);
      }
      if (ratio > 0) {
        const [x, width] = ae(D * ratio);
        pen.fillStyle = `rgba(${S},0.28)`;
        pen.fillRect(x - 1.5, y - 1.5, width + 3, I + 3);
        pen.fillStyle = gradient;
        pen.fillRect(x, y, width, I);
        pen.fillStyle = "rgba(255,255,255,0.35)";
        pen.fillRect(x, y, width, 1.5);
      }
    }
    pen.globalAlpha = 1;
    if (!A && !fight.online && !fight.d.inf) {
      const max = fight.bAtk.max;
      const width2 = Math.min(10, (width - 2 * (max - 1)) / max);
      const K = fight.bAtk.lock ? 0 : Math.floor(fight.bAtk.v);
      for (let i = 0; i < max; i++) {
        pen.fillStyle = i < K ? "#ffd166" : "rgba(255,255,255,0.16)";
        pen.fillRect(x2 - (i + 1) * width2 - i * 2, y + I + 4, width2, 4);
      }
    }
    {
      const guardLevel2 = guardLevel(fight, A ? "p" : "b");
      const U = A ? !!fight.guard : !!fight.bGuard;
      const y2 = y + I + 13;
      const X = Math.max(12, Math.min(width - 34, 120));
      const x = A ? x2 : x2 - X;
      const color = guardLevel2 < 0.25 ? "#ff5a4a" : guardLevel2 < 0.5 ? "#ffb347" : "#7fd6ff";
      pen.fillStyle = "rgba(255,255,255,0.12)";
      pen.fillRect(x, y2, X, 4);
      pen.fillStyle = color;
      pen.globalAlpha = U ? 1 : 0.7;
      if (A) {
        pen.fillRect(x, y2, X * guardLevel2, 4);
      } else {
        pen.fillRect(x + X * (1 - guardLevel2), y2, X * guardLevel2, 4);
      }
      pen.globalAlpha = 1;
      pen.font = '700 11px "Barlow Condensed", "Arial Narrow", sans-serif';
      pen.textBaseline = "middle";
      pen.fillStyle = color;
      pen.textAlign = A ? "left" : "right";
      pen.fillText(`\uE103 ${Math.round(guardLevel2 * 100)} %`, A ? x + X + 5 : x - 5, y2 + 2, 32);
    }
    if (A && fight.pAtk && fight.pAtk.max < 99) {
      const myAttack = fight.pAtk;
      const max = myAttack.max;
      const width2 = Math.min(14, (width - 2 * (max - 1)) / max);
      const staminaWinded = SWB.combat.staminaWinded(myAttack);
      const staminaPassive = SWB.combat.staminaPassive(fight, "p");
      const color = myAttack.lock
        ? "rgba(255,255,255,0.35)"
        : myAttack.v < 2 || staminaWinded || staminaPassive
          ? "#ff5a4a"
          : "#ffd166";
      for (let i = 0; i < max; i++) {
        const ratio = clamp(myAttack.v - i, 0, 1);
        const x = x2 + i * (width2 + 2);
        pen.fillStyle = "rgba(255,255,255,0.16)";
        pen.fillRect(x, y + I + 4, width2, 5);
        if (ratio > 0) {
          pen.fillStyle = color;
          pen.fillRect(x, y + I + 4, width2 * ratio, 5);
        }
      }
      if (staminaWinded && !reducedMotion) {
        pen.fillStyle = "rgba(255,117,72," + (0.35 + 0.2 * Math.sin(game.t / 180)) + ")";
        pen.fillRect(x2, y + I + 4, width, 4);
      }
      const text = staminaWinded ? "ESSOUFFLÉ" : staminaPassive ? "PASSIF" : "";
      if (text) {
        pen.font = '700 10px "Barlow Condensed", "Arial Narrow", sans-serif';
        pen.textAlign = "left";
        pen.textBaseline = "middle";
        pen.fillStyle = "#ff7a6a";
        pen.fillText(text, 5, y + I + 13, 49);
      }
    }
  }
  {
    const v = g + 6;
    const A = 32;
    const topBarText = SWB.duel.topBarText(fight);
    const started = fight.started && fight.endAt !== Infinity && fight.endAt - game.t < 10000;
    pen.font = displayFont(17);
    pen.textAlign = "center";
    pen.textBaseline = "middle";
    pen.fillStyle = "rgba(0,0,0,0.6)";
    if (fight.sg) {
      SWB.duel.drawTableCounter(pen, viewW / 2, v + A / 2 + 1, topBarLayout.cw - 14, devicePixelRatio);
    } else {
      pen.fillText(topBarText, viewW / 2 + 1, v + A / 2 + 2, topBarLayout.cw - 16);
    }
    const gradient = pen.createLinearGradient(0, v + 6, 0, v + A - 6);
    gradient.addColorStop(0, started ? "#ffd0c8" : "#fff1c2");
    gradient.addColorStop(1, started ? "#ff5a4a" : "#e8a83a");
    pen.fillStyle = gradient;
    if (!fight.sg) {
      pen.fillText(topBarText, viewW / 2, v + A / 2 + 1, topBarLayout.cw - 16);
    }
    const text = fight.ranked?.smurf
      ? "◆ SMURF"
      : fight.online
        ? fight.online.friendly
          ? "AMICAL"
          : "EN LIGNE · CLASSÉ"
        : fight.pAtk.free481
          ? "TON SOUFFLE ∞"
          : fight.d.inf
            ? "BOT ∞"
            : "";
    pen.font = '700 10px "Barlow Condensed", "Arial Narrow", sans-serif';
    pen.textBaseline = "alphabetic";
    if (text) {
      pen.fillStyle = "#ffd166";
      pen.fillText(text, viewW / 2, g + b + 11, topBarLayout.cw - 6);
    }
  }
  pen.restore();
};

SWB.duel.drawCountNumber = function (text, ratio) {
  const pen = ctx;
  const x = viewW / 2;
  const y = viewH * 0.3;
  const l = Math.min(130, viewW * 0.32);
  const r = ratio < 0.16 ? 1.75 - 0.75 * (1 - Math.pow(1 - ratio / 0.16, 3)) : 1 - 0.06 * ((ratio - 0.16) / 0.84);
  const alpha = ratio > 0.78 ? Math.max(0, 1 - (ratio - 0.78) / 0.22) : Math.min(1, ratio / 0.06 + 0.2);
  const f = l * r;
  pen.save();
  {
    const p = l * 1.25;
    const gradient = pen.createRadialGradient(x, y, 0, x, y, p);
    gradient.addColorStop(0, `rgba(255,190,80,${0.32 * alpha})`);
    gradient.addColorStop(1, "rgba(255,190,80,0)");
    pen.fillStyle = gradient;
    pen.fillRect(x - p, y - p, p * 2, p * 2);
  }
  if (ratio < 0.55) {
    const p = ratio / 0.55;
    const radius = l * (0.45 + p * 0.95);
    pen.strokeStyle = `rgba(255,214,120,${(1 - p) * 0.8})`;
    pen.lineWidth = 2 + (1 - p) * 5;
    pen.beginPath();
    pen.arc(x, y, radius, 0, Math.PI * 2);
    pen.stroke();
    pen.strokeStyle = `rgba(255,255,255,${(1 - p) * 0.5})`;
    pen.lineWidth = 1.2;
    pen.beginPath();
    pen.arc(x, y, radius * 0.86, 0, Math.PI * 2);
    pen.stroke();
  }
  pen.globalAlpha = alpha;
  pen.font = displayFont(Math.round(f));
  pen.textAlign = "center";
  pen.textBaseline = "middle";
  pen.lineJoin = "round";
  pen.strokeStyle = "#1a0c02";
  pen.lineWidth = f * 0.13;
  pen.strokeText(text, x, y + f * 0.05);
  pen.fillStyle = "#7a4a10";
  pen.fillText(text, x, y + f * 0.05);
  const gradient = pen.createLinearGradient(0, y - f * 0.45, 0, y + f * 0.45);
  gradient.addColorStop(0, "#fffbe6");
  gradient.addColorStop(0.42, "#ffd24a");
  gradient.addColorStop(0.55, "#f0a020");
  gradient.addColorStop(1, "#b8640e");
  pen.fillStyle = gradient;
  pen.fillText(text, x, y);
  pen.strokeStyle = "rgba(255,255,255,0.55)";
  pen.lineWidth = Math.max(1, f * 0.012);
  pen.strokeText(text, x, y);
  pen.restore();
};

SWB.duel.drawBoxWord = function (e) {
  const pen = ctx;
  const s = viewW / 2;
  const y = viewH * 0.3;
  const translate = SWB.catalog.translate("BOXE !");
  const l = Math.min(84, viewW * 0.2);
  const r =
    e < 0.12
      ? 2.3 - 1.3 * (1 - Math.pow(1 - e / 0.12, 3))
      : 1 + 0.04 * Math.sin(Math.min(1, (e - 0.12) / 0.2) * Math.PI);
  const d = e > 0.72 ? (e - 0.72) / 0.28 : 0;
  const f = l * r * (1 + d * 0.25);
  const alpha = 1 - d;
  pen.save();
  if (e < 0.14) {
    pen.fillStyle = `rgba(255,240,210,${0.28 * (1 - e / 0.14)})`;
    pen.fillRect(0, 0, viewW, viewH);
  }
  {
    const c = l * 2.2;
    const gradient = pen.createRadialGradient(s, y, 0, s, y, c);
    gradient.addColorStop(0, `rgba(255,120,40,${0.35 * alpha})`);
    gradient.addColorStop(1, "rgba(255,90,30,0)");
    pen.fillStyle = gradient;
    pen.fillRect(s - c, y - c, c * 2, c * 2);
  }
  pen.globalAlpha = alpha * 0.8;
  for (let i = 0; i < 9; i++) {
    const y2 = y - l * 0.5 + i * l * 0.125;
    const width = viewW * (0.18 + ((i * 37) % 10) / 40);
    const b = (e * 1.6 + i * 0.13) % 1;
    pen.fillStyle = i % 2 ? "rgba(255,210,120,0.5)" : "rgba(255,255,255,0.35)";
    pen.fillRect(s - viewW * 0.6 + b * viewW * 0.2 - width, y2, width, 1.5);
    pen.fillRect(s + viewW * 0.6 - b * viewW * 0.2, y2 + l * 0.06, width, 1.5);
  }
  pen.globalAlpha = alpha;
  pen.translate(s, y);
  pen.transform(1, 0, -0.16, 1, 0, 0);
  pen.font = displayFont(Math.round(f));
  pen.textAlign = "center";
  pen.textBaseline = "middle";
  pen.lineJoin = "round";
  pen.strokeStyle = "#3a0604";
  pen.lineWidth = f * 0.16;
  pen.strokeText(translate, 0, f * 0.06);
  pen.fillStyle = "#8a1a0a";
  pen.fillText(translate, 0, f * 0.06);
  const gradient = pen.createLinearGradient(0, -f * 0.45, 0, f * 0.45);
  gradient.addColorStop(0, "#fffbe0");
  gradient.addColorStop(0.4, "#ffd23a");
  gradient.addColorStop(0.62, "#ff8a1a");
  gradient.addColorStop(1, "#d8360e");
  pen.fillStyle = gradient;
  pen.fillText(translate, 0, 0);
  pen.strokeStyle = "rgba(255,255,255,0.6)";
  pen.lineWidth = Math.max(1, f * 0.014);
  pen.strokeText(translate, 0, 0);
  pen.restore();
};

SWB.duel.drawFightHud = function () {
  const fight = game.vs;
  if (fight) {
    ctx.save();
    SWB.duel.drawTopBar(fight);
    if (fight.sg) {
      SWB.combat.drawSangsueChest(fight);
    }
    ctx.restore();
    if (!fight.started) {
      if (fight.round === 2) {
        const t = (fight.cEnd || 0) - game.t;
        if (t > ROUND_BREAK_MS - ROUND_BREAK_LABEL_MS - 300) {
          SWB.render.drawText("FIN DU ROUND 1", viewW / 2, viewH * 0.27, Math.min(46, viewW * 0.1), COLORS.gold);
        } else {
          SWB.render.drawText("ROUND 2", viewW / 2, viewH * 0.24, Math.min(54, viewW * 0.12), COLORS.gold);
          SWB.render.drawText(
            String(Math.max(1, Math.ceil(t / 1000))),
            viewW / 2,
            viewH * 0.33,
            Math.min(70, viewW * 0.16),
            COLORS.text,
          );
        }
        SWB.render.drawText(
          `Toi +${knockdownHpLoss(game.hp, fight.pMax || 100)} PV   ·   Adversaire +${knockdownHpLoss(fight.botHp, fight.botMax || 100)} PV`,
          viewW / 2,
          viewH * 0.4,
          Math.min(16, viewW * 0.04),
          COLORS.muted,
        );
      } else {
        const t = (3 * ((fight.cEnd || COUNTDOWN_MS) - game.t)) / INTRO_COUNT_MS;
        const s = Math.max(1, Math.ceil(t));
        if (t <= 3 && !fight.card60) {
          SWB.duel.drawCountNumber(String(s), clamp(1 - (t - (s - 1)), 0, 1));
        }
      }
      if (
        !save.settings.pad &&
        fight.round !== 2 &&
        (fight.cEnd || COUNTDOWN_MS) - game.t <= INTRO_COUNT_MS &&
        save.settings.dkeys !== "off"
      ) {
        const t = Math.min(17, viewW * 0.042);
        ctx.save();
        ctx.globalAlpha = 0.5;
        ctx.strokeStyle = "#ffffff";
        ctx.setLineDash([6, 6]);
        ctx.lineWidth = 1.5;
        ctx.beginPath();
        ctx.moveTo(viewW * 0.33, viewH * 0.42);
        ctx.lineTo(viewW * 0.33, viewH);
        ctx.moveTo(viewW * 0.67, viewH * 0.42);
        ctx.lineTo(viewW * 0.67, viewH);
        ctx.moveTo(viewW * 0.33, viewH * 0.62);
        ctx.lineTo(viewW * 0.67, viewH * 0.62);
        ctx.stroke();
        ctx.restore();
        SWB.render.drawText("CROCHET G", viewW * 0.165, viewH * 0.7, t, COLORS.text);
        SWB.render.drawText("CROCHET D", viewW * 0.835, viewH * 0.7, t, COLORS.text);
        SWB.render.drawText("DIRECT", viewW / 2, viewH * 0.52, t, COLORS.text);
        SWB.render.drawText("UPPERCUT", viewW / 2, viewH * 0.8, t, COLORS.text);
        SWB.render.drawText(
          "Tape une zone pour frapper",
          viewW / 2,
          viewH < 520 ? viewH * 0.88 : viewH * 0.15,
          Math.min(21, viewW * 0.052),
          COLORS.gold,
        );
        SWB.render.drawText(
          "Même zone 2× : feinte · zones différentes : combo",
          viewW / 2,
          viewH < 520 ? viewH * 0.95 : viewH * 0.15 + 26,
          Math.min(16, viewW * 0.041),
          COLORS.text,
        );
      }
    }
    if (fight.started && fight.boxeT != null && game.t - fight.boxeT < 1000) {
      SWB.duel.drawBoxWord((game.t - fight.boxeT) / 1000);
    }
    if (fight.feintArmed) {
      SWB.render.drawText("FEINTE ARMÉE", viewW / 2, viewH * 0.17, Math.min(22, viewW * 0.055), COLORS.muted);
    }
  }
};

SWB.duel.paintAttackBar = function () {
  const fight = game.vs;
  byId("aFeint").classList.toggle("on", !!(fight && fight.feintArmed));
};

SWB.duel.drawContact = function (e, t, s, type, strong, block = false, r = 0) {
  if (!(reducedMotion || save.settings.dfx === "off" || !Number.isFinite(e + t + s) || s <= 0)) {
    if (strikeInk.length >= 2) {
      strikeInk.shift();
    }
    strikeInk.push({ x: e, y: t, u: s, t: game.t + r, type: type, strong: strong, block: block });
  }
};

SWB.duel.markDuelContact = function (fight, type, strong, block) {
  const botFrame = SWB.engine.botFrame(SWB.engine.playerGeometry());
  SWB.duel.drawContact(botFrame.x + fight.fst.ox, botFrame.hy + fight.fst.oy, botFrame.u, type, strong, block);
};

SWB.duel.feedbackInk = function (pen) {
  for (let i = strikeInk.length - 1; i >= 0; i--) {
    const s = strikeInk[i];
    const n = (game.t - s.t) / (s.strong ? 210 : 155);
    if (n < 0) continue;
    if (n >= 1) {
      strikeInk.splice(i, 1);
      continue;
    }
    if (s.type === "guard") {
      SWB.ui.shieldLoan(pen, s, n);
      continue;
    }
    const { x: x, y: y, u: r, type: d, strong: f, block: u } = s;
    const p = r * (0.46 + 0.47 * n);
    const angle = d === "upper" ? -Math.PI / 2 : d === "hookL" ? 0 : d === "hookR" ? Math.PI : 0.35;
    pen.save();
    pen.translate(x, y);
    pen.rotate(angle);
    SWB.wardrobe.impactCosmetic(pen, n, r, f, u);
    pen.globalAlpha *= 1 - n * n;
    pen.strokeStyle = u ? "#85e2ff" : f ? "#ffbf43" : "#fff4cf";
    pen.lineCap = "round";
    pen.lineWidth = Math.max(1, r * 0.055 * (1 - n));
    pen.beginPath();
    if (u)
      for (let i = 0; i < 2; i++) {
        pen.moveTo(0, 0);
        const radius = p + i * 0.14 * r;
        pen.moveTo(radius * Math.cos(-0.95), radius * Math.sin(-0.95));
        pen.arc(0, 0, radius, -0.95, 0.95);
      }
    else {
      const h = f ? 7 : 5;
      for (let i = 0; i < h; i++) {
        const b = ((i - (h - 1) / 2) * 2.65) / (h - 1);
        const y = Math.cos(b);
        const v = Math.sin(b);
        const A = p + r * (f ? 0.73 : 0.45) * (1 - n) * (i % 2 ? 0.54 : 1);
        pen.moveTo(y * p, v * p);
        pen.lineTo(y * A, v * A);
      }
    }
    pen.stroke();
    pen.restore();
  }
};

/* ===== SANGSUE 6.2 : le même Colisée, mais vivant =====
     Le numéro de table bascule comme sur un vrai tableau à volets ; tentures, public, torches et sol réagissent au combat. */
const tableFlip = { n: 0, from: 0, t0: 0, hit: true };
const FLIP_MS = 560;
const flapTileCache = new Map();

/* où en est la bascule ? Le numéro change dès que la table est gagnée, sous les yeux du joueur */
const tableFlipState = function () {
  const n = clamp(game.sg ? game.sg.n : game.colTable || 1, 1, 99);
  const o = tableFlip;
  if (n !== o.n) {
    const e = o.n > 0 && n === o.n + 1 && !reducedMotion;
    o.from = e ? o.n : n;
    o.n = n;
    o.t0 = game.vt + (e ? 700 : -9999);
    o.hit = !e;
  }
  /* partie quittée en pleine bascule : on ne reste pas bloqué */
  if (game.vt < o.t0 - 800) {
    o.from = n;
    o.t0 = game.vt - 9999;
    o.hit = true;
  }
  const a = game.vt - o.t0;
  if (!o.hit && a > FLIP_MS * 0.6) {
    o.hit = true;
    /* le claquement du volet */
    SWB.engine.noise(0.035, 0.3, 2400, 1.4);
    SWB.engine.tone(210, 0.07, "square", 0.05, 110);
    SWB.engine.noise(0.03, 0.16, 3200, 1.4);
  }
  return { from: String(o.from).padStart(2, "0"), to: String(n).padStart(2, "0"), a };
};

/* chute du volet, puis petit rebond */
const flapFall = (t) =>
  t <= 0 ? 0 : t >= 1 ? 1 : t < 0.6 ? (t / 0.6) ** 2 : 1 - 0.17 * Math.sin(((t - 0.6) / 0.4) * Math.PI) * (1.6 - t);

const flapTile = function (text, width, height, devicePixelRatio) {
  const text2 = [text, width, height, devicePixelRatio].join("/");
  if (flapTileCache.has(text2)) return flapTileCache.get(text2);
  const canvas = document.createElement("canvas");
  canvas.width = Math.ceil(width * devicePixelRatio);
  canvas.height = Math.ceil(height * devicePixelRatio);
  const pen = canvas.getContext("2d");
  pen.scale(devicePixelRatio, devicePixelRatio);
  const radius = Math.max(1.5, width * 0.12);
  const gradient = pen.createLinearGradient(0, 0, 0, height);
  const gradient2 = pen.createLinearGradient(0, height * 0.18, 0, height * 0.84);
  gradient.addColorStop(0, "#3d3029");
  gradient.addColorStop(0.495, "#231a16");
  gradient.addColorStop(0.505, "#17100d");
  gradient.addColorStop(1, "#2c211b");
  gradient2.addColorStop(0, "#fff6d2");
  gradient2.addColorStop(0.5, "#f6c874");
  gradient2.addColorStop(1, "#c98a37");
  pen.beginPath();
  if (pen.roundRect) {
    pen.roundRect(0.5, 0.5, width - 1, height - 1, radius);
  } else {
    pen.rect(0.5, 0.5, width - 1, height - 1);
  }
  pen.fillStyle = gradient;
  pen.fill();
  pen.strokeStyle = "rgba(226,176,92,.75)";
  pen.lineWidth = Math.max(0.7, width * 0.04);
  pen.stroke();
  pen.font = displayFont(height * 0.8);
  pen.textAlign = "center";
  pen.textBaseline = "alphabetic";
  const measure = pen.measureText(text);
  const y =
    height / 2 + ((measure.actualBoundingBoxAscent || height * 0.58) - (measure.actualBoundingBoxDescent || 0)) / 2;
  pen.fillStyle = "rgba(0,0,0,.6)";
  pen.fillText(text, width / 2, y + height * 0.03, width * 0.86);
  pen.fillStyle = gradient2;
  pen.fillText(text, width / 2, y, width * 0.86);
  if (flapTileCache.size > 60) {
    flapTileCache.clear();
  }
  flapTileCache.set(text2, canvas);
  return canvas;
};

/* un chiffre à volets : t va de 0 (ancien) à 1 (nouveau) */
const drawFlap = function (pen, x, y, width, height, text, text2, t, devicePixelRatio) {
  const p = text === text2 ? 1 : flapFall(t);
  const flapTile2 = flapTile(text2, width, height, devicePixelRatio);
  const H = height / 2;
  const half = (image, k, d, z) =>
    pen.drawImage(image, 0, (k * image.height) / 2, image.width, image.height / 2, x, d, width, z);
  if (p >= 1) pen.drawImage(flapTile2, x, y, width, height);
  else {
    const flapTile3 = flapTile(text, width, height, devicePixelRatio);
    const c = Math.cos(p * Math.PI);
    const height2 = Math.abs(c) * H;
    half(flapTile2, 0, y, H);
    half(flapTile3, 1, y + H, H);
    if (c > 0) {
      half(flapTile3, 0, y + H - height2, height2);
    } else {
      half(flapTile2, 1, y + H, height2);
    }
    /* le volet s'assombrit en tournant */
    pen.fillStyle = "rgba(0,0,0," + (0.6 * (1 - Math.abs(c))).toFixed(3) + ")";
    pen.fillRect(x, c > 0 ? y + H - height2 : y + H, width, height2);
  }
  pen.fillStyle = "rgba(0,0,0,.72)";
  pen.fillRect(x, y + H - 0.6, width, 1.2);
};

const drawFlapPair = function (pen, x, y, width, height, gap, devicePixelRatio) {
  const tableFlipState2 = tableFlipState();
  /* les unités partent d'abord, la dizaine suit */
  for (const k of [0, 1])
    drawFlap(
      pen,
      x + (k ? gap / 2 : -gap / 2 - width),
      y - height / 2,
      width,
      height,
      tableFlipState2.from[k],
      tableFlipState2.to[k],
      (tableFlipState2.a - (k ? 0 : 90)) / FLIP_MS,
      devicePixelRatio,
    );
  return tableFlipState2;
};

/* en haut de l'écran : « TABLE » et ses deux volets */
SWB.duel.tableCounterKey = () => {
  const tableFlipState2 = tableFlipState();
  return (
    tableFlipState2.to +
    (tableFlipState2.a > 0 && tableFlipState2.a < FLIP_MS + 120
      ? ":" + Math.floor(tableFlipState2.a / 16)
      : tableFlipState2.a <= 0
        ? "-"
        : "")
  );
};

SWB.duel.drawTableCounter = function (pen, x, y, max, devicePixelRatio) {
  const text = String(SWB.catalog.translate("TABLE 01")).replace(/\s*\d+$/, "");
  pen.font = displayFont(16);
  pen.textAlign = "left";
  const width = Math.min(pen.measureText(text).width, max - 34);
  const x2 = x - (width + 34) / 2;
  pen.fillStyle = "rgba(0,0,0,.6)";
  pen.fillText(text, x2 + 1, y + 1, width);
  const gradient = pen.createLinearGradient(0, y - 9, 0, y + 9);
  gradient.addColorStop(0, "#fff1c2");
  gradient.addColorStop(1, "#e8a83a");
  pen.fillStyle = gradient;
  pen.fillText(text, x2, y, width);
  drawFlapPair(pen, x2 + width + 20, y - 1, 13.5, 21, 1.6, devicePixelRatio);
  pen.textAlign = "center";
};

/* ===== ENTRÉE EN DUEL 6.0 : face-à-face, puis entrée des boxeurs, puis 3-2-1 BOXE ===== */
const INTRO_COUNT_MS = 1800;
const topBarCache = { cv: null, key: "" };
