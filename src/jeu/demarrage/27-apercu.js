/* Aperçu du boxeur au vestiaire et livre des règles */

const previewCanvas = byId("preview");
const previewCtx = previewCanvas.getContext("2d");
const previewRig = {
  ox: 0,
  oy: 0,
  sc: 1,
  sq: 0,
  hit: 0,
  hitDir: 0,
  stun: false,
  phys: newHairPhysics(),
  seq: 0,
  next: 0,
  softArms: {},
};

byId("previewFrame").onclick = () => {
  SWB.engine.audio();
  SWB.wardrobe.toggleFrame();
};

byId("previewBack").onclick = () => {
  SWB.engine.audio();
  SWB.wardrobe.turnPreview(previewRotation === 2 ? 2 : 2 - previewRotation);
};

byId("poseTabs").onclick = (event) => {
  const target = event.target.closest("[data-pose]");
  if (target) {
    SWB.engine.audio();
    SWB.wardrobe.setPose(target.dataset.pose);
  }
};

/* sur le mannequin : glisser le fait tourner, toucher rapproche ou recule la caméra */
{
  let start = null;
  previewCanvas.addEventListener("pointerdown", (event) => {
    start = { x: event.clientX, y: event.clientY };
  });
  previewCanvas.addEventListener("pointercancel", () => {
    start = null;
  });
  previewCanvas.addEventListener("pointerup", (event) => {
    if (start && shopTab === "vest" && !byId("pvRot").hidden) {
      const dx = event.clientX - start.x;
      if (Math.abs(dx) > 28) SWB.wardrobe.turnPreview(dx > 0 ? -1 : 1);
      else if (
        Math.hypot(dx, event.clientY - start.y) < 10 &&
        !byId("previewScene").classList.contains("compact") &&
        !byId("previewFrame").disabled
      )
        SWB.wardrobe.toggleFrame();
    }
    start = null;
  });
}

const solarCosmetics = [0, 1, 2].map(SWB.render.makeSolarCosmetic);
byId("fittingOpen").addEventListener("click", () => SWB.wardrobe.launchStudio(false));

if (!labLocked && location.hash === "#solstice") {
  window.addEventListener("load", () => setTimeout(SWB.wardrobe.launchStudio, 90), { once: true });
}

