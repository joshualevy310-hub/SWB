/* Marteau prêté pour un essai */

SWB.ui.activeLoan = function (e = serverNow()) {
  const t = save.loan45;
  return !!t && !t.done && Number.isSafeInteger(t.start) && e >= t.start && e - t.start < 14 * 864e5;
};

SWB.ui.expireLoan = function (e = true) {
  const t = save.loan45;
  const s = "g-hemo-sentence";
  const endHammer = SWB.wardrobe.endHammer();
  if (!t || t.done || SWB.ui.activeLoan()) {
    if (endHammer && e) {
      SWB.engine.persist();
    }
    return endHammer;
  }
  t.done = true;
  if (!SWB.wardrobe.hasDemonLoan() && !save.owned[s] && save.equip.gloves === s) {
    const previous = t.previous;
    save.equip.gloves =
      previous !== s &&
      ITEM_BY_ID[previous]?.cat === "gloves" &&
      (save.owned[previous] || ITEM_BY_ID[previous].price === 0)
        ? previous
        : DEFAULT_SAVE.equip.gloves;
  }
  if (e) {
    SWB.engine.persist();
  }
  return true;
};

SWB.ui.panelLoan = function () {
  SWB.wardrobe.panelHammer();
  const loanEl = byId("hammerLoan");
  const t = "g-hemo-sentence";
  const sound = save.loan45;
  loanEl.hidden =
    shopTab !== "vest" ||
    wardrobeSection !== "gloves" ||
    !!save.owned[t] ||
    (!SWB.ui.hasLabAccess() && !SWB.ui.activeLoan());
  if (loanEl.hidden) return;
  const element = loanEl.querySelector("button");
  const activeLoan = SWB.ui.activeLoan();
  const l = save.equip.gloves === t;
  element.hidden = !!sound && (!activeLoan || l);
  element.textContent = sound ? "Équiper" : "Essayer 14 jours";
  loanEl.querySelector("small").textContent = sound
    ? activeLoan
      ? (l ? "Équipé" : "En prêt") +
        " jusqu’au " +
        new Date(sound.start + 14 * 864e5).toLocaleString("fr-FR", {
          day: "numeric",
          month: "short",
          hour: "2-digit",
          minute: "2-digit",
        })
      : "Essai terminé · Coffre hémorragique niv. 23+ après victoire sur Carmoniaque."
    : "Hémorragique · Gratuit, équipé dès activation";
};

SWB.ui.checkLoan = function () {
  if (!(document.hidden || game.mode === "play")) {
    if (SWB.ui.expireLoan() && !byId("shop").hidden) {
      SWB.progress.renderShop();
    }
  }
};

SWB.ui.returnLoan = function (e, t) {
  return 1 - SWB.render.smoothPose((e - t) / (1 - t));
};

SWB.ui.impactLoan = function (fight, type, s, cut, a) {
  SWB.progress.contactStrategy(type, s, false, a);
  const l = s ? 0.07 : a ? 0.32 : cut ? 0.24 : type === "jab" ? 0.09 : type === "upper" ? 0.23 : 0.17;
  if (fight.my) {
    fight.my.hold45 = reducedMotion ? 0 : l;
  }
  fight.kick45 = {
    at: game.t,
    sign: type === "hookL" ? 1 : type === "hookR" ? -1 : 0,
    power: reducedMotion ? 0 : s ? 0.22 : a ? 1.35 : cut ? 1.12 : type === "jab" ? 0.46 : 1,
    up: type === "upper",
  };
  if (a) {
    SWB.engine.tone(98, 0.21, "sine", 0.13, 36);
  } else if (s) {
    SWB.engine.tone(185, 0.06, "triangle", 0.055, 91);
  } else if (cut) {
    SWB.engine.tone(148, 0.115, "triangle", 0.08, 54);
    SWB.engine.tone(730, 0.06, "sine", 0.035, 510, 0.025);
  } else {
    if (type !== "jab") {
      SWB.engine.tone(type === "upper" ? 119 : 92, 0.088, "sine", 0.073, 48);
    }
  }
};

SWB.ui.guardLoan = function (e, broken) {
  if (broken) {
    SWB.engine.tone(218, 0.14, "triangle", 0.09, 53);
  } else {
    SWB.engine.tone(970, 0.105, "sine", 0.045, 1490);
  }
  if (reducedMotion || save.settings.dfx === "off") return;
  const playerGeometry = SWB.engine.playerGeometry();
  const botFrame = e ? SWB.engine.botFrame(playerGeometry) : null;
  const a = e ? game.vs.fst : game.player;
  const l = e ? botFrame.u : playerGeometry.pu;
  SWB.duel.drawContact(
    (e ? botFrame.x : playerGeometry.phx) + a.ox,
    (e ? botFrame.hy : playerGeometry.phy) + a.oy + 0.25 * l,
    l,
    "guard",
    true,
    true,
  );
  const r = strikeInk[strikeInk.length - 1];
  if (r?.type === "guard") {
    r.broken = broken;
  }
};

SWB.ui.shieldLoan = function (pen, t, s) {
  const broken = t.broken;
  pen.save();
  pen.translate(t.x, t.y);
  pen.scale(t.u, t.u);
  pen.strokeStyle = broken ? "#ff814f" : "#8af5ff";
  pen.lineWidth = 0.065 * (1 - s);
  pen.globalAlpha *= 1 - s * s;
  for (let i = 0; i < 6; i++) {
    pen.rotate(Math.PI / 3);
    const l = 0.58 + (broken ? 0.65 : 0.19) * s;
    pen.beginPath();
    pen.arc(0, 0, l, -0.46, 0.46);
    pen.stroke();
    if (broken) {
      pen.beginPath();
      pen.moveTo(l, 0);
      pen.lineTo(l + 0.2, 0.09);
      pen.stroke();
    }
  }
  pen.restore();
};
