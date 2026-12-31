// ───────────────────────── 문서(md) 읽기 · 게임 상태 ─────────────────────────
// 캐릭터.md / 배경.md 는 빌드할 때 함께 담긴다. 표와 목록을 읽어 이름·설명을 게임 자료로 쓴다
function parseMD(src) {
  const root = { title: '', text: [], list: {}, table: [], img: [], sub: {} }, stack = [[0, root]]; let head = null;
  const plain = s => s.replace(/!\[[^\]]*\]\([^)]*\)/g, '').replace(/\[([^\]]*)\]\([^)]*\)/g, '$1').replace(/\*\*/g, '').trim();
  for (const line of String(src || '').split(/\r?\n/)) {
    let m; const cur = () => stack[stack.length - 1][1]; if (!/^\|/.test(line)) head = null;
    if (m = line.match(/^(#+)\s+(.*)/)) { const lv = m[1].length, n = { title: plain(m[2]), text: [], list: {}, table: [], img: [], sub: {} }; while (stack.length > 1 && stack[stack.length - 1][0] >= lv) stack.pop(); cur().sub[n.title] = n; stack.push([lv, n]); }
    else if (/^\|[\s:|-]+\|$/.test(line)) continue;
    else if (/^\|/.test(line)) { const c = line.slice(1, line.lastIndexOf('|')).split('|').map(plain); if (!head) head = c; else cur().table.push(Object.fromEntries(head.map((h, i) => [h, c[i] || '']))); }
    else if (m = line.match(/^!\[([^\]]*)\]\(([^)]*)\)/)) cur().img.push(m[2]);
    else if (m = line.match(/^[-*]\s+\*\*(.+?)\*\*\s*:\s*(.*)/)) cur().list[m[1]] = plain(m[2]);
    else if (line.trim()) cur().text.push(plain(line));
  } return root;
}
const _doc = id => { const e = document.getElementById(id); return parseMD(e ? e.textContent : ''); };
const DOC = { char: _doc('md-char'), place: _doc('md-place') };
{ // 꾸미기 이름을 문서의 표에서 가져온다(문서의 이름을 고치고 다시 묶으면 화면에도 반영)
  const P = (DOC.char.sub['꾸미기 파츠'] || { sub: {} }).sub, take = (list, s, n = 10) => { const t = s && s.table; if (t) t.slice(0, n).forEach((r, i) => { if (r['이름']) list[i] = r['이름'].replace(/\s*\(.*\)/, '').split(' / ')[0]; }); }; take(HAIRS, P['헤어']); take(EYES, P['눈']); take(MOUTHS, P['입모양']); take(TOPS, P['상의']);
}
/* 상태 스키마
   nick   : 닉네임                look : 외형(파츠 번호)
   pet    : { name, hat, bow }    flags: 본 이벤트 표시 { intro, pet, namjun, office }
   npc    : { id: { 친밀도: 0~100 (처음 LIKE.start), 쉼: 단순한 대화만 하는 남은 초, 예약: 쉬는 동안 받아 둔 친밀도, 차례: 1이면 다음은 부탁, 경고: 절교 직전 경고를 봤는지, 말걸기: 횟수, 실패: 부탁을 어긴 횟수(4회면 절교), 다툼, 서운: 이어진 비호감 대답, 화해: 횟수, 풀: 화해를 다시 시도할 시각, 말: 다음 이야기 시각, 본: 최근 이야기, 사건: 본 사건, 연애, 고백: 다음 고백 시각, 절교: 횟수 } }
   day    : { n: 몇 번째 Day, at: 마지막으로 센 실제 날짜(한국 새벽 4시 기준), ev: { 사건: 끝낸 단계 }, daily: 오늘의 일일 퀘스트 }
   need   : { 당근: 다음 당근 타임까지(초), 땡: 당근 타임의 남은 제한시간(0이면 아님), 송: 송아지가 배고파질 때까지, 힘: 슈퍼당근 힘, 송힘: 송아지의 두 발 시간, 자: 자전거 대여 시간, 빚: 보건실 외상, 꾼: { 친구: 빌린 돈 }, 꾼날: { 친구: 빌린 Day (0이면 기한이 지남) }, 탕: { 친구: 그냥 받았거나 거절당한 Day } }
   yard   : 텃밭 { n: 칸 수, sh: 밭 모양, f: 울타리, own: 산 것, d: 넣어 둔 꾸미기, put: 놓은 꾸미기 } (src/farm.js의 GARDEN.fix)
   gift   : { 사람: 마지막으로 선물을 받은 Day }   show : { 사람: 마지막으로 공연을 본 Day }
   tale   : 이야기 진행 (src/tale.js의 TALE.fix에 설명이 있다)
   b      : 저장 자료의 판 (2 = 초면 친밀도 20부터). 없으면 업데이트 전의 저장 */
