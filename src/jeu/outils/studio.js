/* Studio de création d'emotes */

SWB.ui.keyframesToJson = function (e) {
  const t = {
    t: Math.round(e.t),
    R: [...e.R.h, ...e.R.e, e.R.w || 0],
    L: [...e.L.h, ...e.L.e, e.L.w || 0],
    LR: [...e.LR.k, ...e.LR.f],
    LL: [...e.LL.k, ...e.LL.f],
  };
  for (const [s] of STUDIO_SLIDERS) {
    const n = e[s];
    if (n != null && !(s === "sx" ? n === 1 : n === 0)) {
      t[s] = +(+n).toFixed(3);
    }
  }
  for (const s of ["face", "say", "hR", "hL", "top", "ease"]) {
    if (e[s]) {
      t[s] = e[s];
    }
  }
  for (const s of ["R", "L", "LR", "LL"]) t[s] = t[s].map((n) => +(+n).toFixed(3));
  return t;
};

SWB.ui.jsonToKeyframes = function (e) {
  const face = e.face ? (String(e.face).startsWith("f-") ? e.face : "f-" + e.face) : undefined;
  const s = {
    R: arm(...(e.R || [0, -0.47, 0.43, 0.63])),
    L: arm(...(e.L || [0, -0.47, 0.43, 0.63])),
    LR: leg(...(e.LR || [0.4, 0.5, 0.55, 1])),
    LL: leg(...(e.LL || [0.4, 0.5, 0.55, 1])),
  };
  for (const [a] of STUDIO_SLIDERS) {
    if (e[a] != null) {
      s[a] = +e[a];
    }
  }
  if (face) {
    s.face = face;
  }
  const say = e.say || e.bubble;
  if (say) {
    s.say = say;
  }
  for (const a of ["hR", "hL", "top", "ease"]) {
    if (e[a]) {
      s[a] = e[a];
    }
  }
  return pose(+e.t || 0, s);
};

SWB.ui.studioDraft = function () {
  if (!save.studioDraft || !save.studioDraft.f || !save.studioDraft.f.length) {
    save.studioDraft = {
      name: "Mon emote",
      len: 2000,
      f: [
        SWB.ui.keyframesToJson(pose(0)),
        SWB.ui.keyframesToJson(pose(1000, { R: arm(0.5, -1.2, 0.7, -0.4), L: arm(0.5, -1.2, 0.7, -0.4) })),
        SWB.ui.keyframesToJson(pose(2000)),
      ],
    };
  }
  return save.studioDraft;
};

SWB.ui.studioBuild = function () {
  const studioDraft = SWB.ui.studioDraft();
  studioDraft.f.sort((t, s) => t.t - s.t);
  studioDraft.len = Math.max(studioDraft.len || 0, studioDraft.f[studioDraft.f.length - 1].t, 200);
  EMOTES["e-studio"] = { loop: 0, len: studioDraft.len, f: studioDraft.f.map(SWB.ui.jsonToKeyframes) };
  studio.trail = null;
};

SWB.ui.studioSave = function () {
  clearTimeout(studio.saveT);
  studio.saveT = setTimeout(() => SWB.engine.persist(), 400);
};

