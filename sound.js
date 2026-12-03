/* 우리의 작은 집 — 소리: 크리스마스 배경음악(오르골), 노래방 디스코, 효과음.
   모두 브라우저에서 바로 합성해요. 캐럴은 저작권이 끝난 옛 노래들이고, 디스코는 이 집만의 반주예요. */
(function () {
  let ctx = null, master = null, bgmBus = null, sfxBus = null, timer = 0;
  let enabled = true, wantMode = 'xmas', curMode = null, started = false;
  try { enabled = localStorage.getItem('ourhome.bgm') !== 'off'; } catch (e) { }
  const mtof = m => 440 * Math.pow(2, (m - 69) / 12);

  /* 캐럴 (C장조로 옮김, [음, 박]) — 징글벨(1857), 위 위시 유 어 메리 크리스마스(영국 민요), 덱 더 홀스(웨일스 민요), 고요한 밤(1818) */
  const C4 = 60, D4 = 62, E4 = 64, F4 = 65, G4 = 67, A4 = 69, B4 = 71, C5 = 72, D5 = 74, E5 = 76, F5 = 77, G5 = 79, A3 = 57, B3 = 59;
  const SONGS = [
    { bpm: 132, bells: true, notes: [
      [E5, 1], [E5, 1], [E5, 2], [E5, 1], [E5, 1], [E5, 2], [E5, 1], [G5, 1], [C5, 1.5], [D5, 0.5], [E5, 4],
      [F5, 1], [F5, 1], [F5, 1.5], [F5, 0.5], [F5, 1], [E5, 1], [E5, 1], [E5, 0.5], [E5, 0.5], [E5, 1], [D5, 1], [D5, 1], [E5, 1], [D5, 2], [G5, 2],
      [E5, 1], [E5, 1], [E5, 2], [E5, 1], [E5, 1], [E5, 2], [E5, 1], [G5, 1], [C5, 1.5], [D5, 0.5], [E5, 4],
      [F5, 1], [F5, 1], [F5, 1.5], [F5, 0.5], [F5, 1], [E5, 1], [E5, 1], [E5, 0.5], [E5, 0.5], [G5, 1], [G5, 1], [F5, 1], [D5, 1], [C5, 4], [0, 2]] },
    { bpm: 120, notes: [
      [G4, 1], [C5, 1], [C5, 0.5], [D5, 0.5], [C5, 0.5], [B4, 0.5], [A4, 1], [A4, 1], [A4, 1], [D5, 1], [D5, 0.5], [E5, 0.5], [D5, 0.5], [C5, 0.5], [B4, 1], [G4, 1],
      [G4, 1], [E5, 1], [E5, 0.5], [F5, 0.5], [E5, 0.5], [D5, 0.5], [C5, 1], [A4, 1], [G4, 0.5], [G4, 0.5], [A4, 1], [D5, 1], [B4, 1], [C5, 3], [0, 2]] },
    { bpm: 116, notes: [
      [G5, 1.5], [F5, 0.5], [E5, 1], [D5, 1], [C5, 1], [D5, 1], [E5, 1], [C5, 1], [D5, 0.5], [E5, 0.5], [F5, 0.5], [D5, 0.5], [E5, 1.5], [D5, 0.5], [C5, 1], [B4, 1], [C5, 2],
      [G5, 1.5], [F5, 0.5], [E5, 1], [D5, 1], [C5, 1], [D5, 1], [E5, 1], [C5, 1], [A4 + 12, 0.5], [A4 + 12, 0.5], [A4 + 12, 0.5], [A4 + 12, 0.5], [G5, 1.5], [F5, 0.5], [E5, 1], [D5, 1], [C5, 2], [0, 2]] },
    { bpm: 84, notes: [
      [G4, 1.5], [A4, 0.5], [G4, 1], [E4, 3], [G4, 1.5], [A4, 0.5], [G4, 1], [E4, 3], [D5, 2], [D5, 1], [B4, 3], [C5, 2], [C5, 1], [G4, 3],
      [A4, 2], [A4, 1], [C5, 1.5], [B4, 0.5], [A4, 1], [G4, 1.5], [A4, 0.5], [G4, 1], [E4, 3], [A4, 2], [A4, 1], [C5, 1.5], [B4, 0.5], [A4, 1], [G4, 1.5], [A4, 0.5], [G4, 1], [E4, 3],
      [D5, 2], [D5, 1], [F5, 1.5], [D5, 0.5], [B4, 1], [C5, 3], [E5, 3], [C5, 1], [G4, 1], [E4, 1], [G4, 1.5], [F4, 0.5], [D4, 1], [C4, 6], [0, 3]].map(([n, b]) => [n ? n + 12 : 0, b]) }
  ];
  const BASS = { 0: C4 - 24, 2: D4 - 24, 4: E4 - 24, 5: F4 - 24, 7: G4 - 24, 9: A3 - 12, 11: B3 - 12 };

  function ensure() {
    if (ctx) return ctx;
    const AC = window.AudioContext || window.webkitAudioContext; if (!AC) return null;
    try { if (navigator.audioSession) navigator.audioSession.type = 'playback'; } catch (e) { }
    ctx = new AC(); master = ctx.createGain(); master.gain.value = 0.9; master.connect(ctx.destination);
    bgmBus = ctx.createGain(); bgmBus.gain.value = enabled ? 0.32 : 0; bgmBus.connect(master);
    sfxBus = ctx.createGain(); sfxBus.gain.value = 0.5; sfxBus.connect(master);
    return ctx;
  }
  let noiseBuf = null;
  function noise() { if (noiseBuf) return noiseBuf; const n = ctx.sampleRate; noiseBuf = ctx.createBuffer(1, n, n); const d = noiseBuf.getChannelData(0); for (let i = 0; i < n; i++) d[i] = Math.random() * 2 - 1; return noiseBuf; }
  function env(g, t, a, peak, dec) { g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(peak, t + a); g.gain.exponentialRampToValueAtTime(0.0001, t + a + dec); }
  /* 오르골 한 음 */
  function box(m, t, len, bus, vol) {
    const f = mtof(m), g = ctx.createGain(); env(g, t, 0.004, vol || 0.22, Math.max(0.5, len * 1.4)); g.connect(bus);
    [[1, 'sine', 1], [2, 'sine', 0.25], [4.01, 'sine', 0.08]].forEach(([k, ty, v]) => { const o = ctx.createOscillator(), gg = ctx.createGain(); o.type = ty; o.frequency.value = f * k; gg.gain.value = v; o.connect(gg); gg.connect(g); o.start(t); o.stop(t + len * 1.4 + 0.7); });
  }
  function pluckBass(m, t, len, bus, vol) { const o = ctx.createOscillator(), g = ctx.createGain(), lp = ctx.createBiquadFilter(); o.type = 'triangle'; o.frequency.value = mtof(m); lp.type = 'lowpass'; lp.frequency.value = 600; env(g, t, 0.01, vol || 0.18, len); o.connect(lp); lp.connect(g); g.connect(bus); o.start(t); o.stop(t + len + 0.3); }
  function hiss(t, len, freq, vol, bus, type) { const s = ctx.createBufferSource(), f = ctx.createBiquadFilter(), g = ctx.createGain(); s.buffer = noise(); f.type = type || 'highpass'; f.frequency.value = freq; env(g, t, 0.002, vol, len); s.connect(f); f.connect(g); g.connect(bus); s.start(t, Math.random() * 0.5); s.stop(t + len + 0.05); }
  function kick(t, bus) { const o = ctx.createOscillator(), g = ctx.createGain(); o.frequency.setValueAtTime(130, t); o.frequency.exponentialRampToValueAtTime(45, t + 0.14); env(g, t, 0.003, 0.55, 0.22); o.connect(g); g.connect(bus); o.start(t); o.stop(t + 0.3); }
  function stab(ms, t, bus) { const g = ctx.createGain(), lp = ctx.createBiquadFilter(); lp.type = 'lowpass'; lp.frequency.value = 1800; env(g, t, 0.005, 0.07, 0.16); lp.connect(g); g.connect(bus);
    ms.forEach(m => { const o = ctx.createOscillator(); o.type = 'sawtooth'; o.frequency.value = mtof(m); o.connect(lp); o.start(t); o.stop(t + 0.25); }); }

  /* 재생 예약 */
  let song = 0, idx = 0, nextT = 0, beat = 0, discoStep = 0, modeBus = null;
  function newBus() { if (modeBus) { const old = modeBus; old.gain.setTargetAtTime(0, ctx.currentTime, 0.25); setTimeout(() => old.disconnect(), 1500); } modeBus = ctx.createGain(); modeBus.gain.value = 1; modeBus.connect(bgmBus); }
  function tick() {
    if (!ctx || !enabled) return;
    if (curMode !== wantMode) { curMode = wantMode; newBus(); nextT = ctx.currentTime + 0.15; idx = 0; discoStep = 0; if (curMode === 'xmas') song = (song + 1) % SONGS.length; }
    const ahead = ctx.currentTime + 0.4;
    while (nextT < ahead) {
      if (curMode === 'disco') {
        const spb = 60 / 120 / 2, s = discoStep % 32, bar = Math.floor(s / 8), CH = [[57, 60, 64], [53, 57, 60], [48, 52, 55], [55, 59, 62]][bar], root = CH[0] - 24 + (bar === 2 ? 12 : 0);
        if (s % 2 === 0) kick(nextT, modeBus);
        if (s % 2 === 1) hiss(nextT, 0.06, 7000, 0.12, modeBus);
        if (s % 4 === 2) hiss(nextT, 0.12, 1500, 0.16, modeBus, 'bandpass');
        pluckBass(root + (s % 2 ? 12 : 0), nextT, spb * 0.9, modeBus, 0.16);
        if (s % 2 === 1) stab(CH.map(m => m + 12), nextT, modeBus);
        if (s % 8 === 0) { const mel = [72, 76, 79, 76, 74, 72, 74, 71][Math.floor(discoStep / 8) % 8]; box(mel, nextT, spb * 3, modeBus, 0.1); }
        nextT += spb; discoStep++;
      } else {
        const S = SONGS[song], spb = 60 / S.bpm, [n, b] = S.notes[idx];
        if (n) { box(n, nextT, b * spb, modeBus); const bb = BASS[(n - C4 + 120) % 12]; if (b >= 1 && bb != null && idx % 2 === 0) pluckBass(bb, nextT, b * spb, modeBus, 0.09); }
        if (S.bells && n) hiss(nextT, 0.09, 6000, 0.05, modeBus);
        nextT += b * spb; idx++;
        if (idx >= S.notes.length) { idx = 0; song = (song + 1) % SONGS.length; nextT += 1.2; }
      }
    }
  }
  function startLoop() { if (timer) return; timer = setInterval(tick, 100); tick(); }

  /* 효과음 */
  const SFX = {
    dance(t) { [0, 0.5].forEach(o => [84, 88, 91, 96].forEach((m, i) => { box(m, t + o + i * 0.075, 0.2, sfxBus, 0.18); const g = ctx.createGain(), os = ctx.createOscillator(); os.frequency.value = mtof(m) * 2.76; env(g, t + o + i * 0.075, 0.003, 0.04, 0.3); os.connect(g); g.connect(sfxBus); os.start(t + o + i * 0.075); os.stop(t + o + i * 0.075 + 0.4); })); },
    throw(t) { hiss(t, 0.25, 1200, 0.12, sfxBus, 'bandpass'); },
    splat(t) { hiss(t, 0.2, 400, 0.3, sfxBus, 'lowpass'); box(60, t, 0.1, sfxBus, 0.05); },
    wish(t) { [79, 84, 88, 91, 96].forEach((m, i) => box(m, t + i * 0.09, 0.4, sfxBus, 0.12)); },
    eat(t) { [0, 0.25, 0.5].forEach(o => hiss(t + o, 0.07, 2500, 0.1, sfxBus, 'bandpass')); },
    meow(t) { const o = ctx.createOscillator(), g = ctx.createGain(); o.type = 'triangle'; o.frequency.setValueAtTime(620, t); o.frequency.linearRampToValueAtTime(900, t + 0.15); o.frequency.linearRampToValueAtTime(520, t + 0.5); env(g, t, 0.03, 0.12, 0.5); o.connect(g); g.connect(sfxBus); o.start(t); o.stop(t + 0.6); },
    whee(t) { const o = ctx.createOscillator(), g = ctx.createGain(); o.type = 'triangle'; o.frequency.setValueAtTime(500, t); o.frequency.exponentialRampToValueAtTime(1400, t + 0.6); env(g, t, 0.02, 0.08, 0.7); o.connect(g); g.connect(sfxBus); o.start(t); o.stop(t + 0.8); }
  };

  window.Sound = {
    unlock() { if (!ensure()) return; if (ctx.state === 'suspended') ctx.resume(); if (started) startLoop(); },
    start() { started = true; if (!ensure()) return; if (ctx.state === 'suspended') ctx.resume(); startLoop(); },
    mode(m) { wantMode = m === 'disco' ? 'disco' : 'xmas'; },
    on() { return enabled; },
    toggle() { enabled = !enabled; try { localStorage.setItem('ourhome.bgm', enabled ? 'on' : 'off'); } catch (e) { }
      if (ensure()) { bgmBus.gain.setTargetAtTime(enabled ? 0.32 : 0, ctx.currentTime, 0.1); if (enabled) { curMode = null; if (ctx.state === 'suspended') ctx.resume(); startLoop(); } }
      return enabled; },
    sfx(k) { if (!ensure() || !SFX[k]) return; if (ctx.state === 'suspended') ctx.resume(); SFX[k](ctx.currentTime + 0.02); }
  };
  ['pointerdown', 'touchend', 'keydown'].forEach(n => addEventListener(n, () => window.Sound.unlock(), { passive: true }));
})();
