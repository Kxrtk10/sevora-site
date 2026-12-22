/* QUIET. The whole page is six sentences. You scroll into each full stop: the words fly past you in depth, and the next sentence is inside the dot. */
import { WORK, enquiry, clamp, ease, span, progress, glide } from './core.js';
export const fonts = ['500 40px "Instrument Sans"', '400 17px "Instrument Sans"'];

const w = Object.fromEntries(WORK.map(x => [x.s, x]));
const site = (s, word) => `<a href="${w[s].href}"><img src="${w[s].img}" alt="">${word}</a>`;
const LAYERS = [
  { b: '#f1f3f2', i: '#16211d', t: `SEVORA helps any business work better with technology. We make <a href="#" data-to="1">websites people remember,</a> <a href="#" data-to="2">AI helpers that answer your customers,</a> and <a href="#" data-to="3">products of our own</a>` },
  { b: '#d93a1e', i: '#ffffff', t: `Our websites feel like places. Walk through a ${site('arete', 'gym,')} a ${site('tessera', 'tower,')} a ${site('atelier', 'home,')} a ${site('kaapi', 'café,')} a ${site('aligna', 'clinic')} or a pair of ${site('halcyon', 'headphones')}` },
  { b: '#0f463a', i: '#e8f4ee', t: `Our AI helpers work the hours you can’t. Try one that <a href="demos/voice.html">answers the phone,</a> one that <a href="demos/cafe.html">takes café orders,</a> or eight that <a href="demos/autopilot.html">run a whole day together</a>` },
  { b: '#bcd5f0', i: '#12263e', t: `We build our own products too. <a href="demos/pitch.html">Pitch Practice</a> is ready to try. <a href="products.html">ClinicFlow, Astra and FuelFlow</a> are on the way` },
  { b: '#f4c64e', i: '#2a1d06', t: `It’s simple to start. You tell us the problem in your own words. We suggest the smallest thing that fixes it, build it, and stay to make it better` },
  { b: '#f1f3f2', i: '#16211d', t: `So, tell us what’s slowing you down`, last: true }
];

/* every word becomes its own little card, so each can sit at a different depth */
function words(p) {
  const all = [];
  (function walk(n) {
    [...n.childNodes].forEach(c => {
      if (c.nodeType === 1) { if (c.tagName !== 'IMG' && !c.classList.contains('stop')) walk(c); return; }
      const f = document.createDocumentFragment();
      if (/^\s/.test(c.textContent)) f.append(' ');
      (c.textContent.match(/\S+\s*/g) || []).forEach(x => { const s = document.createElement('span'); s.className = 'w'; s.textContent = x; f.append(s); all.push(s); });
      c.replaceWith(f);
    });
  })(p);
  const last = all[all.length - 1]; last.append(p.querySelector('.stop'));       // the full stop travels with the last word
  p.querySelectorAll('a img').forEach(im => im.nextElementSibling.prepend(im));  // and each picture with its own word
  return all.map((el, i) => ({ el, d: el === last ? 0 : .35 + ((i * 7919) % 97) / 97 }));
}

