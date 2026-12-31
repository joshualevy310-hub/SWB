/* Accueil : gros bouton, rang, objectifs et scène animée */

SWB.ui.rankEmblem = function (o) {
  const e = RANKS[clamp(o, 0, RANKS.length - 1)][2];
  const t = o % 3;
  const s = o < 3 ? 0 : o < 6 ? 1 : 2;
  let n = "";
  for (let i = 0; i <= t; i++) {
    n += '<path d="M20 ' + (43 - i * 6) + "l12 6 12-6v4.5l-12 6-12-6z" + '"/>';
  }
  const html =
    s === 2
      ? '<path d="M19 25l-2-12 8 5 7-9 7 9 8-5-2 12z"/>'
      : s === 1
        ? '<path d="M32 10l3.2 6.6 7.2 1-5.2 5 1.2 7.2L32 26.4l-6.4 3.4 1.2-7.2-5.2-5 7.2-1z"/>'
        : '<circle cx="32" cy="20" r="5"/>';
  return (
    '<svg viewBox="0 0 64 64" style="--ek:' +
    e +
    '" aria-hidden="true">' +
    (s ? '<path class="w" d="M9 15 0 10l2 9-1 1 3 7-1 1 6 8zM55 15l9-5-2 9 1 1-3 7 1 1-6 8z"/>' : "") +
    '<path class="a" d="M32 2 56 10v21c0 15-10 25-24 31C18 56 8 46 8 31V10z"/><path class="b" d="M32 6 52 13v18c0 13-8 21-20 26.5C20 52 12 44 12 31V13z"/><path class="c" d="M32 6 52 13v8L12 36v-5V13z"/><g class="d">' +
    html +
    n +
    "</g></svg>"
  );
};

SWB.ui.ladderLine = (step) =>
  step.next ? "Encore " + step.left + " Elo avant " + step.next[1] : "Sommet du classement";

/* compteur vivant : la valeur monte jusqu'au nouveau solde */
const tally = {};

SWB.ui.tallyTo = function (mCoinsEl, coins) {
  const t = tally[mCoinsEl.id];
  cancelAnimationFrame(tally[mCoinsEl.id + "f"]);
  tally[mCoinsEl.id] = coins;
  if (t === undefined || reducedMotion || t === coins) {
    mCoinsEl.textContent = shortNumber(coins);
    return;
  }
  const now = performance.now();
  const n = (a) => {
    const ratio = clamp((a - now) / 700, 0, 1);
    mCoinsEl.textContent = shortNumber(Math.round(lerp(t, coins, easeOutQuad(ratio))));
    if (ratio < 1) {
      tally[mCoinsEl.id + "f"] = requestAnimationFrame(n);
    }
  };
  mCoinsEl.parentElement.classList.remove("coinPop");
  mCoinsEl.offsetWidth;
  mCoinsEl.parentElement.classList.add("coinPop");
  tally[mCoinsEl.id + "f"] = requestAnimationFrame(n);
};

SWB.ui.rankedSolo = function () {
  SWB.engine.audio();
  game.pvp = null;
  net.match = null;
  game.vsKey = "ranked";
  SWB.combat.start("vs");
};

/* gains de fin de partie : trois pastilles qui se remplissent, le détail en dessous */
SWB.ui.renderGain = function () {
  const gainEl = byId("gain");
  const runCoins = game.runCoins || 0;
  const t = game.runCoins ? 0 : Math.floor(((save.e43 && save.e43.cash) || 0) / 36000);
  const text = String(game.coinDetail || "")
    .split(" · ")
    .filter((part) => part && !/fans$|^Cr\u00e9dit/.test(part))
    .join(" · ");
  gainEl.innerHTML = `<b class="c"><i></i><em id="gainCoins">0</em><small>pièces</small></b><b class="f"><i></i><em id="gainFans">0</em><small>fans</small></b><b class="x"><i></i><em id="gainXp">0</em><small>XP du pass</small></b>${runCoins ? "" : `<u style="--p:${t}%"><s></s><span>Prochaine pièce · ${t} %</span></u>`}${text ? `<p>${escapeHtml(text)}</p>` : ""}`;
  [
    ["gainCoins", runCoins],
    ["gainFans", game.fans58 || 0],
    ["gainXp", game.runXP || 0],
  ].forEach(([n, a], index) => {
    const element = byId(n);
    element.parentElement.classList.toggle("on", a > 0);
    if (reducedMotion || !a) return void (element.textContent = "+" + formatNumber(a));
    const d = performance.now() + 350 + index * 220;
    const f = (u) => {
      const ratio = clamp((u - d) / 650, 0, 1);
      element.textContent = "+" + formatNumber(Math.round(a * easeOutQuad(ratio)));
      if (ratio < 1 && element.isConnected) {
        requestAnimationFrame(f);
      }
    };
    requestAnimationFrame(f);
  });
};

