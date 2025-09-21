/* Arcade Dash — simple endless runner
 - Controls: Space or ArrowUp to jump
 - Score rises with time
 - Obstacles spawn; collision ends game
 - Difficulty affects speed and spawn frequency
 - Highscore persisted in localStorage per difficulty
 - "Pro" (difficult) locked until unlocked via simulated purchase
*/

(() => {
  // Elements
  const canvas = document.getElementById('game-canvas');
  const ctx = canvas.getContext('2d');
  const startBtn = document.getElementById('start-btn');
  const pauseBtn = document.getElementById('pause-btn');
  const resetBtn = document.getElementById('reset-btn');
  const scoreEl = document.getElementById('score');
  const highEl = document.getElementById('highscore');
  const diffBtns = document.querySelectorAll('.diff-btn');
  const overlay = document.getElementById('overlay');
  const overlayClose = document.getElementById('overlay-close');
  const unlockBtn = document.getElementById('unlock-btn');
  const difficultBtn = document.getElementById('difficult-btn');
  const purchaseModal = document.getElementById('purchase-modal');
  const purchaseConfirm = document.getElementById('purchase-confirm');
  const purchaseCancel = document.getElementById('purchase-cancel');
  const yearEl = document.getElementById('year');

  // Game state
  let width = canvas.width;
  let height = canvas.height;
  let running = false;
  let paused = false;
  let lastTime = 0;
  let spawnTimer = 0;
  let spawnInterval = 1500; // ms
  let gravity = 0.9;
  let score = 0;
  let speedMultiplier = 1;
  let obstacles = [];
  let player = { x: 60, y: 0, vy: 0, w: 28, h: 28, grounded: false };
  let difficulty = localStorage.getItem('arcade-diff') || 'easy';
  let highScores = JSON.parse(localStorage.getItem('arcade-highs') || '{}');
  let proUnlocked = localStorage.getItem('arcade-pro') === 'true';

  // audio simple beeps
  function beep(f=440, t=0.05, vol=0.2){
    try{
      const ctx = new (window.AudioContext || window.webkitAudioContext)();
      const o = ctx.createOscillator();
      const g = ctx.createGain();
      o.type = 'sine';
      o.frequency.value = f;
      g.gain.value = vol;
      o.connect(g);
      g.connect(ctx.destination);
      o.start();
      g.gain.exponentialRampToValueAtTime(0.0001, ctx.currentTime + t);
      o.stop(ctx.currentTime + t + 0.02);
    }catch(e){}
  }

  // difficulty config
  const DIFF = {
    easy: { speed: 3, spawn: 1600, gravity: 0.8, scoreRate: 0.01 },
    medium: { speed: 4.5, spawn: 1200, gravity: 0.95, scoreRate: 0.02 },
    hard: { speed: 6.2, spawn: 900, gravity: 1.1, scoreRate: 0.035 }
  };

  // resize canvas to match displayed width (responsive)
  function resizeCanvas(){
    const ratio = canvas.width / canvas.height;
    const displayWidth = canvas.clientWidth;
    canvas.width = Math.max(640, Math.floor(displayWidth));
    canvas.height = Math.floor(canvas.width / ratio);
    width = canvas.width;
    height = canvas.height;
  }
  window.addEventListener('resize', resizeCanvas);
  resizeCanvas();

  // draw utilities
  function clear() {
    ctx.clearRect(0,0,width,height);
  }

  function drawPlayer(){
    ctx.save();
    ctx.fillStyle = '#0b79d0';
    if(proUnlocked) ctx.fillStyle = '#8b2be2'; // pro color
    ctx.fillRect(player.x, player.y, player.w, player.h);
    ctx.restore();
  }

  function drawGround(){
    ctx.save();
    ctx.fillStyle = '#223';
    ctx.fillRect(0, height - 40, width, 40);
    ctx.restore();
  }

  function drawObstacles(){
    ctx.save();
    ctx.fillStyle = '#c62828';
    obstacles.forEach(o => {
      ctx.fillRect(o.x, o.y, o.w, o.h);
    });
    ctx.restore();
  }

  // collision simple AABB
  function collide(a,b){
    return a.x < b.x + b.w && a.x + a.w > b.x && a.y < b.y + b.h && a.y + a.h > b.y;
  }

  // spawn obstacle
  function spawnObstacle(){
    const h = 24 + Math.random()*40;
    const w = 18 + Math.random()*28;
    obstacles.push({ x: width + 10, y: height - 40 - h, w, h });
  }

  // reset game
  function resetGame(){
    running = false;
    paused = false;
    score = 0;
    obstacles = [];
    player.y = height - 40 - player.h;
    player.vy = 0;
    spawnTimer = 0;
    startBtn.disabled = false;
    pauseBtn.disabled = true;
    resetBtn.disabled = true;
    overlay.classList.remove('hidden');
    overlay.querySelector('#overlay-title').textContent = 'Get Ready!';
    overlay.querySelector('#overlay-msg').innerHTML = 'Press <strong>Start</strong> or press <strong>Space</strong> to jump.';
    updateScoreDisplay();
    drawFrame(); // show initial frame
  }

  // start game
  function startGame(){
    const cfg = DIFF[difficulty];
    speedMultiplier = cfg.speed;
    spawnInterval = cfg.spawn;
    gravity = cfg.gravity;
    score = 0;
    running = true;
    paused = false;
    lastTime = performance.now();
    startBtn.disabled = true;
    pauseBtn.disabled = false;
    resetBtn.disabled = false;
    overlay.classList.add('hidden');
    beep(880, 0.04, 0.12);
    requestAnimationFrame(loop);
  }

  // pause toggle
  function togglePause(){
    if(!running) return;
    paused = !paused;
    pauseBtn.textContent = paused ? 'Resume' : 'Pause';
    if(!paused){
      lastTime = performance.now();
      requestAnimationFrame(loop);
    }
  }

  // end game
  function endGame(){
    running = false;
    pauseBtn.disabled = true;
    startBtn.disabled = false;
    // save highscore
    const prevHigh = highScores[difficulty] || 0;
    if(score > prevHigh){
      highScores[difficulty] = Math.floor(score);
      localStorage.setItem('arcade-highs', JSON.stringify(highScores));
      highEl.textContent = highScores[difficulty];
      overlay.querySelector('#overlay-title').textContent = 'New High Score! 🎉';
      overlay.querySelector('#overlay-msg').textContent = `You scored ${Math.floor(score)} — well done!`;
    } else {
      overlay.querySelector('#overlay-title').textContent = 'Game Over';
      overlay.querySelector('#overlay-msg').textContent = `Score: ${Math.floor(score)} — try again!`;
    }
    overlay.classList.remove('hidden');
    beep(220, 0.2, 0.2);
  }

  // update display
  function updateScoreDisplay(){
    scoreEl.textContent = Math.floor(score);
    highEl.textContent = highScores[difficulty] || 0;
  }

  // game loop
  function loop(now){
    if(!running || paused) return;
    const dt = now - lastTime;
    lastTime = now;
    // update
    const cfg = DIFF[difficulty];
    spawnTimer += dt;
    if(spawnTimer > spawnInterval){
      spawnTimer = 0;
      spawnObstacle();
    }
    // player physics
    player.vy += gravity * (dt/16);
    player.y += player.vy;
    if(player.y + player.h >= height - 40){
      player.y = height - 40 - player.h;
      player.vy = 0;
      player.grounded = true;
    } else {
      player.grounded = false;
    }

    // obstacles update
    for(let i = obstacles.length-1; i>=0; i--){
      obstacles[i].x -= (cfg.speed + (score*0.002)) * (dt/16);
      if(obstacles[i].x + obstacles[i].w < -50) obstacles.splice(i,1);
      // collision
      if(collide(player, obstacles[i])){
        endGame();
        return;
      }
    }

    // score increases
    score += cfg.scoreRate * (dt/16);
    updateScoreDisplay();

    // draw
    drawFrame();

    // next
    requestAnimationFrame(loop);
  }

  function drawFrame(){
    clear();
    // sky
    const g = ctx.createLinearGradient(0,0,0,height);
    g.addColorStop(0, '#cceeff');
    g.addColorStop(1, '#ffffff');
    ctx.fillStyle = g;
    ctx.fillRect(0,0,width,height);

    drawGround();
    drawPlayer();
    drawObstacles();

    // small HUD
    ctx.fillStyle = '#333';
    ctx.font = `${16}px sans-serif`;
    ctx.fillText(`Score: ${Math.floor(score)}`, 12, 22);
  }

  // input: jump
  function jump(){
    if(!running){
      startGame();
      return;
    }
    // allow jump only when grounded or small double jump allowance
    if(player.grounded || player.vy > -12){
      player.vy = -12 - (DIFF[difficulty].speed * 0.4);
      player.grounded = false;
      beep(680, 0.03, 0.08);
    }
  }

  // difficulty button handler
  function setDifficulty(diff){
    if(diff === 'hard' && !proUnlocked){
      // show locked visual
      difficultBtn.classList.add('locked');
      purchaseModal.classList.add('hidden');
      purchaseModal.classList.remove('hidden'); // not necessary; just ensuring no-op
      // show purchase modal
      purchaseModal.classList.remove('hidden');
      return;
    }
    difficulty = diff;
    localStorage.setItem('arcade-diff', diff);
    diffBtns.forEach(b => b.classList.toggle('active', b.dataset.diff === diff));
    highEl.textContent = highScores[difficulty] || 0;
    updateScoreDisplay();
  }

  // unlock pro simulated
  function openPurchase(){
    purchaseModal.classList.remove('hidden');
  }
  function closePurchase(){
    purchaseModal.classList.add('hidden');
  }
  function confirmPurchase(){
    // simulate success
    proUnlocked = true;
    localStorage.setItem('arcade-pro', 'true');
    difficultBtn.classList.remove('locked');
    closePurchase();
    // user feedback
    alert('Pro unlocked! Difficult mode is now available.');
    beep(1200, 0.06, 0.14);
  }

  // keyboard listeners
  window.addEventListener('keydown', (e) => {
    if(e.code === 'Space' || e.code === 'ArrowUp') {
      e.preventDefault();
      jump();
    } else if(e.code === 'KeyP'){
      togglePause();
    }
  });

  // UI event bindings
  startBtn.addEventListener('click', () => startGame());
  pauseBtn.addEventListener('click', () => togglePause());
  resetBtn.addEventListener('click', () => resetGame());
  overlayClose.addEventListener('click', () => {
    overlay.classList.add('hidden');
    startGame();
  });

  diffBtns.forEach(b => {
    b.addEventListener('click', (e) => {
      const d = b.dataset.diff;
      if(d === 'hard' && !proUnlocked){
        openPurchase();
        return;
      }
      setDifficulty(d);
    });
  });

  unlockBtn.addEventListener('click', openPurchase);
  purchaseCancel.addEventListener('click', closePurchase);
  purchaseConfirm.addEventListener('click', confirmPurchase);

  // initialize UI state
  yearEl && (yearEl.textContent = new Date().getFullYear());
  // highlight selected diff
  diffBtns.forEach(b => b.classList.toggle('active', b.dataset.diff === difficulty));
  // show pro locked if not unlocked
  if(!proUnlocked) difficultBtn.classList.add('locked'); else difficultBtn.classList.remove('locked');
  highEl.textContent = highScores[difficulty] || 0;

  // place player on ground initially
  player.y = height - 40 - player.h;
  drawFrame();
  overlay.classList.remove('hidden');

})();
