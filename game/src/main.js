// Sunpetal Acres — bootstrap: canvas, game loop, staged screenshot scenes.
import { CANVAS_W, CANVAS_H } from './config.js';
import { newGame } from './state.js';
import { render } from './render.js';
import { attachInput } from './input.js';
import { applyShot } from './shots.js';
import { setMuted } from './audio.js';

const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');

const params = new URLSearchParams(location.search);
const seed = Number(params.get('seed') || 7) || 7;
const shot = params.get('shot');

const state = newGame(seed);
if (shot) applyShot(state, shot, seed);

attachInput(canvas, state, {
  onAction() { /* sounds play inside the handlers */ },
});

setMuted(state.muted);

// Exposed for automated play-testing only: the live state and a few helpers.
window.__garden = {
  state,
  shot: shot || null,
  version: 'sunpetal-acres-1.0',
};

let last = performance.now();
function frame(now) {
  const t = now / 1000;
  state.tick++;
  // Particles fade.
  for (const d of state.droplets) d.life -= 0.02;
  state.droplets = state.droplets.filter((d) => d.life > 0);
  for (const s of state.sparkles) s.life -= 0.02;
  state.sparkles = state.sparkles.filter((s) => s.life > 0);
  render(ctx, state, t);
  requestAnimationFrame(frame);
  last = now;
}

requestAnimationFrame(frame);
