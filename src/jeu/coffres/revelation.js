/* Ouverture d'un coffre */

SWB.chests.showStart = function (chestSlot, list) {
  SWB.stats.chestTelemetry(chestSlot, list);
  list = list.slice().sort((n, a) => revealWeight(n) - revealWeight(a));
  SWB.chests.showEnd(true);
  const chxEl = byId("chx");
  chxEl.classList.toggle("quiet", reducedMotion);
  chxEl.classList.remove("summary");
  chxEl.hidden = false;
  chxEl.style.setProperty("--cc", chestColor(chestSlot));
  chestShow = {
    c: chestSlot,
    rw: list,
    i: -1,
    ph: "intro",
    t0: performance.now(),
    pt: [],
    shake: 0,
    flash: 0,
    k: 0,
    burst: false,
    glow: chestColor(chestSlot),
    cv: byId("chxCv"),
    tap: 0,
  };
  byId("chxName").parentElement.style.visibility = "";
  byId("chxName").textContent = chestName(chestSlot);
  byId("chxFlav").textContent = chestSlot.won
    ? "Bien mérité"
    : chestSlot.shop44
      ? "Sélection mystère"
      : chestSlot.pass42
        ? "Pass bêta"
        : chestSlot.t === "rang"
          ? SWB.chests.chestCount(chestSlot)[0] +
            (SWB.chests.chestCount(chestSlot)[0] > 1 ? " objets" : " objet") +
            (SWB.chests.minimumRarity(chestSlot)
              ? " · " + ["", "", "Rare", "Épique", "Légendaire"][SWB.chests.minimumRarity(chestSlot)] + " minimum"
              : "")
          : CHEST_TAGLINES[chestSlot.t] || "";
  byId("chxHint").textContent = "Touche pour ouvrir";
  byId("chxHint").hidden = false;
  byId("chxCard").hidden = true;
  byId("chxSum").hidden = true;
  byId("chxSkip").hidden = false;
  byId("chxCnt").textContent = "";
  try {
    SFX.whoosh();
  } catch (err) {
    SWB.engine.reportIncident("chests.showStart.1", err);
  }
  chestShow.raf = requestAnimationFrame(SWB.chests.showTick);
};

SWB.chests.showEnd = function (e) {
  if (
    chestShow &&
    (SWB.stats.recordEvent("opening", { type: chestShow.c.t, slow: chestShow.slow44 || 0 }),
    cancelAnimationFrame(chestShow.raf),
    (chestShow = null),
    (byId("chx").hidden = true),
    !e)
  )
    try {
      SWB.ui.hud();
      SWB.chests.renderChests();
    } catch (err) {
      SWB.engine.reportIncident("chests.showEnd.1", err);
    }
};

SWB.chests.showParticle = function (e, t) {
  if (!(reducedMotion || save.settings.dfx === "off")) {
    e = Math.min(e, Math.max(0, 110 - chestShow.pt.length));
    for (let i = 0; i < e; i++) chestShow.pt.push(t(i));
  }
};

