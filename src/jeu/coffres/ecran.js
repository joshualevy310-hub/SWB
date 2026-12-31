/* Emplacements de coffres et fiche détaillée */

SWB.chests.chestDetail = function (e) {
  const t = SWB.chests.chestSlots()[e];
  if (!t) return;
  const chestOdds = t.t === "or" ? null : SWB.chests.chestOdds(t);
  const list = ["Commun", "Rare", "Épique", "Légendaire"];
  const isChestReady2 = isChestReady(t);
  const l =
    SWB.chests
      .chestSlots()
      .filter((chestSlot) => chestSlot && chestSlot !== t && chestSlot.st === "open" && chestTimeLeft(chestSlot) > 0)
      .length >= (hasPassPlus() ? 2 : 1);
  const chestCoins2 = chestCoins(t);
  const rank = RANKS[t.rk || 0];
  const chestColor2 = chestColor(t);
  let u =
    {
      rang: "Un cosmétique et des pièces. Plus ton Elo est haut, plus le coffre vaut cher.",
      or: "Les plus chanceux repartent avec le gros lot.",
      perdu: "Un cosmétique, avec de bonnes chances d’être rare.",
      luxe: "Un cosmétique rare, épique ou légendaire.",
      interdit: "Un légendaire inédit. Collection complète · compensation en pièces.",
      gros: "3 cosmétiques d’un coup.",
      intelligent: "Un cosmétique que tu n’as pas encore. Collection complète · compensation en pièces.",
      legendaire: "Un légendaire inédit ou une compensation si ta collection est complète.",
      obsidienne: "Hyper rare : une obsidienne garantie.",
    }[t.t] || "";
  const minimumRarity = SWB.chests.minimumRarity(t);
  if (t.t === "hemo") {
    const carmoBeaten2 = carmoBeaten() && t.lv >= 18 && (save.hemoDry || 0) >= HEMO_PITY;
    u =
      "Table " +
      t.lv +
      " · Bonus hémorragique " +
      (carmoBeaten2 ? "garanti" : (sangsueHemoOdds(t.lv) * 100).toFixed(2).replace(".", ",") + " %") +
      ".";
  }
  if (isModeChest(t)) {
    const mode = Object.values(MODE_CHESTS).find((entry) => entry.t === t.t);
    u =
      SWB.catalog.translate(
        {
          classique: "Le coin du boxeur : une paire de gants ou un short.",
          urbain: "Le style de la rue : une tenue ou de quoi changer de tête.",
          ultime: "De l’énergie pure : aura, traînée, emote, entrée ou couleur.",
        }[t.t],
      ) +
      (t.lv < mode.goals.length
        ? ` ${SWB.catalog.translate(mode.goal)}${mode.goals[t.lv]} : ${SWB.catalog.translate("coffre plus gros")}.`
        : "");
  }
  if (t.t === "sang") {
    u = "Table " + t.lv + " · La qualité progresse à chaque table.";
  }
  if (minimumRarity) {
    u += " Premier tirage au moins " + list[minimumRarity - 1].toLowerCase() + ".";
  }
  const chestCount = SWB.chests.chestCount(t);
  const chestCoinRange = SWB.chests.chestCoinRange(t);
  const html =
    t.t === "or" || !chestCount
      ? `<b>${formatNumber(chestCoins2[0])}–${formatNumber(chestCoins2[1])}</b><span>pièces</span>`
      : `<b>${chestCount[0] === chestCount[1] ? chestCount[0] : chestCount[0] + "–" + chestCount[1]}<em>cosm.</em></b><span>${SWB.chests.chestCoinRange(t).join("–") + " pièces"}</span>`;
  const b = (O) => {
    const $ = Math.max(O > 0 ? 1 : 0, Math.round(O / 5));
    return `<div class="seg">${Array.from({ length: 20 }, (G, F) => `<i class="${F < $ ? "on" : ""}"></i>`).join("")}</div>`;
  };
  const y = ["#aab6cc", "#4fc3ff", "#b46bff", "#f2c14e"];
  const text = chestOdds
    ? list
        .map((O, index) =>
          chestOdds[index]
            ? `<div class="orow" style="--rc:${y[index]}"><span class="gem"></span><div class="ot"><b>${O}</b>${b(chestOdds[index])}</div><strong>${Number(chestOdds[index].toFixed(2)).toLocaleString("fr-FR")} %</strong></div>`
            : "",
        )
        .join("")
    : Array.from({ length: chestCoins2[1] - chestCoins2[0] + 1 }, (O, $) => {
        const G =
          100 *
          (Math.cbrt(Math.min(1, ($ + 0.5) / (chestCoins2[1] - chestCoins2[0]))) -
            Math.cbrt(Math.max(0, ($ - 0.5) / (chestCoins2[1] - chestCoins2[0]))));
        return `<div class="orow" style="--rc:#f2c14e"><span class="gem"></span><div class="ot"><b>${chestCoins2[0] + $} pièces</b>${b(G)}</div><strong>${G.toFixed(2).replace(".", ",")} %</strong></div>`;
      }).join("");
  const A = HEMO_ODDS_BASE[t.t]
    ? `<div class="cry"><div class="pips">${[0, 1, 2, 3].map((O) => `<i class="${O < (save.obsCry || 0) ? "on" : ""}"></i>`).join("")}</div><span>Peut contenir un <b>cristal d’obsidienne</b> · tu en as <b>${save.obsCry || 0}/4</b>, à 4 une obsidienne est garantie</span></div>`
    : "";
  const chestDurationMs2 = chestDurationMs(t);
  const chestDurationMs3 = t.st === "open" ? chestTimeLeft(t) : 0;
  const x =
    t.st === "open" && !isChestReady2
      ? `<div class="tbar"><i style="width:${Math.round(100 * (1 - chestDurationMs3 / chestDurationMs2))}%"></i></div>`
      : "";
  const html2 = isChestReady2
    ? `<button class="go" type="button" data-cho="${e}">Ouvrir<small>il est prêt</small></button>`
    : t.st === "open"
      ? `<button class="go" type="button" disabled>Ouverture en cours<small>encore ${formatDuration(chestDurationMs3)}</small></button>`
      : hasPassPlus()
        ? `<button class="go" type="button" disabled>En attente<small>Départ automatique dans ${formatDuration(Math.max(0, t.start50 - serverNow()))}</small></button>`
        : `<button class="go" type="button" data-chs="${e}" ${l ? "disabled" : ""}>${l ? "Un autre coffre s’ouvre" : "Lancer l’ouverture"}<small>${l ? "un seul à la fois" : "prêt dans " + formatDuration(chestDurationMs2)}</small></button>`;
  const needed = SWB.chests.keysNeeded(t);
  const missing = hasFreeKeys() ? 0 : Math.max(0, needed - (save.keys || 0));
  const keyWord = (count) => count + (count > 1 ? " clés" : " clé");
  const L = needed
    ? `<button class="sec key" type="button" data-chk="${e}">${KEY_ICON}<span><b>Ouvrir maintenant · ${keyWord(needed)}</b><small>${missing ? `Il t’en manque ${missing} : ${SWB.eco.tag(SWB.eco.keysPrice(missing))}` : hasFreeKeys() ? "∞" : `Tu en as ${save.keys}`}</small></span></button>`
    : "";
  const waiting = hasPassPlus() ? SWB.chests.chestSlots().filter((chestSlot) => chestSlot?.st === "lock") : [];
  const R =
    (t.st === "open" && needed > 1 && (hasFreeKeys() || save.keys > 0)
      ? `<button class="sec" type="button" data-chh="${e}">−${ECO.key.minutes} min · 1 clé</button>`
      : "") +
    (waiting.length > 1 && waiting[0] !== t && waiting.includes(t)
      ? `<button class="sec" type="button" data-chq="${e}">Ouvrir avant les autres</button>`
      : "") +
    (save.modAcc ? `<button class="sec" type="button" data-chm="${e}">\uE114 Changer</button>` : "");
  const full = (html) => html.replace('class="sec', 'class="sec full');
  const chPopCardEl = byId("chPopCard");
  chPopCardEl.currentChest = t;
  chPopCardEl.dataset.keys = needed;
  chPopCardEl.className = "elocard chf";
  chPopCardEl.style.setProperty("--cc", chestColor2);
  chPopCardEl.innerHTML = `<button class="chfx" type="button" data-chx="1" aria-label="Fermer">✕</button><canvas class="chestPreview" id="chPv"></canvas>
    <div class="chhd"><small>${t.t === "rang" ? "Coffre de rang" : CHEST_TAGLINES[t.t] || "Coffre"}</small><h2>${t.t === "rang" ? rank[1] : CHESTS[t.t][1]}</h2>
      <div class="chips"><span class="chip k"><i></i>${t.t === "rang" ? "Rang " + rank[1] : chestShortName(t)}</span><span class="chip">${t.off ? "Hors ligne" : isModeChest(t) ? "Palier " + MODE_CHEST_STEPS[modeChestStep(t)] : t.lv ? (t.gift ? "Carmoniaque" : "Sangsue") : "Standard"}</span>${isChestReady2 ? '<span class="chip k">Prêt !</span>' : ""}</div></div>
    <div class="chbody"><p class="chdesc">${u}</p>
      <div class="tape"><div>${html}</div><div><b>${isModeChest(t) ? MODE_CHEST_STEPS[modeChestStep(t)] : t.lv ? t.lv : CHESTS[t.t][2] + "%"}</b><span>${isModeChest(t) ? "palier" : t.lv ? "niveau" : "par victoire"}</span></div><div><b>${formatDuration(chestDurationMs2)}</b><span>ouverture</span></div></div>
      ${x}<small>${chestOdds ? "Chances par tirage avant minimum garanti et bonus" : ""}</small><div class="odds">${text}</div>${A}
      ${t.off ? '<p class="note">Hors ligne · bonus de cristaux et d’obsidienne réduits.</p>' : ""}
      <p class="chval"><span>Valeur moyenne</span>${SWB.eco.tag(SWB.eco.round(SWB.eco.chestValue(t)))}</p>
      ${t.st === "open" && !isChestReady2 ? SWB.progress.videoButtonReward("chest", "−" + ECO.key.minutes + " min", e) : ""}
      <div class="acts">${html2}${full(L)}${(R.match(/<button/g) || []).length === 1 ? full(R) : R}</div></div>`;
  byId("chPop").hidden = false;
  const chPvEl = byId("chPv");
  chestPreview.c = t;
  chestPreview.cv = chPvEl;
};

