/* ====== Game logic ====== */
const startGameBtn = document.getElementById('startGameBtn');
const homePage = document.getElementById('homePage');
const gamePage = document.getElementById('gamePage');
const p1Input = document.getElementById('p1');
const p2Input = document.getElementById('p2');

const boardEl = document.getElementById('board');
const name1El = document.getElementById('name1');
const name2El = document.getElementById('name2');
const score1El = document.getElementById('score1');
const score2El = document.getElementById('score2');
const matchLogBody = document.getElementById('matchLog');

const restartBtn = document.getElementById('restartBtn');
const newGameBtnPanel = document.getElementById('newGameBtnPanel');

const winnerOverlay = document.getElementById('winnerOverlay');
const tieOverlay = document.getElementById('tieOverlay');
const winnerText = document.getElementById('winnerText');
const winnerSub = document.getElementById('winnerSub');
const newMatchBtn = document.getElementById('newMatchBtn');
const tieNewBtn = document.getElementById('tieNewBtn');

const confettiCanvas = document.getElementById('confettiCanvas');
const ctx = confettiCanvas.getContext && confettiCanvas.getContext('2d');

let symbols = ['🍎', '🍌', '🍇', '🍓', '🍍', '🥝', '🍒', '🍑']; // 8 pairs (16 cards)
let deck = [];
let flipped = [];
let lockBoard = false;
let matchedPairs = 0;
let currentPlayer = 0; // 0 or 1
let scores = [0, 0];
let matchedRows = 8; // table rows
let currentMatchRow = 0;
let matchedCountByPlayer = [0, 0];

// confetti variables
let confettiPieces = [];
let confettiAnimating = false;

