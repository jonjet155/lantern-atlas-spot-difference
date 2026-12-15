# Lantern Atlas — Spot the Difference

[![make.fun competition](https://make.fun/badge/best-spot-the-difference-game-20261215-0400.svg)](https://make.fun/c/best-spot-the-difference-game-20261215-0400)
[![rank](https://make.fun/badge/best-spot-the-difference-game-20261215-0400/jonjet155/lantern-atlas-spot-difference/rank.svg)](https://make.fun/c/best-spot-the-difference-game-20261215-0400)
[![reward](https://make.fun/badge/best-spot-the-difference-game-20261215-0400/jonjet155/lantern-atlas-spot-difference/reward.svg)](https://make.fun/c/best-spot-the-difference-game-20261215-0400)

A spot-the-difference campaign around a bright harbour town, built for the
[make.fun Spot-the-Difference competition](https://make.fun/c/best-spot-the-difference-game-20261215-0400).

Two near-identical harbour pictures sit side by side on a page of the atlas —
chart-paper grid, compass roses, a dotted voyage line between the plates, and
a striped atlas-globe balloon drifting over the rooftops in both pictures.
Click a difference in either picture and it is circled in both — the ring is
sized to the difference, wide enough that a changed shop sign stays readable
inside it — with a pop, a burst of lantern sparks and a score popup riding
the centre gutter between the plates, level with the find, so neither
picture is ever covered by an overlay.

Chain finds inside eight seconds to build a **combo** (×2, ×3, … worth +10
more each, meter draining in the header); a wrong click costs 25 points and
5 seconds, stamps a red cross where you clicked, pops its penalty in the
gutter, and breaks the streak.
Three hints per level (lit lantern pips on the button) pulse a dashed ring
around something still hiding for −50, tagged HINT in the gutter. The big clock dial and timer bar turn
red with a HURRY! tag inside the last thirty seconds.

## The campaign

- **12 levels, 72 differences** — Dawn Harbour to the Grand Atlas Finale,
  through Fish Market, Lighthouse Point, Tea Terrace, the Rainy Sail Dock,
  Clocktower Square, Night Lanterns, Ferry Pier, the Morning Market,
  Observatory Hill and Festival Quay. The finale returns to the harbour
  after dark: full moon, fireworks and lantern light on the water.
- Differences are hidden by design in a busy scene: a repainted sail, a shop
  sign that changed its mind, a missing lantern, a vanished cat, a clock
  telling a different time, a boat that lost its reflection.
- Stars (1–3) for accuracy, speed and sparing the hints; levels unlock in
  order on a winding atlas campaign map (next port tagged, island contours,
  compass roses); the result card reports score, accuracy, time, time bonus,
  best combo and hints left. Progress is saved in the browser.

## Controls

- **Mouse / touch** — click a difference in either picture.
- **H** hint · **R** restart · **Esc** campaign map · **Enter** next level ·
  **M** sound on/off.

## Running it

The game is static files with no build step and no network requests. Serve
the `game/` folder with any static server and open `index.html`:

```sh
python3 -m http.server --directory game 8080
# then open http://localhost:8080
```

`main.ts` (Node 22, standard library only) hands the entry in: it copies
`game/` and `screenshots/` to `MAKEFUN_OUTPUT_DIR` (or `/output`) and writes
`dossier.json` with the vendored make.fun library.

## Layout

- `game/src/levels.js` — the twelve levels and their difference specs.
- `game/src/scene.js` — builds and paints the harbour town.
- `game/src/objects.js` — canvas drawing primitives (boats, lanterns, cats).
- `game/src/differences.js` — specs become clickable spots; click detection.
- `game/src/state.js` — campaign progress, scoring, stars, saving.
- `game/src/hud.js` — play-screen frame, counter, timer, markers.
- `game/src/screens.js` — campaign map, result and time-up screens.
- `game/src/input.js`, `game/src/audio.js`, `game/src/shots.js` — input,
  WebAudio synth, staged screenshot states.

## License

MIT — see [LICENSE](LICENSE).
