/* ÉQUILIBRAGE : bots par difficulté, dégâts, armement, souffle, garde, parade */

const BOTS = {
  facile: {
    name: "Facile",
    wind: 900,
    idle: [900, 1700],
    react: 430,
    dodgeP: 0.35,
    biteP: 0.55,
    feint: 0.05,
    combo: 0.1,
    dmg: 0.8,
    reward: 6,
    stia: 0.25,
  },
  normal: {
    name: "Normal",
    wind: 650,
    idle: [600, 1250],
    react: 300,
    dodgeP: 0.55,
    biteP: 0.38,
    feint: 0.12,
    combo: 0.25,
    dmg: 1,
    reward: 10,
    stia: 0.45,
  },
  difficile: {
    name: "Difficile",
    wind: 480,
    idle: [400, 900],
    react: 220,
    dodgeP: 0.72,
    biteP: 0.24,
    feint: 0.2,
    combo: 0.4,
    dmg: 1.1,
    reward: 16,
    intr: 0.15,
    stia: 0.65,
    openK: 0.85,
    openDodge: 0.15,
    bRegen: 390,
  },
  legende: {
    name: "Légende",
    wind: 360,
    idle: [250, 650],
    react: 160,
    dodgeP: 0.86,
    biteP: 0.12,
    feint: 0.28,
    combo: 0.55,
    dmg: 1.2,
    reward: 25,
    intr: 0.3,
    stia: 0.85,
    openK: 0.7,
    openDodge: 0.3,
    bRegen: 320,
  },
};

const DUEL_DAMAGE = { jab: 5, hookL: 7, hookR: 7, upper: 9 };
const BOT_STRIKE = { wind: 220, strike: 150, follow: 160 };
const BOT_WIND_SCALE = 0.75;
const BOT_IDLE_SCALE = 0.8;
const NO_TIME_LIMIT = 99000;
const COUNTDOWN_MS = 3000;
const ROUND1_MS = 35000;
const ROUND2_MS = 35000;
const ROUND_BREAK_MS = 4200;
const ROUND_BREAK_LABEL_MS = 900;
const STAMINA_MAX = 10;
const STAMINA_REGEN_MS = 300;
const STAMINA_DELAY_MS = 320;
const PASSIVITY_MS = 4200;
const GUARD = {
  hold: 0.025,
  hit: 0.12,
  hitUp: 0.18,
  regen: 0.02,
  delay: 1500,
  feint: 0.1,
  parry: 0,
  perf: 0.05,
  stun: 400,
  lock: 1000,
  drain: 0.25,
};
const GUARD_HOLD = {
  hold: 145,
  drain0: 0.35,
  drainK: 0.35,
  drainMax: 2,
  relFrom: 1200,
  relSpan: 4500,
  relMin: 0.2,
  lock: 1400,
};
let guardKeyHeld = false;
const PARRY = { win: 140, minHold: 120, stag: 300, mul: 1, feintWin: 260 };
const BOT_GUARD = { every: 450, min: 650, max: 1300, cd: 1500 };
const WHIFF = { k: 0.35, max: 4, decay: 3000 };
const COUNTER_OF = Object.freeze({ hookL: "jab", jab: "hookL", hookR: "upper", upper: "hookR" });
const QUEUE_DELAY = Object.freeze({ jab: 290, hookL: 320, hookR: 320, upper: 360 });
const DIFFICULTY_LABELS = {
  facile: "Facile",
  normal: "Normal",
  difficile: "Difficile",
  legende: "Légende",
  impossible: "Impossible",
};

const CAREER_STATS = [
  ["hp", "PV"],
  ["spd", "Vitesse de frappe"],
  ["dodge", "Vitesse d'esquive"],
  ["pow", "Puissance d'attaque"],
  ["feint", "Vitesse de feinte"],
];

