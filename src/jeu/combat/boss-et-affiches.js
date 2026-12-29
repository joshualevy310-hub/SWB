/* Boss, affiches de combat et écran de résultat */

SWB.combat.fighterIdentity = function (rival) {
  return (
    {
      colosse: ["#ffac47", "#4c231e", "PUISSANCE", "Reste mobile. Il accélère à mi-vie."],
      ombre: ["#c297ff", "#251544", "FEINTES", "Attends le départ du gant pour esquiver."],
      furieux: ["#ff5147", "#59182c", "PRESSION", "Garde ton rythme pendant ses séries de six."],
      maitre: ["#68f3cf", "#113d44", "PRÉCISION", "Esquive au dernier instant pour pouvoir contrer."],
      voyou: ["#ffa849", "#263047"],
      rapide: ["#bf86ff", "#352452"],
      bagarreur: ["#ff5955", "#432131"],
      costaud: ["#57ebbc", "#153e41"],
    }[rival] || ["#ffac47", "#292337"]
  );
};

/* part : "mask" (la tête), "legs" (le pantalon) ou "vest" (la veste) */
SWB.combat.drawRivalPortrait = function (pen, body, rival, variant, part) {
  const [l, color, d] = SWB.combat.fighterIdentity(rival);
  const color2 = "#0b0e18";
  const u = !!d;
  const p = rival === "colosse" ? 0.86 : rival === "costaud" ? 0.72 : u ? 0.64 : 0.53;
  pen.save();
  pen.translate(body.x, body.hy);
  pen.scale(body.u, body.u);
  pen.lineJoin = "round";
  pen.lineCap = "round";
  const c = (color, b, lineWidth = 0.045) => {
    pen.beginPath();
    for (let v = 0; v < b.length; v += 2) pen.lineTo(b[v], b[v + 1]);
    pen.closePath();
    pen.fillStyle = color;
    pen.fill();
    if (lineWidth) {
      pen.strokeStyle = color2;
      pen.lineWidth = lineWidth;
      pen.stroke();
    }
  };
  const h = (color, lineWidth, ...y) => {
    pen.strokeStyle = color;
    pen.lineWidth = lineWidth;
    SWB.engine.line(pen, ...y);
  };
  if (part === "mask")
    if (rival === "colosse") {
      c(
        "#3a2326",
        [
          -0.55, 0.14, -0.49, -0.35, -0.24, -0.58, 0.24, -0.58, 0.49, -0.35, 0.55, 0.14, 0.42, 0.42, 0.19, 0.54, -0.19,
          0.54, -0.42, 0.42,
        ],
      );
      c(color2, [-0.46, -0.19, 0, -0.08, 0.46, -0.19, 0.35, 0.08, 0, 0.19, -0.35, 0.08]);
      for (const side of [-1, 1]) {
        h(l, 0.07, side * 0.12, 0.026, side * 0.36, -0.046);
        h(l, 0.063, side * 0.38, 0.17, side * 0.26, 0.36);
        h("#ffc670", 0.045, side * 0.43, -0.29, side * 0.2, -0.44);
      }
      for (let g = -1; g < 2; g++) h("#f59945", 0.041, g * 0.105, 0.25, g * 0.105, 0.44);
    } else if (rival === "ombre" || rival === "rapide") {
      c(color, [-0.62, 0.49, -0.54, -0.31, 0, -0.73, 0.54, -0.31, 0.62, 0.49, 0, 0.69]);
      c(color2, [-0.44, 0.02, 0, -0.42, 0.44, 0.02, 0.28, 0.4, 0, 0.57, -0.28, 0.4]);
      for (const side of [-1, 1]) {
        h(l, 0.05, 0, -0.52, side * 0.46, -0.05);
        h(l, 0.056, side * 0.11, 0.08, side * 0.31, 0);
      }
      h(l, 0.045, -0.36, 0.32, 0, 0.46, 0.36, 0.32);
    } else if (rival === "maitre") {
      c("#eff6e7", [-0.35, 0.13, 0, 0.24, 0.35, 0.13, 0.24, 0.47, 0, 0.72, -0.24, 0.47]);
      h(color2, 0.1, -0.46, -0.24, 0.46, -0.24);
      h(l, 0.043, -0.44, -0.23, 0.44, -0.23);
      pen.fillStyle = color2;
      SWB.engine.circle(pen, 0, -0.55, 0.18);
      pen.fill();
      h(l, 0.045, -0.1, -0.43, 0.1, -0.43);
    } else if (rival === "furieux") {
      c(
        "#d63922",
        [
          -0.43, -0.23, -0.52, -0.65, -0.25, -0.46, -0.17, -0.82, 0, -0.52, 0.23, -0.73, 0.23, -0.5, 0.51, -0.61, 0.39,
          -0.2,
        ],
      );
      h("#ffae42", 0.07, -0.37, -0.29, 0, -0.36, 0.37, -0.29);
      c(color2, [-0.44, 0.12, 0, 0.23, 0.44, 0.12, 0.27, 0.46, 0, 0.56, -0.27, 0.46]);
      h(l, 0.06, -0.21, 0.28, 0, 0.38, 0.21, 0.28);
    } else {
      c(color, [-0.47, 0.07, 0, 0.16, 0.47, 0.07, 0.39, 0.42, 0, 0.66, -0.39, 0.42]);
      for (let i = 0; i < 3; i++) h(l, 0.037, -0.18 + i * 0.135, 0.36, -0.1 + i * 0.135, 0.25);
      if (rival === "costaud" || variant) {
        h(color2, 0.17, -0.47, -0.025, 0.47, -0.025);
        h(l, 0.033, -0.31, -0.04, -0.13, -0.04, 0.01, -0.01);
      }
      if (rival === "voyou") {
        h(variant ? color2 : l, 0.16, -0.42, -0.22, 0.42, -0.22);
        h(l, 0.075, -0.45, -0.29, 0.43, -0.29);
      }
    }
  else if (part === "legs")
    for (const side of [-1, 1]) {
      const leg = body.legs[side];
      const v = (L) => (L - body.x) / body.u;
      const A = (L) => (L - body.hy) / body.u;
      const S = v(leg.kx);
      const P = A(leg.ky);
      const x = v(leg.fx);
      const k = A(leg.fy);
      h(color2, 0.34, side * 0.12, 1.92, S, P, x, k);
      h(color, 0.25, side * 0.12, 1.92, S, P, x, k);
      h(l, 0.036, side * 0.23, 2.1, S + side * 0.075, P, x + side * 0.065, k - 0.22);
      h(color2, 0.18, x, k - 0.02, x + side * 0.2, k);
      h(l, 0.04, x - side * 0.07, k + 0.072, x + side * 0.26, k + 0.072);
    }
  else {
    const gradient = pen.createLinearGradient(-p, 0, p, 0.1);
    gradient.addColorStop(0, color);
    gradient.addColorStop(0.49, color2);
    gradient.addColorStop(1, color);
    c(gradient, [-0.34, 0.48, -p, 0.68, -p * 0.75, 1.39, -0.43, 2.02, 0.43, 2.02, p * 0.75, 1.39, p, 0.68, 0.34, 0.48]);
    for (const side of [-1, 1]) {
      h("#ffffff35", 0.028, side * 0.33, 0.51, side * (p - 0.045), 0.69, side * (p * 0.75 - 0.035), 1.34);
      h("#00000065", 0.055, side * 0.36, 1.79, side * 0.21, 1.72);
    }
    h(l, 0.055, -0.42, 1.88, 0.42, 1.88);
    if (rival === "maitre") {
      c("#e7eee6", [-p, 0.65, -0.25, 0.48, 0.41, 1.82, -0.41, 1.82, -0.52, 1.35]);
      h(color, 0.17, 0.34, 0.56, -0.39, 1.76);
      h(l, 0.043, 0.41, 0.61, -0.3, 1.78);
      h("#cf3d39", 0.15, -0.43, 1.77, 0.43, 1.77);
      h("#cf3d39", 0.12, 0.2, 1.8, 0.4, 2.35);
    } else if (rival === "colosse") {
      for (const side of [-1, 1]) {
        c("#643328", [
          side * 0.12,
          0.72,
          side * 0.48,
          0.46,
          side * 0.93,
          0.6,
          side * 0.96,
          0.94,
          side * 0.64,
          1.05,
          side * 0.18,
          0.95,
        ]);
        h(l, 0.08, side * 0.36, 0.64, side * 0.72, 0.7, side * 0.84, 0.84);
        h(l, 0.06, side * 0.62, 1.12, side * 0.38, 1.46, side * 0.19, 1.49);
      }
      c(l, [-0.24, 1.26, -0.1, 1.34, 0, 1.17, 0.1, 1.34, 0.24, 1.26, 0.15, 1.55, -0.15, 1.55], 0);
    } else if (rival === "furieux") {
      for (const side of [-1, 1])
        c(l, [side * 0.4, 1.83, side * 0.57, 1.1, side * 0.3, 1.48, side * 0.25, 0.9, side * 0.07, 1.67, 0, 1.84], 0);
      h("#ffe19b", 0.06, -0.18, 1.82, 0, 1.43, 0.2, 1.82);
    } else {
      for (const side of [-1, 1]) {
        h(l, 0.065, side * 0.2, 0.56, side * (p - 0.02), 0.71, side * (p - 0.08), 1.03);
        h("#b2b9cb", 0.028, side * 0.18, 0.72, side * 0.16, 1.16);
        h("#6f8198", 0.04, side * 0.39, 1.43, side * 0.18, 1.59);
      }
      if (rival === "ombre")
        for (let i = 0; i < 3; i++) h(l, 0.05, -0.3, 1.12 + i * 0.19, 0, 1.27 + i * 0.19, 0.3, 1.12 + i * 0.19);
      else {
        pen.fillStyle = l;
        pen.font = "italic 900 .31px sans-serif";
        pen.textAlign = "center";
        pen.fillText(variant ? "IX" : "07", 0, 1.43);
      }
    }
  }
  pen.restore();
};

