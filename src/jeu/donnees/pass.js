/* Contenu des quatre pass de saison */

const CHEST_KEY_PRICE = ECO.chest;

let activePass = (() => {
  const o = {
    2: { item: "tr-h-chauves" },
    4: { item: "chap-sorciere" },
    5: { item: "e-h-zombie" },
    7: { item: "g-h-squelette" },
    8: { chest: "epic" },
    10: { item: "o-h-epouvantail" },
    12: { item: "m-h-citrouille" },
    13: { item: "a-h-fantome" },
    15: { item: "e-h-skeleton" },
    16: { xp: 1 },
    18: { item: "h-h-citrouille" },
    19: { chest: "epic" },
    20: { item: "o-h-fantome" },
    22: { item: "a-h-spectrale" },
    24: { chest: "epic" },
    25: { item: "m-h-clown" },
    26: { chest: "epic" },
    27: { item: "g-h-griffes" },
    28: { item: "o-h-momie" },
    30: { chest: "leg" },
    29: { box: "luxe" },
    31: { item: "o-h-faucheur" },
    32: { item: "faux" },
    33: { item: "en-h-mort" },
    34: { item: "e-h-mortsonne" },
    35: { item: "a-h-fauchement" },
  };
  const e = {
    31: { item: "g-h-faucheur" },
    1: { item: "e-h-bonbons" },
    3: { item: "g-h-citrouille" },
    4: { chest: "epic" },
    5: { item: "cape-vampire" },
    6: { item: "tr-h-feufollet" },
    8: { item: "a-h-mystique" },
    9: { item: "o-h-sorciere" },
    10: { item: "o-h-vampire" },
    11: { xp: 1 },
    12: { item: "e-h-hurlement" },
    14: { item: "a-h-fantomatique" },
    15: { chest: "epic" },
    17: { item: "m-h-demon" },
    18: { item: "a-h-epou" },
    20: { item: "o-h-joker" },
    21: { chest: "epic" },
    22: { item: "e-h-joker" },
    24: { item: "a-h-joker" },
    25: { chest: "leg" },
    27: { xp: 1 },
    29: { chest: "epic" },
    30: { item: "a-h-mystere" },
  };
  const list = [];
  for (let i = 1; i <= 35; i++)
    list.push({
      f: o[i] || { coins: i % 3 === 0 ? 60 : 40 },
      p: e[i] || { coins: i > 30 ? 150 : i % 3 === 0 ? 120 : 80 },
      secret: i > 30,
    });
  return {
    quests: [
      { id: "h-nuit", ic: "\uE112", name: "Nuit blanche", txt: "Jouer 40 parties", key: "games", goal: 40, xp: 450 },
      {
        id: "h-ames",
        ic: "\uE115",
        name: "Chasse aux âmes",
        txt: "Mettre 150 adversaires K.O. en Urbain",
        key: "kos",
        goal: 150,
        xp: 450,
      },
      {
        id: "h-fant",
        ic: "\uE115",
        name: "Fantôme insaisissable",
        txt: "Esquiver 1 500 coups",
        key: "dodges",
        goal: 1500,
        xp: 500,
      },
      {
        id: "h-bal",
        ic: "\uE115",
        name: "Le bal des vampires",
        txt: "Gagner 15 combats 1v1",
        key: "vswin",
        goal: 15,
        xp: 500,
      },
      {
        id: "h-crocs",
        ic: "\uE124",
        name: "Coups de crocs",
        txt: "Placer 500 coups en 1v1",
        key: "vshits",
        goal: 500,
        xp: 400,
      },
      {
        id: "h-chat",
        ic: "\uE120",
        name: "Œil de chat noir",
        txt: "Réussir 50 esquives de justesse",
        key: "just",
        goal: 50,
        xp: 500,
      },
      {
        id: "h-sort",
        ic: "\uE116",
        name: "Lire dans les âmes",
        txt: "Lire 60 feintes",
        key: "feints",
        goal: 60,
        xp: 400,
      },
      {
        id: "h-boss",
        ic: "\uE124",
        name: "Le grand frisson",
        txt: "Battre 3 fois le boss de la semaine",
        key: "bosswin",
        goal: 3,
        xp: 600,
      },
      {
        id: "h-roi",
        ic: "\uE124",
        name: "Seigneur de la nuit",
        txt: "Gagner 8 duels en ligne",
        key: "duelwin",
        goal: 8,
        xp: 800,
        plus: true,
      },
      {
        id: "h-parf",
        ic: "\uE124",
        name: "Toile parfaite",
        txt: "Réussir 300 esquives parfaites",
        key: "perfect",
        goal: 300,
        xp: 700,
        plus: true,
      },
    ],
    id: "swb1h",
    name: "Saison 1 · Halloween",
    end: "2026-12-05",
    step: 100,
    gems: ECO.passGems,
    tiers: list,
    xpK: 0.2,
    theme: "h1",
    main: 30,
  };
})();

