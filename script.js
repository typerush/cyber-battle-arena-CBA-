// Sound System using Web Audio API
class SoundSystem {
  constructor() {
    this.audioContext = null;
    this.sounds = {};
    this.enabled = true;
    this.initialized = false;
  }
  
  init() {
    if (this.initialized) return;
    
    try {
      window.AudioContext = window.AudioContext || window.webkitAudioContext;
      this.audioContext = new AudioContext();
      this.initialized = true;
      this.createSounds();
    } catch (e) {
      console.error('Web Audio API not supported');
    }
  }
  
  createSounds() {
    // Create sound effects using Web Audio API
    this.sounds.shoot = () => this.playTone(800, 0.1, 'square');
    this.sounds.hit = () => this.playNoise(0.2);
    this.sounds.explosion = () => this.playExplosion();
    this.sounds.powerup = () => this.playTone(1200, 0.3, 'sine');
    this.sounds.levelUp = () => this.playLevelUp();
    this.sounds.special = () => this.playSpecial();
  }
  
  playTone(frequency, duration, type = 'sine') {
    if (!this.enabled || !this.audioContext) return;
    
    const oscillator = this.audioContext.createOscillator();
    const gainNode = this.audioContext.createGain();
    
    oscillator.connect(gainNode);
    gainNode.connect(this.audioContext.destination);
    
    oscillator.frequency.value = frequency;
    oscillator.type = type;
    
    gainNode.gain.setValueAtTime(0.3, this.audioContext.currentTime);
    gainNode.gain.exponentialRampToValueAtTime(0.01, this.audioContext.currentTime + duration);
    
    oscillator.start(this.audioContext.currentTime);
    oscillator.stop(this.audioContext.currentTime + duration);
  }
  
  playNoise(duration) {
    if (!this.enabled || !this.audioContext) return;
    
    const bufferSize = this.audioContext.sampleRate * duration;
    const buffer = this.audioContext.createBuffer(1, bufferSize, this.audioContext.sampleRate);
    const output = buffer.getChannelData(0);
    
    for (let i = 0; i < bufferSize; i++) {
      output[i] = Math.random() * 2 - 1;
    }
    
    const whiteNoise = this.audioContext.createBufferSource();
    const gainNode = this.audioContext.createGain();
    
    whiteNoise.buffer = buffer;
    whiteNoise.connect(gainNode);
    gainNode.connect(this.audioContext.destination);
    
    gainNode.gain.setValueAtTime(0.5, this.audioContext.currentTime);
    gainNode.gain.exponentialRampToValueAtTime(0.01, this.audioContext.currentTime + duration);
    
    whiteNoise.start(this.audioContext.currentTime);
  }
  
  playExplosion() {
    if (!this.enabled || !this.audioContext) return;
    
    this.playNoise(0.3);
    this.playTone(100, 0.5, 'sawtooth');
  }
  
  playLevelUp() {
    if (!this.enabled || !this.audioContext) return;
    
    const notes = [523, 659, 784, 1047]; // C, E, G, C
    notes.forEach((freq, i) => {
      setTimeout(() => this.playTone(freq, 0.3, 'sine'), i * 100);
    });
  }
  
  playSpecial() {
    if (!this.enabled || !this.audioContext) return;
    
    for (let i = 0; i < 5; i++) {
      setTimeout(() => this.playTone(200 + i * 100, 0.2, 'square'), i * 50);
    }
  }
  
  toggle() {
    this.enabled = !this.enabled;
    return this.enabled;
  }
}

// Leaderboard System
class Leaderboard {
  constructor() {
    this.storageKey = 'cyberBattleLeaderboard';
    this.maxEntries = 5;
  }
  
  getLeaderboard() {
    const data = localStorage.getItem(this.storageKey);
    return data ? JSON.parse(data) : [];
  }
  
  saveScore(name, score, wave) {
    const leaderboard = this.getLeaderboard();
    const newEntry = {
      name: name || 'Anonymous',
      score: score,
      wave: wave,
      date: new Date().toISOString()
    };
    
    leaderboard.push(newEntry);
    leaderboard.sort((a, b) => b.score - a.score);
    
    // Keep only top 5
    if (leaderboard.length > this.maxEntries) {
      leaderboard.splice(this.maxEntries);
    }
    
    localStorage.setItem(this.storageKey, JSON.stringify(leaderboard));
    return leaderboard;
  }
  
  isHighScore(score) {
    const leaderboard = this.getLeaderboard();
    if (leaderboard.length < this.maxEntries) return true;
    return score > leaderboard[leaderboard.length - 1].score;
  }
  
  getRank(score) {
    const leaderboard = this.getLeaderboard();
    for (let i = 0; i < leaderboard.length; i++) {
      if (score > leaderboard[i].score) return i + 1;
    }
    return leaderboard.length + 1;
  }
}

// Initialize systems
const soundSystem = new SoundSystem();
const leaderboard = new Leaderboard();

