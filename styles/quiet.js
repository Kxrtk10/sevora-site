/* QUIET. The journey of one dot. It is a full stop you dive into, a door at the end of a hallway, a voice on a phone line,
   the corner of a box, a ball on the stairs, and at last a full stop again. Six rooms, one colour each. */
import { MOTTO, showing, PRODUCTS, STEPS, BASE, enquiry, clamp, lerp, ease, span, show } from './core.js';
import { WORDS } from './words.js';
const SHOW = showing('quiet'), T0 = WORDS.quiet;
export const fonts = ['500 40px "Instrument Sans"', '400 17px "Instrument Sans"'];
export const len = [1700, 1550];
export const tailTone = { bar: '#16211d' };
export const tail = () => `<section class="q-talk" id="talk"><p class="q-t" style="grid-column:1/-1">So, tell us what’s slowing you down.</p>${enquiry('quiet')}<div><p>Or write to <a href="mailto:sevora.build@gmail.com">sevora.build@gmail.com</a></p><p><a href="https://wa.me/919849013025" target="_blank" rel="noopener">WhatsApp +91 98490 13025</a></p></div></section>`;

const CALL = [['me', 'Hello? Are you still open?'], ['ai', 'Always. I’m the clinic’s AI helper. What’s wrong?'], ['me', 'My tooth hurts. A lot.'], ['ai', 'The dentist can see you at 9:30. Shall I book it?']];
const FACE = ['#d93a1e', '#0f463a', '#12263e', '#f4c64e'];

/* a sentence whose words can fly apart */
export function sentence(html) { return html.split(' ').map(w => `<span class="wd">${w} </span>`).join(''); }

