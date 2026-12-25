/* Enregistrement vidéo et replays */

SWB.tools.recorderSupport = function () {
  return !!(window.MediaRecorder && ringCanvas.captureStream);
};

SWB.tools.webcodecsSupport = function () {
  return !!(window.VideoEncoder && window.VideoFrame && window.Mp4Muxer);
};

SWB.tools.recordStart = function (e) {
  if (!(!(net.dev || net.tools) || (!e && (save.settings.rec === "off" || game.mode !== "play" || game.tuto)))) {
    if (recorder.tail) {
      clearTimeout(recorder.tail);
      recorder.tail = null;
    }
    if (recorder.rec) {
      SWB.tools.recordStop(true);
    }
    if (SWB.tools.webcodecsSupport()) {
      SWB.tools.webcodecsStart(e);
    } else {
      SWB.tools.recordStartFallback(e);
    }
  }
};

SWB.tools.recordCanvas = function () {
  recorder.dual = game.game === "vs" && !!game.vs;
  const e = Math.min(1, (recorder.dual ? 480 : 720) / ringCanvas.width);
  const t = Math.max(2, Math.round((ringCanvas.width * e) / 2) * 2);
  const height = Math.max(2, Math.round((ringCanvas.height * e) / 2) * 2);
  if (!recorder.cv) {
    recorder.cv = document.createElement("canvas");
    recorder.cv.setAttribute("aria-hidden", "true");
    recorder.cv.style.cssText = "position:fixed;left:-9999px;top:0;width:2px;height:2px;pointer-events:none";
    document.body.appendChild(recorder.cv);
    recorder.cx = recorder.cv.getContext("2d", { alpha: false });
  }
  recorder.cv.width = t * (recorder.dual ? 2 : 1);
  recorder.cv.height = height;
  SWB.tools.recordCopy();
  return [t * (recorder.dual ? 2 : 1), height];
};

SWB.tools.webcodecsPickVideo = async function (width, height) {
  for (const [codec, mux] of [
    ["avc1.42001f", "avc"],
    ["avc1.4d0028", "avc"],
    ["avc1.640028", "avc"],
    ["vp09.00.31.08", "vp9"],
  ]) {
    const cfg = {
      codec: codec,
      width: width,
      height: height,
      bitrate: 2500000,
      framerate: 30,
      latencyMode: "realtime",
    };
    if (mux === "avc") {
      cfg.avc = { format: "avc" };
    }
    try {
      const l = await VideoEncoder.isConfigSupported(cfg);
      if (l && l.supported) return { cfg: cfg, mux: mux };
    } catch (err) {
      SWB.engine.reportIncident("tools.webcodecsPickVideo.1", err);
    }
  }
  return null;
};

SWB.tools.webcodecsPickAudio = async function (sampleRate) {
  if (!window.AudioEncoder || !window.AudioData) return null;
  for (const [codec, mux] of [
    ["mp4a.40.2", "aac"],
    ["opus", "opus"],
  ]) {
    const cfg = { codec: codec, sampleRate: sampleRate, numberOfChannels: 2, bitrate: 128000 };
    try {
      const a = await AudioEncoder.isConfigSupported(cfg);
      if (a && a.supported) return { cfg: cfg, mux: mux };
    } catch (err) {
      SWB.engine.reportIncident("tools.webcodecsPickAudio.1", err);
    }
  }
  return null;
};

