# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Project

A browser-playable Arkanoid (Breakout) clone in plain HTML, CSS and JavaScript with **zero dependencies**. The README (in Spanish) states this as the project goal.

**Status: the game is not implemented yet.** Only the assets and a sprite helper exist; there is no `index.html`, game loop or stylesheet. Update this file once they are added.

## Commands

There is no build, lint or test tooling, and no `package.json`.

## Sprite helper (`assets/spritesheet.js`)

This is a classic script, not an ES module: it has no exports and declares its API as globals. Load it with a plain `<script>` tag before the game code.

- `loadSpritesheet(cb)`: loads the PNG once and runs `cb` when it is ready. The image path is `assets/spritesheet-breakout.png`, relative to the HTML page, so the page must live in the repository root. On a load error it only logs to the console; `cb` never runs.
- `drawSprite(ctx, name, x, y, w, h)`: `name` is `paddle`, `ball` or `block_<color>` (e.g. `block_red`). Unknown names, or calls made before loading finishes, silently draw nothing.
- `drawFrame(ctx, frame, x, y, w, h)`: draws a raw frame, used for `EXPLOSION_FRAMES[color]` (4 frames per color). `EXPLOSION_DURATION` is 150; its unit is not documented in the code (presumably milliseconds).

Color keys do not all match what is on the sheet:

| Key | Actual color |
| --- | --- |
| `cyan` | green |
| `green` | light blue |
| `magenta` | purple |
| `hotpink` | orange |

`red`, `yellow` and `gray` match. `gray` has no explosion art of its own, so its frames reuse the red ones.

## Other assets

- `assets/sounds/ball-bounce.mp3` and `assets/sounds/break-sound.mp3` are not referenced by any code yet.
- The spritesheet image carries the notice "Made by Petraheim - Credits Appreciated".