// Game Variables
const arena = document.getElementById("arena");
const player = document.getElementById("player");
const shield = document.getElementById("shield");
const scoreDisplay = document.getElementById("score");
const waveDisplay = document.getElementById("wave");
const enemiesDisplay = document.getElementById("enemies");
const playerHealth = document.getElementById("playerHealth");
const healthText = document.getElementById("healthText");
const startMenu = document.getElementById("startMenu");
const gameOverMenu = document.getElementById("gameOverMenu");
const nameInputMenu = document.getElementById("nameInputMenu");
const leaderboardMenu = document.getElementById("leaderboardMenu");
const startBtn = document.getElementById("startBtn");
const restartBtn = document.getElementById("restartBtn");
const waveIndicator = document.getElementById("waveIndicator");
const specialCooldown = document.getElementById("specialCooldown");
const soundToggle = document.getElementById("soundToggle");
const comboIndicator = document.getElementById("comboIndicator");
const levelUpEffect = document.getElementById("levelUpEffect");
const pauseIndicator = document.getElementById("pauseIndicator");
const playerNameInput = document.getElementById("playerNameInput");
const saveScoreBtn = document.getElementById("saveScoreBtn");
const skipSaveBtn = document.getElementById("skipSaveBtn");
const viewLeaderboardBtn = document.getElementById("viewLeaderboardBtn");
const viewLeaderboardFromGameOverBtn = document.getElementById("viewLeaderboardFromGameOverBtn");
const backFromLeaderboardBtn = document.getElementById("backFromLeaderboardBtn");
const leaderboardList = document.getElementById("leaderboardList");
const sideLeaderboardList = document.getElementById("sideLeaderboardList");
const leaderboardPanel = document.getElementById("leaderboardPanel");
const leaderboardToggle = document.getElementById("leaderboardToggle");
const mobileKeyHints = document.getElementById("mobileKeyHints");
const successMessage = document.getElementById("successMessage");
const encouragementMessage = document.getElementById("encouragementMessage");
const banglaQuote = document.getElementById("banglaQuote");

// Game State
let gameState = {
  playerX: 375,
  playerY: 260,
  playerHealth: 100,
  playerMaxHealth: 100,
  playerSpeed: 5,
  score: 0,
  wave: 1,
  enemies: [],
  projectiles: [],
  powerUps: [],
  particles: [],
  isRunning: false,
  isPaused: false,
  highScore: 0,
  lastShot: 0,
  shotCooldown: 250,
  specialCooldownTime: 0,
  specialCooldownMax: 5000,
  hasShield: false,
  shieldDuration: 0,
  rapidFire: false,
  rapidFireDuration: 0,
  enemySpawnTimer: 0,
  powerUpSpawnTimer: 0,
  waveEnemies: 5,
  enemiesKilled: 0,
  combo: 0,
  comboTimer: 0,
  level: 1,
  experience: 0,
  experienceToNext: 100,
  pendingScore: null,
  lastEncouragement: 0
};

// Enemy types configuration
const enemyTypes = {
  basic: {
    health: 20,
    speed: 2,
    damage: 10,
    score: 100,
    color: '#ff0066',
    shootCooldown: 2000,
    experience: 10
  },
  fast: {
    health: 10,
    speed: 4,
    damage: 5,
    score: 150,
    color: '#ffff00',
    shootCooldown: 1500,
    experience: 15
  },
  tank: {
    health: 50,
    speed: 1,
    damage: 20,
    score: 300,
    color: '#ff00ff',
    shootCooldown: 3000,
    experience: 30
  },
  boss: {
    health: 200,
    speed: 1.5,
    damage: 30,
    score: 1000,
    color: '#ff0000',
    shootCooldown: 1000,
    experience: 100
  }
};

// Encouraging messages
const encouragingMessages = [
  "Amazing skills! Keep it up!",
  "You're playing really well!",
  "Incredible reflexes!",
  "You're a true warrior!",
  "Outstanding performance!",
  "Keep fighting, you're doing great!",
  "Your skills are impressive!",
  "You're on fire today!",
  "Fantastic gameplay!",
  "You're unstoppable!"
];

// Bangla motivational quotes
const banglaQuotes = [
  "হার মানে পরাজয় নয়, আবার চেষ্টা করার সাহস।",
  "প্রতিটি যুদ্ধ তোমাকে আরও শক্তিশালী করে।",
  "কখনও হাল ছাড়ো না, বিজয় তোমার অপেক্ষায়।",
  "তুমি একা নও, সাহস তোমার সাথে আছে।",
  "আজকের পরাজয় আগামীকালের বিজয়ের পথ দেখায়।",
  "যোদ্ধা হিসেবে জন্ম নিয়েছ, জয় তোমারই।",
  "শক্তির চেয়ে মনের জয় বড়।",
  "প্রতিটি পদক্ষেপ তোমাকে লক্ষ্যের কাছাকাছি নিয়ে যায়।",
  "তুমি যা ভাবো, তাই হতে পারো।",
  "অসম্ভব শব্দটি অজ্ঞানদের অভিধানে থাকে।"
];

