/* Vestiaire : familles, cartes, essayage, pastille Nouveau */

SWB.wardrobe.selectWardrobe = function (cats, levels = wardrobeFilter.levels) {
  SWB.wardrobe.markSeen();
  if (cats.length || levels.length || wardrobeFilter.text) {
    wardrobeFilter.worn = false;
  }
  wardrobeFilter.cats = cats;
  wardrobeFilter.levels = levels;
  wardrobeSection = cats.length === 1 ? cats[0] : "all38";
  armedPurchase = previewEmote = tryOn = null;
  SWB.progress.renderShop();
  const shopEl = byId("shop");
  shopEl.scrollTop = Math.min(shopEl.scrollTop, byId("previewScene").offsetHeight - 100);
};

SWB.wardrobe.visibleWardrobe = function (item) {
  const t = wardrobeFilter;
  return (
    !SWB.wardrobe.isNone(item) &&
    (t.worn
      ? save.equip[item.cat] === item.id || (item.cat === "emote" && !item.fin && save.emoFav?.includes(item.id))
      : (!t.cats.length || t.cats.includes(wardrobeCategory(item))) &&
        (!t.levels.length || t.levels.includes(rarityRank(item))) &&
        (!t.text ||
          normalizeSearch(
            item.name + " " + categoryLabel(wardrobeCategory(item)) + " " + SWB.wardrobe.noteWardrobe(item),
          ).includes(t.text)))
  );
};

SWB.wardrobe.filterWardrobe = function () {
  const element = document.createElement("dialog");
  element.id = "wardrobeFilters";
  element.setAttribute("aria-label", "Filtres du vestiaire");
  const t = wardrobeFilter;
  const s = (a, l, r, d) =>
    '<label><input type="checkbox" name="' +
    a +
    '" value="' +
    l +
    '" ' +
    (d ? "checked" : "") +
    "><span>" +
    r +
    "</span></label>";
  element.innerHTML =
    '<form method="dialog"><header><b>Filtres</b><button type="button" id="filterCancel" aria-label="Fermer">×</button></header><input aria-label="Rechercher" type="search" placeholder="Nom, catégorie, détail…" id="filterQuery">' +
    "<fieldset><legend>Afficher</legend>" +
    [
      ["own", "Les miens"],
      ["all", "Tout le catalogue"],
      ["worn", "Ce que je porte"],
    ]
      .map((a) =>
        s("vw", a[0], a[1], a[0] === (t.worn ? "worn" : showEverything ? "all" : "own")).replace("checkbox", "radio"),
      )
      .join("") +
    "</fieldset>" +
    WARDROBE_FAMILIES.filter((wardrobeFamily) => wardrobeFamily.id !== "corps")
      .map(
        (wardrobeFamily) =>
          "<fieldset><legend>" +
          wardrobeFamily.name +
          "</legend>" +
          wardrobeFamily.cats.map((cat) => s("cat", cat, categoryLabel(cat), t.cats.includes(cat))).join("") +
          "</fieldset>",
      )
      .join("") +
    "<fieldset><legend>Rareté</legend>" +
    ["Commun", "Rare", "Épique", "Légendaire", "Exotique", "Obsidienne", "Hémorragique", "Éclipse"]
      .map((a, index) => s("lv", index + 1, a, t.levels.includes(index + 1)))
      .join("") +
    '</fieldset><footer><button type="button" id="filtersClear">Effacer</button><button value="apply">Appliquer</button></footer></form>';
  document.body.append(element);
  const queryEl = byId("filterQuery");
  queryEl.value = t.text;
  byId("filtersClear").onclick = () => {
    queryEl.value = "";
    element.querySelectorAll("[type=checkbox]:checked").forEach((element) => (element.checked = false));
    element.querySelector("[value=own]").checked = true;
  };
  byId("filterCancel").onclick = () => element.close();
  element.onclose = () => {
    if (element.returnValue === "apply") {
      const form = new FormData(element.querySelector("form"));
      const l = form.get("vw");
      t.text = l === "worn" ? "" : normalizeSearch(queryEl.value);
      showEverything = l === "all";
      if (l === "worn") {
        SWB.wardrobe.selectWardrobe([], []);
        t.worn = true;
        SWB.progress.renderShop();
      } else {
        t.worn = false;
        SWB.wardrobe.selectWardrobe(form.getAll("cat"), form.getAll("lv").map(Number));
      }
    }
    element.remove();
  };
  byId("filterCancel").autofocus = true;
  element.showModal();
};

SWB.wardrobe.pairWardrobe = function (pen, t, look) {
  const width = previewW;
  const height = previewH;
  const l = Math.min(height * 0.156, width * 0.088);
  SWB.wardrobe.drawBackdrop();
  for (const side of [-1, 1]) {
    const f = width * (0.5 + side * 0.235);
    const u = side === -1;
    pen.save();
    pen.beginPath();
    pen.rect(f - width * 0.235, 0, width * 0.47, height);
    pen.clip();
    const gradient = pen.createRadialGradient(f, height * 0.48, 0, f, height * 0.48, l * 2.85);
    gradient.addColorStop(0, "#ffffff2e");
    gradient.addColorStop(1, "#ffffff00");
    pen.fillStyle = gradient;
    pen.fillRect(0, 0, width, height);
    pen.strokeStyle = "#ffffff22";
    pen.lineWidth = 1;
    SWB.engine.circle(pen, f, height * 0.46, l * 1.95);
    pen.stroke();
    const rig = u ? previewRig : comparisonRig;
    if (!u) {
      Object.assign(rig, {
        ox: previewRig.ox,
        oy: previewRig.oy,
        sc: previewRig.sc,
        sq: previewRig.sq,
        emo: previewRig.emo,
        __souls: previewRig.__souls,
      });
    }
    SWB.catalog.drawFighter(pen, rig, { x: f, y: height * 0.208, u: l, ground: height * 0.797 }, look, t, u);
    pen.restore();
  }
};

