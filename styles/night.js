/* A real street at night, shared by Noir (black and white) and Loud (neon).
   Every window is a small room you can look into, set back into a wall of brick or stone; real ledges, pipes and fire escapes stand out from it;
   the lamps light the walls, the mist and the rain; and the wet ground reflects what is truly there. */
const fr = x => x - Math.floor(x);
export const rnd = n => fr(Math.sin(n * 91.7 + 3.1) * 43758.5453);

/* one picture of noise that repeats without a seam: cheaper than working it out for every dot on screen */
let noise = null, users = 0;
function noiseTex(THREE) {
  if (noise) return noise; const S = 256, d = new Uint8Array(S * S * 4);
  const lay = (base, seed, ridge) => { const o = new Float32Array(S * S); let a = 1, f = base, lo = 9, hi = -9; for (let k = 0; k < 5; k++, a *= .5, f *= 2) { const g = new Float32Array(f * f); for (let i = 0; i < g.length; i++) g[i] = rnd(i * 1.37 + seed + k * 77); for (let y = 0; y < S; y++) for (let x = 0; x < S; x++) { let u = x / S * f, v = y / S * f; const i = u | 0, j = v | 0; u -= i; v -= j; u = u * u * (3 - 2 * u); v = v * v * (3 - 2 * v); const A = g[j * f + i], B = g[j * f + (i + 1) % f], C = g[(j + 1) % f * f + i], D = g[(j + 1) % f * f + (i + 1) % f]; let n = A + (B - A) * u + (C - A) * v + (A - B - C + D) * u * v; if (ridge) n = 1 - Math.abs(2 * n - 1); o[y * S + x] += n * a; } } for (const q of o) { lo = Math.min(lo, q); hi = Math.max(hi, q); } return o.map(q => (q - lo) / (hi - lo)); };
  [lay(4, 1), lay(8, 300), lay(4, 900, 1), lay(64, 50)].forEach((l, c) => l.forEach((v, i) => { d[i * 4 + c] = v * 255; }));
  const t = new THREE.DataTexture(d, S, S, THREE.RGBAFormat); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.minFilter = THREE.LinearMipmapLinearFilter; t.magFilter = THREE.LinearFilter; t.generateMipmaps = true; t.anisotropy = 4; t.needsUpdate = true; return noise = t;
}
/* many small shapes into one, so they cost one draw */
export function merge(THREE, list) {
  const p = [], n = []; for (const g0 of list) { const g = g0.index ? g0.toNonIndexed() : g0; if (!g.attributes.normal) g.computeVertexNormals(); p.push(g.attributes.position.array); n.push(g.attributes.normal.array); }
  const cat = a => { const o = new Float32Array(a.reduce((s, x) => s + x.length, 0)); let i = 0; a.forEach(x => { o.set(x, i); i += x.length; }); return o; }, g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(cat(p), 3)); g.setAttribute('normal', new THREE.BufferAttribute(cat(n), 3)); return g;
}
/* the picture the wet ground shows: the same street seen from below */
export class Mirror {
  constructor(THREE, k) { this.T = THREE; this.k = k; this.rt = new THREE.WebGLRenderTarget(8, 8, { type: THREE.HalfFloatType }); this.cam = new THREE.PerspectiveCamera(); this.v = new THREE.Vector2(); this.d = new THREE.Vector3(); this.cc = new THREE.Color(); }
  draw(r, scene, cam, before, after) {
    r.getDrawingBufferSize(this.v); const w = Math.max(8, this.v.x * this.k | 0), h = Math.max(8, this.v.y * this.k | 0); if (this.rt.width !== w || this.rt.height !== h) this.rt.setSize(w, h);
    const c = this.cam, d = this.d; cam.updateMatrixWorld(); cam.getWorldDirection(d); c.position.set(cam.position.x, -cam.position.y, cam.position.z); d.y *= -1; c.lookAt(d.add(c.position)); c.projectionMatrix.copy(cam.projectionMatrix); c.projectionMatrix.elements[9] *= -1; c.projectionMatrixInverse.copy(c.projectionMatrix).invert(); c.updateMatrixWorld();
    const was = r.getRenderTarget(), al = r.getClearAlpha(), sh = r.shadowMap.autoUpdate, ac = r.autoClear; r.getClearColor(this.cc); before(); r.shadowMap.autoUpdate = false; r.autoClear = false; r.setClearColor(0, 0); r.setRenderTarget(this.rt); r.clear(); r.render(scene, c); r.setRenderTarget(was); r.setClearColor(this.cc, al); r.shadowMap.autoUpdate = sh; r.autoClear = ac; after();
  }
}

/* ---------- words every material here shares ---------- */
function kit(THREE, mono, cor, raw) {
  const U = { nz: { value: noiseTex(THREE) }, t: { value: 0 }, on: { value: .5 }, cut: { value: 1 }, sh: { value: 0 }, wrap: { value: 0 }, res: { value: new THREE.Vector2(1, 1) }, cp: { value: new THREE.Vector3() } };
  const LIB = /* glsl */`precision highp float; uniform sampler2D nz; uniform float t,on,cut,sh;
float h1(vec2 p){ p=fract(p*vec2(123.34,456.21)); p+=dot(p,p+45.32); return fract(p.x*p.y); }
vec3 aces(vec3 x){ return clamp(x*(2.51*x+.03)/(x*(2.43*x+.59)+.14),0.,1.); }
${cor ? /* lamps stand left and right, taking turns; the far end of the street is bright with mist */`
const vec3 LC=${mono ? 'vec3(1.)' : 'vec3(1.,.50,.78)'}; float near9(float z,float o){ return floor((z-o)/9.+.5)*9.+o; }
vec3 lampAt(int i,vec3 P){ bool r=i>=3; return vec3(r?${mono ? '3.9:-3.9,4.45' : '5.2:-5.2,6.4'},near9(P.z,r?0.:4.5)+float((i%3)-1)*9.); }` : /* lamps in a row behind the car, sliding past */`
const vec3 LC=vec3(1.,.62,.32); float near9(float x){ return floor((x-sh)/9.+.5)*9.+sh; }
vec3 lampAt(int i,vec3 P){ return vec3(near9(P.x)+float(i-1)*9.,4.9,-4.1); }`}
${mono ? `vec3 air(vec3 c,vec3 d,float D){ float a=length((d.xy-vec2(0.,.035))*vec2(1.,.8)); float g=exp(-a*a*30.)*.105+exp(-a*3.6)*.022; float f=max(1.-exp(-pow(D*.0185,1.4)),smoothstep(55.,95.,D)); return mix(c,vec3(.0032+g),f); }
vec3 fin(vec3 c){ float l=dot(c,vec3(.3,.59,.11)), v=pow(aces(vec3(l*1.1)).r,1./2.2); return vec3(mix(v,v*v*(3.-2.*v),.8)); }
vec3 dec(vec3 c){ return pow(c,vec3(1.75))*1.15; }` : `
vec3 air(vec3 c,vec3 d,float D){ ${cor ? 'float f=1.-exp(-pow(D*.0175,1.6)); vec3 m=mix(vec3(.100,.018,.115),vec3(.012,.008,.065),smoothstep(-.02,.42,d.y)); return mix(c,m,f*.92);' : 'float f=1.-exp(-pow(max(0.,D-9.)*.026,1.5)); vec3 m=mix(vec3(.105,.016,.085),vec3(.014,.008,.062),smoothstep(-.02,.30,d.y)); return mix(c,m,f*.8);'} }
vec3 fin(vec3 c){ c*=${cor ? '.62' : '.52'}; ${raw ? 'return pow(aces(c),vec3(1./2.2));' : 'return aces(c)+max(c-1.,0.)*.35;'} }
vec3 dec(vec3 c){ return ${raw ? 'pow(c,vec3(2.2))*1.5' : 'c'}; }`}
const int NL=${cor ? 6 : 3};
vec2 lit(vec3 P,vec3 N,vec3 V,float gl){ vec2 o=vec2(0.); for(int i=0;i<NL;i++){ vec3 L=lampAt(i,P)-P; float d2=dot(L,L); L/=sqrt(d2); float k=(.10+.90*smoothstep(-.05,.5,L.y))/(.6+d2*.16); o.x+=max(dot(N,L),0.)*k; o.y+=pow(max(dot(N,normalize(L+V)),0.),gl)*k; } return o; }
vec3 bump(vec3 P,vec3 N,float h){ vec3 a=dFdx(P),b=dFdy(P),r1=cross(b,N),r2=cross(N,a); float q=dot(a,r1); vec3 g=sign(q)*(dFdx(h)*r1+dFdy(h)*r2); return normalize(abs(q)*N-g); }
#define OUT(x) ${raw ? 'x' : 'linearToOutputTexel(x)'}
#define END(c,a) gl_FragColor=OUT(vec4(fin(c),a));
`;
  // objects may slide past and come round again: key = the building they belong to
  const SLIDE = 'attribute float key; uniform float sh,wrap; vec3 go(vec3 w){ if(wrap>0.) w.x+=mod(key+sh+wrap*.5,wrap)-wrap*.5-key; return w; }\n';
  return { U, LIB, SLIDE };
}

