/* Bruitages, musiques et ambiance du public */

SWB.engine.audio = function () {
  if (save.settings.mix === "off") {
    if (audioCtx) {
      try {
        audioCtx.close();
      } catch (err) {
        SWB.engine.reportIncident("engine.audio.1", err);
      }
      audioCtx = null;
    }
    try {
      if (navigator.audioSession) {
        navigator.audioSession.type = "ambient";
      }
    } catch (err) {
      SWB.engine.reportIncident("engine.audio.2", err);
    }
    return;
  }
  try {
    const type = save.settings.mix === "solo" ? "playback" : "ambient";
    if (navigator.audioSession && navigator.audioSession.type !== type) {
      navigator.audioSession.type = type;
    }
  } catch (err) {
    SWB.engine.reportIncident("engine.audio.3", err);
  }
  if (!audioCtx)
    try {
      audioCtx = new (window.AudioContext || window.webkitAudioContext)();
      soundBus = null;
      compressor = null;
      whooshBuffer = null;
      whooshReversed = null;
      whooshLoading = false;
    } catch {
      audioCtx = null;
    }
  if (audioCtx && audioCtx.state !== "running") {
    const e = audioCtx;
    try {
      const t = e.resume();
      if (t && t.catch) {
        t.catch((err) => SWB.engine.reportIncident("P5062", err));
      }
    } catch (err) {
      SWB.engine.reportIncident("engine.audio.4", err);
    }
    clearTimeout(audioResumeTimer);
    audioResumeTimer = setTimeout(() => {
      if (audioCtx === e && e.state === "suspended" && document.visibilityState === "visible") {
        try {
          e.close();
        } catch (err) {
          SWB.engine.reportIncident("engine.audio.5", err);
        }
        audioCtx = null;
      }
    }, 500);
  }
  if (audioCtx) {
    SWB.engine.loadDodge();
    SWB.engine.soundLoad();
  }
};

SWB.engine.tone = function (e, t, type = "sine", n = 0.2, a, l = 0) {
  if (!(!audioCtx || !soundOn || audioCtx.state === "closed"))
    try {
      const oscillator = audioCtx.createOscillator();
      const gain = audioCtx.createGain();
      const f = audioCtx.currentTime + l;
      oscillator.type = type;
      oscillator.frequency.setValueAtTime(e, f);
      if (a) {
        oscillator.frequency.exponentialRampToValueAtTime(a, f + t);
      }
      gain.gain.setValueAtTime(n, f);
      gain.gain.exponentialRampToValueAtTime(0.0001, f + t);
      oscillator.connect(gain).connect(SWB.engine.soundOutput());
      oscillator.start(f);
      oscillator.stop(f + t + 0.02);
    } catch (err) {
      SWB.engine.reportIncident("engine.tone.1", err);
    }
};

SWB.engine.loadDodge = function () {
  if (!(!audioCtx || whooshBuffer || whooshLoading)) {
    whooshLoading = true;
    try {
      const atob2 = atob(WHOOSH_WAV_BASE64);
      const t = new Uint8Array(atob2.length);
      for (let i = 0; i < atob2.length; i++) t[i] = atob2.charCodeAt(i);
      const s = (a) => {
        whooshBuffer = a;
        whooshReversed = audioCtx.createBuffer(a.numberOfChannels, a.length, a.sampleRate);
        for (let i = 0; i < a.numberOfChannels; i++) {
          const samples = a.getChannelData(i);
          const samples2 = whooshReversed.getChannelData(i);
          for (let i = 0; i < samples.length; i++) samples2[i] = samples[samples.length - 1 - i];
        }
      };
      const n = audioCtx.decodeAudioData(t.buffer, s, () => {
        whooshLoading = false;
      });
      if (n && n.catch) {
        n.catch(() => {
          whooshLoading = false;
        });
      }
    } catch {
      whooshLoading = false;
    }
  }
};