/* Vignettes des cartes : chacune est dessinée une seule fois, gardée, puis recopiée d'un trait.
   Celles qui manquent se dessinent quelques-unes par image, pour ne jamais bloquer l'écran. */
const thumbCache = new Map();
const thumbQueue = new Set();
const THUMB_KEEP = 90;
const THUMB_BUDGET = 5;

SWB.wardrobe.drawThumb = function (pen, item) {
  if (SWB.ui.mysteryItem(item)) {
    const lookFrom = SWB.engine.lookFrom(DEFAULT_SAVE.equip);
    SWB.catalog.drawFighter(pen, SWB.emotes.actorCinematic(), { x: 90, y: 38, u: 28, ground: 132 }, lookFrom, 16, true);
    pen.globalCompositeOperation = "source-in";
    pen.fillStyle = "#070812";
    pen.fillRect(0, 0, 180, 160);
    pen.globalCompositeOperation = "source-over";
    pen.textAlign = "center";
    pen.font = "900 30px 'Barlow Condensed',sans-serif";
    pen.fillStyle = "#ff777a";
    pen.fillText("?", 90, 89);
    return;
  }
  /* une emote qui a son propre décor : la carte montre une image de la scène */
  if (EMOTES[item.id]?.poster) {
    pen.beginPath();
    pen.roundRect(4, 4, 172, 152, 18);
    pen.clip();
    const scene = { ...SWB.emotes.castCinematic(), id: item.id, me: SWB.engine.lookFrom({}) };
    scene.them = SWB.engine.lookFrom({ gloves: "g-rouge" });
    SWB.emotes.sceneCinematic(pen, scene, 180, 160, EMOTES[item.id].poster);
    return;
  }
  const look = { ...DEFAULT_SAVE.equip, [item.cat]: item.id };
  if (item.cat === "hcolor") {
    look.hair = "longs";
  }
  if (item.cat === "aemit") {
    look.aura = ITEMS.find((item) => item.cat === "aura" && item.price)?.id;
  }
  const rig = { ox: 0, oy: 0, sc: 1, sq: 0, hit: 0, hitDir: 0, phys: newHairPhysics(), punchK: 0, stance: "center" };
  rig.phys.t = 600;
  if (EMOTES[item.id]) {
    const moment = EMOTES[item.id].thumb || 0.4;
    rig.emo = { id: item.id, t0: game.vt - SWB.emotes.emoteLength(item.id) * moment, loop: true, go: true };
  }
  const r = ["head", "hair", "hcolor", "mask", "face"].includes(item.cat);
  const d = item.cat === "gloves";
  const f = r ? 71 : d ? 64 : THUMB_FRAMING[item.cat]?.[0] || 26;
  SWB.catalog.drawFighter(
    pen,
    rig,
    THUMB_FRAMING[item.cat]
      ? { x: 90, y: THUMB_FRAMING[item.cat][1], u: f, ground: THUMB_FRAMING[item.cat][1] + 3.77 * f }
      : { x: 90, y: r ? 82 : d ? 60 : 43, u: f, ground: 141 },
    SWB.engine.lookFrom(look),
    16,
    !["extra", "hair", "hcolor"].includes(item.cat),
  );
};

/* l'emote personnelle change avec le joueur, une pièce mystère se dévoile : leurs vignettes se refont à chaque fois */
const thumbKey = (item) => (item.id === "e-studio" || SWB.ui.mysteryItem(item) ? null : quality + ":" + item.id);

/* la vignette gardée d'un article ; make : la dessiner si elle manque */
SWB.wardrobe.keptThumb = function (item, make) {
  const key = thumbKey(item);
  let canvas = key && thumbCache.get(key);
  if (!canvas && make) {
    canvas = document.createElement("canvas");
    canvas.width = 180;
    canvas.height = 160;
    SWB.wardrobe.drawThumb(canvas.getContext("2d"), item);
  }
  if (key && canvas) {
    thumbCache.delete(key);
    thumbCache.set(key, canvas);
    if (thumbCache.size > THUMB_KEEP) thumbCache.delete(thumbCache.keys().next().value);
  }
  return canvas;
};

/* remplit une carte ; faux si la vignette n'est pas prête et qu'on ne veut pas la dessiner maintenant */
SWB.wardrobe.fillThumb = function (element, make) {
  const { chest, thumb } = element.dataset;
  const kept = chest ? null : SWB.wardrobe.keptThumb(ITEM_BY_ID[thumb], make);
  if (!make && !kept) return false;
  element.width = 180;
  element.height = 160;
  const pen = element.getContext("2d");
  if (kept) {
    pen.drawImage(kept, 0, 0);
  } else {
    SWB.chests.drawChestArt(pen, chest, 90, 92, 124, { t: 1 });
  }
  return true;
};

