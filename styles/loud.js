/* LOUD. A hand-painted Indian truck with a job to do: arrive, smash through boring websites, unload, work the night shift, do a front flip, and drive straight at you. */
import { WORK, BASE, enquiry, clamp, lerp, ease, span, visit } from './core.js';
export const fonts = ['400 80px "Modak"', '650 20px "Anek Latin"'];
export const needs3D = true;
export const len = [1450, 1350];
export const tailTone = { bar: '#1a1160', ctabg: '#1a1160', ctaink: '#fff' };

const C = { ink: '#1a1160', pink: '#ff3f8e', sun: '#ffc21a', leaf: '#19c37d', sky: '#37b6ff', white: '#ffffff', red: '#ff5a2b', day: '#a9dbf5', night: '#1f1579' };
const CHAPS = [
  { w: 'SEVORA', wc: C.pink, a: -1, b: .11, t: 'We make websites and AI helpers for any business that’s tired of being boring.', btn: '<button type="button" class="lbtn" data-honk>Honk</button>' },
  { w: 'BORING', wc: C.white, a: .15, b: .305, t: 'Most websites look the same. People scroll right past them. So we don’t make those.', btn: `<a class="lbtn" href="${BASE}websites.html">How we do it</a>` },
  { w: 'FRESH', wc: C.white, a: .345, b: .53, t: '', id: 1, btn: `<a class="lbtn openit" href="${BASE}work.html">Open it</a>` },
  { w: '2 AM', wc: C.sky, cc: '#fff', a: .575, b: .715, t: 'A customer calls. Our AI helper answers. You stay asleep.', btn: `<a class="lbtn" href="${BASE}demos/voice.html">Hear the call</a>` },
  { w: 'EASY!', wc: C.pink, a: .755, b: .895, t: 'Tell us the problem. We build the fix. Then we stay and make it better.', btn: '' },
  { w: 'BEEP!', wc: C.sun, a: .925, b: .985, t: 'That’s us, coming your way.', btn: '' }
];
const STICKERS = [
  ['round', C.sun, '11<small>AI demos to try</small>', 4, 6, -8], ['', C.leaf, 'HORN OK<br>PLEASE', 26, 2, 5], ['', C.sky, 'No<br>templates', 53, 8, -6],
  ['hex', '', '<img src="media/brand/sevora-icon-512.png" alt="SEVORA" width="132" height="132" style="border-radius:28px" loading="lazy">', 77, 3, 9],
  ['', C.white, 'ClinicFlow<small>for clinics, on the way</small>', 6, 46, 6], ['', C.sun, 'Astra<small>for students, on the way</small>', 36, 40, -4], ['', C.red, 'FuelFlow<small>for food and mood, on the way</small>', 58, 50, 4],
  ['round', C.leaf, 'Made in<br>Hyderabad', 78, 58, -10], ['', C.sky, 'Runs on<br>chai', 24, 74, -7]
];

const SPOTS = [[2, 0], [44, 3], [50, 17], [8, 27], [40, 34], [2, 52], [46, 55], [4, 74], [58, 80]];   // where the stickers sit on a phone

export function tail({ small }) { return `<section class="wall"><h2>Peel one.<br>Throw it.</h2><div class="board">${STICKERS.map(([k, bg, t, x, y, r], i) => { if (small) [x, y] = SPOTS[i]; return `<div class="stk ${k}" data-r="${r}" style="left:${x}%;top:${y}%;${bg ? `background:${bg}` : ''}">${t.includes('<img') ? t : `<div>${t}</div>`}</div>`; }).join('')}</div>
    <div class="lform" id="talk"><div><h3>Your turn</h3><p>Tell us what you need, in your own words. A person replies within one working day.</p><p><a href="https://wa.me/919849013025?text=Honk%20honk.%20I%20saw%20the%20Loud%20SEVORA%20site." target="_blank" rel="noopener">Or honk at us on WhatsApp</a></p></div>${enquiry('loud', 'Send it')}</div></section>`; }
export const wire = root => stickers(root);