SWB.combat.drawPoster = function (element, rival) {
  const pen = element.getContext("2d");
  const n = 94;
  pen.setTransform(1, 0, 0, 1, 0, 0);
  pen.clearRect(0, 0, 400, 400);
  const a = ctx;
  ctx = pen;
  try {
    if (rival === "classic") {
      SWB.combat.drawPortrait(pen, 400, 400, SWB.engine.look(), false);
      return;
    }
    const boss = BOSSES.find((boss) => boss.id === rival);
    SWB.render.drawFoe({ x: 200, u: n, hy: 99, neck: 99 + 0.55 * n, hip: 99 + 1.95 * n, fy: 99 + 3.55 * n }, null, {
      rival: rival,
      glove: SWB.combat.fighterIdentity(rival)[0],
      big: !!boss,
      hat: boss ? "none" : "cap",
      hatCol: SWB.combat.fighterIdentity(rival)[0],
      fist: true,
    });
  } finally {
    ctx = a;
  }
};

SWB.combat.renderBossPage = function (boss) {
  const [t, s, text] = SWB.combat.fighterIdentity(boss.id);
  const bossScrEl = byId("bossScr");
  bossScrEl.style.setProperty("--tone", t);
  bossScrEl.style.setProperty("--shade", s);
  byId("bossRole").textContent = text;
  byId("bossNumbers").innerHTML = SWB.combat.statTiles([
    [boss.hp, "PV"],
    [boss.dmg, "Dégâts"],
    [boss.comboMax, "Série max."],
  ]);
  SWB.combat.drawPoster(byId("bossPicture"), boss.id);
};

