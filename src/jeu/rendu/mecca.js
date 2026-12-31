/* Mecca-2099 : un robot né pendant une éclipse. Noir absorbant, une lueur qui va et vient, des étoiles et une galaxie qui
   tournent dans la carrosserie. Trois versions, une seule forme : leurs couleurs sont dans mecca-couleurs.js. Ses pièces sont peintes une seule fois, puis posées et pliées
   à chaque image ; seuls le ciel, les yeux, la bouche et le réacteur bougent. Poings-fusées et bouclier : mecca-poings.js */

/* un trait de lumière, sur le chemin en cours. `lit` : du côté éclairé vers le côté dans l'ombre (x, y, x, y) ; ne sert
   qu'aux versions éclairées d'un seul côté, comme une planète devant son soleil */
const mecRim = (pen, w, power = 1, lit = null) => {
  pen.save();
  pen.lineCap = pen.lineJoin = "round";
  const alpha = pen.globalAlpha;
  for (const [color, width, strength] of mecInk.rim) {
    pen.globalAlpha = alpha * Math.min(1, strength * power);
    pen.strokeStyle = lit && mecInk.shade ? crescent(pen, color, lit) : color;
    pen.lineWidth = w * width;
    pen.stroke();
  }
  pen.restore();
};
const crescent = (pen, color, lit) => {
  const light = pen.createLinearGradient(...lit);
  light.addColorStop(0, color);
  light.addColorStop(0.3, color);
  light.addColorStop(0.75, color + mecInk.shade);
  return light;
};

const mecTrace = (pen, points, open) => {
  pen.beginPath();
  points.forEach(([x, y], index) => (index ? pen.lineTo(x, y) : pen.moveTo(x, y)));
  if (!open) pen.closePath();
};

/* une pièce de carrosserie : contour lumineux, noir absorbant, arête plus claire vers la lumière. `sun` : -1, le soleil est en haut
   de la pièce ; 1, en bas */
const mecPiece = (pen, points, w = 0.02, sun = -1) => {
  mecTrace(pen, points);
  const heights = points.map(([, y]) => y * sun);
  mecRim(pen, w, 1, [0, Math.max(...heights) * sun, 0, Math.min(...heights) * sun]);
  pen.fillStyle = mecInk.black;
  pen.fill();
};

/* une plaque posée dessus : à peine plus claire que le noir, un joint discret */
const mecPanel = (pen, points, color = mecInk.plate, seam = 0.014) => {
  mecTrace(pen, points);
  pen.fillStyle = color;
  pen.fill();
  pen.strokeStyle = mecInk.seam;
  pen.lineWidth = seam;
  pen.lineJoin = "round";
  pen.stroke();
};

const mecLine = (pen, points, w = 0.014, power = 1) => {
  mecTrace(pen, points, true);
  mecRim(pen, w, power * mecInk.calm);
};

const mecDot = (pen, x, y, r, color) => {
  pen.fillStyle = color;
  pen.beginPath();
  pen.arc(x, y, r, 0, Math.PI * 2);
  pen.fill();
};

/* une articulation : disque noir cerclé, axe lumineux */
const mecJoint = (pen, x, y, r) => {
  pen.beginPath();
  pen.arc(x, y, r, 0, Math.PI * 2);
  mecRim(pen, r * 0.13, mecInk.calm);
  pen.fillStyle = mecInk.black;
  pen.fill();
  pen.beginPath();
  pen.arc(x, y, r * 0.62, 0, Math.PI * 2);
  pen.strokeStyle = mecInk.seam;
  pen.lineWidth = r * 0.16;
  pen.stroke();
  mecDot(pen, x, y, r * 0.26, mecInk.spark);
  mecDot(pen, x, y, r * 0.13, mecInk.white);
};

const mecRandom = (n) => {
  const value = Math.sin(n * 91.713 + 4.7) * 43758.5453;
  return value - Math.floor(value);
};

/* une petite étoile dessinée, à quatre ou cinq branches */
const mecStar = (pen, x, y, r, tips, turn, color) => {
  pen.beginPath();
  for (let i = 0; i < tips * 2; i++) {
    const angle = turn + (i * Math.PI) / tips;
    const far = i % 2 ? r * (tips === 4 ? 0.24 : 0.45) : r;
    pen.lineTo(x + Math.cos(angle) * far, y + Math.sin(angle) * far);
  }
  pen.closePath();
  pen.fillStyle = color;
  pen.fill();
};

/* ----- le ciel : trois calques sans couture, qui glissent dans la carrosserie ----- */

const SKY = 256;
const skyTile = (width, paint, height = SKY) => {
  const canvas = document.createElement("canvas");
  canvas.width = width;
  canvas.height = height;
  paint(canvas.getContext("2d"));
  return canvas;
};
/* peint aussi de l'autre côté de chaque bord : le calque se répète sans que ça se voie */
const seamless = (pen, x, y, r, draw, span = SKY) => {
  for (const dx of [-span, 0, span])
    for (const dy of [-span, 0, span])
      if (x + dx > -r && x + dx < span + r && y + dy > -r && y + dy < span + r) draw(pen, x + dx, y + dy);
};
const starTile = (seed, count, big) =>
  skyTile(SKY, (pen) => {
    for (let i = 0; i < count; i++) {
      const x = mecRandom(seed + i * 3.1) * SKY;
      const y = mecRandom(seed + i * 7.7 + 1) * SKY;
      const color = mecInk.sky.stars[i % 4];
      seamless(pen, x, y, 14, (ink, px, py) => {
        if (i < big) mecStar(ink, px, py, 7.5 + 5 * mecRandom(seed + i), i % 3 ? 4 : 5, i * 1.3, color);
        else mecDot(ink, px, py, 1 + 1.7 * mecRandom(seed + i * 5), color);
      });
    }
  });

/* une vraie galaxie, vue de dessus : deux bras de poussière et d'étoiles, et du noir entre les bras. Son cœur est au
   centre de l'image : une éclipse vient toujours se poser dessus */
