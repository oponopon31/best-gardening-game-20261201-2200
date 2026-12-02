// Sunpetal Acres — keyboard + mouse input, mapped onto game actions.
import { CROPS, CROP_ORDER, SHOP_UPGRADES, TOOLS } from './config.js';
import {
  buySeed, buyUpgrade, newGame, refillWater, setMessage, sleepUntilNextDay,
  useToolOnPlot, plotAt,
} from './state.js';
import { canvasPoint, hitTest } from './render.js';
import { setMuted, sfx } from './audio.js';

export function attachInput(canvas, state, hooks) {
  const onAction = hooks.onAction || (() => {});

  function clickAt(mx, my) {
    const hot = hitTest(state.ui || [], mx, my);
    if (!hot) return;
    handleHotspot(state, hot, onAction);
  }

  canvas.addEventListener('click', (evt) => {
    const p = canvasPoint(evt, canvas);
    state.mouse.x = p.x;
    state.mouse.y = p.y;
    if (state.screen === 'title') {
      const hot = hitTest(state.ui || [], p.x, p.y);
      if (hot) handleHotspot(state, hot, onAction);
      return;
    }
    if (state.screen === 'yearend') {
      const hot = hitTest(state.ui || [], p.x, p.y);
      if (hot && hot.action === 'restart') restart(state, onAction);
      return;
    }
    if (state.screen === 'season') {
      const hot = hitTest(state.ui || [], p.x, p.y);
      if (hot && hot.action === 'continue-season') {
        state.screen = 'play';
        sfx.season();
      }
      return;
    }
    clickAt(p.x, p.y);
  });

  canvas.addEventListener('mousemove', (evt) => {
    const p = canvasPoint(evt, canvas);
    state.mouse.x = p.x;
    state.mouse.y = p.y;
    state.hoverPlot = hoverPlotIndex(state, p.x, p.y);
  });

  window.addEventListener('keydown', (evt) => {
    if (evt.repeat) return;
    const k = evt.key.toLowerCase();
    if (state.screen === 'title') {
      if (k === 'enter' || k === ' ') { startGame(state, onAction); }
      else if (k === 'h') { state.helpOpen = true; }
      return;
    }
    if (state.screen === 'yearend') {
      if (k === 'enter' || k === ' ') restart(state, onAction);
      return;
    }
    if (state.screen === 'season') {
      if (k === 'enter' || k === ' ' || k === 'escape') state.screen = 'play';
      return;
    }
    if (k === 'escape') {
      if (state.shopOpen) { state.shopOpen = false; sfx.click(); }
      else if (state.helpOpen) { state.helpOpen = false; sfx.click(); }
      else togglePause(state);
      return;
    }
    if (k === 'h') { state.helpOpen = !state.helpOpen; sfx.click(); return; }
    if (k === 'm') {
      state.muted = !state.muted;
      setMuted(state.muted);
      return;
    }
    if (state.paused || state.helpOpen || state.shopOpen) {
      if (k === 'p') togglePause(state);
      return;
    }
    if (k === 'p') { togglePause(state); return; }
    if (k === 'n') { doSleep(state, onAction); return; }
    if (k === 'q') {
      const i = CROP_ORDER.indexOf(state.selectedCrop);
      state.selectedCrop = CROP_ORDER[(i + 1) % CROP_ORDER.length];
      state.tool = 'seed';
      setMessage(state, `Seed picked: ${CROPS[state.selectedCrop].name}.`);
      sfx.click();
      return;
    }
    const tool = TOOLS.find((t) => t.key === k);
    if (tool) {
      state.tool = tool.id;
      sfx.click();
    }
  });
}

function hoverPlotIndex(state, mx, my) {
  for (let row = 0; row < 4; row++) {
    for (let col = 0; col < 6; col++) {
      const x = 218 + col * 106;
      const y = 128 + row * 90;
      if (mx >= x && mx <= x + 96 && my >= y && my <= y + 78) return row * 6 + col;
    }
  }
  return -1;
}

export function handleHotspot(state, hot, onAction) {
  const act = hot.action;
  if (act === 'start') { startGame(state, onAction); return; }
  if (act === 'help') { state.helpOpen = !state.helpOpen; sfx.click(); return; }
  if (act === 'restart') { restart(state, onAction); return; }
  if (act === 'continue-season') { state.screen = 'play'; sfx.season(); return; }
  if (act === 'tool') { state.tool = hot.id; sfx.click(); return; }
  if (act === 'crop') {
    state.selectedCrop = hot.id;
    state.tool = 'seed';
    sfx.click();
    return;
  }
  if (act === 'pond') {
    if (refillWater(state)) sfx.refill();
    else sfx.error();
    return;
  }
  if (act === 'plot') {
    if (state.shopOpen || state.helpOpen || state.paused) return;
    const plot = plotAt(state, hot.col, hot.row);
    const did = useToolOnPlot(state, plot);
    if (did) {
      if (state.tool === 'hoe') sfx.till();
      else if (state.tool === 'seed') sfx.plant();
      else if (state.tool === 'can') sfx.water();
      else if (state.tool === 'shovel') sfx.clear();
      else if (state.tool === 'hand') { sfx.harvest(); sfx.coin(); }
      onAction(state.tool, plot);
    } else {
      sfx.error();
    }
    return;
  }
  if (act === 'shop') { state.shopOpen = !state.shopOpen; sfx.click(); return; }
  if (act === 'close-shop') { state.shopOpen = false; sfx.click(); return; }
  if (act === 'buy-seed') {
    if (buySeed(state, hot.id)) sfx.coin();
    else sfx.error();
    return;
  }
  if (act === 'buy-upgrade') {
    const def = SHOP_UPGRADES.find((u) => u.id === hot.id);
    if (buyUpgrade(state, hot.id, def)) sfx.quest();
    else sfx.error();
    return;
  }
  if (act === 'sleep') { doSleep(state, onAction); return; }
  if (act === 'pause') { togglePause(state); return; }
  if (act === 'mute') {
    state.muted = !state.muted;
    setMuted(state.muted);
    sfx.click();
    return;
  }
}

function startGame(state, onAction) {
  state.screen = 'play';
  setMessage(state, 'Welcome! Till some soil with the hoe (key 1).');
  sfx.season();
  onAction('start');
}

function restart(state, onAction) {
  const fresh = newGame((Math.random() * 1e9) | 0);
  Object.keys(state).forEach((k) => delete state[k]);
  Object.assign(state, fresh);
  state.screen = 'play';
  sfx.season();
  onAction('restart');
}

function togglePause(state) {
  state.paused = !state.paused;
  sfx.click();
}

function doSleep(state, onAction) {
  if (state.screen !== 'play' || state.paused || state.shopOpen || state.helpOpen) return;
  sfx.sleep();
  sleepUntilNextDay(state);
  if (state.screen === 'season') sfx.season();
  onAction('sleep');
}
