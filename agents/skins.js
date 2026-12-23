/* The film's wardrobe. One entry per style: the look (colours, material, light, sky) and the words (short, in that style's own voice).
   Times are not written here: watch.js shares the 60 seconds out by how long each line takes to read.
   caps: [from, to, line, sticker] where from and to are moments of the film's own clock (see S in film3d.js). */
const hsl = c => { if (c.length === 4) c = '#' + [...c.slice(1)].map(x => x + x).join(''); const n = parseInt(c.slice(1), 16), r = (n >> 16) / 255, g = (n >> 8 & 255) / 255, b = (n & 255) / 255, a = Math.max(r, g, b), i = Math.min(r, g, b), d = a - i, l = (a + i) / 2; return [d ? 60 * (a === r ? ((g - b) / d + 6) % 6 : a === g ? (b - r) / d + 2 : (r - g) / d + 4) : 0, d ? d / (1 - Math.abs(2 * l - 1)) : 0, l]; };
const memo = f => { const m = {}; return c => m[c] ||= f(c); };
const steps = (THREE, v) => { const t = new THREE.DataTexture(new Uint8Array(v), v.length, 1, THREE.RedFormat); t.minFilter = t.magFilter = THREE.NearestFilter; t.needsUpdate = true; return t; };
/* an ink outline: the same shape again, a touch bigger, inside out. It gets a little thicker with distance so it never vanishes. */
const inkLine = (ink, k = 1) => THREE => new THREE.ShaderMaterial({ side: THREE.BackSide, uniforms: { c: { value: new THREE.Color(ink) } }, vertexShader: `void main(){ vec4 v = modelViewMatrix*vec4(position,1.); v.xyz += normalize(normalMatrix*normal)*clamp(-v.z*.0021,.018,.12)*${k.toFixed(2)}; gl_Position = projectionMatrix*v; }`, fragmentShader: 'uniform vec3 c; void main(){ gl_FragColor = vec4(c,1.); }\n#include <colorspace_fragment>'.replace('}\n#include <colorspace_fragment>', '\n#include <colorspace_fragment>\n}') });

const L = { ink: '#1a1160', pink: '#ff3f8e', sun: '#ffc21a', leaf: '#19c37d', sky: '#37b6ff', red: '#ff5a2b', grape: '#7b4dff', white: '#ffffff' };

