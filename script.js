const canvas = document.getElementById("game");
const ctx = canvas.getContext("2d");
const overlay = document.getElementById("overlay");
const overlayTitle = document.getElementById("overlay-title");
const overlayMessage = document.getElementById("overlay-message");
const startButton = document.getElementById("start-btn");
const distanceEl = document.getElementById("distance");
const bestEl = document.getElementById("best");

const gameState = {
  running: false,
  distance: 0,
  best: 0,
  speed: 5,
  gravity: 0.6,
  spawnTimer: 0,
  spawnRate: 90,
  finishLine: 1500,
  reachedShip: false,
};

const alien = {
  x: 140,
  y: 0,
  width: 46,
  height: 56,
  velocityY: 0,
  jumpForce: -12,
  grounded: true,
};

const ground = {
  y: canvas.height - 60,
  height: 60,
};

const obstacles = [];
const stars = Array.from({ length: 70 }, () => ({
  x: Math.random() * canvas.width,
  y: Math.random() * canvas.height * 0.7,
  size: Math.random() * 2 + 1,
  speed: Math.random() * 0.4 + 0.2,
}));

const mothership = {
  x: canvas.width + 600,
  y: 80,
  width: 160,
  height: 70,
};

function resetGame() {
  gameState.distance = 0;
  gameState.speed = 5;
  gameState.spawnTimer = 0;
  gameState.spawnRate = 90;
  gameState.reachedShip = false;
  alien.y = ground.y - alien.height;
  alien.velocityY = 0;
  alien.grounded = true;
  obstacles.length = 0;
  mothership.x = canvas.width + 600;
}

function startGame() {
  resetGame();
  overlay.classList.add("hidden");
  gameState.running = true;
}

function endGame(message, subMessage) {
  gameState.running = false;
  overlayTitle.textContent = message;
  overlayMessage.textContent = subMessage;
  overlay.classList.remove("hidden");
  startButton.textContent = "Restart";
}

function reachShip() {
  gameState.running = false;
  overlayTitle.textContent = "Mission Complete!";
  overlayMessage.textContent = "The mothership is in sight. You made it home.";
  overlay.classList.remove("hidden");
  startButton.textContent = "Play Again";
}

function spawnObstacle() {
  const height = 30 + Math.random() * 35;
  const width = 24 + Math.random() * 20;
  obstacles.push({
    x: canvas.width + 40,
    y: ground.y - height,
    width,
    height,
    type: Math.random() > 0.5 ? "rock" : "crate",
  });
}

function updateAlien() {
  if (!gameState.running) {
    return;
  }

  alien.velocityY += gameState.gravity;
  alien.y += alien.velocityY;

  if (alien.y >= ground.y - alien.height) {
    alien.y = ground.y - alien.height;
    alien.velocityY = 0;
    alien.grounded = true;
  } else {
    alien.grounded = false;
  }
}

function updateObstacles() {
  if (!gameState.running) {
    return;
  }

  gameState.spawnTimer += 1;
  if (gameState.spawnTimer > gameState.spawnRate) {
    spawnObstacle();
    gameState.spawnTimer = 0;
    gameState.spawnRate = 65 + Math.random() * 50;
  }

  obstacles.forEach((obstacle) => {
    obstacle.x -= gameState.speed;
  });

  while (obstacles.length && obstacles[0].x + obstacles[0].width < 0) {
    obstacles.shift();
  }
}

function updateStars() {
  stars.forEach((star) => {
    star.x -= star.speed;
    if (star.x < 0) {
      star.x = canvas.width + Math.random() * 50;
      star.y = Math.random() * canvas.height * 0.7;
    }
  });
}

function updateDistance() {
  if (!gameState.running) {
    return;
  }

  gameState.distance += gameState.speed * 0.35;
  if (gameState.distance > gameState.best) {
    gameState.best = Math.floor(gameState.distance);
  }
  distanceEl.textContent = Math.floor(gameState.distance);
  bestEl.textContent = Math.floor(gameState.best);

  gameState.speed = Math.min(9, 5 + gameState.distance / 500);
  if (gameState.distance > gameState.finishLine && !gameState.reachedShip) {
    gameState.reachedShip = true;
  }
}

function updateMothership() {
  if (!gameState.running) {
    return;
  }

  if (gameState.reachedShip) {
    mothership.x -= gameState.speed * 0.8;
    if (mothership.x + mothership.width < alien.x) {
      reachShip();
    }
  }
}

function isColliding(rectA, rectB) {
  return (
    rectA.x < rectB.x + rectB.width &&
    rectA.x + rectA.width > rectB.x &&
    rectA.y < rectB.y + rectB.height &&
    rectA.y + rectA.height > rectB.y
  );
}

