/* Colisée du mode Sangsue : panneau TABLE, tentures, public */

SWB.render.colosseumLayout = function (e, t) {
  const s = Math.round(e) + "x" + Math.round(t);
  if (SWB.render.colosseumLayout.k === s) return SWB.render.colosseumLayout.v;
  const n = e / 2;
  const a = t * 0.56;
  const l = Math.max(e * 0.5, t * 0.8);
  const r = (E) => (E - n) / l;
  const d = (E, D) => D - (a - D) * 0.3 * r(E) * r(E);
  const f = (E) => t * 0.074 * (1 + 0.7 * r(E) * r(E));
  const list = [n];
  for (let E = n; E < e + t * 0.3;) {
    E += f(E);
    list.push(E);
  }
  const list2 = [];
  for (let i = 0; i < list.length - 1; i++) list2.push((list[i] + list[i + 1]) / 2);
  const bays = [
    ...list
      .slice(1)
      .map((E) => 2 * n - E)
      .reverse(),
    ...list,
  ];
  const pil = [...list2.map((E) => 2 * n - E).reverse(), ...list2];
  const g = t * 0.085;
  const b = Math.min(e * 0.27, t * 0.2);
  const y = Math.min(e * 0.5 - b * 0.56, t * 0.42);
  const v = Math.min(e * 0.5 - t * 0.01, t * 0.95);
  const A = t * 0.05;
  const sbw = Math.min(e * 0.2, t * 0.13);
  const sbx = v - sbw * 0.42;
  const pcy = t * 0.78;
  const pry = t * 0.215;
  const rry = t * 0.17;
  let list3 = [];
  for (let E = 1; E < list2.length; E += 2)
    for (const side of [-1, 1]) {
      const O = n + side * (list2[E] - n);
      const foot = d(O, t * 0.4);
      const G = 1 + 0.5 * r(O) * r(O);
      list3.push({ x: O, y: foot - t * 0.013 * G, s: t * 0.011 * G, foot: foot, stand: "ledge" });
    }
  for (let E = 2; E < list2.length; E += 2)
    for (const side of [-1, 1]) {
      const O = n + side * (list2[E] - n);
      const foot = d(O, t * 0.255);
      const G = 1 + 0.5 * r(O) * r(O);
      list3.push({ x: O, y: foot - t * 0.024 * G, s: t * 0.008 * G, foot: foot, stand: "ped" });
    }
  for (const side of [-1, 1])
    list3.push({ x: n + side * g * 1.08, y: t * 0.513, s: t * 0.016, foot: t * 0.574, stand: "ped" });
  for (const side of [-1, 1])
    list3.push({ x: n + side * Math.min(e * 0.44, t * 0.88), y: t * 0.7, s: t * 0.026, foot: t * 0.86, stand: "ped" });
  list3 = list3.filter(
    (E) =>
      E.x > -E.s * 2 &&
      E.x < e + E.s * 2 &&
      !(Math.abs(Math.abs(E.x - n) - v) < A * 0.8 && E.y < t * 0.62) &&
      !(E.y < t * 0.38 && Math.abs(Math.abs(E.x - n) - sbx) < sbw * 0.62),
  );
  const rays = [
    [n - t * 0.13, n - t * 0.24, t * 0.05, t * 0.17, 0.11],
    [n + t * 0.06, n + t * 0.13, t * 0.04, t * 0.13, 0.12],
    [n - t * 0.02, n - t * 0.03, t * 0.03, t * 0.1, 0.08],
    [n + t * 0.21, n + t * 0.38, t * 0.05, t * 0.15, 0.07],
  ];
  SWB.render.colosseumLayout.k = s;
  return (SWB.render.colosseumLayout.v = {
    cx: n,
    hz: a,
    cv: d,
    bw: f,
    bays: bays,
    pil: pil,
    pk: list2,
    gw: g,
    pw: b,
    pd: y,
    fx: v,
    fw: A,
    sbw: sbw,
    sbx: sbx,
    pcy: pcy,
    pry: pry,
    prx: pry / 0.3,
    rry: rry,
    rrx: rry / 0.3,
    logoY: pcy - rry * 0.72,
    cbw: Math.min(e * 0.25, t * 0.15),
    br: list3,
    rays: rays,
  });
};

