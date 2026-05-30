(function (root, factory) {
  if (typeof module === "object" && module.exports) {
    module.exports = factory(false);
  } else {
    root.TetrisCore = factory(true);
  }
})(typeof globalThis !== "undefined" ? globalThis : this, function (runBrowser) {
  "use strict";

  const BOARD_WIDTH = 10;
  const BOARD_HEIGHT = 20;
  const CELL_SIZE = 30;
  const LEVEL_LINES = 10;
  const BASE_DROP_INTERVAL = 820;
  const MIN_DROP_INTERVAL = 90;
  const COLORS = {
    I: "#35d9ff",
    J: "#4a7cff",
    L: "#ffae42",
    O: "#ffd84d",
    S: "#58f0a7",
    T: "#b56cff",
    Z: "#ff6b8a",
  };
  const SHAPES = {
    I: [[1, 1, 1, 1]],
    J: [
      [1, 0, 0],
      [1, 1, 1],
    ],
    L: [
      [0, 0, 1],
      [1, 1, 1],
    ],
    O: [
      [1, 1],
      [1, 1],
    ],
    S: [
      [0, 1, 1],
      [1, 1, 0],
    ],
    T: [
      [0, 1, 0],
      [1, 1, 1],
    ],
    Z: [
      [1, 1, 0],
      [0, 1, 1],
    ],
  };
  const SCORE_TABLE = [0, 100, 300, 500, 800];

  function cloneMatrix(matrix) {
    return matrix.map((row) => row.slice());
  }

  // 创建空棋盘。
  function createBoard() {
    return Array.from({ length: BOARD_HEIGHT }, () => Array(BOARD_WIDTH).fill(null));
  }

  // 创建指定或随机类型的方块。
  function createPiece(type) {
    const keys = Object.keys(SHAPES);
    const pieceType = type || keys[Math.floor(Math.random() * keys.length)];
    const shape = cloneMatrix(SHAPES[pieceType]);
    return {
      type: pieceType,
      shape,
      x: Math.floor((BOARD_WIDTH - shape[0].length) / 2),
      y: -1,
    };
  }

  // 顺时针旋转矩阵。
  function rotateMatrix(matrix) {
    return matrix[0].map((_, col) => matrix.map((row) => row[col]).reverse());
  }

  // 判断方块在目标位置是否合法。
  function isValidPosition(board, shape, offsetX, offsetY) {
    for (let y = 0; y < shape.length; y += 1) {
      for (let x = 0; x < shape[y].length; x += 1) {
        if (!shape[y][x]) continue;
        const boardX = offsetX + x;
        const boardY = offsetY + y;
        if (boardX < 0 || boardX >= BOARD_WIDTH || boardY >= BOARD_HEIGHT) return false;
        if (boardY >= 0 && board[boardY][boardX]) return false;
      }
    }
    return true;
  }

  // 将当前方块合并到棋盘，返回新棋盘。
  function mergePiece(board, piece) {
    const nextBoard = board.map((row) => row.slice());
    piece.shape.forEach((row, y) => {
      row.forEach((value, x) => {
        if (!value) return;
        const boardY = piece.y + y;
        const boardX = piece.x + x;
        if (boardY >= 0 && boardY < BOARD_HEIGHT) {
          nextBoard[boardY][boardX] = piece.type;
        }
      });
    });
    return nextBoard;
  }

  // 清除满行并计算分数、等级。
  function clearLines(board, previousScore, previousLines) {
    const remaining = board.filter((row) => row.some((cell) => !cell));
    const linesCleared = BOARD_HEIGHT - remaining.length;
    while (remaining.length < BOARD_HEIGHT) {
      remaining.unshift(Array(BOARD_WIDTH).fill(null));
    }
    const totalLines = previousLines + linesCleared;
    const level = Math.floor(totalLines / LEVEL_LINES) + 1;
    const score = previousScore + SCORE_TABLE[linesCleared] * level;
    return { board: remaining, linesCleared, totalLines, level, score };
  }

  function getDropInterval(level) {
    return Math.max(MIN_DROP_INTERVAL, BASE_DROP_INTERVAL - (level - 1) * 68);
  }

  const api = {
    BOARD_WIDTH,
    BOARD_HEIGHT,
    CELL_SIZE,
    COLORS,
    createBoard,
    createPiece,
    rotateMatrix,
    isValidPosition,
    mergePiece,
    clearLines,
    getDropInterval,
  };

  if (!runBrowser || typeof document === "undefined") {
    return api;
  }

  const canvas = document.getElementById("board");
  const ctx = canvas.getContext("2d");
  const nextCanvas = document.getElementById("next");
  const nextCtx = nextCanvas.getContext("2d");
  const scoreEl = document.getElementById("score");
  const levelEl = document.getElementById("level");
  const linesEl = document.getElementById("lines");
  const bestScoreEl = document.getElementById("bestScore");
  const overlay = document.getElementById("messageOverlay");
  const messageTitle = document.getElementById("messageTitle");
  const messageText = document.getElementById("messageText");
  const overlayAction = document.getElementById("overlayAction");
  const startPauseBtn = document.getElementById("startPauseBtn");
  const restartBtn = document.getElementById("restartBtn");
  const soundBtn = document.getElementById("soundBtn");

  let board = createBoard();
  let current = createPiece();
  let next = createPiece();
  let score = 0;
  let level = 1;
  let lines = 0;
  let bestScore = Number(localStorage.getItem("tetrisBestScore") || 0);
  let running = false;
  let paused = false;
  let gameOver = false;
  let dropCounter = 0;
  let lastTime = 0;
  let soundEnabled = false;
  let audioContext = null;

  bestScoreEl.textContent = bestScore;

  // 根据容器尺寸同步高清 canvas。
  function resizeCanvas() {
    const rect = canvas.getBoundingClientRect();
    const dpr = window.devicePixelRatio || 1;
    canvas.width = Math.round(rect.width * dpr);
    canvas.height = Math.round(rect.height * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    draw();
  }

  function vibrate(pattern) {
    if (navigator.vibrate) navigator.vibrate(pattern);
  }

  function playTone(freq, duration) {
    if (!soundEnabled) return;
    const AudioCtor = window.AudioContext || window.webkitAudioContext;
    if (!AudioCtor) return;
    audioContext = audioContext || new AudioCtor();
    const oscillator = audioContext.createOscillator();
    const gain = audioContext.createGain();
    oscillator.frequency.value = freq;
    oscillator.type = "triangle";
    gain.gain.setValueAtTime(0.04, audioContext.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.001, audioContext.currentTime + duration);
    oscillator.connect(gain);
    gain.connect(audioContext.destination);
    oscillator.start();
    oscillator.stop(audioContext.currentTime + duration);
  }

  function updateHud() {
    scoreEl.textContent = score;
    levelEl.textContent = level;
    linesEl.textContent = lines;
    bestScoreEl.textContent = bestScore;
    startPauseBtn.textContent = running && !paused ? "暂停" : "开始";
    document.body.classList.toggle("is-playing", running && !paused);
  }

  function showOverlay(title, text, actionText) {
    messageTitle.textContent = title;
    messageText.textContent = text;
    overlayAction.textContent = actionText;
    overlay.classList.add("is-visible");
  }

  function hideOverlay() {
    overlay.classList.remove("is-visible");
  }

  function drawCell(context, x, y, size, type, alpha) {
    const color = COLORS[type] || "#ffffff";
    context.globalAlpha = alpha;
    context.fillStyle = color;
    context.fillRect(x, y, size, size);
    context.fillStyle = "rgba(255,255,255,0.16)";
    context.fillRect(x + 2, y + 2, size - 4, Math.max(2, size * 0.18));
    context.strokeStyle = "rgba(2,8,16,0.55)";
    context.lineWidth = 1;
    context.strokeRect(x + 0.5, y + 0.5, size - 1, size - 1);
    context.globalAlpha = 1;
  }

  function drawBoardGrid(cell) {
    ctx.fillStyle = "#07101c";
    ctx.fillRect(0, 0, cell * BOARD_WIDTH, cell * BOARD_HEIGHT);
    ctx.strokeStyle = "rgba(130, 174, 220, 0.12)";
    ctx.lineWidth = 1;
    for (let x = 0; x <= BOARD_WIDTH; x += 1) {
      ctx.beginPath();
      ctx.moveTo(x * cell + 0.5, 0);
      ctx.lineTo(x * cell + 0.5, cell * BOARD_HEIGHT);
      ctx.stroke();
    }
    for (let y = 0; y <= BOARD_HEIGHT; y += 1) {
      ctx.beginPath();
      ctx.moveTo(0, y * cell + 0.5);
      ctx.lineTo(cell * BOARD_WIDTH, y * cell + 0.5);
      ctx.stroke();
    }
  }

  function getGhostPiece() {
    const ghost = { ...current, shape: current.shape };
    while (isValidPosition(board, ghost.shape, ghost.x, ghost.y + 1)) {
      ghost.y += 1;
    }
    return ghost;
  }

  function drawPiece(piece, alpha) {
    const cell = canvas.getBoundingClientRect().width / BOARD_WIDTH;
    piece.shape.forEach((row, y) => {
      row.forEach((value, x) => {
        if (!value) return;
        const drawY = piece.y + y;
        if (drawY >= 0) drawCell(ctx, (piece.x + x) * cell, drawY * cell, cell, piece.type, alpha);
      });
    });
  }

  // 绘制主棋盘和落地阴影。
  function draw() {
    if (!ctx) return;
    const cell = canvas.getBoundingClientRect().width / BOARD_WIDTH || CELL_SIZE;
    drawBoardGrid(cell);
    board.forEach((row, y) => {
      row.forEach((type, x) => {
        if (type) drawCell(ctx, x * cell, y * cell, cell, type, 1);
      });
    });
    if (!gameOver) {
      drawPiece(getGhostPiece(), 0.24);
      drawPiece(current, 1);
    }
  }

  // 绘制下一个方块预览。
  function drawNext() {
    const dpr = window.devicePixelRatio || 1;
    const rect = nextCanvas.getBoundingClientRect();
    nextCanvas.width = Math.round(rect.width * dpr);
    nextCanvas.height = Math.round(rect.width * dpr);
    nextCtx.setTransform(dpr, 0, 0, dpr, 0, 0);
    nextCtx.clearRect(0, 0, rect.width, rect.width);
    nextCtx.fillStyle = "rgba(7, 16, 28, 0.9)";
    nextCtx.fillRect(0, 0, rect.width, rect.width);
    const shape = next.shape;
    const size = Math.min(rect.width / 5, 22);
    const offsetX = (rect.width - shape[0].length * size) / 2;
    const offsetY = (rect.width - shape.length * size) / 2;
    shape.forEach((row, y) => {
      row.forEach((value, x) => {
        if (value) drawCell(nextCtx, offsetX + x * size, offsetY + y * size, size, next.type, 1);
      });
    });
  }

  // 生成新方块并检测游戏结束。
  function spawnPiece() {
    current = next;
    next = createPiece();
    if (!isValidPosition(board, current.shape, current.x, current.y)) {
      endGame();
    }
    drawNext();
  }

  function persistBestScore() {
    if (score > bestScore) {
      bestScore = score;
      localStorage.setItem("tetrisBestScore", String(bestScore));
    }
  }

  // 固定当前方块，处理消行和新方块。
  function lockPiece() {
    board = mergePiece(board, current);
    const cleared = clearLines(board, score, lines);
    board = cleared.board;
    score = cleared.score;
    lines = cleared.totalLines;
    level = cleared.level;
    if (cleared.linesCleared > 0) {
      vibrate(35);
      playTone(680, 0.08);
    } else {
      vibrate(12);
      playTone(240, 0.05);
    }
    persistBestScore();
    spawnPiece();
    updateHud();
  }

  function move(dx) {
    if (!canAct()) return;
    if (isValidPosition(board, current.shape, current.x + dx, current.y)) {
      current.x += dx;
      draw();
    }
  }

  // 尝试旋转，并做简单贴墙修正。
  function rotate() {
    if (!canAct()) return;
    const rotated = rotateMatrix(current.shape);
    const kicks = [0, -1, 1, -2, 2];
    for (const kick of kicks) {
      if (isValidPosition(board, rotated, current.x + kick, current.y)) {
        current.shape = rotated;
        current.x += kick;
        playTone(420, 0.04);
        draw();
        return;
      }
    }
  }

  function softDrop() {
    if (!canAct()) return;
    if (isValidPosition(board, current.shape, current.x, current.y + 1)) {
      current.y += 1;
      score += 1;
      updateHud();
    } else {
      lockPiece();
    }
    dropCounter = 0;
    draw();
  }

  function hardDrop() {
    if (!canAct()) return;
    let distance = 0;
    while (isValidPosition(board, current.shape, current.x, current.y + 1)) {
      current.y += 1;
      distance += 1;
    }
    score += distance * 2;
    lockPiece();
    draw();
  }

  function canAct() {
    return running && !paused && !gameOver;
  }

  function startGame() {
    if (gameOver) {
      resetGame();
    }
    running = true;
    paused = false;
    hideOverlay();
    updateHud();
    requestAnimationFrame(gameLoop);
  }

  function togglePause() {
    if (gameOver) {
      resetGame();
      startGame();
      return;
    }
    if (!running) {
      startGame();
      return;
    }
    paused = !paused;
    if (paused) {
      showOverlay("已暂停", "点击继续，或按 P 返回游戏。", "继续游戏");
    } else {
      hideOverlay();
      lastTime = performance.now();
      requestAnimationFrame(gameLoop);
    }
    updateHud();
  }

  function resetGame() {
    board = createBoard();
    current = createPiece();
    next = createPiece();
    score = 0;
    level = 1;
    lines = 0;
    running = false;
    paused = false;
    gameOver = false;
    dropCounter = 0;
    lastTime = 0;
    showOverlay("准备开始", "手机点击开始，电脑可用方向键、空格、P、R 操作。", "开始游戏");
    updateHud();
    drawNext();
    draw();
  }

  function endGame() {
    running = false;
    paused = false;
    gameOver = true;
    persistBestScore();
    updateHud();
    showOverlay("游戏结束", `本局得分 ${score}，已消除 ${lines} 行。`, "重新开始");
    playTone(120, 0.16);
  }

  // 主循环按等级动态控制下落速度。
  function gameLoop(time) {
    if (!running || paused || gameOver) return;
    const delta = time - lastTime;
    lastTime = time;
    dropCounter += delta;
    if (dropCounter > getDropInterval(level)) {
      softDrop();
    }
    draw();
    requestAnimationFrame(gameLoop);
  }

  function handleAction(action) {
    const actions = {
      left: () => move(-1),
      right: () => move(1),
      rotate,
      down: softDrop,
      drop: hardDrop,
    };
    if (actions[action]) actions[action]();
  }

  document.querySelectorAll("[data-action]").forEach((button) => {
    button.addEventListener(
      "pointerdown",
      (event) => {
        event.preventDefault();
        handleAction(button.dataset.action);
      },
      { passive: false },
    );
  });

  document.addEventListener("keydown", (event) => {
    const keyMap = {
      ArrowLeft: "left",
      ArrowRight: "right",
      ArrowUp: "rotate",
      ArrowDown: "down",
      " ": "drop",
    };
    if (keyMap[event.key]) {
      event.preventDefault();
      handleAction(keyMap[event.key]);
    } else if (event.key.toLowerCase() === "p") {
      event.preventDefault();
      togglePause();
    } else if (event.key.toLowerCase() === "r") {
      event.preventDefault();
      resetGame();
      startGame();
    }
  });

  document.addEventListener(
    "touchmove",
    (event) => {
      if (running && !paused) event.preventDefault();
    },
    { passive: false },
  );

  startPauseBtn.addEventListener("click", togglePause);
  restartBtn.addEventListener("click", () => {
    resetGame();
    startGame();
  });
  overlayAction.addEventListener("click", () => {
    if (gameOver) resetGame();
    startGame();
  });
  soundBtn.addEventListener("click", () => {
    soundEnabled = !soundEnabled;
    soundBtn.classList.toggle("is-off", !soundEnabled);
    soundBtn.setAttribute("aria-label", soundEnabled ? "关闭音效" : "开启音效");
    if (soundEnabled) playTone(520, 0.08);
  });

  window.addEventListener("resize", resizeCanvas);
  resetGame();
  resizeCanvas();

  return api;
});
