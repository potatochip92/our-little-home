/* 불 피우기 미니게임: 1) 파이어스틱을 빠르게 좌우로 긁어 불꽃 게이지를 채우고  2) 불씨가 가장 밝아질 때 "후~" 불어서 불을 키운다.
   window.openFireGame(onLit) — 성공하면 onLit(걸린 ms) */
(() => {
  const css = `.fgame{position:fixed;inset:0;z-index:85;background:radial-gradient(ellipse at 50% 70%,#2a1a14 0%,#0d0a12 70%);color:#fff3e0;display:flex;flex-direction:column;align-items:center;font-family:"Gowun Dodum",system-ui,sans-serif;padding:calc(env(safe-area-inset-top) + 14px) 14px calc(env(safe-area-inset-bottom) + 16px);touch-action:none;user-select:none;-webkit-user-select:none}
  .fgame[hidden]{display:none}.fgame h2{margin:4px 0 4px;font-size:21px;text-align:center}.fgame p{margin:0;color:#e8c9a8;font-size:15px;text-align:center;min-height:21px}
  .fgame canvas{flex:1;width:100%;max-width:460px;min-height:0;touch-action:none}
  .fgame .row2{display:flex;gap:10px;align-items:center;width:100%;max-width:460px}.fgame .bar{flex:1;height:14px;border-radius:999px;background:rgba(255,255,255,.12);overflow:hidden}.fgame .bar i{display:block;height:100%;width:0;background:linear-gradient(90deg,#ff7a1a,#ffd36b);border-radius:999px}
  .fgame button{font:inherit;cursor:pointer;border-radius:999px;border:0;padding:12px 22px;font-size:17px}.fgame .blow{background:#ff8a3a;color:#2a1208;font-weight:700;min-width:160px;margin-top:10px}.fgame .blow[hidden]{display:none}
  .fgame .x{background:rgba(255,255,255,.12);color:#fff3e0;padding:8px 14px;font-size:15px}.fgame .tm{font-variant-numeric:tabular-nums;color:#e8c9a8;font-size:14px;min-width:48px;text-align:right}`;
  let el, cv, g, raf = 0, st = null, onLit = null;
  function build() {
    const s = document.createElement('style'); s.textContent = css; document.head.appendChild(s);
    el = document.createElement('div'); el.className = 'fgame'; el.hidden = true; el.setAttribute('role', 'dialog'); el.setAttribute('aria-modal', 'true'); el.setAttribute('aria-label', '불 피우기');
    el.innerHTML = `<div class="row2" style="justify-content:space-between"><span class="tm">0.0초</span><button class="x" type="button">그만하기</button></div>
      <h2>파이어스틱으로 불을 켜 주세요 🔥</h2><p class="msg">막대를 손가락으로 빠르게 좌우로 긁어요!</p><canvas></canvas>
      <div class="row2"><span style="font-size:14px">불꽃</span><div class="bar"><i></i></div></div><button class="blow" type="button" hidden>후~ 불기</button>`;
    document.body.appendChild(el); cv = el.querySelector('canvas'); g = cv.getContext('2d');
    el.querySelector('.x').addEventListener('click', () => close(false));
    let last = null;
    cv.addEventListener('pointerdown', e => { e.preventDefault(); try { cv.setPointerCapture(e.pointerId); } catch (er) {} last = { x: e.clientX, t: performance.now(), dir: 0, v: 0 }; tap(e); });
    cv.addEventListener('pointermove', e => { if (!last || !st || st.stage !== 1) return; const now = performance.now(), dx = e.clientX - last.x, dt = Math.max(1, now - last.t), v = Math.abs(dx) / dt, dir = Math.sign(dx);
      const vv = Math.min(3, v); if (vv > 0.3) { if (!st.t0) st.t0 = now; st.heat = Math.min(100, st.heat + vv * Math.abs(dx) * 0.009); }   /* 빠르게 긁을수록 뜨거워짐, 천천히 긁으면 식는 속도를 못 따라감 */
      if (dir && last.dir && dir !== last.dir && last.v > 0.45) strike(Math.min(2.6, last.v), e); if (dir) last.dir = dir; last.v = last.v * 0.6 + v * 0.4; last.x = e.clientX; last.t = now; });
    const up = () => { last = null; }; cv.addEventListener('pointerup', up); cv.addEventListener('pointercancel', up);
    el.querySelector('.blow').addEventListener('click', blow);
  }
  const msg = t => { el.querySelector('.msg').textContent = t; };
  function local(e) { const r = cv.getBoundingClientRect(); return [(e.clientX - r.left) * (cv.width / r.width), (e.clientY - r.top) * (cv.height / r.height)]; }
  function tap(e) { if (!st || st.stage !== 1) return; st.heat = Math.min(100, st.heat + 1.2); const [x, y] = local(e); spark(x, y, 3, 0.6); if (!st.t0) st.t0 = performance.now(); }
  function strike(v, e) { if (!st.t0) st.t0 = performance.now(); st.heat = Math.min(100, st.heat + 1.5 * v); const [x, y] = local(e); spark(x, y, 6 + (v * 6 | 0), v); if (window.Sound) window.Sound.sfx('throw'); }
  function spark(x, y, n, v) { for (let k = 0; k < n; k++) st.sp.push({ x, y, vx: (Math.random() - 0.5) * 7 * v, vy: -Math.random() * 4 * v + 2.5, life: 1, hot: Math.random() < 0.5 }); }
  function blow() { if (!st || st.stage !== 2) return; const p = st.pulse; if (p > 0.78) { st.good++; st.glow = 1; msg(['좋아요! 한 번 더 🔥', '거의 다 왔어요! 🔥🔥', ''][st.good - 1] || ''); if (window.Sound) window.Sound.sfx('whee');
      if (st.good >= 3) { st.stage = 3; st.end = performance.now(); el.querySelector('.blow').hidden = true; msg('불이 붙었어요! 🔥'); setTimeout(() => close(true), 1500); } }
    else { st.bad++; st.ember = Math.max(0, st.ember - 0.34); msg(st.bad >= 3 ? '불씨가 꺼졌어요… 다시 긁어 볼까요?' : '너무 일러요! 불씨가 가장 밝을 때 불어요'); if (st.bad >= 3) { st.stage = 1; st.heat = 35; st.good = 0; st.bad = 0; el.querySelector('.blow').hidden = true; } } }
  function frame() {
    raf = requestAnimationFrame(frame); if (!st) return; const W = cv.width, H = cv.height, now = performance.now(), dt = Math.min(0.05, (now - (st.lt || now)) / 1000); st.lt = now;
    if (st.t0 && st.stage < 3) el.querySelector('.tm').textContent = ((now - st.t0) / 1000).toFixed(1) + '초';
    if (st.stage === 1) { if (st.heat < 100) st.heat = Math.max(0, st.heat - 12 * dt); if (st.heat >= 99.5) { st.stage = 2; st.ember = 1; msg('불씨가 붙었어요! 불씨가 가장 밝을 때 "후~" 불어요 (3번)'); el.querySelector('.blow').hidden = false; } }
    if (st.stage === 2) st.pulse = 0.5 + 0.5 * Math.sin(now / 1000 * (3.2 + st.good * 0.9));
    el.querySelector('.bar i').style.width = (st.stage === 1 ? st.heat : 100) + '%';
    g.clearRect(0, 0, W, H);
    const cx = W / 2, by = H * 0.72;
    /* 장작 + 부싯깃 둥지 */
    g.save(); g.translate(cx, by); [[-0.35, 0x6e4a30], [0.35, 0x5a3c28], [0, 0x7a5237]].forEach(([r, c]) => { g.save(); g.rotate(r); g.fillStyle = '#' + c.toString(16); g.fillRect(-W * 0.28, -10, W * 0.56, 20); g.restore(); });
    g.fillStyle = '#c9a26a'; for (let k = 0; k < 40; k++) { const a = k * 2.4, r = 22 + (k % 5) * 3; g.fillRect(Math.cos(a) * r - 1, -18 + Math.sin(a) * 8, 14, 2); } g.restore();
    /* 불씨·불꽃 */
    const heat = st.stage === 1 ? st.heat / 100 : 1, glow = st.stage === 2 ? st.ember * (0.35 + 0.65 * st.pulse) : st.stage === 3 ? 1 : heat * 0.6;
    if (glow > 0.02) { const gr = g.createRadialGradient(cx, by - 22, 2, cx, by - 22, 30 + glow * 70); gr.addColorStop(0, `rgba(255,210,120,${0.9 * glow})`); gr.addColorStop(0.4, `rgba(255,120,40,${0.5 * glow})`); gr.addColorStop(1, 'rgba(255,80,20,0)'); g.fillStyle = gr; g.beginPath(); g.arc(cx, by - 22, 30 + glow * 70, 0, 7); g.fill(); }
    if (st.stage === 2) { const R = 26 + 20 * st.pulse; g.strokeStyle = st.pulse > 0.78 ? 'rgba(140,255,140,.9)' : 'rgba(255,220,160,.45)'; g.lineWidth = 4; g.beginPath(); g.arc(cx, by - 22, R, 0, 7); g.stroke(); }
    const fl = st.stage === 3 ? 1 : st.stage === 2 ? 0.15 * st.good + st.glow * 0.2 : 0; st.glow = Math.max(0, (st.glow || 0) - dt * 1.5);
    if (fl > 0) for (let k = 0; k < 5; k++) { const h = (60 + k * 18) * fl * (0.85 + 0.15 * Math.sin(now / 90 + k)), w = 26 - k * 3, x = cx + (k - 2) * 10 + Math.sin(now / 130 + k) * 4; g.fillStyle = ['#ff6a1a', '#ff8a2a', '#ffb03a', '#ffd36b', '#fff2b0'][k]; g.beginPath(); g.moveTo(x - w, by - 18); g.quadraticCurveTo(x - w * 0.6, by - 18 - h * 0.6, x, by - 18 - h); g.quadraticCurveTo(x + w * 0.6, by - 18 - h * 0.6, x + w, by - 18); g.fill(); }
    /* 파이어스틱 (긁는 곳) */
    if (st.stage === 1) { const ry = H * 0.36; g.fillStyle = '#2a2a2e'; g.fillRect(cx - W * 0.36, ry - 9, W * 0.72, 18); g.fillStyle = '#8a8f96'; g.fillRect(cx - W * 0.33, ry - 6, W * 0.66, 12); g.fillStyle = '#c9ccd0'; g.fillRect(cx - W * 0.33, ry - 6, W * 0.66, 3);
      g.fillStyle = '#b5653c'; g.fillRect(cx - W * 0.42, ry - 13, W * 0.07, 26); g.fillStyle = 'rgba(255,243,224,.55)'; g.font = `${Math.round(W * 0.04)}px sans-serif`; g.textAlign = 'center'; g.fillText('← 여기를 빠르게 좌우로 긁기 →', cx, ry - 22); }
    /* 불똥 */
    st.sp = st.sp.filter(p => { p.vy += 9.8 * dt * 2; p.x += p.vx; p.y += p.vy; p.life -= dt * 1.8; if (p.life <= 0) return false; g.fillStyle = p.hot ? `rgba(255,240,180,${p.life})` : `rgba(255,150,50,${p.life})`; g.fillRect(p.x - 1.5, p.y - 1.5, 3, 3); return true; });
  }
  function fit() { const r = cv.getBoundingClientRect(); cv.width = Math.max(300, Math.round(r.width)); cv.height = Math.max(300, Math.round(r.height)); }
  function open(cb) { if (!el) build(); onLit = cb || null; el.hidden = false; st = { stage: 1, heat: 0, sp: [], good: 0, bad: 0, ember: 0, pulse: 0, glow: 0, t0: 0 };
    msg('막대를 손가락으로 빠르게 좌우로 긁어요!'); el.querySelector('.blow').hidden = true; el.querySelector('.tm').textContent = '0.0초'; requestAnimationFrame(() => { fit(); cancelAnimationFrame(raf); frame(); }); }
  function close(ok) { cancelAnimationFrame(raf); el.hidden = true; const ms = st && st.end && st.t0 ? st.end - st.t0 : 0; st = null; if (ok && onLit) onLit(ms); }
  addEventListener('resize', () => { if (el && !el.hidden) fit(); });
  window.openFireGame = open;
})();
