// ───────────────────────── 사이: 대화 선택지 · 갈등과 화해 · 단짝과 연애 · 절교 ─────────────────────────
const BOND = (() => {
  const FAILS = 4, now = () => Date.now(), save = () => SAVE.store(ST), tell = t => NET.toast(t), fill = fillName, pick = a => a[Math.floor(Math.random() * a.length)];
  const S = id => ST.npc[id], name = id => PEOPLE[id].name, say = (id, t, c) => UI.say(name(id), fill(t), c && c.map(fill));
  let busy = false, stroll = null, sec = 0, stored = 0;
  const tier = id => S(id).연애 ? '연인' : LOVE.ex(id) ? '헤어진 사이' : TIERS.filter(t => S(id).친밀도 >= t[0]).pop()[1];
  // 성공하면 2분(LIKE.rest, 게임하는 동안만) 단순한 대화만 한다. 그동안 부탁의 기한도 멈춘다
  const good = v => v > 0 ? v * LIKE.mult : v, rest = id => { S(id).쉼 = LIKE.rest; }, resting = id => S(id).쉼 > 0, restText = id => `${Math.ceil(S(id).쉼 / 60)}분`, speak = (id, senior, same) => PEOPLE[id].senior && !LOVE.sweet(id) ? senior : same; // 연인에게는 반말을 쓴다
  async function small(id) { const t = CHAT.small(id); await say(id, t[0]); await UI.say(ST.nick, fill(t[1])); await say(id, t[2]); return 'small'; }
  async function warn(id) { busy = true; S(id).경고 = 1; save(); try { AU.sfx('beat'); await UI.modal(`<h2 class="warn">${id === 'junha' ? '교장 선생님이 화나셨어요!' : '절교 직전이에요!'}</h2><p>${UI.esc(josa(name(id), '과', '와'))}의 친밀도가 <b>${S(id).친밀도}</b>까지 떨어졌어요. ${id === 'junha' ? '더 이상 약 올리지 않는 게 좋겠어요.' : '0이 되면 절교하고 첫 만남부터 다시 시작해요.'}</p><p>${UI.esc(fill(TALK[id].taste))}</p><button class="btn">조심할게요</button>`, (m, done) => { const b = m.querySelector('button'); b.onclick = () => { AU.sfx('tap'); done(); }; b.focus(); }); } finally { busy = false; } }
  // 친밀도를 바꾸고 머리 위에 보여 준다
  function shift(n, d) { if (!d) return; STORY.like(n.id, d); if (d > 0) rest(n.id); STORY.pop(n, d > 0 ? `♥ +${d}` : `${d}`, 1900, 'fx'); if (d > 0) AU.sfx('heart'); WORK.like(); }
  // 선택지는 매번 순서를 섞는다. 고른 줄을 돌려준다
  async function choose(id, q, a) { const l = [...a].sort(() => Math.random() - .5), k = await say(id, q, l.map(x => x[0])); return l[k]; }
  function sulk(id) { S(id).다툼 = 1; S(id).서운 = 0; S(id).풀 = 0; save(); tell(`${josa(name(id), '과', '와')} 다퉜어요. 다시 말을 걸어 화해해 보세요.`); }

  async function talk(n) { // STORY.talk이 부른다
    if (busy) return; busy = true; const id = n.id, T = TALK[id], s = S(id);
    try {
      if (await FRIEND.before(n)) return 'small'; // 자고 있는 김가영
      if (T.first && !s.말걸기) { const a = await choose(id, T.first.q, T.first.a); await UI.say(ST.nick, fill(a[0])); shift(n, a[1]); s.차례 = 1; await say(id, a[2]); return; }
      if (await TALE.before(n)) return 'small';
      if (dead(id)) return;
      if (s.다툼) return await makeup(n);
      if (await NEED.money(n)) return; // 빌린 돈 갚기 · 돈 빌리기
      if (SHOWS.again(id)) { const k = await say(id, SHOWS.TALK[id].hi, ['공연 보여 줘!', '오늘은 그냥 이야기하자.']); if (!k) { await SHOWS.play(id); return 'small'; } }
      if (await FEST.treat(n)) return 'small'; // 푸드트럭 간식
      if (await INCIDENT.talk(n)) return 'small'; // 오늘의 작은 사건
      if (resting(id)) return await small(id);
      const hi = LOVE.get(id, 'hi') || (s.친밀도 < LIKE.low ? T.low : s.친밀도 >= 70 ? T.high : PEOPLE[id].hi); if (s.친밀도 < LIKE.low || Math.random() < .5) await say(id, pick(hi)); else { const t = CHAT.small(id); await say(id, t[0]); await UI.say(ST.nick, fill(t[1])); await say(id, t[2]); } // 인사도 장소와 시간에 따라 달라진다
      if (WORK.ready(id)) return await WORK.favor(id);
      if (SHOWS.invites(id)) return await SHOWS.invite(n);
      const ev = event(id); if (ev) return await scene(n, ev);
      if (s.연애) { const k = await say(id, LOVE.get(id, 'menu') || '……오늘은, 뭘 할까?', speak(id, ['같이 산책해요.', '그냥 이야기해요.', '우리, 다시 친구로 지내요.'], ['같이 산책하자.', '그냥 이야기하자.', '……우리, 다시 친구로 지내자.'])); if (k === 0) { startStroll(n); return; } if (k === 2) { const c = await UI.say('', `정말 ${josa(name(id), '과', '와')} 친구로 돌아갈까요?`, ['네, 친구로 지낼래요.', '아니요.']); if (c) return; AU.sfx('beat'); n.mood = 'sad'; try { for (const [w, t] of LOVE.D[id].part) w === 'me' ? await UI.say(ST.nick, fill(t)) : await say(id, t); } finally { n.mood = null; } LOVE.over(id); shift(n, LIKE.part); await UI.say('', `${josa(name(id), '과', '와')} 친구로 돌아갔다. 둘 사이에 어색한 바람이 지나갔다.`); return; } }
      if (s.차례 && WORK.canAsk(id)) { s.차례 = 0; return await WORK.favor(id); } // 이야기와 부탁이 번갈아 나온다
      const q = topic(id); if (q) return await chat(n, q);
      await WORK.favor(id);
    } finally { busy = false; save(); WORK.goal(); }
  }
  // 상황에 맞는 이야깃거리를 고른다: 지금 상황에만 나오는 것을 먼저, 최근에 한 것은 빼고
  function topic(id) { const s = S(id); if (now() < s.말) return null; const L = LOVE.list(id), ok = L.filter(([t, i]) => !s.본.includes(i) && !hush(t) && s.친밀도 >= (t.min || 0) && s.친밀도 <= (t.max || 100) && (!t.when || t.when())).map(q => q[0]); if (!ok.length) { s.본 = s.본.slice(-1); return null; } const now_ = ok.filter(t => t.when); return pick(now_.length ? now_ : ok); }
  async function chat(n, t) { const id = n.id, s = S(id), T = TALK[id], bite = T.snack && Object.keys(ITEMS).find(k => ITEMS[k].eat && k !== 'superCarrot' && ST.items[k]), lv = T.snack && [40, 60, 80].filter(v => s.친밀도 >= v).length, a = await choose(id, t.q, bite ? [...t.a, [`${ITEMS[bite].icon} ${josa(ITEMS[bite].name, '을', '를')} 나눠 준다.`, LIKE.snack, LOVE.get(id, 'snack') || T.snack[lv]]] : t.a); const gave = a[1] === LIKE.snack && bite; if (gave) { WORK.give(bite, -1); EAT.start(n, bite); } s.본.push(LOVE.index(id, t)); s.본 = s.본.slice(-4); s.말 = now() + LIKE.again * MIN; s.차례 = 1; shift(n, boost(id, good(a[1]))); if (a[1] > 0 && !gave) POSE.play(n, 2); if (a[3]) for (let i = 0; i < a[3]; i++) setTimeout(() => STORY.hearts(n), i * 320); await say(id, a[2]); s.서운 = a[1] < 0 ? s.서운 + 1 : 0; if (s.서운 >= 2 && !dead(id)) { await UI.say('', `${josa(name(id), '이', '가')} 많이 서운해 보인다.`); sulk(id); } }
  async function makeup(n) { const id = n.id, s = S(id), T = TALK[id]; if (now() < s.풀) return UI.say('', `${josa(name(id), '은', '는')} 아직 이야기하고 싶지 않은 것 같다. 잠시 뒤에 다시 와 보자.`);
    const K = LOVE.get(id, 'make') || T.make, M = K[s.화해 % K.length], [item, ok] = T.gift, l = [...M.a]; if (ST.items[item]) l.push([`${ITEMS[item].icon} ${josa(ITEMS[item].name, '을', '를')} 건넨다.`, 3, ok]); const a = await choose(id, M.q, l);
    if (a[1] === 3) { WORK.give(item, -1); if (ITEMS[item].eat) EAT.start(n, item); } if (a[1] >= 2) { s.다툼 = 0; s.화해++; shift(n, LIKE.make); if (!n.eat) POSE.play(n, 0); await say(id, a[2]); tell(`${josa(name(id), '과', '와')} 화해했어요!`); WORK.did('makeup', id, 1); } else { if (!a[1]) shift(n, LIKE.unmake); s.풀 = now() + MIN; await say(id, a[2]); } }
  // 친밀도가 오르면 한 번씩 일어나는 사건
  function event(id) { const s = S(id), did = k => s.사건.includes(k); if (s.친밀도 >= 60 && !did('fight')) return 'fight'; if (s.친밀도 >= 80 && !did('pal')) return 'pal'; if (s.친밀도 >= 92 && did('pal') && !did('love') && ROMANCE.includes(id) && !s.연애 && !(id === 'namjun' && TALE.T().nj.k) && now() > s.고백) return 'love'; return null; }
  async function scene(n, k) { const id = n.id, s = S(id), E = k === 'love' ? LOVE.love(id) : TALK[id][k]; for (const t of E.say) { if (/♪/.test(t)) { AU.sfx('heart'); await UI.say('', t); } else await say(id, t); }
    if (k === 'fight') { const a = await choose(id, E.q, E.a); s.사건.push(k); shift(n, a[1]); await say(id, a[2]); if (a[1] <= 0 && !dead(id)) sulk(id); }
    if (k === 'pal') { s.사건.push(k); WORK.give(...E.item); STORY.hearts(n); shift(n, LIKE.pal); tell(`${josa(name(id), '과', '와')} 단짝이 되었어요!`); WORK.did('pal', id, 1); }
    if (k === 'love') { AU.sfx('beat'); STORY.pop(player, '( 두근 )', 1500, 'fx'); const c = await say(id, E.q, E.a); await UI.say(ST.nick, fill(E.a[c])); if (c === 1) s.고백 = now() + 10 * MIN; else s.사건.push(k); if (c === 0) { s.연애 = 1; LOVE.begin(id); STORY.hearts(n); STORY.hearts(player); shift(n, LIKE.love); } await say(id, E.r[c]); if (!c) tell(`${josa(name(id), '과', '와')} 연인이 되었어요 ♥`); } }
  // 함께 걷기
  function startStroll(n) { stroll = { n, t: 0, i: 0, k: 0, zone: G.zone }; n.scripted = true; n.max = 3.1; tell(`${josa(name(n.id), '과', '와')} 산책해요. 천천히 걸어 보세요.`); }
  function endStroll(ok) { const w = stroll; if (!w) return; stroll = null; const n = w.n; n.scripted = false; n.max = 1.3; n.face = false; idle(n); if (ok) { shift(n, LIKE.walk); tell(`${josa(name(n.id), '과', '와')} 즐겁게 산책했어요.`); } }
  function walkTick(dt) { const w = stroll, n = w.n; if (G.zone !== w.zone || !G.npcs.includes(n)) return endStroll(false); if (UI.locked) return; w.t += dt; w.k -= dt; const d = Math.hypot(n.x - player.x, n.z - player.z); if (n.lv !== player.lv && d < 6) n.lv = player.lv; n.max = d > 4 ? 5.2 : 3.1; if (d < 1.5) { n.mode = 'idle'; n.path = null; n.face = true; } else if (w.k <= 0 && d > 1.9) { w.k = .35; n.face = false; setPath(n, player.x, player.z); } const L = LOVE.get(n.id, 'walk') || TALK[n.id].walk || []; if (w.i < L.length && w.t > 12 + w.i * 22) STORY.pop(n, fill(L[w.i++]), 5000); if (w.t > 55) endStroll(true); }
  // 부탁 기한: 게임을 하는 동안만 줄어든다
  function fail(id) { const s = S(id), F = ST.favor[id]; if (!F || !F.on) return; F.on = 0; F.i++; F.t = now() + 2 * MIN; s.실패 = id === 'junha' ? 0 : s.실패 + 1; STORY.like(id, LIKE.fail); save(); tell(`${name(id)}의 부탁을 지키지 못했어요. 친밀도 ${LIKE.fail}${id === 'junha' ? '' : ` (실패 ${s.실패} / ${FAILS})`}`); if (s.실패 >= 2 && !dead(id)) sulk(id); WORK.redraw(); WORK.goal(); }
  // ── 절교: 친밀도 0 또는 부탁 4회 실패. 그 친구와만 처음으로 돌아간다 ──
  const dead = id => id !== 'junha' && !gone(id) && !TALE.safe(id) && (S(id).친밀도 <= 0 || S(id).실패 >= FAILS); // 교장 선생님은 절교하지 않는다 (따로 정한 규칙이 있다)
  async function breakup(id) {
    busy = true; try { if (stroll && stroll.n.id === id) endStroll(false); const why = S(id).실패 >= FAILS ? 1 : 0, n = G.npcs.find(a => a.id === id), near = n && n.lv === player.lv && Math.hypot(n.x - player.x, n.z - player.z) < 5; if (near) { n.talk = n.face = true; } else { AU.sfx('ding'); await UI.say('', `${name(id)}에게서 쪽지가 왔다.`); }
      await say(id, TALK[id].bye[why]); await UI.say('', `${josa(name(id), '과', '와')} 절교했다. 둘은 처음 만나기 전으로 돌아갔다.`); const c = S(id).절교 + 1; ST.npc[id] = { ...freshState().npc[id], 절교: c }; delete TALE.T().ex[id]; delete ST.favor[id]; if (id === 'namjun') { ST.flags.namjun = 0; STORY.clock = 0; } save();
      const rig = G.rigs[id]; if (rig) { rig.home = null; rig.talk = rig.face = false; rig.em = null; } if (n) { await UI.fade(1, '다시, 처음부터'); G.busy = true; try { await STORY.relabel(); } finally { G.busy = false; } await UI.fade(0); } tell(id === 'namjun' ? '캠퍼스를 걷다 보면 훈남준을 다시 만나게 돼요.' : `${name(id)}에게 말을 걸면 첫 만남부터 다시 시작해요.`); WORK.redraw(); WORK.goal();
    } finally { busy = false; } }
  function tick(dt) { if (G.demo || !G.zone || G.zone.studio || G.busy) return; if (stroll) walkTick(dt); LOVE.tick(dt); if (UI.locked || busy || STORY.running || DAY.busy) return;
    sec += dt; if (sec < .5) return; const d = sec; sec = 0; for (const id in TALK) { const s = S(id); if (s.쉼 > 0) { s.쉼 = Math.max(0, Math.min(LIKE.rest, s.쉼) - d); if (!s.쉼) { if (s.예약) { STORY.like(id, s.예약); tell(`${josa(name(id), '과', '와')}의 친밀도가 ${s.예약} 올랐어요.`); s.예약 = 0; WORK.like(); } save(); } } if (s.친밀도 > LIKE.warn) s.경고 = 0; }
    for (const id in ST.favor) { const F = ST.favor[id]; if (!F.on || resting(id) || TALE.cold(id)) continue; F.left -= d; if (F.left <= 0) { fail(id); continue; } if (F.left < 180 && !F.w) { F.w = 1; tell(`${name(id)}의 부탁이 3분 남았어요!`); } } if ((stored += d) > 10) { stored = 0; save(); WORK.redraw('quest'); } const id = Object.keys(TALK).find(dead); if (id) return void breakup(id); const w = Object.keys(TALK).find(k => k !== 'junha' && !gone(k) && !TALE.safe(k) && S(k).친밀도 <= LIKE.warn && !S(k).경고); if (w) warn(w); }
  // 메신저에서 나눈 이야기도 같은 규칙(LIKE의 again · rest · mult)을 따른다
  function text(id, d) { if (!d) return; STORY.like(id, d); if (d > 0) { rest(id); AU.sfx('heart'); } save(); WORK.like(); }
  function said(id, t, d) { const s = S(id); s.본.push(LOVE.index(id, t)); s.본 = s.본.slice(-4); s.말 = now() + LIKE.again * MIN; s.차례 = 1; const v = boost(id, good(d)); text(id, v); s.서운 = d < 0 ? s.서운 + 1 : 0; if (s.서운 >= 2 && !dead(id)) sulk(id); save(); return v; }
  return { topic, text, said, talk, tick, tier, fill, fail, FAILS, rest, resting, restText, speak, get busy() { return busy; }, get stroll() { return stroll; } };
})();
