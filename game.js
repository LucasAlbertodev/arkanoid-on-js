'use strict';

const BLOCK_POINTS = 10;
const INITIAL_LIVES = 3;
const LIFE_ICON_SIZE = 16;
const LIFE_ICON_GAP = 6;
const BASE_BALL_SPEED = 360; // px/s, level 1
const LEVEL_SPEED_FACTOR = 1.07; // multiplier applied per level
const PADDLE_WIDTH = 81; // half of the native sprite width
const PADDLE_HEIGHT = 14;
const PADDLE_Y = 560;
const PADDLE_SPEED = 600; // px/s, keyboard only
const MAX_BOUNCE_ANGLE = 60; // degrees from vertical
const LAUNCH_ANGLE = 30; // degrees from vertical, to a random side
const MAX_FRAME_TIME = 1 / 30; // s, keeps the ball from jumping after a long frame

const BLOCK_WIDTH = 64;
const BLOCK_HEIGHT = 32;
const GRID_X = 80;
const GRID_Y = 80;
const HUD_Y = 40;

// Level select grid: 5 columns, 2 rows.
const SELECT_COLUMNS = 5;
const SELECT_CELL_SIZE = 96;
const SELECT_CELL_GAP = 24;
const SELECT_X = 112;
const SELECT_Y = 240;

// Keys from assets/spritesheet.js. Some do not match the art: cyan looks green,
// green looks light blue, magenta looks purple and hotpink looks orange.
const BLOCK_COLORS = {
  R: 'red', Y: 'yellow', C: 'cyan', G: 'green', M: 'magenta', H: 'hotpink',
};

const LEVEL_COUNT = 10;

// 10 columns per row. "." is an empty cell. Later levels are built from these rows.
const LEVELS = [
  // Level 1: full wall, 40 blocks
  [
    'RRRRRRRRRR',
    'HHHHHHHHHH',
    'YYYYYYYYYY',
    'CCCCCCCCCC',
  ],
  // Level 2: pyramid, 30 blocks
  [
    '....RR....',
    '...HHHH...',
    '..YYYYYY..',
    '.CCCCCCCC.',
    'GGGGGGGGGG',
  ],
  // Level 3: three towers, 48 blocks
  [
    'RRR.RR.RRR',
    'HHH.HH.HHH',
    'YYY.YY.YYY',
    'CCC.CC.CCC',
    'GGG.GG.GGG',
    'MMM.MM.MMM',
  ],
];

// Rows of each random level, from level 4 to level 10.
const RANDOM_LEVEL_ROWS = [5, 5, 6, 6, 7, 7, 8];

const SOUNDS = {
  bounce: new Audio('assets/sounds/ball-bounce.mp3'),
  break: new Audio('assets/sounds/break-sound.mp3'),
};

const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');

const state = {
  phase: 'select', // 'select' | 'ready' | 'playing' | 'clearing' | 'won' | 'gameover'
  selectedIndex: 0, // highlighted level on the select screen
  levelIndex: 0,
  score: 0,
  lives: INITIAL_LIVES,
  paddle: {
    x: (canvas.width - PADDLE_WIDTH) / 2,
    y: PADDLE_Y,
    w: PADDLE_WIDTH,
    h: PADDLE_HEIGHT,
  },
  ball: { x: 392, y: 544, w: 16, h: 16, vx: 0, vy: 0 },
  blocks: [], // filled by startLevel: { x, y, w, h, color }
  explosions: [], // { x, y, w, h, color, elapsed }, elapsed in ms
};

function pickRandomIndex(list) {
  return Math.floor(Math.random() * list.length);
}

// Rows are taken out of the pool, so a level never uses the same one twice.
function buildRandomLayout(rowCount) {
  const pool = LEVELS.flat();
  const letters = Object.keys(BLOCK_COLORS);
  const layout = [];
  while (layout.length < rowCount) {
    const [row] = pool.splice(pickRandomIndex(pool), 1);
    layout.push(row.replace(/[^.]/g, letters[pickRandomIndex(letters)]));
  }
  return layout;
}

function getLayout(levelIndex) {
  if (levelIndex < LEVELS.length) return LEVELS[levelIndex];
  return buildRandomLayout(RANDOM_LEVEL_ROWS[levelIndex - LEVELS.length]);
}

// Plays a copy, so sounds that are still playing are not cut off.
function playSound(name) {
  // Sound is an extra: a missing or blocked file must not stop the game.
  SOUNDS[name].cloneNode().play().catch(() => {});
}