export function scene(el, { small }) {
  el.innerHTML = `
  <div class="q-l"><p class="q-t"><span class="wd big">SEVORA </span>${sentence('helps any business work better with technology. This is the story of one small')}<span class="wd last">dot<i class="stop"></i></span></p><p class="q-hint">Scroll into it</p></div>
  <div class="hall"><div>${[0, 1, 2, 3, 4, 5, 6, 7].map(() => '<i class="jamb"></i>').join('')}<p class="q-t">AI helpers, websites, products. We made them all. Walk in.</p><p class="q-t hq">Good work should never go unseen.</p><p class="q-t hq">Every big name was once a small name.</p>${SHOW.map(w => `<a class="pic" href="${w.href}"><img src="${w.img}" alt="">${w.n}</a>`).join('')}<i class="enddoor"></i></div></div>
  <div class="call"><canvas></canvas><p class="me">Your phone rings. You’re busy. Our AI helper answers.</p>${CALL.map(c => `<p class="${c[0]}">${c[1]}</p>`).join('')}<a href="${BASE}demos/voice.html">Talk to it yourself</a></div>
  <div class="box"><p class="q-t">We build our own products too.</p><p class="q-say">Software should work for you. Never the other way round.</p><div class="cube">${PRODUCTS.map((x, i) => `<a href="${x[2]}" style="background:${FACE[i]};${i === 3 ? 'color:#2a1d06' : ''}"><b>${x[0]}</b><span>${x[1]}</span></a>`).join('')}</div></div>
  <div class="stairs"><div class="flight">${STEPS.map((x, i) => `<div class="stair" style="background:${['#2a1d06', '#6b4a08', '#a97712'][i]};color:#fff4d2"><span>${x}</span></div>`).join('')}<div class="stair fin" style="background:#f1f3f2;color:#16211d"><p class="q-t">${MOTTO}<i class="stop" style="visibility:hidden"></i></p></div><i class="ball"></i></div></div>`;
  const [dive, hall, call, box, stairs] = el.children;
  const art = [dive, hall, box, stairs].map(x => { const c = document.createElement('canvas'); c.className = 'q-art'; x.prepend(c); return c; });
  const q = (s, r = el) => r.querySelector(s), qa = (s, r = el) => [...r.querySelectorAll(s)];
  const txt = q('.q-t', dive), hint = q('.q-hint'), wds = qa('.wd', dive).map((e, i) => ({ e, d: e.classList.contains('last') ? 0 : .35 + ((i * 7919) % 97) / 97 }));
  const run = q('.hall>div'), hq = qa('.hq'), jambs = qa('.jamb'), pics = qa('.pic'), door = q('.enddoor'), hallT = q('.q-t', hall);
  const cv = q('.call canvas'), g = cv.getContext('2d'), lines = qa('.call p'), callA = q('.call a');
  const cube = q('.cube'), faces = qa('.cube a'), boxT = q('.q-t', box);
  const flight = q('.flight'), treads = qa('.stair'), ball = q('.ball'), fin = q('.fin .stop');
  let W = 1, H = 1, dot = { x: 0, y: 0, r: 5, R: 1000, now: 0 }, P = 900, GAP = 640, first = 950, S = 300, SX, SY, dpr = 1, end = { x: 0, y: 0 };

  function resize(w, h) {
    W = w; H = h; const all = [dive, stairs]; all.forEach(x => { x.style.display = ''; });
    dive.style.clipPath = ''; txt.style.transform = ''; flight.style.transform = ''; wds.forEach(o => { o.e.style.cssText = ''; });
    const o = el.getBoundingClientRect(), d = q('.stop', dive).getBoundingClientRect(), t = txt.getBoundingClientRect();
    const x = d.left + d.width / 2 - o.left, y = d.top + d.height / 2 - o.top;
    dot = { x, y, r: d.width / 2, R: Math.hypot(Math.max(x, W - x), Math.max(y, H - y)) + 4, now: 0 };
    txt.style.transformOrigin = `${x - (t.left - o.left)}px ${y - (t.top - o.top)}px`;
    wds.forEach(o2 => { const c = o2.e.getBoundingClientRect(); o2.x = c.left + c.width / 2 - o.left - x; o2.y = c.top + c.height / 2 - o.top - y; });
    P = small ? 620 : 900; hall.style.perspective = P + 'px'; const pw = Math.min(W * (small ? .72 : .5), H * .85); pics.forEach(p => { p.style.width = pw + 'px'; p.style.margin = `${-pw * .34}px 0 0 ${-pw / 2}px`; });
    dpr = Math.min(devicePixelRatio, 2); art.forEach(c => { c.width = W * 1.5; c.height = H * 1.5; }); cv.width = W * dpr; cv.height = H * dpr;
    S = Math.min(W * .72, H * .5); cube.style.setProperty('--s', S + 'px');
    SX = small ? W * .8 : W * .52; SY = H * .42;
    treads.forEach((s, i) => { s.style.cssText += `;left:${W * .1 + i * SX}px;top:${H * .48 + i * SY}px;width:${W * 4}px;height:${H * 3}px;--sw:${SX * (small ? 1 : .92)}px`; });
    const F = treads[3]; F.style.left = '0px'; F.style.width = W * 9 + 'px'; F.style.padding = `0 0 0 ${3 * SX + (small ? 22 : W * .09)}px`; q('.q-t', F).style.cssText = `position:absolute;top:${H * .62}px;width:${W * (small ? .88 : .82)}px`;
    const fo = flight.getBoundingClientRect(), fd = fin.getBoundingClientRect(); end = { x: fd.left + fd.width / 2 - fo.left, y: fd.bottom - fo.top, d: fd.width };
  }

  /* ---------- plain shapes, moving with each room ---------- */
  const pen = i => { const c = art[i].getContext('2d'); c.setTransform(1.5, 0, 0, 1.5, 0, 0); c.clearRect(0, 0, W, H); return c; };
  // rings spread from the dot as you fall in
  function rings(c, z, t) { c.lineWidth = 1.5; for (let i = 0; i < 9; i++) { const r = ((i + t * .22) % 9) * (small ? 46 : 76) * (1 + z * 5) + dot.r * 2; c.strokeStyle = `rgba(217,58,30,${.34 * Math.max(0, 1 - r / (Math.max(W, H) * .95)) * (1 - span(z, .7, 1))})`; c.beginPath(); c.arc(dot.x, dot.y, r, 0, 7); c.stroke(); } }
  // circles, squares and triangles hang in the hallway and drift past you
  function shapes(c, cam) { for (let i = 0; i < 34; i++) { const z = ((i * 173 - cam * .8) % 2900 + 2900) % 2900 + 90, k = P / z, a = i * 2.4, x = W / 2 + Math.cos(a) * W * .62 * k, y = H / 2 + Math.sin(a) * H * .62 * k, r = (small ? 26 : 44) * k * (1 + (i % 3) * .4); if (r > H) continue; c.globalAlpha = Math.min(1, (2900 - z) / 900) * .5; c.lineWidth = Math.max(1, 3 * k); c.strokeStyle = c.fillStyle = ['#ffffff', '#ffb59f', '#8d1d0a'][i % 3]; poly(c, i % 4, x, y, r, a + cam * .0012 * (i % 2 ? 1 : -1), i % 5 === 0); } c.globalAlpha = 1; }
  function poly(c, kind, x, y, r, rot, fill) { c.beginPath(); if (kind === 0) c.arc(x, y, r, 0, 7); else if (kind === 3) { c.arc(x, y, r, rot, rot + Math.PI); c.closePath(); } else { const n = kind === 1 ? 4 : 3; for (let j = 0; j <= n; j++) c[j ? 'lineTo' : 'moveTo'](x + Math.cos(rot + j * 2 * Math.PI / n) * r, y + Math.sin(rot + j * 2 * Math.PI / n) * r); } fill ? c.fill() : c.stroke(); }
  // a field of dots that swells wherever the voice is
  function field(c, who, loud, t) { const s = small ? 30 : 44; c.fillStyle = 'rgba(232,244,238,.2)'; for (let y = s / 2; y < H; y += s) for (let x = s / 2; x < W; x += s) { const d = Math.hypot(x - W * who, y - H / 2), r = 1.3 + loud * (small ? 6 : 9) * Math.exp(-d * d / (W * W * .05 + 9e3)) * (.55 + .45 * Math.sin(d * .045 - t * 7)); c.beginPath(); c.arc(x, y, Math.max(.8, r), 0, 7); c.fill(); } }
  // squares inside squares turn behind the box
  function squares(c, rot, go, t) { c.lineWidth = 1.6; for (let i = 0; i < 13; i++) { const s = (i + (t * .16) % 1) * Math.max(W, H) * .062 * (1 + go * 3); c.save(); c.translate(W / 2, H * .6); c.rotate((rot * .6 + i * 7) * Math.PI / 180); c.strokeStyle = `rgba(18,38,62,${.32 * (1 - i / 13) * (1 - go)})`; c.strokeRect(-s, -s, s * 2, s * 2); c.restore(); } }
  // big flat shapes fall past the stairs at their own speeds
  function bauhaus(c, k, t) { const col = ['#d93a1e', '#ffffff', '#0f463a', '#e0a92c', '#12263e']; for (let i = 0; i < 14; i++) { const v = .35 + (i % 4) * .22, y = ((i * .271 + 1 - k * v * .42) % 1.3 + 1.3) % 1.3 - .15, x = (i * .381) % 1; c.fillStyle = c.strokeStyle = col[i % 5]; c.lineWidth = small ? 5 : 8; c.globalAlpha = .9; poly(c, i % 4, x * W, y * H, (small ? 20 : 40) + (i % 3) * (small ? 12 : 26), i + k * (i % 2 ? .9 : -.7), i % 3 > 0); } c.globalAlpha = 1; }

  const A = [0, .12, .37, .57, .74, 1];               // where each room begins
  function set(p, t, dt, _, opt = {}) {
    let tone = '#16211d';
    // 1. the dive
    if (show(dive, p < A[1])) {
      const z = ease(span(p, A[1] * .3, A[1])), grow = Math.pow(dot.R / dot.r, z), rush = Math.min(1, z * 2.6); dot.now = z ? dot.r * grow : 0;
      txt.style.transform = `scale(${Math.min(grow, 14)})`; txt.style.opacity = clamp(1.25 - grow / 11); hint.style.opacity = 1 - span(p, 0, .02);
      wds.forEach(w => { if (!w.d) return; const f = 1 / (1 - Math.min(.9, rush * w.d * .82)); w.e.style.transform = rush ? `translate(${w.x * (f - 1)}px,${w.y * (f - 1)}px) scale(${f})` : ''; w.e.style.opacity = rush ? clamp(1.7 - rush * (1 + w.d)) : ''; });
      rings(pen(0), z, t);
    } else dot.now = dot.R;
    // 2. the hallway
    if (show(hall, !opt.solo && p > A[1] * .3 && p < A[2])) {
      hall.style.clipPath = p < A[1] ? `circle(${dot.now}px at ${dot.x}px ${dot.y}px)` : 'none'; hall.style.zIndex = 1;
      const u = span(p, A[1] * .82, A[2]), L = first + 6 * GAP + 300, cam = Math.pow(u, 1.12) * L - (1 - span(p, A[1] * .3, A[1])) * 900;
      run.style.transform = `rotateZ(${Math.sin(u * 9) * 1.6}deg) translateX(${Math.sin(u * 7) * W * .035}px)`;
      const put = (e, x, z, r) => { const d = cam + z; if (show(e, d < P * .93)) { e.style.transform = `translate3d(${x}px,0,${d}px) rotateY(${r}deg)`; e.style.opacity = Math.min(span(d, -3000, -2100), 1 - span(d, P * .7, P * .93)); } };
      jambs.forEach((j, i) => put(j, 0, -i * GAP - 100, 0));
      pics.forEach((x, i) => { const k = i % 2 ? 1 : -1, near = span(cam - first - i * GAP, -900, 60); put(x, k * W * (small ? .2 : .3), -first - i * GAP, -k * lerp(66, small ? 24 : 34, near)); });
      hq.forEach((x, i) => { const z0 = [-first - 1.5 * GAP, -first - 3.5 * GAP][i], d = cam + z0; if (show(x, d < P * .9)) { x.style.transform = `translateZ(${d}px)`; x.style.opacity = Math.min(span(d, -900, -350), 1 - span(d, 120, 520)); } });
      shapes(pen(1), cam, t);
      put(hallT, 0, 0, 0); hallT.style.opacity = 1 - span(cam, 60, 520);
      if (show(door, cam - L > -3000)) { door.style.transform = `translateZ(${Math.min(0, cam - L)}px)`; door.style.opacity = 1; }
      if (p > A[1] * .7) tone = '#fff'; if (u > .985) tone = '#e8f4ee';
    }
    // 3. the call: the dot becomes a voice
    if (show(call, p >= A[2] && p < A[3])) {
      const u = span(p, A[2], A[3]), n = u < .16 ? -1 : Math.min(3, Math.floor((u - .16) / .175)), v = span(u, .16 + n * .175, .16 + (n + 1) * .175);
      lines.forEach((l, i) => { const at = .16 + (i - 1) * .175, a = i ? span(u, at, at + .04) : 1, b = i === 4 ? span(u, .86, .9) : span(u, i ? at + .30 : .15, i ? at + .33 : .19); l.style.opacity = Math.min(a, 1 - b); l.style.transform = `translateY(${(1 - ease(a)) * 40 - b * 30}px)`; });
      callA.style.opacity = Math.min(span(u, .68, .72), 1 - span(u, .86, .9)); callA.style.pointerEvents = u > .7 && u < .88 ? '' : 'none';
      const open = ease(span(u, .88, 1)), mid = H * .5, who = n < 0 ? .5 : n % 2 ? .72 : .28, loud = n < 0 ? .18 : Math.sin(v * Math.PI) * .9 + .12;
      g.setTransform(dpr, 0, 0, dpr, 0, 0); g.clearRect(0, 0, W, H); field(g, who, loud * (1 - open), t);
      const y = x => { const f = x / W; return mid + Math.sin(f * 26 - t * 9) * Math.sin(f * 61 + t * 13) * H * .17 * loud * Math.exp(-Math.pow((f - who) * 3.4, 2)) * (1 - open) + Math.sin(f * 7 + t * 1.6) * 5 * (1 - open); };
      g.beginPath(); for (let x = 0; x <= W; x += 3) g[x ? 'lineTo' : 'moveTo'](x, y(x)); g.lineWidth = lerp(small ? 4 : 6, H * 1.1, open * open); g.strokeStyle = open > .02 ? '#bcd5f0' : '#e8f4ee'; g.lineJoin = 'round'; g.stroke();
      if (open < .3) { const x = W * clamp(u * 1.12); g.beginPath(); g.arc(x, y(x), small ? 11 : 17, 0, 7); g.fillStyle = '#ff5a3c'; g.fill(); }
      tone = '#e8f4ee'; if (open > .93) tone = '#12263e';
    }
    // 4. the box of products
    if (show(box, p >= A[3] && p < A[4])) {
      const u = span(p, A[3], A[4]), k = Math.min(2.999, span(u, .1, .82) * 3), i = Math.floor(k), rot = (i + ease(span(k - i, .4, 1))) * 90, go = ease(span(u, .85, 1)), inn = ease(span(u, 0, .12));
      cube.style.transform = `translateY(${(1 - inn) * H * .9 - go * H * .1}px) translateZ(${-S / 2 + go * 1100}px) rotateX(${(1 - go) * (-14 + Math.sin(k * 3.1) * 7)}deg) rotateY(${-rot - (1 - inn) * 160}deg) scale(${1 + go * 1.6})`;
      faces.forEach((f, n) => { f.style.transform = `rotateY(${n * 90}deg) translateZ(${S / 2}px)`; f.style.pointerEvents = Math.round(rot / 90) === n ? '' : 'none'; if (n === 3) [...f.children].forEach(c => { c.style.opacity = 1 - span(go, 0, .3); }); });
      squares(pen(2), rot, go, t);
      boxT.nextElementSibling.style.opacity = Math.min(inn, 1 - go * 2); boxT.style.opacity = Math.min(inn, 1 - go * 2); box.style.background = go > .75 ? '#f4c64e' : '#bcd5f0'; tone = '#12263e';
    }
    // 5 and 6. the stairs, and home
    if (show(stairs, p >= A[4])) {
      const u = span(p, A[4], .985), L = [[W * .1 + SX * .42, H * .48], [W * .1 + SX * 1.42, H * .48 + SY], [W * .1 + SX * 2.42, H * .48 + SY * 2], [end.x, end.y]];
      const k = u * 4, i = Math.min(3, Math.floor(k)), f = k - i, from = i ? L[i - 1] : [L[0][0] - SX * .5, -H * .3], to = L[i], air = span(f, i ? .46 : 0, 1);
      const x = lerp(from[0], to[0], air), y = i ? lerp(from[1], to[1], air * air) - Math.sin(air * Math.PI) * H * .26 : lerp(from[1], to[1], air * air);
      const hit = i && f < .34 ? Math.sin(Math.min(1, f / .2) * Math.PI) * .38 : 0, base = small ? 58 : 84, d = i === 3 ? lerp(base, end.d, ease(span(air, .3, 1))) : base;
      bauhaus(pen(3), k, t);
      const cam = i ? i - 1 + ease(span(f, .46, 1)) : 0, cx = cam < 2 ? cam * SX : lerp(2 * SX, 3 * SX, cam - 2), cy = cam < 2 ? cam * SY : lerp(2 * SY, H * .48 + 3 * SY + H * .06, cam - 2);
      flight.style.transform = `translate(${-cx}px,${-cy}px)`;
      ball.style.setProperty('--d', d + 'px'); ball.style.transform = `translate(${x}px,${y}px) scale(${1 + hit * .6},${1 - hit})`;
      treads.forEach((s, n) => { if (n < 3) s.firstElementChild.style.opacity = span(k, n + .72, n + .98); });
      tone = cam > 2.6 ? '#16211d' : '#2a1d06';
    }
    return { bar: tone };
  }
  return { set, resize, dot: () => dot };
}
