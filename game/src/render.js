/* render.js — draws the garden: sky, four raised beds, soil states,
   and every crop at its four growth stages, each recognisable by shape.
   Also draws the watering can in the gardener's hand, rain, particles
   and floating feedback text. */
'use strict';

const canvas = document.getElementById('garden');
const ctx = canvas.getContext('2d');

const BED = { x: 40, y: 30, w: 800, h: 540, gap: 14, rows: ROWS, cols: COLS };
BED.cellW = (BED.w - (COLS - 1) * 8) / COLS;
BED.cellH = (BED.h - (ROWS - 1) * BED.gap) / ROWS;

function plotRect(index) {
  const col = index % COLS, row = Math.floor(index / COLS);
  return {
    x: BED.x + col * (BED.cellW + 8),
    y: BED.y + row * (BED.cellH + BED.gap),
    w: BED.cellW, h: BED.cellH,
  };
}
function plotCenter(index) {
  const r = plotRect(index);
  return { x: r.x + r.w / 2, y: r.y + r.h / 2 };
}
window.__plotCenter = plotCenter;

function roundRect(x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

function drawSky() {
  const season = SEASONS[seasonOfDay(G.day)];
  const grad = ctx.createLinearGradient(0, 0, 0, canvas.height);
  grad.addColorStop(0, season.sky);
  grad.addColorStop(0.55, '#cfe8b0');
  grad.addColorStop(1, '#a8c686');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, canvas.width, canvas.height);
  // soft sun
  ctx.fillStyle = 'rgba(255, 244, 180, 0.9)';
  ctx.beginPath(); ctx.arc(790, 62, 34, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = 'rgba(255, 244, 180, 0.35)';
  ctx.beginPath(); ctx.arc(790, 62, 52, 0, Math.PI * 2); ctx.fill();
  // distant hedge
  ctx.fillStyle = season.leaf;
  ctx.fillRect(0, BED.y - 26, canvas.width, 26);
  ctx.fillStyle = 'rgba(255,255,255,0.25)';
  for (let i = 0; i < 5; i++) {
    ctx.beginPath(); ctx.arc(90 + i * 170, 14, 26, 0, Math.PI * 2); ctx.fill();
  }
}

/* One crop drawn by hand: seed dots, sprout, leafy bush, then the
   mature plant with its own fruit shape and colour. */
function drawCrop(crop, x, y, stage, t) {
  const sway = Math.sin(t / 500 + x) * 2;
  ctx.save();
  ctx.translate(x + sway, y);
  if (stage === 0) {
    ctx.fillStyle = '#5d4037';
    ctx.beginPath(); ctx.arc(-8, 6, 4, 0, Math.PI * 2); ctx.fill();
    ctx.beginPath(); ctx.arc(8, 8, 4, 0, Math.PI * 2); ctx.fill();
    ctx.beginPath(); ctx.arc(0, 12, 4, 0, Math.PI * 2); ctx.fill();
  } else if (stage === 1) {
    ctx.strokeStyle = crop.leaf; ctx.lineWidth = 4; ctx.lineCap = 'round';
    ctx.beginPath(); ctx.moveTo(0, 14); ctx.quadraticCurveTo(-3, 0, -10, -8); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(0, 14); ctx.quadraticCurveTo(3, 0, 11, -7); ctx.stroke();
    ctx.fillStyle = crop.sprout;
    ctx.beginPath(); ctx.ellipse(-11, -9, 7, 4, -0.6, 0, Math.PI * 2); ctx.fill();
    ctx.beginPath(); ctx.ellipse(12, -8, 7, 4, 0.6, 0, Math.PI * 2); ctx.fill();
  } else if (stage === 2) {
    ctx.strokeStyle = crop.leaf; ctx.lineWidth = 5; ctx.lineCap = 'round';
    ctx.beginPath(); ctx.moveTo(0, 16); ctx.quadraticCurveTo(0, -4, 0, -14); ctx.stroke();
    ctx.fillStyle = crop.leaf;
    for (const [lx, ly, r, a] of [[-16, -4, 12, -0.5], [15, -6, 12, 0.5], [-8, -18, 11, -0.2], [9, -19, 11, 0.2]]) {
      ctx.beginPath(); ctx.ellipse(lx, ly, r, r * 0.55, a, 0, Math.PI * 2); ctx.fill();
    }
  } else {
    // mature: bushy leaves plus the crop's own fruit
    ctx.strokeStyle = crop.leaf; ctx.lineWidth = 6; ctx.lineCap = 'round';
    ctx.beginPath(); ctx.moveTo(0, 18); ctx.quadraticCurveTo(0, -6, 0, -18); ctx.stroke();
    ctx.fillStyle = crop.leaf;
    for (const [lx, ly, r, a] of [[-20, 0, 14, -0.5], [19, -2, 14, 0.5], [-11, -22, 13, -0.2], [12, -23, 13, 0.2], [0, -8, 15, 0]]) {
      ctx.beginPath(); ctx.ellipse(lx, ly, r, r * 0.55, a, 0, Math.PI * 2); ctx.fill();
    }
    ctx.fillStyle = crop.fruit;
    if (crop.id === 'corn') {
      ctx.fillStyle = '#f2c230';
      roundRect(-8, -34, 16, 26, 7); ctx.fill();
      ctx.strokeStyle = '#d9a514'; ctx.lineWidth = 1.5;
      for (let i = -1; i <= 1; i++) { ctx.beginPath(); ctx.moveTo(i * 5, -32); ctx.lineTo(i * 5, -10); ctx.stroke(); }
    } else if (crop.id === 'carrot') {
      ctx.fillStyle = '#ef7d1a';
      ctx.beginPath(); ctx.moveTo(-7, -26); ctx.lineTo(7, -26); ctx.lineTo(0, -6); ctx.closePath(); ctx.fill();
    } else if (crop.id === 'pumpkin') {
      ctx.beginPath(); ctx.ellipse(0, -16, 20, 15, 0, 0, Math.PI * 2); ctx.fill();
      ctx.strokeStyle = '#c96f2e'; ctx.lineWidth = 2;
      ctx.beginPath(); ctx.ellipse(0, -16, 11, 15, 0, 0, Math.PI * 2); ctx.stroke();
    } else {
      // round fruits: lettuce head, strawberry, tomato, kale rosette
      const spots = crop.id === 'lettuce' ? [[-9, -14, 8], [9, -16, 8], [0, -24, 9]]
        : crop.id === 'kale' ? [[-10, -14, 9], [10, -15, 9], [0, -25, 10]]
        : [[-11, -12, 7], [10, -16, 7], [0, -24, 8]];
      for (const [fx, fy, fr] of spots) { ctx.beginPath(); ctx.arc(fx, fy, fr, 0, Math.PI * 2); ctx.fill(); }
      if (crop.id === 'strawberry') {
        ctx.fillStyle = '#2f7d24';
        for (const [fx, fy] of [[-11, -19], [10, -23], [0, -31]]) {
          ctx.beginPath(); ctx.moveTo(fx, fy); ctx.lineTo(fx - 4, fy - 5); ctx.lineTo(fx + 4, fy - 5); ctx.closePath(); ctx.fill();
        }
      }
    }
  }
  ctx.restore();
}

function drawPlot(index, t) {
  const p = G.plots[index];
  const r = plotRect(index);
  // wooden bed frame
  ctx.fillStyle = '#8a6d3b';
  roundRect(r.x - 4, r.y - 4, r.w + 8, r.h + 8, 10); ctx.fill();
  // soil: dry pale, tilled dark, moist darker with sheen
  ctx.fillStyle = !p.tilled ? '#9db380' : p.moisture > 0 ? '#5d4030' : '#7a5a3c';
  roundRect(r.x, r.y, r.w, r.h, 8); ctx.fill();
  if (p.tilled) {
    ctx.strokeStyle = 'rgba(0,0,0,0.18)'; ctx.lineWidth = 2;
    for (let i = 1; i <= 3; i++) {
      ctx.beginPath(); ctx.moveTo(r.x + 8, r.y + (r.h / 4) * i); ctx.lineTo(r.x + r.w - 8, r.y + (r.h / 4) * i); ctx.stroke();
    }
    if (p.moisture > 0) {
      ctx.fillStyle = 'rgba(120,180,255,0.20)';
      roundRect(r.x + 4, r.y + 4, r.w - 8, r.h - 8, 6); ctx.fill();
      ctx.fillStyle = '#bfe3ff';
      ctx.font = 'bold 15px sans-serif'; ctx.textAlign = 'left';
      ctx.fillText('💧', r.x + 6, r.y + 20);
    }
  } else {
    // untilled grass tufts
    ctx.strokeStyle = '#7ba05b'; ctx.lineWidth = 2.5; ctx.lineCap = 'round';
    for (const [gx, gy] of [[r.w * 0.25, r.h * 0.4], [r.w * 0.6, r.h * 0.65], [r.w * 0.8, r.h * 0.3]]) {
      ctx.beginPath(); ctx.moveTo(r.x + gx, r.y + gy); ctx.lineTo(r.x + gx - 5, r.y + gy - 12); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(r.x + gx, r.y + gy); ctx.lineTo(r.x + gx + 5, r.y + gy - 12); ctx.stroke();
    }
  }
  if (p.crop) {
    const crop = cropById(p.crop.id);
    drawCrop(crop, r.x + r.w / 2, r.y + r.h - 26, p.crop.stage, t);
    if (p.crop.stage === 3) {
      ctx.fillStyle = '#c0392b';
      ctx.font = 'bold 12px sans-serif'; ctx.textAlign = 'center';
      ctx.fillText('成熟！', r.x + r.w / 2, r.y + 16);
    } else {
      ctx.fillStyle = 'rgba(255,255,255,0.85)';
      ctx.font = '11px sans-serif'; ctx.textAlign = 'center';
      ctx.fillText(crop.name + ' · ' + stageName(p.crop.stage), r.x + r.w / 2, r.y + 15);
    }
  }
  // cursor highlight
  if (index === G.cursor) {
    ctx.strokeStyle = '#fff';
    ctx.lineWidth = 3;
    roundRect(r.x - 2, r.y - 2, r.w + 4, r.h + 4, 10); ctx.stroke();
    ctx.strokeStyle = '#c0392b';
    ctx.lineWidth = 2;
    roundRect(r.x - 6, r.y - 6, r.w + 12, r.h + 12, 12); ctx.stroke();
  }
}

/* The watering can in the gardener's hand, drawn at the cursor. */
function drawWateringCan(t) {
  if (G.tool !== 'can') return;
  const r = plotRect(G.cursor);
  // Tucked into the plot's top-right corner so the plant stays visible.
  const x = r.x + r.w - 42, y = r.y + 30;
  const bob = Math.sin(t / 300) * 2;
  ctx.save();
  ctx.translate(x, y + bob);
  ctx.rotate(-0.15);
  // spout
  ctx.strokeStyle = '#7d8a99'; ctx.lineWidth = 7; ctx.lineCap = 'round';
  ctx.beginPath(); ctx.moveTo(-16, -8); ctx.lineTo(-44, -26); ctx.stroke();
  ctx.fillStyle = '#7d8a99';
  ctx.beginPath(); ctx.arc(-46, -27, 6, 0, Math.PI * 2); ctx.fill();
  // body
  ctx.fillStyle = '#5b8fb9';
  roundRect(-22, -18, 46, 34, 9); ctx.fill();
  ctx.fillStyle = '#4a7ba6';
  roundRect(-22, 8, 46, 8, 4); ctx.fill();
  // handle
  ctx.strokeStyle = '#7d8a99'; ctx.lineWidth = 5;
  ctx.beginPath(); ctx.arc(28, -1, 12, -Math.PI / 2, Math.PI / 2); ctx.stroke();
  // water drops from the spout
  ctx.fillStyle = '#4aa3df';
  for (let i = 0; i < 3; i++) {
    const dy = ((t / 14 + i * 16) % 48);
    ctx.beginPath(); ctx.arc(-48 - i * 3, -22 + dy, 3.2, 0, Math.PI * 2); ctx.fill();
  }
  ctx.restore();
  // Label on a light pill at the plot's foot, readable over dark soil.
  const label = '🚿 浇水壶在手 · 水 ' + G.canWater + '/' + CAN_MAX;
  ctx.font = 'bold 13px sans-serif';
  const w = ctx.measureText(label).width + 18;
  ctx.fillStyle = 'rgba(255,248,230,0.95)';
  roundRect(r.x + (r.w - w) / 2, r.y + r.h - 26, w, 20, 10); ctx.fill();
  ctx.fillStyle = '#14486b'; ctx.textAlign = 'center';
  ctx.fillText(label, r.x + r.w / 2, r.y + r.h - 12);
}

function drawRain(t) {
  if (G.weather !== 'rainy') return;
  ctx.strokeStyle = 'rgba(120,160,220,0.55)'; ctx.lineWidth = 2;
  for (let i = 0; i < 40; i++) {
    const x = (i * 97 + 40) % canvas.width;
    const y = (t / 9 + i * 53) % canvas.height;
    ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x - 6, y + 16); ctx.stroke();
  }
}

