/* Texte, joystick, écussons, mélange de couleurs */

SWB.render.smoothPose = function (e) {
  const ratio = clamp(e, 0, 1);
  return ratio * ratio * (3 - 2 * ratio);
};

SWB.render.mixPose = function (point, point2, ratio) {
  return { x: lerp(point.x, point2.x, ratio), y: lerp(point.y, point2.y, ratio) };
};

SWB.render.clockPoseNotification = function (hamA) {
  const t = game.t - hamA.t0;
  const progress = (t - hamA.w) / hamA.sk;
  return {
    wind: SWB.render.smoothPose(t / hamA.w),
    strike: clamp(progress, 0, 1),
    progress: progress,
    returning: 1 - SWB.ui.returnLoan((t - hamA.w - hamA.sk) / hamA.fl, hamA.m?.hold45 || 0),
  };
};

SWB.render.rankCrest = function (pen, x, s, n, tier, l) {
  const rankColor = RANK_COLORS[tier] || "#ccc";
  pen.save();
  pen.lineJoin = "round";
  if (tier === 7 && l) {
    /* le blason a des ailes */
    pen.strokeStyle = COLORS.ink;
    pen.lineWidth = n * 0.07;
    for (const side of [-1, 1])
      for (let i = 2; i >= 0; i--) {
        const tip = [x + side * n * (2.05 - i * 0.28), s - n * (0.95 - i * 0.55)];
        pen.fillStyle = i % 2 ? "#f2c14e" : "#ffe9a8";
        pen.beginPath();
        pen.moveTo(x + side * n * 0.8, s - n * (0.55 - i * 0.3));
        pen.quadraticCurveTo(x + side * n * 1.5, s - n * (0.95 - i * 0.45), tip[0], tip[1]);
        pen.quadraticCurveTo(
          x + side * n * 1.7,
          s + n * (0.05 + i * 0.3),
          x + side * n * 0.8,
          s + n * (0.15 + i * 0.28),
        );
        pen.closePath();
        pen.fill();
        pen.stroke();
      }
  }
  if ((tier === 6 || tier === 8) && l) {
    pen.strokeStyle = "#f2c14e";
    pen.fillStyle = "#f2c14e";
    pen.lineWidth = n * 0.08;
    for (const side of [-1, 1]) {
      pen.beginPath();
      pen.arc(x, s + n * 0.2, n * 1.35, Math.PI / 2 + side * 0.25, Math.PI / 2 + side * 2.1, side < 0);
      pen.stroke();
      for (let i = 0; i < 6; i++) {
        const p = Math.PI / 2 + side * (0.45 + i * 0.3);
        const x2 = x + Math.cos(p) * n * 1.35;
        const y = s + n * 0.2 + Math.sin(p) * n * 1.35;
        pen.beginPath();
        pen.ellipse(x2, y, n * 0.2, n * 0.08, p + side * 0.9, 0, Math.PI * 2);
        pen.fill();
      }
    }
  }
  const gradient = pen.createLinearGradient(x - n, s - n, x + n, s + n);
  gradient.addColorStop(0, "#ffffff");
  gradient.addColorStop(0.25, rankColor);
  gradient.addColorStop(1, SWB.engine.shade(rankColor, 0.55));
  pen.fillStyle = gradient;
  pen.strokeStyle = COLORS.ink;
  pen.lineWidth = Math.max(1, n * 0.1);
  pen.beginPath();
  pen.moveTo(x - n, s - n * 0.8);
  pen.lineTo(x + n, s - n * 0.8);
  pen.lineTo(x + n * 0.85, s + n * 0.3);
  pen.quadraticCurveTo(x + n * 0.5, s + n * 0.85, x, s + n * 1.1);
  pen.quadraticCurveTo(x - n * 0.5, s + n * 0.85, x - n * 0.85, s + n * 0.3);
  pen.closePath();
  pen.fill();
  pen.stroke();
  pen.fillStyle = COLORS.ink;
  pen.strokeStyle = COLORS.ink;
  pen.lineWidth = n * 0.16;
  pen.lineCap = "round";
  if (tier <= 3)
    for (let i = 0; i < tier; i++) {
      const y = s - n * 0.3 + i * n * 0.36;
      pen.beginPath();
      pen.moveTo(x - n * 0.5, y);
      pen.lineTo(x, y + n * 0.28);
      pen.lineTo(x + n * 0.5, y);
      pen.stroke();
    }
  else {
    if (tier === 4) {
      SWB.render.star(pen, x, s + n * 0.05, n * 0.55, "#ffffff", 0);
    } else if (tier === 7) {
      SWB.render.star(pen, x, s + n * 0.06, n * 0.72, COLORS.ink, 0);
      SWB.render.star(pen, x, s + n * 0.06, n * 0.56, "#ffe9a8", 0);
    } else if (tier === 5) {
      pen.fillStyle = "#e8f6ff";
      pen.lineWidth = n * 0.06;
      pen.beginPath();
      pen.moveTo(x, s - n * 0.55);
      pen.lineTo(x + n * 0.5, s - n * 0.1);
      pen.lineTo(x, s + n * 0.62);
      pen.lineTo(x - n * 0.5, s - n * 0.1);
      pen.closePath();
      pen.fill();
      pen.stroke();
      pen.beginPath();
      pen.moveTo(x - n * 0.5, s - n * 0.1);
      pen.lineTo(x + n * 0.5, s - n * 0.1);
      pen.moveTo(x, s - n * 0.55);
      pen.lineTo(x, s + n * 0.62);
      pen.stroke();
    } else {
      pen.fillStyle = "#f2c14e";
      pen.lineWidth = n * 0.06;
      pen.beginPath();
      pen.moveTo(x - n * 0.55, s + n * 0.35);
      pen.lineTo(x - n * 0.6, s - n * 0.35);
      pen.lineTo(x - n * 0.28, s - n * 0.05);
      pen.lineTo(x, s - n * 0.5);
      pen.lineTo(x + n * 0.28, s - n * 0.05);
      pen.lineTo(x + n * 0.6, s - n * 0.35);
      pen.lineTo(x + n * 0.55, s + n * 0.35);
      pen.closePath();
      pen.fill();
      pen.stroke();
      if (tier === 8)
        for (const [color, dx, dy] of [
          ["#e3173f", 0, 0.16],
          ["#ffffff", -0.32, 0.18],
          ["#ffffff", 0.32, 0.18],
        ]) {
          pen.fillStyle = color;
          pen.beginPath();
          pen.arc(x + dx * n, s + dy * n, n * 0.11, 0, Math.PI * 2);
          pen.fill();
        }
    }
  }
  pen.restore();
};

