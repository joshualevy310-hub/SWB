/* Historique et fiche de chaque combat */

SWB.duel.fightLogAdd = function (fight, t, s) {
  if (game.free || game.tuto || fight.aca || fight.train || fight.key === "intro" || fight.logged) return;
  fight.logged = true;
  const list = (save.fights = save.fights || []);
  list.unshift({
    t: Date.now(),
    m: fightLabel(fight),
    w: s ? 0.5 : t ? 1 : 0,
    hp: [Math.max(0, Math.round(game.hp)), Math.max(0, Math.round(fight.botHp))],
    q: !!fight.quit,
    o: SWB.duel.fightOpp(fight, t),
  });
  list.splice(20);
  SWB.engine.persist();
};

SWB.duel.timeAgo = function (e) {
  const t = Math.round((Date.now() - e) / 60000);
  return t < 1
    ? "à l'instant"
    : t < 60
      ? `il y a ${t} min`
      : t < 1440
        ? `il y a ${Math.round(t / 60)} h`
        : `il y a ${Math.round(t / 1440)} j`;
};

SWB.duel.renderFights = function () {
  const fHistEl = byId("fHist");
  if (!fHistEl) return;
  const fights = (save.fights || []).slice(0, 5);
  const winStreaks2 = winStreaks();
  const n =
    winStreaks2.w >= 2
      ? `<div class="fstk hot">${winStreaks2.w} victoires de suite</div>`
      : winStreaks2.l >= 2
        ? `<div class="fstk cold">${winStreaks2.l} défaites de suite · tes fans restent fidèles</div>`
        : "";
  fHistEl.innerHTML =
    n +
    (fights.length
      ? fights
          .map(
            (fight, index) =>
              `<button type="button" class="frow ${fight.w === 1 ? "w" : fight.w === 0.5 ? "d" : "l"}" data-fi="${index}"><b class="res">${fight.w === 1 ? "V" : fight.w === 0.5 ? "N" : "D"}</b><span class="who"><b>${escapeHtml(fight.o.name)}</b><small>${escapeHtml(fight.m)}${fight.o.elo ? " · " + fight.o.elo + " Elo" : ""}${fight.q ? " · abandon" : ""}</small></span><span class="sc"><b>${fight.hp[0]}–${fight.hp[1]}</b><small>${SWB.duel.timeAgo(fight.t)}</small></span></button>`,
          )
          .join("")
      : '<p class="small">Pas encore de combat 1v1. Lance un duel : tes 5 derniers combats apparaîtront ici.</p>');
};

