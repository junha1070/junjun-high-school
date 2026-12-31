// ───────────────────────── 구역 전환 · 조작 · AI · 카메라 ─────────────────────────
const ZONES = {}; // id → { name, sub, build() } (town / campus / 건물 내부)
const R = new THREE.WebGLRenderer({ antialias: true, powerPreference: 'high-performance' });
R.setPixelRatio(Math.min(devicePixelRatio || 1, 2)); R.shadowMap.enabled = true; R.shadowMap.type = THREE.PCFShadowMap; R.toneMapping = THREE.ACESFilmicToneMapping; R.toneMappingExposure = .9; document.body.prepend(R.domElement);
const cam = new THREE.PerspectiveCamera(30, 1, .3, 500);

ZONES.town = { name: '노을 마을', sub: '언덕 위 정문을 지나면 학교', build() {
  const scene = sceneBase(R, {}); COL = []; tiles = []; leaves = []; glows = []; const floor = new THREE.Mesh(new THREE.PlaneGeometry(260, 260), new THREE.ShadowMaterial({ color: 0x5a2f3a, opacity: .3 })); floor.rotation.x = -Math.PI / 2; floor.position.y = BOTTOM - .02; floor.receiveShadow = true; scene.add(floor);
  buildWorld(scene); tiles = []; leaves = []; glows = []; const nav = makeNav({ x0: X0, x1: X1, z0: Z0, z1: Z1, walk: townWalk, ground: groundY, cols: COL, start: [3.5, -10.5] }); const row = ROWBOAT, fish = FISHBOAT;
  return { scene, navs: [nav], ground: (lv, x, z) => groundY(x, z), spots: { bus: { x: -12.6, z: 8.6, yaw: .5 }, gate: { x: 3.5, z: -10.6, yaw: 0 } }, triggers: [{ x: 3.5, z: -13.4, r: 1.15, auto: true, label: '정문 지나기', to: ['campus', 'gate'] }], labels: [{ p: [3.5, 7.4, -12.9], text: '준준고등학교 정문', near: 18 }], npcs: [], cam: { yaw: -.33, pitch: .72, zoom: 15, min: 5.5, max: 112, far: { c: [-1.2, -2.4, .4], yaw: -.66, pitch: .6, z0: 30, z1: 88, asp: 1.5 }, fade: [24, 45] },
    update(T) { row.position.y = SEA - .16 + Math.sin(T * 1.1) * .04; row.rotation.z = Math.sin(T * .9) * .03; row.rotation.x = Math.sin(T * 1.2 + 1) * .04; fish.position.y = SEA - .3 + Math.sin(T * .8 + 2) * .045; fish.rotation.z = Math.sin(T * .7) * .02; fish.rotation.x = Math.sin(T * .95) * .028; } };
} };
ZONES.studio = { name: '거울 앞', build() {
  const scene = sceneBase(R, { size: 4, near: .5, far: 20, dir: [3, 5, 5], sun: [0xffd6b0, 2.1], hemi: [0xffe6d6, 0xa87864, .75], fill: .5, map: 2048 }), M = MATS(), b = new Batch(M); b.add('wood', cyl(1.05, 1.1, .12, 64), [0, -.06, 0], { c: 0xb98257 }); b.add('clay', cyl(1.08, 1.08, .03, 64), [0, -.03, 0], { c: 0xd9a441 }); b.add('rug', cyl(.9, .9, .02, 64), [0, .002, 0], { c: 0xffffff, wuv: 1.8 }); b.build(scene);
  return { scene, navs: [], ground: () => .012, spots: { c: { x: 0, z: 0, yaw: 0 } }, triggers: [], labels: [], npcs: [], studio: true, cam: {} };
} };

const G = window.__game = { zone: null, busy: false, paused: false, cache: {}, rigs: {}, agents: [], npcs: [], guide: null, G: 0 };
const mkAgent = (rig, r, anim, id) => ({ id, rig, x: 0, z: 0, y: 0, yaw: 0, lv: 0, r, anim, vx: 0, vz: 0, spd: 0, look: 0, mode: 'idle', wait: 1, max: 1.3, path: null, pi: 0, stuck: 0, blocked: 0, lookT: 0 });
let player, calf; const nav = a => G.zone.navs[a.lv] || G.zone.navs[0];

