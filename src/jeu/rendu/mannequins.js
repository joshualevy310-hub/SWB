/* Boxeur de l'accueil et du vestiaire */

SWB.render.animalTail = function (pen, outfit, look, point, a, l, r, d) {
  pen.save();
  if (d) {
    pen.translate(2 * point.x, 0);
    pen.scale(-1, 1);
  }
  if (look.outfit === "o-dino") {
    pen.save();
    pen.translate(point.x, point.y);
    pen.scale(a, a);
    pen.rotate(0.08 * Math.sin(l / 370) + 0.04 * Math.sin(l / 210));
    pen.lineJoin = "round";
    pen.lineWidth = 0.055;
    pen.strokeStyle = COLORS.ink;
    const path = new Path2D("M-.14 .05 Q.35 .98 1.36 .77 Q.54 .65 .2 -.06 Z");
    const gradient = pen.createLinearGradient(0, 0, 0.2, 0.9);
    gradient.addColorStop(0, outfit.top);
    gradient.addColorStop(1, "#29704c");
    pen.fillStyle = gradient;
    pen.fill(path);
    pen.stroke(path);
    pen.fillStyle = outfit.spikes;
    for (const [p, y] of [
      [0.42, 0.27],
      [0.69, 0.49],
      [0.94, 0.63],
    ]) {
      pen.beginPath();
      pen.moveTo(p - 0.08, y);
      pen.lineTo(p + 0.09, y - 0.14);
      pen.lineTo(p + 0.08, y + 0.12);
      pen.closePath();
      pen.fill();
      pen.stroke();
    }
    pen.restore();
  }
  if (outfit.tail && outfit.tailKind) {
    const f = outfit.tailKind === "cat";
    const u = f ? Math.sin(l / 380) * 0.18 * a + r * 0.6 : Math.sin(l / 215) * 0.16 * a + r * 0.4;
    const p = f
      ? [
          point.x + 0.18 * a,
          point.y - 0.02 * a,
          point.x + 1.05 * a + u * 0.5,
          point.y + 0.35 * a,
          point.x + 0.95 * a + u,
          point.y - 0.55 * a,
        ]
      : [
          point.x + 0.18 * a,
          point.y - 0.05 * a,
          point.x + 0.6 * a + u * 0.4,
          point.y - 0.05 * a,
          point.x + 0.55 * a + u,
          point.y - 0.55 * a,
        ];
    const c = () => {
      pen.beginPath();
      pen.moveTo(p[0], p[1]);
      pen.quadraticCurveTo(p[2], p[3], p[4], p[5]);
      if (f) {
        pen.quadraticCurveTo(p[4] + 0.05 * a, p[5] - 0.4 * a + u * 0.3, p[4] - 0.3 * a, p[5] - 0.35 * a);
      }
    };
    pen.lineCap = "round";
    pen.strokeStyle = COLORS.ink;
    pen.lineWidth = a * (f ? 0.21 : 0.26);
    c();
    pen.stroke();
    pen.strokeStyle = outfit.tail;
    pen.lineWidth = a * (f ? 0.13 : 0.17);
    c();
    pen.stroke();
    const h = f ? [p[4] - 0.3 * a, p[5] - 0.35 * a] : [p[4], p[5]];
    pen.fillStyle = f ? outfit.fur || "#c47a1a" : "#f1dcc0";
    pen.beginPath();
    pen.arc(h[0], h[1], a * (f ? 0.075 : 0.095), 0, Math.PI * 2);
    pen.fill();
    if (f) {
      pen.strokeStyle = outfit.fur || "#c47a1a";
      pen.lineWidth = a * 0.05;
      for (const g of [0.45, 0.75]) {
        const b = 1 - g;
        const y = b * b * p[0] + 2 * b * g * p[2] + g * g * p[4];
        const v = b * b * p[1] + 2 * b * g * p[3] + g * g * p[5];
        SWB.engine.line(pen, y - 0.06 * a, v - 0.04 * a, y + 0.06 * a, v + 0.04 * a);
      }
    }
    pen.strokeStyle = COLORS.ink;
    pen.lineCap = "butt";
  } else if (outfit.tail && outfit.hood !== "dino") {
    const f = Math.sin(l / 300) * 0.15 * a + r * 0.8;
    pen.fillStyle = outfit.tail;
    pen.strokeStyle = COLORS.ink;
    pen.lineWidth = a * 0.05;
    pen.beginPath();
    pen.moveTo(point.x - 0.24 * a, point.y - 0.05 * a);
    pen.quadraticCurveTo(point.x - 0.1 * a + f * 0.5, point.y + 0.9 * a, point.x + 0.6 * a + f, point.y + 1.35 * a);
    pen.quadraticCurveTo(point.x + 0.12 * a + f * 0.4, point.y + 0.7 * a, point.x + 0.24 * a, point.y - 0.05 * a);
    pen.closePath();
    pen.fill();
    pen.stroke();
    if (outfit.spikes) {
      pen.fillStyle = outfit.spikes;
      for (let i = 1; i <= 2; i++) {
        const p = i / 3;
        const lerp2 = lerp(point.x, point.x + 0.6 * a + f, p * p);
        const lerp3 = lerp(point.y, point.y + 1.35 * a, p);
        pen.beginPath();
        pen.arc(lerp2, lerp3, a * 0.07, 0, Math.PI * 2);
        pen.fill();
      }
    }
    if (outfit.miniwings) {
      const x = point.x + 0.6 * a + f;
      const p = point.y + 1.35 * a;
      pen.fillStyle = outfit.spikes;
      pen.beginPath();
      pen.moveTo(x, p - 0.15 * a);
      pen.lineTo(x + 0.22 * a, p + 0.05 * a);
      pen.lineTo(x - 0.05 * a, p + 0.2 * a);
      pen.closePath();
      pen.fill();
      pen.stroke();
    }
  }
  pen.restore();
};