SWB.render.colosseumLogo = function (e, color) {
  const s = Math.round(e) + color;
  SWB.render.colosseumLogo.m = SWB.render.colosseumLogo.m || {};
  if (SWB.render.colosseumLogo.m[s]) return SWB.render.colosseumLogo.m[s];
  const n = Math.round(e * 0.66);
  const canvas = document.createElement("canvas");
  canvas.width = Math.max(2, Math.round(e * 2));
  canvas.height = Math.max(2, n * 2);
  const pen = canvas.getContext("2d");
  const r = decor.rnd(4242);
  const d = Math.PI;
  pen.scale(2, 2);
  pen.strokeStyle = color;
  pen.fillStyle = color;
  pen.lineJoin = "round";
  pen.lineCap = "round";
  {
    const c = e * 0.3;
    const h = e / 2;
    const g = n * 0.05;
    const b = n * 0.28;
    const y = g + b;
    pen.lineWidth = e * 0.026;
    pen.beginPath();
    pen.moveTo(h - c / 2, y);
    pen.lineTo(h - c / 2, g + b * 0.3);
    pen.lineTo(h - c * 0.24, g + b * 0.6);
    pen.lineTo(h, g + b * 0.08);
    pen.lineTo(h + c * 0.24, g + b * 0.6);
    pen.lineTo(h + c / 2, g + b * 0.3);
    pen.lineTo(h + c / 2, y);
    pen.closePath();
    pen.stroke();
    pen.beginPath();
    pen.moveTo(h - c / 2, y - b * 0.22);
    pen.lineTo(h + c / 2, y - b * 0.22);
    pen.stroke();
    for (const [v, A] of [
      [-0.5, 0.3],
      [0, 0.08],
      [0.5, 0.3],
    ]) {
      pen.beginPath();
      pen.arc(h + v * c, g + A * b - e * 0.022, e * 0.022, 0, d * 2);
      pen.fill();
    }
  }
  pen.save();
  pen.translate(e / 2, n * 0.7);
  pen.transform(1, 0, -0.24, 1, 0, 0);
  pen.rotate(-0.07);
  const f = n * 0.46;
  pen.font = `900 ${f}px "Arial Black", "Helvetica Neue", Impact, Arial, sans-serif`;
  pen.textAlign = "center";
  pen.textBaseline = "middle";
  const width = pen.measureText("SWB").width;
  const scaleX = Math.min(1.3, (e * 0.92) / width);
  pen.scale(scaleX, 1);
  pen.fillText("SWB", 0, 0);
  pen.lineWidth = f * 0.075;
  pen.beginPath();
  pen.moveTo(-width * 0.5, f * 0.44);
  pen.quadraticCurveTo(0, f * 0.3, width * 0.56, f * 0.36);
  pen.stroke();
  pen.restore();
  pen.globalCompositeOperation = "destination-out";
  for (let i = 0; i < 45; i++) {
    pen.fillStyle = `rgba(0,0,0,${0.3 + r() * 0.5})`;
    pen.fillRect(r() * e - e * 0.05, n * 0.45 + r() * n * 0.5, e * (0.02 + r() * 0.12), 0.4 + r() * 0.9);
  }
  for (let i = 0; i < 140; i++) {
    pen.fillStyle = `rgba(0,0,0,${r()})`;
    pen.fillRect(r() * e, r() * n, 0.8 + r() * 2, 0.8 + r() * 2);
  }
  pen.globalCompositeOperation = "source-over";
  return (SWB.render.colosseumLogo.m[s] = canvas);
};

SWB.render.colosseumCrest = function (pen, x, y, n) {
  pen.save();
  pen.translate(x, y);
  const a = Math.PI;
  const gradient = pen.createLinearGradient(0, -n, 0, n);
  gradient.addColorStop(0, "#fff0b8");
  gradient.addColorStop(0.45, "#d8a64a");
  gradient.addColorStop(1, "#6e4414");
  pen.fillStyle = gradient;
  pen.strokeStyle = "rgba(40,20,5,0.75)";
  pen.lineWidth = Math.max(0.7, n * 0.05);
  for (const side of [-1, 1]) {
    pen.beginPath();
    pen.moveTo(side * n * 0.42, n * 0.05);
    pen.quadraticCurveTo(side * n * 1.05, -n * 0.05, side * n * 0.95, n * 0.55);
    pen.quadraticCurveTo(side * n * 0.75, n * 0.2, side * n * 0.42, n * 0.4);
    pen.closePath();
    pen.fill();
    pen.stroke();
  }
  pen.beginPath();
  pen.moveTo(-n * 0.48, -n * 0.12);
  pen.lineTo(-n * 0.55, -n * 0.62);
  pen.lineTo(-n * 0.26, -n * 0.38);
  pen.lineTo(0, -n * 0.82);
  pen.lineTo(n * 0.26, -n * 0.38);
  pen.lineTo(n * 0.55, -n * 0.62);
  pen.lineTo(n * 0.48, -n * 0.12);
  pen.closePath();
  pen.fill();
  pen.stroke();
  pen.beginPath();
  pen.moveTo(-n * 0.45, -n * 0.06);
  pen.lineTo(n * 0.45, -n * 0.06);
  pen.quadraticCurveTo(n * 0.45, n * 0.6, 0, n * 0.95);
  pen.quadraticCurveTo(-n * 0.45, n * 0.6, -n * 0.45, -n * 0.06);
  pen.closePath();
  pen.fill();
  pen.stroke();
  pen.fillStyle = "#7a0e14";
  pen.beginPath();
  pen.moveTo(-n * 0.3, n * 0.04);
  pen.lineTo(n * 0.3, n * 0.04);
  pen.quadraticCurveTo(n * 0.3, n * 0.5, 0, n * 0.76);
  pen.quadraticCurveTo(-n * 0.3, n * 0.5, -n * 0.3, n * 0.04);
  pen.closePath();
  pen.fill();
  pen.fillStyle = gradient;
  pen.beginPath();
  pen.moveTo(0, n * 0.12);
  pen.lineTo(n * 0.12, n * 0.32);
  pen.lineTo(0, n * 0.52);
  pen.lineTo(-n * 0.12, n * 0.32);
  pen.closePath();
  pen.fill();
  pen.restore();
};

