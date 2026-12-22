/* PRESS. A real broadsheet: it lifts off the table, the pages turn, and the photographs move. */
import { WORK, enquiry, clamp, lerp, ease, span, progress, glide, films } from './core.js';
export const fonts = ['600 60px "Caslon C"', '400 17px "Newsreader"'];

const w = Object.fromEntries(WORK.map(x => [x.s, x]));
const film = x => `<div class="photo"><video muted loop playsinline preload="none" poster="${x.img}" data-src="${x.vid}" aria-label="${x.n} website, moving"></video></div>`;
const JOBS = [
  ['demos/voice.html', 'Night receptionist', 'Answers on the first ring at 2 AM. Books, reschedules, flags emergencies.', 'Hear a call'],
  ['demos/cafe.html', 'Café concierge', 'Takes orders and table bookings over chat. Never forgets the extra shot.', 'Order something'],
  ['demos/dental.html', 'Clinic front desk', 'Fills the diary, reminds the forgetful, calms the nervous.', 'Book a visit'],
  ['demos/realestate.html', 'Property lead chaser', 'Replies in seconds, qualifies kindly, arranges the site visit.', 'Ask about a flat'],
  ['demos/gym.html', 'Gym member desk', 'Trials, renewals and classes, with good humour.', 'Try a class'],
  ['demos/d2c.html', 'Order desk', '“Where is my parcel?” answered all day long.', 'Track an order']
];

