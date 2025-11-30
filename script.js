const itemsData = [
  { type: "plastic", img: "plastic1.png" },
  { type: "plastic", img: "plastic2.png" },
  { type: "paper", img: "paper1.png" },
  { type: "organic", img: "organic1.png" },
  { type: "organic", img: "organic2.png" },
  { type: "organic", img: "organic3.png" },
  { type: "glass", img: "glass1.png" },
  { type: "glass", img: "glass2.png" }
];


const itemsContainer = document.getElementById("itemsContainer");
const scoreEl = document.getElementById("score");
const levelEl = document.getElementById("level");
const timeEl = document.getElementById("time");
const winScreen = document.getElementById("winScreen");
const restartBtn = document.getElementById("restartBtn");
const feedbackEl = document.getElementById("feedback");
const startBtn = document.getElementById("startGameBtn");
const instructionsScreen = document.getElementById("instructionsScreen");

const correctSound = new Audio('correct.mp3');
const wrongSound = new Audio('wrong.mp3');
const winSound   = new Audio('win.mp3');

let score = 0;
let level = 1;
let time = 60;
let timerInterval;
let draggedItem = null;
let touchItem = null;

function createItems() {
  itemsContainer.innerHTML = "";

  let availableItems = [...itemsData];
  availableItems.sort(() => Math.random() - 0.5); 

  availableItems.forEach(itemData => {
    const item = document.createElement("img");
    item.src = itemData.img;
    item.classList.add("item");
    item.draggable = true;
    item.dataset.type = itemData.type;
   


    item.addEventListener("dragstart", dragStart);

  
    item.addEventListener("touchstart", touchStart);
    item.addEventListener("touchmove", touchMove);
    item.addEventListener("touchend", touchEnd);

    itemsContainer.appendChild(item);
  });
}


function dragStart(e) {
  draggedItem = e.target;
  highlightCorrectBin(draggedItem.dataset.type);
}

document.addEventListener("dragend", () => {
  resetBins();
});

function touchStart(e) {
  touchItem = e.target;
  highlightCorrectBin(touchItem.dataset.type);
}

function touchMove(e) {
  e.preventDefault();

  const touch = e.touches[0];
  touchItem.style.position = "fixed";
  touchItem.style.left = touch.clientX - 40 + "px";
  touchItem.style.top = touch.clientY - 40 + "px";
}

function touchEnd(e) {
  const touch = e.changedTouches[0];

  document.querySelectorAll(".bin").forEach(bin => {
    const rect = bin.getBoundingClientRect();

    if (
      touch.clientX > rect.left &&
      touch.clientX < rect.right &&
      touch.clientY > rect.top &&
      touch.clientY < rect.bottom
    ) {
      handleDrop(touchItem, bin);
    }
  });
  resetBins();
  touchItem.style.position = "static";
}

function highlightCorrectBin(type) {
  document.querySelectorAll(".bin").forEach(bin => {
    if (bin.dataset.type === type) {
      bin.classList.add("highlight");
    }
  });
}
function resetBins() {
  document.querySelectorAll(".bin").forEach(bin => {
    bin.classList.remove("highlight");
  });
}

document.querySelectorAll(".bin").forEach(bin => {
  bin.addEventListener("dragover", e => e.preventDefault());

  bin.addEventListener("drop", () => {
    handleDrop(draggedItem, bin);
  });
});

function handleDrop(item, bin) {
  if (!item) return;

  if (item.dataset.type === bin.dataset.type) {
    score += 10;
    scoreEl.textContent = score;
    correctSound.play();

    item.remove();
    checkWin();
  } else {
    showFeedback("⚠ هذه ليست السلة الصحيحة يا بطل! جرب مرة أخرى 🌟");
    wrongSound.play();
  }

  resetBins();
}

function checkWin() {
  if (itemsContainer.children.length === 0) {
    clearInterval(timerInterval);
    level++;
    levelEl.textContent = level;
    winSound.play();
    winScreen.classList.remove("hidden");
  }
}

function startTimer() {
  clearInterval(timerInterval);
  time = 60;
  timeEl.textContent = time;

  timerInterval = setInterval(() => {
    time--;
    timeEl.textContent = time;

    if (time <= 0) {
      clearInterval(timerInterval);
      showFeedback("⏰ انتهى الوقت! حاول مرة أخرى يا بطل 💚");

      setTimeout(() => {
        restartGame();
      }, 2000);
    }
  }, 1000);
}

function restartGame() {
  score = 0;
  level = 1;
  scoreEl.textContent = score;
  levelEl.textContent = level;

  createItems();
  startTimer();
}

restartBtn.addEventListener("click", () => {
  winScreen.classList.add("hidden");
  restartGame();
});

startBtn.addEventListener("click", () => {
  instructionsScreen.style.display = "none";
  createItems();
  startTimer();
});

function showFeedback(message) {
  feedbackEl.textContent = message;
  feedbackEl.style.opacity = 1;

  setTimeout(() => {
    feedbackEl.style.opacity = 0;
  }, 2000);
}