function checkCollisions() {
  if (!gameState.running) {
    return;
  }

  const alienRect = {
    x: alien.x + 6,
    y: alien.y + 8,
    width: alien.width - 12,
    height: alien.height - 10,
  };

  const hit = obstacles.some((obstacle) => isColliding(alienRect, obstacle));
  if (hit) {
    endGame("Mission Failed", "The alien hit debris. Try again!");
  }
}

function drawBackground() {
  ctx.clearRect(0, 0, canvas.width, canvas.height);
  ctx.fillStyle = "#0b0f23";
  ctx.fillRect(0, 0, canvas.width, canvas.height);

  ctx.fillStyle = "rgba(142, 240, 255, 0.7)";
  stars.forEach((star) => {
    ctx.beginPath();
    ctx.arc(star.x, star.y, star.size, 0, Math.PI * 2);
    ctx.fill();
  });

  const gradient = ctx.createLinearGradient(0, ground.y - 40, 0, canvas.height);
  gradient.addColorStop(0, "#2b335f");
  gradient.addColorStop(1, "#13142c");
  ctx.fillStyle = gradient;
  ctx.fillRect(0, ground.y - 20, canvas.width, ground.height + 20);

  ctx.fillStyle = "rgba(94, 182, 255, 0.35)";
  ctx.fillRect(0, ground.y - 20, canvas.width, 6);
}

function drawAlien() {
  ctx.save();
  ctx.translate(alien.x + alien.width / 2, alien.y + alien.height / 2);
  ctx.fillStyle = "#8ef0ff";
  ctx.beginPath();
  ctx.ellipse(0, 6, 18, 22, 0, 0, Math.PI * 2);
  ctx.fill();

  ctx.fillStyle = "#112244";
  ctx.beginPath();
  ctx.ellipse(0, -10, 16, 10, 0, 0, Math.PI * 2);
  ctx.fill();

  ctx.fillStyle = "#b7ff6f";
  ctx.beginPath();
  ctx.arc(-6, -12, 3, 0, Math.PI * 2);
  ctx.arc(6, -12, 3, 0, Math.PI * 2);
  ctx.fill();

  ctx.strokeStyle = "#8ef0ff";
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(-12, 24);
  ctx.lineTo(-18, 36);
  ctx.moveTo(12, 24);
  ctx.lineTo(18, 36);
  ctx.stroke();
  ctx.restore();
}

function drawObstacles() {
  obstacles.forEach((obstacle) => {
    if (obstacle.type === "rock") {
      ctx.fillStyle = "#ffb86b";
    } else {
      ctx.fillStyle = "#ff7a7a";
    }
    ctx.fillRect(obstacle.x, obstacle.y, obstacle.width, obstacle.height);
  });
}

function drawMothership() {
  if (!gameState.reachedShip) {
    return;
  }
  ctx.save();
  ctx.fillStyle = "#c3c9ff";
  ctx.beginPath();
  ctx.ellipse(
    mothership.x + mothership.width / 2,
    mothership.y + mothership.height / 2,
    mothership.width / 2,
    mothership.height / 2,
    0,
    0,
    Math.PI * 2
  );
  ctx.fill();

  ctx.fillStyle = "rgba(18, 20, 50, 0.9)";
  ctx.beginPath();
  ctx.ellipse(
    mothership.x + mothership.width / 2,
    mothership.y + mothership.height / 2 + 6,
    mothership.width / 3,
    mothership.height / 3,
    0,
    0,
    Math.PI * 2
  );
  ctx.fill();

  ctx.fillStyle = "#8ef0ff";
  for (let i = 0; i < 4; i += 1) {
    const lightX = mothership.x + 30 + i * 30;
    ctx.beginPath();
    ctx.arc(lightX, mothership.y + mothership.height / 2 + 10, 5, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();
}

function draw() {
  drawBackground();
  drawMothership();
  drawAlien();
  drawObstacles();
}

function gameLoop() {
  updateStars();
  updateAlien();
  updateObstacles();
  updateDistance();
  updateMothership();
  checkCollisions();
  draw();
  requestAnimationFrame(gameLoop);
}

function jump() {
  if (!gameState.running) {
    return;
  }
  if (alien.grounded) {
    alien.velocityY = alien.jumpForce;
  }
}

function handleKeydown(event) {
  if (event.code === "Space" || event.code === "ArrowUp") {
    event.preventDefault();
    if (!gameState.running) {
      startGame();
      return;
    }
    jump();
  }
  if (event.code === "KeyR") {
    startGame();
  }
}

startButton.addEventListener("click", startGame);
window.addEventListener("keydown", handleKeydown);

resetGame();
gameLoop();
