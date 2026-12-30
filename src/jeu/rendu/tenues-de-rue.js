/* Les tenues et les têtes de l'Urbain, portées par le joueur. La face est celle des adversaires (gens-de-la-rue.js) ;
   ici : le dos, puis ce qui les pose sur le boxeur. Même repère : la tête à l'origine, le cou à 0,55, la taille à 1,95. */

const BACK = "M-.3 .5 L-.62 .68 Q-.66 1.3 -.5 2.08 Q0 2.16 .5 2.08 Q.66 1.3 .62 .68 L.3 .5 Q0 .6 -.3 .5Z";

/* la forme du haut quand elle s'écarte du buste ordinaire */
const STREET_SHAPES = {
  voyou:
    "M-.31 .55 L-.15 .55 Q-.13 .74 0 .76 Q.13 .74 .15 .55 L.31 .55 Q.25 1 .5 1.14 Q.45 1.6 .47 2.1 Q0 2.18 -.47 2.1 Q-.45 1.6 -.5 1.14 Q-.25 1 -.31 .55Z",
  bagarreur:
    "M-.3 .5 L-.62 .68 Q-.67 1.3 -.57 2.18 Q-.3 2.34 0 2.35 Q.3 2.34 .57 2.18 Q.67 1.3 .62 .68 L.3 .5 Q0 .6 -.3 .5Z",
  costaud: "M-.26 .46 L-.72 .64 Q-.9 1.5 -.84 2.86 Q0 3.04 .84 2.86 Q.9 1.5 .72 .64 L.26 .46 Q0 .56 -.26 .46Z",
  peureux: "M-.3 .5 L-.7 .7 Q-.86 1.5 -.72 2.36 Q0 2.5 .72 2.36 Q.86 1.5 .7 .7 L.3 .5 Q0 .62 -.3 .5Z",
};

/* un mot peint au milieu du dos */
const backWord = (pen, word, y, size, color, edge) => {
  pen.font = `400 ${size}px "Anton", sans-serif`;
  pen.textAlign = "center";
  pen.textBaseline = "middle";
  pen.lineJoin = "round";
  pen.lineWidth = size * 0.2;
  pen.strokeStyle = edge;
  pen.strokeText(word, 0, y);
  pen.fillStyle = color;
  pen.fillText(word, 0, y);
};

/* ---------- Le haut, de dos ---------- */

