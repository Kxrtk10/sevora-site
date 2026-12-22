/* SEVORA in other styles.
   One set of facts, several completely different ways of showing them.
   This file owns: the facts, the top bar, the style picker, loading one style at a time, the single animation loop, the enquiry form.
   Each style exports: fonts, needs3D, len (how long the scroll is), scene(el, ctx) and tail(ctx) (what follows the film).
   A scene is a film with a dial: set(p, t, dt) draws the moment p, from 0 to 1. Because of that, remix.js can cut between scenes of all of them. */

/* set only in the private preview copy: links then point at the live site and nothing is sent */
export const BASE = window.SEV_PREVIEW || '';
export function visit(url) { if (!BASE) { location.href = url; return; } const a = document.createElement('a'); a.href = url; a.target = '_blank'; a.rel = 'noopener'; document.body.append(a); a.click(); a.remove(); }

export const WORK = [
  { s: 'arete',   n: 'ARETÉ',           kind: 'Fitness club',    a: 'gym',        p: 'A gym that builds itself before your eyes, then sells the membership.' },
  { s: 'tessera', n: 'Tessera Heights', kind: 'Real estate',     a: 'tower',      p: 'A tower that rises floor by floor, then lets you walk inside a flat.' },
  { s: 'atelier', n: 'Atelier Kova',    kind: 'Interior design', a: 'home',       p: 'A home that turns from pencil sketch into a finished room.' },
  { s: 'kaapi',   n: 'Kaapi Theory',    kind: 'Café',            a: 'café',       p: 'Filter coffee ground, poured and served, one scroll at a time.' },
  { s: 'aligna',  n: 'Aligna Dental',   kind: 'Dental clinic',   a: 'clinic',     p: 'Clear aligners, explained beautifully and booked in a tap.' },
  { s: 'halcyon', n: 'Halcyon H1',      kind: 'Consumer tech',   a: 'headphones', p: 'Headphones that take themselves apart as you scroll.' }
].map((w, i) => ({ ...w, y: ['People feel the place before they visit, so booking a free trial is the easy next step.', 'Buyers can stand in the living room before the building exists.', 'Clients see what their own home could become, and what it would cost.', 'You can almost smell it. Then the menu and the table booking are one tap away.', 'A scary treatment, made simple enough to say yes to.', 'Every part gets its moment, so the price makes sense.'][i], href: `${BASE}work/${w.s}/index.html`, img: `media/${w.s}.webp`, vid: `media/${w.s}.mp4` }));

/* our AI teams. Each picture is a small 3D world from agents.html */
export const TEAMS = [
  { s: 'phone',  n: 'The voice team',     h: 'demos/home-services.html', kind: 'Voice agents',   p: 'Four AI voices who answer every call and pass it to the right one.', y: 'Emergencies kept safe, jobs booked, scammers refused. Even at 2 AM.' },
  { s: 'house',  n: 'Business Autopilot', h: 'demos/autopilot.html',     kind: 'Agent team',     p: 'Eight AI workers who run a whole business day together.', y: 'Orders, stock, staff and bills handled. The owner taps three times.' },
  { s: 'growth', n: 'Growth Desk',        h: 'demos/growth.html',        kind: 'Agent team',     p: 'Five AI agents who find the people who need you and write to them.', y: 'One writes, one tears it apart. Nothing is sent until you say yes.' },
  { s: 'scales', n: 'Decision Desk',      h: 'demos/decision.html',      kind: 'Agent team',     p: 'AI agents who weigh your next big decision before you make it.', y: 'The likely gain, the worst case, and one clear card to say yes or no to.' },
  { s: 'pitch',  n: 'Pitch Practice',     h: 'demos/pitch.html',         kind: 'Our product',    p: 'An AI buyer who listens, doubts you and pushes back.', y: 'Practise out loud, then see the exact moment you won or lost them.' }
].map(t => ({ ...t, go: 'Try it', href: BASE + t.h, img: `media/teams/${t.s}.webp`, vid: `media/teams/${t.s}.mp4` }));
export const INSIDE = window.SEV_INSIDE || 'agents.html';
/* the six things to try first, in this order, in every style */
export const TRY = [
  ['demos/home-services.html', 'phone', 'The voice team', 'Four AI voices answer every call and pass it to the right one.'],
  ['demos/autopilot.html', 'house', 'Business Autopilot', 'Eight AI workers run your day. You tap yes or no.'],
  ['demos/decision.html', 'scales', 'Decision Desk', 'See the likely gain and the worst case before you choose.'],
  ['demos/growth.html', 'growth', 'Growth Desk', 'Finds who needs you and writes a message worth answering.'],
  ['demos/pitch.html', 'pitch', 'Pitch Practice', 'Practise on an AI buyer, so you don’t lose the real one.'],
  ['demos/voice.html', 'voice', 'Voice receptionist', 'Picks up at 2 AM and books the visit while you sleep.']
];
const TRYH = { quiet: 'Six things you can try now.', press: 'Six workers seek employment', loud: 'Go on, press one!', noir: 'Six lights are already on', kyoto: 'Six doors, all open', tide: 'Six places to land' };
const tries = k => `<section class="try" id="try" aria-label="AI you can try now"><h2>${TRYH[k] || TRYH.quiet}</h2><div class="tl">${TRY.map(([h, i, n, b], q) => `<a class="ti${q ? '' : ' lead'}" href="${BASE + h}"${BASE ? ' target="_blank" rel="noopener"' : ''}><img src="media/teams/${i}.webp" alt="" width="960" height="600" loading="lazy"><b>${n}</b><span>${b}</span><i>Try it</i></a>`).join('')}</div></section>`;
const by = (l, k) => l.find(x => x.s === k);
/* what every style puts on show: four AI teams and two websites, so nobody thinks we only make websites */
export const SHOW = [by(TEAMS, 'phone'), by(WORK, 'tessera'), by(TEAMS, 'house'), by(TEAMS, 'growth'), by(WORK, 'kaapi'), by(TEAMS, 'pitch')];

