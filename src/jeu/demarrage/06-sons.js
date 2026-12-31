/* Fabrique les bruitages */

const EMOTE_SOUNDS = {
  "en-h-mort": [
    [0, "bell", 0.75],
    [1100, "bell", 0.8],
    [2200, "bell", 0.9],
    [2700, "aura", 0.35],
  ],
  "e-h-hurlement": [
    [380, "growl", 0.8],
    [1220, "howl", 1],
    [1240, "aura", 0.45],
  ],
  "e-h-mortsonne": [
    [0, "bell", 0.75],
    [900, "bell", 0.8],
    [1800, "bell", 0.9],
    [2650, "imp_heavy", 0.55],
  ],
  "en-cadeau": [
    [1300, "imp_light", 0.5],
    [1320, "cheer", 0.25],
  ],
  "en-meteore": [
    [0, "fall", 0.9],
    [620, "crater", 1],
    [640, "imp_ko", 0.7],
    [700, "aura", 0.35],
  ],
  "en-roulade": [[1050, "imp_light", 0.4]],
  "en-clones": [
    [260, "fall", 0.45],
    [700, "launch", 0.35],
    [1600, "crater", 0.45],
    [3290, "aura", 0.75],
  ],
  "en-hero": [
    [0, "fall", 0.7],
    [345, "crater", 1],
    [2190, "aura", 1],
  ],
  "e-depart": [
    [1540, "aura", 0.95],
    [4050, "launch", 1],
    [4080, "crater", 0.75],
  ],
};

/* Mecca-2099 : ce que font ses poings et son bouclier */
const MEC_SOUNDS = {
  launch(gain) {
    SWB.engine.sweep(0.24, 0.3 * gain, 500, 3200, 1.1);
    SWB.engine.tone(190, 0.2, "sawtooth", 0.05 * gain, 60);
  },
  slam(gain) {
    SWB.engine.soundPlay("crater", { gain: 0.32 * gain, rate: 1.25 });
    SWB.engine.tone(82, 0.2, "sine", 0.28 * gain, 38);
  },
  dock(gain) {
    SWB.engine.tone(1500, 0.035, "square", 0.035 * gain, 620);
    SWB.engine.tone(420, 0.07, "triangle", 0.13 * gain, 210, 0.03);
    SWB.engine.noise(0.04, 0.12 * gain, 3200, 1.4);
  },
  shield(gain) {
    SWB.engine.sweep(0.18, 0.16 * gain, 900, 4200, 2.2);
    SWB.engine.tone(330, 0.16, "triangle", 0.09 * gain, 660, 0.04);
  },
};
SWB.engine.mecSound = function (name, gain = 1) {
  if (soundOn && audioCtx) MEC_SOUNDS[name](gain);
};

