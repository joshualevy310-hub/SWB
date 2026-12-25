/* Écran de victoire ou de défaite et statistiques du combat */

SWB.duel.fightStatsNew = function () {
  const e = () => ({ jab: 0, hookL: 0, hookR: 0, upper: 0 });
  return {
    tries: e(),
    land: e(),
    dodged: 0,
    feint: 0,
    feintBit: 0,
    combo2: 0,
    combo3: 0,
    comboFull: 0,
    dmg: 0,
    maxHit: 0,
    counters: 0,
    interrupts: 0,
    dodgeTry: 0,
    dodgeOK: { just: 0, perfect: 0, normal: 0, early: 0 },
    taken: 0,
    dmgTaken: 0,
    cut: 0,
    trapped: 0,
    botFeintRead: 0,
    winded: 0,
    endSpent: 0,
    para: 0,
    t0: 0,
  };
};

SWB.duel.richResultOff = function () {
  const overEl = byId("over");
  if (overEl) {
    overEl.classList.remove("rich", "lose", "draw", "demon");
  }
  resultScreen.demon = false;
  const ovRichEl = byId("ovRich");
  if (ovRichEl) {
    ovRichEl.hidden = true;
    ovRichEl.innerHTML = "";
  }
  resultScreen.st = null;
};

SWB.duel.richResult = function (fight, judge, draw) {
  const overEl = byId("over");
  const ovRichEl = byId("ovRich");
  if (!overEl || !ovRichEl || !fight.ps) return;
  overEl.classList.add("rich");
  ovRichEl.hidden = false;
  const myStats = fight.ps;
  const foeStats = fight.bs || {};
  const d = (D) => Object.values(D || {}).reduce((total, $) => total + $, 0);
  const f = d(myStats.tries);
  const u = d(myStats.land);
  const p = d(myStats.dodgeOK);
  const c = (fight.online ? playerNameOf(fight.online.oppId) || "Adversaire" : fight.d.name) || "Adversaire";
  const eloRes = fight.eloRes;
  const chestWon = fight.chestWon;
  const b = Math.max(0, game.hp);
  const botHp = Math.max(0, fight.botHp);
  const v = fight.withdraw47
    ? judge
      ? "Abandon adverse"
      : "Abandon"
    : fight.judge
      ? `Décision des juges · ${fight.judge.label}`
      : fight.koTech
        ? "K.O. technique au round 1"
        : draw
          ? "Égalité au temps"
          : judge
            ? botHp <= 0
              ? fight.taken === 0
                ? "K.O. sans prendre un coup !"
                : "Victoire par K.O."
              : "Victoire aux points"
            : b <= 0
              ? "Mis K.O."
              : "Défaite aux points";
  const list = [];
  const S = fight.sg && game.sg ? game.sg : null;
  const P = S ? (S.lostAt || S.n) - 1 : 0;
  if (S) {
    list.push(
      `<div class="g"><i class="e">\uE105</i><b data-cnt="${P}">0</b><small>table${P > 1 ? "s" : ""} gagnée${P > 1 ? "s" : ""}${S.rec ? " · record" : ""}</small></div>`,
    );
  }
  list.push(
    `<div class="g"><i class="e">\uE113</i><b data-cnt="${S ? S.coins + (game.runCoins || 0) : game.runCoins || 0}">0</b><small>pièces${S ? " (soirée)" : ""}</small></div>`,
  );
  list.push(`<div class="x"><i class="e">★</i><b data-cnt="${game.runXP || 0}">0</b><small>XP de pass</small></div>`);
  if (game.runFans) {
    list.push(
      `<div class="f"><i class="e">\uE10E</i><b data-cnt="${game.runFans}" data-sign="1">0</b><small>fans</small></div>`,
    );
  }
  if (eloRes?.result) {
    list.push(
      `<div class="el"><i class="e">\uE101</i><b>${eloRes.after}</b><small>Elo · ${SWB.network.rankOf(eloRes.after).name}</small></div>`,
    );
  } else if (eloRes?.scout) {
    list.push(
      `<div class="el"><i class="e">\uE101</i><b>${eloRes.scout}/${SCOUT_MATCHES}</b><small>Reconnaissance</small></div>`,
    );
  } else if (eloRes) {
    list.push(
      `<div class="el ${eloRes.after < eloRes.before ? "m" : ""}"><i class="e">\uE101</i><b>${eloRes.after - eloRes.before >= 0 ? "+" : ""}${eloRes.after - eloRes.before}</b><small>Elo · ${eloRes.after}</small></div>`,
    );
  }
  if (chestWon) {
    list.push(
      `<div class="ch" style="--cc:${chestColor(chestWon)}"><canvas data-cht="${chestWon.t}"></canvas><small>${chestName(chestWon)}</small></div>`,
    );
  }
  overEl.classList.toggle("lose", !judge && !draw);
  overEl.classList.toggle("draw", !!draw);
  const demon =
    (judge &&
      save.equip.outfit === "o-hemo-mort" &&
      save.equip.gloves === "g-hemo-sentence" &&
      victoryEmote() === "e-hemo-verdict") ||
    (!judge && !draw && fight.ghost === "demo:carmo");
  resultScreen.demon = demon;
  overEl.classList.toggle("demon", demon);
  if (demon) {
    const koTitleEl = byId("koTitle");
    const textContent = koTitleEl.textContent;
    const $ = textContent.search(/o/i);
    if ($ >= 0) {
      koTitleEl.textContent = "";
      const element = document.createElement("span");
      const canvas = document.createElement("canvas");
      const element2 = document.createElement("span");
      element.textContent = textContent.slice(0, $);
      canvas.className = "hmO";
      element2.textContent = textContent.slice($ + 1);
      koTitleEl.append(element, canvas, element2);
    }
    koTitleEl.classList.add("dmn");
  }
  const k = fight.sg
    ? "Sangsue"
    : fight.ranked
      ? fight.ranked.smurf
        ? "Smurf · classé"
        : "Duel classé"
      : fight.online
        ? fight.online.friendly
          ? "Duel amical"
          : "Duel en ligne"
        : game.vsKey === "stia"
          ? "STIA"
          : fight.career
            ? "Carrière"
            : "Combat 1v1";
  const L = Math.max(0, Math.round((fight.elapsed481 ?? SWB.training.activeFightTime(fight)) / 1000));
  const R = S
    ? `Table ${String(S.lostAt || S.n).padStart(2, "0")} · ${fight.quit ? "Abandon" : "K.O."} · record ${save.bestSg || 0}`
    : `${botHp <= 0 || b <= 0 ? "K.O." : fight.judge ? "Juges" : "Temps"} · Round ${fight.round || 1} · ${Math.floor(L / 60)}:${String(L % 60).padStart(2, "0")}`;
  const I =
    eloRes &&
    !eloRes.scout &&
    eloRes.after > eloRes.before &&
    SWB.network.rankOf(eloRes.after).name !== SWB.network.rankOf(eloRes.before).name;
  ovRichEl.innerHTML = `<div class="ovchip" style="--cc:${judge ? "#ffd23f" : draw ? "#cfd8ea" : "#ff5f5f"}"><i></i>${k}${eloRes && !eloRes.scout ? " · " + SWB.network.rankOf(eloRes.after).name : ""}</div><div class="ovsub">${S ? `${fight.quit ? "Abandon" : "Détrôné"} par ${escapeHtml(c)} à la table ${S.lostAt || S.n} · ${S.healed || 0} PV récupérés en chemin` : v}</div>
    ${I ? `<div class="rank39" style="--rank-tone:${SWB.network.rankOf(eloRes.after).color}">${SWB.catalog.translate("Nouveau rang")} · ${SWB.network.rankOf(eloRes.after).name}<br><small>${HALL_NAMES[rankIndexOf(eloRes.after)][0]}</small></div>` : ""}
    <div class="ovstage ${judge ? "" : "lose"}"><canvas id="ovCv"></canvas><span class="ovtag">${R}</span></div>
    <div class="ovhp"><div class="side"><b>${escapeHtml(displayName() || "Toi")}</b><div class="bar"><u style="background:linear-gradient(90deg,#3fa9ff,#7fd6ff)" data-w="${b}"></u></div><small>${b} PV</small></div><span class="vs">VS</span><div class="side r"><b>${escapeHtml(c)}</b><div class="bar"><u style="background:linear-gradient(90deg,#ff5f5f,#ff8a7a)" data-w="${botHp}"></u></div><small>${botHp} PV</small></div></div>
    <div class="ovrw">${list.map((D, index) => D.replace("<div ", `<div style="animation-delay:${0.45 + index * 0.12}s" `)).join("")}</div>
    ${!fight.offer50 && fight.ranked && !SWB.chests.chestSlots().includes(null) ? '<div style="font-size:14px;color:#ffd281;text-align:center">Coffres pleins · libère une place avant le prochain gain</div>' : ""}
    ${fight.ranked && !game.cash49 && !fight.quit ? '<div style="font-size:14px;text-align:center">Prochaine pièce · ' + Math.floor((save.e43?.cash || 0) / 36000) + " %</div>" : ""}
    ${SWB.combat.reserveOfferMarkup(fight)}<div class="fightRecap"><span><strong>${f ? Math.round((u / f) * 100) + " %" : "–"}</strong>Précision</span><span><strong>${p}</strong>Esquives</span><span><strong>${fight.best46 || (myStats.comboFull ? 3 : u ? 1 : 0)}/3</strong>Meilleure série</span></div>
    <p class="coachTip"><b>Au prochain combat</b> ${SWB.progress.coachStrategy(fight, f, u)}</p>${SWB.account.judgeRival(fight)}${fight.online ? '<p id="verdictBox">' + escapeHtml(fight.notice47 || "") + "</p>" : ""}${fight.rival47 ? SWB.account.cardRival(fight.rival47) : ""}`;
  requestAnimationFrame(() => {
    ovRichEl
      .querySelectorAll(".bar u")
      .forEach((element) => (element.style.width = clamp(+element.dataset.w, 0, 100) + "%"));
    ovRichEl
      .querySelectorAll("circle[data-to]")
      .forEach((element) => element.setAttribute("stroke-dasharray", element.dataset.to));
  });
  const now = performance.now();
  ovRichEl.querySelectorAll("[data-cnt]").forEach((element, index) => {
    const $ = +element.dataset.cnt;
    const G = element.dataset.sign && $ > 0 ? "+" : "";
    const F = () => {
      const ratio = clamp((performance.now() - now - 600 - index * 120) / 900, 0, 1);
      const U = 1 - Math.pow(1 - ratio, 3);
      element.textContent = G + Math.round($ * U).toLocaleString("fr-FR");
      if (ratio < 1 && element.isConnected) {
        requestAnimationFrame(F);
      }
    };
    requestAnimationFrame(F);
  });
  resultScreen.st = {
    ox: 0,
    oy: 0,
    sc: 1,
    sq: 0,
    hit: 0,
    hitDir: 0,
    stun: false,
    phys: newHairPhysics(),
    emo:
      judge && victoryEmote() && !SWB.emotes.isFilmCinematic(victoryEmote())
        ? { id: victoryEmote(), t0: game.vt, loop: true }
        : null,
  };
  if (eloRes?.result) {
    SWB.network.scoutReveal(eloRes.result);
  }
  resultScreen.win = judge;
  resultScreen.draw = draw;
  resultScreen.t0 = performance.now();
  if (judge)
    try {
      setTimeout(() => SFX.trophy(), 250);
    } catch (err) {
      SWB.engine.reportIncident("duel.richResult.1", err);
    }
};

