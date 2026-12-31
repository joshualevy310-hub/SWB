/* Passage d'un écran à l'autre */

SWB.ui.unlock = function (e) {
  if (
    (e === "demon-all" && !HAMMER_SET.every((n) => save.owned[n])) ||
    (game.free && game.mode !== "menu") ||
    (game.coachRun && (game.mode === "play" || game.mode === "over")) ||
    save.trophies[e]
  )
    return;
  const trophy = TROPHIES.find((trophy) => trophy.id === e);
  if (
    !trophy ||
    trophy.aside ||
    ((e === "rankOr" || e === "rankDiam") &&
      (!game.rankWin49 ||
        game.rankWin49 !== game.runId ||
        (save.rank49 || (save.rank49 = {}), game.rankChecks49?.[e] === game.runId) ||
        (((game.rankChecks49 || (game.rankChecks49 = {}))[e] = game.runId),
        (save.rank49[e] = (save.rank49[e] || 0) + 1),
        save.rank49[e] < (e === "rankOr" ? 5 : 15)))) ||
    !SWB.stats.verifyAchievement(e)
  )
    return;
  save.trophies[e] = Date.now();
  /* la récompense se prend dans le palmarès */
  (save.trophyDue || (save.trophyDue = {}))[e] = 1;
  SWB.engine.persist();
  SWB.ui.toast(
    trophy.name,
    SWB.progress.trophyItems(e).length
      ? "Cosmétique exclusif à récupérer dans Palmarès"
      : "Récompense à récupérer dans Palmarès",
  );
  SWB.ui.hud();
  SWB.ui.trophyBadge();
};

SWB.ui.showScreen = function (e) {
  if (e === "train") {
    byId("train").classList.remove("onlyOnce");
  }
  if (e === "train") {
    SWB.duel.renderProfilePicker();
  }
  document.body.classList.remove("cinemaShot");
  if (game.vs?.film452 && game.mode !== "play") {
    game.vs.film452.bg = null;
  }
  if (e !== "over") {
    byId("over").classList.remove("resultScreen");
    byId("endCanvas").hidden = byId("endTip").hidden = true;
    byId("modeChest").hidden = byId("streetGoal").hidden = true;
  }
  if (e !== "over") {
    byId("cornerAdvice").hidden = true;
  }
  if (e === "welcome") {
    setTimeout(SWB.ui.welcomeAnim, 0);
  }
  noticeKey = e || "";
  if (!e || ["welcome", "over", "wait", "rules"].includes(e)) {
    if (currentNotice?.defer) {
      SWB.ui.holdNotification();
    }
  } else {
    if (!currentNotice) {
      noticeReadyAt = performance.now() + 360;
    }
  }
  if (e !== "online" && net.searching) {
    SWB.network.cancelSearch();
  }
  if (e && recorder.rec && !recorder.rec.test && !recorder.tail) {
    const rec = recorder.rec;
    recorder.tail = setTimeout(
      () => {
        recorder.tail = null;
        if (recorder.rec === rec) {
          SWB.tools.recordStop(true);
        }
      },
      e === "over" ? 1500 : 0,
    );
  }
  if (e === "replays") {
    SWB.tools.renderReplays();
  }
  if (e === "academy")
    try {
      SWB.training.renderAcademy();
    } catch (err) {
      SWB.engine.reportIncident("ui.show.2", err);
    }
  if (e && SCREENS.includes(e) && !["over", "wait", "welcome", "rules"].includes(e)) {
    game.lastScr = e;
  }
  if (e === "over") {
    /* compté à partir du moment où l'écran est vraiment dessiné */
    game.overShownAt = performance.now();
    requestAnimationFrame(() => requestAnimationFrame(() => (game.overShownAt = performance.now())));
  }
  if (e === "over")
    try {
      byId("overBack").textContent = SWB.catalog.translate(game.backTo && game.backTo !== "menu" ? "Retour" : "Menu");
    } catch (err) {
      SWB.engine.reportIncident("ui.show.3", err);
    }
  for (const screen of SCREENS) {
    const element = byId(screen);
    element.hidden = screen !== e;
    /* arrivée par le côté : la page garde sa place, sans l'effet d'apparition, jusqu'à son départ */
    if (screen !== e && !element.classList.contains("leaving")) element.classList.remove("arrived");
  }
  document.querySelector(".app").classList.toggle("inmenu", !!e);
  SWB.ui.syncTabs(e);
  if (e) {
    const element = byId(e);
    if (element) {
      element.scrollTop = 0;
    }
  }
  if (e) {
    byId("emoBtn").hidden = true;
    byId("emoWheel").hidden = true;
  }
  byId("quitBtn").hidden = !!e;
  if (e === "online") {
    SWB.network.renderOnline();
  }
  if (e === "menu") {
    SWB.ui.renderMenu();
  }
  if (e === "shop") {
    armedPurchase = null;
    SWB.progress.renderShop();
    SWB.wardrobe.sizePreview();
  }
  if (e === "modo") {
    if (!devUnlocked && !save.modAcc) {
      SWB.ui.show("settings");
      return;
    }
    SWB.tools.renderModo();
  }
  if (e === "settings") {
    SWB.stats.settingsTelemetry();
  }
  SWB.progress.sessionEconomy();
  if (e === "trophies") {
    SWB.progress.renderTrophies();
  }
  if (e === "ranks") {
    SWB.progress.renderRanks();
  }
  if (e === "fans") {
    try {
      SWB.progress.fansTick();
    } catch (err) {
      SWB.engine.reportIncident("ui.show.4", err);
    }
    requestAnimationFrame(() => {
      SWB.progress.fansRender();
    });
  }
  if (e === "stats") {
    SWB.stats.renderStats();
  }
  if (e === "settings" || e === "coach") {
    SWB.ui.renderSettings();
  }
  if (e === "free") {
    SWB.ui.renderFree();
  }
  if (e !== "over") {
    byId("atkbar").hidden = true;
  }
  if (e === "daily") {
    SWB.ui.renderDaily();
  }
  if (e === "bossScr") {
    SWB.ui.renderBoss();
  }
  if (e === "career") {
    SWB.combat.renderCareer();
  }
  if (e === "vsPick" || e === "train") {
    SWB.ui.renderFightPick();
  }
  if (e === "train") {
    SWB.training.renderTrain();
  }
  if (e && e !== "over") {
    byId("chancePop").hidden = true;
    game.mode = "menu";
    game.player.stance = "center";
    SWB.combat.paintPad();
    byId("bCounter").hidden = true;
    dodgePad.classList.remove("five");
  }
  SWB.ui.nextToast();
};