export function nightStreet(THREE, { mono = true, cor = mono, raw = mono, plan = null, marks = '', lamps = true, roadAt = null, small = false, signs = [], font = '600 120px sans-serif' } = {}) {
  const K = kit(THREE, mono, cor, raw), { U, LIB, SLIDE } = K, group = new THREE.Group(), trash = [], keep = x => (trash.push(x), x), mat = (v, f, o = {}) => keep(new THREE.ShaderMaterial({ uniforms: { ...U, ...(o.u || {}) }, vertexShader: v, fragmentShader: LIB + f, ...(o.m || {}) }));
  const o = new THREE.Object3D(), B = [];

  /* ---------- 1. where the buildings stand ---------- */
  const widOf = b => b.f[0] === 'x' ? b.d : b.w; if (plan) plan.forEach((b, i) => B.push({ ...b, i })); else if (cor) [-1, 1].forEach((k, n) => { let z = 9, i = 0; while (z > -104) { const r = rnd(i * 3 + n * 50 + 4), w = [6.6, 8.8, 11][Math.floor(r * 3)], h = 12.5 + Math.floor(rnd(i * 5 + n * 70 + 9) * 6) * 3.1 + rnd(i + n) * .5; B.push({ x: k * (6.3 + 5), z: z - w / 2, w: 10, h, d: w, f: k > 0 ? 'x-' : 'x+', s: rnd(i * 7.7 + n * 13 + .5), i: B.length, r: rnd(i * 2.2 + n * 31) }); z -= w; i++; } });
  else { let x = -36, i = 0; const WW = [8.8, 6.6, 11, 6.6, 8.8, 11, 6.6, 6.6, 6], HH = [6.4, 6.9, 6.3, 6.8, 6.5, 6.4, 7.0, 6.6, 6.4]; for (const w of WW) { B.push({ x: x + w / 2, z: -16, w, h: HH[i], d: 7, f: 'z+', s: [.2, .55, .31, .7, .47, .12, .83, .62, .28][i], i, r: .52 + .05 * (i % 9), key: x + w / 2 }); x += w; i++; }
    for (let j = 0; j < 9; j++) { const h = 9 + rnd(j + 60) * 9; B.push({ x: -32 + j * 8, z: -38, w: 5.4 + rnd(j + 7) * 2.2, h, d: 7, f: 'z+', s: .05 + rnd(j * 5.1 + 9) * .35, i: 20 + j, r: 1, far: 1, key: -32 + j * 8 }); } U.wrap.value = 72; }

  /* ---------- 2. the walls ---------- */
  const NEON = ['#ff2f86', '#22b9ff', '#ffb02e', '#8f5bff', '#19e29a', '#ff5a2b'].map(c => new THREE.Color(c));
  const wg = keep(new THREE.BoxGeometry(1, 1, 1)); wg.translate(0, .5, 0);
  const wa = new Float32Array(B.length * 4), wb = new Float32Array(B.length * 4), wk = new Float32Array(B.length);
  const wallM = mat(SLIDE + 'attribute vec4 a,b; varying vec3 vP,vN,w; flat varying vec4 vA,vB; void main(){ vA=a; vB=b; vP=position*b.xyz; vN=normal; vec4 m=instanceMatrix*vec4(position,1.); m.xyz=go(m.xyz); m=modelMatrix*m; w=m.xyz; gl_Position=projectionMatrix*viewMatrix*m; }', /* glsl */`
varying vec3 vP,vN,w; flat varying vec4 vA,vB;
vec3 goods(float h){ ${mono ? 'return vec3(.05+.40*h*h);' : 'vec3 c=.5+.5*cos(6.283*(h*3.7+vec3(0.,.33,.67))); return mix(vec3(dot(c,vec3(.4))),c,.55)*.7;'} }
// look through a window into a box: back wall, sides, floor, ceiling, and sometimes somebody still at work
vec3 room(vec3 q,vec3 d,vec3 sz,float sd,vec3 tint,float shop,float who){
  vec3 iv=1./d, a=(step(0.,d)*sz-q)*iv; float k=min(min(a.x,a.y),a.z); vec3 n=clamp((q+d*k)/sz,0.,1.),c; vec2 v;
  if(a.y<=a.x&&a.y<=a.z){ v=vec2(n.x,n.z); c=d.y>0.?vec3(.62)+vec3(3.2)*smoothstep(.13,.05,abs(fract(n.x*(shop>.5?3.:1.))-.5))*smoothstep(.34,.22,abs(n.z-.5)):vec3(.20)*(.75+.5*step(.5,fract(n.x*7.))); }
  else { float sd2=step(a.x,a.z); v=sd2>.5?n.zy:n.xy; c=vec3(mix(.34,.62,h1(vec2(sd,3.))))*(sd2>.5?.72:1.);
    if(shop>.5){ vec2 g=vec2(v.x*(sd2>.5?5.:15.),v.y*5.), f=fract(g); float id=h1(floor(g)+sd*17.+sd2*5.), in2=step(.05,v.x)*step(v.x,.95)*step(v.y,.82)*step(.06,v.y); c=mix(c,vec3(.12),in2*.8); float ht=.35+.45*fract(id*7.3), it=step(f.y,ht)*step(.12,f.x)*step(f.x,.88)*step(.14,id); vec2 gq=(f-vec2(.5,ht*.5))/vec2(.38,ht*.5); float rd=step(.55,fract(id*13.)); it*=mix(1.,step(abs(gq.x),.42+.5*smoothstep(1.,.2,gq.y)*step(gq.y,.9)),rd); c=mix(c,goods(id)*(1.35-.9*abs(gq.x)*mix(.4,1.,rd))*(1.-.55*smoothstep(.10,.02,abs(gq.y+.1))*step(.3,id)*.6),in2*it); c=mix(c,vec3(.42),in2*step(.92,f.y)); }
    else { c=mix(c,goods(h1(vec2(sd,9.)))*.7,step(abs(v.x-.30),.13)*step(abs(v.y-.62),.11)*.85); c=mix(c,vec3(.10),step(abs(v.x-.74),.12)*step(v.y,.66)*.9); } }
  vec2 m=min(v,1.-v); c*=(.34+.66*smoothstep(0.,.26,min(m.x,m.y)))*(1.35-.55*n.z);
  if(shop<.5){ vec2 l=vec2(sz.x*.5,sz.y*.86)-(q+d*(sz.z*.5-q.z)*iv.z).xy; c+=1.1*exp(-dot(l,l)*14.); }
  if(who>.5){ vec2 p=(q+d*(sz.z*.34-q.z)*iv.z).xy-vec2(sz.x*(.32+.36*fract(sd*9.)),sz.y*.36+.015*sin(t*.9+sd*40.)); float hd=length((p-vec2(0.,.62))*vec2(1.12,.92))-.155, bd=length(max(abs(p-vec2(0.,.02))-vec2(.17,.28),0.))-.17; c*=mix(.045,1.,smoothstep(-.012,.02,min(hd,bd))); }
  return c*tint; }
void main(){ if(w.y<-.01&&cut>.5) discard;
  vec3 N=vN,V=w-cameraPosition; float D=length(V); V/=D; bool sx=abs(N.x)>.5; float wid=sx?vB.z:vB.x, hh=vB.y; vec3 d; vec2 u;
  if(sx){ u=vec2(-vP.z*sign(N.x),vP.y); d=vec3(-V.z*sign(N.x),V.y,abs(V.x)); } else { u=vec2(vP.x*sign(N.z),vP.y); d=vec3(V.x*sign(N.z),V.y,abs(V.z)); }
  u.x+=wid*.5; d.z=max(d.z,.02); float sd=vA.x, brick=step(.42,sd), px=max(fwidth(u.x),fwidth(u.y));
  vec3 c; if(N.y>.5){ c=vec3(.016)*(.6+.8*texture2D(nz,w.xz*.13).g); END(air(c,V,D),1.) return; }
  float G=${cor ? '4.2' : '3.4'}, PR=${cor ? '1.3' : '.95'}, nf=max(1.,floor((hh-G-PR)/3.1)), fh=(hh-G-PR)/nf, K=G/4.2, nb=max(1.,floor(wid/2.15+.5)), bw=wid/nb; float shop=step(u.y,G), par=step(hh-PR,u.y); vec2 cell,f; vec2 op,oc;
  float sb=max(1.,floor(wid/4.3+.5)), sw=wid/sb;
  if(shop>.5){ cell=vec2(floor(u.x/sw),-1.); f=vec2(mod(u.x,sw),u.y); oc=vec2(sw*.5,1.84*K); op=vec2(sw*.5-.34,1.42*K); } else { cell=vec2(floor(u.x/bw),floor((u.y-G)/fh)); f=vec2(mod(u.x,bw),mod(u.y-G,fh)); oc=vec2(bw*.5,fh*.53); op=vec2(mix(.50,.62,fract(sd*5.)),min(.98,fh*.37)); }
  vec2 q=abs(f-oc)-op; if(shop<.5&&fract(sd*11.)>.62){ vec2 a=f-oc-vec2(0.,op.y-op.x); if(a.y>0.) q=vec2(length(a)-op.x); } // some windows have round tops
  float edge=max(q.x,q.y), in_=step(edge,0.)*(1.-par);
  // the wall itself: brick or cut stone, rain stains, dirt under every sill
  vec4 n1=texture2D(nz,u*.11+sd*3.), n2=texture2D(nz,u*.53+sd); vec2 bs=brick>.5?vec2(.25,.083):vec2(1.35,.52); vec2 bk=u/bs; bk.x+=step(1.,mod(bk.y,2.))*.5; vec2 bf=abs(fract(bk)-.5); vec2 fw=fwidth(bk)+1e-4; float mw=brick>.5?.07:.022; vec2 mm=smoothstep(vec2(.5)-vec2(mw*bs.y/bs.x*1.4,mw)-fw,vec2(.5)-vec2(mw*bs.y/bs.x*.7,mw*.5)+fw*.4,bf); float fd=clamp(1.25-max(fw.x,fw.y)*1.4,0.,1.), mort=max(mm.x,mm.y)*fd; float id=h1(floor(bk));
  vec3 base=${mono ? 'vec3(mix(.15,.085,brick))' : 'mix(mix(vec3(.17,.12,.19),vec3(.10,.10,.17),fract(sd*3.)),mix(vec3(.16,.055,.06),vec3(.11,.055,.11),fract(sd*7.)),brick)'};
  base*=(.62+.75*n1.r)*(.80+.40*n2.g)*mix(1.,.62+.72*id,brick*fd*.8+.15)*(1.-.45*mort);
  float drip=texture2D(nz,vec2(u.x*.9,u.y*.045)+sd).r; base*=mix(1.,.45,smoothstep(.48,.85,drip)*.7); base*=1.-.45*smoothstep(.0,-.55,f.y-(oc.y-op.y))*smoothstep(op.x+.1,op.x-.1,abs(f.x-oc.x))*(1.-shop);
  base*=.55+.45*smoothstep(0.,1.1,u.y);
  float frame=smoothstep(.17,.15,edge)*step(0.,edge)*(1.-shop)*(1.-par); base=mix(base,${mono ? 'vec3(.16)' : 'vec3(.20,.17,.22)'}*(.7+.5*n2.r),frame);
  float ht=(n2.r*.018+n2.a*.004)*(1.-.5*frame)-mort*.011+frame*.012+id*.006*brick*fd; vec3 Nb=normalize(mix(N,bump(w,N,ht),clamp(1.6-px*26.,0.,1.)));
  vec2 L=lit(w,Nb,-V,26.); float gnd=exp(-u.y*.32); vec3 amb=${mono ? 'vec3(.020+.03*on*gnd)' : cor ? 'vec3(.030,.018,.085)+vA.yzw*(.75*exp(-abs(u.y-4.5)*.40)+.16*exp(-abs(u.y-9.)*.25))*on+vec3(.10,.03,.16)*exp(-u.y*.10)*.5' : 'vec3(.040,.024,.105)+vA.yzw*.60*exp(-abs(u.y-4.0)*.62)*on+vec3(.10,.015,.07)*exp(-u.y*.16)*.35'};
  c=base*(amb*3.+LC*L.x*${mono ? '5.2' : '3.0'})+LC*L.y*(.10+.25*smoothstep(.5,.8,drip))*${mono ? '1.5' : '.9'};
  // the sign board over each shop
  float fas=step(3.42*K,u.y)*step(u.y,3.98*K)*(1.-step(0.,-edge)); if(shop>.5){ c=mix(c,${mono ? 'vec3(.03)' : 'vec3(.035,.02,.05)'}*(1.+L.x*6.)+${mono ? 'vec3(.10)*on' : 'vA.yzw*.20*on'}*smoothstep(.36,.0,abs(u.y-3.7*K)),fas*.92); }
  if(in_>.5){ // the window: first the thickness of the wall, then the frame, then the room
    float rc=shop>.5?.16:.24, k=rc/d.z; vec2 g=f+d.xy*k-oc; vec2 e=abs(g)-op;
    float r1=h1(cell+floor(sd*97.)*1.7), r2=h1(cell*1.7+sd*31.), r3=h1(cell+sd*57.+4.); float lt=shop>.5?smoothstep(.02,.10,on)*step(.30,r1):smoothstep(0.,.05,on-(1.-r1));
    vec3 tint=${mono ? 'vec3(mix(.55,1.35,r2))' : 'mix(mix(vec3(1.5,.86,.40),vec3(1.5,.60,.32),r2),mix(vec3(.45,.85,1.5),vec3(1.4,.40,1.05),step(.5,r3)),step(.80,r2))*mix(.55,1.05,r3)'};
    if(max(e.x,e.y)>0.){ float side=step(e.y,e.x); c=base*(.35+L.x*2.)*mix(.9,.55,side)+tint*lt*.22*(1.-k*d.z*.5); }
    else { vec2 c0=g+op; vec3 sz=shop>.5?vec3(op*2.,2.6):vec3(op*2.+.9,2.9); vec3 qq=vec3(c0+(shop>.5?vec2(0.):vec2(.45,.35)),0.); if(shop<.5) sz.y=op.y*2.+.75; float who=step(.5,lt)*step(.80,r3)*(1.-shop);
      vec3 rm=room(qq,d,sz,r2,tint*mix(${mono ? '.012' : '.03'},1.15,lt),shop,who);
      if(shop<.5){ float kind=fract(r3*6.1); // blinds, curtains or nothing
        if(kind<.38&&who<.5){ float sl=smoothstep(.30,.44,abs(fract(c0.y*13.)-.5)*1.), fa=clamp(px*16.,0.,1.); rm=mix(tint*lt*mix(.95,.16,mix(sl,.45,fa))*(.75+.35*c0.y/op.y),rm,.10); rm*=step(mix(.0,.55,step(.24,kind)),c0.y)*.96+.04+0.; if(c0.y<mix(.0,.55,step(.24,kind))) rm=room(qq,d,sz,r2,tint*mix(.012,1.15,lt),0.,0.); }
        else if(kind<.74){ float cu=smoothstep(.0,.03,abs(g.x)-op.x*mix(.28,.66,r2)-.02*sin(c0.y*3.)); float fold=.6+.4*sin(g.x*52.+sin(c0.y*2.)*1.4); rm=mix(rm,tint*lt*.46*fold*(.7+.4*c0.y/op.y)+.004,cu*.94); } }
      vec3 R=reflect(V,Nb); float F=.04+.96*pow(1.-d.z,4.); vec3 sky=${mono ? 'vec3(.05+.10*smoothstep(.5,.0,R.y))' : 'mix(vec3(.20,.035,.15),vec3(.02,.012,.08),smoothstep(-.1,.5,R.y))*.6'}; rm=rm*(1.-F*.8)+sky*F*.55+LC*lit(w,N,-V,220.).y*1.3;
      float mu=shop>.5?min(abs(g.x),abs(g.y-.72)):min(abs(g.x),abs(g.y-op.y*.12)); float ba=max(smoothstep(.030+px*.5,.022-px*.2,mu),smoothstep(-.055-px,-.045,max(e.x,e.y))); c=mix(rm,base*.16+.008+L.x*.05,ba);
      if(shop>.5&&g.y<-op.y+.34) c=base*.30*(.4+L.x*3.); } }
  c=mix(c,c*.72,smoothstep(hh-.0,hh-1.2,u.y)*par*0.); ${mono ? '' : 'if(vB.w>.5) c=c*.42+vec3(.006,.003,.016);'}
  END(air(c,V,D),1.) }`);
  const walls = new THREE.InstancedMesh(wg, wallM, B.length); B.forEach((b, i) => { o.position.set(b.x, 0, b.z); o.rotation.set(0, 0, 0); o.scale.set(b.w, b.h, b.d); o.updateMatrix(); walls.setMatrixAt(i, o.matrix); const n = NEON[(b.i * 5 + 1) % 6]; wa.set([b.s, n.r, n.g, n.b], i * 4); wb.set([b.w, b.h, b.d, b.far ? 1 : 0], i * 4); wk[i] = b.key || 0; });
  wg.setAttribute('a', new THREE.InstancedBufferAttribute(wa, 4)); wg.setAttribute('b', new THREE.InstancedBufferAttribute(wb, 4)); wg.setAttribute('key', new THREE.InstancedBufferAttribute(wk, 1)); walls.frustumCulled = false; group.add(walls);

  /* ---------- 3. everything that sticks out: ledges, sills, pipes, fire escapes, awnings, roof tanks ---------- */
  const bits = [], put = (b, u, y, out, w, h, d, kind = 0, tilt = 0) => bits.push({ b, u, y, out, w, h, d, kind, tilt }); // u = along the front from its left, out = how far it stands off the wall
  B.forEach(b => { if (b.far) return; const wid = widOf(b), G = cor ? 4.2 : 3.4, PR = cor ? 1.3 : .95, nf = Math.max(1, Math.floor((b.h - G - PR) / 3.1)), fh = (b.h - G - PR) / nf, wy = Math.min(.98, fh * .37), nb = Math.max(1, Math.floor(wid / 2.15 + .5)), bw = wid / nb, far = cor && b.z < (mono ? -58 : -40); const op = .5 + .12 * fr(b.s * 5);
    put(b, wid / 2, G - .04, .13, wid, .17, .30); put(b, wid / 2, b.h - PR - .02, .09, wid, .14, .2); put(b, wid / 2, b.h - .36, .22, wid + .1, .16, .46); put(b, wid / 2, b.h - .16, .30, wid + .16, .22, .62); // ledges and the crown
    if (!far) for (let x = .25; x < wid; x += .5) put(b, x, b.h - .58, .15, .17, .26, .28);
    for (let y = 0; y < nf; y++) for (let x = 0; x < nb; x++) { if (far && y > 3) continue; const cy = G + y * fh + fh * .53 - wy; put(b, (x + .5) * bw, cy - .07, .09, op * 2 + .3, .1, .22); }
    if (!far) { put(b, .12, b.h / 2, .07, .09, b.h - 1, .09, 1); for (let y = 2; y < b.h - 1; y += 3) put(b, .12, y, .07, .16, .07, .14, 1); } // drain pipe
    const sb = Math.max(1, Math.floor(wid / 4.3 + .5)), sw = wid / sb; if (!far) for (let x = 0; x < sb; x++) if (rnd(b.i * 9 + x) > .45) put(b, (x + .5) * sw, G * .757, .62, sw - .5, .05, 1.25, 2, .34);
    if (b.r > .55 && !far && wid > 7) { const cx = wid * .5, L = 4.3; for (let y = 1; y < nf; y++) { const Y = G + y * fh + .28; put(b, cx, Y, .55, L, .05, 1.05, 1); put(b, cx, Y + .92, 1.05, L, .035, .035, 1); put(b, cx, Y + .5, 1.05, L, .02, .02, 1); for (let n = 0; n <= 18; n++) put(b, cx - L / 2 + n * L / 18, Y + .46, 1.05, .018, .92, .018, 1); for (const s of [-1, 1]) { put(b, cx + s * L / 2, Y + .92, .55, .035, .035, 1.0, 1); put(b, cx + s * L / 2, Y + .46, .55, .02, .92, .02, 1); }
      if (y < nf - 1) { const dir = y % 2 ? 1 : -1; for (const q of [.72, .98]) bits.push({ b, u: cx, y: Y + fh / 2, out: q, w: Math.hypot(fh, 2.6), h: .05, d: .05, kind: 1, roll: dir * Math.atan2(fh, 2.6) }); for (let n = 1; n < 10; n++) put(b, cx + dir * (n / 10 - .5) * 2.6, Y + fh * n / 10, .85, .22, .025, .3, 1); } } }
    if (b.r < .5) { const cx = wid * (.3 + b.r), R = .95; for (const [a, c] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) bits.push({ b, u: cx + a * .6, y: b.h + .7, out: -3 + c * .6, w: .09, h: 1.5, d: .09, kind: 1 }); bits.push({ b, u: cx, y: b.h + 2.4, out: -3, w: R * 2, h: 2, d: R * 2, kind: 3, tank: 1 }); bits.push({ b, u: cx, y: b.h + 3.75, out: -3, w: R * 2.15, h: .75, d: R * 2.15, kind: 1, cone: 1 }); }
    else { bits.push({ b, u: wid * .25, y: b.h + (cor ? .6 : .2), out: -2.2, w: .8, h: 1.4, d: .8, kind: 0 }); bits.push({ b, u: wid * .7, y: b.h + 1.6, out: -2.6, w: .04, h: 3.2, d: .04, kind: 1 }); bits.push({ b, u: wid * .7, y: b.h + 2.8, out: -2.6, w: .9, h: .03, d: .03, kind: 1 }); } });
  const bitM = mat(SLIDE + 'attribute float kind; varying vec3 vN,w,vP; flat varying float vK; void main(){ vK=kind; vP=position; vec4 m=instanceMatrix*vec4(position,1.); m.xyz=go(m.xyz); m=modelMatrix*m; w=m.xyz; vN=normalize(mat3(instanceMatrix)*(normal/vec3(dot(instanceMatrix[0].xyz,instanceMatrix[0].xyz),dot(instanceMatrix[1].xyz,instanceMatrix[1].xyz),dot(instanceMatrix[2].xyz,instanceMatrix[2].xyz)))); gl_Position=projectionMatrix*viewMatrix*m; }', /* glsl */`
varying vec3 vN,w,vP; flat varying float vK; void main(){ if(w.y<-.01&&cut>.5) discard; vec3 V=w-cameraPosition; float D=length(V); V/=D; vec3 N=normalize(vN); vec4 n=texture2D(nz,(w.xy+w.z)*.37); bool st=vK<.5, me=vK>.5&&vK<1.5;
  vec3 b=st?${mono ? 'vec3(.15)' : 'vec3(.17,.14,.20)'}:me?vec3(.022):vK<2.5?${mono ? 'vec3(.045)*(.6+.8*step(.5,fract((abs(N.x)>.3?w.z:w.x)*2.2)))' : 'mix(vec3(.16,.02,.07),vec3(.19,.15,.14),step(.5,fract(w.x*2.2)))'}:vec3(.06)*(.6+.8*fract(atan(vP.x,vP.z)*5.));
  b*=.55+.8*n.r; if(st) b*=.75+.5*smoothstep(-.3,.6,N.y); vec2 L=lit(w,N,-V,me?40.:18.); float up=max(N.y,0.); float ri=pow(1.-abs(dot(N,V)),4.);
  vec3 c=b*(${mono ? 'vec3(.05+.03*up)' : 'vec3(.05,.028,.13)+vec3(.14,.03,.10)*max(-N.y,0.)*on'}+LC*L.x*${mono ? '5.2' : '4.2'})+LC*L.y*(me?1.1:.42+up*.6)+${mono ? 'vec3(.03)' : 'vec3(.035,.012,.05)'}*ri; END(air(c,V,D),1.) }`);
  const inst = (geo, list) => { if (!list.length) return; const m = new THREE.InstancedMesh(keep(geo), bitM, list.length), kd = new Float32Array(list.length), ky = new Float32Array(list.length); list.forEach((q, i) => { const b = q.b, wid = widOf(b); o.rotation.set(0, 0, 0); if (b.f[0] === 'x') { const s = b.f === 'x-' ? -1 : 1, face = b.x + s * b.w / 2; o.position.set(face + s * q.out, q.y, b.z - s * (q.u - wid / 2) * 1); o.scale.set(q.d, q.h, q.w); if (q.tilt) o.rotation.z = -s * q.tilt; if (q.roll) o.rotation.x = q.roll; } else { o.position.set(b.x - wid / 2 + q.u, q.y, b.z + b.d / 2 + q.out); o.scale.set(q.w, q.h, q.d); if (q.tilt) o.rotation.x = q.tilt; if (q.roll) o.rotation.z = q.roll; } o.updateMatrix(); m.setMatrixAt(i, o.matrix); kd[i] = q.kind; ky[i] = b.key || 0; }); geo.setAttribute('kind', new THREE.InstancedBufferAttribute(kd, 1)); geo.setAttribute('key', new THREE.InstancedBufferAttribute(ky, 1)); m.frustumCulled = false; group.add(m); };
  inst(new THREE.BoxGeometry(1, 1, 1), bits.filter(q => !q.tank && !q.cone)); inst(new THREE.CylinderGeometry(.5, .5, 1, 20), bits.filter(q => q.tank)); inst(new THREE.ConeGeometry(.5, 1, 20), bits.filter(q => q.cone));

  /* ---------- 4. street lamps, their glow, and the light they throw into the mist ---------- */
  const LP = []; if (!lamps) LP.push({ x: 0, y: -50, z: 400, k: 1 }); else if (cor) for (let i = 0; i < 22; i++) { const k = i % 2 ? 1 : -1; LP.push({ x: k * 3.9, y: 4.45, z: 4.5 - i * 4.5, k }); } else for (let i = -4; i < 4; i++) LP.push({ x: i * 9, y: 4.9, z: -4.1, k: 0 });
  { const pr = [[.0, 0], [.21, 0], [.21, .12], [.15, .16], [.14, .62], [.17, .66], [.10, .78], [.062, 1.1], [.052, 2.6], [.075, 2.66], [.05, 2.74], [.042, 4.3], [.06, 4.36], [.0, 4.42]].map(q => new THREE.Vector2(...q)), parts = [new THREE.LatheGeometry(pr, 14)], A = (g, x, y, z = 0, rz = 0) => { if (rz) g.rotateZ(rz); g.translate(x, y, z); parts.push(g); };
    const arm = new THREE.CatmullRomCurve3([[0, 4.25, 0], [.1, 4.75, 0], [.42, 5.0, 0], [.72, 4.93, 0], [.8, 4.78, 0]].map(q => new THREE.Vector3(...q))); parts.push(new THREE.TubeGeometry(arm, 20, .026, 6)); const curl = new THREE.TorusGeometry(.15, .014, 6, 20, 4.6); A(curl, .22, 4.56); A(new THREE.CylinderGeometry(.03, .19, .15, 8), .8, 4.70); A(new THREE.CylinderGeometry(.20, .20, .03, 8), .8, 4.615); A(new THREE.SphereGeometry(.035, 8, 6), .8, 4.80);
    const g = keep(merge(THREE, parts)), m = new THREE.InstancedMesh(g, bitM, LP.length), kd = new Float32Array(LP.length).fill(1), ky = new Float32Array(LP.length), bg = keep(new THREE.LatheGeometry([[0, 0], [.10, .02], [.155, .12], [.165, .24], [.12, .34], [0, .36]].map(q => new THREE.Vector2(...q)), 16)), bm = mat(SLIDE + 'varying vec3 w; void main(){ vec4 m=instanceMatrix*vec4(position,1.); m.xyz=go(m.xyz); m=modelMatrix*m; w=m.xyz; gl_Position=projectionMatrix*viewMatrix*m; }', `varying vec3 w; void main(){ if(w.y<-.01&&cut>.5) discard; gl_FragColor=OUT(vec4(${mono ? 'vec3(1.)' : 'vec3(2.2,1.5,.85)'},1.)); }`), bulbs = new THREE.InstancedMesh(bg, bm, LP.length);
    LP.forEach((l, i) => { const dir = l.k ? -l.k : 0; o.scale.set(1, l.y / 4.45, 1); o.rotation.set(0, mono ? (dir > 0 ? 0 : Math.PI) : Math.PI / 2, 0); o.position.set(mono ? l.x - dir * .8 : l.x, 0, mono ? l.z : l.z + .8); if (!mono) { o.rotation.y = 0; o.position.set(l.x - .8, 0, l.z); } o.updateMatrix(); m.setMatrixAt(i, o.matrix); ky[i] = l.x; o.position.set(l.x, l.y - .17, l.z); o.scale.setScalar(1); o.updateMatrix(); bulbs.setMatrixAt(i, o.matrix); });
    g.setAttribute('kind', new THREE.InstancedBufferAttribute(kd, 1)); [g, bg].forEach(x => x.setAttribute('key', new THREE.InstancedBufferAttribute(mono ? ky.map(() => 0) : ky, 1))); m.frustumCulled = bulbs.frustumCulled = false; group.add(m, bulbs); }
  const cg = keep(new THREE.PlaneGeometry(2, 1)); cg.translate(0, -.5, 0); { const c = new Float32Array(LP.length * 3); LP.forEach((l, i) => c.set([l.x, l.y, l.z], i * 3)); cg.setAttribute('c', new THREE.InstancedBufferAttribute(c, 3)); }
  const coneG = new THREE.InstancedBufferGeometry(); coneG.index = cg.index; coneG.attributes = { ...cg.attributes }; coneG.instanceCount = LP.length; keep(coneG);
  const face = s => `attribute vec3 c; uniform float sh,wrap; varying vec2 u; varying vec3 w; varying float D; void main(){ vec3 C=c; if(wrap>0.) C.x=mod(c.x+sh+wrap*.5,wrap)-wrap*.5; vec3 q=cameraPosition-C; ${s} vec4 v=viewMatrix*vec4(w,1.); D=-v.z; gl_Position=projectionMatrix*v; }`;
  const addM = { transparent: true, depthWrite: false, blending: THREE.CustomBlending, blendSrc: THREE.SrcAlphaFactor, blendDst: THREE.OneFactor, blendSrcAlpha: THREE.ZeroFactor, blendDstAlpha: THREE.OneFactor, side: THREE.DoubleSide };
  const cones = new THREE.Mesh(coneG, mat(face('vec3 r=normalize(vec3(q.z,0.,-q.x)); u=vec2(position.x,-position.y); w=C+r*position.x*2.7+vec3(0.,position.y*c.y-.05,0.);'), `varying vec2 u; varying vec3 w; varying float D; void main(){ float y=u.y, s=.055+y*.62, x=u.x/s; float n=texture2D(nz,vec2(w.x*.10+w.z*.13,w.y*.10-t*.02)).r*.9+texture2D(nz,vec2(w.x*.35+w.z*.3,w.y*.03+t*.35)).g*.3; float a=exp(-x*x*1.7)*(1.-y*.55)/(.28+y*2.1)*(.35+.9*n)*smoothstep(1.,.72,y)*smoothstep(1.5,5.,D)*exp(-D*.018); gl_FragColor=vec4(LC*a*${mono ? '.20' : '.050'},1.); }`, { m: addM })); cones.frustumCulled = false; cones.renderOrder = 4;
  const halo = new THREE.Mesh(coneG, mat(face('vec3 r=normalize(vec3(q.z,0.,-q.x)),f=normalize(cross(normalize(q),r)); u=vec2(position.x,position.y*2.+1.); w=C+normalize(q)*.3+(r*u.x+f*u.y)*2.3+vec3(0.,-.04,0.);'), `varying vec2 u; varying vec3 w; varying float D; void main(){ float r=length(u); float a=exp(-r*7.)*.9+exp(-r*26.)*1.2+exp(-abs(u.y)*90.)*exp(-abs(u.x)*4.)*.18; a*=smoothstep(1.,.6,r)*smoothstep(.8,3.,D); gl_FragColor=vec4(LC*a*${mono ? '.42' : '.22'},1.); }`, { m: { ...addM } })); halo.frustumCulled = false; halo.renderOrder = 5; group.add(cones, halo);

  /* ---------- 5. mist that drifts across ---------- */
  const mist = new THREE.Group(), mg = keep(new THREE.PlaneGeometry(1, 1)), mm = mat('varying vec2 u; varying vec3 w; varying float D; void main(){ u=uv; vec4 m=modelMatrix*vec4(position,1.); w=m.xyz; vec4 v=viewMatrix*m; D=-v.z; gl_Position=projectionMatrix*v; }', `varying vec2 u; varying vec3 w; varying float D; void main(){ float n=texture2D(nz,vec2(w.x*.035+t*.006+w.z*.37,w.y*.07-t*.004)).r*texture2D(nz,vec2(w.x*.09-t*.011,w.y*.13+w.z*.21)).r; float a=smoothstep(.16,.62,n)*smoothstep(0.,.10,u.y)*smoothstep(1.,.25,u.y)*smoothstep(3.,11.,D); gl_FragColor=vec4(${mono ? 'vec3(.055)' : 'vec3(.030,.007,.030)'}*a,1.); }`, { m: addM });
  (cor ? [-14, -25, -36, -48, -62] : [-6.2, -18]).forEach(z => { const q = new THREE.Mesh(mg, mm); q.scale.set(cor ? 13 : 70, cor ? 9 : 7, 1); q.position.set(0, cor ? 4.4 : 3.4, z); q.renderOrder = 4; mist.add(q); }); group.add(mist);

  /* ---------- 6. signs made of light ---------- */
  const sg = []; signs.forEach((s, i) => { const b = s.z !== undefined ? { x: 0, z: 0, d: 0, w: 1 } : B.filter(x => !x.far)[s.b]; if (!b) return; const tall = s.tall, c = document.createElement('canvas'); c.width = tall ? 200 : 1024; c.height = tall ? 1024 : s.fill ? 420 : 256; const g = c.getContext('2d'); g.textAlign = 'center'; g.textBaseline = 'middle'; g.lineJoin = g.lineCap = 'round'; const col = mono ? '#fff' : s.c, tx = (w, st, bl) => { g.strokeStyle = st; g.lineWidth = w; g.shadowColor = col; g.shadowBlur = bl; g.font = font; if (tall) { const L = [...s.t], st2 = 900 / L.length; L.forEach((l, j) => g.strokeText(l, 100, 512 + (j - (L.length - 1) / 2) * st2)); } else g.strokeText(s.t, 512, 134, 960); }; g.globalAlpha = mono ? .55 : 1; tx(mono ? 5 : 13, col, mono ? 26 : 34); g.globalAlpha = 1; tx(mono ? 7 : 10, col, 10); if (!mono) tx(4, '#fff', 0);
    if (s.fill) { const Y = 220, put = m => g[m](s.t, 512, Y); g.font = s.fill; g.clearRect(0, 0, 1024, 420); g.strokeStyle = s.c; g.shadowColor = s.c; g.globalAlpha = .5; g.lineWidth = 9; g.shadowBlur = 60; put('strokeText'); g.globalAlpha = 1; g.lineWidth = 15; g.shadowBlur = 20; put('strokeText'); g.shadowBlur = 0; g.globalCompositeOperation = 'destination-out'; put('fillText'); g.globalCompositeOperation = 'source-over'; const q = document.createElement('canvas'); q.width = 1024; q.height = 420; const k = q.getContext('2d'); k.fillStyle = s.c2; for (let y = 60; y < 380; y += 13) k.fillRect(0, y, 1024, 6); k.globalCompositeOperation = 'destination-in'; k.font = s.fill; k.textAlign = 'center'; k.textBaseline = 'middle'; k.fillText(s.t, 512, Y); g.shadowColor = s.c2; g.shadowBlur = 16; g.drawImage(q, 0, 0); g.shadowBlur = 0; g.lineWidth = 5; g.strokeStyle = '#fff'; put('strokeText'); }
    if (s.box) { g.lineWidth = 5; g.strokeStyle = col; g.shadowBlur = 16; g.strokeRect(22, 22, c.width - 44, c.height - 44); }
    const tex = keep(new THREE.CanvasTexture(c)); tex.colorSpace = mono ? THREE.NoColorSpace : THREE.SRGBColorSpace; tex.anisotropy = 4; const m = new THREE.Mesh(keep(new THREE.PlaneGeometry(s.w, s.w * c.height / c.width)), mat('varying vec2 u; varying vec3 w; void main(){ u=uv; vec4 m=modelMatrix*vec4(position,1.); w=m.xyz; gl_Position=projectionMatrix*viewMatrix*m; }', `varying vec2 u; varying vec3 w; uniform sampler2D map; uniform float sd; void main(){ if(w.y<-.01&&cut>.5) discard; vec4 k=texture2D(map,u); float fl=1.-.5*step(.955,h1(vec2(floor(t*11.),sd)))*step(.6,sd); float D=length(w-cameraPosition); gl_FragColor=OUT(vec4(k.rgb*${mono ? 'smoothstep(.0,.12,on)' : '1.15'}*fl*exp(-D*.013)*smoothstep(0.,.25,k.a),1.)); }`, { u: { map: { value: tex }, sd: { value: rnd(i + 3) } }, m: addM }));
    const wid = mono ? b.d : b.w; if (mono) { const k = b.f === 'x-' ? -1 : 1, fx = b.x + k * b.w / 2; if (tall) { m.position.set(fx + k * .75, s.y, b.z + (s.u - .5) * wid); } else { m.position.set(fx + k * .16, s.y, b.z + (s.u - .5) * wid); m.rotation.y = k * Math.PI / 2; } } else { m.position.set(0, s.y, b.z + b.d / 2 + (s.out || .2)); m.userData.x = b.x + (s.u - .5) * wid; m.userData.key = b.key; }
    if (s.z !== undefined) { m.position.set(s.x, s.y, s.z); m.userData = { free: 1 }; } m.renderOrder = 3; group.add(m); sg.push(m); });

  /* ---------- 7. the wet ground ---------- */
  const mir = new Mirror(THREE, small ? .34 : .55), EX = { mp: { value: mir.rt.texture }, me: { value: new THREE.Vector3(0, 0, 99) }, up: { value: 1 } };
  const road = new THREE.Mesh(keep(new THREE.PlaneGeometry(...(roadAt ? roadAt.slice(0, 2) : cor ? [12.7, 240] : [90, 84]))), mat('varying vec3 w; void main(){ vec4 m=modelMatrix*vec4(position,1.); w=m.xyz; gl_Position=projectionMatrix*viewMatrix*m; }', /* glsl */`varying vec3 w; uniform sampler2D mp; uniform vec2 res; uniform vec3 me; uniform float up;
vec2 drop(vec2 p){ vec2 i=floor(p),c=vec2(h1(i),h1(i+7.3))*.5+.25,q=fract(p)-c; float k=fract(t*.8+h1(i+3.)*9.),r=length(q),a=sin((r-k*.42)*52.)*smoothstep(.06,0.,abs(r-k*.42))*(1.-k); return q/max(r,.01)*a; }
void main(){ vec3 V=w-cameraPosition; float D=length(V); V/=D; ${cor ? 'vec2 p=w.xz; float ax=abs(w.x);' : 'vec2 p=w.xz-vec2(sh,0.); float ax=-w.z+.6;'} float kb=${mono ? '4.25' : cor ? '5.2' : '3.6'}, side=smoothstep(kb,kb+.05,ax)${cor && !mono ? '*step(-71.,w.z)' : ''};
  float n=texture2D(nz,p*.045).r, n2=texture2D(nz,p*.19).g, fine=texture2D(nz,p*.9).a; float pud=smoothstep(.50,.63,n+.18*(n2-.5))*(1.-side); vec2 wb=(texture2D(nz,p*.6+t*.01).rg-.5);
${mono ? /* cobbles, each one a small dome */`  vec2 cb=p*vec2(3.9,5.2); cb.x+=.5*mod(floor(cb.y),2.)+.16*sin(p.y*1.7); vec2 ci=floor(cb),cf=fract(cb)-.5; float cid=h1(ci), fw=max(fwidth(cb.x),fwidth(cb.y)), fd=clamp(1.3-fw*1.3,0.,1.); vec2 dome=cf*abs(cf)*4.*fd; float gap=smoothstep(.36,.50,max(abs(cf.x),abs(cf.y)))*fd; if(side>.5){ vec2 s=fract(p*vec2(.9,.62)); dome=vec2(0.); gap=smoothstep(.04,.0,min(min(s.x,1.-s.x),min(s.y,1.-s.y)))*.7; cid=h1(floor(p*vec2(.9,.62))); }
  vec2 nn=(dome*.30+(vec2(cid,fract(cid*7.))-.5)*.10*fd)*(1.-pud)+wb*mix(.05,.012,pud);` : `  float gap=0.,cid=n2; vec2 nn=wb*mix(.085,.014,pud);`}
  nn+=drop(p*1.5)*.10*(.25+pud)*exp(-D*.05); vec3 N=normalize(vec3(nn.x,1.,nn.y));
  vec2 uv=gl_FragCoord.xy/res; uv.y=1.-uv.y; vec3 r=vec3(0.); float st=mix(.075,.016,pud); for(int i=0;i<7;i++){ float k=float(i)/6.-.5; r+=dec(texture2D(mp,clamp(uv+nn*vec2(.20,.30)*min(1.,7./D+.25)+vec2(0.,k*st*2.),.003,.997)).rgb); } r/=7.;
  float F=mix(.20,.62,pud)+.75*pow(1.-max(-V.y,0.),5.); vec2 L=lit(w,N,-V,70.); vec3 a=${mono ? 'vec3(.085)' : 'vec3(.055,.042,.085)'}*(.5+.7*n2+.4*fine)*(.7+.6*cid)*(1.-.75*gap)*mix(1.,.45,pud)*(1.+side*.5);
  vec3 c=a*(${mono ? 'vec3(.05)' : 'vec3(.07,.035,.16)'}+LC*L.x*${mono ? '4.6' : '4.'})+LC*L.y*(${mono ? '.95' : '.6'}-.5*gap)+r*F*(1.-.6*gap)*${mono ? '1.05' : '.95'}; c*=1.-.6*exp(-abs(ax-kb)*13.)${cor && !mono ? '*step(-71.,w.z)' : ''};
${mono ? '  vec2 s=w.xz-me.xz; float sd=smoothstep(.62,.0,abs(s.x)/(1.+max(0.,s.y)*.16))*smoothstep(8.5,.0,s.y)*smoothstep(-.25,.05,s.y); c*=1.-.86*sd; c*=1.-.7*exp(-dot(s,s)*6.);' : cor ? marks : '  float ln=step(abs(w.z-1.95),.055)*step(.5,fract(p.x/4.8))*smoothstep(.25,.5,n2+fine*.3); c+=vec3(.55,.52,.60)*ln*(.25+L.x*3.); vec2 s=(w.xz-me.xz)/vec2(3.5,1.25); c*=1.-.88*exp(-pow(dot(s,s),1.4)*1.1); vec2 h=(w.xz-me.xz-vec2(7.2,0.))/vec2(2.9,.95); c+=(a*9.+.05*pud)*vec3(1.,.90,.70)*me.y*.55*exp(-dot(h,h))*smoothstep(3.2,4.6,w.x-me.x);'}
  c=air(c,V,D); gl_FragColor=OUT(vec4(fin(c),up)); }`, { u: EX, m: { transparent: !cor } })); road.rotation.x = -Math.PI / 2; road.position.set(0, 0, roadAt ? roadAt[2] : cor ? -108 : 20); road.renderOrder = cor ? 1 : -2; group.add(road);

  /* ---------- 8. rain that catches the light of the lamps ---------- */
  const NR = small ? 700 : 1800, rg = keep(new THREE.BufferGeometry()); { const p = new Float32Array(NR * 6), e = new Float32Array(NR * 2); for (let i = 0; i < NR; i++) { const q = [rnd(i), rnd(i + 4000), rnd(i + 9000)]; p.set([...q, ...q], i * 6); e[i * 2 + 1] = 1; } rg.setAttribute('position', new THREE.BufferAttribute(p, 3)); rg.setAttribute('e', new THREE.BufferAttribute(e, 1)); }
  const wet = new THREE.LineSegments(rg, mat(`attribute float e; uniform vec3 cp; varying float a; ${''}uniform float t,sh; void main(){ vec3 B=vec3(17.,13.,26.); vec3 q=position*B; q.y-=t*(13.+position.x*6.); q=mod(q-cp+B*.5,B)-B*.5+cp; ${cor ? 'vec2 z=vec2(floor(q.z/9.+.5)*9.,floor((q.z-4.5)/9.+.5)*9.+4.5); vec3 l1=vec3(3.9,4.45,z.x)-q,l2=vec3(-3.9,4.45,z.y)-q; float g=exp(-dot(l1.xz,l1.xz)*.5)/(.5+l1.y*l1.y*.14)+exp(-dot(l2.xz,l2.xz)*.5)/(.5+l2.y*l2.y*.14);' : 'float lx=floor((q.x-sh)/9.+.5)*9.+sh; vec3 l1=vec3(lx,4.9,-4.1)-q; float g=exp(-dot(l1.xz,l1.xz)*.22)/(.5+l1.y*l1.y*.14);'} q.y+=e*(.34+position.z*.3); q.x+=e*${cor ? '.03' : '.16'}; vec4 v=viewMatrix*vec4(q,1.); a=(.07+.06*position.x+g*.55)*smoothstep(.6,2.6,-v.z)*(1.-e*.75)*step(0.,q.y); gl_Position=projectionMatrix*v; }`, `varying float a; void main(){ gl_FragColor=vec4(mix(vec3(.9),LC,${mono ? '0.' : '.4'})*a*${mono ? '1.' : '.32'},1.); }`, { m: addM })); wet.frustumCulled = false; wet.renderOrder = 6; group.add(wet);

  const hide = [road, wet, mist, cones];
  return {
    group, U, B, LIB, signs: sg, SLIDE, mat, road, ex: EX, lamps: LP, wet,
    set(t, cam) { U.t.value = t; U.cp.value.copy(cam.position); sg.forEach(m => { if (m.userData.key !== undefined) { const L = U.wrap.value, k = m.userData.key; m.position.x = m.userData.x + ((k + U.sh.value + L / 2) % L + L) % L - L / 2 - k; } }); },
    reflect(r, scene, cam, off = []) { const all = [...hide, ...off], v = all.map(x => x.visible); mir.draw(r, scene, cam, () => all.forEach(x => { x.visible = false; }), () => all.forEach((x, i) => { x.visible = v[i]; })); r.getDrawingBufferSize(U.res.value); },
    destroy() { trash.forEach(x => x.dispose()); mir.rt.dispose(); }
  };
}
export const freeNoise = () => { if (noise) { noise.dispose(); } };

