/* Smooth scrolling for the website demos, on laptops and desktops only.
   Phones keep their own native scrolling (it already feels right and Lenis would fight it).
   Off when the visitor asks for reduced motion. Waits while a demo's "Preparing the film" gate holds the page. */
(() => {
  const fine = matchMedia('(pointer:fine)').matches && !matchMedia('(pointer:coarse)').matches;
  const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (!fine || calm || !window.Lenis) return;

  const html = document.documentElement;
  html.style.scrollBehavior = 'auto';            // native smooth scrolling would fight Lenis
  const lenis = new Lenis({ lerp: 0.1, wheelMultiplier: 1, smoothWheel: true, anchors: true });
  window.SevLenis = lenis;

  // one animation loop for the whole page
  function raf(t) { lenis.raf(t); requestAnimationFrame(raf); }
  requestAnimationFrame(raf);

  // pause while the page is held for its film to load, resume when it opens
  function sync() { if (html.classList.contains('sev-hold')) lenis.stop(); else lenis.start(); }
  new MutationObserver(sync).observe(html, { attributes: true, attributeFilter: ['class'] });
  sync();
})();
