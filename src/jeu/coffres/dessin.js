/* Dessin des coffres */

SWB.chests.drawChestBody = function (pen, t, x2, y2, a, l = {}, r = 0) {
  if (!(a > 0)) return;
  const rankChestStyle = t === "rang" ? RANK_CHEST_STYLES[l?.rn] || RANK_CHEST_STYLES.Rookie : null;
  const f = t === "obsidienne";
  const u = t === "hemo";
  const p = t === "sang";
  const c = t === "intelligent";
  const h = t === "legendaire";
  const [g, b, y, v, A] = rankChestStyle
    ? [...rankChestStyle.body, rankChestStyle.band, "#fff5ce", rankChestStyle.band]
    : CHEST_STYLES[t] || ["#c86d31", "#230f10", "#db8a34", "#fff1b1", "#ffc85a"];
  const S = a < 82;
  const P = !reducedMotion && save.settings.dfx !== "off" && !S;
  const x = (P && l?.t) || 0;
  const ratio = clamp(l?.charge || 0, 0, 1);
  const L = P ? 0.5 + 0.5 * Math.sin(x / 460) : 0.5;
  r = clamp(r, 0, 1);
  const R = f || c || u;
  const I = a / (u || p || f ? 236 : 205);
  pen.save();
  try {
    let H = function (Le, Ae, J, Se, ...list) {
      const gradient = pen.createLinearGradient(Le, Ae, J, Se);
      list.forEach((vt, index) => gradient.addColorStop(index / (list.length - 1), vt));
      return gradient;
    };
    let ae = function (color, color2, lineWidth = 2) {
      if (color) {
        pen.fillStyle = color;
        pen.fill();
      }
      if (color2) {
        pen.strokeStyle = color2;
        pen.lineWidth = lineWidth;
        pen.stroke();
      }
    };
    let ee = function (Le, Ae, J, Se) {
      pen.beginPath();
      for (let qe = 0; qe < Le.length; qe += 2) pen.lineTo(Le[qe], Le[qe + 1]);
      pen.closePath();
      ae(Ae, J, Se);
    };
    let re = function (x, y, width, height, radius, ot, vt, it) {
      pen.beginPath();
      pen.roundRect(x, y, width, height, radius);
      ae(ot, vt, it);
    };
    let fe = function (x, y, radiusX, radiusY, qe, ot, vt) {
      pen.beginPath();
      pen.ellipse(x, y, radiusX, radiusY, 0, 0, 7);
      ae(qe, ot, vt);
    };
    let Te = function (Le) {
      for (const side of [-1, 1]) {
        pen.save();
        pen.scale(side, 1);
        Le(side);
        pen.restore();
      }
    };
    let Ee = function (x, y, J) {
      pen.save();
      pen.translate(x, y);
      pen.scale(J, J);
      ee([0, -1, 0.16, -0.17, 0.82, 0, 0.16, 0.17, 0, 1, -0.16, 0.17, -0.82, 0, -0.16, -0.17], "#fffde4");
      pen.restore();
    };
    let je = function (Le, Ae, J, color, alpha) {
      const gradient = pen.createRadialGradient(Le, Ae, 0, Le, Ae, J);
      gradient.addColorStop(0, color);
      gradient.addColorStop(1, color + "00");
      pen.save();
      pen.globalAlpha *= alpha;
      fe(Le, Ae, J, J, gradient);
      pen.restore();
    };
    let tt = function (x, y2, scaleX, scaleY) {
      pen.save();
      pen.translate(x, y2);
      pen.scale(scaleX, scaleY);
      ee([0, -1, 1, -0.14, 0.73, 0.43, 0, 1, -0.73, 0.43, -1, -0.14], A, v, 0.088);
      ee([0, -1, -1, -0.14, -0.34, -0.03], v);
      ee([0, -1, 0.29, -0.1, 1, -0.14], y);
      ee([-1, -0.14, 0, 1, -0.34, -0.03], g);
      ee([1, -0.14, 0, 1, 0.29, -0.1], b);
      ee([0, -0.89, 0.29, -0.1, 0, 0.83, -0.34, -0.03], H(0, -1, 0, 1, "#ffffff", A, g));
      pen.restore();
    };
    var E = H;
    var D = ae;
    var O = ee;
    var $ = re;
    var G = fe;
    var F = Te;
    var V = Ee;
    var U = je;
    var K = tt;
    pen.translate(x2, y2);
    pen.scale(I, I);
    pen.lineJoin = "round";
    pen.lineCap = "round";
    const color = "#0b0818";
    const Ue = H(-36, -55, 0, 67, v, y, b, v, y, b, y);
    const $e = H(0, -29, 0, 55, "#fffccd", "#ffbd53", "#864125", "#fee491", "#db812a");
    fe(0, 69, 100, 9, "#03020b70");
    if (!S) {
      je(0, -17, 134, A, 0.16 + 0.08 * L + 0.26 * ratio);
    }
    const ht = r * (c ? 18 : f ? 35 : u ? 28 : t === "gros" ? 39 : 31) + (P ? Math.sin(r * Math.PI) * 8 : 0);
    const x3 = r * (c ? 16 : R ? 23 : 0);
    if (r > 0 && (fe(0, -11, 94, 5 + 14 * r, color, y, 2), fe(0, -12, 89, 4 + 12 * r, H(0, -30, 0, 6, g, A, v)), P)) {
      pen.save();
      pen.globalAlpha *= r * 0.64;
      for (let Le = -3; Le <= 3; Le++) {
        const Ae = Le * 19;
        ee(
          [Ae - 6, -10, Ae * 1.7 - 15, -147, Ae * 1.7 + 12, -147, Ae + 6, -10],
          H(0, -127, 0, -9, A + "00", A + "62", v),
        );
      }
      pen.restore();
    }
    if (isModeChest({ t })) {
      SWB.chests.drawModeChestBody(pen, t, { open: r, lift: ht, now: x, alive: P, pulse: L, charge: ratio });
    } else if (t === "gros") {
      SWB.wardrobe.forgeCosmetic(pen, -103, -9, 206, 74, false, x);
      pen.save();
      pen.translate(0, -10 - ht);
      pen.scale(1, 1 - 0.42 * r);
      SWB.wardrobe.forgeCosmetic(pen, -103, -45, 206, 45, true, x);
      pen.restore();
    } else {
      if (p || u || f) {
        Te(() => {
          pen.translate(73, 5);
          pen.rotate(-r * 0.26);
          if (p) {
            pen.beginPath();
            pen.moveTo(0, 0);
            pen.quadraticCurveTo(13, -52, 49, -58);
            pen.quadraticCurveTo(31, -26, 45, -8);
            pen.quadraticCurveTo(24, -20, 26, 10);
            pen.quadraticCurveTo(15, 3, 7, 28);
            pen.closePath();
            ae(H(0, -47, 30, 14, A, b), color, 4);
            ee([5, 12, 39, -46, 24, -15], y);
          } else
            for (let i = 0; i < 3; i++) {
              pen.save();
              pen.translate(18 - i * 5, 35 - i * 18);
              pen.rotate(0.66 - i * 0.15);
              if (f) {
                tt(0, -24, 11, 40 + i * 5);
              } else {
                ee([-8, 3, -14, -19, 7, -63, 10, -22, 5, -4], Ue, color, 2.4);
                ee([-8, -3, 6, -55, 2, -16], A);
              }
              pen.restore();
            }
        });
      }
      const Le = f ? 18 : c ? 13 : 7;
      ee(
        [-96, -9, 96, -9, 96, 63 - Le, 96 - Le, 63, Le - 96, 63, -96, 63 - Le],
        H(0, -10, 0, 69, g, b, g, b),
        color,
        5,
      );
      Te(() => {
        ee([0, -6, 94, -6, 89, 19, 14, 54], H(30, -3, 69, 43, g, b), null);
        ee([0, 61, 83, 27, 90, 44, 77, 61], Ue, color, 1.8);
        ee([0, 56, 81, 37, 75, 47], v);
        ee([79, -7, 96, -7, 96, 61 - Le, 96 - Le, 62, 70, 62, 81, 46], Ue, color, 2);
        if (!S) for (const Ae of [4, 45]) fe(88, Ae, 3, 3, v, color, 1.5);
        if (c)
          for (let i = 0; i < 3; i++) {
            const J = 3 + 9 * i;
            ee([22, J + 9, 48, J + 9, 55, J, 73, J], null, A, 1.5);
            fe(72, J, 2, 2, A);
          }
        else if (t === "interdit")
          for (let i = 0; i < 6; i++) {
            pen.save();
            pen.translate(28 + i * 10, 8 + i * 6);
            pen.rotate(0.55);
            fe(0, 0, 8, i % 2 ? 3 : 6, null, color, 6);
            fe(0, 0, 8, i % 2 ? 3 : 6, null, y, 3);
            pen.restore();
          }
        else if (u) {
          ee([21, 37, 48, 3, 68, 0, 49, 17, 62, 15, 32, 42, 44, 22], H(28, 4, 50, 45, v, A, g), color, 1.6);
          ee([43, 22, 73, 3, 68, 21, 49, 34, 61, 17], y);
        } else if (t === "or")
          for (let i = 0; i < 3; i++) {
            const J = 11 + i * 11;
            re(36, J, 36, 9, 4, $e, color, 1.5);
            re(41, J + 2, 18, 1.8, 1, v);
          }
        else if (rankChestStyle?.acc === "belt") {
          ee([15, 6, 95, 0, 95, 31, 42, 38, 12, 30], color, $e, 2);
          for (let i = 0; i < 3; i++) {
            const J = 85 - 10 * i;
            const Se = 1 + 11 * i;
            ee([20, Se + 4, J, Se - 4, J - 9, Se + 5, 28, Se + 13], $e, color, 1.3);
            ee([29, Se + 5, J - 3, Se - 3, J - 11, Se], v);
          }
        } else if (rankChestStyle?.acc === "rivets") {
          re(41, -6, 20, 60, 3, Ue, color, 2);
          for (const Ae of [5, 23, 41]) fe(51, Ae, 4, 4, y, color, 1.8);
        } else if (rankChestStyle) {
          ee([26, 0, 76, 0, 76, 33, 50, 42, 26, 34], b, y, 2);
          for (let i = 0; i < 1 + (Math.max(0, Object.keys(RANK_CHEST_STYLES).indexOf(l?.rn)) % 3); i++) {
            const J = 40 + 10 * i;
            ee([J, 7, J + 8, 17, J, 27, J - 4, 27, J + 2, 17, J - 4, 7], v);
          }
        } else if (t === "perdu")
          for (let i = 0; i < 4; i++) {
            pen.save();
            pen.translate(39 + 11 * i, 29 - 5 * i);
            pen.rotate(-0.8 + i * 0.14);
            fe(0, 0, 4, 10, i % 2 ? "#638746" : "#9db665", b, 1);
            pen.restore();
          }
        else
          for (let i = 0; i < 3; i++) {
            const J = 24 + i * 8;
            const Se = 73 - i * 4;
            const qe = i * 10;
            ee([J, 16 + qe, Se, 0 + qe, Se - 5, 9 + qe, J + 3, 23 + qe], i === 1 ? A : Ue, color, 1.6);
            if (!S) {
              ee([J, 16 + qe, Se, 0 + qe, J + 5, 18 + qe], v);
            }
          }
      });
      Te(() => {
        pen.translate(x3, -10 - ht);
        pen.rotate(R ? r * 0.13 : 0);
        pen.scale(1, 1 - r * 0.38);
        const Ae = h || f ? 54 : 45;
        ee([-0.5, 0, -0.5, -Ae, 70, -Ae, 96, -Ae + 21, 96, 0], H(0, -Ae, 0, 0, y, g, b, g), color, 3);
        ee([0, -Ae, 69, -Ae, 87, -Ae + 15, 0, -Ae + 11], Ue);
        ee([0, -Ae + 3, 67, -Ae + 3, 76, -Ae + 10, 0, -Ae + 6], v);
        ee([20, -10, 68, -Ae + 16, 77, -Ae + 21, 42, -9], y, color, 1.5);
        ee([59, -Ae + 2, 71, -Ae + 2, 97, -Ae + 22, 97, -4, 82, -4, 82, -Ae + 25], Ue, color, 2);
        ee([0, -7, 98, -7, 98, 1, 0, 1], Ue, color, 1.7);
        if (!S) {
          fe(89, -16, 3, 3, v, color, 1);
        }
        if (f || u || h) {
          ee([3, -Ae + 10, 39, -Ae + 20, 7, -12], g, y, 1.6);
        }
        if (rankChestStyle?.acc === "belt") {
          ee([1, -9, 45, -28, 31, -12, 1, -3], $e, color, 1);
          ee([2, -29, 36, -38, 24, -28, 2, -20], v);
        }
        if (t === "luxe") {
          pen.save();
          pen.rotate(-0.15);
          fe(22, -42, 21, 10, "#bc368b", v, 2);
          fe(22, -42, 13, 5, b);
          pen.restore();
        }
      });
      if (u) {
        Te(() => {
          pen.save();
          pen.translate(x3, -ht + 14 * r);
          ee([5, -37, 37, -57, 46, -82, 51, -51, 32, -32, 7, -24], Ue, color, 2.4);
          ee([14, -34, 42, -55, 45, -66, 43, -49], v);
          pen.restore();
        });
      }
      if (h || rankChestStyle?.acc === "crown") {
        pen.save();
        pen.translate(0, -ht + 17 * r);
        ee([-26, -45, -33, -71, -14, -60, 0, -80, 14, -60, 33, -71, 26, -45], $e, color, 2.6);
        tt(0, -58, 5, 8);
        pen.restore();
      }
      if (t === "luxe") {
        tt(0, -52 - ht + 17 * r, 11, 13);
      }
      pen.save();
      pen.translate(0, 15 + 6 * r);
      if (f || u || c || h) {
        ee([0, -41, 39, -4, 27, 24, 0, 46, -27, 24, -39, -4], Ue, color, 3);
        ee([0, -34, 32, -3, 23, 20, 0, 38, -23, 20, -32, -3], b, v, 1.6);
      } else {
        fe(0, 0, 33, 33, Ue, color, 3);
        fe(0, 0, 26, 26, b, v, 1.5);
      }
      if (f || u || h) {
        if (r > 0 && !reducedMotion) {
          pen.save();
          pen.globalAlpha *= r;
          ee([0, -19, 15, 0, 0, 21, -15, 0], g, y, 1.8);
          Ee(0, 0, 11);
          pen.restore();
        }
        pen.translate(0, -(reducedMotion ? 0 : 74 * r));
      }
      if (P) {
        je(0, 0, 43, A, 0.24 + 0.26 * L + 0.36 * ratio);
      }
      if (u || p) {
        pen.beginPath();
        pen.moveTo(0, -24);
        pen.bezierCurveTo(6, -8, 19, -2, 15, 11);
        pen.bezierCurveTo(10, 27, -10, 27, -15, 11);
        pen.bezierCurveTo(-19, -2, -6, -8, 0, -24);
        ae(H(-14, 0, 14, 8, v, A, "#950328"), v, 2);
        fe(-6, 4, 2.5, 6, "#fffada");
      } else if (c) {
        pen.rotate((r * Math.PI) / 2);
        re(-16, -16, 32, 32, 6, g, A, 2);
        tt(0, 0, 9, 13);
      } else if (t === "interdit") {
        fe(0, -4, 10, 12, null, y, 5);
        re(-14, -3, 28, 20, 4, y, color, 2);
        fe(0, 6, 4, 5, b);
      } else if (t === "perdu") {
        pen.rotate(-0.45 + r * 0.88);
        ee([0, -23, 8, 0, 0, 22, -8, 0], v);
        ee([0, -23, 8, 0, -8, 0], A);
      } else if (rankChestStyle?.acc === "belt") {
        fe(0, 0, 24, 24, $e, color, 2);
        fe(0, 0, 19, 19, "#580d1d", v, 1.6);
        ee([-15, -8, -7, -4, 0, -15, 7, -4, 15, -8, 11, 7, -11, 7], $e, v, 1.2);
        re(-10, 10, 20, 3, 1, v);
      } else if (rankChestStyle?.acc === "rivets") {
        fe(0, -6, 9, 10, null, y, 4);
        re(-14, -4, 28, 21, 4, Ue, color, 2);
        fe(0, 4, 4, 4, color);
      } else if (rankChestStyle || t === "or") {
        fe(0, 0, 21, 21, rankChestStyle ? Ue : $e, color, 2);
        const list = [];
        for (let i = 0; i < 10; i++) {
          let Se = (i * Math.PI) / 5;
          let qe = i % 2 ? 7 : 16;
          list.push(qe * Math.sin(Se), -qe * Math.cos(Se));
        }
        ee(list, b, v, 1.5);
      } else tt(0, 0, f ? 21 : 17, f ? 31 : 24);
      if (P) {
        Ee(-8, -11, 3 + 6 * L + ratio * 6);
      }
      pen.restore();
    }
    if (P && (ratio || r)) {
      const Le = ratio * (1 - r) + Math.sin(r * Math.PI);
      pen.save();
      pen.globalAlpha *= Math.min(1, Le);
      je(0, -9, 83, A, 0.7);
      re(-94, -11, 188, 3, 1, v);
      Te(() => Ee(87 * ratio, -10, 11));
      pen.restore();
    }
  } finally {
    pen.restore();
  }
};

