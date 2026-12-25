/* Règle la taille et la qualité de l'image */

let viewW = 300;
let viewH = 400;
let quality = "standard";

try {
  const o = localStorage.getItem("swb-quality");
  if (Object.hasOwn(QUALITY_DPR, o)) {
    quality = o;
  }
} catch {}

let maxDpr = QUALITY_DPR[quality];
const qualitySelect = byId("qualityPick");
qualitySelect.value = quality;

qualitySelect.onchange = () => {
  quality = qualitySelect.value;
  try {
    localStorage.setItem("swb-quality", quality);
  } catch {}
  perf.ready = false;
  SWB.engine.changeDensityControl(QUALITY_DPR[quality]);
};

new ResizeObserver(SWB.engine.resize).observe(ringCanvas);
SWB.engine.resize();
SWB.engine.fitScreen();
window.addEventListener("resize", SWB.engine.fitScreen);
window.addEventListener("orientationchange", () => setTimeout(SWB.engine.fitScreen, 250));

if (window.visualViewport) {
  window.visualViewport.addEventListener("resize", SWB.engine.fitScreen);
}