/* ===== ACCUEIL 6.0 : un gros bouton, le gant pour changer de mode, les objectifs du mode ===== */
const MODE_ICONS = {
  ranked:
    "M2 8.5A3.5 3.5 0 0 1 5.5 5H8a3.5 3.5 0 0 1 3.5 3.5V12A3 3 0 0 1 8.5 15H5a3 3 0 0 1-3-3zM3 16.5h5v2.5H3zM22 8.5A3.5 3.5 0 0 0 18.5 5H16a3.5 3.5 0 0 0-3.5 3.5V12a3 3 0 0 0 3 3H19a3 3 0 0 0 3-3zM16 16.5h5v2.5h-5z",
  online:
    "M12 2a10 10 0 1 0 0 20 10 10 0 0 0 0-20zm6.900 6h-2.800a15 15 0 0 0-1.300-3.400A8 8 0 0 1 18.900 8zM12 4.100c.8 1.100 1.5 2.400 1.900 3.900h-3.800c.4-1.5 1.100-2.800 1.900-3.900zM4.300 14a8 8 0 0 1 0-4h3.300a16 16 0 0 0 0 4zm.8 2h2.800c.3 1.200.8 2.300 1.300 3.400A8 8 0 0 1 5.100 16zm2.800-8H5.100a8 8 0 0 1 4.100-3.400C8.700 5.700 8.200 6.800 7.900 8zm4.100 11.900c-.8-1.100-1.5-2.400-1.900-3.900h3.800c-.4 1.5-1.100 2.800-1.900 3.900zM14.300 14H9.700a14 14 0 0 1 0-4h4.600a14 14 0 0 1 0 4zm.5 5.400c.5-1.100 1-2.200 1.300-3.400h2.800a8 8 0 0 1-4.100 3.400zM16.400 14a16 16 0 0 0 0-4h3.300a8 8 0 0 1 0 4z",
  classic:
    "M7 3h7a5 5 0 0 1 5 5v5a5 5 0 0 1-3 4.600V21H7v-4a5 5 0 0 1-3-4.600V9a3 3 0 0 1 3-3zm0 5a1.300 1.300 0 0 0-1.300 1.300v2A1.700 1.700 0 0 0 7.400 13H13v-2H8.600V8zM8 18.5V20h7v-1.5z",
  urban:
    "M2 22V11h5V6h5v5h1V2h9v20zm2-9v2h2v-2zm0 4v2h2v-2zm5-9v2h2V8zm0 4v2h2v-2zm0 4v2h2v-2zm7-11v2h2V5zm0 4v2h2V9zm0 4v2h2v-2z",
  boss: "M3 18 2 7l5 4 5-7 5 7 5-4-1 11zm0 2h18v2H3z",
  ultimate:
    "M12 2C6.5 2 3 5.700 3 10.5c0 3 1.5 5.100 3.700 6.300V20h3v-2h1.300v2h2v-2h1.300v2h3v-3.200C19.5 15.600 21 13.5 21 10.5 21 5.700 17.5 2 12 2zM8.300 13a2.300 2.300 0 1 1 0-4.600 2.300 2.300 0 0 1 0 4.600zm7.400 0a2.300 2.300 0 1 1 0-4.600 2.300 2.300 0 0 1 0 4.600zM12 16l-1.300-2.200h2.600z",
  sangsue:
    "M12 2s7 8 7 13a7 7 0 0 1-14 0c0-5 7-13 7-13zm-3.5 12.5a3.800 3.800 0 0 0 3.5 4v-1.700a2.200 2.200 0 0 1-2-2.300z",
};

const svgIcon = (key) =>
  '<svg viewBox="0 0 24 24" aria-hidden="true"><path fill="currentColor" d="' + MODE_ICONS[key] + '"/></svg>';

const nextStep = (bestSg, caps) => caps.find((cap) => cap > bestSg) || caps[caps.length - 1];

const previousStep = (o, caps) => caps.filter((cap) => cap <= o).pop() || 0;

const bestWave = () => (save.best43 && save.best43.wave) || 0;

SWB.ui.homeMode = () => {
  const o = HOME_MODES[save.home60] ? save.home60 : "ranked";
  return HOME_MODES[o].lock?.() ? "ranked" : o;
};

SWB.ui.modeMedal = function (homeMode) {
  return (
    '<svg viewBox="0 0 64 64" style="--ek:' +
    HOME_MODES[homeMode].c +
    '" aria-hidden="true"><path class="a" d="M32 2 56 10v21c0 15-10 25-24 31C18 56 8 46 8 31V10z"/><path class="b" d="M32 6 52 13v18c0 13-8 21-20 26.5C20 52 12 44 12 31V13z"/><path class="c" d="M32 6 52 13v8L12 36v-5V13z"/><path class="d" transform="translate(17.600 14.5) scale(1.200)" d="' +
    MODE_ICONS[homeMode] +
    '"/></svg>'
  );
};

