/* Grandes révélations (obsidienne, Pass +) */

SWB.render.obsidianChord = function (e = 1) {
  if (!(!audioCtx || !soundOn || audioCtx.state === "closed"))
    try {
      const currentTime = audioCtx.currentTime;
      const soundOutput = SWB.engine.soundOutput();
      const gain = audioCtx.createGain();
      const filter = audioCtx.createBiquadFilter();
      filter.type = "lowpass";
      filter.frequency.setValueAtTime(400, currentTime);
      filter.frequency.linearRampToValueAtTime(2200, currentTime + 1.8);
      gain.connect(soundOutput);
      filter.connect(gain);
      gain.gain.setValueAtTime(0.0001, currentTime);
      gain.gain.exponentialRampToValueAtTime(0.12 * e, currentTime + 0.9);
      gain.gain.setValueAtTime(0.12 * e, currentTime + 2.6);
      gain.gain.exponentialRampToValueAtTime(0.0001, currentTime + 4.2);
      for (const l of [65.4, 98, 130.8, 155.6, 196, 233.1])
        for (const r of [-4, 4]) {
          const oscillator = audioCtx.createOscillator();
          oscillator.type = l < 100 ? "sine" : "sawtooth";
          oscillator.frequency.value = l;
          oscillator.detune.value = r;
          oscillator.connect(filter);
          oscillator.start(currentTime);
          oscillator.stop(currentTime + 4.3);
        }
    } catch (err) {
      SWB.engine.reportIncident("render.obsidianChord.1", err);
    }
};

SWB.render.obsidianRevealBeat = function (e) {
  try {
    SWB.engine.soundPlay("imp_heavy", { gain: 0.25 + 0.25 * e });
  } catch (err) {
    SWB.engine.reportIncident("render.obsidianRevealBeat.1", err);
  }
};

SWB.render.obsidianRevealStart = function (item, sub) {
  SWB.render.obsidianRevealEnd();
  const canvas = document.createElement("canvas");
  canvas.id = "oba";
  canvas.setAttribute(
    "aria-label",
    SWB.catalog.translate(item.hemo ? "Rareté Hémorragique découverte" : "Rareté Obsidienne découverte"),
  );
  canvas.style.cssText =
    "position:fixed;inset:0;width:100vw;height:100vh;z-index:10000;touch-action:none;cursor:pointer;background:#000";
  document.body.appendChild(canvas);
  const list = [];
  for (let i = 0; i < 9; i++) {
    const r = (i / 9) * Math.PI * 2 + Math.random() * 0.4;
    let d = 0;
    let f = 0;
    let u = r;
    const list2 = [[0, 0]];
    for (let i = 0; i < 14; i++) {
      u += (Math.random() - 0.5) * 0.9;
      const h = 0.035 + Math.random() * 0.05;
      d += Math.cos(u) * h;
      f += Math.sin(u) * h;
      list2.push([d, f]);
    }
    list.push(list2);
  }
  const list2 = [];
  for (let i = 0; i < 46; i++) {
    const r = Math.random() * Math.PI * 2;
    const d = Math.sqrt(Math.random());
    list2.push({
      x: Math.cos(r) * d * 0.7,
      y: Math.sin(r) * d * 0.7,
      a: r,
      s: 0.04 + Math.random() * 0.09,
      v: 0.6 + Math.random() * 1.4,
      r: Math.random() * 6,
      vr: (Math.random() - 0.5) * 10,
    });
  }
  obsidianReveal = {
    cv: canvas,
    hemo: !!item.hemo,
    t0: performance.now(),
    skip: 0,
    it: item,
    sub: sub,
    cracks: list,
    shards: list2,
    beats: 0,
    boom: false,
    chord: false,
    st: { ox: 0, oy: 0, sc: 1, sq: 0, hit: 0, hitDir: 0, stun: false, phys: newHairPhysics() },
    swapAt: 0,
  };
  canvas.addEventListener("pointerdown", (event) => {
    event.preventDefault();
    event.stopPropagation();
    if (!obsidianReveal) return;
    const r = obsidianReveal.t;
    if (r < 2300) {
      obsidianReveal.skip += 2300 - r;
    } else if (r < 4300) {
      obsidianReveal.skip += 4300 - r;
    } else {
      if (r > 5000) {
        obsidianReveal.out = obsidianReveal.out || r;
      }
    }
  });
};

SWB.render.obsidianRevealEnd = function () {
  if (!obsidianReveal) return;
  const e = obsidianReveal.it;
  const t = obsidianReveal.cb;
  if (t) {
    setTimeout(t, 60);
  }
  try {
    obsidianReveal.cv.remove();
  } catch (err) {
    SWB.engine.reportIncident("render.obsidianRevealEnd.1", err);
  }
  obsidianReveal = null;
  try {
    SWB.ui.toast(
      SWB.catalog.translate(e.hemo ? "Hémorragique" : "Obsidienne") + " · " + SWB.catalog.translate(e.name),
      SWB.catalog.translate(e.hemo ? "Arrachée à la Sangsue" : "Une rareté que presque personne ne connaît"),
      "Coffre",
    );
  } catch (err) {
    SWB.engine.reportIncident("render.obsidianRevealEnd.2", err);
  }
};

