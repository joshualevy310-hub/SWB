/* La cuisine de « Prépare ta défaite » : décor, meubles, ustensiles. Tout est dessiné en « unités de corps » :
   1 = un douzième d'écran environ, y = 0 au sol et négatif vers le haut. */

const COOK_FONT = '"Anton", "Barlow Condensed", "Arial Narrow", sans-serif';
const COOK_STEEL = "#c4ced9";
const BATTER = "#ff9dbb";
const CAKE_CRUST = "#f0708f";

const kitchen = {
  /* une forme pleine, bordée d'encre */
  shape(pen, fill, path, line = 0.06) {
    pen.beginPath();
    path(pen);
    if (fill) {
      pen.fillStyle = fill;
      pen.fill();
    }
    if (line) {
      pen.strokeStyle = COLORS.ink;
      pen.lineWidth = line;
      pen.stroke();
    }
  },
  box(pen, x, y, w, h, r, fill, line) {
    kitchen.shape(pen, fill, (ink) => ink.roundRect(x, y, w, h, r), line);
  },
  dot(pen, x, y, r, fill, line = 0) {
    kitchen.shape(pen, fill, (ink) => ink.arc(x, y, Math.max(0.001, r), 0, Math.PI * 2), line);
  },
  oval(pen, x, y, rx, ry, fill, line = 0) {
    kitchen.shape(pen, fill, (ink) => ink.ellipse(x, y, rx, ry, 0, 0, Math.PI * 2), line);
  },
  /* un mot, réduit s'il dépasse la place donnée */
  word(pen, text, x, y, size, fill, room = 99, outline = 0) {
    const said = SWB.catalog.translate(text);
    pen.save();
    pen.translate(x, y);
    pen.scale(size / 100, size / 100);
    pen.font = "100px " + COOK_FONT;
    pen.textAlign = "center";
    pen.textBaseline = "middle";
    const fit = Math.min(1, (room * 100) / size / Math.max(1, pen.measureText(said).width));
    pen.scale(fit, fit);
    pen.lineJoin = "round";
    if (outline) {
      pen.strokeStyle = COLORS.ink;
      pen.lineWidth = outline * 100;
      pen.strokeText(said, 0, 4);
    }
    pen.fillStyle = fill;
    pen.fillText(said, 0, 4);
    pen.restore();
  },

  /* ----- le mur et le sol, peints une seule fois ----- */

  wall(pen, x0, x1, top) {
    const ledge = -4.55;
    pen.fillStyle = "#7d1b28";
    pen.fillRect(x0, top, x1 - x0, ledge - top);
    pen.fillStyle = "#8d2230";
    for (let x = Math.floor(x0); x < x1; x += 0.9) pen.fillRect(x, top, 0.45, ledge - top);
    /* carrelage */
    pen.fillStyle = "#d8c4a4";
    pen.fillRect(x0, ledge, x1 - x0, -0.5 - ledge);
    const tint = ["#f6ead6", "#f3e5ce", "#faf1e1", "#efe0c8"];
    for (let row = 0; row < 14; row++)
      for (let col = Math.floor(x0 / 0.62) - 1; col * 0.62 < x1; col++) {
        const x = (col + (row % 2) / 2) * 0.62;
        pen.fillStyle = tint[Math.abs(col * 7 + row * 5) % 4];
        pen.beginPath();
        pen.roundRect(x + 0.018, ledge + 0.1 + row * 0.29, 0.584, 0.254, 0.03);
        pen.fill();
      }
    pen.fillStyle = "rgba(90,40,30,.16)";
    pen.fillRect(x0, ledge + 0.1, x1 - x0, 0.16);
    kitchen.box(pen, x0 - 1, ledge - 0.12, x1 - x0 + 2, 0.24, 0, "#e9b44c");
    /* plinthe */
    kitchen.box(pen, x0 - 1, -0.72, x1 - x0 + 2, 0.24, 0, "#4b1620");
  },
  floor(pen, x0, x1, bottom) {
    pen.fillStyle = "#f1e2c9";
    pen.fillRect(x0, -0.5, x1 - x0, bottom + 0.5);
    const rows = [-0.5, -0.22, 0.16, 0.68, 1.4, 2.4, 3.8, 5.8, 8.6];
    const spread = (y) => 1 + (y + 0.5) * 0.3;
    const middle = 1.9;
    pen.fillStyle = "#a92a38";
    for (let row = 0; row < rows.length - 1 && rows[row] < bottom; row++)
      for (let col = -26; col < 26; col++) {
        if ((col + row) % 2) continue;
        const [up, down] = [rows[row], rows[row + 1]];
        const at = (n, y) => middle + n * 0.74 * spread(y);
        if (at(col + 1, down) < x0 && at(col + 1, up) < x0) continue;
        if (at(col, up) > x1 && at(col, down) > x1) continue;
        pen.beginPath();
        pen.moveTo(at(col, up), up);
        pen.lineTo(at(col + 1, up), up);
        pen.lineTo(at(col + 1, down), down);
        pen.lineTo(at(col, down), down);
        pen.fill();
      }
    const shade = pen.createLinearGradient(0, -0.5, 0, 0.5);
    shade.addColorStop(0, "rgba(40,8,14,.5)");
    shade.addColorStop(1, "rgba(40,8,14,0)");
    pen.fillStyle = shade;
    pen.fillRect(x0, -0.5, x1 - x0, 1);
  },
  jar(pen, x, y, w, h, fill, lid) {
    kitchen.box(pen, x - w / 2, y - h, w, h, 0.09, "#dff0f2");
    pen.fillStyle = fill;
    pen.fillRect(x - w / 2 + 0.05, y - h * 0.66, w - 0.1, h * 0.66 - 0.05);
    pen.fillStyle = "rgba(255,255,255,.55)";
    pen.fillRect(x - w / 2 + 0.07, y - h + 0.08, 0.07, h - 0.2);
    kitchen.box(pen, x - w * 0.56, y - h - 0.12, w * 1.12, 0.17, 0.05, lid);
  },
  shelf(pen, x, y, w) {
    pen.fillStyle = "rgba(30,4,10,.35)";
    pen.fillRect(x - w / 2 + 0.05, y + 0.14, w, 0.12);
    kitchen.box(pen, x - w / 2, y, w, 0.15, 0.03, "#b9743a");
  },
  pan(pen, x, y, r, fill) {
    pen.strokeStyle = COLORS.ink;
    pen.lineCap = "round";
    pen.lineWidth = 0.17;
    SWB.engine.line(pen, x, y, x, y + 0.62);
    pen.strokeStyle = "#5a4a48";
    pen.lineWidth = 0.09;
    SWB.engine.line(pen, x, y, x, y + 0.62);
    kitchen.dot(pen, x, y + 0.55 + r, r, fill, 0.06);
    kitchen.dot(pen, x, y + 0.55 + r, r * 0.72, "rgba(0,0,0,.18)");
    pen.strokeStyle = "rgba(255,255,255,.5)";
    pen.lineWidth = 0.05;
    pen.beginPath();
    pen.arc(x, y + 0.55 + r, r * 0.84, 3.5, 4.5);
    pen.stroke();
  },
  /* l'ardoise : le plat du jour, c'est l'adversaire (son portrait est peint par la mise en scène) */
  board(pen, x, y) {
    pen.fillStyle = "rgba(30,4,10,.35)";
    pen.fillRect(x - 0.72, y - 0.9, 1.56, 2.02);
    kitchen.box(pen, x - 0.8, y - 1, 1.6, 2, 0.08, "#c98a4b");
    kitchen.box(pen, x - 0.68, y - 0.88, 1.36, 1.76, 0.04, "#23332f", 0.04);
    kitchen.word(pen, "PLAT DU JOUR", x, y - 0.68, 0.25, "#fff4dd", 1.22);
    pen.strokeStyle = "#e9b44c";
    pen.lineWidth = 0.025;
    SWB.engine.line(pen, x - 0.5, y - 0.49, x + 0.5, y - 0.49);
    kitchen.word(pen, "TA DÉFAITE", x, y + 0.7, 0.23, "#ff8ea4", 1.22);
  },
  window(pen, x, y) {
    kitchen.box(pen, x - 1.1, y - 1.1, 2.2, 2.2, 0.06, "#f1e2c9");
    const night = pen.createLinearGradient(0, y - 1, 0, y + 1);
    night.addColorStop(0, "#1b2350");
    night.addColorStop(1, "#d0607c");
    kitchen.box(pen, x - 0.94, y - 0.94, 1.88, 1.88, 0.02, night, 0.04);
    pen.fillStyle = "#141b3c";
    [0.5, 0.9, 0.35, 0.72, 0.55, 1].forEach((h, i) => pen.fillRect(x - 0.92 + i * 0.31, y + 0.92 - h, 0.29, h));
    kitchen.dot(pen, x + 0.5, y - 0.52, 0.17, "#fff1c4");
    pen.strokeStyle = "#f1e2c9";
    pen.lineWidth = 0.09;
    SWB.engine.line(pen, x, y - 0.94, x, y + 0.94);
    SWB.engine.line(pen, x - 0.94, y, x + 0.94, y);
  },
  fridge(pen, x) {
    kitchen.box(pen, x - 0.95, -4.9, 1.9, 4.75, 0.16, "#bfe0e2");
    pen.strokeStyle = COLORS.ink;
    pen.lineWidth = 0.05;
    SWB.engine.line(pen, x - 0.95, -3.35, x + 0.95, -3.35);
    pen.fillStyle = "rgba(255,255,255,.4)";
    pen.fillRect(x - 0.82, -4.75, 0.14, 4.4);
    kitchen.box(pen, x + 0.55, -4.3, 0.14, 0.7, 0.07, COOK_STEEL, 0.04);
    kitchen.box(pen, x + 0.55, -3.1, 0.14, 1.1, 0.07, COOK_STEEL, 0.04);
    kitchen.word(pen, "SWB", x - 0.1, -4.1, 0.42, "#c22a3a");
  },
  hood(pen, x) {
    kitchen.box(pen, x - 0.42, -9, 0.84, 3.4, 0.02, "#aeb9c6");
    kitchen.shape(pen, COOK_STEEL, (ink) => {
      ink.moveTo(x - 0.5, -6.05);
      ink.lineTo(x + 0.5, -6.05);
      ink.lineTo(x + 1.2, -5.2);
      ink.lineTo(x + 1.2, -4.95);
      ink.lineTo(x - 1.2, -4.95);
      ink.lineTo(x - 1.2, -5.2);
      ink.closePath();
    });
    pen.fillStyle = "rgba(255,255,255,.4)";
    pen.fillRect(x - 1.1, -5.17, 2.2, 0.06);
  },

  /* ----- les meubles ----- */

  counter(pen) {
    pen.fillStyle = "rgba(40,8,14,.35)";
    pen.fillRect(-2.1, 0.2, 4.1, 0.16);
    kitchen.box(pen, -2, -1.62, 3.9, 1.9, 0.05, "#1f6470");
    pen.fillStyle = "#184f59";
    pen.fillRect(-1.97, 0.06, 3.84, 0.2);
    for (const x of [-1.86, -0.62, 0.62]) {
      kitchen.box(pen, x, -1.36, 1.14, 1.3, 0.05, "#2b7f8c", 0.04);
      kitchen.box(pen, x + 0.14, -1.22, 0.86, 1.02, 0.04, "#25717d", 0.03);
      kitchen.dot(pen, x + 0.98, -0.72, 0.07, "#f0bb4f", 0.035);
    }
    kitchen.box(pen, -2.12, -1.8, 4.14, 0.24, 0.07, "#f7efe2");
    pen.fillStyle = "rgba(120,80,60,.25)";
    pen.fillRect(-2.06, -1.62, 4.02, 0.05);
  },
  /* `open` : 0 fermé, 1 ouvert ; `glow` : il chauffe ; `rise` : le gâteau gonfle ; `clang` : la cloche tremble */
  oven(pen, { x, open, glow, rise, inside, clang }) {
    pen.save();
    pen.translate(x, 0);
    pen.fillStyle = "rgba(40,8,14,.35)";
    pen.fillRect(-1.12, -0.02, 2.3, 0.14);
    for (const side of [-0.8, 0.8]) kitchen.box(pen, side - 0.12, -0.22, 0.24, 0.26, 0.03, "#3b2a30");
    kitchen.box(pen, -1.05, -3.05, 2.1, 2.92, 0.12, "#d5303f");
    pen.fillStyle = "rgba(255,255,255,.22)";
    pen.fillRect(-0.96, -2.95, 0.12, 2.6);
    kitchen.box(pen, -1.14, -3.17, 2.28, 0.2, 0.06, COOK_STEEL);
    /* la cloche du minuteur */
    pen.save();
    pen.translate(0.62, -3.16);
    pen.rotate(clang);
    kitchen.shape(pen, "#f0bb4f", (ink) => {
      ink.moveTo(-0.36, 0);
      ink.arc(0, 0, 0.36, Math.PI, 0);
      ink.closePath();
    });
    kitchen.dot(pen, 0, -0.4, 0.08, COOK_STEEL, 0.04);
    pen.fillStyle = "rgba(255,255,255,.6)";
    pen.fillRect(-0.22, -0.2, 0.07, 0.13);
    pen.restore();
    /* une casserole sur le feu */
    kitchen.box(pen, -0.85, -3.55, 0.8, 0.4, 0.06, "#4d5c70");
    kitchen.box(pen, -0.92, -3.62, 0.94, 0.12, 0.05, "#7a8ba1");
    kitchen.dot(pen, -0.45, -3.68, 0.07, COLORS.ink);
    kitchen.box(pen, -0.92, -2.84, 1.84, 0.46, 0.06, "#f7efe2", 0.045);
    for (const [i, at] of [-0.66, -0.24, 0.24, 0.66].entries()) {
      kitchen.dot(pen, at, -2.61, 0.13, "#3b2a30", 0.03);
      pen.strokeStyle = "#fff";
      pen.lineWidth = 0.035;
      const turn = -1.6 + (glow ? 1.1 + i * 0.5 : 0);
      SWB.engine.line(pen, at, -2.61, at + Math.cos(turn) * 0.1, -2.61 + Math.sin(turn) * 0.1);
    }
    /* la bouche du four */
    kitchen.box(pen, -0.86, -2.2, 1.72, 1.62, 0.07, "#2a1016");
    if (glow > 0) {
      const heat = pen.createRadialGradient(0, -1.1, 0.1, 0, -1.2, 1.25);
      heat.addColorStop(0, `rgba(255,214,110,${0.95 * glow})`);
      heat.addColorStop(0.6, `rgba(255,120,40,${0.8 * glow})`);
      heat.addColorStop(1, `rgba(160,20,20,${0.5 * glow})`);
      pen.fillStyle = heat;
      pen.fillRect(-0.8, -2.14, 1.6, 1.5);
    }
    pen.strokeStyle = "#8f99a6";
    pen.lineWidth = 0.04;
    SWB.engine.line(pen, -0.82, -0.95, 0.82, -0.95);
    if (inside) {
      pen.save();
      pen.translate(0, -1.17);
      kitchen.tin(pen, rise > 0 ? "cake" : "batter", 0, rise);
      pen.restore();
    }
    const shut = 1 - open;
    if (shut > 0.02) {
      /* la porte bascule vers le bas */
      const top = lerp(-0.42, -2.26, shut);
      const lean = 0.16 * open;
      kitchen.shape(pen, "#b72433", (ink) => {
        ink.moveTo(-0.92 - lean, top);
        ink.lineTo(0.92 + lean, top);
        ink.lineTo(0.9, -0.5);
        ink.lineTo(-0.9, -0.5);
        ink.closePath();
      });
      if (shut > 0.6) {
        const tall = -0.72 - top - 0.36;
        pen.save();
        kitchen.box(pen, -0.64, top + 0.42, 1.28, tall - 0.12, 0.08, glow ? "#5d1a14" : "#2a1016", 0.05);
        pen.clip();
        if (glow > 0) {
          pen.fillStyle = `rgba(255,160,60,${0.85 * glow})`;
          pen.fillRect(-0.7, top, 1.4, 2);
          pen.save();
          pen.translate(0, -1.02);
          kitchen.tin(pen, "cake", 0, rise);
          pen.restore();
        }
        pen.fillStyle = "rgba(255,255,255,.2)";
        pen.beginPath();
        pen.moveTo(-0.5, top + 0.4);
        pen.lineTo(-0.2, top + 0.4);
        pen.lineTo(-0.6, -0.7);
        pen.lineTo(-0.9, -0.7);
        pen.fill();
        pen.restore();
      }
      kitchen.box(pen, -0.7 - lean, top + 0.14, 1.4 + 2 * lean, 0.13, 0.06, COOK_STEEL, 0.045);
    } else {
      kitchen.shape(pen, "#b72433", (ink) => {
        ink.moveTo(-0.9, -0.5);
        ink.lineTo(0.9, -0.5);
        ink.lineTo(1.16, -0.02);
        ink.lineTo(-1.16, -0.02);
        ink.closePath();
      });
      kitchen.shape(
        pen,
        `rgba(255,190,110,${0.25 + 0.45 * glow})`,
        (ink) => {
          ink.moveTo(-0.62, -0.42);
          ink.lineTo(0.62, -0.42);
          ink.lineTo(0.78, -0.14);
          ink.lineTo(-0.78, -0.14);
          ink.closePath();
        },
        0.04,
      );
    }
    pen.restore();
  },
  clock(pen, x, y, turns) {
    kitchen.dot(pen, x + 0.05, y + 0.07, 0.56, "rgba(30,4,10,.35)");
    kitchen.dot(pen, x, y, 0.55, "#e9b44c", 0.06);
    kitchen.dot(pen, x, y, 0.44, "#fffaf0", 0.04);
    pen.strokeStyle = COLORS.ink;
    pen.lineCap = "round";
    pen.lineWidth = 0.035;
    for (let i = 0; i < 12; i++) {
      const [c, s] = [Math.cos(i * 0.5236), Math.sin(i * 0.5236)];
      SWB.engine.line(pen, x + c * 0.35, y + s * 0.35, x + c * 0.39, y + s * 0.39);
    }
    for (const [turn, long, wide] of [
      [turns, 0.32, 0.05],
      [turns / 12 + 0.8, 0.2, 0.07],
    ]) {
      const angle = turn * Math.PI * 2 - Math.PI / 2;
      pen.lineWidth = wide;
      SWB.engine.line(pen, x, y, x + Math.cos(angle) * long, y + Math.sin(angle) * long);
    }
    kitchen.dot(pen, x, y, 0.05, "#d5303f");
  },

  /* ----- les ustensiles, dessinés autour de (0, 0) ----- */

  /* le moule : 0, 0 au milieu ; `hot` : il rougit ; `rise` : le gâteau dépasse */
  tin(pen, fill, hot = 0, rise = 0) {
    if (fill === "cake") {
      const top = -0.1 - 0.42 * rise;
      kitchen.shape(pen, CAKE_CRUST, (ink) => {
        ink.moveTo(-0.5, -0.12);
        ink.bezierCurveTo(-0.62, top - 0.06, -0.3, top - 0.12, 0, top - 0.1);
        ink.bezierCurveTo(0.3, top - 0.12, 0.62, top - 0.06, 0.5, -0.12);
        ink.closePath();
      });
      pen.strokeStyle = "rgba(255,240,240,.75)";
      pen.lineCap = "round";
      pen.lineWidth = 0.05;
      if (rise > 0.4) SWB.engine.line(pen, -0.26, top + 0.06, -0.08, top + 0.01, 0.04, top + 0.06);
    } else {
      kitchen.oval(pen, 0, -0.17, 0.52, 0.1, fill === "batter" ? BATTER : "#6d7885", 0.05);
    }
    kitchen.shape(pen, COOK_STEEL, (ink) => {
      ink.moveTo(-0.55, -0.17);
      ink.quadraticCurveTo(0, 0, 0.55, -0.17);
      ink.lineTo(0.44, 0.22);
      ink.quadraticCurveTo(0, 0.33, -0.44, 0.22);
      ink.closePath();
    });
    if (hot > 0) {
      pen.fillStyle = `rgba(255,60,20,${0.75 * hot})`;
      pen.fill();
    }
    pen.fillStyle = "rgba(255,255,255,.65)";
    pen.beginPath();
    pen.ellipse(-0.33, 0.06, 0.045, 0.13, 0.2, 0, Math.PI * 2);
    pen.fill();
  },
  /* le bol, posé sur (0, 0) : le fond et la pâte d'abord, la coque ensuite */
  bowlBack(pen, color, level) {
    kitchen.oval(pen, 0, -0.76, 0.8, 0.17, "#1c4d86", 0.06);
    if (!color) return;
    pen.save();
    pen.beginPath();
    pen.ellipse(0, -0.76, 0.77, 0.145, 0, 0, Math.PI * 2);
    pen.clip();
    kitchen.oval(pen, 0, -0.7 - 0.06 * level, 0.72, 0.13, color);
    pen.restore();
  },
  bowlFront(pen) {
    kitchen.shape(pen, "#2f7fd6", (ink) => {
      ink.moveTo(-0.8, -0.76);
      ink.quadraticCurveTo(0, -0.43, 0.8, -0.76);
      ink.bezierCurveTo(0.76, -0.2, 0.44, -0.02, 0.3, 0);
      ink.lineTo(-0.3, 0);
      ink.bezierCurveTo(-0.44, -0.02, -0.76, -0.2, -0.8, -0.76);
      ink.closePath();
    });
    pen.strokeStyle = "rgba(255,255,255,.85)";
    pen.lineWidth = 0.07;
    pen.lineCap = "round";
    pen.beginPath();
    pen.moveTo(-0.66, -0.4);
    pen.quadraticCurveTo(0, -0.1, 0.66, -0.4);
    pen.stroke();
  },
  egg(pen) {
    kitchen.shape(pen, "#fff3e0", (ink) => {
      ink.moveTo(0, -0.27);
      ink.bezierCurveTo(0.16, -0.27, 0.22, -0.02, 0.22, 0.06);
      ink.bezierCurveTo(0.22, 0.28, -0.22, 0.28, -0.22, 0.06);
      ink.bezierCurveTo(-0.22, -0.02, -0.16, -0.27, 0, -0.27);
    });
    pen.fillStyle = "rgba(255,255,255,.9)";
    pen.beginPath();
    pen.ellipse(-0.08, -0.06, 0.04, 0.08, 0.3, 0, Math.PI * 2);
    pen.fill();
  },
  /* une demi-coquille : l'intérieur, puis le dehors avec son bord cassé */
  shell(pen, side) {
    kitchen.shape(
      pen,
      "#d9c3a0",
      (ink) => {
        ink.moveTo(-0.21, 0);
        ink.quadraticCurveTo(0, side * -0.14, 0.21, 0);
        ink.quadraticCurveTo(0, side * 0.16, -0.21, 0);
      },
      0.045,
    );
    kitchen.shape(
      pen,
      "#fff3e0",
      (ink) => {
        ink.moveTo(-0.21, 0);
        ink.lineTo(-0.11, side * 0.1);
        ink.lineTo(-0.02, side * 0.03);
        ink.lineTo(0.09, side * 0.1);
        ink.lineTo(0.21, 0);
        ink.bezierCurveTo(0.21, side * 0.24, 0.1, side * 0.31, 0, side * 0.31);
        ink.bezierCurveTo(-0.1, side * 0.31, -0.21, side * 0.24, -0.21, 0);
      },
      0.045,
    );
  },
  whisk(pen) {
    pen.lineCap = "round";
    pen.strokeStyle = COLORS.ink;
    pen.lineWidth = 0.13;
    for (const wide of [0.26, 0.1]) {
      pen.beginPath();
      pen.moveTo(0, 0.28);
      pen.bezierCurveTo(-wide * 1.5, 0.6, -wide * 1.3, 1.08, 0, 1.08);
      pen.bezierCurveTo(wide * 1.3, 1.08, wide * 1.5, 0.6, 0, 0.28);
      pen.stroke();
    }
    pen.strokeStyle = "#eef3f8";
    pen.lineWidth = 0.055;
    for (const wide of [0.26, 0.1]) {
      pen.beginPath();
      pen.moveTo(0, 0.28);
      pen.bezierCurveTo(-wide * 1.5, 0.6, -wide * 1.3, 1.08, 0, 1.08);
      pen.bezierCurveTo(wide * 1.3, 1.08, wide * 1.5, 0.6, 0, 0.28);
      pen.stroke();
    }
    kitchen.box(pen, -0.09, -0.42, 0.18, 0.74, 0.08, "#d5303f", 0.05);
  },
  /* les ingrédients se tiennent tête en bas : (0, 0) = le goulot, le corps au-dessus */
  flour(pen) {
    kitchen.shape(pen, "#e8d3ae", (ink) => {
      ink.moveTo(-0.3, 0);
      ink.lineTo(0.3, 0);
      ink.lineTo(0.4, -0.2);
      ink.lineTo(0.38, -0.98);
      ink.lineTo(-0.38, -0.98);
      ink.lineTo(-0.4, -0.2);
      ink.closePath();
    });
    kitchen.box(pen, -0.34, -0.8, 0.68, 0.46, 0.03, "#fffaf0", 0.03);
  },
  bottle(pen, glass, cap, wide = 0.3) {
    kitchen.shape(pen, glass, (ink) => {
      ink.moveTo(-0.11, -0.12);
      ink.lineTo(-0.11, -0.24);
      ink.quadraticCurveTo(-wide, -0.32, -wide, -0.5);
      ink.lineTo(-wide, -1.08);
      ink.lineTo(wide, -1.08);
      ink.lineTo(wide, -0.5);
      ink.quadraticCurveTo(wide, -0.32, 0.11, -0.24);
      ink.lineTo(0.11, -0.12);
      ink.closePath();
    });
    pen.fillStyle = "rgba(255,255,255,.55)";
    pen.fillRect(-wide + 0.07, -1.02, 0.07, 0.5);
    kitchen.box(pen, -0.13, -0.16, 0.26, 0.16, 0.03, cap, 0.05);
    kitchen.box(pen, -wide + 0.02, -0.94, 2 * wide - 0.04, 0.38, 0.02, "#fffaf0", 0.03);
  },
  salt(pen) {
    kitchen.shape(pen, "#f6fbff", (ink) => {
      ink.moveTo(-0.2, -0.2);
      ink.lineTo(-0.3, -0.92);
      ink.lineTo(0.3, -0.92);
      ink.lineTo(0.2, -0.2);
      ink.closePath();
    });
    kitchen.shape(pen, COOK_STEEL, (ink) => {
      ink.moveTo(-0.22, -0.2);
      ink.quadraticCurveTo(-0.2, 0, 0, 0);
      ink.quadraticCurveTo(0.2, 0, 0.22, -0.2);
      ink.closePath();
    });
  },

  /* ----- le costume ----- */

  /* la toque : (0, 0) au centre de la tête, 1 = son rayon ; `squash` : elle s'écrase */
  toque(pen, squash) {
    pen.save();
    pen.translate(0, -0.62);
    pen.scale(1 + 0.35 * squash, 1 - 0.42 * squash);
    const puffs = [
      [-0.66, -1.2, 0.6],
      [0.66, -1.2, 0.6],
      [0, -1.5, 0.76],
    ];
    pen.strokeStyle = COLORS.ink;
    pen.lineWidth = 0.26;
    pen.lineJoin = "round";
    const cloud = new Path2D();
    for (const [x, y, r] of puffs) {
      cloud.moveTo(x + r, y);
      cloud.arc(x, y, r, 0, Math.PI * 2);
    }
    cloud.moveTo(-0.84, 0);
    cloud.lineTo(-0.94, -1.1);
    cloud.lineTo(0.94, -1.1);
    cloud.lineTo(0.84, 0);
    cloud.closePath();
    pen.stroke(cloud);
    pen.fillStyle = "#fdfdfb";
    pen.fill(cloud);
    pen.strokeStyle = "rgba(90,110,140,.42)";
    pen.lineWidth = 0.07;
    pen.lineCap = "round";
    for (const x of [-0.42, 0, 0.42]) SWB.engine.line(pen, x, -0.42, x * 1.2, -1.05);
    pen.restore();
    pen.save();
    pen.translate(0, -0.62);
    kitchen.box(pen, -0.92, -0.34, 1.84, 0.44, 0.1, "#ffffff", 0.12);
    pen.fillStyle = "#d5303f";
    pen.fillRect(-0.86, -0.17, 1.72, 0.12);
    pen.restore();
  },
};