const DEEP = 512;
const galaxyTile = ({ ink, heart, stars }) =>
  skyTile(
    DEEP,
    (pen) => {
      const cloud = (x, y, r, color, power) => {
        const puff = pen.createRadialGradient(x, y, 0, x, y, r);
        puff.addColorStop(0, `rgba(${color},${power})`);
        puff.addColorStop(1, `rgba(${color},0)`);
        pen.fillStyle = puff;
        pen.fillRect(x - r, y - r, r * 2, r * 2);
      };
      /* un point de la galaxie : `far`, du cœur vers le bord ; `arm`, le bras ; `off`, l'écart au bras */
      const at = (far, arm, off = 0) => {
        const angle = arm * Math.PI + 5.6 * far ** 0.8 + off;
        return [DEEP / 2 + Math.cos(angle) * far * 200, DEEP / 2 + Math.sin(angle) * far * 200];
      };
      pen.globalCompositeOperation = "lighter";
      for (let i = 0; i < 90; i++) {
        const far = 0.12 + 0.88 * (i / 90);
        const [x, y] = at(far, i % 2, 0.16 * (mecRandom(3 + i) - 0.5));
        cloud(x, y, 12 + 20 * far + 12 * mecRandom(3 + i * 3), ink, 0.42 * (1 - far) + 0.06);
      }
      for (let i = 0; i < 900; i++) {
        const far = 0.12 + mecRandom(3 + i * 1.7) ** 0.85;
        const [x, y] = at(far, i % 2, (mecRandom(3 + i * 4.1) + mecRandom(8 + i * 2.9) - 1) * (0.5 - 0.14 * far));
        pen.globalAlpha = (0.4 + 0.6 * mecRandom(3 + i * 2.3)) * (1.1 - 0.6 * far);
        mecDot(pen, x, y, 0.7 + 1.7 * mecRandom(3 + i * 9.3) ** 4, stars[i % 3]);
      }
      pen.globalAlpha = 1;
      cloud(DEEP / 2, DEEP / 2, 74, ink, 0.5);
      cloud(DEEP / 2, DEEP / 2, 42, heart, 0.9);
      /* la place de l'éclipse : un trou bien noir */
      pen.globalCompositeOperation = "destination-out";
      mecDot(pen, DEEP / 2, DEEP / 2, 27, "#000");
      pen.globalCompositeOperation = "source-over";
      for (let i = 0; i < 110; i++) {
        const [x, y] = [mecRandom(i * 3.1 + 7) * DEEP, mecRandom(i * 7.7 + 9) * DEEP];
        const color = mecInk.sky.stars[i % 4];
        const size = i > 15 ? 0.8 + 1.4 * mecRandom(i * 5 + 2) : 6 + 5 * mecRandom(i + 70);
        const shine = (_, px, py) =>
          i > 15 ? mecDot(pen, px, py, size, color) : mecStar(pen, px, py, size, i % 3 ? 4 : 5, i * 1.3, color);
        seamless(pen, x, y, 14, shine, DEEP);
      }
    },
    DEEP,
  );

/* un calque : son image, la hauteur d'un motif (en tailles de boxeur), sa force, la place où il en est ; et s'il tourne
   autour de son cœur, de combien */
const mecSkies = {};
const skyLayers = () => {
  const { shelf, sky } = mecInk;
  if (mecSkies[shelf]) return mecSkies[shelf];
  /* le dégradé : du noir à la couleur, et retour au noir */
  const glow = skyTile(4, (pen) => {
    const fade = pen.createLinearGradient(0, 0, 0, SKY);
    for (const [at, color] of sky.glow) fade.addColorStop(at, color);
    pen.fillStyle = fade;
    pen.fillRect(0, 0, 4, SKY);
  });
  const far = starTile(57, 60, 5);
  const pattern = (canvas) => far.getContext("2d").createPattern(canvas, "repeat");
  const twinkle = {
    ink: pattern(far),
    size: 1.02,
    power: (now) => 0.5 + 0.42 * Math.sin(now / 460 + 2),
    at: (now) => [-now / 21000, 0.12 * Math.sin(now / 1900)],
  };
  if (sky.galaxy)
    return (mecSkies[shelf] = [
      { ink: pattern(glow), size: 3.4, power: sky.beat, at: (now) => [0, 1.15 * Math.sin(now / 1350)] },
      {
        ink: pattern(galaxyTile(sky.galaxy)),
        px: DEEP,
        size: 2.7,
        power: (now) => 0.9 + 0.1 * Math.sin(now / 520),
        /* loin d'une éclipse (bras et jambes) : on n'en voit que les bords, qui vont et viennent */
        at: (now) => [1.35 + 0.16 * Math.sin(now / 2900), 1.05 + 0.3 * Math.sin(now / 2100)],
        turn: (now) => now / 4200,
      },
      { ...twinkle, power: (now) => 0.34 + 0.32 * Math.sin(now / 460 + 2) },
    ]);
  /* la poussière de galaxie et les étoiles */
  const near = starTile(11, 46, 9);
  const dust = near.getContext("2d");
  dust.globalCompositeOperation = "destination-over";
  for (let i = 0; i < 9; i++) {
    const r = 34 + 40 * mecRandom(i + 80);
    const color = sky.dust[i % 3];
    seamless(dust, mecRandom(i + 20) * SKY, mecRandom(i + 41) * SKY, r, (ink, x, y) => {
      const cloud = ink.createRadialGradient(x, y, 0, x, y, r);
      cloud.addColorStop(0, `rgba(${color},.17)`);
      cloud.addColorStop(1, `rgba(${color},0)`);
      ink.fillStyle = cloud;
      ink.fillRect(x - r, y - r, r * 2, r * 2);
    });
  }
  mecSkies[shelf] = [
    { ink: pattern(glow), size: 3.4, power: () => 0.92, at: (now) => [0, 0.95 * Math.sin(now / 1150)] },
    {
      ink: pattern(near),
      size: 1.25,
      power: (now) => 0.78 + 0.22 * Math.sin(now / 340),
      at: (now) => [0.1 * Math.sin(now / 2600), -now / 9500],
    },
    twinkle,
  ];
  return mecSkies[shelf];
};

/* allume le ciel dans une forme. `x, y` : le point du corps auquel il est accroché ; `draw` remplit ou repasse la forme ;
   `core` : l'éclipse autour de laquelle la galaxie tourne, et sa taille */
const mecCosmos = (pen, x, y, u, draw, core = null) => {
  const now = reducedMotion ? 700 : game.vt;
  pen.save();
  pen.globalCompositeOperation = "lighter";
  const alpha = pen.globalAlpha;
  /* en Faible : le dégradé et un seul calque d'étoiles */
  const layers = detail().live ? skyLayers() : skyLayers().slice(0, 2);
  for (const layer of layers) {
    const [dx, dy] = layer.at(now);
    const heart = layer.turn && core;
    const size = (layer.size * (heart?.u || u)) / (layer.px || SKY);
    const place = new DOMMatrix([size, 0, 0, size, heart ? heart.x : x + dx * u, heart ? heart.y : y + dy * u]);
    if (heart) place.rotateSelf((layer.turn(now) * 180) / Math.PI);
    if (layer.turn) place.translateSelf(-DEEP / 2, -DEEP / 2);
    layer.ink.setTransform(place);
    pen.globalAlpha = alpha * layer.power(now);
    draw(layer.ink);
  }
  pen.restore();
};

