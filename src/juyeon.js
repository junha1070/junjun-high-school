// ───────────────────────── 장주연: 피아노 앙상블의 장난꾸러기 리더 · 딸기 담요 · 걷다가 갑자기 아코디언 ─────────────────────────
// 모습은 people.js(WHO.juyeon)와 hair.js(hush), 나오는 날과 장소는 friends.js(CAST_PLAN), 공연 곡은 shows.js(SHOWLIST)에 있다
Object.assign(TALK, {
  juyeon: {
    taste: '장난을 받아 주는 대답을 좋아해요. 그래도 피아노 이야기는 진지하게 들어 주세요.',
    low: ['지금은 장난칠 기분 아니야.', '손가락 푸는 중이야. 나중에.'],
    high: ['왔다! 방금 네 이름으로 한 마디 쳤는데, 들렸어?', '담요 반쪽 빌려줄까? 딸기 있는 쪽은 내 거야.', '너 놀래키려고 숨어 있었는데 네가 너무 빨리 와서 실패했어.'],
    small: [['내 담요에 딸기가 몇 개게?', '음… 스무 개?', '땡! 나도 몰라. 세다가 맨날 잠들거든.'], ['쉿. 지금 희주 색소폰 가방에 진짜 딸기를 넣어 두고 왔어.', '그거 장난이야, 선물이야?', '반반. 발견하면 선물, 밟으면 장난!'], ['은진이는 말이 없어서 좋아. 내가 장난쳐도 딱 한마디만 하거든.', '뭐라고?', '"…또 너냐." 이게 웃는 거야. 나는 알아.'], ['여든여덟 개 중에 제일 좋아하는 건반은 맨 끝에 있는 거야.', '거의 안 쓰는 거 아니야?', '그러니까! 심심할까 봐 매일 한 번씩 눌러 줘.']],
    first: { q: '짠! 놀랐지? …어, 안 놀랐네. 나는 피아노 앙상블 리더 장주연. 너 손 좀 줘 봐. 손가락이 몇 개야?', a: [['열 개! 근데 당근 뽑을 때는 열두 개처럼 써.', 1, '푸하하! 합격! 너 재미있다. 앞으로 자주 놀래켜 줄게!'], ['열 개인데… 왜?', 1, '피아노 치기에 딱 좋은 개수라서. 축하해!'], ['그런 걸 왜 물어봐?', -2, '……장난이었는데. 알았어, 진지하게 할게. 안녕.']] },
    topics: [
      { q: '앙상블은 여럿이서 피아노를 같이 치는 거야. 근데 다들 자기 소리만 크게 내. 리더로서 어떡하지?', a: [['네가 일부러 작게 쳐 봐. 그럼 다들 귀를 기울일 거야.', 1, '…오. 작은 소리로 이기는 거네. 멋있다. 내가 생각한 걸로 할게!'], ['제일 큰 사람한테 담요를 덮어 줘.', 1, '푸하하! 그거 진짜 할 거야. 담요는 많아!'], ['그냥 혼자 치면 되잖아.', -2, '……그럼 앙상블이 아니잖아.']] },
      { q: '왜 이 담요를 맨날 두르고 다니냐고들 물어. 넌 왜일 것 같아?', a: [['손이 차가우면 피아노를 못 치니까?', 1, '……와. 한 번에 맞힌 사람은 네가 두 번째야. 첫 번째는 은진이.'], ['딸기가 귀여워서!', 1, '그것도 정답! 귀여운 건 이유가 필요 없지.'], ['교복 입기 귀찮아서?', -1, '밑에 교복 입었거든? 넥타이도 했거든?']] },
      { q: '걷다가 갑자기 아코디언을 켜면 사람들이 깜짝 놀라. 그 표정이 너무 좋아. 나 이상한가?', a: [['아니, 덕분에 길이 재미있어졌어.', 1, '그치! 길에도 배경음악이 있어야지. 네 전용 곡도 하나 만들어 줄게.'], ['놀라게 하기 전에 하나, 둘, 셋은 세 줘.', 1, '좋아. 하나, 둘… 빰! 셋은 없어!'], ['조금 시끄럽던데.', -2, '……그래? 네 앞에서는 작게 켤게.']] },
      { q: '무대에서 틀린 적이 있어. 근데 내가 일부러 한 것처럼 한 번 더 틀렸더니 박수를 받았어!', a: [['두 번 틀리면 그건 작품이지.', 1, '명언이다! 악보 첫 장에 써 둘래.'], ['그 용기가 대단하다.', 1, '속으로는 엄청 떨었어. 이건 비밀이야.'], ['그래도 틀린 건 틀린 거잖아.', -2, '……너 우리 피아노 선생님이랑 똑같은 말 한다.']] },
      { q: '은진이 베이스랑 내 피아노로 듀엣을 해 보고 싶은데, 먼저 말하기가 좀 쑥스러워.', a: [['은진이 앞에서 첫 소절만 쳐 봐. 알아서 따라올 거야.', 1, '……그러네. 걔는 말보다 소리로 물어봐야 하는 애니까. 고마워.'], ['내가 대신 말해 줄까?', 0, '아냐, 그건 내가 할래. 그래도 마음은 받을게!'], ['은진이는 싫어할걸.', -3, '……왜 그렇게 생각하는데?']] },
      { q: '장난을 많이 치니까, 내가 진짜 속상할 때도 다들 장난인 줄 알아.', min: 45, a: [['나는 구별할 수 있어. 지금은 진짜지?', 1, '……응. 지금은 진짜야. 알아봐 줘서 고마워.'], ['속상한 날에는 담요를 뒤집어서 둘러. 그럼 내가 갈게.', 1, '우리만의 신호네. 딸기가 안 보이면 비상사태! 좋아.'], ['그러니까 장난을 좀 줄여.', -3, '……그 말이 제일 속상하네.']] },
    ],
    fight: { say: ['{나}. 이번엔 장난 아니야.', '내 악보 사이에 끼워 둔 메모가 없어졌어. 은진이랑 할 듀엣을 처음으로 적은 종이야. 네가 어제 내 악보를 만졌다고 들었어.'], q: '혹시 장난으로 숨긴 거야?', a: [['나는 안 숨겼어. 그렇게 소중한 거면 같이 찾자. 지금 바로.', 4, '……잠깐. 담요 주머니에 있네. 내가 넣어 놓고 잊어버렸어. 정말 미안해. 내가 바보야.'], ['너도 맨날 장난치잖아.', -2, '……그래도 소중한 건 안 건드려. 그게 내 규칙이야.'], ['종이 한 장 갖고 왜 그래.', -5, '한 장이 아니야. 처음 용기 낸 거야. ……됐어.']] },
    make: [
      { q: '……오늘은 담요 뒤집어서 둘렀어.', a: [['비상사태네. 그래서 왔어. 미안해.', 2, '……신호를 기억하고 있었구나. 알았어. 딸기 쪽으로 다시 뒤집을게.'], ['많이 춥지?', 1, '……조금. 마음이 추운 거야.'], ['그냥 빨래했나 했지.', 0, '……눈치 없어.']] },
      { q: '장난 안 받아. 지금은 진지한 사람이야.', a: [['나도 진지하게 말할게. 내가 잘못했어. 미안해.', 2, '……푸. 진지한 표정 너무 웃기다. 안 되겠어, 화해!'], ['그럼 진지하게 웃겨 줄까?', 1, '……입꼬리 조금 올라갔어. 조금만.'], ['네가 진지해 봤자지.', 0, '……문은 저쪽입니다, 손님.']] },
    ],
    gift: ['strawberry', '담요에 있는 딸기 말고 진짜 딸기네…! 반칙이야. 반 알씩 나눠 먹으면 화해하는 거다?'],
    pal: { say: ['있잖아, 이건 장난 아니야.', '피아노 의자는 원래 혼자 앉는 자리인데, 나 요즘 왼쪽을 조금 비워 두고 앉아. 네가 오면 앉으라고.', '이제 거기는 네 자리야. 단짝의 증표로 내 담요에서 제일 빨간 딸기를 줄게. …그건 못 떼니까, 이 모종으로!'], item: ['berrySeed', 6] },
    bye: ['이번엔 하나도 안 웃겨.', '의자 왼쪽은 이제 안 비워 둘래. 잘 가.'],
  },
});
Object.assign(FAVORS, {
  juyeon: [
    { item: 'strawberry', n: 4, pay: 1200, like: LIKE.quest, ask: '담요에 있는 딸기만 보고 있으니까 배고파졌어. 진짜 딸기 네 개만 구해 주라!', ok: '이거 담요에 올려놓으면 어떤 게 진짜인지 모르겠지? 헤헤, 고마워!' },
    { item: 'acorn', n: 4, pay: 800, like: LIKE.quest, ask: '피아노 줄 위에 도토리를 살짝 올리면 통통 튀는 소리가 난대. 네 개만! 선생님한테는 비밀이야.', ok: '통, 토도통! 들었어? 피아노가 간지럼 타는 소리야!' },
    { item: 'apple', n: 3, pay: 850, like: LIKE.quest, ask: '앙상블 연습하다가 다들 배고프대. 사과 세 개만 부탁해. 리더가 쏘는 척하게!', ok: '완벽해. 내가 산 걸로 할게! …농담이야. 네가 가져왔다고 제일 크게 말할 거야.' },
  ],
});
Object.assign(LEND, {
  juyeon: { low: -4, no: 18, ask: ['주연아, 미안한데 돈 좀 빌려줄 수 있어?'], free: '그냥 가져가! 대신 내 장난 세 번은 그냥 속아 주기!', hi: '여기! 담요 주머니에서 나온 거라 따뜻해. 천천히 갚아.', md: '아코디언 끈 바꾸려던 돈인데… 좋아. 꼭 갚기다?', lo: '이번엔 장난 아니고 진짜로 갚아야 해. 알았지?', nope: '하하, 재미있는 농담이다. …농담 아니었어? 미안, 그건 어려워.', back: '오! 진짜 갚았다! 놀래키는 건 내 담당인데!', wait: '알았어. 이자는 놀란 표정 한 번이야.' },
});
Object.assign(MSGS, {
  juyeon: { min: 22, at: ['garden', -3, 5], where: ['나? {곳}! 귀 기울여 봐. 피아노 아니면 아코디언 소리 날걸.', '{곳}이야. 숨어 있을 테니까 찾아봐!'], yes: '좋아! {곳}에서 봐. 뒤에서 놀래켜도 놀라기 없기!', no: '지금 앙상블 연습 중이야. 피아노 넷이 동시에 울려서 답장도 떨리면서 쓰는 중!', came: '왔다! …아, 뒤에서 놀래키려고 했는데 들켰네.', gone: '놀래키려고 계속 숨어 있다가 내가 지쳤어. 다음에 봐!', cold: '……담요 속이야. 지금은 안 나가.', own: [['아코디언은 어디서 났어?', '할아버지가 주셨어. 할아버지도 길에서 갑자기 켜는 분이었거든. 너한테만 말해 주는 거야.', '하늘에서 뚝! …은 장난이고, 다음에 만나면 말해 줄게.'], ['은진이랑 친해?', '은근히 친해. 걔가 이어폰 한쪽을 나한테 빌려준 적도 있어. 이거 엄청난 거다?', '친하지! 은진이한테 물어보면 "…뭐, 그냥." 할걸?']] },
});
QUESTS.splice(QUESTS.findIndex(q => q.id === 'talk_heeju') + 1, 0, { id: 'talk_juyeon', who: 'juyeon', t: '장주연과 대화하기', tip: '공연장에서 피아노를 쳐요. 길에서 아코디언 소리가 나면 따라가 보세요.', need: ['talk', 'juyeon', 1], pay: 500, like: ['juyeon', LIKE.talkQuest] });
SMALL.juyeon = [['hall', '객석에 아무도 없을 때 인사 연습을 해. 봐, 이렇게 꾸벅.', '박수 쳐 줄까?', '오, 연습이 실전이 됐네. 앙코르는 없습니다!'], ['hall', '이 피아노 뚜껑은 엄청 무거워. 그래서 장난도 여기서는 안 쳐.', '의외로 조심스럽네.', '피아노한테는 예의 바른 사람이야, 나.'], ['campus+day', '저기 나무 뒤에 숨었다가 나오면 몇 명이나 놀랄까?', '하지 마…!', '벌써 세 명 놀랐어. 주희는 두 번!'], ['campus+night', '밤에는 아코디언을 아주 작게 켜. 풍선 바람 빠지는 소리만큼.', '그것도 듣기 좋겠다.', '다음에 들려줄게. 귀 바짝 대고 들어야 해.'], ['garden', '온실에 있는 딸기랑 내 담요 딸기 중에 누가 더 빨개?', '음, 담요?', '역시 보는 눈이 있어! 얘는 겨울에도 안 시들어.'], ['garden', '분수 소리에 맞춰서 아코디언을 켜면 분수가 노래하는 것 같아.', '분수랑 듀엣이네.', '응. 분수는 박자를 안 놓쳐. 앙상블에 넣고 싶어.'], ['fest', '줄다리기할 때 옆에서 아코디언으로 응원하면 힘이 날까?', '빠른 곡이면!', '좋아. 이기면 내 덕분, 지면 바람 탓!'], ['fest', '푸드트럭 줄에서 아코디언을 켰더니 꼬치를 하나 더 주셨어!', '그거 장사 되겠는데?', '그치? 매니저 할래? 월급은 꼬치야.'], ['night', '밤에 피아노를 치면 소리가 창문까지 갔다가 돌아와.', '메아리처럼?', '응. 그래서 혼자 쳐도 둘이 치는 것 같아.']];
RUMOR.juyeon = w => [`${w} 일 들었어. 내가 아코디언으로 긴장되는 음악 깔아 줄까?`, '그건 더 무서워질 것 같은데.', '그럼 응원하는 음악으로! 빰빠라밤~'];
// 친구들이 하는 주연이 이야기 (주연이를 만난 다음에만 나온다: state.js의 hush)
{ const A = {
  eunjeun: [['campus', '…주연이가 또 내 뒤에서 아코디언을 켰어.', '놀랐겠다.', '…응. 근데 곡은 좋았어. 말해 주지는 마.'], ['hall', '…주연이 왼손, 베이스 라인이랑 비슷해. 듣기 편해.', '같이 연주해 봐!', '…걔가 먼저 치면. 따라갈 준비는 돼 있어.']],
  heeju: [['hall', '색소폰 가방을 열었더니 딸기가 있었어. 범인은 주연이야.', '먹었어?', '당연하지. 증거는 맛있게 없앴어.']],
  bokyung: [['hall', '주연이가 반주해 주면 노래하다가 웃음이 나. 중간에 자꾸 장난을 넣거든!', '그래도 맞춰지네?', '응! 끝나면 꼭 같이 끝나. 신기한 애야.']],
  joohee: [['campus', '주연이 고것이 나무 뒤에서 튀어나와 갖고 간 떨어질 뻔했당께.', '많이 놀랐어?', '볼터치가 반대쪽으로 갔어야. 근디 웃기긴 하드라.']],
  lala: [['campus', '……주연이가 담요 덮어 주고 갔어. 춥다고 한 적도 없는데.', '따뜻했겠네.', '……딸기 무늬라 창피했어. ……따뜻하긴 했고.']],
  chaemin: [['campus+day', '주연이가 아코디언 켜면 뛰는 속도가 딱 맞아! 전용 응원 음악이야!', '같이 뛰자고 해 봐.', '해 봤지! 아코디언 메고 두 바퀴 뛰더라. 대단해!']],
  yeeun: [['library', '주연이가 도서관에서는 발끝으로 걸어. 장난도 안 치고.', '의외네.', '대신 책 사이에 딸기 책갈피를 숨겨 놔. 귀여우니까 그냥 둬.']],
  gyuwon: [['garden', '주연이 담요에 내가 오리 한 마리 그려 넣고 싶어. 딸기 먹는 오리!', '허락해 줬어?', '"작게!"래. 작은 오리는 이미 연습 중이야!']],
  minkyung: [['hall', '주연 선배 피아노에 맞춰서 즉흥으로 춤춰 봤어. 갑자기 빨라져서 죽는 줄 알았어!', '일부러 그런 거네.', '백 퍼센트! 근데 재미있어서 한 번 더 했어.']],
  gayoung: [['museum', '주연이가… 자는 나한테 자장가 쳐 줬어…. 마지막에 쾅 했어….', '깼겠네!', '아니…. 천둥 치는 꿈 꿨어….']],
}; for (const k in A) if (SMALL[k]) SMALL[k].push(...A[k]); }
DAILY.push(
  { id: 'mute', t: '노래를 멈춘 건반', about: '공연장 피아노의 건반 하나가 소리를 안 내요.', by: 'juyeon', pay: 1800, steps: [
    { do: '장주연에게 무슨 일인지 듣기', at: 'juyeon', say: [['juyeon', '{나}, 큰일이야. 피아노가 나한테 장난을 쳐.'], ['me', '피아노가 장난을?'], ['juyeon', '파 건반 하나가 눌러도 톡, 하고 말아. 어제까지는 멀쩡했거든.'], ['juyeon', '은진이는 귀가 좋으니까 뭔가 들었을지도 몰라. 어젯밤에 공연장에 있었대.']] },
    { do: '고은진에게 어젯밤 소리 묻기', at: 'eunjeun', say: [['me', '은진아, 어제 공연장에서 이상한 소리 못 들었어?'], ['eunjeun', '…들었어. 또르르. 그다음에 톡.'], ['me', '또르르 톡?'], ['eunjeun', '…작고 동그란 게 굴러서, 피아노 안에 떨어지는 소리. 뚜껑이 열려 있었거든.']] },
    { do: '공연장 무대에서 피아노 살펴보기', spot: [['hall', -3.7, -4.9]], label: '피아노 안 들여다보기', icon: '🌰', say: [['', '줄과 줄 사이에 도토리 한 알이 얌전히 끼어 있다. 하필 파 자리다.'], ['me', '찾았다. 네가 노래를 막고 있었구나.'], ['', '도토리를 꺼내자, 줄이 가볍게 부웅 하고 울렸다.']] },
    { do: '장주연에게 도토리 보여 주기', at: 'juyeon', say: [['juyeon', '도토리?! …잠깐. 이거 내가 통통 튀는 소리 실험하다가 하나 잃어버린 건데.'], ['me', '범인이 너였네.']], ask: ['으악, 내 장난에 내가 당했어! 이 도토리를 어떻게 하지?', ['피아노 위에 올려 두자. 명예 단원으로.', 2, '좋아! 이름은 파토리! 파를 막은 도토리니까!'], ['땅에 심어 주자.', 1, '나중에 나무가 되면 그 나무로 피아노를 만들자. 백 년만 기다려!']] }],
    talk: { heeju: ['파가 없는 피아노라니. 도레미… 솔? 계단이 빠진 것 같아!', '조심히 걸어야겠네.', '맞아. 귀가 자꾸 넘어져.'], bokyung: ['오늘 반주에서 파가 안 나와서 내가 목소리로 채웠어. 파~♪', '완벽한 응급 처치다!', '의사 선생님이라고 불러 줘!'], junha: ['주연이가 피아노 밑에 들어가 있더구나.', '건반을 고치는 중이래요.', '호호, 처음엔 숨바꼭질인 줄 알았단다.'] } },
  { id: 'accordion', t: '아코디언이 걸어갔다', about: '장주연이 벤치에 두고 간 아코디언이 사라졌어요.', by: 'juyeon', pay: 1900, item: ['strawberry', 2], steps: [
    { do: '장주연에게 무슨 일인지 듣기', at: 'juyeon', say: [['juyeon', '나 지금 진짜 놀랐어. 놀래키는 사람이 놀라면 안 되는데.'], ['me', '무슨 일이야?'], ['juyeon', '아코디언을 벤치에 두고 담요를 털고 왔더니 없어졌어. 할아버지가 주신 건데….'], ['juyeon', '채민이가 그때 운동장을 돌고 있었대. 물어봐 줄래? 난 이쪽을 더 찾아볼게.']] },
    { do: '이채민에게 본 것이 있는지 묻기', at: 'chaemin', say: [['me', '채민아, 주연이 아코디언 못 봤어?'], ['chaemin', '봤어! 빨간 상자가 혼자 걸어가던데? 다리가 네 개였어!'], ['me', '…다리가 네 개?'], ['chaemin', '꼬리도 있었던 것 같아. 정원 쪽으로 갔어. 걸을 때마다 뿌우, 뿌우 했어!']] },
    { do: '정원에서 걸어 다니는 아코디언 찾기', spot: [['garden', 5.4, 5.2]], label: '뿌우 소리 나는 곳으로 가기', animal: 'dog', wear: () => JUYEON.toy(), say: [['', '강아지가 아코디언 끈을 목에 건 채 뿌우, 뿌우 소리를 내며 꼬리를 흔들고 있다.'], ['me', '연주회 중이었구나. 관객은 나밖에 없네.'], ['', '박수를 치자, 강아지가 만족한 얼굴로 끈을 놓아 주었다.']] },
    { do: '장주연에게 아코디언 돌려주기', at: 'juyeon', say: [['juyeon', '찾았다!! 흠집 하나 없어! 누가 가져간 거야?'], ['me', '강아지 연주자가.']], ask: ['강아지가?! 푸하하! 소리는 어땠어?', ['솔직히… 너보다 조금 못했어.', 2, '조금?! 하하하! 좋아, 라이벌로 인정할게!'], ['마음이 담긴 연주였어.', 1, '그럼 됐지. 할아버지도 음악은 마음이라고 하셨거든.']] }],
    talk: { gyuwon: ['우리 강아지가 요즘 음악에 관심이 많아. 어제는 실로폰을 핥았어.', '…아코디언도 좋아할까?', '당연하지! 누르면 소리 나는 장난감이잖아!'], eunjeun: ['…주연이 소리가 안 들리니까, 길이 허전해.', '곧 찾아 줄게.', '…응. 뒤에서 놀래켜도, 오늘은 봐줄게.'], gayoung: ['꿈에서… 뿌우 소리가 지나갔어….', '어느 쪽으로?', '꽃 냄새… 나는 쪽….'] } },
);