SWB.render.drawPassHero = function (e) {
  const canvas = document.getElementById("passHero");
  if (!canvas) return;
  const box = canvas.getBoundingClientRect();
  if (box.width < 10) return;
  const devicePixelRatio = Math.min(2, window.devicePixelRatio || 1);
  const a = Math.round(box.width) + "x" + Math.round(box.height);
  if (passHeroKey !== a || canvas.width !== Math.round(box.width * devicePixelRatio)) {
    passHeroKey = a;
    canvas.width = Math.round(box.width * devicePixelRatio);
    canvas.height = Math.round(box.height * devicePixelRatio);
  }
  const pen = canvas.getContext("2d");
  pen.setTransform(devicePixelRatio, 0, 0, devicePixelRatio, 0, 0);
  const width = box.width;
  const height = box.height;
  const f = game.vt;
  try {
    if (activePass.theme === "s3") {
      SWB.render.drawHeroSeason3(pen, width, height, f);
    } else if (activePass.theme === "s2") {
      SWB.render.drawHeroChristmas(pen, width, height, f);
    } else {
      SWB.render.drawHeroHalloween(pen, width, height, f);
    }
  } catch (err) {
    SWB.engine.reportIncident("render.drawPassHero.1", err);
  }
  try {
    if (!passHeroRig.phys) {
      passHeroRig.phys = newHairPhysics();
    }
    const p = height * 0.085;
    const c = width * 0.78;
    const ground = height * 0.86;
    SWB.render.stepStance(passHeroRig, "center", p, e);
    SWB.catalog.drawFighter(
      pen,
      passHeroRig,
      { x: c, y: ground - p * 3.35, u: p, ground: ground },
      SWB.engine.look(),
      e,
      true,
    );
  } catch (err) {
    SWB.engine.reportIncident("render.drawPassHero.2", err);
  }
  const gradient = pen.createLinearGradient(0, height * 0.7, 0, height);
  gradient.addColorStop(0, "rgba(8,4,14,0)");
  gradient.addColorStop(1, "rgba(8,4,14,0.7)");
  pen.fillStyle = gradient;
  pen.fillRect(0, height * 0.7, width, height * 0.3);
};

