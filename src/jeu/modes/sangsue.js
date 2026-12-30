/* Mode Sangsue : une table après l'autre */

SWB.combat.sangsueDifficulty = function (e) {
  const t = e - 1;
  return {
    hp: Math.min(SANGSUE_HP.hpMax, SANGSUE_HP.hp0 + t * SANGSUE_HP.hpStep),
    wind: Math.max(225, 740 * Math.pow(0.885, t)),
    idle: [Math.max(200, 1000 - 85 * t), Math.max(450, 1700 - 120 * t)],
    react: Math.max(135, 380 - 24 * t),
    dodgeP: Math.min(0.9, 0.38 + 0.055 * t),
    biteP: Math.max(0.05, 0.48 - 0.045 * t),
    feint: Math.min(0.32, 0.06 + 0.03 * t),
    combo: Math.min(0.7, 0.12 + 0.065 * t),
    intr: Math.min(0.5, 0.05 * t),
    ctr: Math.min(0.62, 0.06 * t),
    dmg: Math.min(1.55, 0.9 + 0.055 * t),
    koOnly: true,
    reward: 0,
    stia: Math.min(0.95, 0.45 + 0.05 * t),
    keepChain: t >= 3,
    openK: Math.max(0.6, 1 - 0.04 * t),
    openDodge: Math.min(0.4, 0.03 * t),
  };
};

SWB.combat.sangsueOpponent = function () {
  if (!game.sg || game.sg.dead) {
    game.sg = { n: 1, hp: 100, coins: 0, healed: 0, t0: Date.now() };
  }
  const e = game.sg.n;
  const name = e <= SANGSUE_NAMES.length ? SANGSUE_NAMES[e - 1] : `Le Prétendant n°${e}`;
  return {
    id: null,
    name: name,
    equip: SWB.duel.botLook(850 + 110 * e, Math.random, false),
    d: Object.assign(SWB.combat.sangsueDifficulty(e), { name: name }),
  };
};

SWB.combat.sangsueWin = function (fight) {
  const t = game.sg;
  const s = Math.max(0, 100 - game.hp);
  const healed = Math.round(s * SANGSUE_HP.heal);
  const settleEconomy = SWB.progress.settleEconomy("Sangsue", "win");
  t.hp = Math.min(100, Math.max(1, game.hp) + healed);
  t.healed += healed;
  t.coins += settleEconomy;
  const l = t.n;
  t.n++;
  t.pulse = game.vt;
  if (l > (save.bestSg || 0)) {
    save.bestSg = l;
    t.rec = true;
  }
  SWB.engine.persist();
  fight.koAt = game.vt;
  playVictoryEmote(fight);
  if (SWB.engine.crowdOn()) {
    SFX.crowd("cheer", 0.2);
  }
  try {
    SFX.trophy();
  } catch (err) {
    SWB.engine.reportIncident("combat.sangsueWin.1", err);
  }
  SWB.ui.fx(`TABLE ${String(l).padStart(2, "0")} GAGNÉE`, viewW / 2, viewH * 0.3, COLORS.gold, 40, 2200);
  setTimeout(
    () => SWB.ui.fx(healed ? `+${healed} PV` : "PV AU MAX", viewW / 2, viewH * 0.38, "#5fe39a", 30, 1600),
    500,
  );
  setTimeout(
    () =>
      SWB.ui.fx(
        `+${settleEconomy} pièces${t.rec && l === save.bestSg ? " · NOUVEAU RECORD" : ""}`,
        viewW / 2,
        viewH * 0.44,
        COLORS.gold,
        18,
        1500,
      ),
    900,
  );
  setTimeout(
    () =>
      SWB.ui.fx(
        `LE COFFRE GROSSIT · NIV. ${l} · ${formatDuration(sangsueChestMinutes("sang", l) * 30000)}`,
        viewW / 2,
        viewH * 0.5,
        "#ff6a78",
        Math.min(17, viewW * 0.041),
        1400,
      ),
    1200,
  );
  setTimeout(() => SWB.ui.fx("AU SUIVANT…", viewW / 2, viewH * 0.57, COLORS.text, 22, 1000), 1900);
  const overFn = () => {
    if (!(!game.sg || game.sg !== t || game.game !== "vs" || game.mode === "menu" || !byId("menu").hidden)) {
      game.vsKey = "sangsue";
      SWB.combat.start.picked = true;
      SWB.combat.start("vs");
    }
  };
  /* la soirée s'enchaîne toute seule, avec le temps de faire son emote */
  SWB.duel.endScene(overFn, {
    auto: fight.film452 ? SWB.emotes.emoteLength(fight.film452.id) : END_SCENE.chain,
  });
};