// Update high score display
function updateHighScoreDisplay() {
  const topScore = leaderboard.getLeaderboard()[0];
  const highScore = topScore ? topScore.score : 0;
  document.getElementById('highScore').textContent = highScore;
  document.getElementById('gameOverHighScore').textContent = highScore;
}

// Display leaderboard
function displayLeaderboard() {
  const leaderboardData = leaderboard.getLeaderboard();
  leaderboardList.innerHTML = '';
  sideLeaderboardList.innerHTML = '';
  
  if (leaderboardData.length === 0) {
    leaderboardList.innerHTML = '<li class="leaderboard-item">No scores yet!</li>';
    sideLeaderboardList.innerHTML = '<li class="leaderboard-item">No scores yet!</li>';
    return;
  }
  
  leaderboardData.forEach((entry, index) => {
    const li = document.createElement("li");
    li.className = "leaderboard-item";
    
    // Add special classes for top 3
    if (index === 0) li.classList.add('gold');
    else if (index === 1) li.classList.add('silver');
    else if (index === 2) li.classList.add('bronze');
    
    li.innerHTML = `
      <span class="leaderboard-rank">#${index + 1}</span>
      <span class="leaderboard-name">${entry.name}</span>
      <span class="leaderboard-score">${entry.score}</span>
    `;
    
    leaderboardList.appendChild(li.cloneNode(true));
    sideLeaderboardList.appendChild(li);
  });
}

// Show success message
function showSuccessMessage() {
  successMessage.style.display = 'block';
  setTimeout(() => {
    successMessage.style.display = 'none';
  }, 2000);
}

// Show encouraging message
function showEncouragement() {
  const now = Date.now();
  if (now - gameState.lastEncouragement < 5000) return; // Don't show too frequently
  
  const message = encouragingMessages[Math.floor(Math.random() * encouragingMessages.length)];
  encouragementMessage.textContent = message;
  encouragementMessage.style.display = 'block';
  gameState.lastEncouragement = now;
  
  setTimeout(() => {
    encouragementMessage.style.display = 'none';
  }, 2000);
}

// Show Bangla quote
function showBanglaQuote() {
  const quote = banglaQuotes[Math.floor(Math.random() * banglaQuotes.length)];
  banglaQuote.textContent = quote;
  banglaQuote.style.display = 'block';
  
  setTimeout(() => {
    banglaQuote.style.display = 'none';
  }, 3000);
}

// Controls
const keys = {};
document.addEventListener("keydown", e => {
  keys[e.key] = true;
  
  // Handle pause
  if (e.key === 'p' || e.key === 'P') {
    if (gameState.isRunning) {
      togglePause();
    }
  }
  
  if (e.key === ' ') {
    e.preventDefault();
    shoot();
  }
  if (e.key === 'x' || e.key === 'X') {
    specialAttack();
  }
});

document.addEventListener("keyup", e => {
  keys[e.key] = false;
});

// Touch/Mouse controls
document.getElementById("leftBtn").addEventListener("touchstart", () => keys['ArrowLeft'] = true);
document.getElementById("leftBtn").addEventListener("touchend", () => keys['ArrowLeft'] = false);
document.getElementById("rightBtn").addEventListener("touchstart", () => keys['ArrowRight'] = true);
document.getElementById("rightBtn").addEventListener("touchend", () => keys['ArrowRight'] = false);
document.getElementById("upBtn").addEventListener("touchstart", () => keys['ArrowUp'] = true);
document.getElementById("upBtn").addEventListener("touchend", () => keys['ArrowUp'] = false);
document.getElementById("downBtn").addEventListener("touchstart", () => keys['ArrowDown'] = true);
document.getElementById("downBtn").addEventListener("touchend", () => keys['ArrowDown'] = false);
document.getElementById("fireBtn").addEventListener("touchstart", () => keys[' '] = true);
document.getElementById("fireBtn").addEventListener("touchend", () => keys[' '] = false);
document.getElementById("specialBtn").addEventListener("click", specialAttack);

// Mouse controls
document.getElementById("leftBtn").addEventListener("mousedown", () => keys['ArrowLeft'] = true);
document.getElementById("leftBtn").addEventListener("mouseup", () => keys['ArrowLeft'] = false);
document.getElementById("rightBtn").addEventListener("mousedown", () => keys['ArrowRight'] = true);
document.getElementById("rightBtn").addEventListener("mouseup", () => keys['ArrowRight'] = false);
document.getElementById("upBtn").addEventListener("mousedown", () => keys['ArrowUp'] = true);
document.getElementById("upBtn").addEventListener("mouseup", () => keys['ArrowUp'] = false);
document.getElementById("downBtn").addEventListener("mousedown", () => keys['ArrowDown'] = true);
document.getElementById("downBtn").addEventListener("mouseup", () => keys['ArrowDown'] = false);
document.getElementById("fireBtn").addEventListener("mousedown", () => keys[' '] = true);
document.getElementById("fireBtn").addEventListener("mouseup", () => keys[' '] = false);