SWB.engine.soundBytes = function (e) {
  if (window.SND_B64 && window.SND_B64[e]) {
    const atob2 = atob(window.SND_B64[e]);
    const s = new Uint8Array(atob2.length);
    for (let i = 0; i < atob2.length; i++) s[i] = atob2.charCodeAt(i);
    return Promise.resolve(s.buffer);
  }
  return window.SND_URL
    ? fetch(window.SND_URL + e + ".mp3").then((t) => {
        if (!t.ok) throw new Error("son " + e + " " + t.status);
        return t.arrayBuffer();
      })
    : Promise.reject(new Error("aucun son"));
};

SWB.engine.soundNeed = function (e) {
  if (!audioCtx || soundBuffers[e] || soundLoading[e] || !(window.SND_B64 || window.SND_URL)) return;
  soundLoading[e] = 1;
  const t = audioCtx;
  const s = (a) => {
    if (audioCtx === t) {
      soundBuffers[e] = a;
    }
    soundLoading[e] = 0;
    music.force = true;
  };
  const n = (err) => {
    soundLoading[e] = 0;
    if (err) {
      SWB.engine.reportIncident("sndNeed", err);
    }
  };
  setTimeout(
    () =>
      SWB.engine
        .soundBytes(e)
        .then((a) => {
          const l = audioCtx.decodeAudioData(a, s, () => n());
          if (l && l.catch) {
            l.catch(() => n());
          }
        })
        .catch(n),
    0,
  );
};

SWB.engine.soundLoad = function () {
  if (!audioCtx || soundsRequested || !(window.SND_B64 || window.SND_URL)) return;
  soundsRequested = true;
  const e = [
    "imp_light",
    "imp_heavy",
    "imp_upper",
    "imp_taken",
    "imp_ko",
    "cheer",
    "ooh",
    "crowd",
    "bell",
    "shield",
    "crater",
    "aura",
    "fall",
    "launch",
  ];
  const t = audioCtx;
  let s = 0;
  const n = () => {
    if (audioCtx !== t) return;
    if (s >= e.length) {
      /* la musique du duel aussi, au calme : la préparer au gong faisait sauter des images */
      SWB.engine.soundNeed("mus_fight");
      return;
    }
    const a = e[s++];
    if (soundBuffers[a]) {
      n();
      return;
    }
    const l = (d) => {
      if (audioCtx === t) {
        soundBuffers[a] = d;
      }
      setTimeout(n, 0);
    };
    const r = () => setTimeout(n, 0);
    SWB.engine
      .soundBytes(a)
      .then((d) => {
        const f = audioCtx.decodeAudioData(d, l, r);
        if (f && f.catch) {
          f.catch(r);
        }
      })
      .catch(r);
  };
  n();
};

SWB.engine.emoteSound = function (pen, emoteActive, ms0, phys) {
  const emoteSound = EMOTE_SOUNDS[emoteActive.id];
  if (!emoteSound || !(pen === ctx || (typeof previewCtx < "u" && pen === previewCtx))) return;
  let l = emoteSoundCursor.get(phys);
  for (
    (!l || l.id !== emoteActive.id || l.t0 !== emoteActive.t0) &&
    ((l = { id: emoteActive.id, t0: emoteActive.t0, i: 0 }), emoteSoundCursor.set(phys, l));
    l.i < emoteSound.length && ms0 >= emoteSound[l.i][0];
  ) {
    const [r, d, f] = emoteSound[l.i++];
    if (ms0 - r < 400) {
      SWB.engine.soundPlay(d, { gain: f * (pen === ctx ? 1 : 0.6) });
    }
    if (d === "crater" && pen === ctx && !reducedMotion) {
      game.shake = Math.max(game.shake || 0, 16);
    }
  }
};

