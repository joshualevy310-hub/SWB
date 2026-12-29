/* Règle la taille et la qualité de l'image */

let viewW = 300;
let viewH = 400;
let quality = SWB.engine.firstQuality();
let maxDpr = SWB.engine.firstSharpness();
SWB.engine.tameGlow(ctx);

byId("qualityPick").addEventListener("click", (event) => {
  const button = event.target.closest("[data-quality]");
  if (button) SWB.engine.pickQuality(button.dataset.quality);
});

new ResizeObserver(SWB.engine.resize).observe(ringCanvas);
SWB.engine.resize();
SWB.engine.fitScreen();
window.addEventListener("resize", SWB.engine.fitScreen);
window.addEventListener("orientationchange", () => setTimeout(SWB.engine.fitScreen, 250));

if (window.visualViewport) {
  window.visualViewport.addEventListener("resize", SWB.engine.fitScreen);
}
