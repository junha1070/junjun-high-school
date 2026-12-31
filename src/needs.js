// ───────────────────────── 당근 타임 · 보건실 · 만들기 · 송아지 사료 · 돈 빌리기 · 자전거 ─────────────────────────
/* 정한 값은 모두 여기에 있다 (시간은 초. 게임하는 동안만 줄고 대화·컷신·이동 중에는 멈춘다)
   every·limit: 당근 타임 간격과 제한시간  fee: 보건실 이용비  debtMax: 외상은 여기까지만 쌓인다
   alarm: 당근 타임이 이만큼 남으면 화면 위 가운데에 큰 알림이 뜬다
   super: 슈퍼킹왕짱당근 효과  walk: 그때 걷는 속도  calf: 송아지가 다시 배고파지는 시간  slow: 시무룩한 송아지의 최고 속도
   bike: 대여 시간  rent: 대여료  ride·rideSuper: 자전거 속도  idle: 이만큼 아무것도 누르지 않으면 자리를 비운 것으로 보고 멈춤 */
const RULE = { every: 600, limit: 300, alarm: 60, fee: 5000, debtMax: 10000, super: 1800, walk: 2, calf: 1200, slow: 1.5, bike: 600, rent: 1000, ride: 1.5, rideSuper: 3, idle: 120 };
const RECIPES = [{ make: 'superCarrot', n: 1, from: 'carrot', use: 10 }, { make: 'calfFeed', n: 20, from: 'carrot', use: 5 }];
/* 돈 빌리기: 가진 돈이 under원보다 적을 때, 친구마다 따로. give: 친밀도 구간마다 [이만큼부터, 빌려주는 돈]
   free: 이 친밀도부터는 하루에 한 번 gift원을 그냥 받을 수도 있다  few: 친밀도 40 미만인 친구는 이보다 적을 때만 부탁할 수 있다
   days: 이 날 수 안에 갚지 않으면 친밀도가 late만큼 한 번 내려간다  hush: 그냥 이야기한다고 하면 이만큼(초) 다시 묻지 않는다 */
const BORROW = { under: 30000, few: 1000, free: 90, gift: 5000, give: [[80, 30000], [60, 10000], [40, 5000], [0, 1000]], days: 3, late: -3, hush: 300 };
/* low: 40 미만일 때 변화, no: 이 아래면 거절 (성격에 따라 조금씩 다르다)
   대사: ask 부탁하는 말(주인공), free 그냥 줄 때, hi 70 이상, md 40 이상, lo 40 미만인데 빌려줄 때, nope 거절, back 갚을 때, wait 아직 못 갚을 때 */
