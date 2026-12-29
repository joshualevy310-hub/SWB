/* Lecture d'une emote et éventail de choix en combat */

SWB.emotes.emoteFrameRaw = function (emote, loop) {
  const s = emote.f;
  let n = 0;
  for (; n < s.length - 2 && loop > s[n + 1].t;) {
    n++;
  }
  const a = s[n];
  const l = s[n + 1] || s[n];
  const easeInOutQuad2 = (EASINGS[a.ease] || easeInOutQuad)(clamp((loop - a.t) / Math.max(1, l.t - a.t), 0, 1));
  const d = (u, p) => ({
    h: mixArm(u.h, p.h, easeInOutQuad2),
    e: mixArm(u.e, p.e, easeInOutQuad2),
    w: lerp(u.w || 0, p.w || 0, easeInOutQuad2),
  });
  const f = (u, p) => ({ k: mixVectors(u.k, p.k, easeInOutQuad2), f: mixVectors(u.f, p.f, easeInOutQuad2) });
  return {
    R: d(a.R, l.R),
    L: d(a.L, l.L),
    LR: f(a.LR, l.LR),
    LL: f(a.LL, l.LL),
    bx: lerp(a.bx, l.bx, easeInOutQuad2),
    dy: lerp(a.dy, l.dy, easeInOutQuad2),
    lean: lerp(a.lean, l.lean, easeInOutQuad2),
    sq: lerp(a.sq, l.sq, easeInOutQuad2),
    rot: lerp(a.rot, l.rot, easeInOutQuad2),
    sx: lerp(a.sx, l.sx, easeInOutQuad2),
    hs: lerp(a.hs || 0, l.hs || 0, easeInOutQuad2),
    hdx: lerp(a.hdx || 0, l.hdx || 0, easeInOutQuad2),
    hdy: lerp(a.hdy || 0, l.hdy || 0, easeInOutQuad2),
    ht: lerp(a.ht || 0, l.ht || 0, easeInOutQuad2),
    face: a.face,
    say: a.say,
    top: a.top,
    pv: a.pv,
    bk: (easeInOutQuad2 < 0.5 ? a.bk : l.bk) || "",
    hR: a.hR,
    hL: a.hL,
    pR: a.pR,
    pL: a.pL,
    fx: a.fx || emote.fx,
    ms: loop,
    gR: a.R === ARM_REST && l.R === ARM_REST,
    gL: a.L === ARM_REST && l.L === ARM_REST,
  };
};

SWB.emotes.emoteSeam = function (e, emote) {
  if (emoteSeams[e] != null) return emoteSeams[e];
  const s = emote.f;
  const loop = s[s.length - 1].t;
  const emoteFrameRaw = SWB.emotes.emoteFrameRaw(emote, loop);
  const emoteFrameRaw2 = SWB.emotes.emoteFrameRaw(emote, emote.loop || 0);
  let distance = Math.hypot(emoteFrameRaw.bx - emoteFrameRaw2.bx, emoteFrameRaw.dy - emoteFrameRaw2.dy);
  for (const d of ["R", "L"])
    distance = Math.max(
      distance,
      Math.hypot(emoteFrameRaw[d].h[0] - emoteFrameRaw2[d].h[0], emoteFrameRaw[d].h[1] - emoteFrameRaw2[d].h[1]),
      Math.hypot(emoteFrameRaw[d].e[0] - emoteFrameRaw2[d].e[0], emoteFrameRaw[d].e[1] - emoteFrameRaw2[d].e[1]),
    );
  for (const d of ["LR", "LL"])
    distance = Math.max(
      distance,
      Math.hypot(emoteFrameRaw[d].f[0] - emoteFrameRaw2[d].f[0], emoteFrameRaw[d].f[1] - emoteFrameRaw2[d].f[1]),
      Math.hypot(emoteFrameRaw[d].k[0] - emoteFrameRaw2[d].k[0], emoteFrameRaw[d].k[1] - emoteFrameRaw2[d].k[1]),
    );
  return (emoteSeams[e] = distance > 0.08 && distance < 3 ? Math.round(clamp(160 + distance * 120, 200, 420)) : 0);
};