// Sound toggle
soundToggle.addEventListener("click", () => {
  const enabled = soundSystem.toggle();
  soundToggle.textContent = enabled ? '🔊' : '🔇';
  soundToggle.classList.toggle('muted', !enabled);
});

// Leaderboard toggle
leaderboardToggle.addEventListener("click", () => {
  leaderboardPanel.classList.toggle('collapsed');
});

// Menu navigation
viewLeaderboardBtn.addEventListener("click", () => {
  startMenu.style.display = 'none';
  leaderboardMenu.style.display = 'flex';
  displayLeaderboard();
});

viewLeaderboardFromGameOverBtn.addEventListener("click", () => {
  gameOverMenu.style.display = 'none';
  leaderboardMenu.style.display = 'flex';
  displayLeaderboard();
});

backFromLeaderboardBtn.addEventListener("click", () => {
  leaderboardMenu.style.display = 'none';
  startMenu.style.display = 'flex';
});

// Name input handling
saveScoreBtn.addEventListener("click", saveScore);
skipSaveBtn.addEventListener("click", () => {
  nameInputMenu.style.display = 'none';
  gameOverMenu.style.display = 'flex';
  showBanglaQuote(); // Show Bangla quote when skipping score entry
});

playerNameInput.addEventListener("keypress", (e) => {
  if (e.key === 'Enter') {
    saveScore();
  }
});

function saveScore() {
  const name = playerNameInput.value.trim();
  if (gameState.pendingScore) {
    leaderboard.saveScore(name, gameState.pendingScore.score, gameState.pendingScore.wave);
    updateHighScoreDisplay();
    displayLeaderboard();
    showSuccessMessage();
  }
  
  nameInputMenu.style.display = 'none';
  gameOverMenu.style.display = 'flex';
  showBanglaQuote(); // Show Bangla quote after saving score
}

// Game Functions
function togglePause() {
  gameState.isPaused = !gameState.isPaused;
  pauseIndicator.classList.toggle('show', gameState.isPaused);
  
  if (!gameState.isPaused) {
    gameLoop();
  }
}

function shoot() {
  if (!gameState.isRunning || gameState.isPaused) return;
  
  const now = Date.now();
  const cooldown = gameState.rapidFire ? 100 : gameState.shotCooldown;
  
  if (now - gameState.lastShot < cooldown) return;
  
  gameState.lastShot = now;
  soundSystem.sounds.shoot();
  
  const projectile = document.createElement("div");
  projectile.className = "projectile player";
  projectile.style.left = (gameState.playerX + 17) + 'px';
  projectile.style.top = (gameState.playerY - 10) + 'px';
  
  arena.appendChild(projectile);
  gameState.projectiles.push({
    element: projectile,
    x: gameState.playerX + 17,
    y: gameState.playerY - 10,
    vx: 0,
    vy: -10,
    damage: 10,
    isPlayer: true
  });
  
  player.classList.add('attacking');
  setTimeout(() => player.classList.remove('attacking'), 300);
  
  // Create muzzle flash effect
  createMuzzleFlash(gameState.playerX + 25, gameState.playerY);
}

function specialAttack() {
  if (!gameState.isRunning || gameState.isPaused) return;
  if (gameState.specialCooldownTime > 0) return;
  
  gameState.specialCooldownTime = gameState.specialCooldownMax;
  soundSystem.sounds.special();
  
  // Create multiple projectiles in a circle
  for (let i = 0; i < 8; i++) {
    const angle = (i * Math.PI * 2) / 8;
    const projectile = document.createElement("div");
    projectile.className = "projectile special";
    projectile.style.left = (gameState.playerX + 15) + 'px';
    projectile.style.top = (gameState.playerY + 15) + 'px';
    
    arena.appendChild(projectile);
    gameState.projectiles.push({
      element: projectile,
      x: gameState.playerX + 15,
      y: gameState.playerY + 15,
      vx: Math.cos(angle) * 8,
      vy: Math.sin(angle) * 8,
      damage: 50,
      isPlayer: true
    });
  }
  
  // Screen shake effect
  arena.style.animation = 'shake 0.3s';
  setTimeout(() => arena.style.animation = '', 300);
  
  // Create special effect around player
  createSpecialEffect(gameState.playerX + 25, gameState.playerY + 25);
}

