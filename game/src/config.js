// Sunpetal Acres — game data: crops, seasons, tools, quests.
// Every name, price and rule below is original to this game.

export const CANVAS_W = 1280;
export const CANVAS_H = 720;

// Garden layout: 4 beds of 6 plots.
export const PLOT_COLS = 6;
export const PLOT_ROWS = 4;
export const PLOT_W = 96;
export const PLOT_H = 78;
export const GARDEN_X = 218;
export const GARDEN_Y = 128;

export const SEASONS = [
  { name: 'Spring', days: 10, sky: ['#bfe8ff', '#e8f7d8'], grass: '#7ec850', grassDark: '#68b03f', bonus: 'sunpetal', tint: '#fff3c4' },
  { name: 'Summer', days: 10, sky: ['#8fd4ff', '#fff2b0'], grass: '#5fb53a', grassDark: '#4c9a2e', bonus: 'firepepper', tint: '#ffe9a8' },
  { name: 'Autumn', days: 10, sky: ['#ffd9a0', '#f7c98b'], grass: '#a8a04a', grassDark: '#8d863c', bonus: 'starpumpkin', tint: '#ffd9b0' },
  { name: 'Winter', days: 10, sky: ['#cfe0f2', '#eef4fb'], grass: '#9db98a', grassDark: '#87a678', bonus: 'frostmelon', tint: '#dceafb' },
];

// Growth stages: 0 seed, 1 sprout, 2 growing, 3 budding, 4 ready to harvest.
export const STAGE_NAMES = ['Seed', 'Sprout', 'Growing', 'Budding', 'Ready!'];

export const CROPS = {
  sunpetal: {
    name: 'Sunpetal', color: '#ffd23e', petal: '#ff9f1c', leaf: '#2f9e44',
    seedCost: 4, sellPrice: 12, growDays: 3, waterPerDay: 1,
    seasons: [0, 1], blurb: 'A cheerful golden bloom. Quick and kind.',
  },
  moonberry: {
    name: 'Moonberry', color: '#b197fc', petal: '#7b5cff', leaf: '#37b24d',
    seedCost: 6, sellPrice: 18, growDays: 4, waterPerDay: 1,
    seasons: [0, 1], blurb: 'Pale berries that glow faintly at dusk.',
  },
  cloudcarrot: {
    name: 'Cloudcarrot', color: '#ffa94d', petal: '#ff922b', leaf: '#40c057',
    seedCost: 3, sellPrice: 10, growDays: 3, waterPerDay: 1,
    seasons: [0, 1, 2, 3], blurb: 'Hardy in every season. Never lets you down.',
  },
  firepepper: {
    name: 'Firepepper', color: '#ff6b6b', petal: '#e03131', leaf: '#2b8a3e',
    seedCost: 9, sellPrice: 26, growDays: 5, waterPerDay: 2,
    seasons: [1], blurb: 'Loves the summer sun. Handle with care.',
  },
  starpumpkin: {
    name: 'Starpumpkin', color: '#ffa94d', petal: '#f76707', leaf: '#66a80f',
    seedCost: 12, sellPrice: 34, growDays: 6, waterPerDay: 2,
    seasons: [2], blurb: 'A big autumn squash with a star-shaped stem.',
  },
  frostmelon: {
    name: 'Frostmelon', color: '#99e9f2', petal: '#3bc9db', leaf: '#1098ad',
    seedCost: 10, sellPrice: 30, growDays: 5, waterPerDay: 1,
    seasons: [3], blurb: 'Sweetest after a cold night. A winter treat.',
  },
};

export const CROP_ORDER = ['sunpetal', 'moonberry', 'cloudcarrot', 'firepepper', 'starpumpkin', 'frostmelon'];

export const TOOLS = [
  { id: 'hoe', name: 'Hoe', key: '1', blurb: 'Till bare grass into soft soil.' },
  { id: 'seed', name: 'Seeds', key: '2', blurb: 'Plant the chosen seed in tilled soil.' },
  { id: 'can', name: 'Watering Can', key: '3', blurb: 'Water a plot so its crop can grow.' },
  { id: 'shovel', name: 'Shovel', key: '4', blurb: 'Clear weeds, pests and wilted crops.' },
  { id: 'hand', name: 'Hand', key: '5', blurb: 'Harvest ripe crops. Click a glowing crop.' },
];

export const SHOP_UPGRADES = [
  { id: 'bigcan', name: 'Big Brass Can', cost: 60, blurb: 'Holds 8 more water.' },
  { id: 'compost', name: 'Rich Compost', cost: 80, blurb: 'Crops grow half a day faster.' },
  { id: 'gloves', name: 'Lucky Gloves', cost: 50, blurb: 'Harvests pay +2 coins each.' },
];

export const STARTING_COINS = 40;
export const STARTING_WATER = 10;
export const CAN_CAPACITY = 10;
export const BIG_CAN_BONUS = 8;

export const QUEST_POOL = [
  { id: 'harvest3', text: 'Harvest 3 crops', need: 3, kind: 'harvest', reward: 25 },
  { id: 'harvest6', text: 'Harvest 6 crops', need: 6, kind: 'harvest', reward: 45 },
  { id: 'earn100', text: 'Earn 100 coins this season', need: 100, kind: 'earn', reward: 30 },
  { id: 'earn200', text: 'Earn 200 coins this season', need: 200, kind: 'earn', reward: 55 },
  { id: 'plant8', text: 'Plant 8 seeds', need: 8, kind: 'plant', reward: 25 },
  { id: 'water10', text: 'Water 10 plots', need: 10, kind: 'water', reward: 20 },
  { id: 'weed5', text: 'Clear 5 weeds or pests', need: 5, kind: 'weed', reward: 25 },
];

// A mulberry32 seeded random, so staged screenshots are deterministic.
export function makeRng(seed) {
  let a = seed >>> 0;
  return function rng() {
    a |= 0; a = (a + 0x6D2B79F5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export function seasonOf(day) {
  return Math.floor((day - 1) / 10) % 4;
}
export function dayInSeason(day) {
  return ((day - 1) % 10) + 1;
}
export function yearOf(day) {
  return Math.floor((day - 1) / 40) + 1;
}