SWB.emotes.emoteMix = function (emoteFrameRaw, emoteFrameRaw2, easeInOutQuad2) {
  const n = (list, f) => mixVectors(list, f, easeInOutQuad2);
  const a = (d, f) => ({
    h: mixArm(d.h, f.h, easeInOutQuad2),
    e: mixArm(d.e, f.e, easeInOutQuad2),
    w: lerp(d.w, f.w, easeInOutQuad2),
  });
  const l = (d, f) => ({ k: n(d.k, f.k), f: n(d.f, f.f) });
  const merged = Object.assign({}, easeInOutQuad2 < 0.5 ? emoteFrameRaw : emoteFrameRaw2);
  merged.R = a(emoteFrameRaw.R, emoteFrameRaw2.R);
  merged.L = a(emoteFrameRaw.L, emoteFrameRaw2.L);
  merged.LR = l(emoteFrameRaw.LR, emoteFrameRaw2.LR);
  merged.LL = l(emoteFrameRaw.LL, emoteFrameRaw2.LL);
  for (const d of ["bx", "dy", "lean", "sq", "rot", "sx", "hs", "hdx", "hdy", "ht"])
    merged[d] = lerp(emoteFrameRaw[d], emoteFrameRaw2[d], easeInOutQuad2);
  return merged;
};

SWB.emotes.emoteFrame = function (e, ms0) {
  const emote = EMOTES[e];
  if (!emote) return null;
  const n = emote.f;
  const a = n[n.length - 1].t;
  const loop = emote.loop || 0;
  let r = ms0;
  let d;
  if (r > a) {
    const emoteSeam = SWB.emotes.emoteSeam(e, emote);
    const u = Math.max(1, a - loop + emoteSeam);
    r = loop + ((r - loop) % u);
    if (r > a) {
      const easeInOutQuad2 = easeInOutQuad(clamp((r - a) / emoteSeam, 0, 1));
      d = SWB.emotes.emoteMix(
        SWB.emotes.emoteFrameRaw(emote, a),
        SWB.emotes.emoteFrameRaw(emote, loop),
        easeInOutQuad2,
      );
      d.ms = a;
      d.ms0 = ms0;
      return d;
    }
  }
  d = SWB.emotes.emoteFrameRaw(emote, r);
  d.ms0 = ms0;
  return d;
};

SWB.emotes.emotePose = function (e, ms0, s) {
  const emoteFrame = SWB.emotes.emoteFrame(e, ms0);
  return emoteFrame ? (s > 0 ? emoteFrame.R : emoteFrame.L) : null;
};

SWB.emotes.emoteLength = function (e) {
  return (EMOTES[e] && EMOTES[e].len) || DEFAULT_EMOTE_LENGTH;
};

SWB.emotes.emoteActive = function (foeEmo) {
  return foeEmo &&
    (foeEmo.loop ||
      (EMOTES[foeEmo.id] && EMOTES[foeEmo.id].inf) ||
      game.vt - foeEmo.t0 < SWB.emotes.emoteLength(foeEmo.id))
    ? foeEmo
    : null;
};

SWB.emotes.favoriteEmotes = function () {
  const e = (s) => ITEM_BY_ID[s] && ITEM_BY_ID[s].cat === "emote" && isOwned(s) && !ITEM_BY_ID[s].fin;
  const list = (save.emoFav || []).filter(e).filter(emoteAllowed).slice(0, MAX_EMOTES);
  return list.length ? list : isOwned("e-poing") ? ["e-poing"] : [];
};

