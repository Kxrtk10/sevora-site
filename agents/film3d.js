/* The film itself: five hexagon tiles, one per AI team, laid out exactly like the SEVORA mark. One clock (U) and one camera; every world
   draws itself for that moment. From above, at the end, the tiles are the logo.
   Two pages use it: agents.html moves the clock with your scroll, watch.js lets it play like a video.
   A skin (skins.js) re-dresses everything: colours, light, material, sky. No skin = the original gold film. */
import * as THREE from '../vendor/three-0.160.0.module.min.js';
import { kit, clamp, lerp, ease, span, GOLD } from './kit.js';
import { house, phone, growth, scales, pitch } from './worlds.js';
import { studio } from '../styles/car.js';

export const S = [1.7, 9.4, 15.7, 21.1, 25.3], END = 29.0, TOTAL = 31.8, C = [[0, -20.4], [-15.6, -1.1], [15.6, -1.1], [-10.7, 22], [10.8, 22]];

export function film3d({ cv, stage, small, skin }) {
const r = new THREE.WebGLRenderer({ canvas: cv, antialias: true, powerPreference: 'high-performance' }); r.shadowMap.enabled = true; r.shadowMap.type = THREE.PCFSoftShadowMap; if (skin) { r.toneMapping = THREE.NoToneMapping; } else { r.toneMapping = THREE.ACESFilmicToneMapping; r.toneMappingExposure = 1.12; }
const sc = new THREE.Scene(), BG = new THREE.Color('#0b0a09'); sc.fog = new THREE.Fog(BG, 30, 90); if (!skin) { sc.background = BG; sc.environment = studio(THREE, r); } const cam = new THREE.PerspectiveCamera(34, 1, .3, 260), K = kit(THREE, skin);
const sky = new THREE.HemisphereLight('#ffe9c8', '#2a1c10', .75), sun = new THREE.DirectionalLight('#ffdcae', 2.5); sun.castShadow = true; sun.shadow.mapSize.setScalar(small ? 1024 : 2048); Object.assign(sun.shadow.camera, { left: -15, right: 15, top: 17, bottom: -13, near: 1, far: 70 }); sun.shadow.bias = -.0005; sun.shadow.normalBias = .035; const warm = new THREE.PointLight('#ffb65c', 60, 26, 1.7); sc.add(sky, sun, sun.target, warm); const set = skin && skin.stage({ THREE, sc, r, K, sky, sun, warm, small, C });

/* the mark, in metal */
const mark = new THREE.Group(); sc.add(mark); const ring = (R, w, h, m, p) => { const s = K.hexShape(R), q = new THREE.Path(), z = K.hexShape(R - w).getPoints(); q.setFromPoints(z); s.holes.push(q); const g = new THREE.ExtrudeGeometry(s, { depth: h, bevelEnabled: true, bevelSize: .1, bevelThickness: .1, bevelSegments: 2 }); g.rotateX(-Math.PI / 2); return K.add(p, g, m, 0, 0, 0); };
const rimM = C.map(() => K.own('#c48a37', { m: .9, r: .42, v: .55, e: '#ff9d2a', i: .12 })), lineM = C.map(() => K.own('#ffd28a', { e: '#ffb84f', i: .6 })), dotM = C.map(() => K.own('#ffe2ac', { e: '#ffc35a', i: 0 }));
const tiles = C.map(([x, z], i) => { const g = K.group(mark, x, 0, z); const f = K.add(g, K.hex(12.7, 1.4, .1), skin ? K.raw(skin.tiles[i]) : K.mat('#1c1611', { r: .8, v: .2 }), 0, -.72, 0); f.rotation.x = -Math.PI / 2; ring(13.1, 1.15, .5, rimM[i], g).position.y = -.35; ring(10.95, .14, .06, lineM[i], g).position.y = -.02; return g; });
{ const dot = (i, x, z, s = .5) => { const o = K.add(tiles[i], K.sph(s, 16), dotM[i], x, .05, z, false); }, circ = (i, n, R, off = 0) => { for (let k = 0; k < n; k++) dot(i, Math.sin(k / n * 6.2832 + off) * R, -Math.cos(k / n * 6.2832 + off) * R); dot(i, 0, 0, .58); }; circ(0, 8, 5.2); circ(1, 12, 6); [[-1, 0], [-3, 1], [-5, 2], [-6, 0]].forEach(() => 0); [2, 3, 4, 5, 4, 3, 2].forEach((n, y) => { for (let k = 0; k < n; k++) dot(2, (k - (n - 1) / 2) * 2.35, (y - 3) * 2.05, .48); }); circ(4, 9, 4.9); for (let k = 0; k < 8; k++) { const b = K.add(tiles[3], K.box(k % 2 ? 6 : 10.5, .1, .1, .03), dotM[3], 0, .06, 0, false); b.rotation.y = k * Math.PI / 8; } dot(3, 0, 0, 1.0); }
const starHalo = K.halo(tiles[3], '#ffd28a', 14, 0, .8, 0); starHalo.material.opacity = 0;
const strut = K.own('#c48a37', { m: .9, r: .42, v: .55, e: '#ffae3d', i: .12 }); const struts = K.group(mark); [[-6, -7, 13], [6, -7, 13]].forEach(([x, a, b]) => K.add(struts, K.box(1.1, .5, b - a, .1), strut, x, -.15, (a + b) / 2)); [[-7.8, -9.3, -.55], [7.8, -9.3, .55]].forEach(([x, z, a]) => { const b = K.add(struts, K.box(9, .5, 1, .1), strut, x, -.16, z); b.rotation.y = a; });
const blade = (() => { const s = new THREE.Shape(); s.moveTo(-1.6, 28); s.lineTo(-1.6, -4); s.lineTo(0, -6.6); s.lineTo(1.6, -4); s.lineTo(1.6, 28); s.closePath(); const g = new THREE.ExtrudeGeometry(s, { depth: .5, bevelEnabled: true, bevelSize: .15, bevelThickness: .5, bevelSegments: 1 }); g.rotateX(Math.PI / 2); return K.add(mark, g, K.own('#cf9643', { m: .9, r: .36, v: .7, e: '#ffa738', i: .1 }), 0, .4, 0); })();
const floor = new THREE.Mesh(new THREE.PlaneGeometry(400, 400), new THREE.MeshStandardMaterial({ color: '#0d0b09', roughness: .95, envMapIntensity: .1 })); floor.visible = !skin; floor.rotation.x = -Math.PI / 2; floor.position.y = -1.5; sc.add(floor);
{ const n = small ? 240 : 480, p = new Float32Array(n * 3); for (let i = 0; i < n; i++) p.set([(Math.random() - .5) * 110, Math.random() * 34 + 1, (Math.random() - .5) * 120], i * 3); const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(p, 3)); var dust = new THREE.Points(g, new THREE.PointsMaterial({ color: '#ffcf87', size: 1.8, sizeAttenuation: false, transparent: true, opacity: .4, fog: false })); dust.visible = !skin; sc.add(dust); }

