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

const HEAD = [[-.168, .02, .02, .02, 2], [-.155, .066, .062, .022, 2], [-.13, .1, .096, .018, 2.05], [-.09, .134, .127, .01, 2.1], [-.045, .15, .14, .004, 2.15], [.01, .153, .145, 0, 2.1], [.06, .146, .142, 0, 2], [.11, .118, .118, 0, 2], [.145, .075, .076, 0, 2], [.162, .02, .02, 0, 2]];
function makeFace(b, { dot = false, brow = 0x4a3026, lash = true, mole }) {
  const z = (x, y) => zOn(HEAD, x, y); b.add('skin', loft(HEAD, { nu: 36, nv: 30 }), [0, 0, 0], { c: SKIN });
  for (const s of [-1, 1]) {
    b.add('skin', sph(12), [s * .152, -.03, -.012], { s: [.022, .04, .03], r: [0, s * .3, 0], c: SKIN }); b.add('skin', sph(8), [s * .163, -.03, -.004], { s: [.012, .024, .016], c: SKIN2 });
    const ex = s * .064, ey = -.026;
    if (dot) { b.add('face', decalEllipse(ex, ey, .0185, .0275, z, .002), [0, 0, 0], { c: 0x3a241d }); b.add('face', decalEllipse(ex + .006, ey + .012, .0055, .0065, z, .0035), [0, 0, 0], { c: 0xffffff }); }
    else { b.add('face', decalEllipse(ex, ey, .034, .034, z, .0015), [0, 0, 0], { c: 0xfffaf4 }); b.add('face', decalEllipse(ex - s * .002, ey - .001, .0255, .0305, z, .003), [0, 0, 0], { c: 0x4a2d20 }); b.add('face', decalEllipse(ex - s * .002, ey - .009, .019, .018, z, .004), [0, 0, 0], { c: 0x7a4c33 }); b.add('face', decalEllipse(ex - s * .002, ey + .002, .0135, .017, z, .005), [0, 0, 0], { c: 0x1c110e }); b.add('face', decalEllipse(ex + .007, ey + .012, .0075, .0085, z, .0065), [0, 0, 0], { c: 0xffffff }); b.add('face', decalEllipse(ex - .009, ey - .013, .0035, .004, z, .0065), [0, 0, 0], { c: 0xffe9d6 });
      b.add('face', decalStroke([[ex - s * .033, ey + .014], [ex - s * .012, ey + .034], [ex + s * .016, ey + .033], [ex + s * .037, ey + .012]], .0052, z, .006), [0, 0, 0], { c: 0x2b1914 }); if (lash) for (const [k, l] of [[.030, .014], [.035, .006]]) b.add('face', decalStroke([[ex + s * k, ey + l + .004], [ex + s * (k + .008), ey + l + .009], [ex + s * (k + .014), ey + l + .016]], .0032, z, .006), [0, 0, 0], { c: 0x2b1914 }); }
    b.add('face', decalStroke([[ex - s * .024, .032], [ex, .041], [ex + s * .03, .031]], .0052, z, .003), [0, 0, 0], { c: brow });
    b.add('blush', decalEllipse(s * .098, -.075, .036, .026, z, .005), [0, 0, 0]);
  }
  b.add('skin', sph(10), [0, -.064, z(0, -.064) + .002], { s: [.014, .011, .012], c: 0xeeb092 });
  b.add('face', decalStroke([[-.028, -.099], [-.012, -.107], [.012, -.107], [.028, -.099]], .0036, z, .003), [0, 0, 0], { c: 0xa2473c });
  if (mole) b.add('face', decalEllipse(mole[0], mole[1], .0042, .0042, z, .003), [0, 0, 0], { c: 0x5a3326 });
}
const jitH = (c, a) => jit(c, a);
function hairCap(b, c, r = [.166, .172, .163], p = [0, .034, -.026]) { b.add('hair', sph(28), p, { s: r, c }); }
function bangs(b, c, n, { len = .1, spread = .95, lift = 0, part = 0, r = .03 } = {}) { for (let i = 0; i < n; i++) { const t = (i + .5) / n * 2 - 1, a = t * spread, l = len * (1 - .25 * Math.abs(Math.sin(i * 2.3))) * (1 + .35 * Math.abs(t)), sx = Math.sin(a), cz = Math.cos(a); b.add('hair', strand([[sx * .05 + part * .3, .19 + lift, cz * .05], [sx * .125, .165 + lift, cz * .125 - .005], [sx * .164, .098, cz * .155], [sx * .166 + t * .006, .098 - l, cz * .158]], r, { flat: .5, up: V3(sx, 0, cz), taper: q => q < .75 ? .75 + q * .35 : 1.01 * Math.pow((1 - q) / .25, .6) }), [0, 0, 0], { c: jitH(c, .06) }); } }

