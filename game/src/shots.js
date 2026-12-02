// Sunpetal Acres — staged scenes for screenshots (?shot=...&seed=...).
// Each scene builds a fixed, deterministic game state so the screenshots
// show the garden at its best: beds, crops at several stages, the watering
// can, the seed and harvest inventory, and the season calendar.
import { newGame, plotAt } from './state.js';

function setPlot(state, col, row, spec) {
  const plot = plotAt(state, col, row);
  if (!plot) return;
  plot.tilled = spec.tilled !== false;
  if (spec.crop) {
    plot.crop = spec.crop;
    plot.stage = spec.stage ?? 0;
    plot.growth = spec.stage >= 4 ? 1 : (spec.stage ?? 0) / 4 + 0.1;
  }
  plot.watered = !!spec.watered;
  plot.weed = !!spec.weed;
  plot.pest = !!spec.pest;
}

export function applyShot(state, shot, seed) {
  const s = newGame(seed || 7);
  Object.keys(state).forEach((k) => delete state[k]);
  Object.assign(state, s);
  state.screen = 'play';

  if (shot === 'start') {
    state.screen = 'title';
    return state;
  }

  if (shot === 'plant') {
    state.day = 3;
    state.coins = 52;
    state.water = 7;
    state.tool = 'seed';
    state.selectedCrop = 'sunpetal';
    state.seeds = { sunpetal: 4, moonberry: 3, cloudcarrot: 5, firepepper: 1, starpumpkin: 0, frostmelon: 0 };
    // Tilled beds with freshly planted seeds and sprouts.
    for (let col = 0; col < 6; col++) setPlot(state, col, 0, { crop: 'sunpetal', stage: 0, watered: true });
    setPlot(state, 0, 1, { crop: 'moonberry', stage: 1, watered: true });
    setPlot(state, 1, 1, { crop: 'moonberry', stage: 1 });
    setPlot(state, 2, 1, { crop: 'cloudcarrot', stage: 0, watered: true });
    setPlot(state, 3, 1, { crop: 'cloudcarrot', stage: 1 });
    setPlot(state, 4, 1, { tilled: true });
    setPlot(state, 5, 1, { tilled: true });
    setPlot(state, 0, 2, { tilled: true });
    setPlot(state, 1, 2, { tilled: true });
    state.message = 'Seeds in the ground — now water them!';
    state.messageUntil = performance.now() + 60000;
    state.questProgress = { harvest: 0, earn: 12, plant: 4, water: 3, weed: 0 };
    state.best = { coins: 12, harvested: 1 };
    return state;
  }

  if (shot === 'grow') {
    state.day = 6;
    state.coins = 78;
    state.water = 4;
    state.tool = 'can';
    state.selectedCrop = 'moonberry';
    state.seeds = { sunpetal: 2, moonberry: 2, cloudcarrot: 3, firepepper: 2, starpumpkin: 0, frostmelon: 0 };
    state.harvest = { sunpetal: 2, moonberry: 0, cloudcarrot: 1, firepepper: 0, starpumpkin: 0, frostmelon: 0 };
    // Crops at several stages of growth.
    setPlot(state, 0, 0, { crop: 'sunpetal', stage: 2, watered: true });
    setPlot(state, 1, 0, { crop: 'sunpetal', stage: 3, watered: true });
    setPlot(state, 2, 0, { crop: 'sunpetal', stage: 1, watered: true });
    setPlot(state, 3, 0, { crop: 'moonberry', stage: 2 });
    setPlot(state, 4, 0, { crop: 'moonberry', stage: 3, watered: true });
    setPlot(state, 5, 0, { crop: 'cloudcarrot', stage: 2, watered: true });
    setPlot(state, 0, 1, { crop: 'cloudcarrot', stage: 3, watered: true });
    setPlot(state, 1, 1, { crop: 'cloudcarrot', stage: 1 });
    setPlot(state, 2, 1, { crop: 'firepepper', stage: 2, watered: true });
    setPlot(state, 3, 1, { crop: 'firepepper', stage: 1, weed: true });
    setPlot(state, 4, 1, { tilled: true });
    setPlot(state, 5, 1, { crop: 'sunpetal', stage: 2, pest: true });
    setPlot(state, 0, 2, { crop: 'moonberry', stage: 1, watered: true });
    setPlot(state, 1, 2, { tilled: true, weed: true });
    state.message = 'Looking lush! Keep the can handy — and watch for weeds.';
    state.messageUntil = performance.now() + 60000;
    state.questProgress = { harvest: 3, earn: 46, plant: 8, water: 10, weed: 1 };
    state.quests[0].done = false;
    state.best = { coins: 46, harvested: 3 };
    return state;
  }

  if (shot === 'harvest') {
    state.day = 9;
    state.coins = 134;
    state.water = 9;
    state.tool = 'hand';
    state.selectedCrop = 'cloudcarrot';
    state.seeds = { sunpetal: 1, moonberry: 2, cloudcarrot: 2, firepepper: 1, starpumpkin: 0, frostmelon: 0 };
    state.harvest = { sunpetal: 5, moonberry: 3, cloudcarrot: 4, firepepper: 0, starpumpkin: 0, frostmelon: 0 };
    state.totalHarvested = 12;
    state.totalEarned = 148;
    // A bed full of ripe crops, plus younger ones behind.
    setPlot(state, 0, 0, { crop: 'sunpetal', stage: 4 });
    setPlot(state, 1, 0, { crop: 'sunpetal', stage: 4 });
    setPlot(state, 2, 0, { crop: 'moonberry', stage: 4 });
    setPlot(state, 3, 0, { crop: 'moonberry', stage: 4 });
    setPlot(state, 4, 0, { crop: 'cloudcarrot', stage: 4 });
    setPlot(state, 5, 0, { crop: 'cloudcarrot', stage: 4 });
    setPlot(state, 0, 1, { crop: 'sunpetal', stage: 3, watered: true });
    setPlot(state, 1, 1, { crop: 'moonberry', stage: 2, watered: true });
    setPlot(state, 2, 1, { crop: 'cloudcarrot', stage: 3 });
    setPlot(state, 3, 1, { crop: 'firepepper', stage: 2, watered: true });
    setPlot(state, 4, 1, { tilled: true });
    setPlot(state, 5, 1, { crop: 'sunpetal', stage: 1, watered: true });
    setPlot(state, 0, 2, { tilled: true });
    setPlot(state, 1, 2, { crop: 'cloudcarrot', stage: 1 });
    state.message = 'Harvest time! Click a glowing crop with the hand.';
    state.messageUntil = performance.now() + 60000;
    state.questProgress = { harvest: 6, earn: 148, plant: 12, water: 18, weed: 3 };
    state.quests[0].done = true;
    state.quests[1].done = true;
    state.best = { coins: 148, harvested: 12 };
    return state;
  }

  // Unknown shot: a plain mid-game garden.
  state.day = 4;
  setPlot(state, 0, 0, { crop: 'sunpetal', stage: 2, watered: true });
  setPlot(state, 1, 0, { crop: 'sunpetal', stage: 1 });
  return state;
}
