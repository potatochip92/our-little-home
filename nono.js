/* 네모네모로직 — 서재 책상 위 책을 열면 플레이. 풀면 둘의 추억 그림이 나옴.
   기록: window.__nonoRecords() → { mine: {id: ms}, other: {id: ms}, otherName }, window.__nonoSave(id, ms) */
(() => {
  const PZ = [
    { id: 'heart', t: '영일대 하트', m: '2025. 12. 19. 영일대에서 시작 ❤️', c: '#e2475a', g: ['.##....##.', '####..####', '##########', '##########', '##########', '.########.', '..######..', '...####...', '....##....', '..........'] },
    { id: 'bird', t: '뱁새', m: '우리 뱁새 🐦', c: '#a8734a', g: ['..........', '...####...', '..######..', '.##.#####.', '#########.', '.#######..', '..#######.', '...######.', '....#..#..', '..........'] },
    { id: 'coffee', t: '커피', m: '커피 한 잔 하자 ☕', c: '#6e4a30', g: ['..#..#....', '...#..#...', '..........', '########..', '#......###', '#......#.#', '#......###', '.######...', '..####....', '##########'] },
    { id: 'lighthouse', t: '등대', m: '바다 많이 보러 가자 🌊', c: '#3f7fd0', g: ['....##....', '...####...', '...#..#...', '...####...', '....##....', '...####...', '...#..#...', '..######..', '..#....#..', '##########'] },
    { id: 'wine', t: '와인', m: '말벡, 코르크·오크 향 🍷', c: '#7a1f2e', g: ['..######..', '..#....#..', '..######..', '..######..', '...####...', '....##....', '....##....', '....##....', '..######..', '..........'] },
    { id: 'dog', t: '멍멍이', m: '우리 집 강아지 🐶', c: '#d08a3a', g: ['##......##', '###....###', '##.####.##', '#.######.#', '.##.##.##.', '.########.', '.###..###.', '..#.##.#..', '...####...', '..........'] },
    { id: 'whale', t: '고래', m: '같이 바다 보러 가자 🐋', c: '#2f6fa8', g: ['......#.#.', '.......#..', '...######.', '..########', '.###.#####', '##########', '#########.', '.#######..', '#.#####...', '##........'] },
    { id: 'house', t: '우리 집', m: '우리의 작은 집 🏠', c: '#8a5a3c', g: ['....##....', '...####...', '..######..', '.########.', '##########', '.#......#.', '.#.##...#.', '.#.##.###.', '.#.##.###.', '.########.'] },
    { id: 'star', t: '별', m: '영천에 별 보러 가자 ⭐', c: '#e0a81a', g: ['....##....', '....##....', '...####...', '##########', '.########.', '..######..', '..######..', '.###..###.', '.##....##.', '#........#'] },
    { id: 'mountain', t: '산', m: '갓바위 가는 길 ⛰️', c: '#3f7f48', g: ['......#...', '.....###..', '....#####.', '..#.######', '.###.#####', '#####.####', '######.###', '##########', '##########', '..........'] }
  ];
  const N = 10, runs = s => { const r = []; let n = 0; for (const ch of s) { if (ch === '#') n++; else if (n) { r.push(n); n = 0; } } if (n) r.push(n); return r.length ? r : [0]; };
  PZ.forEach(p => { p.rows = p.g.map(runs); p.cols = [...Array(N)].map((_, x) => runs(p.g.map(r => r[x]).join(''))); });
  const fmt = ms => ms ? `${Math.floor(ms / 60000)}:${String(Math.floor(ms / 1000) % 60).padStart(2, '0')}` : '-';
  const css = `
  .nono{position:fixed;inset:0;z-index:80;background:#fff8ef;color:#3a2a22;display:flex;flex-direction:column;font-family:"Gowun Dodum",system-ui,sans-serif;padding:calc(env(safe-area-inset-top) + 10px) 12px calc(env(safe-area-inset-bottom) + 12px)}
  .nono[hidden]{display:none}.nono .nh{display:flex;align-items:center;gap:8px;margin-bottom:10px}.nono .nh h2{flex:1;margin:0;font-size:20px}
  .nono button{font:inherit;cursor:pointer}.nono .nb{border:1px solid #e6d6c6;background:#fff;border-radius:999px;padding:8px 14px;font-size:15px;color:#3a2a22}
  .nono .nb.on{background:#c9455f;border-color:#c9455f;color:#fff}.nono .tm{font-variant-numeric:tabular-nums;font-size:15px;color:#8a6a5a;min-width:44px;text-align:right}
  .nono .nl{display:grid;grid-template-columns:repeat(auto-fill,minmax(104px,1fr));gap:10px;overflow:auto;padding-bottom:20px}
  .nono .card{background:#fff;border:1px solid #eadccd;border-radius:14px;padding:10px;text-align:left;color:#3a2a22}
  .nono .card .mini{display:grid;grid-template-columns:repeat(10,1fr);gap:1px;width:100%;aspect-ratio:1;background:#f1e7dc;border-radius:6px;overflow:hidden;margin-bottom:8px}
  .nono .card .mini i{background:#fff}.nono .card .q{display:flex;align-items:center;justify-content:center;width:100%;aspect-ratio:1;background:#f4ede4;border-radius:6px;margin-bottom:8px;font-size:40px;color:#c9b8a8}
  .nono .card b{display:block;font-size:15px}.nono .card small{display:block;color:#8a6a5a;font-size:12.5px;margin-top:3px}
  .nono .bw{flex:1;display:flex;flex-direction:column;align-items:center;justify-content:center;overflow:auto}
  .nono .grid{display:grid;touch-action:none;user-select:none;-webkit-user-select:none}
  .nono .cl{display:flex;align-items:flex-end;justify-content:center;font-size:12px;color:#5a4a42;line-height:1.15;font-weight:700}
  .nono .cl.ncol{flex-direction:column;padding-bottom:3px}.nono .cl.nrow{justify-content:flex-end;gap:5px;padding-right:5px;align-items:center}
  .nono .cl.ok{color:#c9b8a8}
  .nono .cell{background:#fff;border-right:1px solid #e6d6c6;border-bottom:1px solid #e6d6c6;position:relative}
  .nono .cell.nf{background:#3a2a22}.nono .cell.nx::after{content:"";position:absolute;inset:22%;background:linear-gradient(45deg,transparent 45%,#c9a8a0 45%,#c9a8a0 55%,transparent 55%),linear-gradient(-45deg,transparent 45%,#c9a8a0 45%,#c9a8a0 55%,transparent 55%)}
  .nono .cell.b5{border-right:2px solid #8a6a5a}.nono .cell.r5{border-bottom:2px solid #8a6a5a}.nono .cell.nlf{border-left:2px solid #8a6a5a}.nono .cell.ntp{border-top:2px solid #8a6a5a}
  .nono .cell.hl{box-shadow:inset 0 0 0 999px rgba(201,69,95,.07)}
  .nono .tools{display:flex;gap:8px;justify-content:center;margin-top:14px;flex-wrap:wrap}
  .nono .win{text-align:center;margin-top:14px}.nono .win b{display:block;font-size:20px;color:#c9455f}.nono .win p{margin:6px 0 0;color:#6a5a52}`;
  let el, cur = null, state = null, mode = 'f', t0 = 0, timer = 0, done = false, onClose = null, drag = null;
  function build() {
    const st = document.createElement('style'); st.textContent = css; document.head.appendChild(st);
    el = document.createElement('div'); el.className = 'nono'; el.hidden = true; el.setAttribute('role', 'dialog'); el.setAttribute('aria-modal', 'true'); el.setAttribute('aria-label', '네모네모로직');
    el.innerHTML = `<div class="nh"><button class="nb" data-back type="button" hidden>← 목록</button><h2>🧩 네모네모로직</h2><span class="tm" aria-live="off"></span><button class="nb" data-close type="button">닫기</button></div><div class="body"></div>`;
    document.body.appendChild(el);
    el.querySelector('[data-close]').addEventListener('click', close);
    el.querySelector('[data-back]').addEventListener('click', list);
    addEventListener('keydown', e => { if (e.key === 'Escape' && !el.hidden) close(); });
  }
  const recs = () => (window.__nonoRecords ? window.__nonoRecords() : { mine: {}, other: {}, otherName: '' });
  function list() {
    cur = null; clearInterval(timer); el.querySelector('[data-back]').hidden = true; el.querySelector('h2').textContent = '🧩 네모네모로직'; el.querySelector('.tm').textContent = '';
    const R = recs(), body = el.querySelector('.body'); body.className = 'body nl';
    body.innerHTML = PZ.map((p, i) => { const mine = R.mine[p.id], oth = R.other[p.id], solved = mine || oth;
      return `<button class="card" type="button" data-i="${i}">${solved ? `<span class="mini">${p.g.join('').split('').map(ch => `<i style="${ch === '#' ? 'background:' + p.c : ''}"></i>`).join('')}</span>` : '<span class="q">?</span>'}
        <b>${solved ? p.t : (i + 1) + '번 퍼즐'}</b><small>나 ${fmt(mine)}${R.otherName ? ` · ${R.otherName} ${fmt(oth)}` : ''}</small></button>`; }).join('');
    body.querySelectorAll('[data-i]').forEach(b => b.addEventListener('click', () => play(+b.dataset.i)));
  }
  function play(i) {
    cur = PZ[i]; state = [...Array(N * N)].fill(0); done = false; t0 = 0; mode = 'f'; clearInterval(timer);
    el.querySelector('[data-back]').hidden = false; el.querySelector('h2').textContent = `${i + 1}번 퍼즐`; el.querySelector('.tm').textContent = '0:00';
    const body = el.querySelector('.body'); body.className = 'body bw';
    const vw = Math.min(innerWidth, 560) - 24, cs = Math.max(22, Math.min(40, Math.floor(vw / 13))), LW = cs * 3, TH = Math.max(cs * 3, 66);
    let h = `<div class="grid" style="grid-template-columns:${LW}px repeat(${N},${cs}px);grid-template-rows:${TH}px repeat(${N},${cs}px)"><div></div>`;
    for (let x = 0; x < N; x++) h += `<div class="cl ncol" data-c="${x}">${cur.cols[x].map(n => `<span>${n}</span>`).join('')}</div>`;
    for (let y = 0; y < N; y++) { h += `<div class="cl nrow" data-r="${y}">${cur.rows[y].map(n => `<span>${n}</span>`).join('')}</div>`;
      for (let x = 0; x < N; x++) h += `<div class="cell${x % 5 === 4 ? ' b5' : ''}${y % 5 === 4 ? ' r5' : ''}${x === 0 ? ' nlf' : ''}${y === 0 ? ' ntp' : ''}" data-x="${x}" data-y="${y}"></div>`; }
    h += `</div><div class="tools"><button class="nb on" data-m="f" type="button">■ 칠하기</button><button class="nb" data-m="x" type="button">✕ 표시</button><button class="nb" data-reset type="button">처음부터</button></div><div class="win" hidden></div>`;
    body.innerHTML = h;
    body.querySelectorAll('[data-m]').forEach(b => b.addEventListener('click', () => { mode = b.dataset.m; body.querySelectorAll('[data-m]').forEach(z => z.classList.toggle('on', z === b)); }));
    body.querySelector('[data-reset]').addEventListener('click', () => { if (done) return; state.fill(0); paint(); });
    const grid = body.querySelector('.grid');
    const cellAt = (cx, cy) => { const t = document.elementFromPoint(cx, cy); return t && t.classList && t.classList.contains('cell') ? t : null; };
    grid.addEventListener('pointerdown', e => { const c = e.target.closest('.cell'); if (!c || done) return; e.preventDefault(); grid.setPointerCapture(e.pointerId);
      if (!t0) { t0 = performance.now(); timer = setInterval(() => { el.querySelector('.tm').textContent = fmt(performance.now() - t0); }, 500); }
      const k = +c.dataset.y * N + +c.dataset.x, want = mode === 'f' ? 1 : 2; drag = { v: state[k] === want ? 0 : want, axis: null, x: +c.dataset.x, y: +c.dataset.y }; set(k, drag.v); });
    grid.addEventListener('pointermove', e => { if (!drag) return; const c = cellAt(e.clientX, e.clientY); if (!c) return; const x = +c.dataset.x, y = +c.dataset.y;
      if (!drag.axis && (x !== drag.x || y !== drag.y)) drag.axis = x !== drag.x ? 'x' : 'y'; const k = (drag.axis === 'x' ? drag.y : y) * N + (drag.axis === 'y' ? drag.x : x); set(k, drag.v); });
    const end = () => { drag = null; }; grid.addEventListener('pointerup', end); grid.addEventListener('pointercancel', end);
    paint();
  }
  function set(k, v) { if (state[k] === v) return; if (v === 2 && state[k] === 1) return; state[k] = v; paint(); check(); }
  const lineRuns = arr => runs(arr.map(v => v === 1 ? '#' : '.').join(''));
  function paint() { el.querySelectorAll('.cell').forEach(c => { const k = +c.dataset.y * N + +c.dataset.x; c.classList.toggle('nf', state[k] === 1); c.classList.toggle('nx', state[k] === 2); });
    for (let y = 0; y < N; y++) el.querySelector(`[data-r="${y}"]`).classList.toggle('ok', lineRuns(state.slice(y * N, y * N + N)).join() === cur.rows[y].join());
    for (let x = 0; x < N; x++) el.querySelector(`[data-c="${x}"]`).classList.toggle('ok', lineRuns([...Array(N)].map((_, y) => state[y * N + x])).join() === cur.cols[x].join()); }
  function check() {
    for (let y = 0; y < N; y++) if (lineRuns(state.slice(y * N, y * N + N)).join() !== cur.rows[y].join()) return;
    for (let x = 0; x < N; x++) if (lineRuns([...Array(N)].map((_, y) => state[y * N + x])).join() !== cur.cols[x].join()) return;
    done = true; clearInterval(timer); const ms = Math.round(performance.now() - t0);
    el.querySelectorAll('.cell').forEach(c => { const k = +c.dataset.y * N + +c.dataset.x; c.classList.remove('nx'); if (state[k] === 1) { c.classList.remove('nf'); c.style.background = cur.c; } });
    const prev = recs().mine[cur.id], pb = !prev || ms < prev; if (pb && window.__nonoSave) window.__nonoSave(cur.id, ms);
    const w = el.querySelector('.win'); w.hidden = false; w.innerHTML = `<b>${cur.t}</b><p>${cur.m}</p><p>${fmt(ms)}${pb ? ' · 🏆 내 최고 기록!' : ` · 내 최고 ${fmt(prev)}`}</p>`;
    el.querySelector('h2').textContent = cur.t; if (window.Sound) window.Sound.sfx('wish');
  }
  function open(cb) { if (!el) build(); onClose = cb || null; el.hidden = false; list(); }
  function close() { clearInterval(timer); el.hidden = true; if (onClose) onClose(); }
  window.openNono = open;
})();