SWB.ui.openStudio = function (emote) {
  SWB.ui.studioBuild();
  const items = ITEMS.filter((item) => item.cat === "emote" && EMOTES[item.id] && item.id !== "e-studio");
  const s = (f, u, p) => `<label class="stog"><input type="checkbox" id="${f}" ${p ? "checked" : ""}> ${u}</label>`;
  byId("stuCard").innerHTML =
    `<div class="stu"><div class="headrow"><h2>Studio d'emote</h2><span class="count" id="stuLen"></span></div>
    <div class="row"><select id="stuEmo"><option value="e-studio">\uE124 Mon emote (brouillon)</option>${items.map((item) => `<option value="${item.id}">${item.name}</option>`).join("")}</select>
      <button type="button" class="ghost sbtn" id="stuView">Face</button><button type="button" class="ghost sbtn" id="stuMode">Mode : lecture</button></div>
    <canvas id="stuCv" width="600" height="760"></canvas>
    <canvas id="stuTl" width="600" height="56" class="stl"></canvas>
    <div class="row"><button type="button" class="cta sbtn" id="stuPlay">⏸</button><button type="button" class="ghost sbtn" id="stuPrev">◀</button><button type="button" class="ghost sbtn" id="stuNext">▶</button>
      <select id="stuSpd" class="sbtn"><option value="1">×1</option><option value="0.5">×0,5</option><option value="0.25">×0,25</option><option value="0.1">×0,1</option></select><b id="stuMs" style="margin-left:auto">0 ms</b></div>
    <div class="row wrap">${s("stuSk", "Squelette", true)}${s("stuAng", "Angles", false)}${s("stuGrid", "Repère en u", true)}${s("stuOn", "Pelure (avant/après)", false)}${s("stuTr", "Trajectoires", false)}${s("stuGl", "Gants", false)}</div>
    <div class="stabs"><button type="button" data-st="val" class="on">Valeurs</button><button type="button" data-st="kf">Image-clé</button><button type="button" data-st="crb">Courbe</button><button type="button" data-st="json">JSON</button><button type="button" data-st="aide">Aide</button></div>
    <div id="stuPanel"></div>
    <div class="btnrow solo"><button class="ghost" type="button" id="stuClose">Fermer</button></div></div>`;
  Object.assign(studio, {
    on: true,
    id: EMOTES[emote] ? emote : "e-studio",
    play: true,
    ms: 0,
    last: performance.now(),
    front: true,
    spd: 1,
    mode: "play",
    tab: "val",
    sel: 0,
    ch: "R.h.1",
    joints: [],
    trail: null,
    prevDbg: null,
  });
  byId("stuEmo").value = studio.id;
  byId("stuPop").hidden = false;
  byId("stuPop").scrollTop = 0;
  const n = () => EMOTES[studio.id].f.map((f) => f.t);
  const a = () => {
    studio.play = false;
    byId("stuPlay").textContent = "▶";
  };
  byId("stuEmo").onchange = (event) => {
    studio.id = event.target.value;
    studio.ms = 0;
    studio.sel = 0;
    studio.trail = null;
    if (studio.id !== "e-studio" && studio.mode === "edit") {
      l("play");
    }
    SWB.ui.studioPanel();
  };
  byId("stuView").onclick = () => {
    studio.front = !studio.front;
    studio.trail = null;
    byId("stuView").textContent = studio.front ? "Face" : "Dos";
  };
  const l = (mode) => {
    studio.mode = mode;
    byId("stuMode").textContent = mode === "edit" ? "Mode : édition" : "Mode : lecture";
    if (mode === "edit") {
      if (studio.id !== "e-studio") {
        studio.id = "e-studio";
        byId("stuEmo").value = "e-studio";
      }
      a();
      SWB.ui.studioSelect(studio.sel);
    }
    SWB.ui.studioPanel();
  };
  byId("stuMode").onclick = () => l(studio.mode === "edit" ? "play" : "edit");
  byId("stuPlay").onclick = () => {
    studio.play = !studio.play;
    byId("stuPlay").textContent = studio.play ? "⏸" : "▶";
  };
  byId("stuPrev").onclick = () => {
    a();
    const list = n();
    const u = list.filter((p) => p < studio.ms - 1).length - 1;
    SWB.ui.studioSelect(Math.max(0, u));
  };
  byId("stuNext").onclick = () => {
    a();
    const f = n();
    const index = f.findIndex((p) => p > studio.ms + 1);
    SWB.ui.studioSelect(index < 0 ? 0 : index);
  };
  byId("stuSpd").onchange = (event) => {
    studio.spd = +event.target.value;
  };
  byId("stuClose").onclick = () => {
    studio.on = false;
    byId("stuPop").hidden = true;
    SWB.progress.renderShop();
  };
  document.querySelectorAll(".stabs [data-st]").forEach(
    (element) =>
      (element.onclick = () => {
        studio.tab = element.dataset.st;
        document
          .querySelectorAll(".stabs [data-st]")
          .forEach((element2) => element2.classList.toggle("on", element2 === element));
        SWB.ui.studioPanel();
      }),
  );
  byId("stuTl").onpointerdown = (event) => {
    const box = byId("stuTl").getBoundingClientRect();
    const p = clamp((event.clientX - box.left) / box.width, 0, 1) * SWB.emotes.emoteLength(studio.id);
    a();
    const list = n();
    const h = list.reduce((total, b, y) => (Math.abs(b - p) < Math.abs(list[total] - p) ? y : total), 0);
    if (Math.abs(list[h] - p) < SWB.emotes.emoteLength(studio.id) * 0.025) {
      SWB.ui.studioSelect(h);
    } else {
      studio.ms = p;
      SWB.ui.studioPanel();
    }
  };
  const stuCvEl = byId("stuCv");
  const d = (event) => {
    const box = stuCvEl.getBoundingClientRect();
    return {
      x: ((event.clientX - box.left) * stuCvEl.width) / box.width,
      y: ((event.clientY - box.top) * stuCvEl.height) / box.height,
    };
  };
  stuCvEl.onpointerdown = (event) => {
    if (studio.mode !== "edit") return;
    const point = d(event);
    let drag = null;
    let c = 34;
    for (const joint of studio.joints) {
      const distance = Math.hypot(joint.p.x - point.x, joint.p.y - point.y);
      if (distance < c) {
        c = distance;
        drag = joint;
      }
    }
    if (drag) {
      studio.drag = drag;
      try {
        stuCvEl.setPointerCapture(event.pointerId);
      } catch (err) {
        SWB.engine.reportIncident("ui.openStudio.1", err);
      }
      event.preventDefault();
    }
  };
  stuCvEl.onpointermove = (event) => {
    if (!studio.drag || !studio.geo) return;
    const point = d(event);
    const geo = studio.geo;
    const point2 = geo.inv.transformPoint(new DOMPoint(point.x, point.y));
    const drag = studio.drag;
    const studioDraft = SWB.ui.studioDraft();
    const b = studioDraft.f[studio.sel];
    if (!b) return;
    const y = geo.u;
    const v = (A) => Math.round(A * 100) / 100;
    if (drag.arm) {
      const point = geo.arms[drag.side].sh;
      const S = b[drag.arm];
      let list = [((point2.x - point.x) / y) * drag.side, (point2.y - point.y) / y];
      {
        const x = drag.part === "h" ? 1.55 : 0.95;
        const distance = Math.hypot(list[0], list[1]);
        if (distance > x) {
          list = [(list[0] * x) / distance, (list[1] * x) / distance];
        }
      }
      list = list.map(v);
      if (drag.part === "h") {
        S[0] = list[0];
        S[1] = list[1];
      } else {
        S[2] = list[0];
        S[3] = list[1];
      }
    } else {
      const side = drag.side;
      const S = drag.part === "k" ? geo.hip.x - geo.HS * 0.5 : geo.hip.x - geo.HS;
      const P = b[drag.leg];
      const x = v(((point2.x - S) / y) * side);
      const k = v(clamp((point2.y - geo.hip.y) / (geo.feetY - geo.hip.y), -0.3, 1.05));
      if (drag.part === "k") {
        P[0] = x;
        P[1] = k;
      } else {
        P[2] = x;
        P[3] = k;
      }
    }
    SWB.ui.studioBuild();
    SWB.ui.studioSave();
    SWB.ui.studioPanel(true);
  };
  stuCvEl.onpointerup = stuCvEl.onpointercancel = () => {
    studio.drag = null;
  };
  SWB.ui.studioPanel();
  requestAnimationFrame(SWB.ui.studioTick);
};

SWB.ui.studioSelect = function (e) {
  const t = EMOTES[studio.id].f;
  studio.sel = clamp(e, 0, t.length - 1);
  studio.ms = t[studio.sel].t;
  SWB.ui.studioPanel();
};