SWB.tools.webcodecsStart = function (e) {
  const [width, height] = SWB.tools.recordCanvas();
  const n = {
    _wc: true,
    state: "starting",
    _test: !!e,
    _chunks: [],
    _mime: "video/mp4",
    _stream: { getVideoTracks: () => [] },
    n: 0,
    lastPush: 0,
    aSamples: 0,
    dropped: 0,
  };
  n.t0 = performance.now();
  n._meta = { id: Date.now(), at: Date.now(), mode: e ? "Test" : SWB.tools.modeLabel(), t0: n.t0 };
  n.stop = () => SWB.tools.webcodecsStop(n);
  recorder.rec = n;
  recorder.err = null;
  recorder.warn = null;
  byId("recDot").hidden = false;
  clearTimeout(recorder.timer);
  recorder.timer = setTimeout(() => SWB.tools.recordStop(true), e ? 3000 : 300000);
  (async () => {
    try {
      const webcodecsPickVideo = await SWB.tools.webcodecsPickVideo(width, height);
      if (!webcodecsPickVideo) throw new Error("aucun codec vidéo accepté");
      let l = null;
      try {
        if (audioCtx && audioCtx.state !== "closed") {
          l = await SWB.tools.webcodecsPickAudio(audioCtx.sampleRate);
        }
      } catch (err) {
        SWB.engine.reportIncident("tools.webcodecsStart.1", err);
      }
      if (n.state !== "starting") return;
      const target = new Mp4Muxer.ArrayBufferTarget();
      const mux = new Mp4Muxer.Muxer(
        Object.assign(
          {
            target: target,
            video: { codec: webcodecsPickVideo.mux, width: width, height: height },
            fastStart: "in-memory",
            firstTimestampBehavior: "offset",
          },
          l ? { audio: { codec: l.mux, numberOfChannels: 2, sampleRate: audioCtx.sampleRate } } : {},
        ),
      );
      n.target = target;
      n.mux = mux;
      const f = (p, c) => (Number.isFinite(p) && p >= 0 ? p : c);
      const u = l ? Math.round(((l.mux === "aac" ? 1024 : 960) / audioCtx.sampleRate) * 1000000) : 0;
      n.venc = new VideoEncoder({
        output: (p, c) => {
          try {
            const h = new Uint8Array(p.byteLength);
            p.copyTo(h);
            mux.addVideoChunkRaw(h, p.type, p.timestamp, f(p.duration, 33333), c);
          } catch (err) {
            recorder.err = "Muxer vidéo : " + (err.message || err);
          }
        },
        error: (err) => {
          recorder.err = "Encodeur vidéo : " + (err.message || err);
        },
      });
      n.venc.configure(webcodecsPickVideo.cfg);
      if (l) {
        n.aenc = new AudioEncoder({
          output: (h, g) => {
            try {
              const b = new Uint8Array(h.byteLength);
              h.copyTo(b);
              mux.addAudioChunkRaw(b, h.type, h.timestamp, f(h.duration, u), g);
            } catch (err) {
              recorder.warn = "Muxer son : " + (err.message || err);
            }
          },
          error: (err) => {
            recorder.warn = "Son : " + (err.message || err);
            n.aenc = null;
          },
        });
        n.aenc.configure(l.cfg);
        SWB.engine.soundOutput();
        const p = audioCtx.createScriptProcessor(4096, 2, 2);
        const gain = audioCtx.createGain();
        gain.gain.value = 0;
        compressor.connect(p);
        p.connect(gain);
        gain.connect(audioCtx.destination);
        p.onaudioprocess = (event) => {
          if (n.state !== "recording" || !n.aenc || n.aenc.state !== "configured") return;
          const inputBuffer = event.inputBuffer;
          const count = inputBuffer.length;
          const data = new Float32Array(count * 2);
          data.set(inputBuffer.getChannelData(0), 0);
          data.set(
            inputBuffer.numberOfChannels > 1 ? inputBuffer.getChannelData(1) : inputBuffer.getChannelData(0),
            count,
          );
          try {
            const v = new AudioData({
              format: "f32-planar",
              sampleRate: inputBuffer.sampleRate,
              numberOfFrames: count,
              numberOfChannels: 2,
              timestamp: Math.round((n.aSamples / inputBuffer.sampleRate) * 1000000),
              data: data,
            });
            n.aSamples += count;
            n.aenc.encode(v);
            v.close();
          } catch (err) {
            SWB.engine.reportIncident("tools.webcodecsStart.2", err);
          }
        };
        n.sp = p;
        n.mute = gain;
      } else recorder.warn = "Son non enregistré sur cet appareil (pas d'encodeur audio).";
      recorder.engine = "WebCodecs " + webcodecsPickVideo.mux + (l ? " + " + l.mux : " sans son");
      n.t0 = performance.now();
      n._meta.t0 = n.t0;
      n.state = "recording";
    } catch (err) {
      recorder.warn = "WebCodecs indisponible (" + (err.message || err) + "), ancien enregistreur utilisé.";
      if (recorder.rec === n) {
        recorder.rec = null;
        SWB.tools.recordStartFallback(e);
      }
    }
  })();
};

