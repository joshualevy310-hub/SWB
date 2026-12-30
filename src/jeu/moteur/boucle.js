/* La boucle du jeu : une image = une mise à jour + un dessin.
   D'abord le combat, puis la photo pour le replay, et seulement après les textes et les jauges :
   c'est ce qui donne une vidéo sans interface, sans rien redessiner. */

const labels = [];

/* garde un texte ou une jauge pour après la photo, à la même place */
const later = function (draw) {
  const matrix = ctx.getTransform();
  labels.push(() => {
    ctx.save();
    ctx.setTransform(matrix);
    draw();
    ctx.restore();
  });
};

SWB.engine.frame = function (e) {
  /* l'image suivante est demandée d'abord : si celle-ci plante, le jeu continue au lieu de rester figé */
  requestAnimationFrame(SWB.engine.frame);
  try {
    SWB.engine.paintFrame(e);
  } catch (err) {
    SWB.engine.reportIncident("engine.frame", err);
    labels.length = 0;
    SWB.engine.resize(true); /* repart d'un crayon sain */
    throw err;
  }
};

SWB.engine.paintFrame = function (e) {
  if (currentNotice?.defer && !SWB.ui.menuNotification()) {
    SWB.ui.holdNotification();
    SWB.ui.nextToast();
  }
  let t = clamp(e - lastFrameAt, 0, 50);
  lastFrameAt = e;
  try {
    SWB.engine.persistLate();
    SWB.engine.perfTick(e - (SWB.engine.frame.prev || e));
    SWB.render.perfHud(e - (SWB.engine.frame.prev || e));
  } catch (err) {
    SWB.engine.reportIncident("engine.frame.1", err);
  }
  SWB.engine.frame.prev = e;
  if (attackBarSignature) {
    SWB.combat.badgesControl(game.mode === "play" && game.game === "vs" ? game.vs : null);
  }
  if (!byId("fans").hidden)
    try {
      SWB.progress.drawFanCrowd();
    } catch (err) {
      SWB.engine.reportIncident("engine.frame.2", err);
    }
  if (!byId("over").hidden)
    try {
      SWB.duel.richResultTick(t);
    } catch (err) {
      SWB.engine.reportIncident("engine.frame.3", err);
    }
  if (!byId("fans").hidden)
    try {
      SWB.progress.drawStatue(byId("statCv"), SWB.progress.statueState(), SWB.engine.look(), performance.now());
    } catch (err) {
      SWB.engine.reportIncident("engine.frame.4", err);
    }
  try {
    SWB.engine.musicTick();
  } catch (err) {
    SWB.engine.reportIncident("engine.frame.5", err);
  }
  game.vt += t;
  if (game.mode === "menu" && !byId("welcome").hidden && !recorder.rec && !passPlusReveal && !obsidianReveal) {
    return;
  }
  if (
    game.mode === "over" &&
    byId("over").classList.contains("resultScreen") &&
    !byId("over").hidden &&
    !recorder.rec
  ) {
    return;
  }
  if (
    game.mode === "menu" &&
    byId("menu").hidden &&
    !recorder.rec &&
    !passPlusReveal &&
    !obsidianReveal &&
    e - (SWB.engine.frame.menu2 || 0) < 30
  ) {
    return;
  }
  if (game.mode === "menu" && SWB.engine.frame.menu2) {
    t = Math.min(50, e - SWB.engine.frame.menu2);
  }
  SWB.engine.frame.menu2 = e;
  const s = game.game === "urban" && game.mode !== "menu";
  const flowActive2 = flowActive();
  const a =
    (flowActive2 ? t * FLOW.scale : t) * coachSpeed() * (isModRun() ? clamp(+modSettings().ts || 1, 0.05, 4) : 1);
  try {
    SWB.tools.modButton();
  } catch (err) {
    SWB.engine.reportIncident("engine.frame.6", err);
  }
  {
    const vsTopCvEl = byId("vsTopCv");
    const emo = game.player.emo;
    const g = !!(
      game.vs &&
      game.vs.over &&
      emo &&
      emo.id === "e-hemo-trou" &&
      game.vt - emo.t0 > BLACK_HOLE.peel0 + 600
    );
    const hidden =
      game.game === "vs" &&
      !!game.vs &&
      (game.mode === "play" || game.mode === "over") &&
      byId("over").hidden &&
      !g &&
      !document.querySelector(".app").classList.contains("inmenu");
    if (vsTopCvEl.hidden === hidden) {
      vsTopCvEl.hidden = !hidden;
      topBarState.sig = "";
    }
  }
  {
    const pauseBtnEl = byId("pauseBtn");
    const h = !byId("quitBtn").hidden && game.mode === "play";
    if (pauseBtnEl.hidden === h) {
      pauseBtnEl.hidden = !h;
    }
    if (game.paused && game.mode !== "play") {
      SWB.ui.pauseSet(false);
    }
  }
  SWB.duel.endSceneTick();
  if (!(game.mode === "play" && game.paused)) {
    if (game.mode === "play") {
      SWB.stats.measureFrame(e);
      SWB.progress.clockEconomy(t);
      game.t =
        game.game === "vs" && game.vs?.online ? Math.max(game.t, performance.now() - game.vs.clock47) : game.t + a;
      if (game.game === "urban") {
        SWB.combat.updateUrban(a);
      } else if (game.game === "duel") {
        TICK_MS = t;
        SWB.combat.duelUpdate();
      } else if (game.game === "vs") {
        SWB.duel.fightUpdate(a);
      } else {
        SWB.combat.update();
      }
      if (game.mode === "play") {
        SWB.combat.releaseStance();
      }
      if (game.tuto) {
        SWB.training.tutorialTick();
      }
    } else {
      if (game.mode === "over") {
        game.t += t;
      }
    }
  }
  if (
    game.mode === "over" &&
    game.game === "vs" &&
    game.vs?.film452?.bg &&
    e - game.vs.film452.start > FILM_FADE_MS + 190 &&
    game.overFn &&
    byId("over").hidden &&
    !recorder.rec
  ) {
    SWB.emotes.rollCinematic(e);
    return;
  }
  ctx.save();
  if (game.shake > 0.3) {
    if (save.settings.dshake !== "off" && !reducedMotion) {
      ctx.translate((Math.random() - 0.5) * game.shake, (Math.random() - 0.5) * game.shake);
    }
    game.shake *= 0.85;
  }
  const playerGeometry = SWB.engine.playerGeometry();
  const player = game.player;
  const list = [];
  const f = game.game === "vs" && game.vs && game.pKoAt && game.mode === "over" ? game.vt - game.pKoAt : -1;
  const koCam = f > 700 ? 1 - Math.pow(1 - clamp((f - 700) / 1100, 0, 1), 3) : 0;
  game.koCam = koCam;
  game.koM0 = ctx.getTransform();
  if (koCam > 0) {
    const fight = (game.vs && game.vs.koAnc) || { x: viewW / 2, y: viewH * 0.6 };
    const h = 1 + 0.12 * koCam;
    ctx.translate(fight.x, fight.y);
    ctx.scale(h, h);
    ctx.translate(-fight.x, -fight.y + koCam * viewH * 0.02);
  }
  let p = null;
  if (!SWB.engine.ringCovered()) {
    if (s) {
      {
        const currentArena = SWB.render.currentArena();
        if (currentArena) {
          SWB.render.drawArena(currentArena);
        } else {
          SWB.render.drawStreet();
        }
      }
      const g =
        game.enemies.length < 2
          ? game.enemies
          : [...game.enemies].sort((b, y) => !!y.behind - !!b.behind || b.xf - y.xf);
      for (const b of g) {
        const enemyFrame = SWB.combat.enemyFrame(playerGeometry, b);
        let v = 0;
        let alpha = 1;
        if (b.ko && b.scyKO) {
          const x = game.t - b.koT;
          const scyKO = b.scyKO;
          if (x < 0) v = 0;
          else {
            const L = Math.min(1, x / 520);
            const R = 1 - Math.pow(1 - L, 3);
            v = scyKO * (R * 1.55 + (x > 520 ? Math.sin(Math.min(1, (x - 520) / 240) * Math.PI) * -0.1 : 0));
            enemyFrame.x += scyKO * enemyFrame.u * 1.6 * R;
            enemyFrame.fy += 0;
          }
          alpha = x < 1300 ? 1 : Math.max(0, 1 - (x - 1300) / 600);
          if (alpha <= 0) continue;
        } else if (b.ko) {
          const x = game.t - b.koT;
          const k = b.slot < 0.5 ? -1 : 1;
          v =
            x < 420
              ? Math.sin((x / 420) * Math.PI * 2.5) * 0.16 * (1 - x / 700)
              : x < 820
                ? k * Math.pow((x - 420) / 400, 2) * 1.4
                : k * (1.4 - Math.sin(Math.min(1, (x - 820) / 260) * Math.PI) * 0.1);
          alpha = x < 1300 ? 1 : Math.max(0, 1 - (x - 1300) / 600);
          if (alpha <= 0) continue;
        }
        const attackGlove =
          !b.ko && b.att && ["windup", "strike", "follow"].includes(b.phase)
            ? SWB.engine.attackGlove(playerGeometry, enemyFrame, b)
            : null;
        const P = b.phase === "stagger" ? Math.sin(Math.min(1, (game.t - b.start) / 450) * Math.PI) * 0.25 : 0;
        {
          const emoteActive = !b.ko && game.mode !== "menu" ? SWB.emotes.emoteActive(b.emo) : null;
          SWB.duel.foeEntree(
            ctx,
            enemyFrame,
            emoteActive,
            () =>
              SWB.render.drawFoe(enemyFrame, emoteActive ? null : attackGlove, {
                look:
                  b.ringLook ??
                  (b.ringLook = Object.assign(SWB.engine.lookFrom({ hair: "rase" }), {
                    shorts: SWB.combat.fighterIdentity(b.T.boss ? game.boss.B.id : b.type)[1],
                  })),
                boss2: !!b.T.boss,
                rival: b.T.boss ? game.boss.B.id : b.type,
                variant: b.slot > 0.5,
                mood: b.ko ? "out" : game.t < b.flashUntil || b.phase === "stagger" ? "hit" : "",
                rot: v || P * (b.slot < 0.5 ? -1 : 1),
                alpha: alpha,
                big: b.type === "costaud" || !!b.T.boss,
                glove: SWB.combat.fighterIdentity(b.T.boss ? game.boss.B.id : b.type)[0],
                fist: true,
                flash: game.t < b.flashUntil,
                open: !b.ko && game.t < b.openUntil,
                later: later,
                pips: b.ko || b.T.boss || emoteActive ? 0 : b.hp,
                maxPips: b.T.hp,
                emo: emoteActive,
              }),
            null,
          );
        }
        if (attackGlove) {
          const street = SWB.render.streetStyle(b.type, b.slot > 0.5);
          attackGlove.col2 = street
            ? SWB.render.streetTone(street, b.side)
            : SWB.combat.fighterIdentity(game.boss.B.id)[0];
        }
        if (attackGlove && (attackGlove.front || attackGlove.tp)) {
          list.push(attackGlove);
        }
        if (attackGlove && b.phase === "windup" && game.mode === "play") {
          if (hintsVisible()) {
            later(() =>
              SWB.render.drawText(
                ATTACKS[b.att].name,
                enemyFrame.x,
                enemyFrame.hy - enemyFrame.u * 1.15,
                Math.round(Math.max(11, enemyFrame.u * 0.36)),
                COLORS.gold,
              ),
            );
          }
          if (!p || b.impactAt < p.impactAt) {
            p = b;
          }
        }
      }
      if (game.mode === "play" && hintsVisible()) {
        if (p) {
          const attacker = p;
          later(() => {
            SWB.render.drawText(
              ATTACKS[attacker.att].hint,
              viewW / 2,
              viewH * 0.1,
              Math.min(32, viewW * 0.07),
              COLORS.text,
            );
            SWB.ui.coachDraw(attacker);
          });
        } else {
          if (
            save.settings.counter !== "auto" &&
            !(game.free && !game.free.counter) &&
            standingEnemies().some((standingEnemy) => game.t < standingEnemy.openUntil)
          ) {
            later(() =>
              SWB.render.drawText("TAPE POUR CONTRER", viewW / 2, viewH * 0.1, Math.min(32, viewW * 0.07), COLORS.gold),
            );
          }
        }
      }
    } else {
      {
        const currentArena = SWB.render.currentArena();
        SWB.render.drawArena(currentArena || "ar-ring");
        if (!currentArena && SWB.ui.circuitShowcase() < 0) {
          SWB.render.ringLive();
        }
      }
      if (game.mode === "over" && game.vs?.film452 && game.overFn && !game.vs.film452.bg) {
        const canvas = document.createElement("canvas");
        canvas.width = ringCanvas.width;
        canvas.height = ringCanvas.height;
        canvas.getContext("2d").drawImage(ringCanvas, 0, 0);
        game.vs.film452.bg = canvas;
      }
      if (game.game === "vs")
        try {
          SWB.emotes.drawBlackHoleBackdrop();
        } catch (err) {
          console.error(err);
        }
      const botFrame = SWB.engine.botFrame(playerGeometry);
      const bot = game.bot;
      const match = net.match;
      if (game.game === "vs" && game.vs && game.mode !== "menu") {
        const fight = game.vs;
        SWB.render.stepFoe(
          fight.fst,
          fight.over ? "center" : fight.botStance,
          botFrame.u,
          t,
          fight.botStep?.weak,
          fight.look,
        );
        const over = fight.over && fight.botHp <= 0 && !!fight.koAt;
        const S = over
          ? SWB.progress.fallStrategy(
              game.vt - (game.player.emo && game.player.emo.id === "e-depart" ? game.player.emo.t0 : fight.koAt),
            )
          : 0;
        let P = bot.phase === "stagger" ? Math.sin(Math.min(1, (game.t - bot.start) / 500) * Math.PI) * 0.2 : 0;
        let x = 0;
        const k = fight.kick45;
        if (k && game.t >= k.at && game.t - k.at < 235) {
          const H = (game.t - k.at) / 235;
          const ae = k.power * (1 - H) * (1 - H) * Math.sin(4.4 * H);
          P += k.sign * ae * 0.255;
          x -= ae * (k.up ? 0.34 : 0.105);
        }
        const stumble = over && !reducedMotion && S < 650 ? SWB.render.stumble(S, fight.lastBlow) : null;
        if (over) {
          if (S < 650) {
            P = stumble?.angle || 0;
            x = stumble?.bend ?? 0.6 * (S / 650) ** 2;
          } else if (S < 1150) {
            const H = (S - 650) / 500;
            P = -(0.08 + H * H * 1.5);
            x = 0.6 - H * 0.4;
          } else if (S < 1420) {
            const H = (S - 1150) / 270;
            P = -1.58 + Math.sin(H * Math.PI) * 0.13 * (1 - H);
            x = 0.2;
            if (S < 1190 && !reducedMotion) {
              game.shake = Math.max(game.shake || 0, 10);
            }
          } else {
            P = -1.58;
            x = 0.2;
          }
          if (S >= 650 && k?.sign === 1) {
            P = -P;
          }
          if (stumble) {
            fight.fst.pose.ox = fight.fst.ox = stumble.lean * botFrame.u;
            fight.fst.pose.sq = stumble.drop * 0.7;
          }
          fight.koDust = S >= 1150 && S < 1750 ? S - 1150 : null;
        }
        const body = {
          u: botFrame.u * fight.fst.sc,
          x: botFrame.x + fight.fst.ox,
          fy: botFrame.fy,
          hip: botFrame.hip + fight.fst.oy * 0.4,
          neck: botFrame.neck + fight.fst.oy,
          hy: botFrame.hy + fight.fst.oy,
        };
        const I = (typeof x == "number" ? x : 0) * body.u;
        const body2 = {
          trip: stumble,
          stance: fight.fst.pose,
          baseX: botFrame.x,
          u: body.u,
          x: body.x,
          fy: body.fy,
          hip: body.hip + I * 0.9,
          neck: body.neck + I,
          hy: body.hy + I,
        };
        const attackGlove =
          bot.att && ["windup", "strike", "follow"].includes(bot.phase)
            ? SWB.engine.attackGlove(playerGeometry, body2, bot)
            : null;
        if (attackGlove && fight.foeEmo && !fight.over) {
          fight.foeEmo = null;
        }
        const emoteActive = SWB.emotes.emoteActive(fight.foeEmo);
        fight.koAnc = { x: body2.x, y: body2.fy };
        {
          const ang = (over ? 0 : fight.fst.rot || 0) + P;
          const ae = Math.cos(ang);
          const ee = Math.sin(ang);
          const re = (Te, Ee) => [
            body2.x + (Te - body2.x) * ae - (Ee - body2.fy) * ee,
            body2.fy + (Te - body2.x) * ee + (Ee - body2.fy) * ae,
          ];
          const fe = re(body2.x, body2.hy);
          if (
            (over || fight.botHp > 0) &&
            fight.film452 &&
            (!fight.film452.origin || performance.now() - fight.film452.start <= FILM_FADE_MS)
          ) {
            fight.film452.origin = {
              x: playerGeometry.phx + player.ox,
              y: playerGeometry.phy + player.oy,
              u: playerGeometry.pu,
              fx: fe[0],
              fy: fe[1],
              fu: body2.u,
              ang: ang,
            };
          }
          fight.zB = {
            hx: fe[0],
            hy: fe[1],
            r: body2.u * 0.45,
            g: attackGlove
              ? [[attackGlove.x, attackGlove.y]]
              : [
                  re(body2.x - body2.u * 0.55, body2.neck + body2.u * 0.35),
                  re(body2.x + body2.u * 0.55, body2.neck + body2.u * 0.35),
                ],
          };
        }
        if (
          fight.started &&
          game.mode === "play" &&
          fight.hpLog &&
          (!fight.hpLog.length || SWB.training.activeFightTime(fight) - fight.hpLog[fight.hpLog.length - 1][0] >= 500)
        ) {
          fight.hpLog.push([SWB.training.activeFightTime(fight), Math.max(0, game.hp), Math.max(0, fight.botHp)]);
        }
        const alpha = 0;
        const emo = game.player.emo;
        const F = over && emo && emo.id === "e-hemo-trou";
        const V = over && emo && (emo.id === "e-obs-tourbillon" || F);
        const U = V ? game.vt - emo.t0 : 0;
        const point = { x: body2.x - body2.u * 0.9, y: body2.fy - body2.u * 0.45 };
        const X = V ? (F ? blackHolePull(U) : vortexPull(U)) : 0;
        if (F) {
          fight.hrC = { x: point.x, y: point.y + body2.u * 0.3 };
          if (U < BLACK_HOLE.peel0) {
            SWB.emotes.drawBlackHole(
              ctx,
              point.x,
              point.y + body2.u * 0.3,
              body2.u * 0.22 * blackHoleZoom(U),
              game.vt,
              Math.min(1, blackHoleZoom(U)),
            );
          }
          ctx.save();
          ctx.translate(point.x, point.y);
          ctx.rotate(X * X * 8);
          ctx.scale(1 - X, 1 - X);
          ctx.translate(-point.x, -point.y);
          ctx.globalAlpha *= 1 - X * 0.4;
        } else {
          if (V) {
            SWB.emotes.drawObsVortex(
              ctx,
              point.x,
              point.y + body2.u * 0.3,
              body2.u * 2.1 * vortexZoom(U),
              game.vt,
              vortexZoom(U),
            );
            ctx.save();
            ctx.translate(point.x, point.y);
            ctx.rotate(X * X * 6);
            ctx.scale(1 - X, 1 - X);
            ctx.translate(-point.x, -point.y);
            ctx.globalAlpha *= 1 - X * 0.5;
          }
        }
        try {
          if (fight.look && fight.look.gfx === "hammer") {
            SWB.render.foeHammerTick(fight);
          }
        } catch (err) {
          SWB.engine.reportIncident("engine.frame.7", err);
        }
        if (X < 1 && alpha < 1) {
          SWB.duel.foeEntree(
            ctx,
            body2,
            emoteActive,
            () =>
              SWB.render.drawFoe(body2, emoteActive ? null : attackGlove, {
                alpha: 1 - alpha,
                glove: fight.look && fight.look.gloves && fight.look.gloves[0] === "#" ? fight.look.gloves : COLORS.red,
                flash: game.t < fight.foeFlash,
                open: game.t < fight.botOpen,
                later: later,
                rot: P + (over ? 0 : fight.fst.rot || 0),
                look: fight.look || (fight.key === "clone" ? (fight.ownLook ??= SWB.engine.look()) : null),
                emo: emoteActive,
                ko: over && S >= 1130 ? Math.max(0.01, clamp((S - 1130) / 350, 0, 1)) : 0,
              }),
            fight.look,
          );
        }
        if (alpha > 0) {
          const koSt =
            fight.koSt ||
            (fight.koSt = {
              ox: 0,
              oy: 0,
              sc: 1,
              sq: 0,
              hit: 0,
              hitDir: 0,
              stun: false,
              phys: newHairPhysics(),
              emo: null,
            });
          koSt.emo = emoteActive;
          const ae = (body2.fy - body2.hy) / 3.6;
          ctx.save();
          ctx.globalAlpha = alpha;
          SWB.catalog.drawFighter(
            ctx,
            koSt,
            { x: body2.x, y: body2.hy, u: ae, ground: body2.fy },
            fight.look ||
              fight.koLook ||
              (fight.koLook = SWB.engine.lookFrom({ gloves: "g-rouge", shorts: "s-rouge", face: "f-enerve" })),
            t,
            true,
          );
          ctx.restore();
        }
        if (emoteActive) {
          const { say } = SWB.emotes.emoteFrame(emoteActive.id, game.vt - emoteActive.t0) || {};
          SWB.emotes.drawEmoteText(ctx, emoteActive.id, body2.x, body2.hy - body2.u * 1.1, body2.u, 999, say);
          if (emoteActive.id === HEART.id && !over) SWB.emotes.foeHeart(ctx, body2, fight.look, emoteActive);
        }
        fight.koBody = null;
        if (over && S >= 1150) {
          const H = body2.fy - body2.hy;
          const ae = body2.x + (!reducedMotion && k?.sign === 1 ? 1 : -1) * Math.sin(1.58) * H;
          const ee = body2.fy - Math.cos(1.58) * H - body2.u * 0.1;
          fight.koBody = {
            x: (body2.x + ae) / 2,
            y: body2.fy - body2.u * 0.35,
            w: Math.abs(body2.x - ae) * 0.45,
            h: body2.u * 0.3,
          };
          if (fight.koDust !== null) {
            const re = fight.koDust / 600;
            ctx.fillStyle = `rgba(215,205,190,${(1 - re) * 0.55})`;
            for (let i = 0; i < 8; i++) {
              const x = lerp(body2.x, ae, i / 7) + (i % 2 ? 1 : -1) * re * body2.u * 0.4;
              ctx.beginPath();
              ctx.ellipse(
                x,
                body2.fy - body2.u * 0.1 - re * body2.u * 0.5,
                body2.u * (0.35 + re * 0.5),
                body2.u * (0.18 + re * 0.2),
                0,
                0,
                Math.PI * 2,
              );
              ctx.fill();
            }
          }
          if (S > 1400)
            for (let i = 0; i < 3; i++) {
              const fe = game.vt / 380 + (i * Math.PI * 2) / 3;
              SWB.render.star(
                ctx,
                ae + Math.cos(fe) * body2.u * 0.55,
                ee - body2.u * 0.55 + Math.sin(fe) * body2.u * 0.16,
                body2.u * 0.13,
                i % 2 ? "#fff6c2" : "#ffd43b",
                game.vt / 200 + i,
              );
            }
        }
        if (V) {
          ctx.restore();
        }
        if (attackGlove && (attackGlove.front || attackGlove.tp)) {
          list.push(attackGlove);
        }
        if (
          attackGlove &&
          !emoteActive &&
          bot.phase === "windup" &&
          hintsVisible() &&
          game.mode === "play" &&
          fight.started
        ) {
          later(() => {
            SWB.render.drawText(
              ATTACKS[bot.att].name,
              body2.x,
              body2.hy - body2.u * 1.1,
              Math.round(body2.u * 0.4),
              COLORS.gold,
            );
            SWB.render.drawText(
              ATTACKS[bot.att].hint,
              viewW / 2,
              viewH * 0.12,
              Math.min(30, viewW * 0.07),
              COLORS.text,
            );
          });
        }
        if (attackGlove && !emoteActive && fight.started) {
          later(() => SWB.ui.coachDraw(bot, viewH * 0.2));
        }
      } else if (game.game === "duel" && match && match.role === "atk" && game.mode !== "menu") {
        SWB.render.stepFoe(match.fst, match.oppStance, botFrame.u, t, false, null);
        const body = {
          stance: match.fst.pose,
          baseX: botFrame.x,
          u: botFrame.u * match.fst.sc,
          x: botFrame.x + match.fst.ox,
          fy: botFrame.fy,
          hip: botFrame.hip + match.fst.oy * 0.4,
          neck: botFrame.neck + match.fst.oy,
          hy: botFrame.hy + match.fst.oy,
        };
        SWB.render.drawFoe(body, null, {
          look: match.frontLook ?? (match.frontLook = SWB.engine.lookFrom({})),
          glove: COLORS.red,
          flash: game.t < (match.foeFlash || 0),
        });
        const myAtk = match.myAtk;
        if (myAtk && !match.live && game.t - myAtk.t0 < ONLINE_DUEL.wind) {
          later(() =>
            SWB.render.drawText(
              (myAtk.feint ? "FEINTE · " : "") + ATTACKS[myAtk.type].name + "…",
              viewW / 2,
              viewH * 0.12,
              Math.min(26, viewW * 0.06),
              myAtk.feint ? COLORS.muted : COLORS.gold,
            ),
          );
        } else {
          if (match.feintArmed) {
            later(() =>
              SWB.render.drawText("FEINTE ARMÉE", viewW / 2, viewH * 0.12, Math.min(26, viewW * 0.06), COLORS.muted),
            );
          }
        }
      } else {
        const urbanEventFrame =
          game.game === "ultimate" && game.mode !== "menu" ? SWB.combat.urbanEventFrame(botFrame) : null;
        const body2 = urbanEventFrame ? urbanEventFrame.main : botFrame;
        const attackGlove =
          game.mode !== "menu" && bot.att && ["windup", "strike", "follow"].includes(bot.phase)
            ? SWB.engine.attackGlove(
                playerGeometry,
                urbanEventFrame && urbanEventFrame.twinAtk ? urbanEventFrame.twin : body2,
                bot,
              )
            : null;
        if (game.foeEmo && game.mode === "play" && bot.att && ["windup", "strike", "follow"].includes(bot.phase)) {
          game.foeEmo = null;
        }
        {
          const emoteActive = game.mode !== "menu" ? SWB.emotes.emoteActive(game.foeEmo) : null;
          const foeLook = game.mode !== "menu" ? game.foeLook : null;
          const body = game.game === "ultimate" ? SWB.combat.urbanEnemyFrame(body2) : botFrame;
          const glove = foeLook && foeLook.gloves && foeLook.gloves[0] === "#" ? foeLook.gloves : COLORS.red;
          if (urbanEventFrame) {
            ctx.save();
            ctx.globalAlpha = 0.88;
            SWB.render.drawFoe(urbanEventFrame.twin, urbanEventFrame.twinAtk ? attackGlove : null, {
              glove: glove,
              look: foeLook,
            });
            ctx.restore();
          }
          SWB.duel.foeEntree(
            ctx,
            body,
            emoteActive,
            () =>
              SWB.render.drawFoe(
                body,
                emoteActive || (urbanEventFrame && urbanEventFrame.twinAtk) ? null : attackGlove,
                {
                  glove: glove,
                  look: foeLook,
                  emo: emoteActive,
                  flash: game.game === "ultimate" && game.t < (game.uBotFlash || 0),
                },
              ),
            foeLook,
          );
          if (game.game === "ultimate" && game.mode !== "menu") {
            try {
              SWB.combat.drawUrbanEventLabel(botFrame);
            } catch (err) {
              SWB.engine.reportIncident("engine.frame.8", err);
            }
            const body = urbanEventFrame && urbanEventFrame.twinAtk ? urbanEventFrame.twin : body2;
            game.uDarkG = [
              attackGlove
                ? { x: attackGlove.x, y: attackGlove.y, r: attackGlove.r }
                : { x: body.x - body.u * 0.45, y: body.hy + body.u * 0.35, r: body.u * 0.3 },
              { x: body.x + body.u * 0.45, y: body.hy + body.u * 0.35, r: body.u * 0.3 },
            ];
          }
          if (game.game === "ultimate" && game.mode !== "menu")
            try {
              SWB.combat.drawUrbanBoost(botFrame);
            } catch (err) {
              SWB.engine.reportIncident("engine.frame.9", err);
            }
        }
        if (attackGlove && (attackGlove.front || attackGlove.tp)) {
          list.push(attackGlove);
        }
        if (attackGlove && bot.phase === "windup" && hintsVisible() && game.mode === "play") {
          later(() => {
            SWB.render.drawText(
              ATTACKS[bot.att].name,
              botFrame.x,
              botFrame.hy - botFrame.u * 1,
              Math.round(botFrame.u * 0.42),
              COLORS.gold,
            );
            if (game.tuto) {
              SWB.ui.drawTutorialGesture(bot);
            } else {
              SWB.render.drawText(
                ATTACKS[bot.att].hint,
                viewW / 2,
                viewH * 0.12,
                Math.min(34, viewW * 0.075),
                COLORS.text,
                Math.min(1, (game.t - bot.start) / 120),
              );
            }
          });
        }
        if (attackGlove) {
          later(() => SWB.ui.coachDraw(bot));
        }
      }
    }
    SWB.render.stepStance(
      player,
      player.stance,
      playerGeometry.pu,
      game.game === "ultimate" && game.uiSeq
        ? t * 9
        : game.game === "ultimate" && (game.uUI > 0 || game.uUIret)
          ? t * 5
          : t,
    );
    player.hit = game.t < player.hitUntil ? (player.hitUntil - game.t) / 420 : 0;
    player.stun = game.mode === "play" && game.t < player.stunUntil;
    player.fake31 = false;
    player.punchReturn = false;
    player.punchK = 0;
    player.punchType = null;
    if (game.punch && game.t < game.punchUntil) {
      const g = (game.t - game.punch.t0) / (game.punch.d || 220);
      player.punchK = Math.sin(Math.min(1, g) * Math.PI);
      player.punchReturn = g > 0.5;
      player.punchType = game.punch.type || null;
      player.punchR = playerGeometry.bu * 0.5;
      if (game.punch.e) {
        const enemyFrame = SWB.combat.enemyFrame(playerGeometry, game.punch.e);
        player.punchTarget = { x: enemyFrame.x, y: enemyFrame.hy };
        player.punchSide = game.punch.side || (game.punch.e.xf < 0.5 ? -1 : 1);
        player.punchR = enemyFrame.u * 0.5;
      } else {
        const point = game.game === "ultimate" && game.uBotHead ? game.uBotHead : { x: viewW / 2, y: viewH * 0.48 };
        player.punchTarget = { x: point.x, y: point.y + (game.punch.type === "upper" ? playerGeometry.pu * 0.3 : 0) };
        player.punchSide = game.punch.side || 1;
      }
    }
    if (s && game.scythe) {
      const scytheState = SWB.combat.scytheState(playerGeometry, player, {
        x: playerGeometry.phx,
        y: playerGeometry.phy,
        u: playerGeometry.pu,
      });
      if (scytheState) {
        player.punchK = scytheState.arm;
        player.punchTarget = scytheState.grip;
        player.punchSide = scytheState.hand;
      } else {
        game.scythe = null;
      }
    }
    if (game.game === "vs" && game.vs && game.vs.my) {
      const g = game.vs.my;
      const b = game.t - g.t0;
      const botFrame = SWB.engine.botFrame(playerGeometry);
      player.punchSide = g.type === "hookL" || g.type === "jab" ? -1 : 1;
      if (g.tox == null) {
        g.tox = game.vs.fst.ox;
        g.toy = game.vs.fst.oy;
      }
      player.punchTarget = { x: botFrame.x + g.tox, y: botFrame.hy + g.toy };
      player.punchType = g.type;
      player.punchR = botFrame.u * 0.5;
      const v = g.w || BOT_STRIKE.wind;
      player.fake31 = !!g.feint;
      player.punchReturn = b >= v + BOT_STRIKE.strike;
      if (!player.hamA || player.hamA.m !== g || player.hamA.feint !== !!g.feint) {
        player.hamA = {
          m: g,
          type: g.type,
          t0: g.t0,
          w: v,
          sk: BOT_STRIKE.strike,
          fl: BOT_STRIKE.follow,
          feint: !!g.feint,
          v: g.feint ? 0 : (g.variant451 ?? SWB.wardrobe.chooseHammer(g.type)),
        };
      }
      player.hamA.tg = { x: player.punchTarget.x, y: player.punchTarget.y };
      if (g.feint) player.punchK = b < v ? Math.sin((b / v) * Math.PI) * 0.3 : 0;
      else if (b < v) player.punchK = (0.12 * b) / v;
      else if (b < v + BOT_STRIKE.strike) {
        const A = (b - v) / BOT_STRIKE.strike;
        player.punchK =
          0.12 +
          0.88 *
            (g.type === "jab"
              ? A * (1.46 - 0.46 * A)
              : g.type === "upper"
                ? A * (0.82 + 0.18 * A)
                : SWB.render.smoothPose(A));
      } else {
        if (b < v + BOT_STRIKE.strike + BOT_STRIKE.follow) {
          player.punchK = SWB.ui.returnLoan(
            (b - v - BOT_STRIKE.strike) / (game.vs.q?.length ? SWB.training.recoveryTime(game.vs) : BOT_STRIKE.follow),
            g.hold45 || 0,
          );
        }
      }
    }
    if (game.game === "duel" && net.match && net.match.myAtk && net.match.role === "atk") {
      const match = net.match;
      const myAtk = match.myAtk;
      const y = game.t - myAtk.t0;
      const botFrame = SWB.engine.botFrame(playerGeometry);
      player.fake31 = !!myAtk.feint;
      player.punchType = myAtk.type;
      player.punchReturn = y >= (match.live ? 0 : ONLINE_DUEL.wind) + ONLINE_DUEL.strike;
      player.punchSide = myAtk.type === "hookL" || myAtk.type === "jab" ? 1 : -1;
      player.punchTarget = { x: botFrame.x + match.fst.ox, y: botFrame.hy + match.fst.oy };
      if (match.live) {
        if (myAtk.feint) {
          player.punchK = y < 260 ? Math.sin((y / 260) * Math.PI) * 0.3 : 0;
        } else if (y < ONLINE_DUEL.strike) {
          player.punchK = y / ONLINE_DUEL.strike;
        } else {
          if (y < ONLINE_DUEL.strike + ONLINE_DUEL.follow) {
            player.punchK = 1 - (y - ONLINE_DUEL.strike) / ONLINE_DUEL.follow;
          }
        }
      } else if (myAtk.feint) {
        player.punchK = y < ONLINE_DUEL.wind ? Math.sin(Math.min(1, y / ONLINE_DUEL.wind) * Math.PI) * 0.25 : 0;
      } else if (y >= ONLINE_DUEL.wind && y < ONLINE_DUEL.wind + ONLINE_DUEL.strike) {
        player.punchK = (y - ONLINE_DUEL.wind) / ONLINE_DUEL.strike;
      } else {
        if (
          y >= ONLINE_DUEL.wind + ONLINE_DUEL.strike &&
          y < ONLINE_DUEL.wind + ONLINE_DUEL.strike + ONLINE_DUEL.follow
        ) {
          player.punchK = 1 - (y - ONLINE_DUEL.wind - ONLINE_DUEL.strike) / ONLINE_DUEL.follow;
        }
      }
    }
    const look =
      game.game === "vs" && game.vs && game.vs.career && game.mode !== "menu"
        ? SWB.engine.lookFrom({})
        : SWB.engine.look();
    const body = { x: playerGeometry.phx, y: playerGeometry.phy, u: playerGeometry.pu, ground: viewH };
    SWB.wardrobe.extraHammer(player, look);
    SWB.progress.hammerStrategy(player, look);
    if (
      game.game === "duel" &&
      look.gfx === "farceur" &&
      player.punchK > 0 &&
      (player.punchType === "hookL" || player.punchType === "hookR")
    ) {
      player.punchSide = player.punchType === "hookL" ? -1 : 1;
    }
    game.ghostHist = game.ghostHist || [];
    game.ghostHist.push({ ox: player.ox, oy: player.oy, sc: player.sc, sq: player.sq });
    if (game.ghostHist.length > 16) {
      game.ghostHist.shift();
    }
    if (save.settings.blur !== "off" && detail().blur && game.mode !== "menu") {
      const merged = Object.assign({}, look, { trail: null, aura: null, gglow: false, hglow: false });
      const ghostHist = game.ghostHist;
      const uUIret = game.game === "ultimate" && (game.uUI > 0 || game.uUIret || !!game.uiSeq);
      const flowActive2 = flowActive() || uUIret;
      const A = uUIret ? 6 : flowActive2 ? 5 : 3;
      const S = uUIret ? 2 : flowActive2 ? 3 : 2;
      const list = [];
      for (let x = A; x >= 1; x--) {
        const k = ghostHist[ghostHist.length - 1 - x * S];
        if (k) {
          if (!(Math.hypot(k.ox - player.ox, k.oy - player.oy) < playerGeometry.pu * 0.22)) {
            list.push({
              f: Object.assign({}, k, {
                hit: 0,
                hitDir: 0,
                stun: false,
                punchK: 0,
                phys: Object.assign({}, player.phys),
                twin: player,
              }),
              a: (uUIret ? 0.3 : flowActive2 ? 0.2 : 0.15) + 0.06 * (A - x),
            });
          }
        }
      }
      if (list.length) {
        if (detail().blur > 1) {
          const aura = look.aura && look.aura.style === "void";
          const ghostLayer = SWB.render.ghostLayer();
          const pen = ghostLayer.c;
          const R = ghostLayer.k;
          const matrix = ctx.getTransform();
          pen.setTransform(1, 0, 0, 1, 0, 0);
          pen.globalCompositeOperation = "source-over";
          pen.globalAlpha = 1;
          pen.clearRect(0, 0, ghostLayer.cv.width, ghostLayer.cv.height);
          pen.setTransform(matrix.a * R, matrix.b * R, matrix.c * R, matrix.d * R, matrix.e * R, matrix.f * R);
          for (const E of list) {
            pen.globalAlpha = Math.min(1, E.a * 3);
            SWB.catalog.drawFighter(pen, E.f, body, merged, 0);
          }
          pen.setTransform(1, 0, 0, 1, 0, 0);
          pen.globalAlpha = 1;
          pen.globalCompositeOperation = "source-in";
          pen.fillStyle = aura ? "rgb(4,4,10)" : "#bfe9ff";
          pen.fillRect(0, 0, ghostLayer.cv.width, ghostLayer.cv.height);
          ctx.save();
          ctx.setTransform(1, 0, 0, 1, 0, 0);
          ctx.imageSmoothingEnabled = true;
          ctx.globalAlpha = aura ? 0.55 : flowActive2 ? 0.5 : 0.3;
          ctx.globalCompositeOperation = aura ? "source-over" : "lighter";
          ctx.drawImage(ghostLayer.cv, 0, 0, ringCanvas.width, ringCanvas.height);
          ctx.restore();
        }
        for (const E of list) {
          ctx.save();
          ctx.globalAlpha = E.a;
          SWB.catalog.drawFighter(ctx, E.f, body, merged, 0);
          ctx.restore();
        }
      }
    }
    if (game.game === "vs" && game.vs && hasRageAura(look))
      try {
        SWB.emotes.drawNefarious(playerGeometry, player, body, look);
      } catch (err) {
        SWB.engine.reportIncident("engine.frame.10", err);
      }
    {
      const g = game.pKoAt && game.mode === "over" ? game.vt - game.pKoAt : -1;
      player.trip = g >= 0 && g < 650 && !reducedMotion ? SWB.render.stumble(g, game.vs?.lastBlow) : null;
      if (player.trip) {
        player.ox = player.trip.lean * body.u;
        player.oy = player.trip.bend * body.u;
      }
      if (g >= 0) {
        const y =
          g < 650
            ? player.trip?.angle || 0
            : g < 1100
              ? Math.pow((g - 650) / 450, 2) * 1.05
              : 1.05 - Math.sin(Math.min(1, (g - 1100) / 260) * Math.PI) * 0.07 * Math.max(0, 1 - (g - 1100) / 520);
        const x2 = body.x + player.ox * 0.3;
        const y2 = viewH + body.u * 0.5;
        if (g >= 1100 && g < 1140 && !reducedMotion) {
          game.shake = Math.max(game.shake || 0, 9);
        }
        const koCam = game.koCam || 0;
        player.sq = Math.max(player.sq || 0, Math.min(0.6, (g / 650) * 0.6));
        const P = body.x + player.ox - x2;
        const x = body.y + player.oy - y2;
        const k = Math.cos(-y);
        const L = Math.sin(-y);
        const R = x2 + P * k - x * L;
        const I = y2 + P * L + x * k;
        const E = 1 - 0.12 * koCam;
        const D = 0;
        const y3 = Math.min(1, Math.max(0, (g - 1100) / 260)) * body.u * 0.25;
        ctx.save();
        if (koCam > 0) {
          ctx.setTransform(game.koM0);
        }
        ctx.translate(0, y3);
        ctx.translate(x2, y2);
        ctx.rotate(-y);
        ctx.translate(-x2, -y2);
        SWB.catalog.drawFighter(ctx, player, body, look, t);
        ctx.restore();
        game.koHead = {
          x: R + D,
          y: I + y3 - body.u * 0.1,
          body: { x: (R + x2) / 2, y: (I + Math.min(y2, viewH)) / 2 + y3 },
        };
        if (koCam > 0) {
          ctx.save();
          ctx.setTransform(game.koM0);
          const $ = R + D;
          const G = I + y3;
          for (let i = 0; i < 3; i++) {
            const V = game.vt / 420 + (i * Math.PI * 2) / 3;
            ctx.globalAlpha = koCam;
            SWB.render.star(
              ctx,
              $ + Math.cos(V) * body.u * 0.75,
              G - body.u * 0.7 + Math.sin(V) * body.u * 0.22,
              body.u * 0.15,
              i % 2 ? "#fff6c2" : "#ffd43b",
              game.vt / 200 + i,
            );
          }
          ctx.restore();
        }
        if (koCam > 0) {
          ctx.save();
          ctx.setTransform(game.koM0);
          const gradient = ctx.createRadialGradient(
            viewW / 2,
            viewH * 0.42,
            Math.min(viewW, viewH) * 0.25,
            viewW / 2,
            viewH * 0.42,
            Math.max(viewW, viewH) * 0.75,
          );
          gradient.addColorStop(0, "rgba(0,0,0,0)");
          gradient.addColorStop(1, `rgba(0,0,0,${0.55 * koCam})`);
          ctx.fillStyle = gradient;
          ctx.fillRect(0, 0, viewW, viewH);
          ctx.restore();
        }
      } else if (SWB.emotes.stripOnStage()) {
        /* il est devant le perdant : les tomates passent derrière lui */
        SWB.render.drawTomatoes();
        SWB.emotes.drawStripStage(player, body, look, t);
      } else if (SWB.chests.verdictActive())
        try {
          SWB.chests.drawVerdictPlayer(playerGeometry, player, body, look, t);
        } catch {
          SWB.catalog.drawFighter(ctx, player, body, look, t);
        }
      else {
        if (game.game === "ultimate" && (game.uUI > 0 || game.uiSeq))
          try {
            ctx.save();
            ctx.globalAlpha = 0.2;
            SWB.render.drawAura(
              ctx,
              "#e6efff",
              body.x + player.ox,
              body.y + player.oy - body.u * 2.6,
              viewH,
              body.u * 1.3,
              game.vt,
            );
            ctx.restore();
          } catch (err) {
            SWB.engine.reportIncident("engine.frame.11", err);
          }
        SWB.catalog.drawFighter(ctx, player, body, look, t);
        try {
          SWB.combat.drawGuard(ctx, body, player);
          SWB.combat.drawBotGuard(ctx);
        } catch (err) {
          SWB.engine.reportIncident("engine.frame.12", err);
        }
      }
    }
    if (s && game.scythe)
      try {
        SWB.combat.drawScytheSwing(ctx, playerGeometry, player, body);
      } catch (err) {
        SWB.engine.reportIncident("engine.frame.13", err);
      }
    if (game.premFx) {
      SWB.render.drawPremiumSignature(ctx, body.x + player.ox, body.y + player.oy + body.u * 0.6, body.u);
    }
    for (let g of list)
      if (!g.hide31) {
        if (g.tp) {
          hemoGlovePass = g.tp.hemo;
          try {
            SWB.render.drawPortal(ctx, g.tp.pB, g.tp.dB, g.tp.pu * 1.5, g.tp.openB, game.vt, 1);
          } catch (err) {
            SWB.engine.reportIncident("engine.frame.14", err);
          }
          hemoGlovePass = false;
        }
        if (g.front !== false) {
          if (g.ham)
            try {
              ctx.save();
              ctx.globalAlpha = g.alpha ?? 1;
              const b = g.r * 1.55;
              SWB.render.poseArc(ctx, g, g.ham.ang, b, g.ham.k, g.side);
              SWB.render.drawHammer(ctx, g.x, g.y, g.ham.ang, b, game.vt);
              if (g.ham.two) {
                const y = g.x - Math.cos(g.ham.ang) * b * 0.24;
                const v = g.y - Math.sin(g.ham.ang) * b * 0.24;
                SWB.render.drawPlayerGlove(
                  ctx,
                  y,
                  v,
                  g.r * 0.9,
                  (game.vs && game.vs.look) || game.foeLook || { gloves: COLORS.red, box: true },
                  game.vt,
                  -1,
                  Math.PI / 2,
                  true,
                );
              }
              if (g.ham.pom) {
                const ratio = clamp(g.ham.k * 1.4 - 0.4, 0, 1);
                ctx.strokeStyle = "#ff2a3a";
                ctx.shadowColor = "#ff1a2a";
                ctx.shadowBlur = g.r * 0.6;
                ctx.lineWidth = Math.max(1.5, g.r * 0.12);
                ctx.globalAlpha *= ratio;
                for (let i = 0; i < 6; i++) {
                  const A = (i * Math.PI) / 3 + 0.3;
                  ctx.beginPath();
                  ctx.moveTo(g.x + Math.cos(A) * g.r * 1.15, g.y + Math.sin(A) * g.r * 1.15);
                  ctx.lineTo(
                    g.x + Math.cos(A) * g.r * (1.4 + 0.5 * ratio),
                    g.y + Math.sin(A) * g.r * (1.4 + 0.5 * ratio),
                  );
                  ctx.stroke();
                }
              }
              ctx.restore();
            } catch (err) {
              SWB.engine.reportIncident("engine.frame.15", err);
            }
          if (s) {
            SWB.render.drawGlove(ctx, g.x, g.y, g.r, g.col2 || "#d9c3a8", 0, g.alpha ?? 1);
          } else {
            ctx.save();
            ctx.globalAlpha = g.alpha ?? 1;
            const foeLook = (game.vs && game.vs.look) || game.foeLook;
            SWB.render.gloveOn(
              ctx,
              foeLook && SWB.render.foeRig(foeLook),
              "fist",
              g.x,
              g.y,
              g.r,
              foeLook || { gloves: COLORS.red, box: true },
              g.tp ? g.side : 1,
              g.tp ? Math.atan2(g.tp.dB.y, g.tp.dB.x) : Math.PI / 2,
              { front: !g.tp },
            );
            ctx.restore();
          }
        }
      }
    if (game.game === "vs" && game.vs?.flying451) {
      const { a: hamA, hands: b, u: y } = game.vs.flying451;
      game.vs.flying451 = null;
      SWB.wardrobe.flyingHammer(ctx, { hamA: hamA }, b, 1, y, game.vt);
    }
    if (foePunchTrace) {
      try {
        const g = foePunchTrace;
        SWB.render.hammerFlight(ctx, g.p0, g.p1, g.ctrl, g.k, g.s0, g.s1, game.vt, g.spin);
        if (g.out && g.k > 0.82) {
          const b = (g.k - 0.82) / 0.18;
          ctx.save();
          ctx.globalAlpha = 0.22 * (1 - b);
          ctx.fillStyle = "#ff1a2a";
          ctx.fillRect(0, 0, viewW, viewH);
          ctx.restore();
        }
      } catch (err) {
        SWB.engine.reportIncident("engine.frame.16", err);
      }
      foePunchTrace = null;
    }
    if (game.game === "vs" && game.vs) {
      const g = body.x + player.ox;
      const b = body.y + player.oy;
      game.vs.zP = {
        hx: g,
        hy: b,
        r: body.u * 0.42,
        g: [
          [g - body.u * 0.55, b + body.u * 0.05],
          [g + body.u * 0.55, b + body.u * 0.05],
        ],
      };
    }
    if (strikeInk.length && game.mode !== "menu") {
      SWB.duel.feedbackInk(ctx);
    }
    if (game.uAdv && game.mode !== "menu")
      try {
        SWB.combat.drawUrbanBlackout();
      } catch (err) {
        SWB.engine.reportIncident("engine.frame.17", err);
      }
  }
  ctx.restore();
  try {
    if (!SWB.emotes.stripOnStage()) SWB.render.drawTomatoes();
  } catch (err) {
    SWB.engine.reportIncident("engine.frame.18", err);
  }
  if (game.flash > 0.02 && (save.settings.dflash === "off" || reducedMotion)) {
    game.flash = 0;
  }
  if (game.flash > 0.02) {
    ctx.fillStyle = `rgba(214,50,42,${game.flash * 0.35})`;
    ctx.fillRect(0, 0, viewW, viewH);
    game.flash *= 0.88;
  }
  if (SWB.chests.verdictActive())
    try {
      SWB.chests.drawVerdictFx();
    } catch (err) {
      SWB.engine.reportIncident("engine.frame.19", err);
    }
  if (flowActive2 || (game.flowUntil > performance.now() - 300 && game.mode === "play")) {
    const c = Math.max(0, game.flowUntil - performance.now());
    const h = Math.min(1, c / 300, (FLOW.dur - c) / 200);
    ctx.save();
    const gradient = ctx.createRadialGradient(
      viewW / 2,
      viewH * 0.55,
      Math.min(viewW, viewH) * 0.25,
      viewW / 2,
      viewH * 0.55,
      Math.max(viewW, viewH) * 0.75,
    );
    gradient.addColorStop(0, "rgba(60,200,255,0)");
    gradient.addColorStop(1, `rgba(60,200,255,${0.38 * h})`);
    ctx.fillStyle = gradient;
    ctx.fillRect(0, 0, viewW, viewH);
    ctx.restore();
    later(() => {
      ctx.globalAlpha = 0.85 * h;
      ctx.fillStyle = "rgba(13,20,36,0.7)";
      ctx.fillRect(viewW / 2 - 70, viewH - 26, 140, 14);
      ctx.fillStyle = "#7fe9ff";
      ctx.fillRect(viewW / 2 - 68, viewH - 24, (136 * c) / FLOW.dur, 10);
      ctx.globalAlpha = 1;
      SWB.render.drawText("FLOW", viewW / 2, viewH - 40, 18, "#7fe9ff", 0.9 * h);
    });
    ctx.save();
    ctx.globalAlpha = 0.35 * h;
    ctx.strokeStyle = "#bff4ff";
    ctx.lineWidth = 2;
    const now = performance.now();
    for (let i = 0; i < 18; i++) {
      const v = (i / 18) * Math.PI * 2 + now / 900;
      const A = Math.max(viewW, viewH) * (0.42 + 0.05 * Math.sin(now / 120 + i * 3));
      const S = A + Math.max(viewW, viewH) * 0.12;
      ctx.beginPath();
      ctx.moveTo(viewW / 2 + Math.cos(v) * A, viewH * 0.55 + Math.sin(v) * A * 0.8);
      ctx.lineTo(viewW / 2 + Math.cos(v) * S, viewH * 0.55 + Math.sin(v) * S * 0.8);
      ctx.stroke();
    }
    ctx.restore();
  }
  if (game.flowHitFx && performance.now() - game.flowHitFx.t0 < 380) {
    const c = (performance.now() - game.flowHitFx.t0) / 380;
    const flowHitFx = game.flowHitFx;
    ctx.save();
    ctx.globalCompositeOperation = "lighter";
    ctx.strokeStyle = `rgba(150,240,255,${0.9 * (1 - c)})`;
    ctx.lineWidth = 6 * (1 - c) + 1;
    ctx.beginPath();
    ctx.arc(flowHitFx.x, flowHitFx.y, 18 + c * 90, 0, Math.PI * 2);
    ctx.stroke();
    ctx.restore();
  }
  /* la photo pour le replay : le combat est dessiné, l'interface pas encore */
  if (recorder.rec && !game.cine?.texts && !document.body.classList.contains("cinemaShot")) {
    SWB.tools.recordShot(e);
  }
  for (const draw of labels.splice(0)) draw();
  try {
    SWB.duel.drawReport();
    SWB.duel.drawJudges();
  } catch (err) {
    SWB.engine.reportIncident("engine.frame.20", err);
  }
  if (game.dko && performance.now() - game.dko.t0 < 1400 && game.mode !== "menu") {
    const c = (performance.now() - game.dko.t0) / 1400;
    const h = c < 0.12 ? c / 0.12 : 1;
    const g = (c < 0.12 ? 1.6 - 0.6 * h : 1) * (1 + 0.04 * Math.sin(c * 40));
    const alpha = c < 0.75 ? 1 : 1 - (c - 0.75) / 0.25;
    ctx.save();
    ctx.globalAlpha = alpha;
    ctx.translate(viewW / 2, viewH * 0.38);
    ctx.scale(g, g);
    ctx.rotate(-0.06);
    const y = SWB.catalog.translate(MULTI_KO[game.dko.n] || game.dko.n + " K.O. D’UN COUP !");
    /* un titre plus long (quadruple) rétrécit pour tenir dans l'écran */
    let v = Math.min(64, viewW * 0.13);
    ctx.font = `400 ${v}px "Anton", Impact, sans-serif`;
    v *= Math.min(1, (viewW * 0.86) / ctx.measureText(y).width);
    ctx.font = `400 ${v}px "Anton", Impact, sans-serif`;
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.lineWidth = v * 0.16;
    ctx.strokeStyle = "#06121f";
    ctx.strokeText(y, 0, 0);
    const gradient = ctx.createLinearGradient(0, -v / 2, 0, v / 2);
    gradient.addColorStop(0, "#ffffff");
    gradient.addColorStop(0.5, "#7fe9ff");
    gradient.addColorStop(1, "#2a8cff");
    ctx.fillStyle = gradient;
    ctx.shadowColor = "#7fe9ff";
    ctx.shadowBlur = 24;
    ctx.fillText(y, 0, 0);
    ctx.shadowBlur = 0;
    ctx.font = `700 ${Math.round(v * 0.32)}px "Barlow Condensed", sans-serif`;
    ctx.fillStyle = "#ffd23f";
    ctx.fillText("+" + 250 * (game.dko.n - 1) + " · FLOW", 0, v * 0.7);
    ctx.restore();
    if (c < 0.25) {
      ctx.save();
      ctx.globalCompositeOperation = "lighter";
      ctx.fillStyle = `rgba(120,230,255,${0.25 * (1 - c / 0.25)})`;
      ctx.fillRect(0, 0, viewW, viewH);
      ctx.restore();
    }
  }
  game.fx = game.fx.filter((c) => game.vt - c.t0 < c.life);
  if (game.mode === "play" && !game.tuto) {
    SWB.ui.drawFeedbackStudio();
  }
  for (const c of game.fx) {
    if ((c.badge37 && game.mode === "play" && !game.tuto) || (save.settings.dtext === "off" && c.size < 40)) continue;
    const h = (game.vt - c.t0) / c.life;
    SWB.render.drawText(
      c.text,
      c.x,
      c.y - h * 30,
      c.size * (h < 0.12 ? 0.8 + h * 1.6 : 1),
      c.color,
      h > 0.7 ? (1 - h) / 0.3 : 1,
    );
  }
  if (game.game === "duel" && game.mode === "play") {
    SWB.render.drawDuelHud();
  }
  if (game.aca)
    try {
      SWB.training.drawAcademyHud();
    } catch (err) {
      SWB.engine.reportIncident("engine.frame.22", err);
    }
  if (game.dring && save.settings.dring !== "off" && game.vt - game.dring.t0 < 420) {
    const c = (game.vt - game.dring.t0) / 420;
    const h = game.dring.gr;
    const x = playerGeometry.phx + player.ox;
    const y = playerGeometry.phy + player.oy;
    ctx.save();
    ctx.globalAlpha = 1 - c;
    ctx.strokeStyle = h === "just" ? "#ff7a5f" : h === "perfect" ? COLORS.gold : "rgba(237,241,247,0.7)";
    ctx.lineWidth = h === "just" ? 5 : 3;
    ctx.beginPath();
    ctx.arc(x, y, playerGeometry.pu * (0.6 + c * 1.4), 0, Math.PI * 2);
    ctx.stroke();
    if (h === "just") {
      ctx.strokeStyle = "#ffffff";
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.arc(x, y, playerGeometry.pu * (0.4 + c * 2.2), 0, Math.PI * 2);
      ctx.stroke();
    }
    ctx.restore();
  }
  if (game.game === "vs" && game.mode === "play") SWB.duel.drawFightHud();
  else if (game.game === "vs" && game.vs && game.vs.sg && game.mode === "over" && byId("over").hidden)
    try {
      SWB.combat.drawSangsueChest(game.vs, true);
      /* le compteur du haut bascule aussi pendant la victoire */
      SWB.duel.drawTopBar(game.vs);
    } catch (err) {
      SWB.engine.reportIncident("engine.frame.21", err);
    }
  if (game.tuto && game.mode === "play") {
    SWB.training.drawTutorialGauge();
  }
  if (game.game === "urban" && game.boss && game.enemies[0] && game.mode !== "menu") {
    SWB.combat.drawBossBar(game.enemies[0]);
  }
  SWB.render.drawJoystick();
  SWB.emotes.rollCinematic(e);
  /* pendant un film d'emote, ou si l'on veut garder les textes : la photo se prend à la fin */
  if (recorder.rec && (game.cine?.texts || document.body.classList.contains("cinemaShot"))) {
    SWB.tools.recordShot(e);
  }
  if (!byId("shop").hidden) {
    SWB.render.drawPreview(t);
  }
  if (!byId("shop").hidden && shopTab === "pass") {
    SWB.render.drawPassHero(t);
  }
  if (passPlusReveal)
    try {
      SWB.render.drawPassPlusReveal(t);
    } catch (err) {
      console.error(err);
      SWB.render.passPlusRevealEnd();
    }
  if (obsidianReveal)
    try {
      SWB.render.drawObsidianReveal(t);
    } catch (err) {
      console.error(err);
      SWB.render.obsidianRevealEnd();
    }
  if (!byId("menu").hidden) {
    SWB.wardrobe.drawHero(t);
  }
  if (!byId("prep").hidden && !byId("prepPv").hidden) {
    SWB.wardrobe.drawPrepPreview(t);
  }
};

const coachSpeed = () => (game.mode === "play" && coachActive() && +save.settings.cSlow) || 1;

const hintsVisible = () =>
  game.tuto
    ? !!game.tuto.step.hints
    : coachHint("cHint")
      ? true
      : save.settings.dhint === "off" || game.boss || game.game === "vs" || game.game === "duel"
        ? false
        : game.game === "ultimate"
          ? game.streak < 6
          : game.game === "urban"
            ? game.wave <= 2
            : game.round <= 2;

const blackHolePull = (o) => clamp((o - BLACK_HOLE.suck) / (BLACK_HOLE.gone - BLACK_HOLE.suck), 0, 1);

const vortexZoom = (o) =>
  o < VORTEX_OPEN
    ? 0
    : o < VORTEX_OPEN + 700
      ? easeInOutQuad((o - VORTEX_OPEN) / 700)
      : o < VORTEX_CLOSE
        ? 1
        : Math.max(0, 1 - (o - VORTEX_CLOSE) / 450);

const vortexPull = (o) => clamp((o - VORTEX_PULL_START) / (VORTEX_PULL_END - VORTEX_PULL_START), 0, 1);
let foePunchTrace = null;
