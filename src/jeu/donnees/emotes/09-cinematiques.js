/* Les deux emotes filmées comme une scène de cinéma */

const RAGEBAIT = "e-ragebait";
const UNPREDICTABLE = "e-imprevisibilite";
const FILM_FADE_MS = 1350;
const MOCK_ARM_LEFT = arm(0.51, -0.85, 0.94, -0.17);
const MOCK_ARM_RIGHT = arm(0.08, -0.42, 0.51, 0.28);
const BODY_NEUTRAL = { R: ARM_GUARD, L: ARM_GUARD, ht: 0.18 };
const BODY_LAUGH = { L: MOCK_ARM_LEFT, R: arm(0.12, 0.38, 0.69, 0.52), ht: -0.18, face: "joy" };

EMOTES[RAGEBAIT] = {
  len: 8400,
  f: [
    pose(0),
    pose(1350),
    pose(1730, BODY_NEUTRAL),
    pose(2180, { R: ARM_FOLDED, L: ARM_GUARD, ht: 0.11 }),
    pose(2580, { R: ARM_FOLDED, L: ARM_FOLDED, hdy: 0.12, face: "sur" }),
    pose(3120, { R: ARM_FOLDED, L: ARM_FOLDED, face: "sur" }),
    pose(3490, { L: arm(0.45, -0.75, 0.65, 0.13), R: ARM_FOLDED }),
    pose(4030, { L: arm(-1.04, -0.85, 0.19, 0.29), R: ARM_FOLDED }),
    pose(4530, { L: arm(0.48, -0.41, 0.7, 0.21), R: ARM_FOLDED }),
    pose(4820, { L: MOCK_ARM_RIGHT, R: MOCK_ARM_RIGHT }),
    pose(5360, { L: ARM_GUARD, R: MOCK_ARM_RIGHT }),
    pose(5820, { L: ARM_GUARD, R: MOCK_ARM_RIGHT, ht: 0.22 }),
    pose(6300, BODY_LAUGH),
    pose(8400, BODY_LAUGH),
  ],
};

EMOTES[UNPREDICTABLE] = {
  len: 7100,
  f: [
    pose(0),
    pose(1350),
    pose(1730, { L: arm(0.48, -0.75, 0.72, 0.08), R: ARM_GUARD, ht: -0.15 }),
    pose(1920, { L: arm(0.65, -1.23, 0.69, -0.38), R: MOCK_ARM_RIGHT }),
    gestureFrame(2190, -0.96, -0.3, 0.24),
    gestureFrame(2520, -1.49, -0.13, 0, -0.18),
    gestureFrame(2860, -0.5, 0.18, 0.67),
    gestureFrame(3120, -1.52, 0.38, 0, 0.2),
    gestureFrame(3440, -0.39, -0.23, 0.78),
    gestureFrame(3670, -1.65, 0, 0),
    pose(3870, { L: arm(0.23, -1.55, 0.14, -0.79), R: arm(0.36, -1.44, 0.32, -0.78) }),
    pose(4200, { L: ARM_GUARD, R: ARM_FOLDED, ht: 0.17, hdy: -0.14, face: "sur" }),
    pose(4680, { L: ARM_GUARD, R: ARM_GUARD, ht: -0.16, hdy: -0.1, face: "sur" }),
    pose(4920, { L: ARM_REST, R: ARM_REST, face: "sur" }),
    pose(5090, { L: ARM_GUARD, R: ARM_GUARD, sq: 1, hdy: 0.16 }),
    pose(5520, BODY_NEUTRAL),
    pose(7100, BODY_NEUTRAL),
  ],
};

let filmPreview;