SWB.render.colosseumBanner = function (pen, x, y, cbw, a, l) {
  const r = decor.rnd(1000 + Math.abs(l.seed | 0) * 37 + 5);
  const d = Math.PI;
  if (cbw < 2 || a < 2) return;
  pen.save();
  pen.translate(x, y);
  if (l.tilt) {
    pen.rotate(l.tilt);
  }
  const list = [];
  if (l.big)
    for (let i = 0; i <= 11; i++) {
      const h = i % 2 === 0;
      list.push([
        -cbw / 2 + (cbw * i) / 11 + (i && i < 11 ? (r() - 0.5) * cbw * 0.03 : 0),
        a * (h ? 0.9 + r() * 0.1 : 0.83 + r() * 0.05),
      ]);
    }
  else
    for (let i = 0; i <= 6; i++) {
      const h = i / 6;
      list.push([-cbw / 2 + cbw * h, a * (1 - 0.2 * Math.abs(2 * h - 1)) - r() * a * 0.04]);
    }
  const u = () => {
    pen.beginPath();
    pen.moveTo(-cbw / 2, 0);
    pen.lineTo(cbw / 2, 0);
    for (let i = list.length - 1; i >= 0; i--) pen.lineTo(list[i][0], list[i][1]);
    pen.closePath();
  };
  pen.save();
  pen.translate(cbw * 0.04, cbw * 0.03);
  u();
  pen.fillStyle = "rgba(0,0,0,0.3)";
  pen.fill();
  pen.restore();
  u();
  pen.save();
  pen.clip();
  {
    const gradient = pen.createLinearGradient(0, 0, 0, a);
    gradient.addColorStop(0, "#8a1820");
    gradient.addColorStop(1, "#5a0c12");
    pen.fillStyle = gradient;
    pen.fillRect(-cbw, -2, cbw * 2, a + 4);
  }
  for (let i = 0; i < cbw * 1.2; i++) {
    pen.fillStyle = `rgba(${r() < 0.5 ? "0,0,0" : "255,200,190"},${0.03 + r() * 0.04})`;
    pen.fillRect(-cbw / 2 + r() * cbw, r() * a, 0.8, a * (0.05 + r() * 0.3));
  }
  if (l.gold) {
    pen.strokeStyle = "rgba(214,168,80,0.7)";
    pen.lineWidth = Math.max(0.8, cbw * 0.03);
    for (const side of [-1, 1]) {
      pen.beginPath();
      pen.moveTo(side * cbw * 0.36, a * 0.06);
      pen.lineTo(side * cbw * 0.36, a * 0.74);
      pen.stroke();
    }
    pen.beginPath();
    pen.moveTo(-cbw * 0.36, a * 0.06);
    pen.lineTo(cbw * 0.36, a * 0.06);
    pen.stroke();
    SWB.render.colosseumCrest(pen, 0, a * 0.3, cbw * 0.24);
  }
  if (l.logo) {
    const width = cbw * 0.9;
    const colosseumLogo = SWB.render.colosseumLogo(Math.round(width), "#f3eee6");
    pen.globalAlpha = 0.92;
    pen.drawImage(colosseumLogo, -width / 2, a * 0.1, width, (width * colosseumLogo.height) / colosseumLogo.width);
    pen.globalAlpha = 1;
  }
  if (l.crest) {
    SWB.render.colosseumCrest(pen, 0, a * 0.66, cbw * 0.13);
  }
  {
    const gradient = pen.createLinearGradient(-cbw / 2, 0, cbw / 2, 0);
    [
      [0, 0.55],
      [0.1, 0.18],
      [0.24, 0],
      [0.38, 0.3],
      [0.5, 0.06],
      [0.64, 0.02],
      [0.76, 0.32],
      [0.9, 0.1],
      [1, 0.6],
    ].forEach(([stop, h]) => gradient.addColorStop(stop, `rgba(0,0,0,${h})`));
    pen.fillStyle = gradient;
    pen.fillRect(-cbw / 2, 0, cbw, a);
  }
  pen.globalCompositeOperation = "screen";
  {
    const gradient = pen.createLinearGradient(-cbw / 2, 0, cbw / 2, 0);
    [
      [0, 0],
      [0.22, 0.14],
      [0.3, 0],
      [0.6, 0.1],
      [0.68, 0],
      [1, 0],
    ].forEach(([stop, h]) => gradient.addColorStop(stop, `rgba(255,190,170,${h})`));
    pen.fillStyle = gradient;
    pen.fillRect(-cbw / 2, 0, cbw, a);
  }
  pen.globalCompositeOperation = "source-over";
  {
    const gradient = pen.createLinearGradient(0, 0, 0, a);
    gradient.addColorStop(0, "rgba(0,0,0,0.3)");
    gradient.addColorStop(0.15, "rgba(0,0,0,0)");
    gradient.addColorStop(0.7, "rgba(0,0,0,0.05)");
    gradient.addColorStop(1, "rgba(0,0,0,0.5)");
    pen.fillStyle = gradient;
    pen.fillRect(-cbw / 2, 0, cbw, a);
  }
  pen.restore();
  pen.strokeStyle = "rgba(90,12,16,0.8)";
  pen.lineWidth = 0.8;
  for (const [p, c] of list)
    for (let i = 0; i < (l.big ? 0 : 1); i++) {
      const x = p + (r() - 0.5) * cbw * 0.05;
      pen.beginPath();
      pen.moveTo(x, c - 1);
      pen.lineTo(x + (r() - 0.5) * 2, c + a * (0.01 + r() * 0.035));
      pen.stroke();
    }
  {
    const height = Math.max(2, cbw * 0.05);
    pen.fillStyle = "#1c1614";
    pen.fillRect(-cbw * 0.6, -height / 2, cbw * 1.2, height);
    pen.fillStyle = "#c89a48";
    for (const side of [-1, 1]) {
      pen.beginPath();
      pen.arc(side * cbw * 0.62, 0, height * 0.9, 0, d * 2);
      pen.fill();
    }
    pen.fillStyle = "rgba(255,240,200,0.5)";
    pen.fillRect(-cbw * 0.6, -height / 2, cbw * 1.2, Math.max(0.6, height * 0.25));
  }
  pen.restore();
};

