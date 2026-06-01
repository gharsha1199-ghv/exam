// Game variables
let gameArea;
let crosshair;
let muzzleFlash;
let score = 0;
let ammo = 30;
let maxAmmo = 30;
let timeLeft = 60;
let kills = 0;
let shotsFired = 0;
let shotsHit = 0;
let gameRunning = false;
let gamePaused = false;
let targets = [];
let gameTimer;
let targetInterval;
let mouseX = 0;
let mouseY = 0;

// DOM elements
const startBtn = document.getElementById('startBtn');
const reloadBtn = document.getElementById('reloadBtn');
const pauseBtn = document.getElementById('pauseBtn');
const scoreElement = document.getElementById('score');
const ammoElement = document.getElementById('ammo');
const timerElement = document.getElementById('timer');
const accuracyElement = document.getElementById('accuracy');
const killsElement = document.getElementById('kills');
const gameOverScreen = document.getElementById('gameOver');
const finalScoreElement = document.getElementById('finalScore');
const finalKillsElement = document.getElementById('finalKills');
const finalAccuracyElement = document.getElementById('finalAccuracy');
const restartBtn = document.getElementById('restartBtn');

// Initialize game
function init() {
    gameArea = document.getElementById('gameArea');
    crosshair = document.getElementById('crosshair');
    muzzleFlash = document.getElementById('muzzleFlash');
    
    // Add crosshair elements
    const horizontal = document.createElement('div');
    horizontal.className = 'horizontal';
    crosshair.appendChild(horizontal);
    
    const dot = document.createElement('div');
    dot.className = 'dot';
    crosshair.appendChild(dot);
    
    // Event listeners
    startBtn.addEventListener('click', startGame);
    reloadBtn.addEventListener('click', reload);
    pauseBtn.addEventListener('click', togglePause);
    restartBtn.addEventListener('click', restartGame);
    
    // Mouse tracking
    gameArea.addEventListener('mousemove', trackMouse);
    gameArea.addEventListener('click', fire);
    
    // Keyboard controls
    document.addEventListener('keydown', handleKeyPress);
    
    // Initial crosshair position
    crosshair.style.left = '50%';
    crosshair.style.top = '50%';
}

// Track mouse position
function trackMouse(event) {
    if (!gameRunning || gamePaused) return;
    
    const rect = gameArea.getBoundingClientRect();
    mouseX = event.clientX - rect.left;
    mouseY = event.clientY - rect.top;
    
    crosshair.style.left = mouseX + 'px';
    crosshair.style.top = mouseY + 'px';
}

// Handle keyboard input
function handleKeyPress(event) {
    if (!gameRunning) return;
    
    const key = event.key.toLowerCase();
    
    if (key === 'r') {
        reload();
    }
    
    if (key === 'p') {
        togglePause();
    }
}

// Start the game
function startGame() {
    if (gameRunning) return;
    
    gameRunning = true;
    gamePaused = false;
    score = 0;
    ammo = maxAmmo;
    timeLeft = 60;
    kills = 0;
    shotsFired = 0;
    shotsHit = 0;
    
    updateHUD();
    
    startBtn.disabled = true;
    reloadBtn.disabled = false;
    pauseBtn.disabled = false;
    gameOverScreen.style.display = 'none';
    
    // Clear existing targets
    targets.forEach(target => target.element.remove());
    targets = [];
    
    // Clear bullet holes
    const bulletHoles = gameArea.querySelectorAll('.bullet-hole');
    bulletHoles.forEach(hole => hole.remove());
    
    // Start game timer
    gameTimer = setInterval(updateTimer, 1000);
    
    // Start spawning targets
    targetInterval = setInterval(spawnTarget, 1000);
}

// Toggle pause
function togglePause() {
    if (!gameRunning) return;
    
    gamePaused = !gamePaused;
    pauseBtn.textContent = gamePaused ? 'Resume (P)' : 'Pause (P)';
    
    if (gamePaused) {
        clearInterval(gameTimer);
        clearInterval(targetInterval);
    } else {
        gameTimer = setInterval(updateTimer, 1000);
        targetInterval = setInterval(spawnTarget, 1000);
    }
}

