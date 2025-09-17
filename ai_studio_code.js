const canvas = document.getElementById('gameCanvas');
const ctx = canvas.getContext('2d');
const scoreElement = document.getElementById('score');
const gameOverElement = document.getElementById('gameOver');

// Configuración del canvas
canvas.width = 600;
canvas.height = 400;

// Jugador
const player = {
    x: canvas.width / 2 - 25,
    y: canvas.height - 60,
    width: 50,
    height: 50,
    speed: 5,
    dx: 0
};

// Proyectiles
const projectiles = [];
const projectileSpeed = 7;

// Enemigos
const enemies = [];
const enemyWidth = 40;
const enemyHeight = 40;
let enemySpawnInterval = 2000; // en milisegundos
let lastEnemySpawn = 0;

let score = 0;
let isGameOver = false;

// Dibuja al jugador
function drawPlayer() {
    ctx.fillStyle = 'cyan';
    ctx.fillRect(player.x, player.y, player.width, player.height);
}

// Dibuja los proyectiles
function drawProjectiles() {
    projectiles.forEach(projectile => {
        ctx.fillStyle = 'lime';
        ctx.fillRect(projectile.x, projectile.y, projectile.width, projectile.height);
    });
}

// Dibuja a los enemigos
function drawEnemies() {
    enemies.forEach(enemy => {
        ctx.fillStyle = 'red';
        ctx.fillRect(enemy.x, enemy.y, enemy.width, enemy.height);
    });
}

// Mueve al jugador
function movePlayer() {
    player.x += player.dx;

    // Límites de la pantalla
    if (player.x < 0) {
        player.x = 0;
    }
    if (player.x + player.width > canvas.width) {
        player.x = canvas.width - player.width;
    }
}

// Mueve los proyectiles
function moveProjectiles() {
    projectiles.forEach((projectile, index) => {
        projectile.y -= projectileSpeed;
        if (projectile.y + projectile.height < 0) {
            projectiles.splice(index, 1);
        }
    });
}

// Mueve a los enemigos
function moveEnemies() {
    enemies.forEach((enemy, index) => {
        enemy.y += enemy.speed;
        if (enemy.y > canvas.height) {
            enemies.splice(index, 1);
        }
    });
}

// Crear un nuevo enemigo
function spawnEnemy(time) {
    if (time - lastEnemySpawn > enemySpawnInterval) {
        lastEnemySpawn = time;
        const x = Math.random() * (canvas.width - enemyWidth);
        const speed = 2 + Math.random() * 2;
        enemies.push({ x: x, y: -enemyHeight, width: enemyWidth, height: enemyHeight, speed: speed });

        // Aumenta la dificultad
        if (enemySpawnInterval > 500) {
            enemySpawnInterval -= 20;
        }
    }
}

// Detección de colisiones
function detectCollisions() {
    // Proyectiles vs Enemigos
    projectiles.forEach((projectile, pIndex) => {
        enemies.forEach((enemy, eIndex) => {
            if (
                projectile.x < enemy.x + enemy.width &&
                projectile.x + projectile.width > enemy.x &&
                projectile.y < enemy.y + enemy.height &&
                projectile.y + projectile.height > enemy.y
            ) {
                projectiles.splice(pIndex, 1);
                enemies.splice(eIndex, 1);
                updateScore();
            }
        });
    });

    // Enemigos vs Jugador
    enemies.forEach(enemy => {
        if (
            player.x < enemy.x + enemy.width &&
            player.x + player.width > enemy.x &&
            player.y < enemy.y + enemy.height &&
            player.y + player.height > enemy.y
        ) {
            gameOver();
        }
    });
}

// Actualizar puntuación
function updateScore() {
    score++;
    scoreElement.innerText = score;
}

// Función de Game Over
function gameOver() {
    isGameOver = true;
    gameOverElement.classList.remove('hidden');
}

// Reiniciar juego
function restartGame() {
    player.x = canvas.width / 2 - 25;
    player.y = canvas.height - 60;
    projectiles.length = 0;
    enemies.length = 0;
    score = 0;
    enemySpawnInterval = 2000;
    scoreElement.innerText = score;
    isGameOver = false;
    gameOverElement.classList.add('hidden');
    gameLoop(0);
}

// Bucle principal del juego
function gameLoop(time) {
    if (isGameOver) return;

    ctx.clearRect(0, 0, canvas.width, canvas.height);

    drawPlayer();
    drawProjectiles();
    drawEnemies();

    movePlayer();
    moveProjectiles();
    moveEnemies();

    spawnEnemy(time);
    detectCollisions();

    requestAnimationFrame(gameLoop);
}

// Controles del teclado
function keyDown(e) {
    if (e.key === 'ArrowRight' || e.key === 'd') {
        player.dx = player.speed;
    } else if (e.key === 'ArrowLeft' || e.key === 'a') {
        player.dx = -player.speed;
    } else if (e.key === ' ' || e.key === 'Spacebar') {
        // Disparar
        projectiles.push({
            x: player.x + player.width / 2 - 2.5,
            y: player.y,
            width: 5,
            height: 10
        });
    } else if (e.key === 'r' && isGameOver) {
        restartGame();
    }
}

function keyUp(e) {
    if (
        e.key === 'ArrowRight' ||
        e.key === 'd' ||
        e.key === 'ArrowLeft' ||
        e.key === 'a'
    ) {
        player.dx = 0;
    }
}

document.addEventListener('keydown', keyDown);
document.addEventListener('keyup', keyUp);

// Iniciar juego
gameLoop(0);