# Arkanoid

[Español](README.md) | **English**

An Arkanoid (Breakout) clone for the browser, built with plain HTML, CSS and JavaScript and **zero dependencies**. There is nothing to install: open one file and play.

- Ten levels with increasing speed. Levels 4 to 10 change every time you play.
- Free choice of the starting level.
- Keyboard or mouse control.
- Animated explosions and sound effects.

## Contents

1. [Installation](#installation)
2. [How to play](#how-to-play)
3. [Troubleshooting](#troubleshooting)
4. [Architecture](#architecture)
5. [Development process](#development-process)
6. [Status and limitations](#status-and-limitations)
7. [Credits](#credits)
8. [License](#license)

## Installation

**Requirements:** a computer with an up-to-date desktop browser. You do not need Node.js, a server or, once downloaded, an internet connection.

1. Download the project in one of these ways:
   - **ZIP:** on the [repository page](https://github.com/LucasAlbertodev/arkanoid-on-js), click **Code → Download ZIP** and unzip the file.
   - **Git:**

     ```bash
     git clone https://github.com/LucasAlbertodev/arkanoid-on-js.git
     ```

2. Open the folder and double-click `index.html`.
3. Check that the **Select a level** screen appears. The game is ready.

Keep all the files together: `index.html` needs the `assets` folder. To uninstall the game, delete the folder.

## How to play

**Goal:** break every block in each level without letting the ball fall.

1. Choose a level.
2. Launch the ball.
3. Move the paddle to return it. Breaking the last block starts the next level.

### Controls

| Action | Keyboard | Mouse |
| --- | --- | --- |
| Choose a level | Arrow keys to move, Enter or Space to start | Click a level |
| Launch the ball | Space | Click |
| Move the paddle | Left and right arrow keys | Move the mouse over the game |
| Leave the final screen | Enter | Click |

### Rules

- Each game starts with 3 lives and 0 points. Both carry over between levels.
- Each block breaks in one hit and is worth 10 points.
- If the ball falls, you lose a life. Broken blocks and points are kept.
- Running out of lives shows **Game over**. Clearing level 10 shows **You win!**.
- The ball is 7% faster on each level.

**Tip:** where the ball hits the paddle decides its direction. From the center it goes straight up; near an edge it leaves at an angle toward that side.

## Troubleshooting

| Problem | Solution |
| --- | --- |
| The game screen is empty | Check that you unzipped the whole ZIP and that `assets/spritesheet-breakout.png` exists. |
| There is no sound | Check the computer's volume and that the tab is not muted. The game works the same without sound. |
| The keys do not respond | Click the page to give it focus again. |
| The game does not fit on the screen | The game area is a fixed 800x600 pixels. Zoom out in the browser. |

If the problem continues, open an [issue](https://github.com/LucasAlbertodev/arkanoid-on-js/issues) with your browser, operating system, the steps to reproduce it and any errors from the console (F12 in most browsers).

## Architecture

| Path | Responsibility |
| --- | --- |
| `index.html` | Page with the 800x600 canvas. Loads the scripts. |
| `styles.css` | Dark background and centered canvas. |
| `game.js` | All the game logic: state, physics, levels, input, drawing and sound. |
| `assets/` | Sprite image, its helper script and the sounds. |
| `specs/` | Specification of each delivery. |
| `CLAUDE.md` | Detailed technical reference for working on the code. |

On each frame, `update(dt)` changes the `state` object and then `draw()` draws it without changing it. A game moves through these phases:

```mermaid
stateDiagram-v2
    [*] --> select
    select --> ready: choose a level
    ready --> playing: launch the ball
    playing --> ready: ball lost, lives left
    playing --> gameover: last life lost
    playing --> clearing: last block broken
    clearing --> ready: next level
    clearing --> won: level 10 cleared
    gameover --> select
    won --> select
```

Main technical decisions:

| Decision | Reason |
| --- | --- |
| Classic scripts instead of ES modules | Browsers block modules when the page is opened by double-click (`file://`). |
| Time-based movement | The game runs at the same speed on 60 Hz and 120 Hz screens. |
| At most one broken block per frame | Two hits at once would flip the velocity twice and cancel the bounce. |
| 7% speed increase per level instead of the original 15% | At 15%, the ball could pass through the paddle on the last levels. |

## Development process

The project follows spec-driven development: what to build is agreed first, and the code comes after.

### Workflow

| Stage | Activity | Result |
| --- | --- | --- |
| 1. Analysis | Define the objective, the scope and what is left out | *Objective* and *Scope* sections |
| 2. Design | Define data, phases, decisions and risks | Rest of the specification in `specs/` |
| 3. Development | Implement the plan in small steps, on a branch | Commits |
| 4. Verification | Run the manual tests and the acceptance criteria | Criteria checked off in the specification |
| 5. Delivery | Update the documentation and merge into `main` | Playable version |

### Delivery history

| Date | Delivery | Specification |
| --- | --- | --- |
| 2026-12-29 | Base game: three levels, lives, score and final screens | [SPEC 01](specs/01-playable-mvp.md) |
| 2026-12-29 | Explosions when blocks break | [SPEC 02](specs/02-block-explosions.md) |
| 2026-12-29 | Bounce and break sounds | [SPEC 03](specs/03-game-sounds.md) |
| 2026-12-29 | Ten levels and level select | [SPEC 04](specs/04-ten-levels.md) |
| 2026-12-30 | Paddle cut to half its width, from 162 to 81 pixels | Adjustment to SPEC 01 |

If two specifications contradict each other, the most recent one wins.

### Contributing a change

1. Create a branch from `main`, for example `feat/pause`.
2. For a new feature, first write its specification in `specs/`, with the next number and the same structure as the existing ones.
3. Edit the code and reload `index.html` to try it. There is no build step.
4. Verify the change with the checklist below.
5. Update `CLAUDE.md` and both READMEs (Spanish and English) if the behavior changes.
6. Use [Conventional Commits](https://www.conventionalcommits.org/en/) messages, such as `feat: add pause`, and open a pull request.

### Verification

The project has no automated tests. Before merging a change, check at least that:

- [ ] The game opens by double-click with no errors in the console.
- [ ] A level can be chosen with the keyboard and with the mouse.
- [ ] The paddle stays inside the game area, and the ball bounces off walls, paddle and blocks.
- [ ] Breaking a block adds 10 points, with an explosion and a sound.
- [ ] Losing the ball costs one life, and losing the third shows **Game over**.
- [ ] Clearing a level loads the next one, and clearing level 10 shows **You win!**.
- [ ] The acceptance criteria of the related specification are met.

## Status and limitations

All four specifications are implemented. The acceptance criteria of SPEC 03 are checked off as verified; those of SPEC 01, 02 and 04 are still **unchecked**, pending a formal review.

Not implemented:

- Pause.
- Saved scores or progress.
- Touch control and support for small screens.
- Volume control or mute.

## Credits

- Sprite image: "Made by Petraheim - Credits Appreciated".
- Sounds: made with [ElevenLabs](https://elevenlabs.io).

## License

The code is released under the [MIT License](LICENSE). The sprite image and the sounds in `assets/` are not covered by it: the image belongs to its author, and the sounds are subject to the ElevenLabs terms.
