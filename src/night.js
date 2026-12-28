// ───────────────────────── 대한민국 시간 · 낮과 밤 ─────────────────────────
// 기기의 시간대와 상관없이 한국 시간(UTC+9, 서머타임 없음)으로 센다. 낮은 원래 장면 그대로이고 밤에만 빛을 바꾼다
const DAYTIME = { half: 30, dayStart: 4 }; // 낮 30분, 밤 30분이 번갈아 온다 (매시 0분에 낮, 30분에 밤) · 날짜는 새벽 4시에 바뀐다
const KST = {
  shift: 0, // 테스트 메뉴에서만 바꾸는 시간 차이(ms)
  now: () => Date.now() + KST.shift,
  minute: () => Math.floor(((KST.now() + 9 * 3600000) % 86400000) / 60000), // 0시부터 몇 분째인지
  date: () => Math.floor((KST.now() + (9 - DAYTIME.dayStart) * 3600000) / 86400000), // 새벽 4시에 1씩 늘어나는 날짜 번호
  night: () => Math.floor(KST.minute() / DAYTIME.half) % 2 === 1,
  clock: () => { const m = KST.minute(); return `${String(Math.floor(m / 60)).padStart(2, '0')}:${String(m % 60).padStart(2, '0')}`; },
};
const NIGHT = (() => {
  // 밤의 빛: 색과, 낮의 세기에 곱하는 값
  const OUT = { sun: [0x9aa6ea, .3], fill: [0x8a7cc8, .75], hemi: [0x8d8fd0, 0x5b4a62, .72], env: [[.1, .09, .17], [.24, .22, .4], [.5, .28, .26]], rim: 0x5b5f9c, bg: ['#3a3560', '#6a4f7c', '#c98a7e'] }, IN = { sun: [0xffc58a, .5], fill: [0x9a86c0, .8], hemi: [0xffe0bc, 0x7a5a52, .74], env: [[.28, .2, .2], [.42, .34, .36], [.6, .36, .2]], rim: 0xa8765c, bg: ['#4a3f5c', '#5f4c66', '#7d5f68'] };
  const PARTY = { sun: [0xffc9a0, .42], fill: [0xc08cff, 1.35], hemi: [0xf4d0f0, 0x9a78b8, .9], env: [[.42, .26, .5], [.62, .42, .72], [.95, .55, .5]], rim: 0xb06ae0, bg: ['#4a3a8c', '#b05a9c', '#ffb07a'] }; // 체육대회 기간의 밤: 온 학교에 불이 환하다
  const RIM = U.rim.value.getHex(), LAMPS = 3; let on = false; const halos = new Set();
  const paint = cs => tex(canvas(256, 256, (g, w) => { const q = g.createLinearGradient(0, w, w * .8, 0); cs.forEach((c, i) => q.addColorStop(1 - i / (cs.length - 1), c)); g.fillStyle = q; g.fillRect(0, 0, w, w); }));
  function prepare(s) { // 장면을 처음 볼 때 낮의 값을 적어 둔다
    const D = { dir: [], bg: s.background, env: s.environment, spr: [], pts: [], lamps: [] };
    for (const l of s.children) { if (l.isHemisphereLight) D.hemi = [l, l.color.getHex(), l.groundColor.getHex(), l.intensity]; if (l.isDirectionalLight) D.dir.push([l, l.color.getHex(), l.intensity]); }
    s.updateMatrixWorld(true); s.traverse(o => { if (o.isSprite && o.material.blending === THREE.AdditiveBlending && o.material.color.getHex() === 0xffffff) { D.spr.push([o, o.scale.x]); if (!o.material.userData.day) o.material.userData.day = o.material.opacity; halos.add(o.material); D.pts.push(new THREE.Vector3().setFromMatrixPosition(o.matrixWorld)); } });
    return s.userData.night = D;
  }
  function apply(z) { // 구역에 들어설 때와 낮밤이 바뀔 때
    const s = z.scene, D = s.userData.night || prepare(s), n = on && !z.studio, fest = FEST.on() && !z.indoor && z.id !== 'town', K = fest ? PARTY : z.indoor ? IN : OUT, dim = fest ? 1 : z.id === 'campus' ? .74 : 1; // 학교 길은 밝은 돌이라 조금 더 낮춘다
    const [h, hc, hg, hi] = D.hemi; h.color.set(n ? K.hemi[0] : hc); h.groundColor.set(n ? K.hemi[1] : hg); h.intensity = n ? hi * K.hemi[2] * dim : hi;
    D.dir.forEach(([l, c, i], k) => { const q = k ? K.fill : K.sun; l.color.set(n ? q[0] : c); l.intensity = n ? i * q[1] * dim : i; });
    s.environment = n ? K.map || (K.map = envMap(R, ...K.env)) : D.env; s.background = n ? K.sky || (K.sky = paint(K.bg)) : D.bg; U.rim.value.set(n ? K.rim : RIM);
    for (const m of halos) m.opacity = n ? Math.min(1, m.userData.day * 1.75) : m.userData.day; for (const [o, k] of D.spr) o.scale.setScalar(n ? k * 1.9 : k);
    // 길가의 등불이 실제로 둘레를 비춘다. 가까운 몇 개만 켜서 가볍게 한다
    if (n && !z.indoor && !D.lamps.length) for (let i = 0; i < LAMPS; i++) { const l = new THREE.PointLight(0xffb45e, 0, 10, 1); D.lamps.push(l); }
    for (const l of D.lamps) { if (n) s.add(l); else l.removeFromParent(); l.intensity = 0; l.at = null; } document.body.classList.toggle('night', n);
  }
  function tick(z, dt) { // 등불은 자리를 옮길 때 먼저 꺼졌다가 켜져서 튀지 않는다
    const D = z.scene.userData.night; if (!D || !on || z.indoor || z.studio || !D.lamps.length) return;
    const near = D.pts.map(p => [p, Math.hypot(p.x - player.x, p.z - player.z)]).filter(q => q[1] < 15).sort((a, b) => a[1] - b[1]), pick = []; for (const [p] of near) { if (pick.length === LAMPS) break; if (pick.every(q => q.distanceTo(p) > 1.5)) pick.push(p); }
    const free = pick.filter(p => !D.lamps.some(l => l.at === p)); for (const l of D.lamps) { const keep = l.at && pick.includes(l.at), want = keep ? FEST.on() ? 9 : 5 : 0; l.intensity += (want - l.intensity) * Math.min(1, dt * 4); if (!keep && l.intensity < .3 && free.length) { l.at = free.shift(); l.position.copy(l.at); l.position.y += 1.2; l.intensity = 0; } }
  }
  return { apply, tick, get on() { return on; }, set on(v) { on = !!v; } };
})();
