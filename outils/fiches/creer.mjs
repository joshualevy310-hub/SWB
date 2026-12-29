/* Fabrique les fiches PDF : node outils/fiches/creer.mjs [dossier]
   Réglages lus dans le jeu (mesures/chiffres.json), combats mesurés (mesures/resume.json),
   fenêtres vérifiées en jeu (mesures/fenetres.json), photos (docs/photos). */
import fs from "node:fs";
import path from "node:path";
import { createRequire } from "node:module";
import { pathToFileURL } from "node:url";
import {
  BLEU,
  NIVEAUX,
  ORANGE,
  VERT,
  bars,
  avecCoffre,
  cover,
  document,
  dot,
  full,
  lines,
  ms,
  nb,
  page,
  pct,
  photo,
  points,
  sec,
  table,
  tiles,
  tip,
} from "./gabarit.mjs";

const here = import.meta.dirname;
const out = path.resolve(process.argv[2] || path.join(here, "../../docs"));
const read = (name) => JSON.parse(fs.readFileSync(path.join(here, "mesures", name), "utf8"));
const C = read("chiffres.json");
const M = read("resume.json");

const RANGS = C.rangs.map(([elo, nom, couleur], i) => ({
  i,
  elo,
  nom,
  couleur,
  salle: C.salles[i],
  fin: C.rangs[i + 1]?.[0],
}));
const regle = (i) => C.regles[i];
/* temps de réaction moyen quand le bot n'a pas deviné : voir, choisir, appuyer */
const milieu = ([bas, haut]) => (bas + haut) / 2;
const surpris = (d) => d.react + milieu(C.mains.see) + milieu(C.mains.click);
const entre = ([bas, haut]) => `${bas} à ${ms(haut)}`;
const mes = (i) => M["rang:" + i];
const FRAPPE = C.frappe.strike;
const BASE = {
  jab: C.armement.jab.wind + 50,
  hookL: C.armement.hookL.wind + 60,
  hookR: C.armement.hookR.wind + 60,
  upper: C.armement.upper.wind + 70,
};
const armement = (i, type) => (BASE[type] * regle(i).wind) / 220;
const trou = (i) => {
  const s = regle(i).skill;
  return 155 - 85 * s + (125 - 95 * s) + (80 - 60 * s);
};
const nomRang = (r) => dot(r.couleur) + r.nom;
const eloTexte = (r) => (r.fin ? `${nb(r.elo)} à ${nb(r.fin - 1)} Elo` : `${nb(r.elo)} Elo et plus`);
const mention = "Mesuré : 1 200 combats par rang.";

/* ---------- 1. Les bots, rang par rang ---------- */
const CONSEILS = [
  "Il esquive à peine un coup sur huit et ne pare presque jamais. Attaque souvent, varie, et apprends à regarder son armement : il est lent.",
  "Il attaque bien plus que Rookie, mais il se couvre peu. Esquive, puis frappe tout de suite.",
  "C’est lui qui se cache le plus. Use sa garde avec des uppercuts, ou fais-la baisser avec une feinte.",
  "Presque une attaque sur deux est une série. Après une esquive, reste prêt pour le coup suivant.",
  "Il répond juste après ses esquives. Ne frappe pas au hasard : attends une ouverture, ou feinte d’abord.",
  "Il retient tes habitudes. Si tu as un coup préféré, il l’esquive ou le pare. Partage tes frappes entre les quatre.",
  "Il apprend ton rythme et frappe juste avant toi. Change la durée de tes pauses, et feinte quand il veut te couper.",
  "Un coup sur quatre change en route, vers l’endroit où tu te défends mal. Regarde le dernier geste, pas le premier.",
  "S’il baisse les bras avec une jauge de souffle pleine, c’est un piège : n’y va pas. Change tout, tout le temps.",
];

const rangPage = (r) => {
  const m = mes(r.i),
    d = regle(r.i);
  return page(
    r.nom,
    `<p><strong>Sa spécialité.</strong> ${d.sign}</p>` +
      tiles([
        ["Armement direct", ms(armement(r.i, "jab"))],
        ["Armement crochet", ms(armement(r.i, "hookL"))],
        ["Armement uppercut", ms(armement(r.i, "upper"))],
        ["Coups par minute", nb(m.coupsMin)],
        ["Une attaque toutes les", sec(m.intervalle)],
        ["Entre 2 coups d’une série", ms(trou(r.i))],
        [
          "Attaques en série",
          pct(m.series),
          m.series3 >= 0.005 ? "dont " + pct(m.series3) + " à 3 coups" : "jamais 3 coups",
        ],
        ["Feintes", pct(m.feintes), "de ses attaques"],
        ["Change de coup", pct(m.feintesAvancees), "de ses coups"],
        ["Esquive", pct(m.esquive), "de tes coups"],
        ["Pare", pct(m.parade), "de tes coups"],
        ["Touche", pct(m.precision), "de ses coups"],
        ["Réagit en", ms(surpris(d)), `surpris (${ms(d.react)} s’il t’a lu)`],
        ["Te contre", pct(d.ctr), "après son esquive"],
        ["Retient", nb(d.memory) + " coups"],
      ]) +
      tip("Pour le battre", CONSEILS[r.i]),
    { sur: `${eloTexte(r)} · ${r.salle}`, image: photo("rang-" + r.i), accent: r.couleur, place: "50% 33%" },
  );
};

