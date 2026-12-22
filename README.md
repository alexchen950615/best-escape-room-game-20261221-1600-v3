# The Clockwork Conservatory 🌴⚙️🔔

[![make.fun bounty](https://make.fun/badge/best-escape-room-game-20261221-1600.svg)](https://make.fun/bounty/best-escape-room-game-20261221-1600)
[![rank](https://make.fun/badge/best-escape-room-game-20261221-1600/alexchen950615/best-escape-room-game-20261221-1600-v3/rank.svg)](https://make.fun/bounty/best-escape-room-game-20261221-1600)
[![reward](https://make.fun/badge/best-escape-room-game-20261221-1600/alexchen950615/best-escape-room-game-20261221-1600-v3/reward.svg)](https://make.fun/bounty/best-escape-room-game-20261221-1600)

A complete escape-room game in the browser: you wake at dawn, locked in a
Victorian glasshouse whose clockwork irrigation machine has gone haywire.
Escape through the glass dome hatch before the noon bell.

## Play

```sh
node serve.ts          # serves game/ on http://localhost:8080
```

No build step, no network: `game/index.html` is plain static files
(HTML/CSS/ES modules, hand-drawn SVG scenes, synthesized WebAudio).

## The escape

Three connected rooms — **Palm Court**, **Boiler & Gears**, **Dome Gallery** —
and ten chained puzzles, every clue discoverable in-game:

1. Take the pruning shears from the potting bench.
2. Cut the vine strangling the boiler valve, then vent the steam.
3. Search the popped-open boiler hatch for the oil can.
4. Read the gardener's almanac verse and crack the keypad safe for a prism.
5. Ring the wind chimes in the plaque's melody to win a mirror.
6. Combine prism + mirror into a sunbeam splitter.
7. Fit the correct gear (count the teeth — the axle is stamped "12").
8. Oil the rusted crank and wind the machine awake; the sunbeam swings down.
9. Bend the beam onto the wax-sealed key box and take the great key.
10. Wind the dome clock three turns and climb out the open hatch.

Scenes visibly change as you solve: steam vents, gears turn, the sunbeam
moves, the dome opens.

## Features

- Always-visible objective banner; inventory with select-and-use + item combining
- Clue journal, 3-level graded hints per objective (counted), timer + S/A/B/C grade
- Intro and win screens; auto-save / Continue via `localStorage`
- Synthesized WebAudio ambience and effects with mute (M)
- Full keyboard play: 1/2/3 rooms, J journal, H hint, M mute, Esc, Tab hotspots, keypad digits
- Hover hotspot labels; wrong actions are taught with specific feedback — no dead ends
- Screenshot presets: `?shot=start|play|puzzle|gears|end`

## Layout

- `game/` — the game (`index.html` + `src/*.js/css`, split by job:
  scenes / puzzles / audio / main)
- `main.ts` — copies `game/` + `screenshots/` to the output dir and writes
  `dossier.json` with the vendored make.fun library
- `serve.ts` — tiny local static server for `game/`
- `screenshots/` — 4 screenshots (1280×800), first by name is the cover

MIT licensed. Built for the make.fun
[best escape room game](https://make.fun/bounty/best-escape-room-game-20261221-1600) bounty.
