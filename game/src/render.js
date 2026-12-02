// Sunpetal Acres — all canvas drawing: garden, HUD, calendar, panels, screens.
import {
  CANVAS_W, CANVAS_H, CROPS, CROP_ORDER, GARDEN_X, GARDEN_Y, PLOT_COLS, PLOT_ROWS,
  PLOT_W, PLOT_H, SEASONS, SHOP_UPGRADES, STAGE_NAMES, TOOLS,
  dayInSeason, seasonOf, yearOf,
} from './config.js';
import { drawCrop, drawWildflower } from './plants.js';
import { readyCount, seasonIndex } from './state.js';

function rr(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

function panel(ctx, x, y, w, h, fill = 'rgba(255,251,235,0.96)') {
  ctx.fillStyle = fill;
  rr(ctx, x, y, w, h, 12);
  ctx.fill();
  ctx.strokeStyle = '#b08954';
  ctx.lineWidth = 2;
  ctx.stroke();
}

function text(ctx, s, x, y, size, color, align = 'left', weight = '600') {
  ctx.fillStyle = color;
  ctx.font = `${weight} ${size}px "Trebuchet MS", Verdana, sans-serif`;
  ctx.textAlign = align;
  ctx.textBaseline = 'alphabetic';
  ctx.fillText(s, x, y);
}

export function plotRect(col, row) {
  return {
    x: GARDEN_X + col * (PLOT_W + 10),
    y: GARDEN_Y + row * (PLOT_H + 12),
    w: PLOT_W,
    h: PLOT_H,
  };
}

function plotAtPoint(mx, my) {
  for (let row = 0; row < PLOT_ROWS; row++) {
    for (let col = 0; col < PLOT_COLS; col++) {
      const r = plotRect(col, row);
      if (mx >= r.x && mx <= r.x + r.w && my >= r.y && my <= r.y + r.h) return { col, row };
    }
  }
  return null;
}

// Draw a watering can (used in the tool bar, the gardener's hands, the HUD gauge).
export function drawCan(ctx, x, y, s, tilt = 0) {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(tilt);
  ctx.scale(s, s);
  ctx.fillStyle = '#4dabf7';
  ctx.strokeStyle = '#1971c2';
  ctx.lineWidth = 2;
  // Body.
  rr(ctx, -16, -12, 30, 24, 6);
  ctx.fill();
  ctx.stroke();
  // Spout.
  ctx.beginPath();
  ctx.moveTo(12, -6);
  ctx.lineTo(26, -16);
  ctx.lineTo(30, -12);
  ctx.lineTo(14, 4);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();
  // Rose head.
  ctx.fillStyle = '#74c0fc';
  ctx.beginPath();
  ctx.arc(29, -15, 4, 0, Math.PI * 2);
  ctx.fill();
  // Handle.
  ctx.strokeStyle = '#1971c2';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.arc(-16, 0, 9, Math.PI * 0.5, Math.PI * 1.5);
  ctx.stroke();
  // Water level line.
  ctx.strokeStyle = 'rgba(255,255,255,0.7)';
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.moveTo(-12, 0);
  ctx.lineTo(10, 0);
  ctx.stroke();
  ctx.restore();
}

function drawGardener(ctx, x, y, s, tool, t, watering) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(s, s);
  // Legs / overalls.
  ctx.fillStyle = '#5c7cfa';
  rr(ctx, -13, -2, 11, 26, 4);
  ctx.fill();
  rr(ctx, 2, -2, 11, 26, 4);
  ctx.fill();
  // Body shirt.
  ctx.fillStyle = '#ff8787';
  rr(ctx, -16, -34, 32, 34, 8);
  ctx.fill();
  // Arms reaching forward holding the can.
  ctx.strokeStyle = '#ff8787';
  ctx.lineWidth = 7;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(10, -26);
  ctx.lineTo(26, -12);
  ctx.stroke();
  // Head.
  ctx.fillStyle = '#ffd8a8';
  ctx.beginPath();
  ctx.arc(0, -46, 13, 0, Math.PI * 2);
  ctx.fill();
  // Straw hat.
  ctx.fillStyle = '#e9c46a';
  ctx.beginPath();
  ctx.ellipse(0, -54, 20, 6, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.beginPath();
  ctx.arc(0, -55, 11, Math.PI, 0);
  ctx.fill();
  ctx.fillStyle = '#bc6c25';
  ctx.fillRect(-11, -58, 22, 3);
  // Eyes + smile.
  ctx.fillStyle = '#343a40';
  ctx.beginPath(); ctx.arc(-4.5, -47, 1.6, 0, Math.PI * 2); ctx.fill();
  ctx.beginPath(); ctx.arc(4.5, -47, 1.6, 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = '#343a40';
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.arc(0, -43, 4, 0.15 * Math.PI, 0.85 * Math.PI);
  ctx.stroke();
  // The can in hand.
  drawCan(ctx, 34, -8, 1.05, watering ? -0.35 : 0.05);
  if (watering) {
    ctx.fillStyle = '#74c0fc';
    for (let i = 0; i < 4; i++) {
      const dy = ((t * 60 + i * 14) % 42);
      ctx.globalAlpha = 1 - dy / 42;
      ctx.beginPath();
      ctx.arc(62 + (i % 2) * 5, 4 + dy, 2.6, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.globalAlpha = 1;
  }
  ctx.restore();
}

function drawPond(ctx, x, y, w, h, t) {
  ctx.fillStyle = '#1971c2';
  rr(ctx, x, y, w, h, 30);
  ctx.fill();
  ctx.fillStyle = '#4dabf7';
  rr(ctx, x + 6, y + 6, w - 12, h - 12, 26);
  ctx.fill();
  ctx.strokeStyle = 'rgba(255,255,255,0.65)';
  ctx.lineWidth = 2;
  for (let i = 0; i < 3; i++) {
    const yy = y + 18 + i * 16;
    const off = Math.sin(t * 1.4 + i * 2) * 6;
    ctx.beginPath();
    ctx.moveTo(x + 24 + off, yy);
    ctx.quadraticCurveTo(x + w / 2, yy + 5, x + w - 24 - off, yy);
    ctx.stroke();
  }
  text(ctx, 'Pond — click to refill the can', x + w / 2, y + h + 16, 12, '#1864ab', 'center');
}

function drawBed(ctx, row, state, t) {
  const y = GARDEN_Y + row * (PLOT_H + 12) - 6;
  const w = PLOT_COLS * (PLOT_W + 10) - 10;
  ctx.fillStyle = 'rgba(120,72,20,0.28)';
  rr(ctx, GARDEN_X - 8, y, w + 16, PLOT_H + 12, 10);
  ctx.fill();
  for (let col = 0; col < PLOT_COLS; col++) {
    const r = plotRect(col, row);
    const plot = state.plots[row * PLOT_COLS + col];
    const hover = state.hoverPlot === row * PLOT_COLS + col;
    // Soil.
    ctx.fillStyle = plot.tilled ? '#8d5a2b' : '#6aa84f';
    rr(ctx, r.x, r.y, r.w, r.h, 8);
    ctx.fill();
    if (plot.tilled) {
      ctx.strokeStyle = 'rgba(60,30,5,0.4)';
      ctx.lineWidth = 2;
      for (let i = 1; i <= 3; i++) {
        const yy = r.y + (r.h / 4) * i;
        ctx.beginPath();
        ctx.moveTo(r.x + 8, yy);
        ctx.lineTo(r.x + r.w - 8, yy);
        ctx.stroke();
      }
      ctx.fillStyle = 'rgba(255,255,255,0.10)';
      rr(ctx, r.x + 3, r.y + 3, r.w - 6, 10, 5);
      ctx.fill();
    } else {
      // Grass tufts on untilled plots.
      ctx.strokeStyle = '#4c9a2e';
      ctx.lineWidth = 2;
      for (let i = 0; i < 3; i++) {
        const gx = r.x + 18 + i * 30;
        ctx.beginPath();
        ctx.moveTo(gx, r.y + r.h - 10);
        ctx.lineTo(gx + 3, r.y + r.h - 22);
        ctx.moveTo(gx + 8, r.y + r.h - 10);
        ctx.lineTo(gx + 8, r.y + r.h - 20);
        ctx.stroke();
      }
    }
    if (plot.crop) {
      drawCrop(ctx, plot.crop, plot.stage, r.x + r.w / 2, r.y + r.h / 2 - 6, t, plot.weed, plot.pest);
    } else if (plot.weed) {
      ctx.strokeStyle = '#2f9e44';
      ctx.lineWidth = 2.5;
      for (const dx of [-14, 0, 14]) {
        ctx.beginPath();
        ctx.moveTo(r.x + r.w / 2 + dx, r.y + r.h - 12);
        ctx.quadraticCurveTo(r.x + r.w / 2 + dx + 4, r.y + r.h - 30, r.x + r.w / 2 + dx + 7, r.y + r.h - 38);
        ctx.stroke();
      }
    }
    if (plot.watered) {
      ctx.fillStyle = 'rgba(77,171,247,0.35)';
      rr(ctx, r.x + 4, r.y + r.h - 6, r.w - 8, 5, 2);
      ctx.fill();
    }
    if (hover) {
      ctx.strokeStyle = state.tool === 'can' ? '#4dabf7' : '#ffd43b';
      ctx.lineWidth = 3;
      rr(ctx, r.x - 1, r.y - 1, r.w + 2, r.h + 2, 9);
      ctx.stroke();
    }
    if (plot.crop && plot.stage >= 4) {
      ctx.fillStyle = '#ffd43b';
      rr(ctx, r.x + r.w / 2 - 27, r.y + r.h - 22, 54, 14, 7);
      ctx.fill();
      ctx.strokeStyle = '#e67700';
      ctx.lineWidth = 1.5;
      ctx.stroke();
      text(ctx, 'READY', r.x + r.w / 2, r.y + r.h - 11, 10, '#7a5200', 'center', '800');
    }
  }
}

function drawTopBar(ctx, state) {
  ctx.fillStyle = 'rgba(47,72,30,0.92)';
  ctx.fillRect(0, 0, CANVAS_W, 56);
  text(ctx, '🌻 Sunpetal Acres', 16, 36, 24, '#fff3c4', 'left', '800');
  const s = SEASONS[seasonIndex(state)];
  text(ctx, `${s.name}  •  Day ${dayInSeason(state.day)} of 10  •  Year ${yearOf(state.day)}`, 300, 36, 16, '#e7f5d0');
  // Coins.
  ctx.fillStyle = '#ffd43b';
  ctx.beginPath(); ctx.arc(640, 28, 12, 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = '#b8860b'; ctx.lineWidth = 2; ctx.stroke();
  text(ctx, '¢', 640, 33, 14, '#7a5200', 'center', '800');
  text(ctx, `${state.coins}`, 660, 36, 20, '#fff', 'left', '800');
  // Water gauge.
  drawCan(ctx, 770, 28, 0.62);
  ctx.fillStyle = 'rgba(255,255,255,0.25)';
  rr(ctx, 792, 18, 110, 18, 9);
  ctx.fill();
  ctx.fillStyle = '#4dabf7';
  const wf = Math.max(0, state.water / state.waterMax);
  if (wf > 0) { rr(ctx, 792, 18, 110 * wf, 18, 9); ctx.fill(); }
  text(ctx, `${state.water}/${state.waterMax}`, 910, 33, 13, '#dbeafe', 'left', '700');
  const ready = readyCount(state);
  if (ready > 0) text(ctx, `✦ ${ready} ready to harvest`, 1000, 36, 15, '#ffd43b', 'left', '700');
}

function drawToolPanel(ctx, state, hot) {
  panel(ctx, 12, 68, 186, 536);
  text(ctx, 'Tools  (keys 1–5)', 24, 94, 14, '#5c3d1e', 'left', '800');
  TOOLS.forEach((tool, i) => {
    const y = 104 + i * 44;
    const sel = state.tool === tool.id;
    ctx.fillStyle = sel ? '#ffe066' : '#fff';
    rr(ctx, 22, y, 166, 38, 9);
    ctx.fill();
    ctx.strokeStyle = sel ? '#e67700' : '#d9c39a';
    ctx.lineWidth = sel ? 3 : 1.5;
    ctx.stroke();
    if (tool.id === 'can') drawCan(ctx, 40, y + 19, 0.55);
    else if (tool.id === 'hoe') drawHoeIcon(ctx, 40, y + 19);
    else if (tool.id === 'seed') drawSeedIcon(ctx, 40, y + 19);
    else if (tool.id === 'shovel') drawShovelIcon(ctx, 40, y + 19);
    else drawHandIcon(ctx, 40, y + 19);
    text(ctx, `${tool.key}  ${tool.name}`, 58, y + 24, 14, '#3d2b12', 'left', sel ? '800' : '600');
    hot.push({ x: 22, y, w: 166, h: 38, action: 'tool', id: tool.id });
  });
  // Seed picker.
  text(ctx, 'Seeds  (Q cycles)', 24, 340, 14, '#5c3d1e', 'left', '800');
  CROP_ORDER.forEach((id, i) => {
    const y = 348 + i * 40;
    const crop = CROPS[id];
    const sel = state.selectedCrop === id;
    const owned = state.seeds[id] || 0;
    ctx.fillStyle = sel ? '#d3f9d8' : '#fff';
    rr(ctx, 22, y, 166, 34, 8);
    ctx.fill();
    ctx.strokeStyle = sel ? '#2b8a3e' : '#d9c39a';
    ctx.lineWidth = sel ? 2.5 : 1.5;
    ctx.stroke();
    ctx.fillStyle = crop.color;
    ctx.beginPath(); ctx.arc(38, y + 17, 8, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = 'rgba(0,0,0,0.25)'; ctx.lineWidth = 1; ctx.stroke();
    text(ctx, crop.name, 52, y + 21, 13, '#3d2b12', 'left', sel ? '800' : '600');
    text(ctx, `×${owned}`, 172, y + 21, 13, owned ? '#2b8a3e' : '#c92a2a', 'right', '800');
    hot.push({ x: 22, y, w: 166, h: 34, action: 'crop', id });
  });
  const hint = TOOLS.find((t) => t.id === state.tool).blurb;
  text(ctx, hint, 24, 620, 12, '#6b4f2a', 'left', '600');
}

function drawHoeIcon(ctx, x, y) {
  ctx.strokeStyle = '#8d5a2b'; ctx.lineWidth = 3; ctx.lineCap = 'round';
  ctx.beginPath(); ctx.moveTo(x - 8, y + 9); ctx.lineTo(x + 8, y - 9); ctx.stroke();
  ctx.fillStyle = '#adb5bd';
  ctx.beginPath(); ctx.moveTo(x + 8, y - 9); ctx.lineTo(x + 13, y - 2); ctx.lineTo(x + 2, y - 3); ctx.closePath(); ctx.fill();
}
function drawSeedIcon(ctx, x, y) {
  ctx.fillStyle = '#ffd43b';
  ctx.beginPath(); ctx.ellipse(x, y, 4, 6, 0.4, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#ffa94d';
  ctx.beginPath(); ctx.ellipse(x + 7, y + 3, 3.5, 5, -0.3, 0, Math.PI * 2); ctx.fill();
}
function drawShovelIcon(ctx, x, y) {
  ctx.strokeStyle = '#8d5a2b'; ctx.lineWidth = 3; ctx.lineCap = 'round';
  ctx.beginPath(); ctx.moveTo(x - 9, y - 9); ctx.lineTo(x + 6, y + 6); ctx.stroke();
  ctx.fillStyle = '#868e96';
  ctx.beginPath(); ctx.moveTo(x + 6, y + 6); ctx.lineTo(x + 12, y + 2); ctx.lineTo(x + 10, y + 12); ctx.closePath(); ctx.fill();
}
function drawHandIcon(ctx, x, y) {
  ctx.fillStyle = '#ffd8a8';
  rr(ctx, x - 8, y - 6, 16, 12, 5); ctx.fill();
  ctx.fillRect(x - 8, y - 11, 3.5, 7);
  ctx.fillRect(x - 3.5, y - 12, 3.5, 7);
  ctx.fillRect(x + 1, y - 12, 3.5, 7);
  ctx.fillRect(x + 5.5, y - 11, 3.5, 7);
}

function drawRightPanel(ctx, state, hot) {
  const x = 1030;
  panel(ctx, x, 68, 238, 250);
  const s = SEASONS[seasonIndex(state)];
  text(ctx, `${s.name} Calendar`, x + 14, 94, 16, '#5c3d1e', 'left', '800');
  text(ctx, `Day ${dayInSeason(state.day)} of 10  •  Year ${yearOf(state.day)}`, x + 14, 114, 12, '#6b4f2a');
  // 10 day cells.
  for (let d = 1; d <= 10; d++) {
    const cx = x + 14 + ((d - 1) % 5) * 42;
    const cy = 124 + Math.floor((d - 1) / 5) * 40;
    const today = d === dayInSeason(state.day);
    const past = d < dayInSeason(state.day);
    ctx.fillStyle = today ? '#ffd43b' : past ? '#b2f2bb' : '#f1f3f5';
    rr(ctx, cx, cy, 36, 32, 7);
    ctx.fill();
    ctx.strokeStyle = today ? '#e67700' : '#ced4da';
    ctx.lineWidth = today ? 2.5 : 1.5;
    ctx.stroke();
    text(ctx, `${d}`, cx + 18, cy + 22, 14, '#343a40', 'center', today ? '800' : '600');
  }
  const next = SEASONS[(seasonIndex(state) + 1) % 4];
  text(ctx, `Next season: ${next.name}`, x + 14, 224, 12, '#6b4f2a');
  text(ctx, `Season bonus: ${CROPS[s.bonus].name} grows faster`, x + 14, 242, 12, '#2b8a3e', 'left', '700');
  text(ctx, `${s.name} ends in ${10 - dayInSeason(state.day)} day${10 - dayInSeason(state.day) === 1 ? '' : 's'}`, x + 14, 260, 12, '#6b4f2a');
  // Quests.
  panel(ctx, x, 330, 238, 132);
  text(ctx, 'Season Quests', x + 14, 356, 15, '#5c3d1e', 'left', '800');
  state.quests.forEach((q, i) => {
    const y = 376 + i * 28;
    const prog = Math.min(state.questProgress[q.kind] || 0, q.need);
    text(ctx, q.done ? '✓' : '•', x + 16, y, 13, q.done ? '#2b8a3e' : '#868e96', 'left', '800');
    text(ctx, q.text, x + 32, y, 12.5, q.done ? '#2b8a3e' : '#3d2b12');
    text(ctx, `${prog}/${q.need}  +${q.reward}¢`, x + 224, y, 12, '#6b4f2a', 'right', '700');
  });
  // Inventory: seeds + harvest.
  panel(ctx, x, 474, 238, 158);
  text(ctx, 'Inventory', x + 14, 500, 15, '#5c3d1e', 'left', '800');
  text(ctx, 'Seeds', x + 14, 520, 12, '#6b4f2a', 'left', '700');
  let sx = x + 14;
  for (const id of CROP_ORDER) {
    ctx.fillStyle = CROPS[id].color;
    ctx.beginPath(); ctx.arc(sx + 8, 536, 7, 0, Math.PI * 2); ctx.fill();
    text(ctx, `${state.seeds[id] || 0}`, sx + 18, 540, 12, '#3d2b12', 'left', '700');
    sx += 38;
  }
  text(ctx, 'Harvest', x + 14, 564, 12, '#6b4f2a', 'left', '700');
  sx = x + 14;
  for (const id of CROP_ORDER) {
    ctx.fillStyle = CROPS[id].color;
    ctx.beginPath(); ctx.arc(sx + 8, 580, 7, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = 'rgba(0,0,0,0.3)'; ctx.lineWidth = 1; ctx.stroke();
    text(ctx, `${state.harvest[id] || 0}`, sx + 18, 584, 12, '#3d2b12', 'left', '700');
    sx += 38;
  }
  text(ctx, `Best season haul: ${state.best.coins}¢  •  ${state.best.harvested} crops`, x + 14, 614, 11.5, '#6b4f2a');
}

function drawBottomBar(ctx, state, hot) {
  ctx.fillStyle = 'rgba(47,72,30,0.92)';
  ctx.fillRect(0, 664, CANVAS_W, 56);
  const now = performance.now();
  const msg = now < state.messageUntil ? state.message : toolHint(state);
  text(ctx, msg, 16, 700, 15, '#fff3c4');
  // Buttons.
  const buttons = [
    { label: '🛒  Shop', action: 'shop', w: 96 },
    { label: '🌙  Sleep — next day (N)', action: 'sleep', w: 218 },
    { label: state.paused ? '▶  Resume (P)' : '⏸  Pause (P)', action: 'pause', w: 150 },
    { label: '?  How to play (H)', action: 'help', w: 176 },
    { label: state.muted ? '🔇  Sound off (M)' : '🔊  Sound on (M)', action: 'mute', w: 150 },
  ];
  let bx = CANVAS_W - 16;
  for (const b of buttons) {
    bx -= b.w;
    ctx.fillStyle = '#fff3c4';
    rr(ctx, bx, 674, b.w - 8, 36, 9);
    ctx.fill();
    ctx.strokeStyle = '#b08954';
    ctx.lineWidth = 1.5;
    ctx.stroke();
    text(ctx, b.label, bx + (b.w - 8) / 2, 698, 14, '#3d2b12', 'center', '700');
    hot.push({ x: bx, y: 674, w: b.w - 8, h: 36, action: b.action });
    bx -= 8;
  }
}

function toolHint(state) {
  switch (state.tool) {
    case 'hoe': return 'Hoe: click bare grass to till it into soil.';
    case 'seed': return `Seeds: click tilled soil to plant ${CROPS[state.selectedCrop].name}. Q changes the seed.`;
    case 'can': return 'Watering can: click a plot to water it. Refill at the pond when empty.';
    case 'shovel': return 'Shovel: click weeds, pests or wilted sprouts to clear them.';
    case 'hand': return 'Hand: click a glowing READY crop to harvest it for coins.';
    default: return '';
  }
}

function drawDecor(ctx, state, t) {
  // Fence along the top of the garden.
  ctx.fillStyle = '#b08954';
  for (let x = GARDEN_X - 10; x < GARDEN_X + 640; x += 46) {
    ctx.fillRect(x, GARDEN_Y - 26, 6, 22);
  }
  ctx.fillRect(GARDEN_X - 12, GARDEN_Y - 22, 640, 4);
  ctx.fillRect(GARDEN_X - 12, GARDEN_Y - 10, 640, 4);
  // Wildflowers along the bottom edge.
  const colors = ['#ff8787', '#ffd43b', '#b197fc', '#ffa94d'];
  for (let i = 0; i < 8; i++) {
    drawWildflower(ctx, 240 + i * 90 + (i % 3) * 12, 656, colors[i % 4], t);
  }
  // Pond.
  drawPond(ctx, 878, 128, 132, 74, t);
  // Gardener holding the watering can.
  drawGardener(ctx, 930, 600, 1.05, state.tool, t, state.tool === 'can');
  text(ctx, 'Pip the gardener', 930, 640, 12, '#5c3d1e', 'center', '700');
}

function drawShop(ctx, state, hot) {
  ctx.fillStyle = 'rgba(20,30,10,0.55)';
  ctx.fillRect(0, 0, CANVAS_W, CANVAS_H);
  panel(ctx, 340, 90, 600, 540);
  text(ctx, 'Garden Shop', 370, 132, 26, '#5c3d1e', 'left', '800');
  text(ctx, `Your coins: ${state.coins}¢`, 910, 130, 16, '#2b8a3e', 'right', '800');
  text(ctx, 'Seeds', 370, 168, 16, '#5c3d1e', 'left', '800');
  CROP_ORDER.forEach((id, i) => {
    const crop = CROPS[id];
    const y = 178 + i * 44;
    ctx.fillStyle = crop.color;
    ctx.beginPath(); ctx.arc(388, y + 14, 9, 0, Math.PI * 2); ctx.fill();
    text(ctx, `${crop.name} seed`, 406, y + 19, 14, '#3d2b12', 'left', '700');
    text(ctx, `${crop.blurb}`, 560, y + 19, 12, '#6b4f2a');
    text(ctx, `${crop.seedCost}¢`, 800, y + 19, 14, '#2b8a3e', 'right', '800');
    ctx.fillStyle = state.coins >= crop.seedCost ? '#ffd43b' : '#e9ecef';
    rr(ctx, 830, y, 84, 30, 8);
    ctx.fill();
    text(ctx, 'Buy', 872, y + 21, 13, '#3d2b12', 'center', '800');
    hot.push({ x: 830, y, w: 84, h: 30, action: 'buy-seed', id });
  });
  text(ctx, 'Tools & Upgrades', 370, 462, 16, '#5c3d1e', 'left', '800');
  SHOP_UPGRADES.forEach((up, i) => {
    const y = 472 + i * 44;
    const owned = !!state.upgrades[up.id];
    text(ctx, up.name, 370, y + 19, 14, '#3d2b12', 'left', '700');
    text(ctx, up.blurb, 560, y + 19, 12, '#6b4f2a');
    text(ctx, owned ? 'Owned ✓' : `${up.cost}¢`, 800, y + 19, 14, owned ? '#2b8a3e' : '#2b8a3e', 'right', '800');
    if (!owned) {
      ctx.fillStyle = state.coins >= up.cost ? '#ffd43b' : '#e9ecef';
      rr(ctx, 830, y, 84, 30, 8);
      ctx.fill();
      text(ctx, 'Buy', 872, y + 21, 13, '#3d2b12', 'center', '800');
      hot.push({ x: 830, y, w: 84, h: 30, action: 'buy-upgrade', id: up.id });
    }
  });
  ctx.fillStyle = '#5c3d1e';
  rr(ctx, 580, 588, 120, 34, 9);
  ctx.fill();
  text(ctx, 'Close (Esc)', 640, 611, 14, '#fff3c4', 'center', '800');
  hot.push({ x: 580, y: 588, w: 120, h: 34, action: 'close-shop' });
}

function drawTitle(ctx, state, t) {
  const s = SEASONS[seasonIndex(state)];
  const grad = ctx.createLinearGradient(0, 0, 0, CANVAS_H);
  grad.addColorStop(0, s.sky[0]);
  grad.addColorStop(1, s.sky[1]);
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, CANVAS_W, CANVAS_H);
  // Decorative garden strip.
  ctx.fillStyle = s.grass;
  ctx.fillRect(0, 520, CANVAS_W, 200);
  const demo = [
    ['sunpetal', 1], ['sunpetal', 4], ['moonberry', 2], ['moonberry', 4],
    ['cloudcarrot', 3], ['cloudcarrot', 4], ['firepepper', 2], ['starpumpkin', 4],
  ];
  demo.forEach(([id, stage], i) => {
    const cx = 120 + i * 140;
    ctx.fillStyle = '#8d5a2b';
    rr(ctx, cx - 48, 560, 96, 60, 8);
    ctx.fill();
    drawCrop(ctx, id, stage, cx, 566, t, false, false);
  });
  drawGardener(ctx, 1150, 600, 1.2, 'can', t, true);
  ctx.fillStyle = 'rgba(255,251,235,0.92)';
  rr(ctx, 290, 110, 700, 300, 18);
  ctx.fill();
  ctx.strokeStyle = '#b08954';
  ctx.lineWidth = 3;
  ctx.stroke();
  text(ctx, '🌻 Sunpetal Acres', 640, 190, 56, '#2b8a3e', 'center', '800');
  text(ctx, 'A little garden, four seasons, and a very thirsty watering can.', 640, 232, 18, '#5c3d1e', 'center');
  text(ctx, 'Till the soil. Plant seeds. Water them. Chase the weeds.', 640, 262, 16, '#6b4f2a', 'center');
  text(ctx, 'Harvest at the right moment and fill the season\'s quests.', 640, 288, 16, '#6b4f2a', 'center');
  // Buttons.
  ctx.fillStyle = '#ffd43b';
  rr(ctx, 490, 320, 300, 52, 12);
  ctx.fill();
  ctx.strokeStyle = '#e67700';
  ctx.lineWidth = 2.5;
  ctx.stroke();
  text(ctx, '▶  Start Gardening', 640, 354, 20, '#3d2b12', 'center', '800');
  ctx.fillStyle = '#fff';
  rr(ctx, 540, 384, 200, 40, 10);
  ctx.fill();
  ctx.strokeStyle = '#b08954';
  ctx.lineWidth = 2;
  ctx.stroke();
  text(ctx, '?  How to Play', 640, 411, 16, '#3d2b12', 'center', '700');
  if (state.best.coins > 0 || state.best.harvested > 0) {
    text(ctx, `Best season haul: ${state.best.coins}¢  •  Best harvest: ${state.best.harvested} crops`, 640, 452, 14, '#6b4f2a', 'center');
  }
  text(ctx, 'Keyboard + mouse  •  Sound on (M to mute)  •  Your best haul is saved on this computer', 640, 690, 13, '#fff', 'center');
}

function drawHelp(ctx, state) {
  ctx.fillStyle = 'rgba(20,30,10,0.55)';
  ctx.fillRect(0, 0, CANVAS_W, CANVAS_H);
  panel(ctx, 280, 70, 720, 580);
  text(ctx, 'How to Play', 320, 116, 28, '#5c3d1e', 'left', '800');
  const lines = [
    ['Goal', 'Grow crops, harvest them for coins, and finish the season quests before the season ends.'],
    ['1  Hoe', 'Click bare grass to till it into soft soil.'],
    ['2  Seeds', 'Pick a seed (left panel, or Q to cycle), then click tilled soil to plant it.'],
    ['3  Water', 'Click a plot with the watering can. Crops only grow on days they were watered.'],
    ['4  Weeds & pests', 'Weeds and aphids slow growth — clear them with the shovel.'],
    ['5  Harvest', 'When a crop glows READY, click it with the hand to collect coins.'],
    ['6  Sleep', 'Press N (or the Sleep button) to end the day. Crops grow overnight.'],
    ['Seasons', 'Each season lasts 10 days. Some crops only thrive in their season;'],
    ['', 'out-of-season crops grow half as fast. Winter is for Frostmelons!'],
    ['Shop', 'Buy seeds and upgrades with your coins. The pond refills your can for free.'],
    ['Careful', 'A crop left dry for 3 days wilts away. Water every day!'],
  ];
  let y = 150;
  for (const [head, body] of lines) {
    text(ctx, head, 320, y, 15, '#2b8a3e', 'left', '800');
    text(ctx, body, 470, y, 14.5, '#3d2b12');
    y += 30;
  }
  text(ctx, 'Controls', 320, y + 8, 16, '#5c3d1e', 'left', '800');
  y += 38;
  const controls = [
    'Mouse — click plots, tools, seeds and buttons',
    '1–5 — pick a tool    •    Q — change seed    •    N — sleep / next day',
    'P or Esc — pause    •    H — this screen    •    M — mute sound',
  ];
  for (const c of controls) { text(ctx, c, 320, y, 14, '#3d2b12'); y += 26; }
  ctx.fillStyle = '#5c3d1e';
  rr(ctx, 580, 596, 120, 34, 9);
  ctx.fill();
  text(ctx, 'Close (H)', 640, 619, 14, '#fff3c4', 'center', '800');
}

function drawPause(ctx, state) {
  ctx.fillStyle = 'rgba(20,30,10,0.55)';
  ctx.fillRect(0, 0, CANVAS_W, CANVAS_H);
  panel(ctx, 440, 240, 400, 240);
  text(ctx, 'Paused', 640, 300, 34, '#5c3d1e', 'center', '800');
  text(ctx, `${SEASONS[seasonIndex(state)].name}, day ${dayInSeason(state.day)} — the garden waits for you.`, 640, 336, 14, '#6b4f2a', 'center');
  ctx.fillStyle = '#ffd43b';
  rr(ctx, 520, 370, 240, 44, 10);
  ctx.fill();
  text(ctx, '▶  Resume (P)', 640, 399, 16, '#3d2b12', 'center', '800');
  ctx.fillStyle = '#fff';
  rr(ctx, 520, 424, 240, 40, 10);
  ctx.fill();
  ctx.strokeStyle = '#b08954';
  ctx.stroke();
  text(ctx, '↺  Restart garden', 640, 450, 15, '#3d2b12', 'center', '700');
}

function drawSeasonSummary(ctx, state) {
  ctx.fillStyle = 'rgba(20,30,10,0.55)';
  ctx.fillRect(0, 0, CANVAS_W, CANVAS_H);
  const sum = state.seasonSummary;
  panel(ctx, 390, 190, 500, 330);
  text(ctx, `${sum.season} has ended`, 640, 246, 30, '#5c3d1e', 'center', '800');
  text(ctx, `Coins earned this season: ${sum.earned}¢`, 640, 300, 17, '#3d2b12', 'center');
  text(ctx, `Crops harvested so far: ${sum.harvested}`, 640, 330, 17, '#3d2b12', 'center');
  text(ctx, `Next up: ${sum.next} — new quests await!`, 640, 366, 17, '#2b8a3e', 'center', '700');
  text(ctx, 'Fresh quests are on the board. Plant for the new season.', 640, 396, 14, '#6b4f2a', 'center');
  ctx.fillStyle = '#ffd43b';
  rr(ctx, 520, 430, 240, 46, 11);
  ctx.fill();
  text(ctx, `Begin ${sum.next}  →`, 640, 460, 17, '#3d2b12', 'center', '800');
}

function drawYearEnd(ctx, state) {
  const s = SEASONS[seasonIndex(state)];
  const grad = ctx.createLinearGradient(0, 0, 0, CANVAS_H);
  grad.addColorStop(0, s.sky[0]);
  grad.addColorStop(1, s.sky[1]);
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, CANVAS_W, CANVAS_H);
  panel(ctx, 340, 150, 600, 420);
  text(ctx, 'A Full Year in the Garden', 640, 210, 32, '#5c3d1e', 'center', '800');
  text(ctx, 'Four seasons have passed. The soil rests — for now.', 640, 248, 16, '#6b4f2a', 'center');
  text(ctx, `Total coins earned: ${state.yearSummary.earned}¢`, 640, 306, 19, '#3d2b12', 'center');
  text(ctx, `Total crops harvested: ${state.yearSummary.harvested}`, 640, 340, 19, '#3d2b12', 'center');
  text(ctx, `Best season haul: ${state.best.coins}¢  •  Best harvest: ${state.best.harvested} crops`, 640, 378, 16, '#2b8a3e', 'center', '700');
  ctx.fillStyle = '#ffd43b';
  rr(ctx, 490, 420, 300, 52, 12);
  ctx.fill();
  text(ctx, '↺  Start a New Year', 640, 454, 19, '#3d2b12', 'center', '800');
  text(ctx, 'Tip: plant season favourites — they grow 25% faster in their season.', 640, 516, 13, '#6b4f2a', 'center');
}

// --- Main render: returns the clickable hotspots for this frame. ---
export function render(ctx, state, t) {
  const hot = [];
  const s = SEASONS[seasonIndex(state)];
  if (state.screen === 'title') {
    drawTitle(ctx, state, t);
    hot.push({ x: 490, y: 320, w: 300, h: 52, action: 'start' });
    hot.push({ x: 540, y: 384, w: 200, h: 40, action: 'help' });
    state.ui = hot;
    return hot;
  }
  if (state.screen === 'yearend') {
    drawYearEnd(ctx, state);
    hot.push({ x: 490, y: 420, w: 300, h: 52, action: 'restart' });
    state.ui = hot;
    return hot;
  }
  // Playfield background.
  const grad = ctx.createLinearGradient(0, 0, 0, CANVAS_H);
  grad.addColorStop(0, s.sky[0]);
  grad.addColorStop(1, s.sky[1]);
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, CANVAS_W, CANVAS_H);
  ctx.fillStyle = s.grass;
  ctx.fillRect(0, 56, CANVAS_W, 608);
  ctx.fillStyle = s.grassDark;
  for (let y = 120; y < 664; y += 46) {
    ctx.fillRect(0, y, CANVAS_W, 3);
  }
  drawTopBar(ctx, state);
  drawToolPanel(ctx, state, hot);
  for (let row = 0; row < PLOT_ROWS; row++) drawBed(ctx, row, state, t);
  drawDecor(ctx, state, t);
  drawRightPanel(ctx, state, hot);
  drawBottomBar(ctx, state, hot);
  // Pond hotspot.
  hot.push({ x: 878, y: 128, w: 132, h: 74, action: 'pond' });
  // Plot hotspots.
  for (let row = 0; row < PLOT_ROWS; row++) {
    for (let col = 0; col < PLOT_COLS; col++) {
      const r = plotRect(col, row);
      hot.push({ x: r.x, y: r.y, w: r.w, h: r.h, action: 'plot', col, row });
    }
  }
  // Floating tool icon follows the mouse.
  if (state.screen === 'play' && !state.shopOpen && !state.helpOpen && !state.paused) {
    const { x, y } = state.mouse;
    if (x > 0 && y > 56 && y < 664) {
      ctx.globalAlpha = 0.9;
      if (state.tool === 'can') drawCan(ctx, x + 18, y - 6, 0.7, -0.3);
      else if (state.tool === 'seed') drawSeedIcon(ctx, x + 14, y - 4);
      ctx.globalAlpha = 1;
    }
  }
  if (state.shopOpen) drawShop(ctx, state, hot);
  if (state.helpOpen) drawHelp(ctx, state);
  if (state.paused) {
    drawPause(ctx, state);
    hot.push({ x: 520, y: 370, w: 240, h: 44, action: 'pause' });
    hot.push({ x: 520, y: 424, w: 240, h: 40, action: 'restart' });
  }
  if (state.screen === 'season') {
    drawSeasonSummary(ctx, state);
    hot.push({ x: 520, y: 430, w: 240, h: 46, action: 'continue-season' });
  }
  state.ui = hot;
  return hot;
}

export function hitTest(hot, mx, my) {
  for (let i = hot.length - 1; i >= 0; i--) {
    const h = hot[i];
    if (mx >= h.x && mx <= h.x + h.w && my >= h.y && my <= h.y + h.h) return h;
  }
  return null;
}

export function canvasPoint(evt, canvas) {
  const rect = canvas.getBoundingClientRect();
  return {
    x: ((evt.clientX - rect.left) / rect.width) * CANVAS_W,
    y: ((evt.clientY - rect.top) / rect.height) * CANVAS_H,
  };
}