/* la plaque au pied du ring : où tu en es dans ce mode */
SWB.ui.renderModePlate = function (homeMode) {
  if (homeMode === "ranked" || homeMode === "online") {
    if (!(net.ready && net.profile?.games > 0) && SWB.network.scouting())
      return {
        key: "scout" + save.off.games,
        art: scoutEmblem,
        col: "#83b5bc",
        t: "Reconnaissance",
        v: save.off.games + "/" + SCOUT_MATCHES,
        p: save.off.games / SCOUT_MATCHES,
        s:
          "Encore " +
          (SCOUT_MATCHES - save.off.games) +
          (save.off.games === SCOUT_MATCHES - 1 ? " combat" : " combats"),
        go: () => SWB.network.openElo("off"),
      };
    const displayElo2 = displayElo();
    const rankStep2 = rankStep(displayElo2);
    return {
      key: "r" + rankStep2.k,
      art: () => SWB.ui.rankEmblem(rankStep2.k),
      col: rankStep2.color,
      t: rankStep2.name,
      v: displayElo2 + (net.ready && net.profile?.games > 0 ? " " + SWB.catalog.translate("en ligne") : " Elo"),
      p: rankStep2.pct,
      s: SWB.ui.ladderLine(rankStep2),
      go: () => SWB.network.openElo(net.ready && net.profile?.games > 0 ? "on" : "off"),
    };
  }
  const homeMode2 = HOME_MODES[homeMode];
  const t = { key: homeMode, art: () => SWB.ui.modeMedal(homeMode), col: homeMode2.c, go: () => SWB.ui.show("ranks") };
  if (homeMode === "boss") {
    const eventState = SWB.combat.eventState();
    const count = EVENT_GOALS.filter((eventGoal) => eventState.done[eventGoal.id]).length;
    const d = 7 - weekDay();
    return Object.assign(t, {
      t: SWB.catalog.translate(weeklyBoss().name),
      v: count + "/" + EVENT_GOALS.length + " " + SWB.catalog.translate("défis"),
      p: count / EVENT_GOALS.length,
      s: d > 1 ? "Nouveau boss dans " + d + " jours" : "Nouveau boss dans 1 jour",
      go: homeMode2.go,
    });
  }
  const s = homeMode2.val();
  const alt = !s && homeMode2.alt ? homeMode2.alt() : "";
  const u = (l) =>
    l +
    " " +
    (l === 1 ? SWB.catalog.translate(homeMode2.unit).replace(/s$/, "") : SWB.catalog.translate(homeMode2.unit));
  const nextStep2 = nextStep(s, homeMode2.caps);
  const previousStep2 = previousStep(s, homeMode2.caps);
  return Object.assign(t, {
    t: s || alt ? "Ton record" : "Aucun record",
    v: s ? u(s) : alt,
    p: s >= nextStep2 ? 1 : (s - previousStep2) / Math.max(1, nextStep2 - previousStep2),
    s: s >= nextStep2 ? "Dernier cap atteint" : "Prochain cap : " + u(nextStep2),
  });
};

/* deux objectifs à portée dans le mode choisi : défi du jour d'abord, puis palmarès */
const GOAL_KEYS_BY_MODE = {
  ranked: ["vswin", "vshits"],
  online: ["vswin", "vshits"],
  classic: ["dodges", "just", "perfect", "feints", "flow"],
  urban: ["counters", "kos", "wave"],
  boss: ["bosswin"],
  ultimate: ["ustreak"],
  sangsue: [],
};

const GOAL_TROPHIES_BY_MODE = {
  ranked: /^(Duel|Victoires)/,
  online: /^(Duel|Victoires)/,
  classic: /^(Classique|Esquive)/,
  urban: /^Urbain/,
  boss: /^Boss/,
  ultimate: /^Ultime/,
  sangsue: /^$/,
};

SWB.ui.renderHomeGoals = function (homeMode2) {
  const list = [];
  const daily = SWB.progress.daily();
  for (const n of daily.ids) {
    const a = DAILY_GOAL_BY_ID[n];
    if (a && !daily.done[n] && GOAL_KEYS_BY_MODE[homeMode2].includes(a.key)) {
      list.push({
        day: 1,
        t: a.txt,
        n: Math.min(a.goal, daily.prog[n] || 0),
        max: a.goal,
        r: a.r,
        k: 2,
        go: () => SWB.ui.show("daily"),
      });
    }
  }
  if (homeMode2 === "boss") {
    const eventState = SWB.combat.eventState();
    for (const eventGoal of EVENT_GOALS) {
      if (!eventState.done[eventGoal.id]) {
        list.push({
          t: eventGoal.txt,
          n: Math.min(eventGoal.goal, eventState.prog[eventGoal.id] || 0),
          max: eventGoal.goal,
          r: eventGoal.r,
          k: 1.5,
          go: () => SWB.ui.show("bossScr"),
        });
      }
    }
  }
  const modeChest = MODE_CHESTS[homeMode2];
  if (modeChest) {
    /* le prochain palier de coffre jamais atteint, puis toujours le meilleur */
    const step = Math.min((save.modeChests || {})[modeChest.t] || 0, modeChest.goals.length - 1);
    list.push({
      t: SWB.catalog.translate(modeChest.goal) + modeChest.goals[step],
      n: 0,
      max: 1,
      k: 1.2,
      x: "Coffre " + MODE_CHEST_STEPS[step],
    });
  }
  if (homeMode2 === "sangsue") {
    const bestSg = save.bestSg || 0;
    const nextStep2 = nextStep(bestSg, HOME_MODES.sangsue.caps);
    list.push({
      t: nextStep2 > 1 ? "Tenir jusqu’à la table " + nextStep2 : "Gagner ta première table",
      n: Math.min(bestSg, nextStep2),
      max: nextStep2,
      k: 1,
      x: "Coffre niv. " + nextStep2,
    });
    list.push(
      save.sgFree === dayKey()
        ? { t: "Soirée gratuite : reviens demain", n: 1, max: 1, k: 0.5, ok: 1 }
        : { t: "Ta soirée gratuite t’attend", n: 0, max: 1, k: 0.5, x: "Gratuit" },
    );
  }
  for (const trophy of TROPHIES) {
    if (trophy.off || save.trophies[trophy.id] || (homeMode2 === "ranked" && /^(online1|win1)$/.test(trophy.id)))
      continue;
    const [a, l, max] = SWB.progress.trophyProgressEconomy(trophy);
    if (!GOAL_TROPHIES_BY_MODE[homeMode2].test(a)) continue;
    const d = Math.min(l || 0, max);
    list.push({
      t: trophy.desc,
      n: d,
      max: max,
      r: trophy.r,
      k: max > 1 ? 0.01 + d / max : 0,
      go: () => SWB.ui.show("trophies"),
    });
  }
  list.sort((n, a) => a.k - n.k || (n.r || 0) - (a.r || 0));
  const list2 = [];
  for (const n of list) {
    if (list2.length < 2 && !list2.some((a) => a.max === n.max && a.n === n.n && n.max > 1)) {
      list2.push(n);
    }
  }
  return list2;
};

