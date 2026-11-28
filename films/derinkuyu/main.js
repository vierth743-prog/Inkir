// "Derinkuyu" — Line-Art Cutaway style, vertical 1080×1920, 24 fps (shot list in TREATMENT.md).
// A schematic model of the underground city in metres, traced live into a three-weight line drawing (tracing, accumulation,
// paper, labels and dimension lines adapted from the Lemo-Opuscar Line-Art Cutaway demo). One accent: the fresh air.
import * as THREE from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { clamp, lerp, seg, eio, eo, ei, ss, back, track, mulberry } from '/core/lib.js';

THREE.ColorManagement.enabled = false;
const Q = new URLSearchParams(location.search);
const SUBS_ON = Q.get('subs') !== '0';
const PX = 1080, PY = 1920, SS = 2, JIT = +(Q.get('jit') || 3);
const PAPER = '#f6f5f0', INK = '#141414', GRAPH = '#5a5955', FAINT = '#8a8984', ACC = '#ff4d1a', ACC_GL = 0xff4d1a;
const SANS = '"Plex Sans", sans-serif', MONO = '"Plex Mono", monospace';
const FILM = 55.5;
const LINES = await (await fetch('lines.json')).json();
const DURS = await (await fetch('voice/dur.json')).json();
const VO = { L01: .8, L02: 7.2, L03: 14.3, L04: 21.1, L05: 28.9, L06: 36.1, L07: 41.5, L08: 49.6 };
const SUBS = Object.keys(VO).map((id, i, ids) => { const t0 = VO[id]; let t1 = Math.max(t0 + DURS[id] + .6, t0 + 1.8); if (ids[i + 1]) t1 = Math.min(t1, VO[ids[i + 1]] - .08); return { id, t0, t1, text: LINES.find(l => l.id === id).sub }; });

// ---------- timeline ----------
const K = {
  wallCrack: 3.9, wallFall: [4.1, 5.0], tunnel: [7.6, 13.4],
  sweep: [14.4, 20.2], ruler: [16.2, 20.4],
  path: [22.2, 25.6], branches: [25.0, 27.2],
  tStable: [21.4, 27.9], tWell: [22.4, 27.9], tWine: [23.4, 27.9], tStore: [24.4, 27.9], tShaft: [25.6, 28.2],
  door: [31.2, 33.4], tDoor: [29.6, 35.4],
  count: [36.3, 40.9], dates: [41.8, 48.2], drain: [44.0, 47.5], title: 52.0,
};

// ---------- renderer ----------
const canvas = document.getElementById('gl');
const renderer = new THREE.WebGLRenderer({ canvas, antialias: false, alpha: true, premultipliedAlpha: true, preserveDrawingBuffer: true });
renderer.setPixelRatio(1); renderer.setSize(PX, PY, false);
renderer.outputColorSpace = THREE.LinearSRGBColorSpace;
renderer.setClearColor(0xffffff, 0); renderer.autoClear = false;
renderer.debug.onShaderError = (gl, prog, vs, fs) => { for (const s of [vs, fs]) { const l = gl.getShaderInfoLog(s); if (l) console.error('SH ' + l.slice(0, 600)); } };

const U = { uMode: { value: 0 }, uPath: { value: 0 } };
const VS = `
#include <clipping_planes_pars_vertex>
attribute float aS;
varying vec3 vN; varying vec3 vWN; varying float vVZ; varying float vS;
void main(){
  vec4 mvPosition = modelViewMatrix * vec4(position,1.);
  vN = normalize(normalMatrix*normal); vWN = normalize(mat3(modelMatrix)*normal); vVZ = -mvPosition.z; vS = aS;
  gl_Position = projectionMatrix*mvPosition;
  #include <clipping_planes_vertex>
}`;
const FS = `
#include <clipping_planes_pars_fragment>
uniform float uMode; uniform vec3 uColor; uniform vec3 uColor0; uniform float uKind; uniform float uPath;
varying vec3 vN; varying vec3 vWN; varying float vVZ; varying float vS;
float hatch(float period){ float h = mod(gl_FragCoord.x + gl_FragCoord.y, period); return smoothstep(0.6, 1.6, h) * (1. - smoothstep(2.6, 3.6, h)); }
void main(){
  #include <clipping_planes_fragment>
  bool vd = uKind>5.5;
  if(uMode>0.5){ vec3 n = normalize(vN); if(!gl_FrontFacing) n = vd ? -n : vec3(0.,0.,1.); gl_FragColor = vec4(n, vVZ); return; }
  vec3 col = uColor; bool lit = false;
  if(uKind>2.5 && uKind<3.5){ lit = vS < uPath; float head = lit ? smoothstep(.04, 0., uPath - vS) : 0.; col = lit ? mix(uColor, vec3(1.,.72,.55), head*.6) : uColor0; }
  if(!gl_FrontFacing && !vd){ vec3 c = lit ? col : mix(vec3(.88), vec3(.30), hatch(16.)); gl_FragColor = vec4(c,1.); return; }
  vec3 n = normalize(vWN); if(vd && !gl_FrontFacing) n = -n; vec3 L = normalize(vec3(-.35,1.,.55));
  float d = max(dot(n,L),0.); float tone = .84 + .16*d + .03*n.y;
  if(lit) tone = .95 + .05*d;
  gl_FragColor = vec4(col*min(tone,1.), 1.);
}`;
function mat(hex, kind = 0, hex0 = null) {
  return new THREE.ShaderMaterial({ side: kind === 6 ? THREE.BackSide : THREE.DoubleSide, uniforms: { uMode: U.uMode, uPath: U.uPath, uColor: { value: new THREE.Color(hex) }, uColor0: { value: new THREE.Color(hex0 ?? hex) }, uKind: { value: kind } },
    vertexShader: VS, fragmentShader: FS, clipping: true });
}
const M = { rock: mat(0xe9e8e3), skin: mat(0xedece7), void: mat(0xfbfbf9, 6), stone: mat(0xc9c8c3), house: mat(0xf3f3f0), roof: mat(0xdcdcd8), air: mat(ACC_GL, 3, 0xe2e2de) };
const scene = new THREE.Scene();
const box = (w, h, d, x, y, z) => new THREE.BoxGeometry(w, h, d).translate(x, y + h / 2, z);
const cylY = (r, h, x, y, z, s = 24) => new THREE.CylinderGeometry(r, r, h, s).translate(x, y + h / 2, z);
function clean(g) { g = g.index ? g.toNonIndexed() : g; for (const k of Object.keys(g.attributes)) if (!['position', 'normal', 'uv', 'aS'].includes(k)) g.deleteAttribute(k); if (!g.attributes.uv) g.setAttribute('uv', new THREE.BufferAttribute(new Float32Array(g.attributes.position.count * 2), 2)); return g; }
function add(parent, geos, m) { const gs = geos.map(clean); if (gs.some(g => g.attributes.aS)) gs.forEach(g => { if (!g.attributes.aS) g.setAttribute('aS', new THREE.BufferAttribute(new Float32Array(g.attributes.position.count), 1)); }); else gs.forEach(g => g.deleteAttribute('aS')); const mesh = new THREE.Mesh(mergeGeometries(gs), m); parent.add(mesh); return mesh; }
function setS(g, fn) { const p = g.attributes.position, a = new Float32Array(p.count); for (let i = 0; i < p.count; i++) a[i] = fn(p.getX(i), p.getY(i), p.getZ(i)); g.setAttribute('aS', new THREE.BufferAttribute(a, 1)); return g; }
const V3 = (x, y, z) => new THREE.Vector3(x, y, z);

