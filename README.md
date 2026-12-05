# PERIAPSIS

**Burn and you pay. Coast and gravity pays you.**

[![make.fun bounty](https://make.fun/badge/best-space-exploration-game-20261204-1200.svg)](https://make.fun/bounty/best-space-exploration-game-20261204-1200)
[![rank](https://make.fun/badge/best-space-exploration-game-20261204-1200/romafitos/periapsis/rank.svg)](https://make.fun/bounty/best-space-exploration-game-20261204-1200)
[![reward](https://make.fun/badge/best-space-exploration-game-20261204-1200/romafitos/periapsis/reward.svg)](https://make.fun/bounty/best-space-exploration-game-20261204-1200)

A survey pilot in a swept-wing ship, PERIWINKLE, flies 24 star systems (8 charted, 16 frontier) under real
two-body gravity. Every world swings on its orbit; your dotted path bends round each one
before you commit to it. Fly close past a world without touching the engine and the
**coast chain** climbs: x2, x3, up to x5. Every find you make is multiplied by it. Burn
for more than a breath and the chain breaks.

![cover](screenshots/1-slingshot.jpg)

## What you do

- **Fly.** W burns, A/D turn, B is a retro burn. The trail shows your drift, the dotted
  line shows where gravity takes you next: amber marks your closest pass (PERIAPSIS),
  coral marks an IMPACT.
- **Scan.** S or Space sends a pulse ring outward. Worlds it touches answer with what
  they hold; anomalies (comets, derelicts, echoes, ion storms) light up with their pay.
- **Land.** Under 46 m/s relative, L sets the lander down. Drive the rover to a beacon
  and hold E to survey it. The discovery card shows the sum: base x tier x chain.
- **File.** What you find is *carried*, at risk, until you dock (F) at a relay and file
  it. Relays sell oxygen, fuel and six ship modules.
- **Go further.** Past the outer orbit, J opens the galaxy chart. Each lane prints its
  fuel and oxygen price before you pay; deeper tiers pay more for every find.

Oxygen is the clock. Four endings: **HOMEWARD**, **DEEP LISTENER**, **LOST TO THE DARK**,
**WRECKED** — the last two name what got you.

## Numbers

24 systems · 36 lanes · 96 worlds · 144 survey sites · 12 relics · 48 anomalies ·
6 modules · 4 endings. `game/src/selftest.js` checks those counts against the data
tables at boot. The 16 frontier systems are grown from one fixed seed in
`game/src/data/frontier.js`, so every run flies the same galaxy. The flight HUD's
FORECAST line (`game/src/render/forecast.js`) prices every lane out of the system
against the way home and says which ones strand you.