SWB.combat.statTiles = function (list) {
  return list.map(([t, s]) => "<div><strong>" + t + "</strong><small>" + s + "</small></div>").join("");
};

SWB.combat.renderResult = function (e = false, t = false) {
  const boss = game.boss && game.boss.B;
  const n = game.game === "urban" && !boss;
  const text = boss ? boss.name : n ? "Urbain" : game.game === "ultimate" ? "Ultime" : "Classique";
  const overEl = byId("over");
  const end2El = byId("endCanvas");
  const rival = boss ? boss.id : n ? "voyou" : game.game === "classic" ? "classic" : "rapide";
  overEl.classList.add("resultScreen");
  overEl.style.setProperty(
    "--tone",
    e
      ? "#67edbf"
      : n
        ? "#ff8553"
        : rival === "classic"
          ? "#75baff"
          : boss
            ? SWB.combat.fighterIdentity(rival)[0]
            : "#ff6356",
  );
  end2El.hidden = false;
  byId("endMode").textContent = text;
  byId("endTitle").textContent = e ? "Victoire" : "K.O.";
  document.getElementById("endTitle").classList.toggle("victory", e);
  byId("endSub").textContent = t
    ? "Nouveau record"
    : boss
      ? e
        ? "Boss vaincu"
        : Math.round(100 * (1 - clamp((game.enemies[0]?.hp ?? boss.hp) / boss.hp, 0, 1))) + " % de dégâts"
      : n
        ? "Vague " + String(game.wave).padStart(2, "0")
        : rival === "classic"
          ? "Round " + game.round
          : "Série de " + game.streak;
  byId("endTip").textContent = boss
    ? e
      ? "Défi de la semaine réussi."
      : SWB.combat.fighterIdentity(boss.id)[3]
    : rival === "classic"
      ? "Garde les yeux sur le gant et esquive au départ du coup."
      : n
        ? game.counters
          ? "Garde un œil sur le prochain attaquant pendant tes contres."
          : "Après une esquive, contre dès que le cercle doré apparaît."
        : "Observe le départ du gant avant de bouger.";
  SWB.combat.drawPoster(byId("endPicture"), rival);
  SWB.chests.renderModeChest();
};