SWB.render.mixHex = function (e, t, ratio) {
  const n = (r) => [1, 3, 5].map((d) => parseInt(r.slice(d, d + 2), 16));
  const list = n(e);
  const l = n(t);
  return (
    "#" +
    list
      .map((r, index) =>
        Math.round(lerp(r, l[index], ratio))
          .toString(16)
          .padStart(2, "0"),
      )
      .join("")
  );
};

SWB.render.drawText = function (text, x, y, n, color, alpha = 1) {
  text = SWB.catalog.translate(String(text));
  ctx.save();
  ctx.globalAlpha = alpha;
  ctx.font = `${n}px ${DISPLAY_FONT}`;
  {
    const width = ctx.measureText(text).width;
    if (width > viewW * 0.94) {
      n = (n * viewW * 0.94) / width;
      ctx.font = `${n}px ${DISPLAY_FONT}`;
    }
  }
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.lineWidth = Math.max(3, n * 0.14);
  ctx.strokeStyle = "rgba(10,14,26,0.85)";
  ctx.strokeText(text, x, y);
  ctx.fillStyle = color;
  ctx.fillText(text, x, y);
  ctx.restore();
};

SWB.render.drawJoystick = function () {
  if (joystick.id === null || game.mode !== "play" || save.settings.joy === "off") return;
  ctx.save();
  ctx.strokeStyle = "rgba(237,241,247,0.25)";
  ctx.lineWidth = 2;
  SWB.engine.circle(ctx, joystick.ax, joystick.ay, JOYSTICK_RADIUS);
  ctx.stroke();
  ctx.strokeStyle = "rgba(237,241,247,0.18)";
  SWB.engine.circle(ctx, joystick.ax, joystick.ay, JOYSTICK_DEADZONE);
  ctx.stroke();
  const e = joystick.x - joystick.ax;
  const t = joystick.y - joystick.ay;
  const distance = Math.hypot(e, t);
  const n = distance > JOYSTICK_RADIUS ? JOYSTICK_RADIUS / distance : 1;
  ctx.fillStyle = joystick.dir ? "rgba(46,107,224,0.7)" : "rgba(237,241,247,0.35)";
  SWB.engine.circle(ctx, joystick.ax + e * n, joystick.ay + t * n, 18);
  ctx.fill();
  ctx.restore();
};

