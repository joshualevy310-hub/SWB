/* Fantômes : affronter le style d'un joueur */

SWB.catalog.ghostApply = function () {
  if (devUnlocked) {
    for (const e of ghostItems.splice(0)) ITEMS.push(e);
    return;
  }
  for (let i = ITEMS.length - 1; i >= 0; i--) {
    if (ITEMS[i].ghost) {
      ghostItems.unshift(ITEMS.splice(i, 1)[0]);
    }
  }
};

SWB.catalog.ghostOwned = function () {
  if (ownedGhosts)
    for (let i = ghostItems.length - 1; i >= 0; i--) {
      if (ownedGhosts[ghostItems[i].id]) {
        ITEMS.push(ghostItems.splice(i, 1)[0]);
      }
    }
};

SWB.network.myGhostCode = function () {
  const styleProfile = SWB.combat.styleProfile();
  const cloneDifficulty = SWB.combat.cloneDifficulty();
  const s = {};
  for (const key in save.equip) {
    if (save.equip[key] !== DEFAULT_SAVE.equip[key]) {
      s[key] = save.equip[key];
    }
  }
  const n = (l) => Math.round(l * 100) / 100;
  const a = {
    v: 2,
    n: ghostName() || "Anonyme",
    st: styleProfile.name,
    e: s,
    at: Date.now(),
    d: {
      w: Math.round(cloneDifficulty.wind),
      i: [Math.round(cloneDifficulty.idle[0]), Math.round(cloneDifficulty.idle[1])],
      r: Math.round(cloneDifficulty.react),
      dp: n(cloneDifficulty.dodgeP),
      bp: n(cloneDifficulty.biteP),
      f: n(cloneDifficulty.feint),
      c: n(cloneDifficulty.combo),
      it: n(cloneDifficulty.intr || 0),
      ct: n(cloneDifficulty.ctr || 0),
      wt: ["jab", "hookL", "hookR", "upper"].map((l) => n(cloneDifficulty.weights[l] || 0.25)),
    },
  };
  return "SE1-" + encodeShareCode(JSON.stringify(a));
};

SWB.network.parseGhost = function (code) {
  const match = String(code || "").match(/SE1-[A-Za-z0-9_-]+/);
  if (!match) throw new Error("Code fantôme introuvable : il commence par SE1-.");
  let s;
  try {
    s = JSON.parse(decodeShareCode(match[0].slice(4)));
  } catch {
    throw new Error("Code fantôme abîmé : recopie-le en entier.");
  }
  if (!s || (s.v !== 1 && s.v !== 2) || !s.d || !Array.isArray(s.d.wt)) throw new Error("Code fantôme invalide.");
  if (s.v === 1 && Number.isFinite(+s.d.w)) {
    const ratio = clamp((780 - s.d.w) / 260, 0, 1);
    const ratio2 = clamp((380 - (+s.d.r || 300)) / 200, 0, 1);
    s.d.w = cloneReaction(ratio, ratio2);
  }
  const text = String(s.n || "Anonyme").slice(0, 16);
  const a = s.d;
  const l = (f, u, p, c) => (Number.isFinite(+f) ? clamp(+f, u, p) : c);
  const list = a.wt.map((f) => l(f, 0.01, 1, 0.25));
  const d = list.reduce((total, u) => total + u, 0);
  return {
    id: text.toLowerCase() + ":" + (s.at || 0),
    name: text,
    style: String(s.st || "Équilibré").slice(0, 24),
    equip: SWB.engine.cleanEquipment(s.e),
    at: s.at || 0,
    code: match[0],
    d: {
      name: text,
      wind: l(a.w, 360, 650, 520),
      idle: [l(a.i && a.i[0], 200, 2500, 600), l(a.i && a.i[1], 400, 3500, 1200)],
      react: l(a.r, 150, 450, 300),
      dodgeP: l(a.dp, 0.2, 0.9, 0.55),
      biteP: l(a.bp, 0.05, 0.7, 0.3),
      feint: l(a.f, 0, 0.45, 0.1),
      combo: l(a.c, 0, 0.65, 0.2),
      intr: l(a.it, 0, 0.7, 0),
      ctr: l(a.ct, 0, 0.7, 0),
      dmg: l(a.dm, 0.8, 1.4, 1),
      reward: 50,
      weights: Object.fromEntries(["jab", "hookL", "hookR", "upper"].map((f, index) => [f, list[index] / d])),
    },
  };
};