SWB.combat.drawAthlete = function (pen, point, point2, n, a, l, color) {
  pen.save();
  pen.transform(n * (1 - 0.64 * a), 0, point2.x - point.x, point2.y - point.y, point.x, point.y);
  const path = new Path2D(
    "M-.16 0 Q-.6 .02 -.7 .13 Q-.65 .32 -.48 .5 Q-.32 .67 -.31 .96 L.31 .96 Q.32 .67 .48 .5 Q.65 .32 .7 .13 Q.6 .02 .16 0 Z",
  );
  pen.fillStyle = color;
  pen.fill(path);
  pen.strokeStyle = "#121620";
  pen.lineWidth = 0.043;
  pen.stroke(path);
  pen.clip(path);
  const gradient = pen.createLinearGradient(-0.64, 0, 0.64, 0.2);
  gradient.addColorStop(0, "#0005");
  gradient.addColorStop(0.4, "#fff2");
  gradient.addColorStop(0.85, "#0002");
  gradient.addColorStop(1, "#0006");
  pen.fillStyle = gradient;
  pen.fill(path);
  for (let side of [-1, 1]) {
    pen.save();
    pen.scale(side, 1);
    pen.lineCap = "round";
    pen.fillStyle = "rgba(25,14,20,.18)";
    pen.fill(new Path2D(l ? "M.03 .29 Q.28 .39 .58 .24 Q.52 .47 .04 .38Z" : "M.03 .12 L.55 .06 Q.37 .33 .06 .51Z"));
    pen.strokeStyle = "rgba(30,18,24,.34)";
    pen.lineWidth = 0.019;
    pen.stroke(
      new Path2D(
        l
          ? "M.04 .14 Q.22 .07 .43 .12 M.45 .46 Q.24 .59 .24 .83"
          : "M.14 .47 Q.23 .26 .51 .26 M.45 .5 Q.26 .77 .09 .86",
      ),
    );
    if (l)
      for (let c of [0.51, 0.65, 0.79]) {
        pen.beginPath();
        pen.moveTo(0.04, c);
        pen.quadraticCurveTo(0.12, c + 0.028, 0.2, c - 0.01);
        pen.stroke();
      }
    pen.restore();
  }
  pen.strokeStyle = l ? "#ffffff4d" : "#fff4d75c";
  pen.lineWidth = 0.024;
  for (const side of [-1, 1]) {
    pen.beginPath();
    pen.moveTo(0.12 * side, 0.055);
    pen.quadraticCurveTo(0.47 * side, 0.062, 0.61 * side, 0.14);
    pen.stroke();
    if (!l) {
      pen.beginPath();
      pen.moveTo(0.52 * side, 0.24);
      pen.quadraticCurveTo(0.2 * side, 0.31, 0.096 * side, 0.57);
      pen.stroke();
    }
  }
  pen.restore();
  const path2 = new Path2D();
  path2.addPath(path, new DOMMatrix([n * (1 - 0.64 * a), 0, point2.x - point.x, point2.y - point.y, point.x, point.y]));
  return path2;
};