SWB.render.colosseumPlaque = function (pen, x, y, n, a, l, r) {
  pen.save();
  pen.translate(x, y);
  const d = Math.PI;
  pen.fillStyle = "rgba(0,0,0,0.55)";
  pen.fillRect(-n / 2 + 3, -a / 2 + 4, n, a);
  {
    const gradient = pen.createLinearGradient(0, -a / 2, 0, a / 2);
    gradient.addColorStop(0, "#6e5e48");
    gradient.addColorStop(0.5, "#3a3024");
    gradient.addColorStop(1, "#5a4a36");
    pen.fillStyle = gradient;
    pen.fillRect(-n / 2, -a / 2, n, a);
  }
  const f = Math.max(3, n * 0.05);
  {
    const gradient = pen.createLinearGradient(0, -a / 2, 0, a / 2);
    gradient.addColorStop(0, "#221b18");
    gradient.addColorStop(1, "#0d0a09");
    pen.fillStyle = gradient;
    pen.fillRect(-n / 2 + f, -a / 2 + f, n - f * 2, a - f * 2);
  }
  pen.strokeStyle = "rgba(214,170,90,0.8)";
  pen.lineWidth = 1;
  pen.strokeRect(-n / 2 + f * 1.7, -a / 2 + f * 1.7, n - f * 3.4, a - f * 3.4);
  pen.fillStyle = "#c89a48";
  for (const [h, g] of [
    [-1, -1],
    [1, -1],
    [-1, 1],
    [1, 1],
  ]) {
    pen.beginPath();
    pen.arc(h * (n / 2 - f * 0.5), g * (a / 2 - f * 0.5), Math.max(1, f * 0.28), 0, d * 2);
    pen.fill();
  }
  const gradient = pen.createLinearGradient(0, -a * 0.35, 0, a * 0.2);
  gradient.addColorStop(0, "#fff4cc");
  gradient.addColorStop(0.5, "#f2c272");
  gradient.addColorStop(1, "#b37c32");
  const p = (h) => `600 ${h}px "Cinzel", "Trajan Pro", "Optima", Georgia, "Times New Roman", serif`;
  const c = (text, g, y) => {
    pen.font = p(g);
    const width = pen.measureText(text).width;
    const scaleX = Math.min(1, (n * 0.56) / width);
    pen.save();
    pen.translate(0, y);
    pen.scale(scaleX, 1);
    pen.shadowColor = "rgba(255,150,60,0.75)";
    pen.shadowBlur = g * 0.6;
    pen.fillStyle = gradient;
    pen.fillText(text, 0, 0);
    pen.shadowBlur = 0;
    pen.fillStyle = "rgba(60,30,5,0.5)";
    pen.globalCompositeOperation = "source-atop";
    pen.restore();
  };
  pen.textAlign = "center";
  pen.textBaseline = "middle";
  if (r) {
    c(l[0], a * 0.17, -a * 0.22);
    c(l[1], a * 0.38, a * 0.06);
  } else {
    c(l[0], a * 0.2, -a * 0.16);
    c(l[1], a * 0.2, a * 0.08);
  }
  for (const side of [-1, 1])
    for (let i = 0; i < 6; i++) {
      const b = d * 0.62 - i * 0.17;
      const y = a * 0.32;
      const v = side * (n * 0.36 - Math.cos(b) * y * 0.25);
      const y2 = a * 0.28 - i * a * 0.085;
      pen.save();
      pen.translate(v + side * Math.sin(i * 0.5) * n * 0.012, y2);
      pen.rotate(side * (0.5 + i * 0.08));
      pen.fillStyle = i % 2 ? "#d8a850" : "#b8873a";
      pen.beginPath();
      pen.ellipse(0, 0, a * 0.022, a * 0.05, 0, 0, d * 2);
      pen.fill();
      pen.restore();
    }
  pen.fillStyle = "#d8a850";
  pen.beginPath();
  pen.moveTo(0, a * 0.27);
  pen.lineTo(a * 0.035, a * 0.32);
  pen.lineTo(0, a * 0.37);
  pen.lineTo(-a * 0.035, a * 0.32);
  pen.closePath();
  pen.fill();
  pen.strokeStyle = "rgba(216,168,80,0.6)";
  pen.lineWidth = 1;
  pen.beginPath();
  pen.moveTo(-n * 0.18, a * 0.32);
  pen.lineTo(-a * 0.06, a * 0.32);
  pen.moveTo(a * 0.06, a * 0.32);
  pen.lineTo(n * 0.18, a * 0.32);
  pen.stroke();
  pen.restore();
};

