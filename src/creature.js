// ───────────────────────── 캐릭터 (2~6번 이미지) ─────────────────────────
// 정면 = +Z, 캐릭터의 왼쪽 = +X, 발바닥 y=0, 키 약 1.6
const SKIN = 0xf3c3a2, SKIN2 = 0xe9ab8b;
let CM;
function plaidTex(base, lines) { return tex(canvas(128, 128, (g, w) => { g.fillStyle = base; g.fillRect(0, 0, w, w); for (const [c, o, s] of lines) { g.fillStyle = c; g.fillRect(o * w, 0, s * w, w); g.fillRect(0, o * w, w, s * w); } }), { rep: true }); }
function charMats() {
  const f = { fade: false, rim: .55 };
  return {
    skin: clay({ ...f, roughness: .58 }), cloth: clay({ ...f, roughness: .8 }), hair: clay({ ...f, roughness: .5, rim: .7 }), gloss: clay({ ...f, roughness: .25 }), metal: clay({ ...f, roughness: .3, metalness: .6 }),
    face: clay({ ...f, roughness: .45, rim: 0, side: THREE.DoubleSide, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2 }),
    cdouble: clay({ ...f, roughness: .8, side: THREE.DoubleSide }),
    plaid: clay({ ...f, roughness: .82, side: THREE.DoubleSide, map: plaidTex('#b3332f', [['rgba(38,22,24,.62)', 0, .42], ['rgba(20,14,16,.35)', .12, .18], ['rgba(240,190,150,.25)', .7, .035]]) }),
    tie: clay({ ...f, roughness: .7, side: THREE.DoubleSide, map: plaidTex('#a82a30', [['rgba(80,16,26,.7)', .1, .28], ['rgba(245,225,210,.75)', .62, .05]]) }),
    blush: new THREE.MeshBasicMaterial({ transparent: true, depthWrite: false, opacity: .5, map: tex(canvas(64, 64, g => { const q = g.createRadialGradient(32, 32, 0, 32, 32, 32); q.addColorStop(0, 'rgba(240,120,100,.9)'); q.addColorStop(1, 'rgba(240,120,100,0)'); g.fillStyle = q; g.fillRect(0, 0, 64, 64); })), polygonOffset: true, polygonOffsetFactor: -1, polygonOffsetUnits: -1 }),
  };
}
// 단면을 쌓아 만드는 몸체. sec=[y, rx, rz, cz, p]
function secAt(S, y) { let i = 0; const up = S[S.length - 1][0] > S[0][0]; while (i < S.length - 2 && (up ? y > S[i + 1][0] : y < S[i + 1][0])) i++; const a = S[i], b = S[i + 1], t = clamp((y - a[0]) / (b[0] - a[0] || 1), 0, 1), q = t * t * (3 - 2 * t); return [lerp(a[1], b[1], q), lerp(a[2], b[2], q), lerp(a[3] || 0, b[3] || 0, q), lerp(a[4] || 2.3, b[4] || 2.3, q)]; }
function secPt(S, y, a, g = 0) { const [rx, rz, cz, p] = secAt(S, y), s = Math.sin(a), c = Math.cos(a), e = 2 / p; return V3(Math.sign(s) * Math.pow(Math.abs(s), e) * (rx + g), y, cz + Math.sign(c) * Math.pow(Math.abs(c), e) * (rz + g)); }
function loft(S, { y0, y1, a0 = 0, a1 = TAU, grow = 0, nu = 28, nv = 14, uv = 0, wob = null } = {}) {
  const lo = Math.min(S[0][0], S[S.length - 1][0]), hi = Math.max(S[0][0], S[S.length - 1][0]); y0 = y0 ?? lo; y1 = y1 ?? hi; const rows = [], full = a1 - a0 > 6.28;
  for (let j = 0; j <= nv; j++) { const y = lerp(y0, y1, j / nv), r = []; for (let i = 0; i <= nu; i++) { const a = lerp(a0, a1, i / nu); r.push(secPt(S, y, a, grow + (wob ? wob(a, j / nv) : 0))); } rows.push(r); }
  const g = gridGeo(rows, full); if (uv) { const T = g.attributes.uv; for (let i = 0; i < T.count; i++) T.setXY(i, T.getX(i) * uv * (a1 - a0) / TAU, T.getY(i) * uv * (y1 - y0) * 1.15); } return g;
}
function capLoft(b, key, S, o, c, extra = {}) { b.add(key, loft(S, extra), [0, 0, 0], { ...o, c }); const f = (y, up) => { const [rx, rz, cz, p] = secAt(S, y); b.add(key, sph(16), [0, y, cz], { ...o, s: [rx + (extra.grow || 0), .018, rz + (extra.grow || 0)], c }); }; f(S[0][0]); f(S[S.length - 1][0]); }
// 표면에 밀착되는 데칼
function zOn(S, x, y) { const [rx, rz, cz, p] = secAt(S, y); return cz + rz * Math.pow(Math.max(0, 1 - Math.pow(Math.min(1, Math.abs(x / rx)), p)), 1 / p); }
function decalPoly(pts, zf, off) { let tri = THREE.ShapeUtils.triangulateShape(pts.map(p => new THREE.Vector2(...p)), []).map(t => t.map(i => pts[i])); for (let k = 0; k < 3; k++) tri = tri.flatMap(([a, b, c]) => { const m = (p, q) => [(p[0] + q[0]) / 2, (p[1] + q[1]) / 2], ab = m(a, b), bc = m(b, c), ca = m(c, a); return [[a, ab, ca], [ab, b, bc], [ca, bc, c], [ab, bc, ca]]; }); const P = [], T = []; for (const t of tri) { const s = (t[1][0] - t[0][0]) * (t[2][1] - t[0][1]) - (t[2][0] - t[0][0]) * (t[1][1] - t[0][1]); for (const p of (s > 0 ? t : [t[0], t[2], t[1]])) { P.push(p[0], p[1], zf(p[0], p[1]) + off); T.push(p[0] * 9, p[1] * 9); } } const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(T, 2)); g.computeVertexNormals(); return g; }
function decalEllipse(cx, cy, rx, ry, zf, off, rot = 0) { const rows = [], c = Math.cos(rot), s = Math.sin(rot); for (let j = 0; j <= 4; j++) { const r = []; for (let i = 0; i <= 22; i++) { const a = -i / 22 * TAU, k = Math.max(j / 4, .001), u = Math.cos(a) * rx * k, v = Math.sin(a) * ry * k, x = cx + u * c - v * s, y = cy + u * s + v * c; r.push(V3(x, y, zf(x, y) + off)); } rows.push(r); } const g = gridGeo(rows, true, false), T = g.attributes.uv; for (let j = 0; j <= 4; j++) for (let i = 0; i <= 22; i++) { const a = -i / 22 * TAU; T.setXY(j * 23 + i, .5 + Math.cos(a) * j / 8, .5 + Math.sin(a) * j / 8); } return g; }
function decalStroke(pts, w, zf, off) { const c = new THREE.CatmullRomCurve3(pts.map(p => V3(p[0], p[1], 0))), rows = [[], [], []]; for (let i = 0; i <= 16; i++) { const t = i / 16, p = c.getPoint(t), d = c.getTangent(t), k = w * Math.pow(Math.sin(Math.PI * clamp(t * .9 + .05, 0, 1)), .5); for (const [j, s] of [[0, -1], [1, 0], [2, 1]]) { const x = p.x - d.y * s * k, y = p.y + d.x * s * k; rows[j].push(V3(x, y, zf(x, y) + off)); } } return gridGeo(rows); }