SWB.duel.richResultTick = function (e) {
  if (!resultScreen.st || byId("over").hidden) return;
  const ovCvEl = byId("ovCv");
  if (!ovCvEl) return;
  const clientWidth = ovCvEl.clientWidth;
  const clientHeight = ovCvEl.clientHeight;
  const a = Math.min(2, devicePixelRatio || 1);
  if (!clientWidth) return;
  if (ovCvEl.width !== Math.round(clientWidth * a) || ovCvEl.height !== Math.round(clientHeight * a)) {
    ovCvEl.width = Math.round(clientWidth * a);
    ovCvEl.height = Math.round(clientHeight * a);
  }
  const pen = ovCvEl.getContext("2d");
  pen.setTransform(a, 0, 0, a, 0, 0);
  pen.clearRect(0, 0, clientWidth, clientHeight);
  const r = performance.now() - resultScreen.t0;
  if (resultScreen.demon)
    try {
      SWB.duel.richResultDemonFx(pen, clientWidth, clientHeight, r, a);
    } catch (err) {
      SWB.engine.reportIncident("duel.richResultTick.1", err);
    }
  if (resultScreen.win && !resultScreen.demon) {
    pen.save();
    pen.globalCompositeOperation = "lighter";
    pen.translate(clientWidth / 2, clientHeight * 0.95);
    for (let i = 0; i < 12; i++) {
      pen.rotate((Math.PI * 2) / 12);
      pen.fillStyle = `rgba(255,220,120,${0.05 + 0.03 * Math.sin(r / 500 + i)})`;
      pen.beginPath();
      pen.moveTo(0, 0);
      pen.lineTo(-18, -clientHeight * 1.3);
      pen.lineTo(18, -clientHeight * 1.3);
      pen.fill();
    }
    pen.restore();
    const u = ["#ffd23f", "#ff5fa2", "#5fe3c8", "#7fb4ff", "#ffffff"];
    for (let i = 0; i < 30; i++) {
      const c = (r / 2600 + i * 0.137) % 1;
      const x = (((i * 97) % 100) / 100) * clientWidth + Math.sin(r / 400 + i) * 8;
      const y = c * clientHeight * 1.1 - 10;
      pen.save();
      pen.translate(x, y);
      pen.rotate(r / 200 + i);
      pen.fillStyle = u[i % 5];
      pen.globalAlpha = 0.85;
      pen.fillRect(-4, -2, 8, 4);
      pen.restore();
    }
  }
  const d = clientHeight * 0.165;
  const ground = clientHeight * 0.95;
  try {
    if (!resultScreen.win) {
      SWB.render.stepStance(resultScreen.st, "center", d, e);
    }
    SWB.catalog.drawFighter(
      pen,
      resultScreen.st,
      { x: clientWidth / 2, y: ground - d * 3.35, u: d, ground: ground },
      SWB.engine.look(),
      e,
      true,
    );
  } catch (err) {
    SWB.engine.reportIncident("duel.richResultTick.2", err);
  }
  if (!resultScreen.win) {
    pen.fillStyle = "rgba(10,8,20,.35)";
    pen.fillRect(0, 0, clientWidth, clientHeight);
  }
  document.querySelectorAll("#ovRich canvas[data-cht]").forEach((element) => {
    const clientWidth = element.clientWidth;
    const clientHeight = element.clientHeight;
    if (!clientWidth) return;
    if (element.width !== clientWidth * a) {
      element.width = clientWidth * a;
      element.height = clientHeight * a;
    }
    const pen = element.getContext("2d");
    pen.setTransform(a, 0, 0, a, 0, 0);
    pen.clearRect(0, 0, clientWidth, clientHeight);
    const fight = game.vs && game.vs.chestWon;
    SWB.chests.drawChestArt(pen, element.dataset.cht, clientWidth / 2, clientHeight * 0.58, clientWidth * 0.85, {
      t: performance.now(),
      col: fight ? chestColor(fight) : "#7fb4ff",
      rn: fight ? RANKS[fight.rk || 0][1] : "R",
    });
  });
};

