/* SEVORA scroll films: real-time 3D scenes that play as you scroll. Used by Pitch Practice (room) and Growth Desk (city).
   The page works without this file: if WebGL is missing, the chapters read as plain text. */
import * as T from '../vendor/three-0.160.0.module.min.js';
const box = document.querySelector('[data-film]');
const RM = matchMedia('(prefers-reduced-motion:reduce)').matches, SMALL = innerWidth < 820;
const clamp = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v)), mix = (a, b, t) => a + (b - a) * t;
const ease = t => t * t * (3 - 2 * t), span = (p, a, b) => ease(clamp((p - a) / (b - a)));
let seed = 7; const R = () => (seed = (seed * 16807) % 2147483647) / 2147483647, sym = () => R() * 2 - 1;
const GOLD = 0xf0c987, EMBER = 0xf2895a, SAGE = 0x8fbfa6, BONE = 0xefe9df, INK = 0x0b0a09;

/* a soft round glow, drawn once and reused */
const glowTex = (() => { const c = document.createElement('canvas'); c.width = c.height = 128; const g = c.getContext('2d'), r = g.createRadialGradient(64, 64, 0, 64, 64, 64); r.addColorStop(0, 'rgba(255,255,255,1)'); r.addColorStop(.22, 'rgba(255,255,255,.42)'); r.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = r; g.fillRect(0, 0, 128, 128); return new T.CanvasTexture(c) })();
function glow(color, size, o = 1) { const s = new T.Sprite(new T.SpriteMaterial({ map: glowTex, color, transparent: true, opacity: o, blending: T.AdditiveBlending, depthWrite: false, toneMapped: false, fog: false })); s.scale.setScalar(size); return s }

/* points with their own colour; uLoose lets the shape come apart, uScan lights a city from its middle outward */
function dots(pos, col, size, extra = {}) {
  const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(pos, 3)); g.setAttribute('color', new T.Float32BufferAttribute(col, 3));
  g.setAttribute('dir', new T.Float32BufferAttribute(extra.dir || new Float32Array(pos.length), 3)); g.setAttribute('fit', new T.Float32BufferAttribute(extra.fit || new Float32Array(pos.length / 3), 1));
  const m = new T.ShaderMaterial({
    transparent: true, depthWrite: false, blending: extra.solid ? T.NormalBlending : T.AdditiveBlending,
    uniforms: { uT: { value: 0 }, uLoose: { value: 0 }, uScan: { value: -1 }, uSize: { value: size }, uPx: { value: 1 }, uFade: { value: 1 }, uFog: { value: extra.fog || .06 }, uTw: { value: extra.tw || 0 } },
    vertexShader: `attribute vec3 dir;attribute float fit;attribute vec3 color;uniform float uT,uLoose,uScan,uSize,uPx,uFog,uTw;varying vec3 vC;varying float vA;
      void main(){vec3 p=position;float h=fract(sin(dot(position,vec3(12.98,78.23,37.71)))*43758.5);
      p+=dir*uLoose*(.05+h*h*.55)+uLoose*.05*vec3(sin(uT*.5+h*40.),cos(uT*.4+h*30.),sin(uT*.6+h*20.));
      p+=dir*.0025*sin(uT*1.3+position.y*4.);
      vec3 c=color;float a=1.;
      if(uScan>=0.){float d=length(position.xz);float hit=smoothstep(uScan+1.5,uScan-1.5,d);float edge=exp(-pow((d-uScan)*.45,2.));c=mix(c,fit>.5?vec3(1.,.72,.34)*1.7:c*.16,hit);c+=vec3(1.,.7,.32)*edge*1.6*step(.1,uScan);a*=mix(1.,fit>.5?1.4:.55,hit);}
      a*=1.-uTw*.5*(1.+sin(uT*(.6+h)+h*60.))*.6;
      vec4 mv=modelViewMatrix*vec4(p,1.);float z=-mv.z;a*=exp(-pow(z*uFog,2.));a*=smoothstep(.15,.9,z);
      gl_PointSize=min(uSize*uPx*(.6+.8*h)/z,22.*uPx);vC=c;vA=a;gl_Position=projectionMatrix*mv;}`,
    fragmentShader: `uniform float uFade;varying vec3 vC;varying float vA;void main(){float d=length(gl_PointCoord-.5);float a=smoothstep(.5,.1,d);if(a*vA<.01)discard;gl_FragColor=vec4(vC,a*vA*uFade);}`
  });
  const o = new T.Points(g, m); o.frustumCulled = false; return o;
}

