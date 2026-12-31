/* Visages, expressions et masques */

SWB.render.drawFace = function (pen, face, s, n, a, l, skinHead, d) {
  if (face === "f-obs-verre") return SWB.render.glassFace(pen, s, n, a, l, "base", d);
  if (face === "f-ecl") return SWB.render.eclFace(pen, s, n, a, l, "base", d);
  if (MEC_FACES[face]) return SWB.render.mecPortrait(pen, MEC_FACES[face], s, n, a);
  if (face === "f-beta-enseigne") return SWB.render.signFace(pen, s, n, a, l, "base");
  if (face === "f-beta-bandana") {
    SWB.render.drawFace(pen, "f-neutre", s, n, a, l, skinHead, d);
    return SWB.render.bandana(pen, s, n, a, l);
  }
  if (d > 0.35 && FACES_WITH_ART.has(face)) {
    d = 0;
  }
  const color = hexToRgb(skinHead) < 0.15 ? "#f4efe6" : hexToRgb(skinHead) < 0.32 ? "#0a0708" : COLORS.ink;
  const u = a * 0.36;
  const p = n - a * 0.08;
  const c = n + a * 0.42;
  const h = face !== "f-sur" && face !== "f-tueur" && face !== "f-glacial" && l % 3600 < 110;
  pen.save();
  pen.strokeStyle = color;
  pen.fillStyle = color;
  pen.lineCap = "round";
  pen.lineJoin = "round";
  pen.lineWidth = Math.max(1.2, a * 0.1);
  const g = (x, y, A = 1) => {
    if (h) {
      pen.beginPath();
      pen.moveTo(x - a * 0.1, y);
      pen.lineTo(x + a * 0.1, y);
      pen.stroke();
    } else {
      pen.beginPath();
      pen.arc(x, y, a * 0.09 * A, 0, Math.PI * 2);
      pen.fill();
    }
  };
  const b = (x, v, radius, S) => {
    pen.beginPath();
    pen.arc(
      x,
      v + (S ? -radius * 0.3 : radius * 0.6),
      radius,
      S ? 0.15 * Math.PI : 1.15 * Math.PI,
      S ? 0.85 * Math.PI : 1.85 * Math.PI,
    );
    pen.stroke();
  };
  if (d > 0.35) {
    for (const side of [-1, 1]) {
      const v = s + side * u;
      pen.beginPath();
      pen.moveTo(v - side * a * 0.11, p - a * 0.09);
      pen.lineTo(v + side * a * 0.07, p);
      pen.lineTo(v - side * a * 0.11, p + a * 0.09);
      pen.stroke();
    }
    if (FACE_FAMILIES[face] === "joy") {
      pen.beginPath();
      pen.moveTo(s - a * 0.22, c - a * 0.02);
      pen.quadraticCurveTo(s, c + a * 0.12, s + a * 0.22, c - a * 0.02);
      pen.stroke();
    } else {
      pen.beginPath();
      pen.moveTo(s - a * 0.18, c);
      pen.lineTo(s + a * 0.18, c);
      pen.stroke();
    }
    pen.restore();
    return;
  }
  if (face === "f-hemo-ecarlate") {
    const y = Math.PI;
    const v = 0.6 + 0.4 * Math.sin(l / 260);
    const A = a;
    {
      const gradient = pen.createRadialGradient(s, n + A * 0.25, A * 0.1, s, n, A * 1.02);
      gradient.addColorStop(0, "rgba(255,40,50,0)");
      gradient.addColorStop(0.7, "rgba(255,30,45,0.10)");
      gradient.addColorStop(1, "rgba(200,0,20,0.32)");
      pen.fillStyle = gradient;
      pen.beginPath();
      pen.arc(s, n, A * 0.98, 0, y * 2);
      pen.fill();
    }
    pen.save();
    pen.lineCap = "round";
    pen.shadowColor = "#ff1a2a";
    pen.shadowBlur = A * 0.25 * v;
    pen.strokeStyle = "#b3000f";
    pen.lineWidth = Math.max(0.7, A * 0.035);
    const S = (list) => {
      pen.beginPath();
      list.forEach(([x, k], index) => (index ? pen.lineTo(s + x * A, n + k * A) : pen.moveTo(s + x * A, n + k * A)));
      pen.stroke();
    };
    S([
      [-0.5, -0.85],
      [-0.42, -0.62],
      [-0.5, -0.5],
      [-0.44, -0.36],
    ]);
    S([
      [-0.42, -0.62],
      [-0.3, -0.58],
    ]);
    S([
      [0.62, -0.72],
      [0.48, -0.55],
      [0.52, -0.42],
      [0.4, -0.3],
    ]);
    S([
      [0.48, -0.55],
      [0.62, -0.5],
    ]);
    S([
      [-0.86, 0.1],
      [-0.7, 0.12],
      [-0.62, 0],
    ]);
    S([
      [0.9, 0],
      [0.74, 0.08],
      [0.68, -0.02],
    ]);
    pen.restore();
    pen.fillStyle = "#0a0506";
    for (const side of [-1, 1]) {
      pen.beginPath();
      pen.moveTo(s + side * A * 0.78, n - A * 0.5);
      pen.lineTo(s + side * A * 0.1, n - A * 0.2);
      pen.lineTo(s + side * A * 0.07, n - A * 0.06);
      pen.lineTo(s + side * A * 0.14, n - A * 0.14);
      pen.lineTo(s + side * A * 0.8, n - A * 0.4);
      pen.closePath();
      pen.fill();
    }
    for (const side of [-1, 1]) {
      const x = s + side * A * 0.14;
      const k = s + side * A * 0.74;
      const L = n - A * 0.08;
      pen.fillStyle = "#0a0506";
      pen.beginPath();
      pen.moveTo(x, L + A * 0.02);
      pen.quadraticCurveTo(s + side * A * 0.42, L - A * 0.2, k, L - A * 0.24);
      pen.quadraticCurveTo(s + side * A * 0.5, L + A * 0.12, x, L + A * 0.02);
      pen.fill();
      const x2 = s + side * A * 0.4;
      const y2 = L - A * 0.07;
      pen.save();
      pen.shadowColor = "#ff1020";
      pen.shadowBlur = A * (0.35 + 0.35 * v);
      pen.fillStyle = "#ff2a2a";
      pen.beginPath();
      pen.ellipse(x2, y2, A * 0.1, A * 0.055, -side * 0.25, 0, y * 2);
      pen.fill();
      pen.fillStyle = "#ffd9d9";
      pen.beginPath();
      pen.moveTo(x2, y2 - A * 0.06);
      pen.lineTo(x2 + A * 0.018, y2);
      pen.lineTo(x2, y2 + A * 0.05);
      pen.lineTo(x2 - A * 0.018, y2);
      pen.closePath();
      pen.fill();
      pen.restore();
      for (const [E, D] of [
        [0.62, 0],
        [0.3, 0.5],
      ]) {
        const x = s + side * A * E;
        const y2 = L + A * 0.05;
        const G = (l / 1700 + D + (side > 0 ? 0.25 : 0)) % 1;
        const F = A * (0.12 + 0.24 * G);
        pen.strokeStyle = "#9e0010";
        pen.lineWidth = Math.max(0.8, A * 0.045);
        pen.beginPath();
        pen.moveTo(x, y2);
        pen.quadraticCurveTo(x + side * A * 0.02, y2 + F * 0.5, x, y2 + F);
        pen.stroke();
        pen.fillStyle = "#c4001a";
        pen.beginPath();
        pen.arc(x, y2 + F, A * 0.04, 0, y * 2);
        pen.fill();
      }
    }
    {
      const P = s - A * 0.74;
      const x = s + A * 0.74;
      const k = n + A * 0.2;
      const L = (E) => {
        const D = (E - s) / (A * 0.74);
        return k + A * 0.08 - A * 0.02 * (1 - D * D) - A * 0.16 * D * D;
      };
      const R = (E) => {
        const D = (E - s) / (A * 0.74);
        return k + A * 0.5 * (1 - D * D) + A * 0.02 - A * 0.14 * D * D;
      };
      pen.fillStyle = "#2a0006";
      pen.beginPath();
      pen.moveTo(P, L(P));
      for (let i = 1; i <= 20; i++) {
        const x2 = P + ((x - P) * i) / 20;
        pen.lineTo(x2, L(x2));
      }
      for (let i = 20; i >= 0; i--) {
        const x2 = P + ((x - P) * i) / 20;
        pen.lineTo(x2, R(x2));
      }
      pen.closePath();
      pen.fill();
      pen.save();
      pen.clip();
      pen.fillStyle = "#f3e7e2";
      const I = 9;
      for (let i = 0; i < I; i++) {
        const D = P + ((x - P) * (i + 0.5)) / I;
        const O = ((x - P) / I) * 0.5;
        const $ = L(D);
        const G = R(D);
        const F = G - $;
        pen.beginPath();
        pen.moveTo(D - O, L(D - O) - 2);
        pen.lineTo(D + O, L(D + O) - 2);
        pen.lineTo(D, $ + F * 0.52);
        pen.closePath();
        pen.fill();
        if (i > 0 && i < I) {
          const V = P + ((x - P) * i) / I;
          pen.beginPath();
          pen.moveTo(V - O, R(V - O) + 2);
          pen.lineTo(V + O, R(V + O) + 2);
          pen.lineTo(V, R(V) - F * 0.5);
          pen.closePath();
          pen.fill();
        }
      }
      pen.strokeStyle = "rgba(160,0,20,0.55)";
      pen.lineWidth = Math.max(0.6, A * 0.02);
      for (let i = 1; i < I; i++) {
        const x2 = P + ((x - P) * i) / I;
        pen.beginPath();
        pen.moveTo(x2, L(x2));
        pen.lineTo(x2 + ((x - P) / I) * 0.5, L(x2) + A * 0.1);
        pen.stroke();
      }
      pen.restore();
      pen.strokeStyle = "#0a0506";
      pen.lineWidth = Math.max(1.4, A * 0.075);
      pen.beginPath();
      pen.moveTo(P - A * 0.05, L(P) - A * 0.08);
      pen.lineTo(P, L(P));
      for (let i = 1; i <= 20; i++) {
        const x2 = P + ((x - P) * i) / 20;
        pen.lineTo(x2, L(x2));
      }
      pen.lineTo(x + A * 0.05, L(x) - A * 0.08);
      pen.stroke();
      pen.beginPath();
      pen.moveTo(P, L(P));
      for (let i = 0; i <= 20; i++) {
        const x2 = P + ((x - P) * i) / 20;
        pen.lineTo(x2, R(x2));
      }
      pen.stroke();
      {
        const E = (l / 2100) % 1;
        const x = s - A * 0.32;
        const y2 = R(x);
        const $ = A * 0.08 + A * 0.22 * E;
        pen.strokeStyle = "#9e0010";
        pen.lineWidth = Math.max(0.8, A * 0.04);
        pen.beginPath();
        pen.moveTo(x, y2);
        pen.lineTo(x, y2 + $);
        pen.stroke();
        pen.fillStyle = "#c4001a";
        pen.beginPath();
        pen.arc(x, y2 + $, A * 0.035, 0, y * 2);
        pen.fill();
      }
    }
    pen.restore();
    return;
  }
  if (face === "f-s4-tetine") {
    for (const side of [-1, 1]) {
      const S = s + side * u;
      if (h) {
        pen.beginPath();
        pen.moveTo(S - a * 0.12, p);
        pen.quadraticCurveTo(S, p + a * 0.06, S + a * 0.12, p);
        pen.stroke();
      } else {
        pen.beginPath();
        pen.arc(S, p, a * 0.15, 0, Math.PI * 2);
        pen.fill();
        pen.fillStyle = "#ffffff";
        pen.beginPath();
        pen.arc(S - a * 0.05, p - a * 0.05, a * 0.05, 0, Math.PI * 2);
        pen.fill();
        pen.beginPath();
        pen.arc(S + a * 0.05, p + a * 0.04, a * 0.025, 0, Math.PI * 2);
        pen.fill();
        pen.fillStyle = color;
      }
      pen.fillStyle = "rgba(255,120,140,0.35)";
      pen.beginPath();
      pen.ellipse(s + side * a * 0.56, n + a * 0.22, a * 0.16, a * 0.1, 0, 0, Math.PI * 2);
      pen.fill();
      pen.fillStyle = color;
    }
    const y = Math.sin(l / 180) * a * 0.02;
    const y2 = c - a * 0.02 + y;
    pen.fillStyle = "#ff9cc0";
    pen.strokeStyle = COLORS.ink;
    pen.lineWidth = Math.max(1, a * 0.07);
    pen.beginPath();
    pen.ellipse(s, y2, a * 0.34, a * 0.17, 0, 0, Math.PI * 2);
    pen.fill();
    pen.stroke();
    pen.fillStyle = "#ffffff";
    pen.beginPath();
    pen.arc(s, y2, a * 0.08, 0, Math.PI * 2);
    pen.fill();
    pen.stroke();
    pen.strokeStyle = "#ff6fa8";
    pen.lineWidth = Math.max(1, a * 0.06);
    pen.beginPath();
    pen.arc(s, y2 + a * 0.2, a * 0.14, Math.PI * 1.15, Math.PI * 1.85, true);
    pen.stroke();
    pen.restore();
    return;
  }
  if (face === "f-s4-gregorious") {
    for (const side of [-1, 1]) {
      const v = s + side * u;
      pen.beginPath();
      pen.moveTo(v - a * 0.13, p - a * 0.01);
      pen.quadraticCurveTo(v, p - a * 0.07, v + a * 0.13, p - a * 0.01);
      pen.lineTo(v + a * 0.1, p + a * 0.05);
      pen.quadraticCurveTo(v, p + a * 0.08, v - a * 0.1, p + a * 0.05);
      pen.closePath();
      pen.fill();
      pen.lineWidth = Math.max(1.4, a * 0.12);
      pen.beginPath();
      pen.moveTo(v - side * a * 0.2, p - a * 0.22);
      pen.lineTo(v + side * a * 0.17, p - a * 0.15);
      pen.stroke();
      pen.fillStyle = "#0c0c0e";
      for (const A of [0, 1]) {
        pen.beginPath();
        if (pen.roundRect) {
          pen.roundRect(v - a * 0.17, p + a * 0.15 + A * a * 0.11, a * 0.34, a * 0.06, a * 0.03);
        } else {
          pen.rect(v - a * 0.17, p + a * 0.15 + A * a * 0.11, a * 0.34, a * 0.06);
        }
        pen.fill();
      }
      pen.fillStyle = color;
    }
    pen.lineWidth = Math.max(1.3, a * 0.1);
    pen.beginPath();
    pen.moveTo(s - a * 0.2, c + a * 0.02);
    pen.lineTo(s + a * 0.2, c + a * 0.02);
    pen.stroke();
    pen.restore();
    return;
  }
  if (face === "f-s4-debile") {
    const y = Math.sin(l / 260) * a * 0.03;
    for (const side of [-1, 1]) {
      const x = s + side * u;
      const radius = side < 0 ? a * 0.19 : a * 0.14;
      pen.fillStyle = "#ffffff";
      pen.beginPath();
      pen.arc(x, p, radius, 0, Math.PI * 2);
      pen.fill();
      pen.stroke();
      pen.fillStyle = color;
      pen.beginPath();
      pen.arc(x - side * radius * 0.45 + y * side, p + radius * 0.15, radius * 0.45, 0, Math.PI * 2);
      pen.fill();
      pen.beginPath();
      pen.moveTo(x - a * 0.16, p - a * 0.3 + side * a * 0.06);
      pen.lineTo(x + a * 0.16, p - a * 0.3 - side * a * 0.08);
      pen.stroke();
    }
    pen.beginPath();
    pen.moveTo(s - a * 0.34, c - a * 0.08);
    pen.quadraticCurveTo(s - a * 0.02, c + a * 0.22, s + a * 0.38, c - a * 0.14);
    pen.stroke();
    pen.fillStyle = "#ffffff";
    pen.fillRect(s - a * 0.06, c + a * 0.02, a * 0.12, a * 0.13);
    pen.strokeRect(s - a * 0.06, c + a * 0.02, a * 0.12, a * 0.13);
    pen.fillStyle = "#ff7a8a";
    pen.beginPath();
    pen.ellipse(s + a * 0.3, c + a * 0.05, a * 0.08, a * 0.13, -0.5, 0, Math.PI * 2);
    pen.fill();
    pen.lineWidth = Math.max(1, a * 0.06);
    pen.stroke();
    pen.restore();
    return;
  }
  if (face === "f-grin") {
    const y = laughClock;
    const v = y < 0 ? 1 : clamp((y - 250) / 2000, 0, 1);
    const A = v < 1 ? 1 - Math.pow(1 - v, 2.2) : 1;
    const S = y > LAUGH_START ? 0.5 + 0.5 * Math.sin(y / (95 - 35 * Math.min(1, SWB.ui.laughLevel(y)))) : 0;
    for (const side of [-1, 1]) {
      const x = s + side * u * 1.05;
      const F = p - a * 0.02;
      pen.lineWidth = Math.max(1.3, a * 0.1);
      pen.beginPath();
      pen.ellipse(x, F + a * 0.03, a * 0.085, a * 0.085 * (1 - 0.45 * A), 0, 0, Math.PI * 2);
      pen.fill();
      pen.fillStyle = "#c9a2ff";
      pen.globalAlpha = A * 0.9;
      pen.beginPath();
      pen.arc(x + a * 0.03, F + a * 0.01, a * 0.028, 0, Math.PI * 2);
      pen.fill();
      pen.globalAlpha = 1;
      pen.fillStyle = color;
      pen.lineWidth = Math.max(1.2, a * 0.085);
      pen.beginPath();
      pen.moveTo(x - side * a * 0.17, p - a * 0.3 - A * a * 0.1);
      pen.quadraticCurveTo(x, p - a * 0.36 - A * a * 0.16, x + side * a * 0.2, p - a * 0.24 - A * a * 0.12);
      pen.stroke();
    }
    const P = a * (0.14 + 0.58 * A);
    const x = a * 0.26 * A;
    const k = c - a * 0.02;
    const L = a * (0.04 + 0.3 * A + 0.12 * S);
    const R = a * (0 + 0.06 * A);
    const point = { x: s - P, y: k - x };
    const point2 = { x: s + P, y: k - x };
    pen.save();
    pen.beginPath();
    pen.moveTo(point.x, point.y);
    pen.quadraticCurveTo(s, k + R - x * 0.2, point2.x, point2.y);
    pen.quadraticCurveTo(s, k + L * 1.9 - x * 0.3, point.x, point.y);
    pen.closePath();
    pen.fillStyle = "#1a0710";
    pen.fill();
    pen.clip();
    const D = 9;
    const O = (P * 2) / D;
    pen.fillStyle = "#fbfaf3";
    pen.strokeStyle = "rgba(30,20,20,.55)";
    pen.lineWidth = Math.max(0.8, a * 0.035);
    for (let $ = 0; $ < D; $++) {
      const G = s - P + O * ($ + 0.5);
      const F = Math.abs($ - (D - 1) / 2) / ((D - 1) / 2);
      const ratio = clamp((A - F * 0.75) / 0.25, 0, 1);
      if (ratio <= 0) continue;
      const y = k + R - x * (Math.abs(G - s) / P) * 0.85 - a * 0.05;
      const K = (a * (0.12 + 0.06 * (1 - F)) + L * 0.25) * ratio;
      pen.fillRect(G - O * 0.46, y, O * 0.92, K + a * 0.05);
      pen.strokeRect(G - O * 0.46, y, O * 0.92, K + a * 0.05);
      if (A > 0.6) {
        const X = (a * 0.1 + L * 0.2) * clamp((A - 0.6 - F * 0.3) / 0.3, 0, 1);
        const y = k + L * 1.4 - x * 0.3 * (1 - F) - X * 0.2;
        pen.fillRect(G - O * 0.44, y, O * 0.88, X + a * 0.08);
        pen.strokeRect(G - O * 0.44, y, O * 0.88, X + a * 0.08);
      }
    }
    pen.restore();
    pen.lineWidth = Math.max(1.4, a * 0.1);
    pen.beginPath();
    pen.moveTo(point.x, point.y);
    pen.quadraticCurveTo(s, k + R - x * 0.2, point2.x, point2.y);
    pen.quadraticCurveTo(s, k + L * 1.9 - x * 0.3, point.x, point.y);
    pen.closePath();
    pen.stroke();
    if (A > 0.5)
      for (const side of [-1, 1]) {
        const point3 = side < 0 ? point : point2;
        pen.beginPath();
        pen.arc(point3.x + side * a * 0.04, point3.y - a * 0.01, a * 0.035, 0, Math.PI * 2);
        pen.fill();
      }
    pen.restore();
    return;
  }
  if (face === "f-ko") {
    for (const side of [-1, 1]) {
      pen.beginPath();
      pen.arc(s + side * u, p - a * 0.02, a * 0.12, 0.1 * Math.PI, 0.9 * Math.PI);
      pen.stroke();
    }
    pen.beginPath();
    pen.ellipse(s + a * 0.04, c + a * 0.02, a * 0.1, a * 0.07, 0.2, 0, Math.PI * 2);
    pen.stroke();
    pen.restore();
    return;
  }
  if (face === "f-pleure") {
    for (const side of [-1, 1]) {
      pen.beginPath();
      pen.moveTo(s + side * u - a * 0.13, p - a * 0.02);
      pen.lineTo(s + side * u, p + a * 0.06);
      pen.lineTo(s + side * u + a * 0.13, p - a * 0.02);
      pen.stroke();
      pen.beginPath();
      pen.moveTo(s + side * u - side * a * 0.05, p - a * 0.2);
      pen.lineTo(s + side * u + side * a * 0.15, p - a * 0.13);
      pen.stroke();
    }
    pen.beginPath();
    pen.ellipse(s, c + a * 0.02, a * 0.16, a * 0.12, 0, 0, Math.PI * 2);
    pen.fill();
    pen.fillStyle = "#5ab4ff";
    for (const side of [-1, 1]) {
      pen.beginPath();
      pen.ellipse(
        s + side * (u + a * 0.08),
        p + a * 0.2 + ((l / 300) % 1) * a * 0.25,
        a * 0.05,
        a * 0.08,
        0,
        0,
        Math.PI * 2,
      );
      pen.fill();
    }
  } else if (face === "f-rire") {
    for (const side of [-1, 1]) {
      pen.beginPath();
      pen.moveTo(s + side * u - a * 0.12, p + a * 0.04);
      pen.lineTo(s + side * u, p - a * 0.08);
      pen.lineTo(s + side * u + a * 0.12, p + a * 0.04);
      pen.stroke();
    }
    pen.beginPath();
    pen.moveTo(s - a * 0.3, c - a * 0.1);
    pen.quadraticCurveTo(s, c + a * 0.42, s + a * 0.3, c - a * 0.1);
    pen.closePath();
    pen.fill();
    pen.fillStyle = "#ff7a8a";
    pen.beginPath();
    pen.ellipse(s, c + a * 0.12, a * 0.12, a * 0.06, 0, 0, Math.PI * 2);
    pen.fill();
  } else if (face === "f-heureux") {
    b(s - u, p + a * 0.08, a * 0.13, false);
    b(s + u, p + a * 0.08, a * 0.13, false);
    b(s, c - a * 0.12, a * 0.28, true);
  } else if (face === "f-enerve") {
    g(s - u, p + a * 0.04);
    g(s + u, p + a * 0.04);
    pen.lineWidth = Math.max(1.4, a * 0.12);
    for (const side of [-1, 1]) {
      pen.beginPath();
      pen.moveTo(s + side * u * 1.55, p - a * 0.28);
      pen.lineTo(s + side * u * 0.35, p - a * 0.12);
      pen.stroke();
    }
    pen.lineWidth = Math.max(1.2, a * 0.1);
    b(s, c + a * 0.12, a * 0.22, false);
  } else if (face === "f-langue") {
    for (const side of [-1, 1]) {
      const A = s + side * u;
      pen.beginPath();
      pen.moveTo(A - side * a * 0.1, p - a * 0.1);
      pen.lineTo(A + side * a * 0.06, p);
      pen.lineTo(A - side * a * 0.1, p + a * 0.1);
      pen.stroke();
    }
    pen.beginPath();
    pen.moveTo(s - a * 0.28, c - a * 0.04);
    pen.lineTo(s + a * 0.28, c - a * 0.04);
    pen.stroke();
    const y = Math.sin(l / 140) * a * 0.03;
    pen.fillStyle = "#ff5f7e";
    pen.strokeStyle = color;
    pen.lineWidth = Math.max(1, a * 0.06);
    pen.beginPath();
    pen.moveTo(s - a * 0.15, c - a * 0.03);
    pen.lineTo(s - a * 0.15 + y, c + a * 0.2);
    pen.arc(s + y, c + a * 0.2, a * 0.15, Math.PI, 0, true);
    pen.lineTo(s + a * 0.15, c - a * 0.03);
    pen.closePath();
    pen.fill();
    pen.stroke();
    pen.strokeStyle = "#d63b5c";
    pen.beginPath();
    pen.moveTo(s + y, c + a * 0.02);
    pen.lineTo(s + y, c + a * 0.22);
    pen.stroke();
  } else if (face === "f-clin") {
    g(s - u, p);
    b(s + u, p + a * 0.08, a * 0.13, false);
    pen.beginPath();
    pen.moveTo(s - a * 0.22, c - a * 0.02);
    pen.quadraticCurveTo(s + a * 0.08, c + a * 0.12, s + a * 0.3, c - a * 0.12);
    pen.stroke();
  } else if (face === "f-surpris") {
    for (const side of [-1, 1]) {
      pen.beginPath();
      pen.arc(s + side * u, p, a * 0.14, 0, Math.PI * 2);
      pen.stroke();
      pen.beginPath();
      pen.arc(s + side * u, p, a * 0.05, 0, Math.PI * 2);
      pen.fill();
    }
    pen.beginPath();
    pen.ellipse(s, c + a * 0.02, a * 0.1, a * 0.14, 0, 0, Math.PI * 2);
    pen.stroke();
  } else if (face === "f-sur") {
    for (const side of [-1, 1]) {
      pen.beginPath();
      pen.moveTo(s + side * u - a * 0.13, p);
      pen.lineTo(s + side * u + a * 0.13, p);
      pen.stroke();
      pen.beginPath();
      pen.arc(s + side * u, p, a * 0.08, 0, Math.PI);
      pen.fill();
    }
    pen.beginPath();
    pen.moveTo(s - a * 0.2, c);
    pen.quadraticCurveTo(s + a * 0.1, c + a * 0.06, s + a * 0.28, c - a * 0.1);
    pen.stroke();
  } else if (face === "f-glacial") {
    for (const side of [-1, 1]) {
      pen.beginPath();
      pen.moveTo(s + side * u * 1.62, p - a * 0.3);
      pen.lineTo(s + side * u * 0.28, p - a * 0.13);
      pen.lineTo(s + side * u * 0.3, p - a * 0.06);
      pen.lineTo(s + side * u * 1.55, p - a * 0.2);
      pen.closePath();
      pen.fill();
    }
    for (const side of [-1, 1]) {
      const v = s + side * u;
      pen.beginPath();
      pen.moveTo(v + side * a * 0.17, p + a * 0.02);
      pen.lineTo(v - side * a * 0.14, p + a * 0.05);
      pen.quadraticCurveTo(v, p + a * 0.17, v + side * a * 0.17, p + a * 0.02);
      pen.closePath();
      pen.fill();
    }
    pen.lineWidth = Math.max(1.2, a * 0.09);
    pen.beginPath();
    pen.moveTo(s - a * 0.14, c + a * 0.03);
    pen.lineTo(s + a * 0.14, c + a * 0.03);
    pen.stroke();
  } else if (face === "f-tueur") {
    pen.lineWidth = Math.max(1.4, a * 0.12);
    for (const side of [-1, 1]) {
      pen.beginPath();
      pen.moveTo(s + side * u * 1.45, p - a * 0.1);
      pen.lineTo(s + side * u * 0.45, p + a * 0.04);
      pen.stroke();
    }
    pen.lineWidth = Math.max(1.2, a * 0.1);
    pen.beginPath();
    pen.moveTo(s - a * 0.22, c);
    pen.lineTo(s + a * 0.22, c);
    pen.stroke();
    pen.strokeStyle = "#c0392b";
    pen.lineWidth = Math.max(1, a * 0.07);
    pen.beginPath();
    pen.moveTo(s + u - a * 0.05, p - a * 0.38);
    pen.lineTo(s + u + a * 0.12, p + a * 0.3);
    pen.stroke();
    for (const y of [0.25, 0.5, 0.75]) {
      const lerp2 = lerp(s + u - a * 0.05, s + u + a * 0.12, y);
      const lerp3 = lerp(p - a * 0.38, p + a * 0.3, y);
      pen.beginPath();
      pen.moveTo(lerp2 - a * 0.07, lerp3 + a * 0.02);
      pen.lineTo(lerp2 + a * 0.07, lerp3 - a * 0.02);
      pen.stroke();
    }
  } else if (face === "f-etoiles") {
    for (const side of [-1, 1]) SWB.render.star(pen, s + side * u, p, a * 0.17, "#f2c14e", l / 600);
    b(s, c - a * 0.14, a * 0.26, true);
  } else if (face === "f-champion") {
    for (const side of [-1, 1]) {
      pen.beginPath();
      pen.moveTo(s + side * u * 1.5, p - a * 0.3);
      pen.quadraticCurveTo(s + side * u, p - a * 0.42, s + side * u * 0.45, p - a * 0.3);
      pen.stroke();
    }
    b(s - u, p + a * 0.08, a * 0.12, false);
    g(s + u, p, 1.1);
    pen.fillStyle = "#ffffff";
    pen.beginPath();
    pen.moveTo(s - a * 0.34, c - a * 0.1);
    pen.quadraticCurveTo(s, c + a * 0.32, s + a * 0.34, c - a * 0.1);
    pen.closePath();
    pen.fill();
    pen.stroke();
    pen.lineWidth = Math.max(1, a * 0.05);
    pen.beginPath();
    pen.moveTo(s - a * 0.3, c - a * 0.04);
    pen.lineTo(s + a * 0.3, c - a * 0.04);
    pen.stroke();
    pen.fillStyle = "#f2c14e";
    pen.fillRect(s + a * 0.06, c - a * 0.08, a * 0.09, a * 0.07);
    if ((l / 900) % 1 < 0.25) {
      SWB.render.star(pen, s + a * 0.5, c - a * 0.25, a * 0.13, "#ffffff", 0);
    }
  } else if (face === "f-lunettes") {
    pen.fillStyle = "#15171d";
    pen.strokeStyle = "#15171d";
    for (const side of [-1, 1]) {
      pen.beginPath();
      pen.ellipse(s + side * u, p + a * 0.02, a * 0.22, a * 0.15, 0, 0, Math.PI * 2);
      pen.fill();
    }
    pen.lineWidth = Math.max(1.2, a * 0.07);
    pen.beginPath();
    pen.moveTo(s - u + a * 0.2, p - a * 0.04);
    pen.lineTo(s + u - a * 0.2, p - a * 0.04);
    pen.stroke();
    pen.beginPath();
    pen.moveTo(s - u - a * 0.2, p - a * 0.04);
    pen.lineTo(s - a * 0.95, p - a * 0.12);
    pen.moveTo(s + u + a * 0.2, p - a * 0.04);
    pen.lineTo(s + a * 0.95, p - a * 0.12);
    pen.stroke();
    pen.fillStyle = "rgba(255,255,255,0.55)";
    for (const side of [-1, 1]) {
      pen.beginPath();
      pen.ellipse(s + side * u - a * 0.08, p - a * 0.04, a * 0.06, a * 0.03, -0.4, 0, Math.PI * 2);
      pen.fill();
    }
    pen.strokeStyle = color;
    pen.lineWidth = Math.max(1.2, a * 0.1);
    pen.beginPath();
    pen.moveTo(s - a * 0.18, c);
    pen.quadraticCurveTo(s + a * 0.05, c + a * 0.08, s + a * 0.24, c - a * 0.06);
    pen.stroke();
  } else if (face === "f-zen") {
    for (const side of [-1, 1]) {
      pen.beginPath();
      pen.arc(s + side * u, p - a * 0.02, a * 0.12, 0.15 * Math.PI, 0.85 * Math.PI);
      pen.stroke();
    }
    b(s, c - a * 0.12, a * 0.18, true);
  } else if (face === "f-flow") {
    for (const side of [-1, 1]) {
      pen.save();
      pen.translate(s, p);
      pen.scale(side * a, a);
      SWB.render.flowEye(pen, u / a, 0, performance.now());
      pen.restore();
    }
    pen.beginPath();
    pen.moveTo(s - a * 0.16, c);
    pen.lineTo(s + a * 0.16, c);
    pen.stroke();
  } else {
    g(s - u, p);
    g(s + u, p);
    pen.beginPath();
    pen.moveTo(s - a * 0.18, c);
    pen.quadraticCurveTo(s, c + a * 0.05, s + a * 0.18, c);
    pen.stroke();
  }
  pen.restore();
};

