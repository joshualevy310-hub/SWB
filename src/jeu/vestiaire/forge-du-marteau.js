/* Atelier du marteau de la sentence */

SWB.wardrobe.hasDemonLoan = function (e = Date.now()) {
  const t = save.demon451;
  return !!t && !t.done && Number.isSafeInteger(t.start) && e >= t.start && e - t.start < 864e5;
};

SWB.wardrobe.fullHammer = function () {
  return Object.entries(HAMMER_OUTFIT).every(([e, t]) => save.equip[e] === t && isOwned(t));
};

SWB.wardrobe.endHammer = function () {
  const e = save.demon451;
  if (!e || e.done || SWB.wardrobe.hasDemonLoan()) return false;
  e.done = true;
  for (const [key, value] of Object.entries(HAMMER_OUTFIT)) {
    if (save.equip[key] !== value || save.owned[value]) continue;
    let n = e.before[key];
    if (key === "gloves" && n === HAMMER_GLOVES && !SWB.ui.activeLoan()) {
      n = save.loan45?.previous;
    }
    save.equip[key] = ITEM_BY_ID[n]?.cat === key && isOwned(n) ? n : DEFAULT_SAVE.equip[key];
  }
  return true;
};

SWB.wardrobe.panelHammer = function () {
  const trial4El = byId("hammerTrial");
  const sound = save.demon451;
  const hasDemonLoan = SWB.wardrobe.hasDemonLoan();
  trial4El.hidden =
    shopTab !== "vest" ||
    wardrobeSection !== "gloves" ||
    (!SWB.ui.hasLabAccess() && !hasDemonLoan && !isOwned(HAMMER_GLOVES));
  if (trial4El.hidden) return;
  const n = Object.values(HAMMER_OUTFIT).every((value) => save.owned[value]);
  const kit4El = byId("forgeWear");
  kit4El.hidden = !hasDemonLoan && !n && (!SWB.ui.hasLabAccess() || !!sound);
  kit4El.textContent = n || hasDemonLoan ? "Équiper le trio" : "Essayer 24 h";
  byId("forgeInfo").textContent =
    !SWB.ui.hasLabAccess() && !n && !hasDemonLoan
      ? "Équipe les trois pièces pour les 12 techniques"
      : n
        ? "Trio acquis"
        : hasDemonLoan
          ? "Fin le " +
            new Date(sound.start + 864e5).toLocaleString("fr-FR", {
              day: "numeric",
              month: "short",
              hour: "2-digit",
              minute: "2-digit",
            })
          : sound
            ? "Essai terminé · Objets disponibles en coffre"
            : "Visage, tenue et marteau · Essai gratuit";
  byId("openSkills").textContent = SWB.wardrobe.fullHammer() ? "Techniques · 12" : "Techniques du marteau";
};

SWB.wardrobe.eliteHammer = function (fight) {
  const t = fight.ghost === "demo:carmo";
  if (!t && fight.ghost !== "demo:champion") return;
  const s = t ? (fight.botHp <= 35 ? 3 : fight.botHp <= 70 ? 2 : 1) : 0;
  if (fight.phase451 === s) return;
  fight.phase451 = s;
  const [wind, strike, react, idle, combo, feint, dodgeP, ctr] = [
    [224, 152, 119, [110, 260], 0.79, 0.32, 0.94, 0.79],
    [210, 146, 110, [88, 205], 0.82, 0.22, 0.94, 0.76],
    [190, 140, 105, [70, 175], 0.87, 0.29, 0.93, 0.8],
    [172, 135, 100, [56, 140], 0.89, 0.23, 0.88, 0.83],
  ][s];
  Object.assign(fight.d, {
    wind: wind,
    strike: strike,
    react: react,
    idle: idle,
    combo: combo,
    feint: feint,
    dodgeP: dodgeP,
    ctr: ctr,
    stia: 1,
    keepChain: true,
    openDodge: s === 3 ? 0.09 : 0.21,
    intr: s === 3 ? 0.78 : 0.66,
    guardP: s === 3 ? 0.09 : 0.19,
    dmg: t ? 1.44 : 1.32,
    hand: "amb",
  });
  if (s > 1 && fight === game.vs) {
    SWB.ui.fx(s === 2 ? "II · PRESSION" : "III · RAGE", viewW / 2, viewH * 0.28, "#ffb376", 21, 850);
  }
};

