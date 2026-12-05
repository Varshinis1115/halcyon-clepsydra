
const canvas = document.getElementById("gameCanvas");
const ctx = canvas.getContext("2d");

canvas.width = 1000;
canvas.height = 600;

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
}

drawGame();