/* Utilities */
function shuffle(a) {
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

function buildDeck() {
  deck = shuffle([...symbols, ...symbols]);
}

/* Build board DOM */
function buildBoard() {
  boardEl.innerHTML = '';
  buildDeck();
  deck.forEach((sym, idx) => {
    const wrap = document.createElement('div');
    wrap.className = 'card-item';
    wrap.dataset.symbol = sym;
    wrap.dataset.index = idx;

    const inner = document.createElement('div');
    inner.className = 'card-inner';

    const back = document.createElement('div');
    back.className = 'card-face card-back';
    back.innerHTML = ''; // blank back matching style

    const front = document.createElement('div');
    front.className = 'card-face card-front';
    front.innerHTML = sym;

    inner.appendChild(back);
    inner.appendChild(front);
    wrap.appendChild(inner);

    wrap.addEventListener('click', onCardClick);
    boardEl.appendChild(wrap);
  });
}

/* Scoreboard log rows */
function buildMatchLogRows() {
  matchLogBody.innerHTML = '';
  for (let i = 0; i < matchedRows; i++) {
    const tr = document.createElement('tr');
    const td1 = document.createElement('td');
    const td2 = document.createElement('td');
    td1.textContent = '';
    td2.textContent = '';
    tr.appendChild(td1); tr.appendChild(td2);
    matchLogBody.appendChild(tr);
  }
}

/* Update UI */
function updateNames() {
  name1El.textContent = p1Input.value.trim() || 'Player 1';
  name2El.textContent = p2Input.value.trim() || 'Player 2';
}
function updateScores() {
  score1El.textContent = scores[0];
  score2El.textContent = scores[1];
}
function updateActiveUI() {
  if (currentPlayer === 0) {
    name1El.classList.add('active-name');
    name2El.classList.remove('active-name');
  } else {
    name2El.classList.add('active-name');
    name1El.classList.remove('active-name');
  }
}

/* Card click handler */
function onCardClick(e) {
  if (lockBoard) return;
  const card = e.currentTarget;
  if (card.classList.contains('flipped') || card.classList.contains('matched')) return;

  card.classList.add('flipped');
  flipped.push(card);

  if (flipped.length === 2) {
    lockBoard = true;
    const a = flipped[0].dataset.symbol;
    const b = flipped[1].dataset.symbol;
    if (a === b) {
      // match!
      setTimeout(() => {
        flipped.forEach(c => {
          c.classList.add('matched');
          c.classList.remove('flipped');
          c.style.pointerEvents = 'none';
          c.classList.add('matched');
        });
        // score increment and log
        scores[currentPlayer]++;
        updateScores();
        addToMatchLog(currentPlayer, a);
        matchedPairs++;
        matchedCountByPlayer[currentPlayer]++;
        flipped = [];
        lockBoard = false;
        // check end
        if (matchedPairs === symbols.length) {
          setTimeout(endGame, 300);
        }
        // player keeps turn (do not switch)
      }, 300);
    } else {
      // not a match -> flip back and switch player
      setTimeout(() => {
        flipped.forEach(c => c.classList.remove('flipped'));
        flipped = [];
        currentPlayer = 1 - currentPlayer;
        updateActiveUI();
        lockBoard = false;
      }, 900);
    }
  }
}

/* Add symbol to first available row in player's column */
function addToMatchLog(playerIndex, sym) {
  // find first empty cell from top
  const rows = matchLogBody.querySelectorAll('tr');
  for (let i = 0; i < rows.length; i++) {
    const cell = rows[i].cells[playerIndex];
    if (cell.textContent.trim() === '') {
      cell.textContent = sym;
      break;
    }
  }
}

/* Reset match log cells */
function clearMatchLog() {
  const rows = matchLogBody.querySelectorAll('tr');
  rows.forEach(r => {
    r.cells[0].textContent = '';
    r.cells[1].textContent = '';
  });
  currentMatchRow = 0;
  matchedCountByPlayer = [0, 0];
}

/* Start match/game routines */
function showGamePage() {
  homePage.style.display = 'none';
  gamePage.style.display = 'flex';
  updateNames();
  updateScores();
  updateActiveUI();
}

function startNewBoard(keepNames = true) {
  // clear variables and build board
  flipped = [];
  lockBoard = false;
  matchedPairs = 0;
  scores = [0, 0];
  clearMatchLog();
  buildBoard();
  updateScores();
  currentPlayer = 0;
  updateActiveUI();
}

/* end game detection */
function endGame() {
  // determine winner or tie
  if (scores[0] > scores[1]) {
    showWinner(0);
  } else if (scores[1] > scores[0]) {
    showWinner(1);
  } else {
    showTie();
  }
}

/* overlays */
function showWinner(playerIndex) {
  winnerText.textContent = `Congratulations ${playerIndex === 0 ? (p1Input.value || 'Player 1') : (p2Input.value || 'Player 2')}!`;
  winnerSub.textContent = 'You Won the Match...';
  winnerOverlay.style.display = 'flex';
  startConfetti();
}

function showTie() {
  tieOverlay.style.display = 'flex';
}

/* buttons */
startGameBtn.addEventListener('click', () => {
  updateNames();
  buildMatchLogRows();
  buildBoard();
  showGamePage();
});

restartBtn.addEventListener('click', () => {
  // restart with same player names
  startNewBoard(true);
});

newGameBtnPanel.addEventListener('click', () => {
  // go back to home and allow name change
  gamePage.style.display = 'none';
  homePage.style.display = 'flex';
  winnerOverlay.style.display = 'none';
  tieOverlay.style.display = 'none';
  stopConfetti();
});

newMatchBtn.addEventListener('click', () => {
  winnerOverlay.style.display = 'none';
  stopConfetti();
  startNewBoard(true);
});

tieNewBtn.addEventListener('click', () => {
  tieOverlay.style.display = 'none';
  startNewBoard(true);
  // ensure game page is visible (it already is)
});

/* confetti implementation (simple canvas particles) */
function resizeCanvas() {
  confettiCanvas.width = window.innerWidth;
  confettiCanvas.height = window.innerHeight;
}
window.addEventListener('resize', resizeCanvas);
resizeCanvas();

function rand(min, max) { return Math.random() * (max - min) + min; }

function startConfetti() {
  if (!ctx) return;
  confettiAnimating = true;
  confettiPieces = [];
  const count = Math.floor(window.innerWidth / 12);
  for (let i = 0; i < count; i++) {
    confettiPieces.push({
      x: rand(0, confettiCanvas.width),
      y: rand(-confettiCanvas.height, 0),
      size: rand(6, 18),
      speedY: rand(1, 6),
      swing: rand(-0.02, 0.02),
      angle: rand(0, Math.PI * 2),
      rotateSpeed: rand(-0.1, 0.1),
      color: `hsl(${Math.floor(rand(0, 360))},80%,60%)`
    });
  }
  requestAnimationFrame(confettiFrame);
}

function confettiFrame() {
  if (!confettiAnimating) return;
  ctx.clearRect(0, 0, confettiCanvas.width, confettiCanvas.height);
  for (let p of confettiPieces) {
    // update
    p.y += p.speedY;
    p.x += Math.sin(p.angle) * 3;
    p.angle += p.swing;
    p.rotate = (p.rotate || 0) + p.rotateSpeed;
    // draw rectangle
    ctx.save();
    ctx.translate(p.x, p.y);
    ctx.rotate(p.rotate);
    ctx.fillStyle = p.color;
    ctx.fillRect(-p.size / 2, -p.size / 2, p.size, p.size * 0.6);
    ctx.restore();
    // reset if out of screen
    if (p.y > confettiCanvas.height + 20) {
      p.y = rand(-confettiCanvas.height, -20);
      p.x = rand(0, confettiCanvas.width);
    }
  }
  requestAnimationFrame(confettiFrame);
}

function stopConfetti() {
  confettiAnimating = false;
  if (ctx) ctx.clearRect(0, 0, confettiCanvas.width, confettiCanvas.height);
}

/* initial setup for first time open */
(function init() {
  updateNames();
  buildMatchLogRows();
})();