// ── 구역 이동 ──
async function getZone(id) { if (G.cache[id]) { G.cache[id].used = performance.now(); return G.cache[id]; } const inner = Object.keys(G.cache).filter(k => G.cache[k].indoor && G.cache[k] !== G.zone).sort((a, b) => G.cache[a].used - G.cache[b].used); while (inner.length > 2) { const k = inner.shift(), z = G.cache[k]; delete G.cache[k]; for (const a of [player, calf, ...Object.values(G.rigs)]) if (a) z.scene.remove(a.rig.root); z.scene.traverse(o => { if (o.geometry) o.geometry.dispose(); }); } const z = await ZONES[id].build(); COL = []; Object.assign(z, { id, name: ZONES[id].name, sub: ZONES[id].sub, used: performance.now() }); G.cache[id] = z; return z; }
const making = {}; async function npcAgent(id) { if (!G.rigs[id]) await (making[id] = making[id] || warmAvatar(NPC_LOOK[id]).then(() => { G.rigs[id] = mkAgent(makeAvatar(NPC_LOOK[id]), .3, animHuman, id); })); return G.rigs[id]; }
function place(a, s, dx = 0, dz = 0) { a.lv = s.lv || 0; a.x = s.x + dx; a.z = s.z + dz; a.yaw = s.yaw || 0; a.vx = a.vz = a.spd = 0; a.y = G.zone.ground(a.lv, a.x, a.z); a.rig.root.position.set(a.x, a.y, a.z); a.rig.root.rotation.y = a.yaw; }
async function enterZone(id, spot, { quiet, demo } = {}) {
  const z = await getZone(id); UILAB.forEach(l => l.off()); UILAB = []; G.zone = z; G.demo = !!demo; const s = z.spots[spot] || Object.values(z.spots)[0]; z.scene.add(player.rig.root); place(player, s); WORK.zone(z); const list = [player];
  if (calf && z.navs.length && (ST.flags.pet || G.petNow)) { z.scene.add(calf.rig.root); place(calf, s); const bx = -Math.sin(s.yaw || 0), bz = -Math.cos(s.yaw || 0); for (const [a, d] of [[0, 1.1], [.9, 1.1], [-.9, 1.1], [1.6, 1], [-1.6, 1]]) { const c = Math.cos(a), n = Math.sin(a), x = s.x + (bx * c + bz * n) * d, zz = s.z + (-bx * n + bz * c) * d; if (nav(calf).sdf(x, zz) > .33) { calf.x = x; calf.z = zz; break; } } trail.length = 0; list.push(calf); }
  G.npcs = []; for (const k in G.rigs) if (G.rigs[k].rig.root.parent === z.scene) z.scene.remove(G.rigs[k].rig.root); for (const q of z.npcs) { if (q.ok && !q.ok() || MSG.away(q.id) || gone(q.id)) continue; const a = await npcAgent(q.id); z.scene.add(a.rig.root); G.npcs.push(a); if (a.home !== id) { a.home = id; place(a, q); a.mode = 'idle'; a.path = null; } }
  if (G.guide) { const g = G.guide; z.scene.add(g.rig.root); if (g.home !== id) { g.home = id; place(g, s); const t = nav(g).sdf(s.x + 1.1, s.z - .2) > .3 ? 1.1 : -1.1; g.x += t; g.z -= .2; } if (!G.npcs.includes(g)) G.npcs.push(g); }
  G.agents = [...list, ...G.npcs]; for (const t of z.triggers) t.armed = false; if (z.show) z.show(player.lv);
  for (const l of z.labels) UILAB.push(UI.label(l.kind || 'place', l.text, () => V3(...l.p), () => !UI.locked && (l.lv === undefined || l.lv === player.lv) && (l.near ? Math.hypot(l.p[0] - player.x, l.p[2] - player.z) < l.near && zoom < 40 || l.wide && zoom > 34 : true)));
  if (!z.studio) { UILAB.push(UI.label('name', ST.nick || '나', () => V3(player.x, player.y + player.rig.height + .16, player.z), () => ST.nick)); if (calf) { const q = UI.label('name pet', '', () => V3(calf.x, calf.y + PETS.top(calf), calf.z), () => { const n = CINE.on ? ST.pet.name : PETS.name(); if (n !== q.n) q.text(q.n = n); return n && G.agents.includes(calf); }); UILAB.push(q); } for (const n of G.npcs) UILAB.push(UI.label('name', PEOPLE[n.id].name, () => V3(n.x, n.y + n.rig.height + .16, n.z), () => Math.hypot(n.x - player.x, n.z - player.z) < 9 && n.lv === player.lv)); zoom = zoomT = z.cam.zoom; look.set(player.x, player.y + .85, player.z); updateCam(1); }
  MSG.settle(z); FRIEND.join(z); MSG.join(z); SPOT.zone(z); SHARE.zone(z); NIGHT.on = !demo && (CINE.night === undefined ? KST.night() : CINE.night); NIGHT.apply(z); SHOWS.zone(z); TALE.zone(z); G.G++; if (!z.studio) { if (!demo) { ST.place = [id, spot]; SAVE.store(ST); } if (!quiet) UI.where(z.name, z.sub); }
}
let UILAB = [];
async function go(id, spot, opt = {}) { if (G.busy) return; G.busy = true; AU.sfx('door'); await UI.fade(1, ZONES[id].name, '이동하는 중'); await wait(40); try { await enterZone(id, spot, opt); step(.016); render(); await wait(60); } finally { G.busy = false; } await UI.fade(0); STORY.entered(id); }
async function redress(look) { await warmAvatar(look); const old = player && player.rig, rig = makeAvatar(look); if (!player) player = mkAgent(rig, .3, animHuman, 'me'); else { if (old.root.parent) old.root.parent.add(rig.root); old.root.removeFromParent(); old.dispose && old.dispose(); player.rig = rig; rig.root.position.set(player.x, player.y, player.z); rig.root.rotation.y = player.yaw; } G.player = player; }
function makePet() { avatarMats(); calf = mkAgent(makeCalf(), .33, animCalf, 'calf'); G.calf = calf; petLook(); }

