/* Transforme l'équipement choisi en apparence dessinable */

SWB.engine.hemoTheme = function () {
  try {
    const e = Object.values(save.equip || {}).some((value) => ITEM_BY_ID[value] && ITEM_BY_ID[value].hemo);
    const element = document.querySelector(".app");
    if (element && element.classList.contains("hemo") !== e) {
      element.classList.toggle("hemo", e);
    }
  } catch (err) {
    SWB.engine.reportIncident("engine.hemoTheme.1", err);
  }
};

SWB.engine.look = function () {
  return SWB.engine.lookFrom(save.equip);
};

SWB.engine.customGlove = function (e) {
  const [t, s, n] = String(e || "").split("|");
  return {
    col: GLOVE_COLORS.includes(t) ? t : "#ffd23f",
    cuff: GLOVE_COLORS.includes(s) ? s : "#15171d",
    motif: GLOVE_PATTERNS.some((glovePattern) => glovePattern[0] === n) ? n : "eclair",
  };
};

SWB.engine.hairAtelier = function () {
  const hcx = save.equip.hcx || "#3b2416";
  return `<div class="atelier" style="grid-column:1/-1"><b>Couleur libre</b><span>Choisis n’importe quelle couleur, elle s’applique à toutes les coiffures.</span><div class="gpsw">${HAIR_COLORS.map((hairColor) => `<button type="button" data-hcx="${hairColor}" style="--sw:${hairColor}" class="${save.equip.hcolor === "h-perso" && hcx === hairColor ? "on" : ""}" aria-label="Couleur"></button>`).join("")}</div><label style="display:flex;gap:10px;align-items:center"><span>Autre</span><input type="color" id="hcxPick" value="${hcx}"></label></div>`;
};

SWB.engine.cleanEquipment = function (equip) {
  const t = {};
  if (!equip || typeof equip != "object") return t;
  for (const key of Object.keys(DEFAULT_SAVE.equip).concat(NON_LOOK_KEYS)) {
    const n = equip[key];
    if (typeof n == "string" && n.length <= 40) t[key] = n;
    else if (n && typeof n == "object" && key === "gc")
      try {
        t.gc = JSON.parse(JSON.stringify(n).slice(0, 300));
      } catch {}
  }
  return t;
};

SWB.engine.lookFrom = function (look) {
  look = Object.assign({}, DEFAULT_SAVE.equip, SWB.engine.cleanEquipment(look));
  /* un ensemble complet se porte seul : rien d'autre que lui, ses emotes et son entrée */
  const whole = OUTFITS[look.outfit]?.whole;
  if (whole) {
    const { outfit, size, emote, entree } = look;
    look = { ...DEFAULT_SAVE.equip, outfit, size, emote, entree, face: whole.face };
  }
  for (const key in look) {
    if (isHiddenGhost(look[key]) && DEFAULT_SAVE.equip[key]) {
      look[key] = DEFAULT_SAVE.equip[key];
    }
  }
  const t = (d) => ITEM_BY_ID[look[d]] || ITEM_BY_ID[DEFAULT_SAVE.equip[d]];
  const s = t("aura");
  const n = t("hcolor");
  const a = t("gloves");
  const l = t("shorts");
  const r = t("trail");
  /* une tête de l'Urbain vient avec sa coiffe : pas de cheveux ni de chapeau par-dessus */
  if (look.face?.startsWith("f-rue-")) Object.assign(look, { hair: "rase", head: "t-aucun" });
  return {
    solar39: look.solar39,
    tierOut39: rarityOf(ITEM_BY_ID[look.outfit])[2],
    tierGlove39: rarityOf(a)[2],
    tierMask39: rarityOf(ITEM_BY_ID[look.mask])[2],
    tierAura39: rarityOf(s)[2],
    hair: hairUnderHat(look.hair, look.head),
    hcolor: n.id === "h-perso" ? (/^#[0-9a-f]{6}$/i.test(look.hcx || "") ? look.hcx : "#3b2416") : n.color,
    hglow: !!n.glow,
    hrain: !!n.rainbow,
    gloves: a.id === "g-perso" ? SWB.engine.customGlove(look.gc).col : a.color,
    gfx: a.fx || a.pat,
    ghemo: !!a.hemo,
    gcuff: a.id === "g-perso" ? SWB.engine.customGlove(look.gc).cuff : a.cuff,
    gmotif: a.id === "g-perso" ? SWB.engine.customGlove(look.gc).motif : null,
    gtype: look.outfit === "o-pompom" ? "pompom" : a.gtype,
    gwrist: a.wrist || null,
    gid: a.id,
    gglow: !!a.glow,
    gpat: a.pat,
    grain: !!a.rainbow,
    gtint: a.tint,
    body: look.body || "b-normal",
    size: look.size || "z-moyen",
    entree: look.entree || "en-aucune",
    outfit: look.outfit || "o-aucune",
    guard: look.guard || "gd-classique",
    gdv: look.gdv || "tete",
    abHood: look.abHood !== "off",
    shorts: l.color,
    spat: l.pat,
    jog: l.jog ? { pants: l.color, stripe: l.stripe || null, baggy: !!l.jogBaggy } : null,
    shoes: look.shoes && ITEM_BY_ID[look.shoes] ? look.shoes : null,
    extra: look.extra,
    head: look.head,
    mask: look.mask,
    face: look.face || "f-neutre",
    skinHead:
      look.face === "f-beta-enseigne"
        ? "#101119"
        : look.face === "f-ecl"
          ? "#050507"
          : look.face === "f-obs-verre"
            ? "#150d26"
            : t("skin").head || DEFAULT_SKIN,
    bodyCol: t("skin").body || null,
    aura:
      s.price && save.settings.dfx !== "off"
        ? {
            id: s.id,
            style: s.style || "flame",
            col: s.rainbow ? "rainbow" : s.color,
            tint: s.tint,
            emit: look.aemit && look.aemit !== "em-classique" && ITEM_BY_ID[look.aemit] ? look.aemit : null,
          }
        : null,
    trail:
      r.price && !r.retired && save.settings.dfx !== "off"
        ? { style: r.style || "line", col: r.rainbow ? "rainbow" : r.color }
        : null,
    ...SWB.engine.premiumLook(look.prem),
    ...whole?.look,
  };
};

SWB.engine.premiumLook = function (prem) {
  const t = ITEM_BY_ID[prem];
  return !t || !t.prem || t.retired || save.settings.dfx === "off"
    ? {}
    : Object.assign({ prem: t.prem, aura: { style: "prem-" + t.prem }, trail: null }, PREMIUM_LOOKS[t.prem]);
};

SWB.engine.shade = function (e, t) {
  if (!/^#[0-9a-f]{6}$/i.test(e)) return "rgba(0,0,0,0.28)";
  const parseInt2 = parseInt(e.slice(1), 16);
  const n = parseInt2 >> 16;
  const a = (parseInt2 >> 8) & 255;
  const l = parseInt2 & 255;
  return `rgb(${Math.round(n * t)},${Math.round(a * t)},${Math.round(l * t)})`;
};

const hairUnderHat = (hair, head) =>
  HATS_COVERING_HAIR.has(head)
    ? head === "citrouille"
      ? "rase"
      : TALL_HAIRSTYLES.has(hair)
        ? hair === "afro" || hair === "twists"
          ? "cotes-volume"
          : "cotes"
        : hair
    : hair;