const bots = [
  cover(
    "Les bots, rang par rang",
    "Vitesse d’attaque, feintes, séries, esquives et parades des 9 rangs du duel classé.",
    photo("rang-8"),
    "50% 0%",
  ),
  page(
    "L’essentiel",
    points([
      "Tous les bots ont <strong>100 PV</strong> et font <strong>les mêmes dégâts que toi</strong>. Ce qui change, c’est leur vitesse et leur tête.",
      "<strong>Chaque rang a sa spécialité.</strong> Tu dois jouer autrement à chaque montée.",
      `L’armement baisse jusqu’à <strong>Platine</strong> (${ms(armement(4, "jab"))} au direct), puis ne bouge plus.`,
      `Leur mémoire est celle d’un humain : ${nb(regle(0).memory)} coups à Rookie, ${nb(regle(5).memory)} à Diamant, <strong>${nb(regle(8).memory)} à Royale</strong>. Ce que tu ne fais plus, ils l’oublient.`,
      `Leurs parades montent à chaque rang : ${[4, 5, 6, 7].map((i) => pct(mes(i).parade)).join(", ")}, puis <strong>${pct(mes(8).parade)} à Royale</strong>.`,
      `Ils esquivent de plus en plus : ${pct(mes(0).esquive)} de tes coups à Rookie, ${pct(mes(4).esquive)} à Platine, près de 40 % à Champion.`,
      `Une feinte les trompe <strong>${pct(mes(0).mord)} du temps à Rookie, ${pct(mes(5).mord)} à Diamant, ${pct(mes(8).mord)} à Royale</strong>, qui s’en méfie.`,
      `Ils ont des yeux et un doigt : surpris, il leur faut <strong>${entre(C.mains.see)}</strong> pour voir ton coup et <strong>${entre(C.mains.click)}</strong> pour appuyer, en plus du temps de choisir.`,
    ]) +
      '<h2>D’où viennent les chiffres</h2><p><strong>Réglé</strong> : lu dans le code du jeu. <strong>Mesuré</strong> : 10 800 combats classés joués en accéléré avec les vraies règles, contre un joueur-test piloté par ordinateur.</p><p class="note">Ce joueur-test réagit comme un humain, à quatre niveaux : débutant (520 ms pour esquiver, il essaie une fois sur deux), régulier (440 ms, 68 % des coups), fort (390 ms, 80 %) et très fort (335 ms, 90 %, et il varie son jeu). Il ne se fatigue pas et ne stresse pas : en vrai, gagner est plus dur.</p>',
  ),
  page(
    "Une spécialité par rang",
    table(
      ["Rang", "Ce qu’il fait de mieux"],
      RANGS.map((r) => [nomRang(r), regle(r.i).sign]),
      { cls: "text" },
    ) + "<p>Cette phrase est aussi écrite dans le jeu, sur l’écran de ton rang.</p>",
  ),
  page(
    "Comment il te lit",
    "<p>Il regarde ce que tu fais, puis choisit une réponse. Si elle marche, il la garde. Sinon, il en essaie une autre.</p>" +
      table(
        ["Ce que tu fais", "Ce qu’il répond"],
        [
          ["Tu n’attaques plus", "Il te presse, te teste, ou attend aussi"],
          ["Tu attaques beaucoup", "Il te coupe, ou te laisse venir"],
          ["Tu places plusieurs coups", "Il casse ton temps fort"],
          ["Tu restes en garde", "Il feinte pour user ta garde"],
          ["Tu n’as plus de souffle", "Il accélère"],
          ["Tu ne fais qu’attendre", "Il feinte, ou attend plus longtemps que toi"],
          ["Tu esquives toutes ses séries", "Il s’arrête après le premier coup"],
          ["Tu feintes beaucoup", "Il ne bouge plus trop tôt"],
          ["Tu es presque K.O.", "Il ouvre un faux passage"],
          ["Il est presque K.O.", "Il esquive et pare jusqu’à la cloche"],
        ],
        { cls: "text" },
      ) +
      points([
        "Tout ça commence un peu à <strong>Platine</strong> et devient complet à <strong>Royale</strong>.",
        "Il ne lit <strong>jamais tes touches</strong> : il ne connaît que les coups déjà vus.",
        "« <strong>LU !</strong> » : il avait deviné ton coup. « <strong>PIÈGE !</strong> » : tu as frappé dans sa fausse ouverture.",
      ]),
  ),
  page(
    "Vitesse d’attaque",
    `<p>L’<strong>armement</strong> est le temps où le gant recule. Le coup touche ensuite <strong>${FRAPPE} ms</strong> plus tard.</p>` +
      table(
        ["Rang", "Direct", "Crochet", "Uppercut", "Direct :<br>temps total"],
        RANGS.map((r) => [
          nomRang(r),
          ms(armement(r.i, "jab")),
          ms(armement(r.i, "hookL")),
          ms(armement(r.i, "upper")),
          ms(armement(r.i, "jab") + FRAPPE),
        ]),
        { note: "Réglé. Temps total : du début de l’armement jusqu’à l’impact." },
      ) +
      points([
        "Le <strong>2<sup>e</sup> coup</strong> d’une série s’arme 10 % plus vite.",
        "S’il <strong>répète</strong> le même coup, il s’arme 15 % plus lentement, puis 30 %.",
        "S’il est <strong>essoufflé</strong>, son armement est 60 % plus long.",
        "Une <strong>feinte</strong> dure " + ms(360) + " (plus à Rookie, Bronze, Argent et Or).",
      ]),
  ),
  page(
    "Rythme",
    "<p>Le nombre de vrais coups lancés par minute (feintes non comptées).</p>" +
      bars(RANGS.map((r) => [nomRang(r), mes(r.i).coupsMin, nb(mes(r.i).coupsMin)])) +
      points([
        `Entre Rookie et Royale, il lance <strong>${pct(mes(8).coupsMin / mes(0).coupsMin - 1)} de coups en plus</strong>.`,
        "Un combat dure en moyenne " + nb(mes(0).duree) + " s à Rookie et " + nb(mes(8).duree) + " s à Royale.",
      ]),
    { image: photo("rang-2"), haut: 46, place: "50% 34%" },
  ),
  page(
    "Ses temps morts",
    "<p>Le temps où il ne frappe pas. C’est là que tu peux placer tes coups.</p>" +
      table(
        ["Rang", "Entre deux<br>attaques", "Dans une<br>série"],
        RANGS.map((r) => [nomRang(r), sec(mes(r.i).intervalle), ms(trou(r.i))]),
        {
          note: "Entre deux attaques : mesuré, valeur du milieu. Dans une série : réglé, de l’impact au début de l’armement suivant.",
        },
      ),
    { image: photo("rang-4"), haut: 46, place: "50% 34%" },
  ),
  page(
    "Ses attaques",
    table(
      ["Rang", "Séries", "dont 3<br>coups", "Feintes", "Change<br>de coup"],
      RANGS.map((r) => {
        const m = mes(r.i);
        return [nomRang(r), pct(m.series), pct(m.series3), pct(m.feintes), pct(m.feintesAvancees)];
      }),
      {
        note:
          mention +
          " Séries et feintes : part de ses attaques. « Change de coup » : il commence un coup et en lance un autre (la feinte avancée).",
      },
    ) +
      "<h2>Quels coups il choisit</h2>" +
      table(
        ["Rang", "Direct", "Crochet G", "Crochet D", "Uppercut"],
        [0, 3, 5, 8].map((i) => {
          const c = mes(i).choix;
          return [nomRang(RANGS[i]), pct(c.jab), pct(c.hookL), pct(c.hookR), pct(c.upper)];
        }),
      ) +
      "<p>Il insiste sur le coup que tu esquives le moins bien, et change d’avis si tu te corriges.</p>",
  ),
  page(
    "Sa défense",
    table(
      ["Rang", "Esquive", "Pare", "Garde<br>levée", "Mord à<br>ta feinte"],
      RANGS.map((r) => {
        const m = mes(r.i);
        return [nomRang(r), pct(m.esquive), pct(m.parade), pct(m.gardeTemps), pct(m.mord)];
      }),
      { note: mention + " Esquive et parade : part de tes vrais coups. Garde levée : part du combat." },
    ) +
      points([
        `<strong>Argent</strong> est celui qui se cache le plus : garde levée ${pct(mes(2).gardeTemps)} du temps.`,
        "Aux petits rangs, il réagit peu, donc il mord moins à tes feintes. C’est à Diamant et à Champion qu’il mord le plus. Ensuite il s’en méfie, surtout Royale.",
        `Aux petits rangs, il <strong>panique</strong> : environ ${nb(mes(0).faussesEsquives)} esquives au hasard par combat à Rookie, presque aucune dès Légendaire.`,
        "Si tu lances beaucoup de coups d’affilée, il se sent sous pression : il esquive plus, et contre plus.",
      ]),
  ),
  page(
    "Son cerveau",
    table(
      ["Rang", "Réaction,<br>surpris", "S’il a<br>deviné", "Retient", "Te contre", "Envie de<br>te couper"],
      RANGS.map((r) => {
        const d = regle(r.i);
        return [nomRang(r), ms(surpris(d)), ms(d.react), nb(d.memory) + " coups", pct(d.ctr), pct(d.intr)];
      }),
      { note: "Réglé. Ce sont les valeurs de départ : la personnalité du bot les fait bouger un peu." },
    ) +
      points([
        `<strong>Surpris</strong> : ${entre(C.mains.see)} pour voir, ${entre(C.mains.click)} pour appuyer, plus le temps de choisir. Ce sont des moyennes : il ne met jamais deux fois le même temps.`,
        "<strong>Retient</strong> : il cherche ce que tu répètes dans tes derniers coups, puis il oublie.",
        "<strong>Te contre</strong> : sa chance de frapper juste après avoir esquivé.",
        "<strong>Envie de te couper</strong> : sa chance d’essayer de frapper juste avant toi. À partir de Champion, il choisit son moment selon ton rythme.",
      ]) +
      tip(
        "Personnalité",
        "En classé, chaque bot reçoit au hasard une des 7 personnalités (voir la fiche des difficultés). Jamais deux fois de suite la même.",
      ),
  ),
  page(
    "Ce qui les rend humains",
    "<p>Des traits que tous les bots partagent. Plus le rang est haut, plus ils se voient.</p>" +
      points([
        `<strong>Il lit les barres.</strong> Sous ${nb(C.mains.danger)} PV, il commence à jouer sa peau. À fond quand un seul coup peut le coucher (${nb(C.degats.upper)} PV) : moins de séries, plus de souffle gardé pour esquiver.`,
        "<strong>Le doigt prêt.</strong> En danger, il esquive plus et plus vite. Mais il est nerveux : <strong>il mord plus à tes feintes</strong>. C’est le moment d’en faire.",
        "<strong>Une mémoire d’humain.</strong> Il retient peu, et il oublie. Une habitude pas revue depuis " +
          nb(C.mains.forget / 1000) +
          " s ne compte plus qu’à moitié.",
        "<strong>Il vise ton point faible.</strong> Il compte surtout ses derniers essais : corrige-toi, et il change de cible.",
        `<strong>Jamais deux fois le même temps.</strong> Voir : ${entre(C.mains.see)}. Appuyer : ${entre(C.mains.click)}. Le plus souvent au milieu.`,
        "<strong>Il ne s’entête pas.</strong> Si ses séries le laissent figé devant toi, il arrête d’en faire. Un peu à partir de Platine, à fond à Royale.",
        "<strong>Il reste attentif en frappant.</strong> Si ton coup part, il peut lâcher sa feinte ou son coup pour se défendre. Rare avant Champion, presque toujours à Royale.",
        "<strong>La double esquive.</strong> Piégé par ta feinte avancée, il peut se rattraper de l’autre côté. Ça lui coûte du souffle, et il ne peut plus contrer.",
      ]) +
      tip(
        "Quand il est presque K.O.",
        "Mesuré, Royale à 8 PV au lieu de 100 : il esquive 54 % de tes coups (au lieu de 37 %), mais il mord à 32 % de tes feintes (au lieu de 13 %). Feinte, puis frappe. À Rookie et Bronze, presque rien ne change.",
      ),
  ),
  page(
    "Qui gagne ?",
    "<p>Part de victoires du joueur-test, selon son niveau et le rang du bot.</p>" +
      lines(
        ["Roo", "Bro", "Arg", "Or", "Pla", "Dia", "Cha", "Lég", "Roy"],
        [
          ["champion", "Très fort"],
          ["fort", "Fort"],
          ["regulier", "Régulier"],
          ["debutant", "Débutant"],
        ].map(([k, nom]) => ({ nom, couleur: NIVEAUX[k], valeurs: RANGS.map((r) => M[`rang:${r.i}/${k}`].victoires) })),
      ) +
      table(
        ["Rang", "Débutant", "Régulier", "Fort", "Très fort", "Durée"],
        RANGS.map((r) => [
          nomRang(r),
          ...["debutant", "regulier", "fort", "champion"].map((k) => pct(M[`rang:${r.i}/${k}`].victoires)),
          nb(mes(r.i).duree) + " s",
        ]),
        { note: "300 combats par case. Durée : temps de combat réel, sans le décompte ni la pause." },
      ) +
      "<p>Un combat sur deux gagné : entre <strong>Argent et Or</strong> pour le débutant, <strong>Diamant et Champion</strong> pour le régulier. Royale prend <strong>quatre combats sur dix au fort</strong>.</p>",
  ),
  ...RANGS.map(rangPage),
];

