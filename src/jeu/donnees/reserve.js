/* La réserve : des cosmétiques gardés de côté pendant la bêta, la moitié de chaque rareté.
   Rien n'est supprimé. Pour ressortir un groupe, écrire `back: true` ; pour un seul article, l'enlever de sa liste.
   Un article mis de côté n'est ni en boutique, ni dans un coffre, ni en récompense.
   Celui qui l'a déjà le garde, et celui qui réussit son défi le reçoit le jour où il ressort. */

const RESERVE = [
  {
    name: "Halloween",
    items: [
      "m-citrouille m-fantome m-hockey g-h-squelette",
      "h-h-citrouille o-squelette g-squel",
      "o-h-epouvantail o-h-momie e-h-skeleton e-h-zombie g-h-griffes g-h-citrouille m-h-citrouille m-h-clown",
      "citrouille chap-sorciere",
      "a-h-fantome a-h-epou a-h-mystique a-h-fantomatique e-h-bonbons e-h-hurlement o-h-fantome o-h-sorciere",
      "o-h-joker a-h-joker e-h-joker o-h-faucheur faux g-h-faucheur en-h-mort a-h-fauchement e-h-mortsonne",
      "a-h-mystere",
    ],
  },
  {
    name: "Noël et hiver",
    items: [
      "bonnet-noel g-moufles",
      "bois-renne m-ours-polaire m-doc-polaire o-pull-moche g-sucre-orge h-s2-neige",
      "m-pn-enerve m-renne o-lutin o-lutin-rouge o-pn-minuit e-hohoho e-boule-neige g-s2-givre a-s2-givre",
      "o-pere-noel o-bonhomme o-casse-noisette e-jingle en-cadeau",
      "a-exo-noel",
    ],
  },
  {
    name: "Nouvel an et printemps",
    items: [
      "chap-fete g-s3-pastel g-s3-minuit o-s3-pastel s-s3-pastel",
      "o-s3-2027 g-s3-or s-s3-or lunettes-etoiles h-s3-champagne h-s3-rose oreilles-lapin e-s3-lapin",
      "o-s3-smoking o-s3-lapin o-s3-choco a-s3-feux a-s3-printemps e-s3-decompte",
      "a-exo-s3",
    ],
  },
  {
    name: "Anciennes saisons",
    items: [
      "o-saison1 o-saison1b o-pass-rue o-pass-noir-or o-pass-doud",
      "o-pass-maillot o-pass-smoking a-saison1 a-saison1b",
      "g-saison1 g-saison1b g-s1-plasma g-pass-rose s-saison1b a-s1-vide a-s1-cosmos",
      "m-dino-cyber m-catcheur-or m-robot-or m-catcheur-neon",
      "m-robot-neon m-crane-or",
    ],
  },
  {
    name: "Bébés et déguisements",
    items: [
      "sh-s4-bebe sh-s4-une s-s4-couche bonnet-bebe",
      "o-s4-bebe o-s4-debile f-s4-tetine f-s4-debile g-s4-potele",
      "o-carton m-carton g-carton m-chien g-patte-chien m-dino h-crabe h-pompons",
      "o-chien o-mariee g-s4-pierre e-s4-esquive",
      "o-dino en-s4-poussette",
    ],
  },
  {
    name: "Variantes de couleur",
    items: [
      "a-or a-violet a-toxique em-onde cape-coeurs cape-dechiree c-blanc c-vert c-violet",
      "g-wrist-bleu g-wrist-rouge g-wrist-or g-lourds g-vert g-rose g-cyan h-bandages",
      "electrique cuivre menthe lavande s-vert s-violet s-camo s-rose j-blanc",
      "o-maillot11 o-basket3 o-doud-neon o-squel-neon o-hawai-rose o-survet-ciel o-survet-bord o-kimono-bleu",
      "o-smoking-bord o-hawai neon-rose g-arc g-acier s-damier s-zebre s-etoiles j-marine cape-damier cape-galaxie",
      "a-nebuleuse a-plasma a-ombre a-arc",
      "g-neon g-energie g-cristal s-arc j-neon h-arc h-glace c-rose em-flamme a-aurore a-spectre a-lune",
    ],
  },
  {
    name: "Coiffures, visages, gestes",
    items: [
      "longs couettes carre mulet oreilles bonnet-rouge bonnet-camo m-crabe m-panda f-langue f-surpris f-zen",
      "e-chut e-facile",
      "meche hightop pointes plaquees couronne-fleurs a-sakura f-etoiles sh-s4-bottes sh-s4-montantes",
      "e-pet e-radar e-dodo e-blabla e-bravo e-regarde en-cote en-echauffe",
      "e-etirement f-flow en-roulade en-shadow gd-longue gd-gaucher gd-relachee",
      "e-coincoin e-orange e-choree e-s4-spectacle en-ciel en-lit en-aura gd-boxeur gd-philly",
      "b-athlete flamme em-explo",
    ],
  },
  {
    name: "Récompenses",
    items: ["bleuflamme g-bleuflamme a-bleuflamme couronne-mondiale a-roi-rue", "e-ragebait e-exo en-clones"],
  },
  {
    name: "Obsidienne",
    items: [
      "o-obs-panyta a-obs-panyta obs-panyta sh-obs-panyta g-obs-farceur o-obs-illu",
      "gd-obs-dos gd-obs-agitation en-obs-ineffrayable e-obs-tourbillon",
    ],
  },
  {
    name: "Hémorragique",
    items: [
      "m-hemo-sangsue g-hemo-farceur e-hemo-trou",
      "a-hemo-rage cape-abysses hemo-sauvagerie e-hemo-switch e-imprevisibilite",
    ],
  },
  { name: "Éclipse", items: ["ecl-couronne cape-ecl a-ecl"] },
];

for (const { items, back } of RESERVE) {
  if (back) continue;
  for (const id of items.join(" ").split(" ")) {
    const item = ITEM_BY_ID[id];
    if (item) item.aside = true;
  }
}

/* un article qu'on peut encore gagner ou acheter */
const isOut = (item) => !item.retired && !item.aside;

/* un défi exotique dont toutes les récompenses sont de côté attend avec elles */
for (const trophy of TROPHIES) {
  const items = ITEMS.filter((item) => item.troph === trophy.id);
  if (trophy.id.startsWith("exo-") && items.length && !items.some(isOut)) trophy.off = trophy.aside = true;
}
