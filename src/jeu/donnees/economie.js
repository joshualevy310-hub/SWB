/* ÉCONOMIE : l'unique grille de prix, de gains et de gemmes */

/* ===== ÉCONOMIE SWB : une seule ligne de valeur =====
     Tout se compte en pièces. 1 gemme = ECO.gem pièces, dans toutes les dépenses.
     Une dépense rend toujours à peu près ce qu'elle coûte : boutique, coffres, paliers, réserve.
     Pour régler le rythme du jeu, ne changer que ce bloc. */
const ECO = {
  gem: 10, // 1 gemme = 10 pièces, partout
  dup: 0.5, // un doublon rend la moitié de son prix
  combat: { base: 200, win: 80 }, // pièces par heure de combat actif, + bonus de victoire
  login: 10,
  login7: 50,
  lesson: 10,
  tutorial: 100,
  video: 25,
  chest: 150, // coffre mystère de la boutique
  passGems: 500, // Pass+ : en gemmes seulement
  rush: 1.25, // ouvrir un coffre tout de suite coûte un peu plus que ce qu'il contient en moyenne
  promo: { star: 0.35, day: 0.2, set: 0.25 }, // remises de la boutique
  loyalty: { coins: 1000, gems: 5 }, // fidélité : gemmes offertes toutes les 1 000 pièces dépensées en cosmétiques
  chestCoins: {
    rang: [
      [12, 25],
      [15, 30],
      [20, 35],
      [25, 45],
      [32, 55],
      [42, 68],
      [52, 82],
      [65, 100],
      [80, 125],
    ],
    or: [100, 200],
    gros: [50, 90],
    perdu: [25, 50],
    luxe: [60, 100],
    intelligent: [40, 75],
    interdit: [100, 150],
    legendaire: [100, 150],
    obsidienne: [200, 300],
    mode: [
      [15, 35],
      [50, 85],
      [90, 150],
    ],
  },
  packs: [50, 100, 250, 500, 1000], // packs de gemmes, tous au même prix par gemme
  /* échange gemmes → pièces, à sens unique : l'inverse rendrait le Pass+ achetable en pièces */
  exchange: [
    [25, 250],
    [50, 520],
    [100, 1100],
    [250, 2900],
    [500, 6000],
  ],
};