function buildBlocks(levelIndex) {
  const blocks = [];
  getLayout(levelIndex).forEach((row, rowIndex) => {
    [...row].forEach((cell, columnIndex) => {
      if (cell === '.') return;
      blocks.push({
        x: GRID_X + columnIndex * BLOCK_WIDTH,
        y: GRID_Y + rowIndex * BLOCK_HEIGHT,
        w: BLOCK_WIDTH,
        h: BLOCK_HEIGHT,
        color: BLOCK_COLORS[cell],
      });
    });
  });
  return blocks;
}

const keys = { ArrowLeft: false, ArrowRight: false };

// How many levels each key moves the highlight on the select screen.
const SELECT_MOVES = {
  ArrowLeft: -1, ArrowRight: 1, ArrowUp: -SELECT_COLUMNS, ArrowDown: SELECT_COLUMNS,
};

function movePaddleTo(x) {
  const { paddle } = state;
  paddle.x = Math.max(0, Math.min(canvas.width - paddle.w, x));
}

function placeBallOnPaddle() {
  const { paddle, ball } = state;
  ball.x = paddle.x + (paddle.w - ball.w) / 2;
  ball.y = paddle.y - ball.h;
}

// Angle in degrees from vertical: negative goes left, positive goes right.
function sendBallUp(angle) {
  const speed = BASE_BALL_SPEED * LEVEL_SPEED_FACTOR ** state.levelIndex;
  const radians = (angle * Math.PI) / 180;
  state.ball.vx = speed * Math.sin(radians);
  state.ball.vy = -speed * Math.cos(radians);
}

function launchBall() {
  sendBallUp(Math.random() < 0.5 ? -LAUNCH_ANGLE : LAUNCH_ANGLE);
  state.phase = 'playing';
  playSound('bounce');
}

function isGameFinished() {
  return state.phase === 'won' || state.phase === 'gameover';
}

function startNewGame(levelIndex) {
  state.score = 0;
  state.lives = INITIAL_LIVES;
  startLevel(levelIndex);
}

// Highlights the level where the game ended, so the player can retry it at once.
function openLevelSelect() {
  state.selectedIndex = state.levelIndex;
  state.phase = 'select';
}

function getSelectCell(levelIndex) {
  const step = SELECT_CELL_SIZE + SELECT_CELL_GAP;
  return {
    x: SELECT_X + (levelIndex % SELECT_COLUMNS) * step,
    y: SELECT_Y + Math.floor(levelIndex / SELECT_COLUMNS) * step,
    w: SELECT_CELL_SIZE,
    h: SELECT_CELL_SIZE,
  };
}

// Returns the level whose cell contains the point, or -1 outside the cells.
function findSelectCell(x, y) {
  for (let i = 0; i < LEVEL_COUNT; i += 1) {
    const cell = getSelectCell(i);
    if (x >= cell.x && x < cell.x + cell.w && y >= cell.y && y < cell.y + cell.h) return i;
  }
  return -1;
}

// A move that would leave the grid is ignored.
function moveSelection(offset) {
  const levelIndex = state.selectedIndex + offset;
  if (levelIndex >= 0 && levelIndex < LEVEL_COUNT) state.selectedIndex = levelIndex;
}

// One click does one thing: the click that chooses a level does not launch the ball.
function handleClick(event) {
  if (state.phase === 'select') {
    const levelIndex = findSelectCell(event.offsetX, event.offsetY);
    if (levelIndex !== -1) startNewGame(levelIndex);
  } else if (isGameFinished()) {
    openLevelSelect();
  } else if (state.phase === 'ready') {
    launchBall();
  }
}

function bounceOffWalls() {
  const { ball } = state;
  const maxX = canvas.width - ball.w;
  // Checked once for all walls, so a corner hit plays a single sound.
  if (ball.x < 0 || ball.x > maxX || ball.y < 0) playSound('bounce');
  if (ball.x < 0) {
    ball.x = 0;
    ball.vx = Math.abs(ball.vx);
  } else if (ball.x > maxX) {
    ball.x = maxX;
    ball.vx = -Math.abs(ball.vx);
  }
  if (ball.y < 0) {
    ball.y = 0;
    ball.vy = Math.abs(ball.vy);
  }
}

function overlaps(a, b) {
  return a.x < b.x + b.w && a.x + a.w > b.x && a.y < b.y + b.h && a.y + a.h > b.y;
}

function bounceOffPaddle() {
  const { paddle, ball } = state;
  // Only a falling ball bounces, so it cannot get stuck inside the paddle.
  if (ball.vy <= 0 || !overlaps(ball, paddle)) return;

  const ballCenter = ball.x + ball.w / 2;
  const paddleCenter = paddle.x + paddle.w / 2;
  // -1 at the left edge, 0 at the center, 1 at the right edge.
  const hit = Math.max(-1, Math.min(1, (ballCenter - paddleCenter) / (paddle.w / 2)));
  ball.y = paddle.y - ball.h;
  sendBallUp(hit * MAX_BOUNCE_ANGLE);
  playSound('bounce');
}