export function person(THREE) { const L = (r, x = 0, y = 0, z = 0, sz = 1) => { const g = new THREE.LatheGeometry(r.map(q => new THREE.Vector2(...q)), 10); g.scale(1, 1, sz); return g.translate(x, y, z); }; return merge(THREE, [L([[0, .62], [.26, .62], [.23, .85], [.17, 1.02], [.19, 1.22], [.21, 1.36], [.15, 1.45], [.06, 1.50], [.05, 1.54]], 0, 0, 0, .68), L([[0, 1.52], [.07, 1.55], [.095, 1.64], [.085, 1.72], [.04, 1.77], [0, 1.78]]), L([[0, 0], [.06, 0], [.05, .1], [.07, .66], [0, .66]], -.09, 0, .07), L([[0, 0], [.06, 0], [.05, .1], [.07, .66], [0, .66]], .09, 0, -.07)]); }
export function brolly(THREE, R = .74, NR = 4, NA = 32) { const P = [], U = [], I = []; for (let i = 0; i <= NR; i++) for (let j = 0; j <= NA; j++) { const r = i / NR, a = j / NA * 6.2832, s = Math.abs(Math.sin(a * 4)), q = r * R * (1 - .085 * s * r * r); P.push(Math.cos(a) * q, .27 * (1 - Math.pow(r, 2.1)) - .03 * s * r, Math.sin(a) * q); U.push(r, a); } for (let i = 0; i < NR; i++) for (let j = 0; j < NA; j++) { const a = i * (NA + 1) + j, b = a + NA + 1; I.push(a, a + 1, b, b, a + 1, b + 1); } const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(U, 2)); g.setIndex(I); g.computeVertexNormals(); return g; }
