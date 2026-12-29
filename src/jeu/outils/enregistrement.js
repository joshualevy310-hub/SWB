/* Filmer les combats.

   La vidéo montre seulement le combat, du côté du joueur : ni barres, ni textes, ni boutons.
   Elle ne doit rien coûter au jeu : rien n'est redessiné, l'image du combat part telle quelle à l'encodeur
   du téléphone, juste avant que l'interface soit posée dessus (voir la fin de moteur/boucle.js).

   Deux façons de filmer :
   - en direct (WebCodecs) : chaque image et chaque morceau de son sont encodés un par un, et comptés ;
   - en secours (MediaRecorder) : pour les navigateurs qui ne savent pas encoder le son en direct. */

const recorder = {
  rec: null,
  timer: null,
  tail: null,
  mem: [],
  urls: [],
  engine: "",
  err: null,
  warn: null,
};

/* la vidéo a 60 cases par seconde ; un jeu à 60 images par seconde les remplit toutes */
const FILM_GRID = 60;
const FILM_SLOT_US = 1000000 / FILM_GRID;
const FILM_QUEUE = 12;
const FILM_KEY_SLOTS = 120;
/* au-delà, la vidéo est rangée et une suite démarre : le téléphone garde de la mémoire pour jouer */
const FILM_PART_MS = 300000;
const FILM_RATE_KEY = "swb-video-fps";

const FILM_FORMATS = [
  "video/mp4;codecs=avc1.64002a,mp4a.40.2",
  "video/mp4;codecs=avc1.42E01E,mp4a.40.2",
  "video/mp4;codecs=avc1",
  "video/mp4",
  "video/webm;codecs=vp9,opus",
  "video/webm;codecs=vp8,opus",
  "video/webm",
  "",
];

SWB.tools.recorderSupport = function () {
  return !!(window.MediaRecorder && ringCanvas.captureStream);
};

SWB.tools.webcodecsSupport = function () {
  return !!(window.VideoEncoder && window.VideoFrame && window.Mp4Muxer);
};

/* 60 images par seconde, ou 30 sur un appareil où filmer à 60 a déjà ralenti le jeu */
SWB.tools.filmRate = function () {
  try {
    return localStorage.getItem(FILM_RATE_KEY) === "30" ? 30 : 60;
  } catch {
    return 60;
  }
};

/* le jeu rame pendant qu'on filme : c'est la vidéo qui cède d'abord. Vrai si elle a pu céder. */
SWB.tools.recordSlower = function () {
  const rec = recorder.rec;
  if (!rec || rec.state !== "recording" || rec.rate <= 30) return false;
  rec.rate = 30;
  try {
    localStorage.setItem(FILM_RATE_KEY, "30");
  } catch {}
  return true;
};

SWB.tools.recordStart = function (test) {
  if (!(net.dev || net.tools)) return;
  if (!test && ((save.settings.rec === "off" && !game.cine) || game.mode !== "play" || game.tuto)) return;
  clearTimeout(recorder.tail);
  recorder.tail = null;
  SWB.tools.recordStop(true);
  recorder.err = recorder.warn = null;
  if (test) {
    try {
      localStorage.removeItem(FILM_RATE_KEY);
    } catch {}
  }
  recorder.rec = {
    state: "armed",
    wait: 3,
    test: !!test,
    rate: SWB.tools.filmRate(),
    width: 0,
    height: 0,
    t0: 0,
    last: null,
    next: 0,
    slot: -1,
    keySlot: -FILM_KEY_SLOTS,
    held: 0,
    shots: 0,
    lost: 0,
    out: 0,
    samples: 0,
    late: 0,
    meta: { id: Date.now(), at: Date.now(), mode: test ? "Test" : SWB.tools.modeLabel() },
  };
  byId("recDot").hidden = false;
  clearTimeout(recorder.timer);
  recorder.timer = setTimeout(
    () => {
      const mode = recorder.rec?.meta.mode;
      SWB.tools.recordStop(true);
      if (test) return;
      SWB.tools.recordStart();
      if (recorder.rec) recorder.rec.meta.mode = /suite$/.test(mode) ? mode : mode + " · suite";
    },
    test ? 3300 : FILM_PART_MS,
  );
};

/* ----- l'image ----- */

