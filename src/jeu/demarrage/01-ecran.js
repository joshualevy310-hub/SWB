/* Toile de jeu, couleurs et préférences du système */

window.swbDiagnostics = () => [...incidentCounts.values()].map((o) => ({ ...o }));
let saveFailureReason = false;
const ringCanvas = document.getElementById("ring");
let ctx = ringCanvas.getContext("2d");
const rootStyle = getComputedStyle(document.documentElement);

const COLORS = {
  night: cssVar("--night"),
  navy: cssVar("--navy"),
  mat: cssVar("--mat"),
  edge: cssVar("--mat-edge"),
  rope: cssVar("--rope"),
  ink: cssVar("--ink"),
  blue: cssVar("--blue"),
  red: cssVar("--red"),
  teal: cssVar("--teal"),
  gold: cssVar("--gold"),
  text: cssVar("--text"),
  muted: cssVar("--muted"),
};

let reducedMotion = matchMedia("(prefers-reduced-motion: reduce)").matches;
