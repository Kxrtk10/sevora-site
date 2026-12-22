/* A street at night, built from flat panels so a whole city costs two or three draws.
   Noir uses it in black and white; Japan uses it in neon. */
export const rnd = n => { const x = Math.sin(n * 91.7 + 3.1) * 43758.5453; return x - Math.floor(x); };

/* collect flat panels into one shape: o = bottom-left corner, u and v = the two edges */
export function panels(THREE) {
  const pos = [], uv = [], col = [], sd = [];
  const add = (o, u, v, r = [0, 0, 1, 1], c = [1, 1, 1], s = 0) => {
    const q = (a, b) => { pos.push(o[0] + u[0] * a + v[0] * b, o[1] + u[1] * a + v[1] * b, o[2] + u[2] * a + v[2] * b); uv.push(r[0] + (r[2] - r[0]) * a, r[1] + (r[3] - r[1]) * b); col.push(...c); sd.push(s); };
    q(0, 0); q(1, 0); q(1, 1); q(0, 0); q(1, 1); q(0, 1);
  };
  const geo = () => { const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); g.setAttribute('color', new THREE.Float32BufferAttribute(col, 3)); g.setAttribute('sd', new THREE.Float32BufferAttribute(sd, 1)); return g; };
  return { add, geo };
}
const V = `attribute float sd; attribute vec3 color; varying vec2 u; varying vec3 c, w; varying float d; flat varying float s; void main(){ u = uv; c = color; s = sd; vec4 m = modelMatrix*vec4(position,1.); w = m.xyz; vec4 e = viewMatrix*m; d = -e.z; gl_Position = projectionMatrix*e; }`;
const H = `precision highp float; varying vec2 u; varying vec3 c, w; varying float d; flat varying float s; float h(vec2 p){ return fract(sin(dot(p,vec2(12.98,78.23)))*43758.5); }`;

/* walls with windows. U.on = how many are lit, U.pw = the power (0 is a blackout) */
export function walls(THREE, U) {
  return new THREE.ShaderMaterial({ side: THREE.DoubleSide, uniforms: U, vertexShader: V, fragmentShader: H + `uniform vec3 wall, litA, litB, fog; uniform float on, pw, t, far;
    void main(){ float s0 = s; vec2 i = floor(u), f = fract(u); float r = h(i + s0*7.3), lit = step(1.-on, r); vec2 m = smoothstep(vec2(.14,.2), vec2(.17,.23), f)*(1.-smoothstep(vec2(.80,.76), vec2(.83,.79), f)); float win = m.x*m.y;
      float shop = step(u.y, 1.); vec3 L = mix(litA, litB, step(.5, h(i+s0+4.)))*(.55+.6*h(i*1.7+s0)); L *= .82 + .18*f.y; L *= 1. - .35*step(.47,f.x)*step(f.x,.53);
      vec3 b = wall*c*(.75+.25*h(i*3.1)) ; vec3 col = mix(b, mix(b*.55, L, lit*pw), win); float open = shop*step(f.y,.80)*step(.08,f.x)*step(.05,on)*step(.3, h(i+s0+9.)); vec3 sl = mix(litA, litB, step(.62, h(i+s0+2.))) * (.55+.45*f.y) * (.8+.2*step(.5,fract(f.x*4.))) * (1.-.5*step(.45,f.y)*step(f.y,.5)); col = mix(col, sl, open*pw*.92);
      col = mix(col, fog, smoothstep(far*.15, far, d)); gl_FragColor = vec4(col,1.); }` });
}
/* glowing signs cut from one big picture */
export function signs(THREE, U) {
  return new THREE.ShaderMaterial({ side: THREE.DoubleSide, transparent: true, depthWrite: false, uniforms: U, vertexShader: V, fragmentShader: H + `uniform sampler2D map; uniform vec3 fog; uniform float t, pw, far; void main(){ vec4 k = texture2D(map, u); if (k.a < .02) discard; float fl = 1. - .45*step(.93, h(vec2(mod(floor(t*9.),97.), s)))*step(.8, h(vec2(s,2.))); float o = step(h(vec2(s,5.)), pw*1.02); vec3 col = mix(k.rgb*.10, k.rgb*fl*1.08, o); float g = 1.-smoothstep(far*.25, far*1.1, d); gl_FragColor = vec4(mix(fog, col, g), k.a*mix(.7,1.,o)); }` });
}
export function halos(THREE, U) {
  return new THREE.ShaderMaterial({ side: THREE.DoubleSide, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, uniforms: U, vertexShader: V, fragmentShader: H + `uniform float pw, far; void main(){ vec2 q = (u-.5)*2.; float a = max(0., 1.-length(q)); a = a*a*.5*step(h(vec2(s,5.)), pw*1.02)*(1.-smoothstep(far*.2, far, d)); gl_FragColor = vec4(c*a, 1.); }` });
}
/* two rows of buildings down a street. Returns the panels and where each building stands */
export function street(THREE, { len, half, hmin, hmax, seed = 0, gap = 0 }) {
  const P = panels(THREE), list = [];
  [-1, 1].forEach((k, n) => { let z = 6, i = 0; while (z > -len) { const r = rnd(i * 3 + n * 50 + seed), dp = 4 + r * 4, ht = hmin + rnd(i * 5 + n * 70 + seed) * (hmax - hmin), wd = 9, x = k * half, g = .7 + rnd(i + n * 9 + seed) * .5, s = i * 2.17 + n * 31.3 + .6, c = [g, g, g];
    P.add([x, 0, z], [0, 0, -dp], [0, ht, 0], [0, 0, Math.round(dp / 1.15), Math.round(ht / 1.5)], c, s); P.add([x, 0, z], [k * wd, 0, 0], [0, ht, 0], [0, 0, Math.round(wd / 1.15), Math.round(ht / 1.5)], c.map(v => v * .7), s + .3); P.add([x, ht, z], [k * wd, 0, 0], [0, 0, -dp], [0, 0, 0, 0], c.map(v => v * .4), 0);
    list.push({ k, x, z, dp, ht, i, n }); z -= dp + gap; i++; } });
  return { P, list };
}
/* rain that follows the camera */
export function rain(THREE, n, color, op) {
  const p = new Float32Array(n * 6), e = new Float32Array(n * 2); for (let i = 0; i < n; i++) { const x = rnd(i) * 24 - 12, y = rnd(i + 400) * 16, z = rnd(i + 800) * 26 - 24; p.set([x, y, z, x, y, z], i * 6); e[i * 2 + 1] = 1; }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(p, 3)); g.setAttribute('e', new THREE.BufferAttribute(e, 1));
  const U = { t: { value: 0 }, at: { value: new THREE.Vector3() }, op: { value: op }, col: { value: color } };
  const m = new THREE.LineSegments(g, new THREE.ShaderMaterial({ transparent: true, depthWrite: false, uniforms: U, vertexShader: 'attribute float e; uniform float t; uniform vec3 at; varying float a; void main(){ vec3 p = position; p.y = mod(p.y - t*13., 16.); p.xz = mod(p.xz - at.xz + 12., 24.) - 12. + at.xz; p.y += at.y - 7. + e*.55; p.x += e*.05; a = 1.-e*.8; gl_Position = projectionMatrix*viewMatrix*vec4(p,1.); }', fragmentShader: 'precision highp float; uniform vec3 col; uniform float op; varying float a; void main(){ gl_FragColor = vec4(col, a*op); }' })); m.frustumCulled = false; m.renderOrder = 6; return { m, U };
}