SWB.combat.sangsueReady = function () {
  return !!(save.sgFree || save.bestSg > 0 || save.fansLvMax >= 5 || SWB.progress.fanLevel(save.fans).L >= 5);
};

SWB.combat.sangsuePay = function (e) {
  if (!SWB.combat.sangsueReady()) return;
  const dayKey2 = dayKey();
  if (save.sgFree !== dayKey2) {
    save.sgFree = dayKey2;
    SWB.engine.persist();
    e();
    return;
  }
  SWB.eco.pay(
    SANGSUE_RULES.run,
    {
      kind: "Sangsue",
      title: "Nouvelle soirée",
      note: "Ta soirée gratuite du jour est passée.",
      label: "Sangsue",
      color: "#e0303a",
    },
    () => e(),
  );
};

SWB.combat.sangsueOfferContinue = function (fight) {
  const t = game.sg;
  t.offered = true;
  setTimeout(() => {
    if (game.vs === fight) {
      byId("sgContTxt").textContent = `Table ${String(t.n).padStart(2, "0")} perdue · coffre niv. ${t.n - 1}`;
      byId("sgContYes").innerHTML = "Continuer " + SWB.eco.tag(SANGSUE_RULES.cont);
      byId("sgContYes").disabled = !SWB.eco.canPay(SANGSUE_RULES.cont);
      byId("sgContPop").querySelector("[data-watch-video]")?.remove();
      byId("sgContNo").insertAdjacentHTML(
        "beforebegin",
        SWB.progress.videoButtonReward("continue", "Reprendre avec 50 PV"),
      );
      byId("sgContPop").hidden = false;
    }
  }, 1300);
};

SWB.combat.sangsueLose = function (fight) {
  const t = game.sg;
  if (!t || t.dead) return;
  t.dead = true;
  t.lostAt = t.n;
  save.sgRuns = (save.sgRuns || 0) + 1;
  const s = t.n - 1;
  if (s >= 1) {
    const n = Math.random() < continueOdds(s) ? "hemo" : "sang";
    const chestSlots = SWB.chests.chestSlots();
    const index = chestSlots.indexOf(null);
    if (index < 0) {
      (save.sgPending42 || (save.sgPending42 = [])).push({
        t: n,
        lv: s,
        dur: sangsueChestMinutes(n, s),
        off: false,
        st: "lock",
        at: serverNow(),
      });
      setTimeout(
        () => SWB.ui.toast("Coffre conservé", "Niv. " + s + " · livré dès qu’une place se libère", "Sangsue"),
        1200,
      );
    } else {
      const r = (chestSlots[index] = {
        t: n,
        lv: s,
        dur: sangsueChestMinutes(n, s),
        off: false,
        st: "lock",
        at: serverNow(),
      });
      fight.chestWon = r;
      t.chest = r;
      setTimeout(() => {
        try {
          SFX.trophy();
          SWB.ui.toast(
            chestName(r),
            `${n === "hemo" ? "COFFRE HÉMORRAGIQUE ! " : ""}Délai ${formatDuration(chestDurationMs(r))} · onglet Duel`,
            "Coffres",
          );
        } catch (err) {
          SWB.engine.reportIncident("combat.sangsueLose.1", err);
        }
      }, 1500);
    }
  }
  SWB.engine.persist();
};

SWB.combat.drawSangsueChest = function (fight, t) {
  const s = game.sg;
  if (!s) return;
  const n = s.n - 1;
  const a = 36 + 4 * Math.min(n, 12);
  const l = s.pulse ? Math.max(0, 1 - (game.vt - s.pulse - 500) / 900) : 0;
  const r = (t ? 1.5 : 1) * (1 + 0.5 * clamp(l, 0, 1) * Math.sin(clamp(l, 0, 1) * Math.PI));
  if (sangsueChestSprite.lv !== n || !sangsueChestSprite.cv) {
    const p = Math.min(2, devicePixelRatio || 1);
    const c = 140;
    const canvas = sangsueChestSprite.cv || document.createElement("canvas");
    canvas.width = c * p;
    canvas.height = c * p;
    const pen = canvas.getContext("2d");
    pen.setTransform(p, 0, 0, p, 0, 0);
    pen.clearRect(0, 0, c, c);
    try {
      SWB.chests.drawChestBody(pen, "sang", c / 2, c * 0.58, a, { t: 1 }, 0);
    } catch (err) {
      SWB.engine.reportIncident("combat.drawSangsueChest.1", err);
    }
    sangsueChestSprite.cv = canvas;
    sangsueChestSprite.lv = n;
  }
  const x = t ? viewW / 2 : 46;
  const f = t ? viewH * 0.62 : 122;
  const u = 140 * r;
  /* l'étiquette reste sous le coffre, même quand il a grossi */
  const y = f + Math.max(29, 0.38 * a * r + 12);
  ctx.save();
  ctx.globalAlpha = n ? 1 : 0.55;
  ctx.drawImage(sangsueChestSprite.cv, x - u / 2, f - u * 0.55, u, u);
  ctx.globalAlpha = 1;
  ctx.font = '700 11px "Barlow Condensed", "Arial Narrow", sans-serif';
  ctx.textAlign = "center";
  ctx.fillStyle = "rgba(0,0,0,0.55)";
  ctx.fillText(n ? `NIV. ${n}` : "COFFRE", x + 1, y + 1);
  ctx.fillStyle = n ? "#ffd166" : "rgba(230,235,245,0.75)";
  ctx.fillText(n ? `NIV. ${n}` : "COFFRE", x, y);
  if (n && continueOdds(n) > 0) {
    ctx.font = '700 9px "Barlow Condensed", "Arial Narrow", sans-serif';
    ctx.fillStyle = "#ff6a78";
    ctx.fillText(`HÉMO ${String(Math.round(continueOdds(n) * 1000) / 10).replace(".", ",")} %`, x, y + 11);
  }
  ctx.restore();
};

