/* SEVORA in other styles.
   One set of facts, several completely different ways of showing them.
   This file owns: the facts, the top bar, the style picker, loading one style at a time, the single animation loop, the enquiry form.
   Each style exports: fonts, needs3D, len (how long the scroll is), scene(el, ctx) and tail(ctx) (what follows the film).
   A scene is a film with a dial: set(p, t, dt) draws the moment p, from 0 to 1. Because of that, remix.js can cut between scenes of all of them. */

import { WORDS } from './words.js';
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
  { s: 'phone',  n: 'The voice team',     h: 'demos/home-services.html', p: 'Four AI voices that pick up the phone for your business.', y: 'One says hello and finds out what’s wrong. Then the right helper takes over.' },
  { s: 'house',  n: 'Business Autopilot', h: 'demos/autopilot.html',     p: 'Eight AI helpers that run a shop’s whole day.', y: 'They watch the stock, take the orders and file the bills. You just say yes or no.' },
  { s: 'growth', n: 'Growth Desk',        h: 'demos/growth.html',        p: 'Helpers that find people who need you, and write to them.', y: 'You read every message first. Nothing goes out until you say yes.' },
  { s: 'scales', n: 'Decision Desk',      h: 'demos/decision.html',      p: 'Helpers that think a big choice through with you.', y: 'See what you could win and what could go wrong. Then you decide.' },
  { s: 'pitch',  n: 'Pitch Practice',     h: 'demos/pitch.html',         p: 'An AI customer you can practise selling to.', y: 'Talk to it out loud. Then see where you won it over, and where you lost it.' }
].map(t => ({ ...t, go: 'Try it', href: BASE + t.h, img: `media/teams/${t.s}.webp`, vid: `media/teams/${t.s}.mp4` }));
/* the products we build for ourselves, with their honest status */
export const OWN = [
  { s: 'clinicflow', n: 'ClinicFlow', st: 'Being built', p: 'Keeps a clinic’s whole day moving.', y: 'Who is next, who is late, who needs a call back. All on one calm screen.' },
  { s: 'astra',      n: 'Astra',      st: 'Early version', p: 'A tutor that adapts to one student.', y: 'It finds the exact part you’re stuck on, and teaches that first.' },
  { s: 'fuelflow',   n: 'FuelFlow',   st: 'Early version', p: 'Food, mood and sleep, one habit at a time.', y: 'It notices what helps you feel better, and suggests one small change. No guilt.' }
].map(t => ({ ...t, go: 'Take a look', href: `${BASE}products.html#${t.s}`, img: `media/products/${t.s}.webp` }));
export const INSIDE = window.SEV_INSIDE || 'agents.html';
/* the six things to try first, in this order, in every style: page, picture, name */
export const TRY = [['demos/home-services.html', 'phone', 'The voice team'], ['demos/autopilot.html', 'house', 'Business Autopilot'], ['demos/decision.html', 'scales', 'Decision Desk'], ['demos/growth.html', 'growth', 'Growth Desk'], ['demos/pitch.html', 'pitch', 'Pitch Practice'], ['demos/voice.html', 'voice', 'Voice receptionist']];
/* six things for each style's film: AI teams, websites and products together, and a different mix every time */
export const showing = k => WORDS[k].show.map(s => [...TEAMS, ...WORK, ...OWN].find(x => x.s === s));
/* after every film: what automation is, then everything we make, in that style's own voice and look */
const card = (href, img, n, p, go, cls = '', st = '') => `<a class="ti ${cls}" href="${href}"${BASE ? ' target="_blank" rel="noopener"' : ''}><img src="${img}" alt="" width="960" height="600" loading="lazy"><b>${n}</b><span>${p}${st ? ` <small>${st}</small>` : ''}</span><i>${go}</i></a>`;
const gallery = k => { const T = WORDS[k]; return `<section class="hub" id="all"><h2>${T.auto[0]}</h2><p>${T.auto[1]}</p><nav aria-label="What we make"><a href="#try">AI helpers</a><a href="#sites">Websites</a><a href="#ours">Our products</a></nav></section>
  <section class="try" id="try"><h2>${T.ai[0]}</h2><div class="tl">${TRY.map(([h, i, n], q) => card(BASE + h, `media/teams/${i}.webp`, n, T.ai[q + 1], 'Try it', q ? '' : 'lead')).join('')}</div></section>
  <section class="try pics" id="sites"><div class="pin"><h2>${T.web}</h2><div class="tl">${WORK.map(w => card(w.href, w.img, w.n, w.p, 'Walk in')).join('')}</div></div></section>
  <section class="try pics" id="ours"><div class="pin"><h2>${T.mine}</h2><div class="tl">${OWN.map((w, i) => card(w.href, w.img, w.n, T.own[i], 'Take a look', '', w.st)).join('')}</div></div></section>
  <section class="say1"><p>${T.q}</p></section>`; };