/* la feuille des modes */
const paintModeSheet = function () {
  const homeMode = SWB.ui.homeMode();
  byId("modeList").innerHTML = Object.keys(HOME_MODES)
    .map((key) => {
      const homeMode2 = HOME_MODES[key];
      const s = homeMode2.lock?.();
      return (
        '<button type="button" class="modeCard" data-mode-key="' +
        key +
        '" style="--mc:' +
        homeMode2.c +
        '" aria-pressed="' +
        (key === homeMode) +
        '"' +
        (s ? ' data-lock="1"' : "") +
        "><i>" +
        svgIcon(key) +
        "</i><span><b>" +
        (homeMode2.card || homeMode2.n) +
        "</b><small>" +
        homeMode2.d +
        "</small></span><em>" +
        homeMode2.rec() +
        "</em></button>"
      );
    })
    .join("");
};

/* les deux feuilles de l'accueil : les modes, et les objectifs du mode choisi */
const HOME_SHEETS = { modeSheet: "openModes", goalsSheet: "openGoals" };

SWB.ui.toggleSheet = function (id, open) {
  const sheetEl = byId(id);
  if (open === !sheetEl.hidden) return;
  SWB.engine.audio();
  sheetEl.hidden = !open;
  byId(open ? id + "Close" : HOME_SHEETS[id]).focus({ preventScroll: true });
  if (!open) return;
  sheetEl.firstElementChild.scrollTop = 0;
  try {
    SFX.whoosh();
  } catch (err) {
    SWB.engine.reportIncident("ui.toggleSheet", err);
  }
};

SWB.ui.toggleModeSheet = function (open) {
  if (open) {
    paintModeSheet();
  }
  SWB.ui.toggleSheet("modeSheet", open);
};

SWB.ui.pickMode = function (o) {
  const homeMode = HOME_MODES[o];
  if (!homeMode) return;
  if (homeMode.lock?.()) return SWB.ui.toast(homeMode.n, "Se débloque au niveau 5 de fans", "Bientôt");
  save.home60 = o;
  SWB.engine.persist();
  SWB.ui.toggleModeSheet(false);
  SWB.ui.homeMenu();
  if (reducedMotion) return;
  for (const element of [byId("duelGo"), byId("goalsButton"), byId("rankButton")]) {
    element.classList.remove("swapIn");
    element.offsetWidth;
    element.classList.add("swapIn");
  }
  try {
    SWB.engine.soundPlay("imp_light", { gain: 0.4, rate: 0.9 });
  } catch (err) {
    SWB.engine.reportIncident("ui.pickMode", err);
  }
};

/* ===== SCÈNE D'ACCUEIL 6.0 : un vrai échange, avec le décor et l'adversaire du mode choisi ===== */
const homeSceneCache = new Map();
const HOME_RIVALS = ["voyou", "impulsif", "bagarreur", "profiteur", "rapide", "costaud"];
/* un tour sur deux, l'autre tenue de ceux qui en ont une */
const otherOutfit = (round) => Math.floor(round / HOME_RIVALS.length) % 2 > 0;

