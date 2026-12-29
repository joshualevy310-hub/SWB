/* Traduit les textes affichés en anglais, espagnol et portugais */

SWB.catalog.translate = function (e) {
  if (lang === "fr" || !e) return e;
  const text = String(e).trim();
  if (!text) return e;
  const translation = TRANSLATIONS[text];
  if (translation && translation[lang]) return String(e).replace(text, () => translation[lang]);
  if (/\d/.test(text)) {
    const list = [];
    const translation =
      TRANSLATIONS[
        text.replace(/\d+(?:[ \u202f\u00a0]\d{3})*(?:[.,]\d+)?/g, (l) => {
          list.push(l);
          return "{n}";
        })
      ];
    if (translation && translation[lang])
      return String(e).replace(text, () => translation[lang].replace(/\{n\}/g, () => list.shift() ?? ""));
  }
  for (const [n, a] of TRANSLATION_PATTERNS) {
    const match = text.match(n);
    if (match)
      return String(e).replace(
        text,
        a[lang].replace(/\$(\d)/g, (r, d) =>
          match[d] === undefined ? "" : /^[\d\s.,/+%k-]*$/.test(match[d]) ? match[d] : SWB.catalog.translate(match[d]),
        ),
      );
  }
  /* suite de phrase : « · Tenue » */
  if (text.startsWith("· ")) return String(e).replace(text, "· " + SWB.catalog.translate(text.slice(2)));
  if (text.includes(" · ")) {
    const parts = text.split(" · ");
    const list = parts.map((part) => SWB.catalog.translate(part));
    if (list.some((l, index) => l !== parts[index])) return String(e).replace(text, list.join(" · "));
  }
  if (/ : /.test(text)) {
    const index = text.indexOf(" : ");
    const list = text.slice(0, index);
    const list2 = text.slice(index + 3);
    const translate = SWB.catalog.translate(list);
    const translate2 = SWB.catalog.translate(list2);
    if (translate !== list || translate2 !== list2) return String(e).replace(text, translate + ": " + translate2);
  }
  return e;
};

SWB.catalog.translateNode = function (body) {
  if (body) {
    if (body.nodeType === 3) {
      const nodeValue = body.nodeValue;
      if (!nodeValue || !nodeValue.trim()) return;
      const s = body.__fr != null && nodeValue === body.__tr ? body.__fr : nodeValue;
      const translate = SWB.catalog.translate(s);
      body.__fr = s;
      body.__tr = translate;
      if (translate !== nodeValue) {
        body.nodeValue = translate;
      }
    } else if (body.nodeType === 1) {
      const tagName = body.tagName;
      for (const s of ["aria-label", "placeholder"]) {
        const n = body.getAttribute(s);
        if (!n) continue;
        const a = (body.__at = body.__at || {});
        const l = a[s] && a[s][1] === n ? a[s][0] : n;
        const translate = SWB.catalog.translate(l);
        a[s] = [l, translate];
        if (translate !== n) {
          body.setAttribute(s, translate);
        }
      }
      if (tagName === "SCRIPT" || tagName === "STYLE" || tagName === "CANVAS" || tagName === "svg") return;
      for (const childNode of body.childNodes) SWB.catalog.translateNode(childNode);
    }
  }
};

SWB.catalog.applyLang = function () {
  lang = ["fr", "en", "es", "pt"].includes(save.settings.lang) ? save.settings.lang : "fr";
  document.documentElement.lang = lang;
  SWB.catalog.localizeData();
  SWB.catalog.translateNode(document.body);
  try {
    SWB.ui.renderMenu();
    const screen = SCREENS.find((screen) => screen !== "menu" && !byId(screen).hidden);
    if (screen === "shop") {
      SWB.progress.renderShop();
    } else if (screen === "trophies") {
      SWB.progress.renderTrophies();
    } else {
      if (screen === "ranks") {
        SWB.progress.renderRanks();
      }
    }
  } catch (err) {
    SWB.engine.reportIncident("catalog.applyLang.1", err);
  }
};

SWB.catalog.localizeData = function () {
  const e = (t, ...s) => {
    if (t) {
      t._fr = t._fr || {};
      for (const n of s) {
        if (t._fr[n] === undefined) {
          t._fr[n] = t[n];
        }
        if (typeof t._fr[n] == "string") {
          t[n] = SWB.catalog.translate(t._fr[n]);
        }
      }
    }
  };
  for (const item of ITEMS.concat(ghostItems)) e(item, "name", "note", "excl");
  CATEGORIES.forEach((category) => e(category, "name"));
  WARDROBE_FAMILIES.forEach((wardrobeFamily) => e(wardrobeFamily, "name"));
  {
    SOURCE_LABELS._fr = SOURCE_LABELS._fr || Object.assign({}, SOURCE_LABELS);
    for (const key in SOURCE_LABELS._fr) SOURCE_LABELS[key] = SWB.catalog.translate(SOURCE_LABELS._fr[key]);
  }
  TROPHIES.forEach((trophy) => e(trophy, "name", "desc"));
  WEEKLY_GOALS.forEach((weeklyGoal) => e(weeklyGoal, "txt"));
  DAILY_GOALS.forEach((dailyGoal) => e(dailyGoal, "txt"));
  BOSSES.forEach((boss) => e(boss, "name", "sub"));
  EVENT_GOALS.forEach((eventGoal) => e(eventGoal, "txt"));
  Object.values(BOTS).forEach((value) => e(value, "name"));
  CARMO_GHOSTS.forEach((carmoGhost) => e(carmoGhost, "name", "style", "desc"));
  TUTORIAL_STEPS.forEach((tutorialStep) => e(tutorialStep, "title", "text"));
  Object.values(ENEMY_TYPES).forEach((value) => e(value, "name"));
  ITEM_SETS.forEach((itemSet) => e(itemSet, "name"));
  e(activePass, "name");
  RANKS.forEach((rank) => {
    rank._fr = rank._fr || rank[1];
    rank[1] = SWB.catalog.translate(rank._fr);
  });
  COUNTRIES.forEach((country) => {
    country._fr = country._fr || country[1];
    country[1] = SWB.catalog.translate(country._fr);
  });
  {
    EMOTE_TEXTS._fr = EMOTE_TEXTS._fr || Object.assign({}, EMOTE_TEXTS);
    for (const key in EMOTE_TEXTS._fr) EMOTE_TEXTS[key] = SWB.catalog.translate(EMOTE_TEXTS._fr[key]);
  }
  try {
    const countrySelEl = byId("countrySel");
    if (countrySelEl) {
      countrySelEl.innerHTML = "";
    }
  } catch (err) {
    SWB.engine.reportIncident("catalog.localizeData.1", err);
  }
};

SWB.catalog.pushCountry = function () {
  try {
    if (net.ready && net.db && net.me) {
      const profile = net.profile;
      net.db
        .doc("players/" + net.me)
        .set(SWB.progress.publicProfile(profile))
        .catch((err) => SWB.engine.reportIncident("P4904", err));
    }
    pushPresence({ cc: save.country || "" });
  } catch (err) {
    SWB.engine.reportIncident("catalog.pushCountry.1", err);
  }
};