const roots = C.map(([x, z]) => K.group(sc, x, .02, z)), W = [house, phone, growth, scales, pitch].map((f, i) => f(K, roots[i]));

/* camera: [moment, world (-1 = the whole mark), where it stands, where it looks, extra distance on phones] */
const KEY = [
  [0, -1, 0, 26, 104, 0, 17, 0, 1.3], [.75, -1, 0, 24, 96, 0, 15, 0, 1.3],
  ...[[0, 1, 9, 33, 0, 6.9, 0], [1.4, -1.5, 8.6, 31, 0, 6.9, 0], [2.0, -1.0, 3.4, 13.5, -1.8, 1.9, 0], [2.4, -.8, 3.4, 13.5, -1.6, 1.9, 0], [2.85, 1.2, 3.4, 13.5, 1.7, 1.9, 0], [3.35, 1.2, 3.6, 13.5, 1.7, 1.9, 0], [3.95, 1.2, 12.6, 13.5, 1.7, 11.5, 0], [4.15, 1.0, 12.6, 13.5, 1.5, 11.5, 0], [4.55, -1.2, 12.6, 13.5, -1.7, 11.5, 0], [5.0, -1.2, 9.2, 13.5, -1.7, 8.2, 0], [5.4, .6, 7.2, 17.5, 0, 6.5, 5], [6.0, -.4, 7.0, 17, 0, 6.5, 5], [6.45, -1.2, 12.6, 14, -1.7, 11.5, 0], [7, 0, 11, 34, 0, 6.8, 0]].map(k => [S[0] + k[0], 0, ...k.slice(1), 1.12]),
  ...[[0, -5.8, 3.6, 17.5, -5.2, 1.9, 3.4], [1.05, -5.2, 3.2, 16.5, -5.0, 1.9, 3.2], [1.55, .6, 4.4, 12.5, 0, 2.3, -.4], [1.95, 0, 4.4, 12, 0, 2.3, -.4], [2.4, -4.4, 3.9, 6.4, -6.2, 2.4, -5.4], [3.0, -4.1, 3.9, 6.0, -6.2, 2.4, -5.4], [3.5, .8, 3.9, 3.4, .3, 2.4, -8], [4.05, .4, 3.9, 3.0, .3, 2.4, -8], [4.5, 5.2, 3.9, 6.2, 6.3, 2.4, -5.4], [5.15, 5.0, 3.9, 5.8, 6.3, 2.4, -5.4], [5.6, 0, 11, 26, 0, 1.2, -1.5]].map(k => [S[1] + k[0], 1, ...k.slice(1), 1.2]),
  ...[[0, -9.4, 4.2, 12, -7.2, 2.1, -.6], [.9, -8.4, 4.2, 12, -6.6, 2.1, -.6], [1.3, -3.4, 4.6, 11.5, -3.0, 1.7, .3], [1.95, -2.6, 4.6, 11.5, -2.6, 1.7, .3], [2.35, 2.0, 5, 13.5, 2.3, 3.0, 0], [3.25, 2.6, 5, 13.5, 2.3, 3.0, 0], [3.75, 6.8, 5, 16, 6.7, 3.0, .6], [4.4, 7.2, 5, 16.5, 6.9, 3.2, .6], [4.7, 0, 10, 28, 0, 2, 0]].map(k => [S[2] + k[0], 2, ...k.slice(1), 1.15]),
  ...[[0, -7, 4.2, 15, -5, 2.6, .8], [.7, -6, 4.2, 15, -4.6, 2.6, .8], [1.15, -.6, 5.6, 22, 0, 3.9, 0], [2.1, .8, 5.6, 22, 0, 3.9, 0], [2.6, 0, 5, 18.5, 0, 4.1, 3], [3.5, 0, 5, 18, 0, 4.1, 3]].map(k => [S[3] + k[0], 3, ...k.slice(1), 1.22]),
  ...[[0, 1.2, 6.5, 20, 0, 2.4, -2], [.7, -.5, 4.6, 13.5, .7, 2.6, -4], [2.1, .5, 4.4, 12.5, .7, 2.7, -4.5], [2.65, 0, 5, 11, 0, 4.4, -6], [3.4, 0, 5, 10.4, 0, 4.4, -6]].map(k => [S[4] + k[0], 4, ...k.slice(1), 1.32]),
  [END + .55, -1, 10, 40, 74, 0, 0, 3, 1.35], [END + 1.75, -1, 0, 128, 3.6, 0, 0, 3, 1.12], [TOTAL, -1, 0, 126, 3.6, 0, 0, 3, 1.12]
];
const pa = new THREE.Vector3(), la = new THREE.Vector3(), pb = new THREE.Vector3(), lb = new THREE.Vector3(), at = (k, p, l, port) => { const [cx, cz] = k[1] < 0 ? [0, 0] : C[k[1]]; p.set(k[2] + cx, k[3], k[4] + cz); l.set(k[5] + cx, k[6], k[7] + cz); if (port) p.sub(l).multiplyScalar(k[8]).add(l); };
let w = 1, h = 1; function size() { w = stage.clientWidth; h = stage.clientHeight; r.setPixelRatio(Math.min(devicePixelRatio, small ? 1.6 : 1.75)); r.setSize(w, h, false); cam.aspect = w / h; cam.fov = w < h ? 47 : 34; cam.updateProjectionMatrix(); }