SWB.wardrobe.queueThumb = function (element) {
  if (!SWB.wardrobe.fillThumb(element, false)) {
    if (!thumbQueue.size) requestAnimationFrame(SWB.wardrobe.drainThumbs);
    thumbQueue.add(element);
  }
};

SWB.wardrobe.drainThumbs = function () {
  if (SWB.ui.turning()) return requestAnimationFrame(SWB.wardrobe.drainThumbs);
  const start = performance.now();
  for (const element of thumbQueue) {
    thumbQueue.delete(element);
    if (element.isConnected) SWB.wardrobe.fillThumb(element, true);
    if (performance.now() - start > THUMB_BUDGET) break;
  }
  if (thumbQueue.size) requestAnimationFrame(SWB.wardrobe.drainThumbs);
};

SWB.wardrobe.thumbsWardrobe = function () {
  thumbObserver?.disconnect();
  thumbQueue.clear();
  if (window.IntersectionObserver) {
    thumbObserver = new IntersectionObserver(
      (t) => {
        for (const s of t) {
          if (s.isIntersecting && s.target.isConnected) {
            thumbObserver.unobserve(s.target);
            SWB.wardrobe.queueThumb(s.target);
          }
        }
      },
      { rootMargin: "80px" },
    );
  }
  for (const element of byId("items").querySelectorAll("button.item[data-id],button.challengeCard[data-id]")) {
    const canvas = document.createElement("canvas");
    canvas.width = 9;
    canvas.height = 8;
    canvas.dataset.thumb = element.dataset.id;
    canvas.setAttribute("aria-hidden", "true");
    element.prepend(canvas);
  }
  for (const canvas of byId("items").querySelectorAll("canvas[data-thumb],canvas[data-chest]")) {
    if (thumbObserver) {
      thumbObserver.observe(canvas);
    } else {
      SWB.wardrobe.queueThumb(canvas);
    }
  }
};

/* quand un menu est calme : les vignettes de la boutique et du vestiaire se préparent, une à la fois */
let thumbTimer = 0;

SWB.wardrobe.prepareThumbs = function () {
  clearTimeout(thumbTimer);
  let list = null;
  const step = () => {
    if (game.mode !== "menu" || document.hidden) return;
    if (!SWB.ui.turning()) {
      list ??= SWB.wardrobe.firstItems().filter((item) => !SWB.wardrobe.keptThumb(item, false));
      const item = list.shift();
      if (!item) {
        const set = ITEM_SETS.find((entry) => entry.id === SWB.ui.dailyShop().set);
        if (set) SWB.chests.setThumb(set);
        return;
      }
      SWB.wardrobe.keptThumb(item, true);
    }
    thumbTimer = setTimeout(step, 60);
  };
  thumbTimer = setTimeout(step, 700);
};

/* à préparer : d'abord ce que l'on voit en arrivant dans la boutique et dans le vestiaire, puis la suite des deux */
SWB.wardrobe.firstItems = function () {
  const deal = SWB.ui.dailyShop();
  const shop = [deal.star, ...deal.items].map((id) => ITEM_BY_ID[id]);
  const mine = [];
  if (wardrobeSection !== "presets") {
    SWB.wardrobe.syncFamily();
    const items = SWB.wardrobe.sortItems(SWB.wardrobe.wardrobeItems());
    const cats = WARDROBE_FAMILIES.flatMap((family) => family.cats);
    const groups = cats.map((cat) => items.filter((item) => wardrobeCategory(item) === cat));
    mine.push(...groups.flatMap((group) => group.slice(0, WARDROBE_ROW_MAX)).slice(0, 18));
  }
  return [...shop.slice(0, 4), ...mine.slice(0, 6), ...shop.slice(4), ...mine.slice(6)].filter(Boolean);
};

/* une page qui arrive par le côté : ses premières cartes sont remplies avant de bouger, dans un temps limité ;
   on mesure tout d'abord, on dessine ensuite, pour que la page ne se mette en place qu'une fois */
SWB.wardrobe.fillFirstThumbs = function () {
  const first = [];
  for (const canvas of byId("items").querySelectorAll("canvas[data-thumb],canvas[data-chest]")) {
    if (canvas.getBoundingClientRect().top > window.innerHeight) break;
    first.push(canvas);
  }
  const start = performance.now();
  for (const canvas of first) {
    thumbObserver?.unobserve(canvas);
    if (!SWB.wardrobe.fillThumb(canvas, performance.now() - start < 12)) SWB.wardrobe.queueThumb(canvas);
  }
};

SWB.wardrobe.noteWardrobe = function (item) {
  const text = (item.note || "").trim();
  return lang === "fr" && ITEM_NOTES[item.id]
    ? ITEM_NOTES[item.id]
    : /^(?:uniquement|pass\+?|exclusif|obtenu|récompense|halloween$)/i.test(text) ||
        (lang === "fr" &&
          [
            "Tête et corps",
            "Poings nus et bandeaux de poignet",
            "Aucun effet sur la vitesse",
            "Pour narguer",
            "Matelassée, capuche",
          ].includes(text))
      ? ""
      : text.split(/(?:\. | · )(?:Obtenable seulement|Uniquement en boutique)/)[0];
};

