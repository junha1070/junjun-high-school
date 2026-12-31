// ───────────────────────── Day · 중요 사건 · 일일 퀘스트 · 달력 · 임시 광고 ─────────────────────────
/* 중요 사건 (날짜와 조건은 여기만 고치면 된다)
   day~to : 일어나는 날. to가 있으면 그 기간    each : 기간 안에서 날마다 한 단계씩 끝내야 함    n : 끝내기까지의 단계 수
   need   : [친구, 친밀도] 채워야 시작된다        want : 채우면 더 좋은 결과가 나온다(시작은 막지 않음)
   그날이 되면(친밀도가 필요하면 채우는 순간) 저절로 시작한다. pick: 직접 골라서 시작하는 사건
   이야기는 DAY.play[id] = async 단계 => {} 로 끼운다. 없으면 임시 안내가 나온다 */
const EVENTS = [
  { id: 'enter', day: 1, t: '입학', hint: '새 교복, 낯선 교문. 누군가 뒤에서 몰래 따라오는 것 같다…?', tip: '학교 정문으로 들어가 훈남준의 안내를 받으세요.' },
  { id: 'dong', day: 10, t: '낯선 유학생', hint: '학교에 처음 듣는 말소리가 들려온다. 무슨 뜻일까?' },
  { id: 'sports', day: 20, to: 29, n: 3, pick: 1, t: '체육대회', hint: '운동장에 만국기가 걸렸다. 달리고, 던지고, 나르고!', tip: '기간 안에 아무 때나 세 종목을 끝내세요.', steps: ['이어달리기', '박 터뜨리기', '당근 나르기'] },
  { id: 'concert', day: 25, t: '고은진 콘서트', hint: '낮고 긴 소리가 무대를 울린다. 친한 사람에게는 특별한 자리가 있다던데.', want: ['eunjeun', 80] },
  { id: 'jealous', day: 38, t: '공주희의 질투', hint: '"요즘 걔랑 친해졌더라?" 거울 속 눈빛이 심상치 않다.', need: ['chaemin', 60] },
  { id: 'theft', day: 40, to: 42, n: 3, each: 1, t: '3억 베이스 도난사건', hint: '바닥에 신문지가 잔뜩 떨어져 있다. 맨 마지막 줄에 적힌 이름은…?', steps: ['신문에 난 내 이름', '밤의 흔적', '범인의 정체'] },
  { id: 'dsDream', day: 74, t: '길거리 캐스팅 소동', hint: '노을 마을에 수상한 베레모가 나타났다. 자꾸만 우리 뒤를 따라온다…?', need: ['dongs', 70] },
  { id: 'dsBye', day: 88, t: '바다 건너로', hint: '이른 아침, 바퀴 달린 가방 소리. 누군가 정문 앞에서 기다리고 있다.', need: ['dongs', 80] },
  { id: 'dsNews', get day() { const t = ST && ST.tale; return !t || !t.dsAt ? ST && ST.day && ST.day.n >= 91 ? 999 : 91 : t.grad ? 91 : Math.max(91, t.dsAt + 3); }, t: '화면 속의 그 사람', hint: '온 학교의 휴대폰에서 알아들을 수 없는 말이 흘러나온다. 그런데 목소리가 낯익다.' }, // 떠나고 3 Day 뒤
  { id: 'boom', day: 70, t: '너트브 스타', hint: '조회수가 멈추지 않는다. 모자를 깊게 쓴 손님이 찾아온다.', need: ['eunjeun', 100] },
  { id: 'farewell', day: 71, t: '마지막 연주', hint: '좋은 소식인데 왜 눈물이 날까. 무대의 불이 켜진다.' },
  { id: 'interview', day: 86, t: '서울대 당근언어학과 면접', hint: '본관 3층 면접실에 낯선 깃발이 걸렸다. 당근의 말을 알아듣는 사람을 찾는다고 한다.' },
  { id: 'ending', day: 100, t: '조기졸업', hint: '전교생이 공연장에 모였다. 상장에는 무슨 말이 적혀 있을까?' },
];
// 일일 퀘스트: 날마다 친구의 작은 사건 1개 (내용은 stories.js). 못 끝내도 아무 일 없이 다음 날 새것으로 바뀐다 (중요 사건과는 관련 없음)
const DAILY_N = 1, DAILY = [];
const CAL = { // Day 1 = 2027년 4월 1일 목요일. 평일에만 번호가 붙는다
  start: Date.UTC(2027, 3, 1), last: 100, months: [4, 5, 6, 7, 8], WD: ['일', '월', '화', '수', '목', '금', '토'], EN: { 4: 'APRIL', 5: 'MAY', 6: 'JUNE', 7: 'JULY', 8: 'AUGUST' },
  date(n) { const k = n - 1 + 3; const w = Math.floor(k / 5), d = k % 5; return new Date(CAL.start + (w * 7 + d - 3) * 86400000); }, // 4월 1일은 그 주의 네 번째 평일
  day(m, d) { const t = Date.UTC(2027, m - 1, d), w = new Date(t).getUTCDay(); if (t < CAL.start || !w || w === 6) return 0; const k = Math.round((t - CAL.start) / 86400000) + 3; return Math.floor(k / 7) * 5 + k % 7 - 2; },
  text(n) { const d = CAL.date(n); return `${d.getUTCMonth() + 1}월 ${d.getUTCDate()}일 ${CAL.WD[d.getUTCDay()]}요일`; },
};
// ── 광고: 진짜 광고를 붙일 때는 이 함수만 바꾼다. 끝까지 보면 true, 그만두면 false ──
async function showAd() {
  const n = ST.items.adSkip || 0; return UI.modal(`<p class="step">임시 광고</p><div class="ad"><span>🥕</span><b>준준 당근 농장</b><small>여기에 진짜 광고가 들어갈 자리예요</small></div><p class="res" role="status"></p><div class="col"><button class="btn" disabled>5초 뒤에 넘어갈 수 있어요</button>${n ? `<button class="btn sub">🎟️ 광고 건너뛰기 쿠폰 쓰기 (${n}장)</button>` : ''}<button class="btn sub">그만두기</button></div>`, (m, done) => {
    const B = [...m.querySelectorAll('button')], fin = v => { clearInterval(id); done(v); }; let s = 5; const id = setInterval(() => { s--; B[0].textContent = s > 0 ? `${s}초 뒤에 넘어갈 수 있어요` : '넘어가기'; if (s <= 0) { clearInterval(id); B[0].disabled = false; B[0].focus(); } }, 1000);
    B[0].onclick = () => fin(true); if (n) B[1].onclick = () => { WORK.give('adSkip', -1, 1); fin(true); }; B[B.length - 1].onclick = () => fin(false); });
}
const DAY = (() => {
  const play = {}, E = id => EVENTS.find(e => e.id === id), D = () => ST.day, tell = t => NET.toast(t), save = () => SAVE.store(ST), fresh = () => ({ v: 2, n: 1, at: KST.date(), ev: {}, daily: null }), step = e => D().ev[e.id] || 0, total = e => e.n || 1, done = e => step(e) >= total(e), end = e => e.to || e.day;
  // 저장 자료 다듬기
  function fix(v, s) { const F = fresh(), I = (x, m, d) => Number.isInteger(x) && x >= 0 && x <= m ? x : d; if (!v || typeof v !== 'object') { if (s && s.flags && s.flags.namjun === 2) F.ev.enter = 1; return F; } const r = { v: 2, n: Math.max(1, I(v.n, CAL.last, 1)), at: I(v.at, F.at, F.at), ev: {}, daily: null }; const O = { ...(v.ev || {}) }; if (v.v !== 2 && O.theft) O.theft = [0, 1, 1, 1, 2, 2, 3][O.theft] || 0; /* 엿새였던 도난사건을 사흘로 */ for (const e of EVENTS) { const k = I(O[e.id], total(e), 0); if (k) r.ev[e.id] = k; } if (s && s.tale && s.tale.gone && s.tale.gone.dongs) r.ev.dsDream = r.ev.dsBye = 1; /* 예전 저장: 이미 떠났다 */ const q = v.daily; if (q && q.v === 3 && typeof q.key === 'string' && Array.isArray(q.l)) r.daily = { v: 3, key: q.key, l: q.l.filter(x => x && I(x.i, DAILY.length - 1, -1) >= 0).slice(0, DAILY_N).map(x => ({ i: x.i, n: I(x.n, DAILY[x.i].steps.length, 0), c: I(x.c, 255, 0), got: x.got ? 1 : 0 })) }; return r; }
  // 이 사건 때문에 d일에서 다음 날로 넘어갈 수 없는가
  const holds = (e, d) => !done(e) && (e.each ? d >= e.day && step(e) < Math.min(d, e.to) - e.day + 1 : end(e) <= d), stuck = d => EVENTS.some(e => holds(e, d));
  const pending = () => EVENTS.filter(e => !done(e) && e.day <= D().n && (!e.each || step(e) < D().n - e.day + 1)), marked = d => EVENTS.filter(e => d >= e.day && d <= end(e)); // 오늘 할 사건 · 달력에 표시할 사건
  const lacks = e => e.need && ST.npc[e.need[0]] && PEOPLE[e.need[0]] && ST.npc[e.need[0]].친밀도 < e.need[1]; // 아직 게임에 없는 친구의 조건은 건너뛴다
  const reach = d => { for (let k = 1; k < d; k++) if (stuck(k)) return false; return true; };
  const next = () => { for (let d = D().n + 1; d <= CAL.last; d++) if (EVENTS.some(e => !done(e) && (e.day === d || e.each && d > e.day && d <= e.to))) return d; return 0; };
  // 친밀도가 필요한 다음 사건: 일일 퀘스트 맨 위에 고정한다
  function prep() { const e = EVENTS.find(e => !done(e) && (e.need || e.want)); if (!e) return null; const [k, v] = e.need || e.want; if (!PEOPLE[k] || !ST.npc[k] || !FRIEND.known(k) || ST.npc[k].친밀도 >= v) return null; return { e, k, v, now: ST.npc[k].친밀도, must: !!e.need }; }
  // ── 날짜 ──
  // 사건 고르기: 어제 한 것은 빼고, 되도록 주인공이 겹치지 않게
  const lot = (l, was = []) => { const L = DAILY.map((_, i) => i).filter(i => !l.some(x => x.i === i) && INCIDENT.can(i)).sort(() => Math.random() - .5).sort((a, b) => was.includes(a) - was.includes(b) || !!DAILY[b].fest - !!DAILY[a].fest); while (l.length < DAILY_N && L.length) { const k = Math.max(0, L.findIndex(i => !l.some(x => DAILY[x.i].by === DAILY[i].by))), i = L.splice(k, 1)[0]; l.push({ i, n: 0, c: 0, got: 0 }); } return l; };
  function newDaily() { const key = `${KST.date()}:${D().n}`, old = D().daily; if (old && old.v === 3 && old.key === key) return; D().daily = { v: 3, key, l: lot([], old && old.v === 3 ? old.l.map(x => x.i) : []) }; INCIDENT.heard.clear(); save(); WORK.redraw('quest'); }
  function roll() { let k = KST.date() - D().at; const n0 = D().n; if (k > 0) { while (k-- > 0 && D().n < CAL.last && !stuck(D().n)) D().n++; D().at = KST.date(); save(); } newDaily(); return D().n - n0; }
  function show() { const b = $('bDay'); b.querySelector('b').textContent = `Day ${D().n}`; b.querySelector('small').textContent = `${NIGHT.on ? '🌙' : '☀️'} ${CAL.text(D().n).replace('요일', '')}`; }
  const announce = () => UI.where(`Day ${D().n}`, CAL.text(D().n));
  function begin() { if (!D()) ST.day = fresh(); roll(); show(); WORK.goal(); }
  async function jump(d) { if (d <= D().n || d > CAL.last) return false; if (!reach(d)) { AU.sfx('tap'); return 'stuck'; } if (!await showAd()) return false; await UI.fade(1, `Day ${d}`, CAL.text(d)); D().n = d; D().at = KST.date(); newDaily(); show(); save(); WORK.goal(); await wait(500); await UI.fade(0); announce(); return true; }
  // ── 사건 진행 ──
  let busy = false; // drop: 떠난 사람과 관련된 오늘의 일일 퀘스트를 뺀다
  const drop = id => { const q = D().daily; if (q) { q.l = q.l.filter(x => x.got || !INCIDENT.folks(DAILY[x.i]).includes(id)); lot(q.l); save(); WORK.redraw('quest'); } };
  async function run(e) { if (busy || UI.locked || STORY.running || BOND.busy || !pending().includes(e)) return; if (lacks(e)) return tell(`${josa(PEOPLE[e.need[0]].name, '과', '와')}의 친밀도가 ${e.need[1]}이 되면 시작돼요.`); if (e.id === 'enter') return; busy = true; WORK.close(); delete off[e.id]; HUNT.lost = ''; try { const k = step(e), r = play[e.id] ? await play[e.id](k, e) : await soon(e, k); if (r !== false) finish(e.id); else off[e.id] = { z: HUNT.lost }; } catch (x) { off[e.id] = { z: '' }; throw x; } finally { busy = false; calm = 0; WORK.redraw(); } }
  // 저절로 시작: 화면이 조용한 채로 몇 초가 지나면 오늘의 사건을 연다. 도중에 나갔다면 그 장소로 돌아왔을 때 이어진다
  const CALM = 4, off = {}; let calm = 0; const auto = e => e.id !== 'enter' && !e.pick && !lacks(e); function begins() { const e = pending().find(e => auto(e) && (!off[e.id] || off[e.id].z === G.zone.id)); if (!e || !TALE.free() || NEED.riding || $('modal').style.display === 'grid') { calm = 0; return; } if (++calm >= CALM) { calm = 0; run(e); } }
  const soon = async (e, k) => { await UI.say('', `[${e.t}${e.steps ? ` · ${e.steps[k]}` : ''}] 이 사건의 이야기는 아직 만드는 중이에요.`); return !await UI.say('', '지금은 끝낸 것으로 하고 넘어갈까요?', ['네, 넘어갈게요.', '아니요.']); };
  function finish(id) { const e = E(id); if (!e || done(e)) return; D().ev[id] = step(e) + 1; save(); AU.sfx('ding'); tell(done(e) ? `중요 사건 해결: ${e.t}` : `${e.t} (${step(e)} / ${total(e)})`); WORK.goal(); WORK.redraw(); }
  // ── 일일 퀘스트 ──
  const did = () => { }, claim = () => { }, ready = () => 0; // 사건은 풀리는 순간 바로 보상을 받는다
  function track() { const e = D() && pending().find(e => e.id !== 'enter'); if (!e) return ''; return lacks(e) ? `${josa(PEOPLE[e.need[0]].name, '과', '와')} 친밀도 ${e.need[1]} 만들기 (${ST.npc[e.need[0]].친밀도})` : e.pick ? `오늘의 사건: ${e.t} (퀘스트에서 시작)` : off[e.id] ? `하던 사건: ${e.t} (${off[e.id].z ? '그 장소로 돌아가거나 ' : ''}퀘스트에서 이어서 하기)` : `오늘의 사건: ${e.t}`; }
  function draw(b, el, btn) { // 퀘스트 창의 윗부분
    const card = (t, p, s, cls = '') => { const r = el('div', 'item ' + cls); r.append(el('b', '', t)); if (p) r.append(el('p', '', p)); if (s) r.append(el('small', '', s)); b.append(r); return r; }, bar = (r, v) => { const g = el('div', 'bar'), i = el('i'); i.style.width = Math.min(100, v * 100) + '%'; g.append(i); r.append(g); }, act = (r, t, f) => { const w = el('div', 'row'); w.append(btn(t, f, 'btn')); r.append(w); };
    const P = pending(); if (P.length) b.append(el('h3', '', '중요 사건')); for (const e of P) { const r = card(e.t, e.tip || e.hint, e.n ? `${e.each ? e.steps[step(e)] : '끝낸 종목'} · ${step(e)} / ${e.n}` : '끝내야 다음 날로 넘어가요', 'big'); if (e.id !== 'enter' && !lacks(e)) { if (e.pick) act(r, `${e.steps[step(e)]} 시작하기`, () => run(e)); else if (off[e.id]) act(r, '이어서 하기', () => run(e)); else r.append(el('small', '', '곧 저절로 시작돼요.')); } }
    b.append(el('h3', '', '오늘의 작은 사건')); const q = prep(); if (q) { const r = card(`📌 ${josa(PEOPLE[q.k].name, '과', '와')} 친밀도 ${q.v} 만들기`, q.must ? '다음 중요 사건이 시작되려면 필요해요.' : '채우면 다음 중요 사건에서 좋은 일이 생겨요.', `지금 ${q.now} / ${q.v}`, 'pin'); bar(r, q.now / q.v); }
    for (const x of D().daily ? D().daily.l : []) { const d = DAILY[x.i], fin = INCIDENT.done(x), r = card((fin ? '✅ ' : '') + d.t, fin ? '해결했어요! 보상도 받았어요.' : `👉 ${INCIDENT.step(x).do}`, fin ? '' : `${INCIDENT.where(x)} · 보상 ${won(d.pay)}, ${PEOPLE[d.by].name} 친밀도 +${boost(d.by, STORY_LIKE, 'favor')}`, fin ? '' : 'fin'); bar(r, x.n / INCIDENT.total(x)); } b.append(el('p', '', '친구에게 말을 걸면 사건이 시작돼요. 다른 친구들도 단서를 들려줘요. 새벽 4시에 새로 바뀌어요.')); b.append(el('h3', '', '퀘스트'));
  }
  // ── 달력 ──
  // 사건에 필요한 친밀도: need는 채워야 시작되고, want는 채우면 더 좋은 결과가 나온다
  const bond = e => { const q = e.need || e.want; if (!q || done(e) || !PEOPLE[q[0]] || !ST.npc[q[0]] || gone(q[0])) return null; return { name: PEOPLE[q[0]].name, v: q[1], now: Math.floor(ST.npc[q[0]].친밀도), must: !!e.need, d: e.day }; }, BONDS = 2; // BONDS: 달력을 열자마자 보여 주는 친구 수
  function bondCard(q, day) { const r = document.createElement('div'), t = document.createElement('b'), p = document.createElement('small'), g = document.createElement('div'), i = document.createElement('i'), ok = q.now >= q.v; r.className = 'bond' + (ok ? ' ok' : ''); t.textContent = `${day ? `Day ${q.d} · ` : ''}${josa(q.name, '과', '와')} 친밀도 ${q.v} ${q.must ? '필요' : '이상이면 더 좋아요'}`; p.textContent = ok ? `지금 ${q.now} · 준비 끝!` : `지금 ${q.now} · ${q.v - q.now} 더 올려야 해요`; g.className = 'bar'; i.style.width = Math.min(100, q.now / q.v * 100) + '%'; g.append(i); r.append(t, p, g); return r; }
  function paint(c, m) { // 달력 그림과 같은 종이 · 손으로 그은 줄 · 글씨. 1500×2000 기준
    const g = c.getContext('2d'), W = c.width, k = W / 1500, H = (s, a) => (hash2(s * 1.7 + m, a * 3.1) - .5), F = (s, w = 700) => `${w} ${s}px "NanumGothic","Nanum Gothic","Malgun Gothic",sans-serif`; g.save(); g.scale(k, k); g.fillStyle = '#fbf9eb'; g.fillRect(0, 0, 1500, 2000); for (let i = 0; i < 1300; i++) { g.fillStyle = i % 2 ? 'rgba(120,110,70,.035)' : 'rgba(255,255,255,.5)'; g.fillRect(hash2(i, m) * 1500, hash2(m, i) * 2000, 5, 3); }
    g.textAlign = 'center'; g.fillStyle = '#2f302e'; g.font = F(178, 800); g.fillText(m + '월', 750, 285); g.fillStyle = '#6a6b66'; g.font = F(54); g.fillText(CAL.EN[m], 750, 368);
    const X = i => 76 + i * 193.2, first = new Date(Date.UTC(2027, m - 1, 1)).getUTCDay(), len = new Date(Date.UTC(2027, m, 0)).getUTCDate(), rows = Math.ceil((first + len) / 7), h = 1282 / rows, Y = j => 577 + j * h, cells = [];
    for (let j = 0; j < rows; j++) for (const i of [0, 6]) { g.fillStyle = '#d7d6d1'; g.beginPath(); for (let q = 0; q <= 24; q++) { const a = q / 24 * 4, s = Math.floor(a) % 4, t = a - Math.floor(a), w = 185, u = h - 8, p = [[t * w, 0], [w, t * u], [w - t * w, u], [0, u - t * u]][s]; g.lineTo(X(i) + 4 + p[0] + H(q, i + j) * 5, Y(j) + 4 + p[1] + H(i + j, q) * 5); } g.fill(); }
    for (let d = 1; d <= len; d++) { const q = first + d - 1, i = q % 7, j = Math.floor(q / 7), n = CAL.day(m, d), ev = n ? marked(n) : [], cx = X(i) + 96, y = Y(j); if (ev.length) { g.fillStyle = '#d7d6d1'; g.fillRect(X(i) + 5, y + 5, 183, h - 10); } if (n && n === D().n) { g.strokeStyle = '#d9a441'; g.lineWidth = 12; g.strokeRect(X(i) + 12, y + 12, 169, h - 24); }
      const off = n && n < D().n && !ev.length; g.fillStyle = off ? '#8f8f88' : '#2f302e'; g.font = F(76); g.fillText(d, cx, y + 92); if (i === 0 || i === 6) { g.fillStyle = '#73736d'; g.font = F(44); g.fillText('휴일', cx, y + 178); } else if (n && n <= CAL.last) { g.fillStyle = '#6a6b66'; g.font = F(32); g.fillText(n === D().n ? '오늘' : `Day ${n}`, cx, y + h - 22); }
      if (ev.length) { const ok = ev.every(e => done(e) || e.each && step(e) > n - e.day); g.strokeStyle = ok ? '#8a9a80' : '#d64b4b'; g.lineWidth = 5; g.beginPath(); for (let a = 0; a <= 40; a++) { const r = a / 40 * TAU * 1.03; g.lineTo(cx + Math.cos(r - 1.2) * (58 + a * .1), y + 64 + Math.sin(r - 1.2) * (47 - a * .06)); } g.stroke(); g.fillStyle = ok ? '#5f7355' : '#2f302e'; g.font = F(42); g.fillText(ok ? '해결' : '사건발생', cx, y + 162); cells.push({ n, ev, x: X(i) / 1500, y: y / 2000, w: 193 / 1500, h: h / 2000, d }); } }
    g.strokeStyle = '#5f605b'; g.lineWidth = 5; g.lineCap = 'round'; const line = (x0, y0, x1, y1, s) => { g.beginPath(); const L = 16; for (let i = 0; i <= L; i++) { const t = i / L; g.lineTo(lerp(x0, x1, t) + (x0 === x1 ? H(s, i) * 5 : 0), lerp(y0, y1, t) + (y0 === y1 ? H(s, i) * 5 : 0)); } g.stroke(); }; for (let i = 0; i <= 7; i++) line(X(i), 460, X(i), Y(rows), i); line(X(0), 460, X(7), 460, 20); for (let j = 0; j <= rows; j++) line(X(0), Y(j), X(7), Y(j), 30 + j);
    g.fillStyle = '#2f302e'; g.font = F(74, 800); CAL.WD.forEach((t, i) => g.fillText(t, X(i) + 96, 545)); g.restore(); return cells;
  }
  async function calendar() { if (UI.locked || G.busy || STORY.running || BOND.busy || !D() || !G.zone || G.zone.studio || G.demo) return; AU.sfx('tap'); let m = CAL.date(D().n).getUTCMonth() + 1, sel = null;
    const go = await UI.modal('<div class="cal"><div class="page"><canvas width="900" height="1200" role="img"></canvas><div class="hit"></div><button class="mini pv" aria-label="지난달">◀</button><button class="mini nx" aria-label="다음 달">▶</button></div><div class="info"></div></div>', (el, done_) => {
      el.querySelector('.card').classList.add('wide'); const $c = el.querySelector('canvas'), hit = el.querySelector('.hit'), info = el.querySelector('.info'), mk = (t, c, x) => { const e = document.createElement(t); if (c) e.className = c; if (x) e.textContent = x; return e; }, bt = (t, c, f) => { const b = mk('button', c, t); b.onclick = () => { AU.sfx('tap'); f(); }; return b; };
      const draw = () => { const cells = paint($c, m); $c.setAttribute('aria-label', `2027년 ${m}월 달력`); hit.textContent = ''; for (const q of cells) { const b = bt('', q === sel || sel && sel.n === q.n ? 'on' : '', () => { sel = q; draw(); }); b.setAttribute('aria-label', `${m}월 ${q.d}일 사건발생`); b.style.cssText = `left:${q.x * 100}%;top:${q.y * 100}%;width:${q.w * 100}%;height:${q.h * 100}%`; hit.append(b); } el.querySelector('.pv').disabled = m === 4; el.querySelector('.nx').disabled = m === 8;
        info.textContent = ''; info.append(mk('p', 'step', `Day ${D().n} · ${CAL.text(D().n)} · ${KST.clock()} ${NIGHT.on ? '밤' : '낮'}`)); const warn = mk('p', 'warn'), P = pending(), jumpTo = d => { if (!reach(d)) { warn.textContent = '먼저 이전 사건들을 해결하고 넘어갈 수 있어요'; return; } done_(d); };
        if (sel) { info.append(mk('h3', '', `Day ${sel.n} · ${CAL.text(sel.n)}`)); for (const e of sel.ev) { info.append(mk('p', 'hint', done(e) ? `해결: ${e.t}` : e.hint)); const q = bond(e); if (q) info.append(bondCard(q)); } if (sel.n > D().n) info.append(warn, bt('광고를 보고 이날로 넘어가기', 'btn', () => jumpTo(sel.n))); else info.append(mk('p', '', sel.n === D().n ? '오늘이에요.' : '지나온 날이에요.')); }
        else if (P.length) { info.append(mk('h3', '', '오늘의 중요 사건')); for (const e of P) info.append(mk('p', 'hint', e.hint)); info.append(mk('p', '', '퀘스트 창에서 확인할 수 있어요. 끝내야 다음 날로 넘어가요.')); } else info.append(mk('p', '', '회색 칸의 사건발생을 누르면 힌트가 나와요.'));
        if (!sel) { const L = EVENTS.map(bond).filter(q => q && q.now < q.v).slice(0, BONDS); if (L.length) info.append(mk('h3', '', '미리 친해져야 하는 친구'), ...L.map(q => bondCard(q, 1))); }
        const nx = next(); if (!P.length && nx && !(sel && sel.n > D().n)) info.append(warn, bt('광고를 보고 다음 사건이 있는 날로 넘어가기!', 'btn', () => jumpTo(nx))); info.append(bt('닫기', 'btn sub', () => done_(0))); };
      el.querySelector('.pv').onclick = () => { m--; sel = null; AU.sfx('tap'); draw(); }; el.querySelector('.nx').onclick = () => { m++; sel = null; AU.sfx('tap'); draw(); }; draw(); info.querySelector('.btn').focus({ preventScroll: true }); });
    if (go) await jump(go); }
  $('bDay').onclick = calendar; addEventListener('keydown', e => { if (/INPUT|TEXTAREA|SELECT/.test(document.activeElement.tagName) || e.repeat || e.ctrlKey || e.altKey || e.metaKey) return; if (e.code === 'KeyC') calendar(); });
  // ── 매 순간: 낮밤과 날짜가 바뀌었는지 본다 ──
  let sec = 0, turning = false;
  async function light() { turning = true; try { await UI.fade(1, KST.night() ? '저녁이 되었어요' : '아침이 밝았어요'); NIGHT.on = KST.night(); NIGHT.apply(G.zone); show(); await UI.fade(0); } finally { turning = false; } }
  // 할 일이 없고 심심할 때: 하루 한 번, 달력으로 다음 날에 가 보라고 알려 준다
  const BORED = 3 * 60; let bored = 0;
  async function nudge() { ST.flags.심심 = D().n; save(); bored = 0; AU.sfx('ding'); if (!await UI.modal('<h2>오늘 할 일을 다 했어요!</h2><p>달력을 눌러 <b>다른 날로 날짜를 바꾸면</b> 다음 사건을 해결하러 갈 수 있어요.</p><div class="col"><button class="btn">달력 열기</button><button class="btn sub">더 놀래요</button></div>', (m, done) => m.querySelectorAll('button').forEach((b, i) => { b.onclick = () => { AU.sfx('tap'); done(i); }; if (!i) b.focus(); }))) await calendar(); }
  function idle() { if (D().n >= CAL.last || ST.flags.심심 === D().n || pending().length || INCIDENT.live().length || WORK.carrying || NEED.riding || BOND.stroll) { bored = 0; return; } if (++bored >= BORED) nudge(); }
  function tick(dt) { NIGHT.tick(G.zone, dt); INCIDENT.tick(dt); FEST.tick(dt); if ((sec += dt) < 1 || G.demo || !D() || G.zone.studio) return; sec = 0; if (UI.locked || G.busy || STORY.running || BOND.busy || busy || turning) return; if (KST.night() !== NIGHT.on) return void light(); if (KST.date() > D().at) { if (roll()) announce(); show(); WORK.goal(); return; } begins(); idle(); }
  return { drop, hold(v) { busy = !!v; }, begin, fix, tick, run, finish, did, claim, ready, track, draw, calendar, jump, play, pending, stuck, reach, next, prep, show, roll, paint, done: id => done(E(id)), step: id => step(E(id)), get busy() { return busy; } };
})();
