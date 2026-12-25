/* Onglet Duel */

/* ===== ONGLET DUEL 6.1 : le jeu en ligne, le classement, les amis et les derniers combats ===== */
let duelTab = "fights";
let duelSceneRaf = 0;
const duelSceneMe = { rig: null };

SWB.ui.renderDuelTab = function () {
  const hidden = !!window.swbPlayer41;
  byId("oSearch").hidden = !hidden;
  byId("oNote").hidden = hidden && !!net.ready;
  byId("connectButton").hidden = hidden;
  const count = (net.social?.contacts || []).filter((contact) => contact.kind === "received").length;
  for (const element of document.querySelectorAll("#duelTabs [data-dt]")) {
    element.setAttribute("aria-pressed", element.dataset.dt === duelTab);
    if (element.dataset.dt === "friends") {
      if (count) {
        element.dataset.n = count;
      } else {
        delete element.dataset.n;
      }
    }
  }
  for (const element of document.querySelectorAll("#online [data-dq]")) element.hidden = element.dataset.dq !== duelTab;
  SWB.ui.drawDuelScene();
};

/* ton boxeur face à un inconnu, sur fond de ring rouge */
SWB.ui.drawDuelScene = function () {
  cancelAnimationFrame(duelSceneRaf);
  const duelPvEl = byId("duelPv");
  const pen = duelPvEl.getContext("2d");
  let width = 0;
  let s = 0;
  let n = 0;
  duelSceneMe.rig = duelSceneMe.rig || newRig();
  duelSceneFoe.rig = duelSceneFoe.rig || newRig();
  duelSceneFoe.look = duelSceneFoe.look || SWB.engine.lookFrom({ gloves: "g-rouge" });
  const a = (l) => {
    if (byId("online").hidden) return;
    duelSceneRaf = requestAnimationFrame(a);
    if (l - n < 30) return;
    const r = Math.min(50, n ? l - n : 16);
    const box = duelPvEl.getBoundingClientRect();
    const devicePixelRatio = Math.min(2, window.devicePixelRatio || 1);
    n = l;
    if (!box.width || box.bottom < 0) return;
    if (width !== box.width || s !== box.height) {
      width = box.width;
      s = box.height;
      duelPvEl.width = duelSceneFoe.cv.width = width * devicePixelRatio;
      duelPvEl.height = duelSceneFoe.cv.height = s * devicePixelRatio;
    }
    pen.setTransform(devicePixelRatio, 0, 0, devicePixelRatio, 0, 0);
    SWB.ui.drawRingBackdrop(pen, width, s);
    const u = Math.min(s * 0.142, width * 0.105);
    const ground = s * 0.88;
    const c = ground - 3.77 * u;
    SWB.render.stepStance(duelSceneMe.rig, "center", u, r);
    SWB.render.stepStance(duelSceneFoe.rig, "center", u, r);
    const pen2 = duelSceneFoe.cv.getContext("2d");
    pen2.setTransform(devicePixelRatio, 0, 0, devicePixelRatio, 0, 0);
    pen2.clearRect(0, 0, width, s);
    SWB.catalog.drawFighter(
      pen2,
      duelSceneFoe.rig,
      { x: width * 0.76, y: c, u, ground: ground },
      duelSceneFoe.look,
      r,
      true,
    );
    const gradient = pen2.createLinearGradient(0, c - u, 0, ground);
    gradient.addColorStop(0, "#5c1024");
    gradient.addColorStop(1, "#1c0610");
    pen2.globalCompositeOperation = "source-in";
    pen2.fillStyle = gradient;
    pen2.fillRect(0, 0, width, s);
    pen2.globalCompositeOperation = "source-over";
    pen.save();
    pen.shadowColor = "#ff8f73";
    pen.shadowBlur = 9 * devicePixelRatio;
    pen.drawImage(duelSceneFoe.cv, 0, 0, width, s);
    pen.restore();
    pen.textAlign = "center";
    pen.textBaseline = "middle";
    pen.font = displayFont(Math.round(u * 1.1));
    pen.fillStyle = "#ffb9a6";
    pen.fillText("?", width * 0.76, c + u * 0.08);
    SWB.catalog.drawFighter(
      pen,
      duelSceneMe.rig,
      { x: width * 0.24, y: c, u, ground: ground },
      SWB.engine.look(),
      r,
      true,
    );
    pen.save();
    pen.translate(width / 2, s * 0.47);
    pen.transform(1, 0, -0.16, 1, 0, 0);
    pen.font = displayFont(Math.round(s * 0.25));
    pen.lineJoin = "round";
    pen.strokeStyle = "#3a0713";
    pen.lineWidth = s * 0.035;
    pen.strokeText("VS", 0, 0);
    const gradient2 = pen.createLinearGradient(0, -s * 0.1, 0, s * 0.1);
    gradient2.addColorStop(0, "#ffffff");
    gradient2.addColorStop(1, "#ffb199");
    pen.fillStyle = gradient2;
    pen.fillText("VS", 0, 0);
    pen.restore();
  };
  duelSceneRaf = requestAnimationFrame(a);
};

SWB.ui.drawRingBackdrop = function (pen, width, t) {
  const gradient = pen.createLinearGradient(0, 0, 0, t);
  gradient.addColorStop(0, "#d63a45");
  gradient.addColorStop(0.6, "#8a1730");
  gradient.addColorStop(0.61, "#651127");
  gradient.addColorStop(1, "#2b0915");
  pen.fillStyle = gradient;
  pen.fillRect(0, 0, width, t);
  const gradient2 = pen.createRadialGradient(width / 2, t * 0.35, 0, width / 2, t * 0.35, width * 0.55);
  gradient2.addColorStop(0, "rgba(255,190,150,.55)");
  gradient2.addColorStop(1, "rgba(255,120,90,0)");
  pen.fillStyle = gradient2;
  pen.fillRect(0, 0, width, t);
  pen.fillStyle = "rgba(255,255,255,.07)";
  for (const a of [0.24, 0.76]) {
    pen.beginPath();
    pen.moveTo(width * a - 16, 0);
    pen.lineTo(width * a + 16, 0);
    pen.lineTo(width * a + width * 0.16, t);
    pen.lineTo(width * a - width * 0.16, t);
    pen.fill();
  }
  for (let i = 0; i < 3; i++) {
    pen.fillStyle = ["#ffffffb0", "#ff6b57", "#ffffffb0"][i];
    pen.fillRect(0, t * (0.36 + i * 0.115), width, 3);
    pen.fillStyle = "rgba(0,0,0,.25)";
    pen.fillRect(0, t * (0.36 + i * 0.115) + 3, width, 2);
  }
  for (const a of [0.24, 0.76]) {
    const gradient = pen.createRadialGradient(0, 0, 0, 0, 0, 1);
    gradient.addColorStop(0, "rgba(255,225,205,.42)");
    gradient.addColorStop(1, "rgba(255,225,205,0)");
    pen.save();
    pen.translate(width * a, t * 0.92);
    pen.scale(width * 0.2, t * 0.07);
    pen.fillStyle = gradient;
    pen.fillRect(-1, -1, 2, 2);
    pen.restore();
  }
};