SWB.render.drawObsidianReveal = function (e) {
  const t = obsidianReveal;
  const canvas = t.cv;
  const devicePixelRatio = Math.min(1.5, window.devicePixelRatio || 1);
  const width = innerWidth;
  const height = innerHeight;
  if (
    canvas.width !== Math.round(width * devicePixelRatio) ||
    canvas.height !== Math.round(height * devicePixelRatio)
  ) {
    canvas.width = Math.round(width * devicePixelRatio);
    canvas.height = Math.round(height * devicePixelRatio);
  }
  const pen = canvas.getContext("2d");
  pen.setTransform(devicePixelRatio, 0, 0, devicePixelRatio, 0, 0);
  t.t = t.freeze != null ? t.freeze : performance.now() - t.t0 + t.skip;
  const d = t.t;
  const x2 = width / 2;
  const y2 = height * 0.42;
  const p = Math.min(width, height);
  const c = (g) => 1 - Math.pow(1 - clamp(g, 0, 1), 3);
  const alpha = t.out ? 1 - clamp((d - t.out) / 500, 0, 1) : 1;
  if ((t.out && alpha <= 0) || d > 14000) {
    SWB.render.obsidianRevealEnd();
    return;
  }
  pen.globalAlpha = 1;
  pen.fillStyle = "#000";
  pen.fillRect(0, 0, width, height);
  pen.globalAlpha = alpha;
  for (const [g, b] of [
    [300, 0.3],
    [950, 0.6],
    [1550, 1],
  ]) {
    if (d >= g && t.beats < b * 3 + 0.1) {
      t.beats = b * 3 + 0.2;
      SWB.render.obsidianRevealBeat(b);
    }
  }
  if (d < 2300) {
    const g = Math.max(0, Math.sin(((d - 300) / 650) * Math.PI * 2)) * clamp(d / 300, 0, 1);
    const gradient = pen.createRadialGradient(x2, y2, 0, x2, y2, p * (0.05 + 0.1 * g + (d / 2300) * 0.2));
    gradient.addColorStop(0, `rgba(${t.hemo ? "255,200,200" : "233,216,255"},${0.9})`);
    gradient.addColorStop(0.3, `rgba(${t.hemo ? "255,30,50" : "155,92,255"},${0.6})`);
    gradient.addColorStop(1, t.hemo ? "rgba(120,0,10,0)" : "rgba(90,31,209,0)");
    pen.fillStyle = gradient;
    pen.fillRect(0, 0, width, height);
    const ratio = clamp((d - 500) / 1700, 0, 1);
    pen.save();
    pen.translate(x2, y2);
    pen.lineJoin = "round";
    pen.lineCap = "round";
    for (const crack of t.cracks) {
      const A = Math.max(1, Math.floor(crack.length * ratio));
      pen.beginPath();
      pen.moveTo(0, 0);
      for (let i = 1; i < A; i++) pen.lineTo(crack[i][0] * p * 1.6, crack[i][1] * p * 1.6);
      pen.strokeStyle = t.hemo ? "rgba(255,30,50,.5)" : "rgba(155,92,255,.45)";
      pen.lineWidth = p * 0.014;
      pen.stroke();
      pen.strokeStyle = t.hemo ? "#ffe0e0" : "#efe2ff";
      pen.lineWidth = Math.max(1, p * 0.0035);
      pen.stroke();
    }
    pen.restore();
    if (d > 1800) {
      const v = (d - 1800) / 500;
      pen.save();
      pen.translate((Math.random() - 0.5) * v * 12, (Math.random() - 0.5) * v * 12);
      pen.restore();
      pen.fillStyle = `rgba(${t.hemo ? "255,30,50" : "155,92,255"},${v * 0.25})`;
      pen.fillRect(0, 0, width, height);
    }
  } else {
    if (!t.boom) {
      t.boom = true;
      try {
        SWB.engine.soundPlay("crater", { gain: 1 });
        SFX.crit();
      } catch (err) {
        SWB.engine.reportIncident("render.drawObsidianReveal.1", err);
      }
      if (navigator.vibrate)
        try {
          navigator.vibrate([60, 40, 120]);
        } catch (err) {
          SWB.engine.reportIncident("render.drawObsidianReveal.2", err);
        }
    }
    if (!t.chord && d > 2350) {
      t.chord = true;
      SWB.render.obsidianChord(1);
    }
    {
      const gradient = pen.createRadialGradient(x2, y2, 0, x2, y2, Math.max(width, height) * 0.8);
      gradient.addColorStop(0, t.hemo ? "#4a0008" : "#2a0b55");
      gradient.addColorStop(0.5, t.hemo ? "#140003" : "#0b0414");
      gradient.addColorStop(1, "#000");
      pen.fillStyle = gradient;
      pen.fillRect(0, 0, width, height);
      pen.save();
      pen.globalCompositeOperation = "lighter";
      for (let i = 0; i < 70; i++) {
        const x = SWB.ui.shardRandom(i + 900) * width;
        const y = SWB.ui.shardRandom(i + 1900) * height;
        const L = 0.3 + 0.7 * Math.abs(Math.sin(d / (500 + i * 13) + i));
        pen.globalAlpha = alpha * L * 0.8;
        pen.fillStyle = i % 5 ? (t.hemo ? "#ffd6d6" : "#e9d8ff") : "#fff";
        pen.fillRect(x, y, 1.5, 1.5);
      }
      pen.restore();
      pen.globalAlpha = alpha;
    }
    const g = (d - 2300) / 1200;
    if (g < 1) {
      pen.save();
      pen.translate(x2, y2);
      for (const shard of t.shards) {
        const P = c(g) * shard.v * p * 0.9;
        pen.save();
        pen.translate(shard.x * p + Math.cos(shard.a) * P, shard.y * p + Math.sin(shard.a) * P + g * g * p * 0.3);
        pen.rotate(shard.r + shard.vr * g);
        pen.globalAlpha = alpha * (1 - g);
        const x = shard.s * p;
        pen.beginPath();
        pen.moveTo(0, -x);
        pen.lineTo(x * 0.8, x * 0.3);
        pen.lineTo(-x * 0.6, x * 0.7);
        pen.closePath();
        pen.fillStyle = t.hemo ? "#0a0002" : "#05020a";
        pen.fill();
        pen.strokeStyle = t.hemo ? "#ff3a4a" : "#b46bff";
        pen.lineWidth = 1.5;
        pen.stroke();
        pen.restore();
      }
      pen.restore();
      if (g < 0.25) {
        pen.globalAlpha = alpha * (1 - g / 0.25);
        pen.fillStyle = t.hemo ? "#ffe6e6" : "#f3e8ff";
        pen.fillRect(0, 0, width, height);
        pen.globalAlpha = alpha;
      }
    }
    const b = c((d - 4300) / 700);
    const y = y2 - b * height * 0.22;
    const v = p * 0.16 * (1 - b * 0.45) * c((d - 2400) / 600);
    if (v > 1) {
      pen.save();
      pen.translate(x2, y);
      const S = d / 1600;
      pen.shadowColor = t.hemo ? "#ff2a3a" : "#9b5cff";
      pen.shadowBlur = v * 0.8;
      const list = [];
      for (let i = 0; i < 6; i++) {
        const L = (i / 6) * Math.PI * 2 + S;
        const R = Math.cos(L);
        list.push([R * v * 0.85, (i % 2 ? -0.2 : 0.12) * v]);
      }
      pen.beginPath();
      pen.moveTo(0, -v);
      for (const [x, y] of list) pen.lineTo(x, y);
      pen.lineTo(0, v * 1.1);
      pen.closePath();
      const gradient = pen.createLinearGradient(-v, -v, v, v);
      gradient.addColorStop(0, t.hemo ? "#ffd6d6" : "#e9d8ff");
      gradient.addColorStop(0.25, t.hemo ? "#d0001e" : "#7d3cff");
      gradient.addColorStop(0.6, t.hemo ? "#3a0008" : "#1b0838");
      gradient.addColorStop(1, t.hemo ? "#0a0002" : "#05020a");
      pen.fillStyle = gradient;
      pen.fill();
      pen.shadowBlur = 0;
      pen.strokeStyle = t.hemo ? "#ff8a90" : "#c9a2ff";
      pen.lineWidth = 1.5;
      pen.stroke();
      pen.strokeStyle = "rgba(255,255,255,.7)";
      for (const [k, L] of list) SWB.engine.line(pen, 0, -v, k, L);
      pen.restore();
    }
    const A = c((d - 2600) / 400);
    if (A > 0) {
      const S = d > 3400;
      const text = S
        ? t.hemo
          ? "HÉMORRAGIQUE"
          : "OBSIDIENNE"
        : (d < 3000 ? "RARETÉ INCONNUE" : t.hemo ? "HÉMORRAGIQUE" : "OBSIDIENNE")
            .split("")
            .map((part) =>
              part !== " " && Math.random() < (S ? 0 : 0.45) ? "◆▲▼■?#"[Math.floor(Math.random() * 6)] : part,
            )
            .join("");
      const y2 = y + p * 0.16 * (1 - b * 0.45) + p * 0.1;
      const k = Math.round(
        Math.min(width * 0.11, p * 0.1) * (S ? 1 + 0.12 * Math.max(0, 1 - (d - 3400) / 300) : 0.75) * (1 - b * 0.3),
      );
      pen.save();
      pen.globalAlpha = alpha * A;
      pen.textAlign = "center";
      pen.textBaseline = "middle";
      pen.font = `900 ${k}px "Anton", Impact, sans-serif`;
      if (S) {
        pen.globalCompositeOperation = "lighter";
        pen.fillStyle = "rgba(255,60,180,.5)";
        pen.fillText(text, x2 - 3, y2);
        pen.fillStyle = "rgba(80,160,255,.5)";
        pen.fillText(text, x2 + 3, y2);
        pen.globalCompositeOperation = "source-over";
      }
      const gradient = pen.createLinearGradient(0, y2 - k / 2, 0, y2 + k / 2);
      gradient.addColorStop(0, "#ffffff");
      gradient.addColorStop(0.5, t.hemo ? "#ffd6d6" : "#e9d8ff");
      gradient.addColorStop(1, t.hemo ? "#ff2a3a" : "#9b5cff");
      pen.fillStyle = gradient;
      pen.shadowColor = t.hemo ? "#ff2a3a" : "#9b5cff";
      pen.shadowBlur = 24;
      pen.fillText(text, x2, y2);
      pen.shadowBlur = 0;
      if (d > 3500) {
        pen.globalAlpha = alpha * c((d - 3500) / 500);
        pen.font = `600 ${Math.round(k * 0.3)}px "Barlow Condensed", sans-serif`;
        pen.fillStyle = t.hemo ? "#ffc8c8" : "#d9c8ff";
        pen.fillText(
          SWB.catalog.translate(
            t.hemo
              ? "Arrachée à la Sangsue. Seuls les survivants la portent."
              : "Une rareté dont personne ne parle. Tu viens de la trouver.",
          ),
          x2,
          y2 + k * 0.78,
        );
      }
      pen.restore();
    }
    if (d > 4300) {
      const S = c((d - 4300) / 600);
      const ground = height * 0.9;
      const x = Math.min(p * 0.14, height * 0.085);
      const item = t.it;
      const merged = Object.assign({}, save.equip, { [item.cat]: item.id });
      pen.save();
      pen.globalAlpha = alpha * S;
      if (t.hemo) SWB.render.hemoCore(pen, x2, ground, x, d);
      else
        try {
          SWB.ui.drawShardCore(pen, x2, ground - x * 3.35, x, ground, d, 0.9, 0.9, "back", 1.05);
        } catch (err) {
          SWB.engine.reportIncident("render.drawObsidianReveal.3", err);
        }
      const rig = t.st;
      if (
        (item.cat === "emote" || item.cat === "entree") &&
        (!rig.emo || (!EMOTES[item.id].inf && game.vt - rig.emo.t0 > SWB.emotes.emoteLength(item.id) + 600))
      ) {
        rig.emo = { id: item.id, t0: game.vt };
      }
      try {
        SWB.render.stepStance(rig, "center", x, e);
        SWB.catalog.drawFighter(
          pen,
          rig,
          { x: x2, y: ground - x * 3.35, u: x, ground: ground },
          SWB.engine.lookFrom(merged),
          e,
          true,
        );
      } catch (err) {
        SWB.engine.reportIncident("render.drawObsidianReveal.4", err);
      }
      if (!t.hemo)
        try {
          SWB.ui.drawShardCore(pen, x2, ground - x * 3.35, x, ground, d, 0.9, 0.9, "front", 1.05, true);
        } catch (err) {
          SWB.engine.reportIncident("render.drawObsidianReveal.5", err);
        }
      pen.textAlign = "center";
      pen.textBaseline = "middle";
      const y = ground - x * 5.1;
      pen.font = `700 ${Math.round(x * 0.36)}px "Barlow Condensed", sans-serif`;
      pen.fillStyle = t.hemo ? "#ff8a90" : "#c9a2ff";
      pen.fillText(
        "◆ " +
          SWB.catalog.translate(t.hemo ? "HÉMORRAGIQUE" : "OBSIDIENNE") +
          " · " +
          SWB.catalog.translate((CATEGORIES.find((category) => category.id === item.cat) || {}).name || ""),
        x2,
        y - x * 0.55,
      );
      pen.font = `900 ${Math.round(x * 0.6)}px "Anton", Impact, sans-serif`;
      pen.lineWidth = 4;
      pen.strokeStyle = t.hemo ? "#0a0002" : "#05020a";
      pen.strokeText(SWB.catalog.translate(item.name), x2, y);
      pen.fillStyle = "#fff";
      pen.fillText(SWB.catalog.translate(item.name), x2, y);
      if (t.sub && /Doublon/.test(t.sub)) {
        pen.font = `600 ${Math.round(x * 0.3)}px "Barlow Condensed", sans-serif`;
        pen.fillStyle = "#ffe3a0";
        pen.fillText(SWB.catalog.translate(t.sub), x2, y + x * 0.5);
      }
      pen.restore();
    }
    if (d > 5200) {
      pen.save();
      pen.globalAlpha = alpha * (0.55 + 0.45 * Math.sin(d / 300));
      pen.textAlign = "center";
      pen.font = `600 ${Math.round(Math.min(16, width * 0.04))}px "Barlow Condensed", sans-serif`;
      pen.fillStyle = t.hemo ? "#ffd6d6" : "#e9d8ff";
      pen.fillText(SWB.catalog.translate("Touche pour continuer"), x2, height - 22);
      pen.restore();
    }
  }
  if (t.hemo) {
    SWB.render.hemoDrips(pen, width, height, d, alpha);
  }
  pen.globalAlpha = 1;
};