function spawnEnemy(type = 'basic') {
  const enemy = document.createElement("div");
  enemy.className = `enemy ${type}`;
  
  // Random spawn position on edges
  const side = Math.floor(Math.random() * 4);
  let x, y;
  
  switch(side) {
    case 0: // top
      x = Math.random() * 750;
      y = -50;
      break;
    case 1: // right
      x = 800;
      y = Math.random() * 450;
      break;
    case 2: // bottom
      x = Math.random() * 750;
      y = 500;
      break;
    case 3: // left
      x = -50;
      y = Math.random() * 450;
      break;
  }
  
  enemy.style.left = x + 'px';
  enemy.style.top = y + 'px';
  
  arena.appendChild(enemy);
  
  const enemyData = {
    element: enemy,
    x: x,
    y: y,
    type: type,
    health: enemyTypes[type].health,
    maxHealth: enemyTypes[type].health,
    speed: enemyTypes[type].speed,
    damage: enemyTypes[type].damage,
    score: enemyTypes[type].score,
    experience: enemyTypes[type].experience,
    lastShot: 0,
    shootCooldown: enemyTypes[type].shootCooldown
  };
  
  gameState.enemies.push(enemyData);
}

function spawnPowerUp() {
  const types = ['health', 'rapid', 'shield'];
  const type = types[Math.floor(Math.random() * types.length)];
  
  const powerUp = document.createElement("div");
  powerUp.className = `powerup ${type}`;
  powerUp.style.left = Math.random() * 750 + 'px';
  powerUp.style.top = Math.random() * 450 + 'px';
  powerUp.dataset.type = type;
  
  arena.appendChild(powerUp);
  gameState.powerUps.push(powerUp);
}

function createExplosion(x, y, color = '#ffff00') {
  const explosion = document.createElement("div");
  explosion.className = "explosion";
  explosion.style.left = x + 'px';
  explosion.style.top = y + 'px';
  
  for (let i = 0; i < 15; i++) {
    const particle = document.createElement("div");
    particle.className = "explosion-particle";
    particle.style.background = `radial-gradient(circle, ${color} 0%, #ff0000 100%)`;
    particle.style.setProperty('--x', (Math.random() - 0.5) * 100 + 'px');
    particle.style.setProperty('--y', (Math.random() - 0.5) * 100 + 'px');
    explosion.appendChild(particle);
  }
  
  arena.appendChild(explosion);
  setTimeout(() => explosion.remove(), 600);
  
  // Create additional particles
  for (let i = 0; i < 10; i++) {
    createParticle(x + 25, y + 25, color);
  }
}

function createParticle(x, y, color) {
  const particle = document.createElement("div");
  particle.className = "particle";
  particle.style.left = x + 'px';
  particle.style.top = y + 'px';
  particle.style.background = color;
  
  const angle = Math.random() * Math.PI * 2;
  const speed = Math.random() * 3 + 1;
  const vx = Math.cos(angle) * speed;
  const vy = Math.sin(angle) * speed;
  
  arena.appendChild(particle);
  
  let opacity = 1;
  const animate = () => {
    x += vx;
    y += vy;
    opacity -= 0.02;
    
    particle.style.left = x + 'px';
    particle.style.top = y + 'px';
    particle.style.opacity = opacity;
    
    if (opacity > 0) {
      requestAnimationFrame(animate);
    } else {
      particle.remove();
    }
  };
  
  requestAnimationFrame(animate);
}

function createMuzzleFlash(x, y) {
  const flash = document.createElement("div");
  flash.style.position = "absolute";
  flash.style.left = x + 'px';
  flash.style.top = y + 'px';
  flash.style.width = "20px";
  flash.style.height = "20px";
  flash.style.background = "radial-gradient(circle, rgba(255,255,255,1) 0%, rgba(255,255,0,0.8) 50%, transparent 100%)";
  flash.style.borderRadius = "50%";
  flash.style.zIndex = "15";
  flash.style.pointerEvents = "none";
  
  arena.appendChild(flash);
  
  let scale = 1;
  let opacity = 1;
  
  const animate = () => {
    scale += 0.2;
    opacity -= 0.1;
    
    flash.style.transform = `translate(-50%, -50%) scale(${scale})`;
    flash.style.opacity = opacity;
    
    if (opacity > 0) {
      requestAnimationFrame(animate);
    } else {
      flash.remove();
    }
  };
  
  requestAnimationFrame(animate);
}

function createSpecialEffect(x, y) {
  const effect = document.createElement("div");
  effect.style.position = "absolute";
  effect.style.left = x + 'px';
  effect.style.top = y + 'px';
  effect.style.width = "100px";
  effect.style.height = "100px";
  effect.style.background = "radial-gradient(circle, rgba(255,255,0,0.8) 0%, rgba(255,165,0,0.5) 50%, transparent 100%)";
  effect.style.borderRadius = "50%";
  effect.style.zIndex = "15";
  effect.style.pointerEvents = "none";
  effect.style.transform = "translate(-50%, -50%)";
  
  arena.appendChild(effect);
  
  let scale = 0.5;
  let opacity = 1;
  
  const animate = () => {
    scale += 0.1;
    opacity -= 0.05;
    
    effect.style.transform = `translate(-50%, -50%) scale(${scale})`;
    effect.style.opacity = opacity;
    
    if (opacity > 0) {
      requestAnimationFrame(animate);
    } else {
      effect.remove();
    }
  };
  
  requestAnimationFrame(animate);
}

