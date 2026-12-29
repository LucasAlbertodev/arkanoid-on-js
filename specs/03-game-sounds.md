# SPEC 03 — Game sounds

> **Status:** Implemented
> **Depends on:** SPEC 01, SPEC 02
> **Date:** 2026-12-29
> **Objective:** Play a bounce sound when the ball launches or bounces, and a break sound when a block breaks.

## Scope

**In:**

- `assets/sounds/ball-bounce.mp3` when the ball launches, and when it bounces off the paddle, a wall or a block.
- `assets/sounds/break-sound.mp3` when a block breaks, at the same time as the bounce sound.
- Sounds that overlap when hits come close together.
- A game that stays playable when a sound cannot load or play.
- An update of `CLAUDE.md` to describe the new behavior.

**Out of scope (for future specs):**

- A mute key, a volume control or any saved sound setting.
- Music.
- Sounds for losing a life, clearing a level, winning or game over.
- New or edited sound files.
- Changes to scoring, ball speed, collisions, explosions or level layouts.

## Data model

All changes live in `game.js`. `state` does not change. Nothing is saved between sessions.

```js
const SOUNDS = {
  bounce: new Audio('assets/sounds/ball-bounce.mp3'),
  break: new Audio('assets/sounds/break-sound.mp3'),
};
```

Conventions:

- Paths are relative to `index.html`, like the spritesheet path.
- `playSound(name)` is the only function that plays audio. `name` is a key of `SOUNDS`.
- Each call plays a copy of the element made with `cloneNode()`, so earlier copies keep playing.
- Sounds play at the volume of the files.

Events:

| Event | Function in `game.js` | Sounds |
| --- | --- | --- |
| Launch with Space or click | `launchBall` | `bounce` |
| Left, right or top wall | `bounceOffWalls` | `bounce` |
| Paddle | `bounceOffPaddle` | `bounce` |
| Block | `bounceOffBlocks` | `bounce` and `break` |

## Implementation plan

1. In `game.js`, add `SOUNDS` and `playSound`, which ignores playback errors. Call it from `bounceOffBlocks` with `break`. Manual test: breaking a block plays the break sound.
2. Play `bounce` from `launchBall`, `bounceOffWalls`, `bounceOffPaddle` and `bounceOffBlocks`. A corner hit on two walls plays it once. Manual test: the launch, each wall, the paddle and each block all play the bounce sound.
3. Update `CLAUDE.md`: the implemented features, `playSound` and its events, and the sentence that says no code uses the sound files.

## Acceptance criteria

- [X] Opening `index.html` by double-click starts the game with no errors in the console.
- [X] Launching the ball with Space plays the bounce sound once.
- [x] Launching the ball with a click plays the bounce sound once.
- [X] The ball plays the bounce sound once when it hits the left, right or top wall.
- [x] A corner hit on two walls in the same frame plays the bounce sound once.
- [x] The ball plays the bounce sound once when it hits the paddle.
- [x] Breaking a block plays the bounce sound and the break sound at the same time, once each.
- [x] Two hits less than 500 ms apart are both heard, and the first sound is not cut off.
- [x] The sounds of the last block of a level play to the end while the next level or the victory screen appears.
- [x] Losing the ball plays no sound.
- [x] The click or Enter that restarts the game plays no sound.
- [x] No sound plays before the first launch.
- [x] With both sound files renamed, the game can still be played from level 1 to a final screen.
- [x] Clearing level 3 still gives a final score of 1180.
  - Replaced by SPEC 04: level 3 now leads to level 4, and the final score is no longer fixed.

## Decisions

Confirmed by the user:

- **Yes:** the bounce sound on the launch, the paddle and the walls. **No:** only on the paddle, or a silent launch.
- **Yes:** bounce and break sounds together on each block. **No:** only the break sound, which would be cleaner but would leave that bounce silent.
- **Yes:** overlapping sounds. **No:** restarting the sound on each hit, which would cut it off.
- **No:** a mute control. Players can mute the browser tab.

Proposed in this spec, to be checked when reviewing it:

- **Yes:** `Audio` elements. They work when the page is opened from `file://`.
- **No:** Web Audio with `fetch`. Browsers block `fetch` of local files on `file://`.
- **Yes:** the original volume of both files. The user did not ask for a different mix.
- **Yes:** ignore playback errors in `playSound`. Sound is an extra and must not stop the game.
- **No:** waiting for the sounds to load before starting the game. A missing file would block it.
- This spec replaces the SPEC 02 criterion "No sound plays when a block breaks".

## Risks

| Risk | Mitigation |
| --- | --- |
| Browsers block audio until the player interacts with the page. | The first sound comes from the launch, which is always a key press or a click. |
| `play()` returns a promise that rejects when a file is missing or blocked, which logs an uncaught error. | `playSound` catches the rejection. |
| Two sounds on every block, plus overlaps, may be too loud. | Check it by ear on level 3, the fastest one. A volume change would be a small edit in `playSound`. |

## What is **not** in this spec

- Mute, volume control or saved sound settings.
- Music.
- Sounds for lost lives, cleared levels, victory or game over.
- New or edited sound files.
- Changes to scoring, speed, collisions, explosions or layouts.

Each one of those, if it lands, goes in its own spec.