/* `hooded` : la capuche est sur la tête, elle ne pend donc pas dans le dos */
const STREET_BACKS = {
  /* débardeur à dos nageur, chaîne sur la nuque, bandana qui dépasse de la poche */
  voyou(pen, style) {
    const top = patch(pen, STREET_SHAPES.voyou, "#f5f6f8");
    within(pen, top, () => {
      for (let x = -0.44; x < 0.46; x += 0.11) thread(pen, `M${x} .5 L${x * 0.95} 2.2`, "rgba(90,100,122,.2)", 0.022);
      thread(pen, "M-.42 1.62 Q-.2 1.74 -.05 1.66 M.44 1.84 Q.2 1.96 .02 1.88", "rgba(70,80,102,.4)", 0.03);
    });
    drape(pen, top, 0.5);
    thread(pen, "M-.21 .57 Q0 .7 .21 .57", "#c4cad6", 0.042);
    const cloth = patch(pen, "M.2 1.98 L.45 1.96 L.52 2.5 L.4 2.42 L.3 2.58 L.2 2.4Z", style.tone, 0.04);
    within(pen, cloth, () => {
      for (const [x, y] of [
        [0.28, 2.1],
        [0.4, 2.16],
        [0.3, 2.28],
        [0.42, 2.34],
      ])
        spot(pen, x, y, 0.024, "#fff");
    });
  },

  /* la chemise à carreaux, fermée, plus longue derrière */
  bagarreur(pen, style) {
    const top = patch(pen, STREET_SHAPES.bagarreur, style.sleeve.color, 0);
    within(pen, top, () => {
      pen.globalAlpha = 0.75;
      for (let x = -0.68; x < 0.7; x += 0.17) thread(pen, `M${x} .4 L${x} 2.5`, style.sleeve.band, 0.06);
      for (let y = 0.7; y < 2.4; y += 0.24) thread(pen, `M-.8 ${y} L.8 ${y}`, style.sleeve.band, 0.06);
      pen.globalAlpha = 0.35;
      for (let y = 0.82; y < 2.4; y += 0.24) thread(pen, `M-.8 ${y} L.8 ${y}`, "#ffffff", 0.018);
      pen.globalAlpha = 1;
      /* l'empiècement des épaules et le pli du milieu */
      thread(pen, "M-.7 1.02 Q0 1.14 .7 1.02", "rgba(20,4,6,.55)", 0.032);
      thread(pen, "M-.05 1.1 L-.05 2.4 M.05 1.1 L.05 2.4", "rgba(20,4,6,.3)", 0.026);
    });
    drape(pen, top);
    patch(pen, top, null);
    patch(pen, "M-.34 .44 Q0 .56 .34 .44 L.38 .64 Q0 .8 -.38 .64Z", style.sleeve.color, 0.045);
    thread(pen, "M-.32 .6 Q0 .73 .32 .6", "rgba(20,4,6,.35)", 0.022);
  },

  /* sweat noir : la bandoulière de la sacoche, un chevron qui renvoie la lumière */
  rapide(pen, style, hooded) {
    const top = patch(pen, BACK, "#1b1c22");
    drape(pen, top);
    within(pen, top, () => {
      thread(pen, "M-.62 1.98 Q0 2.08 .62 1.98", "#0d0e12", 0.14);
      thread(pen, "M-.6 1.34 L0 1.62 L.6 1.34", COLORS.ink, 0.13);
      thread(pen, "M-.6 1.34 L0 1.62 L.6 1.34", style.tone, 0.07);
      thread(pen, "M-.6 1.3 L0 1.58", "rgba(255,255,255,.35)", 0.016);
    });
    thread(pen, "M.47 .64 Q.08 1.2 -.46 1.72", COLORS.ink, 0.13);
    thread(pen, "M.47 .64 Q.08 1.2 -.46 1.72", "#4b3a78", 0.075);
    if (!hooded) {
      const hood = patch(pen, "M-.42 .5 Q-.52 1.08 0 1.18 Q.52 1.08 .42 .5 Q0 .72 -.42 .5Z", "#22242b", 0.05);
      drape(pen, hood, 0.44);
      thread(pen, "M-.33 .66 Q0 .9 .33 .66", "#0a0b0e", 0.07);
    }
  },

  /* le manteau kaki fermé dans le dos : martingale, fente, col de fourrure */
  costaud(pen, style) {
    const coat = patch(pen, STREET_SHAPES.costaud, style.sleeve.color);
    drape(pen, coat, 0.86);
    within(pen, coat, () => {
      thread(pen, "M0 1.12 L0 2.1", "rgba(0,0,0,.28)", 0.03);
      thread(pen, "M-.86 1.12 Q0 1.24 .86 1.12", "rgba(0,0,0,.35)", 0.032);
      thread(pen, "M-.5 2.3 Q-.46 2.6 -.52 2.9 M.5 2.3 Q.46 2.6 .52 2.9", "rgba(0,0,0,.22)", 0.034);
      patch(pen, "M0 2.2 L-.07 3.02 L.07 3.02Z", "#1b2114", 0.035);
    });
    patch(pen, "M-.46 1.72 L.46 1.72 L.46 1.92 L-.46 1.92Z", "#66794c", 0.04);
    for (const side of [-1, 1]) {
      spot(pen, side * 0.36, 1.82, 0.055, "#2c351f");
      spot(pen, side * 0.35, 1.81, 0.022, "#a9b98e");
      thread(pen, `M${side * 0.42} .62 L${side * 0.66} .72`, "rgba(0,0,0,.4)", 0.03);
    }
    pen.strokeStyle = COLORS.ink;
    pen.lineWidth = 0.05;
    const fur = [];
    for (let i = 0; i <= 12; i++) {
      const angle = Math.PI * (0.1 + (0.8 * i) / 12);
      fur.push([Math.cos(angle) * 0.62, 0.42 + Math.sin(angle) * 0.46, 0.15 + 0.03 * grit(i)]);
      if (i % 2) fur.push([Math.cos(angle) * 0.38, 0.44 + Math.sin(angle) * 0.24, 0.15]);
    }
    for (const [x, y, r] of fur) {
      pen.beginPath();
      pen.arc(x, y, r, 0, Math.PI * 2);
      pen.stroke();
    }
    for (const [x, y, r] of fur) spot(pen, x, y, r, "#b89a6c");
    for (const [x, y, r] of fur) spot(pen, x - 0.03, y - 0.04, r * 0.55, "#d9bf92");
  },

  /* le grand sweat, capuche dans le dos ; quelqu'un lui a collé une cible, il ne le sait pas */
  peureux(pen, style) {
    const top = patch(pen, STREET_SHAPES.peureux, style.sleeve.color);
    drape(pen, top, 0.8);
    within(pen, top, () => {
      thread(pen, "M-.8 2.26 Q0 2.4 .8 2.26", style.sleeve.band, 0.16);
      thread(pen, "M-.56 1.3 Q-.42 1.6 -.54 1.86 M.58 1.26 Q.44 1.5 .56 1.8", "rgba(40,54,76,.4)", 0.04);
    });
    const hood = patch(pen, "M-.44 .5 Q-.56 1.14 0 1.26 Q.56 1.14 .44 .5 Q0 .74 -.44 .5Z", "#8ea6c2", 0.05);
    drape(pen, hood, 0.5);
    thread(pen, "M-.35 .66 Q0 .94 .35 .66", style.sleeve.band, 0.07);
    thread(pen, "M0 .86 L0 1.24", "rgba(40,54,76,.4)", 0.026);
    pen.save();
    pen.translate(0.05, 1.74);
    pen.rotate(0.12);
    patch(pen, "M-.27 -.27 L.27 -.27 L.27 .19 L.18 .27 L-.27 .27Z", "#ffe36e", 0.03);
    patch(pen, "M.27 .19 L.18 .27 L.16 .17Z", "#d9b93d", 0.016);
    for (const [r, color] of [
      [0.19, "#e23a2c"],
      [0.13, "#fff"],
      [0.07, "#e23a2c"],
    ])
      spot(pen, 0, 0, r, color);
    patch(pen, "M-.13 -.34 L.13 -.34 L.13 -.22 L-.13 -.22Z", "rgba(240,244,250,.75)", 0);
    pen.restore();
  },

  /* le survêtement satiné, sa couronne d'or */
  profiteur(pen, style) {
    const top = patch(pen, BACK, style.sleeve.color);
    within(pen, top, () => {
      patch(pen, "M-.66 .6 L-.46 .6 L-.34 2.2 L-.6 2.2Z", style.tone, 0.03);
      patch(pen, "M.66 .6 L.46 .6 L.34 2.2 L.6 2.2Z", style.tone, 0.03);
      thread(pen, "M-.6 1.98 Q0 2.08 .6 1.98", "#0f1117", 0.12);
      thread(pen, "M.2 .9 L.12 1.9", "rgba(255,255,255,.16)", 0.05);
    });
    drape(pen, top);
    patch(pen, "M-.33 .4 Q0 .5 .33 .4 L.38 .68 Q0 .82 -.38 .68Z", "#2b2e39", 0.045);
    patch(
      pen,
      "M-.27 1.28 L-.31 .98 L-.15 1.12 L0 .92 L.15 1.12 L.31 .98 L.27 1.28 Q0 1.34 -.27 1.28Z",
      style.tone,
      0.035,
    );
    for (const x of [-0.31, 0, 0.31]) spot(pen, x, x ? 0.98 : 0.92, 0.036, "#ffe9a8");
    backWord(pen, "SWB", 1.58, 0.4, style.tone, "#0c0d12");
  },

  /* le teddy : RAGE en grand, et l'éclair */
  impulsif(pen, style) {
    const top = patch(pen, BACK, "#c62a57");
    drape(pen, top);
    within(pen, top, () => {
      thread(pen, "M-.62 1.98 Q0 2.08 .62 1.98", "#efe6d6", 0.2);
      thread(pen, "M-.62 1.94 Q0 2.04 .62 1.94 M-.62 2.03 Q0 2.13 .62 2.03", style.sleeve.band, 0.03);
    });
    thread(pen, "M-.31 .52 Q0 .68 .31 .52", COLORS.ink, 0.13);
    thread(pen, "M-.31 .52 Q0 .68 .31 .52", "#efe6d6", 0.075);
    backWord(pen, "RAGE", 1.06, 0.42, "#efe6d6", "#5e0f27");
    patch(pen, "M.1 1.3 L-.2 1.62 L-.03 1.62 L-.12 1.9 L.2 1.54 L.03 1.54 L.14 1.3Z", "#ffd23f", 0.04);
  },

  /* le coupe-vent en deux couleurs : devant il demande, derrière il s'exclame */
  indecis(pen, style) {
    const top = patch(pen, BACK, style.sleeve.other);
    within(pen, top, () => {
      pen.fillStyle = style.sleeve.color;
      pen.fillRect(0, 0.4, 1, 2);
      patch(pen, "M-.7 .4 L.7 .4 L.7 .82 L0 1.02 L-.7 .82Z", "#12234a", 0);
      thread(pen, "M-.6 2.02 Q0 2.1 0 2.1", style.sleeve.otherBand, 0.1);
      thread(pen, "M0 2.1 Q.4 2.08 .6 2.02", style.sleeve.band, 0.1);
    });
    drape(pen, top);
    thread(pen, "M0 1 L0 2.12", "#0d1730", 0.036);
    thread(pen, "M-.3 .54 Q0 .66 .3 .54", "#0d1730", 0.09);
    backWord(pen, "!", 1.5, 0.84, "#ffd23f", "#0d1730");
    thread(pen, "M.09 1.7 L.09 1.86", "#ffd23f", 0.026);
  },
};

