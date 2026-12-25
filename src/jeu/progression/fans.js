/* Fans et statue */

SWB.progress.fanLevel = function (fans) {
  let t = 0;
  let fansForNextLevel2 = fansForNextLevel(0);
  fans = Math.min(1e8, Math.max(0, Math.floor(Number(fans) || 0)));
  if (fans >= 180000) {
    t = 100 + Math.floor((fans - 180000) / 3600);
    return { L: t, into: (fans - 180000) % 3600, need: 3600 };
  }
  for (; fans >= fansForNextLevel2;) {
    fans -= fansForNextLevel2;
    t++;
    fansForNextLevel2 = fansForNextLevel(t);
  }
  return { L: t, into: fans, need: fansForNextLevel2 };
};

SWB.progress.addFans = function (e, t) {
  if (!e || (game.free && game.mode === "play") || game.tuto || (e > 0 && !FANS_DURING_FIGHT.has(t))) return;
  const fansLvMax = Math.max(SWB.progress.fanLevel(save.fans).L, save.fansLvMax || 0);
  save.fans = (save.fans || 0) + e;
  SWB.progress.addFanLog(e, t);
  if (game.mode === "play" || game.mode === "over") {
    game.runFans = (game.runFans || 0) + e;
  }
  SWB.stats.fanStateProgress(fansLvMax);
  const n = SWB.progress.fanLevel(save.fans).L;
  save.fansLvMax = Math.max(fansLvMax, n);
  if (n > fansLvMax) {
    SWB.ui.toast("Niveau " + n, "Récompense à récupérer dans Fans", "Influence");
  }
  SWB.engine.persist();
  if (!byId("menu").hidden) {
    SWB.ui.renderMenu();
  }
};

SWB.progress.addFanLog = function (e, t) {
  if (!e) return;
  const list = (save.fanLog = save.fanLog || []);
  const n = list[0];
  const now = Date.now();
  if (n && n.w === t && now - n.t < 90000 && Math.sign(n.n) === Math.sign(e)) {
    n.n += e;
    n.t = now;
  } else {
    list.unshift({ n: e, w: t, t: now });
  }
  list.splice(12);
};

SWB.progress.fansTick = function () {};

SWB.progress.fanAgo = function (e) {
  const t = Math.max(0, (Date.now() - e) / 1000);
  return t < 60
    ? "à l’instant"
    : t < 3600
      ? `il y a ${Math.floor(t / 60)} min`
      : t < 86400
        ? `il y a ${Math.floor(t / 3600)} h`
        : `il y a ${Math.floor(t / 86400)} j`;
};

SWB.progress.fanMood = function () {
  const e = (Date.now() - (save.lastPlay || Date.now())) / 3600000;
  return e < 6
    ? ["\uE123", "En feu", "Tes fans sont à fond derrière toi.", 1, "#5fe39a"]
    : e < 24
      ? ["\uE123", "Contents", "Ils attendent ton prochain combat.", 0.7, "#a8e05f"]
      : e < 48
        ? ["\uE123", "Impatients", "Tu perds des fans chaque jour sans combat.", 0.4, "#ffb347"]
        : ["\uE123", "En colère", "Ils partent ! Reviens combattre.", 0.15, "#ff5a5a"];
};

SWB.progress.fansRender = function () {
  const fans = Math.floor(save.fans || 0);
  const fanLevel = SWB.progress.fanLevel(fans);
  const s = Math.round((fanLevel.into / fanLevel.need) * 100);
  byId("fTier").textContent = SWB.catalog.translate(fanTitle(fanLevel.L));
  byId("fName").textContent = displayName() || "";
  byId("fCount").textContent = formatFans(fans);
  byId("fRing").innerHTML =
    `<div class="lv"><span>${SWB.catalog.translate("Niveau")} ${fanLevel.L}</span><em>${fanLevel.into} / ${fanLevel.need} → ${SWB.catalog.translate("niveau")} ${fanLevel.L + 1}</em></div><div class="bar"><u style="width:${s}%"></u></div>`;
  byId("fansBody").innerHTML = SWB.progress.fansHtml();
  fanCrowd.t0 = performance.now();
  SWB.progress.sizeFanCrowd();
  try {
    SWB.progress.renderStatue();
    SWB.progress.hypeRender();
  } catch (err) {
    SWB.engine.reportIncident("progress.fansRender.1", err);
  }
};