SWB.duel.fightCard = function (e) {
  const fight = save.fights?.[e];
  if (!fight) return;
  const s = fight.o;
  const fCardEl = byId("fCard");
  const visual = s.visual || (s.eq ? SWB.engine.lookFrom(s.eq) : null);
  fCardEl.innerHTML = `<div class="fcbox" role="dialog" aria-label="Carte du combattant"><button type="button" class="fcx" aria-label="Fermer">✕</button><small class="kick">${escapeHtml(fight.m)} · ${SWB.duel.timeAgo(fight.t)}</small><h3>${escapeHtml(s.name)}</h3>
 ${s.peak ? "<p>Pic Elo au jour du duel · <b>" + Number(s.peak) + "</b> · " + (s.peak - s.elo) + " au-dessus du classement affiché</p>" : s.smurf ? "<p>Smurf · adversaire simulé</p>" : ""}
 ${visual ? '<canvas id="fcStat" width="520" height="360"></canvas>' : "<p>Tenue non enregistrée</p>"}
 ${STANCES[s.hand] ? "<p>" + STANCES[s.hand][0] + "</p>" : ""}
 <div class="bossFacts">${SWB.combat.statTiles([
   [fight.hp[0], "Tes PV"],
   [fight.hp[1], "Ses PV"],
   [fight.w === 1 ? "Victoire" : fight.w === 0 ? "Défaite" : "Nul", "Résultat"],
 ])}</div>${
   s.real && s.elo
     ? `<div class="bossFacts" style="margin-top:7px">${SWB.combat.statTiles([
         [s.elo, "Son Elo"],
         [SWB.network.rankOf(s.elo).name, "Son rang"],
         [s.st ? (s.st.level484 != null ? SWB.ui.statueLabel(s.st) : "Oui") : "Non", "Statue en ligne"],
       ])}</div>`
     : ""
 }</div>`;
  fCardEl.hidden = false;
  const list = [...new Set(Object.values(s.eq || {}))]
    .map((S) =>
      typeof S == "string" && Object.hasOwn(ITEM_BY_ID, S) && !/^aucun|^sans |^pas de /i.test(ITEM_BY_ID[S].name)
        ? ITEM_BY_ID[S]
        : null,
    )
    .filter(Boolean);
  const element = fCardEl.querySelector(".fcbox");
  const fcStatEl = byId("fcStat");
  if (!fcStatEl) return;
  const element2 = document.createElement("section");
  element2.className = "shopKit";
  element2.innerHTML =
    '<button class="previewTurn" type="button">Voir le dos</button>' +
    (s.st ? '<button type="button" class="statueButton">Statue</button>' : "") +
    (list.length
      ? '<h4>Équipement porté</h4><div class="shopRail">' +
        list
          .map(
            (S, index) =>
              '<button type="button" data-gear="' +
              index +
              '"><canvas width="104" height="90"></canvas><span>' +
              escapeHtml(S.name) +
              "</span></button>",
          )
          .join("") +
        '</div><div class="itemDetail" aria-live="polite"></div>'
      : "");
  fcStatEl.after(element2);
  let u = true;
  let p = false;
  let c = visual;
  let h = 0;
  let element3 = null;
  const actorCinematic = SWB.emotes.actorCinematic();
  const y = (now) => {
    if (p) {
      SWB.progress.drawStatue(fcStatEl, s.st, visual, now);
      return;
    }
    if (fcStatEl.width !== 520 || fcStatEl.height !== 360) {
      fcStatEl.width = 520;
      fcStatEl.height = 360;
    }
    const pen = fcStatEl.getContext("2d");
    const x = reducedMotion ? 0 : now;
    pen.clearRect(0, 0, 520, 360);
    const gradient = pen.createRadialGradient(260, 188, 12, 260, 188, 206);
    gradient.addColorStop(0, "#3b455b");
    gradient.addColorStop(1, "#10162300");
    pen.fillStyle = gradient;
    pen.fillRect(0, 0, 520, 360);
    actorCinematic.ox = Math.sin(x / 740) * 14;
    actorCinematic.oy = Math.sin(x / 390) * 3;
    pen.save();
    try {
      SWB.catalog.drawFighter(
        pen,
        actorCinematic,
        { x: 260, y: 103, u: 57, ground: 294 },
        c,
        reducedMotion ? 0 : Math.min(50, now - h),
        u,
      );
    } finally {
      pen.restore();
    }
  };
  const v = (S) => {
    if (!(fCardEl.hidden || fcStatEl !== byId("fcStat"))) {
      if (!document.hidden && S - h >= 32) {
        y(S);
        h = S;
      }
      if (!reducedMotion) {
        requestAnimationFrame(v);
      }
    }
  };
  y(performance.now());
  if (!reducedMotion) {
    requestAnimationFrame(v);
  }
  element2.querySelector(".previewTurn").onclick = (event) => {
    p = false;
    u = !u;
    event.target.textContent = u ? "Voir le dos" : "Voir de face";
    y(performance.now());
  };
  const element4 = element2.querySelector(".statueButton");
  if (element4) {
    element4.onclick = () => {
      p = !p;
      y(performance.now());
    };
  }
  for (const element of element2.querySelectorAll("[data-gear]")) {
    const item = list[+element.dataset.gear];
    const x = item.id;
    const look = { ...DEFAULT_SAVE.equip, [item.cat]: x };
    const L = ["head", "mask", "face", "hair", "hcolor"].includes(item.cat);
    const R = item.cat === "gloves";
    const pen = element.querySelector("canvas").getContext("2d");
    SWB.catalog.drawFighter(
      pen,
      SWB.emotes.actorCinematic(),
      { x: 52, y: L ? 42 : R ? 30 : 21, u: L ? 38 : R ? 34 : 16, ground: 76 },
      SWB.engine.lookFrom(look),
      16,
      !["extra", "hair"].includes(item.cat),
    );
    element.onclick = () => {
      element3?.removeAttribute("aria-pressed");
      element3 = element;
      element.setAttribute("aria-pressed", "true");
      const isOwned2 = isOwned(x);
      const rarityOf2 = rarityOf(item);
      const O = SWB.ui.dailyShop().ids.includes(x);
      const prem = item.src === "exo" || item.prem || SWB.emotes.weeklyShop().ids.includes(x);
      const G =
        item.retired || item.src === "soon" || item.excl || item.hemo || item.obs
          ? null
          : O
            ? "day"
            : prem
              ? "week"
              : null;
      const F = isHammerPiece(item)
        ? SWB.ui.pathMenu(item)
        : item.excl ||
          (item.hemo
            ? "Coffres hémorragiques" + (item.hemoLv ? " · table " + item.hemoLv + " ou plus" : "")
            : SOURCE_LABELS[item.src] || "Disponibilité à confirmer");
      const element4 = element2.querySelector(".itemDetail");
      const U = save.equip[item.cat] === x || (item.cat === "emote" && !item.fin && save.emoFav?.includes(x));
      const K = !["emote", "entree"].includes(item.cat);
      element4.innerHTML =
        "<b>" +
        escapeHtml(item.name) +
        "</b><small>" +
        escapeHtml(categoryLabel(wardrobeCategory(item))) +
        " · " +
        escapeHtml(rarityOf2[0] || "Commun") +
        " · " +
        (isOwned2 ? "Possédé" : "Non possédé") +
        "</small><p>" +
        escapeHtml(String(F)) +
        "</p><small>" +
        (G ? (O ? "Sélection du jour" : "Sélection hebdomadaire") : "Hors sélection actuelle") +
        "</small>" +
        (K ? '<button class="detailTry">Essayer sur moi</button>' : "") +
        (G && !isOwned2 ? '<button class="detailBuy">Voir en boutique</button>' : "") +
        (isOwned2 && K && !U ? '<button class="detailWear">Équiper</button>' : "");
      const element5 = element4.querySelector(".detailTry");
      if (element5) {
        element5.onclick = () => {
          p = false;
          c = c === visual ? SWB.engine.lookFrom({ ...save.equip, [item.cat]: x }) : visual;
          element5.textContent = c === visual ? "Essayer sur moi" : "Voir l’adversaire";
          y(performance.now());
        };
      }
      const H = element4.querySelector(".detailBuy");
      if (H) {
        H.onclick = () => {
          fCardEl.hidden = true;
          armedPurchase = tryOn = null;
          shopTab = G;
          SWB.ui.show("shop");
          requestAnimationFrame(() =>
            [...byId("items").querySelectorAll("[data-id]")]
              .find((element) => element.dataset.id === x)
              ?.scrollIntoView({ block: "center" }),
          );
        };
      }
      const ae = element4.querySelector(".detailWear");
      if (ae) {
        ae.onclick = () => {
          if (isOwned(x)) {
            save.equip[item.cat] = x;
            if (item.cat === "gloves" && x !== HAMMER_GLOVES && save.equip.emote === "e-imprevisibilite") {
              save.equip.emote = "e-poing";
            }
            SWB.engine.persist();
            SWB.ui.checkShop();
            ae.textContent = "Équipé";
            ae.disabled = true;
          }
        };
      }
      c = visual;
      p = false;
      y(performance.now());
    };
  }
  element2.querySelector("[data-gear]")?.click();
};

const fightLabel = (event) =>
  event.sg
    ? "Sangsue · table " + ((game.sg && (game.sg.lostAt || game.sg.n - 1)) || 1)
    : event.online
      ? event.online.friendly
        ? "Amical"
        : "En ligne"
      : event.ranked
        ? "Classé"
        : event.key === "stia"
          ? "STIA"
          : event.ghost
            ? "Fantôme"
            : event.career
              ? "Carrière"
              : "Duel";