/* ---------- La tête, de dos ---------- */

const STREET_NAPES = {
  /* la casquette à l'envers : de dos, on voit toute la visière */
  voyou(pen, style) {
    skull(pen);
    const dark = SWB.engine.shade(style.tone, 0.68);
    patch(pen, "M-.54 -.06 Q-.6 -.7 0 -.72 Q.6 -.7 .54 -.06Z", style.tone, 0.06);
    thread(pen, "M-.3 -.14 Q-.28 -.6 0 -.7 M.3 -.14 Q.28 -.6 0 -.7 M0 -.7 L0 -.12", "rgba(0,0,0,.28)", 0.025);
    const visor = patch(
      pen,
      "M-.55 -.12 Q0 -.34 .55 -.12 Q.56 .14 .36 .2 Q0 .3 -.36 .2 Q-.56 .14 -.55 -.12Z",
      dark,
      0.06,
    );
    within(pen, visor, () => {
      for (const y of [0, 0.1]) thread(pen, `M-.5 ${y} Q0 ${y - 0.14} .5 ${y}`, "rgba(255,255,255,.16)", 0.018);
      thread(pen, "M-.5 -.12 Q0 -.32 .5 -.12", "rgba(0,0,0,.35)", 0.06);
    });
    spot(pen, 0.2, 0.05, 0.075, "#f4f5f7");
    spot(pen, 0, -0.72, 0.045, dark);
  },

  /* le bandana noué derrière : la pointe tombe sur la nuque */
  bagarreur(pen, style) {
    skull(pen);
    const shade = SWB.engine.shade(style.tone, 0.8);
    patch(pen, "M-.12 .02 L-.34 .34 L-.2 .5 L.02 .1Z", shade, 0.045);
    patch(pen, "M.08 .04 L.24 .42 L.36 .3 L.2 0Z", shade, 0.045);
    const cloth = patch(
      pen,
      "M-.52 -.12 Q-.56 -.62 0 -.64 Q.56 -.62 .52 -.12 Q.3 .02 .12 .06 L0 .3 L-.12 .06 Q-.3 .02 -.52 -.12Z",
      style.tone,
      0.06,
    );
    within(pen, cloth, () => {
      for (const [x, y] of [
        [-0.36, -0.3],
        [-0.12, -0.4],
        [0.13, -0.36],
        [0.36, -0.3],
        [-0.24, -0.52],
        [0.02, -0.56],
        [0.26, -0.5],
        [-0.22, -0.14],
        [0.22, -0.14],
        [0, 0.14],
      ]) {
        spot(pen, x, y, 0.032, "#fff");
        spot(pen, x + 0.055, y + 0.035, 0.014, "#fff");
      }
      thread(pen, "M-.54 -.1 Q-.2 .04 0 -.02 Q.2 .04 .54 -.1", "rgba(60,6,4,.45)", 0.03);
    });
    patch(pen, "M-.1 -.06 Q0 -.12 .1 -.06 Q.13 .06 0 .1 Q-.13 .06 -.1 -.06Z", style.tone, 0.045);
  },

  rapide(pen) {
    skull(pen, "#0b0c10");
    SWB.render.streetHood(pen, 0, 0, 0.52, { front: false, now: PLATE_TIME });
  },

  /* la cagoule de laine, sa couture au milieu */
  costaud(pen) {
    const wool = "#1d2026";
    skull(pen, wool);
    patch(pen, "M-.5 .1 Q-.46 .56 -.3 .66 L.3 .66 Q.46 .56 .5 .1 Q.42 .5 0 .52 Q-.42 .5 -.5 .1Z", wool, 0.05);
    within(pen, new Path2D("M-.47 0 A.47 .47 0 1 1 .47 0 A.47 .47 0 1 1 -.47 0Z"), () => {
      for (let x = -0.44; x < 0.46; x += 0.11)
        thread(pen, `M${x} -.6 Q${x * 1.35} 0 ${x} .6`, "rgba(255,255,255,.075)", 0.022);
      thread(pen, "M0 -.5 L0 .5", "rgba(0,0,0,.6)", 0.04);
      for (let y = -0.4; y < 0.45; y += 0.14) thread(pen, `M-.05 ${y} L.05 ${y + 0.03}`, "rgba(255,255,255,.2)", 0.018);
    });
  },

  /* le bonnet descend sur la nuque, des cheveux dépassent */
  peureux(pen) {
    skull(pen);
    patch(
      pen,
      "M-.45 .08 Q-.4 .28 -.3 .24 Q-.24 .36 -.12 .3 Q0 .4 .12 .3 Q.24 .36 .3 .24 Q.4 .28 .45 .08 L.4 -.2 L-.4 -.2Z",
      "#4b3524",
      0.04,
    );
    patch(pen, "M-.52 .02 Q-.56 -.8 0 -.82 Q.56 -.8 .52 .02Z", "#56779c", 0.06);
    thread(
      pen,
      "M-.32 -.2 Q-.3 -.66 -.06 -.78 M.32 -.2 Q.3 -.66 .06 -.78 M0 -.2 L0 -.78 M-.16 -.2 Q-.15 -.6 -.03 -.78 M.16 -.2 Q.15 -.6 .03 -.78",
      "rgba(18,30,50,.3)",
      0.028,
    );
    patch(pen, "M-.56 -.18 Q0 -.06 .56 -.18 L.55 .06 Q0 .18 -.55 .06Z", "#7f9fc4", 0.055);
    thread(
      pen,
      "M-.42 -.12 L-.41 .06 M-.25 -.09 L-.25 .1 M-.08 -.08 L-.08 .11 M.08 -.08 L.08 .11 M.25 -.09 L.25 .1 M.42 -.12 L.41 .06",
      "rgba(18,30,50,.3)",
      0.026,
    );
    for (let i = 0; i < 7; i++) {
      const angle = (i / 7) * Math.PI * 2;
      spot(pen, Math.cos(angle) * 0.1, -0.88 + Math.sin(angle) * 0.1, 0.075, i % 2 ? "#dbe7f5" : "#f2f7fd");
    }
    spot(pen, 0, -0.88, 0.06, "#f2f7fd");
    pen.strokeStyle = COLORS.ink;
    pen.lineWidth = 0.04;
    pen.beginPath();
    pen.arc(0, -0.88, 0.175, 0, Math.PI * 2);
    pen.stroke();
  },

  /* le bob et sa broderie dorée */
  profiteur(pen, style) {
    skull(pen);
    patch(pen, "M-.4 -.12 L-.33 -.68 Q0 -.78 .33 -.68 L.4 -.12Z", "#23252e", 0.06);
    patch(pen, "M-.41 -.22 Q0 -.12 .41 -.22 L.68 .02 Q.3 .14 0 .14 Q-.3 .14 -.68 .02Z", "#2e313c", 0.06);
    thread(pen, "M-.395 -.25 Q0 -.15 .395 -.25", style.tone, 0.06);
    thread(pen, "M-.55 -.03 Q-.28 .07 0 .07 Q.28 .07 .55 -.03", "rgba(255,255,255,.16)", 0.02);
    patch(pen, "M-.13 -.4 L-.15 -.56 L-.06 -.49 L0 -.6 L.06 -.49 L.15 -.56 L.13 -.4Z", style.tone, 0.025);
  },

  /* les cheveux dressés, la nuque rouge */
  impulsif(pen) {
    patch(
      pen,
      "M-.52 -.06 L-.7 -.3 L-.5 -.32 L-.62 -.66 L-.36 -.52 L-.34 -.88 L-.12 -.62 L.02 -.98 L.16 -.62 L.38 -.86 L.38 -.5 L.64 -.64 L.51 -.3 L.7 -.26 L.52 -.06Z",
      "#1a1216",
      0.05,
    );
    skull(pen, "#e23a2c");
    patch(
      pen,
      "M-.5 -.04 Q-.5 -.52 0 -.52 Q.5 -.52 .5 -.04 L.38 .22 L.3 .02 L.18 .32 L.08 .06 L-.04 .36 L-.14 .06 L-.26 .3 L-.32 .02 L-.42 .2Z",
      "#1a1216",
      0.03,
    );
    thread(
      pen,
      "M-.3 -.3 Q-.22 -.12 -.26 .04 M0 -.4 Q.03 -.14 0 .1 M.3 -.3 Q.22 -.1 .24 .06",
      "rgba(255,255,255,.1)",
      0.03,
    );
  },

  /* le crâne vide, l'arceau du casque ; les deux couleurs changent de côté */
  indecis(pen, style) {
    skull(pen, faceSkin === SKIN ? "#f7f5ef" : faceSkin);
    thread(pen, "M-.5 -.06 Q-.52 -.66 0 -.66 Q.52 -.66 .5 -.06", COLORS.ink, 0.15);
    thread(pen, "M-.5 -.06 Q-.52 -.66 0 -.66", style.other, 0.085);
    thread(pen, "M0 -.66 Q.52 -.66 .5 -.06", style.tone, 0.085);
    for (const side of [-1, 1])
      patch(
        pen,
        `M${side * 0.44} -.17 Q${side * 0.68} -.17 ${side * 0.68} .04 Q${side * 0.68} .25 ${side * 0.44} .25Z`,
        SWB.render.streetTone(style, -side),
        0.055,
      );
    thread(pen, "M-.12 .4 L-.1 .5 M.12 .4 L.1 .5", "rgba(0,0,0,.24)", 0.035);
  },
};