export function mount(root, { calm }) {
  const today = new Date().toLocaleDateString('en-GB', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' });
  root.innerHTML = `<section class="pr"><div class="stage"><div class="book">
    <article class="leaf" data-l="2"><div class="pg front p5" id="talk">
      <h2>Tell Us What You Need</h2>
      <p class="deck">Use your own words. No technical language needed. A person replies within one working day.</p>
      ${enquiry('press', 'Send it')}
      <div class="how"><h3>How it works</h3><ol><li><b>You tell us the problem.</b> We listen and ask questions.</li><li><b>We build the smallest fix.</b> Tested before you get it.</li><li><b>We stay.</b> We watch the results and improve it.</li></ol></div>
      <p class="pfoot"><a href="mailto:sevora.build@gmail.com">sevora.build@gmail.com</a><a href="https://wa.me/919849013025" target="_blank" rel="noopener">WhatsApp +91 98490 13025</a></p>
    </div></article>
    <article class="leaf" data-l="1">
      <div class="pg front p3"><h2>Helpers for Hire</h2><div class="jobs">
        <a class="big" href="demos/autopilot.html"><h3>Eight agents, one café, a whole day’s work</h3><p>Orders, calls, stock, staff, payments and reviews, run as a team. The owner only taps yes or no. <u>Watch the full day</u></p></a>
        ${JOBS.map(j => `<a href="${j[0]}"><h3>${j[1]}</h3><p>${j[2]} <u>${j[3]}</u></p></a>`).join('')}</div><i class="shade"></i></div>
      <div class="pg back p4"><h2>Our Own Products</h2>
        <p class="deck">One you can try today, three on the way.</p>
        <div class="prods"><div><a href="demos/pitch.html"><h3>Pitch Practice</h3></a><p>Rehearse a sales pitch with an AI buyer. Open to try.</p></div><div><h3>ClinicFlow</h3><p>Keeps a clinic’s day moving: bookings, intake, follow-ups.</p></div><div><h3>Astra</h3><p>Tutoring that adapts to what each student knows today.</p></div><div><h3>FuelFlow</h3><p>Food, mood and sleep, one small habit at a time.</p></div></div>
        <div class="photo"><img src="media/studio.webp" alt="A desk in the evening" loading="lazy"></div>
        <form class="xw" id="xw" autocomplete="off"><div><h3>The one-word crossword</h3><p>1 across: Your constant in an evolving world (6)</p></div>
          <div class="grid">${[1, 2, 3, 4, 5, 6].map(i => `<input maxlength="1" aria-label="Letter ${i} of 6" autocapitalize="characters" spellcheck="false">`).join('')}</div><p id="xwo" role="status" style="grid-column:1/-1;min-height:1.4em">Hint: it’s our name.</p></form><i class="shade"></i></div>
    </article>
    <article class="leaf" data-l="0">
      <div class="pg front p1"><div class="mast"><b>The Daily Sevora</b><span><i style="font-style:normal">${today}</i><i style="font-style:normal">Hyderabad and everywhere</i></span></div>
        <h1>Small studio teaches websites to move</h1>
        <p class="deck">Towers rise, coffee pours and a gym builds itself, all as you scroll.</p>
        ${film(w.tessera)}<p class="capn">Tessera Heights, a concept site by the studio, photographed mid-scroll.</p>
        <div class="cols"><p>Most business websites sit still and hope. SEVORA builds the other kind: sites people walk through, enjoy and book from.</p><p>The studio also makes AI helpers that answer calls, take orders and follow up, so the owner can go home. Six sites and eleven AI demos are open to try, inside.</p></div><i class="shade"></i></div>
      <div class="pg back p2"><h2>Websites to Walk Through</h2><div class="arts">${WORK.map(x => `<a href="${x.href}">${film(x)}<h3>${x.n}</h3><p>${x.kind}. Step inside</p></a>`).join('')}</div><i class="shade"></i></div>
    </article>
  </div><p class="p-hint">Scroll to pick up the paper</p></div></section>`;

  const sec = root.querySelector('.pr'), book = root.querySelector('.book'), hint = root.querySelector('.p-hint');
  const leaf = [0, 1, 2].map(i => root.querySelector(`[data-l="${i}"]`));
  const stop = films(root);
  let s = 0, keys, phone;

  // each row: scroll position, how flat on the table, which page is centred, leaf 1 turned, leaf 2 turned
  const WIDE  = [[0, 1, -.5, 0, 0], [.13, 0, -.5, 0, 0], [.22, 0, -.5, 0, 0], [.42, 0, 0, 1, 0], [.56, 0, 0, 1, 0], [.78, 0, 0, 1, 1], [1, 0, 0, 1, 1]];
  const PHONE = [[0, 1, -.5, 0, 0], [.09, 0, -.5, 0, 0], [.16, 0, -.5, 0, 0], [.29, 0, .5, 1, 0], [.39, 0, .5, 1, 0], [.46, 0, -.5, 1, 0], [.57, 0, -.5, 1, 0], [.70, 0, .5, 1, 1], [.80, 0, .5, 1, 1], [.88, 0, -.5, 1, 1], [1, 0, -.5, 1, 1]];

  function resize() {
    phone = innerWidth < 760; keys = phone ? PHONE : WIDE;
    const H = innerHeight - (phone ? 118 : 116);
    const W = phone ? Math.min(innerWidth - 24, H * .62) : Math.min(innerWidth * .46, H * .8, 680);
    sec.style.setProperty('--w', W + 'px'); sec.style.setProperty('--h', Math.min(H, W * (phone ? 1.95 : 1.36)) + 'px');
    if (!calm) sec.style.height = phone ? '820vh' : '620vh';
  }
  function frame(t) {
    if (calm) return;
    const goal = progress(sec); s += (goal - s) * .12; if (Math.abs(goal - s) < .00005) s = goal;
    let i = 0; while (i < keys.length - 2 && s > keys[i + 1][0]) i++;
    const a = keys[i], b = keys[i + 1], k = ease(span(s, a[0], b[0])), v = n => lerp(a[n], b[n], k);
    const W = parseFloat(sec.style.getPropertyValue('--w')), flat = v(1);
    const lift = Math.sin(Math.PI * v(3)) + Math.sin(Math.PI * v(4));
    book.style.transform = `translate3d(${v(2) * W}px,${(phone ? 8 : 24) + flat * innerHeight * .1}px,${-flat * (phone ? 420 : 60) - lift * (phone ? 160 : 90)}px) rotateX(${flat * 50 + lift * 5}deg) rotateZ(${flat * -11}deg)`;
    [v(3), v(4), 0].forEach((turn, n) => {
      const el = leaf[n];
      el.style.transform = `translateZ(${lerp(2 - n, n, turn) * 1.5}px) rotateY(${-180 * turn}deg)`;
      const sh = el.querySelectorAll('.shade'); if (sh[0]) sh[0].style.opacity = turn * .7; if (sh[1]) sh[1].style.opacity = (1 - turn) * .7;
      // only the page facing you takes clicks and tabs
      const f = el.querySelector('.front'), k2 = el.querySelector('.back');
      if (f) f.inert = turn > .5 || (n === 1 && v(3) < .5) || (n === 2 && v(4) < .5);
      if (k2) k2.inert = turn < .5 || (n === 0 && v(4) > .5);
    });
    hint.style.opacity = s > .03 ? 0 : 1;
  }

  // the crossword
  const xw = root.querySelector('#xw'), cells = [...xw.querySelectorAll('input')], xo = root.querySelector('#xwo');
  xw.addEventListener('submit', e => e.preventDefault());
  xw.addEventListener('input', e => {
    const n = cells.indexOf(e.target); if (e.target.value && cells[n + 1]) cells[n + 1].focus({ preventScroll: true });
    const word = cells.map(c => c.value).join('').toUpperCase();
    if (word === 'SEVORA') { xw.classList.add('won'); xo.innerHTML = 'Solved. You clearly read to the end, and we like that. <a href="#talk" data-talk>Tell us what you need</a>'; }
    else xo.textContent = word.length === 6 ? 'Not quite. Look at the front page.' : 'Hint: it’s our name.';
  });
  xw.addEventListener('keydown', e => { const n = cells.indexOf(e.target); if (e.key === 'Backspace' && !e.target.value && n > 0) cells[n - 1].focus({ preventScroll: true }); });
  const talk = () => calm ? root.querySelector('#talk').scrollIntoView() : glide(sec.offsetTop + sec.offsetHeight - innerHeight);
  root.addEventListener('click', e => { if (e.target.closest('[data-talk]')) { e.preventDefault(); talk(); } });
  return { frame, resize, talk, destroy: stop };
}
