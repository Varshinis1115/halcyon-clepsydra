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

// CRYSTAL VESSEL FOR LEVEL 3
const crystalTank = {
    x: 445,
    y: 320,
    width: 110,
    height: 180,
    water: 75
};

// LEVEL SYSTEM
let currentLevel = 1;
let tidePhase = 0;
let level2Completed = false;
let level1Completed = false;
let level3Completed = false;

// ANIMATIONS
let waterAnimation = 0;

const keys = {};

// PRESSURE SYSTEM
let pressure = 30;
let pressureStatus = "MODERATE";

function updatePressure() {

    if (currentLevel === 3) {
        const levels = [
            leftTank.water,
            crystalTank.water,
            rightTank.water
        ];

        pressure = Math.max(...levels) - Math.min(...levels);

    } else {
        pressure = Math.abs(leftTank.water - rightTank.water);
    }

    if (pressure <= 10) {
        pressureStatus = "STABLE";
    } else if (pressure <= 30) {
        pressureStatus = "MODERATE";
    } else {
        pressureStatus = "CRITICAL";
    }
}

// WATER CONTROL
// MAGICAL SOUND EFFECT SYSTEM
const audioContext = new (window.AudioContext || window.webkitAudioContext)();

function playGameSound(frequency, duration, type = "sine") {
    if (audioContext.state === "suspended") {
        audioContext.resume();
    }

    const oscillator = audioContext.createOscillator();
    const gain = audioContext.createGain();

    oscillator.type = type;
    oscillator.frequency.value = frequency;

    gain.gain.setValueAtTime(0.15, audioContext.currentTime);
    gain.gain.exponentialRampToValueAtTime(
        0.001,
        audioContext.currentTime + duration
    );

    oscillator.connect(gain);
    gain.connect(audioContext.destination);

    oscillator.start();
    oscillator.stop(audioContext.currentTime + duration);
}

function playFillSound() {
    playGameSound(650, 0.18, "sine");
}

function playDrainSound() {
    playGameSound(350, 0.22, "triangle");
}

function playVictorySound() {
    playGameSound(523, 0.2);
    setTimeout(() => playGameSound(659, 0.2), 180);
    setTimeout(() => playGameSound(784, 0.4), 360);
}

// MAGICAL FANTASY BACKGROUND MUSIC
let musicPlaying = false;
let musicTimer = null;
let musicNote = 0;

const magicalMelody = [
    523.25, 659.25, 783.99, 659.25,
    587.33, 698.46, 880, 698.46,
    523.25, 659.25, 783.99, 1046.50
];

function playMagicalMusicNote() {
    if (!musicPlaying) return;

    const frequency = magicalMelody[musicNote];

    const oscillator = audioContext.createOscillator();
    const gain = audioContext.createGain();

    oscillator.type = "sine";
    oscillator.frequency.value = frequency;

    gain.gain.setValueAtTime(0.0001, audioContext.currentTime);
    gain.gain.linearRampToValueAtTime(
        0.035,
        audioContext.currentTime + 0.3
    );
    gain.gain.linearRampToValueAtTime(
        0.0001,
        audioContext.currentTime + 1.2
    );

    oscillator.connect(gain);
    gain.connect(audioContext.destination);

    oscillator.start();
    oscillator.stop(audioContext.currentTime + 1.2);

    musicNote = (musicNote + 1) % magicalMelody.length;
}

function startMagicalMusic() {
    if (musicPlaying) return;

    audioContext.resume();
    musicPlaying = true;

    playMagicalMusicNote();

    musicTimer = setInterval(playMagicalMusicNote, 1200);
}

function stopMagicalMusic() {
    musicPlaying = false;
    clearInterval(musicTimer);
    musicTimer = null;
}

