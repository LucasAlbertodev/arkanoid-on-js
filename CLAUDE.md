# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Project

A browser-playable Arkanoid (Breakout) clone in plain HTML, CSS and JavaScript with **zero dependencies**. The README states this as the project goal. It exists in Spanish (`README.md`) and English (`README.en.md`): keep both in step.

The playable MVP is implemented as described in `specs/01-playable-mvp.md`: three lives, a score, and victory and game over screens. `specs/02-block-explosions.md` adds an explosion animation when a block breaks. `specs/04-ten-levels.md` extends the game from three to ten levels and adds a level select screen; where it differs from SPEC 01, it wins. `specs/03-game-sounds.md` adds bounce and break sounds. Pause, saved scores and touch controls are not implemented.

## Commands

There is no build, lint or test tooling, and no `package.json`. To play, open `index.html` by double-click.

## Game files

- `index.html`: the fixed 800x600 canvas. It loads `assets/spritesheet.js` and then `game.js` with plain `<script>` tags. Do not switch to ES modules: browsers block them on `file://`.
- `styles.css`: dark page with the canvas centered.
- `game.js`: all the game logic.

## Game logic (`game.js`)

- `loadSpritesheet` starts a `requestAnimationFrame` loop. Each frame calls `update(dt)`, which changes `state`, and then `draw()`, which only reads it.
- `state.phase` is `select`, `ready`, `playing`, `clearing`, `won` or `gameover`. The game opens in `select`.
- In `select`, the arrow keys or the mouse move the highlight (`state.selectedIndex`), and Enter, Space or a click on a cell starts a new game on that level. In `ready`, Space or a click launches the ball. On a final screen, Enter or a click goes back to `select`, with the level where the game ended highlighted.
- Enter and Space ignore `event.repeat`. Without that, holding the key would also act on the next screen.
- `getSelectCell` is the only source of the cell positions on the select screen. Drawing and mouse detection both use it.
- Velocities are in px/s and `dt` is in seconds, limited to `MAX_FRAME_TIME` so a long frame cannot make the ball jump through blocks.
- `x` and `y` are always the top-left corner of an object.
- `PADDLE_WIDTH` is 81, half of the 162 px sprite, so the paddle is drawn squeezed horizontally. Movement limits, ball placement and the bounce angle all read `state.paddle.w`, so changing the constant is enough to resize it.
- `sendBallUp(angle)` sets the ball velocity for both the launch and the paddle bounce. Ball speed depends only on the level.
- At most one block breaks per frame. Two in the same frame would flip the velocity twice and cancel the bounce.
- A broken block leaves `state.blocks` at once and a copy goes to `state.explosions`, which is only visual: it never affects collisions or score. Explosions advance in every phase, and `elapsed` is in milliseconds, unlike `dt`.
- `clearing` starts when the last block of a level breaks. The ball is frozen, the paddle still moves, and `completeLevel` runs once `state.explosions` is empty.
- `playSound(name)` is the only function that plays audio. `name` is a key of `SOUNDS`. It plays a copy of the element so sounds can overlap, and it ignores playback errors so a missing file cannot stop the game.
- `bounce` plays on the launch and when the ball hits a wall, the paddle or a block. A corner hit on two walls plays it once. `break` plays together with `bounce` when a block breaks. Nothing else makes a sound.
- `LEVELS` holds the layouts of levels 1 to 3 as text, 10 columns per row. Letters map to colors in `BLOCK_COLORS` and `.` is an empty cell.
- `LEVEL_COUNT` is the number of levels, not `LEVELS.length`. Levels 4 to 10 get a new random layout each time they start: rows picked from `LEVELS` without repeating, each with one random color. `RANDOM_LEVEL_ROWS` sets how many rows. Editing `LEVELS` therefore also changes the random levels.

## Sprite helper (`assets/spritesheet.js`)

This is a classic script, not an ES module: it has no exports and declares its API as globals. Load it with a plain `<script>` tag before the game code.

- `loadSpritesheet(cb)`: loads the PNG once and runs `cb` when it is ready. The image path is `assets/spritesheet-breakout.png`, relative to the HTML page, so the page must live in the repository root. On a load error it only logs to the console; `cb` never runs.
- `drawSprite(ctx, name, x, y, w, h)`: `name` is `paddle`, `ball` or `block_<color>` (e.g. `block_red`). Unknown names, or calls made before loading finishes, silently draw nothing.
- `drawFrame(ctx, frame, x, y, w, h)`: draws a raw frame, used for `EXPLOSION_FRAMES[color]` (4 frames per color). `EXPLOSION_DURATION` is 150: the total time of the 4 frames, in milliseconds.

Color keys do not all match what is on the sheet:

| Key | Actual color |
| --- | --- |
| `cyan` | green |
| `green` | light blue |
| `magenta` | purple |
| `hotpink` | orange |

`red`, `yellow` and `gray` match. `gray` has no explosion art of its own, so its frames reuse the red ones.

## Other assets

- `assets/sounds/ball-bounce.mp3` and `assets/sounds/break-sound.mp3` are loaded by `SOUNDS` in `game.js`. The paths are relative to `index.html`.
- The spritesheet image carries the notice "Made by Petraheim - Credits Appreciated".