// 관절: hip→knee, shoulder→elbow
function makeHuman(o) {
  const root = new THREE.Group(), body = new THREE.Group(); root.add(body);
  const J = {}, part = (name, parent, x, y, z, fn) => { const g = new THREE.Group(); g.position.set(x, y, z); parent.add(g); const b = new Batch(CM); fn(b); b.build(g); g.children.forEach(m => { m.castShadow = !m.material.transparent; }); return J[name] = g; };
  part('torso', body, 0, .64, 0, o.torso); part('head', J.torso, 0, .725, .008, o.head); J.head.scale.setScalar(o.headScale || 1.1);
  for (const s of [1, -1]) {
    const k = s > 0 ? 'L' : 'R';
    part('arm' + k, J.torso, s * (o.shoulder || .15), .455, 0, b => o.upperArm(b, s)); part('fore' + k, J['arm' + k], 0, -.2, 0, b => { o.foreArm(b, s); hand(b, s); });
    part('leg' + k, body, s * .073, .66, 0, b => o.thigh(b, s)); part('shin' + k, J['leg' + k], 0, -.28, 0, b => o.shin(b, s)); part('foot' + k, J['shin' + k], 0, -.3, 0, b => shoe(b, s, o.shoe));
  }
  return { root, body, J, phase: rand(0, 6), amt: 0, t: rand(0, 9), look: 0 };
}
function hand(b, s) { b.add('skin', sph(12), [0, -.232, .004], { s: [.027, .042, .036], c: SKIN }); for (let i = 0; i < 4; i++) b.add('skin', strand([[0, -.25, .028 - i * .017], [-s * .004, -.285, .03 - i * .018], [-s * .014, -.308 + Math.abs(i - 1.4) * .006, .029 - i * .018]], .0105, { taper: t => 1 - .25 * t, seg: 5, rad: 7 }), [0, 0, 0], { c: SKIN }); b.add('skin', strand([[-s * .008, -.215, .026], [-s * .016, -.24, .046], [-s * .018, -.262, .05]], .0115, { taper: t => 1 - .2 * t, seg: 5, rad: 7 }), [0, 0, 0], { c: SKIN }); }
function shoe(b, s, k) { // 원점 = 발목, 바닥 y=-.08
  const up = k.c, sole = k.sole ?? 0xf1ebe0;
  if (k.loafer) { b.add('gloss', rbox(.1, .026, .225, .013), [0, -.067, .036], { c: 0x17151a }); b.add('gloss', rbox(.094, .034, .06, .012), [0, -.062, -.045], { c: 0x17151a }); b.add('gloss', sph(18), [0, -.043, .062], { s: [.05, .04, .088], c: up }); b.add('gloss', sph(18), [0, -.03, -.018], { s: [.048, .05, .06], c: up }); b.add('gloss', rbox(.09, .014, .034, .007), [0, -.008, .055], { r: [.35, 0, 0], c: 0x2c2a31 }); return; }
  b.add('cloth', rbox(.106, .034, .235, .016), [0, -.063, .036], { c: sole }); b.add('cloth', sph(18), [0, -.038, .06], { s: [.047, .044, .078], c: up }); b.add('cloth', sph(18), [0, -.022, -.012], { s: [.047, .056, .062], c: up }); b.add('cloth', sph(16), [0, -.046, .112], { s: [.048, .034, .042], c: sole });
  if (k.high) { b.add('cloth', cyl(.047, .049, .1, 18), [0, .035, -.012], { c: up }); b.add('cloth', new THREE.TorusGeometry(.043, .007, 6, 18), [0, .084, -.012], { r: [Math.PI / 2, 0, 0], c: up }); }
  for (let i = 0; i < (k.high ? 5 : 3); i++) { const y = [.005, .022, .034, .056, .076][i], z = [.088, .068, .049, .039, .037][i]; b.add('cloth', rbox(.05, .009, .012, .004), [0, y, z], { r: [0, 0, i % 2 ? .22 : -.22], c: 0xf7f3ea }); } if (!k.high) { for (const q of [-1, 1]) b.add('cloth', new THREE.TorusGeometry(.012, .0035, 5, 10), [q * .016, .034, .054], { r: [-.8, 0, 0], c: 0xf7f3ea }); b.add('cloth', rbox(.108, .006, .19, .003), [0, -.062, .03], { c: up }); }
}
const limb = (S, o) => loft(S, { nu: 18, nv: 10, ...o });
function sleeve(b, key, c, r0, r1, uv, cuff) { b.add(key, limb([[-.21, r1, r1], [-.1, r1 * 1.02, r1 * 1.02], [-.02, r0, r0], [.02, r0 * .86, r0 * .86], [.045, .012, .012]], { uv }), [0, 0, 0], { c }); }