const cosmosLine = (pen, x, y, u, width, points) =>
  mecCosmos(pen, x, y, u, (ink) => {
    pen.lineCap = pen.lineJoin = "round";
    pen.strokeStyle = ink;
    pen.lineWidth = width;
    pen.beginPath();
    points.forEach((point, index) => (index ? pen.lineTo(point.x, point.y) : pen.moveTo(point.x, point.y)));
    pen.stroke();
  });

/* ----- les pièces, peintes une fois pour toutes ----- */

/* un atelier par version : on ne peint que celles qu'on croise */
const mecShelves = {};
const mecPaint = (name, box, px, paint) => {
  const cv = document.createElement("canvas");
  cv.width = Math.ceil((box[2] - box[0]) * px);
  cv.height = Math.ceil((box[3] - box[1]) * px);
  const pen = cv.getContext("2d");
  pen.setTransform(px, 0, 0, px, -box[0] * px, -box[1] * px);
  paint(pen);
  mecShelves[mecInk.shelf][name] = { cv, box };
};

/* pose une pièce dans le repère en cours */
const mecPut = (pen, name) => {
  const { cv, box } = mecPart(name);
  pen.drawImage(cv, box[0], box[1], box[2] - box[0], box[3] - box[1]);
};
/* tout l'atelier d'une version se peint d'un coup, la première fois qu'on la voit : plus rien à peindre ensuite */
const mecPart = (name) => {
  const { shelf } = mecInk;
  if (!mecShelves[shelf]) {
    mecShelves[shelf] = {};
    for (const forge of MEC_FORGES) forge();
  }
  return mecShelves[shelf][name];
};
const MEC_FORGES = [];

/* une pièce de membre, longue de 0,8 dans l'atelier : elle s'étire d'une articulation à l'autre */
const MEC_LONG = 0.8;
const mecLimb = (pen, name, from, to, u, side) => {
  pen.save();
  pen.translate(from.x, from.y);
  pen.rotate(Math.atan2(to.y - from.y, to.x - from.x));
  pen.scale(Math.hypot(to.x - from.x, to.y - from.y) / MEC_LONG, u * side);
  mecPut(pen, name);
  pen.restore();
};

