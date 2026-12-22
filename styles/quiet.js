/* QUIET. The whole page is five sentences. You scroll into each full stop, and the next sentence is inside it. */
import { WORK, enquiry, clamp, ease, span, progress, glide } from './core.js';
export const fonts = ['500 40px "Instrument Sans"', '400 17px "Instrument Sans"'];

const w = Object.fromEntries(WORK.map(x => [x.s, x]));
const site = (s, word) => `<a href="${w[s].href}"><img src="${w[s].img}" alt="">${word}</a>`;
const LAYERS = [
  { b: '#f1f3f2', i: '#16211d', t: `SEVORA is a small studio in Hyderabad. We make <a href="#" data-to="1">websites people remember</a>, <a href="#" data-to="2">agents that pick up the phone</a>, and <a href="#" data-to="3">products of our own</a>` },
  { b: '#d93a1e', i: '#ffffff', t: `Our websites are places. Walk through a ${site('arete', 'gym')}, a ${site('tessera', 'tower')}, a ${site('atelier', 'home')}, a ${site('kaapi', 'café')}, a ${site('aligna', 'clinic')}, or the inside of some ${site('halcyon', 'headphones')}` },
  { b: '#0f463a', i: '#e8f4ee', t: `Our agents work the hours you don’t. One <a href="demos/voice.html">answers calls at 2 AM</a>, one <a href="demos/cafe.html">takes café orders</a>, one <a href="demos/realestate.html">chases property leads</a>, and eight together <a href="demos/autopilot.html">run a whole day</a>` },
  { b: '#bcd5f0', i: '#12263e', t: `And we build for ourselves. <a href="products.html">ClinicFlow</a> for clinics, <a href="products.html">Astra</a> for students, <a href="products.html">FuelFlow</a> for how you eat and feel`, s: 'All three are still in the making. We’d rather say so.' },
  { b: '#f1f3f2', i: '#16211d', t: `Now, your turn. Tell us what’s slowing you down`, last: true }
];

export function mount(root, { calm }) {
  const N = LAYERS.length;
  root.innerHTML = `<h1 class="sr">SEVORA, a product studio in Hyderabad</h1>
  <section class="q" style="${calm ? '' : `height:${N * 175 - 60}vh`}"><div class="stage">${LAYERS.map((l, i) =>
    `<div class="q-l${l.last ? ' fin' : ''}" style="--lb:${l.b};--li:${l.i};--dot:${(LAYERS[i + 1] || l).b === l.b ? l.i : (LAYERS[i + 1] || { b: l.i }).b}"><p class="q-t">${l.t}<i class="stop"></i></p>${l.s ? `<p class="q-small">${l.s}</p>` : ''}${i ? '' : '<p class="q-hint">Scroll into the full stop</p>'}</div>`).join('')}</div></section>
  <section class="q-talk" id="talk">${enquiry('quiet')}<div><p>Or write to <a href="mailto:sevora.build@gmail.com">sevora.build@gmail.com</a></p><p><a href="https://wa.me/919849013025" target="_blank" rel="noopener">WhatsApp +91 98490 13025</a></p></div></section>`;
  const box = root.querySelector('.q'), ls = [...root.querySelectorAll('.q-l')], txt = ls.map(l => l.querySelector('.q-t')), hint = root.querySelector('.q-hint');
  const bar = document.querySelector('.bar'), home = document.querySelector('.home'), talkY = () => root.querySelector('#talk').getBoundingClientRect().top + scrollY - innerHeight * .45;
  let dots = [], s = 0;
  const HOLD = .42;                                   // each sentence rests, then the zoom begins
  const at = i => box.offsetTop + (box.offsetHeight - innerHeight) * (i / (N - 1)) + (i ? 2 : 0);

  root.addEventListener('click', e => {
    const a = e.target.closest('[data-to]'); if (!a) return;
    e.preventDefault(); calm ? ls[+a.dataset.to].scrollIntoView() : glide(at(+a.dataset.to));
  });

  function resize() {
    if (calm) return;
    ls.forEach(l => { l.style.clipPath = 'none'; l.style.display = ''; });
    txt.forEach(t => { t.style.transform = ''; t.style.opacity = ''; });
    dots = ls.map((l, i) => {
      const d = l.querySelector('.stop').getBoundingClientRect(), t = txt[i].getBoundingClientRect(), o = l.getBoundingClientRect();
      const x = d.left + d.width / 2 - o.left, y = d.top + d.height / 2 - o.top, r = d.width / 2;
      txt[i].style.transformOrigin = `${x - (t.left - o.left)}px ${y - (t.top - o.top)}px`;
      return { x, y, r, R: Math.hypot(Math.max(x, innerWidth - x), Math.max(y, innerHeight - y)) + 4 };
    });
  }
  function frame() {
    if (calm || !dots.length) return;
    const goal = progress(box) * (N - 1);
    s += (goal - s) * .16; if (Math.abs(goal - s) < .0004) s = goal;
    const k = Math.min(N - 2, Math.floor(s)), z = ease(span(s - k, HOLD, 1)), d = dots[k];
    const grow = Math.pow(d.R / d.r, z);             // steady zoom: every instant multiplies the size
    ls.forEach((l, i) => { l.style.display = i === k || i === k + 1 ? '' : 'none'; });
    ls[k].style.clipPath = 'none';
    txt[k].style.transform = z ? `scale(${Math.min(grow, 14)})` : '';
    txt[k].style.opacity = clamp(1.25 - grow / 11);
    const n = ls[k + 1];
    n.style.clipPath = z >= 1 ? 'none' : `circle(${z ? d.r * grow : 0}px at ${d.x}px ${d.y}px)`;
    n.style.pointerEvents = z > .9 ? '' : 'none';
    txt[k + 1].style.opacity = z < 1 ? span(z, .55, .85) : 1; txt[k + 1].style.transform = z < 1 ? `scale(${.55 + .45 * ease(span(z, .45, 1))})` : '';
    const sm = ls[k].querySelector('.q-small'); if (sm) sm.style.opacity = 1 - span(z, 0, .15);
    home.style.opacity = z > .06 && z < .8 ? 0 : 1;          // big letters pass under the bar: let them
    hint.style.opacity = s > .08 ? 0 : 1;
    const y = 36, homeIn = z && Math.hypot(d.x - 40, d.y - y) < d.r * grow;
    bar.style.setProperty('--bar', LAYERS[homeIn || z >= 1 ? k + 1 : k].i);
  }
  return { frame, resize, talk: () => glide(talkY()), destroy: () => { bar.style.removeProperty('--bar'); home.style.opacity = ''; } };
}
