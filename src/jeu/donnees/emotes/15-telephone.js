/* « Sur mon téléphone » : il coince ses gants sous le bras, sort son téléphone et fait attendre l'adversaire
   (dessin des mains nues et du téléphone : emotes/telephone.js) */

/* RÉGLAGE : les moments de l'emote, en millisecondes */
const PHONE = {
  id: "e-phone",
  offR: 330 /* la main droite sort de son gant, coincé sous le bras gauche */,
  offL: 760 /* elle tire l'autre gant… */,
  tuckL: 1060 /* … et le coince avec le premier */,
  out: 1480 /* le téléphone sort de la poche arrière */,
  wait: 2140 /* « Attends… » */,
  minute: 2700 /* « 1 minute. » */,
  lol: 3900 /* « mdr » */,
  busy: 5200 /* « Je suis occupé là. » : il lève enfin les yeux, une seconde */,
  away: 7020 /* le téléphone retourne dans la poche */,
  onR: 7440,
  pullL: 7640,
  onL: 7900,
  end: 8300,
};

/* de face et de dos, avec et sans gants à enlever : quatre versions de la même scène */
const phoneFilm = (front, gloves) => (front ? "" : ":dos") + (gloves ? "" : ":nues");
for (const front of [true, false])
  for (const gloves of [true, false]) {
    const stand = { LR: LEG_REST, LL: leg(0.12, 0.5, -0.16, 1) };
    const shift = { LR: leg(0.5, 0.45, 0.78, 0.94), LL: LEG_REST };
    /* le bras gauche garde le coude collé au corps : c'est lui qui tient les gants */
    const clamp = arm(0.14, 0.98, 0.25, 0.52);
    const belly = arm(-0.3, 0.86, 0.3, 0.6);
    const finger = arm(0.36, -0.36, 0.32, 0.56);
    const wag = arm(0.5, -0.32, 0.36, 0.54);
    /* de face, il tient le téléphone devant lui ; de dos, sur le côté : sinon son corps le cache */
    const screen = front ? arm(-0.25, 0.46, 0.38, 0.86) : arm(0.4, 0.24, 0.62, 0.84);
    const lower = front ? arm(-0.22, 0.53, 0.39, 0.9) : arm(0.43, 0.31, 0.63, 0.88);
    const armpit = arm(-0.84, 0.56, -0.02, 0.8);
    const freed = arm(-0.4, 0.62, 0.2, 0.76);
    const offer = arm(-0.3, 0.72, 0.3, 0.62);
    const pull = arm(-0.36, 0.72, 0.2, 0.78);
    const tugged = arm(-0.14, 0.66, 0.3, 0.72);
    const pocket = arm(-0.34, 1.36, 0.44, 0.84);
    const read = { hdy: 0.1, ht: 0.1, hdx: -0.03, face: "f-zen", ...stand };
    const texting = (t, extra) => pose(t, { R: screen, L: clamp, ...read, ...extra });
    const waiting = (t, i, extra) =>
      pose(t, { R: screen, L: i % 2 ? wag : finger, hL: "index", ...read, ...(i % 2 ? shift : stand), ...extra });

    const list = [pose(0)];
    if (gloves)
      list.push(
        pose(220, { R: armpit, L: clamp, top: "L", hdy: 0.05, ht: -0.08, face: "f-neutre" }),
        pose(PHONE.offR, { R: armpit, L: clamp, top: "L", hdy: 0.05, ht: -0.08, face: "f-neutre" }),
        pose(480, { R: freed, L: clamp, top: "L", face: "f-neutre" }),
        pose(660, { R: pull, L: offer, hdy: 0.07, face: "f-neutre" }),
        pose(PHONE.offL, { R: pull, L: offer, hdy: 0.07, face: "f-neutre", ease: "out" }),
        pose(880, { R: tugged, L: arm(0.02, 0.8, 0.34, 0.58), hdy: 0.05, face: "f-neutre" }),
        pose(PHONE.tuckL, { R: armpit, L: clamp, top: "L", hdy: 0.05, ht: -0.08, face: "f-neutre" }),
        pose(1200, { R: freed, L: clamp, top: "L", face: "f-neutre" }),
      );
    else list.push(texting(420, { R: pull, hdy: 0, face: "f-neutre" }));
    list.push(
      pose(gloves ? 1400 : 1000, { R: pocket, L: clamp, bk: "R", ht: 0.08, ...stand, face: "f-neutre" }),
      pose(PHONE.out, { R: pocket, L: clamp, bk: "R", ht: 0.08, ...stand, face: "f-neutre", ease: "out" }),
      texting(1760),
      texting(1960, { R: lower }),
      waiting(PHONE.wait, 0, { say: "Attends…", ease: "snap" }),
      waiting(2420, 1, { say: "Attends…" }),
      waiting(PHONE.minute, 0, { say: "1 minute." }),
      waiting(2960, 1, { say: "1 minute." }),
      waiting(3220, 0, { say: "1 minute." }),
      texting(3480, { R: lower }),
      texting(3700),
    );
    /* il se marre tout seul devant son écran */
    for (let i = 0; i < 6; i++)
      list.push(
        pose(PHONE.lol + i * 150, {
          R: i % 2 ? lower : screen,
          L: belly,
          ...read,
          ht: 0.02,
          hdy: i % 2 ? 0.02 : -0.05,
          dy: i % 2 ? 0.035 : 0,
          face: "f-heureux",
          say: "mdr",
        }),
      );
    list.push(
      texting(4860, { R: lower }),
      waiting(PHONE.busy, 0, { say: "Je suis occupé là.", face: "f-sur", hdy: -0.06, ht: -0.1, hdx: 0, ease: "snap" }),
      waiting(5520, 1, { say: "Je suis occupé là.", face: "f-sur", hdy: -0.05, ht: -0.1, hdx: 0 }),
      waiting(5840, 0, { say: "Je suis occupé là.", face: "f-sur", hdy: -0.05, ht: -0.08, hdx: 0 }),
      waiting(6100, 1, { say: "Je suis occupé là." }),
      waiting(6340, 0, { say: "Je suis occupé là." }),
      texting(6560),
      texting(6760, { R: lower }),
      pose(PHONE.away, { R: pocket, L: clamp, bk: "R", ht: 0.08, ...stand, face: "f-neutre" }),
      pose(7110, { R: pocket, L: clamp, bk: "R", ht: 0.08, ...stand, face: "f-neutre" }),
    );
    if (gloves)
      list.push(
        pose(7340, { R: armpit, L: clamp, top: "L", face: "f-neutre" }),
        pose(PHONE.onR, { R: armpit, L: clamp, top: "L", face: "f-neutre" }),
        pose(PHONE.pullL, { R: tugged, L: arm(0.1, 0.84, 0.36, 0.5), top: "L", face: "f-neutre" }),
        pose(PHONE.onL, { R: pull, L: offer, face: "f-sur", ease: "snap" }),
        pose(8020, { R: arm(-0.2, 0.3, 0.42, 0.62), L: arm(-0.2, 0.3, 0.42, 0.62), face: "f-sur" }),
      );
    list.push(pose(PHONE.end, { face: "f-sur" }));
    EMOTES[PHONE.id + phoneFilm(front, gloves)] = { loop: 0, len: PHONE.end, f: list };
  }

{
  const sounds = [
    [PHONE.offR, "rummage", 0.7],
    [PHONE.offL, "rummage", 0.8],
    [PHONE.out, "slide", 0.5],
    [1880, "tick", 0.5],
    [3560, "tick", 0.5],
    [PHONE.lol - 60, "chime", 0.45],
    [4900, "tick", 0.5],
    [6640, "tick", 0.5],
    [PHONE.onR, "rummage", 0.7],
    [PHONE.onL, "rummage", 0.7],
  ];
  EMOTE_SOUNDS[PHONE.id] = sounds;
  EMOTE_SOUNDS[PHONE.id + ":nues"] = sounds.filter(([, name]) => name !== "rummage");
}