SWB.render.drawHeroHalloween = function (pen, width, height, n) {
  const gradient = pen.createLinearGradient(0, 0, 0, height);
  gradient.addColorStop(0, "#0b0518");
  gradient.addColorStop(0.55, "#2a0f3d");
  gradient.addColorStop(1, "#4a1a3a");
  pen.fillStyle = gradient;
  pen.fillRect(0, 0, width, height);
  for (let i = 0; i < 60; i++) {
    const x = (i * 97.3) % width;
    const y = (i * 53.7) % (height * 0.6);
    const g = 0.35 + 0.65 * Math.abs(Math.sin(n / 700 + i * 1.7));
    pen.fillStyle = `rgba(255,240,220,${g * 0.8})`;
    pen.fillRect(x, y, i % 7 ? 1 : 2, i % 7 ? 1 : 2);
  }
  const l = width * 0.6;
  const r = height * 0.27;
  const d = height * 0.16;
  {
    const gradient = pen.createRadialGradient(l, r, d * 0.5, l, r, d * 3.2);
    gradient.addColorStop(0, "rgba(255,170,80,0.45)");
    gradient.addColorStop(1, "rgba(255,120,40,0)");
    pen.fillStyle = gradient;
    pen.fillRect(0, 0, width, height);
  }
  {
    const gradient = pen.createRadialGradient(l - d * 0.3, r - d * 0.3, d * 0.1, l, r, d);
    gradient.addColorStop(0, "#fff6dc");
    gradient.addColorStop(0.7, "#ffd9a0");
    gradient.addColorStop(1, "#f2a65a");
    pen.fillStyle = gradient;
    pen.beginPath();
    pen.arc(l, r, d, 0, Math.PI * 2);
    pen.fill();
    pen.fillStyle = "rgba(200,130,70,0.35)";
    for (const [c, h, g] of [
      [-0.3, -0.2, 0.2],
      [0.3, 0.25, 0.14],
      [0.1, -0.45, 0.09],
      [-0.1, 0.4, 0.11],
    ]) {
      pen.beginPath();
      pen.arc(l + c * d, r + h * d, g * d, 0, Math.PI * 2);
      pen.fill();
    }
  }
  for (let i = 0; i < 3; i++) {
    const c = (((n / 90) * (0.5 + i * 0.25) + i * width * 0.45) % (width * 1.6)) - width * 0.3;
    const h = height * (0.2 + i * 0.12);
    pen.fillStyle = `rgba(30,12,40,${0.55 - i * 0.1})`;
    for (let i = 0; i < 4; i++) {
      pen.beginPath();
      pen.ellipse(
        c + i * height * 0.13,
        h + Math.sin(i) * height * 0.02,
        height * 0.14,
        height * 0.045,
        0,
        0,
        Math.PI * 2,
      );
      pen.fill();
    }
  }
  {
    const p = width * 0.52;
    const c = height * 0.62;
    const h = height * 0.26;
    pen.fillStyle = "#13071c";
    pen.beginPath();
    pen.moveTo(p - h * 0.9, c);
    pen.lineTo(p - h * 0.9, c - h * 0.55);
    pen.lineTo(p - h * 0.6, c - h * 0.85);
    pen.lineTo(p - h * 0.3, c - h * 0.55);
    pen.lineTo(p - h * 0.3, c - h * 0.75);
    pen.lineTo(p - h * 0.18, c - h * 1.25);
    pen.lineTo(p - h * 0.06, c - h * 0.75);
    pen.lineTo(p + h * 0.1, c - h * 0.75);
    pen.lineTo(p + h * 0.4, c - h * 1);
    pen.lineTo(p + h * 0.7, c - h * 0.75);
    pen.lineTo(p + h * 0.7, c);
    pen.closePath();
    pen.fill();
    for (const [g, b, y] of [
      [-0.62, -0.42, 0],
      [-0.18, -0.6, 1],
      [0.25, -0.55, 2],
      [0.5, -0.5, 3],
      [0.38, -0.25, 4],
      [-0.5, -0.2, 5],
    ]) {
      const v = Math.sin(n / (400 + y * 130) + y * 2) > -0.6;
      const A = 0.6 + 0.4 * Math.sin(n / 90 + y);
      pen.fillStyle = v ? `rgba(255,${180 + Math.round(40 * A)},80,${0.85 * A})` : "rgba(60,30,20,0.6)";
      pen.fillRect(p + g * h, c + b * h, h * 0.08, h * 0.11);
    }
  }
  for (let i = 0; i < 6; i++) {
    const c = (n / 7000 + i / 6) % 1;
    const x = width * 1.1 - c * width * 1.3 + Math.sin(i * 3) * width * 0.05;
    const y2 = height * (0.18 + 0.08 * Math.sin(c * 9 + i)) + i * height * 0.02;
    const b = height * (0.03 + 0.01 * (i % 3));
    const y = Math.sin(n / 55 + i * 1.3);
    pen.fillStyle = "#0a0410";
    pen.beginPath();
    for (const side of [-1, 1]) {
      pen.moveTo(x, y2);
      pen.quadraticCurveTo(x + side * b * 0.5, y2 - b * (0.6 + y * 0.6), x + side * b, y2 - b * 0.15 * y);
      pen.lineTo(x + side * b * 0.7, y2 + b * 0.2);
      pen.lineTo(x + side * b * 0.45, y2 + b * 0.05);
      pen.lineTo(x + side * b * 0.2, y2 + b * 0.22);
      pen.lineTo(x, y2);
    }
    pen.fill();
    pen.beginPath();
    pen.arc(x, y2, b * 0.2, 0, Math.PI * 2);
    pen.fill();
  }
  const f = height * 0.86;
  pen.fillStyle = "#1a0a22";
  pen.beginPath();
  pen.moveTo(0, height);
  pen.lineTo(0, f - height * 0.04);
  pen.quadraticCurveTo(width * 0.3, f - height * 0.14, width * 0.55, f - height * 0.03);
  pen.quadraticCurveTo(width * 0.8, f + height * 0.03, width, f - height * 0.06);
  pen.lineTo(width, height);
  pen.closePath();
  pen.fill();
  {
    const p = width * 0.08;
    const c = f - height * 0.06;
    pen.strokeStyle = "#0d0512";
    pen.lineCap = "round";
    const h = (g, b, y, v, lineWidth, S) => {
      if (S > 4 || v < 2) return;
      const P = g + Math.cos(y) * v;
      const x = b + Math.sin(y) * v;
      pen.lineWidth = lineWidth;
      SWB.engine.line(pen, g, b, P, x);
      h(P, x, y - 0.45 + Math.sin(S * 3) * 0.15, v * 0.7, lineWidth * 0.65, S + 1);
      h(P, x, y + 0.5, v * 0.62, lineWidth * 0.6, S + 1);
    };
    h(p, c, -Math.PI / 2 + 0.08, height * 0.22, height * 0.035, 0);
  }
  for (const [p, c, h] of [
    [0.3, 0.12, 0],
    [0.38, 0.09, 1],
    [0.6, 0.11, 2],
    [0.67, 0.08, 3],
  ]) {
    const x = width * p;
    const y2 = f - height * 0.05 + Math.sin(p * 20) * height * 0.01;
    const y = height * 0.07;
    const v = height * c;
    pen.fillStyle = "#2c1838";
    pen.beginPath();
    pen.moveTo(x - y / 2, y2);
    pen.lineTo(x - y / 2, y2 - v + y / 2);
    pen.arc(x, y2 - v + y / 2, y / 2, Math.PI, 0);
    pen.lineTo(x + y / 2, y2);
    pen.closePath();
    pen.fill();
    pen.fillStyle = "rgba(180,140,200,0.35)";
    pen.font = `700 ${Math.round(y * 0.32)}px "Barlow Condensed", sans-serif`;
    pen.textAlign = "center";
    pen.fillText(h % 2 ? "✝" : "RIP", x, y2 - v * 0.45);
  }
  for (let i = 0; i < 5; i++) {
    const c = (((n / 60) * (0.6 + i * 0.2) + i * width * 0.3) % (width * 1.5)) - width * 0.25;
    const h = f - height * 0.02 + Math.sin(i) * height * 0.02;
    const gradient = pen.createRadialGradient(c, h, 0, c, h, height * 0.35);
    gradient.addColorStop(0, "rgba(190,160,220,0.18)");
    gradient.addColorStop(1, "rgba(190,160,220,0)");
    pen.fillStyle = gradient;
    pen.fillRect(c - height * 0.35, h - height * 0.35, height * 0.7, height * 0.7);
  }
  for (let i = 0; i < 5; i++) {
    const c = 0.7 + (i % 3) * 0.25;
    const h = i % 2 ? -1 : 1;
    const g = width + height * 0.6;
    const b = ((n / 1000) * c * height * 0.18 + (i * g) / 5) % g;
    const y = h > 0 ? b - height * 0.3 : width + height * 0.3 - b;
    const v = (Math.max(0, Math.sin(n / 260 + i * 2.1)) > 0.97, 0);
    const A = height * (0.068 + 0.014 * (i % 2));
    const S = n / (140 / c) + i;
    const P = Math.abs(Math.sin(S)) * A * 0.22;
    const x =
      Math.floor(n / 3000 + i) % 4 === 0 ? Math.max(0, Math.sin(((n / 3000 + i) % 1) * Math.PI * 2)) * A * 1.2 : 0;
    const k = f - A * 0.95 - P - x + (h > 0 ? 0 : height * 0.015);
    pen.strokeStyle = "#0d0512";
    pen.lineWidth = Math.max(1.5, A * 0.16);
    pen.lineCap = "round";
    for (const side of [-1, 1]) {
      const E = Math.sin(S + (side > 0 ? Math.PI : 0)) * 0.6;
      SWB.engine.line(
        pen,
        y + side * A * 0.3,
        k + A * 0.7,
        y + side * A * 0.3 + Math.sin(E) * A * 0.45 * h,
        k + A * 0.7 + Math.cos(E) * A * 0.55 + P * 0.3,
      );
    }
    for (const side of [-1, 1]) {
      const E = Math.sin(S + (side > 0 ? 0 : Math.PI)) * 0.7;
      SWB.engine.line(pen, y + side * A * 0.85, k, y + side * A * 1.25, k + A * 0.25 + Math.sin(E) * A * 0.25);
    }
    const L = 0.75 + 0.25 * Math.sin(n / 70 + i * 3) * Math.sin(n / 113 + i);
    pen.save();
    pen.shadowColor = "#ff8a1a";
    pen.shadowBlur = A * 0.9 * L;
    for (const [I, E] of [
      [-0.45, 0.6],
      [0.45, 0.6],
      [0, 0.72],
    ]) {
      const gradient = pen.createRadialGradient(y + I * A - A * 0.2, k - A * 0.25, A * 0.05, y + I * A, k, A);
      gradient.addColorStop(0, "#ffb35a");
      gradient.addColorStop(1, "#d9620f");
      pen.fillStyle = gradient;
      pen.beginPath();
      pen.ellipse(y + I * A, k, E * A, A * 0.85, 0, 0, Math.PI * 2);
      pen.fill();
    }
    pen.restore();
    pen.fillStyle = "#3d7a2a";
    pen.fillRect(y - A * 0.08, k - A * 1.12, A * 0.16, A * 0.3);
    pen.save();
    pen.shadowColor = "#ffd23f";
    pen.shadowBlur = A * 0.7 * L;
    pen.fillStyle = `rgba(255,${Math.round(200 + 40 * L)},90,1)`;
    const R = h * A * 0.12;
    for (const side of [-1, 1]) {
      pen.beginPath();
      pen.moveTo(y + R + side * A * 0.12, k - A * 0.05);
      pen.lineTo(y + R + side * A * 0.48, k - A * 0.05);
      pen.lineTo(y + R + side * A * 0.3, k - A * 0.38);
      pen.closePath();
      pen.fill();
    }
    pen.beginPath();
    pen.moveTo(y + R - A * 0.5, k + A * 0.22);
    for (let i = 0; i <= 4; i++) pen.lineTo(y + R - A * 0.5 + i * A * 0.25, k + A * (i % 2 ? 0.34 : 0.22));
    pen.quadraticCurveTo(y + R, k + A * 0.75, y + R - A * 0.5, k + A * 0.22);
    pen.fill();
    pen.restore();
  }
  {
    const p = (n % 11000) / 11000;
    if (p < 0.45) {
      const c = p / 0.45;
      const lerp2 = lerp(-height * 0.2, width + height * 0.2, c);
      const y = height * 0.42 + Math.sin(c * 12) * height * 0.04;
      const b = height * 0.07;
      pen.save();
      pen.globalAlpha = Math.sin(c * Math.PI) * 0.75;
      pen.fillStyle = "#eef4ff";
      pen.shadowColor = "#cfe2ff";
      pen.shadowBlur = b;
      pen.beginPath();
      pen.arc(lerp2, y, b, Math.PI, 0);
      pen.lineTo(lerp2 + b, y + b * 1.3);
      for (let i = 0; i < 4; i++) {
        pen.lineTo(lerp2 + b - ((i + 0.5) * b) / 2, y + b * 1.6 + Math.sin(n / 120 + i) * b * 0.1);
        pen.lineTo(lerp2 + b - ((i + 1) * b) / 2, y + b * 1.3);
      }
      pen.closePath();
      pen.fill();
      pen.shadowBlur = 0;
      pen.fillStyle = "#1b1d2a";
      for (const side of [-1, 1]) {
        pen.beginPath();
        pen.ellipse(lerp2 + side * b * 0.35, y, b * 0.13, b * 0.2, 0, 0, Math.PI * 2);
        pen.fill();
      }
      pen.beginPath();
      pen.ellipse(lerp2, y + b * 0.45, b * 0.14, b * 0.2, 0, 0, Math.PI * 2);
      pen.fill();
      pen.restore();
    }
  }
  pen.save();
  pen.strokeStyle = "rgba(230,220,255,0.28)";
  pen.lineWidth = 1;
  const u = height * 0.35;
  for (let i = 0; i < 6; i++) {
    const c = ((i / 5) * Math.PI) / 2;
    SWB.engine.line(pen, width, 0, width - Math.cos(c) * u, Math.sin(c) * u);
  }
  for (let i = 1; i <= 4; i++) {
    pen.beginPath();
    for (let j = 0; j <= 5; j++) {
      const h = ((j / 5) * Math.PI) / 2;
      const g = (u * i) / 4.4;
      const x = width - Math.cos(h) * g;
      const y = Math.sin(h) * g;
      if (j) {
        pen.quadraticCurveTo(width - Math.cos(h - 0.15) * g * 0.9, Math.sin(h - 0.15) * g * 0.9, x, y);
      } else {
        pen.moveTo(x, y);
      }
    }
    pen.stroke();
  }
  {
    const y = height * 0.12 + Math.sin(n / 900) * height * 0.05;
    SWB.engine.line(pen, width - u * 0.45, 0, width - u * 0.45, y);
    pen.fillStyle = "#0a0410";
    pen.beginPath();
    pen.arc(width - u * 0.45, y, height * 0.02, 0, Math.PI * 2);
    pen.fill();
    pen.strokeStyle = "#0a0410";
    for (const side of [-1, 1])
      for (let i = 0; i < 3; i++)
        SWB.engine.line(
          pen,
          width - u * 0.45,
          y,
          width - u * 0.45 + side * height * 0.035,
          y - height * 0.015 + i * height * 0.015,
        );
  }
  pen.restore();
};

