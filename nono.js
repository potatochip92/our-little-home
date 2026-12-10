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
    { id: 'mountain', t: '산', m: '갓바위 가는 길 ⛰️', c: '#3f7f48', g: ['......#...', '.....###..', '....#####.', '..#.######', '.###.#####', '#####.####', '######.###', '##########', '##########', '..........'] },
    /* 20×20 */
    { id: 'x20_pavilion', t: '영일대 해상누각', m: '우리가 시작된 곳, 영일대 🌊', c: '#c9455f', g: ['.........##.........', '........####........', '......########......', '....############....', '..################..', '.##################.', '....############....', '.....#..####..#.....', '.....##########.....', '.....#.#.##.#.#.....', '.....#.#.##.#.#.....', '.....##########.....', '...##############...', '....#..#....#..#....', '....#..#....#..#....', '.##.#..#.##.#..#.##.', '#..##..##..##..##..#', '....................', '..###...####...###..', '####################'] },
    { id: 'x20_fire', t: '모닥불', m: '불멍하면서 이야기하자 🔥', c: '#e0622a', g: ['.........#..........', '........##..........', '........###....#....', '.......####...##....', '..#....#####..##....', '..##..######.###....', '..###.###.##.###....', '...######.#######...', '...#####..##.####...', '...####....#.####...', '....###......###....', '....####....####....', '.....##########.....', '......########......', '.##..............##.', '.####..........####.', '...#####....#####...', '.....##########.....', '...#####....#####...', '.####..........####.'] },
    { id: 'x20_rose', t: '장미', m: '장미 아치 아래에서 🌹', c: '#d23a55', g: ['.......######.......', '.....###....###.....', '....##..####..##....', '...##.##....##.##...', '...#.##..##..##.#...', '...#.#..#..#..#.#...', '...#.##..##..##.#...', '...##.##....##.##...', '....##..####..##....', '.....###....###.....', '.......######.......', '.........##.........', '...###...##.....#...', '..#####..##...###...', '..######.##..#####..', '...#######..######..', '.....######.####....', '.........##.........', '.........##.........', '.........##.........'] },
    { id: 'x20_sunrise', t: '일출', m: '같이 해 뜨는 거 보러 가자 🌅', c: '#ef8a2a', g: ['.........##.........', '.........##.........', '....................', '.......######.......', '.....##########.....', '....############....', '...##############...', '...##############...', '##.##############.##', '...##############...', '####################', '....................', '..######....######..', '....................', '.....##########.....', '....................', '...####......####...', '....................', '.......#######......', '....................'] },
    { id: 'x20_bread', t: '식빵', m: '명덕빵앗간에서 처음 만난 날 🍞', c: '#c98a4a', g: ['....................', '.....##########.....', '...##############...', '..######....######..', '.####..........####.', '.###............###.', '.###............###.', '..##............##..', '..##...##..##...##..', '..##...##..##...##..', '..##............##..', '..##..##....##..##..', '..##...######...##..', '..##............##..', '..##............##..', '..##............##..', '..##............##..', '..################..', '..################..', '....................'] },
    { id: 'x20_summit', t: '산 정상', m: '다음 등산은 어디로 갈까 ⛰️', c: '#3f7f48', g: ['.............#......', '.............###....', '.............#####..', '.............#......', '............###.....', '...........#####....', '..........#######...', '.........###.#####..', '....#...####..#####.', '...###.####....#####', '..#########.....####', '.###########.....###', '############......##', '#############......#', '##############......', '###############.....', '################....', '#################...', '##################..', '####################'] },
    { id: 'x20_car', t: '드라이브', m: '드라이브 가자 🚗', c: '#3f7fd0', g: ['....................', '....................', '....................', '.......#########....', '......##...#...##...', '.....##....#....##..', '....##.....#.....##.', '..##################', '.###################', '####################', '####.###########.###', '####################', '.####...#####...####', '..#.###.......###...', '...#####.....#####..', '...#####.....#####..', '....###.......###...', '....................', '####################', '....................'] },
    { id: 'x20_letter', t: '편지', m: '편지 써 줄게 💌', c: '#d65a7a', g: ['....................', '####################', '##................##', '###..............###', '####............####', '######........######', '#######......#######', '########....########', '####################', '####################', '#......##.##.......#', '#.....#######......#', '#.....#######......#', '#......#####.......#', '#.......###........#', '#........#.........#', '####################', '....................', '....................', '....................'] },
    { id: 'x20_tree', t: '크리스마스 트리', m: '우리의 첫 크리스마스 🎄', c: '#2f8a4a', g: ['.........##.........', '........####........', '.........##.........', '.........##.........', '........####........', '.......######.......', '......###..###......', '.....##########.....', '.......######.......', '......########......', '.....###.##.###.....', '....############....', '......########......', '.....##########.....', '....###.####.###....', '...##############...', '..################..', '.........##.........', '.........##.........', '.......######.......'] },
    { id: 'x20_snowman', t: '눈사람', m: '눈 오면 같이 만들자 ⛄', c: '#5a8fc0', g: ['.......######.......', '.......######.......', '.....##########.....', '.......######.......', '......#.#..#.#......', '......########......', '......###..###......', '.......######.......', '.....##########.....', '....###.####.###....', '....#####..#####....', '...######..######...', '...##############...', '..#######..#######..', '..################..', '..#######..#######..', '..################..', '...##############...', '....############....', '......########......'] }
  ];
  let N = 10; const runs = s => { const r = []; let n = 0; for (const ch of s) { if (ch === '#') n++; else if (n) { r.push(n); n = 0; } } if (n) r.push(n); return r.length ? r : [0]; };
  PZ.forEach(p => { p.n = p.g.length; p.rows = p.g.map(runs); p.cols = [...Array(p.n)].map((_, x) => runs(p.g.map(r => r[x]).join(''))); });
  const fmt = ms => ms ? `${Math.floor(ms / 60000)}:${String(Math.floor(ms / 1000) % 60).padStart(2, '0')}` : '-';
  const css = `
  .nono{position:fixed;inset:0;z-index:80;background:#fff8ef;color:#3a2a22;display:flex;flex-direction:column;font-family:"Gowun Dodum",system-ui,sans-serif;padding:calc(env(safe-area-inset-top) + 10px) 12px calc(env(safe-area-inset-bottom) + 12px)}
  .nono[hidden]{display:none}.nono .nh{display:flex;align-items:center;gap:8px;margin-bottom:10px}.nono .nh h2{flex:1;margin:0;font-size:20px}
  .nono button{font:inherit;cursor:pointer}.nono .nb{border:1px solid #e6d6c6;background:#fff;border-radius:999px;padding:8px 14px;font-size:15px;color:#3a2a22}
  .nono .nb.on{background:#c9455f;border-color:#c9455f;color:#fff}.nono .tm{font-variant-numeric:tabular-nums;font-size:15px;color:#8a6a5a;min-width:44px;text-align:right}
  .nono .nl{display:grid;grid-template-columns:repeat(auto-fill,minmax(104px,1fr));gap:10px;overflow:auto;padding-bottom:20px}
  .nono .card{background:#fff;border:1px solid #eadccd;border-radius:14px;padding:10px;text-align:left;color:#3a2a22}
  .nono .nl h3{grid-column:1/-1;margin:8px 2px 0;font-size:16px;color:#8a5a4a}
  .nono .card .mini{display:grid;gap:1px;width:100%;aspect-ratio:1;background:#f1e7dc;border-radius:6px;overflow:hidden;margin-bottom:8px}
  .nono .card .mini i{background:#fff}.nono .card .q{display:flex;align-items:center;justify-content:center;width:100%;aspect-ratio:1;background:#f4ede4;border-radius:6px;margin-bottom:8px;font-size:40px;color:#c9b8a8}
  .nono .card b{display:block;font-size:15px}.nono .card small{display:block;color:#8a6a5a;font-size:12.5px;margin-top:3px}
  .nono .bw{flex:1;display:flex;flex-direction:column;align-items:flex-start;overflow:auto}.nono .bw>*{margin-left:auto;margin-right:auto}.nono .bw>.grid{margin-top:auto}.nono .bw>.win{margin-bottom:auto}
  .nono .g20 .cl{font-size:10px;line-height:1.1}.nono .g20 .cl.nrow{gap:3px;padding-right:3px}
  .nono .grid.pan{touch-action:auto}.nono .g20 .cl.ncol{position:sticky;top:0;z-index:2;background:#fff8ef}.nono .g20 .cl.nrow{position:sticky;left:0;z-index:2;background:#fff8ef}.nono .g20>.corner{position:sticky;top:0;left:0;z-index:3;background:#fff8ef}.nono .g20.zm .cl{font-size:13px}
  .nono .grid{display:grid;touch-action:none;user-select:none;-webkit-user-select:none}
  .nono .cl{display:flex;align-items:flex-end;justify-content:center;font-size:12px;color:#5a4a42;line-height:1.15;font-weight:700}
  .nono .cl.ncol{flex-direction:column;padding-bottom:3px}.nono .cl.nrow{justify-content:flex-end;gap:5px;padding-right:5px;align-items:center}
  .nono .cl.ok{color:#c9b8a8}
  .nono .cell{background:#fff;border-right:1px solid #e6d6c6;border-bottom:1px solid #e6d6c6;position:relative}
  .nono .cell.nf{background:#3a2a22}.nono .cell.nx::after{content:"";position:absolute;inset:22%;background:linear-gradient(45deg,transparent 45%,#c9a8a0 45%,#c9a8a0 55%,transparent 55%),linear-gradient(-45deg,transparent 45%,#c9a8a0 45%,#c9a8a0 55%,transparent 55%)}
  .nono .cell.b5{border-right:2px solid #8a6a5a}.nono .cell.r5{border-bottom:2px solid #8a6a5a}.nono .cell.nlf{border-left:2px solid #8a6a5a}.nono .cell.ntp{border-top:2px solid #8a6a5a}
  .nono .cell.hl{box-shadow:inset 0 0 0 999px rgba(201,69,95,.07)}
  .nono .cell.cur{outline:3px solid #e0384a;outline-offset:-3px;z-index:1}.nono .cell.anc{outline:3px solid #2f6fd0;outline-offset:-3px;z-index:1}.nono .cell.rng{box-shadow:inset 0 0 0 999px rgba(47,111,208,.18)}
  .nono .npad{display:flex;gap:18px;justify-content:center;align-items:center;width:100%;padding:8px 0 2px}
  .nono .nact{display:grid;grid-template-columns:repeat(2,54px);gap:8px}
  .nono .nact button{width:54px;height:50px;border-radius:12px;background:#fff;border:3px solid;font:inherit;font-size:22px;font-weight:700;color:#3a2a22;display:grid;place-items:center;line-height:1;padding:0}
  .nono .nact .r{border-color:#e0384a}.nono .nact .b{border-color:#2f6fd0}.nono .nact .b.arm{background:#dbe8ff}
  .nono .nact small{display:block;font-size:9.5px;font-weight:400;color:#6a5a52;margin-top:1px}
  .nono .dpad{display:grid;grid-template-columns:repeat(3,48px);grid-template-rows:repeat(3,48px);gap:4px}
  .nono .dpad button{border-radius:12px;border:1px solid #e0cdb8;background:#fff;font-size:20px;color:#5a4a42;touch-action:none;user-select:none;-webkit-user-select:none}
  .nono .dpad button:active{background:#f3e7da}.nono .dpad [data-d=u]{grid-column:2;grid-row:1}.nono .dpad [data-d=l]{grid-column:1;grid-row:2}.nono .dpad [data-d=r]{grid-column:3;grid-row:2}.nono .dpad [data-d=d]{grid-column:2;grid-row:3}
  .nono .nmsg{width:100%;text-align:center;font-size:12.5px;color:#2f6fd0;min-height:1.2em;margin-top:2px}
  .nono .tools{display:flex;gap:8px;justify-content:center;padding-top:10px;flex-wrap:wrap;flex:none;border-top:1px solid #efe2d4;background:#fff8ef}.nono .tools[hidden]{display:none}
  .nono .body{min-height:0}.nono .bw{-webkit-overflow-scrolling:touch}
  .nono .win{text-align:center;margin-top:14px}.nono .win b{display:block;font-size:20px;color:#c9455f}.nono .win p{margin:6px 0 0;color:#6a5a52}`;
  let el, cur = null, state = null, mode = 'f', t0 = 0, el0 = 0, zoom = false, timer = 0, done = false, onClose = null, drag = null;
  function build() {
    const st = document.createElement('style'); st.textContent = css; document.head.appendChild(st);
    el = document.createElement('div'); el.className = 'nono'; el.hidden = true; el.setAttribute('role', 'dialog'); el.setAttribute('aria-modal', 'true'); el.setAttribute('aria-label', '네모네모로직');
    el.innerHTML = `<div class="nh"><button class="nb" data-back type="button" hidden>← 목록</button><h2>🧩 네모네모로직</h2><span class="tm" aria-live="off"></span><button class="nb" data-close type="button">닫기</button></div><div class="body"></div><div class="tools" hidden></div>`;
    document.body.appendChild(el);
    el.querySelector('[data-close]').addEventListener('click', close);
    el.querySelector('[data-back]').addEventListener('click', list);
    addEventListener('keydown', e => { if (el.hidden) return; if (e.key === 'Escape') { close(); return; } if (!cur || done) return;
      const d = { ArrowUp: 'u', ArrowDown: 'd', ArrowLeft: 'l', ArrowRight: 'r' }[e.key]; if (d) { e.preventDefault(); moveCur(d); return; }
      const p = { z: 'f1', x: 'x1', a: 'fl', s: 'xl' }[e.key.toLowerCase()]; if (p) { e.preventDefault(); padAct(p); } });
  }
  const recs = () => (window.__nonoRecords ? window.__nonoRecords() : { mine: {}, other: {}, otherName: '' });
  function list() {
    saveProg(); cur = null; clearInterval(timer); el.querySelector('.tools').hidden = true; el.querySelector('[data-back]').hidden = true; el.querySelector('h2').textContent = '🧩 네모네모로직'; el.querySelector('.tm').textContent = '';
    const R = recs(), body = el.querySelector('.body'); body.className = 'body nl';
    let lastN = 0, no = 0;
    body.innerHTML = PZ.map((p, i) => { const mine = R.mine[p.id], oth = R.other[p.id], solved = mine || oth; let hd = ''; if (p.n !== lastN) { lastN = p.n; no = 0; hd = `<h3>${p.n}×${p.n}</h3>`; } no++; p.no = no;
      return hd + `<button class="card" type="button" data-i="${i}">${solved ? `<span class="mini" style="grid-template-columns:repeat(${p.n},1fr)">${p.g.join('').split('').map(ch => `<i style="${ch === '#' ? 'background:' + p.c : ''}"></i>`).join('')}</span>` : '<span class="q">?</span>'}
        <b>${solved ? p.t : no + '번 퍼즐'}</b>${prog(p) && !solved ? '<small>✏️ 풀던 중</small>' : ''}<small>나 ${fmt(mine)}${R.otherName ? ` · ${R.otherName} ${fmt(oth)}` : ''}</small></button>`; }).join('');
    body.querySelectorAll('[data-i]').forEach(b => b.addEventListener('click', () => play(+b.dataset.i)));
  }
  function play(i) {
    cur = PZ[i]; N = cur.n; state = [...Array(N * N)].fill(0); done = false; t0 = 0; el0 = 0; mode = 'f'; zoom = false; clearInterval(timer);
    const sv = prog(cur); if (sv && sv.s && sv.s.length === N * N) { state = sv.s; el0 = sv.t || 0; }
    el.querySelector('[data-back]').hidden = false; el.querySelector('h2').textContent = `${N}×${N} · ${cur.no || i + 1}번 퍼즐`; el.querySelector('.tm').textContent = fmt(el0) === '-' ? '0:00' : fmt(el0);
    draw(); }
  function draw() {
    const body0 = el.querySelector('.body'); body0.className = 'body bw';
    const vw = Math.min(innerWidth, 760) - 24, R = Math.max(...cur.rows.map(r => r.length)), C = Math.max(...cur.cols.map(c => c.length));
    let cs, LW, TH; if (N <= 10) { cs = Math.max(22, Math.min(40, Math.floor(vw / 13))); LW = cs * 3; TH = Math.max(cs * 3, 66); }
    else { const fz = zoom ? 15 : 11.5; LW = Math.max(40, Math.ceil(R * fz * 1.05 + 8)); TH = Math.max(40, Math.ceil(C * fz * 1.12 + 6)); cs = zoom ? 28 : Math.max(13, Math.min(30, Math.floor((vw - LW) / N))); }
    const body = el.querySelector('.body');
    let h = `<div class="grid${N > 10 ? ' g20' : ''}${mode === 'p' ? ' pan' : ''}${zoom ? ' zm' : ''}" style="grid-template-columns:${LW}px repeat(${N},${cs}px);grid-template-rows:${TH}px repeat(${N},${cs}px)"><div class="corner"></div>`;
    for (let x = 0; x < N; x++) h += `<div class="cl ncol" data-c="${x}">${cur.cols[x].map(n => `<span>${n}</span>`).join('')}</div>`;
    for (let y = 0; y < N; y++) { h += `<div class="cl nrow" data-r="${y}">${cur.rows[y].map(n => `<span>${n}</span>`).join('')}</div>`;
      for (let x = 0; x < N; x++) h += `<div class="cell${x % 5 === 4 ? ' b5' : ''}${y % 5 === 4 ? ' r5' : ''}${x === 0 ? ' nlf' : ''}${y === 0 ? ' ntp' : ''}" data-x="${x}" data-y="${y}"></div>`; }
    h += `</div><div class="win" hidden></div>`;
    const tb = el.querySelector('.tools'); tb.hidden = false; tb.innerHTML = `<button class="nb${mode === 'f' ? ' on' : ''}" data-m="f" type="button">■ 칠하기</button><button class="nb${mode === 'x' ? ' on' : ''}" data-m="x" type="button">✕ 표시</button>${N > 10 ? `<button class="nb${mode === 'p' ? ' on' : ''}" data-m="p" type="button">✋ 이동</button><button class="nb" data-zoom type="button">${zoom ? '🔍 작게' : '🔍 크게'}</button>` : ''}<button class="nb" data-reset type="button">처음부터</button>
      <div class="npad"><div class="nact"><button class="r" data-p="f1" type="button" aria-label="한 칸 칠하기">■<small>한 칸</small></button><button class="b" data-p="fl" type="button" aria-label="끝 칸 찍어 한 줄 칠하기">■<small>줄 칠</small></button><button class="r" data-p="x1" type="button" aria-label="한 칸 엑스">✕<small>한 칸</small></button><button class="b" data-p="xl" type="button" aria-label="끝 칸 찍어 한 줄 엑스">✕<small>줄 엑스</small></button></div>
      <div class="dpad"><button data-d="u" type="button" aria-label="위">▲</button><button data-d="l" type="button" aria-label="왼쪽">◀</button><button data-d="r" type="button" aria-label="오른쪽">▶</button><button data-d="d" type="button" aria-label="아래">▼</button></div></div><p class="nmsg" aria-live="polite"></p>`;
    body.innerHTML = h;
    tb.querySelectorAll('[data-m]').forEach(b => b.addEventListener('click', () => { mode = b.dataset.m; tb.querySelectorAll('[data-m]').forEach(z => z.classList.toggle('on', z === b)); body.querySelector('.grid').classList.toggle('pan', mode === 'p'); }));
    const zb = tb.querySelector('[data-zoom]'); if (zb) zb.addEventListener('click', () => { zoom = !zoom; if (zoom) mode = 'p'; else if (mode === 'p') mode = 'f'; draw(); });
    tb.querySelector('[data-reset]').addEventListener('click', () => { if (done) return; state.fill(0); el0 = 0; if (t0) t0 = performance.now(); saveProg(); paint(); });
    /* 방향키 + 네 가지 버튼 */
    tb.querySelectorAll('[data-d]').forEach(b => { let rt = 0, iv = 0; const go = () => moveCur(b.dataset.d);
      b.addEventListener('pointerdown', e => { e.preventDefault(); go(); rt = setTimeout(() => { iv = setInterval(go, 90); }, 320); });
      const stop = () => { clearTimeout(rt); clearInterval(iv); }; ['pointerup', 'pointerleave', 'pointercancel'].forEach(ev => b.addEventListener(ev, stop)); });
    tb.querySelectorAll('[data-p]').forEach(b => b.addEventListener('click', () => padAct(b.dataset.p)));
    const grid = body.querySelector('.grid');
    const cellAt = (cx, cy) => { const t = document.elementFromPoint(cx, cy); return t && t.classList && t.classList.contains('cell') ? t : null; };
    grid.addEventListener('pointerdown', e => { const c = e.target.closest('.cell'); if (!c || done || mode === 'p') return; e.preventDefault(); try { grid.setPointerCapture(e.pointerId); } catch (er) { }
      startT();
      cur2 = { x: +c.dataset.x, y: +c.dataset.y }; anchor = null; showCur();
      const k = +c.dataset.y * N + +c.dataset.x, want = mode === 'f' ? 1 : 2; drag = { v: state[k] === want ? 0 : want, axis: null, x: +c.dataset.x, y: +c.dataset.y }; set(k, drag.v); });
    grid.addEventListener('pointermove', e => { if (!drag) return; const c = cellAt(e.clientX, e.clientY); if (!c) return; const x = +c.dataset.x, y = +c.dataset.y;
      if (!drag.axis && (x !== drag.x || y !== drag.y)) drag.axis = x !== drag.x ? 'x' : 'y'; const k = (drag.axis === 'x' ? drag.y : y) * N + (drag.axis === 'y' ? drag.x : x); set(k, drag.v); });
    const end = () => { drag = null; }; grid.addEventListener('pointerup', end); grid.addEventListener('pointercancel', end);
    if (!cur2 || cur2.x >= N || cur2.y >= N) cur2 = { x: 0, y: 0 }; anchor = null; paint(); showCur();
  }
  /* 커서(빨간 테두리)와 줄 시작점(파란 테두리) */
  let cur2 = null, anchor = null;
  function startT() { if (!t0) { t0 = performance.now() - el0; timer = setInterval(() => { el.querySelector('.tm').textContent = fmt(performance.now() - t0); }, 500); } }
  function lineCells(a, b) { if (a.x !== b.x && a.y !== b.y) return null; const out = []; for (let y = Math.min(a.y, b.y); y <= Math.max(a.y, b.y); y++) for (let x = Math.min(a.x, b.x); x <= Math.max(a.x, b.x); x++) out.push(y * N + x); return out; }
  function showCur() { const msg = el.querySelector('.nmsg'), rng = anchor ? lineCells(anchor, cur2) : null;
    el.querySelectorAll('.cell').forEach(c => { const x = +c.dataset.x, y = +c.dataset.y, k = y * N + x; c.classList.toggle('cur', !!cur2 && x === cur2.x && y === cur2.y); c.classList.toggle('anc', !!anchor && x === anchor.x && y === anchor.y); c.classList.toggle('rng', !!rng && rng.includes(k)); });
    el.querySelectorAll('[data-p=fl],[data-p=xl]').forEach(b => b.classList.toggle('arm', !!anchor && b.dataset.p === anchor.p));
    if (msg) msg.textContent = anchor ? (rng ? '끝 칸으로 옮긴 뒤 같은 버튼을 한 번 더 누르세요' : '같은 가로줄이나 세로줄로 옮겨 주세요') : '';
    const cc = cur2 && el.querySelector(`.cell[data-x="${cur2.x}"][data-y="${cur2.y}"]`); if (cc && cc.scrollIntoView) cc.scrollIntoView({ block: 'nearest', inline: 'nearest' }); }
  function moveCur(d) { if (!cur || done) return; const dx = d === 'l' ? -1 : d === 'r' ? 1 : 0, dy = d === 'u' ? -1 : d === 'd' ? 1 : 0; cur2 = { x: Math.max(0, Math.min(N - 1, cur2.x + dx)), y: Math.max(0, Math.min(N - 1, cur2.y + dy)) }; showCur(); }
  function padAct(p) { if (!cur || done) return; startT(); const k = cur2.y * N + cur2.x;
    if (p === 'f1') { anchor = null; set(k, state[k] === 1 ? 0 : 1); }
    else if (p === 'x1') { anchor = null; set(k, state[k] === 2 ? 0 : 2); }
    else { const v = p === 'fl' ? 1 : 2;
      if (!anchor || anchor.p !== p) anchor = { x: cur2.x, y: cur2.y, p };
      else { const cells = lineCells(anchor, cur2); if (!cells) { showCur(); return; } anchor = null; cells.forEach(i => { if (v === 2 && state[i] === 1) return; state[i] = v; }); paint(); check(); saveProg(); } }
    showCur(); }
  const PK = p => 'olh_nono_prog_' + p.id;
  function prog(p) { try { return JSON.parse(localStorage.getItem(PK(p)) || 'null'); } catch (e) { return null; } }
  function saveProg() { if (!cur) return; try { if (done || !state.some(v => v)) localStorage.removeItem(PK(cur)); else localStorage.setItem(PK(cur), JSON.stringify({ s: state, t: t0 ? Math.round(performance.now() - t0) : el0 })); } catch (e) { } }
  function set(k, v) { if (state[k] === v) return; if (v === 2 && state[k] === 1) return; state[k] = v; paint(); check(); saveProg(); }
  const lineRuns = arr => runs(arr.map(v => v === 1 ? '#' : '.').join(''));
  function paint() { el.querySelectorAll('.cell').forEach(c => { const k = +c.dataset.y * N + +c.dataset.x; c.classList.toggle('nf', state[k] === 1); c.classList.toggle('nx', state[k] === 2); });
    for (let y = 0; y < N; y++) el.querySelector(`[data-r="${y}"]`).classList.toggle('ok', lineRuns(state.slice(y * N, y * N + N)).join() === cur.rows[y].join());
    for (let x = 0; x < N; x++) el.querySelector(`[data-c="${x}"]`).classList.toggle('ok', lineRuns([...Array(N)].map((_, y) => state[y * N + x])).join() === cur.cols[x].join()); }
  function check() {
    for (let y = 0; y < N; y++) if (lineRuns(state.slice(y * N, y * N + N)).join() !== cur.rows[y].join()) return;
    for (let x = 0; x < N; x++) if (lineRuns([...Array(N)].map((_, y) => state[y * N + x])).join() !== cur.cols[x].join()) return;
    done = true; clearInterval(timer); const ms = Math.round(performance.now() - t0); saveProg();
    el.querySelectorAll('.cell').forEach(c => { const k = +c.dataset.y * N + +c.dataset.x; c.classList.remove('nx'); if (state[k] === 1) { c.classList.remove('nf'); c.style.background = cur.c; } });
    const prev = recs().mine[cur.id], pb = !prev || ms < prev; if (pb && window.__nonoSave) window.__nonoSave(cur.id, ms);
    const w = el.querySelector('.win'); w.hidden = false; w.innerHTML = `<b>${cur.t}</b><p>${cur.m}</p><p>${fmt(ms)}${pb ? ' · 🏆 내 최고 기록!' : ` · 내 최고 ${fmt(prev)}`}</p>`;
    el.querySelector('h2').textContent = cur.t; if (window.Sound) window.Sound.sfx('wish');
  }
  function open(cb) { if (!el) build(); onClose = cb || null; el.hidden = false; list(); }
  function close() { saveProg(); clearInterval(timer); el.hidden = true; if (onClose) onClose(); }
  window.openNono = open;
})();