SWB.wardrobe.chooseHammer = function (type) {
  var d;
  const index = HAMMER_ATTACK_ORDER.indexOf(type);
  if (index < 0 || save.equip.gloves !== HAMMER_GLOVES) return -1;
  const list = [0, 1, 2].filter(
    (f) => (f !== 2 || SWB.wardrobe.fullHammer()) && !(save.off451 || []).includes(index + 4 * f),
  );
  if (!list.length) return -1;
  const equip = save.equip;
  if (!hammerHistory.has(equip)) {
    hammerHistory.set(equip, {});
  }
  const a = (d = hammerHistory.get(equip))[type] ?? (d[type] = { left: [] });
  if (!a.left.length || a.key !== list.join()) {
    a.left = list.slice();
    a.key = list.join();
  }
  const left = a.left.filter((f) => a.left.length === 1 || f !== a.last);
  const last = left[Math.floor(Math.random() * left.length)];
  a.left.splice(a.left.indexOf(last), 1);
  return (a.last = last);
};

SWB.wardrobe.extraHammer = function (player, look) {
  if (look.gfx !== "hammer" || game.game === "vs") return;
  const s = game.game === "duel" ? net.match?.myAtk : game.punch;
  if (!(!s || !player.punchTarget || !player.punchType || player.fake31)) {
    if (player.hamA?.m !== s) {
      const n = game.game === "duel";
      const a = (s.d || 220) * 0.5;
      player.hamA = {
        m: s,
        type: player.punchType,
        t0: s.t0,
        w: n ? (net.match.live ? ONLINE_DUEL.strike * 0.36 : ONLINE_DUEL.wind) : a * 0.4,
        sk: n ? (net.match.live ? ONLINE_DUEL.strike * 0.64 : ONLINE_DUEL.strike) : a * 0.6,
        fl: n ? ONLINE_DUEL.follow : a,
        v: SWB.wardrobe.chooseHammer(player.punchType),
      };
    }
    player.hamA.tg = { ...player.punchTarget };
  }
};

SWB.wardrobe.zonesHammer = function (e, t, s, n) {
  const a = Math.cos(s);
  const l = Math.sin(s);
  return {
    x: e,
    y: t,
    a: s,
    s: n,
    point: (r, d = 0) => ({ x: e + n * (a * r - l * d), y: t + n * (l * r + a * d) }),
    contact(point, d) {
      const f = (point.x - e) / n;
      const u = (point.y - t) / n;
      const p = f * a + u * l;
      const c = u * a - f * l;
      const h = (g, b, y) => Math.hypot(p - clamp(p, g, b), Math.max(0, Math.abs(c) - y)) <= d / n;
      return h(0.85, 1.39, 0.6) ? "tête" : h(-0.43, 0.85, 0.115) ? "manche" : null;
    },
  };
};