// ── 입력 ──
const keys = new Set(), MAP = { KeyW: 'u', ArrowUp: 'u', KeyS: 'd', ArrowDown: 'd', KeyA: 'l', ArrowLeft: 'l', KeyD: 'r', ArrowRight: 'r' };
addEventListener('keydown', e => { if (/INPUT|TEXTAREA/.test(document.activeElement.tagName)) return; if (MAP[e.code]) { if (!UI.locked || CINE.playing || !/^Arrow/.test(e.code)) { keys.add(e.code); if (!UI.locked) e.preventDefault(); } } if (e.repeat) return; if (e.code === 'KeyE' || e.code === 'Space') { if (UI.next()) { e.preventDefault(); return; } if (!UI.locked && prompt_) { e.preventDefault(); prompt_.act(); } } else if (e.code === 'Enter' && UI.talking && document.activeElement.tagName !== 'BUTTON') { UI.next(); e.preventDefault(); } else if (e.code === 'Enter' && !UI.locked && !G.busy && G.zone && !G.zone.studio) { e.preventDefault(); keys.clear(); UI.chat(true); } });
addEventListener('keyup', e => keys.delete(e.code)); addEventListener('blur', () => keys.clear());
const down = k => { for (const c of keys) if (MAP[c] === k) return 1; return 0; };
let zoomT = 15, zoom = 15, drag = 0; R.domElement.addEventListener('wheel', e => { e.preventDefault(); if (!G.zone || G.zone.studio) return; const c = G.zone.cam; zoomT = clamp(zoomT * Math.exp(clamp(e.deltaY * (e.deltaMode ? 30 : 1), -160, 160) * .0014), c.min, c.max); }, { passive: false });
R.domElement.addEventListener('pointermove', e => { if (e.buttons && G.zone && G.zone.studio) player.yaw += e.movementX * .012; });