const PASS_SEASON2 = (() => {
  const o = {
    2: { item: "tr-neige" },
    4: { item: "bonnet-noel" },
    6: { item: "g-moufles" },
    8: { chest: "epic" },
    10: { item: "o-pull-moche" },
    12: { item: "e-jingle" },
    14: { item: "m-ours-polaire" },
    16: { xp: 1 },
    18: { item: "g-sucre-orge" },
    20: { item: "o-lutin" },
    22: { chest: "epic" },
    24: { item: "h-s2-neige" },
    26: { item: "m-renne" },
    28: { item: "o-bonhomme" },
    30: { chest: "leg" },
  };
  const e = {
    1: { item: "e-hohoho" },
    3: { item: "bois-renne" },
    5: { item: "o-lutin-rouge" },
    6: { item: "tr-guirlande" },
    8: { item: "m-doc-polaire" },
    10: { item: "o-casse-noisette" },
    12: { item: "e-boule-neige" },
    13: { xp: 1 },
    14: { item: "a-s2-givre" },
    15: { chest: "epic" },
    17: { item: "g-s2-givre" },
    18: { item: "e-breakdance" },
    20: { item: "o-pere-noel" },
    22: { item: "m-pn-enerve" },
    24: { item: "en-cadeau" },
    25: { chest: "leg" },
    26: { item: "o-pn-minuit" },
    30: { item: "a-exo-noel" },
  };
  const list = [];
  for (let i = 1; i <= 30; i++)
    list.push({ f: o[i] || { coins: i % 3 === 0 ? 50 : 30 }, p: e[i] || { coins: i % 3 === 0 ? 120 : 80 } });
  return {
    quests: [
      { id: "n-nuit", ic: "\uE111", name: "Veillée", txt: "Jouer 40 parties", key: "games", goal: 40, xp: 450 },
      {
        id: "n-ko",
        ic: "\uE124",
        name: "Bataille de boules de neige",
        txt: "Mettre 150 adversaires K.O. en Urbain",
        key: "kos",
        goal: 150,
        xp: 450,
      },
      {
        id: "n-glisse",
        ic: "\uE11F",
        name: "Patinoire",
        txt: "Esquiver 1 500 coups",
        key: "dodges",
        goal: 1500,
        xp: 500,
      },
      {
        id: "n-cadeaux",
        ic: "\uE104",
        name: "Distribution de cadeaux",
        txt: "Placer 500 coups en 1v1",
        key: "vshits",
        goal: 500,
        xp: 400,
      },
      {
        id: "n-win",
        ic: "\uE110",
        name: "Vive le vent",
        txt: "Gagner 15 combats 1v1",
        key: "vswin",
        goal: 15,
        xp: 500,
      },
      {
        id: "n-boss",
        ic: "\uE120",
        name: "La tournée",
        txt: "Battre 3 fois le boss de la semaine",
        key: "bosswin",
        goal: 3,
        xp: 600,
      },
      {
        id: "n-roi",
        ic: "⭐",
        name: "Étoile du sapin",
        txt: "Gagner 8 duels en ligne",
        key: "duelwin",
        goal: 8,
        xp: 800,
        plus: true,
      },
    ],
    id: "swb2",
    name: "Saison 2 · Noël sur le ring",
    start: "2026-12-06",
    end: "2027-01-06",
    step: 100,
    gems: ECO.passGems,
    tiers: list,
    xpK: 0.6 / 4.5,
    theme: "s2",
  };
})();

