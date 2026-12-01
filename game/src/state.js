/* state.js — the garden's state and rules: tools, soil moisture that
   carries between days, growth, harvest, the shop and the day cycle. */
'use strict';

const TOOLS = [
  { id: 'hoe',   key: '1', name: '锄头',   icon: '⛏️', desc: '翻松干土才能播种' },
  { id: 'seed',  key: '2', name: '播种',   icon: '🌰', desc: '把选中的种子种下去' },
  { id: 'can',   key: '3', name: '浇水壶', icon: '🚿', desc: '浇水让作物生长，土壤保湿两天' },
  { id: 'hand',  key: '4', name: '收获',   icon: '✋', desc: '摘下成熟的作物放进篮子' },
];

const COLS = 6, ROWS = 4;          // 24 plots in 4 raised beds
const CAN_MAX = 10;                // one full can waters 10 plots
const MOIST_DAYS = 2;              // watered soil stays moist this many days

function newPlot() {
  return { tilled: false, moisture: 0, crop: null };
}

function newGame() {
  const plots = [];
  for (let i = 0; i < COLS * ROWS; i++) plots.push(newPlot());
  return {
    day: 1,
    coins: 40,
    canWater: CAN_MAX,
    tool: 'can',
    selectedSeed: 'lettuce',
    seeds: { lettuce: 4, tomato: 2, carrot: 2 },
    harvest: {},
    plots,
    cursor: 0,
    weather: 'sunny',   // 'sunny' | 'rainy'
    over: false,
    won: false,
    log: [],
    floaters: [],       // {x, y, text, color, life}
    particles: [],      // {x, y, vx, vy, color, life}
    rainDrops: [],
    stats: { planted: 0, watered: 0, harvested: 0, earned: 0 },
  };
}

const G = newGame();

function log(msg) {
  G.log.unshift(msg);
  if (G.log.length > 6) G.log.length = 6;
  const ul = document.getElementById('log');
  if (ul) {
    ul.innerHTML = '';
    for (const m of G.log) {
      const li = document.createElement('li');
      li.textContent = m;
      ul.appendChild(li);
    }
  }
}

function plotAt(col, row) { return G.plots[row * COLS + col]; }
function cursorCol() { return G.cursor % COLS; }
function cursorRow() { return Math.floor(G.cursor / COLS); }

function toolById(id) {
  for (const t of TOOLS) if (t.id === id) return t;
  return TOOLS[0];
}

/* --- actions: each one answers at once with sound + particles + log --- */
function useToolOnPlot(index) {
  if (G.over) return;
  const p = G.plots[index];
  if (G.tool === 'hoe') {
    if (p.tilled) { Sound.error(); log('这块地已经翻松了。'); return; }
    if (p.crop) { Sound.error(); log('地里有作物，不能再翻。'); return; }
    p.tilled = true;
    Sound.till();
    burstPlot(index, '#8a6d3b', 8);
    log('翻松了一块土地，可以播种了。');
  } else if (G.tool === 'seed') {
    const crop = cropById(G.selectedSeed);
    if (!crop) return;
    if (!p.tilled) { Sound.error(); log('先用锄头翻松土地再播种。'); return; }
    if (p.crop) { Sound.error(); log('这里已经种了' + cropById(p.crop.id).name + '。'); return; }
    const have = G.seeds[crop.id] || 0;
    if (have <= 0) { Sound.error(); log(crop.name + '种子用完了，去种子店买一些吧。'); return; }
    G.seeds[crop.id] = have - 1;
    p.crop = { id: crop.id, growth: 0, stage: 0 };
    G.stats.planted++;
    Sound.plant();
    burstPlot(index, crop.sprout, 10);
    addFloater(index, '🌱 ' + crop.name + '种下', '#2e6b1e');
    log('种下了一颗' + crop.name + '种子' + (isInSeason(crop, G.day) ? '（当季，长得快！）' : '。'));
  } else if (G.tool === 'can') {
    if (!p.tilled) { Sound.error(); log('浇水要浇在翻好的地里。'); return; }
    if (G.canWater <= 0) { Sound.error(); log('水壶空了！按 R 去水井灌满。'); return; }
    if (p.moisture >= MOIST_DAYS) { Sound.error(); log('这块土已经够湿了。'); return; }
    G.canWater--;
    p.moisture = MOIST_DAYS;
    G.stats.watered++;
    Sound.water();
    burstPlot(index, '#4aa3df', 14);
    log(p.crop ? '给' + cropById(p.crop.id).name + '浇了水 💧' : '把土壤浇透了 💧');
  } else if (G.tool === 'hand') {
    if (!p.crop) { Sound.error(); log('这里没有作物可收。'); return; }
    const crop = cropById(p.crop.id);
    if (p.crop.stage < 3) {
      Sound.error();
      log(crop.name + '还没成熟（' + stageName(p.crop.stage) + '），再等一等。');
      return;
    }
    p.crop = null;
    p.tilled = true;
    G.harvest[crop.id] = (G.harvest[crop.id] || 0) + 1;
    G.stats.harvested++;
    Sound.harvest();
    burstPlot(index, crop.fruit, 16);
    addFloater(index, '+' + crop.name, '#b7791f');
    log('收获了一个' + crop.name + '，放进篮子了 🧺');
  }
  syncUI();
}

