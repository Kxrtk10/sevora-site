/* LOUD. A hand-painted Indian truck drives through the page, turns round, throws its doors open and delivers the work. It honks. */
import { WORK, enquiry, clamp, lerp, ease, span, progress, glide, visit } from './core.js';
export const fonts = ['400 80px "Modak"', '650 20px "Anek Latin"'];
export const needs3D = true;

const C = { ink: '#1a1160', pink: '#ff3f8e', sun: '#ffc21a', leaf: '#19c37d', sky: '#37b6ff', white: '#ffffff', red: '#ff5a2b' };
const CHAPS = [
  { w: 'SEVORA', wc: C.pink, a: -1, b: .15, t: 'We make websites and AI helpers for any business that’s tired of being boring.', btn: '<button type="button" class="lbtn" data-honk>Honk</button>' },
  { w: '2014?', wc: C.sun, a: .16, b: .32, t: 'If your website looks like everyone else’s, people scroll past it. We make the kind they screenshot.', btn: '<a class="lbtn" href="websites.html">How we do it</a>' },
  { w: 'FRESH', wc: C.white, a: .36, b: .69, t: '', id: 'pick3', btn: '<a class="lbtn" id="openit" href="work.html">Open it</a>' },
  { w: '2 AM', wc: C.sky, cc: '#fff', a: .74, b: .87, t: 'A customer calls. Our AI helper answers. You stay asleep.', btn: '<a class="lbtn" href="demos/voice.html">Hear the call</a>' },
  { w: 'EASY!', wc: C.sun, a: .905, b: 2, t: 'Tell us the problem. We build the fix. Then we stay and make it better.', btn: '<a class="lbtn" href="#talk" data-talk>Tell us</a>' }
];
const STICKERS = [
  ['round', C.sun, '11<small>AI demos to try</small>', 4, 6, -8], ['', C.leaf, 'HORN OK<br>PLEASE', 26, 2, 5], ['', C.sky, 'No<br>templates', 53, 8, -6],
  ['hex', '', '<img src="media/brand/sevora-icon-512.png" alt="SEVORA" width="132" height="132" style="border-radius:28px" loading="lazy">', 77, 3, 9],
  ['', C.white, 'ClinicFlow<small>for clinics, in the making</small>', 6, 46, 6], ['', C.sun, 'Astra<small>for students, in the making</small>', 36, 40, -4], ['', C.red, 'FuelFlow<small>for food and mood, in the making</small>', 58, 50, 4],
  ['round', C.leaf, 'Made in<br>Hyderabad', 78, 58, -10], ['', C.sky, 'Runs on<br>chai', 24, 74, -7]
];

const SPOTS = [[2, 0], [44, 3], [50, 17], [8, 27], [40, 34], [2, 52], [46, 55], [4, 74], [58, 80]];   // where the stickers sit on a phone

