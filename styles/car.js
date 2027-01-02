/* The SEVORA car. An original shape, modelled in code: one skin is lofted through 90 cross-sections from tail to nose,
   then the lights, vents, stripes and doors are painted on by position. No model file, no real maker's design. */
const G = (x, c, w) => Math.exp(-Math.pow((x - c) / w, 2));
const curve = pts => x => { let i = 0; while (i < pts.length - 2 && x > pts[i + 1][0]) i++; const p = k => pts[Math.max(0, Math.min(pts.length - 1, k))], a = p(i), b = p(i + 1), t = Math.min(1, Math.max(0, (x - a[0]) / (b[0] - a[0]))), h = b[0] - a[0], m = k => { const l = p(k - 1), r = p(k + 1); return (r[1] - l[1]) / ((r[0] - l[0]) || 1) * h; }, m0 = m(i), m1 = m(i + 1), t2 = t * t, t3 = t2 * t; return (2 * t3 - 3 * t2 + 1) * a[1] + (t3 - 2 * t2 + t) * m0 + (3 * t2 - 2 * t3) * b[1] + (t3 - t2) * m1; };
const X0 = -3.02, X1 = 3.2, FW = 1.98, RW = -1.86, WY = .5;
// the lines that make it: spine, shoulders, hips, sill
const spine = curve([[X0, 1.02], [-2.6, 1.08], [-1.9, 1.06], [-1.0, 1.06], [0, .98], [1.1, .90], [1.9, .77], [2.6, .60], [3.0, .47], [X1, .38]]);
const waist = curve([[X0, 1.16], [-2.5, 1.3], [-1.86, 1.36], [-1.0, 1.25], [-.1, 1.11], [.8, 1.13], [1.98, 1.27], [2.6, 1.18], [3.0, .98], [X1, .70]]);
const sill = curve([[X0, .52], [-2.7, .36], [-2.2, .24], [0, .2], [2.4, .2], [3.0, .22], [X1, .27]]);
const should = x => curve([[X0, .98], [-2.4, 1.04], [-1.0, .94], [0, .84], [1.0, .84], [2.0, .94], [2.62, .72], [3.0, .47], [X1, .36]])(x) + .1 * G(x, RW - .05, .62) + .115 * G(x, FW - .02, .56);