const homeSceneBackdrop = function (mode, width, height, rankIndex) {
  if (mode === "ranked" || mode === "online") return SWB.ui.hallShowcase(width, height, rankIndex);
  const key = [mode, width, height].join("/");
  if (homeSceneCache.has(key)) return homeSceneCache.get(key);
  const devicePixelRatio = Math.min(1.6, window.devicePixelRatio || 1);
  const canvas = document.createElement("canvas");
  canvas.width = Math.ceil(width * devicePixelRatio);
  canvas.height = Math.ceil(height * devicePixelRatio);
  const pen = canvas.getContext("2d");
  pen.scale(devicePixelRatio, devicePixelRatio);
  /* le décor est celui du vrai combat */
  const id = { boss: "ar-boss", sangsue: "ar-colisee" }[mode] || "ar-ring";
  try {
    /* les arènes sont dessinées en hauteur : on garde leur proportion et on cadre sur l'horizon */
    const height2 = Math.max(height, width * 1.25);
    const y = Math.min(0, height * 0.6 - height2 * 0.56);
    pen.save();
    pen.translate(0, Math.max(y, height - height2));
    if (mode === "urban") {
      pen.drawImage(SWB.engine.buildStreet(devicePixelRatio), 0, 0, width, height2);
    } else {
      ARENAS[id].draw(pen, width, height2);
    }
    pen.restore();
  } catch (err) {
    SWB.engine.reportIncident("ui.sceneBg60", err);
    pen.drawImage(SWB.ui.hallShowcase(width, height, rankIndex), 0, 0, width, height);
  }
  const gradient = pen.createLinearGradient(0, 0, 0, height);
  gradient.addColorStop(0, "rgba(5,7,16,.35)");
  gradient.addColorStop(0.35, "rgba(5,7,16,0)");
  gradient.addColorStop(1, "rgba(5,7,16,.3)");
  pen.fillStyle = gradient;
  pen.fillRect(0, 0, width, height);
  if (homeSceneCache.size > 8) {
    homeSceneCache.clear();
  }
  homeSceneCache.set(key, canvas);
  return canvas;
};

const homeSceneFoe = function (mode, round) {
  if (mode === "boss") {
    const rival = weeklyBoss().id;
    return {
      rival: rival,
      k: 1.2,
      look: SWB.engine.lookFrom({ hair: "rase", gloves: "g-rouge" }),
      glove: SWB.combat.fighterIdentity(rival)[0],
    };
  }
  if (mode === "urban") {
    const homeRival = HOME_RIVALS[round % HOME_RIVALS.length];
    const look = SWB.engine.lookFrom({ hair: "rase", gloves: "g-rouge" });
    /* les bras prennent la couleur des manches */
    const { sleeve } = SWB.render.streetStyle(homeRival, otherOutfit(round));
    if (sleeve) look.bodyCol = sleeve.color;
    return {
      rival: homeRival,
      k: 1,
      look,
      glove: SWB.combat.fighterIdentity(homeRival)[0],
    };
  }
  const e =
    mode === "ranked" || mode === "online"
      ? displayElo()
      : mode === "sangsue"
        ? 850 + 110 * ((save.bestSg || 0) + 1)
        : mode === "ultimate"
          ? 1650
          : 700;
  const random = SWB.combat.mulberry32(round * 97 + Math.round(e));
  const merged = SWB.duel.botLook(e, random);
  /* pas d'aura sur l'adversaire de l'accueil : la vedette, c'est ton boxeur */
  delete merged.aura;
  return { k: 1, look: SWB.engine.lookFrom(merged) };
};

/* instants forts, en ms : salut, direct esquivé d'un pas de côté, contre, crochet qui passe au-dessus, uppercut, K.O. */
const PUNCH_TIMES = { jab: 1370, cross: 1640, hook: 2570, upper: 2900 };

