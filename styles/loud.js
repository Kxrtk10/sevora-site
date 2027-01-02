/* LOUD. A supercar with a job to do: arrive, smash through boring websites, show its work, run the night shift, take off, and come straight at you. */
import { showing, BASE, enquiry, clamp, lerp, ease, span, visit } from './core.js';
import { WORDS } from './words.js';
const SHOW = showing('loud'), T0 = WORDS.loud;
import { makeCar, studio } from './car.js';
import { finish } from './finish.js';
import { nightStreet, merge } from './night.js';
import { G as GLYPH, CAP } from './letters.js';
export const fonts = ['800 80px "Archivo X"', '650 20px "Anek Latin"'];
export const needs3D = true;
export const len = [1450, 1350];
export const tailTone = { bar: '#1a1160', ctabg: '#1a1160', ctaink: '#fff' };

const C = { ink: '#1a1160', pink: '#ff3f8e', sun: '#ffc21a', leaf: '#19c37d', sky: '#37b6ff', white: '#ffffff', red: '#ff5a2b', day: '#a9dbf5', night: '#1f1579' };
const CHAPS = [
  { w: 'SEVORA', wc: C.pink, a: -1, b: .11, t: 'AI that does the boring stuff. Websites that go hard. Apps we built ourselves.', btn: '<button type="button" class="lbtn" data-honk>Start the engine</button>' },
  { w: 'BORING', wc: C.white, a: .15, b: .305, t: 'Missed calls. Websites from 2009. Paperwork at midnight. It’s giving… no. So we drive through it.', btn: `<a class="lbtn" href="${BASE}agents.html">How we do it</a>` },
  { w: 'FRESH', wc: C.white, a: .345, b: .53, t: '', id: 1, btn: `<a class="lbtn openit" href="${BASE}work.html">Open it</a>` },
  { w: '2 AM', wc: C.sky, cc: '#fff', a: .575, b: .715, t: 'A customer calls. Our AI helper picks up. You? Asleep, as you should be.', btn: `<a class="lbtn" href="${BASE}demos/voice.html">Hear the call</a>` },
  { w: 'EASY!', wc: C.pink, a: .755, b: .895, t: 'Tell us what’s annoying you. We build the fix. Then we actually stay. Green flag behaviour.', btn: '' },
  { w: 'NEXT?', wc: C.sun, cc: '#fff', a: .925, b: 1.2, t: 'The world changes every five minutes. We don’t. Your constant in an evolving world.', btn: '' }
];
const STICKERS = [
  ['round', C.sun, '12<small>AI demos to try</small>', 4, 6, -8], ['', C.leaf, 'Do not disturb.<br>AI is on it.', 26, 2, 5], ['', C.sky, 'Small business.<br>Big nerve.', 53, 8, -6],
  ['hex', '', '<img src="media/brand/sevora-icon-512.png" alt="SEVORA" width="132" height="132" style="border-radius:28px" loading="lazy">', 77, 3, 9],
  ['', C.white, 'ClinicFlow<small>for clinics</small>', 6, 46, 6], ['', C.sun, 'Astra<small>for students</small>', 36, 40, -4], ['', C.red, 'FuelFlow<small>food and mood</small>', 58, 50, 4],
  ['round', C.leaf, 'It’s not a phase,<br>it’s automation', 78, 58, -10], ['', C.sky, 'Your constant in an<br>evolving world', 24, 74, -7]
];

const SPOTS = [[2, 0], [44, 3], [50, 17], [8, 27], [40, 34], [2, 52], [46, 55], [4, 74], [58, 80]];   // where the stickers sit on a phone

export function tail({ small }) { return `<section class="wall"><h2>Peel one.<br>Throw it.</h2><div class="board">${STICKERS.map(([k, bg, t, x, y, r], i) => { if (small) [x, y] = SPOTS[i]; return `<div class="stk ${k}" data-r="${r}" style="left:${x}%;top:${y}%;${bg ? `background:${bg}` : ''}">${t.includes('<img') ? t : `<div>${t}</div>`}</div>`; }).join('')}</div>
    <div class="lform" id="talk"><div><h3>Your turn</h3><p>Tell us what you need, in your own words. A person replies within one working day.</p><p><a href="https://wa.me/919849013025?text=Hi%20SEVORA.%20I%20saw%20the%20Loud%20SEVORA%20site." target="_blank" rel="noopener">Or message us on WhatsApp</a></p></div>${enquiry('loud', 'Send it')}</div></section>`; }
export const wire = root => stickers(root);

