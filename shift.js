/* 3D screen shifts for the golden home page.
   The page, its words and its particles stay as they were. This adds rooms behind some chapters,
   and turns the whole screen in 3D as you scroll from one chapter to the next. */
(() => {
  const world = document.getElementById('world'); if (!world || !document.getElementById('intro')) return;
  const calm = matchMedia('(prefers-reduced-motion:reduce)').matches, small = innerWidth < 760;
  // chapter: [room, how the screen changes when you arrive]. No room means the original particles.
  const PLAN = { intro: [], hero: [], simple: ['hex', 'close'], origin: ['', 'hole'], belief: ['gold', 'cube'], doors: ['hall', 'blinds'], products: ['', 'doors'], agents: ['hex', 'flaps'], teams: ['hex', ''], work: ['gallery', 'cube'], styles: ['', 'doors'], approach: ['stairs', 'iris'], horizon: ['', 'hole'], contact: ['', ''] };
  const SHADE = { hex: 'linear-gradient(#0b0a0966,#0b0a0940 40%,#0b0a0973)', hall: 'linear-gradient(#0b0a0959,#0b0a0933 45%,#0b0a0980)', gallery: 'linear-gradient(#0b0a0973,#0b0a0959)', stairs: 'linear-gradient(#0b0a0966,#0b0a094d 40%,#0b0a0999)', gold: 'linear-gradient(#ffe3ad33,#ffdd9e26)' };
  const secs = [...document.querySelectorAll('main>section')].map((el) => { const id = el.id || 'teams', [room = '', kind = ''] = PLAN[id] || []; return { el, id, room, kind, top: 0, h: 0 }; });
  const box = document.createElement('div'); box.id = 'rooms'; box.setAttribute('aria-hidden', 'true'); world.after(box);
  const el = (c, p, s = '') => { const d = document.createElement('div'); d.className = c; d.style.cssText = s; p.append(d); return d; };
  const arts = [], src = (r) => `media/rooms/${r}${small ? '-m' : ''}.webp`, paint = (d, r) => { if (!r) return null; const a = el('art', d, `background-image:${SHADE[r]},url(${src(r)})`); arts.push(a); return a; };
  const rooms = {}; for (const r of ['hex', 'gold', 'hall', 'gallery', 'stairs']) { rooms[r] = el('rm', box); rooms[r].style.overflow = 'hidden'; }
  const ready = new Set(), need = (r) => { if (!r || ready.has(r)) return; ready.add(r); const i = new Image(); i.onload = () => { if (!rooms[r].firstChild) paint(rooms[r], r); }; i.src = src(r); };
  const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x)), ease = (x) => { x = clamp(x); return x * x * (3 - 2 * x); };
  const hex = (r) => { const p = []; for (let k = 0; k < 6; k++) { const a = k * Math.PI / 3; p.push(`calc(50% + ${(r * Math.sin(a)).toFixed(2)}vmax) calc(50% - ${(r * Math.cos(a)).toFixed(2)}vmax)`); } return p; };
  const hole = (r) => `polygon(evenodd,0 0,100% 0,100% 100%,0 100%,0 0,${[...hex(r), hex(r)[0]].join(',')})`;

  // a strip of a room: it shows exactly the part of the picture that belongs at that place on the screen
  const strip = (pn, r, x, y, back, axis) => { const f = el('', pn, back ? `transform:rotate${axis}(180deg)` : ''); if (r) { const v = el('full', f, `left:${-x}vw;top:calc(var(--vh)*${-y})`); paint(v, r); } const s = el('sh', f); if (!r) s.remove(); return r ? s : null; };
  const MAKE = {
    // two heavy doors: they open on the next room, or swing shut and become it
    doors(k, A, B, shut, tall) { const r = shut ? B : A, under = shut ? null : B, u = under ? el('pn', k) : null; if (u) paint(el('full', el('', u)), under); const g = el('gl', k), ax = tall ? 'X' : 'Y';
      const d = [0, 1].map((i) => { const p = el('pn', k, tall ? `height:50%;${i ? 'top:50%;bottom:auto' : 'bottom:auto'};transform-origin:50% ${i ? 100 : 0}%` : `width:50%;${i ? 'left:50%;right:auto' : 'right:auto'};transform-origin:${i ? 100 : 0}% 50%`); const sh = strip(p, r, tall ? 0 : i * 50, tall ? i * 50 : 0); el('ed', p, tall ? `left:0;right:0;height:3px;${i ? 'top:0' : 'bottom:0'}` : `top:0;bottom:0;width:3px;${i ? 'left:0' : 'right:0'}`); return [p, sh]; });
      return (e) => { const o = shut ? 1 - e : e, a = ease(o) * 112; d.forEach(([p, sh], i) => { p.style.transform = `rotate${ax}(${(i ? 1 : -1) * (tall ? 1 : -1) * a}deg)`; if (sh) sh.style.opacity = Math.min(.75, o * 1.1); p.style.visibility = a > 100 ? 'hidden' : 'inherit'; }); g.style.opacity = Math.sin(Math.PI * clamp(o * 1.15)); if (u) u.style.transform = `translateZ(${-420 * (1 - ease(o))}px)`; }; },
    close(k, A, B) { return MAKE.doors(k, A, B, true); },
    lift(k, A, B) { return MAKE.doors(k, A, B, false, true); },
    drop(k, A, B) { return MAKE.doors(k, A, B, true, true); },
    // the room rolls upward like the side of a cube
    cube(k, A, B) { const a = el('pn', k), b = el('pn', k), sa = strip(a, A, 0, 0), sb = strip(b, B, 0, 0), ed = el('ed', b, 'left:0;right:0;top:0;height:3px');
      return (e) => { const H = innerHeight / 2, t = ease(e) * 90, z = Math.sin(Math.PI * e) * 260; a.style.transform = `translateZ(${-H - z}px) rotateX(${t}deg) translateZ(${H}px)`; b.style.transform = `translateZ(${-H - z}px) rotateX(${t - 90}deg) translateZ(${H}px)`; if (sa) sa.style.opacity = ease(e) * .8; if (sb) sb.style.opacity = (1 - ease(e)) * .8; ed.style.opacity = Math.sin(Math.PI * e); }; },
    // tall slats turn one after another, the next room is on their backs
    blinds(k, A, B) { const n = small ? 4 : 9, s = []; for (let i = 0; i < n; i++) { const p = el('pn', k, `left:${i / n * 100}%;right:auto;width:${100 / n + .05}%`); s.push([p, strip(p, A, i / n * 100, 0), strip(p, B, i / n * 100, 0, 1, 'Y')]); }
      return (e) => s.forEach(([p, a, b], i) => { const q = ease((e * 1.55 - i / n * .55)), t = q * 180; p.style.transform = `translateZ(${-Math.sin(Math.PI * q) * 160}px) rotateY(${t}deg)`; const d = Math.sin(Math.PI * q) * .7; if (a) a.style.opacity = d; if (b) b.style.opacity = d; }); },
    // wide flaps drop like an old station board
    flaps(k, A, B) { const n = small ? 5 : 7, s = []; for (let i = 0; i < n; i++) { const p = el('pn', k, `top:${i / n * 100}%;bottom:auto;height:${100 / n + .05}%`); s.push([p, strip(p, A, 0, i / n * 100), strip(p, B, 0, i / n * 100, 1, 'X')]); }
      return (e) => s.forEach(([p, a, b], i) => { const q = ease((e * 1.6 - (n - 1 - i) / n * .6)), t = q * 180; p.style.transform = `translateZ(${-Math.sin(Math.PI * q) * 120}px) rotateX(${t}deg)`; const d = Math.sin(Math.PI * q) * .7; if (a) a.style.opacity = d; if (b) b.style.opacity = d; }); },
    // the SEVORA hexagon opens: onto the next room, or back out to the golden dust
    iris(k, A, B) { if (A) paint(el('full', k), A); const rim = el('ed', k, 'inset:0'), b = el('full', k), z = paint(b, B); return (e) => { const r = Math.pow(ease(e), 1.5) * 78; rim.style.clipPath = `polygon(${hex(r + .5 + r * .012).join(',')})`; b.style.clipPath = `polygon(${hex(r).join(',')})`; rim.style.opacity = e > 0 ? 1 : 0; if (z) z.style.scale = 1.5 - .5 * ease(e); }; },
    hole(k, A) { const rim = el('ed', k, 'inset:0'), a = el('full', k), z = paint(a, A); return (e) => { const r = Math.pow(ease(e), 1.5) * 78; a.style.clipPath = hole(r + .5 + r * .012); rim.style.clipPath = `polygon(evenodd,${[...hex(r + .6 + r * .014), hex(r + .6 + r * .014)[0], ...hex(r), hex(r)[0]].join(',')})`; if (z) z.style.scale = 1 + .5 * ease(e); }; },
  };
  const LIGHT = { hole: 'lift', iris: 'drop' }, kindOf = (s) => (small && LIGHT[s.kind]) || s.kind;
  const kits = new Map(), kit = (i) => { if (kits.has(i)) return kits.get(i); const A = secs[i - 1].room, B = secs[i].room, d = el('kit', box), q = { d, go: (MAKE[kindOf(secs[i])] || MAKE.cube)(d, A, B), need: [A, B] }; kits.set(i, q); return q; };

  let vh = innerHeight; const measure = () => { vh = small ? box.offsetHeight : innerHeight; document.documentElement.style.setProperty('--vh', box.offsetHeight / 100 + 'px'); for (const s of secs) { let y = 0, n = s.el; while (n) { y += n.offsetTop; n = n.offsetParent; } s.top = y; s.h = s.el.offsetHeight; } };
  new ResizeObserver(measure).observe(document.querySelector('main')); addEventListener('resize', measure); addEventListener('load', measure); measure();
  let on = [], mx = 0, my = 0, sx = 0, sy = 0, ly = -1; if (!calm && matchMedia('(pointer:fine)').matches) addEventListener('pointermove', (e) => { mx = e.clientX / innerWidth - .5; my = e.clientY / innerHeight - .5; }, { passive: true });
  // the page's dark edges help light words on black; on the gold screen they only make mud, so they step aside
  const vig = document.querySelector('.vig'), bright = (r) => (r === 'gold' ? 1 : 0);
  const show = (list) => { for (const d of on) if (!list.includes(d)) d.classList.remove('on'); for (const d of list) d.classList.add('on'); on = list; };
  // Only a heading or a short block leans with the screen. Leaning a whole chapter makes one enormous layer,
  // and an iPhone answers that by dropping the cards and freezing.
  const SKIP = new Set(['origin', 'horizon', 'intro']), fits = (n) => n && n.offsetHeight && n.offsetHeight < vh * 1.25 && !n.matches('.reveal,.spin-run,.hs-run,.spin-pin,.hs-pin') && !n.querySelector('.spin-run,.hs-run');
  const pick = () => { for (const s of secs) { s.head = s.tail = null; if (SKIP.has(s.id)) continue; const w = s.el.querySelector('.wrap'); if (!w) continue; if (fits(w)) { s.head = s.tail = w; continue; } const c = [...w.children].filter((n) => n.offsetHeight); if (fits(c[0])) s.head = c[0]; if (fits(c[c.length - 1])) s.tail = c[c.length - 1]; } };
  pick(); addEventListener('load', pick); setTimeout(pick, 2600);
  const lean = (n, k, way) => { const a = ease(k), t = a > .001 ? `perspective(1300px) translateZ(${(-170 * a).toFixed(1)}px) rotateX(${(way * (small ? 18 : 34) * a).toFixed(2)}deg)` : ''; if (n._t === t) return; n._t = t; n.style.transform = t; n.style.transformOrigin = way < 0 ? '50% 0' : '50% 100%'; n.style.opacity = way > 0 && a > .001 ? (1 - .75 * a).toFixed(3) : ''; };
  function frame() {
    requestAnimationFrame(frame); const y = scrollY; sx += (mx - sx) * .05; sy += (my - sy) * .05; if (y === ly && Math.abs(mx - sx) + Math.abs(my - sy) < .002) return; const moved = y !== ly; ly = y;
    let i = 0; while (i < secs.length - 1 && secs[i + 1].top <= y + 1) i++; // the chapter that owns the top of the screen
    const nx = secs[i + 1], e = nx ? clamp(1 - (nx.top - y) / vh) : 0; if (moved) { need(secs[i].room); need(nx?.room); need(secs[i + 2]?.room); if (nx && e > 0 === false && nx.top - y < vh * 2 && nx.room !== secs[i].room && nx.kind && !calm) kit(i + 1); }
    if (calm) show([rooms[e > .5 && nx ? nx.room : secs[i].room]].filter(Boolean));
    else if (nx && e > 0 && e < 1 && nx.room !== secs[i].room && nx.kind) { const q = kit(i + 1); q.go(clamp((e - .1) / .82)); show([q.d]); }
    else show([rooms[(e >= 1 && nx ? nx : secs[i]).room]].filter(Boolean));
    window.SEV_COVER = on.length === 1 && on[0].classList.contains('rm') && !!on[0].firstChild;
    if (vig) vig.style.opacity = 1 - (bright(secs[i].room) * (1 - e) + (nx ? bright(nx.room) * e : 0));
    if (calm) return;
    const p = clamp((y - secs[i].top) / Math.max(1, secs[i].h)), tr = `translate3d(${(-sx * 26).toFixed(1)}px,${(-sy * 16).toFixed(1)}px,0) scale(${(1.02 + p * .05).toFixed(4)})`, cur = rooms[secs[i].room]?.firstChild; if (cur) cur.style.transform = tr;
    if (!moved) return; // the words lean with the screen, then stand still to be read
    for (let j = Math.max(0, i - 1); j <= Math.min(secs.length - 1, i + 1); j++) { const s = secs[j]; if (s.head) lean(s.head, clamp((s.top - y) / vh * 1.12 - .12), -1); if (s.tail && s.tail !== s.head) lean(s.tail, clamp((y + vh - s.top - s.h) / vh * 1.15 - .15), 1); else if (s.tail && y > s.top) lean(s.tail, clamp((y + vh - s.top - s.h) / vh * 1.15 - .15), 1); }
  }
  requestAnimationFrame(frame);
})();