SWB.progress.fansHtml = function () {
  const fans = Math.floor(save.fans || 0);
  const fanLevel = SWB.progress.fanLevel(fans);
  const s = 0;
  let html = `<div class="fsec">Niveau ${fanLevel.L} · encore ${fanLevel.need - fanLevel.into} fans</div>`;
  html += SWB.stats.fanRoad();
  const list = [
    ["\uE10C", "Combat actif", "450 à 750 / h", "p"],
    ["\uE107", "Exploit en duel", "jusqu’à 840 / h", "p"],
  ];
  html += `<div class="fsec">${SWB.catalog.translate("Gagner des fans")}</div><div class="fways">${list.map(([r, d, f, u]) => `<div class="fway"><i>${r}</i><span>${SWB.catalog.translate(d)}</span><em class="${u}">${SWB.catalog.translate(f)}</em></div>`).join("")}</div>`;
  html +=
    '<p class="small">Chaque combat terminé compte. Ni achat ni perte pendant tes absences. Gagne des duels classés pour monter dans le classement Hype.</p>';
  const fanLog = (save.fanLog || []).slice(0, 8);
  if (fanLog.length) {
    html += `<div class="fsec">${SWB.catalog.translate("Activité récente")}</div><div class="flog">${fanLog
      .map((r) => {
        const fanSource = FAN_SOURCES[r.w] || ["•", r.w];
        return `<div><span>${fanSource[0]} ${SWB.catalog.translate(fanSource[1])}<small>${SWB.catalog.translate(SWB.progress.fanAgo(r.t))}</small></span><b class="${r.n > 0 ? "p" : "m"}">${r.n > 0 ? "+" : "−"}${formatFans(Math.abs(r.n))}</b></div>`;
      })
      .join("")}</div>`;
  }
  return html;
};

const layerCanvases = {};

SWB.progress.statueState = function () {
  return save.statue || (save.statue = { m: 0, s: 0, l: 0, z: 0, v: 0 });
};

SWB.progress.renderStatue = function () {
  const { T: statueState } = SWB.ui.statueProgress();
  byId("statVal").textContent = "Niv. " + statueLevelSum(statueState) + " · gratuite";
  SWB.ui.renderStatueWorkshop();
  byId("statBtns").textContent =
    STATUE_BASES[statueState.s][0] + " · " + STATUE_LIGHTS[statueState.l][0] + " · Taille " + statueState.z;
};

SWB.progress.statueFill = function (pen, statueState, s, n, a, l, now) {
  const d = statueState.finish484
    ? STATUE_FINISHES[SWB.ui.boundedStyleIndex(statueState.level484)]
    : STATUE_MATERIALS[Math.min(statueState.m || 0, STATUE_MATERIALS.length - 1)];
  const gradient = pen.createLinearGradient(s, n, a, l);
  if (!d[2]) {
    for (let i = 0; i <= 6; i++)
      gradient.addColorStop(i / 6, `hsl(${(now / 20 + i * 60) % 360},90%,${i % 2 ? 72 : 60}%)`);
    return gradient;
  }
  gradient.addColorStop(0, d[2][0]);
  gradient.addColorStop(0.45, d[2][1]);
  gradient.addColorStop(0.55, d[2][0]);
  gradient.addColorStop(1, d[2][1]);
  return gradient;
};

