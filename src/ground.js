// ───────────────────────── 바닥 텍스처(잔디·돌길·흙길·모래) ─────────────────────────
function paintGround() {
  const K = 72, W = (X1 - X0) * K, HH = (Z1 - Z0) * K;
  const c = canvas(W, HH, () => { }), b = canvas(W / 2, HH / 2, () => { }), g = c.getContext('2d'), h = b.getContext('2d');
  for (const [q, k] of [[g, K], [h, K / 2]]) { q.setTransform(k, 0, 0, k, -X0 * k, -Z0 * k); q.lineCap = q.lineJoin = 'round'; }
  const R = [X0, Z0, X1 - X0, Z1 - Z0];
  g.fillStyle = css(0xbf9450); g.fillRect(...R); h.fillStyle = '#808080'; h.fillRect(...R);
  const blob = (q, x, z, r, col, a) => { const G = q.createRadialGradient(x, z, 0, x, z, r); G.addColorStop(0, css(col, a)); G.addColorStop(1, css(col, 0)); q.fillStyle = G; q.fillRect(x - r, z - r, r * 2, r * 2); };
  for (let i = 0; i < 900; i++) blob(g, rand(X0, X1), rand(Z0, 14), rand(.5, 2.4), pick([0xcda258, 0xa97c3e, 0xb8924a, 0xc99b52, 0xa58c48, 0xd2aa66]), rand(.12, .36));
  for (let i = 0; i < 26000; i++) { // 풀 결
    const x = rand(X0, X1), z = rand(Z0, 12), a = rand(-.5, .5), l = rand(.05, .16);
    g.strokeStyle = css(pick([0xe6c688, 0xa98144, 0xbd9550, 0xd8b26c, 0xad9a55]), rand(.25, .6)); g.lineWidth = rand(.012, .03); g.beginPath(); g.moveTo(x, z); g.lineTo(x + Math.sin(a) * l, z - Math.cos(a) * l); g.stroke();
    if (i % 3 === 0) { h.strokeStyle = i % 2 ? 'rgba(170,170,170,.35)' : 'rgba(80,80,80,.35)'; h.lineWidth = .03; h.beginPath(); h.moveTo(x, z); h.lineTo(x + Math.sin(a) * l, z - Math.cos(a) * l); h.stroke(); }
  }
  // 흙길
  const line = (q, p, w) => { q.beginPath(); p.forEach((s, i) => i ? q.lineTo(...s) : q.moveTo(...s)); q.lineWidth = w; q.stroke(); };
  const dirt = smoothPath(DIRT[0], .4);
  for (const p of dirt) for (let i = 0; i < 5; i++) blob(g, p[0] + rand(-.4, .4), p[1] + rand(-.4, .4), rand(.5, 1.1), pick([0xb98a5c, 0xc79a6b, 0xab7d50]), .3);
  // 길 마스크
  const mk = 10, mask = (fn) => { const m = canvas((X1 - X0) * mk, (Z1 - Z0) * mk, q => { q.setTransform(mk, 0, 0, mk, -X0 * mk, -Z0 * mk); q.lineCap = 'butt'; q.lineJoin = 'round'; q.strokeStyle = q.fillStyle = '#fff'; fn(q); }); const d = m.getContext('2d').getImageData(0, 0, m.width, m.height); return (x, z) => { const i = Math.floor((x - X0) * mk), j = Math.floor((z - Z0) * mk); return i >= 0 && j >= 0 && i < m.width && j < m.height && d.data[(j * m.width + i) * 4 + 3] > 127; }; };
  const stones = (inside, size, cols, grout, box) => {
    const cells = [];
    for (let z = box[1]; z < box[3]; z += size * .86) { const row = Math.round((z - box[1]) / (size * .86)); for (let x = box[0] + (row % 2) * size / 2; x < box[2]; x += size) { const px = x + rand(-.13, .13) * size, pz = z + rand(-.12, .12) * size; if (inside(px, pz)) cells.push([px, pz]); } }
    for (const [x, z] of cells) { blob(g, x, z, size * 1.05, grout, .85); }
    for (const [x, z] of cells) {
      const n = 6, rx = size * rand(.54, .62), rz = size * rand(.46, .53), a0 = rand(0, TAU), pts = [];
      for (let i = 0; i < n; i++) { const a = a0 + i / n * TAU, k = rand(.94, 1.12); pts.push([x + Math.cos(a) * rx * k, z + Math.sin(a) * rz * k]); }
      const path = (q, k) => { q.beginPath(); for (let i = 0; i < n; i++) { const p = pts[i], r = pts[(i + 1) % n], m = [x + ((p[0] + r[0]) / 2 - x) * k, z + ((p[1] + r[1]) / 2 - z) * k], pp = [x + (p[0] - x) * k, z + (p[1] - z) * k]; if (!i) { const l = pts[n - 1]; q.moveTo(x + ((l[0] + p[0]) / 2 - x) * k, z + ((l[1] + p[1]) / 2 - z) * k); } q.quadraticCurveTo(pp[0], pp[1], m[0], m[1]); } q.closePath(); };
      const col = jit(pick(cols), .1);
      g.fillStyle = css(shade(col, .8)); path(g, 1.04); g.fill(); g.fillStyle = css(col); path(g, .95); g.fill(); g.fillStyle = css(shade(col, 1.1), .55); path(g, .66); g.fill();
      h.fillStyle = 'rgba(40,40,40,1)'; path(h, 1.12); h.fill(); for (let k = 0; k < 4; k++) { h.fillStyle = ['#707070', '#a0a0a0', '#c4c4c4', '#d4d4d4'][k]; path(h, 1 - k * .13); h.fill(); }
    }
  };
  const road = mask(q => ROADS.forEach(r => { const p = smoothPath(r[0], .4); q.lineWidth = r[1]; q.beginPath(); p.forEach((s, i) => i ? q.lineTo(...s) : q.moveTo(...s)); q.stroke(); }));
  const hill = mask(q => { const p = smoothPath(HILLPATH[0], .3); q.lineWidth = HILLPATH[1]; q.beginPath(); p.forEach((s, i) => i ? q.lineTo(...s) : q.moveTo(...s)); q.stroke(); });
  const COB = [0xa99480, 0x988573, 0xb5a088, 0x8f8072, 0xae977c, 0x9d8d7e];
  stones((x, z) => (road(x, z) || z > wallZ(x) - 1.3 || z > 9.2) && z < wallZ(x) + .6 && !inPoly(PLATEAU, x, z), .5, COB, 0x6f5b4a, [X0, -10, X1 + .4, 12]);
  stones((x, z) => hill(x, z) && inPoly(PLATEAU, x, z), .48, COB, 0x6f5b4a, [-4, -14, 9, -5]);
  // 학교 앞마당: 현관까지는 판석, 나머지는 고운 흙 + 판석
  const yardStone = (x, z) => inPoly(YARD, x, z) && z > -21.4 && z < -13 && sdPoly(YARD, x, z) < -.9 - vnoise(x * .9, z * .9) * .9 && x > -11.6 && x < 14.6;
  for (let i = 0; i < 700; i++) { const x = rand(-14, 17), z = rand(-21, -13.4); if (sdPoly(YARD, x, z) < -.9) blob(g, x, z, rand(.5, 1.3), pick([0xd8b48a, 0xcda579, 0xe0c099]), .3); }
  stones(yardStone, .62, [0xd2b594, 0xc7a888, 0xdcc2a2, 0xbfa287, 0xcbb096], 0xb08c68, [-15, -22, 18, -12.6]);
  // 접지 그늘
  const ao = (x, z, hx, hz, k = .4) => { const n = 7; for (let i = 0; i < n; i++) { const e = .06 + i * .13; g.fillStyle = `rgba(70,38,28,${k / n})`; rrect(g, x - hx - e, z - hz - e, (hx + e) * 2, (hz + e) * 2, .3 + e * .5); g.fill(); } };
  for (const q of COL) if (q.k === 1 && !q.rot) ao(q.x, q.z, q.hx, q.hz); else if (q.k === 0 && q.r > .22) blob(g, q.x, q.z, q.r + .9, 0x5a3220, .42);
  for (const w of [YARDWALL_L, YARDWALL_R]) { g.strokeStyle = 'rgba(80,45,30,.12)'; for (let i = 1; i < 6; i++) line(g, w, .4 + i * .22); }
  g.strokeStyle = 'rgba(75,42,30,.045)'; for (let i = 1; i < 16; i++) line(g, PLATEAU, .3 + i * .13);
  LAMPS.forEach(l => { blob(g, l[0], l[1], 3.1, 0xffc878, .3); });
  for (let i = 0; i < 500; i++) { const x = rand(X0, X1), z = rand(Z0, 10); if (!road(x, z) && !yardStone(x, z) && !hill(x, z)) { g.fillStyle = css(pick([0xd98a5a, 0xe2a56a, 0xf0c5a0, 0xc97248]), .8); g.beginPath(); g.ellipse(x, z, .07, .04, rand(0, 3), 0, TAU); g.fill(); } }
  return { map: tex(c), bump: tex(b, { srgb: false }), road, hill, yardStone };
}
// 디오라마 옆면 지층
function strataTex(topFn, len, isSea) { // topFn(s 0..1) → 표면 높이
  const K = 40, W = Math.round(len * K), HH = Math.round((H + .2 - BOTTOM) * K), yy = y => (H + .2 - y) * K;
  return tex(canvas(W, HH, g => {
    const band = (off, col, amp, fr, sd) => { g.fillStyle = css(col); g.beginPath(); g.moveTo(0, HH); for (let x = 0; x <= W; x += 6) { const s = x / W, t = topFn(s); g.lineTo(x, yy(lerp(t, Math.min(t, 0), sstep(0, 3, off)) - off + (off ? (Math.sin(s * fr + sd) + Math.sin(s * fr * 2.3 + sd * 2) * .5) * amp : 0))); } g.lineTo(W, HH); g.fill(); };
    band(-.3, isSea ? 0xe2bf8c : 0xc99a55, 0, 1, 0);
    if (isSea) { band(.32, 0xd3a873, .08, 9, 1); band(.75, 0xa9764c, .12, 7, 2); band(1.3, 0x8a5a3c, .14, 8, 3); band(2.1, 0x754a33, .15, 6, 5); }
    else { band(.14, 0xa06a3f, .05, 40, 0); band(.4, 0x85553a, .14, 14, 1); band(1.3, 0x9a6845, .2, 9, 2); band(2.1, 0x7a4c36, .26, 8, 4); band(3.2, 0x8f5f42, .26, 7, 1); band(4.4, 0x6d4231, .3, 7, 3); band(5.6, 0x7d5039, .2, 9, 6); }
    for (let i = 0; i < W * HH / 260; i++) { g.fillStyle = Math.random() < .5 ? 'rgba(255,220,180,.07)' : 'rgba(40,15,10,.09)'; const r = rand(1, 4); g.beginPath(); g.ellipse(rand(0, W), rand(0, HH), r * 1.8, r, 0, 0, TAU); g.fill(); }
    const nS = isSea ? 26 : 70;
    for (let i = 0; i < nS; i++) { const x = rand(0, W), t = Math.min(0, topFn(x / W)), y = rand(BOTTOM + .3, t - 1), r = rand(4, 13), a = rand(-.4, .4); g.fillStyle = 'rgba(50,25,20,.4)'; g.beginPath(); g.ellipse(x + 1, yy(y) + 3, r * 1.15, r * .85, a, 0, TAU); g.fill(); g.fillStyle = css(jit(pick([0xb09a88, 0x9c8779, 0xc0aa94]), .1)); g.beginPath(); g.ellipse(x, yy(y), r, r * .72, a, 0, TAU); g.fill(); g.fillStyle = 'rgba(255,240,220,.25)'; g.beginPath(); g.ellipse(x - r * .2, yy(y) - r * .22, r * .55, r * .3, a, 0, TAU); g.fill(); }
    if (!isSea) for (let i = 0; i < 9; i++) { const x = rand(.05, .95) * W, y0 = yy(topFn(x / W) - .2); g.strokeStyle = 'rgba(88,50,34,.8)'; g.lineCap = 'round'; for (let k = 0; k < 6; k++) { let px = x, py = y0, a = Math.PI / 2 + rand(-.9, .9); for (let s = 0; s < 9; s++) { g.lineWidth = Math.max(.6, 4.5 - s * .5); g.beginPath(); g.moveTo(px, py); a += rand(-.35, .35); px += Math.cos(a) * 9; py += Math.sin(a) * 9; g.lineTo(px, py); g.stroke(); } } }
  }));
}