function changeWater(tank, amount) {
    const previousWater = tank.water;

    tank.water = Math.max(0, Math.min(100, tank.water + amount));

    if (tank.water > previousWater) {
        playFillSound();
    } else if (tank.water < previousWater) {
        playDrainSound();
    }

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
// MAGICAL CELEBRATION PARTICLES
let celebrationParticles = [];

function createCelebrationParticles() {

    celebrationParticles = [];

    for (let i = 0; i < 100; i++) {

        celebrationParticles.push({
            x: Math.random() * canvas.width,
            y: -Math.random() * canvas.height,
            size: Math.random() * 5 + 2,
            speed: Math.random() * 3 + 1,
            color: ["#ffd700", "#00eaff", "#ffffff", "#ff69b4"][
                Math.floor(Math.random() * 4)
            ]
        });

    }
}

function drawCelebrationParticles() {

    celebrationParticles.forEach(particle => {

        ctx.fillStyle = particle.color;
        ctx.shadowColor = particle.color;
        ctx.shadowBlur = 15;

        ctx.beginPath();
        ctx.arc(
            particle.x,
            particle.y,
            particle.size,
            0,
            Math.PI * 2
        );

        ctx.fill();

        particle.y += particle.speed;

        if (particle.y > canvas.height) {
            particle.y = -10;
            particle.x = Math.random() * canvas.width;
        }

    });

    ctx.shadowBlur = 0;
}
// BALANCE CHECK


function checkBalance() {

    updatePressure();

    const message = document.getElementById("balanceMessage");
    const levelMessage = document.getElementById("levelMessage");
    const objective = document.getElementById("objective");

    if (currentLevel === 3) {

        message.textContent =
            "Left: " + leftTank.water +
            "% | Crystal: " + crystalTank.water +
            "% | Right: " + rightTank.water + "%";

    } else {

        message.textContent =
            "Left: " + leftTank.water +
            "% | Right: " + rightTank.water + "%";
    }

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

            levelMessage.style.color = "#65e5ff";

            objective.textContent =
                "Objective: Make both vessels equal to unlock the ancient mechanism!";
        }

    } else if (currentLevel === 2) {

        if (leftTank.water === rightTank.water) {

            if (!level2Completed) {
                level2Completed = true;
                playVictorySound();
            }

            message.textContent = "MOON-TIDE BALANCED!";
            message.style.color = "#55ff99";

            levelMessage.textContent = "LEVEL 2 COMPLETED!";
            levelMessage.style.color = "#55ff99";

            objective.textContent =
                "The moon-tide mechanism is unlocked!";

        } else {

            levelMessage.textContent =
                "LEVEL 2: MOON-TIDE CHALLENGE";

            levelMessage.style.color = "#65e5ff";

            objective.textContent =
                "Objective: Balance both vessels before the next moon tide!";
        }

    } else if (currentLevel === 3) {

        if (
            leftTank.water === crystalTank.water &&
            crystalTank.water === rightTank.water
        ) {

         if (!level3Completed) {
    level3Completed = true;
    playVictorySound();
    createCelebrationParticles();
    showVictoryScreen();
}

            message.textContent = "CRYSTAL RESERVOIR BALANCED!";
            message.style.color = "#55ff99";

            levelMessage.textContent = "LEVEL 3 COMPLETED!";
            levelMessage.style.color = "#55ff99";

            objective.textContent =
                "The three-vessel water system is restored!";

        } else {

            levelMessage.textContent =
                "LEVEL 3: CRYSTAL RESERVOIR";

            levelMessage.style.color = "#65e5ff";

            objective.textContent =
                "Objective: Balance all three vessels! Use T and G for the crystal vessel.";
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

    // LEVEL 3 CRYSTAL CONTROLS
    if (currentLevel === 3) {
        if (key === "t") changeWater(crystalTank, 5);
        if (key === "g") changeWater(crystalTank, -5);
    }
});

document.addEventListener("keyup", (e) => {
    keys[e.key.toLowerCase()] = false;
});