SWB.render.rageFor = function (e) {
  try {
    const fight = game.vs;
    if (game.game === "vs" && fight && game.mode !== "menu")
      return clamp(e ? 1 - fight.botHp / (fight.botMax || 100) : 1 - game.hp / (fight.pMax || 100), 0, 1);
  } catch (err) {
    SWB.engine.reportIncident("render.rageFor.1", err);
  }
  return 0.5 + 0.5 * Math.sin(game.vt / 1300);
};

SWB.render.emoteColor = function (auraColorOf, t, tint) {
  if (auraColorOf === "rainbow") {
    const n = (((t / 6) % 360) + 360) % 360;
    const a = 1;
    const l = 0.62;
    const r = (1 - Math.abs(2 * l - 1)) * a;
    const d = r * (1 - Math.abs(((n / 60) % 2) - 1));
    const f = l - r / 2;
    const [u, p, c] =
      n < 60
        ? [r, d, 0]
        : n < 120
          ? [d, r, 0]
          : n < 180
            ? [0, r, d]
            : n < 240
              ? [0, d, r]
              : n < 300
                ? [d, 0, r]
                : [r, 0, d];
    return (
      "#" +
      [u, p, c]
        .map((h) =>
          Math.round((h + f) * 255)
            .toString(16)
            .padStart(2, "0"),
        )
        .join("")
    );
  }
  return /^#[0-9a-f]{6}$/i.test(auraColorOf || "")
    ? auraColorOf
    : /^#[0-9a-f]{6}$/i.test(tint || "")
      ? tint
      : "#7fe9ff";
};