SWB.chests.showBurst = function () {
  const e = chestShow.c;
  const t = e.t;
  const s = innerWidth;
  const n = innerHeight;
  const a = s / 2;
  const l = chestShow.cy;
  const r = chestShow.s;
  chestShow.burst = true;
  const d = (f, u) => f + Math.random() * (u - f);
  try {
    SWB.engine.soundPlay(t === "interdit" || t === "obsidienne" ? "aura" : "imp_heavy", {
      gain: t === "gros" || t === "legendaire" ? 0.7 : 0.5,
    });
    SFX.trophy();
  } catch (err) {
    SWB.engine.reportIncident("chests.showBurst.1", err);
  }
  chestShow.flash = save.settings.dfx === "off" ? 0 : t === "legendaire" || t === "obsidienne" ? 1 : 0.5;
  chestShow.shake = t === "gros" ? 22 : t === "legendaire" || t === "obsidienne" ? 16 : 8;
  if (t === "rang") {
    SWB.chests.showParticle(18, () => ({
      x: a,
      y: l - r * 0.1,
      vx: d(-6, 6),
      vy: d(-12, -4),
      l: 1100,
      k: "rect",
      c: "#8a5a2e",
      s: d(4, 9),
    }));
    SWB.chests.showParticle(30, () => ({
      x: a,
      y: l - r * 0.15,
      vx: d(-5, 5),
      vy: d(-14, -6),
      l: 1200,
      k: "spark",
      c: chestShow.glow,
      s: d(2, 4),
    }));
  }
  if (t === "or") {
    SWB.chests.showParticle(70, () => ({
      x: a + d(-20, 20),
      y: l - r * 0.15,
      vx: d(-7, 7),
      vy: d(-20, -9),
      l: 1800,
      k: "coin",
      c: "#ffd23f",
      s: d(6, 11),
      r: d(0, 6),
    }));
  }
  if (t === "perdu") {
    SWB.chests.showParticle(14, () => ({
      x: a + d(-r * 0.4, r * 0.4),
      y: l - d(0, r * 0.2),
      vx: d(-1.5, 1.5),
      vy: d(-2.5, -0.5),
      l: 1600,
      k: "puff",
      c: "rgba(200,190,160,",
      s: d(r * 0.08, r * 0.18),
    }));
    SWB.chests.showParticle(20, () => ({
      x: a,
      y: l - r * 0.1,
      vx: d(-6, 6),
      vy: d(-10, -3),
      l: 2000,
      k: "leaf",
      c: d(0, 1) > 0.5 ? "#7da84a" : "#b8a14a",
      s: d(5, 9),
      r: d(0, 6),
    }));
  }
  if (t === "gros") {
    SWB.chests.showParticle(26, () => ({
      x: a,
      y: l - r * 0.1,
      vx: d(-9, 9),
      vy: d(-16, -5),
      l: 1300,
      k: "rect",
      c: "#8a5626",
      s: d(5, 12),
      r: d(0, 6),
    }));
    SWB.chests.showParticle(4, (f) => ({
      x: a,
      y: l - r * 0.1,
      vx: 0,
      vy: 0,
      l: 1500,
      k: "beam",
      a: -Math.PI / 2 + (f - 1.5) * 0.35,
      c: "rgba(255,211,160,",
    }));
  }
  if (t === "luxe") {
    SWB.chests.showParticle(60, () => ({
      x: a,
      y: l - r * 0.15,
      vx: d(-8, 8),
      vy: d(-16, -6),
      l: 2000,
      k: "conf",
      c: ["#ffd23f", "#c06bff", "#ff3d81", "#fff"][Math.floor(d(0, 4))],
      s: d(4, 8),
      r: d(0, 6),
    }));
    SWB.chests.showParticle(30, () => ({
      x: a + d(-r * 0.6, r * 0.6),
      y: l - d(0, r * 0.8),
      vx: 0,
      vy: d(-0.6, -0.1),
      l: 1600,
      k: "spark",
      c: "#ffe680",
      s: d(2, 4),
    }));
  }
  if (t === "intelligent") {
    SWB.chests.showParticle(5, (f) => ({
      x: a,
      y: l - r * 0.05,
      vx: 0,
      vy: 0,
      l: 1400,
      k: "ring",
      c: "rgba(63,224,197,",
      d: f * 160,
    }));
    SWB.chests.showParticle(40, () => ({
      x: a + d(-r * 0.4, r * 0.4),
      y: l - r * 0.1,
      vx: d(-1, 1),
      vy: d(-6, -2),
      l: 1500,
      k: "bit",
      c: "#3fe0c5",
      s: d(8, 12),
      txt: d(0, 1) > 0.5 ? "1" : "0",
    }));
  }
  if (t === "interdit") {
    SWB.chests.showParticle(24, () => ({
      x: a + d(-r * 0.5, r * 0.5),
      y: l - d(-r * 0.1, r * 0.2),
      vx: d(-9, 9),
      vy: d(-12, -2),
      l: 1500,
      k: "link",
      c: "#8a8496",
      s: d(6, 9),
      r: d(0, 6),
    }));
    SWB.chests.showParticle(18, () => ({
      x: a + d(-r * 0.3, r * 0.3),
      y: l - d(0, r * 0.3),
      vx: d(-2, 2),
      vy: d(-3, -0.5),
      l: 2200,
      k: "puff",
      c: "rgba(120,60,200,",
      s: d(r * 0.12, r * 0.25),
    }));
  }
  if (t === "legendaire") {
    SWB.chests.showParticle(50, () => ({
      x: a,
      y: l - r * 0.15,
      vx: d(-10, 10),
      vy: d(-18, -6),
      l: 2000,
      k: "star",
      c: d(0, 1) > 0.3 ? "#ffd23f" : "#fff",
      s: d(4, 9),
      r: d(0, 6),
    }));
  }
  if (t === "sang" || t === "hemo") {
    const f = t === "hemo";
    SWB.chests.showParticle(f ? 3 : 2, (u) => ({
      x: a,
      y: l,
      vx: 0,
      vy: 0,
      l: 680,
      d: u * 160,
      k: "ring",
      c: f ? "rgba(255,57,79," : "rgba(213,150,185,",
    }));
    SWB.chests.showParticle(f ? 32 : 19, (u) => ({
      x: a,
      y: l,
      vx: d(1, 8) * (u % 2 ? 1 : -1),
      vy: d(-14, -4),
      l: 1150,
      k: f ? "spark" : "leaf",
      s: d(3, 8),
      c: u % 3 ? "#fb284d" : "#ffd09d",
      r: d(0, 6),
    }));
  }
  if (t === "classique") {
    /* confettis aux couleurs des cordes, comme à la fin d'un grand combat */
    SWB.chests.showParticle(60, () => ({
      x: a,
      y: l - r * 0.12,
      vx: d(-8, 8),
      vy: d(-17, -6),
      l: 1900,
      k: "conf",
      c: ["#e02a44", "#ffffff", "#2a6fe0", "#f2c14e"][Math.floor(d(0, 4))],
      s: d(4, 9),
      r: d(0, 6),
    }));
    SWB.chests.showParticle(2, (f) => ({
      x: a,
      y: l,
      vx: 0,
      vy: 0,
      l: 760,
      k: "ring",
      c: "rgba(255,255,255,",
      d: f * 150,
    }));
  }
  if (t === "urbain") {
    /* trois nuages de bombe de peinture, et des éclats de tôle */
    SWB.chests.showParticle(21, (f) => ({
      x: a + d(-r * 0.35, r * 0.35),
      y: l - d(0, r * 0.25),
      vx: d(-3.5, 3.5),
      vy: d(-6, -1.5),
      l: 1700,
      k: "puff",
      c: ["rgba(255,79,154,", "rgba(23,201,178,", "rgba(255,201,60,"][f % 3],
      s: d(r * 0.1, r * 0.2),
    }));
    SWB.chests.showParticle(24, (f) => ({
      x: a,
      y: l - r * 0.1,
      vx: d(-9, 9),
      vy: d(-15, -5),
      l: 1300,
      k: "rect",
      c: ["#ffc93c", "#1a1712", "#3fb3a6"][f % 3],
      s: d(4, 9),
      r: d(0, 6),
    }));
  }
  if (t === "ultime") {
    /* décharge : éclairs, ondes et étincelles rapides */
    SWB.chests.showParticle(5, (f) => ({
      x: a,
      y: l - r * 0.05,
      vx: 0,
      vy: 0,
      l: 320,
      d: f * 90,
      k: "bolt",
      a: (f * Math.PI * 2) / 5 + d(-0.3, 0.3),
    }));
    SWB.chests.showParticle(3, (f) => ({
      x: a,
      y: l,
      vx: 0,
      vy: 0,
      l: 620,
      k: "ring",
      c: f % 2 ? "rgba(255,230,107," : "rgba(185,140,255,",
      d: f * 110,
    }));
    SWB.chests.showParticle(44, (f) => ({
      x: a,
      y: l - r * 0.08,
      vx: d(4, 15) * (f % 2 ? 1 : -1),
      vy: d(-12, -1),
      l: 900,
      k: "spark",
      c: f % 3 ? "#ffe66b" : "#c79bff",
      s: d(2, 5),
    }));
  }
  if (t === "obsidienne") {
    SWB.chests.showParticle(26, () => ({
      x: a + d(-r * 0.4, r * 0.4),
      y: l - d(-r * 0.1, r * 0.3),
      vx: d(-11, 11),
      vy: d(-14, -2),
      l: 1800,
      k: "shard",
      c: d(0, 1) > 0.5 ? "#2a1450" : "#7a3cff",
      s: d(6, 16),
      r: d(0, 6),
    }));
    SWB.chests.showParticle(2, () => ({ x: a, y: l - r * 0.1, vx: 0, vy: 0, l: 270, k: "bolt", a: d(0, Math.PI * 2) }));
  }
};