// DRAW WATER TANK
function drawTank(tank, name) {

    const waterHeight = tank.height * tank.water / 100;
    const waterTop = tank.y + tank.height - waterHeight;

    // GLASS BACKGROUND
    ctx.fillStyle = "rgba(125, 220, 255, 0.15)";
    ctx.fillRect(tank.x, tank.y, tank.width, tank.height);

    // WATER GRADIENT
    const waterGradient = ctx.createLinearGradient(
        tank.x,
        waterTop,
        tank.x + tank.width,
        tank.y + tank.height
    );

    waterGradient.addColorStop(0, "#35eaff");
    waterGradient.addColorStop(0.5, "#078dcc");
    waterGradient.addColorStop(1, "#064c91");

    ctx.save();

    ctx.shadowColor = "#39dcff";
    ctx.shadowBlur = 18;

    if (waterHeight > 0) {

        // WATER BODY
        ctx.fillStyle = waterGradient;

        ctx.fillRect(
            tank.x + 4,
            waterTop,
            tank.width - 8,
            waterHeight
        );

        // ANIMATED WATER SURFACE
        ctx.strokeStyle = "#a4faff";
        ctx.lineWidth = 3;

        ctx.beginPath();

        for (let x = 0; x <= tank.width - 10; x += 5) {

            const waveY =
                waterTop + Math.sin(x * 0.06 + waterAnimation) * 3;

            if (x === 0) {
                ctx.moveTo(tank.x + 5 + x, waveY);
            } else {
                ctx.lineTo(tank.x + 5 + x, waveY);
            }
        }

        ctx.stroke();
    }

    ctx.restore();

    // GOLDEN FRAME
    ctx.save();

    ctx.shadowColor = "#ffd36b";
    ctx.shadowBlur = 12;

    ctx.strokeStyle = "#ffd36b";
    ctx.lineWidth = 5;

    ctx.strokeRect(
        tank.x,
        tank.y,
        tank.width,
        tank.height
    );

    ctx.restore();

    // MAGICAL GLASS REFLECTIONS
    ctx.save();

    ctx.globalAlpha = 0.65;
    ctx.strokeStyle = "#b8f7ff";
    ctx.lineWidth = 3;

    ctx.beginPath();
    ctx.moveTo(tank.x + 13, tank.y + 15);
    ctx.lineTo(tank.x + 13, tank.y + tank.height - 15);
    ctx.stroke();

    ctx.beginPath();
    ctx.moveTo(tank.x + tank.width - 13, tank.y + 15);
    ctx.lineTo(tank.x + tank.width - 13, tank.y + tank.height - 15);
    ctx.stroke();

    ctx.restore();

    // GOLDEN VESSEL ORNAMENTS
    ctx.save();

    ctx.shadowColor = "#ffd36b";
    ctx.shadowBlur = 10;
    ctx.fillStyle = "#ffd36b";

    const ornaments = [
        [tank.x + 10, tank.y + 10],
        [tank.x + tank.width - 10, tank.y + 10],
        [tank.x + 10, tank.y + tank.height - 10],
        [tank.x + tank.width - 10, tank.y + tank.height - 10]
    ];

    ornaments.forEach(([x, y]) => {
        ctx.beginPath();
        ctx.arc(x, y, 4, 0, Math.PI * 2);
        ctx.fill();
    });

    ctx.restore();

    // WATER LEVEL MARKINGS
    ctx.strokeStyle = "#ffffff";
    ctx.lineWidth = 2;

    for (let i = 1; i <= 4; i++) {

        const markY = tank.y + (tank.height / 5) * i;

        ctx.beginPath();
        ctx.moveTo(tank.x + 5, markY);
        ctx.lineTo(tank.x + 17, markY);
        ctx.stroke();
    }

    // VESSEL NAME
    ctx.save();

    ctx.shadowColor = "#65e5ff";
    ctx.shadowBlur = 10;

    ctx.fillStyle = "#ffffff";
    ctx.font = "bold 17px Georgia";
    ctx.textAlign = "center";

    ctx.fillText(
        name,
        tank.x + tank.width / 2,
        tank.y - 20
    );

    ctx.restore();

    // WATER PERCENTAGE
    ctx.fillStyle = "#ffffff";
    ctx.font = "bold 19px Arial";
    ctx.textAlign = "center";

    ctx.fillText(
        tank.water + "%",
        tank.x + tank.width / 2,
        tank.y + tank.height + 35
    );

    ctx.textAlign = "left";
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

    ctx.beginPath();
    ctx.arc(x, y, radius, 0, Math.PI * 2);

    ctx.fillStyle = "#071c2c";
    ctx.fill();

    ctx.save();

    ctx.shadowColor = "#ffd36b";
    ctx.shadowBlur = 12;

    ctx.lineWidth = 8;
    ctx.strokeStyle = "#c99b42";
    ctx.stroke();

    ctx.restore();

    // PRESSURE NEEDLE
    const angle = Math.PI + (pressure / 100) * Math.PI;

    const needleX = x + Math.cos(angle) * 48;
    const needleY = y + Math.sin(angle) * 48;

    ctx.beginPath();
    ctx.moveTo(x, y);
    ctx.lineTo(needleX, needleY);

    ctx.strokeStyle = gaugeColor;
    ctx.lineWidth = 5;
    ctx.stroke();

    // NEEDLE CENTRE
    ctx.beginPath();
    ctx.arc(x, y, 7, 0, Math.PI * 2);

    ctx.fillStyle = "#f2c14e";
    ctx.fill();

    // GAUGE LABELS
    ctx.fillStyle = "white";
    ctx.font = "16px Arial";
    ctx.textAlign = "center";

    ctx.fillText("PRESSURE", x, y - 80);

    ctx.fillStyle = gaugeColor;
    ctx.font = "17px Arial";

    ctx.fillText(pressureStatus, x, y + 85);

    ctx.font = "15px Arial";
    ctx.fillText(pressure + "%", x, y + 105);

    if (pressureStatus === "CRITICAL") {

        ctx.fillStyle = "#ff4444";
        ctx.font = "bold 18px Arial";

        ctx.fillText(
            "WARNING! CRITICAL PRESSURE!",
            x,
            y + 135
        );
    }

    ctx.textAlign = "left";
}