/* Hold still. The name scene, the cards, the websites and the earth all rely on position:sticky.
   Inside some apps the page gets wrapped in a way that switches sticky off, and those scenes then slide away and leave an empty room.
   This watches for that. If a scene is not where it should be, it holds every scene in place itself. */
(() => {
  const pins = [...document.querySelectorAll('.o-pin,.earth-pin,.spin-pin,.hs-pin')]; if (!pins.length) return; let broken = false, misses = 0, tick = 0;
  const want = (e) => parseFloat(e.style.top) || 0, off = (e) => e.style.position === 'relative' || getComputedStyle(e).position === 'relative';
  function check() {
    for (const e of pins) { const r = e.parentElement.getBoundingClientRect(), w = want(e), h = e.offsetHeight; if (r.top > w - 12 || r.bottom < w + h + 12 || r.height - h < 24 || off(e)) continue; if (Math.abs(e.getBoundingClientRect().top - w) > 6) { if (++misses > 1) { broken = true; hold(); } } else misses = 0; return; }
  }
  function hold() {
    for (const e of pins) { const run = e.parentElement, r = run.getBoundingClientRect(); if (r.bottom < -innerHeight * 2 || r.top > innerHeight * 3) continue; const w = want(e), h = e.offsetHeight, live = e.style.position !== 'relative' && r.height - h > 24, s = !live || r.top > w ? '' : r.bottom < w + h ? 'hold-end' : 'hold-on';
      if (s === 'hold-on') { const l = r.left.toFixed(1) + 'px', x = r.width.toFixed(1) + 'px'; if (e._l !== l) e.style.setProperty('--hl', e._l = l); if (e._x !== x) e.style.setProperty('--hw', e._x = x); }
      if (e._h !== s) { e.classList.remove('hold-on', 'hold-end'); if (s) e.classList.add(s); e._h = s; } }
  }
  const run = () => { tick = 0; broken ? hold() : check(); }; addEventListener('scroll', () => { if (!tick) tick = requestAnimationFrame(run); }, { passive: true }); addEventListener('resize', () => broken && hold());
})();
