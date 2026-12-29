# SPEC 04 — Ten levels and level select

> **Status:** Implemented
> **Depends on:** SPEC 01, SPEC 02
> **Date:** 2026-12-29
> **Objective:** Extend the game to ten levels, with levels 4 to 10 randomized from the existing layouts, and let the player choose the starting level.

## Scope

**In:**

- Ten levels. Clearing level 10 shows the victory screen.
- Levels 1 to 3 keep their current fixed layouts.
- Levels 4 to 10 are built from random rows of `LEVELS`, each with a random color.
- A new random layout every time one of those levels starts.
- 5 rows on levels 4 and 5, 6 on levels 6 and 7, 7 on levels 8 and 9, and 8 on level 10.
- Ball speed that grows 7% per level instead of 15%.
- A level select screen when the page loads, with all ten levels available.
- Level choice with the mouse or the keyboard.
- Victory and game over screens that lead to level select.
- An update of `CLAUDE.md` to describe the new behavior.

**Out of scope (for future specs):**

- Locked levels and saved progress.
- Extra lives, or lives that refill between levels.
- Pause, or leaving a level before the game ends.
- Multi-hit blocks, power-ups and new art.
- Sounds.
- Touch controls and responsive scaling.

**Changes to earlier specs:**

- Ball speeds on levels 2 and 3 become lower than in SPEC 01.
- The fixed final score of 1180 no longer applies, because layouts are random.
- Final screens lead to level select instead of restarting at level 1.

## Data model

All changes live in `game.js`. Nothing is saved between sessions.

```js
const LEVEL_COUNT = 10;
const LEVEL_SPEED_FACTOR = 1.07; // was 1.15

// Rows of each random level, from level 4 to level 10.
const RANDOM_LEVEL_ROWS = [5, 5, 6, 6, 7, 7, 8];

// Level select grid: 5 columns, 2 rows.
const SELECT_COLUMNS = 5;
const SELECT_CELL_SIZE = 96;
const SELECT_CELL_GAP = 24;
const SELECT_X = 112;
const SELECT_Y = 240;

const state = {
  // 'select' is new, and it is the initial phase.
  phase: 'select', // 'select' | 'ready' | 'playing' | 'clearing' | 'won' | 'gameover'
  selectedIndex: 0, // highlighted level on the select screen, 0 to 9
  blocks: [], // filled by startLevel
  // ...other fields from SPEC 01 and SPEC 02
};
```

Random layouts:

- `LEVELS` keeps its three layouts and does not change. Its 15 rows are the source for the random levels.
- A random level takes different entries from those 15 rows, in random order. The same entry is never taken twice in one level.
- Each chosen row keeps its empty cells. All its blocks get one random color from the six in `BLOCK_COLORS`.
- Two rows of a level can have the same color.

Resulting sizes:

| Level | Rows | Blocks | Ball speed |
| --- | --- | --- | --- |
| 1 | 4 | 40 | 360 px/s |
| 2 | 5 | 30 | 385 px/s |
| 3 | 6 | 48 | 412 px/s |
| 4 | 5 | 28 to 50 | 441 px/s |
| 5 | 5 | 28 to 50 | 472 px/s |
| 6 | 6 | 36 to 58 | 505 px/s |
| 7 | 6 | 36 to 58 | 540 px/s |
| 8 | 7 | 44 to 66 | 578 px/s |
| 9 | 7 | 44 to 66 | 619 px/s |
| 10 | 8 | 52 to 74 | 662 px/s |

Phases that are new or change:

| Phase | Meaning | Leaves when |
| --- | --- | --- |
| `select` | The level select screen. No blocks, paddle, ball, score or lives are drawn. | Choosing a level starts a new game on it, in `ready`. |
| `clearing` | As in SPEC 02. | It goes to `ready` on the next level, or to `won` after level 10. |
| `won`, `gameover` | As in SPEC 01. | Enter or click goes to `select`. |

Level select controls:

- Left and Right move the highlight by one level. Up and Down move it by one row.
- The highlight does not move past the first or last level.
- Enter or Space starts the highlighted level.
- Moving the mouse over a cell highlights it. A click on a cell starts that level.
- A click outside the cells does nothing.

## Implementation plan

