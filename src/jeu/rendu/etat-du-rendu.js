/* Variables partagées pendant le dessin */

const PREVIEW_TABS = ["vest", "day", "week"];
let mirrorPass = 0;
let hairRage = 0.5;
let hemoGlovePass = false;
const RANK_COLORS = ["#8e9db8", "#c8814a", "#c9d3df", "#f2c14e", "#5fd3c4", "#7fb4ff", "#ff6a5f", "#c77dff", "#ffd34d"];
let torsoPath = null;
const PORTRAIT_FACES = ["base", "joy", "hard", "sad", "shock", "hit", "out"];
const STANCE_OFFSETS = {
  center: [0, 0, 1, 0],
  left: [-1.6, 0, 1, 0],
  right: [1.6, 0, 1, 0],
  down: [0, 1.05, 1, 1],
  back: [0, 0.45, 1.14, 0, 1.1],
};
let previewW = 300;
let previewH = 180;
const GESTURE_CUFF = "#fff3cd";