// DRAW PLAYER
function drawPlayer() {

    ctx.save();

    ctx.shadowColor = "#00eaff";
ctx.shadowBlur = 22;

    // LEGS
    ctx.fillStyle = "#263c56";
    ctx.fillRect(player.x + 8, player.y + 57, 10, 23);
    ctx.fillRect(player.x + 23, player.y + 57, 10, 23);

    // BOOTS
    ctx.fillStyle = "#b87922";
    ctx.fillRect(player.x + 4, player.y + 73, 16, 7);
    ctx.fillRect(player.x + 21, player.y + 73, 16, 7);

    // BODY
    ctx.fillStyle = "#d49b39";

    ctx.beginPath();
    ctx.roundRect(
        player.x + 5,
        player.y + 25,
        30,
        38,
        7
    );
    ctx.fill();

    // FACE
    ctx.fillStyle = "#f4d6b0";

    ctx.beginPath();
    ctx.arc(
        player.x + 20,
        player.y + 14,
        14,
        0,
        Math.PI * 2
    );
    ctx.fill();

    // HAIR
    ctx.fillStyle = "#33251e";

    ctx.beginPath();
    ctx.arc(
        player.x + 20,
        player.y + 8,
        14,
        Math.PI,
        Math.PI * 2
    );
    ctx.fill();

    // EYES
    ctx.fillStyle = "#17212b";

    ctx.beginPath();
    ctx.arc(player.x + 15, player.y + 14, 2, 0, Math.PI * 2);
    ctx.arc(player.x + 25, player.y + 14, 2, 0, Math.PI * 2);
    ctx.fill();

    // BELT
    ctx.fillStyle = "#fff0a0";
    ctx.fillRect(player.x + 6, player.y + 49, 28, 5);

    ctx.restore();
}

