// Game variables
let gameState = 'start'; // start, playing, gameOver
let score = 0;
let timeRemaining = 60;
let baseSpeed = 2;
let currentSpeed = 2;
let gameLoop = null;
let timerInterval = null;
let speedIncreaseInterval = null;

// DOM elements
const gameCanvas = document.getElementById('gameCanvas');
const container = document.getElementById('container');
const startScreen = document.getElementById('startScreen');
const gameOverScreen = document.getElementById('gameOverScreen');
const startBtn = document.getElementById('startBtn');
const restartBtn = document.getElementById('restartBtn');
const scoreDisplay = document.getElementById('score');
const timeDisplay = document.getElementById('time');
const finalScoreDisplay = document.getElementById('finalScore');
const gameOverTitle = document.getElementById('gameOverTitle');

// Game dimensions
let canvasWidth, canvasHeight;
let containerWidth = 100;
let containerHeight = 60;
let containerX;

// Falling objects array
let fallingObjects = [];

// Input handling
let keys = {};

// Ball types with their properties
const ballTypes = {
    small: { class: 'ball-small', points: 10, size: 20 },
    medium: { class: 'ball-medium', points: 20, size: 35 },
    large: { class: 'ball-large', points: 50, size: 50 }
};

// Initialize game
function init() {
    updateCanvasDimensions();
    setupEventListeners();
    resetGame();
}

// Update canvas dimensions
function updateCanvasDimensions() {
    const rect = gameCanvas.getBoundingClientRect();
    canvasWidth = rect.width;
    canvasHeight = rect.height;
    containerX = canvasWidth / 2 - containerWidth / 2;
    container.style.left = containerX + 'px';
}

// Setup event listeners
function setupEventListeners() {
    // Keyboard controls
    document.addEventListener('keydown', (e) => {
        keys[e.key] = true;
        if (e.key === 'ArrowLeft' || e.key === 'ArrowRight') {
            e.preventDefault();
        }
    });

    document.addEventListener('keyup', (e) => {
        keys[e.key] = false;
    });

    // Button controls
    startBtn.addEventListener('click', startGame);
    restartBtn.addEventListener('click', restartGame);

    // Window resize
    window.addEventListener('resize', updateCanvasDimensions);
}

// Reset game variables
function resetGame() {
    score = 0;
    timeRemaining = 60;
    currentSpeed = baseSpeed;
    fallingObjects = [];
    keys = {};
    
    updateScore();
    updateTime();
    
    // Clear all falling objects
    const objects = gameCanvas.querySelectorAll('.falling-object');
    objects.forEach(obj => obj.remove());
}

// Start game
function startGame() {
    gameState = 'playing';
    resetGame();
    
    startScreen.classList.add('hidden');
    gameOverScreen.classList.add('hidden');
    
    // Start game loop
    gameLoop = requestAnimationFrame(updateGame);
    
    // Start timer
    timerInterval = setInterval(() => {
        timeRemaining--;
        updateTime();
        
        if (timeRemaining <= 0) {
            endGame('time');
        }
    }, 1000);
    
    // Start speed increase
    speedIncreaseInterval = setInterval(() => {
        currentSpeed += 0.5;
    }, 10000);
    
    // Start spawning objects
    spawnObjects();
}

// Update game loop
function updateGame() {
    if (gameState !== 'playing') return;
    
    // Update container position
    updateContainer();
    
    // Update falling objects
    updateFallingObjects();
    
    // Check collisions
    checkCollisions();
    
    // Continue game loop
    gameLoop = requestAnimationFrame(updateGame);
}

// Update container position based on keyboard input
function updateContainer() {
    const moveSpeed = 8;
    
    if (keys['ArrowLeft'] && containerX > 0) {
        containerX -= moveSpeed;
    }
    if (keys['ArrowRight'] && containerX < canvasWidth - containerWidth) {
        containerX += moveSpeed;
    }
    
    container.style.left = containerX + 'px';
}

// Spawn falling objects
function spawnObjects() {
    if (gameState !== 'playing') return;
    
    // Random chance to spawn ball or bomb
    const isBomb = Math.random() < 0.3; // 30% chance for bomb
    
    if (isBomb) {
        spawnBomb();
    } else {
        spawnBall();
    }
    
    // Schedule next spawn
    const spawnDelay = Math.random() * 1500 + 500; // 0.5-2 seconds
    setTimeout(spawnObjects, spawnDelay);
}

// Spawn a ball
function spawnBall() {
    const ballTypesArray = ['small', 'medium', 'large'];
    const randomType = ballTypesArray[Math.floor(Math.random() * ballTypesArray.length)];
    const ballType = ballTypes[randomType];
    
    const ball = document.createElement('div');
    ball.className = `falling-object ${ballType.class}`;
    ball.dataset.type = 'ball';
    ball.dataset.points = ballType.points;
    ball.dataset.size = ballType.size;
    
    // Random horizontal position
    const maxX = canvasWidth - ballType.size;
    const randomX = Math.random() * maxX;
    
    ball.style.left = randomX + 'px';
    ball.style.top = '-' + ballType.size + 'px';
    
    gameCanvas.appendChild(ball);
    
    fallingObjects.push({
        element: ball,
        x: randomX,
        y: -ballType.size,
        size: ballType.size,
        type: 'ball',
        points: ballType.points
    });
}