/* la toque et le tablier, posés sur le corps par rendu/combattant.js */
SWB.emotes.drawApron = function (pen, neck, hip, u, wide, chef) {
  if (!(chef.apron > 0)) return;
  const waist = lerp(neck.y, hip.y, 0.72);
  const y = (part) => lerp(neck.y, hip.y, part);
  const x = (part) => lerp(neck.x, hip.x, part);
  const hem = hip.y + 0.72 * u * chef.apron;
  pen.save();
  pen.lineJoin = pen.lineCap = "round";
  pen.strokeStyle = COLORS.ink;
  pen.lineWidth = 0.15 * u;
  const strap = (side) =>
    SWB.engine.line(pen, x(0) + side * 0.24 * u, y(0) - 0.02 * u, x(0.3) + side * 0.34 * u, y(0.32));
  [-1, 1].forEach(strap);
  pen.strokeStyle = "#f4f6f8";
  pen.lineWidth = 0.08 * u;
  [-1, 1].forEach(strap);
  const shape = new Path2D();
  shape.moveTo(x(0.3) - 0.38 * u, y(0.3));
  shape.quadraticCurveTo(x(0.3), y(0.3) + 0.08 * u, x(0.3) + 0.38 * u, y(0.3));
  shape.quadraticCurveTo(x(0.6) + 0.42 * u, y(0.55), x(0.72) + (wide - 0.02) * u, waist);
  shape.lineTo(hip.x + 0.66 * u, hem);
  shape.quadraticCurveTo(hip.x, hem + 0.1 * u, hip.x - 0.66 * u, hem);
  shape.lineTo(x(0.72) - (wide - 0.02) * u, waist);
  shape.quadraticCurveTo(x(0.6) - 0.42 * u, y(0.55), x(0.3) - 0.38 * u, y(0.3));
  shape.closePath();
  pen.strokeStyle = COLORS.ink;
  pen.lineWidth = 0.12 * u;
  pen.stroke(shape);
  pen.fillStyle = "#fbfbf7";
  pen.fill(shape);
  pen.fillStyle = "#d5303f";
  pen.fillRect(x(0.72) - (wide - 0.04) * u, waist - 0.05 * u, 2 * (wide - 0.04) * u, 0.11 * u);
  pen.translate(x(0.5), y(0.52));
  pen.scale(u, u);
  kitchen.word(pen, "SWB", 0, 0, 0.3, "#d5303f");
  for (const [dx, dy, r] of chef.mess || []) kitchen.dot(pen, dx, dy, r, BATTER);
  pen.restore();
};

SWB.emotes.drawToque = function (pen, x, y, r, chef) {
  if (chef.mess?.length) {
    pen.save();
    pen.translate(x, y);
    pen.scale(r, r);
    kitchen.dot(pen, 0.52, 0.3, 0.15, BATTER);
    kitchen.dot(pen, 0.7, 0.12, 0.08, BATTER);
    kitchen.dot(pen, -0.6, 0.42, 0.1, BATTER);
    pen.restore();
  }
  if (chef.toque == null) return;
  pen.save();
  pen.translate(x, y - chef.toque * 2 * r);
  pen.rotate(chef.tilt || 0);
  pen.scale(r, r);
  kitchen.toque(pen, chef.squash || 0);
  pen.restore();
};
