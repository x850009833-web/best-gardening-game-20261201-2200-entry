/* crops.js — every crop the garden can grow, and the four seasons.
   Each crop has its own growth time, price and favourite season:
   in-season crops grow 50% faster and sell for 50% more, so the
   player must choose between planting now and waiting for the season. */
'use strict';

const SEASONS = [
  { id: 0, name: '春季', en: 'Spring', color: '#7fb069', leaf: '#8fce6e', sky: '#bfe3ee' },
  { id: 1, name: '夏季', en: 'Summer', color: '#e9a13b', leaf: '#4e9b47', sky: '#a8d8f0' },
  { id: 2, name: '秋季', en: 'Autumn', color: '#c96f2e', leaf: '#d97b29', sky: '#f2d5a0' },
  { id: 3, name: '冬季', en: 'Winter', color: '#5b8fb9', leaf: '#7fa8c9', sky: '#dfe9f2' },
];
const DAYS_PER_SEASON = 7;
const TOTAL_DAYS = 28; // one full year
const GOAL_COINS = 500;

/* days: full days of watering needed to reach maturity (4 visible stages).
   seedPrice: what one seed costs. sellPrice: coins for one harvested crop. */
const CROPS = [
  { id: 'lettuce',    name: '生菜',   en: 'Lettuce',    season: 0, days: 2, seedPrice: 3,  sellPrice: 8,  sprout: '#7cc24a', leaf: '#4e9b2f', fruit: '#a8d94e' },
  { id: 'strawberry', name: '草莓',   en: 'Strawberry', season: 0, days: 3, seedPrice: 6,  sellPrice: 16, sprout: '#6db33f', leaf: '#3e8e2a', fruit: '#e5484d' },
  { id: 'tomato',     name: '番茄',   en: 'Tomato',     season: 1, days: 4, seedPrice: 8,  sellPrice: 22, sprout: '#69b03e', leaf: '#2f7d24', fruit: '#e23b2e' },
  { id: 'corn',       name: '玉米',   en: 'Corn',       season: 1, days: 5, seedPrice: 10, sellPrice: 28, sprout: '#79bd45', leaf: '#3f8f2f', fruit: '#f2c230' },
  { id: 'pumpkin',    name: '南瓜',   en: 'Pumpkin',    season: 2, days: 5, seedPrice: 12, sellPrice: 34, sprout: '#6aa843', leaf: '#4a7d2c', fruit: '#e8862a' },
  { id: 'carrot',     name: '胡萝卜', en: 'Carrot',     season: 2, days: 3, seedPrice: 5,  sellPrice: 13, sprout: '#7cc24a', leaf: '#3e8e2a', fruit: '#ef7d1a' },
  { id: 'kale',       name: '羽衣甘蓝', en: 'Kale',     season: 3, days: 4, seedPrice: 7,  sellPrice: 20, sprout: '#5da85a', leaf: '#2e6b4f', fruit: '#7fc97f' },
];

function cropById(id) {
  for (const c of CROPS) if (c.id === id) return c;
  return null;
}
function seasonOfDay(day) { // day is 1-based
  return Math.min(3, Math.floor((day - 1) / DAYS_PER_SEASON));
}
function seasonName(day) { return SEASONS[seasonOfDay(day)].name; }
function isInSeason(crop, day) { return crop.season === seasonOfDay(day); }
/* Growth gained by one watered day: a full day of growth is 1 / days. */
function dailyGrowth(crop, day) {
  let g = 1 / crop.days;
  if (isInSeason(crop, day)) g *= 1.5;
  return g;
}
function sellValue(crop, day) {
  return isInSeason(crop, day) ? Math.round(crop.sellPrice * 1.5) : crop.sellPrice;
}
function seasonBonusCrops(seasonId) {
  return CROPS.filter(c => c.season === seasonId).map(c => c.name).join('、');
}