export function scene(el, { THREE, small }) {
  el.innerHTML = `<div class="lsky"></div>${CHAPS.map(c => `<div class="word" aria-hidden="true" style="--wc:${c.wc};--n:${c.w.length}">${c.w}</div>`).join('')}<canvas class="lcv"></canvas>
    <div class="chat" aria-label="Example of a call">${['Hi, my tooth is killing me. Are you open?', 'I’m the clinic’s AI helper, I’m always up. Is there any swelling or fever?', 'No, just pain.', 'The dentist can see you at 9:30. Shall I book it?'].map(x => `<p>${x}</p>`).join('')}</div>
    ${CHAPS.map(c => `<div class="cap" ${c.cc ? `style="--cc:${c.cc}"` : ''}><p ${c.id ? 'class="pick3"' : ''}>${c.t || 'Six sites, six moods. All open to walk through.'}</p>${c.btn}</div>`).join('')}`;
  const cv = el.querySelector('.lcv'), sky = el.querySelector('.lsky'), words = [...el.querySelectorAll('.word')], caps = [...el.querySelectorAll('.cap')], msgs = [...el.querySelectorAll('.chat p')], pickT = el.querySelector('.pick3'), openit = el.querySelector('.openit');

  /* the horn: a five-note highway tune, made on the spot, only ever on a tap */
  let ac;
  function honk() {
    bump = 1;
    try {
      ac ||= new (window.AudioContext || window.webkitAudioContext)(); ac.resume();
      [[0, 392, .13], [.15, 523, .13], [.3, 659, .13], [.45, 523, .13], [.6, 784, .42]].forEach(([at, f, d]) => [1, 1.26].forEach(m => {
        const o = ac.createOscillator(), g = ac.createGain(), t = ac.currentTime + at;
        o.type = 'square'; o.frequency.value = f * m; g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(.045, t + .015); g.gain.setValueAtTime(.045, t + d - .03); g.gain.linearRampToValueAtTime(0, t + d);
        o.connect(g).connect(ac.destination); o.start(t); o.stop(t + d);
      }));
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

  const side = paint(1280, 640, (g, w, h) => {
    g.fillStyle = C.leaf; g.fillRect(0, 0, w, h);
    scallop(g, 0, 26, 21, 40, C.sun, 64, 0); scallop(g, 0, h - 26, 21, 40, C.sun, 64, 0);
    g.fillStyle = C.ink; g.fillRect(44, 84, w - 88, h - 168); g.save(); g.beginPath(); g.rect(54, 94, w - 108, h - 188); g.clip(); rays(g, w / 2, h / 2, 900, 36, C.pink, '#ff6fab'); g.restore();
    lotus(g, 150, h - 120, 1.5, C.sun, C.white); lotus(g, w - 150, h - 120, 1.5, C.sun, C.white); lotus(g, w / 2, 176, .8, C.sky, C.white);
    big(g, 'SEVORA', w / 2, h / 2 + 34, 270, C.sun);
    big(g, 'websites  *  agents  *  products', w / 2, h - 138, 58, C.white);
  });
  const rear = paint(1024, 1080, (g, w, h) => {
    g.fillStyle = C.sun; g.fillRect(0, 0, w, h); scallop(g, 0, 20, 17, 40, C.pink, 64, 0); scallop(g, 0, h - 20, 17, 40, C.pink, 64, 0);
    big(g, 'HORN', w / 2, 200, 220, C.white); 
    g.save(); g.beginPath(); g.arc(w / 2, 480, 168, 0, 7); g.clip(); rays(g, w / 2, 480, 170, 20, C.red, C.sun); g.restore(); g.lineWidth = 12; g.strokeStyle = C.ink; g.beginPath(); g.arc(w / 2, 480, 168, 0, 7); g.stroke();
    big(g, 'OK', w / 2, 492, 210, C.leaf); lotus(g, 160, 600, 1.7, C.pink, C.white); lotus(g, w - 160, 600, 1.7, C.pink, C.white);
    big(g, 'PLEASE', w / 2, 800, 220, C.white); big(g, 'we are hiring clients', w / 2, 970, 66, C.sky);
  });
  const crown = paint(512, 300, (g, w, h) => { g.fillStyle = C.sky; g.fillRect(0, 0, w, h); rays(g, w / 2, h, 420, 22, C.sky, C.white); lotus(g, w / 2, h - 34, 2.3, C.pink, C.sun); lotus(g, 80, h - 20, 1.2, C.sun, C.white); lotus(g, w - 80, h - 20, 1.2, C.sun, C.white); g.lineWidth = 22; g.strokeStyle = C.red; g.strokeRect(0, 0, w, h); });
  const door = paint(300, 340, (g, w, h) => { g.fillStyle = C.red; g.fillRect(0, 0, w, h); g.lineWidth = 16; g.strokeStyle = C.sun; g.strokeRect(20, 20, w - 40, h - 40); lotus(g, w / 2, h - 60, 1.9, C.sun, C.white); });

  /* ---------- the truck ---------- */
  const r = new THREE.WebGLRenderer({ canvas: cv, alpha: true, antialias: true }); r.outputColorSpace = THREE.SRGBColorSpace;
  const sc = new THREE.Scene(), cam = new THREE.PerspectiveCamera(32, 1, .1, 120);
  sc.add(new THREE.HemisphereLight('#ffffff', '#ffd9b0', 2.35)); const sun = new THREE.DirectionalLight('#ffffff', 1.5); sun.position.set(4, 9, 9); sc.add(sun);
  const lam = (o) => new THREE.MeshLambertMaterial(typeof o === 'string' ? { color: o } : { map: o });
  const inkM = new THREE.MeshBasicMaterial({ color: C.ink, side: THREE.BackSide });
  const truck = new THREE.Group(), body = new THREE.Group(); truck.add(body); 
  function box(w, h, d, mats, x, y, z, parent = body, line = .07) {
    const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), Array.isArray(mats) ? mats : lam(mats)); m.position.set(x, y, z); parent.add(m);
    if (line) { const o = new THREE.Mesh(new THREE.BoxGeometry(w + line, h + line, d + line), inkM); m.add(o); } return m;
  }
  const S = lam(side), dark = new THREE.MeshBasicMaterial({ color: '#120b45' });
  box(4.2, 2.1, 2.1, [lam(C.leaf), dark, lam(C.sun), lam(C.ink), S, S], -.75, 2.02, 0);
  box(6.5, .26, 1.9, C.ink, -.1, .82, 0, body, 0);
  const D = lam(door); box(1.45, 1.25, 1.96, [lam(C.red), lam(C.red), lam(C.red), lam(C.ink), D, D], 2.2, 1.5, 0);
  const glass = lam('#bdeaff'); box(1.3, .72, 1.86, [glass, lam(C.red), lam(C.sun), glass, glass, glass], 2.12, 2.42, 0);
  const K = lam(crown); const cr = box(.22, 1.0, 2.3, [K, K, lam(C.pink), lam(C.pink), lam(C.pink), lam(C.pink)], 2.35, 3.22, 0); cr.rotation.z = -.16;
  box(.2, .34, 2.2, C.sun, 3.02, .98, 0); box(.1, .5, 1.3, C.ink, 2.95, 1.55, 0, body, 0);
  const lampM = new THREE.MeshBasicMaterial({ color: '#fff6c9' });
  for (const z of [-.72, .72]) { const l = new THREE.Mesh(new THREE.CylinderGeometry(.2, .2, .12, 20), lampM); l.rotation.z = Math.PI / 2; l.position.set(2.98, 1.36, z); body.add(l); }
  for (let i = 0; i < 9; i++) for (const z of [-1.1, 1.1]) { const t = new THREE.Mesh(new THREE.ConeGeometry(.09, .26, 8), lam([C.pink, C.sun, C.sky][i % 3])); t.rotation.x = Math.PI; t.position.set(-2.6 + i * .46, .66, z * .93); body.add(t); }
  const wheels = [];
  for (const x of [-2.05, -1.15, 2.15]) for (const z of [-.92, .92]) {
    const g = new THREE.Group(); const t = new THREE.Mesh(new THREE.CylinderGeometry(.5, .5, .36, 28), lam(C.ink)), h = new THREE.Mesh(new THREE.CylinderGeometry(.29, .29, .4, 8), lam(C.sun)), c = new THREE.Mesh(new THREE.CylinderGeometry(.12, .12, .44, 8), lam(C.pink));
    g.add(t, h, c); g.rotation.x = Math.PI / 2; const s = new THREE.Group(); s.add(g); s.position.set(x, .5, z); truck.add(s); wheels.push(s);
  }
  const doors = [-1, 1].map(k => { // two leaves of one painting, hinged at the outer edges
    const p = new THREE.Group(); p.position.set(-2.87, 2.02, k * 1.06); body.add(p);
    const t = rear.clone(); t.needsUpdate = true; t.repeat.set(.5, 1); t.offset.set(k < 0 ? 0 : .5, 0);
    const m = box(.08, 2.1, 1.05, [lam(C.pink), lam(t), lam(C.sun), lam(C.sun), lam(C.sun), lam(C.sun)], 0, 0, -k * .525, p, .05); return { p, k, m };
  });
  const shadow = new THREE.Mesh(new THREE.CircleGeometry(1, 40), new THREE.MeshBasicMaterial({ color: C.ink, transparent: true, opacity: .28 })); shadow.rotation.x = -Math.PI / 2; shadow.scale.set(3.7, 1.35, 1); shadow.position.y = .01; truck.add(shadow);
  const beams = [-.72, .72].map(z => { const g = new THREE.ConeGeometry(1.1, 6, 24, 1, true); g.translate(0, -3, 0); const m = new THREE.Mesh(g, new THREE.MeshBasicMaterial({ color: '#ffe06a', transparent: true, opacity: 0, side: THREE.DoubleSide, depthWrite: false })); m.rotation.z = Math.PI / 2 - .06; m.position.set(3.05, 1.36, z); body.add(m); return m; });
  const dashes = [...Array(14).keys()].map(i => { const m = new THREE.Mesh(new THREE.BoxGeometry(1.1, .02, .16), new THREE.MeshBasicMaterial({ color: '#ffffff' })); m.position.set(i * 2.4 - 16, 0, 1.75); sc.add(m); return m; });
  const puffs = [...Array(small ? 6 : 10).keys()].map(i => { const m = new THREE.Mesh(new THREE.IcosahedronGeometry(.3, 1), new THREE.MeshLambertMaterial({ color: '#fff', transparent: true })); m.userData.o = i / 10; body.add(m); return m; });

  /* ---------- the delivery: six screens on a ring ---------- */
  const ring = new THREE.Group(); sc.add(ring);
  const load = new THREE.TextureLoader();
  const cards = WORK.map((x, i) => {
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
  function resize(w, h) { W = w; H = h; const a = W / H; r.setPixelRatio(Math.min(devicePixelRatio, small ? 2 : 1.75)); r.setSize(W, H, false); cam.aspect = a; base = Math.max(12, 3.55 / (Math.tan(16 * Math.PI / 180) * a)); cam.updateProjectionMatrix(); }
  const mix = (a, b, t) => '#' + new THREE.Color(a).lerp(new THREE.Color(b), t).getHexString();
  const row = (rows, p) => { let i = 0; while (i < rows.length - 2 && p > rows[i + 1][0]) i++; const a = rows[i], b = rows[i + 1], k = ease(span(p, a[0], b[0])); return a.slice(1).map((v, n) => typeof v === 'string' ? mix(v, b[n + 1], k) : lerp(v, b[n + 1], k)); };
  const PI = Math.PI, SKY = [[0, C.sun], [.11, C.sun], [.135, '#fff3cf'], [.16, C.sky], [.3, C.sky], [.35, C.leaf], [.52, C.leaf], [.57, C.night], [.71, C.night], [.755, C.day], [.89, C.day], [.93, C.pink], [1, C.pink]];
  //            at   turn        x                   z     doors
  const MOVE = [[0, -.42, 0, 0, 0], [.1, -.32, 0, 0, 0], [.17, .62, small ? -.3 : -1.6, 0, 0], [.29, .5, small ? -.3 : -1, 0, 0], [.335, PI / 2, 0, -1, 0], [.37, PI / 2, 0, -3.2, 1], [.505, PI / 2, 0, -3.2, 1], [.53, PI / 2, 0, -1, 0], [.585, PI * 2 - .5, small ? 0 : -1.4, 0, 0], [.7, PI * 2 - .22, small ? 0 : -1.4, 0, 0], [.75, PI * 2, 0, 0, 0], [.89, PI * 2, 0, 0, 0], [.925, PI * 1.5 + .2, 0, -5, 0], [1, PI * 1.5, 0, 8, 0]];
  //           at   height look  distance side
  const CAM = [[0, 2.5, 1.62, 1, 0], [.14, 2.5, 1.62, 1, 0], [.19, 3.1, 1.7, 1.12, -1.2], [.3, 2.4, 1.7, 1.12, 1.2], [.35, 2.5, 1.62, 1, 0], [.53, 2.5, 1.62, 1, 0], [.6, 1.1, 2.4, 1.1, -1], [.71, 1.3, 2.3, 1.1, 1.5], [.76, 2.8, 2.5, 1.32, 0], [.88, 2.8, 2.5, 1.32, 0], [.93, 1.2, 1.7, 1, 0], [1, 1.2, 1.7, 1, 0]];

  function set(p, t, dt, _, opt = {}) {
    const ds = p - last; last = p; vel = lerp(vel, dt ? ds / dt : 0, .1); drive += dt * 1.1 + Math.abs(ds) * 95;
    const enter = opt.enter ?? (t0 === null ? (t0 = t, 0) : 1 - Math.pow(1 - clamp((t - t0) / 1.5), 3));
    const [turn, x, z, open] = row(MOVE, p), [ch, cl, cd, cx] = row(CAM, p);
    bump *= Math.pow(.02, dt);
    // the flip
    const j = span(p, .775, .872), air = Math.sin(PI * j), spinA = -2 * PI * ease(span(j, .08, .92)), land = span(p, .872, .885) * (1 - span(p, .885, .9));
    flip.position.set(x + (enter - 1) * 15, 1.7 + air * (small ? 3.1 : 2.5) + (opt.drop || 0), z); flip.rotation.set(0, 0, spinA + (j > 0 && j < .12 ? j * 2.5 : 0) + (opt.nose || 0)); truck.position.set(0, -1.7, 0); truck.rotation.y = turn;
    body.position.y = Math.sin(t * 11) * .012 + Math.abs(Math.sin(bump * 9)) * bump * .35 - land * .22; body.rotation.z = Math.sin(t * 5.5) * .004 - clamp(vel * 2, -.05, .05) + Math.sin(bump * 14) * bump * .05; body.scale.set(1 + bump * .03 + land * .05, 1 - bump * .05 - land * .1, 1);
    wheels.forEach(w => w.rotation.z = -drive * 1.6); shadow.material.opacity = .28 * (1 - air * .7); shadow.visible = air < .05;
    doors.forEach(d => { d.p.rotation.y = d.k * -open * 1.95; });
    dashes.forEach((d, i) => { d.position.x = ((i * 2.4 - drive * 1.3) % 33.6 + 33.6) % 33.6 - 16.8; d.visible = !opt.sea && enter > .55 && (p < .33 || p > .56) && p < .9; });
    puffs.forEach(m => { const k = (m.userData.o + t * .55) % 1; m.position.set(-3 - k * 1.7, .6 + k * 1.1, .7); m.scale.setScalar(.25 + k * 1.25); m.material.opacity = (1 - k) * .9; m.visible = open < .02 && p < .92 && air < .05; });
    const night = span(p, .555, .59) * (1 - span(p, .715, .745)); beams.forEach(b => b.material.opacity = night * .28);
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
    if (ring.visible) cards.forEach((m, i) => { const a = (i - spin) / 6 * PI * 2, k = ease(clamp(out * 1.6 - i * .1)), X = Math.sin(a) * R, Z = Math.cos(a) * R; if (Z > bz) { bz = Z; best = i; } m.position.set(X * k, lerp(1.8, (small ? 2.25 : 2.35) + Math.sin(t * 1.4 + i) * .05, k), lerp(-2, Z * .9 + .6, k)); m.rotation.y = a * k + (1 - k) * 6; m.scale.setScalar(Math.max(.001, k * (small ? .86 : 1))); });
    if (out > .6 && best !== front) { front = best; const w = WORK[best]; pickT.textContent = `${w.n}. ${w.p}`; openit.href = w.href; openit.setAttribute('aria-label', 'Open ' + w.n); }
    cv.classList.toggle('hot', out > .8);

    CHAPS.forEach((c, i) => { const inn = i ? ease(span(p, c.a - .025, c.a + .012)) : (opt.enter === undefined ? 1 : ease(span(enter, .5, 1))), ou = ease(span(p, c.b - .012, c.b + .022)), on = inn > 0 && ou < 1 && !(opt.mute && i >= opt.mute);
      const W0 = words[i], C0 = caps[i]; W0.style.visibility = C0.style.visibility = on ? 'visible' : 'hidden'; if (!on) return;
      let smash = i === 1 ? ease(span(tau, 0, .9)) : 0; // the word BORING gets knocked over too
      W0.style.transform = `translate(calc(-50% + ${(span(p, Math.max(0, c.a), c.b) - .5) * -5 + smash * 30}vw),calc(-50% + ${(1 - inn) * 90 - ou * 90 + smash * 26}svh)) rotate(${(1 - inn) * 8 - ou * 8 - 2 + smash * 38}deg)`; W0.style.opacity = opt.fade ?? 1; C0.style.opacity = Math.min(inn, 1 - ou, opt.fade ?? 1); C0.style.transform = `translateY(${(1 - inn) * 40}px)`; });
    msgs.forEach((m, i) => m.classList.toggle('on', p > .59 + i * .026 && p < .712));

    cam.position.set(cx, small ? ch + .4 : ch, base * cd); cam.lookAt(0, small ? cl - .37 : cl, 0); r.render(sc, cam);
    const dk = night > .5; return { bar: dk ? '#fff' : C.ink, ctabg: dk ? C.sun : C.ink, ctaink: dk ? C.ink : '#fff' };
  }
  let t0 = null;

  // drag the ring sideways, tap a screen to open it
  let px = 0, moved = 0;
  const down = e => { held = e.pointerId; px = e.clientX; moved = 0; };
  const move = e => { if (held === null) return; const d = (e.clientX - px) / W * -3.4; px = e.clientX; drag += d; dragV = d; moved += Math.abs(d); };
  const up = e => { if (held === null) return; held = null; if (e.type === 'pointercancel' || moved > .03) return;
    const b = cv.getBoundingClientRect(), ray = new THREE.Raycaster(); ray.setFromCamera(new THREE.Vector2((e.clientX - b.left) / b.width * 2 - 1, -(e.clientY - b.top) / b.height * 2 + 1), cam); const h = ray.intersectObjects(cards, false)[0]; if (h) visit(WORK[h.object.userData.i].href); };
  cv.addEventListener('pointerdown', down); addEventListener('pointermove', move); addEventListener('pointerup', up); addEventListener('pointercancel', up);

  return { set, resize, destroy() {
    removeEventListener('pointermove', move); removeEventListener('pointerup', up); removeEventListener('pointercancel', up); if (ac) ac.close();
    sc.traverse(o => { if (o.geometry) o.geometry.dispose(); [].concat(o.material || []).forEach(m => { m.map && m.map.dispose(); m.dispose(); }); }); r.dispose(); r.forceContextLoss();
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
