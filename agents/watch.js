/* "Watch this first": the AI teams film as a 60 second video, wearing the style of the page it opens from.
   It is drawn live, so there is no video file to download. Opens only on a tap; Skip, Escape or the end closes it. */
import { film3d, END, TOTAL } from './film3d.js';
import { SKINS } from './skins.js';
import { clamp, ease, span } from './kit.js';

export const LENGTH = 60;
const OPEN = 3, CLOSE = 5.4, words = s => s.split(/\s+/).length;
/* the running order: when each line is on screen, and what the film's clock says then */
export function order(caps) {
  const gap = caps.map((c, i) => i && c[0] - caps[i - 1][1] < .45 ? .3 : .85), free = LENGTH - OPEN - CLOSE - gap.reduce((a, b) => a + b, 0) - 1.6;
  const need = caps.map(c => 4 + words(c[2]) + (c[1] - c[0]) * .8), sum = need.reduce((a, b) => a + b, 0), keys = [[0, 0], [OPEN, .75]], at = []; let t = OPEN;
  caps.forEach((c, i) => { t += gap[i]; const a = t; keys.push([t, c[0]]); t += need[i] / sum * free; keys.push([t, c[1]]); at.push([a, t]); });
  keys.push([t + 1.6, END + 1.75], [LENGTH, TOTAL]); return { at, keys, fin: t + 1.3 };
}
const clock = (keys, t) => { let i = 0; while (i < keys.length - 2 && t > keys[i + 1][0]) i++; const [a, u] = keys[i], [b, v] = keys[i + 1]; return u + (v - u) * clamp((t - a) / (b - a)); };

export async function watch(key, { base = '', onClose } = {}) {
  const K = SKINS[key], W = K.words, small = innerWidth < 760, back = document.activeElement, html = document.documentElement;
  const css = new URL('./watch.css', import.meta.url).href; if (!document.querySelector(`link[href="${css}"]`)) await new Promise(ok => { const l = document.createElement('link'); l.rel = 'stylesheet'; l.href = css; l.onload = l.onerror = ok; document.head.append(l); });
  const el = document.createElement('div'); el.className = 'wf'; el.dataset.w = key; el.setAttribute('role', 'dialog'); el.setAttribute('aria-modal', 'true'); el.setAttribute('aria-label', 'How AI helpers work, in 60 seconds');
  el.innerHTML = `<canvas aria-hidden="true"></canvas><p class="wf-wait" role="status">${W.wait}</p>
    <div class="wf-open"><b>SEVORA</b><p>${W.hook}</p></div>
    ${K.caps.map(c => `<div class="wf-cap"><i aria-hidden="true">${c[3]}</i><p>${c[2]}</p></div>`).join('')}
    <div class="wf-end"><p>${W.end}</p><b>Your constant in an evolving world.</b><div><a class="wf-b go" href="${base + W.go[1]}"${base ? ' target="_blank" rel="noopener"' : ''}>${W.go[0]}</a><button type="button" class="wf-b" data-again>${W.again}</button><button type="button" class="wf-b" data-out>${W.out}</button></div></div>
    <div class="wf-top"><button type="button" class="wf-b" data-play aria-label="Pause">❚❚</button><button type="button" class="wf-b" data-out>${W.skip}</button></div><div class="wf-bar" aria-hidden="true"><u></u></div>`;
  document.body.append(el); const lock = html.style.overflow; html.style.overflow = 'hidden'; const others = [...document.body.children].filter(e => e !== el && !e.inert && e.tagName !== 'SCRIPT'); others.forEach(e => e.inert = true);
  const $ = q => el.querySelector(q), cv = $('canvas'), caps = [...el.querySelectorAll('.wf-cap')], open = $('.wf-open'), end = $('.wf-end'), bar = $('.wf-bar u'), pp = $('[data-play]'); $('.wf-top [data-out]').focus({ preventScroll: true });
  let F = null, T = 0, last = 0, run = true, dead = false, was = -2, hit = -9, held = false; const O = order(K.caps);
  function close() { if (dead) return; dead = true; removeEventListener('keydown', keys, true); removeEventListener('resize', fit); document.removeEventListener('visibilitychange', hide); others.forEach(e => e.inert = false); html.style.overflow = lock; el.remove(); F && F.destroy(); back && back.focus && back.focus({ preventScroll: true }); onClose && onClose(); }
  const play = v => { run = v; pp.textContent = v ? '❚❚' : '►'; pp.setAttribute('aria-label', v ? 'Pause' : 'Play'); }, fit = () => F && F.size(), hide = () => { if (document.hidden) play(false); };
  const keys = e => { if (e.key === 'Escape') { e.preventDefault(); close(); } else if (e.key === ' ' && !e.target.closest('a,button')) { e.preventDefault(); play(!run); } };
  addEventListener('keydown', keys, true); addEventListener('resize', fit); document.addEventListener('visibilitychange', hide);
  el.addEventListener('click', e => { if (e.target.closest('[data-out]')) close(); else if (e.target.closest('[data-again]')) { T = 0; play(true); } else if (e.target.closest('[data-play]') || e.target === cv) play(!run); });
  function draw(time, t) {
    const U = clock(O.keys, time); let on = -1; O.at.forEach(([a, b], i) => { if (time >= a - .12 && time < b + .12) on = i; });
    if (on !== was) { if (on >= 0) hit = time; was = on; caps.forEach((c, i) => c.classList.toggle('on', i === on)); }
    F.kick = time - hit < .6 && time >= hit ? Math.exp(-(time - hit) * 9) : 0; F.draw(U, t);
    open.classList.toggle('on', time < OPEN - .1); end.classList.toggle('on', time > O.fin); el.classList.toggle('done', time > O.fin); bar.style.transform = `scaleX(${time / LENGTH})`;
  }
  try {
    await Promise.all(K.load.map(f => document.fonts.load(f))).catch(() => {}); await new Promise(ok => setTimeout(ok, 40)); if (dead) return;
    F = film3d({ cv, stage: el, small, skin: K }); F.size(); draw(0, 0); $('.wf-wait').remove(); el.classList.add('ready');
  } catch (e) { console.error(e); if (!dead) { $('.wf-wait').textContent = 'The film can’t play on this device.'; } return { close }; }
  (function loop(ms) { if (dead) return; const dt = last ? Math.min(.05, (ms - last) / 1000) : 0; last = ms; if (!held) { if (run) { T = Math.min(LENGTH, T + dt); } draw(T, ms / 1000); } requestAnimationFrame(loop); })(performance.now());
  const api = { close, draw: (s, t = s) => { held = true; draw(s, t); }, F, O, el }; window.__watch = api; return api;
}
