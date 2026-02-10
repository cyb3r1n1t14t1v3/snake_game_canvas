const gameField = document.getElementsByClassName("game-field")[0];
const autoModeCheckBox = document.getElementById("auto-mode");
const ctx = gameField.getContext("2d");
const gridSize = 20;
const cellCount = gameField.width / gridSize;

let snake = [];
let food = {};
let direction = "right";
let nextDirection = "right";
let highScore = 0;
let score;
let gameInterval;
let timerInterval;

let isGameOver;
let isGamePaused;
let time;
let saveTime;
let currentFoodType;

const foodTypes = [{
        timeToLife: 0,
        color: "#daf6a2",
        scoreBonus: 10,
        effect: null
    }, {
        timeToLife: 5,
        color: "#7559ca",
        scoreBonus: 20,
        effect: (snake) => {
            snake.push({...snake[snake.length - 1]});
        }
    }, {
        timeToLife: 3,
        color: "#c53b4a",
        scoreBonus: 50,
        effect: () => {
            changeGameSpeed(50);
            setTimeout(() => {
                if (!isGameOver) {
                    changeGameSpeed(100);
                }
            }, 3000);
        }
    }, {
        timeToLife: 10,
        color: "RED",
        scoreBonus: 100,
        effect: () => {
            changeGameSpeed(200)
            setTimeout(() => {
                if (!isGameOver) {
                    changeGameSpeed(100);
                }
            }, 3000);
        }
    }
]

function changeGameSpeed(newSpeed) {
    clearInterval(gameInterval);
    gameInterval = setInterval(gameLoop, newSpeed);
}

function initGame() {
    snake = [
        {x: 5, y: 5},
        {x: 4, y: 5},
        {x: 3, y: 5}
    ];
    isGameOver = false;
    score = 0;
    time = 0;
    saveTime = 0;
    isGamePaused = false;
    autoModeCheckBox.checked = false;
    direction = "right";
    nextDirection = "right";
    updateScore();
    createFood();
}

function updateScore() {
    document.getElementById("score").textContent = score;

    if (score > highScore) {
        highScore = score;
        document.getElementById("highscore").textContent = highScore;
    }
}

function createFood() {
    currentFoodType = foodTypes[Math.floor(Math.random() * foodTypes.length)]

    food = {
        x: Math.floor(Math.random() * cellCount),
        y: Math.floor(Math.random() * cellCount),
    };

    for (let cell of snake) {
        if (cell.x === food.x && cell.y === food.y) {
            createFood();
            break;
        }
    }
}

function hslToHex(h, s, l) {
    l /= 100;
    const a = s * Math.min(l, 1 - l) / 100;
    const f = n => {
        const k = (n + h / 30) % 12;
        const color = l - a * Math.max(Math.min(k - 3, 9 - k, 1), -1);
        return Math.round(255 * color).toString(16).padStart(2, '0'); 
    };
    return `#${f(0)}${f(8)}${f(4)}`;
}

function drawGame() {
    // Чистим поле
    ctx.fillStyle = "#3f2f37";
    ctx.fillRect(0, 0, gameField.width, gameField.height);

    // Отрисовка еды
    ctx.fillStyle = currentFoodType.color;
    ctx.fillRect(food.x * gridSize, food.y * gridSize, gridSize - 2, gridSize - 2);

    // Отрисовка змейки
    snake.forEach((cell, index) => {
        ctx.fillStyle = index === 0 ? "#ffbce5" : "#cc96b7";
        ctx.fillRect(cell.x * gridSize, cell.y * gridSize, gridSize - 2, gridSize - 2);
    });
}

function ttlProcess() {
    if (currentFoodType.timeToLife === 0) return;

    if (time - saveTime >= currentFoodType.timeToLife) {
        saveTime = time;
        
        createFood();
    }
}

function gameLoop() {
    document.getElementById("time").textContent = Math.floor(time);

    if (!isGamePaused) {
        ttlProcess();
        autoMode()
        moveSnake(); 
        drawGame();
    }
}

function timerTick() {
    time += 1;
}

function startGame() {
    document.getElementById("game-over").style.display = "none";
    initGame();

    if (gameInterval || timerInterval) {
        clearInterval(gameInterval);
        clearInterval(timerInterval);
    }

    gameInterval = setInterval(gameLoop, 100);
    timerInterval = setInterval(timerTick, 1000);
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
        score += currentFoodType.scoreBonus;
        updateScore();

        if (currentFoodType.effect) {
            currentFoodType.effect(snake);
        }

        createFood();

        saveTime = time;
    } else {
        snake.pop();
    }
}

function gameOver() {
    isGameOver = true;

    clearInterval(gameInterval);
    document.getElementById("game-over").style.display = "block";
    document.getElementById("final-score").textContent = score;
    document.getElementById("final-time").textContent = Math.floor(time);
}

function switchAutoMode() {
    autoModeCheckBox.checked = !autoModeCheckBox.checked;
}

function autoMode() {
    const head = { x: snake[0].x, y: snake[0].y };

    const directions = [
        { dir: "right", x: head.x + 1, y: head.y },
        { dir: "left", x: head.x - 1, y: head.y },
        { dir: "down", x: head.x, y: head.y + 1 },
        { dir: "up", x: head.x, y: head.y - 1 }
    ];

    const validDirections = directions.filter(d => 
        d.x >= 0 && d.x < cellCount &&
        d.y >= 0 && d.y < cellCount &&
        !snake.slice(1).some(cell => cell.x === d.x && cell.y === d.y)
    );

    const foodDirections = validDirections.filter(d => 
        (d.dir === "right" && food.x > head.x) ||
        (d.dir === "left" && food.x < head.x) ||
        (d.dir === "down" && food.y > head.y) ||
        (d.dir === "up" && food.y < head.y)
    );

    if (autoModeCheckBox.checked) {
        if (foodDirections.length > 0) {
            nextDirection = foodDirections[0].dir 
        } else if (validDirections.length > 0) {
            nextDirection = validDirections[0].dir 
        }
    }
}

function pauseSwitch(event) {
    isGamePaused = !isGamePaused;
    let playPauseButton = event.querySelector("svg");

    playPauseButton.innerHTML = `
    <use href="${isGamePaused 
        ? 'icon/weui_pause-filled.svg#pause' 
        : 'icon/stash_play-solid.svg#play'}">
    `;

    if (isGamePaused) clearInterval(timerInterval);
    else timerInterval = setInterval(timerTick, 1000);
}

document.addEventListener("keydown", (event) => {
    switch (event.code) {
        case "KeyW":
            if (direction !== "down") nextDirection = "up";
            break;
        case "KeyS":
            if (direction !== "up") nextDirection = "down";
            break;
        case "KeyA":
            if (direction !== "right") nextDirection = "left";
            break;
        case "KeyD":
            if (direction !== "left") nextDirection = "right";
            break;
    }
});


startGame();
