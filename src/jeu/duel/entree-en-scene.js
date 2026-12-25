/* Face-à-face puis décompte avant le combat */

SWB.duel.randEquip = function (e) {
  const t = (n, a) => {
    const items = ITEMS.filter(
      (item) =>
        item.cat === n &&
        !item.retired &&
        !item.ghost &&
        !item.prem &&
        !item.exo &&
        item.id !== "e-studio" &&
        (!a || item.price),
    );
    return items.length ? items[Math.floor(Math.random() * items.length)].id : DEFAULT_SAVE.equip[n];
  };
  const s = {};
  for (const n of ["outfit", "gloves", "shorts", "hair", "hcolor", "face", "skin", "head", "guard", "size"])
    s[n] = t(n, e && Math.random() < 0.75);
  if (Math.random() < (e ? 0.45 : 0.3)) {
    s.mask = t("mask", true);
  }
  if (e) {
    s.entree = t("entree", true);
  }
  return s;
};

SWB.duel.pickEntree = function (entree) {
  const botEntrances = BOT_ENTRANCES.filter((botEntrance) => botEntrance !== "en-aucune");
  return entree && entree !== "en-aucune" ? entree : botEntrances[Math.floor(Math.random() * botEntrances.length)];
};

SWB.duel.myEntree = function () {
  const entranceVariant2 = entranceVariant(save.equip.entree, save.equip.guard);
  return entranceVariant2 &&
    entranceVariant2 !== "en-aucune" &&
    isOwned(save.equip.entree) &&
    EMOTES[entranceVariant2] &&
    !(ITEM_BY_ID[entranceVariant2] && ITEM_BY_ID[entranceVariant2].needHam && save.equip.gloves !== "g-hemo-sentence")
    ? { id: entranceVariant2, t0: game.vt, entry: true }
    : null;
};

SWB.duel.foeEntree = function (ctx, body, emoteActive, n, look) {
  if (!emoteActive || !String(emoteActive.id).startsWith("en-")) {
    n();
    return;
  }
  const emoteFrame = SWB.emotes.emoteFrame(emoteActive.id, game.vt - emoteActive.t0);
  if (!emoteFrame) {
    n();
    return;
  }
  const r = body.u;
  ctx.save();
  ctx.translate(-emoteFrame.bx * r, emoteFrame.dy * r);
  if (emoteFrame.rot) {
    ctx.translate(body.x, body.fy - r * 0.8);
    ctx.rotate(-emoteFrame.rot);
    ctx.translate(-body.x, -(body.fy - r * 0.8));
  }
  if (Math.abs(emoteFrame.sx - 1) > 0.01) {
    ctx.translate(body.x, 0);
    ctx.scale(Math.max(0.08, emoteFrame.sx), 1);
    ctx.translate(-body.x, 0);
  }
  n();
  ctx.restore();
  if (emoteFrame.fx) {
    emoteFrame.acol = auraColorOf(look);
    ctx.save();
    ctx.translate(-emoteFrame.bx * r, emoteFrame.dy * r);
    SWB.emotes.drawEmoteFx(ctx, emoteFrame, body.x, body.hy, r, body.fy);
    ctx.restore();
  }
};

let oppCardRaf = null;

/* durée de chaque temps ; en ligne, le total reste fixe pour que les deux joueurs démarrent ensemble */
SWB.duel.introPlan = function (fight, online) {
  const list = [game.player.emo, fight.foeEmo].filter(Boolean);
  const s = list.some((l) => l.id === "en-obs-royal");
  const card =
    !game.tuto && (fight.ranked || fight.stia || fight.sg || (online && !online.friendly))
      ? online
        ? 1200
        : fight.sg
          ? 1300
          : 1800
      : 0;
  if (online) return { card: card, end: s ? ROYAL_INTRO_END : COUNTDOWN_MS };
  const a = s
    ? ROYAL_INTRO_END
    : clamp(Math.max(0, ...list.map((l) => SWB.emotes.emoteLength(l.id))) + 200, 2400, 3600);
  return { card: card, end: card + a };
};

SWB.duel.introStart = function (fight) {
  const introPlan = SWB.duel.introPlan(fight, fight.online);
  fight.cEnd = fight.cStart60 = introPlan.end;
  fight.card60 = introPlan.card;
  game.bot.dur = introPlan.end + 900;
};