SWB.emotes.pickEmote = function (item) {
  if (item.fin) {
    save.equip.emote = save.equip.emote === item.id ? "e-poing" : item.id;
    return;
  }
  const emoFav = (save.emoFav || []).filter((n) => ITEM_BY_ID[n] && !ITEM_BY_ID[n].fin && isOwned(n));
  const index = emoFav.indexOf(item.id);
  if (index >= 0) emoFav.splice(index, 1);
  else if (emoFav.length >= MAX_EMOTES) {
    SWB.ui.toast("5 emotes maximum", "Retire une emote de ta sélection pour en mettre une autre", "Emotes");
    return;
  } else emoFav.push(item.id);
  save.emoFav = emoFav;
};

SWB.emotes.updateEmoteButton = function () {
  if (SWB.duel.endSceneEmote()) return;
  const fight = game.mode === "play" && game.game === "vs" && game.vs && !game.vs.over && !game.vs.career;
  const emoBtnEl = byId("emoBtn");
  if (emoBtnEl.hidden === !!fight) emoBtnEl.hidden = !fight;
  if (emoBtnEl.classList.contains("call")) emoBtnEl.classList.remove("call");
  if (!fight && !byId("emoWheel").hidden) byId("emoWheel").hidden = true;
  const emoBarEl = byId("emoBar");
  const list = fight ? SWB.emotes.favoriteEmotes() : [];
  const text = list.join(",");
  if (!emoBarEl.hidden) emoBarEl.hidden = true;
  if (emoBarEl._k !== text) {
    emoBarEl._k = text;
    emoBarEl.innerHTML = list
      .map(
        (a, index) =>
          `<button type="button" data-qe="${a}"><small>${index + 1}</small>${ITEM_BY_ID[a].name.split(" ").slice(0, 2).join(" ")}</button>`,
      )
      .join("");
  }
};

SWB.emotes.playEmote = function (emo) {
  if (!(!emo || !ITEM_BY_ID[emo] || !isOwned(emo) || (ITEM_BY_ID[emo].fin && game.mode === "play"))) {
    if (SWB.duel.endSceneEmote()) {
      playVictoryEmote(game.vs, null, emo);
    } else {
      game.player.emo = { id: emo, t0: game.vt };
    }
    if (game.game === "vs" && game.vs && !game.vs.over && game.vs.started) {
      game.vs.emoN = (game.vs.emoN || 0) + 1;
    }
    if (game.mode === "play" && (game.runEmoFans || 0) < 3) {
      game.runEmoFans = (game.runEmoFans || 0) + 1;
      SWB.progress.addFans(1, "emote");
    }
    if (game.game === "vs" && game.vs && game.vs.online && !game.vs.online.finished) {
      SWB.duel.netSendAttack("atk", { emo: emo });
    }
  }
};

const mixVectors = (list, e, ratio) => list.map((s, index) => s + (e[index] - s) * ratio);

const mixArm = (list, e, ratio) => {
  const distance = Math.hypot(list[0], list[1]);
  const distance2 = Math.hypot(e[0], e[1]);
  if (distance < 0.3 || distance2 < 0.3) return mixVectors(list, e, ratio);
  const angle = Math.atan2(list[1], list[0]);
  let l = Math.atan2(e[1], e[0]) - angle;
  for (; l > Math.PI;) {
    l -= 2 * Math.PI;
  }
  for (; l < -Math.PI;) {
    l += 2 * Math.PI;
  }
  if (Math.abs(l) > 2.4 && Math.cos(angle + l / 2) < 0) {
    const f = l - Math.sign(l) * 2 * Math.PI;
    if (Math.cos(angle + f / 2) > 0) {
      l = f;
    }
  }
  if (Math.abs(l) < 0.35) return mixVectors(list, e, ratio);
  const r = angle + l * ratio;
  const d = distance + (distance2 - distance) * ratio;
  return [Math.cos(r) * d, Math.sin(r) * d];
};