/* ---------- 2. Les bots par difficulté ---------- */
const NIV = [
  {
    k: "facile",
    nom: "Facile",
    rang: 1,
    c: "#5fd3c4",
    mot: "Le bot du rang Bronze. Il attaque beaucoup mais se défend peu : parfait pour apprendre à esquiver puis répondre.",
  },
  {
    k: "normal",
    nom: "Normal",
    rang: 3,
    c: "#7fb4ff",
    mot: "Le bot du rang Or, celui qui enchaîne le plus : attends la fin de sa série avant de répondre.",
  },
  {
    k: "difficile",
    nom: "Difficile",
    rang: 5,
    c: "#f2c14e",
    mot: "Le bot du rang Diamant. Il retient tes habitudes : il pare et esquive le coup que tu répètes.",
  },
  {
    k: "legende",
    nom: "Légende",
    rang: 7,
    c: "#c77dff",
    mot: "Le bot du rang Légendaire. Il change de coup en route, vers ton point faible : bouge au dernier moment.",
  },
];
const E = C.entrainement;
const difficulte = [
  cover(
    "Les bots par difficulté",
    "Facile, Normal, Difficile, Légende, l’entraînement et les 7 personnalités.",
    photo("rang-5"),
    "50% 0%",
  ),
  page(
    "Quatre niveaux",
    "<p>En duel, chaque difficulté reprend le cerveau d’un bot classé.</p>" +
      table(
        ["Difficulté", "Bot du rang"],
        NIV.map((n) => [dot(n.c) + n.nom, RANGS[n.rang].nom]),
      ) +
      "<h2>Vitesse et rythme</h2>" +
      table(
        ["", ...NIV.map((n) => n.nom)],
        [
          ["Armement direct", ...NIV.map((n) => ms(armement(n.rang, "jab")))],
          ["Armement crochet", ...NIV.map((n) => ms(armement(n.rang, "hookL")))],
          ["Armement uppercut", ...NIV.map((n) => ms(armement(n.rang, "upper")))],
          ["Dans une série", ...NIV.map((n) => ms(trou(n.rang)))],
          ["Entre 2 attaques", ...NIV.map((n) => sec(M["niveau:" + n.k].intervalle))],
          ["Coups par minute", ...NIV.map((n) => nb(M["niveau:" + n.k].coupsMin))],
        ],
        { note: "Armement et séries : réglé. Le reste : mesuré." },
      ),
  ),
  page(
    "Leurs mécaniques",
    table(
      ["", ...NIV.map((n) => n.nom)],
      [
        ["Séries", "series"],
        ["Feintes", "feintes"],
        ["Change de coup", "feintesAvancees"],
        ["Esquive", "esquive"],
        ["Pare", "parade"],
        ["Garde levée", "gardeTemps"],
        ["Touche", "precision"],
      ].map(([nom, k]) => [nom, ...NIV.map((n) => pct(M["niveau:" + n.k][k]))]),
      { note: "Mesuré : 900 combats par difficulté." },
    ) +
      "<h2>Leur cerveau</h2>" +
      table(
        ["", ...NIV.map((n) => n.nom)],
        [
          ["Réaction, surpris", (d) => ms(surpris(d))],
          ["Réaction, s’il t’a lu", (d) => ms(d.react)],
          ["Retient", (d) => nb(d.memory) + " coups"],
          ["Te contre", (d) => pct(d.ctr)],
          ["Envie de te couper", (d) => pct(d.intr)],
        ].map(([nom, f]) => [nom, ...NIV.map((n) => f(regle(n.rang)))]),
        { note: "Réglé." },
      ),
  ),
  ...NIV.map((n) => {
    const m = M["niveau:" + n.k],
      d = regle(n.rang);
    return page(
      n.nom,
      tiles([
        ["Coups par minute", nb(m.coupsMin)],
        ["Une attaque toutes les", sec(m.intervalle)],
        ["Dégâts par minute", nb(m.degatsMin), "face au joueur-test"],
        ["Attaques en série", pct(m.series)],
        ["Feintes", pct(m.feintes)],
        ["Change de coup", pct(m.feintesAvancees)],
        ["Esquive", pct(m.esquive), "de tes coups"],
        ["Pare", pct(m.parade), "de tes coups"],
        ["Mord à ta feinte", pct(m.mord)],
        ["Réagit en", ms(surpris(d)), `surpris (${ms(d.react)} s’il t’a lu)`],
        ["Te contre", pct(d.ctr)],
        ["Retient", nb(d.memory) + " coups"],
      ]) +
        "<h2>Victoires du joueur-test</h2>" +
        bars(
          [
            ["Débutant", "debutant"],
            ["Régulier", "regulier"],
            ["Fort", "fort"],
          ].map(([nom, k]) => {
            const v = M[`niveau:${n.k}/${k}`].victoires;
            return [nom, v, pct(v)];
          }),
          { max: 1 },
        ) +
        tip("À savoir", n.mot),
      {
        sur: "Même bot que le rang " + RANGS[n.rang].nom,
        image: photo("rang-" + n.rang),
        accent: n.c,
        haut: 51,
        place: "50% 33%",
      },
    );
  }),
  page(
    "Entraînement",
    "<h2>Attaquant : il ne fait que frapper</h2>" +
      table(
        ["Niveau", "Armement", "Pause", "Séries", "Feintes"],
        [
          ["Facile", "atk-facile"],
          ["Normal", "atk-normal"],
          ["Difficile", "atk-difficile"],
          ["Légende", "atk-legende"],
          ["Impossible", "atk-impossible"],
        ].map(([nom, k]) => {
          const e = E[k];
          return [
            nom,
            ms(e.wind),
            nb((e.idle[0] * 0.8) / 1000, 1) + " à " + sec(e.idle[1] * 0.8),
            pct(e.combo),
            pct(e.feint),
          ];
        }),
      ) +
      "<h2>Esquiveur : il ne fait qu’éviter</h2>" +
      table(
        ["Niveau", "Réaction", "Esquive", "Mord à<br>ta feinte"],
        [
          ["Facile", "dodge-facile"],
          ["Normal", "dodge-normal"],
          ["Difficile", "dodge-difficile"],
          ["Légende", "dodge-legende"],
        ].map(([nom, k]) => {
          const e = E[k];
          return [nom, ms(surpris(e)), pct(e.dodgeP), pct(e.biteP)];
        }),
        {
          note: "Réglé. Les armements de l’Attaquant sont des bases : le jeu les ajuste un peu selon le coup et la série.",
        },
      ) +
      points([
        "<strong>Impossible</strong> (esquiveur ou duel) : il évite <strong>tous</strong> tes coups simples. Seules la feinte avancée et une ouverture passent.",
        "<strong>Duel d’entraînement</strong> : même cerveau que Facile, Normal, Difficile et Légende.",
        "<strong>Sac de frappe</strong> : 100 PV, ne bouge pas, ne frappe pas.",
      ]),
  ),
  page(
    "7 personnalités",
    "<p>Le même bot ne joue pas pareil selon son caractère. En duel, tu peux le choisir ou le laisser au hasard.</p>" +
      points(C.personnalites.map(([nom, texte]) => `<strong>${nom}</strong> : ${texte}`)) +
      "<h2>Ton clone</h2><p>Il copie <strong>ta</strong> façon de jouer : ton rythme, tes coups préférés, tes feintes, tes séries. Plus tu joues, plus il te ressemble.</p>" +
      tip(
        "Mémoire",
        "Hors du classé aussi, chaque personnalité garde un souvenir de tes combats contre elle. Le bouton « Oublier mes habitudes » remet tout à zéro.",
      ),
  ),
];