// DRAW GAME
function drawGame() {

    ctx.clearRect(0, 0, canvas.width, canvas.height);

    // TEMPLE BACKGROUND
    const bg = ctx.createLinearGradient(0, 0, 0, 600);

    bg.addColorStop(0, "#06152f");
    bg.addColorStop(0.5, "#123b58");
    bg.addColorStop(1, "#071a2b");

    ctx.fillStyle = bg;
    ctx.fillRect(0, 0, 1000, 600);

    // MOON
    ctx.save();

    ctx.shadowColor = "#65e5ff";
    ctx.shadowBlur = 35;

    ctx.fillStyle = "#d8f5ff";

    ctx.beginPath();
    ctx.arc(850, 110, 48, 0, Math.PI * 2);
    ctx.fill();

    ctx.restore();

    // STARS
    const stars = [
        [100, 100], [220, 160], [360, 90],
        [520, 140], [680, 80], [940, 200],
        [150, 250], [780, 230], [420, 220]
    ];

    ctx.fillStyle = "#ffffff";

    stars.forEach(([x, y]) => {
        ctx.beginPath();
        ctx.arc(x, y, 2, 0, Math.PI * 2);
        ctx.fill();
    });

    // TEMPLE WALL
    ctx.fillStyle = "rgba(15, 43, 65, 0.65)";
    ctx.fillRect(30, 90, 940, 440);

    // PILLARS
    for (let x of [65, 125, 815, 875]) {

        ctx.fillStyle = "#31556a";
        ctx.fillRect(x, 100, 30, 430);

        ctx.fillStyle = "#c99b42";
        ctx.fillRect(x - 8, 100, 46, 12);
        ctx.fillRect(x - 8, 515, 46, 15);

        ctx.save();

        ctx.shadowColor = "#45dfff";
        ctx.shadowBlur = 12;

        ctx.strokeStyle = "#65e5ff";
        ctx.lineWidth = 2;
        ctx.strokeRect(x, 100, 30, 430);

        ctx.restore();
    }

    // FLOOR
    const floor = ctx.createLinearGradient(0, 530, 0, 600);

    floor.addColorStop(0, "#31566a");
    floor.addColorStop(1, "#071522");

    ctx.fillStyle = floor;
    ctx.fillRect(0, 550, 1000, 50);

    ctx.strokeStyle = "#c99b42";
    ctx.lineWidth = 3;

    ctx.beginPath();
    ctx.moveTo(0, 550);
    ctx.lineTo(1000, 550);
    ctx.stroke();

    // CONNECTING PIPE
    ctx.save();

    ctx.shadowColor = "#ffd36b";
    ctx.shadowBlur = 15;

    ctx.strokeStyle = "#d9a441";
    ctx.lineWidth = 10;

    ctx.beginPath();
    ctx.moveTo(310, 380);
    ctx.lineTo(690, 380);
    ctx.stroke();

    ctx.restore();

    // BALANCE MECHANISM
    ctx.save();

    ctx.shadowColor = "#ffd36b";
    ctx.shadowBlur = 20;

    const gold = ctx.createRadialGradient(
        490, 370, 3, 500, 380, 30
    );

    gold.addColorStop(0, "#fff1a8");
    gold.addColorStop(1, "#b87922");

    ctx.fillStyle = gold;

    ctx.beginPath();
    ctx.arc(500, 380, 25, 0, Math.PI * 2);
    ctx.fill();

    ctx.restore();

    // GAME OBJECTS
    drawPressureGauge();

    drawTank(leftTank, "LEFT VESSEL");
    drawTank(rightTank, "RIGHT VESSEL");

    // SHOW THIRD VESSEL ONLY IN LEVEL 3
    if (currentLevel === 3) {
        drawTank(crystalTank, "CRYSTAL VESSEL");
    }

    drawPlayer();

    // MAGICAL CELEBRATION
    drawCelebrationParticles();
}