function showDamage(x, y, damage) {
  const damageText = document.createElement("div");
  damageText.className = "damage-text";
  damageText.textContent = '-' + damage;
  damageText.style.left = x + 'px';
  damageText.style.top = y + 'px';
  
  arena.appendChild(damageText);
  setTimeout(() => damageText.remove(), 1000);
}

function showWaveIndicator(text) {
  waveIndicator.textContent = text;
  waveIndicator.classList.add('show');
  setTimeout(() => waveIndicator.classList.remove('show'), 2000);
}

function showComboIndicator() {
  comboIndicator.textContent = `COMBO x${gameState.combo}!`;
  comboIndicator.classList.add('show');
  setTimeout(() => comboIndicator.classList.remove('show'), 1000);
}

function showLevelUpEffect() {
  levelUpEffect.classList.add('show');
  setTimeout(() => levelUpEffect.classList.remove('show'), 1000);
}

function checkCollision(obj1, obj2) {
  const rect1 = obj1.getBoundingClientRect();
  const rect2 = obj2.getBoundingClientRect();
  
  return !(rect1.right < rect2.left || 
           rect1.left > rect2.right || 
           rect1.bottom < rect2.top || 
           rect1.top > rect2.bottom);
}

function updateUI() {
  scoreDisplay.textContent = gameState.score;
  waveDisplay.textContent = gameState.wave;
  enemiesDisplay.textContent = gameState.enemies.length;
  
  const healthPercent = (gameState.playerHealth / gameState.playerMaxHealth) * 100;
  playerHealth.style.width = healthPercent + '%';
  healthText.textContent = `${gameState.playerHealth}/${gameState.playerMaxHealth}`;
  
  // Change health bar color based on health
  if (healthPercent < 30) {
    playerHealth.style.background = 'linear-gradient(90deg, #ff0000 0%, #ff4444 100%)';
  } else if (healthPercent < 60) {
    playerHealth.style.background = 'linear-gradient(90deg, #ff8800 0%, #ffaa00 100%)';
  } else {
    playerHealth.style.background = 'linear-gradient(90deg, #00ff00 0%, #44ff44 100%)';
  }
  
  // Update special cooldown
  const cooldownPercent = 1 - (gameState.specialCooldownTime / gameState.specialCooldownMax);
  specialCooldown.style.width = (cooldownPercent * 100) + '%';
}

function startGame() {
  soundSystem.init();
  startMenu.style.display = 'none';
  gameOverMenu.style.display = 'none';
  resetGame();
  gameState.isRunning = true;
  gameState.isPaused = false;
  showWaveIndicator(`WAVE ${gameState.wave}`);
  gameLoop();
}

function resetGame() {
  gameState.playerX = 375;
  gameState.playerY = 260;
  gameState.playerHealth = 100;
  gameState.playerMaxHealth = 100;
  gameState.score = 0;
  gameState.wave = 1;
  gameState.enemies = [];
  gameState.projectiles = [];
  gameState.powerUps = [];
  gameState.particles = [];
  gameState.specialCooldownTime = 0;
  gameState.hasShield = false;
  gameState.shieldDuration = 0;
  gameState.rapidFire = false;
  gameState.rapidFireDuration = 0;
  gameState.waveEnemies = 5;
  gameState.enemiesKilled = 0;
  gameState.combo = 0;
  gameState.comboTimer = 0;
  gameState.level = 1;
  gameState.experience = 0;
  gameState.experienceToNext = 100;
  gameState.pendingScore = null;
  gameState.lastEncouragement = 0;
  
  // Clear arena
  document.querySelectorAll('.enemy, .projectile, .powerup, .particle').forEach(el => el.remove());
  
  updateUI();
}

function gameOver() {
  gameState.isRunning = false;
  createExplosion(gameState.playerX, gameState.playerY, '#00ffff');
  soundSystem.sounds.explosion();
  
  // Store score for potential leaderboard entry
  gameState.pendingScore = {
    score: gameState.score,
    wave: gameState.wave
  };
  
  document.getElementById('finalScore').textContent = gameState.score;
  document.getElementById('finalWave').textContent = gameState.wave;
  
  // Show Bangla quote after game over
  setTimeout(() => {
    showBanglaQuote();
  }, 1500);
  
  // Check if it's a high score
  if (leaderboard.isHighScore(gameState.score)) {
    setTimeout(() => {
      nameInputMenu.style.display = 'flex';
      playerNameInput.value = '';
      playerNameInput.focus();
    }, 1000);
  } else {
    setTimeout(() => {
      gameOverMenu.style.display = 'flex';
    }, 1000);
  }
}