(function () {
  const bookEl = byId("rulesBook");
  const findEl = byId("rulesSearch");
  const list = [];
  const n = (text) =>
    text
      .toLowerCase()
      .normalize("NFD")
      .replace(/[\u0300-\u036f]/g, "")
      .trim();
  function a(u, p, c) {
    const element = document.createElement("details");
    element.innerHTML = "<summary><strong>" + u + "</strong><span>" + p + "</span></summary>";
    for (const [g, b, y] of c) {
      const element2 = document.createElement("article");
      element2.innerHTML =
        (y ? '<canvas width="400" height="400" data-foe="' + y + '" aria-hidden="true"></canvas>' : "") +
        "<b>" +
        g +
        "</b><p>" +
        b +
        "</p>";
      element.append(element2);
    }
    element.addEventListener("toggle", () => {
      if (element.open)
        for (const element2 of element.querySelectorAll("canvas[data-foe]")) {
          SWB.combat.drawPoster(element2, element2.dataset.foe);
          element2.removeAttribute("data-foe");
        }
    });
    list.push(element);
    bookEl.append(element);
  }
  const l = [
    "Esquiver",
    "Glisse vers le bas contre un direct, vers le haut contre un uppercut. Va à droite si le crochet vient de gauche et inversement. Reviens au centre entre les coups.",
  ];
  const r = ["Lire une feinte", "Si le poing s’arrête pendant l’armé, reste au centre. Attends que la frappe parte."];
  a("Duel", "Gagne le 1 contre 1 par K.O. ou aux points.", [
    [
      "Frapper",
      "Tape à gauche ou à droite pour un crochet. Au centre, tape en haut pour un direct et en bas pour un uppercut.",
    ],
    l,
    [
      "Main dominante",
      "Gaucher ou droitier, choisis avant le match. Direct 5 dégâts, crochet dominant 8, autre crochet 7, uppercut 9.",
    ],
    [
      "Garde et parade · P",
      "Maintiens le doigt pour garder. Relâche la garde juste avant l’impact pour parer, puis riposte. À pleine jauge, la garde absorbe 63 % pendant 550 ms, puis 50 %. Si tu retentes vite une parade, sa fenêtre se réduit de 21 % et tu dépenses 4 points de garde. Attends 2,3 s après une tentative ou 3,1 s après une réussite.",
    ],
    ["Feinte · F", "Tape deux fois très vite dans la même zone pour simuler un coup."],
    r,
    [
      "Feinte avancée · FA",
      "Contre le bot, tape deux fois la zone associée pendant l’armé. Crochet gauche ↔ direct. Crochet droit ↔ uppercut. Une seule substitution. Le coup final inflige 2 dégâts de moins.",
    ],
    [
      "Combo",
      "Alterner les zones. Prépare le deuxième coup pendant le premier. Attends que le deuxième démarre avant de confirmer le troisième. Trois touches sans blocage sonnent pendant 0,65 s.",
    ],
    [
      "Engagement",
      "Le deuxième coup s’arme 10 % plus vite. Le troisième coûte 0,5 de plus et tu ne peux plus l’annuler. Tu peux aussi t’arrêter à deux pour défendre.",
    ],
    [
      "Endurance",
      "Direct 1, crochet 1,5, uppercut 2, esquive 1. La première touche rend 0,5. À court de souffle, une frappe simple s’arme 60 % plus lentement et ton esquive ralentit. Combos et substitutions demandent le coût complet.",
    ],
    [
      "Replacement",
      "Répéter allonge l’armement de 15 %, puis de 30 %. Dès le quatrième, ajoute 0,5 de souffle. Une autre frappe, une esquive réussie ou deux secondes de repos dans la même position hors garde effacent la répétition.",
    ],
    [
      "Clavier",
      "J et L pour les crochets, K pour le direct, I pour l’uppercut. G ou Maj pour la garde, Espace pour préparer une feinte. Esquive avec les flèches ou ZQSD.",
    ],
    [
      "Décision des juges",
      "Contre un bot, chaque round dure 35 secondes. À la pause, chacun récupère 20 PV, sans dépasser sa vie maximale. Sans K.O., trois juges départagent les frappes efficaces, la défense et la tactique. Ouvre le détail des votes après le combat.",
    ],
    [
      "Duel en ligne",
      "99 secondes en continu. Attaque et défends-toi à tout moment. Aucune récupération de mi-combat.",
    ],
  ]);
  a("Comment contrer ?", "Duel contre un bot et classé solo", [
    ["Direct ↓", "Baisse-toi en glissant vers le bas."],
    ["Crochet gauche →", "Glisse à droite."],
    ["Crochet droit ←", "Glisse à gauche."],
    ["Uppercut ↑", "Recule en glissant vers le haut."],
    [
      "Je reconnais mal le coup",
      "Maintiens pour bloquer une partie des dégâts. Si tu lis le contact, relâche juste avant pour parer. Une parade coupe toujours la série.",
    ],
    [
      "Il reste en garde",
      "L’uppercut enlève 18 points de garde, les autres frappes 12. Une feinte simple retire 10 points sans infliger de dégâts.",
    ],
    [
      "Il anticipe mes gestes",
      "Fais une feinte simple. Une esquive engagée en fin d’armement ou une parade dans le vide expose pendant 0,65 s. En défense, reste au centre si le poing ne part pas.",
    ],
    [
      "Il change de bras · FA",
      "Attends le dernier geste. Direct ↔ crochet gauche. Uppercut ↔ crochet droit. Une fois le poing lancé, la direction est fixe.",
    ],
    [
      "Il enchaîne",
      "Dans les 40 dernières ms, esquive de justesse. De 41 à 110 ms, esquive parfaite. Pour couper la série, esquive de justesse au 1er coup, parfaitement ou de justesse au 2e. Au 3e, toute esquive suffit.",
    ],
    [
      "Il prépare un coup",
      "Touche pendant son armement pour l’interrompre. Quand les deux frappes sont parties, elles peuvent se croiser.",
    ],
    [
      "Il insiste",
      "Si ton esquive interrompt la série, le boxeur est exposé 180, 300 ou 600 ms. Une parade l’expose 300, 450 ou 700 ms.",
    ],
  ]);
  a("Classé solo", "Les séries et les coffres.", [
    [
      "Règles communes",
      "Chaque combattant commence à 100 PV et 10 barres de souffle, même face à un smurf. Les sept profils partagent les mêmes gestes. Le rang joue sur leur timing, leur gestion de la garde et leur lecture de tes habitudes.",
    ],
    [
      "Reconnaissance",
      "Tes cinq premiers combats se jouent dans la salle Rookie. Aucun point ne bouge avant la fin. Ton Elo de départ dépend ensuite de tes victoires, de ta vitesse, des coups évités ou pris, de ta précision et du niveau de tes rivaux.",
    ],
    [
      "Il lit ton jeu",
      "Dès Diamant, tous les bots retiennent tes habitudes, puis les oublient si tu changes. Diamant pare et esquive ton coup préféré, Champion te coupe, Légendaire te ment, Royale répond à tout. Varie tes frappes, ton rythme et tes feintes.",
    ],
    [
      "Fausse ouverture",
      "S’il baisse les bras alors que sa jauge de souffle est pleine, c’est une fausse ouverture. S’il est vraiment vidé, sa jauge l’est aussi.",
    ],
    [
      "Smurf",
      "Il peut arriver à tous les rangs, Royale compris. Chance de 3 % par duel, puis 8, 14, 20 et 28 % après 2, 3, 4 et 5 victoires de suite. Un ou deux rangs au-dessus, jamais deux fois de suite. Même barème Elo, série protégée et meilleur de deux tirages de coffre.",
    ],
    [
      "Trésorerie",
      "Si toutes les places sont occupées, garde un coffre mystère au prix de sa valeur moyenne ou refuse sans frais. Quatre places de réserve. Le coffre le plus ancien rejoint automatiquement la première place libre.",
    ],
    [
      "Pass +",
      "Deux minuteurs démarrent ensemble. Les suivants se lancent dès qu’un minuteur se termine, même si tu fermes le jeu. Récupère les récompenses en ouvrant tes coffres prêts.",
    ],
  ]);
  a("Classique", "Survis et passe un round toutes les 8 esquives.", [
    l,
    r,
    ["Timing", "Attends le départ du gant. Une esquive tardive rapporte plus de points."],
    [
      "Coffre classique",
      "Atteins le round 5, 10 ou 15 : un coffre par partie, au meilleur palier. Dedans, toujours des gants ou un short.",
    ],
  ]);
  a("Ultime", "Chaque esquive accélère ton adversaire.", [
    l,
    [
      "Bouclier",
      "Le premier coup reçu termine la partie, sauf si un bouclier te protège. Tu en gagnes un toutes les 25 esquives.",
    ],
    [
      "Coffre ultime",
      "Atteins 25, 50 ou 75 esquives : un coffre par partie, au meilleur palier. Dedans, une aura, une traînée, une emote, une entrée ou une couleur.",
    ],
  ]);
  const d = [
    "Contrer",
    "Esquive puis tape quand le point d’exclamation doré apparaît. Au clavier, appuie sur Espace. Plus ton esquive est précise, plus ton contre fait mal.",
  ];
  const f = {
    voyou: "Arme lentement. Profite de son rythme pour apprendre à contrer.",
    bagarreur: "Frappe plus vite et encaisse un coup de plus.",
    rapide: "Arme très vite. Garde les yeux sur ses gants.",
    costaud: "Lent mais puissant. Attends le départ du coup avant de bouger.",
    impulsif: "Le seul qui enchaîne : jusqu’à trois coups d’affilée. Contre-le après le dernier.",
    peureux: "Il se cache derrière les autres et esquive tout. Fais-le tomber en dernier.",
    indecis: "Le seul qui feinte. Ne pars pas au premier mouvement.",
    profiteur: "Son bras traîne, puis part d’un coup, souvent juste après ton esquive. Attends l’accélération.",
  };
  a("Urbain", "Survis le plus longtemps possible aux vagues de malfrats.", [
    l,
    d,
    ["Contre manuel", "En Urbain, le contre manuel double les dégâts. Le bonus ne s’applique pas au Boss."],
    [
      "Coffre urbain",
      "Atteins la vague 5, 10 ou 15 : un coffre par partie, au meilleur palier. Dedans, une tenue ou de quoi changer de tête.",
    ],
    ...Object.entries(ENEMY_TYPES).map(([u, p]) => [p.name + " · " + p.hp + " PV", f[u], u]),
  ]);
  a("Boss", "Bats le boss de la semaine et relève ses défis.", [
    d,
    ...BOSSES.map((boss) => [boss.name, boss.sub, boss.id]),
  ]);
  a("Sangsue", "Enchaîne les duels avec une seule réserve de vie.", [
    [
      "Fans · Niveau 5",
      "Atteins le niveau 5 de fans en Ultime ou en duel classé. La première entrée du jour est gratuite.",
    ],
    [
      "Tenir la table",
      "Tu commences avec 100 PV. Économise ta vie d’un duel à l’autre en privilégiant la parade et les contres.",
    ],
  ]);
  a("Carrière", "Progresse de combat en combat.", [
    [
      "Préparation",
      "Consulte la fiche de ton prochain adversaire. Teste tes réponses à ses attaques en entraînement avant de le défier.",
    ],
  ]);
  a("Académie", "Apprends un geste à la fois.", [
    ["Exercices", "Suis la consigne de la leçon. Répète le geste avant de le tenter en duel."],
  ]);
  a("Repères de combat", "Déchiffre les symboles et les dégâts.", [
    [
      "P · F · FA · GB",
      "Parade, feinte, feinte avancée et garde brisée. Les dégâts reçus apparaissent au-dessus du combattant touché.",
    ],
    [
      "Affichage",
      "Dans les réglages, choisis Guidé pour les mots entiers, Court pour les sigles ou Pro pour masquer les rappels techniques.",
    ],
    [
      "Flow",
      "Enchaîne rapidement des esquives pour ralentir l’action. En Urbain, réussis-en cinq en 3,2 secondes dans la même vague.",
    ],
  ]);
  findEl.oninput = () => {
    const u = n(findEl.value);
    let p = 0;
    for (const element of list) {
      const h = n(element.firstElementChild.textContent).includes(u);
      let g = h;
      for (const element2 of element.querySelectorAll("article")) {
        element2.hidden = !h && !n(element2.textContent).includes(u);
        if (!element2.hidden) {
          g = true;
        }
      }
      element.hidden = !g;
      element.open = !!u && g;
      if (g) {
        p++;
      }
    }
    byId("rulesEmpty").hidden = !!p;
  };
})();

byId("tabs").addEventListener("click", (event) => {
  if (shopTab !== "vest") return;
  if (event.target.closest("[data-filters]")) return SWB.wardrobe.filterWardrobe();
  const section = event.target.closest("[data-section]")?.dataset.section;
  if (section) {
    wardrobeFilter.worn = section === "worn";
    if (section === "worn") {
      wardrobeFilter.text = "";
      SWB.wardrobe.selectWardrobe([], []);
      return;
    }
    if (section === "presets") {
      SWB.wardrobe.markSeen();
      wardrobeSection = "presets";
      previewEmote = tryOn = null;
      SWB.progress.renderShop();
      return;
    }
    if (section === "all") {
      wardrobeFilter.text = "";
      SWB.wardrobe.selectWardrobe([], []);
      return;
    }
    wardrobeFilter.text = "";
    SWB.wardrobe.setFamily(section);
    SWB.wardrobe.selectWardrobe(
      WARDROBE_FAMILIES.find((wardrobeFamily) => wardrobeFamily.id === section).cats.slice(),
      [],
    );
  }
});

const comparisonRig = { ...previewRig, phys: newHairPhysics() };
