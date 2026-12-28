// ───────────────────────── 공용 유틸 / 재질 / 지오메트리 ─────────────────────────
const TAU = Math.PI * 2;
let _seed = 20261222;
function rnd() { _seed |= 0; _seed = _seed + 0x6D2B79F5 | 0; let t = Math.imul(_seed ^ _seed >>> 15, 1 | _seed); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }
const rand = (a = 0, b = 1) => a + (b - a) * rnd();
const pick = a => a[Math.floor(rnd() * a.length)];
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const lerp = (a, b, t) => a + (b - a) * t;
const sstep = (a, b, x) => { const t = clamp((x - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); };
const V3 = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z);
const angDiff = (a, b) => { let d = (b - a) % TAU; if (d > Math.PI) d -= TAU; if (d < -Math.PI) d += TAU; return d; };

// 부드러운 1차원 보간 (해안선, 방파제 곡선)
function curve1D(tab) {
  const n = tab.length, m = tab.map((p, i) => { const a = tab[Math.max(0, i - 1)], b = tab[Math.min(n - 1, i + 1)]; return (b[1] - a[1]) / (b[0] - a[0]); });
  return x => {
    if (x <= tab[0][0]) return tab[0][1]; if (x >= tab[n - 1][0]) return tab[n - 1][1];
    let i = 0; while (x > tab[i + 1][0]) i++;
    const h = tab[i + 1][0] - tab[i][0], t = (x - tab[i][0]) / h, t2 = t * t, t3 = t2 * t;
    return (2 * t3 - 3 * t2 + 1) * tab[i][1] + (t3 - 2 * t2 + t) * h * m[i] + (-2 * t3 + 3 * t2) * tab[i + 1][1] + (t3 - t2) * h * m[i + 1];
  };
}
function smoothPath(pts, step = 0.4) { // [[x,z]...] → 균일 간격 점열
  const c = new THREE.CatmullRomCurve3(pts.map(p => V3(p[0], 0, p[1])), false, 'centripetal');
  const n = Math.max(2, Math.round(c.getLength() / step));
  return c.getSpacedPoints(n).map(p => [p.x, p.z]);
}
function hash2(x, y) { const s = Math.sin(x * 127.1 + y * 311.7) * 43758.5453; return s - Math.floor(s); }
function vnoise(x, y) {
  const xi = Math.floor(x), yi = Math.floor(y); let fx = x - xi, fy = y - yi; fx = fx * fx * (3 - 2 * fx); fy = fy * fy * (3 - 2 * fy);
  return lerp(lerp(hash2(xi, yi), hash2(xi + 1, yi), fx), lerp(hash2(xi, yi + 1), hash2(xi + 1, yi + 1), fx), fy);
}