export function makeCar(THREE, { color = '#c8001e', small = false } = {}) {
  const car = new THREE.Group(), body = new THREE.Group(); car.add(body);
  const U = { uDoor: { value: 0 }, uLamp: { value: 1 }, uBrake: { value: .6 }, uNight: { value: 0 }, uRun: { value: 0 } };

  /* ---------- the skin ---------- */
  const NX = small ? 84 : 120, NS = small ? 44 : 60, pos = [], idx = [];
  const bez = (t, p) => { const n = p.length - 1; let q = p.map(a => a.slice()); for (let k = 1; k <= n; k++) for (let i = 0; i <= n - k; i++) { q[i][0] += (q[i + 1][0] - q[i][0]) * t; q[i][1] += (q[i + 1][1] - q[i][1]) * t; } return q[0]; };
  const half = x => { // from under the car, round the hip, over the shoulder, to the spine
    const w = waist(x), yb = sill(x), ys = should(x), yt = spine(x), mid = yb + (ys - yb) * .52;
    const tuck = .1 * G(x, .15, .9); // the flank is pulled in behind the front wheel, like a waist
    const out = []; const seg = (p, n, last) => { for (let i = 0; i < n + (last ? 1 : 0); i++) out.push(bez(i / n, p)); };
    seg([[0, yb], [w * .6, yb], [w * .9, yb]], Math.round(NS * .16));
    seg([[w * .9, yb], [w * 1.0, yb + .02], [w * (1.0 - tuck), mid - .08], [w * (1.0 - tuck * 1.3), mid]], Math.round(NS * .24));
    seg([[w * (1.0 - tuck * 1.3), mid], [w * (1.01 - tuck), mid + (ys - mid) * .45], [w * 1.025, ys - .035], [w * .95, ys]], Math.round(NS * .26));
    seg([[w * .95, ys], [w * .84, ys + .055], [w * .60, yt - .015], [w * .30, yt], [0, yt]], Math.round(NS * .34), true);
    return out;
  };
  let row = 0;
  for (let i = 0; i <= NX; i++) { const u = i / NX, x = X0 + (X1 - X0) * (u - Math.sin(u * 2 * Math.PI) * .035), h = half(x), ring = [...h.map(p => [x, p[1], p[0]]), ...h.slice(1, -1).reverse().map(p => [x, p[1], -p[0]])]; row = ring.length; // close ends softly
    ring.forEach(p => pos.push(...p)); }
  for (let i = 0; i < NX; i++) for (let j = 0; j < row; j++) { const a = i * row + j, b = i * row + (j + 1) % row, c = a + row, d = b + row; idx.push(a, c, b, b, c, d); }
  for (const e of [0, NX]) { const c = pos.length / 3; let cy = 0; for (let j = 0; j < row; j++) cy += pos[(e * row + j) * 3 + 1]; pos.push(e ? X1 + .02 : X0 - .02, cy / row, 0); for (let j = 0; j < row; j++) { const a = e * row + j, b = e * row + (j + 1) % row; e ? idx.push(c, b, a) : idx.push(c, a, b); } }
  const geo = new THREE.BufferGeometry(); geo.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); geo.setIndex(idx); geo.computeVertexNormals();

  const skin = (part) => { const m = new THREE.MeshPhysicalMaterial({ color, metalness: .72, roughness: .34, clearcoat: 1, clearcoatRoughness: .03, envMapIntensity: 1.15 });
    m.onBeforeCompile = s => { Object.assign(s.uniforms, U); s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vP;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvP = position;');
      s.fragmentShader = s.fragmentShader.replace('#include <common>', `#include <common>
        varying vec3 vP; uniform float uDoor, uLamp, uBrake, uNight, uRun;
        float ln(float d, float w){ return 1.-smoothstep(w, w+.007, abs(d)); }
        float inq(vec2 p, vec2 a, vec2 b, vec2 c, vec2 d){ vec2 e=b-a,f=c-b,g=d-c,h=a-d; float s1=e.x*(p.y-a.y)-e.y*(p.x-a.x), s2=f.x*(p.y-b.y)-f.y*(p.x-b.x), s3=g.x*(p.y-c.y)-g.y*(p.x-c.x), s4=h.x*(p.y-d.y)-h.y*(p.x-d.x); return (s1>0.&&s2>0.&&s3>0.&&s4>0.)||(s1<0.&&s2<0.&&s3<0.&&s4<0.) ? 1. : 0.; }`)
      .replace('#include <clipping_planes_fragment>', `#include <clipping_planes_fragment>
        float az = abs(vP.z); vec2 sd = vP.xy;
        if ((az > .86 && distance(sd, vec2(${FW},${WY})) < .525) || (az > .8 && distance(sd, vec2(${RW},${WY})) < .565)) discard;
        float door = az > .72 && vP.y > .33 ? inq(sd, vec2(-.52,.33), vec2(1.02,.33), vec2(1.17,1.2), vec2(-.30,1.2)) : 0.;
        ${part ? `if (door < .5 || vP.z * ${part}. < 0.) discard;` : 'if (door > .5 && uDoor > .004) discard;'}`)
      .replace('#include <color_fragment>', `#include <color_fragment>
        float ink = 0., glow = 0., red = 0.;
        ink = max(ink, step(vP.y, .315 + .05*smoothstep(1.,-2.4,vP.x)));                                                    // sill
        ink = max(ink, step(.7,az)*inq(sd, vec2(-1.28,.50), vec2(-.62,.42), vec2(-.50,.86), vec2(-1.02,.92)));              // side intake
        ink = max(ink, step(2.55,vP.x)*step(vP.y,.44)*step(.40,az)*inq(vec2(vP.x,az), vec2(2.5,.44), vec2(3.4,.40), vec2(3.4,.80), vec2(2.5,1.10))); // front intakes
        ink = max(ink, step(2.9,vP.x)*step(vP.y,.335)*step(az,.40));
        ink = max(ink, step(.55,vP.y)*step(az,.86)*step(.26,az)*(inq(vec2(vP.x,az), vec2(1.62,.30), vec2(2.28,.34), vec2(2.12,.60), vec2(1.70,.66)))); // hood vents
        ink = max(ink, step(vP.x,-2.86)*step(vP.y,.74)*step(az,1.02));                                                      // tail
        ink = max(ink, step(.95,vP.y)*step(az,.46)*step(vP.x,-1.55)*step(-2.72,vP.x)*step(.5,fract(vP.x*5.2)));            // engine slats
        float lampY = step(.42,vP.y)*inq(vec2(vP.x,az), vec2(2.42,1.02), vec2(2.98,.66), vec2(3.04,.72), vec2(2.46,1.12)); glow = max(glow, lampY);
        glow = max(glow, step(.42,vP.y)*inq(vec2(vP.x,az), vec2(2.44,.90), vec2(2.72,.735), vec2(2.75,.765), vec2(2.46,.935)));
        ink = max(ink, step(.42,vP.y)*inq(vec2(vP.x,az), vec2(2.34,.82), vec2(3.0,.52), vec2(3.09,.74), vec2(2.36,1.17))*(1.-glow));
        red = step(vP.x,-2.80)*step(.835,vP.y)*step(vP.y,.885)*step(az,1.09);
        ink = max(ink, step(vP.x,-2.80)*step(.79,vP.y)*step(vP.y,.93)*step(az,1.12)*(1.-red));
        float stripe = ln(az-.115,.022)*step(.5,vP.y)*(1.-ink);
        float cut = 0.; if (az>.72 && vP.y>.33) { cut = max(ln((vP.x-1.02) - (vP.y-.33)*.172,.006), ln((vP.x+.52) - (vP.y-.33)*.253,.006)); cut *= step(vP.y,.95); }
        diffuseColor.rgb = mix(diffuseColor.rgb, vec3(.92,.66,.28), stripe);
        diffuseColor.rgb = mix(diffuseColor.rgb, vec3(.012), max(ink, cut)); `)
      .replace('#include <roughnessmap_fragment>', '#include <roughnessmap_fragment>\n roughnessFactor = mix(roughnessFactor, .55, ink);')
      .replace('#include <emissivemap_fragment>', '#include <emissivemap_fragment>\n totalEmissiveRadiance += vec3(1.,.97,.88)*glow*(.55+uLamp*1.6) + vec3(1.,.05,.08)*red*(.7+uBrake*1.6);\n if (uNight > .01) { vec3 rv = reflect(-normalize(vViewPosition), normal); float q = (vP.x*.30 + rv.x*1.9 + uRun)*.698; float bar = pow(.5+.5*cos(q*1.0), 60.)*smoothstep(.30,.62,rv.y)*(1.-smoothstep(.80,.97,rv.y)); float h = fract(q*.16); vec3 neon = mix(vec3(1.,.10,.42), vec3(.08,.55,1.), smoothstep(.35,.65,abs(fract(q*.23)*2.-1.))); float low = smoothstep(.02,.12,rv.y)*(1.-smoothstep(.16,.34,rv.y))*(.25+.75*pow(.5+.5*sin(q*2.3),3.)); totalEmissiveRadiance += uNight*(1.-ink)*(vec3(1.,.72,.42)*bar*1.6 + neon*low*.55); }');
    }; m.customProgramCacheKey = () => 'car' + part; return m; };
  const shell = new THREE.Mesh(geo, skin(0)); body.add(shell);
  body.add(new THREE.Mesh(geo, new THREE.MeshBasicMaterial({ color: '#070608', side: THREE.BackSide })));
  const doors = [1, -1].map(k => { const h = new THREE.Group(); h.position.set(1.02, .82, k * 1.05); const m = new THREE.Mesh(geo, skin(k)), n = new THREE.Mesh(geo, m.material.clone()); m.position.set(-1.02, -.82, -k * 1.05); m.material.side = THREE.DoubleSide; h.add(m); h.visible = false; body.add(h); return { h, k }; });

  /* ---------- the canopy: one drop of black glass ---------- */
  const cy = curve([[-2.35, 0], [-1.7, .2], [-1.0, .42], [-.35, .555], [.1, .54], [.6, .38], [1.05, .15], [1.42, 0]]), cw = curve([[-2.35, .26], [-1.5, .58], [-.6, .86], [.1, .90], [.8, .84], [1.42, .60]]), gp = [], gi = [], GN = 44, GM = 22;
  for (let i = 0; i <= GN; i++) { const x = -2.35 + 3.77 * i / GN, w = cw(x), h = cy(x), b = spine(x) - .1; for (let j = 0; j <= GM; j++) { const a = Math.PI * j / GM, c = Math.cos(a), s = Math.sin(a); gp.push(x, b + (h + .1) * Math.pow(s, .62), Math.sign(c) * Math.pow(Math.abs(c), .74) * w * (1 - .1 * s)); } }
  for (let i = 0; i < GN; i++) for (let j = 0; j < GM; j++) { const a = i * (GM + 1) + j, b = a + 1, c = a + GM + 1, d = c + 1; gi.push(a, c, b, b, c, d); }
  const gg = new THREE.BufferGeometry(); gg.setAttribute('position', new THREE.Float32BufferAttribute(gp, 3)); gg.setIndex(gi); gg.computeVertexNormals();
  const glass = new THREE.MeshPhysicalMaterial({ color: '#08070c', metalness: .2, roughness: .06, clearcoat: 1, clearcoatRoughness: .02, envMapIntensity: 1.5, side: THREE.DoubleSide }); body.add(new THREE.Mesh(gg, glass));
  // a painted arch over the glass: roofline from windscreen to tail
  const paintM = new THREE.MeshPhysicalMaterial({ color, metalness: .72, roughness: .34, clearcoat: 1, clearcoatRoughness: .03, envMapIntensity: 1.15 });
  for (const k of [1, -1]) { const pts = []; for (let i = 0; i <= 26; i++) { const x = 1.22 - i / 26 * 3.35, a = .92 - .1 * i / 26, c = Math.cos(a), s = Math.sin(a), w = cw(x), h = cy(x), b = spine(x) - .1; pts.push(new THREE.Vector3(x, b + (h + .1) * Math.pow(s, .62) + .008, k * (Math.pow(c, .74) * w * (1 - .1 * s) + .008))); } const t = new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 50, .036, 6), paintM); body.add(t); }

  /* ---------- wheels, wing, blades ---------- */
  const std = (c, r, m) => new THREE.MeshStandardMaterial({ color: c, roughness: r, metalness: m }), black = std('#0c0b0e', .55, .3), rubber = std('#111014', .85, 0), alloy = new THREE.MeshStandardMaterial({ color: '#e6b45c', roughness: .28, metalness: .95, envMapIntensity: 1.6 }), wheels = [];
  for (const [x, R, W] of [[FW, .465, .36], [RW, .50, .46]]) for (const k of [1, -1]) { const w = new THREE.Group(), z = k * (x > 0 ? 1.03 : 1.10); w.position.set(x, WY, z); const spin = new THREE.Group(); w.add(spin);
    const prof = [[R * .70, -W / 2], [R * .95, -W / 2], [R, -W * .36], [R, W * .36], [R * .95, W / 2], [R * .70, W / 2]].map(p => new THREE.Vector2(p[0], p[1])), ty = new THREE.Mesh(new THREE.LatheGeometry(prof, 48), rubber); ty.rotation.x = Math.PI / 2; spin.add(ty);
    const lip = new THREE.Mesh(new THREE.TorusGeometry(R * .715, .018, 8, 48), alloy); lip.position.z = k * W * .49; spin.add(lip); const disc = new THREE.Mesh(new THREE.CylinderGeometry(R * .5, R * .5, .03, 32), std('#777', .35, .9)); disc.rotation.x = Math.PI / 2; disc.position.z = k * W * .1; spin.add(disc); const back = new THREE.Mesh(new THREE.CircleGeometry(R * .72, 32), new THREE.MeshBasicMaterial({ color: '#070608', side: THREE.DoubleSide })); back.position.z = k * W * .02; spin.add(back);
    for (let i = 0; i < 10; i++) { const s = new THREE.Mesh(new THREE.BoxGeometry(R * .60, .036, .05), alloy), a = Math.floor(i / 2) * Math.PI * .4 + (i % 2 ? .16 : -.16); s.position.set(Math.cos(a) * R * .40, Math.sin(a) * R * .40, k * W * .43); s.rotation.z = a + (i % 2 ? .2 : -.2); spin.add(s); }
    const hub = new THREE.Mesh(new THREE.CylinderGeometry(.055, .07, .07, 6), black); hub.rotation.x = Math.PI / 2; hub.position.z = k * W * .45; spin.add(hub);
    const well = new THREE.Mesh(new THREE.CylinderGeometry(.585, .585, .42, 36, 1, true, Math.PI * .56, Math.PI * .88), new THREE.MeshBasicMaterial({ color: '#070608', side: THREE.BackSide })); well.rotation.x = Math.PI / 2; well.position.set(x, WY, z - k * .16); body.add(well); car.add(w); wheels.push(spin); }
  const add = (g, m, x, y, z, rx = 0, ry = 0, rz = 0) => { const o = new THREE.Mesh(g, m); o.position.set(x, y, z); o.rotation.set(rx, ry, rz); body.add(o); return o; };
  const ws = new THREE.Shape(); ws.moveTo(-.27, 0); ws.quadraticCurveTo(-.05, .085, .27, .02); ws.quadraticCurveTo(0, .02, -.27, 0); const wing = new THREE.ExtrudeGeometry(ws, { depth: 2.26, bevelEnabled: false }); wing.translate(0, 0, -1.13); add(wing, black, -2.74, 1.44, 0, 0, 0, -.1);
  for (const k of [1, -1]) { add(new THREE.BoxGeometry(.13, .42, .03), black, -2.64, 1.24, k * .62, 0, 0, .28); add(new THREE.BoxGeometry(.58, .13, .022), black, -2.74, 1.43, k * 1.13); add(new THREE.BoxGeometry(.5, .025, .30), black, 2.86, .2, k * .82, 0, k * .42, 0); const mr = add(new THREE.SphereGeometry(.12, 16, 10), paintM, .92, 1.13, k * 1.13); mr.scale.set(1.2, .62, .85); add(new THREE.BoxGeometry(.05, .035, .24), black, .92, 1.07, k * .98); add(new THREE.CylinderGeometry(.085, .085, .12, 20), alloy, -3.04, .66, k * .24, 0, 0, Math.PI / 2); add(new THREE.CylinderGeometry(.062, .062, .13, 20), new THREE.MeshBasicMaterial({ color: '#070608' }), -3.045, .66, k * .24, 0, 0, Math.PI / 2); }
  add(new THREE.BoxGeometry(.62, .028, 2.0), black, 2.78, .185, 0); add(new THREE.BoxGeometry(3.0, .035, 2.18), black, .1, .2, 0);
  for (let i = -2; i <= 2; i++) add(new THREE.BoxGeometry(.5, .17, .025), black, -2.86, .30, i * .3);

  return { car, body, wheels, U, skinMats: [shell.material, paintM], open(v) { U.uDoor.value = v; doors.forEach(d => { d.h.visible = v > .004; d.h.rotation.z = -v * 1.12; d.h.rotation.x = d.k * v * .16; }); } };
}