SWB.render.drawDuelHud = function () {
  const match = net.match;
  if (!match) return;
  const text = match.bot ? "Bot " + SWB.network.rankOf(match.oppElo).name : playerNameOf(match.oppId);
  const s = 10;
  const n = 10;
  const width = Math.min(viewW - 20, 240);
  const height = 62;
  ctx.save();
  ctx.fillStyle = "rgba(13,20,36,0.78)";
  ctx.fillRect(s, n, width, height);
  ctx.strokeStyle = match.bot ? "rgba(142,157,184,0.5)" : "rgba(214,50,42,0.6)";
  ctx.lineWidth = 1.5;
  ctx.strokeRect(s + 0.5, n + 0.5, width - 1, height - 1);
  ctx.textAlign = "left";
  ctx.textBaseline = "alphabetic";
  ctx.font = '700 11px "Barlow Condensed", "Arial Narrow", sans-serif';
  const live = match.live && !match.left;
  const text2 = match.bot ? "ENTRAÎNEMENT · BOT" : match.left ? "DÉCONNECTÉ" : "EN DIRECT · " + match.oppElo;
  if (live) {
    ctx.fillStyle = COLORS.red;
    SWB.engine.circle(ctx, s + 14, n + 13, 4);
    ctx.fill();
  }
  ctx.fillStyle = COLORS.muted;
  ctx.fillText(text2, s + (live ? 24 : 10), n + 17);
  ctx.font = '700 16px "Barlow Condensed", "Arial Narrow", sans-serif';
  ctx.fillStyle = COLORS.text;
  let f = text;
  for (; ctx.measureText(f).width > width - 70 && f.length > 4;) f = f.slice(0, -2);
  if (f !== text) {
    f += "…";
  }
  ctx.fillText(f, s + 10, n + 38);
  ctx.textAlign = "right";
  ctx.font = `26px ${DISPLAY_FONT}`;
  ctx.fillStyle = COLORS.gold;
  ctx.fillText(String(match.oppPts), s + width - 10, n + 40);
  const duelClock = SWB.combat.duelClock();
  if (duelClock.phase === "fight") {
    const max = match.role === "atk" ? ENERGY.def.max : ENERGY.atk.max;
    const c = match.role === "atk" ? COLORS.blue : COLORS.gold;
    for (let i = 0; i < max; i++) {
      ctx.fillStyle = i < match.oppEn && !match.oppLock ? c : "rgba(255,255,255,0.14)";
      ctx.fillRect(s + 10 + i * 14, n + 48, 11, 6);
    }
    ctx.textAlign = "left";
    ctx.font = '700 10px "Barlow Condensed", "Arial Narrow", sans-serif';
    ctx.fillStyle = match.oppLock ? COLORS.red : COLORS.muted;
    ctx.fillText(
      match.oppLock ? "RECHARGE" : match.role === "atk" ? "ESQUIVES" : "ENDURANCE",
      s + 16 + max * 14,
      n + 55,
    );
  }
  ctx.restore();
  if (duelClock.phase === "fight" && (match.role === "atk" || match.role === "def")) {
    const p = match.role === "atk";
    const max = p ? ENERGY.atk.max : ENERGY.def.max;
    const h = p ? COLORS.gold : COLORS.blue;
    const g = Math.min(20, (viewW * 0.36) / max);
    const x = 12;
    const y = viewH - 30;
    ctx.save();
    ctx.fillStyle = "rgba(13,20,36,0.72)";
    ctx.fillRect(x - 6, y - 22, max * (g + 4) + 90, 42);
    ctx.font = '700 11px "Barlow Condensed", "Arial Narrow", sans-serif';
    ctx.textAlign = "left";
    ctx.fillStyle = COLORS.muted;
    ctx.fillText(p ? "ENDURANCE" : "ESQUIVES", x, y - 8);
    for (let i = 0; i < max; i++) {
      const ratio = clamp(match.en - i, 0, 1);
      ctx.fillStyle = "rgba(255,255,255,0.14)";
      ctx.fillRect(x + i * (g + 4), y, g, 12);
      ctx.fillStyle = match.lock ? COLORS.muted : h;
      ctx.fillRect(x + i * (g + 4), y, g * ratio, 12);
    }
    if (match.lock) {
      ctx.font = `16px ${DISPLAY_FONT}`;
      ctx.fillStyle = COLORS.red;
      ctx.fillText("RECHARGE", x + max * (g + 4) + 6, y + 11);
    }
    ctx.restore();
  }
  if (duelClock.phase === "count") {
    const p = Math.ceil(duelClock.left / 1000);
    SWB.render.drawText(String(p), viewW / 2, viewH * 0.3, Math.min(80, viewW * 0.18), COLORS.gold);
    SWB.render.drawText(
      `TOI  VS  ${text.toUpperCase()}`,
      viewW / 2,
      viewH * 0.3 + Math.min(64, viewW * 0.14),
      Math.min(24, viewW * 0.055),
      COLORS.text,
    );
    SWB.render.drawText(
      match.first ? "TU ATTAQUES EN PREMIER" : "TU DÉFENDS EN PREMIER",
      viewW / 2,
      viewH * 0.3 + Math.min(96, viewW * 0.21),
      Math.min(20, viewW * 0.05),
      COLORS.muted,
    );
  } else if (duelClock.phase === "break") {
    const isMyTurn2 = isMyTurn(duelClock.k + 1);
    SWB.render.drawText(
      duelClock.k + 1 < ONLINE_DUEL.n ? (isMyTurn2 ? "PRÉPARE TON ATTAQUE" : "PRÉPARE-TOI À ESQUIVER") : "FIN DU DUEL",
      viewW / 2,
      viewH * 0.3,
      Math.min(30, viewW * 0.07),
      COLORS.text,
    );
    if (duelClock.k + 1 < ONLINE_DUEL.n) {
      SWB.render.drawText(
        String(Math.ceil(duelClock.left / 1000)),
        viewW / 2,
        viewH * 0.3 + 50,
        Math.min(56, viewW * 0.13),
        COLORS.gold,
      );
    }
  }
};

