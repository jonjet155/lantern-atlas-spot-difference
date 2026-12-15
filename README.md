# Lantern Atlas — Spot the Difference

[![make.fun competition](https://make.fun/badge/best-spot-the-difference-game-20261215-0400.svg)](https://make.fun/c/best-spot-the-difference-game-20261215-0400)
[![rank](https://make.fun/badge/best-spot-the-difference-game-20261215-0400/jonjet155/lantern-atlas-spot-difference/rank.svg)](https://make.fun/c/best-spot-the-difference-game-20261215-0400)
[![reward](https://make.fun/badge/best-spot-the-difference-game-20261215-0400/jonjet155/lantern-atlas-spot-difference/reward.svg)](https://make.fun/c/best-spot-the-difference-game-20261215-0400)

A spot-the-difference campaign around a bright harbour town, built for the
[make.fun Spot-the-Difference competition](https://make.fun/c/best-spot-the-difference-game-20261215-0400).

Two near-identical harbour pictures sit side by side. Click a difference in
either picture and it is circled in both — the ring is sized to the
difference, wide enough that a changed shop sign stays readable inside it —
with a pop, a burst of lantern sparks and points on the counter. Wrong clicks cost points and seconds.
Three hints per level pulse a ring around something still hiding, and the
timer bar turns red inside the last thirty seconds.

Chained finds build a **combo**: each find in a row is worth more than the
last, and from a four-find chain on, a combo rail lights up in the gutter
between the two pictures — never over them — showing the chain count, the
points each chained find pops, the hint pips still in hand and a big clock.
A wrong click or a hint breaks the chain, so the last differences of a
level become a genuine risk-it-or-bank-it decision; the result screen
reports your best combo.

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
  order on a winding campaign map; progress is saved in the browser.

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