/* the words that matter most, said in every style */
export const MOTTO = 'Your constant in an evolving world';
export const WHAT = 'AI teams, voice agents and websites for any business.';
export const WHY = 'Too many good businesses are told to be afraid of AI. We started SEVORA to turn that fear into help.';
export const SAY = ['Every big name was once a small name that kept going.', 'Technology should serve people. Never the other way round.', 'Good work should never go unseen.', 'The world won’t slow down. You don’t have to run alone.', 'Small is how every great thing starts.'];
export const HELPERS = [
  ['demos/home-services.html', 'The voice team', 'Four voices. One answers, three specialise.', 'Talk to them'],
  ['demos/voice.html', 'Night receptionist', 'Answers calls at 2 AM and books the visit.', 'Hear a call'],
  ['demos/cafe.html', 'Café concierge', 'Takes orders and table bookings by chat.', 'Order something'],
  ['demos/dental.html', 'Clinic front desk', 'Fills the diary and reminds people to come.', 'Book a visit'],
  ['demos/autopilot.html', 'Eight helpers, one café', 'They run a whole day. The owner taps yes or no.', 'Watch the day'],
  ['demos/decision.html', 'The Decision Desk', 'Weighs the gain and the worst case before you choose.', 'Make a decision']
].map(h => [BASE + h[0], ...h.slice(1)]);
export const PRODUCTS = [['Pitch Practice', 'Rehearse a sales pitch with an AI buyer. Ready to try.', BASE + 'demos/pitch.html'], ['ClinicFlow', 'Keeps a clinic’s day moving. On the way.', BASE + 'products.html'], ['Astra', 'Tutoring that adapts to each student. On the way.', BASE + 'products.html'], ['FuelFlow', 'Food, mood and sleep, one habit at a time. On the way.', BASE + 'products.html']];
export const STEPS = ['You tell us the problem in your own words.', 'We build the smallest thing that fixes it.', 'We stay and make it better.'];

