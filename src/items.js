// ───────────────────────── 돈 · 물건 · 작물 · 퀘스트 · 부탁 · 시험 문제 (자료만) ─────────────────────────
// 새 물건이나 퀘스트는 이 파일에 한 줄 더하면 된다
const START_MONEY = 10000, MIN = 60000;
/* 친밀도 기준 (여기 숫자만 고치면 게임 전체에 반영)
   start: 초면  warn: 이 아래면 절교 직전 경고  low: 이 아래면 차가운 인사  rest: 성공한 뒤 단순한 대화만 하는 시간(초, 게임하는 동안만)  mult: 좋은 대답의 점수에 곱하는 값  again: 이야깃거리가 다시 나오는 데 걸리는 시간(분)
   quest: 퀘스트·부탁 하나  hard: 구하기 어려운 부탁  talkQuest: 대화하기 퀘스트  pal·love·fight: 큰 사건  make: 화해  unmake: 화해 실패  walk: 산책  fail: 부탁을 어김  part: 연인에서 친구로  snack: 동스청에게 간식
   대답마다의 변화(+1 / 0 / -1~-3, 다툼 사건 +4 / -5)는 talk.js에 적혀 있다 */
// 친밀도가 빨리 오르는 때: need 중요 사건에 필요한 친구(대화 · 부탁과 사건), slow 날짜가 지났는데도 under 이하인 친구 [이 Day부터, 대화 한 번에]
const BOOST = { need: { talk: 15, favor: 25 }, slow: { under: 50, steps: [[60, 15], [40, 12], [20, 8]] } };
function boost(id, v, k = 'talk') { if (v <= 0) return v; const p = DAY.prep(), n = ST.day ? ST.day.n : 1, more = k === 'talk' && v > 2 ? 1 : 0; if (p && p.k === id) return Math.max(v, BOOST.need[k] + more); const s = ST.npc[id] && ST.npc[id].친밀도 <= BOOST.slow.under && BOOST.slow.steps.find(q => n >= q[0]); return s ? Math.max(v, s[1]) : v; }
const LIKE = { start: 20, warn: 5, low: 15, rest: 2 * 60, mult: 2, again: 1, quest: 8, hard: 10, talkQuest: 4, pal: 6, love: 6, make: 4, show: 4, unmake: -2, walk: 3, fail: -4, part: -5, snack: 2 };
const ITEMS = { // buy: 살 때 값, sell: 팔 때 값, eat: 먹을 수 있음
  carrotSeed: { name: '당근 씨앗', icon: '🌱', buy: 100 }, berrySeed: { name: '딸기 모종', icon: '🌿', buy: 300 }, pumpkinSeed: { name: '호박씨', icon: '🥜', buy: 700 },
  // shop: 상점에서만 파는 씨앗의 값
  tomatoSeed: { name: '토마토 모종', icon: '🌿', shop: 500 }, cornSeed: { name: '옥수수 씨앗', icon: '🌱', shop: 900 }, sunSeed: { name: '해바라기씨', icon: '🥜', shop: 1500 }, melonSeed: { name: '수박씨', icon: '🥜', shop: 3000 }, rainbowSeed: { name: '무지개 당근 씨앗', icon: '🌱', shop: 5000 },
  carrot: { name: '당근', icon: '🥕', buy: 300, sell: 150, eat: 1, desc: '당근 타임에 먹어요' }, // 사는 값이 파는 값의 두 배라 되팔아도 남지 않는다
  superCarrot: { name: '슈퍼킹왕짱당근', icon: '👑', buy: 3500, eat: 1, desc: '30분 동안 걷는 속도 2배. 송아지는 두 발로 걸어요' }, calfFeed: { name: '당근사료', icon: '🍪', shop: 100, feed: 1, desc: '송아지에게 20분마다 하나씩' }, // 둘 다 되팔 수 없다
  strawberry: { name: '딸기', icon: '🍓', sell: 180, eat: 1 }, pumpkin: { name: '호박', icon: '🎃', sell: 2400 },
  tomato: { name: '토마토', icon: '🍅', sell: 330 }, corn: { name: '옥수수', icon: '🌽', sell: 600 }, sunflower: { name: '해바라기', icon: '🌻', sell: 3000 }, melon: { name: '수박', icon: '🍉', sell: 6500 }, rainbow: { name: '무지개 당근', icon: '🌈', sell: 6000 },
  apple: { name: '사과', icon: '🍎', sell: 120, eat: 1 }, acorn: { name: '도토리', icon: '🌰', sell: 80 }, clover: { name: '네잎클로버', icon: '🍀', sell: 600 },
  adSkip: { name: '광고 건너뛰기 쿠폰', icon: '🎟️', desc: '달력에서 광고 없이 날짜를 넘어가요' },
};
const CROPS = { // time: 물을 준 뒤 다 자랄 때까지, n: 거두는 개수
  carrot: { name: '당근', seed: 'carrotSeed', time: 2 * MIN, n: 2 }, strawberry: { name: '딸기', seed: 'berrySeed', time: 5 * MIN, n: 4 }, pumpkin: { name: '호박', seed: 'pumpkinSeed', time: 12 * MIN, n: 1 },
  tomato: { name: '토마토', seed: 'tomatoSeed', time: 4 * MIN, n: 3 }, corn: { name: '옥수수', seed: 'cornSeed', time: 7 * MIN, n: 3 }, sunflower: { name: '해바라기', seed: 'sunSeed', time: 10 * MIN, n: 1 }, melon: { name: '수박', seed: 'melonSeed', time: 22 * MIN, n: 1 }, rainbow: { name: '무지개 당근', seed: 'rainbowSeed', time: 40 * MIN, n: 2 }, // 이름(영어)은 11자까지: 친구 밭에 심을 때 서버가 12자까지만 받는다
};
// need: [한 일, 대상('*'는 아무거나), 횟수]  after: 먼저 끝내야 하는 퀘스트
const QUESTS = [
  { id: 'talk_namjun', t: '훈남준과 대화하기', tip: '본관 앞을 자주 지나다녀요.', need: ['talk', 'namjun', 1], pay: 500, like: ['namjun', LIKE.talkQuest] },
  { id: 'talk_joohee', t: '공주희와 대화하기', tip: '분수 광장에서 거울을 보고 있어요.', need: ['talk', 'joohee', 1], pay: 500, like: ['joohee', LIKE.talkQuest] },
  { id: 'talk_eunjeun', t: '고은진과 대화하기', tip: '공연장 근처를 산책해요.', need: ['talk', 'eunjeun', 1], pay: 500, like: ['eunjeun', LIKE.talkQuest] },
  { id: 'talk_lala', t: '김라라와 대화하기', tip: '정문과 광장 사이에 있어요. 쌀쌀맞아도 놀라지 마세요.', need: ['talk', 'lala', 1], pay: 500, like: ['lala', LIKE.talkQuest] },
  { id: 'farm1', t: '당근 6개 수확하기', tip: '체육관 옆 창고 뒤 텃밭에 씨앗을 심고 물을 주세요.', need: ['harvest', 'carrot', 6], pay: 1000, item: ['berrySeed', 2] },
  { id: 'carry1', t: '상자 2개 나르기', tip: '7번 창고 옆 상자 더미에서 시작해요.', need: ['carry', '*', 2], pay: 1500 },
  { id: 'apple1', t: '사과 6개 따기', tip: '빨간 열매가 달린 나무를 찾아보세요.', need: ['pick', 'apple', 6], pay: 800 },
  { id: 'study1', t: '도서관에서 공부하기', tip: '도서관 1층 왼쪽 열람석에서 할 수 있어요.', need: ['study', '*', 1], pay: 1000 },
  { id: 'sell1', t: '당근자판기에서 2,000원어치 팔기', tip: '정문과 광장 사이의 주황색 자판기예요.', need: ['sell', '*', 2000], pay: 1000 },
  { id: 'ask1', t: '친구의 부탁 들어주기', tip: '말을 걸면 가끔 부탁을 해요.', need: ['favor', '*', 1], pay: 1000 },
  { id: 'farm2', t: '딸기 12개 수확하기', tip: '딸기 모종은 당근자판기에서 팔아요.', need: ['harvest', 'strawberry', 12], pay: 2500, item: ['pumpkinSeed', 1], after: 'farm1' },
  { id: 'farm3', t: '커다란 호박 2개 키우기', tip: '호박은 오래 걸리지만 비싸게 팔려요.', need: ['harvest', 'pumpkin', 2], pay: 4000, after: 'farm2' },
  { id: 'study2', t: '장학금 받기', tip: '공부 점수 100점을 모으면 장학금이 나와요.', need: ['scholar', '*', 1], pay: 3000, after: 'study1' },
  { id: 'makeup1', t: '다툰 친구와 화해하기', tip: '친해지다 보면 다툴 때도 있어요. 진심을 담아 말해 보세요.', need: ['makeup', '*', 1], pay: 2000, after: 'ask1' },
  { id: 'pal1', t: '단짝 만들기', tip: '친밀도 80이 되면 특별한 이야기를 들려줘요.', need: ['pal', '*', 1], pay: 3000, after: 'ask1' },
  { id: 'best', t: '학교 친구 한 명과 친밀도 100 만들기', tip: '성격에 맞게 대답하고 부탁을 들어주면 친밀도가 올라가요.', need: ['like', '*', 100], pay: 10000, after: 'ask1' },
];
// NPC의 부탁: 물건 n개를 갖다주면 pay원과 친밀도 like를 받는다
const FAVORS = {
  joohee: [
    { item: 'strawberry', n: 4, pay: 1200, like: LIKE.quest, ask: '아따, 나 요새 딸기 우유 색 볼터치에 꽂혔는디 진짜 딸기 색을 봐야 쓰겄어. 딸기 네 개만 갖다주믄 안 되겄냐?', ok: '워매, 색깔 겁나게 이쁜 거! 니가 최고여, 진짜로!' },
    { item: 'apple', n: 5, pay: 1000, like: LIKE.quest, ask: '나 점심 굶었더니 배가 등가죽에 붙어부렀어. 사과 다섯 개만 따다 줄랑가?', ok: '아삭아삭하니 겁나 맛나부러. 고맙당께!' },
    { item: 'clover', n: 1, pay: 1500, like: LIKE.hard, ask: '벌점 지워 주는 네잎클로버 있다던디, 니 혹시 본 적 있냐? 하나만 구해다 줘야~', ok: '오메, 진짜 찾아부렀네! 이거 거울에 붙여 놀 거여.' },
  ],
  namjun: [
    { item: 'carrot', n: 6, pay: 1300, like: LIKE.quest, ask: '학생회에서 토끼장을 돌보고 있는데 먹이가 떨어졌어. 당근 여섯 개를 부탁해도 될까?', ok: '정말 고마워. 책임감 있는 사람이구나, 넌.' },
    { item: 'acorn', n: 5, pay: 900, like: LIKE.quest, ask: '과학 시간 전시에 쓸 도토리가 필요해. 다섯 개만 주워 줄 수 있어?', ok: '딱 맞게 가져왔네. 선생님께 네 덕분이라고 말씀드릴게.' },
    { item: 'pumpkin', n: 1, pay: 3200, like: LIKE.hard, ask: '가을 축제 때 정문에 놓을 큰 호박을 찾고 있어. 네가 키운 거라면 더 의미 있을 것 같은데.', ok: '와, 이걸 직접 키웠다고? 축제의 주인공은 이 호박이겠다.' },
  ],
  eunjeun: [
    { item: 'apple', n: 3, pay: 800, like: LIKE.quest, ask: '…연습하기 전에 사과를 먹으면 손이 덜 떨려. 세 개만, 부탁해도 돼?', ok: '고마워. …방금 씹는 소리, 박자가 좋았어.' },
    { item: 'acorn', n: 4, pay: 900, like: LIKE.quest, ask: '도토리로 셰이커를 만들어 보고 싶어. 네 개면 될 것 같아.', ok: '들어 봐. 사각, 사각. …이 소리 곡에 넣을게.' },
    { item: 'strawberry', n: 3, pay: 950, like: LIKE.quest, ask: '딸기 향이 나면 멜로디가 떠올라. 이상하지? 세 개만 있으면 좋겠는데.', ok: '…떠올랐다. 잊기 전에 적어야 해. 고마워.' },
  ],
  lala: [
    { item: 'carrot', n: 4, pay: 900, like: LIKE.quest, ask: '……너희 집 당근 농사짓는다며. 네 개만 줘 봐. 맛있어서가 아니라, 그냥 궁금해서.', ok: '흥. ……뭐, 나쁘진 않네.' },
    { item: 'clover', n: 1, pay: 1500, like: LIKE.hard, ask: '네잎클로버 같은 거 안 믿어. ……근데 혹시 있으면, 하나 줘도 돼.', ok: '……진짜 찾아온 거야? 바보 아냐. ……고마워.' },
    { item: 'strawberry', n: 5, pay: 1400, like: LIKE.quest, ask: '딸기. 다섯 개. 싫으면 말고.', ok: '……하나 먹을래? 많아서 주는 거야.' },
  ],
};
// 시험 문제: [문제, 정답, 오답, 오답, 오답]
const QUIZ = [
  ['물이 끓는 온도는? (1기압)', '100도', '50도', '80도', '200도'], ['식물이 빛을 받아 양분을 만드는 일은?', '광합성', '증산 작용', '발효', '소화'], ['지구에서 가장 가까운 별은?', '태양', '달', '금성', '북극성'], ['과일을 익게 하는 식물 호르몬은?', '에틸렌', '인슐린', '아드레날린', '멜라토닌'],
  ['당근에서 우리가 주로 먹는 부분은?', '뿌리', '줄기', '잎', '꽃'], ['딸기 모종을 심기에 알맞은 흙은?', '물이 잘 빠지는 흙', '늘 물에 잠긴 흙', '소금기가 많은 흙', '돌로만 된 땅'], ['호박은 어느 식물 무리에 들까?', '박과', '장미과', '콩과', '벼과'], ['씨앗이 싹트는 데 꼭 필요한 것은?', '물', '비료', '달빛', '소금'],
  ['훈민정음을 만든 왕은?', '세종', '태조', '영조', '광개토대왕'], ['우리나라의 수도는?', '서울', '부산', '인천', '대전'], ['세계에서 가장 넓은 바다는?', '태평양', '대서양', '인도양', '북극해'], ['고려 다음에 세워진 나라는?', '조선', '신라', '백제', '발해'],
  ['"낫 놓고 기역 자도 모른다"의 뜻은?', '아주 무식하다', '농사를 잘 짓는다', '글씨를 잘 쓴다', '물건을 잘 잃어버린다'], ['맞춤법이 바른 것은?', '며칠', '몇일', '몇 일', '며츨'], ['맞춤법이 바른 것은?', '설거지', '설겆이', '설것이', '설겇이'], ['"발 없는 말이 천 리 간다"에서 조심하라는 것은?', '말', '발', '길', '돈'],
  ['"library"의 뜻은?', '도서관', '체육관', '박물관', '기숙사'], ['"carrot"의 뜻은?', '당근', '감자', '호박', '양파'], ['"I ___ a student."에 들어갈 말은?', 'am', 'is', 'are', 'be'], ['"brave"의 뜻은?', '용감한', '게으른', '조용한', '느린'],
  ['삼각형 세 각의 크기를 더하면?', '180도', '90도', '270도', '360도'], ['가장 작은 소수(약수가 둘뿐인 수)는?', '2', '1', '3', '0'], ['베이스 기타의 줄은 보통 몇 개일까?', '4개', '6개', '8개', '12개'], ['온음표 하나는 4분음표 몇 개와 길이가 같을까?', '4개', '2개', '3개', '8개'],
];
function mathQ() { const k = Math.floor(Math.random() * 3), r = (a, b) => a + Math.floor(Math.random() * (b - a + 1)); let q, v; if (k === 0) { const a = r(3, 12), b = r(6, 15); q = `${a} × ${b} = ?`; v = a * b; } else if (k === 1) { const a = r(2, 9), x = r(2, 12), b = r(1, 20); q = `${a}x + ${b} = ${a * x + b}일 때, x는?`; v = x; } else { const p = r(1, 9) * 10, n = r(2, 20) * 50; q = `${n}원의 ${p}%는?`; v = n * p / 100; } const w = new Set(); while (w.size < 3) { const d = v + r(1, 5) * (Math.random() < .5 ? -1 : 1) * (k === 2 ? 5 : 1); if (d > 0 && d !== v) w.add(d); } return [q, v, ...w].map((s, i) => i && k === 2 ? s + '원' : String(s)); }