SWB.render.emoteTongue = function (pen, x, y, n, a, l, r, emoteColor, f) {
  const u = -a;
  const p = n;
  const c = x + n * l;
  const h = y + a * l;
  pen.fillStyle = hexAlpha(emoteColor, f);
  pen.beginPath();
  pen.moveTo(x - u * r, y - p * r);
  pen.quadraticCurveTo(x + n * l * 0.55 - u * r * 0.9, y + a * l * 0.55 - p * r * 0.9, c, h);
  pen.quadraticCurveTo(x + n * l * 0.55 + u * r * 0.9, y + a * l * 0.55 + p * r * 0.9, x + u * r, y + p * r);
  pen.quadraticCurveTo(x - n * r * 0.8, y - a * r * 0.8, x - u * r, y - p * r);
  pen.fill();
};

SWB.render.drawMask = function (pen, mask, s, n, a, l, r) {
  let d = {};
  if (MASK_VARIANTS[mask]) {
    d = MASK_VARIANTS[mask][1];
    mask = MASK_VARIANTS[mask][0];
  }
  const f = (c, h) => d[c] || h;
  pen.save();
  pen.strokeStyle = COLORS.ink;
  pen.lineWidth = Math.max(1.5, a * 0.1);
  pen.lineJoin = "round";
  pen.lineCap = "round";
  if (d.glow) {
    pen.shadowColor = d.glow;
    pen.shadowBlur = a * (0.7 + 0.25 * Math.sin(l / 220));
  }
  const u = (color, h = 1.08, g = 0) => {
    pen.fillStyle = color;
    pen.beginPath();
    pen.arc(s, n + g, a * h, 0, Math.PI * 2);
    pen.fill();
    pen.stroke();
    pen.save();
    pen.clip();
    const gradient = pen.createLinearGradient(s, n - a, s, n + a);
    gradient.addColorStop(0, "rgba(255,255,255,.24)");
    gradient.addColorStop(0.46, "rgba(255,255,255,0)");
    gradient.addColorStop(1, "rgba(0,7,27,.24)");
    pen.fillStyle = gradient;
    pen.fill();
    pen.restore();
  };
  const p = (x, y, radius, color = "#111") => {
    pen.fillStyle = "#fff";
    pen.beginPath();
    pen.arc(x, y, radius, 0, Math.PI * 2);
    pen.fill();
    pen.stroke();
    pen.fillStyle = color;
    pen.beginPath();
    pen.arc(x, y + radius * 0.15, radius * 0.5, 0, Math.PI * 2);
    pen.fill();
  };
  if (mask === "m-dino") {
    pen.fillStyle = f("spike", "#f2a33a");
    for (let c = -2; c <= 2; c++) {
      const h = -Math.PI / 2 + c * 0.45;
      const g = s + Math.cos(h) * a * 1;
      const b = n + Math.sin(h) * a * 1;
      const y = a * (0.42 - Math.abs(c) * 0.06);
      pen.beginPath();
      pen.moveTo(g + Math.cos(h - 1.3) * y * 0.6, b + Math.sin(h - 1.3) * y * 0.6);
      pen.lineTo(g + Math.cos(h) * y, b + Math.sin(h) * y);
      pen.lineTo(g + Math.cos(h + 1.3) * y * 0.6, b + Math.sin(h + 1.3) * y * 0.6);
      pen.closePath();
      pen.fill();
      pen.stroke();
    }
    u(f("body", "#5cb85c"), 1.1);
    if (r) {
      pen.fillStyle = f("snout", "#6fd06f");
      pen.beginPath();
      pen.ellipse(s, n + a * 0.42, a * 0.95, a * 0.55, 0, 0, Math.PI * 2);
      pen.fill();
      pen.stroke();
      pen.fillStyle = "#fff";
      for (let c = -3; c <= 3; c++) {
        const x = s + c * a * 0.24;
        pen.beginPath();
        pen.moveTo(x - a * 0.09, n + a * 0.3);
        pen.lineTo(x, n + a * 0.48);
        pen.lineTo(x + a * 0.09, n + a * 0.3);
        pen.closePath();
        pen.fill();
      }
      pen.beginPath();
      pen.moveTo(s - a * 0.85, n + a * 0.3);
      pen.lineTo(s + a * 0.85, n + a * 0.3);
      pen.stroke();
      pen.fillStyle = f("dark", "#2d6b2d");
      for (const side of [-1, 1]) {
        pen.beginPath();
        pen.arc(s + side * a * 0.22, n + a * 0.12, a * 0.06, 0, Math.PI * 2);
        pen.fill();
      }
      for (const side of [-1, 1]) {
        p(s + side * a * 0.45, n - a * 0.3, a * 0.24);
        pen.strokeStyle = f("dark", "#2d6b2d");
        pen.lineWidth = a * 0.1;
        pen.beginPath();
        pen.moveTo(s + side * a * 0.2, n - a * 0.62);
        pen.lineTo(s + side * a * 0.72, n - a * 0.52);
        pen.stroke();
        pen.strokeStyle = COLORS.ink;
        pen.lineWidth = Math.max(1.5, a * 0.1);
      }
    } else {
      pen.fillStyle = "rgba(0,0,0,0.12)";
      for (const [c, h] of [
        [-0.4, -0.2],
        [0.35, 0.1],
        [-0.05, 0.45],
        [0.5, -0.45],
      ]) {
        pen.beginPath();
        pen.arc(s + c * a, n + h * a, a * 0.14, 0, Math.PI * 2);
        pen.fill();
      }
    }
  } else if (mask === "m-crabe") {
    const c = Math.sin(l / 220) * a * 0.08;
    for (const side of [-1, 1]) {
      pen.beginPath();
      pen.moveTo(s + side * a * 0.3, n - a * 0.8);
      pen.lineTo(s + side * a * 0.45 + c * side, n - a * 1.55);
      pen.stroke();
      p(s + side * a * 0.45 + c * side, n - a * 1.6, a * 0.2);
    }
    u("#e8503a", 1.1);
    pen.fillStyle = "#ff7a5f";
    pen.beginPath();
    pen.ellipse(s, n - a * 0.35, a * 0.7, a * 0.35, 0, Math.PI, 0);
    pen.fill();
    for (const side of [-1, 1]) {
      pen.fillStyle = "#e8503a";
      const x = s + side * a * 1.25;
      const y2 = n + a * 0.1;
      const y = 0.3 + 0.2 * Math.abs(Math.sin(l / 200));
      pen.beginPath();
      pen.moveTo(x, y2);
      pen.quadraticCurveTo(x + side * a * 0.6, y2 - a * 0.4, x + side * a * 0.15, y2 - a * (0.7 + y));
      pen.quadraticCurveTo(x + side * a * 0.25, y2 - a * 0.3, x, y2);
      pen.closePath();
      pen.fill();
      pen.stroke();
      pen.beginPath();
      pen.moveTo(x, y2);
      pen.quadraticCurveTo(x + side * a * 0.6, y2 + a * 0.1, x + side * a * 0.55, y2 - a * 0.3);
      pen.closePath();
      pen.fill();
      pen.stroke();
    }
    if (r) {
      pen.lineWidth = a * 0.08;
      pen.beginPath();
      pen.arc(s, n + a * 0.25, a * 0.32, 0.15 * Math.PI, 0.85 * Math.PI);
      pen.stroke();
    }
  } else if (mask === "m-citrouille") {
    pen.shadowColor = "#ff8a1a";
    pen.shadowBlur = a * 0.6;
    pen.fillStyle = "#ff8a1a";
    for (const [c, h] of [
      [-0.5, 0.62],
      [0.5, 0.62],
      [0, 0.7],
    ]) {
      pen.beginPath();
      pen.ellipse(s + c * a, n, h * a, 1.12 * a, 0, 0, Math.PI * 2);
      pen.fill();
      pen.stroke();
    }
    pen.shadowBlur = 0;
    pen.fillStyle = "#3d7a2a";
    pen.fillRect(s - a * 0.1, n - a * 1.42, a * 0.2, a * 0.36);
    pen.strokeRect(s - a * 0.1, n - a * 1.42, a * 0.2, a * 0.36);
    if (r) {
      const c = 0.75 + 0.25 * Math.sin(l / 120);
      pen.fillStyle = `rgba(255,${Math.round(200 + 40 * c)},70,1)`;
      pen.shadowColor = "#ffd43b";
      pen.shadowBlur = a * 0.5 * c;
      for (const side of [-1, 1]) {
        pen.beginPath();
        pen.moveTo(s + side * a * 0.2, n - a * 0.05);
        pen.lineTo(s + side * a * 0.62, n - a * 0.05);
        pen.lineTo(s + side * a * 0.42, n - a * 0.45);
        pen.closePath();
        pen.fill();
      }
      pen.beginPath();
      pen.moveTo(s - a * 0.6, n + a * 0.3);
      for (let i = 0; i <= 6; i++)
        pen.lineTo(s - a * 0.6 + i * a * 0.2, n + a * (i % 2 ? 0.45 : 0.3) + (i % 2 ? 0 : a * 0.02));
      pen.lineTo(s + a * 0.5, n + a * 0.7);
      pen.lineTo(s - a * 0.5, n + a * 0.7);
      pen.closePath();
      pen.fill();
      pen.shadowBlur = 0;
    }
  } else if (mask === "m-hockey") {
    pen.fillStyle = "#ece6d6";
    pen.beginPath();
    pen.ellipse(s, n + a * 0.05, a * 0.98, a * 1.15, 0, 0, Math.PI * 2);
    pen.fill();
    pen.stroke();
    if (r) {
      pen.fillStyle = "#1a1d24";
      for (const side of [-1, 1]) {
        pen.beginPath();
        pen.ellipse(s + side * a * 0.4, n - a * 0.2, a * 0.22, a * 0.15, side * 0.2, 0, Math.PI * 2);
        pen.fill();
      }
      for (let i = 0; i < 12; i++) {
        const x = s + ((i % 4) - 1.5) * a * 0.28;
        const y = n + a * (0.2 + Math.floor(i / 4) * 0.22);
        pen.beginPath();
        pen.arc(x, y, a * 0.055, 0, Math.PI * 2);
        pen.fill();
      }
      pen.strokeStyle = "#c81e3a";
      pen.lineWidth = a * 0.09;
      for (const side of [-1, 1]) {
        pen.beginPath();
        pen.moveTo(s + side * a * 0.15, n - a * 0.85);
        pen.lineTo(s + side * a * 0.35, n - a * 0.55);
        pen.lineTo(s + side * a * 0.15, n - a * 0.45);
        pen.stroke();
      }
    } else {
      pen.strokeStyle = "#3a3e4a";
      pen.lineWidth = a * 0.12;
      pen.beginPath();
      pen.moveTo(s - a * 0.98, n - a * 0.1);
      pen.lineTo(s + a * 0.98, n - a * 0.1);
      pen.stroke();
    }
  } else if (mask === "m-fantome") {
    const c = Math.sin(l / 300) * a * 0.12;
    pen.fillStyle = "#f4f6fa";
    pen.beginPath();
    pen.arc(s, n - a * 0.05, a * 1.15, Math.PI, 0);
    pen.lineTo(s + a * 1.25 + c, n + a * 1.6);
    for (let i = 0; i < 5; i++)
      pen.quadraticCurveTo(
        s + a * 1.25 - (i + 0.5) * a * 0.5 + c,
        n + a * (i % 2 ? 1.95 : 1.35),
        s + a * 1.25 - (i + 1) * a * 0.5 + c,
        n + a * 1.6,
      );
    pen.closePath();
    pen.fill();
    pen.stroke();
    if (r) {
      pen.fillStyle = "#1a1d24";
      for (const side of [-1, 1]) {
        pen.beginPath();
        pen.ellipse(s + side * a * 0.38, n - a * 0.15, a * 0.16, a * 0.26, 0, 0, Math.PI * 2);
        pen.fill();
      }
      pen.beginPath();
      pen.ellipse(s, n + a * 0.45, a * 0.18, a * 0.24, 0, 0, Math.PI * 2);
      pen.fill();
    }
  } else if (mask === "m-panda") {
    pen.fillStyle = "#1a1d24";
    for (const side of [-1, 1]) {
      pen.beginPath();
      pen.arc(s + side * a * 0.78, n - a * 0.85, a * 0.34, 0, Math.PI * 2);
      pen.fill();
      pen.stroke();
    }
    u("#f7f7f5", 1.1);
    if (r) {
      pen.fillStyle = "#1a1d24";
      for (const side of [-1, 1]) {
        pen.beginPath();
        pen.ellipse(s + side * a * 0.4, n - a * 0.08, a * 0.25, a * 0.32, side * -0.5, 0, Math.PI * 2);
        pen.fill();
        pen.fillStyle = "#fff";
        pen.beginPath();
        pen.arc(s + side * a * 0.38, n - a * 0.12, a * 0.08, 0, Math.PI * 2);
        pen.fill();
        pen.fillStyle = "#1a1d24";
      }
      pen.beginPath();
      pen.ellipse(s, n + a * 0.32, a * 0.15, a * 0.1, 0, 0, Math.PI * 2);
      pen.fill();
      pen.lineWidth = a * 0.07;
      pen.beginPath();
      pen.arc(s - a * 0.12, n + a * 0.45, a * 0.12, 0, Math.PI * 0.9);
      pen.arc(s + a * 0.12, n + a * 0.45, a * 0.12, Math.PI * 0.1, Math.PI);
      pen.stroke();
    }
  } else if (mask === "m-squelette") {
    u(f("bone", "#f0ece0"), 1.08);
    if (r) {
      pen.fillStyle = f("socket", "#15171d");
      for (const side of [-1, 1]) {
        pen.beginPath();
        pen.ellipse(s + side * a * 0.38, n - a * 0.15, a * 0.26, a * 0.3, 0, 0, Math.PI * 2);
        pen.fill();
      }
      pen.beginPath();
      pen.moveTo(s, n + a * 0.1);
      pen.lineTo(s - a * 0.1, n + a * 0.3);
      pen.lineTo(s + a * 0.1, n + a * 0.3);
      pen.closePath();
      pen.fill();
      pen.lineWidth = Math.max(1, a * 0.05);
      pen.strokeRect(s - a * 0.45, n + a * 0.48, a * 0.9, a * 0.28);
      for (let i = 1; i < 5; i++) {
        pen.beginPath();
        pen.moveTo(s - a * 0.45 + i * a * 0.18, n + a * 0.48);
        pen.lineTo(s - a * 0.45 + i * a * 0.18, n + a * 0.76);
        pen.stroke();
      }
      const c = 0.5 + 0.5 * Math.sin(l / 250);
      pen.fillStyle = d.eye ? d.eye : `rgba(255,80,60,${c})`;
      for (const side of [-1, 1]) {
        pen.beginPath();
        pen.arc(s + side * a * 0.38, n - a * 0.12, a * 0.07, 0, Math.PI * 2);
        pen.fill();
      }
    } else {
      pen.lineWidth = Math.max(1, a * 0.06);
      pen.beginPath();
      pen.moveTo(s + a * 0.1, n - a * 1);
      pen.lineTo(s - a * 0.1, n - a * 0.55);
      pen.lineTo(s + a * 0.15, n - a * 0.3);
      pen.stroke();
    }
  } else if (mask === "m-catcheur") {
    u(f("base", "#7b3fd6"), 1.1);
    pen.fillStyle = f("trim", "#f2c14e");
    pen.beginPath();
    pen.moveTo(s, n - a * 1.05);
    pen.quadraticCurveTo(s + a * 0.25, n - a * 0.6, s, n - a * 0.3);
    pen.quadraticCurveTo(s - a * 0.25, n - a * 0.6, s, n - a * 1.05);
    pen.fill();
    if (r) {
      for (const side of [-1, 1]) {
        pen.fillStyle = f("trim", "#f2c14e");
        pen.beginPath();
        pen.moveTo(s + side * a * 0.12, n - a * 0.1);
        pen.quadraticCurveTo(s + side * a * 0.6, n - a * 0.7, s + side * a * 0.95, n - a * 0.35);
        pen.quadraticCurveTo(s + side * a * 0.75, n + a * 0.15, s + side * a * 0.12, n - a * 0.1);
        pen.fill();
        pen.stroke();
        pen.fillStyle = "#fff";
        pen.beginPath();
        pen.ellipse(s + side * a * 0.45, n - a * 0.2, a * 0.2, a * 0.13, side * -0.3, 0, Math.PI * 2);
        pen.fill();
        pen.stroke();
        pen.fillStyle = "#111";
        pen.beginPath();
        pen.arc(s + side * a * 0.45, n - a * 0.19, a * 0.07, 0, Math.PI * 2);
        pen.fill();
      }
      pen.fillStyle = f("mouth", "#c81e3a");
      pen.beginPath();
      pen.ellipse(s, n + a * 0.48, a * 0.3, a * 0.16, 0, 0, Math.PI * 2);
      pen.fill();
      pen.stroke();
    } else {
      pen.strokeStyle = f("trim", "#f2c14e");
      pen.lineWidth = a * 0.07;
      for (let i = 0; i < 4; i++) {
        const y = n - a * 0.3 + i * a * 0.22;
        pen.beginPath();
        pen.moveTo(s - a * 0.18, y);
        pen.lineTo(s + a * 0.18, y + a * 0.11);
        pen.moveTo(s + a * 0.18, y);
        pen.lineTo(s - a * 0.18, y + a * 0.11);
        pen.stroke();
      }
    }
  } else if (mask === "m-alien") {
    pen.fillStyle = "#7dff6a";
    pen.beginPath();
    pen.ellipse(s, n - a * 0.2, a * 1.05, a * 1.3, 0, 0, Math.PI * 2);
    pen.fill();
    pen.stroke();
    if (r) {
      pen.fillStyle = "#0b0f14";
      for (const side of [-1, 1]) {
        pen.save();
        pen.translate(s + side * a * 0.42, n - a * 0.15);
        pen.rotate(side * 0.5);
        pen.beginPath();
        pen.ellipse(0, 0, a * 0.42, a * 0.2, 0, 0, Math.PI * 2);
        pen.fill();
        pen.fillStyle = "rgba(255,255,255,0.7)";
        pen.beginPath();
        pen.arc(-side * a * 0.12, -a * 0.05, a * 0.06, 0, Math.PI * 2);
        pen.fill();
        pen.restore();
        pen.fillStyle = "#0b0f14";
      }
      pen.lineWidth = a * 0.06;
      pen.beginPath();
      pen.moveTo(s - a * 0.15, n + a * 0.6);
      pen.lineTo(s + a * 0.15, n + a * 0.6);
      pen.stroke();
    }
  } else if (mask === "m-ninja") {
    u("#15171d", 1.08);
    if (!r) {
      const gradient = pen.createLinearGradient(s - a, n - a, s + a, n + a);
      gradient.addColorStop(0, "#55647d");
      gradient.addColorStop(0.55, "#252938");
      gradient.addColorStop(1, "#10121b");
      u(gradient, 1.08);
      pen.strokeStyle = "#687389";
      pen.lineWidth = a * 0.045;
      pen.beginPath();
      pen.arc(s, n, 0.84 * a, 0.14, 2.4);
      pen.stroke();
    }
    if (r) {
      pen.fillStyle = "#e9d9c3";
      pen.beginPath();
      if (pen.roundRect) {
        pen.roundRect(s - a * 0.85, n - a * 0.32, a * 1.7, a * 0.36, a * 0.15);
      } else {
        pen.rect(s - a * 0.85, n - a * 0.32, a * 1.7, a * 0.36);
      }
      pen.fill();
      pen.fillStyle = "#111";
      for (const side of [-1, 1]) {
        pen.beginPath();
        pen.ellipse(s + side * a * 0.36, n - a * 0.14, a * 0.12, a * 0.07, side * -0.2, 0, Math.PI * 2);
        pen.fill();
      }
      pen.strokeStyle = "#111";
      pen.lineWidth = a * 0.08;
      for (const side of [-1, 1]) {
        pen.beginPath();
        pen.moveTo(s + side * a * 0.18, n - a * 0.32);
        pen.lineTo(s + side * a * 0.55, n - a * 0.4);
        pen.stroke();
      }
    }
    pen.strokeStyle = "#c81e3a";
    pen.lineWidth = a * 0.18;
    pen.beginPath();
    pen.moveTo(s - a * 1, n - a * 0.55);
    pen.lineTo(s + a * 1, n - a * 0.55);
    pen.stroke();
    for (const c of [0, 1]) {
      pen.beginPath();
      pen.moveTo(s + a * 0.95, n - a * 0.55);
      pen.quadraticCurveTo(
        s + a * 1.4,
        n - a * 0.4 + c * a * 0.2,
        s + a * 1.6 + Math.sin(l / 200 + c) * a * 0.1,
        n - a * 0.1 + c * a * 0.3,
      );
      pen.stroke();
    }
  } else if (mask === "m-loup") {
    pen.fillStyle = "#7a818c";
    for (const side of [-1, 1]) {
      pen.beginPath();
      pen.moveTo(s + side * a * 0.35, n - a * 0.75);
      pen.lineTo(s + side * a * 0.85, n - a * 1.5);
      pen.lineTo(s + side * a * 0.95, n - a * 0.45);
      pen.closePath();
      pen.fill();
      pen.stroke();
    }
    u("#8a919c", 1.08);
    if (r) {
      pen.fillStyle = "#e8e2d6";
      pen.beginPath();
      pen.moveTo(s - a * 0.55, n + a * 0.05);
      pen.quadraticCurveTo(s, n - a * 0.35, s + a * 0.55, n + a * 0.05);
      pen.quadraticCurveTo(s + a * 0.35, n + a * 0.85, s, n + a * 0.9);
      pen.quadraticCurveTo(s - a * 0.35, n + a * 0.85, s - a * 0.55, n + a * 0.05);
      pen.fill();
      pen.stroke();
      pen.fillStyle = "#111";
      pen.beginPath();
      pen.ellipse(s, n + a * 0.32, a * 0.16, a * 0.1, 0, 0, Math.PI * 2);
      pen.fill();
      for (const side of [-1, 1]) {
        pen.fillStyle = "#ffd23f";
        pen.beginPath();
        pen.ellipse(s + side * a * 0.38, n - a * 0.28, a * 0.14, a * 0.09, side * 0.4, 0, Math.PI * 2);
        pen.fill();
        pen.stroke();
        pen.fillStyle = "#111";
        pen.beginPath();
        pen.arc(s + side * a * 0.38, n - a * 0.28, a * 0.05, 0, Math.PI * 2);
        pen.fill();
      }
    }
  } else if (mask === "m-chat") {
    pen.fillStyle = "#f2a33a";
    for (const side of [-1, 1]) {
      pen.beginPath();
      pen.moveTo(s + side * a * 0.3, n - a * 0.8);
      pen.lineTo(s + side * a * 0.8, n - a * 1.35);
      pen.lineTo(s + side * a * 0.92, n - a * 0.5);
      pen.closePath();
      pen.fill();
      pen.stroke();
      pen.fillStyle = "#ffb3c8";
      pen.beginPath();
      pen.moveTo(s + side * a * 0.45, n - a * 0.8);
      pen.lineTo(s + side * a * 0.76, n - a * 1.15);
      pen.lineTo(s + side * a * 0.82, n - a * 0.65);
      pen.closePath();
      pen.fill();
      pen.fillStyle = "#f2a33a";
    }
    u("#f2a33a", 1.08);
    pen.strokeStyle = "#c47a1a";
    pen.lineWidth = a * 0.1;
    for (const c of [-0.3, 0, 0.3]) {
      pen.beginPath();
      pen.moveTo(s + c * a, n - a * 1.02);
      pen.lineTo(s + c * a * 0.8, n - a * 0.7);
      pen.stroke();
    }
    pen.strokeStyle = COLORS.ink;
    if (r) {
      for (const side of [-1, 1]) {
        pen.fillStyle = "#7dd36a";
        pen.beginPath();
        pen.ellipse(s + side * a * 0.36, n - a * 0.12, a * 0.15, a * 0.12, 0, 0, Math.PI * 2);
        pen.fill();
        pen.stroke();
        pen.fillStyle = "#111";
        pen.beginPath();
        pen.ellipse(s + side * a * 0.36, n - a * 0.12, a * 0.04, a * 0.1, 0, 0, Math.PI * 2);
        pen.fill();
      }
      pen.fillStyle = "#ff8fbf";
      pen.beginPath();
      pen.moveTo(s - a * 0.08, n + a * 0.15);
      pen.lineTo(s + a * 0.08, n + a * 0.15);
      pen.lineTo(s, n + a * 0.25);
      pen.closePath();
      pen.fill();
      pen.lineWidth = Math.max(1, a * 0.04);
      for (const side of [-1, 1])
        for (const h of [-0.08, 0.06]) {
          pen.beginPath();
          pen.moveTo(s + side * a * 0.25, n + a * (0.28 + h));
          pen.lineTo(s + side * a * 0.85, n + a * (0.22 + h * 2.5));
          pen.stroke();
        }
    }
  } else if (mask === "m-pirate") {
    if (r) {
      pen.strokeStyle = "#111";
      pen.lineWidth = a * 0.07;
      pen.beginPath();
      pen.moveTo(s - a * 0.95, n - a * 0.45);
      pen.lineTo(s + a * 0.95, n + a * 0.05);
      pen.stroke();
      pen.fillStyle = "#111";
      pen.beginPath();
      pen.ellipse(s + a * 0.36, n - a * 0.12, a * 0.2, a * 0.17, 0, 0, Math.PI * 2);
      pen.fill();
    }
    pen.fillStyle = "#c81e3a";
    pen.beginPath();
    pen.arc(s, n - a * 0.08, a * 1.06, Math.PI * 1.02, Math.PI * 1.98);
    pen.closePath();
    pen.fill();
    pen.strokeStyle = COLORS.ink;
    pen.lineWidth = Math.max(1.5, a * 0.1);
    pen.stroke();
    pen.fillStyle = "#f4f4f0";
    for (let i = 0; i < 5; i++) {
      pen.beginPath();
      pen.arc(s - a * 0.6 + i * a * 0.3, n - a * 0.55 - Math.sin(i) * a * 0.1, a * 0.06, 0, Math.PI * 2);
      pen.fill();
    }
    pen.fillStyle = "#c81e3a";
    pen.beginPath();
    pen.moveTo(s - a * 0.95, n - a * 0.2);
    pen.lineTo(s - a * 1.45, n + a * 0.2 + Math.sin(l / 250) * a * 0.05);
    pen.lineTo(s - a * 1.15, n + a * 0.35);
    pen.closePath();
    pen.fill();
    pen.stroke();
  } else if (mask === "m-oni") {
    pen.fillStyle = "#f2e6c8";
    for (const side of [-1, 1]) {
      pen.beginPath();
      pen.moveTo(s + side * a * 0.35, n - a * 0.85);
      pen.quadraticCurveTo(s + side * a * 0.75, n - a * 1.35, s + side * a * 0.55, n - a * 1.7);
      pen.quadraticCurveTo(s + side * a * 0.9, n - a * 1.2, s + side * a * 0.7, n - a * 0.7);
      pen.closePath();
      pen.fill();
      pen.stroke();
    }
    u("#c81e3a", 1.1);
    if (r) {
      pen.fillStyle = "#111";
      for (const side of [-1, 1]) {
        pen.beginPath();
        pen.moveTo(s + side * a * 0.15, n - a * 0.35);
        pen.lineTo(s + side * a * 0.65, n - a * 0.2);
        pen.lineTo(s + side * a * 0.25, n - a * 0.05);
        pen.closePath();
        pen.fill();
      }
      pen.fillStyle = "#ffd23f";
      for (const side of [-1, 1]) {
        pen.beginPath();
        pen.arc(s + side * a * 0.36, n - a * 0.18, a * 0.06, 0, Math.PI * 2);
        pen.fill();
      }
      pen.fillStyle = "#5a0a14";
      pen.beginPath();
      pen.ellipse(s, n + a * 0.45, a * 0.5, a * 0.25, 0, 0, Math.PI);
      pen.fill();
      pen.stroke();
      pen.fillStyle = "#f2e6c8";
      for (const side of [-1, 1]) {
        pen.beginPath();
        pen.moveTo(s + side * a * 0.35, n + a * 0.45);
        pen.lineTo(s + side * a * 0.25, n + a * 0.75);
        pen.lineTo(s + side * a * 0.15, n + a * 0.45);
        pen.fill();
      }
    } else {
      pen.fillStyle = "#111";
      pen.beginPath();
      pen.moveTo(s - a * 0.5, n - a * 0.9);
      pen.quadraticCurveTo(s, n - a * 1.4, s + a * 0.5, n - a * 0.9);
      pen.fill();
    }
  } else if (mask === "m-clown") {
    pen.fillStyle = "#ff6a1a";
    for (const side of [-1, 1])
      for (let i = 0; i < 3; i++) {
        pen.beginPath();
        pen.arc(s + side * a * (0.85 + i * 0.12), n - a * 0.5 + i * a * 0.25, a * 0.32, 0, Math.PI * 2);
        pen.fill();
      }
    u("#f7f7f5", 1.06);
    if (r) {
      for (const side of [-1, 1]) {
        pen.strokeStyle = "#2e6be0";
        pen.lineWidth = a * 0.07;
        pen.beginPath();
        pen.moveTo(s + side * a * 0.36, n - a * 0.45);
        pen.lineTo(s + side * a * 0.36, n + a * 0.05);
        pen.stroke();
        pen.fillStyle = "#111";
        pen.beginPath();
        pen.arc(s + side * a * 0.36, n - a * 0.18, a * 0.07, 0, Math.PI * 2);
        pen.fill();
      }
      pen.fillStyle = "#d6322a";
      pen.beginPath();
      pen.arc(s, n + a * 0.08, a * 0.17, 0, Math.PI * 2);
      pen.fill();
      pen.strokeStyle = COLORS.ink;
      pen.lineWidth = Math.max(1, a * 0.05);
      pen.stroke();
      pen.strokeStyle = "#d6322a";
      pen.lineWidth = a * 0.12;
      pen.beginPath();
      pen.arc(s, n + a * 0.25, a * 0.42, 0.15 * Math.PI, 0.85 * Math.PI);
      pen.stroke();
    }
  } else if (mask === "m-cyber") {
    for (const side of [-1, 1]) {
      pen.fillStyle = "#ff2bd6";
      pen.beginPath();
      if (pen.roundRect) {
        pen.roundRect(s + side * a * 1.02 - a * 0.14, n - a * 0.38, a * 0.28, a * 0.7, a * 0.08);
      } else {
        pen.rect(s + side * a * 1.02 - a * 0.14, n - a * 0.38, a * 0.28, a * 0.7);
      }
      pen.fill();
      pen.stroke();
    }
    pen.strokeStyle = COLORS.ink;
    pen.beginPath();
    pen.moveTo(s - a * 0.5, n - a * 0.95);
    pen.lineTo(s - a * 0.75, n - a * 1.55);
    pen.stroke();
    pen.fillStyle = "#00f0ff";
    pen.shadowColor = "#00f0ff";
    pen.shadowBlur = a * 0.6;
    pen.beginPath();
    pen.arc(s - a * 0.75, n - a * 1.6, a * 0.1, 0, Math.PI * 2);
    pen.fill();
    pen.shadowBlur = 0;
    u("#141626", 1.1);
    if (r) {
      pen.fillStyle = "#00f0ff";
      pen.shadowColor = "#00f0ff";
      pen.shadowBlur = a * (0.7 + 0.3 * Math.sin(l / 180));
      pen.beginPath();
      if (pen.roundRect) {
        pen.roundRect(s - a * 0.9, n - a * 0.5, a * 1.8, a * 0.42, a * 0.18);
      } else {
        pen.rect(s - a * 0.9, n - a * 0.5, a * 1.8, a * 0.42);
      }
      pen.fill();
      pen.shadowBlur = 0;
      const c = s + Math.sin(l / 260) * a * 0.65;
      pen.fillStyle = "rgba(255,255,255,0.9)";
      pen.fillRect(c - a * 0.08, n - a * 0.46, a * 0.16, a * 0.34);
      pen.strokeStyle = "#ff2bd6";
      pen.lineWidth = a * 0.07;
      for (let h = -1; h <= 1; h++) {
        pen.beginPath();
        pen.moveTo(s - a * 0.35, n + a * (0.35 + h * 0.14));
        pen.lineTo(s + a * 0.35, n + a * (0.35 + h * 0.14));
        pen.stroke();
      }
    } else {
      pen.strokeStyle = "#00f0ff";
      pen.shadowColor = "#00f0ff";
      pen.shadowBlur = a * 0.6;
      pen.lineWidth = a * 0.1;
      pen.beginPath();
      pen.arc(s, n, a * 0.75, Math.PI * 0.15, Math.PI * 0.85);
      pen.stroke();
      pen.strokeStyle = "#ff2bd6";
      pen.shadowColor = "#ff2bd6";
      pen.beginPath();
      pen.moveTo(s, n - a * 1);
      pen.lineTo(s, n - a * 0.2);
      pen.stroke();
    }
  } else if (mask === "m-carton") {
    pen.fillStyle = "#b08a52";
    for (const side of [-1, 1]) {
      pen.beginPath();
      pen.moveTo(s + side * a * 0.05, n - a * 1.15);
      pen.lineTo(s + side * a * 1.15, n - a * 1.15);
      pen.lineTo(s + side * a * 1.4, n - a * 1.5);
      pen.lineTo(s + side * a * 0.3, n - a * 1.45);
      pen.closePath();
      pen.fill();
      pen.stroke();
    }
    pen.fillStyle = "#c8a165";
    pen.beginPath();
    if (pen.roundRect) {
      pen.roundRect(s - a * 1.15, n - a * 1.15, a * 2.3, a * 2.3, a * 0.1);
    } else {
      pen.rect(s - a * 1.15, n - a * 1.15, a * 2.3, a * 2.3);
    }
    pen.fill();
    pen.stroke();
    pen.fillStyle = "rgba(245,232,185,0.9)";
    pen.fillRect(s - a * 0.2, n - a * 1.15, a * 0.4, a * 0.75);
    if (r) {
      pen.fillStyle = "#2a1d10";
      for (const side of [-1, 1]) {
        pen.beginPath();
        pen.ellipse(s + side * a * 0.42, n - a * 0.1, a * 0.2, a * 0.16, 0, 0, Math.PI * 2);
        pen.fill();
      }
      pen.strokeStyle = "#2a1d10";
      pen.lineWidth = a * 0.12;
      pen.beginPath();
      pen.arc(s, n + a * 0.25, a * 0.42, 0.2 * Math.PI, 0.8 * Math.PI);
      pen.stroke();
      pen.strokeStyle = "rgba(0,0,0,0.2)";
      pen.lineWidth = a * 0.05;
      pen.beginPath();
      pen.moveTo(s - a * 0.9, n + a * 0.85);
      pen.lineTo(s - a * 0.5, n + a * 0.6);
      pen.stroke();
    } else {
      pen.fillStyle = "#2f8f3a";
      pen.font = `700 ${Math.round(a * 0.9)}px sans-serif`;
      pen.textAlign = "center";
      pen.textBaseline = "middle";
      pen.fillText("\uE121", s, n + a * 0.25);
    }
  } else if (mask === "m-ours-polaire" || mask === "m-doc-polaire") {
    const color = "#f4f7fb";
    const color2 = "#f6c8d0";
    for (const side of [-1, 1]) {
      pen.fillStyle = color;
      pen.beginPath();
      pen.arc(s + side * a * 0.78, n - a * 0.82, a * 0.36, 0, Math.PI * 2);
      pen.fill();
      pen.stroke();
      pen.fillStyle = color2;
      pen.beginPath();
      pen.arc(s + side * a * 0.78, n - a * 0.8, a * 0.18, 0, Math.PI * 2);
      pen.fill();
    }
    {
      const gradient = pen.createRadialGradient(s - a * 0.35, n - a * 0.4, a * 0.1, s, n, a * 1.15);
      gradient.addColorStop(0, "#ffffff");
      gradient.addColorStop(0.8, color);
      gradient.addColorStop(1, "#c9d6e6");
      pen.fillStyle = gradient;
      pen.beginPath();
      pen.arc(s, n, a * 1.1, 0, Math.PI * 2);
      pen.fill();
      pen.stroke();
    }
    if (r) {
      pen.fillStyle = "#ffffff";
      pen.beginPath();
      pen.ellipse(s, n + a * 0.38, a * 0.55, a * 0.4, 0, 0, Math.PI * 2);
      pen.fill();
      pen.lineWidth = Math.max(1, a * 0.06);
      pen.stroke();
      pen.lineWidth = Math.max(1.5, a * 0.1);
      pen.fillStyle = "#15171d";
      for (const side of [-1, 1]) {
        pen.beginPath();
        pen.arc(s + side * a * 0.4, n - a * 0.18, a * 0.12, 0, Math.PI * 2);
        pen.fill();
        pen.fillStyle = "#ffffff";
        pen.beginPath();
        pen.arc(s + side * a * 0.4 - a * 0.04, n - a * 0.22, a * 0.04, 0, Math.PI * 2);
        pen.fill();
        pen.fillStyle = "#15171d";
      }
      if (mask === "m-doc-polaire") {
        pen.fillStyle = "#8fd0ea";
        pen.beginPath();
        if (pen.roundRect) {
          pen.roundRect(s - a * 0.72, n + a * 0.08, a * 1.44, a * 0.78, a * 0.2);
        } else {
          pen.rect(s - a * 0.72, n + a * 0.08, a * 1.44, a * 0.78);
        }
        pen.fill();
        pen.lineWidth = Math.max(1, a * 0.06);
        pen.stroke();
        pen.strokeStyle = "rgba(30,90,120,0.45)";
        for (const y of [0.3, 0.48, 0.66]) SWB.engine.line(pen, s - a * 0.62, n + a * y, s + a * 0.62, n + a * y);
        pen.strokeStyle = "#e8f2f7";
        pen.lineWidth = Math.max(1, a * 0.06);
        for (const side of [-1, 1]) {
          pen.beginPath();
          pen.moveTo(s + side * a * 0.72, n + a * 0.2);
          pen.quadraticCurveTo(s + side * a * 1.05, n, s + side * a * 0.98, n - a * 0.3);
          pen.stroke();
        }
        pen.strokeStyle = COLORS.ink;
        pen.lineWidth = Math.max(1.5, a * 0.1);
        pen.fillStyle = "#2a2d36";
        pen.fillRect(s - a * 1.08, n - a * 0.68, a * 2.16, a * 0.14);
        const g = 0.5 + 0.5 * Math.sin(l / 500);
        const gradient = pen.createRadialGradient(s - a * 0.08, n - a * 0.68, a * 0.02, s, n - a * 0.62, a * 0.36);
        gradient.addColorStop(0, "#ffffff");
        gradient.addColorStop(0.5, "#cfe7f5");
        gradient.addColorStop(1, "#7fa3bd");
        pen.fillStyle = gradient;
        pen.beginPath();
        pen.arc(s, n - a * 0.62, a * 0.34, 0, Math.PI * 2);
        pen.fill();
        pen.stroke();
        pen.fillStyle = "#15171d";
        pen.beginPath();
        pen.arc(s, n - a * 0.62, a * 0.07, 0, Math.PI * 2);
        pen.fill();
        pen.save();
        pen.globalAlpha = 0.5 * g;
        pen.fillStyle = "#ffffff";
        pen.beginPath();
        pen.ellipse(s - a * 0.12, n - a * 0.74, a * 0.1, a * 0.05, -0.5, 0, Math.PI * 2);
        pen.fill();
        pen.restore();
      } else {
        pen.fillStyle = "#15171d";
        pen.beginPath();
        pen.ellipse(s, n + a * 0.2, a * 0.2, a * 0.13, 0, 0, Math.PI * 2);
        pen.fill();
        pen.lineWidth = Math.max(1, a * 0.06);
        pen.beginPath();
        pen.moveTo(s, n + a * 0.3);
        pen.lineTo(s, n + a * 0.48);
        pen.arc(s - a * 0.14, n + a * 0.48, a * 0.14, 0, Math.PI * 0.9);
        pen.moveTo(s, n + a * 0.48);
        pen.arc(s + a * 0.14, n + a * 0.48, a * 0.14, Math.PI, Math.PI * 0.1, true);
        pen.stroke();
        pen.fillStyle = "rgba(255,150,170,0.35)";
        for (const side of [-1, 1]) {
          pen.beginPath();
          pen.arc(s + side * a * 0.68, n + a * 0.25, a * 0.15, 0, Math.PI * 2);
          pen.fill();
        }
      }
    } else {
      if (mask === "m-doc-polaire") {
        pen.fillStyle = "#2a2d36";
        pen.fillRect(s - a * 1.08, n - a * 0.68, a * 2.16, a * 0.14);
        pen.strokeStyle = "#e8f2f7";
        pen.lineWidth = Math.max(1, a * 0.06);
        SWB.engine.line(pen, s - a * 1, n + a * 0.25, s + a * 1, n + a * 0.25);
      }
    }
  } else if (mask === "m-renne") {
    const color = "#9a6234";
    for (const side of [-1, 1]) {
      pen.save();
      pen.strokeStyle = "#5a3a1e";
      pen.lineWidth = a * 0.2;
      pen.lineCap = "round";
      const x = s + side * a * 0.5;
      const y2 = n - a * 0.9;
      pen.beginPath();
      pen.moveTo(x, y2);
      pen.quadraticCurveTo(x + side * a * 0.2, y2 - a * 0.9, x + side * a * 0.85, y2 - a * 1.5);
      pen.stroke();
      pen.lineWidth = a * 0.15;
      for (const [y, v, A] of [
        [0.35, 0.55, -0.15],
        [0.6, -0.1, -0.6],
        [0.8, 0.6, -0.25],
      ]) {
        const lerp2 = lerp(x, x + side * a * 0.85, y);
        const lerp3 = lerp(y2, y2 - a * 1.5, y);
        SWB.engine.line(pen, lerp2, lerp3, lerp2 + side * v * a, lerp3 + A * a);
      }
      pen.restore();
    }
    for (const side of [-1, 1]) {
      pen.fillStyle = color;
      pen.save();
      pen.translate(s + side * a * 1, n - a * 0.45);
      pen.rotate(side * 0.9);
      pen.beginPath();
      pen.ellipse(0, 0, a * 0.42, a * 0.18, 0, 0, Math.PI * 2);
      pen.fill();
      pen.stroke();
      pen.restore();
    }
    u(color, 1.08);
    if (r) {
      pen.fillStyle = "#e8c9a0";
      pen.beginPath();
      pen.ellipse(s, n + a * 0.42, a * 0.6, a * 0.45, 0, 0, Math.PI * 2);
      pen.fill();
      pen.lineWidth = Math.max(1, a * 0.06);
      pen.stroke();
      pen.lineWidth = Math.max(1.5, a * 0.1);
      for (const side of [-1, 1]) p(s + side * a * 0.4, n - a * 0.2, a * 0.17);
      const h = 0.5 + 0.5 * Math.sin(l / 260);
      pen.save();
      pen.shadowColor = "#ff2d3d";
      pen.shadowBlur = a * (0.6 + 0.8 * h);
      const gradient = pen.createRadialGradient(s - a * 0.08, n + a * 0.22, a * 0.03, s, n + a * 0.3, a * 0.3);
      gradient.addColorStop(0, "#ffb3b3");
      gradient.addColorStop(0.45, "#ff2d3d");
      gradient.addColorStop(1, "#a80d18");
      pen.fillStyle = gradient;
      pen.beginPath();
      pen.arc(s, n + a * 0.3, a * 0.27, 0, Math.PI * 2);
      pen.fill();
      pen.restore();
      pen.lineWidth = Math.max(1, a * 0.06);
      pen.beginPath();
      pen.arc(s, n + a * 0.3, a * 0.27, 0, Math.PI * 2);
      pen.stroke();
      pen.beginPath();
      pen.arc(s, n + a * 0.62, a * 0.2, 0.15 * Math.PI, 0.85 * Math.PI);
      pen.stroke();
    }
  } else if (mask === "m-pn-enerve") {
    {
      const gradient = pen.createRadialGradient(s - a * 0.3, n - a * 0.3, a * 0.1, s, n, a * 1.1);
      gradient.addColorStop(0, "#ffd5c2");
      gradient.addColorStop(1, "#f0a58f");
      pen.fillStyle = gradient;
      pen.beginPath();
      pen.arc(s, n, a * 1.06, 0, Math.PI * 2);
      pen.fill();
      pen.stroke();
    }
    const color = "#f7f7f2";
    const h = Math.sin(l / 45) * a * 0.02;
    if (r) {
      pen.fillStyle = color;
      pen.beginPath();
      pen.moveTo(s - a * 1, n - a * 0.05);
      pen.quadraticCurveTo(s - a * 1.1, n + a * 1.05, s - a * 0.4, n + a * 1.6);
      pen.quadraticCurveTo(s, n + a * 1.45, s, n + a * 1.75);
      pen.quadraticCurveTo(s, n + a * 1.45, s + a * 0.4, n + a * 1.6);
      pen.quadraticCurveTo(s + a * 1.1, n + a * 1.05, s + a * 1, n - a * 0.05);
      pen.quadraticCurveTo(s + a * 0.55, n + a * 0.7, s, n + a * 0.6);
      pen.quadraticCurveTo(s - a * 0.55, n + a * 0.7, s - a * 1, n - a * 0.05);
      pen.closePath();
      pen.fill();
      pen.stroke();
      pen.fillStyle = "#6a1a10";
      pen.beginPath();
      pen.ellipse(s + h, n + a * 0.7, a * 0.24, a * 0.12, 0, 0, Math.PI * 2);
      pen.fill();
      pen.fillStyle = "#ffffff";
      pen.fillRect(s - a * 0.16 + h, n + a * 0.62, a * 0.32, a * 0.05);
      pen.fillStyle = color;
      pen.lineWidth = Math.max(1.2, a * 0.07);
      for (const side of [-1, 1]) {
        pen.beginPath();
        pen.ellipse(s + side * a * 0.3, n + a * 0.42, a * 0.34, a * 0.14, side * 0.35, 0, Math.PI * 2);
        pen.fill();
        pen.stroke();
      }
      pen.fillStyle = "rgba(230,40,30,0.45)";
      for (const side of [-1, 1]) {
        pen.beginPath();
        pen.arc(s + side * a * 0.62, n + a * 0.12, a * 0.2, 0, Math.PI * 2);
        pen.fill();
      }
      pen.fillStyle = "#e8503a";
      pen.beginPath();
      pen.arc(s, n + a * 0.22, a * 0.17, 0, Math.PI * 2);
      pen.fill();
      pen.lineWidth = Math.max(1, a * 0.05);
      pen.stroke();
      for (const side of [-1, 1]) {
        pen.fillStyle = "#ffffff";
        pen.beginPath();
        pen.ellipse(s + side * a * 0.38, n - a * 0.12, a * 0.15, a * 0.1, 0, 0, Math.PI * 2);
        pen.fill();
        pen.stroke();
        pen.fillStyle = "#8a0f0f";
        pen.beginPath();
        pen.arc(s + side * a * 0.36, n - a * 0.1, a * 0.06, 0, Math.PI * 2);
        pen.fill();
        pen.fillStyle = color;
        pen.strokeStyle = COLORS.ink;
        pen.lineWidth = Math.max(1, a * 0.06);
        pen.beginPath();
        pen.moveTo(s + side * a * 0.1, n - a * 0.22);
        pen.lineTo(s + side * a * 0.72, n - a * 0.5);
        pen.lineTo(s + side * a * 0.68, n - a * 0.3);
        pen.closePath();
        pen.fill();
        pen.stroke();
      }
      pen.save();
      pen.globalAlpha = 0.55;
      pen.fillStyle = "#d8dde6";
      for (const side of [-1, 1]) {
        const b = (l / 700 + (side > 0 ? 0.5 : 0)) % 1;
        pen.beginPath();
        pen.arc(s + side * a * (1.1 + b * 0.4), n - a * (0.2 + b * 0.9), a * (0.12 + b * 0.18), 0, Math.PI * 2);
        pen.fill();
      }
      pen.restore();
      pen.strokeStyle = COLORS.ink;
      pen.lineWidth = Math.max(1.5, a * 0.1);
    } else {
      pen.fillStyle = color;
      pen.beginPath();
      pen.arc(s, n + a * 0.55, a * 0.95, 0.1 * Math.PI, 0.9 * Math.PI);
      pen.fill();
      pen.stroke();
    }
    {
      const g = Math.sin(l / 320) * 0.12;
      const x = s - a * 1.15 + g * a;
      const y = n - a * 1.55;
      pen.fillStyle = "#c81e3a";
      pen.beginPath();
      pen.moveTo(s - a * 0.98, n - a * 0.5);
      pen.quadraticCurveTo(s - a * 0.7, n - a * 1.75, s + a * 0.2, n - a * 1.62);
      pen.quadraticCurveTo(s - a * 0.35, n - a * 1.7, x, y + a * 0.55);
      pen.quadraticCurveTo(s + a * 0.3, n - a * 1.2, s + a * 0.98, n - a * 0.5);
      pen.closePath();
      pen.fill();
      pen.stroke();
      pen.fillStyle = color;
      pen.beginPath();
      pen.arc(x, y + a * 0.55, a * 0.28, 0, Math.PI * 2);
      pen.fill();
      pen.stroke();
      pen.beginPath();
      if (pen.roundRect) {
        pen.roundRect(s - a * 1.1, n - a * 0.8, a * 2.2, a * 0.42, a * 0.2);
      } else {
        pen.rect(s - a * 1.1, n - a * 0.8, a * 2.2, a * 0.42);
      }
      pen.fill();
      pen.stroke();
    }
  } else if (mask === "m-obs-rictus") {
    const c = 0.5 + 0.5 * Math.sin(l / 300);
    const h = Math.PI;
    const g = (y) => {
      pen.save();
      pen.globalAlpha = 0.9;
      for (let i = 0; i < 4; i++) {
        const A = l / 900 + (i * h) / 2;
        const S = Math.cos(A) * a * 1.55;
        const P = Math.sin(A) * a * 0.5 - a * 0.2;
        const x = a * (0.13 + 0.04 * (i % 2));
        if (Math.sin(A) > 0 === y) {
          pen.save();
          pen.translate(s + S, n + P);
          pen.rotate(A * 2);
          pen.fillStyle = i % 2 ? "#6a2fc0" : "#2a0b55";
          pen.shadowColor = "#b06bff";
          pen.shadowBlur = a * 0.4;
          pen.beginPath();
          pen.moveTo(0, -x * 1.4);
          pen.lineTo(x * 0.7, 0);
          pen.lineTo(0, x * 1.4);
          pen.lineTo(-x * 0.7, 0);
          pen.closePath();
          pen.fill();
          pen.restore();
        }
      }
      pen.restore();
    };
    g(false);
    const list = [
      [0, -1.12],
      [0.62, -0.92],
      [1.05, -0.35],
      [1, 0.35],
      [0.62, 0.92],
      [0, 1.1],
      [-0.62, 0.92],
      [-1, 0.35],
      [-1.05, -0.35],
      [-0.62, -0.92],
    ];
    pen.beginPath();
    list.forEach(([y, v], index) => (index ? pen.lineTo(s + y * a, n + v * a) : pen.moveTo(s + y * a, n + v * a)));
    pen.closePath();
    {
      const gradient = pen.createLinearGradient(s - a, n - a, s + a, n + a);
      gradient.addColorStop(0, "#3b1a6e");
      gradient.addColorStop(0.45, "#14062a");
      gradient.addColorStop(1, "#07020f");
      pen.fillStyle = gradient;
    }
    pen.fill();
    pen.stroke();
    pen.save();
    pen.clip();
    for (let i = 0; i < list.length; i++) {
      const v = list[i];
      const A = list[(i + 1) % list.length];
      pen.fillStyle =
        i % 3 === 0 ? "rgba(190,140,255,0.16)" : i % 3 === 1 ? "rgba(0,0,0,0.25)" : "rgba(120,60,220,0.10)";
      pen.beginPath();
      pen.moveTo(s, n - a * 0.05);
      pen.lineTo(s + v[0] * a, n + v[1] * a);
      pen.lineTo(s + A[0] * a, n + A[1] * a);
      pen.closePath();
      pen.fill();
    }
    pen.strokeStyle = "rgba(200,160,255,0.22)";
    pen.lineWidth = Math.max(0.6, a * 0.025);
    for (const [y, v] of list) {
      pen.beginPath();
      pen.moveTo(s, n - a * 0.05);
      pen.lineTo(s + y * a, n + v * a);
      pen.stroke();
    }
    pen.shadowColor = "#c27bff";
    pen.shadowBlur = a * (0.3 + 0.5 * c);
    pen.strokeStyle = `rgba(200,120,255,${0.55 + 0.4 * c})`;
    pen.lineWidth = Math.max(1, a * 0.055);
    for (const y of [
      [
        [-0.95, -0.1],
        [-0.6, 0.05],
        [-0.55, 0.4],
        [-0.75, 0.7],
      ],
      [
        [0.3, -1.05],
        [0.2, -0.7],
        [0.42, -0.5],
      ],
      [
        [0.98, 0.25],
        [0.7, 0.38],
        [0.75, 0.72],
      ],
    ]) {
      pen.beginPath();
      y.forEach(([v, A], index) => (index ? pen.lineTo(s + v * a, n + A * a) : pen.moveTo(s + v * a, n + A * a)));
      pen.stroke();
    }
    pen.restore();
    pen.strokeStyle = "rgba(255,255,255,0.45)";
    pen.lineWidth = Math.max(1, a * 0.05);
    pen.beginPath();
    pen.moveTo(s - a * 0.62, n - a * 0.88);
    pen.lineTo(s - a * 0.98, n - a * 0.35);
    pen.stroke();
    if (r) {
      pen.save();
      pen.shadowColor = "#d08bff";
      pen.shadowBlur = a * (0.6 + 0.6 * c);
      pen.fillStyle = "#f0dcff";
      for (const side of [-1, 1]) {
        pen.beginPath();
        pen.moveTo(s + side * a * 0.15, n - a * 0.2);
        pen.lineTo(s + side * a * 0.62, n - a * 0.36);
        pen.lineTo(s + side * a * 0.55, n - a * 0.14);
        pen.closePath();
        pen.fill();
      }
      pen.fillStyle = "#05010c";
      pen.beginPath();
      pen.moveTo(s - a * 0.62, n + a * 0.22);
      pen.quadraticCurveTo(s, n + a * 0.78, s + a * 0.62, n + a * 0.22);
      pen.quadraticCurveTo(s, n + a * 0.5, s - a * 0.62, n + a * 0.22);
      pen.fill();
      pen.strokeStyle = `rgba(210,140,255,${0.6 + 0.35 * c})`;
      pen.lineWidth = Math.max(0.8, a * 0.035);
      for (let y = -3; y <= 3; y++) {
        const x = s + y * a * 0.15;
        const A = n + a * (0.36 + 0.13 * (1 - Math.abs(y) / 3.2));
        pen.beginPath();
        pen.moveTo(x, A - a * 0.08);
        pen.lineTo(x, A + a * 0.08);
        pen.stroke();
      }
      pen.restore();
    }
    g(true);
  } else if (mask === "m-hemo-sangsue") {
    const c = Math.pow(Math.max(0, Math.sin(l / 260)), 6);
    const h = Math.PI;
    {
      const gradient = pen.createRadialGradient(s - a * 0.35, n - a * 0.45, a * 0.1, s, n, a * 1.15);
      gradient.addColorStop(0, "#d01428");
      gradient.addColorStop(0.55, "#7a0010");
      gradient.addColorStop(1, "#2a0005");
      pen.fillStyle = gradient;
      pen.beginPath();
      pen.moveTo(s, n - a * 1.12);
      pen.bezierCurveTo(s + a * 0.9, n - a * 1.1, s + a * 1.12, n - a * 0.2, s + a * 0.95, n + a * 0.45);
      pen.bezierCurveTo(s + a * 0.75, n + a * 1, s + a * 0.3, n + a * 1.18, s, n + a * 1.18);
      pen.bezierCurveTo(s - a * 0.3, n + a * 1.18, s - a * 0.75, n + a * 1, s - a * 0.95, n + a * 0.45);
      pen.bezierCurveTo(s - a * 1.12, n - a * 0.2, s - a * 0.9, n - a * 1.1, s, n - a * 1.12);
      pen.closePath();
      pen.fill();
      pen.stroke();
    }
    pen.save();
    pen.clip();
    pen.strokeStyle = `rgba(255,60,70,${0.35 + 0.5 * c})`;
    pen.lineWidth = Math.max(0.8, a * (0.04 + 0.025 * c));
    pen.shadowColor = "#ff2030";
    pen.shadowBlur = a * 0.4 * c;
    for (const [g, b] of [
      [-1, 0],
      [1, 0.3],
      [-1, 0.7],
      [1, 1.1],
    ]) {
      pen.beginPath();
      pen.moveTo(s + g * a * 1, n - a * (0.6 - b * 0.5));
      pen.quadraticCurveTo(
        s + g * a * 0.6,
        n - a * (0.4 - b * 0.4),
        s + g * a * (0.45 + b * 0.1),
        n - a * (0.1 - b * 0.3),
      );
      pen.stroke();
    }
    pen.shadowBlur = 0;
    pen.fillStyle = "rgba(255,255,255,0.16)";
    pen.beginPath();
    pen.ellipse(s - a * 0.4, n - a * 0.6, a * 0.28, a * 0.13, -0.5, 0, h * 2);
    pen.fill();
    pen.restore();
    if (r) {
      pen.save();
      pen.shadowColor = "#ff1a2a";
      pen.shadowBlur = a * (0.5 + 0.6 * c);
      pen.fillStyle = "#ff3040";
      for (const side of [-1, 1]) {
        pen.beginPath();
        pen.ellipse(s + side * a * 0.38, n - a * 0.3, a * 0.2, a * 0.06, side * -0.25, 0, h * 2);
        pen.fill();
      }
      pen.restore();
      const x = s;
      const y2 = n + a * 0.45;
      const y = a * (0.36 + 0.03 * c);
      pen.fillStyle = "#4a0008";
      pen.beginPath();
      pen.arc(x, y2, y * 1.18, 0, h * 2);
      pen.fill();
      pen.stroke();
      pen.fillStyle = "#0a0002";
      pen.beginPath();
      pen.arc(x, y2, y, 0, h * 2);
      pen.fill();
      for (const [v, A, S, P] of [
        [0.92, 12, 0.2, 1],
        [0.64, 9, 0.18, -1],
        [0.38, 6, 0.16, 1],
      ]) {
        pen.fillStyle = v > 0.8 ? "#f2e6d6" : v > 0.5 ? "#e0cdb8" : "#c8a890";
        for (let i = 0; i < A; i++) {
          const k = (i / A) * h * 2 + (P * l) / 1800;
          const L = x + Math.cos(k) * y * v;
          const R = y2 + Math.sin(k) * y * v;
          const I = k + h;
          pen.beginPath();
          pen.moveTo(L + Math.cos(k + h / 2) * y * S * 0.4, R + Math.sin(k + h / 2) * y * S * 0.4);
          pen.lineTo(L + Math.cos(I) * y * S, R + Math.sin(I) * y * S);
          pen.lineTo(L + Math.cos(k - h / 2) * y * S * 0.4, R + Math.sin(k - h / 2) * y * S * 0.4);
          pen.closePath();
          pen.fill();
        }
      }
      pen.fillStyle = `rgba(255,40,50,${0.25 + 0.35 * c})`;
      pen.beginPath();
      pen.arc(x, y2, y * 0.16, 0, h * 2);
      pen.fill();
    }
    for (const [g, b] of [
      [-0.35, 0],
      [0.12, 0.45],
      [0.42, 0.8],
    ]) {
      const y = (l / 1400 + b) % 1;
      const v = s + g * a;
      const y2 = n + a * (1.05 - Math.abs(g) * 0.25);
      const y3 = y2 + y * y * a * 0.9;
      const P = y < 0.85 ? 1 : (1 - y) / 0.15;
      pen.fillStyle = `rgba(160,0,20,${P})`;
      pen.beginPath();
      pen.moveTo(v - a * 0.04, y2);
      pen.quadraticCurveTo(v, y3 - a * 0.1, v - a * 0.06, y3);
      pen.arc(v, y3, a * 0.06, h, 0, true);
      pen.quadraticCurveTo(v, y3 - a * 0.1, v + a * 0.04, y2);
      pen.fill();
    }
  } else if (mask === "m-h-demon") {
    const c = 0.5 + 0.5 * Math.sin(l / 280);
    for (const side of [-1, 1]) {
      pen.save();
      const gradient = pen.createLinearGradient(s + side * a * 0.5, n - a * 0.6, s + side * a * 1.7, n - a * 2.1);
      gradient.addColorStop(0, "#2a1838");
      gradient.addColorStop(1, "#0a0610");
      pen.fillStyle = gradient;
      pen.beginPath();
      pen.moveTo(s + side * a * 0.35, n - a * 0.8);
      pen.quadraticCurveTo(s + side * a * 1.6, n - a * 1, s + side * a * 1.45, n - a * 2.2);
      pen.quadraticCurveTo(s + side * a * 1.95, n - a * 1.4, s + side * a * 1.2, n - a * 0.45);
      pen.closePath();
      pen.fill();
      pen.stroke();
      pen.strokeStyle = `rgba(214,80,255,${0.35 + 0.4 * c})`;
      pen.lineWidth = Math.max(1, a * 0.05);
      for (const b of [0.3, 0.55, 0.78]) {
        const lerp2 = lerp(s + side * a * 0.8, s + side * a * 1.5, b);
        const lerp3 = lerp(n - a * 0.7, n - a * 1.9, b);
        SWB.engine.line(pen, lerp2 - side * a * 0.15, lerp3 + a * 0.05, lerp2 + side * a * 0.12, lerp3 - a * 0.08);
      }
      pen.restore();
    }
    {
      const gradient = pen.createRadialGradient(s - a * 0.3, n - a * 0.4, a * 0.1, s, n, a * 1.1);
      gradient.addColorStop(0, "#3a2550");
      gradient.addColorStop(1, "#0c0812");
      pen.fillStyle = gradient;
      pen.beginPath();
      pen.arc(s, n, a * 1.08, 0, Math.PI * 2);
      pen.fill();
      pen.stroke();
    }
    pen.save();
    pen.beginPath();
    pen.arc(s, n, a * 1.05, 0, Math.PI * 2);
    pen.clip();
    pen.shadowColor = "#d650ff";
    pen.shadowBlur = a * 0.5 * c;
    pen.strokeStyle = `rgba(214,80,255,${0.5 + 0.4 * c})`;
    pen.lineWidth = Math.max(1, a * 0.06);
    for (const [h, g, b, y, v, A] of [
      [-0.9, 0.3, -0.5, 0.45, -0.3, 0.85],
      [0.95, -0.2, 0.6, 0.05, 0.65, 0.5],
      [-0.2, -1, -0.05, -0.65, 0.2, -0.55],
    ]) {
      pen.beginPath();
      pen.moveTo(s + h * a, n + g * a);
      pen.lineTo(s + b * a, n + y * a);
      pen.lineTo(s + v * a, n + A * a);
      pen.stroke();
    }
    pen.restore();
    if (r) {
      pen.save();
      pen.shadowColor = "#ff2bd6";
      pen.shadowBlur = a * (0.5 + 0.6 * c);
      pen.fillStyle = "#ff6be8";
      for (const [h, g, b] of [
        [-1, -0.25, 0.16],
        [1, -0.25, 0.16],
        [-1, 0.05, 0.1],
        [1, 0.05, 0.1],
      ]) {
        pen.beginPath();
        pen.ellipse(s + h * a * 0.38, n + g * a, a * b, a * b * 0.55, h * -0.35, 0, Math.PI * 2);
        pen.fill();
      }
      pen.restore();
      pen.fillStyle = "#05030a";
      pen.beginPath();
      pen.moveTo(s - a * 0.55, n + a * 0.45);
      pen.quadraticCurveTo(s, n + a * 0.95, s + a * 0.55, n + a * 0.45);
      pen.quadraticCurveTo(s, n + a * 0.62, s - a * 0.55, n + a * 0.45);
      pen.fill();
      pen.fillStyle = "#f2ecdc";
      for (let h = -2; h <= 2; h++) {
        const x = s + h * a * 0.2;
        pen.beginPath();
        pen.moveTo(x - a * 0.07, n + a * 0.5 + Math.abs(h) * -a * 0.02);
        pen.lineTo(x, n + a * 0.68);
        pen.lineTo(x + a * 0.07, n + a * 0.5);
        pen.closePath();
        pen.fill();
      }
    }
  } else if (mask === "m-h-citrouille") {
    const c = 0.75 + 0.25 * Math.sin(l / 70) * Math.sin(l / 113);
    const color = `rgba(255,${Math.round(170 + 50 * c)},40,`;
    pen.save();
    pen.shadowColor = "#ff8a1a";
    pen.shadowBlur = a * (0.8 + 0.7 * c);
    for (const [g, b, color] of [
      [-0.6, 0.6, "#e8701a"],
      [0.6, 0.6, "#e8701a"],
      [0, 0.75, "#ff8a1a"],
    ]) {
      const gradient = pen.createRadialGradient(s + g * a - a * 0.2, n - a * 0.3, a * 0.1, s + g * a, n, a * 1.2);
      gradient.addColorStop(0, "#ffb35a");
      gradient.addColorStop(1, color);
      pen.fillStyle = gradient;
      pen.beginPath();
      pen.ellipse(s + g * a, n, b * a, 1.1 * a, 0, 0, Math.PI * 2);
      pen.fill();
      pen.stroke();
    }
    pen.restore();
    pen.fillStyle = "#3d7a2a";
    pen.beginPath();
    pen.moveTo(s - a * 0.08, n - a * 1);
    pen.quadraticCurveTo(s - a * 0.1, n - a * 1.45, s + a * 0.2, n - a * 1.5);
    pen.lineTo(s + a * 0.12, n - a * 1);
    pen.closePath();
    pen.fill();
    pen.stroke();
    if (r) {
      const g = () => {
        pen.beginPath();
        for (const side of [-1, 1]) {
          pen.moveTo(s + side * a * 0.15, n - a * 0.05);
          pen.lineTo(s + side * a * 0.6, n - a * 0.05);
          pen.lineTo(s + side * a * 0.38, n - a * 0.45);
          pen.closePath();
        }
        pen.moveTo(s - a * 0.08, n + a * 0.18);
        pen.lineTo(s + a * 0.08, n + a * 0.18);
        pen.lineTo(s, n + a * 0.02);
        pen.closePath();
        pen.moveTo(s - a * 0.7, n + a * 0.35);
        for (let i = 0; i <= 6; i++) {
          const x = s - a * 0.7 + i * a * 0.233;
          pen.lineTo(x, n + a * (i % 2 ? 0.5 : 0.38));
        }
        pen.quadraticCurveTo(s, n + a * 1, s - a * 0.7, n + a * 0.35);
        pen.closePath();
      };
      pen.save();
      pen.shadowColor = "#ffd23f";
      pen.shadowBlur = a * (0.8 + c);
      g();
      const gradient = pen.createRadialGradient(s, n + a * 0.2, a * 0.05, s, n + a * 0.2, a * 0.9);
      gradient.addColorStop(0, "#fff6b0");
      gradient.addColorStop(0.5, color + "1)");
      gradient.addColorStop(1, "#c2410c");
      pen.fillStyle = gradient;
      pen.fill();
      pen.restore();
      pen.lineWidth = Math.max(1, a * 0.06);
      g();
      pen.stroke();
    }
    pen.save();
    pen.globalAlpha = 0.35;
    pen.fillStyle = "#9aa3b2";
    for (let i = 0; i < 3; i++) {
      const b = (l / 1500 + i / 3) % 1;
      pen.beginPath();
      pen.arc(
        s + a * 0.1 + Math.sin(b * 6 + i) * a * 0.2,
        n - a * 1.4 - b * a * 1.4,
        a * (0.1 + b * 0.2),
        0,
        Math.PI * 2,
      );
      pen.globalAlpha = 0.35 * (1 - b);
      pen.fill();
    }
    pen.restore();
  } else if (mask === "m-h-clown") {
    {
      const gradient = pen.createRadialGradient(s - a * 0.3, n - a * 0.3, a * 0.1, s, n, a * 1.1);
      gradient.addColorStop(0, "#fbfbf4");
      gradient.addColorStop(1, "#d6d3c4");
      pen.fillStyle = gradient;
      pen.beginPath();
      pen.arc(s, n, a * 1.06, 0, Math.PI * 2);
      pen.fill();
      pen.stroke();
    }
    for (const side of [-1, 1]) {
      pen.fillStyle = "#7a1d3a";
      pen.beginPath();
      for (let i = 0; i < 4; i++) {
        const g = Math.PI * (0.6 + i * 0.18) * (side > 0 ? 1 : -1) + (side > 0 ? -Math.PI * 0.55 : Math.PI * 1.55);
        pen.ellipse(
          s + side * a * 1 + Math.cos(g) * a * 0.1,
          n - a * 0.35 + i * a * 0.22,
          a * 0.24,
          a * 0.18,
          0,
          0,
          Math.PI * 2,
        );
      }
      pen.fill();
    }
    if (r) {
      pen.save();
      pen.strokeStyle = "rgba(60,50,40,0.35)";
      pen.lineWidth = Math.max(1, a * 0.03);
      for (const [g, b, y, v] of [
        [-0.7, -0.6, -0.4, -0.3],
        [-0.4, -0.3, -0.5, 0],
        [0.5, 0.6, 0.7, 0.9],
        [0.1, -0.9, 0.25, -0.6],
      ])
        SWB.engine.line(pen, s + g * a, n + b * a, s + y * a, n + v * a);
      pen.restore();
      const c = 0.5 + 0.5 * Math.sin(l / 500);
      for (const side of [-1, 1]) {
        pen.fillStyle = "#15171d";
        pen.beginPath();
        pen.moveTo(s + side * a * 0.38, n - a * 0.55);
        pen.lineTo(s + side * a * 0.55, n - a * 0.15);
        pen.lineTo(s + side * a * 0.38, n + a * 0.05);
        pen.lineTo(s + side * a * 0.22, n - a * 0.15);
        pen.closePath();
        pen.fill();
        pen.save();
        pen.shadowColor = "#ffe14b";
        pen.shadowBlur = a * 0.4 * c;
        pen.fillStyle = "#ffe14b";
        pen.beginPath();
        pen.arc(s + side * a * 0.38, n - a * 0.17, a * 0.06, 0, Math.PI * 2);
        pen.fill();
        pen.restore();
        pen.fillStyle = "#15171d";
        pen.beginPath();
        pen.moveTo(s + side * a * 0.36, n + a * 0.05);
        pen.quadraticCurveTo(s + side * a * 0.3, n + a * 0.3, s + side * a * 0.38, n + a * 0.42);
        pen.quadraticCurveTo(s + side * a * 0.46, n + a * 0.3, s + side * a * 0.4, n + a * 0.05);
        pen.fill();
      }
      pen.fillStyle = "#d0102a";
      pen.beginPath();
      pen.moveTo(s - a * 0.62, n + a * 0.35);
      pen.quadraticCurveTo(s, n + a * 1, s + a * 0.62, n + a * 0.35);
      pen.quadraticCurveTo(s, n + a * 0.65, s - a * 0.62, n + a * 0.35);
      pen.fill();
      pen.lineWidth = Math.max(1, a * 0.05);
      pen.stroke();
      pen.strokeStyle = "#15171d";
      pen.lineWidth = Math.max(1, a * 0.04);
      for (let g = -3; g <= 3; g++) {
        const b = s + g * a * 0.16;
        const y = n + a * 0.35 + (1 - Math.abs(g) / 3.6) * a * 0.32;
        SWB.engine.line(pen, b, y - a * 0.08, b, y + a * 0.08);
      }
      pen.save();
      pen.shadowColor = "#ff2d3d";
      pen.shadowBlur = a * 0.4;
      const gradient = pen.createRadialGradient(s - a * 0.06, n + a * 0.12, a * 0.02, s, n + a * 0.18, a * 0.22);
      gradient.addColorStop(0, "#ff8a8a");
      gradient.addColorStop(1, "#b0101c");
      pen.fillStyle = gradient;
      pen.beginPath();
      pen.arc(s, n + a * 0.18, a * 0.2, 0, Math.PI * 2);
      pen.fill();
      pen.restore();
      pen.lineWidth = Math.max(1, a * 0.05);
      pen.strokeStyle = COLORS.ink;
      pen.beginPath();
      pen.arc(s, n + a * 0.18, a * 0.2, 0, Math.PI * 2);
      pen.stroke();
    }
    pen.save();
    pen.translate(s + a * 0.35, n - a * 0.95);
    pen.rotate(0.35);
    pen.fillStyle = "#15171d";
    pen.strokeStyle = COLORS.ink;
    pen.lineWidth = Math.max(1.2, a * 0.07);
    pen.fillRect(-a * 0.45, -a * 0.05, a * 0.9, a * 0.12);
    pen.fillRect(-a * 0.28, -a * 0.5, a * 0.56, a * 0.48);
    pen.fillStyle = "#7a1d3a";
    pen.fillRect(-a * 0.28, -a * 0.17, a * 0.56, a * 0.1);
    pen.restore();
  } else if (mask === "m-chien") {
    u("#a8743f", 1.08);
    const c = Math.sin(l / 240) * 0.12;
    for (const side of [-1, 1]) {
      pen.save();
      pen.translate(s + side * a * 0.82, n - a * 0.7);
      pen.rotate(side * (0.18 + c));
      pen.fillStyle = "#6e4520";
      pen.beginPath();
      pen.ellipse(side * a * 0.12, a * 0.62, a * 0.3, a * 0.72, 0, 0, Math.PI * 2);
      pen.fill();
      pen.stroke();
      pen.restore();
    }
    if (r) {
      pen.fillStyle = "#6e4520";
      pen.beginPath();
      pen.ellipse(s + a * 0.38, n - a * 0.22, a * 0.3, a * 0.26, 0.3, 0, Math.PI * 2);
      pen.fill();
      for (const side of [-1, 1]) p(s + side * a * 0.38, n - a * 0.22, a * 0.15);
      pen.fillStyle = "#f1dcc0";
      pen.beginPath();
      pen.ellipse(s, n + a * 0.38, a * 0.55, a * 0.4, 0, 0, Math.PI * 2);
      pen.fill();
      pen.stroke();
      pen.fillStyle = "#ff7aa2";
      pen.beginPath();
      pen.ellipse(s + a * 0.08, n + a * 0.72 + Math.sin(l / 150) * a * 0.04, a * 0.15, a * 0.2, 0, 0, Math.PI * 2);
      pen.fill();
      pen.lineWidth = Math.max(1, a * 0.05);
      pen.stroke();
      pen.fillStyle = "#15171d";
      pen.beginPath();
      pen.ellipse(s, n + a * 0.2, a * 0.2, a * 0.13, 0, 0, Math.PI * 2);
      pen.fill();
      pen.lineWidth = Math.max(1, a * 0.06);
      pen.beginPath();
      pen.moveTo(s, n + a * 0.3);
      pen.lineTo(s, n + a * 0.48);
      pen.arc(s - a * 0.14, n + a * 0.48, a * 0.14, 0, Math.PI * 0.9);
      pen.moveTo(s, n + a * 0.48);
      pen.arc(s + a * 0.14, n + a * 0.48, a * 0.14, Math.PI, Math.PI * 0.1, true);
      pen.stroke();
    } else {
      pen.fillStyle = "#6e4520";
      pen.beginPath();
      pen.ellipse(s - a * 0.3, n + a * 0.1, a * 0.35, a * 0.28, 0.4, 0, Math.PI * 2);
      pen.fill();
    }
  } else if (
    mask === "m-robot" &&
    ((pen.fillStyle = f("body", "#9aa6bd")),
    pen.beginPath(),
    pen.roundRect
      ? pen.roundRect(s - a * 1.05, n - a * 1.05, a * 2.1, a * 2, a * 0.3)
      : pen.rect(s - a * 1.05, n - a * 1.05, a * 2.1, a * 2),
    pen.fill(),
    pen.stroke(),
    pen.beginPath(),
    pen.moveTo(s, n - a * 1.05),
    pen.lineTo(s, n - a * 1.45),
    pen.stroke(),
    (pen.fillStyle = (l / 400) % 1 < 0.5 ? f("led", "#ff4b4b") : f("led2", "#ffb3b3")),
    pen.beginPath(),
    pen.arc(s, n - a * 1.52, a * 0.13, 0, Math.PI * 2),
    pen.fill(),
    pen.stroke(),
    r)
  ) {
    pen.fillStyle = "#15171d";
    pen.fillRect(s - a * 0.8, n - a * 0.45, a * 1.6, a * 0.4);
    pen.fillStyle = f("led", "#ff4b4b");
    pen.shadowColor = f("led", "#ff4b4b");
    pen.shadowBlur = a * 0.4;
    const c = Math.sin(l / 300) * a * 0.5;
    pen.fillRect(s + c - a * 0.2, n - a * 0.32, a * 0.4, a * 0.14);
    pen.shadowBlur = 0;
    pen.fillStyle = f("grill", "#5a6375");
    for (let i = 0; i < 4; i++) pen.fillRect(s - a * 0.5 + i * a * 0.28, n + a * 0.35, a * 0.16, a * 0.3);
  }
  pen.restore();
};

