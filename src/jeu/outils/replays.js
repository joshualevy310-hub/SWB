/* Les vidéos gardées sur l'appareil, et l'écran « Replays » */

const REPLAY_COUNT = 3;

SWB.tools.recordSave = function (rec) {
  const refresh = () => (byId("replays").hidden ? null : SWB.tools.renderReplays());
  const dur = (rec.slot + 1) / FILM_GRID;
  if (!rec.parts?.length) {
    recorder.err = recorder.err || "Le navigateur n'a renvoyé aucune image.";
    SWB.ui.toast("Replay vide", recorder.err, "Enregistrement");
    return refresh();
  }
  if (dur < 2 && !rec.test) return;
  const blob = new Blob(rec.parts, { type: rec.mime });
  const replay = {
    ...rec.meta,
    dur,
    mime: rec.mime,
    size: blob.size,
    blob,
    width: rec.width,
    height: rec.height,
    shots: rec.shots,
    lost: rec.media ? null : rec.lost,
  };
  recorder.mem = [replay].concat(recorder.mem.filter((other) => other.id !== replay.id)).slice(0, REPLAY_COUNT);
  return SWB.tools.replayPut(replay).then(() => {
    SWB.tools.replayCount();
    refresh();
  });
};

/* ----- le stockage ----- */

SWB.tools.openDatabase = function () {
  return new Promise((done, fail) => {
    const request = indexedDB.open("stickman-replays", 1);
    request.onupgradeneeded = () => request.result.createObjectStore("r", { keyPath: "id" });
    request.onsuccess = () => done(request.result);
    request.onerror = () => fail(request.error);
  });
};

/* une opération, puis on referme : sans ça, la base reste ouverte à chaque passage */
SWB.tools.withReplays = async function (mode, work) {
  const base = await SWB.tools.openDatabase();
  try {
    return await new Promise((done, fail) => {
      const transaction = base.transaction("r", mode);
      const request = work(transaction.objectStore("r"));
      transaction.oncomplete = () => done(request.result);
      transaction.onerror = transaction.onabort = () => fail(transaction.error);
    });
  } finally {
    base.close();
  }
};

SWB.tools.replaysStored = async function () {
  let stored = [];
  try {
    stored = await SWB.tools.withReplays("readonly", (store) => store.getAll());
    recorder.idbOk = true;
  } catch {
    recorder.idbOk = false;
  }
  const known = new Map();
  for (const replay of stored.concat(recorder.mem)) {
    if (replay?.blob) known.set(replay.id, replay);
  }
  return [...known.values()].sort((a, b) => b.id - a.id);
};

SWB.tools.replaysAll = async function () {
  return (await SWB.tools.replaysStored()).slice(0, REPLAY_COUNT);
};

SWB.tools.replayDelete = async function (id) {
  recorder.mem = recorder.mem.filter((replay) => replay.id !== id);
  try {
    await SWB.tools.withReplays("readwrite", (store) => store.delete(id));
  } catch (err) {
    SWB.engine.reportIncident("tools.replayDelete.1", err);
  }
};

SWB.tools.replayPut = async function (replay) {
  /* on fait d'abord de la place : trois vidéos au plus, la nouvelle comprise */
  for (const old of (await SWB.tools.replaysStored()).filter((r) => r.id !== replay.id).slice(REPLAY_COUNT - 1)) {
    await SWB.tools.replayDelete(old.id);
  }
  try {
    await SWB.tools.withReplays("readwrite", (store) => store.put(replay));
  } catch {
    recorder.idbOk = false;
  }
};

SWB.tools.replayCount = async function () {
  const count = (await SWB.tools.replaysAll()).length;
  byId("mRep").textContent = `${count} replay${count > 1 ? "s" : ""} sur ${REPLAY_COUNT}`;
};

/* ----- garder la vidéo dans le téléphone ----- */

SWB.tools.replayFile = function (replay) {
  const two = (n) => String(n).padStart(2, "0");
  const date = new Date(replay.at);
  const day = `${date.getFullYear()}${two(date.getMonth() + 1)}${two(date.getDate())}`;
  const mode = replay.mode
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-");
  return `swb-${mode}-${day}-${two(date.getHours())}${two(date.getMinutes())}.${/mp4/.test(replay.mime) ? "mp4" : "webm"}`;
};