export function mount(root, { calm }) {
  const N = LAYERS.length;
  root.innerHTML = `<h1 class="sr">SEVORA, a product studio in Hyderabad</h1>
  <section class="q" style="${calm ? '' : `height:${N * 175 - 60}vh`}"><div class="stage">${LAYERS.map((l, i) =>
    `<div class="q-l${l.last ? ' fin' : ''}" style="--lb:${l.b};--li:${l.i};--dot:${(LAYERS[i + 1] || l).b === l.b ? l.i : (LAYERS[i + 1] || { b: l.i }).b}"><p class="q-t">${l.t}<i class="stop"></i></p>${l.s ? `<p class="q-small">${l.s}</p>` : ''}${i ? '' : '<p class="q-hint">Scroll into the full stop</p>'}</div>`).join('')}</div></section>
  <section class="q-talk" id="talk">${enquiry('quiet')}<div><p>Or write to <a href="mailto:sevora.build@gmail.com">sevora.build@gmail.com</a></p><p><a href="https://wa.me/919849013025" target="_blank" rel="noopener">WhatsApp +91 98490 13025</a></p></div></section>`;
  const box = root.querySelector('.q'), ls = [...root.querySelectorAll('.q-l')], txt = ls.map(l => l.querySelector('.q-t')), hint = root.querySelector('.q-hint');
  const bar = document.querySelector('.bar'), home = document.querySelector('.home'), talkY = () => root.querySelector('#talk').getBoundingClientRect().top + scrollY - innerHeight * .45;
  const deep = txt.map(words);
  let dots = [], s = 0, mx = 0, my = 0, tx = 0, ty = 0;
  const aim = e => { tx = e.clientX / innerWidth - .5; ty = e.clientY / innerHeight - .5; };
  if (!calm) addEventListener('pointermove', aim);
  const was = [];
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
    was.length = 0; deep.forEach(g => g.forEach(w => { w.el.style.transform = ''; w.el.style.opacity = ''; }));
    dots = ls.map((l, i) => {
      const d = l.querySelector('.stop').getBoundingClientRect(), t = txt[i].getBoundingClientRect(), o = l.getBoundingClientRect();
      const x = d.left + d.width / 2 - o.left, y = d.top + d.height / 2 - o.top, r = d.width / 2;
      deep[i].forEach(w => { const c = w.el.getBoundingClientRect(); w.x = c.left + c.width / 2 - o.left - x; w.y = c.top + c.height / 2 - o.top - y; });
      txt[i].style.transformOrigin = `${x - (t.left - o.left)}px ${y - (t.top - o.top)}px`;
      return { x, y, r, R: Math.hypot(Math.max(x, innerWidth - x), Math.max(y, innerHeight - y)) + 4 };
    });
  }
  // at rest every word sits exactly in its line; as you dive, near words rush past faster than far ones
  function burst(i, rush) {
    if (was[i] === rush) return; was[i] = rush;
    deep[i].forEach(w => {
      if (!w.d) return;
      const f = 1 / (1 - Math.min(.9, rush * w.d * .82));
      w.el.style.transform = rush ? `translate(${w.x * (f - 1)}px,${w.y * (f - 1)}px) scale(${f})` : '';
      w.el.style.opacity = rush ? clamp(1.7 - rush * (1 + w.d)) : '';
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
    mx += (tx - mx) * .07; my += (ty - my) * .07;
    const tilt = `perspective(1100px) rotateY(${mx * 9}deg) rotateX(${-my * 7}deg)`;
    // the last word grows with its full stop; every other word rushes past at its own speed
    txt[k].style.transform = `${z ? `scale(${Math.min(grow, 14)})` : tilt}`;
    const rush = Math.min(1, z * 2.6);
    burst(k, rush); burst(k + 1, 0);
    txt[k].style.opacity = clamp(1.25 - grow / 11);
    const n = ls[k + 1];
    n.style.clipPath = z >= 1 ? 'none' : `circle(${z ? d.r * grow : 0}px at ${d.x}px ${d.y}px)`;
    n.style.pointerEvents = z > .9 ? '' : 'none';
    txt[k + 1].style.opacity = z < 1 ? span(z, .55, .85) : 1; txt[k + 1].style.transform = z < 1 ? `perspective(1100px) translateZ(${-900 * (1 - ease(span(z, .45, 1)))}px)` : tilt;
    const sm = ls[k].querySelector('.q-small'); if (sm) sm.style.opacity = 1 - span(z, 0, .15);
    home.style.opacity = z > .06 && z < .8 ? 0 : 1;          // big letters pass under the bar: let them
    hint.style.opacity = s > .08 ? 0 : 1;
    const y = 36, homeIn = z && Math.hypot(d.x - 40, d.y - y) < d.r * grow;
    bar.style.setProperty('--bar', LAYERS[homeIn || z >= 1 ? k + 1 : k].i);
  }
  return { frame, resize, talk: () => glide(talkY()), destroy: () => { removeEventListener('pointermove', aim); bar.style.removeProperty('--bar'); home.style.opacity = ''; } };
}