SWB.render.expressionMood = function (rig, look, entry, n) {
  if (rig.mood482) return rig.mood482;
  if (rig.out482 || look.face === "f-ko") return "out";
  if (rig.hit > 0.32) return "hit";
  const a = n?.face452 || n?.face || EMOTE_FACES[entry?.id];
  return !a || a === look.face
    ? "base"
    : a === "f-grin" && look.face === "f-neutre"
      ? "grin"
      : { breath: "breath", smug: "joy", proud: "joy", fear: "shock", sur: "shock", angry: "hard", "f-ko": "out" }[a] ||
        FACE_FAMILIES[a] ||
        a;
};

SWB.render.portraitFace = function (pen, face, x2, y2, a, l, skinHead, expressionMood) {
  if (face === "f-obs-verre") return SWB.render.glassFace(pen, x2, y2, a, l, expressionMood, 0);
  if (face === "f-ecl") return SWB.render.eclFace(pen, x2, y2, a, l, expressionMood, 0);
  if (MEC_FACES[face]) return SWB.render.mecPortrait(pen, MEC_FACES[face], x2, y2, a, expressionMood);
  if (face === "f-beta-enseigne") return SWB.render.signFace(pen, x2, y2, a, l, expressionMood);
  if (face === "f-beta-bandana") {
    SWB.render.portraitFace(pen, "f-neutre", x2, y2, a, l, skinHead, expressionMood);
    return SWB.render.bandana(pen, x2, y2, a, l);
  }
  if (!face || face === "f-ko") {
    face = "f-neutre";
  }
  if (expressionMood === "grin") return SWB.render.drawFace(pen, "f-grin", x2, y2, a, l, skinHead, 0);
  if (expressionMood === "base" || (!PORTRAIT_FACES.includes(expressionMood) && expressionMood !== "breath"))
    return SWB.render.drawFace(pen, face, x2, y2, a, l, skinHead, 0);
  const f = expressionMood === "joy";
  const u = expressionMood === "hard";
  const p = expressionMood === "sad";
  const c = expressionMood === "hit";
  const h = expressionMood === "out";
  const g = expressionMood === "shock";
  const b = expressionMood === "breath";
  const y = face === "f-hemo-ecarlate";
  const v = hexToRgb(skinHead) < 0.15;
  const color = v ? "#f6efe6" : COLORS.ink;
  const S = face === "f-tueur";
  const P = face === "f-s4-tetine";
  const x = face === "f-s4-debile";
  const k = face === "f-s4-gregorious";
  const L = face === "f-champion";
  const R = face === "f-enerve";
  const I = face === "f-heureux";
  const E = face === "f-clin";
  const D = face === "f-sur";
  const O = face === "f-surpris";
  const $ = face === "f-lunettes";
  const G = face === "f-zen";
  const F = face === "f-glacial";
  const V = face === "f-langue";
  const U = (x, y, ae, ee, re, fe) => {
    pen.beginPath();
    pen.moveTo(x, y);
    pen.quadraticCurveTo(ae, ee, re, fe);
    pen.stroke();
  };
  const K = (x, y, radiusX, radiusY, color) => {
    pen.fillStyle = color;
    pen.beginPath();
    pen.ellipse(x, y, radiusX, radiusY, 0, 0, Math.PI * 2);
    pen.fill();
  };
  pen.save();
  pen.translate(x2, y2);
  pen.scale(a, a);
  pen.lineCap = "round";
  pen.lineJoin = "round";
  pen.lineWidth = 0.081;
  pen.strokeStyle = color;
  pen.beginPath();
  pen.arc(0, 0, 0.98, 0, Math.PI * 2);
  pen.clip();
  if (y) {
    const gradient = pen.createRadialGradient(0, 0.1, 0.33, 0, 0, 1);
    gradient.addColorStop(0, "#ff314200");
    gradient.addColorStop(1, "#c000304c");
    pen.fillStyle = gradient;
    pen.fill();
    pen.strokeStyle = "#ad142e";
    pen.lineWidth = 0.035;
    pen.stroke(
      new Path2D(
        "M-.52 -.88L-.43 -.63L-.5 -.5L-.42 -.3 M-.43 -.63L-.26 -.57 M.62 -.8L.47 -.56L.53 -.4L.4 -.27 M-.91 .09L-.74 .15L-.62 .03 M.91 .04L.76 .11L.69 .01",
      ),
    );
  }
  if ($) {
    pen.save();
    pen.scale(1 / a, 1 / a);
    pen.beginPath();
    pen.rect(-a, -a, 2 * a, 1.22 * a);
    pen.clip();
    SWB.render.drawFace(pen, face, 0, 0, a, l, skinHead, 0);
    pen.restore();
  }
  for (const side of [-1, 1]) {
    pen.save();
    pen.scale(side, 1);
    const H = x ? (side === 1 ? 0.26 : 0.32) : 0.36;
    const ae = -0.075 + (p ? 0.055 : 0);
    pen.strokeStyle = color;
    pen.lineWidth = 0.08;
    if (R || F || D || (!h && !c && !b)) {
      const ee = (p ? -0.21 : u ? 0.24 : g ? -0.05 : f ? 0.035 : 0) + (R ? 0.135 : F ? 0.09 : D ? side * 0.105 : 0);
      const re = g ? -0.5 : u ? -0.29 : F ? -0.252 : -0.36;
      pen.lineWidth = y || k || R ? 0.115 : F ? 0.051 : 0.068;
      U(0.14, re + ee * 0.57, 0.32, re - 0.09, 0.61, re - ee * 0.58 - (face === "f-sur" && side === 1 ? 0.14 : 0));
    }
    pen.lineWidth = 0.081;
    if ($) {
      if (h || c) {
        pen.strokeStyle = "#ffce78";
        pen.lineWidth = 0.04;
        SWB.engine.line(pen, 0.25, -0.16, 0.47, 0.03);
        SWB.engine.line(pen, 0.26, 0.04, 0.45, -0.16);
      }
    } else if ((c || h) && face === "f-etoiles") {
      SWB.render.star(pen, H, ae, 0.163, "#de901a", 0.31);
      pen.lineWidth = 0.043;
      SWB.engine.line(pen, H - 0.1, ae - 0.084, H + 0.1, ae + 0.084);
      if (h) {
        SWB.engine.line(pen, H - 0.1, ae + 0.084, H + 0.1, ae - 0.084);
      }
    } else if ((c || h) && face === "f-flow") {
      pen.strokeStyle = "#20b7e5";
      SWB.engine.line(pen, H - 0.11, ae - 0.066, H + 0.11, ae + 0.066);
      if (h) {
        SWB.engine.line(pen, H - 0.11, ae + 0.066, H + 0.11, ae - 0.066);
      }
    } else if (E && side === -1) U(0.21, ae + 0.034, 0.35, ae - 0.116, 0.53, ae + 0.035);
    else if (h) {
      SWB.engine.line(pen, H - 0.1, ae - 0.1, H + 0.1, ae + 0.1);
      SWB.engine.line(pen, H - 0.1, ae + 0.1, H + 0.1, ae - 0.1);
    } else if (c) {
      pen.beginPath();
      pen.moveTo(H + 0.14, ae - 0.105);
      pen.lineTo(H - 0.12, ae);
      pen.lineTo(H + 0.14, ae + 0.09);
      pen.stroke();
    } else if (face === "f-etoiles") SWB.render.star(pen, H, ae, g ? 0.204 : 0.16, "#f1ac17", 0.2);
    else if (y) {
      if (f) {
        U(0.16, 0.01, 0.37, -0.31, 0.66, -0.14);
      } else {
        K(0.39, ae, 0.22, g ? 0.18 : 0.105, "#150710");
        K(0.39, ae, 0.067, g ? 0.144 : 0.089, "#fa143c");
        K(0.37, ae - 0.035, 0.018, 0.036, "white");
      }
      K(0.57, 0.118, 0.026, 0.067, "#ae1023");
    } else if (face === "f-flow") SWB.render.flowEye(pen, H, ae, performance.now());
    else if (O && !b) {
      pen.lineWidth = 0.048;
      K(H, ae, 0.142, 0.156, skinHead);
      pen.stroke();
      K(H, ae, 0.055, 0.064, color);
    } else if (G || b || (f && ((!x && !P && !k && !L && !E && !D && !R && !F) || side === -1)))
      U(H - 0.124, ae + 0.03, H, ae + (f ? -0.18 : 0.16), H + 0.124, ae + 0.03);
    else {
      const ee = P ? 0.146 : x && side === 1 ? 0.149 : g || face === "f-surpris" ? 0.128 : 0.091;
      K(H, ae, ee, k || F || u ? 0.065 : ee, color);
      if (P || g || x || face === "f-surpris") {
        K(H - 0.026, ae - 0.018, ee * 0.38, ee * 0.38, skinHead);
      }
    }
    if (k) {
      pen.lineWidth = 0.037;
      SWB.engine.line(pen, H - 0.04, 0.085, H - 0.06, 0.185);
      SWB.engine.line(pen, H + 0.04, 0.08, H + 0.02, 0.158);
    }
    if (S && side === 1) {
      pen.strokeStyle = "#bc352a";
      pen.lineWidth = 0.058;
      SWB.engine.line(pen, 0.3, -0.48, 0.5, 0.26);
      for (let i = 0; i < 3; i++)
        SWB.engine.line(pen, 0.25 + i * 0.045, -0.26 + i * 0.16, 0.47 + i * 0.045, -0.33 + i * 0.16);
    }
    if (P || I) {
      K(0.6, 0.21, 0.122, 0.066, "#ff667b91");
    }
    if (p) {
      K(0.46, 0.19, 0.049, 0.112, y ? "#c20228" : "#36abf8");
      K(0.46, 0.28, 0.069, 0.069, y ? "#c20228" : "#36abf8");
    }
    pen.restore();
  }
  pen.lineWidth = 0.076;
  pen.strokeStyle = color;
  if (P) {
    K(0, 0.413, 0.317, 0.191, "#dc567b");
    K(0, 0.38, 0.28, 0.161, "#ffb3cf");
    pen.strokeStyle = "#b7295e";
    pen.lineWidth = 0.065;
    pen.beginPath();
    pen.arc(0, 0.51, 0.123, 0, Math.PI * 2);
    pen.stroke();
  } else if (y) {
    const X = b ? 0.18 : g ? 0.34 : h ? 0.41 : f ? 0.73 : 0.58;
    const y = p ? 0.55 : f ? 0.06 : u ? 0.31 : h ? 0.4 : 0.23;
    const ae = p ? 0.14 : f ? 0.48 : b ? 0.11 : u ? 0.24 : 0.28;
    const ee = h ? 0.59 : b ? 0.84 : g ? 1.12 : f ? 1.29 : u ? 0.91 : p ? 0.47 : 0.79;
    pen.beginPath();
    pen.moveTo(-X, y);
    pen.quadraticCurveTo(0, ae, X, y);
    pen.quadraticCurveTo(0, ee, -X, y);
    pen.closePath();
    pen.fillStyle = "#280716";
    pen.fill();
    pen.stroke();
    pen.save();
    pen.clip();
    pen.fillStyle = "#fff4db";
    for (let i = 0; i < 10; i++) {
      const fe = i / 10;
      const Te = fe + 0.1;
      const Ee = (je, Ue) => y + 2 * je * (1 - je) * (Ue - y);
      for (const je of [ae, ee]) {
        pen.beginPath();
        pen.moveTo(X * (2 * fe - 1), Ee(fe, je));
        pen.lineTo(X * (2 * Te - 1), Ee(Te, je));
        pen.lineTo(
          X * (2 * fe - 0.9),
          Ee(fe + 0.05, je) + (je === ae ? 1 : -1) * 0.18 * Math.sin(Math.PI * (fe + 0.05)),
        );
        pen.fill();
      }
    }
    pen.restore();
  } else if (g || b || h) {
    K(0, 0.412, h ? 0.123 : 0.143, h ? 0.084 : 0.174, color);
    if (L) {
      pen.fillStyle = "#ffcb48";
      pen.fillRect(0.014, 0.32, 0.083, 0.074);
    }
    if (V || x) {
      K(0.03, 0.54, 0.097, 0.14, "#fc7ca0");
    }
  } else {
    const X = L ? 0.315 : F ? 0.19 : f ? 0.29 : G ? 0.146 : 0.226;
    const H = f ? 0.325 : p ? 0.51 : 0.423;
    if (L) {
      K(0, 0.416, 0.31, 0.123, color);
      K(0, 0.416, 0.27, 0.078, "#fff");
      pen.fillStyle = "#edae22";
      pen.fillRect(0.05, 0.35, 0.085, 0.134);
    } else if (O) {
      K(0, 0.43, 0.115, f ? 0.083 : 0.126, color);
    } else {
      U(-X, H, 0, f ? (F ? 0.475 : 0.708) : p ? 0.18 : H - (u ? 0.092 : 0), X, H - (D ? 0.121 : 0));
    }
    if (x || V) {
      K(x ? 0.21 : 0, 0.53, 0.105, 0.147, "#fa7184");
      if (x) {
        pen.fillStyle = "#fff";
        pen.fillRect(-0.06, 0.43, 0.115, 0.145);
      }
    }
  }
  pen.restore();
};