SWB.progress.drawStatue = function (statCvEl, statueState, look, now) {
  const devicePixelRatio = Math.min(2, window.devicePixelRatio || 1);
  const clientWidth = statCvEl.clientWidth || 300;
  const clientHeight = statCvEl.clientHeight || 260;
  if (
    statCvEl.width !== Math.round(clientWidth * devicePixelRatio) ||
    statCvEl.height !== Math.round(clientHeight * devicePixelRatio)
  ) {
    statCvEl.width = Math.round(clientWidth * devicePixelRatio);
    statCvEl.height = Math.round(clientHeight * devicePixelRatio);
  }
  const pen = statCvEl.getContext("2d");
  pen.setTransform(devicePixelRatio, 0, 0, devicePixelRatio, 0, 0);
  statueState = statueState || { m: 0, s: 0, l: 0, z: 0 };
  const gradient = pen.createLinearGradient(0, 0, 0, clientHeight);
  gradient.addColorStop(0, "#0b1124");
  gradient.addColorStop(1, "#1a2340");
  pen.fillStyle = gradient;
  pen.fillRect(0, 0, clientWidth, clientHeight);
  const u = statueState.l || 0;
  const p = clientWidth / 2;
  const c = clientHeight - 18;
  const h = 1 + 0.022 * Math.min(statueState.z || 0, 20);
  const g = 26 + (statueState.s || 0) * 6;
  const b = c - g;
  const y = clientHeight * 0.105 * h;
  if (statueState.level484 != null) {
    const boundedStyleIndex = SWB.ui.boundedStyleIndex(statueState.level484);
    const y2 = b - 1.96 * y;
    const G = Math.min(y * 2.85, clientWidth * 0.42, y2 - 4);
    if (G > 0) {
      pen.save();
      pen.translate(p, y2);
      const F = STATUE_FINISHES[boundedStyleIndex][2][0];
      const gradient = pen.createRadialGradient(0, 0, 0, 0, 0, G);
      gradient.addColorStop(0, F + "66");
      gradient.addColorStop(1, F + "00");
      pen.fillStyle = gradient;
      pen.fillRect(-G, -G, 2 * G, 2 * G);
      pen.strokeStyle = F + "58";
      pen.lineWidth = 1;
      pen.beginPath();
      pen.arc(0, 0, G * 0.91, 0, Math.PI * 2);
      pen.stroke();
      for (let i = 0; i < 36; i++) {
        pen.rotate(Math.PI / 18);
        pen.fillStyle = i % 4 === 0 && i / 4 <= boundedStyleIndex ? F : F + "55";
        pen.fillRect(-1, -G, 2, i % 4 ? 3 : 7);
      }
      pen.restore();
    }
  }
  pen.save();
  pen.globalCompositeOperation = "lighter";
  pen.globalAlpha = 0.53;
  if (u >= 5)
    for (let i = 0; i < 4; i++) {
      const gradient = pen.createLinearGradient(0, 0, clientWidth, 0);
      const G = (now / 40 + i * 70) % 360;
      gradient.addColorStop(0, `hsla(${G},90%,60%,0)`);
      gradient.addColorStop(0.5, `hsla(${G},90%,60%,0.22)`);
      gradient.addColorStop(1, `hsla(${G},90%,60%,0)`);
      pen.fillStyle = gradient;
      pen.beginPath();
      pen.moveTo(0, 30 + i * 22 + Math.sin(now / 900 + i) * 12);
      for (let x = 0; x <= clientWidth; x += 20) pen.lineTo(x, 30 + i * 22 + Math.sin(now / 900 + i + x / 60) * 14);
      pen.lineTo(clientWidth, 0);
      pen.lineTo(0, 0);
      pen.fill();
    }
  if (u >= 3) {
    pen.save();
    pen.translate(p, b - y * 2);
    for (let i = 0; i < 14; i++) {
      pen.rotate((Math.PI * 2) / 14);
      pen.fillStyle = `rgba(255,230,150,${0.07 + 0.04 * Math.sin(now / 400 + i)})`;
      pen.beginPath();
      pen.moveTo(0, 0);
      pen.lineTo(-14, -clientHeight);
      pen.lineTo(14, -clientHeight);
      pen.fill();
    }
    pen.restore();
  }
  if (u >= 2) {
    const gradient = pen.createRadialGradient(p, b - y * 2, 4, p, b - y * 2, y * 3.4);
    gradient.addColorStop(0, "rgba(255,240,190,.45)");
    gradient.addColorStop(1, "rgba(255,240,190,0)");
    pen.fillStyle = gradient;
    pen.fillRect(0, 0, clientWidth, clientHeight);
  }
  if (u >= 1) {
    const gradient = pen.createLinearGradient(p, 0, p, c);
    gradient.addColorStop(0, "rgba(255,255,230,.35)");
    gradient.addColorStop(1, "rgba(255,255,230,0.05)");
    pen.fillStyle = gradient;
    pen.beginPath();
    pen.moveTo(p - 10, 0);
    pen.lineTo(p + 10, 0);
    pen.lineTo(p + y * 2.2, c);
    pen.lineTo(p - y * 2.2, c);
    pen.fill();
  }
  pen.restore();
  const v = statueState.s || 0;
  const A = y * 2.6;
  pen.save();
  pen.fillStyle = SWB.progress.statueFill(pen, { m: 0 }, p - A, b, p + A, c, now);
  pen.strokeStyle = "#0a0d18";
  pen.lineWidth = 2;
  if (v >= 3)
    for (let i = 0; i < 3; i++) {
      const $ = A * (1.35 - i * 0.12);
      const G = c - i * 7;
      pen.fillStyle = "#8b93a0";
      pen.fillRect(p - $, G - 7, $ * 2, 7);
      pen.strokeRect(p - $, G - 7, $ * 2, 7);
    }
  const S = (v >= 3, b);
  const P = v >= 3 ? c - 21 : c;
  pen.fillStyle = v >= 5 ? "#e9e2cf" : "#9aa1ad";
  pen.fillRect(p - A, S, A * 2, P - S);
  pen.strokeRect(p - A, S, A * 2, P - S);
  if (v >= 1) {
    pen.fillStyle = "#ffd23f";
    pen.font = `700 ${Math.round(Math.min(13, A * 0.22))}px "Barlow Condensed", sans-serif`;
    pen.textAlign = "center";
    pen.textBaseline = "middle";
    pen.fillText(
      String((look && look.__name) || displayName() || "CHAMPION")
        .toUpperCase()
        .slice(0, 14),
      p,
      (S + P) / 2,
    );
  }
  if (v >= 2) {
    pen.fillStyle = "#c9ced8";
    for (const side of [-1, 1]) {
      pen.fillRect(p + side * A * 1.18 - 6, S - y * 1.6, 12, P - S + y * 1.6);
      pen.strokeRect(p + side * A * 1.18 - 6, S - y * 1.6, 12, P - S + y * 1.6);
      pen.fillRect(p + side * A * 1.18 - 9, S - y * 1.6 - 5, 18, 5);
    }
  }
  if (v >= 4) {
    pen.globalAlpha = 0.85;
    for (let i = 0; i < 16; i++) {
      const $ = (now / 700 + i / 16) % 1;
      const G = i % 2 ? 1 : -1;
      const x = p + G * (A + $ * y * 0.9);
      const y2 = S + 6 + $ * $ * (P - S) * 0.9;
      pen.fillStyle = "#7fd4ff";
      pen.beginPath();
      pen.arc(x, y2, 1.8, 0, Math.PI * 2);
      pen.fill();
    }
    pen.globalAlpha = 1;
  }
  if (v >= 5) {
    pen.fillStyle = "#e9e2cf";
    pen.beginPath();
    pen.moveTo(p - A * 1.45, S - y * 1.6 - 5);
    pen.lineTo(p, S - y * 2.9 - 30);
    pen.lineTo(p + A * 1.45, S - y * 1.6 - 5);
    pen.closePath();
    pen.globalAlpha = 0.3;
    pen.fill();
    pen.globalAlpha = 1;
  }
  pen.restore();
  const canvas = layerCanvases.oc || (layerCanvases.oc = document.createElement("canvas"));
  if (canvas.width !== statCvEl.width || canvas.height !== statCvEl.height) {
    canvas.width = statCvEl.width;
    canvas.height = statCvEl.height;
  }
  const pen2 = canvas.getContext("2d");
  pen2.setTransform(1, 0, 0, 1, 0, 0);
  pen2.clearRect(0, 0, canvas.width, canvas.height);
  pen2.setTransform(devicePixelRatio, 0, 0, devicePixelRatio, 0, 0);
  const rig =
    layerCanvases.st ||
    (layerCanvases.st = {
      ox: 0,
      oy: 0,
      sc: 1,
      sq: 0,
      hit: 0,
      hitDir: 0,
      stun: false,
      phys: newHairPhysics(),
      emo: null,
    });
  rig.emo = EMOTES["e-poing"] ? { id: "e-poing", t0: game.vt - 520 } : null;
  if (statueState.pose484 === 1) {
    rig.emo = null;
  }
  if (statueState.pose484 === 2) {
    rig.emo = { id: "e-flex", t0: game.vt - 680 };
  }
  const merged = Object.assign({}, statueState.plain484 ? SWB.engine.lookFrom({}) : look || SWB.engine.look(), {
    aura: null,
    trail: null,
  });
  try {
    SWB.catalog.drawFighter(pen2, rig, { x: p, y: b - y * 3.25, u: y, ground: b }, merged, 0, true);
  } catch (err) {
    SWB.engine.reportIncident("progress.drawStatue.1", err);
  }
  pen2.globalCompositeOperation = "source-atop";
  pen2.globalAlpha = 0.71;
  pen2.fillStyle = SWB.progress.statueFill(pen2, statueState, p - y * 2, b - y * 4.5, p + y * 2, b, now);
  pen2.fillRect(0, 0, clientWidth, clientHeight);
  pen2.globalAlpha = 0.32;
  const I = (now / 2500) % 1;
  const gradient2 = pen2.createLinearGradient(p - y * 3 + I * y * 6, 0, p - y * 2 + I * y * 6, clientHeight);
  gradient2.addColorStop(0, "rgba(255,255,255,0)");
  gradient2.addColorStop(0.5, "rgba(255,255,255,.9)");
  gradient2.addColorStop(1, "rgba(255,255,255,0)");
  pen2.fillStyle = gradient2;
  pen2.fillRect(0, 0, clientWidth, clientHeight);
  pen2.globalAlpha = 1;
  pen2.globalCompositeOperation = "source-over";
  pen.setTransform(1, 0, 0, 1, 0, 0);
  pen.drawImage(canvas, 0, 0);
  pen.setTransform(devicePixelRatio, 0, 0, devicePixelRatio, 0, 0);
  if (statueState.level484 != null) {
    pen.save();
    pen.fillStyle = "#100f19";
    pen.fillRect(p - 61, c - 21, 122, 22);
    pen.strokeStyle = "#cfa665";
    pen.strokeRect(p - 61, c - 21, 122, 22);
    pen.font = "bold 12px sans-serif";
    pen.textAlign = "center";
    pen.fillStyle = "#ffe2a1";
    pen.fillText(SWB.ui.statueLabel(statueState).toUpperCase(), p, c - 6, 114);
    pen.restore();
  }
  if ((statueState.m || 0) >= 5) {
    pen.save();
    pen.globalCompositeOperation = "lighter";
    for (let i = 0; i < 6; i++) {
      const $ = (now / 900 + i * 0.37) % 1;
      const G = p + Math.sin(i * 2.1) * y * 1.1;
      const F = b - y * (0.6 + ((i * 0.53) % 3));
      pen.globalAlpha = Math.sin($ * Math.PI);
      SWB.render.star(pen, G, F, 3 + 3 * Math.sin($ * Math.PI), "#ffffff", now / 300 + i);
    }
    pen.restore();
  }
  if (u >= 4) {
    pen.save();
    pen.globalCompositeOperation = "lighter";
    for (let i = 0; i < 3; i++) {
      const $ = 1700 + i * 370;
      const G = ((now + i * 600) % $) / $;
      const F = clientWidth * (0.2 + 0.3 * i) + Math.sin(i * 7 + Math.floor((now + i * 600) / $)) * clientWidth * 0.08;
      const V = 40 + i * 14;
      const U = (i * 120 + Math.floor((now + i * 600) / $) * 47) % 360;
      for (let i = 0; i < 14; i++) {
        const X = (i / 14) * Math.PI * 2;
        const H = G * 42;
        pen.globalAlpha = 1 - G;
        pen.fillStyle = `hsl(${U},95%,65%)`;
        pen.beginPath();
        pen.arc(F + Math.cos(X) * H, V + Math.sin(X) * H + G * G * 12, 2, 0, Math.PI * 2);
        pen.fill();
      }
    }
    pen.restore();
  }
  const D =
    layerCanvases.flash && performance.now() - layerCanvases.flash < 700
      ? 1 - (performance.now() - layerCanvases.flash) / 700
      : 0;
  if (D > 0 && statCvEl.id === "statCv") {
    pen.fillStyle = `rgba(255,240,190,${D * 0.6})`;
    pen.fillRect(0, 0, clientWidth, clientHeight);
  }
};