SWB.combat.sangsueOver = function (fight) {
  const t = game.sg || { n: 1, coins: 0, healed: 0 };
  const s = (t.lostAt || t.n) - 1;
  const bestSg = save.bestSg || 0;
  byId("koTitle").textContent = fight.quit ? "Abandon" : "Détrôné";
  [
    ["Tables gagnées", String(s)],
    ["Record", `${bestSg} table${bestSg > 1 ? "s" : ""}`],
    ["Battu par", fight.d.name],
    ["PV récupérés", `+${t.healed || 0}`],
  ].forEach(([text, text2], index) => {
    const element = byId("l" + (index + 1));
    const element2 = byId("v" + (index + 1));
    if (element && element2) {
      element.textContent = text;
      element2.textContent = text2;
      element2.classList.toggle("new", index === 1 && t.rec);
    }
  });
  byId("gain").textContent = `+${t.coins || 0} pièces sur la soirée · total ${save.coins}`;
  byId("again").textContent = "Reprendre une table";
};

SWB.combat.streakApply = function (fight, judge, judge2) {
  game.stkFanK = 1;
  if (
    (!judge && fight.ranked?.smurf) ||
    judge2 ||
    game.free ||
    game.tuto ||
    !(fight.ranked || (fight.online && !fight.online.friendly))
  )
    return;
  const winStreaks2 = winStreaks();
  const fans = Math.floor(save.fans || 0);
  const list = [];
  if (judge) {
    const r = winStreaks2.l;
    winStreaks2.w++;
    winStreaks2.l = 0;
    winStreaks2.bw = Math.max(winStreaks2.bw || 0, winStreaks2.w);
    if (winStreaks2.w >= 2) {
      list.push(winStreaks2.w + " victoires de suite");
    }
  } else {
    winStreaks2.l++;
    winStreaks2.w = 0;
  }
  SWB.engine.persist();
  list.forEach((r, index) =>
    setTimeout(
      () => {
        try {
          SWB.ui.toast(judge ? "Série" : "Mauvaise passe", r, "Fans");
        } catch (err) {
          SWB.engine.reportIncident("combat.streakApply.1", err);
        }
      },
      1800 + index * 1300,
    ),
  );
  fight.stkMsg = list;
};

SWB.combat.sangsueResumeReward = function (e) {
  const t = game.sg;
  if (!(!t || !game.vs || !game.vs.sg || t.cont || byId("sgContPop").hidden)) {
    if (!e) {
      SWB.eco.pay(
        SANGSUE_RULES.cont,
        { kind: "Sangsue", title: "Reprendre avec 50 PV", label: "Reprise Sangsue", color: "#e0303a" },
        () => SWB.combat.sangsueResumeReward(true),
      );
      return;
    }
    SWB.engine.audio();
    t.cont = true;
    t.hp = SANGSUE_RULES.contHp;
    SWB.engine.persist();
    byId("sgContPop").hidden = true;
    game.vsKey = "sangsue";
    SWB.combat.start.picked = true;
    SWB.combat.start("vs");
  }
};

const continueOdds = (o) => (o < 3 ? 0 : (0.32 * (o - 2)) / (o + 26));

/* durée comptée double, comme CHESTS, arrondie aux 5 minutes en jeu */
const sangsueChestMinutes = (o, e) =>
  Math.min(SANGSUE_CHEST.durMax, Math.round((o === "hemo" ? 150 + 50 * e : 25 + 44 * e) / 10) * 10);