1. In `game.js`, add `LEVEL_COUNT`, `RANDOM_LEVEL_ROWS` and the random layouts, and use them in `buildBlocks`. Make `completeLevel` compare with `LEVEL_COUNT`. Change `LEVEL_SPEED_FACTOR` to 1.07. Manual test: running `startLevel(9)` in the browser console shows level 10 with 8 rows, and running it again shows a different layout.
2. Add the `select` phase and its screen: the title "Select a level", ten numbered cells, a highlighted cell and a line with the controls. Make it the initial phase. Add the mouse highlight and the click, and make `startNewGame` receive the level. Manual test: clicking cell 5 starts level 5 with 0 points and 3 lives.
3. Add keyboard control on the select screen. Ignore repeated `keydown` events for Enter and Space in every phase. Manual test: the arrows move the highlight, and Enter starts the level without launching the ball.
4. Make Enter and click on the final screens go to `select`, with the level where the game ended highlighted. Change their text to "Press Enter or click to choose a level". Manual test: after a game over on level 2, level select opens with cell 2 highlighted.
5. Update `CLAUDE.md`: ten levels, random layouts, the `select` phase and the new controls.

## Acceptance criteria

- [ ] Opening `index.html` by double-click shows the level select screen with no errors in the console.
- [ ] The screen shows ten cells, numbered 1 to 10, with level 1 highlighted.
- [ ] Clicking any cell starts a game on that level with 0 points and 3 lives.
- [ ] The arrow keys move the highlight, and it never leaves the ten cells.
- [ ] Enter and Space both start the highlighted level.
- [ ] Moving the mouse over a cell highlights it.
- [ ] A click outside the cells does nothing.
- [ ] Choosing a level by click, Enter or Space does not also launch the ball, even when the key is held down.
- [ ] Levels 1, 2 and 3 have the same layouts as before.
- [ ] Levels 4 to 10 have 5, 5, 6, 6, 7, 7 and 8 rows.
- [ ] Every row of levels 4 to 10 has the shape of a row in `LEVELS` and a single color.
- [ ] Starting level 10 five times does not show the same layout every time.
- [ ] Losing a life on a random level keeps the remaining blocks in place.
- [ ] Clearing any level from 1 to 9 loads the next one and keeps score and lives.
- [ ] Clearing level 10 shows the victory screen.
- [ ] The final score is 10 points for each block broken in that game.
- [ ] Ball speed is 360 px/s on level 1 and about 662 px/s on level 10.
- [ ] Enter and click on either final screen both open level select, with the level where the game ended highlighted.
- [ ] The click or key press that leaves a final screen does not also choose a level, even when the key is held down.
- [ ] All on-screen text is in English.

## Decisions

Confirmed by the user:

- **Yes:** level 10 is the last level.
- **Yes:** a level select screen with all ten levels open. **No:** locked levels or saved progress, which would need persistence.
- **Yes:** 7% more speed per level. **No:** 15%, which reaches about 1266 px/s on level 10 and lets the ball pass through the paddle on slow frames.
- **Yes:** levels 4 to 10 mix random rows from `LEVELS` with random colors. **No:** hand-made themed layouts.
- **Yes:** a new layout each time a level starts. **No:** fixed layouts, or one layout per page load.
- **Yes:** 5 to 8 rows, growing with the level. **No:** a constant or random number of rows.
- **Yes:** 3 lives per game, as in SPEC 01. **No:** bonus lives or refills.
- **Yes:** play continues to the next level after a clear. **No:** a return to level select after each level.
- **Yes:** final screens lead to level select. **No:** a restart at level 1.
- **Yes:** mouse and keyboard on level select.

Proposed in this spec, to be checked when reviewing it:

- **Yes:** never take the same entry of `LEVELS` twice in one level. Otherwise level 10 could be eight copies of the two-block row, with only 16 blocks.
- **Yes:** levels 1 to 3 stay fixed. The user asked for randomizing only to reach ten levels.
- **Yes:** the level where the game ended is highlighted, not the one chosen at the start. The player can retry where they lost.
- **Yes:** a 5x2 grid of 96 px cells. It fits the 800x600 canvas and is easy to click.
- **Yes:** draw level select on the canvas, like the final screens. **No:** HTML buttons, which would split the interface in two.

## Risks

| Risk | Mitigation |
| --- | --- |
| Holding Enter or Space sends repeated events that skip a screen or launch the ball at once. | Ignore `keydown` events with `event.repeat` for those keys. |
| At higher speeds the ball passes through the paddle in one frame. | At 662 px/s the longest allowed frame moves the ball 22 px. The paddle and ball heights add up to 30 px, so they always overlap. |
| Eight rows leave too little space above the paddle. | The blocks end at y = 336 and the paddle is at y = 560, so 224 px stay free. |
| A random level turns out easier than the one before it. | Accepted. The number of rows and the speed never go down between random levels. |

## What is **not** in this spec

- Locked levels and saved progress.
- Extra lives.
- Pause, or leaving a level early.
- Multi-hit blocks, power-ups and new art.
- Sounds.
- Touch controls and responsive scaling.

Each one of those, if it lands, goes in its own spec.
