
const canvas = document.getElementById("gameCanvas");
const ctx = canvas.getContext("2d");

canvas.width = 1000;
canvas.height = 600;

// Player
const player = {
    x: 100,
    y: 470,
    width: 40,
    height: 80,
    speed: 5,
    velocityY: 0,
    jumping: false
};

// Keyboard controls
const keys = {};

document.addEventListener("keydown", (e) => {
    keys[e.key.toLowerCase()] = true;
});

document.addEventListener("keyup", (e) => {
    keys[e.key.toLowerCase()] = false;
});

// Draw game
function drawGame() {
    ctx.clearRect(0, 0, canvas.width, canvas.height);

    // Background
    ctx.fillStyle = "#102e45";
    ctx.fillRect(0, 0, 1000, 600);

    // Water
    ctx.fillStyle = "#087eaa";
    ctx.fillRect(0, 450, 1000, 150);

    // Ground
    ctx.fillStyle = "#526b78";
    ctx.fillRect(0, 550, 1000, 50);

    // Welcome message
    ctx.fillStyle = "white";
    ctx.font = "30px Arial";
    ctx.fillText("Welcome to Halcyon Clepsydra!", 280, 100);

    // Player body
    ctx.fillStyle = "#f2c14e";
    ctx.fillRect(player.x, player.y, player.width, player.height);

    // Player head
    ctx.fillStyle = "#f4d6b0";
    ctx.fillRect(player.x + 5, player.y - 25, 30, 25);

    // Player eyes
    ctx.fillStyle = "#17212b";
    ctx.fillRect(player.x + 12, player.y - 17, 5, 5);
    ctx.fillRect(player.x + 25, player.y - 17, 5, 5);
}

// Update player movement
function updateGame() {
    if (keys["arrowleft"] || keys["a"]) {
        player.x -= player.speed;
    }

    if (keys["arrowright"] || keys["d"]) {
        player.x += player.speed;
    }

    // Jump
    if ((keys[" "] || keys["arrowup"] || keys["w"]) && !player.jumping) {
        player.velocityY = -13;
        player.jumping = true;
    }

    // Gravity
    player.y += player.velocityY;
    player.velocityY += 0.6;

    // Ground collision
    if (player.y + player.height > 550) {
        player.y = 550 - player.height;
        player.velocityY = 0;
        player.jumping = false;
    }

    // Screen boundaries
    player.x = Math.max(0, Math.min(canvas.width - player.width, player.x));
}

// Game loop
function gameLoop() {
    updateGame();
    drawGame();
    requestAnimationFrame(gameLoop);
}

gameLoop();