// ── 이동 공통 ──
function steer(a, dx, dz, acc, dt) { const k = Math.min(1, acc * dt); a.vx += (dx - a.vx) * k; a.vz += (dz - a.vz) * k; }
function turn(a, yaw, rate, dt) { a.yaw += angDiff(a.yaw, yaw) * (1 - Math.exp(-rate * dt)); }
function move(a, dx, dz) { if (a.seat || a.nap) return; nav(a).move(a, dx, dz, a.r); for (const s of G.zone.stairs || []) if (a.lv === s.lv || a.lv === s.lv + 1) if (s.has(a.x, a.z)) { const t = s.at(a.x, a.z); if (t > .5 && a.lv === s.lv) a.lv = s.lv + 1; else if (t < .5 && a.lv === s.lv + 1) a.lv = s.lv; } }
function avoid(a, dx, dz) { // 마주 오는 상대를 예측해 옆으로 비껴간다
  const sp = Math.hypot(dx, dz); if (sp < .05) return [dx, dz]; const fx = dx / sp, fz = dz / sp, N = nav(a); let ox = 0, oz = 0, slow = 1;
  for (const b of G.agents) { if (b === a || (a === calf && b === player)) continue; const rx = b.x - a.x, rz = b.z - a.z, d = Math.hypot(rx, rz), R0 = a.r + b.r; if (d > 2.6 || Math.abs(b.y - a.y) > 1.2) continue;
    const rvx = dx - b.vx, rvz = dz - b.vz, rv2 = rvx * rvx + rvz * rvz, t = rv2 > .01 ? clamp((rx * rvx + rz * rvz) / rv2, 0, 2) : 0, mx = rx - rvx * t, mz = rz - rvz * t, miss = Math.hypot(mx, mz), need = R0 + .28; if (miss > need || rx * fx + rz * fz < -.1) continue;
    const q = fx * rz - fz * rx, px = Math.abs(q) < .16 ? -fz : (q > 0 ? fz : -fz), pz = Math.abs(q) < .16 ? fx : (q > 0 ? -fx : fx), w = (1 - miss / need) * clamp((2.6 - d) / 1.5, .25, 1) * 1.7; ox += px * w; oz += pz * w; if (d < R0 + .35) slow = Math.min(slow, .7); }
  if (!ox && !oz) return [dx, dz]; let nx = fx + ox, nz = fz + oz; if (N.sdf(a.x + nx * .4, a.z + nz * .4) < a.r) { const g = N.grad(a.x, a.z); nx += g[0] * .8; nz += g[1] * .8; } const l = Math.hypot(nx, nz) || 1; return [nx / l * sp * slow, nz / l * sp * slow];
}
// ── 송아지: 주인공이 지나온 발자취를 그대로 따라간다 ──
const trail = [], FOLLOW = 1.4; let calfStuck = 0, lost = 0, lastCrumb = [0, 0], calfMoving = false; G.trail = trail;
function updateCalf(dt) {
  const N = nav(calf), FD = NEED.riding ? 2.1 : EAT.near ? .84 : FOLLOW; if (Math.hypot(player.x - lastCrumb[0], player.z - lastCrumb[1]) > .12) { lastCrumb = [player.x, player.z]; trail.push(lastCrumb); if (trail.length > 3000) trail.splice(0, 500); }
  const d = Math.hypot(player.x - calf.x, player.z - calf.z), same = Math.abs(player.y - calf.y) < 1, pv = Math.hypot(player.vx, player.vz); let rem = d, tx = player.x, tz = player.z;
  if (d < FD + .05 && same && calf.lv === player.lv && N.los(calf.x, calf.z, player.x, player.z, .12)) trail.length = 0;
  else { while (trail.length > 1 && (Math.hypot(trail[0][0] - calf.x, trail[0][1] - calf.z) < .32 || Math.hypot(trail[1][0] - calf.x, trail[1][1] - calf.z) <= Math.hypot(trail[0][0] - calf.x, trail[0][1] - calf.z))) trail.shift(); if (trail.length) { let k = 0; while (k < Math.min(trail.length - 1, 6) && N.los(calf.x, calf.z, trail[k + 1][0], trail[k + 1][1], calf.r - .02)) k++; [tx, tz] = trail[k]; rem = Math.hypot(trail[0][0] - calf.x, trail[0][1] - calf.z); for (let i = 1; i < trail.length; i++) rem += Math.hypot(trail[i][0] - trail[i - 1][0], trail[i][1] - trail[i - 1][1]); } }
  if (!same) rem = Math.max(rem, FD + 1); calfMoving = calfMoving ? rem > FD - .03 || pv > .5 && rem > FD - .1 : rem > FD + .12; let vx = 0, vz = 0; if (calfMoving) { const sp = clamp(pv + (rem - FD) * 2.4, 0, NEED.sad ? RULE.slow : Math.max(7, pv * 1.3)), l = Math.hypot(tx - calf.x, tz - calf.z) || 1; [vx, vz] = avoid(calf, (tx - calf.x) / l * sp, (tz - calf.z) / l * sp); }
  steer(calf, vx, vz, Math.hypot(vx, vz) < Math.hypot(calf.vx, calf.vz) ? 24 : 10, dt); const ox = calf.x, oz = calf.z; move(calf, calf.vx * dt, calf.vz * dt);
  const want = Math.hypot(vx, vz), got = Math.hypot(calf.x - ox, calf.z - oz); calfStuck = want > .6 && got < want * dt * .25 ? calfStuck + dt : Math.max(0, calfStuck - dt * 2); lost = rem > 3 && got < .3 * dt ? lost + dt : Math.max(0, lost - dt); if (calfStuck > .7) { calfStuck = 0; const p = calf.lv === player.lv ? N.path(calf.x, calf.z, player.x, player.z) : null; if (p) { trail.length = 0; trail.push(...p, [player.x, player.z]); } }
  if (lost > 2.5 || d > 45) { lost = 0; calf.lv = player.lv; const g = nav(player).grad(player.x, player.z); calf.x = player.x + g[0] * .7; calf.z = player.z + g[1] * .7; calf.y = player.y; trail.length = 0; }
  const mv = Math.hypot(calf.vx, calf.vz), toP = Math.atan2(player.x - calf.x, player.z - calf.z); if (mv > .35) { turn(calf, Math.atan2(calf.vx, calf.vz), 10, dt); calf.look = clamp(angDiff(calf.yaw, toP), -.4, .4); } else { turn(calf, toP, 4.5, dt); calf.look = clamp(angDiff(calf.yaw, toP), -.7, .7); }
}
// ── NPC 산책 ──
function setPath(n, x, z) { const p = nav(n).path(n.x, n.z, x, z); if (!p) return false; n.path = p; n.pi = 0; n.mode = 'walk'; n.goal = [x, z]; n.best = 1e9; n.stuck = 0; return true; }
function newGoal(n) { for (let i = 0; i < 5; i++) { const [x, z] = nav(n).randomSpot(), d = Math.hypot(x - n.x, z - n.z); if (d < 5 || d > 26 || G.agents.some(a => a !== n && Math.hypot(a.x - x, a.z - z) < 1.2)) continue; if (setPath(n, x, z)) { n.rest = Math.random() < .55 ? 4 + Math.random() * 9 : 1e9; return; } } n.wait = 1; }
function idle(n) { n.mode = 'idle'; n.wait = 2 + Math.random() * 3.8; n.lookT = 0; }
function updateNPC(n, dt) {
  if (n.rail) return n.rail(n, dt);
  if (FRIEND.still(n, dt)) return;
  let vx = 0, vz = 0; const talk = n.talk; if (n.face) { turn(n, Math.atan2(player.x - n.x, player.z - n.z), 6, dt); n.look = 0; }
  if (talk) { } else if (n.mode === 'idle') { if (!n.scripted) { n.wait -= dt; n.lookT -= dt; if (n.lookT <= 0) { n.lookT = .9 + Math.random() * 1.5; n.look = (Math.random() * 2 - 1) * .85; } if (n.wait <= 0) { n.look = 0; if (n.path && n.pi < n.path.length - 2) { n.mode = 'walk'; n.rest = 1e9; n.best = 1e9; n.stuck = 0; } else newGoal(n); } } }
  else { const P = n.path, N = nav(n); while (n.pi < P.length - 1 && Math.hypot(P[n.pi][0] - n.x, P[n.pi][1] - n.z) < .45) n.pi++; let k = n.pi; while (k < P.length - 1 && k < n.pi + 9 && N.los(n.x, n.z, P[k + 1][0], P[k + 1][1], .33)) k++; n.pi = Math.max(n.pi, k - 3); const T = P[k], d = Math.hypot(T[0] - n.x, T[1] - n.z);
    n.rest -= dt; if (k === P.length - 1 && d < .4) { n.path = null; if (n.scripted) { n.mode = 'idle'; n.arrive && n.arrive(); } else idle(n); } else if (!n.scripted && n.rest <= 0 && N.sdf(n.x, n.z) > .75) idle(n);
    if (n.mode === 'walk') { const l = d || 1; [vx, vz] = avoid(n, (T[0] - n.x) / l * n.max, (T[1] - n.z) / l * n.max); const left = d + (P.length - k) * .3; if (left < n.best - .12) { n.best = left; n.stuck = 0; } else n.stuck += dt; if (n.stuck > 2.2) { n.blocked++; if (n.scripted || n.blocked % 2) setPath(n, ...n.goal) || (n.stuck = 0); else newGoal(n); } n.look = Math.sin(n.rig.t * .55) * .18; } }
  steer(n, vx, vz, 6.5, dt); move(n, n.vx * dt, n.vz * dt); if (Math.hypot(n.vx, n.vz) > .25) turn(n, Math.atan2(n.vx, n.vz), 7, dt);
}
const mass = a => a === player ? 4 : a === calf ? 1 : 1.3;
function separate() { const A = G.agents; for (let it = 0; it < 8; it++) { let any = false; for (let i = 0; i < A.length; i++) for (let j = i + 1; j < A.length; j++) { const a = A[i], b = A[j]; if (Math.abs(a.y - b.y) > 1.2) continue; let dx = b.x - a.x, dz = b.z - a.z, d = Math.hypot(dx, dz); const R0 = a.r + b.r + .02; if (d >= R0) continue; any = true; if (d < 1e-4) { dx = .01; dz = .01; d = .0141; } dx /= d; dz /= d; const pen = R0 - d, ma = mass(a), mb = mass(b); let wa = mb / (ma + mb), wb = ma / (ma + mb); if (it > 4) wa = wb = .5; const tx = -dz * pen * .5, tz = dx * pen * .5; move(a, -dx * pen * wa - tx * wa, -dz * pen * wa - tz * wa); move(b, dx * pen * wb + tx * wb, dz * pen * wb + tz * wb); } if (!any) break; } }

