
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
// LEVEL SYSTEM
let currentLevel = 1;
let tidePhase = 0;
let level2Completed = false;
const keys = {};

// PRESSURE SYSTEM
let pressure = 30;
let pressureStatus = "MODERATE";

function updatePressure() {
    pressure = Math.abs(leftTank.water - rightTank.water);

    if (pressure <= 10) {
        pressureStatus = "STABLE";
    } else if (pressure <= 30) {
        pressureStatus = "MODERATE";
    } else {
        pressureStatus = "CRITICAL";
    }
}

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
    updatePressure();

    const message = document.getElementById("balanceMessage");
    const levelMessage = document.getElementById("levelMessage");
    const objective = document.getElementById("objective");

    message.textContent =
        "Left: " + leftTank.water + "% | Right: " + rightTank.water + "%";

    message.style.color = "#f2c14e";

    if (currentLevel === 1) {
        if (leftTank.water === rightTank.water) {
            message.textContent = "BALANCED! The water clock is stable!";
            message.style.color = "#55ff99";

            levelMessage.textContent = "LEVEL 1 COMPLETED!";
            levelMessage.style.color = "#55ff99";

            objective.textContent =
                "The ancient water mechanism is unlocked!";
        } else {
            levelMessage.textContent =
                "LEVEL 1: RESTORE THE WATER BALANCE";

            objective.textContent =
                "Objective: Make both vessels equal to unlock the ancient mechanism!";
        }

    } else if (currentLevel === 2) {

        if (leftTank.water === rightTank.water) {
            level2Completed = true;

            message.textContent = "MOON-TIDE BALANCED!";
            message.style.color = "#55ff99";

            levelMessage.textContent = "LEVEL 2 COMPLETED!";
            levelMessage.style.color = "#55ff99";

            objective.textContent =
                "The moon-tide mechanism is unlocked!";
        } else {
            levelMessage.textContent = "LEVEL 2: MOON-TIDE CHALLENGE";
            levelMessage.style.color = "#65e5ff";

            objective.textContent =
                "Objective: Balance both vessels before the next moon tide!";
        }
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

// DRAW PRESSURE GAUGE
function drawPressureGauge() {
    const x = 500;
    const y = 210;
    const radius = 65;

    let gaugeColor;

    if (pressureStatus === "STABLE") {
        gaugeColor = "#55ff99";
    } else if (pressureStatus === "MODERATE") {
        gaugeColor = "#ffd447";
    } else {
        gaugeColor = "#ff4444";
    }

    // Gauge background
    ctx.beginPath();
    ctx.arc(x, y, radius, 0, Math.PI * 2);
    ctx.fillStyle = "#071c2c";
    ctx.fill();

    ctx.lineWidth = 8;
    ctx.strokeStyle = "#c99b42";
    ctx.stroke();

    // Pressure needle
    const angle = Math.PI + (pressure / 100) * Math.PI;
    const needleX = x + Math.cos(angle) * 48;
    const needleY = y + Math.sin(angle) * 48;

    ctx.beginPath();
    ctx.moveTo(x, y);
    ctx.lineTo(needleX, needleY);
    ctx.strokeStyle = gaugeColor;
    ctx.lineWidth = 5;
    ctx.stroke();

    // Needle centre
    ctx.beginPath();
    ctx.arc(x, y, 7, 0, Math.PI * 2);
    ctx.fillStyle = "#f2c14e";
    ctx.fill();

    // Gauge labels
    ctx.fillStyle = "white";
    ctx.font = "16px Arial";
    ctx.textAlign = "center";
    ctx.fillText("PRESSURE", x, y - 80);

    ctx.fillStyle = gaugeColor;
    ctx.font = "17px Arial";
    ctx.fillText(pressureStatus, x, y + 85);

    ctx.font = "15px Arial";
    ctx.fillText(pressure + "%", x, y + 105);

    ctx.textAlign = "left";

    // Critical warning
    if (pressureStatus === "CRITICAL") {
        ctx.fillStyle = "#ff4444";
        ctx.font = "bold 18px Arial";
        ctx.textAlign = "center";
        ctx.fillText("WARNING! CRITICAL PRESSURE!", x, y + 135);
        ctx.textAlign = "left";
    }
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
    ctx.textAlign = "center";
    ctx.fillText("HALCYON CLEPSYDRA", 500, 55);
    ctx.textAlign = "left";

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

    drawPressureGauge();
    drawTank(leftTank, "LEFT VESSEL");
    drawTank(rightTank, "RIGHT VESSEL");
    drawPlayer();
}
// MOON TIDE SYSTEM
function updateTide() {
    if (currentLevel === 2 && !level2Completed) {
        tidePhase++;

        if (tidePhase >= 300) {
            leftTank.water = Math.min(100, leftTank.water + 5);
            rightTank.water = Math.max(0, rightTank.water - 5);

            tidePhase = 0;

            document.getElementById("tideMessage").textContent =
                "🌙 Moon tide changed! Adjust the water levels!";

            checkBalance();
        }
    }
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
// NEXT LEVEL
document.getElementById("nextLevelButton").addEventListener("click", () => {
    if (currentLevel === 1 && leftTank.water === rightTank.water) {
        currentLevel = 2;

        document.getElementById("levelMessage").textContent =
            "LEVEL 2: MOON-TIDE CHALLENGE";

        document.getElementById("objective").textContent =
            "Objective: Prepare for the changing moon tides!";

        document.getElementById("tideMessage").textContent =
            "The moon is rising...";
    } else if (currentLevel === 1) {
        document.getElementById("tideMessage").textContent =
            "Complete Level 1 first by balancing both vessels!";
    }
});
// RESTART LEVEL
document.getElementById("restartButton").addEventListener("click", () => {
    leftTank.water = 40;
    rightTank.water = 70;

    player.x = 100;
    player.y = 470;
    player.velocityY = 0;
    player.jumping = false;

    checkBalance();
});
// GAME LOOP
function gameLoop() {
    updateTide();
    updateGame();
    drawGame();
    requestAnimationFrame(gameLoop);
}
checkBalance();
gameLoop();