SWB.network.carmoRequirements = function () {
  let e = 0;
  let t = 0;
  let s = 0;
  try {
    e = Math.max(save.fansLvMax || 0, SWB.progress.fanLevel(save.fans).L);
  } catch (err) {
    SWB.engine.reportIncident("network.carmoRequirements.1", err);
  }
  try {
    const offlineStats = SWB.network.offlineStats();
    t = offlineStats.games ? Math.max(offlineStats.peak || 0, offlineStats.elo || 0) : 0;
  } catch (err) {
    SWB.engine.reportIncident("network.carmoRequirements.2", err);
  }
  try {
    s = ((save.ghostRec || {})["champion du monde"] || {}).w || 0;
  } catch (err) {
    SWB.engine.reportIncident("network.carmoRequirements.3", err);
  }
  return [
    { ok: e >= 7, t: `Fans niveau 7 (${Math.min(e, 7)}/7)` },
    { ok: t >= 2000, t: `Elo Champion hors ligne (record ${t || "—"}/2000)` },
    { ok: s >= 2, t: `Battre 2 fois le Champion du monde (${Math.min(s, 2)}/2)` },
  ];
};

SWB.network.ghostById = function (ghost) {
  return (
    (save.ghosts || []).find((ghost2) => ghost2.id === ghost) || DEMO_GHOSTS.find((demoGhost) => demoGhost.id === ghost)
  );
};

SWB.network.shareText = async function (e, ghOutEl, s) {
  try {
    if (navigator.share) {
      await navigator.share({ text: e });
      if (s) {
        s("Envoyé.");
      }
      return;
    }
  } catch (err) {
    if (err && err.name === "AbortError") return;
  }
  try {
    await navigator.clipboard.writeText(e);
    if (s) {
      s("Copié ! Colle-le dans ta conversation.");
    }
    return;
  } catch (err) {
    SWB.engine.reportIncident("network.shareText.1", err);
  }
  ghOutEl.hidden = false;
  ghOutEl.value = e;
  ghOutEl.focus();
  ghOutEl.select();
  if (s) {
    s("Copie ce texte et envoie-le.");
  }
};

SWB.network.ghostMessage = function (e, t) {
  const ghMsgEl = byId("ghMsg");
  ghMsgEl.textContent = e || "";
  ghMsgEl.classList.toggle("err", !!t);
};

