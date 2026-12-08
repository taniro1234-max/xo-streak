// ממשק המשתמש: מסכים, מהלך המשחק.
import {
  HUMAN, AI, createBoard, checkWinner, getResult, chooseMove, pointsFor, validateNickname,
} from "./game.js";

const AI_DELAY_MS = 450;
const END_DELAY_MS = 1300;
const NICK_KEY = "xo-streak:nickname";

const $ = (id) => document.getElementById(id);

const screens = { start: $("screen-start"), game: $("screen-game"), end: $("screen-end") };
const els = {
  form: $("start-form"),
  nickname: $("nickname"),
  nicknameError: $("nickname-error"),
  hudNickname: $("hud-nickname"),
  hudRound: $("hud-round"),
  hudScore: $("hud-score"),
  status: $("status"),
  board: $("board"),
  nextRound: $("next-round"),
  finalScore: $("final-score"),
  sumRound: $("sum-round"),
  sumWins: $("sum-wins"),
  sumDraws: $("sum-draws"),
  saveMessage: $("save-message"),
  playAgain: $("play-again"),
  toStart: $("to-start"),
};

const state = {
  nickname: "",
  round: 1,
  wins: 0,
  draws: 0,
  board: createBoard(),
  locked: true,   // חסימת לחיצות (תור המחשב / סוף סיבוב)
  timer: null,
};

const score = () => state.wins * 3 + state.draws;

// ---------- מסכים ----------
function showScreen(name) {
  for (const [key, el] of Object.entries(screens)) el.hidden = key !== name;
  window.scrollTo(0, 0);
}

// ---------- לוח ----------
const cells = [];
for (let i = 0; i < 9; i++) {
  const btn = document.createElement("button");
  btn.type = "button";
  btn.className = "cell";
  btn.dataset.index = String(i);
  btn.addEventListener("click", () => onCellClick(i));
  els.board.append(btn);
  cells.push(btn);
}

function cellLabel(i) {
  const row = Math.floor(i / 3) + 1;
  const col = (i % 3) + 1;
  const v = state.board[i];
  return `שורה ${row}, טור ${col}: ${v ? v : "ריק"}`;
}

function renderBoard(winLine = null) {
  cells.forEach((btn, i) => {
    const v = state.board[i];
    btn.textContent = v ?? "";
    btn.classList.toggle("x", v === HUMAN);
    btn.classList.toggle("o", v === AI);
    btn.classList.toggle("win", !!winLine && winLine.includes(i));
    btn.disabled = state.locked || v !== null;
    btn.setAttribute("aria-label", cellLabel(i));
  });
}

function renderHud() {
  els.hudNickname.textContent = state.nickname;
  els.hudRound.textContent = String(state.round);
  els.hudScore.textContent = String(score());
}

function setStatus(text, kind = "") {
  els.status.textContent = text;
  els.status.className = "status" + (kind ? " " + kind : "");
}

function place(i, mark) {
  state.board[i] = mark;
  cells[i].classList.remove("placed");
  void cells[i].offsetWidth; // הפעלה מחדש של האנימציה
  cells[i].classList.add("placed");
}

// ---------- מהלך משחק ----------
function startStreak() {
  state.round = 1;
  state.wins = 0;
  state.draws = 0;
  showScreen("game");
  startRound();
}

function startRound() {
  clearTimeout(state.timer);
  state.board = createBoard();
  state.locked = false;
  els.nextRound.hidden = true;
  renderHud();
  renderBoard();
  setStatus("תורכם – בחרו משבצת");
  cells[4].focus({ preventScroll: true });
}

function onCellClick(i) {
  if (state.locked || state.board[i] !== null) return;
  place(i, HUMAN);
  if (finishIfOver()) return;

  state.locked = true;
  renderBoard();
  setStatus("המחשב חושב…");
  state.timer = setTimeout(aiTurn, AI_DELAY_MS);
}

function aiTurn() {
  const move = chooseMove(state.board, state.round);
  place(move, AI);
  if (finishIfOver()) return;
  state.locked = false;
  renderBoard();
  setStatus("תורכם");
}

/** בודק אם הסיבוב נגמר ומטפל בתוצאה. מחזיר true אם נגמר. */
function finishIfOver() {
  const result = getResult(state.board);
  if (!result) return false;

  state.locked = true;
  renderBoard(checkWinner(state.board)?.line ?? null);

  if (result === AI) {
    setStatus("המחשב ניצח – הרצף נגמר", "lose");
    state.timer = setTimeout(endStreak, END_DELAY_MS);
    return true;
  }

  if (result === HUMAN) state.wins++;
  else state.draws++;
  const pts = pointsFor(result);
  renderHud();
  const gained = pts === 1 ? "נקודה אחת" : `${pts} נקודות`;
  setStatus(`${result === HUMAN ? "ניצחתם!" : "תיקו!"} קיבלתם ${gained}`, "win");
  els.nextRound.hidden = false;
  els.nextRound.focus({ preventScroll: true });
  return true;
}

els.nextRound.addEventListener("click", () => {
  state.round++;
  startRound();
});

// ---------- סיום ----------
function endStreak() {
  els.finalScore.textContent = String(score());
  els.sumRound.textContent = String(state.round);
  els.sumWins.textContent = String(state.wins);
  els.sumDraws.textContent = String(state.draws);
  els.saveMessage.textContent = "";
  els.saveMessage.className = "save-message";
  showScreen("end");
  els.playAgain.focus({ preventScroll: true });
}

// ---------- מסך פתיחה ----------
function showNicknameError(msg) {
  els.nicknameError.textContent = msg;
  els.nickname.setAttribute("aria-invalid", msg ? "true" : "false");
}

els.nickname.addEventListener("input", () => {
  if (els.nicknameError.textContent) {
    const res = validateNickname(els.nickname.value);
    showNicknameError(res.ok ? "" : res.error);
  }
});

els.form.addEventListener("submit", (e) => {
  e.preventDefault();
  const res = validateNickname(els.nickname.value);
  if (!res.ok) {
    showNicknameError(res.error);
    els.nickname.focus();
    return;
  }
  showNicknameError("");
  state.nickname = res.value;
  els.nickname.value = res.value;
  try { localStorage.setItem(NICK_KEY, res.value); } catch { /* מצב פרטי */ }
  startStreak();
});

els.playAgain.addEventListener("click", startStreak);
els.toStart.addEventListener("click", () => {
  showScreen("start");
  els.nickname.focus({ preventScroll: true });
});

// ---------- אתחול ----------
try {
  const saved = localStorage.getItem(NICK_KEY);
  if (saved) els.nickname.value = saved;
} catch { /* מצב פרטי */ }
showScreen("start");