SWB.render.drawHeroSeason3 = function (pen, width, height, n) {
  const gradient = pen.createLinearGradient(0, 0, 0, height);
  gradient.addColorStop(0, "#0b0f2e");
  gradient.addColorStop(0.6, "#3a2a6e");
  gradient.addColorStop(1, "#ff9ccf");
  pen.fillStyle = gradient;
  pen.fillRect(0, 0, width, height);
  const random = SWB.combat.mulberry32(5);
  for (let i = 0; i < 40; i++) {
    const x = random() * width;
    const y = random() * height * 0.55;
    const p = 0.4 + 0.6 * Math.abs(Math.sin(n / 700 + i));
    pen.fillStyle = `rgba(255,255,255,${p * 0.8})`;
    pen.fillRect(x, y, 1.5, 1.5);
  }
  SWB.render.drawSeason3Fireworks(pen, width * 0.42, height * 0.45, width * 0.16, n, 6, 1);
  pen.fillStyle = "#5fbf6a";
  pen.beginPath();
  pen.moveTo(0, height * 0.86);
  for (let x = 0; x <= width; x += 12) pen.lineTo(x, height * 0.84 + Math.sin(x / 30) * 4);
  pen.lineTo(width, height);
  pen.lineTo(0, height);
  pen.fill();
  const r = ["#ffb3cf", "#9fe8d0", "#c9b6ff", "#fff1a8", "#7fd6ff"];
  for (let i = 0; i < 7; i++) {
    const x = width * (0.06 + i * 0.09);
    const y = height * 0.86 - Math.abs(Math.sin(n / 400 + i)) * 4;
    const p = height * 0.05;
    pen.save();
    pen.translate(x, y);
    pen.rotate(Math.sin(i * 2) * 0.3);
    pen.fillStyle = r[i % 5];
    pen.strokeStyle = "rgba(20,10,30,.6)";
    pen.lineWidth = 1.5;
    pen.beginPath();
    pen.ellipse(0, 0, p * 0.75, p, 0, 0, Math.PI * 2);
    pen.fill();
    pen.stroke();
    pen.strokeStyle = "#fff";
    pen.lineWidth = 2;
    pen.beginPath();
    pen.moveTo(-p * 0.7, 0);
    pen.lineTo(-p * 0.3, p * 0.2);
    pen.lineTo(0, 0);
    pen.lineTo(p * 0.3, p * 0.2);
    pen.lineTo(p * 0.7, 0);
    pen.stroke();
    pen.restore();
  }
};