MEC_FORGES.push(() => {
  const px = 190;
  mecPaint("thigh", [-0.16, -0.32, 1, 0.32], px, (pen) => {
    mecPiece(pen, [
      [-0.03, -0.14],
      [0.1, -0.205],
      [0.52, -0.195],
      [0.8, -0.12],
      [0.8, 0.11],
      [0.5, 0.17],
      [0.08, 0.18],
      [-0.03, 0.12],
    ]);
    mecPanel(pen, [
      [0.1, -0.15],
      [0.5, -0.145],
      [0.66, -0.07],
      [0.48, 0.0],
      [0.14, 0.01],
    ]);
    mecPanel(
      pen,
      [
        [0.16, 0.05],
        [0.48, 0.04],
        [0.62, 0.09],
        [0.46, 0.13],
        [0.14, 0.135],
      ],
      mecInk.fold,
    );
    mecLine(pen, [
      [0.16, -0.105],
      [0.44, -0.1],
    ]);
  });
  mecPaint("shin", [-0.2, -0.32, 1, 0.32], px, (pen) => {
    mecPiece(pen, [
      [0.04, -0.12],
      [0.2, -0.2],
      [0.46, -0.185],
      [0.8, -0.115],
      [0.8, 0.115],
      [0.42, 0.155],
      [0.2, 0.17],
      [0.04, 0.12],
    ]);
    /* la lame du tibia */
    mecPanel(
      pen,
      [
        [0.14, -0.07],
        [0.4, -0.1],
        [0.76, -0.03],
        [0.76, 0.03],
        [0.4, 0.07],
        [0.14, 0.05],
      ],
      mecInk.fold,
    );
    for (const x of [0.52, 0.6, 0.68])
      mecLine(
        pen,
        [
          [x, -0.045],
          [x + 0.035, 0],
          [x, 0.045],
        ],
        0.01,
        0.8,
      );
    mecJoint(pen, 0, 0, 0.145);
  });
  mecPaint("boot", [-0.4, -0.4, 0.56, 0.24], px, (pen) => {
    mecPiece(pen, [
      [-0.17, -0.2],
      [0.12, -0.2],
      [0.2, -0.06],
      [0.36, -0.01],
      [0.37, 0.07],
      [-0.21, 0.07],
      [-0.22, -0.05],
    ]);
    mecPanel(
      pen,
      [
        [-0.1, -0.14],
        [0.07, -0.14],
        [0.13, -0.03],
        [-0.12, -0.03],
      ],
      mecInk.fold,
    );
    mecLine(
      pen,
      [
        [-0.14, 0.035],
        [0.29, 0.035],
      ],
      0.018,
    );
  });
  mecPaint("upper", [-0.2, -0.28, 1, 0.28], px, (pen) => {
    mecPiece(pen, [
      [0, -0.11],
      [0.4, -0.135],
      [0.8, -0.09],
      [0.8, 0.09],
      [0.4, 0.125],
      [0, 0.1],
    ]);
    mecPanel(
      pen,
      [
        [0.28, -0.08],
        [0.66, -0.06],
        [0.66, 0.05],
        [0.28, 0.07],
      ],
      mecInk.fold,
    );
    for (const x of [0.4, 0.52])
      mecLine(
        pen,
        [
          [x, -0.05],
          [x, 0.045],
        ],
        0.009,
        0.6,
      );
  });
  mecPaint("fore", [-0.2, -0.36, 1, 0.36], px, (pen) => {
    mecPiece(
      pen,
      [
        [0.02, -0.09],
        [0.24, -0.165],
        [0.7, -0.185],
        [0.8, -0.15],
        [0.8, 0.15],
        [0.7, 0.175],
        [0.24, 0.145],
        [0.02, 0.085],
      ],
      0.02,
      1,
    );
    mecPanel(pen, [
      [0.24, -0.12],
      [0.62, -0.135],
      [0.66, -0.02],
      [0.28, -0.02],
    ]);
    /* les tuyères de l'avant-bras */
    for (const x of [0.3, 0.42, 0.54])
      mecLine(
        pen,
        [
          [x, 0.04],
          [x + 0.05, 0.1],
        ],
        0.012,
        0.85,
      );
    /* le logement du poing : on le voit quand la main est partie */
    pen.beginPath();
    pen.ellipse(0.78, 0, 0.055, 0.135, 0, 0, Math.PI * 2);
    mecRim(pen, 0.024);
    pen.fillStyle = mecInk.port;
    pen.fill();
    pen.beginPath();
    pen.ellipse(0.785, 0, 0.026, 0.07, 0, 0, Math.PI * 2);
    pen.fillStyle = mecInk.white;
    pen.fill();
    mecJoint(pen, 0, 0, 0.115);
  });
  /* l'épaulière : une coque ronde, comme la lune qui passe devant le soleil */
  mecPaint("pad", [-0.44, -0.5, 0.52, 0.4], px, (pen) => {
    const shell = () => {
      pen.beginPath();
      pen.moveTo(-0.24, 0.14);
      pen.quadraticCurveTo(-0.29, -0.24, 0.03, -0.29);
      pen.quadraticCurveTo(0.34, -0.25, 0.32, 0.1);
      pen.lineTo(0.24, 0.24);
      pen.quadraticCurveTo(0.03, 0.06, -0.24, 0.14);
      pen.closePath();
    };
    shell();
    mecRim(pen, 0.024, 1, [0, -0.29, 0, 0.24]);
    pen.fillStyle = mecInk.black;
    pen.fill();
    pen.beginPath();
    pen.moveTo(-0.15, 0.03);
    pen.quadraticCurveTo(-0.16, -0.17, 0.03, -0.2);
    pen.quadraticCurveTo(0.22, -0.17, 0.22, 0.07);
    pen.quadraticCurveTo(0.03, -0.05, -0.15, 0.03);
    pen.closePath();
    pen.fillStyle = mecInk.fold;
    pen.fill();
    pen.strokeStyle = mecInk.seam;
    pen.lineWidth = 0.014;
    pen.stroke();
    pen.beginPath();
    pen.arc(0.04, -0.075, 0.085, -2.3, 0.5);
    mecRim(pen, 0.016);
  });
  /* un halo doux, pour les yeux, le réacteur et les chocs */
  mecPaint("halo", [-1, -1, 1, 1], 64, (pen) => {
    const glow = pen.createRadialGradient(0, 0, 0, 0, 0, 1);
    const [heart, mid, far] = mecInk.halo;
    glow.addColorStop(0, `rgba(${heart},.95)`);
    glow.addColorStop(0.25, `rgba(${mid},.55)`);
    glow.addColorStop(1, `rgba(${far},0)`);
    pen.fillStyle = glow;
    pen.fillRect(-1, -1, 2, 2);
  });
  /* la galaxie du réacteur : deux bras d'étoiles autour de la couronne */
  mecPaint("galaxy", [-1, -1, 1, 1], 130, (pen) => {
    const glow = pen.createRadialGradient(0, 0, 0.3, 0, 0, 1);
    const [heart, mid, edge] = mecInk.core;
    glow.addColorStop(0, `rgba(${heart},${0.85 * mecInk.calm})`);
    glow.addColorStop(0.35, `rgba(${mid},${0.42 * mecInk.calm ** 2})`);
    glow.addColorStop(1, `rgba(${edge},0)`);
    pen.fillStyle = glow;
    pen.fillRect(-1, -1, 2, 2);
    pen.globalCompositeOperation = "lighter";
    /* la couronne solaire : des rayons fins et inégaux. Sa galaxie à elle est dans la carrosserie */
    if (mecInk.corona) return paintCorona(pen);
    if (mecInk.sky.galaxy) return;
    for (let i = 0; i < 420; i++) {
      const far = 0.36 + 0.6 * mecRandom(i * 1.7) ** 1.3;
      const loose = (mecRandom(i * 4.1) - 0.5) * 0.9;
      const angle = (i % 2) * Math.PI + (far - 0.36) * 4.6 + loose * (0.5 + far * 0.5);
      const size = 0.006 + 0.016 * mecRandom(i * 9.3) ** 3;
      pen.globalAlpha = 0.35 + 0.65 * (1 - far) + 0.15 * mecRandom(i);
      mecDot(pen, Math.cos(angle) * far, Math.sin(angle) * far, size, mecInk.coreStars[i % 4]);
    }
  });
  /* le disque noir, son anneau, et l'éclat du « diamant » : la seule goutte d'or du robot */
  mecPaint("disc", [-1.7, -1.7, 1.7, 1.7], 70, (pen) => {
    pen.beginPath();
    pen.arc(0, 0, 1, 0, Math.PI * 2);
    mecRim(pen, 0.09);
    pen.fillStyle = mecInk.disc;
    pen.fill();
    pen.beginPath();
    pen.arc(0, 0, 1, -1.35, 0.3);
    mecRim(pen, 0.14);
    const flare = pen.createRadialGradient(0.8, -0.62, 0, 0.8, -0.62, 0.72);
    const [flash, warm, fade] = mecInk.flare;
    flare.addColorStop(0, flash);
    flare.addColorStop(0.2, warm);
    flare.addColorStop(1, `rgba(${fade},0)`);
    pen.globalCompositeOperation = "lighter";
    pen.fillStyle = flare;
    pen.fillRect(-0.1, -1.6, 1.8, 1.8);
  });
});

const paintCorona = (pen) => {
  const [flash, warm, fade] = mecInk.flare;
  for (let i = 0; i < 72; i++) {
    const angle = (i / 72) * Math.PI * 2 + 0.06 * mecRandom(i + 4);
    const long = 0.52 + 0.46 * mecRandom(i * 2.7) ** 2 + (i % 18 ? 0 : 0.1);
    const ray = pen.createRadialGradient(0, 0, 0.38, 0, 0, long);
    ray.addColorStop(0, i % 3 ? warm : flash);
    ray.addColorStop(1, `rgba(${fade},0)`);
    pen.globalAlpha = 0.35 + 0.5 * mecRandom(i + 60);
    pen.fillStyle = ray;
    mecTrace(pen, [
      [Math.cos(angle - 0.045) * 0.36, Math.sin(angle - 0.045) * 0.36],
      [Math.cos(angle) * long, Math.sin(angle) * long],
      [Math.cos(angle + 0.045) * 0.36, Math.sin(angle + 0.045) * 0.36],
    ]);
    pen.fill();
  }
};

/* le réacteur : l'éclipse, et la galaxie qui tourne autour */
SWB.render.mecCore = function (pen, x, y, r) {
  const now = reducedMotion ? 0 : game.vt;
  const beat = 1 + 0.07 * Math.sin(now / 420);
  pen.save();
  pen.translate(x, y);
  pen.save();
  pen.globalCompositeOperation = "lighter";
  pen.rotate(now / 1500);
  pen.scale(r * 2.5 * beat, r * 2.5 * beat);
  mecPut(pen, "galaxy");
  pen.restore();
  pen.scale(r, r);
  mecPut(pen, "disc");
  pen.restore();
};

/* ----- jambes et bras ----- */

