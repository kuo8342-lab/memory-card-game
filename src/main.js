import './style.css';

const SYMBOLS = ['🍵', '🌸', '🍊', '🦋', '⛰️', '🎋', '🐢', '🌙'];

const boardEl = document.getElementById('board');
const movesEl = document.getElementById('moves');
const timerEl = document.getElementById('timer');
const matchesEl = document.getElementById('matches');
const winOverlayEl = document.getElementById('win-overlay');
const winSummaryEl = document.getElementById('win-summary');
const restartBtn = document.getElementById('restart-btn');
const winRestartBtn = document.getElementById('win-restart-btn');

let firstCard = null;
let secondCard = null;
let isLocked = false;
let moves = 0;
let matchedPairs = 0;
let elapsedSeconds = 0;
let timerId = null;

function shuffle(items) {
  const arr = [...items];
  for (let i = arr.length - 1; i > 0; i -= 1) {
    const j = Math.floor(Math.random() * (i + 1));
    [arr[i], arr[j]] = [arr[j], arr[i]];
  }
  return arr;
}

function formatTime(totalSeconds) {
  const mins = String(Math.floor(totalSeconds / 60)).padStart(2, '0');
  const secs = String(totalSeconds % 60).padStart(2, '0');
  return `${mins}:${secs}`;
}

function startTimer() {
  if (timerId !== null) return;
  timerId = window.setInterval(() => {
    elapsedSeconds += 1;
    timerEl.textContent = formatTime(elapsedSeconds);
  }, 1000);
}

function stopTimer() {
  if (timerId === null) return;
  window.clearInterval(timerId);
  timerId = null;
}

function updateStats() {
  movesEl.textContent = String(moves);
  timerEl.textContent = formatTime(elapsedSeconds);
  matchesEl.textContent = `${matchedPairs} / ${SYMBOLS.length}`;
}

function resetTurn() {
  firstCard = null;
  secondCard = null;
  isLocked = false;
}

function handleWin() {
  stopTimer();
  winSummaryEl.textContent = `總共花費 ${moves} 步、${formatTime(elapsedSeconds)} 消除全部 16 張牌！`;
  winOverlayEl.hidden = false;
  winRestartBtn.focus();
}

function handleCardClick(card) {
  if (isLocked || card === firstCard || card.classList.contains('is-matched')) {
    return;
  }

  startTimer();
  card.classList.add('is-flipped');
  card.setAttribute('aria-label', `已翻開：${card.dataset.symbol}`);

  if (!firstCard) {
    firstCard = card;
    return;
  }

  secondCard = card;
  isLocked = true;
  moves += 1;
  updateStats();

  const isMatch = firstCard.dataset.symbol === secondCard.dataset.symbol;

  if (isMatch) {
    firstCard.classList.add('is-matched');
    secondCard.classList.add('is-matched');
    firstCard.disabled = true;
    secondCard.disabled = true;
    firstCard.setAttribute('aria-label', `已消除：${firstCard.dataset.symbol}`);
    secondCard.setAttribute('aria-label', `已消除：${secondCard.dataset.symbol}`);
    matchedPairs += 1;
    updateStats();
    resetTurn();

    if (matchedPairs === SYMBOLS.length) {
      window.setTimeout(handleWin, 450);
    }
    return;
  }

  window.setTimeout(() => {
    firstCard.classList.remove('is-flipped');
    secondCard.classList.remove('is-flipped');
    firstCard.setAttribute('aria-label', '未翻開的牌');
    secondCard.setAttribute('aria-label', '未翻開的牌');
    resetTurn();
  }, 650);
}

function createCardElement(symbol, index) {
  const button = document.createElement('button');
  button.type = 'button';
  button.className = 'card';
  button.dataset.symbol = symbol;
  button.dataset.index = String(index);
  button.setAttribute('role', 'gridcell');
  button.setAttribute('aria-label', '未翻開的牌');

  button.innerHTML = `
    <span class="card-inner">
      <span class="card-face card-front" aria-hidden="true">?</span>
      <span class="card-face card-back" aria-hidden="true">${symbol}</span>
    </span>
  `;

  button.addEventListener('click', () => handleCardClick(button));
  return button;
}

function initGame() {
  stopTimer();
  resetTurn();
  moves = 0;
  matchedPairs = 0;
  elapsedSeconds = 0;
  winOverlayEl.hidden = true;
  updateStats();

  const deck = shuffle([...SYMBOLS, ...SYMBOLS]);
  boardEl.innerHTML = '';
  deck.forEach((symbol, index) => {
    boardEl.appendChild(createCardElement(symbol, index));
  });
}

restartBtn.addEventListener('click', initGame);
winRestartBtn.addEventListener('click', initGame);

initGame();