// 공용: 셔츠 깃 + 넥타이 + V넥
function collarTie(b, T, vy, tieLen) {
  const z = (x, y) => zOn(T, x, y); b.add('cdouble', decalPoly([[-.062, .53], [.062, .53], [.05, .5], [0, vy], [-.05, .5]], z, .013), [0, 0, 0], { c: 0xf7f2ea });
  for (const s of [-1, 1]) b.add('cdouble', decalPoly([[s * .004, .522], [s * .052, .55], [s * .07, .51], [s * .042, .468]], z, .024), [0, 0, 0], { c: 0xfffaf2 });
  b.add('cloth', cyl(.052, .062, .05, 18), [0, .535, 0], { c: 0xf7f2ea });
  b.add('tie', decalPoly([[-.017, .515], [.017, .515], [.012, .487], [-.012, .487]], z, .034), [0, 0, 0]); b.add('tie', decalPoly([[-.012, .487], [.012, .487], [.024, .487 - tieLen * .8], [0, .487 - tieLen], [-.024, .487 - tieLen * .8]], z, .028), [0, 0, 0]);
}
const TORSO = [[-.03, .128, .1, 0, 2.4], [.06, .134, .104, 0, 2.4], [.17, .122, .092, 0, 2.4], [.3, .134, .098, 0, 2.4], [.41, .14, .092, 0, 2.5], [.465, .122, .078, -.002, 2.4], [.505, .068, .058, 0, 2.1], [.54, .047, .047, 0, 2]];
const neck = b => b.add('skin', cyl(.044, .048, .12, 16), [0, .555, .002], { c: 0xecb595 });
const skirt = (b, y1, len, c, flare) => { const rows = [], n = 20, nu = n * 4; for (let j = 0; j <= 6; j++) { const t = j / 6, r = []; for (let i = 0; i <= nu; i++) { const a = i / nu * TAU, f = (i % 4) / 4, pl = (f < .75 ? f / .75 : (1 - f) / .25) * .014 * (.3 + t); const rx = lerp(.132, .132 + flare, Math.pow(t, .85)) + pl, rz = lerp(.104, .104 + flare, Math.pow(t, .85)) + pl; r.push(V3(Math.sin(a) * rx, y1 - t * len, Math.cos(a) * rz)); } rows.push(r); } b.add('cdouble', gridGeo(rows, true, true), [0, 0, 0], { c }); };
const bareLeg = { thigh: b => b.add('skin', limb([[-.29, .046, .046], [-.15, .054, .054], [0, .064, .064], [.03, .05, .05]]), [0, 0, 0], { c: SKIN }), shin: b => { b.add('skin', limb([[-.3, .034, .034], [-.17, .043, .044, -.004], [-.06, .044, .045], [0, .046, .046], [.03, .035, .035]]), [0, 0, 0], { c: SKIN }); b.add('cloth', limb([[-.3, .039, .039], [-.2, .044, .044], [-.165, .049, .049], [-.155, .044, .044]]), [0, 0, 0], { c: 0xfaf6ef }); } };

