/* Le pass bêta : « De la rue au ring ». Un seul pass, sans date de fin, jusqu'à la sortie officielle du jeu */

/* `free` : une seule ligne, gratuite pour tout le monde. Pas de Pass+ ni de palier à acheter pendant la bêta.
   À la sortie officielle : un nouveau pass avec `free` (gratuit, `f`) et la ligne Pass+ (`p`), sans ce drapeau.
   Ses cosmétiques sont exclusifs (donnees/articles/8-pass-beta.js) : jamais en boutique, jamais dans un coffre.
   Une récompense : { item }, { coins }, { gems }, { keys }, { bon: 2 | 3 | 4 }, { cry }, { box } ou { xp }. */
const PASS_BETA = {
  id: "beta",
  name: "Pass bêta",
  theme: "De la rue au ring",
  free: true,
  step: 200,
  gems: ECO.passGems,
  tiers: [
    { item: "o-beta" },
    { coins: 100 },
    { keys: 1 },
    { item: "g-beta-bandes" },
    { bon: 2 },
    { coins: 150 },
    { item: "sh-beta" },
    { item: "o-beta-bitume" },
    { keys: 2 },
    { item: "e-beta-capuche" },
    { xp: 1 },
    { item: "cape-beta" },
    { bon: 3 },
    { coins: 200 },
    { box: "epique" },
    { item: "f-beta-bandana" },
    { gems: 15 },
    { keys: 3 },
    { item: "g-beta-neon" },
    { item: "f-beta-enseigne" },
  ].map((reward) => ({ f: reward, p: {} })),
  quests: [
    { id: "beta-first", ic: "★", name: "Premier gong", txt: "Jouer 3 parties", key: "games", goal: 3, xp: 150 },
    { id: "beta-move", ic: "★", name: "Jeu de jambes", txt: "Esquiver 50 coups", key: "dodges", goal: 50, xp: 200 },
    { id: "beta-hits", ic: "★", name: "Au contact", txt: "Placer 40 coups en 1v1", key: "vshits", goal: 40, xp: 250 },
    { id: "beta-win", ic: "★", name: "Main levée", txt: "Gagner 10 combats 1v1", key: "vswin", goal: 10, xp: 400 },
    { id: "beta-read", ic: "★", name: "Pas dupe", txt: "Lire 60 feintes", key: "feints", goal: 60, xp: 400 },
    {
      id: "beta-ko",
      ic: "★",
      name: "Dernier debout",
      txt: "Mettre 100 adversaires K.O.",
      key: "kos",
      goal: 100,
      xp: 400,
    },
    {
      id: "beta-just",
      ic: "★",
      name: "Au millimètre",
      txt: "Réussir 50 esquives de justesse",
      key: "just",
      goal: 50,
      xp: 500,
    },
    {
      id: "beta-boss",
      ic: "★",
      name: "Chasseur de boss",
      txt: "Battre 3 fois le boss de la semaine",
      key: "bosswin",
      goal: 3,
      xp: 600,
    },
    {
      id: "beta-perfect",
      ic: "★",
      name: "Timing parfait",
      txt: "Réussir 300 esquives parfaites",
      key: "perfect",
      goal: 300,
      xp: 700,
    },
    {
      id: "beta-duel",
      ic: "★",
      name: "Seigneur du ring",
      txt: "Gagner 8 duels en ligne",
      key: "duelwin",
      goal: 8,
      xp: 800,
    },
  ],
};

const activePass = PASS_BETA;
const PASS_XP_PER_HOUR = 150;

/* prix du coffre mystère de la boutique */
const CHEST_KEY_PRICE = ECO.chest;

const GEM_ICON =
  '<svg aria-hidden="true" width="18" height="16" viewBox="0 0 24 20"><path fill="#42cfff" d="M5 1h14l5 6-12 13L0 7Z"/><path fill="#cffaff" d="M5 1h14l-3 6H8L0 7Z"/><path fill="#1482c8" d="m8 7 4 13 4-13Z"/><path fill="#68d9ff" d="m8 7 4-6 4 6Z"/></svg>';