const wardrobeCategory = (item) =>
  item.cat === "outfit" && isTopOnly(item) && item.id !== "o-solstice" && item.id !== DEFAULT_SAVE.equip.outfit
    ? "top"
    : item.cat;

/* ===== VESTIAIRE 6.1 =====
     Quatre familles, des groupes courts, un tap pour porter. Le corps se règle à part. */
const WARDROBE_ICONS = {
  tenue: '<path d="M8 2.5l4 2 4-2 6 4-3 5-2-1.2V21.5H7V10.3l-2 1.2-3-5z"/>',
  tete: '<path d="M12 2.5a8 8 0 0 0-8 8v3a8 8 0 0 0 16 0v-3a8 8 0 0 0-8-8zm-8 6.2L1 7v5l3-1zM6 8.6h12v3H6zm2.4 5.2h2.3v2H8.4zm4.9 0h2.3v2h-2.3z" fill-rule="evenodd"/>',
  gants:
    '<path d="M7 3.5C4.4 3.5 3 5.6 3 8.4c0 3.4 1.4 5 3 6.3V18h9.5v-3.2c3-1 5-3.2 5-6.2 0-3.3-2.3-5.6-5.6-5.6-1 0-1.9.2-2.7.6A6 6 0 0 0 7 3.5zm3.4 5.7c1.9 0 3.2 1 3.2 2.6h-2c0-.5-.5-.8-1.2-.8zM6 19.3h9.5V22H6z" fill-rule="evenodd"/>',
  anim: '<path d="M13.5 1.5l1.6 4.4L19.5 7.5l-4.4 1.6-1.6 4.4-1.6-4.4L7.5 7.5l4.4-1.6zM6 12l1.1 2.9L10 16l-2.9 1.1L6 20l-1.1-2.9L2 16l2.9-1.1zm11.5 2l.9 2.6L21 17.5l-2.6.9-.9 2.6-.9-2.6-2.6-.9 2.6-.9z"/>',
  looks: '<path d="M6 2.5h12a1 1 0 0 1 1 1V21.5l-7-4.7-7 4.7V3.5a1 1 0 0 1 1-1z"/>',
};

const wardrobeIcon = (o, e = 24) =>
  '<svg viewBox="0 0 24 24" width="' +
  e +
  '" height="' +
  e +
  '" fill="currentColor" aria-hidden="true">' +
  WARDROBE_ICONS[o] +
  "</svg>";
const WARDROBE_ROW_MAX = 6;

/* cadrage des vignettes : on voit la pièce, pas tout le boxeur */
const THUMB_FRAMING = { outfit: [32, 30], top: [42, 38], extra: [30, 36], shorts: [42, -24], shoes: [86, -206] };
const SOURCE_NAMES = {
  chest: "Coffre",
  obs: "Coffre",
  demon: "Coffre hémo",
  day: "Boutique",
  week: "Boutique",
  exo: "Boutique",
  set: "Boutique",
  pass: "Pass bêta",
  defi: "Défi",
  aca: "Examen",
  troph: "Palmarès",
  prem: "Premium",
  soon: "Bientôt",
  event: "Événement",
  mastery: "Maîtrise",
  rue: "Urbain",
  atelier: "Fans",
};

const sourceName = (entry) =>
  entry.src === "pass"
    ? SWB.progress.passSource(entry)
    : entry.excl && !entry.prem
      ? "Défi"
      : SWB.ui.inShopToday(entry.id)
        ? "En boutique aujourd’hui"
        : entry.ecl
          ? "Boutique, en vedette"
          : isHammerPiece(entry)
            ? "Coffre hémo"
            : entry.hemo
              ? "Coffre hémo ou vedette"
              : entry.obs
                ? "Coffre ou vedette"
                : isChestItem(entry) && isShopItem(entry)
                  ? "Coffre ou boutique"
                  : SOURCE_NAMES[entry.src] || "Boutique";
const CATEGORY_SINGULAR = {
  outfit: "Tenue",
  top: "Haut",
  shorts: "Short",
  shoes: "Chaussures",
  extra: "Dos",
  hair: "Coiffure",
  hcolor: "Teinte",
  head: "Chapeau",
  mask: "Masque",
  face: "Visage",
  gloves: "Gants",
  emote: "Emote",
  entree: "Entrée",
  guard: "Garde",
  aura: "Aura",
  aemit: "Émanation",
};
const NONE_PATTERN = /^(aucun|sans |pas de |rien$)/i;
let wardrobeFamily = "tenue";
let pendingSeen = new Set();

/* déjà vu / nouveau : au premier passage, tout ce qui est possédé compte comme vu */
const seenItems = () => {
  if (!save.vu61) {
    save.vu61 = {};
    for (const item of ITEMS) {
      if (!item.retired && isOwned(item.id)) {
        save.vu61[item.id] = 1;
      }
    }
  }
  return save.vu61;
};

SWB.wardrobe.isNew = (entry) =>
  !entry.retired &&
  !NONE_PATTERN.test(entry.name) &&
  !seenItems()[entry.id] &&
  isOwned(entry.id) &&
  WARDROBE_FAMILIES.some((wardrobeFamily) => wardrobeFamily.cats.includes(wardrobeCategory(entry)));