SWB.chests.renderChests = function () {
  const chSlotsEl = byId("chSlots");
  if (!chSlotsEl) return;
  const chestSlots = SWB.chests.chestSlots();
  chSlotsEl.classList.toggle("fiveSlots", chestSlots.length === 5);
  byId("keyCnt").textContent =
    (hasFreeKeys() ? "\uE109 ∞ (testeur)" : save.keys > 0 ? `\uE109 ${save.keys}` : "") +
    (save.obsCry ? `  \uE108 ${save.obsCry}/4` : "");
  chSlotsEl.innerHTML = chestSlots
    .map((chestSlot, index) =>
      chestSlot
        ? `<button type="button" class="slot full ${isChestReady(chestSlot) ? "ready" : ""}" data-slot="${index}" style="--cc:${chestColor(chestSlot)}"><canvas></canvas><b>${chestShortName(chestSlot)}</b><small>${chestClock(chestSlot)}</small></button>`
        : save.modAcc
          ? `<button type="button" class="slot empty" data-slot="${index}"><b>＋</b><small>choisir</small></button>`
          : '<button type="button" class="slot empty" disabled aria-label="Vide"><b>+</b></button>',
    )
    .join("");
};

SWB.chests.chestTick = function () {
  const now = performance.now();
  if (
    byId("chOpen").hidden &&
    byId("chPop").hidden &&
    (byId("menu").hidden || now - (SWB.chests.chestTick.last2 || 0) < 42)
  ) {
    requestAnimationFrame(SWB.chests.chestTick);
    return;
  }
  SWB.chests.chestTick.last2 = now;
  if (!byId("menu").hidden) {
    const chestSlots = SWB.chests.chestSlots();
    const chSlotsEl = byId("chSlots");
    chestSlots.forEach((chestSlot, index) => {
      const element = chestSlot && chSlotsEl.children[index] && chSlotsEl.children[index].querySelector("canvas");
      if (!element) return;
      const clientWidth = element.clientWidth;
      const clientHeight = element.clientHeight;
      const f = Math.min(2, devicePixelRatio || 1);
      if (!clientWidth) return;
      if (element.width !== Math.round(clientWidth * f) || element.height !== Math.round(clientHeight * f)) {
        element.width = Math.round(clientWidth * f);
        element.height = Math.round(clientHeight * f);
      }
      const pen = element.getContext("2d");
      pen.setTransform(f, 0, 0, f, 0, 0);
      pen.clearRect(0, 0, clientWidth, clientHeight);
      const p = !reducedMotion && isChestReady(chestSlot) ? Math.sin(now / 180) * 2 : 0;
      SWB.chests.drawChestArt(
        pen,
        chestSlot.t,
        clientWidth / 2,
        clientHeight * 0.56 + p,
        Math.min(clientWidth * 0.84, clientHeight * 1.05),
        { t: now, col: chestColor(chestSlot), rn: RANKS[chestSlot.rk || 0][1] },
      );
    });
  }
  if (!byId("chPop").hidden && chestPreview.cv && chestPreview.c && chestPreview.cv.isConnected) {
    const canvas = chestPreview.cv;
    const clientWidth = canvas.clientWidth || 300;
    const clientHeight = canvas.clientHeight || 190;
    const a = Math.min(2, devicePixelRatio || 1);
    if (canvas.width !== Math.round(clientWidth * a) || canvas.height !== Math.round(clientHeight * a)) {
      canvas.width = Math.round(clientWidth * a);
      canvas.height = Math.round(clientHeight * a);
    }
    const pen = canvas.getContext("2d");
    pen.setTransform(a, 0, 0, a, 0, 0);
    pen.clearRect(0, 0, clientWidth, clientHeight);
    const chestColor2 = chestColor(chestPreview.c);
    try {
      SWB.chests.drawChestScene(pen, clientWidth, clientHeight, chestColor2, now);
    } catch (err) {
      SWB.engine.reportIncident("chests.chestTick.1", err);
    }
    const d = reducedMotion ? 0 : Math.sin(now / 600) * 3;
    SWB.chests.drawChestArt(
      pen,
      chestPreview.c.t,
      clientWidth / 2,
      clientHeight * 0.64 + d,
      Math.min(120, clientWidth * 0.33),
      { t: now, col: chestColor2, rn: RANKS[chestPreview.c.rk || 0][1] },
    );
  }
  if (!byId("chOpen").hidden && SWB.chests.chestAnimation.c) {
    const chOpenCvEl = byId("chOpenCv");
    const clientWidth = chOpenCvEl.clientWidth;
    const clientHeight = chOpenCvEl.clientHeight;
    const a = Math.min(2, devicePixelRatio || 1);
    if (chOpenCvEl.width !== Math.round(clientWidth * a) || chOpenCvEl.height !== Math.round(clientHeight * a)) {
      chOpenCvEl.width = Math.round(clientWidth * a);
      chOpenCvEl.height = Math.round(clientHeight * a);
    }
    const pen = chOpenCvEl.getContext("2d");
    pen.setTransform(a, 0, 0, a, 0, 0);
    pen.clearRect(0, 0, clientWidth, clientHeight);
    const r = (now - SWB.chests.chestAnimation.t0) / 1500;
    const d = r < 0.6 ? Math.sin(now / 25) * clientWidth * 0.012 * (r / 0.6) : 0;
    const ratio = clamp((r - 0.6) / 0.3, 0, 1);
    SWB.chests.drawChestArt(
      pen,
      SWB.chests.chestAnimation.c.t,
      clientWidth / 2 + d,
      clientHeight / 2,
      clientWidth * 0.62,
      { t: now, col: chestColor(SWB.chests.chestAnimation.c), rn: RANKS[SWB.chests.chestAnimation.c.rk || 0][1] },
      ratio,
    );
    if (r >= 1) {
      const u = SWB.chests.chestAnimation.cb;
      SWB.chests.chestAnimation.c = null;
      byId("chOpen").hidden = true;
      if (u) {
        u();
      }
    }
  }
  requestAnimationFrame(SWB.chests.chestTick);
};