const mecLeg = (pen, hip, limb, side, u) => {
  const top = { x: hip.x + side * 0.15 * u, y: hip.y + 0.06 * u };
  const knee = { x: limb.kx, y: limb.ky };
  const foot = { x: limb.fx, y: limb.fy - 0.08 * u };
  mecLimb(pen, "thigh", top, knee, u, side);
  pen.save();
  pen.translate(limb.fx, limb.fy);
  pen.scale(side * u, u);
  mecPut(pen, "boot");
  pen.restore();
  mecLimb(pen, "shin", knee, foot, u, side);
  cosmosLine(pen, hip.x, hip.y, u, 0.27 * u, [top, knee, foot]);
};

/* un bras. `away` : le poing est parti, l'avant-bras montre son logement */
SWB.render.mecArm = function (pen, { shoulder, elbow, hand, wrist, u, side, away }) {
  const end = away ? hand : wrist || { x: lerp(elbow.x, hand.x, 0.72), y: lerp(elbow.y, hand.y, 0.72) };
  pen.save();
  pen.lineCap = pen.lineJoin = "round";
  mecLimb(pen, "upper", shoulder, elbow, u, side);
  pen.save();
  pen.translate(shoulder.x, shoulder.y);
  pen.rotate(clamp(Math.atan2(elbow.y - shoulder.y, side * (elbow.x - shoulder.x)) - 1, -0.7, 0.4) * side * 0.4);
  pen.scale(side * 0.92 * u, 0.92 * u);
  mecPut(pen, "pad");
  pen.restore();
  mecLimb(pen, "fore", elbow, end, u, side);
  const top = { x: shoulder.x + side * 0.03 * u, y: shoulder.y - 0.1 * u };
  cosmosLine(pen, shoulder.x, shoulder.y, u, 0.21 * u, [top, elbow, end]);
  if (away) {
    pen.globalCompositeOperation = "lighter";
    pen.translate(end.x, end.y);
    pen.scale(0.42 * u, 0.42 * u);
    mecPut(pen, "halo");
  }
  pen.restore();
};

/* ----- le buste ----- */

/* le liseré de la coque, posé autour de son contour */
SWB.render.mecEdge = function (pen, path, u) {
  const w = 0.022 * u;
  const base = pen.globalAlpha;
  pen.save();
  for (const [color, width, power] of mecInk.edge) {
    pen.globalAlpha = base * power;
    pen.strokeStyle = color;
    pen.lineWidth = w * width;
    pen.stroke(path);
  }
  pen.restore();
};

const pelvis = (hip, u, slim = 1) =>
  [
    [-0.36, -0.16],
    [0.36, -0.16],
    [0.42, 0.06],
    [0.16, 0.2],
    [0, 0.32],
    [-0.16, 0.2],
    [-0.42, 0.06],
  ].map(([x, y]) => [hip.x + x * slim * u, hip.y + y * u]);

SWB.render.mecOutfit = function (pen, e, t, at, legs) {
  const { u, front } = t;
  const hip = t.hip || { x: t.cbx, y: t.bot };
  legs((limb, side) => mecLeg(pen, hip, limb, side, u));
  const point = (row, x) => {
    const { x: px, y: py } = at(row, x);
    return [px, py];
  };
  const both = (draw) => [-1, 1].forEach(draw);
  pen.save();
  pen.lineJoin = pen.lineCap = "round";
  /* le bassin, sous la taille ; de profil, il s'affine comme le buste */
  const slim = t.SV ? 0.62 : 1 - 0.3 * (t.YAW || 0);
  mecPiece(pen, pelvis(hip, u, slim), 0.02 * u);
  mecPanel(
    pen,
    [
      [hip.x - 0.1 * u, hip.y + 0.0 * u],
      [hip.x + 0.1 * u, hip.y + 0.0 * u],
      [hip.x, hip.y + 0.22 * u],
    ],
    mecInk.fold,
    0.014 * u,
  );
  both((side) =>
    mecLine(
      pen,
      [
        [hip.x + side * 0.33 * slim * u, hip.y - 0.02 * u],
        [hip.x + side * 0.17 * slim * u, hip.y + 0.11 * u],
      ],
      0.013 * u,
    ),
  );
  if (torsoPath) {
    SWB.render.mecEdge(pen, torsoPath, u);
    pen.fillStyle = mecInk.black;
    pen.fill(torsoPath);
    /* les plaques ne dépassent pas de la coque */
    pen.clip(torsoPath);
  }
  const seam = 0.015 * u;
  if (front) {
    /* deux plaques de poitrine, creusées autour du réacteur */
    both((side) => {
      mecPanel(
        pen,
        [point(0.07, side * 0.2), point(0.07, side * 0.86), point(0.34, side * 0.86), point(0.5, side * 0.36)],
        mecInk.plate,
        seam,
      );
      mecPanel(pen, [point(0.12, side * 0.5), point(0.11, side * 0.8), point(0.28, side * 0.78)], mecInk.fold, seam);
      mecLine(pen, [point(0.36, side * 0.92), point(0.53, side * 0.42)], 0.014 * u);
      /* les flancs */
      mecPanel(
        pen,
        [point(0.46, side * 0.95), point(0.6, side * 0.6), point(0.9, side * 0.7), point(0.9, side * 1)],
        mecInk.fold,
        seam,
      );
    });
    /* le ventre : trois lames qui coulissent */
    for (const row of [0.58, 0.71, 0.84]) {
      const wide = 0.5 - (row - 0.58) * 0.3;
      mecPanel(
        pen,
        [
          point(row, -wide),
          point(row + 0.035, 0),
          point(row, wide),
          point(row + 0.095, wide * 0.9),
          point(row + 0.13, 0),
          point(row + 0.095, -wide * 0.9),
        ],
        mecInk.plate,
        seam,
      );
    }
  } else {
    /* le dos : la colonne, les omoplates et deux tuyères */
    both((side) => {
      mecPanel(
        pen,
        [point(0.08, side * 0.24), point(0.08, side * 0.88), point(0.5, side * 0.82), point(0.6, side * 0.4)],
        mecInk.plate,
        seam,
      );
      mecLine(pen, [point(0.52, side * 0.9), point(0.63, side * 0.42)], 0.014 * u);
      const [nx, ny] = point(0.27, side * 0.62);
      mecPiece(
        pen,
        [
          [nx - 0.085 * u, ny - 0.2 * u],
          [nx + 0.085 * u, ny - 0.2 * u],
          [nx + 0.115 * u, ny + 0.13 * u],
          [nx - 0.115 * u, ny + 0.13 * u],
        ],
        0.014 * u,
      );
      for (const y of [-0.12, -0.05, 0.02])
        mecLine(
          pen,
          [
            [nx - 0.05 * u, ny + y * u],
            [nx + 0.05 * u, ny + y * u],
          ],
          0.009 * u,
          0.6,
        );
      pen.beginPath();
      pen.ellipse(nx, ny + 0.13 * u, 0.1 * u, 0.035 * u, 0, 0, Math.PI * 2);
      pen.fillStyle = mecInk.port;
      pen.fill();
      mecRim(pen, 0.012 * u);
      mecPanel(
        pen,
        [point(0.68, side * 0.24), point(0.66, side * 0.9), point(0.92, side * 0.94), point(0.92, side * 0.24)],
        mecInk.fold,
        seam,
      );
    });
    for (const row of [0.6, 0.71, 0.82, 0.93])
      mecPanel(
        pen,
        [point(row, -0.2), point(row, 0.2), point(row + 0.075, 0.13), point(row + 0.075, -0.13)],
        mecInk.plate,
        seam,
      );
  }
  /* le col */
  const neck = at(0, 0);
  pen.beginPath();
  pen.ellipse(neck.x, neck.y + 0.05 * u, 0.24 * u, 0.075 * u, 0, 0, Math.PI * 2);
  mecRim(pen, 0.018 * u);
  pen.fillStyle = mecInk.black;
  pen.fill();
  pen.restore();
};