// ---------- the model (metres; x east, y up, z toward the viewer; the section plane is z = 0) ----------
const BX = 40, BOT = -96, BZ = 12, DEPTH = 85;
add(scene, [box(2 * BX, -BOT, 2 * BZ, 0, BOT, 0)], M.rock);
// the skin: the uncut front of the block below the sweep line (scaled each frame)
const skin = add(scene, [box(2 * BX, 1, .08, 0, 0, -.06)], M.skin);
// cavities (casts of the voids), all behind the section plane
const ZF = -.35, ZB = -7;
const cav = [];
const room = (x0, x1, y, h, name) => { cav.push(box(x1 - x0, h, ZF - ZB, (x0 + x1) / 2, y, (ZF + ZB) / 2)); return { x: (x0 + x1) / 2, y: y + h / 2, x0, x1, yf: y, h, name }; };
const R = {};
// the house's basement and the wall that falls
R.base = room(-31, -24.2, -4, 3.4, 'basement');
// tunnel → room → room → staircase (level 1, y = -4 … -14)
R.tun = room(-23.6, -14, -3.6, 1.9);
R.r1 = room(-14, -8, -4.2, 2.8, 'room');
R.p1 = room(-8, -4.5, -3.8, 1.8);
R.r2 = room(-4.5, 3, -4.4, 3.0, 'wine press');
const LEVELS = [-4.4, -14, -25, -36, -47, -58, -70, -82];
function stairs(x0, y0, x1, y1, n = 9, w = 1.6) { for (let i = 0; i < n; i++) { const u = i / (n - 1); cav.push(box(Math.abs(x1 - x0) / n + .5, w * 1.15, ZF - ZB, lerp(x0, x1, u), lerp(y0, y1, u), (ZF + ZB) / 2)); } }
stairs(4, -3.8, 10, -13.2);
const rng = mulberry(19631963);
const LV = [];
for (let l = 1; l < LEVELS.length; l++) {
  const y = LEVELS[l], rooms = [];
  let x = -36 + rng() * 4;
  const dir = l % 2 ? 1 : -1;
  while (x < 34) { const w = 5 + rng() * 6, h = 2.4 + rng() * 1.2; rooms.push(room(x, Math.min(36, x + w), y, h)); x += w; const pw = 1.5 + rng() * 3; if (x + pw < 35) cav.push(box(pw, 1.8, ZF - ZB, x + pw / 2, y + .2, (ZF + ZB) / 2)); x += pw; }
  LV.push(rooms);
  if (l < LEVELS.length - 1) { const sx = dir > 0 ? 18 + rng() * 10 : -28 + rng() * 8; stairs(sx, y + .2, sx + dir * -6, LEVELS[l + 1] + 1.5, 9); }
}
R.stable = LV[0][1]; R.store = LV[1][2]; R.deep = LV[LV.length - 1][3];
// the well: a narrow shaft from level 2 to level 6
cav.push(cylY(.9, 47, -17, -60, -3.5)); R.well = { x: -17, y: -40 };
add(scene, cav, M.void);
// the falling wall (basement → tunnel), a slab of tuff
const wallG = new THREE.Group(); scene.add(wallG);
add(wallG, [box(.7, 3.4, ZF - ZB + .2, 0, 0, 0)], M.stone);
const WALL0 = V3(-23.9, -4, (ZF + ZB) / 2);
// the house above the basement (cut in half by the section plane)
add(scene, [box(9, 6.5, 9, -27.6, 0, -1.5)], M.house);
{ const s = new THREE.Shape(); s.moveTo(-5.4, 0); s.lineTo(5.4, 0); s.lineTo(0, 3.6); s.lineTo(-5.4, 0); const g = new THREE.ExtrudeGeometry(s, { depth: 10, bevelEnabled: false }); g.translate(-27.6, 6.5, -6.5); add(scene, [g], M.roof); }
// fresh air: the ventilation shaft from a mouth on the surface to the deepest level, with a duct into each level
const SX = 12.5, air = [];
air.push(setS(cylY(1.1, DEPTH + 3, SX, -DEPTH, -3.6, 28), (x, y) => clamp(-y / DEPTH) * .82));
air.push(setS(cylY(1.6, 1.4, SX, 0, -3.6, 28), () => 0));
for (const y of LEVELS.slice(1)) { const s0 = clamp(-y / DEPTH) * .82; air.push(setS(box(5, .9, 1.4, SX + 3.2, y + 1.6, -3.6), (x) => s0 + .02 + (x - SX) / 8 * .16)); air.push(setS(box(5, .9, 1.4, SX - 3.2, y + 1.6, -3.6), (x) => s0 + .02 + (SX - x) / 8 * .16)); }
add(scene, air, M.air);
// the rolling stone door (level 3 passage), a millstone that rolls across from its niche
const doorG = new THREE.Group(); scene.add(doorG);
{ const s = new THREE.Shape(); s.absarc(0, 0, 1.25, 0, Math.PI * 2); const h = new THREE.Path(); h.absarc(0, 0, .28, 0, Math.PI * 2, true); s.holes.push(h);
  const g = new THREE.ExtrudeGeometry(s, { depth: .55, bevelEnabled: false, curveSegments: 40 }); g.translate(0, 0, -.275); add(doorG, [g], M.stone); }