SWB.engine.soundPlay = function (e, sound = {}) {
  if (e === "alarm") {
    SWB.engine.alarmSound(sound.gain == null ? 1 : sound.gain);
    return true;
  }
  if (e === "riffle") {
    SWB.engine.riffleSound(sound.gain == null ? 1 : sound.gain);
    return true;
  }
  if (e === "rip") {
    SWB.engine.ripSound(sound.gain == null ? 1 : sound.gain);
    return true;
  }
  if (SWB.engine.toonSound(e, sound.gain)) return true;
  if (/^laugh\d$/.test(e)) {
    SWB.engine.laughSound(+e.slice(5) / 6, sound.gain == null ? 1 : sound.gain);
    return true;
  }
  if (e === "howl" || e === "growl") {
    SWB.engine.wolfSound(e, sound.gain == null ? 1 : sound.gain);
    return true;
  }
  const soundBuffer = soundBuffers[e];
  return soundBuffer ? (SWB.engine.playSample(soundBuffer, Object.assign({ raw: true }, sound)), true) : false;
};

SWB.engine.alarmSound = function (e) {
  if (!(!audioCtx || !soundOn || audioCtx.state === "closed"))
    try {
      const currentTime = audioCtx.currentTime;
      const soundOutput = SWB.engine.soundOutput();
      for (let i = 0; i < 8; i++) {
        const a = currentTime + Math.floor(i / 2) * 0.22 + (i % 2) * 0.08;
        const oscillator = audioCtx.createOscillator();
        const gain = audioCtx.createGain();
        oscillator.type = "square";
        oscillator.frequency.value = 2350;
        gain.gain.setValueAtTime(0, a);
        gain.gain.linearRampToValueAtTime(0.06 * e, a + 0.005);
        gain.gain.setValueAtTime(0.06 * e, a + 0.05);
        gain.gain.linearRampToValueAtTime(0, a + 0.06);
        oscillator.connect(gain).connect(soundOutput);
        oscillator.start(a);
        oscillator.stop(a + 0.07);
      }
    } catch (err) {
      SWB.engine.reportIncident("engine.alarmSound.1", err);
    }
};

/* un tissu qu'on déchire : des centaines de petits claquements, de plus en plus aigus */
SWB.engine.ripSound = function (loud) {
  if (!audioCtx || !soundOn || audioCtx.state === "closed") return;
  try {
    const now = audioCtx.currentTime;
    const rate = audioCtx.sampleRate;
    const count = Math.round(rate * 0.42);
    const buffer = audioCtx.createBuffer(1, count, rate);
    const samples = buffer.getChannelData(0);
    let snap = 0;
    for (let i = 0; i < count; i++) {
      const at = i / count;
      if (Math.random() < 0.006 + 0.03 * at) snap = 0.5 + Math.random() * 0.5;
      snap *= 0.992;
      samples[i] = (Math.random() * 2 - 1) * (0.22 + snap) * Math.min(1, at * 12) * (1 - at) ** 0.7;
    }
    const source = audioCtx.createBufferSource();
    const filter = audioCtx.createBiquadFilter();
    const gain = audioCtx.createGain();
    source.buffer = buffer;
    filter.type = "bandpass";
    filter.Q.value = 0.8;
    filter.frequency.setValueAtTime(1300, now);
    filter.frequency.linearRampToValueAtTime(3600, now + 0.4);
    gain.gain.value = 0.5 * loud;
    source.connect(filter).connect(gain).connect(SWB.engine.soundOutput());
    source.start(now);
  } catch (err) {
    SWB.engine.reportIncident("engine.ripSound.1", err);
  }
};

SWB.engine.riffleSound = function (e) {
  if (!(!audioCtx || !soundOn || audioCtx.state === "closed"))
    try {
      const currentTime = audioCtx.currentTime;
      const soundOutput = SWB.engine.soundOutput();
      const n = Math.round(audioCtx.sampleRate * 0.03);
      const buffer = audioCtx.createBuffer(1, n, audioCtx.sampleRate);
      const samples = buffer.getChannelData(0);
      for (let i = 0; i < n; i++) samples[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / n, 3);
      for (let i = 0; i < 46; i++) {
        const d = currentTime + 1.45 * Math.pow(i / 46, 1.15) + Math.random() * 0.012;
        const source = audioCtx.createBufferSource();
        const filter = audioCtx.createBiquadFilter();
        const gain = audioCtx.createGain();
        source.buffer = buffer;
        filter.type = "bandpass";
        filter.frequency.value = 1800 + Math.random() * 2200;
        filter.Q.value = 1.2;
        gain.gain.value = (0.05 + 0.05 * Math.random()) * e * (0.6 + (i / 46) * 0.6);
        source.connect(filter).connect(gain).connect(soundOutput);
        source.start(d);
      }
    } catch (err) {
      SWB.engine.reportIncident("engine.riffleSound.1", err);
    }
};

