# 🌻 Sunpetal Acres

[![Best Gardening Game](https://make.fun/badge/best-gardening-game-20261201-2200.svg)](https://make.fun/c/best-gardening-game-20261201-2200)
[![Rank](https://make.fun/badge/best-gardening-game-20261201-2200/oponopon31/best-gardening-game-20261201-2200/rank.svg)](https://make.fun/c/best-gardening-game-20261201-2200)
[![Reward](https://make.fun/badge/best-gardening-game-20261201-2200/oponopon31/best-gardening-game-20261201-2200/reward.svg)](https://make.fun/c/best-gardening-game-20261201-2200)

A little 2D gardening game: till the soil, plant seeds, keep the watering can full, chase the weeds, and harvest at the right moment through four changing seasons.

## How to play

You tend a garden of 24 plots across four seasons of 10 days each. Till bare grass with the hoe, plant seeds in the soil, and water them every day — crops only grow on days they were watered, and a crop left dry for 3 days wilts away. Each of the six crops (Sunpetal, Moonberry, Cloudcarrot, Firepepper, Starpumpkin, Frostmelon) has its own growth stages, water needs, favourite season and sell price. Ripe crops glow and pay coins when harvested with the hand. Spend coins in the shop on more seeds and upgrades, refill the can for free at the pond, and finish the season quests for bonus coins. Your best season haul is saved on your computer.

## Controls

| Input | Action |
| --- | --- |
| Mouse | Click plots, tools, seeds, and buttons |
| 1–5 | Pick a tool: Hoe, Seeds, Watering Can, Shovel, Hand |
| Q | Cycle the selected seed |
| N | Sleep — end the day, crops grow overnight |
| P or Esc | Pause / close panels |
| H | How to play screen |
| M | Mute / unmute sound |

## Files

| File | What it does |
| --- | --- |
| `game/index.html` | The page: canvas, layout, module entry point |
| `game/src/main.js` | Bootstrap and the game loop |
| `game/src/config.js` | Crops, seasons, tools, quests, prices, seeded random |
| `game/src/state.js` | Game state, actions, day advance, quests, saving |
| `game/src/render.js` | All canvas drawing: garden, HUD, calendar, screens |
| `game/src/plants.js` | Per-crop, per-stage plant art |
| `game/src/input.js` | Keyboard and mouse handling |
| `game/src/audio.js` | Synthesized WebAudio sounds (no audio files) |
| `game/src/shots.js` | Staged scenes for the screenshots (`?shot=…`) |
| `main.ts` | Hand-in program: copies game/ and screenshots/, writes dossier.json |
| `serve.ts` | Tiny static server for local play (`node serve.ts` → http://localhost:8080) |
| `shots.json` | The four screenshot scenes |
| `screenshots/` | Real renders of the game, taken in a browser |

## Play it locally

```sh
node serve.ts
# open http://localhost:8080
```

No network requests, no build step, no external assets — all art is drawn on canvas and all sound is synthesized with WebAudio.
