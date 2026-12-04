# VESPERS OF THE REACH

[![Best Space Exploration Game](https://make.fun/badge/best-space-exploration-game-20261204-1200.svg)](https://make.fun/bounty/best-space-exploration-game-20261204-1200)
[![Rank](https://make.fun/badge/best-space-exploration-game-20261204-1200/kai0x3/space-exploration-game/rank.svg)](https://make.fun/bounty/best-space-exploration-game-20261204-1200)
[![Reward](https://make.fun/badge/best-space-exploration-game-20261204-1200/kai0x3/space-exploration-game/reward.svg)](https://make.fun/bounty/best-space-exploration-game-20261204-1200)

**Chart 24 systems, 68 worlds, 30 missions before Vesper Prime goes nova — 6 resources, 12 upgrades, 8 hazards, 40 discoveries, 3 endings.**

An original, fully playable 2D space exploration game that runs offline in a desktop browser from static files — no network, keyboard and mouse.

## The game

You are the last surveyor of the Vesper Reach. The star **Vesper Prime will go nova in 30 days**, and the charts are incomplete. Fly the survey skiff **SV Kestrel** from star to star, survey worlds, mine what they hold, take missions, buy upgrades — and chart every system before the light goes out.

- **24 star systems, 68 named worlds and sites** — Terran worlds, ocean worlds, gas giants, freeport stations, old ruins, anomalies, derelicts, comets. Every system is worth reaching; the far ones pay best.
- **Fuel and time make every route a decision** — each jump burns fuel and eats the nova clock. A far route costs days you cannot get back.
- **30 missions** — deliver, survey, chart, scan, rescue, mine. At most 3 active at once; each pays credits.
- **6 resources** — Helium-3, Titanium Ore, Water Ice, Xenocrystal, Bio Spores, Dark Relic. Mine them, sell them, spend them.
- **12 ship upgrades** — bigger tanks, ion engines, deep scanners, shield plating, cargo racks, a Bussard scoop and more.
- **8 hazards** — solar flares, asteroid fields, pirate ambushes, gravity wells, ion storms, micrometeorites, fuel leaks and ghost signals.
- **40 named discoveries** — the Choir Stones of Mirell, the Far Lantern Keeper, the Nova Seed… each one lands in the log and changes the next move.
- **3 endings** — Cartographer (chart all 24 systems), Trader (the richest ship in the Reach), Survivor (slip the nova) — or be lost to it.

## How to play

- **Click a star** to select its system; **F** flies the plotted course (fuel cost and days shown first).
- **S** surveys a site, **M** mines it. **Space** fires a deep scan that reveals hidden systems.
- **U** opens upgrades, **B** sells cargo, **H** shows help, **R** restarts.
- Watch the HUD: fuel, hull, cargo, credits, day count, mission list and the discovery log are always on screen.

## Play it

```sh
node serve.ts
# open http://localhost:8080
```

## Layout

- `game/` — the game as static files: `index.html` plus `src/` modules, one clear job each (`starMap`, `ship`, `resources`, `missions`, `discoveries`, `upgrades`, `hazards`, `render`, `input`, `audio`, `shots`, `gameState`, `config`, `random`, `main`).
- `screenshots/` — 4 real renders of the game's own code (start, play, discovery, end).
- `main.ts` — the hand-in program: copies `game/` and `screenshots/` to `/output` and writes `dossier.json` with the vendored make.fun library.
- `vendor/makefun-game.ts` — the kit's library, unchanged.

Built for the [Best Space Exploration Game](https://make.fun/bounty/best-space-exploration-game-20261204-1200) bounty on make.fun.