SWB.ui.studioPanel = function (e) {
  const stuPanelEl = byId("stuPanel");
  if (!stuPanelEl) return;
  const list = EMOTES[studio.id].f;
  const n = studio.mode === "edit";
  const studioDraft = SWB.ui.studioDraft();
  byId("stuLen").textContent =
    `${list.length} images-clés · ${(SWB.emotes.emoteLength(studio.id) / 1000).toFixed(2).replace(".", ",")} s`;
  if (studio.tab === "val") {
    studio.panelLive = true;
    if (!e) {
      stuPanelEl.innerHTML = '<pre id="stuVal"></pre>';
    }
    return;
  }
  studio.panelLive = false;
  if (!(e && studio.tab === "kf" && document.activeElement && stuPanelEl.contains(document.activeElement)))
    if (studio.tab === "kf") {
      let l = 0;
      for (; l < list.length - 1 && studio.ms >= list[l + 1].t - 0.5;) {
        l++;
      }
      if (n) {
        l = studio.sel;
      }
      const r = n ? studioDraft.f[l] : SWB.ui.keyframesToJson(list[l]);
      const d = (u, p, c, h, g = 0.01) =>
        `<label class="snum"><span>${u}</span><input type="range" min="${c}" max="${h}" step="${g}" value="${p}" data-k="${u}" ${n ? "" : "disabled"}><input type="number" step="${g}" value="${p}" data-k="${u}" ${n ? "" : "disabled"}></label>`;
      const f = (u, p, list) =>
        `<label class="snum"><span>${u}</span><select data-k="${u}" ${n ? "" : "disabled"}>${list.map((h) => `<option value="${h}" ${String(p || "") === h ? "selected" : ""}>${h || "—"}</option>`).join("")}</select></label>`;
      stuPanelEl.innerHTML = `<p class="small">${n ? "Édition de l'image-clé " + (l + 1) + "/" + list.length + " · glisse les mains, coudes, genoux et pieds sur le stickman." : "Image-clé " + (l + 1) + "/" + list.length + " (lecture seule : passe en mode édition sur « Mon emote »)."}</p>
      ${n ? '<div class="row wrap"><button type="button" class="ghost sbtn" data-a="add">+ Image-clé ici</button><button type="button" class="ghost sbtn" data-a="dup">Dupliquer</button><button type="button" class="ghost sbtn" data-a="del">Supprimer</button><button type="button" class="ghost sbtn" data-a="copy">Copier une emote…</button><button type="button" class="ghost sbtn" data-a="new">Nouveau</button></div>' : ""}
      <div class="sgrid">${d("t", r.t, 0, Math.max(12000, studioDraft.len || 0), 10)}${n ? d("durée", studioDraft.len, 200, 15000, 10) : ""}
      ${d("R.poignet", r.R[4] || 0, -1.6, 1.6)}${d("L.poignet", r.L[4] || 0, -1.6, 1.6)}
      ${STUDIO_SLIDERS.map(([u, p, c]) => d(u, r[u] != null ? r[u] : u === "sx" ? 1 : 0, p, c)).join("")}
      ${f("hR", r.hR, ["", ...HAND_SHAPES])}${f("hL", r.hL, ["", ...HAND_SHAPES])}${f("face", r.face, STUDIO_FACES)}${f("top", r.top, ["", "R", "L"])}${f("ease", r.ease, ["", "io", "lin", "in", "out", "snap"])}
      <label class="snum"><span>say</span><input type="text" data-k="say" value="${(r.say || "").replace(/"/g, "&quot;")}" ${n ? "" : "disabled"} placeholder="bulle"></label></div>
      <pre>R ${JSON.stringify(r.R)}   L ${JSON.stringify(r.L)}
LR ${JSON.stringify(r.LR)}   LL ${JSON.stringify(r.LL)}</pre>`;
      if (n) {
        stuPanelEl.querySelectorAll("[data-k]").forEach(
          (element) =>
            (element.oninput = element.onchange =
              () => {
                const p = element.dataset.k;
                const c = studioDraft.f[studio.sel];
                let h = element.type === "text" || element.tagName === "SELECT" ? element.value : +element.value;
                if (p === "t") {
                  c.t = Math.max(0, Math.round(h));
                } else if (p === "durée") {
                  studioDraft.len = Math.round(h);
                } else if (p === "R.poignet") {
                  c.R[4] = h;
                } else if (p === "L.poignet") {
                  c.L[4] = h;
                } else if (element.tagName === "SELECT" || element.type === "text") {
                  if (h) {
                    c[p] = h;
                  } else {
                    delete c[p];
                  }
                } else {
                  c[p] = h;
                }
                if (element.type === "range" || element.type === "number") {
                  const element2 = stuPanelEl.querySelector(
                    `[data-k="${p}"]${element.type === "range" ? "[type=number]" : "[type=range]"}`,
                  );
                  if (element2) {
                    element2.value = h;
                  }
                }
                const g = c;
                SWB.ui.studioBuild();
                studio.sel = studioDraft.f.indexOf(g);
                studio.ms = g.t;
                SWB.ui.studioSave();
              }),
        );
        stuPanelEl.querySelectorAll("[data-a]").forEach(
          (element) =>
            (element.onclick = () => {
              const p = element.dataset.a;
              const list = studioDraft.f;
              if (p === "add") {
                const emoteFrame = SWB.emotes.emoteFrame("e-studio", studio.ms);
                const g = Math.round(studio.ms);
                if (list.some((y) => Math.abs(y.t - g) < 5)) return;
                const keyframesToJson = SWB.ui.keyframesToJson(
                  pose(g, {
                    R: arm(...emoteFrame.R.h, ...emoteFrame.R.e, emoteFrame.R.w),
                    L: arm(...emoteFrame.L.h, ...emoteFrame.L.e, emoteFrame.L.w),
                    LR: leg(...emoteFrame.LR.k, ...emoteFrame.LR.f),
                    LL: leg(...emoteFrame.LL.k, ...emoteFrame.LL.f),
                    bx: emoteFrame.bx,
                    dy: emoteFrame.dy,
                    lean: emoteFrame.lean,
                    sq: emoteFrame.sq,
                    rot: emoteFrame.rot,
                    sx: emoteFrame.sx,
                    hs: emoteFrame.hs,
                    hdx: emoteFrame.hdx,
                    hdy: emoteFrame.hdy,
                    ht: emoteFrame.ht,
                  }),
                );
                list.push(keyframesToJson);
                SWB.ui.studioBuild();
                studio.sel = studioDraft.f.indexOf(keyframesToJson);
              } else if (p === "dup") {
                const data = JSON.parse(JSON.stringify(list[studio.sel]));
                data.t += 250;
                list.push(data);
                SWB.ui.studioBuild();
                studio.sel = studioDraft.f.indexOf(data);
              } else if (p === "del") {
                if (list.length <= 2) return;
                list.splice(studio.sel, 1);
                SWB.ui.studioBuild();
                studio.sel = Math.max(0, studio.sel - 1);
              } else if (p === "new") {
                if (!element.dataset.sure) {
                  element.dataset.sure = 1;
                  element.textContent = "Sûr ? (efface le brouillon)";
                  return;
                }
                save.studioDraft = null;
                SWB.ui.studioBuild();
                studio.sel = 0;
              } else if (p === "copy") {
                const prompt2 = prompt("Copier quelle emote dans ton brouillon ? (nom exact)", "Showtime");
                const item =
                  prompt2 &&
                  ITEMS.find(
                    (item) =>
                      item.cat === "emote" &&
                      item.name.toLowerCase() === prompt2.trim().toLowerCase() &&
                      EMOTES[item.id],
                  );
                if (!item) {
                  SWB.ui.toast("Emote introuvable", "Écris le nom exact (ex : Showtime)", "Studio");
                  return;
                }
                save.studioDraft = {
                  name: item.name + " (copie)",
                  len: SWB.emotes.emoteLength(item.id),
                  f: EMOTES[item.id].f.map(SWB.ui.keyframesToJson),
                };
                SWB.ui.studioBuild();
                studio.sel = 0;
              }
              studio.ms = studioDraft.f[studio.sel].t;
              SWB.ui.studioSave();
              SWB.ui.studioPanel();
            }),
        );
      }
    } else if (studio.tab === "crb") {
      stuPanelEl.innerHTML = `<div class="row"><select id="stuCh">${STUDIO_JOINTS.map(([l, r]) => `<option value="${l}" ${l === studio.ch ? "selected" : ""}>${r}</option>`).join("")}</select></div><canvas id="stuCrb" width="600" height="220" class="stl"></canvas><p class="small">Courbe de la valeur choisie sur toute l'emote. Losanges = images-clés, trait rouge = instant affiché.</p>`;
      byId("stuCh").onchange = (event) => {
        studio.ch = event.target.value;
      };
    } else if (studio.tab === "json") {
      const entry = {
        name: studio.id === "e-studio" ? studioDraft.name || "Mon emote" : (ITEM_BY_ID[studio.id] || {}).name,
        duration_ms: SWB.emotes.emoteLength(studio.id),
        coordinate_system: {
          R: "bras dessiné à DROITE de l'écran",
          L: "bras à gauche de l'écran",
          LR: "jambe à DROITE de l'écran",
          LL: "jambe à gauche",
          bras: "[mainX, mainY, coudeX, coudeY, poignet]",
          jambes: "[genouX, genouY (0-1), piedX, piedY (0-1)]",
          corps: "bx, lean, rot anatomiques",
        },
        keyframes: list.map(SWB.ui.keyframesToJson),
      };
      stuPanelEl.innerHTML = `<textarea id="stuJson" spellcheck="false" style="width:100%;height:220px;font:12px monospace;background:#0f1628;color:var(--text);border:1px solid #24345a;border-radius:8px;padding:8px;box-sizing:border-box">${JSON.stringify(entry, null, 1)}</textarea>
      <div class="row wrap"><button type="button" class="ghost sbtn" id="stuCopy">Copier</button><button type="button" class="ghost sbtn" id="stuDl">Télécharger</button><button type="button" class="ghost sbtn" id="stuClr">\uE11A Effacer le texte</button><button type="button" class="cta sbtn" id="stuImp">Importer dans mon brouillon</button></div>
      <div class="row wrap"><label class="cta sbtn" style="cursor:pointer">\uE117 Ouvrir un fichier JSON<input type="file" id="stuFile" accept=".json,application/json,text/plain" hidden></label></div>
      <p class="small">Ouvre directement ton fichier .json (il est importé tout de suite), ou colle le texte puis « Importer » : il devient « Mon emote ». Tu peux l'équiper au vestiaire pour la voir en vrai.</p>`;
      byId("stuClr").onclick = () => {
        byId("stuJson").value = "";
        byId("stuJson").focus();
      };
      byId("stuFile").onchange = (event) => {
        const files = event.target.files && event.target.files[0];
        if (!files) return;
        const f = new FileReader();
        f.onload = () => {
          byId("stuJson").value = String(f.result || "");
          byId("stuImp").click();
          event.target.value = "";
        };
        f.onerror = () => SWB.ui.toast("Fichier illisible", files.name, "Studio");
        f.readAsText(files);
      };
      byId("stuCopy").onclick = () => {
        try {
          navigator.clipboard.writeText(byId("stuJson").value);
          SWB.ui.toast("JSON copié", "", "Studio");
        } catch (err) {
          SWB.engine.reportIncident("ui.studioPanel.1", err);
        }
      };
      byId("stuDl").onclick = () => {
        const link = document.createElement("a");
        link.href = URL.createObjectURL(new Blob([byId("stuJson").value], { type: "application/json" }));
        link.download = (entry.name || "emote").replace(/\W+/g, "_") + ".json";
        link.click();
      };
      byId("stuImp").onclick = () => {
        try {
          const data = JSON.parse(byId("stuJson").value);
          const keyframes = data.keyframes || data.f || data;
          if (!Array.isArray(keyframes) || keyframes.length < 2) throw 0;
          const coordinateSystem = data.coordinate_system && /gauche/i.test(String(data.coordinate_system.LR || ""));
          save.studioDraft = {
            name: data.name || "Import",
            len: +data.duration_ms || 0,
            f: keyframes.map((keyframe) =>
              SWB.ui.keyframesToJson(
                SWB.ui.jsonToKeyframes(
                  coordinateSystem ? Object.assign({}, keyframe, { LR: keyframe.LL, LL: keyframe.LR }) : keyframe,
                ),
              ),
            ),
          };
          SWB.ui.studioBuild();
          SWB.engine.persist();
          studio.id = "e-studio";
          byId("stuEmo").value = "e-studio";
          studio.sel = 0;
          studio.ms = 0;
          SWB.ui.toast("Emote importée", `${keyframes.length} images-clés`, "Studio");
          SWB.ui.studioPanel();
        } catch {
          SWB.ui.toast("JSON invalide", "Vérifie le format (keyframes : [...])", "Studio");
        }
      };
    } else
      stuPanelEl.innerHTML = `<pre>REPÈRE (unité u = 1 diamètre de tête ; Y vers le BAS)
· Bras R/L : [mainX, mainY, coudeX, coudeY, poignet] relatifs à l'ÉPAULE.
  X positif = vers l'extérieur du corps. Poignet en radians (+ vers le bas/extérieur).
· Jambes LR/LL : [genouX, genouY, piedX, piedY] ; X en u depuis le bassin (extérieur +),
  Y = fraction bassin(0) → sol(1).
· R et LR = côté DROIT de l'écran. bx, lean, rot = sens anatomique.
· Corps : bx glisse · dy monte(-)/descend(+) · lean penche · sq accroupit (0→1)
  rot bascule autour des pieds (rad) · sx 1 normal / 0,85 profil / -1 retourné
  hs déhanché (pieds plantés) · hdx/hdy bouge la tête · ht incline la tête (rad)
· hR/hL : forme de la main (${HAND_SHAPES.join(", ")}) · top : bras devant
· ease : io (doux) · lin · in (accélère) · out (freine) · snap (coup sec)
REPÈRES UTILES (main / coude)
  garde (0 ; -0,47) / (0,43 ; 0,63)     bras le long (0,28 ; 0,98) / (0,22 ; 0,5)
  main sur hanche (0,22 ; 0,95) / (0,78 ; 0,45)   poing au ciel (0,08 ; -1,6) / (0,14 ; -0,82)
  bras en croix (1,3 ; 0) / (0,65 ; 0)   bras croisés (-0,95 ; 0,38) / (0,12 ; 0,55) + poignet 0,9
LONGUEURS : bras ≈ 0,76 u (épaule→coude) + 0,7 u (coude→main) ; épaules à ±0,62 u du cou.</pre>`;
};

