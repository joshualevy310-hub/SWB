/* Réglages et combat libre */

SWB.ui.applySettings = function () {
  dodgePad.hidden = !save.settings.pad;
  const settings = save.settings;
  const documentElement = document.documentElement;
  documentElement.classList.toggle("txt-l", settings.txt === "l");
  documentElement.classList.toggle("txt-xl", settings.txt === "xl");
  documentElement.classList.toggle("hc", settings.hc === "on");
  reducedMotion = matchMedia("(prefers-reduced-motion: reduce)").matches || settings.motion === "low";
  documentElement.classList.toggle("rm", settings.motion === "low");
  SWB.engine.applyQuality();
};

SWB.ui.renderSettings = function () {
  if (!byId("auraRange").firstChild) {
    byId("auraRange").innerHTML = SWB.render.rangeOutfit();
  }
  SWB.render.syncOutfit();
  SWB.engine.renderQuality();
  const settings = save.settings;
  byId("modBtn").hidden = !(devUnlocked || save.modAcc);
  byId("volM").value = settings.vol ?? 80;
  byId("volMv").textContent = settings.vol ?? 80;
  byId("volD").value = settings.dvol ?? 100;
  byId("volDv").textContent = settings.dvol ?? 100;
  byId("volMu").value = settings.mvol ?? 55;
  byId("volMuv").textContent = settings.mvol ?? 55;
  byId("volC").value = settings.cvol ?? 70;
  byId("volCv").textContent = settings.cvol ?? 70;
  document
    .querySelectorAll("#settings .tog, #coach .tog")
    .forEach((element) => element.setAttribute("aria-pressed", settings[element.dataset.dk] !== "off"));
  byId("coachSum").textContent =
    settings.coach === "on"
      ? "Activé · " +
        ["cHint", "cGauge", "cFeint", "cTip"].filter((t) => settings[t] !== "off").length +
        " aides" +
        (settings.cSlow !== "1" ? " · ralenti" : "")
      : "Désactivé";
  {
    const countrySelEl = byId("countrySel");
    if (!countrySelEl.options.length) {
      countrySelEl.innerHTML =
        '<option value="">Aucun</option>' +
        COUNTRIES.map(([s, n]) => `<option value="${s}">${flagEmoji(s)} ${n}</option>`).join("");
    }
    countrySelEl.value = save.country || "";
  }
  {
    const mixNoteEl = byId("mixNote");
    if (mixNoteEl) {
      mixNoteEl.hidden =
        !!navigator.audioSession || save.settings.mix !== "mix" || !/iPhone|iPad|iPod/.test(navigator.userAgent);
    }
  }
  document.querySelectorAll("#settings .seg[data-key], #coach .seg").forEach((element) => {
    const key = element.dataset.key;
    const n = key === "pad" ? (save.settings.pad ? "1" : "0") : save.settings[key];
    element
      .querySelectorAll("button")
      .forEach((element) => element.setAttribute("aria-pressed", element.dataset.v === n));
  });
};

SWB.ui.freeConfig = function () {
  const e = {
    type: "furtif",
    bot: "normal",
    n: 4,
    lineup: ["voyou", "bagarreur", "rapide", "costaud", "bagarreur", "rapide", "costaud"],
    counter: true,
    combos: true,
    speed: "normal",
    maxAtk: 2,
  };
  for (save.free = Object.assign(e, save.free || {}); save.free.lineup.length < 7;) save.free.lineup.push("voyou");
  return save.free;
};

SWB.ui.renderFree = function () {
  const freeConfig = SWB.ui.freeConfig();
  const hidden = freeConfig.type === "box";
  document.querySelectorAll("#free .ffur").forEach((element) => (element.hidden = hidden));
  document.querySelectorAll("#free .fbox").forEach((element) => (element.hidden = !hidden));
  {
    const fBotEl = byId("fBot");
    const list = [
      ["facile", "Bot facile"],
      ["normal", "Bot normal"],
      ["difficile", "Bot difficile"],
      ["legende", "Bot légende"],
    ].concat(
      CARMO_GHOSTS.filter((carmoGhost) => !carmoGhost.carmo).map((carmoGhost) => [
        "ghost:" + carmoGhost.id,
        carmoGhost.name + " · " + carmoGhost.style,
      ]),
    );
    fBotEl.innerHTML = list
      .map(([l, r]) => `<option value="${l}" ${freeConfig.bot === l ? "selected" : ""}>${r}</option>`)
      .join("");
  }
  byId("fN").textContent = freeConfig.n;
  const fLineupEl = byId("fLineup");
  fLineupEl.textContent = "";
  for (let i = 0; i < freeConfig.n; i++) {
    const element = document.createElement("label");
    element.textContent = "Position " + (i + 1);
    const element2 = document.createElement("select");
    element2.id = "fSlot" + i;
    element2.dataset.i = i;
    for (const [value, text] of FREE_ENEMIES) {
      const element = document.createElement("option");
      element.value = value;
      element.textContent = text;
      if (freeConfig.lineup[i] === value) {
        element.selected = true;
      }
      element2.appendChild(element);
    }
    element.appendChild(element2);
    fLineupEl.appendChild(element);
  }
  document.querySelectorAll("#free .seg").forEach((element) => {
    const fkey = element.dataset.fkey;
    const l = freeConfig[fkey];
    const r = typeof l == "boolean" ? (l ? "1" : "0") : String(l);
    element
      .querySelectorAll("button")
      .forEach((element) => element.setAttribute("aria-pressed", element.dataset.v === r));
  });
};

const FREE_ENEMIES = [
  ["voyou", "Voyou"],
  ["bagarreur", "Bagarreur"],
  ["rapide", "Rapide"],
  ["costaud", "Costaud"],
];