SWB.combat.weekIndex = () => Math.round(Date.parse(SWB.emotes.weekKey()) / (7 * DAY_MS));

SWB.combat.eventState = function () {
  const weekIndex = SWB.combat.weekIndex();
  if (!save.event || save.event.week !== weekIndex) {
    save.event = { week: weekIndex, prog: {}, done: {} };
  }
  return save.event;
};

SWB.combat.eventAdd = function (e, t = 1) {
  if (!game.boss) return;
  const eventState = SWB.combat.eventState();
  const weeklyBoss2 = weeklyBoss();
  for (const eventGoal of EVENT_GOALS)
    if (
      !(eventGoal.key !== e || eventState.done[eventGoal.id]) &&
      ((eventState.prog[eventGoal.id] = (eventState.prog[eventGoal.id] || 0) + t),
      eventState.prog[eventGoal.id] >= eventGoal.goal)
    ) {
      eventState.done[eventGoal.id] = true;
      SWB.progress.recordTransaction(eventGoal.r, "Défi Boss");
      let sub = `+${eventGoal.r} pièces`;
      if (eventGoal.item) {
        if (isHiddenGhost(weeklyBoss2.reward)) {
          SWB.progress.grantReward(30);
          sub = `+${eventGoal.r + 30} pièces · récompense du boss`;
        } else {
          save.owned[weeklyBoss2.reward] = true;
          sub += ` · ${ITEM_BY_ID[weeklyBoss2.reward].name} débloqué`;
        }
      }
      SWB.ui.toast(eventGoal.txt, sub, "Défi du boss réussi");
    }
  SWB.engine.persist();
};

