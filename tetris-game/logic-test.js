const assert = require("assert");
const {
  BOARD_WIDTH,
  BOARD_HEIGHT,
  createBoard,
  createPiece,
  rotateMatrix,
  isValidPosition,
  mergePiece,
  clearLines,
  getDropInterval,
} = require("./script.js");

function runTests() {
  const board = createBoard();
  assert.strictEqual(board.length, BOARD_HEIGHT);
  assert.strictEqual(board[0].length, BOARD_WIDTH);

  const tPiece = createPiece("T");
  const rotated = rotateMatrix(tPiece.shape);
  assert.deepStrictEqual(rotated, [
    [1, 0],
    [1, 1],
    [1, 0],
  ]);

  assert.strictEqual(isValidPosition(board, tPiece.shape, 3, 0), true);
  assert.strictEqual(isValidPosition(board, tPiece.shape, -1, 0), false);

  const merged = mergePiece(board, { ...tPiece, x: 4, y: 0 });
  assert.strictEqual(merged[0][5], "T");

  const scoringBoard = createBoard();
  scoringBoard[BOARD_HEIGHT - 1] = Array(BOARD_WIDTH).fill("I");
  const result = clearLines(scoringBoard, 0, 0);
  assert.strictEqual(result.linesCleared, 1);
  assert.strictEqual(result.totalLines, 1);
  assert.strictEqual(result.score, 100);
  assert.strictEqual(result.level, 1);
  assert.strictEqual(result.board[0].every((cell) => cell === null), true);

  const faster = getDropInterval(8);
  assert.ok(faster < getDropInterval(1));
  assert.ok(faster >= 90);
}

runTests();
console.log("logic tests passed");
