const gameBoard = document.getElementById('gameBoard');
const levelEl = document.getElementById('level');
const scoreEl = document.getElementById('score');
const movesEl = document.getElementById('moves');
const timerEl = document.getElementById('timer');
const messageEl = document.getElementById('message');
const restartBtn = document.getElementById('restartBtn');
const confettiLayer = document.getElementById('confettiLayer');

const careers = [
  { id: 'doctor', label: 'Doctor', exam: 'NEET', icon: '🩺', theme: ['#8fd3ff', '#b8a8ff'] },
  { id: 'engineer', label: 'Engineer', exam: 'KCET / JEE', icon: '🛠️', theme: ['#9ee7ff', '#7f9dff'] },
  { id: 'ias', label: 'IAS Officer', exam: 'UPSC', icon: '👩‍💼', theme: ['#ffb3d9', '#b78cff'] },
  { id: 'lawyer', label: 'Lawyer', exam: 'CLAT', icon: '⚖️', theme: ['#ffd39f', '#ff8fb1'] },
  { id: 'bank', label: 'Bank Officer', exam: 'IBPS', icon: '🏦', theme: ['#8be7c6', '#8ac6ff'] },
  { id: 'teacher', label: 'Teacher', exam: 'CTET', icon: '📚', theme: ['#ffd0ea', '#9cc8ff'] },
  { id: 'scientist', label: 'Scientist', exam: 'GATE', icon: '🔬', theme: ['#9de0ff', '#8bc7ff'] },
  { id: 'mba', label: 'MBA', exam: 'CAT', icon: '💼', theme: ['#ffb7c6', '#8ea8ff'] },
];

const levelTwoCareers = [
  {
    id: 'pilot',
    label: 'Pilot',
    exam: 'AFCAT',
    icon: '✈️',
    theme: ['#9fe7ff','#9d8cff']
  },
  {
    id: 'designer',
    label: 'Fashion Designer',
    exam: 'NIFT',
    icon: '🧵',
    theme: ['#ffbddc','#a4c2ff']
  },
  {
    id: 'architect',
    label: 'Architect',
    exam: 'NATA',
    icon: '🏛️',
    theme: ['#ffd6a6','#90d7ff']
  },
  {
    id: 'pharmacist',
    label: 'Pharmacist',
    exam: 'GPAT',
    icon: '💊',
    theme: ['#b6f0d0','#99c8ff']
  },
  {
    id: 'psychologist',
    label: 'Psychologist',
    exam: 'CUET PG',
    icon: '🧠',
    theme: ['#ffc8dd','#bde0fe']
  },
  {
    id: 'journalist',
    label: 'Journalist',
    exam: 'IIMC',
    icon: '📰',
    theme: ['#cdb4db','#a2d2ff']
  },
  {
    id: 'chef',
    label: 'Chef',
    exam: 'NCHM JEE',
    icon: '👨‍🍳',
    theme: ['#ffd6a5','#fdffb6']
  },
  {
    id: 'army',
    label: 'Army Officer',
    exam: 'NDA',
    icon: '🪖',
    theme: ['#95d5b2','#74c69d']
  },
  {
    id: 'ca',
    label: 'Chartered Accountant',
    exam: 'CA Foundation',
    icon: '🧮',
    theme: ['#ffd6a5', '#ffadad']
  },
  {
    id: 'railway',
    label: 'Railway Officer',
    exam: 'RRB',
    icon: '🚆',
    theme: ['#caf0f8', '#90e0ef']
 },
 {
    id: 'animator',
    label: 'Animator',
    exam: 'NID',
    icon: '🎬',
    theme: ['#cdb4db', '#a2d2ff']
 },
 {
  id: 'forest',
  label: 'Forest Officer',
  exam: 'IFS Exam',
  icon: '🌳',
  theme: ['#b7e4c7', '#95d5b2']
 }
];

