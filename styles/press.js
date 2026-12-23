/* PRESS. Six things paper can do: lie on a desk, hold a photograph, pop up, fly, roll through a press, and unfold into a letter. */
import { MOTTO, WHY, WORK, showing, HELPERS, PRODUCTS, STEPS, enquiry, clamp, lerp, ease, span, show, films } from './core.js';
import { WORDS } from './words.js';
const SHOW = showing('press'), T0 = WORDS.press;
export const fonts = ['600 60px "Caslon C"', '400 17px "Newsreader"'];
export const len = [1350, 1300];

const w = Object.fromEntries(WORK.map(x => [x.s, x]));
export function scene(el, { small }) {
  const today = new Date().toLocaleDateString('en-GB', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' });
  const slats = [...Array(2)].flatMap((_, k) => PRODUCTS.flatMap((p, i) => [`<a class="slat ${(i + k) % 2 ? '' : 'b'}" href="${p[2]}">${p[0]}</a>`, `<div class="slat ${(i + k) % 2 ? '' : 'b'}"><small>${p[1]}</small></div>`]));
  el.innerHTML = `
  <div class="pr desk"><article class="sheet"><div class="mast"><small>The daily paper of a small studio</small><b>SEVORA</b><span><i style="font-style:normal">${today}</i><i style="font-style:normal">${MOTTO}</i></span></div>
    <h1>AI helpers run café. Owner goes home</h1><p class="deck">Eight small helpers did the small jobs. The boss tapped “yes” three times.</p>
    <div class="photo"><video muted loop playsinline preload="none" poster="${w.tessera.img}" data-src="${w.tessera.vid}"></video></div>
    <div class="cols"><p>SEVORA makes AI helpers: computer programs that answer the phone, order the milk and file the bills, and ask the owner before anything big. It also makes websites people walk through, and products of its own.</p></div></article><p class="p-hint">Scroll to pick up the paper</p></div>
  <div class="pr reel"><video muted loop playsinline preload="none" poster="${w.tessera.img}" data-src="${w.tessera.vid}" aria-label="Tessera Heights website"></video><i class="dots"></i><h2>Good work should never go unseen.</h2></div>
  <div class="pr pop"><h2 class="ttl">Six things that stand up on their own</h2><div class="book"><div class="half l"></div><div class="half r"></div></div></div>
  <div class="pr sky"><h2>Helpers for hire</h2>${[`<div class="clip lead"><h3>Why we do this</h3><p>${WHY}</p></div>`, ...HELPERS.map(h => `<a class="clip" href="${h[0]}"><h3>${h[1]}</h3><p>${h[2]} <u>${h[3]}</u></p></a>`), `<div class="clip lead"><h3>From the editor</h3><p>Every big name was once a small name that kept going. So keep going. We’ll hold the pen.</p></div>`].join('')}<div class="plane"><i></i><i></i><i class="k"></i></div></div>
  <div class="pr mill"><div class="drum">${slats.join('')}</div></div>
  <div class="pr post"><div class="letter" id="talk">
    <div class="fold mid">${enquiry('press', 'Send it')}</div>
    <div class="flap top"><div class="fold"><h2>Tell us what you need</h2><p>${MOTTO}. Use your own words, and a person replies within one working day.</p></div><i class="back"></i></div>
    <div class="flap bot"><div class="fold"><b class="h" style="font-size:22px">How it works</b><ol>${STEPS.map(x => `<li>${x}</li>`).join('')}</ol><p class="ft"><a href="mailto:sevora.build@gmail.com">sevora.build@gmail.com</a><a href="https://wa.me/919849013025" target="_blank" rel="noopener">WhatsApp +91 98490 13025</a></p></div><i class="back"></i></div>
  </div></div>`;
  const [desk, reel, pop, sky, mill, post] = el.children, q = (s, r = el) => r.querySelector(s), qa = (s, r = el) => [...r.querySelectorAll(s)];
  const sheet = q('.sheet'), photo = q('.photo'), hint = q('.p-hint'), dots = q('.dots'), film = q('video', reel), cap = q('h2', reel);
  const book = q('.book'), halves = qa('.half'), ttl = q('.ttl');
  // cards standing on the pages: page, across, down
  const SPOT = [[0, .3, .3], [1, .7, .3], [0, .68, .62], [1, .32, .62], [0, .3, .97], [1, .7, .97]];
  const stands = SHOW.map((x, i) => { const a = document.createElement('a'); a.className = 'stand'; a.href = x.href; a.innerHTML = `<img src="${x.img}" alt=""><b>${x.n}</b>`; halves[SPOT[i][0]].append(a); return a; });
  const trees = [[0, .07, .46, 'pine-5', 1.5], [0, .5, .08, 'oak-7', 1.35], [1, .93, .46, 'maple-11', 1.4], [1, .5, .07, 'pine-5', 1.55], [0, .05, .8, 'birch-17', 1.25], [1, .96, .8, 'oak-23', 1.3]].map(([k, x, y, c, z]) => { const i = document.createElement('i'); i.className = 'tree'; i.style.backgroundImage = `url(media/press/${c}.webp)`; i._ = [x, y, z]; halves[k].append(i); return i; });
  const skyT = q('h2', sky), clips = qa('.clip'), plane = q('.plane'), wings = qa('.plane i'), drum = q('.drum'), sl = qa('.slat');
  const letter = q('.letter'), mid = q('.mid'), flaps = qa('.flap'), stop = films(el);
  let W = 1, H = 1, R = 300, ph = { x: 0, y: 0, k: 4 };

  function resize(a, b) {
    W = a; H = b; [desk, post].forEach(x => { x.style.display = ''; });
    const h = H - (small ? 118 : 116), pw = small ? Math.min(W - 24, h * .62) : Math.min(W * .46, h * .8, 640);
    el.style.setProperty('--w', pw + 'px'); el.style.setProperty('--h', Math.min(h, pw * (small ? 1.8 : 1.36)) + 'px');
    sheet.style.transform = 'none'; const s = sheet.getBoundingClientRect(), f = photo.getBoundingClientRect();
    ph = { x: f.left - s.left + f.width / 2, y: f.top - s.top + f.height / 2, k: Math.max(W / f.width, H / f.height) * 1.02 }; ph.dx = W / 2 - (f.left + f.width / 2 - el.getBoundingClientRect().left); ph.dy = H / 2 - (f.top + f.height / 2 - el.getBoundingClientRect().top);
    sheet.style.transformOrigin = `${ph.x}px ${ph.y}px`;
    const bw = small ? W * 1.02 : Math.min(W * .68, H * 1.2), bh = bw * (small ? 1.15 : .66), cw = bw * (small ? .29 : .19);
    book.style.setProperty('--bw', bw + 'px'); book.style.setProperty('--bh', bh + 'px'); book.style.setProperty('--cw', cw + 'px');
    stands.forEach((c, i) => { c.style.left = SPOT[i][1] * bw / 2 - cw / 2 + 'px'; c.style.bottom = bh * (1 - SPOT[i][2]) + 'px'; });
    trees.forEach(t => { const z = cw * .6 * t._[2]; t.style.cssText += `;left:${t._[0] * bw / 2 - z / 2}px;bottom:${bh * (1 - t._[1])}px;width:${z}px;height:${z * 1.5}px`; });
    const cl = Math.min(W * .78, H * .62, 520); sky.style.setProperty('--cl', cl + 'px'); sky.style.perspective = '900px';
    pop.style.perspective = small ? '760px' : '1700px'; R = small ? Math.min(H * .42, W * .68) : H * .52; const dh = 2 * R * Math.tan(Math.PI / sl.length); drum.style.setProperty('--dh', dh + 'px'); drum.style.setProperty('--dw', Math.max(W * 1.5, 700) + 'px');
    sl.forEach((x, i) => { x.style.transform = `rotateX(${-i * 360 / sl.length}deg) translateZ(${R}px)`; });
    const L = [.2, .46, .34].map(v => v * Math.min(h - 10, small ? 720 : 700)), lw = small ? W - 28 : Math.min(620, W * .6), lh = L[0] + L[1] + L[2];
    letter.style.cssText = `--w:${lw}px;--h:${lh}px`; mid.style.top = L[0] + 'px'; mid.style.height = L[1] + 'px';
    flaps.forEach((x, i) => { const hh = L[i * 2]; x.style.cssText = `position:absolute;left:0;right:0;height:${hh}px;top:${i ? L[0] + L[1] : 0}px;transform-origin:50% ${i ? 0 : 100}%;transform-style:preserve-3d`; x.children[0].style.height = x.children[1].style.height = hh + 'px'; x.children[1].style.transform = 'rotateX(180deg)'; });
  }

  const A = [0, .12, .27, .47, .69, .86, 1];
  function set(p, t) {
    let bar = '#f6dccb', c = '#f6dccb', i = '#1c1719';
    const zoom = ease(span(p, .1, .17));
    if (show(desk, p < .172)) { // pick up the paper, then fall into the photograph
      const flat = 1 - ease(span(p, .008, .075)), k = Math.pow(ph.k, zoom);
      sheet.style.transform = `translate3d(${ph.dx * zoom}px,${ph.dy * zoom + flat * H * .02}px,${-flat * (small ? 380 : 60)}px) rotateX(${flat * 52 + Math.sin(t) * .6 * (1 - zoom)}deg) rotateZ(${flat * -13}deg) scale(${k})`;
      hint.style.opacity = 1 - span(p, 0, .02);
    }
    if (show(reel, p > .155 && p < .33)) { // ink dots melt into colour, then the film shrinks to a card in the book
      const inn = span(p, .155, .172), melt = span(p, .165, .215), out = ease(span(p, .272, .326));
      if (reel.style.zIndex !== '3' && photo.firstElementChild.currentTime) film.currentTime = photo.firstElementChild.currentTime; reel.style.zIndex = 3; reel.style.opacity = inn;
      dots.style.backgroundSize = `${lerp(small ? 7 : 10, 60, melt * melt)}px ${lerp(small ? 7 : 10, 60, melt * melt)}px`; dots.style.opacity = (1 - melt) * .85;
      film.style.transform = `scale(${1.12 - span(p, .16, .3) * .12})`; film.style.filter = `saturate(${melt}) contrast(${1.25 - melt * .25})`;
      cap.style.opacity = Math.min(span(p, .205, .225), 1 - span(p, .262, .275)); cap.style.transform = `translateY(${(1 - ease(span(p, .205, .235))) * 40}px)`;
      const cw = parseFloat(book.style.getPropertyValue('--cw')) || 200; reel.style.transform = `translateY(${out * H * .12}px) scale(${lerp(1, cw / W * 1.1, out)},${lerp(1, cw * .69 / H * 1.1, out)})`; if (out > .8) reel.style.opacity = 1 - span(out, .8, 1);
      bar = '#fff';
    } else reel.style.transform = '';
    if (show(pop, p > .268 && p < .492)) { // the pop-up book
      const u = span(p, .272, .47), open = ease(span(u, .02, .2)), shut = ease(span(u, .86, 1)), o = open * (1 - shut);
      book.style.transform = `translateY(${(1 - ease(span(u, 0, .16))) * H * .5}px) translateZ(${-120 + Math.sin(u * Math.PI) * (small ? 90 : 200)}px) rotateX(${lerp(66, small ? 50 : 54, Math.sin(u * Math.PI))}deg) rotateZ(${lerp(-24, 20, u)}deg)`;
      halves[0].style.transform = `rotateY(${(1 - o) * 178}deg)`;
      stands.forEach((c, n) => { const k = ease(span(u, .16 + n * .055, .3 + n * .055)) * (1 - ease(span(u, .8, .9))), over = Math.sin(k * Math.PI) * 14; c.style.transform = `rotateX(${-90 * k - over}deg)`; c.style.opacity = o > .4 ? 1 : 0; });
      trees.forEach((c, n) => { const k = ease(span(u, .12 + n * .04, .26 + n * .04)) * (1 - ease(span(u, .8, .9))); c.style.transform = `rotateX(${-90 * k}deg) scaleY(${.2 + k * .8})`; c.style.opacity = o > .4 ? 1 : 0; });
      ttl.style.opacity = Math.min(span(u, .1, .2), 1 - span(u, .8, .9)); pop.style.opacity = 1; bar = '#1c1719'; c = '#1c1719'; i = '#f6dccb';
    }
    if (show(sky, p > .455 && p < .70)) { // the book folds into a plane and flies through the job ads
      const u = span(p, .47, .69), wipe = ease(span(p, .455, .485)); sky.style.zIndex = 2; sky.style.clipPath = wipe < 1 ? `polygon(${100 - wipe * 135}% 100%,${135 - wipe * 135}% 0,100% 0,100% 100%)` : 'none';
      const cam = u * (clips.length * 760 + 900) - 200; skyT.style.transform = `translateZ(${cam * .8 - 500}px)`; skyT.style.opacity = Math.min(1, 1 - span(cam, 500, 1150));
      clips.forEach((x, n) => { const z = cam - 900 - n * 760; if (!show(x, z > -3000 && z < 620)) return; const s = n % 2 ? 1 : -1, near = span(z, -1500, 0); x.style.transform = `translate3d(${s * W * lerp(.42, small ? .03 : .17, near) + s * Math.max(0, z) * 1.5}px,${Math.sin(n * 2.4) * H * .16 * (1 - near * .6) + Math.sin(t * 1.3 + n) * 8}px,${z}px) rotateZ(${s * lerp(26, 3, near) + s * Math.max(0, z) * .05}deg) rotateY(${s * -lerp(60, 6, near)}deg)`; x.style.opacity = Math.min(span(z, -3000, -2200), 1 - span(z, 380, 600)); x.style.zIndex = 20 - n; });
      const a = u * 9, x = Math.sin(a) * W * .3, dive = ease(span(u, .9, 1)); plane.style.zIndex = 40;
      plane.style.transform = `translate3d(${x * (1 - dive)}px,${H * .27 + Math.cos(a * 1.3) * H * .07 - dive * H * .3}px,${120 + dive * 700}px) rotateX(${52 + Math.sin(a * 1.3) * 12}deg) rotateZ(${Math.cos(a) * 26}deg) rotateY(${Math.cos(a) * 34}deg) scale(${small ? .55 : .85})`;
      const flap = 16 + Math.sin(t * 5) * 5; wings[0].style.transform = `rotateY(${flap}deg)`; wings[1].style.transform = `rotateY(${-flap}deg)`; wings[2].style.transform = 'rotateY(82deg)';
    }
    if (show(mill, p > .672 && p < .885)) { // the drum rolls out our own products
      const u = span(p, .69, .87), inn = ease(span(p, .672, .705)), out = ease(span(p, .855, .885)); mill.style.zIndex = 4; mill.style.clipPath = inn < 1 ? `inset(${50 - inn * 50}% 0)` : 'none'; mill.style.opacity = 1 - out;
      const n = sl.length, k = u * 8, i0 = Math.floor(k), turn = (i0 + ease(span(k - i0, .45, 1))) * 360 / n; // it clicks round, one line at a time
      drum.style.transform = `translateZ(${-R * (small ? 1.05 : .85) + out * 900}px) rotateZ(${lerp(-7, 5, u)}deg) rotateX(${turn - 11}deg)`;
    }
    if (show(post, p > .852)) { // the letter
      const u = span(p, .86, .97), up = ease(span(u, 0, .4)); post.style.zIndex = 3;
      letter.style.transform = `translateY(${(1 - up) * H * .8}px) rotateX(${(1 - up) * -40}deg) rotateZ(${(1 - ease(span(u, .1, .7))) * -10}deg)`;
      flaps[1].style.transform = `rotateX(${(1 - ease(span(u, .35, .75))) * 178}deg) translateZ(.5px)`; flaps[0].style.transform = `rotateX(${(1 - ease(span(u, .55, .98))) * -178}deg) translateZ(1px)`;
      mid.inert = u < .8;
    }
    return { bar, ctabg: c, ctaink: i };
  }
  return { set, resize, destroy: stop };
}
