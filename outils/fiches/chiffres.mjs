/* Lit les réglages dans le jeu lui-même : node outils/fiches/chiffres.mjs <sortie.json> */
import fs from "node:fs";
import { openGame } from "../../tests/commun.mjs";

const { browser, page } = await openGame();
const values = await page.evaluate(() =>
  window.__T.ev(
    `({
    rangs: RANKS, salles: HALL_NAMES.map((h) => h[0]), couleurs: HALL_NAMES.map((h) => h.slice(1)),
    regles: [0,1,2,3,4,5,6,7,8].map((n) => SWB.duel.competitiveRules(n)),
    armement: TRAINING_STRIKES, frappe: BOT_STRIKE, mains: BOT_HUMAN, degats: DUEL_DAMAGE, garde: GUARD, tenue: GUARD_HOLD, parade: PARRY,
    essoufflement: WHIFF, avancee: QUEUE_DELAY, avanceeLimite: ADVANCED_FEINT_MS, change: COUNTER_OF, fenetres: DUEL_WINDOWS, ouverture: BOT_OPENING_MS, piege: TRAP_STUN_MS,
    expose: { esquive: [1,2,3].map((n) => SWB.duel.exposure(n, false)), parade: [1,2,3].map((n) => SWB.duel.exposure(n, true)) },
    gardePart: [1, 0.75, 0.5, 0.25, 0].map((n) => guardDamageShare(n)), gardeFenetre: [1, 0.75, 0.5, 0.25, 0].map((n) => guardRegenDelay ? guardRegenDelay(n) : 0),
    personnalites: STRATEGIES, bots: BOTS, eloBots: BOT_ELO, sangsue: Array.from({ length: 15 }, (e, i) => SWB.combat.sangsueDifficulty(i + 1)), sangsueNoms: SANGSUE_NAMES, sangsuePv: SANGSUE_HP, sangsueRegles: SANGSUE_RULES,
    sangsueCoffre: [1,2,3,5,8,10,13,15].map((n) => [n, sangsueChestMinutes("sang", n), sangsueChestMinutes("hemo", n)]),
    entrainement: Object.fromEntries(["atk","dodge","duel"].flatMap((type) => ["facile","normal","difficile","legende","impossible"].map((lvl) => [type + "-" + lvl, SWB.training.trainingDifficulty({ type, lvl })]))),
    ennemis: ENEMY_TYPES, vagues: WAVES, ennemisSpeciaux: SPECIAL_TYPES, solo: { coups: ATTACKS, juste: JUST_WINDOW, marge: PERFECT_MARGIN, tot: EARLY_LEAD, flow: FLOW, flowUrbain: FLOW_DODGE },
    vagueReglages: [1,2,3,4,5,6,8,10,15].map((n) => { const w = game.wave; game.wave = n; const r = SWB.combat.urbanParamsBase(); game.wave = w; return [n, r]; }),
    ultime: [0,10,20,30,40,50,58].map((n) => { game.game = "ultimate"; game.streak = n; game.uBonus = 0; game.uAdv = null; game.uUI = 0; game.uResetAt = null; const r = SWB.combat.baseParams(); return [n, r]; }),
    classique: [1,2,3,4,5,6,7,8,9].map((n) => { game.game = "classic"; game.round = n; return [n, SWB.combat.baseParams()]; }),
    evenements: URBAN_EVENTS, bonus: URBAN_BOOSTS, boss: BOSSES, juges: JUDGES,
    eco: ECO, coffres: CHESTS, coffresMode: { modes: MODE_CHESTS, chances: MODE_CHEST_ODDS, minutes: MODE_CHEST_MINUTES }, coffresRang: RANK_CHEST_ODDS, coffresChances: CHEST_ODDS, coffresArticles: CHEST_ITEM_COUNT, hemo: HEMO_ODDS_BASE,
    elo: [-70, -35, 0, 35, 70].map((n) => [n, SWB.network.transferElo(1500, 1500 + n, false), SWB.network.transferElo(1500 + n, 1500, false)]), reconnaissance: { combats: SCOUT_MATCHES, bas: SCOUT_FLOOR, haut: SCOUT_ROOF }, smurf: [0,2,3,4,5].map((n) => [n, smurfChance(n)]),
    boutique: { articles: ITEMS.filter(isShopItem).length, coffres: ITEMS.filter(isChestItem).length, ensembles: storeSets().length, communs: ITEMS.filter((item) => isChestItem(item) && rarityOf(item)[2] === 1).length, speciaux: ["ecl", "obs", "hemo"].map((id) => ITEMS.filter((item) => isSpecialItem(item) && item[id]).length), rangees: SHOP_ROWS.map((row) => [row.name, row.count]) },
    pass: { nom: activePass.name, theme: activePass.theme, palierXp: activePass.step, objectifs: activePass.quests.reduce((sum, quest) => sum + Math.round(quest.xp / 10), 0), paliers: activePass.tiers.map(({ f: reward }) => { const item = reward.item && ITEM_BY_ID[reward.item]; return item ? [item.name, CATEGORY_SINGULAR[item.cat], rarityOf(item)[0]] : passRewardLabel(reward).split(" · "); }) },
    passXp: PASS_XP_PER_HOUR, coffresHorsLigne: CHEST_ODDS_PLUS, coffreSang: [1, 5, 10, 15, 20].map((lv) => [lv, SWB.chests.chestOdds({ t: "sang", lv }), SWB.chests.chestCoinRange({ t: "sang", lv }), SWB.chests.chestOdds({ t: "hemo", lv }), SWB.chests.chestCoinRange({ t: "hemo", lv })]), prix: Object.fromEntries([1, 2, 3, 4, 6, 7, 8].map((tier) => { /* les vrais prix, lus sur les articles : PRICE_RANGES n'est qu'une étape du calcul */
      const prices = ITEMS.filter((item) => !item.retired && !item.ghost && rarityOf(item)[2] === tier && (tier > 4 ? isSpecialItem(item) : tier === 1 ? isChestItem(item) : isShopItem(item))).map((item) => item.price);
      return [tier, [Math.min(...prices), Math.max(...prices)]]; })),
  })`.replace("guardRegenDelay ? guardRegenDelay(n) : 0", "parryWindow(n)"),
  ),
);
fs.writeFileSync(process.argv[2] || "chiffres.json", JSON.stringify(values, null, 1));
await browser.close();
