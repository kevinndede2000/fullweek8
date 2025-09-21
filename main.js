// =========================
// Navigation toggle
// =========================
const navToggle = document.getElementById('nav-toggle');
const nav = document.getElementById('primary-nav');
navToggle?.addEventListener('click', () => {
  const expanded = navToggle.getAttribute('aria-expanded') === 'true' || false;
  navToggle.setAttribute('aria-expanded', !expanded);
  nav.classList.toggle('open');
});

// =========================
// Footer year
// =========================
document.getElementById('year').textContent = new Date().getFullYear();

// =========================
// Contact form validation
// =========================
const form = document.getElementById('contact-form');
if(form){
  form.addEventListener('submit', (e) => {
    const name = form.querySelector('[name="name"]');
    const email = form.querySelector('[name="email"]');
    if(!name.value.trim() || !email.value.trim()){
      e.preventDefault();
      alert('Please fill name and email.');
    }
  });
}

// =========================
// Motivational Catch Game
// =========================
const canvas = document.getElementById("gameCanvas");
let ctx, player, stars, bombs, score, highScore, gameInterval, difficulty;

// Only run game code if canvas exists (game.html)
if (canvas) {
  ctx = canvas.getContext("2d");
  let scoreEl = document.getElementById("score");
  let highScoreEl = document.getElementById("high-score");
  let startBtn = document.getElementById("start-game");
  let difficultySelect = document.getElementById("difficulty");

  // Load high score from localStorage
  highScore = parseInt(localStorage.getItem("highScore")) || 0;
  highScoreEl.textContent = highScore;

  startBtn.addEventListener("click", startGame);

  function startGame() {
    score = 0;
    stars = [];
    bombs = [];
    player = { x: 200, y: 470, width: 40, height: 20, speed: 5 };
    difficulty = difficultySelect.value;

    clearInterval(gameInterval);
    gameInterval = setInterval(updateGame, 30);

    window.addEventListener("keydown", movePlayer);
  }

  function movePlayer(e) {
    if (e.key === "ArrowLeft" && player.x > 0) player.x -= player.speed;
    if (e.key === "ArrowRight" && player.x < canvas.width - player.width) player.x += player.speed;
  }

  function updateGame() {
    ctx.clearRect(0, 0, canvas.width, canvas.height);

    // Draw player
    ctx.fillStyle = "blue";
    ctx.fillRect(player.x, player.y, player.width, player.height);

    // Add stars
    if (Math.random() < 0.05) {
      stars.push({ x: Math.random() * 380, y: 0, size: 15 });
    }

    // Add bombs (based on difficulty)
    let bombChance = difficulty === "hard" ? 0.05 : difficulty === "medium" ? 0.03 : 0.01;
    if (Math.random() < bombChance) {
      bombs.push({ x: Math.random() * 380, y: 0, size: 15 });
    }

    // Update stars
    ctx.font = "20px Arial";
    stars.forEach((star, i) => {
      star.y += 3;
      ctx.fillText("⭐", star.x, star.y);
      if (star.y > 500) stars.splice(i, 1);

      if (collision(player, star)) {
        score++;
        stars.splice(i, 1);
      }
    });

    // Update bombs
    bombs.forEach((bomb, i) => {
      bomb.y += 4;
      ctx.fillText("💣", bomb.x, bomb.y);
      if (bomb.y > 500) bombs.splice(i, 1);

      if (collision(player, bomb)) {
        gameOver();
      }
    });

    // Update scoreboard
    scoreEl.textContent = score;
  }

  function collision(rect, obj) {
    return obj.x < rect.x + rect.width &&
           obj.x + obj.size > rect.x &&
           obj.y < rect.y + rect.height &&
           obj.y + obj.size > rect.y;
  }

  function gameOver() {
    clearInterval(gameInterval);
    alert("Game Over! Your score: " + score);

    if (score > highScore) {
      highScore = score;
      localStorage.setItem("highScore", highScore);
      highScoreEl.textContent = highScore;
      alert("🎉 New High Score!");
    }
  }
}
