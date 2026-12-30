/* Petits bruits de dessin animé fabriqués en direct : poche, cœur, cuisine */

const TOON_SOUNDS = {
  /* la main qui fouille dans le tissu */
  rummage: (loud) => SWB.engine.noise(0.11, 0.2 * loud, 900 + Math.random() * 500, 0.7),
  pop: (loud) => SWB.engine.tone(420, 0.12, "sine", 0.16 * loud, 1150),
  /* « boum-boum » */
  beat: (loud) => {
    SWB.engine.tone(82, 0.15, "sine", 0.34 * loud, 44);
    SWB.engine.tone(70, 0.17, "sine", 0.24 * loud, 40, 0.17);
  },
  chime: (loud) =>
    [880, 1174, 1568].forEach((note, i) => SWB.engine.tone(note, 0.34, "triangle", 0.07 * loud, note, i * 0.07)),
  slide: (loud) => SWB.engine.noise(0.2, 0.22 * loud, 420, 0.6),
  thud: (loud) => {
    SWB.engine.tone(120, 0.2, "sine", 0.4 * loud, 42);
    SWB.engine.noise(0.1, 0.24 * loud, 240, 0.8);
  },
  egg: (loud) => {
    SWB.engine.noise(0.05, 0.34 * loud, 3300, 1.4);
    SWB.engine.tone(190, 0.07, "triangle", 0.15 * loud, 90, 0.02);
  },
  plop: (loud) => SWB.engine.tone(330, 0.13, "sine", 0.2 * loud, 120),
  whisk: (loud) => {
    SWB.engine.noise(0.05, 0.13 * loud, 2600, 1.2);
    SWB.engine.tone(1500, 0.03, "triangle", 0.025 * loud, 1200);
  },
  puff: (loud) => SWB.engine.noise(0.26, 0.26 * loud, 620, 0.5),
  grains: (loud) => SWB.engine.noise(0.09, 0.1 * loud, 5200, 1.1),
  pour: (loud) => SWB.engine.tone(210 + Math.random() * 60, 0.12, "sine", 0.1 * loud, 330 + Math.random() * 80),
  tin: (loud) => {
    SWB.engine.tone(1240, 0.12, "triangle", 0.1 * loud, 1130);
    SWB.engine.tone(1870, 0.08, "triangle", 0.06 * loud, 1790);
  },
  door: (loud) => {
    SWB.engine.tone(150, 0.22, "square", 0.1 * loud, 50);
    SWB.engine.noise(0.16, 0.42 * loud, 330, 0.7);
  },
  tick: (loud) => SWB.engine.tone(1900, 0.025, "square", 0.03 * loud, 1500),
  /* la sonnerie du four : deux marteaux sur une cloche */
  ring: (loud) => {
    for (let i = 0; i < 13; i++) {
      SWB.engine.tone(i % 2 ? 2090 : 1760, 0.075, "triangle", 0.12 * loud, i % 2 ? 2070 : 1740, i * 0.047);
      SWB.engine.tone(i % 2 ? 4180 : 3520, 0.04, "sine", 0.035 * loud, 3500, i * 0.047);
    }
  },
  boing: (loud) => {
    SWB.engine.tone(210, 0.16, "sine", 0.2 * loud, 620);
    SWB.engine.tone(620, 0.2, "sine", 0.12 * loud, 260, 0.15);
  },
  hot: (loud) => SWB.engine.noise(0.17, 0.17 * loud, 4600, 0.8),
  yelp: (loud) => SWB.engine.tone(520 + Math.random() * 180, 0.14, "triangle", 0.12 * loud, 1000 + Math.random() * 300),
  whistle: (loud) => SWB.engine.tone(1500, 0.42, "sine", 0.09 * loud, 280),
  /* l'appareil photo : le déclencheur, puis le petit moteur qui sort la photo */
  shutter: (loud) => {
    SWB.engine.noise(0.035, 0.5 * loud, 3600, 1.3);
    SWB.engine.tone(1500, 0.03, "square", 0.07 * loud, 600);
    SWB.engine.tone(980, 0.04, "square", 0.07 * loud, 420, 0.075);
  },
  motor: (loud) => {
    for (let i = 0; i < 9; i++) SWB.engine.tone(118 + i * 5, 0.045, "sawtooth", 0.05 * loud, 100, i * 0.038);
    SWB.engine.noise(0.34, 0.09 * loud, 1900, 0.9);
  },
  paper: (loud) => SWB.engine.noise(0.07, 0.2 * loud, 1500 + Math.random() * 900, 0.8),
  /* le feutre qui couine */
  squeak: (loud) => {
    const note = 1350 + Math.random() * 700;
    SWB.engine.tone(note, 0.07, "sine", 0.045 * loud, note * 1.45);
    SWB.engine.noise(0.05, 0.05 * loud, 4200, 1);
  },
  slap: (loud) => {
    SWB.engine.noise(0.09, 0.6 * loud, 1250, 0.7);
    SWB.engine.tone(240, 0.1, "sine", 0.3 * loud, 80);
  },
  splat: (loud) => {
    SWB.engine.noise(0.32, 0.6 * loud, 480, 0.5);
    SWB.engine.tone(170, 0.26, "sine", 0.4 * loud, 48);
    SWB.engine.noise(0.14, 0.3 * loud, 1500, 0.6);
  },
};

/* rend vrai si ce bruit est fabriqué ici */
SWB.engine.toonSound = function (name, loud = 1) {
  const sound = TOON_SOUNDS[name];
  if (!sound) return false;
  sound(loud);
  return true;
};