/* une photo du combat, demandée par la boucle à chaque image du jeu */
SWB.tools.recordShot = function (now) {
  const rec = recorder.rec;
  if (rec.state === "armed") {
    /* l'écran du combat vient de changer de taille : on le laisse se poser */
    if (--rec.wait <= 0) {
      rec.state = "starting";
      SWB.tools.recordOpen(rec);
    }
    return;
  }
  if (rec.state !== "recording") return;
  if (game.paused) {
    SWB.tools.recordHold(rec);
    return;
  }
  if (rec.last === null) {
    rec.t0 = now;
  } else if (rec.holding || now - rec.last > 1000) {
    /* pause, ou téléphone mis de côté : la vidéo reprend sans trou */
    rec.held += now - rec.last - 1000 / FILM_GRID;
    rec.next = 0;
    rec.holding = false;
    if (rec.media?.state === "paused") rec.media.resume();
  } else if (now < rec.next - 2) return;
  const step = 1000 / rec.rate;
  rec.next = Math.max(rec.next + step, now + step / 2);
  rec.last = now;
  rec.slot = Math.max(rec.slot + 1, Math.round(((now - rec.t0 - rec.held) * FILM_GRID) / 1000));
  rec.shots++;
  if (rec.media) {
    SWB.tools.filmCopy(rec);
    rec.track.requestFrame?.();
    return;
  }
  if (rec.venc.state !== "configured") return;
  if (rec.venc.encodeQueueSize >= FILM_QUEUE) {
    rec.lost++;
    SWB.tools.recordSlower();
    return;
  }
  const image = new VideoFrame(SWB.tools.filmSource(rec), {
    timestamp: Math.round(rec.slot * FILM_SLOT_US),
    duration: Math.round((FILM_SLOT_US * FILM_GRID) / rec.rate),
    alpha: "discard",
  });
  try {
    const keyFrame = rec.slot - rec.keySlot >= FILM_KEY_SLOTS;
    if (keyFrame) rec.keySlot = rec.slot;
    rec.venc.encode(image, { keyFrame });
  } finally {
    image.close();
  }
};

SWB.tools.recordHold = function (rec) {
  rec.holding = true;
  if (rec.media?.state === "recording") rec.media.pause();
};

/* l'écran du combat lui-même ; une copie seulement si sa taille n'est pas celle de la vidéo */
SWB.tools.filmSource = function (rec) {
  if (ringCanvas.width === rec.width && ringCanvas.height === rec.height) return ringCanvas;
  return SWB.tools.filmCopy(rec);
};

SWB.tools.filmCopy = function (rec) {
  if (!rec.cv) {
    rec.cv = document.createElement("canvas");
    rec.cv.width = rec.width;
    rec.cv.height = rec.height;
    rec.pen = rec.cv.getContext("2d", { alpha: false });
  }
  const k = Math.min(rec.width / ringCanvas.width, rec.height / ringCanvas.height);
  const width = ringCanvas.width * k;
  const height = ringCanvas.height * k;
  if (width < rec.width - 1 || height < rec.height - 1) {
    rec.pen.fillStyle = "#000";
    rec.pen.fillRect(0, 0, rec.width, rec.height);
  }
  rec.pen.drawImage(ringCanvas, (rec.width - width) / 2, (rec.height - height) / 2, width, height);
  return rec.cv;
};

/* le débit suit la taille de l'image : 5 à 14 millions de bits par seconde */
SWB.tools.filmBitrate = (width, height, rate) => Math.round(clamp(width * height * rate * 0.1, 5e6, 14e6));

/* le premier réglage que l'encodeur accepte, à la taille de l'écran sinon un peu plus petit */
SWB.tools.pickVideo = async function (width0, height0, rate) {
  for (const k of [1, 0.75, 0.5]) {
    const width = 2 * Math.floor((width0 * k) / 2);
    const height = 2 * Math.floor((height0 * k) / 2);
    const blocks = Math.ceil(width / 16) * Math.ceil(height / 16);
    const level =
      [
        [3600, 108000, "1f"],
        [8192, 245760, "28"],
        [8704, 522240, "2a"],
        [36864, 983040, "33"],
      ].find(([size, speed]) => blocks <= size && blocks * rate <= speed)?.[2] || "34";
    for (const codec of ["avc1.6400" + level, "avc1.4d00" + level, "avc1.4200" + level, "vp09.00.51.08"]) {
      const cfg = {
        codec,
        width,
        height,
        bitrate: SWB.tools.filmBitrate(width, height, rate),
        framerate: rate,
        /* « quality » : l'encodeur n'a pas le droit de sauter une image */
        latencyMode: "quality",
      };
      if (codec.startsWith("avc")) cfg.avc = { format: "avc" };
      try {
        if ((await VideoEncoder.isConfigSupported(cfg)).supported) {
          return { cfg, mux: codec.startsWith("avc") ? "avc" : "vp9" };
        }
      } catch {}
    }
  }
  return null;
};