SWB.ui.backAfterGame = function () {
  const e = game.backTo && SCREENS.includes(game.backTo) ? game.backTo : "menu";
  if (e === "shop")
    try {
      SWB.progress.renderShop();
    } catch (err) {
      SWB.engine.reportIncident("ui.backAfterGame.1", err);
    }
  SWB.ui.show(e);
  if (e === "online")
    try {
      SWB.network.renderOnline();
    } catch (err) {
      SWB.engine.reportIncident("ui.backAfterGame.2", err);
    }
  if (e === "train")
    try {
      SWB.training.renderTrain();
      SWB.ui.renderFightPick();
    } catch (err) {
      SWB.engine.reportIncident("ui.backAfterGame.3", err);
    }
  if (e === "menu")
    try {
      SWB.ui.renderMenu();
    } catch (err) {
      SWB.engine.reportIncident("ui.backAfterGame.4", err);
    }
};

SWB.ui.syncTabs = function (e) {
  const tabbarEl = byId("tabbar");
  const tabOfScreen2 = e ? tabOfScreen(e) : null;
  const n = tabOfScreen2 != null;
  if (n) {
    SWB.ui.tabsMenu(tabbarEl);
  }
  tabbarEl.hidden = !n;
  document.querySelector(".app").classList.toggle("tabs-on", n);
  tabbarEl
    .querySelectorAll("[data-tab]")
    .forEach((element) =>
      element.setAttribute("aria-current", element.dataset.tab === tabOfScreen2 ? "page" : "false"),
    );
  const element = e && byId(e);
  if (element) {
    const element2 = element.querySelector(".backbtn");
    if (element2) {
      element2.hidden = n && tabOfScreen2 !== "";
    }
  }
};

SWB.ui.tripleTap = function (e) {
  const now = Date.now();
  tapTracker =
    tapTracker && tapTracker.id === e && now - tapTracker.t < 450
      ? { id: e, t: now, n: tapTracker.n + 1 }
      : { id: e, t: now, n: 1 };
  return tapTracker.n >= 3 ? ((tapTracker = null), 3) : tapTracker.n;
};