/* ce qui vit sur le buste : le ciel, le réacteur, la colonne et les tuyères. `side` : de profil, tourné vers ce côté */
SWB.render.mecAliveTrunk = function (pen, { neck, hip, u, path, front, wide, side }) {
  const at = (row, x) => ({
    x: lerp(neck.x, hip.x, row) + x * lerp(wide, 0.34 * u, row),
    y: lerp(neck.y, hip.y + 0.04 * u, row),
  });
  const core = side ? at(0.31, side * 0.8) : at(front ? 0.31 : 0.33, 0);
  if (path) {
    const fill = (ink) => {
      pen.fillStyle = ink;
      pen.fill(path);
      if (!side) {
        /* le bassin, sous le bord du buste */
        mecTrace(pen, pelvis({ x: hip.x, y: hip.y + 0.045 * u }, u * 0.94).slice(2));
        pen.fill();
      }
    };
    mecCosmos(pen, hip.x, hip.y, u, fill, { x: core.x, y: core.y });
  }
  if (side) {
    pen.save();
    pen.translate(core.x, core.y);
    pen.scale(0.42, 1);
    SWB.render.mecCore(pen, 0, 0, 0.15 * u);
    pen.restore();
    return;
  }
  SWB.render.mecCore(pen, core.x, core.y, u * (front ? 0.15 : 0.21));
  if (front) return;
  /* une lueur remonte les vertèbres */
  const now = reducedMotion ? 500 : game.vt;
  const lit = 3 - (Math.floor(now / 150) % 6);
  pen.save();
  pen.globalCompositeOperation = "lighter";
  for (let i = 0; i < 4; i++) {
    if (i !== lit && i !== lit + 1) continue;
    const bone = at(0.635 + i * 0.11, 0);
    pen.save();
    pen.globalAlpha *= i === lit ? 0.95 : 0.45;
    pen.translate(bone.x, bone.y);
    pen.scale(0.22 * u, 0.09 * u);
    mecPut(pen, "halo");
    pen.restore();
  }
  for (const side of [-1, 1]) {
    const jet = at(0.27, side * 0.62);
    pen.save();
    pen.translate(jet.x, jet.y + 0.15 * u);
    pen.rotate(Math.PI / 2);
    pen.scale((0.085 + 0.025 * Math.sin(now / 37 + side)) * u, 0.13 * u);
    pen.scale(-1, 1);
    mecPut(pen, "flame");
    pen.restore();
  }
  pen.restore();
};

/* ----- la tête ----- */

const MEC_EAR = [
  [0.96, -0.2],
  [1.02, -0.62],
  [1.42, -1.62],
  [1.24, -0.52],
  [1.12, 0.06],
];
const MEC_SKULL = [
  [-0.5, -0.86],
  [0.5, -0.86],
  [0.88, -0.46],
  [0.96, 0.1],
  [0.8, 0.58],
  [0.4, 0.98],
  [-0.4, 0.98],
  [-0.8, 0.58],
  [-0.96, 0.1],
  [-0.88, -0.46],
];

MEC_FORGES.push(() => {
  const box = [-1.75, -1.95, 1.75, 1.35];
  /* les oreilles et leurs deux lames, vues derrière le crâne */
  const ears = (pen) => {
    for (const side of [-1, 1]) {
      mecPiece(
        pen,
        [
          [side * 0.84, -0.2],
          [side * 1.02, -0.62],
          [side * 1.42, -1.62],
          [side * 1.24, -0.52],
          [side * 1.12, 0.06],
        ],
        0.03,
      );
      mecLine(
        pen,
        [
          [side * 1.06, -0.4],
          [side * 1.27, -1.05],
        ],
        0.022,
        0.9,
      );
      mecJoint(pen, side * 0.98, 0.04, 0.22);
    }
  };
  const skull = (pen) => {
    pen.save();
    pen.lineJoin = "round";
    mecTrace(pen, MEC_SKULL);
    mecRim(pen, 0.045, 1, [0, -0.86, 0, 0.98]);
    pen.fillStyle = mecInk.black;
    pen.strokeStyle = mecInk.black;
    pen.lineWidth = 0.05;
    pen.fill();
    pen.restore();
  };
  mecPaint("face", box, 110, (pen) => {
    ears(pen);
    skull(pen);
    /* le front, et une petite éclipse au milieu */
    mecPanel(
      pen,
      [
        [-0.36, -0.78],
        [0.36, -0.78],
        [0.2, -0.44],
        [0, -0.34],
        [-0.2, -0.44],
      ],
      mecInk.fold,
      0.03,
    );
    for (const side of [-1, 1]) {
      mecPanel(
        pen,
        [
          [side * 0.44, -0.78],
          [side * 0.8, -0.42],
          [side * 0.74, -0.32],
          [side * 0.28, -0.42],
        ],
        mecInk.plate,
        0.03,
      );
      /* l'orbite */
      mecPanel(
        pen,
        [
          [side * 0.06, -0.16],
          [side * 0.24, -0.33],
          [side * 0.8, -0.36],
          [side * 0.86, -0.02],
          [side * 0.6, 0.2],
          [side * 0.2, 0.16],
        ],
        mecInk.hole,
        0.035,
      );
      /* la joue */
      mecPanel(
        pen,
        [
          [side * 0.88, 0.14],
          [side * 0.74, 0.54],
          [side * 0.52, 0.76],
          [side * 0.54, 0.34],
        ],
        mecInk.plate,
        0.03,
      );
      mecLine(
        pen,
        [
          [side * 0.56, 0.3],
          [side * 0.5, 0.82],
        ],
        0.018,
        0.8,
      );
    }
    /* l'arête du nez */
    mecPanel(
      pen,
      [
        [0, -0.18],
        [0.08, 0.14],
        [0, 0.24],
        [-0.08, 0.14],
      ],
      mecInk.fold,
      0.025,
    );
    /* le logement de la bouche */
    mecPanel(
      pen,
      [
        [-0.43, 0.36],
        [0.43, 0.36],
        [0.36, 0.74],
        [0.2, 0.84],
        [-0.2, 0.84],
        [-0.36, 0.74],
      ],
      mecInk.hole,
      0.035,
    );
    pen.save();
    pen.translate(0, -0.58);
    pen.scale(0.115, 0.115);
    mecPut(pen, "disc");
    pen.restore();
  });
  mecPaint("nape", box, 110, (pen) => {
    ears(pen);
    skull(pen);
    for (const side of [-1, 1]) {
      mecPanel(
        pen,
        [
          [side * 0.12, -0.8],
          [side * 0.46, -0.8],
          [side * 0.8, -0.42],
          [side * 0.86, 0.06],
          [side * 0.52, 0.06],
          [side * 0.42, -0.36],
          [side * 0.12, -0.52],
        ],
        mecInk.plate,
        0.03,
      );
      mecPanel(
        pen,
        [
          [side * 0.86, 0.16],
          [side * 0.72, 0.56],
          [side * 0.4, 0.86],
          [side * 0.34, 0.48],
          [side * 0.52, 0.16],
        ],
        mecInk.fold,
        0.03,
      );
      for (const y of [0.32, 0.44, 0.56])
        mecLine(
          pen,
          [
            [side * 0.5, y],
            [side * 0.68, y - 0.03],
          ],
          0.018,
          0.8,
        );
    }
    /* le câble de la nuque */
    for (const y of [0.52, 0.66, 0.8])
      mecPanel(
        pen,
        [
          [-0.18, y],
          [0.18, y],
          [0.14, y + 0.09],
          [-0.14, y + 0.09],
        ],
        mecInk.plate,
        0.022,
      );
  });
});

