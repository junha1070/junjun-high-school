// ───────────────────────── 모바일: 가로 화면 · 방향 키 · 두 손가락 확대 ─────────────────────────
// PC를 고르면 아무것도 바뀌지 않는다. 모바일을 고르면 body에 touch가 붙고 화면 단추가 나온다
const TOUCH = (() => {
  const PAD = { dead: .2 /* 가운데에서 이만큼은 멈춤 */, diag: .42 /* 비스듬한 방향으로 넘어가는 정도 */ }, KEYS = { u: 'KeyW', l: 'KeyA', d: 'KeyS', r: 'KeyD' };
  let on = false, pad = null, run = false, timer = 0; const B = {}, body = document.body, key = (code, type = 'keydown') => dispatchEvent(new KeyboardEvent(type, { code, bubbles: true }));
  const el = (tag, id, html = '') => { const e = document.createElement(tag); if (id) e.id = id; e.innerHTML = html; return e; };
  function press(S) { for (const k in KEYS) { const v = S.includes(k); v ? G.keys.add(KEYS[k]) : G.keys.delete(KEYS[k]); B[k].classList.toggle('hit', v); } }
  // 누른 채로 손가락을 옮기면 방향이 따라 바뀐다 (대각선도 된다)
  function build() {
    pad = el('div', 'pad'); for (const [k, a, n] of [['u', 'W', '위'], ['l', 'A', '왼쪽'], ['d', 'S', '아래'], ['r', 'D', '오른쪽']]) { const b = B[k] = el('div', '', `<b>${a}</b>`); b.className = 'k ' + k; b.setAttribute('role', 'button'); b.setAttribute('aria-label', n); pad.append(b); }
    let id = null; const aim = e => { const r = pad.getBoundingClientRect(), x = (e.clientX - r.left) / r.width * 2 - 1, y = (e.clientY - r.top) / r.height * 2 - 1, l = Math.hypot(x, y); if (l < PAD.dead) return press(''); const X = x / l, Y = y / l; press((Y < -PAD.diag ? 'u' : Y > PAD.diag ? 'd' : '') + (X < -PAD.diag ? 'l' : X > PAD.diag ? 'r' : '')); };
    pad.addEventListener('pointerdown', e => { e.preventDefault(); if (id !== null) return; id = e.pointerId; try { pad.setPointerCapture(id); } catch (x) { } aim(e); }); pad.addEventListener('pointermove', e => { if (e.pointerId === id) aim(e); }); const off = e => { if (e.pointerId === id) { id = null; press(''); } }; for (const t of ['pointerup', 'pointercancel', 'lostpointercapture']) pad.addEventListener(t, off); pad.addEventListener('contextmenu', e => e.preventDefault());
    pad.stop = () => { id = null; press(''); };
    const act = el('div', 'acts'), mk = (id, html, label, f) => { const b = el('button', id, html); b.setAttribute('aria-label', label); b.addEventListener('pointerdown', e => { e.preventDefault(); f(b); }); b.addEventListener('contextmenu', e => e.preventDefault()); act.append(b); return b; };
    B.bike = mk('tBike', '🚲', '자전거', () => key('KeyR')); B.run = mk('tRun', '달리기', '달리기', b => { run = !run; b.classList.toggle('on', run); run ? G.keys.add('ShiftLeft') : G.keys.delete('ShiftLeft'); }); B.act = mk('tAct', '<b>E</b><small>말 걸기</small>', '들어가기, 말 걸기', () => key('KeyE')); B.chat = mk('tChat', '💬', '말하기', () => { if (!UI.locked && !G.busy && !G.zone.studio) UI.chat(true); });
    const turn = el('div', 'turn', '<div><i>📱</i><b>핸드폰을 옆으로 눕혀 주세요</b><small>이 게임은 가로 화면으로 해요</small></div>'); $('ui').append(pad, act, turn);
  }
  const SIDES = [...document.querySelectorAll('.side')]; const outside = () => G.zone && !G.zone.indoor && !G.zone.studio;
  function show() { // 대화 · 영상 · 메뉴가 떠 있을 때는 단추를 치운다. 운동 경기에서는 다시 나온다
    const walk = body.classList.contains('walk'), free = !!G.zone && !G.demo && !G.zone.studio && !G.busy && !UI.locked && $('top').style.display === 'flex', p = free || walk; if (pad.hidden === p) { pad.hidden = !p; if (!p) pad.stop(); } $('acts').hidden = !free || SIDES.some(e => e.offsetWidth); if (run) free ? G.keys.add('ShiftLeft') : G.keys.delete('ShiftLeft');
    B.act.classList.toggle('on', !!prompt_); B.bike.hidden = !(free && outside() && (NEED.riding || ST.need && ST.need.자 > 0)); }
  // 두 손가락: 벌리면 가까이, 오므리면 멀리
  const F = new Map(); let d0 = 0, z0 = 0; const gap = () => { const [a, b] = [...F.values()]; return Math.hypot(a[0] - b[0], a[1] - b[1]) || 1; }, cv = R.domElement;
  cv.addEventListener('pointerdown', e => { if (!on || e.pointerType !== 'touch') return; F.set(e.pointerId, [e.clientX, e.clientY]); if (F.size === 2) { d0 = gap(); z0 = zoomT; } });
  cv.addEventListener('pointermove', e => { if (!F.has(e.pointerId)) return; F.set(e.pointerId, [e.clientX, e.clientY]); if (F.size !== 2 || !G.zone || G.zone.studio || UI.locked) return; const c = G.zone.cam; zoomT = clamp(z0 * d0 / gap(), c.min, c.max); });
  for (const t of ['pointerup', 'pointercancel']) addEventListener(t, e => F.delete(e.pointerId));
  async function wide() { try { const D = document.documentElement; if (!document.fullscreenElement && D.requestFullscreen) await D.requestFullscreen({ navigationUI: 'hide' }); if (screen.orientation && screen.orientation.lock) await screen.orientation.lock('landscape'); } catch (e) { } } // 안 되는 폰(아이폰)에서는 눕혀 달라는 안내가 나온다
  function set(v) { on = v; body.classList.toggle('touch', v); if (v) { if (!pad) build(); wide(); clearInterval(timer); timer = setInterval(show, 120); show(); } else { clearInterval(timer); if (pad) { pad.stop(); pad.hidden = $('acts').hidden = true; } } }
  return { set, wide, get on() { return on; } };
})();