let kick = 0;
function draw(U, t) {
  const port = w < h; let i = 0; while (i < KEY.length - 2 && U > KEY[i + 1][0]) i++; const a = KEY[i], b = KEY[i + 1], k = ease(span(U, a[0], b[0])); at(a, pa, la, port); at(b, pb, lb, port); pa.lerp(pb, k); la.lerp(lb, k); if (a[1] !== b[1]) pa.y += Math.sin(k * Math.PI) * 7;
  cam.position.copy(pa); const over = ease(span(U, END + .5, END + 1.4)); cam.position.x += Math.sin(t * .4) * .12 * (1 - over); cam.lookAt(la); const sm = 1, intro = 1 - ease(span(U, .8, 1.5)), sx = port ? 0 : .2 * (1 - intro), sy = port ? .15 * (1 - intro) * (1 - over * (skin ? -.32 : .1)) : 0; sx + sy > .001 ? cam.setViewOffset(w, h, -w * sx, h * sy, w, h) : cam.clearViewOffset();
  const dist = pa.distanceTo(la); if (sc.fog) { sc.fog.near = Math.max(26, dist * 1.0); sc.fog.far = Math.max(74, dist * 2.4); }
  let act = -1; W.forEach((o, n) => { const u = U - S[n], fin = U > END + .1, on = fin ? U < END + 1.35 : u > -.6 && u < o.len + .62; roots[n].visible = on; if (u > -.3 && u < o.len + .3) act = n; if (!on) return; const out = fin ? Math.min(ease(span(U, END + .1 + n * .06, END + .4 + n * .06)) + (n === 4 && U < END + .5 ? 1 : 0), 1) * (1 - ease(span(U, END + .85, END + 1.3))) : 1 - ease(span(u, o.len + .15, o.len + .6)); roots[n].scale.setScalar(Math.max(.001, out)); o.set(fin ? o.len - .02 : Math.min(u, o.len), t); });
  const f = act < 0 ? null : C[act]; sun.position.set((f ? f[0] : 0) + 9, 22, (f ? f[1] : 0) + 15); sun.target.position.set(f ? f[0] : 0, 0, f ? f[1] : 0); warm.position.set((f ? f[0] : 0) - 5, 9, (f ? f[1] : 0) + 9); warm.intensity = f && !skin ? 70 : 0; const lit = ease(span(U, END + .9, END + 1.6));
  C.forEach((c, n) => { const g = act === n ? 1 : 0, v = Math.max(g * .5, lit * .55, intro * (.18 + .12 * Math.sin(t * 1.2 + n * 1.3))); rimM[n].emissiveIntensity += (v - rimM[n].emissiveIntensity) * .1; lineM[n].emissiveIntensity = .25 + g * .9 + lit * .9; dotM[n].emissiveIntensity = lit * 1.6 + intro * .5; tiles[n].children.forEach((o, q) => { if (q > 2) o.visible = lit > .01 || intro > .02; }); }); starHalo.material.opacity = lit * .5; blade.material.emissiveIntensity = .08 + lit * .5; strut.emissiveIntensity = .08 + lit * .4; blade.visible = struts.visible = lit > .001 || U < 1.35 || U > END; dust.rotation.y = t * .008; r.shadowMap.enabled = true;
  if (set) { set.tick({ U, t, act, w, h, lit, intro, over }); if (kick > .001) { cam.fov = (w < h ? 47 : 34) * (1 - kick * .045); cam.updateProjectionMatrix(); } }
  r.render(sc, cam);
  return { act, intro };
}
return { draw, size, S, TOTAL, END, cam, KEY, r, sc, get h() { return h; }, set kick(v) { kick = v; }, destroy() { K.trash.forEach(o => o.dispose && o.dispose()); sc.traverse(o => { if (o.geometry) o.geometry.dispose(); [].concat(o.material || []).forEach(m => m.dispose()); }); sc.environment && sc.environment.dispose(); r.dispose(); r.forceContextLoss(); } };
}