SWB.engine.laughSound = function (e, t) {
  if (!(!audioCtx || !soundOn || audioCtx.state === "closed"))
    try {
      const currentTime = audioCtx.currentTime;
      const soundOutput = SWB.engine.soundOutput();
      const gain = audioCtx.createGain();
      gain.gain.value = 1;
      gain.connect(soundOutput);
      if (e > 0.45) {
        const f = audioCtx.createDelay(1);
        const gain2 = audioCtx.createGain();
        const gain3 = audioCtx.createGain();
        f.delayTime.value = 0.19;
        gain2.gain.value = 0.28 + e * 0.12;
        gain3.gain.value = 0.4;
        gain.connect(f);
        f.connect(gain2).connect(f);
        f.connect(gain3).connect(soundOutput);
        setTimeout(() => {
          try {
            gain2.gain.value = 0;
          } catch (err) {
            SWB.engine.reportIncident("engine.laughSound.1", err);
          }
        }, 3000);
      }
      const l = 2 + Math.round(e * 7);
      const r = 0.15 - e * 0.06;
      const d = 150 + e * 120;
      for (let i = 0; i < l; i++) {
        const u = currentTime + i * r;
        const p = d * (1 + 0.12 * Math.sin(i * 1.9)) * (i === l - 1 && e > 0.8 ? 1.25 : 1);
        const c = 0.085 + e * 0.02;
        const oscillator = audioCtx.createOscillator();
        const filter = audioCtx.createBiquadFilter();
        const gain2 = audioCtx.createGain();
        oscillator.type = "sawtooth";
        oscillator.frequency.setValueAtTime(p * 1.08, u);
        oscillator.frequency.exponentialRampToValueAtTime(p * 0.82, u + c);
        filter.type = "bandpass";
        filter.frequency.value = 850 + e * 450;
        filter.Q.value = 1.6;
        gain2.gain.setValueAtTime(0.0001, u);
        gain2.gain.exponentialRampToValueAtTime((0.09 + e * 0.05) * t, u + 0.012);
        gain2.gain.exponentialRampToValueAtTime(0.0001, u + c);
        oscillator.connect(filter).connect(gain2).connect(gain);
        oscillator.start(u);
        oscillator.stop(u + c + 0.02);
      }
    } catch (err) {
      SWB.engine.reportIncident("engine.laughSound.2", err);
    }
};