SWB.render.mecHead = function (pen, x, y, r, front, side) {
  pen.save();
  pen.translate(x, y);
  pen.scale(r * (side || 1), r);
  mecPut(pen, side ? "profile" : front ? "face" : "nape");
  pen.restore();
};

/* le tour de la tête, pour que les bras passent derrière */
SWB.render.mecHeadPaths = (x, y, r) =>
  [-1, 1].map((side) => {
    const path = new Path2D();
    for (const [px, py] of MEC_EAR) path.lineTo(x + side * px * r, y + py * r);
    path.closePath();
    return path;
  });

/* de profil, tourné vers la droite */
const MEC_PROFILE = [
  [-0.6, -0.8],
  [0.2, -0.88],
  [0.62, -0.64],
  [0.84, -0.3],
  [0.92, 0.12],
  [0.82, 0.3],
  [0.86, 0.48],
  [0.74, 0.84],
  [0.34, 0.98],
  [-0.06, 0.74],
  [-0.6, 0.62],
  [-0.92, 0.16],
  [-0.92, -0.34],
];
MEC_FORGES.push(() =>
  mecPaint("profile", [-1.75, -1.95, 1.75, 1.35], 110, (pen) => {
    mecPiece(pen, MEC_PROFILE, 0.045);
    mecPanel(
      pen,
      [
        [-0.56, -0.7],
        [0.16, -0.78],
        [0.52, -0.56],
        [0.62, -0.42],
        [0.1, -0.4],
        [-0.74, -0.3],
      ],
      mecInk.plate,
      0.03,
    );
    mecPanel(
      pen,
      [
        [0.3, -0.26],
        [0.8, -0.3],
        [0.86, 0.02],
        [0.5, 0.16],
        [0.28, 0.02],
      ],
      mecInk.hole,
      0.035,
    );
    mecPanel(
      pen,
      [
        [0.42, 0.36],
        [0.82, 0.36],
        [0.72, 0.8],
        [0.36, 0.86],
      ],
      mecInk.hole,
      0.035,
    );
    mecPanel(
      pen,
      [
        [-0.8, 0.14],
        [-0.3, 0.3],
        [0.22, 0.3],
        [0.2, 0.8],
        [-0.06, 0.66],
        [-0.56, 0.54],
      ],
      mecInk.fold,
      0.03,
    );
    mecPiece(
      pen,
      [
        [-0.2, -0.1],
        [-0.3, -0.6],
        [-0.86, -1.5],
        [-0.04, -0.66],
        [0.08, -0.06],
      ],
      0.03,
    );
    mecJoint(pen, -0.08, 0.02, 0.26);
  }),
);

/* les yeux : deux optiques qui balaient, se ferment comme un obturateur et changent de forme avec l'humeur */
const mecEye = (pen, side, mood, blink) => {
  const eye = (points) => points.forEach(([x, y], i) => (i ? pen.lineTo(side * x, y) : pen.moveTo(side * x, y)));
  if (mood === "out") {
    eye([
      [0.24, -0.26],
      [0.36, -0.14],
      [0.62, 0.12],
      [0.68, 0.06],
      [0.42, -0.2],
      [0.3, -0.32],
    ]);
    pen.closePath();
    eye([
      [0.62, -0.28],
      [0.68, -0.22],
      [0.32, 0.12],
      [0.26, 0.06],
    ]);
    return pen.closePath();
  }
  const shape =
    mood === "joy" || mood === "grin"
      ? [
          [0.16, 0.06],
          [0.4, -0.27],
          [0.56, -0.27],
          [0.78, 0.02],
          [0.66, 0.05],
          [0.49, -0.12],
          [0.42, -0.12],
          [0.26, 0.1],
        ]
      : mood === "hit" || mood === "breath"
        ? [
            [0.18, -0.02],
            [0.74, -0.16],
            [0.76, -0.06],
            [0.2, 0.08],
          ]
        : mood === "sad"
          ? [
              [0.16, -0.16],
              [0.36, -0.18],
              [0.78, 0.02],
              [0.6, 0.12],
              [0.24, 0.08],
            ]
          : mood === "shock"
            ? [
                [0.26, -0.26],
                [0.64, -0.28],
                [0.78, -0.08],
                [0.62, 0.12],
                [0.28, 0.1],
                [0.17, -0.07],
              ]
            : mood === "hard"
              ? [
                  [0.13, 0.0],
                  [0.78, -0.26],
                  [0.72, -0.02],
                  [0.34, 0.1],
                ]
              : [
                  [0.13, -0.04],
                  [0.3, -0.19],
                  [0.8, -0.28],
                  [0.74, -0.03],
                  [0.52, 0.09],
                  [0.24, 0.07],
                ];
  eye(blink ? shape.map(([x, y]) => [x, -0.05 + (y + 0.05) * blink]) : shape);
  pen.closePath();
};