const DL = LV[2], DP = DL[2];
const DOOR_Y = LEVELS[3] + 1.25, DOOR_X0 = DP.x0 - 1.6, DOOR_X1 = DP.x0 + .9, DOOR_Z = -1.4;
cav.length = 0; add(scene, [box(2.8, 2.7, 2.2, DOOR_X0 - .2, LEVELS[3], -1.5)], M.void);   // its niche

// ---------- tracing + accumulation (adapted from the style's demo) ----------
const quadCam = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1), quadGeo = new THREE.PlaneGeometry(2, 2);
const VQ = `varying vec2 vUv; void main(){ vUv=uv; gl_Position=vec4(position.xy,0.,1.); }`;
const edgeMat = new THREE.ShaderMaterial({
  uniforms: { tC: { value: null }, tN: { value: null }, px: { value: new THREE.Vector2() }, rS: { value: 2.7 }, rO: { value: 1.7 }, rC: { value: 1.05 }, thD: { value: 0.0016 }, thO: { value: 0.012 }, thN: { value: 0.12 } },
  vertexShader: VQ, fragmentShader: `
  uniform sampler2D tC, tN; uniform vec2 px; uniform float rS, rO, rC, thD, thO, thN; varying vec2 vUv;
  float iz(vec4 s){ return s.a>0. ? 1./s.a : 0.; }
  void main(){
    vec4 c = texture2D(tC, vUv); vec4 n0 = texture2D(tN, vUv); float z0 = iz(n0); bool f0 = n0.a > 0.;
    float dS = 99.;
    for(int i=0;i<16;i++){ float a = float(i)*0.392699; vec2 d = vec2(cos(a), sin(a));
      for(int k=1;k<=4;k++){ float r = float(k)*rS*0.3; vec4 s = texture2D(tN, vUv + d*px*r); if((s.a>0.) != f0){ dS = min(dS, r); } } }
    float eS = 1. - smoothstep(rS*0.62, rS*1.12, dS);
    float eO = 0., eC = 0.;
    vec2 dirs[4]; dirs[0]=vec2(1.,0.); dirs[1]=vec2(0.,1.); dirs[2]=vec2(.7071,.7071); dirs[3]=vec2(.7071,-.7071);
    for(int i=0;i<4;i++){
      vec4 a = texture2D(tN, vUv + dirs[i]*px*rO), b = texture2D(tN, vUv - dirs[i]*px*rO);
      if(f0 && a.a>0. && b.a>0.){ float za = iz(a), zb = iz(b), m = max(z0, max(za, zb)); eO = max(eO, smoothstep(thO, thO*1.8, abs(za + zb - 2.*z0) / m)); }
      vec4 a2 = texture2D(tN, vUv + dirs[i]*px*rC), b2 = texture2D(tN, vUv - dirs[i]*px*rC);
      if(f0 && a2.a>0. && b2.a>0.){ float za = iz(a2), zb = iz(b2), m = max(z0, max(za, zb));
        eC = max(eC, smoothstep(thD, thD*2.2, abs(za + zb - 2.*z0) / m));
        eC = max(eC, smoothstep(thN, thN*1.8, 1.-dot(n0.xyz, a2.xyz))); eC = max(eC, smoothstep(thN, thN*1.8, 1.-dot(n0.xyz, b2.xyz))); }
    }
    vec3 inkS = vec3(.078), inkO = vec3(.11), inkC = vec3(.25);
    float wS = eS, wO = eO*.95, wC = eC*.78, e = max(wS, max(wO, wC));
    vec3 ink = wS >= max(wO, wC) ? inkS : (wO >= wC ? inkO : inkC);
    vec3 col = mix(c.rgb, ink, e); float al = max(c.a > .01 ? 1. : 0., e);
    gl_FragColor = vec4(col*al, al);
  }`, depthTest: false, depthWrite: false, blending: THREE.NoBlending });
