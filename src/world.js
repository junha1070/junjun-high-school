// ───────────────────────── 월드 모델링 ─────────────────────────
const LAMPS = [[-15.9, 5.1], [8.4, 7.7], [21.4, 4.6]];
const C = { cream: 0xe9d6b8, trim: 0xd9c3a3, roof: 0xa4553d, roof2: 0xae5e44, brown: 0x8a4f35, wood: 0x7b4a31, dwood: 0x553224, stone: 0xb3a08c, stone2: 0x9d8b7b, iron: 0x3c3a40, steel: 0x4a5a6c, leafP: 0xeaa287, leafO: 0xdf9d52, leafY: 0xd9bd7e, conifer: 0x9a8a5c };
let tiles = [], leaves = [], glows = [], TS = 1, LD = 1, LS = 1; // TS 기와 크기, LD 잎 밀도, LS 잎 크기

function makeMats() {
  const brick = canvas(512, 512, (g, w) => {
    g.fillStyle = css(0xc9a183); g.fillRect(0, 0, w, w); const rows = 14, h = w / rows, bw = w / 6;
    for (let j = 0; j < rows; j++) for (let i = -1; i < 7; i++) { const k = i < 0 ? 5 : i % 6; const col = shade(pick([0xb06545, 0xa75a3e, 0xbb7050, 0xc07a58, 0x9f543b]), .92 + hash2(k, j) * .2); g.fillStyle = css(col); rrect(g, i * bw + (j % 2) * bw / 2 + 2, j * h + 2, bw - 4, h - 4, 5); g.fill(); g.fillStyle = 'rgba(255,220,190,.13)'; g.fillRect(i * bw + (j % 2) * bw / 2 + 6, j * h + 4, bw - 12, 4); }
  });
  const brickB = canvas(512, 512, (g, w) => { g.fillStyle = '#333'; g.fillRect(0, 0, w, w); const rows = 14, h = w / rows, bw = w / 6; for (let j = 0; j < rows; j++) for (let i = -1; i < 7; i++) { g.fillStyle = '#aaa'; rrect(g, i * bw + (j % 2) * bw / 2 + 3, j * h + 3, bw - 6, h - 6, 6); g.fill(); g.fillStyle = '#ddd'; rrect(g, i * bw + (j % 2) * bw / 2 + 7, j * h + 7, bw - 14, h - 14, 6); g.fill(); } });
  const blot = canvas(256, 256, (g, w) => { g.fillStyle = '#f6efe4'; g.fillRect(0, 0, w, w); for (let i = 0; i < 260; i++) { const x = rand(0, w), y = rand(0, w), r = rand(8, 34); for (const ox of [-w, 0, w]) for (const oy of [-w, 0, w]) { const G = g.createRadialGradient(x + ox, y + oy, 0, x + ox, y + oy, r); const c = i % 2 ? '255,255,255' : '200,165,130'; G.addColorStop(0, `rgba(${c},.16)`); G.addColorStop(1, `rgba(${c},0)`); g.fillStyle = G; g.fillRect(x + ox - r, y + oy - r, r * 2, r * 2); } } });
  const grain = canvas(256, 256, (g, w) => { g.fillStyle = '#fff'; g.fillRect(0, 0, w, w); for (let i = 0; i < 150; i++) { g.strokeStyle = `rgba(80,40,20,${rand(.05, .2)})`; g.lineWidth = rand(1, 3); const y = rand(0, w); g.beginPath(); g.moveTo(0, y); g.bezierCurveTo(w / 3, y + rand(-6, 6), w * 2 / 3, y + rand(-6, 6), w, y); g.stroke(); } });
  const glow = canvas(64, 128, (g, w, h) => { const G = g.createRadialGradient(w / 2, h * .55, 2, w / 2, h * .55, h * .62); G.addColorStop(0, '#ffeeb0'); G.addColorStop(.5, '#fdd078'); G.addColorStop(1, '#e39a45'); g.fillStyle = G; g.fillRect(0, 0, w, h); });
  const awn = o => tex(o, { rep: true });
  return {
    clay: clay(), brick: clay({ map: awn(brick), bumpMap: tex(brickB, { rep: true, srgb: false }), bumpScale: 1.2, roughness: .8 }),
    stucco: clay({ map: awn(blot), roughness: .85 }), stone: clay({ map: awn(blot), roughness: .85 }), wood: clay({ map: awn(grain), roughness: .75 }),
    rock: clay({ map: awn(blot), roughness: .9, fade: false }), base: clay({ fade: false, roughness: .85 }),
    glow: new THREE.MeshBasicMaterial({ vertexColors: true, map: tex(glow), toneMapped: false }),
    glass: new THREE.MeshStandardMaterial({ vertexColors: true, transparent: true, opacity: .32, roughness: .08, metalness: .1, depthWrite: false, side: THREE.DoubleSide }),
    double: clay({ side: THREE.DoubleSide }), tile: clay({ side: THREE.DoubleSide, roughness: .7 }), leaf: clay({ side: THREE.DoubleSide, sway: .025, roughness: .75, rim: .6 }), grass: clay({ side: THREE.DoubleSide, sway: .02, fade: false }),
  };
}