// Spawn a bomb
function spawnBomb() {
    const bomb = document.createElement('div');
    bomb.className = 'falling-object bomb';
    bomb.dataset.type = 'bomb';
    bomb.dataset.size = '40';
    
    const bombSize = 40;
    const maxX = canvasWidth - bombSize;
    const randomX = Math.random() * maxX;
    
    bomb.style.left = randomX + 'px';
    bomb.style.top = '-' + bombSize + 'px';
    
    gameCanvas.appendChild(bomb);
    
    fallingObjects.push({
        element: bomb,
        x: randomX,
        y: -bombSize,
        size: bombSize,
        type: 'bomb'
    });
}

// Update falling objects
function updateFallingObjects() {
    for (let i = fallingObjects.length - 1; i >= 0; i--) {
        const obj = fallingObjects[i];
        obj.y += currentSpeed;
        obj.element.style.top = obj.y + 'px';
        
        // Remove objects that have fallen off screen
        if (obj.y > canvasHeight) {
            obj.element.remove();
            fallingObjects.splice(i, 1);
        }
    }
}

// Check collisions
function checkCollisions() {
    const containerRect = {
        x: containerX,
        y: canvasHeight - containerHeight - 20,
        width: containerWidth,
        height: containerHeight
    };
    
    for (let i = fallingObjects.length - 1; i >= 0; i--) {
        const obj = fallingObjects[i];
        const objRect = {
            x: obj.x,
            y: obj.y,
            width: obj.size,
            height: obj.size
        };
        
        if (isColliding(containerRect, objRect)) {
            if (obj.type === 'ball') {
                // Caught a ball
                score += obj.points;
                updateScore();
                obj.element.remove();
                fallingObjects.splice(i, 1);
                
                // Optional: Add catch effect
                playCatchEffect(obj.x, obj.y);
            } else if (obj.type === 'bomb') {
                // Hit a bomb
                playExplosionEffect(obj.x, obj.y);
                endGame('bomb');
                break;
            }
        }
    }
}

// Collision detection
function isColliding(rect1, rect2) {
    return rect1.x < rect2.x + rect2.width &&
           rect1.x + rect1.width > rect2.x &&
           rect1.y < rect2.y + rect2.height &&
           rect1.y + rect1.height > rect2.y;
}

// Play catch effect (optional enhancement)
function playCatchEffect(x, y) {
    // Simple visual feedback - could be enhanced with particles
    const effect = document.createElement('div');
    effect.style.position = 'absolute';
    effect.style.left = x + 'px';
    effect.style.top = y + 'px';
    effect.style.width = '20px';
    effect.style.height = '20px';
    effect.style.background = 'radial-gradient(circle, rgba(255,255,255,0.8) 0%, rgba(255,255,255,0) 70%)';
    effect.style.borderRadius = '50%';
    effect.style.pointerEvents = 'none';
    effect.style.zIndex = '20';
    effect.style.animation = 'explosion 0.3s ease-out forwards';
    
    gameCanvas.appendChild(effect);
    
    setTimeout(() => effect.remove(), 300);
}

// Play explosion effect
function playExplosionEffect(x, y) {
    const explosion = document.createElement('div');
    explosion.style.position = 'absolute';
    explosion.style.left = x + 'px';
    explosion.style.top = y + 'px';
    explosion.style.width = '60px';
    explosion.style.height = '60px';
    explosion.style.background = 'radial-gradient(circle, rgba(255,0,0,0.8) 0%, rgba(255,165,0,0.6) 50%, rgba(255,255,0,0) 100%)';
    explosion.style.borderRadius = '50%';
    explosion.style.pointerEvents = 'none';
    explosion.style.zIndex = '20';
    explosion.style.animation = 'explosion 0.5s ease-out forwards';
    
    gameCanvas.appendChild(explosion);
    
    setTimeout(() => explosion.remove(), 500);
}

// Update score display
function updateScore() {
    scoreDisplay.textContent = score;
}

// Update time display
function updateTime() {
    timeDisplay.textContent = timeRemaining;
}

// End game
function endGame(reason) {
    gameState = 'gameOver';
    
    // Clear intervals
    clearInterval(timerInterval);
    clearInterval(speedIncreaseInterval);
    cancelAnimationFrame(gameLoop);
    
    // Show game over screen
    gameOverScreen.classList.remove('hidden');
    
    // Set game over message
    if (reason === 'bomb') {
        gameOverTitle.textContent = '💥 Bomb Hit! Game Over!';
    } else if (reason === 'time') {
        gameOverTitle.textContent = "⏰ Time's Up!";
    }
    
    finalScoreDisplay.textContent = `Final Score: ${score}`;
}

// Restart game
function restartGame() {
    gameOverScreen.classList.add('hidden');
    startGame();
}

// Initialize game when page loads
window.addEventListener('load', init);
