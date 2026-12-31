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
    SWB.engine.betaSync(); /* rafraîchit l'interrupteur bêta tant qu'on est en ligne */
  } catch {
    clock.online = false;
  }
};

/* --- Bêta : fermeture programmée de l'accès ---
   Jouable jusqu'à la veille de BETA_CLOSE_DAY (minuit à Paris, heure prise sur le serveur du site).
   Interrupteur facultatif : une ligne « access » dans la table Supabase « beta » peut fermer plus tôt,
   repousser la date ou rouvrir — SANS reconstruire le jeu. Repli sur la date gravée si Supabase ne répond pas.
   C'est une barrière de bêta, pas un coffre-fort : quelqu'un de calé peut contourner côté navigateur. */
const BETA_CLOSE_DAY = "2027-01-10"; /* fermé À PARTIR de ce jour (Paris) */
const BETA_LINK = ""; /* lien « suis-moi pour la sortie » ; vide = pas de bouton */
const SB_BETA_URL = "https://lsrtlwapptlwkxcckoya.supabase.co";
const SB_BETA_KEY = "sb_publishable_ZYTFRBXc3WEU3YEK_dhBGQ_xZ9gimk1";
const beta = { open: true, closeDay: BETA_CLOSE_DAY, shown: false };

SWB.engine.betaClosed = () => !beta.open || (!!beta.closeDay && dayKey() >= beta.closeDay);

/* lit l'interrupteur dans Supabase (lecture seule) ; sans réponse, la date gravée reste la règle */
SWB.engine.betaSync = async function () {
  try {
    const response = await fetch(SB_BETA_URL + "/rest/v1/beta?id=eq.access&select=open,close_day", {
      headers: { apikey: SB_BETA_KEY, Authorization: "Bearer " + SB_BETA_KEY },
      cache: "no-store",
      signal: AbortSignal.timeout?.(5000),
    });
    if (!response.ok) return;
    const row = (await response.json())[0];
    if (!row) return;
    if (typeof row.open === "boolean") beta.open = row.open;
    if (row.close_day) beta.closeDay = row.close_day;
    SWB.engine.betaGate();
  } catch {}
};

/* si l'accès est fermé : écran plein, le jeu s'arrête (une seule fois) */
SWB.engine.betaGate = function () {
  if (!SWB.engine.betaClosed() || beta.shown) return;
  beta.shown = true;
  SWB.engine.frame = function () {}; /* coupe la boucle : plus de rendu ni de son par image */
  try {
    game.paused = true;
  } catch {}
  const fr = typeof lang === "undefined" || lang === "fr";
  const wrap = document.createElement("div");
  wrap.id = "betaEnd";
  wrap.setAttribute("role", "dialog");
  wrap.setAttribute("aria-modal", "true");
  wrap.style.cssText =
    "position:fixed;inset:0;z-index:2147483647;display:flex;align-items:center;justify-content:center;" +
    "padding:24px;background:#120a07;color:#f4ece6;text-align:center;" +
    'font-family:system-ui,-apple-system,"Segoe UI",Roboto,sans-serif;';
  wrap.innerHTML =
    '<div style="max-width:420px">' +
    '<div style="font-family:Anton,system-ui,sans-serif;font-size:64px;letter-spacing:4px;color:#ffb43a;line-height:1">SWB</div>' +
    '<h1 style="font-family:Anton,system-ui,sans-serif;font-weight:400;font-size:30px;margin:18px 0 10px">' +
    (fr ? "La bêta est terminée" : "The beta is over") +
    "</h1>" +
    '<p style="font-size:17px;line-height:1.5;color:#cbbdb2;margin:0 0 22px">' +
    (fr
      ? "Merci d’avoir joué à Stickman World Boxing&nbsp;! La version complète arrive très bientôt."
      : "Thanks for playing Stickman World Boxing! The full version is coming very soon.") +
    "</p>" +
    (BETA_LINK
      ? '<a href="' +
        BETA_LINK +
        '" target="_blank" rel="noopener" ' +
        'style="display:inline-block;background:#ff3b30;color:#fff;text-decoration:none;font-weight:700;' +
        'padding:14px 26px;border-radius:14px;font-size:17px">' +
        (fr ? "Suis-moi pour la sortie" : "Follow me for the release") +
        "</a>"
      : "") +
    "</div>";
  document.body.appendChild(wrap);
};

/* nouveau jour, ou heure corrigée : le menu et la boutique suivent (jamais pendant un combat) */
SWB.engine.checkDay = function (force = false) {
  SWB.engine.betaGate();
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