/* ---------- Sur le boxeur ---------- */

/* le type dont le joueur porte la tête, ou rien */
SWB.render.streetHeadOf = (look) => (look.face?.startsWith("f-rue-") && look.face.slice(6)) || null;

/* la tête entière : le crâne, le visage et la coiffe ; `mood` : l'humeur du boxeur */
SWB.render.wornStreetHead = function (pen, type, x, y, r, front, skin, mood) {
  pen.save();
  pen.translate(x, y);
  pen.scale(r * 2, r * 2);
  pen.lineJoin = "round";
  pen.lineCap = "round";
  faceSkin = skin;
  faceInk = hexToRgb(skin) < 0.15 ? "#f4efe6" : COLORS.ink;
  if (front) STREET_HEADS[type](pen, STREET_STYLES[type], mood === "hit" || mood === "out" ? mood : "");
  else STREET_NAPES[type](pen, STREET_STYLES[type]);
  pen.restore();
};

/* le haut, du cou à la taille ; rend son contour, pour que les bras passent derrière quand on est de dos */
SWB.render.wornStreetTop = function (pen, look, neck, hip, u, front, thin, skin) {
  const type = OUTFITS[look.outfit].rue;
  const style = STREET_STYLES[type];
  const tall = (hip.y - neck.y) / 1.4;
  const lean = (hip.x - neck.x) / 1.4;
  const place = new DOMMatrix([u * thin, 0, lean, tall, neck.x - lean * 0.55, neck.y - tall * 0.55]);
  pen.save();
  pen.transform(place.a, place.b, place.c, place.d, place.e, place.f);
  pen.lineJoin = "round";
  pen.lineCap = "round";
  /* le torse, visible par l'encolure et les emmanchures */
  patch(pen, "M-.54 .7Q0 .42 .54 .7L.3 1.95H-.3Z", skin, 0.1);
  if (front) STREET_TOPS[type](pen, style);
  else STREET_BACKS[type](pen, style, SWB.render.streetHeadOf(look) === "rapide");
  pen.restore();
  const outline = new Path2D();
  outline.addPath(new Path2D(STREET_SHAPES[type] || BACK), place);
  return outline;
};

/* le bas ; `shod` : le joueur porte ses propres chaussures */
SWB.render.wornStreetLegs = function (pen, type, legs, hip, u, front, shod) {
  const style = STREET_STYLES[type];
  const limbs = {};
  for (const side of [-1, 1]) {
    const { kx, ky, fx, fy } = legs[side];
    limbs[side] = {
      kx: (kx - hip.x) / u,
      ky: 1.95 + (ky - hip.y) / u,
      fx: (fx - hip.x) / u,
      fy: 1.95 + (fy - hip.y) / u,
    };
  }
  pen.save();
  pen.translate(hip.x, hip.y - 1.95 * u);
  pen.scale(u, u);
  pen.lineJoin = "round";
  pen.lineCap = "round";
  drawStreetLegs(pen, style, limbs, { front, shod });
  pen.restore();
};
