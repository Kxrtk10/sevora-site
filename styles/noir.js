/* NOIR. Black, white and one story: a pawn crosses the board and becomes a queen.
   Blinds open on the board, the pawn walks, it is crowned, a row of giant slabs falls to show our work,
   the board itself starts to spin, and an eclipse leaves the motto alone in the dark. */
import { MOTTO, WHY, SAY, STEPS, WORK, HELPERS, BASE, enquiry, clamp, lerp, ease, span, show, captions } from './core.js';
export const fonts = ['600 80px "Bodoni"', '400 17px "Instrument Sans"'];
export const needs3D = true;
export const len = [1700, 1550];
export const tailTone = { bar: '#0a0a0a', ctabg: '#0a0a0a', ctaink: '#fff' };
export const tail = () => `<section class="ntail" id="talk"><div><h2>Your move.</h2><p>${MOTTO}. Tell us the problem in your own words, and a person replies within one working day.</p><p><a href="mailto:sevora.build@gmail.com">sevora.build@gmail.com</a><br><a href="https://wa.me/919849013025" target="_blank" rel="noopener">WhatsApp +91 98490 13025</a></p></div>${enquiry('noir')}</section>`;

export function scene(el, { THREE, small }) {
  const NS = small ? 11 : 12;
  el.innerHTML = `<canvas class="ncv" aria-hidden="true"></canvas><div class="slats">${'<i></i>'.repeat(NS)}</div>`;
  const cv = el.querySelector('canvas'), slats = [...el.querySelectorAll('.slats i')], box = el.querySelector('.slats');
  const say = captions(el, [
    { a: -1, b: .045, c: 'mid nopen', h: '<h2>Every queen was once a pawn</h2>' },
    { a: .13, b: .185, c: 'top nplate', h: '<h2>It starts small</h2><p>One shop. One clinic. One person with an idea and too much to do.</p>' },
    { a: .21, b: .262, c: 'top nplate', h: `<h2>You make the first move</h2><p>${STEPS[0]} No technical language needed.</p>` },
    { a: .285, b: .335, c: 'top nplate', h: `<h2>We walk with you</h2><p>${STEPS[1]} ${STEPS[2]}</p>` },
    { a: .425, b: .50, c: 'top nplate inv', h: `<h2>${SAY[4]}</h2><p>${WHY}</p>` },
    ...WORK.map((w, i) => ({ a: .54 + i * .034, b: .54 + (i + 1) * .034 - .008, c: 'card', h: `<h2>${w.n}</h2><p>${w.y}</p><a class="go" href="${w.href}">Step inside</a>` })),
    { a: .785, b: .862, c: 'mid nplate', h: `<h2>Someone always<br>answers</h2><p>AI helpers for the calls, chats and bookings you can’t get to.</p><div class="list">${HELPERS.slice(0, 4).map(h => `<a href="${h[0]}">${h[1]}</a>`).join('')}</div>` },
    { a: .925, b: 2, c: 'mid nmot', h: `<h2 style="max-width:8em;font-size:clamp(30px,min(5vw,8.6svh),82px)">${MOTTO}</h2>` }
  ]);
  const r = new THREE.WebGLRenderer({ canvas: cv, antialias: true }); r.shadowMap.enabled = true; r.shadowMap.type = THREE.PCFSoftShadowMap; r.outputColorSpace = THREE.SRGBColorSpace;
  const sc = new THREE.Scene(), cam = new THREE.PerspectiveCamera(38, 1, .1, 140), bg = new THREE.Color('#fff'); sc.background = bg; sc.fog = new THREE.Fog('#fff', 16, 44);
  const sun = new THREE.DirectionalLight('#fff', 3.4), hemi = new THREE.HemisphereLight('#fff', '#888', 1.1); sun.castShadow = true; sun.shadow.mapSize.set(small ? 1024 : 2048, small ? 1024 : 2048); Object.assign(sun.shadow.camera, { left: -13, right: 13, top: 13, bottom: -13, near: 1, far: 50 }); sun.shadow.bias = -.0006; sun.shadow.normalBias = .03; sc.add(sun, sun.target, hemi);

  /* the board */
  const S = 2, bc = document.createElement('canvas'); bc.width = bc.height = 128; { const g = bc.getContext('2d'); g.fillStyle = '#fff'; g.fillRect(0, 0, 128, 128); g.fillStyle = '#0b0b0b'; g.fillRect(0, 0, 64, 64); g.fillRect(64, 64, 64, 64); }
  const bt = new THREE.CanvasTexture(bc); bt.wrapS = bt.wrapT = THREE.RepeatWrapping; bt.repeat.set(60 / (2 * S), 120 / (2 * S)); bt.colorSpace = THREE.SRGBColorSpace; bt.anisotropy = 8; bt.magFilter = THREE.NearestFilter;
  const floor = new THREE.Mesh(new THREE.PlaneGeometry(60, 120), new THREE.MeshStandardMaterial({ map: bt, roughness: .28, metalness: .05 })); floor.rotation.x = -Math.PI / 2; floor.position.z = -40; floor.receiveShadow = true; sc.add(floor);

  /* the pieces, turned on a lathe */
  const lathe = pts => { const g = new THREE.LatheGeometry(new THREE.SplineCurve(pts.map(p => new THREE.Vector2(p[0], p[1]))).getPoints(70).map(p => new THREE.Vector2(Math.max(0, p.x), p.y)), small ? 28 : 44); return g; };
  const base = [[0, 0], [.62, 0], [.64, .08], [.60, .2], [.5, .26], [.52, .34], [.42, .42]], W = new THREE.MeshPhysicalMaterial({ color: '#f7f7f7', roughness: .22, clearcoat: 1 }), K = new THREE.MeshPhysicalMaterial({ color: '#0c0c0c', roughness: .2, clearcoat: 1 });
  const piece = (parts, m) => { const g = new THREE.Group(); parts.forEach(([geo, x = 0, y = 0, z = 0]) => { const o = new THREE.Mesh(geo, m); o.position.set(x, y, z); o.castShadow = o.receiveShadow = true; g.add(o); }); return g; };
  const body = (h, top) => lathe([...base, [.27, .7], [.2, h * .55], [.19, h * .8], [.24, h * .9], [.42, h * .95], [.4, h], ...top]);
  const pawnG = [[body(1.05, [[.2, 1.12], [0, 1.15]])], [new THREE.SphereGeometry(.34, 30, 20), 0, 1.38]];
  const queenG = [[body(2.1, [[.2, 2.18], [.24, 2.4], [.42, 2.78], [.3, 2.8], [0, 2.72]])], ...[...Array(8).keys()].map(i => [new THREE.SphereGeometry(.085, 12, 10), Math.cos(i * Math.PI / 4) * .37, 2.86, Math.sin(i * Math.PI / 4) * .37]), [new THREE.SphereGeometry(.15, 16, 12), 0, 2.95]];
  const kingG = [[body(2.3, [[.2, 2.4], [.26, 2.6], [.4, 2.95], [.3, 3.05], [0, 3.12]])], [new THREE.BoxGeometry(.11, .5, .11), 0, 3.34], [new THREE.BoxGeometry(.34, .11, .11), 0, 3.4]];
  const bishopG = [[body(1.75, [[.18, 1.85], [.33, 2.1], [.26, 2.4], [.06, 2.62], [0, 2.62]])], [new THREE.SphereGeometry(.09, 12, 10), 0, 2.68]];
  const rookG = [[body(1.35, [[.34, 1.45], [.44, 1.5], [.44, 1.78], [0, 1.78]])], ...[...Array(6).keys()].map(i => [new THREE.BoxGeometry(.2, .22, .16), Math.cos(i * Math.PI / 3) * .34, 1.88, Math.sin(i * Math.PI / 3) * .34])];
  const at = (g, file, rank) => { g.position.set((file + .5) * S, 0, -(rank + .5) * S); sc.add(g); return g; };
  const pawn = at(piece(pawnG, W), 0, 0), queen = at(piece(queenG, W), 0, 7); pawn.scale.setScalar(1.12); queen.scale.setScalar(1.25);
  const guard = []; // the other side, watching
  [[rookG, -3, 2], [bishopG, 2, 2], [pawnG, -2, 4], [kingG, 3, 4], [bishopG, -3, 5], [rookG, 2, 6], [pawnG, 1, 4], [kingG, -2, 7], [pawnG, 3, 1], [pawnG, -2, 1], [rookG, -4, 8], [bishopG, 3, 8], [queenG, -4, 4]].forEach(([g, f, k]) => { const o = at(piece(g, K), f, k); o.scale.setScalar(1.3); guard.push(o); });
  const court = [...Array(small ? 10 : 16).keys()].map(i => { const a = i / (small ? 10 : 16) * Math.PI * 2, o = piece(pawnG, W); o.position.set(S / 2 + Math.cos(a) * 5.4, 0, -7.5 * S + Math.sin(a) * 5.4); sc.add(o); return o; }); // everyone who helped

  /* the slabs: six sites, standing like dominoes */
  const DZ = -60, load = new THREE.TextureLoader(), bw = 6.4, bh = 4, slabs = WORK.map((w, i) => { const t = load.load(w.img); const f = new THREE.ShaderMaterial({ uniforms: { m: { value: t }, dim: { value: 1 } }, vertexShader: 'varying vec2 u; void main(){ u = uv; gl_Position = projectionMatrix*modelViewMatrix*vec4(position,1.); }', fragmentShader: 'uniform sampler2D m; uniform float dim; varying vec2 u; void main(){ vec3 c = texture2D(m,u).rgb; float l = dot(c, vec3(.3,.59,.11)); l = smoothstep(.04,.86,l); gl_FragColor = vec4(vec3(l*dim),1.); }' });
    const g = new THREE.Group(), e = new THREE.MeshStandardMaterial({ color: i % 2 ? '#fff' : '#111', roughness: .4 }), m = new THREE.Mesh(new THREE.BoxGeometry(bw + .5, bh + .5, .42), e); m.position.y = (bh + .5) / 2; m.castShadow = m.receiveShadow = true; const pic = new THREE.Mesh(new THREE.PlaneGeometry(bw, bh), f); pic.position.set(0, (bh + .5) / 2, .215); g.add(m, pic); g.position.set(1, 0, DZ - i * 2.6); sc.add(g); return { g, pic, f }; });

  /* the spinning board and the eclipse, painted straight on the lens */
  const U = { t: { value: 0 }, k: { value: 0 }, a: { value: 1 }, e: { value: 0 }, w: { value: 0 }, z: { value: 0 } };
  const lens = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), new THREE.ShaderMaterial({ uniforms: U, transparent: true, depthTest: false, vertexShader: 'varying vec2 u; void main(){ u = uv*2.-1.; gl_Position = vec4(position.xy,0.,1.); }', fragmentShader: `precision highp float; uniform float t,k,a,e,w,z; varying vec2 u;
    float ck(vec2 p){ vec2 q = sin(p*3.14159); float v = q.x*q.y; return smoothstep(-.06,.06,v); }
    void main(){ vec2 p = u; p.x *= a; float r = length(p), th = atan(p.y,p.x);
      // a chessboard rolled into a tunnel, twisting; then its rings turn to spirals
      vec2 tun = vec2(th/3.14159*8. + .9*sin(t*.35) + z*2.2/(r+.35), 1.25/(r+.02) + z*9.); float c1 = ck(tun);
      float sp = smoothstep(-.12,.12, sin(th*6. + 9.*log(r+.02) - z*26.)); float c = mix(c1, sp, smoothstep(.45,.62,z));
      c = mix(c, .0, smoothstep(.16,.0,r)*(1.-smoothstep(.45,.62,z)));
      // the eclipse
      float R = .62*min(1.,a*1.25), ray = .5+.5*sin(th*11.+t*.5)*sin(th*23.-t*.8), cor = exp(-(r-R)*mix(5.5,3.2,ray))*step(R,r); float ecl = mix(0., 1., clamp(cor*1.05,0.,1.)); ecl *= smoothstep(R-.004,R+.004,r);
      float inR = e*3.2; float cc = mix(c, ecl, smoothstep(.0,.25, e*3. - r*.9)); cc = mix(cc, 1., smoothstep(0.,.08, w*4. - max(0., r-R)*1.0 - .04)*step(R,r)*step(.001,w)); 
      float hole = k >= 1. ? 1. : smoothstep(0.,.01, k*2.9 - r); gl_FragColor = vec4(vec3(cc), hole); }` })); lens.frustumCulled = false; lens.renderOrder = 9; sc.add(lens);

  let wd = 1, ht = 1; const P = new THREE.Vector3(), L = new THREE.Vector3(), row = (rows, p) => { let i = 0; while (i < rows.length - 2 && p > rows[i + 1][0]) i++; const a = rows[i], b = rows[i + 1], k = ease(span(p, a[0], b[0])); return a.slice(1).map((v, n) => lerp(v, b[n + 1], k)); };
  function resize(a, b) { wd = a; ht = b; r.setPixelRatio(Math.min(devicePixelRatio, small ? 1.75 : 1.75)); r.setSize(a, b, false); cam.aspect = a / b; cam.fov = a < b ? 56 : 38; cam.updateProjectionMatrix(); U.a.value = a / b; const h = b / NS; slats.forEach((s, i) => { s.style.top = i * h + 'px'; s.style.height = h + 1 + 'px'; }); }
  const Z7 = -7.5 * S, D0 = DZ + (small ? 15 : 11.5);
  //          at    x    y    z      look x y z
  const CAM = [[0, 1, 9, 7, 1, 0, -6], [.09, -1.6, 2.6, 4.6, 1, 1.2, -2.4], [.2, -2.6, 1.5, -1.0, 1.2, 1.3, -6.5], [.3, 4.2, 1.2, -5.0, .8, 1.5, -12], [.37, 1, 1.5, -8.6, 1, 1.7, Z7], [.42, 5.2, 2.2, -9.4, 1, 2.0, Z7], [.505, -4.6, 3.6, -9.0, 1, 1.7, Z7], [.55, 1, 3.4, D0, 1, 2.5, DZ], [.745, 1, 3.4, D0 - 13, 1, 2.4, DZ - 13], [.79, 1, 2.3, D0 - 22, 1, 2.3, DZ - 22]];

  function set(p, t, dt, rush, opt = {}) {
    // blinds
    if (show(box, p < .115)) slats.forEach((s, i) => { const k = ease(span(p, .03 + i * .0028, .078 + i * .0028)); s.style.transform = `rotateX(${k * 88}deg) scaleY(${1 - k * .25})`; s.style.opacity = 1 - span(p, .09, .113); });
    // the walk: seven squares, seven hops
    const hop = span(p, .10, .365) * 7, h = Math.min(6, Math.floor(hop)), f = ease(span(hop - h, .3, .95)), jump = Math.sin(f * Math.PI);
    const crown = span(p, .365, .41); pawn.position.set(S / 2, jump * 1.0 + ease(crown) * .9, -(h + f + .5) * S); pawn.rotation.set(-jump * .22, crown * 22, 0);
    const turn = ease(span(crown, .45, .75)); pawn.scale.set(1.12 * (1 - turn), 1.12 * (1 + turn * .8), 1.12 * (1 - turn)); pawn.visible = turn < .99;
    const q = ease(span(crown, .5, 1)); queen.visible = q > .01; queen.scale.set(1.35 * q, 1.35 * lerp(.5, 1, q), 1.35 * q); queen.rotation.y = (1 - q) * 12 + t * .25; queen.position.y = Math.sin(q * Math.PI) * .5;
    guard.forEach((g, i) => { const k = ease(span(p, .385 + (i % 5) * .008, .43 + (i % 5) * .008)); g.rotation.z = k * (i % 2 ? 1.5 : -1.5); g.position.y = k * .5; g.visible = p < .56; }); // the other side falls
    court.forEach((c, i) => { const k = ease(span(p, .43 + i * .002, .465 + i * .002)); c.visible = k > .01 && p < .56; c.scale.setScalar(Math.max(.001, k)); c.position.y = Math.abs(Math.sin(t * 2.2 + i)) * .12 * k; c.rotation.x = 0; });
    // the slabs fall one after another
    const dark = ease(span(p, .39, .42)) * (1 - ease(span(p, .505, .54))); // the crowning happens in the dark
    slabs.forEach((s, i) => { const at = .54 + (i + 1) * .034 - .012, k = span(p, at, at + .02), fall = i < 5 ? k * k * 1.5 : 0; s.g.rotation.x = fall; s.g.visible = p > .47 && p < .83; });
    const [x, y, z, lx, ly, lz] = row(CAM, p), port = wd < ht ? 1.18 : 1; P.set(x, y * (port > 1 ? 1.1 : 1), z); L.set(lx, ly, lz); if (port > 1) { const up = ease(span(p, .39, .43)) * (1 - ease(span(p, .50, .54))) * 1.5; L.y += up; P.y += up * .4; } if (port > 1) P.sub(L).multiplyScalar(port).add(L);
    cam.position.copy(P); cam.lookAt(L); cam.rotateZ(Math.sin(p * 14) * .02);
    const sh = cam.aspect > 1.1 ? .17 * ease(span(p, .09, .14)) * (1 - ease(span(p, .72, .75))) : 0; sh > .001 ? cam.setViewOffset(wd, ht, -wd * sh, 0, wd, ht) : cam.clearViewOffset();
    bg.setScalar(1 - dark); sc.fog.color.copy(bg); hemi.intensity = lerp(1.1, .12, dark); sun.intensity = lerp(3.4, 4.6, dark); sun.position.set(L.x + lerp(-9, 5, dark), lerp(9, 11, dark), L.z + 7); sun.target.position.copy(L);
    // the lens
    const k = opt.spin ?? ease(span(p, .745, .79)), e = ease(span(p, .872, .925)), w = span(p, .985, 1); lens.visible = k > .001; U.k.value = k; U.e.value = e; U.w.value = 0; U.t.value = t; U.z.value = (opt.spin ?? 0) * .28 + span(p, .745, .90) + t * .012;
    say(p); const mot = e > .5; el.style.setProperty('--tc', mot || dark > .5 ? '#fff' : '#0a0a0a');
    r.shadowMap.autoUpdate = k < 1; if (k >= 1) { floor.visible = false; slabs.forEach(s => s.g.visible = false); } else floor.visible = true;
    r.render(sc, cam);
    const inv = p < .042 || dark > .5 || e > .5; return { bar: inv ? '#fff' : '#0a0a0a', ctabg: inv ? '#fff' : '#0a0a0a', ctaink: inv ? '#0a0a0a' : '#fff' };
  }
  return { set, resize, destroy() { sc.traverse(o => { o.geometry && o.geometry.dispose(); [].concat(o.material || []).forEach(m => { m.map && m.map.dispose(); m.dispose(); }); }); slabs.forEach(s => s.f.uniforms.m.value.dispose()); r.dispose(); r.forceContextLoss(); } };
}