function gameLoop() {
  if (!gameState.isRunning || gameState.isPaused) return;
  
  // Player movement
  if (keys['ArrowLeft'] && gameState.playerX > 0) {
    gameState.playerX -= gameState.playerSpeed;
  }
  if (keys['ArrowRight'] && gameState.playerX < 750) {
    gameState.playerX += gameState.playerSpeed;
  }
  if (keys['ArrowUp'] && gameState.playerY > 0) {
    gameState.playerY -= gameState.playerSpeed;
  }
  if (keys['ArrowDown'] && gameState.playerY < 450) {
    gameState.playerY += gameState.playerSpeed;
  }
  
  player.style.left = gameState.playerX + 'px';
  player.style.top = gameState.playerY + 'px';
  
  // Update shield position
  if (gameState.hasShield) {
    shield.style.display = 'block';
    shield.style.left = (gameState.playerX - 10) + 'px';
    shield.style.top = (gameState.playerY - 10) + 'px';
    gameState.shieldDuration--;
    if (gameState.shieldDuration <= 0) {
      gameState.hasShield = false;
      shield.style.display = 'none';
    }
  }
  
  // Update rapid fire
  if (gameState.rapidFire) {
    gameState.rapidFireDuration--;
    if (gameState.rapidFireDuration <= 0) {
      gameState.rapidFire = false;
    }
  }
  
  // Update special cooldown
  if (gameState.specialCooldownTime > 0) {
    gameState.specialCooldownTime -= 16; // Approximate frame time
  }
  
  // Update combo timer
  if (gameState.comboTimer > 0) {
    gameState.comboTimer--;
    if (gameState.comboTimer === 0) {
      gameState.combo = 0;
    }
  }
  
  // Auto shoot
  if (keys[' ']) {
    shoot();
  }
  
  // Spawn enemies
  gameState.enemySpawnTimer++;
  if (gameState.enemySpawnTimer > 120 && gameState.enemies.length < gameState.waveEnemies) {
    let enemyType = 'basic';
    if (gameState.wave > 3 && Math.random() < 0.3) enemyType = 'fast';
    if (gameState.wave > 5 && Math.random() < 0.2) enemyType = 'tank';
    if (gameState.wave % 5 === 0 && gameState.enemies.length === 0) enemyType = 'boss';
    
    spawnEnemy(enemyType);
    gameState.enemySpawnTimer = 0;
  }
  
  // Spawn power-ups
  gameState.powerUpSpawnTimer++;
  if (gameState.powerUpSpawnTimer > 600) {
    spawnPowerUp();
    gameState.powerUpSpawnTimer = 0;
  }
  
  // Update enemies
  gameState.enemies = gameState.enemies.filter(enemy => {
    // Move towards player
    const dx = gameState.playerX - enemy.x;
    const dy = gameState.playerY - enemy.y;
    const distance = Math.sqrt(dx * dx + dy * dy);
    
    if (distance > 50) {
      enemy.x += (dx / distance) * enemy.speed;
      enemy.y += (dy / distance) * enemy.speed;
    }
    
    enemy.element.style.left = enemy.x + 'px';
    enemy.element.style.top = enemy.y + 'px';
    
    // Enemy shooting
    const now = Date.now();
    if (now - enemy.lastShot > enemy.shootCooldown && distance < 300) {
      enemy.lastShot = now;
      
      const projectile = document.createElement("div");
      projectile.className = "projectile enemy";
      projectile.style.left = (enemy.x + 15) + 'px';
      projectile.style.top = (enemy.y + 15) + 'px';
      
      arena.appendChild(projectile);
      gameState.projectiles.push({
        element: projectile,
        x: enemy.x + 15,
        y: enemy.y + 15,
        vx: (dx / distance) * 5,
        vy: (dy / distance) * 5,
        damage: enemy.damage,
        isPlayer: false
      });
    }
    
    // Check collision with player
    if (checkCollision(enemy.element, player)) {
      if (!gameState.hasShield) {
        gameState.playerHealth -= enemy.damage;
        showDamage(gameState.playerX, gameState.playerY, enemy.damage);
        createExplosion(enemy.x, enemy.y, enemyTypes[enemy.type].color);
        soundSystem.sounds.hit();
        
        if (gameState.playerHealth <= 0) {
          gameOver();
          return false;
        }
      } else {
        createExplosion(enemy.x, enemy.y, '#00ffff');
        soundSystem.sounds.hit();
      }
      
      enemy.element.remove();
      return false;
    }
    
    return true;
  });
  
  // Update projectiles
  gameState.projectiles = gameState.projectiles.filter(projectile => {
    projectile.x += projectile.vx;
    projectile.y += projectile.vy;
    
    projectile.element.style.left = projectile.x + 'px';
    projectile.element.style.top = projectile.y + 'px';
    
    // Check if projectile is out of bounds
    if (projectile.x < -20 || projectile.x > 820 || projectile.y < -20 || projectile.y > 520) {
      projectile.element.remove();
      return false;
    }
    
    if (projectile.isPlayer) {
      // Check collision with enemies
      for (let i = 0; i < gameState.enemies.length; i++) {
        const enemy = gameState.enemies[i];
        if (checkCollision(projectile.element, enemy.element)) {
          enemy.health -= projectile.damage;
          showDamage(enemy.x, enemy.y, projectile.damage);
          enemy.element.classList.add('hit');
          setTimeout(() => enemy.element.classList.remove('hit'), 300);
          soundSystem.sounds.hit();
          
          if (enemy.health <= 0) {
            gameState.score += enemy.score * (1 + gameState.combo * 0.1);
            gameState.experience += enemy.experience;
            gameState.enemiesKilled++;
            
            // Update combo
            gameState.combo++;
            gameState.comboTimer = 120;
            if (gameState.combo > 1) {
              showComboIndicator();
            }
            
            // Check for level up
            if (gameState.experience >= gameState.experienceToNext) {
              gameState.level++;
              gameState.experience = 0;
              gameState.experienceToNext = gameState.level * 100;
              gameState.playerMaxHealth += 10;
              gameState.playerHealth = gameState.playerMaxHealth;
              showLevelUpEffect();
              soundSystem.sounds.levelUp();
            }
            
            // Show encouragement for good performance
            if (gameState.combo >= 5 || gameState.score > 1000) {
              showEncouragement();
            }
            
            createExplosion(enemy.x, enemy.y, enemyTypes[enemy.type].color);
            soundSystem.sounds.explosion();
            enemy.element.remove();
            gameState.enemies.splice(i, 1);
          }
          
          projectile.element.remove();
          return false;
        }
      }
    } else {
      // Check collision with player
      if (checkCollision(projectile.element, player)) {
        if (!gameState.hasShield) {
          gameState.playerHealth -= projectile.damage;
          showDamage(gameState.playerX, gameState.playerY, projectile.damage);
          soundSystem.sounds.hit();
          
          if (gameState.playerHealth <= 0) {
            gameOver();
            return false;
          }
        }
        
        projectile.element.remove();
        return false;
      }
    }
    
    return true;
  });
  
  // Update power-ups
  gameState.powerUps = gameState.powerUps.filter(powerUp => {
    if (checkCollision(powerUp, player)) {
      const type = powerUp.dataset.type;
      
      switch(type) {
        case 'health':
          gameState.playerHealth = Math.min(gameState.playerMaxHealth, gameState.playerHealth + 30);
          break;
        case 'rapid':
          gameState.rapidFire = true;
          gameState.rapidFireDuration = 300;
          break;
        case 'shield':
          gameState.hasShield = true;
          gameState.shieldDuration = 300;
          break;
      }
      
      createExplosion(parseFloat(powerUp.style.left), parseFloat(powerUp.style.top), '#00ff00');
      soundSystem.sounds.powerup();
      powerUp.remove();
      return false;
    }
    
    return true;
  });
  
  // Check for wave completion
  if (gameState.enemies.length === 0 && gameState.enemiesKilled >= gameState.waveEnemies) {
    gameState.wave++;
    gameState.waveEnemies = 5 + gameState.wave * 2;
    gameState.enemiesKilled = 0;
    showWaveIndicator(`WAVE ${gameState.wave}`);
    
    // Bonus health for completing wave
    gameState.playerHealth = Math.min(gameState.playerMaxHealth, gameState.playerHealth + 20);
    
    // Show encouragement for wave completion
    if (gameState.wave > 3) {
      showEncouragement();
    }
  }
  
  updateUI();
  requestAnimationFrame(gameLoop);
}