function drawWinterSnow(t) {
  if (seasonOfDay(G.day) !== 3) return;
  ctx.fillStyle = 'rgba(255,255,255,0.75)';
  for (let i = 0; i < 26; i++) {
    const x = (i * 131 + 60) % canvas.width;
    const y = (t / 28 + i * 41) % canvas.height;
    ctx.beginPath(); ctx.arc(x, y, 2.4, 0, Math.PI * 2); ctx.fill();
  }
}

function drawParticles(dt) {
  for (let i = G.particles.length - 1; i >= 0; i--) {
    const pt = G.particles[i];
    pt.x += pt.vx; pt.y += pt.vy; pt.vy += 0.12; pt.life -= 1;
    if (pt.life <= 0) { G.particles.splice(i, 1); continue; }
    ctx.globalAlpha = Math.min(1, pt.life / 20);
    ctx.fillStyle = pt.color;
    ctx.beginPath(); ctx.arc(pt.x, pt.y, 3.4, 0, Math.PI * 2); ctx.fill();
  }
  ctx.globalAlpha = 1;
}

function drawFloaters() {
  ctx.textAlign = 'center';
  for (let i = G.floaters.length - 1; i >= 0; i--) {
    const f = G.floaters[i];
    f.y -= 0.7; f.life -= 1;
    if (f.life <= 0) { G.floaters.splice(i, 1); continue; }
    ctx.globalAlpha = Math.min(1, f.life / 25);
    ctx.font = 'bold 15px sans-serif';
    ctx.fillStyle = f.color;
    ctx.fillText(f.text, f.x, f.y);
  }
  ctx.globalAlpha = 1;
}

function render(t) {
  ctx.clearRect(0, 0, canvas.width, canvas.height);
  drawSky();
  for (let i = 0; i < G.plots.length; i++) drawPlot(i, t);
  drawWateringCan(t);
  drawParticles();
  drawFloaters();
  drawRain(t);
  drawWinterSnow(t);
  // day banner
  ctx.fillStyle = 'rgba(255,248,230,0.92)';
  roundRect(14, canvas.height - 44, 300, 32, 8); ctx.fill();
  ctx.fillStyle = '#3d2f1d';
  ctx.font = 'bold 15px sans-serif'; ctx.textAlign = 'left';
  const s = SEASONS[seasonOfDay(G.day)];
  ctx.fillText('第 ' + G.day + ' / ' + TOTAL_DAYS + ' 天 · ' + s.name + (G.weather === 'rainy' ? ' · ☔ 雨天' : ' · ☀️ 晴天'), 26, canvas.height - 23);
}