SWB.duel.richResultDemonFx = function (pen, width, clientHeight, n, a) {
  pen.save();
  pen.globalCompositeOperation = "lighter";
  pen.translate(width / 2, clientHeight * 0.95);
  for (let i = 0; i < 12; i++) {
    pen.rotate((Math.PI * 2) / 12);
    pen.fillStyle = `rgba(255,30,50,${0.06 + 0.04 * Math.sin(n / 500 + i)})`;
    pen.beginPath();
    pen.moveTo(0, 0);
    pen.lineTo(-18, -clientHeight * 1.3);
    pen.lineTo(18, -clientHeight * 1.3);
    pen.fill();
  }
  pen.restore();
  for (let i = 0; i < 26; i++) {
    const f = (n / 1500 + i * 0.137) % 1;
    const x = (((i * 97) % 100) / 100) * width + Math.sin(i * 3.1) * 6;
    const y = f * f * clientHeight * 1.15 - 10;
    const c = 6 + (i % 4) * 3;
    pen.fillStyle = i % 3 ? "rgba(170,0,22,0.9)" : "rgba(230,20,40,0.9)";
    pen.beginPath();
    pen.ellipse(x, y, 2.2, c * 0.5, 0, 0, Math.PI * 2);
    pen.fill();
    pen.beginPath();
    pen.arc(x, y + c * 0.4, 2.6, 0, Math.PI * 2);
    pen.fill();
  }
  {
    const gradient = pen.createLinearGradient(0, clientHeight * 0.82, 0, clientHeight);
    gradient.addColorStop(0, "rgba(90,0,12,0)");
    gradient.addColorStop(1, "rgba(110,0,14,0.75)");
    pen.fillStyle = gradient;
    pen.fillRect(0, clientHeight * 0.82, width, clientHeight * 0.18);
  }
  const element = document.querySelector("#koTitle canvas.hmO");
  if (element) {
    const clientWidth = element.clientWidth;
    const clientHeight = element.clientHeight;
    if (clientWidth) {
      if (element.width !== Math.round(clientWidth * a)) {
        element.width = Math.round(clientWidth * a);
        element.height = Math.round(clientHeight * a);
      }
      const pen = element.getContext("2d");
      pen.setTransform(a, 0, 0, a, 0, 0);
      pen.clearRect(0, 0, clientWidth, clientHeight);
      const p = clientWidth / 1.3;
      const c = Math.sin(n / 700) * 0.04;
      SWB.render.drawHammer(
        pen,
        clientWidth / 2,
        clientHeight - p * 0.33 - p * 1.12,
        Math.PI / 2 + c,
        p,
        performance.now(),
        {},
      );
    }
  }
  const ovBloodEl = byId("ovBlood");
  if (ovBloodEl) {
    const clientWidth = ovBloodEl.clientWidth;
    const clientHeight = ovBloodEl.clientHeight;
    if (clientWidth) {
      if (ovBloodEl.width !== Math.round(clientWidth * a) || ovBloodEl.height !== Math.round(clientHeight * a)) {
        ovBloodEl.width = Math.round(clientWidth * a);
        ovBloodEl.height = Math.round(clientHeight * a);
      }
      const pen = ovBloodEl.getContext("2d");
      pen.setTransform(a, 0, 0, a, 0, 0);
      pen.clearRect(0, 0, clientWidth, clientHeight);
      const p = Math.min(1, n / 2200);
      const shardRandom = SWB.ui.shardRandom;
      pen.fillStyle = "#7a000f";
      pen.beginPath();
      pen.moveTo(0, 0);
      pen.lineTo(clientWidth, 0);
      for (let i = 40; i >= 0; i--) {
        const b = (clientWidth * i) / 40;
        const y =
          (8 +
            shardRandom(i + 700) * 28 +
            (shardRandom(i + 800) < 0.45 && (i < 8 || i > 32) ? shardRandom(i + 900) * clientHeight * 0.3 : 0)) *
          p *
          (0.9 + 0.1 * Math.sin(n / 900 + i));
        pen.lineTo(b + clientWidth / 80, 6 + y * 0.15);
        pen.quadraticCurveTo(b + clientWidth / 80, 6 + y, b, 6 + y);
        pen.quadraticCurveTo(b - clientWidth / 80, 6 + y, b - clientWidth / 80, 6 + y * 0.15);
      }
      pen.closePath();
      const gradient = pen.createLinearGradient(0, 0, 0, clientHeight * 0.3);
      gradient.addColorStop(0, "#9a0014");
      gradient.addColorStop(1, "#5a000c");
      pen.fillStyle = gradient;
      pen.fill();
      pen.fillStyle = "rgba(255,120,130,0.25)";
      for (let i = 0; i < 40; i++) {
        const b = (clientWidth * i) / 40;
        const y =
          (8 +
            shardRandom(i + 700) * 28 +
            (shardRandom(i + 800) < 0.45 && (i < 8 || i > 32) ? shardRandom(i + 900) * clientHeight * 0.3 : 0)) *
          p;
        if (y > 20) {
          pen.beginPath();
          pen.ellipse(b - 1.5, 6 + y * 0.7, 1.2, y * 0.2, 0, 0, Math.PI * 2);
          pen.fill();
        }
      }
      for (let i = 0; i < 6; i++) {
        const b = 2600 + shardRandom(i + 1200) * 2400;
        const y = ((n + shardRandom(i + 1300) * b) % b) / b;
        const x = clientWidth * (0.05 + shardRandom(i + 1400) * 0.9);
        const y2 = 30 + y * y * clientHeight;
        pen.fillStyle = `rgba(150,0,20,${0.8 * (1 - y)})`;
        pen.beginPath();
        pen.ellipse(x, y2, 2.4, 5, 0, 0, Math.PI * 2);
        pen.fill();
      }
    }
  }
};

