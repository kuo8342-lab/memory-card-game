import './style.css';

/* ==========================================================================
   1. Interactive Origin Map (台灣茶山產地地圖)
   ========================================================================== */

const originData = {
  shanlinxi: {
    name: '南投・杉林溪茶區',
    coords: '23.64°N, 120.79°E　竹山鎮大鞍與龍鳳峽坡地',
    story:
      '背靠杉林與孟宗竹海，夏季午後雲霧迅速攀升，遮蔽強光使茶葉維持嫩綠柔軟，同時減緩兒茶素累積。這讓茶湯天生保有清冽的竹葉與蘭花氣息，喝來不澀不刮胃。',
    elevation: '1,600 公尺',
    mist: '約 5–7 小時',
    soil: '紅黃壤排水坡地',
    season: '春季（四月下旬）',
    buttonLabel: '訂購杉林溪・霧林青烏',
  },
  lishan: {
    name: '台中・梨山茶區',
    coords: '24.25°N, 121.25°E　和平區松茂與福壽周邊坡面',
    story:
      '高海拔山谷晝夜溫差可達十二度以上，茶樹生長緩慢，將養分完整鎖在厚實的葉肉中。冬季手採的茶菁帶出柔和梨果香與松林冷韻，耐泡且層次分明。',
    elevation: '2,050 公尺',
    mist: '約 6–8 小時',
    soil: '黑腐植質高山壤',
    season: '冬季（十一月中下旬）',
    buttonLabel: '訂購梨山・松風高韻',
  },
  dongding: {
    name: '南投・凍頂茶區',
    coords: '23.74°N, 120.76°E　鹿谷鄉鳳凰與麒麟潭側坡',
    story:
      '台灣烏龍茶焙火工藝的發源地之一。午間暖陽與傍晚山嵐交替，賦予茶葉扎實底蘊；再經龍眼木炭三次覆焙，轉化為圓潤溫厚的熟果與炒堅果香。',
    elevation: '850 公尺',
    mist: '約 3–4 小時',
    soil: '礫質紅棕黏壤',
    season: '秋季（九月下旬）',
    buttonLabel: '訂購凍頂・炭焙宿醇',
  },
};

const pins = document.querySelectorAll('[data-origin-pin]');
const tabs = document.querySelectorAll('[data-origin-tab]');
const orderBtnInOrigin = document.getElementById('origin-order-btn');

function selectOrigin(key) {
  const info = originData[key];
  if (!info) return;

  pins.forEach((pin) => {
    pin.classList.toggle('is-active', pin.dataset.originPin === key);
  });

  tabs.forEach((tab) => {
    const active = tab.dataset.originTab === key;
    tab.classList.toggle('is-active', active);
    tab.setAttribute('aria-selected', active ? 'true' : 'false');
  });

  document.getElementById('origin-name').textContent = info.name;
  document.getElementById('origin-coords').textContent = info.coords;
  document.getElementById('origin-story').textContent = info.story;
  document.getElementById('origin-elevation').textContent = info.elevation;
  document.getElementById('origin-mist').textContent = info.mist;
  document.getElementById('origin-soil').textContent = info.soil;
  document.getElementById('origin-season').textContent = info.season;
  orderBtnInOrigin.textContent = info.buttonLabel;
  orderBtnInOrigin.dataset.tea = key;
}

pins.forEach((pin) => {
  pin.addEventListener('click', () => selectOrigin(pin.dataset.originPin));
  pin.addEventListener('keydown', (event) => {
    if (event.key === 'Enter' || event.key === ' ') {
      event.preventDefault();
      selectOrigin(pin.dataset.originPin);
    }
  });
});

tabs.forEach((tab) => {
  tab.addEventListener('click', () => selectOrigin(tab.dataset.originTab));
});

/* ==========================================================================
   2. Order Dialog (預約訂購視窗)
   ========================================================================== */

const modal = document.getElementById('order-modal');
const openButtons = document.querySelectorAll('[data-open-order]');
const closeButton = document.getElementById('order-modal-close');
const form = document.getElementById('order-form');
const confirmBox = document.getElementById('order-confirm');
const confirmText = document.getElementById('order-confirm-text');
const confirmDone = document.getElementById('order-confirm-done');
const teaSelect = document.getElementById('order-tea');
const qtyInput = document.getElementById('order-qty');
const packSelect = document.getElementById('order-pack');
const totalEl = document.getElementById('order-total');

function updateTotal() {
  const teaPrice = Number(teaSelect.selectedOptions[0].dataset.price || 0);
  const packExtra = Number(packSelect.selectedOptions[0].dataset.extra || 0);
  const qty = Math.max(1, Number(qtyInput.value || 1));
  const total = (teaPrice + packExtra) * qty;
  totalEl.textContent = `NT$ ${total.toLocaleString('zh-Hant-TW')}`;
}

