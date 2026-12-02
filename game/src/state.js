// Sunpetal Acres — game state: creation, actions, day advance, quests, save.
import {
  CAN_CAPACITY, BIG_CAN_BONUS, CROPS, CROP_ORDER, PLOT_COLS, PLOT_ROWS,
  QUEST_POOL, SEASONS, STARTING_COINS, STARTING_WATER, makeRng,
  seasonOf, dayInSeason,
} from './config.js';

export const SAVE_KEY = 'sunpetal-acres-best-v1';

export function emptyPlot() {
  return { tilled: false, crop: null, stage: 0, growth: 0, watered: false, dryDays: 0, weed: false, pest: false };
}

export function newGame(seed) {
  const rng = makeRng(seed || 7);
  const plots = [];
  for (let i = 0; i < PLOT_COLS * PLOT_ROWS; i++) plots.push(emptyPlot());
  const state = {
    screen: 'title',
    day: 1,
    coins: STARTING_COINS,
    water: STARTING_WATER,
    waterMax: CAN_CAPACITY,
    tool: 'can',
    selectedCrop: 'sunpetal',
    seeds: { sunpetal: 5, moonberry: 2, cloudcarrot: 3, firepepper: 0, starpumpkin: 0, frostmelon: 0 },
    harvest: {},
    plots,
    quests: pickQuests(rng),
    questProgress: { harvest: 0, earn: 0, plant: 0, water: 0, weed: 0 },
    seasonEarned: 0,
    totalEarned: 0,
    totalHarvested: 0,
    totalPlanted: 0,
    upgrades: {},
    message: 'Welcome to Sunpetal Acres!',
    messageUntil: 0,
    shopOpen: false,
    helpOpen: false,
    paused: false,
    muted: false,
    best: loadBest(),
    seasonSummary: null,
    yearSummary: null,
    rng,
    tick: 0,
    droplets: [],
    sparkles: [],
    hoverPlot: -1,
    mouse: { x: 0, y: 0 },
  };
  for (const c of CROP_ORDER) state.harvest[c] = 0;
  return state;
}

export function loadBest() {
  try {
    const raw = localStorage.getItem(SAVE_KEY);
    if (!raw) return { coins: 0, harvested: 0 };
    const parsed = JSON.parse(raw);
    return { coins: parsed.coins | 0, harvested: parsed.harvested | 0 };
  } catch {
    return { coins: 0, harvested: 0 };
  }
}

export function saveBest(state) {
  const best = {
    coins: Math.max(state.best.coins, state.totalEarned),
    harvested: Math.max(state.best.harvested, state.totalHarvested),
  };
  state.best = best;
  try { localStorage.setItem(SAVE_KEY, JSON.stringify(best)); } catch { /* storage unavailable */ }
}

function pickQuests(rng) {
  const pool = QUEST_POOL.slice();
  const picked = [];
  while (picked.length < 3 && pool.length) {
    const i = Math.floor(rng() * pool.length);
    picked.push({ ...pool.splice(i, 1)[0], done: false });
  }
  return picked;
}

export function seasonIndex(state) {
  return seasonOf(state.day);
}

export function setMessage(state, text, ms = 2600) {
  state.message = text;
  state.messageUntil = performance.now() + ms;
}

export function addCoins(state, n, reason) {
  state.coins += n;
  state.totalEarned += n;
  state.seasonEarned += n;
  bumpQuest(state, 'earn', n);
  if (reason) setMessage(state, reason);
}

export function bumpQuest(state, kind, n = 1) {
  state.questProgress[kind] = (state.questProgress[kind] || 0) + n;
  for (const q of state.quests) {
    if (!q.done && q.kind === kind && state.questProgress[kind] >= q.need) {
      q.done = true;
      state.coins += q.reward;
      state.totalEarned += q.reward;
      state.seasonEarned += q.reward;
      setMessage(state, `Quest complete: ${q.text}  (+${q.reward} coins)`, 3600);
    }
  }
}

export function plotAt(state, col, row) {
  if (col < 0 || col >= PLOT_COLS || row < 0 || row >= PLOT_ROWS) return null;
  return state.plots[row * PLOT_COLS + col];
}

// --- Player actions. Each returns true when it did something. ---