SWB.render.passPlusRevealStart = function () {
  SWB.render.passPlusRevealEnd();
  const canvas = document.createElement("canvas");
  canvas.id = "ppa";
  canvas.setAttribute("aria-label", SWB.catalog.translate("Pass+ débloqué"));
  canvas.style.cssText =
    "position:fixed;inset:0;width:100vw;height:100vh;z-index:9999;touch-action:none;cursor:pointer";
  document.body.appendChild(canvas);
  const theme = activePass.theme || "h1";
  const s = theme === "h1";
  const list = (
    {
      h1: ["o-h-vampire", "o-h-sorciere", "o-h-joker"],
      s2: ["o-pere-noel", "o-casse-noisette", "o-pn-minuit"],
      s3: ["o-s3-smoking", "o-s3-paillettes", "o-s3-lapin"],
      s4: ["o-s4-bebe", "o-s4-debile", "o-s4-bebe"],
    }[theme] || ["o-pere-noel"]
  ).filter((a) => ITEM_BY_ID[a]);
  passPlusReveal = {
    cv: canvas,
    t: 0,
    t0: performance.now(),
    skip: 0,
    h1: s,
    show: list,
    aura: s ? "a-h-joker" : "a-exo-noel",
    parts: [],
    rings: [],
    st: { ox: 0, oy: 0, sc: 1, sq: 0, hit: 0, hitDir: 0, stun: false, phys: newHairPhysics() },
    shown: -1,
    boom: false,
    done: false,
    pal: s
      ? { bg0: "#14051f", bg1: "#030106", a: "#ff8a1a", b: "#b46bff", c: "#ffd27a", glyph: "\uE112" }
      : { bg0: "#06213a", bg1: "#01060d", a: "#7fd6ff", b: "#ffffff", c: "#ffe7a0", glyph: "\uE124" },
  };
  canvas.addEventListener("pointerdown", (event) => {
    event.preventDefault();
    event.stopPropagation();
    if (passPlusReveal) {
      if (passPlusReveal.t > 4300) {
        passPlusReveal.out = passPlusReveal.out || passPlusReveal.t;
      } else {
        if (passPlusReveal.t > 1500) {
          passPlusReveal.skip += 4300 - passPlusReveal.t;
        }
      }
    }
  });
  try {
    SFX.whoosh();
  } catch (err) {
    SWB.engine.reportIncident("render.passPlusRevealStart.1", err);
  }
};

