/* SEVORA scroll-film helpers, shared by every demo in /work.

   1. Frame cache. A scroll film stalls when the browser has to decode a frame at the moment it is drawn. This keeps
      a small window of frames around the one on screen already decoded (createImageBitmap, off the main thread)
      and draws from it. It only decodes frames the page itself has downloaded, read back from the browser cache:
      it never asks for extra files, so phones that load fewer frames still load fewer frames. Memory stays bounded; if anything is unsupported, drawing works as before.

   2. Chapter gate. SevFrames.gate({...}) holds the page still behind a small "% ready" pill until the first chapter
      of the film is downloaded and decoded, so the first scroll is never a stutter through half-loaded frames.
      It never traps anyone: it opens after a timeout, is skipped for reduced motion, and is skipped when the visitor
      arrives part-way down the page. */
(() => {
  const touch = matchMedia('(pointer:coarse)').matches;
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* ---------------- 1. frame cache ---------------- */
  const re = /^(.*?)(\d{3})(\.(?:webp|jpe?g|png|avif))(\?.*)?$/i;
  const known = new Map();                  // frame url -> the <img> the page created for it
  // Phones only: measured on a 4x-slowed phone it cut janky frames by 50-70%; on laptops the browser decodes
  // fast enough by itself and the extra decoding work made scrolling worse, so laptops draw directly.
  if (window.createImageBitmap && touch) {
    const MAX = 24, AHEAD = 6;
    const desc = Object.getOwnPropertyDescriptor(HTMLImageElement.prototype, 'src');
    if (desc && desc.set) {
      Object.defineProperty(HTMLImageElement.prototype, 'src', {
        configurable: true, enumerable: desc.enumerable,
        get() { return desc.get.call(this); },
        set(v) { desc.set.call(this, v); try { const u = desc.get.call(this); if (re.test(u)) known.set(u, this); } catch (e) {} }
      });
    }
    const ready = new Map(), pending = new Set();
    function want(url) {
      if (ready.has(url) || pending.has(url)) return;
      const img = known.get(url);
      if (!img || !img.complete || !img.naturalWidth) return;   // not downloaded by the page (yet): nothing to do
      pending.add(url);
      // decode from the file the page already downloaded (force-cache: no new request), off the main thread
      fetch(url, { cache: 'force-cache' }).then(r => r.ok ? r.blob() : Promise.reject(r.status)).then(b => createImageBitmap(b)).then(bm => {
        pending.delete(url); ready.set(url, bm);
        while (ready.size > MAX) { const [k, v] = ready.entries().next().value; ready.delete(k); v.close && v.close(); }
      }).catch(() => pending.delete(url));
    }
    const draw = CanvasRenderingContext2D.prototype.drawImage;
    CanvasRenderingContext2D.prototype.drawImage = function (img, ...rest) {
      if (img && img.tagName === 'IMG') {
        const src = img.currentSrc || img.src, m = src && re.exec(src);
        if (m) {
          const n = +m[2], w = m[2].length;
          for (let d = 1; d <= AHEAD; d++) {
            want(m[1] + String(n + d).padStart(w, '0') + m[3]);
            if (n - d >= 1) want(m[1] + String(n - d).padStart(w, '0') + m[3]);
          }
          const bm = ready.get(src);
          if (bm) { ready.delete(src); ready.set(src, bm); return draw.call(this, bm, ...rest); }
          want(src);
        }
      }
      return draw.call(this, img, ...rest);
    };
  }

  /* ---------------- 2. chapter gate ---------------- */
  // o.ready(): 0..1, how much of chapter 1 is downloaded.  o.images(): the chapter-1 <img>s to decode before opening.
  // o.label: pill text.  o.quiet: the page shows its own % (no pill, only the hold).  o.timeout: ms before it opens anyway (default 6 s: a hold must never feel like a broken page).
  function gate(o) {
    if (reduce || scrollY > innerHeight * 0.5 || (location.hash && location.hash.length > 1)) return;
    if (o.ready() >= 1) return;
    const css = document.createElement('style');
    css.textContent = 'html.sev-hold,html.sev-hold body{overflow:hidden!important;overscroll-behavior:none}' +
      '.sev-gate{position:fixed;left:50%;bottom:calc(22px + env(safe-area-inset-bottom));transform:translateX(-50%);z-index:2147483000;' +
      'display:flex;flex-direction:column;gap:7px;min-width:210px;padding:11px 16px 12px;border-radius:999px;background:rgba(12,12,12,.78);' +
      'color:#f4f1ea;font:500 12px/1.2 system-ui,-apple-system,"Segoe UI",sans-serif;letter-spacing:.04em;text-align:center;' +
      'box-shadow:0 10px 30px -12px rgba(0,0,0,.6);transition:opacity .45s ease,transform .45s ease;pointer-events:none}' +
      '.sev-gate i{display:block;height:2px;border-radius:2px;background:rgba(255,255,255,.18);overflow:hidden}' +
      '.sev-gate i b{display:block;height:100%;width:0;background:#f4f1ea;transition:width .25s ease}' +
      '.sev-gate.out{opacity:0;transform:translate(-50%,8px)}';
    document.head.appendChild(css);
    const root = document.documentElement;
    root.classList.add('sev-hold');
    const keys = new Set([' ', 'Spacebar', 'PageDown', 'PageUp', 'ArrowDown', 'ArrowUp', 'End', 'Home']);
    const stop = e => { if (e.type !== 'keydown' || (keys.has(e.key) && !(e.target.closest && e.target.closest('input,textarea,select')))) e.preventDefault(); };
    const opts = { passive: false };
    addEventListener('wheel', stop, opts); addEventListener('touchmove', stop, opts); addEventListener('keydown', stop, opts);
    let pill = null, bar = null, txt = null;
    if (!o.quiet) {
      pill = document.createElement('div'); pill.className = 'sev-gate'; pill.setAttribute('role', 'status');
      pill.innerHTML = '<span></span><i><b></b></i>';
      txt = pill.firstChild; bar = pill.querySelector('b');
      (document.body || root).appendChild(pill);
    }
    const label = o.label || 'Preparing the film';
    let open = false, decoding = false;
    function done() {
      if (open) return; open = true;
      clearInterval(iv); clearTimeout(to);
      root.classList.remove('sev-hold');
      removeEventListener('wheel', stop, opts); removeEventListener('touchmove', stop, opts); removeEventListener('keydown', stop, opts);
      if (pill) { txt.textContent = 'Ready · scroll'; bar.style.width = '100%'; setTimeout(() => pill.classList.add('out'), 500); setTimeout(() => pill.remove(), 1100); }
      window.dispatchEvent(new Event('sev:gate-open'));
    }
    function tick() {
      const p = Math.max(0, Math.min(1, o.ready()));
      if (txt) { txt.textContent = `${label} · ${Math.round(p * 100)}%`; bar.style.width = (p * 100).toFixed(1) + '%'; }
      if (p >= 1 && !decoding) {
        decoding = true;
        const imgs = (o.images ? o.images() : []).filter(Boolean);
        Promise.race([
          Promise.all(imgs.map(im => im.decode ? im.decode().catch(() => {}) : 0)),
          new Promise(r => setTimeout(r, 1500))
        ]).then(done);
      }
    }
    const iv = setInterval(tick, 120), to = setTimeout(done, o.timeout || 6000);
    tick();
  }

  window.SevFrames = { gate };
})();
