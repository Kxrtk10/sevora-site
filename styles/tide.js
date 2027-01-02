/* TIDE. One sea of hexagon columns, six states. It is water at sunrise, it curls up into a tunnel around you, it speaks,
   it stands up as a night city, it rolls into a planet, and it settles as the SEVORA mark.
   Every shape is one formula on the graphics chip bending the same columns, so nothing is ever swapped or loaded. */
import { MOTTO, WHY, showing, BASE, enquiry, clamp, lerp, ease, span, visit } from './core.js';
import { WORDS } from './words.js';
import { finish } from './finish.js';
const SHOW = showing('tide'), T0 = WORDS.tide;
export const fonts = ['500 80px "Barlow C"', '400 18px "Barlow"'];
export const needs3D = true;
export const len = [2000, 1850];
export const tailTone = { bar: '#fff', ctabg: '#e2b266', ctaink: '#071a33' };
export const tail = () => `<section class="tend" id="talk"><div><h2>So, what’s slowing you down?</h2><p>Tell us the problem in your own words. We build the smallest thing that fixes it, and stay to make it better.</p><p>A person replies within one working day.</p><p><a href="mailto:sevora.build@gmail.com">sevora.build@gmail.com</a><br><a href="https://wa.me/919849013025" target="_blank" rel="noopener">WhatsApp +91 98490 13025</a></p></div>${enquiry('tide')}</section>`;

