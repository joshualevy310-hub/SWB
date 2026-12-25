/* Dessin des arènes (décor de ville, Colisée, saisons) */

const decor = {
  rnd(o) {
    let e = o;
    return () => (e = (e * 16807) % 2147483647) / 2147483647;
  },
  grad(pen, e, t, s, n, list) {
    const gradient = pen.createLinearGradient(e, t, s, n);
    list.forEach(([stop, color]) => gradient.addColorStop(stop, color));
    return gradient;
  },
  vfill(pen, y, t, width, n) {
    pen.fillStyle = decor.grad(pen, 0, y, 0, t, n);
    pen.fillRect(0, y, width, t - y);
  },
  floor(pen, x, y, y2, n, a, color) {
    decor.vfill(pen, y2, y, x, [
      [0, n],
      [1, a],
    ]);
    if (!!color) {
      pen.save();
      pen.strokeStyle = color;
      pen.lineWidth = 1;
      for (let r = -8; r <= 8; r++) {
        pen.beginPath();
        pen.moveTo(x / 2 + r * x * 0.06, y2);
        pen.lineTo(x / 2 + r * x * 0.42, y);
        pen.stroke();
      }
      for (let i = 1; i < 9; i++) {
        const y3 = y2 + (y - y2) * Math.pow(i / 9, 1.8);
        pen.beginPath();
        pen.moveTo(0, y3);
        pen.lineTo(x, y3);
        pen.stroke();
      }
      pen.restore();
    }
  },
  neon(pen, text, x, y, n, color, color2) {
    pen.save();
    pen.font = `700 ${n}px "Barlow Condensed", "Arial Narrow", sans-serif`;
    pen.textAlign = "center";
    pen.textBaseline = "middle";
    if (color2) {
      const width = pen.measureText(text).width + n * 0.8;
      const height = n * 1.5;
      pen.strokeStyle = color2;
      pen.lineWidth = Math.max(1.5, n * 0.08);
      pen.shadowColor = color2;
      pen.shadowBlur = n * 0.5;
      pen.strokeRect(x - width / 2, y - height / 2, width, height);
    }
    pen.shadowColor = color;
    pen.shadowBlur = n * 0.6;
    pen.fillStyle = color;
    pen.fillText(text, x, y);
    pen.shadowBlur = n * 0.2;
    pen.fillStyle = "#ffffff";
    pen.globalAlpha = 0.55;
    pen.fillText(text, x, y);
    pen.restore();
  },
  skyline(pen, e, t, s, n, a, color, r, d) {
    let x = -10;
    for (; x < e + 10;) {
      const u = e * (0.05 + a() * 0.08);
      const height = s + a() * (n - s);
      pen.fillStyle = color;
      pen.fillRect(x, t - height, u + 1, height);
      if (r)
        for (let y = t - height + 6; y < t - 4; y += 7)
          for (let x2 = x + 4; x2 < x + u - 3; x2 += 6) {
            if (a() < d) {
              pen.fillStyle = r[Math.floor(a() * r.length)];
              pen.fillRect(x2, y, 2.5, 3.5);
            }
          }
      x += u + a() * 4;
    }
  },
  shadowOval(pen, x, y, radiusX, radiusY, a = 0.25) {
    pen.fillStyle = `rgba(0,0,0,${a})`;
    pen.beginPath();
    pen.ellipse(x, y, radiusX, radiusY, 0, 0, Math.PI * 2);
    pen.fill();
  },
  tree(pen, e, t, s, color, a, l) {
    pen.fillStyle = color;
    pen.fillRect(e - s * 0.06, t - s * 0.9, s * 0.12, s * 0.9);
    for (let i = 0; i < 9; i++) {
      pen.fillStyle = a[i % a.length];
      pen.beginPath();
      pen.arc(e + (l() - 0.5) * s * 0.8, t - s * (0.95 + l() * 0.55), s * (0.22 + l() * 0.14), 0, Math.PI * 2);
      pen.fill();
    }
  },
};

const arenaParticles = {};

