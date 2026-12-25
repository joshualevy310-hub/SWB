/* Accélérations, textes et visages des emotes */

const EASINGS = {
  lin: (o) => o,
  in: (o) => o * o,
  out: (o) => 1 - (1 - o) * (1 - o),
  snap: (o) => (o < 0.35 ? 0 : 1),
  io: (o) => (o < 0.5 ? 2 * o * o : 1 - Math.pow(-2 * o + 2, 2) / 2),
};

const emoteSeams = {};

const EMOTE_TEXTS = {
  "e-ignore": "Pfff…",
  "e-blabla": "Tu parles trop",
  "e-viens": "Frappe-moi si tu peux",
  "e-regarde": "Je te regarde pas",
  "e-facile": "Trop facile",
  "e-dodo": "Zzz…",
  "e-bravo": "Bravo !",
  "e-ouin": "Ouin ouin…",
  "e-pet": "PROUT",
  "e-radar": "Ton niveau ?",
  "e-rire": "MDR",
  "e-chut": "Chuuut",
  "e-sieste": "Aaaah…",
};

(function () {
  const e = (t) => {
    if (!t || !t.h || !t.e) return t;
    const [s, n] = t.h;
    const [a, l] = t.e;
    const distance = Math.hypot(a, l);
    const distance2 = Math.hypot(s - a, n - l);
    if (distance <= 1.05 && distance2 <= 1.1) return t;
    const f = clamp(distance, 0.5, 0.864);
    const u = clamp(distance2, 0.3, 0.9);
    const distance3 = Math.hypot(s, n) || 0.001;
    const c = s / distance3;
    const h = n / distance3;
    if (distance3 >= (f + u) * 0.995) {
      const P = f / (f + u);
      return Object.assign({}, t, { e: [s * P, n * P] });
    }
    if (distance3 < Math.abs(f - u) + 0.05) return t;
    const g = (f * f - u * u + distance3 * distance3) / (2 * distance3);
    const b = Math.sqrt(Math.max(0, f * f - g * g));
    const y = c * g;
    const v = h * g;
    const A = [y - h * b, v + c * b];
    const S = [y + h * b, v - c * b];
    return Object.assign({}, t, { e: Math.hypot(A[0] - a, A[1] - l) <= Math.hypot(S[0] - a, S[1] - l) ? A : S });
  };
  for (const key in EMOTES) {
    const emote = EMOTES[key];
    if (!emote || !emote.f) continue;
    for (const a of emote.f) {
      if (a.R && a.R !== ARM_REST) {
        a.R = e(a.R);
      }
      if (a.L && a.L !== ARM_REST) {
        a.L = e(a.L);
      }
    }
    const len = emote.f[emote.f.length - 1].t;
    if (emote.len && emote.len < len && !emote.loopCut) {
      emote.len = len;
    }
    if (!emote.len && len > DEFAULT_EMOTE_LENGTH && emote.loop === undefined) {
      emote.len = len;
    }
  }
  if (EMOTES["e-radar"] && (EMOTES["e-radar"].len || DEFAULT_EMOTE_LENGTH) < 2000) {
    EMOTES["e-radar"].len = 2000;
  }
})();

try {
  if (save.studioDraft) {
    setTimeout(() => {
      try {
        SWB.ui.studioBuild();
      } catch (err) {
        SWB.engine.reportIncident("039-saison-1-halloween-danses-entr.1", err);
      }
    }, 0);
  }
} catch (err) {
  SWB.engine.reportIncident("039-saison-1-halloween-danses-entr.2", err);
}

const EMOTE_FACES = {
  "e-coincoin": "f-heureux",
  "e-phone": "f-zen",
  "e-provoc": "f-sur",
  "e-orange": "f-neutre",
  "e-etirement": "f-zen",
  "e-shadow": "f-enerve",
  "e-showtime": "f-heureux",
  "e-choree": "f-neutre",
  "e-ignore": "f-zen",
  "e-blabla": "f-sur",
  "e-viens": "f-langue",
  "e-regarde": "f-zen",
  "e-tomate": "f-heureux",
  "e-ouin": "f-pleure",
  "e-violon": "f-pleure",
  "e-rire": "f-rire",
  "e-sieste": "f-zen",
  "e-dodo": "f-zen",
  "e-facile": "f-sur",
  "e-pet": "f-clin",
  "e-chut": "f-clin",
  "e-radar": "f-sur",
  "e-flex": "f-enerve",
  "e-bravo": "f-heureux",
  "e-salut": "f-heureux",
  "e-danse": "f-heureux",
  "e-scuba": "f-langue",
  "e-moonwalk": "f-sur",
  "e-poing": "f-heureux",
  "e-dab": "f-sur",
};

const MAX_EMOTES = 5;