const limb = (S, o) => loft(S, { nu: 18, nv: 10, ...o });
// ── 송아지 ──
function spotSphere(spots, base = '#f6eee0', dark = '#4b4340') { // 구 표면 위 얼룩을 3D 거리로 칠한다
  const w = 512, h = 256, A = new THREE.Color(base), B = new THREE.Color(dark); return tex(canvas(w, h, g => { const im = g.createImageData(w, h); for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) { const u = i / w * TAU, v = j / h * Math.PI, x = -Math.cos(u) * Math.sin(v), y = Math.cos(v), z = Math.sin(u) * Math.sin(v); let k = 0; for (const [sx, sy, sz, r] of spots) { const d = Math.hypot(x - sx, y - sy, z - sz) + Math.sin(x * 7 + y * 5) * .045 + Math.sin(z * 8 - y * 6) * .04; k = Math.max(k, sstep(r + .012, r - .012, d)); } const o = (j * w + i) * 4, c1 = A.getStyle().match(/\d+/g), c2 = B.getStyle().match(/\d+/g); im.data[o] = lerp(+c1[0], +c2[0], k); im.data[o + 1] = lerp(+c1[1], +c2[1], k); im.data[o + 2] = lerp(+c1[2], +c2[2], k); im.data[o + 3] = 255; } g.putImageData(im, 0, 0); }));
}
function makeCalf() {
  const f = { fade: false, rim: .5, roughness: .6 }, mats = { ...CM, bodyT: clay({ ...f, map: spotSphere([[.75, .62, -.35, .5], [.95, -.05, .28, .34], [-.8, .45, .3, .42], [-.85, .1, -.5, .4], [-.35, .85, -.62, .34]]) }), headT: clay({ ...f, map: spotSphere([[.72, .72, .12, .6], [.95, .2, -.25, .42]]) }) };
  const CR = 0xf6eee0, DK = 0x4b4340, root = new THREE.Group(), body = new THREE.Group(); root.add(body); const J = {}, part = (n, p, x, y, z, fn) => { const g = new THREE.Group(); g.position.set(x, y, z); p.add(g); const b = new Batch(mats); fn(b); b.build(g); g.children.forEach(m => m.castShadow = !m.material.transparent); return J[n] = g; };
  const S32 = new THREE.SphereGeometry(1, 40, 28);
  part('torso', body, 0, .36, 0, b => { b.add('bodyT', S32, [0, 0, -.03], { s: [.2, .195, .3], c: 0xffffff }); });
  part('head', body, 0, .6, .24, b => { b.add('headT', S32, [0, .02, 0], { s: [.225, .205, .2], c: 0xffffff });
    const hz = (x, y) => .2 * Math.sqrt(Math.max(0, 1 - (x / .225) ** 2 - ((y - .02) / .205) ** 2)); b.add('skin', sph(24), [0, -.055, .155], { s: [.112, .078, .085], c: 0xf2a3a0 }); const mz = (x, y) => .155 + .085 * Math.sqrt(Math.max(0, 1 - (x / .112) ** 2 - ((y + .055) / .078) ** 2));
    for (const s of [-1, 1]) { b.add('face', decalEllipse(s * .036, -.034, .009, .012, mz, .002, s * .4), [0, 0, 0], { c: 0xc9706f }); b.add('gloss', sph(14), [s * .108, .012, hz(.108, .012) - .002], { s: [.022, .029, .012], r: [0, s * .5, 0], c: 0x211a1a }); b.add('face', sph(8), [s * .108 + .007, .024, hz(.108, .024) + .01], { s: [.006, .007, .004], c: 0xffffff }); b.add('blush', decalEllipse(s * .15, -.05, .038, .028, hz, .003), [0, 0, 0]);
      b.add('cloth', strand([[s * .095, .18, 0], [s * .112, .235, .004], [s * .102, .29, .012]], .034, { taper: t => Math.pow(1 - t * .93, .55) }), [0, 0, 0], { c: 0xdcc8a6 }); }
    b.add('face', decalStroke([[-.026, -.083], [-.01, -.093], [.01, -.093], [.026, -.083]], .0042, mz, .003), [0, 0, 0], { c: 0x6b3230 }); });
  for (const s of [-1, 1]) part(s > 0 ? 'earL' : 'earR', J.head, s * .19, .09, -.01, b => { const c = s > 0 ? DK : CR; b.add('cloth', sph(18), [s * .075, .012, 0], { s: [.088, .05, .026], r: [0, 0, s * .16], c }); b.add('skin', sph(16), [s * .083, .012, .013], { s: [.062, .031, .018], r: [0, 0, s * .16], c: 0xf0a8a2 }); });
  part('bell', body, 0, .45, .2, b => { b.add('cloth', new THREE.TorusGeometry(.142, .021, 10, 36), [0, .02, -.02], { r: [Math.PI / 2 + .42, 0, 0], s: [1, 1, 1], c: 0xd23f3c }); b.push(0, -.075, .125); b.add('metal', new THREE.TorusGeometry(.014, .005, 6, 12), [0, .045, 0], { c: 0xd9a426 }); b.add('gloss', sph(18), [0, 0, 0], { s: .043, c: 0xf0c02f }); b.add('gloss', new THREE.TorusGeometry(.043, .0055, 6, 24), [0, 0, 0], { r: [Math.PI / 2, 0, 0], c: 0xdca51f }); b.add('face', sph(8), [0, -.014, .04], { s: [.0075, .0075, .005], c: 0x5a3b12 }); b.add('face', rbox(.005, .022, .006, .002), [0, -.026, .034], { c: 0x5a3b12 }); b.pop(); });
  for (const [n, x, z] of [['fl', .105, .13], ['fr', -.105, .13], ['bl', .105, -.2], ['br', -.105, -.2]]) part(n, body, x, .27, z, b => { b.add('cloth', limb([[-.245, .058, .06], [-.12, .063, .066], [.0, .082, .088], [.06, .055, .06]]), [0, 0, 0], { c: CR }); b.add('cloth', cyl(.0635, .067, .052, 24), [0, -.243, 0], { c: DK }); b.add('cloth', rbox(.008, .035, .01, .003), [0, -.248, .066], { c: 0x2f2928 }); });
  part('tail', body, 0, .44, -.31, b => { b.add('cloth', strand([[0, 0, .03], [0, .015, -.04], [0, -.05, -.1], [0, -.13, -.12]], .02, { taper: t => 1.1 - t * .45 }), [0, 0, 0], { c: CR }); b.add('cloth', strand([[0, -.115, -.118], [0, -.155, -.135], [0, -.205, -.14]], .032, {}), [0, 0, 0], { c: DK }); });
  root.scale.setScalar(1.06); return { root, body, J, phase: 0, amt: 0, t: 0 };
}