SWB.engine.wolfSound = function (e, t) {
  if (!(!audioCtx || !soundOn || audioCtx.state === "closed"))
    try {
      const currentTime = audioCtx.currentTime;
      const soundOutput = SWB.engine.soundOutput();
      const gain = audioCtx.createGain();
      const filter = audioCtx.createBiquadFilter();
      filter.type = "lowpass";
      gain.connect(soundOutput);
      if (e === "growl") {
        const oscillator = audioCtx.createOscillator();
        const oscillator2 = audioCtx.createOscillator();
        const gain2 = audioCtx.createGain();
        oscillator.type = "sawtooth";
        oscillator.frequency.setValueAtTime(82, currentTime);
        oscillator.frequency.linearRampToValueAtTime(70, currentTime + 0.75);
        oscillator2.frequency.value = 26;
        gain2.gain.value = 0.5;
        oscillator2.connect(gain2).connect(gain.gain);
        filter.frequency.value = 420;
        filter.Q.value = 4;
        oscillator.connect(filter).connect(gain);
        gain.gain.setValueAtTime(0.0001, currentTime);
        gain.gain.linearRampToValueAtTime(0.16 * t, currentTime + 0.08);
        gain.gain.setValueAtTime(0.16 * t, currentTime + 0.6);
        gain.gain.exponentialRampToValueAtTime(0.0001, currentTime + 0.85);
        oscillator.start(currentTime);
        oscillator2.start(currentTime);
        oscillator.stop(currentTime + 0.9);
        oscillator2.stop(currentTime + 0.9);
        return;
      }
      const r = audioCtx.createDelay(1);
      const gain2 = audioCtx.createGain();
      const gain3 = audioCtx.createGain();
      r.delayTime.value = 0.32;
      gain2.gain.value = 0.42;
      gain3.gain.value = 0.55;
      gain.connect(r);
      r.connect(gain2).connect(r);
      r.connect(gain3).connect(soundOutput);
      const oscillator = audioCtx.createOscillator();
      const oscillator2 = audioCtx.createOscillator();
      const gain4 = audioCtx.createGain();
      const oscillator3 = audioCtx.createOscillator();
      const gain5 = audioCtx.createGain();
      oscillator.type = "sawtooth";
      oscillator2.type = "sine";
      gain4.gain.value = 0.6;
      oscillator3.frequency.value = 5.2;
      gain5.gain.setValueAtTime(0, currentTime);
      gain5.gain.linearRampToValueAtTime(14, currentTime + 1.6);
      for (const [b, y] of [
        [280, 0],
        [470, 0.35],
        [540, 1.1],
        [520, 1.7],
        [360, 2.35],
      ]) {
        if (y) {
          oscillator.frequency.exponentialRampToValueAtTime(b, currentTime + y);
        } else {
          oscillator.frequency.setValueAtTime(b, currentTime);
        }
        if (y) {
          oscillator2.frequency.exponentialRampToValueAtTime(b * 2, currentTime + y);
        } else {
          oscillator2.frequency.setValueAtTime(b * 2, currentTime);
        }
      }
      oscillator3.connect(gain5);
      gain5.connect(oscillator.frequency);
      gain5.connect(oscillator2.frequency);
      filter.frequency.setValueAtTime(700, currentTime);
      filter.frequency.linearRampToValueAtTime(1300, currentTime + 1.1);
      filter.frequency.linearRampToValueAtTime(650, currentTime + 2.3);
      filter.Q.value = 7;
      oscillator.connect(filter);
      oscillator2.connect(gain4).connect(filter);
      filter.connect(gain);
      gain.gain.setValueAtTime(0.0001, currentTime);
      gain.gain.exponentialRampToValueAtTime(0.13 * t, currentTime + 0.25);
      gain.gain.setValueAtTime(0.13 * t, currentTime + 1.8);
      gain.gain.exponentialRampToValueAtTime(0.0001, currentTime + 2.45);
      for (const b of [oscillator, oscillator2, oscillator3]) {
        b.start(currentTime);
        b.stop(currentTime + 2.5);
      }
      setTimeout(() => {
        try {
          gain2.gain.value = 0;
        } catch (err) {
          SWB.engine.reportIncident("engine.wolfSound.1", err);
        }
      }, 4500);
    } catch (err) {
      SWB.engine.reportIncident("engine.wolfSound.2", err);
    }
};

SWB.engine.crowdOn = function () {
  /* le public ne se fait entendre qu'à partir du Palais des sports */
  if (SWB.ui.circuitShowcase() >= 0) return SWB.ui.circuitShowcase() > 2 && ["play", "over"].includes(game.mode);
  if (
    (game.mode !== "play" && game.mode !== "over" && game.mode !== "chance") ||
    game.tuto ||
    game.game === "urban" ||
    game.game === "free"
  )
    return false;
  const e = game.arena && typeof ARENAS < "u" && ARENAS[game.arena] ? game.arena : "ar-ring";
  return MUTED_CROWD_ARENAS.has(e);
};

