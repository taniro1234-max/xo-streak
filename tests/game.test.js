import { test } from "node:test";
import assert from "node:assert/strict";
import {
  createBoard, checkWinner, getResult, bestMove, chooseMove,
  aiProbability, pointsFor, validateNickname, emptyCells, HUMAN, AI,
} from "../public/game.js";

const b = (s) => [...s].map((c) => (c === "." ? null : c));

test("detects wins in rows, columns and diagonals", () => {
  assert.deepEqual(checkWinner(b("XXX......")), { winner: "X", line: [0, 1, 2] });
  assert.deepEqual(checkWinner(b("O..O..O..")), { winner: "O", line: [0, 3, 6] });
  assert.deepEqual(checkWinner(b("..X.X.X..")), { winner: "X", line: [2, 4, 6] });
  assert.equal(checkWinner(b("XX.......")), null);
});

test("detects draw and ongoing game", () => {
  assert.equal(getResult(b("XOXXOOOXX")), "draw");
  assert.equal(getResult(createBoard()), null);
  assert.equal(getResult(b("XXXOO....")), "X");
});

test("best move takes a win and blocks a loss", () => {
  assert.equal(bestMove(b("OO.XX....")), 2);       // ניצחון מיידי
  assert.equal(bestMove(b("XX..O....")), 2);       // חסימה
  assert.equal(bestMove(b("X...O...X"), () => 0) % 2, 1); // לא פינה מול שתי פינות נגדיות
});

test("optimal AI never loses against any human strategy", () => {
  let games = 0;
  function play(board) {
    const r = getResult(board);
    if (r) { assert.notEqual(r, HUMAN); games++; return; }
    for (const i of emptyCells(board)) {
      const next = board.slice();
      next[i] = HUMAN;
      if (getResult(next)) { play(next); continue; }
      next[bestMove(next, () => 0)] = AI;
      play(next);
    }
  }
  play(createBoard());
  assert.ok(games > 100);
});

test("AI probability grows 10% per round up to 95%", () => {
  assert.equal(aiProbability(1), 0.5);
  assert.equal(aiProbability(2), 0.6);
  assert.equal(aiProbability(5), 0.9);
  assert.equal(aiProbability(6), 0.95);
  assert.equal(aiProbability(20), 0.95);
});

test("chooseMove uses optimal move when rng is below probability", () => {
  const board = b("XX..O....");
  assert.equal(chooseMove(board, 1, () => 0.1), 2);
  const move = chooseMove(board, 1, () => 0.99);
  assert.ok(emptyCells(board).includes(move));
  assert.equal(chooseMove(b("XOXXOOOXX"), 1), null);
});

test("points per result", () => {
  assert.equal(pointsFor("X"), 3);
  assert.equal(pointsFor("draw"), 1);
  assert.equal(pointsFor("O"), 0);
});

test("nickname validation", () => {
  assert.deepEqual(validateNickname("  דני_12 "), { ok: true, value: "דני_12" });
  assert.equal(validateNickname("Ab-c d").ok, true);
  assert.equal(validateNickname("a").ok, false);
  assert.equal(validateNickname("a".repeat(17)).ok, false);
  assert.equal(validateNickname("a".repeat(16)).ok, true);
  assert.equal(validateNickname("<script>").ok, false);
  assert.equal(validateNickname("hi!").ok, false);
  assert.equal(validateNickname("").ok, false);
});