SWB.ui.hasLabAccess = function () {
  return !labLocked && !!(net.owner || net.tools || net.dev);
};

SWB.ui.menuAccess = function () {
  const fansLvMax = Math.max(save.fansLvMax || 0, SWB.progress.fanLevel(save.fans || 0).L);
  const t = !!(save.off?.games || save.rank?.games || net.profile?.games);
  const s = Object.entries(save.st?.m || {}).reduce(
    (total, [f, u]) =>
      total +
      (["ultime", "urbain"].includes(f) ? Math.max(0, (u.g || 0) - (u.q || 0)) : (u.w || 0) + (u.l || 0) + (u.d || 0)),
    0,
  );
  const n = save.unlocked48 || {};
  const fans = s > 0 || !!(save.fans || fansLvMax || t || save.bestC || save.bestR || save.bestU || n.fans);
  const pass =
    fansLvMax >= 3 ||
    SWB.progress.passLevel() > 0 ||
    !!(save.pass?.plus || Object.keys(save.pass?.got || {}).length || n.pass);
  const trophies = Object.values(save.trophies || {}).some(Boolean);
  return {
    fans: fans,
    ranked: t || !!n.ranked,
    pass: pass,
    shop: fansLvMax >= 2 || pass || !!n.shop || !!save.shopRR,
    trophies: trophies,
    stats: s >= 5 || !!n.stats,
  };
};

SWB.ui.unlocksMenu = function () {
  save.unlocked48 = SWB.ui.menuAccess();
};

SWB.ui.tabsMenu = function (tabbarEl) {
  const menuAccess = SWB.ui.menuAccess();
  tabbarEl.querySelector("[data-tab=shop]").hidden = !menuAccess.shop && !SWB.ui.hasLabAccess();
  tabbarEl.querySelector("[data-tab=troph]").hidden = !menuAccess.trophies && !SWB.ui.hasLabAccess();
  tabbarEl.style.gridTemplateColumns = [...tabbarEl.querySelectorAll("[data-tab]")]
    .filter((element) => !element.hidden)
    .map((element) => (element.dataset.tab === "play" ? "1.2fr" : "1fr"))
    .join(" ");
};

SWB.ui.renderMenu = function () {
  if (savedLanguage() !== lang && game.mode !== "play" && !sessionStorage.getItem("swb-lang2")) {
    sessionStorage.setItem("swb-lang2", "1");
    SWB.ui.langRestart();
    return;
  }
  try {
    SWB.chests.renderChests();
  } catch (err) {
    SWB.engine.reportIncident("ui.renderMenu.1", err);
  }
  SWB.ui.homeMenu();
  {
    const passLevel = SWB.progress.passLevel();
    const passState = SWB.progress.passState();
    const f = passLevel >= activePass.tiers.length ? activePass.step : passState.xp - passLevel * activePass.step;
    const passClaimable = SWB.ui.passClaimable();
    byId("passLv").textContent = passLevel;
    byId("passW").setAttribute(
      "aria-label",
      SWB.catalog.translate("Pass bêta") + " " + passLevel + "/" + activePass.tiers.length,
    );
    byId("passW").classList.toggle("claimable", !!passClaimable);
    byId("passBar").style.width =
      (passLevel >= activePass.tiers.length ? 100 : Math.round((f / activePass.step) * 100)) + "%";
    byId("passBadge").hidden = !passClaimable;
    byId("passBadge").textContent = passClaimable;
  }
  if (net.dev) {
    byId("mCoins").textContent = "∞";
  } else {
    SWB.ui.tallyTo(byId("mCoins"), save.coins || 0);
  }
  {
    const fanLevel = SWB.progress.fanLevel(save.fans);
    byId("mFans").textContent = formatFans(save.fans || 0);
    byId("mFansLv").textContent = fanLevel.L;
    byId("fansRing").style.setProperty("--p", Math.round((fanLevel.into / fanLevel.need) * 100) + "%");
  }
  const daily = SWB.progress.daily();
  const count = daily.ids.filter((r) => daily.done[r]).length;
  byId("dSum").textContent = `${count}/3`;
  byId("dailyBtn").classList.toggle("done", count === 3);
  const n = Object.values(save.vsWins || {}).reduce((total, d) => total + d, 0);
  {
    const count = (save.ghosts || []).length;
    const ready = SWB.combat.styleProfile().ready;
    byId("mVs").textContent = ready ? count + " fantôme" + (count > 1 ? "s" : "") : "En préparation";
  }
  try {
    byId("mAca").textContent = academyProgress().examen2
      ? "Diplômé ★★"
      : academyProgress().examen
        ? `Avancé ${advancedLessonsDone()}/${advancedLessonCount()}`
        : `${basicLessonsDone()}/${basicLessonCount()} leçons`;
  } catch (err) {
    SWB.engine.reportIncident("ui.renderMenu.3", err);
  }
  if (!!save.modAcc) {
    net.tools = true;
    net.modTools = true;
    byId("playF").hidden = false;
    byId("playRep").hidden = false;
  } else {
    if (net.modTools) {
      net.modTools = false;
      if (!net.owner && !net.dev && !devUnlocked) {
        net.tools = false;
        byId("playF").hidden = true;
        byId("playRep").hidden = true;
      }
    }
  }
  SWB.ui.hud();
};

