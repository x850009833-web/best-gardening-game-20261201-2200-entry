/* main.js — boot the garden and run the animation loop.
   The game is fully offline: no network request is ever made. */
'use strict';

function boot() {
  demoFromQuery();
  syncUI();
  log('🌱 欢迎来到四季菜园！目标：28 天内赚到 500 金币。');
  if (!/demo=/.test(window.location.search || '')) {
    log('先用锄头翻地，再播种、浇水，等作物成熟后收获卖钱。');
  }
  let last = 0;
  function frame(t) {
    render(t);
    requestAnimationFrame(frame);
  }
  requestAnimationFrame(frame);
}

if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', boot);
} else {
  boot();
}
