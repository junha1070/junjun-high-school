// 그림 아이콘: 글 속의 이모지를 직접 만든 그림(src/emoji.webp, 가로 9 × 세로 6칸)으로 바꿔 보여 준다.
// 글에는 이모지를 그대로 쓰면 된다. 새 그림을 넣을 때는 그림 칸과 아래 줄의 순서를 맞춘다. ♪ 와 ♥ 는 글자라서 건드리지 않는다
const EMO = (() => {
  const COLS = 9, ROWS = 6, CELL = 128, LIST = [...'💻📱🛠🎮🎁💬🚲☀🌙🌱🌿🥜🥕🍪🍓🎃🍎🌰🍀🎟🍢🍭🍧🌭🍲🚚📦👋🙇👏🙌💃🧘🎀🔥🙆💰✅📌👉🎸🐑📄🎙✨🎉📣❤🍃👑💵🤸💌⭐'];
  const AT = new Map(LIST.map((e, i) => [e, i])), RE = new RegExp(`(${LIST.join('|')})\uFE0F?`, 'gu'), HAS = new RegExp(LIST.join('|'), 'u'), SKIP = /^(SCRIPT|STYLE|TEXTAREA|TITLE)$/;
  const css = document.createElement('style'); css.textContent = `e-m{display:inline-block;width:1.5em;height:1.5em;vertical-align:-.4em;background:url(${PICS.emoji}) 0 0/${COLS * 100}% ${ROWS * 100}% no-repeat}`; document.head.append(css);
  const img = new Image(), ready = new Promise(r => { img.onload = r; }); img.src = PICS.emoji;
  const icon = i => { const e = document.createElement('e-m'); e.setAttribute('aria-hidden', 'true'); e.style.backgroundPosition = `${i % COLS / (COLS - 1) * 100}% ${Math.floor(i / COLS) / (ROWS - 1) * 100}%`; return e; };
  function swap(n) {
    const p = n.parentNode, t = n.data; if (!p || !HAS.test(t) || SKIP.test(p.nodeName)) return; if (p.nodeName === 'OPTION') { n.data = t.replace(RE, '').trim(); return; } // 고르기 칸에는 그림을 넣을 수 없다
    const f = document.createDocumentFragment(); let at = 0; for (const m of t.matchAll(RE)) { if (m.index > at) f.append(t.slice(at, m.index)); f.append(icon(AT.get(m[1]))); at = m.index + m[0].length; } if (at < t.length) f.append(t.slice(at)); p.replaceChild(f, n);
  }
  function scan(n) { if (n.nodeType === 3) return swap(n); if (n.nodeType !== 1 || SKIP.test(n.nodeName) || !HAS.test(n.textContent)) return; const w = document.createTreeWalker(n, NodeFilter.SHOW_TEXT), L = []; while (w.nextNode()) L.push(w.currentNode); L.forEach(swap); }
  scan(document.body); new MutationObserver(L => { for (const m of L) m.type === 'characterData' ? swap(m.target) : m.addedNodes.forEach(scan); }).observe(document.body, { childList: true, characterData: true, subtree: true });
  // 캔버스에 그리기 (가운데 x, y · 크기 s). 그림을 다 읽은 다음에 그리고 done을 부른다
  const draw = (g, e, x, y, s, done) => ready.then(() => { const i = AT.get([...e][0]); if (i !== undefined) g.drawImage(img, i % COLS * CELL, Math.floor(i / COLS) * CELL, CELL, CELL, x - s / 2, y - s / 2, s, s); if (done) done(); });
  return { draw };
})();