export const STYLES = {
  signature: { n: 'Signature', d: 'Dark, gold and cinematic. The main site.', b: '#0f0d0b', i: '#f3e6cf', art: '<path d="M50 14 78 30v32L50 78 22 62V30Z" fill="none" stroke="#d9a85f" stroke-width="2"/><path d="M50 24v46" stroke="#d9a85f" stroke-width="3"/>' },
  remix:     { n: 'Remix',     d: 'Every world, in one unbroken trip.', b: '#20443f', i: '#ffffff', art: '<circle cx="30" cy="36" r="15" fill="#f1f3f2"/><path d="M46 22h30v36H46z" fill="#f6dccb"/><path d="M22 50h34v18H22z" fill="#ff3f8e"/><path d="M62 48l12 7v14l-12 7-12-7V55z" fill="#a8d8f2"/>' },
  quiet:     { n: 'Quiet',     d: 'For people who like it simple. The journey of one dot.', b: '#f1f3f2', i: '#16211d', art: '<path d="M14 26h50M14 38h62M14 50h34" stroke="#16211d" stroke-width="3"/><circle cx="54" cy="50" r="4" fill="#d93a1e"/>' },
  press:     { n: 'Press',     d: 'For people who trust paper. It folds, pops up and flies.', b: '#f3d6c3', i: '#1c1719', art: '<path d="M24 14h52v64H24z" fill="#fbe6d8" stroke="#1c1719" stroke-width="1.5"/><path d="M30 24h40M30 60h18M30 66h18M52 60h18M52 66h18M30 72h18" stroke="#1c1719" stroke-width="2"/><path d="M30 31h40v22H30z" fill="#1c1719"/>' },
  loud:      { n: 'Loud',      d: 'For people who hate boring. A supercar, no brakes.', b: '#ff3f8e', i: '#1a1160', art: '<path d="M16 28h44v32H16z" fill="#ffc21a" stroke="#1a1160" stroke-width="3"/><path d="M60 38h16l8 10v12H60z" fill="#19c37d" stroke="#1a1160" stroke-width="3"/><circle cx="30" cy="63" r="7" fill="#fff" stroke="#1a1160" stroke-width="3"/><circle cx="70" cy="63" r="7" fill="#fff" stroke="#1a1160" stroke-width="3"/>' },
  noir:      { n: 'Noir',      d: 'For people who love black and white. From midnight to a butterfly.', b: '#ffffff', i: '#0a0a0a', art: '<path d="M0 0h50v90H0z" fill="#0a0a0a"/><path d="M50 22c-26 0-30 34-12 44v8h12z" fill="#fff"/><path d="M50 22c26 0 30 34 12 44v8H50z" fill="#0a0a0a"/>' },
  kyoto:     { n: 'Japan',     d: 'For people who love craft and city lights. Old temples to neon streets.', b: '#1f3157', i: '#ffffff', art: '<circle cx="50" cy="40" r="20" fill="#e2401f"/><path d="M14 34h72l-3 8H17zM22 48h56v6H22zM30 42h7v40h-7zM63 42h7v40h-7z" fill="#ffffff"/>' },
  tide:      { n: 'Tide',      d: 'For people who want tomorrow. A sea that becomes a tunnel, a city, a planet.', b: '#a8d8f2', i: '#0c2b45', art: '<g fill="#1c7fa8">' + [[20,62,16],[33,56,26],[46,60,18],[59,50,36],[72,57,24]].map(([x,y,h]) => `<path d="M${x-7} ${y}l7-4 7 4v${h}h-14z"/><path d="M${x-7} ${y}l7-4 7 4-7 4z" fill="#e9fbff"/>`).join('') + '</g>' }
};
const ORDER = Object.keys(STYLES);
const WA = 'https://wa.me/919849013025?text=';

const $ = id => document.getElementById(id);
const html = document.documentElement;
const reduce = matchMedia('(prefers-reduced-motion: reduce)');
const store = { get() { try { return localStorage.getItem('sev-style'); } catch (e) { return null; } }, set(v) { try { localStorage.setItem('sev-style', v); } catch (e) {} } };

export const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
export const lerp = (a, b, t) => a + (b - a) * t;
export const ease = t => { t = clamp(t); return t * t * (3 - 2 * t); };
export const span = (p, a, b) => clamp((p - a) / (b - a));       // where p sits between a and b, 0..1
export const progress = el => { const r = el.getBoundingClientRect(); return clamp(-r.top / Math.max(1, r.height - innerHeight)); };