const LEND = {
  joohee: { low: -4, no: 10, ask: ['주희야, 미안한데 돈 좀 빌려줄 수 있어?'], free: '워매, 우리 사이에 뭘 빌려 달라 그려! 그냥 갖다 써. 안 갚아도 된당께!', hi: '아따, 그런 건 진작 말했어야제! 여깄어. 갚는 건 천천히 혀.', md: '음마, 나도 볼터치 사야 쓰는디… 알았어. 꼭 갚아야 혀?', lo: '우리가 벌써 돈 빌려줄 사이여? 하이고, 이번 한 번만이여.', nope: '미안헌디, 니를 아직 잘 몰라부러. 돈은 쪼까 그려.', back: '워매, 진짜로 갚아 부렀네! 니 쫌 믿음직하다잉.', wait: '돈 생기믄 줘. 나 안 쫓아댕길 텐게.' },
  namjun: { low: -4, no: 15, ask: ['선배, 죄송한데 돈을 조금 빌려주실 수 있을까요?'], free: '너라면 괜찮아. 이건 빌려주는 게 아니라 그냥 주는 거야. 갚지 않아도 돼.', hi: '솔직하게 말해 줘서 고마워. 여기 있어. 여유 생기면 갚아 줘.', md: '어디에 쓸 건지는 묻지 않을게. 대신 갚겠다는 약속은 지켜 줘.', lo: '음… 돈 이야기는 조금 이르지 않을까? 그래도 급해 보이니까, 이번만이야.', nope: '미안해. 아직은 돈을 빌려줄 만큼 서로를 잘 모르는 것 같아.', back: '정확하게 갚았네. 약속을 지키는 사람이구나, 넌.', wait: '괜찮아. 약속만 잊지 않으면 돼.' },
  eunjeun: { low: -4, no: 20, ask: ['은진아, 혹시 돈 좀 빌려줄 수 있어?'], free: '…가져가. 너한테는 안 받을래. 대신 다음 곡, 제일 먼저 들어 줘.', hi: '응. 마침 기타 줄 살 돈이 있었어. …줄은 천천히 갈아도 돼.', md: '…조금이라면. 한 박자 늦어도 되니까, 꼭 갚아 줘.', lo: '…갑자기 음이 틀어진 느낌이야. 이번만 빌려줄게.', nope: '…미안. 그 부탁은 아직, 박자가 안 맞아.', back: '…딱 맞는 박자에 왔네. 고마워.', wait: '…쉼표라고 생각할게. 천천히 해.' },
  lala: { low: -4, no: 40, ask: ['라라야, 나 돈 좀 빌려주면 안 될까?'], free: '……됐어, 갚지 마. 네가 굶는 꼴 보기 싫어서 그래. 착각하지 말고.', hi: '하, 진짜. ……자. 떼먹으면 송아지 데려갈 거야.', md: '돈 얘기 하려고 말 건 거야? ……여기. 꼭 갚아.', lo: '……이번만이야.', nope: '싫어. 내가 왜?', back: '……진짜 갚네. 뭐, 됐어. 잘했어.', wait: '……안 잊었거든. 기다린다고 했다?' },
};
const NEED = (() => {
  const save = () => SAVE.store(ST), tell = (t, b) => NET.toast(t, b), has = k => ST.items[k] || 0, F0 = () => ({ 당근: RULE.every, 땡: 0, 송: RULE.calf, 힘: 0, 송힘: 0, 자: 0, 빚: 0, 꾼: {}, 꾼날: {}, 탕: {} }), N = () => ST.need || (ST.need = F0()), pet = () => PETS.name() || '송아지', mm = s => { s = Math.max(0, Math.ceil(s)); return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`; };
  // 저장 자료 다듬기: 예전 저장에는 이 칸이 없다
  function fix(v) { const o = F0(); if (!v || typeof v !== 'object') return o; const S = (k, m) => { if (Number.isFinite(v[k]) && v[k] >= 0) o[k] = Math.min(m, v[k]); }; S('당근', RULE.every); S('땡', RULE.limit); S('송', RULE.calf); S('힘', RULE.super); S('송힘', RULE.super); S('자', RULE.bike); S('빚', RULE.debtMax); o.빚 = Math.round(o.빚); for (const k in LEND) { const q = v.꾼 && v.꾼[k], t = v.탕 && v.탕[k]; if (Number.isInteger(q) && q > 0 && q <= 30000) { o.꾼[k] = q; const w = v.꾼날 && v.꾼날[k]; if (Number.isInteger(w)) o.꾼날[k] = w; } if (Number.isInteger(t) && t > 0) o.탕[k] = t; } return o; }
  let riding = false, busy = false, sec = 0, kept = 0, nag = 0, seen = performance.now(), sig = ''; for (const e of ['keydown', 'pointerdown', 'pointermove', 'wheel']) addEventListener(e, () => { seen = performance.now(); }, { passive: true });
  const withCalf = () => !!calf && !!ST.flags.pet && G.agents.includes(calf), sad = () => !!ST.flags.pet && N().송 <= 0 && N().송힘 <= 0, twoLegs = () => N().송힘 > 0, strong = () => N().힘 > 0;

  // ── 당근 타임 ──
  function crave() { N().땡 = RULE.limit; nag = 0; save(); AU.sfx('ding'); STORY.pop(player, '아 당근땡겨', 4200); tell(has('carrot') || has('superCarrot') ? '당근 타임이에요! 당근을 하나 먹여 주세요.' : '당근 타임이에요! 5분 안에 당근을 구해서 먹어야 해요. 자판기, 텃밭에서 구할 수 있어요.'); hud(true); }
  const snack = () => has('carrot') ? 'carrot' : has('superCarrot') ? 'superCarrot' : null; function feedMe() { const k = snack(); if (!k) return tell('당근이 없어요. 당근자판기에서 사거나 텃밭에서 길러 보세요.'); if (N().땡 > 0) WORK.eat(k); }
  function ate(k) { const n = N(); if (k === 'superCarrot') { n.힘 = RULE.super; STORY.pop(player, '힘이 솟는다!', 2600); tell('슈퍼킹왕짱당근의 힘! 30분 동안 걷는 속도가 2배예요.'); AU.sfx('ding'); } if (n.땡 > 0) { n.땡 = 0; n.당근 = RULE.every; if (k === 'carrot') STORY.pop(player, '이 맛이야!', 2400); } save(); hud(true); }
  async function faint() {
    busy = true; const n = N(); n.땡 = 0; n.당근 = RULE.every; save(); try {
      WORK.close(); NET.close(); getOff(true); AU.sfx('beat'); await UI.say(ST.nick, '당근… 당근이… 눈앞이 캄캄해진다…'); await go('main', 'nurse'); if (calf && G.agents.includes(calf)) PETS.sfx(); await UI.say('보건 선생님', '정신이 드니? 당근을 못 먹어서 쓰러졌더구나. 이제 괜찮아.');
      const free = !ST.flags.보건; ST.flags.보건 = 1; if (free) { save(); await UI.say('보건 선생님', `처음이니까 이용비는 받지 않을게. 다음부터는 ${won(RULE.fee)}이야.`); await UI.say('보건 선생님', '10분마다 당근이 당기면 5분 안에 하나 먹으렴. 텃밭에 씨앗을 심고 물을 주면 2분 만에 자란단다.'); }
      const pay = free ? 0 : Math.min(ST.money, RULE.fee), rest = free ? 0 : RULE.fee - pay; if (pay) WALLET.add(-pay); n.빚 = Math.min(RULE.debtMax, n.빚 + rest); save();
      if (!free) await UI.say('보건 선생님', !rest ? `보건실 이용비는 ${won(RULE.fee)}이야. 앞으로는 당근을 꼭 챙겨 다니렴.` : pay ? `이용비는 ${won(RULE.fee)}인데, ${won(pay)}만 받을게. 나머지는 외상으로 적어 둘 테니 돈을 벌면 갚으렴.` : `이용비 ${won(RULE.fee)}은 외상으로 적어 둘게. 돈을 벌면 갚으렴.`);
      if (!has('carrot') && !has('carrotSeed') && ST.money < ITEMS.carrot.buy) { WORK.give('carrotSeed', 2, 1); await UI.say('보건 선생님', '빈손이구나. 이 당근 씨앗 두 개를 가져가. 텃밭에 심고 물을 주면 금방 자란단다.'); }
    } finally { busy = false; save(); hud(true); }
  }
  // 번 돈에서 외상을 먼저 갚는다. 갚은 금액을 돌려준다 (WALLET.add가 부른다)
  function repay(a) { const n = N(), d = Math.min(a, n.빚); if (d <= 0) return 0; n.빚 -= d; setTimeout(() => tell(n.빚 ? `번 돈에서 보건실 외상 ${won(d)}을 갚았어요. 남은 외상 ${won(n.빚)}` : `보건실 외상 ${won(d)}을 모두 갚았어요!`), 60); hud(true); return d; }
  function payDebt() { const n = N(), d = Math.min(ST.money, n.빚); if (d > 0 && WALLET.add(-d)) { n.빚 -= d; save(); tell(n.빚 ? `외상 ${won(d)}을 갚았어요. 남은 외상 ${won(n.빚)}` : '외상을 모두 갚았어요!'); hud(true); } }

  // ── 송아지 ──
  function calfAte(k) { const n = N(), was = sad(); n.송 = RULE.calf; if (k === 'superCarrot') { n.송힘 = RULE.super; STORY.pop(calf, ST.pet.k ? PETS.cry() + '!' : '음메에에!!', 2600); tell(`${josa(pet(), '이', '가')} ${ST.pet.k ? '신이 나서 통통 뛰어다녀요!' : '갑자기 두 발로 걸어요!'} 30분 동안 사료가 필요 없어요.`); } else if (was) tell(`${josa(pet(), '이', '가')} 다시 기운을 차렸어요.`); save(); hud(true); }

  // ── 만들기 ──
  function craft(r, times = 1) { const need = r.use * times; if (has(r.from) < need) return tell(`${ITEMS[r.from].name}이 ${need - has(r.from)}개 더 필요해요.`); WORK.give(r.from, -need); WORK.give(r.make, r.n * times); AU.sfx('ding'); }

  // ── 자전거 ──
  const outside = () => G.zone && !G.zone.indoor && !G.zone.studio;
  function ride() { if (riding || !outside()) return; if (WORK.carrying) return tell('상자를 들고는 자전거를 탈 수 없어요.'); const n = N(); if (n.자 <= 0) { if (ST.money < RULE.rent || !WALLET.add(-RULE.rent)) return tell(`돈이 모자라요. 자전거를 빌리려면 ${won(RULE.rent)}이 필요해요.`); n.자 = RULE.bike; save(); tell('자전거를 10분 동안 빌렸어요. 건물에 들어갈 때는 저절로 내려요.'); } if (BOND.stroll) return tell('산책 중에는 같이 걸어요.'); riding = true; player.em = null; AU.sfx('ding'); hud(true); }
  function getOff(quiet) { if (!riding) return; riding = false; hud(true); if (!quiet) AU.sfx('tap'); }
  const stand = { x: RACK.x - 2.1, z: RACK.z + 1.65, r: 1.5, id: 'bike', dyn: () => riding ? '자전거에서 내리기' : N().자 > 0 ? `자전거 타기 · 남은 시간 ${Math.ceil(N().자 / 60)}분` : `자전거 타기 · ${won(RULE.rent)}에 10분`, act: () => riding ? getOff() : ride() };
  addEventListener('keydown', e => { if (e.code !== 'KeyR' || e.repeat || e.ctrlKey || e.altKey || e.metaKey || /INPUT|TEXTAREA/.test(document.activeElement.tagName) || UI.locked || G.busy || G.demo || !outside()) return; if (riding) getOff(); else if (N().자 > 0) ride(); });

  // ── 구역에 들어설 때 (WORK.zone이 부른다) ──
  function zone(z) { if (z.indoor || z.studio) getOff(true); if (z.need) return; z.need = 1; if (z.id === 'campus') { z.triggers.push(stand); z.labels.push({ p: [RACK.x, 2.4, RACK.z - .6], text: '자전거 놓는 곳', near: 15 }); } if (z.id === 'main') z.triggers.push({ x: 18.9, z: -1.6, r: 1, lv: 0, id: 'nurse', ok: () => N().빚 > 0 && ST.money > 0, dyn: () => `보건실 외상 갚기 · ${won(N().빚)}`, act: payDebt }); }

  // ── 돈 빌리기 (BOND.talk이 부른다). 이야기를 끝내야 하면 true ──
  async function money(n) {
    const id = n.id, W = LOVE.get(id, 'lend'), L = W ? { ...LEND[id], ask: [W.ask], free: W.give, hi: W.give, md: W.give, lo: W.give, back: W.back, wait: W.wait } : LEND[id], s = ST.npc[id], d = N(), say = (t, c) => UI.say(PEOPLE[id].name, t, c), today = ST.day ? ST.day.n : 0; if (!L || !s.말걸기) return false; const owe = d.꾼[id] || 0;
    if (owe) { if (ST.money < owe) return false; const k = await UI.say('', `${PEOPLE[id].name}에게 빌린 ${won(owe)}을 갚을까요?`, [`${won(owe)} 갚기`, '다음에 갚기']); if (k) { await say(L.wait); return false; } if (WALLET.add(-owe)) { delete d.꾼[id]; delete d.꾼날[id]; save(); STORY.hearts(n); await say(L.back); tell(`${PEOPLE[id].name}에게 ${won(owe)}을 갚았어요.`); } return true; }
    const v = s.친밀도; if (ST.money >= (v >= 40 ? BORROW.under : BORROW.few) || quiet[id] > performance.now()) return false; const gift = v >= BORROW.free && d.탕[id] !== today; if (v < 40 && d.탕[id] === today) return false; const amt = BORROW.give.find(g => v >= g[0])[1];
    const k = await UI.say('', `주머니에 ${won(ST.money)}밖에 없다.`, [...(gift ? [`${PEOPLE[id].name}에게 용돈을 부탁한다 (${won(BORROW.gift)}, 안 갚아도 됨)`] : []), `${PEOPLE[id].name}에게 돈을 빌려 달라고 한다${v >= 40 ? ` (${won(amt)}, ${BORROW.days}일 안에 갚기)` : ''}`, '그냥 이야기한다']); if (k === (gift ? 2 : 1)) { quiet[id] = performance.now() + BORROW.hush * 1000; return false; } await UI.say(ST.nick, L.ask[0]);
    if (v < 40 && v < L.no) { d.탕[id] = today; save(); await say(L.nope); return true; } const free = gift && !k, ch = v >= 40 ? 0 : L.low, /* 40부터는 빌리는 것만으로는 내려가지 않고, 늦게 갚을 때만 내려간다 */ sum = free ? BORROW.gift : amt; await say(free ? L.free : v >= 70 ? L.hi : v >= 40 ? L.md : L.lo);
    if (free) d.탕[id] = today; else { d.꾼[id] = amt; d.꾼날[id] = today; } WALLET.add(sum, true); if (ch) { STORY.like(id, ch); STORY.pop(n, `${ch}`, 1900, 'fx'); } save(); tell(free ? `${PEOPLE[id].name}에게 ${won(sum)}을 받았어요. 갚지 않아도 돼요.` : `${PEOPLE[id].name}에게 ${won(sum)}을 빌렸어요.${ch ? ` 친밀도 ${ch}.` : ''} Day ${today + BORROW.days}까지 다시 말을 걸어 갚아 주세요.`); return true;
  }
  // 날이 바뀔 때마다 갚을 날을 살핀다. 꾼날이 0이면 이미 늦어서 친밀도가 내려간 돈이다
  const quiet = {}; let dueDay = 0; function due() { const t = ST.day ? ST.day.n : 0, d = N(); if (!t || t === dueDay) return; dueDay = t; for (const id in d.꾼) { if (gone(id)) { delete d.꾼[id]; delete d.꾼날[id]; continue; } if (d.꾼날[id] === undefined) d.꾼날[id] = t; /* 예전에 빌린 돈은 오늘부터 센다 */ const w = d.꾼날[id]; if (!w) continue; const left = w + BORROW.days - t, nm = PEOPLE[id].name; if (left < 0) { d.꾼날[id] = 0; STORY.like(id, BORROW.late); tell(`${nm}에게 빌린 ${won(d.꾼[id])}을 제때 갚지 못했어요. 친밀도 ${BORROW.late}`); } else if (left <= 1) tell(`${nm}에게 빌린 ${won(d.꾼[id])}을 ${left ? '내일' : '오늘'}까지 갚아야 해요.`); } save(); }

  // ── 당근 타임이 얼마 남지 않았을 때: 먹을 때까지 남아 있는 큰 알림 ──
  const howGet = () => tell('당근자판기에서 300원에 사거나, 텃밭에 씨앗을 심어 보세요. 돈이 없으면 사과를 따서 팔거나 친구에게 빌릴 수 있어요.'); let rang = false;
  function alarm(on) {
    const n = N(), box = $('hungry'), low = on && n.땡 > 0 && n.땡 <= RULE.alarm, show = low && !UI.locked && !G.busy && !busy; if (!low) rang = false; if (box.hidden === show) box.hidden = !show; if (!show) return;
    const [t, p, b] = box.children, k = snack(), P = k ? '당근을 먹지 않으면 쓰러져요!' : '당근이 없어요! 얼른 구해 주세요.', B = k ? '당근 먹기' : '당근 구하기'; t.lastChild.textContent = mm(n.땡); if (p.textContent !== P) p.textContent = P; if (b.textContent !== B) b.textContent = B;
    b.onclick = () => { if (UI.locked || G.busy) return; AU.sfx('tap'); b.blur(); snack() ? feedMe() : howGet(); }; if (!rang) { rang = true; AU.sfx('chime'); }
  }

  // ── 화면 왼쪽의 남은 시간 ──
  function hud(force) {
    const box = $('needs'), n = N(), on = !!G.zone && !G.zone.studio && !G.demo && !!ST.nick, L = []; alarm(on); if (on) {
      if (n.땡 > 0) L.push(['now', `당근 타임 ${mm(n.땡)}`, snack() ? '당근 먹기' : '당근 구하기', snack() ? feedMe : howGet]);
      if (sad()) L.push(['now', `${josa(pet(), '이', '가')} 배고파요`, has('calfFeed') ? '사료 주기' : '사료 구하기', () => has('calfFeed') ? WORK.feed('calfFeed') : tell('가방의 만들기에서 당근 5개로 사료 20개를 만들거나, 상점에서 살 수 있어요.')]);
      if (n.자 > 0) L.push(['', `자전거 ${mm(n.자)}`, outside() ? riding ? '내리기' : '타기' : '', () => riding ? getOff() : ride()]); if (n.힘 > 0) L.push(['', `슈퍼당근 힘 ${mm(n.힘)}`]); if (n.송힘 > 0) L.push(['', `두 발 ${pet()} ${mm(n.송힘)}`]); if (n.빚 > 0) L.push(['', `보건실 외상 ${won(n.빚)}`]); }
    const s = L.map(l => l[0] + l[1].replace(/\d+:\d\d/, '') + (l[2] || '')).join('|'); if (s !== sig || force) { sig = s; box.textContent = ''; for (const [c, t, b, f] of L) { const e = document.createElement('div'); e.className = 'need ' + c; const q = document.createElement('span'); q.textContent = t; e.append(q); if (b) { const w = document.createElement('button'); w.className = 'mini'; w.textContent = b; w.onclick = () => { if (UI.locked || G.busy) return; AU.sfx('tap'); f(); w.blur(); }; e.append(w); } box.append(e); } } else L.forEach((l, i) => { box.children[i].firstChild.textContent = l[1]; });
    const g = $('goal'), low = innerWidth <= 1080 && on ? $('top').getBoundingClientRect().bottom + 8 : 0; g.style.top = low ? low + 'px' : ''; const side = innerWidth <= 720 && low ? low + 'px' : ''; for (const k of ['toasts', 'pan', 'soc']) $(k).style.top = side; // 좁은 화면에서는 위쪽 단추가 몇 줄이든 그 아래에 놓는다
    const r = g.getBoundingClientRect(); box.style.top = (g.style.display === 'none' || !r.height ? parseFloat(getComputedStyle(g).top) || 16 : r.bottom + 8) + 'px';
  }
  // ── 매 순간 ──
  function tick(dt) {
    sec += dt; if (sec < .25) return; const d = sec; sec = 0; const n = N(), ok = !G.demo && !G.zone.studio && !UI.locked && !G.busy && !busy && !STORY.running && !BOND.busy && !DAY.busy && performance.now() - seen < RULE.idle * 1000; hud(); if (!ok) return; due();
    if (n.힘 > 0 && (n.힘 = Math.max(0, n.힘 - d)) === 0) tell('슈퍼킹왕짱당근의 힘이 다 됐어요.'); if (n.자 > 0 && (n.자 = Math.max(0, n.자 - d)) === 0) { getOff(true); tell('자전거를 빌린 시간이 끝났어요.'); save(); }
    if (withCalf()) { if (n.송힘 > 0) { if ((n.송힘 = Math.max(0, n.송힘 - d)) === 0) tell(`${josa(pet(), '이', '가')} ${ST.pet.k ? '이제 얌전히 걸어요.' : '다시 네 발로 걸어요.'}`); } else if (n.송 > 0 && (n.송 = Math.max(0, n.송 - d)) === 0) { PETS.sfx(); STORY.pop(calf, ST.pet.k ? '(꼬르륵…)' : '음메… (꼬르륵)', 3600); tell(`${josa(pet(), '이', '가')} 배가 고파서 시무룩해요. 당근사료를 주세요.`); } }
    if (ST.flags.namjun === 2) { if (n.땡 > 0) { n.땡 = Math.max(0, n.땡 - d); if ((nag += d) > 60) { nag = 0; STORY.pop(player, '아 당근땡겨', 3000); } if (!n.땡) return void faint(); } else if ((n.당근 = Math.max(0, n.당근 - d)) === 0) crave(); }
    if ((kept += d) > 5) { kept = 0; save(); }
  }

  // ── 움직임: 자전거 타기 · 두 발로 걷는 송아지 · 시무룩한 송아지 (걷기 동작 위에 덧씌운다) ──
  let L1 = .28, L2 = .3; const acos = v => Math.acos(clamp(v, -1, 1)); let lastBike = 0;
  function pose(a, dt) {
    const J = a.rig.J; if (!J) return; if (J.armL) return human(a, J, dt); if (J.fl) { const f = a === calf ? (twoLegs() ? 4 : 0) + (sad() ? 8 : 0) : a.fl || 0; if (!a.rig.pet) cow(a, J, dt, f); return PETS.pose(a, f); }
  }
  function human(a, J, dt) {
    const on = a === player ? riding : !!((a.fl || 0) & 2), h = a.rig; if (!on) { if (a.bike) { a.bike.g.removeFromParent(); a.bike = null; h.body.position.z = 0; J.legL.rotation.z = J.legR.rotation.z = 0; } return; } if (!a.bike) a.bike = makeBike(); const B = a.bike, k = h.cfg && h.cfg.scale || 1; if (B.g.parent !== h.root) { h.root.add(B.g); B.g.scale.setScalar(k); }
    B.ang += a.spd * dt / BIKE.R; B.w += Math.min(a.spd * 1.25, 11) * dt; B.wr.rotation.x = B.wf.rotation.x = B.ang; B.cr.rotation.x = B.w; const [cy, cz] = BIKE.crank, [hy, hz] = BIKE.hip, bob = Math.sin(B.w * 2) * .004 * Math.min(1, a.spd);
    const dm = h.dim; L1 = dm ? dm.l1 : .28; L2 = dm ? dm.l2 : .3; h.body.position.set(0, hy - (dm ? dm.hip : .66) + bob, hz); h.body.rotation.set(0, 0, 0); const lean = .22 + Math.min(.12, a.spd * .008); J.torso.rotation.set(lean, 0, 0); J.head.rotation.x = -lean * .75;
    for (const [n, s] of [['L', 1], ['R', -1]]) { const y = cy + s * Math.cos(B.w) * BIKE.arm, z = cz + s * Math.sin(B.w) * BIKE.arm; (s > 0 ? B.pl : B.pr).position.set(s * BIKE.px, y, z); const dy = y + .095 - hy, dz = z - .02 - hz, D = Math.min(Math.hypot(dy, dz), L1 + L2 - .002), th = Math.atan2(-dz, -dy) - acos((L1 * L1 + D * D - L2 * L2) / (2 * L1 * D)), sh = Math.PI - acos((L1 * L1 + L2 * L2 - D * D) / (2 * L1 * L2)); J['leg' + n].rotation.set(th, 0, s * .05); J['shin' + n].rotation.x = sh; J['foot' + n].rotation.x = -(th + sh) + .08 * Math.sin(B.w + (s > 0 ? 0 : Math.PI)); } if (!a.em) GRIP.bar(a, BIKE.grip);
  }
  function cow(a, J, dt, f) {
    const c = a.rig, up = c.up = (c.up || 0) + ((f & 4 ? 1 : 0) - (c.up || 0)) * Math.min(1, dt * 4), g = c.gl = (c.gl || 0) + ((f & 8 ? 1 : 0) - (c.gl || 0)) * Math.min(1, dt * 3);
    if (g > .01) { J.head.rotation.x += .42 * g; J.head.position.y -= .05 * g; J.earL.rotation.z -= .55 * g; J.earR.rotation.z += .55 * g; J.tail.rotation.y *= 1 - g * .8; }
    if (up < .01) { if (c.wasUp) { c.wasUp = 0; J.head.position.z = .24; J.bell.position.set(0, .45, .2); c.body.position.z = 0; for (const k of ['fl', 'fr']) J[k].rotation.z = 0; } return; } c.wasUp = 1; const T = -1.25 * up, A = c.amt, s = Math.sin(c.phase * .8), v = Math.abs(Math.cos(c.phase * .8));
    c.body.rotation.set(T, 0, s * .06 * A); c.body.position.y = .375 * up + v * .04 * A; c.body.position.z = .32 * up; J.bl.rotation.x = -T + s * .62 * A; J.br.rotation.x = -T - s * .62 * A; J.fl.rotation.x = lerp(J.fl.rotation.x, .55 - s * .7 * A, up); J.fr.rotation.x = lerp(J.fr.rotation.x, .55 + s * .7 * A, up); J.fl.rotation.z = .28 * up; J.fr.rotation.z = -.28 * up;
    J.head.position.y = lerp(J.head.position.y, .47, up); J.head.position.z = lerp(.24, .38, up); J.head.rotation.x -= T; J.bell.position.set(0, lerp(.45, .43, up), lerp(.2, .22, up)); J.bell.rotation.x -= T * .8; J.tail.rotation.x = -.3 * up;
  }
  return { fix, tick, zone, pose, repay, ate, calfAte, craft, money, ride, getOff, hud, crave, faint, get riding() { return riding; }, get busy() { return busy; }, get sad() { return sad(); }, get flags() { return (riding ? 2 : 0) + (twoLegs() ? 4 : 0) + (sad() ? 8 : 0); }, speed: () => riding ? strong() ? RULE.rideSuper : RULE.ride : strong() ? RULE.walk : 1, get strong() { return strong(); } };
})();