SWB.tools.webcodecsFrame = function () {
  const rec = recorder.rec;
  const now = performance.now();
  if (rec.state !== "recording" || !rec.venc || rec.venc.state !== "configured" || now - rec.lastPush < 32) return;
  rec.lastPush = now;
  if (rec.venc.encodeQueueSize > 4) {
    rec.dropped++;
    return;
  }
  SWB.tools.recordCopy();
  const s = new VideoFrame(recorder.cv, { timestamp: Math.round((now - rec.t0) * 1000) });
  try {
    rec.venc.encode(s, { keyFrame: rec.n % 60 === 0 });
    rec.n++;
  } finally {
    s.close();
  }
};

SWB.tools.webcodecsStop = async function (e) {
  const state = e.state;
  e.state = "stopping";
  if (state === "recording") {
    try {
      if (e.sp) {
        try {
          compressor.disconnect(e.sp);
        } catch (err) {
          SWB.engine.reportIncident("tools.webcodecsStop.1", err);
        }
        try {
          e.sp.disconnect();
          e.mute.disconnect();
        } catch (err) {
          SWB.engine.reportIncident("tools.webcodecsStop.2", err);
        }
      }
      await e.venc.flush();
      if (e.aenc && e.aenc.state === "configured") {
        await e.aenc.flush();
      }
      e.mux.finalize();
      if (e.n > 0) {
        e._chunks = [new Blob([e.target.buffer], { type: "video/mp4" })];
      }
    } catch (err) {
      recorder.err = "Finalisation de la vidéo impossible : " + (err.message || err);
    }
    try {
      e.venc.close();
    } catch (err) {
      SWB.engine.reportIncident("tools.webcodecsStop.3", err);
    }
    try {
      if (e.aenc) {
        e.aenc.close();
      }
    } catch (err) {
      SWB.engine.reportIncident("tools.webcodecsStop.4", err);
    }
  }
  e.state = "inactive";
  e._stopped = true;
  if (e._meta.dur === undefined) {
    e._meta.dur = (performance.now() - e._meta.t0) / 1000;
  }
  SWB.tools.recordSave(e);
};

SWB.tools.makeRecorder = function (e) {
  let t = null;
  for (const videoFormat of VIDEO_FORMATS)
    if (!(videoFormat && MediaRecorder.isTypeSupported && !MediaRecorder.isTypeSupported(videoFormat)))
      try {
        return new MediaRecorder(
          e,
          videoFormat ? { mimeType: videoFormat, videoBitsPerSecond: 3000000 } : { videoBitsPerSecond: 3000000 },
        );
      } catch (err) {
        t = err;
      }
  try {
    return new MediaRecorder(e);
  } catch (err) {
    t = err;
  }
  throw t || new Error("aucun format vidéo accepté");
};

