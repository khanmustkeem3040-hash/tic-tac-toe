const boxes = document.querySelectorAll(".box");
const resetBtn = document.querySelector("#reset-btn");
const resetScoreBtn = document.querySelector("#reset-score-btn");
const newGameBtn = document.querySelector("#new-btn");
const msgContainer = document.querySelector(".msg-container");
const msg = document.querySelector("#msg");
const turnIndicator = document.querySelector("#turn-indicator");

const modePvpBtn = document.querySelector("#mode-pvp");
const modeAiBtn = document.querySelector("#mode-ai");

const labelOEl = document.querySelector("#label-o");
const labelXEl = document.querySelector("#label-x");
const scoreOEl = document.querySelector("#score-o");
const scoreXEl = document.querySelector("#score-x");
const scoreDrawEl = document.querySelector("#score-draw");

const HUMAN = "O";
const AI = "X";

let gameMode = "pvp"; // "pvp" | "ai"
let board = Array(9).fill("");
let turnO = true;
let gameOver = false;
let isAiThinking = false;
let scores = { O: 0, X: 0, draw: 0 };

const winPatterns = [
  [0, 1, 2],
  [3, 4, 5],
  [6, 7, 8],
  [0, 3, 6],
  [1, 4, 7],
  [2, 5, 8],
  [0, 4, 8],
  [2, 4, 6],
];

const updateLabels = () => {
  if (gameMode === "ai") {
    labelOEl.innerText = "You (O)";
    labelXEl.innerText = "AI (X)";
  } else {
    labelOEl.innerText = "Player O";
    labelXEl.innerText = "Player X";
  }
};

const updateTurnText = () => {
  if (gameOver) return;
  if (gameMode === "ai") {
    turnIndicator.innerText = turnO ? "Turn: Your (O)" : "Turn: AI (X)...";
  } else {
    turnIndicator.innerText = `Turn: ${turnO ? "O" : "X"}`;
  }
};

const updateScoreUI = () => {
  scoreOEl.innerText = scores.O;
  scoreXEl.innerText = scores.X;
  scoreDrawEl.innerText = scores.draw;
};

const getWinnerInfo = (state) => {
  for (const pattern of winPatterns) {
    const [a, b, c] = pattern;
    if (state[a] && state[a] === state[b] && state[b] === state[c]) {
      return { winner: state[a], pattern };
    }
  }
  if (state.every((cell) => cell !== "")) {
    return { winner: "draw", pattern: null };
  }
  return null;
};

const renderBoard = () => {
  boxes.forEach((box, idx) => {
    const val = board[idx];
    box.innerText = val;
    box.classList.remove("o-mark", "x-mark", "win-box");
    if (val === "O") box.classList.add("o-mark");
    if (val === "X") box.classList.add("x-mark");
    box.disabled = gameOver || isAiThinking || val !== "";
  });
};

const highlightWinner = (pattern) => {
  if (!pattern) return;
  pattern.forEach((idx) => {
    boxes[idx].classList.add("win-box");
  });
};

const finishRound = (result) => {
  gameOver = true;
  isAiThinking = false;
  renderBoard();

  if (result.winner === "draw") {
    scores.draw += 1;
    updateScoreUI();
    setTimeout(() => {
      msg.innerText = "Game ended in a Draw!";
      msgContainer.classList.remove("hide");
    }, 350);
    return;
  }

  highlightWinner(result.pattern);
  scores[result.winner] += 1;
  updateScoreUI();

  const winnerText =
    gameMode === "ai"
      ? result.winner === HUMAN
        ? "You Win!"
        : "AI Wins!"
      : `Winner: Player ${result.winner}`;

  setTimeout(() => {
    msg.innerText = winnerText;
    msgContainer.classList.remove("hide");
  }, 500);
};

const minimax = (state, depth, isMaximizing) => {
  const result = getWinnerInfo(state);
  if (result) {
    if (result.winner === AI) return 10 - depth;
    if (result.winner === HUMAN) return depth - 10;
    return 0;
  }

  if (isMaximizing) {
    let bestScore = -Infinity;
    for (let i = 0; i < 9; i++) {
      if (state[i] === "") {
        state[i] = AI;
        const score = minimax(state, depth + 1, false);
        state[i] = "";
        bestScore = Math.max(bestScore, score);
      }
    }
    return bestScore;
  } else {
    let bestScore = Infinity;
    for (let i = 0; i < 9; i++) {
      if (state[i] === "") {
        state[i] = HUMAN;
        const score = minimax(state, depth + 1, true);
        state[i] = "";
        bestScore = Math.min(bestScore, score);
      }
    }
    return bestScore;
  }
};

const getBestAiMove = () => {
  // Pehli move par center ya corner thoda fast pick karne ke liye
  if (board.every((cell) => cell === "")) return 4;

  let bestScore = -Infinity;
  let bestMove = -1;

  for (let i = 0; i < 9; i++) {
    if (board[i] === "") {
      board[i] = AI;
      const score = minimax(board, 0, false);
      board[i] = "";
      if (score > bestScore) {
        bestScore = score;
        bestMove = i;
      }
    }
  }
  return bestMove;
};

const makeMove = (idx, player) => {
  if (gameOver || board[idx] !== "") return;

  board[idx] = player;
  turnO = player === "X";
  renderBoard();

  const result = getWinnerInfo(board);
  if (result) {
    finishRound(result);
    return;
  }

  updateTurnText();

  if (gameMode === "ai" && player === HUMAN) {
    isAiThinking = true;
    renderBoard();
    updateTurnText();

    setTimeout(() => {
      if (gameOver) return;
      const aiIdx = getBestAiMove();
      isAiThinking = false;
      if (aiIdx !== -1) {
        makeMove(aiIdx, AI);
      }
    }, 280);
  }
};

const resetBoard = () => {
  board = Array(9).fill("");
  turnO = true;
  gameOver = false;
  isAiThinking = false;
  msgContainer.classList.add("hide");
  renderBoard();
  updateTurnText();
};

const resetAllScores = () => {
  scores = { O: 0, X: 0, draw: 0 };
  updateScoreUI();
  resetBoard();
};

const setMode = (mode) => {
  if (gameMode === mode) return;
  gameMode = mode;
  modePvpBtn.classList.toggle("active", mode === "pvp");
  modeAiBtn.classList.toggle("active", mode === "ai");
  scores = { O: 0, X: 0, draw: 0 };
  updateLabels();
  updateScoreUI();
  resetBoard();
};

boxes.forEach((box, idx) => {
  box.addEventListener("click", () => {
    if (isAiThinking || gameOver) return;
    if (gameMode === "ai" && !turnO) return;
    const player = turnO ? "O" : "X";
    makeMove(idx, player);
  });
});

modePvpBtn.addEventListener("click", () => setMode("pvp"));
modeAiBtn.addEventListener("click", () => setMode("ai"));
newGameBtn.addEventListener("click", resetBoard);
resetBtn.addEventListener("click", resetBoard);
resetScoreBtn.addEventListener("click", resetAllScores);

updateLabels();
updateScoreUI();
resetBoard();