SWB.ui.homeShowcase = function (pen, width, height, dt) {
  const ent = SWB.duel.myEntree()?.id;
  const victoryEmote2 = victoryEmote() || "e-poing";
  const rankIndexOf2 = SWB.network.shownRank();
  const mode = SWB.ui.homeMode();
  const key = [ent, victoryEmote2, rankIndexOf2, width, height, save.equip.gloves, mode].join(":");
  if (!filmCast || filmCast.key !== key) {
    filmCast = { ...SWB.emotes.castCinematic(), key, id: victoryEmote2, t: 0, round: 0, foe60: null };
  }
  const f = filmCast;
  const u = ent && !reducedMotion ? SWB.emotes.emoteLength(ent) : 0;
  const film = SWB.emotes.isFilmCinematic(victoryEmote2);
  const end = u + 4200 + (EMOTES[victoryEmote2].len || 3200) - (film ? 1350 : 0);
  if (!f.foe60) {
    f.foe60 = homeSceneFoe(mode, f.round);
    f.them = f.foe60.look;
    f.foe.rival = f.foe60.rival;
    f.foe.variant = otherOutfit(f.round);
  }
  f.me = SWB.engine.look();
  f.bg = homeSceneBackdrop(mode, width, height, rankIndexOf2);
  f.t = reducedMotion ? u + 900 : f.t + Math.min(64, dt);
  if (f.t >= end) {
    f.t = 0;
    f.round++;
    f.foe60 = null;
    f.hero = SWB.emotes.actorCinematic();
    f.foe = SWB.emotes.actorCinematic();
  }
  if (!f.foe60) return SWB.ui.homeShowcase(pen, width, height, 0);
  const g = f.t - u;
  const b = g - 4200;
  const y = f.round % 2 ? 1 : -1;
  const smoothPose = SWB.render.smoothPose;
  const v = (o, t) => smoothPose((g - o) / (t - o));
  const hold = (o, t, s, n) => v(o, t) * (1 - v(s, n));
  const fast = (o, t) => {
    const ratio = clamp((g - o) / (t - o), 0, 1);
    return ratio * ratio;
  };
  const S = Math.min(width * 0.15, height * 0.132);
  const P = S * 0.77 * f.foe60.k;
  const fg = height * 0.669;
  const ground = height * 0.837;
  const hop = reducedMotion ? 0 : Math.abs(Math.sin(g / 170));
  /* héros : salut, pas de côté, contre, plongée, uppercut */
  const touch = hold(120, 380, 480, 760);
  const slip = hold(1255, PUNCH_TIMES.jab, 1500, 1900);
  const cross = fast(1500, PUNCH_TIMES.cross) * (1 - v(1730, 1960));
  const duck = hold(2370, PUNCH_TIMES.hook - 40, 2690, PUNCH_TIMES.upper);
  const load = hold(2640, 2760, 2800, 2880);
  const upper = fast(2760, PUNCH_TIMES.upper) * (1 - v(3260, 3620));
  const rise = hold(2790, 3020, 3240, 3700);
  /* adversaire : arme, frappe, tombe à côté */
  const wind1 = hold(900, 1190, 1250, 1330);
  const jab = fast(1240, PUNCH_TIMES.jab) * (1 - v(1470, 1720));
  const wind2 = hold(2020, 2330, 2400, 2470);
  const sweep = smoothPose((g - 2400) / 340);
  const hook = hold(2390, 2470, 2660, 2860);
  const hit1 = hold(PUNCH_TIMES.cross - 15, PUNCH_TIMES.cross + 35, PUNCH_TIMES.cross + 70, 2010);
  const hit2 = hold(PUNCH_TIMES.upper - 15, PUNCH_TIMES.upper + 40, PUNCH_TIMES.upper + 260, 3700);
  const k = Math.pow(clamp((g - PUNCH_TIMES.upper - 30) / 700, 0, 1), 1.35);
  const fly = Math.sin(Math.PI * clamp((g - PUNCH_TIMES.upper) / 700, 0, 1));
  const bump = g > 3630 ? Math.sin(Math.PI * clamp((g - 3630) / 190, 0, 1)) * 0.16 : 0;
  const hx0 = width * 0.5 + y * S * 0.82;
  const hy0 = ground - S * 3.25;
  const fx0 = width * 0.5 - y * S * (1.42 - 0.24 * v(760, 1150));
  const hero = f.hero;
  const foe = f.foe;
  const body = (o) => o + (reducedMotion ? 0 : Math.sin(g / 260) * 0.06 * S);
  let body2 = body(hx0);
  let Y = hy0 - (b < 0 && !slip && !duck && !upper ? hop * 0.05 * S : 0);
  hero.frontDodge = true;
  hero.ox = S * (y * 1.62 * slip * (1 - 0.35 * cross) - y * 0.34 * cross - y * 0.2 * duck - y * 0.42 * rise);
  hero.oy = S * (0.26 * slip + 1.32 * duck + 0.18 * load - 0.24 * rise);
  hero.sq = clamp(0.22 * slip + 1.05 * duck + 0.25 * load, 0, 1.1);
  const hx = body2 + hero.ox;
  const hy = Y + hero.oy;
  const ang = -y * 1.54 * k;
  const kick = -y * (0.5 * hit1 + 0.12 * hit2);
  const lean = y * (0.62 * jab + 0.5 * hook - 0.24 * wind1 - 0.3 * wind2) * (1 - k);
  const cx = fx0 + (reducedMotion ? 0 : Math.sin(g / 230 + 1) * 0.05 * P) - y * P * 1.05 * k;
  /* le corps bascule autour de sa taille : il décolle puis retombe */
  const F = cx + Math.sin(ang) * 1.6 * P + (1 - k) * (lean + kick) * P;
  const V =
    fg -
    1.58 * P * (1 - k) -
    0.1 * P * k -
    Math.cos(ang) * 1.6 * P -
    (0.62 * fly + bump) * P +
    0.1 * P * (jab + hook) * (1 - k) +
    (k ? 0 : hop * 0.04 * P);
  foe.ox = k ? 0 : (lean + kick) * P * 0.6;
  foe.hit = Math.max(hit1, hit2 * (1 - 0.6 * k));
  foe.hitDir = -y;
  foe.hitKind39 = g > 2700 ? "upper" : "jab";
  if (b < 0) {
    f.origin = { fx: F, fy: V, fu: P, ang, x: body2, y: Y, u: S };
    const mid = { x: (hx0 + fx0) / 2, y: (hy0 + V) / 2 + 0.55 * S };
    const face = { x: F, y: V + 0.12 * P };
    const t1 = { m: Math.max(cross, touch * 0.9), x: cross ? face.x : mid.x, y: cross ? face.y : mid.y, r: 0.29 };
    const low = { x: hx - y * 0.62 * S, y: hy + 1.5 * S };
    const top = { x: fx0 + y * 0.12 * P, y: fg - (2.68 + 1.15 * v(PUNCH_TIMES.upper, 3080)) * P };
    const t2 =
      upper || load
        ? {
            m: Math.max(load, upper),
            x: lerp(low.x, top.x, upper),
            y: lerp(low.y, top.y, upper) + Math.sin(Math.PI * upper) * 0.25 * S,
            r: 0.31,
          }
        : null;
    /* main avant : salut puis contre ; la même remonte en uppercut */
    hero.target452 = { [-y]: t2 && g > 2600 ? t2 : t1, [y]: null };
    const old = { x: hx0 + y * 0.12 * S, y: hy0 + 0.04 * S };
    const back = { x: F + y * 0.72 * P, y: V + 1.02 * P };
    const out = { x: F + y * 1.35 * P, y: V - 0.42 * P };
    const arc = sweep * 1.25;
    const swing = {
      x: lerp(out.x, hx0 + y * 1.35 * S, Math.min(1.1, arc)),
      y: lerp(out.y, hy0 - 0.1 * S, Math.min(1, arc * 1.15)) - Math.sin(Math.PI * Math.min(1, arc)) * 0.3 * S,
    };
    let glv = { m: 0, x: 0, y: 0, r: 0.34 };
    if (touch > 0.001 && g < 800) glv = { m: touch * 0.9, x: mid.x, y: mid.y, r: 0.29 };
    else if (jab > 0.001 || wind1 > 0.001)
      glv = {
        m: Math.max(wind1 * 0.95, jab),
        x: lerp(back.x, old.x, jab),
        y: lerp(back.y, old.y, jab),
        r: 0.31 + 0.14 * jab,
      };
    else if (hook > 0.001 || wind2 > 0.001)
      glv = { m: Math.max(wind2, hook), x: hook ? swing.x : out.x, y: hook ? swing.y : out.y, r: 0.31 + 0.14 * hook };
    foe.target452 = k > 0.02 ? null : { [y]: glv };
    f.glv = glv;
  }
  if (b >= 0 && film) {
    hero.target452 = null;
    SWB.emotes.sceneCinematic(pen, f, width, height, b + 1350);
  } else {
    if (mode === "ranked" || mode === "online") {
      SWB.ui.stageShowcase(pen, width, height, rankIndexOf2, g);
    } else {
      pen.drawImage(f.bg, 0, 0, width, height);
    }
    const vx = victoryEmote2 === "e-obs-tourbillon";
    const hl = victoryEmote2 === "e-hemo-trou";
    const gone = b < 0 ? 0 : vx ? vortexPull(b) : hl ? blackHolePull(b) : 0;
    pen.save();
    if (b >= 0 && (vx || hl)) {
      const o = hl ? blackHoleZoom(b) : vortexZoom(b);
      const x = F + y * P * 1.5;
      const y2 = fg - 0.3 * P;
      (hl ? SWB.emotes.drawBlackHole : SWB.emotes.drawObsVortex)(pen, x, y2, P * 2 * o, g, o);
      pen.translate(x, y2);
      pen.rotate(gone * gone * 6);
      pen.scale(1 - gone, 1 - gone);
      pen.translate(-x, -y2);
    }
    if (gone < 1) {
      /* ombres au sol : elles lient les deux boxeurs au décor */
      pen.fillStyle = "rgba(6,5,12,.42)";
      pen.beginPath();
      pen.ellipse(cx + y * 0.4 * P * k, fg + 0.04 * P, P * (0.95 + 0.75 * k - 0.35 * fly), P * 0.15, 0, 0, Math.PI * 2);
      pen.fill();
      if (k > 0) {
        SWB.emotes.bodyCinematic(pen, foe, f.them, F, V, P, null, 0, ang, true);
        drawHomeFoeHead(pen, f, F, V, P, ang);
      } else {
        SWB.catalog.drawFighter(pen, foe, { x: F - foe.ox, y: V, u: P, ground: fg - 0.4 * P }, f.them, dt, true);
        drawHomeFoeHead(pen, f, F, V, P, 0);
      }
    }
    pen.restore();
    if (b < 0) drawHomeSceneFx(pen, f, { g, y, S, P, F, V, hx0, hy0, X: body2, Y, slip, duck, fg, me: reducedMotion });
    pen.fillStyle = "rgba(6,5,12,.4)";
    pen.beginPath();
    pen.ellipse(
      b < 0 ? body2 + hero.ox * 0.3 : lerp(body2, width * 0.5, v(4200, 4590)),
      ground + 0.36 * S,
      S * 1.05,
      S * 0.16,
      0,
      0,
      Math.PI * 2,
    );
    pen.fill();
    if (b < 0) {
      hero.emo = g < 0 ? { id: ent, t0: game.vt - f.t, entry: true, go: true } : null;
      SWB.catalog.drawFighter(pen, hero, { x: body2, y: Y, u: S, ground: ground }, f.me, dt, false);
      drawHomeSceneFront(pen, f, { g, y, S, P, hx0, hy0 });
    } else {
      const o = v(4200, 4590);
      const lerp2 = lerp(body2, width * 0.5, o);
      hero.target452 = null;
      hero.ox = hero.oy = hero.sq = 0;
      pen.save();
      pen.translate(lerp2, 0);
      pen.scale(0.22 + 0.78 * Math.abs(2 * o - 1), 1);
      pen.translate(-lerp2, 0);
      hero.emo = { id: victoryEmote2, t0: game.vt - b, win: true };
      SWB.catalog.drawFighter(pen, hero, { x: lerp2, y: hy0, u: S, ground: ground }, f.me, dt, o > 0.5);
      pen.restore();
    }
  }
  if (!reducedMotion) {
    pen.fillStyle = "rgba(8,10,19," + Math.max(1 - v(-u, 320 - u), v(end - u - 360, end - u)) + ")";
    pen.fillRect(0, 0, width, height);
  }
};