SWB.tools.recordStartFallback = function (e) {
  recorder.engine = "MediaRecorder";
  if (!(net.dev || net.tools) || (!e && (save.settings.rec === "off" || game.mode !== "play" || game.tuto))) return;
  if (!SWB.tools.recorderSupport()) {
    recorder.err = "Ce navigateur ne sait pas filmer le jeu (MediaRecorder ou captureStream absent).";
    SWB.ui.toast("Replay non enregistré", recorder.err, "Enregistrement");
    return;
  }
  if (recorder.tail) {
    clearTimeout(recorder.tail);
    recorder.tail = null;
  }
  if (recorder.rec) {
    SWB.tools.recordStop(true);
  }
  let t;
  try {
    recorder.dual = game.game === "vs" && !!game.vs;
    const s = Math.min(1, (recorder.dual ? 480 : 720) / ringCanvas.width);
    const width = Math.max(2, Math.round((ringCanvas.width * s) / 2) * 2) * (recorder.dual ? 2 : 1);
    const height = Math.max(2, Math.round((ringCanvas.height * s) / 2) * 2);
    if (!recorder.cv) {
      recorder.cv = document.createElement("canvas");
      recorder.cv.setAttribute("aria-hidden", "true");
      recorder.cv.style.cssText = "position:fixed;left:-9999px;top:0;width:2px;height:2px;pointer-events:none";
      document.body.appendChild(recorder.cv);
      recorder.cx = recorder.cv.getContext("2d", { alpha: false });
    }
    recorder.cv.width = width;
    recorder.cv.height = height;
    SWB.tools.recordCopy();
    t = recorder.cv.captureStream(0);
    recorder.vtrack = t.getVideoTracks()[0];
    if (!recorder.vtrack || !recorder.vtrack.requestFrame) {
      try {
        t.getVideoTracks().forEach((d) => d.stop());
      } catch (err) {
        SWB.engine.reportIncident("tools.recordStartFallback.1", err);
      }
      t = recorder.cv.captureStream(30);
      recorder.vtrack = t.getVideoTracks()[0];
      recorder.manual = false;
    } else recorder.manual = true;
    recorder.lastPush = 0;
    try {
      if (
        save.settings.mix === "solo" &&
        audioCtx &&
        audioCtx.createMediaStreamDestination &&
        audioCtx.state !== "closed"
      ) {
        SWB.engine.soundOutput();
        if (!recorder.dest || recorder.destCtx !== audioCtx) {
          recorder.dest = audioCtx.createMediaStreamDestination();
          recorder.destCtx = audioCtx;
          compressor.connect(recorder.dest);
        }
        recorder.dest.stream.getAudioTracks().forEach((d) => t.addTrack(d));
      }
    } catch (err) {
      recorder.warn = "Son non enregistré : " + (err.message || err);
    }
    const recorder2 = SWB.tools.makeRecorder(t);
    const mimeType = recorder2.mimeType || "video/mp4";
    recorder2._chunks = [];
    recorder2._mime = mimeType;
    recorder2._stream = t;
    recorder2._test = !!e;
    recorder2._meta = {
      id: Date.now(),
      at: Date.now(),
      mode: e ? "Test" : SWB.tools.modeLabel(),
      t0: performance.now(),
    };
    recorder2.ondataavailable = (event) => {
      if (event.data && event.data.size) {
        recorder2._chunks.push(event.data);
        if (recorder2._stopped && recorder2._oneBlock && !recorder2._saved) {
          setTimeout(() => SWB.tools.recordSave(recorder2), 200);
        }
      }
    };
    recorder2.onstop = () => {
      recorder2._stopped = true;
      const now = performance.now();
      const f = () => {
        if (recorder2._chunks.length || performance.now() - now > 3000) {
          SWB.tools.recordSave(recorder2);
        } else {
          setTimeout(f, 150);
        }
      };
      setTimeout(f, 300);
    };
    recorder2.onerror = (event) => {
      recorder.err = "Erreur pendant l'enregistrement : " + ((event.error && event.error.message) || "inconnue");
    };
    recorder2._oneBlock = /mp4/.test(mimeType);
    if (recorder2._oneBlock) {
      recorder2.start();
    } else {
      recorder2.start(1000);
    }
    recorder.rec = recorder2;
    recorder.err = null;
    clearTimeout(recorder.timer);
    recorder.timer = setTimeout(() => SWB.tools.recordStop(true), e ? 3000 : 300000);
    byId("recDot").hidden = false;
  } catch (err) {
    recorder.rec = null;
    recorder.err =
      "Impossible de lancer l'enregistrement : " + (err.name ? err.name + " – " : "") + (err.message || err);
    SWB.ui.toast("Replay non enregistré", recorder.err, "Enregistrement");
    try {
      if (t) {
        t.getVideoTracks().forEach((n) => n.stop());
      }
    } catch (err) {
      SWB.engine.reportIncident("tools.recordStartFallback.2", err);
    }
  }
};

SWB.tools.ghostLayer = function () {
  if (!ghostView.cv) {
    ghostView.cv = document.createElement("canvas");
    ghostView.c = ghostView.cv.getContext("2d");
  }
  const width = Math.max(1, Math.round(ringCanvas.width * ghostView.k));
  const height = Math.max(1, Math.round(ringCanvas.height * ghostView.k));
  if (ghostView.cv.width !== width || ghostView.cv.height !== height) {
    ghostView.cv.width = width;
    ghostView.cv.height = height;
  }
  return ghostView;
};

SWB.tools.recordCopy = function () {
  const pen = recorder.cx;
  const width = recorder.cv.width;
  const height = recorder.cv.height;
  pen.fillStyle = "#000";
  pen.fillRect(0, 0, width, height);
  if (!ringCanvas.width || !ringCanvas.height) return;
  const n = recorder.dual ? width / 2 : width;
  const a = Math.min(n / ringCanvas.width, height / ringCanvas.height);
  const width2 = ringCanvas.width * a;
  const height2 = ringCanvas.height * a;
  pen.drawImage(ringCanvas, (n - width2) / 2, (height - height2) / 2, width2, height2);
  if (recorder.dual)
    try {
      const pov = SWB.tools.drawPov(Math.round(width2), Math.round(height2));
      if (pov) {
        pen.drawImage(pov, n + (n - width2) / 2, (height - height2) / 2, width2, height2);
      }
    } catch (err) {
      recorder.warn = "Vue du bot : " + (err.message || err);
    }
};