SWB.render.passPlusRevealEnd = function () {
  if (passPlusReveal) {
    try {
      passPlusReveal.cv.remove();
    } catch (err) {
      SWB.engine.reportIncident("render.passPlusRevealEnd.1", err);
    }
    passPlusReveal = null;
    try {
      SWB.ui.toast("Pass+ débloqué", "La ligne dorée est à toi", "Pass");
    } catch (err) {
      SWB.engine.reportIncident("render.passPlusRevealEnd.2", err);
    }
  }
};

SWB.render.passPlusRevealBurst = function (look, t, s, n, a) {
  const pal = look.pal;
  for (let i = 0; i < n; i++) {
    const d = Math.random() * Math.PI * 2;
    const f = a * (0.35 + Math.random() * 0.9);
    look.parts.push({
      x: t,
      y: s,
      vx: Math.cos(d) * f,
      vy: Math.sin(d) * f - a * 0.25,
      life: 1,
      dec: 0.35 + Math.random() * 0.5,
      r: 1.5 + Math.random() * 3.5,
      col: [pal.a, pal.b, pal.c][i % 3],
      kind: look.h1 ? (i % 9 === 0 ? "bat" : "ember") : i % 4 === 0 ? "flake" : "ember",
      rot: Math.random() * 6,
      vr: (Math.random() - 0.5) * 8,
    });
  }
};