const drawHomeFoeHead = function (pen, f, x, y, u, ang) {
  if (!f.foe60.rival) return;
  /* le visage suit la tête quand elle encaisse */
  const a = (reducedMotion ? 0.16 : 1) * f.foe.hit * f.foe.hit * (2 - f.foe.hit);
  pen.save();
  pen.translate(x, y);
  pen.rotate(ang);
  SWB.combat.drawRivalPortrait(
    pen,
    { x: f.foe.hitDir * a * 0.47 * u, hy: -a * (f.foe.hitKind39 === "upper" ? 0.35 : 0.13) * u, u },
    f.foe60.rival,
    f.foe.variant,
    "mask",
    Math.abs(ang) > 0.5 ? "out" : f.foe.hit > 0.25 ? "hit" : "",
  );
  pen.restore();
};

/* derrière le héros : étoiles du contre, poussière de la chute */
const drawHomeSceneFx = function (pen, f, o) {
  const burst = (t, x, y, r, n, col, len) => {
    const s = (o.g - t) / len;
    if (s < 0 || s > 1) return;
    const alpha = 1 - s;
    pen.save();
    pen.translate(x, y);
    pen.globalAlpha = alpha;
    if (s < 0.4) {
      pen.fillStyle = "#fff";
      pen.beginPath();
      pen.arc(0, 0, r * (0.5 + s), 0, Math.PI * 2);
      pen.fill();
    }
    pen.strokeStyle = col;
    pen.lineCap = "round";
    pen.lineWidth = Math.max(1.5, r * 0.16 * alpha);
    for (let i = 0; i < n; i++) {
      pen.rotate((Math.PI * 2) / n);
      SWB.engine.line(pen, r * (0.75 + 0.9 * s), 0, r * (1.05 + 1.5 * s), 0);
    }
    pen.restore();
  };
  burst(PUNCH_TIMES.cross, o.F, o.V, o.P * 0.5, 8, "#ffd76a", 240);
  burst(PUNCH_TIMES.upper, o.F + o.y * 0.1 * o.P, o.V + 0.4 * o.P, o.P * 0.78, 11, "#ffe08a", 330);
  const d = (o.g - 3620) / 460;
  if (d > 0 && d < 1) {
    pen.save();
    pen.fillStyle = "rgba(226,216,200," + 0.5 * (1 - d) + ")";
    for (let i = 0; i < 7; i++) {
      const s = (i - 3) / 3;
      pen.beginPath();
      pen.ellipse(
        o.F + o.y * 1.5 * o.P + s * (1.5 + d) * o.P,
        o.fg - (0.1 + 0.32 * d) * o.P,
        o.P * (0.24 + 0.28 * d),
        o.P * (0.14 + 0.16 * d),
        0,
        0,
        Math.PI * 2,
      );
      pen.fill();
    }
    pen.restore();
  }
};

