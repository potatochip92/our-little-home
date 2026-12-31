/* 행복한 우리집 — 소리: 새해 배경음악(오르골+장구), 노래방 디스코, 효과음.
   모두 브라우저에서 바로 합성해요. 아리랑은 전래 민요, 나머지 곡과 디스코는 이 집만의 반주예요. */
(function () {
  let ctx = null, master = null, bgmBus = null, sfxBus = null, timer = 0;
  let enabled = true, wantMode = 'xmas', curMode = null, started = false;
  try { enabled = localStorage.getItem('ourhome.bgm') !== 'off'; } catch (e) { }
  const mtof = m => 440 * Math.pow(2, (m - 69) / 12);

  /* 새해 곡 (C 오음계, [음, 박]) — 아리랑(전래 민요, 세마치 장단) + 이 집만의 새해 장단 두 곡. 장구(덩·덕) 반주. */
  const C4 = 60, D4 = 62, E4 = 64, F4 = 65, G4 = 67, A4 = 69, B4 = 71, C5 = 72, D5 = 74, E5 = 76, F5 = 77, G5 = 79, A5 = 81, C6 = 84, A3 = 57, B3 = 59;
  const ARI1 = [[G4, 1.5], [A4, 0.5], [G4, 1], [C5, 1.5], [D5, 0.5], [C5, 1], [D5, 0.5], [E5, 0.5], [G5, 0.5], [E5, 0.5], [D5, 0.5], [C5, 0.5], [D5, 1.5], [C5, 0.5], [A4, 1],
    [G4, 1.5], [A4, 0.5], [G4, 1], [C5, 1.5], [D5, 0.5], [C5, 1], [D5, 0.5], [E5, 0.5], [D5, 0.5], [C5, 0.5], [A4, 0.5], [C5, 0.5], [C5, 3]];
  const SONGS = [
    { bpm: 100, m: 3, notes: [...ARI1,
      [G5, 1.5], [G5, 0.5], [E5, 0.5], [G5, 0.5], [A5, 1], [G5, 0.5], [E5, 0.5], [D5, 0.5], [C5, 0.5], [E5, 1], [G5, 1], [E5, 0.5], [D5, 0.5], [D5, 1.5], [C5, 0.5], [A4, 1], ...ARI1.slice(15), [0, 3]] },
    { bpm: 116, m: 4, notes: [   /* 새해 맞이 (오리지널) */
      [C5, 1], [D5, 1], [E5, 1], [G5, 1], [A5, 1], [G5, 0.5], [E5, 0.5], [G5, 2], [E5, 1], [G5, 1], [A5, 0.5], [G5, 0.5], [E5, 1], [D5, 1], [E5, 0.5], [D5, 0.5], [C5, 2],
      [A4, 1], [C5, 1], [D5, 1], [E5, 1], [G5, 1], [E5, 0.5], [D5, 0.5], [E5, 2], [D5, 1], [E5, 0.5], [D5, 0.5], [C5, 1], [A4, 1], [C5, 4],
      [G5, 1], [A5, 1], [C6, 2], [A5, 1], [G5, 1], [E5, 2], [G5, 1], [E5, 0.5], [D5, 0.5], [C5, 1], [D5, 1], [E5, 4],
      [C6, 1], [A5, 1], [G5, 1], [E5, 1], [G5, 1], [E5, 0.5], [D5, 0.5], [C5, 2], [D5, 1], [E5, 1], [D5, 0.5], [C5, 0.5], [A4, 1], [C5, 4], [0, 2]] },
    { bpm: 92, m: 3, notes: [   /* 복 들어오는 마당 (오리지널, 세마치) */
      [E5, 1], [G5, 1], [A5, 1], [G5, 2], [E5, 1], [D5, 1], [E5, 0.5], [D5, 0.5], [C5, 1], [A4, 3],
      [C5, 1], [D5, 1], [E5, 1], [G5, 1.5], [A5, 0.5], [G5, 1], [E5, 1], [D5, 1], [C5, 1], [D5, 3],
      [E5, 1], [G5, 1], [A5, 1], [C6, 2], [A5, 1], [G5, 1], [A5, 0.5], [G5, 0.5], [E5, 1], [D5, 3],
      [C5, 1], [D5, 1], [E5, 1], [G5, 1], [E5, 0.5], [D5, 0.5], [C5, 1], [A4, 1], [D5, 2], [C5, 3], [0, 3]] }
  ];
  /* 장구: 덩(궁편+채편), 덕(채편) */
  function janggu(t, kind, bus) { if (kind === 'deong') { const o = ctx.createOscillator(), g = ctx.createGain(); o.frequency.setValueAtTime(110, t); o.frequency.exponentialRampToValueAtTime(70, t + 0.18); env(g, t, 0.004, 0.22, 0.28); o.connect(g); g.connect(bus); o.start(t); o.stop(t + 0.35); hiss(t, 0.07, 2600, 0.08, bus, 'bandpass'); }
    else if (kind === 'kung') { const o = ctx.createOscillator(), g = ctx.createGain(); o.frequency.setValueAtTime(95, t); o.frequency.exponentialRampToValueAtTime(65, t + 0.2); env(g, t, 0.004, 0.16, 0.3); o.connect(g); g.connect(bus); o.start(t); o.stop(t + 0.35); }
    else hiss(t, 0.05, kind === 'gi' ? 3200 : 2600, kind === 'gi' ? 0.04 : 0.07, bus, 'bandpass'); }
  /* 반 박 단위 장단: 세마치(3박) / 굿거리풍 4박 */
  const JANG = { 3: ['deong', 0, 0, 'deok', 'gi', 'deok'], 4: ['deong', 0, 'gi', 'deok', 'kung', 0, 'deok', 'gi'] };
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
  let dT = 0, dStep = 0, song = 0, idx = 0, nextT = 0, beat = 0, discoStep = 0, modeBus = null;
  function newBus() { if (modeBus) { const old = modeBus; old.gain.setTargetAtTime(0, ctx.currentTime, 0.25); setTimeout(() => old.disconnect(), 1500); } modeBus = ctx.createGain(); modeBus.gain.value = 1; modeBus.connect(bgmBus); }
  function tick() {
    if (!ctx || !enabled) return;
    if (curMode !== wantMode) { curMode = wantMode; newBus(); nextT = ctx.currentTime + 0.15; idx = 0; discoStep = 0; if (curMode === 'xmas') song = (song + 1) % SONGS.length; dT = nextT; dStep = 0; }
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
        nextT += b * spb; idx++;
        if (idx >= S.notes.length) { idx = 0; song = (song + 1) % SONGS.length; nextT += 1.2; dT = nextT; dStep = 0; }
      }
    }
    if (curMode !== 'disco') { const S = SONGS[song], P = JANG[S.m || 3], hb = 30 / S.bpm;
      while (dT < Math.min(ahead, nextT - 0.05)) { const k = P[dStep % P.length]; if (k) janggu(dT, k, modeBus); dT += hb; dStep++; } }
  }
  function startLoop() { if (timer) return; timer = setInterval(tick, 100); tick(); }

  /* 효과음 */
  const SFX = {
    dance(t) { [0, 0.5].forEach(o => [84, 88, 91, 96].forEach((m, i) => { box(m, t + o + i * 0.075, 0.2, sfxBus, 0.18); const g = ctx.createGain(), os = ctx.createOscillator(); os.frequency.value = mtof(m) * 2.76; env(g, t + o + i * 0.075, 0.003, 0.04, 0.3); os.connect(g); g.connect(sfxBus); os.start(t + o + i * 0.075); os.stop(t + o + i * 0.075 + 0.4); })); },
    thud(t) { const o = ctx.createOscillator(), g = ctx.createGain(); o.type = 'sine'; o.frequency.setValueAtTime(150, t); o.frequency.exponentialRampToValueAtTime(55, t + 0.16); env(g, t, 0.003, 0.5, 0.22); o.connect(g); g.connect(sfxBus); o.start(t); o.stop(t + 0.3);   /* 널빤지 쿵 */
      hiss(t, 0.08, 900, 0.22, sfxBus, 'bandpass'); hiss(t + 0.005, 0.05, 3200, 0.06, sfxBus, 'bandpass'); },
    boing(t) { const o = ctx.createOscillator(), g = ctx.createGain(); o.type = 'triangle'; o.frequency.setValueAtTime(260, t); o.frequency.exponentialRampToValueAtTime(820, t + 0.32); env(g, t, 0.01, 0.13, 0.38); o.connect(g); g.connect(sfxBus); o.start(t); o.stop(t + 0.45); },   /* 위로 휙 */
    ding(t) { [84, 91].forEach((m, i) => box(m, t + i * 0.06, 0.3, sfxBus, 0.16)); },   /* 박자 맞춤 */
    oops(t) { const o = ctx.createOscillator(), g = ctx.createGain(); o.type = 'square'; o.frequency.setValueAtTime(330, t); o.frequency.exponentialRampToValueAtTime(150, t + 0.25); env(g, t, 0.01, 0.05, 0.25); o.connect(g); g.connect(sfxBus); o.start(t); o.stop(t + 0.32); },
    top(t) { [72, 76, 79, 84, 88].forEach((m, i) => box(m, t + i * 0.07, 0.5, sfxBus, 0.14)); },   /* 최고 높이 반짝 */
    splash(t) { hiss(t, 0.5, 700, 0.45, sfxBus, 'lowpass'); hiss(t + 0.03, 0.7, 2500, 0.2, sfxBus, 'bandpass'); hiss(t + 0.25, 0.6, 1500, 0.1, sfxBus, 'bandpass'); },   /* 풍덩 */
    snap(t) { hiss(t, 0.05, 2600, 0.4, sfxBus, 'highpass'); hiss(t + 0.01, 0.12, 300, 0.25, sfxBus, 'lowpass'); box(43, t, 0.09, sfxBus, 0.14); },   /* 줄 툭 끊기는 소리 */
    throw(t) { hiss(t, 0.25, 1200, 0.12, sfxBus, 'bandpass'); },
    splat(t) { hiss(t, 0.2, 400, 0.3, sfxBus, 'lowpass'); box(60, t, 0.1, sfxBus, 0.05); },
    wish(t) { [79, 84, 88, 91, 96].forEach((m, i) => box(m, t + i * 0.09, 0.4, sfxBus, 0.12)); },
    sip(t) { [0, 0.42, 0.84].forEach((o, i) => { const os = ctx.createOscillator(), g = ctx.createGain(), t0 = t + 0.35 + o;   /* 꿀꺽꿀꺽: 낮게 떨어지는 물방울 소리 */
      os.type = 'sine'; os.frequency.setValueAtTime(330 - i * 20, t0); os.frequency.exponentialRampToValueAtTime(140, t0 + 0.12);
      g.gain.setValueAtTime(0.0001, t0); g.gain.exponentialRampToValueAtTime(0.22, t0 + 0.02); g.gain.exponentialRampToValueAtTime(0.0001, t0 + 0.16);
      os.connect(g); g.connect(sfxBus); os.start(t0); os.stop(t0 + 0.2); }); },
    eat(t) { [0, 0.25, 0.5].forEach(o => hiss(t + o, 0.07, 2500, 0.1, sfxBus, 'bandpass')); },
    meow(t) { const o = ctx.createOscillator(), g = ctx.createGain(); o.type = 'triangle'; o.frequency.setValueAtTime(620, t); o.frequency.linearRampToValueAtTime(900, t + 0.15); o.frequency.linearRampToValueAtTime(520, t + 0.5); env(g, t, 0.03, 0.12, 0.5); o.connect(g); g.connect(sfxBus); o.start(t); o.stop(t + 0.6); },
    whee(t) { const o = ctx.createOscillator(), g = ctx.createGain(); o.type = 'triangle'; o.frequency.setValueAtTime(500, t); o.frequency.exponentialRampToValueAtTime(1400, t + 0.6); env(g, t, 0.02, 0.08, 0.7); o.connect(g); g.connect(sfxBus); o.start(t); o.stop(t + 0.8); }
  };

  /* 환경음: 바다(파도), 모닥불(타닥타닥). 세기 0~1 을 매 프레임 받아서 부드럽게 따라감 */
  const AMB = { sea: { lv: 0, set: -1, g: null, nextWave: 0 }, fire: { lv: 0, set: -1, g: null, nextPop: 0 }, wind: { lv: 0, set: -1, g: null }, rain: { lv: 0, set: -1, g: null } };
  let ambTimer = 0, longNoise = null;
  function lnoise() { if (longNoise) return longNoise; const n = ctx.sampleRate * 4; longNoise = ctx.createBuffer(1, n, ctx.sampleRate); const d = longNoise.getChannelData(0); let b = 0;
    for (let i = 0; i < n; i++) { const w = Math.random() * 2 - 1; b = (b + 0.02 * w) / 1.02; d[i] = w * 0.6 + b * 3.0; } return longNoise; }
  function loopSrc() { const s = ctx.createBufferSource(); s.buffer = lnoise(); s.loop = true; s.start(ctx.currentTime, Math.random() * 3); return s; }
  function buildSea() { const A = AMB.sea; A.g = ctx.createGain(); A.g.gain.value = 0; A.g.connect(master);
    const src = loopSrc(), lp = ctx.createBiquadFilter(); lp.type = 'lowpass'; lp.frequency.value = 420; A.swell = ctx.createGain(); A.swell.gain.value = 0.25; src.connect(lp); lp.connect(A.swell); A.swell.connect(A.g);
    const src2 = loopSrc(), bp = ctx.createBiquadFilter(); bp.type = 'bandpass'; bp.frequency.value = 2200; bp.Q.value = 0.6; A.wash = ctx.createGain(); A.wash.gain.value = 0.02; src2.connect(bp); bp.connect(A.wash); A.wash.connect(A.g); }
  function buildFire() { const A = AMB.fire; A.g = ctx.createGain(); A.g.gain.value = 0; A.g.connect(master);
    const src = loopSrc(), lp = ctx.createBiquadFilter(); lp.type = 'lowpass'; lp.frequency.value = 220; const rg = ctx.createGain(); rg.gain.value = 0.55; src.connect(lp); lp.connect(rg); rg.connect(A.g);
    const src2 = loopSrc(), bp = ctx.createBiquadFilter(); bp.type = 'bandpass'; bp.frequency.value = 1400; bp.Q.value = 0.8; A.hiss = ctx.createGain(); A.hiss.gain.value = 0.05; src2.connect(bp); bp.connect(A.hiss); A.hiss.connect(A.g); }
  function buildWind() { const A = AMB.wind; A.g = ctx.createGain(); A.g.gain.value = 0; A.g.connect(master);
    const src = loopSrc(), bp = ctx.createBiquadFilter(); bp.type = 'bandpass'; bp.frequency.value = 520; bp.Q.value = 0.9; src.connect(bp); bp.connect(A.g);
    const lfo = ctx.createOscillator(), lg = ctx.createGain(); lfo.frequency.value = 0.23; lg.gain.value = 320; lfo.connect(lg); lg.connect(bp.frequency); lfo.start();
    const src2 = loopSrc(), lp = ctx.createBiquadFilter(); lp.type = 'lowpass'; lp.frequency.value = 160; const rg = ctx.createGain(); rg.gain.value = 0.8; src2.connect(lp); lp.connect(rg); rg.connect(A.g); }
  function buildRain() { const A = AMB.rain; A.g = ctx.createGain(); A.g.gain.value = 0; A.g.connect(master);   /* 빗소리: 사락사락 높은 소리 + 낮게 깔리는 소리 */
    const s1 = loopSrc(), hp = ctx.createBiquadFilter(), lp1 = ctx.createBiquadFilter(); hp.type = 'highpass'; hp.frequency.value = 1400; lp1.type = 'lowpass'; lp1.frequency.value = 7000; const g1 = ctx.createGain(); g1.gain.value = 0.7; s1.connect(hp); hp.connect(lp1); lp1.connect(g1); g1.connect(A.g);
    const s2 = loopSrc(), lp = ctx.createBiquadFilter(); lp.type = 'lowpass'; lp.frequency.value = 500; const g2 = ctx.createGain(); g2.gain.value = 0.9; s2.connect(lp); lp.connect(g2); g2.connect(A.g);
    const lfo = ctx.createOscillator(), lg = ctx.createGain(); lfo.frequency.value = 0.11; lg.gain.value = 0.15; lfo.connect(lg); lg.connect(g1.gain); lfo.start(); }
  function crack(t, A) { const s = ctx.createBufferSource(), f = ctx.createBiquadFilter(), g = ctx.createGain(); s.buffer = noise(); f.type = 'bandpass'; f.frequency.value = 1500 + Math.random() * 4500; f.Q.value = 1.5;
    const big = Math.random() < 0.15, len = big ? 0.05 : 0.008 + Math.random() * 0.02; env(g, t, 0.001, (big ? 0.9 : 0.35) * (0.5 + Math.random() * 0.5), len); s.connect(f); f.connect(g); g.connect(A.g); s.start(t, Math.random() * 0.8); s.stop(t + len + 0.05); }
  function ambTick() { if (!ctx) return; const now = ctx.currentTime;
    const S = AMB.sea, F = AMB.fire;
    if (S.g && S.lv > 0.01 && now > S.nextWave) { const up = 1.6 + Math.random() * 1.2, down = 2.4 + Math.random() * 1.8, pk = 0.7 + Math.random() * 0.3;
      S.swell.gain.cancelScheduledValues(now); S.swell.gain.setValueAtTime(S.swell.gain.value, now); S.swell.gain.linearRampToValueAtTime(pk, now + up); S.swell.gain.linearRampToValueAtTime(0.22, now + up + down);
      S.wash.gain.cancelScheduledValues(now); S.wash.gain.setValueAtTime(0.02, now + up * 0.6); S.wash.gain.linearRampToValueAtTime(0.16 * pk, now + up + 0.3); S.wash.gain.linearRampToValueAtTime(0.015, now + up + down);
      S.nextWave = now + up + down * 0.8 + Math.random() * 1.5; }
    if (F.g && F.lv > 0.01) { while (F.nextPop < now + 0.3) { F.nextPop = Math.max(F.nextPop, now) + (Math.random() < 0.3 ? 0.03 + Math.random() * 0.06 : 0.12 + Math.random() * 0.4); crack(F.nextPop, F); }
      F.hiss.gain.setTargetAtTime(0.03 + Math.random() * 0.05, now, 0.15); } }
  function amb(k, lv) { const A = AMB[k]; if (!A) return; lv = Math.max(0, Math.min(1, lv || 0)); A.lv = lv;
    if (!ctx) { if (lv <= 0) return; if (!ensure()) return; }
    if (!A.g) { if (lv <= 0) return; k === 'sea' ? buildSea() : k === 'wind' ? buildWind() : k === 'rain' ? buildRain() : buildFire(); }
    if (!ambTimer) ambTimer = setInterval(ambTick, 150);
    if (Math.abs(lv - A.set) > 0.02) { A.set = lv; A.g.gain.setTargetAtTime(lv * (k === 'sea' ? 0.55 : k === 'wind' ? 0.9 : k === 'rain' ? 0.5 : 0.6), ctx.currentTime, 0.6); } }

  window.Sound = {
    unlock() { if (!ensure()) return; if (ctx.state === 'suspended') ctx.resume(); if (started) startLoop(); },
    start() { started = true; if (!ensure()) return; if (ctx.state === 'suspended') ctx.resume(); startLoop(); },
    mode(m) { wantMode = m === 'disco' ? 'disco' : 'xmas'; },
    on() { return enabled; },
    toggle() { enabled = !enabled; try { localStorage.setItem('ourhome.bgm', enabled ? 'on' : 'off'); } catch (e) { }
      if (ensure()) { bgmBus.gain.setTargetAtTime(enabled ? 0.32 : 0, ctx.currentTime, 0.1); if (enabled) { curMode = null; if (ctx.state === 'suspended') ctx.resume(); startLoop(); } }
      return enabled; },
    amb(k, lv) { try { amb(k, lv); } catch (e) { } },
    duck(on) { if (!ctx || !bgmBus) return; AMB.rain.g && AMB.rain.g.gain.setTargetAtTime(on ? 0 : AMB.rain.set * 0.5, ctx.currentTime, 0.2); bgmBus.gain.setTargetAtTime(on || !enabled ? 0 : 0.32, ctx.currentTime, 0.2); AMB.sea.g && AMB.sea.g.gain.setTargetAtTime(on ? 0 : AMB.sea.set * 0.55, ctx.currentTime, 0.2); AMB.fire.g && AMB.fire.g.gain.setTargetAtTime(on ? 0 : AMB.fire.set * 0.6, ctx.currentTime, 0.2); },
    sfx(k) { if (!ensure() || !SFX[k]) return; if (ctx.state === 'suspended') ctx.resume(); SFX[k](ctx.currentTime + 0.02); }
  };
  ['pointerdown', 'touchend', 'keydown'].forEach(n => addEventListener(n, () => window.Sound.unlock(), { passive: true }));
})();