SWB.network.renderGhosts = function () {
  const ghListEl = byId("ghList");
  const ghosts = save.ghosts || [];
  ghListEl.textContent = "";
  if (!ghosts.length) {
    const element = document.createElement("p");
    element.className = "small";
    element.textContent = "Aucun fantôme pour l'instant. Demande son code à un pote et colle-le ci-dessous.";
    ghListEl.appendChild(element);
  }
  for (const element of ghosts) {
    const element2 = document.createElement("div");
    element2.className = "gh";
    const element3 = document.createElement("div");
    const element4 = document.createElement("b");
    const element5 = document.createElement("small");
    element4.textContent = element.name;
    element5.textContent = `${element.style} · ${element.w || 0} V – ${element.l || 0} D`;
    element3.appendChild(element4);
    element3.appendChild(element5);
    const button = document.createElement("button");
    button.type = "button";
    button.className = "cta";
    button.textContent = "Affronter";
    button.addEventListener("click", () => {
      SWB.engine.audio();
      game.vsKey = "ghost:" + element.id;
      SWB.combat.start("vs");
    });
    const button2 = document.createElement("button");
    button2.type = "button";
    button2.className = "ghost";
    button2.textContent = "✕";
    button2.setAttribute("aria-label", "Supprimer le fantôme de " + element.name);
    button2.addEventListener("click", () => {
      save.ghosts = ghosts.filter((ghost) => ghost !== element);
      SWB.engine.persist();
      SWB.network.renderGhosts();
      SWB.ui.hud();
    });
    element2.appendChild(element3);
    element2.appendChild(button);
    element2.appendChild(button2);
    ghListEl.appendChild(element2);
  }
  byId("ghName").value = ghostName();
  const ghDemoEl = byId("ghDemo");
  ghDemoEl.textContent = "";
  const ghostRec = save.ghostRec || {};
  for (const carmoGhost of CARMO_GHOSTS) {
    const l = ghostRec[carmoGhost.name.toLowerCase()] || { w: 0, l: 0 };
    const element = document.createElement("div");
    element.className = "gh" + (carmoGhost.champ ? " champ" : "");
    const element2 = document.createElement("div");
    const element3 = document.createElement("b");
    const element4 = document.createElement("small");
    const trophy = TROPHIES.find((trophy) => trophy.bot === carmoGhost.id.slice(5));
    const trophy2 = trophy && save.trophies[trophy.id];
    const carmo = carmoGhost.carmo && !carmoUnlocked();
    if (carmoGhost.carmo) {
      element.className = "gh carmo" + (carmo ? " lock" : "");
    }
    element3.textContent =
      (carmo ? "\uE100 " : "") +
      carmoGhost.name +
      (carmoGhost.carmo ? (carmoBeaten() ? " ✓" : "") : trophy2 ? " ✓" : "");
    element4.textContent = carmo
      ? "Un démon attend ceux qui sont allés assez loin."
      : `${carmoGhost.desc} · ${l.w} V – ${l.l} D`;
    element2.appendChild(element3);
    element2.appendChild(element4);
    if (carmoGhost.carmo) {
      const element = document.createElement("div");
      element.className = "cmq";
      for (const carmoRequirement of SWB.network.carmoRequirements()) {
        const element2 = document.createElement("span");
        element2.className = carmoRequirement.ok ? "ok" : "";
        element2.textContent = (carmoRequirement.ok ? "✓ " : "✗ ") + carmoRequirement.t;
        element.appendChild(element2);
      }
      if (!carmoBeaten()) {
        const element2 = document.createElement("span");
        element2.className = "rw";
        element2.textContent =
          "Récompense : palmarès « Jusqu’où tu peux aller ? » + 2 coffres hémorragiques niv. 23, et l’ensemble démoniaque devient obtenable";
        element.appendChild(element2);
      }
      element2.appendChild(element);
    }
    const button = document.createElement("button");
    button.type = "button";
    button.className = "cta" + (carmo ? " lk" : "");
    button.textContent = carmo ? "\uE100 Verrouillé" : "Affronter";
    button.addEventListener("click", () => {
      if (carmoGhost.carmo && !carmoUnlocked()) {
        if (labLocked) return;
        const now = Date.now();
        button._tap = (button._tap || []).filter((y) => now - y < 1500).concat(now);
        if (button._tap.length < 3) return;
        button._tap = [];
        SWB.ui.toast("Accès test", "Combat contre Carmoniaque ouvert sans les conditions", "Test");
      }
      SWB.engine.audio();
      game.vsKey = "ghost:" + carmoGhost.id;
      SWB.combat.start("vs");
    });
    element.appendChild(element2);
    element.appendChild(button);
    element.appendChild(document.createElement("span"));
    ghDemoEl.appendChild(element);
  }
};

const encodeShareCode = (o) =>
  btoa(unescape(encodeURIComponent(o)))
    .replace(/\+/g, "-")
    .replace(/\//g, "_")
    .replace(/=+$/, "");

const decodeShareCode = (list) => decodeURIComponent(escape(atob(list.replace(/-/g, "+").replace(/_/g, "/"))));

const ghostName = () => (save.ghostName || (typeof account < "u" && account.pseudo) || "").trim();

const byAttack = (jab, hookL, hookR, upper) => ({ jab: jab, hookL: hookL, hookR: hookR, upper: upper });

const carmoUnlocked = () => SWB.network.carmoRequirements().every((carmoRequirement) => carmoRequirement.ok);
