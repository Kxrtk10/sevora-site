/* REMIX. All six worlds, one trip, no cuts. Each world hands you to the next through something that belongs to both:
   the full stop opens onto the newspaper's desk, the photograph in the paper is driven over by the supercar,
   the car's front flip lands in the sea, paper doors slide shut over the water and open on a Japanese sunrise,
   that morning grows into a neon city, the mended bowl fades into a midnight street, and the dark turns to light. It ends on one line: the motto. */
import { clamp, lerp, ease, span, show, dress } from './core.js';
import * as quiet from './quiet.js';
import * as press from './press.js';
import * as loud from './loud.js';
import * as tide from './tide.js';
import * as kyoto from './kyoto.js';
import * as noir from './noir.js';
export const uses = ['quiet', 'press', 'loud', 'tide', 'kyoto', 'noir'];
export const fonts = [...quiet.fonts, ...press.fonts, ...loud.fonts, ...tide.fonts, ...kyoto.fonts, ...noir.fonts];
export const needs3D = true;
export const len = [4400, 4000];
export const tailOf = 'noir', tail = noir.tail, tailTone = noir.tailTone;

export function scene(el, ctx) {
  const layer = (k, z) => { const d = document.createElement('div'); d.className = 'scene'; d.dataset.w = k; d.style.zIndex = z; el.append(d); return d; };
  const eq = layer('quiet', 1), ep = layer('press', 2), et = layer('tide', 3), eo = layer('loud', 4), ek = layer('kyoto', 5), en = layer('noir', 6);
  const Q = quiet.scene(eq, ctx), P = press.scene(ep, ctx), T = tide.scene(et, ctx), L = loud.scene(eo, ctx), K = kyoto.scene(ek, ctx), N = noir.scene(en, ctx), sky = eo.querySelector('.lsky');
  ep.querySelector('.post').firstElementChild.removeAttribute('id'); ep.querySelector('.post form').inert = true;   // the letter and its form belong to Press
  eq.style.setProperty('--dot', '#2a564f'); let W = 1;

  function set(all, t, dt, rush) {
    let tone = {}, who = 'quiet'; const p = all / .572;   // the first four worlds share the first part
    // 1. one small dot
    const qp = span(p, 0, .1) * .12;
    if (show(eq, p < .1)) tone = Q.set(qp, t, dt, 0, { solo: true });
    // 2. inside the dot: a desk, a newspaper, a photograph you fall into
    if (show(ep, p > .02 && p < .335)) {
      const o = P.set(lerp(0, .262, span(p, .072, .27)), t, dt), d = Q.dot(); ep.style.clipPath = p < .1 ? `circle(${d.now}px at ${d.x}px ${d.y}px)` : 'none';
      if (p > .088) { tone = o; who = 'press'; }
    }
    // 4. the sea is already there, under the car, before it lands
    if (show(et, p > .565 && all < .495)) {
      const o = T.set(p < .64 ? lerp(.128, .165, span(p, .565, .64)) : lerp(.165, .575, span(p, .64, .868)), t, dt, rush * 1.4, { mute: .16, splash: span(p, .612, .622) * (1 - span(p, .625, .67)) * 2.6 });
      tone = o; who = 'tide';
    }
    // 3. the car drives in over the photograph, does its rounds, and flips into the water
    if (show(eo, p > .262 && p < .645)) {
      const enter = ease(span(p, .268, .315)), lp = lerp(0, .868, span(p, .30, .60)), edge = ease(span(p, .272, .318)) * 132, out = ease(span(p, .572, .598)), fall = span(p, .592, .632);
      const o = L.set(lp, t, dt, 0, { enter, sea: p > .57, fade: 1 - out, fall, drop: -fall * fall * 13, nose: -fall * .9 });
      sky.style.clipPath = edge < 131 ? `polygon(0 0,${edge}% 0,${edge - 30}% 100%,0 100%)` : 'none'; sky.style.opacity = 1 - out; eo.style.pointerEvents = p > .59 ? 'none' : '';
      if (p > .295 && p < .59) { tone = o; who = 'loud'; }
    }
    // 5. paper doors close over the water, then open on another morning
    if (show(ek, all > .47 && all < .804)) {
      const shut = span(all, .473, .493), o = K.set(shut < 1 ? 0 : lerp(.012, .776, span(all, .496, .79)), t, dt, 0, { shut });
      if (shut > .75) { who = 'kyoto'; tone = o || kyoto.tailTone; }
    }
    // 6. the dark around the mended bowl becomes a black page, and the board opens
    if (show(en, all > .785)) {
      en.style.opacity = ease(span(all, .786, .798)); const walk = lerp(.157, .565, span(all, .797, .925)), spin = ease(span(all, .925, .945));
      const o = N.set(spin < 1 ? walk : lerp(.81, 1, span(all, .945, 1)), t, dt, 0, spin < 1 ? { spin } : {}); en.style.pointerEvents = all < .79 ? 'none' : '';
      if (all > .792) { tone = o; who = 'noir'; }
    }
    dress(who); return tone;
  }
  return { set, resize(w, h) { W = w; [eq, ep, et, eo, ek, en].forEach(e => { e.style.display = ''; }); [Q, P, T, L, K, N].forEach(s => s.resize(w, h)); }, destroy() { [Q, P, T, L, K, N].forEach(s => s.destroy && s.destroy()); } };
}
