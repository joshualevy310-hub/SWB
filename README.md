# SWB · Stickman World Boxing

Jeu de boxe au doigt, dans le navigateur, sans installation. Une seule page, aucun framework.

## Lancer le jeu

```
npm install
npm run construire     → fabrique site/ (le dossier à mettre en ligne)
npm run servir         → http://localhost:8100
```

`site/` est complet : on dépose son contenu tel quel chez l'hébergeur (`_headers` contient les règles de sécurité, `sw.js` le mode hors ligne).

## Où est quoi

| Dossier | Contenu |
| --- | --- |
| `src/jeu/` | le code du jeu, rangé par sujet (détail plus bas) |
| `src/styles/` | l'apparence, un fichier par écran ; l'ordre des numéros compte |
| `src/page/` | la page, le pont avec Supabase, la vidéo |
| `public/` | sons, polices, icônes, page d'observation, mode hors ligne |
| `docs/` | les 7 fiches PDF (bots, tes stats, parade et esquives, arènes, autres modes, Elo et coffres) et leurs photos |
| `tests/` | les tests qui jouent vraiment au jeu |
| `outils/` | le petit serveur local, `fiches/` qui mesure les combats et fabrique les PDF, et `failles/` qui cherche comment battre un bot |
| `construire.mjs` | assemble le tout |

### Dans `src/jeu/`

