# SPEC 01 — Playable Arkanoid MVP

> **Status:** Implemented
> **Depends on:** None
> **Date:** 2026-12-29
> **Objective:** Build a browser-playable Arkanoid with three levels, three lives, a basic score, and simple victory and game over screens.

## Scope

**In:**

- An 800x600 fixed-size canvas in `index.html`, styled by `styles.css`, with all game logic in `game.js`.
- Paddle control with the left/right arrow keys and with the mouse.
- Ball launch with Space or click.
- Ball bounces off the left, right and top walls, the paddle and the blocks.
- A bounce angle that depends on where the ball hits the paddle.
- Three fixed levels with different layouts, each about 15% faster than the previous one.
- Blocks that break in one hit and give 10 points each.
- Three lives per game. Lives and score carry over between levels.
- On-screen score, lives and level number.
- A simple victory screen and a simple game over screen, both showing the final score.
- Restart from level 1 with Enter or click on either final screen.
- All on-screen text in English.

**Out of scope (for future specs):**

- Sounds.
- Block explosion animations.
- Pause.
- Saved high scores or any other persistence.
- Touch controls and responsive canvas scaling.
- Power-ups, enemies and blocks that need more than one hit.
- Start menu and level selection.

## Data model

All of this lives in `game.js`. Nothing is saved between sessions.

```js
const BLOCK_POINTS = 10;
const INITIAL_LIVES = 3;
const BASE_BALL_SPEED = 360; // px/s, level 1
const LEVEL_SPEED_FACTOR = 1.15; // multiplier applied per level
const PADDLE_WIDTH = 81; // half of the native sprite width
const PADDLE_HEIGHT = 14;
const PADDLE_Y = 560;
const PADDLE_SPEED = 600; // px/s, keyboard only
const MAX_BOUNCE_ANGLE = 60; // degrees from vertical

// 10 columns per row. "." is an empty cell.
const BLOCK_COLORS = {
  R: 'red', Y: 'yellow', C: 'cyan', G: 'green', M: 'magenta', H: 'hotpink',
};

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

const state = {
  phase: 'ready', // 'ready' | 'playing' | 'won' | 'gameover'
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
  blocks: [/* { x, y, w: 64, h: 32, color } */],
};
```

Conventions:

- The coordinate origin is the top-left corner. `x` and `y` are the top-left corner of each object.
- Velocities are in pixels per second. Movement is multiplied by the elapsed time of the frame.
- Ball speed is `BASE_BALL_SPEED * LEVEL_SPEED_FACTOR ** levelIndex`. It stays constant within a level.
- Blocks are drawn at 64x32, twice their sprite size. The grid starts at x = 80, y = 80.
- The ball is drawn at its native sprite size. The paddle is drawn at 81x14, half of its native width.
- Colors use the keys from `assets/spritesheet.js`. Some names do not match the art: `cyan` looks green, `green` looks light blue, `magenta` looks purple and `hotpink` looks orange.

Phases:

| Phase | Meaning | Leaves when |
| --- | --- | --- |
| `ready` | The ball rests on the paddle and follows it. | Space or click goes to `playing`. |
| `playing` | The ball is moving. | A lost ball goes to `ready` or `gameover`. A cleared level goes to `ready` on the next level, or to `won` after level 3. |
| `won` | Victory screen. | Enter or click starts a new game in `ready`. |
| `gameover` | Game over screen. | Enter or click starts a new game in `ready`. |

## Implementation plan

1. Create `index.html` with the 800x600 canvas and `styles.css` with a centered dark layout. Load `assets/spritesheet.js` and then `game.js` with plain `<script>` tags. Manual test: opening `index.html` by double-click shows an empty canvas.
2. In `game.js`, add the constants, the state and a `requestAnimationFrame` loop started from `loadSpritesheet`. Draw the paddle and the ball. Manual test: both sprites are visible.
3. Add paddle movement with the arrow keys and the mouse, limited to the canvas. The resting ball follows the paddle. Manual test: the paddle never leaves the canvas.
4. Add the launch with Space or click, ball movement and wall bounces. A ball that falls below the canvas returns to the paddle. Manual test: the ball bounces off three walls and comes back after falling.
5. Add the paddle bounce with an angle based on the hit position. Manual test: hitting the left edge sends the ball left, and hitting the right edge sends it right.
6. Add `LEVELS`, build the blocks of level 1 and draw them. Manual test: 40 blocks appear.
7. Add ball and block collisions. Each hit removes one block, adds 10 points and bounces the ball. Manual test: blocks disappear when hit.
8. Draw the score, lives and level number above the blocks. Subtract a life when the ball falls. Manual test: the values change during play.
9. Add level progression with the speed increase. Manual test: clearing level 1 loads level 2 with the ball on the paddle.
10. Add the `won` and `gameover` screens and the restart. Manual test: losing three balls shows the game over screen, and Enter starts a new game.
11. Update `CLAUDE.md` to describe the implemented game and its files.

