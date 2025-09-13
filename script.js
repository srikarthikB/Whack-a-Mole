// elements
const holes = document.querySelectorAll('.hole');
const scoreEl = document.getElementById('score');
const timeEl = document.getElementById('time');
const startBtn = document.getElementById('startBtn');
const gameOverEl = document.getElementById('gameOver');
const hammer = document.getElementById('hammer');

let lastHole = null;
let timeUp = false;
let score = 0;
let timeLeft = 45;   // start at 45 sec
let timerInterval = null;
let peepTimeout = null;

/** random between min and max */
function randomTime(min, max) {
  return Math.round(Math.random() * (max - min) + min);
}

/** random hole, avoid repeating last */
function randomHole() {
  const idx = Math.floor(Math.random() * holes.length);
  const hole = holes[idx];
  if (hole === lastHole) return randomHole();
  lastHole = hole;
  return hole;
}

/** dynamic gap calculation: starts 2000ms, shrinks with score, never <1000ms */
function getGap() {
  // shrink 20ms per point scored
  let gap = 2000 - score * 20;
  return Math.max(gap, 1000); // cap at 1s
}

/** show mole, then hide, then next */
function peep() {
  if (timeUp) return;
  const hole = randomHole();
  const mole = hole.querySelector('.mole');

  const upFor = randomTime(500, 1200); // mole stays up 0.5–1.2s
  mole.classList.add('up');

  peepTimeout = setTimeout(() => {
    mole.classList.remove('up');

    // dynamic gap before next mole
    const gap = getGap();
    if (!timeUp) peepTimeout = setTimeout(peep, gap);
  }, upFor);
}

function updateTimer() {
  timeLeft--;
  timeEl.textContent = timeLeft;
  if (timeLeft <= 0) {
    endGame();
  }
}

function startGame() {
  score = 0;
  timeLeft = 45;
  timeUp = false;
  scoreEl.textContent = score;
  timeEl.textContent = timeLeft;
  gameOverEl.classList.add('hidden');

  document.body.classList.add('game-active');
  hammer.style.display = 'block';

  clearInterval(timerInterval);
  clearTimeout(peepTimeout);
  timerInterval = setInterval(updateTimer, 1000);
  peep();

  startBtn.disabled = true;
}

function whack(e) {
  const hole = e.currentTarget;
  const mole = hole.querySelector('.mole');
  if (!mole.classList.contains('up')) return;

  score++;
  timeLeft = Math.min(timeLeft + 5, 60); // max 60s
  scoreEl.textContent = score;
  timeEl.textContent = timeLeft;

  mole.classList.remove('up');

  hammer.classList.add('smash');
  setTimeout(() => hammer.classList.remove('smash'), 120);
}

function endGame() {
  timeUp = true;
  clearInterval(timerInterval);
  clearTimeout(peepTimeout);

  document.body.classList.remove('game-active');
  hammer.style.display = 'none';

  startBtn.disabled = false;
  gameOverEl.textContent = `⏹ Game over — Final Score: ${score}`;
  gameOverEl.classList.remove('hidden');
}

holes.forEach(h => h.addEventListener('click', whack));
startBtn.addEventListener('click', startGame);

document.addEventListener('mousemove', (e) => {
  hammer.style.left = e.clientX + 'px';
  hammer.style.top = e.clientY + 'px';
});
