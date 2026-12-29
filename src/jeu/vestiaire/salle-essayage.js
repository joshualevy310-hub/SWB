/* Cabine d'essayage */

SWB.wardrobe.launchStudio = function (e = false) {
  if (byId("fittingRoom")?.open) return;
  if (labLocked) {
    e = true;
  }
  const element = document.createElement("dialog");
  element.id = "fittingRoom";
  element.setAttribute("aria-label", "Mannequin et collection Solstice");
  element.innerHTML = `<header><div><small>SWB   /   ATELIER</small><h2>Mannequin</h2></div><button id="fittingLeave" aria-label="Fermer">×</button></header>
 <div id="fittingStyles"><button data-skin="mine">Moi</button><button data-skin="sun">Solstice</button><button data-skin="obs">Obsidienne</button><button data-skin="hemo">Hémorragique</button></div>
 <canvas width="840" height="780" id="solarCanvas" aria-label="Comparaison en mouvement"></canvas>
 <div class="fittingRow"><select aria-label="Mouvement" id="fittingMotion"><option value="stance">Garde et esquive</option><option value="hit">Impact reçu</option><option value="idle">Garde</option><option value="punch">Enchaînement</option><option value="jab">Direct</option><option value="hookL">Crochet gauche</option><option value="hookR">Crochet droit</option><option value="upper">Uppercut</option><option value="down">Se baisser</option><option value="back">Recul</option><option value="left">Esquive gauche</option><option value="right">Esquive droite</option></select><button id="fittingTurn">Inverser</button><button id="fittingHold">Pause</button></div>
 <div class="fittingRow"><select aria-label="Comparer avec" id="fittingCompare"><option value="">Face et dos</option><option value="mine">Contre ma tenue</option></select><button id="fittingSlow">× 1</button></div>
 <div class="fittingRow"><select id="fittingGloves" aria-label="Gants à essayer"><option value="">Gants de la sélection</option></select><button id="fittingStep">+ 1 image</button></div>
 <div class="fittingPieces"></div>
 <div class="fittingRow"><button id="fittingWear">Équiper la sélection</button><button id="fittingReset">Tout voir</button></div>
 <p id="fittingCaption" role="status">Décoche une pièce pour garder la tienne. Essai gratuit, sans bonus de combat.</p>`;
  document.body.append(element);
  if (labLocked) {
    byId("fittingStyles").style.display = "none";
    element.querySelector(".fittingPieces").style.display = "none";
    byId("fittingCaption").textContent = "Compare ta tenue en mouvement.";
  }
  const solarCanvasEl = byId("solarCanvas");
  const pen = solarCanvasEl.getContext("2d");
  const compareEl = byId("fittingCompare");
  const motionEl = byId("fittingMotion");
  const element2 = element.querySelector(".fittingPieces");
  const d = { outfit: "Tenue", hair: "Cheveux", extra: "Cape", gloves: "Gants", mask: "Diadème", entree: "Entrées" };
  let f = e === true ? "mine" : "sun";
  const glEl = byId("fittingGloves");
  const known = new Set(Object.keys(SOLSTICE_SET));
  const c = () => ({
    ox: 0,
    oy: 0,
    sc: 1,
    sq: 0,
    hit: 0,
    hitDir: 0,
    phys: newHairPhysics(),
    punchK: 0,
    stance: "center",
  });
  let h = [c(), c()];
  let g;
  let b = false;
  let y = reducedMotion;
  let v = false;
  let A = 0;
  let S = 0;
  let P = 0;
  let x = true;
  for (const [key, value] of Object.entries(SOLSTICE_SET)) {
    const button = document.createElement("button");
    button.textContent = d[key];
    button.setAttribute("aria-pressed", "true");
    button.onclick = () => {
      if (known.has(key)) {
        known.delete(key);
      } else {
        known.add(key);
      }
      button.setAttribute("aria-pressed", String(known.has(key)));
      byId("fittingCaption").textContent = ITEM_BY_ID[value].name + " · " + ITEM_BY_ID[value].note;
      onchange();
    };
    element2.append(button);
  }
  function k(element, G) {
    for (const F of G) {
      const element2 = document.createElement("optgroup");
      element2.label = d[F] || { face: "Visages", shoes: "Chaussures" }[F] || "Emotes";
      for (const item of ITEMS.filter(
        (item) =>
          item.cat === F &&
          !item.retired &&
          (!item.aside || isOwned(item.id)) &&
          (!labLocked || item.src !== "atelier" || isOwned(item.id)) &&
          !SWB.ui.mysteryItem(item) &&
          (!["entree", "emote"].includes(F) || EMOTES[item.id]),
      ).sort((K, X) => K.name.localeCompare(X.name)))
        element2.append(new Option(item.name, item.id));
      element.append(element2);
    }
  }
  k(glEl, ["gloves"]);
  k(compareEl, [...Object.keys(SOLSTICE_SET), "face", "shoes"]);
  const element3 = document.createElement("optgroup");
  element3.label = "Expressions";
  PORTRAIT_FACES.forEach((portraitFace, index) =>
    element3.append(new Option(PORTRAIT_FACE_LABELS[index], "face482-" + portraitFace)),
  );
  motionEl.append(element3);
  k(motionEl, ["entree", "emote"]);
  function R() {
    return f === "mine" ? {} : { solar39: f, ...Object.fromEntries([...known].map(($) => [$, SOLSTICE_SET[$]])) };
  }
  function I() {
    for (const element2 of element.querySelectorAll("[data-skin]"))
      element2.setAttribute("aria-pressed", String(element2.dataset.skin === f));
    element2.hidden = f === "mine";
    byId("fittingWear").hidden = labLocked || f === "mine";
    byId("fittingCaption").textContent =
      f === "mine"
        ? "Ta tenue et ton essai en cours. Les gants d’essai ne sont pas enregistrés."
        : "Les trois styles sont libres à essayer. Les gants d’essai restent sur le mannequin.";
  }
  for (const element2 of element.querySelectorAll("[data-skin]"))
    element2.onclick = () => {
      f = element2.dataset.skin;
      glEl.value = "";
      I();
      onchange();
    };
  I();
  glEl.onchange = onchange;
  byId("fittingStep").onclick = () => {
    A += 1000 / 30;
    y = true;
    byId("fittingHold").textContent = "Lecture";
    x = true;
  };
  function onchange() {
    byId("fittingTurn").textContent = compareEl.value ? (b ? "De face" : "De dos") : "Inverser";
    const look2 = { ...save.equip };
    const item = ITEM_BY_ID[compareEl.value];
    const look = { ...look2, ...(f === "mine" ? tryOn || {} : R()) };
    if (glEl.value) {
      look.gloves = glEl.value;
    }
    g = [
      SWB.engine.lookFrom(look),
      compareEl.value
        ? item
          ? SWB.engine.lookFrom({ ...look, [item.cat]: item.id })
          : SWB.engine.lookFrom(look2)
        : SWB.engine.lookFrom(look),
    ];
    h = [c(), c()];
    x = true;
    byId("fittingWear").disabled = !known.size;
  }
  compareEl.onchange = onchange;
  motionEl.onchange = () => {
    A = 0;
    y = false;
    byId("fittingHold").textContent = "Pause";
    x = true;
  };
  byId("fittingTurn").onclick = () => {
    b = !b;
    byId("fittingTurn").textContent = compareEl.value ? (b ? "De face" : "De dos") : "Inverser";
    x = true;
  };
  byId("fittingHold").textContent = y ? "Lecture" : "Pause";
  byId("fittingHold").onclick = () => {
    y = !y;
    byId("fittingHold").textContent = y ? "Lecture" : "Pause";
  };
  byId("fittingSlow").onclick = () => {
    v = !v;
    byId("fittingSlow").textContent = v ? "× 0,35" : "× 1";
  };
  byId("fittingReset").onclick = () => {
    for (const key of Object.keys(d)) known.add(key);
    for (const element of element2.children) element.setAttribute("aria-pressed", "true");
    compareEl.value = "";
    glEl.value = "";
    onchange();
  };
  byId("fittingWear").onclick = () => {
    if (!labLocked) {
      Object.assign(save.equip, R());
      tryOn = null;
      armedPurchase = null;
      SWB.engine.persist();
      SWB.progress.renderShop();
      SWB.ui.renderMenu();
      byId("fittingCaption").textContent = "Sélection équipée. Retrouve chaque pièce dans ton vestiaire.";
    }
  };
  function D($) {
    const gradient = pen.createLinearGradient(0, 0, 0, 780);
    gradient.addColorStop(0, f === "obs" ? "#100c2e" : "#210e1d");
    gradient.addColorStop(0.54, f === "obs" ? "#44205e" : f === "hemo" ? "#710c22" : "#66332b");
    gradient.addColorStop(1, "#140f19");
    pen.fillStyle = gradient;
    pen.fillRect(0, 0, 840, 780);
    for (const [F, V] of [210, 630].entries()) {
      const U = compareEl.value ? !b : !F !== b;
      const rig = h[F];
      const X = 96;
      const gradient = pen.createRadialGradient(V, 335, 0, V, 335, 272);
      gradient.addColorStop(0, f === "obs" ? "#b59bff94" : "#fdb85580");
      gradient.addColorStop(1, "#dc592600");
      pen.fillStyle = gradient;
      pen.fillRect(V - 210, 0, 420, 780);
      pen.strokeStyle = "#ffcb6e46";
      pen.lineWidth = 2;
      SWB.engine.circle(pen, V, 343, 186);
      pen.stroke();
      SWB.wardrobe.poseCosmetic(rig, motionEl.value, A, g[F], V, X, U);
      pen.save();
      pen.beginPath();
      pen.rect(V - 209, 0, 418, 700);
      pen.clip();
      try {
        SWB.catalog.drawFighter(pen, rig, { x: V, y: 239, u: X, ground: 578 }, g[F], $, U);
      } finally {
        pen.restore();
      }
      pen.textAlign = "center";
      pen.font = "bold 25px 'Barlow Condensed',sans-serif";
      pen.fillStyle = GESTURE_CUFF;
      pen.fillText(
        compareEl.value
          ? F
            ? compareEl.selectedOptions[0].text
            : element.querySelector("[aria-pressed=true][data-skin]").textContent
          : U
            ? "FACE"
            : "DOS",
        V,
        739,
        390,
      );
    }
  }
  function O($) {
    if (!element.open) return;
    const G = Math.min(48, $ - S);
    if (x || (!y && G >= 22)) {
      if (!y) {
        A += G * (v ? 0.35 : 1);
      }
      D(y ? 1000 / 30 : G * (v ? 0.35 : 1));
      x = false;
      S = $;
    } else {
      if (y) {
        S = $;
      }
    }
    P = requestAnimationFrame(O);
  }
  byId("fittingLeave").onclick = () => element.close();
  element.onclose = () => {
    cancelAnimationFrame(P);
    element.remove();
  };
  element.showModal();
  onchange();
  P = requestAnimationFrame(O);
};

const PORTRAIT_FACE_LABELS = ["Repos", "Joie", "Colère", "Tristesse", "Surprise", "Impact", "K.O."];
const SOLSTICE_SET = {
  outfit: "o-solstice",
  hair: "criniere-sol",
  extra: "cape-sol",
  gloves: "g-solstice",
  mask: "m-solstice",
};
