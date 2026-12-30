/* Palmarès et carte de boxeur */

SWB.ui.challengeText = (o) =>
  typeof o.excl != "string" ? "Défi" : o.rue ? o.excl + " · " + SWB.progress.streetCount(o) : o.excl;

/* Palmarès : trophées et cosmétiques de défi, côte à côte */
SWB.ui.renderTrophyTabs = function (o) {
  const e = (t, s) =>
    '<button type="button" data-trophy-tab="' + t + '" aria-pressed="' + (t === o) + '">' + s + "</button>";
  const html = e("troph", "Trophées") + e("defi", "Cosmétiques à gagner");
  for (const element of document.querySelectorAll(".trophy-tab")) {
    if (element._h !== html) {
      element._h = html;
      element.innerHTML = html;
    }
  }
  byId("trophyShop").hidden = shopTab !== "defi";
};

/* ===== CARTE DE BOXEUR 6.1 : une image à partager ===== */
let cardPose = 0;
let cardBlob = null;
let cardDrawToken = 0;
const CARD_WIDTH = 1080;
const CARD_HEIGHT = 1350;

const cardPoses = () =>
  ["", victoryEmote(), ...(save.emoFav || [])].filter(
    (o, index, t) => t.indexOf(o) === index && (!o || (EMOTES[o] && isOwned(o) && !SWB.emotes.isFilmCinematic(o))),
  );

/* le même écusson que dans le jeu, tracé dans le canvas */
const drawRankCrest = function (pen, rankIndex, t, s, n) {
  const a = RANKS[clamp(rankIndex, 0, RANKS.length - 1)][2];
  const l = rankIndex < 3 ? 0 : rankIndex < 6 ? 1 : 2;
  const r = (d, color) => {
    pen.fillStyle = color;
    return pen.fill(new Path2D(d));
  };
  const mixHexColors2 = mixHexColors(a, "#060913", 0.78);
  pen.save();
  pen.translate(t - n / 2, s - n / 2);
  pen.scale(n / 64, n / 64);
  if (l) {
    r("M9 15 0 10l2 9-1 1 3 7-1 1 6 8zM55 15l9-5-2 9 1 1-3 7 1 1-6 8z", mixHexColors(a, "#ffffff", 0.25));
  }
  r("M32 2 56 10v21c0 15-10 25-24 31C18 56 8 46 8 31V10z", mixHexColors(a, "#05070f", 0.55));
  r("M32 6 52 13v18c0 13-8 21-20 26.5C20 52 12 44 12 31V13z", a);
  r("M32 6 52 13v8L12 36v-5V13z", "rgba(255,255,255,.28)");
  r(
    l === 2
      ? "M19 25l-2-12 8 5 7-9 7 9 8-5-2 12z"
      : l === 1
        ? "M32 10l3.2 6.6 7.2 1-5.2 5 1.2 7.2L32 26.4l-6.4 3.4 1.2-7.2-5.2-5 7.2-1z"
        : "M27 20a5 5 0 1 0 10 0a5 5 0 1 0-10 0z",
    mixHexColors2,
  );
  for (let i = 0; i <= rankIndex % 3; i++) r("M20 " + (43 - i * 6) + "l12 6 12-6v4.5l-12 6-12-6z", mixHexColors2);
  pen.restore();
};