// Fire weapon
function fire(event) {
    if (!gameRunning || gamePaused || ammo <= 0) return;
    
    shotsFired++;
    ammo--;
    
    // Show muzzle flash
    muzzleFlash.style.left = mouseX + 'px';
    muzzleFlash.style.top = mouseY + 'px';
    muzzleFlash.classList.add('active');
    setTimeout(() => muzzleFlash.classList.remove('active'), 100);
    
    // Create bullet hole
    createBulletHole(mouseX, mouseY);
    
    // Check if target was hit
    const hitTarget = checkTargetHit(mouseX, mouseY);
    
    if (hitTarget) {
        shotsHit++;
        kills++;
        score += 10;
        
        // Mark target as hit
        hitTarget.element.classList.add('hit');
        
        // Remove target after animation
        setTimeout(() => {
            hitTarget.element.remove();
            targets = targets.filter(t => t !== hitTarget);
        }, 300);
    }
    
    updateHUD();
    
    // Check if out of ammo
    if (ammo <= 0) {
        reloadBtn.textContent = 'RELOAD NOW!';
        reloadBtn.style.background = 'linear-gradient(135deg, #ff0000 0%, #cc0000 100%)';
    }
}

// Create bullet hole effect
function createBulletHole(x, y) {
    const bulletHole = document.createElement('div');
    bulletHole.className = 'bullet-hole';
    bulletHole.style.left = (x - 4) + 'px';
    bulletHole.style.top = (y - 4) + 'px';
    gameArea.appendChild(bulletHole);
    
    // Remove bullet hole after some time
    setTimeout(() => {
        bulletHole.remove();
    }, 5000);
}

// Check if target was hit
function checkTargetHit(x, y) {
    for (let target of targets) {
        const rect = target.element.getBoundingClientRect();
        const gameRect = gameArea.getBoundingClientRect();
        
        const targetX = rect.left - gameRect.left;
        const targetY = rect.top - gameRect.top;
        const targetWidth = rect.width;
        const targetHeight = rect.height;
        
        // Check if click is within target bounds
        if (x >= targetX && x <= targetX + targetWidth &&
            y >= targetY && y <= targetY + targetHeight) {
            return target;
        }
    }
    return null;
}

// Spawn target
function spawnTarget() {
    if (!gameRunning || gamePaused) return;
    
    const target = document.createElement('div');
    target.className = 'target';
    
    // Random position within game area
    const maxX = gameArea.clientWidth - 60;
    const maxY = gameArea.clientHeight - 60;
    const x = Math.random() * maxX;
    const y = Math.random() * maxY;
    
    target.style.left = x + 'px';
    target.style.top = y + 'px';
    
    gameArea.appendChild(target);
    
    targets.push({
        element: target,
        x: x,
        y: y
    });
    
    // Remove target after some time if not hit
    setTimeout(() => {
        if (target.parentElement && !target.classList.contains('hit')) {
            target.remove();
            targets = targets.filter(t => t.element !== target);
        }
    }, 3000);
}

// Reload weapon
function reload() {
    if (!gameRunning || gamePaused || ammo === maxAmmo) return;
    
    // Show reload indicator
    const reloadIndicator = document.createElement('div');
    reloadIndicator.className = 'reload-indicator';
    reloadIndicator.textContent = 'RELOADING...';
    reloadIndicator.style.display = 'block';
    gameArea.appendChild(reloadIndicator);
    
    // Disable controls during reload
    reloadBtn.disabled = true;
    
    setTimeout(() => {
        ammo = maxAmmo;
        reloadBtn.disabled = false;
        reloadBtn.textContent = 'Reload (R)';
        reloadBtn.style.background = 'linear-gradient(135deg, #00ffff 0%, #0080ff 100%)';
        reloadIndicator.remove();
        updateHUD();
    }, 1500);
}

// Update timer
function updateTimer() {
    timeLeft--;
    timerElement.textContent = timeLeft;
    
    if (timeLeft <= 0) {
        gameOver();
    }
}

// Update HUD
function updateHUD() {
    scoreElement.textContent = score;
    ammoElement.textContent = ammo;
    killsElement.textContent = kills;
    
    const accuracy = shotsFired > 0 ? Math.round((shotsHit / shotsFired) * 100) : 100;
    accuracyElement.textContent = accuracy;
}

// Game over
function gameOver() {
    gameRunning = false;
    clearInterval(gameTimer);
    clearInterval(targetInterval);
    
    const accuracy = shotsFired > 0 ? Math.round((shotsHit / shotsFired) * 100) : 0;
    
    finalScoreElement.textContent = score;
    finalKillsElement.textContent = kills;
    finalAccuracyElement.textContent = accuracy;
    
    gameOverScreen.style.display = 'block';
    
    startBtn.disabled = false;
    reloadBtn.disabled = true;
    pauseBtn.disabled = true;
}

// Restart game
function restartGame() {
    gameOverScreen.style.display = 'none';
    startGame();
}

// Initialize when page loads
window.addEventListener('load', init);