// UPDATE PLAYER
function updateGame() {

    if (keys["arrowleft"]) {
        player.x -= player.speed;
    }

    if (keys["arrowright"]) {
        player.x += player.speed;
    }

    // JUMP
    if (
        (keys[" "] || keys["arrowup"] || keys["w"]) &&
        !player.jumping
    ) {
        player.velocityY = -13;
        player.jumping = true;

        playGameSound(880, 0.18, "sine");
    }

    // GRAVITY
    player.y += player.velocityY;
    player.velocityY += 0.6;

    // FLOOR COLLISION
    if (player.y + player.height > 550) {
        player.y = 550 - player.height;
        player.velocityY = 0;
        player.jumping = false;
    }

    // SCREEN BOUNDARY
    player.x = Math.max(
        0,
        Math.min(canvas.width - player.width, player.x)
    );
}
// NEXT LEVEL
document.getElementById("nextLevelButton").addEventListener("click", () => {

    if (currentLevel === 1 && leftTank.water === rightTank.water) {

        currentLevel = 2;
        tidePhase = 0;
        level2Completed = false;

        showLevelTransition(2);

        document.getElementById("levelMessage").textContent =
            "LEVEL 2: MOON-TIDE CHALLENGE";

        document.getElementById("objective").textContent =
            "Objective: Prepare for the changing moon tides!";

        document.getElementById("tideMessage").textContent =
            "The moon is rising...";

    } else if (currentLevel === 2 && level2Completed) {

        currentLevel = 3;

        leftTank.water = 25;
        crystalTank.water = 75;
        rightTank.water = 50;

        level3Completed = false;

        showLevelTransition(3);

        document.getElementById("levelMessage").textContent =
            "LEVEL 3: CRYSTAL RESERVOIR";

        document.getElementById("objective").textContent =
            "Objective: Balance all three vessels!";

        document.getElementById("tideMessage").textContent =
            "The crystal reservoir awakens!";

        checkBalance();

    } else if (currentLevel === 1) {

        document.getElementById("tideMessage").textContent =
            "Complete Level 1 first by balancing both vessels!";

    } else if (currentLevel === 2 && !level2Completed) {

        document.getElementById("tideMessage").textContent =
            "Complete Level 2 before entering Level 3!";

    } else if (currentLevel === 3 && level3Completed) {

        document.getElementById("levelMessage").textContent =
            "ALL THREE LEVELS COMPLETED!";

        document.getElementById("objective").textContent =
            "Congratulations! The ancient temple is restored!";
    }
});

// RESTART LEVEL
document.getElementById("restartButton").addEventListener("click", () => {

    player.x = 100;
    player.y = 470;
    player.velocityY = 0;
    player.jumping = false;

    tidePhase = 0;

    if (currentLevel === 1) {

        leftTank.water = 40;
        rightTank.water = 70;
level1Completed = false;
        document.getElementById("levelMessage").textContent =
            "LEVEL 1: RESTORE THE WATER BALANCE";

        document.getElementById("objective").textContent =
            "Objective: Make both vessels equal to unlock the ancient mechanism!";

        document.getElementById("tideMessage").textContent = "";

    } else if (currentLevel === 2) {

        leftTank.water = 40;
        rightTank.water = 70;
level1Completed = false;
        level2Completed = false;

        document.getElementById("levelMessage").textContent =
            "LEVEL 2: MOON-TIDE CHALLENGE";

        document.getElementById("objective").textContent =
            "Objective: Balance both vessels before the next moon tide!";

        document.getElementById("tideMessage").textContent =
            "The moon is rising...";

    } else if (currentLevel === 3) {

        leftTank.water = 25;
        crystalTank.water = 75;
        rightTank.water = 50;

        level3Completed = false;

        document.getElementById("levelMessage").textContent =
            "LEVEL 3: CRYSTAL RESERVOIR";

        document.getElementById("objective").textContent =
            "Objective: Balance all three vessels!";

        document.getElementById("tideMessage").textContent =
            "The crystal reservoir awakens!";
    }

    checkBalance();
});