SWB.tools.drawPov = function (width, height) {
  const fight = game.vs;
  if (!fight || game.game !== "vs") return null;
  if (!povView.cv) {
    povView.cv = document.createElement("canvas");
    povView.c = povView.cv.getContext("2d");
  }
  if (povView.cv.width !== width || povView.cv.height !== height) {
    povView.cv.width = width;
    povView.cv.height = height;
  }
  const now = performance.now();
  const a = Math.min(80, povView.last ? now - povView.last : 16);
  povView.last = now;
  if (!povView.st || povView.st._v !== fight) {
    povView.st = {
      ox: 0,
      oy: 0,
      sc: 1,
      sq: 0,
      hit: 0,
      hitDir: 0,
      stun: false,
      phys: newHairPhysics(),
      emo: null,
      _v: fight,
    };
    povView.fst = { ox: 0, oy: 0, sc: 1 };
  }
  const l = ctx;
  ctx = povView.c;
  try {
    ctx.setTransform(width / viewW, 0, 0, height / viewH, 0, 0);
    ctx.clearRect(0, 0, viewW, viewH);
    {
      const currentArena = SWB.render.currentArena();
      SWB.render.drawArena(currentArena || "ar-ring");
      if (!currentArena) {
        SWB.render.ringLive();
      }
    }
    const playerGeometry = SWB.engine.playerGeometry();
    const botFrame = SWB.engine.botFrame(playerGeometry);
    const player = game.player;
    const look2 = fight.career ? SWB.engine.lookFrom({}) : SWB.engine.look();
    SWB.render.stepFoe(povView.fst, player.stance, botFrame.u, a, fight.playerStep?.weak, look2);
    const body = {
      stance: povView.fst.pose,
      baseX: botFrame.x,
      u: botFrame.u * povView.fst.sc,
      x: botFrame.x + povView.fst.ox,
      fy: botFrame.fy,
      hip: botFrame.hip + povView.fst.oy * 0.4,
      neck: botFrame.neck + povView.fst.oy,
      hy: botFrame.hy + povView.fst.oy,
    };
    let c = null;
    const h = fight.my;
    if (h && !h.feint) {
      const A = game.t - h.t0;
      const S = h.w || BOT_STRIKE.wind;
      const strike = BOT_STRIKE.strike;
      const follow = BOT_STRIKE.follow;
      const k = A < S ? "windup" : A < S + strike ? "strike" : A < S + strike + follow ? "follow" : null;
      if (k) {
        c = SWB.engine.attackGlove(playerGeometry, body, {
          att: h.type,
          side: ATTACKS[h.type].side,
          phase: k,
          start: h.t0 + (k === "windup" ? 0 : k === "strike" ? S : S + strike),
          dur: k === "windup" ? S : k === "strike" ? strike : follow,
        });
      }
    }
    const look = fight.career ? SWB.engine.lookFrom({}) : SWB.engine.look();
    const emo = player.emo && SWB.emotes.emoteActive(player.emo) ? player.emo : null;
    SWB.duel.foeEntree(
      ctx,
      body,
      emo,
      () =>
        SWB.render.drawFoe(body, emo ? null : c, {
          glove: look.gloves && look.gloves[0] === "#" ? look.gloves : COLORS.red,
          flash: game.t < (player.hitUntil || 0),
          look: look,
          emo: emo,
        }),
      look,
    );
    const bot = game.bot;
    const rig = povView.st;
    SWB.render.stepStance(rig, fight.botStance || "center", playerGeometry.pu, a);
    rig.hit = game.t < fight.foeFlash ? (fight.foeFlash - game.t) / 260 : 0;
    rig.emo = fight.foeEmo && SWB.emotes.emoteActive(fight.foeEmo) ? fight.foeEmo : null;
    rig.punchK = 0;
    if (bot.att && ["windup", "fstrike", "strike", "follow"].includes(bot.phase)) {
      const A = game.t - bot.start;
      const dur = Math.max(1, bot.dur);
      rig.punchSide = bot.att === "hookL" || bot.att === "jab" ? -1 : 1;
      rig.punchTarget = { x: body.x, y: body.hy };
      rig.punchK =
        bot.phase === "windup"
          ? bot.feint
            ? Math.sin(Math.min(1, A / dur) * Math.PI) * 0.3
            : 0.12 * Math.min(1, A / dur)
          : bot.phase === "strike"
            ? 0.12 + 0.88 * Math.min(1, A / dur)
            : bot.phase === "follow"
              ? 1 - Math.min(1, A / dur)
              : 0;
    }
    SWB.catalog.drawFighter(
      ctx,
      rig,
      { x: playerGeometry.phx, y: playerGeometry.phy, u: playerGeometry.pu, ground: viewH },
      fight.look || SWB.engine.lookFrom({ gloves: "g-rouge" }),
      a,
    );
    ctx.save();
    ctx.font = `700 ${Math.round(Math.min(18, viewW * 0.045))}px "Barlow Condensed", "Arial Narrow", sans-serif`;
    ctx.textAlign = "center";
    ctx.fillStyle = "rgba(10,14,26,0.6)";
    ctx.fillRect(viewW / 2 - 70, 10, 140, 26);
    ctx.fillStyle = COLORS.gold;
    ctx.fillText("VUE DU BOT", viewW / 2, 29);
    ctx.restore();
  } finally {
    ctx = l;
  }
  return povView.cv;
};

