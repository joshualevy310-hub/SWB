/* Bouton de l'éventail d'emotes */

/* ===== EMOTES EN COMBAT 6.2 : un éventail de bulles où ton boxeur joue déjà l'emote ===== */
let emoteFan = null;
byId("emoBtn").setAttribute("aria-expanded", "false");

byId("emoBtn").addEventListener("pointerdown", (event) => {
  event.preventDefault();
  event.stopPropagation();
  if (emoteFan) {
    closeEmoteFan();
  } else {
    openEmoteFan();
  }
});

byId("emoWheel").addEventListener("pointerdown", (event) => {
  const target = event.target.closest("[data-wheel-emote]");
  if (!target || !emoteFan) return;
  event.preventDefault();
  event.stopPropagation();
  SWB.emotes.playEmote(target.dataset.wheelEmote);
  target.classList.add("picked");
  SFX.ui();
  closeEmoteFan();
});

/* toucher ailleurs range l'éventail, sans bloquer le coup */
document.addEventListener(
  "pointerdown",
  (event) => emoteFan && !event.target.closest?.("#emoBtn,#emoWheel") && closeEmoteFan(),
  true,
);
