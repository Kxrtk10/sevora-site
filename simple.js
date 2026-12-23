/* The gold washing machine and the little sum. The drum turns faster when you have more small jobs. */
(() => {
  const root = document.getElementById('simple'); if (!root) return;
  const v = root.querySelector('[data-washer]'), $ = k => root.querySelector(`[data-o="${k}"]`), R = [...root.querySelectorAll('[data-r]')];
  function sum() {
    const n = +R[0].value, m = +R[1].value, h = n * m / 2, d = Math.round(h / 8); // 30 days, 60 minutes: n*m*30/60
    const hrs = x => { const q = x < 10 ? Math.round(x * 2) / 2 : Math.round(x); return `${q} ${q === 1 ? 'hour' : 'hours'}`; };
    $('n').textContent = n; $('m').textContent = m; $('h').textContent = hrs(h); $('b').textContent = hrs(h / 2); $('d').textContent = d < 1 ? 'less than a working day' : `about ${d} working ${d === 1 ? 'day' : 'days'}`; $('t').textContent = n + ' jobs';
    R.forEach(r => r.style.setProperty('--p', (r.value - r.min) / (r.max - r.min) * 100 + '%')); v.playbackRate = Math.min(2.4, .55 + n / 42);
  }
  R.forEach(r => r.addEventListener('input', sum)); v.muted = true; sum();
  if (matchMedia('(prefers-reduced-motion:reduce)').matches) return;
  // the film is fetched only when the machine is close, and rests when it is out of sight
  new IntersectionObserver(e => { if (e[e.length - 1].isIntersecting) { if (!v.src) { v.src = 'media/gold/washer.mp4'; } const p = v.play(); p && p.catch(() => {}); sum(); } else v.pause(); }, { rootMargin: '250px' }).observe(v);
  v.addEventListener('playing', sum);
})();