const rnd0 = n => { const x = Math.sin(n * 53.7 + 1.3) * 43758.5; return x - Math.floor(x); };
export function scene(el, { THREE, small }) {
  el.innerHTML = `<div class="lsky"></div>${''}<canvas class="lcv"></canvas>
    <div class="chat" aria-label="Example of a call">${['Hi, my tooth is killing me. Are you open?', 'I’m the clinic’s AI helper, I’m always up. Is there any swelling or fever?', 'No, just pain.', 'The dentist can see you at 9:30. Shall I book it?'].map(x => `<p>${x}</p>`).join('')}</div>
    ${CHAPS.map(c => `<div class="cap" ${c.cc ? `style="--cc:${c.cc}"` : ''}><p ${c.id ? 'class="pick3"' : ''}>${c.t || 'AI, websites, apps. All us. Spin through.'}</p>${c.btn}</div>`).join('')}`;
  const cv = el.querySelector('.lcv'), sky = el.querySelector('.lsky'), words = [...el.querySelectorAll('.word')], caps = [...el.querySelectorAll('.cap')], msgs = [...el.querySelectorAll('.chat p')], pickT = el.querySelector('.pick3'), openit = el.querySelector('.openit');

  /* the engine: made on the spot, only ever on a tap */
  let ac;
  function honk() {
    bump = .8;
    try {
      ac ||= new (window.AudioContext || window.webkitAudioContext)(); ac.resume(); const t = ac.currentTime, out = ac.createGain(), lp = ac.createBiquadFilter(), sh = ac.createWaveShaper();
      const cu = new Float32Array(256); for (let i = 0; i < 256; i++) cu[i] = Math.tanh((i / 128 - 1) * 3.2); sh.curve = cu; lp.type = 'lowpass'; lp.Q.value = 3;
      [[0, 500], [.28, 2600], [.5, 900], [.68, 3600], [1.25, 700], [1.9, 300]].forEach(([a, f]) => lp.frequency.linearRampToValueAtTime(f, t + a));
      out.gain.setValueAtTime(0, t); out.gain.linearRampToValueAtTime(.13, t + .06); out.gain.setValueAtTime(.13, t + 1.1); out.gain.linearRampToValueAtTime(0, t + 1.9); sh.connect(lp).connect(out).connect(ac.destination);
      [1, 1.5, 2.01, 3].forEach((m, n) => { const o = ac.createOscillator(), g = ac.createGain(); o.type = 'sawtooth'; g.gain.value = [.5, .3, .28, .16][n]; [[0, 58], [.28, 205], [.46, 120], [.7, 290], [1.15, 170], [1.9, 62]].forEach(([a, f], k) => k ? o.frequency.linearRampToValueAtTime(f * m, t + a) : o.frequency.setValueAtTime(f * m, t)); o.connect(g).connect(sh); o.start(t); o.stop(t + 1.95); });
    } catch (e) {}
  }
  el.addEventListener('click', e => { if (e.target.closest('[data-honk]')) honk(); });

  /* ---------- paint shop: every panel is drawn here, no image files ---------- */
  const paint = (w, h, draw) => { const c = document.createElement('canvas'); c.width = w; c.height = h; draw(c.getContext('2d'), w, h); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; return t; };
  const scallop = (g, x, y, n, r, col, dx, dy) => { g.fillStyle = col; for (let i = 0; i < n; i++) { g.beginPath(); g.arc(x + dx * i, y + dy * i, r, 0, 7); g.fill(); g.lineWidth = 5; g.strokeStyle = C.ink; g.stroke(); } };
  const lotus = (g, x, y, s, a = C.pink, b = C.white) => { g.save(); g.translate(x, y); g.scale(s, s); g.lineWidth = 3 / s + 2; g.strokeStyle = C.ink;
    for (const r of [-1.25, 1.25, -.85, .85, -.42, .42, 0]) { g.save(); g.rotate(r); g.beginPath(); g.moveTo(0, 0); g.bezierCurveTo(-26, -34, -14, -72, 0, -90); g.bezierCurveTo(14, -72, 26, -34, 0, 0); g.fillStyle = Math.abs(r) > 1 ? b : a; g.fill(); g.stroke(); g.restore(); } g.restore(); };
  const rays = (g, x, y, R, n, a, b) => { for (let i = 0; i < n; i++) { g.beginPath(); g.moveTo(x, y); g.arc(x, y, R, i * 2 * Math.PI / n, (i + 1) * 2 * Math.PI / n); g.fillStyle = i % 2 ? a : b; g.fill(); } };
  const big = (g, t, x, y, s, col, sh = C.ink) => { g.font = `400 ${s}px Modak`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.lineJoin = 'round'; g.lineWidth = s * .16; g.strokeStyle = sh; g.strokeText(t, x + s * .03, y + s * .05); g.fillStyle = col; g.fillText(t, x, y); };

  /* ---------- the car ---------- */
  const r = new THREE.WebGLRenderer({ canvas: cv, alpha: true, antialias: true }); r.outputColorSpace = THREE.SRGBColorSpace;
  const sc = new THREE.Scene(), ST = nightStreet(THREE, { mono: false, small, font: '800 118px "Archivo X"', signs: [{ x: 0, y: 10.6, z: -23, w: 15, t: '2 AM', fill: '800 222px "Archivo X"', c: '#2fc4ff', c2: '#ff4f9e' }, { b: 0, u: .5, y: 3.0, w: 2.6, t: 'DENTAL', c: '#ff5a9a' }, { b: 1, u: .5, y: 3.0, w: 2.4, t: 'CHAI', c: '#ffb52e' }, { b: 2, u: .3, y: 3.0, w: 2.4, t: 'BOOKS', c: '#38d0ff' }, { b: 3, u: .5, y: 3.0, w: 2.5, t: 'PEARLS', c: '#b07bff' }, { b: 4, u: .5, y: 3.0, w: 2.5, t: 'BIRYANI', c: '#ff8a3c' }, { b: 5, u: .7, y: 3.0, w: 2.4, t: 'GYM', c: '#2dffa6' }, { b: 7, u: .5, y: 3.0, w: 2.5, t: 'BANGLES', c: '#ff5a9a' }, { b: 1, u: .1, y: 4.9, w: .55, t: 'OPEN', tall: 1, c: '#2dffa6', out: .5 }, { b: 6, u: .88, y: 5.0, w: .6, t: 'HOTEL', tall: 1, c: '#ff4f9e', out: .5 }] }), cam = new THREE.PerspectiveCamera(32, 1, .2, 260), refl = studio(THREE, r); sc.environment = refl;
  const hemi = new THREE.HemisphereLight('#ffffff', '#ffd9b0', 1.5); sc.add(hemi); const sun = new THREE.DirectionalLight('#ffffff', 1.6); sun.position.set(4, 9, 9); sc.add(sun);
  const lam = (o) => new THREE.MeshLambertMaterial({ ...(typeof o === 'string' ? { color: o } : { map: o }) });
  const inkM = new THREE.MeshBasicMaterial({ color: C.ink, side: THREE.BackSide });
  const M0 = makeCar(THREE, { small }), truck = M0.car, body = M0.body, wheels = M0.wheels; truck.scale.setScalar(1.1);
  const soft = paint(256, 128, (g, w, h) => { const q = g.createRadialGradient(w / 2, h / 2, 4, w / 2, h / 2, h / 2); q.addColorStop(0, 'rgba(10,4,40,.85)'); q.addColorStop(.62, 'rgba(10,4,40,.6)'); q.addColorStop(1, 'rgba(10,4,40,0)'); g.setTransform(2, 0, 0, 1, -w / 2, 0); g.fillStyle = q; g.fillRect(0, 0, w, h); });
  const shadow = new THREE.Mesh(new THREE.PlaneGeometry(7.6, 3.5), new THREE.MeshBasicMaterial({ map: soft, transparent: true, depthWrite: false })); shadow.rotation.x = -Math.PI / 2; shadow.position.y = .015; truck.add(shadow);
  const lv = 'varying vec2 u; varying vec3 n,e; void main(){ u=uv; n=normalMatrix*normal; vec4 v=modelViewMatrix*vec4(position,1.); e=-v.xyz; gl_Position=projectionMatrix*v; }', addOn = { transparent: true, depthWrite: false, side: THREE.DoubleSide, blending: THREE.CustomBlending, blendSrc: THREE.SrcAlphaFactor, blendDst: THREE.OneFactor, blendSrcAlpha: THREE.ZeroFactor, blendDstAlpha: THREE.OneFactor };
  const beamM = ST.mat(lv, 'varying vec2 u; varying vec3 n,e; uniform float op; void main(){ float f=pow(abs(dot(normalize(n),normalize(e))),2.2); float k=clamp(u.y,0.,1.); gl_FragColor=vec4(vec3(1.,.86,.60)*f*(pow(k,2.6)*.9+.05*k)*op,1.); }', { u: { op: { value: 0 } }, m: addOn });
  const beams = [-.86, .86].map(z => { const g = new THREE.ConeGeometry(1.15, 8, 40, 1, true); g.translate(0, -4, 0); const m = new THREE.Mesh(g, beamM); m.rotation.z = Math.PI / 2 - .05; m.position.set(2.8, .66, z); body.add(m); return m; });
  const dashes = [...Array(14).keys()].map(i => { const m = new THREE.Mesh(new THREE.BoxGeometry(1.1, .02, .16), new THREE.MeshBasicMaterial({ color: '#ffffff' })); m.position.set(i * 2.4 - 16, 0, 1.95); sc.add(m); return m; });
  // tyre smoke behind the back wheels, and two trails of light at night
  const puffs = [...Array(small ? 14 : 26).keys()].map(i => { const m = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), ST.mat('varying vec2 u; uniform float sc; void main(){ u=uv*2.-1.; vec4 v=modelViewMatrix*vec4(0.,0.,0.,1.); v.xy+=position.xy*sc; gl_Position=projectionMatrix*v; }', 'varying vec2 u; uniform float op,sd; uniform vec3 tint; void main(){ float r=length(u); vec2 q=u*.16+vec2(sd*3.7,sd*1.9-t*.05); float n=texture2D(nz,q).r*.7+texture2D(nz,q*2.7+.3).g*.45; float a=smoothstep(1.,.1,r+(n-.5)*.9); float l=texture2D(nz,q+vec2(-.018,.03)).r-texture2D(nz,q).r; vec3 c=mix(tint*.72,vec3(1.),clamp(.55+u.y*.45+l*2.4,0.,1.)); gl_FragColor=OUT(vec4(c*(.55+.45*c),a*a*op)); }', { u: { op: { value: 0 }, sd: { value: rnd0(i) }, sc: { value: 1 }, tint: { value: new THREE.Color('#fff') } }, m: { transparent: true, depthWrite: false } })); m.renderOrder = 7; m.userData = { o: (i >> 1) / (small ? 7 : 13), z: i % 2 ? 1 : -1 }; body.add(m); return m; });
  const trailM = ST.mat(lv, 'varying vec2 u; varying vec3 n,e; uniform float op; void main(){ float y=abs(u.y-.5)*2.; gl_FragColor=vec4(vec3(1.,.08,.16)*(exp(-y*y*9.)+.35*exp(-y*y*80.))*pow(clamp(u.x,0.,1.),2.2)*op*1.6,1.); }', { u: { op: { value: 0 } }, m: addOn }), trails = [-.8, .8].map(z => { const m = new THREE.Mesh(new THREE.PlaneGeometry(10, .34), trailM); m.position.set(-8, .95, z); body.add(m); return m; });

  /* ---------- the delivery: six screens on a ring ---------- */
  const ring = new THREE.Group(); sc.add(ring);
  const load = new THREE.TextureLoader();
  const cards = SHOW.map((x, i) => {
    const t = load.load(x.img); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4;
    const f = new THREE.MeshBasicMaterial({ map: t }), e = new THREE.MeshStandardMaterial({ color: '#0b0a14', roughness: .22, metalness: .7 });
    const m = new THREE.Mesh(new THREE.BoxGeometry(3, 1.9, .12), [e, e, e, e, f, f]);
    m.add(new THREE.Mesh(new THREE.BoxGeometry(3.12, 2.02, .11), e), new THREE.Mesh(new THREE.BoxGeometry(3.17, 2.07, .035), new THREE.MeshBasicMaterial({ color: new THREE.Color([C.pink, C.sun, C.sky][i % 3]).multiplyScalar(1.25) }))); m.userData.i = i; ring.add(m); return m;
  });


  /* ---------- set pieces ---------- */
  const road = new THREE.Group(); sc.add(road);
  // forty-eight identical, boring websites
  const dull = paint(512, 406, (g, w, h) => { const q = g.createLinearGradient(0, 0, 0, h); q.addColorStop(0, '#dfe2e7'); q.addColorStop(1, '#c6cad2'); g.fillStyle = q; g.fillRect(0, 0, w, h); g.fillStyle = '#8e949f'; g.fillRect(0, 0, w, 54); g.fillStyle = '#f1f2f5'; g.fillRect(96, 14, 330, 26); ['#b9bec8', '#b9bec8', '#b9bec8'].forEach((c, i) => { g.fillStyle = c; g.beginPath(); g.arc(26 + i * 22, 27, 7, 0, 7); g.fill(); }); g.fillStyle = '#a3a9b5'; g.fillRect(34, 84, w - 68, 128); g.fillStyle = '#b4bac4'; g.beginPath(); g.moveTo(34, 212); g.lineTo(170, 120); g.lineTo(250, 180); g.lineTo(340, 110); g.lineTo(w - 34, 212); g.fill(); g.fillStyle = '#9aa0ac'; for (let c = 0; c < 3; c++) { g.fillRect(34 + c * 152, 236, 138, 60); g.fillRect(34 + c * 152, 310, 120, 9); g.fillRect(34 + c * 152, 330, 96, 9); g.fillRect(34 + c * 152, 350, 110, 9); } });
  dull.wrapS = dull.wrapT = THREE.ClampToEdgeWrapping; dull.repeat.set(1 / 1.06, 1 / .84); const bs = new THREE.Shape(), rr = .07; bs.moveTo(rr, 0); bs.lineTo(1.06 - rr, 0); bs.quadraticCurveTo(1.06, 0, 1.06, rr); bs.lineTo(1.06, .84 - rr); bs.quadraticCurveTo(1.06, .84, 1.06 - rr, .84); bs.lineTo(rr, .84); bs.quadraticCurveTo(0, .84, 0, .84 - rr); bs.lineTo(0, rr); bs.quadraticCurveTo(0, 0, rr, 0);
  const NB = small ? 42 : 70, dg = new THREE.ExtrudeGeometry(bs, { depth: .40, bevelEnabled: true, bevelSize: .0, bevelThickness: .03, bevelSegments: 2, curveSegments: 4 }); dg.translate(-.53, -.42, -.2); dg.rotateY(-Math.PI / 2); const bricks = new THREE.InstancedMesh(dg, [new THREE.MeshPhysicalMaterial({ map: dull, roughness: .42, clearcoat: .7, clearcoatRoughness: .15, envMapIntensity: .55 }), new THREE.MeshStandardMaterial({ color: '#6d727d', roughness: .38, metalness: .55 })], NB); bricks.frustumCulled = false; road.add(bricks);
  const NS = small ? 70 : 190, shards = new THREE.InstancedMesh(new THREE.TetrahedronGeometry(.075, 0), new THREE.MeshPhysicalMaterial({ color: '#dff2ff', roughness: .06, metalness: .1, clearcoat: 1, envMapIntensity: 2.2, transparent: true, opacity: .82 }), NS); shards.frustumCulled = false; road.add(shards);
  const rnd = n => { const x = Math.sin(n * 127.1) * 43758.5453; return x - Math.floor(x); }, B = [...Array(NB).keys()].map(i => { const c = NB / 7; return { y: .44 + Math.floor(i / c) * .87, z: (i % c - (c - 1) / 2) * 1.09, a: rnd(i), b: rnd(i + 90), c: rnd(i + 200) }; });
  const M4 = new THREE.Matrix4(), Q = new THREE.Quaternion(), E = new THREE.Euler(), V = new THREE.Vector3(), V1 = new THREE.Vector3(1, 1, 1);
  // a night city, with Charminar in it
  const city = new THREE.Group(); sc.add(city);
  city.add(ST.group); ST.U.on.value = .78;
  const wv = 'varying vec3 w,vN,vP; varying vec2 u; void main(){ u=uv; vP=position; vec4 m=modelMatrix*vec4(position,1.); w=m.xyz; vN=mat3(modelMatrix)*normal; gl_Position=projectionMatrix*viewMatrix*m; }';
  // Charminar: four great arches, two rows of small ones, four towers with balconies, all lit from below
  const char = new THREE.Group(); { const G = [], dark = [], put = (g, x = 0, y = 0, z = 0, L = G) => { g.deleteAttribute('uv'); L.push(g.translate(x, y, z)); }, ogee = (s, x, h, sp, top, rev) => { const a = [[x - h, 0], [x - h, sp]], b = [[x + h, sp], [x + h, 0]]; if (!rev) { s.moveTo(...a[0]); s.lineTo(...a[1]); s.bezierCurveTo(x - h, sp + (top - sp) * .55, x - h * .42, sp + (top - sp) * .80, x, top); s.bezierCurveTo(x + h * .42, sp + (top - sp) * .80, x + h, sp + (top - sp) * .55, ...b[0]); s.lineTo(...b[1]); } return s; };
    const side = (w, h, holes, d, y, z, bev = 0) => { const s = new THREE.Shape(); s.moveTo(-w, 0); s.lineTo(w, 0); s.lineTo(w, h); s.lineTo(-w, h); for (const q of holes) { const p = new THREE.Path(); ogee(p, ...q); s.holes.push(p); } for (let k = 0; k < 4; k++) { const g = new THREE.ExtrudeGeometry(s, { depth: d, bevelEnabled: !!bev, bevelSize: bev, bevelThickness: bev, bevelSegments: 1, curveSegments: 14 }); g.translate(0, y, z - d); g.rotateY(k * Math.PI / 2); put(g); } };
    const B1 = (w, h, d, x, y, z) => { for (let k = 0; k < 4; k++) { const g = new THREE.BoxGeometry(w, h, d); g.translate(x, y, z); g.rotateY(k * Math.PI / 2); put(g); } };
    side(2.0, 4.0, [[0, 1.16, 1.55, 3.05]], .55, 0, 2.1); side(1.55, 3.55, [[0, 1.22, 1.55, 3.16]], .10, 0, 2.2); side(1.30, 3.34, [[0, 1.19, 1.55, 3.10]], .07, 0, 2.27); // the great arch steps back in three layers
    B1(.10, 3.7, .12, -1.72, 1.85, 2.14); B1(.10, 3.7, .12, 1.72, 1.85, 2.14); [[.28, 3.86], [.44, 4.02], [.30, 4.14], [.20, 5.16], [.34, 5.28], [.16, 6.02], [.26, 6.12]].forEach(([d, y]) => B1(4.1 + d * .6, .09, d, 0, y, 2.05));
    for (let i = 0; i < 17; i++) B1(.07, .14, .30, -1.92 + i * .24, 3.93, 2.16);
    side(2.02, .98, [...Array(7).keys()].map(i => [(i - 3) * .55, .185, .42, .76]), .14, 4.18, 2.08); side(2.0, .72, [...Array(13).keys()].map(i => [(i - 6) * .30, .095, .32, .54]), .10, 5.32, 2.04); for (let i = 0; i < 15; i++) B1(.11, .17, .09, -1.96 + i * .28, 6.24, 2.02);
    put(new THREE.BoxGeometry(3.7, 1.9, 3.7), 0, 5.1, 0, dark);
    const mp = [[.40, 0], [.40, .25], [.34, .34], [.33, 2.0], [.36, 2.06], [.32, 2.14], [.31, 3.86]]; for (const [y, r] of [[3.9, .31], [5.2, .28], [6.5, .25], [7.6, .21]]) mp.push([r, y], [r + .05, y + .08], [r + .20, y + .20], [r + .24, y + .23], [r + .24, y + .27], [r + .21, y + .28], [r + .21, y + .45], [r + .18, y + .45], [r + .18, y + .29], [r - .01, y + .29]); mp.push([.19, 8.25], [.24, 8.30], [.27, 8.45], [.25, 8.66], [.15, 8.88], [.05, 9.02], [.03, 9.12], [.05, 9.17], [.02, 9.24], [.008, 9.6], [0, 9.6]);
    for (const a of [-1, 1]) for (const b of [-1, 1]) { put(new THREE.LatheGeometry(mp.map(q => new THREE.Vector2(...q)), 20).toNonIndexed(), a * 2.12, 0, b * 2.12); for (const [y, r] of [[3.9, .31], [5.2, .28], [6.5, .25], [7.6, .21]]) for (let k = 0; k < 10; k++) { const t = k * .6283; put(new THREE.BoxGeometry(.035, .16, .035), a * 2.12 + Math.cos(t) * (r + .10), y + .10, b * 2.12 + Math.sin(t) * (r + .10)); } }
    const stone = ST.mat(wv, `varying vec3 w,vN,vP; void main(){ if(w.y<-.01) discard; vec3 V=w-cameraPosition; float D=length(V); V/=D; vec3 N=normalize(vN); if(dot(N,V)>0.) N=-N; float y=vP.y; vec2 q=abs(N.x)>.6?vP.zy:vP.xy; vec4 n=texture2D(nz,q*.17),n2=texture2D(nz,q*.8); vec3 b=vec3(.60,.43,.26)*(.55+.55*n.r)*(.78+.44*n2.g); b*=1.-.35*smoothstep(.5,.85,texture2D(nz,vec2(q.x*.6,q.y*.06)).r);
      N=normalize(bump(w,N,n2.r*.02+n.g*.02)); float up=0.; float L1[4]; L1[0]=.0; L1[1]=4.16; L1[2]=5.30; L1[3]=6.72; for(int i=0;i<4;i++){ float h=y-L1[i]; up+=step(0.,h)*exp(-h*(i==0?.42:1.15))*(i==0?1.15:1.05); } up*=.34+.66*smoothstep(-.7,.35,-N.y)*.0+.45*smoothstep(.2,-.9,N.y);
      float inn=step(abs(vP.x),1.3)*step(y,3.3)*step(.5,abs(N.x)+abs(N.y))*step(vP.z,2.3); vec3 c=b*(vec3(1.,.55,.22)*up*2.15+vec3(.04,.02,.11)*(.6+.6*N.y)+vec3(1.,.14,.46)*inn*.5*(1.-y*.18)); vec2 L=lit(w,N,-V,20.); c+=b*LC*L.x*1.2; c+=vec3(1.,.28,.55)*pow(1.-abs(dot(N,V)),3.)*.05; END(air(c,V,D),1.) }`, { m: { side: THREE.DoubleSide } });
    const core = ST.mat(wv, 'varying vec3 w,vP; void main(){ if(w.y<-.01) discard; vec3 c=vec3(1.3,.50,.14)*(.35+.9*exp(-abs(fract(vP.y*.9+.1)-.3)*4.)); END(c,1.) }'); char.add(new THREE.Mesh(merge(THREE, G), stone), new THREE.Mesh(merge(THREE, dark), core)); char.scale.setScalar(.92); }
  char.position.z = -8.6; city.add(char);
  // the sky: a last pink line over the roofs, thin cloud, a full moon
  const night0 = { value: 0 }, skyM = new THREE.Mesh(new THREE.PlaneGeometry(260, 130), ST.mat(wv, `varying vec3 w; uniform float a0; uniform vec2 mo; void main(){ vec3 d=normalize(w-cameraPosition); float h=max(d.y,0.); vec3 c=mix(vec3(.105,.016,.085),vec3(.014,.008,.062),smoothstep(-.02,.30,h)); c=mix(c,vec3(.005,.004,.030),smoothstep(.18,.5,h)); float n=texture2D(nz,d.xy*vec2(.9,2.6)+t*.002).r*.6+texture2D(nz,d.xy*vec2(2.1,5.)-t*.003).g*.4, cl=smoothstep(.44,.78,n); c+=vec3(.045,.010,.050)*cl*smoothstep(.5,.0,h); vec2 g=floor(d.xy*520.); float s=step(.9985,h1(g))*(.4+.6*sin(t*2.+h1(g+3.)*40.)); c+=s*.9*smoothstep(.1,.35,h)*(1.-cl);
    vec2 m=d.xy-mo; float r=length(m),R=.040; c+=vec3(1.,.72,.55)*(exp(-r*14.)*.045+exp(-r*50.)*.10); float ma=texture2D(nz,m/R*.11+.3).r*.6+texture2D(nz,m/R*.27+.1).g*.4; c=mix(c,vec3(1.25,1.10,.86)*(.55+.6*smoothstep(.25,.7,ma)),smoothstep(R,R-.002,r)*(1.-.5*cl)); END(c,a0) }`, { u: { a0: night0, mo: { value: new THREE.Vector2(small ? .10 : .20, small ? .32 : .265) } }, m: { transparent: true, depthWrite: false } })); skyM.position.set(0, 20, -90); skyM.renderOrder = -10; skyM.frustumCulled = false; city.add(skyM);
  const truss = new THREE.Group(), tm = new THREE.MeshBasicMaterial({ color: '#0d0724' }); { const bx = (w, h, x, y, r = 0) => { const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, .1), tm); m.position.set(x, y, -23.2); m.rotation.z = r; truss.add(m); }; for (let i = -6; i <= 6; i++) { bx(.09, 12, i * 1.1, 4.6); if (i < 6) for (let y = 0; y < 5; y++) bx(.05, 1.6, (i + .5) * 1.1, 4 + y * 1.3, (i + y) % 2 ? .72 : -.72); } [6.7, 8.9, 10.9].forEach(y => bx(13.4, .09, 0, y)); } city.add(truss);
  // the studio floor in the daytime scenes: polished, so the car stands on its own reflection
  const floor = new THREE.Mesh(new THREE.PlaneGeometry(70, 24), ST.mat(wv, 'varying vec3 w; uniform sampler2D mp; uniform vec2 res; uniform float op; void main(){ vec2 u=gl_FragCoord.xy/res; u.y=1.-u.y; float n=texture2D(nz,w.xz*.23).a-.5; vec4 c=vec4(0.); for(int i=0;i<7;i++){ float k=float(i)/6.-.5; c+=texture2D(mp,clamp(u+vec2(n*.002,k*.020),.002,.998)); } c/=7.; gl_FragColor=OUT(vec4(c.rgb/max(c.a,.01),c.a*op*smoothstep(4.6,1.2,w.z))); }', { u: { mp: ST.ex.mp, res: ST.U.res, op: { value: .3 } }, m: { transparent: true, depthWrite: false } })); floor.rotation.x = -Math.PI / 2; floor.position.set(0, .004, -2); floor.renderOrder = -1; sc.add(floor); shadow.renderOrder = 0;
  // the ramp and the confetti
  const rs = new THREE.Shape(); rs.moveTo(-3.4, 0); rs.quadraticCurveTo(-.4, .15, 1.2, 1.9); rs.lineTo(1.2, 0); const ramp = new THREE.Mesh(new THREE.ExtrudeGeometry(rs, { depth: 2.6, bevelEnabled: false }), [new THREE.MeshStandardMaterial({ color: '#17122e', roughness: .25, metalness: .7 }), new THREE.MeshPhysicalMaterial({ color: C.sun, roughness: .3, clearcoat: 1 })]); ramp.geometry.translate(0, 0, -1.3); road.add(ramp);
  const NC = small ? 90 : 170, conf = new THREE.InstancedMesh(new THREE.PlaneGeometry(.2, .3), new THREE.MeshStandardMaterial({ side: THREE.DoubleSide, roughness: .22, metalness: .62, envMapIntensity: 1.9 }), NC); conf.frustumCulled = false; sc.add(conf); for (let i = 0; i < NC; i++) conf.setColorAt(i, new THREE.Color([C.pink, C.sun, C.leaf, C.red, C.white][i % 5]));
  const flip = new THREE.Group(); sc.add(flip); flip.add(truck); // turns the truck around its own middle

  /* ---------- the big words: solid letters in car paint ---------- */
  const glyphG = {}, letterG = c => glyphG[c] ||= (() => { const k = 1 / CAP, P = new THREE.ShapePath(); for (const [o, ...v] of GLYPH[c].d) P[o === 'M' ? 'moveTo' : o === 'L' ? 'lineTo' : o === 'Q' ? 'quadraticCurveTo' : 'bezierCurveTo'](...v.map(n => n * k)); const sub = P.subPaths.map(q => q.getPoints(small ? 7 : 12)).filter(q => q.length > 2), area = THREE.ShapeUtils.area, big0 = Math.sign(area([...sub].sort((a, b) => Math.abs(area(b)) - Math.abs(area(a)))[0])), shapes = sub.filter(q => Math.sign(area(q)) === big0).map(q => new THREE.Shape(q)), holes = sub.filter(q => Math.sign(area(q)) !== big0);
    holes.forEach(h => { const box = q => { const b = new THREE.Box2().setFromPoints(q); return b; }, hb = box(h), own = shapes.find(x => box(x.getPoints()).containsBox(hb)) || shapes[0]; own.holes.push(new THREE.Path(h)); }); const g = new THREE.ExtrudeGeometry(shapes, { depth: .20, bevelEnabled: true, bevelSize: .016, bevelThickness: .035, bevelSegments: small ? 2 : 4, curveSegments: 6 }), w = GLYPH[c].w * k; g.translate(-w / 2, -.5, -.10); return { g, w }; })();
  const WORDS3 = CHAPS.map((c, i) => { if (i === 3) return null; const grp = new THREE.Group(), m = new THREE.MeshPhysicalMaterial({ color: c.wc, metalness: .28, roughness: .24, clearcoat: 1, clearcoatRoughness: .05, envMapIntensity: .95 }), e = new THREE.MeshPhysicalMaterial({ color: new THREE.Color(c.wc).multiplyScalar(c.wc === C.white ? .52 : .38), metalness: .55, roughness: .22, clearcoat: 1, envMapIntensity: 1.2 }), chars = [...c.w], ws = chars.map(x => letterG(x).w), tot = ws.reduce((a, b) => a + b, 0); let x = -tot / 2; const L = chars.map((ch, n) => { const q = new THREE.Mesh(letterG(ch).g, [m, e]); x += ws[n] / 2; q.userData = { x, n }; x += ws[n] / 2; grp.add(q); return q; }); grp.visible = false; sc.add(grp); return { grp, L, tot, m, e }; });

  let base = 11, W = 1, H = 1, drive = 0, vel = 0, front = -1, last = 0, drag = 0, dragV = 0, held = null, bump = 0;
  let qual = 1, slow = 0, seen = 0;
  function resize(w, h) { W = w; H = h; const a = W / H; r.setPixelRatio(Math.min(devicePixelRatio, small ? 2 : 1.75) * qual); r.setSize(W, H, false); cam.aspect = a; base = Math.max(12, (a < 1 ? 3.95 : 3.55) / (Math.tan(16 * Math.PI / 180) * a)); cam.updateProjectionMatrix(); }
  const WZ = -8.5; // how far behind the car the words stand
  const mix = (a, b, t) => '#' + new THREE.Color(a).lerp(new THREE.Color(b), t).getHexString();
  const row = (rows, p) => { let i = 0; while (i < rows.length - 2 && p > rows[i + 1][0]) i++; const a = rows[i], b = rows[i + 1], k = ease(span(p, a[0], b[0])); return a.slice(1).map((v, n) => typeof v === 'string' ? mix(v, b[n + 1], k) : lerp(v, b[n + 1], k)); };
  const PI = Math.PI, SKY = [[0, C.sun], [.11, C.sun], [.135, '#fff3cf'], [.16, C.sky], [.3, C.sky], [.35, C.leaf], [.52, C.leaf], [.57, C.night], [.71, C.night], [.755, C.day], [.89, C.day], [.93, '#1a1160'], [1, '#1a1160']];
  //            at   turn        x                   z     doors
  const MOVE = [[0, -.5, 0, 0, 0], [.1, -.38, 0, 0, 0], [.17, .62, small ? -.3 : -1.4, 0, 0], [.29, .45, small ? -.3 : -.8, 0, 0], [.335, -.75, 0, -.6, 0], [.37, -.9, 0, -2.6, 1], [.505, -2.3, 0, -2.6, 1], [.53, -2.5, 0, -1, 0], [.585, -PI * 2 - .55, small ? 0 : -1.2, 0, 0], [.7, -PI * 2 - .22, small ? 0 : -1.2, 0, 0], [.75, -PI * 2, 0, 0, 0], [.89, -PI * 2, 0, 0, 0], [.925, -PI * 2.5 + .35, 0, -6, 0], [1, -PI * 2.5, 0, small ? 9 : 3.6, 0]];
  //           at   height look  distance side
  const CAM = [[0, 1.9, 1.32, .92, 0], [.14, 1.9, 1.32, .92, 0], [.19, 2.7, 1.45, 1.06, -1.4], [.3, 1.5, 1.4, 1.02, 1.4], [.35, 2.4, 1.6, .95, 0], [.53, 2.4, 1.6, .95, 0], [.6, .75, 1.9, 1.02, -1.4], [.71, .9, 1.8, 1.02, 1.8], [.76, 2.2, 2.0, 1.2, 0], [.88, 2.2, 2.0, 1.2, 0], [.93, .7, 1.1, .95, 0], [1, .7, 1.1, .95, 0]];

  const tintC = new THREE.Color(), white = new THREE.Color('#fff'), glossy = []; let wasN = -1; truck.traverse(o => { [].concat(o.material || []).forEach(m => { if (m.envMapIntensity !== undefined && !glossy.includes(m)) { m.userData.e = m.envMapIntensity; glossy.push(m); } }); });
  const PV = .85; // the car turns over around its own middle
  function set(p, t, dt, _, opt = {}) {
    const ds = p - last; last = p; vel = lerp(vel, dt ? ds / dt : 0, .1); drive += dt * 1.1 + Math.abs(ds) * 95;
    const enter = opt.enter ?? (t0 === null ? (t0 = t, 0) : 1 - Math.pow(1 - clamp((t - t0) / 1.5), 3));
    const [turn, x, z, open] = row(MOVE, p), [ch, cl, cd, cx] = row(CAM, p);
    bump *= Math.pow(.02, dt);
    // the flip
    const j = span(p, .775, .872), air = Math.sin(PI * j), spinA = -2 * PI * ease(span(j, .08, .92)), land = span(p, .872, .885) * (1 - span(p, .885, .9));
    flip.position.set(x + (enter - 1) * 15, PV + air * (small ? 3.2 : 2.7) + (opt.drop || 0), z); flip.rotation.set(0, 0, spinA + (j > 0 && j < .12 ? j * 2.5 : 0) + (opt.nose || 0)); truck.position.set(0, -PV, 0); truck.rotation.y = turn;
    body.position.y = Math.sin(t * 13) * .004 + Math.abs(Math.sin(bump * 9)) * bump * .1 - land * .1; body.rotation.z = -clamp(vel * 1.2, -.022, .03) * -1 + Math.sin(bump * 14) * bump * .02; body.scale.set(1, 1 - land * .05, 1);
    wheels.forEach(w => w.rotation.z = -drive * 1.6); shadow.material.opacity = 1 - air; shadow.visible = air < .05;
    M0.open(open); M0.U.uBrake.value = clamp(-vel * 9, 0, 1);
    dashes.forEach((d, i) => { d.position.x = ((i * 2.4 - drive * 1.3) % 33.6 + 33.6) % 33.6 - 16.8; d.visible = !opt.sea && enter > .55 && (p < .33 || p > .56) && p < .9; });
    const night = span(p, .555, .59) * (1 - span(p, .715, .745)), [bg] = row(SKY, p); if (opt.sky !== 0) sky.style.backgroundColor = opt.sky || bg;
    tintC.set(bg).lerp(white, .55 * (1 - night)); puffs.forEach(m => { const k = (m.userData.o + t * .55) % 1, go = Math.min(1, Math.abs(vel) * 14 + (1 - enter)), q = m.material.uniforms; m.position.set(-2.1 - k * 3.1, .22 + k * .95, m.userData.z * (1.05 + k * .5)); q.sc.value = (.5 + k * 3.0) * (.35 + .65 * go); q.op.value = Math.pow(1 - k, 1.4) * Math.min(1, k * 9) * .62 * go * (1 - night * .45); q.tint.value.copy(tintC); m.visible = go > .05 && open < .02 && p < .92 && air < .05; });
    beamM.uniforms.op.value = night * .16; trailM.uniforms.op.value = night * .30; beams.forEach(b => { b.visible = night > .01; }); trails.forEach(b => { b.visible = night > .01; }); M0.U.uLamp.value = .25 + night * 1.5; M0.U.uNight.value = night; M0.U.uRun.value = drive * 1.3; fin.tune(lerp(.10, .42, night), lerp(.97, .62, night));
    hemi.intensity = lerp(1.5, .35, night); sun.intensity = lerp(1.6, .15, night); if (Math.abs(night - wasN) > .004) { wasN = night; glossy.forEach(m => { m.envMapIntensity = m.userData.e * lerp(1, .30, night); }); }

    // smash: every block follows its own throw, so scrolling back up rebuilds the wall
    const wallX = lerp(16, -9.5, span(p, .13, .30)), tau = Math.max(0, (3.5 - wallX) / 8.2); bricks.visible = p > .125 && p < .325; road.rotation.y = p < .5 ? turn : 0; road.position.x = p < .5 ? x : 0;
    if (!bricks.visible) shards.visible = false; if (bricks.visible) { B.forEach((b, i) => { const q = Math.max(0, tau - Math.abs(b.z) * .035 - b.y * .012);
      const px = (q ? 3.5 : wallX) + q * (3 + b.a * 9) - q * q * 10, py = b.y + q * (3 + b.b * 7.5) - q * q * 7.5, pz = b.z * (1 + q * 1.9) + (b.c - .5) * q * 5; E.set(q * (b.a - .5) * 13, q * (b.b - .5) * 11, q * b.c * 12); M4.compose(V.set(px, Math.max(py, .25), pz), Q.setFromEuler(E), V1); bricks.setMatrixAt(i, M4); }); bricks.instanceMatrix.needsUpdate = true; if (tau > 0 && tau < .16) bump = Math.max(bump, .35);
      shards.visible = tau > 0; if (tau > 0) { for (let i = 0; i < NS; i++) { const a = rnd(i + 300), b = rnd(i + 511), c = rnd(i + 777), q = tau * (1 + a * .5); E.set(q * 17 * (a - .5), q * 21 * (b - .5), i); const px = 3.5 + q * (2 + a * 15) - q * q * 9, py = .3 + b * 4.6 + q * (2 + c * 7) - q * q * 8; M4.compose(V.set(px, Math.max(py, .04), (c - .5) * (4 + q * 9)), Q.setFromEuler(E), V1); if (py < .04) M4.scale(V.set(1, .25, 1)); shards.setMatrixAt(i, M4); } shards.instanceMatrix.needsUpdate = true; } }
    // the city slides by
    city.visible = p > .552 && p < .742; if (city.visible) { const up = ease(span(p, .552, .592)) * (1 - ease(span(p, .704, .734))); city.position.y = (up - 1) * 23; truss.visible = up > .55; night0.value = ease(span(p, .552, .570)) * (1 - ease(span(p, .720, .741))); skyM.position.y = 20 - city.position.y; ST.road.position.y = .006 - city.position.y; ST.ex.up.value = night0.value; ST.U.sh.value = -drive * 1.3; ST.ex.me.value.set(x, night, z); ST.wet.visible = up > .5; char.position.x = lerp(small ? 8 : 13, small ? -3 : .9, span(p, .575, .70)); char.rotation.y = lerp(-.42, .10, span(p, .575, .715)); const sx = lerp(small ? 1 : -5.2, small ? -1.5 : -7.6, span(p, .575, .715)); ST.signs[0].position.x = sx; truss.position.x = sx; if (small) { ST.signs[0].scale.setScalar(.72); truss.scale.set(.72, 1, 1); } ST.set(t, cam); }
    if (city.visible && night > .5) dashes.forEach(d => { d.visible = false; }); floor.visible = !opt.sea && !(city.visible && ST.ex.up.value > .98); floor.material.uniforms.op.value = .34 * (1 - night) * clamp(1 - air * 1.2, 0, 1) * (opt.fade ?? 1);
    // ramp and confetti
    ramp.visible = p > .745 && p < .86; ramp.position.set(lerp(15, -14, span(p, .748, .812)), 0, 0);
    const cf = Math.min(1, span(p, .80, .90) + (opt.fall || 0) * .4); conf.visible = cf > 0 && cf < 1; if (conf.visible) { for (let i = 0; i < NC; i++) { const a = rnd(i) * 6.28, s = 2 + rnd(i + 33) * 6; E.set(t * 3 + i, i, cf * 20 * rnd(i + 7)); M4.compose(V.set(Math.cos(a) * s * Math.sqrt(cf) * 1.3, 4 + Math.sin(a) * s * .6 * Math.sqrt(cf) * 1.4 - cf * cf * 9 + rnd(i + 60) * 2, (rnd(i + 70) - .3) * 5), Q.setFromEuler(E), V1); conf.setMatrixAt(i, M4); } conf.instanceMatrix.needsUpdate = true; }

    // the ring of screens
    const out = ease(span(p, .35, .4)) * (1 - ease(span(p, .5, .528))); dragV *= .93; if (held === null) drag += dragV;
    const spin = span(p, .385, .505) * 5 + drag, R = small ? 2.9 : 3.9; ring.visible = out > .002; let best = 0, bz = -9;
    if (ring.visible) cards.forEach((m, i) => { const a = (i - spin) / 6 * PI * 2, k = ease(clamp(out * 1.6 - i * .1)), X = Math.sin(a) * R, Z = Math.cos(a) * R; if (Z > bz) { bz = Z; best = i; } m.position.set(X * k, lerp(.9, (small ? 2.5 : 2.75) + Math.sin(t * 1.4 + i) * .05, k), lerp(-2, Z * .9 + .6, k)); m.rotation.y = a * k + (1 - k) * 6; m.scale.setScalar(Math.max(.001, k * (small ? .86 : 1))); });
    if (out > .6 && best !== front) { front = best; const w = SHOW[best]; pickT.textContent = `${w.n}. ${w.p}`; openit.href = w.href; openit.textContent = w.go || 'Open it'; openit.setAttribute('aria-label', 'Open ' + w.n); }
    cv.classList.toggle('hot', out > .8);

    CHAPS.forEach((c, i) => { const inn = i ? ease(span(p, c.a - .025, c.a + .012)) : (opt.enter === undefined ? 1 : ease(span(enter, .5, 1))), ou = ease(span(p, c.b - .012, c.b + .022)), on = inn > 0 && ou < 1 && !(opt.mute && i >= opt.mute);
      const C0 = caps[i]; C0.style.visibility = on ? 'visible' : 'hidden'; if (on) { C0.style.opacity = Math.min(inn, 1 - ou, opt.fade ?? 1); C0.style.transform = `translateY(${(1 - inn) * 40}px)`; }
      const w = WORDS3[i]; if (!w) return; w.grp.visible = inn > 0 && ou < 1 && !(opt.mute && i >= opt.mute) && (opt.fade ?? 1) > .02 && !(opt.sea && opt.fall > .3); if (!w.grp.visible) return;
      const dist = base * cd - WZ, half = Math.tan(cam.fov * Math.PI / 360) * dist, wide = half * cam.aspect * 2, size = Math.min(wide * (small ? .92 : .86) / w.tot, half * .80), port = W < H, cy = ch * .0 + (small ? cl - .37 : cl) + half * (port ? .44 : .40);
      w.grp.position.set(cx * .35 + (span(p, Math.max(0, c.a), c.b) - .5) * -wide * .025, cy, WZ); w.grp.scale.setScalar(size); w.grp.rotation.set(0, (span(p, Math.max(0, c.a), c.b) - .5) * .16, 0);
      const hit = i === 1 ? tau : 0, N = w.L.length; w.L.forEach((q, n) => { const d = q.userData, e0 = clamp(inn * 1.9 - n / N * .9), k = 1 - Math.pow(1 - e0, 3), o1 = clamp(ou * 1.9 - (N - 1 - n) / N * .9), oo = o1 * o1; let X = d.x, Y = (k - 1) * 3.4 - oo * 3.6, Z = 0, rx = (1 - k) * 1.5 + oo * 1.3, ry = 0, rz = 0;
        if (hit) { const h = Math.max(0, hit * .62 - .03 - n * .010), a = rnd(n + 41), b2 = rnd(n + 87); X += h * (1.4 + a * 2.2); Y += h * (1.9 + b2 * 2.2) - h * h * 3.1; Z = h * (b2 - .3) * 3; rx += h * (a - .4) * 5; ry += h * (b2 - .5) * 6; rz -= h * (1.2 + a * 3); }
        q.position.set(X, Y + Math.sin(t * .9 + n * .7) * .006, Z); q.rotation.set(rx, ry + Math.sin(t * .6 + n * .5) * .025, rz); });
    });
    msgs.forEach((m, i) => m.classList.toggle('on', p > .59 + i * .026 && p < .712));

    cam.position.set(cx, small ? ch + .4 : ch, base * cd); cam.lookAt(0, small ? cl - .37 : cl, 0); if (dt > 0) { slow = lerp(slow || dt, dt, .05); if (++seen > 50 && slow > .037 && qual > .55) { qual *= .82; seen = 0; slow = 0; resize(W, H); fin.size(); } } if (!opt.sea) ST.reflect(r, sc, cam, [floor, shadow, ...puffs, ...dashes, ...beams, skyM]); r.render(sc, cam);
    const dk = night > .5 || p > .912; return { bar: dk ? '#fff' : C.ink, ctabg: dk ? C.sun : C.ink, ctaink: dk ? C.ink : '#fff' };
  }
  let t0 = null;

  // drag the ring sideways, tap a screen to open it
  let px = 0, moved = 0;
  const down = e => { held = e.pointerId; px = e.clientX; moved = 0; };
  const move = e => { if (held === null) return; const d = (e.clientX - px) / W * -3.4; px = e.clientX; drag += d; dragV = d; moved += Math.abs(d); };
  const up = e => { if (held === null) return; held = null; if (e.type === 'pointercancel' || moved > .03) return;
    const b = cv.getBoundingClientRect(), ray = new THREE.Raycaster(); ray.setFromCamera(new THREE.Vector2((e.clientX - b.left) / b.width * 2 - 1, -(e.clientY - b.top) / b.height * 2 + 1), cam); const h = ray.intersectObjects(cards, false)[0]; if (h) visit(SHOW[h.object.userData.i].href); };
  cv.addEventListener('pointerdown', down); addEventListener('pointermove', move); addEventListener('pointerup', up); addEventListener('pointercancel', up);

  const fin = finish(THREE, r, cam, { srgb: true, ao: .5, glow: .10, from: .97, reach: .5 });
  return { set(...a) { fin.begin(); const v = set(...a); fin.end(); return v; }, resize(w, h) { resize(w, h); fin.size(); }, destroy() { fin.destroy(); ST.destroy();
    removeEventListener('pointermove', move); removeEventListener('pointerup', up); removeEventListener('pointercancel', up); if (ac) ac.close();
    refl.dispose(); sc.traverse(o => { if (o.geometry) o.geometry.dispose(); [].concat(o.material || []).forEach(m => { m.map && m.map.dispose(); m.dispose(); }); }); r.dispose(); r.forceContextLoss();
  } };
}