/* phones: the row holds still and its cards slide past as you scroll down, so nobody has to find them by swiping. A sideways swipe works too. */
export function slide(tail) {
  if (innerWidth > 760 || matchMedia('(prefers-reduced-motion:reduce)').matches) return () => {};
  const rows = [...tail.querySelectorAll('.pics')].map(sec => ({ sec, pin: sec.firstElementChild, tl: sec.querySelector('.tl'), d: 0, x: -1 }));
  // how far to slide is measured from the last card itself. Safari reports a much wider row than the cards really fill, which used to slide them all out of sight.
  function size() { rows.forEach(o => { o.sec.style.height = ''; o.tl.style.transform = ''; o.x = -1; o.sec.classList.add('slides'); const h = o.pin.offsetHeight, c = o.tl.children; o.d = Math.round(c[c.length - 1].getBoundingClientRect().right + Math.max(0, c[0].getBoundingClientRect().left) - innerWidth); if (h > innerHeight - 64 || o.d < 20) { o.sec.classList.remove('slides'); o.d = 0; return; } o.top = Math.max(64, (innerHeight - h) / 2); o.pin.style.top = o.top + 'px'; o.sec.style.height = o.sec.offsetHeight + o.d + 'px'; o.run = o.sec.offsetHeight - h - parseFloat(getComputedStyle(o.sec).paddingTop) - parseFloat(getComputedStyle(o.sec).paddingBottom); }); move(); }
  let W = innerWidth, H = innerHeight; const turned = () => { if (innerWidth === W && Math.abs(innerHeight - H) < 140) return; W = innerWidth; H = innerHeight; size(); }; // the address bar hiding is not a new screen size
  function move() { rows.forEach(o => { if (!o.d) return; const x = Math.round(Math.min(1, Math.max(0, (o.top - o.sec.getBoundingClientRect().top - parseFloat(getComputedStyle(o.sec).paddingTop)) / o.run)) * o.d); if (x !== o.x) { o.x = x; o.tl.style.transform = `translate3d(${-x}px,0,0)`; } }); }
  let raf = 0; const on = () => { raf = raf || requestAnimationFrame(() => { raf = 0; move(); }); };
  addEventListener('scroll', on, { passive: true }); addEventListener('resize', turned); rows.forEach(o => {
    let a = null; o.tl.addEventListener('touchstart', e => { a = [e.touches[0].clientX, e.touches[0].clientY, scrollY]; }, { passive: true });
    o.tl.addEventListener('touchmove', e => { if (!a || !o.d) return; const dx = e.touches[0].clientX - a[0], dy = e.touches[0].clientY - a[1]; if (Math.abs(dx) > Math.abs(dy)) scrollTo({ top: a[2] - dx * o.run / o.d, behavior: 'instant' }); }, { passive: true });
    o.tl.addEventListener('focusin', e => { if (o.d && e.target.matches(':focus-visible')) scrollTo({ top: scrollY + (Math.min(o.d, e.target.offsetLeft - 20) - o.x) * o.run / o.d, behavior: 'instant' }); });
  });
  size(); const t = setTimeout(size, 900); document.fonts && document.fonts.ready.then(size);
  return () => { removeEventListener('scroll', on); removeEventListener('resize', turned); clearTimeout(t); };
}
/* the words that matter most, said in every style */
export const MOTTO = 'Your constant in an evolving world';
export const WHAT = 'AI helpers, websites and products for any business.';
export const WHY = 'Too many people are told to be afraid of AI. We started SEVORA to turn that fear into help.';
export const SAY = ['Every big name was once a small name that kept going.', 'Technology should serve people. Never the other way round.', 'Good work should never go unseen.', 'The world won’t slow down. You don’t have to run alone.', 'Small is how every great thing starts.'];
export const HELPERS = [
  ['demos/home-services.html', 'The voice team', 'One says hello. Three know what to do next.', 'Talk to them'],
  ['demos/voice.html', 'Night receptionist', 'Answers calls at 2 AM and books the visit.', 'Talk to it'],
  ['demos/cafe.html', 'Café concierge', 'Takes orders and table bookings by chat.', 'Order something'],
  ['demos/dental.html', 'Clinic front desk', 'Fills the diary and reminds people to come.', 'Book a visit'],
  ['demos/autopilot.html', 'Eight helpers, one café', 'They run a whole day. The owner taps yes or no.', 'Watch the day'],
  ['demos/decision.html', 'The Decision Desk', 'Shows what you could win and lose, before you choose.', 'Make a decision']
].map(h => [BASE + h[0], ...h.slice(1)]);
export const PRODUCTS = [['Pitch Practice', 'Practise selling to an AI customer. Ready to try.', BASE + 'demos/pitch.html'], ...OWN.map(x => [x.n, x.p + ' ' + x.st + '.', x.href])];
export const STEPS = ['You tell us the problem in your own words.', 'We build the smallest thing that fixes it.', 'We stay and make it better.'];

