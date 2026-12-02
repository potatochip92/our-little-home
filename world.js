/* 우리의 작은 집 — 3D 전원주택 마당 (three.js r128) */
window.makeWorld = function (o) {
  const T = window.THREE;
  if (!T) return null;
  const el = o.el, cv = el.querySelector('#cv'), labels = el.querySelector('#labels');
  let r;
  try { r = new T.WebGLRenderer({ canvas: cv, antialias: true }); } catch (e) { return null; }
  r.setPixelRatio(Math.min(window.devicePixelRatio || 1, matchMedia('(pointer: coarse)').matches ? 1.5 : 2));
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const sc = new T.Scene();
  const bgc = document.createElement('canvas'); bgc.width = 2; bgc.height = 256;
  { const g = bgc.getContext('2d'), gr = g.createLinearGradient(0, 0, 0, 256);
    gr.addColorStop(0, '#3a4f86'); gr.addColorStop(0.45, '#9b86b8'); gr.addColorStop(0.72, '#f4b196'); gr.addColorStop(1, '#ffe0b0'); g.fillStyle = gr; g.fillRect(0, 0, 2, 256); }
  sc.background = new T.CanvasTexture(bgc);
  sc.fog = new T.Fog(0xd8b3a8, 50, 150);
  const cam = new T.PerspectiveCamera(48, 1, 0.1, 300);

  sc.add(new T.HemisphereLight(0xffe6d0, 0x3f5c33, 0.62));
  const sun = new T.DirectionalLight(0xffc995, 0.85); sun.position.set(-30, 22, 25); sc.add(sun);
  const warm = new T.PointLight(0xffc98a, 0.7, 14); warm.position.set(0, 3.5, -5); sc.add(warm);
  const warm2 = new T.PointLight(0xffd2a8, 0.6, 24); warm2.position.set(0, 6, 4); sc.add(warm2);

  const M = (c, e, ei) => new T.MeshStandardMaterial({ color: c, roughness: 0.85, emissive: e || 0, emissiveIntensity: ei || 0 });
  const FM = c => new T.MeshStandardMaterial({ color: c, roughness: 0.9, flatShading: true });
  const add = (g, m, x, y, z, parent) => { const k = new T.Mesh(g, m); k.position.set(x, y, z); (parent || sc).add(k); return k; };
  const flat = m => { m.rotation.x = -Math.PI / 2; return m; };

  /* 땅·잔디·디딤돌 */
  flat(add(new T.PlaneGeometry(320, 320), M(0x587f43), 0, 0, 0));
  flat(add(new T.PlaneGeometry(36, 30), M(0x6c9a4f), 0, 0.01, 2));
  for (let i = 0; i < 9; i++) { const s = flat(add(new T.CircleGeometry(0.55, 18), M(0xcfc6b8), (i % 2 ? 0.25 : -0.25), 0.03, 15 - i * 2.1)); s.scale.set(1, 0.8, 1); }

  /* 집 */
  const house = new T.Group(); house.position.set(0, 0, -11); sc.add(house);
  const WALL = M(0xf6f0e6), WOOD = M(0xa8734a), DARK = M(0x3f3a3d), GLASS = M(0x3b2a18, 0xffcf8a, 1.0);
  add(new T.BoxGeometry(11, 4.2, 7), WALL, 0, 2.1, 0, house);
  { const sh = new T.Shape(); sh.moveTo(-6.3, 0); sh.lineTo(0, 3.4); sh.lineTo(6.3, 0); sh.lineTo(-6.3, 0);
    const rf = add(new T.ExtrudeGeometry(sh, { depth: 7.8, bevelEnabled: false }), WALL, 0, 4.2, -3.9, house);
    const rg = new T.Shape(); rg.moveTo(-6.6, -0.05); rg.lineTo(0, 3.55); rg.lineTo(6.6, -0.05); rg.lineTo(6.6, 0.3); rg.lineTo(0, 3.95); rg.lineTo(-6.6, 0.3);
    add(new T.ExtrudeGeometry(rg, { depth: 8.2, bevelEnabled: false }), DARK, 0, 4.2, -4.1, house); }
  add(new T.BoxGeometry(5, 3.2, 5.5), WOOD, 7.8, 1.6, 0.6, house);
  add(new T.BoxGeometry(5.6, 0.3, 6.1), DARK, 7.8, 3.35, 0.6, house);
  add(new T.PlaneGeometry(2.6, 1.6), GLASS, 7.8, 1.7, 3.36, house);
  add(new T.BoxGeometry(0.9, 2.2, 0.9), M(0x9a8f86), 3, 7, -1.5, house);
  [[-3.2, 2.1, 2.4, 1.9], [3.1, 2.1, 1.8, 1.9]].forEach(([x, y, w, h]) => { add(new T.BoxGeometry(w + 0.25, h + 0.25, 0.1), WOOD, x, y, 3.51, house); add(new T.PlaneGeometry(w, h), GLASS, x, y, 3.57, house); add(new T.BoxGeometry(0.06, h, 0.04), WOOD, x, y, 3.6, house); });
  add(new T.BoxGeometry(1.4, 2.6, 0.12), M(0x6e4a30), 0, 1.3, 3.53, house);
  add(new T.SphereGeometry(0.06, 8, 6), M(0xd9b36b), 0.45, 1.3, 3.62, house);
  add(new T.CircleGeometry(0.55, 24), GLASS, 0, 5.6, 3.92, house);
  add(new T.BoxGeometry(14, 0.3, 3.2), WOOD, 1.2, 0.15, 5.1, house);
  add(new T.BoxGeometry(2.4, 0.15, 0.7), WOOD, 0, 0.08, 7, house);
  [[-1.1, 1.2], [1.1, 1.2]].forEach(([x]) => { add(new T.SphereGeometry(0.12, 10, 8), M(0xffe2b0, 0xffc77a, 1.4), x, 2.7, 3.7, house); });
  [-4.6, -3.4, 3.5, 4.6].forEach(x => add(new T.IcosahedronGeometry(0.55, 1), FM(0x4f7d3c), x, 0.6, 4.3, house));

  /* 울타리 */
  const pk = new T.BoxGeometry(0.12, 1.1, 0.08), pkM = M(0xf7f3ea), pts = [];
  for (let x = -17; x <= 17; x += 0.5) if (Math.abs(x) > 1.6) pts.push([x, 16.5, 0]);
  for (let z = -6; z < 16.5; z += 0.5) { pts.push([-17.5, z, Math.PI / 2]); pts.push([17.5, z, Math.PI / 2]); }
  const inst = new T.InstancedMesh(pk, pkM, pts.length), dm = new T.Object3D();
  pts.forEach(([x, z, ry], i) => { dm.position.set(x, 0.55, z); dm.rotation.set(0, ry, 0); dm.updateMatrix(); inst.setMatrixAt(i, dm.matrix); }); sc.add(inst);
  [[-9.3, 16.5, 15.4, 0], [9.3, 16.5, 15.4, 0], [-17.5, 5.25, 22.5, Math.PI / 2], [17.5, 5.25, 22.5, Math.PI / 2]].forEach(([x, z, l, ry]) => { add(new T.BoxGeometry(l, 0.1, 0.06), pkM, x, 0.75, z).rotation.y = ry; add(new T.BoxGeometry(l, 0.1, 0.06), pkM, x, 0.35, z).rotation.y = ry; });

  /* 나무·꽃·언덕·해 */
  const tree = (x, z, s, c) => { const g = new T.Group(); g.position.set(x, 0, z); g.scale.setScalar(s); sc.add(g);
    add(new T.CylinderGeometry(0.22, 0.32, 2.2, 7), M(0x6b4a33), 0, 1.1, 0, g);
    add(new T.IcosahedronGeometry(1.6, 1), FM(c), 0, 3.2, 0, g); add(new T.IcosahedronGeometry(1.1, 1), FM(c), 0.8, 2.6, 0.3, g); };
  [[-14.5, -4, 1.2, 0x5c8f45], [14.5, 12, 1.1, 0x6b9a4a], [-14.5, 13, 1.0, 0x4f8240], [-20, -12, 1.5, 0x4a7a3c], [22, -8, 1.6, 0x5c8f45], [-24, 6, 1.4, 0x6b9a4a], [24, 8, 1.3, 0x4f8240], [10, -20, 1.8, 0x4a7a3c], [-10, -21, 1.7, 0x5c8f45]].forEach(a => tree(...a));
  const fl = [0xff8fa6, 0xffd36b, 0xffffff, 0xc9a6ff];
  for (let i = 0; i < 60; i++) { const side = i % 2 ? 1 : -1, x = side * (14.2 + Math.random() * 2.4), z = -3 + Math.random() * 18;
    add(new T.SphereGeometry(0.13, 6, 5), M(fl[i % 4]), x, 0.25, z); if (i % 3 === 0) add(new T.IcosahedronGeometry(0.35, 0), FM(0x4f7d3c), x, 0.2, z + 0.3); }
  [[-70, -110, 60, 14], [10, -130, 80, 18], [90, -100, 60, 13], [-130, -40, 50, 12], [140, -30, 55, 12]].forEach(([x, z, rr, h]) => { const m = add(new T.SphereGeometry(rr, 20, 12), new T.MeshBasicMaterial({ color: 0x6f8f6a }), x, -2, z); m.scale.y = h / rr; });
  add(new T.SphereGeometry(7, 24, 16), new T.MeshBasicMaterial({ color: 0xffd7a0, fog: false }), -70, 9, -190);

  /* 마당 종 */
  const bp = new T.Group(); bp.position.set(10.5, 0, -1.5); sc.add(bp);
  add(new T.BoxGeometry(0.22, 3, 0.22), WOOD, 0, 1.5, 0, bp);
  add(new T.BoxGeometry(1.3, 0.16, 0.18), WOOD, -0.5, 2.95, 0, bp);
  const bellG = new T.Group(); bellG.position.set(-0.95, 2.85, 0); bp.add(bellG);
  const prof = []; [[0, 0], [0.18, -0.04], [0.24, -0.2], [0.28, -0.5], [0.36, -0.68], [0.33, -0.7]].forEach(([x, y]) => prof.push(new T.Vector2(x, y)));
  add(new T.LatheGeometry(prof, 20), M(0xc79a4a, 0x3a2a10, 0.4), 0, 0, 0, bellG);
  const BELL = new T.Vector3(10.5, 0, -1.5);

  /* 게시판 */
  const BOARD = new T.Vector3(-9.5, 0, 2.5);
  const bd = new T.Group(); bd.position.copy(BOARD); bd.rotation.y = 0.35; sc.add(bd);
  [-2.3, 2.3].forEach(x => add(new T.BoxGeometry(0.22, 3.6, 0.22), WOOD, x, 1.8, 0, bd));
  add(new T.BoxGeometry(4.9, 2.9, 0.16), M(0x7a5237), 0, 2.15, 0, bd);
  const panel = add(new T.PlaneGeometry(4.5, 2.5), M(0xc49a6c), 0, 2.15, 0.09, bd);
  { const rs = new T.Shape(); rs.moveTo(-2.8, 0); rs.lineTo(0, 0.7); rs.lineTo(2.8, 0); rs.lineTo(-2.8, 0);
    add(new T.ExtrudeGeometry(rs, { depth: 0.8, bevelEnabled: false }), DARK, 0, 3.6, -0.4, bd); }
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
  function board(list) {
    pinsG.children.slice().forEach(c => pinsG.remove(c)); pins = [];
    list.slice(0, 8).forEach((d, i) => {
      const x = -1.62 + (i % 4) * 1.08, y = 0.6 - Math.floor(i / 4) * 1.18, tilt = ((i * 37) % 9 - 4) * 0.02;
      const card = new T.Group(); card.position.set(x, y, 0); card.rotation.z = tilt; pinsG.add(card);
      if (d.photo) add(new T.PlaneGeometry(0.96, 1.04), new T.MeshBasicMaterial({ color: 0xffffff }), 0, -0.03, 0.005, card);
      const m = add(new T.PlaneGeometry(0.86, 0.86), new T.MeshBasicMaterial({ map: d.photo ? photoTex(d.photo) : noteTex(d.text) }), 0, 0, 0.01, card);
      m.userData.post = d.id; pins.push(m);
      add(new T.SphereGeometry(0.045, 8, 6), M([0xe2475a, 0x3f7fd0, 0xf0b43c][i % 3]), 0, 0.44, 0.04, card);
    });
  }
  pins = [];

  /* 연등 줄 */
  const STR = [{ z: 0.5, y: 6.4 }, { z: 6, y: 6.0 }];
  const along = (s, t) => new T.Vector3(-13 + 26 * t, s.y - Math.sin(Math.PI * t) * 1.3, s.z);
  STR.forEach(s => { const pts = []; for (let i = 0; i <= 30; i++) pts.push(along(s, i / 30));
    sc.add(new T.Line(new T.BufferGeometry().setFromPoints(pts), new T.LineBasicMaterial({ color: 0x4a3c34 })));
    [-13, 13].forEach(x => add(new T.CylinderGeometry(0.09, 0.11, s.y, 8), M(0x6b4a33), x, s.y / 2, s.z)); });
  const lanG = new T.Group(); sc.add(lanG);
  let lanMeshes = [];
  const lanGeo = new T.SphereGeometry(0.42, 16, 12), capGeo = new T.CylinderGeometry(0.2, 0.2, 0.12, 10);
  function lan(list, sel) {
    lanG.clear ? lanG.clear() : lanG.children.slice().forEach(c => lanG.remove(c));
    lanMeshes = [];
    const k = Math.ceil(list.length / 2), rows = [list.slice(0, k), list.slice(k)];
    rows.forEach((row, ri) => row.forEach((d, i) => {
      const p = along(STR[ri], (i + 1) / (row.length + 1)), g = new T.Group();
      g.position.copy(p); g.userData = { ph: i * 1.3 + ri * 2 }; lanG.add(g);
      const c = new T.Color(d.color || '#ff8fa6');
      const body = add(lanGeo, new T.MeshStandardMaterial({ color: c, emissive: c, emissiveIntensity: d.id === sel ? 1.2 : 0.55, roughness: 0.6 }), 0, -0.75, 0, g);
      body.scale.set(1, 1.18, 1); body.userData.id = d.id;
      if (d.id === sel) body.scale.multiplyScalar(1.25);
      add(capGeo, M(0x3d2830), 0, -0.25, 0, g); add(capGeo, M(0x3d2830), 0, -1.25, 0, g);
      const ln = new T.Line(new T.BufferGeometry().setFromPoints([new T.Vector3(0, 0, 0), new T.Vector3(0, -0.2, 0)]), new T.LineBasicMaterial({ color: 0x4a3c34 })); g.add(ln);
      lanMeshes.push(body);
    }));
  }

  /* 캐릭터 — 남자: 턱선 길이 가르마 웨이브 머리·뿔테 안경·체크 셔츠 / 여자: 단발 보브·옆으로 넘긴 앞머리·스트라이프 티 */
  const tex = (w, h, draw) => { const c = document.createElement('canvas'); c.width = w; c.height = h; draw(c.getContext('2d'), w, h); const t = new T.CanvasTexture(c); t.wrapS = t.wrapT = T.RepeatWrapping; t.magFilter = T.NearestFilter; return t; };
  const check = (base, light, dark) => { const t = tex(32, 32, (g) => { g.fillStyle = base; g.fillRect(0, 0, 32, 32); g.fillStyle = light; g.fillRect(0, 12, 32, 8); g.fillRect(12, 0, 8, 32); g.fillStyle = dark; g.fillRect(0, 28, 32, 2); g.fillRect(28, 0, 2, 32); g.fillStyle = 'rgba(255,255,255,.4)'; g.fillRect(0, 5, 32, 1); g.fillRect(5, 0, 1, 32); }); return t; };
  const fab = (t, rx, ry) => { const c = t.clone(); c.needsUpdate = true; c.repeat.set(rx, ry); return new T.MeshStandardMaterial({ map: c, roughness: 0.95 }); };
  const SKIN = 0xf1d4bf;
  const LOOK = {
    m: { hair: 0x3a281f, cloth: check('#b3333c', 'rgba(255,190,190,.38)', 'rgba(60,10,16,.65)'), ring: 0x8fb4ff,
      hairProf: [[0.346, 0.2], [0.38, 0.12], [0.398, 0.04], [0.403, -0.05], [0.398, -0.15], [0.385, -0.23], [0.36, -0.28]], open: 0.24,
      fringe: [[0.03, 0.78]] },
    f: { hair: 0x17121a, cloth: check('#4b8a5c', 'rgba(210,245,215,.38)', 'rgba(12,45,25,.65)'), ring: 0xff8fa6,
      hairProf: [[0.346, 0.2], [0.38, 0.12], [0.4, 0.03], [0.41, -0.08], [0.416, -0.22], [0.412, -0.36], [0.402, -0.48], [0.38, -0.56], [0.356, -0.57]], open: 0.18,
      fringe: [[-0.75, 0.6]] }
  };
  const lathe = prof => prof.map(([x, y]) => new T.Vector2(x, y));
  function avatar(kind) {
    kind = kind === 'f' ? 'f' : 'm'; const L = LOOK[kind];
    const g = new T.Group(); sc.add(g);
    const inner = new T.Group(); g.add(inner);
    const legMat = fab(L.cloth, 1, 2), topMat = fab(L.cloth, 3, 2), armMat = fab(L.cloth, 1, 2);
    const legs = [-1, 1].map(sd => { const lg = new T.Group(); lg.position.set(sd * 0.13, 0.6, 0); inner.add(lg);
      add(new T.CylinderGeometry(0.12, 0.11, 0.54, 12), legMat, 0, -0.27, 0, lg);
      add(new T.BoxGeometry(0.19, 0.07, 0.28), M(0xece4da), 0, -0.57, 0.04, lg); return lg; });
    add(new T.CylinderGeometry(0.25, 0.31, 0.64, 20), topMat, 0, 0.9, 0, inner);
    const pip = M(0xf6f1ea);
    add(new T.BoxGeometry(0.035, 0.52, 0.02), pip, 0, 0.9, 0.285, inner);
    [1.06, 0.92, 0.78].forEach(y => add(new T.SphereGeometry(0.022, 8, 6), pip, 0.03, y, 0.295, inner));
    [-1, 1].forEach(sd => { const c = add(new T.BoxGeometry(0.13, 0.075, 0.035), topMat, sd * 0.09, 1.17, 0.235, inner); c.rotation.z = sd * 0.55; c.rotation.x = -0.35; });
    const arms = [-1, 1].map(sd => { const ag = new T.Group(); ag.position.set(sd * 0.33, 1.15, 0); ag.rotation.z = sd * 0.12; inner.add(ag);
      add(new T.CylinderGeometry(0.078, 0.074, 0.48, 10), armMat, 0, -0.24, 0, ag);
      add(new T.SphereGeometry(0.072, 10, 8), M(SKIN), 0, -0.52, 0, ag); return ag; });
    add(new T.CylinderGeometry(0.09, 0.1, 0.12, 10), M(SKIN), 0, 1.24, 0, inner);
    const head = new T.Group(); head.position.y = 1.56; inner.add(head);
    add(new T.SphereGeometry(0.36, 24, 18), M(SKIN), 0, 0, 0, head);
    [-1, 1].forEach(sd => { add(new T.SphereGeometry(0.045, 10, 8), M(0x18120f), sd * 0.12, -0.02, 0.33, head); });
    add(new T.BoxGeometry(0.08, 0.015, 0.01), M(0xa0525a), 0, -0.15, 0.345, head);
    if (kind === 'f') [-1, 1].forEach(sd => add(new T.CircleGeometry(0.05, 14), new T.MeshBasicMaterial({ color: 0xf4a3a8, transparent: true, opacity: 0.55 }), sd * 0.19, -0.1, 0.33, head).rotation.y = sd * 0.5);
    const hm = new T.MeshStandardMaterial({ color: L.hair, roughness: 0.55, metalness: 0.05, side: T.DoubleSide });
    add(new T.SphereGeometry(0.4, 32, 18, 0, Math.PI * 2, 0, Math.PI * 0.36), hm, 0, 0, 0, head);
    add(new T.LatheGeometry(lathe(L.hairProf), 40, Math.PI * L.open, Math.PI * (2 - 2 * L.open)), hm, 0, 0, 0, head);
    L.fringe.forEach(([a0, a1]) => {
      add(new T.SphereGeometry(0.405, 24, 10, Math.PI / 2 + a0, a1 - a0, Math.PI * 0.18, Math.PI * 0.25), hm, 0, 0, 0, head);
      if (kind === 'm') add(new T.SphereGeometry(0.405, 24, 10, Math.PI / 2 - a1, a1 - a0, Math.PI * 0.18, Math.PI * 0.25), hm, 0, 0, 0, head);
    });
    const glow = add(new T.CircleGeometry(0.7, 24), new T.MeshBasicMaterial({ color: L.ring, transparent: true, opacity: 0.22 }), 0, 0.03, 0, g);
    glow.rotation.x = -Math.PI / 2;
    const tag = document.createElement('div'); tag.className = 'tag'; labels.appendChild(tag);
    return { kind, g, inner, legs, arms, tag, pos: new T.Vector3(), tgt: new T.Vector3(), rot: 0, walk: 0, moving: false };
  }
  function swapKind(a, kind) { const b = avatar(kind); sc.remove(a.g); a.tag.remove(); b.pos.copy(a.pos); b.tgt.copy(a.tgt); b.rot = a.rot; b.rotT = a.rotT; b.id = a.id; return b; }
  let meA = avatar(o.kind || 'm'); meA.tag.classList.add('me');
  meA.pos.set((Math.random() - 0.5) * 4, 0, 11); meA.tgt.copy(meA.pos); meA.rot = Math.PI;
  const others = new Map();

  /* 입력 */
  const keys = {};
  const KM = { ArrowUp: 'u', KeyW: 'u', ArrowDown: 'd', KeyS: 'd', ArrowLeft: 'l', KeyA: 'l', ArrowRight: 'r', KeyD: 'r' };
  const typing = () => { const a = document.activeElement; return a && /INPUT|TEXTAREA|SELECT/.test(a.tagName); };
  addEventListener('keydown', e => { if (!on || typing() || !KM[e.code]) return; keys[KM[e.code]] = true; e.preventDefault(); });
  addEventListener('keyup', e => { if (KM[e.code]) keys[KM[e.code]] = false; });
  /* 터치 조이스틱 */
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
  const ray = new T.Raycaster(), mv = new T.Vector2(), ground = new T.Plane(new T.Vector3(0, 1, 0), 0);
  const ndc = e => { const b = cv.getBoundingClientRect(); mv.set(((e.clientX - b.left) / b.width) * 2 - 1, -((e.clientY - b.top) / b.height) * 2 + 1); ray.setFromCamera(mv, cam); };
  let down = null;
  cv.addEventListener('pointerdown', e => { down = [e.clientX, e.clientY]; });
  cv.addEventListener('pointerup', e => {
    if (!down || Math.hypot(e.clientX - down[0], e.clientY - down[1]) > 8) return; down = null;
    ndc(e);
    const hit = ray.intersectObjects([...pins, panel], false)[0];
    if (hit && (hit.object.userData.post || hit.object === panel)) { o.board(hit.object.userData.post || null); return; }
    const p = new T.Vector3(); if (ray.ray.intersectPlane(ground, p)) meA.tgt.copy(clamp(p));
  });
  cv.addEventListener('pointermove', e => { if (e.pointerType !== 'mouse') return; ndc(e); cv.style.cursor = ray.intersectObjects([...pins, panel], false).length ? 'pointer' : 'crosshair'; });

  /* 충돌 */
  const OB = [[10.5, -1.5, 0.7], [-9.5, 2.5, 1.2], [-11.2, 3.1, 1.0], [-7.8, 1.9, 1.0], [-14.5, -4, 1.2], [14.5, 12, 1.1], [-14.5, 13, 1.0]];
  function clamp(p) {
    p.x = Math.max(-16.6, Math.min(16.6, p.x)); p.z = Math.max(-3.4, Math.min(15.8, p.z)); p.y = 0;
    OB.forEach(([x, z, rr]) => { const dx = p.x - x, dz = p.z - z, d = Math.hypot(dx, dz); if (d < rr) { const f = d ? rr / d : 1; p.x = x + (d ? dx : rr) * f; p.z = z + (d ? dz : 0) * f; } });
    return p;
  }

  /* 실시간 동기화 */
  let lastSent = '', lastT = 0;
  function send(now) {
    if (!o.sendPos || now - lastT < 150) return;
    const s = [+meA.pos.x.toFixed(2), +meA.pos.z.toFixed(2), +meA.rot.toFixed(2)], k = s.join();
    if (k === lastSent) return; lastSent = k; lastT = now;
    o.sendPos(s, meA.kind);
  }
  function peers(list) {
    const seen = new Set();
    list.forEach(pe => {
      if (pe.isMe || pe.kind !== 'viewer') return;
      const p = pe.presence && pe.presence.p; if (!Array.isArray(p) || p.length < 3 || !p.every(Number.isFinite)) return;
      seen.add(pe.peer);
      let a = others.get(pe.peer);
      const kd = pe.presence.c === 'f' ? 'f' : 'm';
      if (!a) { a = avatar(kd); a.pos.set(p[0], 0, p[1]); a.tgt.copy(a.pos); others.set(pe.peer, a); }
      else if (a.kind !== kd) { a = swapKind(a, kd); others.set(pe.peer, a); }
      a.tgt.copy(clamp(new T.Vector3(p[0], 0, p[1]))); a.rotT = p[2]; a.id = pe.by || pe.presence.id;
    });
    others.forEach((a, k) => { if (!seen.has(k)) { sc.remove(a.g); a.tag.remove(); others.delete(k); } });
  }

  /* 종 */
  let ringT = -9;
  function ring() { ringT = performance.now() / 1000; }

  /* 루프 */
  let on = true, W = 0, H = 0, prev = performance.now(), nearB = '';
  const baseOff = new T.Vector3(0, 9, 13.5);
  const ro = new ResizeObserver(() => { W = el.clientWidth; H = el.clientHeight; r.setSize(W, H, false);
    const asp = W / Math.max(H, 1); cam.aspect = asp; cam.fov = asp < 0.9 ? 60 : 48; cam.updateProjectionMatrix();
    camOff.copy(baseOff).multiplyScalar(asp < 1 ? Math.min(1.45, 0.95 / asp) : 1); });
  ro.observe(el);
  const v3 = new T.Vector3(), camOff = new T.Vector3(0, 9, 13.5), camPos = new T.Vector3(0, 9, 24);
  function step(a, dt, isMe) {
    const d = v3.copy(a.tgt).sub(a.pos); d.y = 0; const dist = d.length();
    a.moving = dist > 0.05;
    if (a.moving) {
      const sp = Math.min(dist, (isMe ? 4.2 : 6) * dt * (isMe ? 1 : Math.max(1, dist)));
      a.pos.addScaledVector(d.normalize(), sp);
      if (isMe) a.rot = Math.atan2(d.x, d.z);
    }
    if (!isMe && a.rotT != null) a.rot += (((a.rotT - a.rot + Math.PI * 3) % (Math.PI * 2)) - Math.PI) * Math.min(1, dt * 8);
    a.walk += a.moving ? dt * 9 : 0;
    a.g.position.copy(a.pos); a.g.rotation.y = a.rot;
    a.inner.position.y = a.moving && !reduce ? Math.abs(Math.sin(a.walk)) * 0.06 : 0;
    const sw = a.moving && !reduce ? Math.sin(a.walk) * 0.55 : 0;
    a.legs[0].rotation.x = sw; a.legs[1].rotation.x = -sw; a.arms[0].rotation.x = -sw * 0.8; a.arms[1].rotation.x = sw * 0.8;
  }
  function placeTag(a, text) {
    v3.copy(a.pos); v3.y = 2.25; v3.project(cam);
    const vis = v3.z < 1 && Math.abs(v3.x) < 1.1 && Math.abs(v3.y) < 1.1;
    a.tag.style.display = vis ? '' : 'none';
    if (vis) { a.tag.style.left = ((v3.x + 1) / 2 * W) + 'px'; a.tag.style.top = ((1 - v3.y) / 2 * H) + 'px'; if (a.tag.textContent !== text) a.tag.textContent = text; }
  }
  function frame(now) {
    requestAnimationFrame(frame);
    const dt = Math.min(0.05, (now - prev) / 1000); prev = now;
    if (!on || !W) return;
    let kx = (keys.r ? 1 : 0) - (keys.l ? 1 : 0), kz = (keys.d ? 1 : 0) - (keys.u ? 1 : 0);
    if (jv && Math.hypot(jv.x, jv.z) > 0.18) { kx = jv.x; kz = jv.z; }
    if (kx || kz) { const l = Math.hypot(kx, kz); meA.tgt.copy(clamp(meA.pos.clone().add(new T.Vector3(kx / l, 0, kz / l).multiplyScalar(0.6)))); }
    step(meA, dt, true);
    others.forEach(a => step(a, dt, false));
    send(now);
    const nb = meA.pos.distanceTo(BELL) < 3 ? 'bell' : meA.pos.distanceTo(BOARD) < 5.2 ? 'board' : ''; if (nb !== nearB) { nearB = nb; o.near(nb); }
    const t = now / 1000;
    if (!reduce) lanG.children.forEach(g => { g.rotation.z = Math.sin(t * 0.9 + g.userData.ph) * 0.06; g.rotation.x = Math.cos(t * 0.7 + g.userData.ph) * 0.04; });
    const rt = t - ringT; bellG.rotation.x = rt < 3 && !reduce ? Math.sin(rt * 9) * 0.35 * Math.exp(-rt * 1.4) : 0;
    warm2.intensity = 0.25 + (rt < 3 ? Math.exp(-rt * 1.5) * 1.5 : 0);
    camPos.lerp(v3.copy(meA.pos).add(camOff), Math.min(1, dt * 3));
    cam.position.copy(camPos); cam.lookAt(meA.pos.x * 0.85, 2.2, meA.pos.z - 6);
    r.render(sc, cam);
    { const n = o.nm(o.getMe()); placeTag(meA, n === '나' ? '나' : n + ' (나)'); }
    others.forEach(a => placeTag(a, o.nm(a.id)));
  }
  requestAnimationFrame(frame);

  return {
    lan, peers, ring, board,
    setKind(k) { k = k === 'f' ? 'f' : 'm'; if (meA.kind === k) return; meA = swapKind(meA, k); meA.tag.classList.add('me'); lastSent = ''; },
    kind() { return meA.kind; },
    active(v) { on = v; prev = performance.now(); },
    net() { lastSent = ''; }
  };
};