/* ---------- 3. Tes stats ---------- */
const F = read("fenetres.json");
const coup = (mode, type) => F.coups[`${mode}:${type}`];
const COUPS = [
  ["Direct", "jab"],
  ["Crochet gauche", "hookL"],
  ["Crochet droit", "hookR"],
  ["Uppercut", "upper"],
];
const D = C.degats;
const garde = (d, i, frais) => Math.max(1, Math.round(d * C.gardePart[i] * (frais ? 0.74 : 1)));
const cout = { jab: 1, hookL: 1.5, hookR: 1.5, upper: 2 };
const tesStats = [
  cover(
    "Tes stats",
    "Dégâts, armement, vitesse, souffle, garde et séries : tout ce que font tes coups.",
    photo("rang-1"),
    "50% 0%",
  ),
  page(
    "Tes coups",
    table(
      ["Coup", "Dégâts", "Souffle", "Pour un KO"],
      COUPS.map(([nom, k]) => [nom, nb(D[k]), nb(cout[k], cout[k] % 1 ? 1 : 0), Math.ceil(100 / D[k]) + " coups"]),
      {
        note: "Droitier : crochet droit +1 (8 dégâts). Gaucher : crochet gauche +1 (8 dégâts). Ça se choisit dans les réglages.",
      },
    ) +
      "<h2>Comment les lancer</h2>" +
      table(
        ["Action", "Sur téléphone"],
        [
          ["Direct", "tape en haut, au centre"],
          ["Crochets", "tape à gauche ou à droite"],
          ["Uppercut", "tape en bas"],
          ["Feinte", "tape 2 fois vite, même endroit"],
          ["Esquive", "glisse le doigt"],
          ["Garde", "garde le doigt posé 145 ms"],
          ["Parade", "relâche la garde au bon moment"],
        ],
        { note: "Au clavier : garde avec G ou Maj, feinte avec Espace." },
      ) +
      "<p>Tes cosmétiques ne changent ni tes dégâts ni tes PV. Seule exception : le <strong>Marteau de la sentence</strong> enchaîne ses séries 50 ms plus lentement.</p>",
  ),
  page(
    "Ta vitesse",
    "<h2>En duel classé et contre les bots</h2>" +
      table(
        ["Coup", "Armement", "Touche<br>après", "Coup<br>suivant"],
        COUPS.map(([nom, k]) => {
          const c = coup("ranked", k);
          return [nom, ms(c.hit - FRAPPE), ms(c.hit), ms(c.cycle)];
        }),
      ) +
      "<h2>En Sangsue et en ligne</h2>" +
      table(
        ["Coup", "Armement", "Touche<br>après", "Coup<br>suivant"],
        COUPS.map(([nom, k]) => {
          const c = coup("sangsue", k);
          return [nom, ms(c.hit - FRAPPE), ms(c.hit), ms(c.cycle)];
        }),
        { note: "Vérifié en jeu, à la milliseconde. « Coup suivant » : quand tu peux relancer un coup simple." },
      ),
    { image: photo("rang-2"), haut: 46, place: "50% 34%" },
  ),
  page(
    "Séries et répétition",
    points([
      "<strong>Change de zone</strong> à chaque coup : deux fois le même coup ne s’enchaînent pas.",
      "3 coups maximum. Le coup suivant part <strong>110 ms</strong> après l’impact (60 ms en ligne).",
      "Le <strong>2<sup>e</sup> coup</strong> s’arme 10 % plus vite.",
      "Le <strong>3<sup>e</sup> coup</strong> coûte 0,5 souffle de plus.",
      "Les <strong>3 coups touchent</strong> : l’adversaire est sonné <strong>650 ms</strong>.",
    ]) +
      "<h2>Les meilleures séries (droitier)</h2>" +
      table(
        ["Série", "Dégâts", "Souffle"],
        [
          ["Uppercut · crochet D · uppercut", 26, 6],
          ["Crochet D · uppercut · crochet D", 25, 5.5],
          ["Crochet G · crochet D · uppercut", 24, 5.5],
          ["Direct · crochet D · uppercut", 22, 5],
          ["Direct · crochet D · direct", 18, 4],
        ].map(([a, b, c]) => [a, b, nb(c, c % 1 ? 1 : 0)]),
      ) +
      "<h2>Si tu répètes le même coup</h2>" +
      table(
        ["Fois de suite", "Armement", "Souffle"],
        [
          ["2<sup>e</sup> fois", "+15 %", "normal"],
          ["3<sup>e</sup> fois et plus", "+30 %", "+0,5"],
        ],
        { note: "Ça s’efface si tu changes de coup, si tu réussis une esquive, ou après 2 s sans rien faire." },
      ),
  ),
  page(
    "Ton souffle",
    "<p>Tu as <strong>10 points</strong>. Sans assez de souffle, ton coup s’arme 60 % plus lentement. Sous 1 point, tes esquives partent en retard.</p>" +
      table(
        ["Ce qui coûte", "Souffle"],
        [
          ["Direct", "1"],
          ["Crochet", "1,5"],
          ["Uppercut", "2"],
          ["Esquive", "1"],
          ["Feinte", "1"],
          ["2 feintes de suite", "2"],
          ["Garde levée", "0,25 par seconde"],
          ["Coup reçu en garde", "0,3 à 0,5"],
          ["Feinte avancée", "1, et le vrai coup"],
        ],
      ) +
      table(
        ["Ce qui en rend", "Souffle"],
        [
          ["Esquive parfaite", "+2"],
          ["Esquive normale ou de justesse", "+1"],
          ["Feinte lue sans bouger", "+1"],
          ["Il mord à ta feinte", "+1"],
          ["Coup simple qui touche", "+0,5"],
        ],
      ),
  ),
  page(
    "Récupérer",
    points([
      "Au centre, sans rien faire : <strong>1 point toutes les 220 ms</strong>. En action : 350 ms.",
      "Rien ne revient pendant les 320 ms après une action, ni garde levée.",
      "Coups dans le vide : récupération jusqu’à <strong>2,4 fois plus lente</strong>.",
      "Plus de 4,2 s sans attaquer : tu ne récupères plus.",
    ]) +
      "<h2>Temps pour remplir la jauge (10 points)</h2>" +
      bars([
        ["Au centre", 2.2, "2,2 s"],
        ["En action", 3.5, "3,5 s"],
        ["1 raté", 3, "3 s au centre"],
        ["4 ratés", 5.3, "5,3 s au centre"],
      ]) +
      '<p class="note">Chaque raté ralentit la récupération de 35 %, jusqu’à quatre ratés. Toucher l’adversaire efface tout ; sinon, un raté s’oublie toutes les 3 s.</p>' +
      tip(
        "En pratique",
        "Le meilleur moyen de récupérer n’est pas d’attendre : c’est une esquive parfaite (+2) suivie d’un coup simple qui touche (+0,5).",
      ),
    { image: photo("rang-6"), haut: 46, place: "50% 34%" },
  ),
  page(
    "Ta garde",
    "<p>Dégâts reçus selon l’état de ta garde. « Fraîche » : levée depuis moins de 0,55 s.</p>" +
      table(
        ["Jauge", "Direct", "Crochet", "Crochet<br>fort", "Uppercut"],
        [
          ["Sans garde", 5, 7, 8, 9],
          ["Pleine et fraîche", ...[5, 7, 8, 9].map((d) => garde(d, 0, true))],
          ["Pleine", ...[5, 7, 8, 9].map((d) => garde(d, 0))],
          ["À moitié", ...[5, 7, 8, 9].map((d) => garde(d, 2))],
          ["Presque vide", ...[5, 7, 8, 9].map((d) => garde(d, 4))],
        ],
        { note: "Crochet fort : celui de la main forte de l’adversaire (8 dégâts)." },
      ) +
      table(
        ["Ta jauge de garde", ""],
        [
          ["Coup bloqué", "−12 %"],
          ["Uppercut bloqué", "−18 %"],
          ["Feinte reçue en garde", "−10 %"],
          ["Garde levée", "−2,5 % par seconde, puis plus vite après 3 s"],
          ["Esquive parfaite", "+5 %"],
          ["Entre les deux rounds", "+25 %"],
          ["Repos", "+1 à +4,5 % par seconde selon ton souffle"],
        ].map(([a, b]) => [a, b]),
      ) +
      points([
        "Elle remonte seulement après <strong>1,5 s</strong> sans garder.",
        "À 0 %, elle casse : tu es sonné <strong>400 ms</strong>, et sans garde pendant 1,4 s.",
      ]),
  ),
  page(
    "Feintes et ouvertures",
    "<h2>Ta feinte</h2>" +
      points([
        "Deux appuis rapides sur le même coup (moins de <strong>260 ms</strong>). Elle dure <strong>360 ms</strong>.",
        "Il mord : il est paralysé <strong>650 ms</strong>. Il ne bouge pas : tu perds 0,5 souffle.",
        "3 feintes de suite : la troisième se voit, elle ne marche plus.",
      ]) +
      `<h2>La feinte avancée</h2><p>Pendant l’armement, tape <strong>deux fois</strong> un autre coup : tu changes d’attaque au dernier moment. Tu as <strong>${ms(C.avanceeLimite)}</strong> pour les trois appuis. Le premier coup est remboursé.</p>` +
      table(
        ["Coup de départ", "Devient", "Armement"],
        [
          ["Direct", "Crochet gauche", ms(C.avancee.hookL)],
          ["Crochet gauche", "Direct", ms(C.avancee.jab)],
          ["Crochet droit", "Uppercut", ms(C.avancee.upper)],
          ["Uppercut", "Crochet droit", ms(C.avancee.hookR)],
        ],
        { note: "Le coup avancé fait 2 dégâts de moins." },
      ),
    { image: photo("rang-7"), haut: 46, place: "50% 34%" },
  ),
  page(
    "Quand tu rates",
    "<p>Un coup esquivé ou paré peut te <strong>figer</strong>. Plus tu es loin dans ta série, plus c’est long.</p>" +
      table(
        ["Ton coup", "Esquivé", "Paré"],
        ["1<sup>er</sup>", "2<sup>e</sup> de la série", "3<sup>e</sup> de la série"].map((n, i) => [
          n,
          ms(C.expose.esquive[i]),
          ms(C.expose.parade[i]),
        ]),
        {
          note: "Un premier coup esquivé ne te fige que si l’esquive est de justesse. Le deuxième, si elle est parfaite ou de justesse. Le troisième, toujours.",
        },
      ) +
      points([
        "Un coup qui touche pendant ton armement <strong>l’annule</strong>.",
        "Si tu te fais piéger par une feinte : figé <strong>650 ms</strong>.",
        "Garde cassée : <strong>400 ms</strong>.",
        "3 coups encaissés dans la même série : sonné <strong>650 ms</strong>.",
      ]) +
      tip(
        "À retenir",
        "Le 3<sup>e</sup> coup rapporte gros (tu le sonnes), mais il coûte gros aussi : raté, il te fige jusqu’à 0,7 s.",
      ),
    { image: photo("rang-4"), haut: 46, place: "50% 34%" },
  ),
  page(
    "Ordre de grandeur",
    "<h2>Ce que peut faire un joueur</h2>" +
      table(
        ["", "Débutant", "Régulier", "Fort"],
        [
          ["Dégâts par minute", "joueurDegatsMin", (v) => nb(v)],
          ["Coups qui touchent", "touche", pct],
          ["Coups esquivés par le bot", "esquive", pct],
        ].map(([nom, k, f]) => [nom, ...["debutant", "regulier", "fort"].map((l) => f(M["rang:4/" + l][k]))]),
        { note: "Mesuré contre le bot de Platine, avec le joueur-test." },
      ) +
      "<h2>Le combat</h2>" +
      points([
        "100 PV chacun. Décompte de 3 s.",
        "2 rounds de <strong>35 s</strong>, pause de 4,2 s.",
        "À la pause, tu récupères ce que tu as perdu, jusqu’à <strong>20 PV</strong>. Lui aussi.",
        "Pas de KO : trois juges décident.",
      ]) +
      "<h2>Ce que regardent les juges</h2>" +
      points([
        "<strong>La bagarre</strong> : coups placés, dégâts, précision, séries, initiative.",
        "<strong>L’esquive</strong> : défense réussie, parades, justesse, feintes, calme.",
        "<strong>La tactique</strong> : ouvertures punies, variété, interruptions, adaptation entre les rounds. Répéter et rester passif coûte des points.",
      ]),
  ),
];