SWB.engine.musicTick = function () {
  if (!audioCtx || audioCtx.state !== "running") return;
  const now = performance.now();
  if (!music.force && now - music.last < 250) return;
  music.last = now;
  music.force = false;
  const t = game.mode === "play" || game.mode === "over" || game.mode === "chance";
  const s = soundOn ? (save.settings.mvol ?? 55) / 100 : 0;
  const n = soundOn ? (save.settings.cvol ?? 70) / 100 : 0;
  const a = game.tuto
    ? "mus_fight"
    : game.game === "urban"
      ? game.boss
        ? "mus_boss"
        : "mus_urban"
      : game.game === "vs" && game.vs && game.vs.sg
        ? "mus_sangsue"
        : "mus_fight";
  const l = t ? s * (game.mode === "over" ? 0.55 : 0.85) * (game.tuto ? 0.5 : 1) : 0;
  const r = {
    mus_menu: t ? 0 : s * 0.9,
    mus_fight: a === "mus_fight" ? l : 0,
    mus_urban: a === "mus_urban" ? l : 0,
    mus_boss: a === "mus_boss" ? l : 0,
    mus_sangsue: a === "mus_sangsue" ? l : 0,
    crowd: SWB.engine.crowdOn()
      ? n *
        (SWB.ui.circuitShowcase() < 0 ? 1 : 0.25 + 0.105 * SWB.ui.circuitShowcase()) *
        (game.mode === "over" ? 0.25 : 0.32)
      : 0,
  };
  SWB.progress.impactPulse(r, a, s);
  for (const d of ["mus_menu", "mus_fight", "mus_urban", "mus_boss", "mus_sangsue", "crowd"]) {
    const soundBuffer = soundBuffers[d];
    if (!soundBuffer) {
      if (r[d] > 0) {
        SWB.engine.soundNeed(d);
      }
      continue;
    }
    if (!music.node[d] && r[d] > 0)
      try {
        const source = audioCtx.createBufferSource();
        const gain = audioCtx.createGain();
        source.buffer = soundBuffer;
        source.loop = true;
        source.loopStart = 0.5;
        source.loopEnd = 0.5 + MUSIC_LENGTHS[d];
        gain.gain.value = 0;
        source.connect(gain).connect(d === "crowd" ? SWB.engine.soundOutput() : SWB.engine.musicOutput());
        source.start(0, 0.5);
        music.node[d] = source;
        music.gain[d] = gain;
      } catch (err) {
        SWB.engine.reportIncident("engine.musicTick.1", err);
      }
    const sound = music.gain[d];
    if (sound)
      try {
        sound.gain.setTargetAtTime(r[d], audioCtx.currentTime, r[d] > sound.gain.value ? 0.6 : 0.35);
      } catch (err) {
        SWB.engine.reportIncident("engine.musicTick.2", err);
      }
  }
};

SWB.engine.musicOutput = function () {
  if (!musicBus) {
    musicBus = audioCtx.createGain();
    musicBus.gain.value = 1;
    musicBus.connect(SWB.engine.soundOutput());
  }
  return musicBus;
};

SWB.engine.musicDuck = function (e = 0.45, t = 0.18, s = 0.5) {
  if (!(!audioCtx || !musicBus))
    try {
      const currentTime = audioCtx.currentTime;
      const gain = musicBus.gain;
      gain.cancelScheduledValues(currentTime);
      gain.setValueAtTime(gain.value, currentTime);
      gain.linearRampToValueAtTime(e, currentTime + 0.03);
      gain.setValueAtTime(e, currentTime + 0.03 + t);
      gain.linearRampToValueAtTime(1, currentTime + 0.03 + t + s);
    } catch (err) {
      SWB.engine.reportIncident("musDuck", err);
    }
};

SWB.engine.soundOutput = function () {
  if (!soundBus) {
    const e = (compressor = audioCtx.createDynamicsCompressor());
    e.threshold.value = -8;
    e.knee.value = 6;
    e.ratio.value = 5;
    e.attack.value = 0.002;
    e.release.value = 0.12;
    soundBus = audioCtx.createGain();
    soundBus.gain.value = (save.settings.vol ?? 80) / 100;
    soundBus.connect(e).connect(audioCtx.destination);
  }
  return soundBus;
};

