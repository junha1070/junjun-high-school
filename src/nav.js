// ───────────────────────── 이동 가능 영역 · 충돌 · 길찾기 ─────────────────────────
// 구역(마을·캠퍼스·건물 층)마다 하나씩 만든다
function makeNav({ x0: X0, x1: X1, z0: Z0, z1: Z1, S = .1, walk: walkZone, ground: groundY, cols: COL, start: ST, edge = true, keep = false }) {
  const NX = Math.round((X1 - X0) / S) + 1, NZ = Math.round((Z1 - Z0) / S) + 1; let D;
  function edt(mask, want) { // 정확한 유클리드 거리 변환
    const INF = 1e8, g = new Float32Array(NX * NZ), n = Math.max(NX, NZ), f = new Float32Array(n), v = new Int32Array(n), zz = new Float32Array(n + 1);
    for (let i = 0; i < g.length; i++) g[i] = mask[i] === want ? 0 : INF;
    const pass = (len, off, st) => { for (let q = 0; q < len; q++) f[q] = g[off + q * st]; let k = 0; v[0] = 0; zz[0] = -INF; zz[1] = INF; for (let q = 1; q < len; q++) { let s; do { s = ((f[q] + q * q) - (f[v[k]] + v[k] * v[k])) / (2 * q - 2 * v[k]); } while (s <= zz[k] && --k > -1); k++; v[k] = q; zz[k] = s; zz[k + 1] = INF; } k = 0; for (let q = 0; q < len; q++) { while (zz[k + 1] < q) k++; g[off + q * st] = (q - v[k]) ** 2 + f[v[k]]; } };
    for (let i = 0; i < NX; i++) pass(NZ, i, NX); for (let j = 0; j < NZ; j++) pass(NX, j * NX, 1); return g;
  }
  let D0 = null; // keep: 땅만 잰 값을 남겨 두어, 울타리 같은 것만 바뀌었을 때 빨리 다시 만든다
  function bake() {
    if (D0) D = D0.slice(); else base(); for (const c of COL) block(c); buildGraph(); }
  function base() {
    const m = new Uint8Array(NX * NZ); for (let j = 0; j < NZ; j++) for (let i = 0; i < NX; i++) m[j * NX + i] = walkZone(X0 + i * S, Z0 + j * S) ? 1 : 0;
    const a = edt(m, 0), b = edt(m, 1); D = new Float32Array(NX * NZ); for (let i = 0; i < D.length; i++) D[i] = (m[i] ? Math.sqrt(a[i]) - .5 : -(Math.sqrt(b[i]) - .5)) * S;
    const t = new Float32Array(D.length); for (let k = 0; k < 2; k++) { for (let j = 0; j < NZ; j++) for (let i = 0; i < NX; i++) { const l = Math.max(0, i - 1), r = Math.min(NX - 1, i + 1); t[j * NX + i] = (D[j * NX + l] + 2 * D[j * NX + i] + D[j * NX + r]) / 4; } for (let j = 0; j < NZ; j++) for (let i = 0; i < NX; i++) { const u = Math.max(0, j - 1), d = Math.min(NZ - 1, j + 1); D[j * NX + i] = (t[u * NX + i] + 2 * t[j * NX + i] + t[d * NX + i]) / 4; } }
    if (keep) D0 = D.slice(); }
  function block(c) { const R = 2 + (c.k === 0 ? c.r : c.k === 1 ? Math.hypot(c.hx, c.hz) : c.r), ax = c.k === 2 ? Math.min(c.x1, c.x2) : c.x, bx = c.k === 2 ? Math.max(c.x1, c.x2) : c.x, az = c.k === 2 ? Math.min(c.z1, c.z2) : c.z, bz = c.k === 2 ? Math.max(c.z1, c.z2) : c.z; for (let j = Math.max(0, Math.floor((az - R - Z0) / S)); j <= Math.min(NZ - 1, (bz + R - Z0) / S); j++) for (let i = Math.max(0, Math.floor((ax - R - X0) / S)); i <= Math.min(NX - 1, (bx + R - X0) / S); i++) { const d = colDist(c, X0 + i * S, Z0 + j * S), k = j * NX + i; if (d < D[k]) D[k] = d; } }
  function sdf(x, z) { const u = clamp((x - X0) / S, 0, NX - 1.001), v = clamp((z - Z0) / S, 0, NZ - 1.001), i = u | 0, j = v | 0, a = u - i, b = v - j, k = j * NX + i; return (D[k] * (1 - a) + D[k + 1] * a) * (1 - b) + (D[k + NX] * (1 - a) + D[k + NX + 1] * a) * b; }
  function grad(x, z) { const e = .08, gx = sdf(x + e, z) - sdf(x - e, z), gz = sdf(x, z + e) - sdf(x, z - e), l = Math.hypot(gx, gz); return l < 1e-6 ? [0, 0] : [gx / l, gz / l]; }
  // 이동: 작은 걸음으로 나눠 벽에서 밀어내므로 미끄러지듯 비껴가고, 통과는 불가능
  function move(o, dx, dz, r) {
    const L = Math.hypot(dx, dz), n = Math.max(1, Math.ceil(L / .08));
    for (let s = 0; s < n; s++) { const ox = o.x, oz = o.z; let x = ox + dx / n, z = oz + dz / n; for (let k = 0; k < 5; k++) { const d = sdf(x, z); if (d >= r) break; const g = grad(x, z), q = Math.min(r - d, .1); x += g[0] * q; z += g[1] * q; } if (sdf(x, z) >= r - .025 || sdf(x, z) > sdf(ox, oz)) { if (Math.abs(groundY(x, z) - groundY(ox, oz)) < .45) { o.x = x; o.z = z; } } }
  }
  function los(ax, az, bx, bz, r) { const L = Math.hypot(bx - ax, bz - az), n = Math.ceil(L / .12); for (let i = 1; i <= n; i++) { const t = i / n; if (sdf(lerp(ax, bx, t), lerp(az, bz, t)) < r) return false; } return true; }
  // 격자 길찾기
  const G = .3, GX = Math.floor((X1 - X0) / G) + 1, GZ = Math.floor((Z1 - Z0) / G) + 1, R = .4; let ok, reach, cost;
  const px = k => X0 + (k % GX) * G, pz = k => Z0 + ((k / GX) | 0) * G;
  function buildGraph() {
    ok = new Uint8Array(GX * GZ); cost = new Float32Array(GX * GZ); for (let k = 0; k < ok.length; k++) { const d = sdf(px(k), pz(k)); ok[k] = d >= R ? 1 : 0; cost[k] = 1 + 1.6 * sstep(1, .4, d); }
    const start = nearest(ST[0], ST[1]), seen = new Uint8Array(ok.length), q = [start]; seen[start] = 1; for (let h = 0; h < q.length; h++) for (const n of nb(q[h])) if (!seen[n]) { seen[n] = 1; q.push(n); } reach = q; for (let k = 0; k < ok.length; k++) ok[k] = seen[k];
  }
  function nb(k) { const i = k % GX, j = (k / GX) | 0, o = []; for (let b = -1; b <= 1; b++) for (let a = -1; a <= 1; a++) if ((a || b) && i + a >= 0 && i + a < GX && j + b >= 0 && j + b < GZ) { const n = k + a + b * GX; if (ok[n] && (!a || !b || (ok[k + a] && ok[k + b * GX])) && Math.abs(groundY(px(n), pz(n)) - groundY(px(k), pz(k))) < .5) o.push(n); } return o; }
  function nearest(x, z) { const ci = Math.round((x - X0) / G), cj = Math.round((z - Z0) / G); let best = -1, bd = 1e9; for (let r = 0; r < 12; r++) { for (let j = cj - r; j <= cj + r; j++) for (let i = ci - r; i <= ci + r; i++) { if (Math.max(Math.abs(i - ci), Math.abs(j - cj)) !== r || i < 0 || j < 0 || i >= GX || j >= GZ) continue; const k = j * GX + i; if (!ok[k]) continue; const d = Math.hypot(px(k) - x, pz(k) - z); if (d < bd) { bd = d; best = k; } } if (best >= 0 && r > 1) break; } return best; }
  function path(ax, az, bx, bz) {
    const s = nearest(ax, az), t = nearest(bx, bz); if (s < 0 || t < 0) return null; const g = new Float32Array(ok.length).fill(1e9), from = new Int32Array(ok.length).fill(-1), done = new Uint8Array(ok.length), hk = [s], hf = [0]; g[s] = 0;
    const up = i => { while (i) { const p = (i - 1) >> 1; if (hf[p] <= hf[i]) break; [hf[p], hf[i]] = [hf[i], hf[p]];[hk[p], hk[i]] = [hk[i], hk[p]]; i = p; } }, pop = () => { const k = hk[0], a = hk.pop(), f = hf.pop(); if (hk.length) { hk[0] = a; hf[0] = f; let i = 0; for (; ;) { let c = i * 2 + 1; if (c >= hk.length) break; if (c + 1 < hk.length && hf[c + 1] < hf[c]) c++; if (hf[i] <= hf[c]) break; [hf[c], hf[i]] = [hf[i], hf[c]];[hk[c], hk[i]] = [hk[i], hk[c]]; i = c; } } return k; };
    while (hk.length) { const k = pop(); if (k === t) break; if (done[k]) continue; done[k] = 1; for (const n of nb(k)) { const c = g[k] + Math.hypot(px(n) - px(k), pz(n) - pz(k)) * (cost[k] + cost[n]) / 2; if (c < g[n]) { g[n] = c; from[n] = k; hk.push(n); hf.push(c + Math.hypot(px(n) - px(t), pz(n) - pz(t))); up(hk.length - 1); } } }
    if (s !== t && from[t] < 0) return null; const o = []; for (let k = t; k >= 0; k = from[k]) o.push([px(k), pz(k)]); return o.reverse();
  }
  const randomSpot = () => { const k = reach[Math.floor(Math.random() * reach.length)]; return [px(k), pz(k)]; };
  bake(); return { bake, sdf, grad, move, los, path, randomSpot, isReach: (x, z) => { const k = nearest(x, z); return k >= 0 && Math.hypot(px(k) - x, pz(k) - z) < .5; }, get reach() { return reach.map(k => [px(k), pz(k)]); } };
}
// 마을에서 걸을 수 있는 곳
function townWalk(x, z) { // 지형만 본 이동 가능 여부(소품 충돌은 별도)
  const st = STAIR, b = BSTEP, p = PIER;
  if (x < X0 + .3 || x > X1 - .3 || z < Z0 + .3) return false;
  if (x > st.x0 - .9 && x < st.x1 + .9 && z > st.z0 + .1 && z < st.z1 - .1) return true;
  if (x > b.x0 + .1 && x < b.x1 - .1 && z > b.z0 - 1 && z < b.z1 + .6) return true;
  if (x > p.x0 + .1 && x < p.x1 - .1 && z > wallZ(x) - 1 && z < p.z1 - .1) return true;
  if (inPoly(PLATEAU, x, z)) return sdPoly(PLATEAU, x, z) < -.3;
  const wz = wallZ(x);
  if (z > wz + .3) return shoreZ(x) - z > .55; // 물가 직전까지
  if (z > wz - .3) return false;
  if (x > st.x0 - .1 && x < st.x1 + .4 && z > st.z0 - .5 && z < st.z1 + .1) return false;
  return sdPoly(PLATEAU, x, z) > .5;
}