/* studio light for paint: a dark room with long soft boxes, baked once into reflections */
export function studio(THREE, renderer) {
  const s = new THREE.Scene(); s.add(new THREE.Mesh(new THREE.SphereGeometry(30, 24, 16), new THREE.ShaderMaterial({ side: THREE.BackSide, vertexShader: 'varying vec3 p; void main(){ p = position; gl_Position = projectionMatrix*modelViewMatrix*vec4(position,1.); }', fragmentShader: 'varying vec3 p; void main(){ float y = normalize(p).y; vec3 c = mix(vec3(.10,.09,.11), vec3(.62,.66,.75), smoothstep(-.15,.9,y)); gl_FragColor = vec4(c,1.); }' })));
  const box = (w, h, x, y, z, k) => { const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ color: new THREE.Color(k, k, k), side: THREE.DoubleSide })); m.position.set(x, y, z); m.lookAt(0, 0, 0); s.add(m); };
  box(26, 2.2, 0, 9, 14, 6); box(26, 1.2, 0, 4.5, 18, 3); box(30, 5, 0, 18, 0, 5); box(2, 12, 20, 6, 4, 3.4); box(3, 12, -20, 6, 6, 4); box(24, 2, 0, 8, -16, 4);
  const g = new THREE.PMREMGenerator(renderer), t = g.fromScene(s, .02).texture; g.dispose(); return t;
}
