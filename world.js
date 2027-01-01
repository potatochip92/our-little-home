/* 행복한 우리집 — 3D 마당(2027 새해: 붉은 양의 해)과 2층 집 (three.js r128) */
window.makeWorld = function (o) {
  const T = window.THREE;
  if (!T) return null;
  const el = o.el, cv = el.querySelector('#cv'), labels = el.querySelector('#labels');
  /* 화질 단계 (느린 PC 자동 대응): 0 기본 · 1 해상도 조금 낮춤 · 2 해상도 1배 + 가벼운 재질·계단현상 보정 끔 · 3 해상도 더 낮춤
     느리면 그리면서 단계를 올리고 저장 → 다음에 들어올 땐 처음부터 그 단계로 시작 */
  const QK = 'olh_q'; let qLv = 0; try { qLv = Math.max(0, Math.min(3, +localStorage.getItem(QK) || 0)); } catch (e) {}
  if (/[?&]hq\b/.test(location.search)) { qLv = 0; try { localStorage.removeItem(QK); } catch (e) {} }   /* 주소 뒤에 ?hq 붙이면 원래 화질로 초기화 */
  if (qLv >= 2 && !T.__lam) { const L = T.MeshLambertMaterial; T.__lam = 1;
    T.MeshStandardMaterial = class extends L { constructor(p) { p = Object.assign({}, p || {}); ['roughness', 'metalness', 'roughnessMap', 'metalnessMap', 'envMapIntensity', 'normalMap', 'normalScale', 'bumpMap', 'bumpScale', 'displacementMap', 'flatShading'].forEach(k => delete p[k]); super(p); } }; }
  let r;
  try { r = new T.WebGLRenderer({ canvas: cv, antialias: qLv < 2, powerPreference: 'high-performance' }); } catch (e) { return null; }
  const basePR = Math.min(window.devicePixelRatio || 1, matchMedia('(pointer: coarse)').matches ? 1.5 : 2);
  const qPR = () => [basePR, Math.min(basePR, 1.25), Math.min(basePR, 1), Math.min(basePR, 0.75)][qLv];
  r.setPixelRatio(qPR());
  /* 폰에서 다른 앱을 다녀오면 그래픽 메모리가 날아가 바닥이 새까맣고 얼굴이 하얗게 비는 일이 있음 → 복구되면 새로 불러옴 */
  cv.addEventListener('webglcontextlost', e => { e.preventDefault(); }, false);
  /* 그림 상태 점검: 정해진 색을 칠한 작은 그림을 몰래 그려 보고 색이 맞는지 확인.
     틀리면(그림이 깨진 상태) 새로고침 1번, 그래도 깨지면 무서운 화면 대신 안내만 보여 줌 */
  const texOK = () => { let ok = true; try {
      const c = document.createElement('canvas'); c.width = c.height = 4; const g = c.getContext('2d'); g.fillStyle = 'rgb(200,120,40)'; g.fillRect(0, 0, 4, 4);
      const tx = new T.CanvasTexture(c), s2 = new T.Scene(), geo = new T.PlaneGeometry(2, 2), mt = new T.MeshBasicMaterial({ map: tx }); s2.add(new T.Mesh(geo, mt));
      const oc = new T.OrthographicCamera(-1, 1, 1, -1, 0, 2); oc.position.z = 1; const rt = new T.WebGLRenderTarget(2, 2), px = new Uint8Array(4), prev = r.getRenderTarget();
      r.setRenderTarget(rt); r.clear(); r.render(s2, oc); r.readRenderTargetPixels(rt, 0, 0, 1, 1, px); r.setRenderTarget(prev);
      ok = Math.abs(px[0] - 200) < 45 && Math.abs(px[1] - 120) < 45 && Math.abs(px[2] - 40) < 45;
      rt.dispose(); tx.dispose(); geo.dispose(); mt.dispose(); } catch (e) { ok = true; } return ok; };
  let texBad = false;
  const texGuard = () => { if (document.hidden || texBad) return; let lost = false; try { lost = r.getContext().isContextLost(); } catch (e) {} if (!lost && texOK()) return;
    let last = 0; try { last = +sessionStorage.getItem('olh_txr') || 0; } catch (e) {}
    if (Date.now() - last > 90000) { try { sessionStorage.setItem('olh_txr', String(Date.now())); } catch (e) {} location.reload(); return; }
    texBad = true; cv.style.visibility = 'hidden'; labels.style.visibility = 'hidden';
    const d = document.createElement('div'); d.style.cssText = 'position:absolute;inset:0;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:12px;background:linear-gradient(#8fd0ff,#cdeeff);color:#3a2a22;font-size:15px;text-align:center;padding:24px;z-index:5';
    d.innerHTML = '<div style="font-size:40px">🏡</div><div>집을 그리다가 잠깐 문제가 생겼어요.<br>새로고침하면 다시 그려 드려요.</div>';
    const b = document.createElement('button'); b.type = 'button'; b.textContent = '새로고침'; b.style.cssText = 'padding:10px 22px;border-radius:999px;border:0;background:#c8506a;color:#fff;font-size:15px';
    b.onclick = () => { try { sessionStorage.removeItem('olh_txr'); } catch (e) {} location.reload(); }; d.appendChild(b); el.appendChild(d); };
  setTimeout(texGuard, 2500); setInterval(texGuard, 30000);
  document.addEventListener('visibilitychange', () => { if (!document.hidden) setTimeout(texGuard, 1200); });
  document.addEventListener('visibilitychange', () => { try { if (!document.hidden && r.getContext().isContextLost()) setTimeout(() => { if (r.getContext().isContextLost()) location.reload(); }, 1500); } catch (e) {} });
  cv.addEventListener('webglcontextrestored', () => { try { sessionStorage.setItem('olh_ctx', String(Date.now())); } catch (e) {} location.reload(); }, false);
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const sc = new T.Scene();
  const NEWY = {};   /* 2027 정미년(붉은 양의 해) 새해 꾸미기 */
  const bgc = document.createElement('canvas'); bgc.width = 2; bgc.height = 256;
  { const g = bgc.getContext('2d'), gr = g.createLinearGradient(0, 0, 0, 256);
    gr.addColorStop(0, '#3f8fe0'); gr.addColorStop(0.55, '#7dbcf0'); gr.addColorStop(0.85, '#bfe2fa'); gr.addColorStop(1, '#e8f5ff'); g.fillStyle = gr; g.fillRect(0, 0, 2, 256); }
  sc.background = new T.CanvasTexture(bgc);
  sc.fog = new T.Fog(0xcfe7f8, 60, 170);
  const cam = new T.PerspectiveCamera(48, 1, 0.1, 300);

  const hemi = new T.HemisphereLight(0xeaf4ff, 0x4f6a45, 0.75); sc.add(hemi);
  const sun = new T.DirectionalLight(0xfff6e0, 0.95); sun.position.set(-30, 40, 25); sc.add(sun);
  const RAIN = { lv: 0, want: 0, skyT: 0 };   /* 비: 0~1 (app.js가 날짜·시간으로 정해서 넘겨 줌) */
  const warm2 = new T.PointLight(0xffc98a, 0.15, 22); warm2.position.set(10, 5, 6); sc.add(warm2);

  const M = (c, e, ei) => new T.MeshStandardMaterial({ color: c, roughness: 0.85, emissive: e || 0, emissiveIntensity: ei || 0 });
  const FM = c => new T.MeshStandardMaterial({ color: c, roughness: 0.9, flatShading: true });
  const B = c => new T.MeshBasicMaterial({ color: c });
  const add = (g, m, x, y, z, parent) => { const k = new T.Mesh(g, m); k.position.set(x, y, z); (parent || sc).add(k); return k; };
  const box = (w, h, d, m, x, y, z, p) => add(new T.BoxGeometry(w, h, d), m, x, y, z, p);
  const flat = m => { m.rotation.x = -Math.PI / 2; return m; };
  const F = [0, 3.5, 7.0];            /* 1층·2층·다락 바닥 높이 */
  const HX0 = -10, HX1 = 10, HZ0 = -16, HZ1 = -6, HW = 20, HD = 10, HCZ = -11;   /* 집 바깥 경계 */
  /* floor 값 2는 다락과 옥상이 같이 씀 (높이가 같음). 다락방 벽 밖이면 옥상 */
  const onRoof = (x, z, f) => f === 2 && x < 200 && !(x > -3 && x < 3 && z > -15.7 && z < -11.5);
  const onBalc = (x, z, f) => f === 1 && x < 200 && z > -6.2;   /* 2층 왼쪽 발코니·가운데 테라스 (집 앞면 HZ1=-6 바깥) */
  const insideHouse = (x, z) => x > HX0 && x < HX1 && z > HZ0 && z < HZ1;

  /* 땅·잔디·디딤돌 */
  const grassTex = (base, rx, stripes) => { const c = document.createElement('canvas'); c.width = c.height = 256; const g = c.getContext('2d'); g.fillStyle = base; g.fillRect(0, 0, 256, 256);
    if (stripes) for (let k = 0; k < 4; k++) { g.fillStyle = k % 2 ? 'rgba(255,255,255,.06)' : 'rgba(0,40,0,.05)'; g.fillRect(k * 64, 0, 64, 256); }
    let r = 3; const R = () => ((r = (r * 9301 + 49297) % 233280) / 233280); for (let k = 0; k < 1400; k++) { const x = R() * 256, y = R() * 256, v = R(); g.strokeStyle = v < 0.5 ? 'rgba(40,90,40,.35)' : 'rgba(190,230,150,.35)'; g.lineWidth = 1; g.beginPath(); g.moveTo(x, y); g.lineTo(x + (R() - 0.5) * 3, y - 3 - R() * 4); g.stroke(); }
    const t = new T.CanvasTexture(c); t.wrapS = t.wrapT = T.RepeatWrapping; t.repeat.set(rx, rx); return t; };
  flat(add(new T.PlaneGeometry(320, 177.5), new T.MeshStandardMaterial({ map: grassTex('#5d7a52', 60), roughness: 1 }), 0, 0, -71.25));   /* 집 땅은 대문 앞(z≈17.5)까지, 그 앞은 바닷가 산책로 맵 */
  flat(add(new T.PlaneGeometry(36, 38), new T.MeshStandardMaterial({ map: grassTex('#77a065', 9, true), roughness: 1 }), 0, 0.01, -1));
  /* 판석 길: 모양·색이 조금씩 다른 돌 + 사이사이 잔디 */
  for (let i = 0; i < 9; i++) for (let k = 0; k < 2; k++) { const sh = new T.Shape(), n = 7, rr = 0.36 + ((i * 7 + k * 3) % 5) * 0.03; for (let q = 0; q < n; q++) { const a = q / n * Math.PI * 2, r2 = rr * (0.85 + ((i * 13 + q * 7 + k) % 5) * 0.05); q ? sh.lineTo(Math.cos(a) * r2 * 1.15, Math.sin(a) * r2) : sh.moveTo(Math.cos(a) * r2 * 1.15, Math.sin(a) * r2); }
    const st = add(new T.ExtrudeGeometry(sh, { depth: 0.04, bevelEnabled: true, bevelThickness: 0.02, bevelSize: 0.03, bevelSegments: 1 }), M([0xb3a898, 0xa89c8a, 0xc0b6a6, 0x9e9282][(i + k) % 4]), (k ? 0.42 : -0.42) + (i % 2 ? 0.1 : -0.1), 0.02, 15.2 - i * 2.2 + (k ? 0.3 : -0.3)); st.rotation.set(-Math.PI / 2, 0, i * 0.7 + k); }

  /* ───── 집: 넓은 2층 평지붕 + 다락방 (가로 20 × 세로 10) ───── */
  const WALL = M(0xe6dccb), WOOD = M(0xa8734a), DARKW = M(0x6e4a30), DARK = M(0x3a3a40), GLASS = new T.MeshStandardMaterial({ map: (() => { const c = document.createElement('canvas'); c.width = 128; c.height = 128; const g = c.getContext('2d'); const gr = g.createLinearGradient(0, 0, 0, 128); gr.addColorStop(0, '#cfe8f8'); gr.addColorStop(0.55, '#8fc3e6'); gr.addColorStop(1, '#6fa6cf'); g.fillStyle = gr; g.fillRect(0, 0, 128, 128); g.fillStyle = 'rgba(255,255,255,.45)'; g.beginPath(); g.moveTo(20, 0); g.lineTo(52, 0); g.lineTo(10, 128); g.lineTo(-22, 128); g.fill(); g.fillStyle = 'rgba(255,255,255,.25)'; g.beginPath(); g.moveTo(66, 0); g.lineTo(76, 0); g.lineTo(34, 128); g.lineTo(24, 128); g.fill(); g.fillStyle = 'rgba(243,217,210,.55)'; g.fillRect(0, 0, 14, 128); g.fillRect(114, 0, 14, 128); return new T.CanvasTexture(c); })(), emissive: 0x6a9cc0, emissiveIntensity: 0.18, roughness: 0.12, metalness: 0.15 });
  const FLOORW = M(0xc89a6a), TILE = M(0xe9e4dc), MARBLE = M(0xf2f0ec), STEEL = M(0xb9c0c6);
  /* ───── 디테일 가구용 도구 ───── */
  const CHROME = new T.MeshStandardMaterial({ color: 0xdfe3e8, metalness: 0.75, roughness: 0.25 }), BRASS = new T.MeshStandardMaterial({ color: 0xc9a24a, metalness: 0.7, roughness: 0.35 });
  const rrect = (w, h, r) => { const s = new T.Shape(), x = -w / 2, y = -h / 2; r = Math.max(0.0005, Math.min(r, w / 2, h / 2)); s.moveTo(x + r, y); s.lineTo(x + w - r, y); s.quadraticCurveTo(x + w, y, x + w, y + r); s.lineTo(x + w, y + h - r); s.quadraticCurveTo(x + w, y + h, x + w - r, y + h); s.lineTo(x + r, y + h); s.quadraticCurveTo(x, y + h, x, y + h - r); s.lineTo(x, y + r); s.quadraticCurveTo(x, y, x + r, y); return s; };
  const RBG = {};
  const MCACHE = {}; const Mc = c => MCACHE[c] || (MCACHE[c] = M(c)); const FMC = {}; const FMc = c => FMC[c] || (FMC[c] = FM(c));
  const bookC2 = [0xb3333c, 0x3f7fd0, 0xf0b43c, 0x4b8a5c, 0x8a5a9a, 0xe5e0d6];
  /* 모서리가 둥근 상자 (쿠션·가전·상판) */
  const rbox = (w, h, d, r, m, x, y, z, p) => { const k = [w, h, d, r].join(); let g = RBG[k]; if (!g) { const b = Math.min(r, w / 2 - 0.002, h / 2 - 0.002, d / 2 - 0.002); g = new T.ExtrudeGeometry(rrect(w - 2 * b, h - 2 * b, b * 0.6), { depth: Math.max(0.001, d - 2 * b), bevelEnabled: true, bevelThickness: b, bevelSize: b, bevelSegments: 3, curveSegments: 5 }); g.translate(0, 0, -Math.max(0.001, d - 2 * b) / 2); RBG[k] = g; } return add(g, m, x, y, z, p); };
  /* 막대 손잡이 (axis: 'x' 가로, 'y' 세로) */
  const bar = (len, axis, m, x, y, z, p, r) => { const h = new T.Group(); h.position.set(x, y, z); (p || sc).add(h); r = r || 0.014;
    const c = add(new T.CylinderGeometry(r, r, len, 8), m, 0, 0, 0.045, h); if (axis === 'x') c.rotation.z = Math.PI / 2;
    [-1, 1].forEach(sd => add(new T.CylinderGeometry(r * 0.8, r * 0.8, 0.045, 6), m, axis === 'x' ? sd * len * 0.42 : 0, axis === 'y' ? sd * len * 0.42 : 0, 0.022, h).rotation.x = Math.PI / 2); return h; };
  const nob = (m, x, y, z, p, r) => add(new T.SphereGeometry(r || 0.028, 10, 8), m, x, y, z, p);
  /* 쉐이커 문짝: 테두리 + 안쪽 판 (앞면이 +z) */
  const door = (w, h, m, mi, x, y, z, p) => { const g = new T.Group(); g.position.set(x, y, z); (p || sc).add(g); box(w, h, 0.03, m, 0, 0, 0, g); box(w - 0.12, h - 0.12, 0.02, mi || m, 0, 0, 0.012, g);
    [[0, (h - 0.06) / 2, w, 0.06], [0, -(h - 0.06) / 2, w, 0.06], [(w - 0.06) / 2, 0, 0.06, h], [-(w - 0.06) / 2, 0, 0.06, h]].forEach(([a, b, ww, hh]) => box(ww, hh, 0.03, m, a, b, 0.02, g)); return g; };
  /* 캔버스 무늬 텍스처 */
  const canTex = (w, h, draw, rx, ry) => { const c = document.createElement('canvas'); c.width = w; c.height = h; draw(c.getContext('2d'), w, h); const t = new T.CanvasTexture(c); if (rx) { t.wrapS = t.wrapT = T.RepeatWrapping; t.repeat.set(rx, ry || rx); } return t; };
  const potPlant = (x, y, z, p, k, pot, leaf) => { const g = new T.Group(); g.position.set(x, y, z); g.scale.setScalar(k || 1); (p || sc).add(g);
    add(new T.CylinderGeometry(0.16, 0.12, 0.26, 14), Mc(pot || 0xd9cfc2), 0, 0.13, 0, g); add(new T.CylinderGeometry(0.15, 0.15, 0.02, 14), Mc(0x4a3426), 0, 0.272, 0, g);
    for (let i = 0; i < 9; i++) { const a = i * 2.39, l = add(new T.SphereGeometry(0.1, 8, 6), FM(leaf || 0x4f9a5a), Math.cos(a) * 0.1, 0.34 + (i % 3) * 0.08, Math.sin(a) * 0.1, g); l.scale.set(0.55, 1.5, 0.3); l.rotation.set(Math.sin(a) * 0.6, a, Math.cos(a) * 0.6); } return g; };
  const G = { g1: new T.Group(), g1f: new T.Group(), g2: new T.Group(), g2f: new T.Group(), roof: new T.Group(), gA: new T.Group(), gAf: new T.Group(), gAr: new T.Group(), ext: new T.Group() };
  Object.values(G).forEach(g => sc.add(g));
  /* 실내 가구: 밖에 있을 때는 그리지 않음 (창은 바깥에서 불투명) */
  G.i1 = new T.Group(); G.i2 = new T.Group(); G.iA = new T.Group(); G.g1.add(G.i1); G.g2.add(G.i2); G.gA.add(G.iA);
  const H = 3.5, TH = 0.3; let downArrow = null, exitArrow = null;
  const TRIM = M(0xffffff), SHUT = M(0x5f8a76), SHUTD = M(0x4b7060), ROOFM = new T.MeshStandardMaterial({ color: 0xffffff, roughness: 0.85 }), SNOWM = M(0xf4f6f8), STONE = FM(0x9d938a);
  const flowerG = new T.SphereGeometry(0.13, 8, 6), FLW = [M(0xd8344a), M(0xffffff), M(0x3f7f4a)];
  /* ───── 외관 재질: 가로 판자 사이딩 · 물고기비늘 지붕널(2층) · 자연석 · 지붕 슁글 · 벽돌 · 데크 ───── */
  const XC = {};
  const xcan = (key, w, h, draw) => XC[key] || (XC[key] = (() => { const c = document.createElement('canvas'); c.width = w; c.height = h; draw(c.getContext('2d'), w, h); return c; })());
  const xtex = (key, rx, ry) => { const t = new T.CanvasTexture(XC[key]); t.wrapS = t.wrapT = T.RepeatWrapping; t.repeat.set(rx, ry); return t; };
  xcan('lap', 256, 256, (g, w, h) => { g.fillStyle = '#f6f0e4'; g.fillRect(0, 0, w, h); for (let r = 0; r < 8; r++) { const y = r * 32; const gr = g.createLinearGradient(0, y, 0, y + 32); gr.addColorStop(0, '#fbf7ee'); gr.addColorStop(0.85, '#efe7d8'); gr.addColorStop(1, '#cfc4b0'); g.fillStyle = gr; g.fillRect(0, y, w, 32); g.fillStyle = 'rgba(120,100,80,.25)'; g.fillRect(0, y + 30, w, 2); } });
  xcan('shingle', 256, 256, (g, w, h) => { g.fillStyle = '#7f9c88'; g.fillRect(0, 0, w, h); for (let r = 0; r < 9; r++) for (let c = -1; c < 9; c++) { const x = c * 32 + (r % 2) * 16, y = r * 30; const gr = g.createLinearGradient(0, y, 0, y + 30); gr.addColorStop(0, '#9fbaa6'); gr.addColorStop(1, '#86a390'); g.fillStyle = gr; g.beginPath(); g.moveTo(x + 1, y); g.lineTo(x + 1, y + 18); g.arc(x + 16, y + 18, 15, Math.PI, 0, true); g.lineTo(x + 31, y); g.fill(); g.strokeStyle = 'rgba(60,80,66,.45)'; g.lineWidth = 1.5; g.beginPath(); g.arc(x + 16, y + 18, 15, Math.PI, 0, true); g.stroke(); } });
  xcan('stone', 256, 128, (g, w, h) => { g.fillStyle = '#7d756c'; g.fillRect(0, 0, w, h); let k = 7; const R = () => ((k = (k * 9301 + 49297) % 233280) / 233280);
    for (let r = 0; r < 4; r++) { let x = -10 * R(); while (x < w) { const sw = 34 + R() * 30, sh = 26 + R() * 6, y = r * 32 + 3; const c = 150 + R() * 50 | 0; g.fillStyle = `rgb(${c},${c - 8 + R() * 10 | 0},${c - 20 + R() * 10 | 0})`; g.beginPath(); g.ellipse(x + sw / 2, y + sh / 2, sw / 2, sh / 2, 0, 0, 7); g.fill(); g.fillStyle = 'rgba(255,255,255,.12)'; g.beginPath(); g.ellipse(x + sw / 2 - 4, y + sh / 2 - 4, sw / 3, sh / 4, 0, 0, 7); g.fill(); x += sw + 3; } } });
  xcan('roof', 256, 256, (g, w, h) => { g.fillStyle = '#6e3a30'; g.fillRect(0, 0, w, h); for (let r = 0; r < 8; r++) for (let c = -1; c < 9; c++) { const x = c * 32 + (r % 2) * 16, y = r * 32; const v = (c * 37 + r * 11) % 5; g.fillStyle = ['#9a4f3f', '#8e473a', '#a45848', '#93503f', '#874236'][v]; g.fillRect(x + 1, y + 1, 30, 29); g.fillStyle = 'rgba(0,0,0,.25)'; g.fillRect(x + 1, y + 27, 30, 3); } });
  xcan('brick', 128, 128, (g, w, h) => { g.fillStyle = '#d9cfc2'; g.fillRect(0, 0, w, h); for (let r = 0; r < 8; r++) for (let c = -1; c < 5; c++) { const x = c * 32 + (r % 2) * 16; g.fillStyle = ['#a8473a', '#9a3f33', '#b45444', '#8e3a30'][(c * 3 + r) & 3]; g.fillRect(x + 1, r * 16 + 1, 30, 14); } });
  xcan('deck', 256, 256, (g, w, h) => { for (let c = 0; c < 8; c++) { g.fillStyle = ['#b88457', '#ad7b50', '#c08c5e', '#b2804f'][c & 3]; g.fillRect(c * 32, 0, 32, h); g.fillStyle = 'rgba(70,40,20,.35)'; g.fillRect(c * 32, 0, 2, h); g.fillRect(c * 32, ((c * 97) % 256), 32, 2); } });
  xcan('stucco', 256, 256, (g, w, h) => { g.fillStyle = '#dfdedb'; g.fillRect(0, 0, w, h); let k = 5; const R = () => ((k = (k * 9301 + 49297) % 233280) / 233280); for (let n = 0; n < 5000; n++) { g.fillStyle = R() < 0.5 ? 'rgba(120,115,108,.07)' : 'rgba(255,255,255,.35)'; g.fillRect(R() * w, R() * h, 1.4, 1.4); } });
  xcan('gbrick', 256, 128, (g, w, h) => { g.fillStyle = '#d6d4d0'; g.fillRect(0, 0, w, h); for (let r = 0; r < 8; r++) for (let c = -1; c < 5; c++) { const x = c * 64 + (r % 2) * 32; g.fillStyle = ['#a9a7a3', '#b6b3ae', '#9e9c98', '#c1beb9', '#aeaca7'][(c * 7 + r * 3 + 10) % 5]; g.fillRect(x + 1.5, r * 16 + 1.5, 61, 13); } });
  xcan('slat', 128, 128, (g, w, h) => { for (let c = 0; c < 8; c++) { g.fillStyle = ['#b9783f', '#c4844a', '#ad6f3a', '#c08048'][c & 3]; g.fillRect(c * 16, 0, 16, h); g.fillStyle = 'rgba(60,30,10,.18)'; for (let k = 0; k < 4; k++) g.fillRect(c * 16 + 3 + k * 3, 0, 1, h); g.fillStyle = 'rgba(40,20,8,.75)'; g.fillRect(c * 16 + 14, 0, 2, h); } });
  xcan('paver', 256, 256, (g, w, h) => { g.fillStyle = '#c9c6c0'; g.fillRect(0, 0, w, h); let k = 3; const R = () => ((k = (k * 9301 + 49297) % 233280) / 233280); for (let n = 0; n < 2500; n++) { g.fillStyle = R() < 0.5 ? 'rgba(90,85,80,.1)' : 'rgba(255,255,255,.25)'; g.fillRect(R() * w, R() * h, 1.5, 1.5); } g.fillStyle = '#a9a6a0'; [0, 128].forEach(p => { g.fillRect(p, 0, 2, h); g.fillRect(0, p, w, 2); }); });
  { const rt = xtex('roof', 4.8 / 1.4, 3.9 / 1.4); rt.center.set(0.5, 0.5); rt.rotation = Math.PI / 2; ROOFM.map = rt; ROOFM.needsUpdate = true; }
  const xmat = (key, rx, ry, extra) => new T.MeshStandardMaterial(Object.assign({ map: xtex(key, rx, ry), roughness: 0.9 }, extra || {}));
  /* 바깥 벽 마감: 벽에서 살짝 띄운 판 (안쪽에는 안 보임) */
  const clad = (key, w, h, x, y, z, ry, grp, k) => { const m = add(new T.PlaneGeometry(w, h), xmat(key, w / (k || 1.6), h / (k || 1.6)), x, y, z, grp); m.rotation.y = ry; return m; };
  /* 창문: 바깥쪽이 +z인 로컬 좌표로 만들고 ry로 돌림 (덧창·화분 선택) */
  const GLOWT = canTex(64, 128, (g, w, h) => { const gr = g.createRadialGradient(w / 2, 0, 2, w / 2, 0, h); gr.addColorStop(0, 'rgba(255,214,150,1)'); gr.addColorStop(0.5, 'rgba(255,214,150,.35)'); gr.addColorStop(1, 'rgba(255,214,150,0)'); g.fillStyle = gr; g.beginPath(); g.moveTo(w * 0.35, 0); g.lineTo(w * 0.65, 0); g.lineTo(w, h); g.lineTo(0, h); g.fill(); });
  const WFR = M(0x26282c), WARMGL = (() => { const t = canTex(256, 160, (g, w, h) => { const gr = g.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, '#fff3d6'); gr.addColorStop(1, '#f3d9a8'); g.fillStyle = gr; g.fillRect(0, 0, w, h);
      for (let x = 0; x < w; x += 12) { g.fillStyle = `rgba(170,130,80,${0.18 + 0.14 * Math.sin(x * 0.5)})`; g.fillRect(x, 0, 6, h); } const sh = g.createLinearGradient(0, 0, 0, h); sh.addColorStop(0, 'rgba(120,90,60,.25)'); sh.addColorStop(0.4, 'rgba(120,90,60,0)'); g.fillStyle = sh; g.fillRect(0, 0, w, h); });
    return new T.MeshStandardMaterial({ map: t, color: 0xf6ead2, emissive: 0xffd8a0, emissiveIntensity: 0.14, roughness: 0.3 }); })();
  function win(x, y, z, ry, w, h, grp, op) { op = op || {}; const g = new T.Group(); g.position.set(x, y, z); g.rotation.y = ry; grp.add(g);
    const fw = 0.11, FRM = op.fr || WFR; box(w + fw * 2, fw, 0.16, FRM, 0, h / 2 + fw / 2, 0.08, g); box(w + fw * 2, fw, 0.16, FRM, 0, -h / 2 - fw / 2, 0.08, g); [-1, 1].forEach(sd => box(fw, h, 0.16, FRM, sd * (w / 2 + fw / 2), 0, 0.08, g));
    add(new T.PlaneGeometry(w, h), op.glass || (op.warm ? WARMGL : GLASS), 0, 0, 0.05, g);
    if (w > 1.5 && op.mid !== false) box(0.06, h, 0.06, FRM, op.mid != null ? op.mid : 0, 0, 0.09, g); (op.mids || []).forEach(mx => box(0.06, h, 0.06, FRM, mx, 0, 0.09, g)); if (op.tr) box(w, 0.06, 0.06, FRM, 0, h / 2 - op.tr, 0.09, g);
    if (!op.nosill) box(w + 0.3, 0.05, 0.12, op.sill || M(0x6a6c70), 0, -h / 2 - fw - 0.02, 0.14, g);
    return g; }
  /* 상자처럼 튀어나온 창틀 (사진 속 왼쪽 위 창): 진회색 테두리 + 나무 천장 */
  function boxFrame(x, y, z, w, h, dp, grp) { const FM2 = M(0x3a3c40), t = 0.2;
    box(w + t * 2, t, dp, FM2, x, y + h / 2 + t / 2, z + dp / 2, grp); box(w + t * 2, t, dp, FM2, x, y - h / 2 - t / 2, z + dp / 2, grp); [-1, 1].forEach(sd => box(t, h, dp, FM2, x + sd * (w / 2 + t / 2), y, z + dp / 2, grp));
    const so = add(new T.PlaneGeometry(w, dp), new T.MeshStandardMaterial({ map: xtex('slat', w / 0.8, 1), roughness: 0.8 }), x, y + h / 2 - 0.005, z + dp / 2, grp); so.rotation.x = Math.PI / 2; }
  /* 처마: 벽에서 바깥으로 비스듬히 내려오는 지붕 띠 + 눈 */
  function skirt(y, a, L, frontGrp) { const hz = L * Math.cos(a), dr = L * Math.sin(a), W = HW + 2 * hz, D = HD + 2 * hz;
    const sides = [[W, L, 0, HZ1 + hz / 2, 'x', a, frontGrp], [W, L, 0, HZ0 - hz / 2, 'x', -a, G.ext], [L, D, HX1 + hz / 2, HCZ, 'z', -a, G.ext], [L, D, HX0 - hz / 2, HCZ, 'z', a, G.ext]];
    sides.forEach(([w, d, x, z, ax, r, grp]) => { if (!grp) return; const rt = ax === 'x' ? xtex('roof', w / 1.4, d / 1.4) : xtex('roof', d / 1.4, w / 1.4); if (ax === 'z') { rt.center.set(0.5, 0.5); rt.rotation = Math.PI / 2; } box(w, 0.14, d, new T.MeshStandardMaterial({ map: rt, roughness: 0.85 }), x, y - dr / 2, z, grp).rotation[ax] = r;
      const sw = ax === 'x' ? [w, d * 0.5] : [w * 0.5, d], ox = ax === 'z' ? -Math.sign(x) * hz * 0.22 : 0, oz = ax === 'x' ? -Math.sign(z - HCZ) * hz * 0.22 : 0;
      box(sw[0], 0.06, sw[1], SNOWM, x + ox, y - dr / 2 + dr * 0.22 + 0.09, z + oz, grp).rotation[ax] = r; }); }
  /* 방 안에서 보이는 창: 화창한 낮 풍경 (파란 하늘·해·구름·초록 언덕·나무) */
  const NIGHT = (() => { const c = document.createElement('canvas'); c.width = 256; c.height = 220; const g = c.getContext('2d');
    const gr = g.createLinearGradient(0, 0, 0, 220); gr.addColorStop(0, '#4f9be6'); gr.addColorStop(0.65, '#a9d6f5'); gr.addColorStop(1, '#e6f4ff'); g.fillStyle = gr; g.fillRect(0, 0, 256, 220);
    g.fillStyle = 'rgba(255,248,200,.5)'; g.beginPath(); g.arc(200, 44, 26, 0, 7); g.fill(); g.fillStyle = '#fff6c8'; g.beginPath(); g.arc(200, 44, 15, 0, 7); g.fill();
    g.fillStyle = '#fff'; [[50, 50, 1], [130, 30, 0.8], [90, 95, 0.7]].forEach(([x, y, k]) => { [[0, 0, 14], [14, -6, 12], [28, 0, 12], [12, 6, 12]].forEach(([dx, dy, r]) => { g.beginPath(); g.arc(x + dx * k, y + dy * k, r * k, 0, 7); g.fill(); }); });
    g.fillStyle = '#8cc77a'; g.beginPath(); g.moveTo(0, 220); g.lineTo(0, 165); g.quadraticCurveTo(80, 140, 160, 162); g.quadraticCurveTo(215, 175, 256, 158); g.lineTo(256, 220); g.fill();
    g.fillStyle = '#a8d98e'; g.beginPath(); g.moveTo(0, 220); g.lineTo(0, 190); g.quadraticCurveTo(120, 172, 256, 192); g.lineTo(256, 220); g.fill();
    [[40, 172, 1], [80, 162, 0.8], [220, 168, 0.9]].forEach(([x, y, k]) => { g.fillStyle = '#2f6b3a'; g.beginPath(); g.moveTo(x, y - 60 * k); g.lineTo(x - 18 * k, y); g.lineTo(x + 18 * k, y); g.fill(); g.fillStyle = '#6b4a33'; g.fillRect(x - 3 * k, y, 6 * k, 8 * k); });
    return new T.MeshBasicMaterial({ map: new T.CanvasTexture(c) }); })();
  const CURT = M(0xf3d9d2);
  /* 방 창문 한 쌍: 바깥(밝은 유리·덧창) + 안쪽(밤 풍경·커튼). side: back/left/right */
  /* 밤에는 집 안 창문 블라인드가 내려옴 (롤 블라인드: 위 말통에서 아래로 펼쳐짐) */
  const BLINDS = [], BL = { cur: 0, tgt: 0 };
  const BLINDM = new T.MeshStandardMaterial({ map: canTex(64, 128, (g, w, h) => { g.fillStyle = '#efe6d6'; g.fillRect(0, 0, w, h); for (let y = 0; y < h; y += 8) { g.fillStyle = 'rgba(150,120,90,.18)'; g.fillRect(0, y, w, 1.5); g.fillStyle = 'rgba(255,255,255,.35)'; g.fillRect(0, y + 2, w, 1); } }, 1, 4), roughness: 0.95, side: T.DoubleSide });
  function blind(g, w, h) { const bl = new T.Group(); bl.position.set(0, h / 2 + 0.14, 0.17); g.add(bl);
    add(new T.CylinderGeometry(0.06, 0.06, w + 0.25, 12), M(0xf4efe7), 0, 0, 0, bl).rotation.z = Math.PI / 2;
    const geo = new T.PlaneGeometry(w + 0.12, h + 0.24); geo.translate(0, -(h + 0.24) / 2, 0); const sh = add(geo, BLINDM, 0, 0, 0.02, bl); sh.scale.y = 0.01;
    const bar = box(w + 0.14, 0.04, 0.04, M(0xc9b8a0), 0, -0.02, 0.03, bl); sh.userData.bar = bar; sh.userData.h = h + 0.24; BLINDS.push(sh); }
  function roomWin(side, c, y, w, h, inGrp) {
    const P = side === 'back' ? [c, HZ0, Math.PI, c, HZ0 + TH, 0] : side === 'left' ? [HX0, c, -Math.PI / 2, HX0 + TH, c, Math.PI / 2] : [HX1, c, Math.PI / 2, HX1 - TH, c, -Math.PI / 2];
    win(P[0], y, P[1], P[2], w, h, G.ext, { shut: true });
    const g = win(P[3], y, P[4], P[5], w, h, inGrp, { glass: NIGHT });
    [-1, 1].forEach(sd => box(0.32, h + 0.45, 0.06, CURT, sd * (w / 2 + 0.3), 0.05, 0.2, g)); box(w + 1.0, 0.05, 0.05, DARK, 0, h / 2 + 0.3, 0.22, g);
    blind(g, w, h); return g; }
  /* 방 문패 */
  function plate(text, x, y, z, ry, grp) { const c = document.createElement('canvas'); c.width = 256; c.height = 80; const g = c.getContext('2d');
    g.fillStyle = '#6e4a30'; g.fillRect(0, 0, 256, 80); g.fillStyle = '#fff6e4'; g.fillRect(6, 6, 244, 68); g.fillStyle = '#4a3426'; g.font = 'bold 38px "Gowun Dodum", sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(text, 128, 42);
    const m = add(new T.PlaneGeometry(1.3, 0.4), new T.MeshBasicMaterial({ map: new T.CanvasTexture(c) }), x, y, z, grp); m.rotation.y = ry; return m; }
  /* 안쪽 칸막이 벽 (문 구멍 포함). ax 'x' = x 방향으로 뻗은 벽(z=k), 'z' = z 방향(x=k) */
  const OBSI = [[], [], []], XWALLS = [], IWM = M(0xf7f1e8);
  function iwall(f, grp, ax, k, a0, a1, gaps) {
    gaps = (gaps || []).slice().sort((p, q) => p[0] - q[0]);
    const y = F[f], cuts = [a0]; gaps.forEach(([c, w]) => cuts.push(c - w / 2, c + w / 2)); cuts.push(a1);
    const ms = [], seg = (s0, s1, y0, y1) => { const L = s1 - s0, m = (s0 + s1) / 2; if (L < 0.01) return;
      ms.push(ax === 'x' ? box(L, y1 - y0, 0.2, IWM, m, y + (y0 + y1) / 2, k, grp) : box(0.2, y1 - y0, L, IWM, k, y + (y0 + y1) / 2, m, grp)); };
    for (let i = 0; i + 1 < cuts.length; i++) { if (i % 2 === 0) { seg(cuts[i], cuts[i + 1], 0, H - 0.02); OBSI[f].push(ax === 'x' ? [cuts[i], cuts[i + 1], k - 0.12, k + 0.12] : [k - 0.12, k + 0.12, cuts[i], cuts[i + 1]]); } else seg(cuts[i], cuts[i + 1], 2.5, H - 0.02); }
    (gaps || []).forEach(([c, w]) => [c - w / 2, c + w / 2].forEach(e => ms.push(ax === 'x' ? box(0.12, 2.5, 0.26, DARKW, e, y + 1.25, k, grp) : box(0.26, 2.5, 0.12, DARKW, k, y + 1.25, e, grp))));
    { const stubs = []; for (let i = 0; i + 1 < cuts.length; i += 2) { const L = cuts[i + 1] - cuts[i]; if (L < 0.01) continue; const c = (cuts[i] + cuts[i + 1]) / 2, st = ax === 'x' ? box(L, 0.35, 0.22, IWM, c, y + 0.175, k, grp) : box(0.22, 0.35, L, IWM, k, y + 0.175, c, grp); st.visible = false; stubs.push(st); }
      XWALLS.push({ f, ax, k, a0, a1, ms, stubs, hid: 0, inner: true, gaps }); }
  }
  /* 시점을 돌렸을 때 카메라와 나 사이를 막는 벽은 낮은 밑동만 남기고 숨김 (집 바깥벽도) */
  const regWall = (f, ax, k, a0, a1, ms, grp, y0, sh) => { const L = a1 - a0, c = (a0 + a1) / 2, h = sh || 0.35, st = ax === 'x' ? box(L, h, 0.3, ms[0].material, c, y0 + h / 2, k, grp) : box(0.3, h, L, ms[0].material, k, y0 + h / 2, c, grp); st.visible = false; XWALLS.push({ f, ax, k, a0, a1, ms, stubs: [st], hid: 0 }); };
  function shell(y, grp, front, doorGap) {
    const f = y > 0 ? 1 : 0;
    regWall(f, 'x', HZ0 + TH / 2, HX0, HX1, [box(HW, H, TH, WALL, 0, y + H / 2, HZ0 + TH / 2, grp)], grp, y);
    regWall(f, 'z', HX0 + TH / 2, HZ0, HZ1, [box(TH, H, HD, WALL, HX0 + TH / 2, y + H / 2, HCZ, grp)], grp, y);
    regWall(f, 'z', HX1 - TH / 2, HZ0, HZ1, [box(TH, H, HD, WALL, HX1 - TH / 2, y + H / 2, HCZ, grp)], grp, y);
    if (doorGap) { [-5.5, 5.5].forEach(x => box(9, H, TH, WALL, x, y + H / 2, HZ1 - TH / 2, front)); box(2, H - 2.6, TH, WALL, 0, y + 2.6 + (H - 2.6) / 2, HZ1 - TH / 2, front); }
    else box(HW, H, TH, WALL, 0, y + H / 2, HZ1 - TH / 2, front);
  }
  shell(0, G.g1, G.g1f, true);
  shell(F[1], G.g2, G.g2f, false);
  /* 집 안 앞벽 (바깥 앞면은 집에 들어오면 숨으므로, 안쪽에 얇은 벽을 하나 더 둠: 시점을 앞쪽으로 돌려도 벽이 보임)
     1층: 현관문 자리 / 2층: 가운데 테라스 문 · 왼쪽 발코니로 가는 통로 자리는 비움 */
  { const n0 = OBSI[0].length, n1 = OBSI[1].length;   /* 충돌은 기존 경계가 맡으므로 이 벽의 충돌 상자는 뺌 */
    iwall(0, G.g1, 'x', HZ1 - TH - 0.05, HX0 + TH, HX1 - TH, [[0, 2.1]]);
    iwall(1, G.g2, 'x', HZ1 - TH - 0.05, HX0 + TH, HX1 - TH, [[0, 3.3], [-6.9, 2.9]]);
    OBSI[0].length = n0; OBSI[1].length = n1; }
  /* 1층 바닥 + 방마다 다른 바닥 */
  /* 원목 마루 (판재 이음·결) */
  const plankTex = (tone, rx, ry) => canTex(512, 512, (g, w, h) => { let r = 11; const R = () => ((r = (r * 9301 + 49297) % 233280) / 233280); const PH = 64;
    for (let row = 0; row < h / PH; row++) { let x = -R() * 200; while (x < w) { const len = 180 + R() * 220, c = tone[Math.floor(R() * tone.length)]; g.fillStyle = c; g.fillRect(x, row * PH, len, PH);
        g.strokeStyle = 'rgba(70,40,20,.12)'; g.lineWidth = 1.5; for (let k = 0; k < 5; k++) { const y = row * PH + 8 + R() * (PH - 16); g.beginPath(); g.moveTo(x, y); for (let xx = x; xx < x + len; xx += 20) g.lineTo(xx, y + Math.sin(xx * 0.03 + k) * 2.5); g.stroke(); }
        g.fillStyle = 'rgba(50,28,14,.45)'; g.fillRect(x + len - 2, row * PH, 2, PH); x += len; }
      g.fillStyle = 'rgba(50,28,14,.4)'; g.fillRect(0, row * PH + PH - 2, w, 2); } }, rx, ry);
  const WOODFLOOR = new T.MeshStandardMaterial({ map: plankTex(['#9c6b45', '#a5734b', '#93633f', '#ab7a52', '#8f5f3b'], (HW - 0.6) / 3, (HD - 0.6) / 3), roughness: 0.7 });
  flat(add(new T.PlaneGeometry(HW - 0.6, HD - 0.6), WOODFLOOR, 0, 0.03, HCZ, G.g1));
  { const ar = new T.Shape(); ar.moveTo(-0.25, 0.3); ar.lineTo(0.25, 0.3); ar.lineTo(0.25, -0.02); ar.lineTo(0.48, -0.02); ar.lineTo(0, -0.48); ar.lineTo(-0.48, -0.02); ar.lineTo(-0.25, -0.02);
    exitArrow = flat(add(new T.ShapeGeometry(ar), new T.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0.7 }), 0, 0.06, HZ1 - 1.6, G.g1)); }
  /* 2층 바닥: 계단 자리(x 4.9~9.7, z -11~-9.6)는 뚫어 둠 */
  [[-10, 4.9, -16, -6], [9.7, 10, -16, -6], [4.9, 9.7, -9.6, -6], [4.9, 9.7, -16, -11]].forEach(([x0, x1, z0, z1]) => { const w = x1 - x0, d = z1 - z0, x = (x0 + x1) / 2, z = (z0 + z1) / 2;
    box(w, 0.3, d, M(0xd9d2c8), x, F[1] - 0.15, z, G.g2); flat(add(new T.PlaneGeometry(w, d), M(0xb98a5c), x, F[1] + 0.01, z, G.g2)); });
  [[-6.25, -8.5, 7.2, 4.6, 0xa0704a], [-6.25, -13.5, 7.2, 4.6, 0x9b7353]].forEach(([x, z, w, d, c]) => flat(add(new T.PlaneGeometry(w, d), M(c), x, F[1] + 0.02, z, G.g2)));
  for (let x = 4.9; x <= 9.7; x += 0.4) box(0.06, 0.9, 0.06, DARKW, x, F[1] + 0.45, -9.6, G.g2);
  box(4.86, 0.08, 0.1, WOOD, 7.3, F[1] + 0.92, -9.6, G.g2);   /* 계단 구멍 앞 난간 손잡이: 기둥(4.9~9.7)에 맞춤 */
  for (let z = -10.95; z <= -9.6; z += 0.45) box(0.06, 0.9, 0.06, DARKW, 4.9, F[1] + 0.45, z, G.g2);
  box(0.1, 0.08, 1.4, WOOD, 4.9, F[1] + 0.92, -10.3, G.g2);
  { const ar = new T.Shape(); ar.moveTo(-0.3, 0.35); ar.lineTo(0.3, 0.35); ar.lineTo(0.3, -0.05); ar.lineTo(0.55, -0.05); ar.lineTo(0, -0.55); ar.lineTo(-0.55, -0.05); ar.lineTo(-0.3, -0.05);
    downArrow = flat(add(new T.ShapeGeometry(ar), new T.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0.75 }), 9.4, F[1] + 0.03, -8.7, G.g2)); downArrow.rotation.z = Math.PI; }
  /* 칸막이 벽: 1층 침실(오른쪽) / 2층 음악·노래방, 게임방(왼쪽), 서재, 드레스룸(오른쪽) */
  [[0, G.g1], [1, G.g2]].forEach(([f, grp]) => {
    if (f === 0) { iwall(f, grp, 'z', 3, -16, -11, [[-13.5, 1.3]]); iwall(f, grp, 'x', -11, 3, 10); iwall(f, grp, 'z', -5.5, -16, -11.5); iwall(f, grp, 'x', -11.5, -10, -5.5, [[-7.0, 1.2]]); return; }
    iwall(f, grp, 'x', -11, -10, -2.5);
    iwall(f, grp, 'x', -11, 2.5, 10);
    iwall(f, grp, 'z', -2.5, -16, -6, [[-8.5, 1.4], [-13.5, 1.4]]);
    iwall(f, grp, 'z', 2.5, -16, -11, [[-14.2, 1.3]]); });
  plate('침실', 2.88, 2.95, -13.5, -Math.PI / 2, G.g1); plate('화장실', -7.0, 2.95, -11.38, 0, G.g1);
  /* 2층 앞벽 안쪽: 테라스·발코니로 나가는 유리 미닫이문 (양옆으로 열어 둠) + 발매트 + 문패 */
  { const k = HZ1 - TH - 0.05, zi = k - 0.14, y = F[1], FRM = M(0x2a2c30), DG = new T.MeshStandardMaterial({ color: 0xcfe6f2, transparent: true, opacity: 0.38, roughness: 0.05, metalness: 0.3, side: T.DoubleSide, depthWrite: false });
    const slide = (cx, w) => { box(w, 0.06, 0.07, FRM, cx, y + 2.45, zi, G.g2); box(w, 0.06, 0.07, FRM, cx, y + 0.03, zi, G.g2); [cx - w / 2, cx + w / 2].forEach(x => box(0.06, 2.45, 0.07, FRM, x, y + 1.225, zi, G.g2));
      add(new T.PlaneGeometry(w - 0.06, 2.36), DG, cx, y + 1.24, zi, G.g2); box(0.03, 0.4, 0.04, M(0xb0b4b8), cx + (cx < 0 ? w / 2 - 0.12 : -w / 2 + 0.12) * (cx > -3 && cx < 3 ? 1 : 1), y + 1.05, zi - 0.04, G.g2); };
    slide(-2.45, 1.6); slide(2.45, 1.6);           /* 가운데 테라스 문 */
    slide(-4.75, 1.4);                              /* 왼쪽 발코니 통로 */
    [[0, 2.4], [-6.9, 2.2]].forEach(([x, w]) => { flat(add(new T.PlaneGeometry(w, 0.7), M(0x8a6a4a), x, y + 0.02, k - 0.55, G.g2)); box(w + 0.3, 0.02, 0.24, M(0x6a6d72), x, y + 0.01, k, G.g2); });
    plate('테라스', 0, y + 2.85, k - 0.13, Math.PI, G.g2); plate('발코니', -6.9, y + 2.85, k - 0.13, Math.PI, G.g2); }
  plate('노래방', -2.38, F[1] + 2.95, -8.5, Math.PI / 2, G.g2); plate('서재', -2.38, F[1] + 2.95, -13.5, Math.PI / 2, G.g2); plate('드레스룸', 2.38, F[1] + 2.95, -14.2, -Math.PI / 2, G.g2);
  /* ───── 집 외관 ───── */
  /* 현관(모던): 진회색 피벗 문 + 옆 간유리 + 긴 바 손잡이 + 위아래로 비추는 벽등 + 금속 문패 */
  { const D = new T.Group(); D.position.set(0, 0, HZ1); G.g1f.add(D); const DR = M(0x34363a), FR = M(0x1f2124), STL = M(0xc9ccd0);
    box(2.2, 0.1, 0.2, FR, 0, 2.62, 0.1, D); [-1.05, 1.05].forEach(x => box(0.1, 2.62, 0.2, FR, x, 1.31, 0.1, D)); box(0.08, 2.52, 0.18, FR, 0.32, 1.26, 0.09, D);
    const dl = box(1.26, 2.52, 0.07, DR, -0.36, 1.26, 0.06, D); for (let k = 0; k < 5; k++) box(1.18, 0.012, 0.012, M(0x2a2c30), -0.36, 0.5 + k * 0.42, 0.1, D);
    box(0.04, 1.3, 0.05, STL, 0.12, 1.15, 0.14, D); [0.55, 1.75].forEach(y => box(0.04, 0.04, 0.08, STL, 0.12, y, 0.11, D));
    add(new T.PlaneGeometry(0.6, 2.5), WARMGL, 0.68, 1.26, 0.04, D);
    [1.12].forEach(x => { const sl = new T.Group(); sl.position.set(x, 2.15, 0.02); D.add(sl); box(0.14, 0.36, 0.14, M(0x2a2c30), 0, 0, 0.07, sl);
      [1, -1].forEach(v => { const gl = add(new T.PlaneGeometry(0.7, 1.1), new T.MeshBasicMaterial({ map: GLOWT, transparent: true, opacity: 0.55, depthWrite: false }), 0, v * 0.62, 0.005, sl); gl.scale.y = v; }); });
    { const c = canTex(256, 96, (g, w, h) => { g.fillStyle = '#b8bcc2'; g.fillRect(0, 0, w, h); g.fillStyle = '#2a2c30'; g.font = 'bold 34px "Gowun Dodum", sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('민성 ♥ 도경', w / 2, h / 2 + 2); });
      add(new T.PlaneGeometry(0.66, 0.24), new T.MeshStandardMaterial({ map: c, metalness: 0.5, roughness: 0.35 }), -1.95, 1.5, 0.03, D); }
    flat(add(new T.PlaneGeometry(1.6, 0.8), M(0x3a3c40), 0, 0.16, 0.7, D)); }
  /* 실내에서도 보이는 현관: 낮은 벽선·문틀·열린 문·발매트 */
  [-5.5, 5.5].forEach(x => box(9, 0.4, TH, WALL, x, 0.2, HZ1 - TH / 2, G.g1));
  [-1.05, 1.05].forEach(x => box(0.14, 2.7, 0.34, DARKW, x, 1.35, HZ1 - 0.15, G.g1));
  box(2.24, 0.16, 0.34, DARKW, 0, 2.62, HZ1 - 0.15, G.g1);
  { const leaf = box(1.75, 2.45, 0.08, DARKW, 0, 1.23, 0, G.g1); leaf.geometry.translate(0.87, 0, 0); leaf.position.set(-0.95, 1.23, HZ1 - 0.35); leaf.rotation.y = 1.25; }
  flat(add(new T.PlaneGeometry(1.8, 0.9), M(0x8a5a3c), 0, 0.05, HZ1 - 0.75, G.g1));
  NEWY.door = [-0.36, 1.95, HZ1 + 0.16];   /* 현관 양옆 복조리 위치 기준 */
  /* ───── 정면 (사진 참고) ─────
     1층: 왼쪽 스타코 벽(2칸 창·벽등·우편함) / 가운데 나무로 감싼 현관 홈 / 오른쪽 회색 벽돌 벽(3칸 큰 커튼 창·벽등) / 맨 오른쪽 스타코 기둥
     2층: 왼쪽 = 앞으로 튀어나오며 비스듬히 꺾인 키 큰 상자(안쪽은 나무 천장·벽돌 벽·통창·유리 난간 로지아)
          가운데 = 한 칸 들어간 테라스(유리 난간·통창·얇은 차양) / 오른쪽 = 튀어나온 상자 + 두꺼운 검은 테 창
     2층 전체가 1층보다 앞으로 나와 있어 현관 앞에 그늘진 처마가 생김. 현관 테라스에 서면 앞쪽 상자들이 반투명해짐 */
  const porchMats = [];
  { const o = 0.012, sk = 2.4, PG = new T.Group(); G.g2f.add(PG);
    const pm = m => { m.transparent = true; porchMats.push(m); return m; };
    const stuc = (r) => { const t = xtex('stucco', r || 0.42, r || 0.42); return new T.MeshStandardMaterial({ map: t, roughness: 0.92 }); };
    const SU = pm(stuc()), CAPM = pm(M(0x2a2c30)), WD = pm(new T.MeshStandardMaterial({ map: xtex('slat', 1.1, 1.1), roughness: 0.8 })), BR = pm(new T.MeshStandardMaterial({ map: xtex('gbrick', 4.8 / 1.6, 4.55 / 1.6), roughness: 0.9 }));
    const FR2 = pm(M(0x26282c)), WG2 = pm(WARMGL.clone()), GLS = pm(new T.MeshStandardMaterial({ color: 0xcfe6f2, transparent: true, opacity: 0.32, roughness: 0.05, metalness: 0.3, side: T.DoubleSide, depthWrite: false })); GLS.userData.base = 0.32;
    /* 평면 다각형을 위로 세운 덩어리 (점은 [x, z]) */
    const prism = (pts, y0, y1, mat, grp) => { const sh = new T.Shape(pts.map(([x, z]) => new T.Vector2(x, -z))); const m = new T.Mesh(new T.ExtrudeGeometry(sh, { depth: y1 - y0, bevelEnabled: false }), mat); m.rotation.x = -Math.PI / 2; m.position.y = y0; (grp || PG).add(m); return m; };
    const flatPoly = (pts, y, mat, down) => { const m = new T.Mesh(new T.ShapeGeometry(new T.Shape(pts.map(([x, z]) => new T.Vector2(x, -z)))), mat); m.rotation.x = down ? Math.PI / 2 : -Math.PI / 2; if (down) m.scale.y = -1; m.position.y = y; PG.add(m); return m; };
    /* 유리 난간: 시작점→끝점, 높이 1.0, 검은 기둥·손잡이·바닥 채널 */
    const glassRail = (x0, z0, x1, z1, y, grp) => { const L = Math.hypot(x1 - x0, z1 - z0), ry = Math.atan2(-(z1 - z0), x1 - x0), g = new T.Group(); g.position.set((x0 + x1) / 2, y, (z0 + z1) / 2); g.rotation.y = ry; (grp || PG).add(g);
      add(new T.PlaneGeometry(L, 0.95), GLS, 0, 0.52, 0, g); box(L + 0.04, 0.05, 0.07, FR2, 0, 1.02, 0, g); box(L, 0.07, 0.1, FR2, 0, 0.035, 0, g);
      const n = Math.max(2, Math.round(L / 1.25)); for (let k = 0; k <= n; k++) { const x = -L / 2 + k * L / n; box(0.05, 1.0, 0.05, FR2, x, 0.5, 0.05, g); [0.3, 0.75].forEach(yy => box(0.07, 0.07, 0.06, FR2, x, yy, 0.03, g)); } };
    const Y1 = 2.95, Y2 = F[1] - 0.01, ZF = HZ1 + 1.2;            /* 사진처럼 두꺼운 2층 바닥 띠 */ //            /* 2층 슬래브 밑·위, 2층 앞면 */
    /* ── 1층 벽 ── */
    clad('stucco', 8.55, H, -5.725, H / 2, HZ1 + o, 0, G.g1f, sk); clad('slat', 2.9, Y1, 0, Y1 / 2, HZ1 + o, 0, G.g1f, 0.9); clad('gbrick', 7.95, Y1, 5.425, Y1 / 2, HZ1 + o, 0, G.g1f, 1.6);
    /* 현관 홈: 양옆 벽(바깥 스타코·안쪽 나무) + 나무 천장 + 천장 등 */
    [-1, 1].forEach(sd => { prism([[sd * 1.45 - 0.15, HZ1], [sd * 1.45 + 0.15, HZ1], [sd * 1.45 + 0.15, ZF], [sd * 1.45 - 0.15, ZF]], 0, Y1, SU);
      const wp = add(new T.PlaneGeometry(1.2, Y1), WD, sd * 1.29, Y1 / 2, HZ1 + 0.6, PG); wp.rotation.y = -sd * Math.PI / 2; });
    flatPoly([[-1.3, HZ1], [1.3, HZ1], [1.3, ZF], [-1.3, ZF]], Y1 - 0.005, WD, true);
    add(new T.CylinderGeometry(0.1, 0.1, 0.03, 14), pm(M(0xfff6dc, 0xffe2a8, 1.2)), 0, Y1 - 0.02, HZ1 + 0.55, PG);
    /* 오른쪽 끝 스타코 기둥 */
    prism([[9.4, HZ1], [HX1, HZ1], [HX1, ZF], [9.4, ZF]], 0, Y1, SU);
    /* 1층 창: 왼쪽 2칸 / 벽돌 벽 3칸 큰 커튼 창 */
    win(-6.3, 1.55, HZ1, 0, 2.9, 1.35, G.g1f, { warm: true, mid: 0, sill: M(0xdedbd5) });
    win(5.3, 1.4, HZ1, 0, 3.9, 2.1, G.g1f, { warm: true, mid: false, mids: [-0.75, 0.75], nosill: true });
    /* 벽등 (위아래로 빛) */
    [[-9.2, 2.65], [7.9, 2.75]].forEach(([x, y]) => { const sl = new T.Group(); sl.position.set(x, y, HZ1 + 0.02); G.g1f.add(sl); box(0.14, 0.32, 0.14, M(0x2a2c30), 0, 0, 0.07, sl);
      [1, -1].forEach(v => { const gl = add(new T.PlaneGeometry(0.8, 1.2), new T.MeshBasicMaterial({ map: GLOWT, transparent: true, opacity: 0.55, depthWrite: false }), 0, v * 0.66, 0.005, sl); gl.scale.y = v; }); });
    /* 우편함 */
    { const mb = new T.Group(); mb.position.set(-2.55, 1.35, HZ1 + 0.02); G.g1f.add(mb); box(0.42, 0.48, 0.16, M(0xc9ccd0), 0, 0, 0.08, mb); box(0.3, 0.03, 0.01, M(0x2a2c30), 0, 0.12, 0.165, mb); box(0.1, 0.06, 0.02, M(0x2a2c30), 0, -0.08, 0.17, mb); }

    /* ── 2층 왼쪽: 통째로 22° 틀어져 앞으로 튀어나온 키 큰 상자 (왼쪽 끝이 3.5m 더 나옴, 왼쪽 옆면이 보임)
          안쪽은 파인 발코니: 나무 천장 · 회색 벽돌 벽 · 큰 통창 · 검은 기둥 유리 난간 ── */
    const LX1 = -2.6, TOP = 10.2, OPT = 8.4;
    { const W = 6.2, D = 4.6, JL = 1.25, JR = 0.32, LD = 1.45, th = 22 * Math.PI / 180;
      const LB = new T.Group(); LB.position.set(LX1, 0, ZF); LB.rotation.y = th; PG.add(LB);
      const LB2 = new T.Group(); LB2.position.copy(LB.position); LB2.rotation.y = th; LB2.userData.wallPart = true; G.g2.add(LB2);   /* 발코니 바닥·난간·양옆 벽·천장: 집 안(2층)에서 문 너머로도 보이게 */      /* 원점 = 오른쪽 앞 모서리, 앞면은 로컬 z=0, 왼쪽으로 -x */
      const SB = pm(stuc(1.6));
      box(W, Y2 - Y1, D, SB, -W / 2, (Y1 + Y2) / 2, -D / 2, LB);                                       /* 바닥 슬래브 */
      box(JL, OPT - Y2, LD, SB, -W + JL / 2, (Y2 + OPT) / 2, -LD / 2, LB2); box(JL, OPT - Y2, D - LD, SB, -W + JL / 2, (Y2 + OPT) / 2, -LD - (D - LD) / 2, LB);   /* 왼쪽 두꺼운 벽 (발코니 쪽 앞부분은 LB2) */                                /* 왼쪽 두꺼운 벽 */
      box(JR, OPT - Y2, LD, SB, -JR / 2, (Y2 + OPT) / 2, -LD / 2, LB2); box(JR, OPT - Y2, D - LD, SB, -JR / 2, (Y2 + OPT) / 2, -LD - (D - LD) / 2, LB);                                    /* 오른쪽 얇은 벽 */
      box(W - JL - JR, OPT - Y2, D - LD, SB, -W + JL + (W - JL - JR) / 2, (Y2 + OPT) / 2, -LD - (D - LD) / 2, LB);   /* 발코니 뒤 덩어리 */
      box(W, TOP - OPT, D, SB, -W / 2, (OPT + TOP) / 2, -D / 2, LB);                                    /* 윗부분 */
      box(W + 0.05, 0.06, D + 0.05, CAPM, -W / 2, TOP + 0.03, -D / 2, LB);                              /* 진회색 마감 */
      const OW = W - JL - JR, OX = -W + JL + OW / 2;
      add(new T.PlaneGeometry(OW, OPT - Y2), BR, OX, (Y2 + OPT) / 2, -LD + 0.012, LB);                 /* 회색 벽돌 벽 */
      const so = add(new T.PlaneGeometry(OW, LD), WD, OX, OPT - 0.006, -LD / 2, LB2); so.rotation.x = Math.PI / 2;   /* 나무 천장 */
      [-0.3, 0.3].forEach(k => { const d = add(new T.CircleGeometry(0.07, 12), pm(M(0xfff6dc, 0xffe2a8, 1.2)), OX + k * OW, OPT - 0.012, -0.45, LB2); d.rotation.x = Math.PI / 2; });
      flat(add(new T.PlaneGeometry(OW, LD), pm(new T.MeshStandardMaterial({ map: xtex('deck', 2, 0.6), roughness: 0.9 })), OX, Y2 + 0.006, -LD / 2, LB2));
      win(OX - OW / 2 + 1.55, (Y2 + 7.225) / 2, -LD + 0.02, 0, 2.7, 7.225 - Y2, LB, { glass: WG2, fr: FR2, mid: 0.85, nosill: true });  /* 큰 통창 (왼쪽), 오른쪽은 벽돌 */
      glassRail(-W + JL, -0.14, -JR, -0.14, Y2, LB2);
      /* 2층 안 → 발코니 통로: 바닥과 양옆 벽 (집 안 앞벽 선 z=-6.35 까지) */
      { const C = Math.cos(th), S = Math.sin(th), toW = (lx, lz) => [LX1 + lx * C + lz * S, ZF - lx * S + lz * C], zEnd = lx => (HZ1 - TH - 0.05 - ZF + lx * S) / C;
        const xa = -4.75, xb = -2.05, za = zEnd(xa) - 0.1, zb = zEnd(xb) - 0.1;
        const fl = flatPoly([toW(xa, -LD), toW(xb, -LD), toW(xb, zb), toW(xa, za)], Y2 + 0.004, new T.MeshStandardMaterial({ map: xtex('deck', 1.2, 1.2), roughness: 0.9 })); PG.remove(fl); fl.userData.wallPart = true; G.g2.add(fl);
        [[xa, za], [xb, zb]].forEach(([x, z]) => box(0.2, H - 0.02, -LD - z, IWM, x, Y2 + H / 2, (-LD + z) / 2, LB2)); } }
    /* ── 2층 가운데: 들어간 테라스 ── */
    { const CT = new T.Group(); CT.userData.wallPart = true; G.g2.add(CT);   /* 가운데 테라스 바닥·난간·차양: 집 안에서도 보이게 */
      prism([[LX1, HZ1], [2.6, HZ1], [2.6, ZF], [LX1, ZF]], Y1, Y2, SU, CT);
      const dk = flatPoly([[LX1, HZ1], [2.6, HZ1], [2.6, ZF], [LX1, ZF]], Y2 + 0.005, pm(new T.MeshStandardMaterial({ map: xtex('deck', 2.5, 0.6), roughness: 0.9 }))); PG.remove(dk); CT.add(dk);
      glassRail(LX1, ZF - 0.1, 2.6, ZF - 0.1, Y2, CT); }
    clad('stucco', 5.2, F[2] - Y1 + 0.42, 0, (Y1 + F[2] + 0.42) / 2, HZ1 + o, 0, G.g2f, sk);
    win(0, (Y2 + 6.55) / 2, HZ1 + 0.02, 0, 3.8, 6.55 - Y2, PG, { glass: WG2, fr: FR2, mid: false, mids: [-0.95, 0.95], nosill: true });
    box(4.6, 0.08, 0.75, CAPM, 0, 6.85, HZ1 + 0.375, PG);   /* 얇은 차양 */
    /* ── 2층 오른쪽: 튀어나온 상자 + 두꺼운 검은 테 창 ── */
    prism([[2.6, HZ1], [HX1, HZ1], [HX1, ZF], [2.6, ZF]], Y1, 8.4, SU);
    prism([[2.6, -8.6], [HX1, -8.6], [HX1, HZ1], [2.6, HZ1]], F[2] - 0.3, 8.4, SU);
    prism([[2.57, -8.63], [HX1 + 0.03, -8.63], [HX1 + 0.03, ZF + 0.03], [2.57, ZF + 0.03]], 8.4, 8.46, CAPM);
    { const cx = 6.6, cy = 5.95, w = 3.3, h = 2.05, t = 0.34; [[0, h / 2 + t / 2, w + t * 2, t], [0, -h / 2 - t / 2, w + t * 2, t], [-(w / 2 + t / 2), 0, t, h], [w / 2 + t / 2, 0, t, h]].forEach(([dx, dy, ww, hh]) => box(ww, hh, 0.3, FR2, cx + dx, cy + dy, ZF + 0.15, PG));
      win(cx, cy, ZF, 0, w, h, PG, { glass: WG2, fr: FR2, mid: -0.55, nosill: true }); box(1.05, 0.07, 0.07, FR2, cx - 1.1, cy, ZF + 0.1, PG); }
    /* 2층 슬래브 밑 (그늘진 처마 천장) */
    flatPoly([[LX1, HZ1], [HX1, HZ1], [HX1, ZF], [LX1, ZF]], Y1 - 0.003, pm(M(0xd8d5cf)), true);
    /* 옆·뒤 벽 마감 (스타코) + 옆·뒤 층 사이 띠 */
    [[0, HZ0 - o, Math.PI, HW], [HX0 - o, HCZ, -Math.PI / 2, HD], [HX1 + o, HCZ, Math.PI / 2, HD]].forEach(([x, z, ry, w]) => clad('stucco', w, F[2], x, F[2] / 2, z, ry, G.ext, sk));
    const BM = new T.MeshStandardMaterial({ map: xtex('stucco', 8, 0.2), color: 0xdedbd5, roughness: 0.9 });
    box(HW + 0.36, 0.26, 0.2, BM, 0, F[1] - 0.05, HZ0 - 0.1, G.ext); [-1, 1].forEach(sd => box(0.2, 0.26, HD + 0.36, BM, sd * (HX1 + 0.1), F[1] - 0.05, HCZ - 0.8, G.ext));
    [[HX0 - 0.1, HZ0 - 0.1], [HX1 + 0.1, HZ0 - 0.1]].forEach(([x, z]) => add(new T.CylinderGeometry(0.05, 0.05, F[2] - 0.2, 8), M(0x5a5d62), x, (F[2] - 0.2) / 2 + 0.1, z, G.ext));
    /* 현관 앞 콘크리트 테라스 */
    flat(add(new T.PlaneGeometry(22, 3.9), new T.MeshStandardMaterial({ map: xtex('paver', 22 / 2.4, 3.9 / 2.4), color: 0xc4c0b8, roughness: 0.95 }), 0, 0.153, -4.0, G.g1f)); }
  /* 방 창문 (노래방은 창문 없음) */
  roomWin('back', -1.5, 1.95, 2.2, 1.2, G.g1);          /* 부엌: 싱크대 위 */
  roomWin('left', -14.3, 2.1, 1.4, 0.9, G.g1);          /* 화장실: 욕조 위 */
  roomWin('left', -8.6, 2.35, 2.4, 1.0, G.g1);          /* 거실: TV 위 창가 */
  roomWin('back', 6.0, 2.0, 1.8, 1.2, G.g1);            /* 침실 */
  roomWin('right', -8.0, 2.0, 1.4, 1.0, G.g1);          /* 계단 옆 */
  roomWin('right', -13.4, 2.1, 1.8, 0.9, G.g1);         /* 침실: 침대 옆 */
  roomWin('left', -8.5, F[1] + 1.9, 2.0, 1.3, G.g2);    /* 음악·노래방 */
  roomWin('back', -6.0, F[1] + 1.9, 1.2, 1.0, G.g2);    /* 서재: 책장 사이 */
  roomWin('left', -12.8, F[1] + 1.95, 2.0, 1.2, G.g2);  /* 서재: 책상 앞 */
  roomWin('right', -8.0, F[1] + 1.8, 1.6, 1.3, G.g2);   /* 계단 올라오는 곳 */
  roomWin('right', -12.4, F[1] + 1.8, 1.6, 1.3, G.g2);  /* 드레스룸 */
  box(22, 1.2, 4, M(0xb3b0aa), 0, 0.0, HZ1 + 2, sc).position.y = -0.45;  /* 현관 테라스 */
  /* 평지붕(옥상 테라스): 스타코 파라펫 + 진회색 캡 + 유리 난간 */
  { const PS = new T.MeshStandardMaterial({ map: xtex('stucco', 9, 0.4), roughness: 0.9 }), CAP = M(0x2a2c30), RX = HX1 + 0.1, RZ0 = HZ0 - 0.1, RZ1 = HZ1 + 0.1;
    box(HW + 0.4, 0.3, HD + 0.4, PS, 0, F[2] - 0.15, HCZ, G.roof);
    flat(add(new T.PlaneGeometry(HW - 0.2, HD - 0.2), new T.MeshStandardMaterial({ map: xtex('deck', 9, 4.5), roughness: 0.9 }), 0, F[2] + 0.012, HCZ, G.roof));
    const SZ = (RZ0 - 8.6) / 2, SL = -8.6 - RZ0, SZL = (RZ0 - 6.8) / 2, SLL = -6.8 - RZ0; [[-0.25, RZ1, 5.7, 0.2], [0, RZ0, 2 * RX + 0.2, 0.2], [-RX, SZL, 0.2, SLL], [RX, SZ, 0.2, SL]].forEach(([x, z, w, d]) => { box(w, 0.42, d, PS, x, F[2] + 0.21, z, G.roof); box(w + 0.02, 0.05, d + 0.02, CAP, x, F[2] + 0.445, z, G.roof); });
    const GR = new T.MeshStandardMaterial({ color: 0xcfe6f2, transparent: true, opacity: 0.3, roughness: 0.05, metalness: 0.3, side: T.DoubleSide, depthWrite: false });
    [[-0.25, RZ1, 5.7, 0], [0, RZ0, 2 * RX, 0], [-RX, SZL, SLL, Math.PI / 2], [RX, SZ, SL, Math.PI / 2]].forEach(([x, z, w, ry]) => { add(new T.PlaneGeometry(w, 0.55), GR, x, F[2] + 0.75, z, G.roof).rotation.y = ry; const tr = box(w, 0.04, 0.05, CAP, x, F[2] + 1.03, z, G.roof); tr.rotation.y = ry; });
    [[-7.5, -15.0], [8.5, -15.0], [-1.6, -7.0], [1.6, -7.0]].forEach(([x, z]) => { box(1.2, 0.36, 0.45, M(0x3a3c40), x, F[2] + 0.18, z, G.roof); for (let k = 0; k < 6; k++) add(new T.SphereGeometry(0.11, 8, 6), FMc([0x4f8f55, 0x3f7f48, 0x5f9f60][k % 3]), x - 0.45 + k * 0.18, F[2] + 0.42, z, G.roof); }); }
    /* 옥상 2인용 벤치: 화분 사이, 마당 쪽을 바라봄 */
    { const bn = new T.Group(); bn.position.set(0, F[2], -6.75); G.roof.add(bn); const BW2 = M(0xa8734a), BI = M(0x2a2a2e);
      for (let k = 0; k < 4; k++) box(1.7, 0.05, 0.11, BW2, 0, 0.48, -0.2 + k * 0.13, bn); for (let k = 0; k < 3; k++) box(1.7, 0.1, 0.04, BW2, 0, 0.72 + k * 0.15, -0.3, bn).rotation.x = -0.15;
      [-0.78, 0.78].forEach(x => { box(0.06, 0.46, 0.06, BI, x, 0.23, 0.2, bn); box(0.06, 0.95, 0.06, BI, x, 0.48, -0.3, bn).rotation.x = -0.1; box(0.06, 0.05, 0.5, BI, x, 0.68, 0, bn); add(new T.SphereGeometry(0.04, 8, 6), BI, x, 0.7, 0.24, bn); }); }
  /* 다락방 (지붕 위 작은 방) */
  const AX0 = -3, AX1 = 3, AZ0 = -15.7, AZ1 = -11.5, AH = 2.4;
  regWall(2, 'x', AZ0, AX0, AX1, [box(6, AH, 0.25, WALL, 0, F[2] + AH / 2, AZ0, G.gA)], G.gA, F[2]);
  regWall(2, 'z', AX0, AZ0, AZ1, [box(0.25, AH, 4.2, WALL, AX0, F[2] + AH / 2, -13.6, G.gA)], G.gA, F[2]);
  const RD0 = -13.75, RD1 = -12.85, RDH = 1.95;   /* 옥상으로 나가는 문 (오른쪽 벽) */
  regWall(2, 'z', AX1, AZ0, AZ1, [box(0.25, AH, RD0 + 15.7, WALL, AX1, F[2] + AH / 2, (RD0 - 15.7) / 2, G.gA), box(0.25, AH, -11.5 - RD1, WALL, AX1, F[2] + AH / 2, (RD1 - 11.5) / 2, G.gA),
    box(0.25, AH - RDH, RD1 - RD0, WALL, AX1, F[2] + (AH + RDH) / 2, (RD0 + RD1) / 2, G.gA)], G.gA, F[2]);
  { const FR = M(0x26282c), GL = new T.MeshStandardMaterial({ color: 0xcfe6f2, transparent: true, opacity: 0.35, roughness: 0.05, metalness: 0.3, side: T.DoubleSide, depthWrite: false }), zc = (RD0 + RD1) / 2, dw = RD1 - RD0;
    [RD0 + 0.03, RD1 - 0.03].forEach(z => box(0.34, RDH, 0.06, FR, AX1, F[2] + RDH / 2, z, G.gA)); box(0.34, 0.07, dw, FR, AX1, F[2] + RDH - 0.03, zc, G.gA); box(0.36, 0.04, dw, M(0x8a6a48), AX1, F[2] + 0.04, zc, G.gA);
    const dl = new T.Group(); dl.position.set(AX1 + 0.16, F[2] + 0.05, RD0 + 0.03); G.gA.add(dl);   /* 바깥으로 활짝 열어 둔 유리문 */
    [[0.05, RDH - 0.12, 0.04, (RDH - 0.12) / 2], [0.05, RDH - 0.12, dw - 0.1, (RDH - 0.12) / 2], [dw - 0.06, 0.07, (dw - 0.06) / 2, RDH - 0.15], [dw - 0.06, 0.22, (dw - 0.06) / 2, 0.11], [dw - 0.06, 0.05, (dw - 0.06) / 2, 1.0]].forEach(([w, h, x, y]) => box(w, h, 0.045, FR, x, y, 0, dl));
    add(new T.PlaneGeometry(dw - 0.14, RDH - 0.35), GL, (dw - 0.06) / 2, RDH / 2 + 0.02, 0, dl); add(new T.SphereGeometry(0.035, 10, 8), BRASS, dw - 0.13, 0.92, 0.05, dl);
    flat(add(new T.PlaneGeometry(0.55, 0.8), M(0x9a5a4a), 2.5, F[2] + 0.032, zc, G.gA)); flat(add(new T.PlaneGeometry(0.6, 0.85), M(0x5c6b5e), 3.55, F[2] + 0.03, zc, G.gA));   /* 안팎 발매트 */
    box(0.12, 0.2, 0.12, FR, AX1 + 0.2, F[2] + 2.14, zc, G.gA); add(new T.SphereGeometry(0.075, 12, 8), M(0xfff1cc, 0xffd48a, 1.3), AX1 + 0.22, F[2] + 2.02, zc, G.gA); }
  box(6, AH, 0.25, WALL, 0, F[2] + AH / 2, AZ1, G.gAf);
  regWall(2, 'x', AZ1 - 0.2, AX0, AX1, [box(6, AH, 0.12, WALL, 0, F[2] + AH / 2, AZ1 - 0.2, G.gA)], G.gA, F[2]);   /* 다락 안쪽 앞벽 */
  { const SM = new T.MeshStandardMaterial({ map: xtex('stucco', 2.8, 1.2), roughness: 0.9 });
    box(6.7, 0.32, 4.9, SM, 0, F[2] + AH + 0.16, -13.6, G.gAr); box(6.74, 0.05, 4.94, M(0x2a2c30), 0, F[2] + AH + 0.34, -13.6, G.gAr);
    const so = add(new T.PlaneGeometry(6.6, 0.55), new T.MeshStandardMaterial({ map: xtex('slat', 8, 0.7), roughness: 0.8 }), 0, F[2] + AH - 0.005, AZ1 + 0.42, G.gAf); so.rotation.x = Math.PI / 2;
    box(6.7, 0.32, 0.6, SM, 0, F[2] + AH + 0.16, AZ1 + 0.42, G.gAf);
    clad('stucco', 6, AH, 0, F[2] + AH / 2, AZ1 + 0.131, 0, G.gAf, 2.4); clad('stucco', 6, AH, 0, F[2] + AH / 2, AZ0 - 0.131, Math.PI, G.gAr, 2.4);
    clad('stucco', 4.2, AH, -3.131, F[2] + AH / 2, -13.6, -Math.PI / 2, G.gAr, 2.4);
    clad('stucco', RD0 + 15.7, AH, 3.131, F[2] + AH / 2, (RD0 - 15.7) / 2, Math.PI / 2, G.gAr, 2.4); clad('stucco', -11.5 - RD1, AH, 3.131, F[2] + AH / 2, (RD1 - 11.5) / 2, Math.PI / 2, G.gAr, 2.4); clad('stucco', RD1 - RD0, AH - RDH, 3.131, F[2] + (AH + RDH) / 2, (RD0 + RD1) / 2, Math.PI / 2, G.gAr, 2.4);
    win(0, F[2] + 1.2, AZ1 + 0.13, 0, 3.6, 1.55, G.gAf, { warm: true, mid: 0.9 }); }
  flat(add(new T.PlaneGeometry(5.7, 3.9), M(0xd2a679), 0, F[2] + 0.02, -13.6, G.gA));
  /* 다락: 쿠션·러그·꼬마전구·망원경 */
  flat(add(new T.CircleGeometry(1.0, 24), M(0xc9a6ff), 0.9, F[2] + 0.04, -13.9, G.iA));
  /* 다락: 둥근 2인 소파(방석·쿠션·다리) + 빈백 + 작은 원목 테이블(랜턴·책) + 낮은 책꽂이 + 별 쿠션 */
  { const so = new T.Group(); so.position.set(1.2, F[2], -15.15); G.iA.add(so); const SA = M(0xe0a890), SAD = M(0xcf9078);
    rbox(1.9, 0.22, 0.72, 0.06, SAD, 0, 0.19, 0, so); [-0.4, 0.4].forEach(x => { rbox(0.78, 0.15, 0.6, 0.06, SA, x, 0.36, 0.06, so); rbox(0.78, 0.46, 0.18, 0.08, SA, x, 0.66, -0.26, so); });
    [-0.9, 0.9].forEach(x => rbox(0.2, 0.46, 0.72, 0.09, SAD, x, 0.38, 0, so)); [[-0.8, -0.28], [0.8, -0.28], [-0.8, 0.28], [0.8, 0.28]].forEach(([x, z]) => add(new T.CylinderGeometry(0.025, 0.018, 0.09, 8), M(0x6b4a33), x, 0.045, z, so));
    [[-0.45, 0xff8fa6], [0.45, 0x8fd6b4]].forEach(([x, c]) => rbox(0.38, 0.36, 0.12, 0.06, M(c), x, 0.62, -0.1, so).rotation.x = -0.2); }
  { const bb = add(new T.SphereGeometry(0.42, 18, 12), M(0x5aa9d8), -1.9, F[2] + 0.3, -12.4, G.iA); bb.scale.set(1, 0.7, 1); add(new T.SphereGeometry(0.3, 14, 10), M(0x5aa9d8), -2.05, F[2] + 0.55, -12.6, G.iA).scale.set(1, 0.8, 0.7); }
  { const t3 = new T.Group(); t3.position.set(-0.2, F[2], -14.9); G.iA.add(t3); rbox(0.6, 0.04, 0.45, 0.02, M(0xa8734a), 0, 0.42, 0, t3); [[-0.25, -0.18], [0.25, -0.18], [-0.25, 0.18], [0.25, 0.18]].forEach(([x, z]) => add(new T.CylinderGeometry(0.02, 0.016, 0.4, 6), M(0x6b4a33), x, 0.2, z, t3));
    const ln = new T.Group(); ln.position.set(-0.12, 0.44, 0); t3.add(ln); box(0.16, 0.02, 0.16, M(0x2a2a2a), 0, 0.01, 0, ln); box(0.16, 0.02, 0.16, M(0x2a2a2a), 0, 0.25, 0, ln); [[-1, -1], [1, -1], [-1, 1], [1, 1]].forEach(([a, b]) => box(0.015, 0.24, 0.015, M(0x2a2a2a), a * 0.07, 0.13, b * 0.07, ln));
    add(new T.SphereGeometry(0.04, 10, 8), M(0xffe9b8, 0xffc060, 1.4), 0, 0.12, 0, ln); add(new T.TorusGeometry(0.03, 0.006, 6, 12), M(0x2a2a2a), 0, 0.29, 0, ln);
    box(0.18, 0.04, 0.24, M(0x8a5a9a), 0.15, 0.46, 0.02, t3).rotation.y = 0.3; }
  { const lb = new T.Group(); lb.position.set(-2.55, F[2], -14.2); lb.rotation.y = Math.PI / 2; G.iA.add(lb); const SW = M(0xa8734a); box(1.2, 0.05, 0.36, SW, 0, 0.75, 0, lb); box(1.2, 0.05, 0.36, SW, 0, 0.38, 0, lb); box(1.2, 0.05, 0.36, SW, 0, 0.03, 0, lb); [-0.58, 0.58].forEach(x => box(0.04, 0.78, 0.36, SW, x, 0.39, 0, lb)); box(1.2, 0.78, 0.02, M(0x8a5a3c), 0, 0.39, -0.17, lb);
    for (let k = 0; k < 12; k++) box(0.06, 0.26 + (k * 7 % 5) * 0.02, 0.24, Mc(bookC2[k % bookC2.length]), -0.5 + k * 0.075, 0.2 + (k * 7 % 5) * 0.01, 0.02, lb);
    potPlant(-0.3, 0.775, 0, lb, 0.6, 0xffffff, 0x58a060); add(new T.SphereGeometry(0.08, 12, 8), M(0xffd36b), 0.3, 0.86, 0, lb); }
  { const ss = new T.Shape(); for (let k = 0; k < 10; k++) { const r = k % 2 ? 0.1 : 0.22, a = k / 10 * Math.PI * 2 + Math.PI / 2; k ? ss.lineTo(Math.cos(a) * r, Math.sin(a) * r) : ss.moveTo(Math.cos(a) * r, Math.sin(a) * r); }
    const sg = new T.ExtrudeGeometry(ss, { depth: 0.08, bevelEnabled: true, bevelThickness: 0.03, bevelSize: 0.03, bevelSegments: 2 }); const st2 = add(sg, M(0xffd36b), 0.3, F[2] + 0.44, -14.95, G.iA); st2.rotation.x = -0.3; }
  /* 다락 바닥 구멍 + 사다리 윗부분 + 화살표 */
  flat(add(new T.PlaneGeometry(1.1, 0.9), M(0x1a1414), -1.6, F[2] + 0.035, -15.05, G.iA));
  [[-2.15, -15.05, 0.08, 1.0], [-1.05, -15.05, 0.08, 1.0], [-1.6, -15.52, 1.2, 0.08], [-1.6, -14.58, 1.2, 0.08]].forEach(([x, z, w, d]) => box(w, 0.06, d, WOOD, x, F[2] + 0.06, z, G.iA));
  [-1.96, -1.24].forEach(x => box(0.08, 0.9, 0.1, WOOD, x, F[2] + 0.45, -15.45, G.iA));
  box(0.72, 0.08, 0.12, WOOD, -1.6, F[2] + 0.85, -15.45, G.iA);
  let atticArrow = null;
  { const ar = new T.Shape(); ar.moveTo(-0.22, 0.28); ar.lineTo(0.22, 0.28); ar.lineTo(0.22, -0.02); ar.lineTo(0.42, -0.02); ar.lineTo(0, -0.42); ar.lineTo(-0.42, -0.02); ar.lineTo(-0.22, -0.02);
    atticArrow = flat(add(new T.ShapeGeometry(ar), new T.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0.75 }), -1.6, F[2] + 0.05, -14.1, G.iA)); atticArrow.rotation.z = Math.PI; }
  { const tg = new T.Group(); tg.position.set(2.1, F[2], -12.3); G.iA.add(tg);   /* 망원경: 삼각대 + 황동 경통 */
    [0, 2.1, 4.2].forEach(a => { const l = box(0.05, 1.25, 0.05, DARK, Math.sin(a) * 0.28, 0.58, Math.cos(a) * 0.28, tg); l.rotation.set(Math.cos(a) * 0.42, 0, -Math.sin(a) * 0.42); });
    const tube = new T.Group(); tube.position.y = 1.2; tube.rotation.set(-0.75, -0.6, 0); tg.add(tube);
    add(new T.CylinderGeometry(0.12, 0.17, 1.2, 16), M(0xc9a24a, 0x3a2a10, 0.2), 0, 0.2, 0, tube);
    add(new T.CylinderGeometry(0.18, 0.18, 0.12, 16), M(0x2c3a5a), 0, 0.82, 0, tube);
    add(new T.CylinderGeometry(0.05, 0.05, 0.18, 10), DARK, 0, -0.45, 0, tube); }
  for (let i = 0; i < 14; i++) add(new T.SphereGeometry(0.05, 6, 4), B([0xffe08a, 0xff9fb0, 0x9fe3ff][i % 3]), -2.7 + i * 0.41, F[2] + AH - 0.2 - Math.sin(i / 13 * Math.PI) * 0.25, AZ0 + 0.2, G.iA);
  const atticL = new T.PointLight(0xffd8a0, 0.8, 6); atticL.position.set(0, F[2] + 1.8, -13.6); G.gA.add(atticL);

  /* ───── 1층: 왼쪽 뒤 화장실 / 가운데 뒤 부엌(큰 아일랜드) / 왼쪽 앞 거실(소파·TV) / 오른쪽 앞 계단 / 오른쪽 뒤 침실 ───── */
  const l1 = new T.PointLight(0xffd8a8, 0.5, 26); l1.position.set(-1, 2.9, -11); G.g1.add(l1);
  /* 부엌: 뒷벽 하부장(문·서랍·손잡이) + 인덕션·오븐·후드 + 창 아래 싱크볼·구스넥 수전 + 작은 상부장·오픈 선반 + 타일 벽 + 양문형 냉장고 */
  { const K = new T.Group(); G.i1.add(K); const CAB = M(0x4d6b74), CABI = M(0x557a84), KICK = M(0x2a3438), ZB = -15.28;
    const tile = canTex(256, 128, (g, w, h) => { g.fillStyle = '#c9d6d8'; g.fillRect(0, 0, w, h); g.fillStyle = '#f4f6f4'; for (let r = 0; r < 4; r++) for (let c = -1; c < 5; c++) g.fillRect(c * 64 + (r % 2) * 32 + 2, r * 32 + 2, 60, 28); }, 6, 2);
    add(new T.PlaneGeometry(5.2, 1.0), new T.MeshStandardMaterial({ map: tile, roughness: 0.4 }), -1.5, 1.48, -15.68, K);
    box(5.2, 0.1, 0.75, KICK, -1.5, 0.05, ZB + 0.02, K); box(5.2, 0.82, 0.8, CAB, -1.5, 0.51, ZB - 0.03, K);
    for (let n = 0; n < 8; n++) { const x = -3.75 + n * 0.6; if (n < 2) continue; door(0.58, 0.16, CAB, CABI, x, 0.83, ZB + 0.385, K); bar(0.22, 'x', CHROME, x, 0.83, ZB + 0.4, K, 0.01); }
    for (let n = 2; n < 8; n++) { const x = -3.75 + n * 0.6; door(0.58, 0.56, CAB, CABI, x, 0.42, ZB + 0.385, K); bar(0.3, 'y', CHROME, x + (n % 2 ? 0.2 : -0.2), 0.55, ZB + 0.4, K, 0.01); }
    /* 오븐 (인덕션 아래) */
    { const ox = -3.47; box(1.16, 0.78, 0.03, M(0x1e2226), ox, 0.49, ZB + 0.39, K); box(1.0, 0.36, 0.02, M(0x101418, 0x2a1810, 0.3), ox, 0.38, ZB + 0.41, K); bar(0.9, 'x', CHROME, ox, 0.63, ZB + 0.4, K, 0.013);
      [-0.42, -0.26, 0.26, 0.42].forEach(dx => add(new T.CylinderGeometry(0.03, 0.03, 0.03, 12), CHROME, ox + dx, 0.83, ZB + 0.41, K).rotation.x = Math.PI / 2);
      box(0.3, 0.07, 0.02, M(0x0a1a14, 0x58d68d, 0.6), ox, 0.83, ZB + 0.405, K); }
    /* 상판: 대리석 + 앞 모서리 */
    rbox(5.3, 0.07, 0.92, 0.025, MARBLE, -1.5, 0.95, ZB + 0.01, K);
    /* 인덕션 + 냄비 + 주전자 */
    { const ix = -3.47; box(0.95, 0.012, 0.6, M(0x121417), ix, 0.99, ZB + 0.02, K);
      [[-0.22, -0.13, 0.12], [0.22, -0.13, 0.09], [-0.22, 0.15, 0.09], [0.22, 0.15, 0.12]].forEach(([dx, dz, r]) => flat(add(new T.RingGeometry(r - 0.012, r, 24), M(0x8a3a2a, 0xff5030, 0.25), ix + dx, 0.998, ZB + 0.02 + dz, K)));
      const kt = new T.Group(); kt.position.set(ix - 0.22, 0.995, ZB - 0.11); K.add(kt); add(new T.SphereGeometry(0.13, 16, 12, 0, Math.PI * 2, 0, Math.PI * 0.62), M(0xd8344a), 0, 0.02, 0, kt).scale.set(1, 1.1, 1);
      add(new T.CylinderGeometry(0.11, 0.12, 0.03, 16), M(0x2a2a2a), 0, 0.03, 0, kt); add(new T.TorusGeometry(0.08, 0.012, 6, 14, Math.PI), M(0x2a2a2a), 0, 0.16, 0, kt); add(new T.CylinderGeometry(0.012, 0.022, 0.14, 8), M(0xd8344a), 0.13, 0.07, 0, kt).rotation.z = -0.9;
      const pot = new T.Group(); pot.position.set(ix + 0.22, 0.995, ZB + 0.17); K.add(pot); add(new T.CylinderGeometry(0.12, 0.11, 0.13, 18, 1, true), CHROME, 0, 0.07, 0, pot).material.side = T.DoubleSide; add(new T.CylinderGeometry(0.125, 0.125, 0.015, 18), CHROME, 0, 0.14, 0, pot); nob(M(0x2a2a2a), 0, 0.16, 0, pot, 0.02);
      [-1, 1].forEach(sd => box(0.06, 0.015, 0.03, M(0x2a2a2a), sd * 0.15, 0.11, 0, pot)); }
    /* 후드: 굴뚝형 */
    { const hx = -3.55; const hs = new T.Shape(); hs.moveTo(-0.44, 0); hs.lineTo(0.44, 0); hs.lineTo(0.18, 0.32); hs.lineTo(-0.18, 0.32); hs.lineTo(-0.44, 0);
      const hg = new T.ExtrudeGeometry(hs, { depth: 0.5, bevelEnabled: false }); hg.translate(0, 0, -0.25); add(hg, STEEL, hx, 2.05, -15.43, K);
      box(0.9, 0.05, 0.52, M(0x9aa2a8), hx, 2.03, -15.43, K); box(0.36, 0.9, 0.3, STEEL, hx, 2.82, -15.55, K); box(0.7, 0.01, 0.3, M(0xfff1c8, 0xffe0a0, 1), hx, 2.005, -15.43, K); }
    /* 싱크볼 + 구스넥 수전 + 세제 + 행주 */
    { const sx = -1.2; box(0.9, 0.012, 0.5, M(0x6f767c), sx, 0.988, ZB + 0.04, K); box(0.96, 0.02, 0.56, CHROME, sx, 0.98, ZB + 0.04, K); box(0.84, 0.014, 0.44, M(0x4a5056), sx, 0.99, ZB + 0.04, K);
      add(new T.CylinderGeometry(0.03, 0.04, 0.05, 12), CHROME, sx, 1.01, ZB - 0.3, K); add(new T.CylinderGeometry(0.018, 0.018, 0.38, 10), CHROME, sx, 1.2, ZB - 0.3, K);
      const arc = add(new T.TorusGeometry(0.13, 0.018, 8, 16, Math.PI), CHROME, sx, 1.39, ZB - 0.17, K); arc.rotation.y = Math.PI / 2; add(new T.CylinderGeometry(0.02, 0.016, 0.1, 10), CHROME, sx, 1.34, ZB - 0.04, K);
      box(0.03, 0.09, 0.015, CHROME, sx + 0.08, 1.07, ZB - 0.3, K).rotation.z = -0.5;
      add(new T.CylinderGeometry(0.035, 0.04, 0.16, 10), M(0x7ad3b8), sx + 0.55, 1.07, ZB - 0.25, K); add(new T.CylinderGeometry(0.008, 0.008, 0.06, 6), M(0xffffff), sx + 0.55, 1.18, ZB - 0.25, K);
      box(0.22, 0.015, 0.3, M(0xffd36b), sx + 0.85, 0.995, ZB - 0.1, K); }
    /* 도마·레몬·칼꽂이·조리도구통·커피머신 */
    { const bx = 0.25; rbox(0.42, 0.03, 0.28, 0.012, M(0xc99a62), bx, 1.0, ZB - 0.05, K).rotation.y = 0.2; [[-0.05, 0.02], [0.08, -0.04]].forEach(([dx, dz]) => add(new T.SphereGeometry(0.045, 10, 8), M(0xffe04a), bx + dx, 1.05, ZB - 0.05 + dz, K).scale.set(1.25, 1, 1));
      const kb = box(0.12, 0.22, 0.12, M(0x3a2a1e), -0.05, 1.09, ZB - 0.25, K); kb.rotation.x = -0.25; [-0.03, 0, 0.03].forEach(dx => box(0.015, 0.08, 0.03, M(0x1a1a1a), -0.05 + dx, 1.23, ZB - 0.28, K));
      add(new T.CylinderGeometry(0.06, 0.055, 0.15, 12), M(0xf4efe7), -2.15, 1.06, ZB - 0.25, K); [[-0.02, 0.1], [0.02, -0.12], [0, 0.02]].forEach(([dx, r]) => { const u = box(0.015, 0.22, 0.015, M(0x6e4a30), -2.15 + dx, 1.2, ZB - 0.25, K); u.rotation.z = r; });
      const cm = new T.Group(); cm.position.set(0.8, 0.985, ZB - 0.1); K.add(cm); rbox(0.28, 0.36, 0.3, 0.03, M(0x2a2a2e), 0, 0.18, 0, cm); box(0.2, 0.04, 0.12, CHROME, 0, 0.12, 0.13, cm); add(new T.CylinderGeometry(0.045, 0.04, 0.08, 12), M(0xffffff), 0, 0.04, 0.1, cm); box(0.1, 0.03, 0.02, M(0x0a1a14, 0x8fd3ff, 0.6), 0, 0.29, 0.155, cm); }
    /* 상부장 (문짝·손잡이) + 오픈 선반 (접시·유리병) */
    [2.25, 2.75].forEach(y => box(1.3, 0.04, 0.3, M(0xa8734a), 0.55, y, -15.53, K));
    for (let n = 0; n < 4; n++) add(new T.CylinderGeometry(0.12, 0.12, 0.02, 16), M(0xf8f6f0), 0.12 + n * 0.035, 2.4, -15.55, K).rotation.x = Math.PI / 2 - 0.15;
    [[0.55, 0xf0b43c], [0.75, 0xb3333c], [0.95, 0x6fa8c9]].forEach(([x, c]) => { add(new T.CylinderGeometry(0.06, 0.06, 0.16, 12), new T.MeshStandardMaterial({ color: 0xe6f0f4, transparent: true, opacity: 0.55, roughness: 0.1 }), x, 2.35, -15.52, K); add(new T.CylinderGeometry(0.055, 0.055, 0.1, 12), M(c), x, 2.32, -15.52, K); add(new T.CylinderGeometry(0.062, 0.062, 0.03, 12), M(0xa8734a), x, 2.445, -15.52, K); });
    potPlant(0.3, 2.77, -15.52, K, 0.7, 0xf4efe7, 0x5aa060); [0.7, 0.9, 1.05].forEach((x, k) => add(new T.CylinderGeometry(0.06, 0.05, 0.14, 12), M([0xffffff, 0xff8fa6, 0x8fd3ff][k]), x, 2.84, -15.52, K));
    /* 양문형 냉장고 */
    { const R = new T.Group(); R.position.set(2.3, 0, -15.3); K.add(R); const SS = new T.MeshStandardMaterial({ color: 0xc7ccd1, metalness: 0.55, roughness: 0.35 }), GAP = M(0x3a3e44);
      rbox(1.0, 1.9, 0.8, 0.05, SS, 0, 0.97, 0, R); box(0.96, 0.06, 0.05, M(0x2a2e33), 0, 0.05, 0.39, R);
      box(0.98, 0.012, 0.02, GAP, 0, 0.74, 0.405, R); box(0.012, 1.14, 0.02, GAP, 0, 1.32, 0.405, R);
      [-0.06, 0.06].forEach(x => bar(0.72, 'y', CHROME, x, 1.32, 0.38, R, 0.016)); bar(0.6, 'x', CHROME, 0, 0.66, 0.38, R, 0.016);
      rbox(0.24, 0.34, 0.03, 0.03, M(0x2a2e33), -0.27, 1.35, 0.405, R); box(0.1, 0.06, 0.03, M(0x8a9096), -0.27, 1.3, 0.42, R); box(0.18, 0.05, 0.01, M(0x0a1a2a, 0x8fd3ff, 0.8), -0.27, 1.46, 0.425, R);
      [[0.24, 1.6, 0xff8fa6], [0.33, 1.45, 0xffd36b], [0.2, 1.2, 0x8fd6b4]].forEach(([x, y, c]) => add(new T.CylinderGeometry(0.025, 0.025, 0.02, 10), M(c), x, y, 0.415, R).rotation.x = Math.PI / 2);
      const ph = add(new T.PlaneGeometry(0.16, 0.2), new T.MeshBasicMaterial({ map: canTex(64, 80, (g) => { g.fillStyle = '#fff'; g.fillRect(0, 0, 64, 80); const gr = g.createLinearGradient(0, 0, 0, 64); gr.addColorStop(0, '#8fd3ff'); gr.addColorStop(1, '#ffd0a0'); g.fillStyle = gr; g.fillRect(5, 5, 54, 54); g.fillStyle = '#5a3c28'; g.beginPath(); g.arc(24, 40, 9, 0, 7); g.arc(42, 40, 9, 0, 7); g.fill(); g.fillStyle = '#e2556b'; g.font = '14px sans-serif'; g.fillText('♥', 27, 74); }) }), 0.27, 1.5, 0.416, R); ph.rotation.z = -0.08;
      box(0.15, 0.17, 0.002, M(0xfff6d2), 0.22, 1.22, 0.413, R).rotation.z = 0.06;
      potPlant(-0.25, 1.93, 0, R, 0.7, 0xb5653c); add(new T.CylinderGeometry(0.16, 0.13, 0.14, 14, 1, true), M(0xc9a26a), 0.18, 2.0, 0, R); }
  }
  /* 아일랜드 식탁: 수납 쪽 서랍·문, 앉는 쪽 패널, 대리석 상판 + 과일 그릇·꽃병 + 펜던트 조명 3개 */
  { const I = new T.Group(); I.position.set(-1.5, 0, -12.3); G.i1.add(I); const IW = M(0x7a5a43), IWI = M(0x86664d);
    box(3.7, 0.08, 1.4, M(0x3a2a1e), 0, 0.04, 0, I); box(3.8, 0.84, 1.5, IW, 0, 0.5, 0, I);
    for (let n = 0; n < 6; n++) { const x = -1.55 + n * 0.62; door(0.6, 0.18, IW, IWI, x, 0.8, -0.76, I).rotation.y = Math.PI; bar(0.2, 'x', BRASS, x, 0.8, -0.77, I, 0.01).rotation.y = Math.PI;
      door(0.6, 0.56, IW, IWI, x, 0.38, -0.76, I).rotation.y = Math.PI; nob(BRASS, x + (n % 2 ? 0.22 : -0.22), 0.55, -0.8, I, 0.022); }
    for (let n = 0; n < 5; n++) { door(0.7, 0.7, IW, IWI, -1.48 + n * 0.74, 0.46, 0.76, I); }
    rbox(4.1, 0.09, 1.8, 0.035, MARBLE, 0, 0.95, 0.0, I);
    { const fb = new T.Group(); fb.position.set(-1.1, 1.0, -0.1); I.add(fb); add(new T.SphereGeometry(0.22, 18, 10, 0, Math.PI * 2, Math.PI / 2, Math.PI / 2), M(0xf4efe7), 0, 0.17, 0, fb).material.side = T.DoubleSide;
      [[0, 0xff5a4a, 0.08], [0.1, 0xffa23a, 0.075], [-0.1, 0xffe04a, 0.07], [0.04, 0x9ad04a, 0.07], [-0.05, 0xff5a4a, 0.07]].forEach(([dx, c, r], k) => add(new T.SphereGeometry(r, 12, 10), M(c), dx, 0.1 + (k > 2 ? 0.08 : 0), (k % 2 ? 0.06 : -0.05), fb)); }
    { const vs = new T.Group(); vs.position.set(0.9, 1.0, 0); I.add(vs); add(new T.CylinderGeometry(0.07, 0.1, 0.3, 14), new T.MeshStandardMaterial({ color: 0xbfe2f0, transparent: true, opacity: 0.6, roughness: 0.1 }), 0, 0.15, 0, vs);
      for (let k = 0; k < 7; k++) { const a = k * 0.9, st = add(new T.CylinderGeometry(0.006, 0.006, 0.35, 5), M(0x4f8f55), Math.cos(a) * 0.03, 0.4, Math.sin(a) * 0.03, vs); st.rotation.set(Math.sin(a) * 0.3, 0, Math.cos(a) * 0.3);
        add(new T.SphereGeometry(0.05, 8, 6), FM([0xff8fa6, 0xffffff, 0xffd36b][k % 3]), Math.cos(a) * 0.09, 0.58 + (k % 2) * 0.05, Math.sin(a) * 0.09, vs); } }
    [[-0.3, 0.45], [0.3, 0.45]].forEach(([dx, dz]) => { rbox(0.38, 0.01, 0.28, 0.005, M(0xd9c7a8), dx, 1.0, dz, I); add(new T.CylinderGeometry(0.1, 0.1, 0.015, 18), M(0xffffff), dx, 1.01, dz, I); });
    [-1.2, 0, 1.2].forEach(x => { add(new T.CylinderGeometry(0.006, 0.006, 0.9, 4), M(0x222222), x, 2.85, 0, I); add(new T.SphereGeometry(0.2, 18, 10, 0, Math.PI * 2, 0, Math.PI / 2), M(0x2f3a3a), x, 2.25, 0, I).material.side = T.DoubleSide;
      add(new T.SphereGeometry(0.06, 10, 8), M(0xfff1c8, 0xffe0a0, 1), x, 2.27, 0, I); add(new T.CylinderGeometry(0.04, 0.04, 0.06, 10), BRASS, x, 2.47, 0, I); }); }
  /* 바 스툴 4개: 둥근 방석·등받이·다리 4개·발받침 링 */
  [-2.9, -2.0, -1.0, -0.1].forEach(x => { const st = new T.Group(); st.position.set(x, 0, -11.05); G.i1.add(st); const SL = M(0x3a3a40);
    add(new T.CylinderGeometry(0.22, 0.2, 0.08, 18), M(0xc9a26a), 0, 0.74, 0, st); add(new T.CylinderGeometry(0.21, 0.21, 0.02, 18), M(0xa8734a), 0, 0.69, 0, st);
    [[1, 1], [1, -1], [-1, 1], [-1, -1]].forEach(([a, b]) => { const l = add(new T.CylinderGeometry(0.018, 0.022, 0.72, 6), SL, a * 0.15, 0.35, b * 0.15, st); l.rotation.set(b * 0.12, 0, -a * 0.12); });
    flat(add(new T.TorusGeometry(0.19, 0.012, 6, 20), SL, 0, 0.28, 0, st)); [-1, 1].forEach(sd => add(new T.CylinderGeometry(0.014, 0.014, 0.34, 6), SL, sd * 0.13, 0.94, 0.16, st));
    rbox(0.34, 0.12, 0.04, 0.02, M(0xc9a26a), 0, 1.1, 0.17, st); });
  /* TV 영상: 멍뭉이 공놀이 → 펭귄 썰매 → 하트 불꽃놀이 (7초씩 돌아가며, 1층 실내에서만 그림) */
  const tvCan = document.createElement('canvas'); tvCan.width = 320; tvCan.height = 180; const tvTex = new T.CanvasTexture(tvCan); let tvLast = -1;
  function drawTV(t) { const g = tvCan.getContext('2d'), w = 320, h = 180, sc2 = Math.floor(t / 7) % 3, lt = t % 7; g.save();
    const cap = (txt) => { g.font = 'bold 18px "Gowun Dodum", sans-serif'; g.textAlign = 'center'; g.lineWidth = 4; g.strokeStyle = 'rgba(0,0,0,.65)'; g.strokeText(txt, w / 2, h - 22); g.fillStyle = '#fff'; g.fillText(txt, w / 2, h - 22); g.textAlign = 'left'; };
    if (sc2 === 0) { const gr = g.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, '#6ec3ff'); gr.addColorStop(1, '#cfeeff'); g.fillStyle = gr; g.fillRect(0, 0, w, h);
      g.fillStyle = '#fff'; [[60, 40], [210, 30]].forEach(([x, y], k) => { const cx = (x - t * (12 + k * 6)) % (w + 80); const X = cx < -40 ? cx + w + 80 : cx; [[0, 0, 14], [14, -6, 12], [28, 0, 13]].forEach(([dx, dy, r]) => { g.beginPath(); g.arc(X + dx, y + dy, r, 0, 7); g.fill(); }); });
      g.fillStyle = '#7fcf6a'; g.fillRect(0, 128, w, h - 128); g.fillStyle = '#6ab85a'; for (let k = 0; k < 12; k++) { const x = ((k * 40 - t * 120) % (w + 40) + w + 40) % (w + 40) - 20; g.fillRect(x, 136, 18, 4); }
      const bx = 230 + Math.sin(t * 1.3) * 20, by = 130 - Math.abs(Math.sin(t * 5)) * 55; g.fillStyle = '#ff5a6a'; g.beginPath(); g.arc(bx, by - 10, 10, 0, 7); g.fill(); g.strokeStyle = '#fff'; g.lineWidth = 2; g.beginPath(); g.arc(bx, by - 10, 10, 0.3, 2); g.stroke();
      const px = 120 + Math.sin(t * 1.3) * 18, run = t * 14, py = 120 - Math.abs(Math.sin(run)) * 6; g.fillStyle = '#f0a54a';
      for (let k = 0; k < 4; k++) { const lx = px - 18 + k * 12, sw = Math.sin(run + k * 1.6) * 5; g.fillRect(lx + sw, py + 6, 6, 14); }
      g.beginPath(); g.ellipse(px, py, 28, 15, 0, 0, 7); g.fill(); g.beginPath(); g.arc(px + 30, py - 12, 14, 0, 7); g.fill();
      g.save(); g.translate(px - 26, py - 6); g.rotate(-0.8 + Math.sin(t * 20) * 0.5); g.fillRect(0, -3, 16, 6); g.restore();
      g.fillStyle = '#b8742a'; g.beginPath(); g.ellipse(px + 24, py - 22, 5, 9, -0.5, 0, 7); g.fill(); g.beginPath(); g.ellipse(px + 38, py - 22, 5, 9, 0.5, 0, 7); g.fill();
      g.fillStyle = '#222'; g.beginPath(); g.arc(px + 34, py - 14, 2.2, 0, 7); g.fill(); g.beginPath(); g.arc(px + 43, py - 9, 3, 0, 7); g.fill(); g.fillStyle = '#ff7a8a'; g.beginPath(); g.ellipse(px + 41, py - 2, 3, 5, 0, 0, 7); g.fill();
      for (let k = 0; k < 3; k++) { g.strokeStyle = 'rgba(255,255,255,.8)'; g.lineWidth = 2; g.beginPath(); g.moveTo(px - 40 - k * 10, py - 8 + k * 7); g.lineTo(px - 58 - k * 10, py - 8 + k * 7); g.stroke(); }
      cap(lt < 3.5 ? '멍뭉이: 공 내놔~!!' : '(전력질주 중) 헥헥헥'); }
    else if (sc2 === 1) { const gr = g.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, '#9fd3f5'); gr.addColorStop(1, '#eaf7ff'); g.fillStyle = gr; g.fillRect(0, 0, w, h);
      g.fillStyle = '#f4fbff'; g.beginPath(); g.moveTo(0, 95); g.lineTo(w, 150); g.lineTo(w, h); g.lineTo(0, h); g.fill(); g.strokeStyle = '#c9e6f5'; g.lineWidth = 2; for (let k = 0; k < 6; k++) { g.beginPath(); g.moveTo(k * 60 - ((t * 80) % 60), 100 + k * 9); g.lineTo(k * 60 + 30 - ((t * 80) % 60), 104 + k * 9); g.stroke(); }
      g.fillStyle = '#fff'; for (let k = 0; k < 25; k++) { const x = (k * 53 + t * 20) % w, y = (k * 31 + t * 40) % h; g.fillRect(x, y, 2, 2); }
      const u = lt / 7, px = -40 + u * (w + 80), py = 95 + (px / w) * 55 - 14, wob = Math.sin(t * 9) * 0.15; g.save(); g.translate(px, py); g.rotate(0.17 + wob);
      g.fillStyle = '#222833'; g.beginPath(); g.ellipse(0, 0, 26, 12, 0, 0, 7); g.fill(); g.fillStyle = '#fff'; g.beginPath(); g.ellipse(4, 3, 18, 7, 0, 0, 7); g.fill();
      g.fillStyle = '#222833'; g.beginPath(); g.arc(24, -6, 10, 0, 7); g.fill(); g.fillStyle = '#fff'; g.beginPath(); g.arc(27, -8, 3.5, 0, 7); g.fill(); g.fillStyle = '#111'; g.beginPath(); g.arc(28, -8, 1.6, 0, 7); g.fill();
      g.fillStyle = '#ffa23a'; g.beginPath(); g.moveTo(33, -5); g.lineTo(42, -3); g.lineTo(33, -1); g.fill(); g.fillRect(-24, 8, 8, 3); g.restore();
      cap(lt < 3 ? '펭귄: 비켜비켜~ 브레이크 고장!!' : '슝~~~~~ (어디까지 가는 거야)'); }
    else { g.fillStyle = '#1a1838'; g.fillRect(0, 0, w, h); g.fillStyle = '#fff'; for (let k = 0; k < 30; k++) g.fillRect((k * 71) % w, (k * 37) % 120, 1.5, 1.5);
      const heart = (x, y, r, c) => { g.fillStyle = c; g.beginPath(); g.moveTo(x, y + r * 0.9); g.bezierCurveTo(x - r * 1.6, y - r * 0.2, x - r * 0.6, y - r * 1.4, x, y - r * 0.4); g.bezierCurveTo(x + r * 0.6, y - r * 1.4, x + r * 1.6, y - r * 0.2, x, y + r * 0.9); g.fill(); };
      [[80, 60, 0], [230, 55, 2.3], [160, 40, 4.6]].forEach(([cx, cy, off]) => { const bt = (lt + off) % 3.5; if (bt < 0.6) { g.fillStyle = '#ffd36b'; g.fillRect(cx - 1, 150 - bt / 0.6 * (150 - cy), 2, 8); return; }
        const p = (bt - 0.6) / 2.9, R = 10 + p * 45; g.globalAlpha = Math.max(0, 1 - p); ['#ff6f8a', '#ffd36b', '#8fd3ff', '#b48ef0', '#ff9fb0', '#9fe39f'].forEach((c, k) => { for (let q = 0; q < 2; q++) { const a = (k * 2 + q) / 12 * Math.PI * 2; heart(cx + Math.cos(a) * R, cy + Math.sin(a) * R + p * 12, 4 + (1 - p) * 3, c); } }); g.globalAlpha = 1; });
      g.font = 'bold 26px "Gowun Dodum", sans-serif'; g.textAlign = 'center'; g.fillStyle = '#ffd0dc'; g.fillText('민성 ♥ 도경', w / 2, 122 + Math.sin(t * 3) * 3); g.textAlign = 'left'; cap('오늘도 사이좋게 💕'); }
    g.fillStyle = 'rgba(0,0,0,.45)'; g.fillRect(8, 8, 64, 18); g.fillStyle = Math.floor(t * 2) % 2 ? '#ff4d5e' : '#7a1f28'; g.beginPath(); g.arc(18, 17, 4, 0, 7); g.fill(); g.fillStyle = '#fff'; g.font = 'bold 12px sans-serif'; g.fillText('LIVE', 27, 21);
    g.fillStyle = 'rgba(255,255,255,.75)'; g.font = '11px sans-serif'; g.textAlign = 'right'; g.fillText(['CH 7 동물농장', 'CH 9 겨울왕국 뉴스', 'CH ♥ 우리집 채널'][sc2], w - 10, 20); g.textAlign = 'left';
    g.fillStyle = 'rgba(0,0,0,.35)'; g.fillRect(10, h - 8, w - 20, 3); g.fillStyle = '#ff6f8a'; g.fillRect(10, h - 8, (w - 20) * lt / 7, 3); g.restore(); }
  drawTV(0);
  /* 거실: 무늬 러그 + 둥근 3인 소파(방석·등쿠션·쿠션·담요) + 원목 커피테이블(책·머그·초) + TV 콘솔(서랍·사운드바·화분) + 플로어 스탠드 */
  { const rugT = canTex(256, 256, (g, w, h) => { g.fillStyle = '#b14b5a'; g.fillRect(0, 0, w, h); g.strokeStyle = '#f3d9b0'; g.lineWidth = 10; g.strokeRect(14, 14, w - 28, h - 28); g.lineWidth = 3; g.strokeRect(30, 30, w - 60, h - 60);
      g.fillStyle = '#f3d9b0'; for (let r = 0; r < 4; r++) for (let c = 0; c < 4; c++) { const x = 64 + c * 43, y = 64 + r * 43; g.beginPath(); g.moveTo(x, y - 12); g.lineTo(x + 12, y); g.lineTo(x, y + 12); g.lineTo(x - 12, y); g.fill(); } });
    flat(add(new T.PlaneGeometry(3.6, 3.0), M(0xffffff).clone(), -7.6, 0.05, -8.6, G.i1)).material.map = rugT; }
  { const so = new T.Group(); so.position.set(-6.2, 0, -8.6); so.rotation.y = -Math.PI / 2; G.i1.add(so); const SF = M(0x8fa3c7), SFD = M(0x7f93b7), LEG = M(0x6b4a33);
    rbox(2.8, 0.26, 0.86, 0.06, SFD, 0, 0.2, 0, so); [-1.2, 1.2].forEach(x => [-0.3, 0.3].forEach(z => add(new T.CylinderGeometry(0.03, 0.022, 0.1, 8), LEG, x, 0.05, z, so)));
    [-0.82, 0, 0.82].forEach(x => { rbox(0.8, 0.18, 0.7, 0.07, SF, x, 0.4, 0.06, so); rbox(0.8, 0.56, 0.22, 0.09, SF, x, 0.74, -0.28, so); });
    rbox(2.8, 0.62, 0.14, 0.05, SFD, 0, 0.62, -0.38, so); [-1.45, 1.45].forEach(x => rbox(0.24, 0.6, 0.86, 0.1, SFD, x, 0.42, 0, so));
    [[-0.95, 0xffd36b, 0.25], [0.95, 0xff8fa6, -0.25]].forEach(([x, c, r]) => { const pl = rbox(0.44, 0.42, 0.14, 0.07, M(c), x, 0.7, -0.12, so); pl.rotation.set(-0.2, r, r * 0.4); });
    const bl = new T.Group(); bl.position.set(1.45, 0, 0); so.add(bl); box(0.3, 0.02, 0.9, M(0xf3e6c8), 0, 0.73, 0, bl); box(0.02, 0.4, 0.9, M(0xf3e6c8), 0.15, 0.55, 0, bl);
    for (let k = 0; k < 5; k++) box(0.31, 0.022, 0.04, M(0xd8a0a8), 0, 0.735, -0.36 + k * 0.18, bl); }
  { const ct = new T.Group(); ct.position.set(-7.65, 0, -8.6); G.i1.add(ct); const CW = M(0x8a6040), CWD = M(0x6b4a33);
    rbox(0.86, 0.06, 1.36, 0.03, CW, 0, 0.42, 0, ct); box(0.7, 0.03, 1.2, CWD, 0, 0.12, 0, ct);
    [[-0.36, -0.6], [0.36, -0.6], [-0.36, 0.6], [0.36, 0.6]].forEach(([x, z]) => add(new T.CylinderGeometry(0.03, 0.02, 0.4, 8), CWD, x, 0.2, z, ct));
    [[0.12, 0xb3333c], [0.15, 0x3f7fd0], [0.13, 0xf0b43c]].forEach(([h, c], k) => box(0.26, 0.04, 0.34 - k * 0.02, M(c), 0.12, 0.47 + k * 0.04, 0.35, ct).rotation.y = k * 0.15);
    { const mg = new T.Group(); mg.position.set(-0.15, 0.45, -0.25); ct.add(mg); add(new T.CylinderGeometry(0.05, 0.045, 0.1, 14), M(0xffffff), 0, 0.05, 0, mg); add(new T.TorusGeometry(0.03, 0.008, 6, 12), M(0xffffff), 0.055, 0.05, 0, mg); add(new T.CylinderGeometry(0.044, 0.044, 0.005, 14), M(0x5a3420), 0, 0.095, 0, mg); }
    add(new T.CylinderGeometry(0.06, 0.06, 0.1, 14), M(0xfff6e8), -0.15, 0.5, 0.15, ct); add(new T.CylinderGeometry(0.004, 0.004, 0.03, 4), M(0x222222), -0.15, 0.565, 0.15, ct);
    add(new T.SphereGeometry(0.02, 8, 6), M(0xffd27a, 0xffb040, 1.2), -0.15, 0.6, 0.15, ct).scale.set(1, 1.7, 1);
    rbox(0.06, 0.015, 0.18, 0.006, M(0x2a2a2e), 0.2, 0.455, -0.35, ct).rotation.y = 0.3; }
  { const tv = new T.Group(); tv.position.set(-9.42, 0, -8.6); G.i1.add(tv); const TW = M(0x5a3c28), TWI = M(0x664632);
    box(0.5, 0.5, 2.4, TW, 0, 0.33, 0, tv); [-1.1, 1.1].forEach(z => [-0.18, 0.18].forEach(x => add(new T.CylinderGeometry(0.025, 0.018, 0.08, 8), M(0x2a2a2a), x, 0.04, z, tv)));
    [-0.8, 0, 0.8].forEach(z => { const d = door(0.76, 0.42, TW, TWI, 0.26, 0.33, z, tv); d.rotation.y = Math.PI / 2; nob(BRASS, 0.3, 0.33, z, tv, 0.02); });
    box(0.06, 0.06, 0.36, M(0x2a2a2a), 0.06, 0.54, 0, tv); box(0.25, 0.015, 0.3, M(0x2a2a2a), 0.0, 0.59, 0, tv);
    const scr = tvTex;
    rbox(0.06, 0.98, 1.76, 0.02, M(0x16161a), 0, 1.13, 0, tv); add(new T.PlaneGeometry(1.66, 0.9), new T.MeshBasicMaterial({ map: scr }), 0.035, 1.13, 0, tv).rotation.y = Math.PI / 2;
    rbox(0.1, 0.08, 1.0, 0.03, M(0x2a2a2e), 0.12, 0.62, 0, tv); for (let k = 0; k < 9; k++) box(0.005, 0.05, 0.08, M(0x55555c), 0.175, 0.62, -0.4 + k * 0.1, tv);
    potPlant(0, 0.58, 1.0, tv, 0.9, 0xf4efe7, 0x3f8a4a); const fr = box(0.04, 0.26, 0.2, M(0xd9b36b), 0.05, 0.72, -1.0, tv); fr.rotation.z = 0.12; add(new T.PlaneGeometry(0.16, 0.22), M(0xffd0dc), 0.075, 0.72, -1.0, tv).rotation.set(0, Math.PI / 2, 0); }
  { const fl = new T.Group(); fl.position.set(-5.75, 0, -10.4); G.i1.add(fl); add(new T.CylinderGeometry(0.18, 0.2, 0.04, 16), M(0x2a2a2e), 0, 0.02, 0, fl);
    add(new T.CylinderGeometry(0.015, 0.015, 1.55, 8), BRASS, 0, 0.8, 0, fl); add(new T.CylinderGeometry(0.17, 0.24, 0.3, 18, 1, true), M(0xfff1dc, 0xffe2b0, 0.6), 0, 1.65, 0, fl).material.side = T.DoubleSide; add(new T.SphereGeometry(0.05, 8, 6), M(0xfff6d0, 0xffe0a0, 1), 0, 1.6, 0, fl); }
  { const t2 = new T.Group(); t2.position.set(-9.1, 0, -6.6); t2.scale.setScalar(0.8); G.i1.add(t2);
    add(new T.CylinderGeometry(0.28, 0.22, 0.4, 10), M(0xb5653c), 0, 0.2, 0, t2);
    [[0.7, 1.0, 0.85], [0.5, 0.8, 1.45], [0.3, 0.6, 1.95]].forEach(([rr, h, y]) => add(new T.ConeGeometry(rr, h, 8), FM(0x2f6b3a), 0, y, 0, t2));
    for (let i = 0; i < 8; i++) { const a = i * 2.3, y = 0.7 + (i % 4) * 0.35; add(new T.SphereGeometry(0.06, 6, 4), B([0xff4d5e, 0xffd36b, 0x58d68d, 0x5aa9ff, 0xffffff][i % 5]), Math.cos(a) * (0.65 - y * 0.25), y, Math.sin(a) * (0.65 - y * 0.25), t2); } }
  /* 계단 (오른쪽 앞, 침실 벽을 따라 왼쪽에서 오른쪽으로 올라감) */
  for (let i = 0; i < 12; i++) box(0.38, 0.29 * (i + 1), 1.4, WOOD, 5.3 + i * 0.38, 0.145 * (i + 1), -10.28, G.i1);
  for (let i = 0; i < 12; i += 2) box(0.05, 0.9, 0.05, DARKW, 5.3 + i * 0.38, 0.29 * (i + 1) + 0.45, -9.6, G.i1);
  { const hr = box(4.7, 0.07, 0.09, WOOD, 7.4, 2.25, -9.6, G.i1); hr.rotation.z = Math.atan2(3.48, 4.56); }
  flat(add(new T.PlaneGeometry(5.0, 1.6), WOODFLOOR, 7.2, 0.025, -10.3, sc));
  /* 화장실 (왼쪽 뒤, 부엌 왼쪽): 욕조·변기·세면대·거울·수건 */
  for (let x = -9.5; x < -5.6; x += 0.6) box(0.02, 0.01, 4.3, M(0xb8cad2), x, 0.05, -13.75, G.i1);
  let tubWater = null; const tubFoam = [];
  { const tb = new T.Group(); tb.position.set(-9.0, 0, -14.3); G.i1.add(tb); const WH = M(0xffffff), RIM = M(0xf4f1ec);
    [-0.6, 0.6].forEach(x => box(0.1, 0.6, 2.6, WH, x, 0.3, 0, tb)); [-1.25, 1.25].forEach(z => box(1.1, 0.6, 0.1, WH, 0, 0.3, z, tb)); box(1.1, 0.1, 2.4, WH, 0, 0.05, 0, tb);
    [-0.6, 0.6].forEach(x => box(0.16, 0.05, 2.66, RIM, x, 0.62, 0, tb)); [-1.27, 1.27].forEach(z => box(1.36, 0.05, 0.14, RIM, 0, 0.62, z, tb));
    box(1.1, 0.4, 2.4, M(0x5aa9d8), 0, 0.27, 0, tb);   /* 물속 */
    const c = document.createElement('canvas'); c.width = c.height = 128; const g = c.getContext('2d'); const gr = g.createLinearGradient(0, 0, 128, 128); gr.addColorStop(0, '#9fdcff'); gr.addColorStop(1, '#5ab4e8'); g.fillStyle = gr; g.fillRect(0, 0, 128, 128);
    g.strokeStyle = 'rgba(255,255,255,.55)'; g.lineWidth = 3; for (let k = 0; k < 9; k++) { g.beginPath(); const y0 = Math.random() * 128; g.moveTo(0, y0); for (let x = 0; x <= 128; x += 16) g.lineTo(x, y0 + Math.sin(x / 14 + k) * 5); g.stroke(); }
    const wt = new T.CanvasTexture(c); wt.wrapS = wt.wrapT = T.RepeatWrapping; wt.repeat.set(1, 2);
    tubWater = add(new T.PlaneGeometry(1.1, 2.4, 10, 22), new T.MeshBasicMaterial({ map: wt, transparent: true, opacity: 0.88 }), 0, 0.5, 0, tb); tubWater.rotation.x = -Math.PI / 2;
    tubWater.userData.base = tubWater.geometry.attributes.position.array.slice();
    [[-0.3, 0.9], [0.3, 0.95], [-0.35, -1.0], [0.28, -0.95], [0.4, 0.2], [-0.42, -0.2]].forEach(([x, z]) => { const f2 = add(new T.SphereGeometry(0.1, 8, 6), WH, x, 0.52, z, tb); f2.scale.set(1, 0.5, 1); tubFoam.push(f2); });
    add(new T.CylinderGeometry(0.03, 0.03, 0.4, 8), STEEL, -0.45, 0.8, -1.15, tb); box(0.06, 0.06, 0.3, STEEL, -0.45, 1.0, -1.02, tb);
    const duck = new T.Group(); duck.position.set(0.3, 0.52, 0.5); tb.add(duck); tubFoam.push(duck); const YL = M(0xffd23a);
    add(new T.SphereGeometry(0.11, 10, 8), YL, 0, 0.04, 0, duck).scale.set(1, 0.8, 1.2); add(new T.SphereGeometry(0.07, 10, 8), YL, 0, 0.17, 0.1, duck); add(new T.ConeGeometry(0.03, 0.07, 6), M(0xff8a2a), 0, 0.16, 0.19, duck).rotation.x = Math.PI / 2; }
  /* 변기: 받침·변기통·시트·뚜껑·물탱크·버튼 + 휴지걸이 */
  { const tl = new T.Group(); tl.position.set(-7.6, 0, -15.3); G.i1.add(tl); const WH = new T.MeshStandardMaterial({ color: 0xffffff, roughness: 0.25 });
    add(new T.CylinderGeometry(0.14, 0.18, 0.28, 18), WH, 0, 0.14, 0.12, tl); const bw = add(new T.CylinderGeometry(0.24, 0.17, 0.16, 20), WH, 0, 0.34, 0.14, tl); bw.scale.z = 1.2;
    const seat = flat(add(new T.TorusGeometry(0.19, 0.04, 8, 22), WH, 0, 0.43, 0.15, tl)); seat.scale.set(1, 1.2, 1); const lid = add(new T.CylinderGeometry(0.23, 0.23, 0.03, 22), WH, 0, 0.47, 0.13, tl); lid.scale.z = 1.18;
    rbox(0.52, 0.5, 0.2, 0.05, WH, 0, 0.66, -0.17, tl); rbox(0.56, 0.05, 0.24, 0.02, WH, 0, 0.93, -0.17, tl); add(new T.CylinderGeometry(0.035, 0.035, 0.015, 14), CHROME, 0, 0.96, -0.17, tl);
    const tp = new T.Group(); tp.position.set(0.52, 0.65, -0.2); tl.add(tp); add(new T.CylinderGeometry(0.01, 0.01, 0.14, 6), CHROME, 0, 0.0, 0, tp).rotation.x = Math.PI / 2; add(new T.CylinderGeometry(0.06, 0.06, 0.1, 14), M(0xffffff), 0, 0, 0.04, tp).rotation.z = Math.PI / 2; }
  /* 세면대: 문 2짝 수납장 + 대리석 상판 + 사각 세면볼 + 수전 + 칫솔컵·비누 + 조명 거울 */
  { const v = new T.Group(); v.position.set(-6.25, 0, -15.4); G.i1.add(v); const VC = M(0x8fa3a8), VCI = M(0x9ab0b4);
    box(1.15, 0.08, 0.5, M(0x4a5458), 0, 0.04, 0, v); box(1.2, 0.72, 0.55, VC, 0, 0.44, 0, v); [-0.29, 0.29].forEach(x => { door(0.56, 0.62, VC, VCI, x, 0.44, 0.285, v); bar(0.2, 'y', CHROME, x + (x < 0 ? 0.2 : -0.2), 0.56, 0.3, v, 0.009); });
    rbox(1.3, 0.06, 0.62, 0.02, MARBLE, 0, 0.83, 0, v); rbox(0.55, 0.1, 0.38, 0.04, new T.MeshStandardMaterial({ color: 0xffffff, roughness: 0.2 }), 0, 0.91, 0.04, v); box(0.45, 0.02, 0.28, M(0xdfe8ec), 0, 0.955, 0.04, v);
    add(new T.CylinderGeometry(0.02, 0.025, 0.22, 10), CHROME, 0, 0.97, -0.2, v); box(0.03, 0.03, 0.16, CHROME, 0, 1.07, -0.13, v); box(0.025, 0.08, 0.02, CHROME, 0.07, 1.02, -0.2, v).rotation.z = -0.5;
    add(new T.CylinderGeometry(0.04, 0.035, 0.1, 12), M(0x8fd3ff), 0.45, 0.91, -0.1, v); [[-0.01, 0xff8fa6], [0.015, 0x58d68d]].forEach(([dx, c]) => box(0.012, 0.16, 0.012, M(c), 0.45 + dx, 0.99, -0.1, v).rotation.z = dx * 8);
    rbox(0.12, 0.04, 0.08, 0.02, M(0xffe0ec), -0.45, 0.88, -0.05, v);
    rbox(0.9, 0.95, 0.04, 0.12, M(0xd9b36b), 0, 1.75, -0.26, v); add(new T.PlaneGeometry(0.8, 0.85), new T.MeshStandardMaterial({ color: 0xdfeaf0, emissive: 0xb8c8d4, emissiveIntensity: 0.35, metalness: 0.6, roughness: 0.08 }), 0, 1.75, -0.235, v);
    rbox(0.6, 0.05, 0.06, 0.02, M(0xfff6e0, 0xffe8c0, 1), 0, 2.27, -0.22, v); }
  /* 수건걸이 + 수건, 욕실 화분 */
  { const tw = new T.Group(); tw.position.set(-5.63, 0, -12.6); G.i1.add(tw); box(0.05, 0.05, 0.9, CHROME, 0, 1.3, 0, tw); [-0.45, 0.45].forEach(z => box(0.08, 0.04, 0.04, CHROME, 0.02, 1.3, z, tw));
    box(0.05, 0.62, 0.42, M(0xff9fb0), -0.03, 1.02, -0.12, tw); box(0.055, 0.04, 0.42, M(0xffffff), -0.03, 0.75, -0.12, tw); box(0.05, 0.5, 0.36, M(0xffffff), -0.03, 1.08, 0.24, tw); }
  potPlant(-5.95, 0, -14.6, G.i1, 1.0, 0xffffff, 0x58a060);
  flat(add(new T.PlaneGeometry(0.9, 1.3), M(0xfff1e8), -7.95, 0.06, -13.5, G.i1));
  flat(add(new T.PlaneGeometry(1.2, 0.7), M(0x6e4a30), -7.0, 0.065, -11.95, G.i1));     /* 화장실 문 표시 */
  /* 침실 (오른쪽 뒤): 오른쪽 벽에 붙인 침대 + 협탁 + 러그 + 그림 액자(뒷벽) */
  /* 침대: 원목 프레임·다리 + 매트리스 + 이불(접힌 끝단) + 베개 2개 + 버튼 헤드보드 + 발치 담요 */
  { const bd2 = new T.Group(); bd2.position.set(8.5, 0, -14.2); G.i1.add(bd2); const BW = M(0x8a6a50);
    box(2.42, 0.22, 3.0, BW, 0, 0.21, 0.02, bd2); [[-1.12, -1.42], [1.12, -1.42], [-1.12, 1.42], [1.12, 1.42]].forEach(([x, z]) => box(0.1, 0.12, 0.1, M(0x5a3c28), x, 0.06, z, bd2));
    rbox(2.3, 0.26, 2.85, 0.07, M(0xfbf8f2), 0, 0.44, 0.05, bd2);
    rbox(2.36, 0.12, 2.1, 0.05, M(0xc9a6ff), 0, 0.6, 0.42, bd2); rbox(2.38, 0.06, 0.4, 0.03, M(0xf6f0ff), 0, 0.67, -0.55, bd2);
    for (let k = 0; k < 4; k++) box(2.37, 0.004, 0.02, M(0xb48ef0), 0, 0.665, 0.2 + k * 0.4, bd2);
    rbox(2.4, 0.14, 0.6, 0.05, M(0xf3d9d2), 0, 0.66, 1.15, bd2);
    [-0.55, 0.55].forEach(x => { const pw = rbox(0.9, 0.18, 0.5, 0.08, M(0xfff6e8), x, 0.68, -1.05, bd2); pw.rotation.x = -0.25; });
    rbox(0.5, 0.36, 0.12, 0.06, M(0xff8fa6), 0, 0.78, -0.75, bd2).rotation.x = -0.3;
    rbox(2.5, 1.2, 0.18, 0.07, M(0x9a7a9a), 0, 0.85, -1.43, bd2); box(2.6, 0.08, 0.22, M(0x7a5a40), 0, 1.47, -1.43, bd2); for (let r = 0; r < 2; r++) for (let c = 0; c < 6; c++) nob(M(0x7a5a7a), -0.95 + c * 0.38 + (r ? 0.19 : 0), 0.95 + r * 0.3, -1.335, bd2, 0.025); }
  /* 협탁: 서랍 2개·다리 + 스탠드(받침·갓) + 책·자명종 */
  { const ns = new T.Group(); ns.position.set(6.7, 0, -15.3); G.i1.add(ns); const NW = M(0x8a6a50), NWI = M(0x967658);
    box(0.78, 0.48, 0.66, NW, 0, 0.36, 0, ns); [[-0.33, -0.27], [0.33, -0.27], [-0.33, 0.27], [0.33, 0.27]].forEach(([x, z]) => box(0.05, 0.12, 0.05, M(0x5a3c28), x, 0.06, z, ns));
    [0.25, 0.47].forEach(y => { door(0.7, 0.19, NW, NWI, 0, y, 0.33, ns); nob(BRASS, 0, y, 0.37, ns, 0.02); }); rbox(0.82, 0.04, 0.7, 0.015, M(0x7a5a40), 0, 0.62, 0, ns);
    add(new T.CylinderGeometry(0.1, 0.13, 0.04, 16), M(0xe8d5b8), -0.15, 0.66, -0.1, ns); add(new T.SphereGeometry(0.1, 14, 10), M(0xe8d5b8), -0.15, 0.78, -0.1, ns).scale.set(1, 1.1, 1);
    add(new T.CylinderGeometry(0.12, 0.2, 0.22, 18, 1, true), M(0xfff1dc, 0xffd89a, 0.8), -0.15, 1.0, -0.1, ns).material.side = T.DoubleSide; add(new T.SphereGeometry(0.05, 8, 6), M(0xffe9b8, 0xffc77a, 1.2), -0.15, 0.95, -0.1, ns);
    box(0.22, 0.05, 0.3, M(0x3f7fd0), 0.18, 0.665, 0.05, ns).rotation.y = 0.3; add(new T.CylinderGeometry(0.06, 0.06, 0.04, 14), M(0xff6f8a), 0.2, 0.75, 0.08, ns).rotation.x = Math.PI / 2; }
  /* 침실 서랍장 + 거울 + 화분 */
  { const dr = new T.Group(); dr.position.set(3.9, 0, -15.45); G.i1.add(dr); const DW = M(0xf2e8dc), DWI = M(0xfaf2e8);
    box(1.2, 0.95, 0.5, DW, 0, 0.52, 0, dr); for (let r = 0; r < 3; r++) [-0.29, 0.29].forEach(x => { door(0.56, 0.27, DW, DWI, x, 0.24 + r * 0.29, 0.255, dr); nob(BRASS, x, 0.24 + r * 0.29, 0.29, dr, 0.018); });
    [-0.5, 0.5].forEach(x => box(0.06, 0.06, 0.4, M(0xc9b9a6), x, 0.03, 0, dr)); rbox(1.26, 0.04, 0.54, 0.015, M(0xe0d4c4), 0, 1.0, 0, dr);
    const mf = add(new T.TorusGeometry(0.37, 0.035, 10, 36), BRASS, 0, 1.55, -0.2, dr); mf.scale.y = 1.1; add(new T.CircleGeometry(0.36, 28), new T.MeshStandardMaterial({ color: 0xdfeaf0, emissive: 0xb8c8d4, emissiveIntensity: 0.3, metalness: 0.6, roughness: 0.08 }), 0, 1.55, -0.195, dr).scale.y = 1.1;
    potPlant(0.42, 1.02, 0.02, dr, 0.7, 0xffffff, 0x6aaa6a); add(new T.CylinderGeometry(0.08, 0.1, 0.06, 14), M(0xffffff), -0.35, 1.05, 0.05, dr); for (let k = 0; k < 3; k++) add(new T.SphereGeometry(0.02, 8, 6), M([0xffd36b, 0xff8fa6, 0x8fd3ff][k]), -0.38 + k * 0.03, 1.09, 0.05, dr); }
  flat(add(new T.PlaneGeometry(2.2, 1.6), M(0xf6efe0), 5.4, 0.05, -13.3, G.i1));
  flat(add(new T.PlaneGeometry(0.7, 1.3), M(0x6e4a30), 3.45, 0.065, -13.5, G.i1));     /* 침실 문 표시 (현관처럼) */
  /* 계단 벽(침실 벽 앞면): 눌러서 바꾸는 그림 */
  const picCan = document.createElement('canvas'); picCan.width = 512; picCan.height = 400;
  { const g = picCan.getContext('2d'), gr = g.createLinearGradient(0, 0, 512, 400); gr.addColorStop(0, '#ffe3ec'); gr.addColorStop(1, '#e3ecff'); g.fillStyle = gr; g.fillRect(0, 0, 512, 400);
    g.fillStyle = '#7a5a6a'; g.font = 'bold 40px "Gowun Dodum", sans-serif'; g.textAlign = 'center'; g.fillText('우리 그림', 256, 180); g.font = '28px "Gowun Dodum", sans-serif'; g.fillText('눌러서 사진을 걸어요', 256, 235); }
  const picTex = new T.CanvasTexture(picCan);
  box(1.3, 1.05, 0.06, M(0xd9b36b), 5.6, 2.6, -10.86, G.i1);
  const picMesh = add(new T.PlaneGeometry(1.15, 0.9), new T.MeshBasicMaterial({ map: picTex }), 5.6, 2.6, -10.82, G.i1);
  function setPic(url) { const im = new Image(); im.onload = () => { const g = picCan.getContext('2d'); g.fillStyle = '#fff'; g.fillRect(0, 0, 512, 400);
      const k = Math.max(512 / im.width, 400 / im.height), w = im.width * k, h = im.height * k; g.drawImage(im, (512 - w) / 2, (400 - h) / 2, w, h); picTex.needsUpdate = true; }; im.src = url; }

  /* ───── 2층: 왼쪽 앞 음악·노래방 / 왼쪽 뒤 게임방 / 오른쪽 앞 서재 / 오른쪽 뒤 드레스룸 ───── */
  const l3 = new T.PointLight(0xffd8b0, 0.7, 26); l3.position.set(0, F[1] + 2.8, -11); G.g2.add(l3);
  { const ld = new T.Group(); ld.position.set(-1.6, F[1], -14.75); ld.rotation.x = -0.24; G.i2.add(ld);   /* 다락 사다리: 뒷벽에 기대 놓음 */
    for (let i = 0; i < 8; i++) box(0.72, 0.08, 0.12, WOOD, 0, 0.35 + i * 0.45, 0, ld);
    [-0.36, 0.36].forEach(x => box(0.08, 3.95, 0.1, WOOD, x, 1.97, 0, ld)); }
  /* 음악방 + 노래방 기계 */
  /* 업라이트 피아노: 옆판·뚜껑·앞판 몰딩·건반(흰·검은 건반)·건반 뚜껑·악보대·악보·페달 3개·다리 */
  { const P = new T.Group(); P.position.set(0.05, F[1], -15.55); G.i2.add(P); const PK = new T.MeshStandardMaterial({ color: 0x1e1512, roughness: 0.25, metalness: 0.1 }), PKL = new T.MeshStandardMaterial({ color: 0x2e221c, roughness: 0.3 });
    box(2.0, 1.25, 0.5, PK, 0, 0.72, -0.05, P); rbox(2.1, 0.06, 0.62, 0.02, PK, 0, 1.37, 0, P);
    [-1, 1].forEach(sd => { box(0.08, 1.3, 0.62, PK, sd * 1.0, 0.65, 0.02, P); box(0.1, 0.12, 0.3, PK, sd * 0.97, 0.06, 0.45, P); add(new T.CylinderGeometry(0.035, 0.03, 0.62, 10), PK, sd * 0.97, 0.43, 0.55, P); });
    box(1.75, 0.5, 0.02, PKL, 0, 1.05, 0.21, P); box(1.6, 0.36, 0.01, PK, 0, 1.05, 0.225, P); box(1.75, 0.42, 0.02, PKL, 0, 0.35, 0.21, P);
    box(1.9, 0.06, 0.5, PK, 0, 0.74, 0.38, P); box(1.84, 0.03, 0.14, M(0xb04a5a), 0, 0.78, 0.2, P);
    const WK = new T.MeshStandardMaterial({ color: 0xfbf8f0, roughness: 0.3 }), BK = new T.MeshStandardMaterial({ color: 0x0e0c0c, roughness: 0.3 });
    const nW = 26, kw = 1.82 / nW; for (let k = 0; k < nW; k++) box(kw - 0.006, 0.025, 0.22, WK, -0.91 + kw * (k + 0.5), 0.785, 0.48, P);
    for (let k = 0; k < nW - 1; k++) { const m = k % 7; if (m === 2 || m === 6) continue; box(kw * 0.55, 0.04, 0.13, BK, -0.91 + kw * (k + 1), 0.81, 0.43, P); }
    box(1.84, 0.03, 0.08, PK, 0, 0.82, 0.33, P);
    box(0.9, 0.3, 0.02, PKL, 0, 1.05, 0.25, P).rotation.x = -0.25; box(0.9, 0.03, 0.06, PKL, 0, 0.9, 0.29, P);
    const sheet = canTex(128, 96, (g, w, h) => { g.fillStyle = '#fbf6ea'; g.fillRect(0, 0, w, h); g.strokeStyle = '#555'; g.lineWidth = 1; for (let st = 0; st < 3; st++) for (let l = 0; l < 5; l++) { g.beginPath(); g.moveTo(8, 14 + st * 28 + l * 3.5); g.lineTo(w - 8, 14 + st * 28 + l * 3.5); g.stroke(); }
      g.fillStyle = '#222'; for (let n = 0; n < 18; n++) { g.beginPath(); g.arc(14 + (n % 6) * 19, 16 + Math.floor(n / 6) * 28 + (n * 7 % 5) * 2, 2.2, 0, 7); g.fill(); } g.font = 'bold 9px sans-serif'; g.fillText('우리 노래', 42, 9); });
    [-0.2, 0.2].forEach(x => { const sp = add(new T.PlaneGeometry(0.38, 0.28), new T.MeshBasicMaterial({ map: sheet }), x, 1.06, 0.265, P); sp.rotation.x = -0.25; });
    [-0.12, 0, 0.12].forEach(x => box(0.04, 0.02, 0.12, BRASS, x, 0.05, 0.32, P)); box(0.5, 0.08, 0.06, PK, 0, 0.04, 0.24, P);
    add(new T.CylinderGeometry(0.05, 0.06, 0.02, 12), BRASS, 0.75, 1.41, 0.05, P); add(new T.CylinderGeometry(0.025, 0.025, 0.18, 10), M(0xfff6e8), 0.75, 1.51, 0.05, P); add(new T.SphereGeometry(0.018, 8, 6), M(0xffd27a, 0xffb040, 1.2), 0.75, 1.62, 0.05, P).scale.y = 1.6;
    { const fr = new T.Group(); fr.position.set(-0.65, 1.4, 0.0); P.add(fr); box(0.3, 0.24, 0.03, BRASS, 0, 0.12, 0, fr).rotation.x = -0.15; add(new T.PlaneGeometry(0.24, 0.18), M(0xffd0dc), 0, 0.12, 0.018, fr).rotation.x = -0.15; } }
  /* 피아노 의자: 누빔 방석 + 다리 */
  { const pb = new T.Group(); pb.position.set(0.05, F[1], -14.45); G.i2.add(pb); const PK = new T.MeshStandardMaterial({ color: 0x1e1512, roughness: 0.25 });
    box(1.0, 0.08, 0.4, PK, 0, 0.44, 0, pb); rbox(0.96, 0.08, 0.38, 0.035, M(0x8a2a3a), 0, 0.51, 0, pb); for (let k = 0; k < 3; k++) nob(M(0x6a1a2a), -0.3 + k * 0.3, 0.55, 0, pb, 0.015);
    [[-0.44, -0.16], [0.44, -0.16], [-0.44, 0.16], [0.44, 0.16]].forEach(([x, z]) => add(new T.CylinderGeometry(0.03, 0.022, 0.42, 8), PK, x, 0.21, z, pb)); }
  /* 기타: 2층 계단 난간 왼쪽, 거치대에 세운 통기타 (몸통 윤곽·바인딩·사운드홀 로제트·브릿지·지판·프렛·헤드·줄감개·줄 6개) */
  { const gt = new T.Group(); gt.position.set(3.8, F[1], -10.35); gt.rotation.y = -0.35; G.i2.add(gt);
    const STAND = M(0x26262a), PAD = M(0x7a2a2a);
    [-0.2, 0.2].forEach(x => { box(0.03, 0.05, 0.16, PAD, x, 0.12, 0.14, gt); add(new T.CylinderGeometry(0.016, 0.016, 0.36, 6), STAND, x, 0.06, -0.04, gt).rotation.x = Math.PI / 2; });
    add(new T.CylinderGeometry(0.018, 0.018, 1.25, 6), STAND, 0, 0.62, -0.2, gt).rotation.x = -0.08;
    [-0.18, 0.18].forEach(x => { add(new T.CylinderGeometry(0.016, 0.016, 0.42, 6), STAND, x * 0.5, 0.08, -0.32, gt).rotation.set(1.3, 0, x > 0 ? -0.5 : 0.5); });
    box(0.44, 0.02, 0.03, STAND, 0, 0.1, 0.15, gt); box(0.2, 0.025, 0.03, STAND, 0, 1.22, -0.22, gt);
    const g = new T.Group(); g.position.set(0, 0.1, 0.12); g.rotation.x = -0.2; gt.add(g);
    const W = y => { const a = 0.36 * 0.36 - (y - 0.36) ** 2, b = 0.27 * 0.27 - (y - 0.8) ** 2; return Math.max(a > 0 ? Math.sqrt(a) : 0, b > 0 ? Math.sqrt(b) : 0) - 0.055 * Math.exp(-(((y - 0.6) / 0.08) ** 2)); };
    const outline = k => { const sh = new T.Shape(), N = 48; for (let n = 0; n <= N; n++) { const y = 1.07 * n / N, w = Math.max(0.001, W(y)) * k; n ? sh.lineTo(w, y * k + (1 - k) * 0.53) : sh.moveTo(w, y * k + (1 - k) * 0.53); } for (let n = N; n >= 0; n--) { const y = 1.07 * n / N; sh.lineTo(-Math.max(0.001, W(y)) * k, y * k + (1 - k) * 0.53); } return sh; };
    const TOP = M(0xd6a15f), SIDE = M(0x8a4a24), DK = M(0x2a1a12), IV = M(0xf3ead6), MET = new T.MeshStandardMaterial({ color: 0xd9d9de, metalness: 0.7, roughness: 0.3 }), BRZ = new T.MeshStandardMaterial({ color: 0xc9a46a, metalness: 0.6, roughness: 0.35 });
    const bg = new T.ExtrudeGeometry(outline(1), { depth: 0.15, bevelEnabled: true, bevelThickness: 0.012, bevelSize: 0.012, bevelSegments: 2, curveSegments: 6 }); bg.translate(0, 0, -0.075);
    const body = new T.Mesh(bg, [TOP, SIDE]); g.add(body);
    const FZ = 0.088;
    { const ring = outline(1.0); ring.holes.push(outline(0.965)); add(new T.ShapeGeometry(ring), DK, 0, 0, FZ + 0.001, g); }
    add(new T.CircleGeometry(0.095, 28), M(0x120b08), 0, 0.66, FZ + 0.002, g);
    add(new T.RingGeometry(0.106, 0.128, 32), DK, 0, 0.66, FZ + 0.002, g); add(new T.RingGeometry(0.133, 0.142, 32), IV, 0, 0.66, FZ + 0.002, g); add(new T.RingGeometry(0.146, 0.150, 32), DK, 0, 0.66, FZ + 0.002, g);
    { const pg = new T.Shape(); pg.moveTo(0.1, 0.53); pg.quadraticCurveTo(0.25, 0.47, 0.23, 0.39); pg.quadraticCurveTo(0.19, 0.33, 0.13, 0.42); pg.quadraticCurveTo(0.11, 0.48, 0.1, 0.53); add(new T.ShapeGeometry(pg), M(0x4a2414), 0, 0, FZ + 0.003, g); }
    box(0.30, 0.07, 0.025, DK, 0, 0.3, FZ + 0.012, g); box(0.2, 0.012, 0.03, IV, 0, 0.315, FZ + 0.02, g);
    for (let n = 0; n < 6; n++) add(new T.SphereGeometry(0.008, 6, 4), IV, -0.06 + n * 0.024, 0.288, FZ + 0.026, g);
    box(0.035, 0.03, 0.02, DK, 0, -0.005, 0, g);
    const NUT = 1.67, L = NUT - 0.315;
    box(0.1, 0.66, 0.07, M(0xa0623a), 0, 1.36, 0.02, g); add(new T.CylinderGeometry(0.05, 0.06, 0.08, 10), M(0xa0623a), 0, 1.05, 0.0, g);
    box(0.108, NUT - 0.84, 0.018, DK, 0, (NUT + 0.84) / 2, FZ + 0.012, g);
    for (let n = 1; n <= 14; n++) box(0.108, 0.006, 0.026, MET, 0, NUT - L * (1 - Math.pow(2, -n / 12)), FZ + 0.012, g);
    const fy = n => NUT - L * (1 - Math.pow(2, -n / 12));
    [3, 5, 7, 9].forEach(n => add(new T.CircleGeometry(0.009, 10), IV, 0, (fy(n) + fy(n - 1)) / 2, FZ + 0.022, g));
    [-0.025, 0.025].forEach(x => add(new T.CircleGeometry(0.009, 10), IV, x, (fy(12) + fy(11)) / 2, FZ + 0.022, g));
    box(0.11, 0.014, 0.03, IV, 0, NUT + 0.005, FZ + 0.016, g);
    const hd = new T.Group(); hd.position.set(0, NUT + 0.012, 0.03); hd.rotation.x = -0.25; g.add(hd);
    { const hs = new T.Shape(); hs.moveTo(-0.055, 0); hs.lineTo(0.055, 0); hs.lineTo(0.075, 0.24); hs.quadraticCurveTo(0, 0.28, -0.075, 0.24); hs.lineTo(-0.055, 0);
      const hg = new T.ExtrudeGeometry(hs, { depth: 0.03, bevelEnabled: false }); hg.translate(0, 0, -0.015); hd.add(new T.Mesh(hg, [DK, SIDE])); }
    [0.06, 0.13, 0.2].forEach(y => [-1, 1].forEach(sd => { add(new T.CylinderGeometry(0.009, 0.009, 0.05, 8), MET, sd * 0.075, y, 0, hd).rotation.z = Math.PI / 2;
      const bt = add(new T.CylinderGeometry(0.022, 0.022, 0.012, 12), IV, sd * 0.11, y, 0, hd); bt.rotation.z = Math.PI / 2; bt.scale.set(1, 1, 0.7);
      add(new T.CylinderGeometry(0.008, 0.008, 0.03, 8), MET, sd * 0.03, y, 0.03, hd).rotation.x = Math.PI / 2; }));
    for (let n = 0; n < 6; n++) { const xb = -0.05 + n * 0.02, xn = -0.033 + n * 0.0132, len = NUT - 0.315, st = box(0.0035 + (5 - n) * 0.0006, len, 0.0035, n < 3 ? BRZ : MET, (xb + xn) / 2, (NUT + 0.315) / 2, FZ + 0.03, g); st.rotation.z = Math.atan2(xb - xn, len); }
  }
  flat(add(new T.PlaneGeometry(4.6, 2.6), M(0x3a2f5a), -5.6, F[1] + 0.03, -8.6, G.i2));
  const karG = new T.Group(); G.i2.add(karG);
  { const c = document.createElement('canvas'); c.width = 512; c.height = 280; const g = c.getContext('2d');
    const gr = g.createLinearGradient(0, 0, 512, 280); gr.addColorStop(0, '#2b145a'); gr.addColorStop(1, '#a8326e'); g.fillStyle = gr; g.fillRect(0, 0, 512, 280);
    for (let i = 0; i < 40; i++) { g.fillStyle = ['#ffd36b', '#8fd3ff', '#ff8fd0'][i % 3]; g.globalAlpha = 0.35; g.beginPath(); g.arc(Math.random() * 512, Math.random() * 280, 2 + Math.random() * 6, 0, 7); g.fill(); }
    g.globalAlpha = 1; g.fillStyle = '#fff'; g.font = 'bold 54px "Gowun Dodum", sans-serif'; g.textAlign = 'center'; g.fillText('♪ 우리집 노래방 ♪', 256, 120);
    g.font = '28px "Gowun Dodum", sans-serif'; g.fillStyle = '#ffe9a8'; g.fillText('민성 · 도경 듀엣 무대', 256, 185);
    box(3.0, 1.75, 0.12, DARK, -5.5, F[1] + 2.1, -10.84, karG);
    add(new T.PlaneGeometry(2.85, 1.6), new T.MeshBasicMaterial({ map: new T.CanvasTexture(c) }), -5.5, F[1] + 2.1, -10.77, karG); }
  /* 노래방 기계(화면 버튼·노래책·리모컨) + 스피커(그릴·우퍼·트위터) + 마이크 스탠드 2개 + 탬버린·마라카스 테이블 + 푸프 */
  { const km = new T.Group(); km.position.set(-5.5, F[1], -10.55); karG.add(km); const KB = M(0x24242c);
    rbox(1.2, 0.6, 0.55, 0.04, KB, 0, 0.32, 0, km); box(1.0, 0.05, 0.02, M(0x58d68d, 0x58d68d, 1), 0, 0.5, 0.28, km); box(0.36, 0.1, 0.02, M(0x0a1a2a, 0x8fd3ff, 0.9), -0.3, 0.38, 0.28, km);
    for (let k = 0; k < 8; k++) add(new T.CylinderGeometry(0.025, 0.025, 0.02, 10), M([0xff5a6a, 0xffd36b, 0x58d68d, 0x5aa9ff][k % 4], [0xff5a6a, 0xffd36b, 0x58d68d, 0x5aa9ff][k % 4], 0.4), 0.05 + (k % 4) * 0.08, 0.4 - Math.floor(k / 4) * 0.08, 0.285, km).rotation.x = Math.PI / 2;
    box(0.36, 0.06, 0.26, M(0xd8344a), -0.3, 0.65, 0.05, km); box(0.34, 0.005, 0.24, M(0xfff6e8), -0.3, 0.683, 0.05, km); rbox(0.06, 0.03, 0.2, 0.01, M(0x3a3a44), 0.3, 0.635, 0.1, km).rotation.y = 0.4; }
  [-7.6, -3.4].forEach(x => { const sp = new T.Group(); sp.position.set(x, F[1], -10.55); karG.add(sp);
    rbox(0.6, 1.3, 0.55, 0.04, M(0x22222a), 0, 0.65, 0, sp); box(0.52, 1.18, 0.01, M(0x33333c), 0, 0.65, 0.28, sp);
    [[0.42, 0.19], [0.95, 0.12]].forEach(([y, r]) => { add(new T.CylinderGeometry(r, r, 0.03, 22), M(0x55555c), 0, y, 0.285, sp).rotation.x = Math.PI / 2; add(new T.CylinderGeometry(r * 0.55, r * 0.75, 0.04, 18), M(0x2a2a30), 0, y, 0.29, sp).rotation.x = Math.PI / 2; add(new T.SphereGeometry(r * 0.22, 10, 8), M(0x6a6a74), 0, y, 0.31, sp); });
    add(new T.SphereGeometry(0.045, 10, 8), M(0x8a8a94), 0, 1.18, 0.29, sp); box(0.06, 0.03, 0.01, M(0x58d68d, 0x58d68d, 1), 0.2, 0.12, 0.285, sp); });
  [-6.1, -4.9].forEach((x, k) => { const mc = new T.Group(); mc.position.set(x, F[1], -8.9); G.i2.add(mc);
    [0, 2.1, 4.2].forEach(a => { const l = add(new T.CylinderGeometry(0.012, 0.012, 0.35, 6), DARK, Math.sin(a) * 0.14, 0.1, Math.cos(a) * 0.14, mc); l.rotation.set(Math.cos(a) * 1.0, 0, -Math.sin(a) * 1.0); });
    add(new T.CylinderGeometry(0.018, 0.018, 1.25, 8), CHROME, 0, 0.7, 0, mc); add(new T.CylinderGeometry(0.03, 0.03, 0.05, 10), DARK, 0, 0.9, 0, mc); box(0.025, 0.025, 0.18, DARK, 0, 1.3, 0.07, mc).rotation.x = 0.4;
    const mh = new T.Group(); mh.position.set(0, 1.36, 0.16); mh.rotation.x = 0.5; mc.add(mh); add(new T.CylinderGeometry(0.025, 0.018, 0.17, 10), M(k ? 0xff8fd0 : 0x5aa9ff), 0, -0.05, 0, mh); add(new T.SphereGeometry(0.045, 12, 10), CHROME, 0, 0.06, 0, mh); add(new T.TorusGeometry(0.044, 0.005, 6, 16), M(0x2a2a2a), 0, 0.04, 0, mh).rotation.x = Math.PI / 2; });
  { const tt = new T.Group(); tt.position.set(-9.0, F[1], -9.7); G.i2.add(tt); add(new T.CylinderGeometry(0.32, 0.32, 0.04, 22), M(0xffffff), 0, 0.55, 0, tt); add(new T.CylinderGeometry(0.03, 0.03, 0.52, 8), BRASS, 0, 0.27, 0, tt); add(new T.CylinderGeometry(0.18, 0.2, 0.03, 18), BRASS, 0, 0.015, 0, tt);
    const tb = new T.Group(); tb.position.set(-0.08, 0.6, 0.02); tb.rotation.x = -Math.PI / 2 + 0.2; tt.add(tb); add(new T.CylinderGeometry(0.15, 0.15, 0.05, 20, 1, true), M(0xd8344a), 0, 0, 0, tb).material.side = T.DoubleSide; add(new T.CircleGeometry(0.145, 20), M(0xfff6e8), 0, 0.02, 0, tb).rotation.x = -Math.PI / 2;
    for (let k = 0; k < 5; k++) { const a = k / 5 * Math.PI * 2; add(new T.CylinderGeometry(0.025, 0.025, 0.006, 10), BRASS, Math.cos(a) * 0.15, 0, Math.sin(a) * 0.15, tb).rotation.z = Math.PI / 2; }
    [[0.14, 0xffd36b, 0.3], [0.2, 0x58d68d, -0.5]].forEach(([x, c, r]) => { const mr = new T.Group(); mr.position.set(x, 0.6, -0.05); mr.rotation.set(Math.PI / 2 - 0.2, r, 0); tt.add(mr); add(new T.SphereGeometry(0.055, 12, 10), M(c), 0, 0.1, 0, mr).scale.y = 1.2; add(new T.CylinderGeometry(0.015, 0.018, 0.14, 8), M(0x6b4a33), 0, 0, 0, mr); }); }
  { const pf = rbox(0.55, 0.38, 0.55, 0.16, M(0x8f6ad8), -3.4, F[1] + 0.2, -7.2, G.i2); for (let k = 0; k < 6; k++) { const a = k / 6 * Math.PI * 2; box(0.012, 0.38, 0.05, M(0x7a56c4), -3.4 + Math.cos(a) * 0.27, F[1] + 0.2, -7.2 + Math.sin(a) * 0.27, G.i2).rotation.y = -a; } }
  const disco = add(new T.IcosahedronGeometry(0.25, 1), new T.MeshStandardMaterial({ color: 0xdfe6ee, emissive: 0x9aa4c0, emissiveIntensity: 0.6, metalness: 0.4, roughness: 0.3, flatShading: true }), -7.8, F[1] + 3.05, -7.0, G.i2);
  box(0.02, 0.3, 0.02, DARK, -7.8, F[1] + 3.35, -7.0, G.i2);
  const DISCO = [-5.6, -8.5], discoDots = [];
  for (let i = 0; i < 20; i++) { const a = i * 0.9, rr = 0.6 + (i % 4) * 0.35, m = flat(add(new T.CircleGeometry(0.1, 10), new T.MeshBasicMaterial({ color: [0xff4d5e, 0xffd36b, 0x58d68d, 0x5aa9ff, 0xff8fd0][i % 5], transparent: true, opacity: 0.8 }), DISCO[0] + Math.cos(a) * rr, F[1] + 0.05, DISCO[1] + Math.sin(a) * rr * 0.55, G.i2)); m.userData = { a, rr }; discoDots.push(m); }
  /* 서재 (왼쪽 뒤): 무늬 러그 + 원목 책상(서랍·노트북·일기장·펜·머그·탁상 스탠드·화분) + 쿠션 의자 + 책장 3개(높이 다른 책·소품) + 윙체어·사이드 테이블 + 플로어 스탠드 */
  { const rg = canTex(256, 160, (g, w, h) => { g.fillStyle = '#3f6b8a'; g.fillRect(0, 0, w, h); g.strokeStyle = '#e9d8b8'; g.lineWidth = 6; g.strokeRect(8, 8, w - 16, h - 16); g.fillStyle = 'rgba(233,216,184,.6)'; for (let k = 0; k < 6; k++) for (let r = 0; r < 3; r++) { g.beginPath(); g.arc(30 + k * 39, 35 + r * 45, 9, 0, 7); g.fill(); } });
    flat(add(new T.PlaneGeometry(4.0, 2.6), M(0xffffff).clone(), -5.6, F[1] + 0.035, -13.4, G.i2)).material.map = rg; }
  { const ac = new T.Group(); ac.position.set(-4.2, F[1], -12.2); ac.rotation.y = -Math.PI / 2 - 0.4; G.i2.add(ac); const AF = M(0x8a6a8a), AFD = M(0x765a76);
    rbox(0.95, 0.22, 0.85, 0.06, AFD, 0, 0.22, 0, ac); rbox(0.8, 0.14, 0.7, 0.06, AF, 0, 0.39, 0.06, ac); rbox(0.95, 0.85, 0.2, 0.08, AFD, 0, 0.72, -0.36, ac);
    [-1, 1].forEach(sd => { rbox(0.16, 0.42, 0.8, 0.07, AFD, sd * 0.47, 0.45, 0, ac); rbox(0.18, 0.5, 0.28, 0.08, AFD, sd * 0.42, 0.95, -0.28, ac); });
    [[-0.38, -0.32], [0.38, -0.32], [-0.38, 0.32], [0.38, 0.32]].forEach(([x, z]) => add(new T.CylinderGeometry(0.025, 0.02, 0.12, 8), M(0x4a3426), x, 0.06, z, ac));
    rbox(0.4, 0.36, 0.12, 0.06, M(0xf0b43c), 0, 0.62, -0.2, ac).rotation.x = -0.2; }
  { const st = new T.Group(); st.position.set(-3.35, F[1], -13.0); G.i2.add(st); add(new T.CylinderGeometry(0.24, 0.24, 0.03, 20), M(0x6b4a33), 0, 0.58, 0, st); add(new T.CylinderGeometry(0.025, 0.025, 0.56, 8), M(0x4a3426), 0, 0.29, 0, st); add(new T.CylinderGeometry(0.16, 0.18, 0.02, 18), M(0x4a3426), 0, 0.055, 0, st);
    add(new T.CylinderGeometry(0.045, 0.04, 0.09, 12), M(0x3f7fd0), 0.06, 0.64, 0.05, st); box(0.16, 0.04, 0.22, M(0xb3333c), -0.07, 0.615, -0.04, st).rotation.y = 0.5; }
  { const fl = new T.Group(); fl.position.set(-9.3, F[1], -14.7); G.i2.add(fl); add(new T.CylinderGeometry(0.16, 0.18, 0.03, 16), M(0x2a2a2e), 0, 0.015, 0, fl); add(new T.CylinderGeometry(0.015, 0.015, 1.55, 8), BRASS, 0, 0.8, 0, fl);
    add(new T.CylinderGeometry(0.16, 0.26, 0.3, 18, 1, true), M(0xfff0d0, 0xffd89a, 0.8), 0, 1.66, 0, fl).material.side = T.DoubleSide; add(new T.SphereGeometry(0.05, 8, 6), M(0xfff6d0, 0xffe0a0, 1), 0, 1.6, 0, fl); }
  /* 책상 */
  { const dk = new T.Group(); dk.position.set(-9.2, F[1], -12.8); G.i2.add(dk); const DW = M(0x7a5237), DWD = M(0x5a3c28), DWI = M(0x86603f);
    rbox(1.05, 0.06, 2.45, 0.02, DW, 0, 0.83, 0, dk); box(0.85, 0.5, 0.6, DW, -0.05, 0.53, -0.85, dk); [0.67, 0.45].forEach(y => { const dd = door(0.18, 0.55, DW, DWI, 0.38, y, -0.85, dk); dd.rotation.y = Math.PI / 2; dd.scale.set(1, 0.36, 1); nob(BRASS, 0.42, y, -0.85, dk, 0.018); });
    [[-0.42, 1.15], [0.42, 1.15], [-0.42, -0.6], [0.42, -0.6]].forEach(([x, z]) => box(0.06, 0.8, 0.06, DWD, x, 0.4, z, dk)); box(0.86, 0.06, 0.04, DWD, 0, 0.15, 1.15, dk);
    { const lp = new T.Group(); lp.position.set(0.05, 0.86, 0.2); lp.rotation.y = Math.PI / 2; dk.add(lp); rbox(0.5, 0.025, 0.34, 0.012, M(0xc9ccd1), 0, 0.012, 0, lp); box(0.46, 0.004, 0.2, M(0x2a2a2e), 0, 0.027, 0.03, lp);
      const sc2 = new T.Group(); sc2.position.set(0, 0.02, -0.17); sc2.rotation.x = -0.25; lp.add(sc2); rbox(0.5, 0.33, 0.015, 0.012, M(0xc9ccd1), 0, 0.165, 0, sc2);
      add(new T.PlaneGeometry(0.46, 0.29), new T.MeshBasicMaterial({ map: canTex(160, 100, (g, w, h) => { g.fillStyle = '#fff6ea'; g.fillRect(0, 0, w, h); g.fillStyle = '#ffb3c8'; g.fillRect(0, 0, w, 14); g.fillStyle = '#7a5a6a'; g.font = '11px sans-serif'; g.fillText('오늘의 일기 ♥', 8, 30); g.fillStyle = '#c9b8b0'; for (let k = 0; k < 5; k++) g.fillRect(8, 40 + k * 11, 100 + (k * 23 % 40), 3); }) }), 0, 0.165, 0.009, sc2); }
    { const nb = new T.Group(); nb.position.set(0.1, 0.865, -0.35); nb.rotation.y = 0.25; dk.add(nb); box(0.26, 0.03, 0.34, M(0xff8fa6), 0, 0, 0, nb); box(0.25, 0.005, 0.33, M(0xfff6ea), 0.008, 0.017, 0, nb); box(0.01, 0.01, 0.22, M(0x2a2a2a), 0.06, 0.025, 0.0, nb).rotation.y = 0.3; }
    { const nb2 = new T.Group(); nb2.position.set(0.12, 0.865, 0.25); nb2.rotation.y = -0.2; dk.add(nb2); box(0.3, 0.03, 0.22, M(0xffd36b), 0, 0, 0, nb2);
      add(new T.PlaneGeometry(0.28, 0.2), new T.MeshBasicMaterial({ map: canTex(140, 100, (g, w, h) => { g.fillStyle = '#fff6e4'; g.fillRect(0, 0, w, h); g.strokeStyle = '#c9a8a0'; for (let k = 0; k <= 8; k++) { g.beginPath(); g.moveTo(40 + k * 10, 30); g.lineTo(40 + k * 10, 90); g.stroke(); g.beginPath(); g.moveTo(40, 30 + k * 7.5); g.lineTo(120, 30 + k * 7.5); g.stroke(); } g.fillStyle = '#3a2a22'; [[1, 1], [2, 1], [5, 1], [6, 1], [1, 2], [2, 2], [3, 2], [4, 2], [5, 2], [6, 2], [2, 3], [3, 3], [4, 3], [5, 3], [3, 4], [4, 4]].forEach(([a, b]) => g.fillRect(40 + a * 10, 30 + b * 7.5, 10, 7.5)); g.fillStyle = '#c9455f'; g.font = 'bold 15px sans-serif'; g.fillText('네모네모 로직', 8, 20); }) }), 0, 0.017, 0, nb2).rotation.x = -Math.PI / 2;
      const pc = box(0.015, 0.015, 0.2, M(0xf0b43c), 0.2, 0.025, 0.02, nb2); pc.rotation.y = 0.4; }
    { const mg = new T.Group(); mg.position.set(0.25, 0.86, 0.75); dk.add(mg); add(new T.CylinderGeometry(0.05, 0.045, 0.1, 14), M(0xfff6e8), 0, 0.05, 0, mg); add(new T.TorusGeometry(0.03, 0.008, 6, 12), M(0xfff6e8), 0.055, 0.05, 0, mg); add(new T.CylinderGeometry(0.044, 0.044, 0.005, 14), M(0x5a3420), 0, 0.095, 0, mg); }
    { const dl = new T.Group(); dl.position.set(-0.3, 0.86, 1.0); dk.add(dl); add(new T.CylinderGeometry(0.09, 0.1, 0.03, 16), M(0x2a2a2e), 0, 0.015, 0, dl); const a1 = box(0.02, 0.4, 0.02, M(0x2a2a2e), 0.06, 0.2, 0, dl); a1.rotation.z = -0.3;
      const a2 = box(0.02, 0.32, 0.02, M(0x2a2a2e), 0.15, 0.5, 0, dl); a2.rotation.z = 1.0; const sh = add(new T.ConeGeometry(0.1, 0.15, 14, 1, true), M(0xffd36b), 0.3, 0.52, 0, dl); sh.rotation.z = 0.9; sh.material.side = T.DoubleSide; add(new T.SphereGeometry(0.035, 8, 6), M(0xfff6d0, 0xffe0a0, 1.2), 0.32, 0.47, 0, dl); }
    potPlant(-0.3, 0.86, -0.6, dk, 0.6, 0xb5653c, 0x58a060); [[-0.32, 0.45, 0xb3333c], [-0.32, 0.5, 0x3f7fd0]].forEach(([x, z, c], k) => box(0.22, 0.04, 0.3, M(c), x, 0.885 + k * 0.04, z, dk).rotation.y = k * 0.2); }
  /* 쿠션 의자 (앉는 높이 그대로) */
  const chair = new T.Group(); chair.position.set(-8.25, F[1], -12.8); chair.rotation.y = Math.PI / 2; G.i2.add(chair);
  box(0.6, 0.06, 0.6, M(0x7a5237), 0, 0.47, 0, chair); rbox(0.56, 0.07, 0.56, 0.03, M(0x6f8fb0), 0, 0.53, 0, chair);
  [-0.26, 0.26].forEach(x => box(0.05, 0.8, 0.05, M(0x5a3c28), x, 0.85, 0.27, chair)); rbox(0.56, 0.4, 0.06, 0.03, M(0x6f8fb0), 0, 1.0, 0.27, chair); box(0.6, 0.05, 0.06, M(0x7a5237), 0, 1.24, 0.27, chair);
  [[-0.25, -0.25], [0.25, -0.25], [-0.25, 0.25], [0.25, 0.25]].forEach(([x, z]) => add(new T.CylinderGeometry(0.028, 0.022, 0.47, 8), M(0x5a3c28), x, 0.235, z, chair));
  /* 책장: 틀 + 선반 + 높이·두께 다른 책 + 기울인 책 + 소품 */
  const bookC = [0xb3333c, 0x3f7fd0, 0xf0b43c, 0x4b8a5c, 0x8a5a9a, 0xe5e0d6, 0x2f4a6a, 0xd87a4a];
  const shelf = (x, z, ry, w, seed) => { const g = new T.Group(); g.position.set(x, F[1], z); g.rotation.y = ry; G.i2.add(g); const SW = M(0x6b4a33), SWB = M(0x5a3c28);
    box(w, 2.6, 0.04, SWB, 0, 1.3, -0.2, g); [-1, 1].forEach(sd => box(0.05, 2.6, 0.45, SW, sd * (w / 2 - 0.025), 1.3, 0, g)); for (let k = 0; k < 5; k++) box(w - 0.06, 0.04, 0.42, SW, 0, 0.06 + k * 0.62, 0, g); box(w + 0.06, 0.06, 0.48, SW, 0, 2.62, 0, g);
    let rnd = seed * 9301 + 49297; const R = () => ((rnd = (rnd * 9301 + 49297) % 233280) / 233280);
    for (let k = 0; k < 4; k++) { let cx = -w / 2 + 0.08; const y0 = 0.08 + k * 0.62, lim = w / 2 - 0.08; const decoAt = R() < 0.6 ? (R() < 0.5 ? 0.2 : 0.65) : -1;
      while (cx < lim - 0.04) { const rel = (cx + w / 2) / w; if (decoAt > 0 && Math.abs(rel - decoAt) < 0.12) { const t = Math.floor(R() * 3);
          if (t === 0) potPlant(cx + 0.1, y0, 0.02, g, 0.55, 0xffffff, 0x5aa060); else if (t === 1) { add(new T.SphereGeometry(0.1, 14, 10), M(0x4f8ad0), cx + 0.1, y0 + 0.2, 0, g); add(new T.CylinderGeometry(0.02, 0.05, 0.08, 8), BRASS, cx + 0.1, y0 + 0.04, 0, g); }
          else { box(0.16, 0.2, 0.02, BRASS, cx + 0.1, y0 + 0.1, 0.02, g).rotation.x = -0.12; add(new T.PlaneGeometry(0.12, 0.15), M(0xffd0dc), cx + 0.1, y0 + 0.1, 0.035, g).rotation.x = -0.12; }
          cx += 0.24; continue; }
        const bw = 0.04 + R() * 0.05, bh = 0.32 + R() * 0.2, c = bookC[Math.floor(R() * bookC.length)];
        if (R() < 0.08 && cx < lim - 0.3) { const b = box(bw, bh, 0.28, Mc(c), cx + bh * 0.4, y0 + bh * 0.35, 0.02, g); b.rotation.z = -1.0; cx += bh * 0.75; continue; }
        box(bw, bh, 0.26 + R() * 0.06, Mc(c), cx + bw / 2, y0 + bh / 2, 0.02, g); if (R() < 0.5) box(bw + 0.002, 0.02, 0.005, Mc(0xf2e6c8), cx + bw / 2, y0 + bh * 0.8, 0.165, g); cx += bw + 0.004; } }
    return g; };
  shelf(-2.85, -11.85, -Math.PI / 2, 1.3, 1); shelf(-7.6, -15.45, 0, 1.3, 2); shelf(-4.4, -15.45, 0, 1.3, 3);
  /* 2층에서 계단 구멍으로 내려다보이는 1층: 계단·바닥·벽 (2층 실내에서만 그림) */
  for (let i = 0; i < 12; i++) box(0.38, 0.29 * (i + 1), 1.4, WOOD, 5.3 + i * 0.38, 0.145 * (i + 1), -10.28, G.i2);
  flat(add(new T.PlaneGeometry(4.9, 1.8), WOODFLOOR, 7.25, 0.03, -10.3, G.i2)); box(4.9, 3.45, 0.1, WALL, 7.25, 1.72, -10.98, G.i2); box(0.1, 3.45, 1.6, WALL, 4.85, 1.72, -10.3, G.i2);
  /* 계단 올라오는 곳 (오른쪽 앞): 러그·화분 */
  flat(add(new T.PlaneGeometry(3.0, 2.0), M(0xd9c7a8), 7.0, F[1] + 0.04, -7.6, G.i2));
  potPlant(3.2, F[1], -6.7, G.i2, 1.9, 0xb5653c, 0x4f8f55); potPlant(9.3, F[1], -6.6, G.i2, 1.5, 0xf4efe7, 0x6aaa5a);
  /* 드레스룸 (오른쪽 뒤): 실제 워크인 클로젯처럼 — 뒷벽 붙박이 오픈 수납(위·아래 2단 걸이 / 긴 옷 걸이 / 개킨 옷 선반·신발장), 가운데 서랍 아일랜드, 전신 거울 */
  flat(add(new T.PlaneGeometry(6.8, 4.4), new T.MeshStandardMaterial({ map: plankTex(['#7e5a3c', '#86603f', '#765436', '#8b6443'], 6.8 / 3, 4.4 / 3), roughness: 0.7 }), 6.25, F[1] + 0.03, -13.5, G.i2));
  { const CL = new T.Group(); CL.position.set(0, F[1], 0); G.i2.add(CL); const FR = M(0xf4efe7), ROD = M(0xc9a24a), Z = -15.3;
    box(6.6, 0.06, 0.72, FR, 6.25, 3.0, Z, CL); box(6.6, 0.06, 0.72, FR, 6.25, 2.45, Z, CL); box(6.6, 0.06, 0.72, FR, 6.25, 0.04, Z, CL);
    [2.95, 5.15, 7.35, 9.55].forEach(x => box(0.06, 3.0, 0.72, FR, x, 1.5, Z, CL));
    box(6.6, 3.0, 0.04, M(0xe7ddd0), 6.25, 1.5, -15.66, CL);
    /* 옷 모양: 옷걸이 + 몸판 + 소매 / 바지 / 원피스 */
    const hanger = (g) => { box(0.4, 0.025, 0.025, ROD, 0, -0.06, 0, g); box(0.02, 0.08, 0.02, ROD, 0, 0, 0, g); };
    const top = (x, y, c, long) => { const g = new T.Group(); g.position.set(x, y, Z + 0.05); g.rotation.y = 0.45; CL.add(g); hanger(g); const m = M(c), L = long ? 1.05 : 0.55;
      box(0.38, L, 0.07, m, 0, -0.1 - L / 2, 0, g); box(0.12, 0.06, 0.075, M(0xffffff), 0, -0.1, 0.01, g);
      [-1, 1].forEach(s => { const sl = box(0.11, long ? 0.62 : 0.42, 0.07, m, s * 0.24, -0.33 - (long ? 0.1 : 0), 0, g); sl.rotation.z = s * 0.28; }); };
    const pants = (x, y, c) => { const g = new T.Group(); g.position.set(x, y, Z + 0.05); g.rotation.y = 0.45; CL.add(g); hanger(g); const m = M(c);
      box(0.34, 0.07, 0.07, m, 0, -0.12, 0, g); [-1, 1].forEach(s => box(0.15, 0.78, 0.07, m, s * 0.09, -0.54, 0, g).rotation.z = -s * 0.03); };
    const dress = (x, y, c) => { const g = new T.Group(); g.position.set(x, y, Z + 0.05); g.rotation.y = 0.45; CL.add(g); hanger(g);
      const d = add(new T.CylinderGeometry(0.13, 0.32, 1.15, 4, 1), M(c), 0, -0.7, 0, g); d.rotation.y = Math.PI / 4; d.scale.z = 0.22; box(0.3, 0.05, 0.07, M(c), 0, -0.13, 0, g); };
    /* A: 위·아래 2단 걸이 — 위는 셔츠·니트, 아래는 바지 */
    box(2.1, 0.03, 0.03, ROD, 4.05, 2.3, Z + 0.05, CL); box(2.1, 0.03, 0.03, ROD, 4.05, 1.2, Z + 0.05, CL);
    [0xffffff, 0xa8c8e8, 0xd8344a, 0xf2e6c8, 0x3f7f4a].forEach((c, i) => top(3.3 + i * 0.38, 2.3, c));
    [0x2f3f5f, 0x8a7a66, 0x1e1e24, 0x5a7ac0].forEach((c, i) => pants(3.35 + i * 0.47, 1.2, c));
    /* B: 긴 옷 — 원피스·코트 */
    box(2.1, 0.03, 0.03, ROD, 6.25, 2.3, Z + 0.05, CL);
    dress(5.55, 2.3, 0xc9a6ff); top(5.95, 2.3, 0x6b4a33, true); dress(6.35, 2.3, 0xff8fa6); top(6.75, 2.3, 0x2f3f5f, true); dress(7.05, 2.3, 0x2f6b3a);
    /* C: 개킨 옷 선반 + 기울인 신발 선반 */
    [1.85, 1.35].forEach((y, r) => { box(2.1, 0.05, 0.7, FR, 8.45, y - 0.05, Z, CL);
      [7.75, 8.45, 9.15].forEach((x, j) => { for (let k = 0; k < 4; k++) box(0.5, 0.09, 0.36, M([0xf2e6c8, 0xd8344a, 0x5a7ac0, 0xa8c8e8, 0x8a7a66, 0xffffff][(j + k + r * 2) % 6]), x, y + k * 0.095, Z + 0.05, CL); }); });
    [0.9, 0.5, 0.12].forEach((y, r) => { const sh = box(2.1, 0.04, 0.6, FR, 8.45, y, Z + 0.02, CL); sh.rotation.x = 0.22;
      [7.75, 8.45, 9.15].forEach((x, j) => { const c = M([0x1e1e24, 0xd8344a, 0xf2e6c8, 0x6b4a33, 0xffffff, 0xc9a6ff][(j + r * 2) % 6]); [-0.09, 0.09].forEach(dx => { const s = box(0.13, 0.12, 0.34, c, x + dx, y + 0.09, Z + 0.06, CL); s.rotation.x = 0.22; }); }); });
    /* 맨 위 선반: 모자 상자·가방 */
    [[3.6, 0xff8fa6], [4.5, 0xa8c8e8], [6.0, 0xf2e6c8], [8.0, 0xd8344a], [8.9, 0x6b4a33]].forEach(([x, c], i) => i % 2 ? box(0.6, 0.35, 0.35, M(c), x, 2.66, Z, CL) : add(new T.CylinderGeometry(0.25, 0.25, 0.3, 16), M(c), x, 2.63, Z, CL));
    /* 가운데 서랍 아일랜드 (대리석 상판) */
    box(1.8, 0.9, 0.9, FR, 6.25, 0.45, -13.0, CL); box(1.9, 0.06, 1.0, MARBLE, 6.25, 0.93, -13.0, CL);
    for (let r = 0; r < 3; r++) for (let c2 = 0; c2 < 2; c2++) { box(0.84, 0.24, 0.02, M(0xece4d8), 5.8 + c2 * 0.9, 0.2 + r * 0.27, -12.54, CL); box(0.16, 0.03, 0.03, ROD, 5.8 + c2 * 0.9, 0.24 + r * 0.27, -12.52, CL); }
    add(new T.TorusGeometry(0.12, 0.03, 6, 16), ROD, 6.0, 0.98, -13.0, CL).rotation.x = Math.PI / 2; box(0.3, 0.2, 0.15, M(0xd8344a), 6.6, 1.06, -12.95, CL);
    /* 전신 거울 (왼쪽 벽) + 둥근 러그 + 펜던트 조명 */
    box(0.06, 2.0, 0.85, ROD, 2.63, 1.15, -12.0, CL); add(new T.PlaneGeometry(0.72, 1.85), M(0xcfe0ea, 0xaab8c4, 0.35), 2.67, 1.15, -12.0, CL).rotation.y = Math.PI / 2;
    flat(add(new T.CircleGeometry(1.1, 28), M(0xf6efe0), 6.25, 0.045, -13.0, CL));
    add(new T.CylinderGeometry(0.01, 0.01, 0.6, 4), DARK, 6.25, 3.2, -13.0, CL); add(new T.SphereGeometry(0.2, 14, 10), M(0xfff0d0, 0xffd89a, 1.0), 6.25, 2.85, -13.0, CL); }

  /* 카메라를 가리는 벽을 숨길 때 함께 숨길 것들 */
  XWALLS.forEach(w => { const bb = new T.Box3(); w.ms.slice(0, 3).forEach(m => { m.updateWorldMatrix(true, false); bb.expandByObject(m); }); w.top = bb.isEmpty() ? F[w.f] + H : bb.max.y; });   /* 벽 높이: 카메라 시선이 벽 위로 지나가면 숨길 필요 없음 */
  XWALLS.forEach(w => {   /* 벽에 붙은 창·선반·액자 등은 벽과 함께 숨김 */
    const grps = w.f === 2 ? [G.gA, G.iA] : w.f ? [G.g2, G.i2] : [G.g1, G.i1], y0 = F[w.f];
    const wp = new T.Vector3();
    grps.forEach(g => { g.updateMatrixWorld(true); g.traverse(c => { if (c === g || !c.isMesh || !c.visible || c.children.some(x => x.isLight)) return; c.getWorldPosition(wp); const u = w.ax === 'x' ? wp.z : wp.x, v = w.ax === 'x' ? wp.x : wp.z;   /* 묶음(Group) 안의 부품까지 */
      if (Math.abs(u - w.k) < (w.inner ? 0.5 : 0.95) && v > w.a0 - 0.2 && v < w.a1 + 0.2 && wp.y > y0 + 0.08 && wp.y < y0 + H + 0.2) {
        let an = c; while (an.parent && an.parent !== g) an = an.parent;   /* 화분처럼 여러 조각으로 된 물건은 통째로 (화분만 숨고 잎만 떠 있던 문제) */
        if (an !== c) { const bb2 = new T.Box3().setFromObject(an), s2 = new T.Vector3(); bb2.getSize(s2); if (Math.max(s2.x, s2.z) > 2.5 || an.children.some(x => x.isLight)) an = c; }
        if (!w.ms.includes(an) && !w.stubs.includes(an) && !XWALLS.some(x => x !== w && x.ms.includes(an))) w.ms.push(an); } }); }); });
  XWALLS.forEach(w => { if (!w.inner) { w.side = { 1: [], '-1': [] }; return; } const grp = w.f ? G.g2 : G.g1, all = [...grp.children, ...(w.f ? G.i2 : G.i1).children];
    const bx = new T.Box3(), sz = new T.Vector3();
    const flatOrCross = c => { bx.setFromObject(c); if (bx.isEmpty()) return false; bx.getSize(sz); const lo = w.ax === 'x' ? bx.min.z : bx.min.x, hi = w.ax === 'x' ? bx.max.z : bx.max.x;
      return (sz.y < 0.25 && (sz.x > 2.2 || sz.z > 2.2)) || (lo < w.k - 0.05 && hi > w.k + 0.05) || sz.x > 6 || sz.z > 6; };   /* 바닥판·천장·벽을 가로지르는 큰 것은 같이 숨기지 않음 (바닥이 사라져 마당이 보이던 문제) */
    const hasLight = c => { let l = false; c.traverse(x => { if (x.isLight) l = true; }); return l; };   /* 불빛 든 것은 숨기면 방 밝기가 바뀌므로 제외 */
    const pick = sg => all.filter(c => { if (flatOrCross(c) || hasLight(c)) return false; const u = w.ax === 'x' ? c.position.z : c.position.x, v = w.ax === 'x' ? c.position.x : c.position.z, du = (u - w.k) * sg;
      return c.visible && du > 0.05 && du < 5.6 && v > w.a0 + 0.1 && v < w.a1 - 0.1 && c.material !== IWM && c.material !== WALL && !c.userData.wallPart && !XWALLS.some(x => x.ms.includes(c) || x.stubs.includes(c)); });
    w.side = { 1: pick(1), '-1': pick(-1) };
    if (w.f === 1 && w.ax === 'x' && w.a1 < 0) w.side[1].push(karG); });

  /* 크리스마스 조명 (지붕 테두리·층 사이·현관) */
  const bulbs = [], BC = [0xfff1c8, 0xffe6a8, 0xfff1c8, 0xffeab8, 0xfff6dc];
  const bulbMats = BC.map(c => new T.MeshBasicMaterial({ color: c, fog: false }));
  const bulbGeo = new T.SphereGeometry(0.1, 10, 8);
  const OUTL = new T.Group(); sc.add(OUTL);   /* 바깥 줄전구·옥상 전구: 집 안에서는 숨김 */
  const bulb = (x, y, z, i, grp) => { const m = add(bulbGeo, bulbMats[i % 5], x, y, z, grp); bulbs.push(m); };
  let bi = 0;
  for (let x = -2.4; x <= 2.41; x += 0.45) bulb(x, F[2] + 0.45 - Math.abs(Math.sin(x * 0.9)) * 0.12, HZ1 + 0.25, bi++, OUTL);
  for (let z = HZ0; z <= -8.8; z += 0.45) { bulb(HX0 - 0.25, F[2] + 0.45, z, bi++, OUTL); bulb(HX1 + 0.25, F[2] + 0.45, z, bi++, OUTL); }
  /* 늘어진 줄전구: 옥상 앞 모서리에서 마당 양쪽 나무 기둥까지 */
  { const PM2 = M(0x5a4030), WM = new T.LineBasicMaterial({ color: 0x2a2a2a });
    const strand = (a, b, sag, step) => { const n = Math.max(2, Math.round(a.distanceTo(b) / step)), pts = [];
      for (let i = 0; i <= n; i++) { const t = i / n, p = a.clone().lerp(b, t); p.y -= Math.sin(t * Math.PI) * sag; pts.push(p); if (i % 1 === 0 && i > 0 && i < n) { bulb(p.x, p.y - 0.14, p.z, bi++, OUTL); } }
      OUTL.add(new T.Line(new T.BufferGeometry().setFromPoints(pts), WM)); };
    [[-15.6, 7.5], [15.6, 7.5]].forEach(([x, z]) => { add(new T.CylinderGeometry(0.08, 0.11, 5.4, 8), PM2, x, 2.7, z); add(new T.SphereGeometry(0.1, 8, 6), PM2, x, 5.45, z); });
    const FLc = HZ1 + 2.4, V = (x, y, z) => new T.Vector3(x, y, z);
    strand(V(-15.6, 5.3, 7.5), V(-8.35, 10.3, -2.42), 0.9, 0.8); strand(V(-8.35, 10.3, -2.42), V(2.25, 6.8, HZ1 + 0.72), 0.8, 0.75);   /* 끝은 가운데 차양 모서리: 테라스에 선 사람 머리 위로 지나감 */
    /* 2층 바닥 띠(2.95~3.49)에 매달린 줄: 테라스를 걸을 수 있게 바닥을 낮춰서 함께 내림 */
    strand(V(-15.6, 4.7, 7.5), V(-8.35, 3.4, -2.36), 0.5, 0.8); strand(V(-8.35, 3.4, -2.36), V(-2.6, 3.38, HZ1 + 1.32), 0.15, 0.6); strand(V(-2.6, 3.38, HZ1 + 1.32), V(2.6, 3.38, HZ1 + 1.32), 0.15, 0.6);
    strand(V(2.6, 3.38, HZ1 + 1.32), V(HX1 + 0.05, 3.38, HZ1 + 1.32), 0.2, 0.6); strand(V(HX1 + 0.05, 3.38, HZ1 + 1.32), V(15.6, 4.7, 7.5), 0.5, 0.8);
  }
  /* 다락 지붕 위 별 */
  const star = (x, y, z, s, grp) => { const sh = new T.Shape(); for (let i = 0; i < 10; i++) { const rr = i % 2 ? 0.42 : 1, a = Math.PI / 2 + i * Math.PI / 5; i ? sh.lineTo(Math.cos(a) * rr, Math.sin(a) * rr) : sh.moveTo(Math.cos(a) * rr, Math.sin(a) * rr); }
    const m = add(new T.ExtrudeGeometry(sh, { depth: 0.2, bevelEnabled: false }), new T.MeshBasicMaterial({ color: 0xffe27a }), x, y, z, grp); m.scale.setScalar(s); return m; };

  /* 현관 데크 울타리·계단·화분 */
  { const DY = 0.15, RAIL = M(0x2a2c30), GP = new T.MeshStandardMaterial({ color: 0xcfe6f2, transparent: true, opacity: 0.3, roughness: 0.05, metalness: 0.3, side: T.DoubleSide, depthWrite: false });
    const run = (x0, z0, x1, z1) => { const L = Math.hypot(x1 - x0, z1 - z0), ry = Math.atan2(-(z1 - z0), x1 - x0);
      add(new T.PlaneGeometry(L, 0.8), GP, (x0 + x1) / 2, DY + 0.5, (z0 + z1) / 2).rotation.y = ry;
      box(L, 0.05, 0.06, RAIL, (x0 + x1) / 2, DY + 0.92, (z0 + z1) / 2).rotation.y = ry; box(L, 0.06, 0.12, M(0xb3b0aa), (x0 + x1) / 2, DY + 0.06, (z0 + z1) / 2).rotation.y = ry;
      [[x0, z0], [x1, z1]].forEach(([x, z]) => box(0.07, 0.86, 0.07, RAIL, x, DY + 0.5, z)); };
    box(2.8, 0.08, 0.6, M(0xb3b0aa), 0, 0.04, -1.7);
    [-2.0, 2.0].forEach((x, si) => {   /* 백자 항아리 화분 + 굽은 가지 매화 */
      const pts = []; for (let k = 0; k <= 18; k++) { const u = k / 18; pts.push(new T.Vector2(0.18 + 0.2 * Math.sin(Math.PI * Math.min(1, u * 1.05)) + (u > 0.9 ? -0.02 : 0), u * 0.62)); }
      add(new T.LatheGeometry(pts, 28), new T.MeshStandardMaterial({ color: 0xf4f1ea, roughness: 0.25 }), x, DY, -2.6); add(new T.CylinderGeometry(0.17, 0.17, 0.03, 24), M(0x4a3426), x, DY + 0.6, -2.6);
      const BR = M(0x4a3126), seg = (p0, p1, r) => { const d = new T.Vector3().subVectors(p1, p0), m = add(new T.CylinderGeometry(r * 0.7, r, d.length(), 7), BR, (p0.x + p1.x) / 2, (p0.y + p1.y) / 2, (p0.z + p1.z) / 2); m.quaternion.setFromUnitVectors(new T.Vector3(0, 1, 0), d.normalize()); };
      let rs = 3 + si * 5; const R = () => ((rs = (rs * 9301 + 49297) % 233280) / 233280), tips = [];
      const grow = (p, dir, len, r, depth) => { const q = p.clone().addScaledVector(dir, len); seg(p, q, r); if (depth === 0) { tips.push(q); return; }
        for (let k = 0; k < 2; k++) { const nd = dir.clone().add(new T.Vector3((R() - 0.5) * 1.3, 0.25 + R() * 0.3, (R() - 0.5) * 1.0)).normalize(); grow(q, nd, len * 0.72, r * 0.62, depth - 1); } tips.push(q); };
      grow(new T.Vector3(x, DY + 0.6, -2.6), new T.Vector3(si ? -0.25 : 0.25, 1, 0.1).normalize(), 0.42, 0.045, 3);
      const PK = M(0xf48aa0), WH = M(0xfff4f4), CEN = M(0xf6c453);
      tips.forEach((t, i) => { for (let k = 0; k < 3; k++) { const fx = t.x + (R() - 0.5) * 0.16, fy = t.y + (R() - 0.5) * 0.12, fz = t.z + (R() - 0.5) * 0.16;
        add(new T.SphereGeometry(0.045, 8, 6), (i + k) % 3 ? PK : WH, fx, fy, fz).scale.set(1, 0.55, 1); add(new T.SphereGeometry(0.013, 5, 4), CEN, fx, fy + 0.02, fz); } }); }); }

  /* 울타리 */
  const pk = (() => { const sh = new T.Shape(); sh.moveTo(-0.06, -0.55); sh.lineTo(0.06, -0.55); sh.lineTo(0.06, 0.42); sh.lineTo(0, 0.55); sh.lineTo(-0.06, 0.42); sh.lineTo(-0.06, -0.55); const g = new T.ExtrudeGeometry(sh, { depth: 0.04, bevelEnabled: true, bevelThickness: 0.01, bevelSize: 0.01, bevelSegments: 1 }); g.translate(0, 0, -0.02); return g; })(), pkM = M(0xf7f3ea), pts = [];
  for (let x = -17.5; x <= 17.5; x += 0.5) if (Math.abs(x) > 1.6) pts.push([x, 16.5, 0]);
  for (let z = -18.5; z < 16.5; z += 0.5) { pts.push([-17.5, z, Math.PI / 2]); pts.push([17.5, z, Math.PI / 2]); }
  for (let x = -17.5; x <= 17.5; x += 0.5) pts.push([x, -19, 0]);
  const inst = new T.InstancedMesh(pk, pkM, pts.length), dm = new T.Object3D();
  pts.forEach(([x, z, ry], i) => { dm.position.set(x, 0.55, z); dm.rotation.set(0, ry, 0); dm.updateMatrix(); inst.setMatrixAt(i, dm.matrix); }); sc.add(inst);
  { const pp = []; for (let x = -17.5; x <= 17.5; x += 2.5) { if (Math.abs(x) > 2.2) pp.push([x, 16.5]); pp.push([x, -19]); } for (let z = -19; z <= 16.5; z += 2.5) { pp.push([-17.5, z]); pp.push([17.5, z]); }
    const pst = new T.InstancedMesh(new T.BoxGeometry(0.18, 1.3, 0.18), pkM, pp.length), cap = new T.InstancedMesh(new T.ConeGeometry(0.16, 0.18, 4), pkM, pp.length), d2 = new T.Object3D();
    pp.forEach(([x, z], i) => { d2.position.set(x, 0.65, z); d2.rotation.set(0, 0, 0); d2.updateMatrix(); pst.setMatrixAt(i, d2.matrix); d2.position.y = 1.39; d2.rotation.y = Math.PI / 4; d2.updateMatrix(); cap.setMatrixAt(i, d2.matrix); }); sc.add(pst); sc.add(cap); }
  [[-9.55, 16.5, 15.9, 0], [9.55, 16.5, 15.9, 0], [-17.5, -1.25, 35.5, Math.PI / 2], [17.5, -1.25, 35.5, Math.PI / 2], [0, -19, 35, 0]].forEach(([x, z, l, ry]) => { box(l, 0.1, 0.06, pkM, x, 0.75, z).rotation.y = ry; box(l, 0.1, 0.06, pkM, x, 0.35, z).rotation.y = ry; });

  /* 나무·언덕·달 */
  const TRK = M(0x6b4a33), TSN = M(0xf4f6f8), TFC = {};
  const tree = (x, z, s, c) => { const g = new T.Group(); g.position.set(x, 0, z); g.scale.setScalar(s); g.rotation.y = x * 0.37; sc.add(g); const m1 = TFC[c] || (TFC[c] = FM(c)), cc = new T.Color(c).offsetHSL(0, 0.02, 0.07).getHex(), m2 = TFC[cc] || (TFC[cc] = FM(cc));
    add(new T.CylinderGeometry(0.18, 0.3, 2.0, 7), TRK, 0, 1.0, 0, g);
    [[1.9, 1.6, 2.2, m1], [1.55, 1.5, 3.1, m2], [1.2, 1.4, 3.95, m1], [0.8, 1.3, 4.75, m2]].forEach(([r, h, y, m]) => add(new T.ConeGeometry(r, h, 9), m, 0, y, 0, g).rotation.y = y);
    add(new T.ConeGeometry(0.42, 0.42, 9), TSN, 0, 5.3, 0, g); };
  [[-15, 13, 0.95, 0x2f5a3c], [-21, -14, 1.4, 0x2a5236], [22, -10, 1.5, 0x386845], [-24, 6, 1.3, 0x2f5a3c], [24, 8, 1.2, 0x2a5236], [10, -23, 1.7, 0x2f5a3c], [-10, -22, 1.6, 0x386845], [-21, -16, 1.3, 0x2f5a3c], [22, -14, 1.4, 0x386845], [-14, -12, 1.0, 0x2f5a3c]].forEach(a => tree(...a));   /* (오른쪽 뒤 소나무는 하트 교환소 자리라 뺌) */
  const HILLM = new T.MeshBasicMaterial({ color: 0x9cc3a8 });   /* 뒷산: 하늘처럼 시간에 따라 색이 바뀜 */
  [[-70, -110, 60, 14], [10, -130, 80, 18], [90, -100, 60, 13], [-130, -40, 50, 12], [140, -30, 55, 12]].forEach(([x, z, rr, h]) => { const m = add(new T.SphereGeometry(rr, 20, 12), HILLM, x, -2, z); m.scale.y = h / rr; });
  const skySun = add(new T.SphereGeometry(6, 24, 16), new T.MeshBasicMaterial({ color: 0xfff8d0, fog: false }), -60, 60, -170);
  const skyHalo = add(new T.SphereGeometry(10, 24, 16), new T.MeshBasicMaterial({ color: 0xfff3b0, fog: false, transparent: true, opacity: 0.25 }), -60, 60, -171);
  /* 뭉게구름 */
  const CLOUDM = new T.MeshBasicMaterial({ color: 0xffffff, fog: false });
  { const cm = CLOUDM; [[-40, 38, -150, 1.2], [25, 46, -160, 1.5], [80, 34, -140, 1.1], [-110, 30, -110, 1.3], [130, 40, -90, 1.2], [-5, 30, 150, 1.4], [-120, 36, 60, 1.1], [110, 32, 110, 1.3]].forEach(([x, y, z, k]) => { const g = new T.Group(); g.position.set(x, y, z); g.scale.setScalar(k * 3); g.lookAt(0, y, 0); sc.add(g); [[0, 0, 1.6], [1.8, -0.3, 1.2], [-1.8, -0.3, 1.2], [0.8, 0.8, 1.1], [-0.9, 0.6, 1.0]].forEach(([a, b, r]) => { const m = add(new T.SphereGeometry(r, 14, 10), cm, a, b, 0, g); m.scale.z = 0.5; }); }); }

  /* 마당 꾸미기: 대문 아치·문기둥 랜턴·우체통·길 가로등·벤치·꽃밭 */
  const FLOWER = (() => { const sh = new T.Shape(); for (let k = 0; k <= 40; k++) { const a = k / 40 * Math.PI * 2, r = 0.045 + 0.03 * Math.abs(Math.cos(a * 2.5)); k ? sh.lineTo(Math.cos(a) * r, Math.sin(a) * r) : sh.moveTo(Math.cos(a) * r, Math.sin(a) * r); } const g = new T.ExtrudeGeometry(sh, { depth: 0.015, bevelEnabled: false }); g.rotateX(-Math.PI / 2); return g; })();
  { const AW = M(0xf7f3ea), LANT = M(0x2a2a2e), GLOW = M(0xfff1c8, 0xffd48a, 1.1);
    [-1.75, 1.75].forEach(x => { box(0.32, 2.6, 0.32, AW, x, 1.3, 16.5); box(0.42, 0.1, 0.42, AW, x, 2.65, 16.5); const ln = new T.Group(); ln.position.set(x, 2.7, 16.5); OUTL.add(ln);
      box(0.22, 0.03, 0.22, LANT, 0, 0.02, 0); [[-1, -1], [1, -1], [-1, 1], [1, 1]].forEach(([a, b]) => box(0.02, 0.28, 0.02, LANT, a * 0.09, 0.16, b * 0.09, ln)); box(0.16, 0.24, 0.16, GLOW, 0, 0.16, 0, ln);
      const rf = add(new T.ConeGeometry(0.17, 0.14, 4), LANT, 0, 0.37, 0, ln); rf.rotation.y = Math.PI / 4; });
    const arch = add(new T.TorusGeometry(1.75, 0.09, 8, 28, Math.PI), AW, 0, 2.7, 16.5); arch.scale.y = 0.45;
    { const c = canTex(320, 80, (g, w, h) => { g.fillStyle = '#fff6e4'; g.fillRect(0, 0, w, h); g.strokeStyle = '#a8734a'; g.lineWidth = 6; g.strokeRect(3, 3, w - 6, h - 6); g.fillStyle = '#b04a5a'; g.font = 'bold 36px "Gowun Dodum", sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('행복한 우리집 ♥', w / 2, h / 2 + 2); });
      add(new T.PlaneGeometry(2.2, 0.55), new T.MeshBasicMaterial({ map: c }), 0, 3.15, 16.44); add(new T.PlaneGeometry(2.2, 0.55), new T.MeshBasicMaterial({ map: c }), 0, 3.15, 16.4).rotation.y = Math.PI; box(2.24, 0.59, 0.03, M(0xa8734a), 0, 3.15, 16.42); [-0.8, 0.8].forEach(x => box(0.03, 0.4, 0.03, AW, x, 3.0, 16.45)); }
    { const mb = new T.Group(); mb.position.set(2.6, 0, 15.6); mb.rotation.y = Math.PI; sc.add(mb); box(0.08, 1.0, 0.08, M(0x6b4a33), 0, 0.5, 0, mb);
      const bx2 = rbox(0.34, 0.3, 0.5, 0.1, M(0xd8344a), 0, 1.12, 0, mb); add(new T.CylinderGeometry(0.17, 0.17, 0.5, 16, 1, false, 0, Math.PI), M(0xd8344a), 0, 1.25, 0, mb).rotation.x = Math.PI / 2;
      box(0.03, 0.22, 0.04, M(0xffd36b), 0.19, 1.3, 0.1, mb); box(0.1, 0.03, 0.04, M(0xffd36b), 0.24, 1.4, 0.1, mb); box(0.26, 0.2, 0.01, M(0xb02a3a), 0, 1.15, 0.255, mb); }
    [[-1.6, 11.0], [1.6, 6.5], [-1.6, 2.2]].forEach(([x, z]) => { const lp = new T.Group(); lp.position.set(x, 0, z); OUTL.add(lp); add(new T.CylinderGeometry(0.14, 0.18, 0.2, 10), LANT, 0, 0.1, 0, lp);
      add(new T.CylinderGeometry(0.045, 0.055, 2.4, 10), LANT, 0, 1.3, 0, lp); add(new T.CylinderGeometry(0.08, 0.06, 0.06, 10), LANT, 0, 2.5, 0, lp);
      [[-1, -1], [1, -1], [-1, 1], [1, 1]].forEach(([a, b]) => box(0.02, 0.32, 0.02, LANT, a * 0.11, 2.7, b * 0.11, lp)); box(0.2, 0.28, 0.2, GLOW, 0, 2.7, 0, lp);
      const rf = add(new T.ConeGeometry(0.21, 0.18, 4), LANT, 0, 2.95, 0, lp); rf.rotation.y = Math.PI / 4; add(new T.SphereGeometry(0.035, 8, 6), LANT, 0, 3.06, 0, lp);
      { const KN = M(0xc0283a), GD = M(0xe8b84a); const kn = box(0.11, 0.11, 0.03, KN, 0, 2.22, 0.07, lp); kn.rotation.z = Math.PI / 4; add(new T.SphereGeometry(0.025, 6, 4), GD, 0, 2.22, 0.09, lp);   /* 붉은 매듭 술 장식 */
        add(new T.CylinderGeometry(0.035, 0.05, 0.2, 8), KN, 0, 2.03, 0.07, lp); } });
    { const bn = new T.Group(); bn.position.set(-5.2, 0, 13.8); bn.rotation.y = Math.PI; sc.add(bn); const BW2 = M(0xa8734a), BI = M(0x2a2a2e);
      for (let k = 0; k < 4; k++) box(1.8, 0.05, 0.11, BW2, 0, 0.48, -0.2 + k * 0.13, bn); for (let k = 0; k < 3; k++) box(1.8, 0.1, 0.04, BW2, 0, 0.72 + k * 0.15, -0.3, bn).rotation.x = -0.15;
      [-0.8, 0.8].forEach(x => { box(0.06, 0.46, 0.06, BI, x, 0.23, 0.2, bn); box(0.06, 0.95, 0.06, BI, x, 0.48, -0.3, bn).rotation.x = -0.1; box(0.06, 0.05, 0.5, BI, x, 0.68, 0, bn); add(new T.SphereGeometry(0.04, 8, 6), BI, x, 0.7, 0.24, bn); });
      rbox(0.38, 0.32, 0.1, 0.05, M(0xffd36b), -0.45, 0.66, -0.15, bn).rotation.x = -0.25; }
    [[-6, 1], [6, 1]].forEach(([cx]) => { const fb = new T.Group(); fb.position.set(cx, 0, -1.4); sc.add(fb); 
      box(6.2, 0.2, 0.08, M(0x8a5a3c), 0, 0.1, 0.32, fb); box(6.2, 0.2, 0.08, M(0x8a5a3c), 0, 0.1, -0.32, fb); [-3.06, 3.06].forEach(x => box(0.08, 0.2, 0.72, M(0x8a5a3c), x, 0.1, 0, fb));
      box(6.1, 0.12, 0.6, M(0x5a3c28), 0, 0.08, 0, fb);
      for (let k = 0; k < 22; k++) { const x = -2.8 + k * 0.27, z = (k % 2 ? 0.12 : -0.12), h = 0.28 + (k % 3) * 0.06; add(new T.CylinderGeometry(0.01, 0.01, h, 4), Mc(0x4f8f55), x, 0.14 + h / 2, z, fb);
        const c = [0xff6f8a, 0xffd36b, 0xffffff, 0xb48ef0, 0xff9a4a][k % 5]; add(FLOWER, Mc(c), x, 0.14 + h, z, fb).rotation.y = k;
        add(new T.SphereGeometry(0.03, 6, 4), Mc(0xffe04a), x, 0.155 + h, z, fb); if (k % 3 === 0) { const lf = add(new T.SphereGeometry(0.08, 6, 4), FMc(0x58a060), x + 0.08, 0.2, z, fb); lf.scale.set(1, 0.4, 0.6); } } }); }
  /* 하트 교환소 (집 뒤쪽 오른쪽 모퉁이): 줄무늬 차양 노점 + 비밀 선물 상자 + 하트 저금 유리병 */
  const SHOP = { x: 13.3, z: -17.3, jar: [] };
  { const SG = new T.Group(); SG.position.set(SHOP.x, 0, SHOP.z); sc.add(SG); const WD2 = M(0xc08c5e), WDk = M(0x8a5a3c);
    box(2.6, 1.0, 0.9, WD2, 0, 0.5, 0.25, SG); box(2.75, 0.08, 1.05, WDk, 0, 1.04, 0.25, SG);
    for (let k = 0; k < 6; k++) box(0.04, 0.9, 0.02, WDk, -1.1 + k * 0.44, 0.5, 0.71, SG);
    [-1.25, 1.25].forEach(x => { box(0.1, 2.6, 0.1, WDk, x, 1.3, -0.15, SG); box(0.1, 2.3, 0.1, WDk, x, 1.15, 0.65, SG); });
    box(2.6, 1.9, 0.08, M(0xf4e6d8), 0, 1.95, -0.2, SG);
    const aw = canTex(256, 64, (g, w, h) => { for (let k = 0; k < 8; k++) { g.fillStyle = k % 2 ? '#ffffff' : '#ff8fa6'; g.fillRect(k * 32, 0, 32, h); } g.fillStyle = 'rgba(0,0,0,.08)'; g.fillRect(0, h - 8, w, 8); });
    const awn = box(2.9, 0.06, 1.3, new T.MeshStandardMaterial({ map: aw, roughness: 0.8 }), 0, 2.5, 0.35, SG); awn.rotation.x = 0.28;
    for (let k = 0; k < 9; k++) { const sc2 = add(new T.ConeGeometry(0.17, 0.2, 3), M(k % 2 ? 0xffffff : 0xff8fa6), -1.28 + k * 0.32, 2.23, 1.0, SG); sc2.rotation.x = Math.PI; }
    const sg = canTex(512, 128, (g, w, h) => { g.fillStyle = '#c9455f'; g.fillRect(0, 0, w, h); g.strokeStyle = '#fff6e4'; g.lineWidth = 8; g.strokeRect(6, 6, w - 12, h - 12); g.fillStyle = '#fff6e4'; g.font = 'bold 60px "Gowun Dodum", sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('💗 하트 교환소', w / 2, h / 2 + 4); });
    add(new T.PlaneGeometry(2.0, 0.5), new T.MeshBasicMaterial({ map: sg }), 0, 2.9, 0.55, SG); box(2.1, 0.58, 0.05, WDk, 0, 2.9, 0.52, SG); [-0.8, 0.8].forEach(x => box(0.03, 0.4, 0.03, WDk, x, 2.6, 0.5, SG));
    /* 비밀 선물 상자 (리본 + 물음표 꼬리표) */
    { const gb = new T.Group(); gb.position.set(0.55, 1.08, 0.25); SG.add(gb); box(0.55, 0.45, 0.55, M(0xd8344a), 0, 0.225, 0, gb); box(0.6, 0.1, 0.6, M(0xc02a3e), 0, 0.47, 0, gb);
      box(0.1, 0.56, 0.6, M(0xffd36b), 0, 0.26, 0, gb); box(0.6, 0.56, 0.1, M(0xffd36b), 0, 0.26, 0, gb); [-1, 1].forEach(sd => { const lp = add(new T.TorusGeometry(0.1, 0.035, 8, 14), M(0xffd36b), sd * 0.1, 0.6, 0, gb); lp.rotation.y = Math.PI / 2; lp.rotation.x = sd * 0.5; });
      const tg = canTex(64, 64, (g, w, h) => { g.fillStyle = '#fff6e4'; g.fillRect(0, 0, w, h); g.fillStyle = '#c9455f'; g.font = 'bold 48px sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('?', w / 2, h / 2 + 2); });
      const tag = add(new T.PlaneGeometry(0.16, 0.16), new T.MeshBasicMaterial({ map: tg, side: T.DoubleSide }), 0.2, 0.32, 0.31, gb); tag.rotation.z = 0.25; SHOP.gift = gb; }
    /* 하트 저금 유리병: 모은 만큼 차오름 */
    { const jg = new T.Group(); jg.position.set(-0.6, 1.08, 0.3); SG.add(jg); add(new T.CylinderGeometry(0.26, 0.24, 0.62, 18, 1, true), new T.MeshStandardMaterial({ color: 0xe8f4fa, transparent: true, opacity: 0.35, roughness: 0.05, side: T.DoubleSide, depthWrite: false }), 0, 0.31, 0, jg);
      add(new T.CylinderGeometry(0.2, 0.2, 0.08, 16), M(0xa8734a), 0, 0.66, 0, jg); add(new T.CylinderGeometry(0.24, 0.24, 0.02, 18), M(0xe8f4fa), 0, 0.005, 0, jg);
      const hs = new T.Shape(); hs.moveTo(0, -0.5); hs.bezierCurveTo(-0.9, 0.1, -0.5, 0.8, 0, 0.35); hs.bezierCurveTo(0.5, 0.8, 0.9, 0.1, 0, -0.5);
      const jgeo = new T.ExtrudeGeometry(hs, { depth: 0.2, bevelEnabled: true, bevelThickness: 0.15, bevelSize: 0.12, bevelSegments: 3, curveSegments: 10 }); jgeo.center(); const jm = M(0xff4f72, 0xd8344a, 0.3);
      for (let k = 0; k < 40; k++) { const a = k * 2.4, r = 0.06 + (k % 3) * 0.05, h = add(jgeo, jm, Math.cos(a) * r, 0.05 + Math.floor(k / 5) * 0.07, Math.sin(a) * r, jg); h.scale.setScalar(0.07); h.rotation.set(k, k * 2, 0); h.visible = false; SHOP.jar.push(h); } }
    for (let k = 0; k < 10; k++) add(new T.SphereGeometry(0.05, 6, 4), M([0xfff1c8, 0xff9fb8][k % 2], [0xffd48a, 0xff7090][k % 2], 0.9), -1.25 + k * 0.28, 2.32 - Math.sin(k / 9 * Math.PI) * 0.12, 1.05, SG); }
  function setPouch(n) { const k = Math.min(SHOP.jar.length, Math.ceil(SHOP.jar.length * Math.min(1, n / 500))); SHOP.jar.forEach((h, i) => { h.visible = i < k; }); }
  /* 대문 장미 아치: 가는 덩굴이 아치와 문기둥을 나선으로 감고, 잎은 얇은 잎 모양, 장미는 몇 송이만 모아서 */
  { const VN = M(0x3d6b3f), LEAF = new T.MeshStandardMaterial({ color: 0x4f8a52, roughness: 0.7, side: T.DoubleSide }), LEAF2 = new T.MeshStandardMaterial({ color: 0x3f7a46, roughness: 0.7, side: T.DoubleSide });
    let rs = 11; const R = () => ((rs = (rs * 9301 + 49297) % 233280) / 233280);
    const curves = [];
    /* 아치 위 나선 */ { const pts = []; for (let k = 0; k <= 160; k++) { const u = k / 160, a = Math.PI * u, w = u * Math.PI * 12, n = new T.Vector3(Math.cos(a), Math.sin(a) * 0.45, 0).normalize();
        pts.push(new T.Vector3(Math.cos(a) * 1.75, 2.7 + Math.sin(a) * 0.79, 16.5).addScaledVector(n, Math.cos(w) * 0.12).add(new T.Vector3(0, 0, Math.sin(w) * 0.12))); } curves.push(new T.CatmullRomCurve3(pts)); }
    /* 문기둥 나선 */ [-1.75, 1.75].forEach((x, si) => { const pts = []; for (let k = 0; k <= 60; k++) { const y = 0.05 + k / 60 * 2.62, w = y * 4.2 + si * 1.5; pts.push(new T.Vector3(x + Math.cos(w) * 0.21, y, 16.5 + Math.sin(w) * 0.21)); } curves.push(new T.CatmullRomCurve3(pts)); });
    curves.forEach(c => add(new T.TubeGeometry(c, 160, 0.018, 5, false), VN, 0, 0, 0));
    /* 잎: 끝이 뾰족한 얇은 잎, 덩굴을 따라 드문드문 */
    const ls = new T.Shape(); ls.moveTo(0, 0); ls.quadraticCurveTo(0.055, 0.06, 0, 0.15); ls.quadraticCurveTo(-0.055, 0.06, 0, 0); const lg = new T.ShapeGeometry(ls, 6);
    const LFs = [], m4 = new T.Matrix4(), q = new T.Quaternion(), e3 = new T.Euler(), sv = new T.Vector3();
    curves.forEach((c, ci) => { const n = ci ? 34 : 70; for (let k = 0; k < n; k++) { const u = (k + R() * 0.6) / n, p = c.getPointAt(Math.min(1, u)); e3.set(R() * 6.28, R() * 6.28, R() * 6.28); q.setFromEuler(e3); const sc2 = 0.8 + R() * 0.5; m4.compose(p, q, sv.set(sc2, sc2, sc2)); LFs.push(m4.clone()); } });
    [LEAF, LEAF2].forEach((mt, j) => { const mine = LFs.filter((_, i) => i % 2 === j), im = new T.InstancedMesh(lg, mt, mine.length); mine.forEach((m, i) => im.setMatrixAt(i, m)); sc.add(im); });
    /* 장미: 물결 꽃잎 컵 + 안쪽 봉오리, 포인트 자리에만 몇 송이 */
    const cup = (() => { const pts = []; for (let k = 0; k <= 8; k++) { const u = k / 8; pts.push(new T.Vector2(0.02 + 0.07 * Math.sin(u * Math.PI * 0.55), u * 0.07)); } const g = new T.LatheGeometry(pts, 20), P = g.attributes.position;
      for (let k = 0; k < P.count; k++) { const x = P.getX(k), z = P.getZ(k), y = P.getY(k), th = Math.atan2(z, x), f = 1 + 0.18 * Math.sin(th * 5) * (y / 0.07); P.setXYZ(k, x * f, y + 0.012 * Math.cos(th * 5) * (y / 0.07), z * f); } g.computeVertexNormals(); return g; })();
    const bud = new T.SphereGeometry(0.04, 10, 8);
    const spots = [[0, 1], [0.08, 1], [-0.08, 1], [0.3, 1], [-0.3, 1], [0.62, 1], [-0.62, 1]].map(([v]) => { const a = Math.PI * (0.5 + v * 0.5), side = v * 7 % 2 > 0.5 ? 1 : -1; return [Math.cos(a) * 1.75, 2.7 + Math.sin(a) * 0.79 + 0.05, 16.5 + 0.15 * (Math.abs(v) < 0.05 ? 1 : (v > 0 ? 1 : -1)) ]; });
    [-1.75, 1.75].forEach(x => { spots.push([x + 0.2, 2.35, 16.66], [x - 0.15, 1.6, 16.68], [x + 0.1, 0.9, 16.3]); });
    spots.push([0.12, 3.52, 16.35], [-0.1, 3.5, 16.62]);
    const RC = [[0xf49ab0, 0xe07090], [0xfff0e2, 0xf0c8b0], [0xe86a7a, 0xc04658]];
    RC.forEach(([c1, c2], j) => { const mine = spots.filter((_, i) => i % 3 === j), cm = new T.InstancedMesh(cup, new T.MeshStandardMaterial({ color: c1, roughness: 0.55, side: T.DoubleSide }), mine.length), bm = new T.InstancedMesh(bud, new T.MeshStandardMaterial({ color: c2, roughness: 0.6 }), mine.length);
      const ic = new T.InstancedMesh(cup, new T.MeshStandardMaterial({ color: new T.Color(c1).lerp(new T.Color(c2), 0.45), roughness: 0.55, side: T.DoubleSide }), mine.length);   /* 안쪽 꽃잎 한 겹 더 (겹장미) */
      mine.forEach((p, i) => { const face = p[2] >= 16.5 ? 1 : -1; e3.set(face * Math.PI / 2 + (R() - 0.5) * 0.5, R() * 6.28, (R() - 0.5) * 0.5); q.setFromEuler(e3); const s2 = 1.1 + R() * 0.4; m4.compose(new T.Vector3(...p), q, sv.set(s2, s2, s2)); cm.setMatrixAt(i, m4);
        const q2 = q.clone().multiply(new T.Quaternion().setFromAxisAngle(new T.Vector3(0, 1, 0), Math.PI / 5)), off1 = new T.Vector3(0, 0.018, 0).applyQuaternion(q).multiplyScalar(s2); m4.compose(new T.Vector3(...p).add(off1), q2, sv.set(s2 * 0.62, s2 * 0.75, s2 * 0.62)); ic.setMatrixAt(i, m4);
        const off = new T.Vector3(0, 0.04, 0).applyQuaternion(q).multiplyScalar(s2); m4.compose(new T.Vector3(...p).add(off), q, sv.set(s2 * 0.55, s2 * 0.5, s2 * 0.55)); bm.setMatrixAt(i, m4); }); sc.add(cm); sc.add(ic); sc.add(bm); }); }
  /* 불멍존 (마당 왼쪽 앞): 돌 화로 + 장작 + 일렁이는 불꽃·불씨 + 캠핑의자 2개 */
  const FIRE = { flames: [], sparks: [], light: null, x: -10, z: 13.6, lit: false, litAt: 0, coal: null };
  { const FG = new T.Group(); FG.position.set(FIRE.x, 0, FIRE.z); OUTL.add(FG);
    flat(add(new T.CircleGeometry(1.5, 24), M(0x8a8278), 0, 0.02, 0, FG));
    for (let k = 0; k < 12; k++) { const a = k / 12 * Math.PI * 2, st = add(new T.DodecahedronGeometry(0.22, 0), FMc([0x9d938a, 0x8a8278, 0x7d756c][k % 3]), Math.cos(a) * 0.78, 0.16, Math.sin(a) * 0.78, FG); st.scale.set(1.2, 0.8, 1); st.rotation.y = k; }
    flat(add(new T.CircleGeometry(0.62, 18), M(0x2a2420), 0, 0.04, 0, FG));
    [0, 1.1, 2.2].forEach((r, k) => { const lg = add(new T.CylinderGeometry(0.07, 0.08, 0.95, 8), M(0x6e4a30), 0, 0.16 + k * 0.05, 0, FG); lg.rotation.set(Math.PI / 2, r, 0.35); });
    FIRE.coal = add(new T.SphereGeometry(0.3, 10, 6), new T.MeshStandardMaterial({ color: 0x3a2a24, emissive: 0xff4a10, emissiveIntensity: 0 }), 0, 0.12, 0, FG); FIRE.coal.scale.y = 0.35;
    [[0, 0, 0.34, 1.0, 0xff7a1a], [0.12, 0.08, 0.22, 0.75, 0xffb03a], [-0.13, -0.06, 0.22, 0.7, 0xffb03a], [0.02, -0.12, 0.16, 0.55, 0xffe27a], [-0.05, 0.12, 0.15, 0.5, 0xffe27a]].forEach(([x, z, r, h, c]) => {
      const f = add(new T.ConeGeometry(r, h, 8), new T.MeshBasicMaterial({ color: c, transparent: true, opacity: 0.85, depthWrite: false }), x, 0.25 + h / 2, z, FG); f.userData = { h, x, z, ph: Math.random() * 6 }; FIRE.flames.push(f); });
    for (let k = 0; k < 14; k++) { const sp = add(new T.SphereGeometry(0.025, 4, 3), new T.MeshBasicMaterial({ color: 0xffc060, transparent: true }), 0, 0.5, 0, FG); sp.userData.ph = Math.random(); FIRE.sparks.push(sp); }
    FIRE.light = new T.PointLight(0xff9a4a, 0.8, 9); FIRE.light.position.set(0, 1.1, 0); FG.add(FIRE.light);
    /* 캠핑의자: 접이식 다리 + 천 좌석·등받이 + 팔걸이 + 컵홀더 */
    [[-0.85, 1.55, 0x2f6b46], [0.85, 1.55, 0xb04a5a]].forEach(([x, z, c]) => { const ch = new T.Group(); ch.position.set(x, 0, z); ch.rotation.y = x * -0.25; FG.add(ch); const MT = M(0x2a2a2e), CL = M(c);
      [[-0.28, 1], [0.28, -1]].forEach(([xx, s]) => [[-0.25, 0.5], [0.25, -0.5]].forEach(([zz, r]) => { const lg = box(0.035, 0.6, 0.035, MT, xx, 0.3, zz * 0.9, ch); lg.rotation.x = r; }));
      const seat = box(0.6, 0.04, 0.48, CL, 0, 0.45, 0, ch); seat.rotation.x = -0.08; const back = box(0.6, 0.55, 0.04, CL, 0, 0.75, 0.27, ch); back.rotation.x = 0.18;
      [-0.32, 0.32].forEach(xx => { box(0.06, 0.03, 0.5, MT, xx, 0.62, 0.02, ch); box(0.04, 0.18, 0.04, MT, xx, 0.53, -0.22, ch); });
      add(new T.CylinderGeometry(0.05, 0.045, 0.09, 10), M(0xfff6e8), 0.33, 0.68, -0.18, ch); }); }
  /* 불은 꺼진 채로 시작 — 파이어스틱 미니게임으로 붙이면 1시간 동안 탐 */
  function setFire(on) { FIRE.lit = on; if (on) FIRE.litAt = performance.now(); FIRE.flames.forEach(f => { f.visible = on; }); FIRE.sparks.forEach(p => { p.visible = on; }); FIRE.light.intensity = on ? 1 : 0; FIRE.coal.material.emissiveIntensity = on ? 1.4 : 0; }
  setFire(false);
  /* 바닷가 해안도로 맵 (beach.js) — 집에서 x 로 600 떨어진 곳 */
  const BEACH = window.buildBeach ? window.buildBeach({ T, sc, add, box, rbox, M, FM, Mc, FMc, flat, canTex, BRASS, CHROME, TRIM, potPlant }) : null;
  const onBeachX = z => !!BEACH && BEACH.isOn(z);   /* 바닷가는 대문 앞(남쪽): z 로 판단 */
  /* 정원 장식: 새 물그릇 + 외바퀴 손수레 꽃 + 돌무더기 + 둥근 관목 + 잔디 포기 */
  { const SB = M(0xd9d2c4);
    { const bb = new T.Group(); bb.position.set(-6.4, 0, 9.4); sc.add(bb); add(new T.CylinderGeometry(0.32, 0.4, 0.1, 16), SB, 0, 0.05, 0, bb); add(new T.CylinderGeometry(0.12, 0.18, 0.8, 12), SB, 0, 0.5, 0, bb);
      add(new T.SphereGeometry(0.55, 22, 10, 0, Math.PI * 2, Math.PI / 2, Math.PI / 2), SB, 0, 1.12, 0, bb).material.side = T.DoubleSide; flat(add(new T.CircleGeometry(0.5, 22), new T.MeshStandardMaterial({ color: 0x8fd3ff, roughness: 0.1, metalness: 0.2, transparent: true, opacity: 0.85 }), 0, 1.05, 0, bb));
      add(new T.TorusGeometry(0.54, 0.04, 8, 26), SB, 0, 1.12, 0, bb).rotation.x = Math.PI / 2;
      const bd3 = new T.Group(); bd3.position.set(0.45, 1.16, 0.1); bd3.rotation.y = -1.2; bb.add(bd3); add(new T.SphereGeometry(0.08, 10, 8), M(0x5a8fd0), 0, 0.06, 0, bd3).scale.set(1.3, 1, 1); add(new T.SphereGeometry(0.055, 10, 8), M(0x5a8fd0), 0.09, 0.13, 0, bd3); add(new T.SphereGeometry(0.04, 8, 6), M(0xffd0a0), 0.05, 0.05, 0, bd3);
      add(new T.ConeGeometry(0.018, 0.06, 6), M(0xffa23a), 0.16, 0.13, 0, bd3).rotation.z = -Math.PI / 2; add(new T.SphereGeometry(0.012, 6, 4), M(0x111111), 0.11, 0.15, 0.04, bd3); }
    [[-14.2, 1.2], [14.8, -3.8], [-3.4, 15.2]].forEach(([x, z], j) => { [[0, 0, 0.42], [0.45, 0.15, 0.3], [-0.35, 0.2, 0.26], [0.1, -0.35, 0.22]].forEach(([dx, dz, r], k) => { const rk = add(new T.DodecahedronGeometry(r, 0), FMc([0x9d938a, 0xa89c8a, 0x8a8278][(j + k) % 3]), x + dx, r * 0.55, z + dz); rk.scale.y = 0.7; rk.rotation.y = k; });
      for (let k = 0; k < 4; k++) add(FLOWER, Mc([0xffffff, 0xffd36b][k % 2]), x - 0.5 + k * 0.33, 0.12, z + 0.45 - (k % 2) * 0.1); });
    const bush = (x, z, r) => { [[0, 0, 1], [0.55, 0.1, 0.75], [-0.5, 0.05, 0.8], [0.1, 0.45, 0.7]].forEach(([dx, dz, k], i) => { const b = add(new T.IcosahedronGeometry(r * k, 1), FMc(i % 2 ? 0x4f8f55 : 0x3f7f4a), x + dx * r, r * k * 0.75, z + dz * r); b.scale.y = 0.85; }); };
    [[-11.0, -14.5, 0.6], [-11.0, -10.0, 0.55], [11.0, -12.5, 0.6], [11.0, -7.8, 0.5], [-6.5, -16.9, 0.55], [0.5, -16.9, 0.6], [6.5, -16.9, 0.55], [-16.6, 15.4, 0.7], [16.6, 15.4, 0.7]].forEach(([x, z, r]) => bush(x, z, r));
    { const tp = []; let rr = 11; const R = () => ((rr = (rr * 9301 + 49297) % 233280) / 233280); while (tp.length < 260) { const x = -17 + R() * 34, z = -18 + R() * 34; if (x > -10.6 && x < 10.6 && z > -16.6 && z < -1.6) continue; if (Math.abs(x) < 1.3 && z > -2) continue; if (x > 11.3 && z > -1.2 && z < 9.8) continue; tp.push([x, z, R()]); }
      const tf = new T.InstancedMesh(new T.ConeGeometry(0.06, 0.18, 4), FMc(0x6aa55a), tp.length), d3 = new T.Object3D(); tp.forEach(([x, z, v], i) => { d3.position.set(x, 0.08, z); d3.rotation.set((v - 0.5) * 0.5, v * 6, (v - 0.5) * 0.4); d3.scale.set(0.8 + v * 0.6, 0.6 + v * 0.6, 0.8 + v * 0.6); d3.updateMatrix(); tf.setMatrixAt(i, d3.matrix); }); sc.add(tf); }
    [[4.6, 13.2, 1.2]].forEach(([cx, cz, rr2]) => { for (let k = 0; k < 10; k++) { const a = k / 10 * Math.PI * 2 + 0.3; add(FLOWER, Mc([0xff6f8a, 0xffffff, 0xffd36b][k % 3]), cx + Math.cos(a) * (rr2 + 0.35), 0.1, cz + Math.sin(a) * (rr2 + 0.35)).scale.setScalar(1.4); } }); }
  /* 큰 크리스마스 트리 */
  const XT = new T.Vector3(9, 0, 3.5);
  const xt = new T.Group(); xt.position.copy(XT); OUTL.add(xt);
  add(new T.CylinderGeometry(0.35, 0.45, 1.2, 8), M(0x6b4a33), 0, 0.6, 0, xt);
  { const m1 = FM(0x1f5a35), m2 = FM(0x2a6a40); [[2.7, 2.0, 1.85, m1], [2.3, 1.9, 2.95, m2], [1.9, 1.8, 3.95, m1], [1.45, 1.6, 4.9, m2], [0.95, 1.5, 5.8, m1], [0.5, 1.1, 6.6, m2]].forEach(([rr, h, y, m]) => add(new T.ConeGeometry(rr, h, 12), m, 0, y, 0, xt).rotation.y = y * 0.7); }
  { const pts3 = []; for (let k = 0; k <= 120; k++) { const u = k / 120, y = 1.2 + u * 5.6, r = 2.55 * (1 - (y - 0.9) / 6.6) + 0.08, a = u * Math.PI * 2 * 4.5; pts3.push(new T.Vector3(Math.cos(a) * r, y, Math.sin(a) * r)); }
    add(new T.TubeGeometry(new T.CatmullRomCurve3(pts3), 240, 0.045, 6), new T.MeshStandardMaterial({ color: 0xe8c04a, metalness: 0.6, roughness: 0.3, emissive: 0x4a3a10, emissiveIntensity: 0.4 }), 0, 0, 0, xt); }
  flat(add(new T.CircleGeometry(2.3, 32), M(0xb02a3a), 0, 0.03, 0, xt)); flat(add(new T.RingGeometry(2.15, 2.3, 32), M(0xffffff), 0, 0.035, 0, xt));
  const orn = [];
  for (let i = 0; i < 46; i++) { const y = 1.3 + Math.random() * 5.2, rr = 2.5 * (1 - (y - 1) / 6.4) + 0.05, a = Math.random() * Math.PI * 2;
    const m = add(new T.SphereGeometry(0.13, 10, 8), new T.MeshStandardMaterial({ color: BC[i % 5], emissive: BC[i % 5], emissiveIntensity: 0.6, roughness: 0.3, metalness: 0.4 }), Math.cos(a) * rr, y, Math.sin(a) * rr, xt); orn.push(m); }
  star(0, 7.25, -0.1, 0.55, xt);
  const xtL = new T.PointLight(0xffd08a, 0.35, 10); xtL.position.set(0, 4, 2); xt.add(xtL); OUTL.remove(xt);   /* 큰 트리는 치움 (자리에 거대 고양이) */
  [[1.6, 0.9, 0xc0283a, 0xffd36b], [-1.5, 1.2, 0x2f6fb5, 0xffffff], [0.4, 1.9, 0x3a8a4a, 0xc0283a], [-0.6, -1.9, 0xffd36b, 0xc0283a]].forEach(([x, z, c, rb]) => { const s = 0.5 + Math.random() * 0.3;
    rbox(s, s, s, 0.03, M(c), x, s / 2, z, xt).rotation.y = x; const rbm = M(rb); box(s + 0.02, s + 0.02, 0.08, rbm, x, s / 2, z, xt).rotation.y = x; box(0.08, s + 0.02, s + 0.02, rbm, x, s / 2, z, xt).rotation.y = x;
    [-1, 1].forEach(sd => { const lp = add(new T.TorusGeometry(0.09, 0.03, 6, 12), rbm, x + sd * 0.08, s + 0.07, z, xt); lp.rotation.set(0, x + Math.PI / 2, sd * 0.5); }); });

  /* 우리 나무 (보고 싶을 때 물 주기) */
  const LT = new T.Vector3(4.6, 0, 13.2);
  const lt = new T.Group(); lt.position.copy(LT); sc.add(lt);
  const potG = new T.Group(); potG.visible = false; lt.add(potG);   /* 화분은 없앰 (나무를 땅에 바로 심음) */
  add(new T.CylinderGeometry(0.7, 0.55, 0.7, 14), M(0xb5653c), 0, 0.35, 0, potG);
  add(new T.CylinderGeometry(0.66, 0.66, 0.05, 14), M(0x4a3426), 0, 0.68, 0, potG);
  add(new T.TorusGeometry(0.7, 0.06, 8, 28), M(0xc0703f), 0, 0.7, 0, potG).rotation.x = Math.PI / 2; add(new T.CylinderGeometry(0.64, 0.6, 0.12, 28, 1, true), M(0xf3e6c8), 0, 0.38, 0, potG).material.side = T.DoubleSide;
  add(new T.CylinderGeometry(0.72, 0.68, 0.07, 28), M(0xa85a34), 0, 0.035, 0, potG); for (let k = 0; k < 8; k++) { const a = k / 8 * Math.PI * 2; add(new T.SphereGeometry(0.035, 8, 6), M(0xd8344a), Math.cos(a) * 0.645, 0.38, Math.sin(a) * 0.645, potG); }
  const ltTree = new T.Group(); ltTree.position.y = 0; lt.add(ltTree); const LEAFM = new T.MeshStandardMaterial({ color: 0x57a05a, roughness: 0.9, flatShading: true, transparent: true, opacity: 1 });
  const TRUNKM = new T.MeshStandardMaterial({ color: 0x6b4a33, roughness: 0.85, transparent: true, opacity: 1 }), HEARTM = new T.MeshStandardMaterial({ color: 0xff4f72, emissive: 0xd8344a, emissiveIntensity: 0.35, roughness: 0.28, metalness: 0.05, transparent: true, opacity: 1 });
  add(new T.CylinderGeometry(0.08, 0.12, 1.2, 6), TRUNKM, 0, 0.6, 0, ltTree);
  const ltLeaves = [[0, 1.45, 0, 0.6], [0.35, 1.2, 0.1, 0.42], [-0.32, 1.25, -0.05, 0.45], [0.05, 1.8, 0.1, 0.4]].map(([x, y, z, s]) => add(new T.IcosahedronGeometry(s, 1), LEAFM, x, y, z, ltTree));
  /* 하트나무 그네: 나무가 클수록 높은 가지에 매달림 (바다 쪽 = 남쪽 +z 로 흔들림) */
  { const RM = new T.MeshStandardMaterial({ color: 0xe9dcc0, roughness: 0.9 }), SEATM = new T.MeshStandardMaterial({ color: 0xa8743e, roughness: 0.7 });
    const g = new T.Group(); sc.add(g); const rp = [-0.32, 0.32].map(x => { const m = add(new T.CylinderGeometry(0.025, 0.025, 1, 6), RM, x, -0.5, 0, g); return m; });
    const seat = box(0.86, 0.07, 0.36, SEATM, 0, -1, 0, g); const br = add(new T.CylinderGeometry(0.09, 0.13, 1, 8), TRUNKM, 0, 0, 0); br.rotation.z = Math.PI / 2;
    NEWY.sw = { g, rp, seat, br, Lr: 2, piv: new T.Vector3(), ok: false }; }
  const hearts = [];
  const heartShape = new T.Shape(); heartShape.moveTo(0, -0.5); heartShape.bezierCurveTo(-0.9, 0.1, -0.5, 0.8, 0, 0.35); heartShape.bezierCurveTo(0.5, 0.8, 0.9, 0.1, 0, -0.5);
  /* 통통한 3D 하트 (두께 + 둥근 모서리), 가운데 정렬 */
  const heartGeo = new T.ExtrudeGeometry(heartShape, { depth: 0.22, bevelEnabled: true, bevelThickness: 0.2, bevelSize: 0.16, bevelSegments: 8, curveSegments: 20 }); heartGeo.center();
  /* 특별 선물 상자 (마당 가운데): 도경을 위한 황금하트 100개 — 열면 사라짐 */
  const GIFTB = { g: new T.Group(), on: false, hearts: [] };
  { const g = GIFTB.g; g.position.set(0, 0, 5.2); g.visible = false; sc.add(g);
    const RED = new T.MeshStandardMaterial({ color: 0xc9455f, roughness: 0.55 }), GOLD = new T.MeshStandardMaterial({ color: 0xf2c14e, emissive: 0x6a4a08, metalness: 0.5, roughness: 0.3 });
    box(1.1, 0.85, 1.1, RED, 0, 0.425, 0, g); box(1.2, 0.2, 1.2, RED, 0, 0.95, 0, g);
    box(0.18, 0.87, 1.12, GOLD, 0, 0.435, 0, g); box(1.12, 0.87, 0.18, GOLD, 0, 0.435, 0, g); box(0.2, 0.22, 1.22, GOLD, 0, 0.95, 0, g); box(1.22, 0.22, 0.2, GOLD, 0, 0.95, 0, g);
    [-1, 1].forEach(sd => { const lp = add(new T.TorusGeometry(0.2, 0.06, 10, 24), GOLD, sd * 0.2, 1.2, 0, g); lp.rotation.set(0, 0, sd * 0.5); lp.scale.set(1, 0.7, 1); });
    add(new T.SphereGeometry(0.09, 14, 10), GOLD, 0, 1.12, 0, g);
    const HG = new T.MeshStandardMaterial({ color: 0xffcf3a, emissive: 0xb07a10, emissiveIntensity: 0.9, metalness: 0.4, roughness: 0.25 });
    const big = add(heartGeo, HG, 0, 2.0, 0, g); big.scale.setScalar(0.55); GIFTB.big = big;
    for (let i = 0; i < 8; i++) { const h = add(heartGeo, HG, 0, 1.6, 0, g); h.scale.setScalar(0.16); GIFTB.hearts.push(h); }
    plate('도경에게 💛 100', 0, 0.45, 0.62, 0, g);
    const gl = new T.PointLight(0xffd36b, 0.9, 5); gl.position.set(0, 1.8, 0); g.add(gl); }
  function giftTick(t) { if (!GIFTB.on) return; GIFTB.big.rotation.y = t * 1.6; GIFTB.big.position.y = 2.0 + Math.sin(t * 2.2) * 0.12;
    GIFTB.hearts.forEach((h, i) => { const a = t * 0.9 + i * Math.PI / 4; h.position.set(Math.cos(a) * 0.95, 1.35 + Math.sin(t * 2 + i) * 0.25, Math.sin(a) * 0.95); h.rotation.y = -a; }); }
  const heartShine = new T.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0.55 });
  const signG = new T.Group(); lt.add(signG);
  box(0.06, 0.9, 0.06, WOOD, 1.1, 0.45, 0.6, signG);
  const sign = box(0.9, 0.45, 0.05, M(0x8a5a3c), 1.1, 1.0, 0.62, signG);
  { const c = document.createElement('canvas'); c.width = 256; c.height = 128; const g = c.getContext('2d'); g.fillStyle = '#fff6e4'; g.fillRect(0, 0, 256, 128); g.strokeStyle = '#a8734a'; g.lineWidth = 8; g.strokeRect(4, 4, 248, 120); g.fillStyle = '#4f8f55'; g.font = 'bold 40px "Gowun Dodum", sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('우리 나무', 128, 52); g.fillStyle = '#d8344a'; g.font = '30px sans-serif'; g.fillText('♥ 물 주세요 ♥', 128, 96);
    add(new T.PlaneGeometry(0.84, 0.4), new T.MeshBasicMaterial({ map: new T.CanvasTexture(c) }), 1.1, 1.0, 0.65, signG); }
  const can = new T.Group(); can.position.set(-0.9, 0, 0.6); lt.add(can);
  add(new T.CylinderGeometry(0.22, 0.25, 0.4, 12), M(0x6fa8c9), 0, 0.2, 0, can);
  add(new T.CylinderGeometry(0.03, 0.05, 0.45, 6), M(0x6fa8c9), 0.25, 0.35, 0, can).rotation.z = -0.9;
  add(new T.CylinderGeometry(0.07, 0.04, 0.06, 10), M(0x5a8fb0), 0.43, 0.5, 0, can).rotation.z = -0.9; add(new T.TorusGeometry(0.16, 0.025, 6, 14, Math.PI), M(0x5a8fb0), -0.02, 0.42, 0, can); add(new T.CylinderGeometry(0.225, 0.225, 0.03, 12), M(0x5a8fb0), 0, 0.41, 0, can);
  const drops = [];
  for (let i = 0; i < 14; i++) { const d = add(new T.SphereGeometry(0.04, 6, 4), new T.MeshBasicMaterial({ color: 0x8fd3ff, transparent: true, opacity: 0.85 }), 0, -9, 0, lt); d.visible = false; drops.push(d); }
  let treeCount = 0, waterT = -9, potK = 1, potH = 1, LTC = null, LTZ = null;
  function swingLayout(s) { const W = NEWY.sw; if (!W) return; const hy = Math.min(5.8, 0.78 * s - 0.05), tr = 0.12 * s; W.ok = hy >= 2.1;
    [W.g, W.br].forEach(m => m.visible = W.ok); const zf = () => { try { return ZONES.find(z2 => z2.k === 'swing'); } catch (e) { return null; } }; if (!W.ok) { const z = zf(); if (z) z.hidden = true; return; }
    W.piv.set(LT.x + tr + 1.15, hy, LT.z); W.Lr = hy - 0.62; W.g.position.copy(W.piv);
    W.rp.forEach(m => { m.scale.y = W.Lr; m.position.y = -W.Lr / 2; }); W.seat.position.y = -W.Lr;
    const bl = tr + 1.5; W.br.scale.set(1 + s * 0.05, bl, 1 + s * 0.05); W.br.position.set(LT.x + bl / 2, hy + 0.08, LT.z);
    const z = zf(); if (z) { z.x = W.piv.x; z.z = W.piv.z - 1.1; z.hidden = false; } }
  function setTree(n) { treeCount = n | 0; const s = 0.75 + Math.min(6.75, treeCount * 0.03); ltTree.scale.setScalar(s); swingLayout(s);
    ltTree.position.y = 0; const tr = 0.12 * s; if (LTC) LTC[2] = Math.max(0.5, tr + 0.25); if (LTZ) LTZ.z = LT.z + 1.2 + Math.max(0, tr - 0.4); potK = 1 + Math.max(0, tr - 0.4) / 0.72; signG.position.x = 0.72 * (potK - 1); can.position.x = -0.9 - 0.72 * (potK - 1);   /* 줄기가 굵어지면 팻말·물뿌리개를 바깥으로 */   /* 화분 없이 땅에 바로 심음: 부딪힘은 줄기 굵기만큼 */
    /* 하트: 물 3번마다 1개, 최대 75개 (물 225번). 잎 둘레에 골고루 매달림 */
    while (hearts.length < Math.min(75, Math.floor(treeCount / 3))) { const h = add(heartGeo, HEARTM, 0, 0, 0, ltTree);
      const k = hearts.length, a = k * 2.39996, yy = 0.85 - (k % 25) / 25 * 1.5, rr = Math.sqrt(Math.max(0, 1 - yy * yy)), R = 0.62 + Math.floor(k / 25) * 0.07;
      h.position.set(Math.cos(a) * rr * R, 1.45 + yy * R * 0.85, Math.sin(a) * rr * R); h.scale.setScalar(k < 12 ? 0.15 : 0.11);
      h.lookAt(h.position.x * 3, h.position.y, h.position.z * 3); h.rotateZ((Math.sin(k * 7.1)) * 0.35);   /* 바깥을 보며 살짝씩 기울어짐 */
      const sh = add(new T.SphereGeometry(0.16, 8, 6), heartShine, -0.32, 0.22, 0.32, h); sh.scale.set(1, 0.6, 0.35);   /* 반짝 하이라이트 */
      h.userData.ph = k * 0.7; hearts.push(h); }
    while (hearts.length > Math.min(75, Math.floor(treeCount / 3))) { const h = hearts.pop(); ltTree.remove(h); } }
  setTree(0);
  /* 익은 하트: 오늘 딸 수 있는 하트는 금빛으로 반짝 (사람마다 다르게, 날마다 다시 익음) */
  const GOLDM = new T.MeshStandardMaterial({ color: 0xffc93a, emissive: 0xffa800, emissiveIntensity: 0.55, roughness: 0.22, metalness: 0.35, transparent: true, opacity: 1 });
  let ripeIdx = [];
  function setRipe(list) { ripeIdx = (list || []).filter(i => i < hearts.length); const anyG = ripeIdx.length > 0; hearts.forEach(h => { h.material = anyG ? GOLDM : HEARTM; }); }   /* 황금하트가 열리면 나무의 하트 전체가 금색 */
  const flyH = [];
  function harvestFx() { const t0 = performance.now() / 1000; ripeIdx.forEach((i, n) => { const h = hearts[i]; if (!h) return; const wp = new T.Vector3(); h.getWorldPosition(wp);
      const f = add(heartGeo, GOLDM, wp.x, wp.y, wp.z); f.scale.setScalar(0.35); f.userData = { from: wp.clone(), t0: t0 + n * 0.08 }; flyH.push(f); }); setRipe([]); }

  /* 강아지 집 */
  const DH = new T.Vector3(-11.3, 0, 9.6), BOWL = new T.Vector3(), EATAT = new T.Vector3(); let food = null;
  { const dh = new T.Group(); dh.position.copy(DH); dh.rotation.y = 0.35; dh.scale.setScalar(1.2); sc.add(dh);
    const PLK = new T.MeshStandardMaterial({ map: (() => { const c = document.createElement('canvas'); c.width = c.height = 128; const g = c.getContext('2d'); for (let r = 0; r < 8; r++) { g.fillStyle = ['#c0503a', '#b54a36', '#c9583f', '#b84d38'][r & 3]; g.fillRect(0, r * 16, 128, 16); g.fillStyle = 'rgba(60,20,10,.4)'; g.fillRect(0, r * 16 + 14, 128, 2); g.fillRect((r * 47) % 128, r * 16, 2, 16); } return new T.CanvasTexture(c); })(), roughness: 0.9 });
    box(1.7, 1.1, 1.6, PLK, 0, 0.55, 0, dh); box(1.8, 0.1, 1.7, M(0x8a5a3c), 0, 0.05, 0, dh); [[-0.86, 0.81], [0.86, 0.81], [-0.86, -0.81], [0.86, -0.81]].forEach(([x, z]) => box(0.08, 1.1, 0.08, M(0xf7f3ea), x, 0.55, z, dh));
    [[-1, 0.62], [1, -0.62]].forEach(([sd, r]) => { box(1.15, 0.1, 1.9, ROOFM, sd * 0.45, 1.33, 0, dh).rotation.z = r; }); box(0.12, 0.1, 1.95, M(0x6e3a30), 0, 1.66, 0, dh);
    const tri = new T.Shape(); tri.moveTo(-0.85, 0); tri.lineTo(0.85, 0); tri.lineTo(0, 0.62); tri.lineTo(-0.85, 0);
    [0.8, -0.85].forEach(z => add(new T.ShapeGeometry(tri), M(0xc0503a), 0, 1.1, z, dh).material.side = T.DoubleSide);
    add(new T.CircleGeometry(0.38, 20, 0, Math.PI), M(0x1a1210), 0, 0.42, 0.81, dh); box(0.76, 0.42, 0.01, M(0x1a1210), 0, 0.21, 0.81, dh);
    { const c = document.createElement('canvas'); c.width = 192; c.height = 64; const g = c.getContext('2d'); g.fillStyle = '#fff6e4'; g.fillRect(0, 0, 192, 64); g.fillStyle = '#6e4a30'; g.font = 'bold 30px "Gowun Dodum", sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('크리스피 집', 96, 34);
      add(new T.PlaneGeometry(0.7, 0.23), new T.MeshBasicMaterial({ map: new T.CanvasTexture(c) }), 0, 1.0, 0.82, dh); }
    add(new T.TorusGeometry(0.4, 0.06, 6, 16), M(0x2f6b3a), 0, 1.0, 0.85, dh).scale.set(1.25, 0.5, 1);
    add(new T.CylinderGeometry(0.22, 0.18, 0.1, 14), M(0x5aa9ff), 0.6, 0.05, 1.25, dh);
    food = add(new T.SphereGeometry(0.17, 12, 6, 0, Math.PI * 2, 0, Math.PI / 2), M(0x9a5a2c), 0.6, 0.08, 1.25, dh); food.scale.set(1, 0.5, 1); food.visible = false;
    dh.updateMatrixWorld(true); BOWL.copy(dh.localToWorld(new T.Vector3(0.6, 0, 1.25))); EATAT.copy(dh.localToWorld(new T.Vector3(0.6, 0, 1.25 + 0.75)));
    { const bn = new T.Group(); bn.position.set(-0.6, 0.05, 1.2); bn.rotation.y = 0.4; dh.add(bn); add(new T.CylinderGeometry(0.035, 0.035, 0.3, 8), M(0xf6efe0), 0, 0, 0, bn).rotation.z = Math.PI / 2; [-1, 1].forEach(sd => [-1, 1].forEach(sz => add(new T.SphereGeometry(0.045, 8, 6), M(0xf6efe0), sd * 0.16, 0, sz * 0.035, bn))); }
    rbox(1.1, 0.03, 0.7, 0.015, M(0x5aa9d8), 0, 0.015, 1.25, dh); add(new T.SphereGeometry(0.1, 12, 10), M(0xff5a6a), 0.95, 0.1, 0.9, dh); }

  /* 거대 고양이 모형 (회색 브리티시 숏헤어, 엎드린 자세) + 둘레의 작은 크리스마스 트리들 */
  const CAT = new T.Vector3(12.6, 0, 4.4);
  let catM = null;
  /* 기념샷: 고양이 얼굴 옆 자리에 서고, 정면에서 찍음 */
  const CATDIR = new T.Vector3(Math.sin(-0.35), 0, Math.cos(-0.35)), CATSIDE = new T.Vector3(Math.cos(-0.35), 0, -Math.sin(-0.35));
  const CATSPOT = CAT.clone().addScaledVector(CATDIR, 3.4).addScaledVector(CATSIDE, 1.5);
  /* 기념샷 카메라: 캐릭터가 서 있는 자리 그대로, 고양이 얼굴 반대편에서 둘이 같이 나오게 */
  function catCam() { const hd = CAT.clone().addScaledVector(CATDIR, 1.4).setY(0), p = new T.Vector3(meA.pos.x, 0, meA.pos.z), d = p.clone().sub(hd).setY(0);
    if (d.lengthSq() < 0.01) d.copy(CATDIR); const dist = d.length(); d.normalize();
    const camP = hd.clone().addScaledVector(d, dist + 4.6).setY(2.2), look = hd.clone().lerp(p, 0.5).setY(1.5); return { cam: camP, look }; }
  const CATCAM = CAT.clone().addScaledVector(CATDIR, 12.0).addScaledVector(CATSIDE, 1.7).setY(2.3), CATLOOK = CAT.clone().addScaledVector(CATDIR, 3.2).addScaledVector(CATSIDE, 1.6).setY(2.0);
  { const cg = new T.Group(); cg.position.copy(CAT); cg.rotation.y = -0.35; OUTL.add(cg);
    /* 고양이 만들기는 조금 무거워서 화면이 뜬 뒤에 만듦 */
    /* 거대 고양이는 치움 (2027 새해: 그 자리에 붉은 양) */
    NEWY.sheepParent = cg;
    /* 바닥 레드 카펫 */
    flat(add(new T.CircleGeometry(1.95, 48), M(0xb8303a), 0, 0.03, 0.55, cg)).scale.set(1, 1.22, 1);
    flat(add(new T.RingGeometry(1.86, 1.95, 48), M(0xf2d38a), 0, 0.035, 0.55, cg)).scale.set(1, 1.22, 1);
  }
  const catBulbs = [];
  /* ───── 2027 정미년(붉은 양의 해) 새해 꾸미기 ───── */
  const txtTex = (w, h, draw) => { const c = document.createElement('canvas'); c.width = w; c.height = h; const g = c.getContext('2d'); draw(g, w, h); const tx = new T.CanvasTexture(c); tx.anisotropy = 4; return tx; };
  /* 붉은 양 조형물 (거대 고양이 자리) — 캐릭터 인형 스타일:
     털은 공을 붙이지 않고 '하나의 매끈한 구름 덩어리'(구면을 부드럽게 부풀림), 툰 셰이딩 + 외곽선,
     얼굴은 털 후드 안에 쏙 들어간 크림색 얼굴에 2D 그림(점눈·볼터치·ω입). */
  { const sg = new T.Group(); sg.scale.setScalar(1.4); sg.position.set(0, 0, 0.2); NEWY.sheepParent.add(sg); NEWY.sheep = sg;
    const grad = new T.DataTexture(new Uint8Array([150, 205, 255]), 3, 1, T.LuminanceFormat); grad.minFilter = grad.magFilter = T.NearestFilter; grad.generateMipmaps = false; grad.needsUpdate = true;
    const TOON = (c, e) => new T.MeshToonMaterial({ color: c, gradientMap: grad, emissive: e || 0x000000 });
    const WOOL = TOON(0xe5505a, 0x2a0608), FACE = TOON(0xfff3e6, 0x1a1410), HOOF = TOON(0x4e302b), HORN = TOON(0xf6d27e, 0x2a1e04), PINKI = TOON(0xffb8c0), GOLD = TOON(0xf4c040, 0x3a2600);
    const LINE = new T.MeshBasicMaterial({ color: 0x5a1a20, side: T.BackSide });
    const outline = (m, k) => { const o = new T.Mesh(m.geometry, LINE); o.scale.setScalar(k || 1.03); m.add(o); return m; };
    /* 구름 털 지오메트리: 구면 위 고르게 흩은 방향마다 둥근 봉긋함 → 한 덩어리, 틈 그늘 없음 */
    const woolGeo = (N, amp) => { const g = new T.SphereGeometry(1, 72, 54), P = g.attributes.position, dirs = [], v = new T.Vector3();
      for (let k = 0; k < N; k++) { const y = 1 - (k + 0.5) / N * 2, r = Math.sqrt(1 - y * y), a = k * 2.39996; dirs.push(new T.Vector3(Math.cos(a) * r, y, Math.sin(a) * r)); }
      const pw = Math.log(0.5) / Math.log(Math.cos(Math.acos(1 - 2 / N) * 0.9));
      for (let k = 0; k < P.count; k++) { v.fromBufferAttribute(P, k).normalize(); let m = 0; for (const d of dirs) m = Math.max(m, Math.pow(Math.max(0, v.dot(d)), pw)); v.multiplyScalar(1 + amp * (m * m * (3 - 2 * m))); P.setXYZ(k, v.x, v.y, v.z); }
      g.computeVertexNormals(); const N2 = g.attributes.normal, map = new Map();   /* 이음매 노멀 합치기 */
      for (let k = 0; k < P.count; k++) { const key = P.getX(k).toFixed(3) + ',' + P.getY(k).toFixed(3) + ',' + P.getZ(k).toFixed(3); const a = map.get(key) || [0, 0, 0]; a[0] += N2.getX(k); a[1] += N2.getY(k); a[2] += N2.getZ(k); map.set(key, a); }
      for (let k = 0; k < P.count; k++) { const a = map.get(P.getX(k).toFixed(3) + ',' + P.getY(k).toFixed(3) + ',' + P.getZ(k).toFixed(3)), l = Math.hypot(a[0], a[1], a[2]) || 1; N2.setXYZ(k, a[0] / l, a[1] / l, a[2] / l); }
      return g; };
    const BODYG = woolGeo(30, 0.13), HOODG = woolGeo(16, 0.15);
    /* 몸통 */
    const body = outline(new T.Mesh(BODYG, WOOL)); body.position.set(0, 0.92, 0); body.scale.set(0.8, 0.6, 0.94); sg.add(body);
    const tail = outline(new T.Mesh(HOODG, WOOL)); tail.position.set(0, 1.12, -0.95); tail.scale.setScalar(0.17); sg.add(tail);
    /* 짧고 통통한 다리 (몸 밑으로 조금만) */
    [[-0.38, -0.45], [0.38, -0.45], [-0.38, 0.45], [0.38, 0.45]].forEach(([x, z]) => { add(new T.CylinderGeometry(0.12, 0.12, 0.34, 20), HOOF, x, 0.22, z, sg); const ft = add(new T.SphereGeometry(0.12, 20, 14), HOOF, x, 0.08, z, sg); ft.scale.set(1, 0.7, 1); });
    /* 머리: 털 후드 + 그 앞에 쏙 들어간 얼굴 */
    const hd = new T.Group(); hd.position.set(0, 1.42, 0.66); sg.add(hd); NEWY.head = hd;
    const hood = outline(new T.Mesh(HOODG, WOOL)); hood.scale.set(0.5, 0.48, 0.44); hood.position.set(0, 0.1, -0.07); hd.add(hood);
    const bang = outline(new T.Mesh(HOODG, WOOL)); bang.scale.set(0.37, 0.17, 0.25); bang.position.set(0, 0.2, 0.2); bang.rotation.x = -0.35; hd.add(bang);   /* 이마를 덮는 앞머리 털 (민머리처럼 안 보이게) */
    const face = outline(add(new T.SphereGeometry(1, 40, 30), FACE, 0, -0.1, 0.22, hd), 1.035); face.scale.set(0.39, 0.33, 0.29);
    /* 얼굴 그림 (투명 데칼, 얼굴 앞면에 착) */
    const ftx = txtTex(512, 512, (g, w, h) => { g.clearRect(0, 0, w, h); const ex = 150, ey = 250;
      [-1, 1].forEach(sd => { const x = w / 2 + sd * ex; g.fillStyle = '#2a1a16'; g.beginPath(); g.ellipse(x, ey, 26, 34, 0, 0, 7); g.fill();
        g.fillStyle = '#fff'; g.beginPath(); g.arc(x + 9, ey - 12, 10, 0, 7); g.fill(); g.beginPath(); g.arc(x - 8, ey + 10, 4.5, 0, 7); g.fill();
        g.fillStyle = 'rgba(255,130,150,0.55)'; g.beginPath(); g.ellipse(x + sd * 32, ey + 62, 40, 22, 0, 0, 7); g.fill(); });
      g.fillStyle = '#f08a98'; g.beginPath(); g.ellipse(w / 2, 318, 20, 13, 0, 0, 7); g.fill();
      g.strokeStyle = '#5a3028'; g.lineWidth = 8; g.lineCap = 'round'; g.beginPath(); g.arc(w / 2 - 17, 336, 17, 0.15 * Math.PI, 0.95 * Math.PI); g.stroke(); g.beginPath(); g.arc(w / 2 + 17, 336, 17, 0.05 * Math.PI, 0.85 * Math.PI); g.stroke(); });
    const dec = new T.Mesh(new T.SphereGeometry(1.012, 40, 30, Math.PI / 2 - 0.95, 1.9, Math.PI / 2 - 0.95, 1.9), new T.MeshBasicMaterial({ map: ftx, transparent: true, depthWrite: false }));
    dec.position.copy(face.position); dec.scale.copy(face.scale); dec.renderOrder = 2; hd.add(dec);
    /* 옆으로 살짝 처진 귀 */
    [-1, 1].forEach(sd => { const eg = new T.Group(); eg.position.set(sd * 0.38, -0.02, 0.14); eg.rotation.z = sd * -0.35; hd.add(eg);
      const e1 = outline(add(new T.SphereGeometry(1, 24, 16), FACE, sd * 0.1, 0, 0, eg), 1.06); e1.scale.set(0.15, 0.065, 0.09);
      const e2 = add(new T.SphereGeometry(1, 20, 14), PINKI, sd * 0.11, 0, 0.03, eg); e2.scale.set(0.1, 0.04, 0.06);
      /* 작게 동그랗게 말린 뿔 (후드 옆 위쪽, 눈과 멀리) */
      const hn = outline(add(new T.TorusGeometry(0.085, 0.04, 12, 28, Math.PI * 1.6), HORN, sd * 0.43, 0.27, 0.02, hd), 1.06); hn.rotation.set(0, sd * Math.PI / 2, sd > 0 ? -0.6 : Math.PI + 0.6); });
    /* 가슴 앞 작은 금방울 + 빨간 끈 */
    const bell = outline(add(new T.SphereGeometry(0.085, 24, 18), GOLD, 0, 1.0, 1.06, sg), 1.08); add(new T.CylinderGeometry(0.012, 0.012, 0.06, 8), HOOF, 0, 1.09, 1.05, sg);
    sg.traverse(o => { if (o.isMesh && o.material !== LINE && o !== dec) o.castShadow = true; });
    const pq = add(new T.PlaneGeometry(1.6, 0.5), new T.MeshBasicMaterial({ map: txtTex(512, 160, (g, w, h) => { g.fillStyle = '#7a1a22'; g.fillRect(0, 0, w, h); g.strokeStyle = '#f2c14e'; g.lineWidth = 8; g.strokeRect(6, 6, w - 12, h - 12);
      g.fillStyle = '#f7d77a'; g.textAlign = 'center'; g.font = 'bold 56px sans-serif'; g.fillText('2027 정미년', w / 2, 72); g.font = 'bold 40px sans-serif'; g.fillText('붉은 양의 해 🐑', w / 2, 128); }) }), 0, 0.42, 1.95, NEWY.sheepParent);
    box(1.7, 0.08, 0.06, M(0x5a3c28), 0, 0.15, 1.92, NEWY.sheepParent); }
  /* 새해 현수막 + 청사초롱 (현관 앞 길 위) */
  { const ZB = 1.3, PW = M(0x6b4a33); [-3.6, 3.6].forEach(x => { box(0.16, 3.4, 0.16, PW, x, 1.7, ZB); add(new T.SphereGeometry(0.12, 10, 8), M(0xf2c14e), x, 3.48, ZB); });
    add(new T.PlaneGeometry(5.6, 0.62), new T.MeshBasicMaterial({ side: T.DoubleSide, map: txtTex(1400, 155, (g, w, h) => { g.fillStyle = '#f6eedd'; g.fillRect(0, 0, w, h);   /* 한지 + 먹글씨 + 붉은 낙관 */
      for (let k = 0; k < 900; k++) { g.fillStyle = `rgba(150,120,80,${Math.random() * 0.06})`; g.fillRect(Math.random() * w, Math.random() * h, 1 + Math.random() * 3, 1); }
      g.fillStyle = '#2f4a6a'; g.fillRect(0, 0, w, 9); g.fillRect(0, h - 9, w, 9); g.fillStyle = '#b8343c'; g.fillRect(0, 9, w, 4); g.fillRect(0, h - 13, w, 4);
      g.fillStyle = '#2a2420'; g.font = '600 74px "Nanum Myeongjo", "Noto Serif KR", "AppleMyungjo", serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('새해 복 많이 받으세요', w / 2 - 40, h / 2 + 3);
      g.fillStyle = '#b8343c'; g.fillRect(w - 190, 42, 72, 72); g.fillStyle = '#f6eedd'; g.font = 'bold 30px serif'; g.fillText('정미', w - 154, 64); g.fillText('2027', w - 154, 96); }) }), 0, 3.0, ZB);
    const LR = new T.MeshStandardMaterial({ color: 0xd8344a, emissive: 0x6a0e18, emissiveIntensity: 0.6, roughness: 0.5 }), LB = new T.MeshStandardMaterial({ color: 0x2f5fb0, emissive: 0x0c1e44, emissiveIntensity: 0.6, roughness: 0.5 });
    NEWY.lanterns = [];
    [-2.8, -1.7, -0.6, 0.6, 1.7, 2.8].forEach((x, i) => { const lg = new T.Group(); lg.position.set(x, 2.58, ZB + 0.05); sc.add(lg); NEWY.lanterns.push(lg);   /* 청사초롱: 위는 붉게, 아래는 푸르게 */
      add(new T.CylinderGeometry(0.16, 0.16, 0.22, 10), LR, 0, 0.0, 0, lg); add(new T.CylinderGeometry(0.16, 0.13, 0.14, 10), LB, 0, -0.18, 0, lg); add(new T.CylinderGeometry(0.14, 0.16, 0.08, 10), LB, 0, 0.15, 0, lg);
      add(new T.CylinderGeometry(0.01, 0.01, 0.2, 4), M(0x222222), 0, 0.29, 0, lg); add(new T.CylinderGeometry(0.03, 0.05, 0.14, 6), M(0xf2c14e), 0, -0.32, 0, lg); }); }
  /* 현관 옆 복조리 한 쌍 — 대나무로 엮은 국자 모양 두 개를 엇갈려 붉은 실로 묶어 걸기 */
  { const [dx, dy, dz] = NEWY.door;
    const wv = txtTex(128, 128, (g, w, h) => { g.fillStyle = '#c9a25a'; g.fillRect(0, 0, w, h); for (let y = 0; y < h; y += 8) for (let x = 0; x < w; x += 16) { g.fillStyle = (x / 16 + y / 8) % 2 ? '#dcb870' : '#a8823e'; g.fillRect(x + ((y / 8) % 2) * 8, y, 12, 6); } });
    const BAM = new T.MeshStandardMaterial({ map: wv, roughness: 0.85, side: T.DoubleSide }), RIM = M(0x9a7234), RED = M(0xc0283a);
    const jg = new T.Group(); jg.position.set(dx + 0.95, dy - 0.1, dz + 0.05); G.g1f.add(jg);
    [-1, 1].forEach(sd => { const one = new T.Group(); one.rotation.z = sd * 0.32; one.position.x = sd * 0.06; jg.add(one);
      const sc5 = add(new T.SphereGeometry(0.15, 20, 14, 0, Math.PI * 2, 0, Math.PI * 0.62), BAM, 0, -0.22, 0.03, one); sc5.scale.set(0.95, 1.35, 0.45); sc5.rotation.x = Math.PI;   /* 바가지 몸 */
      add(new T.TorusGeometry(0.115, 0.012, 6, 20), RIM, 0, -0.12, 0.03, one).scale.set(1, 0.42, 1);
      add(new T.CylinderGeometry(0.012, 0.016, 0.36, 6), RIM, 0, 0.1, 0.03, one); });   /* 손잡이 */
    add(new T.TorusGeometry(0.04, 0.013, 6, 14), RED, 0, 0.12, 0.07, jg); add(new T.CylinderGeometry(0.006, 0.006, 0.2, 4), RED, 0, 0.32, 0.05, jg);
    [-1, 1].forEach(sd => { const tl = add(new T.CylinderGeometry(0.009, 0.004, 0.2, 4), RED, sd * 0.04, 0.02, 0.08, jg); tl.rotation.z = sd * 0.35; }); }
  /* 장독대 (마당 오른쪽 앞 구석) — 돌단 위 옹기 항아리들 */
  { const jg = new T.Group(); jg.position.set(13.6, 0, 13.4); jg.rotation.y = 0.75; sc.add(jg);
    const ON = new T.MeshStandardMaterial({ color: 0x5a3626, roughness: 0.35, metalness: 0.05 }), ONL = new T.MeshStandardMaterial({ color: 0x6e4430, roughness: 0.4 }), ST = M(0xb9b2a4);
    box(2.3, 0.22, 1.5, ST, 0, 0.11, 0, jg); box(2.1, 0.06, 1.3, M(0xcfc8b8), 0, 0.25, 0, jg);
    const jar = (x, z, r, h) => { const pts = []; for (let k = 0; k <= 16; k++) { const u = k / 16; pts.push(new T.Vector2(r * (0.55 + 0.45 * Math.sin(Math.PI * (0.15 + u * 0.75))) * (u > 0.92 ? 0.85 : 1), u * h)); }
      add(new T.LatheGeometry(pts, 28), (x + z) % 2 ? ON : ONL, x, 0.28, z, jg); add(new T.CylinderGeometry(r * 0.62, r * 0.66, 0.05, 24), ONL, x, 0.28 + h + 0.02, z, jg);
      add(new T.SphereGeometry(r * 0.2, 12, 8), ONL, x, 0.28 + h + 0.07, z, jg).scale.y = 0.6;
      add(new T.TorusGeometry(r * 0.78, 0.012, 6, 28), M(0x8a6040), x, 0.28 + h * 0.62, z, jg).rotation.x = Math.PI / 2; };
    jar(-0.6, -0.25, 0.42, 0.95); jar(0.25, -0.3, 0.36, 0.8); jar(0.75, 0.25, 0.28, 0.6); jar(-0.15, 0.35, 0.25, 0.5);
   }
  /* 널뛰기 (윷놀이판 자리) — 짚단 위 긴 널판. 양 끝에 둘이 서면 실제로 뛸 수 있음 */
  { const ng = new T.Group(); ng.position.set(-5.0, 0, 11.8); ng.rotation.y = 0.35; ng.scale.setScalar(1.3);   /* 가로등(-1.6, 11)에서 비켜 놓음 */ sc.add(ng);
    const STR = new T.MeshStandardMaterial({ color: 0xd8b86a, roughness: 1 }); const sb = add(new T.CylinderGeometry(0.28, 0.28, 0.9, 16), STR, 0, 0.28, 0, ng); sb.rotation.x = Math.PI / 2;
    [-0.3, 0, 0.3].forEach(z => add(new T.TorusGeometry(0.285, 0.02, 6, 20), M(0xa07a3a), 0, 0.28, z, ng));
    const piv = new T.Group(); piv.position.set(0, 0.6, 0); ng.add(piv);
    box(3.4, 0.07, 0.42, M(0x8a5e36), 0, 0, 0, piv); [-1.5, 1.5].forEach(x => box(0.36, 0.03, 0.44, M(0x6e4628), x, 0.045, 0, piv));
    piv.rotation.z = 0.13; ng.updateMatrixWorld(true);
    NEWY.neol = { g: ng, piv, half: 1.0 }; }
  NEWY.kites = [];
  function newyTick(t) { NEWY.kites.forEach((k, i) => { k.g.position.set(k.x + Math.sin(t * 0.5 + i) * 0.6, k.y + Math.sin(t * 0.8 + i * 2) * 0.35, k.z); k.g.rotation.z = Math.sin(t * 0.9 + i) * 0.18; });
    (NEWY.lanterns || []).forEach((l, i) => { l.rotation.z = Math.sin(t * 1.3 + i) * 0.06; }); if (NEWY.head) NEWY.head.rotation.y = Math.sin(t * 0.6) * 0.25; }

  /* 게시판 */
  const BOARD = new T.Vector3(-9.5, 0, 4.5);
  const bd = new T.Group(); bd.position.copy(BOARD); bd.rotation.y = 0.35; sc.add(bd);
  [-2.3, 2.3].forEach(x => box(0.22, 3.6, 0.22, WOOD, x, 1.8, 0, bd));
  box(4.9, 2.9, 0.16, M(0x7a5237), 0, 2.15, 0, bd);
  const panel = add(new T.PlaneGeometry(4.5, 2.5), new T.MeshStandardMaterial({ map: (() => { const c = document.createElement('canvas'); c.width = 256; c.height = 144; const g = c.getContext('2d'); g.fillStyle = '#c49a6c'; g.fillRect(0, 0, 256, 144); let r = 5; const R = () => ((r = (r * 9301 + 49297) % 233280) / 233280); for (let k = 0; k < 1600; k++) { g.fillStyle = R() < 0.5 ? 'rgba(120,80,40,.35)' : 'rgba(240,210,170,.35)'; g.fillRect(R() * 256, R() * 144, 1.5, 1.5); } return new T.CanvasTexture(c); })(), roughness: 1 }), 0, 2.15, 0.09, bd);
  { const rs = new T.Shape(); rs.moveTo(-2.8, 0); rs.lineTo(0, 0.7); rs.lineTo(2.8, 0); rs.lineTo(-2.8, 0);
    add(new T.ExtrudeGeometry(rs, { depth: 0.8, bevelEnabled: false }), DARK, 0, 3.6, -0.4, bd);
    box(5.8, 0.12, 0.9, M(0xf4f6f8), 0, 3.66, 0, bd); }
  for (let i = 0; i < 10; i++) add(bulbGeo, bulbMats[i % 5], -2.4 + i * 0.53, 3.55, 0.45, bd);
  const pinsG = new T.Group(); pinsG.position.set(0, 2.15, 0.1); bd.add(pinsG);
  let pins = [];
  const texCache = {};
  function noteTex(text) {
    const c = document.createElement('canvas'); c.width = c.height = 256; const g = c.getContext('2d');
    g.fillStyle = '#fff6d2'; g.fillRect(0, 0, 256, 256); g.fillStyle = '#3a2f28'; g.font = '26px "Gowun Dodum", sans-serif';
    let line = '', y = 44; const lines = [];
    for (const ch of String(text || '')) { if (ch === '\n' || g.measureText(line + ch).width > 220) { lines.push(line); line = ch === '\n' ? '' : ch; } else line += ch; }
    lines.push(line); lines.slice(0, 7).forEach((l, i) => g.fillText(i === 6 && lines.length > 7 ? l.slice(0, -1) + '…' : l, 18, y + i * 32));
    return new T.CanvasTexture(c);
  }
  function photoTex(id) {
    if (texCache[id]) return texCache[id];
    const c = document.createElement('canvas'); c.width = c.height = 4; const cx = c.getContext('2d'); cx.fillStyle = '#eee6da'; cx.fillRect(0, 0, 4, 4);
    const t = new T.Texture(c); t.needsUpdate = true;
    Promise.resolve(o.photo ? o.photo(id) : null).then(url => { if (!url) return; const im = new Image(); im.onload = () => {
      const a = im.width / im.height; t.image = im;
      if (a > 1) { t.repeat.set(1 / a, 1); t.offset.set((1 - 1 / a) / 2, 0); } else { t.repeat.set(1, a); t.offset.set(0, (1 - a) / 2); }
      t.needsUpdate = true; }; im.src = url; }).catch(() => {});
    return (texCache[id] = t);
  }
  /* '새 게시물'·'새 일기'·'새 댓글' 알림 표지: 게시판·일기장 위에 둥실 */
  const tagTexC = {};
  function tagTex(text) { if (tagTexC[text]) return tagTexC[text]; return tagTexC[text] = canTex(320, 112, (g, w, h) => {
    g.fillStyle = '#e2475a'; g.beginPath(); g.moveTo(40, 8); g.lineTo(280, 8); g.quadraticCurveTo(312, 8, 312, 40); g.lineTo(312, 64); g.quadraticCurveTo(312, 88, 280, 88); g.lineTo(178, 88); g.lineTo(160, 106); g.lineTo(142, 88); g.lineTo(40, 88); g.quadraticCurveTo(8, 88, 8, 64); g.lineTo(8, 40); g.quadraticCurveTo(8, 8, 40, 8); g.fill();
    g.strokeStyle = '#ffffff'; g.lineWidth = 5; g.stroke(); g.fillStyle = '#ffffff'; g.font = 'bold 46px "Gowun Dodum", sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(text, 160, 50); }); }
  function makeTags(grp, x, y, z, sc0) { const T2 = []; ['a', 'b'].forEach(() => { const sp = new T.Sprite(new T.SpriteMaterial({ map: tagTex('새 댓글'), transparent: true, depthTest: false })); sp.scale.set(1.6 * sc0, 0.56 * sc0, 1); sp.visible = false; sp.renderOrder = 10; grp.add(sp); T2.push(sp); });
    return { set(texts) { T2.forEach((sp, i) => { const tx = texts[i]; sp.visible = !!tx; if (tx) { sp.material.map = tagTex(tx); sp.material.needsUpdate = true; } }); const n = texts.length; T2.forEach((sp, i) => { sp.userData.base = [x, y + (n - 1 - i) * 0.64 * sc0, z]; }); },
      tick(t) { T2.forEach((sp, i) => { if (!sp.visible) return; const b = sp.userData.base; sp.position.set(b[0], b[1] + Math.sin(t * 2.4 + i * 1.3) * 0.08 * sc0, b[2]); }); } }; }
  const boardTags = makeTags(sc, BOARD.x + 0.25, 4.85, BOARD.z + 0.6, 1.0);
  const diaryTags = makeTags(G.i2, -9.1, F[1] + 1.75, -13.15, 0.55);
  function board(list) {
    boardTags.set([list.some(d => d.newp) && '새 게시물', list.some(d => d.newc > 0) && '새 댓글'].filter(Boolean));
    pinsG.children.slice().forEach(c => pinsG.remove(c)); pins = []; bubbles.length = 0;
    list.slice(0, 8).forEach((d, i) => {
      const x = -1.62 + (i % 4) * 1.08, y = 0.6 - Math.floor(i / 4) * 1.18, tilt = ((i * 37) % 9 - 4) * 0.02;
      const card = new T.Group(); card.position.set(x, y, 0); card.rotation.z = tilt; pinsG.add(card);
      if (d.photo) add(new T.PlaneGeometry(0.96, 1.04), new T.MeshBasicMaterial({ color: 0xffffff }), 0, -0.03, 0.005, card);
      const m = add(new T.PlaneGeometry(0.86, 0.86), new T.MeshBasicMaterial({ map: d.photo ? photoTex(d.photo) : noteTex(d.text) }), 0, 0, 0.01, card);
      m.userData.post = d.id; pins.push(m);
      add(new T.SphereGeometry(d.newc || d.newp ? 0.065 : 0.045, 8, 6), d.newc || d.newp ? M(0xff2a3c, 0xff2a3c, 0.6) : M([0xe2475a, 0x3f7fd0, 0xf0b43c][i % 3]), 0, 0.44, 0.04, card);
      if (d.newc || d.newp) { const b = add(new T.PlaneGeometry(0.62, 0.5), new T.MeshBasicMaterial({ map: bubbleTex(d.newp ? 'NEW' : d.newc), transparent: true, depthWrite: false }), 0.3, 0.78, 0.08, card); b.userData.y0 = 0.78; b.userData.ph = i; bubbles.push(b); }
    });
  }
  const bubbles = [], bubbleTexC = {};
  function bubbleTex(n) { if (n !== 'NEW') n = Math.min(9, n); if (bubbleTexC[n]) return bubbleTexC[n]; return bubbleTexC[n] = canTex(128, 104, (g, w, h) => {
    g.fillStyle = '#ffffff'; g.strokeStyle = '#e2475a'; g.lineWidth = 6; g.beginPath(); g.moveTo(22, 6); g.lineTo(106, 6); g.quadraticCurveTo(122, 6, 122, 22); g.lineTo(122, 62); g.quadraticCurveTo(122, 78, 106, 78); g.lineTo(52, 78); g.lineTo(30, 98); g.lineTo(34, 78); g.lineTo(22, 78); g.quadraticCurveTo(6, 78, 6, 62); g.lineTo(6, 22); g.quadraticCurveTo(6, 6, 22, 6); g.fill(); g.stroke();
    g.fillStyle = '#e2475a'; g.font = n === 'NEW' ? 'bold 36px sans-serif' : 'bold 40px sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(n === 'NEW' ? 'NEW' : '💬' + n, 64, 44); }); }
  /* 서재 일기장: 새 댓글이 있으면 반짝이 + 꽂힌 쪽지 */
  const diaryFx = new T.Group(); diaryFx.position.set(-9.1, F[1] + 0.9, -13.15); diaryFx.visible = false; G.i2.add(diaryFx);
  { const nt = add(new T.PlaneGeometry(0.12, 0.16), new T.MeshBasicMaterial({ color: 0xffd36b, side: T.DoubleSide }), 0.04, 0.03, -0.12, diaryFx); nt.rotation.set(-0.3, 0.4, 0.2);
    for (let k = 0; k < 7; k++) { const sp = add(new T.OctahedronGeometry(0.055, 0), new T.MeshBasicMaterial({ color: k % 2 ? 0xffe27a : 0xff9fb8, transparent: true }), 0, 0, 0, diaryFx); sp.userData.k = k; } }
  /* 다락 망원경: 새 소원이 있으면 별 반짝이 + NEW 말풍선 */
  const wishFx = new T.Group(); wishFx.position.set(2.1, F[2] + 1.25, -12.3); wishFx.visible = false; G.iA.add(wishFx);
  { const bb = add(new T.PlaneGeometry(0.7, 0.56), new T.MeshBasicMaterial({ map: bubbleTex('NEW'), transparent: true, depthWrite: false, side: T.DoubleSide }), 0, 0.75, 0, wishFx); bb.userData.y0 = 0.75; wishFx.userData.bb = bb;
    const ss = new T.Shape(); for (let k = 0; k < 10; k++) { const a = k / 10 * Math.PI * 2 - Math.PI / 2, r = k % 2 ? 0.035 : 0.08; k ? ss.lineTo(Math.cos(a) * r, Math.sin(a) * r) : ss.moveTo(Math.cos(a) * r, Math.sin(a) * r); }
    const sg = new T.ShapeGeometry(ss); for (let k = 0; k < 9; k++) { const st = add(sg, new T.MeshBasicMaterial({ color: k % 3 ? 0xffe27a : 0xbfe6ff, transparent: true, side: T.DoubleSide, depthWrite: false }), 0, 0, 0, wishFx); st.userData.k = k; } }
  function marks(o) { diaryFx.visible = !!(o && o.diary); diaryTags.set([o && o.dpost && '새 일기', o && o.dcmt && '새 댓글'].filter(Boolean)); wishFx.visible = !!(o && o.wish); }

  /* 눈 */
  const SN = 700, snowGeo = new T.BufferGeometry(), sp = new Float32Array(SN * 3);
  for (let i = 0; i < SN; i++) { sp[i * 3] = (Math.random() - 0.5) * 60; sp[i * 3 + 1] = Math.random() * 22; sp[i * 3 + 2] = (Math.random() - 0.5) * 60; }
  snowGeo.setAttribute('position', new T.BufferAttribute(sp, 3));
  const snow = new T.Points(snowGeo, new T.PointsMaterial({ color: 0xffffff, size: 0.12, transparent: true, opacity: 0.9 })); sc.add(snow);
  const SNOWING = false; // 눈 내리기 끔 (true로 바꾸면 다시 내림)
  /* 비: 내 주변 44×44칸에 빗줄기 */
  const RN = 1600, rainGeo = new T.BufferGeometry(), rp = new Float32Array(RN * 6), rv = new Float32Array(RN);
  for (let i = 0; i < RN; i++) { const x = (Math.random() - 0.5) * 44, y = Math.random() * 26, z = (Math.random() - 0.5) * 44; rp.set([x, y, z, x + 0.04, y + 0.55, z + 0.02], i * 6); rv[i] = 17 + Math.random() * 7; }
  rainGeo.setAttribute('position', new T.BufferAttribute(rp, 3));
  const rainMat = new T.LineBasicMaterial({ color: 0xb8c8dc, transparent: true, opacity: 0, depthWrite: false }), rain = new T.LineSegments(rainGeo, rainMat); rain.frustumCulled = false; rain.visible = false; sc.add(rain);
  function rainTick(dt, inHouse) { RAIN.lv += (RAIN.want - RAIN.lv) * Math.min(1, dt * 0.35); if (RAIN.lv < 0.005 && RAIN.want === 0) RAIN.lv = 0;
    const t = performance.now() / 1000; if (Math.abs(RAIN.lv - (RAIN.skyLv || 0)) > 0.03 && t - RAIN.skyT > 1.5) { RAIN.skyT = t; RAIN.skyLv = RAIN.lv; applySky(SKY.k || skyAt()); }
    rain.visible = RAIN.lv > 0.02 && !inHouse; if (!rain.visible) return; rainMat.opacity = 0.62 * Math.min(1, RAIN.lv * 1.3);
    const n = Math.floor(RN * Math.min(1, 0.35 + RAIN.lv * 0.65)); rainGeo.setDrawRange(0, n * 2);
    for (let i = 0; i < n; i++) { const o = i * 6; let y = rp[o + 1] - rv[i] * dt; if (y < -0.5) { y += 26; rp[o] = (Math.random() - 0.5) * 44; rp[o + 2] = (Math.random() - 0.5) * 44; rp[o + 3] = rp[o] + 0.04; rp[o + 5] = rp[o + 2] + 0.02; } rp[o + 1] = y; rp[o + 4] = y + 0.55; }
    rainGeo.attributes.position.needsUpdate = true; rain.position.set(meA.pos.x, 0, meA.pos.z); }


  /* ───── 강아지 ───── */
  const dog = { g: new T.Group(), pos: new T.Vector3(6, 0, 9), tgt: new T.Vector3(6, 0, 9), rot: 0, mode: 'wander', wait: 1, follow: null, t: 0, walk: 0, jump: 0 };
  sc.add(dog.g);
  { const D = dog.g, OR = M(0xd98a3d), WH = M(0xfaf3e8), BK = M(0x221a16);
    const body = add(new T.SphereGeometry(0.42, 16, 12), OR, 0, 0.62, 0, D); body.scale.set(0.75, 0.75, 1.25);
    add(new T.SphereGeometry(0.3, 12, 10), WH, 0, 0.5, 0.15, D).scale.set(0.9, 0.7, 1.2);
    dog.head = new T.Group(); dog.head.position.set(0, 0.98, 0.48); D.add(dog.head);
    add(new T.SphereGeometry(0.3, 16, 12), OR, 0, 0, 0, dog.head);
    add(new T.SphereGeometry(0.17, 12, 10), WH, 0, -0.08, 0.22, dog.head).scale.set(1, 0.8, 1.1);
    add(new T.SphereGeometry(0.05, 8, 6), BK, 0, -0.03, 0.4, dog.head);
    [-1, 1].forEach(s => { add(new T.SphereGeometry(0.04, 8, 6), BK, s * 0.12, 0.06, 0.26, dog.head); const e = add(new T.ConeGeometry(0.1, 0.22, 6), OR, s * 0.17, 0.27, -0.02, dog.head); e.rotation.z = -s * 0.3; });
    add(new T.BoxGeometry(0.5, 0.06, 0.06), M(0xc0283a), 0, 0.78, 0.4, D).rotation.x = 0.4;
    dog.legs = [[-0.17, 0.3], [0.17, 0.3], [-0.17, -0.3], [0.17, -0.3]].map(([x, z]) => { const lg = new T.Group(); lg.position.set(x, 0.42, z); D.add(lg); add(new T.CylinderGeometry(0.07, 0.06, 0.42, 8), OR, 0, -0.21, 0, lg); add(new T.SphereGeometry(0.07, 8, 6), WH, 0, -0.42, 0.02, lg); return lg; });
    dog.tail = new T.Group(); dog.tail.position.set(0, 0.85, -0.5); D.add(dog.tail);
    add(new T.TorusGeometry(0.14, 0.06, 8, 14, Math.PI * 1.5), OR, 0, 0.12, 0, dog.tail).rotation.y = Math.PI / 2;
    dog.hit = add(new T.SphereGeometry(0.75, 8, 6), new T.MeshBasicMaterial({ visible: false }), 0, 0.6, 0, D);
  }
  const yardPoint = () => { if (Math.random() < 0.25) return new T.Vector3(DH.x + 1.0, 0, DH.z + 1.6); for (let k = 0; k < 20; k++) { const p = new T.Vector3((Math.random() - 0.5) * 30, 0, -3 + Math.random() * 18); if (!blockedAt(p, 0, 0.8)) return p; } return new T.Vector3(0, 0, 8); };

  /* ───── 이동 가능 구역과 충돌 ───── */
  const BOUND = [[-16.6, 16.6, -18.6, 15.9], [-9.55, 9.55, -15.55, -6.45], [-2.65, 2.65, -15.35, -11.85]];
  const wallBoxes = [[-10, 10, -16, -15.7], [-10, -9.7, -16, -6], [9.7, 10, -16, -6], [-10, -1.05, -6.3, -6], [1.05, 10, -6.3, -6]];
  const OBS = [
    [...wallBoxes, ...OBSI[0],
      [-4.2, 3.0, -15.8, -14.75], [-3.6, 0.6, -13.25, -10.8], [5.1, 9.7, -11.0, -9.55],
      [-6.7, -5.7, -10.05, -7.15], [-8.1, -7.2, -9.3, -7.9], [-9.7, -9.1, -9.85, -7.35], [-9.5, -8.7, -7.0, -6.3],
      [-9.7, -8.3, -15.65, -12.95], [-7.9, -7.3, -15.7, -14.7], [-6.9, -5.6, -15.7, -15.1], [-5.6, -5.45, -13.1, -12.1],
      [7.25, 9.7, -15.75, -12.65], [6.25, 7.15, -15.7, -14.9], [3.25, 4.55, -15.75, -15.15], [-6.05, -5.85, -14.8, -14.4], [-5.95, -5.55, -10.6, -10.2],
      [-12.1, -6.9, 3.3, 5.6], [-12.4, -10.2, 8.5, 10.7], [11.45, 14.15, 0.05, 1.0], [14.25, 16.95, 7.8, 8.75],
      [-6.85, -5.95, 8.95, 9.85], [12.5, 13.9, 12.9, 14.3], [-14.75, -13.65, 0.75, 1.65], [14.25, 15.35, -4.25, -3.35], [-3.95, -2.85, 14.75, 15.65], [-9.15, -2.85, -1.8, -1.0], [2.85, 9.15, -1.8, -1.0], [-1.95, -1.55, 16.3, 16.7], [1.55, 1.95, 16.3, 16.7], [2.45, 2.8, 15.4, 15.8], [-1.75, -1.45, 10.85, 11.15], [1.45, 1.75, 6.35, 6.65], [-1.75, -1.45, 2.05, 2.35], [-6.15, -4.25, 13.45, 14.15], [-2.35, -1.65, -2.95, -2.25], [1.65, 2.35, -2.95, -2.25], [-1.65, -1.25, -6, -4.75], [1.25, 1.65, -6, -4.75], [9.35, 10.05, -6, -4.75]],
    [...OBSI[1], [4.85, 9.7, -11.0, -9.55], [-2.1, -1.1, -15.7, -14.5],
      [-1.0, 1.1, -15.9, -14.85], [-0.5, 0.6, -14.7, -14.2], [3.45, 4.15, -10.75, -9.95],
      [-8.2, -2.8, -10.9, -10.2], [-6.3, -4.7, -9.1, -8.7],
      [-8.3, -6.9, -15.7, -15.2], [-5.1, -3.7, -15.7, -15.2], [-4.75, -3.65, -12.75, -11.65], [-9.45, -9.15, -14.85, -14.55],
      [-9.75, -8.65, -14.05, -11.55], [-8.6, -7.9, -13.15, -12.45], [-3.1, -2.6, -12.5, -11.2],
      [2.6, 9.7, -15.7, -14.9], [5.25, 7.25, -13.55, -12.45], [2.55, 2.75, -12.45, -11.55], [2.95, 3.45, -6.95, -6.45],
      [-9.35, -8.65, -10.05, -9.35], [-3.7, -3.1, -7.5, -6.9], [-3.6, -3.1, -13.25, -12.75], [9.0, 9.6, -6.9, -6.3]],
    [[0.2, 2.2, -15.6, -14.75], [1.85, 2.4, -12.6, -12.0], [-2.25, -0.95, -15.6, -14.55], [-0.55, 0.15, -15.15, -14.65], [-2.35, -1.45, -12.85, -11.95], [-2.8, -2.3, -14.85, -13.55]]
  ];
  const CIRC = [[[CAT.x, CAT.z, 1.45], [LT.x, LT.z, 0.9], [13.6, 13.4, 1.2], [-15, 13, 0.6], [-14, -12, 0.6]], [], []];
  CIRC[0].push([-15.6, 7.5, 0.25], [15.6, 7.5, 0.25], [-10, 13.6, 1.0]);
  OBS[0].push([SHOP.x - 1.45, SHOP.x + 1.45, SHOP.z - 0.35, SHOP.z + 0.75]);   /* 하트 교환소 */   /* 줄전구 기둥, 화로 */
  /* 옥상: 난간 안쪽 + 다락방·열린 문·오른쪽 상자·화분, 왼쪽 앞의 비스듬한 큰 상자(22° 돌아가 있음) */
  const ROOF_B = [-9.65, 9.65, -15.65, -6.35], ROOF_O = [[-3.15, 3.15, -15.85, -11.35], [3.15, 4.1, -13.8, -13.64], [2.57, 10.1, -8.63, -4.5], [-8.1, -6.9, -15.23, -14.77], [7.9, 9.1, -15.23, -14.77], [-2.2, -1.0, -7.23, -6.77], [1.0, 2.2, -7.23, -6.77], [-0.92, 0.92, -7.12, -6.4]];
  const TWA = 22 * Math.PI / 180, TWC = Math.cos(TWA), TWS = Math.sin(TWA);
  function tower(p, rr) { const dx = p.x + 2.6, dz = p.z + 4.8, lx = dx * TWC - dz * TWS, lz = dx * TWS + dz * TWC, ox = lx - rr, oz = -4.6 - rr - lz;   /* ox: 오른쪽 면까지, oz: 뒷면까지 (둘 다 음수면 상자 안) */
    if (ox >= 0 || oz >= 0) return; if (ox > oz) { p.x -= ox * TWC; p.z += ox * TWS; } else { p.x += oz * TWS; p.z += oz * TWC; } }
  /* 2층 바깥: 가운데 테라스(통창 문 폭 3.2로 드나듦) · 왼쪽 22° 틀어진 발코니(큰 통창 쪽 통로로 드나듦). 처리했으면 true */
  function balc1(p) {
    const cl = (v, a, b) => Math.max(a, Math.min(b, v));
    { const dx = p.x + 2.6, dz = p.z + 4.8; let lx = dx * TWC - dz * TWS, lz = dx * TWS + dz * TWC;
      if (lz > -4.6 && lz < 0.3 && lx > -5.1 && lx < 0.1 && (lz > -1.5 || (lx > -4.5 && lx < -2.3))) {
        if (lz < -1.15 && (lx < -4.4 || lx > -2.4)) { if (lz > -1.5) lz = -1.15; else lx = cl(lx, -4.4, -2.4); }
        lx = cl(lx, lz < -1.15 ? -4.4 : -4.65, lz < -1.15 ? -2.4 : -0.62); lz = Math.min(lz, -0.44);
        p.x = -2.6 + lx * TWC + lz * TWS; p.z = -4.8 - lx * TWS + lz * TWC;
        return p.z > BOUND[1][3]; } }
    if (p.x > -2.62 && p.x < 2.62) {
      if (p.z < -6.0) { if (Math.abs(p.x) > 1.6) { p.z = p.z > -6.225 ? -6.0 : BOUND[1][3]; if (p.z <= BOUND[1][3]) return false; } else { p.z = Math.min(p.z, -5.2); return true; } }
      p.x = cl(p.x, -2.3, 2.3); p.z = Math.min(p.z, -5.2); return true; }
    return false;
  }
  function resolve(p, f, rr) {
    /* 대문(가운데 폭 1.8)으로 마당 ↔ 바닷가를 걸어서 오감. 울타리 다른 곳은 막힘 */
    if (BEACH && f === 0 && p.z > 15.9) { if (Math.abs(p.x) <= 0.9) { if (p.z <= BEACH.isOnZ + 0.02) return; }
      else if (p.z <= BEACH.isOnZ + 0.05) { p.z = p.z > (15.9 + BEACH.isOnZ) / 2 ? BEACH.isOnZ + 0.06 : 15.9; if (p.z <= 15.9) return; } }
    if (onBeachX(p.z)) { BEACH.resolve(p, rr); return; }
    if (f === 1 && p.z > BOUND[1][3] && balc1(p)) return p;
    const rf = onRoof(p.x, p.z, f), b = rf ? ROOF_B : BOUND[f], ob = rf ? ROOF_O : OBS[f]; p.x = Math.max(b[0], Math.min(b[1], p.x)); p.z = Math.max(b[2], Math.min(b[3], p.z));
    for (let it = 0; it < 2; it++) {
      for (const [x0, x1, z0, z1] of ob) { const cx = Math.max(x0, Math.min(x1, p.x)), cz = Math.max(z0, Math.min(z1, p.z)); let dx = p.x - cx, dz = p.z - cz; const d = Math.hypot(dx, dz);
        if (d < rr) { if (d < 1e-4) { const l = p.x - x0, rgt = x1 - p.x, tp = p.z - z0, bt = z1 - p.z, m = Math.min(l, rgt, tp, bt); if (m === l) p.x = x0 - rr; else if (m === rgt) p.x = x1 + rr; else if (m === tp) p.z = z0 - rr; else p.z = z1 + rr; } else { p.x = cx + dx / d * rr; p.z = cz + dz / d * rr; } } }
      for (const [x, z, R] of CIRC[f]) { const dx = p.x - x, dz = p.z - z, d = Math.hypot(dx, dz), m = R + rr; if (d < m) { if (d < 1e-4) p.x = x + m; else { p.x = x + dx / d * m; p.z = z + dz / d * m; } } }
      if (rf) { tower(p, rr); p.x = Math.max(b[0], Math.min(b[1], p.x)); p.z = Math.max(b[2], Math.min(b[3], p.z)); }
    }
    return p;
  }
  const blockedAt = (p, f, rr) => { const q = p.clone(); resolve(q, f, rr); return q.distanceTo(p) > 0.01; };

  /* 버튼이 뜨는 자리 */
  const ZONES = [
    { k: 'board', f: 0, x: BOARD.x + 0.8, z: BOARD.z + 2.2, r: 3.4, label: '게시판 열기' },
    { k: 'tree', f: 0, x: LT.x, z: LT.z + 1.2, r: 2.6, label: '우리 나무 (물 주기·하트 따기)' },
    { k: 'shop', f: 0, x: 13.3, z: -15.75, r: 1.2, label: '💗 하트 교환소' },
    { k: 'desk', f: 1, x: -7.4, z: -12.8, r: 0.8, label: '책상 앞에 앉기 (일기·네모로직)' },
    { k: 'rhythm', f: 1, x: -5.5, z: -9.85, r: 0.75, label: '🎤 노래방 리듬게임 하기' },
    { k: 'sofa', f: 0, x: -6.2, z: -8.6, r: 1.5, label: '소파에 앉아 TV 보기' },
    { k: 'arm', f: 1, x: -4.2, z: -12.2, r: 1.3, label: '서재 소파에 앉기' },
    { k: 'bench', f: 0, x: -5.2, z: 13.6, r: 1.5, label: '벤치에 앉기' },
    { k: 'roofbench', f: 2, x: 0, z: -7.55, r: 1.2, label: '옥상 벤치에 앉아 마당 보기' },
    { k: 'fire', f: 0, x: -10, z: 15.6, r: 1.5, label: '🔥 불멍하기' },
    { k: 'coffee', f: 0, x: 0.8, z: -14.25, r: 0.75, label: '☕ 커피 내려 마시기' },
    { k: 'wine', f: 0, x: -2.9, z: -11.05, r: 0.7, label: '🍷 와인 한 잔 하기' },
    { k: 'menu', f: 0, x: -4.75, z: -12.95, r: 0.65, label: '메뉴판 고치기' },
    { k: 'attic', f: 2, x: 1.2, z: -14.5, r: 0.9, label: '다락 소파에 앉기' },
    { k: 'exit', f: 0, x: -0.3, z: -7.1, r: 0.7, label: '밖으로 나가기' },
    { k: 'enter', f: 0, x: 0, z: -4.6, r: 1.1, label: '집에 들어가기' },
    { k: 'up1', f: 0, x: 4.55, z: -10.3, r: 0.6, label: '2층으로 올라가기' },
    { k: 'down2', f: 1, x: 9.2, z: -8.8, r: 0.8, label: '1층으로 내려가기' },
    { k: 'up2', f: 1, x: -1.6, z: -14.0, r: 0.7, label: '다락방으로 올라가기' },
    { k: 'pic', f: 0, x: 5.6, z: -8.9, r: 0.8, label: '그림 바꾸기' },
    { k: 'bed', f: 0, x: 8.3, z: -12.0, r: 1.0, label: '침대에 눕기' },
    { k: 'scope', f: 2, x: 1.4, z: -12.5, r: 1.0, label: '망원경으로 별 보기' },
    { k: 'roofout', f: 2, x: 2.35, z: -13.3, r: 0.75, label: '🌙 지붕으로 나가기' },
    { k: 'roofin', f: 2, x: 3.85, z: -13.1, r: 0.9, label: '다락방으로 들어가기' },
    { k: 'downA', f: 2, x: -1.6, z: -14.1, r: 1.0, label: '2층으로 내려가기' },
    { k: 'bath', f: 0, x: -7.85, z: -13.7, r: 0.75, label: '욕조에 들어가기' },
    { k: 'closet', f: 1, x: 6.25, z: -14.2, r: 0.9, label: '옷 갈아입기' },
    { k: 'feed', f: 0, x: BOWL.x + 0.5, z: BOWL.z + 0.9, r: 1.3, label: '크리스피 밥 주기 🦴' },
    { k: 'swing', f: 0, x: 7, z: 12.1, r: 1.3, label: '🌳 하트나무 그네 타기' },
    { k: 'neol', f: 0, x: -5.0, z: 11.8, r: 2.1, label: '🪵 널뛰기 하러 올라가기' },
    { k: 'catshot', f: 0, x: CATSPOT.x, z: CATSPOT.z, r: 2.2, label: '붉은 양과 새해 기념샷 찍기 📸' },
    { k: 'giftbox', f: 0, x: 0, z: 6.6, r: 2.0, label: '🎁 특별 선물 열어보기', hidden: true }
  ];
  const EXTRA = { firelight: { k: 'firelight', label: '🔥 파이어스틱으로 불 붙이기' }, standup: { k: 'standup', label: '일어나기' }, dog: { k: 'dog', label: '크리스피 쓰다듬기 🐶' }, getup: { k: 'getup', label: '침대에서 일어나기' }, getout: { k: 'getout', label: '욕조에서 나오기' }, cuddle: { k: 'cuddle', label: '껴안기 ♥' }, swingrel: { k: 'swingrel', label: '🫳 탁! 놓기 (앞으로 갈 때 놓으면 바다까지!)' }, swingpump: { k: 'swingpump', label: '🦵 발 구르기! (그네가 맨 아래 지날 때 누르기)' }, neoljump: { k: 'neoljump', label: '⬇ 내려올 때 힘껏 구르기! (움직이면 내려와요)' } };

  /* ───── 태풍: 하루 두 번 마당을 휩쓸고 지나감 ───── */
  EXTRA.faint = { k: 'faint', label: '💫 기절 중… (누르면 남은 시간)' }; EXTRA.heal = { k: 'heal', label: '💊 치료해 주기' };
  const DMG_SPOTS = [[-3.5, 9.5], [2.5, 6.5], [-6.5, 2.0], [6.5, 13.8], [-14.5, 2.5], [15.5, 14.5], [-2.0, 2.5], [7.5, 8.0], [-15.5, -3.0], [15.2, -3.5]];
  const dmgObjs = DMG_SPOTS.map(([x, z], i) => { const g = new T.Group(); g.position.set(x, 0, z); g.rotation.y = i * 1.7; g.visible = false; sc.add(g); const v = i % 5;
    const BR = M(0x6b4a33), LF = [M(0x4f9a46), M(0x3f8a3a), M(0xd98a3d), M(0xc9a040)];
    if (v === 0) { const b0 = add(new T.CylinderGeometry(0.12, 0.2, 3.2, 8), BR, 0, 0.18, 0, g); b0.rotation.z = Math.PI / 2 - 0.08;   /* 부러진 큰 나뭇가지 */
      [[-0.6, 0.5, 0.6], [0.5, -0.6, 0.7], [1.1, 0.4, 0.5]].forEach(([x2, z2, l]) => { const tw = add(new T.CylinderGeometry(0.04, 0.07, l * 1.6, 6), BR, x2, 0.15, z2 * 0.6, g); tw.rotation.set(Math.PI / 2, 0, x2); });
      for (let k = 0; k < 9; k++) add(new T.IcosahedronGeometry(0.28 + Math.random() * 0.15, 0), LF[k % 2], -1.3 + k * 0.32, 0.25 + Math.random() * 0.15, (Math.random() - 0.5) * 0.9, g); }
    else if (v === 1) { const pt = add(new T.CylinderGeometry(0.34, 0.25, 0.55, 14, 1, true), M(0xc8643c, null, { side: T.DoubleSide }), 0, 0.3, 0, g); pt.rotation.z = Math.PI / 2 + 0.2;   /* 쓰러진 화분 */
      flat(add(new T.CircleGeometry(0.75, 16), M(0x5a3a26), 0.55, 0.02, 0.1, g)).scale.set(1.3, 0.8, 1);
      [[0.7, 0.3, 0xff6b8a], [1.0, -0.2, 0xffd36b], [0.4, -0.35, 0xff6b8a]].forEach(([x2, z2, c]) => { const st = add(new T.CylinderGeometry(0.02, 0.02, 0.5, 4), M(0x3f8a3a), x2, 0.05, z2, g); st.rotation.z = 1.4; add(new T.SphereGeometry(0.09, 8, 6), M(c), x2 + 0.25, 0.08, z2, g); });
      [[-0.2, 0.5], [0.3, 0.6], [0.9, 0.45]].forEach(([x2, z2]) => box(0.18, 0.05, 0.12, M(0xb8582f), x2, 0.03, z2, g).rotation.y = x2 * 3); }
    else if (v === 2) { [[0, 0, 0.3], [0.2, 0.3, -0.5], [-0.3, -0.2, 1.1], [0.4, -0.4, 2.0]].forEach(([x2, z2, r], k) => { const pl = box(1.4, 0.06, 0.16, M(0xf4efe6), x2, 0.05 + k * 0.06, z2, g); pl.rotation.y = r; });   /* 부서진 울타리 판자 */
      const po = box(0.12, 0.9, 0.12, M(0xf4efe6), -0.7, 0.1, 0.4, g); po.rotation.z = 1.2; [0, 1, 2].forEach(k => add(new T.CylinderGeometry(0.012, 0.012, 0.08, 4), M(0x8a8a90), -0.2 + k * 0.3, 0.16, 0.05, g)); }
    else if (v === 3) { for (let k = 0; k < 26; k++) { const lf = add(new T.SphereGeometry(0.12, 6, 4), LF[k % 4], (Math.random() - 0.5) * 1.6, 0.04 + Math.random() * 0.12, (Math.random() - 0.5) * 1.2, g); lf.scale.set(1, 0.3, 0.7); lf.rotation.y = Math.random() * 6; }   /* 낙엽 더미 + 넘어진 양동이 */
      const bk = add(new T.CylinderGeometry(0.26, 0.2, 0.42, 14, 1, true), M(0x4a8fd0, null, { side: T.DoubleSide }), 0.9, 0.24, 0.2, g); bk.rotation.z = Math.PI / 2; add(new T.TorusGeometry(0.2, 0.015, 4, 12, Math.PI), M(0x8a8a90), 0.9, 0.3, 0.2, g).rotation.y = Math.PI / 2;
      [[-0.5, 0.6], [0.3, -0.6]].forEach(([x2, z2]) => flat(add(new T.PlaneGeometry(0.3, 0.22), M(0xf6f2ea, null, { side: T.DoubleSide }), x2, 0.03, z2, g)).rotation.z = x2); }
    else { for (let k = 0; k < 6; k++) box(0.34, 0.16, 0.18, M(0xb8582f), (Math.random() - 0.5) * 1.4, 0.08 + (k > 3 ? 0.16 : 0), (Math.random() - 0.5) * 1.0, g).rotation.y = Math.random() * 3;   /* 쓰러진 새집 + 벽돌 */
      const bh = new T.Group(); bh.position.set(0.7, 0.25, -0.2); bh.rotation.set(0.3, 0.5, 1.2); g.add(bh); box(0.4, 0.4, 0.4, M(0xd9a86a), 0, 0, 0, bh); const rf = box(0.5, 0.06, 0.5, M(0xc0392b), 0, 0.24, 0, bh); rf.rotation.z = 0.2; add(new T.CircleGeometry(0.07, 10), M(0x2a1a10), 0, 0, 0.205, bh);
      const pole = add(new T.CylinderGeometry(0.04, 0.04, 1.3, 6), BR, -0.2, 0.06, 0.4, g); pole.rotation.z = Math.PI / 2 + 0.1; }
    /* 위에 둥실 떠 있는 망치 표시 */
    const sp = new T.Sprite(new T.SpriteMaterial({ map: canTex(96, 96, (c2) => { c2.fillStyle = 'rgba(255,255,255,.92)'; c2.beginPath(); c2.arc(48, 48, 44, 0, 7); c2.fill(); c2.strokeStyle = '#e0566e'; c2.lineWidth = 5; c2.stroke(); c2.font = '52px sans-serif'; c2.textAlign = 'center'; c2.textBaseline = 'middle'; c2.fillText('🔨', 48, 52); }), transparent: true, depthTest: false }));
    sp.scale.set(0.7, 0.7, 1); sp.position.set(0, 1.5, 0); sp.renderOrder = 9; g.add(sp); g.userData.sp = sp; return g; });
  LTC = CIRC[0].find(c => c[0] === LT.x && c[1] === LT.z); LTZ = ZONES.find(z => z.k === 'tree'); setTree(treeCount);   /* 화분 크기에 맞춰 부딪힘·버튼 범위 갱신 */
  DMG_SPOTS.forEach(([x, z], i) => ZONES.push({ k: 'fix' + i, f: 0, x, z, r: 1.7, label: '🔨 태풍에 망가진 곳 고치기', hidden: true }));
  function setDamage(list) { const on = new Set(list); dmgObjs.forEach((g, i) => { g.visible = on.has(i); }); ZONES.forEach(z => { if (z.k.startsWith('fix')) z.hidden = !on.has(+z.k.slice(3)); }); nearK = '__'; }
  /* 태풍 모양: 회오리 깔때기 + 먹구름 + 날아다니는 잔해 */
  const TY = { start: 0, dur: 36, hitCb: null, hit: false, g: new T.Group(), parts: [], layers: [] };
  TY.g.visible = false; sc.add(TY.g);
  { const swirl = canTex(256, 256, (g, w, h) => { g.clearRect(0, 0, w, h); for (let i = 0; i < 70; i++) { const y = Math.random() * h; g.strokeStyle = `rgba(${215 + Math.random() * 30},${222 + Math.random() * 25},${232 + Math.random() * 20},${0.25 + Math.random() * 0.55})`; g.lineWidth = 2 + Math.random() * 7; g.beginPath(); g.moveTo(-10, y); g.bezierCurveTo(w * 0.3, y - 26, w * 0.65, y + 26, w + 10, y - 8); g.stroke(); } });
    swirl.wrapS = swirl.wrapT = T.RepeatWrapping;
    const prof = []; for (let k = 0; k <= 24; k++) { const y = k / 24 * 13; prof.push(new T.Vector2(0.7 + Math.pow(y / 13, 1.7) * 5.2 + Math.sin(k * 0.9) * 0.08, y)); }
    [[0xb8c2d0, 0.8, 1, 2], [0x8a96a8, 0.55, 1.12, 3]].forEach(([c, op, sc2, rep]) => { const tex = swirl.clone(); tex.needsUpdate = true; tex.repeat.set(rep, 1);
      const m = new T.Mesh(new T.LatheGeometry(prof, 40), new T.MeshStandardMaterial({ color: c, map: tex, alphaMap: tex, transparent: true, opacity: op, side: T.DoubleSide, depthWrite: false, roughness: 1 })); m.scale.set(sc2, 1, sc2); TY.g.add(m); TY.layers.push(m); });
    for (let k = 0; k < 14; k++) { const a = k / 14 * Math.PI * 2, cl = add(new T.SphereGeometry(2.2 + Math.random() * 1.4, 12, 10), new T.MeshStandardMaterial({ color: 0x5f6878, roughness: 1, transparent: true, opacity: 0.92 }), Math.cos(a) * 5.5, 13.3 + Math.random() * 0.8, Math.sin(a) * 5.5, TY.g); cl.scale.y = 0.55; }
    for (let k = 0; k < 10; k++) { const d = add(new T.SphereGeometry(0.9 + Math.random() * 0.6, 10, 8), new T.MeshStandardMaterial({ color: 0xb8a07a, transparent: true, opacity: 0.45, depthWrite: false }), 0, 0.4, 0, TY.g); d.userData = { a: k / 10 * 6.28, r: 1.6 + Math.random() * 0.8, y: 0.3 + Math.random() * 0.4, s: 2 + Math.random() }; TY.parts.push(d); }
    const PM = [M(0x4f9a46), M(0xd98a3d), M(0xf4efe6), M(0x6b4a33), M(0xc9a040)];
    for (let k = 0; k < 46; k++) { const p = k % 3 ? add(new T.BoxGeometry(0.22, 0.04, 0.16), PM[k % 5], 0, 0, 0, TY.g) : add(new T.BoxGeometry(0.6, 0.06, 0.12), PM[3], 0, 0, 0, TY.g); p.userData = { a: Math.random() * 6.28, y: 0.5 + Math.random() * 11, s: 1.5 + Math.random() * 2.5 }; TY.parts.push(p); } }
  function tyPos(p) { return new T.Vector3(-34 + 68 * p, 0, 6.5 + Math.sin(p * Math.PI * 2.2) * 5); }
  function tyTick(t, dt) { const p = (Date.now() - TY.start) / (TY.dur * 1000), here = meA.floor === 0 && !onBeachX(meA.pos.z) && !insideHouse(meA.pos.x, meA.pos.z);
    const act = TY.start && p >= 0 && p <= 1; TY.g.visible = !!(act && here);
    if (window.Sound && Sound.amb) Sound.amb('wind', act && here ? Math.max(0.25, 1 - meA.pos.distanceTo(tyPos(p)) / 30) : 0);
    if (!act) { TY.hit = false; return 0; }
    const c = tyPos(p); TY.g.position.copy(c); TY.layers.forEach((m, i) => { m.rotation.y += dt * (i ? -2.2 : 3.1); m.material.map.offset.x += dt * (i ? 0.5 : 0.9); m.material.map.offset.y -= dt * 0.25; });
    TY.parts.forEach(q => { const u = q.userData; u.a += dt * u.s; const r = u.r || (0.9 + Math.pow(u.y / 13, 1.7) * 5.2 + 0.4); q.position.set(Math.cos(u.a) * r, u.y + Math.sin(t * 3 + u.a) * 0.2, Math.sin(u.a) * r); if (!u.r) { q.rotation.x += dt * 4; q.rotation.z += dt * 3; } });
    if (!here) return 0; const d = Math.hypot(meA.pos.x - c.x, meA.pos.z - c.z);
    if (d < 2.6 && !TY.hit && !meA.faint) { TY.hit = true; if (TY.hitCb) TY.hitCb(); }
    return Math.max(0, 1 - d / 14); }
  const faintSet = new Set();   /* 기절한 사람 (상대 아이디), 나는 '__me' */
  function setFaint(who, on) { if (on) faintSet.add(who); else faintSet.delete(who); const a = who === '__me' ? meA : others.get(who); if (a) applyFaint(a, !!on); }
  function applyFaint(a, on) { if (!!a.faint === on) return; a.faint = on; a.lie = false; a.sit = false; if (on && a === meA) { if (meA.seat) seat(null); meA.hasTgt = false; meA.tgt.copy(meA.pos); } }
  const dizzy = new Map();
  function dizzyTick(t) { others.forEach((a, k) => applyFaint(a, faintSet.has(k))); const all = [meA, ...others.values()]; all.forEach(a => { let g = dizzy.get(a); if (!a.faint) { if (g) g.visible = false; return; }
      if (!g) { g = new T.Group(); for (let k = 0; k < 3; k++) { const st = new T.Sprite(new T.SpriteMaterial({ map: tagTexStar(), transparent: true, depthTest: false })); st.scale.set(0.32, 0.32, 1); g.add(st); } sc.add(g); dizzy.set(a, g); }
      g.visible = a.g.visible !== false; const hx = a.pos.x - Math.sin(a.rot) * 1.3, hz = a.pos.z - Math.cos(a.rot) * 1.3; g.position.set(hx, F[a.floor] + 0.95, hz); g.children.forEach((st, k) => { const an = t * 3 + k * 2.09; st.position.set(Math.cos(an) * 0.42, Math.sin(t * 5 + k) * 0.06, Math.sin(an) * 0.42); }); }); }
  let starTex = null; function tagTexStar() { return starTex || (starTex = canTex(64, 64, g => { g.font = '50px sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('⭐', 32, 36); })); }
  const GO = { up1: [1, 9.2, -8.9, -Math.PI / 2], down2: [0, 4.5, -10.3, -Math.PI / 2], up2: [2, -0.9, -13.6, -0.6], downA: [1, -1.6, -13.95, 0], roofout: [2, 3.95, -13.1, Math.PI / 2], roofin: [2, 2.2, -13.3, -Math.PI / 2], exit: [0, 0, -4.3, 0], enter: [0, -0.3, -7.2, Math.PI] };

  /* 거실 D-day 액자 (화장실 문 옆 벽): 사귄 날 2025. 12. 19. 부터 매일 계산 */
  const ddCan = document.createElement('canvas'); ddCan.width = 512; ddCan.height = 288; const ddTex = new T.CanvasTexture(ddCan);
  { const fr = new T.Group(); fr.position.set(3.85, 2.45, -10.88); fr.scale.setScalar(0.82); G.i1.add(fr); rbox(1.72, 1.0, 0.06, 0.02, M(0xa8734a), 0, 0, 0, fr); add(new T.PlaneGeometry(1.6, 0.9), new T.MeshBasicMaterial({ map: ddTex }), 0, 0, 0.035, fr);
    for (let k = 0; k < 7; k++) add(new T.SphereGeometry(0.035, 6, 4), M([0xfff1c8, 0xff9fb8][k % 2], [0xffd48a, 0xff7090][k % 2], 0.8), -0.72 + k * 0.24, 0.6 + Math.sin(k * 0.9) * 0.03, 0.03, fr); }
  let ddLast = '', ddT = 0;
  function drawDday() { const now = new Date(), key = now.toDateString(); if (key === ddLast) return; ddLast = key;
    const start = new Date(2025, 11, 19), today = new Date(now.getFullYear(), now.getMonth(), now.getDate()), n = Math.round((today - start) / 864e5);
    let ann = new Date(today.getFullYear(), 11, 19); if (ann < today) ann = new Date(today.getFullYear() + 1, 11, 19); const left = Math.round((ann - today) / 864e5), yrs = ann.getFullYear() - 2025;
    const g = ddCan.getContext('2d'), w = 512, h = 288; const gr = g.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, '#fff6ee'); gr.addColorStop(1, '#ffe3ea'); g.fillStyle = gr; g.fillRect(0, 0, w, h);
    g.textAlign = 'center'; g.fillStyle = '#b04a5a'; g.font = 'bold 34px "Gowun Dodum", sans-serif'; g.fillText('민성 ♥ 도경', w / 2, 62);
    g.fillStyle = '#7a3b48'; g.font = 'bold 92px "Gowun Dodum", sans-serif'; g.fillText(n >= 0 ? `D+${n}` : `D${n}`, w / 2, 160); g.font = '44px sans-serif'; g.fillText('💕', w / 2 + 170, 150);
    g.fillStyle = '#8a6a5a'; g.font = '26px "Gowun Dodum", sans-serif'; g.fillText(left === 0 ? `🎉 오늘은 ${yrs}주년!` : `2025. 12. 19. 부터 · ${yrs}주년까지 D-${left}`, w / 2, 230); ddTex.needsUpdate = true; }
  drawDday();
  /* 부엌 메뉴 칠판 (부엌 왼쪽 벽) — 눌러서 고치면 둘 다에게 보임 */
  const mnCan = document.createElement('canvas'); mnCan.width = 384; mnCan.height = 320; const mnTex = new T.CanvasTexture(mnCan);
  { const fr = new T.Group(); fr.position.set(-5.37, 1.85, -12.95); fr.rotation.y = Math.PI / 2; G.i1.add(fr); box(1.3, 1.08, 0.06, M(0x8a5a3c), 0, 0, 0, fr); add(new T.PlaneGeometry(1.18, 0.96), new T.MeshBasicMaterial({ map: mnTex }), 0, 0, 0.035, fr);
    box(1.2, 0.04, 0.1, M(0x8a5a3c), 0, -0.56, 0.05, fr); [[-0.3, 0xffffff], [-0.15, 0xffb3c8], [0, 0xfff2a8]].forEach(([x, c]) => box(0.1, 0.025, 0.025, M(c), x, -0.53, 0.08, fr)); }
  function drawMenu(text) { const g = mnCan.getContext('2d'), w = 384, h = 320; g.fillStyle = '#2e3b33'; g.fillRect(0, 0, w, h); let r = 3; const R = () => ((r = (r * 9301 + 49297) % 233280) / 233280); for (let k = 0; k < 400; k++) { g.fillStyle = `rgba(255,255,255,${0.02 + R() * 0.04})`; g.fillRect(R() * w, R() * h, 3, 1); }
    g.fillStyle = '#fff6d8'; g.textAlign = 'center'; g.font = 'bold 34px "Gowun Dodum", sans-serif'; g.fillText('오늘의 메뉴', w / 2, 46); g.strokeStyle = 'rgba(255,246,216,.6)'; g.lineWidth = 2; g.beginPath(); g.moveTo(90, 60); g.lineTo(w - 90, 60); g.stroke();
    const lines = String(text || '').split('\n').map(x => x.trim()).filter(Boolean).slice(0, 6); g.textAlign = 'left'; g.font = '27px "Gowun Dodum", sans-serif';
    lines.forEach((l, i) => { g.fillStyle = ['#fff6d8', '#ffd0dc', '#d8f0ff', '#fff2a8', '#d8ffd8', '#ffe2c0'][i % 6]; g.fillText('· ' + l.slice(0, 14), 40, 104 + i * 38); }); mnTex.needsUpdate = true; }
  drawMenu('엽떡 (맵게)\n샤브샤브\n순대국밥\n김치찌개\n된장찌개');
  /* 아일랜드 위 말벡 와인 + 잔 2개 */
  { const wg = new T.Group(); wg.position.set(-2.9, 0.98, -11.95); G.i1.add(wg); add(new T.CylinderGeometry(0.07, 0.07, 0.3, 14), M(0x2a1418), 0, 0.15, 0, wg); add(new T.CylinderGeometry(0.025, 0.07, 0.08, 14), M(0x2a1418), 0, 0.34, 0, wg); add(new T.CylinderGeometry(0.025, 0.025, 0.1, 10), M(0x2a1418), 0, 0.43, 0, wg); add(new T.CylinderGeometry(0.028, 0.028, 0.04, 10), M(0x7a1f2e), 0, 0.49, 0, wg);
    const lb = canTex(128, 64, (g, w, h) => { g.fillStyle = '#f4ead8'; g.fillRect(0, 0, w, h); g.fillStyle = '#7a1f2e'; g.font = 'bold 22px serif'; g.textAlign = 'center'; g.fillText('MALBEC', w / 2, 30); g.font = '13px serif'; g.fillText('Mendoza', w / 2, 50); });
    add(new T.CylinderGeometry(0.072, 0.072, 0.12, 14, 1, true), new T.MeshStandardMaterial({ map: lb }), 0, 0.14, 0, wg);
    [[0.25, 0.05], [0.42, -0.08]].forEach(([x, z]) => { add(new T.CylinderGeometry(0.055, 0.03, 0.1, 12, 1, true), new T.MeshStandardMaterial({ color: 0xeef6fa, transparent: true, opacity: 0.45, side: T.DoubleSide }), x, 0.2, z, wg); add(new T.CylinderGeometry(0.008, 0.008, 0.12, 6), M(0xeef6fa), x, 0.09, z, wg); add(new T.CylinderGeometry(0.04, 0.04, 0.008, 12), M(0xeef6fa), x, 0.03, z, wg); }); }
  /* 커피 내리기: 커피머신에서 김이 오르고 잔에 커피가 차오름 */
  const BREW = { t: -1, steam: [] };
  { const sg = new T.Group(); sg.position.set(0.8, 1.25, -15.25); G.i1.add(sg); BREW.g = sg; sg.visible = false;
    for (let k = 0; k < 6; k++) { const p = add(new T.SphereGeometry(0.075, 8, 6), new T.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0.75, depthWrite: false }), 0, 0, 0, sg); p.userData.ph = k / 6; BREW.steam.push(p); } }
  function brew() { if (BREW.t >= 0 || meA.act) return false; BREW.t = performance.now() / 1000; BREW.g.visible = true; meA.rot = Math.PI; return true; }

  /* ───── 실제 시간에 맞춘 하늘: 낮 · 일출/노을 · 밤 (대구 기준 해 뜨고 지는 시각을 날짜로 어림) ───── */
  const SKY = { last: -1, k: null };
  const starGeo = new T.BufferGeometry(); { const n = 420, p = new Float32Array(n * 3); for (let i = 0; i < n; i++) { const u = Math.random() * Math.PI * 2, v = Math.acos(0.05 + Math.random() * 0.95); p[i * 3] = Math.cos(u) * Math.sin(v) * 240; p[i * 3 + 1] = Math.cos(v) * 240; p[i * 3 + 2] = Math.sin(u) * Math.sin(v) * 240; } starGeo.setAttribute('position', new T.BufferAttribute(p, 3)); }
  const stars = new T.Points(starGeo, new T.PointsMaterial({ color: 0xffffff, size: 1.6, sizeAttenuation: false, transparent: true, opacity: 0, fog: false, depthWrite: false })); sc.add(stars);
  const lerpC = (a, b, t) => new T.Color(a).lerp(new T.Color(b), t);
  function skyAt(date) { const d = date || new Date(), doy = Math.floor((d - new Date(d.getFullYear(), 0, 0)) / 864e5), c = Math.cos(2 * Math.PI * (doy + 10) / 365);
    const h = window.__hour != null ? window.__hour : d.getHours() + d.getMinutes() / 60, sr = 6.3 + 1.15 * c, ss = 18.6 - 1.25 * c;
    const sm = x => { x = Math.max(0, Math.min(1, x)); return x * x * (3 - 2 * x); };
    const day = sm((h - (sr - 0.5)) / 1.1) * sm(((ss + 0.6) - h) / 1.1), g = (x, w) => Math.exp(-(x * x) / (2 * w * w));
    const warm = Math.max(g(h - sr - 0.1, 0.55), g(h - ss + 0.1, 0.6)), elev = Math.sin(Math.PI * Math.max(0, Math.min(1, (h - sr) / (ss - sr))));
    return { day, warm, elev, night: 1 - day, h }; }
  let glowMats = null;
  function applySky(k) {
    const top = lerpC(lerpC(0x070b1f, 0x3f8fe0, k.day), 0x3a4f8f, k.warm * 0.7), mid = lerpC(lerpC(0x101a3d, 0x7dbcf0, k.day), 0xd27a7e, k.warm * 0.8), hor = lerpC(lerpC(0x23315e, 0xe8f5ff, k.day), 0xffb27a, k.warm * 0.9);
    const g = bgc.getContext('2d'), gr = g.createLinearGradient(0, 0, 0, 256); gr.addColorStop(0, '#' + top.getHexString()); gr.addColorStop(0.55, '#' + mid.getHexString()); gr.addColorStop(0.85, '#' + hor.getHexString()); gr.addColorStop(1, '#' + lerpC(hor, 0xffffff, 0.2 * k.day).getHexString());
    g.fillStyle = gr; g.fillRect(0, 0, 2, 256); sc.background.needsUpdate = true;
    sc.fog.color.copy(lerpC(lerpC(0x1a2448, 0xcfe7f8, k.day), 0xe3a98e, k.warm * 0.7));
    hemi.intensity = 0.24 + 0.51 * k.day; hemi.color.copy(lerpC(0x8aa0d8, 0xeaf4ff, k.day)); hemi.groundColor.copy(lerpC(0x1c2430, 0x4f6a45, k.day));
    sun.intensity = (0.22 + 0.73 * k.day) * (1 - 0.5 * RAIN.lv); hemi.intensity *= 1 - 0.18 * RAIN.lv; sun.color.copy(lerpC(lerpC(0x9fb4ff, 0xfff6e0, k.day), 0xffb070, k.warm * 0.8));
    warm2.intensity = 0.15 + 0.5 * k.night;
    const sy = k.day > 0.05 ? 8 + 52 * k.elev : 48; skySun.position.y = sy; skyHalo.position.y = sy;
    skySun.material.color.copy(k.day > 0.05 ? lerpC(0xfff8d0, 0xffa060, k.warm) : new T.Color(0xeef2ff)); skyHalo.material.color.copy(k.day > 0.05 ? lerpC(0xfff3b0, 0xff9050, k.warm) : new T.Color(0xc8d4ff)); skyHalo.material.opacity = k.day > 0.05 ? 0.25 : 0.18;
    HILLM.color.copy(lerpC(lerpC(0x16243a, 0x9cc3a8, k.day), 0x8a7468, k.warm * 0.5));
    CLOUDM.color.copy(lerpC(lerpC(0x3a4670, 0xffffff, k.day), 0xffc6a8, k.warm * 0.6));
    stars.material.opacity = Math.max(0, k.night - 0.35) * 1.4;
    if (!glowMats) { glowMats = []; const seen = new Set(); sc.traverse(o => { const ms = o.material ? (Array.isArray(o.material) ? o.material : [o.material]) : []; ms.forEach(m => { if (!m || seen.has(m) || !m.emissive || m.emissive.getHex() === 0) return; seen.add(m); glowMats.push([m, m.emissiveIntensity]); }); }); }
    glowMats.forEach(([m, b]) => { m.emissiveIntensity = b < 0.5 ? b * (1 + 4.5 * k.night) : Math.min(1.8, b * (1 + 0.6 * k.night)); });
    if (BEACH && BEACH.setSky) BEACH.setSky(k, lerpC);
  }
  function tickSky(t) { if (t - SKY.last < 5 && SKY.last >= 0 && !window.__hourDirty) return; window.__hourDirty = false; SKY.last = t; SKY.k = skyAt(); applySky(SKY.k); }

  /* ───── 캐릭터 ───── */
  /* 캐릭터: 2.5등신 치비, 만화 음영 + 외곽선, 그려 넣은 얼굴(표정 바뀜) */
  const tex = (w, h, draw) => { const c = document.createElement('canvas'); c.width = w; c.height = h; draw(c.getContext('2d'), w, h); const t = new T.CanvasTexture(c); t.wrapS = t.wrapT = T.RepeatWrapping; t.magFilter = T.NearestFilter; return t; };
  const check = (base, light, dark) => tex(32, 32, (g) => { g.fillStyle = base; g.fillRect(0, 0, 32, 32); g.fillStyle = light; g.fillRect(0, 12, 32, 8); g.fillRect(12, 0, 8, 32); g.fillStyle = dark; g.fillRect(0, 28, 32, 2); g.fillRect(28, 0, 2, 32); g.fillStyle = 'rgba(255,255,255,.4)'; g.fillRect(0, 5, 32, 1); g.fillRect(5, 0, 1, 32); });
  const grad = (() => { const d = new Uint8Array([120, 110, 130, 255, 200, 192, 205, 255, 255, 255, 255, 255]); const t = new T.DataTexture(d, 3, 1, T.RGBAFormat); t.minFilter = t.magFilter = T.NearestFilter; t.needsUpdate = true; return t; })();
  const TM = (c, map, extra) => new T.MeshToonMaterial(Object.assign({ color: c, gradientMap: grad, map: map || null }, extra || {}));
  const fab = (t, rx, ry) => { const c = t.clone(); c.needsUpdate = true; c.repeat.set(rx, ry); return TM(0xffffff, c); };
  const LINE = new T.MeshBasicMaterial({ color: 0x2b1f26, side: T.BackSide });
  const outline = (m, s) => { const o2 = new T.Mesh(m.geometry, LINE); o2.scale.setScalar(s || 1.06); m.add(o2); return m; };
  const SKIN = 0xffdcc8;
  const LOOK = {
    m: { hair: 0x4a3226, hairHi: 0x6b4a38, cloth: check('#c23a44', 'rgba(255,200,200,.42)', 'rgba(70,12,20,.6)'), ring: 0x8fb4ff, brow: '#3b2418', lash: false, blush: 0.32,
      prof: [[0.41, 0.2], [0.432, 0.12], [0.443, 0.02], [0.447, -0.08], [0.442, -0.17], [0.425, -0.25], [0.395, -0.3]], open: 0.26 },
    f: { hair: 0x241a22, hairHi: 0x463542, cloth: check('#3f9466', 'rgba(215,250,225,.42)', 'rgba(10,50,28,.6)'), ring: 0xff8fa6, brow: '#2a1a22', lash: true, blush: 0.5,
      prof: [[0.41, 0.2], [0.433, 0.12], [0.447, 0.02], [0.456, -0.1], [0.462, -0.25], [0.46, -0.4], [0.45, -0.52], [0.425, -0.6], [0.395, -0.6]], open: 0.2 },
    g: { hair: 0x9a7552, hairHi: 0xb08b66, cloth: check('#8fb8d8', 'rgba(0,0,0,0)', 'rgba(0,0,0,0)'), ring: 0xc9cfd6, brow: '#6b5440', lash: false, blush: 0.2,
      prof: [[0.41, 0.2], [0.43, 0.12], [0.44, 0.03], [0.44, -0.04], [0.43, -0.1]], open: 0.3 }
  };
  /* 얼굴 그림: normal·happy·blink·sleep·hurt */
  const faceCache = {};
  function faceTex(kind, ex) {
    const key = kind + ex; if (faceCache[key]) return faceCache[key];
    const L = LOOK[kind];
    const t = tex(256, 256, (g) => {
      g.clearRect(0, 0, 256, 256); g.lineCap = 'round'; g.lineJoin = 'round';
      const EX = [88, 168], EY = 128;
      /* 볼 */
      [[58, 166], [198, 166]].forEach(([x, y]) => { const rg = g.createRadialGradient(x, y, 2, x, y, 26); rg.addColorStop(0, `rgba(255,120,140,${L.blush})`); rg.addColorStop(1, 'rgba(255,120,140,0)'); g.fillStyle = rg; g.beginPath(); g.ellipse(x, y, 28, 18, 0, 0, Math.PI * 2); g.fill(); });
      /* 눈썹 */
      g.strokeStyle = L.brow; g.lineWidth = kind === 'm' ? 6 : 4.5;
      EX.forEach((x, i) => { const s = i ? 1 : -1; g.beginPath(); if (ex === 'hurt' || ex === 'cry') { g.moveTo(x - 16 * s, 80); g.lineTo(x + 14 * s, 90); } else if (ex === 'angry') { g.moveTo(x - 16 * s, 76); g.lineTo(x + 14 * s, 94); } else { g.moveTo(x - 16, 88); g.quadraticCurveTo(x, 78, x + 16, 86); } g.stroke(); });
      /* 눈 */
      g.strokeStyle = '#2a1a1e'; g.lineWidth = 6;
      EX.forEach((x, i) => {
        if (ex === 'happy') { g.beginPath(); g.moveTo(x - 17, EY + 6); g.quadraticCurveTo(x, EY - 16, x + 17, EY + 6); g.stroke(); return; }
        if (ex === 'blink' || ex === 'sleep') { g.beginPath(); g.moveTo(x - 17, EY + 2); g.quadraticCurveTo(x, EY + 14, x + 17, EY + 2); g.stroke(); if (ex === 'sleep' && L.lash) { g.lineWidth = 3; [-12, 0, 12].forEach(d => { g.beginPath(); g.moveTo(x + d, EY + 9); g.lineTo(x + d * 1.3, EY + 17); g.stroke(); }); g.lineWidth = 6; } return; }
        if (ex === 'hurt') { const s = i ? -1 : 1; g.beginPath(); g.moveTo(x - 14 * s, EY - 12); g.lineTo(x + 12 * s, EY); g.lineTo(x - 14 * s, EY + 12); g.stroke(); return; }
        if (ex === 'cry') { g.beginPath(); g.moveTo(x - 17, EY + 4); g.quadraticCurveTo(x, EY - 12, x + 17, EY + 4); g.stroke();
          g.fillStyle = 'rgba(90,170,255,.9)'; g.beginPath(); g.moveTo(x - 8, EY + 8); g.quadraticCurveTo(x - 16, EY + 60, x - 6, EY + 90); g.lineTo(x + 6, EY + 90); g.quadraticCurveTo(x + 10, EY + 50, x + 6, EY + 8); g.closePath(); g.fill(); return; }
        if (ex === 'angry') { g.fillStyle = '#2a1a1e'; g.beginPath(); g.ellipse(x, EY + 4, 13, 14, 0, 0, Math.PI * 2); g.fill(); g.fillStyle = '#fff'; g.beginPath(); g.arc(x - 4, EY - 1, 4, 0, Math.PI * 2); g.fill(); return; }
        const rg = g.createLinearGradient(0, EY - 24, 0, EY + 24); rg.addColorStop(0, '#2a1a1e'); rg.addColorStop(0.65, '#4b2e2a'); rg.addColorStop(1, '#8a5a3c');
        g.fillStyle = rg; g.beginPath(); g.ellipse(x, EY, 15, 22, 0, 0, Math.PI * 2); g.fill();
        g.fillStyle = '#fff'; g.beginPath(); g.ellipse(x - 5, EY - 9, 6, 7.5, -0.3, 0, Math.PI * 2); g.fill();
        g.beginPath(); g.arc(x + 6, EY + 9, 3, 0, Math.PI * 2); g.fill();
        if (L.lash) { g.strokeStyle = '#2a1a1e'; g.lineWidth = 4; const s = i ? 1 : -1; g.beginPath(); g.moveTo(x + 13 * s, EY - 16); g.lineTo(x + 21 * s, EY - 22); g.stroke(); g.beginPath(); g.moveTo(x + 15 * s, EY - 9); g.lineTo(x + 23 * s, EY - 12); g.stroke(); g.lineWidth = 6; }
      });
      /* 입 */
      g.strokeStyle = '#8a3a44'; g.lineWidth = 4.5;
      if (ex === 'happy') { g.fillStyle = '#c8505e'; g.beginPath(); g.moveTo(112, 178); g.quadraticCurveTo(128, 204, 144, 178); g.closePath(); g.fill(); g.fillStyle = '#ff9aa8'; g.beginPath(); g.ellipse(128, 192, 7, 4, 0, 0, Math.PI * 2); g.fill(); }
      else if (ex === 'hurt') { g.beginPath(); g.moveTo(116, 188); g.quadraticCurveTo(128, 178, 140, 188); g.stroke(); }
      else if (ex === 'cry') { g.fillStyle = '#c8505e'; g.beginPath(); g.moveTo(110, 196); g.quadraticCurveTo(128, 168, 146, 196); g.quadraticCurveTo(128, 188, 110, 196); g.fill(); }
      else if (ex === 'angry') { g.beginPath(); g.moveTo(114, 192); g.quadraticCurveTo(128, 180, 142, 192); g.stroke();
        g.strokeStyle = '#e0303e'; g.lineWidth = 7; [[0, -1], [1, 0], [0, 1], [-1, 0]].forEach(([dx, dy]) => { g.beginPath(); g.moveTo(212 + dx * 6, 52 + dy * 6); g.quadraticCurveTo(212 + dx * 14 + dy * 6, 52 + dy * 14 - dx * 6, 212 + dx * 22, 52 + dy * 22); g.stroke(); }); }
      else if (ex === 'sleep') { g.beginPath(); g.arc(128, 184, 4, 0, Math.PI * 2); g.stroke(); }
      else { g.beginPath(); g.moveTo(118, 180); g.quadraticCurveTo(128, 189, 138, 180); g.stroke(); }
    });
    t.magFilter = T.LinearFilter; t.wrapS = t.wrapT = T.ClampToEdgeWrapping;
    return (faceCache[key] = t);
  }
  const lathe = prof => prof.map(([x, y]) => new T.Vector2(x, y));
  /* 고양이 변신 모습 */
  function catModel() {
    const c = new T.Group(), CR = TM(0xf6e7d0), OR = TM(0xe8954a), PK = TM(0xff9aaa), BK = TM(0x2a1a1e);
    outline(add(new T.SphereGeometry(0.3, 16, 12), CR, 0, 0.36, 0, c), 1.06).scale.set(0.85, 0.8, 1.35);
    add(new T.SphereGeometry(0.2, 12, 10), OR, 0.05, 0.5, -0.12, c).scale.set(1, 0.5, 1.2);
    const hd = new T.Group(); hd.position.set(0, 0.68, 0.36); c.add(hd); c.userData.head = hd;
    outline(add(new T.SphereGeometry(0.24, 16, 12), CR, 0, 0, 0, hd), 1.06);
    add(new T.SphereGeometry(0.13, 10, 8), OR, -0.08, 0.1, 0.02, hd).scale.set(1, 0.7, 1);
    [-1, 1].forEach(sd => { const e = add(new T.ConeGeometry(0.08, 0.16, 4), sd < 0 ? OR : CR, sd * 0.13, 0.2, -0.02, hd); e.rotation.z = -sd * 0.25; add(new T.ConeGeometry(0.045, 0.09, 4), PK, sd * 0.13, 0.19, 0.02, hd).rotation.z = -sd * 0.25;
      add(new T.SphereGeometry(0.032, 8, 6), BK, sd * 0.08, 0.03, 0.21, hd);
      [0.02, -0.02].forEach(dy => { const w = add(new T.BoxGeometry(0.16, 0.006, 0.006), BK, sd * 0.17, -0.04 + dy, 0.18, hd); w.rotation.z = sd * dy * 6; }); });
    add(new T.SphereGeometry(0.025, 6, 4), PK, 0, -0.03, 0.23, hd);
    c.userData.legs = [[-0.12, 0.2], [0.12, 0.2], [-0.12, -0.2], [0.12, -0.2]].map(([x, z]) => { const lg = new T.Group(); lg.position.set(x, 0.22, z); c.add(lg); add(new T.CylinderGeometry(0.05, 0.045, 0.22, 8), CR, 0, -0.11, 0, lg); return lg; });
    const tl = new T.Group(); tl.position.set(0, 0.42, -0.36); c.add(tl); c.userData.tail = tl;
    add(new T.CylinderGeometry(0.04, 0.03, 0.42, 8), OR, 0, 0.2, -0.06, tl).rotation.x = -0.4;
    return c;
  }
  /* 옷: 잠옷(기본)·캐주얼·붉은 드레스·신랑 턱시도·신부 웨딩드레스 */
  const OUTS = ['pj', 'casual', 'reddress', 'tux', 'wedding', 'santa', 'hanbok', 'running', 'hiking', 'beach', 'bare'];   /* bare: 욕조 안 (옷 벗은 상태, 고르는 목록엔 없음) */
  /* 옷 무늬 텍스처 (한 번만 만듦) */
  const OTEX = {};
  const otex = k => OTEX[k] || (OTEX[k] = ({
    saekdong: () => canTex(64, 256, (g, w, h) => { const C = ['#e0384a', '#ffd23f', '#3fa34d', '#2f6fd0', '#ffffff', '#c64ab8', '#ff8a3d']; const n = 14; for (let i = 0; i < n; i++) { g.fillStyle = C[i % C.length]; g.fillRect(0, i * h / n, w, h / n + 1); } }),
    hawaii: () => canTex(256, 256, (g, w, h) => { g.fillStyle = '#2f7fc8'; g.fillRect(0, 0, w, h);
      const leaf = (x, y, a, c) => { g.save(); g.translate(x, y); g.rotate(a); g.fillStyle = c; g.beginPath(); g.ellipse(0, 0, 34, 12, 0, 0, 7); g.fill(); g.strokeStyle = 'rgba(0,60,20,.5)'; g.lineWidth = 2; g.beginPath(); g.moveTo(-30, 0); g.lineTo(30, 0); g.stroke(); g.restore(); };
      const flower = (x, y, r, c) => { g.fillStyle = c; for (let i = 0; i < 5; i++) { const a = i / 5 * Math.PI * 2; g.beginPath(); g.ellipse(x + Math.cos(a) * r * 0.6, y + Math.sin(a) * r * 0.6, r * 0.62, r * 0.42, a, 0, 7); g.fill(); } g.fillStyle = '#ffe27a'; g.beginPath(); g.arc(x, y, r * 0.22, 0, 7); g.fill(); };
      [[40, 50, 0.6], [180, 30, -0.4], [120, 140, 1.2], [230, 170, 0.3], [30, 210, -0.9], [150, 240, 0.2]].forEach(([x, y, a], i) => leaf(x, y, a, i % 2 ? '#3fae5a' : '#2c8a48'));
      [[80, 90, 22, '#ff6b6b'], [200, 100, 18, '#fff3e0'], [60, 170, 16, '#ffb3c6'], [180, 200, 22, '#ff6b6b'], [120, 30, 14, '#fff3e0']].forEach(([x, y, r, c]) => flower(x, y, r, c)); }, 2, 2),
    sundress: () => canTex(128, 128, (g, w, h) => { g.fillStyle = '#fffaf0'; g.fillRect(0, 0, w, h); for (let i = 0; i < 26; i++) { const x = Math.random() * w, y = Math.random() * h; g.fillStyle = ['#ff8fa6', '#ffd36b', '#8fc7ff'][i % 3]; for (let k = 0; k < 5; k++) { const a = k / 5 * 7; g.beginPath(); g.arc(x + Math.cos(a) * 3, y + Math.sin(a) * 3, 2.6, 0, 7); g.fill(); } g.fillStyle = '#7ac27a'; g.fillRect(x + 4, y + 2, 5, 2); } }, 3, 3),
    knit: () => canTex(64, 64, (g, w, h) => { g.fillStyle = '#ffffff'; g.fillRect(0, 0, w, h); g.strokeStyle = 'rgba(0,0,0,.18)'; g.lineWidth = 2; for (let x = 0; x < w; x += 8) { g.beginPath(); for (let y = 0; y <= h; y += 8) { g.lineTo(x + (y / 8 % 2 ? 4 : 0), y); } g.stroke(); } }, 4, 4),
    check: () => canTex(64, 64, (g, w, h) => { g.fillStyle = '#c8303a'; g.fillRect(0, 0, w, h); g.fillStyle = 'rgba(30,30,40,.35)'; g.fillRect(0, 24, w, 16); g.fillRect(24, 0, 16, h); g.fillStyle = 'rgba(255,255,255,.35)'; g.fillRect(0, 30, w, 3); g.fillRect(30, 0, 3, h); }, 3, 3),
  })[k]());
  function avatar(kind, outfit) {
    const look = kind === 'g' ? 'g' : kind === 'f' ? 'f' : 'm'; kind = kind === 'f' ? 'f' : 'm'; const L = LOOK[look]; outfit = OUTS.includes(outfit) ? outfit : 'pj'; if (outfit === 'santa') outfit = 'hanbok';   /* 산타옷은 은퇴 → 새해 한복 */
    const g = new T.Group(); g.rotation.order = 'YXZ'; sc.add(g);
    const inner = new T.Group(); g.add(inner);
    const skin = TM(SKIN), white = TM(0xfffaf2);
    const OF = {
      pj: { top: fab(L.cloth, 2, 2), sl: fab(L.cloth, 1, 1.5), leg: fab(L.cloth, 1, 1.5), shoe: kind === 'f' ? 0xfff0f3 : 0xf3eee6 },
      casual: kind === 'm' ? { top: TM(0x7d8fcf), sl: TM(0x7d8fcf), leg: TM(0x34507a), shoe: 0xf4f4f4, dk: 0x6577b8 } : { top: TM(0xf2b8c6), sl: TM(0xf2b8c6), leg: TM(0x34507a), shoe: 0xf4f4f4, dk: 0xe09aab },
      reddress: { top: TM(0xc0283a), sl: skin, leg: skin, shoe: 0xc0283a },
      tux: { top: TM(0x1e1e26), sl: TM(0x1e1e26), leg: TM(0x1e1e26), shoe: 0x111114 },
      wedding: { top: TM(0xfffaf2), sl: TM(0xfff4ec), leg: skin, shoe: 0xffffff },
      bare: { top: skin, sl: skin, leg: skin, shoe: SKIN },
      santa: { top: TM(0xd0202e), sl: TM(0xd0202e), leg: kind === 'm' ? TM(0xd0202e) : TM(0x2a1a22), shoe: 0x1c1a1e },
      hanbok: kind === 'm' ? { top: TM(0x86c9b4), sl: TM(0x86c9b4), leg: TM(0x2e3f6e), shoe: 0xf6f6f2 } : { top: TM(0xffe27a), sl: TM(0xffffff, otex('saekdong')), leg: skin, shoe: 0xfff6f6 },
      running: kind === 'm' ? { top: TM(0x2f6fd0), sl: skin, leg: skin, shoe: 0xff6b3d, acc: 0xd6ff3f, pant: 0x1c1f28 } : { top: TM(0xff8fb0), sl: skin, leg: TM(0x2a2a36), shoe: 0x8fd3ff, acc: 0xffffff, pant: 0x2a2a36 },
      hiking: kind === 'm' ? { top: TM(0xe8643c), sl: TM(0xe8643c), leg: TM(0x45503f), shoe: 0x6b4a33, yoke: 0x2c3440, pack: 0x2f6f4a } : { top: TM(0x3fa7b0), sl: TM(0x3fa7b0), leg: TM(0x3a3f4f), shoe: 0x7a5a3a, yoke: 0xfff1e0, pack: 0xd0566e },
      beach: kind === 'm' ? { top: TM(0xffffff, otex('hawaii')), sl: skin, leg: skin, shoe: 0x9a6a3a } : { top: TM(0xffffff, otex('sundress')), sl: skin, leg: skin, shoe: 0xc89a6a }
    }[outfit];
    const cloth = OF.top, clothS = OF.sl;
    /* 다리 + 털 실내화 */
    const legs = [-1, 1].map(sd => { const lg = new T.Group(); lg.position.set(sd * 0.12, 0.48, 0); inner.add(lg);
      outline(add(new T.CylinderGeometry(0.115, 0.105, 0.36, 14), OF.leg, 0, -0.2, 0, lg), 1.08);
      const sl = outline(add(new T.SphereGeometry(0.13, 14, 10), TM(OF.shoe), 0, -0.42, 0.05, lg), 1.08); sl.scale.set(1, 0.55, 1.45); return lg; });
    /* 몸통 (둥근 잠옷 상의) */
    const torso = outline(add(new T.LatheGeometry(lathe([[0, 0.4], [0.27, 0.42], [0.31, 0.5], [0.3, 0.7], [0.26, 0.86], [0.2, 0.95], [0, 0.97]].map(([x, y]) => [x, y - 0.685])), 28), cloth, 0, 0.685, 0, inner), 1.04);
    if (outfit === 'pj') {
      add(new T.BoxGeometry(0.04, 0.4, 0.02), white, 0, 0.66, 0.295, inner);
      [0.82, 0.7, 0.58].forEach(y => add(new T.SphereGeometry(0.022, 8, 6), white, 0.035, y, 0.3 - (y - 0.58) * 0.18, inner));
      [-1, 1].forEach(sd => { const c = add(new T.BoxGeometry(0.15, 0.03, 0.12), TM(0xffffff, null), sd * 0.08, 0.93, 0.15, inner); c.rotation.set(-0.5, 0, sd * 0.45); c.material = clothS; });
    }
    /* 치마: 아래에서 위로 그린 모양(바깥이 앞면) */
    const skirt = (prof, mat, ol) => { const m = add(new T.LatheGeometry(lathe(prof.map(([x, y]) => [x, y - 0.5])), 32), mat, 0, 0.5, 0, inner); if (ol) outline(m, 1.025); return m; };
    if (outfit === 'reddress') {   /* 사각 넥라인·넓은 어깨끈·몸에 붙는 상체 + 풍성한 벌룬 미니 스커트, 진주 목걸이, 반짝이 클러치 */
      const RD = TM(0xd8202e), RK = TM(0xa8162a);
      const geo = new T.LatheGeometry(lathe([[0, 0.22], [0.26, 0.2], [0.4, 0.21], [0.49, 0.26], [0.53, 0.32], [0.51, 0.39], [0.43, 0.45], [0.33, 0.49], [0.285, 0.52]].map(([x, y]) => [x, y - 0.5])), 48, 0, Math.PI * 2);
      { const pa = geo.attributes.position; for (let i = 0; i < pa.count; i++) { const x = pa.getX(i), y = pa.getY(i), z = pa.getZ(i), r = Math.hypot(x, z); if (r < 0.01) continue;
          const an = Math.atan2(z, x), w = Math.max(0, Math.sin(((y + 0.5) - 0.2) / 0.32 * Math.PI)), k = 1 + 0.06 * w * Math.sin(an * 11) + 0.025 * w * Math.sin(an * 23 + 1); pa.setX(i, x * k); pa.setZ(i, z * k); }
        geo.computeVertexNormals(); }
      outline(add(geo, RD, 0, 0.5, 0, inner), 1.025);                                                   /* 벌룬 스커트 (주름) */
      add(new T.TorusGeometry(0.3, 0.018, 6, 32), RK, 0, 0.5, 0, inner).rotation.x = Math.PI / 2;      /* 허리 이음선 */
      [-1, 1].forEach(sd => box(0.012, 0.3, 0.01, RK, sd * 0.11, 0.69, 0.298 - 0.02, inner));             /* 상체 봉제선 */
      box(0.24, 0.07, 0.02, skin, 0, 0.925, 0.215, inner).rotation.x = -0.35;                            /* 사각 넥라인 */
      [-1, 1].forEach(sd => { const st = box(0.075, 0.22, 0.05, RD, sd * 0.125, 0.95, 0.06, inner); st.rotation.set(-0.25, 0, sd * 0.12); });   /* 넓은 어깨끈 */
      for (let i = 0; i < 11; i++) { const a = -1.0 + i * 0.2; add(new T.SphereGeometry(0.015, 6, 4), TM(0xfff6e6), Math.sin(a) * 0.15, 1.0 - Math.cos(a) * 0.08, 0.17 + Math.cos(a) * 0.08, inner); }   /* 진주 목걸이 */
    }
    if (outfit === 'wedding') {
      const WD = TM(0xfffaf2), CH = TM(0xf3e3c0);
      skirt([[0, 0.03], [0.64, 0.03], [0.6, 0.12], [0.46, 0.3], [0.33, 0.42], [0.28, 0.5]], WD, true);
      const tul = skirt([[0, 0.04], [0.68, 0.04], [0.64, 0.13], [0.5, 0.3], [0.36, 0.42], [0.3, 0.48]], new T.MeshToonMaterial({ color: 0xffffff, gradientMap: grad, transparent: true, opacity: 0.45, depthWrite: false }), false);   /* 겉 망사 */
      const train = add(new T.CircleGeometry(0.6, 24, 0, Math.PI), WD, 0, 0.04, -0.3, inner); train.rotation.x = -Math.PI / 2; train.scale.set(1, 1.5, 1);   /* 뒤로 끌리는 자락 */
      for (let i = 0; i < 22; i++) { const a = i / 22 * Math.PI * 2; add(new T.SphereGeometry(0.045, 8, 6), WD, Math.sin(a) * 0.66, 0.05, Math.cos(a) * 0.66, inner); }   /* 레이스 밑단 */
      add(new T.TorusGeometry(0.3, 0.03, 6, 28), CH, 0, 0.47, 0, inner).rotation.x = Math.PI / 2;                 /* 허리 리본 */
      [-1, 1].forEach(sd => { const b = add(new T.ConeGeometry(0.06, 0.14, 6), CH, sd * 0.07, 0.47, -0.31, inner); b.rotation.z = sd * Math.PI / 2; });
      [-1, 1].forEach(sd => { const t2 = add(new T.BoxGeometry(0.04, 0.3, 0.02), CH, sd * 0.05, 0.3, -0.31, inner); t2.rotation.z = sd * 0.2; });
      for (let i = 0; i < 9; i++) { const a = -0.8 + i * 0.2; add(new T.SphereGeometry(0.018, 6, 4), TM(0xfff8f0), Math.sin(a) * 0.2, 0.88 - Math.abs(Math.sin(a)) * 0.05, 0.2 + Math.cos(a) * 0.06, inner); }   /* 진주 목선 */
    }
    if (outfit === 'casual') {   /* 후드티 + 청바지 */
      const DK = TM(OF.dk);
      const hood = add(new T.SphereGeometry(0.27, 18, 10, 0, Math.PI * 2, 0, Math.PI / 2), OF.top, 0, 0.93, -0.2, inner); hood.rotation.x = -1.1; hood.scale.set(1, 0.55, 0.85); outline(hood, 1.05);
      add(new T.TorusGeometry(0.2, 0.035, 6, 20), DK, 0, 0.96, -0.08, inner).rotation.x = Math.PI / 2 - 0.35;
      [-1, 1].forEach(sd => { add(new T.CylinderGeometry(0.008, 0.008, 0.2, 4), TM(0xffffff), sd * 0.06, 0.8, 0.29, inner); add(new T.SphereGeometry(0.018, 6, 4), TM(0xffffff), sd * 0.06, 0.69, 0.29, inner); });   /* 끈 */
      add(new T.BoxGeometry(0.32, 0.14, 0.02), DK, 0, 0.55, 0.3, inner); add(new T.BoxGeometry(0.32, 0.015, 0.025), OF.top, 0, 0.62, 0.3, inner);   /* 앞주머니 */
      add(new T.TorusGeometry(0.28, 0.025, 6, 28), DK, 0, 0.43, 0, inner).rotation.x = Math.PI / 2;                /* 밑단 시보리 */
      add(new T.CircleGeometry(0.035, 12), TM(kind === 'm' ? 0xffffff : 0xd8344a), 0.1, 0.76, 0.302, inner);
    }
    if (outfit === 'tux') { add(new T.BoxGeometry(0.14, 0.32, 0.02), white, 0, 0.76, 0.29, inner); [-1, 1].forEach(sd => { const b = add(new T.ConeGeometry(0.05, 0.09, 4), TM(0x111114), sd * 0.04, 0.9, 0.31, inner); b.rotation.z = sd * Math.PI / 2; });
      [0.72, 0.62].forEach(y => add(new T.SphereGeometry(0.018, 6, 4), TM(0x111114), 0, y, 0.305, inner)); add(new T.SphereGeometry(0.04, 8, 6), TM(0xd8344a), 0.16, 0.84, 0.27, inner); }
    const ring = (r, tube, mat, y, z0, pr) => { const m = add(new T.TorusGeometry(r, tube, 8, 36), mat, 0, y, z0 || 0, pr || inner); m.rotation.x = Math.PI / 2; return m; };
    if (outfit === 'santa') {   /* 산타: 흰 털 장식, 검은 벨트+금 버클, 털 칼라 / 여자는 털 밑단 플레어 원피스 */
      const FUR = TM(0xfffdf8), BLK = TM(0x1c1a1e), GOLD = TM(0xf2c14e, null, { emissive: 0x3a2a00 });
      if (kind === 'f') { skirt([[0, 0.2], [0.5, 0.2], [0.46, 0.3], [0.36, 0.42], [0.3, 0.5]], OF.top, true); ring(0.49, 0.06, FUR, 0.2); for (let i = 0; i < 16; i++) { const a = i / 16 * 7; add(new T.SphereGeometry(0.05, 8, 6), FUR, Math.sin(a) * 0.5, 0.2, Math.cos(a) * 0.5, inner); } }
      else { ring(0.31, 0.055, FUR, 0.43); box(0.08, 0.46, 0.04, FUR, 0, 0.66, 0.3, inner); }
      ring(0.305, 0.035, BLK, 0.55); const bk = box(0.13, 0.1, 0.03, GOLD, 0, 0.55, 0.325, inner); box(0.07, 0.05, 0.035, BLK, 0, 0.55, 0.33, inner);
      ring(0.2, 0.06, FUR, 0.94); [0.82, 0.7].forEach(y => add(new T.SphereGeometry(0.024, 8, 6), kind === 'f' ? FUR : BLK, kind === 'f' ? 0 : 0.0, y, 0.33, inner));
      legs.forEach(lg => { ring(0.12, 0.04, FUR, -0.3, 0, lg); });
    }
    if (outfit === 'hanbok') {   /* 한복: 흰 동정 V깃, 긴 고름 리본, 남자는 대님 묶은 바지 / 여자는 가슴 위에서 시작하는 풍성한 치마 */
      const DJ = TM(0xffffff), GR = TM(kind === 'm' ? 0x2e3f6e : 0xd0304a), KIT = TM(kind === 'm' ? 0x6a9a8a : 0xd0304a);
      [-1, 1].forEach(sd => { const c = box(0.05, 0.3, 0.02, KIT, sd * 0.07, 0.83, 0.29, inner); c.rotation.z = -sd * 0.6; const w = box(0.025, 0.26, 0.022, DJ, sd * 0.085, 0.86, 0.3, inner); w.rotation.z = -sd * 0.6; });
      if (kind === 'f') { box(0.5, 0.06, 0.06, TM(0xffe27a), 0, 0.66, 0.24, inner);
        const sk = skirt([[0, 0.03], [0.58, 0.03], [0.55, 0.2], [0.46, 0.45], [0.36, 0.66], [0.3, 0.74]], TM(0xe8506a), true);
        { const pa = sk.geometry.attributes.position; for (let i = 0; i < pa.count; i++) { const x = pa.getX(i), z = pa.getZ(i), r = Math.hypot(x, z); if (r < 0.01) continue; const k = 1 + 0.03 * Math.sin(Math.atan2(z, x) * 18); pa.setX(i, x * k); pa.setZ(i, z * k); } sk.geometry.computeVertexNormals(); }
        ring(0.305, 0.02, TM(0xffffff), 0.74); }
      else { legs.forEach(lg => { outline(add(new T.CylinderGeometry(0.15, 0.13, 0.28, 14), OF.leg, 0, -0.14, 0, lg), 1.05); ring(0.1, 0.025, TM(0x6a9a8a), -0.32, 0, lg); }); box(0.42, 0.06, 0.25, TM(0x6a9a8a), 0, 0.45, 0, inner); }
      const ko = new T.Group(); ko.position.set(0.1, 0.74, 0.3); inner.add(ko);   /* 고름 */
      [-1, 1].forEach(sd => { const lp = add(new T.TorusGeometry(0.045, 0.018, 6, 12), GR, sd * 0.05, 0, 0, ko); lp.scale.set(1.3, 0.7, 1); });
      add(new T.SphereGeometry(0.025, 8, 6), GR, 0, 0, 0.01, ko);
      [[-0.02, 0.06], [0.04, -0.06]].forEach(([dx, rz]) => { const t2 = box(0.05, kind === 'f' ? 0.46 : 0.28, 0.012, GR, dx, kind === 'f' ? -0.23 : -0.14, 0.01, ko); t2.rotation.z = rz; });
    }
    if (outfit === 'running') {   /* 러닝복: 기능성 티(옆 메쉬 패널·반사 띠), 배번호, 러닝 반바지(남)/레깅스(여), 러닝화(두꺼운 흰 밑창), 스포츠 시계·이어폰 */
      const ACC = TM(OF.acc), DK = TM(OF.pant), MESH = TM(kind === 'm' ? 0x24589f : 0xe8789a);
      [-1, 1].forEach(sd => { const p = box(0.04, 0.4, 0.2, MESH, sd * 0.285, 0.66, 0, inner); p.rotation.z = sd * 0.08; box(0.012, 0.42, 0.012, ACC, sd * 0.29, 0.66, 0.11, inner); });
      { const bib = box(0.26, 0.17, 0.012, TM(0xffffff, canTex(128, 84, (g, w, h) => { g.fillStyle = '#fff'; g.fillRect(0, 0, w, h); g.fillStyle = '#e0384a'; g.fillRect(0, 0, w, 14); g.fillStyle = '#222'; g.font = 'bold 44px sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('1219', w / 2, 52); g.fillStyle = '#e0384a'; g.font = 'bold 10px sans-serif'; g.fillText('OUR LITTLE RUN', w / 2, 8); })), 0, 0.68, 0.305, inner); bib.rotation.x = -0.04;
        [[-1, 1], [1, 1], [-1, -1], [1, -1]].forEach(([a, b2]) => add(new T.SphereGeometry(0.01, 6, 4), TM(0xc8c8d0), a * 0.115, 0.68 + b2 * 0.07, 0.313, inner)); }
      if (kind === 'm') { legs.forEach(lg => { outline(add(new T.CylinderGeometry(0.135, 0.125, 0.17, 14), DK, 0, -0.065, 0, lg), 1.05); box(0.012, 0.15, 0.012, ACC, 0.12 * Math.sign(lg.position.x), -0.07, 0.04, lg); }); box(0.44, 0.08, 0.3, DK, 0, 0.45, 0, inner); }
      else { legs.forEach(lg => box(0.012, 0.34, 0.012, TM(0xff8fb0), 0.11 * Math.sign(lg.position.x), -0.19, 0.03, lg)); ring(0.3, 0.035, DK, 0.45); }
      legs.forEach(lg => { const sole = outline(add(new T.SphereGeometry(0.135, 18, 12), TM(0xffffff), 0, -0.455, 0.055, lg), 1.05); sole.scale.set(1.06, 0.3, 1.55); add(new T.SphereGeometry(0.03, 8, 6), TM(0xffffff), 0, -0.36, 0.2, lg).scale.set(2.2, 0.6, 1);
        [-1, 1].forEach(sx => { const sw = box(0.012, 0.03, 0.16, ACC, sx * 0.13, -0.43, 0.05, lg); sw.rotation.x = -0.25; }); });
    }
    if (outfit === 'hiking') {   /* 등산복: 투톤 바람막이, 가슴 로고, 배낭(어깨끈·가슴끈·물병), 등산화 */
      const Y = TM(OF.yoke), PK = TM(OF.pack), STR = TM(0x2a2a30);
      const yk = add(new T.LatheGeometry(lathe([[0.3, 0.78], [0.27, 0.86], [0.21, 0.95], [0, 0.975]].map(([x, y]) => [x, y - 0.685])), 28), Y, 0, 0.685, 0, inner); yk.scale.setScalar(1.02);
      box(0.018, 0.5, 0.02, TM(0x222228), 0, 0.68, 0.305, inner); add(new T.CylinderGeometry(0.21, 0.24, 0.08, 20), Y, 0, 0.95, 0, inner);
      add(new T.CircleGeometry(0.04, 16), TM(0xffffff), -0.12, 0.78, 0.3, inner).rotation.y = -0.2; add(new T.CircleGeometry(0.025, 3), TM(OF.pack), -0.12, 0.78, 0.302, inner).rotation.y = -0.2;
      const bp = new T.Group(); bp.position.set(0, 0.72, -0.36); inner.add(bp);
      outline(rbox(0.46, 0.5, 0.2, 0.08, PK, 0, 0, 0, bp), 1.04); rbox(0.44, 0.12, 0.22, 0.05, TM(OF.yoke), 0, 0.22, 0.01, bp); rbox(0.3, 0.2, 0.06, 0.04, TM(OF.yoke), 0, -0.1, -0.12, bp);
      outline(add(new T.CylinderGeometry(0.05, 0.05, 0.2, 12), TM(0x8fd3ff), 0.27, -0.08, 0, bp), 1.06); add(new T.CylinderGeometry(0.035, 0.035, 0.04, 10), TM(0x2a2a30), 0.27, 0.04, 0, bp);
      [-1, 1].forEach(sd => { const st = box(0.06, 0.48, 0.03, STR, sd * 0.13, 0.75, 0.29, inner); st.rotation.x = -0.12; const sb = box(0.06, 0.2, 0.3, STR, sd * 0.15, 0.97, 0.12, inner); sb.rotation.x = 0.4; });
      box(0.28, 0.025, 0.02, STR, 0, 0.8, 0.31, inner); box(0.05, 0.04, 0.03, TM(0xf2c14e), 0, 0.8, 0.32, inner);
      legs.forEach(lg => { const bt = outline(add(new T.CylinderGeometry(0.12, 0.13, 0.14, 12), TM(OF.shoe), 0, -0.34, 0.01, lg), 1.06); [0, 1, 2].forEach(i => box(0.08, 0.012, 0.012, TM(0xffe27a), 0, -0.3 - i * 0.035, 0.125, lg)); });
    }
    if (outfit === 'beach') {   /* 바캉스: 남자 하와이안 셔츠+반바지, 여자 꽃무늬 선드레스, 샌들 */
      if (kind === 'm') { [-1, 1].forEach(sd => { const c = box(0.13, 0.16, 0.02, OF.top, sd * 0.08, 0.9, 0.27, inner); c.rotation.set(-0.4, 0, sd * 0.6); });
          box(0.1, 0.12, 0.02, skin, 0, 0.92, 0.27, inner).rotation.x = -0.35; [0.78, 0.66, 0.54].forEach(y => add(new T.SphereGeometry(0.018, 8, 6), TM(0xfff6e6), 0.03, y, 0.305, inner));
          legs.forEach(lg => outline(add(new T.CylinderGeometry(0.14, 0.13, 0.2, 14), TM(0xe8d2a8), 0, -0.08, 0, lg), 1.05)); box(0.46, 0.08, 0.3, TM(0xe8d2a8), 0, 0.46, 0, inner); }
      else { skirt([[0, 0.16], [0.46, 0.16], [0.42, 0.26], [0.34, 0.4], [0.29, 0.5]], OF.top, true); ring(0.455, 0.018, TM(0xff8fa6), 0.17);
        ring(0.3, 0.025, TM(0xff8fa6), 0.52); [-1, 1].forEach(sd => { const st = box(0.03, 0.22, 0.03, OF.top, sd * 0.11, 0.95, 0.05, inner); st.rotation.set(-0.25, 0, sd * 0.1); });
        box(0.24, 0.05, 0.02, skin, 0, 0.92, 0.22, inner).rotation.x = -0.35; }
      legs.forEach(lg => { box(0.2, 0.025, 0.04, TM(OF.shoe), 0, -0.39, 0.06, lg); box(0.04, 0.025, 0.14, TM(OF.shoe), 0, -0.4, 0.06, lg); });
    }
    /* 팔 + 손 */
    const arms = [-1, 1].map(sd => { const ag = new T.Group(); ag.position.set(sd * 0.27, 0.88, 0); ag.rotation.z = sd * 0.18; inner.add(ag);
      outline(add(new T.CylinderGeometry(0.075, 0.085, 0.32, 12), clothS, 0, -0.17, 0, ag), 1.1);
      outline(add(new T.SphereGeometry(0.075, 12, 10), skin, 0, -0.36, 0, ag), 1.12);
      if (outfit === 'casual') add(new T.TorusGeometry(0.08, 0.02, 6, 14), TM(OF.dk), 0, -0.31, 0, ag).rotation.x = Math.PI / 2;
      if (outfit === 'santa') add(new T.TorusGeometry(0.085, 0.035, 6, 14), TM(0xfffdf8), 0, -0.31, 0, ag).rotation.x = Math.PI / 2;
      if (outfit === 'hanbok') { add(new T.TorusGeometry(0.085, 0.02, 6, 14), TM(kind === 'm' ? 0x6a9a8a : 0xffffff), 0, -0.31, 0, ag).rotation.x = Math.PI / 2; if (kind === 'm') { const sv = add(new T.CylinderGeometry(0.09, 0.13, 0.3, 12), clothS, 0, -0.17, 0, ag); } }
      if (outfit === 'running') { outline(add(new T.CylinderGeometry(0.09, 0.095, 0.13, 12), OF.top, 0, -0.06, 0, ag), 1.06); add(new T.TorusGeometry(0.083, 0.01, 4, 14), TM(OF.acc), 0, -0.125, 0, ag).rotation.x = Math.PI / 2;
        if (sd < 0) { const wb = add(new T.TorusGeometry(0.078, 0.022, 6, 16), TM(0x1c1f28), 0, -0.29, 0, ag); wb.rotation.x = Math.PI / 2; box(0.07, 0.025, 0.06, TM(0x1c1f28), 0, -0.29, 0.07, ag); box(0.05, 0.01, 0.045, TM(0x8fffd0, null, { emissive: 0x2a6a50 }), 0, -0.275, 0.072, ag); } }
      if (outfit === 'hiking') { add(new T.TorusGeometry(0.083, 0.02, 6, 14), TM(OF.yoke), 0, -0.3, 0, ag).rotation.x = Math.PI / 2; if (sd > 0) { const pole = add(new T.CylinderGeometry(0.014, 0.012, 1.0, 6), TM(0x9aa0aa), 0.0, -0.75, 0.06, ag); pole.rotation.z = -sd * 0.18; add(new T.CylinderGeometry(0.03, 0.03, 0.1, 8), TM(0x2a2a30), 0, -0.36, 0.06, ag); } }
      if (outfit === 'beach') { add(new T.CylinderGeometry(0.095, 0.1, 0.13, 12), kind === 'm' ? OF.top : skin, 0, -0.06, 0, ag); if (kind === 'f' && sd < 0) { const bag = add(new T.CylinderGeometry(0.11, 0.11, 0.08, 16), TM(0xe8c98a), 0, -0.48, 0.08, ag); bag.rotation.x = Math.PI / 2; add(new T.TorusGeometry(0.08, 0.01, 4, 12, Math.PI), TM(0xc8a060), 0, -0.4, 0.08, ag); } }
      if (outfit === 'reddress' && sd < 0) { add(new T.BoxGeometry(0.2, 0.1, 0.07), TM(0xd9dde6, null, { emissive: 0x30333a }), 0.02, -0.42, 0.12, ag); [-1, 1].forEach(s2 => add(new T.ConeGeometry(0.025, 0.05, 4), TM(0xff9fb0), 0.02 + s2 * 0.025, -0.35, 0.12, ag).rotation.z = s2 * 1.2); }
      if (outfit === 'wedding' && sd > 0) [[0, 0xffffff], [0.06, 0xff8fa6], [-0.06, 0xffc0d0], [0, 0xffd6e0]].forEach(([dx, c], i) => add(new T.SphereGeometry(0.06, 8, 6), TM(c), dx, -0.42 - (i === 3 ? 0.05 : 0), 0.08 + (i === 3 ? 0.03 : 0), ag));
      return ag; });
    /* 머리 */
    const head = new T.Group(); head.position.y = 1.38; inner.add(head);
    outline(add(new T.SphereGeometry(0.42, 32, 24), skin, 0, 0, 0, head), 1.035);
    const faceM = new T.MeshBasicMaterial({ map: faceTex(look, 'normal'), transparent: true, depthWrite: false });
    add(new T.SphereGeometry(0.424, 32, 20, Math.PI / 2 - 0.9, 1.8, Math.PI * 0.3, Math.PI * 0.42), faceM, 0, 0, 0, head);
    [-1, 1].forEach(sd => add(new T.SphereGeometry(0.08, 10, 8), skin, sd * 0.41, -0.04, 0, head));
    /* 머리카락: 정수리 + 옆·뒤로 흐르는 한 겹 + 앞머리 */
    const hm = TM(L.hair, null, { side: T.DoubleSide });
    add(new T.SphereGeometry(0.45, 32, 18, 0, Math.PI * 2, 0, Math.PI * 0.38), TM(L.hair), 0, 0.01, 0, head);
    add(new T.LatheGeometry(lathe(L.prof), 40, Math.PI * L.open, Math.PI * (2 - 2 * L.open)), hm, 0, 0, 0, head);
    if (look === 'g') { /* 손님: 장식 없는 단정한 머리 */ }
    else if (kind === 'm') {
      [-1, 1].forEach(sd => { const b = add(new T.SphereGeometry(0.455, 20, 10, Math.PI / 2 + (sd > 0 ? 0.05 : -0.85), 0.8, Math.PI * 0.16, Math.PI * 0.2), hm, 0, -0.005, 0, head); });
      const tuft = add(new T.ConeGeometry(0.06, 0.18, 8), TM(L.hair), 0.04, 0.47, -0.05, head); tuft.rotation.z = -0.5;
    } else {
      add(new T.SphereGeometry(0.455, 24, 10, Math.PI / 2 - 0.85, 1.45, Math.PI * 0.16, Math.PI * 0.21), hm, 0, -0.005, 0, head);
      const clip = add(new T.BoxGeometry(0.16, 0.05, 0.04), TM(0xffd36b), 0.27, 0.22, 0.3, head); clip.rotation.z = 0.5;
      add(new T.SphereGeometry(0.035, 8, 6), TM(0xff8fa6), 0.3, 0.24, 0.32, head);
    }
    if (outfit === 'santa') { const hg = new T.Group(); hg.position.set(0, 0.3, 0); hg.rotation.z = -0.15; head.add(hg);
      add(new T.TorusGeometry(0.43, 0.075, 10, 32), TM(0xfffdf8), 0, 0, 0, hg).rotation.x = Math.PI / 2;
      const cone = outline(add(new T.ConeGeometry(0.42, 0.62, 24, 4, true), TM(0xd0202e, null, { side: T.DoubleSide }), 0, 0.3, 0, hg), 1.03);
      { const pa = cone.geometry.attributes.position; for (let i = 0; i < pa.count; i++) { const y = pa.getY(i) + 0.31, t2 = y / 0.62; pa.setX(i, pa.getX(i) + t2 * t2 * 0.32); pa.setY(i, pa.getY(i) - t2 * t2 * 0.12); } cone.geometry.computeVertexNormals(); }
      add(new T.SphereGeometry(0.09, 12, 10), TM(0xfffdf8), 0.32, 0.47, 0, hg); }
    if (outfit === 'hanbok' && kind === 'f') { add(new T.CylinderGeometry(0.012, 0.012, 0.36, 6), TM(0xd8b04a), 0.02, -0.18, -0.4, head).rotation.z = Math.PI / 2; [-1, 1].forEach(sd => add(new T.SphereGeometry(0.035, 8, 6), TM(sd > 0 ? 0xd0304a : 0x3fa34d), sd * 0.2, -0.18, -0.4, head)); }
    if (outfit === 'hiking') { const cp = add(new T.SphereGeometry(0.455, 24, 12, 0, Math.PI * 2, 0, Math.PI * 0.36), TM(OF.yoke === 0xfff1e0 ? 0xfff1e0 : 0x2c3440), 0, 0.03, 0, head); outline(cp, 1.02);
      const br = add(new T.CylinderGeometry(0.26, 0.28, 0.025, 20, 1, false, -Math.PI / 2, Math.PI), TM(OF.yoke === 0xfff1e0 ? 0x3fa7b0 : 0xe8643c), 0, 0.2, 0.3, head); br.rotation.x = 0.15; br.scale.set(1, 1, 0.8); }
    if (outfit === 'beach') {
      if (kind === 'f') { const hg = new T.Group(); hg.position.set(0, 0.28, 0); hg.rotation.set(-0.12, 0, 0.1); head.add(hg); const STRAW = TM(0xf0d49a, otex('knit'));
        outline(add(new T.CylinderGeometry(0.72, 0.74, 0.03, 36), STRAW, 0, 0, 0, hg), 1.02); outline(add(new T.SphereGeometry(0.4, 24, 12, 0, Math.PI * 2, 0, Math.PI / 2), STRAW, 0, 0, 0, hg), 1.02);
        add(new T.CylinderGeometry(0.405, 0.405, 0.07, 28, 1, true), TM(0xff8fa6, null, { side: T.DoubleSide }), 0, 0.04, 0, hg); [-1, 1].forEach(sd => { const b2 = add(new T.ConeGeometry(0.05, 0.12, 4), TM(0xff8fa6), 0.3 + sd * 0.05, 0.05, 0.25, hg); b2.rotation.z = sd * Math.PI / 2; }); }
      else { const sg = new T.Group(); sg.position.set(0, 0.36, 0.26); sg.rotation.x = -0.6; head.add(sg); [-1, 1].forEach(sd => { const ln = add(new T.CircleGeometry(0.085, 16), TM(0x1c2030), sd * 0.11, 0, 0.005, sg); ln.scale.set(1.15, 0.85, 1); add(new T.TorusGeometry(0.087, 0.012, 6, 18), TM(0xf2c14e), sd * 0.11, 0, 0.005, sg).scale.set(1.15, 0.85, 1); });
        box(0.05, 0.012, 0.012, TM(0xf2c14e), 0, 0.01, 0.01, sg); }
      if (kind === 'm') for (let i = 0; i < 16; i++) { const a = i / 16 * Math.PI * 2, fr = Math.max(0, Math.cos(a)); add(new T.SphereGeometry(0.042, 8, 6), TM([0xff6b6b, 0xffd36b, 0xff9ad0][i % 3]), Math.sin(a) * (0.22 - fr * 0.06), 0.95 - fr * 0.2, Math.cos(a) * 0.24 + fr * 0.08, inner); }   /* 꽃 목걸이 */
    }
    if (outfit === 'wedding') {   /* 면사포는 없애고 머리 위 작은 장식만 */
      [-0.12, 0, 0.12].forEach((x, i) => add(new T.SphereGeometry(i === 1 ? 0.045 : 0.03, 8, 6), TM(0xfff2c0), x, 0.44 - Math.abs(x) * 0.4, 0.12, head)); }
    const glow = add(new T.CircleGeometry(0.62, 24), new T.MeshBasicMaterial({ color: L.ring, transparent: true, opacity: 0.25, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -4, polygonOffsetUnits: -4 }), 0, 0.075, 0, g); glow.renderOrder = 2;
    glow.rotation.x = -Math.PI / 2;
    const tag = document.createElement('div'); tag.className = 'tag'; labels.appendChild(tag);
    const bub = document.createElement('div'); bub.className = 'bubble'; bub.hidden = true; labels.appendChild(bub);
    const stat = document.createElement('div'); stat.className = 'stat'; stat.hidden = true; labels.appendChild(stat);
    let curFace = 'normal';
    const setFace = ex => { if (ex === curFace) return; curFace = ex; faceM.map = faceTex(look, ex); faceM.needsUpdate = true; };
    const cat = catModel(); g.add(cat); cat.visible = false;
    return { kind: look, outfit, g, inner, head, legs, arms, tag, bub, stat, setFace, cat, blinkAt: performance.now() / 1000 + 2 + Math.random() * 3,
      pos: new T.Vector3(), tgt: new T.Vector3(), rot: 0, walk: 0, moving: false, floor: 0, sit: false, act: null, actT: 0, bubT: 0, hasTgt: false };
  }
  function swapKind(a, kind, outfit) { const b = avatar(kind, outfit === undefined ? a.outfit : outfit); sc.remove(a.g); a.tag.remove(); a.bub.remove(); a.stat.remove();
    ['pos', 'tgt'].forEach(k => b[k].copy(a[k])); ['rot', 'rotT', 'id', 'floor', 'sit', 'lie', 'cuddle', 'scope', 'bath', 'hasTgt', 'act', 'actT', 'liftBy', 'hugTo', 'preOut', 'faint', 'seat', 'st'].forEach(k => { b[k] = a[k]; }); return b; }
  let meA = avatar(o.kind || 'm'); meA.tag.classList.add('me');
  meA.pos.set((Math.random() - 0.5) * 3, 0, 11); meA.tgt.copy(meA.pos); meA.rot = Math.PI;
  const others = new Map();

  /* 말풍선·동작 */
  const SAY = { fix: '뚝딱뚝딱 🔨', catpet: '골골골~ 😻', dance: '♪ ♬', wave: '안녕!', laugh: 'ㅋㅋㅋㅋ', hit: '퍽!', hurt: '아야!', sit: '', pet: '크리스피 착하다~', cry: '엉엉 ㅠㅠ', angry: '흥! 💢', fly: '', spin: '빙글빙글~', lifted: '꺄아~!', throw: '크리스피, 물어와!', snow: '받아라!', feed: '크리스피 밥 먹자~', snowhit: '앗 차가워!', cat: '야옹~ 🐱', hug: '강민성~♥', hugged: '♥', kiss: '쪽♥', kissed: '♥///♥', bath: '따뜻해~' };
  function say(a, text, sec, chat) { if (!text) return; a.bub.textContent = text; a.bub.classList.toggle('chat', !!chat); a.bub.hidden = false; a.bubT = performance.now() / 1000 + (sec || 2.2); }
  function chat(text) { text = String(text || '').trim().slice(0, 80); if (!text) return false; say(meA, text, 6, true); myAct = { k: 'say', t: Date.now(), to: text }; lastSent = ''; return true; }
  const DRINKS = { ion: { c: 0x3f9fd8, say: '캬~ 갈증 해소!' }, banana: { c: 0xffd36b, say: '바나나우유 달달해~' }, coffee: { c: 0x6e4a30, say: '카페인 충전 완료!' }, wine: { c: 0x7a1f2e, say: '말벡 한 잔 🍷 향 좋다~', prop: 'wine' }, latte: { c: 0xf4efe7, say: '갓 내린 커피 최고 ☕', prop: 'mug' } };
  const HOME_DRINK = { wine: 1, latte: 1 };
  /* 안기기 → 고양이 변신: 안긴 사람을 끈으로 묶어 끌고 다님 (날기와 같은 6초) */
  const catDur = a => a.catLong ? DUR.fly + 1.3 : DUR.cat;   /* 끌고 다니는 시간 = 안고 날기 시간과 같게 + 끝나면 1.3초 제자리에서 숨 고르기 */
  function dragLeader(v) { const t = performance.now() / 1000; for (const x of [meA, ...others.values()]) if (x !== v && x.act === 'cat' && x.catLong && x.hugTo === v && t - x.actT < DUR.fly) return x; return null; }
  const ropeM = new T.MeshStandardMaterial({ color: 0xd2453a, roughness: 0.7 }), ropeG = new T.CylinderGeometry(0.022, 0.022, 1, 6), UPV = new T.Vector3(0, 1, 0), rp0 = new T.Vector3(), rp1 = new T.Vector3();
  function play(a, k) { if (k === 'light') { setFire(true); a.act = 'laugh'; a.actT = performance.now() / 1000; say(a, '불 붙었다! 🔥', 2.4); return; } a.act = k; a.actT = performance.now() / 1000; if (k === 'hug') a.hugT = a.actT; if (k === 'cat') a.catLong = !!(a.hugTo && a.actT - (a.hugT || -99) < DUR.hug + 3); say(a, k === 'drink' ? (DRINKS[a._arg] || DRINKS.ion).say : SAY[k], k === 'dance' || k === 'cry' ? 3 : k === 'drink' ? 2.6 : 2);
    if (a.canM) { a.arms[1].remove(a.canM); a.canM = null; }
    if (k === 'drink') { const D = DRINKS[a._arg] || DRINKS.ion; let cm;
      if (D.prop === 'wine') { cm = new T.Group(); cm.position.set(0, -0.5, 0.1); a.arms[1].add(cm); add(new T.CylinderGeometry(0.07, 0.035, 0.12, 12, 1, true), new T.MeshStandardMaterial({ color: 0xeef6fa, transparent: true, opacity: 0.45, side: T.DoubleSide }), 0, 0.08, 0, cm); add(new T.CylinderGeometry(0.06, 0.035, 0.07, 12), M(0x7a1f2e), 0, 0.05, 0, cm); add(new T.CylinderGeometry(0.01, 0.01, 0.12, 6), M(0xeef6fa), 0, -0.04, 0, cm); add(new T.CylinderGeometry(0.05, 0.05, 0.01, 12), M(0xeef6fa), 0, -0.1, 0, cm); }
      else if (D.prop === 'mug') { cm = new T.Group(); cm.position.set(0, -0.5, 0.1); a.arms[1].add(cm); add(new T.CylinderGeometry(0.07, 0.065, 0.14, 14), M(0xf4efe7), 0, 0, 0, cm); add(new T.CylinderGeometry(0.06, 0.06, 0.01, 14), M(0x6e4a30), 0, 0.068, 0, cm); add(new T.TorusGeometry(0.035, 0.012, 6, 12), M(0xf4efe7), 0.08, 0, 0, cm); }
      else cm = add(new T.CylinderGeometry(0.07, 0.07, 0.22, 12), M(D.c), 0, -0.5, 0.1, a.arms[1]);
      a.canM = cm; if (o.sfx && a === meA) o.sfx('sip'); } if (k !== 'hurt' && k !== 'snowhit') { a.sit = false; a.lie = false; }
    if (o.sfx && (a === meA || a.floor === meA.floor)) { if (k === 'dance') o.sfx('dance'); else if (k === 'fly' || k === 'spin') o.sfx('whee'); else if (k === 'snowhit' && a === meA) o.sfx('splat'); else if (k === 'cat') o.sfx('meow'); }
    if (k === 'hug' || k === 'hugged' || k === 'kiss' || k === 'kissed') hearts3(a);
    if (k === 'cat' && a.floor === 0 && !insideHouse(a.pos.x, a.pos.z)) { dogBark(); dogBub.textContent = '멍멍! 고양이다!'; } }
  const DUR = { fix: 1.8, catpet: 3.4, dance: 3.2, wave: 2.2, laugh: 2.2, hit: 0.7, hurt: 1.0, pet: 3.0, cry: 3.2, angry: 2.6, fly: 6, spin: 3.6, lifted: 3.6, throw: 0.8, snow: 0.7, feed: 2.2, snowhit: 1.0, cat: 5, hug: 3, hugged: 3, kiss: 2.6, kissed: 2.6, drink: 2.6 };
  let myAct = null;
  function act(k, arg) {
    const now = performance.now() / 1000;
    if (k === 'catpet') { if (meA.floor !== 0) return false; meA.rot = Math.atan2(CAT.x - meA.pos.x, CAT.z + 3 - meA.pos.z); }
    if (k === 'drink') { if (!onBeachX(meA.pos.z) && !HOME_DRINK[arg]) return false; meA._arg = DRINKS[arg] ? arg : 'ion'; }
    let to = null;
    if (k === 'hit') { let best = 3.2; others.forEach((a, key) => { if (a.floor !== meA.floor) return; const d = a.pos.distanceTo(meA.pos); if (d < best) { best = d; to = key; } });
      if (to) { const a = others.get(to); meA.rot = Math.atan2(a.pos.x - meA.pos.x, a.pos.z - meA.pos.z); play(a, 'hurt'); kick = { a, t: now }; } }
    if (k === 'wave' || k === 'dance' || k === 'laugh') { let best = 6, near = null; others.forEach(a => { const d = a.pos.distanceTo(meA.pos); if (a.floor === meA.floor && d < best) { best = d; near = a; } }); if (near) meA.rot = Math.atan2(near.pos.x - meA.pos.x, near.pos.z - meA.pos.z); }
    if (meA.kind === 'g' && !['dance', 'wave', 'laugh', 'cry', 'angry', 'hit', 'throw', 'snow', 'feed', 'pet', 'say', 'drink', 'light', 'catpet', 'fix'].includes(k)) return false; // 손님은 기본 행동만
    if (k === 'kiss') { if (meA.kind !== 'm' && meA.kind !== 'f') return false; const want = meA.kind === 'm' ? 'f' : 'm'; let best = 3.5; others.forEach((a, key) => { if (a.floor !== meA.floor || a.kind !== want || a.lie || a.bath) return; const d = a.pos.distanceTo(meA.pos); if (d < best) { best = d; to = key; } });
      if (!to) return null; const a = others.get(to), dv = v3.copy(meA.pos).sub(a.pos); dv.y = 0; if (dv.length() < 0.01) dv.set(0, 0, 1); dv.normalize();
      meA.sit = false; meA.lie = false; meA.pos.copy(a.pos).addScaledVector(dv, 0.62); meA.tgt.copy(meA.pos); meA.hasTgt = false; meA.rot = Math.atan2(a.pos.x - meA.pos.x, a.pos.z - meA.pos.z); meA.hugTo = a; play(a, 'kissed'); a.rot = Math.atan2(meA.pos.x - a.pos.x, meA.pos.z - a.pos.z); }
    if (k === 'fly' && meA.kind !== 'm') return false;
    if (k === 'cat' && meA.kind !== 'f') return false;
    if (k === 'hug') { if (meA.kind !== 'f') return false; let best = 3.5; others.forEach((a, key) => { if (a.floor !== meA.floor || a.kind !== 'm' || a.lie) return; const d = a.pos.distanceTo(meA.pos); if (d < best) { best = d; to = key; } });
      if (!to) return null; const a = others.get(to), dv = v3.copy(meA.pos).sub(a.pos); dv.y = 0; if (dv.length() < 0.01) dv.set(0, 0, 1); dv.normalize();
      meA.pos.copy(a.pos).addScaledVector(dv, 0.5); meA.rot = Math.atan2(a.pos.x - meA.pos.x, a.pos.z - meA.pos.z); meA.hugTo = a; play(a, 'hugged'); a.rot = Math.atan2(meA.pos.x - a.pos.x, meA.pos.z - a.pos.z); }
    if (k === 'spin') { if (meA.kind !== 'm') return false; let best = 3.2; others.forEach((a, key) => { if (a.floor !== meA.floor || a.kind !== 'f' || a.lie) return; const d = a.pos.distanceTo(meA.pos); if (d < best) { best = d; to = key; } });
      if (!to) return null; const a = others.get(to); meA.rot = Math.atan2(a.pos.x - meA.pos.x, a.pos.z - meA.pos.z); a.liftBy = meA; play(a, 'lifted'); }
    if (k === 'throw') { if (meA.floor !== 0 || insideHouse(meA.pos.x, meA.pos.z)) return false;
      const p = new T.Vector3(meA.pos.x + Math.sin(meA.rot) * 7, 0, meA.pos.z + Math.cos(meA.rot) * 7); resolve(p, 0, 0.4); if (insideHouse(p.x, p.z)) p.z = -4;
      to = p.x.toFixed(1) + ',' + p.z.toFixed(1); throwBall(meA, p.x, p.z); }
    if (k === 'snow') { if (meA.floor !== 0) return false; let best = 12, tgtA = null; others.forEach((a, key) => { if (a.floor !== 0) return; const d = a.pos.distanceTo(meA.pos); if (d < best) { best = d; to = key; tgtA = a; } });
      if (tgtA) meA.rot = Math.atan2(tgtA.pos.x - meA.pos.x, tgtA.pos.z - meA.pos.z); throwSnow(meA, tgtA); }
    if (k === 'feed') { if (meA.floor !== 0 || onBeachX(meA.pos.z)) return false; meA.rot = Math.atan2(BOWL.x - meA.pos.x, BOWL.z - meA.pos.z); dogEat(); }
    meA.hasTgt = false; meA.tgt.copy(meA.pos);
    play(meA, k); myAct = { k, t: Date.now(), to: k === 'drink' ? meA._arg : to }; lastSent = '';
    return k === 'hit' ? to : (to || true);
  }
  let kick = null;
  const bedSlot = kd => new T.Vector3(kd === 'f' ? 9.05 : 7.95, 0, -13.15);
  function lie(v) {
    if (v) { meA.floor = 0; meA.pos.copy(bedSlot(meA.kind)); meA.tgt.copy(meA.pos); meA.hasTgt = false; meA.rot = 0; meA.sit = false; meA.lie = true; }
    else { meA.lie = false; meA.cuddle = false; meA.pos.set(8.3, 0, -11.9); meA.tgt.copy(meA.pos); }
    lastSent = '';
  }
  function pet() {
    if (meA.floor !== 0) return false;
    if (meA.pos.distanceTo(dog.pos) > 2.6) return false;
    meA.rot = Math.atan2(dog.pos.x - meA.pos.x, dog.pos.z - meA.pos.z);
    dog.mode = 'pet'; dog.follow = meA; dog.t = 0; dog.tgt.copy(dog.pos);
    const toMe = v3.copy(meA.pos).sub(dog.pos); if (toMe.length() > 1.1) { dog.tgt.copy(meA.pos).addScaledVector(toMe.normalize(), -0.9); }
    act('pet'); dogBub.textContent = '헥헥 ♥'; dogBub.hidden = false; barkT = performance.now() / 1000 + 2;
    return true;
  }
  function scope(v) {
    if (v) { meA.floor = 2; meA.pos.set(1.45, 0, -12.45); meA.tgt.copy(meA.pos); meA.hasTgt = false; meA.rot = Math.atan2(2.1 - 1.45, -12.3 + 12.45); meA.scope = true; meA.sit = false; meA.lie = false; }
    else meA.scope = false;
    lastSent = '';
  }
  const BATH_BACK = [-9.0, -14.95, 0], BATH_FRONT = [-9.0, -13.65, Math.PI];   /* 먼저 들어간 사람은 안쪽(화면을 봄), 두 번째는 앞쪽(마주 봄) */
  const bathSlot = () => ([...others.values()].some(a => a.bath && a.pos.z < -14.3) ? BATH_FRONT : BATH_BACK);
  function cuddle() { if (!meA.lie || ![...others.values()].some(a => a.lie)) return false; meA.cuddle = true; hearts3(meA); say(meA, '꼬옥 ♥', 2); lastSent = ''; return true; }
  /* 욕조 옆에 널브러진 옷: 벗기 전 옷 색으로 상의·하의·양말/신발을 아무렇게나 */
  const PILE = { pj: k => [LOOK[k].cloth, LOOK[k].cloth, k === 'f' ? 0xfff0f3 : 0xf3eee6], casual: k => [k === 'm' ? 0x7d8fcf : 0xf2b8c6, 0x34507a, 0xf4f4f4], reddress: () => [0xc0283a, null, 0xc0283a], tux: () => [0x1e1e26, 0x1e1e26, 0x111114],
    wedding: () => [0xfffaf2, null, 0xffffff], santa: () => [0xd0202e, 0xd0202e, 0x1c1a1e], hanbok: k => [k === 'm' ? 0x86c9b4 : 0xffe27a, k === 'm' ? 0x2e3f6e : 0xe8506a, 0xf6f6f2], running: k => [k === 'm' ? 0x2f6fd0 : 0xff8fb0, k === 'm' ? 0x1c1f28 : 0x2a2a36, k === 'm' ? 0xff6b3d : 0x8fd3ff],
    hiking: k => [k === 'm' ? 0xe8643c : 0x3fa7b0, k === 'm' ? 0x45503f : 0x3a3f4f, 0x6b4a33], beach: k => [k === 'm' ? 0x2f7fc8 : 0xfffaf0, k === 'm' ? 0xe8d2a8 : null, 0x9a6a3a] };
  const piles = new Map();
  function clothesPile(kind, outfit, x, z, flip) { const g = new T.Group(); g.position.set(x, 0, z); g.rotation.y = flip ? 2.2 : -0.6; sc.add(g); const k = kind === 'f' ? 'f' : 'm';
    const [tc, lc, sc2] = (PILE[outfit] || PILE.pj)(k), mat = c => (c && c.isTexture) ? TM(0xffffff, c) : TM(c);
    const top = add(new T.SphereGeometry(0.3, 14, 10), mat(tc), 0, 0.07, 0, g); top.scale.set(1.25, 0.22, 0.95); top.rotation.y = 0.4;   /* 구겨진 상의 */
    [-1, 1].forEach(sd => { const sl = add(new T.CylinderGeometry(0.07, 0.08, 0.42, 8), mat(tc), sd * 0.3, 0.05, sd * 0.12, g); sl.rotation.set(Math.PI / 2, 0, sd * 0.9 + 0.3); sl.scale.z = 0.6; });
    if (lc != null) [-1, 1].forEach(sd => { const lg = add(new T.CylinderGeometry(0.09, 0.08, 0.6, 8), mat(lc), 0.35 + sd * 0.1, 0.05, 0.38 + sd * 0.12, g); lg.rotation.set(Math.PI / 2, 0, 1.1 + sd * 0.25); lg.scale.z = 0.55; });
    else { const dr = add(new T.CylinderGeometry(0.12, 0.36, 0.5, 12), mat(tc), 0.3, 0.06, 0.4, g); dr.rotation.set(Math.PI / 2, 0, 1.3); dr.scale.z = 0.35; }
    [[-0.42, 0.45, 0.4], [-0.25, 0.62, -0.7]].forEach(([x2, z2, r]) => { const sh = add(new T.SphereGeometry(0.1, 10, 8), TM(sc2), x2, 0.05, z2, g); sh.scale.set(0.9, 0.55, 1.6); sh.rotation.y = r; });
    return g; }
  function pileTick() { const all = [meA, ...others.values()]; all.forEach(a => { let p = piles.get(a); const want = a.bath && a.outfit === 'bare' && a.preOut;
      if (want && (!p || p.userData.k !== a.preOut + a.kind)) { if (p) sc.remove(p); const front = a.pos.z > -14.3; p = clothesPile(a.kind, a.preOut, -6.95, front ? -12.9 : -14.9, front); p.userData.k = a.preOut + a.kind; piles.set(a, p); }
      if (p) p.visible = !!want; });
    piles.forEach((p, a) => { if (!all.includes(a)) { sc.remove(p); piles.delete(a); } }); }
  function bath(v) {
    if (v && meA.outfit !== 'bare') { const pre = meA.outfit; meA = swapKind(meA, meA.kind, 'bare'); meA.tag.classList.add('me'); meA.preOut = pre; }
    if (!v && meA.outfit === 'bare') { const pre = meA.preOut || 'pj'; meA = swapKind(meA, meA.kind, pre); meA.tag.classList.add('me'); }
    if (v) { const bs = bathSlot(meA.kind); meA.floor = 0; meA.pos.set(bs[0], 0, bs[1]); meA.tgt.copy(meA.pos); meA.hasTgt = false; meA.rot = bs[2]; meA.sit = false; meA.lie = false; meA.bath = true; say(meA, SAY.bath, 2); }
    else { meA.bath = false; meA.pos.set(-7.9, 0, -13.4); meA.tgt.copy(meA.pos); }
    lastSent = '';
  }
  /* 앉을 수 있는 소파: 자리·앉은 방향·일어설 곳·앉았을 때 보이는 시야 */
  const SEATS = {
    sofa: { f: 0, slots: [[-6.15, -8.25], [-6.15, -8.95], [-6.15, -7.6], [-6.15, -9.6]], rot: -Math.PI / 2, stand: [-5.35, -8.6], cam: [-5.0, 2.45, -8.6], look: [-9.4, 0.95, -8.6] },
    arm: { f: 1, slots: [[-4.26, -12.22]], rot: Math.atan2(-0.921, -0.389), stand: [-5.3, -12.6], cam: [-3.45, 3.0, -11.27], look: [-7.7, 0.55, -13.5], fov: 74 },
    attic: { f: 2, slots: [[0.8, -15.05], [1.6, -15.05]], rot: 0, stand: [1.2, -14.25], cam: [-0.9, 2.0, -11.8], look: [1.3, 0.5, -15.0], fov: 74 },
    fire: { f: 0, slots: [[-10.85, 15.15], [-9.15, 15.15]], rot: Math.PI, stand: [-10, 16.0], cam: [-10, 2.3, 17.6], look: [-10, 0.8, 11.6], fov: 62 },
    roofbench: { f: 2, slots: [[-0.42, -6.67], [0.42, -6.67]], rot: 0, stand: [0, -7.6], cam: [0, 4.1, -9.4], look: [0, -5.6, 8.0], fov: 64 },
    bench: { f: 0, slots: [[-5.62, 13.72], [-4.78, 13.72]], rot: Math.PI, stand: [-5.2, 12.8], cam: [-5.2, 3.3, 16.1], look: [-1.0, 1.2, 2.0], fov: 70 } };
  if (BEACH) { Object.assign(SEATS, BEACH.SEATS); BEACH.ZONES.forEach(z => ZONES.push(z)); }
  /* ───── 널뛰기 ───── 박자는 두 사람 다 시계(Date.now) 기준이라 따로 맞추지 않아도 같이 움직임 */
  const NV = new T.Vector3();
  /* ───── 하트나무 그네 ───── 점점 높이 → 앞으로 갈 때 '탁' 놓으면 바다까지 날아가 풍덩 */
  let SWS = null; const SWW = 2.35, SWMAX = 1.2, SPL = [];
  const swCodeNow = () => Math.floor(Date.now() / 10) % 100000;
  const swPhi = (el, amp) => ({ phi: amp * Math.sin(SWW * el), fw: Math.cos(SWW * el) > 0, amp, s: Math.sin(SWW * el) });
  const swMe = () => swPhi(swElapsed(SWS.code), SWS.amp);
  const swElapsed = code => (((swCodeNow() - code) % 100000) + 100000) % 100000 / 100;
  function swSeatPos(phi) { const W = NEWY.sw; return new T.Vector3(W.piv.x, W.piv.y - W.Lr * Math.cos(phi), W.piv.z + W.Lr * Math.sin(phi)); }
  function swingOn() { const W = NEWY.sw; if (!W || !W.ok) return 'small'; if ([...others.values()].some(a => a.swCode != null || a.swFly)) return 'busy';
    if (meA.seat) seat(null); if (meA.neol) neolOff(); meA.sit = meA.lie = meA.bath = meA.scope = false; meA.hasTgt = false;
    SWS = { ph: 'swing', code: swCodeNow(), hint: false, amp: 0.08, ampT: 0.08 }; lastSent = ''; say(meA, '맨 아래 지날 때마다 발을 굴러요 🦵', 2.2); return 'ok'; }
  function swingPump() { if (!SWS || SWS.ph !== 'swing') return; const st = swMe();
    if (Math.abs(st.s) < 0.55 && SWS.lastPass !== Math.round(swElapsed(SWS.code) * SWW / Math.PI)) { SWS.lastPass = Math.round(swElapsed(SWS.code) * SWW / Math.PI); SWS.ampT = Math.min(SWMAX, SWS.ampT + 0.16); if (o.sfx) o.sfx('ding'); if (Math.random() < 0.5) say(meA, ['영차!', '하나!', '더 높이~', '으쌰!'][Math.floor(Math.random() * 4)], 0.8); }
    else { SWS.ampT = Math.max(0.05, SWS.ampT - 0.04); if (o.sfx) o.sfx('oops'); say(meA, '맨 아래를 지날 때! 🦵', 0.9); } lastSent = ''; }
  function swingOff() { if (!SWS || SWS.ph !== 'swing') return; const W = NEWY.sw; SWS = null; meA.pos.set(W.piv.x, 0, W.piv.z - 0.9); meA.tgt.copy(meA.pos); meA.rot = 0; lastSent = ''; snapCam = true; }
  function swingRelease() { if (!SWS || SWS.ph !== 'swing') return; const st = swMe(), S = swSeatPos(st.phi);
    const good = st.amp >= SWMAX * 0.92 && st.fw && st.phi > 0.25;
    const E = good ? new T.Vector3(7.5, -0.15, 84) : new T.Vector3(S.x, 0, Math.min(16, S.z + 2.6 + st.amp * 1.5));   /* 영일대(누각, z≈58~68) 너머 먼 바다까지 */
    meA.pos.set(S.x, 0, S.z); meA.tgt.copy(meA.pos);
    SWS = { ph: 'fly', good, t: 0, code: swCodeNow(), D: good ? 4.6 : 0.9, S: new T.Vector3(S.x, S.y - 0.45, S.z), E, Hm: good ? 34 : 1.2 };
    say(meA, good ? '바다로~~! 🌊' : '앗…! 조금 더 높이 올라가서 놔야 해', good ? 1.8 : 2.2); if (o.sfx) o.sfx(good ? 'whee' : 'throw'); lastSent = ''; }
  function splash(at) { for (let k = 0; k < 22; k++) { const m = add(new T.SphereGeometry(0.12 + Math.random() * 0.12, 8, 6), new T.MeshBasicMaterial({ color: k % 3 ? 0xffffff : 0xbfe8ff, transparent: true, opacity: 0.95 }), at.x, 0.1, at.z);
      const a = Math.random() * Math.PI * 2, sp = 1.5 + Math.random() * 3; SPL.push({ m, v: new T.Vector3(Math.cos(a) * sp, 4 + Math.random() * 5, Math.sin(a) * sp), t: 0 }); }
    const rg = flat(add(new T.RingGeometry(0.3, 0.6, 32), new T.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0.8, side: T.DoubleSide }), at.x, 0.02, at.z)); SPL.push({ m: rg, ring: true, t: 0 }); }
  function swingFrame(dt) { const W = NEWY.sw; if (!W) return;
    for (let i = SPL.length - 1; i >= 0; i--) { const P = SPL[i]; P.t += dt; if (P.ring) { P.m.scale.setScalar(1 + P.t * 6); P.m.material.opacity = Math.max(0, 0.8 - P.t * 0.6); }
      else { P.v.y -= 14 * dt; P.m.position.addScaledVector(P.v, dt); P.m.material.opacity = Math.max(0, 0.95 - P.t * 0.8); }
      if (P.t > 1.4) { sc.remove(P.m); P.m.geometry.dispose(); P.m.material.dispose(); SPL.splice(i, 1); } }
    let phi = 0; const rider = [...others.values()].find(a => a.swCode != null);
    if (SWS && SWS.ph === 'swing') { SWS.ampT = Math.max(0.05, SWS.ampT - 0.018 * dt); SWS.amp += (SWS.ampT - SWS.amp) * Math.min(1, dt * 2.5); const st = swMe(); phi = st.phi; if (st.amp < SWMAX * 0.9) SWS.hint = false; if (st.amp >= SWMAX * 0.92 && !SWS.hint) { SWS.hint = true; say(meA, '최고 높이! 앞으로 갈 때 탁 놓기! ✨', 2.5); } }
    else if (rider) phi = swPhi(swElapsed(rider.swCode), rider.swAmpS || 0).phi;
    W.g.rotation.x = -phi;
    if (SWS && SWS.ph === 'fly') { SWS.t += dt; if (SWS.t >= SWS.D) { const E = SWS.E, good = SWS.good; SWS = null; meA.pos.set(E.x, 0, E.z); meA.tgt.copy(meA.pos); meA.hasTgt = false; meA.rot = 0; lastSent = '';
        if (good) { splash(E); if (o.sfx) o.sfx('splash'); say(meA, '풍덩! 🌊💦', 2.2); if (o.swingDive) o.swingDive(); } else { play(meA, 'hurt'); if (o.sfx) o.sfx('thud'); say(meA, '쿵! 😵', 1.2); } } } }
  function flyAt(F, u) { const Q = F.S.clone().lerp(F.E, u); Q.y += 4 * F.Hm * u * (1 - u); return { Q, rx: F.good ? (u < 0.7 ? -u / 0.7 * Math.PI * 4 : 2.0 * Math.min(1, (u - 0.7) / 0.2)) : 0.4 }; }
  function swingPlace(a, isMe, dt) { const W = NEWY.sw; a.swOn = false; a.swDive = false; if (!W) return false;
    if (isMe && SWS && SWS.ph === 'swing') { const phi = swMe().phi, P = swSeatPos(phi); a.swOn = true;
      a.g.rotation.order = 'YXZ'; a.g.position.set(P.x, P.y - 0.42, P.z); a.rot = 0; a.g.rotation.set(-phi, 0, 0); a.pos.set(P.x, 0, P.z); a.tgt.copy(a.pos); a.moving = false; return true; }
    if (isMe && SWS && SWS.ph === 'fly') { const u = Math.min(1, SWS.t / SWS.D), F = flyAt(SWS, u);
      a.g.rotation.order = 'YXZ'; a.g.position.copy(F.Q); a.rot = 0; a.swDive = SWS.good; a.g.rotation.set(F.rx, 0, 0); a.tgt.copy(a.pos); a.moving = false; return true; }   /* 날아가는 동안 내 위치(보내는 값)는 출발점 그대로: 상대도 같은 궤적을 그려 줌 */
    if (!isMe && a.swCode != null) { a.swAmpS = (a.swAmpS || 0) + ((a.swAmp || 0) - (a.swAmpS || 0)) * Math.min(1, dt * 3); const phi = swPhi(swElapsed(a.swCode), a.swAmpS).phi, P = swSeatPos(phi); a.swOn = true;
      a.g.rotation.order = 'YXZ'; a.g.position.set(P.x, P.y - 0.42, P.z); a.rot = 0; a.g.rotation.set(-phi, 0, 0); a.moving = false; return true; }
    if (!isMe && a.swFly) { const F = a.swFly, u = swElapsed(F.code) / F.D;
      if (u >= 1 || u < 0) { if (F.good && a.swSplash !== F.code) { a.swSplash = F.code; splash(F.E); if (o.sfx && meA.pos.distanceTo(F.E) < 60) o.sfx('splash'); } a.pos.set(F.E.x, 0, F.E.z); return false; }
      const P = flyAt(F, u); a.swDive = F.good; a.g.rotation.order = 'YXZ'; a.g.position.copy(P.Q); a.rot = 0; a.g.rotation.set(P.rx, 0, 0); a.pos.set(P.Q.x, 0, P.Q.z); a.moving = false; return true; }
    return false; }
  function neolEnd(side) { return NEWY.neol.g.localToWorld(NV.set(side * 1.5, 0, 0)).clone(); }
  function neolEndY(side) { const th = NEWY.neol.piv.rotation.z, k = NEWY.neol.g.scale.y; return (0.6 + side * 1.5 * Math.sin(th) + 0.065) * k; }
  function neolSideOf(x, z) { const l = NEWY.neol.g.worldToLocal(NV.set(x, 0, z)); return l.x >= 0 ? 1 : -1; }
  /* 구르는 힘(0~5)별 높이 — 5단계면 하늘의 달 높이(약 48m)까지 → 달에 닿으면 둘이 달 위에서 웃는 장면 */
  const NEOLH = [0.4, 1.5, 4, 9, 20, 48], NEOLTOP = 48;
  const NS = { landHi: -1, okHi: -9, cheerHi: -1, lastDown: 0 };
  function neolRiders() { return [meA, ...others.values()].filter(a => a.neol && a.floor === 0); }
  function neolOn() { if (!NEWY.neol) return false; const taken = [...others.values()].filter(a => a.neol).map(a => a.neol);
    let side = neolSideOf(meA.pos.x, meA.pos.z); if (taken.includes(side)) side = -side; if (taken.includes(side)) return false;
    if (meA.seat) seat(null); meA.sit = false; meA.lie = false; meA.bath = false; meA.scope = false; meA.hasTgt = false; meA.neol = side; meA.neolPow = 1; NS.okHi = -9;
    const e = neolEnd(side); meA.pos.set(e.x, 0, e.z); meA.tgt.copy(meA.pos); lastSent = '';
    say(meA, taken.length ? '간다~! 🪵' : '반대편에 누가 올라와 줘~ 🙂', 2.2); return true; }
  function neolOff() { if (!meA.neol) return; const e = NEWY.neol.g.localToWorld(NV.set(meA.neol * 2.3, 0, 0)); meA.neol = 0; meA.neolAir = 0; meA.pos.set(e.x, 0, e.z); meA.tgt.copy(meA.pos); lastSent = ''; }
  function neolFrame() { const N = NEWY.neol; if (!N) return; const R = neolRiders(), two = R.some(a => a.neol === 1) && R.some(a => a.neol === -1);
    R.concat([meA]).forEach(a => { a.neolAir = 0; a.neolCrouch = 0; });
    if (!two) { const ds = R.length ? R[0].neol : -1; N.piv.rotation.z += (-0.13 * ds - N.piv.rotation.z) * 0.15; N.active = false; return; }
    const T0 = Date.now() / 1000 / N.half, hi = Math.floor(T0), u = T0 - hi, down = hi % 2 ? 1 : -1, sm = Math.min(1, u / 0.12), e2 = sm * sm * (3 - 2 * sm);
    N.piv.rotation.z = 0.13 * down * (1 - 2 * e2); N.active = true; N.hi = hi; N.u = u; N.down = down;
    const pusher = R.find(a => a.neol === down), flyer = R.find(a => a.neol === -down), H = NEOLH[pusher.neolPow | 0] || 0.4;
    flyer.neolAir = H * Math.sin(Math.PI * u); pusher.neolCrouch = u < 0.25 ? Math.sin(u / 0.25 * Math.PI) : 0;
    if (NS.lastDown !== hi) { NS.lastDown = hi; if (o.sfx && meA.floor === 0 && meA.pos.distanceTo(N.g.position) < 16) { o.sfx('thud'); setTimeout(() => o.sfx('boing'), 40); }
      /* 내가 착지한 박자에 안 굴렀으면 힘이 조금 빠짐 */
      if (meA.neol && down === -meA.neol && NS.okHi !== hi - 1 && meA.neolPow > 0) { meA.neolPow--; lastSent = ''; } }
    if (meA.neol === -down && H > 1.5 && u > 0.4 && NS.cheerHi !== hi) { NS.cheerHi = hi; say(meA, H >= NEOLTOP ? '최고 높이! 🌤' : ['꺄아~! 🎐', '하늘이 보여!', '우와 높다!'][hi % 3], 1.4); }
    if (meA.neol && H >= NEOLTOP && u > 0.42 && u < 0.6 && NS.moonHi !== hi && performance.now() - (NS.moonAt || -1e9) > 20000) { NS.moonHi = hi; NS.moonAt = performance.now(); moonScene(); } }
  /* ───── 달 장면 (3D) ─────
     달에 닿으면 하얗게 번쩍 → 달 표면 위에서 민성·도경(게임 속 온몸 캐릭터)이 떡메를 들고 번갈아 떡방아를 찧는 짧은 애니메이션.
     떡메 동작: 내려친 자세 → 천천히 머리 위로 들어 올림 → 잠깐 멈춤(힘 모으기) → 가속하며 내리침, 몸 숙이기·무릎 굽히기·떡 찌그러짐·쌀가루 튐 */
  let MOON = null;
  function moonScene() { if (MOON) return; if (o.sfx) o.sfx('top');
    const MS = new T.Scene(), MC = new T.PerspectiveCamera(42, W / Math.max(1, H2), 0.1, 600), own = [];
    const keep = m => { own.push(m); return m; };
    const cvTex = (w, h, f) => { const c = document.createElement('canvas'); c.width = w; c.height = h; f(c.getContext('2d'), w, h); const tx = new T.CanvasTexture(c); own.push(tx); return tx; };
    /* 하늘: 남색 그라데이션 돔 + 별 */
    MS.add(keep(new T.Mesh(new T.SphereGeometry(300, 32, 16), new T.MeshBasicMaterial({ side: T.BackSide, fog: false, map: cvTex(8, 256, (g, w, h) => { const gr = g.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, '#04061a'); gr.addColorStop(0.45, '#0c1440'); gr.addColorStop(0.52, '#1f2a6e'); gr.addColorStop(1, '#05071c'); g.fillStyle = gr; g.fillRect(0, 0, w, h); }) }))));
    { const n = 1400, pa = new Float32Array(n * 3); for (let k = 0; k < n; k++) { const u = Math.random() * 2 - 1, a = Math.random() * 6.283, r0 = Math.sqrt(1 - u * u); pa.set([Math.cos(a) * r0 * 250, Math.abs(u) * 250 - 20, Math.sin(a) * r0 * 250], k * 3); }
      const gg = new T.BufferGeometry(); gg.setAttribute('position', new T.BufferAttribute(pa, 3)); var STARM = new T.PointsMaterial({ color: 0xffffff, size: 1.6, sizeAttenuation: false, transparent: true, opacity: 0.9, fog: false }); MS.add(keep(new T.Points(gg, STARM))); }
    /* 지구 (우리 집이 저기에) */
    const earth = new T.Group(); earth.position.set(-9, 9.5, -24); MS.add(earth);
    earth.add(keep(new T.Mesh(new T.SphereGeometry(2.6, 40, 28), new T.MeshStandardMaterial({ roughness: 0.6, map: cvTex(512, 256, (g, w, h) => { g.fillStyle = '#2a78d0'; g.fillRect(0, 0, w, h); g.fillStyle = '#4fb865';
      [[80, 90, 70, 45], [200, 150, 55, 70], [330, 80, 90, 40], [430, 170, 50, 30], [150, 60, 30, 20]].forEach(([x, y, a, b]) => { g.beginPath(); g.ellipse(x, y, a, b, x * 0.01, 0, 7); g.fill(); });
      g.fillStyle = 'rgba(255,255,255,.75)'; for (let k = 0; k < 26; k++) { g.beginPath(); g.ellipse(Math.random() * w, Math.random() * h, 20 + Math.random() * 40, 5 + Math.random() * 8, 0, 0, 7); g.fill(); } }) }))));
    earth.add(keep(new T.Mesh(new T.SphereGeometry(2.9, 32, 20), new T.MeshBasicMaterial({ color: 0x7fc4ff, transparent: true, opacity: 0.18, side: T.BackSide }))));
    /* 빛: 은은한 하늘빛 + 따뜻한 주광 + 뒤에서 파란 테두리빛 */
    MS.add(new T.HemisphereLight(0xaabcff, 0x3a3050, 0.6)); const key = new T.DirectionalLight(0xfff0d8, 0.95); key.position.set(-6, 5, 6); MS.add(key);
    const rim = new T.DirectionalLight(0x9ab8ff, 0.7); rim.position.set(2, 4, -8); MS.add(rim);
    /* 달 표면: 큰 구 + 분화구(오목한 그릇 + 살짝 솟은 테두리) */
    { const R0 = 45, gg = new T.SphereGeometry(R0, 160, 80, 0, Math.PI * 2, 0, 0.75), P = gg.attributes.position, v = new T.Vector3(), cr = [];
      for (let k = 0; k < 28; k++) { const a = Math.random() * 6.283, d = k < 4 ? 3 + Math.random() * 4 : 3 + Math.random() * 26; cr.push([Math.cos(a) * d, Math.sin(a) * d, 0.5 + Math.random() * (k < 6 ? 1.6 : 1.0)]); }
      cr.push([3.2, -2.4, 0.7], [-3.6, 1.8, 0.9]);
      for (let k = 0; k < P.count; k++) { v.fromBufferAttribute(P, k); let dh = 0; for (const [cx, cz, rr] of cr) { const d = Math.hypot(v.x - cx, v.z - cz) / rr; if (d < 1.35) dh += d < 1 ? -0.22 * rr * (1 - d * d) : 0.08 * rr * Math.sin((d - 1) / 0.35 * Math.PI); }
        dh += (Math.sin(v.x * 1.7) * Math.cos(v.z * 1.3)) * 0.02; const y = v.y + dh; P.setXYZ(k, v.x, y, v.z); }
      gg.computeVertexNormals(); const gm = keep(new T.Mesh(gg, new T.MeshStandardMaterial({ color: 0xcfc6a8, roughness: 1, map: cvTex(256, 256, (g, w, h) => { g.fillStyle = '#efe6c8'; g.fillRect(0, 0, w, h); for (let k = 0; k < 2200; k++) { g.fillStyle = `rgba(${150 + Math.random() * 60},${140 + Math.random() * 50},${110 + Math.random() * 40},${Math.random() * 0.18})`; g.fillRect(Math.random() * w, Math.random() * h, 2, 2); } }) })));
      gm.material.map.wrapS = gm.material.map.wrapT = T.RepeatWrapping; gm.material.map.repeat.set(10, 10); gm.position.y = -R0; MS.add(gm); }
    const blob = (x, z, r) => { const m = keep(new T.Mesh(new T.CircleGeometry(r, 24), new T.MeshBasicMaterial({ color: 0x3a3020, transparent: true, opacity: 0.28, depthWrite: false }))); m.rotation.x = -Math.PI / 2; m.position.set(x, 0.012, z); MS.add(m); return m; };
    /* 절구 */
    const WOODT = cvTex(256, 256, (g, w, h) => { g.fillStyle = '#9a6536'; g.fillRect(0, 0, w, h); for (let k = 0; k < 60; k++) { g.strokeStyle = `rgba(${90 + Math.random() * 40},${50 + Math.random() * 20},20,.35)`; g.lineWidth = 1 + Math.random() * 2; g.beginPath(); const x = Math.random() * w; g.moveTo(x, 0); g.bezierCurveTo(x + 10, h * 0.3, x - 10, h * 0.7, x + 5, h); g.stroke(); } });
    const WOOD = new T.MeshStandardMaterial({ map: WOODT, roughness: 0.7 }), WOODD = new T.MeshStandardMaterial({ color: 0x5a3418, roughness: 0.8 }), RICE = new T.MeshStandardMaterial({ color: 0xfffbf2, roughness: 0.35 }); own.push(WOOD, WOODD, RICE);
    const mortar = new T.Group(); MS.add(mortar); blob(0, 0, 0.75);
    { const pts = [[0.5, 0], [0.52, 0.06], [0.44, 0.12], [0.36, 0.28], [0.38, 0.42], [0.5, 0.56], [0.55, 0.64], [0.5, 0.66], [0.42, 0.62]].map(([x, y]) => new T.Vector2(x, y));
      mortar.add(keep(new T.Mesh(new T.LatheGeometry(pts, 40), WOOD))); const top = keep(new T.Mesh(new T.CircleGeometry(0.43, 32), WOODD)); top.rotation.x = -Math.PI / 2; top.position.y = 0.6; mortar.add(top);
      [0.1, 0.5].forEach(y => { const bd = keep(new T.Mesh(new T.TorusGeometry(y < 0.3 ? 0.46 : 0.47, 0.018, 8, 40), WOODD)); bd.rotation.x = Math.PI / 2; bd.position.y = y; mortar.add(bd); }); }
    const cake = keep(new T.Mesh(new T.SphereGeometry(0.36, 32, 20), RICE)); cake.position.y = 0.66; mortar.add(cake);
    /* 떡메 */
    const mallet = () => { const m = new T.Group(); const hd = keep(new T.Mesh(new T.CylinderGeometry(0.035, 0.04, 0.95, 10), new T.MeshStandardMaterial({ color: 0xd6a868, roughness: 0.6 }))); hd.position.y = -0.85; m.add(hd);
      const head = keep(new T.Mesh(new T.CylinderGeometry(0.14, 0.14, 0.44, 20), WOOD)); head.rotation.z = Math.PI / 2; head.position.y = -1.36; m.add(head);
      [-0.19, 0.19].forEach(x => { const rg = keep(new T.Mesh(new T.TorusGeometry(0.142, 0.012, 6, 24), WOODD)); rg.rotation.y = Math.PI / 2; rg.position.set(x, -1.36, 0); m.add(rg); }); return m; };
    /* 두 사람: 게임 속 캐릭터 그대로 (옷도 지금 입은 옷) */
    const outOf = k => { const a = [meA, ...others.values()].find(x => x.kind === k); return a ? a.outfit : 'hanbok'; };
    const P2 = ['m', 'f'].map((k, i) => { const a = avatar(k, outOf(k)); sc.remove(a.g); a.tag.remove(); a.bub.remove(); a.stat.remove(); MS.add(a.g);
      const sd = i ? 1 : -1; a.g.position.set(sd * 1.02, 0, -0.98); a.g.rotation.y = Math.atan2(-sd * 1.02, 0.98); a.setFace('happy');   /* 절구 뒤쪽 양옆에서 비스듬히: 카메라에 얼굴이 보이게 */
      const piv = new T.Group(); piv.position.set(0, 0.88, 0.02); a.inner.add(piv); piv.add(mallet()); a.piv = piv; a.sh = blob(sd * 1.02, -0.98, 0.38); a.off = i * 0.5; a.blk = 1 + i; return a; });
    /* 쌀가루·반짝이·하트 */
    const FX = [], HG = keep(new T.ExtrudeGeometry(heartShape, { depth: 0.1, bevelEnabled: true, bevelThickness: 0.06, bevelSize: 0.06, bevelSegments: 3, curveSegments: 10 })); HG.center();
    const burst = () => { for (let k = 0; k < 14; k++) { const m = keep(new T.Mesh(new T.SphereGeometry(0.025 + Math.random() * 0.025, 6, 4), new T.MeshBasicMaterial({ color: k % 4 ? 0xffffff : 0xffe7a0, transparent: true }))); m.position.set((Math.random() - 0.5) * 0.3, 1.0, (Math.random() - 0.5) * 0.3); MS.add(m);
        const a = Math.random() * 6.283, sp = 0.8 + Math.random() * 1.6; FX.push({ m, v: new T.Vector3(Math.cos(a) * sp, 1.8 + Math.random() * 2.2, Math.sin(a) * sp), t: 0, life: 0.9, g: 6 }); } };
    const heartUp = () => { const m = keep(new T.Mesh(HG, new T.MeshStandardMaterial({ color: [0xff5f86, 0xff8fb0, 0xffb3c8][Math.floor(Math.random() * 3)], roughness: 0.4, emissive: 0x401020, transparent: true })));
      m.scale.setScalar(0.18 + Math.random() * 0.1); m.position.set((Math.random() - 0.5) * 2.4, 2.2 + Math.random() * 0.4, (Math.random() - 0.5) * 0.8); MS.add(m); FX.push({ m, v: new T.Vector3(0, 0.55, 0), t: 0, life: 3, g: 0, spin: (Math.random() - 0.5) * 2 }); };
    /* 글자 층: 제목 + 쿵/덕 + 웃음 말풍선 */
    const save = { el: el.style.cssText, hidden: [] };
    [...el.children].forEach(c => { if (c !== cv) { save.hidden.push([c, c.style.visibility]); c.style.visibility = 'hidden'; } });
    el.style.cssText += ';position:fixed;inset:0;z-index:9998;';
    const ov = document.createElement('div'); ov.style.cssText = 'position:absolute;inset:0;z-index:5;pointer-events:auto;cursor:pointer;touch-action:none;font-family:inherit;overflow:hidden';
    ov.innerHTML = `<div style="position:absolute;inset:0;background:#fff;transition:opacity .6s" data-fl></div>
      <div data-tt style="position:absolute;left:0;right:0;top:12%;text-align:center;color:#fff3c8;opacity:0;transition:opacity .8s, transform .8s;transform:translateY(-10px);text-shadow:0 0 18px rgba(255,220,140,.75),0 2px 6px rgba(0,0,0,.5)">
        <div style="font-weight:800;font-size:min(7vw,40px)">🌕 달에서 떡방아 쿵덕쿵!</div><div style="margin-top:6px;font-size:min(4.2vw,20px);opacity:.85">민성 ♥ 도경 · 새해 떡 많이 드세요</div></div>
      <div data-hint style="position:absolute;left:0;right:0;bottom:5%;text-align:center;color:rgba(255,255,255,.6);font-size:13px;opacity:0;transition:opacity .6s">화면을 누르면 돌아가요</div>`;
    el.appendChild(ov); const FL = ov.querySelector('[data-fl]'), TT = ov.querySelector('[data-tt]'), HI = ov.querySelector('[data-hint]');
    requestAnimationFrame(() => { FL.style.opacity = '0'; }); setTimeout(() => { TT.style.opacity = '1'; TT.style.transform = 'none'; }, 700); setTimeout(() => { HI.style.opacity = '1'; }, 2500);
    const pops = [];
    const pop = (txt, p3, big) => { const d = document.createElement('div'); d.textContent = txt; d.style.cssText = `position:absolute;transform:translate(-50%,-50%);font-weight:800;color:${big ? '#fff3c4' : '#fff'};font-size:${big ? 'min(8vw,38px)' : 'min(4.5vw,20px)'};text-shadow:0 2px 8px rgba(0,0,0,.45);pointer-events:none;white-space:nowrap`; ov.appendChild(d); pops.push({ d, p: p3.clone(), t: 0, life: big ? 0.55 : 1.4, rise: big ? 0.5 : 0.35 }); };
    let T0 = 0, done = false, lastHit = [-1, -1], shake = 0;
    const ease = x => x * x * (3 - 2 * x);
    /* 한 사람의 떡메 각도·몸 동작: f = 0(내려친 순간) … 1 */
    const motion = f => { let th, lean, sq;
      if (f < 0.1) { const u = f / 0.1; th = 1.47 - 0.12 * Math.sin(u * Math.PI); lean = 0.32 - u * 0.05; sq = 0.07 * (1 - u); }   /* 쿵! 반동 */
      else if (f < 0.55) { const u = ease((f - 0.1) / 0.45); th = 1.4 + u * 1.55; lean = 0.27 - u * 0.42; sq = 0; }   /* 들어 올리기 */
      else if (f < 0.74) { const u = (f - 0.55) / 0.19; th = 2.95 + Math.sin(u * Math.PI * 0.5) * 0.18; lean = -0.15 - u * 0.05; sq = -0.02 * u; }   /* 머리 위에서 힘 모으기 */
      else { const u = (f - 0.74) / 0.26, a2 = u * u * u; th = 3.13 - a2 * 1.66; lean = -0.2 + a2 * 0.52; sq = 0.04 * a2; }   /* 가속하며 내리침 */
      return { th, lean, sq }; };
    const V = new T.Vector3();
    MOON = { sc: MS, cam: MC, tick(dt) { if (!T0) T0 = performance.now(); const t = (performance.now() - T0) / 1000, BEAT = 1.15;
      MC.aspect = W / Math.max(1, H2); MC.updateProjectionMatrix();
      /* 카메라: 넓게 시작 → 천천히 돌며 다가감. 세로 화면이면 두 사람이 다 들어오게 더 멀리 */ const k = Math.min(1, t / 9), ang = -0.35 + ease(k) * 0.6, fit = 2.0 / (Math.tan(MC.fov * Math.PI / 360) * MC.aspect), rad = Math.max(5.2, fit) * (1.12 - ease(k) * 0.14), hy = 0.9 + rad * 0.17;
      MC.position.set(Math.sin(ang) * rad, hy, Math.cos(ang) * rad + 0.3); MC.lookAt(0, 1.0 + rad * 0.15, -0.3);
      if (shake > 0) { MC.position.y += (Math.random() - 0.5) * shake * 0.06; MC.position.x += (Math.random() - 0.5) * shake * 0.06; shake = Math.max(0, shake - dt * 5); }
      STARM.opacity = 0.75 + 0.25 * Math.sin(t * 2.3); earth.rotation.y += dt * 0.15;
      let cakeHit = 9;
      P2.forEach((a, i) => { const ph = t / BEAT + 0.62 - a.off, n = Math.floor(ph), f = ph - n, M2 = motion(f);
        a.piv.rotation.x = -M2.th; a.arms[0].rotation.x = a.arms[1].rotation.x = -M2.th + 0.05; a.arms[0].rotation.z = 0.32; a.arms[1].rotation.z = -0.32;
        a.inner.rotation.x = M2.lean; a.inner.position.y = -M2.sq; a.legs[0].rotation.x = M2.sq * 2.2; a.legs[1].rotation.x = -M2.sq * 1.2;
        a.head.rotation.x = -M2.lean * 0.6 + 0.08; a.head.rotation.z = Math.sin(t * 3 + i) * 0.05;
        const look2 = f > 0.2 && f < 0.5 && n % 3 === 1; a.head.rotation.y += ((look2 ? (i ? -0.9 : 0.9) : 0) - a.head.rotation.y) * Math.min(1, dt * 6);   /* 가끔 서로 보며 씨익 */
        a.setFace(t > a.blk && t < a.blk + 0.13 ? 'blink' : 'happy'); if (t > a.blk + 0.13) a.blk = t + 2.2 + Math.random() * 2.5;
        a.sh.scale.setScalar(1 - M2.lean * 0.2);
        cakeHit = Math.min(cakeHit, f);
        if (n !== lastHit[i] && t > 0.25) { lastHit[i] = n; if (n >= 0) { burst(); shake = 1; if (o.sfx) o.sfx('thud'); pop(i ? '덕!' : '쿵!', V.set(i ? 0.45 : -0.45, 1.5, 0), true); if (n % 2 === i) pop(['하하 😆', '헤헤 💕', '영차!', '쿵덕쿵~'][(n + i) % 4], V.set(a.g.position.x * 1.05, 2.15, 0), false); } } });
      /* 떡: 맞는 순간 납작 → 출렁이며 돌아옴 */ const sqk = Math.exp(-cakeHit * BEAT * 7) * Math.cos(cakeHit * BEAT * 28); cake.scale.set(1 + 0.16 * sqk, 0.42 - 0.18 * sqk, 1 + 0.16 * sqk);
      if (Math.random() < dt * 1.6) heartUp();
      for (let q = FX.length - 1; q >= 0; q--) { const F = FX[q]; F.t += dt; F.v.y -= F.g * dt; F.m.position.addScaledVector(F.v, dt); if (F.spin) F.m.rotation.y += F.spin * dt; F.m.material.opacity = Math.max(0, 1 - F.t / F.life);
        if (F.m.position.y < 0.02 && F.g) { F.m.position.y = 0.02; F.v.set(0, 0, 0); } if (F.t > F.life) { MS.remove(F.m); F.m.material.dispose(); FX.splice(q, 1); } }
      const rect = el.getBoundingClientRect();
      for (let q = pops.length - 1; q >= 0; q--) { const P = pops[q]; P.t += dt; V.copy(P.p); V.y += P.rise * P.t; V.project(MC); P.d.style.left = ((V.x + 1) / 2 * rect.width) + 'px'; P.d.style.top = ((1 - V.y) / 2 * rect.height) + 'px';
        P.d.style.opacity = String(Math.max(0, 1 - P.t / P.life)); P.d.style.scale = String(P.life < 1 ? 1 + Math.max(0, 0.25 - P.t) * 1.6 : 1); if (P.t > P.life) { P.d.remove(); pops.splice(q, 1); } }
      if (t > 10.5) close(); } };
    const close = () => { if (done) return; done = true; FL.style.transition = 'opacity .35s'; FL.style.opacity = '1';
      setTimeout(() => { MOON = null; ov.remove(); el.style.cssText = save.el; save.hidden.forEach(([c, v]) => c.style.visibility = v);
        P2.forEach(a => a.g.traverse(m => { if (m.geometry) m.geometry.dispose(); })); own.forEach(x => x.dispose ? x.dispose() : (x.geometry && x.geometry.dispose())); FX.forEach(F => F.m.material.dispose()); }, 380); };
    ov.addEventListener('click', close); }
  function neolTap() { const N = NEWY.neol; if (!meA.neol || !N) return;
    if (!N.active) { say(meA, '반대편에 누가 올라와야 뛸 수 있어요 🙂', 2); return; }
    const me = meA.neol, land = N.down === me && N.u < 0.26 ? N.hi : N.down === -me && N.u > 0.84 ? N.hi + 1 : null;
    if (land !== null && NS.okHi !== land) { NS.okHi = land; meA.neolPow = Math.min(5, (meA.neolPow | 0) + 1); lastSent = ''; if (o.sfx) o.sfx(meA.neolPow >= 4 ? 'top' : 'ding'); say(meA, ['영차!', '좋아!', '더 높이~!', '쿵!'][meA.neolPow % 4], 0.9); if (o.neolHit) o.neolHit(meA.neolPow); }
    else if (land === null) { meA.neolPow = Math.max(0, (meA.neolPow | 0) - 1); lastSent = ''; if (o.sfx) o.sfx('oops'); say(meA, '삐끗! 😵', 0.9); } }
  function seat(key) {
    if (!key) { if (meA.seat) { const S = SEATS[meA.seat]; meA.pos.set(S.stand[0], 0, S.stand[1]); meA.tgt.copy(meA.pos); meA.hasTgt = false; } meA.sit = false; meA.seat = null; lastSent = ''; return true; }
    const S = SEATS[key]; if (!S) return false; let pick = null;
    S.slots.forEach(sl => { if (pick) return; if (![...others.values()].some(a => a.floor === S.f && Math.hypot(a.pos.x - sl[0], a.pos.z - sl[1]) < 0.4)) pick = sl; });
    if (!pick) return false;
    meA.floor = S.f; meA.pos.set(pick[0], 0, pick[1]); meA.tgt.copy(meA.pos); meA.hasTgt = false; meA.rot = S.rot; meA.sit = true; meA.seat = key; meA.lie = false; meA.bath = false; meA.scope = false; lastSent = ''; return true; }
  /* 집 ↔ 바닷가 이동 */
  function travel(dest) { if (meA.seat) seat(null); meA.sit = false; meA.lie = false; meA.bath = false; meA.scope = false; meA.floor = 0; meA.hasTgt = false;
    if (dest === 'beach' && BEACH) { meA.pos.set(BEACH.ARRIVE.x, 0, BEACH.ARRIVE.z); meA.rot = BEACH.ARRIVE.rot; }
    else { meA.pos.set(0, 0, 12.9); meA.rot = Math.PI; runOn = false; }
    meA.tgt.copy(meA.pos); snapCam = true; lastSent = ''; return true; }
  let runOn = false, wasOnB = false;
  function sit(v) {
    if (v) { meA.floor = 1; meA.pos.set(-8.25, 0, -12.8); meA.tgt.copy(meA.pos); meA.hasTgt = false; meA.rot = -Math.PI / 2; meA.sit = true; meA.seat = null; }
    else { meA.sit = false; meA.pos.set(-7.4, 0, -12.8); meA.tgt.copy(meA.pos); }
    lastSent = '';
  }
  function go(key) { const g = GO[key]; if (!g) return; meA.floor = g[0]; meA.pos.set(g[1], 0, g[2]); meA.tgt.copy(meA.pos); meA.hasTgt = false; meA.rot = g[3]; meA.sit = false; meA.lie = false; snapCam = true; lastSent = ''; }

  /* ───── 입력 ───── */
  const keys = {};
  const KM = { ArrowUp: 'u', KeyW: 'u', ArrowDown: 'd', KeyS: 'd', ArrowLeft: 'l', KeyA: 'l', ArrowRight: 'r', KeyD: 'r' };
  const typing = () => { const a = document.activeElement; return a && /INPUT|TEXTAREA|SELECT/.test(a.tagName); };
  addEventListener('keydown', e => { if (!on || typing() || !KM[e.code] || window.__fullUI || document.querySelector('.nono:not([hidden]), .sl:not([hidden]), .rg:not([hidden])')) return; keys[KM[e.code]] = true; e.preventDefault(); });
  addEventListener('keyup', e => { if (KM[e.code]) keys[KM[e.code]] = false; });
  let jv = null;
  const joy = el.querySelector('.joy'), knob = joy && joy.querySelector('i');
  if (joy) {
    let jid = null;
    const upd = (cx, cy) => { const b = joy.getBoundingClientRect(), R = b.width / 2 - 14;
      let dx = cx - (b.left + b.width / 2), dy = cy - (b.top + b.height / 2); const d = Math.hypot(dx, dy);
      if (d > R) { dx *= R / d; dy *= R / d; }
      knob.style.transform = `translate(${dx}px, ${dy}px)`; jv = { x: dx / R, z: dy / R }; };
    const stop = () => { jid = null; jv = null; knob.style.transform = ''; joy.classList.remove('on'); };
    if ('ontouchstart' in window) {
      const find = e => [...e.changedTouches].find(t => t.identifier === jid);
      joy.addEventListener('touchstart', e => { e.preventDefault(); const t = e.changedTouches[0]; jid = t.identifier; joy.classList.add('on'); upd(t.clientX, t.clientY); }, { passive: false });
      window.addEventListener('touchmove', e => { if (jid === null) return; const t = find(e); if (t) { e.preventDefault(); upd(t.clientX, t.clientY); } }, { passive: false });
      ['touchend', 'touchcancel'].forEach(n => window.addEventListener(n, e => { if (jid !== null && find(e)) stop(); }));
    } else {
      joy.addEventListener('pointerdown', e => { e.preventDefault(); jid = e.pointerId; joy.classList.add('on'); upd(e.clientX, e.clientY); });
      window.addEventListener('pointermove', e => { if (e.pointerId === jid) upd(e.clientX, e.clientY); });
      ['pointerup', 'pointercancel'].forEach(n => window.addEventListener(n, e => { if (e.pointerId === jid) stop(); }));
    }
  }
  const ray = new T.Raycaster(), mv = new T.Vector2();
  const ndc = e => { const b = cv.getBoundingClientRect(); mv.set(((e.clientX - b.left) / b.width) * 2 - 1, -((e.clientY - b.top) / b.height) * 2 + 1); ray.setFromCamera(mv, cam); };
  let down = null;
  /* 시야: 한 손가락(또는 마우스) 끌기 = 돌리기, 두 손가락 = 확대/축소, 마우스 휠 = 확대/축소, Q·E = 돌리기 */
  const camReset = document.createElement('button'); camReset.type = 'button'; camReset.className = 'camreset'; camReset.textContent = '↺ 시점'; camReset.hidden = true;
  camReset.style.cssText = 'position:absolute;right:12px;top:12px;z-index:6;border:0;border-radius:999px;padding:7px 12px;background:rgba(40,30,30,.62);color:#fff;font:inherit;font-size:13px;cursor:pointer';
  (cv.parentElement || document.body).appendChild(camReset); camReset.addEventListener('click', () => { camYaw = 0; camPitch = 0; camZoom = 1; camReset.hidden = true; });
  const camChanged = () => { camReset.hidden = !(Math.abs(camYaw) > 0.02 || Math.abs(camPitch) > 0.02 || Math.abs(camZoom - 1) > 0.03); };
  const ptrs = new Map(); let pinch0 = 0, zoom0 = 1, dragged = false;
  cv.addEventListener('pointerdown', e => { down = [e.clientX, e.clientY]; ptrs.set(e.pointerId, [e.clientX, e.clientY]); dragged = false;
    if (ptrs.size === 2) { const [p1, p2] = [...ptrs.values()]; pinch0 = Math.hypot(p1[0] - p2[0], p1[1] - p2[1]); zoom0 = camZoom; } try { cv.setPointerCapture(e.pointerId); } catch (er) {} });
  cv.addEventListener('pointermove', e => { const pr = ptrs.get(e.pointerId); if (!pr) return; const dx = e.clientX - pr[0], dy = e.clientY - pr[1]; ptrs.set(e.pointerId, [e.clientX, e.clientY]);
    if (ptrs.size >= 2) { const [p1, p2] = [...ptrs.values()], dd = Math.hypot(p1[0] - p2[0], p1[1] - p2[1]); if (pinch0 > 10) camZoom = Math.max(0.5, Math.min(zoomMax, zoom0 * pinch0 / Math.max(10, dd))); dragged = true; down = null; camChanged(); return; }
    if (down && Math.hypot(e.clientX - down[0], e.clientY - down[1]) > 10) dragged = true;
    if (dragged && (e.pointerType !== 'mouse' || e.buttons)) { camYaw -= dx * 0.008; camPitch = Math.max(-0.4, Math.min(pitchMax, camPitch - dy * 0.004)); camChanged(); } });
  const ptrEnd = e => { ptrs.delete(e.pointerId); if (ptrs.size < 2) pinch0 = 0; };
  cv.addEventListener('pointercancel', ptrEnd);
  cv.addEventListener('wheel', e => { e.preventDefault(); camZoom = Math.max(0.5, Math.min(zoomMax, camZoom * Math.exp(e.deltaY * 0.0012))); camChanged(); }, { passive: false });
  addEventListener('keydown', e => { if (!on || typing() || window.__fullUI || e.ctrlKey || e.metaKey) return; if (e.code === 'KeyQ') { camYaw += 0.12; camChanged(); } else if (e.code === 'KeyE') { camYaw -= 0.12; camChanged(); } });
  cv.addEventListener('pointerup', e => { ptrEnd(e);
    if (!down || Math.hypot(e.clientX - down[0], e.clientY - down[1]) > 10) return; down = null;
    ndc(e);
    if (meA.floor === 0) {
      if (o.pic && G.g1.visible && ray.intersectObject(picMesh, false).length) { o.pic(); return; }
      const hit = ray.intersectObjects([...pins, panel, dog.hit], false)[0];
      if (hit && hit.object === dog.hit) { if (!pet()) { dog.jump = 0.6; dogBark(); } return; }
      if (hit && (hit.object.userData.post || hit.object === panel)) { o.board(hit.object.userData.post || null); return; }
    }
    const p = new T.Vector3(); if (ray.ray.intersectPlane(new T.Plane(new T.Vector3(0, 1, 0), -F[meA.floor]), p)) { p.y = 0; if (SWS && SWS.ph === 'fly') return; if (SWS) swingOff(); if (meA.neol) neolOff(); if (meA.seat) seat(null); meA.tgt.copy(p); meA.hasTgt = true; meA.sit = false; }
  });
  cv.addEventListener('pointermove', e => { if (e.pointerType !== 'mouse') return; ndc(e); cv.style.cursor = meA.floor === 0 && ray.intersectObjects([...pins, panel, dog.hit], false).length ? 'pointer' : 'crosshair'; });
  let barkT = -9;
  function dogBark() { barkT = performance.now() / 1000; dogBub.textContent = '멍!'; dogBub.hidden = false; }
  const dogBub = document.createElement('div'); dogBub.className = 'bubble dogb'; dogBub.hidden = true; labels.appendChild(dogBub);

  /* ───── 실시간 동기화 ───── */
  let lastSent = '', lastK0 = '', lastT = 0;
  const DMODES = ['wander', 'run', 'fetch', 'return', 'goeat', 'eat', 'pet', 'happy', 'beach'];
  let dogNet = null; // 상대 화면(호스트)에서 받은 강아지 상태
  // 둘 다 접속해 있으면 아이디가 앞서는 쪽이 강아지를 움직임. 상대가 안 보내면(옛 버전 등) 3초 뒤 내가 맡음
  function dogHost() { const me = o.getMe ? o.getMe() : ''; for (const k of others.keys()) if (k < me) return !dogNet || performance.now() / 1000 - dogNet.at > 3; return true; }
  function send(now) {
    if (!o.sendPos || now - lastT < 150) return;
    const s = [+meA.pos.x.toFixed(2), +meA.pos.z.toFixed(2), +meA.rot.toFixed(2), meA.floor, SWS ? (SWS.ph === 'swing' ? 7 : 8) : meA.neol ? 6 : meA.bath ? 4 : meA.scope ? 3 : meA.lie ? (meA.cuddle ? 5 : 2) : meA.sit ? 1 : 0, OUTS.indexOf(meA.outfit), SWS ? (SWS.ph === 'swing' ? SWS.code : SWS.code) : meA.neol ? (meA.neolPow | 0) : 0, SWS && SWS.ph === 'swing' ? Math.round(SWS.amp * 100) : 0, ...(SWS && SWS.ph === 'fly' ? [SWS.S.x, SWS.S.y, SWS.S.z, SWS.E.x, SWS.E.z, SWS.good ? 1 : 0].map(v => Math.round(v * 10)) : [])], k0 = s.join() + (myAct ? myAct.t : '');
    // 강아지는 한 사람 화면(호스트)이 움직이고, 그 상태를 같이 보냄
    const d = others.size && dogHost() ? [+dog.pos.x.toFixed(2), +dog.pos.z.toFixed(2), +dog.rot.toFixed(2), Math.max(0, DMODES.indexOf(dog.mode)), ball.phase === 'carried' ? 1 : 0] : null;
    const k = k0 + (d ? '|' + d.join() : '');
    if (k === lastSent) return; if (k0 === lastK0 && now - lastT < 250) return;
    lastSent = k; lastK0 = k0; lastT = now;
    o.sendPos(s, meA.kind, myAct, d);
  }
  const seenAct = new Map();
  function peers(list) {
    const seen = new Set();
    list.forEach(pe => {
      if (pe.isMe || pe.kind !== 'viewer') return;
      let p = pe.presence && pe.presence.p; if (!Array.isArray(p) || p.length < 3 || !p.slice(0, 3).every(Number.isFinite)) return;
      seen.add(pe.peer);
      let a = others.get(pe.peer);
      const kd = pe.presence.c === 'f' ? 'f' : pe.presence.c === 'g' ? 'g' : 'm', fl = [0, 1, 2].includes(p[3]) ? p[3] : 0, ot = OUTS[p[5]] || 'pj';
      const fresh = !a;
      if (!a) { a = avatar(kd, ot); a.pos.set(p[0], 0, p[1]); a.tgt.copy(a.pos); a.floor = fl; others.set(pe.peer, a); }
      else if (a.kind !== kd || a.outfit !== ot) { const pre = a.outfit !== 'bare' ? a.outfit : a.preOut; a = swapKind(a, kd, ot); a.preOut = pre; others.set(pe.peer, a); }
      if (p[4] === 2 || p[4] === 5) { const b = bedSlot(kd); p = [b.x, b.z, 0, 0, p[4], p[5]]; }
      if (p[4] === 4) { const b = p[1] > -14.3 ? BATH_FRONT : BATH_BACK; p = [b[0], b[1], b[2], 0, 4, p[5]]; }
      if (a.floor !== fl || onRoof(a.pos.x, a.pos.z, fl) !== onRoof(p[0], p[1], fl)) { a.floor = fl; a.pos.set(p[0], 0, p[1]); }
      a.tgt.set(p[0], 0, p[1]); a.rotT = p[2]; a.sit = p[4] === 1 || p[4] === true; const wasC = a.cuddle; a.lie = p[4] === 2 || p[4] === 5; a.cuddle = p[4] === 5; a.scope = p[4] === 3; a.bath = p[4] === 4; a.neol = p[4] === 6 && NEWY.neol ? neolSideOf(p[0], p[1]) : 0; a.neolPow = a.neol ? Math.max(0, Math.min(5, p[6] | 0)) : 0; a.swCode = p[4] === 7 ? (p[6] | 0) : null; a.swAmp = p[4] === 7 ? (p[7] | 0) / 100 : 0; { const fl = p[4] === 8 && p.length >= 14 ? { code: p[6] | 0, S: new T.Vector3(p[8] / 10, p[9] / 10, p[10] / 10), E: new T.Vector3(p[11] / 10, -0.15, p[12] / 10), good: p[13] === 10 } : null; if (fl) { fl.D = fl.good ? 4.6 : 0.9; fl.Hm = fl.good ? 34 : 1.2; if (!fl.good) fl.E.y = 0; } a.swFly = fl && (!a.swFly || a.swFly.code !== fl.code) ? fl : fl ? a.swFly : null; }
      if (a.cuddle && !wasC) { hearts3(a); if (meA.lie && !meA.cuddle) { meA.cuddle = true; hearts3(meA); lastSent = ''; } }
      if (!a.lie && meA.cuddle) { meA.cuddle = false; lastSent = ''; } a.id = pe.by || pe.presence.id; a.st = typeof pe.presence.s === 'string' ? pe.presence.s : '';
      if (fresh && fl === 0 && !insideHouse(p[0], p[1])) callDog(a);
      { const isIn = fl !== 0 || insideHouse(p[0], p[1]); if (!fresh && a.wasIn && !isIn && dogHost()) callDog(a); a.wasIn = isIn; }
      const dd = pe.presence.d;
      if (Array.isArray(dd) && dd.length >= 4 && dd.slice(0, 3).every(Number.isFinite) && (o.getMe ? pe.peer < o.getMe() : false)) dogNet = { x: dd[0], z: dd[1], r: dd[2], m: DMODES[dd[3]] || 'wander', b: !!dd[4], at: performance.now() / 1000 };
      const ac = pe.presence.a;
      if (!seenAct.has(pe.peer)) seenAct.set(pe.peer, (ac && ac.t) || 0);
      else if (ac && ac.k && ac.t && seenAct.get(pe.peer) !== ac.t) {
        seenAct.set(pe.peer, ac.t);
        if (ac.k === 'say' && typeof ac.to === 'string' && Date.now() - ac.t < 15000) { say(a, ac.to.slice(0, 80), 6, true); if (o.chat) o.chat(a.id, ac.to.slice(0, 80), a.g.visible); }
        else if (Date.now() - ac.t < 15000 && DUR[ac.k]) {
          if (ac.k === 'drink') a._arg = ac.to; play(a, ac.k);
          if (ac.k === 'hit' && ac.to && ac.to === o.getMe()) { play(meA, 'hurt'); kick = { a: meA, t: performance.now() / 1000 }; if (o.hurt) o.hurt(a.id); }
          else if (ac.k === 'hit' && ac.to) { const v = others.get(ac.to); if (v) play(v, 'hurt'); }
          if (ac.k === 'spin' && ac.to) { const v = ac.to === o.getMe() ? meA : others.get(ac.to); if (v) { v.liftBy = a; v.sit = false; v.lie = false; if (v === meA) { meA.seat = null; lastSent = ''; } play(v, 'lifted'); } }   /* 들리면 앉아 있던 자리(서재 책상 등)에서 벗어남: 내려놓은 곳에서 일어나기 */
          if (ac.k === 'throw' && typeof ac.to === 'string') { const [x, z] = ac.to.split(',').map(Number); if (Number.isFinite(x) && Number.isFinite(z)) throwBall(a, x, z); }
          if (ac.k === 'snow') { const v = ac.to === o.getMe() ? meA : ac.to ? others.get(ac.to) : null; throwSnow(a, v, ac.to === o.getMe() && o.snowHit ? () => o.snowHit(a.id) : null); }
          if (ac.k === 'feed') dogEat();
          if (ac.k === 'pet' && dogHost() && a.floor === 0) { dog.mode = 'pet'; dog.follow = a; dog.t = 0; dog.tgt.copy(dog.pos); const toA = v3.copy(a.tgt).sub(dog.pos); if (toA.length() > 1.1) dog.tgt.copy(a.tgt).addScaledVector(toA.normalize(), -0.9); }
          if (ac.k === 'kiss' && ac.to) { const v = ac.to === o.getMe() ? meA : others.get(ac.to); a.hugTo = v || null; if (v) { v.sit = false; v.lie = false; play(v, 'kissed'); v.rot = Math.atan2(a.tgt.x - v.pos.x, a.tgt.z - v.pos.z); } }
          if (ac.k === 'hug' && ac.to) { const v = ac.to === o.getMe() ? meA : others.get(ac.to); a.hugTo = v || null; if (v) { v.sit = false; v.lie = false; v.bath = false; play(v, 'hugged'); v.rot = Math.atan2(a.tgt.x - v.pos.x, a.tgt.z - v.pos.z); } }
        }
      }
    });
    others.forEach((a, k) => { if (!seen.has(k)) { sc.remove(a.g); a.tag.remove(); a.bub.remove(); a.stat.remove(); others.delete(k); } });
  }
  function callDog(a) { if (dog.mode === 'fetch' || dog.mode === 'return' || dog.mode === 'goeat' || dog.mode === 'eat') return; dog.mode = 'run'; dog.follow = a; dog.t = 0; }
  /* 공 던지기 → 강아지가 물어옴 */
  const ball = { mesh: add(new T.SphereGeometry(0.15, 14, 10), M(0xc8e84a), 0, 0.15, 0), phase: 'none', t: 0, from: new T.Vector3(), to: new T.Vector3(), by: null, hideAt: 0 };
  ball.mesh.visible = false;
  function throwBall(by, x, z) { ball.by = by; ball.phase = 'fly'; ball.t = 0; ball.hideAt = 0; ball.mesh.visible = true; ball.from.set(by.pos.x, 1.3, by.pos.z); ball.to.set(x, 0.15, z);
    if (o.sfx && by.floor === meA.floor) o.sfx('throw'); dog.mode = 'fetch'; dog.follow = by; dog.t = 0; dogBark(); }
  /* 눈덩이 */
  const snowballs = [], puffs = [], sbG = new T.SphereGeometry(0.14, 10, 8), puffG = new T.SphereGeometry(0.07, 6, 4);
  function throwSnow(by, target, onHit) { const m = add(sbG, M(0xffffff), by.pos.x, 1.3, by.pos.z); const fw = new T.Vector3(Math.sin(by.rot), 0, Math.cos(by.rot));
    snowballs.push({ m, from: new T.Vector3(by.pos.x + fw.x * 0.4, 1.3, by.pos.z + fw.z * 0.4), to: target ? new T.Vector3(target.pos.x, 1.0, target.pos.z) : new T.Vector3(by.pos.x + fw.x * 8, 0.1, by.pos.z + fw.z * 8), target, onHit, t: 0, dur: target ? Math.max(0.35, by.pos.distanceTo(target.pos) / 14) : 0.6 });
    if (o.sfx && by.floor === meA.floor) o.sfx('throw'); }
  const heartTex = (() => { const c = document.createElement('canvas'); c.width = c.height = 64; const g = c.getContext('2d'); g.fillStyle = '#ff6f91'; g.beginPath(); g.moveTo(32, 56); g.bezierCurveTo(2, 34, 6, 6, 32, 20); g.bezierCurveTo(58, 6, 62, 34, 32, 56); g.fill(); return new T.CanvasTexture(c); })();
  const luv = [];
  function hearts3(a) { for (let i = 0; i < 6; i++) { const sp2 = new T.Sprite(new T.SpriteMaterial({ map: heartTex, transparent: true, depthWrite: false })); sp2.scale.setScalar(0.35 + Math.random() * 0.2); sp2.position.set(a.pos.x + (Math.random() - 0.5) * 0.8, F[a.floor] + 1.8 + Math.random() * 0.4, a.pos.z + (Math.random() - 0.5) * 0.8); sc.add(sp2); luv.push({ m: sp2, t: -i * 0.2 }); } }
  function splash(at) { for (let i = 0; i < 9; i++) { const m = add(puffG, new T.MeshBasicMaterial({ color: 0xffffff, transparent: true }), at.x, Math.max(0.1, at.y), at.z); puffs.push({ m, t: 0, v: new T.Vector3((Math.random() - 0.5) * 3, 1.5 + Math.random() * 2, (Math.random() - 0.5) * 3) }); } }
  /* 강아지 밥 */
  function dogFollowStep(t) {
    const n = dogNet, pm = dog.mode; dog.mode = n.m; if (dog.mode !== pm) dog.t = 0;
    dog.tgt.set(n.x, 0, n.z); if (dog.pos.distanceTo(dog.tgt) > 4) dog.pos.copy(dog.tgt);
    if (dog.pos.distanceTo(dog.tgt) < 0.15) dog.rot += (((n.r - dog.rot + Math.PI * 3) % (Math.PI * 2)) - Math.PI) * 0.2;
    if (dog.mode === 'eat') { food.visible = true; food.scale.setScalar(Math.max(0.05, 1 - dog.t / 5)); } else if (pm === 'eat') food.visible = false;
    if (n.b && ball.phase !== 'carried') { ball.phase = 'carried'; ball.mesh.visible = true; ball.hideAt = 0; }
    else if (!n.b && ball.phase === 'carried') { ball.phase = 'ground'; const fw = v3.set(Math.sin(dog.rot), 0, Math.cos(dog.rot)); ball.mesh.position.set(dog.pos.x + fw.x * 0.6, 0.15, dog.pos.z + fw.z * 0.6); ball.hideAt = t + 4; }
  }
  function dogEat() { if (ball.phase === 'carried') { ball.phase = 'ground'; ball.mesh.position.set(dog.pos.x, 0.15, dog.pos.z); ball.hideAt = performance.now() / 1000 + 4; } food.visible = true; food.scale.setScalar(1); dog.mode = 'goeat'; dog.t = 0; dog.follow = null; dogBub.textContent = '멍! 밥이다!'; dogBub.hidden = false; barkT = performance.now() / 1000 + 1; if (o.sfx) o.sfx('eat'); }

  /* ───── 루프 ───── */
  let qT = 0, qN = 0, qW = 0, qBad = 0, qGood = 0, qUpT = 0, qNoUp = false, qStart = performance.now();
  let on = true, W = 0, H2 = 0, prev = performance.now(), nearK = '', snapCam = true, wasInside = false, inKar = false;
  const camOff = new T.Vector3(0, 9, 13.5), camIn = new T.Vector3(0, 6.2, 7.2), camPos = new T.Vector3(0, 9, 24), look = new T.Vector3(0, 2, 0);
  let camK = 1, baseFov = 48, camYaw = 0, camPitch = 0, camZoom = 1, inYaw = null, zoomMax = 1.9, pitchMax = 0.6;
  const ro = new ResizeObserver(() => { W = el.clientWidth; H2 = el.clientHeight; r.setSize(W, H2, false);
    const asp = W / Math.max(H2, 1); cam.aspect = asp; baseFov = asp < 0.9 ? 60 : 48; cam.fov = baseFov; cam.updateProjectionMatrix(); camK = asp < 1 ? Math.min(1.45, 0.95 / asp) : 1; });
  ro.observe(el);
  const v3 = new T.Vector3();
  function pose(a, now, dt) {
    const t = now / 1000, at = t - a.actT, LBf = a.act === 'lifted' && a.liftBy && a.liftBy.act === 'fly' && t - a.liftBy.actT < DUR.fly && a.liftBy.actT - a.actT < DUR.lifted + 0.6, k = a.act && (at < (a.act === 'cat' ? catDur(a) : (DUR[a.act] || 0)) || LBf) ? a.act : null; if (!k) a.act = null;   /* 안겨서 나는 동안엔 들린 상태 유지 */
    const sw = a.moving && !reduce ? Math.sin(a.walk) * 0.55 : 0;
    let iy = a.moving && !reduce ? Math.abs(Math.sin(a.walk)) * 0.06 : 0, ry = 0, rx = 0, rz = 0;
    let l0 = sw, l1 = -sw, a0 = -sw * 0.8, a1 = sw * 0.8, a0z = 0, a1z = 0, hz = 0;
    const dep = BEACH && !a.sit && !a.lie && onBeachX(a.pos.z) ? BEACH.depthAt(a.pos.x, a.pos.z) : 0; a.swim = dep;
    if (dep > 0) { iy -= dep * 0.82; if (dep > 0.55) { const s = t * (a.moving ? 5 : 2.2); rx = 0.95 * dep; a0 = Math.sin(s) * 2.6 - 1.3; a1 = Math.sin(s + Math.PI) * 2.6 - 1.3; a0z = -0.25; a1z = 0.25; l0 = Math.sin(s * 2) * 0.4; l1 = -l0; hz = 0; } else { a0z = -0.5 * dep * 2; a1z = 0.5 * dep * 2; } }
    if (a.sit) { l0 = l1 = -1.45; iy = 0.08; a0 = a1 = -0.9; }
    if (a.swOn) { l0 = l1 = -1.35; iy = 0.0; a0 = a1 = -2.75; a0z = 0.12; a1z = -0.12; }
    if (a.swDive) { a0 = a1 = -3.0; a0z = 0.15; a1z = -0.15; l0 = l1 = 0.15; }
    if (a.neol) { const air = a.neolAir || 0; if (air > 0.05) { a0z = -2.3 - air * 0.2; a1z = 2.3 + air * 0.2; a0 = a1 = 0; l0 = -0.5 - Math.min(0.5, air * 0.3); l1 = 0.25; } else if (a.neolCrouch) { iy = -0.1 * a.neolCrouch; l0 = l1 = -0.35 * a.neolCrouch; a0 = a1 = 0.5 * a.neolCrouch; a0z = -0.4; a1z = 0.4; } else { a0z = -0.5; a1z = 0.5; } }
    if (a.bath) { l0 = l1 = -1.45; iy = -0.34; a0 = a1 = -0.25; a0z = -0.5; a1z = 0.5; }
    if (a.lie) { l0 = l1 = 0; a0 = a1 = 0; iy = 0; if (a.cuddle) { a0 = -1.4; a1 = -1.2; l0 = -0.3; l1 = -0.5; } }
    if (a.scope) { rx = 0.32; a0 = a1 = -1.25; a0z = 0.35; a1z = -0.35; hz = 0; }
    if (k === 'pet' || k === 'catpet' || k === 'fix') { iy = -0.22; rx = 0.35; a1 = -1.1 + Math.sin(at * 8) * 0.25; a0 = -0.4; l0 = l1 = -0.5; }
    if (k === 'dance') { iy = Math.abs(Math.sin(at * 9)) * 0.22; ry = Math.sin(at * 4) * 0.9; a0z = -2.4 + Math.sin(at * 12) * 0.4; a1z = 2.4 - Math.sin(at * 12) * 0.4; l0 = Math.sin(at * 9) * 0.5; l1 = -l0; }
    if (k === 'wave') { a1z = 2.6; a1 = Math.sin(at * 14) * 0.5; hz = Math.sin(at * 5) * 0.12; }
    if (k === 'drink') { a1 = -2.5 + Math.sin(at * 6) * 0.08; a1z = 0.35; hz = -0.08; }
    if (!k && a.canM) { a.arms[1].remove(a.canM); a.canM = null; }
    if (k === 'laugh') { iy = Math.abs(Math.sin(at * 16)) * 0.1; rx = -0.2 + Math.sin(at * 16) * 0.08; a0z = -0.6; a1z = 0.6; hz = 0.2; }
    if (k === 'hit') { const s = Math.min(1, at / 0.25); a1 = -1.6 * s + (at > 0.3 ? (at - 0.3) * 3 : 0); rx = 0.15 * s; }
    if (k === 'hurt' || k === 'snowhit') { rx = -0.45 * Math.exp(-at * 3) * Math.cos(at * 14); rz = 0.2 * Math.exp(-at * 3) * Math.sin(at * 11); }
    if (k === 'cry') { a0 = a1 = -2.5; a0z = 0.45; a1z = -0.45; rx = 0.18; rz = reduce ? 0 : Math.sin(at * 22) * 0.03; iy = reduce ? 0 : Math.abs(Math.sin(at * 11)) * 0.03; }
    if (k === 'angry') { a0 = a1 = -1.25; a0z = 0.75; a1z = -0.75; const st = Math.sin(at * 13); l0 = st > 0 ? -st * 0.6 : 0; l1 = st < 0 ? st * 0.6 : 0; iy = Math.abs(st) * 0.05; rz = st * 0.04; }
    if (k === 'fly') { const up = Math.min(1, at * 1.2) * Math.min(1, Math.max(0, (6 - at) / 0.9)); iy = up * 2.2 + (reduce ? 0 : Math.sin(at * 3) * 0.12 * up); rx = 1.0 * up; a0 = a1 = -2.9 * up; l0 = l1 = 0.25 * up; }
    if (k === 'spin') { ry = at * 9; a0 = a1 = -1.45; a0z = 0.2; a1z = -0.2; iy = 0.02; }
    if (k === 'lifted') { l0 = Math.sin(at * 10) * 0.6; l1 = -l0; a0z = -1.3; a1z = 1.3; }
    if (LBf) { l0 = l1 = -1.45; iy = 0.08; a0z = -2.5; a0 = Math.sin(at * 7) * 0.35; a1 = 1.15 + Math.sin(at * 18) * 0.55; a1z = 0.2; rx = 0.12; }   /* 날 땐 등에 말 타듯 올라타서: 한 손은 번쩍, 한 손은 엉덩이 두드리기 */
    if (a.dragged) { a0 = a1 = -2.9; a0z = -0.5 + Math.sin(at * 9) * 0.3; a1z = 0.5 - Math.sin(at * 9) * 0.3; l0 = l1 = 0; }   /* 발 묶여 끌려갈 땐 다리는 모으고 두 팔은 머리 위로 허우적 */
    if (k === 'throw' || k === 'snow') { a1 = at < 0.25 ? 2.0 * (at / 0.25) : 2.0 - Math.min(1, (at - 0.25) / 0.12) * 4.2; rx = at < 0.25 ? -0.1 : 0.15; }
    if (k === 'feed') { iy = -0.22; rx = 0.35; a1 = -1.2; a0 = -0.4; l0 = l1 = -0.5; }
    if (k === 'hug') { a0 = a1 = -1.5; a0z = 0.55; a1z = -0.55; rx = 0.12; iy = at < 0.4 ? Math.sin(at / 0.4 * Math.PI) * 0.35 : 0; l0 = l1 = at < 0.4 ? -0.5 : 0; }
    if (k === 'hugged') { a0 = a1 = -1.3; a0z = 0.6; a1z = -0.6; hz = 0.15; }
    if (k === 'kiss' || k === 'kissed') { const lean = Math.min(1, at / 0.5) * (at > DUR.kiss - 0.5 ? Math.max(0, (DUR.kiss - at) / 0.5) : 1); rx = 0.2 * lean; hz = (k === 'kiss' ? 0.22 : -0.22) * lean; if (k === 'kiss') { a0 = -0.9 * lean; a0z = 0.35 * lean; } else { a1 = -0.5 * lean; } }
    { const isCat = k === 'cat'; a.inner.visible = !isCat; if (a.cat) { a.cat.visible = isCat; if (isCat) { const cs = a.moving && !reduce ? Math.sin(a.walk * 1.6) * 0.7 : 0, L = a.cat.userData.legs; L[0].rotation.x = cs; L[3].rotation.x = cs; L[1].rotation.x = -cs; L[2].rotation.x = -cs; a.cat.userData.tail.rotation.z = reduce ? 0 : Math.sin(t * 5) * 0.5; a.cat.position.y = a.moving ? Math.abs(Math.sin(a.walk * 1.6)) * 0.04 : 0; } } }
    a.inner.position.y = iy; a.inner.rotation.set(rx, ry, rz);
    if (a.setFace) { let ex = 'normal';
      if (a.lie) ex = a.cuddle ? 'happy' : 'sleep'; else if (k === 'hurt' || k === 'snowhit') ex = 'hurt'; else if (k === 'cry') ex = 'cry'; else if (k === 'angry') ex = 'angry'; else if (k === 'laugh' || k === 'dance' || k === 'pet' || k === 'wave' || k === 'fly' || k === 'spin' || k === 'lifted' || k === 'feed' || k === 'kiss' || k === 'kissed' || k === 'hug' || k === 'hugged' || a.bath) ex = 'happy';
      else if (t > a.blinkAt) { if (t < a.blinkAt + 0.14) ex = 'blink'; else a.blinkAt = t + 2.5 + Math.random() * 3; }
      a.setFace(ex); }
    a.legs[0].rotation.x = l0; a.legs[1].rotation.x = l1; a.arms[0].rotation.x = a0; a.arms[1].rotation.x = a1;
    a.arms[0].rotation.z = -0.12 + a0z; a.arms[1].rotation.z = 0.12 + a1z; a.head.rotation.z = hz;
  }
  function step(a, dt, isMe) {
    if (a.faint) { a.tgt.copy(a.pos); a.hasTgt = false; }
    if (!isMe && (a.lie || a.sit || a.scope || a.bath || a.neol || a.swCode != null)) a.pos.copy(a.tgt);   /* 누운·앉은 상대는 그 자리로 바로 */
    const d = v3.copy(a.tgt).sub(a.pos); d.y = 0; const dist = d.length();
    const nowS = performance.now() / 1000, LB = a.act === 'lifted' && a.liftBy;
    const liftFly = LB && LB.act === 'fly' && LB.actT >= a.actT - 0.2 && LB.actT - a.actT < DUR.lifted + 0.6 && nowS - LB.actT < DUR.fly;   /* 빙빙 돌리다 날기 → 안은 채로 같이 날기 */
    const lifted = !!LB && (nowS - a.actT < DUR.lifted || liftFly);
    if (!liftFly) a.rideSaid = false;
    const DL = dragLeader(a); a.dragged = !!DL; if (!DL) { a.dragP = null; if (a.rope) a.rope.visible = false; }
    if (a.wasDL && !DL) { say(a, '툭!', 1.3); if (o.sfx && (a === meA || a.floor === meA.floor)) o.sfx('snap'); }   /* 줄이 툭 끊기며 사라짐 */
    a.wasDL = !!DL;
    if (a.act === 'cat' && a.catLong && nowS - a.actT >= DUR.fly && !a.restSaid) { a.restSaid = true; say(a, '헥헥… 😵', 1.3); }
    if (a.act !== 'cat') a.restSaid = false;
    if (a.act === 'fly' && a.flyCarryT !== a.actT && [meA, ...others.values()].some(x => x.liftBy === a && x.act === 'lifted')) { a.flyCarryT = a.actT; a.flyRestSaid = false; }   /* 상대를 태우고 난 비행 */
    if (a.flyCarryT && !a.flyRestSaid && nowS - a.flyCarryT >= DUR.fly) { a.flyRestSaid = true; say(a, '헥헥… 😵', 1.3); }
    if (a === meA && (lifted || DL) && (meA.seat || meA.sit)) { meA.seat = null; meA.sit = false; lastSent = ''; }   /* 들리거나 끌려가면 앉은 자리 해제 */
    a.moving = !a.neol && !(a === meA ? SWS : a.swCode != null || a.swFly) && !a.sit && !a.lie && !a.scope && !a.bath && !lifted && !DL && dist > 0.05 && !(a.act === 'dance' || a.act === 'wave' || a.act === 'pet' || a.act === 'spin' || a.act === 'feed' || a.act === 'cry' || a.act === 'hug' || a.act === 'hugged' || a.act === 'kiss' || a.act === 'kissed');
    if (a.moving) {
      const catOn = a.act === 'cat' && performance.now() / 1000 - a.actT < catDur(a);
      const sp = Math.min(dist, (isMe ? (catOn ? 8.4 : (a.swim || 0) > 0.3 ? 2.6 + (runOn ? 1.4 : 0) : runOn && onBeachX(a.pos.z) ? 7.8 : 4.2) : 6) * dt * (isMe ? 1 : Math.max(1, dist)));
      const before = a.pos.clone();
      a.pos.addScaledVector(d.normalize(), sp);
      if (isMe) { resolve(a.pos, a.floor, 0.35); if (a.pos.distanceTo(before) < sp * 0.2) { a.tgt.copy(a.pos); a.hasTgt = false; } a.rot = Math.atan2(d.x, d.z); }
    }
    if (!isMe && a.rotT != null) a.rot += (((a.rotT - a.rot + Math.PI * 3) % (Math.PI * 2)) - Math.PI) * Math.min(1, dt * 8);
    a.walk += a.moving ? dt * 9 : 0;
    a.g.rotation.order = 'YXZ';
    const hugging = (a.act === 'hug' || a.act === 'kiss') && a.hugTo && performance.now() / 1000 - a.actT < DUR[a.act];
    if (swingPlace(a, isMe, dt)) { }
    else if (hugging) { const H = a.hugTo, hd = a.act === 'kiss' ? 0.62 : 0.48, dv = v3.copy(a.pos).sub(H.pos); dv.y = 0; if (dv.length() < 0.01) dv.set(Math.sin(H.rot), 0, Math.cos(H.rot)); dv.normalize();
      a.g.position.set(H.pos.x + dv.x * hd, F[H.floor], H.pos.z + dv.z * hd); a.g.rotation.set(0, Math.atan2(-dv.x, -dv.z), 0); a.moving = false;
      if (H === meA || a === meA) { const other = H === meA ? a : H; H.rot = Math.atan2(dv.x, dv.z); } }
    else if (DL) { const L = DL, bx = L.pos.x - Math.sin(L.rot) * 1.15, bz = L.pos.z - Math.cos(L.rot) * 1.15;   /* 발목에 줄 묶여 발부터 거꾸로 끌려옴 (발끝이 고양이 뒤 1.15칸) */
      if (!a.dragP) a.dragP = a.pos.clone(); const dk = Math.min(1, dt * 5); a.dragP.x += (bx - a.dragP.x) * dk; a.dragP.z += (bz - a.dragP.z) * dk;
      const ang = Math.atan2(L.pos.x - a.dragP.x, L.pos.z - a.dragP.z), bump = L.moving && !reduce ? Math.abs(Math.sin(nowS * 12)) * 0.05 : 0;
      a.g.rotation.order = 'YXZ'; a.g.position.set(a.dragP.x, F[L.floor] + 0.28 + bump, a.dragP.z); a.g.rotation.set(-1.35, ang, 0); a.rot = ang;   /* 하늘 보고 누워 머리는 뒤로, 발이 고양이 쪽 */ a.floor = L.floor;
      if (!a.rope) { a.rope = new T.Mesh(ropeG, ropeM); sc.add(a.rope); }
      rp0.set(L.g.position.x, F[L.floor] + 0.34, L.g.position.z); rp1.set(a.dragP.x, F[L.floor] + 0.3, a.dragP.z);   /* 끈 끝은 발목 */
      const dir = rp1.clone().sub(rp0), len = dir.length(); a.rope.visible = len > 0.05; a.rope.position.copy(rp0).addScaledVector(dir, 0.5); a.rope.scale.set(1, len, 1); if (len > 0.001) a.rope.quaternion.setFromUnitVectors(UPV, dir.normalize());
      if (isMe) { a.pos.set(a.dragP.x, a.pos.y, a.dragP.z); a.tgt.copy(a.pos); } }
    else if (lifted) { const L = a.liftBy;
      if (liftFly) { const rx = L.inner.rotation.x, ax = Math.sin(rx), ay = Math.cos(rx), sx = Math.sin(L.rot), sz = Math.cos(L.rot);   /* 날 땐 등에 올라탐: 앞으로 기운 몸의 등 위 */
        const along = 0.45, outw = 0.24, fw = along * ax - outw * ay, up = along * ay + outw * ax;
        if (!a.rideSaid) { a.rideSaid = true; say(a, '이랴! 🐴', 2); }
        a.g.rotation.order = 'YXZ'; a.g.position.set(L.pos.x + sx * fw, F[L.floor] + L.inner.position.y + up - 0.42, L.pos.z + sz * fw); a.g.rotation.set(0, L.rot, 0); }
      else { const ang = L.rot + (nowS - L.actT) * 9; a.g.position.set(L.pos.x + Math.sin(ang) * 0.62, F[L.floor] + 0.85, L.pos.z + Math.cos(ang) * 0.62); a.g.rotation.set(-0.55, ang + Math.PI, 0); }
      /* 들린 사람 본인 화면: 실제 위치도 들어 올린 사람 옆으로 옮겨서, 내려오면 그 자리에 서 있게 (상대 화면에도 같이 반영) */
      if (isMe) { const dx = a.g.position.x - L.pos.x, dz = a.g.position.z - L.pos.z, dl = Math.hypot(dx, dz) || 1;
        a.pos.set(L.pos.x + dx / dl * 0.62, a.pos.y, L.pos.z + dz / dl * 0.62); a.tgt.copy(a.pos); a.floor = L.floor; } }
    else if (a.neol && NEWY.neol) { const N = NEWY.neol, e = neolEnd(a.neol); a.g.rotation.order = 'YXZ'; a.g.position.set(e.x, neolEndY(a.neol) + (a.neolAir || 0), e.z); a.rot = N.g.rotation.y + (a.neol > 0 ? -Math.PI / 2 : Math.PI / 2); a.g.rotation.set(0, a.rot, 0); a.moving = false;
      if (isMe) { a.pos.set(e.x, 0, e.z); a.tgt.copy(a.pos); a.hasTgt = false; } }
    else if (a.faint) { a.g.rotation.order = 'YXZ'; a.g.position.set(a.pos.x, F[a.floor] + 0.3, a.pos.z); a.g.rotation.set(-Math.PI / 2, a.rot + Math.PI, 0); }
    else if (a.lie) { const roll = a.cuddle ? (a.kind === 'f' ? -1.15 : 1.15) : 0; a.g.rotation.order = 'XYZ'; a.g.position.set(a.pos.x + (a.cuddle ? (a.kind === 'f' ? -0.18 : 0.18) : 0), F[a.floor] + 0.97, a.pos.z); a.g.rotation.set(-Math.PI / 2, roll, 0); a.moving = false; }
    else { a.g.rotation.order = 'YXZ'; a.g.position.set(a.pos.x, F[a.floor], a.pos.z); a.g.rotation.set(0, a.rot, 0); }
  }
  /* 이름표 → 상태 → 말풍선 순서로 쌓고, 서로(그리고 위쪽 버튼과) 겹치면 위로 밀어 올림 */
  const nearEl = document.getElementById('near');
  const shown = el => !el.hidden && el.style.display !== 'none';
  function declutter() {
    const all = [meA, ...others.values()], placed = [];
    if (nearEl && !nearEl.hidden && nearEl.offsetParent) placed.push(nearEl.getBoundingClientRect());
    const hit = (r, p) => r.left < p.right + 3 && p.left < r.right + 3 && r.top < p.bottom + 3 && p.top < r.bottom + 3;
    const put = el => { let r = el.getBoundingClientRect();
      for (let n = 0; n < 8; n++) { const p = placed.find(q => hit(r, q)); if (!p) break; el.style.top = (parseFloat(el.style.top) - (r.bottom - p.top) - 5) + 'px'; r = el.getBoundingClientRect(); }
      placed.push(r); };
    const tg = all.filter(a => shown(a.tag)).map(a => a.tag);   /* 이름표끼리 겹치면 양옆으로 벌림 */
    for (let i = 0; i < tg.length; i++) for (let j = i + 1; j < tg.length; j++) { const r1 = tg[i].getBoundingClientRect(), r2 = tg[j].getBoundingClientRect();
      if (!hit(r1, r2)) continue; const d = (Math.min(r1.right, r2.right) - Math.max(r1.left, r2.left)) / 2 + 4, s1 = r1.left + r1.right <= r2.left + r2.right ? -1 : 1;
      tg[i].style.left = (parseFloat(tg[i].style.left) + s1 * d) + 'px'; tg[j].style.left = (parseFloat(tg[j].style.left) - s1 * d) + 'px'; }
    tg.forEach(t => placed.push(t.getBoundingClientRect()));
    all.forEach(a => { const s = a.stat, st = a.st || ''; if (s.textContent !== st) s.textContent = st;
      const on = !!st && shown(a.tag); s.hidden = !on; if (!on) return;
      s.style.left = a.tag.style.left; s.style.top = (parseFloat(a.tag.style.top) - a.tag.offsetHeight - 8) + 'px'; put(s); });
    all.forEach(a => { const b = a.bub; if (!shown(b)) return;
      if (!a.stat.hidden) { const lim = parseFloat(a.stat.style.top) - a.stat.offsetHeight - 10; if (parseFloat(b.style.top) > lim) b.style.top = lim + 'px'; }
      put(b); });
  }
  function placeLabel(div, x, y, z, text, show, clamp) {
    if (!show) { div.style.display = 'none'; return; }
    v3.set(x, y, z).project(cam);
    if (clamp && v3.z < 1) { v3.x = Math.max(-0.82, Math.min(0.82, v3.x)); v3.y = Math.max(-0.6, Math.min(0.74, v3.y)); }
    const vis = v3.z < 1 && Math.abs(v3.x) < 1.1 && Math.abs(v3.y) < 1.1;
    div.style.display = vis ? '' : 'none';
    if (vis) { let lx = (v3.x + 1) / 2 * W; if (clamp) { const hw = (div.offsetWidth || 120) / 2 + 8; lx = Math.max(hw, Math.min(W - hw, lx)); }
      div.style.left = lx + 'px'; div.style.top = ((1 - v3.y) / 2 * H2) + 'px'; if (text != null && div.textContent !== text) div.textContent = text; }
  }
  function frame(now) {
    requestAnimationFrame(frame);
    const dt = Math.min(0.05, (now - prev) / 1000); prev = now;
    if (!on || !W || window.__fullUI) return;   /* 리듬게임처럼 화면 전체를 덮는 동안엔 3D 그리기를 쉼 */
    const t = now / 1000;
    let kx = (keys.r ? 1 : 0) - (keys.l ? 1 : 0), kz = (keys.d ? 1 : 0) - (keys.u ? 1 : 0);
    if (jv && Math.hypot(jv.x, jv.z) > 0.18) { kx = jv.x; kz = jv.z; }
    if ((meA.act === 'cat' && meA.catLong && t - meA.actT >= DUR.fly) || (meA.flyCarryT && t - meA.flyCarryT >= DUR.fly - 0.2 && t - meA.flyCarryT < DUR.fly + 1.3)) { kx = kz = 0; meA.hasTgt = false; }   /* 끌기·안고 날기 끝: 그 자리에 멈춰 숨 고르기 */
    if (kx || kz) { if (inYaw === null) { const dx = look.x - camPos.x, dz = look.z - camPos.z; inYaw = Math.atan2(-dx, -dz); }   /* 누르기 시작할 때의 화면 방향으로 고정 (대문 지날 때 카메라가 돌아도 계속 같은 쪽으로) */
      const c = Math.cos(inYaw), sn = Math.sin(inYaw), x2 = kx * c + kz * sn; kz = -kx * sn + kz * c; kx = x2; } else inYaw = null;   /* 화면을 돌려도 방향키는 화면 기준 */
    if ((kx || kz) && SWS && SWS.ph === 'fly') kx = kz = 0;
    if ((kx || kz) && SWS) swingOff();
    if (kx || kz) { const l = Math.hypot(kx, kz); if (meA.neol) neolOff(); if (meA.seat) seat(null); meA.sit = false; meA.scope = false; if (meA.lie) lie(false); if (meA.bath) bath(false); meA.tgt.copy(meA.pos).add(new T.Vector3(kx / l, 0, kz / l).multiplyScalar(0.6)); meA.hasTgt = true; }
    neolFrame(); swingFrame(dt); step(meA, dt, true); pose(meA, now, dt);
    others.forEach(a => { step(a, dt, false); pose(a, now, dt); });
    send(now);
    /* 버튼 자리 */
    let nk = '';
    if (meA.faint) nk = 'faint';
    else if ([...others.values()].some(a => a.faint && a.floor === meA.floor && a.pos.distanceTo(meA.pos) < 1.9)) nk = 'heal';
    else if (meA.lie) nk = !meA.cuddle && [...others.values()].some(a => a.lie) ? 'cuddle' : 'getup';
    else if (SWS) nk = SWS.ph === 'swing' ? (SWS.amp >= SWMAX * 0.92 ? 'swingrel' : 'swingpump') : '';
    else if (meA.neol) nk = 'neoljump';
    else if (meA.bath) nk = 'getout';
    else if (meA.sit && meA.seat) nk = 'standup';
    else if (!meA.sit && !meA.scope) { let best = 1e9; ZONES.forEach(zn => { if (zn.f !== meA.floor || zn.hidden) return; const d = Math.hypot(meA.pos.x - zn.x, meA.pos.z - zn.z); if (d < zn.r && d < best && (zn.f !== 2 || onRoof(zn.x, zn.z, 2) === onRoof(meA.pos.x, meA.pos.z, 2))) { best = d; nk = zn.k; } });
      if (!nk && meA.floor === 0 && meA.pos.distanceTo(dog.pos) < (onBeachX(meA.pos.z) ? 1.3 : 2.2) && meA.act !== 'pet') nk = 'dog'; }
    if (nk === 'fire' && !FIRE.lit) nk = 'firelight';
    if (nk !== nearK) { nearK = nk; o.near(nk ? (EXTRA[nk] || ZONES.find(z => z.k === nk)) : null); }
    /* 실내: 위층과 앞벽 숨기기 */
    const roofMe = onRoof(meA.pos.x, meA.pos.z, meA.floor) || onBalc(meA.pos.x, meA.pos.z, meA.floor), inside = !roofMe && (meA.floor > 0 || insideHouse(meA.pos.x, meA.pos.z));
    const f = meA.floor;
    G.g1f.visible = !inside; G.g2f.visible = !inside; G.g1.visible = !inside || f === 0; G.g2.visible = !inside || f >= 1; G.roof.visible = !inside || f >= 2;
    G.gA.visible = !inside || f >= 2; G.i1.visible = inside && f === 0; G.i2.visible = inside && f >= 1; G.iA.visible = roofMe || (inside && f >= 2); G.gAf.visible = !inside; G.gAr.visible = !inside; G.ext.visible = !inside; OUTL.visible = !inside; snow.visible = SNOWING && !inside;
    XWALLS.forEach(w => { let hide = 0;   /* 0 = 보임, ±1 = 숨김(카메라가 벽의 어느 쪽에 있는지) */
      if (inside && w.f === f && !(f === 2 && roofMe)) { const pu = w.ax === 'x' ? meA.pos.z : meA.pos.x, pv = w.ax === 'x' ? meA.pos.x : meA.pos.z, cu = w.ax === 'x' ? camPos.z : camPos.x, cv = w.ax === 'x' ? camPos.x : camPos.z;
        if ((cu - w.k) * (pu - w.k) < 0) { const tt = (w.k - pu) / (cu - pu), vi = pv + tt * (cv - pv); const yi = F[f] + 1.4 + tt * (camPos.y - F[f] - 1.4); if ((yi < (w.top || 99) + 0.15 || Math.abs(pu - w.k) > 2.5) && vi > w.a0 - 1.0 && vi < w.a1 + 1.0 && !(w.gaps && ((Math.abs(pu - w.k) < 1.5 && w.gaps.some(([c, gw]) => Math.abs(vi - c) < gw / 2 - 0.1)) || (Math.abs(pu - w.k) < 2.4 && Math.abs(cu - w.k) < 2.5 && w.gaps.some(([c, gw]) => Math.abs(pv - c) < gw / 2 + 0.3))))) hide = cu > w.k ? 1 : -1; }   /* 문틈으로 보이거나 방금 문을 지나는 중이면 벽을 숨기지 않음 (카메라가 따라 들어오는 동안 벽이 사라졌다 나타나는 깜빡임 방지) */
        if (!hide && Math.abs(cu - w.k) < 0.8 && !(w.gaps && Math.abs(pu - w.k) < 2.4 && w.gaps.some(([c, gw]) => Math.abs(pv - c) < gw / 2 + 0.3)) && cv > w.a0 - 0.8 && cv < w.a1 + 0.8) hide = w.hid || (cu > w.k ? 1 : -1);   /* 카메라가 벽에 거의 붙으면(벽 속을 지나면) 숨김: 화면 가득 벽이 깜빡이는 것 방지 */
        if (!hide && w.hid && Math.abs(pu - w.k) < 1.1 && pv > w.a0 - 0.6 && pv < w.a1 + 0.6) hide = w.hid; }   /* 문 지나는 중(벽 바로 옆)엔 숨김 유지: 카메라가 뒤따라오며 벽이 깜빡이지 않게 */
      if (hide !== w.hid && !hide) { if (!w.offT) w.offT = t; if (t - w.offT < 0.35) hide = w.hid; } else w.offT = 0;   /* 다시 보이게 할 땐 0.35초 기다림 */
      if (hide !== w.hid) { const was = w.hid; w.hid = hide; w.ms.forEach(m => { m.visible = !hide; }); w.stubs.forEach(m => { m.visible = !!hide; });
        if (was) w.side[was].forEach(m => { m.visible = true; }); if (hide) w.side[hide].forEach(m => { m.visible = false; }); } });
    if (tubWater && G.g1.visible && !reduce) { const pa = tubWater.geometry.attributes.position, b = tubWater.userData.base, amp = 0.012 + (meA.bath || [...others.values()].some(a => a.bath) ? 0.02 : 0);
      for (let i = 0; i < pa.count; i++) { const x = b[i * 3], y = b[i * 3 + 1]; pa.array[i * 3 + 2] = Math.sin(x * 9 + t * 3) * amp + Math.cos(y * 7 - t * 2.4) * amp; }
      pa.needsUpdate = true; tubWater.material.map.offset.y = (t * 0.03) % 1; tubFoam.forEach((m, i) => { m.position.y = 0.52 + Math.sin(t * 2 + i) * 0.015; m.rotation.y = Math.sin(t * 0.5 + i) * 0.4; }); }
    if (f === 1 && inside && !reduce) { disco.rotation.y = t * 0.8; discoDots.forEach((m, i) => { const a = m.userData.a + t * 0.6; m.position.x = DISCO[0] + Math.cos(a) * m.userData.rr; m.position.z = DISCO[1] + Math.sin(a) * m.userData.rr * 1.2; }); }
    if (inside !== wasInside) { wasInside = inside; if (inside === false && !roofMe) callDog(meA); }
    { const kar = inside && f === 1 && meA.pos.x < -2.5 && meA.pos.z > -11; if (kar !== inKar) { inKar = kar; if (o.music) o.music(kar ? 'disco' : 'xmas'); } }
    others.forEach(a => { a.g.visible = !inside || a.floor === f || (f === 2 && a.floor === 1); });
    /* 바닷가: 움직임 + 러닝 기록 (출발선을 지나면 한 바퀴 시작) */
    const onB = onBeachX(meA.pos.z);
    sc.fog.near = onB ? 130 : 80; sc.fog.far = onB ? 460 : 280;
    if (BEACH) BEACH.update(t, dt, cam.position);   /* 집에서도 바닷가가 보이니 파도는 늘 움직임 */
    if (onB) { const L = [[meA.pos.x, meA.pos.z, meA.swim || 0, meA.moving]]; others.forEach(a => { if (onBeachX(a.pos.z)) L.push([a.pos.x, a.pos.z, a.swim || 0, a.moving]); }); BEACH.swimFx(t, L); }
    if (onB !== wasOnB) { wasOnB = onB; if (o.beachUI) o.beachUI(onB); }
    /* 강아지 */
    dog.t += dt;
    if (dogHost()) { let bf = onB ? meA : null; if (!bf) others.forEach(a => { if (!bf && onBeachX(a.pos.z)) bf = a; });
      if (bf) { if (!onBeachX(dog.pos.z)) { dog.pos.set(bf.pos.x - 1.5, 0, bf.pos.z - 1.2); dog.tgt.copy(dog.pos); } if (!['fetch', 'return', 'pet', 'happy'].includes(dog.mode)) { dog.mode = 'beach'; dog.follow = bf; } }
      else if (onBeachX(dog.pos.z)) { dog.pos.set(1.5, 0, 12.5); dog.tgt.copy(dog.pos); dog.mode = 'wander'; } }
    if (!dogHost() && dogNet) dogFollowStep(t);
    else if (dog.mode === 'run' && dog.follow) {
      const fa = dog.follow; if (fa.floor !== 0 || insideHouse(fa.pos.x, fa.pos.z)) dog.mode = 'wander';
      else { const d = dog.pos.distanceTo(fa.pos); if (d > 1.3) { dog.tgt.copy(fa.pos); } else { dog.mode = 'happy'; dog.t = 0; dog.tgt.copy(dog.pos); dogBark(); } if (dog.t > 9) dog.mode = 'wander'; }
    } else if (dog.mode === 'fetch') { if (ball.phase === 'ground' || ball.phase === 'fly') { dog.tgt.copy(ball.mesh.position); dog.tgt.y = 0; if (ball.phase === 'ground' && dog.pos.distanceTo(dog.tgt) < 0.7) { ball.phase = 'carried'; dog.mode = 'return'; dog.t = 0; } } else dog.mode = 'wander'; if (dog.t > 14) { dog.mode = 'wander'; ball.phase = 'none'; ball.mesh.visible = false; } }
    else if (dog.mode === 'return') { const fa = ball.by; if (!fa || fa.floor !== 0 || insideHouse(fa.pos.x, fa.pos.z) || dog.t > 12) { ball.phase = 'ground'; ball.mesh.position.set(dog.pos.x, 0.15, dog.pos.z); dog.mode = 'wander'; ball.hideAt = t + 4; }
      else { const d = dog.pos.distanceTo(fa.pos); if (d > 1.2) dog.tgt.copy(fa.pos); else { ball.phase = 'ground'; const fw = v3.set(Math.sin(dog.rot), 0, Math.cos(dog.rot)); ball.mesh.position.set(dog.pos.x + fw.x * 0.6, 0.15, dog.pos.z + fw.z * 0.6); ball.hideAt = t + 4; dog.mode = 'happy'; dog.follow = fa; dog.t = 0; dog.tgt.copy(dog.pos); dogBark(); } } }
    else if (dog.mode === 'goeat') { dog.tgt.copy(EATAT); if (dog.pos.distanceTo(EATAT) < 0.25 || dog.t > 10) { dog.mode = 'eat'; dog.t = 0; dog.tgt.copy(dog.pos); } }
    else if (dog.mode === 'eat') { dog.rot = Math.atan2(BOWL.x - dog.pos.x, BOWL.z - dog.pos.z); if (Math.floor(dog.t * 2) !== Math.floor((dog.t - dt) * 2)) { dogBub.textContent = '냠냠'; dogBub.hidden = false; barkT = t; } food.scale.setScalar(Math.max(0.05, 1 - dog.t / 5)); if (dog.t > 5) { food.visible = false; dog.mode = 'happy'; dog.follow = null; dog.t = 0; dogBub.textContent = '꺼억 ♥'; barkT = t + 1; } }
    else if (dog.mode === 'beach') { const fa = dog.follow || meA, d = (fa.swim || 0) > 0.2 ? 0 : dog.pos.distanceTo(fa.pos); if (d > 3.8) dog.tgt.set(fa.pos.x - Math.sin(fa.rot) * 2.9 + 0.8, 0, fa.pos.z - Math.cos(fa.rot) * 2.9); else if (dog.pos.distanceTo(dog.tgt) < 0.2) dog.tgt.copy(dog.pos); }
    else if (dog.mode === 'pet') { if (dog.follow) dog.rot = Math.atan2(dog.follow.pos.x - dog.pos.x, dog.follow.pos.z - dog.pos.z); if (dog.t > 3.2) { dog.mode = 'wander'; dog.wait = 2; } }
    else if (dog.mode === 'happy') { if (dog.follow) dog.rot = Math.atan2(dog.follow.pos.x - dog.pos.x, dog.follow.pos.z - dog.pos.z); if (dog.t > 4) { dog.mode = 'wander'; dog.wait = 1; } }
    else if (dog.pos.distanceTo(dog.tgt) < 0.2) { dog.wait -= dt; if (dog.wait <= 0) { dog.tgt.copy(yardPoint()); dog.wait = 2 + Math.random() * 4; } }
    { const d = v3.copy(dog.tgt).sub(dog.pos); d.y = 0; const dist = d.length(), sp = dog.mode === 'beach' ? (dist > 5 ? 9.5 : runOn ? 7.8 : 4.4) : dog.mode === 'run' || dog.mode === 'fetch' || dog.mode === 'return' ? 7 : dog.mode === 'goeat' ? 4 : 1.6;
      dog.moving = dist > 0.15 && dog.mode !== 'happy' && dog.mode !== 'eat' && !(dog.mode === 'pet' && dog.t > 0.6);
      if (dog.moving) { dog.pos.addScaledVector(d.normalize(), Math.min(dist, sp * dt)); resolve(dog.pos, 0, 0.45); if (!onBeachX(dog.pos.z) && insideHouse(dog.pos.x, dog.pos.z)) dog.pos.z = -5.4; dog.rot += (((Math.atan2(d.x, d.z) - dog.rot + Math.PI * 3) % (Math.PI * 2)) - Math.PI) * Math.min(1, dt * 10); }
      dog.walk += dog.moving ? dt * (sp > 3 ? 18 : 9) : 0;
      const jumpY = dog.jump > 0 ? Math.sin((0.6 - dog.jump) / 0.6 * Math.PI) * 0.6 : (dog.mode === 'happy' ? Math.abs(Math.sin(t * 8)) * 0.15 : 0); dog.jump = Math.max(0, dog.jump - dt);
      dog.g.position.set(dog.pos.x, jumpY, dog.pos.z); dog.g.rotation.y = dog.rot;
      const ls = dog.moving && !reduce ? Math.sin(dog.walk) * 0.6 : 0; dog.legs[0].rotation.x = ls; dog.legs[3].rotation.x = ls; dog.legs[1].rotation.x = -ls; dog.legs[2].rotation.x = -ls;
      dog.tail.rotation.z = reduce ? 0 : Math.sin(t * (dog.mode === 'wander' ? 6 : dog.mode === 'pet' ? 28 : 20)) * 0.6;
      dog.head.rotation.x = dog.mode === 'happy' ? -0.25 : dog.mode === 'pet' ? -0.35 + Math.sin(t * 6) * 0.08 : dog.mode === 'eat' ? 0.55 + Math.abs(Math.sin(t * 10)) * 0.2 : 0;
      dog.g.rotation.z = dog.mode === 'pet' && dog.t > 0.6 ? Math.sin(t * 3) * 0.08 : 0; }
    if (t - barkT > 1.2) dogBub.hidden = true;
    /* 공·눈덩이 */
    if (ball.phase === 'fly') { ball.t += dt; const k2 = Math.min(1, ball.t / 0.9); ball.mesh.position.lerpVectors(ball.from, ball.to, k2); ball.mesh.position.y = ball.from.y * (1 - k2) + 0.15 + Math.sin(k2 * Math.PI) * 3; if (k2 >= 1) { ball.phase = 'ground'; ball.mesh.position.y = 0.15; } }
    else if (ball.phase === 'carried') { ball.mesh.position.copy(dog.head.localToWorld(v3.set(0, -0.16, 0.36))); }
    else if (ball.phase === 'ground' && ball.hideAt && t > ball.hideAt && dog.mode !== 'fetch') { ball.phase = 'none'; ball.mesh.visible = false; ball.hideAt = 0; }
    for (let i = snowballs.length - 1; i >= 0; i--) { const sb = snowballs[i]; sb.t += dt; const k2 = Math.min(1, sb.t / sb.dur);
      if (sb.target) sb.to.set(sb.target.pos.x, 1.0, sb.target.pos.z);
      sb.m.position.lerpVectors(sb.from, sb.to, k2); sb.m.position.y += Math.sin(k2 * Math.PI) * 1.2;
      if (k2 >= 1) { sc.remove(sb.m); snowballs.splice(i, 1); splash(sb.to); if (sb.target && sb.target.floor === 0) { play(sb.target, 'snowhit'); if (sb.onHit) sb.onHit(); } } }
    for (let i = luv.length - 1; i >= 0; i--) { const h = luv[i]; h.t += dt; h.m.visible = h.t > 0; if (h.t > 0) { h.m.position.y += dt * 0.8; h.m.material.opacity = Math.max(0, 1 - h.t / 1.8); } if (h.t > 1.8) { sc.remove(h.m); luv.splice(i, 1); } }
    for (let i = puffs.length - 1; i >= 0; i--) { const pf = puffs[i]; pf.t += dt; pf.m.position.addScaledVector(pf.v, dt); pf.v.y -= dt * 6; pf.m.material.opacity = Math.max(0, 1 - pf.t / 0.7); if (pf.t > 0.7) { sc.remove(pf.m); puffs.splice(i, 1); } }
    { const pulse = 0.45 + 0.35 * Math.abs(Math.sin(t * 2.5)); if (downArrow) downArrow.material.opacity = pulse; if (exitArrow) { exitArrow.material.opacity = pulse; exitArrow.visible = inside; } if (atticArrow) atticArrow.material.opacity = pulse; }
    /* 반짝임·눈·트리 */
    if (!reduce) {
      bulbMats.forEach((m, i) => { const v = 0.9 + 0.1 * Math.sin(t * 1.6 + i * 1.3); m.color.setHex(BC[i]).multiplyScalar(v); });
      orn.forEach((m, i) => { m.material.emissiveIntensity = 0.3 + 0.5 * Math.max(0, Math.sin(t * 1.8 + i)); });
      catBulbs.forEach((m, i) => { m.emissiveIntensity = 0.35 + 0.9 * Math.max(0, Math.sin(t * 2.2 + i * 1.7)); }); if (catM) catM.tick(t);
      const pa = snowGeo.attributes.position.array; for (let i = 0; i < SN; i++) { pa[i * 3 + 1] -= dt * (0.6 + (i % 5) * 0.12); pa[i * 3] += Math.sin(t + i) * dt * 0.2; if (pa[i * 3 + 1] < 0) pa[i * 3 + 1] = 20 + Math.random() * 2; }
      snowGeo.attributes.position.needsUpdate = true;
      hearts.forEach((h, i) => { h.rotation.y = t * 1.5 + i; });
    }
    snow.position.set(meA.pos.x, 0, meA.pos.z);
    { const rf = onRoof(meA.pos.x, meA.pos.z, meA.floor) || onBalc(meA.pos.x, meA.pos.z, meA.floor), ih = !rf && (meA.floor > 0 || insideHouse(meA.pos.x, meA.pos.z)) && !onBeachX(meA.pos.z); rainTick(dt, ih); if (window.Sound && Sound.amb && (t - (window.__rainS || 0) > 0.3)) { window.__rainS = t; Sound.amb('rain', RAIN.lv * (ih ? 0.4 : 1)); } }
    if (G.i1.visible && t - tvLast > 1 / 15) { tvLast = t; drawTV(t); tvTex.needsUpdate = true; }
    tickSky(t); stars.position.copy(cam.position);
    if (window.Sound && Sound.amb && (t - (window.__ambT || 0) > 0.2)) { window.__ambT = t; const bx = onBeachX(meA.pos.z);
      Sound.amb('sea', bx ? Math.max(0.35, Math.min(1, 1.15 - ((3 - meA.pos.z) + 40) / 40)) : 0);   /* 바다 소리는 대문 밖(바닷가)에서만 */   /* 집 앞이 바다라 마당에서도 파도 소리가 은은하게 */
      const fd = Math.hypot(meA.pos.x - FIRE.x, meA.pos.z - FIRE.z); Sound.amb('fire', FIRE.lit && !bx && meA.floor === 0 && !insideHouse(meA.pos.x, meA.pos.z) ? (meA.seat === 'fire' ? 1 : Math.max(0, 1 - fd / 8)) : 0); }
    BL.tgt = SKY.k && SKY.k.night > 0.5 ? 1 : 0; if (Math.abs(BL.tgt - BL.cur) > 0.001) { BL.cur += Math.sign(BL.tgt - BL.cur) * Math.min(Math.abs(BL.tgt - BL.cur), dt * 0.6); const v = Math.max(0.01, BL.cur); BLINDS.forEach(m => { m.scale.y = v; m.userData.bar.position.y = -0.02 - m.userData.h * v; }); }
    for (let i = flyH.length - 1; i >= 0; i--) { const f = flyH[i], u = Math.max(0, Math.min(1, (t - f.userData.t0) / 0.9)), to = v3.set(meA.pos.x, F[meA.floor] + 1.4, meA.pos.z);
      f.position.lerpVectors(f.userData.from, to, u); f.position.y += Math.sin(u * Math.PI) * 1.6; f.rotation.y = t * 8; f.scale.setScalar(0.35 * (1 - u * 0.6)); if (u >= 1) { sc.remove(f); flyH.splice(i, 1); } }
    if (!inside && hearts.length && Math.abs(meA.pos.x) < 200) hearts.forEach(h => { const s0 = h.userData.s0 || (h.userData.s0 = h.scale.x); h.scale.setScalar(s0 * (1 + 0.06 * Math.sin(t * 2.4 + h.userData.ph))); h.lookAt(cam.position); h.rotateZ(Math.sin(h.userData.ph * 10.1) * 0.3 + Math.sin(t * 1.3 + h.userData.ph) * 0.08); });   /* 하트가 늘 카메라 쪽을 보며 살랑 */ if (t - ddT > 30) { ddT = t; drawDday(); }
    if (BREW.t >= 0) { const bt = performance.now() / 1000 - BREW.t; BREW.steam.forEach(p => { const q = (bt * 0.6 + p.userData.ph) % 1; p.position.set(Math.sin(q * 9 + p.userData.ph * 20) * 0.05, q * 0.5, 0.05); p.scale.setScalar(0.6 + q); p.material.opacity = 0.8 * (1 - q); });
      if (bt > 2.6) { BREW.t = -1; BREW.g.visible = false; act('drink', 'latte'); } }
    giftTick(t); newyTick(t);
    if (FIRE.lit && performance.now() - FIRE.litAt > 60 * 60 * 1000) setFire(false);
    if (FIRE.lit && Math.abs(meA.pos.x - FIRE.x) < 40) { FIRE.flames.forEach(f => { const u = f.userData, k = 0.8 + 0.25 * Math.sin(t * 9 + u.ph) + 0.12 * Math.sin(t * 23 + u.ph * 2); f.scale.set(1 + 0.08 * Math.sin(t * 13 + u.ph), k, 1 + 0.08 * Math.cos(t * 11 + u.ph)); f.position.y = 0.25 + u.h * k / 2; f.position.x = u.x + 0.03 * Math.sin(t * 7 + u.ph); });
      FIRE.sparks.forEach(sp => { const p = (t * 0.45 + sp.userData.ph) % 1; sp.position.set(Math.sin(sp.userData.ph * 40 + t) * 0.25 * p, 0.4 + p * 2.2, Math.cos(sp.userData.ph * 30 + t) * 0.25 * p); sp.material.opacity = 1 - p; });
      FIRE.light.intensity = (0.6 + 1.2 * (SKY.k ? SKY.k.night : 0)) * (0.85 + 0.15 * Math.sin(t * 17) * Math.sin(t * 5.3)); }
    bubbles.forEach(b => { b.position.y = b.userData.y0 + Math.sin(t * 2.4 + b.userData.ph) * 0.05; });
    boardTags.tick(t); diaryTags.tick(t);
    if (wishFx.visible && G.iA.visible) { const bb = wishFx.userData.bb; bb.position.y = bb.userData.y0 + Math.sin(t * 2.2) * 0.06; bb.lookAt(cam.position);
      wishFx.children.forEach(c => { if (c.userData.k == null) return; const k = c.userData.k, a = t * 0.9 + k * 0.7, r = 0.45 + 0.08 * Math.sin(t * 1.5 + k); c.position.set(Math.cos(a) * r, -0.2 + 0.5 * Math.sin(t * 0.8 + k * 0.9), Math.sin(a) * r); c.lookAt(cam.position); c.material.opacity = 0.4 + 0.6 * Math.abs(Math.sin(t * 3 + k)); }); }
    if (diaryFx.visible && G.i2.visible) diaryFx.children.forEach(c => { if (c.userData.k == null) return; const k = c.userData.k, a = t * 1.3 + k * 0.9, r = 0.22 + 0.06 * Math.sin(t * 2 + k);
      c.position.set(Math.cos(a) * r, 0.12 + 0.1 * Math.sin(t * 1.7 + k * 1.3), Math.sin(a) * r); c.rotation.y = t * 3 + k; c.material.opacity = 0.5 + 0.5 * Math.sin(t * 5 + k * 2); });
    /* 물주기 효과 */
    const wt = t - waterT;
    can.rotation.z = wt < 2.2 ? -0.9 * Math.min(1, wt * 3) * (wt < 1.8 ? 1 : (2.2 - wt) / 0.4) : 0; { const d = 0.72 * (potK - 1); can.position.set(wt < 2.2 ? -0.55 - d * 0.7 : -0.9 - d, wt < 2.2 ? 0.9 + 0.7 * (potH - 1) : 0, 0.4); }
    drops.forEach((d, i) => { const p = (wt * 1.6 + i / drops.length) % 1; d.visible = wt < 2; d.position.set(-0.15 - 0.5 * (potK - 1) + Math.sin(i) * 0.08, 1.2 - p * 1.15, 0.35 + Math.cos(i) * 0.08); });
    ltLeaves.forEach((m, i) => { m.scale.setScalar(1 + (wt < 1.5 ? Math.sin(wt * 8 + i) * 0.06 : 0)); });
    /* 카메라 */
    const off = inside || roofMe ? camIn : onBeachX(meA.pos.z) ? v3.set(0, 5.4, -9.2).multiplyScalar(camK) : v3.copy(camOff).multiplyScalar(camK);
    const SS = meA.sit && meA.seat ? SEATS[meA.seat] : null;
    const want = SS ? new T.Vector3(SS.cam[0], F[SS.f] + SS.cam[1], SS.cam[2]) : new T.Vector3(meA.pos.x, F[f], meA.pos.z).add(off);
    if (kick && t - kick.t < 0.4 && kick.a === meA) want.x += Math.sin(t * 60) * 0.15;
    let lookT = SS ? new T.Vector3(SS.look[0], F[SS.f] + SS.look[1], SS.look[2]) : new T.Vector3(inside || roofMe || onBeachX(meA.pos.z) ? meA.pos.x : meA.pos.x * 0.85, F[f] + (inside || roofMe ? 1 : 2.2), meA.pos.z + (onBeachX(meA.pos.z) && !inside && !roofMe ? 6 : -(inside || roofMe ? 2.5 : 6)));   /* 바닷가에선 바다(남쪽)를 봄 */
    /* 어디서 얼마나 멀리 볼 수 있나: 옥상·테라스는 멀리, 마당은 조금, 바닷가는 거의 그대로 (바다에서 마당 안이 보이지 않게), 집 안은 1.25 */
    { const onB = f === 0 && onBeachX(meA.pos.z);
      zoomMax = roofMe ? 1.9 : inside ? 1.25 : onB ? 1.08 : 1.3; pitchMax = onB ? 0.12 : 0.6;
      if (camZoom > zoomMax || camPitch > pitchMax) { camZoom = Math.min(camZoom, zoomMax); camPitch = Math.min(camPitch, pitchMax); camChanged(); } }
    if (camYaw || camPitch || camZoom !== 1) {   /* 손가락·마우스로 돌린 각도와 확대/축소 적용 (앉았을 땐 보는 곳, 아니면 내 캐릭터를 중심으로 회전) */
      const pv = SS ? lookT.clone() : new T.Vector3(meA.pos.x, F[f] + 1.2, meA.pos.z), cy = Math.cos(camYaw), sy = Math.sin(camYaw), zk = camZoom;
      const rot = v => { const x = v.x * cy + v.z * sy, z = -v.x * sy + v.z * cy; v.x = x; v.z = z; return v; };
      const d = rot(want.clone().sub(pv)); d.y = Math.max(0.6, d.y * (1 + camPitch * 1.6)); d.multiplyScalar(zk);
      if (f === 0 && !SS && onBeachX(meA.pos.z)) { const t = (1 - Math.cos(camYaw)) / 2; d.y = d.y * (1 - t) + 1.35 * t; }   /* 바닷가에서 집 쪽을 보면 눈높이로 낮춤: 울타리 너머 마당 안은 안 보이고 집·옥상만 */ want.copy(pv).add(d);
      lookT = pv.clone().add(rot(lookT.clone().sub(pv))); }
    let balFP = false;
    if (!SS && onBalc(meA.pos.x, meA.pos.z, f)) {   /* 테라스에서 시점을 집 쪽으로 돌리면 카메라가 벽 안으로 들어가지 않게: 내 뒤(벽 앞)로 붙여 마당 쪽을 내다봄 */
      const left = meA.pos.x < -2.62 || meA.pos.z > -4.75, nx = left ? -TWS : 0, nz = left ? -TWC : -1;
      const dist = left ? ((meA.pos.x + 2.6) * TWS + (meA.pos.z + 4.8) * TWC) + 1.45 : meA.pos.z + 6.0;
      const pv = new T.Vector3(meA.pos.x, F[f] + 1.2, meA.pos.z), v = want.clone().sub(pv), inw = v.x * nx + v.z * nz, room = Math.max(0.1, dist - 0.2);
      if (inw > room) { const hx = v.x, hz = v.z, hl = Math.hypot(hx, hz) || 1, k = room / inw; balFP = room < 1.1;   /* 너무 가까우면 내 캐릭터는 숨김 (머리가 화면을 가림) */
        want.set(pv.x + hx * k, F[f] + 2.35, pv.z + hz * k);
        lookT = new T.Vector3(want.x - hx / hl * 12, F[f] + 0.4, want.z - hz / hl * 12); } }
    /* 마당·옥상에서 시점을 돌렸을 때 집(마당) 또는 다락방·옥상 위 덩어리(옥상)가 카메라와 나 사이를 막으면, 막히기 바로 앞으로 카메라를 당김 */
    const camBoxes = !SS && f === 0 && !inside && !onBeachX(meA.pos.z) ? [[HX0 - 0.35, HX1 + 0.35, -0.5, 10.6, HZ0 - 0.35, HZ1 + 0.35]]
      : !SS && f === 2 && roofMe ? [[AX0 - 0.85, AX1 + 0.85, F[2] - 0.5, F[2] + 3.6, AZ0 - 0.85, AZ1 + 0.85], [2.57 - 0.05, 10.1 + 0.05, F[2] - 0.5, 8.45, -8.63 - 0.05, -4.5 + 0.05]] : null;
    if (camBoxes) {
      const pv = new T.Vector3(meA.pos.x, F[f] + 1.6, meA.pos.z);   /* 머리 꼭대기 기준 */
      const hitT = w => { const v = w.clone().sub(pv); let tm = 1;
        camBoxes.forEach(([x0, x1, y0, y1, z0, z1]) => { let t0 = 0, t1 = 1, hit = true;
          [[pv.x, v.x, x0, x1], [pv.y, v.y, y0, y1], [pv.z, v.z, z0, z1]].forEach(([o, dv, lo, hi]) => { if (!hit) return; if (Math.abs(dv) < 1e-6) { if (o < lo || o > hi) hit = false; return; }
            let a = (lo - o) / dv, b = (hi - o) / dv; if (a > b) [a, b] = [b, a]; t0 = Math.max(t0, a); t1 = Math.min(t1, b); if (t0 > t1) hit = false; });
          if (hit && t0 > 0 && t0 < tm) tm = t0; }); return tm; };
      let tm = hitT(want);
      if (tm < 1 && f === 2) {   /* 옥상: 먼저 카메라를 더 높이 들어 다락방 위로 넘겨 봄 (기본 시점은 그대로 나를 비춤) */
        for (const up of [1.5, 3, 4.5, 6]) { const w2 = want.clone(); w2.y += up; if (hitT(w2) >= 1) { want.copy(w2); tm = 1; break; } } }
      const v = want.clone().sub(pv);
      if (tm < 1) { const hl = Math.hypot(v.x, v.z) || 1, room = tm * hl;
        if (room > 4.5) want.set(pv.x + v.x * tm, Math.max(pv.y + v.y * tm, F[f] + 2.2), pv.z + v.z * tm);
        else { balFP = room < 3; want.set(pv.x + v.x * tm, F[f] + 2.35, pv.z + v.z * tm); lookT = new T.Vector3(want.x - v.x / hl * 12, F[f] + 0.4, want.z - v.z / hl * 12); } } }
    if (meA.neol && NEWY.neol && NEWY.neol.active && !SS) {   /* 널뛰기: 높이 뛸수록 카메라가 물러나며 위까지 보여줌 */
      const Hm = Math.max(...neolRiders().map(a => NEOLH[a.neolPow | 0] || 0)); NS.camH = (NS.camH || 0) + (Math.min(18, Hm) - (NS.camH || 0)) * Math.min(1, dt * 1.5);
      if (NS.camH > 1.3) { const pv = new T.Vector3(meA.pos.x, 1.2, meA.pos.z), k = 1 + NS.camH / 14; want.sub(pv).multiplyScalar(k).add(pv); want.y += NS.camH * 0.35; lookT.y += NS.camH * 0.5; } }
    let swCam = null;
    if (SWS && NEWY.sw) { if (SWS.ph === 'swing') { const phi = swMe().phi, P = swSeatPos(phi), eye = new T.Vector3(P.x, P.y + 0.95, P.z - 0.12);   /* 그네 탄 눈높이: 바다 쪽 */
        swCam = [eye, new T.Vector3(P.x, eye.y - 1.6 - Math.sin(phi) * 3, P.z + 14)]; balFP = true; }
      else { const G2 = meA.g.position; swCam = [new T.Vector3(G2.x, G2.y + 2.6, G2.z - 7.5), new T.Vector3(G2.x, G2.y - 1.2, G2.z + 9)]; } }
    meA.g.visible = !balFP;
    if (swCam) { want.copy(swCam[0]); lookT.copy(swCam[1]); snapCam = true; }
    if (snapCam) { camPos.copy(want); snapCam = false; } else camPos.lerp(want, Math.min(1, dt * (inside || roofMe ? 5 : 3)));
    look.lerp(lookT, Math.min(1, dt * 5)); if (swCam) look.copy(lookT);
    { const fv = SS && SS.fov ? SS.fov : baseFov; if (Math.abs(cam.fov - fv) > 0.05) { cam.fov += (fv - cam.fov) * Math.min(1, dt * 5); cam.updateProjectionMatrix(); } }
    { const onP = !inside && f === 0 && meA.pos.z > -6.4 && meA.pos.z < -1.5 && Math.abs(meA.pos.x) < 11.5, onT = roofMe && f === 2 && ((meA.pos.x < 0.5 && meA.pos.z > -13.2) || (meA.pos.x > 2.2 && meA.pos.z > -11.6)), po = onP ? 0.15 : onT ? 0.3 : 1;   /* onT: 옥상에서 앞쪽 상자들이 나를 가릴 때 */ porchMats.forEach(m => { const bs = m.userData.base || 1, tg = po * bs; m.opacity += (tg - m.opacity) * Math.min(1, dt * 6); m.depthWrite = bs === 1 && m.opacity > 0.95; }); }
    { const ts = ltTree.scale.x, c = v3.set(lt.position.x, ltTree.position.y + 1.2 * ts, lt.position.z), R = 0.95 * ts + 0.3, A = camPos, Bp = new T.Vector3(meA.pos.x, F[f] + 1, meA.pos.z);
      const ab = Bp.clone().sub(A), u = Math.max(0, Math.min(1, c.clone().sub(A).dot(ab) / Math.max(1e-6, ab.lengthSq()))), d = A.clone().addScaledVector(ab, u).distanceTo(c);
      const want2 = !inside && d < R ? 0.1 : 1; LEAFM.opacity += (want2 - LEAFM.opacity) * Math.min(1, dt * 6); [LEAFM, TRUNKM, HEARTM, GOLDM].forEach(m => { m.opacity = LEAFM.opacity; m.depthWrite = LEAFM.opacity > 0.95; }); heartShine.opacity = 0.55 * LEAFM.opacity; }
    cam.position.copy(camPos); cam.lookAt(look);
    pileTick();
    { const sh = tyTick(t, dt); dizzyTick(t); if (sh > 0) { const k = sh * 0.12; cam.position.x += (Math.random() - 0.5) * k; cam.position.y += (Math.random() - 0.5) * k; } }
    if (MOON) { MOON.tick(dt); r.render(MOON.sc, MOON.cam); } else r.render(sc, cam);
    /* 느린지 재기: 들어오고 6초 뒤부터, 4초마다 평균 fps 확인. 두 번 연속 35fps 아래면 한 단계 낮춤 */
    if (document.hidden || now - qT > 1000) { qT = now; qN = 0; qW = now; } else { qT = now; qN++; if (now - qW > 4000) { const fps = qN * 1000 / (now - qW); qW = now; qN = 0;
      if (now - qStart > 6000) { qBad = fps < 35 ? qBad + 1 : 0; qGood = fps >= 54 ? qGood + 1 : 0;
        if (qBad >= 2 && qLv < 3) { qBad = 0; qGood = 0; if (qUpT) qNoUp = true; qLv++; try { localStorage.setItem(QK, qLv); } catch (e) {} r.setPixelRatio(qPR()); r.setSize(W, H2, false); }
        /* 다시 빨라지면(저전력 모드를 끈 뒤 등) 12초 넘게 54fps 이상일 때 한 단계씩 화질을 되돌림. 올렸다가 다시 느려지면 이번 접속에선 더 안 올림 */
        else if (qGood >= 3 && qLv > 0 && !qNoUp && now - qUpT > 20000) { qGood = 0; qUpT = now; qLv--; try { qLv ? localStorage.setItem(QK, qLv) : localStorage.removeItem(QK); } catch (e) {} r.setPixelRatio(qPR()); r.setSize(W, H2, false); } } } }
    { const n = o.nm(o.getMe()), mc = meA.dragged || (meA.act === 'lifted' && meA.liftBy), mx = mc ? meA.g.position.x : meA.pos.x, mz = mc ? meA.g.position.z : meA.pos.z, mu = mc ? Math.max(0, meA.g.position.y - F[f] - 0.3) : meA.neol ? Math.max(0, meA.g.position.y - F[f]) : 0; placeLabel(meA.tag, mx, F[f] + 2.25 + mu, mz, (n === '나' ? '나' : n + ' (나)') + (o.badge ? o.badge(o.getMe()) : ''), !balFP); meA.st = (o.getSt && o.getSt()) || '';
      placeLabel(meA.bub, mx, F[f] + (meA.sit ? 2.15 : 2.95) + mu, mz, null, true, !!meA.seat); if (t > meA.bubT) meA.bub.hidden = true; }
    others.forEach(a => { const vis = a.g.visible, carried = a.dragged || (a.act === 'lifted' && a.liftBy), gx = carried ? a.g.position.x : a.pos.x, gz = carried ? a.g.position.z : a.pos.z, up = carried ? Math.max(0, a.g.position.y - F[a.floor] - 0.3) : a.neol ? Math.max(0, a.g.position.y - F[a.floor]) : 0;   /* 들리거나 끌려갈 땐 이름표·상태·말풍선이 실제 몸을 따라감 */
      placeLabel(a.tag, gx, F[a.floor] + 2.25 + up, gz, o.nm(a.id) + (o.badge ? o.badge(a.id) : ''), vis); placeLabel(a.bub, gx, F[a.floor] + (a.sit ? 2.15 : 2.95) + up, gz, null, vis, !!meA.seat); if (t > a.bubT) a.bub.hidden = true; });
    declutter();
    placeLabel(dogBub, dog.pos.x, 1.7, dog.pos.z, null, true);
  }
  /* 그림(무늬) 자가 점검: 빨간 4×4 그림을 몰래 한 번 그려 보고 제대로 안 나오면(바닥 새까맣게·얼굴 하얗게 되는 고장) 새로고침.
     두 번 연속 실패하면 가벼운 화질로 낮춰 다시 시도, 그래도 안 되면 안내 문구 */
  { let busy = false;
    const texOK = () => { const c = document.createElement('canvas'); c.width = c.height = 4; const g = c.getContext('2d'); g.fillStyle = '#ff0000'; g.fillRect(0, 0, 4, 4);
      const d2 = g.getImageData(1, 1, 1, 1).data; if (!(d2[0] > 200 && d2[1] < 60)) return 'canvas';
      const tx = new T.CanvasTexture(c), rt = new T.WebGLRenderTarget(4, 4), s2 = new T.Scene(), ge = new T.PlaneGeometry(2, 2), mt = new T.MeshBasicMaterial({ map: tx }), oc = new T.OrthographicCamera(-1, 1, 1, -1, 0, 2);
      s2.add(new T.Mesh(ge, mt)); oc.position.z = 1; const px = new Uint8Array(4), prev = r.getRenderTarget();
      try { r.setRenderTarget(rt); r.render(s2, oc); r.readRenderTargetPixels(rt, 1, 1, 1, 1, px); } finally { r.setRenderTarget(prev); tx.dispose(); rt.dispose(); ge.dispose(); mt.dispose(); }
      return px[0] > 150 && px[1] < 90 ? 'ok' : 'gl'; };
    const note = msg => { let n = el.querySelector('.gfxnote'); if (!n) { n = document.createElement('div'); n.className = 'gfxnote'; n.style.cssText = 'position:absolute;left:12px;right:12px;top:12px;z-index:30;padding:10px 12px;border-radius:12px;background:rgba(30,24,28,.88);color:#fff;font-size:14px;line-height:1.45;text-align:center'; el.appendChild(n); n.onclick = () => n.remove(); } n.textContent = msg; };
    const check = () => { if (busy || document.hidden) return; let res = 'ok'; try { if (r.getContext().isContextLost()) res = 'gl'; else res = texOK(); } catch (e) { res = 'gl'; }
      if (res === 'ok') { try { sessionStorage.removeItem('olh_gfxfail'); } catch (e) {} return; }
      if (res === 'canvas') { note('브라우저가 그림 색을 바꾸고 있어요. 삼성 인터넷이라면 메뉴 → 다크 모드를 끄고 다시 들어와 주세요. (눌러서 닫기)'); return; }
      let n = 0; try { n = +sessionStorage.getItem('olh_gfxfail') || 0; sessionStorage.setItem('olh_gfxfail', String(n + 1)); } catch (e) {}
      if (n >= 2) { note('그림이 제대로 안 나오고 있어요. 브라우저를 완전히 껐다가 다시 들어와 주세요. (눌러서 닫기)'); return; }
      if (n === 1) { try { localStorage.setItem(QK, '3'); } catch (e) {} }
      busy = true; location.reload(); };
    setTimeout(check, 2500); setInterval(check, 20000);
    document.addEventListener('visibilitychange', () => { if (!document.hidden) setTimeout(check, 1200); }); }
  requestAnimationFrame(frame);
  callDog(meA);

  return {
    typhoon(start, dur) { TY.start = start || 0; if (dur) TY.dur = dur; }, onTyHit(fn) { TY.hitCb = fn; }, setDamage, setFaint, tyPos: () => TY.start ? tyPos(Math.max(0, Math.min(1, (Date.now() - TY.start) / (TY.dur * 1000)))) : null,
    setGiftBox(on, label) { GIFTB.on = !!on; GIFTB.g.visible = !!on; const z = ZONES.find(x => x.k === 'giftbox'); if (z) { z.hidden = !on; if (label) z.label = label; } nearK = '__'; },
    peers, board, marks, setRipe, harvestFx, setPouch, heartCount: () => hearts.length, menu(t) { drawMenu(t); }, brew, fireLit: () => FIRE.lit, lightFire() { act('light'); }, fireSince(at) { const ago = Date.now() - at; if (ago >= 0 && ago < 60 * 60 * 1000) { if (!FIRE.lit) setFire(true); FIRE.litAt = performance.now() - ago; } }, act, sit, seat, travel, setRun(v) { runOn = !!v; }, photoPose(where) { if (where === 'cat') { const c = catCam(); meA.hasTgt = false; meA.tgt.copy(meA.pos); meA.rot = Math.atan2(c.cam.x - meA.pos.x, c.cam.z - meA.pos.z); return; } if (onBeachX(meA.pos.z) && Math.hypot(meA.pos.x - (BEACH.BX - 28), meA.pos.z + 36) < 4) { meA.hasTgt = false; meA.tgt.copy(meA.pos); meA.rot = 0; } }, photo(where) { const sp = cam.position.clone(), sq = cam.quaternion.clone(), sf = cam.fov; if (where === 'cat') { const c = catCam(); cam.position.copy(c.cam); cam.fov = 55; cam.updateProjectionMatrix(); cam.lookAt(c.look); } else if (onBeachX(meA.pos.z) && BEACH && Math.hypot(meA.pos.x - (BEACH.BX - 28), meA.pos.z + 36) < 4) { cam.position.set(BEACH.BX - 28, 1.75, -32.0); cam.fov = 62; cam.updateProjectionMatrix(); cam.lookAt(BEACH.BX - 28, 1.55, -37); } r.render(sc, cam); const u = r.domElement.toDataURL('image/jpeg', 0.92); cam.position.copy(sp); cam.quaternion.copy(sq); cam.fov = sf; cam.updateProjectionMatrix(); return u; }, onBeach() { return onBeachX(meA.pos.z); }, go, setTree, lie, pet, scope, bath, cuddle, chat,
    water() { waterT = performance.now() / 1000; },
    setPic,
    setKind(k) { k = k === 'f' ? 'f' : k === 'g' ? 'g' : 'm'; if (meA.kind === k) return; meA = swapKind(meA, k); meA.tag.classList.add('me'); lastSent = ''; },
    neolOn, neolTap, neolOff, moonScene, swingOn, swingRelease, swingState() { return SWS && SWS.ph === 'swing' ? swMe() : null; }, swingPump,
    setOutfit(ot) { if (ot === 'santa') ot = 'hanbok'; if (!OUTS.includes(ot) || meA.outfit === ot) return; meA = swapKind(meA, meA.kind, ot); meA.tag.classList.add('me'); lastSent = ''; },
    outfit() { return meA.outfit; },
    welcome() { meA.floor = 0; meA.pos.set((Math.random() - 0.5) * 3, 0, 11); meA.tgt.copy(meA.pos); snapCam = true; callDog(meA); },
    kind() { return meA.kind; },
    active(v) { on = v; prev = performance.now(); },
    net() { lastSent = ''; },
    setRain(v) { RAIN.want = Math.max(0, Math.min(1, +v || 0)); },
    dragging() { const t = performance.now() / 1000; return meA.act === 'cat' && !!meA.catLong && !!meA.hugTo && t - meA.actT < 1; },   /* 방금 고양이로 변해 상대를 끌기 시작했나 */
    carrying() { const t = performance.now() / 1000; let on = false; others.forEach(a => { if (a.act === 'lifted' && a.liftBy === meA && t - a.actT < DUR.lifted + 0.6) on = true; }); return on; },   /* 지금 상대를 들고 있나 (날기로 데려가기 칭호) */
    lifted() { return (meA.act === 'lifted' && !!meA.liftBy) || !!dragLeader(meA) || (meA.act === 'hugged' && performance.now() / 1000 - meA.actT < DUR.hugged); }   /* 들렸을 때·끌려갈 때·안겼을 때는 행동 불가 */
  };
};