const PASS_SEASON3 = (() => {
  const o = {
    2: { item: "tr-s3-confettis" },
    3: { keys: 1 },
    4: { item: "chap-fete" },
    5: { item: "g-s3-pastel" },
    7: { item: "s-s3-pastel" },
    8: { chest: "epic" },
    9: { keys: 1 },
    10: { item: "o-s3-pastel" },
    12: { item: "e-s3-lapin" },
    13: { item: "h-s3-champagne" },
    14: { keys: 2 },
    15: { chest: "epic" },
    16: { xp: 1 },
    17: { item: "s-s3-or" },
    18: { item: "o-s3-2027" },
    19: { keys: 2 },
    20: { item: "a-s3-printemps" },
    22: { item: "g-s3-minuit" },
    23: { keys: 2 },
    24: { item: "tr-s3-oeufs" },
    25: { chest: "epic" },
    27: { keys: 3 },
    28: { item: "o-s3-choco" },
    30: { chest: "leg" },
  };
  const e = {
    1: { item: "e-s3-decompte" },
    2: { keys: 2 },
    3: { item: "oreilles-lapin" },
    4: { chest: "epic" },
    5: { item: "o-s3-lapin" },
    6: { item: "g-s3-or" },
    7: { keys: 2 },
    8: { item: "lunettes-etoiles" },
    9: { item: "h-s3-rose" },
    10: { item: "o-s3-paillettes" },
    11: { xp: 1 },
    12: { keys: 3 },
    14: { item: "a-s3-feux" },
    15: { chest: "epic" },
    16: { keys: 3 },
    18: { item: "o-s3-smoking" },
    19: { keys: 3 },
    20: { chest: "leg" },
    22: { keys: 4 },
    24: { chest: "epic" },
    25: { keys: 5 },
    28: { chest: "leg" },
    29: { keys: 5 },
    30: { item: "a-exo-s3" },
  };
  const list = [];
  for (let i = 1; i <= 30; i++)
    list.push({ f: o[i] || { coins: i % 3 === 0 ? 50 : 30 }, p: e[i] || { coins: i % 3 === 0 ? 120 : 80 } });
  return {
    quests: [
      {
        id: "p3-fete",
        ic: "\uE124",
        name: "La fête continue",
        txt: "Jouer 40 parties",
        key: "games",
        goal: 40,
        xp: 450,
      },
      {
        id: "p3-ko",
        ic: "\uE124",
        name: "Bouquet final",
        txt: "Mettre 150 adversaires K.O. en Urbain",
        key: "kos",
        goal: 150,
        xp: 450,
      },
      {
        id: "p3-lapin",
        ic: "\uE120",
        name: "Agile comme un lapin",
        txt: "Esquiver 1 500 coups",
        key: "dodges",
        goal: 1500,
        xp: 500,
      },
      {
        id: "p3-oeufs",
        ic: "\uE120",
        name: "Chasse aux œufs",
        txt: "Placer 500 coups en 1v1",
        key: "vshits",
        goal: 500,
        xp: 400,
      },
      {
        id: "p3-resol",
        ic: "\uE117",
        name: "Bonne résolution",
        txt: "Gagner 15 combats 1v1",
        key: "vswin",
        goal: 15,
        xp: 500,
      },
      {
        id: "p3-cloches",
        ic: "\uE110",
        name: "Les cloches sonnent",
        txt: "Battre 3 fois le boss de la semaine",
        key: "bosswin",
        goal: 3,
        xp: 600,
      },
      {
        id: "p3-minuit",
        ic: "\uE10B",
        name: "Coup de minuit",
        txt: "Gagner 8 duels en ligne",
        key: "duelwin",
        goal: 8,
        xp: 800,
        plus: true,
      },
    ],
    id: "swb3",
    name: "Saison 3 · Nouvel An & Pâques",
    short: "Saison 3",
    start: "2027-01-07",
    end: "2027-04-04",
    step: 100,
    gems: ECO.passGems,
    tiers: list,
    xpK: 0.6 / 4.5,
    theme: "s3",
  };
})();