SWB.render.colosseumBrazier = function (pen, t) {
  const { x: x, y: n, s: a, foot: l } = t;
  const r = Math.PI;
  if (t.stand === "ped") {
    const d = a * 1.5;
    const y = n + a * 0.7;
    const gradient = pen.createLinearGradient(x - d / 2, 0, x + d / 2, 0);
    gradient.addColorStop(0, "#1a1514");
    gradient.addColorStop(0.4, "#5a4e48");
    gradient.addColorStop(1, "#151110");
    pen.fillStyle = gradient;
    pen.fillRect(x - d / 2, y, d, l - y);
    pen.fillStyle = "#5e5450";
    pen.fillRect(x - d * 0.7, y - a * 0.1, d * 1.4, a * 0.35);
    pen.fillRect(x - d * 0.75, l - a * 0.4, d * 1.5, a * 0.4);
    pen.fillStyle = "rgba(0,0,0,0.35)";
    for (let i = 1; i < 4; i++) pen.fillRect(x - d / 2, y + ((l - y) * i) / 4, d, 1);
  } else if (t.stand === "tall") {
    pen.strokeStyle = "#141010";
    pen.lineWidth = a * 0.16;
    for (const d of [-1, 0, 1]) {
      pen.beginPath();
      pen.moveTo(x + d * a * 0.25, n + a * 0.6);
      pen.quadraticCurveTo(x + d * a * 0.5, (n + l) / 2, x + d * a * 1.1, l);
      pen.stroke();
    }
    pen.strokeStyle = "#3a2e26";
    pen.lineWidth = a * 0.1;
    pen.beginPath();
    pen.ellipse(x, n + (l - n) * 0.55, a * 0.55, a * 0.14, 0, 0, r * 2);
    pen.stroke();
    decor.shadowOval(pen, x, l, a * 1.4, a * 0.3, 0.4);
  } else {
    pen.fillStyle = "#1a1412";
    pen.fillRect(x - a * 0.18, n + a * 0.4, a * 0.36, l - n - a * 0.4);
    pen.fillRect(x - a * 0.6, l - a * 0.2, a * 1.2, a * 0.2);
  }
  {
    const gradient = pen.createLinearGradient(x - a * 1.2, 0, x + a * 1.2, 0);
    gradient.addColorStop(0, "#120e0c");
    gradient.addColorStop(0.35, "#4a3a30");
    gradient.addColorStop(0.55, "#2a201a");
    gradient.addColorStop(1, "#0c0908");
    pen.fillStyle = gradient;
    pen.beginPath();
    pen.ellipse(x, n, a * 1.2, a * 0.85, 0, 0, r);
    pen.closePath();
    pen.fill();
    pen.strokeStyle = "#6a5240";
    pen.lineWidth = Math.max(1, a * 0.14);
    pen.beginPath();
    pen.ellipse(x, n, a * 1.2, a * 0.26, 0, 0, r * 2);
    pen.stroke();
    pen.fillStyle = "#1a0e08";
    pen.beginPath();
    pen.ellipse(x, n, a * 1.1, a * 0.22, 0, 0, r * 2);
    pen.fill();
    const gradient2 = pen.createRadialGradient(x, n, 0, x, n, a * 1.1);
    gradient2.addColorStop(0, "#ffd890");
    gradient2.addColorStop(0.4, "#ff8a30");
    gradient2.addColorStop(1, "rgba(150,30,10,0.6)");
    pen.fillStyle = gradient2;
    pen.beginPath();
    pen.ellipse(x, n - a * 0.04, a * 0.95, a * 0.17, 0, 0, r * 2);
    pen.fill();
    pen.strokeStyle = "rgba(255,170,90,0.35)";
    pen.lineWidth = Math.max(0.8, a * 0.1);
    pen.beginPath();
    pen.ellipse(x, n + a * 0.05, a * 1.15, a * 0.75, 0, r * 0.15, r * 0.85);
    pen.stroke();
  }
};