SWB.render.passPlusRevealCard = function (pen, look, x, y, a, l, r, d) {
  const pal = look.pal;
  pen.save();
  pen.translate(x, y);
  pen.scale(Math.max(0.02, Math.abs(r)), 1);
  const u = r < 0;
  const p = a * 0.08;
  const c = () => {
    pen.beginPath();
    pen.moveTo(-a / 2 + p, -l / 2);
    pen.arcTo(a / 2, -l / 2, a / 2, l / 2, p);
    pen.arcTo(a / 2, l / 2, -a / 2, l / 2, p);
    pen.arcTo(-a / 2, l / 2, -a / 2, -l / 2, p);
    pen.arcTo(-a / 2, -l / 2, a / 2, -l / 2, p);
    pen.closePath();
  };
  pen.shadowColor = pal.a;
  pen.shadowBlur = a * 0.25;
  c();
  const gradient = pen.createLinearGradient(-a / 2, -l / 2, a / 2, l / 2);
  if (u) {
    gradient.addColorStop(0, "#2b2110");
    gradient.addColorStop(1, "#0d0904");
  } else {
    gradient.addColorStop(0, "#fff1b8");
    gradient.addColorStop(0.35, "#f2c14e");
    gradient.addColorStop(0.7, "#b37a12");
    gradient.addColorStop(1, "#ffe08a");
  }
  pen.fillStyle = gradient;
  pen.fill();
  pen.shadowBlur = 0;
  pen.lineWidth = Math.max(2, a * 0.025);
  pen.strokeStyle = u ? pal.c : "#fff7d6";
  pen.stroke();
  pen.save();
  c();
  pen.clip();
  if (u) {
    pen.strokeStyle = "rgba(242,193,78,.35)";
    pen.lineWidth = 1;
    for (let g = -10; g < 10; g++) {
      pen.beginPath();
      pen.moveTo(g * a * 0.12, -l / 2);
      pen.lineTo(g * a * 0.12 + l * 0.6, l / 2);
      pen.stroke();
    }
    pen.fillStyle = pal.c;
    pen.font = `900 ${Math.round(a * 0.32)}px "Anton", Impact, sans-serif`;
    pen.textAlign = "center";
    pen.textBaseline = "middle";
    pen.fillText("SWB", 0, 0);
  } else {
    pen.fillStyle = "rgba(70,40,0,.18)";
    pen.beginPath();
    pen.arc(0, -l * 0.12, a * 0.36, 0, Math.PI * 2);
    pen.fill();
    pen.fillStyle = "#000";
    pen.font = `${Math.round(a * 0.34)}px serif`;
    pen.textAlign = "center";
    pen.textBaseline = "middle";
    pen.fillText(pal.glyph, 0, -l * 0.12);
    pen.fillStyle = "#2a1600";
    pen.font = `900 ${Math.round(a * 0.26)}px "Anton", Impact, sans-serif`;
    pen.fillText("PASS+", 0, l * 0.2);
    pen.font = `700 ${Math.round(a * 0.075)}px "Barlow Condensed", sans-serif`;
    pen.fillStyle = "#4a2a00";
    pen.fillText(activePass.name.toUpperCase(), 0, l * 0.34);
    pen.strokeStyle = "rgba(60,30,0,.45)";
    pen.lineWidth = 1.5;
    pen.strokeRect(-a * 0.4, -l * 0.44, a * 0.8, l * 0.88);
    if (d > 0 && d < 1) {
      const g = -a + d * a * 2.2;
      const gradient = pen.createLinearGradient(g - a * 0.3, 0, g + a * 0.3, 0);
      gradient.addColorStop(0, "rgba(255,255,255,0)");
      gradient.addColorStop(0.5, "rgba(255,255,255,.75)");
      gradient.addColorStop(1, "rgba(255,255,255,0)");
      pen.fillStyle = gradient;
      pen.save();
      pen.rotate(-0.35);
      pen.fillRect(-a * 2, -l, a * 4, l * 2);
      pen.restore();
    }
  }
  pen.restore();
  pen.restore();
};