// Add shake animation
const style = document.createElement('style');
style.textContent = `
  @keyframes shake {
    0%, 100% { transform: translateX(0); }
    25% { transform: translateX(-5px); }
    75% { transform: translateX(5px); }
  }
`;
document.head.appendChild(style);

// Event listeners
startBtn.addEventListener("click", startGame);
restartBtn.addEventListener("click", startGame);

// Initialize game
updateHighScoreDisplay();
displayLeaderboard();
updateUI();

// Handle window resize
window.addEventListener('resize', () => {
  // Adjust game layout based on screen size
  if (window.innerWidth <= 1024) {
    // Mobile layout
    if (gameState.isRunning) {
      // Adjust player position if needed
      const arenaRect = arena.getBoundingClientRect();
      if (gameState.playerX > arenaRect.width - 50) {
        gameState.playerX = arenaRect.width - 50;
      }
      if (gameState.playerY > arenaRect.height - 50) {
        gameState.playerY = arenaRect.height - 50;
      }
    }
  }
});

// Detect if device is mobile and show key hints
function isMobileDevice() {
  return (typeof window.orientation !== "undefined") || (navigator.userAgent.indexOf('IEMobile') !== -1);
}

if (isMobileDevice()) {
  mobileKeyHints.style.display = 'flex';
} else {
  mobileKeyHints.style.display = 'none';
}