const PASS_SEASON4 = (() => {
  const o = {
    2: { item: "s-s4-couche" },
    3: { item: "bonnet-camo" },
    4: { keys: 1 },
    5: { item: "bonnet-bebe" },
    6: { item: "e-s4-garde" },
    7: { box: "perdu" },
    8: { item: "sh-s4-bebe" },
    9: { item: "o-s4-militaire" },
    10: { box: "gros" },
    11: { item: "f-s4-tetine" },
    12: { item: "sh-s4-rangers" },
    13: { keys: 2 },
    14: { item: "o-s4-bebe" },
    15: { item: "g-s4-camo" },
    16: { xp: 1 },
    17: { item: "waves" },
    18: { item: "sh-s4-montantes" },
    19: { keys: 2 },
    20: { box: "intelligent" },
    22: { item: "sh-s4-bottes" },
    23: { item: "f-s4-gregorious" },
    24: { keys: 2 },
    25: { cry: 1 },
    26: { item: "f-s4-debile" },
    28: { box: "luxe" },
    30: { item: "o-s4-debile" },
    32: { keys: 3 },
    34: { item: "sh-s4-une" },
    35: { box: "gros" },
    37: { keys: 3 },
    40: { box: "intelligent" },
    42: { xp: 1 },
    44: { keys: 3 },
    45: { cry: 1 },
    47: { box: "luxe" },
    50: { box: "legendaire" },
  };
  const e = {
    1: { item: "en-s4-poussette" },
    2: { keys: 2 },
    3: { box: "gros" },
    4: { item: "g-s4-potele" },
    5: { item: "e-s4-sergent" },
    6: { keys: 3 },
    8: { box: "intelligent" },
    9: { xp: 1 },
    10: { item: "g-s4-pierre" },
    11: { item: "e-s4-balayage" },
    12: { keys: 3 },
    14: { box: "luxe" },
    15: { cry: 1 },
    16: { item: "e-s4-esquive" },
    17: { item: "g-s4-gregorious" },
    18: { keys: 4 },
    20: { box: "legendaire" },
    21: { item: "o-s4-gregorious" },
    22: { keys: 4 },
    24: { box: "intelligent" },
    25: { cry: 1 },
    27: { keys: 4 },
    30: { box: "legendaire" },
    31: { item: "e-s4-spectacle" },
    32: { keys: 5 },
    34: { box: "luxe" },
    35: { cry: 1 },
    37: { keys: 5 },
    40: { box: "legendaire" },
    42: { keys: 5 },
    44: { box: "gros" },
    45: { cry: 1 },
    47: { keys: 6 },
    50: { box: "obsidienne" },
  };
  const list = [];
  for (let i = 1; i <= 50; i++)
    list.push({
      f: o[i] || { coins: i % 5 === 0 ? 150 : i % 2 ? 80 : 100 },
      p: e[i] || { coins: i % 5 === 0 ? 400 : i % 2 ? 200 : 250 },
    });
  return {
    quests: [
      { id: "p4-nait", ic: "\uE124", name: "Premiers pas", txt: "Jouer 50 parties", key: "games", goal: 50, xp: 500 },
      {
        id: "p4-ko",
        ic: "\uE11E",
        name: "Le démolisseur",
        txt: "Mettre 200 adversaires K.O. en Urbain",
        key: "kos",
        goal: 200,
        xp: 550,
      },
      {
        id: "p4-esq",
        ic: "\uE123",
        name: "Même pas touché",
        txt: "Esquiver 2 000 coups",
        key: "dodges",
        goal: 2000,
        xp: 600,
      },
      {
        id: "p4-coups",
        ic: "\uE10A",
        name: "Il a grandi",
        txt: "Placer 600 coups en 1v1",
        key: "vshits",
        goal: 600,
        xp: 450,
      },
      {
        id: "p4-win",
        ic: "\uE107",
        name: "L’histoire s’écrit",
        txt: "Gagner 20 combats 1v1",
        key: "vswin",
        goal: 20,
        xp: 600,
      },
      {
        id: "p4-just",
        ic: "⏱",
        name: "Au millimètre",
        txt: "Réussir 80 esquives de justesse",
        key: "just",
        goal: 80,
        xp: 600,
      },
      {
        id: "p4-feinte",
        ic: "\uE123",
        name: "Pas si débile",
        txt: "Lire 80 feintes",
        key: "feints",
        goal: 80,
        xp: 500,
      },
      {
        id: "p4-boss",
        ic: "\uE123",
        name: "Le grand frère",
        txt: "Battre 4 fois le boss de la semaine",
        key: "bosswin",
        goal: 4,
        xp: 700,
      },
      {
        id: "p4-legende",
        ic: "\uE117",
        name: "Légende vivante",
        txt: "Gagner 10 duels en ligne",
        key: "duelwin",
        goal: 10,
        xp: 900,
        plus: true,
      },
      {
        id: "p4-parf",
        ic: "\uE124",
        name: "Le chapitre parfait",
        txt: "Réussir 350 esquives parfaites",
        key: "perfect",
        goal: 350,
        xp: 800,
        plus: true,
      },
    ],
    id: "swb4",
    name: "Saison 4 · L’histoire des stickmans",
    short: "Saison 4",
    start: "2027-04-05",
    end: "2027-07-04",
    step: 100,
    gems: ECO.passGems,
    tiers: list,
    xpK: 0.6 / 4.5,
    theme: "s4",
    main: 50,
  };
})();

