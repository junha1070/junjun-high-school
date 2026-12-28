// ───────── 친구들의 머리카락: 조각을 붙이지 않고, 뿌리에서 끝까지 이어지는 매끈한 한 장으로 빚는다 ─────────
/* flow : 결의 흐름(u: 앞→뒤 또는 왼쪽→오른쪽)마다 곡선 하나를 받아 도톰한 다발과 둥근 끝이 있는 면을 만든다
   mane : 가르마에서 양옆으로 흘러내려 얼굴을 감싸는 머리     fringe : 앞머리     tail : 묶은 머리     crop : 짧은 머리
   좌표는 hero.js와 같은 시트 픽셀이고 hp(각도, 높이, 두피에서 띄운 거리)로 머리 위의 자리를 찾는다 */
const FOLKHAIR = typeof CLOSET === 'undefined' || !CLOSET ? null : (() => {
  const { V3, clamp, lerp, ss, gs, at3, gridGeo } = HERO.kit, FY = HERO.FY, PI = Math.PI, Y = y => FY - y, { hp, fz, wHair } = CLOSET.kit;
  const C = 0x563c31, DK = 0x3a2922, sm = x => x * x * (3 - 2 * x), h1 = i => { const x = Math.sin(i * 12.9898 + 4.1) * 43758.5453; return x - Math.floor(x); };
  const AX = V3(0, Y(238), -8); // 바깥쪽 방향을 재는 머리 가운데
  const outOf = p => { const v = V3(p.x, Math.max(0, p.y - AX.y) * .95, p.z + 8); return v.lengthSq() < 1e-6 ? V3(0, 1, 0) : v.normalize(); };

  /* path(u)   : 뿌리에서 끝까지의 점들    n : 다발 수   dep : 다발 사이 골의 깊이   tip : 골이 짧아지는 만큼(둥근 끝)   pinch : 끝이 모이는 정도
     bump(t,i) : 다발마다 더 부풀릴 값      th : 끝의 두께  k0 : 골이 시작되는 곳                                          */
  function flow(B, path, { n = 6, dep = 4, tip = .05, pinch = .3, th = 9, ns = 24, nt = 90, w = 'head', c = C, k0 = .12, bump, out = outOf, seed = 1, flip, tint = .05, per = 90, lip = .1, soft = .62, roll = [11, 0] } = {}) {
    const memo = new Map(), curve = u => { const k = Math.round(u * 4096); let c = memo.get(k); if (!c) { c = new THREE.CatmullRomCurve3(path(k / 4096).map(p => p.toArray ? p : V3(...p)), false, 'centripetal'); c.arcLengthDivisions = 60; memo.set(k, c); } return c; };
    const edge = Array.from({ length: n + 1 }, (_, i) => i && i < n ? (i + (h1(i * 3.7 + seed) - .5) * .42) / n : i / n), find = u => { let i = 0; while (i < n - 1 && u > edge[i + 1]) i++; return [i, clamp((u - edge[i]) / (edge[i + 1] - edge[i]), 0, 1)]; };
    const L0 = curve(.5).getLength(), col = [], NS = Math.max(40, Math.round(n * ns)), g = gridGeo(NS, nt, (s, t) => {
      const [i, f] = find(s), r = Math.pow(Math.sin(f * PI), soft), k = ss(k0, k0 + .3, t), e = t > 1 - lip ? (t - 1 + lip) / lip : 0, b = Math.min(1, t / (1 - lip));
      const re = roll[0] * Math.pow(1 - ss(0, .3 / n, s), 1.6) + roll[1] * Math.pow(1 - ss(0, .3 / n, 1 - s), 1.6); const mid = (edge[i] + edge[i + 1]) / 2, u = lerp(s, mid, pinch * Math.pow(b, 5) * .8), q = b * (1 - tip * (1 - r) * k - tip * .7 * h1(i + seed * 5)), p = curve(u).getPoint(clamp(q, 0, 1)), o = out(p, u, q);
      const fine = .55 * Math.sin(f * PI * 5 + i) * k, d = (Math.max(r, !roll[1] && i === n - 1 && f > .5 ? .8 : 0) - 1) * dep * k - re * ss(0, .12, t) + fine + (bump ? bump(q, i, f) : 0) - th * sm(e) * (1 - .2 * r);
      p.addScaledVector(o, d); if (e) p.y += 3.2 * sm(e); const z = lerp(1, lerp(.78, 1.05, r), k) * (1 + (h1(i * 7 + seed) - .5) * 2 * tint) * (1 - .3 * e); col.push(z, z, z); return p.toArray(); }, { wrap: false, flip, uv: (s, t) => [s * NS / ns * 1.15, t * L0 / per] });
    face(g); g.setAttribute('color', new THREE.Float32BufferAttribute(col, 3)); B.add('hair', g, w, c);
  }
  // 면이 바깥을 보게 뒤집는다
  function face(g) { const p = g.attributes.position, n = g.attributes.normal; let s = 0; for (let i = 0; i < p.count; i += 7) { const y = p.getY(i); s += n.getX(i) * p.getX(i) + n.getZ(i) * (p.getZ(i) + 8) + n.getY(i) * Math.max(0, y - AX.y); } if (s < 0) { const x = g.index.array; for (let i = 0; i < x.length; i += 3) [x[i], x[i + 1]] = [x[i + 1], x[i]]; for (let i = 0; i < n.array.length; i++) n.array[i] *= -1; } }
  // 두피를 덮는 속머리: 틈으로 살이 보이지 않게 한다
  const under = (B, yb, o = 3) => { const col = [], g = gridGeo(120, 40, (s, t) => { const lon = (s * 2 - 1) * PI, b = yb(lon), y = lerp(136 - o, b, Math.pow(t, 1.5)), p = hp(lon, y, o); col.push(.9, .9, .9); return p.toArray(); }, { uv: (s, t) => [s * 14, t * 2] }); g.setAttribute('color', new THREE.Float32BufferAttribute(col, 3)); B.add('hair', g, 'head', DK); };
  // 목 뒤로 보이는 안쪽 면
  const inner = (B, y1, a0, o, w) => { const col = [], g = gridGeo(60, 24, (s, t) => { const p = hp(lerp(a0, TAU - a0, s), lerp(205, y1, t), o); col.push(.72, .72, .72); return p.toArray(); }, { wrap: false, flip: true, uv: (s, t) => [s * 12, t * 3] }); g.setAttribute('color', new THREE.Float32BufferAttribute(col, 3)); B.add('hair', g, w, DK); };

  const brow = (p, sd, bk) => lon => { const a = Math.abs(lon); return a < 1.0 ? 146 + 70 * Math.pow(Math.abs(lon - p / 90), 1.1) : a < 1.75 ? lerp(222, sd, ss(1.0, 1.35, a)) : lerp(sd, bk, ss(1.75, 2.3, a)); };
  /* 가르마 p(px)에서 양쪽으로 흐르는 머리.  y1 끝 높이   in0·in1 얼굴 옆 각도(관자놀이·턱)   o0·o1 부풀기   wave·wl·ph 물결   tuck 끝이 안으로   flip 끝이 밖으로
     curl 곱슬의 크기   face 앞쪽 끝을 짧게(층)                                                                                                         */
  function mane(B, { p = 0, y1 = 350, in0 = .7, in1 = 1.0, in2, o0 = 13, o1 = 12, wave = 0, wl = 90, ph = 0, tuck = 0, flip = 0, curl = 0, face = 0, n = 7, dep = 4.5, tip = .035, pinch = .25, hair0 = 166, nt = 96, th = 9, soft, lift = 0 } = {}) {
    const long = y1 > 372, W = long ? wHair : 'head'; under(B, brow(p, 290, 330)); inner(B, y1 - (long ? 34 : 16), in1 + .12, 2.5, W);
    for (const g of [1, -1]) flow(B, u => {
      const e = Math.pow(u, .86), f = lerp(-.12, 1.72, Math.pow(u, .8)), R = 89 + o0 - 1, yb = y1 - face * Math.pow(1 - u, 2.2), a0 = lerp(.64, 1.95, Math.pow(u, .8)), P = [V3(p - g * 1.5, Y(225 - Math.sin(a0) * R), -8 + Math.cos(a0) * (R - 1))];
      const A = (k, y, o, q = 0) => P.push(hp(g * lerp(k, PI + .07, e) + wave * q * Math.sin((y - 210) / wl * PI + ph + u * 1.4), y, o + wave * 26 * q * Math.cos((y - 210) / wl * PI + ph + u * 1.4), .12 * (1 - ss(300, 360, y))));
      const top = 225 - .925 * (89 + o0), hi = ss(.12, .4, u); A(in0 * .3 + g * p / 150, lerp(hair0 - 8, top, hi), o0 + 1); A(in0 * .62 + g * p / 170, lerp(hair0 + 14, 152, hi), o0 + 1.5 + lift * (1 - u)); A(in0, lerp(206, 188, e), o0 + 2); A(lerp(in0, in1, .72), lerp(240, 228, e), o0 + 1.5, .3);
      const m = Math.max(2, Math.round((yb - 262) / 34)); for (let i = 0; i <= m; i++) { const t = i / m, y = lerp(268, yb, t), z = Math.pow(t, 3); A(lerp(in1, in2 ?? in1 + .06, t), y, lerp(o0 + 1, o1, sm(t)) - tuck * z + flip * z, Math.min(1, .35 + t)); } return P; },
      { n, dep, tip, pinch, th, nt, w: W, k0: .1, seed: g + 2, soft, flip: g < 0, bump: curl ? (t, i, f) => curl * ss(.2, .4, t) * (Math.sin(t * (y1 - 130) / 10.5 + i * 2.2) * .8 + .3) * Math.sin(f * PI) : undefined });
  }
  /* 앞머리: 정수리 앞에서 부챗살로 내려온다.  x0·x1 양 끝   y(u) 끝 높이   root 뿌리의 x 범위   bow 휘는 정도 */
  function fringe(B, { x0 = -70, x1 = 70, y = () => 234, root = [-60, 60], o = 16, o1 = 9, n = 6, dep = 3.6, bow = 0, tip = .075, pinch = .5, z0 = 22, puff = 0, th = 7, seed = 5, y0 = 134, top = 0 } = {}) {
    flow(B, u => { const X = lerp(x0, x1, u), r = lerp(root[0], root[1], u), Q = top ? [[r * .3, Y(top + 2), z0 - 16], [r * .52, Y(top), z0 + 4]] : [[r * .66, Y(150), z0 - 12], [r * .82, Y(143), z0 + 10]], N = 6; for (let i = 1; i <= N; i++) { const t = i / N, yy = lerp(136, y(u), Math.pow(t, .94)); Q.push(fz(lerp(r, X, Math.pow(t, .6)) + bow * Math.sin(t * PI), yy, lerp(lerp(top ? 11 : 6, o, ss(0, .42, t)), o1, ss(.4, 1, t)) + (puff + 2) * Math.sin(t * PI))); } return Q; },
      { n, dep, tip, pinch, th, nt: 60, ns: 22, seed, flip: false, k0: .2, lip: .13, roll: [9, 9] });
  }
  // 묶은 머리: 축을 따라 도는 통통한 다발.  R(t) 굵기
  function tail(B, axis, R, { n = 7, dep = 3.2, twist = .5, w = wHair, c = C, seed = 3 } = {}) {
    const q = new THREE.CatmullRomCurve3(axis.map(a => V3(...a))), N = 40, F = Array.from({ length: N + 1 }, (_, i) => { const T = q.getTangent(Math.min(.999, i / N)), a = V3(1, 0, 0); a.addScaledVector(T, -a.dot(T)).normalize(); return [q.getPoint(i / N), a, T.clone().cross(a).normalize()]; }), col = [];
    const g = gridGeo(150, 90, (s, t) => { const i = Math.min(N - 1, Math.floor(t * N)), m = t * N - i, [p, a, b] = F[i], P = p.clone().lerp(F[i + 1][0], m), x = s * n, f = x - Math.floor(x), r = Math.pow(Math.sin(f * PI), .62), an = s * TAU + twist * t * PI, d = Math.max(.2, (R(t) + (r - 1) * dep * ss(.02, .2, t) * (1 - ss(.9, 1, t)))), z = lerp(.78, 1.05, r); col.push(z, z, z); return P.addScaledVector(a, Math.cos(an) * d).addScaledVector(b, Math.sin(an) * d).toArray(); }, { uv: (s, t) => [s * 8, t * 2.2] });
    g.setAttribute('color', new THREE.Float32BufferAttribute(col, 3)); B.add('hair', g, w, c); }
  /* 짧은 머리: 옆은 귀 위, 뒤는 목덜미까지.  side·nape 끝 높이   puff 부풀기 */
  function crop(B, { side = 256, nape = 318, puff = 14, wave = 0, n = 9, p = 0, dep = 4.2, tip = .06, curl = 0, under_ = 1 } = {}) {
    if (under_) under(B, brow(p, side - 6, nape - 26), 2.4);
    for (const g of [1, -1]) flow(B, u => { const e = u, lon = k => g * lerp(k, PI + .07, Math.pow(e, .9)), yb = u < .3 ? lerp(side - 16, side, ss(0, .16, u)) : lerp(side, nape, ss(.3, .62, u)), a = lerp(.95, 1.9, u), R = 88 + puff, P = [V3(p + g * 1.5, Y(225 - Math.sin(a) * R), -8 + Math.cos(a) * R)]; [[.3, 225 - .925 * (89 + puff), puff + .5], [.5, 153, puff + 1.5], [.68, 184, puff + 1.5], [.9, 214, puff - 1]].forEach(([k, y, o], i) => P.push(hp(lon(k) + wave * Math.sin(i * 1.9 + u * 7), y, o))); if (yb > 236) P.push(hp(lon(1.16) + wave * .6, lerp(214, yb, .55), puff - 2)); P.push(hp(lon(1.14), yb, lerp(5, 4, u), .4)); return P; },
      { n, dep, tip: tip * .6, pinch: .22, th: 5, nt: 70, seed: g + 7, roll: [7, 0], bump: curl ? (t, i, f) => curl * (Math.sin(t * 13 + i * 2.4) * .8 + .2) * Math.sin(f * PI) : undefined });
  }

  const DO = {
    // 김준하: 가르마를 타서 내린 긴 머리, 끝만 살짝 굽이친다
    long(B) { mane(B, { p: 7, y1: 500, in0: .64, in1: 1.02, in2: 1.12, o0: 13, o1: 15, wave: .075, wl: 92, n: 8, tip: .03 }); },
    // 장희주: 곧고 긴 머리
    long2(B) { mane(B, { p: 0, y1: 476, in0: .62, in1: .98, in2: 1.06, o0: 12, o1: 12, wave: .05, wl: 96, n: 8, tip: .025 }); },
    // 공주희: 풍성하게 물결치는 금발과 가운데로 모이는 앞머리
    wavy(B) { mane(B, { p: 0, y1: 474, in0: .72, in1: 1.0, in2: 1.02, o0: 15, o1: 19, wave: .15, wl: 62, n: 8, dep: 5.5, tip: .05, pinch: .35 }); for (const g of [1, -1]) fringe(B, { x0: g * 3, x1: g * 82, root: [g * -2, g * 60], y: u => 222 + 46 * Math.pow(u, 1.5), n: 4, bow: g * 5, o: 18, o1: 11, seed: 4 + g, tip: .06 }); },
    // 김민경: 모자 아래 안으로 말린 단발과 일자 앞머리
    capbob(B) { mane(B, { y1: 352, in0: .74, in1: .98, in2: .94, o0: 12, o1: 13, tuck: 9, n: 6, tip: .02 }); fringe(B, { x0: -78, x1: 78, y: u => 230 + 6 * Math.pow(u * 2 - 1, 2), n: 6, o: 13, o1: 8, tip: .05 }); },
    // 문규원: 동글동글 부푼 곱슬머리
    curly(B) { mane(B, { p: 3, y1: 448, in0: .74, in1: 1.02, in2: 1.0, o0: 17, o1: 27, wave: .06, wl: 40, curl: 9, n: 8, dep: 8, tip: .07, pinch: .5, th: 14, nt: 150, soft: .55 }); fringe(B, { x0: -81, x1: 81, y: u => 230 + 8 * Math.pow(u * 2 - 1, 2), n: 6, o: 18, o1: 11, dep: 5, tip: .07, pinch: .6, bow: 3 }); },
    // 이채민: 끝이 밖으로 살짝 뻗친 층진 단발, 옆으로 넘긴 앞머리
    layered(B) { mane(B, { p: 14, y1: 354, in0: .72, in1: 1.0, in2: 1.06, o0: 13, o1: 10, flip: 9, face: 10, n: 6, tip: .05, pinch: .4 }); fringe(B, { x0: -82, x1: 20, root: [-60, 26], y: u => 250 - 30 * Math.sin(u * PI * .62), n: 5, bow: 8, o: 17, tip: .07 }); fringe(B, { x0: 16, x1: 82, root: [18, 60], y: u => 214 + 44 * u, n: 2, bow: -3, o: 16, tip: .04, seed: 9 }); },
    // 박예은: 안으로 말린 단정한 단발, 옆으로 넘긴 앞머리
    sidebob(B) { mane(B, { p: 12, y1: 346, in0: .72, in1: .98, in2: .92, o0: 13, o1: 14, tuck: 11, n: 5, tip: .018, dep: 3.8 }); fringe(B, { x0: -82, x1: 26, root: [-60, 26], y: u => 243 - 20 * Math.sin(u * PI * .7), n: 4, bow: 7, o: 16, tip: .045, dep: 3, pinch: .35 }); fringe(B, { x0: 20, x1: 82, root: [18, 60], y: u => 218 + 40 * u, n: 2, bow: -3, o: 15, tip: .03, seed: 9 }); },
    // 김라라: 꽉 찬 앞머리와 둥근 단발
    fullbob(B) { mane(B, { p: 0, y1: 346, in0: .74, in1: .98, in2: .92, o0: 14, o1: 15, tuck: 11, n: 6, tip: .015, dep: 3.6 }); fringe(B, { x0: -81, x1: 81, y: u => 236 + 7 * Math.pow(u * 2 - 1, 2), n: 7, o: 17, o1: 10, tip: .035, dep: 3, pinch: .3 }); },
    // 김가영: 가운데 가르마 칼단발
    straight(B) { mane(B, { p: 0, y1: 354, in0: .7, in1: .97, in2: .95, o0: 11, o1: 11, tuck: 4, n: 7, tip: .012, dep: 3.2, pinch: .12 }); },
    // 고은진: 밖으로 뻗친 붉은 중단발, 갈라진 앞머리
    flick(B) { mane(B, { p: 4, y1: 384, in0: .72, in1: 1.0, in2: 1.1, o0: 15, o1: 12, flip: 20, face: 14, n: 7, dep: 5, tip: .07, pinch: .6, wave: .04 }); fringe(B, { x0: -81, x1: 81, y: u => 236 + 12 * Math.pow(u * 2 - 1, 2), n: 7, o: 18, o1: 10, tip: .1, dep: 4.4, pinch: .7, bow: 4 }); },
    // 길보경: 낮게 묶은 양갈래
    pigtails(B) {
      under(B, brow(0, 262, 296), 3); for (const g of [1, -1]) { const T = V3(g * 86, Y(300), -48);
        flow(B, u => { const a = lerp(.75, 2.35, u), R = 101; return [V3(g * 1.2, Y(225 - Math.sin(a) * R), -8 + Math.cos(a) * R), hp(g * lerp(.3, PI + .04, u), lerp(150, 131, ss(.1, .4, u)), 12.5), hp(g * lerp(.52, PI + .05, u), lerp(182, 160, u), 13), hp(g * lerp(.88, PI + .06, u), lerp(218, 214, u), 12), hp(g * lerp(1.18, PI - .12, u), lerp(256, 272, u), 9), hp(g * lerp(1.45, PI - .6, u), lerp(280, 300, u), 7), [T.x + g * 2, T.y + (.5 - u) * 14, T.z + (.5 - u) * 18]]; }, { n: 6, dep: 3.6, tip: 0, pinch: .1, th: 2, nt: 80, seed: g + 4 });
        B.add('matte', at3(new THREE.TorusGeometry(10.5, 4.4, 10, 24), T.x + g * 5, T.y - 5, T.z + 2, PI / 2 - .35, g * .5, 0), 'head', 0x8c3f2c);
        tail(B, [[T.x + g * 3, T.y, T.z], [T.x + g * 16, Y(326), T.z + 4], [T.x + g * 24, Y(366), T.z + 14], [T.x + g * 19, Y(412), T.z + 24], [T.x + g * 10, Y(454), T.z + 28]], t => lerp(8, 21, sm(Math.min(1, t * 3))) * Math.sqrt(Math.max(.001, 1 - Math.pow(Math.max(0, t - .3) / .7, 2.6))), { n: 6, twist: g * .9, w: (x, y) => { const k = ss(330, 430, y) * .75; return [['head', 1 - k], ['spine', k]]; } });
        fringe(B, { x0: g * 6, x1: g * 82, root: [g * -2, g * 58], y: u => 206 + 60 * Math.pow(u, 1.2), n: 3, bow: g * 6, o: 15, o1: 9, seed: 6 + g, tip: .05 }); } },
    // 박곽돌: 부스스한 짧은 머리
    messy(B) { crop(B, { puff: 15, n: 9, tip: .1, dep: 5, wave: .03 }); fringe(B, { top: 128, x0: -81, x1: 81, root: [-60, 60], y: u => 232 + 7 * Math.sin(u * 11), n: 7, o: 20, o1: 9, tip: .1, dep: 4.6, pinch: .6, bow: 5, puff: 2 }); },
    // 동스청: 가르마를 타서 크게 넘긴 갈색 머리
    curtain(B) { crop(B, { puff: 16, n: 8, side: 252, nape: 314, p: -20 }); fringe(B, { top: 128, x0: 6, x1: 82, root: [-24, 58], y: u => 208 + 40 * Math.sin(u * PI * .6), n: 5, o: 21, o1: 9, puff: 8, bow: 12, dep: 4.6, tip: .06, pinch: .45, th: 8 }); fringe(B, { top: 128, x0: -40, x1: -82, root: [-22, -60], y: u => 206 + 40 * Math.sin(u * PI * .6), n: 3, o: 20, o1: 9, puff: 6, bow: -7, dep: 4.2, tip: .05, pinch: .4, seed: 8 }); },
    // 훈남준: 자연스럽게 흐트러진 앞머리
    tousled(B) { crop(B, { puff: 16, n: 9, side: 254, nape: 316, wave: .03 }); fringe(B, { top: 128, x0: -81, x1: 81, root: [-60, 60], y: u => 238 + 5 * Math.sin(u * 13 + 1) + 6 * Math.pow(u * 2 - 1, 2), n: 7, o: 21, o1: 10, puff: 3, bow: 7, dep: 4.4, tip: .09, pinch: .6 }); },
    // 기자: 짧고 둥근 곱슬머리
    curls(B) { crop(B, { puff: 17, n: 9, dep: 6, curl: 6, nape: 312, side: 250 }); fringe(B, { top: 128, x0: -81, x1: 81, root: [-34, 34], y: u => 206 + 12 * Math.pow(u * 2 - 1, 2), n: 7, o: 26, o1: 16, puff: 5, dep: 6, tip: .08, pinch: .5, th: 14, bow: 6 }); },
    undercap(B) { crop(B, { puff: 5, side: 258, nape: 306, dep: 2.4 }); },
    // 높이 묶은 머리 (치어리더)
    pony(B) {
      under(B, brow(0, 262, 318), 3); const T = V3(0, Y(150), -92); for (const g of [1, -1]) flow(B, u => { const a = lerp(.62, 1.5, u), lo = g * lerp(.5, PI - .1, u); return [hp(g * lerp(.02, .9, Math.pow(u, .5)), lerp(172, 256, Math.pow(u, .6)), 6).lerp(hp(lo, lerp(200, 308, u), 5), Math.pow(u, 1.3)), hp(g * lerp(.3, PI - .5, u), lerp(154, 236, u), 11), hp(g * lerp(1.2, PI - .3, u), lerp(142, 190, u), 11), [T.x + g * lerp(5, 3, u), T.y + (.5 - u) * 14, T.z + 4]]; }, { n: 6, dep: 3, tip: 0, pinch: .1, th: 2, nt: 60, seed: g + 4, flip: g > 0 });
      B.add('matte', at3(new THREE.TorusGeometry(11, 5, 10, 24), 0, T.y + 2, T.z - 6, .5, 0, 0), 'head', 0xf2c744); tail(B, [[0, T.y, T.z - 2], [0, Y(142), T.z - 26], [0, Y(186), T.z - 48], [4, Y(250), T.z - 44], [0, Y(330), T.z - 24]], t => lerp(9, 25, sm(Math.min(1, t * 3))) * Math.sqrt(Math.max(.001, 1 - Math.pow(Math.max(0, t - .3) / .7, 2.6))), { n: 7, twist: .8, w: 'head' });
      fringe(B, { x0: -66, x1: 66, y: u => 232 + 8 * Math.pow(u * 2 - 1, 2), n: 6, o: 13, o1: 8, tip: .06 }); for (const g of [1, -1]) flow(B, u => [hp(g * (.8 + u * .14), 200, 12), hp(g * (.95 + u * .14), 250, 11), hp(g * (.98 + u * .13), 296, 8), hp(g * (1.02 + u * .1), 328, 7)], { n: 1, ns: 40, dep: 5, tip: .02, pinch: .9, nt: 40, k0: 0, th: 5, flip: g < 0 }); },
  };
  return { DO, flow, mane, fringe, tail, crop };
})();