/* devant : le sifflement du gant qui passe dans le vide, là où était la tête */
const drawHomeSceneFront = function (pen, f, o) {
  const trail = (t, len, pts) => {
    const s = (o.g - t) / len;
    if (s < 0 || s > 1) return;
    const a = Math.min(1, s * 3) * (1 - s);
    pen.save();
    pen.lineCap = "round";
    for (let l = -1; l < 2; l++) {
      pen.globalAlpha = a * (l ? 0.5 : 0.85);
      pen.strokeStyle = l ? "#bfe6ff" : "#fff";
      pen.lineWidth = o.S * (l ? 0.05 : 0.085);
      pen.beginPath();
      const h = l * 0.2 * o.S;
      pen.moveTo(pts[0], pts[1] + h);
      pen.quadraticCurveTo(pts[2], pts[3] + h, pts[4], pts[5] + h * 0.6);
      pen.stroke();
    }
    pen.restore();
  };
  if (reducedMotion) return;
  const { S, y, hx0, hy0 } = o;
  trail(PUNCH_TIMES.jab - 40, 260, [
    hx0 - y * 1.05 * S,
    hy0 - 0.35 * S,
    hx0 - y * 0.5 * S,
    hy0 - 0.12 * S,
    hx0 + y * 0.05 * S,
    hy0 + 0.02 * S,
  ]);
  trail(PUNCH_TIMES.hook - 90, 300, [
    hx0 - y * 1.3 * S,
    hy0 - 0.35 * S,
    hx0 - y * 0.1 * S,
    hy0 - 0.85 * S,
    hx0 + y * 1.2 * S,
    hy0 - 0.12 * S,
  ]);
};
