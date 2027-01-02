/* The camera finish shared by the 3D styles: soft contact shadows, a little glow on the brightest lights, fine grain.
   The scenes don't know about it. Drawing goes to an off-screen picture, and the finish is added on the way to the screen.
   Phones skip it, so they stay as fast as before. */
export function finish(THREE, r, cam, { srgb = false, ao = .6, glow = .3, from = .86, reach = .9 } = {}) {
  const off = { tune() {}, begin() {}, end() {}, size() {}, destroy() {} };
  if (Math.min(innerWidth, innerHeight) < 620 || matchMedia('(pointer:coarse)').matches || !r.capabilities.isWebGL2) return off;
  const V = new THREE.Vector2(), H = o => new THREE.WebGLRenderTarget(4, 4, { type: THREE.HalfFloatType, ...o }), main = H({ samples: 4 }); main.depthTexture = new THREE.DepthTexture(4, 4, THREE.UnsignedIntType);
  const shade = [H(), H()], g = [H(), H(), H()], h = [H(), H(), H()], sc = new THREE.Scene(), oc = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1), q = new THREE.Mesh(new THREE.PlaneGeometry(2, 2)); q.frustumCulled = false; sc.add(q);
  const M = (f, u) => new THREE.ShaderMaterial({ depthTest: false, depthWrite: false, toneMapped: false, blending: THREE.NoBlending, uniforms: u, vertexShader: 'varying vec2 v; void main(){ v=uv; gl_Position=vec4(position.xy,0.,1.); }', fragmentShader: 'precision highp float; varying vec2 v;\n' + f }), U = v => ({ value: v });
  // contact shadows: look at nearby depths, and darken where something close stands in front
  const mA = M(`uniform sampler2D d; uniform mat4 ip; uniform vec2 px; uniform float rad,pj;
vec3 P(vec2 u){ vec4 p=ip*vec4(vec3(u,texture2D(d,u).r)*2.-1.,1.); return p.xyz/p.w; }
void main(){ float z=texture2D(d,v).r; if(z>.9999){ gl_FragColor=vec4(1.); return; } vec3 p=P(v), dx=P(v+vec2(px.x,0.))-p, dx2=p-P(v-vec2(px.x,0.)), dy=P(v+vec2(0.,px.y))-p, dy2=p-P(v-vec2(0.,px.y)); dx=abs(dx.z)<abs(dx2.z)?dx:dx2; dy=abs(dy.z)<abs(dy2.z)?dy:dy2; vec3 n=normalize(cross(dx,dy));
 float a=fract(52.9829*fract(dot(gl_FragCoord.xy,vec2(.06711,.00584))))*6.283, o=0.; float R=min(.12,rad*pj/-p.z);
 for(int i=0;i<14;i++){ float k=(float(i)+.5)/14.; vec2 u=v+vec2(cos(a),sin(a)*px.y/px.x)*R*k; a+=2.39996; vec3 w=P(u)-p; float l=length(w); o+=max(0.,dot(n,w/l)-.12)*smoothstep(rad*1.3,0.,l); }
 o=1.-min(1.,o/14.*2.6); gl_FragColor=vec4(mix(o,1.,smoothstep(26.,60.,-p.z))); }`, { d: U(main.depthTexture), ip: U(new THREE.Matrix4()), px: U(new THREE.Vector2()), rad: U(reach), pj: U(1) });
  const mB = M('uniform sampler2D t; uniform vec2 px; void main(){ float s=0.; for(int y=-2;y<2;y++)for(int x=-2;x<2;x++) s+=texture2D(t,v+(vec2(x,y)+.5)*px).r; gl_FragColor=vec4(s/16.); }', { t: U(shade[0].texture), px: U(new THREE.Vector2()) });
  const mG = M('uniform sampler2D t; uniform vec2 px; uniform float th; void main(){ vec3 c=vec3(0.); for(int i=0;i<4;i++){ vec4 s=texture2D(t,v+vec2(i<2?-1.:1.,(i==0||i==2)?-1.:1.)*px); float l=max(s.r,max(s.g,s.b)), lo=min(s.r,min(s.g,s.b)); c+=min(s.rgb,vec3(3.))*smoothstep(th,th+.25,l)*mix(.35,1.,clamp((l-lo)*1.6,0.,1.)); } gl_FragColor=vec4(c*.25,1.); }', { t: U(main.texture), px: U(new THREE.Vector2()), th: U(from) });
  const mS = M('uniform sampler2D t; uniform vec2 d; void main(){ vec3 c=texture2D(t,v).rgb*.227+(texture2D(t,v+d*1.3846).rgb+texture2D(t,v-d*1.3846).rgb)*.3162+(texture2D(t,v+d*3.2308).rgb+texture2D(t,v-d*3.2308).rgb)*.0703; gl_FragColor=vec4(c,1.); }', { t: U(null), d: U(new THREE.Vector2()) });
  const mE = M(`uniform sampler2D t,a,g0,g1,g2; uniform float ao,gl,sr; vec3 S(vec3 c){ return mix(c*12.92,1.055*pow(max(c,vec3(0.)),vec3(1./2.4))-.055,step(.0031308,c)); }
void main(){ vec4 c=texture2D(t,v); c.a=clamp(c.a,0.,1.); vec3 k=clamp(c.rgb/max(c.a,.004),0.,1.); if(sr>.5) k=S(k); k*=c.a; float o=ao>0.?mix(1.,texture2D(a,v).r,ao):1.; k=mix(k*k*(1.02)*o,k,smoothstep(.0,1.,o)); vec3 b=texture2D(g0,v).rgb*.5+texture2D(g1,v).rgb*.35+texture2D(g2,v).rgb*.3; k+=b*gl*(1.-k);
 k+=(fract(sin(dot(gl_FragCoord.xy,vec2(12.9898,78.233)))*43758.5)-.5)*.012*c.a; gl_FragColor=vec4(k,c.a); }`, { t: U(main.texture), a: U(shade[1].texture), g0: U(g[0].texture), g1: U(g[1].texture), g2: U(g[2].texture), ao: U(ao), gl: U(glow), sr: U(srgb ? 1 : 0) });
  let W = 0, HH = 0; const draw = (m, to) => { q.material = m; r.setRenderTarget(to); r.render(sc, oc); };
  const size = () => { r.getDrawingBufferSize(V); if (V.x === W && V.y === HH) return; W = V.x; HH = V.y; main.setSize(W, HH); const a = [W >> 1, HH >> 1]; shade.forEach(s => s.setSize(...a)); mA.uniforms.px.value.set(1 / W, 1 / HH); mB.uniforms.px.value.set(1 / a[0], 1 / a[1]); g.forEach((x, i) => { const w = Math.max(2, W >> (i + 2)), y = Math.max(2, HH >> (i + 2)); x.setSize(w, y); h[i].setSize(w, y); }); mG.uniforms.px.value.set(1 / W, 1 / HH); };
  return {
    size, tune(g, f) { mE.uniforms.gl.value = g; mG.uniforms.th.value = f; }, begin() { size(); r.setRenderTarget(main); },
    end() {
      const ac = r.autoClear, cl = r.getClearAlpha(); r.autoClear = true;
      if (ao) { mA.uniforms.ip.value.copy(cam.projectionMatrixInverse); mA.uniforms.pj.value = cam.projectionMatrix.elements[0] * .5; draw(mA, shade[0]); draw(mB, shade[1]); }
      draw(mG, g[0]); for (let i = 0; i < 3; i++) { const u = mS.uniforms; u.t.value = (i ? g[i - 1] : g[0]).texture; u.d.value.set(1 / g[i].width, 0); draw(mS, h[i]); u.t.value = h[i].texture; u.d.value.set(0, 1 / g[i].height); draw(mS, g[i]); }
      draw(mE, null); r.autoClear = ac; r.setClearAlpha(cl);
    },
    destroy() { [main, ...shade, ...g, ...h].forEach(x => x.dispose()); main.depthTexture.dispose(); [mA, mB, mG, mS, mE].forEach(m => m.dispose()); q.geometry.dispose(); }
  };
}
