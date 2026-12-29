# SPEC 02 — Block explosion animation

> **Status:** Implemented
> **Depends on:** SPEC 01
> **Date:** 2026-12-29
> **Objective:** Play a 4-frame explosion in the block's color every time a block breaks.

## Scope

**In:**

- An explosion animation at the position and size of each broken block, using `EXPLOSION_FRAMES` from `assets/spritesheet.js`.
- A total duration of 150 ms per explosion, taken from `EXPLOSION_DURATION`.
- Several explosions playing at the same time.
- A short wait after the last block of a level, so its explosion finishes before the next level or the victory screen appears.
- An update of `CLAUDE.md` to describe the new behavior.

**Out of scope (for future specs):**

- Sounds, including `assets/sounds/break-sound.mp3`.
- Blocks that need more than one hit.
- Particles, screen shake or any effect that needs new art.
- Changes to scoring, ball speed, collisions or level layouts.

## Data model

All changes live in `game.js`. `assets/spritesheet.js` does not change. Nothing is saved between sessions.

```js
const state = {
  // 'clearing' is new. The other phases come from SPEC 01.
  phase: 'ready', // 'ready' | 'playing' | 'clearing' | 'won' | 'gameover'
  // ...existing fields from SPEC 01
  explosions: [/* { x, y, w, h, color, elapsed } */],
};
```

Conventions:

- `x`, `y`, `w`, `h` and `color` are copied from the broken block.
- `elapsed` is in milliseconds and starts at 0. `dt` is in seconds, so each frame adds `dt * 1000`.
- `EXPLOSION_DURATION` is the total time of the 4 frames, in milliseconds. Each frame lasts 37.5 ms.
- The visible frame index is `Math.floor(elapsed / (EXPLOSION_DURATION / 4))`.
- An explosion is removed when `elapsed` reaches `EXPLOSION_DURATION`.

New phase:

| Phase | Meaning | Leaves when |
| --- | --- | --- |
| `clearing` | The last block of the level broke. The ball is frozen and the paddle still moves. | No explosions are left. It goes to `ready` on the next level, or to `won` after level 3. |

## Implementation plan

1. In `game.js`, add `state.explosions`. Add an explosion when `bounceOffBlocks` removes a block. Advance and remove explosions at the start of `update`, in every phase. Draw them with `drawFrame`, above the blocks and below the paddle and the ball. Empty the list in `startLevel`. Manual test: breaking a block plays an explosion in its color, and the last block of a level still changes level instantly.
2. Add the `clearing` phase. When the last block breaks, enter it instead of calling `completeLevel`. Call `completeLevel` once `state.explosions` is empty. Manual test: the last explosion of a level is fully visible before the next level loads.
3. Update `CLAUDE.md`: the new phase, the explosions, the unit of `EXPLOSION_DURATION`, and the out-of-scope sentence that lists explosion animations.

## Acceptance criteria

- [ ] Opening `index.html` by double-click starts the game with no errors in the console.
- [ ] Breaking a block plays a 4-frame explosion at the position and size of that block.
- [ ] The explosion uses the frames of the broken block's color key, for all six colors used in the levels.
- [ ] Each explosion disappears after 150 ms, with a tolerance of one rendered frame.
- [ ] Two blocks broken less than 150 ms apart show both explosions at the same time.
- [ ] The ball passes through an explosion without bouncing.
- [ ] Each broken block still adds exactly 10 points, at the moment of the hit.
- [ ] After the last block of a level breaks, the ball stays still until the explosion ends.
- [ ] The paddle can move while that last explosion plays.
- [ ] Space, Enter and click do nothing while that last explosion plays.
- [ ] Clearing level 1 or level 2 loads the next level after the explosion ends.
- [ ] Clearing level 3 shows the victory screen after the explosion ends, with a final score of 1180.
- [ ] A new level and a new game both start with no explosions on screen.
- [ ] No sound plays when a block breaks.

## Decisions

Confirmed by the user:

- **Yes:** animation for the existing one-hit blocks. **No:** multi-hit blocks in this spec, because they need level and scoring changes.
- **Yes:** 150 ms in total. It uses the existing constant and stays quick during fast play. **No:** 300 ms or 600 ms, which would overlap more explosions.
- **Yes:** wait for the last explosion before leaving the level. **No:** an instant change, which would hide that explosion.
- **No:** sound. It goes in its own spec.

Proposed in this spec, to be checked when reviewing it:

- **Yes:** remove the block from `state.blocks` at the moment of the hit and keep the explosion in a separate list. Collisions and score stay as in SPEC 01.
- **No:** a "breaking" flag on the block. Collisions and the level-cleared check would have to skip flagged blocks.
- **Yes:** a `clearing` phase. The existing Space, Enter and click checks already ignore phases they do not know.
- **No:** `setTimeout` for the wait. It would run outside the game loop and could fire after a restart.
- **Yes:** the paddle keeps moving during `clearing`, as it does in every other phase.
- **Yes:** explosions keep advancing after a lost ball, including behind the game over screen.

## Risks

| Risk | Mitigation |
| --- | --- |
| `dt` is in seconds and `EXPLOSION_DURATION` is in milliseconds, so mixing them gives explosions that last 150 seconds. | Store `elapsed` in milliseconds and convert `dt` in one place only. |
| The frame index goes past the last frame and `drawFrame` fails on an undefined frame. | Remove finished explosions in `update`, before `draw` runs. |

## What is **not** in this spec

- Sounds.
- Multi-hit blocks.
- Particles, screen shake or new art.
- Changes to scoring, speed, collisions or layouts.

Each one of those, if it lands, goes in its own spec.
