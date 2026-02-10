const gameField = document.getElementById("game-field");
const ctx = gameField.getContext("2d");
const gridSize = 20;
const cellCount = gameField.width / gridSize;

let snake = [];
let food = {};
let direction;
let nextDirection;
let highscore = 0;
let score;
let gameInterval;

function initGame() {
    snake = [
        {x: 5, y: 5}, // head
        {x: 4, y: 5},
        {x: 3, y: 5}
    ];
    score = 0;
    direction = "right";
    nextDirection = "right";
    updateScore();
    createFood();
}

function updateScore() {
    document.getElementById("score").textContent = score;

    if (score > highscore) {
        highscore = score;
        document.getElementById("highscore").textContent = highscore;
    }
}

function createFood() {
    food = {
        x: Math.floor(Math.random() * cellCount),
        y: Math.floor(Math.random() * cellCount)
    };

    for (let cell of snake) {
        if (cell.x === food.x && cell.y === food.y) {
            createFood();
            break;
        }
    }
}

function drawGame() {
    // Чистим поле
    ctx.fillStyle = "#3f2f37";
    ctx.fillRect(0, 0, gameField.width, gameField.height);

    // Отрисовка еды
    ctx.fillStyle = "#daf6a2";
    ctx.fillRect(food.x * gridSize, food.y * gridSize, gridSize - 2, gridSize - 2);

    // Отрисовка змейки
    snake.forEach((cell, index) => {
        ctx.fillStyle = index === 0 ? "#ffbce5" : "#cc96b7"; 
        ctx.fillRect(cell.x * gridSize, cell.y * gridSize, gridSize - 2, gridSize - 2);
    });
}

function gameLoop() {
    moveSnake();
    drawGame();
}

function startGame() {
    document.getElementById("game-over").style.display = "none";
    initGame();
    if (gameInterval)
        clearInterval(gameInterval);
    gameInterval = setInterval(gameLoop, 100);
}

function moveSnake() {
    direction = nextDirection;
    const head = { x: snake[0].x, y: snake[0].y };

    switch (direction) {
        case "right":
            head.x++;
            break;
        case "left":
            head.x--;
            break;
        case "up":
            head.y--;
            break
        case "down":
            head.y++;
            break;
    }

    if (head.x < 0 || head.y < 0 || head.x >= cellCount || head.y >= cellCount) {
        gameOver();
        return;
    }

    for (let cell of snake) {
        if (head.x === cell.x && head.y === cell.y) {
            gameOver();
            return;
        }
    }

    snake.unshift(head);

    if (head.x === food.x && head.y === food.y) {
        score += 10;
        updateScore();
        createFood();
    } else {
        snake.pop();
    }
}

function gameOver() {
    clearInterval(gameInterval);
    document.getElementById("game-over").style.display = "block";
    document.getElementById("final-score").textContent = score;
}

document.addEventListener("keydown", (event) => {
    switch (event.key) {
        case "ArrowUp":
            if (direction !== "down") nextDirection = "up";
            break;
        case "ArrowDown":
            if (direction !== "up") nextDirection = "down";
            break;
        case "ArrowLeft":
            if (direction !== "right") nextDirection = "left";
            break;
        case "ArrowRight":
            if (direction !== "left") nextDirection = "right";
            break;
    }
});

startGame();