// ── 재질 ──
const U = { time: { value: 0 }, focus: { value: V3() }, fade: { value: 1 }, rim: { value: new THREE.Color(0xffc9a0) } };
function clay(o = {}) {
  const { fade = true, sway = 0, rim = 0.42, ...rest } = o;
  const m = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.72, metalness: 0, ...rest });
  m.onBeforeCompile = s => {
    s.uniforms.uTime = U.time; s.uniforms.uFocus = U.focus; s.uniforms.uRim = U.rim;
    s.uniforms.uFade = fade ? U.fade : { value: 0 }; s.uniforms.uSway = { value: sway }; s.uniforms.uRimK = { value: rim };
    s.vertexShader = 'varying vec3 vWPos; uniform float uTime,uSway;\n' + s.vertexShader.replace('#include <project_vertex>', `
      vec4 wp = vec4(transformed,1.);
      #ifdef USE_INSTANCING
        wp = instanceMatrix*wp;
      #endif
      wp = modelMatrix*wp;
      vec3 swayV = vec3(sin(uTime*1.3+wp.x*.8+wp.y*.6),sin(uTime*1.9+wp.z*1.7)*.4,cos(uTime*1.1+wp.z*.8))*uSway;
      vWPos = wp.xyz;
      vec4 mvPosition = viewMatrix*vec4(wp.xyz+swayV,1.);
      gl_Position = projectionMatrix*mvPosition;`);
    s.fragmentShader = 'varying vec3 vWPos; uniform vec3 uFocus,uRim; uniform float uFade,uRimK;\n' + s.fragmentShader
      .replace('#include <clipping_planes_fragment>', `
      if(uFade>.01){ // 주인공을 가리는 물체만 부드럽게 비워 보이게
        vec3 ab=uFocus-cameraPosition; float L=length(ab); vec3 dd=ab/L; vec3 pa=vWPos-cameraPosition;
        float t=dot(pa,dd), r=length(pa-dd*t);
        float hole=(1.-smoothstep(.75,1.7,r))*(1.-smoothstep(L-1.5,L-.75,t))*uFade;
        float ign=fract(52.9829189*fract(dot(gl_FragCoord.xy,vec2(.06711056,.00583715))));
        if(hole*.93>ign) discard;
      }`)
      .replace('#include <opaque_fragment>', `
      float fr=pow(1.-saturate(dot(normal,normalize(vViewPosition))),2.6);
      outgoingLight+=(diffuseColor.rgb*.8+.06)*uRim*fr*uRimK; // 레진처럼 가장자리로 빛이 스미는 느낌
      #include <opaque_fragment>`);
  };
  return m;
}
function canvas(w, h, fn) { const c = document.createElement('canvas'); c.width = w; c.height = h; fn(c.getContext('2d'), w, h); return c; }
function tex(c, { rep = false, srgb = true } = {}) {
  const t = new THREE.CanvasTexture(c); if (srgb) t.colorSpace = THREE.SRGBColorSpace;
  if (rep) t.wrapS = t.wrapT = THREE.RepeatWrapping; t.anisotropy = 8; return t;
}
const css = (h, a = 1) => { const c = new THREE.Color(h); return `rgba(${c.getStyle().slice(4, -1)},${a})`; };
const shade = (h, k) => { const c = new THREE.Color(h), hsl = {}; c.getHSL(hsl); return c.setHSL(hsl.h, hsl.s, clamp(hsl.l * k, 0, 1)); };
const jit = (h, a = 0.08) => { const c = new THREE.Color(h), l = {}; c.getHSL(l); return c.setHSL(l.h + rand(-a, a) * 0.06, clamp(l.s + rand(-a, a) * .5, 0, 1), clamp(l.l * (1 + rand(-a, a)), 0, 1)); };
function rrect(g, x, y, w, h, r) { g.beginPath(); g.moveTo(x + r, y); g.arcTo(x + w, y, x + w, y + h, r); g.arcTo(x + w, y + h, x, y + h, r); g.arcTo(x, y + h, x, y, r); g.arcTo(x, y, x + w, y, r); g.closePath(); }

