// ממשק המשתמש: ניווט בין מסכים.

const screens = {
  start: document.getElementById("screen-start"),
  game: document.getElementById("screen-game"),
  end: document.getElementById("screen-end"),
};

export function showScreen(name) {
  for (const [key, el] of Object.entries(screens)) {
    el.hidden = key !== name;
  }
  window.scrollTo(0, 0);
}

document.getElementById("start-form").addEventListener("submit", (e) => {
  e.preventDefault();
  showScreen("game");
});
document.getElementById("play-again").addEventListener("click", () => showScreen("game"));
document.getElementById("to-start").addEventListener("click", () => showScreen("start"));

showScreen("start");