const downMat = new THREE.ShaderMaterial({ uniforms: { tE: { value: null }, px: { value: new THREE.Vector2() }, w: { value: 1 } }, vertexShader: VQ,
  fragmentShader: `uniform sampler2D tE; uniform vec2 px; uniform float w; varying vec2 vUv;
  void main(){ vec4 s = texture2D(tE, vUv + px*vec2(.5,.5)) + texture2D(tE, vUv + px*vec2(-.5,.5)) + texture2D(tE, vUv + px*vec2(.5,-.5)) + texture2D(tE, vUv + px*vec2(-.5,-.5)); gl_FragColor = s*.25*w; }`,
  depthTest: false, depthWrite: false, transparent: true, blending: THREE.CustomBlending, blendEquation: THREE.AddEquation, blendSrc: THREE.OneFactor, blendDst: THREE.OneFactor });
const copyMat = new THREE.ShaderMaterial({ uniforms: { tA: { value: null } }, vertexShader: VQ,
  fragmentShader: `uniform sampler2D tA; varying vec2 vUv; void main(){ vec4 s = texture2D(tA, vUv); gl_FragColor = vec4(min(s.rgb, vec3(s.a)), min(s.a, 1.)); }`,
  depthTest: false, depthWrite: false, blending: THREE.NoBlending });
const quad = new THREE.Mesh(quadGeo, edgeMat), quadScene = new THREE.Scene(); quadScene.add(quad);
const lin = { minFilter: THREE.LinearFilter, magFilter: THREE.LinearFilter };
const T = { c: new THREE.WebGLRenderTarget(PX * SS, PY * SS, { type: THREE.UnsignedByteType, ...lin }), n: new THREE.WebGLRenderTarget(PX * SS, PY * SS, { type: THREE.FloatType, minFilter: THREE.NearestFilter, magFilter: THREE.NearestFilter }),
  e: new THREE.WebGLRenderTarget(PX * SS, PY * SS, { type: THREE.UnsignedByteType, ...lin }), a: new THREE.WebGLRenderTarget(PX, PY, { type: THREE.HalfFloatType, ...lin }) };
const clipZ = new THREE.Plane(V3(0, 0, -1), 0);   // keep z <= 0
function pass(cam, wgt) {
  renderer.clippingPlanes = [clipZ];
  U.uMode.value = 1; renderer.setRenderTarget(T.n); renderer.setClearColor(0x000000, 0); renderer.clear(); renderer.render(scene, cam);
  U.uMode.value = 0; renderer.setRenderTarget(T.c); renderer.setClearColor(0xffffff, 0); renderer.clear(); renderer.render(scene, cam);
  renderer.clippingPlanes = [];
  quad.material = edgeMat; edgeMat.uniforms.tC.value = T.c.texture; edgeMat.uniforms.tN.value = T.n.texture; edgeMat.uniforms.px.value.set(1 / T.c.width, 1 / T.c.height);
  renderer.setRenderTarget(T.e); renderer.clear(); renderer.render(quadScene, quadCam);
  quad.material = downMat; downMat.uniforms.tE.value = T.e.texture; downMat.uniforms.px.value.set(1 / T.e.width, 1 / T.e.height); downMat.uniforms.w.value = wgt;
  renderer.setRenderTarget(T.a); renderer.render(quadScene, quadCam);
}
const JOFF = [[-0.125, -0.375], [0.375, -0.125], [0.125, 0.375], [-0.375, 0.125], [0, 0], [0.25, 0.25], [-0.25, 0.25], [0.25, -0.25]];
const SHUTTER = 0.12 / 24;