/* ---------- 4. Parade et esquives ---------- */
const frise = (segments, total, { impact = true } = {}) => {
  const W = 420,
    x = (v) => W - 26 - (v * (W - 44)) / total;
  return `<svg class="chart" viewBox="0 0 ${W} 92">${segments
    .map(
      ([a, b, color, nom]) =>
        `<rect x="${x(b) + 1}" y="34" width="${x(a) - x(b) - 2}" height="22" rx="2" fill="${color}"/>${nom ? `<text x="${(x(a) + x(b)) / 2}" y="25" text-anchor="middle" class="w">${nom}</text>` : ""}`,
    )
    .join(
      "",
    )}${[...new Set(segments.flatMap(([a, b]) => [a, b]))].map((v) => `<text x="${x(v)}" y="73" text-anchor="middle">${v}</text>`).join("")}${impact ? `<line x1="${x(0)}" x2="${x(0)}" y1="28" y2="62" stroke="#e8eefb" stroke-width="2"/><text x="${W - 26}" y="88" text-anchor="middle" class="w">impact</text>` : ""}<text x="18" y="88">ms avant l’impact</text></svg>`;
};
const W = C.fenetres;
const essouffle = {
  jab: F.essoufflee.jab.at(2)[0],
  hookL: F.essoufflee.hookL.at(2)[0],
  hookR: F.essoufflee.hookR.at(2)[0],
  upper: F.essoufflee.upper.at(2)[0],
};
const parades = [
  cover(
    "Parade et esquives",
    "Quelle esquive contre quel coup, et combien de temps tu as pour chaque réussite.",
    photo("rang-3"),
    "50% 0%",
  ),
  page(
    "La bonne esquive",
    table(
      ["Il lance", "Tu fais", "Glisse"],
      [
        ["Direct", "Baisse-toi", "vers le bas"],
        ["Crochet gauche", "Penche à droite", "vers la droite"],
        ["Crochet droit", "Penche à gauche", "vers la gauche"],
        ["Uppercut", "Recule", "vers le haut"],
      ],
    ) +
      "<h2>Le temps pour réussir en duel</h2><p>Tu dois bouger <strong>avant</strong> l’impact. Plus c’est tard, mieux c’est.</p>" +
      frise(
        [
          [0, W.just, ORANGE, "Justesse"],
          [W.just, W.perf, VERT, "Parfait"],
          [W.perf, W.earlyMin, BLEU, "Esquivé"],
        ],
        W.earlyMin,
      ) +
      table(
        ["Esquive", "Tu bouges", "Souffle", "Garde"],
        [
          [dot(ORANGE) + "Justesse", `0 à ${W.just} ms avant`, "+1", "–"],
          [dot(VERT) + "Parfaite", `${W.just} à ${W.perf} ms avant`, "+2", "+5 %"],
          [dot(BLEU) + "Normale", `${W.perf} à ${W.earlyMin} ms avant`, "+1", "–"],
          ["Trop tôt", `plus de ${W.earlyMin} ms avant`, "0", "–"],
        ],
        { note: "Vérifié en jeu, à 5 ms près : ces temps sont les mêmes pour les quatre coups et à tous les rangs." },
      ) +
      tip(
        "Trop tôt ?",
        "Contre un bot classé, même un uppercut dure moins de 520 ms à partir de Platine. Si tu attends de voir l’armement, tu n’es jamais « trop tôt ».",
      ),
  ),
  page(
    "Ce que ça rapporte",
    "<p>Une bonne esquive peut <strong>figer</strong> l’adversaire. Ça dépend de la place du coup dans sa série.</p>" +
      table(
        ["Son coup", "Figé si l’esquive est…", "Durée"],
        [
          ["1<sup>er</sup>", "de justesse", ms(C.expose.esquive[0])],
          ["2<sup>e</sup> de la série", "parfaite ou de justesse", ms(C.expose.esquive[1])],
          ["3<sup>e</sup> de la série", "réussie", ms(C.expose.esquive[2])],
        ],
      ) +
      "<h2>Le temps que tu as pour réagir</h2><p>Du début de son armement jusqu’à l’impact.</p>" +
      table(
        ["Rang du bot", "Direct", "Crochet", "Uppercut"],
        [1, 2, 3, 4, 8].map((i) => [
          i === 4 ? dot(RANGS[4].couleur) + "Platine à Royale" : i === 8 ? "Sangsue, table 10" : nomRang(RANGS[i]),
          ...(i === 8
            ? ["jab", "hookL", "upper"].map((t) => ms(M["table:10"].armement[t] + 170))
            : ["jab", "hookL", "upper"].map((t) => ms(armement(i, t) + FRAPPE))),
        ]),
      ) +
      "<p>Un humain met environ 250 ms à réagir à ce qu’il voit. Contre un direct de Platine, il te reste donc à peu près <strong>130 ms</strong> : il faut lire le geste, pas attendre le coup.</p>",
  ),
  page(
    "Essoufflé",
    "<p>Sous 1 point de souffle, ton corps bouge moins vite. Il faut partir au moins :</p>" +
      table(
        ["Contre", "Avant l’impact"],
        [
          ["Un crochet", ms(essouffle.hookL)],
          ["Un uppercut", ms(essouffle.upper)],
          ["Un direct", ms(essouffle.jab)],
        ],
        { note: "Vérifié en jeu. Au-dessous, le coup te touche : « Trop lent »." },
      ) +
      points([
        "Contre un direct ou un uppercut, l’esquive parfaite devient <strong>impossible</strong>. Contre un crochet, elle reste possible.",
        "Une esquive coûte 1 souffle : garde toujours <strong>2 points de réserve</strong>.",
        "La garde, elle, marche même essoufflé.",
      ]) +
      tip(
        "Pourquoi",
        "Pencher la tête d’un côté est le mouvement le plus rapide du jeu. Se baisser et reculer demandent de bouger tout le corps.",
      ),
    { image: photo("rang-8"), haut: 46, place: "50% 34%" },
  ),
  page(
    "La parade",
    "<p>Lève la garde au moins <strong>120 ms</strong>, puis <strong>lâche juste avant l’impact</strong>.</p>" +
      frise([[0, 140, VERT, "Parade réussie, garde pleine"]], 200) +
      table(
        ["Ta garde", "Tu lâches", "Si tu viens<br>de parer"],
        [
          ["Pleine", 1],
          ["75 %", 0.75],
          ["50 %", 0.5],
          ["25 %", 0.25],
          ["Vide", 0],
        ].map(([nom, ,], i) => [
          nom,
          `0 à ${C.gardeFenetre[i]} ms avant`,
          `0 à ${Math.round(C.gardeFenetre[i] * 0.79)} ms`,
        ]),
        {
          note: "Vérifié en jeu, à la milliseconde. « Tu viens de parer » : moins de 2,3 s après un essai, 3,1 s après une réussite.",
        },
      ) +
      "<h2>Ce que ça rapporte</h2>" +
      table(
        ["Tu pares son…", "Il est figé"],
        ["1<sup>er</sup> coup", "2<sup>e</sup> coup d’une série", "3<sup>e</sup> coup d’une série"].map((n, i) => [
          n,
          ms(C.expose.parade[i]),
        ]),
      ) +
      points([
        "Aucun dégât, et sa série s’arrête.",
        "Une seule garde pare <strong>tous</strong> les coups : pas besoin de deviner lequel arrive.",
        "S’il feinte dans les 260 ms après ton lâcher, tu es piégé.",
      ]),
    { cls: "dense" },
  ),
  page(
    "Les feintes",
    "<h2>Ne pas se faire piéger</h2>" +
      points([
        "Une feinte dure <strong>360 ms</strong> d’armement, sans coup derrière. Un vrai direct part après 230 ms, un uppercut après 350 ms.",
        "Tu es piégé si tu bouges dans la <strong>deuxième moitié</strong> de sa feinte.",
        "Si tu tombes dedans : figé <strong>650 ms</strong>, et 1 souffle perdu.",
        "Si tu ne bouges pas : <strong>+1 souffle</strong> pour toi.",
      ]) +
      "<h2>Parade ou esquive ?</h2>" +
      table(
        ["", "Esquive", "Parade"],
        [
          ["Temps pour réussir", "520 ms", "90 à 140 ms"],
          ["Il faut lire le coup", "oui", "non"],
          ["Souffle", "−1, puis +1 ou +2", "0,25 par seconde"],
          ["Fige l’adversaire", "parfois", "toujours"],
          ["Durée", "180 à 600 ms", "300 à 700 ms"],
          ["Trop tôt", "ça passe quand même", "dégâts pleins"],
          ["Trop tard", "dégâts pleins", "coup bloqué"],
        ],
      ) +
      tip(
        "En pratique",
        "Esquive par défaut. Garde la parade pour le 2<sup>e</sup> ou le 3<sup>e</sup> coup d’une série : tu sais qu’il arrive, et elle le fige longtemps.",
      ),
  ),
  page(
    "Hors du duel",
    "<p>Classique, Ultime, Urbain et Boss laissent plus de temps.</p>" +
      frise(
        [
          [0, 90, ORANGE, "Justesse"],
          [90, 240, VERT, "Parfait"],
          [240, 835, BLEU, "Esquivé"],
        ],
        835,
      ) +
      table(
        ["Esquive", "Tu bouges", "Points<br>Classique", "Points<br>Urbain"],
        [
          [dot(ORANGE) + "Justesse", "0 à 90 ms avant", "30", "20"],
          [dot(VERT) + "Parfaite", "90 à 240 ms avant", "20", "15"],
          [dot(BLEU) + "Normale", "240 à 835 ms avant", "10", "10"],
          ["Trop tôt", "encore avant", "10", "5"],
        ],
        {
          note: "Au round 1 du Classique. Quand le jeu accélère, ces temps se resserrent : parfaite jusqu’à 195 ms, normale jusqu’à 450 ms. Les points sont multipliés tous les 5 esquives de suite.",
        },
      ) +
      "<h2>Dégâts reçus</h2>" +
      table(
        ["Coup", "Classique"],
        [
          ["Direct", "18"],
          ["Crochet", "20"],
          ["Uppercut", "25"],
          ["Piégé par une feinte", "6"],
        ],
      ) +
      "<h2>Le Flow</h2><p>3 esquives en 1,3 s (Classique, Ultime) ou 5 en 3,2 s (Urbain) : le temps ralentit à 60 % pendant 4,5 s.</p>",
  ),
];