// ── 저장 자료 다듬기 ── (예전 저장이나 다른 곳에서 옮겨 온 저장도 이 함수를 거친다)
function fixSave(s) {
  const F = freshState(), I = (v, m, d = 0) => Number.isInteger(v) && v >= 0 && v <= m ? v : d, O = v => v && typeof v === 'object' && !Array.isArray(v) ? v : {}, now = Date.now(), T = v => Number.isFinite(v) && v > 0 && v <= now + MIN ? v : 0;
  if (!s.items) { s.items = F.items; s.money = F.money; } // 돈이 생기기 전의 저장
  const it = O(s.items); s.items = {}; for (const k in ITEMS) if (I(it[k], 9999)) s.items[k] = it[k]; s.money = I(s.money, 1e12, F.money);
  s.shop = SHOP.fix(s.shop); PETS.fix(s); s.tx = Array.isArray(s.tx) ? s.tx.filter(t => t && typeof t.n === 'string' && /^[0-9a-f]{16,40}$/.test(t.n) && Number.isInteger(t.a) && Math.abs(t.a) <= 1e7).slice(0, 200) : [];
  s.farm = Array.from({ length: 12 }, (_, i) => { const p = Array.isArray(s.farm) && s.farm[i]; return p && CROPS[p.c] ? { c: p.c, w: T(p.w) } : null; }); GARDEN.fix(s);
  const q = O(s.quest); s.quest = {}; for (const d of QUESTS) if (q[d.id]) s.quest[d.id] = { n: I(q[d.id].n, 1e9), got: q[d.id].got ? 1 : 0 };
  const f = O(s.favor); s.favor = {}; for (const k in FAVORS) if (f[k]) s.favor[k] = { i: I(f[k].i, 1e6), on: f[k].on ? 1 : 0, t: T(f[k].t - 10 * MIN) ? f[k].t : 0, w: f[k].w ? 1 : 0, left: f[k].left > 0 && f[k].left <= 3600 ? f[k].left : 900 };
  const np = O(s.npc), L = (v, f) => Array.isArray(v) ? v.filter(f).slice(-8) : []; { const l = Object.keys(np).find(k => F.npc[k] && !ROMANCE.includes(k) && O(np[k]).연애); if (l && s.flags) s.flags.옛연인 = l; const g = O(s.gift); s.gift = {}; for (const k in F.npc) if (Number.isInteger(g[k]) && g[k] > 0) s.gift[k] = g[k]; const h = O(s.show); s.show = {}; for (const k in F.npc) if (Number.isInteger(h[k]) && h[k] > 0) s.show[k] = h[k]; } s.npc = {}; for (const k in F.npc) { const n = O(np[k]), w = v => Number.isFinite(v) && v > 0 && v < now + 60 * MIN ? v : 0; s.npc[k] = { 친밀도: s.b < 2 && !n.말걸기 && (n.친밀도 === 50 || n.친밀도 === undefined) && !(k === 'namjun' && O(s.flags).namjun === 2) ? LIKE.start : I(n.친밀도, 100, LIKE.start), 쉼: n.쉼 > 0 && n.쉼 <= LIKE.rest ? n.쉼 : 0, 예약: I(n.예약, 20), 차례: n.차례 ? 1 : 0, 경고: n.경고 ? 1 : 0, 말걸기: I(n.말걸기, 1e6), 실패: I(n.실패, 4), 곡: I(n.곡, 99), 다툼: n.다툼 ? 1 : 0, 서운: I(n.서운, 9), 화해: I(n.화해, 1e6), 풀: w(n.풀), 말: w(n.말), 본: L(n.본, v => I(v, 99, -1) >= 0), 사건: L(n.사건, v => ['fight', 'pal', 'love', 'ticket', 'show'].includes(v)), 연애: n.연애 && ROMANCE.includes(k) ? 1 : 0, 고백: w(n.고백), 절교: I(n.절교, 1e6) }; }
  const tr = O(s.trees); s.trees = {}; for (const k in tr) if (/^\d{1,2}$/.test(k)) s.trees[k] = T(tr[k]); const p = O(s.found); s.found = { s: I(p.s, 1e9), got: Array.isArray(p.got) ? p.got.filter(v => I(v, 50, -1) >= 0).slice(0, 50) : [] }; const st = O(s.study); s.study = { p: I(st.p, 99), t: T(st.t) }; s.need = NEED.fix(s.need); s.day = DAY.fix(s.day, s); s.tale = TALE.fix(s.tale, s); return s;
}
// ── 지갑: 돈이 바뀐 기록을 쌓아 두고, 멀티플레이 서버에 한 번씩만 반영한다 ──
const won = n => Number(n || 0).toLocaleString('ko-KR') + '원';
const WALLET = {
  add(a, free) { a = Math.round(a); if (a > 0 && !free) { const d = NEED.repay(a); a -= d; if (!a && d) { SAVE.store(ST); return true; } } if (!a || ST.money + a < 0) return false; // 번 돈은 보건실 외상부터 갚는다 (빌린 돈은 free)
    ST.money += a; const l = ST.tx[ST.tx.length - 1]; if (l && !l.s && Math.abs(l.a + a) <= 1e7) l.a += a; else ST.tx.push({ n: [...crypto.getRandomValues(new Uint8Array(12))].map(x => x.toString(16).padStart(2, '0')).join(''), a }); SAVE.store(ST); WALLET.flush(); WALLET.show(a); if (a > 0) AU.sfx('coin'); return true; },
  flush() { for (const t of ST.tx) if (!t.s && NET.send({ k: 'tx', n: t.n, amt: t.a })) t.s = 1; },
  reset() { for (const t of ST.tx) t.s = 0; }, // 새로 연결하면 답을 못 받은 것부터 다시 보낸다
  ack(n) { ST.tx = ST.tx.filter(t => t.n !== n); SAVE.store(ST); },
  sync(m) { const v = Math.max(0, m + ST.tx.reduce((s, t) => s + t.a, 0)); if (v !== ST.money) { const d = v - ST.money; ST.money = v; SAVE.store(ST); WALLET.show(d); } },
  show(d) { const e = $('money'); e.textContent = won(ST.money); if (d) { e.classList.remove('up', 'dn'); void e.offsetWidth; e.classList.add(d > 0 ? 'up' : 'dn'); } },
};
