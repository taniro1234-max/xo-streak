// לוגיקת המשחק הטהורה – בלי DOM ובלי Firebase.

export const HUMAN = "X";
export const AI = "O";
export const POINTS_WIN = 3;
export const POINTS_DRAW = 1;

export const LINES = [
  [0, 1, 2], [3, 4, 5], [6, 7, 8], // שורות
  [0, 3, 6], [1, 4, 7], [2, 5, 8], // טורים
  [0, 4, 8], [2, 4, 6],            // אלכסונים
];

export function createBoard() {
  return Array(9).fill(null);
}

export function emptyCells(board) {
  const cells = [];
  board.forEach((v, i) => { if (v === null) cells.push(i); });
  return cells;
}

/** מחזיר { winner, line } או null. */
export function checkWinner(board) {
  for (const line of LINES) {
    const [a, b, c] = line;
    if (board[a] && board[a] === board[b] && board[a] === board[c]) {
      return { winner: board[a], line };
    }
  }
  return null;
}

/** "X" | "O" | "draw" | null (המשחק נמשך). */
export function getResult(board) {
  const win = checkWinner(board);
  if (win) return win.winner;
  return emptyCells(board).length === 0 ? "draw" : null;
}

function minimax(board, player, depth) {
  const result = getResult(board);
  if (result === AI) return 10 - depth;
  if (result === HUMAN) return depth - 10;
  if (result === "draw") return 0;

  let best = player === AI ? -Infinity : Infinity;
  for (const i of emptyCells(board)) {
    board[i] = player;
    const score = minimax(board, player === AI ? HUMAN : AI, depth + 1);
    board[i] = null;
    best = player === AI ? Math.max(best, score) : Math.min(best, score);
  }
  return best;
}

/** המהלך האופטימלי למחשב (O). בין מהלכים שקולים בוחר אקראית. */
export function bestMove(board, rng = Math.random) {
  const copy = board.slice();
  let bestScore = -Infinity;
  let candidates = [];
  for (const i of emptyCells(copy)) {
    copy[i] = AI;
    const score = minimax(copy, HUMAN, 1);
    copy[i] = null;
    if (score > bestScore) {
      bestScore = score;
      candidates = [i];
    } else if (score === bestScore) {
      candidates.push(i);
    }
  }
  return candidates[Math.floor(rng() * candidates.length)];
}

export function randomMove(board, rng = Math.random) {
  const cells = emptyCells(board);
  return cells[Math.floor(rng() * cells.length)];
}

/** ההסתברות למהלך אופטימלי בסיבוב הנתון: 50% בסיבוב 1, +10% לכל סיבוב, עד 95%. */
export function aiProbability(round) {
  const p = 0.5 + 0.1 * (round - 1);
  return Math.min(Math.round(p * 100) / 100, 0.95);
}

export function chooseMove(board, round, rng = Math.random) {
  if (emptyCells(board).length === 0) return null;
  return rng() < aiProbability(round) ? bestMove(board, rng) : randomMove(board, rng);
}

export function pointsFor(result) {
  if (result === HUMAN) return POINTS_WIN;
  if (result === "draw") return POINTS_DRAW;
  return 0;
}

export const NICKNAME_MIN = 2;
export const NICKNAME_MAX = 16;
const NICKNAME_PATTERN = /^[\p{L}\p{N} _-]+$/u;

/** בדיקת כינוי: מחזיר { ok: true, value } או { ok: false, error }. */
export function validateNickname(raw) {
  const value = String(raw ?? "").trim().replace(/\s+/g, " ");
  const length = [...value].length;
  if (length < NICKNAME_MIN) {
    return { ok: false, error: `הכינוי צריך להכיל לפחות ${NICKNAME_MIN} תווים` };
  }
  if (length > NICKNAME_MAX) {
    return { ok: false, error: `הכינוי יכול להכיל עד ${NICKNAME_MAX} תווים` };
  }
  if (!NICKNAME_PATTERN.test(value)) {
    return { ok: false, error: "מותר להשתמש רק באותיות, ספרות, רווח, קו תחתון (_) ומקף (-)" };
  }
  return { ok: true, value };
}
