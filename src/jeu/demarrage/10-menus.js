/* Boutons des menus, du son et du combat libre */

byId("prepBody").addEventListener("click", (event) => {
  const match = net.match;
  if (!match || !match.prep) return;
  const target = event.target.closest("[data-pcat]");
  if (target) {
    prepCategory = target.dataset.pcat;
    SWB.ui.renderPrep();
    return;
  }
  const target2 = event.target.closest("[data-pitem]");
  if (target2) {
    const item = ITEM_BY_ID[target2.dataset.pitem];
    if (item && isOwned(item.id)) {
      save.equip[item.cat] = item.id;
      SWB.engine.persist();
      SWB.ui.renderPrep();
    }
    return;
  }
  const target3 = event.target.closest("[data-ppre]");
  if (target3) {
    const r = (save.presets || [])[+target3.dataset.ppre];
    if (r) {
      SWB.ui.wearPreset(r.equip);
      SWB.ui.renderPrep();
    }
    return;
  }
  const target4 = event.target.closest("[data-bet]");
  if (target4 && !match.prep.ready) {
    const bet = +target4.dataset.bet;
    if (!bet || save.coins >= bet) {
      match.prep.bet = bet;
      SWB.ui.renderPrep();
    }
  }
});

byId("prepGo").addEventListener("click", () => {
  const match = net.match;
  if (!(!match || !match.prep)) {
    SWB.engine.audio();
    if (!match.prep.ready) {
      SWB.ui.prepReady(match);
    }
  }
});

byId("pauseBtn").addEventListener("click", (event) => {
  event.stopPropagation();
  SWB.ui.pauseSet(true);
});

byId("pauseGo").addEventListener("click", () => SWB.ui.pauseSet(false));

byId("fHist").addEventListener("click", (event) => {
  const target = event.target.closest("[data-fi]");
  if (target) {
    SWB.engine.audio();
    SWB.duel.fightCard(+target.dataset.fi);
  }
});

byId("fCard").addEventListener("click", (event) => {
  if (event.target.id === "fCard" || event.target.closest(".fcx")) {
    byId("fCard").hidden = true;
  }
});

byId("pauseQuit").addEventListener("click", () => {
  SWB.ui.pauseSet(false);
  SWB.ui.quitGame();
});

byId("pauseMute").addEventListener("click", () => {
  byId("mute").click();
  byId("pauseMute").textContent = "Son : " + (soundOn ? "activé" : "coupé");
});

document.addEventListener("visibilitychange", () => {
  if (document.hidden && canPauseOffline() && !game.paused) {
    SWB.ui.pauseSet(true);
  }
});

byId("volM").addEventListener("input", (event) => {
  save.settings.vol = +event.target.value;
  byId("volMv").textContent = event.target.value;
  if (soundBus) {
    soundBus.gain.value = save.settings.vol / 100;
  }
  SWB.engine.persist();
});

byId("volD").addEventListener("input", (event) => {
  save.settings.dvol = +event.target.value;
  byId("volDv").textContent = event.target.value;
  SWB.engine.persist();
});

byId("volD").addEventListener("change", () => {
  SWB.engine.audio();
  SFX.move("left");
});

byId("volMu").addEventListener("input", (event) => {
  save.settings.mvol = +event.target.value;
  byId("volMuv").textContent = event.target.value;
  music.force = true;
  SWB.engine.persist();
});

byId("volC").addEventListener("input", (event) => {
  save.settings.cvol = +event.target.value;
  byId("volCv").textContent = event.target.value;
  music.force = true;
  SWB.engine.persist();
});

byId("volC").addEventListener("change", () => {
  SWB.engine.audio();
  SFX.crowd("cheer");
});

document.querySelectorAll("#settings .tog, #coach .tog").forEach((element) =>
  element.addEventListener("click", () => {
    const e = element.dataset.dk;
    save.settings[e] = save.settings[e] === "off" ? "on" : "off";
    SWB.engine.persist();
    SWB.ui.renderSettings();
  }),
);

document.querySelectorAll("#settings .seg[data-key], #coach .seg").forEach((element) =>
  element.addEventListener("click", (event) => {
    const target = event.target.closest("button");
    if (!target) return;
    const key = element.dataset.key;
    const setting = save.settings[key];
    if (key === "lang") {
      if (target.dataset.v === lang) return;
      save.settings.lang = target.dataset.v;
      SWB.ui.renderSettings();
      SWB.ui.langRestart();
      return;
    }
    save.settings[key] = key === "pad" ? target.dataset.v === "1" : target.dataset.v;
    if (key === "mix" && setting !== save.settings.mix) {
      if (audioCtx) {
        try {
          audioCtx.close();
        } catch (err) {
          SWB.engine.reportIncident("026-studio-d-emote-lecture-analyse.1", err);
        }
        audioCtx = null;
      }
      SWB.engine.audio();
    }
    SWB.engine.persist();
    SWB.ui.applySettings();
    SWB.ui.renderSettings();
  }),
);