// ---------- camera: [t, [az°, el°, ln dist, target x, y, z]] ----------
const L_ = Math.log, cam = new THREE.PerspectiveCamera(26, PX / PY, .5, 4000);
const CAM = track([
  [0, [16, 10, L_(62), -25, -1.5, -3]], [6.8, [12, 8, L_(52), -24.4, -2.2, -3]],
  [7.2, [10, 8, L_(58), -20, -3, -3]], [10.5, [8, 7, L_(60), -9, -4, -3]], [13.6, [6, 6, L_(64), 3, -8, -3]],
  [15.2, [6, 6, L_(150), 0, -30, -3]], [20.2, [8, 7, L_(235), 0, -46, -3]],
  [21.2, [4, 4, L_(120), 4, -18, -3]], [25.6, [4, 3, L_(125), 4, -55, -3]], [28.2, [5, 4, L_(130), 2, -50, -3]],
  [29.4, [6, 3, L_(42), DOOR_X0 + 2.5, DOOR_Y, -2]], [35.4, [8, 3, L_(36), DOOR_X0 + 2.5, DOOR_Y, -2]],
  [36.2, [6, 5, L_(232), 0, -47, -3]], [41.0, [8, 6, L_(236), 0, -47, -3]],
  [48.0, [-14, 10, L_(250), 0, -45, -3]], [FILM, [-24, 14, L_(272), 0, -42, -3]],
]);
const tgt = new THREE.Vector3();
function camAt(t, j = [0, 0]) {
  const [az, el, ld, x, y, z] = CAM(t), dist = Math.exp(ld), a = az * Math.PI / 180, e = el * Math.PI / 180;
  tgt.set(x, y, z);
  cam.position.set(x + Math.sin(a) * Math.cos(e) * dist, y + Math.sin(e) * dist, z + Math.cos(a) * Math.cos(e) * dist);
  cam.up.set(0, 1, 0); cam.lookAt(tgt); cam.near = clamp(dist * .02, .2, 10); cam.far = 4000; cam.updateMatrixWorld();
  cam.setViewOffset(PX, PY, j[0], j[1] - 160, PX, PY); cam.updateProjectionMatrix();   // subject composed above the subtitle band
  return cam;
}
// ---------- scene state ----------
function sweepY(t) { return t < K.sweep[0] ? -16 : lerp(-16, BOT - 1, eio(seg(t, K.sweep[0], K.sweep[1]))); }
function setScene(t) {
  const sy = sweepY(t), h = Math.max(.01, sy - BOT);
  skin.scale.set(1, h, 1); skin.position.set(0, BOT, 0); skin.visible = sy > BOT + .1;
  // wall: cracks, then tips over into the tunnel and drops
  const f = seg(t, K.wallFall[0], K.wallFall[1]), sh = t > K.wallCrack && t < K.wallFall[0] ? Math.sin(t * 90) * .04 : 0;
  wallG.position.set(WALL0.x + sh + 2.2 * ei(f), WALL0.y - 1.9 * ei(seg(f, .3, 1)), WALL0.z);
  wallG.rotation.set(0, 0, -1.45 * ei(f)); wallG.visible = f < 1 || true;
  // door
  const d = eio(seg(t, K.door[0], K.door[1])), dx = lerp(DOOR_X0, DOOR_X1, d);
  doorG.position.set(dx, DOOR_Y, DOOR_Z); doorG.rotation.set(0, 0, -(dx - DOOR_X0) / 1.25);
  // air: travels down the shaft, floods the ducts, drains at the end
  U.uPath.value = lerp(0, .82, seg(t, K.path[0], K.path[1])) + .2 * seg(t, K.branches[0], K.branches[1]) - 1.02 * eio(seg(t, K.drain[0], K.drain[1]));
}

// ---------- 2D ----------
const bg = document.getElementById('bg').getContext('2d'), ov = document.getElementById('ov').getContext('2d');
function proj(v) { const p = v.clone().project(cam); return [(p.x + 1) / 2 * PX, (1 - p.y) / 2 * PY, p.z]; }
const P = (x, y, z = ZF) => proj(V3(x, y, z));
function drawPaper() {
  bg.fillStyle = PAPER; bg.fillRect(0, 0, PX, PY); bg.strokeStyle = 'rgba(20,20,20,0.04)'; bg.lineWidth = 1;
  for (let x = 0; x <= PX; x += 40) { bg.beginPath(); bg.moveTo(x + .5, 0); bg.lineTo(x + .5, PY); bg.stroke(); }
  for (let y = 0; y <= PY; y += 40) { bg.beginPath(); bg.moveTo(0, y + .5); bg.lineTo(PX, y + .5); bg.stroke(); }
  bg.strokeStyle = 'rgba(20,20,20,0.15)';
  for (let x = 40; x < PX; x += 200) for (let y = 40; y < PY; y += 200) { bg.beginPath(); bg.moveTo(x - 5, y + .5); bg.lineTo(x + 6, y + .5); bg.moveTo(x + .5, y - 5); bg.lineTo(x + .5, y + 6); bg.stroke(); }
}
let CAPTURE = null;
function textW(text, font, sp = 0) { ov.save(); ov.font = font; if (sp) ov.letterSpacing = sp + 'px'; const w = ov.measureText(text).width; ov.restore(); return w; }
function wipeText(c, text, x, y, p, font, color, sp = 0, out = 0) {
  if (p <= 0 || out >= 1) return 0;
  if (CAPTURE && out <= 0) { const px = +(/(\d+(?:\.\d+)?)px/.exec(font) || [0, 20])[1]; CAPTURE.push({ id: text, text, x0: Math.round(x), y0: Math.round(y - px), x1: Math.round(x + textW(text, font, sp)), y1: Math.round(y + px * .3) }); }
  c.save(); c.font = font; c.fillStyle = color; c.textBaseline = 'alphabetic'; if (sp) c.letterSpacing = sp + 'px';
  const w = c.measureText(text).width, x0 = x - 4 + (w + 8) * eio(out), x1 = x - 4 + (w + 8) * eo(p);
  c.beginPath(); c.rect(x0, y - 200, Math.max(0, x1 - x0), 260); c.clip(); c.fillText(text, x, y); c.restore(); return w;
}
function dot(c, x, y, col = INK, r = 4) { c.beginPath(); c.arc(x, y, r, 0, Math.PI * 2); c.fillStyle = col; c.fill(); }
function polyGrow(c, pts, p) { if (p <= 0) return; const L = []; let tot = 0; for (let i = 1; i < pts.length; i++) { const l = Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]); L.push(l); tot += l; }
  let rem = tot * clamp(p); c.beginPath(); c.moveTo(pts[0][0], pts[0][1]); for (let i = 1; i < pts.length && rem > 0; i++) { const u = Math.min(1, rem / L[i - 1]); c.lineTo(lerp(pts[i - 1][0], pts[i][0], u), lerp(pts[i - 1][1], pts[i][1], u)); rem -= L[i - 1]; } c.stroke(); }