SWB.wardrobe.newCount = () => ITEMS.filter(SWB.wardrobe.isNew).length;

SWB.wardrobe.markSeen = function (o) {
  const e = o ? [o] : [...pendingSeen];
  if (!e.length) return;
  for (const t of e) {
    seenItems()[t] = 1;
    pendingSeen.delete(t);
  }
  SWB.engine.persist();
  SWB.wardrobe.paintNewDot();
};

/* pastille sur l'onglet du bas */
SWB.wardrobe.paintNewDot = function () {
  const element = document.querySelector("#tabbar [data-tab=vest]");
  const count = SWB.wardrobe.newCount();
  if (count) {
    element.dataset.n = count > 99 ? "99" : count;
  } else {
    delete element.dataset.n;
  }
};

SWB.wardrobe.isNone = (entry) => NONE_PATTERN.test(entry.name);

/* la catégorie choisie reste visible dans la rangée de puces */
SWB.wardrobe.scrollChipIntoView = function () {
  const element = document.querySelector(".chipRow");
  const element2 = element?.querySelector("[aria-pressed=true]");
  if (element2) {
    element.scrollLeft = Math.max(
      0,
      element2.offsetLeft - element.offsetLeft - element.clientWidth / 2 + element2.offsetWidth / 2,
    );
  }
};

SWB.wardrobe.setFamily = (section) => (wardrobeFamily = section);

/* sous le mannequin : ce qu'on essaie et où ça se gagne */
SWB.wardrobe.renderTryOn = function () {
  const tryEl = byId("tryOnNote");
  const e =
    tryOn &&
    ITEM_BY_ID[Object.values(tryOn).find((value) => ITEM_BY_ID[value] && !isOwned(value)) || Object.values(tryOn)[0]];
  tryEl.hidden = !e || !PREVIEW_TABS.includes(shopTab);
  if (tryEl.hidden) return;
  const rarityOf2 = rarityOf(e);
  tryEl.style.cssText = "--rc:" + (rarityOf2[2] ? rarityOf2[1] : "#8fa0c4");
  tryEl.innerHTML =
    "<b>" +
    e.name +
    "</b><span>" +
    [
      rarityOf2[2] ? rarityOf2[0] : "Commun",
      shopTab !== "vest"
        ? SWB.wardrobe.noteWardrobe(e)
        : isHammerPiece(e)
          ? SWB.ui.pathMenu(e)
          : e.excl && !e.prem
            ? SWB.ui.challengeText(e)
            : sourceName(e),
    ]
      .filter(Boolean)
      .join(" · ") +
    "</span>";
};

/* sans filtre, on est toujours dans une famille */
SWB.wardrobe.syncFamily = function () {
  if (wardrobeSection === "presets" || wardrobeFilter.worn || wardrobeFilter.text || wardrobeFilter.levels.length)
    return;
  if (!wardrobeFilter.cats.length)
    wardrobeFilter.cats = WARDROBE_FAMILIES.find(
      (wardrobeFamily2) => wardrobeFamily2.id === wardrobeFamily,
    ).cats.slice();
  const wardrobeFamily2 = WARDROBE_FAMILIES.find((wardrobeFamily) =>
    wardrobeFilter.cats.every((cat) => wardrobeFamily.cats.includes(cat)),
  );
  if (wardrobeFamily2 && wardrobeFamily2.id !== "corps") {
    wardrobeFamily = wardrobeFamily2.id;
  }
};

SWB.wardrobe.vestBars = function () {
  const o = wardrobeSection === "presets";
  const wardrobeFamilies = WARDROBE_FAMILIES.filter((wardrobeFamily) => wardrobeFamily.id !== "corps");
  const wardrobeFamily2 = wardrobeFamilies.find((wardrobeFamily2) => wardrobeFamily2.id === wardrobeFamily);
  const s = !!(
    wardrobeFilter.worn ||
    wardrobeFilter.text ||
    wardrobeFilter.levels.length ||
    (wardrobeFilter.cats.length && !wardrobeFilter.cats.every((cat) => wardrobeFamily2.cats.includes(cat)))
  );
  const items = ITEMS.filter(SWB.wardrobe.isNew);
  const a = (d) => items.filter((item) => d.includes(wardrobeCategory(item))).length;
  const l = (d, f, u, p) =>
    '<button type="button" data-section="' +
    d +
    '" aria-pressed="' +
    u +
    '">' +
    wardrobeIcon(d === "presets" ? "looks" : d) +
    "<b>" +
    f +
    "</b>" +
    (p ? '<i class="newDot">' + Math.min(p, 99) + "</i>" : "") +
    "</button>";
  let html =
    '<div class="familyTabs">' +
    wardrobeFamilies
      .map((wardrobeFamily2) =>
        l(
          wardrobeFamily2.id,
          wardrobeFamily2.name,
          !o && !s && wardrobeFamily2.id === wardrobeFamily,
          a(wardrobeFamily2.cats),
        ),
      )
      .join("") +
    l("presets", "Looks", o) +
    "</div>";
  if (o) return html;
  const list = [
    wardrobeFilter.worn ? "Sur moi" : "",
    wardrobeFilter.text,
    ...wardrobeFilter.levels.map(
      (level) =>
        ["", "Commun", "Rare", "Épique", "Légendaire", "Exotique", "Obsidienne", "Hémorragique", "Éclipse"][level],
    ),
  ].filter(Boolean);
  return (
    html +
    '<div class="filterBar"><div class="chipRow">' +
    (s
      ? '<button type="button" data-section="all" class="filterClear" aria-label="Effacer les filtres">' +
        (list.join(" · ") || "Filtres") +
        " <i>✕</i></button>"
      : wardrobeFamily2.cats.length > 1
        ? '<button type="button" data-wardrobe-card="*" aria-pressed="' +
          (wardrobeFilter.cats.length > 1) +
          '">Tout</button>' +
          wardrobeFamily2.cats
            .map(
              (cat) =>
                '<button type="button" data-wardrobe-card="' +
                cat +
                '" aria-pressed="' +
                (wardrobeFilter.cats.length === 1 && wardrobeFilter.cats[0] === cat) +
                '">' +
                categoryLabel(cat) +
                (a([cat]) ? '<i class="newDot"></i>' : "") +
                "</button>",
            )
            .join("")
        : '<span id="lookCount"></span>') +
    '</div><button type="button" class="filterButton" data-filters aria-label="Filtres"><svg width="20" height="20" viewBox="0 0 20 20" fill="none" stroke="currentColor" stroke-width="1.9" aria-hidden="true"><path d="M1 6h4m4 0h10M1 14h10m4 0h4"/><circle cx="7" cy="6" r="2"/><circle cx="13" cy="14" r="2"/></svg></button></div>'
  );
};