SWB.ui.studioRender = function (pen, width, height, n, a, front, merged, alpha, f) {
  const rig = {
    ox: 0,
    oy: 0,
    sc: 1,
    sq: 0,
    hit: 0,
    hitDir: 0,
    stun: false,
    phys: studio.phys || (studio.phys = newHairPhysics()),
    emo: { id: a, t0: game.vt - n, loop: true },
    dbg: f ? {} : null,
  };
  const body = { x: width / 2, y: height * 0.25, u: 92, ground: height * 0.25 + 92 * 3.6 };
  pen.save();
  pen.globalAlpha = alpha;
  try {
    SWB.catalog.drawFighter(pen, rig, body, SWB.engine.lookFrom(merged), 16, front);
  } catch (err) {
    SWB.engine.reportIncident("ui.studioRender.1", err);
  }
  pen.restore();
  return { st: rig, B: body, uu: 92 };
};

SWB.ui.studioTick = function (last) {
  if (!studio.on || byId("stuPop").hidden) {
    studio.on = false;
    return;
  }
  const t = Math.min(100, last - studio.last);
  studio.last = last;
  const emoteLength = SWB.emotes.emoteLength(studio.id);
  const list = EMOTES[studio.id].f;
  if (studio.play) {
    studio.ms = (studio.ms + t * studio.spd) % emoteLength;
  }
  byId("stuMs").textContent = Math.round(studio.ms) + " ms";
  const stuCvEl = byId("stuCv");
  const pen = stuCvEl.getContext("2d");
  const width = stuCvEl.width;
  const height = stuCvEl.height;
  pen.setTransform(1, 0, 0, 1, 0, 0);
  pen.fillStyle = "#1a2642";
  pen.fillRect(0, 0, width, height);
  const merged = Object.assign({}, save.equip);
  if (!byId("stuGl").checked) {
    merged.gloves = "g-rien";
  }
  if (byId("stuOn").checked) {
    let b = 0;
    for (; b < list.length - 1 && studio.ms >= list[b + 1].t - 0.5;) {
      b++;
    }
    const y = list[Math.max(0, list[b].t >= studio.ms - 1 ? b - 1 : b)];
    const v = list[Math.min(list.length - 1, b + 1)];
    if (y) {
      SWB.ui.studioRender(pen, width, height, y.t, studio.id, studio.front, merged, 0.22);
    }
    if (v) {
      SWB.ui.studioRender(pen, width, height, v.t, studio.id, studio.front, merged, 0.22);
    }
  }
  const studioRender = SWB.ui.studioRender(pen, width, height, studio.ms, studio.id, studio.front, merged, 1, true);
  const dbg = studioRender.st.dbg;
  const c = studioRender.uu;
  const h = dbg.m || new DOMMatrix();
  const g = (point) => h.transformPoint(new DOMPoint(point.x, point.y));
  if (byId("stuGrid").checked && dbg.neck) {
    const point = g(dbg.neck);
    pen.save();
    pen.strokeStyle = "rgba(255,255,255,0.07)";
    pen.lineWidth = 1;
    pen.font = "11px sans-serif";
    pen.fillStyle = "rgba(255,255,255,0.35)";
    for (let y = -4; y <= 4; y++) {
      const x = point.x + y * c;
      pen.beginPath();
      pen.moveTo(x, 0);
      pen.lineTo(x, height);
      pen.stroke();
      if (y) {
        pen.fillText(y + "u", x + 2, 12);
      }
    }
    for (let y = -3; y <= 7; y++) {
      const y2 = point.y + y * c;
      pen.beginPath();
      pen.moveTo(0, y2);
      pen.lineTo(width, y2);
      pen.stroke();
      if (y) {
        pen.fillText(y + "u", 2, y2 - 2);
      }
    }
    pen.strokeStyle = "rgba(255,210,63,0.35)";
    pen.beginPath();
    pen.moveTo(point.x, 0);
    pen.lineTo(point.x, height);
    pen.moveTo(0, point.y);
    pen.lineTo(width, point.y);
    pen.stroke();
    pen.restore();
  }
  if (byId("stuTr").checked) {
    if (!studio.trail || studio.trail.id !== studio.id || studio.trail.front !== studio.front) {
      const canvas = document.createElement("canvas");
      canvas.width = width;
      canvas.height = height;
      const pen = canvas.getContext("2d");
      const trail = { id: studio.id, front: studio.front, p: { R: [], L: [], LR: [], LL: [] } };
      for (let A = 0; A <= emoteLength; A += 40) {
        const studioRender = SWB.ui.studioRender(pen, width, height, A, studio.id, studio.front, merged, 0, true);
        const dbg = studioRender.st.dbg;
        const x = dbg.m || new DOMMatrix();
        const k = (point) => x.transformPoint(new DOMPoint(point.x, point.y));
        if (dbg.arms) {
          if (dbg.arms[1]) {
            trail.p.R.push(k(dbg.arms[1].gl));
          }
          if (dbg.arms[-1]) {
            trail.p.L.push(k(dbg.arms[-1].gl));
          }
        }
        if (dbg.legs) {
          trail.p.LR.push(k({ x: dbg.legs[1].fx, y: dbg.legs[1].fy }));
          trail.p.LL.push(k({ x: dbg.legs[-1].fx, y: dbg.legs[-1].fy }));
        }
      }
      studio.trail = trail;
    }
    pen.save();
    pen.lineWidth = 2;
    for (const [b, color] of [
      ["R", "#ff3d81"],
      ["L", "#b46bff"],
      ["LR", "#7dd36a"],
      ["LL", "#ffd23f"],
    ]) {
      const list = studio.trail.p[b];
      pen.strokeStyle = color;
      pen.globalAlpha = 0.7;
      pen.beginPath();
      list.forEach((A, index) => (index ? pen.lineTo(A.x, A.y) : pen.moveTo(A.x, A.y)));
      pen.stroke();
    }
    pen.restore();
  }
  studio.joints = [];
  if (dbg.neck) {
    const b = (P, color, text, L) => {
      const point = g(P);
      pen.fillStyle = color;
      pen.beginPath();
      pen.arc(point.x, point.y, L && studio.mode === "edit" ? 10 : 6, 0, Math.PI * 2);
      pen.fill();
      pen.strokeStyle = L && studio.drag === L ? "#fff" : "#000";
      pen.lineWidth = 2;
      pen.stroke();
      if (text) {
        pen.font = "700 13px sans-serif";
        pen.fillStyle = "#fff";
        pen.fillText(text, point.x + 10, point.y - 8);
      }
      if (L) {
        L.p = point;
        studio.joints.push(L);
      }
    };
    const y = (point, point2, point3) => {
      const angle = Math.atan2(point.y - point2.y, point.x - point2.x);
      const angle2 = Math.atan2(point3.y - point2.y, point3.x - point2.x);
      let I = (Math.abs(angle - angle2) * 180) / Math.PI;
      if (I > 180) {
        I = 360 - I;
      }
      return Math.round(I);
    };
    const checked = byId("stuSk").checked;
    const checked2 = byId("stuAng").checked;
    const S = studio.mode === "edit";
    if (checked) {
      b(dbg.head, "#ffd23f", "tête");
      b(dbg.neck, "#ffd23f", "cou");
      b(dbg.hip, "#ffd23f", "bassin");
    }
    for (const side of [-1, 1]) {
      const arms = dbg.arms && dbg.arms[side];
      const legs = dbg.legs && dbg.legs[side];
      const arm = side > 0 ? "R" : "L";
      const leg = side > 0 ? "LR" : "LL";
      if (
        arms &&
        (checked || S) &&
        (b(arms.sh, "#4fc3ff", checked ? arm + " épaule" : ""),
        b(
          arms.el,
          "#4fc3ff",
          checked ? arm + " coude" + (checked2 ? " " + y(arms.sh, arms.el, arms.wr) + "°" : "") : "",
          S ? { arm: arm, side: side, part: "e" } : null,
        ),
        b(arms.wr, "#2de1ff", checked ? arm + " poignet" : ""),
        b(
          arms.gl,
          "#ff3d81",
          checked ? arm + " main · " + arms.shape : "",
          S ? { arm: arm, side: side, part: "h" } : null,
        ),
        checked2)
      ) {
        const point = g(arms.sh);
        const point2 = g(arms.el);
        pen.fillStyle = "#9fe8ff";
        pen.font = "12px sans-serif";
        pen.fillText(
          Math.round((Math.atan2(point2.y - point.y, (point2.x - point.x) * side) * 180) / Math.PI) + "° épaule",
          point.x - 30,
          point.y + 22,
        );
      }
      if (legs && (checked || S)) {
        const I = { x: legs.kx, y: legs.ky };
        const E = { x: legs.fx, y: legs.fy };
        b(
          I,
          "#7dd36a",
          checked ? leg + " genou" + (checked2 ? " " + y(dbg.hip, I, E) + "°" : "") : "",
          S ? { leg: leg, side: side, part: "k" } : null,
        );
        b(E, "#7dd36a", checked ? leg + " pied" : "", S ? { leg: leg, side: side, part: "f" } : null);
      }
    }
    studio.geo = { inv: h.inverse(), u: dbg.u || c, arms: dbg.arms, hip: dbg.hip, HS: dbg.HS || 0, feetY: dbg.feetY };
  }
  {
    const stuTlEl = byId("stuTl");
    const pen = stuTlEl.getContext("2d");
    const width = stuTlEl.width;
    const height = stuTlEl.height;
    pen.clearRect(0, 0, width, height);
    pen.fillStyle = "#0f1628";
    pen.fillRect(0, 0, width, height);
    pen.fillStyle = "rgba(255,255,255,0.25)";
    pen.font = "10px sans-serif";
    for (let S = 0; S <= emoteLength; S += 1000) {
      const x = (S / emoteLength) * (width - 1);
      pen.fillRect(x, height - 12, 1, 12);
      pen.fillText(S / 1000 + "s", x + 2, height - 2);
    }
    list.forEach((S, index) => {
      const x = (S.t / emoteLength) * (width - 12) + 6;
      pen.fillStyle = studio.mode === "edit" && index === studio.sel ? "#ff3d81" : "#ffd23f";
      pen.save();
      pen.translate(x, 20);
      pen.rotate(Math.PI / 4);
      pen.fillRect(-6, -6, 12, 12);
      pen.restore();
      if (S.say) {
        pen.fillStyle = "#9fe8ff";
        pen.fillText("\uE117", x - 6, 44);
      }
    });
    pen.fillStyle = "#ff5a5a";
    pen.fillRect((studio.ms / emoteLength) * (width - 12) + 5, 0, 2, height);
  }
  if (studio.tab === "crb" && byId("stuCrb")) {
    const stuCrbEl = byId("stuCrb");
    const pen = stuCrbEl.getContext("2d");
    const width = stuCrbEl.width;
    const height = stuCrbEl.height;
    const S = 160;
    const list2 = [];
    for (let i = 0; i <= S; i++) {
      const emoteFrame = SWB.emotes.emoteFrame(studio.id, (i / S) * emoteLength);
      list2.push(emoteFrame ? readPoseValue(emoteFrame, studio.ch) : 0);
    }
    let x = Math.min(...list2);
    let k = Math.max(...list2);
    if (k - x < 0.1) {
      x -= 0.05;
      k += 0.05;
    }
    const L = (R) => height - 14 - ((R - x) / (k - x)) * (height - 28);
    pen.fillStyle = "#0f1628";
    pen.fillRect(0, 0, width, height);
    pen.strokeStyle = "rgba(255,255,255,0.1)";
    for (const R of [x, (x + k) / 2, k]) {
      pen.beginPath();
      pen.moveTo(0, L(R));
      pen.lineTo(width, L(R));
      pen.stroke();
      pen.fillStyle = "rgba(255,255,255,0.4)";
      pen.font = "11px sans-serif";
      pen.fillText(R.toFixed(2), 3, L(R) - 2);
    }
    pen.strokeStyle = "#4fc3ff";
    pen.lineWidth = 2;
    pen.beginPath();
    list2.forEach((R, index) => {
      const x = (index / S) * width;
      if (index) {
        pen.lineTo(x, L(R));
      } else {
        pen.moveTo(x, L(R));
      }
    });
    pen.stroke();
    list.forEach((R) => {
      const poseValue = readPoseValue(R, studio.ch);
      const x = (R.t / emoteLength) * width;
      pen.fillStyle = "#ffd23f";
      pen.save();
      pen.translate(x, L(poseValue));
      pen.rotate(Math.PI / 4);
      pen.fillRect(-4, -4, 8, 8);
      pen.restore();
    });
    pen.fillStyle = "#ff5a5a";
    pen.fillRect((studio.ms / emoteLength) * width, 0, 2, height);
  }
  if (studio.panelLive && byId("stuVal")) {
    const emoteFrame = SWB.emotes.emoteFrame(studio.id, studio.ms);
    let y = 0;
    for (; y < list.length - 1 && studio.ms >= list[y + 1].t - 0.5;) {
      y++;
    }
    const v = (list) => list.map((L) => (+L).toFixed(2)).join(" ; ");
    const arms = dbg.arms || {};
    const S = {};
    for (const side of [-1, 1])
      if (arms[side] && studio.prevDbg && studio.prevDbg[side] && t > 0) {
        const point = arms[side].gl;
        const point2 = studio.prevDbg[side];
        S[side] = Math.hypot(point.x - point2.x, point.y - point2.y) / c / ((t * studio.spd) / 1000 || 1);
      }
    studio.prevDbg = { "-1": arms[-1] && { ...arms[-1].gl }, 1: arms[1] && { ...arms[1].gl } };
    const P = (k) =>
      arms[k] ? (Math.hypot(arms[k].gl.x - arms[k].sh.x, arms[k].gl.y - arms[k].sh.y) / c).toFixed(2) : "–";
    const text = `${Math.round(studio.ms)} ms · segment ${y + 1}→${Math.min(list.length, y + 2)} (${list[y].t} → ${list[y + 1] ? list[y + 1].t : "fin"} ms)${list[y].ease ? " · " + list[y].ease : ""}
VALEURS INTERPOLÉES (ce que le moteur dessine maintenant)
R  main (${v(emoteFrame.R.h)})  coude (${v(emoteFrame.R.e)})  poignet ${(emoteFrame.R.w || 0).toFixed(2)}  · ${emoteFrame.hR || "poing"}
L  main (${v(emoteFrame.L.h)})  coude (${v(emoteFrame.L.e)})  poignet ${(emoteFrame.L.w || 0).toFixed(2)}  · ${emoteFrame.hL || "poing"}
LR genou (${v(emoteFrame.LR.k)})  pied (${v(emoteFrame.LR.f)})
LL genou (${v(emoteFrame.LL.k)})  pied (${v(emoteFrame.LL.f)})
corps : bx ${emoteFrame.bx.toFixed(2)} · dy ${emoteFrame.dy.toFixed(2)} · lean ${emoteFrame.lean.toFixed(2)} · sq ${emoteFrame.sq.toFixed(2)} · rot ${emoteFrame.rot.toFixed(2)} (${Math.round((emoteFrame.rot * 180) / Math.PI)}°) · sx ${emoteFrame.sx.toFixed(2)}
bassin hs ${emoteFrame.hs.toFixed(2)} · tête hdx ${emoteFrame.hdx.toFixed(2)} hdy ${emoteFrame.hdy.toFixed(2)} ht ${emoteFrame.ht.toFixed(2)} (${Math.round((emoteFrame.ht * 180) / Math.PI)}°)
${emoteFrame.face ? "visage " + emoteFrame.face + " · " : ""}${emoteFrame.top ? "devant : " + emoteFrame.top + " · " : ""}${emoteFrame.say ? "« " + emoteFrame.say + " »" : ""}
MESURES
allonge R ${P(1)} u · allonge L ${P(-1)} u (max ≈ 1,46 u)
vitesse main R ${S[1] != null ? S[1].toFixed(1) : "–"} u/s · main L ${S[-1] != null ? S[-1].toFixed(1) : "–"} u/s`;
    if (byId("stuVal").textContent !== text) {
      byId("stuVal").textContent = text;
    }
  }
  requestAnimationFrame(SWB.ui.studioTick);
};

