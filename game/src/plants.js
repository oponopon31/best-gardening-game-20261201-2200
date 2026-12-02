// Sunpetal Acres — plant art: every crop drawn at every growth stage on canvas.
import { CROPS } from './config.js';

// Draw one crop inside a plot rect (x, y, w, h are the plot bounds).
export function drawCrop(ctx, cropId, stage, cx, cy, t, weed, pest) {
  const crop = CROPS[cropId];
  const soilY = cy + 26;
  if (stage === 0) {
    // Seeds: three tiny dots in the soil.
    ctx.fillStyle = crop.color;
    for (const dx of [-12, 0, 12]) {
      ctx.beginPath();
      ctx.arc(cx + dx, soilY - 2, 3, 0, Math.PI * 2);
      ctx.fill();
    }
    return;
  }
  if (stage === 1) {
    // Sprout: two small leaves.
    drawStem(ctx, cx, soilY, 12, crop.leaf);
    drawLeaf(ctx, cx - 7, soilY - 10, -0.7, crop.leaf);
    drawLeaf(ctx, cx + 7, soilY - 10, 0.7, crop.leaf);
    return;
  }
  const height = stage === 2 ? 30 : stage === 3 ? 42 : 50;
  const sway = Math.sin(t * 1.6 + cx * 0.05) * 2;
  drawStem(ctx, cx, soilY, height, crop.leaf);
  drawLeaf(ctx, cx - 9, soilY - height * 0.55, -0.8, crop.leaf);
  drawLeaf(ctx, cx + 9, soilY - height * 0.7, 0.8, crop.leaf);
  const topY = soilY - height;
  if (stage === 2) {
    drawLeaf(ctx, cx - 6, topY + 6, -0.5, crop.leaf);
    drawLeaf(ctx, cx + 6, topY + 6, 0.5, crop.leaf);
  } else if (stage === 3) {
    drawBud(ctx, cx + sway, topY, crop);
  } else {
    drawBloom(ctx, cx + sway, topY, crop);
    // Ripe glow ring.
    const pulse = 0.5 + 0.5 * Math.sin(t * 3);
    ctx.strokeStyle = `rgba(255, 215, 0, ${0.45 + 0.35 * pulse})`;
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.arc(cx, topY, 26 + pulse * 3, 0, Math.PI * 2);
    ctx.stroke();
  }
  if (weed) drawWeedTuft(ctx, cx - 30, soilY);
  if (pest) drawPests(ctx, cx + 22, topY + 8, t);
}

function drawStem(ctx, x, y, h, color) {
  ctx.strokeStyle = color;
  ctx.lineWidth = 4;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(x, y);
  ctx.quadraticCurveTo(x + 3, y - h * 0.6, x, y - h);
  ctx.stroke();
}