const itemState = (item) => {
  const e =
    item.cat === "emote"
      ? item.fin
        ? save.equip.emote === item.id
        : (save.emoFav || []).includes(item.id) && isOwned(item.id)
      : save.equip[item.cat] === item.id;
  return {
    eq: e,
    own: isOwned(item.id),
    tag: e ? (item.cat !== "emote" ? "✓" : item.fin ? "Fin" : (save.emoFav || []).indexOf(item.id) + 1) : "",
  };
};

const wardrobeCardHtml = function (entry, n) {
  const rarityOf2 = rarityOf(entry);
  const itemState2 = itemState(entry);
  const isNew = SWB.wardrobe.isNew(entry);
  return (
    '<button type="button" class="item wardrobeCard r' +
    rarityOf2[2] +
    (itemState2.eq ? " eq" : "") +
    (itemState2.own ? "" : " locked") +
    (isNew ? " new" : "") +
    '" data-id="' +
    entry.id +
    '" style="--rc:' +
    (rarityOf2[2] ? rarityOf2[1] : "#8fa0c4") +
    '" aria-pressed="' +
    itemState2.eq +
    '"><span class="nm">' +
    entry.name +
    '</span><span class="rr">' +
    /* une pièce de l'Urbain pas encore gagnée montre où on en est */
    (n || (entry.rue && !itemState2.own ? SWB.progress.streetCount(entry) : rarityOf2[2] ? rarityOf2[0] : "Commun")) +
    '</span><i class="wornTag">' +
    itemState2.tag +
    '</i><i class="newTag">Nouveau</i>' +
    (itemState2.own
      ? ""
      : '<i class="lockIcon"><svg viewBox="0 0 24 24" width="14" height="14" aria-hidden="true"><path fill="currentColor" d="M6 10V7a6 6 0 0 1 12 0v3h1.5v11.5h-15V10zm2.5 0h7V7a3.5 3.5 0 0 0-7 0z"/></svg></i>') +
    "</button>"
  );
};

let wardrobeListKey = "";
let wardrobeOrder = new Map();

/* la grille garde sa place tant qu'on reste au même endroit : un tap change seulement l'état des cartes */
/* les cosmétiques à montrer avec les filtres du moment */
SWB.wardrobe.wardrobeItems = function () {
  const allowed = (item) =>
    (item.id !== "e-studio" || (save.studioDraft && save.studioDraft.f)) &&
    (!item.price ||
      save.owned[item.id] ||
      (Object.values(HAMMER_OUTFIT).includes(item.id) && isOwned(item.id)) ||
      showEverything ||
      (net.dev && showOwnedOnly));
  return ITEMS.filter(
    (item) =>
      !item.retired &&
      (!item.aside || isOwned(item.id)) &&
      (item.src !== "atelier" || isOwned(item.id)) &&
      allowed(item) &&
      WARDROBE_FAMILIES.some((wardrobeFamily) => wardrobeFamily.cats.includes(wardrobeCategory(item))) &&
      SWB.wardrobe.visibleWardrobe(item),
  );
};

/* porté, puis nouveau, puis possédé, puis le reste ; les plus rares d'abord */
SWB.wardrobe.sortItems = function (list) {
  /* affichés comme nouveaux à cette visite, ils ne le seront plus à la prochaine */
  const isNew = (entry) => SWB.wardrobe.isNew(entry) && !pendingSeen.has(entry.id);
  const order = (entry) => (itemState(entry).eq ? 0 : isNew(entry) ? 1 : isOwned(entry.id) ? 2 : 3);
  const place = new Map(list.map((entry) => [entry.id, order(entry)]));
  return list.sort(
    (l, r) => place.get(l.id) - place.get(r.id) || rarityRank(r) - rarityRank(l) || l.name.localeCompare(r.name),
  );
};