SWB.chests.drawLid = function (e, t, reducedMotion) {
  const ratio = clamp(t / (reducedMotion ? 340 : CHEST_LID_TIMES[e] || 900), 0, 1);
  const a = reducedMotion ? 0.12 : e === "gros" ? 0.43 : e === "intelligent" ? 0.26 : 0.34;
  const ratio2 = clamp((ratio - a) / (1 - a), 0, 1);
  const r = reducedMotion
    ? ratio2
    : e === "intelligent"
      ? ratio2 * ratio2 * (3 - 2 * ratio2)
      : e === "gros"
        ? 1 - (1 - ratio2) ** 2
        : 1 - (1 - ratio2) ** 3;
  return { charge: reducedMotion ? 0 : Math.min(1, ratio / a), burst: ratio >= a, k: r, done: ratio >= 1 };
};

SWB.chests.drawChestScene = function (pen, clientWidth, clientHeight, color, now) {
  const l = clientWidth / 2;
  const y = clientHeight * 0.86;
  const gradient = pen.createLinearGradient(l, 0, l, y);
  gradient.addColorStop(0, "rgba(255,255,255,0.16)");
  gradient.addColorStop(1, "rgba(255,255,255,0)");
  pen.fillStyle = gradient;
  pen.beginPath();
  pen.moveTo(l - clientWidth * 0.06, 0);
  pen.lineTo(l + clientWidth * 0.06, 0);
  pen.lineTo(l + clientWidth * 0.3, y);
  pen.lineTo(l - clientWidth * 0.3, y);
  pen.closePath();
  pen.fill();
  pen.fillStyle = "rgba(255,255,255,0.05)";
  pen.beginPath();
  pen.moveTo(clientWidth * 0.08, clientHeight);
  pen.lineTo(clientWidth * 0.24, y - clientHeight * 0.06);
  pen.lineTo(clientWidth * 0.76, y - clientHeight * 0.06);
  pen.lineTo(clientWidth * 0.92, clientHeight);
  pen.closePath();
  pen.fill();
  const gradient2 = pen.createRadialGradient(l, y, 4, l, y, clientWidth * 0.28);
  gradient2.addColorStop(0, color + "66");
  gradient2.addColorStop(1, color + "00");
  pen.fillStyle = gradient2;
  pen.beginPath();
  pen.ellipse(l, y, clientWidth * 0.3, clientHeight * 0.07, 0, 0, Math.PI * 2);
  pen.fill();
  pen.strokeStyle = color;
  pen.globalAlpha = 0.55 + 0.15 * Math.sin(now / 500);
  pen.lineWidth = 1.5;
  pen.beginPath();
  pen.ellipse(l, y, clientWidth * 0.2, clientHeight * 0.045, 0, 0, Math.PI * 2);
  pen.stroke();
  pen.globalAlpha = 1;
  for (const u of [clientWidth * 0.24, clientWidth * 0.76]) {
    pen.fillStyle = "#1c2540";
    pen.fillRect(u - 3, y - clientHeight * 0.52, 6, clientHeight * 0.46);
    pen.fillStyle = color;
    pen.fillRect(u - 4, y - clientHeight * 0.54, 8, clientHeight * 0.06);
  }
  for (let i = 0; i < 3; i++) {
    const y2 = y - clientHeight * (0.46 - i * 0.12);
    pen.strokeStyle = color;
    pen.globalAlpha = 0.85 - i * 0.18;
    pen.lineWidth = 2.2;
    pen.shadowColor = color;
    pen.shadowBlur = 8;
    pen.beginPath();
    pen.moveTo(clientWidth * 0.24, y2);
    pen.quadraticCurveTo(l, y2 + clientHeight * 0.03, clientWidth * 0.76, y2);
    pen.stroke();
  }
  pen.shadowBlur = 0;
  pen.globalAlpha = 1;
  for (let i = 0; i < 10; i++) {
    const p = (now / 4000 + i * 0.37) % 1;
    const x = l + Math.sin(i * 12.9) * clientWidth * 0.25;
    const y2 = y - p * clientHeight * 0.8;
    pen.globalAlpha = (1 - p) * 0.6;
    pen.fillStyle = i % 3 ? "#ffffff" : color;
    pen.fillRect(x, y2, 2, 2);
  }
  pen.globalAlpha = 1;
};