let deck = [];
let firstCard = null;
let secondCard = null;
let lockBoard = false;
let matchedPairs = 0;
let score = 0;
let moves = 0;
let elapsedSeconds = 0;
let timerId = null;
let gameStarted = false;
let currentLevel = 1;
let activeCareers = careers;
let timeLimit = 60; // 1 minutes for level 1

const shuffle = (array) => [...array].sort(() => Math.random() - 0.5);

const formatTime = (seconds) => {
  const mins = String(Math.floor(seconds / 60)).padStart(2, '0');
  const secs = String(seconds % 60).padStart(2, '0');
  return `${mins}:${secs}`;
};

const updateStats = () => {
  levelEl.textContent = currentLevel;
  scoreEl.textContent = score;
  movesEl.textContent = moves;

  timerEl.textContent = formatTime(
    Math.max(0, timeLimit - elapsedSeconds)
  );
};

const showMessage = (text, success = false) => {
  messageEl.textContent = text;
  messageEl.classList.toggle('success', success);
};

const createCard = (item, type) => {
  const card = document.createElement('button');
  card.type = 'button';
  card.className = 'card';
  card.dataset.id = item.id;
  card.dataset.type = type;
  card.dataset.match = item.id;
  card.setAttribute('aria-label', `${type === 'career' ? item.label : item.exam} card`);

  const [themeA, themeB] = item.theme;
  card.innerHTML = `
    <div class="card-inner">
      <div class="card-back">
        <div class="mini-heart">Vision Club</div>
        <div class="question">✦</div>
      </div>
      <div class="card-front" style="--front-top: ${themeA}; --front-bottom: ${themeB};">
        <div class="icon">${item.icon}</div>
        <h3>${type === 'career' ? item.label : item.exam}</h3>
        <p>${type === 'career' ? 'Dream career' : 'Entrance exam'}</p>
      </div>
    </div>
  `;

  card.addEventListener('click', () => handleFlip(card));
  return card;
};

const buildDeck = () => {
  const cards = [];
  activeCareers.forEach((career) => {
    cards.push({ ...career, type: 'career' });
    cards.push({ ...career, type: 'exam' });
  });
  deck = shuffle(cards);
};

const renderBoard = () => {
  gameBoard.innerHTML = '';
  deck.forEach((item) => {
    gameBoard.appendChild(createCard(item, item.type));
  });
};

const startTimer = () => {
  if (timerId) return;

  timerId = setInterval(() => {

    elapsedSeconds++;

    updateStats();

    if (elapsedSeconds >= timeLimit) {

      stopTimer();

      lockBoard = true;

      document.getElementById("gameOverModal").style.display = "flex";

      showMessage("⏰ Time's Up!", false);

      return;
    }

  }, 1000);
};

const stopTimer = () => {
  clearInterval(timerId);
  timerId = null;
};

const resetTurn = () => {
  firstCard = null;
  secondCard = null;
  lockBoard = false;
};

const flipBack = (card) => {
  card.classList.remove('flipped');
};

const celebrateMatch = () => {
  const matchedCard = secondCard || firstCard;
  if (matchedCard) {
    matchedCard.classList.add('matched');
  }
  if (firstCard) firstCard.classList.add('matched');
  if (secondCard) secondCard.classList.add('matched');
  score += 10;
  matchedPairs += 1;
  updateStats();

  if (matchedPairs === activeCareers.length) {
    if (currentLevel === 1) {
      currentLevel = 2;
      alert("🎉 Congratulations! Level 2 Unlocked!");
      activeCareers = levelTwoCareers;
      matchedPairs = 0;
      firstCard = null;
      secondCard = null;
      lockBoard = false;
      stopTimer();
      timerId = null;
      elapsedSeconds = 0;
      timeLimit = 90; // 1 1/2 minute for level 2
      gameStarted = false;
      updateStats();
      showMessage('Level 1 cleared! Welcome to Level 2 💫', true);
      setTimeout(() => {
    buildDeck();
    renderBoard();
    updateStats();

    showMessage('Level 2: match the new career pairs!', false);

    document.querySelector('.board-area').scrollIntoView({
        behavior: 'smooth',
        block: 'start'
    });

    }, 1200);
      return;
    }

    stopTimer();

showMessage('Aww yay! You matched every dream pair! 🎉', true);

launchConfetti();

setTimeout(() => {
  alert("🏆 Career Master! You completed all levels!");
}, 500);
  } else {
    showMessage('Cute! You found a perfect match 💖', true);
  }

  resetTurn();
};

