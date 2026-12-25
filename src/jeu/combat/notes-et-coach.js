/* Note des esquives (juste, parfaite, normale, tôt) et conseils du coach */

SWB.ui.coachTip = function (att) {
  if (!(!coachHint("cTip") || !ATTACKS[att])) {
    SWB.ui.fx(
      `${SWB.catalog.translate(ATTACKS[att].name)} → ${SWB.catalog.translate(ATTACKS[att].hint).replace(/\s+/g, " ").trim()}`,
      viewW / 2,
      viewH * 0.31,
      "#7fe9ff",
      Math.min(22, viewW * 0.05),
      1700,
    );
  }
};

SWB.ui.coachGauge = function (wind, strike, s, y) {
  if (!coachHint("cGauge") || !wind) return;
  const a = wind + strike;
  const l = Math.min(viewW - 40, 300);
  const r = (viewW - l) / 2;
  const d = 12;
  const rank = game.game === "vs" && game.vs?.d.rank;
  const u = Math.max(
    0,
    a - (rank ? Math.max(DUEL_WINDOWS.earlyMin, strike + DUEL_WINDOWS.early * wind) : SWB.ui.earlyLead(strike, wind)),
  );
  const p = a - (rank ? DUEL_WINDOWS.perf + styleWindowBonus : strike + PERFECT_MARGIN);
  const c = a - (rank ? DUEL_WINDOWS.just : JUST_WINDOW);
  const h = (g) => r + l * clamp(g / a, 0, 1);
  ctx.save();
  ctx.fillStyle = "rgba(13,20,36,0.78)";
  ctx.fillRect(r - 6, y - 6, l + 12, d + 22);
  for (const [g, b, color] of [
    [0, u, "#5b6478"],
    [u, p, COLORS.blue],
    [p, c, COLORS.gold],
    [c, a, "#ff7a5f"],
  ]) {
    ctx.fillStyle = color;
    ctx.fillRect(h(g), y, h(b) - h(g), d);
  }
  ctx.font = '700 10px "Barlow Condensed", "Arial Narrow", sans-serif';
  ctx.fillStyle = COLORS.text;
  ctx.textAlign = "center";
  if (h(u) - r > 45) {
    ctx.fillText(SWB.catalog.translate("TROP TÔT"), (h(0) + h(u)) / 2, y + d + 10);
  }
  ctx.fillText(SWB.catalog.translate("NORMALE"), (h(u) + h(p)) / 2, y + d + 10);
  ctx.fillText(SWB.catalog.translate("PARFAITE"), (h(p) + h(c)) / 2, y + d + 10);
  ctx.fillStyle = "#ffffff";
  ctx.fillRect(h(s) - 1.5, y - 4, 3, d + 8);
  ctx.restore();
};

SWB.ui.coachDraw = function (attack, t) {
  if (!attack || game.mode !== "play" || !coachActive() || (attack.phase !== "windup" && attack.phase !== "strike"))
    return;
  const s = attack.phase === "windup" ? game.t - attack.start : (attack.wind || 0) + game.t - attack.start;
  if (attack.feint && coachHint("cFeint") && attack.phase === "windup") {
    SWB.render.drawText("FEINTE : NE BOUGE PAS", viewW / 2, viewH * 0.17, Math.min(24, viewW * 0.055), "#ff7a5f");
  } else {
    SWB.ui.coachGauge(attack.wind || attack.dur, attack.strike || 170, s, t || viewH * 0.17);
  }
};

SWB.ui.earlyLead = function (strike, wind) {
  return wind ? Math.max(450, strike + 0.7 * wind) : EARLY_LEAD;
};

SWB.ui.gradeFight = function (e, strike, wind) {
  return e <= DUEL_WINDOWS.just
    ? "just"
    : e <= DUEL_WINDOWS.perf + (typeof styleWindowBonus == "number" ? styleWindowBonus : 0)
      ? "perfect"
      : e <= Math.max(DUEL_WINDOWS.earlyMin, strike + DUEL_WINDOWS.early * (wind || 0))
        ? "normal"
        : "early";
};