/* ---------- 5. Les arènes ---------- */
const HISTOIRES = [
  "Une ampoule, un sol cassé, une vieille affiche de champion. Personne ne te regarde : tout commence ici.",
  "Les briques, les tuyaux, le sac réparé au ruban. On s’entraîne sous la ville.",
  "La lumière du jour, la vue sur l’eau, les copains du club au bord du ring.",
  "La salle de la ville : les fanions, le jury, la caméra. Tes premiers vrais matchs.",
  "Tout est mesuré : le dôme de verre, les écrans, les lignes de lumière.",
  "Une salle taillée dans le cristal, qui renvoie la lumière partout.",
  "Les tribunes pleines, les projecteurs, la ceinture en jeu sur l’écran.",
  "Les colonnes, les statues et les ailes : on se bat devant les légendes.",
  "Le trône, le vitrail et la garde. Il n’y a rien au-dessus.",
];
const arenes = [
  cover(
    "Les arènes",
    "Une salle par rang, photographiée pendant un vrai combat. Puis les autres décors du jeu.",
    photo("rang-7"),
    "50% 0%",
  ),
  ...RANGS.map((r) => full(photo("rang-" + r.i), r.salle, `${r.nom} · ${eloTexte(r)}`, HISTOIRES[r.i], r.couleur)),
  full(
    photo("sangsue-1"),
    "Le Colisée",
    "Mode Sangsue",
    "Le gagnant reste. Le panneau TABLE bascule à chaque adversaire battu.",
    "#ff6a78",
  ),
  full(
    photo("classique"),
    "Le grand ring",
    "Modes Classique et Ultime",
    "Le ring blanc des combats principaux.",
    "#7fb4ff",
  ),
  full(photo("urbain"), "La rue", "Mode Urbain", "Seul contre tous, une vague après l’autre.", "#ff9a4d"),
  full(
    photo("boss"),
    "L’antre du boss",
    "Boss de la semaine",
    "Ici, L’Ombre. Le boss change chaque semaine.",
    "#b46bff",
  ),
];

/* ---------- 6. Les autres modes ---------- */
const tableSg = (n) => M["table:" + n];
const autres = [
  cover(
    "Les autres modes",
    "Sangsue, Classique, Ultime, Urbain et les boss, chiffre par chiffre.",
    photo("sangsue-1"),
    "50% 0%",
  ),
  page(
    "Sangsue : les tables",
    table(
      ["Table", "PV", "Direct", "Coups<br>/min", "Esquive", "Séries"],
      C.sangsue.map((s, i) => [
        `${i + 1}. ${C.sangsueNoms[i]}`,
        nb(s.hp),
        ms(tableSg(i + 1).armement.jab),
        nb(tableSg(i + 1).coupsMin),
        pct(tableSg(i + 1).esquive),
        pct(tableSg(i + 1).series),
      ]),
      {
        note: "PV : réglé. Direct : armement moyen mesuré, comme le reste (240 combats par table). Esquive : part de tes coups.",
      },
    ) +
      "<p>Après la table 15, les adversaires s’appellent « Le Prétendant » et la force ne monte presque plus : <strong>320 PV</strong> au maximum.</p>",
  ),
  page(
    "Sangsue : les règles",
    points([
      "Tu gardes tes PV d’une table à l’autre. Chaque victoire te rend <strong>20 %</strong> des PV perdus.",
      "Pas de rounds ni de juges : le KO, c’est tout.",
      "Une esquive de justesse le fige environ 0,5 s, une parfaite 0,3 s. Un peu moins à chaque table.",
      "Ils font les mêmes dégâts que toi à toutes les tables.",
      "1 essai gratuit par jour, puis <strong>60 pièces</strong>.",
      "KO : tu peux continuer une fois pour <strong>50 pièces</strong>, avec 50 PV.",
    ]),
    { image: photo("sangsue-1"), haut: 92, place: "50% 45%", accent: "#ff6a78" },
  ),
  page(
    "Sangsue : jusqu’où ?",
    "<p>Part de victoires du joueur-test, table par table.</p>" +
      table(
        ["Table", "Débutant", "Régulier", "Fort"],
        [1, 3, 4, 5, 6, 7, 8, 10].map((n) => [
          nb(n),
          ...["debutant", "regulier", "fort"].map((k) => pct(M[`table:${n}/${k}`].victoires)),
        ]),
        { note: "Avec 100 PV au départ de chaque table. En vrai, tu arrives déjà blessé : c’est encore plus dur." },
      ) +
      "<h2>Le coffre qui grossit</h2>" +
      table(
        ["Tables gagnées", "Attente", "Pièces dedans"],
        C.coffreSang.slice(0, 4).map(([n, , p]) => {
          const d = Math.round(C.sangsueCoffre.find((c) => c[0] === n)[1] / 2); /* le jeu compte double */
          return [
            nb(n),
            d < 60 ? d + " min" : Math.floor(d / 60) + " h " + String(d % 60).padStart(2, "0"),
            `${p[0]} à ${p[1]}`,
          ];
        }),
      ),
  ),
  page(
    "Classique",
    "<p>8 esquives font un round. Chaque round gagné rend 10 PV, et le jeu accélère.</p>" +
      table(
        ["Round", "Armement", "Pause", "Uppercut", "Feintes", "Séries"],
        C.classique.map(([n, r]) => [
          n === 9 ? "9 et plus" : nb(n),
          ms(r.wind),
          ms(r.idle),
          r.upper ? "oui" : "non",
          pct(r.feint),
          pct(r.combo),
        ]),
        {
          note: "Réglé. Le coup touche 170 ms après l’armement. Un joueur débutant a droit à un armement 35 % plus lent. La pause descend encore jusqu’à 220 ms au round 10.",
        },
      ),
    { image: photo("classique"), haut: 62, place: "50% 42%", accent: "#7fb4ff" },
  ),
  page(
    "Ultime",
    "<p>Un seul coup reçu et c’est fini. Le jeu accélère jusqu’à ta <strong>58<sup>e</sup></strong> esquive.</p>" +
      table(
        ["Esquives", "Vitesse", "Armement", "Pause", "Séries"],
        C.ultime.map(([n, r]) => [
          n === 58 ? "58 et plus" : nb(n),
          "×" + nb(820 / r.wind, 2),
          ms(r.wind),
          ms(r.idle),
          pct(r.combo),
        ]),
        { note: "Feintes dès 15 esquives (10 %). Séries de 3 dès 45." },
      ) +
      points([
        "Un bouclier peut encaisser le coup de trop : il y en a un tous les 25.",
        "Tous les 10, une courte pause pour souffler.",
        "Mêmes esquives et mêmes fenêtres qu’en Classique, mais elles se resserrent avec la vitesse.",
      ]),
    { image: photo("ultime"), haut: 56, place: "50% 42%", accent: "#ff9a4d" },
  ),
  page(
    "Ultime : les surprises",
    "<h2>Les événements</h2><p>Le premier arrive vers 22 esquives, puis toutes les 20 à 29.</p>" +
      points(Object.values(C.evenements).map(([nom, , t]) => `<strong>${nom}</strong> : ${t}.`)) +
      "<h2>Les bonus</h2><p>Dès 12 esquives. Tape pour toucher l’adversaire <strong>et</strong> esquive son coup : tu as 2,1 s.</p>" +
      points(Object.values(C.bonus).map(([nom, , t]) => `<strong>${nom}</strong> : ${t}.`)),
    { image: photo("ultime"), place: "50% 44%", accent: "#ff9a4d" },
  ),
  page(
    "Urbain",
    table(
      ["Ennemi", "PV", "Armement", "Dégâts", "Feintes", "Séries"],
      Object.values(C.ennemis).map((e) => [e.name, e.hp, ms(e.wind), e.dmg, pct(e.feint), pct(e.combo)]),
      { note: "Vitesses de la vague 1. Seul l’Impulsif enchaîne, seul l’Indécis feinte." },
    ) +
      "<h2>Vague après vague</h2>" +
      table(
        ["Vague", "Armement", "Temps pour<br>contrer", "Attaquants<br>à la fois"],
        C.vagueReglages
          .filter(([n]) => n < 15 && n !== 4)
          .map(([n, r]) => [n === 10 ? "10 et plus" : nb(n), "×" + nb(r.mul, 2), ms(r.open), nb(r.maxAtk)]),
      ),
  ),
  page(
    "Urbain : ton contre",
    "<p>Après une esquive, l’ennemi est ouvert un court instant. Tes dégâts dépendent de la qualité de l’esquive.</p>" +
      table(
        ["Après une esquive…", "Contre manuel", "Contre auto"],
        [
          ["de justesse", "6 dégâts", "3"],
          ["parfaite", "4", "2"],
          ["normale", "2", "1"],
          ["trop tôt", "il esquive", "il esquive"],
        ],
        { note: "+1 pendant le Flow (+2 en manuel). Contrer dans le vide te fige 380 ms." },
      ) +
      "<h2>Les vagues</h2>" +
      table(
        ["Vague", "Ennemis"],
        C.vagues.map((v, i) => [nb(i + 1), `<span class="t">${v.map((k) => C.ennemis[k].name).join(", ")}</span>`]),
        {
          note: "Dès la vague 10 : quatre ennemis au hasard, dont deux types spéciaux. Trois à partir de la vague 15.",
        },
      ),
  ),
  page(
    "Urbain : les spéciaux",
    "<p>Un nouveau à chaque vague, de la 6 à la 9.</p>" +
      points([
        "<strong>L’Impulsif</strong> enchaîne deux coups, parfois trois à partir de la vague 10. Il ne s’ouvre qu’après le dernier.",
        "<strong>Le Peureux</strong> se cache derrière les autres et esquive tout. Tu ne perds pas l’équilibre en le ratant. Mets les autres K.O. : une fois seul, il se bat comme tout le monde.",
        `<strong>L’Indécis</strong> feinte un peu plus d’une fois sur deux. Ne bouge pas : il s’ouvre tout seul. Pendant sa feinte, personne d’autre ne te frappe.`,
        `<strong>Le Profiteur</strong> laisse traîner son bras, puis accélère d’un coup, toujours pareil : environ <strong>${ms(C.ennemis.profiteur.snap + 130)}</strong> avant l’impact. Il part souvent juste après ton esquive d’un autre.`,
      ]),
    { image: photo("urbain"), place: "50% 62%", accent: "#46b27c" },
  ),
  page(
    "Les boss",
    table(
      ["Boss", "PV", "Armement", "Dégâts", "Feintes", "Séries"],
      C.boss.map((b) => [b.name, b.hp, ms(b.wind), b.dmg, pct(b.feint), "jusqu’à " + b.comboMax]),
    ) +
      points(C.boss.map((b) => `<strong>${b.name}</strong> : ${b.sub}`)) +
      points([
        "Un boss différent chaque semaine.",
        "À la moitié de ses PV, <strong>il enrage</strong> : armement 20 % plus court, un coup de plus dans ses séries, plus de feintes, 360 ms pour contrer au lieu de 460. Et seules les esquives parfaites ou de justesse l’ouvrent.",
      ]),
    { image: photo("boss"), place: "50% 24%", accent: "#b46bff" },
  ),
];

