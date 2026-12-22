/* Everything on the page that isn't the film: the "what's slowing you down" picker, the form, and starting the film safely. */
const $ = q => document.querySelector(q), P = window.SEV_PREVIEW || '';
const IMG = 'media/teams/', DESK = [['cafe', 'Cafés'], ['dental', 'Clinics'], ['realestate', 'Real estate'], ['gym', 'Gyms'], ['interiors', 'Interiors'], ['d2c', 'Online brands']];
const N = [
  { s: 'Nobody answers when I’m busy.', n: 'Voice agents', i: 'phone', j: 1, p: 'AI voices that pick up your phone, day or night. They book visits into your calendar, keep people safe in an emergency, and leave you a note after every call.', w: 'Clinics, cafés, real estate, plumbing, heating and cooling', c: 'From $249 a month abroad, ₹5,999 a month in India, plus a one-time setup. Call minutes at cost.', a: [['demos/home-services.html', 'Try the voice team'], ['demos/voice.html', 'Hear a 2 AM call']] },
  { s: 'The messages never stop.', n: 'Chat helpers', i: 'chat', p: 'A helper that answers your WhatsApp and website messages in seconds. It takes the order or the booking, and only calls you when it really should. Six are ready to try.', w: DESK.map(d => d[1]).join(', '), a: DESK.map(d => ['demos/' + d[0] + '.html', d[1]]), many: 1 },
  { s: 'My day runs me.', n: 'Business Autopilot', i: 'house', j: 0, p: 'Eight AI helpers look after the small jobs: orders, stock, shopping, staff, reviews and bills. You say yes or no to the big things, and get one message at night telling you how the day went.', w: 'Cafés, clinics, and any business with too many small jobs', c: 'Starts with a paid 6-week pilot of the first two or three workers.', a: [['demos/autopilot.html', 'Watch a full day']] },
  { s: 'I need more customers.', n: 'Growth Desk', i: 'growth', j: 2, p: 'Five helpers find people who need what you do, check they’re a good match, and write to them like a real person would. You read every word before it goes.', w: 'Studios, agencies, consultants, anyone who sells to businesses', c: 'We’re running it on SEVORA first. You can try it on your business today.', a: [['demos/growth.html', 'Try it on my business']] },
  { s: 'I’m scared of the wrong call.', n: 'Decision Desk', i: 'scales', j: 3, p: 'Helpers that do the homework on a big choice. You see what you could win, what could go wrong, and then you say yes, no, or “why?”.', w: 'Owners who carry every decision alone', a: [['demos/decision.html', 'Make a decision']] },
  { s: 'We’re good, but we can’t sell it.', n: 'Pitch Practice', i: 'pitch', j: 4, p: 'Practise selling out loud to an AI customer who asks hard questions. Then see where you won them, where you lost them, and what to say next time.', w: 'Founders, sales teams, students, freelancers', a: [['demos/pitch.html', 'Meet your buyer']] },
  { s: 'Our website is forgettable.', n: 'Websites you walk through', i: 'web', p: 'Most websites are a page. Ours feel like a place, so people stay, look around and get in touch. Six are open to explore.', w: 'Real estate, fitness, interiors, cafés, clinics, products', a: [['work.html', 'Walk through six sites'], ['styles.html?pick=1', 'Meet our alter egos']] },
  { s: 'It’s something else.', n: 'Built around you', i: 'mark', p: 'Most of the best things we make start with “this might be a strange question”. Tell us the problem, and we’ll say honestly whether AI helps.', w: 'Any business, any size, any country', a: [['#talk', 'Tell us about it']] }
];
const says = $('#says'), ans = $('#ans');
says.innerHTML = N.map((x, i) => `<button type="button" role="tab" id="t${i}" aria-controls="ans">${x.s}</button>`).join('');
function pick(i, user) {
  const x = N[i]; [...says.children].forEach((b, k) => { b.setAttribute('aria-selected', k === i); b.tabIndex = k === i ? 0 : -1; }); ans.setAttribute('aria-labelledby', 't' + i);
  ans.innerHTML = `<img src="${IMG + x.i}.webp" alt="" width="960" height="600"><div class="in"><h3>${x.n}</h3><p>${x.p}</p><p class="who"><b>Good for</b> ${x.w}.</p>${x.c ? `<p class="who"><b>Cost</b> ${x.c}</p>` : ''}<p class="go${x.many ? ' many' : ''}">${x.a.map((a, k) => `<a class="btn${k || x.many ? '' : ' gold'}" href="${a[0]}">${a[1]}</a>`).join('')}</p></div>`; fix(ans);
  const m = $('#msg'); if (user && (!m.value || N.some(q => q.s === m.value))) m.value = i === 7 ? '' : x.s;
  if (user && innerWidth < 900) { const y = ans.getBoundingClientRect().top + scrollY - 76; scrollTo({ top: y, behavior: matchMedia('(prefers-reduced-motion:reduce)').matches ? 'auto' : 'smooth' }); }
}
says.addEventListener('click', e => { const b = e.target.closest('button'); if (b) pick([...says.children].indexOf(b), 1); });
says.addEventListener('keydown', e => { const d = { ArrowDown: 1, ArrowRight: 1, ArrowUp: -1, ArrowLeft: -1 }[e.key]; if (!d) return; e.preventDefault(); const i = ([...says.children].indexOf(document.activeElement) + d + N.length) % N.length; pick(i); says.children[i].focus(); });
/* in the private preview copy, links go to the live site instead */
function fix(root) { if (P) root.querySelectorAll('a[href]').forEach(a => { const h = a.getAttribute('href'); if (/^(https?:|mailto:|#)/.test(h)) return; a.href = P + h; a.target = '_blank'; a.rel = 'noopener'; }); }
fix(document); pick(0);

$('#f').addEventListener('submit', async e => {
  e.preventDefault(); const f = e.target, d = new FormData(f), o = f.querySelector('.out'), b = f.querySelector('button');
  if (!d.get('name').trim()) { o.textContent = 'Please add your name.'; f.elements.name.focus(); return; }
  if (!/^\S+@\S+\.\S+$/.test(d.get('email'))) { o.textContent = 'Please check the email address.'; f.elements.email.focus(); return; }
  if (P) { o.textContent = 'This is a preview, so nothing was sent.'; return; }
  b.disabled = true; o.textContent = 'Sending…';
  try { const r = await fetch('/', { method: 'POST', headers: { 'Content-Type': 'application/x-www-form-urlencoded' }, body: new URLSearchParams({ 'form-name': 'enquiry', bot: d.get('bot'), name: d.get('name'), email: d.get('email'), need: 'AI automation or agent', message: '[From the AI teams page] ' + d.get('message') }) }); if (!r.ok) throw 0; f.innerHTML = '<p class="out" role="status">Thank you. We’ll reply within one working day.</p>'; }
  catch (err) { b.disabled = false; o.innerHTML = 'That didn’t send. <a href="https://wa.me/919849013025" target="_blank" rel="noopener">Message us on WhatsApp</a> instead.'; }
});

/* the film: skipped for people who turned motion off, and quietly dropped if 3D isn't available */
const flat = () => { document.documentElement.classList.add('flat'); };
let ok = !matchMedia('(prefers-reduced-motion:reduce)').matches; try { const c = document.createElement('canvas'); ok = ok && !!c.getContext('webgl2'); } catch (e) { ok = false; }
if (ok) Promise.race([document.fonts.load('600 40px Geist'), new Promise(r => setTimeout(r, 1500))]).then(() => import('./main.js')).catch(e => { console.error(e); flat(); }); else flat();