// ── 지오메트리 배치(재질별로 병합) ──
class Batch {
  constructor(mats) { this.mats = mats; this.m = new Map(); this.stack = [new THREE.Matrix4()]; }
  push(x, y, z, ry = 0) { const m = new THREE.Matrix4().makeRotationY(ry).setPosition(x, y, z); this.stack.push(this.top().clone().multiply(m)); return this; }
  pop() { this.stack.pop(); }
  top() { return this.stack[this.stack.length - 1]; }
  add(key, geo, p = [0, 0, 0], o = {}) {
    const r = o.r || [0, 0, 0], s = o.s === undefined ? [1, 1, 1] : (o.s.length ? o.s : [o.s, o.s, o.s]);
    const m = o.m || new THREE.Matrix4().compose(V3(...p), o.q || new THREE.Quaternion().setFromEuler(new THREE.Euler(...r)), V3(...s));
    const M = this.top().clone().multiply(m), g = geo.clone().applyMatrix4(M), n = g.attributes.position.count;
    if (o.c !== undefined || !g.attributes.color) {
      const c = new THREE.Color(o.c === undefined ? 0xffffff : o.c), a = new Float32Array(n * 3);
      for (let i = 0; i < n; i++) { a[i * 3] = c.r; a[i * 3 + 1] = c.g; a[i * 3 + 2] = c.b; }
      g.setAttribute('color', new THREE.BufferAttribute(a, 3));
    }
    if (o.wuv) { // 월드 크기 기준 UV
      const P = g.attributes.position, N = g.attributes.normal, a = new Float32Array(n * 2);
      for (let i = 0; i < n; i++) {
        const nx = Math.abs(N.getX(i)), ny = Math.abs(N.getY(i)), nz = Math.abs(N.getZ(i));
        const u = nx > nz && nx > ny ? P.getZ(i) : P.getX(i), v = ny > nx && ny > nz ? P.getZ(i) : P.getY(i);
        a[i * 2] = u / o.wuv; a[i * 2 + 1] = v / o.wuv;
      }
      g.setAttribute('uv', new THREE.BufferAttribute(a, 2));
    }
    if (!g.attributes.uv) g.setAttribute('uv', new THREE.BufferAttribute(new Float32Array(n * 2), 2));
    if (!this.m.has(key)) this.m.set(key, []);
    this.m.get(key).push(g); return this;
  }
  build(parent, cast = true) {
    for (const [key, list] of this.m) {
      const mesh = new THREE.Mesh(mergeGeos(list), this.mats[key]);
      const mt = this.mats[key]; mesh.castShadow = cast && !mt.transparent && !mt.isMeshBasicMaterial; mesh.receiveShadow = !mt.isMeshBasicMaterial;
      parent.add(mesh);
    }
    this.m.clear();
  }
}
function mergeGeos(list) {
  let nv = 0, ni = 0; for (const g of list) { nv += g.attributes.position.count; ni += g.index ? g.index.count : g.attributes.position.count; }
  const P = new Float32Array(nv * 3), N = new Float32Array(nv * 3), C = new Float32Array(nv * 3), T = new Float32Array(nv * 2), I = new Uint32Array(ni);
  let v = 0, k = 0;
  for (const g of list) {
    P.set(g.attributes.position.array, v * 3); N.set(g.attributes.normal.array, v * 3); C.set(g.attributes.color.array, v * 3); T.set(g.attributes.uv.array, v * 2);
    const c = g.attributes.position.count;
    if (g.index) { const a = g.index.array; for (let i = 0; i < a.length; i++) I[k++] = a[i] + v; } else for (let i = 0; i < c; i++) I[k++] = i + v;
    v += c;
  }
  const o = new THREE.BufferGeometry();
  o.setAttribute('position', new THREE.BufferAttribute(P, 3)); o.setAttribute('normal', new THREE.BufferAttribute(N, 3));
  o.setAttribute('color', new THREE.BufferAttribute(C, 3)); o.setAttribute('uv', new THREE.BufferAttribute(T, 2)); o.setIndex(new THREE.BufferAttribute(I, 1));
  return o;
}
function white(g) { const n = g.attributes.position.count; g.setAttribute('color', new THREE.BufferAttribute(new Float32Array(n * 3).fill(1), 3)); return g; }

