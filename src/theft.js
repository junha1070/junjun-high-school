// ───────────────────────── Day 40~42: 3억 베이스 도난사건 (이야기 → 찾기 → 이야기 → 찾기) ─────────────────────────
/* 하루에 한 단계씩, 그날이 되면 저절로 시작한다. 그날 안의 진행은 ST.tale.theft에 남아 도중에 나갔다 와도 이어진다
   Day 40  0 신문 읽기 · 1 용의자 · 2 공주희 찾아가기(잡아떼기) · 3 찢어진 제보 쪽지 세 조각 · 4 다시 찾아가기(실랑이 끝에 고백) · 5 은진의 의심 · 6 공연장 단서
   Day 41  0 도서관 이야기 · 1 도서관 단서 · 2 창고 이야기 · 3 창고 단서 · 4 은진이 믿어 준다
   Day 42  0 기숙사 이야기 · 1 기숙사 단서 · 2 정문에서 범인이 잡힌다
   찾기: 반짝이는 일곱 곳 가운데 진짜(real)는 세 곳. 나머지는 허탕 · 관련 없는 물건 · 돈 · 네잎클로버 */
const THEFT = (() => {
  const DAYS = [40, 41], LAID = 40; // 친구들이 신문을 읽는 날 · 바닥에 신문이 깔린 날
  const { T, S, like } = TALE, save = () => SAVE.store(ST), tell = t => NET.toast(t), P = DAY.play, at = n => { T().theft = n; save(); };
  const goTo = async (zone, spot, t, s) => { UI.lock(1); try { AU.sfx('door'); await UI.fade(1, t, s); G.busy = true; try { await enterZone(zone, spot, { quiet: true }); G.step(.016); G.render(); } finally { G.busy = false; } await UI.fade(0); } finally { UI.lock(-1); } };
  const chat = async l => { for (const [who, t] of l) await UI.say(who === 'me' ? ST.nick : who ? PEOPLE[who].name : '', BOND.fill(t)); }, bare = C => { const e = C.agent('eunjeun'); if (e && e.rig.X && e.rig.X.gear) e.rig.X.gear.visible = false; };

  // ── 신문 1면 ──
  function shot(g, w, h) { // 대기실 사진: 조명 아래 빈 받침대, 그 위에 베이스 모양의 어둠
    let q = g.createLinearGradient(0, 0, 0, h); q.addColorStop(0, '#4b4741'); q.addColorStop(.76, '#6d675e'); q.addColorStop(.765, '#37332e'); q.addColorStop(1, '#4f4a43'); g.fillStyle = q; g.fillRect(0, 0, w, h); g.strokeStyle = 'rgba(30,27,24,.35)'; g.lineWidth = 2; for (let y = 0; y < h * .76; y += 26) { g.beginPath(); g.moveTo(0, y); g.lineTo(w, y); for (let x = (y / 26 % 2) * 32; x < w; x += 64) { g.moveTo(x, y); g.lineTo(x, y + 26); } g.stroke(); }
    g.fillStyle = 'rgba(20,18,16,.75)'; g.fillRect(w * .06, h * .1, 126, 150); g.fillStyle = '#a8a196'; g.fillRect(w * .06 + 9, h * .1 + 9, 108, 132); g.fillStyle = 'rgba(40,36,32,.8)'; g.font = '800 23px "Malgun Gothic"'; g.textAlign = 'center'; g.fillText('공연장', w * .06 + 63, h * .1 + 66); g.fillText('대기실', w * .06 + 63, h * .1 + 98); // 문패
    q = g.createRadialGradient(w * .56, h * .42, 20, w * .56, h * .5, 300); q.addColorStop(0, 'rgba(255,250,232,.72)'); q.addColorStop(.55, 'rgba(255,248,226,.28)'); q.addColorStop(1, 'rgba(255,248,226,0)'); g.fillStyle = q; g.fillRect(0, 0, w, h); g.fillStyle = 'rgba(0,0,0,.4)'; g.beginPath(); g.ellipse(w * .56, h * .925, 150, 16, 0, 0, 7); g.fill();
    g.strokeStyle = '#201d1a'; g.lineCap = 'round'; g.lineWidth = 9; g.beginPath(); for (const [a, b, c, d] of [[.56, .5, .56, .84], [.56, .8, .43, .93], [.56, .8, .69, .93], [.56, .82, .57, .95]]) { g.moveTo(w * a, h * b); g.lineTo(w * c, h * d); } g.stroke();
    g.save(); g.translate(w * .56, h * .47); g.rotate(-.2); g.scale(.211, .211); g.translate(-890, -985); bassArt(g, '#141215', 'rgba(255,252,240,.95)'); g.restore(); g.strokeStyle = '#201d1a'; g.lineWidth = 10; g.beginPath(); g.moveTo(w * .5, h * .845); g.quadraticCurveTo(w * .56, h * .885, w * .63, h * .845); g.stroke();
    g.fillStyle = 'rgba(255,252,240,.95)'; g.font = '900 56px Georgia'; g.fillText('?', w * .572, h * .75); g.fillStyle = 'rgba(20,18,16,.16)'; for (let y = 0; y < h; y += 5) for (let x = (y / 5 % 2) * 2.5; x < w; x += 5) g.fillRect(x, y, 1.7, 1.7); // 인쇄 망점
  }
  const NEWS = () => ({ date: `Day ${LAID} · 특보`, title: '슈퍼스타 고은진의 3억 베이스, 사라지다!', big: 60, sub: '명문 사립고 준준고에서 하룻밤 사이 감쪽같이 도난', cap: '▲ 공연장 대기실. 검은 부분이 베이스가 놓여 있던 자리다.', draw: shot, body: ['슈퍼스타 베이시스트 고은진 학생의 3억 원짜리 베이스가 명문 사립 준준고등학교에서 도난당했다.', '베이스는 그제 밤까지 공연장 대기실에 있었으나, 어제 새벽 받침대만 남긴 채 케이스와 함께 사라졌다.', '고은진 학생은 "…돌려주기만 하면 돼."라는 한마디를 남기고 자리를 떠났다.', '경찰은 학교 안 사람의 짓으로 보고 있다. 본지 기자는 한 학생에게서 결정적인 제보를 받았다.'], last: ['익명의 제보로 지목된 유력한 용의자 :', ST.nick] });
  const HELD = {}, held = (k, w, h, f) => HELD[k] || (HELD[k] = clay({ map: tex(canvas(w, h, f)), side: THREE.BackSide, roughness: .85, rim: .1, fade: false })); // 손에 든 신문: 카메라 앞에서도 비치지 않는다
  const page = o => (o ? imgMat : held)(o ? 'frontA' : 'B', 740, 620, (c, w, h) => { if (!o) { c.translate(w, 0); c.scale(-1, 1); } c.fillStyle = '#efe8d8'; c.fillRect(0, 0, w, h); c.drawImage(CINE.paperCanvas(NEWS()), 0, 0, w, h); });
  // 당근 기사가 뿌려진 동안에는 주황 띠만 있는 평범한 신문을 든다
  const plain = () => held('C', 370, 310, (c, w, h) => { c.translate(w, 0); c.scale(-1, 1); c.fillStyle = '#efe8d8'; c.fillRect(0, 0, w, h); c.fillStyle = '#df7122'; c.fillRect(18, 20, w - 36, 24); c.fillStyle = '#35302a'; c.fillRect(18, 54, w * .74, 16); c.fillRect(18, 77, w * .5, 10); c.fillStyle = '#e0873c'; c.fillRect(18, 100, 160, 108); c.fillStyle = 'rgba(70,66,58,.55)'; for (let i = 0; i < 24; i++) { c.fillRect(190, 102 + i * 8.2, 76, 3); c.fillRect(276, 102 + i * 8.2, 76, 3); if (i > 13) c.fillRect(18, 102 + i * 8.2, 160, 3); } });

  // ── 신문을 읽는 친구들: 걸으면서, 앉아서, 서서 ──
  const scandal = () => ST.day && DAYS.includes(ST.day.n) && !DAY.done('theft') && !gone('gwakdol'), carrot = () => ST.tale && ST.tale.press === 1, SKIP = ['eunjeun', 'joohee', 'gwakdol', 'junha', 'gayoung'];
  const news = () => !!G.zone && G.zone.id === 'campus' && !G.demo && (scandal() || carrot());
  const reads = n => news() && !CINE.on && !SHOWS.on && PEOPLE[n.id] && !PEOPLE[n.id].event && !SKIP.includes(n.id) && !n.talk && !n.mood && !n.em && !n.nap && !n.perf && !n.crowd && !n.acc && !n.over && !((n.fl || 0) & 2) && n.spd < 2 && !(n.life && n.life.k === 'chat' && n.life.s) && G.npcs.includes(n);
  function read(n, t) { const J = n.rig.J, s = n.seat, go = n.spd > .15; if (s) { FRIEND.gear.sitLegs(n, s.h, .06); J.torso.rotation.set(.02, 0, 0); } if (n.rig.X && n.rig.X.book) n.rig.X.book.root.visible = false; FRIEND.gear.only(n, 'news'); GRIP.news(n, t, scandal() ? page(0) : plain(), 1, { y: s ? .12 : .11, tilt: go ? .72 : .6 }); J.head.rotation.x = .24 + Math.sin(t * .5) * .05; J.head.rotation.y = Math.sin(t * 1.1) * .1; J.head.rotation.z = Math.sin(t * .4) * .03; }
  function seatThem(k = 4) { // 가까운 벤치에 몇 명을 미리 앉혀 둔다
    const C = LIFE.seats(G.zone).filter(c => Math.hypot(c.x - player.x, c.z - player.z) > 1.6).sort((a, b) => Math.hypot(a.x - player.x, a.z - player.z) - Math.hypot(b.x - player.x, b.z - player.z)); let i = 1; for (const n of G.npcs) { if (!k) break; if (SKIP.includes(n.id) || !LIFE.free(n)) continue; const c = C[i]; i += 2; if (!c) break; n.path = null; n.mode = 'idle'; n.life = { k: 'sit', s: 1, t: 0, end: 90 + i * 9, act: 'rest', c }; n.seat = { ...c, life: 1 }; k--; } }
  const RUMOR = { namjun: '신문은 봤어. 나는 기사보다 네 말을 먼저 듣고 싶은데.', lala: '……이거 너야? ……아니지? ……아니라고 해.', minkyung: '선배, 이거 진짜야?! 이름이 똑같은 다른 사람이지? 그렇지?', gyuwon: '1면이라니… 부럽다고 하면 안 되는 거지? 사진은 없네?', chaemin: '야, 너 신문 났어! 근데 이거 말이 안 되잖아. 넌 줄넘기도 무거워하면서.', yeeun: '기사에 증거가 하나도 없어. 제보라는 말뿐이야. 이상해.', juyeon: '푸하, 도둑님 오셨다! …미안. 장난칠 때가 아니지?', heeju: '3억이면 딸기가 몇 상자야…? 설마 네가 딸기 사려고…?', bokyung: '용의자아~♪ …노래가 안 나와. 진짜 아니지?', gayoung: '음냐… 신문 덮고 자면 따뜻해….', dongs: '……你？真的吗？', eunjeun: '…….', gwakdol: '……나, 나는 아무것도 못 봤는데. ……구구도.', junha: '학교 이름이 이렇게 신문에 나다니. 누가 한 짓이든 용서 못 한다.' }, rumor = id => RUMOR[id];

  // ── 바닥에 깔린 신문 ──
  let bed = null; function zone(z) { if (bed) { bed.g.removeFromParent(); bed = null; } if (z.id !== 'campus' || G.demo || !ST.day || ST.day.n !== LAID || !scandal()) return; const c = TALE.scatter, l = [...c(z, -8, 29, 11, 4), ...c(z, -5, 14, 17, 8), ...c(z, 9, 12, 11, 5), ...c(z, 2, -5, 9, 5), ...c(z, -20, 12, 7, 4)].filter((p, i, L) => !L.slice(0, i).some(q => Math.hypot(q[0] - p[0], q[1] - p[1]) < .7)); bed = { l, g: TALE.sheets(z, l, page(1)) }; }

  // ── 찾기: 진짜(yes) · 허탕(no) · 관련 없는 물건(junk) · 돈(coin) · 네잎클로버(luck) ──
  const yes = f => ({ real: 1, act: async () => { AU.sfx('ding'); await f(); return 1; } }), junk = (...l) => ({ act: async () => { AU.sfx('tap'); await chat(l); return 0; } }), no = (t = '샅샅이 뒤졌지만 아무것도 찾지 못했다.') => junk(['', t]), coin = (n, t) => ({ act: async () => { AU.sfx('ding'); WALLET.add(n); await chat([['', `${t} ${won(n)}을 주웠다!`], ['me', '단서는 아니지만… 기분은 좋다.']]); return 0; } }), luck = t => ({ act: async () => { AU.sfx('ding'); WORK.give('clover', 1); await chat([['', `${t} 네잎클로버를 찾았다!`], ['me', '행운이 따라 주려나 봐. 단서도 나와라, 제발.']]); return 0; } });
  const spot = (x, z, lv, text, o, make) => ({ x, z, lv, text, make, ...o }), scrap = (c, r = .3) => b => { b.add('clay', box(.17, .006, .12), [0, .02, 0], { r: [0, r, 0], c }); for (let i = 0; i < 3; i++) b.add('clay', box(.12, .002, .008), [0, .0245, -.03 + i * .026], { r: [0, r, 0], c: 0x4a4742 }); };
  const sheet = (html, btn, done) => UI.modal(html + `<button class="btn">${btn}</button>`, (m, end) => { m.querySelector('.card').classList.add('wideA'); const b = m.querySelector('button'); b.onclick = () => { AU.sfx('tap'); done && done(); end(); }; b.focus({ preventScroll: true }); });
  const lost = () => { tell('다른 곳으로 나왔어요. 그 장소로 돌아가면 이어서 찾을 수 있어요.'); return false; };
  async function seek(z, where, goal, spots, end, lines) { if (G.zone.id !== z) await goTo(z, z === 'campus' ? 'gate' : undefined, ...where); if (!await HUNT.run(goal, spots, { need: 3, save: 1, lines: lines || (z === 'campus' ? rumor : null) })) return lost(); UI.lock(1); try { await end(); } finally { UI.lock(-1); } return true; }

  const HUNTS = {
    note: () => [
      spot(-12.6, 30.6, 0, '정문 기둥 옆 뒤지기', yes(() => chat([['', '기둥과 담장 사이에 찢어진 쪽지 조각이 끼어 있다. 「…지가 봤는디요. 베이스 그거…」'], ['me', '기자가 흘리고 간 건가? 나머지 조각은 어디 있지?']])), scrap(0xfdf6dc)),
      spot(6.4, 23.2, 0, '자전거 거치대 뒤지기', no('자전거 바퀴 사이를 다 들여다봤지만 아무것도 없다. 손에 기름만 묻었다.')),
      spot(11.8, 9.8, 0, '분수 벤치 밑 뒤지기', yes(() => chat([['', '벤치 다리에 조각 하나가 붙어 있다. 「…{나} 갸가 들고 가는 거 같당께요. 참말로…」'], ['me', '내 이름이 있어! 이게 그 제보 쪽지야!']])), scrap(0xfdf6dc, 1.1)),
      spot(3, -6.4, 0, '본관 계단 옆 뒤지기', coin(700, '계단 틈에서 동전 몇 개,')),
      spot(-20.5, 12.4, 0, '박물관 쪽 화단 뒤지기', yes(() => chat([['', '화단 돌 밑에 마지막 조각이 눌려 있다. 「…지 이름은 절대로 쓰지 마쇼잉.」'], ['me', '다 모았다. 맞춰 보자!']])), scrap(0xfdf6dc, 2)),
      spot(20.6, 17.4, 0, '사과나무 밑 뒤지기', luck('풀숲을 헤치다가')),
      spot(-4.6, 14, 0, '신문 더미 뒤지기', junk(['', '신문 밑에서 신문이 나왔다. 그 밑에서도 신문이 나왔다. 전부 내 이름이 적혀 있다.'], ['me', '……그만 보자.'])),
    ],
    hall: () => [
      spot(-4.6, -2.7, 0, '무대 왼쪽 뒤지기', junk(['', '김민경의 사인이 적힌 땀수건이 떨어져 있다. 「최고의 하루! ♥」'], ['me', '사건이랑은 상관없겠지. 근데 좀 갖고 싶다.'])),
      spot(4.8, -2.6, 0, '무대 오른쪽 뒤지기', yes(() => chat([['', '바닥 틈에 회색 깃털 세 개가 끼어 있다.'], ['me', '깃털? 공연장에 웬 깃털이지?']])), b => { for (const [x, z, r] of [[0, 0, .4], [.2, .15, 2], [-.18, .12, 4]]) { b.add('clay', sph(10), [x, .03, z], { s: [.035, .006, .16], r: [0, r, 0], c: 0x9aa0ac }); b.add('clay', cyl(.004, .004, .3, 5), [x, .035, z], { r: [HP, 0, -r], c: 0xf4efe6 }); } }),
      spot(0, 3.4, 0, '객석 가운데 뒤지기', no('의자를 하나하나 접었다 폈다. 아무것도 찾지 못했다.')),
      spot(9.2, 5, 0, '오른쪽 뒷문 뒤지기', yes(() => chat([['', '뒷문 앞에 노란 새 모이가 한 줄로 이어져 있다. 문에는 「3번 문 — 관계자 외 출입 금지」라고 적혀 있다.'], ['me', '누가 새를 데리고 이 문으로 드나들었어.']])), b => { for (let i = 0; i < 26; i++) b.add('clay', sph(6), [i * .035 - .42, .012, Math.sin(i * 1.7) * .05], { s: [.011, .007, .009], c: i % 3 ? 0xe8b83c : 0xc98a2c }); }),
      spot(-9.2, 5.6, 0, '왼쪽 커튼 뒤 뒤지기', coin(500, '커튼 자락에서')),
      spot(0, -7.4, 0, '무대 위 받침대 뒤지기', yes(() => chat([['', '빈 받침대 밑에 안경 닦는 천이 떨어져 있다. 가장자리가 부리로 쪼아 먹은 것처럼 너덜너덜하다.'], ['me', '은진이는 안경을 안 써. 범인 거야!']])), b => { b.add('clay', box(.2, .008, .2), [0, .02, 0], { r: [0, .5, 0], c: 0x7fb2d8 }); b.add('clay', box(.09, .009, .2), [.09, .024, .05], { r: [0, 1.2, .05], c: 0x6aa0c8 }); }),
      spot(5.4, 6.8, 0, '객석 뒤쪽 뒤지기', junk(['', '의자 밑에서 송아지 베개를 안은 김가영이 자고 있다.'], ['gayoung', '음냐… 범인은… 베개야…'], ['me', '……못 본 걸로 하자.'])),
    ],
    library: () => [
      spot(-11.4, -5.4, 0, '왼쪽 책장 뒤지기', junk(['', '「박예은 추천 도서: 감명 깊은 이야기 — 수능 한국지리」'], ['me', '이건 이야기책이 아니라 문제집인데…?'])),
      spot(3.8, -5.4, 0, '가운데 책장 뒤지기', yes(async () => { AU.sfx('paper'); await CINE.letter(['중고 베이스 시세 알아보기.', '3억짜리는 얼마에 팔리나? 반값이면 1억 5천… 게임 돈 갚고도 1억 4천 9백 남음.', '직거래는 무서움. 택배는 비쌈. 비둘기 택배는 될까? (안 됨. 무거움.)'], '— 이름 없음'); await chat([['me', '베이스를 팔아서 게임 돈을 갚으려고 했어!']]); }), scrap(0xfdf3c0)),
      spot(10.4, 2, 0, '오른쪽 열람석 뒤지기', no('서랍도 열어 보고 의자도 뒤집어 봤다. 아무것도 찾지 못했다.')),
      spot(-5.2, 4.4, 0, '열람실 책상 밑 뒤지기', coin(1000, '책상 밑에 납작 엎드린 보람이 있다.')),
      spot(-9.4, -4.8, 1, '2층 왼쪽 서고 뒤지기', yes(() => chat([['', '『비둘기와 함께 사는 법』의 대출 카드. 똑같은 사람이 열네 번이나 빌려 갔는데, 이름만 까맣게 칠해져 있다.'], ['me', '비둘기… 깃털이랑 모이의 주인이야.']])), scrap(0xf2e2c4, .8)),
      spot(9, -4.6, 1, '2층 오른쪽 서고 뒤지기', luck('오래된 식물도감 사이에서')),
      spot(8.4, 3.4, 1, '2층 난간 옆 뒤지기', yes(() => chat([['', '구겨진 계산 종이가 떨어져 있다. 「980,000원… 980,000원… 이번 달까지…」 숫자 옆에 울고 있는 비둘기 그림이 있다.'], ['me', '갚아야 할 돈이 98만 원. 이게 이유였구나.']])), scrap(0xffffff, 2)),
    ],
    shed: () => [
      spot(-3.4, -1.9, 0, '공 선반 뒤지기', junk(['', '바람 빠진 축구공에 「훈남준 1학년」이라고 적혀 있다.'], ['joohee', '워메, 선배도 귀여운 시절이 있었구마잉.'])),
      spot(3.6, -1.8, 0, '상자 더미 뒤지기', yes(async () => { AU.sfx('paper'); await sheet('<div class="award" style="font-family:monospace"><h2 style="font-size:26px;letter-spacing:.2em">영 수 증</h2><p>불꽃용사 키우기 · 전설 상자 100개<br>결제 시각: <b>Day 39 새벽 2시 13분</b><br>결제 장소: 준준고 7번 창고<br>남은 갚을 돈: <b>980,000원</b><br>닉네임: 비둘기집사</p><small>※ 이번 달 안에 갚지 않으면 게임을 할 수 없습니다.</small></div>', '단서로 챙기기'); await chat([['me', '베이스가 사라진 바로 그 새벽이야. 범인은 두 시 십삼 분에 여기 있었어!']]); }), b => { b.add('clay', box(.16, .006, .34), [0, .02, 0], { r: [0, -.3, 0], c: 0xfdfaf0 }); }),
      spot(3.4, 1.6, 0, '라켓 통 뒤지기', junk(['', '라켓 사이에서 도시락 통이 나왔다. 뚜껑을 여는 순간, 모두 세 걸음 물러났다.'], ['chaemin', '이건… 다른 의미로 경찰을 불러야 해.'])),
      spot(-3.9, 1.5, 0, '빈 구석 뒤지기', yes(() => chat([['', '구석에 쌓인 먼지 위에, 길고 굽은 자국이 찍혀 있다. 아래는 둥글고 위는 좁다.'], ['me', '베이스 케이스 모양이야. 여기 숨겨 뒀다가 옮긴 거야!']])), b => { for (let i = 0; i < 9; i++) b.add('clay', box(.012, .004, .1), [-.13 + (i % 2) * .26, .012, i * .06 - .24], { c: 0x6e6252 }); }),
      spot(0, -2.5, 0, '사물함 옆 뒤지기', no('사물함 틈까지 손을 넣어 봤다. 거미줄만 잔뜩 묻고 아무것도 찾지 못했다.')),
      spot(1.3, .2, 0, '허들 밑 뒤지기', coin(600, '허들 다리 밑에서')),
      spot(-1.2, 2.5, 0, '문 옆 발판 뒤지기', yes(() => chat([['', '빈 간식 봉지가 있다. 「비둘기 전용 옥수수 과자」. 봉지에 펜으로 「구구 거. 먹지 마.」라고 적혀 있다.'], ['chaemin', '구구…? 어디서 들어 본 이름인데.']])), b => { b.add('gloss', rbox(.16, .03, .22, .012), [0, .03, 0], { r: [.1, .6, 0], c: 0xf2b632 }); b.add('gloss', rbox(.1, .032, .07, .01), [.01, .032, .01], { r: [.1, .6, 0], c: 0xfff3d0 }); }),
    ],
    dorm: () => [
      spot(-13, -3.6, 0, '게시판 뒤지기', junk(['', '「분실물: 왼쪽 양말 14짝. 오른쪽은 됐음. — 105호」'], ['me', '사건이 하나 더 있었네…'])),
      spot(-9.4, -3.2, 0, '충전 중인 휴대폰 보기', yes(async () => { await sheet('<div class="award" style="font-family:inherit;text-align:left"><h2 style="font-size:24px;letter-spacing:0">🎸 베이스 팝니다 (거의 새것)</h2><p>판매자: <b>비둘기집사</b><br>원래 3억. 급해서 <b>98만 원</b>에 드려요.<br>크리스탈이 잔뜩 박혀 있음. 어디서 났는지 묻지 마세요.<br>만날 곳: 오늘 수업 끝나고 학교 정문. 비둘기 데리고 있음.</p><small>댓글 1 — 사기꾼 아니에요? / 답글 — 구구</small></div>', '화면을 사진으로 남긴다', () => CINE.flash()); await chat([['me', '크리스탈이 잔뜩 박힌 베이스는 세상에 은진이 것 하나뿐이야. 만나는 곳은, 오늘 정문!']]); }), b => { b.add('clay', rbox(.09, .014, .18, .006), [0, .02, 0], { r: [0, .5, 0], c: 0x26282d }); b.add('glow', box(.075, .003, .15), [0, .029, 0], { r: [0, .5, 0], c: 0x9ad0ff }); }),
      spot(4.4, 1.4, 0, '1층 복도 뒤지기', no('복도 끝까지 기어 봤다. 먼지 한 톨 없다. 청소를 정말 잘하는 학교다.')),
      spot(10.6, -2.4, 1, '2층 복도 끝 뒤지기', yes(() => chat([['', '바닥에 빨간 벨벳 조각이 떨어져 있다. 악기 케이스 안쪽에서 뜯겨 나온 천이다.'], ['me', '밤마다 케이스를 열어 본 거야. 여기를 지나갔어.']])), b => { b.add('velvet' in b.mats ? 'velvet' : 'clay', rbox(.13, .012, .09, .004), [0, .02, 0], { r: [0, .7, .06], c: 0xa3172a }); }),
      spot(1.6, 2, 1, '2층 세탁 바구니 뒤지기', junk(['', '만화책 세 권과 말라붙은 딸기 하나. 장희주의 이름이 적혀 있다.'], ['me', '딸기에 이름을 써 놓다니.'])),
      spot(8.6, -2.2, 2, '3층 304호 문 앞 뒤지기', yes(() => chat([['', '문틈 앞에서 크리스탈 한 알이 반짝인다. 문패에는 「304호 박곽돌 · 구구」.'], ['me', '……은진이 베이스의 크리스탈이야. 곽돌아, 너였어?']])), b => { b.add('gloss', new THREE.OctahedronGeometry(.035), [0, .035, 0], { r: [.3, .4, .2], c: 0xeaf4ff }); b.add('glow', new THREE.OctahedronGeometry(.016), [0, .036, 0], { c: 0xffffff }); }),
      spot(-10.4, 1.6, 2, '3층 왼쪽 복도 뒤지기', luck('창틀에 끼워 둔 책갈피에서')),
    ],
  };

  // ── 자리에 가만히 있는 공주희: 표시 없이, 두리번거리기만 한다. 말을 걸면 이야기가 이어진다 ──
  async function pin(id, put) { const z = G.zone, n = await npcAgent(id); if (G.zone !== z) return null; LIFE.clear(n); n.home = z.id; n.seat = n.nap = n.path = n.em = null; n.mode = 'idle'; n.wait = 1e6; n.scripted = true; put(n, z); FRIEND.add(n, z);
    return Object.assign(() => { n.over = null; n.scripted = false; n.wait = 1; if (n.seat) { const o = n.seat.out; n.seat = null; if (o) { n.x = o[0]; n.z = o[1]; } } }, { n }); }
  async function waitJoo(goal, put) { const off = await pin('joohee', put); if (!off) return lost(); const n = off.n;
    n.over = (a, dt) => { if (a.talk) return; const t = a.rig.t, k = Math.sin(t * .9) + Math.sin(t * .37) * .8, y = clamp(k * 1.6, -1, 1); a.rig.J.head.rotation.y = y * .85; a.rig.J.head.rotation.x = -.02 + Math.abs(Math.sin(t * .53)) * .08; a.rig.J.torso.rotation.y = y * .14; };
    try { return await HUNT.run(goal, [], { who: 'joohee', lines: rumor }) || lost(); } finally { off(); } }

  // ── Day 40 ──
  async function day1() {
    if (T().theft < 5 && G.zone.id !== 'campus') await goTo('campus', 'gate', '학교 마당', '바닥이 온통 하얗다'); if (!bed && G.zone.id === 'campus') zone(G.zone);
    if (T().theft === 0) { seatThem(); await UI.say('', '아침부터 학교가 이상하다. 바닥에 신문지가 셀 수도 없이 떨어져 있고, 아이들이 신문과 나를 번갈아 보며 수군거린다.'); await UI.say(ST.nick, '이게 다 뭐야…? 하나 읽어 볼까.');
      if (!await HUNT.run('바닥에 떨어진 신문 아무거나 읽기', [{ near: bed.l, bare: 1, text: '신문 읽기', act: async () => { await CINE.paper(NEWS()); return 1; } }], { lines: rumor })) return lost(); at(1); }
    if (T().theft === 1) { const z = G.zone, x = player.x, y = player.z, [ax, ay] = FRIEND.freeSpot(z, 0, x - 4.5, y + 2.5, .4), [bx, by] = FRIEND.freeSpot(z, 0, x + 5, y - .5, .4), [cx, cy] = FRIEND.freeSpot(z, 0, x - .8, y + 2.2, .4);
      await CINE.scene({ zone: 'campus', title: '용의자', sub: '맨 마지막 줄에, 내 이름이 있었다', night: 0, music: '이야기_긴장', me: [x, y, player.yaw], cast: { joohee: [ax, ay, 'me'] } }, async C => {
        C.mood('me', 'shock'); C.face('me'); AU.sfx('hit'); await C.say('me', '용의자… {나}? 나?! 내가 왜!!', 'shock'); await C.think('손이 떨린다. 진짜 신문이다. 도대체 누가 이런 제보를 한 거지?', 'fear'); AU.sfx('step'); C.two('me', 'joohee'); await C.walk('joohee', cx, cy, { v: 1.5 }); C.look('joohee', 'me'); C.mood('joohee', 'smirk'); C.face('joohee'); await wait(500); AU.sfx('giggle'); await C.say('joohee', '풉..', 'smirk', { shot: 'keep' }); C.look('me', 'joohee'); await C.walk('joohee', bx, by, { v: 1.6 }); await C.think('……방금, 웃었어? 싸운 뒤로 눈도 안 마주치던 주희가?', 'think'); });
      at(2); await CINE.alarm('의심스럽다. 공주희를 찾아가자.', '분수 광장 쪽으로 걸어갔다. 벤치를 살펴보자'); }
    if (T().theft === 2) {
      if (!await waitJoo('분수 광장 벤치에 앉은 공주희에게 말 걸기', (n, z) => { const c = LIFE.seats(z).filter(c => !G.npcs.some(a => a !== n && a.seat && Math.hypot(a.x - c.x, a.z - c.z) < .6)).sort((a, b) => Math.hypot(a.x - 10, a.z - 8) - Math.hypot(b.x - 10, b.z - 8))[0]; n.seat = { ...c, life: 1 }; place(n, { x: c.x, z: c.z, yaw: c.yaw }); })) return false;
      await CINE.scene({ zone: 'campus', title: '따지러 왔다', sub: '공주희가 거울을 탁 덮었다', night: 0, music: '이야기_긴장', me: [7.6, 9.8, 'joohee'], cast: { joohee: [6, 9, 'me'] } }, async C => {
        await C.say('me', '공주희! 아까 왜 웃었어?', 'angry'); await C.say('joohee', '워메, 용의자님 오셨네. 웃음도 허락받고 웃어야 쓰겄냐?', 'smirk');
        await C.pick('joohee', '뭐, 할 말 있으믄 싸게 해 봐.', [['신문사에 제보한 사람, 너지!', 0, '나가? 나가 뭐 하러? 니 이름 석 자 쓸 시간에 거울을 한 번 더 보겄다.', 'cold'], ['거짓말할 때마다 거울 만지는 거 알아?', 0, '……이, 이건 앞머리 보는 거여! 앞머리는 죄가 없어!', 'fear'], ['내가 그런 짓 할 사람으로 보여?', 0, '사람 속을 누가 안당가. 채민이 속은 니가 잘 알겄제.', 'cold']], 'smirk');
        await C.say('me', '너 맞잖아! 솔직히 말해!', 'point', { shot: 'two' }); await C.say('joohee', '증거 있냐?', 'cold'); await C.say('me', '……그건.', 'fear'); await C.say('joohee', '봐라, 없제? 증거도 없이 사람 잡는 거, 그거 신문보다 더 나쁜 거여.', 'point'); C.mood('me', 'sad'); await C.walk('joohee', -2, 2, { v: 2.4 }); await C.think('……맞는 말이라 더 분하다. 그런데 목소리가 떨리고 있었어. 증거를 찾아서 다시 오자.', 'think'); });
      at(3); await CINE.alarm('증거를 찾자!', '기자가 어제 학교 마당을 돌아다녔다. 흘린 것이 있을지도 모른다'); }
    if (T().theft === 3) { if (!await seek('campus', ['학교 마당', '기자가 지나간 자리'], '학교 마당에서 찢어진 쪽지 조각 찾기', HUNTS.note(), async () => { await CINE.letter(['기자님, 지가 봤는디요.', '베이스 그거 {나} 갸가 들고 가는 거 같당께요. 참말로 봤어라.', '신문에 대문짝만하게 내 주쇼. 근디 지 이름은 절대로 쓰지 마쇼잉.'], '— 거울 보는 사람 드림'); await chat([['me', '……「같당께요」? 「마쇼잉」? 「거울 보는 사람」?'], ['me', '학교에서 이렇게 말하는 사람은 딱 한 명이야!!']]); })) return false; at(4); await CINE.alarm('공주희를 다시 찾아가자!', '본관 앞 화단 쪽에서 두리번거리고 있다'); }
    if (T().theft === 4) {
      if (!await waitJoo('본관 앞에서 두리번거리는 공주희에게 쪽지 보여 주기', (n, z) => { const [x, y] = FRIEND.freeSpot(z, 0, -3.4, -6.6, .5); place(n, { x, z: y, yaw: .5 }); })) return false; await confess(); T().joo = 0; S('joohee').다툼 = 0; like('joohee', 15); at(5); await CINE.alarm('은진이의 베이스를 찾자!!!!', '먼저 사건이 일어난 공연장으로 가자'); }
    if (T().theft === 5) { await doubt(); at(6); }
    if (G.zone.id !== 'hall') await goTo('hall', undefined, '공연장', '사건이 일어난 곳'); const see = await pin('eunjeun', n => { const s = SHOWS.seatOf(0, 4); n.seat = { x: s[0], z: s[1], yaw: Math.PI, h: s[3], life: 1, out: [s[0], s[1] - .8] }; place(n, { x: s[0], z: s[1], yaw: Math.PI }); }); // 객석 맨 앞에서 나를 지켜본다
    try { if (!await seek('hall', ['공연장', '사건이 일어난 곳'], '공연장에서 범인의 흔적 찾기', HUNTS.hall(), async () => { await chat([['me', '깃털, 새 모이, 그리고 안경 닦는 천. 범인은 안경을 쓰고, 새를 데리고 다녀!'], ['', '객석에서 지켜보던 고은진이 깃털을 한참 바라보았다.'], ['eunjeun', '…그것도 네가 놓은 걸 수 있잖아.'], ['me', '……그래. 믿을 때까지 찾아올게.']]); }, id => id === 'eunjeun' ? '…나 신경 쓰지 말고, 계속 뒤져. …보고 있으니까.' : '')) return false; } finally { see && see(); } at(0);
  }
  const confess = () => CINE.scene({ zone: 'campus', title: '찢어진 쪽지', sub: '이번에는 증거가 있다', night: 0, music: '이야기_긴장', me: [-1.8, -5.6, 'joohee'], cast: { joohee: [-3.5, -6.2, 'me'] } }, async C => {
    await C.say('joohee', '또 왔냐? 증거도 없이 뭣 하러…', 'cold'); C.mood('me', 'point'); AU.sfx('paper'); await C.say('me', '있어. 네가 기자한테 준 쪽지.', 'point', { shot: 'two' }); AU.sfx('beat'); C.mood('joohee', 'shock'); await wait(700);
    await C.say('joohee', '그, 그게 왜 나 거여! 사투리 쓰는 사람이 나뿐이냐!', 'angry'); await C.say('me', '이 학교에서는 너뿐이야!', 'angry'); await C.say('joohee', '그라믄 누가 나 흉내 냈는갑제! 내놔 봐, 가짜여 그거!', 'fury'); C.two('me', 'joohee'); await C.walk('joohee', -2.85, -5.95, { v: 3 }); C.look('joohee', 'me'); C.look('me', 'joohee'); C.shake(.5); AU.sfx('hit');
    await C.tell('공주희가 달려들어 쪽지를 낚아채려 했다. 나는 쪽지를 머리 위로 번쩍 들었다.'); C.mood('me', 'cheer', 1); C.mood('joohee', 'fury', 1); C.two('me', 'joohee'); await wait(900); await C.say('joohee', '내놔! 내놔랑께! 그거 이리 안 줘!', 'fury', { shot: 'keep' }); await C.say('me', '싫어! 가짜라면서 왜 뺏으려고 해!', 'angry');
    await C.pick('joohee', '…! 그, 그건… 글씨가 못생겨서! 부끄러워서!', [['못생긴 글씨인 건 어떻게 알아? 난 아직 안 보여 줬는데.', 0, '…………아.', 'shock'], ['방금 네 글씨라고 인정한 거야!', 0, '아, 아니… 그게 아니고… 아!', 'fear'], ['맨 끝에 「거울 보는 사람」이라고 써 놨더라?', 0, '그, 그걸 왜 썼을까잉… 멋있어 보일라고… 아니! 나 아니여!', 'fear']], 'fear');
    await C.say('me', '그만해, 주희야. 끝까지 거짓말할 거야?', 'sad'); await C.say('joohee', '거짓말 아니랑께! 나는, 나는…', 'angry'); await C.walk('joohee', -3.4, -6.15, { v: 1 }); C.look('joohee', 'me'); await C.say('joohee', '…………', 'sad'); C.music('이야기_슬픔'); await C.say('joohee', '……그래. 나여. 나가 줬어.', 'tears'); C.shake(.4); AU.sfx('hit'); await C.say('me', '왜 그랬어! 온 학교가 나를 도둑으로 알잖아!', 'fury');
    await C.say('joohee', '니가 채민이랑만 웃고 다니는 거 보고, 약이 올라서… 딱 한 번 엿 먹으라고.', 'tears'); await C.say('joohee', '나는 쪼끄맣게 날 줄 알았제! 근디 1면이 되고, 특보가 되고, 온 바닥에 신문이 깔리고… 무서워서 말을 못 하겄더라고.', 'cry'); await C.say('joohee', '그라고 베이스는 진짜로 나가 안 가져갔어! 그건 하늘에 맹세혀!', 'fear');
    await C.pick('joohee', '……니 나 평생 미워할 거제?', [['미워. 지금은 진짜 미워. 그러니까 네 손으로 바로잡아.', 0, '……응. 신문사에 전화할게. 나 이름 걸고 거짓말이었다고 할게.', 'cry'], ['울고 싶은 건 나야! 눈물 닦고 진짜 범인이나 찾아!', 0, '흑… 응! 신문사에 전화부터 하고, 나도 찾을게!', 'tears'], ['외로웠으면 외롭다고 말을 했어야지. 신문에 말고, 나한테.', 0, '……그 말이 세상에서 제일 어렵드라. 신문사에는 나가 사실대로 말할게.', 'cry']], 'cry');
    await C.say('me', '……은진이는 신문을 믿고 있을 텐데. 가서 말해야겠어.', 'think'); });
  // 은진은 아직 나를 믿지 않는다
  const doubt = () => CINE.scene({ zone: 'hall', title: '빈 받침대', sub: '고은진이 혼자 앉아 있었다', music: '이야기_슬픔', me: [1.6, -2.4, 'eunjeun'], cast: { eunjeun: [-.4, -3, 'me'] }, after: ['hall'] }, async C => { bare(C);
    await C.say('me', '은진아! 신문 봤지? 나 정말 아니야!', 'fear'); await C.say('eunjeun', '…거기 서.', 'cold'); C.mood('me', 'shock'); await C.say('eunjeun', '…그날 마지막까지 대기실에 있던 사람, 너잖아. 간식 가져다준다고.', 'cold'); await C.say('me', '그건 맞지만… 제보는 거짓말이었어. 주희가 털어놨어!', 'speak'); await C.say('eunjeun', '…그것도 네 말이잖아. 주희는 어디 있는데.', 'cold', { shot: 'two' }); await C.say('me', '신문사에 전화하러…', 'fear');
    await C.say('eunjeun', '…할아버지가 물려주신 거야. 3억은 신문이 붙인 값이고. 나한테는, 값이 없어.', 'tears'); await C.pick('eunjeun', '…말해 봐. 내가 너를 왜 믿어야 해?', [['……지금은 증거가 없어. 그래서 찾으려고 온 거야.', 0, '…찾는 척하는 걸 수도 있지.', 'cold'], ['우리 친구잖아!', 0, '…그래서 더 무서워. 친구라서, 아무 의심도 안 했으니까.', 'tears'], ['내가 훔쳤으면 여기 다시 왔겠어?', 0, '…범인은 돌아온다던데. 책에서.', 'cold']], 'sad');
    await C.say('eunjeun', '…뒤져 보고 싶으면 뒤져. 대신, 나 여기서 다 보고 있을 거야.', 'cold'); await C.think('은진이가 저런 눈으로 나를 보는 건 처음이다. 말로는 안 돼. 증거를 찾자.', 'sad'); });

  // ── Day 41 ──
  async function day2() {
    if (T().theft === 0) { await CINE.scene({ zone: 'library', title: '수상한 손님', sub: '누군가 밤늦게까지 남아 있었다', music: '이야기_긴장', me: [-7, 2.6, 'yeeun'], cast: { yeeun: [-8.6, 3, 'me'] }, after: ['library'] }, async C => {
      await C.say('yeeun', '왔구나. 나 그 기사 안 믿어. 증거가 한 줄도 없었거든.', 'think'); await C.say('me', '예은아…! 그 말 오늘 처음 들어.', 'tears'); await C.say('yeeun', '대신 이상한 사람을 봤어. 닫을 때까지 안 나가고, 책은 비둘기 책만 보고, 계속 뭔가를 계산하더라.', 'think'); await C.say('yeeun', '1층이랑 2층을 왔다 갔다 하면서 종이를 여기저기 흘렸어. 증거가 될 것 같아서 손대지 않았어.', 'speak'); await C.say('me', '1층, 2층 다 뒤져 볼게!', 'cheer'); await C.say('yeeun', '조용히 뒤져 줘. 여기 도서관이야.', 'smile'); }); at(1); }
    if (T().theft === 1) { if (!await seek('library', ['도서관', '1층과 2층'], '도서관 1층과 2층에서 흘린 종이 찾기', HUNTS.library(), () => chat([['yeeun', '비둘기, 안경, 98만 원. 한 사람으로 모이고 있어.'], ['me', '이제 베이스를 어디 숨겼는지만 알면…!'], ['', '그때 이채민에게서 메시지가 왔다. 「창고로 와 봐! 자물쇠가 풀려 있어!」']]))) return false; at(2); }
    if (T().theft === 2) { await CINE.scene({ zone: 'shed', title: '7번 창고', sub: '자물쇠가 풀려 있었다', music: '이야기_긴장', me: [-.6, 1.2, 'chaemin'], cast: { chaemin: [.8, 1.6, 'me'], joohee: [-2, 1.8, 'me'] }, after: ['shed'] }, async C => {
      await C.say('chaemin', '체육 도구 꺼내러 왔는데 문이 열려 있더라고. 그래서 너 불렀어!', 'point'); await C.say('joohee', '……나도 왔다잉. 신문사에는 전화했어. 내일 정정 기사 낸다드라.', 'shy'); await C.say('chaemin', '주희야, 다음부터 화나면 나한테 와. 운동장 다섯 바퀴 같이 뛰어 줄게.', 'smile'); await C.say('joohee', '그건 벌 아니냐…? 여튼 뒤져 보자고! 나가 저지른 일인께, 나가 제일 열심히 뒤질 거여!', 'cheer'); }); at(3); }
    if (T().theft === 3) { if (!await seek('shed', ['7번 창고', '먼지 냄새'], '창고에서 베이스가 숨겨졌던 흔적 찾기', HUNTS.shed(), () => chat([['chaemin', '비둘기집사, 비둘기 과자… 머리에 비둘기 얹고 다니는 애, 하나 있지 않아?'], ['me', '아직은 짐작이야. 억울한 사람을 만들면 안 돼. 내가 당해 봐서 알아.'], ['joohee', '……미안하당께.'], ['', '그때, 창고 문이 끼익 열렸다.']]))) return false; at(4); }
    await CINE.scene({ zone: 'shed', title: '두 시 십삼 분', sub: '고은진이 문 앞에 서 있었다', music: '이야기_따뜻', me: [-.4, .8, 'eunjeun'], cast: { eunjeun: [-1.8, 2.1, 'me'], joohee: [1.4, 1.6, 'eunjeun'], chaemin: [2.4, .6, 'eunjeun'] }, after: ['shed'] }, async C => { bare(C);
      await C.say('eunjeun', '…예은이가 여기 있다고 해서.', 'cold'); await C.say('joohee', '은진아! 나가 그랬어! 쪽지 나가 썼어! {나}는 아무 잘못도 없당께!', 'bow'); await C.say('eunjeun', '…….', 'sad'); await C.say('me', '은진아, 이것 봐. 영수증이야. 범인은 베이스가 사라진 새벽 두 시 십삼 분에 여기 있었어.', 'point', { shot: 'two' }); C.mood('eunjeun', 'shock'); await wait(700); await C.say('eunjeun', '…두 시, 십삼 분?', 'shock');
      await C.tell('고은진이 주머니에서 작은 쪽지를 꺼냈다. 그날 밤 내가 문 앞에 두고 온 쪽지였다. 「잠 안 온다며. 딸기우유 두고 가. 02:13」'); await C.say('eunjeun', '…그 시간에, 너는 내 방 앞에 있었어.', 'tears'); await C.say('eunjeun', '…나, 바보다. 주머니에 답이 있었는데. 너를 의심했어.', 'cry');
      await C.pick('eunjeun', '…화났지?', [['조금. 근데 나였어도 의심했을 거야.', 0, '…조금만 화내 줘서, 고마워.', 'tears'], ['그 쪽지, 아직 갖고 있었네?', 0, '…처음이었거든. 누가 내 잠을 걱정해 준 거.', 'shy'], ['이제 믿어 주는 거지? 그럼 됐어!', 0, '…응. 믿어. 신문이 백 장 와도, 너 믿어.', 'smile']], 'sad');
      await C.say('eunjeun', '…같이 찾자. 내 베이스. …친구랑.', 'smile', { shot: 'two' }); await C.say('joohee', '나, 나도 껴도 되냐잉…?', 'shy'); await C.say('eunjeun', '…너는 딸기우유 열 개.', 'cold'); await C.say('joohee', '열두 개 사 올게!!', 'cheer'); }); like('eunjeun', 8); at(0); tell('고은진이 나를 믿어 줘요! 내일은 비둘기집사의 정체를 밝혀요.');
  }

  // ── Day 42 ──
  async function day3() {
    if (T().theft === 0) { await CINE.scene({ zone: 'dorm', title: '비둘기집사', sub: '기숙사 로비, 휴대폰 불빛 하나', music: '이야기_긴장', me: [-9.6, 1.6, 'gwakdol'], cast: { gwakdol: [-12.4, .4, .6] }, after: ['dorm'] }, async C => {
      C.mood('gwakdol', 'phone', 1); await C.tell('박곽돌이 로비 구석에서 휴대폰만 들여다보고 있다. 머리 위의 비둘기가 나를 빤히 본다.'); await C.say('me', '곽돌아. 하나만 물어볼게. 혹시 공연장에 간 적 있어?', 'think'); C.mood('gwakdol', 'fear'); C.look('gwakdol', 'me'); await C.say('gwakdol', '……없는데. ……공연장이 어디 있는지도 모르는데. ……3번 문으로 들어가는 것도 모르는데.', 'fear'); await C.think('3번 문? 새 모이가 떨어져 있던 그 뒷문이다. 안 가 본 사람이 어떻게 알지?', 'think'); await C.say('gwakdol', '……나 바빠. 게임… 아니, 공부.', 'cold'); await C.walk('gwakdol', -14, 2.6, { v: 2.2 }); await C.tell('회색 깃털 하나가 팔랑팔랑 떨어졌다. 공연장에서 본 것과 똑같았다.'); await C.think('휴대폰도 두고 갔어. 1층부터 3층까지, 마지막 증거를 찾자!', 'think'); }); at(1); }
    if (T().theft === 1) { if (!await seek('dorm', ['기숙사', '1층부터 3층까지'], '기숙사 1층, 2층, 3층에서 마지막 증거 찾기', HUNTS.dorm(), async () => { await chat([['me', '깃털, 종이, 영수증, 판매 글, 그리고 크리스탈. 이제 확실해.'], ['', '나는 떨리는 손으로 경찰서와 교장실에 전화를 걸었다. 약속 장소는 정문. 시간은 오늘 수업이 끝난 뒤.']]); })) return false; at(2); }
    await reveal(); at(0);
  }

  // 수갑을 채워 팔을 붙잡고 끌고 간다
  async function arrest(C) {
    const g = C.agent('gwakdol'), p = C.agent('police'), v = V3(), w = V3(); let cu = null, k = 0, hold = 0, act = 0; g.r = p.r = .05; C.mood('gwakdol', null); C.mood('police', null); if (g.props && g.props.phone) g.props.phone.visible = false;
    C.put([g.x - 2.9, g.y + 1.65, g.z + 1.0], [g.x - .2, g.y + 1, g.z - .5], { p2: [g.x - 2.5, g.y + 1.55, g.z + .7], sec: 5 }); await C.walk('police', g.x - .1, g.z - .72, { v: 1.6 }); C.look('police', 'gwakdol'); C.look('gwakdol', 'police'); await wait(500);
    g.over = (a, dt) => { if (a.props && a.props.phone) a.props.phone.visible = false; k = Math.min(1, k + dt * 2.2); GRIP.cuffPose(a, k * k * (3 - 2 * k), U.time.value); a.rig.J.head.rotation.x = .34 * k; a.rig.J.torso.rotation.x += .08 * k; if (cu) cu.tick(); };
    const near = (a, S, o, d, n, c, u) => { a.rig.J.torso.worldToLocal(v.copy(o)); PALM.reach(a.rig, S, { p: v.toArray(), d, n, c, t: .5, o: .55 }, u); };
    p.over = (a, dt) => { if (act) { act = Math.min(1.001, act + dt * 2.4); g.rig.H.R.hand.getWorldPosition(w); near(a, 'L', w, [-.35, .1, 1], [-.6, -.5, -.2], [.4, .5, .55, .6], act); g.rig.H.L.hand.getWorldPosition(w); near(a, 'R', w, [.35, .1, 1], [.6, -.5, -.2], [.4, .5, .55, .6], act); a.rig.J.head.rotation.x = .3 * act; } if (hold) { hold = Math.min(1.001, hold + dt * 2.6); g.rig.J.foreR.getWorldPosition(w); w.y += .05; near(a, 'L', w, [.55, -.1, .8], [.75, 0, -.5], [.6, .68, .74, .8], hold); } };
    await wait(700); C.put([g.x - 1.2, g.y + 1.5, g.z - .1], [g.x, g.y + .93, g.z - .32], { p2: [g.x - .92, g.y + 1.38, g.z - .16], sec: 5 }); act = .01; await wait(900); cu = GRIP.cuffs(g); AU.sfx('crack'); await wait(260); AU.sfx('ding'); C.shake(.15); await UI.say('', '찰칵. 차가운 수갑이 박곽돌의 두 손목에 채워졌다.'); await C.say('gwakdol', '……차갑다. ……진짜구나.', null, { shot: 'keep' }); act = 0; C.mood('gwakdol', null); C.mood('police', null);
    C.look('gwakdol', 0); place(p, { x: g.x + .5, z: g.z, yaw: 0, lv: g.lv }); hold = .01; C.put([g.x - .1, 1.6, g.z + 3], [g.x + .25, 1, g.z], { p2: [g.x + .35, 1.5, g.z + 2.6], sec: 5, solid: 1 }); await C.say('police', '갑시다. 자세한 이야기는 경찰서에서 듣겠습니다.', null, { shot: 'keep' }); C.mood('police', null); await wait(300);
    C.put([-9.9, 1.9, 32.2], [-7.9, 1, 33.9], { p2: [-9.3, 2.2, 32.6], t2: [-7.7, 1, 37.4], sec: 6, solid: 1 }); AU.sfx('step'); await Promise.all([C.walk('police', p.x, 38.2, { v: 1.15 }), C.walk('gwakdol', g.x, 38.2, { v: 1.15 })]); hold = 0; setTimeout(() => { if (cu) cu.off(); }, 60000); gwOff = () => { cu.off(); cu = null; };
  }
  let gwOff = null;
  const reveal = async () => {
    const all = ['junha', 'joohee', 'chaemin', 'gyuwon', 'yeeun', 'namjun'].filter(k => !gone(k)), at_ = [[-10.8, 27.4, 'gwakdol'], [-4, 26.6, 'gwakdol'], [-3, 28.4, 'gwakdol'], [-12.8, 28.6, 'gwakdol'], [-2.6, 25, 'gwakdol'], [-9, 25, 'gwakdol']];
    await CINE.scene({ zone: 'campus', title: '범인의 정체', sub: '수업이 끝난 뒤, 학교 정문', night: 0, music: '이야기_긴장', me: [-5.6, 28.4, 'gwakdol'], cast: { gwakdol: [-8, 33, Math.PI], eunjeun: [-6.6, 24.6, 'gwakdol'], police: [-13.6, 24, 'gwakdol'], ...Object.fromEntries(all.map((k, i) => [k, at_[i]])) }, shot: () => CINE.C.put([-7.2, 2.4, 22.6], [-7.7, 1.1, 33], { p2: [-7.4, 1.9, 26], sec: 6 }) }, async C => {
      bare(C); C.mood('gwakdol', 'phone', 1); const gd = C.agent('gwakdol'), K = bassCase(), bass = crystalBass(), stand = new THREE.Group(); stand.add(K.g, bass); bass.visible = false; stand.scale.setScalar(1.38); stand.position.set(gd.x + 1.15, gd.y + .245, gd.z + .1); stand.rotation.set(-.05, .12, .02); C.prop(stand);
      await C.tell('정문 앞. 박곽돌이 커다란 악기 케이스를 옆에 세워 두고 휴대폰을 보고 있다. 비둘기가 꾸벅꾸벅 존다.'); C.put([gd.x + .5, gd.y + 1.25, gd.z - 3.1], [gd.x + .75, gd.y + .72, gd.z], { p2: [gd.x + .9, gd.y + 1.15, gd.z - 2.6], sec: 5 }); await C.think('저 케이스. 은진이 거야.', 'angry');
      await C.say('me', '비둘기집사님. 베이스, 98만 원 맞죠?', 'point'); C.look('gwakdol', 'me'); await C.say('gwakdol', '……! 너, 너는 왜 여기…', 'shock'); await C.say('me', '공연장의 깃털. 도서관의 계산 종이. 창고의 영수증. 그리고 304호 앞의 크리스탈까지. 전부 너였어!', 'point'); await C.say('gwakdol', '……구구가 시켰어.', 'fear'); await C.tell('비둘기가 기가 막힌다는 듯 고개를 저었다.'); AU.sfx('siren'); await wait(700);
      await C.walk('police', gd.x + 1.9, gd.z - 1.1, { v: 3 }); C.look('police', 'gwakdol'); await C.say('police', '준준경찰서에서 나왔습니다. 케이스를 열어 보겠습니다.', 'cold'); C.put([gd.x + .55, gd.y + 1.2, gd.z - 2.9], [gd.x + 1.05, gd.y + .72, gd.z], { p2: [gd.x + .8, gd.y + 1.1, gd.z - 2.3], sec: 5 }); C.mood('police', null); await wait(500); for (let i = 0; i < 4; i++) { AU.sfx('tap'); await wait(170); } bass.visible = true; AU.sfx('door'); { const t0 = performance.now(); let k = 0; while (k < 1) { k = Math.min(1, (performance.now() - t0) / 1500); K.open(k * k * (3 - 2 * k)); await wait(16); } } AU.sfx('crack');
      await C.tell('금색 잠금쇠가 차례로 풀리고, 빨간 벨벳 위에서 베이스가 눈부시게 반짝였다.'); C.mood('eunjeun', 'tears'); C.face('eunjeun'); await C.say('eunjeun', '…내 거야. …내 베이스야.', 'tears', { shot: 'keep' });
      // 아무도 봐주지 않는다
      C.shake(.5); AU.sfx('hit'); await C.say('joohee', '진짜로 니였냐!! 니 땜에 {나}가 도둑 소리를 들었는디, 니는 옆에서 입 꾹 다물고 있었어?!', 'fury', { shot: 'two', to: 'gwakdol' }); await C.say('chaemin', '은진이가 며칠을 울었는지 알아? 어떻게 그걸 보고도 가만히 있어!', 'angry'); await C.say('gwakdol', '……돈이 필요했어. 게임 상자를 백 개 열었는데, 전설이 하나도 안 나와서…', 'fear'); C.shake(.4); await C.say('gyuwon', '게임?! 고작 게임 상자 때문에 남의 보물을 훔쳤다고?!', 'fury'); await C.say('yeeun', '……최악이야. 책에서도 이런 핑계는 본 적이 없어.', 'cold'); await C.say('namjun', '학생회장으로서 부끄럽다. 네가 아무 죄 없는 애한테 무슨 짓을 했는지 똑바로 봐.', 'angry');
      await C.say('gwakdol', '……미, 미안… 딱 한 번만 봐주면…', 'fear'); await C.say('junha', '한 번만? 남의 꿈을 98만 원에 팔아넘기려던 입에서 나올 말이 아니다!', 'point'); C.shake(.6); AU.sfx('hit'); await C.say('junha', '박곽돌. 너는 오늘로 준준고등학교 학생이 아니다.', 'fury', { shot: 'two', to: 'gwakdol' });
      await C.pick('gwakdol', '……{나}. ……너는, 좀 봐주면 안 돼?', [['안 돼! 내 이름이 신문에 났을 때 넌 웃고 있었잖아!', 0, '……웃은 건 구구야…', 'fear'], ['봐달라고? 은진이한테 무릎 꿇고 빌어도 모자라!', 0, '…………', 'sad'], ['절대 안 돼. 네가 한 짓, 하나도 빠짐없이 다 말해!', 0, '……다, 다 말할게. 그러니까 소리 지르지 마…', 'fear']], 'fear'); await C.say('me', '너 때문에 온 학교가 나를 도둑으로 봤어! 절대 용서 못 해!', 'fury', { shot: 'two' });
      await C.say('eunjeun', '…….', 'tears'); { const e = C.agent('eunjeun'); K.open(0); bass.visible = false; stand.position.set(e.x + .72, e.y + .245, e.z + .05); stand.rotation.set(-.05, Math.PI + .25, 0); } // 케이스는 이제 주인 곁에 있다
      await C.tell('고은진은 화도 내지 못했다. 되찾은 케이스를 곁에 꼭 붙여 두고, 소리 없이 눈물만 뚝뚝 흘렸다.');
      { const g = C.agent('gwakdol'); C.put([g.x - 3.1, g.y + 1.7, g.z + .9], [g.x - .25, g.y + 1, g.z - .5], { solid: 1 }); } await C.say('police', '박곽돌 학생. 3억 원짜리 악기를 훔친 혐의로 체포합니다. 두 손을 앞으로 내미세요.', 'speak', { shot: 'keep' }); C.music('이야기_긴장'); for (const k of all) C.mood(k, k === 'yeeun' ? 'cold' : 'angry', 1); await arrest(C);
      C.put([-6.4, 1.9, 33.4], [-6.4, 1.05, 27], { p2: [-6.4, 1.8, 32.6], sec: 5, solid: 1 }); await C.say('joohee', '다시는 우리 학교 쪽으로 오지도 마라잉!!', 'fury', { shot: 'keep' }); await C.say('gyuwon', '구구한테 부끄러운 줄 알아!', 'angry', { shot: 'keep' }); await C.tell('아무도 붙잡지 않았다. 아무도 손을 흔들지 않았다. 박곽돌은 그렇게 끌려가, 다시는 학교로 돌아오지 않았다.');
      for (const k of all) C.mood(k, null); C.music('이야기_따뜻'); await C.say('junha', '{나}. 내일 신문 1면에는 네가 범인을 잡았다고 실릴 거다. 고생 많았다.', 'smile'); C.look('eunjeun', 'me'); await C.say('eunjeun', '…{나}. 지금, 시간 돼? …들려주고 싶어.', 'tears', { shot: 'two' });
    }); if (gwOff) gwOff(); TALE.leave('gwakdol'); const crowd = STORYS.everyone(['eunjeun']).map(([k, r, i]) => [k, SHOWS.seatOf(r, i)]); await goTo('hall', undefined, '공연장', '되찾은 소리'); await SHOWS.play('eunjeun', { keep: 1, title: '되찾은 베이스', crowd, seat: SHOWS.seatOf(0, 7), start: n => { n.wet = 2; }, talk: { open: ['…찾았어. 진짜로, 찾았어.', '…(눈물을 닦으며) 이상하다. 기쁜데, 왜 눈물이 나지.', '…이 곡은, 내가 의심했는데도 끝까지 찾아 준 사람한테.'], end: ['…고마워. 네가 아니었으면, 이 소리는 다시 못 들었을 거야.', '…3억보다 비싼 거, 하나 더 생겼네. 친구.'] } }); like('eunjeun', 12); like('joohee', 5); WALLET.add(5000); tell('도난사건을 해결했어요! 감사의 뜻으로 5,000원을 받았어요.');
  };
  P.theft = k => [day1, day2, day3][k]();
  return { zone, reads, read, NEWS, page, HUNTS, reveal, get bed() { return bed; } };
})();