SWB.tools.pickSound = async function (sampleRate) {
  if (!window.AudioEncoder || !window.AudioData) return null;
  for (const [codec, mux] of [
    ["mp4a.40.2", "aac"],
    ["opus", "opus"],
  ]) {
    const cfg = { codec, sampleRate, numberOfChannels: 2, bitrate: 160000 };
    try {
      if ((await AudioEncoder.isConfigSupported(cfg)).supported) return { cfg, mux };
    } catch {}
  }
  return null;
};

/* ----- le démarrage ----- */

SWB.tools.recordOpen = async function (rec) {
  const sound = audioCtx && audioCtx.state !== "closed" && save.settings.mix !== "off" ? audioCtx : null;
  try {
    if (!(SWB.tools.webcodecsSupport() && (await SWB.tools.openDirect(rec, sound)))) {
      if (rec.state === "starting") SWB.tools.openFallback(rec, sound);
    }
  } catch (err) {
    try {
      recorder.warn = "Enregistreur direct indisponible (" + (err.message || err) + ").";
      if (rec.state === "starting") SWB.tools.openFallback(rec, sound);
    } catch (err2) {
      if (recorder.rec === rec) recorder.rec = null;
      rec.state = "closed";
      byId("recDot").hidden = true;
      recorder.err = "Impossible de filmer : " + (err2.message || err2);
      SWB.ui.toast("Replay non enregistré", recorder.err, "Enregistrement");
    }
  }
};

/* faux si cet appareil doit passer par la façon de secours */
SWB.tools.openDirect = async function (rec, sound) {
  const video = await SWB.tools.pickVideo(ringCanvas.width, ringCanvas.height, rec.rate);
  const audio = sound ? await SWB.tools.pickSound(sound.sampleRate) : null;
  if (!video || (sound && !audio && SWB.tools.recorderSupport())) return false;
  if (rec.state !== "starting") return true;
  rec.width = video.cfg.width;
  rec.height = video.cfg.height;
  rec.parts = [];
  rec.size = 0;
  rec.mux = new Mp4Muxer.Muxer({
    target: new Mp4Muxer.StreamTarget({
      onData: (data, position) => {
        /* « in-memory » écrit tout d'un trait, dans l'ordre : on empile sans tout recopier */
        if (position !== rec.size) throw new Error("vidéo écrite dans le désordre");
        rec.size += data.length;
        rec.parts.push(new Blob([data]));
      },
    }),
    video: { codec: video.mux, width: rec.width, height: rec.height, frameRate: FILM_GRID },
    ...(audio ? { audio: { codec: audio.mux, numberOfChannels: 2, sampleRate: sound.sampleRate } } : {}),
    fastStart: "in-memory",
    firstTimestampBehavior: "offset",
  });
  rec.venc = new VideoEncoder({
    output: (chunk, meta) => {
      try {
        const data = new Uint8Array(chunk.byteLength);
        chunk.copyTo(data);
        rec.mux.addVideoChunkRaw(data, chunk.type, chunk.timestamp, chunk.duration || FILM_SLOT_US, meta);
        rec.out++;
      } catch (err) {
        recorder.err = "Image non rangée : " + (err.message || err);
      }
    },
    error: (err) => {
      recorder.err = "Encodeur vidéo : " + (err.message || err);
    },
  });
  rec.venc.configure(video.cfg);
  if (audio) {
    rec.aenc = new AudioEncoder({
      output: (chunk, meta) => {
        try {
          const data = new Uint8Array(chunk.byteLength);
          chunk.copyTo(data);
          const span = ((audio.mux === "aac" ? 1024 : 960) / sound.sampleRate) * 1000000;
          rec.mux.addAudioChunkRaw(data, chunk.type, Math.max(0, chunk.timestamp), chunk.duration || span, meta);
        } catch (err) {
          recorder.warn = "Son non rangé : " + (err.message || err);
        }
      },
      error: (err) => {
        recorder.warn = "Son : " + (err.message || err);
        rec.aenc = null;
      },
    });
    rec.aenc.configure(audio.cfg);
    await SWB.tools.listen(rec, sound);
    if (rec.state !== "starting") {
      rec.unplug?.();
      return true;
    }
  } else if (sound) recorder.warn = "Son non enregistré sur cet appareil.";
  recorder.engine = "direct " + video.mux + (audio ? " + " + audio.mux : "");
  rec.mime = "video/mp4";
  rec.state = "recording";
  return true;
};

