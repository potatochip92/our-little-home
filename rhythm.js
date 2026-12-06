/* 노래방 리듬게임 — 노래방 기계 앞에서 플레이. 노래는 모두 직접 만든 곡(코드 진행으로 자동 연주).
   4줄 노트가 내려오면 판정선에서 탭 (키보드 D F J K). 점수 최대 1,000,000.
   기록: window.__rhythmRecords() → { mine: {id: score}, other: {id: score}, otherName }, window.__rhythmSave(id, score) */
(() => {
  const NOTE = n => 440 * Math.pow(2, (n - 69) / 12);
  /* 코드: [근음(미디), 'M'|'m'|'7'|'m7'|'M7'] */
  const SONGS = [
    { id: 'walk', t: '영일대 산책', sub: '쉬움 · 92 BPM', lv: 1, bpm: 92, key: 60, wave: 'triangle',
      prog: [[60, 'M'], [55, 'M'], [57, 'm'], [53, 'M']], bars: 16, pat: ['x...x...x...x...', 'x...x...x.x.x...'] },
    { id: 'coffee', t: '커피 한 잔', sub: '보통 · 108 BPM', lv: 2, bpm: 108, key: 62, wave: 'sine',
      prog: [[62, 'm7'], [55, '7'], [60, 'M7'], [57, 'm7']], bars: 16, pat: ['x.x.x...x.x.x.x.', 'x...x.x.x.x...x.', 'x.x.x.x.x...x.x.'] },
    { id: 'fire', t: '불멍 댄스', sub: '어려움 · 128 BPM', lv: 3, bpm: 128, key: 57, wave: 'square',
      prog: [[57, 'm'], [53, 'M'], [60, 'M'], [55, 'M']], bars: 20, pat: ['x.x.xxx.x.x.xxx.', 'x.xxx.x.xx.xx.x.', 'xxx.x.x.xxx.x.xx'] },
  ];
  const Q = { M: [0, 4, 7, 12], m: [0, 3, 7, 12], '7': [0, 4, 7, 10], m7: [0, 3, 7, 10], M7: [0, 4, 7, 11] };
  /* 곡 만들기: 16분음표 칸마다 x 면 음표. 음 높이는 코드 구성음을 오르내리며 고름 → 줄(lane)도 음 높이를 따라감 */
  function compose(s) {
    let r = 0; for (const ch of s.id) r = (r * 31 + ch.charCodeAt(0)) % 9973; const rnd = () => (r = (r * 9301 + 49297) % 233280) / 233280;
    const step = 60 / s.bpm / 4, notes = [], chords = [], drums = []; let lane = 1, last = -1;
    for (let b = 0; b < s.bars; b++) {
      const [root, q] = s.prog[b % s.prog.length], tones = Q[q], t0 = b * 16 * step;
      chords.push({ t: t0, root, q, len: 16 * step });
      const intro = b === 0, outro = b === s.bars - 1;
      const pat = outro ? 'x...............' : s.pat[Math.floor(rnd() * s.pat.length)];
      for (let i = 0; i < 16; i++) {
        if (i % 4 === 0) drums.push({ t: t0 + i * step, k: i % 8 === 0 ? 'kick' : 'snare' });
        if (s.lv > 1 && i % 2 === 0) drums.push({ t: t0 + i * step, k: 'hat' });
        if (intro || pat[i] !== 'x') continue;
        const mv = rnd(); lane = Math.max(0, Math.min(3, lane + (mv < 0.38 ? -1 : mv < 0.76 ? 1 : mv < 0.88 ? 0 : (rnd() < 0.5 ? -2 : 2))));
        const t = t0 + i * step; if (t - last < step * 0.99) continue; last = t;
        notes.push({ t, lane, midi: root + 12 + tones[lane] });
        /* 어려움: 강박에서 가끔 두 줄 동시 */
        if (s.lv === 3 && i % 8 === 0 && rnd() < 0.3) { const l2 = (lane + 2) % 4; notes.push({ t, lane: l2, midi: root + tones[l2], dbl: true }); }
      }
    }
    return { notes, chords, drums, len: s.bars * 16 * step };
  }
  const css = `
  .rg{position:fixed;inset:0;z-index:60;background:radial-gradient(120% 90% at 50% 0%,#3b1a6e,#160a2e 60%,#0b0618);color:#fff;font-family:inherit;display:flex;flex-direction:column;touch-action:none;user-select:none;-webkit-user-select:none}
  .rg[hidden],.rg .rl[hidden],.rg canvas[hidden]{display:none}
  .rg .rh{display:flex;align-items:center;gap:8px;padding:max(12px,env(safe-area-inset-top)) 14px 8px}
  .rg .rh h2{flex:1;margin:0;font-size:19px}
  .rg .rb{min-height:40px;padding:0 14px;border-radius:12px;border:1px solid rgba(255,255,255,.25);background:rgba(255,255,255,.1);color:#fff;font:inherit;font-size:15px}
  .rg .rl{flex:1;overflow:auto;padding:6px 16px 20px;display:grid;gap:12px;align-content:start;max-width:520px;width:100%;margin:0 auto;box-sizing:border-box}
  .rg .song{display:flex;flex-direction:column;align-items:flex-start;gap:4px;text-align:left;padding:14px 16px;border-radius:16px;border:1px solid rgba(255,255,255,.18);background:linear-gradient(135deg,rgba(255,143,208,.18),rgba(143,211,255,.14));color:#fff;font:inherit}
  .rg .song b{font-size:18px}.rg .song small{font-size:13px;color:#e4d6ff}.rg .song .rec{font-size:14px;color:#ffe9a8}
  .rg .help{font-size:13px;color:#cdbff0;line-height:1.5;margin:4px 2px 0}
  .rg canvas{flex:1;width:100%;display:block}
  .rg .res{position:absolute;inset:0;display:flex;align-items:center;justify-content:center;background:rgba(10,5,25,.72);padding:16px}
  .rg .res[hidden]{display:none}
  .rg .rc{width:min(360px,100%);background:#22124a;border:1px solid rgba(255,255,255,.2);border-radius:20px;padding:20px;text-align:center}
  .rg .rc .gr{font-size:64px;font-weight:800;line-height:1;margin:6px 0;background:linear-gradient(#ffe27a,#ff8fd0);-webkit-background-clip:text;background-clip:text;color:transparent}
  .rg .rc .sc{font-size:28px;font-weight:700}.rg .rc p{margin:6px 0;color:#e4d6ff;font-size:14px}.rg .rc .nb2{color:#ffe27a;font-weight:700}
  .rg .rc .row2{display:flex;gap:8px;justify-content:center;margin-top:14px}
  `;
  let el, cv, g, AC = null, song = null, chart = null, start = 0, playing = false, raf = 0, onClose = null, hits, nodes = [];
  const LEAD = 2.0, FALL = 1.35, WIN = { p: 0.05, gr: 0.1, gd: 0.15 };
  const COLORS = ['#ff6b9a', '#ffd36b', '#6be0a8', '#6bb8ff'];
  const recs = () => (window.__rhythmRecords ? window.__rhythmRecords() : { mine: {}, other: {}, otherName: '' });
  const fmt = n => n ? n.toLocaleString('ko-KR') + '점' : '–';
  function build() {
    const st = document.createElement('style'); st.textContent = css; document.head.appendChild(st);
    el = document.createElement('div'); el.className = 'rg'; el.hidden = true; el.setAttribute('role', 'dialog'); el.setAttribute('aria-modal', 'true'); el.setAttribute('aria-label', '노래방 리듬게임');
    el.innerHTML = `<div class="rh"><button class="rb" data-back type="button" hidden>← 목록</button><h2>🎤 노래방 리듬게임</h2><button class="rb" data-close type="button">닫기</button></div>
      <div class="rl"></div><canvas hidden></canvas>
      <div class="res" hidden><div class="rc"><div class="gr"></div><div class="sc"></div><p class="dt"></p><p class="nb2"></p><p class="vs"></p>
      <div class="row2"><button class="rb" data-again type="button">다시 하기</button><button class="rb" data-list type="button">곡 목록</button></div></div></div>`;
    document.body.appendChild(el); cv = el.querySelector('canvas'); g = cv.getContext('2d');
    el.querySelector('[data-close]').addEventListener('click', close);
    el.querySelector('[data-back]').addEventListener('click', list);
    el.querySelector('[data-list]').addEventListener('click', list);
    el.querySelector('[data-again]').addEventListener('click', () => play(song));
    cv.addEventListener('pointerdown', e => { e.preventDefault(); const r = cv.getBoundingClientRect(), lw = r.width / 4; hit(Math.max(0, Math.min(3, Math.floor((e.clientX - r.left) / lw)))); });
    addEventListener('keydown', e => { if (el.hidden) return; if (e.key === 'Escape') { close(); return; } const L = { d: 0, f: 1, j: 2, k: 3, D: 0, F: 1, J: 2, K: 3 }[e.key]; if (L != null && !e.repeat) { e.preventDefault(); hit(L); } });
  }
  function list() {
    stop(); song = null; el.querySelector('.res').hidden = true; cv.hidden = true; el.querySelector('.rl').hidden = false; el.querySelector('[data-back]').hidden = true; el.querySelector('h2').textContent = '🎤 노래방 리듬게임';
    const R = recs();
    el.querySelector('.rl').innerHTML = SONGS.map((s, i) => `<button class="song" type="button" data-i="${i}"><b>${s.t}</b><small>${s.sub}</small>
      <span class="rec">나 ${fmt(R.mine[s.id])}${R.otherName ? ` · ${R.otherName} ${fmt(R.other[s.id])}` : ''}</span></button>`).join('') +
      `<p class="help">노트가 아래 판정선에 닿을 때 그 줄을 톡! 키보드는 D · F · J · K.<br>Perfect · Great · Good 판정과 콤보로 점수가 올라가요. 최고 점수는 둘이 같이 볼 수 있어요.</p>`;
    el.querySelectorAll('[data-i]').forEach(b => b.addEventListener('click', () => play(SONGS[+b.dataset.i])));
  }
  /* ── 소리 ── */
  function ac() { if (!AC) { const C = window.AudioContext || window.webkitAudioContext; if (!C) return null; AC = new C(); } if (AC.state === 'suspended') AC.resume(); return AC; }
  function tone(t, midi, len, type, vol, out) { const o = AC.createOscillator(), gn = AC.createGain(); o.type = type; o.frequency.value = NOTE(midi);
    gn.gain.setValueAtTime(0, t); gn.gain.linearRampToValueAtTime(vol, t + 0.01); gn.gain.exponentialRampToValueAtTime(0.0008, t + len); o.connect(gn); gn.connect(out); o.start(t); o.stop(t + len + 0.05); nodes.push(o); }
  let noiseB = null;
  function drum(t, k, out) { if (k === 'kick') { const o = AC.createOscillator(), gn = AC.createGain(); o.frequency.setValueAtTime(140, t); o.frequency.exponentialRampToValueAtTime(45, t + 0.12);
      gn.gain.setValueAtTime(0.5, t); gn.gain.exponentialRampToValueAtTime(0.001, t + 0.18); o.connect(gn); gn.connect(out); o.start(t); o.stop(t + 0.2); nodes.push(o); return; }
    if (!noiseB) { noiseB = AC.createBuffer(1, AC.sampleRate * 0.3, AC.sampleRate); const d = noiseB.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1; }
    const s = AC.createBufferSource(), f = AC.createBiquadFilter(), gn = AC.createGain(); s.buffer = noiseB; f.type = k === 'hat' ? 'highpass' : 'bandpass'; f.frequency.value = k === 'hat' ? 7000 : 1800;
    const len = k === 'hat' ? 0.04 : 0.14; gn.gain.setValueAtTime(k === 'hat' ? 0.06 : 0.22, t); gn.gain.exponentialRampToValueAtTime(0.001, t + len); s.connect(f); f.connect(gn); gn.connect(out); s.start(t); s.stop(t + len + 0.02); nodes.push(s); }
  function schedule() { const out = AC.createGain(); out.gain.value = 0.8; out.connect(AC.destination);
    chart.chords.forEach(c => { Q[c.q].slice(0, 3).forEach(iv => tone(start + c.t, c.root - 12 + iv, c.len * 0.95, 'sine', 0.05, out)); tone(start + c.t, c.root - 24, c.len * 0.5, 'triangle', 0.12, out); });
    chart.drums.forEach(d => drum(start + d.t, d.k, out));
    chart.notes.forEach(n => tone(start + n.t, n.midi, 0.28, song.wave, song.wave === 'square' ? 0.05 : 0.11, out)); }
  function stop() { playing = false; cancelAnimationFrame(raf); nodes.forEach(n => { try { n.stop(); } catch (e) { } }); nodes = []; if (window.Sound && window.Sound.duck) window.Sound.duck(false); }
  /* ── 플레이 ── */
  function play(s) {
    stop(); if (!ac()) return; song = s; chart = compose(s); chart.notes.forEach(n => { n.j = null; });
    hits = { p: 0, gr: 0, gd: 0, m: 0, combo: 0, max: 0, fx: [], lane: [0, 0, 0, 0], last: null };
    el.querySelector('.rl').hidden = true; el.querySelector('.res').hidden = true; cv.hidden = false; el.querySelector('[data-back]').hidden = false; el.querySelector('h2').textContent = '🎤 ' + s.t;
    if (window.Sound && window.Sound.duck) window.Sound.duck(true);
    start = AC.currentTime + LEAD; schedule(); playing = true; resize(); raf = requestAnimationFrame(frame);
  }
  function now() { return AC.currentTime - start; }
  function judge(n, j) { n.j = j; hits[j]++; if (j === 'm') hits.combo = 0; else { hits.combo++; hits.max = Math.max(hits.max, hits.combo); }
    hits.last = { j, t: now() }; if (j !== 'm') hits.fx.push({ lane: n.lane, t: now(), j }); }
  function hit(lane) { if (!playing) return; const t = now(); hits.lane[lane] = t;
    let best = null; for (const n of chart.notes) { if (n.j || n.lane !== lane) continue; const d = Math.abs(n.t - t); if (d <= WIN.gd && (!best || d < Math.abs(best.t - t))) best = n; if (n.t - t > WIN.gd) break; }
    if (!best) return; const d = Math.abs(best.t - t); judge(best, d <= WIN.p ? 'p' : d <= WIN.gr ? 'gr' : 'gd'); }
  function score() { const N = chart.notes.length || 1; return Math.round((900000 * (hits.p + hits.gr * 0.7 + hits.gd * 0.4) + 100000 * hits.max) / N); }
  function resize() { const r = cv.getBoundingClientRect(), dpr = Math.min(2, devicePixelRatio || 1); cv.width = Math.max(1, r.width * dpr); cv.height = Math.max(1, r.height * dpr); g.setTransform(dpr, 0, 0, dpr, 0, 0); }
  addEventListener('resize', () => { if (el && !el.hidden && playing) resize(); });
  function frame() {
    if (!playing) return; raf = requestAnimationFrame(frame);
    const r = cv.getBoundingClientRect(), W = r.width, H = r.height, lw = W / 4, JY = H - 110, t = now();
    for (const n of chart.notes) { if (!n.j && t - n.t > WIN.gd) judge(n, 'm'); }
    g.clearRect(0, 0, W, H);
    for (let l = 0; l < 4; l++) { const x = l * lw; const pr = Math.max(0, 1 - (t - hits.lane[l]) / 0.18);
      const gr = g.createLinearGradient(0, 0, 0, H); gr.addColorStop(0, 'rgba(255,255,255,0)'); gr.addColorStop(1, `rgba(255,255,255,${0.04 + pr * 0.18})`); g.fillStyle = gr; g.fillRect(x + 2, 0, lw - 4, H);
      g.fillStyle = 'rgba(255,255,255,.12)'; g.fillRect(x, 0, 1, H); }
    g.fillStyle = 'rgba(255,255,255,.85)'; g.fillRect(0, JY - 2, W, 4);
    for (let l = 0; l < 4; l++) { g.fillStyle = COLORS[l]; g.globalAlpha = 0.35; g.beginPath(); g.arc(l * lw + lw / 2, JY + 44, 24, 0, 7); g.fill(); g.globalAlpha = 1;
      g.fillStyle = '#fff'; g.font = 'bold 15px sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('DFJK'[l], l * lw + lw / 2, JY + 44); }
    for (const n of chart.notes) { if (n.j) continue; const dt = n.t - t; if (dt > FALL) break; const y = JY - dt / FALL * JY; if (y < -20) continue;
      const x = n.lane * lw + 8, w = lw - 16; g.fillStyle = COLORS[n.lane]; g.shadowColor = COLORS[n.lane]; g.shadowBlur = 14; rr(x, y - 10, w, 20, 10); g.fill(); g.shadowBlur = 0;
      g.fillStyle = 'rgba(255,255,255,.6)'; rr(x + 6, y - 6, w - 12, 5, 3); g.fill(); }
    hits.fx = hits.fx.filter(f => t - f.t < 0.35); hits.fx.forEach(f => { const a = 1 - (t - f.t) / 0.35; g.strokeStyle = COLORS[f.lane]; g.globalAlpha = a; g.lineWidth = 4; g.beginPath(); g.arc(f.lane * lw + lw / 2, JY, 18 + (1 - a) * 30, 0, 7); g.stroke(); g.globalAlpha = 1; });
    g.textAlign = 'center'; g.textBaseline = 'alphabetic';
    if (t < 0) { g.fillStyle = '#fff'; g.font = 'bold 54px sans-serif'; g.fillText(Math.ceil(-t), W / 2, H * 0.4); g.font = '16px sans-serif'; g.fillStyle = '#e4d6ff'; g.fillText('노트가 선에 닿을 때 톡!', W / 2, H * 0.4 + 36); }
    if (hits.last && t - hits.last.t < 0.5) { const L = { p: ['PERFECT', '#ffe27a'], gr: ['GREAT', '#8fd3ff'], gd: ['GOOD', '#b6f5c9'], m: ['MISS', '#ff8a9a'] }[hits.last.j];
      g.fillStyle = L[1]; g.font = 'bold 30px sans-serif'; g.fillText(L[0], W / 2, H * 0.42); }
    if (hits.combo >= 3) { g.fillStyle = '#fff'; g.font = 'bold 44px sans-serif'; g.fillText(hits.combo, W / 2, H * 0.3); g.font = '14px sans-serif'; g.fillText('COMBO', W / 2, H * 0.3 + 22); }
    g.textAlign = 'right'; g.font = 'bold 18px sans-serif'; g.fillStyle = '#ffe9a8'; g.fillText(score().toLocaleString('ko-KR'), W - 12, 26);
    g.fillStyle = 'rgba(255,255,255,.25)'; g.fillRect(0, 0, W * Math.max(0, Math.min(1, t / chart.len)), 3);
    if (t > chart.len + 0.6) finish();
  }
  function rr(x, y, w, h, r) { g.beginPath(); g.moveTo(x + r, y); g.arcTo(x + w, y, x + w, y + h, r); g.arcTo(x + w, y + h, x, y + h, r); g.arcTo(x, y + h, x, y, r); g.arcTo(x, y, x + w, y, r); g.closePath(); }
  function finish() {
    const sc = score(), N = chart.notes.length, acc = (hits.p + hits.gr * 0.7 + hits.gd * 0.4) / N * 100; stop();
    const grade = sc >= 950000 ? 'S' : sc >= 850000 ? 'A' : sc >= 700000 ? 'B' : sc >= 500000 ? 'C' : 'D';
    const R = recs(), prev = R.mine[song.id] || 0, nb = sc > prev; if (nb && window.__rhythmSave) window.__rhythmSave(song.id, sc);
    const res = el.querySelector('.res'); res.querySelector('.gr').textContent = grade; res.querySelector('.sc').textContent = sc.toLocaleString('ko-KR') + '점';
    res.querySelector('.dt').textContent = `Perfect ${hits.p} · Great ${hits.gr} · Good ${hits.gd} · Miss ${hits.m} · 최대 콤보 ${hits.max}${hits.m === 0 ? ' · 풀콤보!' : ''} · 정확도 ${acc.toFixed(1)}%`;
    res.querySelector('.nb2').textContent = nb ? (prev ? `🎉 내 최고 기록 경신! (이전 ${prev.toLocaleString('ko-KR')}점)` : '🎉 첫 기록이에요!') : `내 최고 기록 ${prev.toLocaleString('ko-KR')}점`;
    const o = R.other[song.id]; res.querySelector('.vs').textContent = R.otherName ? (o ? `${R.otherName} 최고 ${o.toLocaleString('ko-KR')}점 · ${Math.max(sc, prev) > o ? '내가 이기는 중 😎' : Math.max(sc, prev) === o ? '동점!' : '조금만 더!'}` : `${R.otherName}은 아직 기록이 없어요`) : '';
    res.hidden = false; if (window.Sound && window.Sound.sfx) window.Sound.sfx(nb ? 'whee' : 'wish');
  }
  function open(cb) { if (!el) build(); onClose = cb || null; el.hidden = false; window.__fullUI = true; list(); }
  function close() { stop(); el.hidden = true; window.__fullUI = false; if (onClose) { const f = onClose; onClose = null; f(); } }
  window.openRhythm = open;
  window.__rhythmTest = { compose: id => compose(SONGS.find(s => s.id === id)), hitAt: () => { if (!playing) return; const t = now(); const n = chart.notes.find(n => !n.j && Math.abs(n.t - t) < 0.06); if (n) hit(n.lane); }, songs: SONGS };
})();