SWB.ui.grade = function (e, strike, wind) {
  return e <= JUST_WINDOW
    ? "just"
    : e <= strike + PERFECT_MARGIN
      ? "perfect"
      : e <= SWB.ui.earlyLead(strike, wind)
        ? "normal"
        : "early";
};

SWB.ui.flowDodge = function () {
  if (game.game === "duel") return;
  const now = performance.now();
  const t = game.game === "urban";
  const need = t ? FLOW_DODGE.need : FLOW.need;
  const n = t ? FLOW_DODGE.window : FLOW.window;
  if (t && game.flowWave !== game.wave) {
    game.flowWave = game.wave;
    game.flowHits = [];
  }
  game.flowHits = (game.flowHits || []).filter((flowHit) => now - flowHit < n);
  game.flowHits.push(now);
  if (game.flowHits.length >= need && !(game.flowUntil > now)) {
    game.flowUntil = now + FLOW.dur;
    game.flowHits = [];
    game.flows = (game.flows || 0) + 1;
    SWB.ui.fx("FLOW", viewW / 2, viewH * 0.26, "#7fe9ff", 56, 1100);
    SWB.engine.tone(220, 0.6, "sine", 0.25, 110);
    SWB.engine.noise(0.5, 0.25, 600, 0.5);
    SWB.ui.unlock("flow1");
    if (game.flows >= 5) {
      SWB.ui.unlock("flow5");
    }
    SWB.progress.addDaily("flow");
  }
};

SWB.progress.coachStrategy = function (fight, t, s) {
  const myStats = fight.ps;
  const foeStats = fight.bs || {};
  const l = ATTACK_TYPES.slice().sort((r, d) => (foeStats.byHit?.[d] || 0) - (foeStats.byHit?.[r] || 0))[0];
  return myStats.repeatParry47 >= 3
    ? "Tu as rapproché " +
        myStats.repeatParry47 +
        " tentatives de parade. Alterne avec une esquive pour retrouver la fenêtre complète."
    : myStats.trapped >= 3
      ? myStats.trapped + " feintes subies. Attends que le gant reparte vers toi avant de bouger."
      : myStats.breaks
        ? "Ta garde a cédé. Sur le prochain direct, baisse-toi pour la laisser récupérer."
        : (foeStats.byHit?.[l] || 0) >= 15
          ? foeStats.byHit[l] +
            " PV perdus sur " +
            ATTACK_NAMES[l] +
            ". " +
            ATTACKS[l].hint.toLowerCase() +
            " au départ du coup."
          : t >= 6 && s / t < 0.45
            ? "Moins d’un coup sur deux touche. Provoque une esquive avec une feinte avant ton crochet."
            : s >= 3 && !myStats.comboFull
              ? "Après un direct réussi, enchaîne crochet puis uppercut pour tenter de le sonner."
              : myStats.comboFull
                ? "Tu as placé un combo complet. Sur la revanche, varie le premier coup pour rester imprévisible."
                : "Teste sa réaction avec un direct puis garde une barre pour esquiver la réponse.";
};

SWB.progress.fallStrategy = function (e) {
  return reducedMotion || e >= 1100 ? e : e < 410 ? e * 0.64 : 262.4 + ((e - 410) * 837.6) / 690;
};

