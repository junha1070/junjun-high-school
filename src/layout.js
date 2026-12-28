// ───────────────────────── 지형 레이아웃 (1번 이미지에서 실측한 배치) ─────────────────────────
// +Z = 바다 쪽, +X = 해안을 따라 부두 쪽. 마을 지면 y=0, 학교 언덕 y=H
const X0 = -24, X1 = 24, Z0 = -28, Z1 = 24, H = 4, SEA = -1.15, BOTTOM = -7;
const STAIR = { x0: -10, x1: -2.6, z0: -9.7, z1: -6.3, n: 14 };      // 절벽을 따라 -X 방향으로 내려가는 돌계단
const BSTEP = { x0: -11.2, x1: -8.2, z0: 10.9, z1: 12.7 };           // 산책로 → 모래사장 계단
const PIER = { x0: 11.2, x1: 14, z1: 18.6, y: 0.1 };
const wallZ = curve1D([[-24, 11.2], [-10, 11], [0, 10.3], [7, 9], [13, 7.3], [19, 5.9], [24, 5.1]]);
const shoreZ = curve1D([[-24, 17.4], [-14, 18], [-6, 17.6], [1, 16.3], [6, 13.8], [9, 11.2], [11.5, 8.4], [14, 5.6], [24, 2.6]]);

const PLATEAU = [
  ...smoothPath([[-16.6, Z0], [-16.7, -20], [-15.4, -15], [-12.6, -11.8], [-10.4, -10.1], [-7, -9.75], [STAIR.x1, STAIR.z0]], 0.6),
  ...smoothPath([[STAIR.x1, STAIR.z1], [-0.4, -5.2], [3.4, -4.7], [7, -5.8], [9.2, -8.8], [11.8, -11.3], [15.6, -11.8], [18.6, -14], [19.8, -19], [19.8, Z0]], 0.6),
];
const YARDWALL_L = smoothPath([[-15.4, -27.4], [-15.5, -20], [-14, -15.8], [-10.4, -13.7], [-5, -13], [1.4, -12.9]], 0.5);
const YARDWALL_R = smoothPath([[5.6, -12.9], [10, -13.2], [14.6, -13.6], [17.4, -15.9], [18.5, -20], [18.5, -27.4]], 0.5);
const GATE = { x0: 1.6, x1: 5.4, z: -12.9 };
const YARD = [...YARDWALL_L, ...YARDWALL_R];

function inPoly(p, x, z) { let c = false; for (let i = 0, j = p.length - 1; i < p.length; j = i++) { const a = p[i], b = p[j]; if ((a[1] > z) !== (b[1] > z) && x < (b[0] - a[0]) * (z - a[1]) / (b[1] - a[1]) + a[0]) c = !c; } return c; }
function segDist(x, z, x1, z1, x2, z2) { const dx = x2 - x1, dz = z2 - z1, t = clamp(((x - x1) * dx + (z - z1) * dz) / (dx * dx + dz * dz || 1), 0, 1); return Math.hypot(x - x1 - dx * t, z - z1 - dz * t); }
function sdPoly(p, x, z) { let d = 1e9; for (let i = 0, j = p.length - 1; i < p.length; j = i++) d = Math.min(d, segDist(x, z, p[j][0], p[j][1], p[i][0], p[i][1])); return inPoly(p, x, z) ? -d : d; }

function sandY(x, z) { // 모래사장과 바다 밑바닥
  const d = shoreZ(x) - z;
  if (d >= 0) return SEA + 0.01 + Math.min(d, 6.5) * 0.06;
  return Math.max(-4.1, SEA + 0.01 + d * 0.22 - Math.min(1, -d * .12));
}
// 캐릭터가 딛는 높이. 모든 캐릭터가 이 함수 하나를 공유한다
function groundY(x, z) {
  const S = STAIR, B = BSTEP;
  if (x >= S.x0 && x <= S.x1 && z > S.z0 - .05 && z < S.z1 + .1) return (x - S.x0) / (S.x1 - S.x0) * H;
  if (x > B.x0 && x < B.x1 && z >= B.z0 && z <= B.z1) return lerp(0, sandY(x, B.z1), (z - B.z0) / (B.z1 - B.z0));
  if (x > PIER.x0 - .1 && x < PIER.x1 + .1 && z > wallZ(x) - .5) return PIER.y;
  if (inPoly(PLATEAU, x, z)) return H;
  if (z > wallZ(x)) return sandY(x, z);
  return 0;
}

// ── 충돌체 ──
let COL = [];
const colC = (x, z, r) => COL.push({ k: 0, x, z, r });
const colB = (x, z, hx, hz, rot = 0) => COL.push({ k: 1, x, z, hx, hz, rot });
const colS = (x1, z1, x2, z2, r) => COL.push({ k: 2, x1, z1, x2, z2, r });
function colDist(c, x, z) {
  if (c.k === 0) return Math.hypot(x - c.x, z - c.z) - c.r;
  if (c.k === 2) return segDist(x, z, c.x1, c.z1, c.x2, c.z2) - c.r;
  const co = Math.cos(c.rot), si = Math.sin(c.rot), dx = x - c.x, dz = z - c.z, lx = Math.abs(dx * co - dz * si) - c.hx, lz = Math.abs(dx * si + dz * co) - c.hz;
  return Math.hypot(Math.max(lx, 0), Math.max(lz, 0)) + Math.min(Math.max(lx, lz), 0);
}

// ── 길 (바닥 그림과 배치가 공유) ──
const ROADS = [ // [점들, 폭]
  [[[-24.5, 8.4], [-16, 8.4], [-8, 8], [0, 7.4], [7, 6.5], [13, 5], [19, 3.6], [24.5, 2.6]], 5.4],
  [[[-10.6, -8], [-12.4, -7.4], [-13, -4], [-12.6, 1], [-11.4, 7]], 2.7],
];
const HILLPATH = [[[3.5, -13], [4.4, -10.6], [3.6, -8.4], [1, -7.6], [-2.8, -8]], 3.3];
const DIRT = [[[-13, 0], [-15.2, -3.2], [-17.6, -6.6], [-18.8, -11], [-18.6, -17], [-20, -23]], 1.7];
