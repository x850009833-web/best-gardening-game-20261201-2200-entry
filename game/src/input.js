/* input.js — mouse clicks on the beds, keyboard shortcuts, and the
   sidebar UI (tools, seed shop, harvest basket, season calendar). */
'use strict';

function plotIndexAt(mx, my) {
  const rect = canvas.getBoundingClientRect();
  const x = (mx - rect.left) * (canvas.width / rect.width);
  const y = (my - rect.top) * (canvas.height / rect.height);
  for (let i = 0; i < G.plots.length; i++) {
    const r = plotRect(i);
    if (x >= r.x && x <= r.x + r.w && y >= r.y && y <= r.y + r.h) return i;
  }
  return -1;
}

canvas.addEventListener('click', (e) => {
  const i = plotIndexAt(e.clientX, e.clientY);
  if (i < 0) return;
  G.cursor = i;
  useToolOnPlot(i);
});

canvas.addEventListener('mousemove', (e) => {
  const i = plotIndexAt(e.clientX, e.clientY);
  if (i >= 0) G.cursor = i;
});

document.addEventListener('keydown', (e) => {
  if (!document.getElementById('dayModal').classList.contains('hidden')) {
    if (e.key === 'Enter' || e.key === ' ') hideModal();
    return;
  }
  const k = e.key.toLowerCase();
  if (k === 'arrowleft') { G.cursor = Math.max(0, G.cursor - 1); e.preventDefault(); }
  else if (k === 'arrowright') { G.cursor = Math.min(G.plots.length - 1, G.cursor + 1); e.preventDefault(); }
  else if (k === 'arrowup') { G.cursor = Math.max(0, G.cursor - COLS); e.preventDefault(); }
  else if (k === 'arrowdown') { G.cursor = Math.min(G.plots.length - 1, G.cursor + COLS); e.preventDefault(); }
  else if (k === ' ') { useToolOnPlot(G.cursor); e.preventDefault(); }
  else if (k === 'enter') { useToolOnPlot(G.cursor); }
  else if (k === 'e') { endDay(); }
  else if (k === 'r') { refillCan(); }
  else if (k === 's') { sellAll(); }
  else if (['1', '2', '3', '4'].includes(k)) {
    G.tool = TOOLS[parseInt(k, 10) - 1].id;
    Sound.plant();
    syncUI();
  }
});

function buildToolList() {
  const el = document.getElementById('toolList');
  el.innerHTML = '';
  for (const t of TOOLS) {
    const row = document.createElement('div');
    row.className = 'tool-row' + (G.tool === t.id ? ' selected' : '');
    row.innerHTML = '<span class="key">' + t.key + '</span><span class="name">' + t.icon + ' ' + t.name + '</span><span class="desc">' + t.desc + '</span>';
    row.addEventListener('click', () => { G.tool = t.id; Sound.plant(); syncUI(); });
    el.appendChild(row);
  }
}

function buildSeedList() {
  const el = document.getElementById('seedList');
  el.innerHTML = '';
  for (const crop of CROPS) {
    const have = G.seeds[crop.id] || 0;
    const row = document.createElement('div');
    row.className = 'seed-row' + (G.selectedSeed === crop.id ? ' selected' : '');
    row.innerHTML =
      '<span class="name">🌱 ' + crop.name + '</span>' +
      '<span class="desc">' + crop.days + '天成熟 · ' + SEASONS[crop.season].name + '当季</span>' +
      '<span class="count">× ' + have + '</span>' +
      '<button class="buy" ' + (G.coins < crop.seedPrice ? 'disabled' : '') + '>买 ' + crop.seedPrice + '🪙</button>';
    row.addEventListener('click', (e) => {
      if (e.target.classList.contains('buy')) return;
      G.selectedSeed = crop.id;
      G.tool = 'seed';
      syncUI();
    });
    row.querySelector('.buy').addEventListener('click', (e) => { e.stopPropagation(); buySeed(crop.id); });
    el.appendChild(row);
  }
}

function buildHarvestList() {
  const el = document.getElementById('harvestList');
  el.innerHTML = '';
  let any = false;
  for (const crop of CROPS) {
    const n = G.harvest[crop.id] || 0;
    if (!n) continue;
    any = true;
    const row = document.createElement('div');
    row.className = 'harvest-row';
    row.innerHTML = '<span class="name">' + crop.name + '</span><span class="count">× ' + n + '</span><span class="value">卖 ' + (sellValue(crop, G.day) * n) + '🪙</span>';
    el.appendChild(row);
  }
  if (!any) el.innerHTML = '<div class="harvest-row"><span class="desc">篮子还是空的——收获成熟的作物放进来。</span></div>';
}

function buildCalendar() {
  const grid = document.getElementById('calGrid');
  grid.innerHTML = '';
  for (let d = 1; d <= TOTAL_DAYS; d++) {
    const s = seasonOfDay(d);
    const cell = document.createElement('div');
    cell.className = 'cal-day ' + ['spring', 'summer', 'autumn', 'winter'][s] + (d === G.day ? ' today' : '') + (d < G.day ? ' done' : '');
    cell.innerHTML = '<span class="s">' + SEASONS[s].name + '</span>' + d;
    grid.appendChild(cell);
  }
  const s = SEASONS[seasonOfDay(G.day)];
  document.getElementById('seasonBonus').innerHTML =
    '🍂 现在是<b>' + s.name + '</b>：当季作物 <b>' + seasonBonusCrops(s.id) + '</b> 生长 +50%，售价 +50%。' +
    ' 下个季节是 <b>' + SEASONS[(s.id + 1) % 4].name + '</b>（' + seasonBonusCrops((s.id + 1) % 4) + '）。';
}

function syncUI() {
  document.getElementById('coins').textContent = G.coins;
  document.getElementById('goalPct').textContent = Math.min(100, Math.round((G.coins / GOAL_COINS) * 100)) + '%';
  document.getElementById('dayStat').textContent = '第 ' + G.day + ' 天 · ' + seasonName(G.day);
  document.getElementById('weatherStat').textContent = G.weather === 'rainy' ? '☔ 雨天（免浇水）' : '☀️ 晴天';
  document.getElementById('canFill').style.width = (G.canWater / CAN_MAX * 100) + '%';
  document.getElementById('canLabel').textContent = '水壶 ' + G.canWater + ' / ' + CAN_MAX;
  document.getElementById('statusLine').textContent =
    G.over ? '一年结束了。' :
    seasonOfDay(G.day) === 0 ? '春天适合种生菜和草莓——当季作物长得更快，卖得更贵。' :
    seasonOfDay(G.day) === 1 ? '夏天是番茄和玉米的季节，别忘了每天浇水。' :
    seasonOfDay(G.day) === 2 ? '秋天南瓜和胡萝卜正当季，雨水多，省点水壶的水。' :
    '冬天只有羽衣甘蓝耐寒，收完这茬就到年底了。';
  buildToolList();
  buildSeedList();
  buildHarvestList();
  buildCalendar();
}

function showModal(title, body) {
  document.getElementById('modalTitle').textContent = title;
  document.getElementById('modalBody').textContent = body;
  document.getElementById('dayModal').classList.remove('hidden');
}
function hideModal() {
  document.getElementById('dayModal').classList.add('hidden');
}

document.getElementById('endDayBtn').addEventListener('click', endDay);
document.getElementById('refillBtn').addEventListener('click', refillCan);
document.getElementById('sellBtn').addEventListener('click', sellAll);
document.getElementById('modalBtn').addEventListener('click', hideModal);