/* ================= the room ================= */
function room(scene) {
  scene.fog = new T.FogExp2(INK, .062);
  scene.add(new T.HemisphereLight(0x6a7488, 0x2a1c10, .9));
  const spot = new T.SpotLight(0xffd9a0, 90, 14, .62, .7, 1.6); spot.position.set(0, 4.3, .5); spot.target.position.set(0, .8, .1); scene.add(spot, spot.target);
  const run = new T.PointLight(0xffc98a, 9, 9, 1.7); run.position.set(0, 2.5, 5); scene.add(run);
  const rim = new T.PointLight(0x7fa4d8, 12, 8, 1.8); rim.position.set(-1.8, 2.6, -2.2); scene.add(rim);
  for (const z of [2.6, 6.8]) { const l = new T.PointLight(0xffc98a, 5, 6, 1.7); l.position.set(0, 2.7, z); scene.add(l) }
  const wood = new T.MeshStandardMaterial({ color: 0x3a2413, roughness: .3, metalness: .25 }), dark = new T.MeshStandardMaterial({ color: 0x191613, roughness: .6, metalness: .3 }), brass = new T.MeshStandardMaterial({ color: 0xb98a4e, roughness: .32, metalness: .85 });
  const add = (g, m, x, y, z) => { const o = new T.Mesh(g, m); o.position.set(x, y, z); scene.add(o); return o };
  /* table: a long, softly rounded slab */
  const sh = new T.Shape(), w = .82, l = 4.5, r = .5; sh.moveTo(-w + r, -l); sh.lineTo(w - r, -l); sh.quadraticCurveTo(w, -l, w, -l + r); sh.lineTo(w, l - r); sh.quadraticCurveTo(w, l, w - r, l); sh.lineTo(-w + r, l); sh.quadraticCurveTo(-w, l, -w, l - r); sh.lineTo(-w, -l + r); sh.quadraticCurveTo(-w, -l, -w + r, -l);
  const tb = add(new T.ExtrudeGeometry(sh, { depth: .05, bevelEnabled: true, bevelSize: .025, bevelThickness: .02, bevelSegments: 4, curveSegments: 20 }), wood, 0, .8, 4.55); tb.rotation.x = Math.PI / 2;
  add(new T.BoxGeometry(.5, .75, 5.6), dark, 0, .37, 4.6); add(new T.BoxGeometry(1.1, .012, 6.2), brass, 0, .012, 4.6);
  add(new T.PlaneGeometry(40, 40), new T.MeshStandardMaterial({ color: 0x12100e, roughness: .42, metalness: .35 }), 0, 0, 4).rotation.x = -Math.PI / 2;
  /* a line of light over the table */
  add(new T.BoxGeometry(.05, .03, 7.6), new T.MeshBasicMaterial({ color: 0xffe2b4 }), 0, 2.95, 4.5); add(new T.BoxGeometry(.11, .05, 7.7), brass, 0, 2.99, 4.5);
  for (const z of [1.2, 7.8]) add(new T.CylinderGeometry(.006, .006, 2.4), brass, 0, 4.2, z);
  /* chairs */
  const back = new T.CapsuleGeometry(.23, .3, 6, 18); back.scale(1, 1, .2); const seat = new T.CylinderGeometry(.25, .22, .08, 28), stem = new T.CylinderGeometry(.025, .025, .42), foot = new T.CylinderGeometry(.22, .24, .02, 28);
  const chair = (x, z, ry) => { const g = new T.Group(); const put = (geo, m, y, zz = 0) => { const o = new T.Mesh(geo, m); o.position.set(0, y, zz); g.add(o) }; put(back, dark, .92, -.24); put(seat, dark, .5); put(stem, brass, .25); put(foot, brass, .02); g.position.set(x, 0, z); g.rotation.y = ry; scene.add(g) };
  for (let i = 0; i < 5; i++) { const z = 1.9 + i * 1.35; chair(-1.25, z, Math.PI / 2 + sym() * .15); chair(1.25, z, -Math.PI / 2 + sym() * .15) }
  /* tall windows and a city that is out of focus */
  for (let i = -6; i <= 6; i++) add(new T.BoxGeometry(.07, 6, .12), dark, i * 1.3, 3, -3.2); add(new T.BoxGeometry(18, .1, .14), dark, 0, 2.5, -3.2); add(new T.BoxGeometry(18, .5, .3), dark, 0, .25, -3.2);
  const cp = [], cc = [], n = SMALL ? 1300 : 2600; for (let i = 0; i < n; i++) { const b = Math.floor(R() * 34), x = (b - 17) * .75 + sym() * .24, top = 1 + ((b * 7919) % 11) / 11 * 3.6; cp.push(x, .3 + R() * top, -7 - (b % 3)); const k = R(), v = .25 + R() * .6; cc.push(...(k > .82 ? [.55 * v, .7 * v, 1 * v] : [1 * v, .7 * v, .36 * v])) }
  const city = dots(cp, cc, 95, { fog: .03, tw: .5 }); scene.add(city);
  /* the buyer: a seated figure modelled as a surface, then drawn as light */
  const smin = (a, b, k) => { const h = clamp(.5 + .5 * (b - a) / k); return mix(b, a, h) - k * h * (1 - h) }, V = (x, y, z) => [x, y, z];
  const ell = (p, c, s) => { const q = [(p[0] - c[0]) / s[0], (p[1] - c[1]) / s[1], (p[2] - c[2]) / s[2]]; return (Math.hypot(...q) - 1) * Math.min(...s) };
  const cap = (p, a, b, r1, r2) => { const ba = b.map((v, i) => v - a[i]), pa = p.map((v, i) => v - a[i]), h = clamp((pa[0] * ba[0] + pa[1] * ba[1] + pa[2] * ba[2]) / (ba[0] ** 2 + ba[1] ** 2 + ba[2] ** 2)); return Math.hypot(pa[0] - ba[0] * h, pa[1] - ba[1] * h, pa[2] - ba[2] * h) - mix(r1, r2, h) };
  const body = p => { const q = [Math.abs(p[0]), p[1], p[2]];
    let d = smin(ell(p, V(0, 1.565, .015), [.088, .122, .105]), ell(p, V(0, 1.5, .045), [.062, .075, .07]), .05); 
    d = smin(d, ell(q, V(.09, 1.545, .0), [.014, .032, .02]), .012);
    d = smin(d, cap(p, V(0, 1.27, -.03), V(0, 1.45, .01), .058, .05), .045);
    let t = smin(ell(p, V(0, 1.12, -.03), [.2, .23, .12]), ell(p, V(0, .88, -.03), [.165, .25, .125]), .1); t = smin(t, cap(q, V(.05, 1.3, -.03), V(.185, 1.245, -.03), .055, .068), .07);
    let arm = smin(cap(q, V(.215, 1.21, -.03), V(.29, .96, .1), .062, .05), cap(q, V(.29, .95, .1), V(.09, .895, .42), .047, .034), .04); arm = smin(arm, ell(q, V(.055, .9, .455), [.05, .03, .055]), .03);
    return smin(smin(d, t, .05), arm, .03) };
  const N = SMALL ? 13000 : 24000, bp = [], bc = [], bd = []; const L1 = new T.Vector3(.25, .95, .35).normalize(), L2 = new T.Vector3(-.75, .25, -.45).normalize(), nn = new T.Vector3();
  for (let i = 0, guard = 0; i < N && guard < N * 4; guard++) { let p = R() < .3 ? [sym() * .13, 1.42 + R() * .3, sym() * .15] : [sym() * .36, .72 + R() * .72, -.18 + R() * .7]; let ok = false;
    for (let s = 0; s < 7; s++) { const d = body(p), e = .004; nn.set(body([p[0] + e, p[1], p[2]]) - d, body([p[0], p[1] + e, p[2]]) - d, body([p[0], p[1], p[2] + e]) - d).normalize(); p = [p[0] - nn.x * d, p[1] - nn.y * d, p[2] - nn.z * d]; if (Math.abs(d) < .0015) { ok = true; break } }
    if (!ok || p[1] < .7) continue; i++; const key = Math.max(0, nn.dot(L1)), rm = Math.max(0, nn.dot(L2)), v = .05 + key ** 1.6 * .8, b = rm ** 1.8 * .75; bp.push(...p); bd.push(nn.x, nn.y, nn.z); bc.push(v + b * .35, v * .74 + b * .58, v * .44 + b) }
  const buyer = dots(bp, bc, SMALL ? 9 : 8.5, { dir: bd, fog: .055 }); buyer.position.z = -.25; scene.add(buyer);
  const doubts = [[-.05, 1.6, -.18, EMBER], [.07, 1.17, -.16, EMBER], [-.08, 1.0, -.16, GOLD]].map(([x, y, z, c]) => { const g = glow(c, .3, 0); g.position.set(x, y, z); scene.add(g); return g });
  /* the interest line: it runs the length of the table, and from the side it is the chart in your report */
  const lv = [[8.4, .4], [7.4, .46], [6.3, .42], [5.3, .6], [4.3, .2], [3.4, .34], [2.5, .62], [1.6, .72], [.75, .95]], curve = new T.CatmullRomCurve3(lv.map(([z, v]) => new T.Vector3(Math.sin(z * 1.1) * .1, .98 + v * 1.15, z)));
  const SEG = 260, tube = new T.TubeGeometry(curve, SEG, .016, 8), cols = [], a = new T.Color(GOLD), e = new T.Color(EMBER), s = new T.Color(SAGE); const pa = tube.attributes.position; for (let i = 0; i < pa.count; i++) { const z = pa.getZ(i), c = a.clone().lerp(e, Math.exp(-((z - 4.3) ** 2) * 1.3)).lerp(s, clamp((2.1 - z) / 1.1)); cols.push(c.r, c.g, c.b) } tube.setAttribute('color', new T.Float32BufferAttribute(cols, 3));
  const line = new T.Mesh(tube, new T.MeshBasicMaterial({ vertexColors: true, fog: false, toneMapped: false })); scene.add(line); const tip = glow(GOLD, .55, 0), low = glow(EMBER, .7, 0), high = glow(SAGE, .8, 0); low.position.copy(curve.getPoint(.5)); high.position.copy(curve.getPoint(1)); scene.add(tip, low, high);
  const tl = new T.PointLight(GOLD, 0, 3, 1.8); scene.add(tl);
  return {
    pts: [buyer, city],
    /* p, camera, target, field of view */
    cam: [[0, 0, 1.72, 11.6, 0, 1.28, 0, 34], [.2, .1, 1.62, 5.2, 0, 1.28, 0, 32], [.36, -.45, 1.46, 1.75, 0, 1.3, -.25, 36], [.46, .42, 1.42, 1.7, 0, 1.26, -.25, 38], [.6, 1.5, 1.95, 6.6, 0, 1.35, 2.4, 42], [.78, 5.6, 1.95, 5.2, 0, 1.45, 4.1, 42], [.9, 8.8, 1.8, 3.6, 0, 1.4, 3.6, 40], [1, 9.3, 1.8, 3.4, 0, 1.4, 3.4, 40]],
    marks: [[doubts[0], .3, .5], [doubts[1], .33, .5], [doubts[2], .36, .5], [low, .8, 1.1], [high, .84, 1.1]],
    tick(p, t) {
      const open = span(p, .24, .38) * (1 - span(p, .5, .6)); buyer.material.uniforms.uLoose.value = open * .13; doubts.forEach((d, i) => { d.material.opacity = open * (.75 + .25 * Math.sin(t * 2 + i * 2)); d.scale.setScalar(.2 + open * .16) });
      const k = span(p, .5, .8); tube.setDrawRange(0, Math.floor(k * SEG) * 48); line.visible = k > .002; const at = curve.getPoint(clamp(k)); tip.position.copy(at); tip.material.opacity = k > .002 && k < .995 ? .95 : 0; tl.position.copy(at); tl.intensity = k > .002 ? 2.4 : 0;
      low.material.opacity = span(p, .78, .84); high.material.opacity = span(p, .82, .9); spot.intensity = 90 + Math.sin(t * .7) * 3 }
  }
}