/* ---------- 7. Elo, coffres et pièces ---------- */
const COFFRES = ["rang", "or", "perdu", "gros", "luxe", "intelligent", "interdit", "legendaire", "obsidienne"];
/* les réglages des coffres comptent double : 60 = 30 min dans le jeu */
const dureeCoffre = (m) => (m < 60 ? m + " min" : Math.floor(m / 60) + " h" + (m % 60 ? " " + (m % 60) : ""));
const eco = C.eco;
const cles = (minutes) => Math.ceil(minutes / eco.key.minutes);
const argent = [
  cover(
    "Elo, coffres et pièces",
    "Ce que tu gagnes, ce que tu perds, et les chances de chaque coffre.",
    photo("rang-6"),
    "50% 0%",
  ),
  page(
    "Elo",
    table(
      ["Rang", "À partir de", "Salle"],
      RANGS.map((r) => [nomRang(r), nb(r.elo) + " Elo", r.salle]),
    ) + "<p>Au-dessus de 3 000 Elo, tu restes Royale, mais ton Elo continue de monter.</p>",
    { image: photo("rang-8"), haut: 70, place: "50% 20%" },
  ),
  page(
    "Gagner de l’Elo",
    "<p>Plus l’adversaire est fort, plus la victoire rapporte et moins la défaite coûte.</p>" +
      table(
        ["L’adversaire a…", "Victoire", "Défaite"],
        C.elo.map(([n, v, d]) => [
          n === 0 ? "le même Elo" : Math.abs(n) + (n > 0 ? " de plus" : " de moins"),
          "+" + v,
          "−" + d,
        ]),
      ) +
      points([
        "L’adversaire est tiré à 70 Elo près autour du tien.",
        `<strong>Smurf</strong> : un rival un ou deux rangs plus fort. Possible à <strong>tous les rangs</strong>, Royale compris. ${pct(C.smurf[0][1])} de chance par combat, puis ${C.smurf
          .slice(1)
          .map(([, v]) => pct(v))
          .join(", ")} après 2, 3, 4 et 5 victoires de suite. Jamais deux fois de suite.`,
      ]),
    { image: photo("rang-5"), haut: 70, place: "50% 30%" },
  ),
  page(
    "Reconnaissance",
    `<p>Tes <strong>${C.reconnaissance.combats} premiers combats</strong> se jouent dans la salle Rookie. Ton Elo ne bouge pas avant la fin : il tombe d’un coup après le dernier.</p>` +
      "<h2>Ce qui compte</h2>" +
      points([
        "<strong>Tes victoires</strong>, et le niveau du rival à chaque fois.",
        "<strong>Ta vitesse</strong> : un K.O. rapide vaut plus qu’une victoire aux juges.",
        "<strong>Ta défense</strong> : la part des coups que tu esquives ou que tu pares.",
        "<strong>Ta précision</strong> : la part de tes coups qui touchent.",
        "<strong>Tes PV</strong> à la fin.",
      ]) +
      "<h2>Le résultat</h2>" +
      points([
        "Le rival devient plus fort si tu gagnes, plus faible si tu perds. Les derniers combats comptent plus.",
        `Tu peux démarrer entre <strong>${nb(C.reconnaissance.bas)} et ${nb(C.reconnaissance.haut)} Elo</strong>. Diamant et au-dessus se gagnent en classé.`,
        "Cinq victoires ne donnent pas toujours le même Elo : tout dépend de la manière.",
      ]),
  ),
  page(
    "Quel coffre tombe",
    "<p>Chaque victoire en duel donne un coffre, s’il te reste une place.</p>" +
      table(
        ["Coffre", "Chance", "Attente", "Clés", "Pièces"],
        COFFRES.map((k) => {
          const c = C.coffres[k];
          const p = k === "rang" ? [eco.chestCoins.rang[0][0], eco.chestCoins.rang[8][1]] : eco.chestCoins[k];
          return [
            avecCoffre(
              k === "rang" ? "rang-5" : k,
              c[1]
                .replace("Coffre d’", "D’")
                .replace("Coffre de ", "De ")
                .replace("Coffre ", "")
                .replace(/^./, (x) => x.toUpperCase()),
            ),
            nb(c[2], c[2] % 1 ? 2 : 0) + " %",
            dureeCoffre(c[3] / 2),
            cles(c[3] / 2),
            `${p[0]} à ${p[1]}`,
          ];
        }),
        {
          note: `Coffre de rang : ${eco.chestCoins.rang[0].join(" à ")} pièces à Rookie, ${eco.chestCoins.rang[8].join(" à ")} à Royale. Celui du dessin est au rang Diamant.`,
        },
      ),
  ),
  page(
    "Coffre de rang",
    "<p>Plus ton rang est haut, plus tu as de chances d’avoir un bel article.</p>" +
      table(
        ["Rang", "Commun", "Rare", "Épique", "Légendaire"],
        RANGS.map((r) => [
          avecCoffre("rang-" + r.i, r.nom),
          ...C.coffresRang[r.i].map((v) => nb(v, v % 1 ? 1 : 0) + " %"),
        ]),
      ),
  ),
  page(
    "Dans les autres coffres",
    table(
      ["Coffre", "Commun", "Rare", "Épique", "Lég."],
      [
        ["Perdu", "perdu"],
        ["Gros (3 articles)", "gros"],
        ["De luxe", "luxe"],
        ["Intelligent", "intelligent"],
        ["Interdit", "interdit"],
        ["Légendaire", "legendaire"],
      ].map(([nom, k]) => [avecCoffre(k, nom), ...C.coffresHorsLigne[k].map((v) => nb(v, v % 1 ? 1 : 0) + " %")]),
      {
        note: `Coffres gagnés contre les bots. En ligne, les chances sont un peu meilleures (coffre de luxe : ${C.coffresChances.luxe[2]} % d’épique, ${C.coffresChances.luxe[3]} % de légendaire).`,
      },
    ) +
      points([
        "Le <strong>coffre d’obsidienne</strong> contient un article d’obsidienne.",
        "S’il ne te reste rien à gagner, tu reçois des pièces à la place : la moitié du prix moyen.",
      ]) +
      "<h2>Coffre Sangsue</h2>" +
      table(
        ["Tables gagnées", "Commun", "Rare", "Épique", "Lég."],
        C.coffreSang
          .filter(([n]) => [1, 5, 10, 20].includes(n))
          .map(([n, odds]) => [avecCoffre("sang", n), ...odds.map((v) => nb(v, v < 10 ? 1 : 0) + " %")]),
      ),
  ),
  page(
    "Classique, Urbain, Ultime",
    "<p>Chacun de ces modes a son coffre. Tu en gagnes un par partie, au meilleur palier atteint, même si tu quittes avant la fin.</p>" +
      table(
        ["Coffre", "Palier I", "Palier II", "Palier III"],
        [
          ["classic", "Classique", "Round "],
          ["urban", "Urbain", "Vague "],
          ["ultimate", "Ultime", "Série de "],
        ].map(([k, nom, mot]) => {
          const mode = C.coffresMode.modes[k];
          return [avecCoffre(mode.t, nom), ...mode.goals.map((n) => mot + n)];
        }),
      ) +
      table(
        ["Palier", "Attente", "Clés", "Pièces", "Com.", "Rare", "Épique", "Lég."],
        ["I", "II", "III"].map((palier, i) => [
          palier,
          dureeCoffre(C.coffresMode.minutes[i] / 2),
          cles(C.coffresMode.minutes[i] / 2),
          eco.chestCoins.mode[i].join(" à "),
          ...C.coffresMode.chances[i].map((v) => nb(v, v % 1 ? 1 : 0) + " %"),
        ]),
        { note: "Un article par coffre." },
      ) +
      "<h2>Ce qu’il y a dedans</h2>" +
      points([
        "<strong>Classique</strong> : des gants ou un short.",
        "<strong>Urbain</strong> : une tenue, ou de quoi changer de tête (coiffure, chapeau, masque, visage, dos).",
        "<strong>Ultime</strong> : une aura, une traînée, une emote, une entrée ou une couleur.",
        "Toutes tes places sont prises ? Tu peux garder le coffre en réserve contre des pièces, comme en duel.",
      ]),
  ),
  page(
    "Gagner pièces et gemmes",
    table(
      ["Pièces", ""],
      [
        ["Combat", `${eco.combat.base} par heure de combat`],
        ["Si tu gagnes", `+${eco.combat.win} par heure`],
        ["Un doublon dans un coffre", `${eco.dup * 100} % de son prix`],
        ["Connexion du jour", nb(eco.login)],
        ["7 jours d’affilée", `une tenue, ou ${eco.login7} si tu les as toutes`],
        ["Tutoriel, puis chaque leçon", `${nb(eco.tutorial)}, puis ${nb(eco.lesson)}`],
        ["Vidéo", nb(eco.video)],
      ],
    ) +
      table(
        ["Gemmes", ""],
        [
          ["Fidélité", `${eco.loyalty.gems} toutes les ${nb(eco.loyalty.coins)} pièces dépensées en boutique`],
          ["Fans", "10 tous les 25 niveaux"],
        ],
      ) +
      "<h2>Changer des gemmes en pièces</h2>" +
      table(
        ["Gemmes", "Pièces"],
        eco.exchange.map(([gems, coins]) => [nb(gems), nb(coins)]),
        { note: "L’échange ne marche que dans ce sens : on ne change pas des pièces en gemmes." },
      ),
    { cls: "dense" },
  ),
  page(
    "Clés de coffre",
    `<p>Une clé avance un coffre de <strong>${eco.key.minutes} minutes</strong>. Tu peux en utiliser une seule, ou toutes celles qu’il faut pour ouvrir tout de suite.</p>` +
      table(
        ["Pack", "Pièces", "Gemmes"],
        eco.key.packs.map(([count, price]) => [`${count} clé${count > 1 ? "s" : ""}`, nb(price), nb(price / eco.gem)]),
      ) +
      points([
        "Un coffre qui a déjà attendu demande moins de clés. Un coffret perdu en demande 3, puis 2 au bout de 25 minutes.",
        "S’il te manque des clés, tu peux les acheter directement sur la fiche du coffre.",
        `Une vidéo avance aussi un coffre de ${eco.key.minutes} minutes.`,
      ]),
  ),
  page(
    "La boutique du jour",
    `<p>Chaque joueur a <strong>sa boutique</strong> : 12 offres, au moins rares, qui changent à minuit. Les <strong>${C.boutique.communs} communs</strong> ne sortent que des coffres.</p>` +
      table(
        ["Offres", "Nombre", "Prix"],
        [
          ["Vedette, tout en haut", 1, `une fois sur deux à −${eco.shop.cut * 100} %`],
          ...C.boutique.rangees.map(([nom, count]) => [nom, count, "normal"]),
          ["Ensemble", 1, `−${eco.shop.set * 100} % sur ce qui te manque`],
        ],
      ) +
      points([
        "La vedette est toujours un article que tu n’as pas, sauf si tu as tout.",
        `Au plus ${eco.shop.owned} offres sur 12 sont déjà à toi, tant qu’il te reste assez de nouveautés.`,
        `Un article ne revient pas avant ${eco.shop.rest} jours.`,
        `<strong>${C.boutique.articles} articles</strong> et ${C.boutique.ensembles} ensembles peuvent y passer. Quelques-uns tombent aussi des coffres.`,
        "Pendant la bêta, la moitié des cosmétiques de chaque rareté est gardée de côté pour plus tard.",
        "N’y passent jamais : les exotiques, les récompenses (rangs, boss, défis) et les articles du pass.",
      ]),
    { cls: "dense" },
  ),
  page(
    "Les prix",
    table(
      ["Rareté", "Pièces", "Temps de combat<br>(une victoire sur deux)"],
      [
        ["Rare", 2],
        ["Épique", 3],
        ["Légendaire", 4],
        ["Obsidienne", 6],
        ["Hémorragique", 7],
        ["Éclipse", 8],
      ].map(([nom, k]) => {
        const temps = C.prix[k].map((v) =>
          dureeCoffre(Math.round(((v / (eco.combat.base + eco.combat.win / 2)) * 60) / 5) * 5),
        );
        const span = (list) => (list[0] === list[1] ? list[0] : `${list[0]} à ${list[1]}`);
        return [nom, span(C.prix[k].map((v) => nb(v))), span(temps)];
      }),
      {
        note: `Sans compter les pièces des coffres et des objectifs. Tu peux aussi payer en gemmes : 1 gemme = ${eco.gem} pièces.`,
      },
    ) +
      "<h2>Les vedettes rares</h2>" +
      table(
        ["", "Chance par jour", "Articles", "Dans les coffres ?"],
        [
          ["Éclipse", `${eco.shop.odds.ecl * 100} %`, C.boutique.speciaux[0], "jamais"],
          ["Obsidienne", `${eco.shop.odds.obs * 100} %`, C.boutique.speciaux[1], "oui"],
          ["Hémorragique", `${eco.shop.odds.hemo * 100} %`, C.boutique.speciaux[2], "oui"],
        ],
      ) +
      points([
        "Ces trois raretés ne sont jamais en promo.",
        "Bon rare : un article rare du jour offert. Bon épique : rare ou épique. Bon légendaire : aussi un légendaire.",
        `Le coffre mystère coûte ${eco.chest} pièces.`,
      ]),
    { cls: "dense" },
  ),
  page(
    "Le pass bêta",
    `<p>« ${C.pass.theme} » : 20 paliers, <strong>gratuit pour tout le monde</strong>, sans date de fin. Un palier tous les ${C.pass.palierXp} XP, soit environ ${Math.round((60 * C.pass.palierXp) / C.passXp)} min de combat.</p>` +
      table(
        ["", "Paliers 1 à 10", "", "Paliers 11 à 20"],
        Array.from({ length: 10 }, (_, i) =>
          [i, i + 10].flatMap((n) => {
            const [nom, sorte, rarete] = C.pass.paliers[n];
            const texte = rarete ? `<strong>${nom}</strong><br>${sorte} · ${rarete}` : nom === "Boost XP" ? sorte : nom;
            return [n + 1, texte];
          }),
        ),
      ) +
      points([
        `Les objectifs du pass donnent ${C.pass.objectifs} XP en plus.`,
        "Ses cosmétiques sont exclusifs : ni boutique, ni coffre.",
        "Le coffre épique donne un épique que tu n’as pas.",
        "Pas de Pass+ avant la sortie officielle.",
      ]),
    { cls: "dense" },
  ),
];