SWB.wardrobe.flyingHammer = function (pen, rig, s, n, a, l, r) {
  const hamA = rig.hamA;
  const point = hamA.tg;
  const point2 = s[n];
  if (!point2 || !point) return;
  const p = (game.t - hamA.t0 - hamA.w) / hamA.sk;
  const ratio = clamp((game.t - hamA.t0 - hamA.w - hamA.sk) / hamA.fl, 0, 1);
  const ratio2 = clamp(p, 0, 1);
  const g = hamA.type === "hookL" ? -1 : 1;
  const b = hamA.type === "upper";
  const y = hamA.type === "jab";
  const v = -Math.PI / 2 + n * 0.45;
  const A = y || b ? -Math.PI / 2 : g < 0 ? 0 : Math.PI;
  const S = 0.78 * a;
  const P = S * 0.64;
  const x = y ? -0.35 : 1.12;
  const point3 = { x: point.x - Math.cos(A) * x * P, y: point.y - Math.sin(A) * x * P };
  const L = reducedMotion || save.settings.dfx === "off" ? 0 : perf.ema > 21 || maxDpr < 1.6 ? 1 : 2;
  const R = (point2, angle, X, alpha = 1) => {
    pen.save();
    pen.globalAlpha *= alpha;
    const zonesHammer = SWB.wardrobe.zonesHammer(point2.x, point2.y, angle, X);
    if (L && p > 0 && ratio < 1) {
      pen.lineCap = "round";
      for (let ee = L; ee > 0; ee--) {
        const point = zonesHammer.point(1.12);
        pen.strokeStyle = ee === 1 ? "#ffc38b" : "#f31847aa";
        pen.lineWidth = a * 0.045 * ee;
        pen.beginPath();
        pen.moveTo(point.x, point.y);
        pen.lineTo(point.x + Math.sin(angle) * a * 0.27 * ee, point.y - Math.cos(angle) * a * 0.27 * ee);
        pen.stroke();
      }
    }
    SWB.render.drawHammer(pen, point2.x, point2.y, angle, X, l);
    if (L && p > 0.75 && ratio < 0.22 && zonesHammer.contact(point, a * 0.17)) {
      pen.strokeStyle = "#ffddb7";
      pen.lineWidth = 0.035 * a;
      pen.beginPath();
      pen.arc(point.x, point.y, a * (0.19 + ratio), 0, Math.PI * 2);
      pen.stroke();
    }
    pen.restore();
  };
  const point4 = (y || g < 0) && s[-n] ? s[-n] : point2;
  const E = r ?? point2.y + a * 3.1;
  if (p <= 0) {
    const smoothPose = SWB.render.smoothPose((game.t - hamA.t0) / hamA.w / (y ? 0.78 : 1));
    const mixPose = SWB.render.mixPose(point2, point4, smoothPose);
    if (y) {
      mixPose.y -= a * 1.52 * Math.sin(smoothPose * Math.PI);
      R(mixPose, lerp(v, -Math.PI / 2, smoothPose) + n * 0.38 * Math.sin(smoothPose * Math.PI), S);
      return;
    }
    if (g < 0) {
      mixPose.y -= a * 1.25 * Math.sin(smoothPose * Math.PI);
    }
    R(mixPose, v + (g < 0 ? 2 * Math.PI * smoothPose : 0), S);
    return;
  }
  const point5 = hamA.release451 ?? (hamA.release451 = { x: point4.x, y: point4.y });
  if (p >= 1) {
    const smoothPose = SWB.render.smoothPose(ratio);
    const mixPose = SWB.render.mixPose(point3, point2, smoothPose);
    mixPose.x += g * Math.sin(smoothPose * Math.PI) * Math.min(a * 1.35, Math.abs(point3.x - point2.x) * 0.35 + a);
    mixPose.y -= Math.sin(smoothPose * Math.PI) * a * 0.72;
    const over = rig === game.player && game.game === "vs" && game.vs?.over && game.vs.botHp <= 0;
    if (over) {
      mixPose.y -= Math.sin(smoothPose * Math.PI) * a * 0.65;
    }
    R(mixPose, lerpAngle(A, v, smoothPose) + g * smoothPose * (over ? 4 : 2) * Math.PI, lerp(P, S, smoothPose));
    return;
  }
  if (b) {
    const point = { x: point5.x + 0.48 * a, y: E - 1.12 * S };
    const point2 = SWB.wardrobe.zonesHammer(point.x, point.y, Math.PI / 2, S).point(1.12);
    const X = ratio2 < 0.36 ? ratio2 / 0.36 : (ratio2 - 0.36) / 0.64;
    const mixPose =
      ratio2 < 0.36
        ? SWB.render.mixPose(point5, point, X * X)
        : SWB.render.mixPose(point, point3, X * (1.55 - 0.55 * X));
    if (L && ratio2 > 0.3) {
      pen.save();
      pen.strokeStyle = "#ff573f";
      pen.lineWidth = 0.04 * a;
      pen.globalAlpha *= 1 - ratio2;
      for (const side of [-1, 1]) {
        pen.beginPath();
        pen.moveTo(point2.x, point2.y);
        for (let i = 1; i < 4; i++) pen.lineTo(point2.x + side * i * ratio2 * 0.57 * a, point2.y + (i % 2) * a * 0.09);
        pen.stroke();
      }
      pen.restore();
    }
    R(mixPose, ratio2 < 0.36 ? lerp(v, Math.PI / 2, X) : Math.PI / 2 + Math.PI * X, ratio2 < 0.36 ? S : lerp(S, P, X));
    return;
  }
  const point22 = y ? { x: point5.x, y: E - 0.15 * a } : { x: point5.x + g * 1.28 * a, y: point5.y - 0.15 * a };
  const $ = y ? { x: point.x, y: point.y - 1.15 * a } : { x: point.x + g * 1.45 * a, y: point.y };
  const G = SWB.render.smoothPose(ratio2 / 0.22) * (1 - SWB.render.smoothPose((ratio2 - 0.76) / 0.24));
  for (const U of [point22, $]) {
    pen.save();
    pen.translate(U.x, U.y);
    pen.scale(y ? 1 : 0.32, y ? 0.32 : 1);
    pen.fillStyle = "#28061c";
    pen.strokeStyle = "#ff3853";
    pen.lineWidth = 0.085 * a;
    pen.beginPath();
    pen.arc(0, 0, 0.79 * a * G, 0, Math.PI * 2);
    pen.fill();
    pen.stroke();
    if (L) {
      pen.strokeStyle = "#ffcdaf";
      pen.lineWidth = 0.035 * a;
      pen.beginPath();
      pen.arc(0, 0, 0.92 * a * G, ratio2 * 7, ratio2 * 7 + 4);
      pen.stroke();
    }
    pen.restore();
  }
  const smoothPose = SWB.render.smoothPose(ratio2 / 0.56);
  const smoothPose2 = SWB.render.smoothPose((ratio2 - 0.38) / 0.62);
  if (ratio2 < 0.56) {
    R(
      SWB.render.mixPose(point5, point22, smoothPose),
      lerpAngle(y ? A : v, y ? A : A + Math.PI, smoothPose),
      S * (1 - 0.98 * smoothPose),
      1 - smoothPose * smoothPose,
    );
  }
  if (ratio2 > 0.38) {
    R(SWB.render.mixPose($, point3, smoothPose2), A, P * (0.02 + 0.98 * smoothPose2), Math.min(1, smoothPose2 * 4));
  }
};