function tag(c, t, [t0, t1], anchor, { dx, dy, name, spec, accent = false }) {
  const u = t - t0; if (u <= 0 || t >= t1 + .45) return;
  const out = seg(t, t1, t1 + .4), col = accent ? ACC : INK, nf = `600 30px ${SANS}`, nw = textW(name, nf, 2), left = dx < 0;
  const lx = anchor[0] + dx, ly = anchor[1] + dy, tx = left ? lx - nw : lx + 14;
  c.save(); c.strokeStyle = col; c.lineWidth = 1.8;
  polyGrow(c, [anchor, [left ? lx + 10 : lx, ly - 9]], seg(u, 0, .35) * (1 - out));
  if (seg(u, .05, .2) > 0 && out < 1) dot(c, anchor[0], anchor[1], col, 4.6 * back(seg(u, .02, .18), 2));
  wipeText(c, name, tx, ly, seg(u, .18, .5), nf, col, 2, out);
  if (spec) wipeText(c, spec, tx, ly + 34, seg(u, .3, .7), `400 22px ${MONO}`, GRAPH, 0, out);
  c.restore();
}
function dimLine(c, a, b, off, text, p = 1, ticks = 0) {
  if (p <= 0) return;
  c.save(); const dx = b[0] - a[0], dy = b[1] - a[1], L = Math.hypot(dx, dy), nx = -dy / L * off, ny = dx / L * off;
  const A = [a[0] + nx, a[1] + ny], B = [b[0] + nx, b[1] + ny], q1 = seg(p, 0, .3), q2 = seg(p, .15, .8), q3 = seg(p, .6, 1);
  c.strokeStyle = INK; c.fillStyle = INK; c.lineWidth = 1.2;
  c.beginPath(); c.moveTo(a[0] + nx * .15, a[1] + ny * .15); c.lineTo(lerp(a[0] + nx * .15, A[0] + nx * .12, q1), lerp(a[1] + ny * .15, A[1] + ny * .12, q1)); c.moveTo(b[0] + nx * .15, b[1] + ny * .15); c.lineTo(lerp(b[0] + nx * .15, B[0] + nx * .12, q1), lerp(b[1] + ny * .15, B[1] + ny * .12, q1)); c.stroke();
  const M0 = [(A[0] + B[0]) / 2, (A[1] + B[1]) / 2]; c.lineWidth = 1.6; c.beginPath(); c.moveTo(lerp(M0[0], A[0], ss(q2)), lerp(M0[1], A[1], ss(q2))); c.lineTo(lerp(M0[0], B[0], ss(q2)), lerp(M0[1], B[1], ss(q2))); c.stroke();
  const ux = dx / L, uy = dy / L;
  if (ticks && q2 > 0) { c.lineWidth = 1.2; for (let i = 0; i <= ticks; i++) { const f = i / ticks; if (Math.abs(f - .5) > ss(q2) / 2 + 1e-6) continue; const P0 = [lerp(A[0], B[0], f), lerp(A[1], B[1], f)], hl = i % 5 === 0 ? 10 : 5; c.beginPath(); c.moveTo(P0[0] - uy * hl, P0[1] + ux * hl); c.lineTo(P0[0] + uy * hl, P0[1] - ux * hl); c.stroke(); } }
  if (q2 >= 1) for (const [P0, s] of [[A, 1], [B, -1]]) { c.beginPath(); c.moveTo(P0[0], P0[1]); c.lineTo(P0[0] + s * ux * 15 + uy * 5, P0[1] + s * uy * 15 - ux * 5); c.lineTo(P0[0] + s * ux * 15 - uy * 5, P0[1] + s * uy * 15 + ux * 5); c.closePath(); c.fill(); }
  if (q3 > 0 && text) { let ang = Math.atan2(dy, dx); if (ang > Math.PI / 2) ang -= Math.PI; if (ang < -Math.PI / 2) ang += Math.PI;
    c.translate(M0[0], M0[1]); c.rotate(ang); c.font = `500 26px ${MONO}`; const tw = c.measureText(text).width; c.fillStyle = PAPER; c.fillRect(-tw / 2 - 10, -17, tw + 20, 34);
    c.globalAlpha = ss(q3); c.fillStyle = INK; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(text, 0, 1); }
  c.restore();
}
function wrap(c, s, maxW) { const ws = s.split(' '), out = []; let cur = ''; for (const w of ws) { const tt = cur ? cur + ' ' + w : w; if (c.measureText(tt).width > maxW && cur) { out.push(cur); cur = w; } else cur = tt; } if (cur) out.push(cur); return out; }
function subtitles(c, t) {
  if (!SUBS_ON) return; const s = SUBS.find(s => t >= s.t0 && t < s.t1); if (!s) return;
  const a = clamp(Math.min((t - s.t0) / .12, (s.t1 - t) / .12));
  c.save(); c.font = `400 40px ${SANS}`; const ls = wrap(c, s.text, 880), w = Math.max(...ls.map(l => c.measureText(l).width)), h = ls.length * 52 + 36, y0 = 1560 - h;
  c.globalAlpha = a; c.fillStyle = 'rgba(246,245,240,0.92)'; c.fillRect(48, y0, w + 44, h); c.fillStyle = INK; c.fillRect(48, y0, 4, h);
  c.fillStyle = INK; c.textBaseline = 'alphabetic'; ls.forEach((l, i) => c.fillText(l, 72, y0 + 54 + i * 52)); c.restore();
}
function titleBlock(c, u, x, y) {
  const rows = [['TITLE', 'DERINKUYU UNDERGROUND CITY'], ['PLACE', 'CAPPADOCIA, TURKEY'], ['SECTION', 'SCHEMATIC · DEPTH ≈ 85 m'], ['FOUND', '1963 · BEHIND A HOUSE WALL']];
  const RH = 74, LW = 150, WD = 900, H_ = rows.length * RH;
  c.save(); c.strokeStyle = INK; const g = eo(seg(u, 0, .45)), gv = eo(seg(u, .2, .55));
  c.lineWidth = 2.4; c.beginPath(); c.moveTo(x, y); c.lineTo(x + WD * g, y); c.moveTo(x, y + H_); c.lineTo(x + WD * g, y + H_); c.moveTo(x, y); c.lineTo(x, y + H_ * gv); c.moveTo(x + WD, y); c.lineTo(x + WD, y + H_ * gv); c.stroke();
  c.lineWidth = 1.2; c.beginPath(); c.moveTo(x + LW, y); c.lineTo(x + LW, y + H_ * gv); for (let i = 1; i < rows.length; i++) { c.moveTo(x, y + i * RH); c.lineTo(x + WD * eo(seg(u, .25 + i * .08, .6 + i * .08)), y + i * RH); } c.stroke(); c.restore();
  rows.forEach(([lab, txt], i) => { const by = y + i * RH + RH / 2, d = .35 + i * .18;
    wipeText(c, lab, x + 20, by + 7, seg(u, d, d + .3), `500 18px ${MONO}`, FAINT, 3);
    wipeText(c, txt, x + LW + 24, by + 11, seg(u, d + .1, d + .55), `600 ${i ? 28 : 34}px ${SANS}`, i === 0 ? INK : GRAPH, 1.4); });
}
function overlay(t, c) {
  // macro: the wall
  tag(c, t, [1.4, 6.6], P(-23.9, -1.6, ZF), { dx: 120, dy: -330, name: 'HOUSE WALL', spec: 'DERINKUYU · 1963' });
  tag(c, t, [8.0, 10.6], P(-19, -2.7), { dx: 60, dy: -300, name: 'TUNNEL' });
  tag(c, t, [9.6, 12.0], P(R.r1.x, R.r1.y), { dx: 40, dy: -260, name: 'ROOM' });
  tag(c, t, [11.4, 14.0], P(7, -8.5), { dx: 60, dy: -240, name: 'STAIRCASE' });
  // depth ruler
  const ru = seg(t, K.ruler[0], K.ruler[1]) * (1 - seg(t, 28.0, 28.5));
  if (ru > 0) dimLine(c, P(BX, 0, 0), P(BX, -DEPTH, 0), -46, '≈ 85 m', ru, 17);
  if (ru > 0) for (let l = 0; l < LEVELS.length; l++) { const k = seg(t, K.sweep[0] + l * .65, K.sweep[0] + l * .65 + .4) * (1 - seg(t, 28, 28.5)); if (k <= 0) continue; const p = P(-BX, LEVELS[l] + 1.4, 0); wipeText(c, `L${l + 1}`, p[0] - 64, p[1] + 10, k, `500 24px ${MONO}`, GRAPH, 1); }
  // rooms
  tag(c, t, K.tStable, P(R.stable.x, R.stable.y), { dx: -90, dy: -110, name: 'STABLE' });
  tag(c, t, K.tWell, P(R.well.x, R.well.y, -3.5), { dx: -90, dy: -150, name: 'WELL' });
  tag(c, t, K.tWine, P(R.r2.x, R.r2.y), { dx: -80, dy: -170, name: 'WINE PRESS' });
  tag(c, t, K.tStore, P(R.store.x, R.store.y), { dx: 90, dy: 120, name: 'STOREROOM' });
  tag(c, t, K.tShaft, P(SX + 1.1, -30, -3.6), { dx: -60, dy: -170, name: 'VENTILATION SHAFT', spec: 'FRESH AIR FROM THE SURFACE', accent: true });
  // door
  tag(c, t, K.tDoor, P(DOOR_X1, DOOR_Y + .9, DOOR_Z + .3), { dx: 90, dy: -300, name: 'ROLLING STONE DOOR', spec: 'UP TO ≈ 500 kg · CLOSED FROM INSIDE' });
  // count
  const plate = (a, y0, y1) => { if (a <= 0) return; c.save(); c.globalAlpha = a * .9; c.fillStyle = PAPER; c.fillRect(40, y0, 1000, y1 - y0); c.restore(); };
  plate(Math.min(seg(t, K.count[0], K.count[0] + .3), 1 - seg(t, K.count[1], K.count[1] + .4)), 140, 380);
  plate(Math.min(seg(t, K.dates[0], K.dates[0] + .3), 1 - seg(t, K.dates[1], K.dates[1] + .4)), 160, 450);
  const cu = seg(t, K.count[0], K.count[0] + 1.6), co = seg(t, K.count[1], K.count[1] + .4);
  if (cu > 0 && co < 1) {
    const n = Math.round(20000 * eo(cu) / 100) * 100;
    wipeText(c, `≈ ${n.toLocaleString('en-US')}`, 72, 250, seg(t, K.count[0], K.count[0] + .3), `500 112px ${MONO}`, INK, 0, co);
    wipeText(c, 'PEOPLE, WITH THEIR ANIMALS', 78, 312, seg(t, K.count[0] + .4, K.count[0] + .9), `600 32px ${SANS}`, INK, 2, co);
    wipeText(c, 'ESTIMATED CAPACITY', 78, 356, seg(t, K.count[0] + .7, K.count[0] + 1.1), `400 22px ${MONO}`, GRAPH, 2, co);
  }
  const du = seg(t, K.dates[0], K.dates[0] + .6), dout = seg(t, K.dates[1], K.dates[1] + .4);
  if (du > 0 && dout < 1) {
    wipeText(c, 'PARTS POSSIBLY', 78, 210, du, `400 24px ${MONO}`, GRAPH, 2, dout);
    wipeText(c, '≈ 3,000 YEARS OLD', 72, 280, seg(t, K.dates[0] + .2, K.dates[0] + .9), `600 64px ${SANS}`, INK, 1, dout);
    wipeText(c, 'STILL A REFUGE', 78, 360, seg(t, K.dates[0] + 2.8, K.dates[0] + 3.3), `400 24px ${MONO}`, GRAPH, 2, dout);
    wipeText(c, 'INTO THE EARLY 1900s', 72, 426, seg(t, K.dates[0] + 3.0, K.dates[0] + 3.7), `600 52px ${SANS}`, INK, 1, dout);
  }
  if (t >= K.title) { c.save(); c.globalAlpha = .92 * seg(t, K.title, K.title + .4); c.fillStyle = PAPER; c.fillRect(70, 1280, 940, 336); c.restore(); titleBlock(c, 1.5 * seg(t, K.title, K.title + 1.7), 90, 1300); }
  // footnote
  const fa = seg(t, 15, 15.6) * (1 - seg(t, 51.4, 51.8));
  if (fa > 0) { c.save(); c.globalAlpha = fa; c.font = `400 18px ${MONO}`; c.letterSpacing = '2px'; c.fillStyle = FAINT; c.fillText('SCHEMATIC SECTION · NOT A SURVEY · ROOM LAYOUT ILLUSTRATIVE', 60, 1660); c.restore(); }
  subtitles(c, t);
}
function frameAt(t) {
  drawPaper(); renderer.setRenderTarget(null); renderer.setClearColor(0xffffff, 0); renderer.clear(); ov.clearRect(0, 0, PX, PY);
  renderer.setRenderTarget(T.a); renderer.setClearColor(0x000000, 0); renderer.clear();
  for (let k = 0; k < JIT; k++) { const dt = JIT > 1 ? (k / (JIT - 1) - .5) * SHUTTER : 0, tt = clamp(t + dt, 0, FILM); setScene(tt); pass(camAt(tt, JOFF[k % JOFF.length]), 1 / JIT); }
  quad.material = copyMat; copyMat.uniforms.tA.value = T.a.texture; renderer.setRenderTarget(null); renderer.render(quadScene, quadCam);
  setScene(t); camAt(t); overlay(t, ov);
}
function buildEV() {
  const ev = [{ t: 0, type: 'room', d: FILM }];
  for (const [id, t] of Object.entries(VO)) ev.push({ t, type: 'vo', id });
  ev.push({ t: K.wallCrack, type: 'crack' }, { t: K.wallFall[0] + .3, type: 'tumble' }, { t: 7.2, type: 'cave', d: FILM - 9 });
  for (const t of [8.0, 9.6, 11.4, 21.4, 22.4, 23.4, 24.4, 25.6, 29.6]) ev.push({ t: t + .2, type: 'tick' });
  ev.push({ t: K.sweep[0], type: 'sweep', d: K.sweep[1] - K.sweep[0] }, { t: K.ruler[0], type: 'ratchet', d: 2.6 });
  ev.push({ t: K.path[0], type: 'rise', d: K.path[1] - K.path[0] }, { t: K.branches[0], type: 'swell', d: 1.6 });
  ev.push({ t: K.door[0], type: 'roll', d: K.door[1] - K.door[0] }, { t: K.door[1], type: 'knock' });
  for (let i = 0; i < 8; i++) ev.push({ t: K.count[0] + i * .2, type: 'tick', v: .5 });
  ev.push({ t: K.drain[0], type: 'fall', d: K.drain[1] - K.drain[0] });
  for (let i = 0; i < 5; i++) ev.push({ t: K.title + .4 + i * .35, type: 'tick', v: .6 });
  return ev.sort((a, b) => a.t - b.t);
}
const FROM = +(Q.get('from') || 0);
window.DUR = FILM - FROM; window.SUBS = SUBS;
window.TEXTS = t => { t += FROM; CAPTURE = []; setScene(t); camAt(t); ov.clearRect(0, 0, PX, PY); overlay(t, ov); const r = CAPTURE; CAPTURE = null; return r; };
window.render = t => frameAt(t + FROM);
await Promise.all([`600 20px "Plex Sans"`, `400 20px "Plex Sans"`, `400 20px "Plex Mono"`, `500 20px "Plex Mono"`].map(f => document.fonts.load(f)));
window.EV = buildEV(); window.render(0); window.READY = true;