function drawLeaf(ctx, x, y, angle, color) {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(angle);
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.ellipse(0, 0, 9, 4.5, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

function drawBud(ctx, x, y, crop) {
  ctx.fillStyle = crop.petal;
  ctx.beginPath();
  ctx.arc(x, y, 9, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = 'rgba(255,255,255,0.55)';
  ctx.beginPath();
  ctx.arc(x - 3, y - 3, 3, 0, Math.PI * 2);
  ctx.fill();
}

function drawBloom(ctx, x, y, crop) {
  if (cropIdIsRound(crop)) {
    drawRoundFruit(ctx, x, y, crop);
    return;
  }
  // Five-petal flower.
  ctx.fillStyle = crop.petal;
  for (let i = 0; i < 5; i++) {
    const a = (i / 5) * Math.PI * 2 - Math.PI / 2;
    ctx.beginPath();
    ctx.ellipse(x + Math.cos(a) * 10, y + Math.sin(a) * 10, 8, 8, 0, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.fillStyle = crop.color;
  ctx.beginPath();
  ctx.arc(x, y, 8.5, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = 'rgba(120,60,0,0.5)';
  for (let i = 0; i < 3; i++) {
    ctx.beginPath();
    ctx.arc(x - 3 + i * 3, y - 1, 1.1, 0, Math.PI * 2);
    ctx.fill();
  }
}

function cropIdIsRound(crop) {
  return crop.name === 'Cloudcarrot' || crop.name === 'Starpumpkin' || crop.name === 'Frostmelon' || crop.name === 'Firepepper' || crop.name === 'Moonberry';
}

function drawRoundFruit(ctx, x, y, crop) {
  const r = crop.name === 'Starpumpkin' ? 15 : crop.name === 'Frostmelon' ? 13 : 10;
  ctx.fillStyle = crop.color;
  ctx.beginPath();
  ctx.arc(x, y, r, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = 'rgba(255,255,255,0.35)';
  ctx.beginPath();
  ctx.ellipse(x - r * 0.35, y - r * 0.4, r * 0.35, r * 0.2, -0.6, 0, Math.PI * 2);
  ctx.fill();
  if (crop.name === 'Starpumpkin') {
    ctx.strokeStyle = 'rgba(180,80,0,0.5)';
    ctx.lineWidth = 1.5;
    for (const dx of [-6, 0, 6]) {
      ctx.beginPath();
      ctx.moveTo(x + dx * 0.6, y - r + 2);
      ctx.quadraticCurveTo(x + dx, y, x + dx * 0.6, y + r - 2);
      ctx.stroke();
    }
  }
  if (crop.name === 'Cloudcarrot') {
    // Carrot top pokes out of the soil instead of a fruit: draw an orange tip.
    ctx.fillStyle = crop.color;
    ctx.beginPath();
    ctx.moveTo(x - 7, y - 2);
    ctx.lineTo(x + 7, y - 2);
    ctx.lineTo(x, y + 12);
    ctx.closePath();
    ctx.fill();
  }
  if (crop.name === 'Moonberry') {
    ctx.fillStyle = crop.color;
    for (const [dx, dy] of [[-7, 3], [7, 2], [0, -6]]) {
      ctx.beginPath();
      ctx.arc(x + dx, y + dy, 4.5, 0, Math.PI * 2);
      ctx.fill();
    }
  }
}

function drawWeedTuft(ctx, x, y) {
  ctx.strokeStyle = '#2f9e44';
  ctx.lineWidth = 2.5;
  ctx.lineCap = 'round';
  for (const [dx, h] of [[-6, 14], [0, 18], [6, 13]]) {
    ctx.beginPath();
    ctx.moveTo(x + dx, y);
    ctx.quadraticCurveTo(x + dx + 3, y - h * 0.6, x + dx + 5, y - h);
    ctx.stroke();
  }
}

function drawPests(ctx, x, y, t) {
  const bob = Math.sin(t * 5 + x) * 1.5;
  ctx.fillStyle = '#343a40';
  for (const [dx, dy] of [[-4, 0], [4, -3]]) {
    ctx.beginPath();
    ctx.arc(x + dx, y + dy + bob, 2.6, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.strokeStyle = '#343a40';
  ctx.lineWidth = 1;
  for (const dx of [-4, 4]) {
    ctx.beginPath();
    ctx.moveTo(x + dx - 2, y - 4 + bob);
    ctx.lineTo(x + dx + 2, y - 4 + bob);
    ctx.stroke();
  }
}

// A small decorative flower for the garden borders.
export function drawWildflower(ctx, x, y, color, t) {
  const sway = Math.sin(t * 1.2 + x) * 1.5;
  ctx.strokeStyle = '#2b8a3e';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(x, y);
  ctx.lineTo(x + sway, y - 10);
  ctx.stroke();
  ctx.fillStyle = color;
  for (let i = 0; i < 5; i++) {
    const a = (i / 5) * Math.PI * 2;
    ctx.beginPath();
    ctx.arc(x + sway + Math.cos(a) * 4, y - 12 + Math.sin(a) * 4, 3, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.fillStyle = '#fff';
  ctx.beginPath();
  ctx.arc(x + sway, y - 12, 2.2, 0, Math.PI * 2);
  ctx.fill();
}