/* the same enquiry form in every style; the style they were in travels with the message */
export function enquiry(key, btn = 'Send it') {
  return `<form class="enq" novalidate>
    <p class="hp"><label>Leave empty<input name="bot" tabindex="-1"></label></p>
    <div class="two"><label>Your name<input name="name" autocomplete="name" required></label>
    <label>Email<input name="email" type="email" autocomplete="email" required></label></div>
    <label>What should we build?<textarea name="message" rows="3"></textarea></label>
    <button type="submit">${btn}</button>
    <p class="out" role="status"></p></form>`;
}
document.addEventListener('submit', async e => {
  const f = e.target; if (!f.matches('.enq')) return;
  e.preventDefault();
  if (window.SEV_PREVIEW) { f.querySelector('.out').textContent = 'This is a preview, so nothing was sent.'; return; }
  const out = f.querySelector('.out'), d = new FormData(f), name = STYLES[cur].n;
  if (!d.get('name').trim()) { out.textContent = 'Please add your name.'; f.elements.name.focus(); return; }
  if (!/^\S+@\S+\.\S+$/.test(d.get('email'))) { out.textContent = 'Please check the email address.'; f.elements.email.focus(); return; }
  const btn = f.querySelector('button'); btn.disabled = true; out.textContent = 'Sending…';
  const body = new URLSearchParams({ 'form-name': 'enquiry', bot: d.get('bot'), name: d.get('name'), email: d.get('email'), need: 'Not sure yet, advise me', message: `[Sent from the ${name} style] ${d.get('message')}` });
  try {
    const r = await fetch('/', { method: 'POST', headers: { 'Content-Type': 'application/x-www-form-urlencoded' }, body });
    if (!r.ok) throw 0;
    f.innerHTML = '<p class="out" role="status">Thank you. We’ll reply within one working day.</p>';
  } catch (err) {
    btn.disabled = false;
    out.innerHTML = `That didn’t send. <a href="${WA + encodeURIComponent('Hi SEVORA, I liked the ' + name + ' style and would like to talk.')}" target="_blank" rel="noopener">Message us on WhatsApp</a> instead.`;
  }
});

/* three.js is only fetched by the styles that need it */
let three;
export const loadThree = () => three ||= import('https://cdn.jsdelivr.net/npm/three@0.160.0/build/three.module.js').catch(e => { three = null; throw e; });
export function canGL() { try { const c = document.createElement('canvas'); return !!(c.getContext('webgl2') || c.getContext('webgl')); } catch (e) { return false; } }

/* ---------- loading and swapping styles ---------- */
let cur = null, live = null, busy = false;
const mods = {}, sheets = {};