SWB.chests.showSummary = function () {
  if (!chestShow) return;
  byId("chx").classList.add("summary");
  chestShow.ph = "sum";
  chestShow.r = null;
  byId("chxName").parentElement.style.visibility = "hidden";
  byId("chxCard").hidden = true;
  byId("chxHint").hidden = true;
  byId("chxSkip").hidden = false;
  byId("chxCnt").textContent = "";
  const list = chestShow.rw;
  const t = list.filter((r) => r.kind === "coins").reduce((total, d) => total + d.n, 0);
  const s = list.filter((r) => r.kind === "item" && r.dup).reduce((total, d) => total + d.back, 0);
  const list2 = list.filter((r) => r.kind === "item");
  const count = list2.filter((r) => !r.dup).length;
  const l = list.find((r) => r.kind === "cry");
  byId("chxSum").innerHTML = `<h3>${escapeHtml(chestName(chestShow.c))}</h3><div class="cxgrid">${list2
    .map((r) => {
      const rarityOf2 = rarityOf(r.it);
      const showThumb = SWB.chests.showThumb(r.it);
      return `<div class="cxm" style="--rc:${rarityOf2[1]}">${showThumb ? `<img alt="" src="${showThumb}">` : `<span style="background:${r.it.color || "#33456b"}"></span>`}<b>${escapeHtml(SWB.catalog.translate(r.it.name))}</b><small>${escapeHtml(SWB.catalog.translate(rarityOf2[0]))}</small>${r.dup ? "" : `<em>${SWB.catalog.translate("Nouveau")}</em>`}</div>`;
    })
    .join("")}</div>
    <div class="cxtot">${t + s ? `<div><b>+${formatNumber(t + s)}</b><small>pièces${s ? ` (dont ${formatNumber(s)} de doublons)` : ""}</small></div>` : ""}<div><b>${count}</b><small>nouveau${count > 1 ? "x" : ""}</small></div>${l ? `<div><b>\uE108 ${l.have}/4</b><small>cristaux</small></div>` : ""}</div>
    <button class="cta" type="button" id="chxOk">Super !</button>`;
  byId("chxSum").hidden = false;
  byId("chxOk").onclick = (event) => {
    event.stopPropagation();
    SWB.engine.audio();
    SWB.chests.showEnd();
  };
  try {
    SFX.coin();
  } catch (err) {
    SWB.engine.reportIncident("chests.showSummary.1", err);
  }
};