// ── 카메라 ──
const look = V3(); let camYaw = 0;
function updateCam(dt) {
  const z = G.zone, asp = innerWidth / innerHeight; if (SHOWS.cam(asp) || CINE.cam(asp) || GARDEN.cam(asp)) return; if (z.studio) { const w = asp > .9 ? .24 : 0; cam.position.set(0, 1.12, 5.4); cam.lookAt(0, .86, 0); cam.setViewOffset(innerWidth, innerHeight, innerWidth * w * .75, asp > .9 ? 0 : innerHeight * .25, innerWidth, innerHeight); U.fade.value = 0; return; } if (cam.view && cam.view.enabled) cam.clearViewOffset();
  const c = z.cam, F = c.far; zoom += (zoomT - zoom) * (1 - Math.exp(-7 * dt)); const f = sstep(F.z0, F.z1, zoom), k = 1 - Math.exp(-5.5 * dt); CHORE.cam(dt); camYaw = lerp(c.yaw, F.yaw, f) + CHORE.yaw; const pitch = lerp(c.pitch, F.pitch, f) + CHORE.pitch, aim = CHORE.aim * .38, px = player.x + player.vx * .22 + Math.sin(player.yaw) * aim, pz = player.z + player.vz * .22 + Math.cos(player.yaw) * aim; look.x += (px - look.x) * k; look.z += (pz - look.z) * k; look.y += (player.y + .85 - look.y) * k;
  const t = look.clone(); if (c.clamp) { const q = 1 - f; t.x = clamp(t.x, c.clamp[0], c.clamp[1]); t.z = clamp(t.z, c.clamp[2], c.clamp[3]); } t.lerp(V3(...F.c).add(V3(0, F.lv ? player.y : 0, 0)), f); const dist = zoom * (asp < F.asp ? lerp(1, F.asp / asp, f) : 1);
  cam.position.set(t.x + Math.sin(camYaw) * Math.cos(pitch) * dist, t.y + Math.sin(pitch) * dist, t.z + Math.cos(camYaw) * Math.cos(pitch) * dist); cam.lookAt(t); U.focus.value.set(player.x, player.y + .8, player.z); U.fade.value = 1 - sstep(c.fade[0], c.fade[1], zoom) + CHORE.aim * .12;
  if (z.sunFollow) { const s = z.scene.userData, q = lerp(z.sunFollow, z.sunFar || z.sunFollow, f), o = s.sun.shadow.camera; s.sun.target.position.set(t.x, t.y, t.z); s.sun.position.copy(s.sun.target.position).add(s.dir); if (Math.abs(o.right - q) > .5) { o.left = -q; o.right = q; o.top = q; o.bottom = -q; o.updateProjectionMatrix(); } }
}
// ── 가까운 문·사람 안내 ──
let prompt_ = null; $('prompt').onclick = () => prompt_ && !UI.locked && prompt_.act();
function updatePrompt() {
  let best = null, bd = 1e9; if (!UI.locked && !G.busy && !G.demo) {
    for (const t of G.zone.triggers) { if (t.lv !== undefined && t.lv !== player.lv) continue; const d = Math.hypot(t.x - player.x, t.z - player.z); if (d > t.r + .5) t.armed = true; if (d < t.r + .8 && d < bd && (!t.ok || t.ok())) { bd = d; const tx = t.dyn ? t.dyn() : t.label; best = { key: t.dyn ? t.id + tx : t, text: tx, act: () => t.act ? t.act() : go(...t.to) }; } if (t.auto && t.armed && d < t.r && !WORK.carrying /* 상자를 들고 있을 때는 E를 눌러야 들어간다 */ && Math.hypot(player.vx, player.vz) > .4 && (!t.ok || t.ok())) { t.armed = false; t.act ? t.act() : go(...t.to); return; } }
    for (const n of G.npcs) { if (n.lv !== player.lv || n.scripted) continue; const d = Math.hypot(n.x - player.x, n.z - player.z); if (d < 1.7 && d < bd) { bd = d; best = { key: n, text: `${PEOPLE[n.id].name}에게 말 걸기`, act: () => STORY.talk(n) }; } } const o = NET.near(); if (o && o.d < bd) best = o; }
  if ((prompt_ && prompt_.key) !== (best && best.key)) { const p = $('prompt'); p.style.display = best ? 'block' : 'none'; if (best) p.innerHTML = '<kbd>E</kbd>' + UI.esc(best.text); } prompt_ = best;
}
const SPEED = 3.3; let stepT = 0;
function step(dt) {
  const z = G.zone; if (!z) return; U.time.value += dt; if (z.studio) { player.y = z.ground(); player.anim(player.rig, dt, 0, 0); blink(player.rig, dt); player.rig.root.position.set(0, player.y, 0); player.rig.root.rotation.y = player.yaw; updateCam(dt); return; }
  const L = UI.locked || G.busy || G.demo; let ix = L ? 0 : down('r') - down('l'), iz = L ? 0 : down('d') - down('u'); let l = Math.hypot(ix, iz); const sp = SPEED * WORK.speed(); let vx = 0, vz = 0; if (l) { ix /= l; iz /= l; const c = Math.cos(camYaw), s = Math.sin(camYaw); vx = (ix * c + iz * s) * sp; vz = (-ix * s + iz * c) * sp; } const dr = CINE.drive(dt); if (dr) { [vx, vz] = dr; l = Math.hypot(vx, vz); }
  const A = G.agents, prev = A.map(a => [a.x, a.z]), lv0 = player.lv; if (player.rail) player.rail(player, dt); else { steer(player, vx, vz, l ? 11 : 14, dt); move(player, player.vx * dt, player.vz * dt); } if (l) turn(player, Math.atan2(vx, vz), 11, dt); if (A.includes(calf)) updateCalf(dt); G.npcs.forEach(n => updateNPC(n, dt)); separate(); if (player.lv !== lv0 && z.show) z.show(player.lv);
  A.forEach((a, i) => { const v = Math.hypot(a.x - prev[i][0], a.z - prev[i][1]) / dt; a.spd += (Math.min(v, Math.hypot(a.vx, a.vz) + .3) - a.spd) * Math.min(1, dt * 14); a.y += (z.ground(a.lv, a.x, a.z) - a.y) * (1 - Math.exp(-20 * dt)); a.rig.root.visible = !z.show || a.lv <= player.lv; a.anim(a.rig, dt, a.spd < .06 ? 0 : a.spd, a.look); if (a.rig.lod) a.rig.lod(Math.hypot(a.x - cam.position.x, a.y + 1 - cam.position.y, a.z - cam.position.z)); POSE.run(a, dt); NEED.pose(a, dt); FRIEND.pose(a, dt); if (a === player) SPOT.pose(a, dt); SHOWS.pose(a, dt); CINE.pose(a, dt); EAT.pose(a, dt); if (a.over) a.over(a, dt); EAT.give(a); a.rig.root.rotation.y = a.yaw; if (a.rig.H && a !== calf) { const p = a.perf, c = a.cz; PALM.soften(a, dt, !!(a.em || a.mood || a.moodW || c || a.ply && a.ply.joy > 0 || p && (p.k === 'dance' || p.k === 'sing')) && !a.floor, a.mood === 'clap' || a.em && (a.em.k === 2 || a.em.k === DIG) || c && c.k === 1); } blink(a.rig, dt); a.rig.root.position.set(a.x, a.y, a.z); });
  NET.update(dt);
  stepT += player.spd * dt; if (stepT > 1.55) { stepT = 0; if (!NEED.riding) AU.sfx('step'); } z.update && z.update(U.time.value, dt); updateCam(dt); WORK.tick(U.time.value, dt); updatePrompt(); STORY.tick(dt); BOND.tick(dt); DAY.tick(dt); NEED.tick(dt); FRIEND.tick(dt); ZOO.tick(dt); PETS.tick(); MSG.tick(dt); SPOT.tick(dt); SHOWS.tick(dt); CINE.tick(dt); TALE.tick(dt);
}
function blink(h, dt) { if (!h.faceTex && !h.lid) return; h.blink -= dt; const c = h.blink < 0 ? 1 : 0; if (h.blink < -.12) h.blink = 2 + Math.random() * 3.6; const m = !c && h.sing && h.singTex ? h.sing + 1 : c; if (h._b !== m) { h._b = m; if (h.lid) h.lid.visible = !!c; else h.face.material.map = m > 1 ? h.singTex[m - 2] : h.faceTex[c]; } }
const render = () => { if (G.zone) { R.render(G.zone.scene, cam); UI.project(cam); } };
const resize = () => { R.setSize(innerWidth, innerHeight); cam.aspect = innerWidth / innerHeight; cam.updateProjectionMatrix(); }; addEventListener('resize', resize); resize();
let last = performance.now(); function frame(t) { requestAnimationFrame(frame); let dt = Math.min(.1, (t - last) / 1000); last = t; if (dt <= 0 || G.paused) return; if (!G.busy) { const n = Math.ceil(dt / .034); for (let i = 0; i < n; i++) step(dt / n); } render(); }
Object.assign(G, { step, render, cam, R, keys, go, enterZone, getZone, setPath, place, look, setZoom: v => { zoom = zoomT = v; }, get zoom() { return zoom; } });