/* ================= the city ================= */
function sheet(lines, o) { const c = document.createElement('canvas'); c.width = 900; c.height = 640; const g = c.getContext('2d'); g.fillStyle = o.bg; g.beginPath(); g.roundRect(0, 0, 900, 640, 34); g.fill(); g.strokeStyle = o.edge; g.lineWidth = 6; g.beginPath(); g.roundRect(3, 3, 894, 634, 32); g.stroke(); g.fillStyle = o.edge; g.font = '500 30px Geist, system-ui, sans-serif'; g.fillText(o.top, 60, 84);
  g.font = '400 48px Geist, system-ui, sans-serif'; lines.forEach((l, i) => { const y = 180 + i * 72, cut = l.startsWith('~'), s = cut ? l.slice(1) : l; g.fillStyle = cut ? '#f2895a' : o.ink; g.fillText(s, 60, y); if (cut) { g.fillRect(56, y - 17, g.measureText(s).width + 8, 4) } });
  const x = new T.CanvasTexture(c); x.colorSpace = T.SRGBColorSpace; x.anisotropy = 4; return x }
function cityFilm(scene) {
  scene.fog = new T.FogExp2(INK, .021);
  scene.add(new T.HemisphereLight(0x8b9cc0, 0x3a2614, 1.5)); const moon = new T.DirectionalLight(0x9fb6dd, 1.6); moon.position.set(-6, 9, -4); scene.add(moon);
  const G = SMALL ? 30 : 40, list = [], hero = { x: 7.2, z: -5.4 };
  for (let i = -G; i <= G; i++) for (let j = -G; j <= G; j++) { if (i % 6 === 0 || j % 5 === 0) continue; const x = i * .8 + sym() * .08, z = j * .8 + sym() * .08, d = Math.hypot(x, z); if (d > G * .8 || Math.hypot(x - hero.x, z - hero.z) < 1.05 || R() < .06) continue; const near = Math.hypot(x - hero.x, z - hero.z - 2.2), h = Math.min(near < 6 ? .35 + R() * .75 : 9, .3 + R() ** 2.2 * (4.6 * Math.exp(-(((d - 1) / 11) ** 2)) + .9)); list.push({ x, z, h, w: .28 + R() * .16, l: .28 + R() * .16, fit: R() < .035 ? 1 : 0 }) }
  list.push({ x: hero.x, z: hero.z, h: 1.7, w: .42, l: .42, fit: 1, hero: 1 });
  const bm = new T.InstancedMesh(new T.BoxGeometry(1, 1, 1), new T.MeshStandardMaterial({ color: 0x2a303d, roughness: .6, metalness: .2 }), list.length), m = new T.Matrix4(); list.forEach((b, i) => { m.makeScale(b.w * 2, b.h, b.l * 2); m.setPosition(b.x, b.h / 2, b.z); bm.setMatrixAt(i, m) }); scene.add(bm); bm.frustumCulled = false;
  const gp = new T.Mesh(new T.CircleGeometry(60, 48), new T.MeshStandardMaterial({ color: 0x0d0d0f, roughness: .9 })); gp.rotation.x = -Math.PI / 2; scene.add(gp);
  for (const [x, z, k, c, o] of [[4, -34, 60, 0xd9833f, .6], [-26, -26, 50, 0x3f63a0, .55], [30, -18, 46, 0x9a5a30, .5]]) { const g = glow(c, k, o); g.scale.y = k * .34; g.position.set(x, 3, z); g.renderOrder = -1; scene.add(g) }
  const P = [], C = [], F = []; for (const b of list) { const n = Math.ceil((SMALL ? 24 : 46) * (.5 + b.h) * (b.hero ? 3 : 1)); for (let k = 0; k < n; k++) { const s = Math.floor(R() * 4), u = (Math.floor(R() * 5) / 4 - .5) * 1.7, y = (Math.floor(R() * b.h / .13) + .5) * .13; if (y > b.h - .03) continue; const e = .012; P.push(b.x + (s < 2 ? (s ? 1 : -1) * (b.w + e) : u * b.w), y, b.z + (s < 2 ? u * b.l : (s === 2 ? 1 : -1) * (b.l + e))); const v = .6 + R() * 1.3; C.push(...(R() > .78 ? [.5 * v, .66 * v, 1 * v] : [1 * v, .72 * v, .42 * v])); F.push(b.fit) } }
  /* cars along the avenues */
  for (let i = 0; i < (SMALL ? 700 : 1500); i++) { const v = Math.round(sym() * (G / 6)) * 6 * .8, u = sym() * G * .75, side = R() > .5; P.push(side ? v + .1 : u, .04, side ? u : Math.round(sym() * (G / 5)) * 5 * .8 + .1); const red = R() > .5; C.push(...(red ? [1.5, .4, .2] : [1.6, 1.4, 1])); F.push(0) }
  const win = dots(P, C, SMALL ? 92 : 84, { fit: F, fog: .021, tw: .18 }); scene.add(win);
  const ring = new T.Mesh(new T.RingGeometry(.985, 1, 128), new T.MeshBasicMaterial({ color: GOLD, transparent: true, opacity: 0, blending: T.AdditiveBlending, side: T.DoubleSide, depthWrite: false })); ring.rotation.x = -Math.PI / 2; ring.position.y = .06; scene.add(ring);
  const beam = glow(GOLD, 1, 0); beam.scale.set(.55, 15, 1); beam.position.set(hero.x, 6, hero.z); scene.add(beam); const hg = glow(GOLD, 2.4, 0); hg.position.set(hero.x, 1.8, hero.z); scene.add(hg);
  let ord = 5; const opts = { bg: '#1b1814', ink: '#cfc6b9' }, paper = (tex) => { const o = new T.Mesh(new T.PlaneGeometry(1.8, 1.28), new T.MeshBasicMaterial({ map: tex, transparent: true, opacity: 0, side: T.DoubleSide, fog: false, toneMapped: false, depthTest: false }));  o.renderOrder = ++ord; scene.add(o); return o };
  let papers = [];
  const make = () => { papers.forEach(o => scene.remove(o)); papers = [paper(sheet(['Hi Meera,', '~We are a leading provider', '~of premium kitchens with', '~hundreds of happy clients.'], { ...opts, edge: '#f2895a', top: 'Draft 1 · scored 4' })), paper(sheet(['Hi Meera,', 'We fit kitchens in 21 days', '~and would love to connect', '~at your convenience.'], { ...opts, edge: '#d9a85f', top: 'Draft 2 · scored 6' })), paper(sheet(['Hi Meera,', 'Two kitchens before March', 'guests is tight. We take 21', 'days. Want one fixed price', 'for both?'], { bg: '#f3ecdf', ink: '#1c1813', edge: '#5f9279', top: 'Draft 3 · ready for you' }))] };
  make(); document.fonts && document.fonts.ready.then(make);
  const base = new T.Vector3(hero.x, 3.05, hero.z);
  return {
    pts: [win],
    cam: [[0, -13, 9.5, 19, 0, .8, 0, 38], [.2, -4, 10.5, 15.5, 0, .3, -1, 40], [.42, 3.5, 8.6, 9.5, 3, .2, -2.5, 42], [.58, 6.2, 4.1, .8, hero.x, 2.1, hero.z, 42], [.7, hero.x - .6, 3.5, hero.z + 4.7, hero.x, 3.0, hero.z, 40], [1, hero.x + .2, 3.25, hero.z + 4.2, hero.x, 3.02, hero.z, 38]],
    marks: [[hg, .5, .62]],
    tick(p, t) {
      const s = span(p, .2, .46); win.material.uniforms.uScan.value = p < .19 ? -1 : s * G * .95; ring.scale.setScalar(.01 + s * G * .95); ring.material.opacity = s > .01 && s < .99 ? .75 : 0;
      const f = span(p, .42, .54); beam.material.opacity = f * .8 * (1 - span(p, .6, .7)); hg.material.opacity = f * (1 - .75 * span(p, .62, .72)) * (.8 + .2 * Math.sin(t * 2));
      const A = .64, step = .115; papers.forEach((o, i) => { const inn = span(p, A + i * step, A + i * step + .07), out = i < 2 ? span(p, A + (i + 1) * step - .015, A + (i + 1) * step + .1) : 0; o.position.set(base.x + (1 - inn) * 1.7 + out * .25, base.y + Math.sin(t * .8 + i) * .018 - out * 1.5, base.z + i * .06 - out * 1.6); o.rotation.set(-out * 1.1, (1 - inn) * -.9 + out * .2, out * .3 + Math.sin(t * .5) * .008); o.material.opacity = inn * (1 - out); o.visible = o.material.opacity > .01 }) }
  }
}

