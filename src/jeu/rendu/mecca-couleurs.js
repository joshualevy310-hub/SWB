/* Mecca-2099, ses trois versions : même carrosserie, mêmes poings, d'autres couleurs et un autre ciel.
   Obsidienne : noyé de violet. Éclipse : noir, seul l'or de la couronne solaire le dessine. Hémorragique : noir, une
   galaxie rouge tourne dedans. La version portée est nommée dans la tenue (`whole.look.mec`, donnees/tenues.js). */

const MEC_THEMES = {
  obs: {
    black: "#030206",
    plate: "#0b0813",
    fold: "#181128",
    seam: "#3d2a6b",
    hole: "#010003",
    spark: "#b48bff",
    /* force des petits traits gravés dans les plaques */
    calm: 1,
    white: "#f7f0ff",
    /* un trait de lumière : couleur, largeur, force */
    rim: [
      ["#5a1fd0", 4.4, 0.22],
      ["#8b45ff", 2.2, 0.5],
      ["#b48bff", 1.05, 1],
      ["#f7f0ff", 0.4, 0.9],
    ],
    edge: [
      ["#5a1fd0", 4.4, 0.25],
      ["#8b45ff", 2.3, 0.55],
      ["#b48bff", 1.1, 1],
    ],
    /* tuyères et logement des poings */
    port: "#6a28f0",
    halo: ["214,176,255", "150,80,255", "90,20,220"],
    core: ["176,96,255", "110,40,235", "80,10,200"],
    coreStars: ["#ffffff", "#d9b8ff", "#a56bff", "#ff9df0"],
    disc: "#010002",
    flare: ["#fffdf4", "#ffd27a", "255,170,40"],
    eye: ["#e9d9ff", "#a35bff", "#4a12c4"],
    mouth: ["#c79bff", "rgba(139,69,255,.55)"],
    dot: "#c79bff",
    flame: ["110,30,235", "168,70,255", "255,120,235", "255,246,255"],
    shard: ["#e2ccff", "#ffd27a"],
    pit: ["4,1,10", "20,6,50", "60,20,150"],
    dust: ["#8a78ad", "#c6b3ea"],
    stone: "#0d0918",
    text: "#d3b8ff",
    hand: { skinHead: "#0d0819", handInk: "#a678ff" },
    sky: {
      glow: [
        [0, "rgba(40,8,120,0)"],
        [0.24, "rgba(48,12,140,.1)"],
        [0.4, "rgba(84,24,210,.46)"],
        [0.5, "rgba(116,38,246,.74)"],
        [0.58, "rgba(136,46,236,.42)"],
        [0.72, "rgba(60,14,150,.13)"],
        [1, "rgba(40,8,120,0)"],
      ],
      stars: ["#ffffff", "#e6d3ff", "#c9a4ff", "#ffc9f3"],
      dust: ["112,56,255", "168,60,240", "70,90,255"],
    },
  },
  ecl: {
    black: "#020202",
    plate: "#080706",
    fold: "#110e09",
    seam: "#3a290e",
    hole: "#010100",
    spark: "#ffc04a",
    calm: 0.5,
    /* éclairé d'un seul côté : ce qui reste de lumière dans l'ombre (transparence, en hexadécimal) */
    shade: "30",
    white: "#fff8e6",
    rim: [
      ["#a85c00", 3.4, 0.16],
      ["#d98a14", 1.6, 0.5],
      ["#ffc04a", 0.85, 1],
      ["#fff3cf", 0.34, 0.9],
    ],
    edge: [
      ["#a85c00", 2.8, 0.18],
      ["#e2951c", 1.2, 0.5],
      ["#ffd170", 0.55, 0.9],
    ],
    port: "#e88a08",
    halo: ["255,238,190", "255,170,40", "200,90,0"],
    core: ["255,196,84", "226,132,16", "150,70,0"],
    coreStars: ["#ffffff", "#ffe6a6", "#ffc04a", "#ff9a2e"],
    corona: true,
    disc: "#000000",
    flare: ["#ffffff", "#ffe08a", "255,180,40"],
    eye: ["#ffdf85", "#ff9d0a", "#3a1c00"],
    mouth: ["#ffd170", "rgba(240,150,20,.5)"],
    dot: "#ffcf6b",
    flame: ["190,84,0", "255,150,20", "255,206,90", "255,252,236"],
    shard: ["#ffe6a6", "#ffffff"],
    pit: ["6,4,1", "44,24,2", "150,84,8"],
    dust: ["#8d7a58", "#d8c08e"],
    stone: "#120d05",
    text: "#ffd170",
    hand: { skinHead: "#0c0a06", handInk: "#e2a53a" },
    sky: {
      /* une lame de lumière, comme l'éclat du « diamant » quand le soleil réapparaît */
      glow: [
        [0, "rgba(120,60,0,0)"],
        [0.4, "rgba(150,76,0,0)"],
        [0.47, "rgba(206,116,8,.16)"],
        [0.5, "rgba(255,182,60,.46)"],
        [0.53, "rgba(206,116,8,.16)"],
        [0.6, "rgba(150,76,0,0)"],
        [1, "rgba(120,60,0,0)"],
      ],
      stars: ["#ffffff", "#ffe9b0", "#ffc04a", "#ffdf94"],
      dust: ["190,110,12", "230,150,30", "140,70,4"],
      beat: (now) => 0.9,
      galaxy: { ink: "206,122,14", heart: "255,226,150", stars: ["#fff6da", "#ffd37a", "#e39a2a"] },
    },
  },
  hemo: {
    black: "#030102",
    plate: "#0a0405",
    fold: "#150709",
    seam: "#3b0b12",
    hole: "#020000",
    spark: "#ff3b46",
    calm: 0.5,
    shade: "38",
    white: "#ffe9e6",
    rim: [
      ["#8a0014", 3.6, 0.18],
      ["#d30d26", 1.7, 0.5],
      ["#ff3b46", 0.9, 1],
      ["#ffd2cc", 0.32, 0.85],
    ],
    edge: [
      ["#8a0014", 2.8, 0.2],
      ["#e0142c", 1.2, 0.5],
      ["#ff4a52", 0.55, 0.9],
    ],
    port: "#e0061f",
    halo: ["255,196,190", "255,40,56", "150,0,20"],
    core: ["255,70,72", "214,10,34", "120,0,16"],
    coreStars: ["#ffffff", "#ffc2b8", "#ff4a4f", "#ff8a5c"],
    disc: "#020000",
    flare: ["#fff6f2", "#ff8f7a", "255,40,40"],
    eye: ["#ff4f55", "#ff1f35", "#2a0004"],
    mouth: ["#ff5a5f", "rgba(230,10,40,.5)"],
    dot: "#ff6a6c",
    flame: ["150,0,20", "240,20,40", "255,110,60", "255,240,226"],
    shard: ["#ffb3ab", "#ffffff"],
    pit: ["8,0,1", "50,2,8", "150,8,24"],
    dust: ["#8d6266", "#d9a3a3"],
    stone: "#140507",
    text: "#ff8a8c",
    hand: { skinHead: "#0d0506", handInk: "#e23a48" },
    sky: {
      glow: [
        [0, "rgba(110,0,14,0)"],
        [0.38, "rgba(120,0,16,.05)"],
        [0.47, "rgba(190,4,28,.22)"],
        [0.5, "rgba(226,14,38,.34)"],
        [0.53, "rgba(190,4,28,.22)"],
        [0.62, "rgba(120,0,16,.05)"],
        [1, "rgba(110,0,14,0)"],
      ],
      stars: ["#ffffff", "#ffd9d2", "#ff8f8a", "#ff5a5f"],
      dust: ["200,8,34", "150,0,40", "230,40,20"],
      /* il bat comme un cœur : deux coups, puis un silence */
      beat: (now) => 0.25 + 0.75 * Math.exp(-(now % 1500) / 260) + 0.5 * Math.exp(-((now + 1180) % 1500) / 200),
      galaxy: { ink: "222,14,38", heart: "255,176,150", stars: ["#fff0ec", "#ff9a90", "#ff3b46"] },
    },
  },
};

for (const shelf in MEC_THEMES) MEC_THEMES[shelf].shelf = shelf;

/* la version en cours de dessin : à régler avant chaque pièce, deux Mecca différents peuvent se faire face */
let mecInk = MEC_THEMES.obs;
const mecTint = (name) => (mecInk = MEC_THEMES[name] || MEC_THEMES.obs);
/* ce boxeur est-il un Mecca ? Si oui, on prend ses couleurs */
const mecWorn = (look) => !!look?.mec && !!mecTint(look.mec);

const MEC_FACES = { "f-mecca": "obs", "f-mecca-ecl": "ecl", "f-mecca-hemo": "hemo" };
