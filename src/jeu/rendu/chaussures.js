/* Chaussures */

SWB.emotes.drawShoes = function (pen, look, s, n, a, l) {
  const premiumShoe = look && PREMIUM_SHOES[look.shoes];
  if (!premiumShoe) return;
  const d = l ? 1 : -1;
  pen.save();
  pen.lineJoin = "round";
  pen.lineCap = "round";
  for (const side of [-1, 1]) {
    const limb = s[side];
    if (!limb) continue;
    const p = limb.fx;
    const c = limb.fy;
    const h = side * 0.05 * n;
    if (premiumShoe.kind === "worn") {
      SWB.render.wornShoe(pen, limb, side, n, a, l);
      continue;
    }
    if (premiumShoe.kind === "ring") {
      SWB.render.shoeFace(pen, limb, side, n, a, premiumShoe, l);
      continue;
    }
    if (premiumShoe.kind === "boot") {
      const point = { x: lerp(limb.kx, p, 0.12), y: lerp(limb.ky, c, 0.12) };
      pen.strokeStyle = COLORS.ink;
      pen.lineWidth = n * 0.42 * a;
      SWB.engine.line(pen, point.x, point.y, p, c - 0.08 * n);
      pen.strokeStyle = premiumShoe.col;
      pen.lineWidth = n * 0.32 * a;
      SWB.engine.line(pen, point.x, point.y, p, c - 0.08 * n);
      pen.strokeStyle = SWB.engine.shade(premiumShoe.col, 1.5);
      pen.lineWidth = Math.max(1, n * 0.05);
      SWB.engine.line(pen, point.x - 0.15 * n, point.y + 0.02 * n, point.x + 0.15 * n, point.y + 0.02 * n);
      pen.strokeStyle = "#c9a36a";
      pen.lineWidth = Math.max(1, n * 0.04);
      SWB.engine.line(
        pen,
        lerp(point.x, p, 0.5) - 0.13 * n,
        lerp(point.y, c, 0.5),
        lerp(point.x, p, 0.5) + 0.13 * n,
        lerp(point.y, c, 0.5),
      );
      pen.fillStyle = premiumShoe.col;
      pen.strokeStyle = COLORS.ink;
      pen.lineWidth = Math.max(1, n * 0.05);
      pen.beginPath();
      pen.ellipse(p + h, c - 0.05 * n, 0.27 * n, 0.15 * n, 0, 0, Math.PI * 2);
      pen.fill();
      pen.stroke();
      pen.fillStyle = "#15171d";
      pen.fillRect(p + h - 0.27 * n, c + 0.04 * n, 0.54 * n, 0.07 * n);
      if (premiumShoe.laces) {
        pen.strokeStyle = "#8a8f55";
        pen.lineWidth = Math.max(1, n * 0.03);
        for (let b = 0.2; b < 0.95; b += 0.15) {
          const lerp2 = lerp(point.x, p, b);
          const v = lerp(point.y, c, b) - 0.06 * n;
          SWB.engine.line(pen, lerp2 - 0.09 * n, v - 0.03 * n, lerp2 + 0.09 * n, v + 0.03 * n);
          SWB.engine.line(pen, lerp2 - 0.09 * n, v + 0.03 * n, lerp2 + 0.09 * n, v - 0.03 * n);
        }
      }
    } else if (premiumShoe.kind === "high") {
      const point = { x: lerp(limb.kx, p, 0.62), y: lerp(limb.ky, c, 0.62) };
      pen.strokeStyle = COLORS.ink;
      pen.lineWidth = n * 0.4 * a;
      SWB.engine.line(pen, point.x, point.y, p, c - 0.08 * n);
      pen.strokeStyle = premiumShoe.col;
      pen.lineWidth = n * 0.3 * a;
      SWB.engine.line(pen, point.x, point.y, p, c - 0.08 * n);
      pen.fillStyle = premiumShoe.col;
      pen.strokeStyle = COLORS.ink;
      pen.lineWidth = Math.max(1, n * 0.05);
      pen.beginPath();
      pen.ellipse(p + h, c - 0.05 * n, 0.27 * n, 0.15 * n, 0, 0, Math.PI * 2);
      pen.fill();
      pen.stroke();
      pen.fillStyle = premiumShoe.acc;
      pen.beginPath();
      pen.ellipse(p + h + side * 0.06 * n, c - 0.06 * n, 0.14 * n, 0.07 * n, 0, 0, Math.PI * 2);
      pen.fill();
      pen.fillStyle = "#d9dde4";
      pen.fillRect(p + h - 0.27 * n, c + 0.04 * n, 0.54 * n, 0.06 * n);
      pen.strokeStyle = premiumShoe.acc;
      pen.lineWidth = Math.max(1, n * 0.06);
      SWB.engine.line(pen, point.x - 0.15 * n, point.y, point.x + 0.15 * n, point.y);
      if (premiumShoe.scar) {
        const b = 0.55 + 0.45 * Math.sin(game.vt / 300 + side);
        pen.save();
        pen.shadowColor = "#b98cff";
        pen.shadowBlur = n * 0.12 * b;
        pen.strokeStyle = `rgba(210,180,255,${0.6 + 0.4 * b})`;
        pen.lineWidth = Math.max(1, n * 0.025);
        pen.beginPath();
        pen.moveTo(p + h - 0.2 * n, c - 0.1 * n);
        pen.lineTo(p + h - 0.08 * n, c - 0.03 * n);
        pen.lineTo(p + h + 0.02 * n, c - 0.12 * n);
        pen.lineTo(p + h + 0.16 * n, c - 0.04 * n);
        pen.moveTo(lerp(point.x, p, 0.3) - 0.1 * n, lerp(point.y, c, 0.3));
        pen.lineTo(lerp(point.x, p, 0.45) + 0.06 * n, lerp(point.y, c, 0.45));
        pen.stroke();
        pen.restore();
        pen.fillStyle = "#2a0b55";
        for (const y of [-0.12, 0.1]) {
          pen.beginPath();
          pen.moveTo(p + h + y * n, c + 0.04 * n);
          pen.lineTo(p + h + y * n + 0.04 * n, c + 0.1 * n);
          pen.lineTo(p + h + y * n - 0.04 * n, c + 0.1 * n);
          pen.closePath();
          pen.fill();
        }
      }
      pen.strokeStyle = "#8a93a3";
      pen.lineWidth = Math.max(1, n * 0.025);
      for (let b = 0.25; b < 0.9; b += 0.2) {
        const lerp2 = lerp(point.x, p, b);
        const lerp3 = lerp(point.y, c, b);
        SWB.engine.line(pen, lerp2 - 0.08 * n, lerp3, lerp2 + 0.08 * n, lerp3);
      }
    } else if (premiumShoe.kind === "baby") {
      pen.fillStyle = premiumShoe.col;
      pen.strokeStyle = COLORS.ink;
      pen.lineWidth = Math.max(1, n * 0.05);
      pen.beginPath();
      pen.ellipse(p + h, c - 0.04 * n, 0.22 * n, 0.14 * n, 0, 0, Math.PI * 2);
      pen.fill();
      pen.stroke();
      pen.strokeStyle = "#ffffff";
      pen.lineWidth = Math.max(1, n * 0.045);
      pen.beginPath();
      pen.ellipse(p + h, c + 0.06 * n, 0.2 * n, 0.04 * n, 0, 0, Math.PI);
      pen.stroke();
      pen.strokeStyle = SWB.engine.shade(premiumShoe.col, 0.6);
      pen.lineWidth = Math.max(1, n * 0.05);
      SWB.engine.line(pen, p + h - 0.16 * n, c - 0.12 * n, p + h + 0.16 * n, c - 0.12 * n);
      pen.fillStyle = "#ffd23f";
      pen.beginPath();
      pen.arc(p + h + 0.13 * n * side, c - 0.12 * n, 0.035 * n, 0, Math.PI * 2);
      pen.fill();
    } else if (premiumShoe.kind === "one")
      if (side === d) {
        pen.fillStyle = premiumShoe.col;
        pen.strokeStyle = COLORS.ink;
        pen.lineWidth = Math.max(1, n * 0.05);
        pen.beginPath();
        pen.ellipse(p + h, c - 0.05 * n, 0.26 * n, 0.15 * n, 0, 0, Math.PI * 2);
        pen.fill();
        pen.stroke();
        pen.strokeStyle = premiumShoe.acc;
        pen.lineWidth = Math.max(1, n * 0.06);
        pen.beginPath();
        pen.moveTo(p + h - 0.16 * n, c - 0.02 * n);
        pen.quadraticCurveTo(p + h, c - 0.16 * n, p + h + 0.16 * n, c - 0.08 * n);
        pen.stroke();
        pen.fillStyle = "#d9dde4";
        pen.fillRect(p + h - 0.26 * n, c + 0.04 * n, 0.52 * n, 0.06 * n);
        pen.strokeStyle = "#8a93a3";
        pen.lineWidth = Math.max(1, n * 0.025);
        for (let g = -1; g <= 1; g++)
          SWB.engine.line(
            pen,
            p + h + g * 0.06 * n - 0.03 * n,
            c - 0.13 * n,
            p + h + g * 0.06 * n + 0.03 * n,
            c - 0.1 * n,
          );
      } else {
        const skinHead = look.skinHead || DEFAULT_SKIN;
        pen.fillStyle = skinHead;
        pen.strokeStyle = COLORS.ink;
        pen.lineWidth = Math.max(1, n * 0.04);
        pen.beginPath();
        pen.moveTo(p + h - 0.17 * n, c + 0.04 * n);
        pen.quadraticCurveTo(p + h - 0.2 * n, c - 0.12 * n, p + h, c - 0.12 * n);
        pen.quadraticCurveTo(p + h + 0.2 * n, c - 0.12 * n, p + h + 0.17 * n, c + 0.04 * n);
        pen.closePath();
        pen.fill();
        pen.stroke();
        for (let i = 0; i < 5; i++) {
          const x = p + h - 0.16 * n + i * 0.08 * n;
          const radius = (i === 2 ? 0.045 : 0.035) * n;
          pen.beginPath();
          pen.arc(x, c - 0.13 * n + Math.abs(i - 2) * 0.012 * n, radius, 0, Math.PI * 2);
          pen.fill();
          pen.stroke();
        }
      }
  }
  pen.restore();
};