function sheet(href) {
  return sheets[href] ||= new Promise((ok, no) => { const fail = e => { delete sheets[href]; no(e); };
    const l = document.createElement('link'); l.rel = 'stylesheet'; l.href = href; l.media = 'not all';
    l.onload = () => ok(l); l.onerror = fail; document.head.append(l);
  });
}
async function ready(key) {
  const m = mods[key] ||= await import(`./${key}.js`);
  const css = await Promise.all([key, ...(m.uses || [])].map(k => sheet(new URL(`./${k}.css`, import.meta.url).href)));
  let extra = null, calm = reduce.matches;
  if (m.needs3D && !calm) { try { if (!canGL()) throw 0; extra = await loadThree(); } catch (e) { calm = true; } }
  return { m, css, THREE: extra, calm };
}
/* what everyone gets when motion is off or 3D is missing: the same facts, standing still */
function plain(key) {
  return `<section class="plain"><h1 class="pl-name">SEVORA</h1><p class="pl-why">${WHAT} ${MOTTO}. ${WHY}</p>
    <h2>Websites to walk through</h2><div class="pl-grid">${WORK.map(w => `<a href="${w.href}"><img src="${w.img}" alt=""><b>${w.n}</b><span>${w.p}</span></a>`).join('')}</div>
    <h2>AI helpers you can try</h2><ul>${HELPERS.map(h => `<li><a href="${h[0]}">${h[1]}</a>. ${h[2]}</li>`).join('')}</ul>
    <h2>Our own products</h2><ul>${PRODUCTS.map(h => `<li><b>${h[0]}</b>. ${h[1]}</li>`).join('')}</ul>
    <h2>How it works</h2><ol>${STEPS.map(h => `<li>${h}</li>`).join('')}</ol><h2>What we believe</h2>${SAY.map(h => `<p>${h}</p>`).join('')}</section>`;
}
function paint(key, kit) {
  if (live) { live.destroy(); live = null; }
  for (const h in sheets) sheets[h].then(l => { if (!kit.css.includes(l)) l.media = 'not all'; });
  kit.css.forEach(l => { l.media = 'all'; });   // switched by media, so the new look applies at once and can be measured
  cur = key;
  html.dataset.style = key; html.classList.toggle('calm', kit.calm);
  if (!kit.calm && typeof kit.m.scene !== 'function') throw new Error('old file for ' + key);
  const root = $('world'), bar = document.querySelector('.bar'); root.replaceChildren(); bar.removeAttribute('style');
  dress(key);
  $('panel').hidden = true; $('pick').setAttribute('aria-expanded', 'false'); html.style.overflow = '';
  scrollTo(0, 0);
  const ctx = { THREE: kit.THREE, small: innerWidth < 760, key }, m = kit.m;
  const tail = document.createElement('div'); tail.className = 'tail'; tail.dataset.w = m.tailOf || key; tail.innerHTML = tries(m.tailOf || key) + `<a class="inside" href="${INSIDE}"${BASE ? ' target="_blank" rel="noopener"' : ''}><img src="media/teams/house.webp" alt="" width="960" height="600" loading="lazy"><span><b>Go inside our AI teams</b><em>Five small 3D worlds that show how they work, one real job at a time.</em><u>Step in</u></span></a>` + (m.tail || (() => ''))(ctx);
  let sec = null, scene = null, s = 0, tone = '';
  if (kit.calm) { root.innerHTML = plain(key); if (!tail.querySelector('form')) tail.innerHTML += `<section class="plain" id="talk"><h2>Tell us what you need</h2>${enquiry(key)}</section>`; }
  else {
    root.innerHTML = `<h1 class="sr">SEVORA, a product studio in Hyderabad</h1><section class="film" style="height:${ctx.small ? m.len[1] : m.len[0]}vh"><div class="stage"><div class="scene" data-w="${key}"></div></div></section>`;
    sec = root.querySelector('.film'); scene = m.scene(root.querySelector('.scene'), ctx);
  }
  root.append(tail); const extra = m.wire && m.wire(root, ctx);
  const say = o => { const k = JSON.stringify(o); if (k === tone) return; tone = k; for (const n in o) bar.style.setProperty('--' + n, o[n]); };
  live = {
    talk() { const f = tail.querySelector('#talk') || root.querySelector('#talk'); if (sec && sec.contains(f)) glide(sec.offsetHeight - innerHeight); else glide(f.getBoundingClientRect().top + scrollY - 40); },
    resize() { if (scene) { scene.resize(innerWidth, root.querySelector('.stage').clientHeight); } },
    frame(t, dt) {
      if (!scene) return;
      const goal = progress(sec), gone = sec.getBoundingClientRect().bottom < innerHeight * .1;
      s += (goal - s) * (1 - Math.exp(-dt * 6)); if (Math.abs(goal - s) < .00002) s = goal;
      if (!gone || Math.abs(goal - s) > .001) say(scene.set(s, t, dt, goal - s) || {});
      if (gone && m.tailTone) say(m.tailTone);
    },
    destroy() { scene && scene.destroy && scene.destroy(); extra && extra(); }
  };
  document.querySelector('meta[name=theme-color]').content = STYLES[key].b;
  $('cur').textContent = STYLES[key].n; $('say').textContent = STYLES[key].n + ' style';
  live.resize(); const me = live; [350, 1400].forEach(d => setTimeout(() => { if (live === me) live.resize(); }, d));   // measure again once fonts have settled
}
/* the bar and picker wear the look of whichever world is on screen */
export function dress(key) { [html, document.querySelector('.bar'), $('panel')].forEach(e => { if (e.dataset.w !== key) e.dataset.w = key; }); }
/* lines of text that come and go with the scroll */
export function captions(el, list) {
  const all = list.map(o => { const d = document.createElement('div'); d.className = 'ct ' + o.c; d.innerHTML = o.h; el.append(d); return { d, ...o }; });
  return (p, pad = .012) => all.forEach(x => { const i = x.a < 0 ? 1 : ease(span(p, x.a - pad, x.a + pad)), o = ease(span(p, x.b - pad, x.b + pad)), v = i * (1 - o); x.d.style.visibility = v > .01 ? 'visible' : 'hidden'; x.d.style.opacity = v; x.d.style.transform = `translateY(${(1 - i) * 26 - o * 26}px)`; });
}
export const show = (el, on) => { const v = on ? '' : 'none'; if (el.style.display !== v) el.style.display = v; return on; };
async function go(key, first) {
  if (key === 'signature') { store.set(key); visit(BASE + 'index.html'); return; }
  if (busy || key === cur) { $('panel').hidden = true; $('pick').setAttribute('aria-expanded', 'false'); html.style.overflow = ''; return; }
  busy = true; document.querySelector('.sw').classList.add('busy');
  try {
    const kit = await ready(key);
    await Promise.all((kit.m.fonts || []).map(f => document.fonts.load(f))).catch(() => {});
    if (first || !document.startViewTransition) paint(key, kit);
    else await document.startViewTransition(() => paint(key, kit)).updateCallbackDone;
    store.set(key); if (!BASE) history.replaceState(null, '', '?style=' + key);
  } catch (e) {
    console.error(e);
    // never leave an empty screen: show the same facts, standing still
    try { const m = mods[key] || {}, css = await sheet(new URL(`./${key}.css`, import.meta.url).href).catch(() => null); paint(key, { m: { ...m, tail: typeof m.tail === 'function' && m.scene ? m.tail : null, scene: null }, css: css ? [css] : [], THREE: null, calm: true }); first = false; } catch (e2) { console.error(e2); }
    $('say').textContent = 'That style could not load.';
    if (first) location.replace('index.html');
  }
  busy = false; document.querySelector('.sw').classList.remove('busy');
}
const step = d => go(ORDER[(ORDER.indexOf(cur) + d + ORDER.length) % ORDER.length]);