SWB.render.drawHeroChristmas = function (pen, width, height, n) {
  const gradient = pen.createLinearGradient(0, 0, 0, height);
  gradient.addColorStop(0, "#050b1e");
  gradient.addColorStop(0.6, "#0e2240");
  gradient.addColorStop(1, "#1c3358");
  pen.fillStyle = gradient;
  pen.fillRect(0, 0, width, height);
  pen.save();
  pen.globalCompositeOperation = "lighter";
  for (let i = 0; i < 30; i++) {
    const d = i / 29;
    const f = d * width;
    const u = 0.18 * Math.pow(Math.sin(d * Math.PI), 1.5) * (0.5 + 0.5 * Math.sin(d * 9 + n / 800));
    const p = height * (0.05 + 0.08 * Math.sin(d * 5 + n / 1200));
    const gradient = pen.createLinearGradient(0, p, 0, height * 0.6);
    gradient.addColorStop(0, "rgba(90,255,180,0)");
    gradient.addColorStop(0.3, `rgba(90,255,180,${u})`);
    gradient.addColorStop(1, "rgba(120,140,255,0)");
    pen.fillStyle = gradient;
    pen.fillRect(f - width / 58, p, width / 29, height * 0.6);
  }
  pen.restore();
  for (let i = 0; i < 40; i++) {
    const x = (i * 97.3) % width;
    const y = (i * 41.7) % (height * 0.5);
    pen.fillStyle = `rgba(255,255,255,${0.3 + 0.5 * Math.abs(Math.sin(n / 800 + i))})`;
    pen.fillRect(x, y, 1.5, 1.5);
  }
  {
    const r = (n % 9000) / 9000;
    if (r < 0.5) {
      const d = r / 0.5;
      const lerp2 = lerp(width + 40, -120, d);
      const y = height * 0.22 + Math.sin(d * 6) * height * 0.03;
      pen.fillStyle = "#081020";
      pen.beginPath();
      pen.moveTo(lerp2, y);
      pen.lineTo(lerp2 + 40, y);
      pen.quadraticCurveTo(lerp2 + 50, y - 10, lerp2 + 46, y - 14);
      pen.lineTo(lerp2 + 10, y - 10);
      pen.closePath();
      pen.fill();
      for (let i = 0; i < 3; i++) {
        pen.beginPath();
        pen.ellipse(lerp2 - 20 - i * 18, y - 6, 8, 4, 0, 0, Math.PI * 2);
        pen.fill();
      }
      pen.strokeStyle = "#081020";
      SWB.engine.line(pen, lerp2, y - 5, lerp2 - 60, y - 6);
    }
  }
  const l = height * 0.86;
  pen.fillStyle = "#e8f1ff";
  pen.beginPath();
  pen.moveTo(0, height);
  pen.lineTo(0, l - height * 0.04);
  pen.quadraticCurveTo(width * 0.4, l - height * 0.12, width * 0.7, l - height * 0.02);
  pen.quadraticCurveTo(width * 0.9, l + height * 0.02, width, l - height * 0.05);
  pen.lineTo(width, height);
  pen.closePath();
  pen.fill();
  for (const [r, d] of [
    [0.06, 0.32],
    [0.17, 0.24],
    [0.35, 0.2],
    [0.58, 0.26],
  ]) {
    const x = width * r;
    const u = l - height * 0.04;
    const p = height * d;
    pen.fillStyle = "#0d2a22";
    for (let i = 0; i < 3; i++) {
      pen.beginPath();
      pen.moveTo(x, u - p + i * p * 0.25);
      pen.lineTo(x + p * (0.28 + i * 0.08), u - p * 0.35 + i * p * 0.25);
      pen.lineTo(x - p * (0.28 + i * 0.08), u - p * 0.35 + i * p * 0.25);
      pen.closePath();
      pen.fill();
    }
    pen.fillStyle = "#f4f8ff";
    pen.beginPath();
    pen.moveTo(x, u - p);
    pen.lineTo(x + p * 0.12, u - p * 0.75);
    pen.lineTo(x - p * 0.12, u - p * 0.75);
    pen.closePath();
    pen.fill();
  }
  {
    const r = width * 0.45;
    const d = l - height * 0.07;
    const f = height * 0.2;
    pen.fillStyle = "#3a2418";
    pen.fillRect(r - f * 0.5, d - f * 0.5, f, f * 0.5);
    pen.fillStyle = "#f4f8ff";
    pen.beginPath();
    pen.moveTo(r - f * 0.65, d - f * 0.5);
    pen.lineTo(r, d - f * 0.95);
    pen.lineTo(r + f * 0.65, d - f * 0.5);
    pen.closePath();
    pen.fill();
    pen.fillStyle = `rgba(255,200,90,${0.75 + 0.25 * Math.sin(n / 200)})`;
    pen.fillRect(r - f * 0.3, d - f * 0.38, f * 0.18, f * 0.16);
    pen.fillRect(r + f * 0.12, d - f * 0.38, f * 0.18, f * 0.16);
  }
  for (let i = 0; i < 70; i++) {
    const d = 0.5 + (i % 5) * 0.15;
    const f = ((n / 1000) * d * 0.12 + i * 0.137) % 1;
    const x = ((i * 0.37) % 1) * width + Math.sin(n / 900 + i) * 12;
    const y = f * height;
    pen.fillStyle = "rgba(255,255,255,0.85)";
    pen.beginPath();
    pen.arc(x, y, 0.8 + (i % 3) * 0.7, 0, Math.PI * 2);
    pen.fill();
  }
};

