/* L'heure du jeu est celle du site : changer celle du téléphone n'ouvre pas un coffre et ne change pas la boutique. */
import { openGame, PLAYER } from "./commun.mjs";

let failed = 0;
const check = (label, ok, detail = "") => {
  if (!ok) failed++;
  console.log(`${ok ? "ok   " : "ÉCHEC"} ${label}${detail === "" ? "" : " · " + detail}`);
};
const DAY = 864e5;
const HOUR = 36e5;
const paris = (at) => new Intl.DateTimeFormat("sv-SE", { timeZone: "Europe/Paris" }).format(at);

const play = async (options, code) => {
  const { browser, page, errors } = await openGame(options);
  await page.waitForTimeout(700);
  const result = await page.evaluate((text) => window.__T.ev(text), code);
  await browser.close();
  check("aucune erreur de page", !errors.length, errors.join(" | "));
  return result;
};

const STATE = `({ day: dayKey(), phone: new Date(Date.now()).toISOString().slice(0, 10), online: clock.online, now: serverNow(),
  login: save.login?.last, daily: SWB.progress.daily().date, shop: SWB.ui.dailyShop().date,
  left: save.chSlots?.[0]?.st === "open" ? Math.round((save.chSlots[0].end - serverNow()) / 60000) : null, ready: SWB.chests.isChestReady?.(save.chSlots?.[0]) })`;
const chest = (end) => ({ t: "legendaire", rk: 2, off: true, fast49: true, st: "open", at: Date.now(), end });

/* le téléphone est avancé de trois jours */
{
  const now = Date.now();
  const stored = { ...PLAYER, eco230: 1, clock: now - HOUR, chSlots: [chest(now + 2 * HOUR), null, null, null] };
  const state = await play({ phone: 3 * DAY, stored }, STATE);
  check("téléphone avancé de 3 jours : le jour reste le vrai", state.day === paris(now), state.day);
  check(
    "la boutique, les défis et la connexion suivent le site",
    [state.shop, state.daily, state.login].every((key) => key === paris(now)),
    [state.shop, state.daily, state.login].join(" "),
  );
  check("le coffre garde ses 2 heures", state.left >= 119 && state.left <= 120, state.left + " min");
}

/* sans connexion : dernière heure connue */
{
  const seen = Date.now() - 2 * DAY;
  const stored = { ...PLAYER, eco230: 1, clock: seen, chSlots: [chest(seen + 2 * HOUR), null, null, null] };
  const state = await play({ phone: 30 * DAY, offline: true, stored }, STATE);
  check("hors connexion : la boutique reste au dernier jour connu", state.shop === paris(seen), state.shop);
  check("hors connexion : le coffre ne s'ouvre pas tout seul", state.left >= 118 && state.left <= 120, state.left);
}

/* jamais connecté : le téléphone */
{
  const state = await play({ offline: true }, STATE);
  check("jamais en ligne : on suit le téléphone", !state.online && state.day === paris(Date.now()), state.day);
}

/* une nuit passée jeu ouvert, minuit à Paris, série de connexion */
{
  const state = await play(
    {},
    `(() => {
      const at = (text) => dayKey(Date.parse(text));
      const days = [at("2026-12-31T22:59:00Z"), at("2026-12-31T23:01:00Z"), at("2026-07-01T21:59:00Z"), at("2026-07-01T22:01:00Z")];
      const week = [weekDay("2026-12-28"), weekDay("2027-01-03"), shiftDay("2027-03-01", -1), shiftDay("2026-12-31", 1)];
      const jump = (text) => { SWB.engine.setClock(Date.parse(text)); SWB.engine.checkDay(); return [save.login.streak, save.login.last, SWB.ui.dailyShop().date, minutesToMidnight()]; };
      save.login = { last: "2027-02-27", streak: 3, sets: 0 };
      const night = [jump("2027-02-28T20:00:00Z"), jump("2027-02-28T23:30:00Z"), jump("2027-03-04T10:00:00Z")];
      const before = SWB.emotes.weekKey();
      return { days, week, night, before, boss: SWB.combat.weekIndex() };
    })()`,
  );
  check("minuit à Paris, hiver", state.days[0] === "2026-12-31" && state.days[1] === "2027-01-01");
  check("minuit à Paris, été", state.days[2] === "2026-07-01" && state.days[3] === "2026-07-02");
  check("jours de la semaine", state.week.join() === "0,6,2027-02-28,2027-01-01", state.week.join());
  check("la série continue le lendemain", state.night[0][0] === 4 && state.night[1][0] === 5, state.night.join(" / "));
  check("la boutique change à minuit, jeu ouvert", state.night[1][2] === "2027-03-01");
  check("un jour manqué remet la série à 1", state.night[2][0] === 1);
  check("la semaine commence le lundi", state.before === "2027-03-01", state.before);
}

console.log(failed ? `${failed} échec(s)` : "Tout est bon.");
process.exit(failed ? 1 : 0);