SWB.tools.recordStop = function (keep = true) {
  const rec = recorder.rec;
  if (rec) {
    recorder.rec = null;
    clearTimeout(recorder.timer);
    byId("recDot").hidden = true;
    rec._keep = keep;
    rec._meta.score = rec._test ? "-" : byId("score").textContent;
    rec._meta.dur = (performance.now() - rec._meta.t0) / 1000;
    try {
      if (rec.state !== "inactive") {
        rec.stop();
      } else {
        SWB.tools.recordSave(rec);
      }
    } catch (err) {
      recorder.err = "Arrêt impossible : " + (err.message || err);
    }
    setTimeout(() => {
      try {
        rec._stream.getVideoTracks().forEach((s) => s.stop());
      } catch (err) {
        SWB.engine.reportIncident("tools.recordStop.1", err);
      }
    }, 1200);
  }
};

SWB.tools.recordSave = function (recorder2) {
  if (recorder2._saved || ((recorder2._saved = true), !recorder2._keep)) return;
  if (!recorder2._chunks.length) {
    recorder.err = "L'enregistrement est vide (le navigateur n'a renvoyé aucune image).";
    SWB.ui.toast("Replay vide", recorder.err, "Enregistrement");
    if (!byId("replays").hidden) {
      SWB.tools.renderReplays();
    }
    return;
  }
  if (recorder2._meta.dur < 2 && !recorder2._test) return;
  const blob = new Blob(recorder2._chunks, { type: recorder2._mime.split(";")[0] });
  const merged = Object.assign({}, recorder2._meta, {
    mime: recorder2._mime,
    size: blob.size,
    blob: blob,
    dual: !!recorder.dual,
  });
  delete merged.t0;
  recorder.mem = [merged].concat(recorder.mem.filter((n) => n.id !== merged.id)).slice(0, 3);
  SWB.tools.replayPut(merged).then(() => {
    SWB.tools.replayCount();
    if (!byId("replays").hidden) {
      SWB.tools.renderReplays();
    }
  });
};

SWB.tools.openDatabase = function () {
  return new Promise((e, t) => {
    try {
      const s = indexedDB.open("stickman-replays", 1);
      s.onupgradeneeded = () => s.result.createObjectStore("r", { keyPath: "id" });
      s.onsuccess = () => e(s.result);
      s.onerror = () => t(s.error);
    } catch (err) {
      t(err);
    }
  });
};