export const SKINS = {
  loud: {
    font: '"Anek Latin"', load: ['400 60px "Modak"', '700 30px "Anek Latin"'], css: 'loud', ink: L.ink, noGlow: true, line: inkLine(L.ink),
    tiles: [L.sky, L.pink, L.grape, L.red, L.leaf],
    color: memo(c => { if (c === L.ink) return c; if (c === '#ffd27a') return L.pink;   // the glowing job that travels from one helper to the next
      const [h, s, l] = hsl(c);
      if (l > .8) return L.white; if (l < .13) return L.ink; if (s < .2) return l > .5 ? '#d9d4ff' : '#4a3bb5';
      if (h >= 15 && h < 50) return l < .3 ? '#3a2aa0' : s < .5 && l < .5 ? '#ff8a3d' : l > .7 ? '#fff0b8' : s < .5 ? '#ffb27a' : L.sun;   // the wood and leather of the gold film
      if (h < 15 || h >= 345) return L.red; if (h < 80) return L.sun; if (h < 172) return l < .3 ? '#0c8a57' : L.leaf; if (h < 195) return '#19d3c5'; if (h < 245) return L.sky; if (h < 310) return '#a06bff'; return '#ff7ab4'; }),
    mat: (THREE, c, o = {}) => new THREE.MeshToonMaterial({ color: c, gradientMap: L.steps ||= steps(THREE, [150, 215, 255]), emissive: o.e || '#000', emissiveIntensity: (o.i ?? 1) * .4 }),
    pipe: 'precision highp float; varying vec2 u; varying float f; uniform float t,k; uniform vec3 c; void main(){ float run = step(u.x,k), dash = step(.5, fract(u.x*14.-t*1.6)); vec3 col = mix(vec3(1.), mix(c, vec3(1.), dash*.55), run); gl_FragColor = vec4(mix(col, vec3(.02,.01,.12), step(.62,f)), 1.); }',
    stage({ THREE, sc, r, sky, sun, small }) {
      sky.color.set('#fff'); sky.groundColor.set('#ffd9ec'); sky.intensity = 2.35; sun.color.set('#fff'); sun.intensity = 1.5; sc.fog = null;
      // the sky: rays that turn slowly, printed dots that breathe
      const U = { a: { value: new THREE.Color() }, b: { value: new THREE.Color() }, t: { value: 0 }, s: { value: new THREE.Vector2(1, 1) }, o: { value: new THREE.Vector2(.5, .5) } };
      const q = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), new THREE.ShaderMaterial({ depthTest: false, depthWrite: false, uniforms: U, vertexShader: 'void main(){ gl_Position = vec4(position.xy,1.,1.); }', fragmentShader: `uniform vec3 a,b; uniform float t; uniform vec2 s,o; void main(){ vec2 p = gl_FragCoord.xy/s.y-o*vec2(s.x/s.y,1.); float an = atan(p.y,p.x), d = length(p), w = fwidth(an*2.546)*1.2; float r = sin(an*8.+t*.25); float ray = smoothstep(-.02/max(d,.05)*.6, .02/max(d,.05)*.6, r)*smoothstep(.05,.3,d); vec2 g = mat2(.8,.6,-.6,.8)*p*34.; float dot_ = length(fract(g)-.5); float big = clamp((d-.35)*.5,0.,.34)+.02*sin(t*2.+d*6.); vec3 c = mix(a,b,ray); c = mix(c, mix(b,vec3(1.),.35), smoothstep(big+.03,big-.03,dot_)*.55); gl_FragColor = vec4(c,1.); #include <colorspace_fragment>\n}`.replace(' #include', '\n#include') }));
      q.frustumCulled = false; q.renderOrder = -1000; sc.add(q);
      const SKY = [['#ff3f8e', '#ff62a5'], ['#37b6ff', '#62c8ff'], ['#ffc21a', '#ffd257'], ['#19c37d', '#3bd595'], ['#7b4dff', '#9270ff']], OPEN = ['#ffc21a', '#ffd257'], FIN = ['#ff3f8e', '#ff62a5'], ca = new THREE.Color(), cb = new THREE.Color(); let was = -9, first = 1;
      // confetti for the end
      const N = small ? 130 : 240, cols = [L.pink, L.sun, L.leaf, L.sky, L.white].map(c => new THREE.Color(c)), conf = new THREE.InstancedMesh(new THREE.PlaneGeometry(1.1, .7), new THREE.MeshBasicMaterial({ side: THREE.DoubleSide }), N), M = new THREE.Matrix4(), Q = new THREE.Quaternion(), E = new THREE.Euler(), P = new THREE.Vector3(), one = new THREE.Vector3(1, 1, 1), rnd = n => { const x = Math.sin(n * 91.7 + 4.1) * 43758.5; return x - Math.floor(x); };
      for (let i = 0; i < N; i++) conf.setColorAt(i, cols[i % 5]); conf.frustumCulled = false; sc.add(conf);
      return { tick({ U: u, t, act, w, h, lit }) { const pr = r.getPixelRatio(); U.s.value.set(w * pr, h * pr); U.t.value = t; const T = act >= 0 ? SKY[act] : u < 1.5 ? OPEN : u > 29 ? FIN : null; if (T) { const f = first ? 1 : .14; first = 0; U.a.value.lerp(ca.set(T[0]), f); U.b.value.lerp(cb.set(T[1]), f); }
        conf.visible = lit > .02; if (conf.visible) { for (let i = 0; i < N; i++) { const k = (t * (.1 + rnd(i) * .1) + rnd(i + 9)) % 1; E.set(t * 2 + i, i + t, i * 2); M.compose(P.set((rnd(i + 3) - .5) * 90, 70 - k * 80, (rnd(i + 5) - .5) * 110), Q.setFromEuler(E), one); conf.setMatrixAt(i, M); } conf.instanceMatrix.needsUpdate = true; } } };
    },
    words: { wait: 'Waking the robots up…', hook: 'What if the boring stuff did itself?', skip: 'Skip', again: 'Run it back', out: 'Back to the site', end: 'Boring stuff: done. You: living your life.', go: ['Talk to the voice team', 'demos/home-services.html'] },
    caps: [
      [1.75, 3.4, 'Meet a café run by eight tiny AI helpers.', 'HELLO!'],
      [3.6, 5.3, 'Milk’s running low. One spots it. One buys more.', 'UH-OH'],
      [5.5, 6.3, 'The bill files itself. The owner had no idea.', 'SORTED'],
      [6.5, 7.35, 'Then a waiter calls in sick. A helper finds cover.', 'PLOT TWIST'],
      [7.6, 8.9, 'It costs extra, so it asks first. She taps yes.', 'YOU’RE THE BOSS'],
      [9.5, 10.5, '9 PM. A pipe bursts. The plumber’s at dinner.', 'RING RING'],
      [10.75, 11.55, 'Ava, an AI voice, picks up on ring one.', 'AVA’S ON IT'],
      [11.8, 13.6, 'Water off first. Then she gets the visit booked.', 'PHEW'],
      [13.9, 15.1, 'A scammer calls? They get a polite no.', 'NICE TRY'],
      [15.9, 17.7, 'Next team: they find people who actually need you.', 'FOUND THEM'],
      [18, 19.1, 'One writes the letter. One is a very strict teacher.', 'TRY AGAIN'],
      [19.4, 20.6, 'You read it. You hit send. Only you.', 'YOUR CALL'],
      [21.4, 23.3, 'Big decision? See the good and the bad, side by side.', 'HMMM'],
      [23.6, 24.8, 'Then one simple card. Yes or no. You pick.', 'DEAL?'],
      [25.5, 27.4, 'Scared to pitch? Practise on an AI customer first.', 'DEEP BREATH'],
      [27.65, 28.8, 'Then watch the replay. See where you won them.', 'YOU ATE']
    ]
  }
};