const JUYEON = (() => {
  // 숫자는 여기에: 피아노 앞에 앉아 있는 시간, 다음에 앉기까지, 아코디언을 켜는 사이(초) · 소리가 들리는 거리(m)
  const RULE = { sit: [70, 130], walk: [35, 70], acc: [25, 60], first: [6, 16], len: 30.4, rest: 6, hear: 13 }, SONGS = ['아코디언_1', '아코디언_2'], PIANO = ['공연_장주연', '공연_장주연_2'], BPM = { 아코디언_1: 160, 아코디언_2: 120, 공연_장주연: 110, 공연_장주연_2: 130 };
  const PIA = { x: -6.25, z: -4.95, back: .6, h: .54 }, SEAT = { out: [-7.3, -3.3], x: PIA.x - PIA.back, z: PIA.z, yaw: HP, h: PIA.h, piano: 1 }, OUT = [-7.2, -3.4], HOP = .62, P_ = Math.PI, S_ = Math.sin, R2 = ([a, b]) => a + Math.random() * (b - a), POP = ['짠! 거리 공연!', '하나, 둘, 빰!', '여기서 갑자기~ 연주!', '배경음악 나갑니다!'], h1 = i => { const x = S_(i * 12.9898 + 4.1) * 43758.5453; return x - Math.floor(x); };
  // ── 아코디언: 오른손 쪽 상자(건반) · 주름상자 · 왼손 쪽 상자(단추) ──
  const RED = 0xb3202f, GOLD_ = 0xe0b050;
  const right = b => { b.add('gloss', rbox(.088, .29, .15, .018), [0, 0, 0], { c: RED }); b.add('metal', rbox(.05, .23, .006, .003), [.012, 0, .0755], { c: GOLD_ }); for (let i = 0; i < 9; i++) b.add('gloss', rbox(.038, .006, .004, .002), [.012, -.092 + i * .023, .0795], { r: [0, 0, .35], c: 0x5e0f1a }); b.add('gloss', rbox(.05, .29, .07, .008), [-.062, 0, .036], { c: 0x231a1c }); // 건반: 앞을 보고 세로로 늘어선다
    for (let i = 0; i < 17; i++) { const y = .132 - i * .0165; b.add('clay', rbox(.05, .0152, .009, .002), [-.066, y, .0745], { c: 0xfdf9ee }); if ([0, 1, 3, 4, 5].includes(i % 7) && i < 16) b.add('gloss', rbox(.028, .008, .008, .002), [-.052, y - .0082, .081], { c: 0x141216 }); } for (const s of [-1, 1]) { b.add('metal', rbox(.092, .012, .154, .004), [0, s * .14, 0], { c: GOLD_ }); b.add('metal', sph(10), [.012, s * .127, .079], { s: .006, c: 0xf3d489 }); } };
  const left = b => { b.add('gloss', rbox(.07, .29, .15, .018), [0, 0, 0], { c: RED }); for (const s of [-1, 1]) b.add('metal', rbox(.074, .012, .154, .004), [0, s * .14, 0], { c: GOLD_ }); for (let i = 0; i < 10; i++) for (let j = 0; j < 4; j++) b.add('gloss', sph(8), [.037, .1 - i * .0215, .052 - j * .015], { s: [.004, .0052, .0052], c: (i + j) % 5 ? 0xfaf3e4 : 0x2a2226 }); b.add('clay', strand([[.036, .125, -.03], [.066, .07, -.03], [.07, 0, -.03], [.066, -.07, -.03], [.036, -.125, -.03]], .012, { flat: .3, taper: () => 1, seg: 24 }), [0, 0, 0], { c: 0x3a2622 }); b.add('metal', rbox(.004, .17, .006, .002), [.0365, 0, .066], { c: GOLD_ }); };
  const bellows = b => { const n = 11; for (let i = 0; i < n; i++) { const x = (i + .5) / n; b.add('clay', rbox(.5 / n, .282, .144, .006), [x - .22 / n, 0, 0], { c: i % 2 ? 0xf7dfe0 : 0xf1c9cc }); b.add('clay', rbox(.42 / n, .258, .124, .004), [x + .24 / n, 0, 0], { c: 0x8e1b29 }); b.add('metal', rbox(.3 / n, .012, .148, .003), [x - .22 / n, .138, 0], { c: GOLD_ }); b.add('metal', rbox(.3 / n, .012, .148, .003), [x - .22 / n, -.138, 0], { c: GOLD_ }); } };
  const straps = b => { for (const s of [-1, 1]) b.add('clay', strand([[s * .07, .13, .0], [s * .078, .168, -.03], [s * .086, .2, -.075], [s * .092, .212, -.125], [s * .094, .19, -.18], [s * .09, .12, -.215]], .013, { flat: .28, taper: () => 1, seg: 30 }), [0, 0, 0], { c: 0x3a2622 }); };
  function accordion(a, t, w, song) {
    const h = a.rig, z = GRIP.front(h) + .092, b = 60 / BPM[song], bar = b * (song === SONGS[0] ? 6 : 8), o = .5 - .5 * Math.cos(t / bar * TAU), op = .07 + .13 * o, y = .118 + S_(t / b * P_) * .004, r = GRIP.make(a, 'accR', right), l = GRIP.make(a, 'accL', left), m = GRIP.make(a, 'accB', bellows), s = GRIP.make(a, 'accS', straps);
    GRIP.put(r, -.112, y, z, -.06, .06, .05); GRIP.put(l, -.02 + op + .035, y - .012 * o, z - .02 * o, -.06, -.1 - .3 * o, -.06 - .22 * o); const x0 = -.07, x1 = -.02 + op + .002; GRIP.put(m, x0, y, z, -.06, .5 * (.06 - .1 - .3 * o) * .5, -.07 * o); m.scale.set(x1 - x0, 1, 1); GRIP.put(s, 0, y, z - .05);
    const q = t / b * 2, i = Math.floor(q), u = sstep(0, .5, q % 1), N = k => .02 + .085 * S_(k * .55 + S_(k * .21) * 2), ky = lerp(N(i - 1), N(i), u), F = k => .3 + .34 * Math.max(0, S_((q - k * .7) * P_)), G_ = k => .5 + .3 * Math.max(0, S_((q * .5 - k * .5) * P_));
    PALM.reach(h, 'R', { p: [-.062, ky, .083], d: [.82, .12, -.1], n: [.08, 0, -1], e: [-1, -.62, .1], c: [F(0), F(1), F(2), F(3)], t: .25, o: .82, g: .004 }, w, r); PALM.reach(h, 'L', { p: [.05, .0, .012], d: [-.06, .28, .95], n: [-1, .0, -.06], e: [1, -.72, -.1], c: [G_(0), G_(1), G_(2), G_(3)], t: .1, o: .6, g: .01 }, w, l);
    const J = h.J, k = S_(t / bar * TAU); J.torso.rotation.z += k * .05 * w; J.torso.rotation.y += k * .06 * w; J.head.rotation.z += S_(t / b * P_ * .5) * .09 * w; J.head.rotation.x += (-.05 + Math.abs(S_(t / b * P_ * .5)) * .06) * w; h.body.position.y += Math.abs(S_(t / b * P_ * .5)) * .012 * w;
  }
  // 강아지가 목에 걸고 간 것: 닫힌 채 가슴 앞에 매달려 있다
  function toy() { const g = new THREE.Group(), a = { rig: { J: { torso: g } } }, r = GRIP.make(a, 'r', right), l = GRIP.make(a, 'l', left), m = GRIP.make(a, 'm', bellows); r.position.x = -.1; l.position.x = .09; m.position.x = -.058; m.scale.x = .116; g.scale.setScalar(.72); g.position.set(0, .2, .33); g.rotation.x = -.12; return g; }
  // ── 피아노: 의자에 앉아 두 손이 진짜 건반 위를 옮겨 다닌다 ──
  const _a = new THREE.Matrix4(), _b = new THREE.Matrix4(), _c = new THREE.Matrix4();
  function keys(a) { const T = a.rig.J.torso, g = a.keys || (a.keys = new THREE.Group()); if (g.parent !== T) T.add(g); T.updateWorldMatrix(true, false); const s = a.rig.root.matrixWorld.getMaxScaleOnAxis() || 1; _a.copy(T.matrixWorld).invert().multiply(a.rig.root.matrixWorld).multiply(_b.makeScale(1 / s, 1 / s, 1 / s)).multiply(_c.makeRotationY(P_).setPosition(0, 0, PIA.back)); _a.decompose(g.position, g.quaternion, g.scale); return g; }
  function piano(a, t, w, song, on = 1) {
    const h = a.rig, J = h.J, G_ = FRIEND.gear, b = 60 / BPM[song], q = t / b * 2, i = Math.floor(q), f = q - i, u = sstep(0, .55, f), rag = song === PIANO[1], ph = S_(t * .42), big = i % 32 > 27; G_.sitLegs(a, PIA.h, .06); J.footR.rotation.x = .05 - .2 * Math.max(0, S_(t / b * P_ / (rag ? 1 : 3))) * on; J.shinR.rotation.x = 1.3; J.shinL.rotation.x = 1.5;
    J.torso.rotation.set(.1 + S_(t * .8) * .035 * on, ph * .09 * on, S_(t * .55) * .04 * on); const RX = k => .13 + .2 * (.5 + .5 * S_(k * .19 + S_(k * .07) * 2)) + (h1(k) - .5) * .05 + (k % 32 > 27 ? .02 * (k % 32 - 27) : 0), LX = k => rag ? (k % 4 < 2 ? -.4 : -.17) + (h1(k >> 2) - .5) * .06 : -.38 + .085 * (k % 6 < 3 ? k % 3 : 3 - k % 3) + (h1(Math.floor(k / 6)) - .5) * .06, rx = lerp(RX(i - 1), RX(i), u), lx = lerp(LX(i - 1), LX(i), u), hop = S_(Math.min(1, f / .55) * P_), jl = Math.abs(LX(i) - LX(i - 1)), g = keys(a), C = (k, s) => .3 + (on ? .24 * Math.max(0, S_((q * s + k * .27) * P_)) : 0);
    PALM.reach(h, 'R', { p: [on ? rx : .16, .77 + on * hop * .014, .235], d: [-.1 + rx * .3, -.3, -1], n: [0, -1, .22], e: [-.75, -.7, -.2], c: [C(0, 1), C(1, 1), C(2, 1), C(3, 1)], t: .1, o: .95 }, w, g); PALM.reach(h, 'L', { p: [on ? lx : -.16, .77 + on * hop * (.012 + jl * .16), .235], d: [.1 + lx * .3, -.3, -1], n: [0, -1, .22], e: [.75, -.7, -.2], c: [C(0, .5), C(1, .5), C(2, .5), C(3, .5)], t: .1, o: .95 }, w, g);
    J.head.rotation.set(.16 + S_(t / b * P_ * (rag ? .5 : 1 / 3)) * .05 * on - (big ? .12 : 0), clamp((rx + lx) * -.5, -.3, .3) * on + (a.talk ? h.look : 0), S_(t * .9) * .07 * on);
  }
  // ── 상태 ──
  const busy = n => n.perf || n.crowd || n.scripted && !n.going || CINE.on || SHOWS.on, meeting = () => ST.meet && ST.meet.id === 'juyeon';
  function hush_(n) { n.acc = null; n.pno = null; n.hop = null; if (n.going && n.going.piano) { n.going = null; n.scripted = false; } if (n.seat && n.seat.piano && !n.perf) n.seat = null; }
  function sit(n) { n.seat = { ...SEAT }; n.path = null; n.mode = 'idle'; n.vx = n.vz = 0; n.read = R2(RULE.sit); n.pno = { t: -1.5, k: n.nth = ((n.nth ?? 1) + 1) % 2 }; }
  function arrive(n, z) { hush_(n); n.next = R2(RULE.first); n.read = R2(RULE.walk) * .6; if (z.id === 'hall' && !meeting() && Math.random() < .85) { place(n, { x: SEAT.x, z: SEAT.z, yaw: SEAT.yaw, lv: 0 }); sit(n); } }
  // 객석 앞에서 무대 위 의자로 폴짝 뛰어오르고, 다 치면 폴짝 뛰어내린다
  function hop(n, to, then) { const g = (x, z) => G.zone.ground(0, x, z); n.path = null; n.vx = n.vz = 0; n.going = { piano: 1 }; n.scripted = true; n.hop = { t: 0, a: [n.x, n.z, g(n.x, n.z)], b: [...to, g(...to)], yaw: Math.atan2(to[0] - n.x, to[1] - n.z), then }; n.yaw = n.hop.yaw; }
  const up = n => { n.seat = null; n.pno = null; hop(n, FRIEND.freeSpot(G.zone, 0, ...OUT, .3), () => { idle(n); n.read = R2(RULE.walk); n.next = R2(RULE.first); }); };
  function tick(n, dt) {
    if (n.hop && !n.going) n.hop = null; // 약속 장소로 불려 간다
    if (n.hop) { const p = n.hop, u = Math.min(1, (p.t += dt) / HOP); n.x = lerp(p.a[0], p.b[0], u); n.z = lerp(p.a[1], p.b[1], u); n.vx = n.vz = 0; n.yaw = p.yaw; if (u >= 1) { n.hop = null; n.going = null; n.scripted = false; p.then(); } return; }
    if (busy(n)) { n.acc = null; return; } const hall = G.zone.id === 'hall';
    if (n.seat && n.seat.piano) { if (n.talk) return; const p = n.pno; p.t += dt; n.read -= dt; if (p.t > RULE.len + RULE.rest) { if (n.read < 0 || meeting()) return up(n); p.t = 0; p.k = n.nth = 1 - p.k; } return; }
    if (n.going && n.going.piano) { if ((n.read -= dt) < 0) { n.going = null; n.scripted = false; idle(n); n.read = 8; } return; }
    if (n.acc) { n.acc.t += dt; if (n.talk || n.seat || n.em || n.acc.t > RULE.len) { n.acc = null; n.next = R2(RULE.acc); } return; } if (n.talk || n.life || n.seat || n.nap || n.em) return;
    if (hall && !meeting() && (n.read -= dt) < 0) { const o = FRIEND.freeSpot(G.zone, 0, ...OUT, .3); if (Math.hypot(player.x - SEAT.x, player.z - SEAT.z) < .8 || !setPath(n, ...o)) { n.read = 10; return; } n.going = { piano: 1 }; n.scripted = true; n.read = 30; n.arrive = () => { n.arrive = null; hop(n, [SEAT.x, SEAT.z], () => { place(n, { x: SEAT.x, z: SEAT.z, yaw: SEAT.yaw, lv: 0 }); sit(n); }); }; return; }
    if ((n.next -= dt) < 0 && !hall) start(n);
  }
  function start(n) { n.acc = { t: 0, k: n.ak = ((n.ak ?? 1) + 1) % 2 }; STORY.pop(n, pick(POP), 2000); const s = (G.zone.navs[n.lv] || G.zone.navs[0]).randomSpot(); if (s && setPath(n, ...s)) n.rest = 1e9; }
  function pose(n, dt) { const h = n.rig; if (n.perf) return; FRIEND.gear.only(n); if (n.hop) { const p = n.hop, u = p.t / HOP, s = S_(u * P_), J = h.J; n.y = lerp(p.a[2], p.b[2], sstep(0, .75, u)) + s * .42; h.root.position.y = n.y; for (const q of ['L', 'R']) { J['leg' + q].rotation.x = -.95 * s * (q === 'L' ? 1 : .7); J['shin' + q].rotation.x = 1.1 * s; J['arm' + q].rotation.x = -.7 * s; J['arm' + q].rotation.z += (q === 'L' ? .5 : -.5) * s; } return; } if (n.seat && n.seat.piano && n.pno) { const p = n.pno, on = !n.talk && p.t > 0 && p.t < RULE.len ? 1 : 0; n.pw = clamp((n.pw || 0) + dt * 3, 0, 1); return piano(n, Math.max(0, p.t), 1, PIANO[p.k], on); } n.aw = clamp((n.aw || 0) + (n.acc ? dt * 3 : -dt * 4), 0, 1); if (n.acc) n.last = n.acc; if (n.aw > .02 && n.last && !n.seat) { n.last.p = (n.last.p ?? n.last.t) + dt; accordion(n, n.last.p, n.aw, SONGS[n.last.k]); } }
  function show(a, p, dt) { FRIEND.gear.only(a); if (p.on && !p.bow) p.t += dt; if (p.bow) p.bow += dt; const L = SHOWS.live, song = L && L.song ? L.song[0] : PIANO[0], on = p.on && !p.bow ? 1 : 0; a.seat = { ...SEAT }; piano(a, p.t, 1, BPM[song] ? song : PIANO[0], on); if (p.bow) { const q = sstep(.3, .9, p.bow) * (1 - sstep(1.5, 2.2, p.bow)); GRIP.lap(a); a.rig.J.torso.rotation.set(q * .22, -.45, 0); a.rig.J.head.rotation.set(q * .3, -.6, 0); } }
  // 지금 들리는 소리: 가까울수록 크다 (shows.js의 tick이 묻는다)
  function sound() { const n = G.rigs.juyeon; if (!n || !G.npcs.includes(n) || n.talk || n.perf || !G.zone || n.home !== G.zone.id) return null; const d = Math.hypot(n.x - player.x, n.z - player.z), p = n.seat && n.seat.piano && n.pno; if (p) return p.t > 0 && p.t < RULE.len ? { a: n, k: PIANO[p.k], n: PIANO[p.k], t: p.t, v: clamp(1.05 - d / 26, .3, .9), low: .06 } : null; return n.acc && d < RULE.hear ? { a: n, k: SONGS[n.acc.k], n: SONGS[n.acc.k], t: n.acc.t, v: Math.pow(1 - d / RULE.hear, .8), low: .2 } : null; }
  return { RULE, SEAT, toy, tick, pose, show, sound, arrive, start, sit, up, accordion, piano, PIANO, SONGS };
})();