SWB.tools.openFallback = function (rec, sound) {
  if (!SWB.tools.recorderSupport()) throw new Error("ce navigateur ne sait pas filmer le jeu");
  rec.width = 2 * Math.floor(ringCanvas.width / 2);
  rec.height = 2 * Math.floor(ringCanvas.height / 2);
  /* certains navigateurs ne filment qu'un écran présent dans la page */
  SWB.tools.filmCopy(rec);
  rec.cv.setAttribute("aria-hidden", "true");
  rec.cv.style.cssText = "position:fixed;left:-9999px;top:0;width:2px;height:2px;pointer-events:none";
  document.body.appendChild(rec.cv);
  let stream = rec.cv.captureStream(0);
  if (!stream.getVideoTracks()[0]?.requestFrame) {
    stream.getVideoTracks().forEach((track) => track.stop());
    stream = rec.cv.captureStream(rec.rate);
  }
  rec.track = stream.getVideoTracks()[0];
  if (sound) {
    try {
      SWB.engine.soundOutput();
      const dest = sound.createMediaStreamDestination();
      const from = compressor;
      from.connect(dest);
      dest.stream.getAudioTracks().forEach((track) => stream.addTrack(track));
      rec.unplug = () => from.disconnect(dest);
    } catch (err) {
      recorder.warn = "Son non enregistré : " + (err.message || err);
    }
  }
  const speed = { videoBitsPerSecond: SWB.tools.filmBitrate(rec.width, rec.height, rec.rate) };
  for (const mimeType of FILM_FORMATS) {
    if (rec.media) break;
    if (mimeType && !MediaRecorder.isTypeSupported?.(mimeType)) continue;
    try {
      rec.media = new MediaRecorder(stream, mimeType ? { mimeType, ...speed } : speed);
    } catch {}
  }
  if (!rec.media) throw new Error("aucun format vidéo accepté");
  rec.stream = stream;
  rec.parts = [];
  rec.mime = (rec.media.mimeType || "video/mp4").split(";")[0];
  rec.media.ondataavailable = (event) => {
    if (event.data?.size) rec.parts.push(event.data);
  };
  rec.media.onerror = (event) => {
    recorder.err = "Erreur pendant l'enregistrement : " + (event.error?.message || "inconnue");
  };
  /* en mp4, un seul bloc à la fin : c'est ce que les téléphones relisent le mieux */
  if (/mp4/.test(rec.mime)) rec.media.start();
  else rec.media.start(1000);
  recorder.engine = "secours " + rec.mime;
  rec.state = "recording";
};

/* ----- le son ----- */

/* écoute la sortie du jeu dans le fil du son, à l'abri des ralentissements de l'image ;
   si la page l'interdit, l'ancien moyen, avec une grande réserve */
SWB.tools.listen = async function (rec, sound) {
  SWB.engine.soundOutput();
  const from = compressor;
  const mute = sound.createGain();
  mute.gain.value = 0;
  mute.connect(sound.destination);
  let node = null;
  try {
    if (!sound.swbTap) {
      const url = URL.createObjectURL(new Blob([SOUND_TAP], { type: "text/javascript" }));
      try {
        await sound.audioWorklet.addModule(url);
      } finally {
        URL.revokeObjectURL(url);
      }
      sound.swbTap = true;
    }
    node = new AudioWorkletNode(sound, "swb-tap", { outputChannelCount: [2] });
    node.port.onmessage = ({ data: [left, right, frame] }) => {
      const ago = sound.currentTime - frame / sound.sampleRate;
      SWB.tools.recordSound(rec, left, right, performance.now() - ago * 1000, sound.sampleRate, 0.06);
    };
  } catch {
    const size = 8192;
    node = sound.createScriptProcessor(size, 2, 2);
    node.onaudioprocess = ({ inputBuffer }) => {
      const left = new Float32Array(inputBuffer.getChannelData(0));
      const right = new Float32Array(inputBuffer.getChannelData(1));
      const start = performance.now() - (size / sound.sampleRate) * 1000;
      SWB.tools.recordSound(rec, left, right, start, sound.sampleRate, (0.8 * size) / sound.sampleRate);
    };
  }
  from.connect(node);
  node.connect(mute);
  rec.unplug = () => {
    from.disconnect(node);
    node.disconnect();
    mute.disconnect();
    if (node.port) node.port.onmessage = null;
    else node.onaudioprocess = null;
  };
};