SWB.combat.bossEnd = function (e) {
  if (game.mode === "over") return;
  game.mode = "over";
  SWB.network.logRun("boss", e ? "win" : "loss");
  const t = game.boss.B;
  if (e) {
    SWB.progress.addDaily("bosswin");
    SWB.ui.unlock("boss1");
    save.bossBeat = save.bossBeat || {};
    save.bossBeat[t.id] = 1;
    {
      const item = ITEMS.find((item) => item.bossAura === t.id && isOut(item));
      if (item && !save.owned[item.id]) {
        save.owned[item.id] = true;
        setTimeout(() => SWB.ui.toast(item.name, "Aura de boss débloquée", "Boss"), 1400);
      }
    }
    if (Object.keys(save.bossBeat).length >= 4) {
      SWB.ui.unlock("boss4");
    }
    SWB.combat.eventAdd("bwin");
    if (game.bossHits < 3) {
      SWB.combat.eventAdd("bclean");
    }
    if (game.boss.rage && !game.boss.rageHit) {
      SWB.ui.unlock("b-rage");
    }
  }
  SWB.ui.fx(e ? "BOSS VAINCU" : "K.O.", viewW / 2, viewH * 0.35, e ? COLORS.gold : COLORS.red, 56, 1400);
  const runId = game.runId;
  setTimeout(() => {
    if (game.runId !== runId || game.mode !== "over") return;
    byId("koTitle").textContent = e ? "Victoire" : "K.O.";
    byId("koTitle").className = e ? "win" : "ko";
    const enemy = game.enemies[0];
    [
      ["Esquives", game.dodges],
      ["PV du boss", e ? "0" : `${Math.max(0, enemy ? enemy.hp : 0)}/${t.hp}`],
      ["Contres", game.counters],
      ["Coups encaissés", game.bossHits],
    ].forEach(([label, value], index) => {
      SWB.ui.resultLine(index + 1, label, value);
    });
    SWB.ui.renderGain();
    byId("again").textContent = e ? "Rejouer" : "Réessayer";
    SWB.combat.renderResult(e);
    byId("endTip").hidden = false;
    game.player.stance = "center";
    SWB.combat.paintPad();
    SWB.ui.show("over");
  }, 1000);
};

SWB.combat.drawPortrait = function (pen, width, height, look, a) {
  pen.save();
  try {
    pen.clearRect(0, 0, width, height);
    const l = width * (a ? 0.45 : 0.31);
    SWB.catalog.drawFighter(
      pen,
      { ox: 0, oy: 0, sc: 1, sq: 0, hit: 0, hitDir: 0, phys: newHairPhysics() },
      { x: width * 0.5, y: height * (a ? 0.43 : 0.32), u: l, ground: height * 1.6 },
      look,
      16,
      true,
    );
  } finally {
    pen.restore();
  }
};

/* le bandeau des modes de rue : portrait, points de vie, adversaires restants. Complète `show` (interface/combat.js). */
SWB.combat.updateHud = function (game2, show) {
  const target = byId("hpLbl").closest("header");
  const live = ["urban", "ultimate", "classic"].includes(game2) && !game.tuto;
  const boss = live && game.boss;
  const street = live && game2 !== "ultimate";
  const few = street && game2 !== "classic" && !boss && game.streak < 2;
  hudWrite("score", "fontSize", live && String(game.score).length > 5 ? "16px" : "");
  hudWrite("hudPause", "hidden", !live || game.mode !== "play");
  const ink = boss ? SWB.combat.fighterIdentity(boss.B.id)[0] : "";
  const count = few ? standingEnemies().length : 0;
  const state = [live, !!boss, game2 === "ultimate", ink, few, count].join();
  if (target.state !== state) {
    target.state = state;
    target.classList.toggle("liveHud", live);
    target.classList.toggle("bossHud", !!boss);
    if (live) target.classList.toggle("hudSpeed", game2 === "ultimate");
    if (street && boss) target.style.setProperty("--hud-ink", ink);
    else if (live && !boss) target.style.removeProperty("--hud-ink");
    if (few) byId("combo").setAttribute("aria-label", count + " en face");
    else byId("combo").removeAttribute("aria-label");
  }
  if (!live) return;
  if (target.run3 !== game.runId) {
    target.run3 = game.runId;
    try {
      SWB.combat.drawPortrait(byId("hudPortrait").getContext("2d"), 136, 136, SWB.engine.look(), true);
    } catch (err) {
      SWB.engine.reportIncident("hudPortrait", err);
    }
  }
  if (!street) return;
  const hp = Math.max(0, Math.round(game.hp));
  show.label = hp + " PV";
  hudWrite("hudLoss", "width", Math.min(100, hp) + "%");
  if (game2 === "classic") return;
  show.round = boss ? "Boss" : game.free ? "Libre" : "Vague " + String(game.wave).padStart(2, "0");
  if (boss) {
    show.score = game.counters;
    show.combo = "Contres";
  } else if (few) {
    show.combo =
      '<svg width="12" height="13" viewBox="0 0 16 16" fill="currentColor"><circle cx="8" cy="4" r="4"/><path d="M1 16Q1 9 8 9Q15 9 15 16Z"/></svg>'.repeat(
        Math.min(count, 5),
      );
  }
};

