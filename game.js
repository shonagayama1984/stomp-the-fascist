// ===== 画像・ゲーム設定 =====
const MOLES = [
  { type: "red",    image: "images/mole_red.svg" },
  { type: "yellow", image: "images/mole_yellow.svg" },
  { type: "blue",   image: "images/mole_blue.svg" },
  { type: "black",  image: "images/mole_black.svg" }
];

const GRID_SIZE = 25;
const APPEAR_MS = 700; // モグラが次のマスへ移動する間隔
// =============================

const board = document.querySelector("#board");
const scoreEl = document.querySelector("#score");
const messageEl = document.querySelector("#message");
const startButton = document.querySelector("#start");

let score = 0;
let running = false;
let activeCell = null;
let activeMole = null;
let moveTimer = null;

for (let i = 0; i < GRID_SIZE; i++) {
  const cell = document.createElement("button");
  cell.type = "button";
  cell.className = "cell";
  cell.setAttribute("aria-label", `マス ${i + 1}`);

  const img = document.createElement("img");
  img.className = "mole";
  img.alt = "モグラ";
  cell.appendChild(img);

  const shoe = document.createElement("img");
  shoe.className = "stomp-shoe";
  shoe.src = "images/shoe_cursor.svg";
  shoe.alt = "";
  cell.appendChild(shoe);

  cell.addEventListener("pointerdown", () => playStompEffect(cell));
  cell.addEventListener("click", () => hitCell(cell));
  board.appendChild(cell);
}

const cells = [...document.querySelectorAll(".cell")];
function playStompEffect(cell) {
  if (!running) return;

  // PC/スマホ共通：クリック／タップしたマスへ靴を落とす。
  cell.classList.remove("stomping");
  void cell.offsetWidth;
  cell.classList.add("stomping");
  setTimeout(() => cell.classList.remove("stomping"), 260);
}

function clearMole() {
  if (activeCell) {
    activeCell.classList.remove("active");
    activeCell.querySelector(".mole").removeAttribute("src");
  }
  activeCell = null;
  activeMole = null;
}

function showRandomMole() {
  if (!running) return;

  clearMole();

  const cell = cells[Math.floor(Math.random() * cells.length)];
  const mole = MOLES[Math.floor(Math.random() * MOLES.length)];

  activeCell = cell;
  activeMole = mole;

  const img = cell.querySelector(".mole");
  img.src = mole.image;
  img.alt = `${mole.type} mole`;
  cell.classList.add("active");

  moveTimer = setTimeout(showRandomMole, APPEAR_MS);
}

function hitCell(cell) {
  if (!running || cell !== activeCell || !activeMole) return;

  if (activeMole.type === "black") {
    // 踏みつけエフェクトが完了してからゲームオーバーのポップアップを出す。
    // その間に別のモグラへ切り替わったり、追加タップされたりしないよう先に停止する。
    running = false;
    clearTimeout(moveTimer);

    const stompDuration = 280;
    setTimeout(() => endGame(true), stompDuration);
    return;
  }

  score += 1;
  scoreEl.textContent = score;

  clearTimeout(moveTimer);
  clearMole();
  showRandomMole();
}

function startGame() {
  clearTimeout(moveTimer);
  clearMole();

  score = 0;
  running = true;

  scoreEl.textContent = score;
  messageEl.textContent = "ちょんまげは踏まないで！";
  startButton.disabled = true;

  showRandomMole();


}

function endGame(hitBlack) {
  running = false;
  clearTimeout(moveTimer);
  clearMole();

  messageEl.textContent = `GAME OVER　スコア: ${score}`;

  startButton.disabled = false;
  startButton.textContent = "もう一度";
  if (hitBlack) {
    document.querySelector("#popup-score").textContent = score;
    document.querySelector("#gameover-popup").showModal();
  }
}

startButton.addEventListener("click", startGame);
