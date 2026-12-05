
const canvas = document.getElementById("gameCanvas");
const ctx = canvas.getContext("2d");

canvas.width = 1000;
canvas.height = 600;

// PLAYER
const player = {
    x: 100,
    y: 470,
    width: 40,
    height: 80,
    speed: 5,
    velocityY: 0,
    jumping: false
};

// WATER VESSELS
const leftTank = {
    x: 180,
    y: 260,
    width: 130,
    height: 230,
    water: 40
};

const rightTank = {
    x: 690,
    y: 260,
    width: 130,
    height: 230,
    water: 70
};

const keys = {};

// WATER CONTROL
function changeWater(tank, amount) {
    tank.water = Math.max(0, Math.min(100, tank.water + amount));
    checkBalance();
}

// BUTTON CONTROLS
document.getElementById("leftFill").addEventListener("click", () => {
    changeWater(leftTank, 5);
});

document.getElementById("leftDrain").addEventListener("click", () => {
    changeWater(leftTank, -5);
});

document.getElementById("rightFill").addEventListener("click", () => {
    changeWater(rightTank, 5);
});

document.getElementById("rightDrain").addEventListener("click", () => {
    changeWater(rightTank, -5);
});

// BALANCE CHECK
function checkBalance() {
    const message = document.getElementById("balanceMessage");

    if (leftTank.water === rightTank.water) {
        message.textContent = "BALANCED! The water clock is stable!";
        message.style.color = "#55ff99";
    } else {
        message.textContent =
            "Left: " + leftTank.water + "% | Right: " + rightTank.water + "%";
        message.style.color = "#f2c14e";
    }
}

// KEYBOARD CONTROLS
document.addEventListener("keydown", (e) => {
    const key = e.key.toLowerCase();
    keys[key] = true;

    if (["arrowleft", "arrowright", "arrowup", " "].includes(key)) {
        e.preventDefault();
    }

    if (e.repeat) return;

    if (key === "q") changeWater(leftTank, 5);
    if (key === "a") changeWater(leftTank, -5);
    if (key === "e") changeWater(rightTank, 5);
    if (key === "d") changeWater(rightTank, -5);
});

document.addEventListener("keyup", (e) => {
    keys[e.key.toLowerCase()] = false;
});

// DRAW TANK
function drawTank(tank, name) {
    ctx.fillStyle = "#c99b42";
    ctx.fillRect(tank.x - 7, tank.y - 7, tank.width + 14, 8);
    ctx.fillRect(tank.x - 7, tank.y + tank.height, tank.width + 14, 8);

    ctx.fillStyle = "rgba(180, 230, 255, 0.12)";
    ctx.fillRect(tank.x, tank.y, tank.width, tank.height);

    ctx.strokeStyle = "#9ce8ff";
    ctx.lineWidth = 4;
    ctx.strokeRect(tank.x, tank.y, tank.width, tank.height);

    const waterHeight = tank.height * tank.water / 100;

    ctx.fillStyle = "#079bd0";
    ctx.fillRect(
        tank.x + 4,
        tank.y + tank.height - waterHeight,
        tank.width - 8,
        waterHeight
    );

    ctx.fillStyle = "white";
    ctx.font = "20px Arial";
    ctx.fillText(name, tank.x + 5, tank.y - 20);

    ctx.font = "18px Arial";
    ctx.fillText(
        tank.water + "%",
        tank.x + 42,
        tank.y + tank.height + 38
    );
}

// DRAW PLAYER
function drawPlayer() {
    ctx.fillStyle = "#f2c14e";
    ctx.fillRect(player.x, player.y, player.width, player.height);

    ctx.fillStyle = "#f4d6b0";
    ctx.fillRect(player.x + 5, player.y - 25, 30, 25);

    ctx.fillStyle = "#17212b";
    ctx.fillRect(player.x + 12, player.y - 17, 5, 5);
    ctx.fillRect(player.x + 25, player.y - 17, 5, 5);
}

// DRAW GAME
function drawGame() {
    ctx.clearRect(0, 0, canvas.width, canvas.height);

    ctx.fillStyle = "#102e45";
    ctx.fillRect(0, 0, 1000, 600);

    ctx.fillStyle = "#f2c14e";
    ctx.font = "30px Arial";
    ctx.fillText("HALCYON CLEPSYDRA", 340, 55);

    ctx.fillStyle = "#526b78";
    ctx.fillRect(0, 550, 1000, 50);

    // Connecting pipe
    ctx.strokeStyle = "#c99b42";
    ctx.lineWidth = 8;
    ctx.beginPath();
    ctx.moveTo(310, 380);
    ctx.lineTo(690, 380);
    ctx.stroke();

    // Balance mechanism
    ctx.fillStyle = "#f2c14e";
    ctx.beginPath();
    ctx.arc(500, 380, 25, 0, Math.PI * 2);
    ctx.fill();

    drawTank(leftTank, "LEFT VESSEL");
    drawTank(rightTank, "RIGHT VESSEL");
    drawPlayer();
}

// UPDATE PLAYER
function updateGame() {
    if (keys["arrowleft"] || keys["a"]) {
        player.x -= player.speed;
    }

    if (keys["arrowright"] || keys["d"]) {
        player.x += player.speed;
    }

    if ((keys[" "] || keys["arrowup"] || keys["w"]) && !player.jumping) {
        player.velocityY = -13;
        player.jumping = true;
    }

    player.y += player.velocityY;
    player.velocityY += 0.6;

    if (player.y + player.height > 550) {
        player.y = 550 - player.height;
        player.velocityY = 0;
        player.jumping = false;
    }

    player.x = Math.max(0, Math.min(canvas.width - player.width, player.x));
}

// GAME LOOP
function gameLoop() {
    updateGame();
    drawGame();
    requestAnimationFrame(gameLoop);
}

checkBalance();
gameLoop();