const playerFlag = () => flagEmoji(save.country);

const SCREENS = [
  "privacy",
  "academy",
  "modo",
  "fans",
  "ranks",
  "coach",
  "stats",
  "prep",
  "train",
  "career",
  "account",
  "replays",
  "menu",
  "rules",
  "shop",
  "trophies",
  "over",
  "online",
  "wait",
  "settings",
  "free",
  "welcome",
  "daily",
  "bossScr",
  "vsPick",
];

const tabOfScreen = (o) =>
  o === "menu"
    ? "play"
    : o === "shop"
      ? shopTab === "vest"
        ? "vest"
        : shopTab === "pass"
          ? ""
          : shopTab === "defi"
            ? "troph"
            : "shop"
      : o === "online" || o === "train"
        ? "duel"
        : o === "trophies"
          ? "troph"
          : null;

/* changement de langue : sauvegarde, écran de redémarrage, puis rechargement complet */
const savedLanguage = () => (["fr", "en", "es", "pt"].includes(save.settings.lang) ? save.settings.lang : "fr");

SWB.ui.langRestart = function () {
  if (document.getElementById("bootFade")) return;
  const text = { fr: "Redémarrage…", en: "Restarting…", es: "Reiniciando…", pt: "Reiniciando…" }[savedLanguage()];
  const element = document.createElement("div");
  element.id = "bootFade";
  element.setAttribute("role", "status");
  element.setAttribute("data-noi18n", "");
  element.innerHTML = '<h1 class="swb"><span>SW<em>B</em></span></h1><u><s></s></u><p></p>';
  element.querySelector("p").textContent = text;
  document.body.append(element);
  try {
    if (net.searching) {
      SWB.network.cancelSearch();
    }
    SWB.engine.persist();
    sessionStorage.setItem("swb-lang", savedLanguage());
  } catch (err) {
    SWB.engine.reportIncident("ui.langRestart", err);
  }
  setTimeout(() => location.reload(), reducedMotion ? 250 : 950);
};

let homeGoals = [];

const paintHomeGoals = function (homeMode2) {
  const homeMode = HOME_MODES[homeMode2];
  byId("homeGoalsTitle").textContent = byId("goalsSheetTitle").textContent =
    SWB.catalog.translate("Objectifs") + " · " + SWB.catalog.translate(homeMode.card || homeMode.n);
  homeGoals = SWB.ui.renderHomeGoals(homeMode2);
  byId("homeGoals").innerHTML = homeGoals
    .map((homeGoal, index) => {
      const n = homeGoal.ok ? 1 : clamp(homeGoal.n / homeGoal.max, 0, 1);
      return (
        '<button type="button" class="homeGoal' +
        (homeGoal.day ? " day" : "") +
        (homeGoal.ok ? " ok" : "") +
        '" data-g="' +
        index +
        '"><i style="--p:' +
        Math.round(n * 100) +
        '%">' +
        (homeGoal.ok ? "✓" : homeGoal.max > 1 ? Math.floor(n * 100) + "<small>%</small>" : "<u></u>") +
        "</i><span><b>" +
        escapeHtml(SWB.catalog.translate(homeGoal.t)) +
        "</b>" +
        (homeGoal.max > 1
          ? "<small>" +
            formatNumber(homeGoal.n) +
            "/" +
            formatNumber(homeGoal.max) +
            (homeGoal.day ? " · " + SWB.catalog.translate("Défi du jour") : "") +
            "</small>"
          : homeGoal.day
            ? "<small>" + SWB.catalog.translate("Défi du jour") + "</small>"
            : "") +
        "</span>" +
        (homeGoal.r
          ? "<em>" + COIN_ICON + homeGoal.r + "</em>"
          : homeGoal.x
            ? '<em class="x">' + escapeHtml(SWB.catalog.translate(homeGoal.x)) + "</em>"
            : "") +
        "</button>"
      );
    })
    .join("");
};