const bannerCache = new Map();

/* le grand panneau du mur */
const drawTablePanel = function (pen, x, y, h) {
  const devicePixelRatio = Math.min(3, (window.devicePixelRatio || 1) * 1.35);
  const width = Math.round(h * 0.28);
  const height = Math.round(h * 0.44);
  const t = tableFlip.hit && game.vt - tableFlip.t0 > 2200 ? 9 : (game.vt - tableFlip.t0 + 160) / (FLIP_MS + 420);
  const alpha = t > 0 && t < 1 && tableFlip.from !== tableFlip.n ? Math.sin(t * Math.PI) : 0;
  pen.save();
  /* il grossit vers le bas, sans cacher le mot TABLE */
  pen.translate(x, y + height * 0.15 * alpha);
  pen.scale(1 + 0.3 * alpha, 1 + 0.3 * alpha);
  if (alpha) {
    pen.globalAlpha = alpha;
    pen.drawImage(haloSprite("#ffb84a"), -h * 0.95, -h * 0.8, h * 1.9, h * 1.6);
    pen.globalAlpha = 1;
  }
  const flapPair = drawFlapPair(pen, 0, 0, width, height, Math.max(2, h * 0.03), devicePixelRatio);
  const p = (flapPair.a - FLIP_MS * 0.6) / 760;
  if (p > 0 && p < 1 && tableFlip.from !== tableFlip.n) {
    /* poussière d'or quand le volet claque */
    pen.fillStyle = "#ffd67a";
    for (let i = 0; i < 14; i++) {
      const e = (i * 2.4) % 6.283;
      const r = h * (0.18 + 0.05 * (i % 5)) * (0.35 + p);
      pen.globalAlpha = 1 - p;
      pen.fillRect(
        Math.cos(e) * r * 1.5 - 1,
        Math.sin(e) * r + h * 0.42 * p * p,
        2.2 - (i % 3) * 0.5,
        2.2 - (i % 3) * 0.5,
      );
    }
    pen.globalAlpha = 1;
  }
  pen.restore();
};

/* une tenture peinte une fois, puis ondulée par tranches */
const drawBannerWave = function (pen, x, y, cbw, h, opt, bannerShade, t, amp, ph) {
  const devicePixelRatio = Math.min(2, window.devicePixelRatio || 1);
  const text = [cbw.toFixed(1), h.toFixed(1), devicePixelRatio, opt.seed].join("/");
  let canvas = bannerCache.get(text);
  if (!canvas) {
    canvas = document.createElement("canvas");
    canvas.width = Math.ceil(cbw * 1.36 * devicePixelRatio);
    canvas.height = Math.ceil((h * 1.05 + 8) * devicePixelRatio);
    const pen = canvas.getContext("2d");
    pen.scale(devicePixelRatio, devicePixelRatio);
    SWB.render.colosseumBanner(pen, cbw * 0.68, 5, cbw, h, Object.assign({}, opt, { tilt: 0 }));
    /* même pénombre que la salle */
    pen.globalCompositeOperation = "source-atop";
    const gradient = pen.createLinearGradient(0, 0, 0, h);
    bannerShade.forEach((v, index) => gradient.addColorStop(index / (bannerShade.length - 1), v));
    pen.fillStyle = gradient;
    pen.fillRect(0, 0, cbw * 1.36, h * 1.05 + 8);
    if (bannerCache.size > 8) {
      bannerCache.clear();
    }
    bannerCache.set(text, canvas);
  }
  /* la barre reste fixe ; dessous, seule la toile bouge, découpée au plus juste */
  const H = canvas.height / devicePixelRatio;
  const top = Math.round((5 + cbw * 0.06) * devicePixelRatio);
  const N = Math.ceil(H / 12);
  const st = (canvas.height - top) / N;
  const x2 = Math.round(cbw * 0.15 * devicePixelRatio);
  const width = Math.round(cbw * 1.06 * devicePixelRatio);
  pen.save();
  pen.translate(x, y - 5);
  if (opt.tilt) {
    pen.rotate(opt.tilt);
  }
  for (let i = 0; i < N; i++) {
    const d = amp * (i / N) ** 1.3 * Math.sin(t / 620 - i * 0.32 + ph);
    const y = top + Math.round(i * st);
    const height = Math.min(canvas.height, top + Math.round((i + 1) * st) + 1);
    pen.drawImage(
      canvas,
      x2,
      y,
      width,
      height - y,
      d + x2 / devicePixelRatio - cbw * 0.68,
      y / devicePixelRatio,
      width / devicePixelRatio,
      (height - y) / devicePixelRatio,
    );
  }
  pen.drawImage(
    canvas,
    0,
    0,
    canvas.width,
    top + 1,
    -cbw * 0.68,
    0,
    canvas.width / devicePixelRatio,
    (top + 1) / devicePixelRatio,
  );
  pen.restore();
};