const SFX = {
  whoosh: () =>
    whooshBuffer
      ? SWB.engine.playSample(whooshBuffer, { rate: 1.18 + Math.random() * 0.1, gain: 0.85 })
      : SWB.engine.noise(0.18, 0.35, 1400, 0.8),
  move: (o) => {
    if (!audioCtx || !soundOn) return;
    const currentTime = audioCtx.currentTime;
    if (currentTime - (SFX._lm || 0) < 0.03) return;
    SFX._lm = currentTime;
    const flowActive2 = flowActive();
    const pan = o === "left" ? -0.7 : o === "right" ? 0.7 : 0;
    const n = 0.94 + Math.random() * 0.12;
    const a = flowActive2 ? 0.62 : 1;
    if (!whooshBuffer) {
      SWB.engine.sweep(0.2, 0.6, 600, 2600, 1.4, 0, pan);
      return;
    }
    if (o === "down") {
      SWB.engine.playSample(whooshBuffer, { rate: 0.8 * n * a, gain: 1.35, pan: pan });
      SWB.engine.tone(105, 0.09, "sine", 0.22, 70);
    } else if (o === "back") {
      SWB.engine.playSample(whooshReversed, { rate: 1.12 * n * a, gain: 1.15 });
      SWB.engine.playSample(whooshBuffer, { rate: 1.3 * n * a, gain: 0.55, delay: 0.07 });
    } else {
      SWB.engine.playSample(whooshBuffer, { rate: 1 * n * a, gain: 1.4, pan: pan });
    }
    if (flowActive2) {
      SWB.engine.playSample(whooshBuffer, { rate: 0.48, gain: 0.45, delay: 0.1, pan: -pan, lp: 2500 });
      SWB.engine.playSample(whooshBuffer, { rate: 0.42, gain: 0.25, delay: 0.22, pan: pan, lp: 1800 });
    }
  },
  dodge: (o) => {
    const stance = game.player.stance;
    const pan = stance === "left" ? 0.5 : stance === "right" ? -0.5 : 0;
    if (o === "early") {
      SWB.engine.tone(150, 0.08, "sine", 0.18, 110);
      return;
    }
    if (whooshBuffer) {
      SWB.engine.playSample(whooshBuffer, {
        rate: 0.7 + Math.random() * 0.06,
        gain: o === "normal" ? 0.6 : 0.8,
        pan: pan,
        lp: 5000,
      });
    } else {
      SWB.engine.sweep(0.22, 0.4, 700, 2800, 1.4, 0, pan);
    }
    if (o !== "normal") {
      if (o === "perfect") {
        SWB.engine.tone(1046, 0.18, "triangle", 0.14, null, 0.04);
        SWB.engine.tone(1568, 0.24, "triangle", 0.1, null, 0.09);
        return;
      }
      SWB.engine.tone(72, 0.38, "sine", 0.5, 38);
      SWB.engine.tone(2093, 0.55, "triangle", 0.13, 2637, 0.03);
      SWB.engine.tone(3136, 0.45, "sine", 0.06, null, 0.06);
      SWB.engine.sweep(0.55, 0.22, 6500, 1400, 3, 0.05, -pan);
      if (whooshReversed) {
        SWB.engine.playSample(whooshReversed, { rate: 1.5, gain: 0.6, delay: 0.02 });
      }
    }
  },
  perfect: () => {
    SWB.engine.noise(0.15, 0.3, 1800, 0.8);
    SWB.engine.tone(880, 0.12, "triangle", 0.12, 1320);
  },
  hit: () => {
    if (!SWB.engine.soundPlay("imp_taken", { gain: 0.95, rate: 0.95 + Math.random() * 0.1 })) {
      SWB.engine.tone(110, 0.28, "sine", 0.5, 45);
      SWB.engine.noise(0.12, 0.5, 300, 0.7);
    }
    if (SWB.engine.crowdOn() && Math.random() < 0.6) {
      SFX.crowd("ooh");
    }
  },
  punch: () => {
    const gloveSound = SWB.engine.gloveSound();
    if (gloveSound.ham) {
      SWB.engine.soundPlay("imp_heavy", { gain: 0.4, rate: 0.55 + Math.random() * 0.06 });
    }
    if (
      !SWB.engine.soundPlay(Math.random() < 0.5 ? "imp_light" : "imp_upper", {
        gain: 0.85 * gloveSound.g,
        rate: (0.92 + Math.random() * 0.16) * gloveSound.r,
        pan: (Math.random() - 0.5) * 0.4,
      })
    ) {
      SWB.engine.tone(160, 0.12, "sine", 0.45, 70);
      SWB.engine.noise(0.08, 0.5, 900, 1.2);
    }
  },
  crit: () => {
    SWB.engine.musicDuck(0.6, 0.08, 0.35);
    if (!SWB.engine.soundPlay("imp_heavy", { gain: 1, rate: 0.92 + Math.random() * 0.12 })) {
      SWB.engine.tone(200, 0.16, "sine", 0.5, 60);
      SWB.engine.noise(0.12, 0.6, 700, 1);
    }
    SWB.engine.tone(1200, 0.1, "square", 0.03, 1800, 0.03);
  },
  ko: () => {
    SWB.engine.musicDuck(0.35, 0.6, 1.2);
    if (!SWB.engine.soundPlay("imp_ko", { gain: 1 })) {
      SWB.engine.tone(90, 0.5, "sine", 0.5, 35);
      SWB.engine.noise(0.3, 0.4, 200, 0.6);
    }
    if (SWB.engine.crowdOn()) {
      SFX.crowd("cheer", 0.25);
    }
  },
  bell: () => {
    if (!SWB.engine.soundPlay("bell", { gain: 0.7 })) {
      SWB.engine.tone(1320, 1.1, "triangle", 0.18);
      SWB.engine.tone(1980, 0.6, "sine", 0.06);
    }
  },
  shield: () => {
    if (!SWB.engine.soundPlay("shield", { gain: 0.8 })) {
      SWB.engine.tone(1180, 0.5, "triangle", 0.15);
    }
  },
  crowd: (o, delay = 0) => {
    const t = (save.settings.cvol ?? 70) / 100;
    if (!t || !soundOn) return;
    const now = performance.now();
    if (!(now - (SFX._cr || 0) < 700)) {
      SFX._cr = now;
      SWB.engine.soundPlay(o, {
        gain: (o === "cheer" ? 0.75 : 0.6) * t,
        delay: delay,
        rate: 0.95 + Math.random() * 0.1,
      });
    }
  },
  ui: (o) => {
    if (!audioCtx || !soundOn) return;
    const currentTime = audioCtx.currentTime;
    if (!(currentTime - (SFX._ui || 0) < 0.04)) {
      SFX._ui = currentTime;
      if (o === "tab") {
        SWB.engine.tone(740, 0.05, "sine", 0.07, 980);
        SWB.engine.tone(1480, 0.04, "sine", 0.025, null, 0.02);
      } else if (o === "back") {
        SWB.engine.tone(620, 0.06, "sine", 0.07, 420);
      } else if (o === "equip") {
        SWB.engine.sweep(0.16, 0.12, 900, 4200, 1.6);
        SWB.engine.tone(1320, 0.1, "triangle", 0.05, null, 0.05);
      } else if (o === "err") {
        SWB.engine.tone(180, 0.12, "square", 0.035, 140);
      } else {
        SWB.engine.tone(1050, 0.035, "sine", 0.06, 820);
        SWB.engine.noise(0.012, 0.05, 4000, 1.5);
      }
    }
  },
  wave: () => [392, 523, 659].forEach((o, index) => SWB.engine.tone(o, 0.3, "sawtooth", 0.06, null, index * 0.1)),
  trap: () => {
    SWB.engine.tone(300, 0.12, "square", 0.06, 200);
    SWB.engine.tone(200, 0.25, "square", 0.06, 120, 0.12);
  },
  coin: () => {
    SWB.engine.tone(1568, 0.08, "square", 0.04);
    SWB.engine.tone(2093, 0.12, "square", 0.04, null, 0.07);
  },
  trophy: () =>
    [784, 988, 1175, 1568].forEach((o, index) => SWB.engine.tone(o, 0.25, "triangle", 0.12, null, index * 0.09)),
  buy: () => {
    SWB.engine.tone(660, 0.1, "triangle", 0.12);
    SWB.engine.tone(990, 0.18, "triangle", 0.12, null, 0.08);
  },
};

byId("mute").addEventListener("click", (event) => {
  soundOn = !soundOn;
  event.currentTarget.setAttribute("aria-pressed", soundOn);
  music.force = true;
});

byId("hudPause").onclick = () => byId("pauseBtn").click();

document.addEventListener(
  "click",
  (event) => {
    const target = event.target.closest("button, [role=tab], .item, .arena");
    if (!(
      !target ||
      target.disabled ||
      (game.mode === "play" && !target.closest(".overlay")) ||
      target.id === "mute" ||
      target.closest(".pad, #atkbar, #emoBar")
    )) {
      SFX.ui(
        target.matches("[role=tab], .shopnav button, #tabbar button, [data-vg], [data-cat], [data-view], [data-rot]")
          ? "tab"
          : target.matches('[data-go="menu"], .ghost[data-go]')
            ? "back"
            : target.matches("[data-id], [data-set], [data-arena]")
              ? "equip"
              : "tap",
      );
    }
  },
  true,
);