/* la carte s'efface : les entrées se jouent à partir de là, et le toucher fait gagner ce temps hors ligne */
SWB.duel.introReveal = function (fight, tap) {
  if (!fight || !fight.card60) return;
  const e = fight.card60;
  fight.card60 = 0;
  if (fight !== game.vs || fight.started) return;
  if (tap && !fight.online && game.t < e) {
    fight.cEnd -= e - game.t;
    fight.cStart60 = fight.cEnd;
    game.bot.dur = fight.cEnd + 900;
  }
  if (!(fight.online && fight.cEnd > COUNTDOWN_MS))
    for (const t of [game.player.emo, fight.foeEmo]) {
      if (t && t.entry) {
        t.t0 = game.vt;
      }
    }
};

const introSideHtml = function (o, e) {
  return (
    '<div class="introPanel ' +
    o +
    '" style="--c:' +
    e.color +
    '"><canvas aria-hidden="true"></canvas><div class="introText">' +
    (e.emblem === null ? "" : '<i class="rankEmblem">' + SWB.ui.rankEmblem(e.emblem) + "</i>") +
    "<b>" +
    escapeHtml(e.name) +
    "</b><small>" +
    escapeHtml(e.rank) +
    "</small><em" +
    (e.id ? ' id="' + e.id + '"' : "") +
    ">" +
    escapeHtml(e.note) +
    "</em></div></div>"
  );
};