const colosseumCrowd = function (colosseumLayout, W, H) {
  /* le public sous les arches : trois têtes par baie, une sur cinq agite un fanion */
  if (colosseumLayout.pp62) return colosseumLayout.pp62;
  const c = decor.rnd(6262);
  const list = [];
  for (const [a, b] of [
    [0.11, 0.255],
    [0.275, 0.4],
  ])
    for (const bay of colosseumLayout.bays) {
      if (bay < -30 || bay > W + 30) continue;
      const p = colosseumLayout.cv(bay, a * H);
      const z = colosseumLayout.cv(bay, b * H);
      const L = z - p;
      const R = colosseumLayout.bw(bay) * 0.6;
      const G = R * 0.088;
      const E = z - L * 0.15;
      for (const k of [-0.29, 0.02, 0.3])
        list.push({
          x: bay + (k + (c() - 0.5) * 0.07) * R,
          y: E - L * (0.11 + c() * 0.03),
          G,
          E,
          ph: c() * 6.28,
          sp: 210 + c() * 120,
          flag: c() < 0.3 ? (c() < 0.5 ? "#4f9dff" : "#ff5148") : 0,
        });
    }
  return (colosseumLayout.pp62 = list);
};

const colosseumMood = { g: 0.3, t: 0 };

/* derrière les flammes : public, tentures, faisceaux */
const drawColosseumLife = function (pen, W, H, t, colosseumLayout) {
  /* animations réduites : tout le décor reste posé */
  if (reducedMotion) {
    t = 900;
  }
  const v = colosseumMood;
  const crowdMood = SWB.render.crowdMood();
  if (!reducedMotion) {
    const d = Math.min(60, Math.max(0, t - v.t));
    v.g +=
      ((crowdMood === "cheer" || crowdMood === "mock" ? 1 : crowdMood === "ooh" ? 0.72 : 0.3) - v.g) *
      Math.min(1, d / (crowdMood === "idle" ? 700 : 170));
  }
  v.t = t;
  const g = v.g;
  const colosseumCrowd2 = colosseumCrowd(colosseumLayout, W, H);
  const up = g > 0.62;
  pen.save();
  /* public : un seul tracé par matière */
  for (const p of colosseumCrowd2) p.Y = p.y - p.G * (0.25 + 2.1 * g * g) * Math.abs(Math.sin(t / p.sp + p.ph));
  pen.beginPath();
  pen.fillStyle = "#2b1712";
  for (const p of colosseumCrowd2) {
    pen.moveTo(p.x - 1.5 * p.G, p.E);
    pen.arc(p.x, p.Y + 2.7 * p.G, 1.5 * p.G, Math.PI, 0);
    pen.lineTo(p.x + 1.5 * p.G, p.E);
  }
  pen.fill();
  if (up) {
    pen.beginPath();
    pen.strokeStyle = "#5d3626";
    pen.lineWidth = Math.max(1, colosseumCrowd2[0].G * 0.6);
    pen.lineCap = "round";
    for (const p of colosseumCrowd2) {
      if (!p.flag) {
        pen.moveTo(p.x - 1.2 * p.G, p.Y + 2 * p.G);
        pen.lineTo(p.x - 1.8 * p.G, p.Y - 1.5 * p.G);
        pen.moveTo(p.x + 1.2 * p.G, p.Y + 2 * p.G);
        pen.lineTo(p.x + 1.8 * p.G, p.Y - 1.5 * p.G);
      }
    }
    pen.stroke();
  }
  pen.beginPath();
  pen.fillStyle = "#8a5b43";
  for (const p of colosseumCrowd2) {
    pen.moveTo(p.x + p.G, p.Y);
    pen.arc(p.x, p.Y, p.G, 0, 6.2832);
  }
  pen.fill();
  pen.beginPath();
  pen.strokeStyle = "rgba(255,184,112,.75)";
  pen.lineWidth = Math.max(0.7, colosseumCrowd2[0].G * 0.3);
  for (const p of colosseumCrowd2) {
    pen.moveTo(p.x + p.G * Math.cos(3.3), p.Y + p.G * Math.sin(3.3));
    pen.arc(p.x, p.Y, p.G, 3.3, 5.4);
  }
  pen.stroke();
  for (const p of colosseumCrowd2) {
    if (!p.flag) continue;
    const G = p.G;
    const a = 0.5 * Math.sin(t / (p.sp * (1.6 - 0.8 * g)) + p.ph);
    const x = p.x + 1.4 * G;
    const y = p.Y + 1.6 * G;
    const x2 = x + Math.sin(a) * 6 * G;
    const y2 = y - Math.cos(a) * 6 * G;
    const b = Math.sin(t / 130 + p.ph) * G * 0.7;
    pen.strokeStyle = "#c99a62";
    pen.lineWidth = Math.max(0.8, G * 0.3);
    pen.beginPath();
    pen.moveTo(x, y);
    pen.lineTo(x2, y2);
    pen.stroke();
    pen.fillStyle = p.flag;
    pen.globalAlpha = 0.86;
    pen.beginPath();
    pen.moveTo(x2, y2);
    pen.quadraticCurveTo(x2 + 2.2 * G, y2 - 0.4 * G + b, x2 + 4.4 * G, y2 + 1.3 * G - b);
    pen.lineTo(x2 - Math.sin(a) * 2.8 * G, y2 + 2.8 * G);
    pen.fill();
    pen.globalAlpha = 1;
  }
  /* tentures */
  const amp = H * 0.0105 * (0.35 + g);
  drawBannerWave(
    pen,
    colosseumLayout.cx,
    H * 0.062,
    colosseumLayout.cbw,
    H * 0.335,
    { seed: 99, logo: true, crest: true, big: true },
    BANNER_SHADES[0],
    t,
    amp,
    0,
  );
  for (const side of [-1, 1])
    drawBannerWave(
      pen,
      colosseumLayout.cx + side * (colosseumLayout.fx + colosseumLayout.fw * 0.05),
      -H * 0.01,
      colosseumLayout.sbw,
      H * 0.37,
      { seed: 50 + side, logo: true, big: true, tilt: side * 0.012 },
      BANNER_SHADES[1],
      t,
      amp * 0.9,
      2 + side,
    );
  /* un faisceau balaie l'arène */
  pen.globalCompositeOperation = "lighter";
  if (!colosseumLayout.bm62) {
    colosseumLayout.bm62 = pen.createLinearGradient(0, 0, 0, H * 0.66);
    colosseumLayout.bm62.addColorStop(0, "rgba(255,226,180,.2)");
    colosseumLayout.bm62.addColorStop(0.7, "rgba(255,214,160,.05)");
    colosseumLayout.bm62.addColorStop(1, "rgba(255,214,160,0)");
  }
  pen.transform(1, 0, -0.36 * Math.sin(t / 2700), 1, colosseumLayout.cx, 0);
  pen.fillStyle = colosseumLayout.bm62;
  pen.globalAlpha = 0.6 + 0.4 * g;
  pen.beginPath();
  pen.moveTo(-H * 0.012, 0);
  pen.lineTo(H * 0.012, 0);
  pen.lineTo(H * 0.07, H * 0.66);
  pen.lineTo(-H * 0.07, H * 0.66);
  pen.fill();
  pen.restore();
};