const FICHES = {
  "1-bots-rang-par-rang": ["SWB · Les bots, rang par rang", bots],
  "2-bots-par-difficulte": ["SWB · Les bots par difficulté", difficulte],
  "3-tes-stats": ["SWB · Tes stats", tesStats],
  "4-parade-et-esquives": ["SWB · Parade et esquives", parades],
  "5-arenes": ["SWB · Les arènes", arenes],
  "6-autres-modes": ["SWB · Les autres modes", autres],
  "7-elo-coffres-pieces": ["SWB · Elo, coffres et pièces", argent],
};

const require = createRequire(import.meta.url);
let playwright;
try {
  playwright = require("playwright");
} catch {
  playwright = createRequire(process.env.PLAYWRIGHT_DIR || "/opt/node22/lib/node_modules/")("playwright");
}
const browser = await playwright.chromium.launch();
const tab = await browser.newPage({ viewport: { width: 454, height: 805 } });
fs.mkdirSync(out, { recursive: true });
for (const [name, [title, sections]] of Object.entries(FICHES)) {
  const temp = path.join(here, `.${name}.html`);
  const height = name.includes("arenes") ? 260 : 213; /* les arènes : la photo entière, à la taille d’un écran */
  fs.writeFileSync(temp, document(title, sections, height));
  await tab.goto(pathToFileURL(temp).href, { waitUntil: "networkidle" });
  /* une page trop pleine se voit ici, avant de se voir dans le PDF */
  const over = await tab.evaluate(() =>
    [...globalThis.document.querySelectorAll("section")].flatMap((section, i) => {
      const main = section.querySelector("main");
      const extra = main ? main.scrollHeight - main.clientHeight : 0;
      const wide = [...section.querySelectorAll("table,.tiles b,.bars b")].some(
        (el) =>
          el.scrollWidth > el.clientWidth + 1 ||
          el.getBoundingClientRect().right > section.getBoundingClientRect().right - 8,
      );
      return extra > 1 || wide
        ? [`p${i + 1} ${extra > 1 ? "dépasse de " + extra + " px" : ""}${wide ? " trop large" : ""}`]
        : [];
    }),
  );
  await tab.pdf({
    path: path.join(out, name + ".pdf"),
    width: "120mm",
    height: height + "mm",
    printBackground: true,
    preferCSSPageSize: true,
  });
  fs.unlinkSync(temp);
  console.log(
    name,
    sections.length,
    "pages",
    (fs.statSync(path.join(out, name + ".pdf")).size / 1e6).toFixed(2),
    "Mo",
    over.join(" | "),
  );
}
await browser.close();