SWB.chests.showTick = function (e) {
  if (!chestShow) return;
  const now = performance.now();
  if (obsidianReveal && chestShow.ph === "cards") {
    chestShow.raf = requestAnimationFrame(SWB.chests.showTick);
    return;
  }
  const canvas = chestShow.cv;
  const n = Math.min(QUALITIES[quality].dpr, chestShow.d44 || 2, devicePixelRatio || 1);
  const width = innerWidth;
  const height = innerHeight;
  if (canvas.width !== Math.round(width * n) || canvas.height !== Math.round(height * n)) {
    canvas.width = Math.round(width * n);
    canvas.height = Math.round(height * n);
  }
  const pen = canvas.getContext("2d");
  pen.setTransform(n, 0, 0, n, 0, 0);
  pen.clearRect(0, 0, width, height);
  const d = Math.max(0, e - chestShow.t0);
  const f = chestShow.c;
  const u = Math.min(width * 0.62, height * 0.32);
  const gradient = pen.createRadialGradient(
    width / 2,
    height * 0.55,
    10,
    width / 2,
    height * 0.55,
    Math.max(width, height) * 0.8,
  );
  gradient.addColorStop(0, chestShow.glow + "44");
  gradient.addColorStop(1, "rgba(3,5,12,0.96)");
  pen.fillStyle = "#04060d";
  pen.fillRect(0, 0, width, height);
  pen.fillStyle = gradient;
  pen.fillRect(0, 0, width, height);
  const c = reducedMotion ? 1 : Math.min(1, d / (f.t === "gros" ? 520 : 420));
  const h = c < 1 ? 1 - Math.pow(1 - c, 3) : 1;
  if (c >= 1 && !chestShow.landed) {
    chestShow.landed = true;
    chestShow.shake = f.t === "gros" ? 18 : 6;
    try {
      SWB.engine.soundPlay("imp_heavy", { gain: f.t === "gros" ? 0.7 : 0.35 });
    } catch (err) {
      SWB.engine.reportIncident("chests.showTick.1", err);
    }
  }
  if (!reducedMotion && chestShow.ph === "intro" && f.t === "gros" && d > 700 && !chestShow.land2) {
    chestShow.land2 = true;
    chestShow.shake = 12;
    try {
      SWB.engine.soundPlay("imp_heavy", { gain: 0.5 });
    } catch (err) {
      SWB.engine.reportIncident("chests.showTick.2", err);
    }
  }
  const b =
    chestShow.ph === "cards" || chestShow.ph === "sum"
      ? reducedMotion
        ? 1
        : clamp((e - (chestShow.c0 || e)) / 450, 0, 1)
      : 0;
  chestShow.s = u * (1 - 0.25 * b);
  chestShow.cy = lerp(-u, height * 0.58, h) + b * b * height * 0.75;
  const y = clamp((e - (chestShow.last40 ?? e - 16.67)) * 0.06, 0, 3);
  chestShow.last40 = e;
  if (chestShow.ph === "open") {
    const lid = SWB.chests.drawLid(f.t, e - chestShow.o0, reducedMotion);
    chestShow.charge = lid.charge;
    chestShow.k = lid.k;
    if (lid.burst && !chestShow.burst) {
      SWB.chests.showBurst();
    }
    if (lid.done) {
      chestShow.ph = "cards";
      chestShow.c0 = e;
      byId("chxSkip").hidden = chestShow.rw.length < 2;
      SWB.chests.showNext();
    }
  } else {
    if (chestShow.ph === "cards" || chestShow.ph === "sum") {
      chestShow.k = 1;
    }
  }
  const v = !reducedMotion && save.settings.dshake !== "off" && chestShow.shake > 0.3 ? chestShow.shake : 0;
  chestShow.shake *= 0.84 ** y;
  pen.save();
  if (v) {
    pen.translate((Math.random() - 0.5) * v, (Math.random() - 0.5) * v);
  }
  if (!reducedMotion && save.settings.dfx !== "off" && chestShow.k > 0.3) {
    pen.save();
    if (b > 0) {
      pen.translate(
        chestShow.cx60 ?? width / 2,
        lerp(chestShow.cy - chestShow.s * 0.2, chestShow.cardY ?? height * 0.4, b),
      );
    } else {
      pen.translate(width / 2, chestShow.cy - chestShow.s * 0.2);
    }
    pen.rotate(e / 4000);
    pen.globalAlpha = (b > 0 ? 0.09 + 0.02 * (chestShow.r?.rank || 1) : 0.18) * chestShow.k;
    pen.fillStyle = chestShow.glow;
    for (let i = 0; i < 12; i++) {
      pen.rotate(Math.PI / 6);
      pen.beginPath();
      pen.moveTo(0, 0);
      pen.lineTo(-chestShow.s * 0.12, -Math.max(width, height));
      pen.lineTo(chestShow.s * 0.12, -Math.max(width, height));
      pen.closePath();
      pen.fill();
    }
    pen.restore();
  }
  if (b < 1) {
    SWB.chests.drawChestBody(
      pen,
      f.t,
      width / 2,
      chestShow.cy,
      chestShow.s,
      { t: e, charge: chestShow.charge || 0, col: chestColor(f), rn: RANKS[f.rk || 0][1] },
      chestShow.k,
    );
  }
  if (chestShow.ph === "cards") {
    SWB.chests.drawRevealStage(pen, e, width, height, 16.67 * y);
  }
  for (let i = chestShow.pt.length - 1; i >= 0; i--) {
    const P = chestShow.pt[i];
    P.a = P.a0 = P.a0 || e;
    const x = e - P.a0 - (P.d || 0);
    if (x < 0) continue;
    if (x > P.l) {
      chestShow.pt.splice(i, 1);
      continue;
    }
    const k = 1 - x / P.l;
    if (P.k !== "beam" && P.k !== "ring" && P.k !== "bolt") {
      P.x += P.vx * y;
      P.y += P.vy * y;
      P.vy +=
        y *
        (P.k === "puff" || P.k === "spark" || P.k === "bit" ? 0.02 : P.k === "leaf" || P.k === "conf" ? 0.18 : 0.45);
      P.vx *= (P.k === "leaf" || P.k === "conf" ? 0.98 : 0.995) ** y;
      if (P.r != null) {
        P.r += 0.15 * y;
      }
    }
    pen.save();
    pen.globalAlpha = Math.min(1, k * 1.6);
    if (P.k === "rect" || P.k === "conf" || P.k === "leaf") {
      pen.translate(P.x, P.y);
      pen.rotate(P.r || 0);
      pen.fillStyle = P.c;
      if (P.k === "leaf") {
        pen.beginPath();
        pen.ellipse(0, 0, P.s, P.s * 0.45, 0, 0, Math.PI * 2);
        pen.fill();
      } else {
        pen.fillRect(-P.s / 2, -P.s * 0.3, P.s, P.s * 0.6);
      }
    } else if (P.k === "coin") {
      pen.translate(P.x, P.y);
      pen.scale(Math.abs(Math.cos(P.r || 0)) + 0.15, 1);
      pen.fillStyle = "#ffd23f";
      pen.strokeStyle = "#a8700f";
      pen.lineWidth = 1.5;
      pen.beginPath();
      pen.arc(0, 0, P.s, 0, Math.PI * 2);
      pen.fill();
      pen.stroke();
    } else if (P.k === "spark" || P.k === "star") {
      pen.fillStyle = P.c;
      pen.shadowColor = P.c;
      pen.shadowBlur = 8;
      if (P.k === "star") {
        pen.translate(P.x, P.y);
        pen.rotate(P.r || 0);
        pen.beginPath();
        for (let i = 0; i < 10; i++) {
          const R = i % 2 ? P.s * 0.45 : P.s;
          const I = (i * Math.PI) / 5;
          pen.lineTo(Math.cos(I) * R, Math.sin(I) * R);
        }
        pen.closePath();
        pen.fill();
      } else {
        pen.beginPath();
        pen.arc(P.x, P.y, P.s, 0, Math.PI * 2);
        pen.fill();
      }
    } else if (P.k === "puff") {
      pen.fillStyle = P.c + 0.35 * k + ")";
      pen.beginPath();
      pen.arc(P.x, P.y, P.s * (1.6 - k * 0.6), 0, Math.PI * 2);
      pen.fill();
    } else if (P.k === "beam") {
      pen.translate(P.x, chestShow.cy - chestShow.s * 0.15);
      pen.rotate(P.a + Math.PI / 2);
      const L = Math.max(width, height);
      const gradient = pen.createLinearGradient(0, 0, -L, 0);
      gradient.addColorStop(0, P.c + 0.6 * k + ")");
      gradient.addColorStop(1, P.c + "0)");
      pen.fillStyle = gradient;
      pen.beginPath();
      pen.moveTo(0, -6);
      pen.lineTo(-L, -chestShow.s * 0.25);
      pen.lineTo(-L, chestShow.s * 0.25);
      pen.lineTo(0, 6);
      pen.closePath();
      pen.fill();
    } else if (P.k === "ring") {
      pen.strokeStyle = P.c + 0.8 * k + ")";
      pen.lineWidth = 3;
      pen.beginPath();
      pen.ellipse(
        P.x,
        chestShow.cy - chestShow.s * 0.1,
        chestShow.s * (0.2 + (1 - k) * 1.2),
        chestShow.s * (0.06 + (1 - k) * 0.35),
        0,
        0,
        Math.PI * 2,
      );
      pen.stroke();
    } else if (P.k === "bit") {
      pen.fillStyle = P.c;
      pen.font = `700 ${Math.round(P.s)}px monospace`;
      pen.textAlign = "center";
      pen.fillText(P.txt, P.x, P.y);
    } else if (P.k === "link") {
      pen.translate(P.x, P.y);
      pen.rotate(P.r || 0);
      pen.strokeStyle = P.c;
      pen.lineWidth = 3;
      pen.beginPath();
      pen.ellipse(0, 0, P.s, P.s * 0.55, 0, 0, Math.PI * 2);
      pen.stroke();
    } else if (P.k === "shard") {
      pen.translate(P.x, P.y);
      pen.rotate(P.r || 0);
      pen.fillStyle = P.c;
      pen.strokeStyle = "#b98cff";
      pen.lineWidth = 1;
      pen.beginPath();
      pen.moveTo(0, -P.s);
      pen.lineTo(P.s * 0.5, P.s * 0.6);
      pen.lineTo(-P.s * 0.4, P.s * 0.4);
      pen.closePath();
      pen.fill();
      pen.stroke();
    } else if (P.k === "bolt") {
      pen.strokeStyle = `rgba(200,160,255,${k})`;
      pen.lineWidth = 2.5;
      pen.shadowColor = "#9b5cff";
      pen.shadowBlur = 14;
      pen.beginPath();
      let x = P.x;
      let y = chestShow.cy - chestShow.s * 0.1;
      pen.moveTo(x, y);
      for (let i = 0; i < 7; i++) {
        x += Math.cos(P.a) * chestShow.s * 0.18 + (Math.random() - 0.5) * 20;
        y += Math.sin(P.a) * chestShow.s * 0.18 + (Math.random() - 0.5) * 20;
        pen.lineTo(x, y);
      }
      pen.stroke();
    }
    pen.restore();
  }
  pen.restore();
  if (!reducedMotion && save.settings.dflash !== "off" && chestShow.flash > 0.02) {
    pen.fillStyle = `rgba(255,255,255,${chestShow.flash * 0.29})`;
    pen.fillRect(0, 0, width, height);
    chestShow.flash *= 0.86 ** y;
  }
  if (!chestShow) return;
  if (performance.now() - now > 16 && (chestShow.slow44 = (chestShow.slow44 || 0) + 1) >= 3) {
    chestShow.d44 = 1.25;
  }
  if (chestShow.ph !== "sum" || b < 1) {
    chestShow.raf = requestAnimationFrame(SWB.chests.showTick);
  }
};