SWB.render.drawPreviewScene = function (e) {
  if (previewCanvas.hidden) return;
  if (shopTab === "defi" && !previewEmote) {
    previewRig.emo = null;
    previewRig.ox = previewRig.oy = previewRig.sq = 0;
    previewRig.sc = 1;
    SWB.wardrobe.pairWardrobe(previewCtx, e, SWB.engine.lookFrom({ ...save.equip, ...tryOn }));
    return;
  }
  if (shopTab === "vest" && SWB.emotes.isFilmCinematic(previewEmote))
    return SWB.emotes.previewFilmCinematic(previewEmote);
  filmPreview = null;
  if (shopTab === "store" && storeAisle?.id === "sets") return SWB.wardrobe.mirrorDrawHammer(e);
  if (game.vt > previewRig.next) {
    previewRig.seq = (previewRig.seq + 1) % PREVIEW_MOVES.length;
    previewRig.next = game.vt + (PREVIEW_MOVES[previewRig.seq] === "center" ? 380 : 620);
  }
  const t = Math.min(previewH * 0.152, previewW * 0.16);
  const s = shopTab === "vest" && wardrobeSection === "entree" && !previewEmote && save.equip.entree !== "en-aucune";
  const n = (shopTab === "vest" && wardrobeSection === "emote") || !!previewEmote || s;
  SWB.render.stepStance(
    previewRig,
    reducedMotion ||
      shopTab === "store" ||
      (shopTab === "vest" && wardrobeFilter.pair) ||
      n ||
      (previewRotation && !byId("pvRot").hidden)
      ? "center"
      : PREVIEW_MOVES[previewRig.seq],
    t,
    e,
  );
  const gradient = previewCtx.createLinearGradient(0, 0, 0, previewH);
  if (PREVIEW_TABS.includes(shopTab)) SWB.wardrobe.drawBackdrop(e);
  else {
    gradient.addColorStop(0, "#22315a");
    gradient.addColorStop(1, COLORS.navy);
    previewCtx.fillStyle = gradient;
    previewCtx.fillRect(0, 0, previewW, previewH);
    previewCtx.fillStyle = "rgba(214,223,233,0.12)";
    previewCtx.beginPath();
    previewCtx.ellipse(previewW / 2, previewH * 0.98, previewW * 0.35, previewH * 0.08, 0, 0, Math.PI * 2);
    previewCtx.fill();
  }
  {
    const entree = previewEmote || (s ? save.equip.entree : save.equip.emote);
    const r = String(entree).startsWith("en-") ? entranceVariant(entree, save.equip.guard) : entree;
    const d = String(r).startsWith("en-");
    const f = EMOTES[r]
      ? Math.max(SWB.emotes.emoteLength(r), EMOTES[r].f[EMOTES[r].f.length - 1].t) + (d ? 900 : 600)
      : 1;
    if (!previewRig.emo || previewRig.emo.id !== r) {
      previewRig.emoT0 = game.vt;
    }
    previewRig.emo =
      n && EMOTES[r] ? { id: r, t0: game.vt - ((game.vt - (previewRig.emoT0 || 0)) % f), loop: true } : null;
  }
  previewRig.__souls =
    (tryOn ? tryOn.aura : save.equip.aura) === "a-h-fauchement" ? Math.min(1, (game.vt % 10000) / 8000) : 0;
  /* en boutique : de face et de dos, comme on le verra en combat */
  if ((shopTab === "vest" && wardrobeFilter.pair) || (shopTab === "store" && !n))
    SWB.wardrobe.pairWardrobe(
      previewCtx,
      e,
      tryOn ? SWB.engine.lookFrom({ ...save.equip, ...tryOn }) : SWB.engine.look(),
    );
  else {
    const l = !n && !byId("pvRot").hidden ? previewRotation : 0;
    if (l) {
      previewRig.ox = previewRig.oy = previewRig.sq = 0;
    }
    mirrorPass = l === 1 ? 1 : l === 3 ? -1 : 0;
    try {
      SWB.catalog.drawFighter(
        previewCtx,
        previewRig,
        { x: previewW / 2, y: previewH * 0.325, u: t, ground: previewH * 0.898 },
        tryOn ? SWB.engine.lookFrom(Object.assign({}, save.equip, tryOn)) : SWB.engine.look(),
        e,
        l !== 2,
      );
    } finally {
      mirrorPass = 0;
    }
  }
  if (tryOn && !PREVIEW_TABS.includes(shopTab)) {
    previewCtx.font = "700 12px 'Barlow Condensed',sans-serif";
    const text = "Essai : " + SWB.ui.tryName();
    const width = previewCtx.measureText(text).width + 16;
    previewCtx.fillStyle = "rgba(10,14,30,0.72)";
    previewCtx.fillRect(8, 8, width, 24);
    previewCtx.fillStyle = "#ffe680";
    previewCtx.textBaseline = "middle";
    previewCtx.fillText(text, 16, 20);
  }
};

