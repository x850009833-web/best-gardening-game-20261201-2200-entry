/* demo.js — deterministic garden states for the screenshots.
   ?demo=1..4 sets the day, the beds, the inventory and the watering
   can in hand, so each screenshot is a real render of the game code
   showing crops at several growth stages. Playing is unaffected:
   without the parameter the game starts fresh on day 1. */
'use strict';

function demoPlant(index, cropId, stage, moisture) {
  const p = G.plots[index];
  p.tilled = true;
  p.moisture = moisture === undefined ? 2 : moisture;
  p.crop = { id: cropId, growth: (stage + 0.5) / 4, stage };
}

function applyDemo(n) {
  // Start from a clean garden, then lay out a lively mixed bed.
  const fresh = newGame();
  for (const k of Object.keys(G)) G[k] = fresh[k];
  G.tool = 'can';
  G.cursor = 7;

  if (n === 1) {
    // Cover: spring day 3, beds at every stage, can in hand.
    G.day = 3;
    G.coins = 58;
    G.seeds = { lettuce: 5, strawberry: 3, tomato: 2, carrot: 1 };
    G.harvest = { lettuce: 2 };
    demoPlant(0, 'lettuce', 3, 2);
    demoPlant(1, 'lettuce', 2, 2);
    demoPlant(2, 'strawberry', 1, 1);
    demoPlant(3, 'strawberry', 0, 2);
    demoPlant(4, 'lettuce', 1, 0);
    demoPlant(5, 'strawberry', 2, 2);
    demoPlant(6, 'tomato', 0, 2);
    demoPlant(7, 'lettuce', 3, 1);
    demoPlant(8, 'strawberry', 3, 2);
    demoPlant(9, 'lettuce', 2, 2);
    demoPlant(10, 'tomato', 1, 2);
    demoPlant(11, 'strawberry', 1, 0);
    G.plots[12].tilled = true; G.plots[12].moisture = 2;
    G.plots[13].tilled = true;
    demoPlant(14, 'carrot', 1, 2);
    demoPlant(15, 'carrot', 2, 1);
    demoPlant(16, 'lettuce', 2, 2);
    demoPlant(17, 'strawberry', 1, 2);
    demoPlant(18, 'lettuce', 0, 1);
    demoPlant(19, 'strawberry', 3, 2);
    demoPlant(20, 'lettuce', 1, 2);
    demoPlant(21, 'strawberry', 2, 0);
    demoPlant(22, 'carrot', 2, 2);
    demoPlant(23, 'lettuce', 3, 1);
    G.weather = 'sunny';
    log('春天第 3 天：生菜和草莓正在发芽，浇水壶在手里。');
  } else if (n === 2) {
    // Summer day 10: tomatoes and corn heavy and ripe.
    G.day = 10;
    G.coins = 173;
    G.seeds = { tomato: 4, corn: 3, lettuce: 2, pumpkin: 1 };
    G.harvest = { lettuce: 3, strawberry: 4, tomato: 2 };
    demoPlant(0, 'tomato', 3, 2);
    demoPlant(1, 'corn', 3, 2);
    demoPlant(2, 'tomato', 2, 2);
    demoPlant(3, 'corn', 2, 1);
    demoPlant(4, 'tomato', 3, 1);
    demoPlant(5, 'corn', 1, 2);
    demoPlant(6, 'lettuce', 3, 2);
    demoPlant(7, 'tomato', 1, 2);
    demoPlant(8, 'corn', 3, 0);
    demoPlant(9, 'strawberry', 2, 2);
    demoPlant(10, 'tomato', 3, 2);
    demoPlant(11, 'corn', 2, 2);
    G.plots[12].tilled = true; G.plots[12].moisture = 2;
    demoPlant(13, 'tomato', 0, 2);
    demoPlant(14, 'corn', 0, 1);
    demoPlant(15, 'lettuce', 1, 2);
    demoPlant(16, 'tomato', 2, 2);
    demoPlant(17, 'corn', 1, 2);
    demoPlant(18, 'tomato', 3, 1);
    demoPlant(19, 'corn', 2, 2);
    demoPlant(20, 'lettuce', 2, 0);
    demoPlant(21, 'strawberry', 3, 2);
    demoPlant(22, 'tomato', 1, 2);
    demoPlant(23, 'corn', 0, 2);
    G.weather = 'sunny';
    log('夏天第 10 天：番茄和玉米大丰收，篮子都快装满了！');
  } else if (n === 3) {
    // Autumn day 17: pumpkins ripening, carrots sprouting, rain coming.
    G.day = 17;
    G.coins = 268;
    G.seeds = { pumpkin: 3, carrot: 4, kale: 2, corn: 1 };
    G.harvest = { tomato: 5, corn: 3, lettuce: 2 };
    demoPlant(0, 'pumpkin', 3, 2);
    demoPlant(1, 'carrot', 2, 2);
    demoPlant(2, 'pumpkin', 2, 1);
    demoPlant(3, 'carrot', 3, 2);
    demoPlant(4, 'pumpkin', 1, 2);
    demoPlant(5, 'carrot', 0, 2);
    demoPlant(6, 'pumpkin', 3, 0);
    demoPlant(7, 'carrot', 1, 2);
    demoPlant(8, 'pumpkin', 2, 2);
    demoPlant(9, 'carrot', 3, 1);
    demoPlant(10, 'pumpkin', 0, 2);
    demoPlant(11, 'carrot', 2, 0);
    G.plots[12].tilled = true;
    demoPlant(13, 'kale', 1, 2);
    demoPlant(14, 'pumpkin', 1, 1);
    demoPlant(15, 'carrot', 0, 2);
    demoPlant(16, 'pumpkin', 2, 2);
    demoPlant(17, 'carrot', 3, 2);
    demoPlant(18, 'pumpkin', 1, 1);
    demoPlant(19, 'carrot', 2, 2);
    demoPlant(20, 'kale', 0, 2);
    demoPlant(21, 'pumpkin', 3, 0);
    demoPlant(22, 'carrot', 1, 2);
    demoPlant(23, 'kale', 2, 2);
    G.weather = 'rainy';
    log('秋天第 17 天：南瓜快熟了，雨水替你浇了地。');
  } else {
    // Winter day 24: kale and carrots under a light snow, year nearly done.
    G.day = 24;
    G.coins = 421;
    G.seeds = { kale: 4, carrot: 3, lettuce: 1 };
    G.harvest = { pumpkin: 4, carrot: 6, tomato: 2, corn: 2 };
    demoPlant(0, 'kale', 3, 2);
    demoPlant(1, 'carrot', 3, 2);
    demoPlant(2, 'kale', 2, 1);
    demoPlant(3, 'carrot', 2, 2);
    demoPlant(4, 'kale', 1, 2);
    demoPlant(5, 'carrot', 1, 0);
    demoPlant(6, 'kale', 3, 1);
    demoPlant(7, 'carrot', 0, 2);
    demoPlant(8, 'kale', 2, 2);
    demoPlant(9, 'carrot', 3, 2);
    demoPlant(10, 'kale', 0, 2);
    demoPlant(11, 'carrot', 1, 2);
    G.plots[12].tilled = true; G.plots[12].moisture = 2;
    demoPlant(13, 'kale', 1, 1);
    demoPlant(14, 'carrot', 2, 2);
    demoPlant(15, 'kale', 3, 2);
    demoPlant(16, 'kale', 2, 2);
    demoPlant(17, 'carrot', 3, 1);
    demoPlant(18, 'kale', 1, 2);
    demoPlant(19, 'carrot', 2, 2);
    demoPlant(20, 'kale', 3, 0);
    demoPlant(21, 'carrot', 0, 2);
    demoPlant(22, 'kale', 2, 1);
    demoPlant(23, 'carrot', 3, 2);
    G.weather = 'sunny';
    log('冬天第 24 天：羽衣甘蓝顶着寒霜，离 500 金币目标不远了！');
  }
  G.canWater = 7;
  syncUI();
}

function demoFromQuery() {
  const m = /[?&]demo=([1-4])/.exec(window.location.search || '');
  if (m) applyDemo(parseInt(m[1], 10));
}