SWB.render.mecEyes = function (pen, now, mood) {
  const turn = now % 4600;
  /* l'obturateur : deux battements secs de temps en temps */
  const shut = !reducedMotion && !["out", "hit"].includes(mood) && (turn < 130 || (turn > 210 && turn < 300));
  const flicker = mood === "out" ? (Math.sin(now / 47) * Math.sin(now / 113) > 0.2 ? 0.25 : 0.8) : 1;
  pen.save();
  pen.globalAlpha *= flicker;
  pen.save();
  pen.globalCompositeOperation = "lighter";
  for (const side of [-1, 1]) {
    pen.save();
    pen.translate(side * 0.46, -0.08);
    pen.scale(0.62, 0.42);
    mecPut(pen, "halo");
    pen.restore();
  }
  pen.restore();
  pen.beginPath();
  for (const side of [-1, 1]) mecEye(pen, side, mood, shut ? 0.16 : 0);
  pen.fillStyle = mecInk.eye[0];
  pen.fill();
  pen.strokeStyle = mecInk.eye[1];
  pen.lineWidth = 0.035;
  pen.stroke();
  if (!shut && ["base", "hard", "shock", "sad"].includes(mood)) {
    /* la pupille cherche sa cible, une ligne de lecture descend dans l'optique */
    const look = reducedMotion ? 0 : 0.09 * Math.sin(now / 900) + 0.04 * Math.sin(now / 370);
    const scan = reducedMotion ? 0.5 : (now / 900) % 1;
    pen.save();
    pen.clip();
    pen.fillStyle = mecInk.eye[2];
    pen.beginPath();
    for (const side of [-1, 1]) {
      pen.moveTo(side * 0.46 + look + 0.1, -0.08);
      pen.arc(side * 0.46 + look, -0.08, 0.1, 0, Math.PI * 2);
    }
    pen.rect(-0.9, -0.3 + scan * 0.45, 1.8, 0.022);
    pen.fill();
    pen.fillStyle = "#ffffff";
    pen.beginPath();
    for (const side of [-1, 1]) {
      pen.moveTo(side * 0.46 + look + 0.045, -0.08);
      pen.arc(side * 0.46 + look, -0.08, 0.045, 0, Math.PI * 2);
    }
    pen.fill();
    pen.restore();
  }
  pen.restore();
};

/* la bouche : neuf barres de lumière. Elles ondulent, sourient, se figent, ou battent quand il parle */
SWB.render.mecMouth = function (pen, now, mood, talking) {
  if (reducedMotion) now = 300;
  pen.beginPath();
  for (let i = -4; i <= 4; i++) {
    const far = Math.abs(i) / 4;
    const wave = Math.abs(Math.sin(now / 95 + i * 1.9) * Math.sin(now / 61 + i * 0.7));
    let high = 0.045 + 0.03 * (0.5 + 0.5 * Math.sin(now / 420 + i * 0.8));
    let low = 0.6;
    if (talking) high = 0.04 + 0.15 * wave;
    else if (mood === "joy" || mood === "grin") {
      low = 0.66 - 0.17 * far * far;
      high = mood === "grin" ? 0.13 - 0.07 * far : 0.075 - 0.03 * far;
    } else if (mood === "hit") high = 0.03 + 0.12 * (Math.abs(i) % 2);
    else if (mood === "shock") high = 0.17 * Math.sqrt(1 - Math.min(1, far * 1.6) ** 2) + 0.02;
    else if (mood === "sad") low = 0.53 + 0.13 * far * far;
    else if (mood === "out") high = 0.018;
    else if (mood === "hard") high = 0.03 + 0.085 * (1 - far);
    pen.rect(i * 0.078 - 0.026, low - high, 0.052, high * 2);
  }
  pen.fillStyle = mecInk.mouth[0];
  pen.fill();
  pen.strokeStyle = mecInk.mouth[1];
  pen.lineWidth = 0.03;
  pen.stroke();
};

/* ce qui vit sur la tête : le ciel dans le crâne, puis le visage, ou l'éclipse à l'arrière */
SWB.render.mecAliveHead = function (
  pen,
  x,
  y,
  r,
  { front, side, mood = "base", talking = false, shift = 0, hurt = 0 },
) {
  pen.save();
  pen.translate(x, y);
  pen.scale(r * (side || 1), r);
  /* sa galaxie tourne autour de l'éclipse du front, ou de celle de la nuque */
  const core = front || side ? { x: 0, y: -0.58, u: 0.8 } : { x: 0, y: -0.06, u: 1 };
  const fill = (ink) => {
    pen.fillStyle = ink;
    mecTrace(pen, side ? MEC_PROFILE : MEC_SKULL);
    if (front && !side) {
      /* pas de ciel dans les optiques ni dans la bouche */
      for (const side of [-1, 1]) {
        pen.moveTo(side * 0.06, -0.16);
        for (const [px, py] of [
          [0.24, -0.33],
          [0.8, -0.36],
          [0.86, -0.02],
          [0.6, 0.2],
          [0.2, 0.16],
        ])
          pen.lineTo(side * px, py);
        pen.closePath();
      }
      pen.rect(-0.38, 0.38, 0.76, 0.4);
    }
    pen.fill("evenodd");
  };
  mecCosmos(pen, 0, 2.6, 2, fill, core);
  if (hurt > 0) {
    /* touché : la carrosserie rougit, comme tous les boxeurs */
    mecTrace(pen, side ? MEC_PROFILE : MEC_SKULL);
    pen.fillStyle = `rgba(255,40,70,${hurt * 0.5})`;
    pen.fill();
  }
  if (side) {
    pen.beginPath();
    for (const [i, point] of [
      [0.42, -0.06],
      [0.82, -0.2],
      [0.82, -0.02],
      [0.54, 0.08],
    ].entries())
      pen[i ? "lineTo" : "moveTo"](...point);
    pen.closePath();
    for (let i = 0; i < 4; i++) pen.rect(0.46 + i * 0.085, 0.58 - 0.07, 0.05, 0.14);
    pen.fillStyle = mecInk.eye[0];
    pen.fill();
    pen.strokeStyle = mecInk.eye[1];
    pen.lineWidth = 0.035;
    pen.stroke();
  } else if (front) {
    pen.translate(shift, 0);
    SWB.render.mecEyes(pen, game.vt, mood);
    SWB.render.mecMouth(pen, game.vt, mood, talking);
  } else SWB.render.mecCore(pen, 0, -0.06, 0.3);
  pen.restore();
};

/* la tête seule : vignettes et portraits */
SWB.render.mecPortrait = function (pen, version, x, y, r, mood = "base") {
  mecTint(version);
  SWB.render.mecHead(pen, x, y, r, true);
  SWB.render.mecAliveHead(pen, x, y, r, { front: true, mood });
};