SWB.wardrobe.sizePreview = function () {
  const box = previewCanvas.getBoundingClientRect();
  const devicePixelRatio = Math.min(2, window.devicePixelRatio || 1);
  previewW = Math.max(1, box.width);
  previewH = Math.max(1, box.height);
  previewCanvas.width = previewW * devicePixelRatio;
  previewCanvas.height = previewH * devicePixelRatio;
  previewCtx.setTransform(devicePixelRatio, 0, 0, devicePixelRatio, 0, 0);
};

SWB.wardrobe.drawHero = function (e) {
  const heroPvEl = byId("heroPv");
  const box = heroPvEl.getBoundingClientRect();
  if (!box.width) return;
  const devicePixelRatio = Math.min(2, window.devicePixelRatio || 1);
  const width = box.width;
  const height = box.height;
  if (heroPvEl._w !== width || heroPvEl._h !== height) {
    heroPvEl._w = width;
    heroPvEl._h = height;
    heroPvEl.width = width * devicePixelRatio;
    heroPvEl.height = height * devicePixelRatio;
  }
  const pen = heroPvEl.getContext("2d");
  pen.setTransform(devicePixelRatio, 0, 0, devicePixelRatio, 0, 0);
  pen.clearRect(0, 0, width, height);
  SWB.ui.homeShowcase(pen, width, height, e);
};

