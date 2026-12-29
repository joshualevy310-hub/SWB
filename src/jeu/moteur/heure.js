/* L'heure en ligne : celle du serveur du site, jamais celle du téléphone.
   La journée change à minuit, heure de Paris, pour tout le monde (boutique, défis, connexion, coffres).
   Sans connexion, on repart de la dernière heure connue : elle n'avance que pendant que le jeu est ouvert.
   Un jeu qui n'a encore jamais été en ligne suit l'heure du téléphone. */

const DAY_MS = 864e5;
const CLOCK_ASK_MS = 30000; // au plus une demande toutes les 30 s
const CLOCK_JUMP_MS = 60000; // au-delà, l'écran se redessine

const clock = { at: 0, mark: 0, asked: -Infinity, online: false, day: "" };

const serverNow = () => Math.round(clock.at ? clock.at + performance.now() - clock.mark : Date.now());

SWB.engine.setClock = function (at) {
  if (!Number.isFinite(at) || at <= 0) return;
  clock.at = at;
  clock.mark = performance.now();
};

const parisFormat = new Intl.DateTimeFormat("en-GB", {
  timeZone: "Europe/Paris",
  hourCycle: "h23",
  year: "numeric",
  month: "2-digit",
  day: "2-digit",
  hour: "2-digit",
  minute: "2-digit",
});
let parisMemo = { minute: -1, time: null };

/* { year, month, day, hour, minute } à Paris */
const parisTime = (at) => {
  const minute = Math.floor(at / 60000);
  if (parisMemo.minute !== minute) {
    const parts = parisFormat.formatToParts(minute * 60000).map(({ type, value }) => [type, value]);
    parisMemo = { minute, time: Object.fromEntries(parts) };
  }
  return parisMemo.time;
};

/* « 2026-12-31 » : aujourd'hui, ou le jour d'une date donnée */
const dayKey = (date = serverNow()) => {
  const { year, month, day } = parisTime(+date);
  return `${year}-${month}-${day}`;
};

const shiftDay = (key, days) => new Date(Date.parse(key) + days * DAY_MS).toISOString().slice(0, 10);

/* 0 = lundi … 6 = dimanche */
const weekDay = (key = dayKey()) => (new Date(key).getUTCDay() + 6) % 7;

const minutesToMidnight = () => {
  const { hour, minute } = parisTime(serverNow());
  return 1440 - 60 * hour - minute;
};

/* demande l'heure au site ; sans réponse, la dernière heure connue reste la bonne */
SWB.engine.syncClock = async function () {
  if (performance.now() - clock.asked < CLOCK_ASK_MS) return;
  clock.asked = performance.now();
  try {
    const response = await fetch("./?heure=" + Math.random().toString(36).slice(2), {
      method: "HEAD",
      cache: "no-store",
      signal: AbortSignal.timeout?.(5000),
    });
    const at = Date.parse(response.headers.get("date"));
    if (!at) return;
    const jump = Math.abs(at - serverNow()) > CLOCK_JUMP_MS;
    SWB.engine.setClock(at);
    clock.online = true;
    SWB.engine.writeSave(save);
    SWB.engine.checkDay(jump);
  } catch {
    clock.online = false;
  }
};

/* nouveau jour, ou heure corrigée : le menu et la boutique suivent (jamais pendant un combat) */
SWB.engine.checkDay = function (force = false) {
  if (game.mode !== "menu" || !save.tuto) return;
  const day = dayKey();
  if (day === clock.day && !force) return;
  clock.day = day;
  SWB.stats.checkLogin();
  if (!byId("menu").hidden) {
    SWB.ui.renderMenu();
    SWB.chests.renderChests();
  } else if (!byId("shop").hidden) {
    SWB.progress.renderShop();
  }
};