/* ---------- the one animation loop ---------- */
let last = 0;
function loop(t) {
  const dt = Math.min(.05, (t - last) / 1000); last = t;
  if (live && live.frame && $('panel').hidden) live.frame(t / 1000, dt);
  requestAnimationFrame(loop);
}
requestAnimationFrame(loop);
let rw = innerWidth, rh = innerHeight;
addEventListener('resize', () => {
  // phones change height when the address bar hides: only rebuild when it really matters
  if (innerWidth === rw && Math.abs(innerHeight - rh) < 130) return;
  rw = innerWidth; rh = innerHeight; live && live.resize && live.resize();
});

/* films only play while they are on screen */
export function films(root) {
  const io = new IntersectionObserver(es => es.forEach(e => {
    const v = e.target;
    if (e.isIntersecting) { if (!v.src) v.src = v.dataset.src; v.play().catch(() => {}); } else v.pause();
  }), { threshold: .15 });
  root.querySelectorAll('video[data-src]').forEach(v => { if (!reduce.matches) io.observe(v); });
  return () => io.disconnect();
}

/* a small button that is always there, so the demos are one tap away at any point of the film */
const tb = document.createElement('a'); tb.id = 'trybtn'; tb.href = '#try'; tb.innerHTML = 'Try <span>our </span>AI'; tb.setAttribute('aria-label', 'Try our AI: six demos'); document.body.append(tb);
tb.onclick = e => { e.preventDefault(); const f = document.getElementById('try'); if (f) glide(f.getBoundingClientRect().top + scrollY - 30); };
addEventListener('scroll', () => { const f = document.getElementById('try'); tb.classList.toggle('gone', !!f && f.getBoundingClientRect().top < innerHeight * .7); }, { passive: true });

/* ---------- top bar ---------- */
$('prev').onclick = () => step(-1);
$('next').onclick = () => step(1);
$('pick').onclick = () => {
  const p = $('panel'), open = p.hidden;
  if (open) p.innerHTML = '<h2>Same studio. Pick the one that feels like you.</h2><div class="tiles">' + ORDER.map(k => {
    const s = STYLES[k];
    return `<button type="button" class="tile" data-k="${k}" aria-current="${k === cur}" style="--tb:${s.b};--ti:${s.i};box-shadow:0 0 0 1px rgba(0,0,0,.14)"><svg viewBox="0 0 100 100" preserveAspectRatio="xMidYMid meet" aria-hidden="true">${s.art}</svg><b>${s.n}</b><span>${s.d}</span></button>`;
  }).join('') + '</div>';
  p.hidden = !open; $('pick').setAttribute('aria-expanded', open); html.style.overflow = open ? 'hidden' : '';
};
$('panel').addEventListener('click', e => { const b = e.target.closest('[data-k]'); if (b) go(b.dataset.k); });
addEventListener('keydown', e => { if (e.key === 'Escape' && !$('panel').hidden) { $('pick').click(); $('pick').focus(); } });
$('talkbtn').onclick = e => { e.preventDefault(); if (live && live.talk) live.talk(); };
export const glide = y => scrollTo({ top: y, behavior: reduce.matches ? 'auto' : 'smooth' });

const want = new URLSearchParams(location.search).get('style') || store.get();
go(want && STYLES[want] && want !== 'signature' ? want : 'remix', true);
