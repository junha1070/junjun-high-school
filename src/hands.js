// ───────────────────────── 손: 팔뚝 비틀림 · 손목 · 손가락 관절. 손바닥 자리와 방향을 주면 팔 전체를 거꾸로 계산한다 ─────────────────────────
/* 손의 자리(P): p 손바닥이 닿는 곳 · d 손가락이 뻗는 쪽 · n 손바닥이 보는 쪽 · e 팔꿈치가 나가는 쪽 (모두 기준 물건이나 상체의 좌표)
   c 손가락 굽힘 [검지, 중지, 약지·새끼] 0 펴기 ~ 1 꽉 쥐기 · t 엄지 맞댐 0~1 · g 쥔 것의 반지름(m) · o 손바닥의 어디로 쥐나 (0 손목 ~ 1 손끝) */
const PALM = (() => {
  const { V3, ss, clamp, GI } = HERO.kit, FY = HERO.FY, K = 1.62 / 885, Q = THREE.Quaternion, X = V3(1, 0, 0), TILT = .1, C = Math.cos(TILT), S_ = Math.sin(TILT);
  const BASE = 17, NB = 12, { FING: FIN, THUM: TH } = HERO.kit;
  const REST = [.12, .17, .22, .27], DEEP = [1.4, 1.7]; // 힘을 뺀 손의 굽힘, 다 쥐었을 때 마디마다의 각도
  const seg = (x, y, z, a, b) => { const X_ = b[0] - a[0], Y_ = b[1] - a[1], Z_ = b[2] - a[2], t = clamp(((x - a[0]) * X_ + (y - a[1]) * Y_ + (z - a[2]) * Z_) / (X_ * X_ + Y_ * Y_ + Z_ * Z_), 0, 1); return Math.hypot(x - a[0] - X_ * t, y - a[1] - Y_ * t, z - a[2] - Z_ * t); }, line = (x, y, z, P) => Math.min(seg(x, y, z, P[0], P[1]), seg(x, y, z, P[1], P[2]), seg(x, y, z, P[2], P[3]));
  // 팔뚝에 붙은 점을 비틀림 뼈 · 손 · 손가락 뼈로 나눈다. 체형을 바꾼 뒤에 set을 부른다 (체형 계산은 원래 뼈로 하므로)
  function split(p, si, sw, base = BASE) {
    const out = []; for (let j = 0, o = 0; j < p.length; j += 3, o += 4) { let a = -1; for (let k = 0; k < 4; k++) if (sw[o + k] > 0 && (si[o + k] === GI.foreL || si[o + k] === GI.foreR)) a = k; if (a < 0) continue; const y = FY - p[j + 1]; if (y < 522) continue; const L = si[o + a] === GI.foreL, g = L ? 1 : -1, b = base + (L ? 0 : NB), W = sw[o + a], add = [];
      const x0 = p[j] - g * 130, y0 = p[j + 1] - (FY - 608), z0 = p[j + 2] + 12, x = L ? -x0 : x0, ly = y0 * C + z0 * S_, lz = -y0 * S_ + z0 * C, tw = ss(522, 582, y), h = 1 - ss(-9, 4, ly);
      if (h <= 0) add.push([b, tw]); else if (h < 1) add.push([b, 1 - h], [b + 1, h]); else {
        let f = -1, d = 1e9; for (let i = 0; i < 4; i++) { const q = line(x, ly, lz, FIN[i]) - FIN[i][4]; if (q < d) { d = q; f = i; } } const dt = line(x, ly, lz, TH), P = FIN[f];
        if (dt - 5.4 < d && ly > -52) { const u = (q, r) => ((x - q[0]) * (r[0] - q[0]) + (ly - q[1]) * (r[1] - q[1]) + (lz - q[2]) * (r[2] - q[2])) / ((r[0] - q[0]) ** 2 + (r[1] - q[1]) ** 2 + (r[2] - q[2]) ** 2), v = ss(.15, 1, u(TH[0], TH[1])) * (1 - ss(7.6, 12, dt)), e = v * ss(-.32, .32, u(TH[2], TH[3])); if (v < 1) add.push([b + 1, 1 - v]); if (v - e > 0) add.push([b + 10, v - e]); if (e > 0) add.push([b + 11, e]); }
        else { const w1 = 1 - ss(P[0][1] - 5, P[0][1] + 5, ly), w2 = 1 - ss(P[1][1] - 4.5, P[1][1] + 4.5, ly), n = b + 2 + f * 2; if (w1 < 1) add.push([b + 1, 1 - w1]); if (w1 - w2 > 0) add.push([n, w1 - w2]); if (w2 > 0) add.push([n + 1, w2]); } }
      let rest = 1; for (const q of add) rest -= q[1]; out.push(o, a, W, rest, add); }
    return () => { for (let i = 0; i < out.length; i += 5) { const o = out[i], a = out[i + 1], W = out[i + 2], rest = out[i + 3], add = out[i + 4]; let k = 0; const put = (b, w) => { if (w <= .002) return; if (k === 0) { si[o + a] = b; sw[o + a] = w * W; k = 1; return; } for (let q = 0; q < 4; q++) if (q !== a && sw[o + q] <= 0) { si[o + q] = b; sw[o + q] = w * W; return; } sw[o + a] += w * W; }; const l = add.slice().sort((x, y) => y[1] - x[1]); if (rest > .002) l.push([si[o + a], rest]); l.sort((x, y) => y[1] - x[1]); for (const [b, w] of l) put(b, w); } }; }
  // 뼈 만들기. at(x, y, z): 기준 몸의 점이 이 체형에서 어디인지 (미터)
  function bones(R, at) {
    const H = {}, list = []; R.root.updateMatrixWorld(true); for (const [S, g] of [['L', 1], ['R', -1]]) { const F = R.J['fore' + S], grp = (par, w, q) => { const o = new THREE.Group(); par.add(o); o.position.copy(par.worldToLocal(V3(...w))); if (q) o.quaternion.copy(q); o.updateMatrixWorld(true); list.push(o); return o; }, P = a => { const x = (g > 0 ? -a[0] : a[0]), y = a[1] * C - a[2] * S_, z = a[1] * S_ + a[2] * C; return at(g * 130 + x, FY - 608 + y, -12 + z); };
      const wp = at(g * 130, FY - 608, -12), fw = F.getWorldPosition(V3()), tw = grp(F, [0, 1, 2].map(i => fw.getComponent(i) * .5 + wp[i] * .5)), q0 = F.getWorldQuaternion(new Q()).invert().multiply(new Q().setFromAxisAngle(X, TILT)), hand = grp(tw, wp, q0), f = [0, 1, 2, 3].map(i => { const a = grp(hand, P(FIN[i][0])); return [a, grp(a, P(FIN[i][1]))]; }), th = grp(hand, P(TH[0])), tt = grp(th, P(TH[2]));
      const w = tw.position.clone().add(hand.position), up = F.position.length(), lo = Math.hypot(w.y, w.z); H[S] = { g, tw, hand, q0, f, th, tt, up, lo, wx: w.x, de: Math.atan2(w.z, -w.y), k: hand.worldToLocal(V3(...P([0, -40, 0]))).length() / 40 / K }; }
    H.list = list; H.on = 1; rest({ H }); return H; }
  const TA = V3(0, 1, 0), _q = new Q(), _r = new Q(), _s = new Q(), _u = new Q(), _m = new THREE.Matrix4(), _x = V3(), _y = V3(), _z = V3(), _d = V3(), _n = V3(), _p = V3(), _e = V3(), _o = V3(), _T = V3(), _v = V3(), _w = V3(), _E = new THREE.Euler();
  const lin = (a, b, w) => a + (b - a) * w;
  function curl(h, S, c = REST, t = .1, w = 1) { const H = h.H && h.H[S]; if (!H) return; h.H.on = 1; const l = typeof c === 'number' ? [c, c, c, c] : c.length < 4 ? [...c, c[2] > .5 ? c[2] : c[2] + .04] : c; for (let i = 0; i < 4; i++) { const [a, b] = H.f[i]; a.rotation.x = lin(a.rotation.x, l[i] * DEEP[0], w); b.rotation.x = lin(b.rotation.x, Math.max(-.25, l[i] * DEEP[1]), w); } const g = H.g; H.th.rotation.set(lin(H.th.rotation.x, t * .3, w), lin(H.th.rotation.y, -g * (t < 0 ? t * .3 : t * 1.05), w), lin(H.th.rotation.z, g * (t < 0 ? t * .5 : t * .15), w)); H.tt.rotation.set(lin(H.tt.rotation.x, t > 0 ? t * .35 : 0, w), 0, lin(H.tt.rotation.z, g * Math.max(0, t) * .7, w)); }
  function rest(h) { const H = h.H; if (!H || !H.on) return; for (const S of ['L', 'R']) { const g = H[S].g; H[S].tw.quaternion.setFromAxisAngle(TA, g * .6); H[S].hand.quaternion.setFromAxisAngle(TA, g * .42).multiply(H[S].q0); curl(h, S); } H.on = 0; }
  const frame = (d, n, o) => { _y.copy(d).normalize().negate(); _z.copy(n).negate(); _z.addScaledVector(_y, -_z.dot(_y)); if (_z.lengthSq() < 1e-6) _z.set(0, 0, 1).addScaledVector(_y, -_y.z); _z.normalize(); _x.crossVectors(_y, _z); return o.setFromRotationMatrix(_m.makeBasis(_x, _y, _z)); };
  const basis = (a, p, o) => { _x.copy(a).normalize(); _y.copy(p).addScaledVector(_x, -p.dot(_x)); if (_y.lengthSq() < 1e-6) _y.set(0, 0, 1).addScaledVector(_x, -_x.z); _y.normalize(); _z.crossVectors(_x, _y); return o.setFromRotationMatrix(_m.makeBasis(_x, _y, _z)); };
  // 손을 상체 좌표의 방향으로 돌린다 (qh: 손의 목표 방향). 팔뚝과 손목이 나누어 비튼다
  function wrist(h, S, qh, w = 1) { const H = h.H[S], J = h.J; _q.copy(J['arm' + S].quaternion).multiply(J['fore' + S].quaternion).invert().multiply(qh); _r.copy(_q).multiply(_s.copy(H.q0).invert()); let a = 2 * Math.atan2(_r.y, _r.w); if (a > Math.PI) a -= Math.PI * 2; if (a < -Math.PI) a += Math.PI * 2; a = clamp(a * .6, -1.7, 1.7); _u.setFromAxisAngle(TA, a); H.tw.quaternion.slerp(_u, w); _u.invert().multiply(_q); H.hand.quaternion.slerp(_u, w); h.H.on = 1; }
  function turn(h, S, d, n, w = 1) { if (!h.H) return; wrist(h, S, frame(_d.set(...d), _n.set(...n), new Q()), w); }
  const QH = new Q(), M1 = new Q(), M2 = new Q(), QA = new Q();
  function reach(h, S, P, w = 1, from) { // from: 상체에 붙은 물건 (없으면 P는 상체 좌표)
    const H = h.H && h.H[S]; if (!H) return; const J = h.J, A = J['arm' + S], F = J['fore' + S], g = H.g; _d.set(...P.d); _n.set(...P.n); _p.set(...P.p); _e.set(...(P.e || [g * .6, -1, -.25])); if (from) { from.updateMatrix(); _p.applyMatrix4(from.matrix); _d.applyQuaternion(from.quaternion); _n.applyQuaternion(from.quaternion); }
    frame(_d, _n, QH); const k = K * (H.k || 1); _o.set((P.x || 0) * -g * k, -(P.o === undefined ? 34 : P.o * 74) * k, -9.5 * k - (P.g || 0)).applyQuaternion(QH); _T.copy(_p).sub(_o).sub(A.position);
    const a = H.up, b = H.lo, wx = H.wx, D = clamp(_T.length(), Math.hypot(wx, Math.abs(a - b)) + .03, Math.hypot(wx, (a + b) * .996)), cq = clamp((D * D - wx * wx - a * a - b * b) / (2 * a * b), -1, 1), q = Math.acos(cq), f = H.de - q; _v.set(wx, -a - b * cq, b * Math.sin(q)); basis(_T, _e, M1); _w.set(0, -a, 0).addScaledVector(_v, a * _v.y / _v.lengthSq()); basis(_v, _w, M2); QA.copy(M1).multiply(M2.invert());
    A.quaternion.slerp(QA, w); F.rotation.set(lin(F.rotation.x, f, w), 0, 0); wrist(h, S, QH, w); curl(h, S, P.c, P.t === undefined ? .3 : P.t, w); }
  const both = (h, L, R, w = 1, from) => { reach(h, 'L', L, w, from); reach(h, 'R', R, w, from); };
  const mir = P => ({ ...P, p: [-P.p[0], P.p[1], P.p[2]], d: [-P.d[0], P.d[1], P.d[2]], n: [-P.n[0], P.n[1], P.n[2]], ...(P.e && { e: [-P.e[0], P.e[1], P.e[2]] }) });
  // 손에 붙는 물건: 손 뼈에 달면 손과 함께 움직인다. 원점은 손바닥 한가운데
  const spot = (h, S) => { const H = h.H && h.H[S]; if (!H) return h.J['fore' + S]; if (!H.at) { H.at = new THREE.Group(); H.at.position.set(0, -34 * K * H.k, -9.5 * K * H.k); H.hand.add(H.at); } return H.at; };
  // ── 부드럽게: 어깨 → 팔꿈치 → 손목 순서로 조금씩 늦게 따라온다. 자세가 바뀌어도 팔이 튀지 않고, 손끝이 뒤따라 흐른다 ──
  // 시간이 짧을수록 딱 붙는다(초). 손뼉처럼 두 손이 만나야 하는 동작은 TIGHT배로 줄인다
  const LAG = { torso: .035, head: .06, arm: .05, fore: .075, hand: .1 }, TIGHT = .15, FLICK = .55, SOFT_T = .5;
  function soften(a, dt, on, tight) {
    const h = a.rig, J = h.J; if (!J || !J.armL || !h.H) return; if (on) a.soft = SOFT_T; else a.soft = Math.max(0, (a.soft || 0) - dt); if (!a.soft) { a.sf = null; return; }
    const m = (tight ? TIGHT : 1) * (on ? 1 : a.soft / SOFT_T), L = [[J.torso, LAG.torso], [J.head, LAG.head]]; for (const S of ['L', 'R']) L.push([J['arm' + S], LAG.arm], [J['fore' + S], LAG.fore], [h.H[S].tw, LAG.fore], [h.H[S].hand, LAG.hand]);
    if (!a.sf || dt > .2) { a.sf = L.map(([o]) => o.quaternion.clone()); return; } let i = 0, raw = 0; for (const [o, k] of L) { const q = a.sf[i++], u = 1 - Math.exp(-dt / Math.max(.001, k * m)); if (k === LAG.fore && o !== h.H.L.tw && o !== h.H.R.tw) raw = o.rotation.x; q.slerp(o.quaternion, u); o.quaternion.copy(q); if (o === J.foreL || o === J.foreR) h.H[o === J.foreL ? 'L' : 'R'].fl = clamp((o.rotation.x - raw) * FLICK, -.45, .45); }
    if (!tight) for (const S of ['L', 'R']) h.H[S].hand.rotateX(h.H[S].fl * m); h.H.on = 1; }
  return { soften, split, bones, rest, curl, turn, reach, both, mir, spot, BASE };
})();