const revealWeight = (o) => (o.kind === "coins" ? 0 : o.kind === "cry" ? 5.5 : rarityOf(o.it)[2]);
let chestShow = null;

/* ===== OUVERTURE DES COFFRES 6.0 =====
     Une silhouette monte dans la lumière, la couleur grimpe les raretés, puis le boxeur porte vraiment l'objet. */
const BARE_ITEMS = { mask: "m-aucun", head: "t-aucun", outfit: "o-aucune", prem: "p-aucun" };

/* ce qui cacherait l'objet est retiré le temps de le montrer */
const HIDDEN_BY_CATEGORY = {
  face: ["mask", "head", "outfit"],
  hair: ["mask", "head", "outfit"],
  hcolor: ["mask", "head", "outfit"],
  skin: ["mask", "outfit"],
  head: ["mask", "outfit"],
  mask: ["head", "outfit"],
  shorts: ["outfit"],
  shoes: ["outfit"],
};

/* cadrage : visage de près, gants à mi-corps, le reste en pied */
const REVEAL_ZOOM = {
  face: 1.75,
  hair: 1.6,
  hcolor: 1.6,
  head: 1.55,
  mask: 1.7,
  skin: 1.25,
  gloves: 1.22,
  emote: 0.86,
  entree: 0.8,
  aura: 0.9,
  aemit: 0.9,
};
let rarityColors = null;

const rarityColor = (o) => {
  if (!rarityColors) {
    rarityColors = [];
    for (const item of ITEMS) {
      const rarityOf2 = rarityOf(item);
      rarityColors[rarityOf2[2]] = rarityColors[rarityOf2[2]] || rarityOf2[1];
    }
  }
  return rarityColors[o] || rarityColors[1] || "#cfd8ea";
};