SWB.ui.oppCardShow = function (fight) {
  const oppCardEl = byId("oppCard");
  if (!oppCardEl || !fight || !fight.card60) return;
  const translate = SWB.catalog.translate;
  const scout = !!fight.ranked?.scout;
  const elo2 = scout ? 0 : fight.ranked ? fight.ranked.opp : fight.online ? fight.online.oppElo : 0;
  const elo = fight.online ? net.profile?.elo || displayElo() : SWB.network.offlineStats().elo;
  const rankIndexOf2 = elo2 ? rankIndexOf(elo2) : null;
  const rankIndexOf3 = rankIndexOf(elo);
  const r = winStreaks().w;
  const d = fight.mind46
    ? STRATEGIES[fight.mind46.id][0]
    : SWB.combat.handText(fight.online ? fight.oppHand || "amb" : fight.d.hand || "amb").split(" · ")[0];
  const f = !!fight.ranked?.smurf;
  const u = fight.sg
    ? "Sangsue"
    : fight.stia
      ? "La STIA prend le relais"
      : fight.online
        ? "Duel en ligne"
        : "Duel classé";
  const p = fight.sg
    ? "Table " + (game.sg?.n || 1)
    : f
      ? "SMURF DÉTECTÉ · Série protégée"
      : fight.awaited
        ? "Combat attendu : " + (save.stk?.w || 0) + " victoires de suite contre " + fight.oppStk
        : fight.ranked
          ? scout
            ? "Reconnaissance " + (SWB.network.offlineStats().games + 1) + "/" + SCOUT_MATCHES
            : HALL_NAMES[rankIndexOf(SWB.network.offlineStats().elo)][0]
          : "";
  oppCardEl.innerHTML =
    introSideHtml("them", {
      color: fight.sg ? "#ff3350" : rankIndexOf2 === null ? "#ff6a5f" : RANKS[rankIndexOf2][2],
      emblem: rankIndexOf2,
      name: String(fight.d.name || "Adversaire").split(" · ")[0],
      rank: elo2 ? translate(RANKS[rankIndexOf2][1]) + " · " + elo2 + " Elo" : translate("Adversaire"),
      note: fight.online
        ? fight.online.oppStat
          ? SWB.ui.statueLabel(fight.online.oppStat)
          : translate(d)
        : translate("Style :") + " " + translate(d),
      id: fight.online ? "statueFoe" : "",
    }) +
    introSideHtml("me", {
      color: scout ? "#83b5bc" : RANKS[rankIndexOf3][2],
      emblem: scout ? null : rankIndexOf3,
      name: account.pseudo || translate("Toi"),
      rank: scout ? translate("Elo à découvrir") : translate(RANKS[rankIndexOf3][1]) + " · " + elo + " Elo",
      note: fight.sg
        ? Math.round(game.hp) + " " + translate("PV")
        : r > 1
          ? r + " " + translate("victoires de suite")
          : translate("À toi de jouer"),
    }) +
    '<div class="introTop"><b>' +
    u +
    "</b>" +
    (p ? '<span class="' + (f || fight.awaited ? "hot" : "") + '">' + escapeHtml(p) + "</span>" : "") +
    '</div><div class="introVs" aria-hidden="true"><b>VS</b></div><div class="octap">' +
    (fight.online ? "Prépare-toi" : "Touche pour passer") +
    "</div>";
  oppCardEl.hidden = false;
  oppCardEl.classList.remove("out");
  game.cover60 = 0;
  const c = [...oppCardEl.querySelectorAll("canvas")].map((element, index) => ({
    cv: element,
    x: element.getContext("2d"),
    look: index ? SWB.engine.look() : fight.look || SWB.engine.lookFrom({ gloves: "g-rouge" }),
    rig: { ox: 0, oy: 0, sc: 1, sq: 0, hit: 0, hitDir: 0, stun: false, phys: newHairPhysics(), emo: null },
    d: index ? -1 : 1,
  }));
  const h = Math.min(2, devicePixelRatio || 1);
  const now = performance.now();
  let b = now;
  let y = false;
  cancelAnimationFrame(oppCardRaf);
  const v = (A) => {
    if (oppCardEl.hidden) return;
    oppCardRaf = requestAnimationFrame(v);
    const S = A - now;
    const P = reducedMotion ? 0 : S;
    /* choc des deux camps : un seul coup sourd, un seul tremblement */
    if (!y && S > 330) {
      y = true;
      try {
        SWB.engine.soundPlay("imp_heavy", { gain: 0.5, rate: f ? 0.8 : 1 });
      } catch (err) {
        SWB.engine.reportIncident("ui.oppCardShow.0", err);
      }
    }
    for (const x of c) {
      const clientWidth = x.cv.clientWidth;
      const clientHeight = x.cv.clientHeight;
      if (!clientWidth) continue;
      if (x.cv.width !== Math.round(clientWidth * h) || x.cv.height !== Math.round(clientHeight * h)) {
        x.cv.width = Math.round(clientWidth * h);
        x.cv.height = Math.round(clientHeight * h);
      }
      x.x.setTransform(h, 0, 0, h, 0, 0);
      x.x.clearRect(0, 0, clientWidth, clientHeight);
      const R = Math.min(clientHeight / 5.1, clientWidth / 4.2);
      const I = SWB.render.smoothPose((P - 380) / 170) * (1 - SWB.render.smoothPose((P - 640) / 260));
      const ground = clientHeight - 0.75 * R;
      x.rig.ox = R * (Math.sin(P / 330) * 0.1 + x.d * 0.42 * I);
      x.rig.oy = reducedMotion ? 0 : -Math.abs(Math.sin(P / 190)) * 0.07 * R + 0.12 * R * I;
      x.rig.sq = 0.16 * I;
      /* au choc, chacun lance le poing vers l'autre */
      x.rig.target452 =
        I > 0.01
          ? {
              [x.d]: {
                m: I,
                x: clientWidth / 2 + x.d * 1.75 * R,
                y: ground - 3.05 * R + (x.d > 0 ? 0.5 : -0.35) * R,
                r: 0.36,
              },
            }
          : null;
      try {
        x.x.fillStyle = "rgba(0,0,0,.34)";
        x.x.beginPath();
        x.x.ellipse(clientWidth / 2, ground + 0.38 * R, 1.15 * R, 0.17 * R, 0, 0, Math.PI * 2);
        x.x.fill();
        SWB.catalog.drawFighter(
          x.x,
          x.rig,
          { x: clientWidth / 2, y: ground - 3.25 * R, u: R, ground: ground },
          x.look,
          Math.min(50, A - b),
          true,
        );
      } catch (err) {
        SWB.engine.reportIncident("ui.oppCardShow.1", err);
      }
    }
    b = A;
    if (S > 420 && !oppCardEl.classList.contains("out")) {
      game.cover60 = 1;
    }
    if (fight !== game.vs || game.mode === "menu" || game.t >= fight.card60) {
      SWB.ui.oppCardHide();
    }
  };
  oppCardRaf = requestAnimationFrame(v);
};

SWB.ui.oppCardHide = function (o) {
  const oppCardEl = byId("oppCard");
  if (!oppCardEl || oppCardEl.hidden || oppCardEl.classList.contains("out")) return;
  game.cover60 = 0;
  SWB.duel.introReveal(game.vs, !!o);
  oppCardEl.classList.add("out");
  setTimeout(
    () => {
      if (oppCardEl.classList.contains("out")) {
        oppCardEl.hidden = true;
        cancelAnimationFrame(oppCardRaf);
        oppCardEl.replaceChildren();
      }
    },
    reducedMotion ? 0 : 380,
  );
};