export function useToolOnPlot(state, plot) {
  if (!plot) return false;
  const tool = state.tool;
  if (tool === 'hoe') {
    if (plot.tilled || plot.crop) return false;
    plot.tilled = true;
    setMessage(state, 'Soil tilled. Ready for seeds!');
    return true;
  }
  if (tool === 'seed') {
    if (!plot.tilled || plot.crop) return false;
    const cropId = state.selectedCrop;
    if ((state.seeds[cropId] || 0) <= 0) {
      setMessage(state, `No ${CROPS[cropId].name} seeds left — buy more in the shop.`);
      return false;
    }
    state.seeds[cropId]--;
    plot.crop = cropId;
    plot.stage = 0;
    plot.growth = 0;
    plot.watered = false;
    plot.dryDays = 0;
    state.totalPlanted++;
    bumpQuest(state, 'plant', 1);
    setMessage(state, `Planted a ${CROPS[cropId].name} seed.`);
    return true;
  }
  if (tool === 'can') {
    if (!plot.tilled) return false;
    if (state.water <= 0) {
      setMessage(state, 'The can is empty! Click the pond to refill.');
      return false;
    }
    if (plot.watered) return false;
    state.water--;
    plot.watered = true;
    plot.dryDays = 0;
    bumpQuest(state, 'water', 1);
    state.droplets.push({ plot, life: 1 });
    return true;
  }
  if (tool === 'shovel') {
    if (plot.pest) {
      plot.pest = false;
      bumpQuest(state, 'weed', 1);
      setMessage(state, 'Pests chased away!');
      return true;
    }
    if (plot.weed) {
      plot.weed = false;
      bumpQuest(state, 'weed', 1);
      setMessage(state, 'Weed cleared.');
      return true;
    }
    if (plot.crop && plot.stage === 0 && plot.dryDays >= 2) {
      plot.crop = null; plot.growth = 0; plot.dryDays = 0;
      setMessage(state, 'Wilted sprout cleared.');
      return true;
    }
    return false;
  }
  if (tool === 'hand') {
    if (!plot.crop || plot.stage < 4) return false;
    const cropId = plot.crop;
    const crop = CROPS[cropId];
    const bonus = state.upgrades.gloves ? 2 : 0;
    const price = crop.sellPrice + bonus;
    state.harvest[cropId]++;
    state.totalHarvested++;
    plot.crop = null; plot.stage = 0; plot.growth = 0; plot.watered = false; plot.dryDays = 0;
    addCoins(state, price, `Harvested ${crop.name}  (+${price} coins)`);
    bumpQuest(state, 'harvest', 1);
    state.sparkles.push({ plot, life: 1 });
    saveBest(state);
    return true;
  }
  return false;
}

export function refillWater(state) {
  if (state.water >= state.waterMax) {
    setMessage(state, 'The can is already full.');
    return false;
  }
  state.water = state.waterMax;
  setMessage(state, 'Can refilled at the pond. Splash!');
  return true;
}

export function buySeed(state, cropId) {
  const crop = CROPS[cropId];
  if (state.coins < crop.seedCost) {
    setMessage(state, `Not enough coins for ${crop.name} seeds (${crop.seedCost}).`);
    return false;
  }
  state.coins -= crop.seedCost;
  state.seeds[cropId] = (state.seeds[cropId] || 0) + 1;
  setMessage(state, `Bought 1 ${crop.name} seed.`);
  return true;
}

export function buyUpgrade(state, id, def) {
  if (state.upgrades[id]) return false;
  if (state.coins < def.cost) {
    setMessage(state, `Not enough coins for ${def.name} (${def.cost}).`);
    return false;
  }
  state.coins -= def.cost;
  state.upgrades[id] = true;
  if (id === 'bigcan') {
    state.waterMax += BIG_CAN_BONUS;
    state.water = state.waterMax;
  }
  setMessage(state, `Bought ${def.name}!`);
  return true;
}

// --- Day advance: growth, weeds, pests, season change. ---

export function sleepUntilNextDay(state) {
  const seasonBefore = seasonIndex(state);
  const rng = state.rng;
  let grown = 0, wilted = 0;
  for (const plot of state.plots) {
    if (plot.crop) {
      const crop = CROPS[plot.crop];
      const inSeason = crop.seasons.includes(seasonBefore);
      if (plot.watered) {
        let rate = 1 / crop.growDays;
        if (inSeason) rate *= 1.25;
        if (!inSeason) rate *= 0.5;
        if (plot.weed) rate *= 0.5;
        if (plot.pest) rate *= 0.5;
        if (state.upgrades.compost) rate *= 1.5;
        plot.growth += rate;
        plot.dryDays = 0;
        if (plot.growth >= 1) { plot.stage = 4; plot.growth = 1; }
        else plot.stage = Math.min(3, Math.floor(plot.growth * 4));
        grown++;
      } else {
        plot.dryDays++;
        if (plot.dryDays >= 3) {
          plot.crop = null; plot.stage = 0; plot.growth = 0; plot.dryDays = 0;
          wilted++;
        }
      }
      plot.watered = false;
    } else if (plot.tilled && !plot.weed && rng() < 0.16) {
      plot.weed = true;
    }
    if (plot.crop && plot.stage > 0 && plot.stage < 4 && !plot.pest && rng() < 0.08) {
      plot.pest = true;
    }
  }
  state.day++;
  const seasonAfter = seasonIndex(state);
  const notes = [];
  if (grown) notes.push(`${grown} crop${grown > 1 ? 's' : ''} grew`);
  if (wilted) notes.push(`${wilted} wilted from thirst`);
  if (seasonAfter !== seasonBefore) {
    const s = SEASONS[seasonAfter];
    state.seasonSummary = {
      season: SEASONS[seasonBefore].name,
      earned: state.seasonEarned,
      harvested: state.totalHarvested,
      next: s.name,
    };
    state.seasonEarned = 0;
    state.quests = pickQuests(state.rng);
    state.questProgress = { harvest: 0, earn: 0, plant: 0, water: 0, weed: 0 };
    if (state.day > 40 && seasonAfter === 0) {
      state.yearSummary = {
        year: Math.floor((state.day - 1) / 40),
        earned: state.totalEarned,
        harvested: state.totalHarvested,
      };
      state.screen = 'yearend';
      saveBest(state);
      return;
    }
    state.screen = 'season';
    return;
  }
  setMessage(state, notes.length ? `Day ${state.day} — ${notes.join(', ')}.` : `Day ${state.day} — a quiet morning.`);
}

export function readyCount(state) {
  return state.plots.filter((p) => p.crop && p.stage >= 4).length;
}
