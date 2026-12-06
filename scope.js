/* 우리의 작은 집 — 다락방 망원경: 끌어서 둘러보는 밤하늘 */
(function () {
  const SKY_W = 3200, SKY_H = 1600;
  let rnd = 20261203; const rand = () => (rnd = (rnd * 16807) % 2147483647) / 2147483647;
  const stars = [];
  for (let i = 0; i < 2600; i++) { const y = rand() * SKY_H; stars.push({ x: rand() * SKY_W, y, r: Math.pow(rand(), 3) * 2.6 + 0.6, p: rand() * 6.28, s: 0.6 + rand() * 1.8, c: ['#ffffff', '#dfe8ff', '#fff4dc', '#ffe0e8'][Math.floor(rand() * 4)] }); }
  /* 별자리: 실제 모양을 단순하게 옮김 */
  const CONS = [
    { name: '북두칠성', at: [620, 380], s: 1.4, pts: [[0, 0], [60, 10], [110, 30], [160, 48], [172, 108], [242, 118], [252, 58]], lines: [[0, 1], [1, 2], [2, 3], [3, 4], [4, 5], [5, 6], [6, 3]] },
    { name: '카시오페이아', at: [1380, 260], s: 1.4, pts: [[0, 40], [50, 100], [100, 50], [150, 110], [200, 30]], lines: [[0, 1], [1, 2], [2, 3], [3, 4]] },
    { name: '오리온', at: [2280, 620], s: 1.5, pts: [[0, 0], [130, -12], [48, 92], [66, 98], [84, 104], [12, 200], [140, 190], [66, -40]], lines: [[7, 0], [7, 1], [0, 2], [1, 4], [2, 3], [3, 4], [2, 5], [4, 6]] },
    { name: '백조자리', at: [1720, 760], s: 1.3, pts: [[100, 0], [100, 70], [100, 150], [100, 230], [20, 90], [180, 60]], lines: [[0, 1], [1, 2], [2, 3], [4, 1], [1, 5]] }
  ];
  const OUR = { x: 2760, y: 300 };   /* 민성 별·도경 별 */
  let el, cv, g, W = 0, H = 0, cx = 1600, cy = 700, raf = 0, shots = [], nextShot = 0, wished = 0, onClose = null, drag = null, vx = 0, vy = 0;

  function build() {
    el = document.createElement('div'); el.className = 'scope'; el.hidden = true;
    el.setAttribute('role', 'dialog'); el.setAttribute('aria-modal', 'true'); el.setAttribute('aria-label', '망원경으로 보는 밤하늘');
    el.innerHTML = '<canvas></canvas><p class="scopehint">끌어서 둘러보기 · 별똥별을 잡으면 소원을 적어요</p><button class="ghostbtn wlistb" type="button">우리 소원 보기</button><button class="btn scopeclose" type="button">망원경에서 눈 떼기</button>'
      + '<form class="wishf" hidden><p>별똥별을 잡았어요! 소원을 적어 주세요</p><textarea maxlength="200" rows="3" aria-label="소원" placeholder="예) 내년 겨울에도 같이 눈사람 만들기"></textarea><p class="werr" role="alert"></p><div class="wrow"><button type="button" class="ghostbtn wcancel">그냥 둘래요</button><button class="btn" type="submit">소원 빌기</button></div></form>'
      + '<div class="wlist" hidden role="dialog" aria-label="우리 소원"><div class="wl-in"><h3>우리 소원</h3><ul></ul><button class="btn wclose" type="button">닫기</button></div></div>';
    document.body.appendChild(el);
    cv = el.querySelector('canvas'); g = cv.getContext('2d');
    el.querySelector('.scopeclose').addEventListener('click', close);
    const wf = el.querySelector('.wishf'), wl = el.querySelector('.wlist');
    wf.querySelector('.wcancel').addEventListener('click', () => { wf.hidden = true; });
    wf.addEventListener('submit', async e => { e.preventDefault(); const ta = wf.querySelector('textarea'), text = ta.value.trim(); if (!text) { ta.focus(); return; }
      const b = wf.querySelector('[type=submit]'); b.disabled = true; wf.querySelector('.werr').textContent = '';
      try { if (window.__saveWish) await window.__saveWish(text); ta.value = ''; wf.hidden = true; if (window.Sound) window.Sound.sfx('wish'); if (window.__toast) window.__toast('소원을 별에 적어 두었어요'); }
      catch (err) { wf.querySelector('.werr').textContent = '저장하지 못했어요. 다시 해 주세요.'; }
      finally { b.disabled = false; } });
    el.querySelector('.wlistb').addEventListener('click', () => { const L = window.__wishList ? window.__wishList() : [];
      wl.querySelector('ul').innerHTML = L.length ? L.map(w => '<li><p></p><span></span></li>').join('') : '<li class="none">아직 적은 소원이 없어요. 별똥별을 잡아 보세요.</li>';
      wl.querySelectorAll('li').forEach((li, i) => { if (!L[i]) return; li.querySelector('p').textContent = L[i].text; li.querySelector('span').textContent = L[i].by + ' · ' + L[i].at; if (L[i].who) li.classList.add('by-' + L[i].who); if (L[i].isNew) { const b = document.createElement('b'); b.className = 'wnew'; b.textContent = 'NEW'; li.querySelector('p').prepend(b); } });
      wl.hidden = false; });
    wl.querySelector('.wclose').addEventListener('click', () => { wl.hidden = true; });
    const down = (x, y) => { drag = { x, y, cx, cy, t: performance.now(), moved: 0 }; vx = vy = 0; };
    const move = (x, y) => { if (!drag) return; const dx = x - drag.x, dy = y - drag.y; drag.moved = Math.max(drag.moved, Math.hypot(dx, dy)); const ncx = drag.cx - dx, ncy = drag.cy - dy; vx = ncx - cx; vy = ncy - cy; cx = ncx; cy = ncy; clampView(); };
    const up = (x, y) => { if (drag && drag.moved < 8) tap(x, y); drag = null; };
    cv.addEventListener('pointerdown', e => { cv.setPointerCapture(e.pointerId); down(e.clientX, e.clientY); });
    cv.addEventListener('pointermove', e => move(e.clientX, e.clientY));
    cv.addEventListener('pointerup', e => up(e.clientX, e.clientY));
    cv.addEventListener('pointercancel', () => { drag = null; });
    addEventListener('keydown', e => { if (el.hidden || /TEXTAREA|INPUT/.test((e.target && e.target.tagName) || '')) return; if (e.key === 'Escape') close(); const k = { ArrowLeft: [-40, 0], ArrowRight: [40, 0], ArrowUp: [0, -40], ArrowDown: [0, 40] }[e.key]; if (k) { cx += k[0]; cy += k[1]; clampView(); e.preventDefault(); } });
    addEventListener('resize', size);
  }
  function size() { if (!cv) return; const d = Math.min(2, devicePixelRatio || 1); W = innerWidth; H = innerHeight; cv.width = W * d; cv.height = H * d; cv.style.width = W + 'px'; cv.style.height = H + 'px'; g.setTransform(d, 0, 0, d, 0, 0); clampView(); }
  function clampView() { const R = lens(); cx = Math.max(R, Math.min(SKY_W - R, cx)); cy = Math.max(R, Math.min(SKY_H - R, cy)); }
  const lens = () => Math.min(W, H) * 0.46;
  function toScreen(x, y) { return [x - cx + W / 2, y - cy + H / 2]; }
  function tap(x, y) {
    for (const s of shots) { const [sx, sy] = toScreen(s.x, s.y); if (Math.hypot(x - sx, y - sy) < 70 && s.life > 0) { s.life = 0; wished++; if (window.Sound) window.Sound.sfx('wish'); if (window.__isGuest) { if (window.__toast) window.__toast('별똥별을 잡았어요! ✨'); return; } const wf = el.querySelector('.wishf'); wf.hidden = false; setTimeout(() => wf.querySelector('textarea').focus(), 30); return; } }
    const [ox, oy] = toScreen(OUR.x, OUR.y); if (Math.hypot(x - ox, y - oy) < 70 && window.__toast) window.__toast('민성 별과 도경 별, 늘 나란히 반짝여요');
  }
  function shoot(t) { const sx = cx + (Math.random() - 0.3) * W * 0.8, sy = cy - H * 0.35 + Math.random() * H * 0.2; shots.push({ x: sx, y: sy, vx: -(260 + Math.random() * 200), vy: 140 + Math.random() * 90, life: 1.4, t0: t }); }
  function draw(now) {
    raf = requestAnimationFrame(draw);
    const t = now / 1000;
    if (!drag && (Math.abs(vx) > 0.1 || Math.abs(vy) > 0.1)) { cx += vx; cy += vy; vx *= 0.92; vy *= 0.92; clampView(); }
    g.fillStyle = '#05060d'; g.fillRect(0, 0, W, H);
    const R = lens();
    g.save(); g.beginPath(); g.arc(W / 2, H / 2, R, 0, Math.PI * 2); g.clip();
    const sky = g.createLinearGradient(0, H / 2 - R, 0, H / 2 + R); sky.addColorStop(0, '#060b24'); sky.addColorStop(1, '#141a46'); g.fillStyle = sky; g.fillRect(0, 0, W, H);
    /* 은하수 */
    g.save(); g.translate(W / 2 - cx, H / 2 - cy);
    for (let i = 0; i < 26; i++) { const x = i * 130, y = 1300 - i * 42 + Math.sin(i) * 40; const rg = g.createRadialGradient(x, y, 0, x, y, 220); rg.addColorStop(0, 'rgba(170,160,255,.10)'); rg.addColorStop(1, 'rgba(170,160,255,0)'); g.fillStyle = rg; g.fillRect(x - 220, y - 220, 440, 440); }
    /* 별 */
    for (const s of stars) { const sx = s.x - cx + W / 2, sy = s.y - cy + H / 2; if (sx < -5 || sx > W + 5 || sy < -5 || sy > H + 5) continue;
      g.globalAlpha = 0.55 + 0.45 * Math.sin(t * s.s + s.p); g.fillStyle = s.c; g.beginPath(); g.arc(s.x, s.y, s.r, 0, Math.PI * 2); g.fill(); }
    g.globalAlpha = 1;
    /* 별자리 */
    g.font = '600 15px "Gowun Dodum", sans-serif'; g.textAlign = 'center';
    for (const c of CONS) { const P = c.pts.map(([x, y]) => [c.at[0] + x * c.s, c.at[1] + y * c.s]);
      g.strokeStyle = 'rgba(160,190,255,.35)'; g.lineWidth = 1.4; g.beginPath(); c.lines.forEach(([a, b]) => { g.moveTo(...P[a]); g.lineTo(...P[b]); }); g.stroke();
      P.forEach(([x, y], i) => { const tw = 0.8 + 0.2 * Math.sin(t * 2 + i); const rg = g.createRadialGradient(x, y, 0, x, y, 10); rg.addColorStop(0, `rgba(255,255,255,${tw})`); rg.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = rg; g.fillRect(x - 10, y - 10, 20, 20); g.fillStyle = '#fff'; g.beginPath(); g.arc(x, y, 2.6, 0, Math.PI * 2); g.fill(); });
      const mx = P.reduce((a, p) => a + p[0], 0) / P.length, my = Math.max(...P.map(p => p[1])) + 30; g.fillStyle = 'rgba(200,215,255,.85)'; g.fillText(c.name, mx, my); }
    /* 달 */
    { const mx = 300, my = 1150; const rg = g.createRadialGradient(mx, my, 40, mx, my, 160); rg.addColorStop(0, 'rgba(255,245,215,.35)'); rg.addColorStop(1, 'rgba(255,245,215,0)'); g.fillStyle = rg; g.fillRect(mx - 160, my - 160, 320, 320);
      g.fillStyle = '#fff3d6'; g.beginPath(); g.arc(mx, my, 70, 0, Math.PI * 2); g.fill(); g.fillStyle = 'rgba(200,185,150,.5)'; [[-20, -15, 14], [22, 10, 10], [-5, 28, 8], [30, -28, 6]].forEach(([x, y, r]) => { g.beginPath(); g.arc(mx + x, my + y, r, 0, Math.PI * 2); g.fill(); }); }
    /* 우리 별 */
    { const a = [OUR.x - 34, OUR.y], b = [OUR.x + 34, OUR.y + 6];
      [[a, '#ffd1dc', '민성 별'], [b, '#d6f5ff', '도경 별']].forEach(([[x, y], col, nm], i) => { const tw = 0.85 + 0.15 * Math.sin(t * 3 + i * 2); const rg = g.createRadialGradient(x, y, 0, x, y, 26); rg.addColorStop(0, col); rg.addColorStop(1, 'rgba(255,255,255,0)'); g.globalAlpha = tw; g.fillStyle = rg; g.fillRect(x - 26, y - 26, 52, 52); g.globalAlpha = 1; g.fillStyle = '#fff'; g.beginPath(); g.arc(x, y, 4, 0, Math.PI * 2); g.fill(); g.fillStyle = 'rgba(255,225,235,.9)'; g.fillText(nm, x, y + 34); });
      g.strokeStyle = 'rgba(255,170,190,.45)'; g.lineWidth = 1.2; g.beginPath(); g.moveTo(OUR.x, OUR.y - 26); g.bezierCurveTo(OUR.x - 30, OUR.y - 50, OUR.x - 34, OUR.y - 16, OUR.x, OUR.y - 4); g.bezierCurveTo(OUR.x + 34, OUR.y - 16, OUR.x + 30, OUR.y - 50, OUR.x, OUR.y - 26); g.stroke(); }
    /* 별똥별 */
    if (t > nextShot) { shoot(t); nextShot = t + 3 + Math.random() * 5; }
    shots = shots.filter(s => s.life > 0);
    for (const s of shots) { const dt = 1 / 60; s.x += s.vx * dt; s.y += s.vy * dt; s.life -= dt;
      const tail = g.createLinearGradient(s.x, s.y, s.x - s.vx * 0.25, s.y - s.vy * 0.25); tail.addColorStop(0, `rgba(255,255,255,${Math.min(1, s.life)})`); tail.addColorStop(1, 'rgba(255,255,255,0)');
      g.strokeStyle = tail; g.lineWidth = 2.6; g.beginPath(); g.moveTo(s.x, s.y); g.lineTo(s.x - s.vx * 0.25, s.y - s.vy * 0.25); g.stroke(); }
    g.restore();
    /* 렌즈 가장자리 어둡게 + 십자선 */
    const vg = g.createRadialGradient(W / 2, H / 2, R * 0.7, W / 2, H / 2, R); vg.addColorStop(0, 'rgba(0,0,0,0)'); vg.addColorStop(1, 'rgba(0,0,0,.65)'); g.fillStyle = vg; g.fillRect(0, 0, W, H);
    g.restore();
    g.strokeStyle = 'rgba(255,255,255,.12)'; g.lineWidth = 1; g.beginPath(); g.moveTo(W / 2 - 18, H / 2); g.lineTo(W / 2 + 18, H / 2); g.moveTo(W / 2, H / 2 - 18); g.lineTo(W / 2, H / 2 + 18); g.stroke();
    g.strokeStyle = '#2b2b38'; g.lineWidth = 14; g.beginPath(); g.arc(W / 2, H / 2, R + 7, 0, Math.PI * 2); g.stroke();
    g.strokeStyle = '#6b6b80'; g.lineWidth = 2; g.beginPath(); g.arc(W / 2, H / 2, R + 14, 0, Math.PI * 2); g.stroke();
  }
  function open(cb) { if (!el) build(); onClose = cb || null; el.hidden = false; el.querySelector('.wlistb').hidden = !!window.__isGuest; el.querySelector('.wishf').hidden = true; el.querySelector('.scopehint').textContent = window.__isGuest ? '끌어서 둘러보기 · 별똥별을 잡아 보세요' : '끌어서 둘러보기 · 별똥별을 잡으면 소원을 적어요'; size(); cx = OUR.x; cy = OUR.y + 10; clampView(); nextShot = performance.now() / 1000 + 1.5; cancelAnimationFrame(raf); raf = requestAnimationFrame(draw); el.querySelector('.scopeclose').focus(); }
  function close() { if (!el || el.hidden) return; el.hidden = true; cancelAnimationFrame(raf); if (onClose) onClose(); }
  window.openScope = open;
})();