| Dossier | Contenu |
| --- | --- |
| `socle/` | l'objet `SWB` où tout est rangé (`SWB.duel`, `SWB.combat`, `SWB.render`…) |
| `donnees/` | **tous les réglages** : bots, dégâts, prix, coffres, pass, articles, emotes |
| `moteur/` | boucle du jeu, écran, sauvegarde, sons, positions du corps |
| `combat/` | commandes, garde, souffle, notes, adaptation des bots |
| `duel/` | le duel 1 contre 1 : déroulement, bots, juges, écran de fin |
| `modes/` | Académie, Carrière, Entraînement, Sangsue, Tutoriel, Urbain |
| `rendu/` | dessin du boxeur, des tenues, des effets et des arènes |
| `salles/` | les 9 salles classées, une par rang |
| `emotes/` | lecture et effets des emotes |
| `interface/` | accueil, navigation, palmarès, réglages, notifications |
| `vestiaire/` `boutique/` `coffres/` | essayer, acheter, ouvrir |
| `progression/` `statistiques/` | pass, fans, trophées, objectifs, chiffres |
| `reseau/` `compte/` | jeu en ligne, classement, comptes, rivaux |
| `langues/` | anglais, espagnol, portugais (le français est la langue d'origine) |
| `outils/` | replays vidéo (`enregistrement.js` filme, `replays.js` range et partage), modérateur, studio d'emotes |
| `demarrage/` | branche les boutons et lance le jeu, dans l'ordre des numéros |

Chaque fichier commence par une ligne qui dit à quoi il sert. `ordre.json` donne l'ordre d'assemblage : un nouveau fichier doit y être ajouté.

## Changer un réglage

| Je veux changer… | Fichier |
| --- | --- |
| la force et la spécialité des bots, rang par rang | `donnees/bots-et-duel.js`, tableau `RANK_BOTS` |
| ce qui rend les bots humains : temps pour voir et appuyer, peur du K.O., oubli | `donnees/bots-et-duel.js`, `BOT_HUMAN` (code : `duel/traits-humains.js`) |
| ce que l'IA fait de ce qu'elle lit chez le joueur | `duel/lecture-du-joueur.js`, tableaux `READER_…` |
| la reconnaissance (5 premiers combats classés) | `reseau/reconnaissance.js` |
| la chance de tomber sur un smurf | `reseau/classement.js`, fonction `smurfChance` |
| le temps après un K.O. : on passe quand l'emote de fin se termine, au plus tard après 6 s | `duel/fin-de-combat.js`, `END_SCENE` |
| le passage d'un onglet à l'autre : durée, ordre des onglets | `interface/onglets.js`, `TURN_MS` et `TAB_PAGES` (doigt : `demarrage/08-navigation.js`) |
| les vignettes des cartes : combien on en garde, combien on en dessine par image | `vestiaire/garde-robe.js`, `THUMB_KEEP` et `THUMB_BUDGET` |
| les dégâts, le souffle, la garde, la parade | `donnees/bots-et-duel.js` |
| la vitesse des coups | `duel/intelligence-bots.js`, `TRAINING_STRIKES` et `strikeWind` |
| les fenêtres d'esquive, les ennemis et les vagues du solo | `donnees/combat-de-rue.js` |
| les huit types de l'Urbain : PV, vitesse, combos, feintes, vague où ils arrivent | `donnees/combat-de-rue.js`, `ENEMY_TYPES`, `SPECIAL_TYPES`, `WAVES` (code : `modes/urbain.js`) |
| les looks de l'Urbain à gagner : combien de parties finies pour chacun | `donnees/articles/9-urbain.js`, `STREET_REWARDS` (déblocage : `progression/recompenses-de-rue.js`, dessin : `rendu/tenues-de-rue.js`) |
| l'annonce des K.O. groupés (double, triple, quadruple…) | `donnees/combat-de-rue.js`, `MULTI_KO` |
| l'emote de fin « Même sans gants » : le moment de chaque geste | `donnees/emotes/11-sans-gants.js`, `STRIP` (dessin : `emotes/sans-gants.js`) |
| l'emote de fin « Prépare ta défaite » : le moment de chaque étape, la jonglerie avec le moule | `donnees/emotes/13-cuisine.js`, `COOK` et `COOK_JUGGLE` (mise en scène : `emotes/cuisine.js`, décor : `emotes/cuisine-decor.js`) |
| Mecca-2099 : les couleurs et le ciel de ses trois versions (Obsidienne, Éclipse, Hémorragique) | `rendu/mecca-couleurs.js`, `MEC_THEMES` |
| Mecca-2099 : durée du retour de ses poings, du bouclier, de la démonstration au vestiaire | `rendu/mecca-poings.js`, `MEC_BACK`, `MEC_SHIELD`, `MEC_DEMO` (corps : `rendu/mecca.js`, porté seul : `vestiaire/porte-seul.js`) |
| l'emote de fin « Autographe » : le moment de chaque étape | `donnees/emotes/14-autographe.js`, `SIGN` (mise en scène et dessins : `emotes/autographe.js`) |
| l'emote « Sur mon téléphone » : le moment de chaque étape | `donnees/emotes/15-telephone.js`, `PHONE` (dessins : `emotes/telephone.js`, taille du téléphone : `PHONE_SIZE`) |
| l'emote « Cœur » : le moment de chaque geste | `donnees/emotes/12-coeur.js`, `HEART` (dessin : `emotes/coeur.js`) |
| les bruits fabriqués par le jeu (œuf, fouet, sonnerie…) | `moteur/bruits.js`, `TOON_SOUNDS` |
| les tenues et les visages de l'Urbain | `rendu/gens-de-la-rue.js` |
| les rangs et leur Elo | `donnees/classement.js` |
| les prix, les gains, les gemmes, l'échange gemmes → pièces, les clés, les promos et les chances des vedettes rares | `donnees/economie.js` |
| ce qui passe en boutique, ce qui sort des coffres, les rangées de la boutique | `donnees/articles-de-coffre.js` |
| le tirage de la boutique du jour (12 offres par compte) | `boutique/rotation.js`, fonction `drawShop` |
| la rareté Éclipse | `donnees/articles/6-eclipse.js` (dessin : `rendu/eclipse.js`) |
| l'aspect des cartes Obsidienne, Hémorragique et Éclipse | `src/styles/29-raretes-vivantes.css` |
| les ensembles de la boutique | `donnees/ensembles.js` |
| le pass bêta : 20 paliers, récompenses, objectifs (`free: true` : une seule ligne gratuite, sans Pass+) | `donnees/pass.js` |
| les cosmétiques du pass bêta | `donnees/articles/8-pass-beta.js` (dessin : `rendu/pass-beta.js`) |
| les cosmétiques mis de côté pendant la bêta (`back: true` ressort un groupe) | `donnees/reserve.js` |
| la date du jeu : heure du serveur du site, changement de jour à minuit à Paris | `moteur/heure.js` |
| la qualité graphique : ce que chaque niveau (Faible, Normale, Élevée, Ultra) affiche | `moteur/qualite.js` |
| les tenues peintes une seule fois avant le combat, puis posées à chaque image (taille, nombre de poses) | `rendu/planches.js` |
| quand la sauvegarde s'écrit pendant un combat | `moteur/sauvegarde.js` (`persistLate`, `SAVE_WAIT_MS`) |
| ce qu'on voit sur le dos des tenues | `rendu/face-et-dos.js` |
| les chances et la durée des coffres | `donnees/coffres.js` |
| les coffres Classique, Urbain et Ultime : paliers, chances, contenu | `donnees/coffres.js`, `MODE_CHESTS` et la suite (code : `coffres/modes.js`) |
| le mode Sangsue | `donnees/sangsue-et-elo.js` |
| les boss de la semaine | `donnees/boss.js` |
| un article du vestiaire | `donnees/articles/` |
| les prénoms des bots | `donnees/prenoms-des-bots.js` |
| les looks, auras et emotes des bots selon leur rang | `duel/garde-robe-des-bots.js`, `BOT_WARDROBE` et `BOT_TAUNTS` |
| la caméra du vestiaire : ce que chaque onglet cadre, sa pose et son côté | `vestiaire/camera.js`, `CAMERA_FRAMES` et `CAMERA_SHOTS` |
| le décor d'un rang | `salles/` |

Après un changement : `npm run construire`, puis les tests.

## Tests

```
npm run essai                              → fabrique essai/ (le jeu, ouvert aux tests)
node outils/servir.mjs essai 8101 &
node tests/modes.mjs                       → joue tous les modes jusqu'à l'écran de fin
node tests/urbain.mjs                      → les huit types de l'Urbain : qui enchaîne, qui feinte, qui se cache, trente vagues sans blocage, boss inchangés
node tests/looks-urbains.mjs                 → les looks de l'Urbain se gagnent seulement en y jouant, l'emote « Même sans gants » avec toutes les tenues, l'annonce des K.O. groupés
node tests/cuisine-et-coeur.mjs              → l'emote « Prépare ta défaite » en vraie victoire et avec tous les looks, l'emote « Cœur » donnée et reçue
node tests/autographe.mjs                    → l'emote « Autographe » en vraie victoire, avec tous les looks, et la photo qui arrive toujours sur l'adversaire
node tests/telephone.mjs                     → l'emote « Sur mon téléphone » : toujours deux gants visibles avec toutes les paires, mains nues, téléphone chez les deux boxeurs
node tests/mecca.mjs                       → Mecca-2099 : ses trois versions (raretés, prix, couleurs, le noir domine sur l'Éclipse et l'Hémorragique) ; il se porte seul et rend l'ancien look, ses poings partent et reviennent, son bouclier s'ouvre, toutes les emotes, toutes les bulles traduites
node tests/tenues-en-mouvement.mjs           → chaque tenue pendant une esquive : rien ne dépasse du corps, rien ne part de travers
node tests/cosmetiques.mjs                 → dessine chaque article, de face et de dos
node tests/bots.mjs                        → les bots : prénoms, looks et emotes ne se répètent pas, rien ne sort de la réserve
node tests/vestiaire.mjs                   → la caméra du vestiaire : chaque onglet cadre la bonne partie du corps, les mains restent dans l'image avec toutes les gardes, les boutons répondent
node tests/coffres.mjs                     → les coffres de mode : gagnés au bon palier, une fois par partie, avec le bon contenu
node tests/boutique.mjs                    → boutique du jour sur 3 000 jours simulés, achats, bons, fidélité, clés, échange de gemmes, les 20 paliers du pass bêta
node tests/heure.mjs                       → changer la date du téléphone ne change rien à la boutique ni aux coffres
node tests/fin.mjs                         → la fin d'un duel : seule l'emote de fin choisie se joue, on passe quand elle finit ou après 6 s, et le combat suivant ne se lance jamais tout seul
node tests/onglets.mjs                     → d'un onglet à l'autre, au doigt et à l'appui : la vraie page suivante déjà remplie, retour en arrière propre ; caméra de la boutique, objectifs de l'accueil, coffres qui n'habillent personne
node tests/doigts.mjs                      → un doigt mal levé ne bloque ni la garde ni les esquives
node tests/delais.mjs                      → aucun bot ne réagit plus vite qu'un humain (voir, puis appuyer)
node tests/traits.mjs                      → les traits humains des bots : temps variés, barres, mémoire, coup faible, double esquive, attente reconnue, séries arrêtées, attention
node tests/qualite.mjs                     → les quatre niveaux de qualité, et rien qui change tout seul, même quand le jeu rame
node tests/fluidite.mjs                    → pendant un combat, peu de coups de crayon par image, rien de lourd fabriqué, une image qui plante ne fige pas le jeu
node tests/replay.mjs                      → la vidéo ne montre que le combat, sans texte, et ne perd aucune image
```

Ils ont besoin de [Playwright](https://playwright.dev) (`npm install --no-save playwright`).

## Refaire les fiches PDF

Après un changement de réglage, dans cet ordre (jeu d'essai construit et servi sur le port 8101) :

```
node outils/fiches/chiffres.mjs outils/fiches/mesures/chiffres.json      → lit les réglages dans le jeu
node outils/fiches/mesurer.mjs a.json rang:0,rang:1 300 debutant,regulier,fort,champion
node outils/fiches/resumer.mjs outils/fiches/mesures/resume.json a.json  → regroupe toutes les mesures
node outils/fiches/verifier.mjs outils/fiches/mesures/fenetres.json      → vérifie parade, esquives et vitesse en jeu
node outils/fiches/photos.mjs docs/photos rang-0,rang-1                  → photographie les salles
node outils/fiches/coffres.mjs                                           → dessine les coffres
node outils/fiches/creer.mjs                                             → fabrique les PDF dans docs/
```

`resumer.mjs` repart de zéro : donne-lui toutes les mesures (9 rangs avec les quatre joueurs-tests, 4 difficultés et 15 tables avec les trois premiers). Les conseils et les commentaires des fiches sont écrits à la main dans `creer.mjs` : relis-les si les chiffres bougent beaucoup.

## Chercher les failles d'un bot

Un adversaire apprend seul à battre un bot classé, avec des limites humaines (réaction, précision, erreurs), puis raconte ce qu'il exploite.

```
npm run essai
node outils/servir.mjs essai 8101 &
node outils/failles/apprendre.mjs royale.json 8 240 tresfort            → s'entraîne 4 minutes contre Royale (rang 8)
node outils/failles/raconter.mjs royale.json                            → dit ce qu'il fait, et ce que ça rapporte en PV
node outils/failles/recettes.mjs recettes.json 8 300 bon                → ce qu'un joueur ordinaire gagne avec une consigne simple
```

## À savoir

- Les fichiers et les commentaires sont en français, les noms dans le code en anglais.
- Certaines clés de la sauvegarde gardent un vieux nom (`skip50`, `rivals47`, `mind46`…). C'est voulu : les renommer effacerait la progression des joueurs.
- La clé Supabase de `src/page/reseau.js` est la clé publique, faite pour être visible. La protection des données repose sur les règles de la base, côté serveur.
- `stickman-esquive-site.zip` est une ancienne version du site, gardée telle quelle.

## Composants d'autres auteurs

- [mp4-muxer](https://github.com/Vanilagy/mp4-muxer) 5.1.3, licence MIT, © 2023 Vanilagy (`src/page/mp4-muxer.js`)
- [supabase-js](https://github.com/supabase/supabase-js), licence MIT (`public/SUPABASE-LICENSE.txt`)
- polices Anton et Barlow Condensed, licence SIL Open Font