const ARENAS = {
  "ar-elo": {
    draw(pen, e, t) {
      const s = decor.rnd(7311);
      const y = t * 0.5;
      const rankOf = SWB.network.rankOf(typeof displayElo == "function" ? displayElo() : 1000);
      const color = rankOf.color;
      decor.vfill(pen, 0, t, e, [
        [0, "#06070b"],
        [0.3, "#0d1018"],
        [0.5, "#151925"],
        [1, "#05060a"],
      ]);
      pen.strokeStyle = "#1a1e2a";
      pen.lineWidth = Math.max(2, e * 0.006);
      for (const u of [t * 0.03, t * 0.055]) {
        pen.beginPath();
        pen.moveTo(0, u);
        pen.lineTo(e, u);
        pen.stroke();
      }
      for (let i = 0; i < 10; i++) {
        const x = e * (0.05 + i * 0.1);
        pen.fillStyle = "#fff5e0";
        pen.beginPath();
        pen.ellipse(x, t * 0.058, e * 0.012, t * 0.005, 0, 0, Math.PI * 2);
        pen.fill();
      }
      const y2 = t * 0.08;
      const d = y - t * 0.07;
      for (let i = 0; i < 14; i++) {
        const x = (e * i) / 14;
        const c = (e * (i + 1)) / 14;
        pen.fillStyle = decor.grad(pen, x, 0, c, 0, [
          [0, "#10131c"],
          [0.5, i % 2 ? "#141824" : "#171b28"],
          [1, "#0e1119"],
        ]);
        pen.fillRect(x, y2, c - x + 1, d - y2);
        pen.fillStyle = "rgba(255,255,255,0.025)";
        pen.fillRect(x, y2, 1, d - y2);
      }
      pen.save();
      pen.shadowColor = color;
      pen.shadowBlur = 12;
      pen.fillStyle = color;
      pen.fillRect(0, y2 + 2, e, Math.max(1.5, t * 0.003));
      pen.fillRect(0, d - 4, e, Math.max(1.5, t * 0.003));
      pen.restore();
      {
        const width = e * 0.34;
        const p = t * 0.12;
        const x = e / 2 - width / 2;
        const h = t * 0.1;
        pen.fillStyle = "#05060a";
        pen.fillRect(x - 5, h - 5, width + 10, p + 10);
        pen.fillStyle = decor.grad(pen, 0, h, 0, h + p, [
          [0, "#0f1424"],
          [1, "#080b14"],
        ]);
        pen.fillRect(x, h, width, p);
        pen.strokeStyle = color;
        pen.globalAlpha = 0.65;
        pen.lineWidth = 1.5;
        pen.strokeRect(x + 3, h + 3, width - 6, p - 6);
        pen.globalAlpha = 1;
        pen.fillStyle = "rgba(255,255,255,0.55)";
        pen.font = `700 ${Math.round(p * 0.17)}px "Barlow Condensed", sans-serif`;
        pen.textAlign = "center";
        pen.textBaseline = "middle";
        pen.fillText("DUEL CLASSÉ · SWB", e / 2, h + p * 0.24);
        decor.neon(pen, rankOf.name.toUpperCase(), e / 2, h + p * 0.62, Math.round(p * 0.4), color);
        pen.fillStyle = "rgba(255,255,255,0.04)";
        for (let y = h; y < h + p; y += 3) pen.fillRect(x, y, width, 1);
      }
      const f = (u, p) => {
        const width = e * 0.17;
        const height = t * 0.27;
        const x = u - width / 2;
        const y = d - height - t * 0.005;
        pen.fillStyle = "#07080d";
        pen.fillRect(x - 4, y - 4, width + 8, height + 8);
        pen.save();
        pen.beginPath();
        pen.rect(x, y, width, height);
        pen.clip();
        p(x, y, width, height);
        const gradient = pen.createLinearGradient(x, y, x + width, y + height);
        gradient.addColorStop(0, "rgba(255,255,255,0.10)");
        gradient.addColorStop(0.35, "rgba(255,255,255,0)");
        gradient.addColorStop(0.6, "rgba(255,255,255,0.05)");
        gradient.addColorStop(1, "rgba(255,255,255,0)");
        pen.fillStyle = gradient;
        pen.fillRect(x, y, width, height);
        const gradient2 = pen.createRadialGradient(u, y, 0, u, y, height);
        gradient2.addColorStop(0, "rgba(255,245,220,0.18)");
        gradient2.addColorStop(1, "rgba(255,245,220,0)");
        pen.fillStyle = gradient2;
        pen.fillRect(x, y, width, height);
        pen.restore();
        pen.strokeStyle = "#2a2f3e";
        pen.lineWidth = 2;
        pen.strokeRect(x, y, width, height);
        pen.fillStyle = color;
        pen.globalAlpha = 0.8;
        pen.fillRect(x, y + height + 2, width, 2);
        pen.globalAlpha = 1;
      };
      f(e * 0.15, (x, y, width, height) => {
        let g = false;
        try {
          if (statueLevelSum(SWB.progress.statueState()) > 0) {
            const canvas = document.createElement("canvas");
            SWB.progress.drawStatue(canvas, SWB.progress.statueState(), SWB.engine.look(), 0);
            pen.drawImage(canvas, x, y, width, height);
            g = true;
          }
        } catch (err) {
          SWB.engine.reportIncident("085-colisee-swb-mode-sangsue-mise-.1", err);
        }
        if (!g) {
          pen.fillStyle = "#0c0f18";
          pen.fillRect(x, y, width, height);
          pen.fillStyle = "rgba(255,255,255,0.35)";
          pen.font = `700 ${Math.round(width * 0.09)}px "Barlow Condensed", sans-serif`;
          pen.textAlign = "center";
          pen.fillText("TA STATUE ICI", x + width / 2, y + height * 0.5);
          pen.fillStyle = "rgba(255,255,255,0.2)";
          pen.font = `600 ${Math.round(width * 0.07)}px "Barlow Condensed", sans-serif`;
          pen.fillText("Onglet Fans → Statue", x + width / 2, y + height * 0.62);
        }
      });
      f(e * 0.85, (x, y, width, height) => {
        pen.fillStyle = decor.grad(pen, 0, y, 0, y + height, [
          [0, "#10131d"],
          [1, "#07080d"],
        ]);
        pen.fillRect(x, y, width, height);
        const x2 = x + width / 2;
        const y2 = y + height * 0.5;
        const width2 = width * 0.78;
        const v = height * 0.16;
        pen.fillStyle = "#1b1b1f";
        pen.beginPath();
        if (pen.roundRect) {
          pen.roundRect(x2 - width2 / 2, y2 - v / 2, width2, v, v * 0.3);
        } else {
          pen.rect(x2 - width2 / 2, y2 - v / 2, width2, v);
        }
        pen.fill();
        pen.fillStyle = decor.grad(pen, 0, y2 - v * 0.9, 0, y2 + v * 0.9, [
          [0, "#fff0b0"],
          [0.45, "#d9a531"],
          [1, "#7a5310"],
        ]);
        pen.beginPath();
        pen.ellipse(x2, y2, v * 1.05, v * 0.95, 0, 0, Math.PI * 2);
        pen.fill();
        pen.strokeStyle = "#5a3c08";
        pen.lineWidth = 1.5;
        pen.stroke();
        for (const side of [-1, 1]) {
          pen.beginPath();
          pen.ellipse(x2 + side * width2 * 0.3, y2, v * 0.42, v * 0.36, 0, 0, Math.PI * 2);
          pen.fill();
          pen.stroke();
        }
        pen.fillStyle = "#3a2706";
        pen.font = `900 ${Math.round(v * 0.62)}px "Barlow Condensed", sans-serif`;
        pen.textAlign = "center";
        pen.textBaseline = "middle";
        pen.fillText("SWB", x2, y2 + 1);
        pen.fillStyle = "rgba(255,255,255,0.45)";
        pen.font = `700 ${Math.round(width * 0.075)}px "Barlow Condensed", sans-serif`;
        pen.fillText("CEINTURE CLASSÉE", x2, y + height * 0.86);
      });
      for (let i = 0; i < 2; i++) {
        const p = d + t * 0.005 + i * t * 0.028;
        const c = e * (0.022 + i * 0.006);
        pen.fillStyle = i ? "#090b11" : "#0b0d14";
        pen.fillRect(0, p + c * 0.4, e, c * 1.4);
        for (let x = -c; x < e + c; x += c * (0.7 + s() * 0.3)) {
          if (!(s() > 0.88)) {
            pen.beginPath();
            pen.arc(x, p + c * 0.5, c * 0.32, 0, Math.PI * 2);
            pen.ellipse(x, p + c * 1.25, c * 0.5, c * 0.45, 0, Math.PI, 0);
            pen.fill();
            pen.strokeStyle = "rgba(160,180,230,0.35)";
            pen.lineWidth = 1;
            pen.beginPath();
            pen.arc(x, p + c * 0.5, c * 0.32, Math.PI * 1.1, Math.PI * 1.7);
            pen.stroke();
          }
        }
      }
      pen.fillStyle = "rgba(140,170,220,0.06)";
      pen.fillRect(0, y - t * 0.045, e, t * 0.045);
      pen.fillStyle = "rgba(220,235,255,0.25)";
      pen.fillRect(0, y - t * 0.045, e, 1.5);
      pen.fillStyle = "#0a0c12";
      pen.fillRect(e * 0.39, y - t * 0.03, e * 0.22, t * 0.03);
      pen.fillStyle = color;
      pen.fillRect(e * 0.39, y - t * 0.03, e * 0.22, 2);
      decor.vfill(pen, y, t, e, [
        [0, "#1d212c"],
        [0.4, "#262b38"],
        [1, "#14171f"],
      ]);
      pen.globalAlpha = 0.05;
      pen.strokeStyle = "#ffffff";
      for (let i = 0; i < 60; i++) {
        const y2 = y + (t - y) * Math.pow(s(), 1.3);
        pen.beginPath();
        pen.moveTo(0, y2);
        pen.lineTo(e, y2 + (s() - 0.5) * 3);
        pen.stroke();
      }
      pen.globalAlpha = 1;
      {
        const x = e / 2;
        const y = t * 0.72;
        const radiusX = e * 0.38;
        const radiusY = t * 0.12;
        pen.strokeStyle = "#c9a13e";
        pen.lineWidth = Math.max(2, e * 0.005);
        pen.globalAlpha = 0.75;
        pen.beginPath();
        pen.ellipse(x, y, radiusX, radiusY, 0, 0, Math.PI * 2);
        pen.stroke();
        pen.globalAlpha = 0.35;
        pen.lineWidth = 1;
        pen.beginPath();
        pen.ellipse(x, y, radiusX * 1.06, radiusY * 1.06, 0, 0, Math.PI * 2);
        pen.stroke();
        pen.globalAlpha = 0.12;
        pen.save();
        pen.translate(x, y);
        pen.scale(1, (radiusY / radiusX) * 1.4);
        pen.fillStyle = color;
        pen.font = `900 ${Math.round(e * 0.07)}px "Barlow Condensed", sans-serif`;
        pen.textAlign = "center";
        pen.textBaseline = "middle";
        pen.fillText(rankOf.name.toUpperCase(), 0, 0);
        pen.restore();
        pen.globalAlpha = 1;
      }
      {
        const gradient = pen.createRadialGradient(e / 2, t * 0.68, 0, e / 2, t * 0.68, e * 0.6);
        gradient.addColorStop(0, "rgba(255,246,225,0.22)");
        gradient.addColorStop(1, "rgba(255,246,225,0)");
        pen.fillStyle = gradient;
        pen.fillRect(0, y, e, t - y);
      }
      pen.save();
      pen.globalAlpha = 0.25;
      pen.fillStyle = decor.grad(pen, 0, y, 0, y + t * 0.06, [
        [0, color],
        [1, "rgba(0,0,0,0)"],
      ]);
      pen.fillRect(0, y, e, t * 0.06);
      pen.restore();
      pen.strokeStyle = "#3a4150";
      pen.lineWidth = 2;
      pen.beginPath();
      pen.moveTo(0, y);
      pen.lineTo(e, y);
      pen.stroke();
    },
    anim(pen, width, t, s) {
      const color = SWB.network.rankOf(typeof displayElo == "function" ? displayElo() : 1000).color;
      const alpha = 0.05 + 0.04 * Math.sin(s / 900);
      pen.save();
      pen.globalCompositeOperation = "screen";
      pen.fillStyle = color;
      pen.globalAlpha = alpha;
      pen.fillRect(0, t * 0.08, width, t * 0.006);
      pen.fillRect(0, t * 0.425, width, t * 0.006);
      pen.restore();
    },
  },
  "ar-boss": {
    draw(pen, e, t) {
      const s = decor.rnd(6613);
      const y = t * 0.5;
      decor.vfill(pen, 0, y, e, [
        [0, "#050304"],
        [0.55, "#140807"],
        [1, "#2a0d08"],
      ]);
      {
        const gradient = pen.createRadialGradient(e / 2, y - t * 0.06, 0, e / 2, y - t * 0.06, e * 0.55);
        gradient.addColorStop(0, "rgba(255,120,40,0.55)");
        gradient.addColorStop(0.4, "rgba(200,50,20,0.25)");
        gradient.addColorStop(1, "rgba(120,20,10,0)");
        pen.fillStyle = gradient;
        pen.fillRect(0, 0, e, y);
      }
      pen.fillStyle = "#0a0505";
      for (let i = 0; i < 7; i++) {
        const x = e * (0.02 + i * 0.15 + s() * 0.04);
        const width = e * (0.06 + s() * 0.05);
        const f = t * (0.18 + s() * 0.18);
        pen.fillRect(x, y - t * 0.08 - f, width, f + t * 0.08);
        if (s() < 0.6) {
          pen.fillRect(x + width * 0.35, y - t * 0.08 - f - t * 0.08, width * 0.3, t * 0.08);
        }
      }
      pen.strokeStyle = "#2a1410";
      pen.lineWidth = Math.max(3, e * 0.008);
      for (const l of [t * 0.05, t * 0.14]) {
        pen.beginPath();
        pen.moveTo(0, l);
        pen.lineTo(e, l);
        pen.stroke();
      }
      pen.lineWidth = Math.max(1.5, e * 0.003);
      for (let x = 0; x < e; x += e * 0.05) {
        pen.beginPath();
        pen.moveTo(x, t * 0.05);
        pen.lineTo(x + e * 0.025, t * 0.14);
        pen.lineTo(x + e * 0.05, t * 0.05);
        pen.stroke();
      }
      for (let i = 0; i < 6; i++) {
        const x = e * (0.08 + i * 0.17 + s() * 0.04);
        const d = t * (0.12 + s() * 0.18);
        pen.strokeStyle = "#3a2a24";
        pen.lineWidth = Math.max(1.5, e * 0.0035);
        for (let y = t * 0.14; y < t * 0.14 + d; y += e * 0.012) {
          pen.beginPath();
          pen.ellipse(x, y, e * 0.0035, e * 0.006, 0, 0, Math.PI * 2);
          pen.stroke();
        }
        pen.fillStyle = "#2a1a14";
        pen.beginPath();
        pen.moveTo(x - e * 0.008, t * 0.14 + d);
        pen.quadraticCurveTo(x + e * 0.012, t * 0.14 + d + e * 0.02, x + e * 0.002, t * 0.14 + d + e * 0.028);
        pen.lineTo(x - e * 0.002, t * 0.14 + d + e * 0.02);
        pen.fill();
      }
      {
        const y2 = y - t * 0.2;
        pen.save();
        pen.strokeStyle = "rgba(120,90,80,0.35)";
        pen.lineWidth = 1;
        const r = e * 0.022;
        for (let x = -t; x < e + t; x += r) {
          pen.beginPath();
          pen.moveTo(x, y2);
          pen.lineTo(x + (y - y2), y);
          pen.stroke();
          pen.beginPath();
          pen.moveTo(x, y);
          pen.lineTo(x + (y - y2), y2);
          pen.stroke();
        }
        pen.fillStyle = "#1a0c0a";
        pen.fillRect(0, y2 - 4, e, 5);
        for (let d = 0; d <= e; d += e / 8) pen.fillRect(d - 3, y2 - 4, 6, y - y2 + 4);
        pen.restore();
      }
      {
        const width = e * 0.3;
        const height = t * 0.07;
        const x = e / 2 - width / 2;
        const y = t * 0.18;
        pen.fillStyle = "#2a120c";
        pen.fillRect(x, y, width, height);
        pen.strokeStyle = "#5a2a18";
        pen.lineWidth = 2;
        pen.strokeRect(x, y, width, height);
        for (let i = 0; i < 6; i++) {
          pen.fillStyle = `rgba(120,50,20,${0.2 + s() * 0.2})`;
          pen.beginPath();
          pen.ellipse(x + s() * width, y + s() * height, width * 0.05, height * 0.2, 0, 0, Math.PI * 2);
          pen.fill();
        }
        decor.neon(pen, "ANTRE DU BOSS", e / 2, y + height * 0.52, Math.round(height * 0.5), "#ff3b2a");
      }
      decor.vfill(pen, y, t, e, [
        [0, "#2a1c18"],
        [0.35, "#3a2a24"],
        [1, "#1a110e"],
      ]);
      pen.globalAlpha = 0.08;
      pen.fillStyle = "#000";
      for (let i = 0; i < 40; i++) {
        pen.beginPath();
        pen.ellipse(s() * e, y + s() * (t - y), e * (0.01 + s() * 0.04), t * (0.004 + s() * 0.01), 0, 0, Math.PI * 2);
        pen.fill();
      }
      pen.globalAlpha = 1;
      const a = (x, y, d, f) => {
        pen.beginPath();
        pen.moveTo(x, y);
        for (let i = 0; i < d; i++) {
          f += (s() - 0.5) * 1.2;
          x += Math.cos(f) * e * 0.03;
          y += Math.sin(f) * t * 0.018;
          pen.lineTo(x, y);
        }
        pen.stroke();
      };
      pen.save();
      pen.lineCap = "round";
      for (let i = 0; i < 9; i++) {
        const r = e * (0.1 + s() * 0.8);
        const d = y + (t - y) * (0.15 + s() * 0.8);
        const f = s() * Math.PI * 2;
        const u = 4 + Math.floor(s() * 5);
        const p = decor.rnd(900 + i);
        const c = s;
        pen.shadowColor = "#ff5a1a";
        pen.shadowBlur = 8;
        pen.strokeStyle = "#ff7a2a";
        pen.lineWidth = Math.max(1.2, e * 0.0028);
        a(r, d, u, f);
        pen.shadowBlur = 0;
        pen.strokeStyle = "#ffd08a";
        pen.lineWidth = 0.8;
      }
      pen.restore();
      {
        const gradient = pen.createRadialGradient(e / 2, t * 0.7, 0, e / 2, t * 0.7, e * 0.6);
        gradient.addColorStop(0, "rgba(255,140,80,0.18)");
        gradient.addColorStop(1, "rgba(255,140,80,0)");
        pen.fillStyle = gradient;
        pen.fillRect(0, y, e, t - y);
      }
      pen.fillStyle = decor.grad(pen, 0, y, 0, y + t * 0.05, [
        [0, "rgba(255,90,30,0.3)"],
        [1, "rgba(255,90,30,0)"],
      ]);
      pen.fillRect(0, y, e, t * 0.05);
      pen.strokeStyle = "#4a2a20";
      pen.lineWidth = 2;
      pen.beginPath();
      pen.moveTo(0, y);
      pen.lineTo(e, y);
      pen.stroke();
    },
    anim(pen, width, t, s) {
      pen.save();
      pen.globalCompositeOperation = "screen";
      for (const [a, l] of [
        [0.06, 0],
        [0.94, Math.PI],
      ]) {
        const r = s / 420 + l;
        const d = 0.5 + 0.5 * Math.sin(r);
        const x = width * a;
        const y = t * 0.15;
        const gradient = pen.createRadialGradient(x, y, 0, x, y, width * 0.35);
        gradient.addColorStop(0, `rgba(255,40,30,${0.35 * d})`);
        gradient.addColorStop(1, "rgba(255,40,30,0)");
        pen.fillStyle = gradient;
        pen.fillRect(0, 0, width, t * 0.6);
        pen.fillStyle = `rgba(255,${80 + 100 * d},80,${0.6 + 0.4 * d})`;
        pen.beginPath();
        pen.arc(x, y, width * 0.01, 0, Math.PI * 2);
        pen.fill();
      }
      const n = decor.rnd(77);
      for (let i = 0; i < 18; i++) {
        const l = 0.03 + n() * 0.05;
        const x = width * n() + Math.sin(s / 700 + i) * width * 0.01;
        const y = t * 0.5 - ((s * l + n() * 1000) % (t * 0.45));
        const f = 1 + n() * 2;
        pen.fillStyle = `rgba(255,${120 + Math.floor(n() * 100)},40,${0.5 + n() * 0.4})`;
        pen.fillRect(x, y, f, f);
      }
      pen.restore();
    },
  },
  "ar-hemo": {
    draw(pen, e, t) {
      const s = decor.rnd(6662);
      const n = t * 0.5;
      const a = Math.PI;
      decor.vfill(pen, 0, n, e, [
        [0, "#020001"],
        [0.5, "#0e0204"],
        [1, "#22040a"],
      ]);
      {
        const x = e / 2;
        const y = t * 0.2;
        const f = Math.min(e, t) * 0.13;
        const gradient = pen.createRadialGradient(x, y, f * 0.8, x, y, f * 3.2);
        gradient.addColorStop(0, "rgba(200,0,24,0.55)");
        gradient.addColorStop(0.35, "rgba(120,0,16,0.25)");
        gradient.addColorStop(1, "rgba(60,0,8,0)");
        pen.fillStyle = gradient;
        pen.fillRect(0, 0, e, n);
        pen.save();
        pen.shadowColor = "#ff1a2a";
        pen.shadowBlur = f * 0.6;
        pen.fillStyle = "#7a0010";
        pen.beginPath();
        pen.arc(x, y, f, 0, a * 2);
        pen.fill();
        pen.restore();
        const gradient2 = pen.createRadialGradient(x - f * 0.25, y - f * 0.2, f * 0.1, x, y, f);
        gradient2.addColorStop(0, "#d0102a");
        gradient2.addColorStop(0.7, "#6a000e");
        gradient2.addColorStop(1, "#2a0006");
        pen.fillStyle = gradient2;
        pen.beginPath();
        pen.arc(x, y, f * 0.97, 0, a * 2);
        pen.fill();
        pen.fillStyle = "rgba(0,0,0,0.35)";
        for (let i = 0; i < 7; i++) {
          pen.beginPath();
          pen.arc(x + (s() - 0.5) * f * 1.2, y + (s() - 0.5) * f * 1.2, f * (0.06 + s() * 0.14), 0, a * 2);
          pen.fill();
        }
        pen.fillStyle = "#050001";
        pen.beginPath();
        pen.arc(x + f * 0.42, y - f * 0.12, f * 0.92, 0, a * 2);
        pen.fill();
      }
      const l = (r, d, f, y, color) => {
        pen.fillStyle = color;
        pen.beginPath();
        pen.moveTo(r - d / 2, y);
        pen.lineTo(r - d / 2, f + d * 0.55);
        pen.quadraticCurveTo(r - d / 2, f, r, f - d * 0.25);
        pen.quadraticCurveTo(r + d / 2, f, r + d / 2, f + d * 0.55);
        pen.lineTo(r + d / 2, y);
        pen.closePath();
        pen.fill();
      };
      for (let i = 0; i < 5; i++) {
        const d = e * (0.1 + i * 0.2);
        const f = e * 0.13;
        const u = t * (0.1 + Math.abs(i - 2) * 0.035);
        l(d, f, u, n - t * 0.14, "#140205");
        pen.save();
        pen.beginPath();
        pen.moveTo(d - f * 0.38, n - t * 0.16);
        pen.lineTo(d - f * 0.38, u + f * 0.6);
        pen.quadraticCurveTo(d - f * 0.38, u + f * 0.12, d, u - f * 0.08);
        pen.quadraticCurveTo(d + f * 0.38, u + f * 0.12, d + f * 0.38, u + f * 0.6);
        pen.lineTo(d + f * 0.38, n - t * 0.16);
        pen.closePath();
        pen.clip();
        const gradient = pen.createLinearGradient(0, u, 0, n);
        gradient.addColorStop(0, "rgba(255,40,60,0.55)");
        gradient.addColorStop(1, "rgba(90,0,14,0.35)");
        pen.fillStyle = gradient;
        pen.fillRect(d - f, u - f, f * 2, n);
        pen.strokeStyle = "rgba(10,0,2,0.9)";
        pen.lineWidth = Math.max(1.5, e * 0.004);
        for (const h of [-0.13, 0.13]) {
          pen.beginPath();
          pen.moveTo(d + h * f, u);
          pen.lineTo(d + h * f, n);
          pen.stroke();
        }
        pen.lineWidth = Math.max(1, e * 0.0025);
        const c = f * 0.19;
        for (let h = -8; h <= 8; h++) {
          pen.beginPath();
          pen.moveTo(d + h * c - f, u + f * 0.35 - f);
          pen.lineTo(d + h * c + f, u + f * 0.35 + f);
          pen.stroke();
          pen.beginPath();
          pen.moveTo(d + h * c + f, u + f * 0.35 - f);
          pen.lineTo(d + h * c - f, u + f * 0.35 + f);
          pen.stroke();
        }
        pen.lineWidth = Math.max(1.5, e * 0.004);
        pen.beginPath();
        pen.arc(d, u + f * 0.28, f * 0.17, 0, a * 2);
        pen.stroke();
        pen.globalCompositeOperation = "lighter";
        pen.fillStyle = "rgba(255,90,100,0.18)";
        pen.beginPath();
        pen.arc(d, u + f * 0.45, f * 0.16, 0, a * 2);
        pen.fill();
        pen.restore();
        pen.fillStyle = "#070102";
        pen.fillRect(d - f * 0.62, u - t * 0.02, f * 0.14, n);
        pen.fillRect(d + f * 0.48, u - t * 0.02, f * 0.14, n);
      }
      pen.save();
      pen.globalCompositeOperation = "lighter";
      for (let i = 0; i < 5; i++) {
        const d = e * (0.1 + i * 0.2);
        const gradient = pen.createLinearGradient(d, t * 0.2, e / 2, t * 0.85);
        gradient.addColorStop(0, "rgba(255,30,50,0.10)");
        gradient.addColorStop(1, "rgba(255,30,50,0)");
        pen.fillStyle = gradient;
        pen.beginPath();
        pen.moveTo(d - e * 0.03, t * 0.22);
        pen.lineTo(d + e * 0.03, t * 0.22);
        pen.lineTo(e / 2 + (d - e / 2) * 0.3 + e * 0.09, t * 0.85);
        pen.lineTo(e / 2 + (d - e / 2) * 0.3 - e * 0.09, t * 0.85);
        pen.closePath();
        pen.fill();
      }
      pen.restore();
      for (let i = 0; i < 3; i++) {
        const d = n - t * (0.115 - i * 0.04);
        const f = e * (0.022 + i * 0.004);
        pen.fillStyle = i === 2 ? "#0c0103" : "#090102";
        pen.fillRect(0, d + f * 0.9, e, t * 0.05);
        for (let u = f * 0.6 + (i % 2) * f * 0.6; u < e; u += f * 1.25 + s() * f * 0.3) {
          pen.fillStyle = "#050001";
          pen.beginPath();
          pen.moveTo(u - f * 0.55, d + f * 1.1);
          pen.quadraticCurveTo(u - f * 0.5, d - f * 0.6, u, d - f * 0.75);
          pen.quadraticCurveTo(u + f * 0.5, d - f * 0.6, u + f * 0.55, d + f * 1.1);
          pen.closePath();
          pen.fill();
          if (s() < 0.7) {
            pen.fillStyle = `rgba(255,${20 + ((s() * 40) | 0)},40,${0.6 + s() * 0.4})`;
            pen.fillRect(u - f * 0.2, d - f * 0.18, Math.max(1, f * 0.12), Math.max(1, f * 0.07));
            pen.fillRect(u + f * 0.08, d - f * 0.18, Math.max(1, f * 0.12), Math.max(1, f * 0.07));
          }
        }
      }
      pen.fillStyle = "#0a0103";
      pen.fillRect(0, t * 0.035, e, t * 0.025);
      pen.strokeStyle = "#3a0a10";
      pen.lineWidth = 1;
      pen.strokeRect(-1, t * 0.035, e + 2, t * 0.025);
      for (let i = 0; i < 7; i++) {
        const x = e * (0.05 + i * 0.15 + s() * 0.03);
        const f = t * (0.1 + s() * 0.16);
        pen.strokeStyle = "#2a1014";
        pen.lineWidth = Math.max(1.5, e * 0.0035);
        for (let y = t * 0.06; y < t * 0.06 + f; y += e * 0.012) {
          pen.beginPath();
          pen.ellipse(x, y, e * 0.0035, e * 0.006, 0, 0, a * 2);
          pen.stroke();
        }
        pen.fillStyle = "#7a000f";
        pen.beginPath();
        pen.moveTo(x - e * 0.004, t * 0.06 + f);
        pen.quadraticCurveTo(x, t * 0.06 + f + e * 0.02, x + e * 0.004, t * 0.06 + f);
        pen.fill();
      }
      {
        const gradient = pen.createRadialGradient(e / 2, t * 0.43, 0, e / 2, t * 0.43, e * 0.34);
        gradient.addColorStop(0, "rgba(255,70,80,0.30)");
        gradient.addColorStop(0.5, "rgba(200,20,40,0.14)");
        gradient.addColorStop(1, "rgba(120,0,16,0)");
        pen.fillStyle = gradient;
        pen.fillRect(0, t * 0.2, e, t * 0.32);
      }
      decor.vfill(pen, n, t, e, [
        [0, "#1a0508"],
        [0.4, "#120306"],
        [1, "#070102"],
      ]);
      pen.save();
      pen.strokeStyle = "rgba(80,10,18,0.45)";
      pen.lineWidth = 1;
      for (let r = -8; r <= 8; r++) {
        pen.beginPath();
        pen.moveTo(e / 2 + r * e * 0.07, n);
        pen.lineTo(e / 2 + r * e * 0.5, t);
        pen.stroke();
      }
      for (let i = 1; i < 8; i++) {
        const y = n + (t - n) * Math.pow(i / 8, 1.7);
        pen.beginPath();
        pen.moveTo(0, y);
        pen.lineTo(e, y);
        pen.stroke();
      }
      pen.restore();
      {
        const x = e / 2;
        const d = n + (t - n) * 0.55;
        const f = e * 0.62;
        const u = (t - n) * 0.32;
        pen.save();
        pen.beginPath();
        for (let i = 0; i <= 40; i++) {
          const h = (i / 40) * a * 2;
          const g = 1 + 0.08 * Math.sin(h * 5 + 1) + 0.05 * Math.sin(h * 9);
          const x2 = x + ((Math.cos(h) * f) / 2) * g;
          const y = d + ((Math.sin(h) * u) / 2) * g;
          if (i) {
            pen.lineTo(x2, y);
          } else {
            pen.moveTo(x2, y);
          }
        }
        pen.closePath();
        const gradient = pen.createRadialGradient(x, d, 0, x, d, f / 2);
        gradient.addColorStop(0, "#5a000c");
        gradient.addColorStop(0.75, "#3a0008");
        gradient.addColorStop(1, "#22030a");
        pen.fillStyle = gradient;
        pen.fill();
        pen.clip();
        pen.globalAlpha = 0.5;
        pen.fillStyle = "#b0001c";
        pen.beginPath();
        pen.ellipse(x, d - u * 0.1, f * 0.12, u * 0.16, 0, 0, a * 2);
        pen.fill();
        pen.globalAlpha = 0.25;
        pen.fillStyle = "#ff8a90";
        pen.beginPath();
        pen.ellipse(x - f * 0.2, d - u * 0.25, f * 0.12, u * 0.04, -0.1, 0, a * 2);
        pen.fill();
        pen.restore();
      }
      pen.save();
      pen.lineCap = "round";
      for (let i = 0; i < 8; i++) {
        let x = e * (0.05 + s() * 0.9);
        let y = n + (t - n) * (0.1 + s() * 0.85);
        let u = s() * a * 2;
        pen.shadowColor = "#ff1a2a";
        pen.shadowBlur = 6;
        pen.strokeStyle = "#c4001f";
        pen.lineWidth = Math.max(1, e * 0.0025);
        pen.beginPath();
        pen.moveTo(x, y);
        for (let i = 0; i < 5; i++) {
          u += (s() - 0.5) * 1.2;
          x += Math.cos(u) * e * 0.03;
          y += Math.sin(u) * t * 0.016;
          pen.lineTo(x, y);
        }
        pen.stroke();
      }
      pen.restore();
      pen.fillStyle = decor.grad(pen, 0, n, 0, n + t * 0.05, [
        [0, "rgba(255,20,40,0.28)"],
        [1, "rgba(255,20,40,0)"],
      ]);
      pen.fillRect(0, n, e, t * 0.05);
      pen.strokeStyle = "#3a0810";
      pen.lineWidth = 2;
      pen.beginPath();
      pen.moveTo(0, n);
      pen.lineTo(e, n);
      pen.stroke();
    },
    anim(pen, e, t, s) {
      pen.save();
      pen.globalCompositeOperation = "screen";
      const n = 0.5 + 0.5 * Math.sin(s / 520);
      {
        const l = e / 2;
        const r = t * 0.2;
        const d = Math.min(e, t) * 0.22;
        const gradient = pen.createRadialGradient(l, r, 0, l, r, d);
        gradient.addColorStop(0, `rgba(255,30,50,${0.12 + 0.12 * n})`);
        gradient.addColorStop(1, "rgba(255,30,50,0)");
        pen.fillStyle = gradient;
        pen.fillRect(l - d, r - d, d * 2, d * 2);
      }
      const a = decor.rnd(6667);
      for (let i = 0; i < 7; i++) {
        const x = e * (0.05 + i * 0.15 + a() * 0.03);
        const d = t * (0.1 + a() * 0.16);
        const f = t * 0.06 + d + e * 0.02;
        const u = 1400 + a() * 1200;
        const p = ((s + a() * u) % u) / u;
        const y = f + p * p * (t * 0.5 - f);
        if (y < t * 0.5) {
          pen.fillStyle = `rgba(200,0,24,${0.9 * (1 - p * 0.5)})`;
          pen.beginPath();
          pen.ellipse(x, y, e * 0.0028, e * 0.0055, 0, 0, Math.PI * 2);
          pen.fill();
        }
      }
      for (let i = 0; i < 22; i++) {
        const r = 0.02 + a() * 0.04;
        const x = e * a() + Math.sin(s / 800 + i) * e * 0.015;
        const y = t * 0.52 - ((s * r + a() * 1000) % (t * 0.48));
        const u = 1 + a() * 1.8;
        pen.fillStyle = `rgba(255,${40 + Math.floor(a() * 60)},60,${0.35 + a() * 0.4})`;
        pen.fillRect(x, y, u, u);
      }
      {
        const l = Math.max(0, Math.sin(s / 2900) * Math.sin(s / 170));
        if (l > 0.85) {
          pen.fillStyle = `rgba(255,40,60,${(l - 0.85) * 0.6})`;
          pen.fillRect(0, 0, e, t * 0.5);
        }
      }
      pen.restore();
    },
  },
  "ar-colisee": {
    /* live : tentures et numéro de table seront animés par-dessus */
    draw(pen, e, t, live) {
      const colosseumLayout = SWB.render.colosseumLayout(e, t);
      const n = decor.rnd(2301);
      const a = colosseumLayout.cx;
      const l = colosseumLayout.cv;
      const r = colosseumLayout.bw;
      const d = Math.PI;
      const f = (h, g, color) => {
        pen.beginPath();
        const y = 48;
        for (let i = 0; i <= y; i++) {
          const x = -20 + ((e + 40) * i) / y;
          if (i) {
            pen.lineTo(x, l(x, h));
          } else {
            pen.moveTo(x, l(x, h));
          }
        }
        for (let v = y; v >= 0; v--) {
          const x = -20 + ((e + 40) * v) / y;
          pen.lineTo(x, l(x, g));
        }
        pen.closePath();
        pen.fillStyle = color;
        pen.fill();
      };
      const u = (h, g, b, y, v, A) => {
        for (let i = 0; i < v; i++) {
          const P = n() < 0.5;
          pen.fillStyle = P ? `rgba(255,240,220,${A * n()})` : `rgba(0,0,0,${A * 1.4 * n()})`;
          pen.fillRect(h + n() * b, g + n() * y, 1 + n() * 2.2, 1 + n() * 1.6);
        }
      };
      decor.vfill(pen, 0, t, e, [
        [0, "#08070a"],
        [1, "#08070a"],
      ]);
      {
        const h = Math.min(e * 0.5, t * 0.56);
        const g = l(a, t * 0.1);
        const gradient = pen.createRadialGradient(a, -t * 0.05, 0, a, -t * 0.05, h * 1.15);
        gradient.addColorStop(0, "#e4ecf6");
        gradient.addColorStop(0.45, "#a9b8cc");
        gradient.addColorStop(0.8, "#5a6478");
        gradient.addColorStop(1, "#14141a");
        pen.fillStyle = gradient;
        pen.fillRect(0, 0, e, g + 2);
        for (let i = 0; i < 26; i++) {
          const v = a + (n() - 0.5) * h * 2;
          const A = n() * g * 0.9;
          const S = h * (0.05 + n() * 0.1);
          const gradient = pen.createRadialGradient(v, A, 0, v, A, S);
          gradient.addColorStop(0, "rgba(255,255,255,0.22)");
          gradient.addColorStop(1, "rgba(255,255,255,0)");
          pen.fillStyle = gradient;
          pen.fillRect(v - S, A - S, S * 2, S * 2);
        }
        for (const side of [-1, 1]) {
          const gradient = pen.createLinearGradient(a + side * h * 0.7, 0, a + side * h * 1.05, 0);
          gradient.addColorStop(0, "rgba(14,12,14,0)");
          gradient.addColorStop(1, "rgba(14,12,14,1)");
          pen.fillStyle = gradient;
          pen.fillRect(side < 0 ? 0 : a + h * 0.7, 0, side < 0 ? a - h * 0.7 : e, g + 2);
        }
        pen.strokeStyle = "#141114";
        pen.lineCap = "butt";
        for (let y = -14; y <= 14; y++) {
          const x = a + y * t * 0.045;
          const y2 = l(x, t * 0.1);
          pen.lineWidth = y % 3 ? 1.6 : 3.4;
          pen.beginPath();
          pen.moveTo(x, y2);
          pen.lineTo(a + (x - a) * 0.55, -4);
          pen.stroke();
        }
        for (const y of [0.022, 0.047, 0.072]) {
          pen.lineWidth = y === 0.047 ? 3 : 1.8;
          pen.beginPath();
          for (let x = -10; x <= e + 10; x += e / 40) {
            const y2 = l(x, t * y) + (t * 0.1 - t * y) * 0;
            if (x === -10) {
              pen.moveTo(x, y2);
            } else {
              pen.lineTo(x, y2);
            }
          }
          pen.stroke();
        }
        pen.fillStyle = "rgba(255,255,255,0.08)";
        for (let i = 0; i < 18; i++) {
          const x = a + (n() - 0.5) * h * 1.6;
          const y = n() * g * 0.8;
          pen.fillRect(x, y, t * 0.012, t * 0.006);
        }
      }
      f(
        t * 0.088,
        t * 0.104,
        decor.grad(pen, 0, t * 0.085, 0, t * 0.105, [
          [0, "#6a6260"],
          [0.3, "#4a4442"],
          [1, "#1e1a1a"],
        ]),
      );
      f(t * 0.104, t * 0.11, "rgba(0,0,0,0.55)");
      const p = (h, g, b, y, v) => {
        const A = decor.rnd(v);
        f(h, g, decor.grad(pen, 0, h, 0, g, b));
        pen.strokeStyle = "rgba(0,0,0,0.28)";
        pen.lineWidth = 1;
        for (let i = 1; i < 7; i++) {
          const P = h + ((g - h) * i) / 7;
          pen.beginPath();
          for (let x = -10; x <= e + 10; x += e / 40) {
            if (x === -10) {
              pen.moveTo(x, l(x, P));
            } else {
              pen.lineTo(x, l(x, P));
            }
          }
          pen.stroke();
        }
        for (const bay of colosseumLayout.bays) {
          const P = l(bay, h);
          const y2 = l(bay, g);
          const k = r(bay);
          const L = y2 - P;
          const R = k * 0.6;
          const y3 = Math.min(P + L * 0.1 + R / 2, y2 - L * 0.45);
          const y4 = y2 - L * 0.15;
          const D = () => {
            pen.beginPath();
            pen.moveTo(bay - R / 2, y2);
            pen.lineTo(bay - R / 2, y3);
            pen.arc(bay, y3, R / 2, d, 0);
            pen.lineTo(bay + R / 2, y2);
            pen.closePath();
          };
          pen.save();
          D();
          pen.clip();
          {
            const gradient = pen.createLinearGradient(0, y3 - R / 2, 0, y2);
            gradient.addColorStop(0, "#030203");
            gradient.addColorStop(0.55, "#0e0807");
            gradient.addColorStop(1, "#2a160e");
            pen.fillStyle = gradient;
            pen.fillRect(bay - R, y3 - R, R * 2, y2 - y3 + R * 2);
          }
          for (let i = 0; i < 3; i++) {
            const $ = y4 - L * (0.33 - i * 0.12);
            const G = R * 0.062 * (0.85 + i * 0.12);
            const F = 16 + i * 7;
            for (let x = bay - R / 2 - G + A() * G * 2; x < bay + R / 2 + G; x += G * (2.1 + A() * 0.7)) {
              if (A() < y) continue;
              const y2 = $ + (A() - 0.5) * G * 0.8;
              pen.fillStyle = `rgb(${F + 8},${F},${F - 2})`;
              pen.beginPath();
              pen.ellipse(x, y2 + G * 2, G * 1.65, G * 1.35, 0, 0, d * 2);
              pen.fill();
              pen.beginPath();
              pen.arc(x, y2, G, 0, d * 2);
              pen.fill();
              if (A() < 0.16) {
                const K = A() < 0.5 ? -1 : 1;
                pen.strokeStyle = pen.fillStyle;
                pen.lineWidth = G * 0.55;
                pen.beginPath();
                pen.moveTo(x + K * G * 1.1, y2 + G * 1.6);
                pen.lineTo(x + K * G * 1.6, y2 - G * 1.6);
                pen.stroke();
                pen.beginPath();
                pen.arc(x + K * G * 1.65, y2 - G * 1.8, G * 0.45, 0, d * 2);
                pen.fill();
              }
              pen.strokeStyle = `rgba(255,${150 + i * 15},90,${0.22 + i * 0.12})`;
              pen.lineWidth = Math.max(0.9, G * 0.34);
              pen.beginPath();
              pen.arc(x, y2, G * 0.92, d * 1.05, d * 1.7);
              pen.stroke();
            }
          }
          pen.fillStyle = "#3a302b";
          pen.fillRect(bay - R, y4, R * 2, y2 - y4);
          pen.fillStyle = "rgba(255,220,180,0.16)";
          pen.fillRect(bay - R, y4, R * 2, Math.max(1, L * 0.02));
          pen.fillStyle = "rgba(0,0,0,0.55)";
          for (let i = 1; i < 7; i++)
            pen.fillRect(bay - R / 2 + (R * i) / 7 - R * 0.025, y4 + L * 0.04, R * 0.05, y2 - y4 - L * 0.05);
          pen.restore();
          pen.strokeStyle = "#5c5450";
          pen.lineWidth = R * 0.11;
          pen.beginPath();
          pen.moveTo(bay - R / 2, y2);
          pen.lineTo(bay - R / 2, y3);
          pen.arc(bay, y3, R / 2, d, 0);
          pen.lineTo(bay + R / 2, y2);
          pen.stroke();
          pen.strokeStyle = "rgba(0,0,0,0.5)";
          pen.lineWidth = R * 0.03;
          pen.beginPath();
          pen.arc(bay, y3, R / 2 - R * 0.055, d, 0);
          pen.stroke();
          pen.strokeStyle = "rgba(0,0,0,0.35)";
          pen.lineWidth = 1;
          for (let O = d * 1.08; O < d * 1.95; O += d / 7) {
            pen.beginPath();
            pen.moveTo(bay + Math.cos(O) * R * 0.445, y3 + Math.sin(O) * R * 0.445);
            pen.lineTo(bay + Math.cos(O) * R * 0.56, y3 + Math.sin(O) * R * 0.56);
            pen.stroke();
          }
          pen.fillStyle = "#6e6560";
          pen.beginPath();
          pen.moveTo(bay - R * 0.07, y3 - R * 0.44);
          pen.lineTo(bay + R * 0.07, y3 - R * 0.44);
          pen.lineTo(bay + R * 0.1, y3 - R * 0.62);
          pen.lineTo(bay - R * 0.1, y3 - R * 0.62);
          pen.closePath();
          pen.fill();
          u(bay - k / 2, P, k, L, 26, 0.12);
        }
        pen.globalCompositeOperation = "screen";
        {
          pen.beginPath();
          for (let i = 0; i <= 48; i++) {
            const x = -20 + ((e + 40) * i) / 48;
            if (i) {
              pen.lineTo(x, l(x, h));
            } else {
              pen.moveTo(x, l(x, h));
            }
          }
          for (let i = 48; i >= 0; i--) {
            const x = -20 + ((e + 40) * i) / 48;
            pen.lineTo(x, l(x, g));
          }
          pen.closePath();
          const gradient = pen.createLinearGradient(0, h, 0, g);
          gradient.addColorStop(0, "rgba(120,140,180,0.06)");
          gradient.addColorStop(0.6, "rgba(255,140,60,0)");
          gradient.addColorStop(1, "rgba(255,130,50,0.16)");
          pen.fillStyle = gradient;
          pen.fill();
        }
        pen.globalCompositeOperation = "source-over";
        for (const S of colosseumLayout.pil) {
          const y = l(S, h);
          const x = l(S, g);
          const k = r(S) * 0.17;
          const gradient = pen.createLinearGradient(S - k / 2, 0, S + k / 2, 0);
          gradient.addColorStop(0, "#1e1a19");
          gradient.addColorStop(0.35, "#57504b");
          gradient.addColorStop(0.6, "#3e3835");
          gradient.addColorStop(1, "#161312");
          pen.fillStyle = gradient;
          pen.fillRect(S - k / 2, y, k, x - y);
          pen.fillStyle = "#5e5652";
          pen.fillRect(S - k * 0.75, y, k * 1.5, (x - y) * 0.05);
          pen.fillRect(S - k * 0.7, x - (x - y) * 0.05, k * 1.4, (x - y) * 0.05);
          pen.fillStyle = "rgba(0,0,0,0.3)";
          for (let i = 1; i < 6; i++) pen.fillRect(S - k / 2, y + ((x - y) * i) / 6, k, 1);
        }
      };
      const c = (h, g, b) => {
        f(h, h + g * 0.35, "#6e635a");
        f(
          h + g * 0.35,
          h + g,
          decor.grad(pen, 0, h, 0, h + g, [
            [0, "#4a403a"],
            [1, "#231d1a"],
          ]),
        );
        f(h + g * 0.33, h + g * 0.4, "rgba(255,225,190,0.12)");
        f(h + g, h + g * 2.2, "rgba(0,0,0,0.38)");
        if (b) {
          const height = t * 0.017;
          pen.fillStyle = "#4c433d";
          for (let x = 2; x < e; x += t * 0.012) {
            const A = l(x, h);
            pen.fillRect(x, A - height, t * 0.005, height);
          }
          f(h - height * 1.18, h - height * 0.92, "#5e544c");
        }
      };
      p(
        t * 0.11,
        t * 0.255,
        [
          [0, "#3c3a3e"],
          [0.5, "#2a2627"],
          [1, "#221b19"],
        ],
        0.12,
        7,
      );
      c(t * 0.255, t * 0.02, true);
      p(
        t * 0.275,
        t * 0.4,
        [
          [0, "#2a2321"],
          [1, "#2a1e18"],
        ],
        0.08,
        19,
      );
      c(t * 0.4, t * 0.022, false);
      {
        const h = t * 0.422;
        const g = t * 0.556;
        f(
          h,
          g,
          decor.grad(pen, 0, h, 0, g, [
            [0, "#3a2f2a"],
            [0.5, "#2c2320"],
            [1, "#1c1513"],
          ]),
        );
        for (let i = 0; i < 4; i++) {
          const y = h + ((g - h) * i) / 4;
          const v = h + ((g - h) * (i + 1)) / 4;
          const width = t * 0.055;
          for (let x2 = -(((i % 2) * width) / 2) - width; x2 < e + width; x2 += width * (0.8 + n() * 0.4)) {
            const y2 = l(x2, y);
            const x = l(x2, v);
            const k = n();
            pen.fillStyle = `rgba(${k < 0.5 ? "0,0,0" : "255,230,200"},${0.03 + n() * 0.06})`;
            pen.fillRect(x2, y2, width, x - y2);
            pen.fillStyle = "rgba(0,0,0,0.45)";
            pen.fillRect(x2, y2, 1.2, x - y2);
            pen.fillRect(x2, x - 1, width, 1.2);
          }
        }
        u(0, h, e, g - h, 900, 0.1);
        for (const b of colosseumLayout.pil) {
          if (
            Math.abs(b - a) < colosseumLayout.gw * 1.4 ||
            Math.abs(Math.abs(b - a) - colosseumLayout.pd) < colosseumLayout.pw * 0.75
          )
            continue;
          const width = r(b) * 0.2;
          const y = l(b, h);
          const A = l(b, g);
          const gradient = pen.createLinearGradient(b - width / 2, 0, b + width / 2, 0);
          gradient.addColorStop(0, "#1a1514");
          gradient.addColorStop(0.4, "#4a403b");
          gradient.addColorStop(1, "#141010");
          pen.fillStyle = gradient;
          pen.fillRect(b - width / 2, y, width, A - y);
        }
        {
          const b = colosseumLayout.gw;
          const y = t * 0.556;
          const v = t * 0.44;
          const A = b / 2;
          for (let i = 0; i < 13; i++) {
            const k = d + (d * i) / 13;
            const L = d + (d * (i + 1)) / 13;
            const radius = A * 1;
            const radius2 = A * 1.32;
            const y = v + A;
            pen.fillStyle = i === 6 ? "#7a6e66" : i % 2 ? "#564c46" : "#4c433e";
            pen.beginPath();
            pen.arc(a, y, radius2, k, L);
            pen.arc(a, y, radius, L, k, true);
            pen.closePath();
            pen.fill();
            pen.strokeStyle = "rgba(0,0,0,0.6)";
            pen.lineWidth = 1;
            pen.stroke();
          }
          for (const side of [-1, 1]) {
            const gradient = pen.createLinearGradient(a + side * A, 0, a + side * A * 1.32, 0);
            gradient.addColorStop(0, "#2a2320");
            gradient.addColorStop(0.5, "#5a504a");
            gradient.addColorStop(1, "#2a2320");
            pen.fillStyle = gradient;
            pen.fillRect(Math.min(a + side * A, a + side * A * 1.32), v + A, A * 0.32, y - v - A);
          }
          pen.beginPath();
          pen.moveTo(a - A, y);
          pen.lineTo(a - A, v + A);
          pen.arc(a, v + A, A, d, 0);
          pen.lineTo(a + A, y);
          pen.closePath();
          const gradient = pen.createLinearGradient(0, v, 0, y);
          gradient.addColorStop(0, "#020102");
          gradient.addColorStop(0.7, "#0a0605");
          gradient.addColorStop(1, "#2a140a");
          pen.fillStyle = gradient;
          pen.fill();
          pen.save();
          pen.clip();
          const gradient2 = pen.createRadialGradient(a, y, 0, a, y, A * 1.4);
          gradient2.addColorStop(0, "rgba(255,120,50,0.35)");
          gradient2.addColorStop(1, "rgba(255,120,50,0)");
          pen.fillStyle = gradient2;
          pen.fillRect(a - A * 2, v, A * 4, y - v);
          pen.strokeStyle = "rgba(120,100,90,0.25)";
          pen.lineWidth = A * 0.08;
          pen.beginPath();
          pen.moveTo(a - A * 0.62, y);
          pen.lineTo(a - A * 0.62, v + A * 1.2);
          pen.arc(a, v + A * 1.2, A * 0.62, d, 0);
          pen.lineTo(a + A * 0.62, y);
          pen.stroke();
          pen.restore();
          SWB.render.colosseumCrest(pen, a, v - A * 0.42, A * 0.55);
        }
        for (const side of [-1, 1])
          SWB.render.colosseumPlaque(
            pen,
            a + side * colosseumLayout.pd,
            t * 0.489,
            colosseumLayout.pw,
            t * 0.1,
            side < 0
              ? ["WINNER", "STAYS ON"]
              : ["TABLE", live ? "" : String(Math.min(99, game.colTable || 1)).padStart(2, "0")],
            side > 0,
          );
        f(t * 0.548, t * 0.558, "#4c423c");
        f(t * 0.548, t * 0.551, "rgba(255,225,190,0.15)");
      }
      for (let h = 1; h < colosseumLayout.pk.length; h += 2)
        for (const side of [-1, 1]) {
          const b = a + side * (colosseumLayout.pk[h] - a);
          const y = l(b, t * 0.104);
          const cbw = r(b) * 0.42;
          SWB.render.colosseumBanner(pen, b, y, cbw, (l(b, t * 0.25) - y) * 0.86, { seed: h * 7 + side, gold: true });
        }
      for (let h = 2; h < colosseumLayout.pk.length; h += 2)
        for (const side of [-1, 1]) {
          const b = a + side * (colosseumLayout.pk[h] - a);
          const y = l(b, t * 0.275);
          const cbw = r(b) * 0.34;
          SWB.render.colosseumBanner(pen, b, y, cbw, (l(b, t * 0.4) - y) * 0.8, { seed: h * 11 + side });
        }
      decor.vfill(pen, t * 0.556, t, e, [
        [0, "#1c1614"],
        [1, "#0c0909"],
      ]);
      {
        const { pcy: y2, prx: g, pry: b } = colosseumLayout;
        const y = (A, S) => [a + A * g, y2 + S * b];
        {
          const A = t * 0.07;
          pen.beginPath();
          pen.ellipse(a, y2 + A, g, b, 0, 0, d);
          pen.lineTo(a - g, y2);
          pen.ellipse(a, y2, g, b, 0, d, 0, true);
          pen.closePath();
          const gradient = pen.createLinearGradient(0, y2, 0, y2 + b + A);
          gradient.addColorStop(0, "#2c2422");
          gradient.addColorStop(1, "#120e0d");
          pen.fillStyle = gradient;
          pen.fill();
          pen.strokeStyle = "rgba(0,0,0,0.5)";
          pen.lineWidth = 1;
          for (let P = 0.08; P < d; P += d / 18) {
            const x = a + Math.cos(P) * g;
            const y = y2 + Math.sin(P) * b;
            pen.beginPath();
            pen.moveTo(x, y);
            pen.lineTo(x, y + A);
            pen.stroke();
          }
        }
        pen.save();
        pen.beginPath();
        pen.ellipse(a, y2, g, b, 0, 0, d * 2);
        pen.clip();
        {
          const gradient = pen.createRadialGradient(a, y2 - b * 0.3, 0, a, y2, g);
          gradient.addColorStop(0, "#2a2629");
          gradient.addColorStop(0.45, "#1a1719");
          gradient.addColorStop(1, "#0a0809");
          pen.fillStyle = gradient;
          pen.fillRect(a - g, y2 - b, g * 2, b * 2);
        }
        const v = [0.16, 0.34, 0.52, 0.68, 0.81, 0.92, 1];
        for (let i = 0; i < v.length; i++) {
          const S = i ? v[i - 1] : 0;
          const P = v[i];
          const x = i ? Math.round(8 + i * 6) : 1;
          const k = n() * d;
          for (let j = 0; j < x; j++) {
            const R = k + (d * 2 * j) / x;
            const I = k + (d * 2 * (j + 1)) / x;
            pen.beginPath();
            if (!i) pen.ellipse(a, y2, g * P, b * P, 0, 0, d * 2);
            else {
              for (let i = 0; i <= 6; i++) {
                const $ = R + ((I - R) * i) / 6;
                const [x, y2] = y(Math.cos($) * P, Math.sin($) * P);
                if (i) {
                  pen.lineTo(x, y2);
                } else {
                  pen.moveTo(x, y2);
                }
              }
              for (let i = 6; i >= 0; i--) {
                const $ = R + ((I - R) * i) / 6;
                const [x, y2] = y(Math.cos($) * S, Math.sin($) * S);
                pen.lineTo(x, y2);
              }
              pen.closePath();
            }
            const E = n();
            const D = i === v.length - 1 ? -0.06 : 0;
            pen.fillStyle =
              E < 0.5 ? `rgba(0,0,0,${0.03 + n() * 0.07 - D * 0.5})` : `rgba(210,205,215,${0.01 + n() * 0.025})`;
            pen.fill();
            pen.strokeStyle = "rgba(0,0,0,0.55)";
            pen.lineWidth = 1.1;
            pen.stroke();
            pen.strokeStyle = "rgba(255,245,240,0.05)";
            pen.lineWidth = 0.6;
            pen.stroke();
            if (i && n() < 0.12) {
              const O = (R + I) / 2 + (n() - 0.5) * 0.2;
              const [x, y2] = y(Math.cos(O) * S, Math.sin(O) * S);
              const [x2, y3] = y(Math.cos(O + (n() - 0.5) * 0.1) * P, Math.sin(O) * P);
              pen.strokeStyle = "rgba(0,0,0,0.35)";
              pen.lineWidth = 0.8;
              pen.beginPath();
              pen.moveTo(x, y2);
              pen.lineTo(x2, y3);
              pen.stroke();
            }
          }
        }
        for (let i = 0; i < 500; i++) {
          const S = n() * d * 2;
          const P = Math.sqrt(n());
          const [x, y2] = y(Math.cos(S) * P, Math.sin(S) * P);
          pen.fillStyle = n() < 0.5 ? `rgba(0,0,0,${0.05 + n() * 0.1})` : `rgba(255,240,235,${0.01 + n() * 0.03})`;
          pen.fillRect(x, y2, 1 + n() * 2.5, 0.6 + n());
        }
        for (let i = 0; i < 9; i++) {
          let S = n() * d * 2;
          let P = 0.55 + n() * 0.45;
          let x = Math.cos(S) * P;
          let k = Math.sin(S) * P;
          let L = n() * d * 2;
          const list = [y(x, k)];
          const I = n() < 0.4;
          for (let i = 0; i < 6 + n() * 10; i++) {
            L += (n() - 0.5) * 1.3;
            const O = 0.025 + n() * 0.04;
            x += Math.cos(L) * O;
            k += Math.sin(L) * O;
            if (x * x + k * k > 1) break;
            list.push(y(x, k));
            if (n() < 0.15) {
              const $ = y(x + Math.cos(L + 1) * 0.05, k + Math.sin(L + 1) * 0.05);
              list.push($, y(x, k));
            }
          }
          const E = () => {
            pen.beginPath();
            list.forEach(([x, y], index) => (index ? pen.lineTo(x, y) : pen.moveTo(x, y)));
          };
          if (I) {
            pen.globalCompositeOperation = "lighter";
            E();
            pen.strokeStyle = "rgba(255,40,20,0.1)";
            pen.lineWidth = 5;
            pen.stroke();
            pen.globalCompositeOperation = "source-over";
          }
          E();
          pen.strokeStyle = "rgba(0,0,0,0.6)";
          pen.lineWidth = 1.1;
          pen.stroke();
          if (I) {
            E();
            pen.strokeStyle = "rgba(255,70,40,0.55)";
            pen.lineWidth = 0.6;
            pen.stroke();
          }
        }
        pen.globalCompositeOperation = "screen";
        {
          const gradient = pen.createLinearGradient(0, y2 - b, 0, y2 + b * 0.2);
          gradient.addColorStop(0, "rgba(170,180,210,0.16)");
          gradient.addColorStop(0.35, "rgba(170,180,210,0.05)");
          gradient.addColorStop(1, "rgba(170,180,210,0)");
          pen.fillStyle = gradient;
          pen.fillRect(a - g, y2 - b, g * 2, b * 1.2);
        }
        for (const side of [-1, 1]) {
          const S = a + side * colosseumLayout.sbx;
          const gradient = pen.createLinearGradient(0, y2 - b, 0, y2 + b * 0.3);
          gradient.addColorStop(0, "rgba(150,20,28,0.22)");
          gradient.addColorStop(1, "rgba(150,20,28,0)");
          pen.fillStyle = gradient;
          pen.fillRect(S - colosseumLayout.sbw * 0.4, y2 - b, colosseumLayout.sbw * 0.8, b * 1.3);
        }
        for (let i = 0; i < 7; i++) {
          const S = a + (i - 3) * g * 0.18 + n() * g * 0.04;
          const P = y2 - b * (0.55 - n() * 0.3);
          const width = g * (0.04 + n() * 0.05);
          const gradient = pen.createLinearGradient(0, P - b * 0.05, 0, P + b * 0.05);
          gradient.addColorStop(0, "rgba(230,236,255,0)");
          gradient.addColorStop(0.5, `rgba(230,236,255,${0.05 + n() * 0.05})`);
          gradient.addColorStop(1, "rgba(230,236,255,0)");
          pen.fillStyle = gradient;
          pen.fillRect(S - width / 2, P - b * 0.05, width, b * 0.1);
        }
        {
          const gradient = pen.createRadialGradient(a, y2 - b * 0.35, 0, a, y2 - b * 0.35, g * 0.5);
          gradient.addColorStop(0, "rgba(200,215,240,0.22)");
          gradient.addColorStop(1, "rgba(200,215,240,0)");
          pen.save();
          pen.translate(a, y2 - b * 0.35);
          pen.scale(1, 0.4);
          pen.translate(-a, -(y2 - b * 0.35));
          pen.fillStyle = gradient;
          pen.fillRect(a - g, y2 - b * 2, g * 2, b * 4);
          pen.restore();
        }
        for (const A of colosseumLayout.br) {
          if (A.y < t * 0.5) continue;
          const y = A.foot + (A.foot - A.y) * 0.9;
          const P = (A.foot - A.y) * 1.3 + A.s * 4;
          const gradient = pen.createRadialGradient(A.x, y, 0, A.x, y, P);
          gradient.addColorStop(0, "rgba(255,150,70,0.42)");
          gradient.addColorStop(0.4, "rgba(255,120,50,0.14)");
          gradient.addColorStop(1, "rgba(255,120,50,0)");
          pen.save();
          pen.translate(A.x, y);
          pen.scale(0.22, 1);
          pen.translate(-A.x, -y);
          pen.fillStyle = gradient;
          pen.fillRect(A.x - P, y - P, P * 2, P * 2);
          pen.restore();
          const k = A.s * 10;
          const gradient2 = pen.createRadialGradient(A.x, A.foot, 0, A.x, A.foot, k);
          gradient2.addColorStop(0, "rgba(255,140,60,0.28)");
          gradient2.addColorStop(1, "rgba(255,140,60,0)");
          pen.save();
          pen.translate(A.x, A.foot);
          pen.scale(1, 0.3);
          pen.translate(-A.x, -A.foot);
          pen.fillStyle = gradient2;
          pen.fillRect(A.x - k, A.foot - k, k * 2, k * 2);
          pen.restore();
        }
        {
          const A = colosseumLayout.pcy - colosseumLayout.pry * 0.75;
          const gradient = pen.createLinearGradient(a - colosseumLayout.cbw * 0.5, 0, a + colosseumLayout.cbw * 0.5, 0);
          gradient.addColorStop(0, "rgba(160,20,30,0)");
          gradient.addColorStop(0.5, "rgba(160,20,30,0.16)");
          gradient.addColorStop(1, "rgba(160,20,30,0)");
          pen.fillStyle = gradient;
          pen.fillRect(
            a - colosseumLayout.cbw * 0.5,
            colosseumLayout.pcy - colosseumLayout.pry,
            colosseumLayout.cbw,
            colosseumLayout.pry * 0.6,
          );
        }
        pen.globalCompositeOperation = "source-over";
        pen.strokeStyle = "rgba(120,20,16,0.85)";
        pen.lineWidth = 3;
        pen.beginPath();
        pen.ellipse(a, y2, colosseumLayout.rrx, colosseumLayout.rry, 0, 0, d * 2);
        pen.stroke();
        pen.strokeStyle = "rgba(255,255,255,0.05)";
        pen.lineWidth = 1;
        pen.beginPath();
        pen.ellipse(a, y2, colosseumLayout.rrx * 0.97, colosseumLayout.rry * 0.97, 0, 0, d * 2);
        pen.stroke();
        for (let i = 0; i < 4; i++) {
          const S = d / 4 + (i * d) / 2;
          const [x2, y] = [a + Math.cos(S) * colosseumLayout.rrx * 0.9, y2 + Math.sin(S) * colosseumLayout.rry * 0.9];
          const [x, y3] = [a + Math.cos(S) * colosseumLayout.rrx * 1.06, y2 + Math.sin(S) * colosseumLayout.rry * 1.06];
          pen.strokeStyle = "rgba(170,30,22,0.7)";
          pen.lineWidth = 2;
          pen.beginPath();
          pen.moveTo(x2, y);
          pen.lineTo(x, y3);
          pen.stroke();
        }
        {
          const width = Math.min(colosseumLayout.rrx * 0.78, e * 0.54);
          const colosseumLogo = SWB.render.colosseumLogo(Math.round(width), "#ece6dc");
          pen.save();
          pen.translate(a, colosseumLayout.logoY);
          pen.scale(1, 0.36);
          pen.globalAlpha = 0.7;
          pen.drawImage(
            colosseumLogo,
            -width / 2,
            ((-colosseumLogo.height * width) / colosseumLogo.width) * 0.55,
            width,
            (colosseumLogo.height * width) / colosseumLogo.width,
          );
          pen.restore();
        }
        pen.restore();
        pen.strokeStyle = "rgba(0,0,0,0.7)";
        pen.lineWidth = 3;
        pen.beginPath();
        pen.ellipse(a, y2, g, b, 0, d, 0);
        pen.stroke();
        pen.strokeStyle = "rgba(200,180,165,0.4)";
        pen.lineWidth = 1.4;
        pen.beginPath();
        pen.ellipse(a, y2, g * 0.995, b * 0.99, 0, d, 0);
        pen.stroke();
      }
      for (const h of colosseumLayout.br) SWB.render.colosseumBrazier(pen, h);
      {
        const cbw = colosseumLayout.cbw;
        const y = t * 0.062;
        const b = t * 0.335;
        pen.strokeStyle = "#1a1614";
        pen.lineWidth = 2;
        for (const side of [-1, 1]) {
          pen.beginPath();
          pen.moveTo(a + side * cbw * 0.45, y);
          pen.lineTo(a + side * cbw * 0.2, -2);
          pen.stroke();
        }
        if (!live) {
          SWB.render.colosseumBanner(pen, a, y, cbw, b, { seed: 99, logo: true, crest: true, big: true });
        }
      }
      for (const side of [-1, 1]) {
        const g = a + side * colosseumLayout.fx;
        const b = colosseumLayout.fw;
        const gradient = pen.createLinearGradient(g - b / 2, 0, g + b / 2, 0);
        gradient.addColorStop(0, "#0e0b0b");
        gradient.addColorStop(side < 0 ? 0.7 : 0.3, "#3e3632");
        gradient.addColorStop(1, "#0c0a0a");
        pen.fillStyle = gradient;
        pen.fillRect(g - b / 2, 0, b, t * 0.62);
        pen.fillStyle = "rgba(0,0,0,0.35)";
        for (let i = 1; i < 14; i++) pen.fillRect(g - b / 2, (t * 0.62 * i) / 14, b, 1.2);
        u(g - b / 2, 0, b, t * 0.62, 250, 0.12);
        pen.fillStyle = "#3a322e";
        pen.fillRect(g - b * 0.65, t * 0.58, b * 1.3, t * 0.045);
        pen.fillStyle = "rgba(255,220,180,0.12)";
        pen.fillRect(g - b * 0.65, t * 0.58, b * 1.3, 1.5);
        if (!live) {
          SWB.render.colosseumBanner(pen, g + side * b * 0.05, -t * 0.01, colosseumLayout.sbw, t * 0.37, {
            seed: 50 + side,
            logo: true,
            big: true,
            tilt: side * 0.012,
          });
        }
      }
      pen.globalCompositeOperation = "screen";
      for (const h of colosseumLayout.br) {
        const g = h.s * (h.y > t * 0.6 ? 10 : 11);
        const gradient = pen.createRadialGradient(h.x, h.y - h.s, 0, h.x, h.y - h.s, g);
        gradient.addColorStop(0, "rgba(255,160,70,0.55)");
        gradient.addColorStop(0.3, "rgba(255,120,50,0.2)");
        gradient.addColorStop(1, "rgba(255,100,40,0)");
        pen.fillStyle = gradient;
        pen.fillRect(h.x - g, h.y - h.s - g, g * 2, g * 2);
      }
      for (const [h, g, b, y, v] of colosseumLayout.rays) {
        const gradient = pen.createLinearGradient(0, 0, 0, t * 0.8);
        gradient.addColorStop(0, `rgba(225,235,255,${v})`);
        gradient.addColorStop(0.6, `rgba(225,235,255,${v * 0.45})`);
        gradient.addColorStop(1, "rgba(225,235,255,0)");
        pen.fillStyle = gradient;
        pen.beginPath();
        pen.moveTo(h - b / 2, 0);
        pen.lineTo(h + b / 2, 0);
        pen.lineTo(g + y / 2, t * 0.8);
        pen.lineTo(g - y / 2, t * 0.8);
        pen.closePath();
        pen.fill();
      }
      {
        const y = t * 0.47;
        const g = t * 0.22;
        const gradient = pen.createRadialGradient(a, y, 0, a, y, g);
        gradient.addColorStop(0, "rgba(255,215,170,0.22)");
        gradient.addColorStop(0.5, "rgba(255,170,110,0.08)");
        gradient.addColorStop(1, "rgba(255,170,110,0)");
        pen.save();
        pen.translate(a, y);
        pen.scale(0.8, 1);
        pen.translate(-a, -y);
        pen.fillStyle = gradient;
        pen.fillRect(a - g, y - g, g * 2, g * 2);
        pen.restore();
      }
      pen.globalCompositeOperation = "source-over";
      for (const side of [-1, 1]) {
        const gradient = pen.createRadialGradient(side < 0 ? 0 : e, 0, 0, side < 0 ? 0 : e, 0, Math.max(e, t) * 0.55);
        gradient.addColorStop(0, "rgba(0,0,0,0.45)");
        gradient.addColorStop(1, "rgba(0,0,0,0)");
        pen.fillStyle = gradient;
        pen.fillRect(0, 0, e, t);
      }
    },
    anim(pen, e, t, s) {
      const colosseumLayout = SWB.render.colosseumLayout(e, t);
      const x = colosseumLayout.cx;
      const l = Math.PI;
      const colosseumHeat2 = colosseumHeat();
      drawColosseumLife(pen, e, t, s, colosseumLayout);
      drawTablePanel(pen, x + colosseumLayout.pd, t * 0.493, t * 0.1);
      pen.save();
      pen.globalCompositeOperation = "lighter";
      {
        drawImpactWave(pen, colosseumLayout);
        const r = (0.72 + 0.28 * Math.sin(s / 650)) * (1 + 0.5 * colosseumHeat2);
        for (const [lineWidth, c, h] of [
          [12, 0.07, "255,40,20"],
          [5, 0.2, "255,50,30"],
          [1.6, 0.85, "255,150,120"],
        ]) {
          pen.strokeStyle = `rgba(${h},${c * r})`;
          pen.lineWidth = lineWidth;
          pen.beginPath();
          pen.ellipse(x, colosseumLayout.pcy, colosseumLayout.rrx, colosseumLayout.rry, 0, 0, l * 2);
          pen.stroke();
        }
        const d = (s / 2600) % (l * 2);
        for (const [p, lineWidth, h] of [
          [0.5, 5, 0.12],
          [0.28, 2.4, 0.35],
          [0.1, 1.6, 0.8],
        ]) {
          pen.strokeStyle = `rgba(255,170,130,${h})`;
          pen.lineWidth = lineWidth;
          pen.beginPath();
          pen.ellipse(x, colosseumLayout.pcy, colosseumLayout.rrx, colosseumLayout.rry, 0, d - p, d);
          pen.stroke();
        }
        const x2 = x + Math.cos(d) * colosseumLayout.rrx;
        const y = colosseumLayout.pcy + Math.sin(d) * colosseumLayout.rry;
        pen.fillStyle = "rgba(255,150,110,0.35)";
        pen.beginPath();
        pen.arc(x2, y, 6, 0, l * 2);
        pen.fill();
        pen.fillStyle = "rgba(255,240,225,0.95)";
        pen.beginPath();
        pen.arc(x2, y, 2.2, 0, l * 2);
        pen.fill();
      }
      colosseumLayout.br.forEach((r, index) => {
        const f = 0.85 + 0.15 * Math.sin(s / 90 + index * 2.3) + 0.08 * Math.sin(s / 37 + index) + 0.3 * colosseumHeat2;
        const u = r.s * 4.8;
        if (!r.gG) {
          r.gG = pen.createRadialGradient(r.x, r.y - r.s * 0.8, 0, r.x, r.y - r.s * 0.8, u);
          r.gG.addColorStop(0, "rgba(255,170,80,0.34)");
          r.gG.addColorStop(1, "rgba(255,120,40,0)");
          const p = r.s * 3.4;
          r.fG = pen.createLinearGradient(0, r.y, 0, r.y - p);
          r.fG.addColorStop(0, "rgba(255,250,215,0.95)");
          r.fG.addColorStop(0.25, "rgba(255,200,90,0.85)");
          r.fG.addColorStop(0.6, "rgba(255,100,30,0.55)");
          r.fG.addColorStop(1, "rgba(200,40,10,0)");
          r.cG = pen.createLinearGradient(0, r.y, 0, r.y - r.s * 1.3);
          r.cG.addColorStop(0, "rgba(255,255,240,0.9)");
          r.cG.addColorStop(1, "rgba(255,230,150,0)");
        }
        pen.globalAlpha = Math.min(1, f);
        pen.fillStyle = r.gG;
        pen.fillRect(r.x - u, r.y - r.s * 0.8 - u, u * 2, u * 2);
        pen.globalAlpha = 1;
        pen.fillStyle = r.fG;
        for (let i = 0; i < 5; i++) {
          const c = s / 150 + index * 7.1 + i * 2.3;
          const h = 1 - Math.abs(i - 2) / 2.5;
          const g =
            r.s * (1 + 0.42 * colosseumHeat2) * (1.2 + 1.5 * h + 0.5 * Math.sin(c * 1.3) + 0.3 * Math.sin(c * 3.7));
          const b = r.s * (0.5 + 0.45 * h);
          const y = r.x + (i - 2) * r.s * 0.38;
          const v = Math.sin(c) * r.s * 0.3 - (i - 2) * r.s * 0.08;
          pen.beginPath();
          pen.moveTo(y - b / 2, r.y);
          pen.bezierCurveTo(y - b * 0.75, r.y - g * 0.35, y + v - b * 0.25, r.y - g * 0.7, y + v * 1.3, r.y - g);
          pen.bezierCurveTo(y + v + b * 0.2, r.y - g * 0.65, y + b * 0.7, r.y - g * 0.3, y + b / 2, r.y);
          pen.closePath();
          pen.fill();
        }
        {
          const p = r.s * (1.1 + 0.2 * Math.sin(s / 70 + index));
          pen.fillStyle = r.cG;
          pen.beginPath();
          pen.moveTo(r.x - r.s * 0.45, r.y);
          pen.quadraticCurveTo(r.x - r.s * 0.3, r.y - p * 0.6, r.x + Math.sin(s / 110 + index) * r.s * 0.1, r.y - p);
          pen.quadraticCurveTo(r.x + r.s * 0.3, r.y - p * 0.6, r.x + r.s * 0.45, r.y);
          pen.closePath();
          pen.fill();
        }
      });
      for (let i = 0; i < colosseumLayout.br.length * (3 + Math.round(4 * colosseumHeat2)); i++) {
        const d = colosseumLayout.br[i % colosseumLayout.br.length];
        const f = 1400 + ((i * 173) % 900);
        const u = ((s + i * 397) % f) / f;
        const x = d.x + Math.sin(u * 5 + i) * d.s * 1.2 + (((i * 7) % 5) - 2) * d.s * 0.25;
        const y = d.y - d.s * 1.5 - u * d.s * 13;
        const h = Math.max(1, d.s * 0.13);
        pen.fillStyle = `rgba(255,${150 + (i % 3) * 30},70,${(1 - u) * 0.9})`;
        pen.fillRect(x, y, h, h);
      }
      for (let i = 0; i < 34; i++) {
        const ray = colosseumLayout.rays[i % colosseumLayout.rays.length];
        const f = 9000 + ((i * 911) % 6000);
        const u = ((s + i * 1733) % f) / f;
        const p = (i * 0.618) % 1;
        const y = t * 0.8 * ((p + u * 0.35) % 1);
        const h = y / (t * 0.8);
        const x = ray[0] + (ray[1] - ray[0]) * h + Math.sin(s / 1300 + i) * (ray[2] + (ray[3] - ray[2]) * h) * 0.35;
        pen.fillStyle = `rgba(255,250,235,${0.35 * Math.sin(u * l) * (1 - h * 0.6)})`;
        pen.fillRect(x, y, 1.4, 1.4);
      }
      pen.restore();
    },
  },
  "ar-ring": {
    draw(pen, e, t) {
      const s = decor.rnd(31);
      const y2 = t * 0.5;
      const x2 = e * 0.13;
      const x3 = e * 0.87;
      const r = t * 0.16;
      decor.vfill(pen, 0, t, e, [
        [0, "#04060d"],
        [0.35, "#0b1124"],
        [0.5, "#141a33"],
        [1, "#05070e"],
      ]);
      pen.strokeStyle = "#1c2236";
      pen.lineWidth = Math.max(2, e * 0.008);
      for (const g of [t * 0.035, t * 0.06]) {
        pen.beginPath();
        pen.moveTo(0, g);
        pen.lineTo(e, g);
        pen.stroke();
      }
      pen.lineWidth = 1;
      for (let x = 0; x < e; x += e * 0.04) {
        pen.beginPath();
        pen.moveTo(x, t * 0.035);
        pen.lineTo(x + e * 0.02, t * 0.06);
        pen.lineTo(x + e * 0.04, t * 0.035);
        pen.stroke();
      }
      {
        const width = e * 0.36;
        const b = t * 0.075;
        const x = e / 2 - width / 2;
        const y = t * 0.085;
        pen.strokeStyle = "#2a3048";
        pen.lineWidth = 2;
        for (const S of [0.2, 0.8]) {
          pen.beginPath();
          pen.moveTo(x + width * S, t * 0.06);
          pen.lineTo(x + width * S, y);
          pen.stroke();
        }
        pen.fillStyle = "#10131f";
        pen.fillRect(x - 4, y - 4, width + 8, b + 8);
        const color = decor.grad(pen, 0, y, 0, y + b, [
          [0, "#1b2a5a"],
          [1, "#0c1430"],
        ]);
        pen.fillStyle = color;
        pen.fillRect(x, y, width, b);
        decor.neon(pen, "SWB", e / 2, y + b * 0.42, Math.round(b * 0.36), "#ffd43b");
        pen.fillStyle = "rgba(255,255,255,0.5)";
        pen.font = `700 ${Math.round(b * 0.2)}px "Barlow Condensed", sans-serif`;
        pen.textAlign = "center";
        pen.fillText("ROUND 1 · COMBAT PRINCIPAL", e / 2, y + b * 0.82);
        pen.fillStyle = "rgba(255,255,255,0.05)";
        for (let y2 = y; y2 < y + b; y2 += 3) pen.fillRect(x, y2, width, 1);
      }
      const list = (arenaParticles[Math.round(e) + "x" + Math.round(t)] = []);
      const f = ["#f1d3b3", "#e0b48c", "#c68e5f", "#8d5a3b", "#5c3a26", "#f6e0c8"];
      const u = ["#1b1b1f", "#4a2e1a", "#7a4a22", "#c9a35a", "#d8d8d8", "#8a2a1a"];
      const p = ["#b8302a", "#2f5fb6", "#c9a13e", "#2f9a55", "#cfd6e2", "#6a42c0", "#d9741a", "#22262e"];
      const c = (g, b, y, color, color2, S, row) => {
        for (let i = 0; i < b; i++) {
          const k = g + i * y * 1.15;
          pen.fillStyle = color;
          pen.fillRect(0, k + y * 0.35, e, y * 1.2);
          for (let L = -y; L < e + y; L += y * (0.62 + s() * 0.25)) {
            if (s() > S) continue;
            const x = L + s() * y * 0.2;
            const I = k + s() * y * 0.12;
            const E = y * (0.2 + s() * 0.05);
            if (row) {
              if (Math.abs(x - x2) < e * 0.035 || Math.abs(x - x3) < e * 0.035) continue;
              list.push({
                x: x,
                y: I + E * 0.6,
                r: E * 1.25,
                row: row,
                a: 0.55 + row * 0.15,
                ph: s() * 6,
                sd: s(),
                sk: f[Math.floor(s() * f.length)],
                hc: u[Math.floor(s() * u.length)],
                sh: p[Math.floor(s() * p.length)],
                hair: Math.floor(s() * 4),
              });
              continue;
            }
            pen.fillStyle = color;
            pen.beginPath();
            pen.ellipse(x, I + E * 2.1, E * 1.55, E * 1.25, 0, Math.PI, 0);
            pen.fill();
            pen.beginPath();
            pen.arc(x, I + E * 0.6, E, 0, Math.PI * 2);
            pen.fill();
            pen.strokeStyle = color2;
            pen.lineWidth = Math.max(0.8, E * 0.22);
            pen.beginPath();
            pen.arc(x, I + E * 0.6, E, Math.PI * 1.1, Math.PI * 1.75);
            pen.stroke();
          }
        }
      };
      c(t * 0.2, 3, e * 0.03, "#151b36", "rgba(150,180,255,0.55)", 0.85, 1);
      c(t * 0.29, 3, e * 0.042, "#10152b", "rgba(180,200,255,0.65)", 0.9, 2);
      c(t * 0.39, 2, e * 0.058, "#0b0f20", "rgba(210,220,255,0.7)", 0.92);
      decor.vfill(pen, y2 - r * 0.42, y2, e, [
        [0, "#121830"],
        [1, "#090c18"],
      ]);
      pen.fillStyle = "#1d2645";
      pen.fillRect(0, y2 - r * 0.42, e, 3);
      for (let i = 0; i < 9; i++) {
        const x = e * (0.06 + i * 0.11 + s() * 0.03);
        pen.fillStyle = "#05070e";
        pen.beginPath();
        pen.arc(x, y2 - r * 0.5, e * 0.028, 0, Math.PI * 2);
        pen.fill();
        pen.fillRect(x - e * 0.035, y2 - r * 0.5, e * 0.07, r * 0.4);
      }
      pen.save();
      pen.globalCompositeOperation = "screen";
      for (const [g, b] of [
        [0.12, "rgba(255,236,200,"],
        [0.38, "rgba(255,246,225,"],
        [0.62, "rgba(255,246,225,"],
        [0.88, "rgba(255,236,200,"],
      ]) {
        const y = e * (0.5 + (g - 0.5) * 0.35);
        for (const [v, A] of [
          [0.24, 0.05],
          [0.15, 0.06],
          [0.07, 0.08],
        ]) {
          const gradient = pen.createLinearGradient(e * g, t * 0.05, y, t * 0.64);
          gradient.addColorStop(0, b + A * 1.8 + ")");
          gradient.addColorStop(0.55, b + A * 0.6 + ")");
          gradient.addColorStop(1, b + "0)");
          pen.fillStyle = gradient;
          pen.beginPath();
          pen.moveTo(e * g - e * 0.008, t * 0.05);
          pen.lineTo(e * g + e * 0.008, t * 0.05);
          pen.lineTo(y + e * v, t * 0.66);
          pen.lineTo(y - e * v, t * 0.66);
          pen.closePath();
          pen.fill();
        }
        pen.fillStyle = "#fff6dc";
        pen.beginPath();
        pen.ellipse(e * g, t * 0.052, e * 0.018, t * 0.006, 0, 0, Math.PI * 2);
        pen.fill();
      }
      for (let i = 0; i < 26; i++) {
        const b = s() * e;
        const y = t * (0.1 + s() * 0.45);
        const v = e * (0.08 + s() * 0.12);
        const gradient = pen.createRadialGradient(b, y, 0, b, y, v);
        gradient.addColorStop(0, "rgba(180,190,230,0.05)");
        gradient.addColorStop(1, "rgba(180,190,230,0)");
        pen.fillStyle = gradient;
        pen.fillRect(b - v, y - v, v * 2, v * 2);
      }
      pen.restore();
      pen.save();
      pen.beginPath();
      pen.moveTo(x2, y2);
      pen.lineTo(x3, y2);
      pen.lineTo(e * 1.25, t);
      pen.lineTo(-e * 0.25, t);
      pen.closePath();
      pen.clip();
      decor.vfill(pen, y2, t, e, [
        [0, "#c9ced8"],
        [0.35, "#e9ecf2"],
        [1, "#d4d9e2"],
      ]);
      pen.globalAlpha = 0.07;
      pen.strokeStyle = "#6a7080";
      pen.lineWidth = 1;
      for (let i = 0; i < 70; i++) {
        const y = y2 + (t - y2) * Math.pow(s(), 1.3);
        pen.beginPath();
        pen.moveTo(0, y);
        pen.lineTo(e, y + (s() - 0.5) * 4);
        pen.stroke();
      }
      pen.globalAlpha = 1;
      for (let i = 0; i < 14; i++) {
        pen.fillStyle = `rgba(90,80,70,${0.02 + s() * 0.025})`;
        pen.beginPath();
        pen.ellipse(
          e * (0.15 + s() * 0.7),
          y2 + (t - y2) * (0.1 + s() * 0.85),
          e * (0.01 + s() * 0.025),
          t * (0.003 + s() * 0.006),
          s() * 3,
          0,
          Math.PI * 2,
        );
        pen.fill();
      }
      {
        const x = e / 2;
        const y = t * 0.705;
        const radiusX = e * 0.3;
        const radiusY = t * 0.055;
        pen.save();
        pen.globalAlpha = 0.16;
        pen.strokeStyle = "#1d2645";
        pen.lineWidth = Math.max(2, e * 0.012);
        pen.beginPath();
        pen.ellipse(x, y, radiusX, radiusY, 0, 0, Math.PI * 2);
        pen.stroke();
        pen.lineWidth = Math.max(1, e * 0.004);
        pen.beginPath();
        pen.ellipse(x, y, radiusX * 0.82, radiusY * 0.82, 0, 0, Math.PI * 2);
        pen.stroke();
        pen.translate(x, y);
        pen.scale(1, (radiusY / radiusX) * 1.4);
        pen.fillStyle = "#1d2645";
        pen.font = `900 ${Math.round(e * 0.075)}px "Barlow Condensed", sans-serif`;
        pen.textAlign = "center";
        pen.textBaseline = "middle";
        pen.fillText("SWB", 0, 0);
        pen.restore();
      }
      {
        const gradient = pen.createRadialGradient(e / 2, t * 0.66, 0, e / 2, t * 0.66, e * 0.7);
        gradient.addColorStop(0, "rgba(255,248,228,0.45)");
        gradient.addColorStop(1, "rgba(255,248,228,0)");
        pen.fillStyle = gradient;
        pen.fillRect(0, y2, e, t - y2);
        const gradient2 = pen.createLinearGradient(0, 0, e, 0);
        gradient2.addColorStop(0, "rgba(10,14,30,0.35)");
        gradient2.addColorStop(0.25, "rgba(10,14,30,0)");
        gradient2.addColorStop(0.75, "rgba(10,14,30,0)");
        gradient2.addColorStop(1, "rgba(10,14,30,0.35)");
        pen.fillStyle = gradient2;
        pen.fillRect(0, y2, e, t - y2);
      }
      pen.fillStyle = "rgba(20,24,40,0.12)";
      pen.fillRect(x2, y2, x3 - x2, t * 0.012);
      pen.restore();
      pen.strokeStyle = "#8b93a6";
      pen.lineWidth = 2;
      pen.beginPath();
      pen.moveTo(x2, y2);
      pen.lineTo(x3, y2);
      pen.stroke();
      const h = (g, b, y) => {
        const v = e * 0.03;
        const color = decor.grad(pen, g - v / 2, 0, g + v / 2, 0, [
          [0, "#2b2f3a"],
          [0.45, "#9aa3b5"],
          [1, "#2b2f3a"],
        ]);
        pen.fillStyle = color;
        pen.fillRect(g - v / 2, y2 - r - t * 0.012, v, r + t * 0.012);
        const color2 = decor.grad(pen, g - v * 0.9, 0, g + v * 0.9, 0, [
          [0, y],
          [0.4, b],
          [1, y],
        ]);
        pen.fillStyle = color2;
        pen.beginPath();
        if (pen.roundRect) {
          pen.roundRect(g - v * 0.9, y2 - r * 0.92, v * 1.8, r * 0.84, v * 0.5);
        } else {
          pen.rect(g - v * 0.9, y2 - r * 0.92, v * 1.8, r * 0.84);
        }
        pen.fill();
        pen.fillStyle = "rgba(255,255,255,0.35)";
        pen.fillRect(g - v * 0.35, y2 - r * 0.86, v * 0.18, r * 0.7);
      };
      h(x2, "#e0453a", "#7a1712");
      h(x3, "#3a7be0", "#12306f");
      [0.25, 0.55, 0.85].forEach((g, index) => {
        const y = g * r;
        const color = index === 1 ? "#eef1f6" : "#d6322a";
        const color2 = index === 1 ? "#ffffff" : "#ff8a7a";
        for (const [lineWidth, color3, x] of [
          [6, "rgba(0,0,0,0.35)", 2],
          [4.5, color, 0],
          [1.4, color2, -1.2],
        ]) {
          pen.strokeStyle = color3;
          pen.lineWidth = lineWidth;
          pen.beginPath();
          pen.moveTo(x2, y2 - y + x);
          pen.lineTo(x3, y2 - y + x);
          pen.stroke();
          pen.lineWidth = lineWidth * 1.7;
          pen.beginPath();
          pen.moveTo(x2, y2 - y + x);
          pen.lineTo(-e * 0.3, t * 1.05 - y * 2.8 + x * 1.7);
          pen.stroke();
          pen.beginPath();
          pen.moveTo(x3, y2 - y + x);
          pen.lineTo(e * 1.3, t * 1.05 - y * 2.8 + x * 1.7);
          pen.stroke();
        }
      });
    },
    anim(pen, e, t, s) {
      {
        const arenaParticle = arenaParticles[Math.round(e) + "x" + Math.round(t)];
        if (arenaParticle) {
          pen.save();
          SWB.render.drawCrowdCached(pen, arenaParticle, "ring");
          pen.restore();
        }
      }
      const n = decor.rnd(Math.floor(s / 90) + 3);
      for (let i = 0; i < 3; i++) {
        if (n() > 0.55) continue;
        const l = n() * e;
        const r = t * (0.2 + n() * 0.25);
        const d = e * (0.012 + n() * 0.012);
        const gradient = pen.createRadialGradient(l, r, 0, l, r, d * 4);
        gradient.addColorStop(0, "rgba(255,255,255,0.95)");
        gradient.addColorStop(0.3, "rgba(220,230,255,0.4)");
        gradient.addColorStop(1, "rgba(220,230,255,0)");
        pen.fillStyle = gradient;
        pen.fillRect(l - d * 4, r - d * 4, d * 8, d * 8);
      }
    },
  },
};