byId("countrySel").addEventListener("change", (event) => {
  save.country = event.target.value || null;
  SWB.engine.persist();
  SWB.ui.renderMenu();
  SWB.account.accountRender();
  SWB.catalog.pushCountry();
});

byId("fLineup").addEventListener("change", (event) => {
  const target = event.target.closest("select");
  if (target) {
    SWB.ui.freeConfig().lineup[+target.dataset.i] = target.value;
    SWB.engine.persist();
  }
});

byId("fMinus").addEventListener("click", () => {
  const freeConfig = SWB.ui.freeConfig();
  freeConfig.n = Math.max(1, freeConfig.n - 1);
  SWB.engine.persist();
  SWB.ui.renderFree();
});

byId("fPlus").addEventListener("click", () => {
  const freeConfig = SWB.ui.freeConfig();
  freeConfig.n = Math.min(7, freeConfig.n + 1);
  SWB.engine.persist();
  SWB.ui.renderFree();
});

document.querySelectorAll("#free .seg").forEach((element) =>
  element.addEventListener("click", (event) => {
    const target = event.target.closest("button");
    if (!target) return;
    const freeConfig = SWB.ui.freeConfig();
    const fkey = element.dataset.fkey;
    freeConfig[fkey] =
      fkey === "counter" || fkey === "combos"
        ? target.dataset.v === "1"
        : fkey === "maxAtk"
          ? +target.dataset.v
          : target.dataset.v;
    SWB.engine.persist();
    SWB.ui.renderFree();
  }),
);

byId("fBot").addEventListener("change", (event) => {
  SWB.ui.freeConfig().bot = event.target.value;
  SWB.engine.persist();
});

byId("fGo").addEventListener("click", () => {
  const freeConfig = SWB.ui.freeConfig();
  if (freeConfig.type === "box") {
    game.vsKey = freeConfig.bot || "normal";
    SWB.combat.start("freevs");
  } else {
    SWB.combat.start("free");
  }
});

byId("playF").addEventListener("click", () => {
  SWB.engine.audio();
  SWB.ui.show("free");
});

byId("playV").addEventListener("click", () => {
  SWB.engine.audio();
  SWB.ui.show("vsPick");
});

byId("dailyBtn").addEventListener("click", () => {
  SWB.engine.audio();
  SWB.ui.show("daily");
});

byId("bGo").addEventListener("click", () => SWB.combat.start("boss"));

byId("playRep").addEventListener("click", () => {
  SWB.engine.audio();
  SWB.ui.show("replays");
});

byId("recTest").addEventListener("click", () => {
  SWB.engine.audio();
  byId("repMsg").textContent = "Test en cours, 3 secondes…";
  SWB.tools.recordStart(true);
  if (!recorder.rec) {
    SWB.tools.renderReplays();
  }
});

byId("recTog").addEventListener("click", () => {
  save.settings.rec = save.settings.rec === "off" ? "on" : "off";
  SWB.engine.persist();
  SWB.tools.renderReplays();
});

byId("cloneGo").addEventListener("click", () => {
  if (SWB.combat.styleProfile().ready) {
    game.vsKey = "clone";
    SWB.combat.start("vs");
  }
});

byId("wGo").addEventListener("click", () => {
  SWB.engine.audio();
  SWB.training.tutorialStart(SWB.ui.boundedStyleIndex(save.tutoStep484));
});

byId("wSkip").addEventListener("click", () => {
  SWB.engine.audio();
  SWB.training.tutorialStart(TUTORIAL_FIRST_TEST);
});

byId("tutoSkip").addEventListener("click", () => {
  if (game.tuto) {
    SWB.engine.audio();
    if (game.tuto.i < TUTORIAL_FIRST_TEST) {
      SWB.training.tutorialGo(TUTORIAL_FIRST_TEST, 1400);
    } else {
      SWB.training.tutorialSkipAll();
    }
  }
});

byId("wSkipAll").addEventListener("click", () => {
  SWB.engine.audio();
  SWB.training.tutorialSkipAll();
});

byId("reTuto").addEventListener("click", () => {
  SWB.engine.audio();
  SWB.training.tutorialStart();
});

document.querySelectorAll("[data-vs]").forEach((element) =>
  element.addEventListener("click", () => {
    game.vsKey = element.dataset.vs;
    SWB.combat.start("vs");
  }),
);

byId("atkbar").addEventListener("pointerdown", (event) => {
  const target = event.target.closest("[data-atk]");
  if (target && (event.preventDefault(), SWB.engine.audio(), !!SWB.combat.canInputControl())) {
    if (target.dataset.atk === "feint") {
      if (game.vs && !game.vs.q?.length) {
        game.vs.feintArmed = !game.vs.feintArmed;
        SWB.duel.paintAttackBar();
      }
      return;
    }
    SWB.combat.queueAttack(target.dataset.atk, false);
  }
});

byId("atkbar").addEventListener("contextmenu", (event) => event.preventDefault());