SWB.ui.drawBoxerCard = function (canvas) {
  canvas.width = CARD_WIDTH;
  canvas.height = CARD_HEIGHT;
  const pen = canvas.getContext("2d");
  const translate = SWB.catalog.translate;
  const offlineStats = SWB.network.offlineStats();
  const n = net.profile?.games >= 5 && net.profile.elo > offlineStats.elo ? net.profile : offlineStats;
  const rankIndexOf2 = rankIndexOf(n.elo);
  const [, l, color] = RANKS[rankIndexOf2];
  const cardPoses2 = cardPoses();
  const f = cardPoses2[cardPose % cardPoses2.length];
  pen.drawImage(SWB.ui.hallShowcase(CARD_WIDTH, CARD_HEIGHT, rankIndexOf2, true), 0, 0, CARD_WIDTH, CARD_HEIGHT);
  const gradient = pen.createRadialGradient(540, 560, 0, 540, 560, 620);
  gradient.addColorStop(0, color + "80");
  gradient.addColorStop(1, color + "00");
  pen.fillStyle = gradient;
  pen.fillRect(0, 0, CARD_WIDTH, CARD_HEIGHT);
  /* le boxeur */
  const rig = newRig();
  const look = SWB.engine.look();
  const canvas2 = document.createElement("canvas");
  if (f) {
    rig.emo = { id: f, t0: game.vt - SWB.emotes.emoteLength(f) * 0.5, loop: true };
  }
  canvas2.width = CARD_WIDTH;
  canvas2.height = CARD_HEIGHT;
  const pen2 = canvas2.getContext("2d");
  for (let i = 0; i < 3; i++) {
    pen2.clearRect(0, 0, CARD_WIDTH, CARD_HEIGHT);
    SWB.catalog.drawFighter(pen2, rig, { x: 540, y: 392, u: 158, ground: 392 + 3.77 * 158 }, look, 16, true);
  }
  pen.drawImage(canvas2, 0, 0);
  /* bandeau du bas */
  const gradient2 = pen.createLinearGradient(0, 860, 0, CARD_HEIGHT);
  gradient2.addColorStop(0, "rgba(10,6,20,0)");
  gradient2.addColorStop(0.32, "rgba(10,6,20,.86)");
  gradient2.addColorStop(1, "#0a0614");
  pen.fillStyle = gradient2;
  pen.fillRect(0, 860, CARD_WIDTH, CARD_HEIGHT - 860);
  const v = (text, x, y, font, color, textAlign = "left", L = 960) => {
    pen.font = font;
    pen.fillStyle = color;
    pen.textAlign = textAlign;
    pen.textBaseline = "alphabetic";
    return pen.fillText(text, x, y, L);
  };
  drawRankCrest(pen, rankIndexOf2, 150, 1085, 176);
  let y = 104;
  const text = String(account.pseudo || translate("Boxeur SWB")).toUpperCase();
  for (pen.font = displayFont(y); y > 52 && pen.measureText(text).width > 740;) {
    y -= 4;
    pen.font = displayFont(y);
  }
  v(text, 262, 1098, displayFont(y), "#ffffff", "left", 760);
  v(
    n === offlineStats && SWB.network.scouting() ? translate("Reconnaissance") : translate(l) + " · " + n.elo + " Elo",
    264,
    1154,
    '700 46px "Barlow Condensed", sans-serif',
    mixHexColors(color, "#ffffff", 0.35),
  );
  const list = [
    [formatNumber((offlineStats.wins || 0) + (net.profile?.wins || 0)), translate("Victoires")],
    [Object.keys(save.trophies || {}).length, translate("Trophées")],
    [ITEMS.filter((item) => item.price && save.owned[item.id]).length, translate("Cosmétiques")],
  ];
  list.forEach((P, index) => {
    const x = 60 + index * 326;
    pen.fillStyle = "rgba(255,255,255,.09)";
    pen.beginPath();
    if (pen.roundRect) {
      pen.roundRect(x, 1190, 308, 104, 22);
    } else {
      pen.rect(x, 1190, 308, 104);
    }
    pen.fill();
    v(String(P[0]), x + 24, 1264, displayFont(56), "#ffffff", "left", 130);
    v(P[1], x + 284, 1257, '600 34px "Barlow Condensed", sans-serif', "#c9d4f3", "right", 150);
  });
  /* titre et cadre */
  v("STICKMAN WORLD BOXING", 540, 96, displayFont(48), "#ffffff", "center");
  pen.fillStyle = "#e8313c";
  pen.fillRect(440, 118, 200, 8);
  pen.strokeStyle = color;
  pen.lineWidth = 12;
  pen.beginPath();
  if (pen.roundRect) {
    pen.roundRect(14, 14, CARD_WIDTH - 28, CARD_HEIGHT - 28, 44);
  } else {
    pen.rect(14, 14, CARD_WIDTH - 28, CARD_HEIGHT - 28);
  }
  pen.stroke();
  const P =
    location.protocol === "https:" && !/claude|localhost/.test(location.hostname)
      ? location.hostname.replace(/^www\./, "")
      : "";
  if (P) {
    v(P, 540, 162, '600 32px "Barlow Condensed", sans-serif', "#e9efff", "center");
  }
  /* l'image est prête avant le toucher : le partage iOS doit partir tout de suite */
  const x = ++cardDrawToken;
  cardBlob = null;
  canvas.toBlob((k) => x === cardDrawToken && (cardBlob = k), "image/png");
};

