/* SEVORA scroll reel: plays a filmed camera move as you scroll. Used by Business Autopilot and Decision Desk.
   <div class="film" data-reel="autopilot" data-n="120" data-fit=".7">. If a frame isn't here yet, the nearest one is shown. */
(() => {
  const box = document.querySelector('[data-reel]'); if (!box || window.SEV_APP) return;
  const cv = box.querySelector('canvas'), g = cv.getContext('2d'), stage = box.querySelector('.stage3d'), chs = [...box.querySelectorAll('.ch3d')], marks = [...box.querySelectorAll('[data-at]')], bar = box.querySelector('.bar3d i');
  const RM = matchMedia('(prefers-reduced-motion:reduce)').matches, SMALL = innerWidth < 820, N = +box.dataset.n, FIT = +box.dataset.fit || .7, img = new Array(N), clamp = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v));
  const PACK = window.REEL && window.REEL.map(b => URL.createObjectURL(new Blob([Uint8Array.from(atob(b), c => c.charCodeAt(0))], { type: 'image/webp' })));
  const src = i => PACK ? PACK[i] : `reel/${box.dataset.reel}/${String(i + 1).padStart(3, '0')}.webp`;
  let W = 0, H = 0, p = 0, goal = 0, vis = true, dirty = true, hold = false, last = 0;
  box.classList.add('on'); if (RM) box.classList.add('still');
  /* load a rough version of the whole film first, then fill the gaps */
  const order = [0], step = SMALL ? 2 : 1; for (const k of [16, 8, 4, 2, 1]) if (k >= step) for (let i = 0; i < N; i += k) if (!order.includes(i)) order.push(i);
  let q = 0; const next = () => { if (q >= (RM ? 1 : order.length)) return; const i = order[q++], im = new Image(); im.decoding = 'async'; im.onload = () => { (im.decode ? im.decode().catch(() => { }) : Promise.resolve()).then(() => { img[i] = im; dirty = true; next() }) }; im.onerror = next; im.src = src(i) };
  for (let k = 0; k < 6; k++) next();
  const near = i => { for (let d = 0; d < N; d++) { if (img[i - d]) return i - d; if (img[i + d]) return i + d } return -1 };
  function size() { const w = stage.clientWidth, h = stage.clientHeight; if (w === W && Math.abs(h - H) < 90 && W) return; W = w; H = h; const r = Math.min(devicePixelRatio || 1, 1.5); cv.width = w * r; cv.height = h * r; g.setTransform(r, 0, 0, r, 0, 0); dirty = true }
  function read() { const r = box.getBoundingClientRect(); goal = RM ? 0 : clamp(-r.top / Math.max(1, r.height - stage.clientHeight)); vis = r.bottom > 0 && r.top < innerHeight }
  function place() { const tall = W < H * .9, s = tall ? H * FIT / 720 : Math.max(W / 1280, H / 720), w = 1280 * s, h = 720 * s; return { s, w, h, x: (W - w) / 2, y: tall ? 0 : (H - h) / 2, tall } }
  function draw() {
    const f = p * (N - 1), a = Math.floor(f / step) * step, i = near(a), b = Math.min(N - 1, a + step), o = place(); g.fillStyle = '#0b0a09'; g.fillRect(0, 0, W, H);
    if (i >= 0) { g.globalAlpha = 1; g.drawImage(img[i], o.x, o.y, o.w, o.h); if (i === a && img[b] && b !== a) { g.globalAlpha = (f - a) / step; g.drawImage(img[b], o.x, o.y, o.w, o.h); g.globalAlpha = 1 } }
    if (o.tall) { const l = g.createLinearGradient(0, o.h * .66, 0, o.h + 1); l.addColorStop(0, 'rgba(11,10,9,0)'); l.addColorStop(1, '#0b0a09'); g.fillStyle = l; g.fillRect(0, o.h * .66, W, H) }
    chs.forEach(c => { const f0 = +c.dataset.a, e = +c.dataset.b, k = Math.min(f0 <= 0 ? 1 : clamp((p - f0) / .035), e >= 1 ? 1 : clamp((e - p) / .035)); c.style.opacity = k; c.style.transform = `translateY(${(1 - k) * (p < (f0 + e) / 2 ? 26 : -26)}px)`; c.style.visibility = k < .02 ? 'hidden' : '' });
    /* data-at="p,x,y,width; p,x,y,width": a label that stays stuck to something in the film */
    marks.forEach(m => { const K = m._k = m._k || m.dataset.at.split(';').map(z => z.split(',').map(Number)), A = K[0], B = K[K.length - 1], k = clamp((p - A[0]) / .04) * (B[0] >= 1 ? 1 : clamp((B[0] - p) / .04)); m.style.opacity = k; if (!k) return; const u = clamp((p - A[0]) / (B[0] - A[0])), at = n => A[n] + (B[n] - A[n]) * u; const card = m.classList.contains('oncard'); let x = o.x + at(1) * o.w, y = o.y + at(2) * o.h; if (card) { const w = at(3) * o.w; m.style.width = w + 'px'; m.style.fontSize = Math.max(10, w * .13) + 'px'; m.style.transform = `translate(${x}px,${y}px) translate(-50%,-50%)` } else { x = clamp(x, 0, W - 34 - m.offsetWidth); m.style.transform = `translate(${x}px,${clamp(y, 84, H - 60)}px)` } });
    if (box.dataset.clear) box.style.setProperty('--sc', 1 - clamp((p - .7) / .06));
    if (bar) bar.style.transform = `scaleX(${p})`;
  }
  addEventListener('scroll', read, { passive: true }); addEventListener('resize', () => { size(); read() });
  size(); read(); p = goal;
  (function loop(now) { requestAnimationFrame(loop); if (hold || !vis || document.hidden) return; const dt = Math.min(.05, (now - last) / 1000 || 0); last = now; if (Math.abs(goal - p) > .0002) { p += (goal - p) * (1 - Math.exp(-dt * 8)); dirty = true } if (dirty) { dirty = false; draw() } })(0);
  window.__film = { set(x) { hold = true; p = x; size(); draw() }, loaded: () => img.filter(Boolean).length };
})();
