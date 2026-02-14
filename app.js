const BOARD_SIZE = 15;
const PADDING = 30;

const canvas = document.getElementById("board");
const ctx = canvas.getContext("2d");
const statusText = document.getElementById("status");
const restartBtn = document.getElementById("restart");

let board = createBoard();
let currentPlayer = 1; // 1: black, 2: white
let gameOver = false;

function createBoard() {
  return Array.from({ length: BOARD_SIZE }, () => Array(BOARD_SIZE).fill(0));
}

function getCellSize() {
  return (canvas.width - 2 * PADDING) / (BOARD_SIZE - 1);
}

function drawBoard() {
  const cell = getCellSize();
  ctx.clearRect(0, 0, canvas.width, canvas.height);

  for (let i = 0; i < BOARD_SIZE; i += 1) {
    const offset = PADDING + i * cell;

    ctx.beginPath();
    ctx.moveTo(PADDING, offset);
    ctx.lineTo(canvas.width - PADDING, offset);
    ctx.strokeStyle = "#5f4a33";
    ctx.lineWidth = 1;
    ctx.stroke();

    ctx.beginPath();
    ctx.moveTo(offset, PADDING);
    ctx.lineTo(offset, canvas.height - PADDING);
    ctx.stroke();
  }

  drawPieces();
}

function drawPieces() {
  const cell = getCellSize();
  const radius = cell * 0.42;

  for (let r = 0; r < BOARD_SIZE; r += 1) {
    for (let c = 0; c < BOARD_SIZE; c += 1) {
      if (board[r][c] === 0) continue;

      const x = PADDING + c * cell;
      const y = PADDING + r * cell;

      ctx.beginPath();
      ctx.arc(x, y, radius, 0, Math.PI * 2);

      if (board[r][c] === 1) {
        const grad = ctx.createRadialGradient(x - 5, y - 5, 2, x, y, radius);
        grad.addColorStop(0, "#4a4a4a");
        grad.addColorStop(1, "#0a0a0a");
        ctx.fillStyle = grad;
      } else {
        const grad = ctx.createRadialGradient(x - 5, y - 5, 2, x, y, radius);
        grad.addColorStop(0, "#ffffff");
        grad.addColorStop(1, "#d5d5d5");
        ctx.fillStyle = grad;
      }

      ctx.fill();
    }
  }
}

function toBoardPosition(clientX, clientY) {
  const rect = canvas.getBoundingClientRect();
  const scaleX = canvas.width / rect.width;
  const scaleY = canvas.height / rect.height;
  const x = (clientX - rect.left) * scaleX;
  const y = (clientY - rect.top) * scaleY;

  const cell = getCellSize();
  const col = Math.round((x - PADDING) / cell);
  const row = Math.round((y - PADDING) / cell);

  if (row < 0 || row >= BOARD_SIZE || col < 0 || col >= BOARD_SIZE) {
    return null;
  }

  const px = PADDING + col * cell;
  const py = PADDING + row * cell;
  const distance = Math.hypot(x - px, y - py);

  if (distance > cell * 0.45) {
    return null;
  }

  return { row, col };
}

function countInDirection(row, col, dr, dc, player) {
  let count = 0;
  let r = row + dr;
  let c = col + dc;

  while (r >= 0 && r < BOARD_SIZE && c >= 0 && c < BOARD_SIZE && board[r][c] === player) {
    count += 1;
    r += dr;
    c += dc;
  }

  return count;
}

function isWinningMove(row, col, player) {
  const directions = [
    [0, 1],
    [1, 0],
    [1, 1],
    [1, -1],
  ];

  return directions.some(([dr, dc]) => {
    const total = 1 + countInDirection(row, col, dr, dc, player) + countInDirection(row, col, -dr, -dc, player);
    return total >= 5;
  });
}

function isBoardFull() {
  return board.every((row) => row.every((cell) => cell !== 0));
}

function updateStatus() {
  if (gameOver) return;
  statusText.textContent = currentPlayer === 1 ? "轮到黑棋" : "轮到白棋";
}

function handleMove(clientX, clientY) {
  if (gameOver) return;

  const pos = toBoardPosition(clientX, clientY);
  if (!pos) return;

  if (board[pos.row][pos.col] !== 0) {
    statusText.textContent = "该位置已有棋子，请重选";
    return;
  }

  board[pos.row][pos.col] = currentPlayer;
  drawBoard();

  if (isWinningMove(pos.row, pos.col, currentPlayer)) {
    gameOver = true;
    statusText.textContent = currentPlayer === 1 ? "黑棋获胜" : "白棋获胜";
    return;
  }

  if (isBoardFull()) {
    gameOver = true;
    statusText.textContent = "平局";
    return;
  }

  currentPlayer = currentPlayer === 1 ? 2 : 1;
  updateStatus();
}

canvas.addEventListener("click", (event) => {
  handleMove(event.clientX, event.clientY);
});

canvas.addEventListener("touchstart", (event) => {
  const touch = event.changedTouches[0];
  if (!touch) return;
  handleMove(touch.clientX, touch.clientY);
  event.preventDefault();
}, { passive: false });

restartBtn.addEventListener("click", () => {
  board = createBoard();
  currentPlayer = 1;
  gameOver = false;
  statusText.textContent = "黑棋先手";
  drawBoard();
});

drawBoard();