const downloadBlob = function (cardBlob) {
  const link = document.createElement("a");
  const href = URL.createObjectURL(cardBlob);
  link.href = href;
  link.download = "carte-swb.png";
  link.click();
  setTimeout(() => URL.revokeObjectURL(href), 60000);
};

SWB.ui.shareBoxerCard = function () {
  document.getElementById("boxerCard")?.remove();
  const element = document.createElement("dialog");
  const e = typeof navigator.canShare == "function" && typeof File == "function";
  element.id = "boxerCard";
  element.setAttribute("aria-label", "Ma carte de boxeur");
  element.setAttribute("autofocus", "");
  element.tabIndex = -1;
  element.innerHTML =
    '<header><b>Ma carte</b><button type="button" data-x61 aria-label="Fermer">✕</button></header><canvas aria-label="Ma carte de boxeur"></canvas><div class="cardRow"><button type="button" class="altButton" data-card-pose>Changer la pose</button><button type="button" class="altButton" data-save-card>Enregistrer</button></div>' +
    (e ? '<button type="button" class="bigButton" data-share-card>Partager</button>' : "");
  document.body.append(element);
  const element2 = element.querySelector("canvas");
  const element3 = element.querySelector("[data-card-pose]");
  element3.hidden = cardPoses().length < 2;
  SWB.ui.drawBoxerCard(element2);
  document.fonts?.ready.then(() => element.isConnected && SWB.ui.drawBoxerCard(element2));
  element.onclick = async (event) => {
    if (event.target === element || event.target.closest("[data-x61]")) return element.close();
    if (event.target.closest("[data-card-pose]")) {
      SWB.engine.audio();
      cardPose++;
      return SWB.ui.drawBoxerCard(element2);
    }
    if (!cardBlob) return;
    if (event.target.closest("[data-save-card]")) return downloadBlob(cardBlob);
    if (event.target.closest("[data-share-card]")) {
      const cardBlob2 = cardBlob;
      const l = new File([cardBlob2], "carte-swb.png", { type: "image/png" });
      if (!navigator.canShare({ files: [l] })) return downloadBlob(cardBlob2);
      try {
        await navigator.share({ files: [l] });
      } catch (err) {
        if (!(err && err.name === "AbortError")) {
          downloadBlob(cardBlob2);
        }
      }
    }
  };
  element.onclose = () => element.remove();
  element.showModal();
  element.focus();
};

const hexToTriplet = (o) => [1, 3, 5].map((e) => parseInt(o.slice(e, e + 2), 16));

const mixHexColors = (o, e, t) => {
  const hexToTriplet2 = hexToTriplet(o);
  const hexToTriplet3 = hexToTriplet(e);
  return (
    "#" +
    hexToTriplet2
      .map((a, index) =>
        Math.round(a + (hexToTriplet3[index] - a) * t)
          .toString(16)
          .padStart(2, "0"),
      )
      .join("")
  );
};