SWB.engine.playSample = function (buffer, t = {}) {
  if (!(!audioCtx || !soundOn || !buffer) && audioCtx.state !== "closed")
    try {
      const source = audioCtx.createBufferSource();
      const gain = audioCtx.createGain();
      const a = audioCtx.currentTime + (t.delay || 0);
      source.buffer = buffer;
      source.playbackRate.value = t.rate || 1;
      gain.gain.value = (t.gain == null ? 1 : t.gain) * (t.raw ? 1 : (save.settings.dvol ?? 100) / 100);
      let sound = gain;
      if (t.lp) {
        const filter = audioCtx.createBiquadFilter();
        filter.type = "lowpass";
        filter.frequency.value = t.lp;
        gain.connect(filter);
        sound = filter;
      }
      if (t.pan && audioCtx.createStereoPanner) {
        const r = audioCtx.createStereoPanner();
        r.pan.value = t.pan;
        sound.connect(r);
        sound = r;
      }
      source.connect(gain);
      sound.connect(SWB.engine.soundOutput());
      source.start(a);
    } catch (err) {
      SWB.engine.reportIncident("engine.playSample.1", err);
    }
};

SWB.engine.sweep = function (e, value, s, n, value2 = 1.2, l = 0, value3 = 0) {
  if (!(!audioCtx || !soundOn) && audioCtx.state !== "closed")
    try {
      const d = Math.floor(audioCtx.sampleRate * e);
      const buffer = audioCtx.createBuffer(1, d, audioCtx.sampleRate);
      const samples = buffer.getChannelData(0);
      for (let i = 0; i < d; i++) {
        const v = i / d;
        samples[i] = (Math.random() * 2 - 1) * Math.sin(Math.PI * Math.min(1, v * 1.6)) * (1 - v * 0.4);
      }
      const source = audioCtx.createBufferSource();
      const filter = audioCtx.createBiquadFilter();
      const gain = audioCtx.createGain();
      const g = audioCtx.currentTime + l;
      source.buffer = buffer;
      filter.type = "bandpass";
      filter.Q.value = value2;
      filter.frequency.setValueAtTime(s, g);
      filter.frequency.exponentialRampToValueAtTime(n, g + e);
      gain.gain.value = value;
      let sound = gain;
      if (value3 && audioCtx.createStereoPanner) {
        const y = audioCtx.createStereoPanner();
        y.pan.value = value3;
        gain.connect(y);
        sound = y;
      }
      source.connect(filter).connect(gain);
      sound.connect(SWB.engine.soundOutput());
      source.start(g);
    } catch (err) {
      SWB.engine.reportIncident("engine.sweep.1", err);
    }
};

SWB.engine.noise = function (e, value, value2, value3 = 1) {
  if (!(!audioCtx || !soundOn) && audioCtx.state !== "closed")
    try {
      const a = Math.floor(audioCtx.sampleRate * e);
      const buffer = audioCtx.createBuffer(1, a, audioCtx.sampleRate);
      const samples = buffer.getChannelData(0);
      const random = SWB.combat.mulberry32(87 + a + Math.round(value2));
      for (let i = 0; i < a; i++) samples[i] = (random() * 2 - 1) * (1 - i / a);
      const source = audioCtx.createBufferSource();
      const filter = audioCtx.createBiquadFilter();
      const gain = audioCtx.createGain();
      source.buffer = buffer;
      filter.type = "bandpass";
      filter.frequency.value = value2;
      filter.Q.value = value3;
      gain.gain.value = value;
      source.connect(filter).connect(gain).connect(SWB.engine.soundOutput());
      source.start();
    } catch (err) {
      SWB.engine.reportIncident("engine.noise.1", err);
    }
};

SWB.engine.gloveSound = function () {
  const equip = (save.equip && save.equip.gloves) || "";
  const t = ITEM_BY_ID[equip] || {};
  return equip === "g-hemo-sentence"
    ? { r: 0.8, g: 1, ham: true }
    : ["bare", "wrap", "knuckle"].includes(t.gtype)
      ? { r: 1.14, g: 0.8 }
      : ["mitten", "oven", "pompom", "potele", "paw", "carton"].includes(t.gtype)
        ? { r: 1.05, g: 0.7 }
        : t.gtype === "stone"
          ? { r: 0.82, g: 1.05 }
          : t.obs || t.hemo || t.ecl || t.r >= 6
            ? { r: 0.9, g: 1.05 }
            : { r: 1, g: 1 };
};