SWB.wardrobe.renderList = function (list, html) {
  const itemsEl = byId("items");
  const text = [
    wardrobeFilter.cats.join(),
    wardrobeFilter.levels.join(),
    wardrobeFilter.text,
    wardrobeFilter.worn,
    showEverything,
    showOwnedOnly,
    list.length,
    lang,
  ].join("/");
  const gridEl = byId("wardrobeGrid");
  if (gridEl && wardrobeListKey === text && list.every((l) => wardrobeOrder.has(l.id))) {
    const toolEl = byId("previewTools");
    if (toolEl._h !== html) {
      toolEl._h = html;
      toolEl.innerHTML = html;
    }
    for (const element of gridEl.querySelectorAll(".wardrobeCard")) {
      const entry = ITEM_BY_ID[element.dataset.id];
      const itemState2 = itemState(entry);
      element.classList.toggle("eq", itemState2.eq);
      element.classList.toggle("locked", !itemState2.own);
      element.classList.toggle("try", !!tryOn && Object.values(tryOn)[0] === entry.id);
      element.setAttribute("aria-pressed", itemState2.eq);
      element.classList.toggle("new", SWB.wardrobe.isNew(entry));
      const element2 = element.querySelector(".wornTag");
      if (element2.textContent !== itemState2.tag) {
        element2.textContent = itemState2.tag;
      }
    }
    return;
  }
  SWB.wardrobe.markSeen();
  wardrobeListKey = text;
  SWB.wardrobe.sortItems(list);
  wardrobeOrder = new Map(list.map((l, index) => [l.id, index]));
  const f =
    !(wardrobeFilter.worn || wardrobeFilter.text || wardrobeFilter.levels.length) && wardrobeFilter.cats.length > 1;
  const g = wardrobeFilter.cats.length === 1 ? 0 : list.length < 13;
  const list2 = WARDROBE_FAMILIES.flatMap((wardrobeFamily) => wardrobeFamily.cats).filter((l) =>
    list.some((r) => wardrobeCategory(r) === l),
  );
  let c = "";
  if (g)
    c = list2
      .map((l) =>
        list
          .filter((r) => wardrobeCategory(r) === l)
          .map((r) => wardrobeCardHtml(r, CATEGORY_SINGULAR[l]))
          .join(""),
      )
      .join("");
  else if (list2.length > 1)
    for (const l of list2) {
      const list2 = list.filter((h) => wardrobeCategory(h) === l);
      const list3 = f ? list2.slice(0, WARDROBE_ROW_MAX) : list2;
      c +=
        '<div class="groupTitle" role="heading" aria-level="3"><b>' +
        categoryLabel(l) +
        "</b>" +
        (list3.length < list2.length
          ? '<button type="button" data-wardrobe-card="' + l + '">Tout voir · ' + list2.length + "</button>"
          : "") +
        "</div>" +
        list3.map((h) => wardrobeCardHtml(h)).join("");
    }
  else c = list.map((l) => wardrobeCardHtml(l)).join("");
  const p = !net.dev || !showOwnedOnly;
  itemsEl.innerHTML =
    '<div id="previewTools"></div><div id="wardrobeGrid">' +
    (c || '<p class="emptyhd">Aucun résultat.</p>') +
    "</div>" +
    (p && !wardrobeFilter.worn
      ? '<button type="button" class="ghost storeCategory" data-store-category="' +
        (showEverything ? 0 : 1) +
        '">' +
        (showEverything ? "Voir seulement les miens" : "Voir aussi ceux à débloquer") +
        "</button>"
      : "");
  byId("previewTools")._h = html;
  byId("previewTools").innerHTML = html;
  SWB.wardrobe.thumbsWardrobe();
  for (const element of itemsEl.querySelectorAll(".wardrobeCard.new")) pendingSeen.add(element.dataset.id);
};

SWB.wardrobe.pickItem = function (o, e) {
  SWB.engine.audio();
  wardrobeFilter.text = "";
  SWB.wardrobe.selectWardrobe(
    o === "*" ? WARDROBE_FAMILIES.find((wardrobeFamily2) => wardrobeFamily2.id === wardrobeFamily).cats.slice() : [o],
    [],
  );
};