SWB.progress.sizeFanCrowd = function () {
  const fanCrowdEl = byId("fanCrowd");
  if (!fanCrowdEl) return;
  const box = fanCrowdEl.getBoundingClientRect();
  const devicePixelRatio = Math.min(2, window.devicePixelRatio || 1);
  if (box.width) {
    fanCrowd.w = box.width;
    fanCrowd.h = box.height;
    fanCrowdEl.width = box.width * devicePixelRatio;
    fanCrowdEl.height = box.height * devicePixelRatio;
    fanCrowdEl.getContext("2d").setTransform(devicePixelRatio, 0, 0, devicePixelRatio, 0, 0);
  }
};

SWB.progress.drawFanCrowd = function () {
  const fanCrowdEl = byId("fanCrowd");
  if (!fanCrowdEl || !fanCrowd.w) {
    SWB.progress.sizeFanCrowd();
    return;
  }
  const pen = fanCrowdEl.getContext("2d");
  const width = fanCrowd.w;
  const n = fanCrowd.h;
  const now = performance.now();
  const fans = Math.floor(save.fans || 0);
  const r = SWB.progress.fanLevel(fans).L;
  const d = clamp(0.18 + Math.log10(fans + 10) / 5, 0.2, 1);
  const f = clamp(r / 30, 0.15, 1);
  const u = SWB.progress.fanMood()[3];
  const gradient = pen.createLinearGradient(0, 0, 0, n);
  gradient.addColorStop(0, "#12061e");
  gradient.addColorStop(0.55, "#2a0b3a");
  gradient.addColorStop(1, "#0a0618");
  pen.fillStyle = gradient;
  pen.fillRect(0, 0, width, n);
  pen.save();
  pen.globalCompositeOperation = "lighter";
  for (let i = 0; i < 4; i++) {
    const v = Math.sin(now / 1800 + i * 1.7) * 0.5;
    const A = width * (0.15 + i * 0.23);
    const gradient = pen.createLinearGradient(A, 0, A + Math.sin(v) * n, n);
    gradient.addColorStop(0, `rgba(255,${120 + i * 30},220,${0.18 * f})`);
    gradient.addColorStop(1, "rgba(255,120,220,0)");
    pen.fillStyle = gradient;
    pen.beginPath();
    pen.moveTo(A - 6, 0);
    pen.lineTo(A + 6, 0);
    pen.lineTo(A + Math.sin(v) * n + width * 0.12, n);
    pen.lineTo(A + Math.sin(v) * n - width * 0.12, n);
    pen.closePath();
    pen.fill();
  }
  pen.restore();
  const c = 6;
  for (let i = 0; i < c; i++) {
    const v = n * (0.5 + i * 0.095);
    const A = 5 + i * 1.7;
    const S = A * 2.15;
    const P = Math.ceil(width / S) + 2;
    const x = i * 37;
    for (let j = 0; j < P; j++) {
      const L = (j * 73 + x * 11) % 97;
      const R = j * S + ((i % 2) * S) / 2 - S;
      if (!(L / 97 < d)) continue;
      const E = Math.max(0, Math.sin(now / (260 + L * 3) + L)) * A * 0.5 * f * u;
      const D = v - E;
      const color = i < 2 ? "#3a1a4a" : i < 4 ? "#4a2058" : "#5a2868";
      pen.fillStyle = color;
      pen.beginPath();
      pen.arc(R, D, A, 0, Math.PI * 2);
      pen.fill();
      pen.fillRect(R - A * 1.1, D + A * 0.8, A * 2.2, A * 2.5);
      if (
        L % 3 === 0 &&
        Math.sin(now / 300 + L) > 0.2 - f * 0.6 &&
        ((pen.strokeStyle = color),
        (pen.lineWidth = A * 0.55),
        (pen.lineCap = "round"),
        pen.beginPath(),
        pen.moveTo(R + A * 0.8, D + A),
        pen.lineTo(R + A * 1.4, D - A * 1.3),
        pen.stroke(),
        L % 2 === 0)
      ) {
        pen.fillStyle = `rgba(255,255,230,${0.55 + 0.45 * Math.sin(now / 120 + L)})`;
        pen.fillRect(R + A * 1.2, D - A * 2.1, A * 0.6, A * 0.9);
        const gradient = pen.createRadialGradient(R + A * 1.5, D - A * 1.7, 0, R + A * 1.5, D - A * 1.7, A * 2.4);
        gradient.addColorStop(0, "rgba(255,255,220,0.35)");
        gradient.addColorStop(1, "rgba(255,255,220,0)");
        pen.fillStyle = gradient;
        pen.fillRect(R - A, D - A * 4, A * 5, A * 5);
      }
    }
  }
  const h = Math.round(2 + 10 * f * u);
  for (let i = 0; i < h; i++) {
    const v = (now / 700 + i * 0.618) % 1;
    if (v > 0.12) continue;
    const A = ((i * 0.37 + Math.floor(now / 700) * 0.21) % 1) * width;
    const S = n * (0.52 + ((i * 0.53) % 1) * 0.45);
    const P = 1 - v / 0.12;
    const gradient = pen.createRadialGradient(A, S, 0, A, S, 22);
    gradient.addColorStop(0, `rgba(255,255,255,${P})`);
    gradient.addColorStop(1, "rgba(255,255,255,0)");
    pen.fillStyle = gradient;
    pen.fillRect(A - 22, S - 22, 44, 44);
  }
  if (u >= 0.7)
    for (let i = 0; i < 26; i++) {
      const v = (now / 4200 + i * 0.137) % 1;
      const x = ((i * 0.29) % 1) * width + Math.sin(now / 500 + i) * 12;
      const y = -10 + v * n * 1.05;
      pen.fillStyle = ["#ff3d81", "#ffd23f", "#7fe9ff", "#ff8ad8", "#5fe39a"][i % 5];
      pen.save();
      pen.translate(x, y);
      pen.rotate(now / 300 + i);
      pen.fillRect(-3, -1.5, 6, 3);
      pen.restore();
    }
  const gradient2 = pen.createRadialGradient(width / 2, n * 0.34, 0, width / 2, n * 0.34, width * 0.45);
  gradient2.addColorStop(0, `rgba(255,61,129,${0.25 + 0.1 * Math.sin(now / 600)})`);
  gradient2.addColorStop(1, "rgba(255,61,129,0)");
  pen.fillStyle = gradient2;
  pen.fillRect(0, 0, width, n);
  const gradient3 = pen.createLinearGradient(0, n * 0.6, 0, n);
  gradient3.addColorStop(0, "rgba(10,6,24,0)");
  gradient3.addColorStop(1, "rgba(10,6,24,0.85)");
  pen.fillStyle = gradient3;
  pen.fillRect(0, n * 0.6, width, n * 0.4);
};

