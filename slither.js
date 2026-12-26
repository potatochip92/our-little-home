/* 슬리더링크 — 서재 책상에서 플레이. 점 사이 선을 이어 하나의 고리를 만들기. 숫자 = 그 칸을 둘러싼 선의 개수.
   기록: window.__slRecords() → { mine: {id: ms}, other: {id: ms}, otherName }, window.__slSave(id, ms) */
(() => {
  const RAW = [[5,5,"1.0...20.0.2...10.112.1.1","000001000001010001000000011110|000000110000101110100010100010"],[5,5,"0.0..232.32.1.121..2..1.1","000000100110110000001111100000|000000011011100001100001000000"],[5,5,".12....1311121...1..11.0.","111000001000110000001100000000|100100100010101000101000000000"],[5,5,".23321.....12.122.0.13...","110100010100111100000000001000|101110100001101000011000011000"],[7,7,"....31.022..1....011.1..00.1..3.0........3.00010.","00011000010100010011100000000010000010101000001010000000|00010100001010000100000101000001011100010000111100000000"],[7,7,".0.2.10...211.1.201..0.2...20..1.01.....01321..1.","00001000001000011000001100110000000001000011000001111111|00001100000101000100010000010001000100010010000110000001"],[7,7,"..0.0....00...2..1..02..2.00.0...111..0...2.1..12","00000000000000010000010110000000000000011100000001111111|00000000000000000110000010001000100010001000000110000001"],[7,7,"21.1.13.....223....1...00.1.20..20...331....0.0..","11111110000001100011010001000000100101000001010000000000|10000001100000100100100010000100100010000111100000000000"],[10,10,"21...111.3.0..0.0..210......2..0...3..0..0...3.0.....01....031....0..01.22..000...01.........0....0.","11111111110000000001000000001000000111000000010000100001000010000000001110000000000110000000000000000000000000|10000000001100000000101000000010010000100000100000100000100010000010000100000000101000000000000000000000000000"],[10,10,".3..1..11...3...00.....00.0..1.1.....0.10.2..00..1..11...101..1...2..20.121.1..1..02..0...0.0.3....0","01111111110110000000001000000000000000000010000000000000000000000001000000011011000100000000000000000000100000|01000000001000100000010010000000100100000001000100000010001000000100010001101000101000000000110000000001100000"],[10,10,"...11.121.10.0...1..1....11.1..0.1...1..1......1.0.....0.10.2.23......0..01110...0.0..0.....0.......","11111111000000000000000000000000001111000000111000000000000010010000000110111000000000000000000000000000000000|10000000100100000001001000000010010001000000100000010001000000100001011001000000000000000000000000000000000000"],[10,10,"...1..1.2.1.12....232.11..01.1.0...0.031...0.01...10....2...2..32.000..1.........0...23....232...00.","00001111000000000011111100001100000000100000000010000000110000011100001001100000100001100000100110001101100000|00001000100000010000011000000010010000000010100000001001000001000010010000000010001000001000000100010110100000"],[10,10,".0.1.211....1123...1.2...1..0..20....0.1.1.0.0.0...3.......1...2321.0..1..01..11000...01..00......0.","00001111110000110000001111000001000000001000000000110000000011001000001111011000000000011000000000010000000000|00001000001000000100010010000000101000000001100000000010010000000110001100001000000010010000000001100000000000"],[10,10,"..0...00..0110.00..02..20..1..2.....13.0...0......10..1..0.1..0..1.0.1.0.0...2..1..01.2.....1.1.3...","00000000000000000000011000000010010001000000100000000000101000000100000000000010000001110000000110001111111000|00000000000000000000000101000000010001001100100001011001000011001010000000010100000001001000010000010000001000"],[10,10,"..0....31...0..21...000.21.02....1..0...0..0.....1.....3.00...0.2.000.00.2210.0..0.2....01.0..21.1..","00000001000000011000000000001000001000010000100000000001000000000100000000100000000101000000001000000001001111|00000001100000001001000000010001000001000001000001000010000001000100000100001000010000010001011000100011010001"],[10,10,"1.0....0.03...121.....2013.0.02.3.0..0...3..1....0.1.001.....0...112102.0..2.1..3..0..1....1.122.0..","00000100001001100000011001000011100100001010010000010001110000000000000000111100100011000010000100001111100000|00000110000110100100001000010000000010010000111001000001000000010010000000100100010000000100001000010000100000"],[10,10,"0.22111..2.12..0.001...10......0......0...13...0..0.0..000......1...03..0..3.1.2....1...3....0..0.1.","00011111110010000000000000000000110000000001000000000100000100000000010000010001000010110000000000100000000000|00010000001001000000010010000000100001000001000100000010000100001000001000001000011100100000000011000000000000"]];
  const PZ = RAW.map(([r, c, g, s], i) => ({ id: 'sl' + (i + 1), r, c, g, h: s.split('|')[0], v: s.split('|')[1] }));
  const fmt = ms => ms ? `${Math.floor(ms / 60000)}:${String(Math.floor(ms / 1000) % 60).padStart(2, '0')}` : '-';
  const css = `
  .sl{position:fixed;inset:0;z-index:80;background:#fff8ef;color:#3a2a22;display:flex;flex-direction:column;font-family:"Gowun Dodum",system-ui,sans-serif;padding:calc(env(safe-area-inset-top) + 10px) 12px calc(env(safe-area-inset-bottom) + 12px)}
  .sl[hidden]{display:none}
  .sl .nh{display:flex;align-items:center;gap:8px;margin-bottom:10px}
  .sl .nh h2{flex:1;margin:0;font-size:20px}
  .sl button{font:inherit;cursor:pointer}
  .sl .nb{border:1px solid #e6d6c6;background:#fff;border-radius:999px;padding:8px 14px;font-size:15px;color:#3a2a22}
  .sl .nb.on{background:#c9455f;border-color:#c9455f;color:#fff}
  .sl .tm{font-variant-numeric:tabular-nums;font-size:15px;color:#8a6a5a;min-width:44px;text-align:right}
  .sl .nl{display:grid;grid-template-columns:repeat(auto-fill,minmax(104px,1fr));gap:10px;overflow:auto;padding-bottom:20px}
  .sl .card{background:#fff;border:1px solid #eadccd;border-radius:14px;padding:10px;text-align:left;color:#3a2a22}
  .sl .nl h3{grid-column:1/-1;margin:8px 2px 0;font-size:16px;color:#8a5a4a}
  .sl .card .mini{display:grid;gap:1px;width:100%;aspect-ratio:1;background:#f1e7dc;border-radius:6px;overflow:hidden;margin-bottom:8px}
  .sl .card .mini i{background:#fff}
  .sl .card .q{display:flex;align-items:center;justify-content:center;width:100%;aspect-ratio:1;background:#f4ede4;border-radius:6px;margin-bottom:8px;font-size:40px;color:#c9b8a8}
  .sl .card b{display:block;font-size:15px}
  .sl .card small{display:block;color:#8a6a5a;font-size:12.5px;margin-top:3px}
  .sl .bw>.win{margin-bottom:auto}
  .sl .cell.nlf{border-left:2px solid #8a6a5a}
  .sl .tools{display:flex;gap:8px;justify-content:center;padding-top:10px;flex-wrap:wrap;flex:none;border-top:1px solid #efe2d4;background:#fff8ef}
  .sl .tools[hidden]{display:none}
  .sl .body{min-height:0}
  .sl .win{text-align:center;margin-top:14px}
  .sl .win b{display:block;font-size:20px;color:#c9455f}
  .sl .win p{margin:6px 0 0;color:#6a5a52}
  .sl .sbw{flex:1;display:flex;flex-direction:column;align-items:center;justify-content:center;overflow:auto;padding:6px 0}
  .sl svg.sg{touch-action:none;user-select:none;-webkit-user-select:none;display:block}
  .sl .sg .dot{fill:#3a2a22}.sl .sg .ck{font-weight:700;fill:#3a2a22;text-anchor:middle;dominant-baseline:central;font-family:inherit}
  .sl .sg .ck.ok{fill:#c9b8a8}.sl .sg .ck.bad{fill:#e0384a}
  .sl .sg .ln{stroke:#c9455f;stroke-linecap:round}.sl .sg .xx{stroke:#b9a89a;stroke-linecap:round}
  .sl .sg.won .ln{stroke:#3f7f48}
  .sl .shelp{font-size:12.5px;color:#8a6a5a;text-align:center;margin:8px 12px 0;line-height:1.5}
  .sl .card svg{display:block;width:100%;aspect-ratio:1;background:#f4ede4;border-radius:6px;margin-bottom:8px}`;
  let el, cur = null, st = null, t0 = 0, el0 = 0, timer = 0, done = false, onClose = null, undo = [];
  const recs = () => (window.__slRecords ? window.__slRecords() : { mine: {}, other: {}, otherName: '' });
  const PK = p => 'olh_sl_prog_' + p.id;
  const prog = p => { try { return JSON.parse(localStorage.getItem(PK(p)) || 'null'); } catch (e) { return null; } };
  function saveProg() { if (!cur) return; try { if (done || !st.some(v => v)) localStorage.removeItem(PK(cur)); else localStorage.setItem(PK(cur), JSON.stringify({ s: st, t: t0 ? Math.round(performance.now() - t0) : el0 })); } catch (e) {} }
  /* 선 번호: 가로선 h(r,c) = r*C+c (r 0..R), 세로선 v(r,c) = (R+1)*C + r*(C+1)+c */
  const nE = p => (p.r + 1) * p.c + p.r * (p.c + 1);
  const hI = (p, r, c) => r * p.c + c, vI = (p, r, c) => (p.r + 1) * p.c + r * (p.c + 1) + c;
  const solArr = p => (p.h + p.v).split('').map(Number);
  function build() {
    const s = document.createElement('style'); s.textContent = css; document.head.appendChild(s);
    el = document.createElement('div'); el.className = 'sl'; el.hidden = true; el.setAttribute('role', 'dialog'); el.setAttribute('aria-modal', 'true'); el.setAttribute('aria-label', '슬리더링크');
    el.innerHTML = `<div class="nh"><button class="nb" data-back type="button" hidden>← 목록</button><h2>🔗 슬리더링크</h2><span class="tm" aria-live="off"></span><button class="nb" data-close type="button">닫기</button></div><div class="body"></div><div class="tools" hidden></div>`;
    document.body.appendChild(el);
    el.querySelector('[data-close]').addEventListener('click', close);
    el.querySelector('[data-back]').addEventListener('click', list);
    addEventListener('keydown', e => { if (el.hidden) return; if (e.key === 'Escape') { close(); return; } if (cur && !done && (e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'z') { e.preventDefault(); doUndo(); } });
  }
  function loopSvg(p, arr, color) { const R = p.r, C = p.c, u = 100 / (Math.max(R, C) + 1), ox = (100 - C * u) / 2, oy = (100 - R * u) / 2; let d = '';
    for (let r = 0; r <= R; r++) for (let c = 0; c < C; c++) if (arr[hI(p, r, c)] === 1) d += `M${ox + c * u} ${oy + r * u}h${u}`;
    for (let r = 0; r < R; r++) for (let c = 0; c <= C; c++) if (arr[vI(p, r, c)] === 1) d += `M${ox + c * u} ${oy + r * u}v${u}`;
    return `<svg viewBox="0 0 100 100" aria-hidden="true"><path d="${d}" stroke="${color}" stroke-width="${u * 0.22}" stroke-linecap="round" fill="none"/></svg>`; }
  function list() {
    saveProg(); cur = null; clearInterval(timer); el.querySelector('.tools').hidden = true; el.querySelector('[data-back]').hidden = true; el.querySelector('h2').textContent = '🔗 슬리더링크'; el.querySelector('.tm').textContent = '';
    const Rc = recs(), body = el.querySelector('.body'); body.className = 'body nl'; let last = '', no = 0;
    body.innerHTML = `<p class="shelp" style="grid-column:1/-1;margin:0 0 4px">점과 점 사이를 이어서 <b>끊기지 않는 고리 하나</b>를 만들어요. 칸의 숫자는 그 칸 네 변 중 선이 지나가는 개수예요.</p>` + PZ.map((p, i) => { const mine = Rc.mine[p.id], oth = Rc.other[p.id], solved = mine || oth, k = p.r + '×' + p.c; let hd = ''; if (k !== last) { last = k; no = 0; hd = `<h3>${k}${p.r === 5 ? ' · 쉬움' : p.r === 7 ? ' · 보통' : ' · 어려움'}</h3>`; } no++; p.no = no;
      return hd + `<button class="card" type="button" data-i="${i}">${solved ? loopSvg(p, solArr(p), '#3f7f48') : '<span class="q">?</span>'}<b>${no}번 퍼즐</b>${prog(p) && !solved ? '<small>✏️ 풀던 중</small>' : ''}<small>나 ${fmt(mine)}${Rc.otherName ? ` · ${Rc.otherName} ${fmt(oth)}` : ''}</small></button>`; }).join('');
    body.querySelectorAll('[data-i]').forEach(b => b.addEventListener('click', () => play(+b.dataset.i)));
  }
  let U = 40, PAD = 18;
  function play(i) {
    cur = PZ[i]; st = Array(nE(cur)).fill(0); undo = []; done = false; t0 = 0; el0 = 0; clearInterval(timer);
    const sv = prog(cur); if (sv && sv.s && sv.s.length === st.length) { st = sv.s; el0 = sv.t || 0; }
    el.querySelector('[data-back]').hidden = false; el.querySelector('h2').textContent = `${cur.r}×${cur.c} · ${cur.no || i + 1}번`; el.querySelector('.tm').textContent = el0 ? fmt(el0) : '0:00';
    const body = el.querySelector('.body'); body.className = 'body sbw';
    const vw = Math.min(innerWidth, 720) - 24, vh = innerHeight - 220; U = Math.max(24, Math.min(64, Math.floor(Math.min((vw - PAD * 2) / cur.c, (vh - PAD * 2) / cur.r)))); PAD = Math.round(U * 0.45);
    const W = cur.c * U + PAD * 2, H = cur.r * U + PAD * 2;
    body.innerHTML = `<svg class="sg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}"><g class="lines"></g><g class="clues"></g><g class="dots"></g></svg><div class="win" hidden></div><p class="shelp">선을 누르면 <b>선 → ✕ → 빈칸</b> 순서로 바뀌어요. 점에서 점으로 끌면 선이 한 번에 이어져요.</p>`;
    const svg = body.querySelector('svg'); let d = '', c2 = '';
    for (let r = 0; r <= cur.r; r++) for (let c = 0; c <= cur.c; c++) d += `<circle class="dot" cx="${PAD + c * U}" cy="${PAD + r * U}" r="${Math.max(2.5, U * 0.07)}"/>`;
    for (let r = 0; r < cur.r; r++) for (let c = 0; c < cur.c; c++) { const k = cur.g[r * cur.c + c]; if (k !== '.') c2 += `<text class="ck" data-k="${r * cur.c + c}" x="${PAD + c * U + U / 2}" y="${PAD + r * U + U / 2}" font-size="${Math.round(U * 0.5)}">${k}</text>`; }
    svg.querySelector('.dots').innerHTML = d; svg.querySelector('.clues').innerHTML = c2;
    const tb = el.querySelector('.tools'); tb.hidden = false; tb.innerHTML = `<button class="nb" data-undo type="button">↶ 되돌리기</button><button class="nb" data-reset type="button">처음부터</button>`;
    tb.querySelector('[data-undo]').addEventListener('click', doUndo);
    tb.querySelector('[data-reset]').addEventListener('click', () => { if (done || !st.some(v => v)) return; undo.push(st.slice()); st.fill(0); el0 = 0; if (t0) t0 = performance.now(); saveProg(); paint(); });
    bindPointer(svg); paint();
    if (solved()) { t0 = performance.now() - el0; check(); } /* 예전에 다 풀었는데 완료되지 않았던 판 */
  }
  /* 누른 위치에서 가장 가까운 선 */
  function edgeAt(x, y) { const gx = (x - PAD) / U, gy = (y - PAD) / U; let best = -1, bd = 0.42;
    const rr = Math.round(gy), cc = Math.floor(gx); if (rr >= 0 && rr <= cur.r && cc >= 0 && cc < cur.c) { const dd = Math.abs(gy - rr); if (dd < bd) { bd = dd; best = hI(cur, rr, cc); } }
    const r2 = Math.floor(gy), c3 = Math.round(gx); if (r2 >= 0 && r2 < cur.r && c3 >= 0 && c3 <= cur.c) { const dd = Math.abs(gx - c3); if (dd < bd) { bd = dd; best = vI(cur, r2, c3); } }
    return best; }
  function vertAt(x, y) { const gx = (x - PAD) / U, gy = (y - PAD) / U, r = Math.round(gy), c = Math.round(gx); if (r < 0 || r > cur.r || c < 0 || c > cur.c) return null; return Math.hypot(gx - c, gy - r) < 0.38 ? { r, c } : null; }
  function between(a, b) { if (a.r === b.r && Math.abs(a.c - b.c) === 1) return hI(cur, a.r, Math.min(a.c, b.c)); if (a.c === b.c && Math.abs(a.r - b.r) === 1) return vI(cur, Math.min(a.r, b.r), a.c); return -1; }
  function bindPointer(svg) { let dn = null;
    const pt = e => { const b = svg.getBoundingClientRect(); return { x: (e.clientX - b.left) * (svg.viewBox.baseVal.width / b.width), y: (e.clientY - b.top) * (svg.viewBox.baseVal.height / b.height) }; };
    svg.addEventListener('pointerdown', e => { if (done) return; e.preventDefault(); const p = pt(e); dn = { p, v: vertAt(p.x, p.y), drag: false, saved: false, val: 1 }; try { svg.setPointerCapture(e.pointerId); } catch (er) {} });
    svg.addEventListener('pointermove', e => { if (!dn || done) return; const p = pt(e);
      if (!dn.drag && Math.hypot(p.x - dn.p.x, p.y - dn.p.y) > U * 0.35) { dn.drag = true; if (!dn.v) { const vv = vertAt(dn.p.x, dn.p.y) || { r: Math.round((dn.p.y - PAD) / U), c: Math.round((dn.p.x - PAD) / U) }; dn.v = vv; } }
      if (!dn.drag) return; const v = vertAt(p.x, p.y); if (!v || (dn.v && v.r === dn.v.r && v.c === dn.v.c)) return;
      const k = dn.v ? between(dn.v, v) : -1;
      if (k >= 0) { if (!dn.saved) { undo.push(st.slice()); dn.saved = true; dn.val = st[k] === 1 ? 0 : 1; } startT(); st[k] = dn.val; paint(); check(); }
      dn.v = v; });
    const up = e => { if (!dn) return; if (!dn.drag && !done) { const k = edgeAt(dn.p.x, dn.p.y); if (k >= 0) { undo.push(st.slice()); startT(); st[k] = (st[k] + 1) % 3; paint(); check(); } } if (dn.saved || !dn.drag) saveProg(); dn = null; };
    svg.addEventListener('pointerup', up); svg.addEventListener('pointercancel', () => { dn = null; }); }
  function doUndo() { if (done || !undo.length) return; st = undo.pop(); paint(); saveProg(); }
  function startT() { if (!t0) { t0 = performance.now() - el0; timer = setInterval(() => { el.querySelector('.tm').textContent = fmt(performance.now() - t0); }, 500); } }
  function paint() { const svg = el.querySelector('svg.sg'); if (!svg) return; let ln = '', xx = '', sw = Math.max(3, U * 0.12), xs = U * 0.1;
    const seg = (k, x1, y1, x2, y2) => { if (st[k] === 1) ln += `<line class="ln" x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" stroke-width="${sw}"/>`;
      else if (st[k] === 2) { const mx = (x1 + x2) / 2, my = (y1 + y2) / 2; xx += `<path class="xx" d="M${mx - xs} ${my - xs}L${mx + xs} ${my + xs}M${mx + xs} ${my - xs}L${mx - xs} ${my + xs}" stroke-width="${Math.max(1.5, U * 0.05)}"/>`; } };
    for (let r = 0; r <= cur.r; r++) for (let c = 0; c < cur.c; c++) seg(hI(cur, r, c), PAD + c * U, PAD + r * U, PAD + (c + 1) * U, PAD + r * U);
    for (let r = 0; r < cur.r; r++) for (let c = 0; c <= cur.c; c++) seg(vI(cur, r, c), PAD + c * U, PAD + r * U, PAD + c * U, PAD + (r + 1) * U);
    svg.querySelector('.lines').innerHTML = xx + ln;
    svg.querySelectorAll('.ck').forEach(t => { const k = +t.dataset.k, r = Math.floor(k / cur.c), c = k % cur.c, n = [hI(cur, r, c), hI(cur, r + 1, c), vI(cur, r, c), vI(cur, r, c + 1)].filter(e => st[e] === 1).length, want = +t.textContent;
      t.classList.toggle('ok', n === want); t.classList.toggle('bad', n > want); }); }
  const MSG = ['하나로 이어졌어요 💞', '우리처럼 끊기지 않는 고리 🔗', '완벽해요! ✨', '역시 최고야 🏆'];
  /* 완성 판정: 저장된 정답과 비교하지 않고 규칙으로 본다 (답이 여러 개인 판도 있음). 숫자가 모두 맞고, 끊기거나 갈라지지 않은 고리 하나면 완성 */
  function solved() { const { r: R, c: C, g } = cur, on = k => st[k] === 1;
    for (let r = 0; r < R; r++) for (let c = 0; c < C; c++) { const q = g[r * C + c]; if (q !== '.' && [hI(cur, r, c), hI(cur, r + 1, c), vI(cur, r, c), vI(cur, r, c + 1)].filter(on).length !== +q) return false; }
    const near = Array.from({ length: (R + 1) * (C + 1) }, () => []), join = (a, b) => { near[a].push(b); near[b].push(a); }; let total = 0, first = -1;
    for (let r = 0; r <= R; r++) for (let c = 0; c <= C; c++) { const a = r * (C + 1) + c; if (c < C && on(hI(cur, r, c))) { join(a, a + 1); total++; first = a; } if (r < R && on(vI(cur, r, c))) { join(a, a + C + 1); total++; first = a; } }
    if (first < 0 || near.some(n => n.length && n.length !== 2)) return false;
    let prev = -1, at = first, len = 0; do { const nx = near[at][0] === prev ? near[at][1] : near[at][0]; prev = at; at = nx; len++; } while (at !== first && len <= total);
    return len === total; }
  function check() { if (!solved()) return;
    done = true; clearInterval(timer); const ms = Math.round(performance.now() - t0); saveProg();
    st = st.map(v => v === 1 ? 1 : 0); paint(); el.querySelector('svg.sg').classList.add('won');
    if (window.__solved) window.__solved(); const prev = recs().mine[cur.id], pb = !prev || ms < prev; if (pb && window.__slSave) window.__slSave(cur.id, ms);
    const w = el.querySelector('.win'); w.hidden = false; w.innerHTML = `<b>완성!</b><p>${MSG[(cur.no || 1) % MSG.length]}</p><p>${fmt(ms)}${pb ? ' · 🏆 내 최고 기록!' : ` · 내 최고 ${fmt(prev)}`}</p>`;
    if (window.Sound) window.Sound.sfx('wish'); }
  function open(cb) { if (!el) build(); onClose = cb || null; el.hidden = false; list(); }
  function close() { saveProg(); clearInterval(timer); el.hidden = true; if (onClose) onClose(); }
  window.openSlither = open;
})();