export const STYLES = {
  signature: { n: 'Original',  d: 'The golden one. Where it all began.', b: '#0f0d0b', i: '#f3e6cf', art: '<path d="M50 14 78 30v32L50 78 22 62V30Z" fill="none" stroke="#d9a85f" stroke-width="2"/><path d="M50 24v46" stroke="#d9a85f" stroke-width="3"/>' },
  remix:     { n: 'Remix',     d: 'All of them at once. Can’t sit still.', b: '#20443f', i: '#ffffff', art: '<circle cx="30" cy="36" r="15" fill="#f1f3f2"/><path d="M46 22h30v36H46z" fill="#f6dccb"/><path d="M22 50h34v18H22z" fill="#ff3f8e"/><path d="M62 48l12 7v14l-12 7-12-7V55z" fill="#a8d8f2"/>' },
  quiet:     { n: 'Quiet',     d: 'Says little. Means all of it.', b: '#f1f3f2', i: '#16211d', art: '<path d="M14 26h50M14 38h62M14 50h34" stroke="#16211d" stroke-width="3"/><circle cx="54" cy="50" r="4" fill="#d93a1e"/>' },
  press:     { n: 'Press',     d: 'Old soul. Tells everything as a headline.', b: '#f3d6c3', i: '#1c1719', art: '<path d="M24 14h52v64H24z" fill="#fbe6d8" stroke="#1c1719" stroke-width="1.5"/><path d="M30 24h40M30 60h18M30 66h18M52 60h18M52 66h18M30 72h18" stroke="#1c1719" stroke-width="2"/><path d="M30 31h40v22H30z" fill="#1c1719"/>' },
  loud:      { n: 'Loud',      d: 'Gen Z. Has a supercar. Won’t calm down.', b: '#ff3f8e', i: '#1a1160', art: '<path d="M8 58c2-9 10-12 20-13 9-8 17-12 28-12s18 6 24 12c7 1 13 4 13 13v4H8z" fill="#ffc21a" stroke="#1a1160" stroke-width="3" stroke-linejoin="round"/><path d="M36 45c6-5 11-7 18-7v7zM58 38c6 0 10 3 14 7H58z" fill="#a8e6ff" stroke="#1a1160" stroke-width="2"/><circle cx="27" cy="62" r="8.500" fill="#fff" stroke="#1a1160" stroke-width="4"/><circle cx="75" cy="62" r="8.500" fill="#fff" stroke="#1a1160" stroke-width="4"/><path d="M4 30h18M0 38h16" stroke="#1a1160" stroke-width="3" stroke-linecap="round"/>' },
  noir:      { n: 'Noir',      d: 'Night owl. Talks like an old film.', b: '#ffffff', i: '#0a0a0a', art: '<path d="M0 0h50v90H0z" fill="#0a0a0a"/><path d="M50 22c-26 0-30 34-12 44v8h12z" fill="#fff"/><path d="M50 22c26 0 30 34 12 44v8H50z" fill="#0a0a0a"/>' },
  kyoto:     { n: 'Japan',     d: 'Patient and gentle, until the neon comes on.', b: '#1f3157', i: '#ffffff', art: '<circle cx="50" cy="40" r="20" fill="#e2401f"/><path d="M14 34h72l-3 8H17zM22 48h56v6H22zM30 42h7v40h-7zM63 42h7v40h-7z" fill="#ffffff"/>' },
  tide:      { n: 'Tide',      d: 'Already living in the year after next.', b: '#a8d8f2', i: '#0c2b45', art: '<g fill="#1c7fa8">' + [[20,62,16],[33,56,26],[46,60,18],[59,50,36],[72,57,24]].map(([x,y,h]) => `<path d="M${x-7} ${y}l7-4 7 4v${h}h-14z"/><path d="M${x-7} ${y}l7-4 7 4-7 4z" fill="#e9fbff"/>`).join('') + '</g>' }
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
export const loadThree = () => three ||= import('../vendor/three-0.160.0.module.min.js').catch(e => { three = null; throw e; });
export function canGL() { try { const c = document.createElement('canvas'); return !!(c.getContext('webgl2') || c.getContext('webgl')); } catch (e) { return false; } }

/* "Watch this first": right after a style's opening the scroll film holds still for a moment and offers the 60 second film. Keep scrolling and it is gone. */
const HOLD = 1.25;   // how long it holds, in screens
const offer = (k, f) => `<div class="w1" data-w="${k}" role="group" aria-label="${f.h}"><img src="media/film/${k}.webp" alt="" width="960" height="600"><div><h2>${f.h}</h2><p>${f.p}</p><button type="button" class="w1-go" data-film>${f.go}</button><button type="button" class="w1-no" data-nofilm>${f.no}</button></div></div>`;
let watching = false;
async function film(k) {
  if (watching) return; watching = true;
  try { const m = await import('../agents/watch.js'); await m.watch(k, { base: BASE, onClose() { watching = false; } }); } catch (e) { console.error(e); watching = false; visit(INSIDE); }
}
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
  const tail = document.createElement('div'); tail.className = 'tail'; tail.dataset.w = m.tailOf || key; tail.innerHTML = gallery(m.tailOf || key) + `<a class="inside" href="${INSIDE}"${BASE ? ' target="_blank" rel="noopener"' : ''}><img src="media/teams/house.webp" alt="" width="960" height="600" loading="lazy"><span><b>See how AI helpers work</b><em>Five tiny 3D worlds. Watch little robots do real jobs, explained so simply a child could follow.</em><u>Step in</u></span></a>` + (m.tail || (() => ''))(ctx);
  let sec = null, scene = null, s = 0, tone = '', card = null, off = false; const F = !kit.calm && (WORDS[key] || {}).film;
  if (kit.calm) { root.innerHTML = plain(key); if (!tail.querySelector('form')) tail.innerHTML += `<section class="plain" id="talk"><h2>Tell us what you need</h2>${enquiry(key)}</section>`; }
  else {
    root.innerHTML = `<h1 class="sr">SEVORA, a product studio in Hyderabad</h1><section class="film" style="height:${ctx.small ? m.len[1] : m.len[0]}vh"><div class="stage"><div class="scene" data-w="${key}"></div>${F ? offer(key, F) : ''}</div></section>`;
    sec = root.querySelector('.film'); card = sec.querySelector('.w1'); if (card) { sec.style.height = parseFloat(sec.style.height) + HOLD * 100 + 'vh'; card.addEventListener('click', e => { if (e.target.closest('[data-nofilm]')) glide(card.y1); else if (e.target.closest('[data-film],img')) film(key); }); } scene = m.scene(root.querySelector('.scene'), ctx);
  }
  root.append(tail); const extra = m.wire && m.wire(root, ctx), unslide = slide(tail);
  const rim = edges(sec);
  const say = o => { const k = JSON.stringify(o); if (k === tone) return; tone = k; for (const n in o) bar.style.setProperty('--' + n, o[n]); };
  /* the scroll, with the pause taken out of it: before the card, during the card, after the card */
  function held() { const top = -sec.getBoundingClientRect().top, H = innerHeight * HOLD, all = Math.max(1, sec.offsetHeight - innerHeight - H), a = F.at * all, q = (top - a) / H;
    const v = ease(span(q, -.12, .2)) * (1 - ease(span(q, .8, 1.12))), on = v > .01; card.y1 = sec.offsetTop + a + H * 1.13;
    if (on || !off) { off = !on; card.style.visibility = on ? 'visible' : 'hidden'; html.classList.toggle('w1on', v > .3); card.style.opacity = Math.min(1, v * 1.6); card.style.setProperty('--in', q < .5 ? 1 - v : v - 1); }
    return top < a ? clamp(top / all) : top < a + H ? F.at : clamp((top - H) / all); }
  live = {
    talk() { const f = tail.querySelector('#talk') || root.querySelector('#talk'); if (sec && sec.contains(f)) glide(sec.offsetHeight - innerHeight); else glide(f.getBoundingClientRect().top + scrollY - 40); },
    resize() { if (scene) { scene.resize(innerWidth, root.querySelector('.stage').clientHeight); } },
    frame(t, dt) {
      if (!scene) return;
      const goal = card ? held() : progress(sec), gone = sec.getBoundingClientRect().bottom < innerHeight * .1;
      s += (goal - s) * (1 - Math.exp(-dt * 6)); if (Math.abs(goal - s) < .00002) s = goal;
      if (!gone || Math.abs(goal - s) > .001) { say(scene.set(s, t, dt, goal - s) || {}); rim.look(t); }
      if (gone && m.tailTone) say(m.tailTone);
    },
    destroy() { html.classList.remove('w1on'); scene && scene.destroy && scene.destroy(); extra && extra(); unslide(); rim.stop(); }
  };
  // the strip behind the phone's clock takes the colour of whatever is at the top of the page
  const meta = document.querySelector('meta[name=theme-color]'); meta.content = STYLES[key].b;
  $('cur').textContent = STYLES[key].n; $('say').textContent = STYLES[key].n + ' SEVORA';
  live.resize(); const me = live; [350, 1400].forEach(d => setTimeout(() => { if (live === me) live.resize(); }, d));   // measure again once fonts have settled
}
/* The phone's own bars (the clock at the top, Safari's buttons at the bottom) take their colour from the edges of the page.
   So the edges always wear the colour of the scene: we look at the first and last line of the picture a few times a second,
   and give that colour to the page behind it and to a thin strip along each edge. */