/* ================= player ================= */
function start() {
  const stage = box.querySelector('.stage3d'), cv = box.querySelector('canvas'), chs = [...box.querySelectorAll('.ch3d')], labels = [...box.querySelectorAll('.mk')], bar = box.querySelector('.bar3d i');
  let ren; try { ren = new T.WebGLRenderer({ canvas: cv, antialias: !SMALL, powerPreference: 'high-performance' }) } catch (e) { return }
  box.classList.add('on'); if (RM) box.classList.add('still');
  const scene = new T.Scene(), cam = new T.PerspectiveCamera(38, 1, .05, 90); ren.setClearColor(INK, 1); ren.toneMapping = T.ACESFilmicToneMapping; ren.toneMappingExposure = 1.15; const film = box.dataset.film === 'city' ? cityFilm(scene) : room(scene); let W = 0, H = 0, p = 0, goal = 0, vis = true, mx = 0, my = 0, sx = 0, sy = 0, hold = null; const look = new T.Vector3(), v = new T.Vector3();
  function size() { const w = stage.clientWidth, h = stage.clientHeight; if (w === W && Math.abs(h - H) < 90 && W) return; W = w; H = h; const pr = Math.min(devicePixelRatio || 1, 1.5); ren.setPixelRatio(pr); ren.setSize(w, h, false); cam.aspect = w / h; film.pts.forEach(o => o.material.uniforms.uPx.value = pr * h / 900 * (SMALL ? 1.15 : 1)) }
  function read() { const r = box.getBoundingClientRect(); goal = RM ? 0 : clamp(-r.top / Math.max(1, r.height - stage.clientHeight)); vis = r.bottom > 0 && r.top < innerHeight }
  function draw(t) {
    const K = film.cam; let i = 0; while (i < K.length - 2 && p > K[i + 1][0]) i++; const k0 = K[Math.max(0, i - 1)], a = K[i], b = K[i + 1], k3 = K[Math.min(K.length - 1, i + 2)], u = clamp((p - a[0]) / (b[0] - a[0]));
    /* smooth path through every key: no stops, no jolts */
    const at = n => { const d = b[0] - a[0], m0 = i ? (b[n] - k0[n]) / (b[0] - k0[0]) * d : 0, m1 = i < K.length - 2 ? (k3[n] - a[n]) / (k3[0] - a[0]) * d : 0, u2 = u * u, u3 = u2 * u; return (2 * u3 - 3 * u2 + 1) * a[n] + (u3 - 2 * u2 + u) * m0 + (-2 * u3 + 3 * u2) * b[n] + (u3 - u2) * m1 };
    const tall = cam.aspect < 1; cam.position.set(at(1) + sx * .12, at(2) + sy * .06, at(3)); look.set(at(4), at(5), at(6)); if (tall) { const f = mix(1.12, 1, clamp(cam.aspect)); cam.position.sub(look).multiplyScalar(f * (box.dataset.film === 'city' ? (p > .6 ? 1.3 : 1.05) : mix(1.05, 1.75, span(p, .62, .8)))).add(look) }
    cam.lookAt(look); cam.fov = clamp(tall ? at(7) * 1.32 : at(7), 20, 62); /* text sits low on phones and left on laptops, so shift the picture away from it */
    cam.setViewOffset(W, H, tall ? 0 : -W * .13, tall ? H * .13 : 0, W, H); cam.updateProjectionMatrix();
    film.tick(p, t); film.pts.forEach(o => o.material.uniforms.uT.value = t); ren.render(scene, cam);
    chs.forEach(c => { const f = +c.dataset.a, e = +c.dataset.b, o = Math.min(f <= 0 ? 1 : clamp((p - f) / .035), e >= 1 ? 1 : clamp((e - p) / .035)); c.style.opacity = o; c.style.transform = `translateY(${(1 - o) * (p < (f + e) / 2 ? 26 : -26)}px)`; c.style.visibility = o < .02 ? 'hidden' : '' });
    labels.forEach((l, j) => { const q = film.marks[j]; if (!q) return; const o = clamp((p - q[1]) / .03) * clamp((q[2] - p) / .03); l.style.opacity = o; if (o) { v.copy(q[0].position).project(cam); const x = clamp((v.x * .5 + .5) * W, 12, W - 34 - (l.dataset.w = l.dataset.w || l.offsetWidth)), y = clamp((-v.y * .5 + .5) * H, 70, H - 60); l.style.transform = `translate(${x}px,${y}px)` } });
    if (bar) bar.style.transform = `scaleX(${p})`
  }
  addEventListener('scroll', read, { passive: true }); addEventListener('resize', () => { size(); read() }); if (matchMedia('(pointer:fine)').matches) stage.addEventListener('pointermove', e => { mx = e.clientX / W * 2 - 1; my = 1 - e.clientY / H * 2 });
  size(); read(); p = goal; let last = 0;
  function loop(now) { requestAnimationFrame(loop); if (hold !== null || !vis || document.hidden || !box.offsetParent) return; const dt = Math.min(.05, (now - last) / 1000); last = now; const k = 1 - Math.exp(-dt * 7); p += (goal - p) * k; if (Math.abs(goal - p) < .0002) p = goal; sx += (mx - sx) * k * .4; sy += (my - sy) * k * .4; draw(RM ? 1 : now / 1000) }
  draw(1); requestAnimationFrame(loop); if (RM) return;
  window.__film = { set(x, t = 1) { hold = 1; p = x; size(); draw(t) }, free() { hold = null } };
}
if (box) start();
