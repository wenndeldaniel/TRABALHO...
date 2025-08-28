// Snake game — paste in JS panel
const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');

const scoreEl = document.getElementById('score');
const highEl = document.getElementById('highscore');
const startBtn = document.getElementById('startBtn');
const speedControl = document.getElementById('speed');

const gridSize = 20;        // número de células por linha (canvas 400 / 20 = 20px cada)
const tileCount = 20;       // canvas 400 / 20 = 20 tiles
const tilePx = canvas.width / tileCount;

let snake = [];
let dir = { x: 1, y: 0 }; // direção atual
let food = { x: 10, y: 10 };
let score = 0;
let highscore = parseInt(localStorage.getItem('snakeHigh') || '0', 10);
highEl.textContent = highscore;

let gameInterval = null;
let fps = 8; // frames por segundo (ajustável via slider)
let isRunning = false;

// inicia/reseta o jogo
function startGame() {
  clearInterval(gameInterval);
  snake = [{ x: 8, y: 10 }, { x: 7, y: 10 }, { x: 6, y: 10 }];
  dir = { x: 1, y: 0 };
  placeFood();
  score = 0;
  scoreEl.textContent = score;
  fps = parseInt(speedControl.value, 10);
  isRunning = true;
  gameInterval = setInterval(gameLoop, 1000 / fps);
}

// coloca comida em posição livre
function placeFood(){
  while(true){
    const x = Math.floor(Math.random() * tileCount);
    const y = Math.floor(Math.random() * tileCount);
    if (!snake.some(s => s.x === x && s.y === y)){
      food = { x, y };
      return;
    }
  }
}

// lógica principal do jogo
function gameLoop(){
  update();
  draw();
}

function update(){
  // move a cobra: adiciona nova cabeça conforme direção
  const head = { x: snake[0].x + dir.x, y: snake[0].y + dir.y };

  // colisão com paredes -> fim de jogo
  if(head.x < 0 || head.x >= tileCount || head.y < 0 || head.y >= tileCount){
    gameOver();
    return;
  }

  // colisão com o próprio corpo
  if(snake.some(seg => seg.x === head.x && seg.y === head.y)){
    gameOver();
    return;
  }

  snake.unshift(head);

  // comeu comida?
  if(head.x === food.x && head.y === food.y){
    score += 10;
    scoreEl.textContent = score;
    placeFood();
    // aumenta velocidade gradualmente (limite)
    fps = Math.min(20, fps + 0.5);
    restartInterval();
    if(score > highscore){
      highscore = score;
      localStorage.setItem('snakeHigh', highscore);
      highEl.textContent = highscore;
    }
  } else {
    snake.pop(); // remove cauda (não cresceu)
  }
}

function restartInterval(){
  clearInterval(gameInterval);
  gameInterval = setInterval(gameLoop, 1000 / fps);
}

function gameOver(){
  isRunning = false;
  clearInterval(gameInterval);
  alert('Game over! Score: ' + score);
}

// desenho
function draw(){
  // fundo
  ctx.fillStyle = '#071122';
  ctx.fillRect(0, 0, canvas.width, canvas.height);

  // grade sutil (opcional)
  ctx.strokeStyle = 'rgba(255,255,255,0.02)';
  for(let i=0;i<tileCount;i++){
    ctx.beginPath();
    ctx.moveTo(i * tilePx,0);
    ctx.lineTo(i * tilePx, canvas.height);
    ctx.moveTo(0, i * tilePx);
    ctx.lineTo(canvas.width, i * tilePx);
    ctx.stroke();
  }

  // comida
  ctx.fillStyle = '#ff6b6b';
  ctx.fillRect(food.x * tilePx + 2, food.y * tilePx + 2, tilePx - 4, tilePx - 4);

  // cobra
  for(let i=0;i<snake.length;i++){
    const s = snake[i];
    if(i === 0){
      ctx.fillStyle = '#66ff99'; // cabeça
    } else {
      ctx.fillStyle = '#3fe08a'; // corpo
    }
    ctx.fillRect(s.x * tilePx + 1, s.y * tilePx + 1, tilePx - 2, tilePx - 2);
  }
}

// controles por teclado
window.addEventListener('keydown', e => {
  if(!isRunning && ['ArrowUp','ArrowDown','ArrowLeft','ArrowRight','w','a','s','d','W','A','S','D'].includes(e.key)){
    startGame();
  }
  switch(e.key){
    case 'ArrowUp':
    case 'w':
    case 'W':
      if(dir.y !== 1) dir = { x: 0, y: -1 };
      break;
    case 'ArrowDown':
    case 's':
    case 'S':
      if(dir.y !== -1) dir = { x: 0, y: 1 };
      break;
    case 'ArrowLeft':
    case 'a':
    case 'A':
      if(dir.x !== 1) dir = { x: -1, y: 0 };
      break;
    case 'ArrowRight':
    case 'd':
    case 'D':
      if(dir.x !== -1) dir = { x: 1, y: 0 };
      break;
  }
});

// botão iniciar/reiniciar
startBtn.addEventListener('click', startGame);

// slider de velocidade manual
speedControl.addEventListener('input', () => {
  const v = parseInt(speedControl.value, 10);
  fps = v;
  if(isRunning) restartInterval();
});

// --- suporte swipe (mobile) ---
let touchStartX = 0, touchStartY = 0;
canvas.addEventListener('touchstart', (e) => {
  const t = e.touches[0];
  touchStartX = t.clientX;
  touchStartY = t.clientY;
}, {passive:true});

canvas.addEventListener('touchmove', (e) => {
  if(!touchStartX) return;
  const t = e.touches[0];
  const dx = t.clientX - touchStartX;
  const dy = t.clientY - touchStartY;
  if(Math.abs(dx) > 20 || Math.abs(dy) > 20){
    if(Math.abs(dx) > Math.abs(dy)){
      // horizontal
      if(dx > 0 && dir.x !== -1) dir = { x:1, y:0 };
      if(dx < 0 && dir.x !== 1) dir = { x:-1, y:0 };
    } else {
      // vertical
      if(dy > 0 && dir.y !== -1) dir = { x:0, y:1 };
      if(dy < 0 && dir.y !== 1) dir = { x:0, y:-1 };
    }
    // iniciar se ainda não rodando
    if(!isRunning) startGame();
    touchStartX = 0;
    touchStartY = 0;
  }
}, {passive:true});

// start paused, show initial frame
draw(); 