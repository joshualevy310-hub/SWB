/* Écran de préparation avant un duel */

SWB.ui.lookThumb = function (equip, t = false) {
  const canvas = document.createElement("canvas");
  canvas.width = 120;
  canvas.height = 150;
  const pen = canvas.getContext("2d");
  if (!t) {
    pen.fillStyle = "#1a2642";
    pen.fillRect(0, 0, 120, 150);
  }
  try {
    const rig = { ox: 0, oy: 0, sc: 1, sq: 0, hit: 0, hitDir: 0, stun: false, phys: newHairPhysics() };
    for (let i = 0; i < 3; i++)
      SWB.catalog.drawFighter(
        pen,
        rig,
        { x: 120 / 2, y: 150 * (t ? 0.21 : 0.3), u: 150 * (t ? 0.178 : 0.2), ground: 150 * (t ? 0.87 : 1.02) },
        SWB.engine.lookFrom(equip),
        16,
        true,
      );
  } catch (err) {
    SWB.engine.reportIncident("ui.lookThumb.1", err);
  }
  return canvas.toDataURL("image/png");
};

SWB.ui.wearPreset = function (equip) {
  save.equip.solar39 = equip.solar39 || "sun";
  /* une tenue enregistrée remplace tout : l'ancien look n'a pas à revenir */
  if (save.whole && !isWhole(equip)) save.whole = null;
  if (equip.gc) {
    save.equip.gc = equip.gc;
  }
  for (const key of Object.keys(equip)) {
    const item = ITEM_BY_ID[equip[key]];
    if (item && item.cat === key && isOwned(item.id)) {
      save.equip[key] = item.id;
    }
  }
  SWB.engine.persist();
  SWB.ui.checkShop();
};

SWB.ui.startPrep = function (match) {
  match.prep = { phase: "look", t0: Date.now(), ready: false, bet: 0 };
  byId("prepVs").textContent =
    "contre " +
    ((net.board.find((t) => t.id === match.oppId) || {}).cc
      ? flagEmoji(net.board.find((t) => t.id === match.oppId).cc) + " "
      : "") +
    playerNameOf(match.oppId) +
    (match.oppPeak ? " · " + match.oppElo + " Elo · pic " + match.oppPeak : "");
  SWB.ui.show("prep");
  requestAnimationFrame(SWB.ui.sizePrep);
  SWB.ui.renderPrep();
  clearInterval(match.prepTimer);
  match.prepTimer = setInterval(() => SWB.ui.prepTick(match), 200);
};

SWB.ui.prepTimeLeft = function (match) {
  const t = (Date.now() - match.prep.t0) / 1000;
  return match.prep.phase === "look" ? 15 - t : 25 - t;
};

SWB.ui.prepTick = function (match) {
  if (net.match !== match || match.finished) {
    clearInterval(match.prepTimer);
    return;
  }
  const prepTimeLeft = SWB.ui.prepTimeLeft(match);
  byId("prepClock").textContent = Math.max(0, Math.ceil(prepTimeLeft));
  if (prepTimeLeft <= 0 && !match.prep.ready) {
    SWB.ui.prepReady(match);
  }
  const oppPrep = match.oppPrep || {};
  if (match.prep.ready && oppPrep.ready) {
    SWB.ui.prepLaunch(match);
  } else {
    if (SWB.ui.prepTimeLeft(match) < -8) {
      clearInterval(match.prepTimer);
      match.finished = true;
      SWB.combat.leaveMatch(match);
      net.match = null;
      SWB.ui.show("online");
      SWB.ui.toast("Duel annulé", "La préparation n’a pas été confirmée.", "Duel");
    }
  }
};

SWB.ui.prepReady = function (match) {
  match.prep.ready = true;
  match.prep.phase = "wait";
  if (match.room) {
    match.room
      .presence({ equip: Object.assign({}, save.equip), prep: { arena: "ar-ring", ready: true, bet: 0 } })
      .catch((err) => SWB.engine.reportIncident("P6493", err));
  }
  SWB.ui.renderPrep();
};

SWB.ui.prepLaunch = function (pvp) {
  if (pvp.started) return;
  clearInterval(pvp.prepTimer);
  game.pvpBet = 0;
  pvp.started = true;
  game.pvp = pvp;
  game.vsKey = "online";
  SWB.combat.start("vs");
};

SWB.ui.renderPrep = function () {
  const match = net.match;
  if (!match || !match.prep) return;
  const t = match.prep.phase === "look";
  byId("prepStep").textContent = t ? "Ta tenue" : "En attente de l'adversaire…";
  byId("prepPv").hidden = !t;
  byId("prepGo").textContent = t ? "Prêt" : "Prêt ✓";
  byId("prepGo").disabled = !t && match.prep.ready;
  if (t) {
    const presets = save.presets || [];
    const items = ITEMS.filter((item) => item.cat === prepCategory && isOwned(item.id));
    byId("prepBody").innerHTML =
      (presets.length
        ? `<div class="prepsec">Tenues enregistrées</div><div class="preprow">${presets.map((preset, index) => `<button type="button" class="prepset" data-ppre="${index}"><img alt="" src="${SWB.ui.lookThumb(preset.equip)}"><span>${preset.name}</span></button>`).join("")}</div>`
        : "") +
      `<div class="prepsec">Ou crée-la maintenant</div><div class="tabs">${PREP_CATEGORIES.map((prepCategory2) => `<button type="button" data-pcat="${prepCategory2}" aria-selected="${prepCategory2 === prepCategory}">${CATEGORIES.find((category) => category.id === prepCategory2).name}</button>`).join("")}</div><div class="prepitems">${items.map((item) => `<button type="button" class="${save.equip[item.cat] === item.id ? "on" : ""}" data-pitem="${item.id}"><span class="sw" style="--sw:${item.color || "#33456b"}"></span>${item.name}</button>`).join("")}</div>`;
  } else byId("prepBody").innerHTML = '<p class="small">Le duel démarre dès que vous êtes prêts tous les deux.</p>';
};

SWB.ui.sizePrep = function () {
  const prepPvEl = byId("prepPv");
  const box = prepPvEl.getBoundingClientRect();
  const devicePixelRatio = Math.min(2, window.devicePixelRatio || 1);
  prepPvEl.width = Math.max(1, box.width) * devicePixelRatio;
  prepPvEl.height = Math.max(1, box.height) * devicePixelRatio;
  prepPvEl.getContext("2d").setTransform(devicePixelRatio, 0, 0, devicePixelRatio, 0, 0);
  prepPvEl._w = box.width;
  prepPvEl._h = box.height;
};

SWB.ui.tryOn = function (item) {
  if (!item || item.cat === "emote" || item.cat === "entree") {
    tryOn = null;
    return;
  }
  tryOn = item.cat === "prem" ? { prem: item.id } : { [item.cat]: item.id };
};

SWB.ui.tryName = function () {
  if (!tryOn) return "";
  if (tryOn.__n) return tryOn.__n;
  const e = Object.values(tryOn)[0];
  return ITEM_BY_ID[e] ? ITEM_BY_ID[e].name : "";
};

const PREP_CATEGORIES = [
  "outfit",
  "gloves",
  "guard",
  "shorts",
  "hair",
  "hcolor",
  "head",
  "mask",
  "face",
  "aura",
  "extra",
  "skin",
  "body",
  "size",
  "entree",
];
let prepCategory = "outfit";