/* la tache d'ombre ronde, peinte une seule fois */
let softShadowImage = null;
SWB.render.softShadow = function () {
  if (softShadowImage) return softShadowImage;
  softShadowImage = document.createElement("canvas");
  softShadowImage.width = softShadowImage.height = 128;
  const pen = softShadowImage.getContext("2d");
  const gradient = pen.createRadialGradient(64, 64, 2, 64, 64, 64);
  gradient.addColorStop(0, "#100e2390");
  gradient.addColorStop(1, "#0e122000");
  pen.fillStyle = gradient;
  pen.fillRect(0, 0, 128, 128);
  return softShadowImage;
};

SWB.render.groundFace = function (pen, t, point, point2, a, l, r, d, f) {
  const u = t[-1];
  const p = t[1];
  const c = (u.fx + p.fx) * 0.5;
  const h = pen.getTransform();
  if (Math.abs(h.b) > 0.32 * Math.abs(h.a) || Math.abs(h.d) < 0.01) return;
  const g = Math.min(f, Math.max(u.fy, p.fy) + d * 0.45) + 0.064 * d;
  const b = (P, x) => [P + (g - x) * 0.2, g - (g - x) * 0.105];
  pen.save();
  const shadow = SWB.render.softShadow();
  const full = pen.globalAlpha;
  const v = (x, y, scaleX, scaleY, alpha) => {
    pen.globalAlpha = full * alpha;
    pen.drawImage(shadow, x - scaleX, y - scaleY, scaleX * 2, scaleY * 2);
    pen.globalAlpha = full;
  };
  v(c, g - 0.04 * d, 1.3 * d, 0.23 * d, 0.56);
  pen.strokeStyle = "#0f112235";
  pen.lineJoin = "round";
  pen.lineCap = "round";
  pen.lineWidth = 0.134 * d;
  pen.beginPath();
  for (const P of [u, p]) {
    const ratio = clamp((g - P.fy) / d, 0, 1);
    v(P.fx, g, (0.41 + ratio * 0.2) * d, 0.108 * d, 1 - ratio * 0.77);
    pen.moveTo(P.fx, g);
    pen.lineTo(...b(P.kx, P.ky));
    pen.lineTo(...b(point.x, point.y));
  }
  pen.lineTo(...b(point2.x, point2.y));
  pen.lineTo(...b(a, l));
  pen.stroke();
  const [A, S] = b(a, l);
  v(A, S, r * 1.35, r * 0.34, 0.54);
  pen.restore();
};