const closeEmoteFan = function (now) {
  /* fermeture : les bulles rentrent dans le bouton */
  const emoWheelEl = byId("emoWheel");
  const f = emoteFan;
  emoteFan = null;
  byId("emoBtn").setAttribute("aria-expanded", "false");
  if (!f || now || reducedMotion) return void ((emoWheelEl.hidden = true), (emoWheelEl.textContent = ""));
  emoWheelEl.classList.add("leaving");
  setTimeout(() => emoteFan || ((emoWheelEl.hidden = true), (emoWheelEl.textContent = "")), 190);
};

const openEmoteFan = function () {
  const emoWheelEl = byId("emoWheel");
  const ids = SWB.duel.endSceneEmote() ? SWB.duel.endSceneEmotes() : SWB.emotes.favoriteEmotes();
  const count = ids.length;
  if (!count) return;
  /* rayon et angles : du haut vers la gauche du bouton, sans que les bulles se touchent */
  const [R, a0, a1] = [
    [92, 122, 122],
    [100, 104, 152],
    [112, 92, 178],
    [142, 91, 179],
    [186, 91, 179],
  ][count - 1];
  emoWheelEl.textContent = "";
  emoWheelEl.classList.remove("leaving");
  const merged = Object.assign({}, save.equip);
  delete merged.aura;
  const look = SWB.engine.lookFrom(merged);
  const list = ids.map((id, index) => {
    const entry = ITEM_BY_ID[id];
    const a = ((count > 1 ? a0 + ((a1 - a0) * index) / (count - 1) : a0) * Math.PI) / 180;
    const button = document.createElement("button");
    const canvas = document.createElement("canvas");
    const element = document.createElement("b");
    const rarityOf2 = rarityOf(entry);
    button.type = "button";
    button.dataset.wheelEmote = id;
    button.setAttribute("aria-label", SWB.catalog.translate(entry.name));
    canvas.width = canvas.height = 124;
    element.textContent = entry.name;
    button.style.cssText =
      "--x:" +
      Math.round(Math.cos(a) * R) +
      "px;--y:" +
      Math.round(-Math.sin(a) * R) +
      "px;--d:" +
      index * 32 +
      "ms;--rc:" +
      (rarityOf2[2] ? rarityOf2[1] : "#ffcf5a");
    button.append(canvas, element);
    emoWheelEl.append(button);
    return {
      id,
      c: canvas.getContext("2d"),
      rig: Object.assign(newRig(), {
        emo: { id, t0: game.vt - (reducedMotion ? SWB.emotes.emoteLength(id) * 0.4 : 0), loop: true, go: true },
      }),
      t: 0,
    };
  });
  emoWheelEl.hidden = false;
  byId("emoBtn").setAttribute("aria-expanded", "true");
  SFX.ui("tab");
  const f = (emoteFan = { k: 0, vs: game.vs, ko: !!game.vs?.over });
  const paint = (e, d) => {
    e.c.clearRect(0, 0, 124, 124);
    try {
      SWB.catalog.drawFighter(e.c, e.rig, { x: 62, y: 39, u: 24, ground: 39 + 3.77 * 24 }, look, d, true);
    } catch (err) {
      SWB.engine.reportIncident("emotes.fan62", err);
    }
  };
  list.forEach((e) => paint(e, 16));
  if (reducedMotion) return;
  /* une seule bulle repeinte par image : le combat garde sa fluidité */
  const go = (t) => {
    if (emoteFan !== f) return;
    if (emoWheelEl.hidden) return closeEmoteFan(true);
    /* K.O., table suivante, pause ou résultat : on range ; il reste possible de rouvrir après le K.O. */
    if (game.vs !== f.vs || !!game.vs?.over !== f.ko || game.paused || byId("emoBtn").hidden || !byId("over").hidden)
      return closeEmoteFan();
    const e = list[f.k++ % count];
    paint(e, e.t ? Math.min(80, t - e.t) : 16);
    e.t = t;
    requestAnimationFrame(go);
  };
  requestAnimationFrame(go);
};