function makePlayer() {
  const DN = 0x4a74a0, DN2 = 0x7f9fc0, HC = 0x4c2f24;
  const h = makeHuman({
    shoe: { c: 0x2b292d, high: true }, shoulder: .148,
    torso: b => {
      const z = (x, y) => zOn(TORSO, x, y); neck(b); b.add('plaid', loft(TORSO, { y0: .1, uv: 6, nv: 18 }), [0, 0, 0]); b.add('cloth', loft(TORSO, { y0: -.03, y1: .2, grow: .014, nu: 32 }), [0, 0, 0], { c: DN }); b.add('cloth', sph(20), [0, -.02, 0], { s: [.142, .05, .114], c: DN });
      b.add('cloth', loft(TORSO, { y0: .185, y1: .225, grow: .021, nu: 32, nv: 4 }), [0, 0, 0], { c: 0x41688f });
      b.add('cdouble', decalPoly([[-.098, .2], [.098, .2], [.082, .3], [.074, .405], [-.074, .405], [-.082, .3]], z, .02), [0, 0, 0], { c: DN }); b.add('cdouble', decalPoly([[-.055, .265], [.055, .265], [.05, .365], [-.05, .365]], z, .0255), [0, 0, 0], { c: 0x54809f }); b.add('cdouble', decalStroke([[-.076, .4], [0, .402], [.076, .4]], .005, z, .026), [0, 0, 0], { c: DN2 });
      const zb = y => -(zOn(TORSO, .03, y)); b.add('cdouble', decalPoly([[-.1, .2], [.1, .2], [.05, .37], [0, .33], [-.05, .37]], z, .02), [0, 0, 0], { r: [0, Math.PI, 0], c: DN });
      for (const s of [-1, 1]) { b.add('cloth', strand([[s * .066, .395, z(.066, .395) + .02], [s * .075, .45, z(.075, .45) + .022], [s * .082, .505, .03], [s * .08, .512, -.02], [s * .062, .45, -.092], [s * .04, .36, -.112]], .021, { flat: .3, up: V3(0, .3, 1), taper: () => 1, seg: 20 }), [0, 0, 0], { c: DN }); b.add('metal', sph(10), [s * .066, .385, z(.066, .385) + .03], { s: [.014, .014, .006], c: 0xd9a441 }); b.add('metal', rbox(.036, .012, .01, .004), [s * .069, .418, z(.069, .418) + .034], { c: 0xd9a441 });
        for (const y of [.205, .15]) b.add('metal', sph(8), [s * .118, y, z(.118, y) + .016], { s: .009, c: 0xd9a441 }); b.add('cdouble', decalStroke([[s * .055, .185], [s * .075, .13], [s * .118, .11]], .004, z, .019), [0, 0, 0], { c: 0x35597f }); b.add('cdouble', decalPoly([[s * .03, .15], [s * .1, .15], [s * .098, .05], [s * .065, .035], [s * .032, .05]], z, .02), [0, 0, 0], { r: [0, Math.PI, 0], c: 0x54809f });
        b.add('plaid', decalPoly([[s * .004, .5], [s * .045, .535], [s * .078, .5], [s * .046, .455]], z, .02), [0, 0, 0]); }
      b.add('cloth', strand([[-.045, .51, .03], [-.02, .485, .075], [0, .47, .09], [.02, .485, .075], [.045, .51, .03]], .003, { taper: () => 1 }), [0, 0, 0], { c: 0x3a2a26 }); b.add('metal', sph(10), [0, .462, .098], { s: [.011, .013, .005], c: 0x9a9a98 });
      // 주머니에 세로로 꽂은 흰 선글라스
      b.push(-.012, .335, z(0, .335) + .038); for (const s of [-1, 1]) { b.add('gloss', new THREE.TorusGeometry(.027, .009, 8, 20), [0, s * .036, 0], { s: [.9, 1.05, .8], c: 0xfaf8f4 }); b.add('gloss', sph(14), [0, s * .036, 0], { s: [.026, .03, .011], c: 0x26242a }); } b.add('gloss', rbox(.012, .02, .012, .004), [-.008, 0, 0], { c: 0xfaf8f4 }); for (const s of [-1, 1]) b.add('gloss', strand([[.024, s * .056, 0], [.03, s * .03, -.012], [.026, -.01 + s * .012, -.018]], .0045, { taper: () => 1, seg: 6 }), [0, 0, 0], { c: 0xfaf8f4 }); b.pop();
    },
    upperArm: b => sleeve(b, 'plaid', undefined, .056, .046, 3), foreArm: b => { b.add('plaid', limb([[-.07, .048, .048], [0, .047, .047], [.03, .04, .04]], { uv: 3 }), [0, 0, 0]); b.add('plaid', limb([[-.095, .05, .05], [-.085, .055, .055], [-.05, .055, .055], [-.04, .046, .046]], { uv: 3, nv: 8 }), [0, 0, 0]); b.add('skin', limb([[-.225, .025, .025], [-.12, .034, .034], [0, .036, .036]]), [0, 0, 0], { c: SKIN }); },
    thigh: b => b.add('cloth', limb([[-.3, .07, .072], [-.15, .077, .08], [0, .076, .09], [.04, .06, .08]]), [0, 0, 0], { c: DN }),
    shin: b => { b.add('cloth', limb([[-.075, .073, .074], [0, .07, .072], [.04, .06, .062]]), [0, 0, 0], { c: DN }); b.add('cloth', limb([[-.1, .066, .066], [-.095, .079, .08], [-.05, .08, .081], [-.042, .07, .07]], { nv: 9 }), [0, 0, 0], { c: DN2 }); b.add('skin', limb([[-.3, .034, .034], [-.17, .042, .043], [-.05, .045, .045]]), [0, 0, 0], { c: SKIN }); b.add('cloth', limb([[-.3, .039, .039], [-.2, .044, .044], [-.178, .047, .047], [-.17, .042, .042]]), [0, 0, 0], { c: 0xfaf6ef }); },
    head: b => {
      makeFace(b, { dot: true, mole: [.104, -.052] }); hairCap(b, HC); bangs(b, HC, 8, { len: .062, spread: .9 });
      for (const s of [-1, 1]) b.add('hair', strand([[s * .12, .1, .09], [s * .152, .02, .075], [s * .15, -.06, .072], [s * .134, -.125, .08]], .02, { flat: .6 }), [0, 0, 0], { c: HC });
      for (let i = 0; i < 9; i++) { const a = Math.PI * (.62 + .76 * i / 8), sx = Math.sin(a), cz = Math.cos(a); b.add('hair', strand([[sx * .1, .15, cz * .1 - .02], [sx * .168, .05, cz * .168 - .02], [sx * .165, -.05, cz * .165 - .02], [sx * .09 + .06, -.135, cz * .1 - .02]], .042, { flat: .7, up: V3(sx, 0, cz), taper: t => .9 - t * .35 }), [0, 0, 0], { c: jitH(HC, .07) }); }
      // 왼쪽으로 땋아 내린 머리
      const path = new THREE.CatmullRomCurve3([V3(.09, -.115, -.07), V3(.145, -.15, -.01), V3(.158, -.2, .055), V3(.152, -.27, .085), V3(.146, -.33, .095)]); for (let i = 0; i < 10; i++) { const t = i / 9, p = path.getPoint(t), r = .037 * (1 - .28 * t); for (const s of [-1, 1]) if ((i + (s > 0 ? 1 : 0)) % 2 === 0 || true) b.add('hair', sph(12), [p.x + s * r * .42, p.y - (s > 0 ? .009 : 0), p.z + s * r * .1], { s: [r * .72, r * .98, r * .7], r: [0, 0, s * .62], c: jitH(HC, .08) }); }
      b.add('cloth', new THREE.TorusGeometry(.02, .009, 8, 14), [.145, -.345, .096], { r: [Math.PI / 2, 0, 0], c: 0xb5484f }); b.add('hair', strand([[.145, -.34, .096], [.143, -.385, .099], [.138, -.425, .1]], .029, { taper: t => t < .35 ? .6 + t : .95 * Math.pow(1 - (t - .35) / .65, .6) }), [0, 0, 0], { c: HC });
      for (const s of [1, -1]) { b.add('metal', new THREE.TorusGeometry(.011, .0028, 6, 14), [s * .166, -.078, .002], { r: [0, Math.PI / 2, 0], c: 0xe4e4e8 }); b.add('metal', sph(8), [s * .166, -.103, .002], { s: [.006, .012, .006], c: 0xf1f1f4 }); }
      // 밀짚모자
      const HT = 0xdcb571, q = new THREE.LatheGeometry([[.001, .262], [.06, .26], [.105, .247], [.137, .218], [.151, .175], [.158, .118], [.165, .098], [.2, .086], [.25, .072], [.292, .052], [.301, .046], [.299, .038], [.25, .058], [.2, .073], [.155, .085]].map(p => new THREE.Vector2(...p)).reverse(), 44); b.add('cdouble', q, [0, .006, -.022], { r: [-.1, 0, 0], s: [1, 1, 1], c: HT });
      for (const [r, y] of [[.19, .0905], [.215, .0835], [.24, .0765], [.265, .068], [.285, .0575]]) b.add('cloth', new THREE.TorusGeometry(r, .0035, 5, 44), [0, y + .005, -.022 + .0], { r: [Math.PI / 2 - .1, 0, 0], c: 0xcda25c });
      b.push(0, .006, -.022); const bm = new THREE.Matrix4().makeRotationX(-.1); b.add('cloth', cyl(.156, .1665, .046, 40, true), [0, 0, 0], { m: bm.clone().multiply(new THREE.Matrix4().setPosition(0, .13, 0)), c: 0x4d342b }); for (const s of [-1, 1]) { b.add('cloth', sph(12), [.166, .135, .012 + s * .034], { s: [.014, .023, .034], r: [s * .28, 0, 0], c: 0x4d342b }); b.add('cloth', rbox(.01, .02, .06, .005), [.172, .108, .012 + s * .03], { r: [s * .7, 0, 0], c: 0x432c24 }); } b.add('cloth', sph(10), [.172, .134, .012], { s: [.015, .017, .013], c: 0x3f2922 }); b.pop();
    },
  }); return h;
}
const NAVY = 0x2e3652, NAVY2 = 0x262d45;
function schoolHead(b, o) { makeFace(b, o); }
function makeNPC1() { // 웨이브 금발 · 분홍 후드
  const HC = 0xecc86f, PK = 0xeca0aa, T2 = [[-.02, .15, .122, 0, 2.4], [.02, .152, .124, 0, 2.4], [.06, .164, .134, 0, 2.4], [.17, .158, .128, 0, 2.4], [.3, .154, .12, 0, 2.4], [.41, .152, .106, 0, 2.5], [.465, .132, .09, 0, 2.4], [.505, .08, .068, 0, 2.1], [.53, .06, .058, 0, 2]];
  return makeHuman({
    shoe: { c: 0x1f1d23, loafer: true }, shoulder: .152, ...bareLeg,
    torso: b => { const z = (x, y) => zOn(T2, x, y); neck(b); skirt(b, .02, .165, NAVY, .045); b.add('cloth', sph(18), [0, .0, 0], { s: [.126, .05, .1], c: NAVY }); b.add('cloth', loft(T2, { nu: 36, nv: 20 }), [0, 0, 0], { c: PK }); b.add('cloth', loft(T2, { y0: -.025, y1: .03, grow: .005, nu: 48, nv: 3, wob: a => Math.sin(a * 48) * .0015 }), [0, 0, 0], { c: 0xe08f9b });
      collarTie(b, T2, .375, .125); b.add('metal', decalStroke([[0, -.02], [0, .15], [0, .375]], .0065, z, .008), [0, 0, 0], { c: 0xb9b2ac }); b.add('metal', rbox(.012, .028, .008, .003), [0, .355, z(0, .355) + .014], { c: 0xd4d0cc });
      for (const s of [-1, 1]) { b.add('cdouble', decalPoly([[s * .018, .04], [s * .112, .04], [s * .114, .09], [s * .062, .17], [s * .018, .17]], z, .007), [0, 0, 0], { c: 0xe695a1 }); b.add('cloth', strand([[s * .03, .4, z(.03, .4) + .016], [s * .05, .47, z(.05, .47) + .02], [s * .088, .52, .02], [s * .1, .53, -.05], [s * .06, .5, -.125], [0, .485, -.15]], .034, { flat: .75, taper: t => .55 + t * .6, seg: 18 }), [0, 0, 0], { c: 0xf0abb4 }); b.add('cloth', strand([[s * .052, .45, z(.05, .45) + .034], [s * .06, .38, z(.06, .38) + .016], [s * .058, .32, z(.058, .32) + .012]], .0045, { taper: () => 1 }), [0, 0, 0], { c: 0xf5c0c6 }); b.add('cloth', sph(6), [s * .058, .312, z(.058, .312) + .012], { s: [.006, .012, .006], c: 0xd98792 }); } b.add('cloth', sph(16), [0, .47, -.1], { s: [.095, .055, .06], c: 0xe695a1 }); },
    upperArm: b => sleeve(b, 'cloth', PK, .066, .06), foreArm: b => { b.add('cloth', limb([[-.2, .042, .042], [-.17, .058, .058], [-.08, .06, .06], [0, .06, .06], [.035, .05, .05]]), [0, 0, 0], { c: PK }); b.add('cloth', limb([[-.215, .036, .036], [-.205, .041, .041], [-.178, .041, .041]], { nv: 4 }), [0, 0, 0], { c: 0xe08f9b }); b.add('skin', limb([[-.24, .025, .025], [-.18, .028, .028]]), [0, 0, 0], { c: SKIN }); },
    head: b => { schoolHead(b, { brow: 0xb98f4e }); hairCap(b, HC); bangs(b, HC, 8, { len: .068, spread: .92 });
      const wave = (a, len, r, ph, z0 = 0) => { const sx = Math.sin(a), cz = Math.cos(a), pts = [[sx * .07, .175, cz * .07 - .02], [sx * .16, .09, cz * .155 - .02], [sx * .178, -.02, cz * .165 - .02]]; for (let k = 1; k <= 6; k++) { const t = k / 6; pts.push([sx * (.178 + .03 * t) + Math.cos(a) * Math.sin(ph + k * 1.55) * .017, -.02 - len * t, cz * (.165 + .015 * t) - .02 - Math.sin(a) * Math.sin(ph + k * 1.55) * .017 + z0 * t]); } b.add('hair', strand(pts, r, { flat: .68, up: V3(sx, 0, cz), seg: 26, taper: t => t < .8 ? .72 + .35 * t : 1 * Math.pow((1 - t) / .2, .55) }), [0, 0, 0], { c: jitH(HC, .07) }); };
      for (let i = 0; i < 11; i++) { const a = Math.PI * (.56 + .88 * i / 10); wave(a, .3 + .035 * Math.sin(i * 2.1), .042, i * .9); } for (const s of [-1, 1]) { wave(s * 1.42, .27, .034, s, .03); wave(s * 1.12, .2, .02, s * 2, .02); }
      b.push(.158, .058, .075, 1.1); for (let i = 0; i < 5; i++) { const a = i / 5 * TAU; b.add('gloss', sph(10), [Math.cos(a) * .014, Math.sin(a) * .014, .014], { s: [.0105, .0105, .006], c: 0xf6cfc6 }); } b.add('metal', sph(8), [0, 0, .02], { s: .0065, c: 0xe0a94c }); for (const r of [.25, -.1]) b.add('metal', rbox(.062, .007, .007, .003), [-.03, .008 + r * .03, .01], { r: [0, 0, r], c: 0xe2b48a }); b.pop(); b.add('metal', sph(8), [.168, -.082, 0], { s: [.006, .013, .006], c: 0xf1f1f4 }); },
  });
}
function makeNPC2() { // 웨이브 숏컷 · 남색 자켓
  const HC = 0x45302a, TR = 0x6d7078, T2 = TORSO.map(r => [r[0], r[1] + .012, r[2] + .01, r[3], r[4]]);
  return makeHuman({
    shoe: { c: 0x3c8a5e }, shoulder: .158,
    torso: b => { const z = (x, y) => zOn(TORSO, x, y), zj = (x, y) => zOn(T2, x, y); neck(b); b.add('cloth', loft(TORSO, { grow: .006, y1: .5 }), [0, 0, 0], { c: NAVY2 }); b.add('cloth', sph(18), [0, -.02, 0], { s: [.13, .05, .102], c: TR }); collarTie(b, TORSO, .37, .13);
      const J2 = [[-.07, .15, .118, 0, 2.4], ...T2.slice(1, 6), [.505, .078, .064, 0, 2.1], [.525, .06, .056, 0, 2]]; b.add('cdouble', loft(J2, { a0: .4, a1: TAU - .4, grow: .01, nu: 40, nv: 22 }), [0, 0, 0], { c: NAVY });
      for (const s of [-1, 1]) { b.add('cloth', strand([.4, .3, .2, .1, 0, -.07].map(y => { const p = secPt(J2, y, .4, .01); return [s * p.x, y, p.z]; }), .008, { taper: () => 1 }), [0, 0, 0], { c: NAVY }); b.add('cdouble', decalPoly([[s * .058, .5], [s * .085, .475], [s * .098, .43], [s * .082, .42], [s * .092, .405], [s * .052, .26]], (x, y) => zOn(J2, x, y), .02), [0, 0, 0], { c: 0x39425f }); b.add('cdouble', decalPoly([[s * .075, .085], [s * .13, .085], [s * .13, .055], [s * .075, .055]], (x, y) => zOn(J2, x, y), .017), [0, 0, 0], { c: 0x39425f }); }
      for (const y of [.2, .11]) b.add('metal', sph(12), [-.068, y, zOn(J2, .068, y) + .018], { s: [.012, .012, .006], c: 0xe0aa45 }); b.add('cdouble', decalPoly([[.075, .37], [.115, .378], [.115, .362], [.075, .354]], (x, y) => zOn(J2, x, y), .017), [0, 0, 0], { c: 0x39425f }); b.add('cloth', loft(TORSO, { y0: -.0, y1: .045, grow: .009, a0: -.5, a1: .5, nu: 24, nv: 3 }), [0, 0, 0], { c: 0x20263b }); },
    upperArm: b => sleeve(b, 'cloth', NAVY, .058, .052), foreArm: b => { b.add('cloth', limb([[-.195, .044, .044], [-.1, .048, .048], [0, .052, .052], [.035, .044, .044]]), [0, 0, 0], { c: NAVY }); b.add('cloth', cyl(.038, .036, .03, 16), [0, -.203, 0], { c: 0xf7f2ea }); for (const y of [-.175, -.15]) b.add('metal', sph(8), [0, y, -.047], { s: .0085, c: 0xe0aa45 }); },
    thigh: b => b.add('cloth', limb([[-.3, .058, .06], [-.15, .065, .069], [0, .07, .084], [.04, .056, .076]]), [0, 0, 0], { c: TR }), shin: b => { b.add('cloth', limb([[-.275, .05, .054, .004], [-.12, .053, .057], [0, .058, .06], [.035, .05, .052]]), [0, 0, 0], { c: TR }); b.add('cloth', cyl(.038, .038, .06, 14), [0, -.28, 0], { c: 0xf7f2ea }); },
    head: b => { schoolHead(b, { brow: 0x3b2822, lash: false }); hairCap(b, HC, [.166, .17, .163], [0, .038, -.026]); let k = 0;
      const curl = (a, e, l, r, sw) => { const N = V3(Math.sin(a) * Math.cos(e), Math.sin(e), Math.cos(a) * Math.cos(e)), D = V3(0, -1, 0).addScaledVector(N, N.y).normalize(), S = V3().crossVectors(N, D), p = N.clone().multiply(V3(.166, .17, .163)).add(V3(0, .038, -.026)); b.add('hair', strand([p.clone().addScaledVector(D, -l * .5).addScaledVector(N, -.004), p.clone().addScaledVector(S, sw * .02).addScaledVector(N, .02), p.clone().addScaledVector(D, l * .45).addScaledVector(S, -sw * .012).addScaledVector(N, .016), p.clone().addScaledVector(D, l * .75).addScaledVector(S, sw * .02).addScaledVector(N, .03)], r, { flat: .62, up: N, seg: 10, taper: t => t < .5 ? .7 + t * .7 : 1.05 * Math.pow((1 - t) / .5, .6) }), [0, 0, 0], { c: jitH(HC, .1) }); k++; };
      for (const [e, n, l] of [[1.2, 6, .11], [.8, 11, .11], [.38, 14, .11]]) for (let i = 0; i < n; i++) { const a = (i + (e > 1 ? 0 : .5)) / n * TAU; curl(a, e, l, .032, i % 2 ? 1 : -1); } for (let i = 0; i < 9; i++) { const a = Math.PI * (.55 + .9 * i / 8); curl(a, -.08, .1, .03, i % 2 ? 1 : -1); if (i > 0 && i < 8) curl(a, -.5, .08, .026, i % 2 ? -1 : 1); }
      for (let i = 0; i < 7; i++) { const t = i / 6 * 2 - 1, s = t < -.15 ? -1 : 1; b.add('hair', strand([[t * .06 - .02, .2, .07], [t * .1, .175, .13], [t * .135 + s * .01, .11, .155 - Math.abs(t) * .035], [t * .145 + s * .024, .052 + (i % 2) * .012, .158 - Math.abs(t) * .05]], .03, { flat: .6, taper: q => q < .6 ? .75 + q * .4 : Math.pow((1 - q) / .4, .6) }), [0, 0, 0], { c: jitH(HC, .08) }); } },
  });
}
function makeNPC3() { // 단발 · 니트 조끼
  const HC = 0x5a3a2b, WH = 0xf8f3ea;
  return makeHuman({
    shoe: { c: 0x6a6b72 }, shoulder: .15, ...bareLeg,
    torso: b => { neck(b); b.add('cloth', loft(TORSO, { y0: .1 }), [0, 0, 0], { c: WH }); skirt(b, .13, .33, NAVY, .062); b.add('cloth', loft([...TORSO.slice(0, 5), [.468, .108, .08, 0, 2.4], [.5, .07, .06, 0, 2.1]], { y0: .1, y1: .495, grow: .011, nu: 36, nv: 18 }), [0, 0, 0], { c: NAVY2 }); b.add('cloth', loft(TORSO, { y0: .098, y1: .145, grow: .016, nu: 60, nv: 4, wob: a => Math.sin(a * 50) * .0015 }), [0, 0, 0], { c: 0x202740 }); collarTie(b, TORSO, .365, .115);
      const z = (x, y) => zOn(TORSO, x, y); for (const s of [-1, 1]) b.add('cdouble', decalStroke([[s * .056, .51], [s * .036, .435], [0, .36]], .0065, z, .018), [0, 0, 0], { c: 0x1b2136 }); },
    upperArm: b => sleeve(b, 'cloth', WH, .058, .051), foreArm: b => { b.add('cloth', limb([[-.07, .05, .05], [0, .052, .052], [.03, .044, .044]]), [0, 0, 0], { c: WH }); b.add('cloth', limb([[-.1, .046, .046], [-.092, .054, .054], [-.055, .055, .055], [-.045, .047, .047]], { nv: 8 }), [0, 0, 0], { c: 0xfffbf3 }); b.add('skin', limb([[-.225, .025, .025], [-.12, .034, .034], [0, .036, .036]]), [0, 0, 0], { c: SKIN }); },
    head: b => { schoolHead(b, { brow: 0x4a3026 }); hairCap(b, HC); bangs(b, HC, 9, { len: .066, spread: .98 });
      for (let i = 0; i < 15; i++) { const a = Math.PI * (.5 + 1.0 * i / 14), sx = Math.sin(a), cz = Math.cos(a), l = .165 + .008 * Math.sin(i * 2.7); b.add('hair', strand([[sx * .06, .185, cz * .06 - .02], [sx * .158, .1, cz * .152 - .02], [sx * .184, 0, cz * .172 - .02], [sx * .187, -.09, cz * .175 - .018], [sx * .168, -l, cz * .158 - .01]], .041, { flat: .62, up: V3(sx, 0, cz), seg: 16, taper: t => t < .85 ? .7 + .38 * t : 1.02 * Math.pow((1 - t) / .15, .45) }), [0, 0, 0], { c: jitH(HC, .06) }); }
      for (const s of [-1, 1]) b.add('hair', strand([[s * .1, .13, .1], [s * .153, .05, .085], [s * .158, -.05, .07], [s * .142, -.145, .07]], .027, { flat: .6, up: V3(s, 0, .6) }), [0, 0, 0], { c: jitH(HC, .05) }); b.add('metal', sph(8), [.172, -.082, 0], { s: [.006, .013, .006], c: 0xf1f1f4 }); },
  });
}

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
  h.t += dt; h.amt += (clamp(speed / 2.2, 0, 1) - h.amt) * Math.min(1, dt * 9); h.phase += speed * dt * 4.1; const a = h.amt, p = h.phase, s = Math.sin(p), J = h.J, br = Math.sin(h.t * 2.1);
  for (const [k, g] of [['L', 1], ['R', -1]]) { const q = s * g, c = Math.cos(p) * g; J['leg' + k].rotation.x = -q * .58 * a; J['shin' + k].rotation.x = (Math.max(0, c) * .85 + .06) * a; J['foot' + k].rotation.x = (q * .22 - Math.max(0, c) * .3) * a; J['arm' + k].rotation.set(q * .62 * a + br * .018 * (1 - a), 0, g * (.13 + .05 * a + br * .014 * (1 - a))); J['fore' + k].rotation.x = -(.12 + .38 * a + Math.max(0, -q) * .25 * a); }
  h.body.position.y = Math.abs(Math.cos(p)) * .045 * a - .012 * a; h.body.rotation.set(.05 * a, 0, Math.sin(p) * .025 * a); J.torso.rotation.y = s * .09 * a; J.torso.scale.set(1 + br * .006 * (1 - a), 1 + br * .011 * (1 - a), 1 + br * .013 * (1 - a));
  h.look += (look - h.look) * Math.min(1, dt * 3.5); J.head.rotation.set(-.04 * a + br * .014 * (1 - a) + Math.cos(p * 2) * .018 * a, h.look - s * .07 * a, Math.sin(h.t * .9) * .022 * (1 - a));
}
function animCalf(c, dt, speed, look) {
  c.t += dt; c.amt += (clamp(speed / 2, 0, 1) - c.amt) * Math.min(1, dt * 9); c.phase += speed * dt * 6; const a = c.amt, p = c.phase, J = c.J, i = 1 - a, n = Math.sin(c.t * 2.6);
  J.fl.rotation.x = J.br.rotation.x = Math.sin(p) * .6 * a; J.fr.rotation.x = J.bl.rotation.x = -Math.sin(p) * .6 * a; c.body.position.y = Math.abs(Math.sin(p)) * .035 * a; c.body.rotation.set(Math.sin(p * 2) * .025 * a, 0, Math.sin(p) * .035 * a); J.torso.scale.set(1 + n * .008 * i, 1 + n * .012 * i, 1);
  c.lk = (c.lk || 0) + ((look || 0) - (c.lk || 0)) * Math.min(1, dt * 4); J.head.rotation.set(Math.sin(p * 2 + .6) * .06 * a + n * .06 * i, c.lk, Math.sin(c.t * 1.3) * .09 * i); J.head.position.y = .6 + n * .008 * i; J.bell.rotation.x = Math.sin(p * 2) * .12 * a + n * .03 * i; J.tail.rotation.set(-.15 * a, Math.sin(c.t * (2.2 + a * 5)) * .45, 0); const fk = Math.max(0, Math.sin(c.t * 1.1) - .93) * 7; J.earL.rotation.z = Math.sin(p * 2) * .15 * a + Math.sin(c.t * 22) * fk * .5; J.earR.rotation.z = -Math.sin(p * 2) * .15 * a;
}