// How long ago, in seconds, the ball crossed the face of the block it was moving
// toward on each axis. The smaller time belongs to the face it actually hit.
function getEntryTimes(ball, block) {
  const depthX = ball.vx > 0 ? ball.x + ball.w - block.x : block.x + block.w - ball.x;
  const depthY = ball.vy > 0 ? ball.y + ball.h - block.y : block.y + block.h - ball.y;
  return { x: depthX / Math.abs(ball.vx), y: depthY / Math.abs(ball.vy) };
}

// Resolves at most one block per frame: hitting two at once would flip the
// velocity twice and cancel the bounce.
function bounceOffBlocks() {
  const { ball, blocks } = state;
  let hitBlock = null;
  let hitTimes = null;
  for (const block of blocks) {
    if (!overlaps(ball, block)) continue;
    const times = getEntryTimes(ball, block);
    // The block touched first is the one entered the longest time ago.
    if (!hitBlock || Math.min(times.x, times.y) > Math.min(hitTimes.x, hitTimes.y)) {
      hitBlock = block;
      hitTimes = times;
    }
  }
  if (!hitBlock) return;

  if (hitTimes.x < hitTimes.y) {
    ball.x = ball.vx > 0 ? hitBlock.x - ball.w : hitBlock.x + hitBlock.w;
    ball.vx = -ball.vx;
  } else {
    ball.y = ball.vy > 0 ? hitBlock.y - ball.h : hitBlock.y + hitBlock.h;
    ball.vy = -ball.vy;
  }
  blocks.splice(blocks.indexOf(hitBlock), 1);
  state.explosions.push({ ...hitBlock, elapsed: 0 });
  state.score += BLOCK_POINTS;
  playSound('bounce');
  playSound('break');
}

// Finished explosions are removed here so draw never asks for a frame past the last one.
function updateExplosions(dt) {
  for (const explosion of state.explosions) {
    explosion.elapsed += dt * 1000; // dt is in seconds, elapsed in milliseconds
  }
  state.explosions = state.explosions.filter(({ elapsed }) => elapsed < EXPLOSION_DURATION);
}

function startLevel(levelIndex) {
  state.levelIndex = levelIndex;
  state.blocks = buildBlocks(levelIndex);
  state.explosions = [];
  state.phase = 'ready';
}

function completeLevel() {
  if (state.levelIndex === LEVEL_COUNT - 1) {
    state.phase = 'won';
  } else {
    startLevel(state.levelIndex + 1);
  }
}

function loseLife() {
  state.lives -= 1;
  state.phase = state.lives > 0 ? 'ready' : 'gameover';
}

function updateBall(dt) {
  const { ball } = state;
  ball.x += ball.vx * dt;
  ball.y += ball.vy * dt;
  bounceOffWalls();
  bounceOffBlocks();
  if (state.blocks.length === 0) {
    state.phase = 'clearing';
    return;
  }
  bounceOffPaddle();

  if (ball.y > canvas.height) loseLife();
}

function update(dt) {
  updateExplosions(dt);
  // The level ends only after the explosion of its last block has been seen.
  if (state.phase === 'clearing' && state.explosions.length === 0) completeLevel();

  const direction = Number(keys.ArrowRight) - Number(keys.ArrowLeft);
  movePaddleTo(state.paddle.x + direction * PADDLE_SPEED * dt);

  if (state.phase === 'playing') updateBall(dt);
  if (state.phase === 'ready') placeBallOnPaddle();
}

function drawHud() {
  ctx.fillStyle = '#fff';
  ctx.font = '20px sans-serif';
  ctx.textBaseline = 'middle';
  ctx.textAlign = 'left';
  ctx.fillText(`Score: ${state.score}`, GRID_X, HUD_Y);
  ctx.textAlign = 'center';
  ctx.fillText(`Level: ${state.levelIndex + 1}`, canvas.width / 2, HUD_Y);
  drawLives();
}

function drawLives() {
  const step = LIFE_ICON_SIZE + LIFE_ICON_GAP;
  // Space is reserved for every initial life so the label stays still as lives are lost.
  const iconsX = canvas.width - GRID_X - INITIAL_LIVES * step + LIFE_ICON_GAP;
  ctx.textAlign = 'right';
  ctx.fillText('Lives:', iconsX - LIFE_ICON_GAP, HUD_Y);
  for (let i = 0; i < state.lives; i += 1) {
    drawSprite(ctx, 'ball', iconsX + i * step, HUD_Y - LIFE_ICON_SIZE / 2, LIFE_ICON_SIZE, LIFE_ICON_SIZE);
  }
}

