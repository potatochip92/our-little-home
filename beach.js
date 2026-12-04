/* 바닷가 해안 산책로 맵 — world.js 가 같은 장면에 x = BX 만큼 떨어진 곳에 만든다.
   바다 쪽 나무 데크길 + 소나무 숲 흙길로 이어진 자연스러운 순환 산책로 (한 바퀴 500m). */
window.buildBeach = function (C) {
  const { T, sc, add, box, rbox, M, FM, Mc, FMc, flat, canTex, BRASS, CHROME, TRIM, potPlant } = C;
  const BX = 600, G = new T.Group(); G.position.set(BX, 0, 0); sc.add(G);
  const RW = 4.6;                                         /* 산책로 폭 */
  /* 바닷가 모양: 물가선은 구불구불, 모래사장 끝도 구불구불 */
  const shoreZ = x => -40 + 1.6 * Math.sin(x * 0.07) + 0.9 * Math.sin(x * 0.19 + 1);
  const sandS = x => -30.5 + 1.3 * Math.sin(x * 0.09 + 0.5) + 0.6 * Math.sin(x * 0.23);
  /* 산책로: 해안을 따라 나무 데크길, 소나무 숲 사이로 흙길. 자연스러운 곡선 순환 코스 */
  const CP = [[0, 28], [20, 30.5], [40, 26], [57, 21], [69, 8], [67, -9], [57, -21], [40, -26.5], [20, -25.5], [0, -27.5], [-20, -25.8], [-40, -27], [-57, -21.5], [-69, -7], [-67, 10], [-55, 23], [-37, 29], [-18, 26.5]];
  const curve = new T.CatmullRomCurve3(CP.map(([x, z]) => new T.Vector3(x, 0, z)), true, 'centripetal');
  const NS = 720, SP = curve.getSpacedPoints(NS), CUM = [0];
  for (let i = 1; i <= NS; i++) CUM.push(CUM[i - 1] + SP[i].distanceTo(SP[i - 1]));
  const L = CUM[NS];
  const UNIT_M = 500 / L;                                 /* 한 바퀴 = 500m */
  function cl(s) { s = ((s % L) + L) % L; let lo = 0, hi = NS; while (hi - lo > 1) { const m = (lo + hi) >> 1; if (CUM[m] <= s) lo = m; else hi = m; }
    const a = SP[lo], b = SP[hi], f = (s - CUM[lo]) / Math.max(1e-6, CUM[hi] - CUM[lo]), dx = b.x - a.x, dz = b.z - a.z, d = Math.hypot(dx, dz) || 1;
    return { x: a.x + dx * f, z: a.z + dz * f, tx: dx / d, tz: dz / d }; }
  function progress(x, z) { let bi = 0, bd = 1e9; for (let i = 0; i < NS; i++) { const d = (SP[i].x - x) ** 2 + (SP[i].z - z) ** 2; if (d < bd) { bd = d; bi = i; } } return { s: CUM[bi], d: Math.sqrt(bd) }; }
  const rnd = (() => { let r = 7; return () => ((r = (r * 9301 + 49297) % 233280) / 233280); })();

  /* ── 바다 · 물가 · 모래 · 땅 ── */
  const waveTex = canTex(256, 256, (g, w, h) => { const gr = g.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, '#2f8fd0'); gr.addColorStop(1, '#3fa3dc'); g.fillStyle = gr; g.fillRect(0, 0, w, h);
    g.strokeStyle = 'rgba(255,255,255,.3)'; g.lineWidth = 2; for (let k = 0; k < 14; k++) { const y = k * 18 + 6; g.beginPath(); for (let x = 0; x <= w; x += 8) g.lineTo(x, y + Math.sin((x + k * 37) * 0.06) * 3); g.stroke(); } }, 40, 22);
  add(new T.PlaneGeometry(900, 520), new T.MeshStandardMaterial({ map: waveTex, roughness: 0.25, metalness: 0.15 }), 0, -0.12, -288, G).rotation.x = -Math.PI / 2;
  /* x 를 따라 위아래 가장자리가 구불구불한 띠 */
  function strip(zA, zB, y, mat, x0 = -140, x1 = 140, step = 2) { const pos = [], uv = [], idx = []; let n = 0;
    for (let x = x0; x <= x1; x += step, n++) { pos.push(x, y, zA(x), x, y, zB(x)); uv.push((x - x0) / 12, 0, (x - x0) / 12, 1); if (x + step <= x1) { const a = n * 2; idx.push(a, a + 1, a + 2, a + 1, a + 3, a + 2); } }
    const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(pos, 3)); g.setAttribute('uv', new T.Float32BufferAttribute(uv, 2)); g.setIndex(idx); g.computeVertexNormals(); return add(g, mat, 0, 0, 0, G); }
  const shallow = strip(x => shoreZ(x) - 9, x => shoreZ(x) + 0.2, -0.06, new T.MeshStandardMaterial({ color: 0x7fd6e0, transparent: true, opacity: 0.72, roughness: 0.2, side: T.DoubleSide }));
  const wetSand = strip(x => shoreZ(x), x => shoreZ(x) + 2.2, -0.005, new T.MeshStandardMaterial({ color: 0xd2b98a, roughness: 0.6, side: T.DoubleSide }));
  const foams = []; for (let k = 0; k < 3; k++) foams.push(strip(x => shoreZ(x) - 0.35 + 0.15 * Math.sin(x * 0.5 + k), x => shoreZ(x) + 0.05, -0.03 + k * 0.004, new T.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0.7, side: T.DoubleSide, depthWrite: false })));
  const sandTex = canTex(256, 256, (g, w, h) => { g.fillStyle = '#ecd6a4'; g.fillRect(0, 0, w, h); let r = 9; const R = () => ((r = (r * 9301 + 49297) % 233280) / 233280); for (let k = 0; k < 2500; k++) { g.fillStyle = R() < 0.5 ? 'rgba(190,160,110,.35)' : 'rgba(255,245,220,.5)'; g.fillRect(R() * w, R() * h, 1.5, 1.5); } }, 1, 1);
  sandTex.wrapS = sandTex.wrapT = T.RepeatWrapping;
  strip(x => shoreZ(x) + 2.2, sandS, 0.0, new T.MeshStandardMaterial({ map: sandTex, roughness: 1, side: T.DoubleSide }));
  /* 모래와 풀이 섞이는 경계 (사구) */
  strip(sandS, x => sandS(x) + 2.4 + Math.sin(x * 0.31) * 0.6, -0.004, new T.MeshStandardMaterial({ color: 0xc8c890, roughness: 1, side: T.DoubleSide }));
  const grassTex = canTex(256, 256, (g, w, h) => { g.fillStyle = '#7fb069'; g.fillRect(0, 0, w, h); let r = 4; const R = () => ((r = (r * 9301 + 49297) % 233280) / 233280); for (let k = 0; k < 1200; k++) { g.strokeStyle = R() < 0.5 ? 'rgba(50,100,40,.3)' : 'rgba(200,235,160,.35)'; const x = R() * w, y = R() * h; g.beginPath(); g.moveTo(x, y); g.lineTo(x + 1, y - 4); g.stroke(); } }, 50, 32);
  flat(add(new T.PlaneGeometry(280, 170), new T.MeshStandardMaterial({ map: grassTex, roughness: 1 }), 0, -0.01, 52, G));

  /* ── 산책로: 바다 쪽은 나무 데크길, 숲 쪽은 흙길 ── */
  { const deckT = canTex(128, 256, (g, w, h) => { for (let k = 0; k < 16; k++) { g.fillStyle = ['#b88457', '#ad7b50', '#c08c5e', '#b2804f'][k & 3]; g.fillRect(0, k * 16, w, 16); g.fillStyle = 'rgba(70,40,20,.45)'; g.fillRect(0, k * 16 + 15, w, 1); g.fillStyle = 'rgba(60,35,20,.5)'; g.fillRect(10, k * 16 + 7, 2, 2); g.fillRect(w - 12, k * 16 + 7, 2, 2); }
      g.fillStyle = '#7a5434'; g.fillRect(0, 0, 5, h); g.fillRect(w - 5, 0, 5, h); }, 1, 1);
    const dirtT = canTex(128, 256, (g, w, h) => { g.fillStyle = '#cdb68e'; g.fillRect(0, 0, w, h); let r = 3; const R = () => ((r = (r * 9301 + 49297) % 233280) / 233280);
      for (let k = 0; k < 900; k++) { g.fillStyle = R() < 0.5 ? 'rgba(140,110,70,.35)' : 'rgba(250,235,205,.45)'; g.fillRect(R() * w, R() * h, 2, 2); }
      for (let k = 0; k < 40; k++) { g.fillStyle = 'rgba(230,220,200,.8)'; g.beginPath(); g.ellipse(R() * w, R() * h, 3 + R() * 3, 2 + R() * 2, R() * 3, 0, 7); g.fill(); }
      const gr = g.createLinearGradient(0, 0, w, 0); gr.addColorStop(0, 'rgba(110,150,80,.9)'); gr.addColorStop(0.12, 'rgba(110,150,80,0)'); gr.addColorStop(0.88, 'rgba(110,150,80,0)'); gr.addColorStop(1, 'rgba(110,150,80,.9)'); g.fillStyle = gr; g.fillRect(0, 0, w, h); }, 1, 1);
    [deckT, dirtT].forEach(t => { t.wrapT = T.RepeatWrapping; });
    const isDeck = z => z < -17;
    const P = { d: [[], [], []], e: [[], [], []] };   /* 위치, uv, 인덱스 */
    for (let i = 0; i < NS; i++) { const a = cl(CUM[i]), b = cl(CUM[i + 1] - 1e-4), key = isDeck((a.z + b.z) / 2) ? 'd' : 'e', [pos, uv, idx] = P[key], n = pos.length / 3, hw = key === 'd' ? RW / 2 : RW / 2 - 0.3, y = key === 'd' ? 0.06 : 0.03;
      [[a, CUM[i]], [b, CUM[i + 1]]].forEach(([p, s]) => { const nx = -p.tz, nz = p.tx; pos.push(p.x + nx * hw, y, p.z + nz * hw, p.x - nx * hw, y, p.z - nz * hw); uv.push(0, s / 4, 1, s / 4); });
      idx.push(n, n + 1, n + 2, n + 1, n + 3, n + 2); }
    [['d', deckT, 0.8], ['e', dirtT, 1]].forEach(([k, tx, ro]) => { const [pos, uv, idx] = P[k]; const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(pos, 3)); g.setAttribute('uv', new T.Float32BufferAttribute(uv, 2)); g.setIndex(idx); g.computeVertexNormals(); add(g, new T.MeshStandardMaterial({ map: tx, roughness: ro, side: T.DoubleSide }), 0, 0, 0, G); }); }

  const OB = [], CI = [];   /* 충돌: 상자 [x0,x1,z0,z1], 원 [x,z,r] (로컬 좌표) */
  /* ── 시작점: 작은 나무 이정표 (여기를 지나면 한 바퀴 기록 시작) ── */
  { const p = cl(0), g = new T.Group(); g.position.set(p.x - 0.5, 0, p.z + RW / 2 + 0.8); G.add(g); const WD = M(0x8a5a3c);
    add(new T.CylinderGeometry(0.1, 0.12, 2.2, 8), WD, 0, 1.1, 0, g);
    const c = canTex(256, 96, (gg, w, h) => { gg.fillStyle = '#a8734a'; gg.fillRect(0, 0, w, h); gg.strokeStyle = '#6e4a30'; gg.lineWidth = 6; gg.strokeRect(3, 3, w - 6, h - 6); gg.fillStyle = '#fff6e4'; gg.font = 'bold 30px "Gowun Dodum", sans-serif'; gg.textAlign = 'center'; gg.textBaseline = 'middle'; gg.fillText('해안 산책로 시작 ↺', w / 2, h / 2 + 2); });
    [1, -1].forEach(sd => { const pl = add(new T.PlaneGeometry(1.5, 0.56), new T.MeshBasicMaterial({ map: c }), 0, 1.85, sd * 0.03, g); if (sd < 0) pl.rotation.y = Math.PI; });
    add(new T.DodecahedronGeometry(0.4, 0), FMc(0x9d938a), 0.5, 0.15, 0.2, g).scale.y = 0.55; CI.push([p.x - 0.5, p.z + RW / 2 + 0.8, 0.25]); }

  /* ── 바다 쪽 밧줄 울타리 (군데군데) ── */
  { const PM = M(0x8a6a4a), RM = M(0xe8dcc0);
    [[-18, 12], [30, 52], [-66, -56]].forEach(([s0x, s1x]) => { const pts = []; for (let i = 0; i < NS; i++) { const p = SP[i]; if (p.z < -17 && p.x >= s0x && p.x <= s1x) pts.push(i); } pts.sort((a, b) => SP[a].x - SP[b].x);
      let last = null; pts.forEach(i => { const p = cl(CUM[i]); const x = p.x - p.tz * (RW / 2 + 0.35), z = p.z + p.tx * (RW / 2 + 0.35); if (last && Math.hypot(x - last[0], z - last[1]) < 2.4) return;
        add(new T.CylinderGeometry(0.07, 0.09, 0.9, 7), PM, x, 0.45, z, G); add(new T.SphereGeometry(0.09, 7, 5), PM, x, 0.92, z, G);
        if (last) { const dx = x - last[0], dz = z - last[1], d = Math.hypot(dx, dz); [0.75, 0.45].forEach(h => { const r = add(new T.CylinderGeometry(0.025, 0.025, d, 5), RM, (x + last[0]) / 2, h - 0.04, (z + last[1]) / 2, G); r.rotation.z = Math.PI / 2; r.rotation.y = -Math.atan2(dz, dx); });
          OB.push([Math.min(x, last[0]), Math.max(x, last[0]), Math.min(z, last[1]) - 0.15, Math.max(z, last[1]) + 0.15]); }
        last = [x, z]; }); }); }

  /* ── 옛날식 가로등 (바깥쪽, 듬성듬성) ── */
  { const LM = M(0x2f3a46), GL = M(0xfff1c8, 0xffd48a, 0.9);
    for (let s = 14; s < L - 10; s += 46) { const p = cl(s);
      const ox = p.x + (-p.tz) * (RW / 2 + 1.0), oz = p.z + p.tx * (RW / 2 + 1.0);
      const lp = new T.Group(); lp.position.set(ox, 0, oz); G.add(lp);
      add(new T.CylinderGeometry(0.18, 0.24, 0.35, 10), LM, 0, 0.17, 0, lp); add(new T.CylinderGeometry(0.06, 0.09, 3.2, 8), LM, 0, 1.8, 0, lp);
      add(new T.CylinderGeometry(0.22, 0.14, 0.12, 8), LM, 0, 3.45, 0, lp); add(new T.CylinderGeometry(0.2, 0.17, 0.45, 8), new T.MeshStandardMaterial({ color: 0xfff6d8, emissive: 0xffd48a, emissiveIntensity: 0.8, transparent: true, opacity: 0.9 }), 0, 3.73, 0, lp);
      add(new T.ConeGeometry(0.3, 0.28, 8), LM, 0, 4.09, 0, lp); add(new T.SphereGeometry(0.05, 6, 4), LM, 0, 4.27, 0, lp);
      CI.push([ox, oz, 0.3]); } }

  /* ── 소나무 숲 (해송) ── */
  const pine = (x, z, k) => { const g = new T.Group(); g.position.set(x, 0, z); g.scale.setScalar(k); g.rotation.y = x * 1.7 + z; G.add(g); const tr = add(new T.CylinderGeometry(0.16, 0.28, 3.2, 7), M(0x7a4a2e), 0, 1.6, 0, g); tr.rotation.z = 0.08 * Math.sin(x);
    [[1.7, 0.9, 3.0, 0.2], [1.4, 0.8, 3.6, -0.3], [1.1, 0.7, 4.2, 0.25], [0.7, 0.6, 4.7, 0]].forEach(([r, h, y, o], i) => { const c = add(new T.SphereGeometry(r, 8, 6), FMc(i % 2 ? 0x2f6b46 : 0x3a7a50), o, y, -o * 0.6, g); c.scale.y = h / r * 0.9; });
    CI.push([x, z, 0.4 * k]); };
  const onPath = (x, z, m) => progress(x, z).d < RW / 2 + m;
  for (let k = 0; k < 40; k++) { const x = -56 + rnd() * 112, z = -5 + rnd() * 19; if (onPath(x, z, 3) || Math.hypot(x, z - 28) < 8) continue; pine(x, z, 0.9 + rnd() * 0.5); }
  for (let k = 0; k < 26; k++) pine(-110 + k * 9 + rnd() * 3, 70 + rnd() * 18, 1.1 + rnd() * 0.4);
  [[-80, 6], [-84, -14], [80, 12], [84, -8], [-70, 40], [70, 42], [-34, 52], [38, 54], [-90, 30], [92, 26]].forEach(([x, z]) => pine(x, z, 1.2 + rnd() * 0.3));
  /* 바위 · 들꽃 · 갯풀 */
  { for (let k = 0; k < 18; k++) { const x = -60 + rnd() * 120, z = -16 + rnd() * 34; if (onPath(x, z, 1.5)) continue; const r = 0.3 + rnd() * 0.5, rk = add(new T.DodecahedronGeometry(r, 0), FMc([0x8a8278, 0x9d938a, 0x7d756c][k % 3]), x, r * 0.3, z, G); rk.scale.y = 0.6; rk.rotation.y = k; }
    const fg = new T.SphereGeometry(0.09, 6, 4), fc = [0xffffff, 0xffd36b, 0xff9fb8, 0xb48ef0];
    fc.forEach((c, ci) => { const im = new T.InstancedMesh(fg, Mc(c), 70), m4 = new T.Matrix4(); let n = 0;
      for (let k = 0; k < 140 && n < 70; k++) { const x = -60 + rnd() * 120, z = -14 + rnd() * 32; if (onPath(x, z, 0.6)) continue; for (let j = 0; j < 3 && n < 70; j++) { m4.makeTranslation(x + (rnd() - 0.5) * 0.8, 0.12, z + (rnd() - 0.5) * 0.8); im.setMatrixAt(n++, m4); } }
      im.count = n; G.add(im); });
    const tg = new T.ConeGeometry(0.06, 0.7, 4); const im = new T.InstancedMesh(tg, FMc(0x9aa860), 520), m4 = new T.Matrix4(), q = new T.Quaternion(), e = new T.Euler(), sv = new T.Vector3(1, 1, 1), pv = new T.Vector3(); let n = 0;
    for (let k = 0; k < 170; k++) { const x = -130 + rnd() * 260, z = sandS(x) + (rnd() - 0.3) * 3.2; if (progress(x, z).d < RW / 2 + 0.3) continue; for (let j = 0; j < 3 && n < 520; j++) { e.set((rnd() - 0.5) * 0.6, 0, (rnd() - 0.5) * 0.6); q.setFromEuler(e); pv.set(x + (rnd() - 0.5) * 0.5, 0.3, z + (rnd() - 0.5) * 0.5); sv.set(1, 0.7 + rnd() * 0.6, 1); m4.compose(pv, q, sv); im.setMatrixAt(n++, m4); } }
    im.count = n; G.add(im);
    /* 떠밀려온 나무 */
    [[-12, 0.4], [46, -0.6], [-80, 1.1]].forEach(([x, ry]) => { const d = add(new T.CylinderGeometry(0.14, 0.2, 2.6, 7), M(0xb9a58a), x, 0.14, shoreZ(x) + 3.5, G); d.rotation.set(0, ry, Math.PI / 2); }); }

  /* ── 등대 (동쪽 바위 위) + 테트라포드 ── */
  const LH = new T.Group(); LH.position.set(70, 0, -46); G.add(LH);
  { [[0, 0, 3.2], [2.6, 1.4, 1.8], [-2.4, 1.2, 1.6], [1.4, -2.4, 1.7], [-1.6, -2.2, 1.5], [3.6, -1.2, 1.2]].forEach(([x, z, r], k) => { const rk = add(new T.DodecahedronGeometry(r, 0), FMc([0x8a8278, 0x9d938a, 0x7d756c][k % 3]), x, r * 0.35, z, LH); rk.scale.y = 0.6; rk.rotation.y = k; });
    const stripe = canTex(64, 256, (g, w, h) => { for (let k = 0; k < 6; k++) { g.fillStyle = k % 2 ? '#d8344a' : '#ffffff'; g.fillRect(0, k * h / 6, w, h / 6); } });
    add(new T.CylinderGeometry(1.0, 1.6, 9, 20), new T.MeshStandardMaterial({ map: stripe, roughness: 0.6 }), 0, 1.6 + 4.5, 0, LH);
    add(new T.CylinderGeometry(1.5, 1.5, 0.2, 20), M(0x2a2a2e), 0, 10.7, 0, LH); for (let k = 0; k < 16; k++) { const a = k / 16 * Math.PI * 2; box(0.05, 0.6, 0.05, M(0x2a2a2e), Math.cos(a) * 1.45, 11.0, Math.sin(a) * 1.45, LH); } add(new T.TorusGeometry(1.45, 0.04, 6, 24), M(0x2a2a2e), 0, 11.3, 0, LH).rotation.x = Math.PI / 2;
    add(new T.CylinderGeometry(0.75, 0.75, 1.3, 16), new T.MeshStandardMaterial({ color: 0xfff6d0, emissive: 0xffe08a, emissiveIntensity: 0.9, transparent: true, opacity: 0.85 }), 0, 11.45, 0, LH);
    add(new T.ConeGeometry(0.95, 0.9, 16), M(0xd8344a), 0, 12.55, 0, LH); add(new T.SphereGeometry(0.15, 10, 8), M(0x2a2a2e), 0, 13.05, 0, LH); box(0.6, 1.1, 0.1, M(0x6e4a30), 0, 2.15, 1.4, LH);
    const beam = new T.Group(); beam.position.set(0, 11.45, 0); LH.add(beam); const bm = new T.MeshBasicMaterial({ color: 0xfff6c0, transparent: true, opacity: 0.22, depthWrite: false, side: T.DoubleSide });
    [1, -1].forEach(sd => { const c = add(new T.ConeGeometry(1.6, 14, 16, 1, true), bm, sd * 7.2, 0, 0, beam); c.rotation.z = sd * Math.PI / 2; });
    LH.userData.beam = beam; CI.push([70, -46, 3.6]); }
  { const tetra = (x, z, ry) => { const g = new T.Group(); g.position.set(x, 0.3, z); g.rotation.set(0.3, ry, 0.2); G.add(g); const TM = M(0xbcb6ad);
      [[0, 1, 0], [0.94, -0.33, 0], [-0.47, -0.33, 0.82], [-0.47, -0.33, -0.82]].forEach(([a, b, c2]) => { const leg = add(new T.CylinderGeometry(0.22, 0.42, 1.3, 8), TM, a * 0.5, b * 0.5, c2 * 0.5, g); leg.lookAt(g.position.clone().add(new T.Vector3(a, b, c2).multiplyScalar(10))); leg.rotateX(Math.PI / 2); }); };
    [[58, -43.5, 0], [60.5, -44.6, 1], [56, -45, 2], [62.5, -43, 3], [59, -46.5, 4]].forEach(([x, z, r]) => tetra(x, z, r)); OB.push([55, 64, -47.5, -42.4]); }

  /* ── 쉼터 (북서쪽 해변): 나무 데크 + 바다 보는 벤치 2개 + 자판기 + 파라솔 ── */
  const SEATS = {}, ZONES = [];
  { const DK = new T.Group(); DK.position.set(-48, 0, -36.5); G.add(DK);
    const dkTex = canTex(256, 64, (g, w, h) => { for (let k = 0; k < 8; k++) { g.fillStyle = ['#b88457', '#ad7b50', '#c08c5e', '#b2804f'][k & 3]; g.fillRect(0, k * 8, w, 8); g.fillStyle = 'rgba(70,40,20,.35)'; g.fillRect(0, k * 8 + 7, w, 1); } }, 2, 3);
    box(14, 0.3, 6, new T.MeshStandardMaterial({ map: dkTex, roughness: 0.9 }), 0, 0.15, 0, DK);
    const bench = (x, key) => { const b = new T.Group(); b.position.set(x, 0.3, -1.6); DK.add(b); const BW = M(0xa8734a), BI = M(0x2a2a2e);
      for (let k = 0; k < 4; k++) box(1.9, 0.05, 0.11, BW, 0, 0.46, -0.2 + k * 0.13, b); for (let k = 0; k < 3; k++) box(1.9, 0.1, 0.04, BW, 0, 0.7 + k * 0.15, 0.32, b).rotation.x = 0.15;
      [-0.85, 0.85].forEach(xx => { box(0.06, 0.46, 0.06, BI, xx, 0.23, -0.2, b); box(0.06, 0.95, 0.06, BI, xx, 0.48, 0.32, b).rotation.x = 0.1; box(0.06, 0.05, 0.5, BI, xx, 0.68, 0.02, b); });
      const wx = -48 + x, wz = -36.5 - 1.6; OB.push([wx - 1.0, wx + 1.0, wz - 0.3, wz + 0.42]);
      SEATS[key] = { f: 0, slots: [[BX + wx - 0.45, wz - 0.02], [BX + wx + 0.45, wz - 0.02]], rot: Math.PI, stand: [BX + wx, wz + 1.0], cam: [BX + wx + 0.6, 2.4, wz + 3.2], look: [BX + wx - 2, 1.4, wz - 30], fov: 70 };
      ZONES.push({ k: key, f: 0, x: BX + wx, z: wz + 0.6, r: 1.4, label: '벤치에 앉아 바다 보기' }); };
    bench(-3.5, 'sb1'); bench(1.5, 'sb2');
    /* 파라솔 */
    { const pu = new T.Group(); pu.position.set(5.2, 0.3, -1.2); DK.add(pu); add(new T.CylinderGeometry(0.05, 0.05, 2.6, 8), M(0xeeeeee), 0, 1.3, 0, pu);
      const top = add(new T.ConeGeometry(1.7, 0.6, 12, 1, true), new T.MeshStandardMaterial({ map: canTex(256, 32, (g, w, h) => { for (let k = 0; k < 12; k++) { g.fillStyle = k % 2 ? '#ffffff' : '#3f9fd8'; g.fillRect(k * w / 12, 0, w / 12, h); } }), side: T.DoubleSide }), 0, 2.6, 0, pu);
      add(new T.CylinderGeometry(0.6, 0.6, 0.05, 16), M(0xffffff), 0, 0.75, 0, pu); add(new T.CylinderGeometry(0.05, 0.05, 0.75, 6), M(0xeeeeee), 0, 0.37, 0, pu); OB.push([-48 + 5.2 - 0.6, -48 + 5.2 + 0.6, -37.7 - 0.6, -37.7 + 0.6]); }
    /* 자판기 (도로 쪽을 봄) */
    { const vm = new T.Group(); vm.position.set(-5.5, 0.3, 1.9); DK.add(vm); const VR = M(0xd8344a);
      rbox(1.2, 2.0, 0.8, 0.05, VR, 0, 1.0, 0, vm); box(0.9, 1.1, 0.02, new T.MeshStandardMaterial({ color: 0xdff4ff, emissive: 0xbfe6ff, emissiveIntensity: 0.6, transparent: true, opacity: 0.9 }), -0.08, 1.35, 0.41, vm);
      const cans = [0x3f9fd8, 0xffd36b, 0x6e4a30, 0x58d68d, 0xff8fa6]; for (let r = 0; r < 3; r++) for (let c = 0; c < 5; c++) add(new T.CylinderGeometry(0.06, 0.06, 0.2, 10), Mc(cans[(r + c) % 5]), -0.42 + c * 0.17, 1.0 + r * 0.33, 0.33, vm);
      for (let k = 0; k < 6; k++) box(0.06, 0.04, 0.02, M(0xffffff, 0xffffff, 0.5), 0.48, 1.6 - k * 0.12, 0.41, vm); box(0.7, 0.2, 0.05, M(0x2a2a2e), -0.08, 0.35, 0.41, vm);
      const lg = canTex(128, 32, (g, w, h) => { g.fillStyle = '#fff'; g.font = 'bold 22px "Gowun Dodum", sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('시원한 음료', w / 2, h / 2); });
      add(new T.PlaneGeometry(0.9, 0.22), new T.MeshBasicMaterial({ map: lg, transparent: true }), -0.08, 1.85, 0.41, vm);
      const wx = -48 - 5.5, wz = -36.5 + 1.9; OB.push([wx - 0.65, wx + 0.65, wz - 0.45, wz + 0.45]); ZONES.push({ k: 'vend', f: 0, x: BX + wx, z: wz + 1.1, r: 1.3, label: '자판기에서 음료 뽑기' }); }
    OB.push([-55.2, -40.8, -39.6, -39.4]); }

  /* ── 포토존: 하트 조형물 + 이름판 ── */
  { const PZ = new T.Group(); PZ.position.set(-28, 0, -37.5); G.add(PZ);
    const hs = new T.Shape(); hs.moveTo(0, -1.4); hs.bezierCurveTo(-2.6, 0.2, -1.4, 2.0, 0, 0.8); hs.bezierCurveTo(1.4, 2.0, 2.6, 0.2, 0, -1.4);
    const hole = new T.Path(); hole.moveTo(0, -0.95); hole.bezierCurveTo(-1.9, 0.2, -1.05, 1.45, 0, 0.5); hole.bezierCurveTo(1.05, 1.45, 1.9, 0.2, 0, -0.95); hs.holes.push(hole);
    const hg = new T.ExtrudeGeometry(hs, { depth: 0.3, bevelEnabled: true, bevelThickness: 0.08, bevelSize: 0.08, bevelSegments: 2 }); hg.translate(0, 0, -0.15);
    add(hg, M(0xff6f8a), 0, 2.0, 0, PZ); box(0.5, 0.7, 0.5, M(0xf4efe7), -0.9, 0.35, 0, PZ); box(0.5, 0.7, 0.5, M(0xf4efe7), 0.9, 0.35, 0, PZ);
    for (let k = 0; k < 14; k++) { const a = k / 14 * Math.PI * 2; add(new T.SphereGeometry(0.08, 8, 6), M(0xfff1c8, 0xffd48a, 1), Math.sin(a) * 1.6 * (1 - 0.2 * Math.cos(a)), 2.1 + Math.cos(a) * 1.2, 0.25, PZ); }
    const np = canTex(256, 64, (g, w, h) => { g.fillStyle = '#fff6e4'; g.fillRect(0, 0, w, h); g.fillStyle = '#d8344a'; g.font = 'bold 30px "Gowun Dodum", sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('민성 ♥ 도경 포토존', w / 2, h / 2 + 2); });
    add(new T.PlaneGeometry(1.8, 0.45), new T.MeshBasicMaterial({ map: np }), 0, 0.5, 0.27, PZ); box(1.9, 0.5, 0.05, M(0xa8734a), 0, 0.5, 0.24, PZ);
    OB.push([-29.3, -26.7, -37.85, -37.15]); ZONES.push({ k: 'photo', f: 0, x: BX - 28, z: -35.4, r: 1.6, label: '포토존에서 사진 찍기' }); }

  /* ── 해변 소품: 파라솔·선베드·모래성·조개·게 ── */
  const crabs = [];
  { [[8, 0xff8fa6], [16, 0xffd36b], [30, 0x8fd6b4]].forEach(([x, c]) => { const z = shoreZ(x) + 5; const u = new T.Group(); u.position.set(x, 0, z); G.add(u); add(new T.CylinderGeometry(0.05, 0.05, 2.6, 8), M(0xeeeeee), 0, 1.3, 0, u);
      add(new T.ConeGeometry(1.6, 0.55, 12, 1, true), new T.MeshStandardMaterial({ map: canTex(256, 32, (g, w, h) => { for (let k = 0; k < 12; k++) { g.fillStyle = k % 2 ? '#ffffff' : '#' + c.toString(16).padStart(6, '0'); g.fillRect(k * w / 12, 0, w / 12, h); } }), side: T.DoubleSide }), 0, 2.6, 0, u);
      [-0.8, 0.8].forEach(dx => { const sb = new T.Group(); sb.position.set(dx, 0, 0.6); u.add(sb); box(0.6, 0.06, 1.5, M(0xffffff), 0, 0.3, 0, sb); box(0.6, 0.06, 0.7, M(0xffffff), 0, 0.55, -0.85, sb).rotation.x = 0.6; [-0.25, 0.25].forEach(xx => [-0.6, 0.6].forEach(zz => box(0.04, 0.3, 0.04, M(0xcccccc), xx, 0.15, zz, sb))); rbox(0.55, 0.05, 1.3, 0.02, Mc(c), 0, 0.35, 0.05, sb); });
      CI.push([x, z, 0.3]); });
    { const sc2 = new T.Group(); sc2.position.set(22, 0, shoreZ(22) + 3); G.add(sc2); const SD = M(0xe2c48c); add(new T.CylinderGeometry(0.7, 0.8, 0.5, 4), SD, 0, 0.25, 0, sc2).rotation.y = Math.PI / 4;
      [[-0.5, -0.5], [0.5, -0.5], [-0.5, 0.5], [0.5, 0.5]].forEach(([x, z]) => { add(new T.CylinderGeometry(0.2, 0.24, 0.8, 10), SD, x, 0.4, z, sc2); add(new T.ConeGeometry(0.24, 0.3, 10), SD, x, 0.95, z, sc2); });
      add(new T.CylinderGeometry(0.3, 0.35, 0.6, 12), SD, 0, 0.8, 0, sc2); add(new T.ConeGeometry(0.34, 0.4, 12), SD, 0, 1.3, 0, sc2); box(0.01, 0.4, 0.01, M(0x6e4a30), 0, 1.65, 0, sc2); box(0.22, 0.13, 0.01, M(0xd8344a), 0.11, 1.78, 0, sc2); CI.push([22, shoreZ(22) + 3, 1.0]); }
    for (let k = 0; k < 14; k++) { const x = -60 + k * 9.5 + (k % 3), z = shoreZ(-60 + k * 9.5) + 1.2 + (k * 7 % 5) * 0.5, sh = add(new T.SphereGeometry(0.12, 8, 6, 0, Math.PI * 2, 0, Math.PI / 2), Mc([0xffe4ec, 0xfff6e8, 0xffd0b0][k % 3]), x, 0.0, z, G); sh.scale.set(1, 0.5, 1.2); sh.rotation.y = k; }
    [12, 40].forEach((x, k) => { const z = shoreZ(x) + 1.4; const cr = new T.Group(); cr.position.set(x, 0.1, z); G.add(cr); const CR = M(0xe2553f);
      add(new T.SphereGeometry(0.2, 12, 8), CR, 0, 0.05, 0, cr).scale.set(1.3, 0.6, 1); [-1, 1].forEach(sd => { add(new T.SphereGeometry(0.08, 8, 6), CR, sd * 0.3, 0.1, 0.15, cr); add(new T.SphereGeometry(0.035, 6, 4), M(0x111111), sd * 0.07, 0.2, 0.12, cr); for (let j = 0; j < 3; j++) box(0.25, 0.03, 0.03, CR, sd * 0.25, 0.0, -0.1 + j * 0.1, cr).rotation.z = sd * 0.4; });
      cr.userData = { x0: x, ph: k * 2 }; crabs.push(cr); } ); }

  /* ── 하늘: 갈매기 · 배 · 해 · 구름 ── */
  const gulls = []; for (let k = 0; k < 5; k++) { const gl = new T.Group(); G.add(gl); const GW = M(0xffffff);
    add(new T.SphereGeometry(0.22, 10, 8), GW, 0, 0, 0, gl).scale.set(1, 0.8, 1.8); add(new T.ConeGeometry(0.05, 0.18, 6), M(0xffb040), 0, 0, 0.45, gl).rotation.x = Math.PI / 2;
    const wl = box(1.0, 0.03, 0.32, GW, -0.5, 0, 0, gl), wr = box(1.0, 0.03, 0.32, GW, 0.5, 0, 0, gl); [wl, wr].forEach(w => { const tip = box(0.4, 0.031, 0.2, M(0x333333), (w === wl ? -1 : 1) * 0.45, 0, -0.02, w); });
    gl.userData = { wl, wr, r: 14 + k * 5, cx: -20 + k * 18, cz: -52 - k * 3, h: 9 + k * 1.3, sp: 0.25 + k * 0.05, ph: k * 1.3 }; gulls.push(gl); }
  const boats = []; [[-80, -120, 0xffffff, 0xd8344a], [60, -160, 0xfff6e8, 0x3f7fd0], [140, -110, 0xffffff, 0xf0b43c]].forEach(([x, z, sail, hull], k) => { const b = new T.Group(); b.position.set(x, 0, z); G.add(b);
    box(4, 0.8, 1.4, M(hull), 0, 0.2, 0, b); box(3.4, 0.2, 1.2, M(0xffffff), 0, 0.65, 0, b); box(0.12, 4.5, 0.12, M(0x8a6a50), 0, 2.9, 0, b);
    const sh = new T.Shape(); sh.moveTo(0, 0); sh.lineTo(1.8, 0); sh.lineTo(0, 3.8); sh.lineTo(0, 0); add(new T.ShapeGeometry(sh), new T.MeshStandardMaterial({ color: sail, side: T.DoubleSide }), 0.08, 1.0, 0, b);
    b.userData = { x0: x, sp: 1.2 + k * 0.5, ph: k * 40 }; boats.push(b); });
  add(new T.SphereGeometry(7, 24, 16), new T.MeshBasicMaterial({ color: 0xfff8d0, fog: false }), -40, 55, -230, G);
  { const cm = new T.MeshBasicMaterial({ color: 0xffffff, fog: false }); [[-90, 40, -200, 1.4], [20, 48, -210, 1.8], [110, 36, -190, 1.3], [-150, 34, -120, 1.2], [160, 42, -60, 1.3]].forEach(([x, y, z, k]) => { const g = new T.Group(); g.position.set(x, y, z); g.scale.setScalar(k * 3); G.add(g); g.lookAt(BX, y, 0); [[0, 0, 1.6], [1.8, -0.3, 1.2], [-1.8, -0.3, 1.2], [0.8, 0.8, 1.1], [-0.9, 0.6, 1.0]].forEach(([a, b, r]) => { const m = add(new T.SphereGeometry(r, 14, 10), cm, a, b, 0, g); m.scale.z = 0.5; }); }); }

  /* ── 집으로 가는 길: 출발선 남쪽 안내판 + 기록판 ── */
  { const sp = new T.Group(); sp.position.set(9, 0, 36.5); G.add(sp); box(0.14, 2.4, 0.14, M(0x8a5a3c), 0, 1.2, 0, sp);
    const c = canTex(256, 80, (g, w, h) => { g.fillStyle = '#a8734a'; g.fillRect(0, 0, w, h); g.fillStyle = '#fff6e4'; g.font = 'bold 34px "Gowun Dodum", sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('🏠 우리 집 ←', w / 2, h / 2 + 2); });
    const pl = add(new T.PlaneGeometry(1.6, 0.5), new T.MeshBasicMaterial({ map: c, side: T.DoubleSide }), 0.5, 2.0, 0, sp); CI.push([9, 36.5, 0.3]);
    ZONES.push({ k: 'home', f: 0, x: BX + 9, z: 35.4, r: 1.5, label: '집으로 돌아가기' }); }
  const boardCan = document.createElement('canvas'); boardCan.width = 512; boardCan.height = 320; const boardTex = new T.CanvasTexture(boardCan);
  { const bd = new T.Group(); bd.position.set(-7, 0, 36.2); G.add(bd); [-1.5, 1.5].forEach(x => box(0.14, 3.2, 0.14, M(0x6e4a30), x, 1.6, 0, bd)); box(3.4, 2.15, 0.1, M(0x6e4a30), 0, 2.2, 0, bd);
    add(new T.PlaneGeometry(3.2, 2.0), new T.MeshBasicMaterial({ map: boardTex }), 0, 2.2, -0.06, bd).rotation.y = Math.PI; OB.push([-8.7, -5.3, 35.9, 36.5]); }
  function drawBoard(rec) { const g = boardCan.getContext('2d'), w = 512, h = 320; g.fillStyle = '#a8784e'; g.fillRect(0, 0, w, h); for (let k = 0; k < 10; k++) { g.fillStyle = k % 2 ? 'rgba(90,55,30,.12)' : 'rgba(255,230,190,.08)'; g.fillRect(0, k * 32, w, 32); } g.strokeStyle = '#6e4a30'; g.lineWidth = 8; g.strokeRect(6, 6, w - 12, h - 12);
    g.fillStyle = '#fff6e4'; g.font = 'bold 36px "Gowun Dodum", sans-serif'; g.textAlign = 'center'; g.fillText('🌊 해안 산책로 기록', w / 2, 56);
    const fmt = ms => ms ? `${Math.floor(ms / 60000)}:${String(Math.floor(ms / 1000) % 60).padStart(2, '0')}.${Math.floor(ms / 100) % 10}` : '-';
    [['민성', 'minseong', '#1f4f7a'], ['도경', 'dokyung', '#a3324d']].forEach(([nm, id, col], k) => { const r = (rec && rec[id]) || {}; const y = 130 + k * 90;
      g.textAlign = 'left'; g.fillStyle = col; g.font = 'bold 32px "Gowun Dodum", sans-serif'; g.fillText(nm, 40, y); g.fillStyle = '#3a2412'; g.font = '24px "Gowun Dodum", sans-serif';
      g.fillText(`최고 기록 ${fmt(r.best)}`, 150, y - 6); g.fillText(`${r.laps || 0}바퀴 · 누적 ${((r.dist || 0) / 1000).toFixed(2)}km`, 150, y + 26); });
    g.fillStyle = 'rgba(58,36,18,.7)'; g.font = '18px sans-serif'; g.textAlign = 'center'; g.fillText(`한 바퀴 약 ${Math.round(L * UNIT_M)}m`, w / 2, h - 22); boardTex.needsUpdate = true; }
  drawBoard(null);

  /* ── 충돌 · 이동 범위 ── */
  const BOUNDS = [-92, 92, -50, 60];
  function resolve(p, rr) { const x = p.x - BX, z = p.z; let lx = Math.max(BOUNDS[0], Math.min(BOUNDS[1], x)), lz = Math.max(shoreZ(lx) - 2.5, Math.min(BOUNDS[3], z));
    for (let it = 0; it < 2; it++) {
      for (const [x0, x1, z0, z1] of OB) { const cx = Math.max(x0, Math.min(x1, lx)), cz = Math.max(z0, Math.min(z1, lz)); const dx = lx - cx, dz = lz - cz, d = Math.hypot(dx, dz);
        if (d < rr) { if (d < 1e-4) { const a = lx - x0, b = x1 - lx, c = lz - z0, e = z1 - lz, m = Math.min(a, b, c, e); if (m === a) lx = x0 - rr; else if (m === b) lx = x1 + rr; else if (m === c) lz = z0 - rr; else lz = z1 + rr; } else { lx = cx + dx / d * rr; lz = cz + dz / d * rr; } } }
      for (const [cx, cz, R] of CI) { const dx = lx - cx, dz = lz - cz, d = Math.hypot(dx, dz), m = R + rr; if (d < m) { if (d < 1e-4) lx = cx + m; else { lx = cx + dx / d * m; lz = cz + dz / d * m; } } } }
    p.x = lx + BX; p.z = lz; }

  /* ── 움직임: 파도·물거품·등대 빛·갈매기·배·게·분수 ── */
  function update(t, dt) {
    waveTex.offset.set((t * 0.01) % 1, (t * 0.025) % 1);
    foams.forEach((fm, k) => { const ph = (t * 0.35 + k / 3) % 1; fm.position.z = -3.2 + ph * 3.4; fm.material.opacity = Math.sin(ph * Math.PI) * 0.75; });
    shallow.material.opacity = 0.65 + Math.sin(t * 0.8) * 0.1;
    LH.userData.beam.rotation.y = t * 0.8;
    gulls.forEach(gl => { const u = gl.userData, a = t * u.sp + u.ph; gl.position.set(u.cx + Math.cos(a) * u.r, u.h + Math.sin(t * 0.7 + u.ph) * 0.6, u.cz + Math.sin(a) * u.r * 0.5); gl.rotation.y = -a; const fl = Math.sin(t * 6 + u.ph) * 0.5; u.wl.rotation.z = fl; u.wr.rotation.z = -fl; });
    boats.forEach(b => { const u = b.userData; b.position.x = u.x0 + Math.sin(t * 0.02 + u.ph) * 60; b.position.y = Math.sin(t * 1.2 + u.ph) * 0.12; b.rotation.z = Math.sin(t * 0.9 + u.ph) * 0.05; b.rotation.y = Math.cos(t * 0.02 + u.ph) > 0 ? 0 : Math.PI; });
    crabs.forEach(cr => { const u = cr.userData; cr.position.x = u.x0 + Math.sin(t * 0.5 + u.ph) * 2.5; cr.position.y = 0.1 + Math.abs(Math.sin(t * 8)) * 0.02; });
  }

  /* 도착 지점 (집에서 오면 출발선 남쪽에서 북쪽을 봄) */
  const ARRIVE = { x: BX + 9, z: 34.2, rot: Math.PI };
  return { BX, L, UNIT_M, G, cl, progress, resolve, update, SEATS, ZONES, ARRIVE, drawBoard, isOn: x => x > BX - 200 };
};
