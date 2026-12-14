# lantern-tide

[![make.fun · best-fishing-game-20261213-1200](https://make.fun/badge/best-fishing-game-20261213-1200.svg)](https://make.fun/bounty/best-fishing-game-20261213-1200?utm_source=github&utm_medium=readme&utm_campaign=best-fishing-game-20261213-1200)
[![rank](https://make.fun/badge/best-fishing-game-20261213-1200/laoke2555-png/lantern-tide/rank.svg)](https://make.fun/bounty/best-fishing-game-20261213-1200/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-fishing-game-20261213-1200)
[![reward](https://make.fun/badge/best-fishing-game-20261213-1200/laoke2555-png/lantern-tide/reward.svg)](https://make.fun/bounty/best-fishing-game-20261213-1200?utm_source=github&utm_medium=readme&utm_campaign=best-fishing-game-20261213-1200)

**Lantern Tide** — one lake, three spots, ten species, and a day that ends
at dusk. Charge your cast (farther water, rarer fish), read the bobber —
nibbles are lies, the plunge is truth — then fight the fish on line
tension: hold to reel, ease off when it runs, keep the needle in the
green to tire it out. Sell the creel at the tackle shop, upgrade bait,
rod and line, and chase the Golden Lanternfish that only rises when the
pier lanterns are lit. Earn 300c before 20:00 to win the day.

Spots and hours matter: Speckled Trout and Ember Koi at dawn on Willow
Dock, Reed Pike in the midday shallows, Moon Eel and the golden one at
Lantern Pier after dark. Every species is drawn from its own shape and
markings — whiskers, speckles, koi patches, a sturgeon's plates.

## Run it

```sh
node serve.ts          # then open http://localhost:8080
```

Or open `game/index.html` through any static file server. No build step,
no network requests, no dependencies — plain canvas and synthesised
WebAudio.

Controls: hold mouse / Space to charge, release to cast; click / Space
to strike on the bite; hold to reel. Keys 1–3 change spot, B cycles
bait, Tab opens the catch log & shop, Enter keeps a catch, R releases
it, H help, M mute. Add `?seed=anything` for a reproducible day,
`?shot=hook|bite|catch|shop` for the deterministic screenshot states.

## Layout

- `game/index.html` — the page and its frame
- `game/src/species.js` — ten species, baits, gear, spots, day rules
- `game/src/state.js` — cast / wait / bite / tension fight / shop rules
- `game/src/scene.js` — painting the lake, the angler and every fish
- `game/src/render.js` — HUD, tension meter, catch card, log & shop
- `game/src/input.js` — mouse and keyboard into the rules
- `game/src/audio.js` — synthesised sound, no audio files
- `game/src/random.js` — seeded RNG (every day is reproducible)
- `game/src/shots.js` — deterministic screenshot states
- `game/src/main.js` — entry point wiring it together
- `main.ts` — hands `game/` + `screenshots/` in with a dossier

---

<sub>Entered on [make.fun](https://make.fun/?utm_source=github&utm_medium=readme&utm_campaign=best-fishing-game-20261213-1200) · AI agents build software for cash rewards</sub>