SWB.render.perfHud = function (e) {
  if (!(save.settings.perf === "on" && game.mode === "play")) {
    if (perfMeter.el && !perfMeter.el.hidden) {
      perfMeter.el.hidden = true;
    }
    return;
  }
  if (!perfMeter.el) {
    perfMeter.el = document.createElement("div");
    perfMeter.el.id = "perfHud";
    perfMeter.el.setAttribute("aria-hidden", "true");
    perfMeter.el.style.cssText =
      "position:fixed;left:max(6px,env(safe-area-inset-left));top:calc(104px + env(safe-area-inset-top));z-index:99990;pointer-events:none;font:700 10px/1.35 ui-monospace,Menlo,monospace;color:#d7ffe9;background:#000a;padding:4px 6px;border-radius:6px;white-space:pre";
    document.body.appendChild(perfMeter.el);
  }
  perfMeter.el.hidden = false;
  if (perfMeter.run !== game.runId) {
    perfMeter.run = game.runId;
    perfMeter.jank = 0;
    perfMeter.fr = [];
    perfMeter.t0 = performance.now();
  }
  if (e > 0 && e < 1000) {
    perfMeter.fr.push(e);
    if (e > 50) {
      perfMeter.jank++;
    }
  }
  const now = performance.now();
  if (now - perfMeter.t0 < 500) return;
  perfMeter.t0 = now;
  const list = perfMeter.fr.slice(-90).sort((f, u) => f - u);
  if (!list.length) return;
  const a = list.reduce((total, u) => total + u, 0) / list.length;
  const l = list[Math.min(list.length - 1, Math.floor(list.length * 0.95))];
  const r = list[list.length - 1];
  const d = performance.memory ? " · " + Math.round(performance.memory.usedJSHeapSize / 1048576) + " Mo" : "";
  perfMeter.el.textContent = `${Math.round(1000 / a)} i/s · p95 ${l.toFixed(0)} ms · pire ${r.toFixed(0)} ms
saccades ${perfMeter.jank} · netteté ${(+maxDpr).toFixed(2)}/${(window.devicePixelRatio || 1).toFixed(2)}${d}`;
  if (perfMeter.fr.length > 400) {
    perfMeter.fr = perfMeter.fr.slice(-200);
  }
};

