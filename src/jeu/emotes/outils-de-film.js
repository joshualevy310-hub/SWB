/* Les outils communs aux emotes filmées qui ont leur propre mise en scène : cuisine.js, autographe.js */

const filmKit = (() => {
  const smooth = (t, from, to) => SWB.render.smoothPose((t - from) / (to - from));
  const part = (t, from, to) => clamp((t - from) / (to - from), 0, 1);
  /* un aller-retour : monte de `a` à `b`, redescend de `c` à `d` */
  const hold = (t, a, b, c, d) => smooth(t, a, b) * (1 - smooth(t, c, d));
  /* une valeur le long d'images clés [moment, ...valeurs] */
  const follow = (keys, t) => {
    let i = 0;
    while (i < keys.length - 2 && t >= keys[i + 1][0]) i++;
    const k = smooth(t, keys[i][0], keys[i + 1][0]);
    return keys[i].slice(1).map((value, n) => lerp(value, keys[i + 1][n + 1], k));
  };
  const lively = () => !reducedMotion && save.settings.dshake !== "off";
  const showy = () => save.settings.dfx !== "off";
  const at = (pen, x, y, angle, size, draw) => {
    pen.save();
    pen.translate(x, y);
    if (angle) pen.rotate(angle);
    pen.scale(size, size);
    draw();
    pen.restore();
  };

  /* un nuage : farine, poussière, vapeur */
  const puff = (pen, t, from, x, y, size, color, long = 620) => {
    const k = (t - from) / long;
    if (k <= 0 || k >= 1 || !showy()) return;
    const out = 1 - (1 - k) ** 3;
    const left = k < 0.25 ? 0.6 + 1.6 * k : 1 - ((k - 0.25) / 0.75) ** 1.6;
    pen.fillStyle = color;
    pen.beginPath();
    for (let i = 0; i < 9; i++) {
      const angle = i * 2.4 + from;
      const far = size * (0.2 + out * (0.55 + (i % 3) * 0.26));
      const px = x + Math.cos(angle) * far;
      const py = y + Math.sin(angle) * far * 0.6 - out * size * 0.35;
      const pr = size * 0.36 * left * (1 - (i % 3) * 0.2);
      pen.moveTo(px + pr, py);
      pen.arc(px, py, pr, 0, Math.PI * 2);
    }
    pen.fill();
  };
  /* un cri reste entier à l'écran, quelle que soit la langue : il rétrécit s'il est trop long, puis se décale */
  const insideScreen = (pen, text, x, size) => {
    const { a: unit, e: left } = pen.getTransform();
    const width = pen.canvas.width / unit;
    pen.save();
    pen.font = "100px " + COOK_FONT;
    /* 1,3 : le rebond d'arrivée et le contour */
    const half = (pen.measureText(SWB.catalog.translate(text)).width * size * 1.3) / 200;
    pen.restore();
    const scale = Math.min(1, (0.48 * width) / half);
    const from = -left / unit + half * scale;
    return { scale, shift: clamp(x, from, from + width - 2 * half * scale) - x };
  };
  /* un cri écrit en gros, qui surgit puis s'en va */
  const shout = (pen, t, from, long, text, x, y, size, color, tilt = 0) => {
    const k = (t - from) / long;
    if (k <= 0 || k >= 1) return;
    const pop = k < 0.2 ? 1.25 - 0.25 * (k / 0.2) : 1;
    const fit = insideScreen(pen, text, x, size);
    pen.save();
    pen.globalAlpha *= 1 - smooth(k, 0.75, 1);
    pen.translate(x + fit.shift, y - 0.25 * k);
    pen.rotate(tilt);
    pen.scale(pop * Math.min(1, k * 12), pop * Math.min(1, k * 12));
    kitchen.word(pen, text, 0, 0, size * fit.scale, color, 99, 0.2);
    pen.restore();
  };
  /* les bruits de la scène : [nom unique, moment, bruit, force] */
  const noises = (t, list, r) => {
    for (const [key, when, sound, loud] of list)
      SWB.emotes.cueCinematic(t, key, r, when, () => {
        if (sound === "whoosh") SFX.whoosh();
        else SWB.engine.toonSound(sound, loud);
      });
  };
  return { smooth, part, hold, follow, lively, showy, at, puff, shout, noises };
})();
