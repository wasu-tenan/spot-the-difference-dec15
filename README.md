# Sinta & the 7 Bells of Teluk Arang — 6 scenes · 57 differences · 15 named neighbours

[![make.fun · best-spot-the-difference-game-20261215-0400](https://make.fun/badge/best-spot-the-difference-game-20261215-0400.svg)](https://make.fun/bounty/best-spot-the-difference-game-20261215-0400?utm_source=github&utm_medium=readme&utm_campaign=best-spot-the-difference-game-20261215-0400)
[![rank](https://make.fun/badge/best-spot-the-difference-game-20261215-0400/wasu-tenan/spot-the-difference-dec15/rank.svg)](https://make.fun/bounty/best-spot-the-difference-game-20261215-0400?utm_source=github&utm_medium=readme&utm_campaign=best-spot-the-difference-game-20261215-0400)
[![reward](https://make.fun/badge/best-spot-the-difference-game-20261215-0400/wasu-tenan/spot-the-difference-dec15/reward.svg)](https://make.fun/bounty/best-spot-the-difference-game-20261215-0400?utm_source=github&utm_medium=readme&utm_campaign=best-spot-the-difference-game-20261215-0400)

Two pictures of the harbour town of Teluk Arang, near-identical. Sinta's yellow ribbon is gone, the PELABUHAN sign reads 01 instead of 07, Putih the goat has lost her bell — tap every change before the harbour bell tolls. **6 hand-painted scenes, 57 named differences ramping 7-8-9-10-11-12, 15 named neighbours** (Sinta, Bimo, Pak Darma, Ibu Rara, Dimas, Nenek Sari, Keeper Bram, Ayu, Pak Hadi, Lestari, Dewi the dancer, Larasati, Raka, Mbak Tini and Pak Wiryo), and not one external asset: every picture is SVG composed in code, every sound is synthesised with WebAudio.

## The six scenes

1. **Teluk Arang at First Light** (06.04, 7 differences) — dawn harbour, Bimo's kite losing two tail bows, the big sail renumbered 7→1.
2. **Pasar Malam Jalan Kenanga** (19.38, 8) — night market, Ibu Rara's SATE 12 sign becoming SATE 13, Dimas's balloon changing colour.
3. **Mercusuar Tanjung Layar** (18.47, 9) — lighthouse cliff, a crescent moon gone full, Ayu's brass telescope, the EST. 1874 stone.
4. **Stasiun Cempaka Pagi** (06.02, 10) — the 06.15 to Arang, a station clock jumping to half past, Pak Hadi's conductor cap.
5. **Festival Lampion Candi Sari** (18.21, 11) — temple festival, Dewi's dance fan, the great gong, a peacock on the roof.
6. **Gang Hujan Kota Lama** (16.40, 12) — rainy old-town alley, Raka's paper boat, the cat in the upstairs window, TOKO 88→89.

## How it plays

- **4 modes**: Campaign (all 6 scenes, clocks tightening 155s→105s), Zen (no clock), Blitz 90 (90 seconds, as many scenes as you can), Daily Bell (a date-seeded shuffle, same order for everyone today).
- Finds score **100**, streaks multiply **×2 / ×3 / ×5**; a wrong tap costs 25 and the streak, and every third wrong tap tolls **10 seconds** off the clock.
- **3 hints per scene**: a bell-note pulses a ring around the quarter hiding a difference; ask again and the ring narrows. A hint costs 150 points + 10 seconds.
- Gold rings mark finds on **both** panels with a toast naming what you found ("the bell on Putih the goat's collar +300"); the counter always shows how many remain.
- Keyboard: arrows + Enter move a magnifier reticle, **H** hint, **P** pause, **M** mute, **1–6** jump to a scene. Stars and best results persist in localStorage.
- Sound is all WebAudio: pentatonic find chimes that climb with your streak, a wrong-tap thud, the harbour bell, an evening pad under the night scenes.

## How it's built

One drawing paints both panels: each scene function receives an `alt` set naming the differences switched on in the changed panel, so a difference can never drift away from the object it describes.

- `game/src/scene-kit.js` — the painter's box: people, boats, stalls, lanterns, cats, seeded sparkles.
- `game/src/scenes-harbour.js` / `scenes-town.js` / `scenes-festival.js` — the six scenes with their named differences declared beside the drawing.
- `game/src/differences.js` — the registry of all 57 differences, hit-testing, hint quadrants.
- `game/src/hunt.js` — modes, clock, streaks, tolls, stars. `hints.js` — the narrowing bell-note rings. `sound.js` — synthesised audio.
- `game/src/render-panels.js` — the two pictures with gold rings; `hud.js` — counter, map, trophy; `main.js` — screen state, taps, keys, `?shot=cover|map|play|end` screenshot states.

Run it with `node serve.ts` and open http://localhost:8080 — plain static files, offline, no library, no network.
