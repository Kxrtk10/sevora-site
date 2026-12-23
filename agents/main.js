/* agents.html: the scroll moves the film (film3d.js), and the captions, the team buttons and the progress bar follow. */
import { film3d, S, TOTAL } from './film3d.js';
import { clamp, ease, span } from './kit.js';

const film = document.getElementById('film'), stage = film.querySelector('.stage'), cv = document.getElementById('gl');
const caps = [...film.querySelectorAll('.cap')].map(d => ({ d, a: +d.dataset.a, b: +d.dataset.b, w: d.dataset.w === undefined ? -1 : +d.dataset.w }));
const small = innerWidth < 760;
film.style.height = TOTAL * (small ? 66 : 74) + 'vh';
const F = film3d({ cv, stage, small }), size = F.size;
const nav = [...document.querySelectorAll('#teams button')], bar = document.getElementById('bar'); let nowW = -2;
function draw(U, t) {
  const { act, intro } = F.draw(U, t);
  caps.forEach(c => { const x = ease(span(U, c.a - .13, c.a + .13)), y = ease(span(U, c.b - .13, c.b + .13)), v = (c.a < 0 ? 1 : x) * (1 - y); c.d.style.visibility = v > .01 ? 'visible' : 'hidden'; c.d.style.opacity = v; c.d.style.transform = `translateY(${(c.a < 0 ? 0 : (1 - x) * 26) - y * 22}px)`; });
  document.querySelector('.shade').style.opacity = 1 - intro;
  if (act !== nowW) { nowW = act; nav.forEach((n, q) => n.setAttribute('aria-current', q === act)); } bar.style.transform = `scaleX(${U / TOTAL})`;
}
const near = () => { const on = film.getBoundingClientRect().bottom > innerHeight * .8; document.getElementById('teams').classList.toggle('on', on); bar.style.visibility = on ? '' : 'hidden'; }; addEventListener('scroll', near, { passive: true }); near();
let s = 0, last = 0, run = false; const calm = matchMedia('(prefers-reduced-motion:reduce)').matches;
function goal() { const b = film.getBoundingClientRect(); return clamp(-b.top / Math.max(1, b.height - innerHeight)); }
function loop(ms) { if (!run) return; const dt = Math.min(.05, (ms - last) / 1000); last = ms; const g = goal(); s += (g - s) * (1 - Math.exp(-dt * 6)); if (!window.__hold) draw(s * TOTAL, ms / 1000); requestAnimationFrame(loop); }
document.documentElement.classList.add('gl'); size(); draw(0, 0); document.getElementById('load').remove();
document.fonts.ready.then(() => { let q = innerWidth; addEventListener('resize', () => { if (innerWidth === q && Math.abs(stage.clientHeight - F.h) < 130) return; q = innerWidth; size(); }); });
new IntersectionObserver(e => { const on = e[0].isIntersecting && !document.hidden; if (on && !run) { run = true; last = performance.now(); requestAnimationFrame(loop); } else if (!on) run = false; }, { rootMargin: '40px' }).observe(film);
document.addEventListener('visibilitychange', () => { if (!document.hidden && !run && film.getBoundingClientRect().bottom > 0) { run = true; last = performance.now(); requestAnimationFrame(loop); } else if (document.hidden) run = false; });
export const jump = (n, smooth = true) => { const y = film.offsetTop + (S[n] + .35) / TOTAL * (film.offsetHeight - innerHeight); scrollTo({ top: y, behavior: 'auto' }); if (!smooth) s = goal(); };
nav.forEach((b, n) => b.onclick = () => jump(n)); document.querySelectorAll('[data-jump]').forEach(b => b.addEventListener('click', e => { e.preventDefault(); jump(+b.dataset.jump); }));
window.__film = { ...F, draw: (U, t) => { window.__hold = 1; draw(U, t); } };
