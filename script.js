const canvas = document.getElementById("board");
const ctx = canvas.getContext("2d");

const powerText = document.getElementById("powerValue");

const friction = 0.98;
let power = 5;
let canShoot = true;

class Piece {
  constructor(x, y, r, color) {
    this.x = x;
    this.y = y;
    this.r = r;
    this.color = color;
    this.vx = 0;
    this.vy = 0;
    this.active = true;
  }

  draw() {
    if (!this.active) return;
    ctx.beginPath();
    ctx.arc(this.x, this.y, this.r, 0, Math.PI * 2);
    ctx.fillStyle = this.color;
    ctx.fill();
  }

  update() {
    if (!this.active) return;

    this.x += this.vx;
    this.y += this.vy;

    this.vx *= friction;
    this.vy *= friction;

    if (Math.abs(this.vx) < 0.05) this.vx = 0;
    if (Math.abs(this.vy) < 0.05) this.vy = 0;

    if (this.x < this.r || this.x > canvas.width - this.r) this.vx *= -1;
    if (this.y < this.r || this.y > canvas.height - this.r) this.vy *= -1;
  }
}

// Pockets
const pockets = [
  { x: 0, y: 0 },
  { x: canvas.width, y: 0 },
  { x: 0, y: canvas.height },
  { x: canvas.width, y: canvas.height }
];

// Coins
const coins = [];
for (let i = 0; i < 6; i++) {
  coins.push(new Piece(300 + i * 18 - 45, 300, 10, "black"));
}
coins.push(new Piece(300, 300, 10, "red"));

// Striker
const striker = new Piece(300, 520, 12, "white");

function checkPocket(piece) {
  pockets.forEach(p => {
    const dx = piece.x - p.x;
    const dy = piece.y - p.y;
    if (Math.sqrt(dx * dx + dy * dy) < 20) {
      piece.active = false;
    }
  });
}

function handleCollisions() {
  const all = [...coins, striker];
  for (let i = 0; i < all.length; i++) {
    for (let j = i + 1; j < all.length; j++) {
      const a = all[i];
      const b = all[j];
      if (!a.active || !b.active) continue;

      const dx = a.x - b.x;
      const dy = a.y - b.y;
      const dist = Math.sqrt(dx * dx + dy * dy);

      if (dist < a.r + b.r) {
        const tempVx = a.vx;
        const tempVy = a.vy;
        a.vx = b.vx;
        a.vy = b.vy;
        b.vx = tempVx;
        b.vy = tempVy;
      }
    }
  }
}

// Controls
document.addEventListener("keydown", e => {
  if (!canShoot) return;

  if (e.key === "ArrowLeft") striker.x -= 15;
  if (e.key === "ArrowRight") striker.x += 15;
  if (e.key === "ArrowUp") power = Math.min(power + 1, 15);
  if (e.key === "ArrowDown") power = Math.max(power - 1, 1);

  if (e.code === "Space") {
    striker.vy = -power;
    canShoot = false;
  }

  powerText.innerText = power;
});

function allStopped() {
  const pieces = [...coins, striker];
  return pieces.every(p => Math.abs(p.vx) < 0.1 && Math.abs(p.vy) < 0.1);
}

function gameLoop() {
  ctx.clearRect(0, 0, canvas.width, canvas.height);

  // Draw pockets
  pockets.forEach(p => {
    ctx.beginPath();
    ctx.arc(p.x, p.y, 22, 0, Math.PI * 2);
    ctx.fillStyle = "black";
    ctx.fill();
  });

  coins.forEach(c => {
    c.update();
    checkPocket(c);
    c.draw();
  });

  striker.update();
  striker.draw();

  handleCollisions();

  if (!canShoot && allStopped()) {
    striker.x = 300;
    striker.y = 520;
    canShoot = true;
  }

  requestAnimationFrame(gameLoop);
}

gameLoop();