SWB.wardrobe.paintHammer = function (canvas, t, s, n, look, l = false) {
  const pen = canvas.getContext("2d");
  const width = canvas.width;
  const height = canvas.height;
  const u = Math.min(width / 440, height / 500);
  pen.save();
  try {
    if (canvas === previewCanvas) {
      pen.setTransform(1, 0, 0, 1, 0, 0);
    }
    pen.clearRect(0, 0, width, height);
    pen.translate(width / 2, height / 2);
    pen.scale(u, u);
    pen.translate(-220, -250);
    let forgeRig = forgeRigs.get(canvas);
    if (!forgeRig) {
      forgeRig = { phys: newHairPhysics(), stance: "center" };
      forgeRigs.set(canvas, forgeRig);
    }
    const lookFrom = SWB.engine.lookFrom(look);
    const x = 220;
    const g = 59;
    const b = (t % 4) + (t >= 4 ? 4 : 0);
    SWB.wardrobe.poseCosmetic(
      forgeRig,
      t < 0 ? "stance" : "punch",
      b * 1240 + (Math.max(0, s) % 1240),
      lookFrom,
      x,
      g,
      n,
    );
    if (t >= 0) {
      forgeRig.punchTarget.y = 133;
      if (forgeRig.hamA) {
        forgeRig.hamA.v = Math.floor(t / 4);
      }
    }
    pen.fillStyle = "#08071088";
    pen.beginPath();
    pen.ellipse(x, 430, 115, 13, 0, 0, Math.PI * 2);
    pen.fill();
    SWB.catalog.drawFighter(pen, forgeRig, { x: x, y: 218, u: g, ground: 405 }, lookFrom, l ? 90 : 20, n);
  } finally {
    pen.restore();
  }
};

SWB.wardrobe.forgeSyncHammer = function () {
  const fullHammer = SWB.wardrobe.fullHammer();
  forgeDialog.dataset.live = String(fullHammer);
  let t = 0;
  for (const element of forgeDialog.querySelectorAll("[data-move]")) {
    const n = +element.dataset.move;
    const a = !save.off451?.includes(n);
    const disabled = n >= 8 && !fullHammer;
    element.setAttribute("aria-pressed", String(a && !disabled));
    element.disabled = disabled;
    element.textContent = disabled ? "Trio requis" : a ? "✓ Activé" : "Désactivé";
    if (a && !disabled) {
      t++;
    }
    element.parentNode.classList.toggle("picked", n === forgeMove);
  }
  byId("skillCount").textContent = t + " / " + (fullHammer ? 12 : 8) + " actifs";
  byId("forgeTitle").textContent = HAMMER_ATTACK_LABELS[forgeMove % 4] + " · " + HAMMER_MOVE_NAMES[forgeMove];
};