const strip = ['top', 'bottom'].map(k => { const d = document.createElement('div'); d.className = 'rim ' + k; d.setAttribute('aria-hidden', 'true'); document.body.append(d); return d; });
function edges(sec) {
  const stage = sec && sec.querySelector('.stage'), melt = document.createElement('i'), rows = new Map(); let last = -1, old = ''; melt.className = 'melt'; if (stage) stage.append(melt);
  // ask the graphics chip for the line now, collect it next time: nothing has to wait
  function read(cv) {
    const gl = cv.getContext('webgl2'); if (!gl || gl.isContextLost()) return; const w = gl.drawingBufferWidth, h = gl.drawingBufferHeight; let o = rows.get(cv);
    if (!o || o.w !== w || o.gl !== gl) { if (o) o.gl.deleteBuffer(o.b); o = { gl, w, b: gl.createBuffer(), px: new Uint8Array(w * 8), on: false, top: null, bottom: null }; rows.set(cv, o); gl.bindBuffer(gl.PIXEL_PACK_BUFFER, o.b); gl.bufferData(gl.PIXEL_PACK_BUFFER, w * 8, gl.STREAM_READ); }
    gl.bindBuffer(gl.PIXEL_PACK_BUFFER, o.b);
    if (o.on) { gl.getBufferSubData(gl.PIXEL_PACK_BUFFER, 0, o.px); [['bottom', 0], ['top', w * 4]].forEach(([k, at]) => { const c = [0, 0, 0, 0], n = 48; for (let i = 0; i < n; i++) { const q = at + (Math.floor((i + .5) / n * w)) * 4; for (let m = 0; m < 4; m++) c[m] += o.px[q + m] / n; } const a = c[3] / 255; o[k] = a > .01 ? [c[0] / a, c[1] / a, c[2] / a, a] : [0, 0, 0, 0]; }); }
    const fb = gl.getParameter(gl.READ_FRAMEBUFFER_BINDING); if (fb) gl.bindFramebuffer(gl.READ_FRAMEBUFFER, null);
    gl.readPixels(0, 3, w, 1, gl.RGBA, gl.UNSIGNED_BYTE, 0); gl.readPixels(0, h - 4, w, 1, gl.RGBA, gl.UNSIGNED_BYTE, w * 4); if (fb) gl.bindFramebuffer(gl.READ_FRAMEBUFFER, fb); o.on = true; gl.bindBuffer(gl.PIXEL_PACK_BUFFER, null);
  }
  const css = (e, a = 1) => { const st = getComputedStyle(e), m = st.visibility === 'hidden' || st.display === 'none' ? null : st.backgroundColor.match(/[\d.]+/g); return m ? [+m[0], +m[1], +m[2], (m[3] === undefined ? 1 : +m[3]) * +st.opacity * a] : [0, 0, 0, 0]; };
  function colour(k) { // from the front to the back, until nothing shines through
    let r = 0, g = 0, b = 0, left = 1; const add = c => { if (!c) return; const a = Math.min(1, c[3]) * left; r += c[0] * a; g += c[1] * a; b += c[2] * a; left -= a; }, done = () => left < .04, H = innerHeight, box = stage && stage.getBoundingClientRect(), film = box && (k === 'top' ? box.bottom > 8 : box.bottom > H * .8), y = k === 'top' ? 9 : film ? Math.min(H, box.bottom) - 9 : H - 9, hit = document.elementsFromPoint(innerWidth * .06, y).concat(k === 'bottom' ? document.elementsFromPoint(innerWidth * .4, y) : []).filter(e => !e.closest('.bar,.rim,.ask,#trybtn,.ct,.cap,.chat,.tx') && e.getBoundingClientRect().width > innerWidth * .6);
    const panel = $('panel'); if (!panel.hidden) return css(panel).slice(0, 3);
    if (film) { const inn = [...stage.querySelectorAll('.scene[data-w]')].filter(e => e.style.display !== 'none' && !e.querySelector(':scope>.scene[data-w]')).sort((p, q) => (+q.style.zIndex || 0) - (+p.style.zIndex || 0));
      for (const L of inn) { const o = +(L.style.opacity || 1), cut = L.style.clipPath; if (cut && cut !== 'none' && !hit.some(e => e === L || L.contains(e))) continue; const at = x => x && x.style.visibility !== 'hidden' && add(css(x, o)); at(L.querySelector('.kveil')); at(L.querySelector('.nveil')); const sh = L.querySelector('.shoji'); if (sh && getComputedStyle(sh).display !== 'none' && sh.style.display !== 'none' && hit.some(e => sh.contains(e))) add([246, 244, 238, o]);
        L.querySelectorAll('canvas').forEach(c => { const q = rows.get(c); if (q && q[k] && c.style.visibility !== 'hidden') add([...q[k].slice(0, 3), q[k][3] * o]); }); at(L.querySelector('.lsky')); for (const e of hit) { if (done()) break; if (L.contains(e) && e.tagName !== 'CANVAS' && !e.matches('.lsky,.kveil,.nveil,.shoji,.shoji *')) add(css(e, o)); } if (done()) break; } }
    else for (const e of hit) { if (done()) break; if (e.tagName !== 'HTML' && e.tagName !== 'BODY') add(css(e)); }
    return left > .5 ? null : [r, g, b].map(v => v / (1 - left));
  }
  function paintEdges() {
    const [t, b] = ['top', 'bottom'].map(k => { const c = colour(k); return c ? `rgb(${c.map(v => Math.round(v)).join(',')})` : getComputedStyle(html).getPropertyValue('--bg').trim(); }), key = t + b; if (key === old) return; old = key;
    document.body.style.backgroundColor = html.style.backgroundColor = b; strip[0].style.backgroundColor = t; strip[1].style.backgroundColor = melt.style.backgroundColor = b; const m = document.querySelector('meta[name=theme-color]'); if (t && m.content !== t) m.content = t;
  }
  const timer = setInterval(paintEdges, 260);
  return { look(t) { if (t - last < .25) return; last = t; if (stage) stage.querySelectorAll('canvas[data-engine]').forEach(c => { if (c.closest('.scene').style.display !== 'none') read(c); }); }, stop() { clearInterval(timer); rows.forEach(o => { try { o.gl.deleteBuffer(o.b); } catch (e) {} }); document.body.style.backgroundColor = html.style.backgroundColor = ''; strip.forEach(d => { d.style.backgroundColor = ''; }); } };
}
/* the bar and picker wear the look of whichever world is on screen */
export function dress(key) { [html, document.querySelector('.bar'), $('panel')].forEach(e => { if (e.dataset.w !== key) e.dataset.w = key; }); }
/* lines of text that come and go with the scroll */
export function captions(el, list) {
  const all = list.map(o => { const d = document.createElement('div'); d.className = 'ct ' + o.c; d.innerHTML = o.h; el.append(d); return { d, ...o }; });
  return (p, pad = .012) => all.forEach(x => { const i = x.a < 0 ? 1 : ease(span(p, x.a, x.a + pad * 1.5)), o = ease(span(p, x.b - pad * 1.5, x.b)), v = i * (1 - o); x.d.style.visibility = v > .01 ? 'visible' : 'hidden'; x.d.style.opacity = v; x.d.style.transform = `translateY(${(1 - i) * 26 - o * 26}px)`; });
}
export const show = (el, on) => { const v = on ? '' : 'none'; if (el.style.display !== v) el.style.display = v; return on; };
async function go(key, first) {
  if (key === 'signature') { store.set(key); visit(window.SEV_HOME || BASE + 'index.html'); return; }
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
  if (live && live.frame && $('panel').hidden && !watching) live.frame(t / 1000, dt);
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

/* a small button that is always there, so everything we make is one tap away at any point of the film */
const tb = document.createElement('a'); tb.id = 'trybtn'; tb.href = '#all'; tb.innerHTML = 'See all<span> our work</span>'; tb.setAttribute('aria-label', 'See all our AI, websites and products'); document.body.append(tb);
tb.onclick = e => { e.preventDefault(); const f = document.getElementById('all'); if (f) glide(f.getBoundingClientRect().top + scrollY); };
addEventListener('click', e => { const a = e.target.closest && e.target.closest('.hub nav a'); if (!a) return; e.preventDefault(); glide(document.querySelector(a.getAttribute('href')).getBoundingClientRect().top + scrollY); });
addEventListener('scroll', () => { const f = document.getElementById('all'); tb.classList.toggle('gone', !!f && f.getBoundingClientRect().top < innerHeight * .7); }, { passive: true });

/* ---------- top bar ---------- */
$('prev').onclick = () => step(-1);
$('next').onclick = () => step(1);
$('pick').onclick = () => {
  const p = $('panel'), open = p.hidden;
  if (open) p.innerHTML = '<h2>One SEVORA, eight personalities. Who are you today?</h2><div class="tiles">' + ORDER.map(k => {
    const s = STYLES[k];
    return `<button type="button" class="tile" data-k="${k}" aria-current="${k === cur}" style="--tb:${s.b};--ti:${s.i};box-shadow:0 0 0 1px rgba(0,0,0,.14)"><svg viewBox="0 0 100 100" preserveAspectRatio="xMidYMid meet" aria-hidden="true">${s.art}</svg><b>${s.n}</b><span>${s.d}</span></button>`;
  }).join('') + '</div>';
  p.hidden = !open; $('pick').setAttribute('aria-expanded', open); html.style.overflow = open ? 'hidden' : '';
};
$('panel').addEventListener('click', e => { const b = e.target.closest('[data-k]'); if (b) go(b.dataset.k); });
addEventListener('keydown', e => { if (e.key === 'Escape' && !$('panel').hidden) { $('pick').click(); $('pick').focus(); } });
$('talkbtn').onclick = e => { e.preventDefault(); if (live && live.talk) live.talk(); };
export const glide = y => scrollTo({ top: y, behavior: reduce.matches ? 'auto' : 'smooth' });

const pickFirst = window.SEV_PICK || new URLSearchParams(location.search).has('pick'), want = new URLSearchParams(location.search).get('style') || store.get();
go(want && STYLES[want] && want !== 'signature' ? want : 'remix', true).then(() => { if (pickFirst && $('panel').hidden) $('pick').click(); });