const BANNER_SHADES = [
  ["rgba(30,22,26,.44)", "rgba(40,22,22,.3)", "rgba(66,34,24,.26)"],
  ["rgba(18,12,14,.62)", "rgba(28,16,16,.46)", "rgba(56,28,20,.36)"],
];

/* chaleur : l'arène chauffe au fil des tables */
const colosseumHeat = () =>
  reducedMotion
    ? 0
    : clamp(((game.sg ? game.sg.n : game.colTable || 1) - 1) / 11, 0, 1) * 0.5 + (colosseumMood.g - 0.3) * 0.55;

/* onde sur le sol à chaque coup qui porte */
const drawImpactWave = function (pen, colosseumLayout) {
  const a = game.t - (game.lastLandT ?? -1e9);
  if (reducedMotion || game.mode !== "play" || a < 0 || a > 520) return;
  const p = a / 520;
  const k = 0.42 + 0.62 * p;
  pen.strokeStyle = "rgba(255,140,90," + (0.6 * (1 - p)).toFixed(3) + ")";
  pen.lineWidth = 7 * (1 - p) + 1;
  pen.beginPath();
  pen.ellipse(colosseumLayout.cx, colosseumLayout.pcy, colosseumLayout.rrx * k, colosseumLayout.rry * k, 0, 0, 6.2832);
  pen.stroke();
};