// when each of the six sites passes: three over open water, three inside the tunnel
const AT = [.095, .165, .235, .345, .41, .475], HOLD = .062;
export function scene(el, { THREE, small }) {
  el.innerHTML = `<canvas class="tcv" aria-hidden="true"></canvas>
    <div class="tx" data-a="-1" data-b=".062"><h1 class="t-name">SEVORA</h1><p class="t-sub">${T0.what}</p><p>The world keeps moving. We help you keep up.</p></div>
    ${SHOW.map((w, i) => `<div class="tx site${i > 2 ? ' slab' : ''}" data-a="${AT[i]}" data-b="${AT[i] + HOLD}"><h2>${w.n}</h2><div><p>${w.p}</p><a href="${w.href}">${w.go || 'Step inside'}</a></div></div>`).join('')}
    ${[[.068, .088, 'The world won’t slow down. You don’t have to run alone.'], [.32, .336, 'Nobody knows what’s next. We like that part.'], [.539, .562, 'Technology should lift people up. That is the whole point.'], [.678, .705, WHY], [.806, .836, 'Every big ship was once a small boat.']].map(q => `<div class="tx quote" data-a="${q[0]}" data-b="${q[1]}"><h2>${q[2]}</h2></div>`).join('')}
    <div class="tx motto" data-a=".968" data-b="2"><h2>${MOTTO}</h2></div>
    <div class="tx" data-a=".572" data-b=".672"><h2 style="max-width:16em">This is what a phone call looks like</h2><p>That ripple is someone’s voice. Our AI helper hears it, understands it and books the visit, day or night.</p><div class="agents"><a href="${BASE}demos/voice.html">Talk to one</a><a href="${BASE}demos/autopilot.html">Watch eight run a café</a><a href="${BASE}demos/pitch.html">Practise a pitch</a><a href="${BASE}automations.html#demos">See all twelve</a></div></div>
    <div class="tx slab" data-a=".712" data-b=".80"><h2>We build, then we stay</h2><p>You tell us the problem. We build the smallest thing that fixes it. We watch how it does, and make it better.</p></div>
    <div class="tx" data-a=".842" data-b=".898"><h2>From Hyderabad to anywhere</h2><p>Wherever your business is, we can work with you. One small studio, built to travel.</p></div>
    <p class="t-hint">Scroll to fly</p>`;
  const cv = el.querySelector('.tcv'), hint = el.querySelector('.t-hint'), texts = [...el.querySelectorAll('.tx')].map(e => ({ e, a: +e.dataset.a, b: +e.dataset.b }));
  const r = new THREE.WebGLRenderer({ canvas: cv, antialias: !small, powerPreference: 'high-performance' }); r.outputColorSpace = THREE.LinearSRGBColorSpace;
  // colours here are plain screen colours: say so per colour, so other scenes on the page keep their own rules
  const col = h => new THREE.Color().setStyle(h, THREE.LinearSRGBColorSpace);
  const sc = new THREE.Scene(), cam = new THREE.PerspectiveCamera(50, 1, .1, 260);

  const NX = small ? 58 : 86, NZ = small ? 88 : 104, RX = .5, DX = RX * Math.sqrt(3), DZ = RX * 1.5, LZ = NZ * DZ, END = -262, TUBE = NX * DX / (2 * Math.PI), BALL = small ? 9 : 12.5;
  const cyl = new THREE.CylinderGeometry(RX * .965, RX * .965, 1, 6, 1); cyl.translate(0, .5, 0);
  const g = new THREE.InstancedBufferGeometry(), flat = cyl.toNonIndexed(); flat.computeVertexNormals(); g.setAttribute('position', flat.attributes.position); g.setAttribute('normal', flat.attributes.normal);
  const off = new Float32Array(NX * NZ * 3); let n = 0; for (let z = 0; z < NZ; z++) for (let x = 0; x < NX; x++) { off[n++] = (x - NX / 2 + (z % 2) * .5) * DX; off[n++] = z * DZ; off[n++] = Math.random(); }
  g.setAttribute('off', new THREE.InstancedBufferAttribute(off, 3)); g.instanceCount = NX * NZ;
  const mark = new THREE.TextureLoader().load('media/brand/sevora-mark.webp'); mark.generateMipmaps = false; mark.minFilter = THREE.LinearFilter;
  const v = x => ({ value: x }), U = { vz: v(small ? 34 : 25), t: v(0), cz: v(0), L: v(LZ), wave: v(1), voice: v(0), logo: v(0), end: v(END), ptr: v(new THREE.Vector3(0, -99, 0)), poke: v(0), mark: v(mark), tube: v(0), R: v(TUBE), city: v(0), ball: v(0), B: v(BALL), mid: v(0), deep: v(col('#000')), top: v(col('#000')), foam: v(col('#000')), sky: v(col('#000')), far: v(small ? 46 : 58), eye: v(new THREE.Vector3()) };
  const M = new THREE.ShaderMaterial({ uniforms: U, vertexShader: `
    attribute vec3 off; uniform float vz,t,cz,L,wave,voice,logo,end,poke,tube,R,city,ball,B,mid; uniform vec3 ptr,eye; uniform sampler2D mark; flat varying float vR; varying float vH,vUp,vS,vD,vG,vY,vF; varying vec3 vN, vW; varying vec2 vQ; varying float vT, vL;
    void main(){ vQ = position.xz/.4825;
      float z = cz + 9. - mod(cz + 9. + off.y, L); vec2 p = vec2(off.x, z);
      float h = sin(p.x*.34 + t*.9 + sin(p.y*.21)*1.4)*.62 + sin(p.y*.42 - t*1.15 + p.x*.12)*.62 + sin((p.x+p.y)*.9 + t*1.7)*.16; h = 1.7 + h*wave;
      // inside the tunnel the water runs in rings and spirals
      float a0 = p.x/R; h = mix(h, 1.15 + .75*sin(a0*3. + z*.34 + t*1.2) + .55*sin(z*.8 - t*2.4), tube);
      float d = distance(p, ptr.xz); h += poke*exp(-d*d*.16)*1.7*(.75+.25*sin(d*2.4-t*6.));
      float near = exp(-pow((z-(cz-vz))*.16,2.)), bar = abs(sin(p.x*.83+t*5.1)*sin(p.x*.31-t*3.3)) + .55*abs(sin(p.x*1.9-t*7.3)); h += voice*near*bar*(6.6-vz*.108)*exp(-p.x*p.x*.004);
      // the city: blocks of columns share a height, with one straight avenue left open
      vec2 blk = floor(vec2((p.x+1.5)/3.03, z/3.)); float rn = fract(sin(dot(blk, vec2(12.98,78.23)))*43758.5), rf = fract(sin(dot(vec2(off.x,mod(z,L)), vec2(3.1,7.7)))*917.3);
      float tall = (abs(p.x) < 2.6 ? .35 : 1.4 + rn*rn*10. + step(.9,rf)*1.2) ; h = mix(h, tall, city);
      // land and lights, for the planet
      vec2 lp = vec2(p.x, z-mid); vL = ball*smoothstep(.35,.6, sin(lp.x*.23+1.3)*sin(lp.y*.19+.4) + .5*sin(lp.x*.51+lp.y*.37) + .22*sin(lp.x*1.3-lp.y*1.1)); h = mix(h, mix(1.1+.2*sin(t+off.z*6.), 2.3+off.z*.9, vL), ball);
      vec2 q = vec2(p.x/27. + .5, .5 - (z-end)/33.); float inside = step(0.,q.x)*step(q.x,1.)*step(0.,q.y)*step(q.y,1.);
      float al = texture2D(mark, clamp(q,0.,1.)).a*inside, lg = smoothstep(.3,.75,al)*smoothstep(0.,1.,logo*1.6-off.z*.6); h = mix(h, .9 + .25*sin(t+off.z*6.28), logo*.8) + lg*2.6;
      vec3 w = vec3(off.x + position.x, position.y*h, z + position.z), nn = normal;
      // bend one: roll the sheet up around the traveller
      if (tube > .002) { float Rb = R/tube, an = w.x/Rb, rr = Rb - w.y; w = vec3(sin(an)*rr, Rb - cos(an)*rr, w.z); nn = vec3(cos(an)*normal.x - sin(an)*normal.y, sin(an)*normal.x + cos(an)*normal.y, normal.z); }
      // bend two: wrap it over a ball
      vF = 1.;
      if (ball > .002) { float Rb = B/ball; vec2 e = vec2(w.x, w.z-mid); float l = max(length(e), .0001), an = l/Rb; vF = 1.-step(2.95, an); an = min(an, 3.1); vec2 dn = e/l; float rr = Rb + w.y*mix(1.,.55,ball); w = vec3(dn.x*sin(an)*rr, cos(an)*rr - Rb, mid + dn.y*sin(an)*rr); nn = normalize(vec3(dn.x*sin(an), cos(an), dn.y*sin(an))*normal.y + vec3(normal.x, 0., normal.z)*.8); }
      vH = h; vUp = normal.y; vN = nn; vS = dot(nn, normalize(vec3(-.45,.45,.75)))*.5+.5; vT = dot(position.xz, vec2(-normal.z, normal.x)); vR = off.z; vG = lg; vY = position.y*h; vD = distance(w, eye); vW = w;
      gl_Position = projectionMatrix*viewMatrix*vec4(w,1.); }`, fragmentShader: `
    precision highp float; uniform vec3 deep,top,foam,sky,eye; uniform float far,logo,city,ball,tube,t,mid; flat varying float vR; varying float vH,vUp,vS,vD,vG,vY,vF; varying vec3 vN, vW; varying vec2 vQ; varying float vT, vL;
    float h1(vec2 p){ p = fract(p*vec2(123.34,456.21)); p += dot(p,p+45.32); return fract(p.x*p.y); }
    float vn(vec2 p){ vec2 i = floor(p), f = fract(p); f = f*f*(3.-2.*f); return mix(mix(h1(i),h1(i+vec2(1,0)),f.x), mix(h1(i+vec2(0,1)),h1(i+vec2(1,1)),f.x), f.y); }
    void main(){
      if (vF < .5) discard;
      float up = step(.5,vUp); vec3 N = normalize(vN), V = normalize(eye - vW); vec2 a = abs(vQ); float hx = max(a.x, a.x*.5 + a.y*.8660254)/.866; float px = clamp(vD*.02, 0., 1.);
      vec3 c = mix(deep, top, clamp((vH-.5)*.42,0.,1.)); c = mix(c, foam, smoothstep(2.5,3.6,vH)*.85*(1.-logo)*(1.-city)); c = mix(c, foam, tube*smoothstep(1.7,2.4,vH)*.7);
      c *= .93+.14*vR; vec3 s = mix(deep*.72, c, vS*.62); float wet = (1.-city)*(1.-logo)*(1.-ball);
      // the side of a column: light soaks through near its top, and it is dark where it meets its neighbours
      s *= mix(.55, 1.12, smoothstep(vH-1.5, vH, vY)); s += mix(top, foam, .35)*pow(smoothstep(vH-.55, vH, vY), 2.)*.28*wet;
      c = mix(s, c, max(up*(1.-ball*.6), ball*vS*.8));
      // the top of a column: a cut edge that catches the light, and a skin of water that mirrors the sky
      vec2 eg = a.x > a.x*.5 + a.y*.8660254 ? vec2(sign(vQ.x),0.) : vec2(.5*sign(vQ.x), .866*sign(vQ.y)); float ed = smoothstep(.84,.93,hx)*(1.-smoothstep(.97,1.,hx))*up*(1.-px*.8), rim = ed*(.12+.88*max(dot(eg, normalize(vec2(-.35,-.84))),0.)); vec3 tilt = normalize(N + .16*vec3(vn(vW.xz*1.7+t*.5)-.5, 0., vn(vW.xz*1.7+9.-t*.4)-.5) + .05*vec3(vR-.5, 0., fract(vR*7.)-.5)); vec3 Rf = reflect(-V, mix(N, tilt, 1.-tube*.5));
      vec3 Ld = normalize(vec3(-.35,.42,-.84)); float fr = .04 + .96*pow(1.-max(dot(tilt,V),0.),4.), sp = pow(max(dot(Rf,Ld),0.), 90.);
      c = mix(c, mix(sky, foam, .25), fr*up*wet*.62); c += foam*(sp*1.25 + rim*.42)*up*wet; c += foam*rim*.10*(1.-wet)*(1.-city);
      if (tube > .01) { float gl = pow(.5+.5*sin(vW.z*.55 - t*2.2 + atan(N.y,N.x)*2.), 8.); c += mix(top, foam, .6)*gl*.30*tube*(up*.8+.2); }
      // the planet: sunlight from one side, real seas, towns on the dark side, cloud and a skin of air
      if (ball > .01) { vec3 O = normalize(N), Sd = normalize(vec3(-.62,.42,.66)); float day = smoothstep(-.18,.42,dot(O,Sd)); vec3 land = mix(vec3(.10,.40,.27), vec3(.44,.50,.26), vn(vW.xz*.55)) ; land = mix(land, vec3(.62,.52,.34), smoothstep(.55,.8,vn(vW.xy*.35+4.))*.7); float la = smoothstep(.4,.6,vL); vec3 oc = mix(vec3(.015,.10,.24), vec3(.05,.42,.58), smoothstep(.15,.5,vL)); vec3 pc = mix(oc, land*(.72+.5*vR), la);
        pc *= .10 + 1.15*day; vec3 H = normalize(Sd+V); pc += vec3(1.,.93,.8)*pow(max(dot(normalize(mix(O,N,.3)),H),0.), 60.)*(1.-la)*day*.9; pc += vec3(1.,.66,.26)*step(.80,vR)*la*(1.-day)*1.15*(.6+.4*sin(t*1.3+vR*40.)); float cl = smoothstep(.50,.72, vn(vW.xy*.20+vec2(t*.02,3.))*.6+vn(vW.zy*.44-t*.015)*.4); pc = mix(pc, vec3(.95,.98,1.)*(.14+.95*day), cl*.55); pc += vec3(.22,.58,1.)*pow(1.-max(dot(O,V),0.),3.2)*(.25+.45*day); c = mix(c, pc, ball); }
      // the city: floors, window frames and rooms of different warmth; far away it melts into plain light
      if (city > .01) { float sz = 1.55, fl = floor(vY*sz), f = fract(vY*sz); float u = vT/.2413; float id = h1(vec2(fl*1.3+floor(vN.x*3.+.37)*7., floor(vR*991.)*.37+floor(vN.z*3.+.37)*3.)), on = step(.46,id); float win = smoothstep(.62,.58,abs(u))*smoothstep(.16,.20,f)*smoothstep(.86,.82,f), bar = smoothstep(.030+px*.2,.018,abs(u))+smoothstep(.04,.02,abs(f-.52)); vec3 warm = mix(vec3(1.,.66,.28), vec3(1.,.86,.60), fract(id*7.)); warm = mix(warm, vec3(.50,.78,1.), step(.90,fract(id*13.))); float in2 = mix(.55+.75*f*(1.-.35*abs(u)), .8, px); in2 *= .45+.75*fract(id*29.);
        vec3 w = mix(vec3(.018,.026,.075)+sky*.35*pow(1.-abs(dot(N,V)),3.), warm*in2*1.15, on); w *= 1.-.75*clamp(bar,0.,1.)*(1.-px); float side = (1.-up)*step(1.,vH)*step(vY,vH-.18); vec3 wall = deep*(.55+.55*vS)*(.8+.4*vR); wall += vec3(1.,.46,.24)*exp(-vY*.75)*.34 + vec3(.55,.20,.60)*exp(-vY*.28)*.16; wall *= 1.-.45*smoothstep(.90,1.,f)*(1.-px);
        vec3 ci = mix(wall, w, win*side); float par = smoothstep(vH-.13, vH-.09, vY)*(1.-up); ci = mix(ci, vec3(.55,.60,.95)*(.35+.4*vS), par*.8); ci = mix(ci, deep*1.25 + vec3(.8,.85,1.)*rim*.5 + vec3(1.,.12,.14)*step(.985,vR)*smoothstep(.35,.1,hx)*(.5+.5*sin(t*2.4+vR*900.))*1.5, up); if (vH < 1.) ci = vec3(.03,.03,.09) + vec3(1.,.52,.26)*.22*exp(-abs(vW.x)*.35); c = mix(c, ci, city); }
      vec3 gold = mix(vec3(.42,.24,.08), vec3(.94,.72,.36), up*.85+vS*.15); gold += vec3(1.,.86,.55)*(rim*.75 + pow(max(dot(Rf,normalize(vec3(.3,.85,.4))),0.),10.)*.35); c = mix(c, gold, vG);
      float fg = smoothstep(far*.38, far, vD)*(1.-logo)*(1.-ball); c = mix(c, mix(sky, sky+vec3(.20,.07,.12), city*exp(-max(vW.y,0.)*.16)), fg); gl_FragColor = vec4(c,1.); }` });
  const sea = new THREE.Mesh(g, M); sea.frustumCulled = false; sc.add(sea);
  // stars, for the city and the planet
  const sp = new Float32Array(900); for (let i = 0; i < 300; i++) { const a = Math.random() * 6.28, b = Math.random() * 1.7 - .5; sp.set([Math.cos(a) * 120 * Math.cos(b), Math.sin(b) * 120, Math.sin(a) * 120 * Math.cos(b)], i * 3); }
  const sg = new THREE.BufferGeometry(); sg.setAttribute('position', new THREE.BufferAttribute(sp, 3)); const stars = new THREE.Points(sg, new THREE.PointsMaterial({ color: col('#ffffff'), size: small ? 2 : 2.4, sizeAttenuation: false, transparent: true })); sc.add(stars);

  /* the six sites: hexagon windows */
  const hex = R => { const s = new THREE.Shape(); for (let i = 0; i < 6; i++) { const a = i * Math.PI / 3 + Math.PI / 6; s[i ? 'lineTo' : 'moveTo'](Math.cos(a) * R, Math.sin(a) * R); } return s; };
  const R0 = small ? 2.1 : 2.9, face = new THREE.ShapeGeometry(hex(R0)); { const q = face.attributes.position, uv = face.attributes.uv; for (let i = 0; i < q.count; i++) uv.setXY(i, q.getX(i) / (R0 * 3.2) + .5, q.getY(i) / (R0 * 2) + .5); }
  const rim = new THREE.ExtrudeGeometry(hex(R0 * 1.06), { depth: .5, bevelEnabled: false }), zAt = p => -205 * span(p, 0, .82), midY = TUBE * .98;
  const sites = SHOW.map((w, i) => { const m = new THREE.Group(), tx = new THREE.TextureLoader().load(w.img), f = new THREE.Mesh(face, new THREE.MeshBasicMaterial({ map: tx, transparent: true })), b = new THREE.Mesh(rim, new THREE.MeshBasicMaterial({ color: col('#ffffff'), transparent: true })); b.position.z = -.53; m.add(b, f); m.position.z = zAt(AT[i] + HOLD * .62) - (small ? 11 : 9.5); f.userData.i = i; sc.add(m); return { m, f, b }; });

  //        at     sky        deep       crest      foam
  const DAY = [[0, '#f8c9b8', '#c14f6c', '#ff9d86', '#fff1df'], [.075, '#f8c9b8', '#c14f6c', '#ff9d86', '#fff1df'], [.14, '#a9dbf5', '#0d6a93', '#2fb0c9', '#ffffff'], [.27, '#a9dbf5', '#0d6a93', '#2fb0c9', '#ffffff'], [.305, '#f7e6d6', '#94506e', '#f0a08c', '#ffffff'], [.34, '#ffe08a', '#d8432f', '#ff8a3c', '#fff0b8'], [.44, '#ff9ec4', '#7b2a9d', '#e2539f', '#ffe3a8'], [.53, '#6a55b8', '#2c1f7a', '#8a5fd6', '#ffc9d8'], [.66, '#33268a', '#1a1460', '#5b46c4', '#ff9fc0'], [.73, '#0c1440', '#10174a', '#2b3a8c', '#ffd98a'], [.80, '#0c1440', '#10174a', '#2b3a8c', '#ffd98a'], [.85, '#071a33', '#0b4f7d', '#22a3b8', '#eafcff'], [.90, '#071a33', '#0b4f7d', '#22a3b8', '#eafcff'], [.94, '#071a33', '#061530', '#12386b', '#bfe0ff'], [1, '#071a33', '#061530', '#12386b', '#bfe0ff']].map(x => [x[0], ...x.slice(1).map(col)]);
  const bg = new THREE.Color(); sc.background = bg;
  let W = 1, H = 1, mx = 0, my = 0, tx = 0, ty = 0, lastMove = -9, now = 0;
  function resize(w, h) { W = w; H = h; r.setPixelRatio(Math.min(devicePixelRatio, 1.5)); r.setSize(W, H, false); cam.aspect = W / H; cam.fov = W < H ? 62 : 50; cam.updateProjectionMatrix(); }
  const ray = new THREE.Raycaster(), v2 = new THREE.Vector2(), plane = new THREE.Plane(new THREE.Vector3(0, 1, 0), -2), hit = new THREE.Vector3(), P = new THREE.Vector3(), L = new THREE.Vector3(), upv = new THREE.Vector3(), tmp = new THREE.Vector3();
  const move = e => { tx = e.clientX / W * 2 - 1; ty = -(e.clientY / H * 2 - 1); lastMove = now; };
  const click = e => { v2.set(e.offsetX / W * 2 - 1, -(e.offsetY / H * 2 - 1)); ray.setFromCamera(v2, cam); const h = ray.intersectObjects(sites.filter(x => x.m.visible).map(x => x.f))[0]; if (h && h.object.material.opacity > .6 && h.distance < 24) visit(SHOW[h.object.userData.i].href); };
  addEventListener('pointermove', move); cv.addEventListener('click', click);

  function set(p, t, dt, rush = 0, opt = {}) {
    now = t; mx += (tx - mx) * .06; my += (ty - my) * .06;
    let i = 0; while (i < DAY.length - 2 && p > DAY[i + 1][0]) i++; const a = DAY[i], b = DAY[i + 1], k = span(p, a[0], b[0]);
    ['sky', 'deep', 'top', 'foam'].forEach((c, n) => U[c].value.lerpColors(a[n + 1], b[n + 1], k)); bg.copy(U.sky.value);
    const tube = ease(span(p, .285, .345)) * (1 - ease(span(p, .525, .575))), voice = ease(span(p, .555, .59)) * (1 - ease(span(p, .665, .695))), city = ease(span(p, .675, .725)) * (1 - ease(span(p, .795, .84))), ball = ease(span(p, .80, .855)) * (1 - ease(span(p, .893, .945))), rise = ease(span(p, .893, .955));
    const z = lerp(zAt(p), END + .1, rise), fly = city * (1 - ball);
    // flying: over water, down the middle of the tunnel, between the towers
    P.set(mx * .9 * (1 - tube * .5) + Math.sin(p * 60) * .8 * fly, lerp(lerp(5 + my * .5, midY, tube), lerp(3.4, 9.5, span(p, .715, .80)), fly), z); L.set(mx * 1.6 + Math.sin(p * 60 + .6) * 1.2 * fly, lerp(lerp(4.6, midY, tube), lerp(5.6, 5.5, span(p, .72, .8)), fly), z - 14); upv.set(0, 1, 0);
    const roll = tube * Math.sin(span(p, .3, .56) * Math.PI) * 2.2 + fly * Math.sin(p * 60) * .1 - mx * .03; upv.set(Math.sin(roll), Math.cos(roll), 0);
    // the planet, seen from space, turning
    const mid = z - 26; U.mid.value = mid; if (ball > 0) { const far = small ? 50 : 37, turn = span(p, .82, .92); tmp.set(Math.sin(turn * 1.3 - .5) * 14, lerp(9, 4, turn), mid + far); P.lerp(tmp, ball); tmp.set(0, small ? -BALL + 3 : -BALL + 5, mid); L.lerp(tmp, ball); upv.lerp(tmp.set(0, 1, 0), ball); }
    if (rise > 0) { P.lerp(tmp.set(0, W < H ? 62 : 47, z), rise); L.lerp(tmp.set(0, 0, z - .01), rise); upv.lerp(tmp.set(0, .0001, -1), rise); }
    cam.position.copy(P); cam.up.copy(upv.normalize()); cam.lookAt(L); stars.position.copy(P); stars.material.opacity = Math.max(city, ball) * (1 - rise); stars.visible = stars.material.opacity > .01;
    U.t.value = t; U.cz.value = z + rise * 28 + ball * (1 - rise) * 12; U.eye.value.copy(P); U.logo.value = ease(span(p, .915, .975)); U.voice.value = voice; U.tube.value = tube; U.city.value = city; U.ball.value = ball; U.wave.value = 1 + Math.min(1, Math.abs(rush) * 14) - ball * .35;
    cam.updateMatrixWorld(); v2.set(mx, my); ray.setFromCamera(v2, cam); const on = tube < .1 && city < .1 && ball < .1 && ray.ray.intersectPlane(plane, hit) && t - lastMove < 3; if (on) U.ptr.value.copy(hit); if (opt.splash) { U.ptr.value.set(0, 0, z - 13); U.poke.value = opt.splash; } else U.poke.value += ((on ? 1 : 0) - U.poke.value) * .06;
    sites.forEach(({ m, f, b }, n) => { const d = z - m.position.z, up = ease(span(d, 38, 20)), gone = span(d, 5.5, 8.5), inT = n > 2; m.visible = !(opt.mute && n < 1) && d > 5.5 && d < 44 && rise < .1 && !(inT && tube < .35); const y = inT ? midY : lerp(-3.4, small ? 4.1 : 4.5, up); m.position.x = inT ? 0 : (n % 2 ? 1 : -1) * (small ? .15 : 1.9); m.position.y = y + Math.sin(t * 1.1 + n) * .1; m.rotation.z = inT ? roll * -1 * (1 - span(d, 26, 10)) * .6 - roll : 0; m.rotation.y = inT ? (1 - span(d, 34, 16)) * 2.4 : (n % 2 ? -1 : 1) * (small ? .05 : .16) + mx * .1; f.material.opacity = b.material.opacity = gone * span(d, 44, 36); });
    texts.forEach(x => { const q = Math.min(.012, (x.b - Math.max(0, x.a)) * .2), inn = x.a < 0 ? 1 : ease(span(p, x.a, x.a + q)), ou = ease(span(p, x.b - q, x.b)), o = (opt.mute && x.a < opt.mute) ? 0 : inn * (1 - ou); x.e.style.visibility = o > .01 ? 'visible' : 'hidden'; x.e.style.opacity = o; x.e.style.transform = `translateY(${(1 - inn) * 26 - ou * 26}px)`; });
    hint.style.opacity = opt.mute ? 0 : 1 - span(p, 0, .02);
    const dk = p > .485; el.style.setProperty('--tc', dk ? '#fff' : '#0c2b45'); el.style.setProperty('--btn', dk ? '#0c2b45' : '#fff'); r.render(sc, cam);
    return { bar: dk ? '#fff' : '#0c2b45', ctabg: dk ? '#e2b266' : '#0c2b45', ctaink: dk ? '#071a33' : '#fff' };
  }
  const fin = finish(THREE, r, cam, { ao: .8, glow: .16, from: .95, reach: 1.1 });
  return { set(...a) { fin.begin(); const v = set(...a); fin.end(); return v; }, resize(w, h) { resize(w, h); fin.size(); }, destroy() { fin.destroy(); removeEventListener('pointermove', move); sc.traverse(o => { o.geometry && o.geometry.dispose(); o.material && (o.material.map && o.material.map.dispose(), o.material.dispose()); }); mark.dispose(); r.dispose(); r.forceContextLoss(); } };
}