SWB.ui.classifyStudio = function (text, t, s, color) {
  const match = String(text).match(/^(.*?)-(\d+)$/);
  if (match)
    return {
      key: !match[1] && color === COLORS.red ? "player" : game.game === "urban" ? "enemy" + Math.round(t / 30) : "foe",
      value: "−" + match[2],
      tag: match[1].trim(),
    };
  const feedbackLabel =
    FEEDBACK_LABELS[text] ||
    (/^(PARFAIT|JUSTESSE) \+\d+$/.test(text) ? text : null) ||
    (/^COMBO [×x]\d+$/i.test(text)
      ? text.slice(6)
      : /^ESQUIVÉ \+\d+$/.test(text)
        ? text.replace("ESQUIVÉ", "Esq.")
        : null);
  return feedbackLabel ? { key: "action", value: feedbackLabel } : null;
};

SWB.ui.drawFeedbackStudio = function () {
  if (save.settings.dtext === "off" || !game.fx.length) return;
  const e = save.settings.feedback37 || "compact";
  const playerGeometry = SWB.engine.playerGeometry();
  const known = new Set();
  const list = [];
  ctx.save();
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  for (let i = game.fx.length - 1; i >= 0; i--) {
    const l = game.fx[i];
    const r = l.badge37;
    if (!r || known.has(r.key)) continue;
    known.add(r.key);
    const d = r.key === "action";
    const f = r.key === "player";
    const u = (game.vt - l.t0) / l.life;
    if (d && e === "pro") continue;
    const translate = e === "learn" ? SWB.catalog.translate(l.text) : SWB.catalog.translate(r.value);
    let c = l.x;
    let h = l.y;
    if (d) {
      c = viewW / 2;
      h = viewH * 0.21;
    } else if (f) {
      c = playerGeometry.phx + (game.player.ox || 0);
      h = playerGeometry.phy + (game.player.oy || 0) - playerGeometry.pu * 0.98;
    } else if (r.key === "foe") {
      const botFrame = SWB.engine.botFrame(playerGeometry);
      c = botFrame.x + (game.vs?.fst?.ox || 0);
      h = botFrame.hy + (game.vs?.fst?.oy || 0) - botFrame.u;
    }
    const g = clamp(viewW * 0.044, 14, d ? 17 : 20);
    const height = g + 10;
    ctx.font = "800 " + g + "px 'Barlow Condensed',sans-serif";
    const width = Math.min(viewW * 0.78, ctx.measureText(translate).width + 18);
    for (
      c = clamp(c, width / 2 + 4, viewW - width / 2 - 4),
        h = clamp(h - (reducedMotion ? 0 : u * 13), game.boss ? viewH * 0.19 : height, viewH - height);
      list.some((v) => Math.abs(v.x - c) < (v.w + width) / 2 + 2 && Math.abs(v.y - h) < height + 3);
    ) {
      h += height + 4;
    }
    list.push({ x: c, y: h, w: width });
    ctx.globalAlpha = Math.min(1, (1 - u) * 4);
    ctx.fillStyle = "#100e19ec";
    ctx.beginPath();
    if (ctx.roundRect) {
      ctx.roundRect(c - width / 2, h - height / 2, width, height, 7);
    } else {
      ctx.rect(c - width / 2, h - height / 2, width, height);
    }
    ctx.fill();
    ctx.fillStyle = f ? "#ff8b79" : d ? l.color : "#ffdc81";
    ctx.fillText(translate, c, h + 0.5, width - 12);
  }
  ctx.restore();
};