SWB.render.headLightFace = function (pen, x, y, n) {
  pen.save();
  SWB.engine.circle(pen, x, y, n * 0.944);
  pen.clip();
  const gradient = pen.createRadialGradient(x - 0.32 * n, y - 0.38 * n, 0.05 * n, x - 0.17 * n, y - 0.17 * n, 1.15 * n);
  gradient.addColorStop(0, "#fffcef52");
  gradient.addColorStop(0.47, "#ffffff00");
  gradient.addColorStop(0.8, "#20203a16");
  gradient.addColorStop(1, "#09092754");
  pen.fillStyle = gradient;
  pen.fillRect(x - n, y - n, 2 * n, 2 * n);
  pen.lineWidth = 0.04 * n;
  pen.strokeStyle = "#ffffff63";
  pen.beginPath();
  pen.arc(x, y, n * 0.87, 3.54, 4.23);
  pen.stroke();
  pen.restore();
};

/* Le Flow : iris électriques et traînées qui s'échappent du regard (repère unité, un œil à la fois) */
SWB.render.flowEye = function (pen, x, y, now) {
  const gradient = pen.createRadialGradient(x, y, 0, x, y, 0.4);
  gradient.addColorStop(0, "rgba(90,235,255,.85)");
  gradient.addColorStop(0.45, "rgba(40,170,255,.34)");
  gradient.addColorStop(1, "rgba(40,140,255,0)");
  pen.save();
  pen.fillStyle = gradient;
  pen.fillRect(x - 0.42, y - 0.42, 0.84, 0.84);
  pen.lineCap = "round";
  for (let i = 0; i < 3; i++) {
    const l = reducedMotion ? 0.2 : 0.16 * Math.sin(now / 210 + i * 1.8);
    pen.strokeStyle = ["#2aa8ff", "#7cf4ff", "#ffffff"][i];
    pen.lineWidth = [0.1, 0.055, 0.025][i];
    pen.globalAlpha = 0.85;
    pen.beginPath();
    pen.moveTo(x + 0.08, y - 0.01);
    pen.bezierCurveTo(x + 0.24, y - 0.05, x + 0.34, y - 0.22 + l * 0.6, x + 0.42 + i * 0.03, y - 0.36 + l);
    pen.stroke();
  }
  pen.globalAlpha = 1;
  pen.fillStyle = "#0b5f8a";
  pen.beginPath();
  pen.ellipse(x, y, 0.17, 0.11, 0, 0, Math.PI * 2);
  pen.fill();
  pen.fillStyle = "#8ffcff";
  pen.beginPath();
  pen.ellipse(x, y, 0.135, 0.075, 0, 0, Math.PI * 2);
  pen.fill();
  pen.fillStyle = "#ffffff";
  pen.beginPath();
  pen.ellipse(x, y, 0.06, 0.05, 0, 0, Math.PI * 2);
  pen.fill();
  pen.restore();
};