SWB.progress.migrateFansEconomy = function (data) {
  if (data.e43) return;
  const t = Math.min(1e9, Math.max(0, Number(data.fans) || 0));
  const s = Math.floor((Math.sqrt(9 + (8 * t) / 15) - 3) / 2);
  const thresholdEconomy = SWB.progress.thresholdEconomy(s);
  const a = SWB.progress.thresholdEconomy(s + 1) - thresholdEconomy;
  data.fans = thresholdEconomy + Math.floor(((t - 7.5 * s * (s + 3)) * a) / (30 + 15 * s));
  data.e43 = {};
};

SWB.stats.fanStateProgress = function (base = Math.max(save.fansLvMax || 0, SWB.progress.fanLevel(save.fans || 0).L)) {
  return save.road49 || (save.road49 = { base: base, got: {} });
};

SWB.stats.pendingFanRewards = function () {
  const fanStateProgress = SWB.stats.fanStateProgress();
  return Math.max(0, (save.fansLvMax || 0) - fanStateProgress.base - Object.keys(fanStateProgress.got).length);
};

SWB.stats.fanRewardLabel = function (e) {
  const fanLevelReward2 = fanLevelReward(e);
  return (
    (fanLevelReward2.coins
      ? fanLevelReward2.coins + " pièces"
      : fanLevelReward2.diamonds
        ? fanLevelReward2.diamonds + " gemmes"
        : fanLevelReward2.chest === "leg"
          ? "Coffre légendaire"
          : "Coffre épique+") + (FAN_MILESTONES[e] ? " + " + FAN_MILESTONES[e][1] : "")
  );
};