SWB.ui.homeMenu = function () {
  const menuAccess = SWB.ui.menuAccess();
  const menuEl = byId("menu");
  const homeMode = SWB.ui.homeMode();
  const homeMode2 = HOME_MODES[homeMode];
  const modePlate = SWB.ui.renderModePlate(homeMode);
  const hasLabAccess = SWB.ui.hasLabAccess();
  const plus = SWB.progress.plusOn();
  if (!menuEl.hidden) {
    SWB.ui.tabsMenu(byId("tabbar"));
  }
  if (menuEl.hidden) {
    for (const id of Object.keys(HOME_SHEETS)) byId(id).hidden = true;
  }
  menuEl.style.setProperty("--rk", modePlate.col);
  menuEl.style.setProperty("--mc", homeMode2.c);
  menuEl.classList.toggle("darkInk", !!homeMode2.dark);
  menuEl.classList.toggle("newcomer", !menuAccess.fans && !menuAccess.ranked);
  byId("statsBtn").hidden = !(menuAccess.stats || hasLabAccess);
  byId("rankPathButton").hidden = !menuAccess.ranked && !hasLabAccess;
  byId("passW").hidden = !menuAccess.pass && !hasLabAccess;
  byId("passW").classList.toggle("plus", !!plus);
  byId("passSub").textContent = plus ? "Pass+" : "Pass";
  byId("goalsButton").hidden = !menuAccess.fans && !menuAccess.ranked;
  byId("dailyBtn").hidden = !menuAccess.fans;
  SWB.ui.trophyBadge();
  byId("heroFans").classList.toggle("pendingReward", menuAccess.fans && SWB.stats.pendingFanRewards() > 0);
  byId("profileName").textContent =
    (playerFlag() ? playerFlag() + " " : "") + (account.pseudo || SWB.catalog.translate("Toi"));
  byId("gemCount").innerHTML = GEM_ICON + "<b>" + shortNumber(save.diamonds || 0) + "</b>";
  menuEl.querySelector(".slotbox").hidden = !menuAccess.ranked && !save.chSlots?.some(Boolean);
  byId("goTop").textContent =
    homeMode === "ranked" ? homeMode2.card : homeMode === "boss" ? "Boss de la semaine" : "Combattre";
  byId("goName").textContent = homeMode2.n;
  byId("duelSub").textContent = (homeMode2.sub || homeMode2.rec)();
  byId("goArt").innerHTML = svgIcon(homeMode);
  byId("heroRank").textContent = modePlate.t;
  byId("eloValue").textContent = modePlate.v;
  byId("rankNext").textContent = modePlate.s;
  const embEl = byId("rankEmblem");
  if (embEl.dataset.k !== modePlate.key) {
    embEl.dataset.k = modePlate.key;
    embEl.innerHTML = modePlate.art();
  }
  requestAnimationFrame(() => (byId("rankLadder").style.width = Math.round(100 * clamp(modePlate.p, 0.04, 1)) + "%"));
  if (!byId("goalsButton").hidden) {
    paintHomeGoals(homeMode);
  }
};

SWB.ui.show = function (e) {
  const hidden = byId("shop").hidden;
  if (!hidden && e !== "shop" && shopTab === "vest") {
    SWB.wardrobe.markSeen();
  }
  SWB.ui.showScreen(e);
  if (e && e !== "over") {
    SWB.wardrobe.paintNewDot();
    SWB.wardrobe.prepareThumbs();
  }
};

/* gros bouton : petite ligne, titre, précision */
SWB.ui.bigButtonText = function (oSearchEl, e, t, s) {
  const html = (e ? "<small>" + e + "</small>" : "") + "<b>" + t + "</b>" + (s ? "<em>" + s + "</em>" : "");
  if (oSearchEl._h !== html) {
    oSearchEl._h = html;
    oSearchEl.innerHTML = html;
  }
};