SWB.duel.meterHtml = function (e, t, s) {
  const n = s ? Math.min(100, Math.round((t * 100) / s)) : 0;
  return `<label>${e}<b>${s ? n + " %" : "—"}</b></label><i style="--w:${n}%"></i>`;
};

SWB.duel.tipControl = function (myStats, fight) {
  const s = (l) => Object.values(l).reduce((total, d) => total + d, 0);
  const n = s(myStats.tries);
  const a = s(myStats.land);
  if (fight.repeat33 >= 2 && ATTACKS[fight.last33]) {
    const l = { jab: "Baisse-toi", hookL: "Penche à droite", hookR: "Penche à gauche", upper: "Recule" };
    return (
      ATTACKS[fight.last33].name + " × " + fight.repeat33 + " encaissés. " + l[fight.last33] + " au départ du gant."
    );
  }
  return myStats.winded > 1
    ? "Souffle épuisé " + myStats.winded + " fois. Récupère entre deux séries."
    : myStats.trapped > 1
      ? "Tu as mordu à " + myStats.trapped + " feintes. Attends que le gant parte."
      : myStats.dodgeOK.early >= 2
        ? "Tu pars trop tôt. Attends le début de la frappe."
        : n
          ? myStats.dodged >= 3 && myStats.dodged > a
            ? myStats.dodged + " coups esquivés. Feinte avant de changer de côté."
            : a / n < 0.35
              ? "Seulement " + a + " sur " + n + " placés. Attends une ouverture avant ta série."
              : a >= 3 && !myStats.combo2
                ? "Après un direct, touche une autre zone pour enchaîner."
                : "Varie le rythme pour rester imprévisible."
          : "Observe la garde puis ouvre avec un direct.";
};