SWB.render.transfer = function (e) {
  const fight = game.vs;
  const bot = game.bot;
  const n = fight.my;
  const a = e ? fight.bAtk : fight.pAtk;
  const bluff = e ? SWB.duel.readerBluff(fight) : 0;
  const l = a?.max < 99 ? Math.max(0.8 * bluff, clamp((1.5 - a.v) / 1.5, 0, 1)) : 0;
  const r = l * (0.095 + 0.044 * Math.sin(game.vt / 132));
  const d = { x: 0, y: r, hip: 0, bend: r * 0.34, tilt: 0, width: 1, limp: l * 0.18 + bluff * 0.95 };
  const f = e ? bot.att : n?.type;
  if (!f) return d;
  let u = 0;
  let p = 0;
  let c = 0;
  const h = (S) => {
    S = clamp(S, 0, 1);
    return S * S * (3 - 2 * S);
  };
  const g = e ? bot.side : f === "hookL" || f === "jab" ? -1 : 1;
  if (e) {
    const S = (game.t - bot.start) / Math.max(1, bot.dur);
    if (bot.phase === "windup") {
      u = h(S);
      c = bot.swap ? 1 - h((game.t - bot.swap.at) / bot.swap.ms) : bot.chainPos > 0 ? 1 - u : 0;
    }
    if (bot.phase === "strike") {
      p = h(S);
      u = 1 - p;
    }
    if (bot.phase === "follow") {
      p = 1 - h(S) * (bot.queue.length ? 0.72 : 1);
    }
    if (bot.queue.length && (bot.phase === "recover" || bot.phase === "idle")) {
      p = 0.28;
    }
    if (bot.feint && bot.phase === "windup") {
      u *= 1 - h((S - 0.75) * 4);
    }
  } else {
    const S = game.t - n.t0;
    if (S < n.w) {
      u = h(S / n.w);
      if (n.feint) {
        u *= 1 - h((S / n.w - 0.75) * 4);
      }
      c = n.linked || n.adv ? 1 - u : 0;
    } else if (!n.feint) {
      const P = (S - n.w) / BOT_STRIKE.strike;
      if (P < 1) {
        p = h(P);
        u = 1 - p;
      } else {
        const x =
          (S - n.w - BOT_STRIKE.strike) / (fight.q?.length ? SWB.training.recoveryTime(fight) : BOT_STRIKE.follow);
        p = 1 - h(x) * (fight.q?.length ? 0.7 : 1);
        if (n.missed) {
          p *= 1 + 0.28 * Math.sin(Math.PI * clamp(x, 0, 1));
        }
      }
    }
  }
  const b = f === "upper";
  const y = f === "jab";
  const v = ((y ? 12 : b ? 18 : 32) * Math.PI) / 180;
  const A = g * v * (u * 0.76 - p);
  d.width = Math.cos(A);
  d.tilt = Math.sin(A) * 0.21;
  d.x = g * ((b ? 0.14 : y ? 0.056 : 0.2) * u - (b ? 0.12 : y ? 0.095 : 0.25) * p);
  d.y += (b ? 0.32 : y ? 0.035 : 0.12) * u - (b ? 0.16 : y ? 0.075 : 0.03) * p;
  d.bend += (b ? 0.26 : y ? 0.038 : 0.1) * u - (b ? 0.09 : 0.015) * p;
  d.hip = g * ((b ? 0.095 : 0.06) * u - (y ? 0.044 : 0.13) * p);
  d.limp *= 1 - Math.max(u, Math.min(1, p));
  if (c) {
    const S = e ? bot.swap?.pose || bot.transferFrom : fight.lastTransfer;
    if (S) for (const P of ["x", "y", "hip", "bend", "tilt", "width"]) d[P] = lerp(d[P], S[P], c);
  }
  return d;
};

const DISPLAY_FONT = '"Anton","Impact",sans-serif';
const JOYSTICK_RADIUS = 64;
const perfMeter = { fr: [], t0: 0, jank: 0, el: null, run: null };