const TILE = (() => { // 앞이 살짝 넓은 반원 기와
  const rows = [], n = 6, L = .46; for (const [z, r, y] of [[-L / 2, .135, -.02], [L / 2, .165, .035]]) { const row = []; for (let i = 0; i <= n; i++) { const a = Math.PI - i / n * Math.PI; row.push(V3(Math.cos(a) * r, y + Math.sin(a) * r * .72, z)); } rows.push(row); }
  const lip = rows[1].map(p => p.clone().multiplyScalar(1).add(V3(0, -.05 * Math.sign(p.y > .05), -.01))); rows.push(lip);
  return gridGeo(rows, false, true);
})();
const LEAF = (() => { const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute([0, .1, 0, 0, -.02, .55, .34, 0, .1, .22, 0, -.4, -.22, 0, -.4, -.34, 0, .1], 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute([0, 1, 0, 0, .9, .45, .5, .86, .1, .3, .86, -.4, -.3, .86, -.4, -.5, .86, .1], 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(new Array(12).fill(0), 2)); g.setIndex([0, 1, 2, 0, 2, 3, 0, 3, 4, 0, 4, 5, 0, 5, 1]); return g; })();

function roofFace(b, top, down, nrm, L, wT, wB, col) {
  const D = down.clone().normalize(), N = nrm.clone().normalize(), X = V3().crossVectors(N, D), M = b.top(), rows = Math.max(1, Math.round(L / (.35 * TS))), dl = L / rows;
  for (let j = 0; j < rows; j++) {
    const t = (j + .5) / rows, w = lerp(wT, wB, t), n = Math.max(1, Math.round(w / (.31 * TS))), dx = w / n;
    for (let i = 0; i < n; i++) {
      const p = top.clone().addScaledVector(D, (j + .5) * dl).addScaledVector(X, (i + .5) * dx - w / 2).addScaledVector(N, .07);
      const m = new THREE.Matrix4().makeBasis(X.clone().multiplyScalar(dx / .31), N.clone().multiplyScalar(TS), D.clone().multiplyScalar(TS)).setPosition(p); tiles.push([M.clone().multiply(m), jit(col, .13)]);
    }
  }
}
function gableRoof(b, { x = 0, z = 0, y, len, half, rise, axis = 'x', over = .32, end = .3, col = C.roof, wall = 'stucco', wc = 0xffffff, wuv = 2, barge = C.trim }) {
  b.push(x, y, z, axis === 'x' ? 0 : Math.PI / 2); // 로컬: 용마루가 X축
  const k = (half + over) / half, L = Math.hypot(half, rise) * k, sh = new THREE.Shape(); sh.moveTo(-half, 0); sh.lineTo(half, 0); sh.lineTo(0, rise); sh.closePath();
  b.add(wall, extr(sh, len), [-len / 2, 0, 0], { r: [0, Math.PI / 2, 0], c: wc, wuv });
  for (const s of [1, -1]) {
    const D = V3(0, -rise, s * half).normalize(), N = V3(0, half, s * rise).normalize(), X = V3().crossVectors(N, D), top = V3(0, rise + .06, 0), mid = top.clone().addScaledVector(D, L / 2);
    b.add('clay', rbox(len + end * 2, .12, L, .04), [0, 0, 0], { m: new THREE.Matrix4().makeBasis(X, N, D).setPosition(mid.clone().addScaledVector(N, -.02)), c: shade(col, .55) });
    roofFace(b, top, D, N, L, len + end * 2, len + end * 2, col);
    for (const e of [1, -1]) b.add('clay', rbox(.1, .2, L + .05, .03), [0, 0, 0], { m: new THREE.Matrix4().makeBasis(X, N, D).setPosition(mid.clone().add(V3(e * (len / 2 + end), 0, 0)).addScaledVector(N, -.05)), c: barge });
  }
  const n = Math.round((len + end * 2) / .42), d = (len + end * 2) / n; for (let i = 0; i < n; i++) b.add('clay', cyl(.13, .15, d * 1.08, 8), [-(len / 2 + end) + (i + .5) * d, rise + .13, 0], { r: [0, 0, Math.PI / 2], c: jit(col, .12) });
  b.pop();
}
function win(b, x, y, z, ry, w, h, { arch = false, frame = C.cream, nx = 2, ny = 3, sill = true, shutter } = {}) {
  b.push(x, y, z, ry);
  if (arch) { b.add('clay', extr(archShape(w + .24, h + .14), .08, .03), [0, -.02, -.02], { c: frame }); const s = new THREE.ShapeGeometry(archShape(w, h), 10); const P = s.attributes.position, T = s.attributes.uv; for (let i = 0; i < P.count; i++) T.setXY(i, P.getX(i) / w + .5, P.getY(i) / h); b.add('glow', s, [0, .03, .1]); }
  else { b.add('clay', rbox(w + .26, h + .26, .14, .04), [0, h / 2, .02], { c: frame }); b.add('glow', box(w, h, .02), [0, h / 2, .1]); }
  for (let i = 1; i < nx; i++) b.add('clay', rbox(.045, h - .02, .05, .015), [-w / 2 + w * i / nx, h / 2, .12], { c: frame });
  for (let i = 1; i < ny; i++) b.add('clay', rbox(w, .045, .05, .015), [0, h * i / ny, .12], { c: frame });
  if (sill) b.add('clay', rbox(w + .42, .1, .26, .03), [0, -.14, .09], { c: shade(frame, .93) });
  if (shutter) for (const s of [-1, 1]) b.add('wood', rbox(.24, h + .1, .07, .02), [s * (w / 2 + .28), h / 2, .06], { c: shutter });
  b.pop();
}
function lantern(b, x, y, z, s = 1) {
  b.push(x, y, z); b.add('clay', cyl(.13 * s, .09 * s, .05 * s, 6), [0, 0, 0], { c: C.iron }); b.add('glow', cyl(.14 * s, .1 * s, .3 * s, 6), [0, .17 * s, 0], { c: 0xffe2a0 });
  for (let i = 0; i < 6; i++) { const a = i / 6 * TAU; b.add('clay', cyl(.012 * s, .012 * s, .32 * s, 4), [Math.sin(a) * .13 * s, .17 * s, Math.cos(a) * .13 * s], { c: C.iron }); }
  b.add('clay', cyl(.03 * s, .2 * s, .13 * s, 6), [0, .39 * s, 0], { c: C.iron }); b.add('clay', sph(8), [0, .48 * s, 0], { s: .035 * s, c: C.iron });
  const p = V3(0, .18 * s, 0).applyMatrix4(b.top()); glows.push([p, 1.5 * s]); b.pop();
}
function door(b, x, y, z, ry, w, h, col, { arch = false, trim = C.cream } = {}) {
  b.push(x, y, z, ry);
  if (arch) { b.add('clay', extr(archShape(w + .32, h + .16), .1, .04), [0, 0, -.02], { c: trim }); b.add('wood', extr(archShape(w, h), .08, .01), [0, 0, .06], { c: col }); }
  else { b.add('clay', rbox(w + .28, h + .14, .16, .04), [0, h / 2 + .05, .02], { c: trim }); b.add('wood', rbox(w, h, .1, .03), [0, h / 2, .08], { c: col }); }
  for (let i = 1; i < 5; i++) b.add('clay', box(.018, h * .84, .012), [-w / 2 + w * i / 5, h * .43, .145], { c: shade(col, .6) });
  b.add('clay', sph(8), [w * .34, h * .45, .17], { s: .045, c: 0xd9a441 }); b.pop();
}
function leafBall(cx, cy, cz, r, col, dens = 1, size = 1) { // 잎이 겹겹이 붙은 둥근 수관
  const n = Math.round(150 * r * r * dens * LD + 24 * LD), M = new THREE.Matrix4();
  for (let i = 0; i < n; i++) {
    const y = 1 - (i + .5) / n * 1.86, a = i * 2.399963, q = Math.sqrt(Math.max(0, 1 - y * y)), N = V3(Math.cos(a) * q, y, Math.sin(a) * q), D = V3(0, -1, 0).addScaledVector(N, y).add(V3(N.x * .02 + 1e-4, 0, N.z * .02)).normalize();
    const N2 = N.clone().addScaledVector(D, -.32).add(V3(rand(-.12, .12), rand(-.12, .12), rand(-.12, .12))).normalize(), X = V3().crossVectors(N2, D).normalize(), D2 = V3().crossVectors(X, N2), s = rand(.4, .52) * size * LS * Math.min(1, .55 + r * .45);
    M.makeBasis(X.multiplyScalar(s), N2.multiplyScalar(s), D2.multiplyScalar(s)).setPosition(cx + N.x * r * rand(.96, 1.05), cy + N.y * r * .94, cz + N.z * r * rand(.96, 1.05));
    leaves.push([M.clone(), jit(shade(col, .86 + .2 * (y * .5 + .5)), .1)]);
  }
}
function tree(b, x, z, y, s, col, fruit) {
  colC(x, z, .34 * s + .06);
  const R = .24 * s; b.add('wood', strand([[x, y - .1, z], [x + .05 * s, y + .7 * s, z], [x - .04 * s, y + 1.6 * s, z + .03], [x, y + 2.5 * s, z]], R, { taper: t => 1.25 - t * .7 + Math.pow(1 - t, 6) * .6, rad: 9 }), [0, 0, 0], { c: C.wood });
  for (let i = 0; i < 5; i++) { const a = i / 5 * TAU + x; b.add('wood', strand([[x, y + .22 * s, z], [x + Math.cos(a) * .3 * s, y + .06, z + Math.sin(a) * .3 * s], [x + Math.cos(a) * .55 * s, y - .06, z + Math.sin(a) * .55 * s]], R * .5, { taper: t => 1 - t * .7, seg: 5, rad: 6 }), [0, 0, 0], { c: C.wood }); }
  for (const a of [.6, 2.7, 4.6]) b.add('wood', strand([[x, y + 1.4 * s, z], [x + Math.cos(a) * .4 * s, y + 1.9 * s, z + Math.sin(a) * .4 * s], [x + Math.cos(a) * .9 * s, y + 2.4 * s, z + Math.sin(a) * .9 * s]], R * .5, { taper: t => 1 - t * .5, seg: 6, rad: 6 }), [0, 0, 0], { c: C.wood });
  const balls = TBALL;
  for (const [dx, dy, dz, r] of balls) { const p = [x + dx * s, y + dy * s, z + dz * s]; b.add('clay', sph(12), p, { s: r * s * .96, c: shade(col, .72) }); leafBall(...p, r * s, col); }
  if (fruit) treeFruit(b, x, z, y, s, fruit);
}
const TBALL = [[0, 3.7, 0, .98], [.86, 2.75, .25, .84], [-.82, 2.8, .3, .86], [.1, 2.65, .86, .82], [-.1, 2.75, -.85, .85], [.5, 3.2, -.45, .7], [-.55, 3.25, -.3, .72]];
function treeFruit(b, x, z, y, s, fruit) {
  const balls = TBALL; for (const [k, da, e] of [[1, .5, .15], [1, -.5, .5], [2, .3, .3], [2, -.6, 0], [3, .45, .2], [3, -.35, .45], [4, .2, .3], [0, 1.2, .1], [0, 2.4, .25], [0, 4.4, .15]]) { const [bx, by, bz, r] = balls[k], a = (k ? Math.atan2(bz, bx) : 0) + da, q = r * 1.03, p = [x + (bx + Math.cos(a) * Math.cos(e) * q) * s, y + (by + Math.sin(e) * q) * s, z + (bz + Math.sin(a) * Math.cos(e) * q) * s]; b.add('clay', sph(14), p, { s: [.2 * s, .18 * s, .2 * s], c: fruit }); b.add('clay', cyl(.015, .02, .12), [p[0], p[1] + .2 * s, p[2]], { c: C.dwood }); }
}
function conifer(b, x, z, y, s) {
  colC(x, z, .4); b.add('wood', cyl(.16 * s, .24 * s, 1.2 * s, 9), [x, y + .5 * s, z], { c: C.wood });
  for (let k = 0; k < 5; k++) { const r = (1.35 - k * .25) * s, yy = y + (1.15 + k * .62) * s; b.add('clay', cyl(.05, r * .82, .95 * s, 12), [x, yy + .3 * s, z], { c: shade(C.conifer, .75) }); const n = Math.round(22 * r + 6); for (let j = 0; j < 2; j++) for (let i = 0; i < n; i++) { const a = (i + j * .5) / n * TAU, q = r * (1 - j * .32), N = V3(Math.cos(a) * .6, .8, Math.sin(a) * .6), D = V3(Math.cos(a) * .8, -.6, Math.sin(a) * .8), X = V3().crossVectors(N, D), S = .46 * s; leaves.push([new THREE.Matrix4().makeBasis(X.multiplyScalar(S), N.multiplyScalar(S), D.multiplyScalar(S)).setPosition(x + Math.cos(a) * q * .82, yy + j * .3 * s - .05, z + Math.sin(a) * q * .82), jit(C.conifer, .12)]); } }
}
function bush(b, x, z, y, r, col, flower, solid = true) {
  if (solid) colC(x, z, r * .85);
  for (const [dx, dz, k, h] of [[0, 0, 1, .55], [.5, .2, .7, .4], [-.5, .1, .72, .42]]) { const p = [x + dx * r, y + h * r, z + dz * r]; b.add('clay', sph(10), p, { s: r * k * .8, c: shade(col, .7) }); leafBall(...p, r * k * .84, col, 1.5, .62); if (flower) for (let i = 0; i < 8; i++) { const a = rand(0, TAU), e = rand(.2, 1.2); b.add('clay', sph(7), [p[0] + Math.cos(a) * Math.cos(e) * r * k * .92, p[1] + Math.sin(e) * r * k * .9, p[2] + Math.sin(a) * Math.cos(e) * r * k * .92], { s: rand(.05, .08), c: pick(flower) }); } }
}
function flowerbed(b, x, z, y, w, d, cols) {
  colB(x, z, w / 2, d / 2); b.add('stone', rbox(w, .26, d, .07), [x, y + .1, z], { c: C.stone, wuv: 2 }); b.add('clay', rbox(w - .2, .1, d - .2, .04), [x, y + .24, z], { c: 0x6b4130 });
  const n = Math.round(w * d * 16); for (let i = 0; i < n; i++) { const px = x + rand(-.5, .5) * (w - .34), pz = z + rand(-.5, .5) * (d - .34), h = rand(.18, .38); b.add('clay', cyl(.012, .016, h, 4), [px, y + .26 + h / 2, pz], { c: 0x7f8a4a }); b.add('clay', sph(7), [px, y + .26 + h, pz], { s: [.085, .06, .085], c: pick(cols) }); b.add('clay', sph(5), [px + .06, y + .32, pz], { s: [.09, .04, .06], c: 0x8f9450 }); }
}
function bench(b, x, z, y, ry) {
  colB(x, z, .95, .36, ry); b.push(x, y, z, ry);
  for (let i = 0; i < 3; i++) b.add('wood', rbox(1.8, .06, .15, .025), [0, .46, -.14 + i * .17], { c: jit(0x9a623f, .06) });
  for (let i = 0; i < 3; i++) b.add('wood', rbox(1.8, .13, .05, .02), [0, .64 + i * .16, -.26 - i * .04], { c: jit(0x9a623f, .06), r: [-.18, 0, 0] });
  for (const s of [-.75, .75]) { b.add('clay', rbox(.07, .46, .07, .02), [s, .23, .2], { c: C.iron }); b.add('clay', rbox(.07, 1.05, .07, .02), [s, .52, -.27], { c: C.iron, r: [-.14, 0, 0] }); b.add('clay', rbox(.07, .05, .5, .02), [s, .68, -.02], { c: C.iron }); } b.pop();
}
function planter(b, x, z, y, cols, s = 1) { colC(x, z, .3 * s); b.add('clay', cyl(.3 * s, .22 * s, .42 * s, 12), [x, y + .21 * s, z], { c: 0xb8694a }); b.add('clay', cyl(.33 * s, .33 * s, .08 * s, 12), [x, y + .42 * s, z], { c: 0xc67a58 }); bush(b, x, z, y + .38 * s, .32 * s, 0x9a9a55, cols, false); }
function noticeboard(b, x, z, y) {
  colB(x, z, .85, .16); b.push(x, y, z); for (const s of [-.72, .72]) b.add('wood', rbox(.12, 1.65, .12, .03), [s, .82, 0], { c: C.wood });
  b.add('wood', rbox(1.5, .95, .1, .03), [0, 1.08, 0], { c: 0x8f5a3c }); b.add('clay', box(1.28, .74, .02), [0, 1.08, .055], { c: 0xd9b68a });
  for (const [px, py, w, h, c, r] of [[-.38, 1.18, .34, .42, 0xf4ead6, .04], [.05, 1.12, .3, .36, 0xf0dcc0, -.05], [.42, 1.2, .3, .3, 0xe9c9b4, .03], [.4, .87, .32, .22, 0xf4ead6, 0], [-.36, .84, .26, .18, 0xdfe0c8, -.03]]) { b.add('clay', box(w, h, .012), [px, py, .072], { c, r: [0, 0, r] }); b.add('clay', sph(6), [px, py + h / 2 - .04, .085], { s: .02, c: 0xc0463c }); for (let i = 0; i < 3; i++) b.add('clay', box(w * .66, .014, .004), [px, py + h * .12 - i * .06, .08], { c: 0xa99681, r: [0, 0, r] }); }
  for (const s of [1, -1]) { const N = V3(0, .9, s * .43).normalize(), D = V3(0, -.43, s * .9).normalize(); b.add('clay', rbox(1.8, .06, .4, .02), [0, 1.72, s * .17], { r: [s * .45, 0, 0], c: C.brown }); roofFace(b, V3(0, 1.8, 0), D, N, .42, 1.8, 1.8, C.roof); } b.pop();
}
function stoneWall(b, path, y, h, { col = true, rows = 3, th = .42, cap = true } = {}) {
  for (let i = 0; i < path.length - 1; i++) {
    const [ax, az] = path[i], [bx, bz] = path[i + 1], L = Math.hypot(bx - ax, bz - az), ry = -Math.atan2(bz - az, bx - ax), rh = h / rows;
    if (col) colS(ax, az, bx, bz, th / 2 + .05);
    for (let r = 0; r < rows; r++) { const o = (r % 2) * .5; b.add('stone', rbox(L * rand(.94, 1.04), rh * .97, th + rand(-.04, .05), .06), [lerp(ax, bx, .5 + o * .8 - .2), y + (r + .5) * rh, lerp(az, bz, .5 + o * .8 - .2)], { r: [0, ry + rand(-.03, .03), 0], c: jit(pick([C.stone, C.stone2, 0xc0ad97]), .1), wuv: 2 }); }
    if (cap) b.add('stone', rbox(L * 1.06, .13, th + .16, .05), [(ax + bx) / 2, y + h + .05, (az + bz) / 2], { r: [0, ry, 0], c: jit(0xcbb9a2, .07), wuv: 2 });
  }
}
function picket(b, pts, y = 0) {
  for (let i = 0; i < pts.length - 1; i++) { const [ax, az] = pts[i], [bx, bz] = pts[i + 1], L = Math.hypot(bx - ax, bz - az), ry = -Math.atan2(bz - az, bx - ax), n = Math.round(L / .27); colS(ax, az, bx, bz, .1);
    for (const h of [.25, .52]) b.add('clay', rbox(L, .06, .05, .02), [(ax + bx) / 2, y + h, (az + bz) / 2], { r: [0, ry, 0], c: 0xd8c8b0 });
    for (let k = 0; k <= n; k++) { const t = k / n, p = [lerp(ax, bx, t), y, lerp(az, bz, t)], c = jit(0xe6d8c2, .05); b.add('clay', rbox(.14, .66, .06, .025), [p[0], y + .33, p[2]], { r: [0, ry, 0], c }); b.add('clay', cyl(.001, .1, .13, 4), [p[0], y + .71, p[2]], { r: [0, ry + Math.PI / 4, 0], s: [1, 1, .6], c }); } }
}
function railing(b, xa, xb) { // 방파제 위 나무 난간
  const n = Math.max(1, Math.round((xb - xa) / 1.45)); let pv = null;
  for (let i = 0; i <= n; i++) { const x = lerp(xa, xb, i / n), z = wallZ(x) - .22; b.add('wood', rbox(.2, 1, .2, .05), [x, .48, z], { c: jit(0x8b5638, .08) }); b.add('wood', sph(8), [x, .99, z], { s: [.12, .06, .12], c: 0x9c6645 });
    if (pv) { const L = Math.hypot(x - pv[0], z - pv[1]), ry = -Math.atan2(z - pv[1], x - pv[0]); for (const h of [.38, .74]) b.add('wood', rbox(L, .11, .08, .03), [(x + pv[0]) / 2, h, (z + pv[1]) / 2], { r: [0, ry, 0], c: jit(0x9a6342, .07) }); colS(pv[0], pv[1], x, z, .12); } pv = [x, z]; }
}
function chimney(b, x, y, z, h, brick) { b.add(brick ? 'brick' : 'stone', rbox(.62, h, .62, .04), [x, y + h / 2, z], { c: brick ? 0xffffff : C.stone, wuv: 1.6 }); b.add('stone', rbox(.8, .16, .8, .05), [x, y + h, z], { c: 0xc4b09a, wuv: 2 }); b.add('clay', cyl(.17, .2, .26, 10), [x, y + h + .2, z], { c: 0xa85c40 }); }
function houseShell(b, w, d, h, wc) {
  b.add('stucco', rbox(w, h, d, .06), [0, h / 2, 0], { c: wc, wuv: 3 }); const n = m => Math.round(m / .55);
  for (const s of [1, -1]) { for (let i = 0; i < n(w); i++) b.add('stone', rbox(w / n(w) * .96, rand(.34, .46), .16, .06), [-w / 2 + (i + .5) * w / n(w), .2, s * (d / 2 + .02)], { c: jit(C.stone, .1), wuv: 2 }); for (let i = 0; i < n(d); i++) b.add('stone', rbox(.16, rand(.34, .46), d / n(d) * .96, .06), [s * (w / 2 + .02), .2, -d / 2 + (i + .5) * d / n(d)], { c: jit(C.stone, .1), wuv: 2 }); }
  for (const sx of [1, -1]) for (const sz of [1, -1]) for (let y = .5; y < h - .15; y += .36) { const q = Math.round(y / .36) % 2; b.add('stone', rbox(q ? .42 : .28, .32, q ? .28 : .42, .05), [sx * (w / 2 - (q ? .15 : .08)), y + .1, sz * (d / 2 - (q ? .08 : .15))], { c: jit(0xc9b59c, .08), wuv: 2 }); }
}

// ── 학교 본관 ──
function buildSchool(b) {
  const EY = 5.7, P = (x0, x1, z0, z1, h, solid = true) => { const w = x1 - x0, d = z1 - z0, cx = (x0 + x1) / 2, cz = (z0 + z1) / 2; if (solid) colB(cx, cz, w / 2 + .05, d / 2 + .05);
    b.add('brick', box(w, h, d), [cx, h / 2, cz], { wuv: 1.55 }); b.add('stone', rbox(w + .22, .5, d + .22, .08), [cx, .22, cz], { c: 0xc6b094, wuv: 2 }); b.add('stone', rbox(w + .16, .2, d + .16, .05), [cx, 2.95, cz], { c: C.cream, wuv: 2 }); b.add('stone', rbox(w + .24, .22, d + .24, .06), [cx, h - .08, cz], { c: C.cream, wuv: 2 });
    for (const x of [x0, x1]) for (const z of [z0, z1]) for (let y = .55, k = 0; y < h - .3; y += .4, k++) b.add('stone', rbox(k % 2 ? .6 : .42, .36, k % 2 ? .42 : .6, .04), [x + (x === x0 ? .13 : -.13), y + .12, z + (z === z0 ? .13 : -.13)], { c: jit(0xdcc6a6, .06), wuv: 2 }); };
  b.push(0, H, 0);
  P(-6, 9, -26.6, -21, EY); P(-10.6, -5.6, -27.2, -17.2, EY); P(8.6, 13.6, -27.2, -17.2, EY); P(-1.5, 4.5, -26, -20, 6.1);
  gableRoof(b, { x: 1.5, z: -23.8, y: EY, len: 15, half: 2.8, rise: 2.1, axis: 'x', wall: 'brick', wuv: 1.55 });
  for (const x of [-8.1, 11.1]) { gableRoof(b, { x, z: -22.2, y: EY, len: 10, half: 2.5, rise: 2, axis: 'z', wall: 'stucco', wc: C.cream }); b.push(x, EY + .82, -17.17); b.add('clay', new THREE.TorusGeometry(.34, .07, 8, 20), [0, 0, 0], { c: 0xc3a988 }); b.add('clay', cyl(.32, .32, .04, 20), [0, 0, 0], { r: [Math.PI / 2, 0, 0], c: 0x9b6a4f }); for (const r of [0, Math.PI / 2]) b.add('clay', rbox(.6, .05, .05, .02), [0, 0, .03], { r: [0, 0, r], c: C.cream }); b.pop(); }
  gableRoof(b, { x: 1.5, z: -23, y: 6.1, len: 6, half: 3, rise: 2.2, axis: 'z', wall: 'stucco', wc: C.cream });
  const clock = (x, y, z, ry, r) => { b.push(x, y, z, ry); b.add('clay', cyl(r * 1.18, r * 1.18, .1, 28), [0, 0, 0], { r: [Math.PI / 2, 0, 0], c: 0xb08a5e }); b.add('glow', cyl(r, r, .12, 28), [0, 0, .01], { r: [Math.PI / 2, 0, 0], c: 0xfff3d8 }); for (let i = 0; i < 12; i++) { const a = i / 12 * TAU; b.add('clay', box(.03, i % 3 ? .06 : .12, .02), [Math.sin(a) * r * .82, Math.cos(a) * r * .82, .08], { r: [0, 0, -a], c: 0x4a3128 }); } b.add('clay', rbox(.045, r * .55, .02, .008), [-r * .2, r * .13, .09], { r: [0, 0, 1], c: 0x3a2620 }); b.add('clay', rbox(.035, r * .78, .02, .008), [0, r * .36, .1], { c: 0x3a2620 }); b.add('clay', sph(8), [0, 0, .1], { s: .045, c: 0x3a2620 }); b.pop(); };
  clock(1.5, 7.05, -19.95, 0, .5);
  // 시계탑
  b.push(1.5, 0, -23.4); b.add('stucco', rbox(2.9, .7, 2.9, .08), [0, 8.35, 0], { c: 0xdcc5a2, wuv: 3 }); b.add('stucco', rbox(2.2, 2.6, 2.2, .06), [0, 9.8, 0], { c: C.cream, wuv: 3 }); b.add('clay', rbox(2.65, .22, 2.65, .06), [0, 11.1, 0], { c: 0xd3b995 }); b.add('clay', rbox(2.5, .14, 2.5, .05), [0, 8.78, 0], { c: 0xc9ad88 });
  for (let i = 0; i < 4; i++) { const a = i * Math.PI / 2; clock(Math.sin(a) * 1.12, 10.05, Math.cos(a) * 1.12, a, .62); const D = V3(Math.sin(a) * 1.55, -2.1, Math.cos(a) * 1.55), N = V3(Math.sin(a) * 2.1, 1.55, Math.cos(a) * 2.1); roofFace(b, V3(0, 13.3, 0), D, N, 2.6, .1, 3.1, C.roof); for (const s of [-1, 1]) b.add('stone', rbox(.2, 2.1, .2, .04), [s * 1.06, 9.9, (i < 2 ? 1 : -1) * 1.06], { c: 0xd5bf9f, wuv: 2 }); b.add('clay', strand([[0, 13.32, 0], [Math.sin(a + .785) * 1.1, 12.3, Math.cos(a + .785) * 1.1], [Math.sin(a + .785) * 2.18, 11.2, Math.cos(a + .785) * 2.18]], .11, { taper: () => 1, seg: 4, rad: 6 }), [0, 0, 0], { c: C.roof2 }); }
  b.add('clay', cyl(.02, 2.12, 2.05, 4), [0, 12.25, 0], { r: [0, Math.PI / 4, 0], c: shade(C.roof, .6) }); b.add('clay', cyl(.02, .06, 1.1, 8), [0, 13.85, 0], { c: 0x6b4636 }); b.add('clay', sph(10), [0, 13.5, 0], { s: .12, c: 0xc99a4c }); b.pop();
  // 창문
  for (const y of [.85, 3.5]) { const w = .78, h = 1.42;
    for (const x of [-9.25, -6.95, 9.95, 12.25]) win(b, x, y, -17.18, 0, w, h);
    for (const x of [-4.75, -2.7, 5.7, 7.6]) win(b, x, y, -20.98, 0, w, h);
    for (const z of [-25.6, -23.6, -21.2, -19]) { win(b, -10.62, y, z, -Math.PI / 2, w, h); win(b, 13.62, y, z, Math.PI / 2, w, h); }
    win(b, -5.58, y, -19, Math.PI / 2, w, h); win(b, 8.58, y, -19, -Math.PI / 2, w, h);
    for (const x of [-8.1, -4, -1, 4, 7, 11.1]) win(b, x, y, x < -6 || x > 9 ? -27.2 : -26.62, Math.PI, w, h); }
  for (const x of [0, 1.5, 3]) win(b, x, 3.45, -19.98, 0, .74, 1.75, { arch: true });
  // 현관
  b.add('stone', extr(archShape(2.5, 2.85), .34, .05), [1.5, 0, -20.1], { c: 0xd9c4a4, wuv: 2 }); door(b, 1.5, .2, -19.86, 0, 1.6, 2.25, 0x7a4630, { arch: true, trim: 0xb59b7d }); b.add('clay', box(.03, 2.1, .03), [1.5, 1.25, -19.7], { c: 0x4d2a1e });
  b.add('stone', rbox(3.2, .16, 1.3, .06), [1.5, .06, -19.3], { c: 0xcdb99f, wuv: 2 }); b.add('stone', rbox(2.6, .16, .8, .06), [1.5, .18, -19.5], { c: 0xd6c3aa, wuv: 2 }); colB(1.5, -19.55, 1.35, .45);
  for (const x of [-.35, 3.35]) { b.add('clay', rbox(.07, .07, .3, .02), [x, 2.55, -19.85], { c: C.iron }); lantern(b, x, 2.1, -19.62, 1); }
  b.pop();
  // 앞마당
  bench(b, -3.7, -20.25, H, 0); bench(b, 6.7, -20.25, H, 0); planter(b, -1.3, -19.3, H, [0xe79aa0, 0xf4d9b0]); planter(b, 4.3, -19.3, H, [0xe79aa0, 0xf4d9b0]);
  noticeboard(b, -6.3, -14.9, H); noticeboard(b, -3.7, -14.7, H);
  flowerbed(b, -8.1, -16.5, H, 4.4, .8, [0xe7a3a8, 0xf3d6b0, 0xd97f79, 0xf0eadc]); flowerbed(b, 11, -14.7, H, 6, 1, [0xe7a3a8, 0xc79ac0, 0xf3d6b0, 0xd97f79, 0xf0eadc]); flowerbed(b, 11.1, -16.6, H, 4, .7, [0xf0b98a, 0xe7a3a8, 0xf0eadc]);
  bush(b, -14.2, -18.4, H, .62, C.leafO); bush(b, 16.6, -16.9, H, .6, C.leafO); bush(b, 15.8, -15.7, H, .5, 0xd98f5f); bush(b, -12.9, -16.3, H, .5, 0xd98f5f);
  tree(b, -13.3, -23.5, H, 1, C.leafP); tree(b, 16.2, -20.2, H, 1.05, C.leafP); tree(b, 16, -25.6, H, 1.12, C.leafY);
  stoneWall(b, YARDWALL_L, H, .92); stoneWall(b, YARDWALL_R, H, .92);
  // 정문
  for (const x of [GATE.x0, GATE.x1]) { colB(x, GATE.z, .42, .42); b.add('brick', rbox(.8, 1.75, .8, .04), [x, H + .87, GATE.z], { wuv: 1.55 }); b.add('stone', rbox(.92, .24, .92, .05), [x, H + .12, GATE.z], { c: C.stone, wuv: 2 }); b.add('stone', rbox(1, .18, 1, .06), [x, H + 1.8, GATE.z], { c: C.cream, wuv: 2 }); lantern(b, x, H + 1.92, GATE.z, 1.35); }
  for (const s of [1, -1]) { const x = s > 0 ? GATE.x0 + .44 : GATE.x1 - .44, a = s > 0 ? 1.22 : Math.PI - 1.22; b.push(x, H, GATE.z - .1, a); for (let i = 0; i <= 7; i++) { const t = i / 7, h = 1.35 + Math.sin(t * Math.PI / 2) * .3; b.add('clay', cyl(.025, .025, h, 6), [.06 + t * 1.25, h / 2 + .06, 0], { c: C.iron }); b.add('clay', cyl(.001, .045, .13, 6), [.06 + t * 1.25, h + .12, 0], { c: C.iron }); } for (const h of [.25, .75, 1.3]) b.add('clay', rbox(1.36, .06, .06, .02), [.68, h, 0], { c: C.iron }); b.pop(); colS(x, GATE.z - .1, x + Math.cos(a) * 1.32, GATE.z - .1 - Math.sin(a) * 1.32, .07); }
}

// ── 마을 ──
function buildVillage(b) {
  // 왼쪽 소형 주택 + 감나무 + 울타리
  colB(-18.6, 1.5, 2.2, 2.05); b.push(-18.6, 0, 1.5); houseShell(b, 4.2, 3.9, 2.6, 0xead8bb); gableRoof(b, { y: 2.6, len: 3.9, half: 2.1, rise: 1.75, axis: 'z', col: C.roof, wc: 0xead8bb, wuv: 3, barge: C.brown, over: .4 });
  door(b, .75, .08, 1.96, 0, .95, 1.9, 0x8d5636); b.add('stone', rbox(1.5, .14, .6, .05), [.75, .06, 2.25], { c: C.stone, wuv: 2 }); win(b, -.95, 1, 1.96, 0, .8, .95, { ny: 2 }); win(b, 0, 2.85, 1.98, 0, .55, .65, { ny: 2, arch: true, sill: false }); win(b, -2.12, 1, .1, -Math.PI / 2, .85, 1, { ny: 2, shutter: C.brown }); win(b, 2.12, 1, 0, Math.PI / 2, .85, 1, { ny: 2 });
  chimney(b, -1.1, 3, -.9, 2.1); for (const s of [1, -1]) b.add('wood', rbox(.09, .09, .7, .02), [.75 + s * .55, 2.12, 2.25], { c: C.wood, r: [.6, 0, 0] }); b.push(.75, 2.2, 2.35); b.add('clay', rbox(1.5, .07, .85, .02), [0, .05, 0], { r: [.42, 0, 0], c: C.brown }); roofFace(b, V3(0, .28, -.42), V3(0, -.4, .9), V3(0, .9, .4), .88, 1.5, 1.5, C.roof); b.pop(); b.pop();
  colB(-16.4, 4, .55, .22); flowerboxAt(b, -19.6, 3.75); planter(b, -16.4, 4.05, 0, [0xd97f79, 0xf0eadc]);
  tree(b, -21.8, -2.6, 0, .95, C.leafO, 0xf08a2c); bush(b, -22.3, .9, 0, .7, 0x8f9450, [0xd9584a, 0xf4e6d0, 0xef9d9a]); bush(b, -22.6, 2.6, 0, .55, 0x9a9a55, [0xd9584a, 0xef9d9a]); bush(b, -15.3, -1.2, 0, .5, 0xd98f5f);
  picket(b, [[-23.4, 4.6], [-20.3, 4.6]]); picket(b, [[-23.5, -4.6], [-23.5, 4.5]]);
  // 사과나무 정원 + 작은 붉은 지붕 집
  tree(b, -7, .1, 0, 1, C.leafO, 0xd8402f); picket(b, [[-5.2, 2.7], [-8.3, 2.7], [-9.5, 1.5], [-9.5, -2]]); bush(b, -5.6, 1.6, 0, .45, 0x9a9a55, [0xd9584a, 0xf4e6d0]);
  colB(-2.9, .1, 1.9, 1.75); b.push(-2.9, 0, .1); houseShell(b, 3.6, 3.3, 2.35, 0xe6d3b6); gableRoof(b, { y: 2.35, len: 3.6, half: 1.65, rise: 1.45, axis: 'x', col: C.roof2, wc: 0xe6d3b6, wuv: 3, barge: C.brown, over: .4 }); door(b, -.75, .05, 1.66, 0, .95, 1.85, 0xb5493a, { arch: true }); win(b, .85, .95, 1.66, 0, .8, .85, { ny: 2 }); win(b, -1.82, .95, 0, -Math.PI / 2, .75, .85, { ny: 2 }); win(b, 1.82, .95, 0, Math.PI / 2, .75, .85, { ny: 2 }); chimney(b, .9, 2.7, -.7, 1.9); b.pop(); flowerboxAt(b, -2, 2.15);
  // 상점
  const sx = 4.8, sz = 1; colB(sx, sz, 2.75, 2.1); b.push(sx, 0, sz); houseShell(b, 5.3, 4, 3.1, 0xe9d5b4); gableRoof(b, { y: 3.1, len: 5.3, half: 2, rise: 2, axis: 'x', col: C.roof2, wc: 0xe9d5b4, wuv: 3, barge: C.brown, over: .4 });
  b.push(0, 3.3, 1.35); b.add('stucco', extr(archShape(1.5, 1.35), 1, 0), [0, 0, -.7], { c: 0xe9d5b4, wuv: 3 }); for (let i = 0; i <= 8; i++) { const a = Math.PI * i / 8; b.add('clay', rbox(.34, .12, 1.25, .04), [Math.cos(a) * .82, .6 + Math.sin(a) * .82, -.1], { r: [0, 0, a - Math.PI / 2], c: jit(C.roof2, .1) }); } win(b, 0, .25, .3, 0, .7, .85, { arch: true, sill: false }); b.pop();
  door(b, 1.75, .06, 2.01, 0, .95, 2, 0x9a5c3a); win(b, -.75, .75, 2.01, 0, 2.6, 1.25, { nx: 4, ny: 2 }); win(b, -2.67, 1.1, 0, -Math.PI / 2, .9, 1.1); win(b, 2.67, 1.1, 0, Math.PI / 2, .9, 1.1); chimney(b, 1.7, 3.8, -.8, 2.1);
  const n = 12, aw = 5; for (let i = 0; i < n; i++) { const rows = []; for (let j = 0; j <= 6; j++) { const t = j / 6, y = 2.72 - t * .62 - t * t * .12, z = 2.02 + t * 1.3; rows.push([V3(-aw / 2 + i * aw / n, y, z), V3(-aw / 2 + (i + .5) * aw / n, y + .03, z), V3(-aw / 2 + (i + 1) * aw / n, y, z)]); } const c = i % 2 ? 0xf5ead8 : 0xd9674f; b.add('double', gridGeo(rows, false, true), [0, 0, 0], { c }); b.add('double', new THREE.CircleGeometry(aw / n / 2, 10, Math.PI, Math.PI), [-aw / 2 + (i + .5) * aw / n, 1.98, 3.32], { c, s: [1, 1.1, 1] }); }
  for (const s of [-1, 1]) b.add('clay', strand([[s * 2.45, 1.7, 2.02], [s * 2.45, 1.95, 3.28]], .025, { taper: () => 1, seg: 2, rad: 5 }), [0, 0, 0], { c: C.iron });
  b.add('wood', rbox(1.9, .42, .1, .04), [-.75, 2.95, 2.06], { c: 0x9b6242 }); for (const [i, c] of [[-1.35, 0xd9584a], [-.75, 0xf0a04a], [-.15, 0xd9584a]]) { b.add('clay', sph(10), [i, 2.94, 2.14], { s: [.12, .12, .05], c }); b.add('clay', sph(6), [i + .07, 3.07, 2.14], { s: [.06, .03, .03], c: 0x8f9450 }); }
  b.pop();
  colB(sx - .8, sz + 2.75, 1.75, .5); b.push(sx - .8, 0, sz + 2.75); for (let r = 0; r < 2; r++) for (let i = 0; i < 4; i++) { const y = .62 - r * .3, z = -.18 + r * .45, x = -1.2 + i * .8; b.add('wood', rbox(.74, .2, .46, .03), [x, y, z], { c: jit(0xa87148, .1), r: [.2, 0, 0] }); const col = [[0xd8402f, 0xf0a04a, 0xc9b04e, 0xd98a9a], [0xf0a04a, 0x9caa54, 0xd8402f, 0xe8c56a]][r][i]; for (let k = 0; k < 12; k++) b.add('clay', sph(8), [x - .26 + (k % 4) * .175, y + .12 - Math.floor(k / 4) * .025 + .02, z - .13 + Math.floor(k / 4) * .13], { s: .088, c: jit(col, .1) }); } b.add('wood', rbox(3.3, .5, .5, .04), [0, .25, -.15], { c: C.wood }); b.pop();
  colC(8.05, 3.6, .35); b.push(8.05, 0, 3.6, -.25); for (const s of [1, -1]) { b.add('wood', rbox(.62, .95, .05, .02), [0, .5, s * .14], { r: [-s * .24, 0, 0], c: C.wood }); b.add('clay', box(.48, .68, .02), [0, .54, s * .165], { r: [-s * .24, 0, 0], c: 0x3f4543 }); } for (let i = 0; i < 3; i++) b.add('clay', box(.28 - i * .05, .025, .01), [0, .7 - i * .13, .15 + i * .032], { r: [-.24, 0, 0], c: 0xeadfcd }); b.pop();
  bush(b, 8.6, 1.6, 0, .55, 0x8f9450, [0xef9d9a, 0xf4e6d0, 0xd9584a]);
  // 오른쪽 2층 주택
  colB(15.2, -2.3, 2.85, 2.25); b.push(15.2, 0, -2.3); houseShell(b, 5.5, 4.3, 4.6, 0xeddcc0); b.add('wood', rbox(5.6, .16, 4.4, .04), [0, 2.4, 0], { c: 0xb08058 }); gableRoof(b, { y: 4.6, len: 5.5, half: 2.15, rise: 1.8, axis: 'x', col: 0xa9553a, wc: 0xeddcc0, wuv: 3, barge: C.brown, over: .45 }); door(b, .7, .06, 2.16, 0, 1, 2, 0x7d9070); b.add('stone', rbox(1.6, .14, .6, .05), [.7, .06, 2.45], { c: C.stone, wuv: 2 });
  for (const [x, y] of [[-1.5, .85], [-1.5, 2.95], [.7, 2.95], [2.1, .95]]) win(b, x, y, 2.16, 0, x > 2 ? .6 : .85, 1.1, { ny: 2, shutter: x < 2 && y > 2 ? 0x9a6a4a : undefined }); for (const y of [.9, 2.95]) { win(b, -2.77, y, .2, -Math.PI / 2, .9, 1.1, { ny: 2 }); win(b, 2.77, y, .2, Math.PI / 2, .9, 1.1, { ny: 2 }); } win(b, -2.77, 4.95, 0, -Math.PI / 2, .5, .6, { ny: 2, arch: true, sill: false }); chimney(b, 1.5, 5.4, -.7, 1.9, true); b.pop(); flowerboxAt(b, 13.7, .15);
  bush(b, 18.9, -.3, 0, .55, 0x8f9450, [0xef9d9a, 0xf4e6d0]); bush(b, 11.7, -1.2, 0, .5, C.leafO); picket(b, [[18.4, 1.2], [22.9, .3], [22.9, -4.2]]); picket(b, [[9.9, .9], [12.4, .9]]);
  tree(b, 21.9, -9.6, 0, 1.05, C.leafO, 0xd8402f); bush(b, 22.1, -14.5, 0, .7, 0xd98f5f); bush(b, 21.8, -20, 0, .8, C.leafO);
  // 왼쪽 언덕 아래 나무들 (텃밭 확장용 공터 x -23~-15, z -13~-5 는 비워 둔다)
  tree(b, -20.8, -24.6, 0, 1.3, C.leafY); conifer(b, -21.4, -20, 0, 1.15); tree(b, -20.9, -15.9, 0, 1.12, C.leafP); bush(b, -22.9, -22.4, 0, .7, 0xc9724e); bush(b, -18.2, -21, 0, .6, 0xc9724e);
  // 전봇대와 전선
  const poles = [[.6, 3.1], [10.6, 2], [21.4, -.9]], ph = 7; poles.forEach(([x, z], i) => { colC(x, z, .2); b.add('wood', cyl(.12, .17, ph, 9), [x, ph / 2, z], { c: 0x6f4631 }); for (const y of [ph - .5, ph - 1.2]) { b.add('wood', rbox(.14, .14, 1.9, .03), [x, y, z], { c: 0x7d5038 }); for (const s of [-.8, .8]) b.add('clay', cyl(.05, .07, .16, 8), [x, y + .15, z + s], { c: 0xe4d6c0 }); } b.add('clay', cyl(.2, .2, .55, 10), [x + .32, ph - 1.9, z], { c: 0x8f8a86 }); });
  const wire = (p, q, sag) => b.add('clay', tube([0, .25, .5, .75, 1].map(t => [lerp(p[0], q[0], t), lerp(p[1], q[1], t) - Math.sin(t * Math.PI) * sag, lerp(p[2], q[2], t)]), .022, 18, 5), [0, 0, 0], { c: 0x3a2c2a });
  for (let i = 0; i < 2; i++) for (const y of [ph - .3, ph - 1]) for (const s of [-.8, .8]) wire([poles[i][0], y, poles[i][1] + s], [poles[i + 1][0], y, poles[i + 1][1] + s], .75);
  wire([10.6, ph - 1, 1.2], [12.5, 4.6, -1.4], .3); wire([.6, ph - 1, 2.3], [2.3, 3.4, 1.8], .3); wire([.6, ph - 1, 2.3], [-1.2, 2.6, 1], .3);
  for (const [x, z] of LAMPS) { colC(x, z, .16); b.add('clay', cyl(.16, .2, .25, 10), [x, .12, z], { c: C.iron }); b.add('clay', cyl(.045, .075, 2.9, 8), [x, 1.6, z], { c: C.iron }); b.add('clay', sph(8), [x, 2.95, z], { s: .09, c: C.iron }); b.add('clay', sph(8), [x, .5, z], { s: [.1, .06, .1], c: C.iron }); lantern(b, x, 3.05, z, 1.45); }
  // 버스 정류장
  const bx = -16.4, bz = 9.9; colB(bx, bz + .55, 1.75, .12); colB(bx, bz + .22, 1.1, .3); for (const s of [-1, 1]) colB(bx + s * 1.68, bz, .1, .62); b.push(bx, 0, bz);
  for (const x of [-1.68, 0, 1.68]) for (const z of [-.6, .6]) if (x || z > 0) b.add('clay', rbox(.1, 2.3, .1, .03), [x, 1.15, z], { c: C.steel }); { const rows = [], rows2 = []; for (let i = 0; i <= 10; i++) { const a = Math.PI * (.14 + .72 * i / 10), y = 1.72 + Math.sin(a) * .95, z = Math.cos(a) * -.98; rows.push([V3(-2, y, z), V3(2, y, z)]); rows2.push([V3(-1.98, y - .05, z), V3(1.98, y - .05, z)]); } b.add('double', gridGeo(rows), [0, 0, 0], { c: 0x70879c }); for (let i = 0; i <= 6; i++) b.add('clay', strand(rows.map(r => V3(-2 + i * 4 / 6, r[0].y + .01, r[0].z)), .04, { taper: () => 1, up: V3(1, 0, 0) }), [0, 0, 0], { c: C.steel }); }
  for (const z of [-.68, .68]) b.add('clay', rbox(4.05, .1, .1, .03), [0, 2.24, z * 1.1], { c: C.steel }); for (const s of [-1, 1]) { b.add('glass', box(1.55, 1.6, .03), [s * .84, 1.2, .6], { c: 0xbfe0e0 }); b.add('glass', box(.03, 1.6, 1.05), [s * 1.68, 1.2, 0], { c: 0xbfe0e0 }); b.add('clay', rbox(1.6, .06, .06, .02), [s * .84, .4, .6], { c: C.steel }); } for (let i = 0; i < 3; i++) b.add('wood', rbox(2.2, .06, .14, .02), [0, .46, .08 + i * .16], { c: 0xa56b45 }); for (const x of [-.9, .9]) b.add('clay', rbox(.08, .44, .36, .02), [x, .22, .24], { c: C.steel }); b.pop();
  b.push(-13.9, 0, 9.6); colC(-13.9, 9.6, .14); b.add('clay', cyl(.04, .04, 2.1, 8), [0, 1.05, 0], { c: C.steel }); b.add('clay', cyl(.3, .3, .06, 20), [0, 2.2, 0], { r: [Math.PI / 2, 0, 0], c: 0xd9674f }); b.add('clay', rbox(.32, .2, .08, .03), [0, 2.2, 0], { c: 0xf5ead8 }); b.pop();
}
function flowerboxAt(b, x, z) { colB(x, z, .6, .2); b.add('wood', rbox(1.1, .3, .34, .04), [x, .2, z], { c: 0x9a623f }); for (let i = 0; i < 16; i++) b.add('clay', sph(7), [x + rand(-.45, .45), .4 + rand(0, .14), z + rand(-.1, .1)], { s: rand(.06, .09), c: i % 3 ? pick([0xd9584a, 0xef9d9a, 0xf4e6d0, 0xe2874e]) : 0x8f9450 }); }

// ── 해안 ──
function boat(b, L, W, D, cols) { // 뱃머리가 +X
  const shell = (k, y0, flip, colf) => { const rows = [], nU = 12, nV = 18; for (let j = 0; j <= nV; j++) { const t = j / nV, w = W / 2 * k * Math.pow(Math.sin(Math.PI * clamp(.2 + t * .8, 0, 1)), .62) * (t > .98 ? .15 : 1), sheer = .24 * D * Math.pow(Math.abs(t - .4) / .6, 2) * 2, row = []; for (let i = 0; i <= nU; i++) { const a = Math.PI * i / nU, c = Math.cos(a), s = Math.sin(a); row.push(V3((t - .5) * L * (.93 + .07 * k) + (1 - s) * t * t * L * .05, sheer + D - s * (D - y0) * (.94 - .3 * t * t) - 0, Math.sign(c) * Math.pow(Math.abs(c), .7) * w)); } rows.push(row); } const g = gridGeo(rows, false, flip), P = g.attributes.position, col = new Float32Array(P.count * 3); for (let i = 0; i < P.count; i++) { const u = i % (nU + 1), h = Math.sin(Math.PI * u / nU), c = new THREE.Color(colf(h)); col.set([c.r, c.g, c.b], i * 3); } g.setAttribute('color', new THREE.BufferAttribute(col, 3)); return { g, rows }; };
  const o = shell(1, 0, false, h => h < .3 ? cols[0] : h < .62 ? cols[1] : cols[2]); b.add('double', o.g); b.add('double', shell(.86, D * .46, true, () => 0x9c6845).g);
  for (const e of [0, 12]) b.add('wood', strand(o.rows.map(r => r[e]), .05, { taper: () => 1, seg: 20, up: V3(0, 1, 0) }), [0, 0, 0], { c: 0xb27a50 });
  b.add('wood', rbox(.1, D * 1.05, W * .62, .04), [-L / 2 + .03, D * .72, 0], { c: 0xb27a50 });
}
function buildCoast(b) {
  // 방파제
  for (let x = X0; x < X1 - .01;) { const w = Math.min(rand(.55, .85), X1 - x), xm = x + w / 2, z = wallZ(xm), ry = -Math.atan2(wallZ(xm + .3) - wallZ(xm - .3), .6); for (let r = 0; r < 4; r++) b.add('rock', rbox(w * .97, .36, .5 + rand(-.05, .06), .07), [Math.min(xm + (r % 2) * .25, X1 - w / 2), -.3 - r * .35, z - .02], { r: [0, ry, 0], c: jit(pick([C.stone, C.stone2, 0xbca994]), .1), wuv: 2 }); b.add('rock', rbox(w * 1.02, .18, .72, .06), [xm, -.04, z - .06], { r: [0, ry, 0], c: jit(0xcab8a1, .07), wuv: 2 }); x += w; }
  railing(b, -23.8, BSTEP.x0 - .1); railing(b, BSTEP.x1 + .1, PIER.x0 - .15); railing(b, PIER.x1 + .15, 23.8);
  const B = BSTEP; for (let i = 0; i < 5; i++) { const z = lerp(B.z0, B.z1, (i + .5) / 5), y = lerp(0, -.8, (i + .5) / 5); b.add('rock', rbox(B.x1 - B.x0 - .1, 1.2, .5, .05), [(B.x0 + B.x1) / 2, y - .6 + .04, z], { c: jit(0xc4b199, .06), wuv: 2 }); } for (const x of [B.x0, B.x1]) { colS(x, B.z0, x, B.z1 + .1, .12); for (let i = 0; i < 3; i++) b.add('rock', rbox(.32, .9, .66, .08), [x, -.42 - i * .24, B.z0 + .4 + i * .62], { c: jit(C.stone, .08), wuv: 2 }); }
  // 부두
  const P = PIER, n = 32, z0 = wallZ(P.x1) - .1; for (let i = 0; i < n; i++) { const z = lerp(z0, P.z1, (i + .5) / n); b.add('wood', rbox(P.x1 - P.x0 + rand(-.08, .12), .1, (P.z1 - z0) / n * .93, .03), [(P.x0 + P.x1) / 2, P.y - .05, z], { c: jit(0xa87049, .12), r: [0, rand(-.012, .012), 0] }); }
  for (const x of [P.x0 + .25, P.x1 - .25]) { b.add('wood', rbox(.18, .2, P.z1 - z0, .04), [x, -.14, (z0 + P.z1) / 2], { c: C.wood }); for (let i = 0; i < 5; i++) { const z = lerp(8.6, P.z1 - .2, i / 4), xx = x + (x < 12 ? -.3 : .3); b.add('wood', cyl(.14, .16, 4.6, 9), [xx, -1.72, z], { c: jit(0x7b4a31, .08) }); b.add('wood', cyl(.1, .15, .1, 9), [xx, .62, z], { c: 0x9c6645 }); b.add('clay', new THREE.TorusGeometry(.17, .03, 6, 12), [xx, .3, z], { r: [Math.PI / 2, 0, 0], c: 0xd8c19a }); } }
  // 바위
  for (const [x, z, s] of [[16.6, 7.6, .8], [17.8, 7.3, 1], [19.2, 7, .9], [20.4, 6.6, 1.05], [22.3, 6.2, .8], [15.6, 7.5, .55], [2, 10.6, .55], [3.1, 10.6, .4], [-20.9, 11.9, .4], [9.3, 9.5, .6], [10.2, 9.1, .75]]) { b.add('rock', rockGeo(x), [x, z > 9.4 ? sandY(x, z) + s * .2 : -1.1, z], { s: [s, s * .8, s * .8], c: jit(0xa39385, .08), r: [0, x, 0] }); if (z > wallZ(x)) colC(x, z, s * .75); }
  // 조개와 불가사리
  for (let i = 0; i < 26; i++) { const x = rand(-23, 7), z = rand(wallZ(x) + .8, shoreZ(x) - .5); b.add('base', sph(6), [x, sandY(x, z) + .015, z], { s: [rand(.04, .08), .03, rand(.03, .06)], c: pick([0xf4e6d4, 0xe9b7a0, 0xd9c0a4]), r: [0, rand(0, 3), 0] }); }
}
function rockGeo(seed) { const g = new THREE.SphereGeometry(1, 18, 12), P = g.attributes.position; for (let i = 0; i < P.count; i++) { const v = V3().fromBufferAttribute(P, i), k = .86 + .26 * vnoise(v.x * 1.4 + seed * 7, v.y * 1.4 + v.z * 1.1); v.multiplyScalar(k); v.x = Math.sign(v.x) * Math.min(Math.abs(v.x), .82); v.y = Math.min(v.y, .72); P.setXYZ(i, v.x, v.y, v.z); } g.computeVertexNormals(); return g; }

// ── 절벽·돌계단 ──
function buildCliff(b) {
  let acc = 0; const pts = PLATEAU.filter(p => p[1] > Z0 + .1);
  for (let i = 0; i < PLATEAU.length - 1; i++) { // 뒤쪽 채움 벽
    const [ax, az] = PLATEAU[i], [bx, bz] = PLATEAU[i + 1]; b.add('rock', gridGeo([[V3(ax, -.2, az), V3(bx, -.2, bz)], [V3(ax, H, az), V3(bx, H, bz)]], false, false), [0, 0, 0], { c: 0x8f7a69, wuv: 2 });
    const L = Math.hypot(bx - ax, bz - az), nx = -(bz - az) / L, nz = (bx - ax) / L; acc += L;
    const isStair = Math.abs(ax - STAIR.x1) < .2 && az < STAIR.z1 - .1 && az > STAIR.z0 - .3 && bz > az + 1; if (isStair) { acc = 0; continue; }
    if (acc > .95) { acc = 0; const behindStair = az < -9 && az > -10.6 && ax > STAIR.x0 - .4 && ax < STAIR.x1 + .1; for (let r = 0; r < 3; r++) { const s = rand(.78, 1.02), ox = rand(-.25, .25) + (r % 2) * .5; let x = ax + (bx - ax) / L * ox, z = az + (bz - az) / L * ox; if (behindStair && r * 1.3 < (ax - STAIR.x0) / 7.4 * H - 1) continue; x = clamp(x, X0 + 1, X1 - 1); z = Math.max(z, Z0 + .85); b.add('rock', rockGeo(i * 3 + r), [x - nx * .25 * (behindStair ? 1.95 : 1), .55 + r * 1.32, z - nz * .25 * (behindStair ? 1.95 : 1)], { s: [s, rand(.8, .95), rand(.55, .72)], r: [rand(-.12, .12), -Math.atan2(bz - az, bx - ax) + rand(-.25, .25), rand(-.1, .1)], c: jit(pick([0xa8917c, 0x9b8573, 0xb59d86, 0x927d6e]), .09) }); } }
  }
  const cut = PLATEAU.findIndex(p => Math.abs(p[0] - STAIR.x1) + Math.abs(p[1] - STAIR.z1) < .01); for (const seg of [PLATEAU.slice(0, cut), PLATEAU.slice(cut)]) b.add('base', tube(seg.map(p => [p[0], H - .12, p[1]]), .14, seg.length * 3, 8), [0, 0, 0], { c: 0xb98d4a }); // 절벽 끝 잔디 테두리
  const S = STAIR, n = S.n, d = (S.x1 - S.x0) / n;
  for (let i = 0; i < n; i++) { const x = S.x0 + (i + .5) * d, y = (i + 1) * H / n - .06; b.add('rock', rbox(d + .06, y + .2, S.z1 - S.z0, .05), [x, y / 2 - .1, (S.z0 + S.z1) / 2], { c: jit(0xbca992, .05), wuv: 2 }); b.add('rock', rbox(d + .1, .1, S.z1 - S.z0 + .02, .04), [x - .02, y, (S.z0 + S.z1) / 2], { c: jit(0xd2c0a8, .05), wuv: 2 }); }
  for (const z of [S.z0 + .02, S.z1]) { colS(S.x0 - .1, z, S.x1 + .2, z, .2); const sl = x => clamp((x - S.x0) / (S.x1 - S.x0), 0, 1) * H + .66; for (let r = 0; r < 11; r++) for (let i = -1; i < 11; i++) { const y = r * .44, a = Math.max(S.x0 - .1, S.x0 + (i + (r % 2) * .5) * .72), e = Math.min(S.x1 + .1, S.x0 + (i + 1 + (r % 2) * .5) * .72), m = (a + e) / 2; if (e - a < .1) continue; const h = Math.min(.44, sl(m) - y); if (h < .06) continue; b.add("stone", rbox((e - a) * .97, h * .97, .42 + rand(-.03, .04), .06), [m, y + h / 2, z], { c: jit(pick([C.stone, C.stone2, 0xbda993]), .09), wuv: 2 }); } b.add('stone', rbox(Math.hypot(7.6, 4) + .3, .16, .54, .05), [(S.x0 + S.x1) / 2, H / 2 + .74, z], { r: [0, 0, Math.atan2(H, S.x1 - S.x0)], c: 0xcbb9a2, wuv: 2 }); for (const [x, y] of [[S.x0 - .25, 0], [S.x1 + .15, H]]) { colB(x, z, .27, .27); b.add('stone', rbox(.56, 1.1, .56, .06), [x, y + .5, z], { c: 0xb9a68f, wuv: 2 }); b.add('stone', rbox(.7, .16, .7, .06), [x, y + 1.08, z], { c: 0xd0bea6, wuv: 2 }); } }
}

// ── 조립 ──
let FISHBOAT, ROWBOAT;
function buildWorld(scene) {
  const M = MATS(), b = new Batch(M);
  buildSchool(b); buildVillage(b); buildCoast(b); buildCliff(b);
  // 절벽 끝 잔디 위 덤불
  for (const [x, z, r, f] of [[7.6, -9.4, .5, [0xf4e6d0, 0xef9d9a]], [8.8, -11.4, .55, [0xf4e6d0]], [-1, -11.4, .5, null], [-3, -11.2, .5, [0xf4e6d0]], [14, -12.7, .35, null]]) bush(b, x, z, H, r, f ? 0xb39a58 : C.leafO, f);
  b.build(scene);
  // 배 (파도에 흔들리는 별도 그룹)
  const mk = (x, z, ry, fn) => { const g = new THREE.Group(), q = new Batch(M); fn(q); q.build(g); g.position.set(x, SEA, z); g.rotation.y = ry; scene.add(g); return g; };
  ROWBOAT = mk(8.7, 16.4, .55, q => { boat(q, 3.3, 1.45, .62, [0xf3e8d6, 0xc7503f, 0xf3e8d6]); for (const x of [-.8, .15]) q.add('wood', rbox(.32, .07, 1.2, .02), [x, .48, 0], { c: 0xb78256 }); for (const s of [-1, 1]) q.add('wood', strand([[-1.1, .62, s * .3], [1, .66, s * .5]], .035, { taper: () => 1, seg: 3 }), [0, 0, 0], { c: 0xc99668 }); });
  FISHBOAT = mk(18.4, 13.4, .35, q => { boat(q, 5.2, 2.1, .95, [0xf3e8d6, 0x4f7683, 0xb5493a]); q.add('stucco', rbox(1.5, 1.25, 1.25, .08), [-.5, 1.35, 0], { c: 0xf3e6cf, wuv: 3 }); q.add('clay', rbox(1.85, .16, 1.55, .06), [-.5, 2.03, 0], { c: 0xb5493a }); for (const [x, z, r] of [[-.5, .63, 0], [-.5, -.63, Math.PI], [.26, 0, Math.PI / 2]]) { q.push(x, 1.35, z, r); q.add('clay', rbox(.8, .52, .06, .03), [0, .15, 0], { c: 0xb78256 }); q.add('glow', box(.66, .38, .03), [0, .15, .03]); q.pop(); } q.add('wood', cyl(.05, .07, 2.9, 8), [.7, 2.1, 0], { c: 0x9a623f }); q.add('wood', cyl(.035, .035, 1.7, 6), [.7, 2.9, 0], { r: [Math.PI / 2, 0, 0], c: 0x9a623f }); for (const e of [[2.5, 1.2, 0], [-2.3, 1.15, .5], [-2.3, 1.15, -.5]]) q.add('clay', strand([[.7, 3.45, 0], e], .016, { taper: () => 1, seg: 2, rad: 4 }), [0, 0, 0], { c: 0x4a342c }); for (const [x, tz] of [[-1.3, .98], [0, 1.04], [1.1, .9]]) q.add('clay', new THREE.TorusGeometry(.16, .07, 8, 14), [x, .62, tz], { c: 0x4a4142 }); q.add('wood', rbox(.6, .35, .6, .04), [1.5, .85, .1], { c: 0xb78256 }); });
  // 기와·잎 인스턴스
  const inst = (geo, mat, list, chunk = 4000) => { for (let o = 0; o < list.length; o += chunk) { const part = list.slice(o, o + chunk), m = new THREE.InstancedMesh(white(geo.clone()), mat, part.length); part.forEach(([mm, c], i) => { m.setMatrixAt(i, mm); m.setColorAt(i, c); }); m.castShadow = m.receiveShadow = true; m.computeBoundingSphere(); scene.add(m); } };
  inst(TILE, M.tile, tiles); inst(LEAF, M.leaf, leaves);
  // 바닥
  const G = paintGround(), gm = clay({ map: G.map, bumpMap: G.bump, bumpScale: 2.2, roughness: .88, fade: false, rim: .15 }), guv = g => { const P = g.attributes.position, T = new Float32Array(P.count * 2); for (let i = 0; i < P.count; i++) { T[i * 2] = (P.getX(i) - X0) / (X1 - X0); T[i * 2 + 1] = 1 - (P.getZ(i) - Z0) / (Z1 - Z0); } g.setAttribute('uv', new THREE.BufferAttribute(T, 2)); return white(g); };
  const low = [[X0, Z0], [X1, Z0]]; for (let x = X1; x >= X0 - .01; x -= .5) low.push([x, wallZ(x)]);
  for (const g of [flatPoly(low, 0), flatPoly(PLATEAU, H)]) { const m = new THREE.Mesh(guv(g), gm); m.receiveShadow = true; m.castShadow = true; scene.add(m); }
  { // 모래사장 + 바다 밑
    const nx = 120, nz = 60, rows = []; for (let j = 0; j <= nz; j++) { const r = []; for (let i = 0; i <= nx; i++) { const x = lerp(X0, X1, i / nx), z = lerp(wallZ(x), Z1, j / nz); r.push(V3(x, sandY(x, z) + (vnoise(x * 1.3, z * 1.3) - .5) * .05, z)); } rows.push(r); }
    const g = gridGeo(rows, false, true), P = g.attributes.position, col = new Float32Array(P.count * 3), A = new THREE.Color(0xeccb98), W = new THREE.Color(0xc79a68), D = new THREE.Color(0xb39a72); for (let i = 0; i < P.count; i++) { const d = shoreZ(P.getX(i)) - P.getZ(i), c = A.clone().lerp(W, sstep(1.3, .1, d)).lerp(D, sstep(0, -5, d)); col.set([c.r, c.g, c.b], i * 3); } g.setAttribute('color', new THREE.BufferAttribute(col, 3));
    const st = canvas(256, 256, (q, w) => { q.fillStyle = '#fff'; q.fillRect(0, 0, w, w); for (let i = 0; i < 5000; i++) { q.fillStyle = Math.random() < .5 ? 'rgba(150,95,50,.16)' : 'rgba(255,250,235,.4)'; q.fillRect(rand(0, w), rand(0, w), 1.6, 1.6); } }), t = tex(st, { rep: true }); const T = g.attributes.uv; for (let i = 0; i < P.count; i++) T.setXY(i, P.getX(i) / 3, P.getZ(i) / 3);
    const m = new THREE.Mesh(g, clay({ map: t, fade: false, roughness: .92, rim: .1 })); m.receiveShadow = true; scene.add(m);
  }
  { // 옆면
    const topY = (x, z) => { if (inPoly(PLATEAU, clamp(x, X0 + .01, X1 - .01), Math.max(z, Z0 + .01))) return H; return z > wallZ(x) ? sandY(x, z) : 0; };
    const side = (ax, az, bx, bz, sea) => { const L = Math.hypot(bx - ax, bz - az), n = Math.round(L / .2), rows = [[], []]; for (let i = 0; i <= n; i++) { const t = i / n, x = lerp(ax, bx, t), z = lerp(az, bz, t); rows[0].push(V3(x, BOTTOM, z)); rows[1].push(V3(x, topY(x, z) + .02, z)); } const g = gridGeo(rows), P = g.attributes.position, T = g.attributes.uv; for (let i = 0; i < P.count; i++) T.setY(i, (P.getY(i) - BOTTOM) / (H + .2 - BOTTOM)); const m = new THREE.Mesh(white(g), clay({ map: strataTex(s => topY(lerp(ax, bx, s), lerp(az, bz, s)), L, sea), fade: false, roughness: .85, rim: .2 })); m.castShadow = m.receiveShadow = true; scene.add(m); };
    side(X0, Z1, X1, Z1, true); side(X1, Z1, X1, Z0, false); side(X1, Z0, X0, Z0, false); side(X0, Z0, X0, Z1, false);
    const q = new Batch(M); for (let i = 0; i < 34; i++) { const s = rand(.14, .36), f = i % 2, y = rand(BOTTOM + .7, -1.6); q.add('rock', rockGeo(i), f ? [X0, y, rand(Z0 + 1, 10)] : (i % 4 ? [rand(X0 + 1, X1 - 1), rand(BOTTOM + .5, -5.2), Z1] : [X1, y, rand(Z0 + 1, 3)]), { s: s * .8, c: jit(0x9a8472, .12), r: [0, i, 0] }); } q.build(scene);
    const bot = new THREE.Mesh(new THREE.PlaneGeometry(X1 - X0, Z1 - Z0), new THREE.MeshBasicMaterial({ color: 0x5a3a2c })); bot.rotation.x = Math.PI / 2; bot.position.set(0, BOTTOM, (Z0 + Z1) / 2); bot.castShadow = true; scene.add(bot);
  }
  { // 풀 포기와 들꽃
    const tuft = new THREE.BufferGeometry(), p = [], nn = []; for (let i = 0; i < 6; i++) { const a = i / 6 * TAU, r = .05, h = .2 + (i % 3) * .05, lx = Math.cos(a), lz = Math.sin(a); p.push(lx * r - lz * .025, 0, lz * r + lx * .025, lx * r + lz * .025, 0, lz * r - lx * .025, lx * (r + .09), h, lz * (r + .09)); for (let k = 0; k < 3; k++) nn.push(lx * .3, .95, lz * .3); } tuft.setAttribute('position', new THREE.Float32BufferAttribute(p, 3)); tuft.setAttribute('normal', new THREE.Float32BufferAttribute(nn, 3)); tuft.setAttribute('uv', new THREE.Float32BufferAttribute(new Array(36).fill(0), 2));
    const list = [], fl = new Batch(M); let tries = 0; while (list.length < 4200 && tries++ < 30000) { const x = rand(X0 + .2, X1 - .2), z = rand(Z0 + .2, 10), up = inPoly(PLATEAU, x, z), e = sdPoly(PLATEAU, x, z); if (G.road(x, z) || G.hill(x, z) || G.yardStone(x, z) || z > wallZ(x) - 1.5 || (up ? e > -.12 : e < .75)) continue; if (x > STAIR.x0 - .6 && x < STAIR.x1 && z > STAIR.z0 - .4 && z < STAIR.z1 + .4 && !up) continue; if (DIRT_DIST(x, z) < .7 || COL.some(c => colDist(c, x, z) < .06)) continue; const garden = x < -15 && z > -13 && z < -5; if (garden && rnd() < .75) continue; const s = rand(.6, 1.35), y = up ? H : 0; list.push([new THREE.Matrix4().compose(V3(x, y, z), new THREE.Quaternion().setFromEuler(new THREE.Euler(0, rand(0, 6), 0)), V3(s, s * rand(.7, 1.2), s)), jit(pick([0xd9ab5c, 0xc99548, 0xe3bd76, 0xb99a50]), .1)]); if (rnd() < .07 && !garden) for (let k = 0; k < 3; k++) { const fx = x + rand(-.2, .2), fz = z + rand(-.2, .2); fl.add('base', sph(6), [fx, y + .16, fz], { s: [.05, .035, .05], c: pick([0xf7ecd8, 0xf2c4b0, 0xf0d68a]) }); } }
    inst(tuft, M.grass, list); fl.build(scene);
  }
  buildWater(scene);
  { // 등불 후광
    const t = tex(canvas(128, 128, (g, w) => { const q = g.createRadialGradient(64, 64, 0, 64, 64, 64); q.addColorStop(0, 'rgba(255,214,140,.75)'); q.addColorStop(.25, 'rgba(255,190,110,.32)'); q.addColorStop(1, 'rgba(255,170,90,0)'); g.fillStyle = q; g.fillRect(0, 0, w, w); })), m = new THREE.SpriteMaterial({ map: t, blending: THREE.AdditiveBlending, depthWrite: false, transparent: true, opacity: .55 });
    for (const [p, s] of glows) { const q = new THREE.Sprite(m); q.position.copy(p); q.scale.setScalar(s * 1.5); scene.add(q); }
  }
}
const _dirt = smoothPath(DIRT[0], .5); const DIRT_DIST = (x, z) => { let d = 9; for (const p of _dirt) d = Math.min(d, Math.hypot(x - p[0], z - p[1])); return d; };

// ── 바다 ──
let WATER;
function buildWater(scene) {
  const wave = `uniform float uTime; float wv(vec2 p){return sin(p.x*.9+uTime*.9)*.035+sin(p.y*1.3-uTime*1.1+p.x*.4)*.04+sin((p.x+p.y)*2.1+uTime*1.6)*.014;}`;
  const noise = `float h2(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);} float n2(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*f*(f*(f*6.-15.)+10.);return mix(mix(h2(i),h2(i+vec2(1,0)),f.x),mix(h2(i+vec2(0,1)),h2(i+vec2(1,1)),f.x),f.y);}`;
  const nx = 160, nz = 70, rows = [], dep = []; for (let j = 0; j <= nz; j++) { const r = []; for (let i = 0; i <= nx; i++) { const x = lerp(X0, X1, i / nx), z = lerp(Math.max(wallZ(x), shoreZ(x) - 1.6), Z1, j / nz); r.push(V3(x, SEA, z)); dep.push(z - shoreZ(x)); } rows.push(r); }
  const g = gridGeo(rows, false, true); g.setAttribute('aD', new THREE.Float32BufferAttribute(dep, 1));
  const uni = { uTime: U.time, uSun: { value: V3(.62, .62, .3).normalize() } };
  const top = new THREE.ShaderMaterial({ transparent: true, depthWrite: false, uniforms: uni,
    vertexShader: `attribute float aD; varying float vD; varying vec3 vW; ${wave} void main(){vD=aD; vec3 p=position; p.y+=wv(p.xz)*smoothstep(-.5,3.,aD)+.03*sin(uTime*.7)*step(aD,1.5); vW=p; gl_Position=projectionMatrix*viewMatrix*vec4(p,1.);}`,
    fragmentShader: `varying float vD; varying vec3 vW; uniform vec3 uSun; ${wave} ${noise}
    void main(){ vec2 p=vW.xz; float wob=n2(vec2(p.x*.55,uTime*.12))*.9+n2(p*1.7+uTime*.1)*.3; float edge=-.25+.42*sin(uTime*.55+p.x*.12)+wob*.5; float d=vD-edge; if(d<0.) discard;
      float e=.05; vec2 q=p*1.6+vec2(uTime*.22,uTime*.13); vec3 N=normalize(vec3(n2(q+vec2(e,0))-n2(q-vec2(e,0))+.5*(n2(q*2.3-uTime*.3+vec2(e,0))-n2(q*2.3-uTime*.3-vec2(e,0))),.55,n2(q+vec2(0,e))-n2(q-vec2(0,e))));
      vec3 V=normalize(cameraPosition-vW); float dd=smoothstep(0.,7.,vD);
      vec3 col=mix(vec3(.36,.66,.60),vec3(.055,.30,.335),dd); col*=.78+.35*dot(N,uSun);
      float fres=pow(1.-max(dot(N,V),0.),3.); col=mix(col,vec3(.98,.70,.52),fres*.55);
      float sp=pow(max(dot(reflect(-uSun,N),V),0.),90.); col+=vec3(1.,.82,.6)*sp*.9; float band=smoothstep(.60,.74,n2(p*vec2(.8,2.4)+vec2(uTime*.12,-uTime*.2))); col+=vec3(.55,.5,.42)*band*.05;
      float tear=n2(p*3.2+uTime*.15), foam=smoothstep(.28,.05,d)*.95; foam=max(foam,smoothstep(.16,.0,abs(d-.62-.2*tear))*step(.36,tear)*.75);
      for(int i=0;i<2;i++){float ph=fract(uTime*.055+float(i)*.5); float c=5.2*(1.-ph)+.5; float w=abs(vD-c-n2(vec2(p.x*.4,float(i)*7.+floor(uTime*.055+float(i)*.5)))*1.6); foam=max(foam,smoothstep(.2,.02,w)*smoothstep(.0,.25,ph)*smoothstep(1.,.75,ph)*smoothstep(.35,.62,n2(vec2(p.x*.7+float(i)*9.,uTime*.05))+tear*.2));}
      col=mix(col,vec3(1.,.95,.87),foam); float a=mix(.5,.86,dd); a=max(a,foam*.95); a*=smoothstep(0.,.06,d);
      gl_FragColor=vec4(col,a);
      #include <tonemapping_fragment>
      #include <colorspace_fragment>
    }` });
  top.vertexShader = top.vertexShader; const m = new THREE.Mesh(g, top); m.renderOrder = 3; scene.add(m); WATER = m;
  // 바다 단면: 레진처럼 투명한 옆면
  const sr = [], sd = [], idx = []; const face = (ax, az, bx, bz) => { const n = 120, base = sr.length / 3; for (let i = 0; i <= n; i++) { const x = lerp(ax, bx, i / n), z = lerp(az, bz, i / n), y = sandY(x, z), wet = z > shoreZ(x) && z > wallZ(x); sr.push(x, Math.min(y, SEA), z, x, SEA, z); sd.push(0, wet ? 1 : 0); if (i < n && wet) idx.push(base + i * 2, base + i * 2 + 2, base + i * 2 + 1, base + i * 2 + 1, base + i * 2 + 2, base + i * 2 + 3); } };
  face(X0, Z1 + .01, X1, Z1 + .01); face(X1 + .01, Z1, X1 + .01, Z0 + 28); face(X0 - .01, 14, X0 - .01, Z1);
  const sg = new THREE.BufferGeometry(); sg.setAttribute('position', new THREE.Float32BufferAttribute(sr, 3)); sg.setAttribute('aT', new THREE.Float32BufferAttribute(sd, 1)); sg.setIndex(idx);
  const sm = new THREE.ShaderMaterial({ transparent: true, depthWrite: false, side: THREE.DoubleSide, uniforms: uni, vertexShader: `attribute float aT; varying float vT; varying vec3 vW; ${wave} void main(){vT=aT; vec3 p=position; p.y+=wv(p.xz)*aT; vW=p; gl_Position=projectionMatrix*viewMatrix*vec4(p,1.);}`, fragmentShader: `varying float vT; varying vec3 vW; uniform float uTime; ${noise} void main(){ float n=n2(vec2((vW.x+vW.z)*.5+uTime*.08,vW.y*2.)); vec3 c=mix(vec3(.10,.38,.40),vec3(.42,.74,.68),smoothstep(-4.,-1.1,vW.y)+n*.12-.06); float l=smoothstep(.965,1.,vT); c=mix(c,vec3(.92,.98,.92),l*.7); gl_FragColor=vec4(c,mix(.66,.9,l));
      #include <tonemapping_fragment>
      #include <colorspace_fragment>
    }` }); const s = new THREE.Mesh(sg, sm); s.renderOrder = 4; s.frustumCulled = false; scene.add(s);
}