const NPC_IDS = ['joohee', 'namjun', 'eunjeun', 'lala', 'junha', 'minkyung', 'gyuwon', 'chaemin', 'yeeun', 'heeju', 'bokyung', 'gayoung', 'gwakdol', 'dongs', 'juyeon'], ROMANCE = ['namjun', 'dongs']; // 친밀도가 있는 사람 · 연애할 수 있는 사람 (나머지는 단짝까지)
const ACCT = (() => { try { const a = JSON.parse(localStorage.getItem('junjun.acct')); return a && /^\w{10,40}$/.test(a.u) && typeof a.id === 'string' && !(location.port === '5080') ? a : null; } catch (e) { return null; } })(); // 로그인한 계정 { u, id }. 계정마다 저장 칸이 따로 있다
const PSLOT = (p => p && '.p' + p[0])((new URLSearchParams(location.search).get('p') || '').match(/^[2-9]$/)) || (ACCT ? '.u-' + ACCT.u : ''), KEY = 'junjun.save.v1' + PSLOT, freshState = () => ({ v: 1, b: 2, nick: '', look: { ...DEFAULT_LOOK }, pet: { name: '', hat: 0, bow: 0 }, flags: {}, npc: Object.fromEntries(NPC_IDS.map(k => [k, { 친밀도: LIKE.start, 쉼: 0, 예약: 0, 차례: 0, 경고: 0, 말걸기: 0, 실패: 0, 곡: 0, 다툼: 0, 서운: 0, 화해: 0, 풀: 0, 말: 0, 본: [], 사건: [], 연애: 0, 고백: 0, 절교: 0 }])), money: START_MONEY, items: { carrotSeed: 6 }, tx: [], farm: [], quest: {}, favor: {}, yard: null, trees: {}, found: { s: 0, got: [] }, study: { p: 0, t: 0 }, day: null, need: null, gift: {}, show: {}, tale: null, place: null, mute: false });
const SAVE = { suffix: PSLOT, load() { try { const s = JSON.parse(localStorage.getItem(KEY)); return s && s.v === 1 ? fixSave({ ...freshState(), items: null, yard: undefined, ...s, b: s.b || 1 }) : null; } catch (e) { return null; } },
    keepOld() { try { const t = localStorage.getItem(KEY), s = JSON.parse(t); if (s && s.nick && !(s.b >= 2) && !localStorage.getItem(KEY + '.업데이트전')) localStorage.setItem(KEY + '.업데이트전', t); } catch (e) { } }, // 업데이트 전의 저장은 지우지 않고 따로 남긴다
    store(s) { try { localStorage.setItem(KEY, JSON.stringify(s)); } catch (e) { } }, clear() { try { localStorage.removeItem(KEY); } catch (e) { } } };
let ST = freshState();
const gone = id => !!(ST.tale && ST.tale.gone && ST.tale.gone[id]); // 이야기에서 학교를 떠난 사람
const OUTSIDE = ['junsoon', 'reporter', 'police', 'prof', 'director', 'mc'], pupil = id => !OUTSIDE.includes(id); // 우리 학교 사람이 아니다: 상장 · 공연 · 응원의 관객석에 앉지 않는다
const hush = t => !(ST.npc.juyeon && ST.npc.juyeon.말걸기) && /주연[이아]|장주연/.test(JSON.stringify(t) || '') /* 아직 만나지 않은 장주연 이야기 */ || gone('gwakdol') && /곽돌|gwakdol|구구|구둘|비둘기집사/.test(JSON.stringify(t) || ''); // 박곽돌이 끌려간 뒤에는 그 이름이 나오는 이야기를 모두 건너뛴다
// 이름 뒤 조사: 받침이 있으면 앞의 것
// {소}가, {나}야처럼 이름표 뒤에 붙은 조사를 받침에 맞게 바꾼다 (몽실이, 하나야, 민준아)
const JOSA = { 는: '은', 은: '은', 가: '이', 이: '이', 를: '을', 을: '을', 와: '과', 과: '과', 야: '아', 아: '아', 랑: '이랑', 이랑: '이랑', 다: '이다', 로: '으로' }, NOBAT = { 은: '는', 이: '가', 을: '를', 과: '와', 아: '야', 이랑: '랑', 이다: '다', 으로: '로', 이야: '야', 이고: '고', 이면: '면', 이요: '요' };
const named = (w, p) => { if (!p) return w; const c = w.slice(-1).charCodeAt(0), h = c >= 0xac00 && c <= 0xd7a3, b = h ? (c - 0xac00) % 28 : 0, on = JOSA[p] || p; return w + (b && !(on === '으로' && b === 8) ? on : NOBAT[on] || p); };
const fillName = t => t.replace(/\{(소|나)\}(?:(이랑|이야|이고|이면|이요|이다|은|는|이|가|을|를|과|와|아|야|랑|다|로)(?![가-힣]))?/g, (_, k, p) => named(k === '소' ? ST.pet.name || '송아지' : ST.nick, p));
const josa = (w, a, b) => { const c = (w || '').trim().slice(-1).charCodeAt(0); return w + (c >= 0xac00 && c <= 0xd7a3 ? ((c - 0xac00) % 28 ? a : b) : `${a}(${b})`); };
// senior: 주인공보다 나이가 많은 사람. 주인공이 존댓말을 쓴다
const PEOPLE = {
  joohee: { name: '공주희', info: '고2 · 18세', hi: ['워매, 니가 그 전학생이여? 볼따구가 아주 복숭아여야~', '나 오늘 볼터치 새로 샀는디, 이쁘제? 이쁘다고 혀.', '벌점? 아따, 그깟 거 쌓이면 산이제. 올라가면 그만이여.'] },
  namjun: { name: '훈남준', senior: 1, info: '고3 · 19세 · 학생회장', hi: ['학교는 좀 익숙해졌어? 모르는 게 있으면 언제든 물어봐.', '도서관은 뒤쪽 언덕 위에 있어. 계단이 조금 가파르니까 천천히 올라가.', '수업 시작 5분 전에는 교실에 있는 게 좋아. 나도 매번 지키려고 노력해.'] },
  eunjeun: { name: '고은진', info: '고2 · 18세 · 베이시스트', hi: ['…아, 안녕. 방금 머릿속에서 라인 하나 떠올랐는데. 아냐, 계속 말해.', '공연장 소리가 참 좋아. 아무도 없을 때 가면 더.', '내 연주? 음… 언젠가. 들을 준비가 된 사람한테만.'] },
  lala: { name: '김라라', info: '고2 · 18세', hi: ['뭐야, 왜 말 걸어.', '……볼일 없으면 비켜 줄래?', '송아지는 귀엽네. 너 말고, 송아지.'] },
};