## Acceptance criteria

- [ ] Opening `index.html` by double-click starts the game with no errors in the console.
  - Replaced by SPEC 04: the page now opens on the level select screen.
- [ ] The project has no dependencies and makes no network requests to other sites.
- [ ] The left and right arrow keys move the paddle.
- [ ] Moving the mouse over the canvas moves the paddle.
- [ ] The paddle never leaves the canvas.
- [ ] Space launches the ball when it rests on the paddle.
- [ ] A click launches the ball when it rests on the paddle.
- [ ] The ball bounces off the left, right and top walls.
- [ ] A hit on the left half of the paddle sends the ball left, and a hit on the right half sends it right.
- [ ] Each block disappears after one hit and adds exactly 10 points.
- [ ] A new game starts with 0 points, 3 lives and level 1.
  - Replaced by SPEC 04: a new game starts on the chosen level, still with 0 points and 3 lives.
- [ ] Dropping the ball with lives left subtracts exactly one life and puts the ball back on the paddle.
- [ ] Dropping the ball keeps the score and the blocks already broken.
- [ ] Clearing level 1 or level 2 loads the next level and keeps score and lives.
- [ ] Ball speed is 360 px/s on level 1, 414 px/s on level 2 and about 476 px/s on level 3.
  - Replaced by SPEC 04: speed grows 7% per level, so levels 2 and 3 run at about 385 and 412 px/s.
- [ ] Clearing level 3 shows the victory screen with a final score of 1180.
  - Replaced by SPEC 04: level 3 now leads to level 4, level 10 shows the victory screen, and the final score is no longer fixed.
- [ ] Losing the third life shows the game over screen with the final score.
- [ ] Enter and click on either final screen both start a new game.
  - Replaced by SPEC 04: both now open level select.
- [ ] The click that restarts the game does not also launch the ball.
  - Replaced by SPEC 04: the click that leaves a final screen opens level select and does not also choose a level.
- [ ] All on-screen text is in English.

## Decisions

Confirmed by the user:

- **Yes:** three fixed levels with increasing speed. **No:** a single level or an endless mode.
- **Yes:** keyboard and mouse. **No:** touch, which would also need a canvas that adapts to small screens.
- **Yes:** three lives that carry over between levels. **No:** resetting lives on each level.
- **Yes:** three root files with classic scripts. They open by double-click and match `assets/spritesheet.js`, which uses globals.
- **No:** ES modules. Browsers block them when the page is opened from `file://`.
- **Yes:** a fixed 800x600 canvas. **No:** responsive scaling.
- **Yes:** on-screen text and spec in English, although the README is in Spanish.
- **Yes:** the ball launches 30 degrees from vertical, to a random side.
- **No:** sounds and explosions, even though the assets exist. The user asked for only simple end screens and a basic score.

Proposed in this spec, to be checked when reviewing it:

- **Yes:** the three layouts shown in the data model. The user asked for different layouts but did not define them.
- **Yes:** a base speed of 360 px/s, a paddle speed of 600 px/s and a maximum bounce angle of 60 degrees. They are named constants, so they are easy to tune after playing.
- **Yes:** time-based movement. The game runs at the same speed on 60 Hz and 120 Hz screens.
- **No:** fixed movement per frame. The game would run twice as fast at 120 Hz.

## Risks

| Risk | Mitigation |
| --- | --- |
| A long frame, such as after switching tabs, makes the ball jump through blocks. | Limit the elapsed time of a frame to 1/30 s. |
| The ball touches two blocks at once and bounces twice, cancelling the bounce. | Resolve at most one block per frame. |
| The ball gets stuck inside the paddle. | Bounce only when the ball is moving down, and place it on top of the paddle after the hit. |
| An arrow key stays pressed when the window loses focus. | Clear the pressed keys on the window `blur` event. |
| The spritesheet fails to load, and `loadSpritesheet` never runs its callback. | The game does not start and the helper logs the error to the console. Accepted for the MVP. |

## What is **not** in this spec

- Sounds.
- Explosion animations.
- Pause.
- Saved high scores.
- Touch controls and responsive scaling.
- Power-ups, enemies and multi-hit blocks.
- Start menu and level selection.

Each one of those, if it lands, goes in its own spec.