/* stickers: grab, throw, they slide and settle */
function stickers(root) {
  const board = root.querySelector('.board'), list = [...root.querySelectorAll('.stk')].map(el => ({ el, x: 0, y: 0, vx: 0, vy: 0, r: +el.dataset.r, on: false }));
  let top = 1, raf = 0; const put = s => { s.el.style.transform = `translate(${s.x}px,${s.y}px) rotate(${s.r}deg) scale(${s.on ? 1.12 : 1})`; };
  list.forEach(s => {
    put(s); let lx, ly;
    s.el.addEventListener('pointerdown', e => { s.el.setPointerCapture(e.pointerId); s.on = true; lx = e.clientX; ly = e.clientY; s.vx = s.vy = 0; s.el.style.zIndex = ++top; s.el.classList.add('drag'); put(s); });
    s.el.addEventListener('pointermove', e => { if (!s.on) return; s.vx = e.clientX - lx; s.vy = e.clientY - ly; lx = e.clientX; ly = e.clientY; s.x += s.vx; s.y += s.vy; s.r += clamp(s.vx * .12, -4, 4); put(s); });
    const end = () => { if (!s.on) return; s.on = false; s.el.classList.remove('drag'); if (!raf) raf = requestAnimationFrame(run); };
    s.el.addEventListener('pointerup', end); s.el.addEventListener('pointercancel', end);
  });
  function run() {
    let busy = false; const B = board.getBoundingClientRect();
    list.forEach(s => { if (s.on || Math.abs(s.vx) + Math.abs(s.vy) < .15) { put(s); return; } busy = true; s.x += s.vx; s.y += s.vy; s.r += s.vx * .15; s.vx *= .94; s.vy *= .94;
      const l = s.el.offsetLeft + s.x, t = s.el.offsetTop + s.y; if (l < -20 || l + s.el.offsetWidth > B.width + 20) { s.vx *= -.7; s.x = clamp(s.x, -20 - s.el.offsetLeft, B.width + 20 - s.el.offsetWidth - s.el.offsetLeft); } if (t < -40 || t + s.el.offsetHeight > B.height + 30) { s.vy *= -.7; s.y = clamp(s.y, -40 - s.el.offsetTop, B.height + 30 - s.el.offsetHeight - s.el.offsetTop); } put(s); });
    raf = busy ? requestAnimationFrame(run) : 0;
  }
  return () => cancelAnimationFrame(raf);
}