const CAREER_STAGES = [
  {
    t: "Sous la pluie",
    story: `Le frigo est vide, le loyer en retard. Chaque soir, tu cognes un vieux sac accroché sous un pont, sous la pluie.
Un homme en imperméable te regarde depuis dix minutes. « Pas mal, gamin. Montre-moi ce que tu vaux contre un vrai partenaire. »`,
    foe: {
      name: "Le sac de frappe",
      desc: "Il ne frappe presque pas. Apprends à taper juste.",
      equip: { skin: "c-brun", face: "f-zen", shorts: "s-noir", gloves: "g-noir" },
      d: { wind: 900, idle: [1400, 2200], react: 450, dodgeP: 0.2, biteP: 0.6, feint: 0, combo: 0, dmg: 0.6, hp: 60 },
    },
    stars: 1,
    train: "Frappe le sac tout seul, encore et encore.",
  },
  {
    t: "Le test de Marco",
    story: `L'homme s'appelle Marco. Il tient une petite salle de boxe derrière la gare.
« Je prends que ceux qui ont du cœur. Bats mon poulain, et tu as une place chez moi. »`,
    foe: {
      name: "Kenzo, le poulain",
      desc: "Jeune, motivé, un peu prévisible.",
      equip: {
        skin: "c-hale",
        face: "f-heureux",
        hair: "pointes",
        hcolor: "noir",
        shorts: "s-rouge",
        gloves: "g-rouge",
      },
      d: {
        wind: 760,
        idle: [900, 1600],
        react: 380,
        dodgeP: 0.35,
        biteP: 0.5,
        feint: 0.05,
        combo: 0.1,
        dmg: 0.8,
        hp: 90,
      },
    },
    stars: 2,
    train: "Marco te fait travailler l'esquive à la corde.",
  },
  {
    t: "La salle de Marco",
    story: `Tu t'entraînes chaque matin avant le boulot. Les anciens te testent en sparring.
Le plus dur, c'est « Le Mur » : personne ne le touche.`,
    foe: {
      name: "Le Mur",
      desc: "Esquive presque tout. Il faut le feinter pour l'ouvrir.",
      equip: { skin: "c-chrome", face: "f-neutre", hair: "rase", gloves: "g-noir", shorts: "s-noir", head: "casque" },
      d: {
        wind: 650,
        idle: [1300, 2000],
        react: 220,
        dodgeP: 0.78,
        biteP: 0.45,
        feint: 0.05,
        combo: 0.1,
        ctr: 0.1,
        dmg: 0.9,
        hp: 100,
      },
    },
    stars: 2,
    train: "Sparring léger : feintes et lectures.",
  },
  {
    t: "Premier combat amateur",
    story: `Ta première vraie soirée de gala. 200 personnes, des projecteurs, ta mère au premier rang.
En face, un gamin du quartier d'à côté qui frappe vite et sans s'arrêter.`,
    foe: {
      name: "Kid Rapide",
      desc: "Agressif, enchaîne beaucoup, se fatigue.",
      equip: {
        skin: "c-beige",
        face: "f-enerve",
        hair: "crete",
        hcolor: "roux",
        shorts: "s-rouge",
        gloves: "g-orange",
        aura: "a-rouge",
      },
      d: {
        wind: 480,
        idle: [300, 650],
        react: 320,
        dodgeP: 0.4,
        biteP: 0.45,
        feint: 0.08,
        combo: 0.45,
        dmg: 1,
        hp: 100,
      },
    },
    stars: 2,
    train: "Marco te fait travailler les contres après esquive.",
  },
  {
    t: "Le rival",
    story: `Dany, le fils d'un ancien champion, t'attend au tournant. Il raconte partout que tu as eu de la chance.
Il ment autant sur le ring qu'en dehors.`,
    foe: {
      name: "Dany le Menteur",
      desc: "Une attaque sur trois est une feinte.",
      equip: {
        skin: "c-violet",
        face: "f-clin",
        hair: "longs",
        hcolor: "blond",
        gloves: "g-violet",
        shorts: "s-violet",
        extra: "cape",
      },
      d: {
        wind: 470,
        idle: [600, 1100],
        react: 250,
        dodgeP: 0.6,
        biteP: 0.12,
        feint: 0.38,
        combo: 0.2,
        ctr: 0.15,
        dmg: 1.05,
        hp: 110,
      },
    },
    stars: 3,
    train: "Analyse vidéo : tu apprends à lire les feintes.",
  },
  {
    t: "Championnat régional",
    story: `Ton nom commence à circuler. Les journaux locaux t'appellent « le gamin du pont ».
En finale régionale : un vétéran patient qui punit chaque erreur.`,
    foe: {
      name: "Le Professeur",
      desc: "Esquive ton coup et te punit aussitôt.",
      equip: {
        skin: "c-ebene",
        face: "f-sur",
        hair: "dreads",
        hcolor: "platine",
        gloves: "g-or",
        shorts: "s-blanc",
        extra: "bandeau",
      },
      d: {
        wind: 500,
        idle: [1100, 1800],
        react: 200,
        dodgeP: 0.75,
        biteP: 0.2,
        feint: 0.06,
        combo: 0.15,
        ctr: 0.7,
        dmg: 1.1,
        hp: 120,
      },
    },
    stars: 3,
    train: "Stage intensif à la montagne.",
  },
  {
    t: "Le titre national",
    story: `Ceinture nationale en jeu. Ton adversaire a étudié tous tes combats.
Il connaît ton rythme mieux que toi.`,
    foe: {
      name: "L'Horloger",
      desc: "Lit ton rythme et frappe juste avant toi.",
      equip: {
        skin: "c-noir",
        face: "f-tueur",
        hair: "rase",
        gloves: "g-poings-rue",
        shorts: "s-noir",
        aura: "a-ombre",
      },
      d: {
        wind: 400,
        idle: [700, 1200],
        react: 240,
        dodgeP: 0.62,
        biteP: 0.22,
        feint: 0.12,
        combo: 0.2,
        intr: 0.65,
        ctr: 0.2,
        dmg: 1.15,
        hp: 130,
      },
    },
    stars: 3,
    train: "Marco te fait varier ton rythme au métronome.",
  },
  {
    t: "Le championnat du monde",
    story: `Las Vegas. Tu n'as plus rien du gamin sous la pluie.
Marco pose la main sur ton épaule : « Fais-le pour tous ceux qui cognent un sac sous un pont ce soir. »`,
    foe: {
      name: "Champion du monde",
      desc: "Le meilleur de la planète. Endurance illimitée.",
      equip: {
        skin: "c-beige",
        face: "f-champion",
        hair: "rase",
        head: "couronne-mondiale",
        outfit: "o-champion",
        gloves: "g-or",
        aura: "a-divine",
        extra: "ceinture",
      },
      d: {
        wind: 290,
        idle: [180, 520],
        react: 150,
        dodgeP: 0.9,
        biteP: 0.06,
        feint: 0.26,
        combo: 0.65,
        intr: 0.45,
        ctr: 0.55,
        dmg: 1.2,
        inf: true,
        hp: 160,
        openK: 0.65,
        openDodge: 0.35,
        koOnly: true,
      },
    },
    stars: 5,
    train: "Dernier camp d'entraînement avant Vegas.",
  },
];

let styleWindowBonus = 0;
let CHAIN_WINDOW_MS = 260;