/* aura noire : flammes d'ombre bordées de lumière froide, lisible sur tous les fonds */
SWB.render.auraNoire = function (pen, e, t, s, n, a) {
  const l = s - t;
  pen.save();
  for (let i = 0; i < 2; i++) {
    pen.beginPath();
    const d = 13;
    for (let j = 0; j <= d; j++) {
      const u = (j / d) * 2 - 1;
      const p = Math.sqrt(Math.max(0, 1 - u * u));
      const c = reducedMotion ? 0.5 : 0.5 + 0.5 * Math.sin(a / (150 + j * 6) + j * 2.3 + i);
      const h = s - p * l * (j % 2 ? 1.08 + 0.2 * c : 0.8 + 0.1 * c) * (i ? 0.82 : 1);
      const x = e + u * n * (i ? 1.45 : 1.85);
      if (j) {
        pen.quadraticCurveTo(x - (n * 1.85) / d, h + l * 0.13, x, h);
      } else {
        pen.moveTo(x, s);
      }
    }
    const gradient = pen.createLinearGradient(0, t - l * 0.2, 0, s);
    gradient.addColorStop(0, i ? "rgba(38,26,66,.55)" : "rgba(6,5,14,.75)");
    gradient.addColorStop(1, "rgba(4,3,10,.15)");
    pen.fillStyle = gradient;
    pen.fill();
    if (!i) {
      pen.shadowColor = "#9fb4ff";
      pen.shadowBlur = n * 0.3;
      pen.strokeStyle = "rgba(170,186,255,.5)";
      pen.lineWidth = Math.max(1, n * 0.045);
      pen.stroke();
      pen.shadowBlur = 0;
    }
  }
  pen.restore();
};