SWB.chests.drawChestArt = function (pen, t, s, n, a, l, r = 0) {
  return SWB.chests.drawChestBody(pen, t, s, n, a, l || {}, r);
};

SWB.chests.chestAnimation = function (e, t) {
  SWB.chests.chestAnimation.c = e;
  SWB.chests.chestAnimation.cb = t;
  SWB.chests.chestAnimation.t0 = performance.now();
  byId("chOpen").hidden = false;
  try {
    SFX.whoosh();
    setTimeout(() => SWB.engine.soundPlay(e.t === "interdit" ? "aura" : "imp_heavy", { gain: 0.5 }), 900);
  } catch (err) {
    SWB.engine.reportIncident("chests.chestAnimation.1", err);
  }
};

SWB.chests.chestFx = function (item, sub, s) {
  {
    const cfxDupEl = byId("cfxDup");
    if (cfxDupEl) {
      cfxDupEl.hidden = !s;
      if (s) {
        byId("cfxVal").textContent = `+${s.back} pièces · valeur ${s.val}`;
      }
    }
  }
  if (item && (item.obs || item.hemo || item.ecl))
    try {
      SWB.render.obsidianRevealStart(item, sub);
      return;
    } catch (err) {
      console.error(err);
    }
  const chestFxEl = byId("chestFx");
  const rarityOf2 = rarityOf(item);
  const l = rarityOf2[2] >= 4;
  chestFxEl.style.setProperty("--rc", item.prem ? "#ffe680" : rarityOf2[1]);
  chestFxEl.classList.remove("go");
  chestFxEl.hidden = false;
  chestFxEl.offsetWidth;
  chestFxEl.classList.add("go");
  chestFxEl.classList.toggle("leg", l);
  chestFxEl.classList.toggle("obs", rarityOf2[2] === 6);
  if (rarityOf2[2] === 6) {
    setTimeout(() => {
      try {
        SFX.crit();
        SWB.engine.soundPlay("laugh3", { gain: 0.8 });
      } catch (err) {
        SWB.engine.reportIncident("chests.chestFx.1", err);
      }
    }, 1000);
  }
  byId("cfxRar").textContent = rarityOf2[0];
  byId("cfxName").textContent = item.name;
  byId("cfxSub").textContent = sub || CATEGORIES.find((category) => category.id === item.cat).name;
  chestFxEl.querySelector(".cfx-sw").style.background = item.color || "#33456b";
  const cfxConfEl = byId("cfxConf");
  cfxConfEl.textContent = "";
  for (let i = 0; i < 26; i++) {
    const element = document.createElement("i");
    element.style.setProperty("--dx", (Math.random() * 2 - 1).toFixed(2));
    element.style.setProperty("--dy", (-0.4 - Math.random()).toFixed(2));
    element.style.setProperty("--d", (Math.random() * 0.4).toFixed(2) + "s");
    element.style.background = ["#ffd23f", "#ff3d81", "#4fc3ff", "#7dff6a", rarityOf2[1]][i % 5];
    cfxConfEl.appendChild(element);
  }
  try {
    SFX.whoosh();
    setTimeout(() => {
      SFX.trophy();
      if (l) {
        SFX.crit();
      }
    }, 950);
  } catch (err) {
    SWB.engine.reportIncident("chests.chestFx.2", err);
  }
  chestFxEl.dataset.ready = "";
  setTimeout(() => {
    chestFxEl.dataset.ready = "1";
  }, 1300);
};
