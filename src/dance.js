// ───────────────────────── 춤: 키프레임 → 관절 (발은 바닥 위치에 고정하고 다리를 거꾸로 계산한다) ─────────────────────────
/* 한 줄 = 그 시각의 자세. 길이는 주인공 기준 미터, 각도는 라디안. L·R의 x는 자기 쪽 바깥이 +
   t 시각  m 표의 순서(1~7)  e 여기로 올 때의 움직임(out 탁 끊기 · back 튕겨 넘기기 · io 부드럽게)
   h [옆, 위아래, 앞뒤] 골반     r [숙임, 돌림, 기울임] 골반     s [숙임, 돌림, 기울임] 상체     n [끄덕, 돌림, 갸웃] 머리
   L·R [옆, 위, 앞, 팔꿈치 방향 옆, 위, 앞] 어깨에서 잰 손 자리     f [왼발, 오른발], 발 = [옆, 들기, 앞, 벌림, 발끝 내림]     b 박자마다 가라앉는 깊이 */
const DANCE_A = [ // 아일릿 it's me
  { t: 0, m: 1, h: [-.02, -.055, 0], r: [0, .1, .02], s: [.05, .06, .05], n: [.12, -.05, -.1], L: [.17, -.3, .06, 1, -.1, -.4], R: [.02, .27, .245, 1, -.7, .1], f: [[.1, 0, .03, .25, .12], [.095, 0, -.01, .2, 0]], b: .006 },
  { t: .5, e: 'io', h: [.02, -.03, 0], r: [0, -.05, -.02], s: [.02, -.05, -.04], n: [.03, .1, .08], L: [.17, -.3, .06, 1, -.1, -.4], R: [.05, .27, .245, 1, -.7, .1], f: [[.1, 0, .03, .25, 0], [.095, 0, -.01, .2, .1]], b: .01 },
  { t: 1, m: 2, e: 'out', h: [-.085, -.02, 0], r: [0, 0, -.05], s: [0, -.12, .06], n: [-.02, .15, .06], L: [.3, .02, .14, .4, -1, -.3], R: [.26, .06, .14, .5, -1, -.3], f: [[.2, .07, .06, .2, .5], [.085, 0, 0, .25, 0]], b: 0 },
  { t: 1.6, e: 'io', h: [-.09, -.035, 0], r: [0, 0, -.07], s: [0, -.1, .1], n: [-.02, .12, .08], L: [.34, .2, .1, .6, -1, -.2], R: [.31, .2, .1, .6, -1, -.2], f: [[.3, .17, .1, .2, .5], [.085, 0, 0, .25, 0]], b: 0 },
  { t: 2.2, m: 3, e: 'out', h: [-.1, .0, 0], r: [0, 0, -.13], s: [-.03, 0, .16], n: [-.1, .1, .05], L: [.185, .412, .02, 1, .1, -.3], R: [.185, .412, .02, 1, .1, -.3], f: [[.4, .3, .15, .15, .45], [.085, 0, 0, .25, 0]], b: 0 },
  { t: 2.8, e: 'io', h: [-.09, -.02, 0], r: [0, .1, -.1], s: [0, .1, .1], n: [-.04, .1, .03], L: [.24, .37, .1, 1, 0, -.2], R: [.24, .37, .1, 1, 0, -.2], f: [[.32, .17, .16, .15, .4], [.085, 0, 0, .25, 0]], b: 0 },
  { t: 3.5, m: 4, e: 'back', h: [.035, -.065, .02], r: [.02, .55, .03], s: [.06, .28, -.05], n: [.02, -.5, .06], L: [.3, .02, .12, .5, -1, -.2], R: [-.02, .0, .25, 1, -.6, 0], f: [[.14, 0, .1, .75, 0], [.1, 0, -.05, -.1, .3]], b: .012 },
  { t: 4.1, e: 'io', h: [0, -.03, .01], r: [.02, .2, 0], s: [.02, .1, 0], n: [.02, -.15, -.03], L: [.22, -.12, .22, 1, -.6, -.1], R: [.2, -.12, .22, 1, -.6, -.1], f: [[.15, 0, .06, .5, 0], [.14, 0, -.01, .3, 0]], b: .02 },
  { t: 4.8, m: 5, e: 'back', h: [0, -.155, -.02], r: [.12, 0, 0], s: [.2, 0, 0], n: [-.16, .1, .06], L: [.14, -.26, .24, 1, -.1, -.1], R: [.14, -.26, .24, 1, -.1, -.1], f: [[.17, 0, .02, .5, 0], [.17, 0, .02, .5, 0]], b: 0 },
  { t: 5.35, e: 'io', h: [0, -.07, 0], r: [.05, 0, .02], s: [.1, .05, -.04], n: [-.04, .1, .08], L: [.2, -.14, .26, 1, -.4, 0], R: [.2, -.14, .26, 1, -.4, 0], f: [[.17, 0, .02, .5, 0], [.17, 0, .02, .5, 0]], b: .015 },
  { t: 6, m: 6, e: 'out', h: [0, -.005, .01], r: [0, 0, 0], s: [-.02, 0, 0], n: [.06, 0, 0], L: [.035, .06, .27, 1, -.5, .1], R: [.035, .06, .27, 1, -.5, .1], f: [[.11, 0, .02, .3, .22], [.11, 0, .02, .3, .22]], b: 0 },
  { t: 6.45, e: 'io', h: [.03, -.05, .01], r: [.02, -.1, -.03], s: [.04, -.05, 0], n: [.08, 0, -.05], L: [.1, .04, .27, 1, -.8, .1], R: [.1, .1, .27, 1, -.5, .1], f: [[.12, 0, .02, .35, 0], [.11, 0, .02, .3, .1]], b: 0 },
  { t: 7, m: 7, e: 'back', h: [.05, -.03, .01], r: [0, -.18, -.06], s: [-.03, -.1, .1], n: [-.02, .22, -.14], L: [.12, .085, .235, .8, -1, .1], R: [.13, .335, .17, 1, .1, 0], f: [[.12, 0, .02, .35, 0], [.13, 0, .06, .4, .35]], b: 0 },
];
const DANCE_B = [ // 코르티스 REDRED (좌우를 뒤집은 것)
  { t: 0, m: 1, h: [0, -.125, -.01], r: [.08, 0, 0], s: [.14, 0, 0], n: [-.08, 0, 0], L: [-.09, -.01, .275, 1, -.7, .2], R: [-.09, -.05, .215, 1, -.7, .2], f: [[.215, 0, 0, .5, 0], [.215, 0, 0, .5, 0]], b: .012 },
  { t: .6, e: 'back', h: [0, -.065, 0], r: [.04, 0, 0], s: [.05, 0, 0], n: [.08, 0, 0], L: [-.02, -.05, .27, 1, -.7, .2], R: [-.02, -.09, .22, 1, -.7, .2], f: [[.215, 0, 0, .5, 0], [.215, 0, 0, .5, 0]], b: .02 },
  { t: 1.2, m: 2, e: 'out', h: [0, -.03, 0], r: [-.03, 0, 0], s: [-.07, 0, 0], n: [-.08, 0, 0], L: [.28, .215, .06, .7, -1, -.3], R: [.28, .215, .06, .7, -1, -.3], f: [[.21, 0, 0, .5, 0], [.21, 0, 0, .5, 0]], b: 0 },
  { t: 1.8, e: 'io', h: [-.03, -.09, 0], r: [.04, -.1, 0], s: [.06, -.1, 0], n: [.06, .05, -.05], L: [.24, .1, .16, .8, -1, 0], R: [.24, .1, .16, .8, -1, 0], f: [[.21, 0, 0, .5, 0], [.21, 0, 0, .5, 0]], b: .015 },
  { t: 2.4, m: 3, e: 'out', h: [.12, -.095, 0], r: [.05, .22, -.05], s: [.1, .2, -.1], n: [-.02, -.25, .08], L: [-.09, -.05, .215, 1, -.7, .2], R: [-.09, -.01, .275, 1, -.7, .2], f: [[.22, 0, .01, .6, 0], [.25, 0, 0, .35, .12]], b: 0 },
  { t: 2.95, e: 'io', h: [-.05, -.05, 0], r: [.02, 0, .02], s: [.04, 0, .04], n: [0, 0, 0], L: [.14, -.12, .24, 1, -.4, -.2], R: [.2, -.22, -.06, .5, -.2, -1], f: [[.13, .02, 0, .2, .3], [.13, 0, 0, .2, 0]], b: 0 },
  { t: 3.3, e: 'out', h: [-.075, -.015, 0], r: [.02, -.12, .05], s: [.05, .15, .02], n: [.03, 0, -.04], L: [.22, -.22, -.12, .4, -.2, -1], R: [.12, .02, .27, .9, -1, -.1], f: [[.1, .22, .13, .05, .3], [.1, 0, 0, .2, 0]], b: 0 },
  { t: 3.55, e: 'io', h: [0, -.045, 0], r: [.04, 0, 0], s: [.06, 0, 0], n: [.06, 0, 0], L: [.2, -.16, .1, .8, -.4, -.6], R: [.2, -.16, .1, .8, -.4, -.6], f: [[.11, .01, 0, .15, .3], [.11, .01, 0, .15, .3]], b: 0 },
  { t: 3.8, m: 4, e: 'out', h: [.08, .0, 0], r: [-.02, .15, -.06], s: [.05, -.2, -.02], n: [-.02, 0, .04], L: [.12, .05, .27, .9, -1, -.1], R: [.22, -.22, -.13, .4, -.2, -1], f: [[.09, 0, 0, .2, .05], [.09, .27, .16, .05, .35]], b: 0 },
  { t: 4.1, e: 'io', h: [0, -.045, 0], r: [.04, 0, 0], s: [.06, 0, 0], n: [.06, 0, 0], L: [.2, -.16, .1, .8, -.4, -.6], R: [.2, -.16, .1, .8, -.4, -.6], f: [[.11, .01, 0, .15, .3], [.11, .01, 0, .15, .3]], b: 0 },
  { t: 4.4, e: 'out', h: [-.085, -.02, -.01], r: [-.05, -.12, .06], s: [.0, .2, .03], n: [0, 0, -.04], L: [.24, -.2, -.14, .4, -.2, -1], R: [.12, .02, .28, .9, -1, -.1], f: [[.12, .15, .32, .05, -.15], [.09, 0, -.02, .2, 0]], b: 0 },
  { t: 5.1, m: 5, e: 'back', h: [0, -.15, -.05], r: [.28, .1, 0], s: [.42, .3, .05], n: [-.35, -.2, 0], L: [.02, -.24, .3, 1, -.2, .1], R: [.3, -.12, -.2, .3, .2, -1], f: [[.27, 0, 0, .55, 0], [.27, 0, 0, .55, 0]], b: 0 },
  { t: 5.5, e: 'io', h: [0, -.125, -.03], r: [.2, -.1, 0], s: [.3, -.3, -.05], n: [-.25, .2, 0], L: [.32, -.14, -.12, .3, .2, -1], R: [.04, -.22, .3, 1, -.2, .1], f: [[.27, 0, 0, .55, 0], [.27, 0, 0, .55, 0]], b: 0 },
  { t: 6, m: 6, e: 'back', h: [0, -.085, 0], r: [-.02, 0, 0], s: [-.05, 0, 0], n: [-.05, 0, 0], L: [.565, .0, .0, .1, -.6, -1], R: [.565, .0, .0, .1, -.6, -1], f: [[.27, 0, 0, .7, 0], [.27, 0, 0, .7, 0]], b: 0 },
  { t: 6.5, e: 'io', h: [-.05, -.09, 0], r: [.02, -.2, .02], s: [.05, -.35, .05], n: [0, .2, 0], L: [-.05, .02, .3, 1, -.4, .1], R: [.5, .04, .12, .3, -.6, -1], f: [[.27, 0, 0, .7, 0], [.25, 0, 0, .55, 0]], b: 0 },
  { t: 7, m: 7, e: 'back', h: [.13, -.115, 0], r: [.03, .25, -.05], s: [.04, .4, -.12], n: [-.02, .1, .08], L: [.56, .03, .05, .1, -.6, -1], R: [-.09, .02, .29, 1, -.35, .1], f: [[.27, 0, .02, .75, 0], [.28, 0, -.02, .3, .1]], b: 0 },
];
const DANCE = (() => {
  const Q = THREE.Quaternion, V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z), E = (x, y, z, o = 'XYZ') => new Q().setFromEuler(new THREE.Euler(x, y, z, o));
  // io는 자세를 지날 때 멈추지 않고 흘러간다. out · back도 처음에는 천천히 떠난다
  const EASE = { io: u => .32 * u + .68 * u * u * (3 - 2 * u), out: u => 1 - Math.pow(1 - Math.pow(u, 1.5), 2.8), back: u => { const c = 1.1, v = Math.pow(u, 1.35) - 1; return 1 + (c + 1) * v * v * v + c * v * v; } };
  const HERO_SH = .037, ARM = .428, LEG = .459, HOLD = .77;
  const basis = (a, p) => { const x = a.clone().normalize(), y = p.clone().addScaledVector(x, -p.dot(x)); if (y.lengthSq() < 1e-6) y.set(0, 0, 1).addScaledVector(x, -x.z); y.normalize(); return new Q().setFromRotationMatrix(new THREE.Matrix4().makeBasis(x, y, x.clone().cross(y))); };
  // 이 몸의 치수 (한 번만 잰다)
  function body(h) { if (h.dz) return h.dz; const J = h.J, K = J.shinL.position, A = J.footL.position; return h.dz = { up: J.foreL.position.length(), lo: h.dim.hand, sh: { L: J.armL.position.clone(), R: J.armR.position.clone() }, hip: J.legL.position.y, sole: J.legL.position.y + K.y + A.y, len: K.length() + A.length(), arms: new Map() }; }
  // 손 자리 → 어깨와 팔꿈치 각도
  function arm(D, S, p) { const g = S === 'L' ? 1 : -1, k = (D.up + D.lo) / ARM, sh = D.sh[S], T = V(g * p[0] * k - sh.x, p[1] * k, p[2] * k + HERO_SH), a = D.up, b = D.lo, d = clamp(T.length(), Math.abs(a - b) + .05, (a + b) * .992), q = Math.acos(clamp((d * d - a * a - b * b) / (2 * a * b), -1, 1)), v = V(0, -a - b * Math.cos(q), b * Math.sin(q)), M = basis(T, V(g * p[3], p[4], p[5])), N = basis(v, V(0, -a, 0).addScaledVector(v, a * v.y / v.lengthSq())); return { q: M.multiply(N.invert()), f: -q }; }
  const armsOf = (D, k) => { let o = D.arms.get(k); if (!o) D.arms.set(k, o = { L: arm(D, 'L', k.L), R: arm(D, 'R', k.R) }); return o; };
  // 엉덩이에서 발목까지: 무릎 각도, 그다음 다리 방향
  function leg(J, S, T, turn) {
    const K = J['shin' + S].position, A = J['foot' + S].position, P = K.y * A.y + K.z * A.z, W = K.z * A.y - K.y * A.z, h = Math.hypot(P, W), c = clamp((T.lengthSq() - K.lengthSq() - A.lengthSq() - 2 * K.x * A.x) / (2 * h), -1, .9995), k = Math.atan2(W, P) + Math.acos(c), s = Math.sin(k), o = Math.cos(k), v = V(K.x + A.x, K.y + A.y * o - A.z * s, K.z + A.y * s + A.z * o), M = basis(T, V(Math.sin(turn), 0, Math.cos(turn))), N = basis(v, K.clone().addScaledVector(v, -K.dot(v) / v.lengthSq()).add(V(0, 0, 1e-4)));
    return { q: M.multiply(N.invert()), k };
  }
  const mixA = (a, b, u) => (a.length < b.length ? b : a).map((_, i) => (a[i] || 0) + ((b[i] || 0) - (a[i] || 0)) * u), SOFT = [.03, .1, .17, .24];
  // 두 자세 사이를 섞어 몸에 입힌다. w: 평소 자세에서 얼마나 옮겨 왔나
  function apply(a, A, B, u, w, dip = 0) {
    const h = a.rig, J = h.J, D = body(h), lk = D.len / LEG, y0 = u, U = clamp(u, 0, 1), n = k => mixA(A[k], B[k], u), hp = n('h'), rr = n('r'), s = n('s'), hd = n('n'), qb = E(rr[0], rr[1], rr[2], 'YXZ'), yw = lerp(A.y || 0, B.y || 0, u); a.dz = 1;
    const F = [0, 1].map(i => { const p = A.f[i], q = B.f[i], v = mixA(p, q, U), far = Math.hypot(p[0] - q[0], p[2] - q[2]); v[1] = lerp(p[1], q[1], u); if (p[1] < .03 && q[1] < .03 && far > .02) v[1] += Math.sin(U * Math.PI) * Math.min(.05, far * .6); v[1] = Math.max(0, v[1]) + Math.max(0, Math.sin(v[4])) * .075; return v; });
    const hip = V(hp[0] * lk, D.hip + (hp[1] - dip) * lk, hp[2] * lk), off = [J.legL, J.legR].map(l => V(l.position.x, 0, l.position.z).applyQuaternion(qb)), at = F.map((f, i) => V((i ? -1 : 1) * f[0] * lk, D.sole + f[1] * lk, f[2] * lk + J.legL.position.z + J.shinL.position.z + J.footL.position.z)), mx = D.len * .998;
    F.forEach((f, i) => { const dx = at[i].x - hip.x - off[i].x, dz = at[i].z - hip.z - off[i].z, r = mx * mx - dx * dx - dz * dz; if (f[1] < .05 && r > 0) hip.y = Math.min(hip.y, at[i].y + Math.sqrt(r) - off[i].y); });
    const pos = hip.clone().sub(V(0, D.hip, 0).applyQuaternion(qb)), inv = qb.clone().invert();
    if (yw) { const qy = E(0, yw, 0); h.body.position.lerp(pos.clone().applyQuaternion(qy), w); h.body.quaternion.slerp(qy.multiply(qb), w); } else { h.body.position.lerp(pos, w); h.body.quaternion.slerp(qb, w); } J.torso.quaternion.slerp(E(s[0], s[1], s[2], 'YXZ'), w); J.head.quaternion.slerp(E(hd[0], hd[1], hd[2], 'YXZ'), w);
    const pa = armsOf(D, A), pb = armsOf(D, B); for (const S of ['L', 'R']) { J['arm' + S].quaternion.slerp(pa[S].q.clone().slerp(pb[S].q, u), w); J['fore' + S].rotation.set(lerp(J['fore' + S].rotation.x, Math.min(-.02, lerp(pa[S].f, pb[S].f, u)), w), 0, 0); }
    ['L', 'R'].forEach((S, i) => { const p = A.q ? A.q[i] : SOFT, q = B.q ? B.q[i] : SOFT, c = mixA(p, q, U); PALM.curl(h, S, c, lerp(-.25, .5, clamp(c[1], 0, 1)), w); }); // 춤추고 노래할 때는 손끝을 편다
    a.floor = !!(A.G || B.G); if (a.floor) for (const S of ['L', 'R']) { // 바닥을 짚은 손: 몸이 움직여도 그 자리에 있다
      const p = A.G && A.G[S], q = B.G && B.G[S]; if (!p && !q) continue; const g = p && q ? mixA(p, q, U) : (p || q).slice(), k = p && q ? 1 : p ? 1 - U : U; if (p && q) g[1] += Math.sin(U * Math.PI) * Math.min(.06, Math.hypot(p[0] - q[0], p[2] - q[2]) * .5);
      const qt = qb.clone().multiply(E(s[0], s[1], s[2], 'YXZ')).invert(), T = V(...g).sub(pos).applyQuaternion(qb.clone().invert()).sub(J.torso.position).applyQuaternion(E(s[0], s[1], s[2], 'YXZ').invert()), v = (x, y, z) => V(x, y, z).applyQuaternion(qt).toArray(), o = S === 'L' ? 1 : -1; PALM.reach(h, S, { p: T.toArray(), d: v(o * .35, -.1, 1), n: v(0, -1, 0), e: v(o, .3, -.5), c: [.05, .05, .08, .1], t: -.2 }, k * w); }
    ['L', 'R'].forEach((S, i) => { const g = i ? -1 : 1, T = at[i].clone().sub(hip).sub(off[i]).applyQuaternion(inv), turn = clamp(g * F[i][3] - rr[1], -1, 1), o = leg(J, S, T, turn), qs = E(o.k, 0, 0), qf = qb.clone().multiply(o.q).multiply(qs).invert().multiply(E(F[i][4], g * F[i][3], 0, 'YXZ')); if (F[i][5]) qf.slerp(E(.75 * F[i][4], 0, 0), F[i][5]); J['leg' + S].quaternion.slerp(o.q, w); J['shin' + S].rotation.set(lerp(J['shin' + S].rotation.x, o.k, w), 0, 0); J['foot' + S].quaternion.slerp(qf, w); });
  }
  // t초의 자세. 표에 적힌 시각에 그 자세가 된다
  function at(a, K, t, w, beat = 60 / 137) { let i = 0; while (i < K.length - 2 && K[i + 1].t <= t) i++; const A = K[i], B = K[i + 1], v = clamp((t - A.t) / (B.t - A.t), 0, 1), b = lerp(A.b || 0, B.b || 0, v); apply(a, A, B, (EASE[B.e] || EASE.io)(v), w, b * (.5 - .5 * Math.cos(t / beat * TAU))); }
  // 공연용 짧은 스텝 (3.5초)
  const STEP = [
    { t: 0, h: [0, -.06, 0], r: [0, 0, 0], s: [.05, 0, 0], n: [.05, 0, 0], L: [.1, -.08, .24, 1, -.6, -.1], R: [.1, -.08, .24, 1, -.6, -.1], f: [[.14, 0, 0, .4, 0], [.14, 0, 0, .4, 0]], b: 0 },
    { t: .44, e: 'out', h: [.07, -.02, 0], r: [0, 0, -.06], s: [0, 0, -.06], n: [-.08, .25, .05], L: [.31, .27, .1, 1, -.2, -.3], R: [.17, -.3, .06, 1, -.1, -.4], f: [[.14, 0, 0, .4, 0], [.14, 0, 0, .4, .35]], b: 0 },
    { t: .88, e: 'back', h: [0, -.09, 0], r: [.05, 0, 0], s: [.1, 0, 0], n: [.05, 0, 0], L: [-.06, .0, .27, 1, -.7, .2], R: [-.06, -.05, .21, 1, -.7, .2], f: [[.14, 0, 0, .4, 0], [.14, 0, 0, .4, 0]], b: 0 },
    { t: 1.31, e: 'out', h: [-.07, -.02, 0], r: [0, 0, .06], s: [0, 0, .06], n: [-.08, -.25, -.05], L: [.17, -.3, .06, 1, -.1, -.4], R: [.31, .27, .1, 1, -.2, -.3], f: [[.14, 0, 0, .4, .35], [.14, 0, 0, .4, 0]], b: 0 },
    { t: 1.75, e: 'back', h: [0, -.09, .02], r: [.06, 0, 0], s: [.14, 0, 0], n: [.1, 0, 0], L: [.05, .0, .22, 1, -.6, 0], R: [.05, .0, .22, 1, -.6, 0], f: [[.17, 0, 0, .45, 0], [.17, 0, 0, .45, 0]], b: 0 },
    { t: 2.19, e: 'out', h: [0, -.05, -.05], r: [.1, 0, 0], s: [.12, 0, 0], n: [-.15, 0, 0], L: [.12, .0, .4, .8, -.8, 0], R: [.12, .0, .4, .8, -.8, 0], f: [[.17, 0, 0, .45, 0], [.17, 0, 0, .45, 0]], b: 0 },
    { t: 2.63, e: 'io', h: [0, -.02, .05], r: [-.06, 0, 0], s: [-.12, 0, 0], n: [-.12, 0, 0], L: [.48, .12, .06, .2, -1, -.5], R: [.48, .12, .06, .2, -1, -.5], f: [[.17, 0, 0, .45, 0], [.17, 0, 0, .45, 0]], b: 0 },
    { t: 3.06, e: 'back', h: [0, -.13, -.02], r: [.12, 0, 0], s: [.2, 0, 0], n: [-.16, 0, 0], L: [.14, -.26, .24, 1, -.1, -.1], R: [.14, -.26, .24, 1, -.1, -.1], f: [[.17, 0, 0, .45, 0], [.17, 0, 0, .45, 0]], b: 0 },
    { t: 3.5, e: 'out', h: [.06, -.02, 0], r: [0, -.1, -.07], s: [-.04, 0, .1], n: [-.08, .15, -.08], L: [.17, -.3, .06, 1, -.1, -.4], R: [.17, .405, .03, 1, .1, -.3], f: [[.13, 0, 0, .4, 0], [.15, 0, .04, .4, .3]], b: 0 },
  ];
  // 여러 동작을 한 줄로 잇는다. slow: 곡의 빠르기에 맞춰 늘이거나 줄이기
  const chain = (l, slow = 1, gap = .45) => { const o = []; let t0 = 0; for (const K of l) { for (const k of K) o.push({ ...k, t: (t0 + k.t) * slow, e: k.t ? k.e : 'io' }); t0 += K[K.length - 1].t + gap; } return o; };
  const CLIP = { 6: DANCE_A, 7: DANCE_B }, END = 7, LONG = END + HOLD + .55; // EMOTES의 7번, 8번 칸
  // 끝나면 부드럽게 서고, 추는 동안 다시 누르면 7번 자세에서 1번 자세로 이어 간다
  function run(a, e) { const K = CLIP[e.k], t = e.t; e.w = Math.min(1, (e.w || 0) + (e.dt || 0) * 5); if (t <= END + HOLD) { at(a, K, t, e.w); return true; } if (e.more) { const u = (t - END - HOLD) / .55; if (u >= 1) { e.t = 0; e.more = 0; at(a, K, 0, 1); } else apply(a, K[K.length - 1], K[0], EASE.io(u), 1); return true; } if (t >= LONG) return false; at(a, K, END, 1 - EASE.io((t - END - HOLD) / .55)); return true; }
  // 두 손을 어깨에서 잰 자리에 둔다 (만세처럼 팔을 드는 몸짓)
  function hands(a, L, R, w = 1, c) { const D = body(a.rig), J = a.rig.J, p = { L: arm(D, 'L', L), R: arm(D, 'R', R) }; for (const S of ['L', 'R']) { J['arm' + S].quaternion.slerp(p[S].q, w); J['fore' + S].rotation.set(lerp(J['fore' + S].rotation.x, Math.min(-.02, p[S].f), w), 0, 0); if (c) PALM.curl(a.rig, S, c, c[1] > .6 ? .5 : -.15, w); } }
  // 만세: 팔꿈치를 살짝 굽혀 V자로 들고, 두 손이 엇갈려 흔들린다. t 초, v 빠르기
  const RAISE = { x: .385, y: .325, z: .05, sway: .035, open: [.08, .12, .18, .24] };
  function raise(a, t, w = 1, v = 5.4, c = RAISE.open) { const s = Math.sin(t * v), o = Math.cos(t * v * .5), k = (g, q) => [RAISE.x + g * o * RAISE.sway, RAISE.y - Math.abs(s) * .035 + q * .02, RAISE.z + q * .025, 1, -.45, -.25]; hands(a, k(1, s), k(-1, -s), w, c); for (const [S, g] of [['L', 1], ['R', -1]]) PALM.turn(a.rig, S, [g * (.3 + o * g * .22), 1, .1], [-g * .25, -.1, 1], w); }
  function relax(a) { a.dz = 0; a.floor = false; const J = a.rig.J, b = a.rig.body; b.position.x = b.position.z = 0; for (const k of ['foreL', 'foreR', 'legL', 'legR', 'shinL', 'shinR', 'footL', 'footR']) J[k].rotation.y = J[k].rotation.z = 0; J.torso.rotation.x = J.torso.rotation.z = 0; }
  // 왼쪽과 오른쪽을 바꾼 자세
  const flip = k => ({ ...k, h: [-k.h[0], k.h[1], k.h[2]], r: [k.r[0], -k.r[1], -k.r[2]], s: [k.s[0], -k.s[1], -k.s[2]], n: [k.n[0], -k.n[1], -k.n[2]], L: k.R, R: k.L, f: [k.f[1], k.f[0]] });
  return { hands, raise, run, at, apply, relax, flip, chain, STEP, CLIP, LONG, has: k => !!CLIP[k] };
})();