export function mount(root, { THREE, calm, small }) {
  root.innerHTML = `<h1 class="sr">SEVORA, a product studio in Hyderabad</h1><section class="lo"><div class="stage">
    ${CHAPS.map(c => `<div class="word" aria-hidden="true" style="--wc:${c.wc};--n:${c.w.length}">${c.w}</div>`).join('')}
    <canvas></canvas>
    <div class="chat" aria-label="Example of a call">${['Hi, my tooth is killing me. Are you open?', 'I’m the clinic’s assistant, I’m always up. Is there any swelling or fever?', 'No, just pain.', 'The dentist can see you at 9:30. Shall I book it?'].map(x => `<p>${x}</p>`).join('')}</div>
    ${CHAPS.map(c => `<div class="cap" ${c.cc ? `style="--cc:${c.cc}"` : ''}><p ${c.id ? `id="${c.id}"` : ''}>${c.t || 'Six sites, six moods. All open to walk through.'}</p>${c.btn}</div>`).join('')}
  </div></section>
  <section class="wall"><h2>Peel one.<br>Throw it.</h2><div class="board">${STICKERS.map(([k, bg, t, x, y, r], i) => { if (small) [x, y] = SPOTS[i]; return `<div class="stk ${k}" data-r="${r}" style="left:${x}%;top:${y}%;${bg ? `background:${bg}` : ''}">${t.includes('<img') ? t : `<div>${t}</div>`}</div>`; }).join('')}</div>
    <div class="lform" id="talk"><div><h3>Your turn</h3><p>Tell us what you need, in your own words. A person replies within one working day.</p><p><a href="https://wa.me/919849013025?text=Honk%20honk.%20I%20saw%20the%20Loud%20SEVORA%20site." target="_blank" rel="noopener">Or honk at us on WhatsApp</a></p></div>${enquiry('loud', 'Send it')}</div></section>`;

  const sec = root.querySelector('.lo'), stage = root.querySelector('.stage'), cv = root.querySelector('canvas');
  const words = [...root.querySelectorAll('.word')], caps = [...root.querySelectorAll('.cap')], msgs = [...root.querySelectorAll('.chat p')];
  const pickT = root.querySelector('#pick3'), openit = root.querySelector('#openit');
  const talk = () => glide(root.querySelector('#talk').getBoundingClientRect().top + scrollY - 90);
  const undo = stickers(root);

  /* the horn: a five-note highway tune, made on the spot, only ever on a tap */
  let ac, bump = 0;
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
  root.addEventListener('click', e => { if (e.target.closest('[data-honk]')) honk(); if (e.target.closest('[data-talk]')) { e.preventDefault(); talk(); } });
  if (calm) return { talk, destroy: undo };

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
  const truck = new THREE.Group(), body = new THREE.Group(); truck.add(body); sc.add(truck);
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

  let base = 11, W = 1, H = 1, s = 0, drive = 0, vel = 0, front = -1, t0 = null, drag = 0, dragV = 0, held = null;
  function resize() {
    W = innerWidth; H = stage.clientHeight; const a = W / H;
    r.setPixelRatio(Math.min(devicePixelRatio, small ? 2 : 1.75)); r.setSize(W, H, false);
    cam.aspect = a; base = Math.max(12, 3.55 / (Math.tan(16 * Math.PI / 180) * a)); cam.updateProjectionMatrix();
  }
  const mix = (a, b, t) => '#' + new THREE.Color(a).lerp(new THREE.Color(b), t).getHexString();
  const BG = [[0, C.sun], [.14, C.sun], [.2, C.sky], [.33, C.sky], [.4, C.leaf], [.68, C.leaf], [.74, '#1f1579'], [.87, '#1f1579'], [.92, C.pink], [1, C.pink]];
  const row = (rows, p) => { let i = 0; while (i < rows.length - 2 && p > rows[i + 1][0]) i++; const a = rows[i], b = rows[i + 1], k = ease(span(p, a[0], b[0])); return a.slice(1).map((v, n) => typeof v === 'string' ? mix(v, b[n + 1], k) : lerp(v, b[n + 1], k)); };
  //            at   turn   x     z    closer  doors
  const MOVE = [[0, -.42, 0, 0, 0, 0], [.13, -.32, 0, 0, 0, 0], [.21, .5, 0, 0, .06, 0], [.32, .75, 0, 0, .06, 0], [.39, Math.PI / 2, 0, -1, 0, 0], [.43, Math.PI / 2, 0, -3.2, 0, 1], [.67, Math.PI / 2, 0, -3.2, 0, 1], [.7, Math.PI / 2, 0, -1, 0, 0], [.76, Math.PI * 2 - .45, small ? 0 : -1.5, 0, 0, 0], [.86, Math.PI * 2 - .4, small ? 0 : -1.5, 0, 0, 0], [.93, Math.PI * 4 - .5, 0, 0, 0, 0], [1, Math.PI * 4 - .15, 0, 0, .04, 0]];

  function frame(t, dt) {
    if (sec.getBoundingClientRect().bottom < -40) return;     // the truck has left: stop drawing
    if (t0 === null) t0 = t;
    const p0 = progress(sec), ds = (p0 - s) * (1 - Math.exp(-dt * 6.5)); s += ds; vel = lerp(vel, ds * 60, .1);
    const arrive = 1 - Math.pow(1 - clamp((t - t0) / 1.5), 3);
    const [turn, x, z, near, open] = row(MOVE, s);
    drive += dt * 3 * (1 - arrive) + ds * 60 + dt * .9;
    truck.position.set(x + (arrive - 1) * 15, 0, z); truck.rotation.y = turn;
    bump *= Math.pow(.02, dt);
    body.position.y = Math.sin(t * 11) * .012 + Math.abs(Math.sin(bump * 9)) * bump * .35; body.rotation.z = Math.sin(t * 5.5) * .004 - clamp(vel, -.4, .4) * .1 + Math.sin(bump * 14) * bump * .05;
    body.scale.set(1 + bump * .03, 1 - bump * .05, 1);
    wheels.forEach(w => w.rotation.z = -drive * 1.6);
    doors.forEach(d => { d.p.rotation.y = d.k * -open * 1.95; });
    dashes.forEach((d, i) => { d.position.x = ((i * 2.4 - drive * 1.3) % 33.6 + 33.6) % 33.6 - 16.8; d.visible = s < .36 || s > .75; });
    puffs.forEach(m => { const k = (m.userData.o + t * .55) % 1; m.position.set(-3 - k * 1.7, .6 + k * 1.1, .7); m.scale.setScalar(.25 + k * 1.25); m.material.opacity = (1 - k) * .9; m.visible = open < .02 && true; });
    const night = span(s, .71, .76) * (1 - span(s, .87, .9)); beams.forEach(b => b.material.opacity = night * .28);
    [bgc] = row(BG, s); stage.style.setProperty('--sky', bgc);

    // the ring
    const out = ease(span(s, .4, .47)) * (1 - ease(span(s, .66, .7))); dragV *= .93; if (held === null) drag += dragV;
    const spin = span(s, .46, .66) * 5 + drag, R = small ? 2.9 : 3.9; ring.visible = out > .002;
    let best = 0, bz = -9;
    cards.forEach((m, i) => {
      const a = (i - spin) / 6 * Math.PI * 2, k = ease(clamp(out * 1.6 - i * .1));
      const cx = Math.sin(a) * R, cz = Math.cos(a) * R; if (cz > bz) { bz = cz; best = i; }
      m.position.set(cx * k, lerp(1.8, (small ? 2.25 : 2.35) + Math.sin(t * 1.4 + i) * .05, k), lerp(-2, cz * .9 + .6, k)); m.rotation.y = a * k + (1 - k) * 6; m.scale.setScalar(Math.max(.001, k * (small ? .86 : 1)));
    });
    if (out > .6 && best !== front) { front = best; const w = WORK[best]; pickT.textContent = `${w.n}. ${w.p}`; openit.href = w.href; openit.textContent = 'Open it'; openit.setAttribute('aria-label', 'Open ' + w.n); }
    cv.classList.toggle('hot', out > .8);

    // big words behind, plain words in front
    CHAPS.forEach((c, i) => {
      const inn = i ? ease(span(s, c.a - .03, c.a + .015)) : 1, ou = ease(span(s, c.b - .015, c.b + .03)), on = inn > 0 && ou < 1;
      const W0 = words[i], C0 = caps[i]; W0.style.visibility = C0.style.visibility = on ? 'visible' : 'hidden'; if (!on) return;
      const drift = (span(s, Math.max(0, c.a), c.b) - .5) * -5;
      W0.style.transform = `translate(calc(-50% + ${drift}vw),calc(-50% + ${(1 - inn) * 90 - ou * 90}svh)) rotate(${(1 - inn) * 8 - ou * 8 - 2}deg)`;
      C0.style.opacity = Math.min(inn, 1 - ou); C0.style.transform = `translateY(${(1 - inn) * 40}px)`;
    });
    msgs.forEach((m, i) => m.classList.toggle('on', s > .755 + i * .026 && s < .87));
    const dk = night > .5 && scrollY < sec.offsetHeight - 60, B = document.querySelector('.bar').style; B.setProperty('--bar', dk ? '#fff' : C.ink); B.setProperty('--ctabg', dk ? C.sun : C.ink); B.setProperty('--ctaink', dk ? C.ink : '#fff');

    cam.position.set(0, small ? 2.9 : 2.5, base * (1 - near)); cam.lookAt(0, small ? 1.25 : 1.62, 0);
    r.render(sc, cam);
  }
  let bgc;

  // drag the ring sideways, tap a screen to open it
  let px = 0, moved = 0;
  const down = e => { held = e.pointerId; px = e.clientX; moved = 0; };
  const move = e => { if (held === null) return; const d = (e.clientX - px) / W * -3.4; px = e.clientX; drag += d; dragV = d; moved += Math.abs(d); };
  const up = e => {
    if (held === null) return; held = null; if (e.type === 'pointercancel' || moved > .03) return;
    const b = cv.getBoundingClientRect(), ray = new THREE.Raycaster(); ray.setFromCamera(new THREE.Vector2((e.clientX - b.left) / b.width * 2 - 1, -(e.clientY - b.top) / b.height * 2 + 1), cam);
    const h = ray.intersectObjects(cards, false)[0]; if (h) visit(WORK[h.object.userData.i].href);
  };
  cv.addEventListener('pointerdown', down); addEventListener('pointermove', move); addEventListener('pointerup', up); addEventListener('pointercancel', up);

  return { frame, resize, talk, destroy() {
    undo(); removeEventListener('pointermove', move); removeEventListener('pointerup', up); removeEventListener('pointercancel', up);
    document.querySelector('.bar').removeAttribute('style'); if (ac) ac.close();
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