SWB.tools.replaysAll = async function () {
  let e = [];
  try {
    const openDatabase = await SWB.tools.openDatabase();
    e = await new Promise((n) => {
      const list = [];
      const l = openDatabase.transaction("r");
      l.objectStore("r").openCursor().onsuccess = (event) => {
        const result = event.target.result;
        if (result) {
          list.push(result.value);
          result.continue();
        } else {
          n(list);
        }
      };
      l.onerror = () => n([]);
    });
    recorder.idbOk = true;
  } catch {
    recorder.idbOk = false;
  }
  const known = new Map();
  for (const s of e.concat(recorder.mem)) {
    if (s && s.blob) {
      known.set(s.id, s);
    }
  }
  return [...known.values()].sort((s, n) => n.id - s.id).slice(0, 3);
};

SWB.tools.replayDelete = async function (e) {
  recorder.mem = recorder.mem.filter((t) => t.id !== e);
  try {
    const openDatabase = await SWB.tools.openDatabase();
    await new Promise((s) => {
      const n = openDatabase.transaction("r", "readwrite");
      n.objectStore("r").delete(e);
      n.oncomplete = s;
      n.onerror = s;
    });
  } catch (err) {
    SWB.engine.reportIncident("tools.replayDelete.1", err);
  }
};

SWB.tools.replayPut = async function (merged) {
  try {
    const openDatabase = await SWB.tools.openDatabase();
    await new Promise((oncomplete, a) => {
      const l = openDatabase.transaction("r", "readwrite");
      l.objectStore("r").put(merged);
      l.oncomplete = oncomplete;
      l.onerror = () => a(l.error);
    });
  } catch {
    recorder.idbOk = false;
  }
  const replaysAll = await SWB.tools.replaysAll();
  for (const s of replaysAll.slice(3)) {
    await SWB.tools.replayDelete(s.id);
  }
};

SWB.tools.replayCount = async function () {
  const count = (await SWB.tools.replaysAll()).length;
  byId("mRep").textContent = `${count} replay${count > 1 ? "s" : ""} sur 3`;
};