SWB.stats.claimFanReward = function (e, source) {
  const fanStateProgress = SWB.stats.fanStateProgress();
  const fansLvMax = save.fansLvMax || 0;
  const items = [];
  let coins = 0;
  let gems = 0;
  let count = 0;
  let best = "epic";
  for (
    let a = e === "all" ? fanStateProgress.base + 1 : Number(e);
    Number.isInteger(a) && a > fanStateProgress.base && a <= fansLvMax;
    a++
  ) {
    if (!fanStateProgress.got[a]) {
      const fanLevelReward2 = fanLevelReward(a);
      const passChest = fanLevelReward2.chest ? SWB.ui.passChest(fanLevelReward2.chest) : null;
      fanStateProgress.got[a] = 1;
      count++;
      if (passChest) {
        save.owned[passChest.id] = true;
        items.push(passChest);
        const chests = SWB.stats.statisticsBook().chests;
        chests.fans = (chests.fans || 0) + 1;
        if (fanLevelReward2.chest === "leg") {
          best = "leg";
        }
      } else {
        const amount =
          fanLevelReward2.diamonds || fanLevelReward2.coins || SWB.eco.chestFallback(fanLevelReward2.chest);
        SWB.progress.recordTransaction(
          amount,
          "Influence",
          fanLevelReward2.diamonds ? "diamonds" : "coins",
          "fans49/" + a,
        );
        if (fanLevelReward2.diamonds) gems += amount;
        else coins += amount;
      }
      const d = { 25: "exo-hero", 35: "exo-hero2", 50: "exo-hero3" }[a];
      if (d) {
        SWB.ui.unlock(d);
        items.push(...(SWB.progress.payTrophy(d)?.items || []));
      }
    }
    if (e !== "all") break;
  }
  for (; fanStateProgress.got[fanStateProgress.base + 1];) {
    delete fanStateProgress.got[++fanStateProgress.base];
  }
  if (!count) return;
  SWB.engine.persist();
  const parts = [];
  if (coins) parts.push("+" + formatNumber(coins) + " " + SWB.catalog.translate("pièces"));
  if (gems) parts.push("+" + formatNumber(gems) + " " + SWB.catalog.translate("gemmes"));
  SWB.ui.rewardBurst(source, parts.join(" · ") || SWB.catalog.translate("Coffre"), gems && !coins ? "gem" : "coin");
  setTimeout(
    () => {
      SWB.progress.fansRender();
      SWB.ui.hud();
      SWB.ui.trophyBadge();
      /* un coffre de palier s'ouvre comme les autres coffres */
      if (items.length) {
        SWB.chests.showStart(
          { t: best === "leg" ? "legendaire" : "luxe", won: "Coffre des fans" },
          items.map((it) => ({ kind: "item", it, dup: false, back: 0 })),
        );
      }
    },
    reducedMotion ? 0 : 620,
  );
};