const studio = { on: false };

const STUDIO_JOINTS = [
  ["R.h.0", "R main X"],
  ["R.h.1", "R main Y"],
  ["R.e.0", "R coude X"],
  ["R.e.1", "R coude Y"],
  ["R.w", "R poignet"],
  ["L.h.0", "L main X"],
  ["L.h.1", "L main Y"],
  ["L.e.0", "L coude X"],
  ["L.e.1", "L coude Y"],
  ["L.w", "L poignet"],
  ["LR.k.0", "LR genou X"],
  ["LR.k.1", "LR genou Y"],
  ["LR.f.0", "LR pied X"],
  ["LR.f.1", "LR pied Y"],
  ["LL.k.0", "LL genou X"],
  ["LL.k.1", "LL genou Y"],
  ["LL.f.0", "LL pied X"],
  ["LL.f.1", "LL pied Y"],
  ["bx", "bx glissement"],
  ["dy", "dy saut"],
  ["lean", "lean penché"],
  ["sq", "sq accroupi"],
  ["rot", "rot bascule"],
  ["sx", "sx profil"],
  ["hs", "hs bassin"],
  ["hdx", "hdx tête X"],
  ["hdy", "hdy tête Y"],
  ["ht", "ht tête incl."],
];

const STUDIO_SLIDERS = [
  ["bx", -1, 1],
  ["dy", -1, 0.6],
  ["lean", -0.6, 0.6],
  ["sq", 0, 1],
  ["rot", -1.6, 1.6],
  ["sx", -1, 1],
  ["hs", -0.4, 0.4],
  ["hdx", -0.3, 0.3],
  ["hdy", -0.3, 0.3],
  ["ht", -0.6, 0.6],
];

