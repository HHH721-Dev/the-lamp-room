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
2. A three-wheel combination dial on the sea chest; inside are the keeper's log and a
   brass-rimmed lens.
3. The lamp and the last door. The fuse powers the lamp dimly; the lens must then be seated in
   the great lamp before the beam sharpens and writes the door code in light.

Clues are in plain sight, and each lock asks for one more step than a plain reading. The desk
note names the dead hour, the flood mark and the lamp's number, then asks you to turn each one
back by a tooth; the clock plaque only says STOPPED, so the hour comes from the hands. The half
note counts years from the first stone (the 1871 plaque) to this storm (the 2026 calendar), and
the smaller REBUILT 1901 stamp on the lamp is a decoy. The focused beam writes three digits at
different heights on the door; the keeper's log tells you to read them from the lintel down.

You carry what you find in the pockets along the bottom of the screen. Click an object to examine
it, click the fuse to hold it, then click the breaker box to use it; click the lens to hold it,
then click the great lamp to seat it. The Hint button stays quiet while you are still making
progress; once the room has been still for about 45 seconds it wakes and offers progress-aware
nudges, including the exact code if you ask again.

Keyboard: digits type into an open keypad or dial, `Enter` submits, `Backspace` deletes the last digit in a keypad,
arrow keys turn the combination dial, `Escape` closes a panel. The dial wheels also turn by
dragging, by the arrow buttons, or with the mouse wheel; a wrong code shakes the panel. All
hotspots are focusable and respond to `Enter` or `Space` as well as the mouse.

## Hand-in

`main.ts` copies `game/` and `screenshots/` to `$MAKEFUN_OUTPUT_DIR` (or `/output`) and writes the
dossier with `vendor/makefun-game.ts`:

```sh
mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
```

The four screenshots under `screenshots/` are real Chromium renders of the game at four states:
the lit room with the beam on the door and the unlocked sea chest, the drawer keypad, the chest
dial, and the victory screen.

## Originality

The Lamp Room is an original game: its room, story, characters (the keeper and the passing ship),
puzzles, drawings, palette, interface and sounds were made for this entry. It does not copy the
name, art, music, levels or characters of any existing game.

MIT licensed. See `LICENSE`.