const PASS_HALLOWEEN = activePass;
PASS_HALLOWEEN.short = "Saison 1";
PASS_SEASON2.short = "Saison 2";
PASS_SEASON4.short = "Saison 4";
const PASSES = [PASS_HALLOWEEN, PASS_SEASON2, PASS_SEASON3, PASS_SEASON4];

for (const pass of PASSES) {
  pass.quests.unshift(
    { id: pass.id + "-first", ic: "★", name: "Premier gong", txt: "Jouer 3 parties", key: "games", goal: 3, xp: 150 },
    {
      id: pass.id + "-move",
      ic: "★",
      name: "Jeu de jambes",
      txt: "Esquiver 50 coups",
      key: "dodges",
      goal: 50,
      xp: 200,
    },
    {
      id: pass.id + "-hits",
      ic: "★",
      name: "Au contact",
      txt: "Placer 40 coups en 1v1",
      key: "vshits",
      goal: 40,
      xp: 250,
    },
  );
  for (const tier of pass.tiers)
    for (const t of ["f", "p"]) {
      if (tier[t].item?.startsWith("tr-")) {
        tier[t] = { keys: 1 };
      }
    }
  passLots(pass);
}

/* Les paliers qui ne donnaient que des miettes deviennent de vrais lots.
   Gratuit : 100 gemmes par saison, des clés, et des pièces en gros lots. Pass+ : 1 000 pièces en gros lots, le reste en clés.
   Les anciens « coffres épiques » du pass deviennent des bons : le joueur choisit son article en boutique.
   Deux bons en gratuit (dont un légendaire au bout), au moins quatre en Pass+. */
function passLots(pass) {
  for (const tier of pass.tiers) {
    for (const line of ["f", "p"]) {
      if (tier[line].chest) {
        tier[line] = { bon: tier[line].chest === "leg" ? 4 : 3 };
      }
    }
  }
  const freeBons = pass.tiers.filter((tier) => tier.f.bon);
  freeBons.slice(1, -1).forEach((tier) => (tier.f = { keys: 2 }));
  const small = (line) => pass.tiers.filter((tier) => tier[line].coins);
  const share = (tiers, line, total) => {
    const lot = Math.round(total / tiers.length / 25) * 25;
    for (const tier of tiers) tier[line] = { coins: lot };
  };
  const free = small("f");
  const gemTiers = free.filter(
    (_, index) => Math.floor(((index + 1) * 5) / free.length) > Math.floor((index * 5) / free.length),
  );
  gemTiers.forEach((tier) => (tier.f = { gems: 20 }));
  const rest = free.filter((tier) => !gemTiers.includes(tier));
  const keyTiers = rest.filter((_, index) => index % 3 === 1);
  keyTiers.forEach((tier) => (tier.f = { keys: 1 }));
  share(
    rest.filter((tier) => !keyTiers.includes(tier)),
    "f",
    pass.tiers.length > 40 ? 1200 : 800,
  );
  const plus = small("p");
  const plusKeys = plus.filter((_, index) => index % 2 === 1);
  plusKeys.forEach((tier) => (tier.p = { keys: 2 }));
  share(
    plus.filter((tier) => !plusKeys.includes(tier)),
    "p",
    1000,
  );
  /* des clés en trop deviennent des bons, bien répartis sur la saison */
  const fill = (line, wanted) => {
    const missing = wanted - pass.tiers.filter((tier) => tier[line].bon).length;
    const keys = pass.tiers.filter((tier) => tier[line].keys);
    for (let index = 0; index < missing; index++) {
      const last = index === missing - 1 && !pass.tiers.some((tier) => tier[line].bon === 4);
      keys[Math.floor(((index + 1) * keys.length) / missing) - 1][line] = { bon: last ? 4 : 3 };
    }
  };
  fill("f", 2);
  fill("p", 4);
}

activePass = SWB.progress.passActive();
const PASS_XP_PER_HOUR = 150;

const GEM_ICON =
  '<svg aria-hidden="true" width="18" height="16" viewBox="0 0 24 20"><path fill="#42cfff" d="M5 1h14l5 6-12 13L0 7Z"/><path fill="#cffaff" d="M5 1h14l-3 6H8L0 7Z"/><path fill="#1482c8" d="m8 7 4 13 4-13Z"/><path fill="#68d9ff" d="m8 7 4-6 4 6Z"/></svg>';
