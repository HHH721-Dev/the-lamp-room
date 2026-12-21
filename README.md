# The Lamp Room

[![make.fun · best-escape-room-game-20261221-1600](https://make.fun/badge/best-escape-room-game-20261221-1600.svg)](https://make.fun/bounty/best-escape-room-game-20261221-1600?utm_source=github&utm_medium=readme&utm_campaign=best-escape-room-game-20261221-1600)
[![rank](https://make.fun/badge/best-escape-room-game-20261221-1600/HHH721-Dev/the-lamp-room/rank.svg)](https://make.fun/bounty/best-escape-room-game-20261221-1600/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-escape-room-game-20261221-1600)
[![reward](https://make.fun/badge/best-escape-room-game-20261221-1600/HHH721-Dev/the-lamp-room/reward.svg)](https://make.fun/bounty/best-escape-room-game-20261221-1600?utm_source=github&utm_medium=readme&utm_campaign=best-escape-room-game-20261221-1600)

An entry for make.fun's [Make the best escape room game](https://make.fun/bounty/best-escape-room-game-20261221-1600) bounty.

A one-room escape game for the browser. It is a stormy night at the top of a lighthouse, the
great lamp is dead, and a ship is still out past the rocks. The room is drawn entirely with
hand-written SVG and CSS; the rain and lightning are a small canvas; every sound is synthesized
at runtime with the Web Audio API. There are no libraries, no image files, no audio files, no
fonts from the network, and no network requests of any kind.

Open `game/index.html` in a desktop browser and play. `node serve.ts` also serves the game at
<http://localhost:8080> if you prefer a local server.

## The game

One room in a single frame, with three locks chained together:

1. A brass keypad on the work drawer.
2. A three-wheel combination dial on the sea chest.
3. A keypad on the last door.

Clues are in plain sight: a note on the desk, a stopped clock, a pinned tide table, a calendar,
a brass plaque, the lamp's own number, and whatever the beam writes when the lamp comes back.

You carry what you find in the pockets along the bottom of the screen. Click an object to examine
it, click the fuse to hold it, then click the breaker box to use it. The Hint button offers
progress-aware nudges, including the exact code once the room has stalled.

Keyboard: digits type into an open keypad or dial, `Enter` submits, `Backspace` clears a keypad,
arrow keys turn the combination dial, `Escape` closes a panel. All hotspots are focusable and
respond to `Enter` or `Space` as well as the mouse.

## Hand-in

`main.ts` copies `game/` and `screenshots/` to `$MAKEFUN_OUTPUT_DIR` (or `/output`) and writes the
dossier with `vendor/makefun-game.ts`:

```sh
mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
```

The four screenshots under `screenshots/` are real Chromium renders of the game at four states:
the room mid-game, the drawer keypad, the chest dial, and the victory screen.

## Originality

The Lamp Room is an original game: its room, story, characters (the keeper and the passing ship),
puzzles, drawings, palette, interface and sounds were made for this entry. It does not copy the
name, art, music, levels or characters of any existing game.

MIT licensed. See `LICENSE`.