const STUDIO_FACES = [
  "",
  "f-neutre",
  "f-heureux",
  "f-sur",
  "f-clin",
  "f-langue",
  "f-enerve",
  "f-zen",
  "f-rire",
  "f-pleure",
];

const readPoseValue = (emoteFrame, text) => {
  const parts = text.split(".");
  let s = emoteFrame[parts[0]];
  return parts.length === 1 ? +s || 0 : parts[1] === "w" ? (s && s.w) || 0 : s ? s[parts[1]][+parts[2]] : 0;
};

const HAND_SHAPES = ["poing", "ouverte", "plate", "index", "v", "pouce", "L", "griffe"];

const FEEDBACK_LABELS = {
  "PARADE !": "Parade",
  "PARÉ !": "Paré",
  FEINTE: "Feinte",
  "FEINTE AVANCÉE": "Feinte avancée",
  "GARDE BRISÉE": "Garde brisée",
  "COMBO COMPLET · SONNÉ": "×3 · Sonné",
  ESQUIVÉ: "Esquivé",
  "FEINTE LUE": "Feinte lue",
  "DÉSÉQUILIBRÉ · CONTRE ×1,3": "Parade · ×1,3",
  "JUSTESSE · +2 · COUP ÉCLAIR": "Éclair +2",
  "PARFAIT · +3 ENDURANCE": "Parfait +3",
  "TROP TÔT": "Trop tôt",
  SONNÉ: "Sonné",
  JUSTESSE: "Justesse",
  "TROP LENT": "Trop lent",
  INTERROMPU: "Interrompu",
  OUVERT: "Ouvert",
  "TU ES DÉSÉQUILIBRÉ": "Paré · Sonné",
  "PARADE TROP TÔT": "Trop tôt",
  "PARADE DANS LE VIDE": "Parade ratée",
  "FEINTE LUE · −1": "Feinte lue · −1",
};