SWB.wardrobe.forgeFrameHammer = function (e) {
  if (forgeDialog.open) {
    if (e - forgeLastFrame >= (perf.ema > 23 ? 47 : 30)) {
      forgeLastFrame = e;
      if (forgeDialog.dataset.live !== String(SWB.wardrobe.fullHammer())) {
        SWB.wardrobe.forgeSyncHammer();
      }
      const t = Math.max(0, e - forgeStartedAt) * Number(byId("forgeRate").value);
      const look = { ...save.equip, ...HAMMER_OUTFIT };
      SWB.wardrobe.paintHammer(forgeStage, forgeMove, t, forgeBackView, look);
      if (!reducedMotion && perf.ema < 25) {
        const elements = forgeDialog.querySelectorAll("[data-demo] canvas");
        for (let i = 0; i < 2; i++) {
          const l = forgeThumbCursor++ % 12;
          SWB.wardrobe.paintHammer(elements[l], l, t, false, look, true);
        }
      }
    }
    requestAnimationFrame(SWB.wardrobe.forgeFrameHammer);
  }
};

SWB.wardrobe.openHammer = function () {
  if (!forgeDialog.open) {
    forgeDialog.showModal();
    forgeStartedAt = performance.now();
    SWB.wardrobe.forgeSyncHammer();
    forgeDialog
      .querySelectorAll("[data-demo] canvas")
      .forEach((element, index) =>
        SWB.wardrobe.paintHammer(element, index, 430, false, { ...save.equip, ...HAMMER_OUTFIT }, true),
      );
    requestAnimationFrame(SWB.wardrobe.forgeFrameHammer);
  }
};

/* porter un ensemble : les danses vont dans la barre d'emotes, le reste sur le boxeur */
SWB.wardrobe.wearSet = function (itemSet) {
  for (const id of itemSet.items) {
    const item = ITEM_BY_ID[id];
    if (item.cat !== "emote") save.equip[item.cat] = id;
    else if (!(save.emoFav || []).includes(id)) SWB.emotes.pickEmote(item);
  }
};

SWB.wardrobe.setWorn = (itemSet) =>
  itemSet.items.every((id) => ITEM_BY_ID[id].cat === "emote" || save.equip[ITEM_BY_ID[id].cat] === id);

SWB.wardrobe.cardHammer = function (itemSet, list, price, n, a) {
  const l = itemSet.exo ? 5 : Math.max(...itemSet.items.map((item) => rarityOf(ITEM_BY_ID[item])[2]));
  const [r, d] = BASE_RARITIES[l] || ["Exotique", "#52ebcf"];
  const f = list.reduce((total, c) => total + ITEM_BY_ID[c].price, 0);
  const u = list.length
    ? itemSet.exo
      ? "Voir les conditions"
      : (a ? "Acheter " : "") + SWB.eco.tag(price)
    : n
      ? "Porté"
      : "Équiper";
  return `<article class="skillCard" style="--tier:${d}"><button data-fit="${itemSet.id}" aria-label="Essayer ${itemSet.name}"><img src="${SWB.chests.setThumb(itemSet)}" alt="">Essayer</button><div><small>${r} · ${itemSet.items.length - list.length}/${itemSet.items.length} acquis</small><b>${itemSet.name.replace("Ensemble ", "")}</b><details><summary>Détail de l’ensemble</summary>${itemSet.items.map((item) => "<div>" + ITEM_BY_ID[item].name + " · " + rarityOf(ITEM_BY_ID[item])[0] + "</div>").join("")}</details><button data-set="${itemSet.id}">${list.length && !itemSet.exo && !a ? "<s>" + f + "</s> " : ""}${u}</button></div></article>`;
};

