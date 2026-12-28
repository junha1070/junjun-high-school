// ───────────────────────── 점토 조각기: 부피(SDF)를 합쳐 매끈한 메시로 ─────────────────────────
const smin = (a, b, k) => { const h = Math.max(k - Math.abs(a - b), 0) / k; return Math.min(a, b) - h * h * k * .25; };
const smax = (a, b, k) => -smin(-a, -b, k);
function sdEll(x, y, z, c, r) { const a = (x - c[0]) / r[0], b = (y - c[1]) / r[1], d = (z - c[2]) / r[2], k0 = Math.sqrt(a * a + b * b + d * d); if (k0 < 1e-4) return -Math.min(r[0], r[1], r[2]); const e = a / r[0], f = b / r[1], g = d / r[2]; return k0 * (k0 - 1) / Math.sqrt(e * e + f * f + g * g); }
function sdCone(x, y, z, a, b, ra, rb) { const ux = b[0] - a[0], uy = b[1] - a[1], uz = b[2] - a[2], px = x - a[0], py = y - a[1], pz = z - a[2]; let t = (px * ux + py * uy + pz * uz) / (ux * ux + uy * uy + uz * uz); t = t < 0 ? 0 : t > 1 ? 1 : t; const dx = px - ux * t, dy = py - uy * t, dz = pz - uz * t; return Math.sqrt(dx * dx + dy * dy + dz * dz) - (ra + (rb - ra) * t); }
function sdBox(x, y, z, c, h, r) { const a = Math.abs(x - c[0]) - h[0] + r, b = Math.abs(y - c[1]) - h[1] + r, d = Math.abs(z - c[2]) - h[2] + r; return Math.hypot(Math.max(a, 0), Math.max(b, 0), Math.max(d, 0)) + Math.min(Math.max(a, b, d), 0) - r; }
// 머리카락 한 가닥(납작한 원뿔 사슬). up = 납작해지는 방향
function lock(pts, r, { flat = .6, seg = 8, taper = null, up = [0, 0, 1] } = {}) {
  const c = new THREE.CatmullRomCurve3(pts.map(p => p.isVector3 ? p : V3(...p)), false, 'centripetal'), P = [], Rr = [], tp = taper || (t => t < .7 ? .72 + .4 * t : Math.pow(Math.max(0, (1 - t) / .3), .7));
  for (let i = 0; i <= seg; i++) { const q = c.getPoint(i / seg); P.push(q.x, q.y, q.z); Rr.push(Math.max(.0015, r * tp(i / seg))); }
  let cx = 0, cy = 0, cz = 0; for (let i = 0; i <= seg; i++) { cx += P[i * 3]; cy += P[i * 3 + 1]; cz += P[i * 3 + 2]; } cx /= seg + 1; cy /= seg + 1; cz /= seg + 1; let R = 0; for (let i = 0; i <= seg; i++) R = Math.max(R, Math.hypot(P[i * 3] - cx, P[i * 3 + 1] - cy, P[i * 3 + 2] - cz) + Rr[i]);
  const u = up.isVector3 ? up.clone().normalize() : V3(...up).normalize(); return { P, Rr, seg, c: [cx, cy, cz], R, u: [u.x, u.y, u.z], k: 1 / flat - 1, flat };
}
function sdLocks(L, x, y, z, d0, k) {
  let d = d0; for (let q = 0; q < L.length; q++) {
    const l = L[q], bd = Math.hypot(x - l.c[0], y - l.c[1], z - l.c[2]) - l.R; if (bd > d + k && bd > .02) continue; if (bd > .12) { if (bd < d) d = bd; continue; } let m = 1e9; const P = l.P;
    for (let i = 0; i < l.seg; i++) { const a = i * 3, ux = P[a + 3] - P[a], uy = P[a + 4] - P[a + 1], uz = P[a + 5] - P[a + 2], px = x - P[a], py = y - P[a + 1], pz = z - P[a + 2]; let t = (px * ux + py * uy + pz * uz) / (ux * ux + uy * uy + uz * uz + 1e-9); t = t < 0 ? 0 : t > 1 ? 1 : t; let dx = px - ux * t, dy = py - uy * t, dz = pz - uz * t; const s = (dx * l.u[0] + dy * l.u[1] + dz * l.u[2]) * l.k; dx += l.u[0] * s; dy += l.u[1] * s; dz += l.u[2] * s; const e = Math.sqrt(dx * dx + dy * dy + dz * dz) - (l.Rr[i] + (l.Rr[i + 1] - l.Rr[i]) * t); if (e < m) m = e; }
    if (m > 0) m *= l.flat * .5 + .5; d = k ? smin(d, m, k) : Math.min(d, m);
  } return d;
}
// 표면 추출(surface nets). col(p,n)→색, uvf(p)→[u,v]
function sculpt(f, lo, hi, h, { col = 0xffffff, uvf = null, ao = .55, aoR = .024 } = {}) {
  const nx = Math.ceil((hi[0] - lo[0]) / h) + 2, ny = Math.ceil((hi[1] - lo[1]) / h) + 2, nz = Math.ceil((hi[2] - lo[2]) / h) + 2, D = new Float32Array(nx * ny * nz), sy = nx, sz = nx * ny, B = 6, br = B * h * .5 * 1.74 * 1.25;
  for (let k = 0; k < nz; k += B) for (let j = 0; j < ny; j += B) for (let i = 0; i < nx; i += B) {
    const c = f(lo[0] + (i + (B - 1) / 2) * h, lo[1] + (j + (B - 1) / 2) * h, lo[2] + (k + (B - 1) / 2) * h), far = Math.abs(c) > br + .004;
    for (let c2 = k; c2 < Math.min(k + B, nz); c2++) for (let b = j; b < Math.min(j + B, ny); b++) for (let a = i; a < Math.min(i + B, nx); a++) D[a + b * sy + c2 * sz] = far ? c : f(lo[0] + a * h, lo[1] + b * h, lo[2] + c2 * h);
  }
  const id = new Int32Array(nx * ny * nz).fill(-1), P = [], I = [], E = [0, 1, sy, sy + 1, sz, sz + 1, sz + sy, sz + sy + 1];
  for (let k = 0; k < nz - 1; k++) for (let j = 0; j < ny - 1; j++) for (let i = 0; i < nx - 1; i++) {
    const o = i + j * sy + k * sz; let m = 0; for (let e = 0; e < 8; e++) if (D[o + E[e]] < 0) m |= 1 << e; if (m === 0 || m === 255) continue; let x = 0, y = 0, z = 0, n = 0;
    for (let a = 0; a < 8; a++) for (let ax = 1; ax < 8; ax <<= 1) { const b = a | ax; if (b === a) continue; const da = D[o + E[a]], db = D[o + E[b]]; if ((da < 0) === (db < 0)) continue; const t = da / (da - db); x += (a & 1) + (ax === 1 ? t : 0); y += (a >> 1 & 1) + (ax === 2 ? t : 0); z += (a >> 2 & 1) + (ax === 4 ? t : 0); n++; }
    id[o] = P.length / 3; P.push(lo[0] + (i + x / n) * h, lo[1] + (j + y / n) * h, lo[2] + (k + z / n) * h);
  }
  const quad = (a, b, c, d, fl) => { if (a < 0 || b < 0 || c < 0 || d < 0) return; fl ? I.push(a, b, c, a, c, d) : I.push(a, c, b, a, d, c); };
  for (let k = 1; k < nz - 1; k++) for (let j = 1; j < ny - 1; j++) for (let i = 1; i < nx - 1; i++) { const o = i + j * sy + k * sz, s = D[o] < 0; if (s !== D[o + 1] < 0) quad(id[o - sy - sz], id[o - sz], id[o], id[o - sy], s); if (s !== D[o + sy] < 0) quad(id[o - 1 - sz], id[o - 1], id[o], id[o - sz], s); if (s !== D[o + sz] < 0) quad(id[o - 1 - sy], id[o - sy], id[o], id[o - 1], s); }
  const smp = (x, y, z) => { x = clamp((x - lo[0]) / h, 0, nx - 1.01); y = clamp((y - lo[1]) / h, 0, ny - 1.01); z = clamp((z - lo[2]) / h, 0, nz - 1.01); const i = x | 0, j = y | 0, k = z | 0, a = x - i, b = y - j, c = z - k, o = i + j * sy + k * sz, L = (p, q, t) => p + (q - p) * t; return L(L(L(D[o], D[o + 1], a), L(D[o + sy], D[o + sy + 1], a), b), L(L(D[o + sz], D[o + sz + 1], a), L(D[o + sz + sy], D[o + sz + sy + 1], a), b), c); };
  const n = P.length / 3, N = new Float32Array(n * 3), C = new Float32Array(n * 3), T = new Float32Array(n * 2), cf = typeof col === 'function' ? col : null, c0 = new THREE.Color(cf ? 0 : col), tc = new THREE.Color(), e = h * 1.1;
  for (let q = 0; q < n; q++) {
    const x = P[q * 3], y = P[q * 3 + 1], z = P[q * 3 + 2]; let a = smp(x + e, y, z) - smp(x - e, y, z), b = smp(x, y + e, z) - smp(x, y - e, z), c = smp(x, y, z + e) - smp(x, y, z - e); const l = Math.hypot(a, b, c) || 1; a /= l; b /= l; c /= l; N[q * 3] = a; N[q * 3 + 1] = b; N[q * 3 + 2] = c;
    const oc = clamp(smp(x + a * aoR, y + b * aoR, z + c * aoR) / aoR, 0, 1), k = 1 - ao * (1 - oc) * (1 - oc * .3); const cc = cf ? tc.set(cf(x, y, z, a, b, c)) : c0; C[q * 3] = cc.r * k; C[q * 3 + 1] = cc.g * k * (1 - (1 - k) * .1); C[q * 3 + 2] = cc.b * k * (1 - (1 - k) * .1);
    if (uvf) { const t = uvf(x, y, z); T[q * 2] = t[0]; T[q * 2 + 1] = t[1]; }
  }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setAttribute('normal', new THREE.BufferAttribute(N, 3)); g.setAttribute('color', new THREE.BufferAttribute(C, 3)); g.setAttribute('uv', new THREE.BufferAttribute(T, 2)); g.setIndex(I); return g;
}
// 앞(+z)에서 들여다본 표면 깊이. 얼굴 그림이나 단추를 표면에 붙일 때 쓴다
function depthOf(f, z0 = .35, back = false) { const s = back ? -1 : 1; return (x, y) => { let z = z0; for (let i = 0; i < 48; i++) { const d = f(x, y, s * z); if (d < .0006) return z; z -= Math.max(d * .85, .0006); if (z < -.1) return 0; } return z; }; }
