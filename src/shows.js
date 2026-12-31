// ───────────────────────── 공연: 친해진 친구가 공연장으로 데려가 준다 · 장소마다 다른 음악 ─────────────────────────
/* min 이 친밀도부터 보여 준다   sec 공연 길이(초)   act 공연 방식
   songs 노래들: [소리/음악의 파일 이름, 제목, 빠르기(BPM), 길이(초, 없으면 sec)]. 볼 때마다 다음 곡으로 넘어간다. 한 줄 더하면 네 곡도 된다
   첫 공연 뒤에는 하루에 한 번 "공연 보여 줘"를 고를 수 있다. 길이와 조건은 여기만 고치면 된다 */
const SHOWLIST = {
  minkyung: { min: 80, sec: 30, songs: [['공연_김민경', '스포트라이트', 114], ['공연_김민경_2', '락 온!', 115], ['공연_김민경_3', '네온 배틀', 120]], act: 'dance', t: '김민경의 단독 댄스' },
  dongs: { min: 80, sec: 30, songs: [['공연_동스청', '첫 무대', 120], ['공연_동스청_2', '봄바람 용춤', 105], ['공연_동스청_3', '푸른 여름', 125, 26.5]], act: 'dance', t: '동스청의 댄스' },
  heeju: { min: 80, sec: 30, songs: [['공연_장희주', '밤의 발라드', 81, 29.4], ['공연_장희주_2', '바닷가 보사노바', 125, 27.2], ['공연_장희주_3', '딸기 스윙', 150, 28.6]], act: 'sax', t: '장희주의 색소폰' },
  juyeon: { min: 80, sec: 30, songs: [['공연_장주연', '딸기 담요 왈츠', 110], ['공연_장주연_2', '장난꾸러기 래그타임', 130]], act: 'piano', t: '장주연의 피아노' },
  bokyung: { min: 80, sec: 30, songs: [['공연_길보경', '눈꽃 아리아', 68], ['공연_길보경_2', '봄꽃의 아리아', 95], ['공연_길보경_3', '별을 부르는 노래', 75]], act: 'sing', t: '길보경의 성악' },
  eunjeun: { min: 80, sec: 30, songs: [['공연_고은진', '낮은 심장', 118], ['공연_고은진_2', '슬랩 본능', 100], ['공연_고은진_3', '락킹 나이트', 110]], act: 'bass', t: '고은진의 베이스' },
};
const SHOWS = (() => {
  // 대사: call 처음 부를 때  q 묻는 말  no 거절했을 때  open 무대에서  end 끝난 뒤  hi 다시 만났을 때
  const TALK = {
    minkyung: { call: ['선배, 지금 시간 있어? 아니, 있어야 돼.', '방송에서 한 번도 안 보여 준 춤이 있거든. 처음 보는 관객은 선배였으면 해서.'], q: '공연장으로 가자. 딱 한 명만 초대하는 공연이야.', no: '알았어. 몸 풀고 있을 테니까 마음 바뀌면 말해.', open: ['카메라도 없고, 매니저 언니도 없고. 오늘은 선배만 보고 출 거야.'], end: ['하아, 하아… 어땠어? 나 방금 진짜 재밌었어.', '심사위원 앞에서는 점수 생각만 나거든. 선배 앞에서는 춤 생각만 나더라.'], hi: '왔어? 신발 끈 묶어 놨지. 뭐 할까?' },
    dongs: { call: ['{나}, 나 너한테 보여 주고 싶은 거 있어.', '말은 아직 틀려. 근데 춤은 안 틀려.'], q: '공연장, 같이 갈래?', no: '괜찮아. 나 기다리는 거 잘해.', open: ['여기 앉아. 제일 좋은 자리야. …나 지금 조금 떨려.'], end: ['끝! 어땠어? 나 실수 하나 했는데, 너는 몰랐지?', '고향에서는 거울 보고 췄어. 오늘은 네가 있어서 더 좋았어.'], hi: '왔구나! 오늘은 이야기할까, 춤출까?' },
    heeju: { call: ['{나}야, 음악 좋아하지? 싫어해도 오늘부터 좋아하게 될 거야.', '부장의 특별 독주회. 입장료는 딸기 한 알인데, 단짝은 무료!'], q: '색소폰 들려줄게. 공연장으로 갈래?', no: '좋아, 쉼표도 음악이니까. 다음 마디에 다시 물어볼게.', open: ['자, 색소폰을 보여 줄게. 어디 있냐고? 기다려 봐…', '짠! 주머니에서 나왔습니다! 어떻게 들어갔는지는 부장만의 비밀이야.'], end: ['하나, 둘, 셋, 넷. 끝까지 불었다! 이번에도 악보 없이!', '주머니에 다시 넣는 건 아직 연습 중이야. …안 들어가네.'], hi: '어서 와! 주머니가 묵직한 날이야. 무슨 뜻인지 알지?' },
    juyeon: { call: ['{나}, 나 지금 엄청 참고 있어. 뭘 참는지 물어봐 줘.', '정답은 연주! 새로 외운 곡이 있는데, 제일 먼저 놀래켜 주고 싶은 사람이 너야.'], q: '공연장으로 갈래? 이번엔 장난 아니고 진짜 연주야.', no: '그래? 그럼 조금 더 참아 볼게. 입이 근질근질… 아니, 손이!', open: ['맨 앞자리 맞지? 좋아. 거기가 피아노 숨소리까지 들리는 자리야.', '딸기 담요는 안 벗을 거야. 얘도 같이 치는 거라서.'], end: ['…끝! 중간에 한 번 윙크했는데, 봤어? 못 봤으면 한 번 더 와야 돼.', '네가 들어 주니까 손이 하나도 안 차가웠어. 신기하지?'], hi: '왔구나! 오늘은 이야기? 아니면 한 곡?' },
    bokyung: { call: ['아~ 아~. 응, 오늘 목 상태 최고야. 이런 날은 아껴 두면 안 돼.', '밴드부 보컬이 성악 하는 거 본 적 있어? 없지? 나도 남한테 보여 준 적 없어.'], q: '나 따라와. 자리까지 내가 앉혀 줄게!', no: '그래? 목캔디 하나 더 먹고 있을게!', open: ['거기, 맨 앞줄! 움직이지 말고 앉아 있어야 해.', '오늘은 가사가 없는 노래야. 까먹을 가사도 없다는 뜻이지.'], end: ['……들었어? 마지막 음이 천장까지 갔다가 돌아왔어.', '관객 얼굴 똑바로 보면서 부른 거, 진짜 오랜만이야. 고마워.'], hi: '왔어? 목은 다 풀었어. 신청곡 받습니다~' },
    eunjeun: { call: ['…오늘, 손가락이 좀 근질거려.', '너한테만 먼저 들려주고 싶은 라인이 생겼어.'], q: '…공연장, 갈래?', no: '…응. 라인은 도망 안 가.', open: ['…소리, 배로 들어 봐. 베이스는 원래 그런 거야.'], end: ['…끝. 방금 마지막 음, 네 쪽으로 보냈는데. 받았어?'], hi: '…왔네. 앰프, 켜 놨는데.' },
  };
  const NAME = id => PEOPLE[id].name, day = () => ST.day ? ST.day.n : 1, say = (id, t, c) => UI.say(NAME(id), BOND.fill(t), c), S = id => ST.npc[id], did = (id, k) => S(id).사건.includes(k), STAGE = { x: 0, z: -6.2, yaw: 0, lv: 0 };
  let live = null, clap = 0; // live: 지금 하는 공연 { id, n, t, sec, seat(내가 앉아서 보는 중), done }
  const nth = id => (S(id).곡 || 0) % SHOWLIST[id].songs.length; // 이번에 들려줄 곡
  // ── 언제 보여 주나 ──
  const ready = id => SHOWLIST[id] && S(id).친밀도 >= SHOWLIST[id].min && did(id, 'pal') && !live && FRIEND.known(id) && !(id === 'eunjeun' && TALE.stolen()), concert = () => DAY.done('concert');
  const invites = id => ready(id) && !NEED.riding && (id === 'eunjeun' && !concert() ? !did(id, 'ticket') : !did(id, 'show'));
  const again = id => ready(id) && did(id, 'show') && (ST.show || {})[id] !== day() && !NEED.riding;
  async function invite(n) {
    const id = n.id, T = TALK[id]; if (id === 'eunjeun' && !concert()) return ticket(n); for (const t of T.call) await say(id, t); if (await say(id, T.q, [BOND.speak(id, '네, 보고 싶어요!', '응, 보고 싶어!'), '다음에 볼게.'])) { await say(id, T.no); return 'small'; } await play(id); return 'small';
  }
  // 고은진: 체육대회 기간에 열리는 콘서트의 표
  async function ticket(n) {
    for (const t of ['…이거. 콘서트 표.', '체육대회 하는 주에, 공연장에서 나 혼자 하는 거야. Day 25.', '1열이야. VIP. …이 학교에서 그 자리 표, 너한테만 줬어.']) await say('eunjeun', t); AU.sfx('ding');
    await UI.modal('<div class="ticket"><small>JUNJUN HIGH SCHOOL · CONCERT HALL</small><h2>고은진 콘서트</h2><p>Day 25 · 준준고등학교 공연장</p><b>1열 VIP석</b></div><button class="btn">소중히 넣어 두기</button>', (m, done) => { const b = m.querySelector('button'); b.onclick = () => { AU.sfx('tap'); done(); }; b.focus(); });
    S('eunjeun').사건.push('ticket'); SAVE.store(ST); NET.toast('고은진 콘서트 표를 받았어요. Day 25에 1열 VIP석에서 볼 수 있어요.'); return 'small';
  }
  // ── 공연장으로 옮겨 앉히고, 무대에 세운다 ──
  async function setup(id, seat, crowd) { crowd = [...crowd.filter(c => pupil(c[0])), ...EXTRA.hall([], 26).map(([k, r, i]) => [k, seatOf(r, i)]).filter(([, s]) => ![seat, ...crowd.map(c => c[1])].some(q => Math.hypot(q[0] - s[0], q[1] - s[1]) < .4)).slice(0, 12)];
    const n = await dressed(id, live.song[0]), n0 = await npcAgent(id), P = await Promise.all(crowd.map(async ([k, s]) => [await npcAgent(k), s])); AU.ready(live.song[0]); await enterZone('hall', undefined, { quiet: true }); const z = G.zone; ZOO.stage(z); if (n !== n0) hide(n0);
    for (const [a, s] of P) sitDown(a, s, z);
    onStage(n, z); SPOT.sit(seat); if (calf && G.agents.includes(calf)) { place(calf, { x: .35, z: seat[1] + .15, yaw: Math.PI, lv: 0 }); trail.length = 0; } const at = live.id === 'juyeon' ? JUYEON.SEAT : STAGE; look.set(at.x, 1.6, at.z); return n;
  }
  function sitDown(a, s, z) { a.home = 'hall'; a.nap = a.going = a.path = a.arrive = a.em = null; a.scripted = true; a.face = false; a.mode = 'idle'; place(a, { x: s[0], z: s[1], yaw: Math.PI, lv: 0 }); a.seat = { x: s[0], z: s[1], yaw: Math.PI, h: s[3] }; a.crowd = 1 + Math.random() * 5; FRIEND.add(a, z); }
  // 마침 공연장에 있던 친구들도 객석에 앉아서 같이 본다
  function seatRest(z) { for (const a of G.npcs) if (!a.perf && !a.crowd && a !== live.n && pupil(a.id)) { const s = [[1, 9], [1, 4], [1, 6], [2, 8], [2, 5], [2, 10]].map(q => seatOf(...q)).find(s => !G.agents.some(b => b !== a && Math.hypot(b.x - s[0], b.z - s[1]) < .4)); if (s) sitDown(a, s, z); } }
  function onStage(n, z) { n.home = 'hall'; n.seat = n.nap = n.path = n.going = null; n.mode = 'idle'; n.scripted = true; n.home = 'hall'; n.em = n.life = n.mood = null; n.face = false; n.look = 0; place(n, n.id === 'juyeon' ? JUYEON.SEAT : STAGE); if (n.id === 'juyeon') n.acc = n.pno = null; FRIEND.add(n, z); dress(n); n.rig.root.traverse(o => { if (o.isMesh && o.userData.cs) o.castShadow = true; }); }
  // 춤에 맞는 무대 옷을 입은 사람 (없으면 평소 모습)
  async function dressed(id, song) { const w = MOVES.wear(song), k = '@' + w; if (!w) return npcAgent(id); if (!G.rigs[k]) { await warmAvatar(NPC_LOOK[w]); G.rigs[k] = mkAgent(makeAvatar(NPC_LOOK[w]), .3, animHuman, id); } return G.rigs[k]; }
  function hide(n) { n.rig.root.removeFromParent(); for (const l of [G.npcs, G.agents]) if (l.includes(n)) l.splice(l.indexOf(n), 1); } // 평소 모습은 잠깐 자리를 비운다
  const seatOf = (r, i) => G.zone.seats && G.zone.seats[0][r * 14 + i] || [(i < 7 ? -1 : 1) * (1.55 + i % 7 * .62), -1.6 + r * 1.0925 - .03, Math.PI, .51];
  // 끝난 뒤: 모두 원래 하던 일로 돌려보낸다
  function release() { for (const k in G.rigs) { const a = G.rigs[k]; if (a.crowd || a.perf) { a.crowd = a.perf = 0; a.rig.sing = 0; a.seat = null; a.mood = null; a.wet = 0; a.scripted = false; a.home = null; a.max = 1.3; undress(a); if (a.dz) DANCE.relax(a); a.rig.body.rotation.set(0, 0, 0); } } }
  async function play(id, o = {}) {
    const L = SHOWLIST[id], T = o.talk || TALK[id], from = { x: 1, z: -2.6 }; if (live) return; UI.lock(1); document.body.classList.add('showing'); live = { id, t: 0, sec: L.songs[nth(id)][3] || L.sec, seat: true, cut: 'talk', z: null, song: L.songs[nth(id)] }; const me = live;
    try {
      await UI.fade(1, o.title || L.t, `♪ ${me.song[1]}`); G.busy = true; let n; try { n = await setup(id, o.seat || seatOf(0, 7), o.crowd || []); } finally { G.busy = false; } me.n = n; me.z = G.zone; n.perf = { k: L.act, id, t: 0, on: 0, b: 60 / me.song[2], K: MOVES.of(...me.song.slice(0, 1), me.song[2]) || score(id, me.song[2], nth(id)) }; if (o.start) o.start(n); step(.016); render(); await UI.fade(0);
      const O = T.open; for (let i = 0; i < O.length; i++) { if (L.act === 'sax' && i === O.length - 1) { n.perf.pull = .001; AU.sfx('door'); await wait(750); AU.sfx('ding'); } await say(id, O[i]); } if (L.act === 'sax' && !n.perf.pull) n.perf.pull = 1;
      await curtain(me, L); for (const t of T.end) await say(id, t); if (o.after) await o.after(n);
      const first = !did(id, 'show'); if (first) S(id).사건.push('show'); (ST.show = ST.show || {})[id] = day(); S(id).곡 = (nth(id) + 1) % L.songs.length; if (first && !o.keep) { STORY.like(id, LIKE.show); BOND.rest(id); WORK.like(); } SAVE.store(ST);
      await UI.fade(1, '공연이 끝났어요'); G.busy = true; try { SHOW.leave(); ZOO.unstage(); release(); clap = 0; live = null; await enterZone('hall', undefined, { quiet: true }); place(player, { ...from, yaw: 0, lv: 0 }); if (calf && G.agents.includes(calf)) { place(calf, { x: -.1, z: -2.4, yaw: 0, lv: 0 }); trail.length = 0; } const a = G.rigs[id]; if (!G.npcs.includes(a)) { a.home = 'hall'; FRIEND.add(a, G.zone); } place(a, { x: 2.1, z: -2.6, yaw: -Math.PI / 2, lv: 0 }); a.mode = 'idle'; a.path = null; a.wait = 6; look.set(player.x, player.y + .85, player.z); step(.016); } finally { G.busy = false; } if (first && !o.keep) NET.toast(`${josa(NAME(id), '과', '와')}의 친밀도 +${LIKE.show} · 이제 하루에 한 번 공연을 부탁할 수 있어요.`);
      document.body.classList.remove('showing'); await UI.fade(0);
    } finally { AU.hush(); ZOO.unstage(); if (live === me) { live = null; release(); } clap = 0; document.body.classList.remove('showing'); $('skip').style.display = 'none'; UI.lock(-1); }
  }
  // 불이 켜지고 음악이 흐르는 동안 기다린다. 건너뛰기를 누르면 마지막 자세로 간다
  function curtain(me, L) { me.cut = 'show'; me.t = 0; me.n.perf.on = 1; me.n.perf.t = 0; SHOW.start(L.sec + 3, 1, me.id); AU.show(me.song[0]); NET.toast(`♪ ${me.song[1]} · ${NAME(me.id)}`); const b = $('skip'); b.style.display = 'block'; b.onclick = () => { AU.sfx('tap'); me.t = Math.max(me.t, L.sec); }; b.focus({ preventScroll: true }); return new Promise(r => { me.end = () => { me.end = null; b.style.display = 'none'; b.blur(); AU.hush(); SHOW.stop(); me.cut = 'talk'; clap = 3.4; me.n.perf.bow = .001; AU.sfx('clap'); setTimeout(r, 2700); }; }); }
  // 같은 방 친구의 공연을 나도 공연장에 있으면 같이 본다 (움직일 수 있고, 친밀도는 그대로)
  async function guest(id) { const L = SHOWLIST[id]; if (!L || live) return; const z = G.zone; let n = await npcAgent(id); if (live || G.zone !== z || n.talk || BOND.busy) return; const was = G.npcs.includes(n); const i = Math.floor(Math.random() * L.songs.length), q = L.songs[i]; live = { id, n, n0: n, z, t: 0, sec: q[3] || L.sec, guest: 1, was, song: q }; const me = live, c = await dressed(id, q[0]); if (live !== me || G.zone !== z) { if (live === me) live = null; return; } if (c !== n) { hide(n); me.n = c; } n = c; onStage(n, z); ZOO.stage(z); n.perf = { k: L.act, id, t: 0, on: 1, pull: 1, b: 60 / q[2], K: MOVES.of(q[0], q[2]) || score(id, q[2], i) }; AU.show(q[0]); }
  function guestEnd() { const me = live; live = null; AU.hush(); ZOO.unstage(); const n = me.n0; release(); if (me.n !== n) hide(me.n); if (G.zone !== me.z) return; if (me.was) { const [x, y] = FRIEND.freeSpot(me.z, 0, 3, -2.8, .5); n.home = 'hall'; place(n, { x, z: y, yaw: 0, lv: 0 }); idle(n); } else { n.rig.root.removeFromParent(); for (const l of [G.npcs, G.agents]) if (l.includes(n)) l.splice(l.indexOf(n), 1); } }
  // ── 악기 ──
  const build = (n, key, at, fn) => { n.gear = n.gear || {}; if (n.gear[key]) return n.gear[key]; const g = new THREE.Group(), b = new Batch(avatarMats()); fn(b); b.build(g); g.children.forEach(m => { m.castShadow = true; }); n.rig.J[at].add(g); return n.gear[key] = g; };
  function dress(n) {
    if (n.id === 'eunjeun') { if (n.rig.X && n.rig.X.gear) n.rig.X.gear.visible = false; const g = build(n, 'bass', 'torso', b => { b.push(0, 0, 0); b.add('cloth', strand([[-.2, .02, .17], [-.17, .24, .12], [-.06, .4, .06], [.08, .4, -.1], [.16, .2, -.15], [.19, .08, -.02], [.2, .12, .15]], .011, { flat: .35, taper: () => 1, seg: 40 }), [0, 0, 0], { c: 0x232227 }); b.pop(); }); g.visible = true; if (!g.userData.cb) { const c = g.userData.cb = crystalBass(); new THREE.Matrix4().makeRotationZ(-1.22).multiply(new THREE.Matrix4().makeRotationY(Math.PI)).setPosition(-.06, .03, .2).decompose(c.position, c.quaternion, c.scale); g.add(c); } }
    if (n.id === 'heeju') build(n, 'sax', 'torso', b => { const G1 = 0xe0ac3a, G2 = 0xc48a24, P = [[0, .5, .2], [0, .515, .25], [0, .49, .3], [-.005, .4, .315], [-.02, .1, .3], [-.028, -.02, .29], [-.032, -.075, .315], [-.034, -.075, .36], [-.034, -.01, .385], [-.034, .1, .41], [-.034, .17, .435]]; b.push(0, 0, 0); b.add('gloss', strand([[0, .492, .165], [0, .5, .205]], .013, { taper: () => 1, seg: 6 }), [0, 0, 0], { c: 0x1d1b1e }); b.add('metal', strand(P, .047, { seg: 64, taper: t => t < .12 ? .26 : t < .72 ? .3 + (t - .12) * .75 : .75 + Math.pow((t - .72) / .28, 2.2) * 1.0 }), [0, 0, 0], { c: G1 }); b.add('metal', new THREE.TorusGeometry(.082, .006, 8, 28), [-.034, .172, .436], { r: [-1.22, 0, 0], c: G2 }); for (let i = 0; i < 7; i++) { b.add('metal', cyl(.014, .014, .012, 14), [.004 - i * .0025, .37 - i * .048, .336 - i * .0015], { r: [Math.PI / 2, 0, 0], c: i % 3 ? 0xf3e6c4 : G2 }); b.add('metal', cyl(.018, .018, .006, 14), [.004 - i * .0025, .37 - i * .048, .33 - i * .0015], { r: [Math.PI / 2, 0, 0], c: G2 }); } b.add('metal', cyl(.004, .004, .36, 6), [.028, .22, .32], { r: [.05, 0, .04], c: G2 }); b.pop(); }).visible = false;
  }
  function undress(n) { for (const k in n.gear || {}) n.gear[k].visible = false; if (n.rig.X && n.rig.X.gear) n.rig.X.gear.visible = true; }
  // ── 공연 자세 (춤과 같은 방법: 손과 발의 자리를 적는다) ──
  const F0 = [[.12, 0, .02, .3, 0], [.12, 0, 0, .3, 0]], key = (t, h, s, n, L, R, o = {}) => ({ t, h: [0, -.02, 0], r: [0, 0, 0], e: 'io', b: 0, f: F0, ...o, ...(h && { h }), s, n, L, R }), F = x => DANCE.flip(x);
  function score(id, bpm, q_ = 0) { // 공연마다의 악보: 자세를 시간 순서로 늘어놓는다 (bpm 빠르기, q_ 몇 번째 곡)
    const [A, B, C] = [DANCE.CLIP[6], DANCE.CLIP[7], DANCE.STEP]; if (id === 'minkyung' || id === 'dongs') { const f = l => l.map(F), P = [[C, A, f(B), f(C), C], [B, C, f(A), f(C), C], [f(A), B, C, A, f(C)], [A, f(C), B, C, f(B)], [f(B), C, A, C, f(C)], [B, A, f(C), f(B), C]][(id === 'dongs' ? 1 : 0) + q_ * 2]; return DANCE.chain(bpm > 116 ? [...P, C] : P, 137 / bpm); }
    if (id === 'bokyung') { const c = [.04, -.06, .2, 1, -.6, -.1], o = [.36, .0, .2, .4, -1, -.2], w = [.4, .17, .14, .3, -1, -.3], h = [-.02, -.02, .15, 1, -.6, 0], K = [[0, c, c, 0], [3, o, o, -.05], [5.6, c, c, .04], [8.2, h, w, -.06], [11, h, o, 0], [13.4, w, h, -.06], [16, c, c, .05], [18.6, o, o, -.04], [21.4, w, w, -.13], [25.6, w, w, -.16], [28, h, h, .06], [30, c, c, 0]].map(([t, L, R, n], i, l) => { const w_ = l[i]; return q_ && i && i < 11 ? [w_[0], ...(q_ === 1 ? [w_[2], w_[1], -n] : [l[11 - i][1], l[11 - i][2], n])] : w_; }); return K.map(([t, L, R, n], i) => key(t, [i % 2 ? .025 : -.025, -.015, 0], [n * .5, i % 2 ? .06 : -.06, 0], [n, i % 2 ? -.08 : .08, 0], L, R)); }
    const b = 60 / bpm * (bpm > 130 ? 2 : 1), l = []; for (let i = 0; i * b <= 31; i++) { const q = i % 2, ph = Math.floor(i / 8) % 4, big = i % 16 === 15; if (id === 'eunjeun') { const slide = [.29, .33, .27, .31][ph] + (i % 4 === 2 ? -.05 : 0); l.push(key(i * b, [q ? .035 : -.03, big ? -.07 : -.035, 0], [.08 + (big ? .1 : 0), (ph - 1.5) * .07, q ? .04 : -.03], [q ? .16 : -.02, .18, q ? .05 : -.04], [slide, -.215 + (slide - .29) * .4, .235, .6, -1, -.2], [.1, -.325 + q * .022, .255, 1, -.35, -.3], { f: [[.16, 0, .03, .35, q ? 0 : .18], [.15, 0, -.02, .35, 0]], b: .012 })); } else { const up = [0, .06, -.02, .12][ph]; l.push(key(i * b, [q ? .04 : -.04, -.03 - .02 * q, 0], [-.03 - up, q ? .1 : -.1, q ? .05 : -.05], [.06 - up * .6, 0, q ? .03 : -.03], [.02, -.09, .335, 1, -.8, -.1], [.035, -.27, .32, 1, -.6, -.2], { f: [[.13, 0, .03, .35, q ? 0 : .12], [.13, 0, 0, .35, q ? .12 : 0]] })); } } return l;
  }
  // 노래에 맞춰 입을 벌린다: 0 다문 입, 1 작게, 2 크게. 마디 끝에서는 숨을 쉬느라 잠깐 다문다
  function mouth(a, t, on) { const h = a.rig; if (!on) { h.sing = 0; return; } if (!h.singTex) h.singTex = h.cfg && h.cfg.npc && CLOSET.singFace ? CLOSET.singFace(h.cfg) : null; const b = a.perf.b, q = t / b % 8; h.sing = q > 7.35 ? 0 : q % 2 < .22 || q % 2 > 1.72 ? 1 : 2; }
  // 공연하는 사람과 구경하는 사람은 폰·책·신문을 들지 않는다
  const empty = a => { for (const k in a.props || {}) a.props[k].visible = false; if (a.rig.X && a.rig.X.book) a.rig.X.book.root.visible = false; };
  function pose(a, dt) {
    const J = a.rig.J; if (a.perf || a.crowd) empty(a); if (a.perf && a.perf.k === 'sing') mouth(a, a.perf.t, a.perf.on && !a.perf.bow); if (a.crowd) { a.rig.look = 0; const t = a.rig.t + a.crowd; if (a.rig.X && a.rig.X.book) a.rig.X.book.root.visible = false; FRIEND.gear.only(a); FRIEND.gear.sitLegs(a, a.seat ? a.seat.h : .5); clap > 0 ? hands(a, t) : GRIP.lap(a); J.head.rotation.set(-.1 + Math.sin(t * 1.9) * .03, a.seat ? clamp(Math.atan2(a.x, 5) * -1, -.5, .5) : 0, Math.sin(t * 1.3) * .05); J.torso.rotation.z = Math.sin(t * 1.3) * .025; return; }
    if (a === player && clap > 0 && a.seat) return void hands(a, a.rig.t); const p = a.perf; if (!p) return; if (p.k === 'piano') return void JUYEON.show(a, p, dt); const K = p.K, len = K[K.length - 1].t;
    if (p.pull) p.pull = Math.min(1, p.pull + dt * 1.1); if (p.k === 'sax' && !p.pull) return; if (p.on) p.t += dt; let t = p.on ? Math.min(p.t, len) : p.k === 'sing' ? 0 : p.k === 'dance' ? 0 : (p.idle = ((p.idle || 0) + dt * .25) % .7); const w = p.k === 'dance' && !p.on ? 0 : p.w = Math.min(1, (p.w || 0) + dt * 2.2);
    if (p.bow) { p.bow += dt; const q = sstep(.3, .9, p.bow) * (1 - sstep(1.5, 2.2, p.bow)); DANCE.at(a, K, Math.min(t, p.t0 = p.t0 || t), p.k === 'dance' || p.k === 'sing' ? 1 - sstep(0, .5, p.bow) : 1); J.torso.rotation.x += q * .55; J.head.rotation.x += q * .3; } else if (w) DANCE.at(a, K, t, w, p.k === 'dance' && !K.own ? 60 / 137 : p.b);
    if (p.k === 'bass' && a.gear && a.gear.bass && a.gear.bass.userData.cb) { const c = a.gear.bass.userData.cb; c.updateMatrix(); GRIP.playBass(a, c, t, p.w); }
    if (p.k === 'sax' && a.gear) GRIP.playSax(a, a.gear.sax, t, p.w || 0);
    if (p.k === 'sax' && a.gear) { const g = a.gear.sax, u = sstep(0, 1, p.pull); g.visible = true; g.scale.setScalar(.12 + .88 * u); g.position.x += -.17 * (1 - u); g.position.y += -.14 * (1 - u) + Math.sin(Math.min(1, p.pull) * Math.PI) * .1; g.position.z += .05 * (1 - u); }
  }
  const hands = (a, t) => { GRIP.clap(a, t); a.rig.J.head.rotation.x = -.08; };
  // ── 공연을 보는 화면 ──
  const SHOTS = [[0, [2.5, 2.05, 2.3], [2.1, 1.9, 1.5], [.55, 1.55, -5]], [5.5, [-1.5, 1.95, -1], [1, 1.95, -.8], [0, 1.68, -6.2]], [11.5, [1.7, 2.2, -3], [1.1, 2.05, -2.9], [0, 1.85, -6.2]], [14.5, [-1.6, 1.5, -1.7], [-2, 1.5, -1.9], [-3.4, 1.2, -5.8]], [18, [1.6, 1.5, -1.7], [2, 1.5, -1.9], [3.4, 1.2, -5.8]], [21.5, [.2, 2.2, -4.6], [.5, 2.05, -4.3], [1.5, 1.05, -1.6]], [24.5, [0, 3.1, 3.4], [0, 2.7, 1.6], [0, 1.9, -6.2]]],
    // 새 춤: 발끝과 바닥 동작까지 보이게 낮고 넓게 잡고, 동물은 짧게 보여 준다
    SHOTS2 = [[0, [2.2, 2.1, 1.9], [1.8, 1.95, .9], [.4, 1.6, -5.4]], [5, [-1.3, 1.75, -1.5], [.6, 1.7, -1.4], [0, 1.5, -6.2]], [10.5, [1.5, 1.55, -2.1], [.4, 1.6, -2], [0, 1.4, -6.2]], [15, [-1.6, 1.5, -1.7], [-2, 1.5, -1.9], [-3.4, 1.2, -5.8]], [16.8, [1.6, 1.5, -1.7], [2, 1.5, -1.9], [3.4, 1.2, -5.8]], [18.6, [-.9, 1.6, -1.8], [.9, 1.75, -1.7], [0, 1.5, -6.2]], [24, [0, 2.6, 2.2], [0, 2, -.6], [0, 1.6, -6.2]]],
    // 피아노: 건반 쪽과 얼굴 쪽을 번갈아 보여 준다
    SHOTS3 = [[0, [-1.6, 2.5, .6], [-3.4, 2.2, -.8], [-6.3, 1.5, -4.95]], [6, [-4.7, 1.95, -2.7], [-5.6, 1.85, -2.9], [-6.6, 1.55, -4.95]], [12, [-7.5, 2.2, -3.7], [-7.35, 2.1, -3.9], [-6.2, 1.5, -5]], [17, [-5.5, 2.6, -2.35], [-5.75, 2.55, -2.5], [-6.5, 1.68, -4.95]], [23, [-5.2, 1.9, -2.6], [-2.2, 2.6, .4], [-6.4, 1.5, -4.95]]], _a = V3(), _b = V3();
  function cam_(asp) {
    const L = live; if (!L || !L.seat || !L.n || G.zone !== L.z) return false; if (cam.view && cam.view.enabled) cam.clearViewOffset(); let s, u; if (L.shot) { s = [0, ...L.shot]; u = .5; } else if (L.cut === 'talk') { s = L.id === 'juyeon' ? [0, [-4.9, 1.85, -3.1], [-5, 1.85, -3.2], [-6.75, 1.62, -4.95]] : [0, [.9, 1.95, -2.2], [.8, 1.95, -2.35], [0, 1.72, -6.2]]; u = .5 + Math.sin(U.time.value * .4) * .5; } else { const Z = L.id === 'juyeon' ? SHOTS3 : L.n.perf && L.n.perf.K.own ? SHOTS2 : SHOTS; let i = Z.length - 1; while (i && Z[i][0] > L.t) i--; s = Z[i]; u = sstep(0, 1, (L.t - s[0]) / ((Z[i + 1] ? Z[i + 1][0] : L.sec || 30) - s[0])); }
    _a.set(...s[1]).lerp(_b.set(...s[2]), u); _b.set(...s[3]); if (L.id === 'dongs' && !L.shot && L.cut !== 'talk' && Math.abs(s[3][0]) < 1) { _b.y += .14; _a.sub(_b).multiplyScalar(1.17).add(_b); _a.y += .22; } /* 키가 커서 조금 물러난다 */ if (asp < 1.2) { const k = Math.min(1.7, 1.2 / asp); _a.sub(_b).multiplyScalar(k).add(_b); _a.y += (k - 1) * 1.3; } /* 세로 화면: 물러나는 만큼 올라가서 앞사람 머리를 피한다 */ cam.position.copy(_a); cam.lookAt(_b); U.focus.value.set(0, 1.6, -6.2); U.fade.value = 0; return true;
  }
  // ── 장소에 맞는 음악 ──
  const PLACE_BGM = { town: '마을', studio: '마을', dorm: '기숙사', museum: '박물관', library: '도서관', hall: '공연장', garden: '정원', observatory: '천문대', roof: '정원', main: '본관', gym: '체육관', shed: '창고', shop: '상점' }; let outside = '건물밖_낮'; // 바깥 음악은 밖으로 나올 때 한 번만 고른다: 걷거나 낮밤이 바뀌어도 같은 곡이 이어진다
  function song() { if (CINE.on && CINE.music) return CINE.music; const z = G.zone; if (z.id === 'campus') return FEST.on() ? '체육대회' : outside; if (z.id === 'gym' && FEST.on()) return '체육대회'; if (z.id === 'main' && player.z < 1.6) { let b = null, d = 1e9; for (const l of z.labels) if (l.kind === 'room' && (l.lv || 0) === player.lv && Math.abs(l.p[0] - player.x) < d) { d = Math.abs(l.p[0] - player.x); b = l.text; } if (b === '교장실' || b === '보건실') return b; } return PLACE_BGM[z.studio ? 'studio' : z.id] || '마을'; }
  let sec = 0, dance = null, want = '', held = 0;
  function zone(z) { if (live && live.guest && live.z !== z) guestEnd(); outside = NIGHT.on ? '건물밖_밤' : '건물밖_낮'; want = song(); AU.bgm(want); }
  function dancing() { let b = null, d = 9; for (const a of [player, ...[...NET.players.values()].filter(q => q.here && q.a).map(q => q.a)]) if (a && a.em && DANCE.has(a.em.k)) { const e = a === player ? 0 : Math.hypot(a.x - player.x, a.z - player.z); if (e < d) { d = e; b = a; } } return b && { a: b, k: b.em.k, v: 1 - d / 9 }; }
  function tick(dt) {
    if (clap > 0) clap -= dt; const L = live; if (L && L.n) { if (!L.guest && G.zone === L.z) seatRest(L.z); if (L.guest) { L.t += dt; if (L.t > L.sec || G.zone !== L.z) guestEnd(); } else if (L.cut === 'show') { L.t += dt; if (L.t >= L.sec && L.end) L.end(); } if (L.song) ZOO.beat(L.guest || L.cut === 'show' ? L.t : U.time.value * .5, 60 / L.song[2] * (L.song[2] > 130 ? 2 : 1)); }
    if (!live) { const m = dancing() || JUYEON.sound(); if (m) { const N = m.n || `춤_${m.k + 1}`, mt = m.n ? m.t : m.a.em.t; if (!dance || dance.a !== m.a || dance.k !== m.k) AU.hush(); AU.show(N, m.v, m.low ?? .12); if (dance && dance.a === m.a && mt < dance.t - 1) AU.again(N); dance = { ...m, t: mt }; } else if (dance) { dance = null; AU.hush(); } }
    if ((sec += dt) < .3) return; const d = sec; sec = 0; const s = song(); if (s === want) { held += d; if (held > 1.2) AU.bgm(s); } else { want = s; held = 0; } // 잠깐 스친 곳에서는 바꾸지 않는다
  }
  // ── Day 25 고은진 콘서트 ──
  DAY.play.concert = async () => {
    const vip = did('eunjeun', 'ticket') || S('eunjeun').친밀도 >= SHOWLIST.eunjeun.min, who = Object.keys(PEOPLE).filter(k => !['eunjeun', 'junha', 'chaemin', 'yeeun'].includes(k) && !PEOPLE[k].event && FRIEND.known(k) && (k !== 'namjun' || ST.flags.namjun === 2)), spots = [[1, 5], [1, 9], [1, 8], [2, 6], [2, 10], [1, 4], [2, 5], [2, 8], [3, 9], [3, 6]];
    await UI.say('', '체육대회의 함성이 잦아든 저녁. 공연장 앞에 줄이 길게 늘어섰다.'); await UI.say('', vip ? '표를 내밀자, 안내하던 학생이 맨 앞줄을 가리켰다. 「1열, VIP석이요. 고은진 선수가 직접 정한 자리예요.」'.replace('선수', '학생') : '남은 자리는 뒤쪽뿐이었다. 까치발을 들면 무대가 겨우 보인다.');
    await play('eunjeun', { keep: 1, seat: vip ? seatOf(0, 7) : seatOf(5, 8), crowd: [['chaemin', seatOf(0, 6)], ['yeeun', seatOf(0, 8)], ...who.slice(0, spots.length).map((k, i) => [k, seatOf(...spots[i])])], talk: { open: ['…와 줘서 고마워. 말은 잘 못하니까, 바로 할게.'], end: [vip ? '…마지막 곡은, 1열에 앉은 사람 덕분에 썼어. 누군지는 비밀.' : '…끝까지 들어 줘서 고마워. 다음엔 더 앞에서 들어.'] }, after: async () => {
      await UI.say('이채민', '고은진 최고다!! 야, 나 응원하다가 목 다 쉬었어!'); await UI.say(ST.nick, '…어? 예은이, 언제부터 맨 앞줄에 있었어?'); await UI.say('박예은', '지나가다가 우연히. …세 시간 전부터 우연히 있었어.'); if (vip && !did('eunjeun', 'show')) STORY.like('eunjeun', LIKE.show);
    } });
  };
  return { TALK, sitDown, applaud(s = 3.4) { clap = s; AU.sfx('clap'); }, play, invites, invite, again, guest, pose, tick, zone, cam: cam_, song, seatOf, get on() { return !!live; }, get live() { return live; } };
})();