SWB.duel.fightStatsHtml = function () {
  const fight = game.vs;
  if (!fight || !fight.ps) return "";
  const myStats = fight.ps;
  const foeStats = fight.bs;
  const n = (h) => Object.values(h).reduce((total, b) => total + b, 0);
  const a = (h, g) => (g ? Math.round((h / g) * 100) + " %" : "–");
  const l = (h, g) => (g ? h / g : 0);
  const r = n(myStats.tries);
  const d = n(myStats.land);
  const f = n(myStats.dodgeOK);
  const u = Math.max(1, Math.round((Math.min(game.t, fight.endAt) - (fight.cStart60 || COUNTDOWN_MS)) / 1000));
  const p = Object.keys(myStats.land).sort((h, g) => myStats.land[g] - myStats.land[h])[0];
  const tipControl = SWB.duel.tipControl(myStats, fight);
  return `<div class="headrow"><h2>Bilan du duel</h2><span>${u} s</span></div>
  <div class="bossFacts">${SWB.combat.statTiles([
    [d, "Touchés"],
    [myStats.taken, "Encaissés"],
    [f, "Esquives"],
  ])}</div>
  <div class="statsPanel"><h4>Ton efficacité</h4>${SWB.duel.meterHtml("Précision", d, r)}${SWB.duel.meterHtml("Esquives réussies", f, f + myStats.taken)}
  ${d ? "<p>Coup le plus placé · " + ATTACKS[p].name + " × " + myStats.land[p] + "</p>" : ""}</div>
  <div class="statsPanel"><h4>Conseil du coin</h4><p>${tipControl}</p></div>
  <details class="dsmore"><summary>Coups et endurance</summary>
  <table class="stt"><tr><th>Technique</th><th>Touchés</th><th>Tentés</th></tr>
  ${Object.keys(myStats.land)
    .map(
      (key) =>
        "<tr><td>" +
        ATTACKS[key].name +
        "</td><td>" +
        myStats.land[key] +
        "</td><td>" +
        myStats.tries[key] +
        "</td></tr>",
    )
    .join("")}</table>
  <p>Contres · ${myStats.counters}　 Combos complets · ${myStats.comboFull}</p><p>Feintes réussies · ${myStats.feintBit}/${myStats.feint}　 Essoufflements · ${myStats.winded}</p></details>
  ${fight.lca ? '<details class="dsmore"><summary>Analyse du duel</summary>' + SWB.duel.reportHtml(fight) + "</details>" : ""}
  <button class="cta" type="button" id="dsClose">Fermer</button>`;
};