/* range un morceau de son à sa place exacte : trou comblé par du silence, retard rogné */
SWB.tools.recordSound = function (rec, left, right, startMs, rate, slack) {
  if (rec.state !== "recording" || rec.last === null || rec.holding || rec.aenc?.state !== "configured") return;
  const want = Math.round(((startMs - rec.t0 - rec.held) / 1000) * rate);
  const gap = want - rec.samples;
  let skip = 0;
  if (rec.samples === 0) {
    if (gap > 0) SWB.tools.encodeSound(rec, new Float32Array(gap), new Float32Array(gap), rate);
    else skip = -gap;
    if (skip >= left.length) return;
  } else if (Math.abs(gap) > slack * rate) {
    /* un seul écart peut venir d'une image lente : on corrige s'il se répète */
    if (++rec.late >= 3) {
      rec.late = 0;
      if (gap > 0) SWB.tools.encodeSound(rec, new Float32Array(gap), new Float32Array(gap), rate);
      else skip = Math.min(left.length, -gap);
      if (skip >= left.length) {
        rec.late = 2;
        return;
      }
    }
  } else rec.late = 0;
  SWB.tools.encodeSound(rec, left.subarray(skip), right.subarray(skip), rate);
};

SWB.tools.encodeSound = function (rec, left, right, rate) {
  const count = left.length;
  const data = new Float32Array(count * 2);
  data.set(left, 0);
  data.set(right, count);
  const sound = new AudioData({
    format: "f32-planar",
    sampleRate: rate,
    numberOfFrames: count,
    numberOfChannels: 2,
    timestamp: Math.round((rec.samples / rate) * 1000000),
    data,
  });
  rec.samples += count;
  rec.aenc.encode(sound);
  sound.close();
};

const SOUND_TAP = `registerProcessor("swb-tap", class extends AudioWorkletProcessor {
  constructor() { super(); this.size = 2048; this.fresh(); }
  fresh() { this.left = new Float32Array(this.size); this.right = new Float32Array(this.size); this.n = 0; }
  process([input]) {
    if (!this.n) this.start = currentFrame;
    if (input && input[0]) { this.left.set(input[0], this.n); this.right.set(input[1] || input[0], this.n); }
    this.n += 128;
    if (this.n >= this.size) {
      this.port.postMessage([this.left, this.right, this.start], [this.left.buffer, this.right.buffer]);
      this.fresh();
    }
    return true;
  }
});`;

/* ----- la fin ----- */

SWB.tools.recordStop = function (keep = true) {
  const rec = recorder.rec;
  if (!rec) return;
  recorder.rec = null;
  clearTimeout(recorder.timer);
  byId("recDot").hidden = true;
  const state = rec.state;
  rec.state = "closed";
  rec.meta.score = rec.test ? "-" : byId("score").textContent;
  if (state !== "recording") {
    rec.unplug?.();
    return;
  }
  (rec.media ? SWB.tools.closeFallback(rec) : SWB.tools.closeDirect(rec))
    .catch((err) => {
      recorder.err = "Vidéo non terminée : " + (err.message || err);
    })
    .then(() => (keep ? SWB.tools.recordSave(rec) : null));
};

SWB.tools.closeDirect = async function (rec) {
  rec.unplug?.();
  await rec.venc.flush();
  if (rec.aenc?.state === "configured") await rec.aenc.flush();
  rec.venc.close();
  if (rec.aenc?.state === "configured") rec.aenc.close();
  if (rec.out) rec.mux.finalize();
  /* une image donnée à l'encodeur et jamais rendue est une image perdue */
  rec.lost = rec.shots - rec.out;
};

SWB.tools.closeFallback = function (rec) {
  return new Promise((done) => {
    const since = performance.now();
    /* sur iPhone, le bloc vidéo arrive parfois un peu après la fin */
    const wait = () =>
      rec.parts.length || performance.now() - since > 3000 ? setTimeout(done, 200) : setTimeout(wait, 150);
    rec.media.onstop = wait;
    if (rec.media.state === "inactive") wait();
    else rec.media.stop();
  }).then(() => {
    rec.unplug?.();
    rec.stream.getTracks().forEach((track) => track.stop());
    rec.cv.remove();
  });
};