SWB.chests.dodgeRow = function () {
  const gdv = save.equip.gdv || "tete";
  return `<div class="atelier"><b>Garde Le Flow · esquive des crochets</b><div class="tabs" style="margin:6px 0 2px">${[
    ["tete", "Tête seule"],
    ["pivot", "Pivot diagonal"],
  ]
    .map(([t, s]) => `<button type="button" data-gdv="${t}" aria-selected="${gdv === t}">${s}</button>`)
    .join(
      "",
    )}</div><span>${gdv === "pivot" ? "Il recule un pied en diagonale et tout son corps tourne d’environ 45°, droit et relâché : le crochet passe devant lui." : "Le corps reste planté, seule la tête se décale."}</span></div>`;
};

SWB.chests.setPrice = function (itemSet) {
  const t = itemSet.items.filter((item) => !isOwned(item)).reduce((total, n) => total + ITEM_BY_ID[n].price, 0);
  return SWB.eco.round(t * (1 - ECO.shop.set));
};

SWB.chests.setThumb = function (itemSet) {
  const merged = Object.assign({}, save.equip);
  itemSet.items.forEach((item) => (merged[ITEM_BY_ID[item].cat] = item));
  delete merged.hair;
  const s = itemSet.id + JSON.stringify(merged);
  return setThumbs[s] || (setThumbs[s] = SWB.ui.lookThumb(merged, true));
};

const hasFreeKeys = () => !labLocked && !!(save.probaAcc || (save.modAcc && modEconomy().keys));

const chestColor = (chestSlot) => (chestSlot.t === "rang" ? RANKS[chestSlot.rk || 0][2] : CHESTS[chestSlot.t][4]);

const chestTimeLeft = (chestSlot) => (chestSlot.st === "open" ? Math.max(0, chestSlot.end - serverNow()) : 0);

const isChestReady = (chestSlot) =>
  chestSlot && (chestSlot.st === "ready" || (chestSlot.st === "open" && chestTimeLeft(chestSlot) <= 0));

const formatDuration = (chestDurationMs) => {
  const e = Math.ceil(chestDurationMs / 60000);
  return e >= 60 ? `${Math.floor(e / 60)} h${e % 60 ? " " + String(e % 60).padStart(2, "0") : ""}` : `${e} min`;
};

const chestPreview = { c: null, cv: null };
const setThumbs = {};