SWB.stats.fanRoad = function () {
  const fanStateProgress = SWB.stats.fanStateProgress();
  const fansLvMax = save.fansLvMax || 0;
  const pendingFanRewards = SWB.stats.pendingFanRewards();
  const n = Math.max(1, fanStateProgress.base - 1);
  const a = (l) => {
    const r = l <= fanStateProgress.base || fanStateProgress.got[l];
    const d = l <= fansLvMax && !r;
    return `<button type="button" class="routeStep ${d ? "lit" : ""} ${l % 5 ? "" : "major"}" data-fan-reward="${l}" ${d ? "" : "disabled"}><b>${l}</b><span>${SWB.stats.fanRewardLabel(l)}<small>${{ 2: "Boutique", 3: "Pass", 5: "Sangsue" }[l] || (l % 5 ? "Influence" : "Palier majeur")}</small></span><i>${r ? "Reçu" : d ? "Récupérer" : formatFans(SWB.progress.thresholdEconomy(l)) + " fans"}</i></button>`;
  };
  return `<div class="fanRoute"><div class="statLine"><strong>ROUTE DES FANS</strong>${pendingFanRewards ? `<button data-fan-reward="all">Tout récupérer · ${pendingFanRewards}</button>` : "<small>Niv. " + fansLvMax + "</small>"}</div>${Array.from({ length: Math.min(14, fansLvMax - n + 9) }, (l, r) => a(n + r)).join("")}<small>Collection complète · 10 pièces si le tirage est épuisé.</small></div>`;
};

const displayName = () => {
  try {
    return (account.pseudo || ghostName() || "").trim().slice(0, 16);
  } catch {
    return "";
  }
};

const fansForNextLevel = (o) => SWB.progress.thresholdEconomy(o + 1) - SWB.progress.thresholdEconomy(o);

const fanLevelReward = (o) =>
  o % 25 === 0
    ? { diamonds: 10 }
    : o % 10 === 0
      ? { chest: "leg" }
      : o % 5 === 0
        ? { chest: "epic" }
        : { coins: o <= 3 ? 50 : 30 };

const formatFans = (fans) =>
  fans >= 10000
    ? (fans / 1000).toFixed(0) + " k"
    : fans >= 1000
      ? (fans / 1000).toFixed(1).replace(".", ",") + " k"
      : String(Math.floor(fans));

const fanTitle = (o) => {
  let e = FAN_TITLES[0][1];
  for (const [t, s] of FAN_TITLES) {
    if (o >= t) {
      e = s;
    }
  }
  return e;
};

const fanCrowd = { t0: 0, w: 0, h: 0 };
