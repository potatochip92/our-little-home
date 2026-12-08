/* 거대 고양이 모형 — 회색 브리티시 숏헤어가 엎드린 자세.
   몸 전체를 하나의 매끈한 표면(SDF + surface nets)으로 만들고, 털은 여러 겹 껍질(shell fur)로 표현.
   window.buildGiantCat(T) → { group, tick(t) } */
(() => {
  /* ── SDF 도형 ── */
  const len3 = (x, y, z) => Math.sqrt(x * x + y * y + z * z);
  function ell(cx, cy, cz, rx, ry, rz, rotY = 0, rotX = 0) {
    const cY = Math.cos(rotY), sY = Math.sin(rotY), cX = Math.cos(rotX), sX = Math.sin(rotX);
    return (x, y, z) => { let px = x - cx, py = y - cy, pz = z - cz;
      if (rotY) { const tx = cY * px - sY * pz; pz = sY * px + cY * pz; px = tx; }
      if (rotX) { const ty = cX * py - sX * pz; pz = sX * py + cX * pz; py = ty; }
      const k0 = len3(px / rx, py / ry, pz / rz), k1 = len3(px / (rx * rx), py / (ry * ry), pz / (rz * rz)); return k1 < 1e-9 ? -Math.min(rx, ry, rz) : k0 * (k0 - 1) / k1; };
  }
  function cap(ax, ay, az, bx, by, bz, ra, rb) {
    const bax = bx - ax, bay = by - ay, baz = bz - az, bb = bax * bax + bay * bay + baz * baz;
    return (x, y, z) => { const pax = x - ax, pay = y - ay, paz = z - az; const h = Math.max(0, Math.min(1, (pax * bax + pay * bay + paz * baz) / bb));
      return len3(pax - bax * h, pay - bay * h, paz - baz * h) - (ra + (rb - ra) * h); };
  }
  const smin = (a, b, k) => { const h = Math.max(k - Math.abs(a - b), 0) / k; return Math.min(a, b) - h * h * k * 0.25; };

  /* 머리는 목을 축으로 살짝 돌림 */
  const HR = 0.32, HP = [0, 2.6, 2.6];
  const hr = (x, y, z) => { const dx = x - HP[0], dz = z - HP[2], c = Math.cos(HR), s = Math.sin(HR); return [HP[0] + c * dx + s * dz, y, HP[2] - s * dx + c * dz]; };
  const headPt = (x, y, z) => hr(x, y, z);  /* 머리 좌표(돌리기 전) → 월드 좌표 */
  const hrInv = (x, y, z) => { const dx = x - HP[0], dz = z - HP[2], c = Math.cos(-HR), s = Math.sin(-HR); return [HP[0] + c * dx + s * dz, y, HP[2] - s * dx + c * dz]; };

  const BODY = [
    [ell(0, 1.35, 0, 1.75, 1.28, 2.9), 0.5],
    [ell(0.35, 0.85, -0.2, 1.95, 0.85, 2.6), 0.6],
    [ell(0, 1.65, 2.0, 1.5, 1.35, 1.25), 0.6],
    [ell(0.7, 1.3, -2.2, 1.5, 1.22, 1.45), 0.6],
    [ell(1.6, 0.6, -1.5, 0.62, 0.52, 1.3, -0.15), 0.35],
    [ell(1.55, 0.3, -0.25, 0.56, 0.3, 0.72, -0.2), 0.25],
    [cap(0.72, 0.65, 2.3, 0.78, 0.36, 4.3, 0.46, 0.38), 0.4],
    [cap(-0.72, 0.65, 2.3, -0.78, 0.36, 4.3, 0.46, 0.38), 0.4],
    [ell(0.8, 0.3, 4.55, 0.54, 0.31, 0.62), 0.2],
    [ell(-0.8, 0.3, 4.55, 0.54, 0.31, 0.62), 0.2],
    [ell(0, 2.35, 2.55, 1.2, 1.05, 0.95), 0.5],
  ];
  const TOES = []; [0.8, -0.8].forEach(px => [-0.3, -0.1, 0.1, 0.3].forEach((dx, i) => TOES.push(ell(px + dx, 0.24, 5.02 - Math.abs(dx) * 0.35 + (i === 1 || i === 2 ? 0.04 : 0), 0.15, 0.17, 0.2))));
  const TAIL = [cap(-0.95, 0.55, -3.1, -1.75, 0.42, -2.6, 0.36, 0.33), cap(-1.75, 0.42, -2.6, -2.25, 0.36, -1.3, 0.33, 0.3), cap(-2.25, 0.36, -1.3, -2.15, 0.33, 0.1, 0.3, 0.28)];
  /* 머리(돌리기 전 기준 좌표로 정의하고, 조회 때 역회전) */
  const HEAD = [
    [ell(0, 3.15, 3.05, 1.42, 1.2, 1.12), 0],
    [ell(0.62, 2.82, 3.45, 0.86, 0.72, 0.8), 0.35],
    [ell(-0.62, 2.82, 3.45, 0.86, 0.72, 0.8), 0.35],
    [ell(0.2, 2.72, 4.0, 0.36, 0.28, 0.3), 0.18],
    [ell(-0.2, 2.72, 4.0, 0.36, 0.28, 0.3), 0.18],
    [ell(0, 2.55, 3.85, 0.32, 0.22, 0.28), 0.18],
    [ell(0, 3.0, 4.02, 0.22, 0.2, 0.18), 0.2],
  ];
  function sdf(x, y, z) {
    let d = 1e9; for (const [f, k] of BODY) d = k ? smin(d, f(x, y, z), k) : Math.min(d, f(x, y, z));
    let toes = 1e9; for (const f of TOES) toes = Math.min(toes, f(x, y, z)); d = smin(d, toes, 0.12);
    let tl = 1e9; for (const f of TAIL) tl = smin(tl, f(x, y, z), 0.15); d = smin(d, tl, 0.25);
    const [hx, hy, hz] = hrInv(x, y, z); let hd = 1e9; for (const [f, k] of HEAD) hd = k ? smin(hd, f(hx, hy, hz), k) : Math.min(hd, f(hx, hy, hz));
    return smin(d, hd, 0.45);
  }
  const grad = (x, y, z, e = 0.02) => { const gx = sdf(x + e, y, z) - sdf(x - e, y, z), gy = sdf(x, y + e, z) - sdf(x, y - e, z), gz = sdf(x, y, z + e) - sdf(x, y, z - e), l = Math.hypot(gx, gy, gz) || 1; return [gx / l, gy / l, gz / l]; };

  /* ── surface nets: SDF → 삼각형 메시 ── */
  function mesh(x0, y0, z0, x1, y1, z1, h) {
    const nx = Math.ceil((x1 - x0) / h) + 1, ny = Math.ceil((y1 - y0) / h) + 1, nz = Math.ceil((z1 - z0) / h) + 1;
    const V = new Float32Array(nx * ny * nz), id = (i, j, k) => (k * ny + j) * nx + i;
    for (let k = 0; k < nz; k++) for (let j = 0; j < ny; j++) for (let i = 0; i < nx; i++) V[id(i, j, k)] = sdf(x0 + i * h, y0 + j * h, z0 + k * h);
    const cellV = new Int32Array(nx * ny * nz).fill(-1), pos = [];
    const E = [[0, 1], [2, 3], [4, 5], [6, 7], [0, 2], [1, 3], [4, 6], [5, 7], [0, 4], [1, 5], [2, 6], [3, 7]];
    const C = [[0, 0, 0], [1, 0, 0], [0, 1, 0], [1, 1, 0], [0, 0, 1], [1, 0, 1], [0, 1, 1], [1, 1, 1]];
    for (let k = 0; k < nz - 1; k++) for (let j = 0; j < ny - 1; j++) for (let i = 0; i < nx - 1; i++) {
      const v = C.map(([a, b, c]) => V[id(i + a, j + b, k + c)]); let neg = 0; v.forEach(q => { if (q < 0) neg++; }); if (!neg || neg === 8) continue;
      let sx = 0, sy = 0, sz = 0, n = 0;
      for (const [a, b] of E) { if ((v[a] < 0) === (v[b] < 0)) continue; const t = v[a] / (v[a] - v[b]); sx += C[a][0] + (C[b][0] - C[a][0]) * t; sy += C[a][1] + (C[b][1] - C[a][1]) * t; sz += C[a][2] + (C[b][2] - C[a][2]) * t; n++; }
      cellV[id(i, j, k)] = pos.length / 3; pos.push(x0 + (i + sx / n) * h, y0 + (j + sy / n) * h, z0 + (k + sz / n) * h);
    }
    const idx = [];
    const quad = (a, b, c, d, flip) => { if (a < 0 || b < 0 || c < 0 || d < 0) return; if (flip) idx.push(a, c, b, a, d, c); else idx.push(a, b, c, a, c, d); };
    for (let k = 1; k < nz - 1; k++) for (let j = 1; j < ny - 1; j++) for (let i = 1; i < nx - 1; i++) {
      const s0 = V[id(i, j, k)] < 0;
      if (s0 !== (V[id(i + 1, j, k)] < 0)) quad(cellV[id(i, j - 1, k - 1)], cellV[id(i, j, k - 1)], cellV[id(i, j, k)], cellV[id(i, j - 1, k)], s0);
      if (s0 !== (V[id(i, j + 1, k)] < 0)) quad(cellV[id(i - 1, j, k - 1)], cellV[id(i - 1, j, k)], cellV[id(i, j, k)], cellV[id(i, j, k - 1)], s0);
      if (s0 !== (V[id(i, j, k + 1)] < 0)) quad(cellV[id(i - 1, j - 1, k)], cellV[id(i, j - 1, k)], cellV[id(i, j, k)], cellV[id(i - 1, j, k)], s0);
    }
    /* 면 방향을 SDF 기울기와 맞춤 */
    for (let t = 0; t < idx.length; t += 3) { const a = idx[t] * 3, b = idx[t + 1] * 3, c = idx[t + 2] * 3;
      const ux = pos[b] - pos[a], uy = pos[b + 1] - pos[a + 1], uz = pos[b + 2] - pos[a + 2], vx = pos[c] - pos[a], vy = pos[c + 1] - pos[a + 1], vz = pos[c + 2] - pos[a + 2];
      const fx = uy * vz - uz * vy, fy = uz * vx - ux * vz, fz = ux * vy - uy * vx; const g = grad((pos[a] + pos[b] + pos[c]) / 3, (pos[a + 1] + pos[b + 1] + pos[c + 1]) / 3, (pos[a + 2] + pos[b + 2] + pos[c + 2]) / 3);
      if (fx * g[0] + fy * g[1] + fz * g[2] < 0) { const s = idx[t + 1]; idx[t + 1] = idx[t + 2]; idx[t + 2] = s; } }
    return { pos, idx };
  }

  /* 표면 위의 점 찾기: from 에서 dir 방향으로 들어가며 표면을 찾음 */
  function onSurf(from, dir) { let x = from[0], y = from[1], z = from[2]; for (let i = 0; i < 200; i++) { const d = sdf(x, y, z); if (Math.abs(d) < 0.002) break; const s = Math.max(0.002, Math.abs(d)) * Math.sign(d) * 0.9; x += dir[0] * s; y += dir[1] * s; z += dir[2] * s; } return [x, y, z]; }

  function canvasTex(T, w, h, draw) { const c = document.createElement('canvas'); c.width = w; c.height = h; draw(c.getContext('2d'), w, h); const t = new T.CanvasTexture(c); return t; }

  window.buildGiantCat = function (T) {
    const group = new T.Group();
    const { pos, idx } = mesh(-3.0, -0.05, -4.4, 3.0, 4.6, 5.6, 0.1);
    const N = pos.length / 3, nor = new Float32Array(N * 3), col = new Float32Array(N * 3), uv = new Float32Array(N * 2);
    const base = [0.55, 0.56, 0.6], light = [0.78, 0.79, 0.82], dark = [0.42, 0.43, 0.47];
    for (let v = 0; v < N; v++) { const x = pos[v * 3], y = pos[v * 3 + 1], z = pos[v * 3 + 2]; const g = grad(x, y, z); nor.set(g, v * 3);
      let c = base.slice();
      /* 배·가슴·발·입 주변은 밝게, 등은 살짝 진하게 + 희미한 줄무늬 */
      const [hx, hy, hz] = hrInv(x, y, z);
      let lt = 0; if (z > 4.1 && y < 0.7) lt = 0.75; if (y < 0.35) lt = Math.max(lt, 0.5); if (hz > 3.75 && hy < 2.95 && hy > 2.3 && Math.abs(hx) < 0.7) lt = Math.max(lt, 0.85); if (z > 2.6 && z < 3.6 && y < 1.9 && Math.abs(x) < 0.9) lt = Math.max(lt, 0.4);
      let dk = 0; if (y > 2.0 && hz < 3.4) dk = 0.35 * Math.max(0, Math.sin(z * 2.6 + Math.sin(x * 1.3) * 0.8)) * Math.min(1, (y - 2.0) / 0.6);
      if (hy > 3.6 && hz > 2.6) dk = Math.max(dk, 0.3 * Math.max(0, Math.sin(hx * 7)));   /* 이마 M 무늬 느낌 */
      if (x < -1.6 && z < 0.4 && y < 0.8) dk = Math.max(dk, 0.35 * Math.max(0, Math.sin(z * 4.5)));  /* 꼬리 줄무늬 */
      for (let q = 0; q < 3; q++) c[q] = c[q] + (light[q] - c[q]) * lt + (dark[q] - c[q]) * dk;
      const n = (Math.sin(x * 12.9 + y * 7.3) * Math.sin(z * 9.1 - x * 3.7)) * 0.03; col.set([c[0] + n, c[1] + n, c[2] + n], v * 3);
      uv[v * 2] = x * 0.55 + z * 0.37; uv[v * 2 + 1] = y * 0.55 + z * 0.21; }
    const geo = new T.BufferGeometry(); geo.setAttribute('position', new T.Float32BufferAttribute(pos, 3)); geo.setAttribute('normal', new T.BufferAttribute(nor, 3)); geo.setAttribute('color', new T.BufferAttribute(col, 3)); geo.setAttribute('uv', new T.BufferAttribute(uv, 2)); geo.setIndex(idx);
    /* 털결 텍스처: 가는 털가닥 무늬 */
    const strand = canvasTex(T, 256, 256, (g, w, h) => { g.fillStyle = '#d8d8d8'; g.fillRect(0, 0, w, h); for (let i = 0; i < 5000; i++) { const x = Math.random() * w, y = Math.random() * h, l = 2 + Math.random() * 5, b = 160 + Math.random() * 95; g.strokeStyle = `rgb(${b},${b},${b})`; g.lineWidth = 0.8; g.beginPath(); g.moveTo(x, y); g.lineTo(x + l * 0.35, y + l); g.stroke(); } });
    strand.wrapS = strand.wrapT = T.RepeatWrapping; strand.repeat.set(6, 6);
    const skin = new T.MeshStandardMaterial({ vertexColors: true, map: strand, roughness: 0.95 });
    group.add(new T.Mesh(geo, skin));
    /* 껍질 털: 노이즈 점 무늬를 알파로 쓰고 겹마다 조금씩 바깥으로 */
    const furA = canvasTex(T, 256, 256, (g, w, h) => { g.fillStyle = '#000'; g.fillRect(0, 0, w, h); for (let i = 0; i < 9000; i++) { const b = Math.floor(80 + Math.random() * 175); g.fillStyle = `rgb(${b},${b},${b})`; g.fillRect(Math.random() * w, Math.random() * h, 1.4, 1.4); } });
    furA.wrapS = furA.wrapT = T.RepeatWrapping; furA.repeat.set(14, 14);
    const SHELLS = 6, FL = 0.075;
    for (let s = 1; s <= SHELLS; s++) { const f = s / SHELLS, p2 = new Float32Array(pos.length); for (let v = 0; v < N * 3; v++) p2[v] = pos[v] + nor[v] * FL * f;
      const g2 = new T.BufferGeometry(); g2.setAttribute('position', new T.BufferAttribute(p2, 3)); g2.setAttribute('normal', geo.attributes.normal); g2.setAttribute('color', geo.attributes.color); g2.setAttribute('uv', geo.attributes.uv); g2.setIndex(idx);
      const m = new T.MeshStandardMaterial({ vertexColors: true, alphaMap: furA, alphaTest: 0.25 + 0.6 * f, roughness: 1, color: new T.Color().setScalar(0.92 + 0.12 * f) });
      const sh = new T.Mesh(g2, m); sh.renderOrder = 1; group.add(sh); }

    /* ── 얼굴 ── */
    const H = (x, y, z) => headPt(x, y, z), toW = p => new T.Vector3(...p);
    const along = (hx, hy, hz) => { const c = H(0, 3.0, 3.0), p = H(hx, hy, hz); const d = [c[0] - p[0], c[1] - p[1], c[2] - p[2]], l = Math.hypot(...d); return onSurf(p, d.map(q => q / l)); };
    /* 눈: 홍채 텍스처 + 반짝이는 각막 */
    const iris = canvasTex(T, 256, 256, (g, w, h) => { const cx = 128, cy = 128; const gr = g.createRadialGradient(cx, cy, 20, cx, cy, 128); gr.addColorStop(0, '#9ad0e8'); gr.addColorStop(0.45, '#3f8fc0'); gr.addColorStop(0.85, '#245f8a'); gr.addColorStop(1, '#16344a'); g.fillStyle = gr; g.fillRect(0, 0, w, h);
      for (let i = 0; i < 160; i++) { const a = Math.random() * 7, r0 = 40 + Math.random() * 20, r1 = 90 + Math.random() * 36; g.strokeStyle = `rgba(${200 + Math.random() * 55},${230},${255},${0.12 + Math.random() * 0.15})`; g.lineWidth = 1.5; g.beginPath(); g.moveTo(cx + Math.cos(a) * r0, cy + Math.sin(a) * r0); g.lineTo(cx + Math.cos(a) * r1, cy + Math.sin(a) * r1); g.stroke(); }
      g.fillStyle = '#0a0c10'; g.beginPath(); g.ellipse(cx, cy, 46, 52, 0, 0, 7); g.fill(); g.strokeStyle = 'rgba(10,20,30,.8)'; g.lineWidth = 10; g.beginPath(); g.arc(cx, cy, 122, 0, 7); g.stroke(); });
    const eyes = [];
    [-1, 1].forEach(sd => {
      const p = along(sd * 0.5, 3.22, 4.0), n = grad(...p), eg = new T.Group(); eg.position.set(p[0] + n[0] * 0.015, p[1] + n[1] * 0.015, p[2] + n[2] * 0.015); eg.lookAt(p[0] + n[0] + (sd * 0.15), p[1] + n[1] * 0.6 + 0.1, p[2] + n[2] + 0.6); group.add(eg);
      const socket = new T.Mesh(new T.CircleGeometry(0.34, 40), new T.MeshBasicMaterial({ color: 0x1c1c22 })); socket.position.z = 0.0; eg.add(socket);
      const irisM = new T.Mesh(new T.CircleGeometry(0.32, 48), new T.MeshStandardMaterial({ map: iris, roughness: 0.4 })); irisM.position.z = 0.012; eg.add(irisM);
      const cor = new T.Mesh(new T.SphereGeometry(0.33, 32, 16, 0, Math.PI * 2, 0, Math.PI * 0.5), new T.MeshStandardMaterial({ color: 0xffffff, transparent: true, opacity: 0.16, roughness: 0.03, metalness: 0.3, depthWrite: false })); cor.rotation.x = Math.PI / 2; cor.scale.set(1, 1, 0.35); eg.add(cor);
      [[0.11, 0.12, 0.12, 0.065], [-0.09, -0.1, 0.11, 0.032]].forEach(([x, y, z, r]) => { const hl = new T.Mesh(new T.SphereGeometry(r, 10, 8), new T.MeshBasicMaterial({ color: 0xffffff })); hl.position.set(x * sd, y, z); hl.scale.z = 0.4; eg.add(hl); });
      const rim = new T.Mesh(new T.TorusGeometry(0.335, 0.018, 8, 40), new T.MeshStandardMaterial({ color: 0x2a2a30, roughness: 0.6 })); rim.position.z = 0.02; eg.add(rim);
      const lid = new T.Mesh(new T.CircleGeometry(0.39, 32), new T.MeshStandardMaterial({ color: 0x8a8c94, roughness: 1, map: strand })); lid.position.z = 0.13; lid.visible = false; eg.add(lid);
      eyes.push({ eg, lid });
    });
    /* 코: 삼각 코 + 콧구멍 */
    { const p = along(0, 2.98, 4.2), n = grad(...p), ng = new T.Group(); ng.position.set(...p); ng.lookAt(p[0] + n[0], p[1] + n[1], p[2] + n[2]); group.add(ng);
      const sh = new T.Shape(); sh.moveTo(-0.17, 0.09); sh.quadraticCurveTo(0, 0.15, 0.17, 0.09); sh.quadraticCurveTo(0.12, -0.05, 0, -0.12); sh.quadraticCurveTo(-0.12, -0.05, -0.17, 0.09);
      const nose = new T.Mesh(new T.ExtrudeGeometry(sh, { depth: 0.06, bevelEnabled: true, bevelThickness: 0.03, bevelSize: 0.025, bevelSegments: 3 }), new T.MeshStandardMaterial({ color: 0x6e5a5e, roughness: 0.45 })); nose.position.z = -0.02; ng.add(nose);
      [-1, 1].forEach(sd => { const nh = new T.Mesh(new T.SphereGeometry(0.03, 8, 6), new T.MeshBasicMaterial({ color: 0x241a1c })); nh.position.set(sd * 0.06, 0.0, 0.08); nh.scale.set(1.4, 0.8, 0.5); ng.add(nh); }); }
    /* 입: 코 아래 ㅅ자 선 */
    { const pts = []; const mk = (hx, hy) => toW(along(hx, hy, 4.2)).add(new T.Vector3(0, 0, 0.012));
      const mouth = (arr) => group.add(new T.Mesh(new T.TubeGeometry(new T.CatmullRomCurve3(arr.map(([x, y]) => mk(x, y))), 16, 0.016, 5), new T.MeshBasicMaterial({ color: 0x3a3036 })));
      mouth([[0, 2.86], [0, 2.74]]); mouth([[0, 2.74], [-0.09, 2.68], [-0.2, 2.7], [-0.28, 2.76]]); mouth([[0, 2.74], [0.09, 2.68], [0.2, 2.7], [0.28, 2.76]]); }
    /* 수염 자리 점 + 긴 수염 */
    { const WM = new T.MeshStandardMaterial({ color: 0xf6f6f2, roughness: 0.4 }), DM = new T.MeshBasicMaterial({ color: 0x55565c });
      [-1, 1].forEach(sd => { [[0.18, 2.83], [0.28, 2.8], [0.23, 2.72], [0.33, 2.7]].forEach(([x, y]) => { const p = along(sd * x, y, 4.2); const d = new T.Mesh(new T.SphereGeometry(0.018, 6, 4), DM); d.position.set(...p); group.add(d); });
        for (let i = 0; i < 6; i++) { const a = along(sd * (0.24 + (i % 3) * 0.06), 2.82 - Math.floor(i / 3) * 0.09, 4.2), dir = H(sd * 2.4, 2.95 - i * 0.12, 4.6), base0 = H(0, 2.8, 4.0);
          const out = [dir[0] - base0[0], dir[1] - base0[1], dir[2] - base0[2]];
          const p0 = toW(a), p1 = p0.clone().add(new T.Vector3(out[0] * 0.35, out[1] * 0.35 + 0.05, out[2] * 0.35)), p2 = p0.clone().add(new T.Vector3(out[0] * 0.75, out[1] * 0.75 - 0.08 - i * 0.02, out[2] * 0.75));
          group.add(new T.Mesh(new T.TubeGeometry(new T.QuadraticBezierCurve3(p0, p1, p2), 12, 0.011, 4), WM)); }
        /* 눈썹 수염 */
        for (let i = 0; i < 2; i++) { const a = toW(along(sd * (0.4 + i * 0.12), 3.62, 3.9)); group.add(new T.Mesh(new T.TubeGeometry(new T.QuadraticBezierCurve3(a, a.clone().add(new T.Vector3(sd * 0.25, 0.35, 0.2)), a.clone().add(new T.Vector3(sd * 0.55, 0.45, 0.05))), 8, 0.009, 4), WM)); } }); }
    /* 귀: 두께 있는 삼각 귀 + 분홍 안쪽 + 귀털 */
    { const EM = new T.MeshStandardMaterial({ color: 0x8c8e96, roughness: 1, map: strand }), IM = new T.MeshStandardMaterial({ color: 0xc9a2a6, roughness: 0.9 }), TM = new T.MeshStandardMaterial({ color: 0xe8e8ec, roughness: 1 });
      [-1, 1].forEach(sd => { const p = along(sd * 0.78, 4.05, 2.95), eg = new T.Group(); eg.position.set(...p); eg.rotation.set(-0.2, HR + sd * 0.25, sd * -0.42); group.add(eg);
        const sh = new T.Shape(); sh.moveTo(-0.5, 0); sh.quadraticCurveTo(-0.3, 0.55, -0.02, 0.85); sh.quadraticCurveTo(0.25, 0.5, 0.5, 0); sh.lineTo(-0.5, 0);
        const outer = new T.Mesh(new T.ExtrudeGeometry(sh, { depth: 0.12, bevelEnabled: true, bevelThickness: 0.06, bevelSize: 0.06, bevelSegments: 3 }), EM); outer.position.z = -0.1; eg.add(outer);
        const s2 = new T.Shape(); s2.moveTo(-0.33, 0.05); s2.quadraticCurveTo(-0.2, 0.45, -0.02, 0.66); s2.quadraticCurveTo(0.17, 0.4, 0.33, 0.05); s2.lineTo(-0.33, 0.05);
        const inner = new T.Mesh(new T.ShapeGeometry(s2), IM); inner.position.z = 0.09; eg.add(inner);
        for (let i = 0; i < 7; i++) { const t2 = new T.Mesh(new T.ConeGeometry(0.025, 0.32, 4), TM); t2.position.set(-0.15 + i * 0.05, 0.14 + Math.random() * 0.1, 0.12); t2.rotation.z = (i - 3) * 0.12; eg.add(t2); } }); }
    /* 목걸이(가죽) + 금색 이름표 */
    { const pts = []; const cA = [0, 1.75, 2.05], cB = H(0, 3.0, 3.0); const ax = new T.Vector3(cB[0] - cA[0], cB[1] - cA[1], cB[2] - cA[2]).normalize();
      const ctr = new T.Vector3(cA[0], cA[1], cA[2]).addScaledVector(ax, 0.95), u = new T.Vector3(1, 0, 0).cross(ax).normalize(), w = new T.Vector3().crossVectors(ax, u).normalize();
      for (let i = 0; i < 48; i++) { const a = i / 48 * Math.PI * 2, d = u.clone().multiplyScalar(Math.cos(a)).addScaledVector(w, Math.sin(a)); const far = ctr.clone().addScaledVector(d, 3);
        const p = onSurf([far.x, far.y, far.z], [-d.x, -d.y, -d.z]); const pv = new T.Vector3(p[0], p[1], p[2]); if (pv.y < 0.3) continue; pts.push(pv.addScaledVector(d, 0.06)); }
      const LM = new T.MeshStandardMaterial({ color: 0x4a3024, roughness: 0.55 });
      group.add(new T.Mesh(new T.TubeGeometry(new T.CatmullRomCurve3(pts, true), 140, 0.08, 8, true), LM));
      const low = pts.reduce((a, b) => (b.z > a.z ? b : a), pts[0]);
      const ring = new T.Mesh(new T.TorusGeometry(0.09, 0.022, 8, 18), new T.MeshStandardMaterial({ color: 0xd8b04a, metalness: 0.8, roughness: 0.25 })); ring.position.copy(low).add(new T.Vector3(0, -0.06, 0.08)); group.add(ring);
      const tagTex = canvasTex(T, 256, 256, (g, w, h) => { const gr = g.createRadialGradient(100, 90, 10, 128, 128, 128); gr.addColorStop(0, '#fff4c0'); gr.addColorStop(0.6, '#e0b84a'); gr.addColorStop(1, '#a87e1e'); g.fillStyle = gr; g.beginPath(); g.arc(128, 128, 126, 0, 7); g.fill();
        g.strokeStyle = '#8a6a14'; g.lineWidth = 6; g.beginPath(); g.arc(128, 128, 104, 0, 7); g.stroke(); g.fillStyle = '#7a5a10'; g.font = 'bold 34px "Gowun Dodum", sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('우리 집', 128, 104); g.font = 'bold 60px sans-serif'; g.fillText('♥', 128, 162); });
      tagTex.center.set(0.5, 0.5); tagTex.rotation = Math.PI / 2;
      const tag = new T.Mesh(new T.CylinderGeometry(0.36, 0.36, 0.05, 40), [new T.MeshStandardMaterial({ color: 0xc9982a, metalness: 0.85, roughness: 0.25 }), new T.MeshStandardMaterial({ map: tagTex, metalness: 0.55, roughness: 0.3 }), new T.MeshStandardMaterial({ color: 0xc9982a, metalness: 0.85, roughness: 0.25 })]);
      tag.position.copy(ring.position).add(new T.Vector3(0, -0.42, 0.06)); tag.rotation.set(Math.PI / 2 - 0.12, 0, 0); tag.rotation.order = 'YXZ'; tag.rotation.y = HR * 0.6; group.add(tag); }
    { const L = new T.PointLight(0xffe2b8, 0.55, 9, 1.6); L.position.set(0, 4.2, 6.2); group.add(L); }
    return { group, tick(t) { const b = (t % 5.3) < 0.16; eyes.forEach(e => { e.lid.visible = b; }); } };
  };
})();
