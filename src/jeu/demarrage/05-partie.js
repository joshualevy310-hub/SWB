/* L'état de la partie en cours */

const game = {
  mode: "menu",
  game: "classic",
  t: 0,
  vt: 0,
  hp: 100,
  score: 0,
  streak: 0,
  dodges: 0,
  perfects: 0,
  feintsRead: 0,
  round: 1,
  roundDodges: 0,
  roundHits: 0,
  runCoins: 0,
  speed: 1,
  wave: 1,
  enemies: [],
  kos: 0,
  counters: 0,
  waveClearAt: 0,
  punch: null,
  punchUntil: 0,
  player: {
    stance: "center",
    held: false,
    minUntil: 0,
    inputAt: 0,
    stunUntil: 0,
    ox: 0,
    oy: 0,
    sc: 1,
    sq: 0,
    hitUntil: 0,
    hitDir: 0,
    phys: newHairPhysics(),
  },
  bot: {
    phase: "idle",
    start: 0,
    dur: 900,
    strike: 170,
    att: null,
    side: 1,
    queue: [],
    chainPos: 0,
    chainLen: 1,
    feint: false,
    trapped: false,
    dodged: false,
  },
  fx: [],
  shake: 0,
  flash: 0,
};

["touchend", "click", "keydown"].forEach((o) =>
  document.addEventListener(o, () => SWB.engine.audio(), { passive: true, capture: true }),
);

/* jeu quitté ou mis de côté en plein combat : rien ne se perd */
addEventListener("pagehide", () => SWB.engine.persistLate(true));
document.addEventListener("visibilitychange", () => {
  if (document.hidden) SWB.engine.persistLate(true);
});

document.addEventListener("visibilitychange", () => {
  if (document.visibilityState === "visible" && audioCtx && audioCtx.state !== "running")
    try {
      audioCtx.resume().catch((err) => SWB.engine.reportIncident("P5074", err));
    } catch (err) {
      SWB.engine.reportIncident("016-audio.1", err);
    }
});