function openModal(teaKey) {
  if (teaKey) teaSelect.value = teaKey;
  form.hidden = false;
  confirmBox.hidden = true;
  updateTotal();
  modal.hidden = false;
  requestAnimationFrame(() => modal.classList.add('is-open'));
  teaSelect.focus();
}

function closeModal() {
  modal.classList.remove('is-open');
  window.setTimeout(() => {
    modal.hidden = true;
  }, 220);
}

openButtons.forEach((btn) => {
  btn.addEventListener('click', () => openModal(btn.dataset.tea));
});

closeButton.addEventListener('click', closeModal);
confirmDone.addEventListener('click', closeModal);

modal.addEventListener('click', (event) => {
  if (event.target === modal) closeModal();
});

document.addEventListener('keydown', (event) => {
  if (event.key === 'Escape' && !modal.hidden) closeModal();
});

teaSelect.addEventListener('change', updateTotal);
qtyInput.addEventListener('input', updateTotal);
packSelect.addEventListener('change', updateTotal);

form.addEventListener('submit', (event) => {
  event.preventDefault();
  const teaLabel = teaSelect.selectedOptions[0].textContent.split('—')[0].trim();
  const qty = Math.max(1, Number(qtyInput.value || 1));
  const name = document.getElementById('order-name').value.trim();
  const total = totalEl.textContent;

  confirmText.textContent =
    `${name} 您好，我們已記錄您的預約：${teaLabel} × ${qty} 罐（預估金額 ${total}）。` +
    '此頁面為展示用網站，正式訂購請寄信至 service@shanlan-tea.tw 或由製茶所專人聯繫確認。';

  form.hidden = true;
  confirmBox.hidden = false;
  confirmDone.focus();
});

/* ==========================================================================
   3. Integrated Tea Memory Card Game (茶餘記憶翻牌)
   ========================================================================== */

const CARD_PAIRS = [
  { id: 'tea', symbol: '🍵', label: '茶盞' },
  { id: 'mountain', symbol: '⛰️', label: '山嵐' },
  { id: 'bamboo', symbol: '🎋', label: '竹林' },
  { id: 'leaf', symbol: '🍃', label: '茶菁' },
  { id: 'flower', symbol: '🌸', label: '花韻' },
  { id: 'pear', symbol: '🍐', label: '梨果' },
  { id: 'fire', symbol: '🔥', label: '焙火' },
  { id: 'moon', symbol: '🌙', label: '夜焙' },
];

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
  matchesEl.textContent = `${matchedPairs} / ${CARD_PAIRS.length}`;
}

function resetTurn() {
  firstCard = null;
  secondCard = null;
  isLocked = false;
}

function handleWin() {
  stopTimer();
  winSummaryEl.textContent = `總共花費 ${moves} 步、${formatTime(elapsedSeconds)} 完成 16 張茶山風土配對！`;
  winOverlayEl.hidden = false;
  winRestartBtn.focus();
}

function handleCardClick(card) {
  if (isLocked || card === firstCard || card.classList.contains('is-matched')) {
    return;
  }

  startTimer();
  card.classList.add('is-flipped');
  card.setAttribute('aria-label', `已翻開：${card.dataset.label}`);

  if (!firstCard) {
    firstCard = card;
    return;
  }

  secondCard = card;
  isLocked = true;
  moves += 1;
  updateStats();

  const isMatch = firstCard.dataset.id === secondCard.dataset.id;

  if (isMatch) {
    firstCard.classList.add('is-matched');
    secondCard.classList.add('is-matched');
    firstCard.disabled = true;
    secondCard.disabled = true;
    firstCard.setAttribute('aria-label', `已消除：${firstCard.dataset.label}`);
    secondCard.setAttribute('aria-label', `已消除：${secondCard.dataset.label}`);
    matchedPairs += 1;
    updateStats();
    resetTurn();

    if (matchedPairs === CARD_PAIRS.length) {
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

function createCardElement(item) {
  const button = document.createElement('button');
  button.type = 'button';
  button.className = 'memory-card';
  button.dataset.id = item.id;
  button.dataset.label = item.label;
  button.setAttribute('role', 'gridcell');
  button.setAttribute('aria-label', '未翻開的牌');

  button.innerHTML = `
    <span class="memory-card-inner">
      <span class="memory-face memory-front" aria-hidden="true">
        <span class="memory-front-glyph">山</span>
      </span>
      <span class="memory-face memory-back" aria-hidden="true">
        <span class="memory-symbol">${item.symbol}</span>
        <span class="memory-label">${item.label}</span>
      </span>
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

  const deck = shuffle([...CARD_PAIRS, ...CARD_PAIRS]);
  boardEl.innerHTML = '';
  deck.forEach((item) => {
    boardEl.appendChild(createCardElement(item));
  });
}

restartBtn.addEventListener('click', initGame);
winRestartBtn.addEventListener('click', initGame);

initGame();