SWB.tools.replaySend = async function (replay) {
  const say = (text) => (byId("repMsg").textContent = SWB.catalog.translate(text));
  const name = SWB.tools.replayFile(replay);
  try {
    /* dans Claude : son propre bouton d'enregistrement */
    const downloads = window.claude?.use ? await window.claude.use("downloads").catch(() => null) : null;
    if (downloads) {
      await downloads.save({ filename: name, data: replay.blob });
      return say("Vidéo enregistrée.");
    }
    /* sur téléphone : la feuille de partage, avec « Enregistrer la vidéo » et les applis */
    const file = new File([replay.blob], name, { type: replay.mime });
    if (matchMedia("(pointer: coarse)").matches && navigator.canShare?.({ files: [file] })) {
      await navigator.share({ files: [file] });
      return say("Vidéo partagée.");
    }
    const link = document.createElement("a");
    link.href = URL.createObjectURL(replay.blob);
    link.download = name;
    link.click();
    setTimeout(() => URL.revokeObjectURL(link.href), 60000);
    say("Vidéo enregistrée.");
  } catch (err) {
    if (err?.code !== "declined" && err?.name !== "AbortError") {
      say("Enregistrement impossible : " + (err?.message || err?.code || "erreur"));
    }
  }
};

/* ----- l'écran ----- */

SWB.tools.replayQuality = function (replay) {
  if (!replay.shots) return "";
  const rate = Math.round(replay.shots / Math.max(0.1, replay.dur));
  const size = `${replay.width} × ${replay.height}`;
  const lost =
    replay.lost === null || replay.lost === undefined
      ? ""
      : replay.lost > 0
        ? ` · ${replay.lost} image${replay.lost > 1 ? "s" : ""} perdue${replay.lost > 1 ? "s" : ""}`
        : " · aucune image perdue";
  return `${size} · ${rate} images par seconde${lost}`;
};

SWB.tools.renderReplays = async function () {
  const make = (tag, className, text) => {
    const element = document.createElement(tag);
    if (className) element.className = className;
    if (text) element.textContent = SWB.catalog.translate(text);
    return element;
  };
  byId("recTog").setAttribute("aria-pressed", save.settings.rec !== "off");
  const replays = await SWB.tools.replaysAll();
  recorder.urls.splice(0).forEach((url) => URL.revokeObjectURL(url));
  byId("repDiag").textContent = [
    recorder.engine && "Enregistreur : " + recorder.engine,
    recorder.idbOk === false && "vidéos gardées jusqu'à la fermeture du jeu seulement",
    recorder.err,
    recorder.warn,
  ]
    .filter(Boolean)
    .join(" · ");
  byId("repMsg").textContent =
    SWB.tools.webcodecsSupport() || SWB.tools.recorderSupport()
      ? replays.length
        ? ""
        : "Aucun replay pour l'instant. Lance une partie : elle sera enregistrée automatiquement."
      : "Ce navigateur ne permet pas de filmer le jeu.";
  const list = byId("repList");
  list.textContent = "";
  for (const replay of replays) {
    const card = make("div", "rep");
    const video = make("video");
    Object.assign(video, { controls: true, playsInline: true, preload: "metadata" });
    video.src = URL.createObjectURL(replay.blob);
    recorder.urls.push(video.src);
    const broken = make(
      "p",
      "small",
      "Aperçu impossible sur cet appareil, mais le fichier existe : enregistre-le pour le lire dans ta galerie.",
    );
    broken.hidden = true;
    video.addEventListener("error", () => (broken.hidden = false));
    if (replay.width && !replay.dual) video.style.aspectRatio = `${replay.width} / ${replay.height}`;
    if (replay.dual) {
      /* anciennes vidéos à deux vues : on ne montre que le côté du joueur */
      const crop = make("div", "repdual");
      crop.appendChild(video);
      card.appendChild(crop);
    } else card.appendChild(video);
    const facts = make("div", "rm");
    facts.appendChild(make("b", "", replay.mode));
    const minutes = Math.floor(replay.dur / 60);
    for (const text of [
      replay.score && replay.score !== "-" ? `Score ${replay.score}` : "",
      `${minutes}:${String(Math.floor(replay.dur % 60)).padStart(2, "0")}`,
      new Date(replay.at).toLocaleString("fr-FR", {
        day: "2-digit",
        month: "2-digit",
        hour: "2-digit",
        minute: "2-digit",
      }),
      `${(replay.size / 1048576).toFixed(1).replace(".", ",")} Mo`,
      SWB.tools.replayQuality(replay),
    ]) {
      if (text) facts.appendChild(make("span", "", text));
    }
    const actions = make("div", "ra");
    const keep = make("button", "cta", "Enregistrer la vidéo");
    const drop = make("button", "ghost", "Supprimer");
    keep.type = drop.type = "button";
    keep.addEventListener("click", () => SWB.tools.replaySend(replay));
    drop.addEventListener("click", async () => {
      await SWB.tools.replayDelete(replay.id);
      SWB.tools.renderReplays();
      SWB.tools.replayCount();
    });
    actions.append(keep, drop);
    card.append(broken, facts, actions);
    list.appendChild(card);
  }
};