SWB.duel.renderStyle = function () {
  const styleProfile = SWB.combat.styleProfile();
  const t = styleProfile.s;
  byId("stName").textContent = styleProfile.name + " · " + STANCES[stanceSide(save.hand)][0];
  byId("stDesc").textContent = styleProfile.desc;
  const stBarsEl = byId("stBars");
  stBarsEl.textContent = "";
  for (const [text, r] of [
    ["Agressivité", styleProfile.m.agg],
    ["Feintes", styleProfile.m.feint],
    ["Contres", styleProfile.m.counter],
    ["Précision", styleProfile.m.precision],
    ["Défense", styleProfile.m.defense],
    ["Sang-froid", styleProfile.m.calm],
    ["Interruptions", styleProfile.m.interrupt],
  ]) {
    const element = document.createElement("span");
    element.textContent = text;
    const element2 = document.createElement("i");
    const element3 = document.createElement("b");
    element3.style.width = Math.round(r * 100) + "%";
    element2.appendChild(element3);
    stBarsEl.appendChild(element);
    stBarsEl.appendChild(element2);
  }
  byId("cloneGo").disabled = !styleProfile.ready;
  SWB.network.renderGhosts();
  const n = Math.max(0, 25 - t.attacks);
  const a = Math.max(0, 20 - styleProfile.dod);
  byId("cloneNote").textContent = styleProfile.ready
    ? "Ton fantôme est prêt : il attaque avec tes coups préférés, feinte autant que toi, enchaîne à ton rythme et esquive comme toi."
    : `Ton fantôme n'est pas encore prêt : encore ${n} attaque${n > 1 ? "s" : ""} en combat 1v1 et ${a} esquive${a > 1 ? "s" : ""} (tous modes).`;
};

const victoryEmote = () => {
  const emote = save.equip.emote;
  return emote && ITEM_BY_ID[emote] && ITEM_BY_ID[emote].fin && isOwned(emote) && EMOTES[emote] && emoteAllowed(emote)
    ? emote
    : null;
};
