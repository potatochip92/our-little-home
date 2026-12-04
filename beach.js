/* 바닷가 해안도로 러닝 맵 — world.js 가 같은 장면에 x = BX 만큼 떨어진 곳에 만든다.
   순환 코스: 직선 2개(북쪽은 바다를 따라, 남쪽은 출발선) + 양 끝 반원. 한 바퀴 약 500m. */
window.buildBeach = function (C) {
  const { T, sc, add, box, rbox, M, FM, Mc, FMc, flat, canTex, BRASS, CHROME, TRIM, potPlant } = C;
  const BX = 600, G = new T.Group(); G.position.set(BX, 0, 0); sc.add(G);
  const R0 = 28, HL = 40, RW = 7;                         /* 반원 반지름, 직선 반길이, 도로 폭 */
  const L = 4 * HL + 2 * Math.PI * R0;                    /* 중심선 길이 */
  const UNIT_M = 1.5;                                     /* 1칸 = 1.5m → 한 바퀴 약 500m */
  /* 중심선 위의 점: s(0..L) → 위치·진행 방향. s=0 은 남쪽 직선 가운데(출발선), 시계 반대 방향 */
  function cl(s) { s = ((s % L) + L) % L; let x, z, tx, tz;
    if (s < HL) { x = s; z = R0; tx = 1; tz = 0; }
    else if (s < HL + Math.PI * R0) { const a = (s - HL) / R0; x = HL + Math.sin(a) * R0; z = Math.cos(a) * R0; tx = Math.cos(a); tz = -Math.sin(a); }
    else if (s < 3 * HL + Math.PI * R0) { const u = s - HL - Math.PI * R0; x = HL - u; z = -R0; tx = -1; tz = 0; }
    else if (s < 3 * HL + 2 * Math.PI * R0) { const a = (s - 3 * HL - Math.PI * R0) / R0; x = -HL - Math.sin(a) * R0; z = -Math.cos(a) * R0; tx = -Math.cos(a); tz = Math.sin(a); }
    else { const u = s - 3 * HL - 2 * Math.PI * R0; x = -HL + u; z = R0; tx = 1; tz = 0; }
    return { x, z, tx, tz }; }
  /* 가까운 중심선 위치 (진행도 s, 떨어진 거리 d) */
  function progress(x, z) { let s, d;
    if (x >= -HL && x <= HL) { const dn = Math.abs(z - R0), dsn = Math.abs(z + R0); if (dn < dsn) { s = x >= 0 ? x : L + x; d = dn; } else { s = HL + Math.PI * R0 + (HL - x); d = dsn; } }
    else { const cx = x > 0 ? HL : -HL, dx = x - cx, r = Math.hypot(dx, z); d = Math.abs(r - R0);
      if (x > 0) { const a = Math.atan2(dx, z); s = HL + Math.max(0, Math.min(Math.PI, a < 0 ? a + Math.PI * 2 : a)) * R0; }
      else { const a = Math.atan2(-dx, -z); s = 3 * HL + Math.PI * R0 + Math.max(0, Math.min(Math.PI, a < 0 ? a + Math.PI * 2 : a)) * R0; } }
    return { s, d }; }

  /* ── 바다 · 모래 · 땅 ── */
  const waveTex = canTex(256, 256, (g, w, h) => { const gr = g.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, '#2f8fd0'); gr.addColorStop(1, '#3fa3dc'); g.fillStyle = gr; g.fillRect(0, 0, w, h);
    g.strokeStyle = 'rgba(255,255,255,.35)'; g.lineWidth = 2; for (let k = 0; k < 14; k++) { const y = k * 18 + 6; g.beginPath(); for (let x = 0; x <= w; x += 8) g.lineTo(x, y + Math.sin((x + k * 37) * 0.06) * 3); g.stroke(); } }, 40, 22);
  const sea = flat(add(new T.PlaneGeometry(900, 500), new T.MeshStandardMaterial({ map: waveTex, roughness: 0.25, metalness: 0.15 }), 0, -0.12, -290, G));
  const shallow = flat(add(new T.PlaneGeometry(260, 10), new T.MeshStandardMaterial({ color: 0x7fd6e0, transparent: true, opacity: 0.75, roughness: 0.2 }), 0, -0.05, -44, G));
  const foams = []; for (let k = 0; k < 3; k++) { const fm = flat(add(new T.PlaneGeometry(240, 0.5), new T.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0.7 }), 0, -0.02, -41 - k * 2.2, G)); foams.push(fm); }
  const sandTex = canTex(256, 256, (g, w, h) => { g.fillStyle = '#ecd6a4'; g.fillRect(0, 0, w, h); let r = 9; const R = () => ((r = (r * 9301 + 49297) % 233280) / 233280); for (let k = 0; k < 2500; k++) { g.fillStyle = R() < 0.5 ? 'rgba(190,160,110,.35)' : 'rgba(255,245,220,.5)'; g.fillRect(R() * w, R() * h, 1.5, 1.5); } }, 40, 4);
  flat(add(new T.PlaneGeometry(260, 16), new T.MeshStandardMaterial({ map: sandTex, roughness: 1 }), 0, 0.0, -40, G));
  const grassTex = canTex(256, 256, (g, w, h) => { g.fillStyle = '#7fb069'; g.fillRect(0, 0, w, h); let r = 4; const R = () => ((r = (r * 9301 + 49297) % 233280) / 233280); for (let k = 0; k < 1200; k++) { g.strokeStyle = R() < 0.5 ? 'rgba(50,100,40,.3)' : 'rgba(200,235,160,.35)'; const x = R() * w, y = R() * h; g.beginPath(); g.moveTo(x, y); g.lineTo(x + 1, y - 4); g.stroke(); } }, 50, 30);
  flat(add(new T.PlaneGeometry(260, 160), new T.MeshStandardMaterial({ map: grassTex, roughness: 1 }), 0, -0.01, 48, G));
  /* 산책로 보도 (도로와 모래 사이) */
  const paveTex = canTex(128, 128, (g, w, h) => { g.fillStyle = '#d9cbb4'; g.fillRect(0, 0, w, h); g.strokeStyle = '#b8a88e'; g.lineWidth = 2; for (let k = 0; k <= 4; k++) { g.beginPath(); g.moveTo(k * 32, 0); g.lineTo(k * 32, h); g.stroke(); g.beginPath(); g.moveTo(0, k * 32); g.lineTo(w, k * 32); g.stroke(); } }, 60, 1);
  flat(add(new T.PlaneGeometry(200, 2.2), new T.MeshStandardMaterial({ map: paveTex, roughness: 0.9 }), 0, 0.02, -32.6, G));

  /* ── 도로: 안쪽 붉은 러닝 레인 + 바깥 아스팔트(가운데 노란 점선·흰 가장자리선) ── */
  { const tex = canTex(256, 256, (g, w, h) => { g.fillStyle = '#c4574a'; g.fillRect(0, 0, w * 0.3, h); g.fillStyle = '#d06a5c'; for (let y = 0; y < h; y += 6) g.fillRect(0, y, w * 0.3, 2);
      g.fillStyle = '#fff'; g.fillRect(w * 0.145, 0, 3, h); g.fillRect(w * 0.3, 0, 6, h); g.fillStyle = '#4a4d55'; g.fillRect(w * 0.3 + 6, 0, w * 0.7 - 6, h);
      let r = 2; const R = () => ((r = (r * 9301 + 49297) % 233280) / 233280); for (let k = 0; k < 900; k++) { g.fillStyle = R() < 0.5 ? 'rgba(0,0,0,.18)' : 'rgba(255,255,255,.08)'; g.fillRect(w * 0.31 + R() * w * 0.69, R() * h, 2, 2); }
      g.fillStyle = '#f2c43a'; g.fillRect(w * 0.65, 0, 4, h * 0.5); g.fillStyle = '#fff'; g.fillRect(w * 0.97, 0, 4, h); }, 1, 1);
    tex.wrapT = T.RepeatWrapping;
    const N = 260, pos = [], uv = [], idx = [];
    for (let i = 0; i <= N; i++) { const s = i / N * L, p = cl(s), nx = -p.tz, nz = p.tx;   /* 왼쪽(안쪽) 법선 */
      pos.push(p.x + nx * RW / 2, 0.035, p.z + nz * RW / 2, p.x - nx * RW / 2, 0.035, p.z - nz * RW / 2); uv.push(0, s / 6, 1, s / 6);
      if (i < N) { const a = i * 2; idx.push(a, a + 1, a + 2, a + 1, a + 3, a + 2); } }
    const rg = new T.BufferGeometry(); rg.setAttribute('position', new T.Float32BufferAttribute(pos, 3)); rg.setAttribute('uv', new T.Float32BufferAttribute(uv, 2)); rg.setIndex(idx); rg.computeVertexNormals();
    const road = add(rg, new T.MeshStandardMaterial({ map: tex, roughness: 0.85, side: T.DoubleSide }), 0, 0, 0, G);
    /* 연석 (양쪽) */
    [RW / 2 + 0.15, -RW / 2 - 0.15].forEach(off => { const cp = [], ci = []; for (let i = 0; i <= N; i++) { const p = cl(i / N * L), nx = -p.tz, nz = p.tx; [off - 0.15, off + 0.15].forEach(o2 => cp.push(p.x + nx * o2, 0.09, p.z + nz * o2)); if (i < N) { const a = i * 2; ci.push(a, a + 1, a + 2, a + 1, a + 3, a + 2); } }
      const cg = new T.BufferGeometry(); cg.setAttribute('position', new T.Float32BufferAttribute(cp, 3)); cg.setIndex(ci); cg.computeVertexNormals(); add(cg, new T.MeshStandardMaterial({ color: 0xe6e1d8, side: T.DoubleSide }), 0, 0, 0, G); }); }
  /* 출발·도착선: 체크무늬 */
  { const ck = canTex(64, 16, (g) => { for (let y = 0; y < 2; y++) for (let x = 0; x < 8; x++) { g.fillStyle = (x + y) % 2 ? '#111' : '#fff'; g.fillRect(x * 8, y * 8, 8, 8); } });
    const fl = flat(add(new T.PlaneGeometry(1.0, RW), new T.MeshBasicMaterial({ map: ck }), 0, 0.045, R0, G)); fl.rotation.z = Math.PI / 2; }

  const OB = [], CI = [];   /* 충돌: 상자 [x0,x1,z0,z1], 원 [x,z,r] (로컬 좌표) */
  /* ── 출발 아치 + 배너 ── */
  { const AR = new T.Group(); AR.position.set(0, 0, R0); G.add(AR); const PM = M(0xffffff), RM = M(0xd8344a);
    [-RW / 2 - 0.7, RW / 2 + 0.7].forEach(z => { rbox(0.6, 5.2, 0.6, 0.12, PM, 0, 2.6, z, AR); for (let k = 0; k < 6; k++) box(0.62, 0.3, 0.62, RM, 0, 0.5 + k * 0.8, z, AR); add(new T.SphereGeometry(0.35, 14, 10), M(0xffd36b), 0, 5.45, z, AR); });
    const bn = canTex(512, 96, (g, w, h) => { g.fillStyle = '#d8344a'; g.fillRect(0, 0, w, h); g.fillStyle = '#fff'; g.font = 'bold 44px "Gowun Dodum", sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('START · FINISH  ♥ 민성 & 도경 러닝로드', w / 2, h / 2 + 2); });
    [1, -1].forEach(sd => { const bp = add(new T.PlaneGeometry(RW + 1.6, 1.0), new T.MeshBasicMaterial({ map: bn }), sd * 0.32, 4.4, 0, AR); bp.rotation.y = sd * Math.PI / 2; });
    box(0.5, 1.1, RW + 1.6, M(0xb02a3a), 0, 4.4, 0, AR); CI.push([0, R0 - RW / 2 - 0.7, 0.45], [0, R0 + RW / 2 + 0.7, 0.45]);
    for (let k = 0; k < 9; k++) add(new T.SphereGeometry(0.22, 10, 8), M([0xff6f8a, 0xffd36b, 0x8fd3ff][k % 3]), 0, 5.1 + Math.sin(k / 8 * Math.PI) * 0.4, -RW / 2 - 0.4 + k * (RW + 0.8) / 8, AR); }

  /* ── 가드레일 (북쪽 직선, 바다 쪽) — 계단 자리 2곳은 비움 ── */
  { const gz = -R0 - RW / 2 - 0.7, segs = [[-HL - 2, -21.5], [-18.5, 18.5], [21.5, HL + 2]], GM = CHROME, PM = M(0x8a8f96);
    segs.forEach(([a, b]) => { const len = b - a, cx = (a + b) / 2; box(len, 0.12, 0.08, GM, cx, 0.75, gz, G); box(len, 0.12, 0.08, GM, cx, 0.45, gz, G); for (let x = a; x <= b + 0.01; x += 2) box(0.1, 0.85, 0.1, PM, x, 0.42, gz, G); OB.push([a, b, gz - 0.12, gz + 0.12]); });
    [-20, 20].forEach(x => { for (let k = 0; k < 4; k++) box(2.6, 0.12, 0.5, M(0xc9b9a0), x, -0.04 - k * 0.04, gz - 0.4 - k * 0.5, G); }); }

  /* ── 가로등 (도로 바깥쪽) ── */
  { const LM = M(0x2f3a46), GL = M(0xfff1c8, 0xffd48a, 0.9);
    for (let s = 10; s < L; s += 28) { const p = cl(s), nx = -p.tz, nz = p.tx, x = p.x - nx * (RW / 2 + 1.0), z = p.z - nz * (RW / 2 + 1.0);
      const lp = new T.Group(); lp.position.set(x, 0, z); lp.rotation.y = Math.atan2(nx, nz); G.add(lp); add(new T.CylinderGeometry(0.08, 0.12, 4.6, 8), LM, 0, 2.3, 0, lp);
      box(0.08, 0.08, 1.2, LM, 0, 4.55, 0.55, lp); box(0.5, 0.12, 0.3, LM, 0, 4.5, 1.1, lp); box(0.4, 0.05, 0.22, GL, 0, 4.43, 1.1, lp);
      if (Math.round(s / 28) % 2 === 0) { const fb = box(0.06, 0.9, 0.5, M(0xd8344a), 0.08, 3.3, 0.1, lp); }
      CI.push([x, z, 0.3]); } }

  /* ── 거리 표지판 (250m 마다) ── */
  { const mk = (txt, s) => { const p = cl(s), nx = -p.tz, nz = p.tx, x = p.x + nx * (RW / 2 + 1.0), z = p.z + nz * (RW / 2 + 1.0);
      const c = canTex(128, 96, (g, w, h) => { g.fillStyle = '#2f7d4f'; g.fillRect(0, 0, w, h); g.strokeStyle = '#fff'; g.lineWidth = 5; g.strokeRect(4, 4, w - 8, h - 8); g.fillStyle = '#fff'; g.font = 'bold 34px sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(txt, w / 2, h / 2); });
      const sg = new T.Group(); sg.position.set(x, 0, z); sg.rotation.y = Math.atan2(p.tx, p.tz) + Math.PI; G.add(sg); box(0.08, 1.6, 0.08, M(0x8a8f96), 0, 0.8, 0, sg); add(new T.PlaneGeometry(0.9, 0.68), new T.MeshBasicMaterial({ map: c, side: T.DoubleSide }), 0, 1.75, 0, sg); CI.push([x, z, 0.25]); };
    mk('125m', L / 4); mk('250m', L / 2); mk('375m', L * 3 / 4); }

  /* ── 공원 (코스 안쪽): 분수 + 꽃밭 + 해송 ── */
  const pine = (x, z, k) => { const g = new T.Group(); g.position.set(x, 0, z); g.scale.setScalar(k); g.rotation.y = x; G.add(g); add(new T.CylinderGeometry(0.18, 0.28, 2.4, 7), M(0x7a4a2e), 0, 1.2, 0, g).rotation.z = 0.06;
    [[1.5, 1.3, 2.4], [1.2, 1.2, 3.2], [0.85, 1.1, 3.9], [0.5, 0.9, 4.5]].forEach(([r, h, y], i) => add(new T.ConeGeometry(r, h, 8), FMc(i % 2 ? 0x2f6b46 : 0x3a7a50), 0.1 * (i % 2), y, 0, g)); CI.push([x, z, 0.45 * k]); };
  { const FN = new T.Group(); G.add(FN); const ST = M(0xd9d2c4);
    add(new T.CylinderGeometry(3.2, 3.4, 0.5, 32), ST, 0, 0.25, 0, FN); const wt = flat(add(new T.CircleGeometry(2.9, 32), new T.MeshStandardMaterial({ color: 0x8fd3ff, roughness: 0.1, metalness: 0.2 }), 0, 0.46, 0, FN));
    add(new T.CylinderGeometry(0.5, 0.7, 1.4, 16), ST, 0, 0.9, 0, FN); add(new T.CylinderGeometry(1.2, 0.9, 0.25, 20), ST, 0, 1.65, 0, FN); add(new T.CylinderGeometry(0.2, 0.3, 0.8, 12), ST, 0, 2.1, 0, FN);
    const jets = []; for (let k = 0; k < 10; k++) { const j = add(new T.SphereGeometry(0.09, 8, 6), new T.MeshBasicMaterial({ color: 0xdff4ff, transparent: true, opacity: 0.8 }), 0, 2.6, 0, FN); j.userData.k = k; jets.push(j); }
    FN.userData.jets = jets; CI.push([0, 0, 3.4]);
    G.userData.fountain = FN; }
  [[-14, 8, 1.1], [-22, -6, 1.2], [-8, -14, 1.0], [14, -9, 1.15], [22, 7, 1.1], [9, 14, 1.0], [-30, 2, 1.2], [30, -3, 1.2], [-4, 12, 0.9], [36, 12, 1.0], [-36, -12, 1.0]].forEach(([x, z, k]) => pine(x, z, k));
  [[-10, 4], [10, -4], [0, -9], [0, 9]].forEach(([x, z], j) => { const fb = new T.Group(); fb.position.set(x, 0, z); fb.rotation.y = Math.atan2(x, z); G.add(fb); box(3, 0.25, 1.0, M(0x8a5a3c), 0, 0.12, 0, fb); box(2.8, 0.1, 0.8, M(0x5a3c28), 0, 0.2, 0, fb);
    for (let k = 0; k < 10; k++) add(new T.SphereGeometry(0.13, 8, 6), Mc([0xff6f8a, 0xffd36b, 0xffffff, 0xb48ef0][(k + j) % 4]), -1.2 + k * 0.27, 0.38, (k % 2 ? 0.18 : -0.18), fb); OB.push([x - 1.6, x + 1.6, z - 0.6, z + 0.6]); });
  /* 바깥 땅: 해송 줄 */
  for (let k = 0; k < 14; k++) pine(-78 + k * 12, 78 + (k % 3) * 4, 1.2 + (k % 2) * 0.2);
  [[-78, 10], [-80, -16], [78, 14], [82, -10], [-66, 46], [66, 48], [-30, 60], [34, 62]].forEach(([x, z]) => pine(x, z, 1.3));

  /* ── 등대 (동쪽 바위 위) + 테트라포드 ── */
  const LH = new T.Group(); LH.position.set(70, 0, -46); G.add(LH);
  { [[0, 0, 3.2], [2.6, 1.4, 1.8], [-2.4, 1.2, 1.6], [1.4, -2.4, 1.7], [-1.6, -2.2, 1.5], [3.6, -1.2, 1.2]].forEach(([x, z, r], k) => { const rk = add(new T.DodecahedronGeometry(r, 0), FMc([0x8a8278, 0x9d938a, 0x7d756c][k % 3]), x, r * 0.35, z, LH); rk.scale.y = 0.6; rk.rotation.y = k; });
    const stripe = canTex(64, 256, (g, w, h) => { for (let k = 0; k < 6; k++) { g.fillStyle = k % 2 ? '#d8344a' : '#ffffff'; g.fillRect(0, k * h / 6, w, h / 6); } });
    add(new T.CylinderGeometry(1.0, 1.6, 9, 20), new T.MeshStandardMaterial({ map: stripe, roughness: 0.6 }), 0, 1.6 + 4.5, 0, LH);
    add(new T.CylinderGeometry(1.5, 1.5, 0.2, 20), M(0x2a2a2e), 0, 10.7, 0, LH); for (let k = 0; k < 16; k++) { const a = k / 16 * Math.PI * 2; box(0.05, 0.6, 0.05, M(0x2a2a2e), Math.cos(a) * 1.45, 11.0, Math.sin(a) * 1.45, LH); } add(new T.TorusGeometry(1.45, 0.04, 6, 24), M(0x2a2a2e), 0, 11.3, 0, LH).rotation.x = Math.PI / 2;
    add(new T.CylinderGeometry(0.75, 0.75, 1.3, 16), new T.MeshStandardMaterial({ color: 0xfff6d0, emissive: 0xffe08a, emissiveIntensity: 0.9, transparent: true, opacity: 0.85 }), 0, 11.45, 0, LH);
    add(new T.ConeGeometry(0.95, 0.9, 16), M(0xd8344a), 0, 12.55, 0, LH); add(new T.SphereGeometry(0.15, 10, 8), M(0x2a2a2e), 0, 13.05, 0, LH); box(0.6, 1.1, 0.1, M(0x6e4a30), 0, 2.15, 1.4, LH).rotation.y = 0;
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
  { [[8, -38.5, 0xff8fa6], [16, -38, 0xffd36b], [30, -38.6, 0x8fd6b4]].forEach(([x, z, c]) => { const u = new T.Group(); u.position.set(x, 0, z); G.add(u); add(new T.CylinderGeometry(0.05, 0.05, 2.6, 8), M(0xeeeeee), 0, 1.3, 0, u);
      add(new T.ConeGeometry(1.6, 0.55, 12, 1, true), new T.MeshStandardMaterial({ map: canTex(256, 32, (g, w, h) => { for (let k = 0; k < 12; k++) { g.fillStyle = k % 2 ? '#ffffff' : '#' + c.toString(16).padStart(6, '0'); g.fillRect(k * w / 12, 0, w / 12, h); } }), side: T.DoubleSide }), 0, 2.6, 0, u);
      [-0.8, 0.8].forEach(dx => { const sb = new T.Group(); sb.position.set(dx, 0, 0.6); u.add(sb); box(0.6, 0.06, 1.5, M(0xffffff), 0, 0.3, 0, sb); box(0.6, 0.06, 0.7, M(0xffffff), 0, 0.55, -0.85, sb).rotation.x = 0.6; [-0.25, 0.25].forEach(xx => [-0.6, 0.6].forEach(zz => box(0.04, 0.3, 0.04, M(0xcccccc), xx, 0.15, zz, sb))); rbox(0.55, 0.05, 1.3, 0.02, Mc(c), 0, 0.35, 0.05, sb); });
      CI.push([x, z, 0.3]); });
    { const sc2 = new T.Group(); sc2.position.set(22, 0, -39.6); G.add(sc2); const SD = M(0xe2c48c); add(new T.CylinderGeometry(0.7, 0.8, 0.5, 4), SD, 0, 0.25, 0, sc2).rotation.y = Math.PI / 4;
      [[-0.5, -0.5], [0.5, -0.5], [-0.5, 0.5], [0.5, 0.5]].forEach(([x, z]) => { add(new T.CylinderGeometry(0.2, 0.24, 0.8, 10), SD, x, 0.4, z, sc2); add(new T.ConeGeometry(0.24, 0.3, 10), SD, x, 0.95, z, sc2); });
      add(new T.CylinderGeometry(0.3, 0.35, 0.6, 12), SD, 0, 0.8, 0, sc2); add(new T.ConeGeometry(0.34, 0.4, 12), SD, 0, 1.3, 0, sc2); box(0.01, 0.4, 0.01, M(0x6e4a30), 0, 1.65, 0, sc2); box(0.22, 0.13, 0.01, M(0xd8344a), 0.11, 1.78, 0, sc2); CI.push([22, -39.6, 1.0]); }
    for (let k = 0; k < 14; k++) { const x = -60 + k * 9.5 + (k % 3), z = -37.5 - (k * 7 % 5) * 0.6, sh = add(new T.SphereGeometry(0.12, 8, 6, 0, Math.PI * 2, 0, Math.PI / 2), Mc([0xffe4ec, 0xfff6e8, 0xffd0b0][k % 3]), x, 0.0, z, G); sh.scale.set(1, 0.5, 1.2); sh.rotation.y = k; }
    [[12, -40.2], [40, -39.8]].forEach(([x, z], k) => { const cr = new T.Group(); cr.position.set(x, 0.1, z); G.add(cr); const CR = M(0xe2553f);
      add(new T.SphereGeometry(0.2, 12, 8), CR, 0, 0.05, 0, cr).scale.set(1.3, 0.6, 1); [-1, 1].forEach(sd => { add(new T.SphereGeometry(0.08, 8, 6), CR, sd * 0.3, 0.1, 0.15, cr); add(new T.SphereGeometry(0.035, 6, 4), M(0x111111), sd * 0.07, 0.2, 0.12, cr); for (let j = 0; j < 3; j++) box(0.25, 0.03, 0.03, CR, sd * 0.25, 0.0, -0.1 + j * 0.1, cr).rotation.z = sd * 0.4; });
      cr.userData = { x0: x, ph: k * 2 }; crabs.push(cr); }); }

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
  function drawBoard(rec) { const g = boardCan.getContext('2d'), w = 512, h = 320; g.fillStyle = '#20402e'; g.fillRect(0, 0, w, h); g.strokeStyle = '#c9a24a'; g.lineWidth = 8; g.strokeRect(6, 6, w - 12, h - 12);
    g.fillStyle = '#ffd36b'; g.font = 'bold 36px "Gowun Dodum", sans-serif'; g.textAlign = 'center'; g.fillText('🏃 러닝 기록판', w / 2, 56);
    const fmt = ms => ms ? `${Math.floor(ms / 60000)}:${String(Math.floor(ms / 1000) % 60).padStart(2, '0')}.${Math.floor(ms / 100) % 10}` : '-';
    [['민성', 'minseong', '#9fd0ff'], ['도경', 'dokyung', '#ffb3c8']].forEach(([nm, id, col], k) => { const r = (rec && rec[id]) || {}; const y = 130 + k * 90;
      g.textAlign = 'left'; g.fillStyle = col; g.font = 'bold 32px "Gowun Dodum", sans-serif'; g.fillText(nm, 40, y); g.fillStyle = '#fff'; g.font = '24px "Gowun Dodum", sans-serif';
      g.fillText(`최고 기록 ${fmt(r.best)}`, 150, y - 6); g.fillText(`${r.laps || 0}바퀴 · 누적 ${((r.dist || 0) / 1000).toFixed(2)}km`, 150, y + 26); });
    g.fillStyle = 'rgba(255,255,255,.6)'; g.font = '18px sans-serif'; g.textAlign = 'center'; g.fillText(`한 바퀴 약 ${Math.round(L * UNIT_M)}m`, w / 2, h - 22); boardTex.needsUpdate = true; }
  drawBoard(null);

  /* ── 충돌 · 이동 범위 ── */
  const BOUNDS = [-86, 86, -43.2, 58];
  function resolve(p, rr) { const x = p.x - BX, z = p.z; let lx = Math.max(BOUNDS[0], Math.min(BOUNDS[1], x)), lz = Math.max(BOUNDS[2], Math.min(BOUNDS[3], z));
    for (let it = 0; it < 2; it++) {
      for (const [x0, x1, z0, z1] of OB) { const cx = Math.max(x0, Math.min(x1, lx)), cz = Math.max(z0, Math.min(z1, lz)); const dx = lx - cx, dz = lz - cz, d = Math.hypot(dx, dz);
        if (d < rr) { if (d < 1e-4) { const a = lx - x0, b = x1 - lx, c = lz - z0, e = z1 - lz, m = Math.min(a, b, c, e); if (m === a) lx = x0 - rr; else if (m === b) lx = x1 + rr; else if (m === c) lz = z0 - rr; else lz = z1 + rr; } else { lx = cx + dx / d * rr; lz = cz + dz / d * rr; } } }
      for (const [cx, cz, R] of CI) { const dx = lx - cx, dz = lz - cz, d = Math.hypot(dx, dz), m = R + rr; if (d < m) { if (d < 1e-4) lx = cx + m; else { lx = cx + dx / d * m; lz = cz + dz / d * m; } } } }
    p.x = lx + BX; p.z = lz; }

  /* ── 움직임: 파도·물거품·등대 빛·갈매기·배·게·분수 ── */
  function update(t, dt) {
    waveTex.offset.set((t * 0.01) % 1, (t * 0.025) % 1);
    foams.forEach((fm, k) => { const ph = (t * 0.35 + k / 3) % 1; fm.position.z = -46 + ph * 6; fm.material.opacity = Math.sin(ph * Math.PI) * 0.8; });
    shallow.material.opacity = 0.65 + Math.sin(t * 0.8) * 0.1;
    LH.userData.beam.rotation.y = t * 0.8;
    gulls.forEach(gl => { const u = gl.userData, a = t * u.sp + u.ph; gl.position.set(u.cx + Math.cos(a) * u.r, u.h + Math.sin(t * 0.7 + u.ph) * 0.6, u.cz + Math.sin(a) * u.r * 0.5); gl.rotation.y = -a; const fl = Math.sin(t * 6 + u.ph) * 0.5; u.wl.rotation.z = fl; u.wr.rotation.z = -fl; });
    boats.forEach(b => { const u = b.userData; b.position.x = u.x0 + Math.sin(t * 0.02 + u.ph) * 60; b.position.y = Math.sin(t * 1.2 + u.ph) * 0.12; b.rotation.z = Math.sin(t * 0.9 + u.ph) * 0.05; b.rotation.y = Math.cos(t * 0.02 + u.ph) > 0 ? 0 : Math.PI; });
    crabs.forEach(cr => { const u = cr.userData; cr.position.x = u.x0 + Math.sin(t * 0.5 + u.ph) * 2.5; cr.position.y = 0.1 + Math.abs(Math.sin(t * 8)) * 0.02; });
    const fn = G.userData.fountain; fn.userData.jets.forEach(j => { const k = j.userData.k, ph = ((t * 0.9 + k / 10) % 1), a = k / 10 * Math.PI * 2; j.position.set(Math.cos(a) * ph * 2.2, 2.4 + Math.sin(ph * Math.PI) * 1.4, Math.sin(a) * ph * 2.2); j.material.opacity = 0.9 - ph * 0.5; });
  }

  /* 도착 지점 (집에서 오면 출발선 남쪽에서 북쪽을 봄) */
  const ARRIVE = { x: BX + 9, z: 34.2, rot: Math.PI };
  return { BX, L, UNIT_M, G, cl, progress, resolve, update, SEATS, ZONES, ARRIVE, drawBoard, isOn: x => x > BX - 200 };
};
