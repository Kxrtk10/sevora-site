/* SEVORA brand moments, shared by every page.
   1) The logo story: tap the SEVORA mark anywhere and it opens full screen, telling what the five hexagons mean.
   Plain script, no libraries. */
(() => {
  const MARK = (document.querySelector('script[src$="brand.js"]')?.getAttribute('src') || 'brand.js').replace(/brand\.js$/, '') + 'media/brand/sevora-mark.png';

  /* where each hexagon sits inside the logo image, in % of its width and height */
  const HEX = {
    top:   [49.9, 20.1],   // grandfather
    left:  [22.0, 48.0],   // grandmother
    right: [77.8, 48.0],   // father
    star:  [30.9, 80.6],   // mother
    me:    [68.9, 80.6]    // Kartik
  };

  /* the story, one line at a time; "lit" says which hexagons glow while it shows */
  const STORY = [
    { t: 'Every mark means something.<br>This one holds five.', lit: [] },
    { t: 'At the top, my grandfather.<br><span>The roots everything grew from.</span>', lit: ['top'] },
    { t: 'Beside him, my grandmother.<br><span>She is no longer with us, but she is still the light that guides us.</span>', lit: ['left'] },
    { t: 'My father.<br><span>The strength that carried us forward.</span>', lit: ['right'] },
    { t: 'My mother, the star.<br><span>The one we all turn to.</span>', lit: ['star'] },
    { t: 'And me.<br><span>The one who carries it on.</span>', lit: ['me'] },
    { t: 'The dots inside each one are a birthday.<br><span>A date only we would recognise.</span>', lit: ['top', 'left', 'right', 'star', 'me'] },
    { t: 'Through the centre runs a blade, our family sword.<br><span>Strength passed down. Carried forward.</span>', lit: ['blade'] },
    { t: 'SEVORA: Sreenivasa + Altiora.<br><span>Carrying our name higher.</span>', lit: ['top', 'left', 'right', 'star', 'me'] },
    { t: 'Five souls. One bond.<br><em>Forever connected.</em>', lit: ['all'], end: true }
  ];

  const css = `
  .sv-story{position:fixed;inset:0;z-index:100;background:radial-gradient(ellipse 70% 60% at 50% 42%,#140e07 0%,#050403 60%,#000 100%);display:grid;grid-template-rows:1fr auto;justify-items:center;align-items:center;padding:clamp(70px,10vh,110px) 24px calc(28px + env(safe-area-inset-bottom));opacity:0;transition:opacity .7s ease;cursor:pointer;-webkit-tap-highlight-color:transparent}
  .sv-story.on{opacity:1}
  .sv-story .m{position:relative;height:min(52vh,560px);aspect-ratio:695/862;transform:scale(.86);opacity:0;transition:transform 1.6s cubic-bezier(.2,.7,.2,1),opacity 1.2s ease,filter 1s ease}
  .sv-story.on .m{transform:scale(1);opacity:1}
  .sv-story .m img{width:100%;height:100%;display:block;transition:filter 1s ease,opacity 1s ease;filter:drop-shadow(0 0 22px rgba(217,168,95,.25))}
  .sv-story.dim .m img{opacity:.38;filter:saturate(.7) drop-shadow(0 0 10px rgba(217,168,95,.12))}
  .sv-story .m .g{position:absolute;width:42%;aspect-ratio:1;translate:-50% -50%;border-radius:50%;background:radial-gradient(circle,rgba(255,226,160,.55) 0%,rgba(233,180,100,.22) 38%,transparent 70%);mix-blend-mode:screen;opacity:0;transition:opacity 1s ease;pointer-events:none}
  .sv-story .m .g.b{width:18%;height:78%;aspect-ratio:auto;border-radius:40%;left:50%;top:53%}
  .sv-story .m .g.on{opacity:1}
  .sv-story .tx{max-width:min(34ch,92vw);text-align:center;font-family:Fraunces,Georgia,serif;font-weight:600;font-size:clamp(22px,3.1vw,34px);line-height:1.25;color:#f3e6cf;min-height:5.6em;position:relative;width:min(34ch,92vw)}
  .sv-story .tx p{margin:0;position:absolute;left:0;right:0;top:0;opacity:0;transform:translateY(10px);transition:opacity .9s ease,transform .9s ease}
  .sv-story .tx p.on{opacity:1;transform:none}
  .sv-story .tx span{display:block;margin-top:.45em;font-family:Inter,system-ui,sans-serif;font-weight:400;font-size:.58em;line-height:1.5;color:#c9b99f}
  .sv-story .tx em{font-style:normal;background:linear-gradient(180deg,#F7DFA8,#D9A85F);-webkit-background-clip:text;background-clip:text;color:transparent}
  .sv-story .x{position:absolute;top:calc(18px + env(safe-area-inset-top));right:18px;width:44px;height:44px;border-radius:50%;border:1px solid rgba(217,168,95,.35);background:rgba(12,12,12,.6);color:#e9d6b4;font:400 22px/1 system-ui;cursor:pointer}
  .sv-story .ft{display:grid;justify-items:center}
  .sv-story .dots{display:flex;gap:6px;margin-top:14px}
  .sv-story .dots i{width:6px;height:6px;border-radius:50%;background:rgba(217,168,95,.25);transition:background .4s}
  .sv-story .dots i.on{background:#e9bf7c}
  .sv-story .hint{margin-top:10px;font:400 12px Inter,system-ui,sans-serif;letter-spacing:.12em;color:#8d7f69;text-transform:uppercase}
  [data-sv-mark]{cursor:pointer}
  @keyframes sv-halo{0%,100%{opacity:0;transform:translate(-50%,-50%) scale(.85)}50%{opacity:1;transform:translate(-50%,-50%) scale(1.1)}}
  html body .sv-breathe{position:relative}
  html body .sv-breathe img{position:relative;z-index:1}
  html body .sv-breathe::before{content:'';position:absolute;left:15px;top:50%;width:64px;height:64px;border-radius:50%;pointer-events:none;z-index:0;opacity:0;
    background:radial-gradient(circle,rgba(240,190,110,.42) 0%,rgba(233,175,90,.2) 38%,rgba(217,168,95,.07) 58%,rgba(217,168,95,0) 72%);
    transform:translate(-50%,-50%);animation:sv-halo 5.5s ease-in-out infinite}
  @media (prefers-reduced-motion:reduce){html body .sv-breathe::before{animation:none;opacity:.7}}
  @media (prefers-reduced-motion:reduce){.sv-story,.sv-story *{transition:none!important}}`;

  let box = null, step = 0, timer = 0, lastFocus = null;
  let cssOn = false;
  function addCss() { if (cssOn) return; cssOn = true; const st = document.createElement('style'); st.textContent = css; document.head.appendChild(st); }

  function build() {
    addCss();
    box = document.createElement('div');
    box.className = 'sv-story'; box.setAttribute('role', 'dialog'); box.setAttribute('aria-modal', 'true'); box.setAttribute('aria-label', 'The meaning of the SEVORA mark');
    let glows = '';
    for (const k in HEX) glows += `<i class="g" data-k="${k}" style="left:${HEX[k][0]}%;top:${HEX[k][1]}%"></i>`;
    glows += '<i class="g b" data-k="blade"></i>';
    box.innerHTML = `<button class="x" type="button" aria-label="Close">×</button>
      <div class="m"><img src="${MARK}" alt="The SEVORA mark: five gold hexagons around a sword">${glows}</div>
      <div class="ft"><div class="tx" aria-live="polite"></div><div class="dots">${STORY.map(() => '<i></i>').join('')}</div><div class="hint">Tap to continue</div></div>`;
    document.body.appendChild(box);
    box.querySelector('.x').addEventListener('click', e => { e.stopPropagation(); close(); });
    box.addEventListener('click', next);
  }

  function show(i) {
    step = i;
    const s = STORY[i], tx = box.querySelector('.tx');
    const olds = tx.querySelectorAll('p');
    olds.forEach((o, k) => { if (k < olds.length - 1) o.remove(); else { o.classList.remove('on'); setTimeout(() => o.remove(), 600); } });
    const p = document.createElement('p'); p.innerHTML = s.t; tx.appendChild(p);
    requestAnimationFrame(() => requestAnimationFrame(() => p.classList.add('on')));
    const all = s.lit.includes('all');
    box.classList.toggle('dim', s.lit.length > 0 && !all);
    box.querySelectorAll('.g').forEach(g => g.classList.toggle('on', s.lit.includes(g.dataset.k)));
    box.querySelectorAll('.dots i').forEach((d, k) => d.classList.toggle('on', k <= i));
    box.querySelector('.hint').textContent = s.end ? 'Tap to close' : 'Tap to continue';
    clearTimeout(timer);
    if (!s.end) timer = setTimeout(next, i === 0 ? 3200 : 4200);
  }

  function next() { if (!box) return; if (step >= STORY.length - 1) close(); else show(step + 1); }

  const SEEN = 'sev-story-seen';
  function seen() { try { return localStorage.getItem(SEEN) === '1'; } catch (e) { return false; } }
  function markSeen() {
    try { localStorage.setItem(SEEN, '1'); } catch (e) {}
    document.querySelectorAll('.sv-breathe').forEach(i => i.classList.remove('sv-breathe'));
  }

  function open(e) {
    if (e) { e.preventDefault(); e.stopPropagation(); }
    markSeen();
    lastFocus = document.activeElement;
    if (!box) build();
    box.style.display = 'grid';
    document.documentElement.style.overflow = 'hidden';
    requestAnimationFrame(() => box.classList.add('on'));
    box.querySelector('.tx').innerHTML = '';
    setTimeout(() => show(0), 700);
    box.querySelector('.x').focus({ preventScroll: true });
  }

  function close() {
    clearTimeout(timer);
    box.classList.remove('on');
    document.documentElement.style.overflow = '';
    setTimeout(() => { box.style.display = 'none'; }, 700);
    if (lastFocus) lastFocus.focus({ preventScroll: true });
  }

  addEventListener('keydown', e => {
    if (!box || !box.classList.contains('on')) return;
    if (e.key === 'Escape') close();
    else if (e.key === 'ArrowRight' || e.key === 'Enter' || e.key === ' ') { e.preventDefault(); next(); }
  });

  /* every SEVORA mark on the page opens the story; the word SEVORA next to it still goes home */
  /* the menu-bar mark breathes gently until the visitor has opened the story once;
     on the homepage it waits for the opening film to finish first */
  function breathe() {
    if (seen()) return;
    addCss();
    const go = () => { if (!seen()) document.querySelectorAll('nav img[data-sv-mark], header img[data-sv-mark]').forEach(i => (i.closest('a') || i.parentElement).classList.add('sv-breathe')); };
    const film = document.getElementById('sword');
    if (!film) { setTimeout(go, 1200); return; }
    const t0 = Date.now();
    (function wait() {
      const done = !document.getElementById('sword') && (window.SEV_REFORM === undefined || window.SEV_REFORM >= 1);
      if (done || Date.now() - t0 > 25000) setTimeout(go, 800); else setTimeout(wait, 400);
    })();
  }

  function wire() {
    document.querySelectorAll('img[src*="sevora-mark"]').forEach(img => {
      if (img.closest('.sv-story, .ask, .sva') || img.dataset.svMark !== undefined) return;
      img.setAttribute('data-sv-mark', '');
      img.setAttribute('title', 'What our mark means');
      img.addEventListener('click', open);
    });
    breathe();
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', wire); else wire();
  window.SevoraStory = { open };
})();