const FACE_FAMILIES = {
  "f-grin": "joy",
  "f-heureux": "joy",
  "f-rire": "joy",
  "f-clin": "joy",
  "f-langue": "joy",
  "f-etoiles": "joy",
  "f-neutre": "calm",
  "f-zen": "calm",
  "f-lunettes": "calm",
  "f-flow": "calm",
  "f-sur": "proud",
  "f-champion": "proud",
  "f-enerve": "hard",
  "f-tueur": "hard",
  "f-glacial": "hard",
  "f-surpris": "shock",
  "f-pleure": "sad",
};

const FACES_WITH_ART = new Set([
  "f-hemo-ecarlate",
  "f-tueur",
  "f-glacial",
  "f-champion",
  "f-flow",
  "f-zen",
  "f-lunettes",
  "f-sur",
  "f-enerve",
]);

const MASK_VARIANTS = {
  "m-dino-cyber": ["m-dino", { spike: "#39ff14", body: "#5b21b6", snout: "#7c3aed", dark: "#c4b5fd", glow: "#b14dff" }],
  "m-crane-neon": ["m-squelette", { bone: "#0f1a12", socket: "#39ff14", eye: "#eaffe5", glow: "#39ff14" }],
  "m-catcheur-or": ["m-catcheur", { base: "#f2c14e", trim: "#15171d", mouth: "#15171d", glow: "#ffd876" }],
  "m-robot-or": ["m-robot", { body: "#f2c14e", led: "#39ff14", led2: "#b6ff6a", grill: "#a8801f", glow: "#ffd876" }],
  "m-dino-lave": ["m-dino", { spike: "#ffd23f", body: "#c8301a", snout: "#ff6a1a", dark: "#5a0e06", glow: "#ff6a1a" }],
  "m-catcheur-neon": ["m-catcheur", { base: "#111216", trim: "#39ff14", mouth: "#39ff14", glow: "#39ff14" }],
  "m-robot-neon": ["m-robot", { body: "#2a2d3a", led: "#ff3d81", led2: "#ffb3d9", grill: "#15171d", glow: "#ff3d81" }],
  "m-crane-or": ["m-squelette", { bone: "#f2c14e", socket: "#3a2a06", eye: "#ff3b3b", glow: "#ffd876" }],
};
