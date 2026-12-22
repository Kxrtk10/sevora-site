/* The invitation to meet SEVORA's alter egos. The golden site is always what opens first; this makes sure people find the other seven.
   On the home page it speaks up once the opening film is over, then shrinks to a small hexagon when you read on. */
(() => {
  const S = ['remix', 'loud', 'quiet', 'kyoto', 'noir', 'press', 'tide'], home = document.body.dataset.world === 'home', still = matchMedia('(prefers-reduced-motion:reduce)').matches;
  let off = 0; try { off = sessionStorage.getItem('sev-egos'); } catch (e) {} if (off) return;
  const st = document.createElement('style'); st.textContent = `
#egos{position:fixed;z-index:8;left:max(16px,env(safe-area-inset-left));bottom:max(16px,env(safe-area-inset-bottom));display:flex;align-items:center;opacity:0;visibility:hidden;transform:translateY(16px);transition:opacity .5s,transform .5s,visibility .5s}
#egos.on{opacity:1;visibility:visible;transform:none}
#egos a{display:flex;align-items:center;gap:12px;height:56px;padding:0 20px 0 9px;border-radius:28px;background:#f3ead9;color:#17110a;text-decoration:none;font:600 16px/1.15 Inter,system-ui,sans-serif;box-shadow:0 10px 30px rgba(0,0,0,.45);transition:padding .4s,gap .4s}
#egos i{position:relative;flex:none;width:40px;height:44px;clip-path:polygon(50% 0,100% 25%,100% 75%,50% 100%,0 75%,0 25%);background:#17110a;overflow:hidden}
#egos img{position:absolute;inset:0;width:100%;height:100%;object-fit:cover;opacity:0;transition:opacity .6s}#egos img.on{opacity:1}
#egos span{white-space:nowrap;overflow:hidden;max-width:250px;transition:max-width .4s,opacity .3s}#egos small{display:block;font-weight:400;font-size:14px;color:#6a5a43;margin-top:3px}
#egos button{width:44px;height:44px;border:0;background:none;color:#cfc4b2;font-size:22px;cursor:pointer;transition:opacity .3s}
#egos.min a{gap:0;padding:0 8px}#egos.min span{max-width:0;opacity:0}#egos.min button{opacity:0;pointer-events:none}
#egos a:hover span,#egos a:focus-visible span{max-width:250px;opacity:1}#egos.min a:hover,#egos.min a:focus-visible{gap:12px;padding:0 20px 0 9px}
@media(max-width:760px){.scrollcue{bottom:96px!important}#egos a{height:52px;font-size:15px}#egos i{width:36px;height:40px}#egos small{font-size:13px}#egos button{width:40px}}`;
  document.head.append(st);
  const d = document.createElement('div'); d.id = 'egos'; d.innerHTML = `<a href="styles.html?pick=1" aria-label="Meet SEVORA’s seven alter egos"><i>${S.map((s, k) => `<img src="media/styles/${s}.webp" alt=""${k ? '' : ' class="on"'} width="40" height="53">`).join('')}</i><span>Tap to meet our alter egos<small>Same SEVORA, seven moods</small></span></a><button type="button" aria-label="Hide this">×</button>`;
  document.body.append(d);
  d.querySelector('button').onclick = () => { d.classList.remove('on'); try { sessionStorage.setItem('sev-egos', '1'); } catch (e) {} };
  const im = [...d.querySelectorAll('img')]; let k = 0; if (!still) setInterval(() => { if (document.hidden) return; im[k].classList.remove('on'); k = (k + 1) % im.length; im[k].classList.add('on'); }, 1600);
  const end = document.getElementById('styles');
  function place() { const film = document.documentElement.classList.contains('sev-film'), r = end && end.getBoundingClientRect(); d.classList.toggle('on', !film && !(r && r.top < innerHeight * .7 && r.bottom > 0) && d.dataset.ready === '1'); d.classList.toggle('min', scrollY > (home ? innerHeight * .45 : 60)); }
  addEventListener('scroll', place, { passive: true });
  const wait = setInterval(() => { if (document.documentElement.classList.contains('sev-film')) return; clearInterval(wait); setTimeout(() => { d.dataset.ready = '1'; place(); }, home ? 1800 : 600); }, 300);
})();
