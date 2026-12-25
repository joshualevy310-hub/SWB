/* Gestes du navigateur et police des icônes */

try {
  const o = (event) => {
    if (
      typeof game < "u" &&
      (game.mode === "play" || game.mode === "countdown") &&
      (!event.touches || event.touches.length > 1)
    ) {
      event.preventDefault();
    }
  };
  document.addEventListener("gesturestart", o, { passive: false });
  document.addEventListener(
    "touchmove",
    (event) => {
      if (event.touches && event.touches.length > 1) {
        o(event);
      }
    },
    { passive: false },
  );
} catch {}

const iconFontCache = new Map();

try {
  const o = Object.getOwnPropertyDescriptor(CanvasRenderingContext2D.prototype, "font");
  if (o && o.set) {
    Object.defineProperty(CanvasRenderingContext2D.prototype, "font", {
      configurable: true,
      get() {
        return o.get.call(this);
      },
      set(e) {
        if (typeof e != "string" || e.indexOf("SWBSigns") >= 0) {
          o.set.call(this, e);
          return;
        }
        let t = iconFontCache.get(e);
        if (t === undefined) {
          t = e.replace(/(\d(?:\.\d+)?px(?:\/[\d.]+)?\s+)/, "$1SWBSigns, ");
          if (iconFontCache.size < 600) {
            iconFontCache.set(e, t);
          }
        }
        o.set.call(this, t);
      },
    });
  }
  if (document.fonts && document.fonts.load) {
    document.fonts.load("16px SWBSigns", "\uE100");
  }
} catch {}

document.addEventListener("input", (event) => {
  if (event.target.matches("[data-power]")) {
    save.settings.aura483 = +event.target.value;
    save.settings.dauraf = "off";
    SWB.render.syncOutfit();
  }
});

document.addEventListener("change", (event) => {
  if (event.target.matches("[data-power]")) {
    SWB.engine.persist();
  }
});