let audioCtx = null;
let soundOn = true;
let audioResumeTimer = null;

const WHOOSH_WAV_BASE64 =
  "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MGUtYTFhNS05ZjhlM2NmYTAyZTNscmVsYXRpb25zaGlwaHBhcmVudE9mAAAB4mp1bWIAAABBanVtZGNib3IAEQAQgAAAqgA4m3ETYzJwYS5hY3Rpb25zLnYyAAAAABhjMnNoHOe/jzPd+/KSSa/V2jXSIAAAAZljYm9yomdhY3Rpb25zgqJmYWN0aW9ua2MycGEub3BlbmVkanBhcmFtZXRlcnOha2luZ3JlZGllbnRzgaJjdXJseC1zZWxmI2p1bWJmPWMycGEuYXNzZXJ0aW9ucy9jMnBhLmluZ3JlZGllbnQudjNkaGFzaFgggLkLeAz/DCJJdGIshJrYyYdwmhlifpSa5dYqBqNW5RqkZmFjdGlvbngdY29tLmFudGhyb3BpYy5jbGF1ZGUucHJvdmlkZWRqcGFyYW1ldGVyc6F4H2NvbS5hbnRocm9waWMub3JpZ2luLWNvbmZpZGVuY2VndW5rbm93bmtkZXNjcmlwdGlvbnhmQ2xhdWRlIHByb3ZpZGVkIHRoaXMgZmlsZSBhdCB0aGUgcmVxdWVzdCBvZiBhIHVzZXIgYW5kIG1heSBoYXZlIGNyZWF0ZWQgb3IgbW9kaWZpZWQgdGhlIGZpbGUgY29udGVudHMubXNvZnR3YXJlQWdlbnShZG5hbWVmQ2xhdWRlcmFsbEFjdGlvbnNJbmNsdWRlZPUAAADIanVtYgAAAEBqdW1kY2JvcgARABCAAACqADibcRNjMnBhLmhhc2guZGF0YQAAAAAYYzJzaDw/2ac9iwdg7LkIWDzvdbIAAACAY2JvcqVjYWxnZnNoYTI1NmNwYWRMAAAAAAAAAAAAAAAAZGhhc2hYINsUTesHMc1QFO1+9/L/wvycvLaAz383D9kwfRyMz7njZG5hbWVuanVtYmYgbWFuaWZlc3RqZXhjbHVzaW9uc4GiZXN0YXJ0GUUUZmxlbmd0aBkWhgAAAj5qdW1iAAAAJ2p1bWRjMmNsABEAEIAAAKoAOJtxA2MycGEuY2xhaW0udjIAAAACD2Nib3KlY2FsZ2ZzaGEyNTZpc2lnbmF0dXJleE1zZWxmI2p1bWJmPS9jMnBhL3VybjpjMnBhOmZjMGVhMjhkLWNlZmUtNDJlMy04MmJhLTVlMTAyZTBiYWI5ZC9jMnBhLnNpZ25hdHVyZWppbnN0YW5jZUlEeCx4bXA6aWlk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AAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAPZYQMUw7HV3cFPhaHYAT/RPO6O2CiheX2MBf1UJzqOBQN5tccUMr4fJ87yI3sC8/xBIbwddMr+XNqTHYmt7XsB5v0E=";

let whooshBuffer = null;
let whooshReversed = null;
let soundBus = null;
let compressor = null;
let whooshLoading = false;
const soundBuffers = {};
const MUSIC_LENGTHS = {
  mus_menu: 41.7391156,
  mus_fight: 27.4285714,
  crowd: 8,
  mus_urban: 27.0422535,
  mus_boss: 27.4285714,
  mus_sangsue: 29.0909091,
};
let soundsRequested = false;
const soundLoading = {};
const emoteSoundCursor = new WeakMap();
const music = { node: {}, gain: {}, want: null, force: false, last: 0 };
const MUTED_CROWD_ARENAS = new Set(["ar-ring"]);
let musicBus = null;