SWB.wardrobe.drawPrepPreview = function (e) {
  const prepPvEl = byId("prepPv");
  if (!prepPvEl._w) {
    SWB.ui.sizePrep();
  }
  const pen = prepPvEl.getContext("2d");
  const width = prepPvEl._w || 300;
  const a = prepPvEl._h || 190;
  const l = Math.min(a * 0.2, width * 0.17);
  SWB.render.stepStance(previewRig, "center", l, e);
  const gradient = pen.createLinearGradient(0, 0, 0, a);
  gradient.addColorStop(0, "#22315a");
  gradient.addColorStop(1, COLORS.navy);
  pen.fillStyle = gradient;
  pen.fillRect(0, 0, width, a);
  previewRig.emo = null;
  SWB.catalog.drawFighter(pen, previewRig, { x: width / 2, y: a * 0.33, u: l, ground: a }, SWB.engine.look(), e, true);
};

SWB.wardrobe.turnPreview = function (e) {
  if (wardrobeFilter.pair) {
    wardrobeFilter.pair = false;
    SWB.wardrobe.toggleWardrobe();
  }
  previewRotation = (previewRotation + e + 4) % 4;
  byId("pvLbl").textContent = SWB.catalog.translate(ROTATION_LABELS[previewRotation]);
  byId("pvLbl").hidden = !previewRotation;
};

SWB.render.drawPreview = function (e) {
  if (!PREVIEW_TABS.includes(shopTab) || previewCanvas.hidden) return SWB.render.drawPreviewScene(e);
  const t = previewH;
  const sceneSize = SWB.wardrobe.updateSceneSize();
  if (sceneSize >= t - 1) return SWB.render.drawPreviewScene(e);
  previewCtx.save();
  previewCtx.translate(0, t - sceneSize);
  previewH = sceneSize;
  try {
    SWB.render.drawPreviewScene(e);
  } finally {
    previewH = t;
    previewCtx.restore();
  }
};

const PREVIEW_MOVES = [
  "center",
  "left",
  "center",
  "right",
  "center",
  "down",
  "center",
  "back",
  "center",
  "right",
  "left",
];
let previewRotation = 0;
const ROTATION_LABELS = ["Face", "Profil droit", "Dos", "Profil gauche"];
const passHeroRig = { ox: 0, oy: 0, sc: 1, sq: 0, hit: 0, hitDir: 0, stun: false, phys: null, emo: null };
let passHeroKey = "";