// 모서리가 둥근 상자
function rbox(w, h, d, r = 0.05) {
  r = Math.min(r, w / 2, h / 2, d / 2) * 0.999;
  const g = new THREE.BoxGeometry(1, 1, 1, 3, 3, 3), P = g.attributes.position, N = g.attributes.normal, H = [w / 2, h / 2, d / 2];
  for (let i = 0; i < P.count; i++) {
    const q = [P.getX(i), P.getY(i), P.getZ(i)], dir = [0, 0, 0], inn = [0, 0, 0];
    for (let k = 0; k < 3; k++) { const s = Math.sign(q[k]); inn[k] = s * (H[k] - r); if (Math.abs(q[k]) > 0.4) dir[k] = s; }
    const l = Math.hypot(...dir) || 1;
    P.setXYZ(i, inn[0] + dir[0] / l * r, inn[1] + dir[1] / l * r, inn[2] + dir[2] / l * r); N.setXYZ(i, dir[0] / l, dir[1] / l, dir[2] / l);
  }
  return g;
}
const _sph = {}; const sph = (seg = 14) => _sph[seg] || (_sph[seg] = new THREE.SphereGeometry(1, seg, Math.max(6, Math.round(seg * .7))));
const cyl = (r1, r2, h, seg = 12, open = false) => new THREE.CylinderGeometry(r1, r2, h, seg, 1, open);
const box = (w, h, d) => new THREE.BoxGeometry(w, h, d);
function gridGeo(rows, closeU = false, flip = false) { // rows[v][u]=Vector3
  const nv = rows.length, nu = rows[0].length, p = [], uv = [], idx = [];
  rows.forEach((r, j) => r.forEach((q, i) => { p.push(q.x, q.y, q.z); uv.push(i / (nu - 1), j / (nv - 1)); }));
  for (let j = 0; j < nv - 1; j++) for (let i = 0; i < nu - 1; i++) { const a = j * nu + i, b = a + 1, c = a + nu, d = c + 1; flip ? idx.push(a, c, b, b, c, d) : idx.push(a, b, c, b, d, c); }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(p, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); g.setIndex(idx); g.computeVertexNormals();
  if (closeU) { const N = g.attributes.normal; for (let j = 0; j < nv; j++) { const a = j * nu, b = a + nu - 1, n = V3(N.getX(a) + N.getX(b), N.getY(a) + N.getY(b), N.getZ(a) + N.getZ(b)).normalize(); N.setXYZ(a, n.x, n.y, n.z); N.setXYZ(b, n.x, n.y, n.z); } }
  return g;
}
// 굵기가 변하는 곡선 가닥 (머리카락, 꼬리, 끈, 전선 등)
function strand(pts, r, { flat = 1, seg = 12, rad = 8, taper = null, up = V3(0, 0, 1) } = {}) {
  const c = new THREE.CatmullRomCurve3(pts.map(p => p.isVector3 ? p : V3(...p))), rows = [];
  const tp = taper || (t => Math.pow(Math.sin(Math.PI * clamp(t * .82 + .16, 0, 1)), .6));
  for (let j = 0; j <= seg; j++) {
    const t = j / seg, p = c.getPoint(t), T = c.getTangent(t), S = V3().crossVectors(T, up); if (S.lengthSq() < 1e-5) S.set(1, 0, 0); S.normalize(); const Nn = V3().crossVectors(S, T).normalize();
    const R = Math.max(1e-4, r * (j === 0 || j === seg ? Math.min(tp(t), .05) : tp(t))), row = [];
    for (let i = 0; i <= rad; i++) { const a = i / rad * TAU; row.push(p.clone().addScaledVector(S, Math.cos(a) * R).addScaledVector(Nn, Math.sin(a) * R * flat)); }
    rows.push(row);
  }
  return gridGeo(rows, true, true);
}
const tube = (pts, r, seg = 16, rad = 6) => new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts.map(p => p.isVector3 ? p : V3(...p))), seg, r, rad);
function archShape(w, h) { const s = new THREE.Shape(), r = w / 2; s.moveTo(-r, 0); s.lineTo(-r, h - r); s.absarc(0, h - r, r, Math.PI, 0, true); s.lineTo(r, 0); s.closePath(); return s; }
const extr = (shape, d, bevel = 0) => new THREE.ExtrudeGeometry(shape, { depth: d, bevelEnabled: bevel > 0, bevelThickness: bevel, bevelSize: bevel, bevelSegments: 2, curveSegments: 10 });
function polyShape(p) { const s = new THREE.Shape(); p.forEach((q, i) => i ? s.lineTo(q[0], q[1]) : s.moveTo(q[0], q[1])); s.closePath(); return s; }
function flatPoly(p, y) { // xz 평면 다각형, 월드 좌표 UV
  const g = new THREE.ShapeGeometry(polyShape(p)), P = g.attributes.position, n = P.count, I = g.index.array;
  for (let i = 0; i < n; i++) P.setXYZ(i, P.getX(i), y, P.getY(i));
  for (let i = 0; i < I.length; i += 3) { const a = V3().fromBufferAttribute(P, I[i]), b = V3().fromBufferAttribute(P, I[i + 1]), c = V3().fromBufferAttribute(P, I[i + 2]); if (b.sub(a).cross(c.sub(a)).y < 0) { const t = I[i]; I[i] = I[i + 1]; I[i + 1] = t; } }
  for (let i = 0; i < n; i++) g.attributes.normal.setXYZ(i, 0, 1, 0);
  return g;
}
function envMap(R, lo = [.42, .27, .24], hi = [.78, .62, .66], sunC = [1.5, .85, .4]) { // 은은한 환경광(하늘을 코드로 생성)
  const v = a => `vec3(${a.map(x => x.toFixed(3)).join(',')})`, es = new THREE.Scene(), m = new THREE.ShaderMaterial({ side: THREE.BackSide, vertexShader: 'varying vec3 p;void main(){p=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}', fragmentShader: `varying vec3 p;void main(){vec3 d=normalize(p);vec3 c=mix(${v(lo)},${v(hi)},smoothstep(-.4,.7,d.y));c+=${v(sunC)}*pow(max(dot(d,normalize(vec3(.75,.35,.45))),0.),5.);gl_FragColor=vec4(c,1.);}` }); es.add(new THREE.Mesh(new THREE.SphereGeometry(10, 32, 16), m)); return new THREE.PMREMGenerator(R).fromScene(es, .04).texture;
}