const newRig = () => ({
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

const revealLook = function (item) {
  const merged = Object.assign({}, SWB.wardrobe.wornWith({ [item.cat]: item.id }), { prem: BARE_ITEMS.prem });
  for (const t of HIDDEN_BY_CATEGORY[item.cat] || []) merged[t] = BARE_ITEMS[t];
  if (item.cat === "hcolor") {
    merged.hair = save.equip.hair === "rase" ? "longs" : save.equip.hair;
  }
  merged[item.cat] = item.id;
  return merged;
};

/* vignettes : l'objet porté, cadré comme à la révélation, sur fond transparent */
SWB.chests.showThumb = function (item) {
  if (!item || item.id === "coins") return null;
  try {
    const canvas = document.createElement("canvas");
    canvas.width = 156;
    canvas.height = 194;
    const pen = canvas.getContext("2d");
    if (SWB.emotes.isFilmCinematic(item.id)) {
      pen.beginPath();
      pen.roundRect(0, 0, 156, 194, 16);
      pen.clip();
      SWB.emotes.sceneCinematic(
        pen,
        {
          ...SWB.emotes.castCinematic(),
          id: item.id,
          me: SWB.engine.look(),
          them: SWB.engine.lookFrom({ gloves: "g-rouge" }),
        },
        156,
        194,
        EMOTES[item.id].poster || SWB.emotes.emoteLength(item.id) * 0.55,
      );
    } else {
      const rig = newRig();
      const n = item.cat === "emote" || item.cat === "entree";
      const a = n ? 1 : Math.max(1, REVEAL_ZOOM[item.cat] || 1);
      const l = 35 * a;
      const emo =
        n && EMOTES[item.id] ? { id: item.id, t0: game.vt - SWB.emotes.emoteLength(item.id) * 0.5, loop: true } : null;
      const d = a > 1.2 ? 84 : 62;
      rig.emo = emo;
      for (let i = 0; i < 3; i++) {
        pen.clearRect(0, 0, 156, 194);
        SWB.catalog.drawFighter(
          pen,
          rig,
          { x: 78, y: d, u: l, ground: d + 3.25 * l },
          SWB.engine.lookFrom(revealLook(item)),
          16,
          item.cat !== "extra",
        );
      }
    }
    return canvas.toDataURL("image/png");
  } catch (err) {
    SWB.engine.reportIncident("chests.showThumb.1", err);
    return null;
  }
};

SWB.chests.wearItem = function (o) {
  const e = ITEM_BY_ID[o];
  if (!e || !isOwned(o)) return false;
  if (e.cat === "emote") {
    if (!((save.emoFav || []).includes(o) || save.equip.emote === o)) {
      SWB.emotes.pickEmote(e);
    }
  } else {
    save.equip[e.cat] = o;
  }
  if (e.cat === "gloves" && o !== HAMMER_GLOVES && save.equip.emote === "e-imprevisibilite") {
    save.equip.emote = "e-poing";
  }
  if (e.cat === "hcolor" && save.equip.hair === "rase" && save.owned.longs) {
    save.equip.hair = "longs";
  }
  SWB.engine.persist();
  SWB.ui.checkShop();
  return save.equip[e.cat] === o || (save.emoFav || []).includes(o);
};

SWB.chests.showNext = function () {
  if (!chestShow) return;
  chestShow.i++;
  if (chestShow.i >= chestShow.rw.length)
    return chestShow.rw.length > 1 ? SWB.chests.showSummary() : SWB.chests.showEnd();
  const o = chestShow.rw[chestShow.i];
  byId("chxCard").hidden = true;
  chestShow.r = null;
  byId("chxHint").hidden = true;
  byId("chxCnt").textContent = chestShow.rw.length > 1 ? chestShow.i + 1 + " / " + chestShow.rw.length : "";
  if (o.kind === "item" && (o.it.obs || o.it.hemo || o.it.ecl) && typeof SWB.render.obsidianRevealStart == "function") {
    try {
      SWB.render.obsidianRevealStart(
        o.it,
        o.cry4 ? "4 cristaux d’obsidienne réunis : obsidienne garantie !" : chestName(chestShow.c),
      );
      if (obsidianReveal) {
        const e = chestShow;
        const t = chestShow.i;
        if (reducedMotion) {
          obsidianReveal.skip = 4300;
        }
        obsidianReveal.cb = () => {
          if (chestShow === e && chestShow.ph === "cards" && chestShow.i === t) {
            SWB.chests.startReveal(o, true);
          }
        };
        return;
      }
    } catch (err) {
      SWB.engine.reportIncident("chests.showNext.1", err);
    }
  }
  SWB.chests.startReveal(o, reducedMotion);
};

/* prépare un gain ; « cut » : révélation directe, sans la montée */
SWB.chests.startReveal = function (o, cut) {
  const e =
    o.kind === "item"
      ? rarityOf(o.it)
      : o.kind === "cry"
        ? ["Cristal d’obsidienne", "#b98cff", 5]
        : ["Pièces", "#ffd23f", 1];
  const now = performance.now();
  const item = {
    o,
    rar: e[0],
    col: e[1],
    rank: clamp(e[2], 1, 6),
    t0: now,
    on: 0,
    step: -1,
    rig: newRig(),
    id: o.kind === "item" ? o.it.id : "",
  };
  item.charge = cut ? 0 : o.kind === "coins" ? 320 : 380 + 170 * item.rank;
  if (o.kind === "item") {
    const revealLook2 = revealLook(o.it);
    item.cat = o.it.cat;
    item.look = SWB.engine.lookFrom(revealLook2);
    item.shade = SWB.engine.lookFrom(
      Object.assign({}, revealLook2, { aura: "a-aucune", aemit: DEFAULT_SAVE.equip.aemit }),
    );
    if (SWB.emotes.isFilmCinematic(item.id)) {
      item.film = {
        ...SWB.emotes.castCinematic(),
        id: item.id,
        me: SWB.engine.look(),
        them: SWB.engine.lookFrom({ gloves: "g-rouge" }),
      };
    }
  }
  chestShow.r = item;
  chestShow.tap = now;
  if (cut) {
    SWB.chests.revealItem();
  }
};

/* l'instant de la révélation : éclair, son et fiche de l'objet */
SWB.chests.revealItem = function () {
  const item = chestShow && chestShow.r;
  if (!item || item.on) return;
  const e = item.o;
  const translate = SWB.catalog.translate;
  const chxCardEl = byId("chxCard");
  const n = chestShow.i + 1 >= chestShow.rw.length;
  const a = e.kind === "item" && !e.dup;
  const l = a && (save.equip[item.cat] === item.id || (item.cat === "emote" && (save.emoFav || []).includes(item.id)));
  item.on = performance.now();
  chestShow.glow = item.col;
  chestShow.flash = 0.35 + 0.1 * item.rank;
  chestShow.shake = item.rank >= 4 ? 5 + item.rank * 2 : 0;
  chestShow.tap = item.on;
  chxCardEl.style.setProperty("--rc", item.col);
  chxCardEl.className = "chxcard reveal r" + item.rank;
  chxCardEl.innerHTML =
    '<div class="cxr">' +
    escapeHtml(translate(item.rar)) +
    '</div><div class="cxn">' +
    (e.kind === "coins"
      ? "+" + formatNumber(e.n) + " " + translate("pièces")
      : e.kind === "cry"
        ? "+" + e.n + " " + translate(e.n > 1 ? "cristaux" : "cristal")
        : escapeHtml(translate(e.it.name))) +
    '</div><div class="cxs">' +
    (e.kind === "item"
      ? "<span>" +
        escapeHtml(translate((CATEGORIES.find((category) => category.id === item.cat) || { name: "" }).name)) +
        "</span>" +
        (e.dup
          ? '<b class="dup">' +
            translate("Doublon") +
            " · +" +
            formatNumber(e.back) +
            " " +
            translate("pièces") +
            "</b>"
          : '<b class="new">' + translate("Nouveau") + "</b>")
      : e.kind === "cry"
        ? "<span>" + e.have + "/4 · " + translate("à 4, une obsidienne garantie") + "</span>"
        : "") +
    '</div><div class="cxb">' +
    (a
      ? '<button type="button" class="revealWear" id="chxWear"' +
        (l ? " disabled" : "") +
        ">" +
        translate(l ? "Équipé" : "Équiper") +
        "</button>"
      : "") +
    '<button type="button" class="cta" id="chxGo">' +
    translate(!n ? "Suivant" : chestShow.rw.length > 1 ? "Voir le résumé" : "Continuer") +
    "</button></div>";
  chxCardEl.hidden = false;
  byId("chxGo").onclick = () => {
    if (chestShow && chestShow.r === item && performance.now() - item.on > 220) {
      SWB.chests.showNext();
    }
  };
  const chxWearEl = byId("chxWear");
  if (chxWearEl) {
    chxWearEl.onclick = () => {
      if (SWB.chests.wearItem(item.id)) {
        chxWearEl.textContent = translate("Équipé");
        chxWearEl.disabled = true;
        SFX.buy();
      }
    };
  }
  SWB.chests.showRarityBurst(item.col);
  if (item.rank >= 4 || e.kind === "coins")
    SWB.chests.showParticle(e.kind === "coins" ? 26 : item.rank * 5, () => ({
      x: chestShow.cx60 + (Math.random() - 0.5) * 80,
      y: chestShow.cardY,
      vx: (Math.random() - 0.5) * 11,
      vy: -6 - Math.random() * 9,
      l: 1500,
      k: e.kind === "coins" ? "coin" : "star",
      c: Math.random() > 0.35 ? item.col : "#fff",
      s: 4 + Math.random() * 5,
      r: Math.random() * 6,
    }));
  try {
    if (item.rank >= 4) {
      SFX.crit();
      SWB.engine.soundPlay("imp_heavy", { gain: 0.35 + 0.06 * item.rank });
    } else if (e.kind === "coins") {
      SFX.coin();
    } else {
      SFX.trophy();
    }
  } catch (err) {
    SWB.engine.reportIncident("chests.showNext.2", err);
  }
};

SWB.chests.showRarityBurst = function (col) {
  const e = (t, s) => t + Math.random() * (s - t);
  SWB.chests.showParticle(detail().parts, () => ({
    x: chestShow.cx60,
    y: chestShow.cardY,
    vx: e(-9, 9),
    vy: e(-9, 9),
    l: 900,
    k: "spark",
    c: col,
    s: e(2, 5),
  }));
};

/* place du podium : au-dessus de la fiche en portrait, à gauche en paysage */
SWB.chests.revealLayout = function (width2, height) {
  const wide = width2 > height * 1.1 && height < 620;
  const ground = wide ? height * 0.86 : Math.min(height * 0.7, height - 236);
  const top = wide ? 20 : 104;
  return {
    x: wide ? width2 * 0.29 : width2 / 2,
    ground: ground,
    top: top,
    u: Math.min((ground - top) / 4.9, (wide ? width2 * 0.5 : width2) * 0.2),
    wide: wide,
  };
};

/* décor de la révélation, sous les particules */
SWB.chests.drawRevealStage = function (pen, e, width2, height, dt) {
  const item = chestShow.r;
  const revealLayout = SWB.chests.revealLayout(width2, height);
  const smoothPose = SWB.render.smoothPose;
  chestShow.cx60 = revealLayout.x;
  chestShow.cardY = revealLayout.ground - 2.4 * revealLayout.u;
  if (!item) return;
  const T = e - item.t0;
  const c = item.charge ? clamp(T / item.charge, 0, 1) : 1;
  const fx = !reducedMotion && save.settings.dfx !== "off";
  if (c >= 1 && !item.on) SWB.chests.revealItem();
  const k = Math.min(item.rank - 1, Math.floor(c * item.rank));
  const col = item.on ? item.col : item.o.kind === "item" ? rarityColor(k + 1) : item.col;
  const t = item.on ? Math.max(0, e - item.on) : 0;
  const pop = !item.on || reducedMotion ? 1 : 1 + 0.13 * (1 - smoothPose(t / 300));
  const { x, ground, u } = revealLayout;
  if (!item.on && k !== item.step) {
    item.step = k;
    item.stepAt = e;
    chestShow.glow = col;
    try {
      SWB.engine.soundPlay("jab", { gain: 0.16 + 0.04 * k, rate: 0.9 + 0.16 * k });
    } catch (err) {
      SWB.engine.reportIncident("chests.drawRevealStage.1", err);
    }
  }
  /* colonne de lumière venue du coffre */
  const alpha = item.on ? 1 - 0.45 * smoothPose(t / 500) : smoothPose(c / 0.35);
  const wd = u * (item.on ? 2.5 : 0.7 + 1.5 * c);
  const gradient = pen.createLinearGradient(0, ground, 0, 0);
  gradient.addColorStop(0, col + "b0");
  gradient.addColorStop(0.7, col + "30");
  gradient.addColorStop(1, col + "00");
  pen.save();
  pen.globalAlpha = alpha;
  pen.fillStyle = gradient;
  pen.beginPath();
  pen.moveTo(x - wd * 0.62, ground);
  pen.lineTo(x - wd, 0);
  pen.lineTo(x + wd, 0);
  pen.lineTo(x + wd * 0.62, ground);
  pen.fill();
  pen.restore();
  /* podium à la couleur de la rareté */
  const z = item.on ? lerp(1, REVEAL_ZOOM[item.cat] || 1, reducedMotion ? 1 : smoothPose((t - 120) / 620)) : 1;
  const U = u * z * pop;
  const close = z > 1 ? (z - 1) / 0.75 : 0;
  const lerp2 = lerp(
    ground - 3.25 * U,
    revealLayout.top + (ground - revealLayout.top) * 0.47,
    clamp(close * 1.2, 0, 1),
  );
  const ground2 = lerp2 + 3.25 * U;
  if (!item.film || !item.on) {
    pen.save();
    pen.translate(x, ground2 + 0.1 * U);
    pen.scale(1, 0.26);
    const gradient = pen.createRadialGradient(0, 0, 0, 0, 0, 1.75 * U);
    gradient.addColorStop(0, "#1b2036");
    gradient.addColorStop(1, "#0a0d1c");
    pen.fillStyle = col;
    SWB.engine.circle(pen, 0, 0.42 * U, 1.75 * U);
    pen.fill();
    pen.fillStyle = gradient;
    SWB.engine.circle(pen, 0, 0, 1.75 * U);
    pen.fill();
    pen.lineWidth = 0.1 * U;
    pen.strokeStyle = col;
    pen.stroke();
    pen.restore();
  }
  /* anneau à chaque rareté franchie */
  if (fx) {
    const s = item.on ? t / 620 : (e - item.stepAt) / 300;
    if (s < 1 && s >= 0) {
      pen.save();
      pen.globalAlpha = 1 - s;
      pen.strokeStyle = item.on ? "#fff" : col;
      pen.lineWidth = item.on ? 7 * (1 - s) + 1 : 3;
      SWB.engine.circle(pen, x, chestShow.cardY, u * (item.on ? 1.2 + 5 * smoothPose(s) : 1.7 + 0.9 * s));
      pen.stroke();
      pen.restore();
    }
  }
  if (item.o.kind !== "item") return SWB.chests.drawToken(pen, item, x, chestShow.cardY, u * pop, e, c, col);
  if (item.film && item.on) {
    const width = revealLayout.wide ? width2 * 0.46 : width2 - 36;
    const height = ground - revealLayout.top + 10;
    pen.save();
    pen.translate(x - width / 2, revealLayout.top);
    pen.beginPath();
    pen.roundRect(0, 0, width, height, 20);
    pen.clip();
    const emoteLength = SWB.emotes.emoteLength(item.id);
    SWB.emotes.sceneCinematic(
      pen,
      item.film,
      width,
      height,
      reducedMotion ? emoteLength * 0.55 : t % (emoteLength + 500),
    );
    pen.lineWidth = 6;
    pen.strokeStyle = item.col;
    pen.beginPath();
    pen.roundRect(0, 0, width, height, 20);
    pen.stroke();
    pen.restore();
    return;
  }
  const rig = item.rig;
  const sway = reducedMotion ? 0 : Math.sin(e / 420) * 0.05;
  let face = true;
  mirrorPass = 0;
  if (item.on) {
    if (item.cat === "emote" || item.cat === "entree") {
      const s = Math.max(SWB.emotes.emoteLength(item.id), EMOTES[item.id]?.f?.at(-1)?.t || 0) + 700;
      rig.emo = EMOTES[item.id] ? { id: item.id, t0: game.vt - (reducedMotion ? s * 0.45 : t % s), loop: true } : null;
    } else {
      rig.ox = sway * U;
      rig.oy =
        -Math.abs(Math.sin(e / 230)) * (reducedMotion ? 0 : 0.05) * U -
        (reducedMotion ? 0 : Math.sin(Math.PI * clamp(t / 340, 0, 1)) * 0.32 * U);
      if (item.cat === "gloves" && !reducedMotion && t > 500) {
        /* deux directs vers l'écran : on voit le gant de près */
        const s = (t - 500) % 2600;
        const n = s < 1300 ? 1 : -1;
        const a = s % 1300;
        const l = smoothPose(a / 150) * (1 - smoothPose((a - 420) / 260));
        rig.target452 =
          l > 0.01 ? { [n]: { m: l, x: x + n * 0.55 * U, y: lerp2 + 0.95 * U, r: 0.36 + 0.24 * l } } : null;
      }
      if (item.cat === "extra" && !reducedMotion) {
        /* dos & ceinture : le boxeur se retourne */
        const s = t % 4600;
        face = s < 1200 || s > 4460;
        mirrorPass = s > 1060 && s < 1340 ? 1 : s > 4320 ? -1 : 0;
      }
    }
  }
  try {
    const body = { x, y: lerp2, u: U, ground: ground2 };
    if (item.on) {
      SWB.catalog.drawFighter(pen, rig, body, item.look, dt, face);
      const n = 1 - clamp(t / 320, 0, 1);
      if (n > 0 && !reducedMotion && item.off) {
        SWB.chests.drawSilhouette(pen, item, body, "#ffffff", n * n);
      }
    } else
      SWB.chests.drawSilhouette(
        pen,
        item,
        { x: x + sway * U, y: lerp2 + (1 - smoothPose(c / 0.5)) * 1.1 * U, u: U },
        k ? col : "#ffffff",
        smoothPose(c / 0.3),
      );
  } catch (err) {
    SWB.engine.reportIncident("chests.drawRevealStage.2", err);
  } finally {
    mirrorPass = 0;
  }
};

/* silhouette pleine : dessinée une seule fois par couleur, puis recopiée */
SWB.chests.drawSilhouette = function (pen, item, body, col, alpha) {
  const canvas = (item.off = item.off || document.createElement("canvas"));
  const width = body.u * 6.4;
  const height = body.u * 6.2;
  const k = Math.min(1, 300 / width);
  const offKey = col + Math.round(item.on ? 0 : body.u);
  if (item.offKey !== offKey) {
    const pen = canvas.getContext("2d");
    item.offKey = offKey;
    canvas.width = Math.ceil(width * k);
    canvas.height = Math.ceil(height * k);
    pen.setTransform(k, 0, 0, k, 0, 0);
    SWB.catalog.drawFighter(
      pen,
      newRig(),
      { x: width / 2, y: body.u * 2, u: body.u, ground: body.u * 5.25 },
      item.shade,
      16,
      true,
    );
    pen.globalCompositeOperation = "source-atop";
    pen.fillStyle = col;
    pen.fillRect(0, 0, width, height);
  }
  pen.save();
  pen.globalAlpha = alpha;
  pen.drawImage(canvas, body.x - width / 2, body.y - body.u * 2, width, height);
  pen.restore();
};

/* pièces et cristaux : un seul objet, grand et net */
SWB.chests.drawToken = function (pen, item, x, cardY, u, e, c, col) {
  const s = 0.55 + 0.45 * SWB.render.smoothPose(c);
  const n = reducedMotion ? 1 : Math.cos(e / (item.on ? 620 : 110));
  const a = u * 1.25 * s;
  const alpha = item.on ? 1 : c;
  pen.save();
  pen.globalAlpha = alpha;
  pen.translate(x, cardY + (reducedMotion ? 0 : Math.sin(e / 480) * 0.08 * u));
  if (item.o.kind === "coins") {
    const d = 0.2 * a;
    pen.save();
    pen.scale(Math.max(0.14, Math.abs(n)), 1);
    pen.fillStyle = "#9a5f08";
    SWB.engine.circle(pen, 0, d * 0.5, a);
    pen.fill();
    const gradient = pen.createLinearGradient(-a, -a, a, a);
    gradient.addColorStop(0, "#fff0a8");
    gradient.addColorStop(0.45, "#ffcb3a");
    gradient.addColorStop(1, "#d98a10");
    pen.fillStyle = gradient;
    SWB.engine.circle(pen, 0, 0, a);
    pen.fill();
    pen.lineWidth = 0.09 * a;
    pen.strokeStyle = "#a8650a";
    SWB.engine.circle(pen, 0, 0, a * 0.76);
    pen.stroke();
    pen.fillStyle = "#8a4f06";
    pen.font = "400 " + Math.round(a * 0.62) + "px " + DISPLAY_FONT;
    pen.textAlign = "center";
    pen.textBaseline = "middle";
    pen.fillText("SWB", 0, a * 0.04);
    pen.restore();
  } else {
    pen.rotate(reducedMotion ? 0 : Math.sin(e / 700) * 0.07);
    const list = [
      [0, -1.45],
      [0.72, -0.5],
      [0.5, 0.85],
      [0, 1.4],
      [-0.55, 0.8],
      [-0.7, -0.45],
    ].map((p) => [p[0] * a, p[1] * a]);
    const gradient = pen.createLinearGradient(-a, -a, a, a);
    gradient.addColorStop(0, "#c9a5ff");
    gradient.addColorStop(0.4, "#5a2bb0");
    gradient.addColorStop(1, "#12071f");
    pen.beginPath();
    list.forEach((p, index) => (index ? pen.lineTo(p[0], p[1]) : pen.moveTo(p[0], p[1])));
    pen.closePath();
    pen.fillStyle = gradient;
    pen.fill();
    pen.lineJoin = "round";
    pen.lineWidth = 0.07 * a;
    pen.strokeStyle = "#dcc4ff";
    pen.stroke();
    pen.lineWidth = 0.04 * a;
    pen.strokeStyle = "#e9d9ff88";
    pen.beginPath();
    pen.moveTo(0, -1.45 * a);
    pen.lineTo(-0.12 * a, -0.2 * a);
    pen.lineTo(0, 1.4 * a);
    pen.moveTo(-0.7 * a, -0.45 * a);
    pen.lineTo(-0.12 * a, -0.2 * a);
    pen.lineTo(0.72 * a, -0.5 * a);
    pen.stroke();
  }
  pen.restore();
};