SWB.wardrobe.mirrorDrawHammer = function (e) {
  const look = { ...save.equip, ...tryOn };
  const lookFrom = SWB.engine.lookFrom(look);
  const pen = previewCtx;
  if (!mirrorMode && !mirrorLocked) {
    previewRig.emo = null;
    previewRig.ox = previewRig.oy = previewRig.sq = 0;
    previewRig.sc = 1;
    SWB.wardrobe.pairWardrobe(pen, e, lookFrom);
    return;
  }
  const gradient = pen.createLinearGradient(0, 0, 0, previewH);
  gradient.addColorStop(0, "#42283b");
  gradient.addColorStop(1, "#19151c");
  pen.fillStyle = gradient;
  pen.fillRect(0, 0, previewW, previewH);
  if (mirrorMode === 5 && !mirrorLocked) {
    SWB.wardrobe.paintHammer(previewCanvas, Math.floor(game.vt / 1240) % 4, game.vt, false, look);
    return;
  }
  for (const l of mirrorLocked ? [-1, 1] : [0]) {
    const lookFrom2 = l === -1 ? SWB.engine.look() : lookFrom;
    const x = previewW * (0.5 + 0.24 * l);
    const f = Math.min(previewH * 0.162, previewW * (l ? 0.085 : 0.16));
    const rig = l === -1 ? comparisonRig : previewRig;
    SWB.wardrobe.poseCosmetic(rig, mirrorMode === 6 && !l ? look.emote : "stance", game.vt, lookFrom2, x, f, true);
    mirrorPass = l ? 0 : mirrorMode === 2 ? 1 : mirrorMode === 4 ? -1 : 0;
    try {
      SWB.catalog.drawFighter(
        pen,
        rig,
        { x: x, y: previewH * 0.21, u: f, ground: previewH * 0.807 },
        lookFrom2,
        e,
        l !== 0 || mirrorMode !== 3,
      );
    } finally {
      mirrorPass = 0;
    }
    pen.fillStyle = "#ffddb7";
    pen.font = "bold 11px 'Barlow Condensed',sans-serif";
    pen.textAlign = "center";
    pen.fillText(
      l ? (l === -1 ? "ACTUEL" : "ESSAI") : ["", "FACE", "PROFIL", "DOS", "PROFIL", "COUPS", "DANSE"][mirrorMode],
      x,
      previewH * 0.95,
    );
  }
};

SWB.wardrobe.rivalHammer = function (fight, bot, hands, n) {
  const playerGeometry = SWB.engine.playerGeometry();
  const hamF = fight.hamF;
  if (!hands[1] || !hamF) return;
  const flight =
    hamF.flight ??
    (hamF.flight = {
      type: bot.att,
      v: 2,
      w: 1,
      sk: 170,
      fl: 200,
      tg: { x: playerGeometry.phx, y: playerGeometry.phy },
    });
  if (bot.phase === "windup") {
    flight.t0 = bot.start;
    flight.w = bot.dur;
    flight.release451 = null;
  }
  if (bot.phase === "strike") {
    flight.sk = bot.dur;
    flight.t0 = bot.start - flight.w;
  }
  if (bot.phase === "follow") {
    flight.fl = bot.dur;
    flight.t0 = bot.start - flight.sk - flight.w;
  }
  fight.flying451 = { a: flight, hands: hands, u: n };
};

SWB.wardrobe.sparkHammer = function (pen, rig, x, y, a, l) {
  if (reducedMotion || save.settings.dfx === "off") return;
  const clockPoseNotification = SWB.render.clockPoseNotification(rig.hamA);
  pen.save();
  pen.globalAlpha *= Math.sin(Math.PI * (clockPoseNotification.strike + clockPoseNotification.returning) * 0.5);
  pen.fillStyle = "#ff544b";
  pen.strokeStyle = "#ff7461";
  pen.lineWidth = 0.04 * a;
  for (const side of [-1, 1]) {
    if (l) {
      pen.beginPath();
      pen.arc(x + side * 0.4 * a, y - 0.15 * a, 0.085 * a, 0, Math.PI * 2);
      pen.fill();
    }
    pen.beginPath();
    pen.arc(
      x,
      y,
      a * 1.14,
      side * 1.57 + clockPoseNotification.strike,
      side * 1.57 + clockPoseNotification.strike + 0.78,
    );
    pen.stroke();
  }
  pen.restore();
};

const HAMMER_ATTACK_LABELS = ["Direct", "Crochet gauche", "Uppercut", "Crochet droit"];

const HAMMER_MOVE_NAMES = [
  "Lancer",
  "Transfert",
  "Ascension",
  "Balancier",
  "Pommeau",
  "Orbite",
  "Raclement",
  "Deux mains",
  "Jugement céleste",
  "Fracture infernale",
  "Résurrection",
  "Rupture infernale",
];

const hammerHistory = new WeakMap();
let forgeMove = 0;
let forgeBackView = false;
let forgeStartedAt = 0;
let forgeLastFrame = 0;
let forgeThumbCursor = 0;
const forgeRigs = new WeakMap();
let mirrorMode = 0;
let mirrorLocked = false;