function stageName(stage) {
  return ['种子', '发芽', '生长', '成熟'][stage] || '';
}

function buySeed(cropId) {
  if (G.over) return;
  const crop = cropById(cropId);
  if (G.coins < crop.seedPrice) { Sound.error(); log('金币不够买' + crop.name + '种子（' + crop.seedPrice + ' 金币）。'); return; }
  G.coins -= crop.seedPrice;
  G.seeds[cropId] = (G.seeds[cropId] || 0) + 1;
  Sound.coin();
  log('买了 1 颗' + crop.name + '种子（-' + crop.seedPrice + ' 金币）。');
  syncUI();
}

function sellAll() {
  if (G.over) return;
  let total = 0, count = 0;
  for (const id of Object.keys(G.harvest)) {
    const n = G.harvest[id];
    if (!n) continue;
    const crop = cropById(id);
    const v = sellValue(crop, G.day) * n;
    total += v; count += n;
    G.harvest[id] = 0;
  }
  if (count === 0) { Sound.error(); log('篮子是空的，先去收获成熟的作物吧。'); return; }
  G.coins += total;
  G.stats.earned += total;
  Sound.coin();
  log('卖出 ' + count + ' 个收获，收入 ' + total + ' 金币 💰');
  syncUI();
}

function refillCan() {
  if (G.canWater >= CAN_MAX) { log('水壶已经是满的。'); return; }
  G.canWater = CAN_MAX;
  Sound.water();
  log('在水井把水壶灌满了 💧');
  syncUI();
}

/* --- the day cycle: water and soil carry between days --- */
function endDay() {
  if (G.over) return;
  let grew = 0, matured = 0;
  for (const p of G.plots) {
    if (p.crop) {
      if (p.moisture > 0) {
        const crop = cropById(p.crop.id);
        p.crop.growth += dailyGrowth(crop, G.day);
        grew++;
        const stage = Math.min(3, Math.floor(p.crop.growth * 4));
        if (stage > p.crop.stage) {
          p.crop.stage = stage;
          if (stage === 3) { matured++; addFloater(G.plots.indexOf(p), crop.name + '成熟了！', '#c0392b'); }
        }
      }
    }
    if (p.moisture > 0) p.moisture--;
  }
  // Next day's weather: 1 in 4 days it rains, and rain waters every bed.
  const rainy = Math.random() < 0.25;
  G.day++;
  if (rainy) {
    G.weather = 'rainy';
    for (const p of G.plots) if (p.tilled) p.moisture = MOIST_DAYS;
    Sound.rain();
    log('☔ 下雨了！所有翻好的土地都被浇透了。');
  } else {
    G.weather = 'sunny';
  }
  Sound.dayEnd();
  log('第 ' + (G.day - 1) + ' 天结束：' + grew + ' 株作物生长了' + (matured ? '，' + matured + ' 株成熟了！' : '。'));
  if (G.day > TOTAL_DAYS) {
    finishYear();
    return;
  }
  if (seasonOfDay(G.day) !== seasonOfDay(G.day - 1)) {
    const s = SEASONS[seasonOfDay(G.day)];
    log('🍂 季节变了：现在是' + s.name + '，' + seasonBonusCrops(s.id) + '长得更快、卖得更贵！');
  }
  syncUI();
}

function finishYear() {
  G.over = true;
  let basketValue = 0;
  for (const id of Object.keys(G.harvest)) basketValue += sellValue(cropById(id), TOTAL_DAYS) * (G.harvest[id] || 0);
  const total = G.coins + basketValue;
  G.won = total >= GOAL_COINS;
  showModal(
    G.won ? '🎉 丰收的一年！' : '🌱 一年结束了',
    '28 天过去了，四季轮转了一整圈。\n' +
    '金币：' + G.coins + ' ＋ 篮子价值 ' + basketValue + ' ＝ ' + total + ' / ' + GOAL_COINS + '\n' +
    '种下 ' + G.stats.planted + ' 株 · 浇水 ' + G.stats.watered + ' 次 · 收获 ' + G.stats.harvested + ' 个 · 卖出收入 ' + G.stats.earned + ' 金币\n' +
    (G.won ? '你达成了 500 金币的目标，菜园大丰收！' : '差一点就到 500 金币了——换个季节策略再来一年吧！')
  );
  syncUI();
}

/* --- little visual feedback helpers (positions computed by render.js) --- */
function burstPlot(index, color, n) {
  const pos = plotCenter(index);
  for (let i = 0; i < n; i++) {
    const a = Math.random() * Math.PI * 2;
    const sp = 1 + Math.random() * 2.2;
    G.particles.push({ x: pos.x, y: pos.y, vx: Math.cos(a) * sp, vy: Math.sin(a) * sp - 1, color, life: 26 + Math.random() * 10 });
  }
}
function addFloater(index, text, color) {
  const pos = plotCenter(index);
  G.floaters.push({ x: pos.x, y: pos.y - 30, text, color, life: 55 });
}
/* plotCenter is defined in render.js; fallback keeps state.js safe alone. */
function plotCenter(index) {
  if (typeof window.__plotCenter === 'function') return window.__plotCenter(index);
  return { x: 440, y: 300 };
}