SWB.combat.drawBossBar = function (enemy) {
  const boss = game.boss;
  const s = boss.B;
  const pen = ctx;
  const a = Math.max(0, enemy.hp);
  const last3 = a / s.hp;
  const r = !!boss.rage;
  const [d, color] = SWB.combat.fighterIdentity(s.id);
  const color2 = r ? "#ff5749" : d;
  if (boss.pic3 !== s.id) {
    boss.pic3 = s.id;
    boss.cv3 = document.createElement("canvas");
    boss.cv3.width = boss.cv3.height = 400;
    SWB.combat.drawPoster(boss.cv3, s.id);
    boss.start3 = game.vt;
    boss.last3 = 1;
    boss.trail3 = 1;
  }
  if (boss.last3 !== last3) {
    boss.trail3 = boss.last3;
    boss.last3 = last3;
    boss.hit3 = game.vt;
  }
  const p = reducedMotion ? 1 : clamp((game.vt - boss.start3) / 360, 0, 1);
  const c = Math.min(viewW - 20, 484);
  pen.save();
  pen.translate((viewW - c) / 2, 6 - 64 * Math.pow(1 - p, 3));
  const path = new Path2D("M0 0H" + c + "L" + (c - 10) + " 52H0Z");
  pen.fillStyle = "#090c18ee";
  pen.fill(path);
  pen.save();
  pen.clip(path);
  pen.fillStyle = color;
  pen.fillRect(0, 0, 56, 52);
  pen.drawImage(boss.cv3, 68, 0, 264, 248, 0, 0, 56, 53);
  pen.fillStyle = color2;
  pen.fillRect(55, 0, 3, 52);
  pen.globalAlpha = 0.12;
  for (let i = 0; i < 5; i++) {
    pen.beginPath();
    pen.moveTo(c - i * 8, 0);
    pen.lineTo(c - 22 - i * 8, 52);
    pen.lineWidth = 4;
    pen.strokeStyle = color2;
    pen.stroke();
  }
  pen.restore();
  pen.textAlign = "left";
  pen.textBaseline = "middle";
  pen.fillStyle = "#fff";
  pen.font = "400 16px Anton,Impact,sans-serif";
  pen.fillText(s.name.toUpperCase(), 67, 15, c - 201);
  pen.font = "800 10px 'Barlow Condensed',sans-serif";
  pen.textAlign = "right";
  pen.fillStyle = color2;
  pen.fillText(r ? "RAGE" : "PHASE 1", c - 87, 15);
  pen.fillStyle = "#fff";
  pen.fillText(a + "/" + s.hp + " PV", c - 17, 15);
  pen.translate(67, 29);
  pen.transform(1, 0, -0.22, 1, 0, 0);
  const width = c - 86;
  pen.fillStyle = "#373848";
  pen.fillRect(0, 0, width, 13);
  const b = 1 - clamp((game.vt - (boss.hit3 ?? -2000) - 110) / 380, 0, 1);
  if (!reducedMotion) {
    pen.fillStyle = "#fff2ca";
    pen.fillRect(0, 0, width * lerp(last3, boss.trail3, b), 13);
  }
  pen.fillStyle = color2;
  pen.fillRect(0, 0, width * last3, 13);
  pen.fillStyle = "#ffffff40";
  pen.fillRect(0, 0, width * last3, 3);
  pen.fillStyle = "#090c18";
  for (let i = 1; i < 10; i++) pen.fillRect((i * width) / 10 - 1, 0, i === 5 ? 4 : 1, 13);
  if (r) {
    pen.fillStyle = "#ff5948";
    pen.globalAlpha = reducedMotion ? 1 : 0.65 + 0.35 * Math.sin(game.vt / 120);
    pen.fillRect(0, 16, width, 2);
  }
  pen.restore();
};