// ── 애니메이션 ──
function animHuman(h, dt, speed, look = 0) {
  h.t += dt; h.amt += (clamp(speed / 2.2, 0, 1) - h.amt) * Math.min(1, dt * 9); h.phase += speed * dt * 4.1; if (h.H && h.H.on) PALM.rest(h); const a = h.amt, p = h.phase, s = Math.sin(p), J = h.J, br = Math.sin(h.t * 2.1);
  for (const [k, g] of [['L', 1], ['R', -1]]) { const q = s * g, c = Math.cos(p) * g; J['leg' + k].rotation.x = -q * .58 * a; J['shin' + k].rotation.x = (Math.max(0, c) * .85 + .06) * a; J['foot' + k].rotation.x = (q * .22 - Math.max(0, c) * .3) * a; J['arm' + k].rotation.set(q * .62 * a + br * .018 * (1 - a), 0, g * (.13 + (h.az || 0) + .05 * a + br * .014 * (1 - a))); J['fore' + k].rotation.x = -(.12 + .38 * a + Math.max(0, -q) * .25 * a); }
  h.body.position.y = Math.abs(Math.cos(p)) * .045 * a - .012 * a; h.body.rotation.set(.05 * a, 0, Math.sin(p) * .025 * a); J.torso.rotation.y = s * .09 * a; J.torso.scale.set(1 + br * .006 * (1 - a), 1 + br * .011 * (1 - a), 1 + br * .013 * (1 - a));
  if (h.X) for (const k in h.X) h.X[k].tick && h.X[k].tick(dt); // 비둘기, 후광 같은 덧붙이
  h.look += (look - h.look) * Math.min(1, dt * 3.5); J.head.rotation.set(-.04 * a + br * .014 * (1 - a) + Math.cos(p * 2) * .018 * a, h.look - s * .07 * a, Math.sin(h.t * .9) * .022 * (1 - a));
}
function animCalf(c, dt, speed, look) {
  c.t += dt; c.amt += (clamp(speed / 2, 0, 1) - c.amt) * Math.min(1, dt * 9); c.phase += speed * dt * 6; const a = c.amt, p = c.phase, J = c.J, i = 1 - a, n = Math.sin(c.t * 2.6);
  J.fl.rotation.x = J.br.rotation.x = Math.sin(p) * .6 * a; J.fr.rotation.x = J.bl.rotation.x = -Math.sin(p) * .6 * a; c.body.position.y = Math.abs(Math.sin(p)) * .035 * a; c.body.rotation.set(Math.sin(p * 2) * .025 * a, 0, Math.sin(p) * .035 * a); J.torso.scale.set(1 + n * .008 * i, 1 + n * .012 * i, 1);
  c.lk = (c.lk || 0) + ((look || 0) - (c.lk || 0)) * Math.min(1, dt * 4); J.head.rotation.set(Math.sin(p * 2 + .6) * .06 * a + n * .06 * i, c.lk, Math.sin(c.t * 1.3) * .09 * i); J.head.position.y = .6 + n * .008 * i; J.bell.rotation.x = Math.sin(p * 2) * .12 * a + n * .03 * i; J.tail.rotation.set(-.15 * a, Math.sin(c.t * (2.2 + a * 5)) * .45, 0); const fk = Math.max(0, Math.sin(c.t * 1.1) - .93) * 7; J.earL.rotation.z = Math.sin(p * 2) * .15 * a + Math.sin(c.t * 22) * fk * .5; J.earR.rotation.z = -Math.sin(p * 2) * .15 * a;
}