function drawFinalScreen() {
  const centerX = canvas.width / 2;
  const centerY = canvas.height / 2;
  ctx.fillStyle = 'rgba(0, 0, 0, 0.75)';
  ctx.fillRect(0, 0, canvas.width, canvas.height);
  ctx.fillStyle = '#fff';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.font = '48px sans-serif';
  ctx.fillText(state.phase === 'won' ? 'You win!' : 'Game over', centerX, centerY - 60);
  ctx.font = '28px sans-serif';
  ctx.fillText(`Final score: ${state.score}`, centerX, centerY);
  ctx.font = '20px sans-serif';
  ctx.fillText('Press Enter or click to choose a level', centerX, centerY + 50);
}

function drawSelectScreen() {
  const centerX = canvas.width / 2;
  ctx.fillStyle = '#fff';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.font = '48px sans-serif';
  ctx.fillText('Select a level', centerX, 150);
  ctx.font = '20px sans-serif';
  ctx.fillText('Use the arrow keys and Enter, or click a level', centerX, 510);

  ctx.font = '36px sans-serif';
  ctx.strokeStyle = '#fff';
  ctx.lineWidth = 2;
  for (let i = 0; i < LEVEL_COUNT; i += 1) {
    const { x, y, w, h } = getSelectCell(i);
    const isSelected = i === state.selectedIndex;
    // The highlighted cell is filled, with dark text on it.
    if (isSelected) ctx.fillRect(x, y, w, h);
    ctx.strokeRect(x, y, w, h);
    ctx.fillStyle = isSelected ? '#000' : '#fff';
    ctx.fillText(String(i + 1), x + w / 2, y + h / 2);
    ctx.fillStyle = '#fff';
  }
}

function drawExplosions() {
  for (const { x, y, w, h, color, elapsed } of state.explosions) {
    const frames = EXPLOSION_FRAMES[color];
    const frameIndex = Math.floor(elapsed / (EXPLOSION_DURATION / frames.length));
    drawFrame(ctx, frames[frameIndex], x, y, w, h);
  }
}

function draw() {
  const { paddle, ball, blocks } = state;
  ctx.clearRect(0, 0, canvas.width, canvas.height);
  if (state.phase === 'select') {
    drawSelectScreen();
    return;
  }
  for (const block of blocks) {
    drawSprite(ctx, `block_${block.color}`, block.x, block.y, block.w, block.h);
  }
  drawExplosions();
  drawSprite(ctx, 'paddle', paddle.x, paddle.y, paddle.w, paddle.h);
  drawSprite(ctx, 'ball', ball.x, ball.y, ball.w, ball.h);
  drawHud();
  if (isGameFinished()) drawFinalScreen();
}

let lastTime = 0;

function frame(time) {
  const dt = Math.min((time - lastTime) / 1000, MAX_FRAME_TIME);
  lastTime = time;
  update(dt);
  draw();
  requestAnimationFrame(frame);
}

window.addEventListener('keydown', (event) => {
  if (event.key === ' ') {
    event.preventDefault(); // Space would scroll the page in small windows.
    if (event.repeat) return; // A held key must not act again on the next screen.
    if (state.phase === 'select') startNewGame(state.selectedIndex);
    else if (state.phase === 'ready') launchBall();
    return;
  }
  if (event.key === 'Enter') {
    if (event.repeat) return;
    if (state.phase === 'select') startNewGame(state.selectedIndex);
    else if (isGameFinished()) openLevelSelect();
    return;
  }
  if (state.phase === 'select' && event.key in SELECT_MOVES) {
    event.preventDefault();
    moveSelection(SELECT_MOVES[event.key]);
    return;
  }
  if (!(event.key in keys)) return;
  event.preventDefault(); // Arrow keys would scroll the page in small windows.
  keys[event.key] = true;
});

window.addEventListener('keyup', (event) => {
  if (event.key in keys) keys[event.key] = false;
});

// Without this, a key held while the window loses focus would stay pressed.
window.addEventListener('blur', () => {
  keys.ArrowLeft = false;
  keys.ArrowRight = false;
});

canvas.addEventListener('mousemove', (event) => {
  movePaddleTo(event.offsetX - state.paddle.w / 2);
  if (state.phase === 'select') {
    const levelIndex = findSelectCell(event.offsetX, event.offsetY);
    if (levelIndex !== -1) state.selectedIndex = levelIndex;
  }
});

canvas.addEventListener('click', handleClick);

loadSpritesheet(() => {
  requestAnimationFrame((time) => {
    lastTime = time;
    frame(time);
  });
});
