/* =========================================================
   CLASH QUIZ ROYALE — Versão Arena Vertical (Opção C)
   Engine JS v2 — estilo Clash Royale quase real
   ========================================================= */

const MAX_TOWER_HP = 1500;
const MAX_MANA = 10;
const MANA_TICK = 900;
const UNIT_SPEED = 1.7;
const ENEMY_INTELLIGENCE = 0.5;
const UNIT_MANA_COST = 3;

let gameOver = false;

let state = {
  player: { left: MAX_TOWER_HP, center: MAX_TOWER_HP, right: MAX_TOWER_HP },
  enemy:  { left: MAX_TOWER_HP, center: MAX_TOWER_HP, right: MAX_TOWER_HP },
  mana:   { player: 0, enemy: 0 },
  units:  []
};

const questions = [
  { question: "Have you finished your homework _?", options: ["for", "already", "since", "yet"], correctIndex: 3 },
  { question: "I have _ eaten lunch.",               options: ["yet", "for", "already", "since"], correctIndex: 2 },
  { question: "She hasn't called me _ .",           options: ["already", "for", "yet", "since"],  correctIndex: 2 },
  { question: "I have lived here _ three years.",   options: ["yet", "since", "for", "already"],  correctIndex: 2 },
  { question: "They've known each other _ childhood.", options: ["for", "since", "yet", "already"], correctIndex: 1 }
];

function $(sel) {
  return document.querySelector(sel);
}

function log(msg) {
  const box = $("#log");
  const div = document.createElement("div");
  div.className = "log-entry";
  div.textContent = msg;
  box.prepend(div);
}

function updateHPBars() {
  document.querySelectorAll(".tower").forEach(tower => {
    const owner = tower.dataset.owner;
    const lane  = tower.dataset.id;
    const hp    = state[owner][lane];
    const fill  = tower.querySelector(".hp-fill");
    fill.style.width = (hp / MAX_TOWER_HP) * 100 + "%";
  });
}

function updateManaBars() {
  $("#player-mana-fill").style.width = (state.mana.player / MAX_MANA) * 100 + "%";
  $("#enemy-mana-fill").style.width  = (state.mana.enemy  / MAX_MANA) * 100 + "%";
}

setInterval(() => {
  if (gameOver) return;
  state.mana.player = Math.min(MAX_MANA, state.mana.player + 1);
  state.mana.enemy  = Math.min(MAX_MANA, state.mana.enemy  + 1);
  updateManaBars();
}, MANA_TICK);

let currentQuestion = null;

$("#next-question-btn").addEventListener("click", generateQuestion);

function generateQuestion() {
  currentQuestion = questions[Math.floor(Math.random() * questions.length)];

  $("#question-text").textContent = currentQuestion.question;

  const answersBox = $("#answers");
  answersBox.innerHTML = "";

  currentQuestion.options.forEach((opt, i) => {
    const btn = document.createElement("button");
    btn.className = "answer-btn";
    btn.textContent = opt;
    btn.onclick = () => checkAnswer(i);
    answersBox.appendChild(btn);
  });
}

function checkAnswer(index) {
  const correct = index === currentQuestion.correctIndex;

  if (correct) {
    log("Você acertou! 🟩 Ataque liberado!");
    spawnUnit("player");
  } else {
    log("Você errou! ❌ O inimigo contra-ataca!");
    enemySpawnUnit();
  }

  $("#answers").innerHTML = "";
}

function enemySpawnUnit() {
  if (Math.random() < ENEMY_INTELLIGENCE) {
    spawnUnit("enemy");
  } else {
    setTimeout(() => spawnUnit("enemy"), 800);
  }
}

function spawnUnit(owner) {
  if (state.mana[owner] < UNIT_MANA_COST) {
    log(`${owner === "player" ? "Você" : "Inimigo"} está sem mana!`);
    return;
  }

  state.mana[owner] -= UNIT_MANA_COST;
  updateManaBars();

  const unit = document.createElement("div");
  unit.className = `unit ${owner}`;
  unit.textContent = owner === "player" ? "Knight" : "Goblin";

  const lane = chooseLane(owner);
  unit.dataset.lane = lane;

  unit.style.left = "50%";
  unit.style.transform = "translateX(-50%)";
  unit.style.top = owner === "player" ? "80%" : "5%";

  $("#arena").appendChild(unit);

  animateUnit(unit, owner, lane);
}

function chooseLane(owner) {
  const lanes = ["left", "center", "right"];
  return lanes[Math.floor(Math.random() * lanes.length)];
}

function animateUnit(el, owner, lane) {
  let pos = owner === "player" ? 80 : 5;
  const dir = owner === "player" ? -1 : 1;

  const interval = setInterval(() => {
    if (gameOver) {
      clearInterval(interval);
      return;
    }

    pos += dir * UNIT_SPEED;
    el.style.top = pos + "%";

    if ((owner === "player" && pos <= 12) ||
        (owner === "enemy"  && pos >= 74)) {
      applyDamage(owner, lane);
      el.remove();
      clearInterval(interval);
    }
  }, 30);
}

function applyDamage(owner, lane) {
  const defender = owner === "player" ? "enemy" : "player";
  const dmg = Math.floor(Math.random() * 180 + 120);

  state[defender][lane] = Math.max(0, state[defender][lane] - dmg);
  updateHPBars();

  log(`${owner === "player" ? "Você" : "O inimigo"} causou ${dmg} de dano na torre ${lane.toUpperCase()}!`);

  checkGameOver();
}

function checkGameOver() {
  if (state.enemy.center <= 0) {
    endGame(true);
  }
  if (state.player.center <= 0) {
    endGame(false);
  }
}

function endGame(playerWon) {
  gameOver = true;

  $("#end-screen").classList.remove("hidden");
  $("#end-title").textContent = playerWon ? "VICTORY!" : "DEFEAT!";
  $("#end-message").textContent = playerWon
    ? "You destroyed the King's Tower!"
    : "Your tower was destroyed...";
}

$("#restart-btn").addEventListener("click", () => {
  window.location.reload();
});