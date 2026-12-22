/* TIDE. Thousands of hexagon columns behave like water. You fly over them from sunrise to night,
   and at the end the sea arranges itself into the SEVORA mark. The columns move on the graphics chip, so phones cope. */
import { WORK, enquiry, clamp, lerp, ease, span, progress, glide, visit } from './core.js';
export const fonts = ['500 80px "Barlow C"', '400 18px "Barlow"'];
export const needs3D = true;

const A = .135, B = .62, GAP = (B - A) / 6;           // where the six sites sit along the flight
export function mount(root, { THREE, calm, small }) {
  root.innerHTML = `<h1 class="sr">SEVORA, a product studio in Hyderabad</h1><section class="ti"><div class="stage"><canvas aria-hidden="true"></canvas>
    <div class="tx" data-a="-1" data-b=".09"><h2>The world keeps moving</h2><p>We help you keep up, with websites, AI helpers and products that are easy to use. For any business, big or small.</p></div>
    ${WORK.map((w, i) => `<div class="tx site" data-a="${A + i * GAP}" data-b="${A + (i + 1) * GAP - .012}"><h2>${w.n}</h2><div><p>${w.p}</p><a href="${w.href}">Step inside</a></div></div>`).join('')}
    <div class="tx" data-a=".645" data-b=".82" data-c="#ffffff"><h2 style="max-width:16em">This is what a phone call looks like</h2><p>Our AI helpers pick up, listen and book for you, day or night. Try any of our eleven demos.</p><div class="agents"><a href="demos/voice.html">Talk to one</a><a href="demos/autopilot.html">Watch eight run a café</a><a href="demos/pitch.html">Practise a pitch</a><a href="automations.html#demos">See all eleven</a></div></div>
    <p class="t-hint">Scroll to fly</p></div></section>
    <section class="tend" id="talk"><div><h2>Your constant in an evolving world</h2><p>Tell us the problem in your own words. We suggest the smallest thing that fixes it, build it, and stay to make it better.</p><p>A person replies within one working day.</p><p><a href="mailto:sevora.build@gmail.com">sevora.build@gmail.com</a><br><a href="https://wa.me/919849013025" target="_blank" rel="noopener">WhatsApp +91 98490 13025</a></p></div>${enquiry('tide')}</section>`;
  const talk = () => glide(root.querySelector('#talk').getBoundingClientRect().top + scrollY - 40);
  if (calm) return { talk, destroy() {} };

  const sec = root.querySelector('.ti'), stage = root.querySelector('.stage'), cv = root.querySelector('canvas'), hint = root.querySelector('.t-hint');
  const texts = [...root.querySelectorAll('.tx')].map(el => ({ el, a: +el.dataset.a, b: +el.dataset.b, c: el.dataset.c }));
  const r = new THREE.WebGLRenderer({ canvas: cv, antialias: !small, powerPreference: 'high-performance' }); r.outputColorSpace = THREE.LinearSRGBColorSpace;
  THREE.ColorManagement.enabled = false;
  const sc = new THREE.Scene(), cam = new THREE.PerspectiveCamera(50, 1, .1, 200);

  /* ---------- the sea ---------- */
  const NX = small ? 52 : 86, NZ = small ? 88 : 104, RX = .5, DX = RX * Math.sqrt(3), DZ = RX * 1.5, LZ = NZ * DZ, END = -176;
  const cyl = new THREE.CylinderGeometry(RX * .965, RX * .965, 1, 6, 1); cyl.translate(0, .5, 0);
  const g = new THREE.InstancedBufferGeometry(); const flat = cyl.toNonIndexed(); flat.computeVertexNormals();
  g.setAttribute('position', flat.attributes.position); g.setAttribute('normal', flat.attributes.normal);
  const off = new Float32Array(NX * NZ * 3); let n = 0;
  for (let z = 0; z < NZ; z++) for (let x = 0; x < NX; x++) { off[n++] = (x - NX / 2 + (z % 2) * .5) * DX; off[n++] = z * DZ; off[n++] = Math.random(); }
  g.setAttribute('off', new THREE.InstancedBufferAttribute(off, 3)); g.instanceCount = NX * NZ;
  const mark = new THREE.TextureLoader().load('media/brand/sevora-mark.webp'); mark.generateMipmaps = false; mark.minFilter = THREE.LinearFilter;
  const col = h => new THREE.Color(h);
  const U = { vz: { value: small ? 34 : 25 }, t: { value: 0 }, cz: { value: 0 }, L: { value: LZ }, wave: { value: 1 }, voice: { value: 0 }, logo: { value: 0 }, end: { value: END }, ptr: { value: new THREE.Vector3(0, -99, 0) }, poke: { value: 0 }, mark: { value: mark }, deep: { value: col('#c9506a') }, top: { value: col('#ff9f8a') }, foam: { value: col('#fff0dc') }, sky: { value: col('#f6c3b4') }, far: { value: small ? 46 : 58 }, eye: { value: new THREE.Vector3() } };
  const M = new THREE.ShaderMaterial({ uniforms: U, vertexShader: `
    attribute vec3 off; uniform float vz,t,cz,L,wave,voice,logo,end,poke; uniform vec3 ptr,eye; uniform sampler2D mark; varying float vH,vUp,vS,vD,vG,vR;
    void main(){
      float z = cz + 9. - mod(cz + 9. + off.y, L); vec2 p = vec2(off.x, z);
      float h = sin(p.x*.34 + t*.9 + sin(p.y*.21)*1.4)*.62 + sin(p.y*.42 - t*1.15 + p.x*.12)*.62 + sin((p.x+p.y)*.9 + t*1.7)*.16;
      h = 1.7 + h*wave;
      float d = distance(p, ptr.xz); h += poke*exp(-d*d*.16)*1.7*(.75+.25*sin(d*2.4-t*6.));
      // a voice: bars across the water, loudest in the middle
      float near = exp(-pow((z-(cz-vz))*.16,2.)); float bar = abs(sin(p.x*.83+t*5.1)*sin(p.x*.31-t*3.3)) + .55*abs(sin(p.x*1.9-t*7.3));
      h += voice*near*bar*(6.6-vz*.108)*exp(-p.x*p.x*.004);
      // the mark, read from the logo itself
      vec2 q = vec2(p.x/27. + .5, .5 - (z-end)/33.); float inside = step(0.,q.x)*step(q.x,1.)*step(0.,q.y)*step(q.y,1.);
      float a = texture2D(mark, clamp(q,0.,1.)).a*inside; float lg = smoothstep(.3,.75,a)*smoothstep(0.,1.,logo*1.6-off.z*.6);
      h = mix(h, .9 + .25*sin(t+off.z*6.28), logo*.8) + lg*2.6; vG = lg;
      vec3 w = vec3(off.x + position.x, position.y*h, z + position.z);
      vH = h; vUp = normal.y; vS = dot(normal, normalize(vec3(-.45,.3,.75)))*.5+.5; vR = off.z; vG = lg; vD = distance(w, eye);
      gl_Position = projectionMatrix*viewMatrix*vec4(w,1.); }`, fragmentShader: `
    precision highp float; uniform vec3 deep,top,foam,sky; uniform float far,logo; varying float vH,vUp,vS,vD,vG,vR;
    void main(){
      float up = step(.5,vUp); vec3 c = mix(deep, top, clamp((vH-.5)*.42,0.,1.)); c = mix(c, foam, smoothstep(2.5,3.6,vH)*.85*(1.-logo));
      c *= .95+.1*vR; vec3 s = mix(deep*.72, c, vS*.62); c = mix(s, c, up);
      vec3 gold = mix(vec3(.55,.33,.12), vec3(.96,.76,.42), up*.85+vS*.15); c = mix(c, gold, vG);
      c = mix(c, sky, smoothstep(far*.38, far, vD)*(1.-logo)); gl_FragColor = vec4(c,1.); }` });
  const sea = new THREE.Mesh(g, M); sea.frustumCulled = false; sc.add(sea);

  /* ---------- the six sites: hexagon windows standing in the water ---------- */
  const PATH = 132, zAt = p => -PATH * span(p, 0, .84);
  const hex = R => { const s = new THREE.Shape(); for (let i = 0; i < 6; i++) { const a = i * Math.PI / 3 + Math.PI / 6; s[i ? 'lineTo' : 'moveTo'](Math.cos(a) * R, Math.sin(a) * R); } return s; };
  const R0 = small ? 2.15 : 2.9, face = new THREE.ShapeGeometry(hex(R0)); { const q = face.attributes.position, uv = face.attributes.uv; for (let i = 0; i < q.count; i++) uv.setXY(i, q.getX(i) / (R0 * 3.2) + .5, q.getY(i) / (R0 * 2) + .5); }
  const rim = new THREE.ExtrudeGeometry(hex(R0 * 1.06), { depth: .5, bevelEnabled: false });
  const sites = WORK.map((w, i) => {
    const t = new THREE.TextureLoader().load(w.img); const m = new THREE.Group();
    const f = new THREE.Mesh(face, new THREE.MeshBasicMaterial({ map: t, transparent: true })), b = new THREE.Mesh(rim, new THREE.MeshBasicMaterial({ color: '#ffffff', transparent: true })); b.position.z = -.53;
    m.add(b, f); m.position.set((i % 2 ? 1 : -1) * (small ? .15 : 1.9), 3.3, zAt(A + (i + .62) * GAP) - (small ? 11 : 9.5)); f.userData.i = i; sc.add(m); return { m, f, b };
  });

  /* ---------- a day passes ---------- */
  //        at    sky        deep       crest      foam
  const DAY = [[0, '#f8c9b8', '#c14f6c', '#ff9d86', '#fff1df'], [.13, '#f8c9b8', '#c14f6c', '#ff9d86', '#fff1df'], [.24, '#a9dbf5', '#0d6a93', '#2fb0c9', '#ffffff'], [.47, '#a9dbf5', '#0d6a93', '#2fb0c9', '#ffffff'], [.62, '#6a55b8', '#2c1f7a', '#8a5fd6', '#ffc9d8'], [.8, '#33268a', '#1a1460', '#5b46c4', '#ff9fc0'], [.9, '#071a33', '#061530', '#12386b', '#bfe0ff'], [1, '#071a33', '#061530', '#12386b', '#bfe0ff']].map(r => [r[0], ...r.slice(1).map(col)]);
  const bg = new THREE.Color(); sc.background = bg;
  let s = 0, W = 1, H = 1, mx = 0, my = 0, tx = 0, ty = 0, lastMove = -9, now = 0;
  function resize() { W = innerWidth; H = stage.clientHeight; r.setPixelRatio(Math.min(devicePixelRatio, 1.5)); r.setSize(W, H, false); cam.aspect = W / H; cam.fov = W < H ? 62 : 50; cam.updateProjectionMatrix(); }
  const ray = new THREE.Raycaster(), v2 = new THREE.Vector2(), plane = new THREE.Plane(new THREE.Vector3(0, 1, 0), -2), hit = new THREE.Vector3();
  const move = e => { tx = e.clientX / W * 2 - 1; ty = -(e.clientY / H * 2 - 1); lastMove = now; };
  const click = e => { v2.set(e.offsetX / W * 2 - 1, -(e.offsetY / H * 2 - 1)); ray.setFromCamera(v2, cam); const h = ray.intersectObjects(sites.map(x => x.f))[0]; if (h && h.object.material.opacity > .6 && h.distance < 24) visit(WORK[h.object.userData.i].href); };
  addEventListener('pointermove', move); cv.addEventListener('click', click);

  function frame(t, dt) {
    if (sec.getBoundingClientRect().bottom < -40) return;
    now = t; const p0 = progress(sec); s += (p0 - s) * (1 - Math.exp(-dt * 5.5)); const p = s;
    mx += (tx - mx) * .06; my += (ty - my) * .06;
    let i = 0; while (i < DAY.length - 2 && p > DAY[i + 1][0]) i++;
    const a = DAY[i], b = DAY[i + 1], k = span(p, a[0], b[0]);
    U.sky.value.lerpColors(a[1], b[1], k); U.deep.value.lerpColors(a[2], b[2], k); U.top.value.lerpColors(a[3], b[3], k); U.foam.value.lerpColors(a[4], b[4], k); bg.copy(U.sky.value);

    const rise = ease(span(p, .84, .95)), z = lerp(zAt(p), END + .1, rise), high = W < H ? 62 : 47;
    cam.position.set(mx * .9 * (1 - rise), lerp(5 + my * .5, high, rise), z);
    const look = lerp(-14, -.01, rise); cam.up.set(0, 1 - rise, -rise); cam.lookAt(mx * 1.6 * (1 - rise), lerp(4.6, 0, rise), z + look);
    cam.rotateZ((1 - rise) * (-mx * .03 - Math.sin(p * 20) * .02));
    U.t.value = t; U.cz.value = z + rise * 28; U.eye.value.copy(cam.position); U.logo.value = ease(span(p, .88, .97)); U.voice.value = ease(span(p, .63, .68)) * (1 - ease(span(p, .81, .86)));
    U.wave.value = 1 + Math.min(1, Math.abs(p0 - s) * 14);

    cam.updateMatrixWorld(); v2.set(mx, my); ray.setFromCamera(v2, cam); const on = ray.ray.intersectPlane(plane, hit) && t - lastMove < 3; if (on) U.ptr.value.copy(hit); U.poke.value += ((on ? 1 : 0) - U.poke.value) * .06;

    sites.forEach(({ m, f, b }, n) => { const d = z - m.position.z, up = ease(span(d, 38, 20)), gone = span(d, 5.5, 8.5); m.visible = d > 5.5 && d < 44 && rise < .1; m.position.y = lerp(-3.4, small ? 4.1 : 4.5, up) + Math.sin(t * 1.1 + n) * .1; m.rotation.y = (n % 2 ? -1 : 1) * (small ? .05 : .16) + mx * .1; f.material.opacity = b.material.opacity = gone; });
    texts.forEach(x => { const inn = x.a < 0 ? 1 : ease(span(p, x.a - .012, x.a + .012)), ou = ease(span(p, x.b - .01, x.b + .012)), o = inn * (1 - ou); x.el.style.visibility = o > .01 ? 'visible' : 'hidden'; x.el.style.opacity = o; x.el.style.transform = `translateY(${(1 - inn) * 26 - ou * 26}px)`; });
    hint.style.opacity = p > .02 ? 0 : 1;
    const dk = p > .58, S = document.querySelector('.bar').style; S.setProperty('--bar', dk ? '#fff' : '#0c2b45'); S.setProperty('--ctabg', dk ? '#e2b266' : '#0c2b45'); S.setProperty('--ctaink', dk ? '#071a33' : '#fff');
    texts.forEach(x => { x.el.style.setProperty('--tc', dk && x.c !== undefined ? '#fff' : (dk ? '#fff' : '#0c2b45')); });
    root.style.setProperty('--btn', dk ? '#0c2b45' : '#fff');
    r.render(sc, cam);
  }
  return { frame, resize, talk, destroy() { removeEventListener('pointermove', move); document.querySelector('.bar').removeAttribute('style'); root.removeAttribute('style'); THREE.ColorManagement.enabled = true; sc.traverse(o => { o.geometry && o.geometry.dispose(); o.material && (o.material.map && o.material.map.dispose(), o.material.dispose()); }); mark.dispose(); r.dispose(); r.forceContextLoss(); } };
}
