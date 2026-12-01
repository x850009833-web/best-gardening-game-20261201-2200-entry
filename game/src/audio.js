/* audio.js — tiny synthesized sounds, no audio files needed.
   Every garden action answers at once with its own little blip. */
'use strict';

const Sound = {
  ctx: null,
  enabled: true,

  ensure() {
    if (!this.ctx) {
      try {
        const AC = window.AudioContext || window.webkitAudioContext;
        this.ctx = new AC();
      } catch (e) { this.enabled = false; }
    }
    if (this.ctx && this.ctx.state === 'suspended') this.ctx.resume();
    return this.ctx;
  },

  /* freq in Hz, dur in seconds, type: oscillator shape, slide: end freq. */
  tone(freq, dur, type, slide, volume) {
    if (!this.enabled) return;
    const ctx = this.ensure();
    if (!ctx) return;
    const t = ctx.currentTime;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = type || 'sine';
    osc.frequency.setValueAtTime(freq, t);
    if (slide) osc.frequency.exponentialRampToValueAtTime(Math.max(30, slide), t + dur);
    gain.gain.setValueAtTime(volume || 0.12, t);
    gain.gain.exponentialRampToValueAtTime(0.001, t + dur);
    osc.connect(gain).connect(ctx.destination);
    osc.start(t);
    osc.stop(t + dur + 0.02);
  },

  plant()   { this.tone(320, 0.12, 'triangle', 520); },
  water()   { this.tone(900, 0.18, 'sine', 420); this.tone(1200, 0.1, 'sine', 700, 0.05); },
  harvest() { this.tone(523, 0.1, 'triangle'); setTimeout(() => this.tone(784, 0.14, 'triangle'), 70); },
  coin()    { this.tone(988, 0.09, 'square', null, 0.05); setTimeout(() => this.tone(1319, 0.16, 'square', null, 0.05), 80); },
  till()    { this.tone(180, 0.09, 'sawtooth', 120, 0.06); },
  error()   { this.tone(160, 0.16, 'square', 110, 0.06); },
  dayEnd()  { this.tone(392, 0.16, 'triangle'); setTimeout(() => this.tone(330, 0.2, 'triangle'), 120); },
  rain()    { this.tone(1400, 0.25, 'sine', 900, 0.04); },
};