// MOON TIDE SYSTEM
function updateTide() {

    if (currentLevel === 2 && !level2Completed) {

        tidePhase++;

        if (tidePhase >= 300) {

            leftTank.water = Math.min(100, leftTank.water + 5);
            rightTank.water = Math.max(0, rightTank.water - 5);

            tidePhase = 0;

            document.getElementById("tideMessage").textContent =
                "Moon tide changed! Adjust the water levels!";

            checkBalance();
        }
    }
}

function showVictoryScreen(level) {
    document.getElementById("victoryTitle").textContent =
        "LEVEL " + level + " COMPLETED!";

    document.getElementById("victoryScreen").style.display = "flex";
}

function closeVictoryScreen() {
    document.getElementById("victoryScreen").style.display = "none";
}

// LEVEL SELECTION SYSTEM

function startLevel(level) {

    currentLevel = level;

    level1Completed = false;
    level2Completed = false;
    level3Completed = false;

    tidePhase = 0;

    if (level === 1) {

        leftTank.water = 40;
        rightTank.water = 70;

        document.getElementById("levelMessage").textContent =
            "LEVEL 1: RESTORE THE WATER BALANCE";

        document.getElementById("objective").textContent =
            "Objective: Make both vessels equal to unlock the ancient mechanism!";

        document.getElementById("tideMessage").textContent = "";

    } else if (level === 2) {

        leftTank.water = 40;
        rightTank.water = 70;

        document.getElementById("levelMessage").textContent =
            "LEVEL 2: MOON-TIDE CHALLENGE";

        document.getElementById("objective").textContent =
            "Objective: Balance both vessels before the next moon tide!";

        document.getElementById("tideMessage").textContent =
            "The moon is rising...";

    } else if (level === 3) {

        leftTank.water = 25;
        crystalTank.water = 75;
        rightTank.water = 50;

        document.getElementById("levelMessage").textContent =
            "LEVEL 3: CRYSTAL RESERVOIR";

        document.getElementById("objective").textContent =
            "Objective: Balance all three vessels!";

        document.getElementById("tideMessage").textContent =
            "The crystal reservoir awakens!";
    }

    document.getElementById("levelSelectScreen").style.display = "none";

    checkBalance();

    document.getElementById("gameCanvas").scrollIntoView({
        behavior: "smooth"
    });
}

// GAME LOOP
function gameLoop() {

    waterAnimation += 0.05;

    updateTide();
    updateGame();
    drawGame();

    requestAnimationFrame(gameLoop);
}

// START GAME
checkBalance();
gameLoop();

// VICTORY CELEBRATION

function showVictoryScreen() {
    const victoryScreen = document.getElementById("victoryScreen");

    victoryScreen.style.display = "flex";
}

function closeVictoryScreen() {
    const victoryScreen = document.getElementById("victoryScreen");

    victoryScreen.style.display = "none";
}

// LEVEL TRANSITION FUNCTION

function showLevelTransition(levelNumber) {

    const transition = document.getElementById("levelTransition");
    const title = document.getElementById("transitionTitle");
    const subtitle = document.getElementById("transitionSubtitle");

    title.textContent = "LEVEL " + levelNumber + " UNLOCKED!";
    subtitle.textContent = "Your next challenge awaits...";

    transition.style.display = "flex";

    setTimeout(() => {
        transition.style.opacity = "1";
    }, 50);

    setTimeout(() => {
        transition.style.opacity = "0";

        setTimeout(() => {
            transition.style.display = "none";
        }, 500);

    }, 2000);
}
// BACKGROUND MUSIC BUTTON
const musicToggleButton = document.getElementById("musicToggleButton");

musicToggleButton.addEventListener("click", function () {

    if (musicPlaying) {
        stopMagicalMusic();
        musicToggleButton.textContent = "🎵 Music OFF";
    } else {
        startMagicalMusic();
        musicToggleButton.textContent = "🎵 Music ON";
    }

});