const checkForMatch = () => {
  const isMatch = firstCard.dataset.match === secondCard.dataset.match && firstCard.dataset.type !== secondCard.dataset.type;
  if (isMatch) {
    setTimeout(celebrateMatch, 350);
    return;
  }

  showMessage('Oops, try another pair ✨');
  setTimeout(() => {
    flipBack(firstCard);
    flipBack(secondCard);
    resetTurn();
  }, 850);
};

const handleFlip = (card) => {

  if (lockBoard || card.classList.contains('matched')) return;

  // If same card clicked again, close it
  if (card === firstCard && card.classList.contains('flipped')) {
    card.classList.remove('flipped');
    firstCard = null;
    showMessage('Choose a card 💫');
    return;
  }

  if (!gameStarted) {
    gameStarted = true;
    startTimer();
  }

  card.classList.add('flipped');

  if (!firstCard) {
    firstCard = card;
    showMessage('Find its matching exam card!');
    return;
  }

  // Prevent same card becoming second card
  if (card === firstCard) return;

  secondCard = card;
  moves++;
  updateStats();
  lockBoard = true;
  checkForMatch();
};

const launchConfetti = () => {
  confettiLayer.innerHTML = '';
  const colors = ['#8d7cff', '#74c8ff', '#ff86b4', '#63d89a', '#ffd166', '#ffffff'];

  for (let index = 0; index < 120; index += 1) {
    const confetti = document.createElement('span');
    confetti.className = 'confetti';
    confetti.style.left = `${Math.random() * 100}vw`;
    confetti.style.background = colors[Math.floor(Math.random() * colors.length)];
    confetti.style.animationDelay = `${Math.random() * 0.45}s`;
    confetti.style.transform = `translateY(-20px) rotate(${Math.random() * 180}deg)`;
    confetti.style.width = `${6 + Math.random() * 8}px`;
    confetti.style.height = `${8 + Math.random() * 12}px`;
    confettiLayer.appendChild(confetti);
  }

  setTimeout(() => {
    confettiLayer.innerHTML = '';
  }, 2600);
};
const resetGame = () => {
  stopTimer();

  const modal = document.getElementById("gameOverModal");

  if (modal) {
    modal.style.display = "none";
  }

  currentLevel = 1;
  activeCareers = careers;

  timeLimit = 60; // reset to level 1 time

  buildDeck();
  renderBoard();

  firstCard = null;
  secondCard = null;
  lockBoard = false;

  matchedPairs = 0;
  score = 0;
  moves = 0;

  elapsedSeconds = 0;
  gameStarted = false;

  updateStats();

  showMessage('Ready, set, flip! Match careers with their exams 💫');

  confettiLayer.innerHTML = '';
};
// const resetGame = () => {
//   stopTimer();
//   const modal = document.getElementById("gameOverModal");

// if (modal) {
//   modal.style.display = "none";
// }
// //document.getElementById("gameOverModal").style.display = "none";
//   currentLevel = 1;
//   activeCareers = careers;
//   buildDeck();
//   renderBoard();
//   firstCard = null;
//   secondCard = null;
//   lockBoard = false;
//   matchedPairs = 0;
//   score = 0;
//   moves = 0;
//   elapsedSeconds = 0;
//   gameStarted = false;
//   updateStats();
//   showMessage('Ready, set, flip! Match careers with their exams 💫');
//   confettiLayer.innerHTML = '';
// };

restartBtn.addEventListener('click', resetGame);

resetGame();
window.resetGame = resetGame;
document
  .getElementById("playAgainBtn")
  .addEventListener("click", () => {

    document.getElementById("gameOverModal")
      .style.display = "none";

    resetGame();

  });