SWB.combat.drawSleeve = function (pen, outfit, point, list, scaleY) {
  if (!outfit.sleeveCol) {
    pen.save();
    pen.translate(point.x, point.y);
    pen.rotate(Math.atan2(list[3] - point.y, list[2] - point.x));
    const distance = Math.hypot(list[3] - point.y, list[2] - point.x);
    pen.scale(distance, scaleY);
    pen.beginPath();
    pen.rect(0, -0.48, 1, 0.96);
    pen.clip();
    if (outfit.camo)
      for (let i = 0; i < 4; i++) {
        pen.fillStyle = outfit.camo[i];
        pen.beginPath();
        pen.ellipse(0.14 + 0.24 * i, i % 2 ? 0.2 : -0.23, 0.17, 0.34, 0.2, 0, Math.PI * 2);
        pen.fill();
      }
    if (outfit.hstripes || outfit.fx === "rank" || outfit.fx === "mort" || outfit.fx === "exo") {
      pen.fillStyle = outfit.hstripes || outfit.stripe || (outfit.fx === "mort" ? "#de2338" : "#a6fdff");
      pen.fillRect(0.56, -0.5, 0.1, 1);
      pen.fillRect(0.74, -0.5, 0.045, 1);
    }
    pen.fillStyle = "#ffffff2a";
    pen.fillRect(0, -0.41, 1, 0.12);
    pen.fillStyle = "#05082230";
    pen.fillRect(0, 0.27, 1, 0.22);
    pen.restore();
  }
};

SWB.ui.renderBoss = function () {
  const weeklyBoss2 = weeklyBoss();
  const eventState = SWB.combat.eventState();
  SWB.combat.renderBossPage(weeklyBoss2);
  byId("bName").textContent = weeklyBoss2.name;
  byId("bSub").textContent = weeklyBoss2.sub;
  byId("bReward").textContent = isHiddenGhost(weeklyBoss2.reward)
    ? "Récompense : 30 pièces en bonus"
    : `Récompense exclusive : ${ITEM_BY_ID[weeklyBoss2.reward].name}${save.owned[weeklyBoss2.reward] ? " (obtenue)" : ""}`;
  const bListEl = byId("bList");
  bListEl.textContent = "";
  for (const eventGoal of EVENT_GOALS) {
    const goal = Math.min(eventGoal.goal, eventState.prog[eventGoal.id] || 0);
    const d = !!eventState.done[eventGoal.id];
    const element = document.createElement("li");
    element.className = d ? "got" : "";
    element.innerHTML =
      '<span class="ct"></span><span class="cr"><i class="coin"></i><b></b></span><span class="cb"><i></i></span><span class="cp"></span>';
    element.querySelector(".ct").textContent = eventGoal.txt;
    element.querySelector(".cr b").textContent = eventGoal.r;
    element.querySelector(".cb i").style.width = (goal / eventGoal.goal) * 100 + "%";
    element.querySelector(".cp").textContent = d ? "Réussi" : `${goal}/${eventGoal.goal}`;
    bListEl.appendChild(element);
  }
  const a = 7 - weekDay();
  byId("bTime").textContent = `Nouveau boss dans ${a} jour${a > 1 ? "s" : ""}.`;
};

SWB.ui.renderFightPick = function () {
  SWB.duel.renderStyle();
  const vsWins = save.vsWins || {};
  document.querySelectorAll("[data-vs]").forEach((element) => {
    element.querySelector("em").textContent =
      `${vsWins[element.dataset.vs] || 0} victoire${(vsWins[element.dataset.vs] || 0) > 1 ? "s" : ""} · gains au temps de jeu`;
  });
};
