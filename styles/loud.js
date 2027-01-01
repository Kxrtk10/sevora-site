/* LOUD. A supercar with a job to do: arrive, smash through boring websites, show its work, run the night shift, take off, and come straight at you. */
import { showing, BASE, enquiry, clamp, lerp, ease, span, visit } from './core.js';
import { WORDS } from './words.js';
const SHOW = showing('loud'), T0 = WORDS.loud;
import { makeCar, studio } from './car.js';
import { finish } from './finish.js';
export const fonts = ['400 80px "Modak"', '650 20px "Anek Latin"'];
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

export function scene(el, { THREE, small }) {
  el.innerHTML = `<div class="lsky"></div>${CHAPS.map(c => `<div class="word" aria-hidden="true" style="--wc:${c.wc};--n:${c.w.length}">${c.w}</div>`).join('')}<canvas class="lcv"></canvas>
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
  const sc = new THREE.Scene(), cam = new THREE.PerspectiveCamera(32, 1, .1, 120), refl = studio(THREE, r); sc.environment = refl;
  sc.add(new THREE.HemisphereLight('#ffffff', '#ffd9b0', 1.5)); const sun = new THREE.DirectionalLight('#ffffff', 1.6); sun.position.set(4, 9, 9); sc.add(sun);
  const lam = (o) => new THREE.MeshLambertMaterial({ ...(typeof o === 'string' ? { color: o } : { map: o }) });
  const inkM = new THREE.MeshBasicMaterial({ color: C.ink, side: THREE.BackSide });
  const M0 = makeCar(THREE, { small }), truck = M0.car, body = M0.body, wheels = M0.wheels; truck.scale.setScalar(1.1);
  const soft = paint(256, 128, (g, w, h) => { const q = g.createRadialGradient(w / 2, h / 2, 4, w / 2, h / 2, h / 2); q.addColorStop(0, 'rgba(10,4,40,.85)'); q.addColorStop(.62, 'rgba(10,4,40,.6)'); q.addColorStop(1, 'rgba(10,4,40,0)'); g.setTransform(2, 0, 0, 1, -w / 2, 0); g.fillStyle = q; g.fillRect(0, 0, w, h); });
  const shadow = new THREE.Mesh(new THREE.PlaneGeometry(7.6, 3.5), new THREE.MeshBasicMaterial({ map: soft, transparent: true, depthWrite: false })); shadow.rotation.x = -Math.PI / 2; shadow.position.y = .015; truck.add(shadow);
  const beams = [-.86, .86].map(z => { const g = new THREE.ConeGeometry(1.05, 7, 24, 1, true); g.translate(0, -3.5, 0); const m = new THREE.Mesh(g, new THREE.MeshBasicMaterial({ color: '#ffe9a0', transparent: true, opacity: 0, side: THREE.DoubleSide, depthWrite: false })); m.rotation.z = Math.PI / 2 - .05; m.position.set(2.8, .66, z); body.add(m); return m; });
  const dashes = [...Array(14).keys()].map(i => { const m = new THREE.Mesh(new THREE.BoxGeometry(1.1, .02, .16), new THREE.MeshBasicMaterial({ color: '#ffffff' })); m.position.set(i * 2.4 - 16, 0, 1.95); sc.add(m); return m; });
  // tyre smoke behind the back wheels, and two trails of light at night
  const puffs = [...Array(small ? 8 : 14).keys()].map(i => { const m = new THREE.Mesh(new THREE.IcosahedronGeometry(.3, 1), new THREE.MeshBasicMaterial({ color: '#fff', transparent: true, depthWrite: false })); m.userData = { o: (i >> 1) / 7, z: i % 2 ? 1 : -1 }; body.add(m); return m; });
  const trails = [-.8, .8].map(z => { const m = new THREE.Mesh(new THREE.PlaneGeometry(9, .07), new THREE.MeshBasicMaterial({ color: '#ff2a4a', transparent: true, opacity: 0, side: THREE.DoubleSide })); m.position.set(-7.5, .95, z); body.add(m); return m; });

  /* ---------- the delivery: six screens on a ring ---------- */
  const ring = new THREE.Group(); sc.add(ring);
  const load = new THREE.TextureLoader();
  const cards = SHOW.map((x, i) => {
    const t = load.load(x.img); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4;
    const f = new THREE.MeshBasicMaterial({ map: t }), e = new THREE.MeshBasicMaterial({ color: [C.pink, C.sun, C.sky][i % 3] });
    const m = new THREE.Mesh(new THREE.BoxGeometry(3, 1.9, .12), [e, e, e, e, f, f]);
    m.add(new THREE.Mesh(new THREE.BoxGeometry(3.14, 2.04, .2), inkM)); m.userData.i = i; ring.add(m); return m;
  });


  /* ---------- set pieces ---------- */
  const road = new THREE.Group(); sc.add(road);
  // forty-eight identical, boring websites
  const dull = paint(256, 200, (g, w, h) => { g.fillStyle = '#e4e6ea'; g.fillRect(0, 0, w, h); g.fillStyle = '#b9bdc6'; g.fillRect(0, 0, w, 30); g.fillRect(24, 56, 208, 62); g.fillRect(24, 134, 60, 42); g.fillRect(98, 134, 60, 42); g.fillRect(172, 134, 60, 42); g.strokeStyle = '#70758a'; g.lineWidth = 10; g.strokeRect(0, 0, w, h); });
  const NB = small ? 42 : 70, dg = new THREE.BoxGeometry(.5, .84, 1.06), dm = [lam(dull), lam(dull), ...Array(4).fill(lam('#c9ccd4'))], bricks = new THREE.InstancedMesh(dg, dm, NB); bricks.frustumCulled = false; road.add(bricks);
  const rnd = n => { const x = Math.sin(n * 127.1) * 43758.5453; return x - Math.floor(x); }, B = [...Array(NB).keys()].map(i => { const c = NB / 7; return { y: .44 + Math.floor(i / c) * .87, z: (i % c - (c - 1) / 2) * 1.09, a: rnd(i), b: rnd(i + 90), c: rnd(i + 200) }; });
  const M4 = new THREE.Matrix4(), Q = new THREE.Quaternion(), E = new THREE.Euler(), V = new THREE.Vector3(), V1 = new THREE.Vector3(1, 1, 1);
  // a night city, with Charminar in it
  const city = new THREE.Group(); sc.add(city);
  const win = paint(128, 256, (g, w, h) => { g.fillStyle = '#120c52'; g.fillRect(0, 0, w, h); for (let y = 0; y < 10; y++) for (let x = 0; x < 5; x++) { g.fillStyle = rnd(y * 9 + x) > .45 ? C.sun : '#2a2390'; g.fillRect(10 + x * 23, 12 + y * 24, 14, 14); } });
  const houses = [...Array(18).keys()].map(i => { const h = 3 + rnd(i) * 5.5, m = new THREE.Mesh(new THREE.BoxGeometry(2.1 + rnd(i + 5), h, 1.6), [0, 1, 2, 3, 4, 5].map(f => f === 4 ? new THREE.MeshBasicMaterial({ map: win }) : new THREE.MeshBasicMaterial({ color: ['#2c1f96', '#39259e', '#241a80'][i % 3] }))); m.position.set(0, h / 2, -6.5 - (i % 3) * 1.5); city.add(m); return m; });
  const char = new THREE.Group(), gold = new THREE.MeshBasicMaterial({ color: '#ffb52e' }), glow = new THREE.MeshBasicMaterial({ color: C.pink }), add = (g, m, x, y, z = 0) => { const o = new THREE.Mesh(g, m); o.position.set(x, y, z); char.add(o); return o; };
  { const arch = new THREE.Shape(); arch.moveTo(-2, 0); arch.lineTo(-2, 3.4); arch.lineTo(2, 3.4); arch.lineTo(2, 0); arch.lineTo(1.05, 0); arch.lineTo(1.05, 1.3); arch.quadraticCurveTo(1.05, 2.2, 0, 2.75); arch.quadraticCurveTo(-1.05, 2.2, -1.05, 1.3); arch.lineTo(-1.05, 0);
    add(new THREE.ExtrudeGeometry(arch, { depth: 1.4, bevelEnabled: false }), gold, 0, 0, -.7); add(new THREE.BoxGeometry(4.3, .3, 1.8), glow, 0, 3.5); add(new THREE.BoxGeometry(3.4, .8, 1.3), gold, 0, 4.05);
    for (const x of [-2.05, 2.05]) { add(new THREE.CylinderGeometry(.27, .36, 6.3, 12), gold, x, 3.15, .3); for (const y of [3.5, 4.7, 5.8]) add(new THREE.CylinderGeometry(.44, .44, .16, 12), glow, x, y, .3); add(new THREE.SphereGeometry(.38, 14, 10), gold, x, 6.5, .3); add(new THREE.ConeGeometry(.09, .7, 8), glow, x, 7.1, .3); } }
  char.position.z = -4.6; city.add(char);
  const moon = new THREE.Mesh(new THREE.CircleGeometry(1.15, 40), new THREE.MeshBasicMaterial({ color: '#fff3c4' })); moon.position.set(small ? 1.8 : 5.4, 8.2, -14); city.add(moon);
  // the ramp and the confetti
  const rs = new THREE.Shape(); rs.moveTo(-3.4, 0); rs.quadraticCurveTo(-.4, .15, 1.2, 1.9); rs.lineTo(1.2, 0); const ramp = new THREE.Mesh(new THREE.ExtrudeGeometry(rs, { depth: 2.6, bevelEnabled: false }), [lam(C.sun), lam(C.pink)]); ramp.geometry.translate(0, 0, -1.3); road.add(ramp);
  const NC = small ? 90 : 170, conf = new THREE.InstancedMesh(new THREE.PlaneGeometry(.2, .3), new THREE.MeshBasicMaterial({ side: THREE.DoubleSide }), NC); conf.frustumCulled = false; sc.add(conf); for (let i = 0; i < NC; i++) conf.setColorAt(i, new THREE.Color([C.pink, C.sun, C.leaf, C.red, C.white][i % 5]));
  const flip = new THREE.Group(); sc.add(flip); flip.add(truck); // turns the truck around its own middle

  let base = 11, W = 1, H = 1, drive = 0, vel = 0, front = -1, last = 0, drag = 0, dragV = 0, held = null, bump = 0;
  function resize(w, h) { W = w; H = h; const a = W / H; r.setPixelRatio(Math.min(devicePixelRatio, small ? 2 : 1.75)); r.setSize(W, H, false); cam.aspect = a; base = Math.max(12, (a < 1 ? 3.95 : 3.55) / (Math.tan(16 * Math.PI / 180) * a)); cam.updateProjectionMatrix(); }
  const mix = (a, b, t) => '#' + new THREE.Color(a).lerp(new THREE.Color(b), t).getHexString();
  const row = (rows, p) => { let i = 0; while (i < rows.length - 2 && p > rows[i + 1][0]) i++; const a = rows[i], b = rows[i + 1], k = ease(span(p, a[0], b[0])); return a.slice(1).map((v, n) => typeof v === 'string' ? mix(v, b[n + 1], k) : lerp(v, b[n + 1], k)); };
  const PI = Math.PI, SKY = [[0, C.sun], [.11, C.sun], [.135, '#fff3cf'], [.16, C.sky], [.3, C.sky], [.35, C.leaf], [.52, C.leaf], [.57, C.night], [.71, C.night], [.755, C.day], [.89, C.day], [.93, '#1a1160'], [1, '#1a1160']];
  //            at   turn        x                   z     doors
  const MOVE = [[0, -.5, 0, 0, 0], [.1, -.38, 0, 0, 0], [.17, .62, small ? -.3 : -1.4, 0, 0], [.29, .45, small ? -.3 : -.8, 0, 0], [.335, -.75, 0, -.6, 0], [.37, -.9, 0, -2.6, 1], [.505, -2.3, 0, -2.6, 1], [.53, -2.5, 0, -1, 0], [.585, -PI * 2 - .55, small ? 0 : -1.2, 0, 0], [.7, -PI * 2 - .22, small ? 0 : -1.2, 0, 0], [.75, -PI * 2, 0, 0, 0], [.89, -PI * 2, 0, 0, 0], [.925, -PI * 2.5 + .35, 0, -6, 0], [1, -PI * 2.5, 0, small ? 9 : 3.6, 0]];
  //           at   height look  distance side
  const CAM = [[0, 1.9, 1.32, .92, 0], [.14, 1.9, 1.32, .92, 0], [.19, 2.7, 1.45, 1.06, -1.4], [.3, 1.5, 1.4, 1.02, 1.4], [.35, 2.4, 1.6, .95, 0], [.53, 2.4, 1.6, .95, 0], [.6, .75, 1.9, 1.02, -1.4], [.71, .9, 1.8, 1.02, 1.8], [.76, 2.2, 2.0, 1.2, 0], [.88, 2.2, 2.0, 1.2, 0], [.93, .7, 1.1, .95, 0], [1, .7, 1.1, .95, 0]];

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
    puffs.forEach(m => { const k = (m.userData.o + t * .8) % 1, go = Math.min(1, Math.abs(vel) * 14 + (1 - enter)); m.position.set(-2.2 - k * 2.3, .16 + k * .75, m.userData.z * (1.05 + k * .4)); m.scale.setScalar(.2 + k * 1.5 * go); m.material.opacity = (1 - k) * .55 * go; m.visible = go > .05 && open < .02 && p < .92 && air < .05; });
    const night = span(p, .555, .59) * (1 - span(p, .715, .745)); beams.forEach(b => b.material.opacity = night * .22); trails.forEach(b => b.material.opacity = night * .85); M0.U.uLamp.value = .25 + night;
    const [bg] = row(SKY, p); if (opt.sky !== 0) sky.style.background = opt.sky || bg;

    // smash: every block follows its own throw, so scrolling back up rebuilds the wall
    const wallX = lerp(16, -9.5, span(p, .13, .30)), tau = Math.max(0, (3.5 - wallX) / 8.2); bricks.visible = p > .125 && p < .325; road.rotation.y = p < .5 ? turn : 0; road.position.x = p < .5 ? x : 0;
    if (bricks.visible) { B.forEach((b, i) => { const q = Math.max(0, tau - Math.abs(b.z) * .035 - b.y * .012);
      const px = (q ? 3.5 : wallX) + q * (3 + b.a * 9) - q * q * 10, py = b.y + q * (3 + b.b * 7.5) - q * q * 7.5, pz = b.z * (1 + q * 1.9) + (b.c - .5) * q * 5; E.set(q * (b.a - .5) * 13, q * (b.b - .5) * 11, q * b.c * 12); M4.compose(V.set(px, Math.max(py, .25), pz), Q.setFromEuler(E), V1); bricks.setMatrixAt(i, M4); }); bricks.instanceMatrix.needsUpdate = true; if (tau > 0 && tau < .16) bump = Math.max(bump, .35); }
    // the city slides by
    city.visible = p > .54 && p < .75; if (city.visible) { const up = ease(span(p, .545, .59)) * (1 - ease(span(p, .715, .745))); city.position.y = (up - 1) * 9; houses.forEach((h, i) => { h.position.x = ((i * 2.9 - drive * .32) % 52.2 + 52.2) % 52.2 - 26; }); char.position.x = lerp(small ? 5 : 9.5, small ? -3 : -6, span(p, .575, .72)); }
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
      const W0 = words[i], C0 = caps[i]; W0.style.visibility = C0.style.visibility = on ? 'visible' : 'hidden'; if (!on) return;
      let smash = i === 1 ? ease(span(tau, 0, .9)) : 0; // the word BORING gets knocked over too
      W0.style.transform = `translate(calc(-50% + ${(span(p, Math.max(0, c.a), c.b) - .5) * -5 + smash * 30}vw),calc(-50% + ${(1 - inn) * 90 - ou * 90 + smash * 26}svh)) rotate(${(1 - inn) * 8 - ou * 8 - 2 + smash * 38}deg)`; W0.style.opacity = opt.fade ?? 1; C0.style.opacity = Math.min(inn, 1 - ou, opt.fade ?? 1); C0.style.transform = `translateY(${(1 - inn) * 40}px)`; });
    msgs.forEach((m, i) => m.classList.toggle('on', p > .59 + i * .026 && p < .712));

    cam.position.set(cx, small ? ch + .4 : ch, base * cd); cam.lookAt(0, small ? cl - .37 : cl, 0); r.render(sc, cam);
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
  return { set(...a) { fin.begin(); const v = set(...a); fin.end(); return v; }, resize(w, h) { resize(w, h); fin.size(); }, destroy() { fin.destroy();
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