SWB.progress.impactPulse = function (e, t, s) {
  if (!s || game.mode !== "play" || game.paused || game.tuto || game.free) return;
  const fight = game.game === "vs" ? game.vs : null;
  if (fight && (!fight.started || fight.over)) return;
  const ratio = clamp(1 - Math.min(game.hp / (fight?.pMax || 100), fight ? fight.botHp / fight.botMax : 1), 0, 1);
  const l =
    fight?.ghost === "demo:carmo"
      ? 6
      : game.game === "urban"
        ? game.boss
          ? 2
          : 1
        : game.game === "ultimate"
          ? 3
          : fight?.sg
            ? 4
            : fight?.ranked || fight?.online
              ? 5
              : 0;
  const r = [73.42, 55, 49, 82.41, 61.74, 65.41, 41.2][l];
  const d = [0.62, 0.47, 0.77, 0.39, 0.69, 0.52, 0.86][l] * (1 - 0.21 * ratio);
  e[t] *= 0.87 + 0.16 * ratio;
  if (e.crowd) {
    e.crowd *= 0.88 + 0.52 * ratio;
  }
  const currentTime = audioCtx.currentTime;
  if (currentTime < (SWB.progress.impactPulse.next || 0) && SWB.progress.impactPulse.kind === l) return;
  SWB.progress.impactPulse.next = currentTime + d;
  SWB.progress.impactPulse.kind = l;
  const u = (SWB.progress.impactPulse.tick = ((SWB.progress.impactPulse.tick || 0) + 1) % 8);
  if (fight && fight.pAtk.v < 1.6 && !fight.gasp46) {
    fight.gasp46 = true;
    SWB.engine.noise(0.19, 0.035, 850, 0.55);
  }
  if (fight && fight.pAtk.v > 3) {
    fight.gasp46 = false;
  }
  if (u % 2 && ratio < 0.62) return;
  const oscillator = audioCtx.createOscillator();
  const gain = audioCtx.createGain();
  oscillator.type = l === 2 || l === 6 ? "triangle" : "sine";
  const h = r * (u === 6 ? 1.5 : u % 2 ? 2 : 1);
  oscillator.frequency.setValueAtTime(h * (l === 1 ? 2 : 1.12), currentTime);
  oscillator.frequency.exponentialRampToValueAtTime(h, currentTime + 0.06);
  gain.gain.setValueAtTime(0.0001, currentTime);
  gain.gain.exponentialRampToValueAtTime(s * (0.029 + 0.019 * ratio), currentTime + 0.018);
  gain.gain.exponentialRampToValueAtTime(0.0001, currentTime + d * 0.88);
  oscillator.connect(gain).connect(SWB.engine.musicOutput());
  oscillator.start(currentTime);
  oscillator.stop(currentTime + d);
};

SWB.progress.hammerStrategy = function (player, look) {
  const hamA = player.hamA;
  if (!hamA || look.gfx !== "hammer" || game.mode !== "play" || game.paused) return;
  const n = game.t - hamA.t0;
  if (!(n < 0 || n > hamA.w + hamA.sk + hamA.fl)) {
    if (!hamA.cast46) {
      hamA.cast46 = true;
      SWB.engine.noise(0.11, 0.055, 1300, 0.9);
      SWB.engine.tone(215, 0.15, "triangle", 0.043, 71);
    }
    if (!hamA.ring46 && n >= hamA.w + hamA.sk) {
      hamA.ring46 = true;
      SWB.engine.tone(713, 0.17, "sine", 0.032, 561);
      SWB.engine.tone(1040, 0.1, "sine", 0.012, 885, 0.025);
    }
  }
};

SWB.progress.contactStrategy = function (att, t, s, n) {
  if (!soundOn || !audioCtx || (n && SWB.engine.musicDuck(0.09, 0.34, 0.65), t)) return;
  const a = { jab: 194, upper: 88, hookL: 124, hookR: 139 }[att] || 120;
  SWB.engine.tone(a * (s ? 0.82 : 1), att === "jab" ? 0.052 : 0.12, s ? "triangle" : "sine", 0.054, 42);
};

const coachActive = () =>
  save.settings.coach === "on" &&
  !game.tuto &&
  !game.free &&
  game.game !== "duel" &&
  !(game.game === "vs" && game.vs && (game.vs.online || game.vs.ranked));

const coachHint = (o) => coachActive() && save.settings[o] !== "off";