SWB.tools.renderReplays = async function () {
  byId("recTog").setAttribute("aria-pressed", save.settings.rec !== "off");
  recorder.urls.forEach((url) => URL.revokeObjectURL(url));
  recorder.urls = [];
  const replaysAll = await SWB.tools.replaysAll();
  const repListEl = byId("repList");
  repListEl.textContent = "";
  const text =
    window.MediaRecorder && MediaRecorder.isTypeSupported
      ? VIDEO_FORMATS.find((videoFormat) => videoFormat && MediaRecorder.isTypeSupported(videoFormat)) ||
        "format par défaut"
      : "aucun";
  byId("repDiag").textContent =
    `Diagnostic : ${navigator.userAgent.match(/(iPhone|iPad|Android|Mac|Windows)[^;)]*/)?.[0] || "appareil ?"} · ${/CriOS|Chrome/.test(navigator.userAgent) ? "Chrome" : /FxiOS|Firefox/.test(navigator.userAgent) ? "Firefox" : /Safari/.test(navigator.userAgent) ? "Safari" : "app"} · propriétaire ${net.dev ? "oui" : "non"} · moteur ${recorder.engine || (SWB.tools.webcodecsSupport() ? "WebCodecs" : "MediaRecorder")} · capture ${ringCanvas.captureStream ? "oui" : "non"} · format ${text.split(";")[0]} · stockage ${recorder.idbOk === false ? "mémoire seulement (perdu en quittant)" : "appareil"}${recorder.err ? " · \uE11C " + recorder.err : ""}${recorder.warn ? " · " + recorder.warn : ""}`;
  byId("repMsg").textContent = SWB.tools.recorderSupport()
    ? replaysAll.length
      ? ""
      : "Aucun replay pour l'instant. Lance une partie : elle sera enregistrée automatiquement."
    : "Ce navigateur ne permet pas de filmer le jeu.";
  for (const n of replaysAll) {
    const element = document.createElement("div");
    element.className = "rep";
    const element2 = document.createElement("video");
    element2.controls = true;
    element2.playsInline = true;
    element2.preload = "metadata";
    const src = URL.createObjectURL(n.blob);
    recorder.urls.push(src);
    const element3 = document.createElement("source");
    element3.src = src;
    element3.type = (n.mime || "").split(";")[0] || "video/mp4";
    element2.appendChild(element3);
    const element4 = document.createElement("p");
    element4.className = "small";
    element4.hidden = true;
    element4.textContent =
      "Aperçu impossible sur cet appareil, mais le fichier existe : télécharge-le pour le lire dans ta galerie.";
    element2.addEventListener(
      "error",
      () => {
        element4.hidden = false;
      },
      true,
    );
    element3.addEventListener("error", () => {
      element4.hidden = false;
    });
    const element5 = document.createElement("div");
    element5.className = "rm";
    const date = new Date(n.at);
    const c = Math.floor(n.dur / 60);
    const h = String(Math.round(n.dur % 60)).padStart(2, "0");
    const g = document.createElement("b");
    g.textContent = n.mode;
    element5.appendChild(g);
    for (const A of [
      `Score ${n.score}`,
      `${c}:${h}`,
      date.toLocaleString("fr-FR", { day: "2-digit", month: "2-digit", hour: "2-digit", minute: "2-digit" }),
      `${(n.size / 1048576).toFixed(1).replace(".", ",")} Mo`,
    ]) {
      const element = document.createElement("span");
      element.textContent = A;
      element5.appendChild(element);
    }
    const b = document.createElement("div");
    b.className = "ra";
    const button = document.createElement("button");
    button.type = "button";
    button.className = "cta";
    button.textContent = "Télécharger";
    const button2 = document.createElement("button");
    button2.type = "button";
    button2.className = "ghost";
    button2.textContent = "Supprimer";
    button.addEventListener("click", async () => {
      const A = window.claude && window.claude.use ? await window.claude.use("downloads").catch(() => null) : null;
      if (!A) {
        byId("repMsg").textContent = "Le téléchargement n'est pas disponible dans cette vue.";
        return;
      }
      const S = /mp4/.test(n.mime) ? "mp4" : "webm";
      const filename = `stickman-${n.mode.toLowerCase().replace(/[^a-z0-9]+/g, "-")}-${date.getFullYear()}${String(date.getMonth() + 1).padStart(2, "0")}${String(date.getDate()).padStart(2, "0")}-${String(date.getHours()).padStart(2, "0")}${String(date.getMinutes()).padStart(2, "0")}.${S}`;
      try {
        await A.save({ filename: filename, data: n.blob });
        byId("repMsg").textContent = "Replay téléchargé.";
      } catch (err) {
        if (err && err.code !== "declined") {
          byId("repMsg").textContent = "Téléchargement impossible : " + (err.message || err.code || "erreur");
        }
      }
    });
    button2.addEventListener("click", async () => {
      await SWB.tools.replayDelete(n.id);
      SWB.tools.renderReplays();
      SWB.tools.replayCount();
    });
    b.appendChild(button);
    b.appendChild(button2);
    if (n.dual) {
      const element3 = document.createElement("div");
      element3.className = "repdual";
      element3.appendChild(element2);
      element.appendChild(element3);
      element2.addEventListener("loadedmetadata", () => {
        if (element2.videoWidth && element2.videoHeight) {
          element3.style.aspectRatio = `${element2.videoWidth / 2} / ${element2.videoHeight}`;
        }
      });
      const element4 = document.createElement("div");
      element4.className = "tabs repcam";
      for (const [P, text] of [
        ["me", "Ma vue"],
        ["bot", "Vue du bot"],
      ]) {
        const button = document.createElement("button");
        button.type = "button";
        button.textContent = text;
        button.setAttribute("aria-selected", P === "me");
        button.addEventListener("click", () => {
          element3.classList.toggle("bot", P === "bot");
          element4
            .querySelectorAll("button")
            .forEach((element) => element.setAttribute("aria-selected", element === button));
        });
        element4.appendChild(button);
      }
      element.appendChild(element4);
    } else element.appendChild(element2);
    element.appendChild(element4);
    element.appendChild(element5);
    element.appendChild(b);
    repListEl.appendChild(element);
  }
};

const recorder = {
  rec: null,
  chunks: [],
  meta: null,
  mime: "",
  dest: null,
  destCtx: null,
  timer: null,
  mem: [],
  urls: [],
};

const VIDEO_FORMATS = [
  "video/mp4;codecs=avc1.42E01E,mp4a.40.2",
  "video/mp4;codecs=avc1",
  "video/mp4",
  "video/webm;codecs=vp9,opus",
  "video/webm;codecs=vp8,opus",
  "video/webm",
  "",
];

const ghostView = { cv: null, c: null, k: 0.2 };
const povView = { cv: null, c: null, st: null, fst: { ox: 0, oy: 0, sc: 1 }, last: 0 };