/* décor du mannequin : projecteur, halo de la rareté la plus haute portée, sol éclairé */
SWB.wardrobe.drawBackdrop = function () {
  const pen = previewCtx;
  const e = previewW;
  const t = previewH;
  const gradient = pen.createLinearGradient(0, 0, 0, t);
  const n = Object.values(tryOn || save.equip).reduce(
    (total, d) => (ITEM_BY_ID[d] && rarityOf(ITEM_BY_ID[d])[2] > total[2] ? rarityOf(ITEM_BY_ID[d]) : total),
    ["", "#7fa2ff", 2],
  );
  gradient.addColorStop(0, "#2b3f86");
  gradient.addColorStop(0.72, "#1a2657");
  gradient.addColorStop(0.73, "#141d45");
  gradient.addColorStop(1, "#0d1431");
  /* le décor déborde de la scène : la caméra peut s'approcher d'un bord */
  pen.fillStyle = gradient;
  pen.fillRect(-e, -t, 3 * e, 3 * t);
  const gradient2 = pen.createRadialGradient(e / 2, t * 0.42, 0, e / 2, t * 0.42, Math.max(t * 0.62, e * 0.3));
  gradient2.addColorStop(0, n[1] + "8c");
  gradient2.addColorStop(0.55, n[1] + "2e");
  gradient2.addColorStop(1, n[1] + "00");
  pen.fillStyle = gradient2;
  pen.fillRect(-e, -t, 3 * e, 3 * t);
  pen.fillStyle = "rgba(255,255,255,0.05)";
  for (const side of [-1, 1]) {
    pen.beginPath();
    pen.moveTo(e / 2 + side * e * 0.3, 0);
    pen.lineTo(e / 2 + side * e * 0.42, 0);
    pen.lineTo(e / 2 + side * e * 0.12, t * 0.95);
    pen.lineTo(e / 2 - side * e * 0.2, t * 0.95);
    pen.fill();
  }
  const gradient3 = pen.createRadialGradient(0, 0, 0, 0, 0, 1);
  gradient3.addColorStop(0, "rgba(255,255,255,0.34)");
  gradient3.addColorStop(1, "rgba(255,255,255,0)");
  pen.save();
  pen.translate(e / 2, t * 0.95);
  pen.scale(Math.min(e * 0.4, t * 0.62), t * 0.075);
  pen.fillStyle = gradient3;
  pen.fillRect(-1, -1, 2, 2);
  pen.restore();
};

/* scène : le mannequin rétrécit quand on descend, sans faire bouger la page */
SWB.wardrobe.updateSceneSize = function () {
  if (!PREVIEW_TABS.includes(shopTab)) return previewH;
  const box = byId("previewScene").getBoundingClientRect();
  const bottom = byId("shop").querySelector(".topbar").getBoundingClientRect().bottom;
  const t = clamp(box.bottom - Math.max(box.top, bottom), Math.min(96, previewH), previewH);
  const s = clamp((t / previewH - 0.72) / 0.28, 0, 1).toFixed(2);
  if (byId("previewScene")._o !== s) {
    byId("previewScene")._o = s;
    byId("previewScene").style.setProperty("--scene-opacity", s);
    byId("previewScene").classList.toggle("compact", +s < 0.3);
  }
  return t;
};

/* mon corps : peau, corpulence, taille */
SWB.wardrobe.openBodySheet = function () {
  document.getElementById("bodySheet")?.remove();
  const element = document.createElement("dialog");
  const e = (n) => ITEMS.filter((item) => item.cat === n && !item.retired && isOwned(item.id));
  const t = (item, a) =>
    '<button type="button" data-body-choice="' +
    item.id +
    '" aria-pressed="' +
    (save.equip[item.cat] === item.id) +
    '" ' +
    a +
    "</button>";
  const s = () =>
    '<header><b>Mon corps</b><button type="button" data-x61 aria-label="Fermer">✕</button></header><h4>Peau</h4><div class="skinRow">' +
    e("skin")
      .map((n) => t(n, 'aria-label="' + n.name + '" style="--sw:' + n.color + '">'))
      .join("") +
    '</div><h4>Corpulence</h4><div class="bodySegments">' +
    e("body")
      .map((n) => t(n, ">" + n.name))
      .join("") +
    '</div><h4>Taille</h4><div class="bodySegments">' +
    e("size")
      .map((n) => t(n, ">" + n.name))
      .join("") +
    "</div>";
  element.id = "bodySheet";
  element.setAttribute("aria-label", "Mon corps");
  element.setAttribute("autofocus", "");
  element.tabIndex = -1;
  element.innerHTML = s();
  document.body.append(element);
  element.onclick = (event) => {
    if (event.target === element || event.target.closest("[data-x61]")) return element.close();
    const item = ITEM_BY_ID[event.target.closest("[data-body-choice]")?.dataset.bodyChoice];
    if (item) {
      SWB.engine.audio();
      save.equip[item.cat] = item.id;
      SWB.wardrobe.markSeen(item.id);
      SWB.engine.persist();
      SWB.ui.checkShop();
      element.innerHTML = s();
    }
  };
  element.onclose = () => {
    element.remove();
    SWB.wardrobe.syncCamera();
  };
  byId("shop").scrollTop = 0;
  element.showModal();
  SWB.wardrobe.syncCamera();
  element.focus();
};

const isTopOnly = (item) => {
  if (item.cat !== "outfit") return false;
  const outfit = OUTFITS[item.id] || {};
  return !(outfit.pants || outfit.dress || outfit.skirt || outfit.diaper || outfit.rue);
};

const wardrobeFilter = { cats: [], levels: [], text: "" };

const rarityRank = (item) => rarityOf(item)[2] || 1;

const categoryLabel = (cat) =>
  SWB.catalog.translate(
    { outfit: "Ensembles", top: "Hauts", skin: "Peau", head: "Chapeaux", extra: "Dos", hcolor: "Teintes" }[cat] ||
      CATEGORIES.find((category) => category.id === cat)?.name ||
      cat,
  );

const normalizeSearch = (value) =>
  String(value)
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .trim();

let thumbObserver;
