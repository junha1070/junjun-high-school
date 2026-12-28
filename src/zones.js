// ───────────────────────── 학교 구역 등록 ─────────────────────────
ZONES.campus = { name: '준준고등학교', sub: '명예 · 지식 · 용기', build: () => buildCampus(R) };
for (const id in ZROOM) ZONES[id] = { name: PLACE(id), sub: '', build: () => { TS = LD = 1; LS = 1; return ZROOM[id](); } };