SWB.render.drawPassPlusReveal = function (e) {
  const look = passPlusReveal;
  const canvas = look.cv;
  const devicePixelRatio = Math.min(1.5, window.devicePixelRatio || 1);
  const width = innerWidth;
  const l = innerHeight;
  if (canvas.width !== Math.round(width * devicePixelRatio) || canvas.height !== Math.round(l * devicePixelRatio)) {
    canvas.width = Math.round(width * devicePixelRatio);
    canvas.height = Math.round(l * devicePixelRatio);
  }
  const pen = canvas.getContext("2d");
  pen.setTransform(devicePixelRatio, 0, 0, devicePixelRatio, 0, 0);
  e = Math.min(50, e || 16);
  look.t = look.freeze != null ? look.freeze : performance.now() - look.t0 + look.skip;
  const d = look.t;
  const pal = look.pal;
  const x2 = width / 2;
  const p = Math.min(width, l * 0.62);
  const c = (R) => 1 - Math.pow(1 - clamp(R, 0, 1), 3);
  const alpha = look.out ? 1 - clamp((d - look.out) / 450, 0, 1) : 1;
  if ((look.out && alpha <= 0) || d > 12000) {
    SWB.render.passPlusRevealEnd();
    return;
  }
  pen.clearRect(0, 0, width, l);
  pen.globalAlpha = alpha;
  const g = c(d / 450);
  const gradient = pen.createRadialGradient(x2, l * 0.42, 0, x2, l * 0.42, Math.max(width, l) * 0.8);
  gradient.addColorStop(0, pal.bg0);
  gradient.addColorStop(1, pal.bg1);
  pen.globalAlpha = alpha * g * 0.96;
  pen.fillStyle = gradient;
  pen.fillRect(0, 0, width, l);
  pen.globalAlpha = alpha * g;
  pen.save();
  pen.translate(x2, l * 0.4);
  pen.rotate(d / 4200);
  pen.globalCompositeOperation = "lighter";
  for (let i = 0; i < 14; i++) {
    const I = (i / 14) * Math.PI * 2;
    const radius = Math.max(width, l);
    const gradient = pen.createLinearGradient(0, 0, Math.cos(I) * radius, Math.sin(I) * radius);
    gradient.addColorStop(
      0,
      i % 2 ? "rgba(242,193,78,.22)" : look.h1 ? "rgba(180,107,255,.18)" : "rgba(127,214,255,.18)",
    );
    gradient.addColorStop(1, "rgba(0,0,0,0)");
    pen.fillStyle = gradient;
    pen.beginPath();
    pen.moveTo(0, 0);
    pen.arc(0, 0, radius, I - 0.07, I + 0.07);
    pen.closePath();
    pen.fill();
  }
  pen.restore();
  pen.globalCompositeOperation = "source-over";
  pen.globalAlpha = alpha * g * 0.8;
  for (let i = 0; i < 26; i++) {
    const I = (d / (look.h1 ? 5200 : 6500) + i * 0.137) % 1;
    const x = ((i * 97.3) % 1) * width + Math.sin(d / 900 + i) * 20;
    const y = look.h1 ? l - I * l * 1.1 : I * l * 1.1 - 20;
    if (look.h1) {
      pen.fillStyle = i % 2 ? "#ff8a1a" : "#b46bff";
      pen.beginPath();
      pen.arc(x, y, 1.5 + (i % 3), 0, Math.PI * 2);
      pen.fill();
    } else {
      pen.fillStyle = "#ffffff";
      pen.beginPath();
      pen.arc(x, y, 1.2 + (i % 3) * 0.8, 0, Math.PI * 2);
      pen.fill();
    }
  }
  pen.globalAlpha = alpha;
  const y = p * 0.46;
  const v = y * 1.42;
  const A = c((d - 250) / 1200);
  let S = l * 0.42 + (1 - A) * l * 0.7;
  let P = 0.25 + A * 0.75;
  let x = Math.cos((1 - A) * Math.PI * 4);
  if (reducedMotion) {
    x = 1;
  }
  const k = c((d - 2350) / 700);
  S -= k * l * 0.22;
  P *= 1 - k * 0.5;
  if (!look.boom && d >= 1450) {
    look.boom = true;
    SWB.render.passPlusRevealBurst(look, x2, l * 0.42, reducedMotion ? 30 : 140, p * 0.012);
    look.rings.push({ t0: d, col: pal.c }, { t0: d + 120, col: pal.a }, { t0: d + 260, col: pal.b });
    try {
      SFX.crit();
      SFX.trophy();
    } catch (err) {
      SWB.engine.reportIncident("render.drawPassPlusReveal.1", err);
    }
    if (navigator.vibrate)
      try {
        navigator.vibrate([30, 40, 60]);
      } catch (err) {
        SWB.engine.reportIncident("render.drawPassPlusReveal.2", err);
      }
  }
  for (const ring of look.rings) {
    const I = (d - ring.t0) / 900;
    if (!(I < 0 || I > 1)) {
      pen.save();
      pen.globalAlpha = alpha * (1 - I);
      pen.strokeStyle = ring.col;
      pen.lineWidth = Math.max(1, (1 - I) * p * 0.03);
      pen.beginPath();
      pen.arc(x2, ring.y ? ring.y - p * 0.35 : l * 0.42, p * (0.1 + c(I) * 0.85), 0, Math.PI * 2);
      pen.stroke();
      pen.restore();
    }
  }
  if (d > 1450 && d < 1700) {
    pen.globalAlpha = alpha * (1 - (d - 1450) / 250) * 0.85;
    pen.fillStyle = "#fff";
    pen.fillRect(0, 0, width, l);
    pen.globalAlpha = alpha;
  }
  if (d > 250) {
    SWB.render.passPlusRevealCard(pen, look, x2, S, y * P, v * P, x, (d - 1650) / 700);
  }
  for (const part of look.parts) {
    part.x += (part.vx * e) / 16;
    part.y += (part.vy * e) / 16;
    part.vy += ((part.kind === "flake" ? 0.02 : 0.06) * e) / 16;
    part.vx *= 0.985;
    part.life -= (part.dec * e) / 1000;
    part.rot += (part.vr * e) / 1000;
    if (!(part.life <= 0)) {
      pen.globalAlpha = alpha * Math.min(1, part.life * 1.5);
      pen.fillStyle = part.col;
      if (part.kind === "bat") {
        pen.save();
        pen.translate(part.x, part.y);
        pen.rotate(Math.sin(part.rot) * 0.3);
        const I = part.r * 2.6;
        const E = Math.sin(d / 60 + part.rot) * 0.5;
        pen.fillStyle = "#120818";
        pen.beginPath();
        pen.moveTo(0, 0);
        pen.quadraticCurveTo(-I, -I * (0.8 + E), -I * 2, -I * 0.1);
        pen.quadraticCurveTo(-I, -I * 0.2, 0, I * 0.4);
        pen.quadraticCurveTo(I, -I * 0.2, I * 2, -I * 0.1);
        pen.quadraticCurveTo(I, -I * (0.8 + E), 0, 0);
        pen.fill();
        pen.restore();
      } else if (part.kind === "flake") {
        pen.save();
        pen.translate(part.x, part.y);
        pen.rotate(part.rot);
        pen.strokeStyle = "#fff";
        pen.lineWidth = 1.2;
        for (let i = 0; i < 3; i++) {
          pen.rotate(Math.PI / 3);
          pen.beginPath();
          pen.moveTo(-part.r * 1.6, 0);
          pen.lineTo(part.r * 1.6, 0);
          pen.stroke();
        }
        pen.restore();
      } else {
        pen.save();
        pen.globalCompositeOperation = "lighter";
        const radius = part.r * part.life;
        pen.globalAlpha *= 0.35;
        pen.beginPath();
        pen.arc(part.x, part.y, radius * 2.4, 0, Math.PI * 2);
        pen.fill();
        pen.globalAlpha /= 0.35;
        pen.beginPath();
        pen.arc(part.x, part.y, radius, 0, Math.PI * 2);
        pen.fill();
        pen.restore();
      }
    }
  }
  look.parts = look.parts.filter((part) => part.life > 0);
  pen.globalAlpha = alpha;
  const L = c((d - 1600) / 500);
  if (L > 0) {
    const R = Math.round(Math.min(p * 0.11, width * 0.085) * (1.5 - L * 0.5) * (1 - k * 0.25));
    const y = S + (v * P) / 2 + R * 0.85;
    pen.save();
    pen.globalAlpha = alpha * L;
    pen.textAlign = "center";
    pen.textBaseline = "middle";
    pen.font = `900 ${R}px "Anton", Impact, sans-serif`;
    pen.shadowColor = pal.a;
    pen.shadowBlur = 24;
    pen.lineWidth = Math.max(3, R * 0.08);
    pen.strokeStyle = "#120818";
    pen.strokeText(SWB.catalog.translate("PASS+ DÉBLOQUÉ"), x2, y);
    const gradient = pen.createLinearGradient(x2 - R * 3, 0, x2 + R * 3, 0);
    gradient.addColorStop(0, "#fff1b8");
    gradient.addColorStop(0.5 + 0.5 * Math.sin(d / 500), "#f2c14e");
    gradient.addColorStop(1, "#ffe08a");
    pen.fillStyle = gradient;
    pen.fillText(SWB.catalog.translate("PASS+ DÉBLOQUÉ"), x2, y);
    pen.shadowBlur = 0;
    pen.font = `700 ${Math.round(R * 0.32)}px "Barlow Condensed", sans-serif`;
    pen.fillStyle = "#f4ead2";
    pen.fillText(SWB.catalog.translate("La ligne dorée est à toi"), x2, y + R * 0.72);
    pen.restore();
  }
  if (d > 2500) {
    const shown = Math.min(look.show.length - 1, Math.floor((d - 2500) / 750));
    const item = ITEM_BY_ID[look.show[shown]];
    const E = shown === look.show.length - 1;
    if (shown !== look.shown) {
      look.shown = shown;
      look.swapAt = d;
      const H = l * 0.86;
      SWB.render.passPlusRevealBurst(look, x2, H - p * 0.35, E ? 70 : 26, p * (E ? 0.011 : 0.007));
      look.rings.push({ t0: d, col: E ? "#5fe3c8" : rarityOf(item)[1], y: H });
      try {
        (E ? SFX.trophy : SFX.coin)();
      } catch (err) {
        SWB.engine.reportIncident("render.drawPassPlusReveal.3", err);
      }
    }
    const D = c((d - 2500) / 400);
    const O = l * 0.88;
    const $ = Math.min(p * 0.105, l * 0.075);
    pen.save();
    pen.globalAlpha = alpha * D;
    const gradient = pen.createRadialGradient(x2, O, 0, x2, O, $ * 4);
    gradient.addColorStop(0, E ? "rgba(95,227,200,.65)" : "rgba(242,193,78,.55)");
    gradient.addColorStop(1, "rgba(0,0,0,0)");
    pen.fillStyle = gradient;
    pen.beginPath();
    pen.ellipse(x2, O, $ * 4, $ * 1.1, 0, 0, Math.PI * 2);
    pen.fill();
    pen.restore();
    const merged = Object.assign({}, save.equip, { [item.cat]: item.id });
    if (E && ITEM_BY_ID[look.aura]) {
      merged.aura = look.aura;
    }
    pen.save();
    pen.globalAlpha = alpha * D;
    try {
      SWB.render.stepStance(look.st, "center", $, e);
      SWB.catalog.drawFighter(
        pen,
        look.st,
        { x: x2, y: O - $ * 3.35, u: $, ground: O },
        SWB.engine.lookFrom(merged),
        e,
        true,
      );
    } catch (err) {
      SWB.engine.reportIncident("render.drawPassPlusReveal.4", err);
    }
    pen.restore();
    const ratio = clamp(1 - (d - look.swapAt) / 260, 0, 1);
    if (ratio > 0) {
      pen.save();
      pen.globalCompositeOperation = "lighter";
      pen.globalAlpha = alpha * ratio * 0.8;
      const gradient = pen.createRadialGradient(x2, O - $ * 2, 0, x2, O - $ * 2, $ * 3.2);
      gradient.addColorStop(0, "#ffffff");
      gradient.addColorStop(1, "rgba(255,255,255,0)");
      pen.fillStyle = gradient;
      pen.fillRect(x2 - $ * 3.2, O - $ * 5.2, $ * 6.4, $ * 6.4);
      pen.restore();
    }
    const U = E ? ["Exotique", "#5fe3c8"] : rarityOf(item);
    const y = O - $ * 4.9;
    const X = c((d - look.swapAt) / 250);
    pen.save();
    pen.globalAlpha = alpha * X;
    pen.textAlign = "center";
    pen.textBaseline = "middle";
    pen.font = `700 ${Math.round($ * 0.42)}px "Barlow Condensed", sans-serif`;
    pen.fillStyle = U[1];
    pen.fillText(SWB.catalog.translate(U[0]).toUpperCase(), x2, y - $ * 0.55);
    pen.font = `900 ${Math.round($ * 0.62)}px "Anton", Impact, sans-serif`;
    pen.fillStyle = "#fff";
    pen.lineWidth = 4;
    pen.strokeStyle = "#120818";
    pen.strokeText(SWB.catalog.translate(item.name), x2, y);
    pen.fillText(SWB.catalog.translate(item.name), x2, y);
    pen.restore();
  }
  if (d > 4500) {
    pen.save();
    pen.globalAlpha = alpha * (0.55 + 0.45 * Math.sin(d / 300));
    pen.textAlign = "center";
    pen.font = `600 ${Math.round(Math.min(16, width * 0.04))}px "Barlow Condensed", sans-serif`;
    pen.fillStyle = "#f4ead2";
    pen.fillText(SWB.catalog.translate("Touche pour continuer"), x2, l - 22);
    pen.restore();
  }
  pen.globalAlpha = 1;
};

let obsidianReveal = null;
let passPlusReveal = null;
