/* The washing machine and the little sum. The drum turns faster when you have more small jobs. */
(() => {
  const root = document.getElementById('simple'); if (!root) return;
  const art = root.querySelector('[data-washer]'), $ = k => root.querySelector(`[data-o="${k}"]`), R = [...root.querySelectorAll('[data-r]')];
  const it = [ // the washing: a phone, a message, a bill, a calendar, a parcel
    '<rect x="-15" y="-26" width="30" height="52" rx="7" fill="#ff7a55"/><rect x="-10" y="-19" width="20" height="33" rx="2" fill="#2a120b"/><circle cy="20" r="3" fill="#2a120b"/>',
    '<path d="M-28 -20h56a7 7 0 0 1 7 7v24a7 7 0 0 1-7 7H-6l-13 13v-13h-9a7 7 0 0 1-7-7v-24a7 7 0 0 1 7-7z" fill="#5fc58d"/><circle cx="-14" r="4" fill="#0f2c1e"/><circle r="4" fill="#0f2c1e"/><circle cx="14" r="4" fill="#0f2c1e"/>',
    '<path d="M-19 -29h38v58l-6.300-6-6.300 6-6.400-6-6.300 6-6.400-6-6.300 6z" fill="#fff3da"/><path d="M-10 -16h20M-10 -6h20M-10 4h12" stroke="#8a6a3c" stroke-width="4"/>',
    '<rect x="-24" y="-21" width="48" height="45" rx="6" fill="#8fb8e8"/><path d="M-24 -15a6 6 0 0 1 6-6h36a6 6 0 0 1 6 6v7h-48z" fill="#2f5f97"/><path d="M-9 8l6 7 13-14" fill="none" stroke="#123" stroke-width="5"/>',
    '<rect x="-23" y="-20" width="46" height="40" rx="4" fill="#c99a5b"/><path d="M-5 -20h10v40h-10z" fill="#8d6330"/>'];
  art.innerHTML = `<svg viewBox="0 0 400 460" role="img" aria-label="A washing machine with a phone, messages, bills, a calendar and parcels turning inside">
    <defs><radialGradient id="wg" cx=".4" cy=".35"><stop offset="0" stop-color="#4b3a26"/><stop offset="1" stop-color="#140e09"/></radialGradient><linearGradient id="wb" x2="1" y2="1"><stop offset="0" stop-color="#f6ecd8"/><stop offset="1" stop-color="#cdb894"/></linearGradient><clipPath id="wc"><circle cx="200" cy="262" r="118"/></clipPath></defs>
    <rect x="30" y="20" width="340" height="420" rx="34" fill="url(#wb)"/><rect x="58" y="46" width="150" height="46" rx="12" fill="#1c1510"/><text x="133" y="76" text-anchor="middle" font-size="21" font-weight="600" fill="#e2ae5c" font-family="inherit" data-o="t">20 jobs</text>
    <g data-knob transform="translate(318 69)"><circle r="25" fill="#e2ae5c"/><path d="M0 -20v14" stroke="#1c1510" stroke-width="6" stroke-linecap="round"/></g><circle cx="252" cy="69" r="9" fill="#5fc58d" data-lamp/>
    <circle cx="200" cy="262" r="146" fill="#d9a85f"/><circle cx="200" cy="262" r="134" fill="#8a6533"/><circle cx="200" cy="262" r="120" fill="url(#wg)"/>
    <g clip-path="url(#wc)">${it.map((x, i) => `<g data-i="${i}">${x}</g>`).join('')}<path data-wave fill="#7cc4e8" opacity=".38"/></g>
    <path d="M122 206a96 96 0 0 1 60-40" fill="none" stroke="#fff" stroke-opacity=".5" stroke-width="10" stroke-linecap="round"/><rect x="66" y="428" width="44" height="18" rx="6" fill="#8a6533"/><rect x="290" y="428" width="44" height="18" rx="6" fill="#8a6533"/></svg>`;
  const things = [...art.querySelectorAll('[data-i]')], wave = art.querySelector('[data-wave]'), knob = art.querySelector('[data-knob]'), still = matchMedia('(prefers-reduced-motion:reduce)').matches;
  let sp = 1, a = 0, last = 0, on = false;
  function pose(t) {
    things.forEach((g, i) => { const q = a + i * 1.257, lift = Math.max(0, Math.sin(q)), r = 74 - lift * 26; g.setAttribute('transform', `translate(${200 + Math.cos(q) * r} ${268 + Math.sin(q) * r}) rotate(${q * 57 + i * 40}) scale(1.05)`); });
    let d = 'M70 400'; for (let x = 70; x <= 330; x += 10) d += `L${x} ${306 + Math.sin(x * .045 + t * 2.4) * 7 + Math.sin(x * .02 - t * 1.7) * 5}`; wave.setAttribute('d', d + 'L330 400Z');
  }
  function sum() {
    const n = +R[0].value, m = +R[1].value, h = n * m / 2, d = Math.round(h / 8); // 30 days, 60 minutes: n*m*30/60
    const hrs = x => { const v = x < 10 ? Math.round(x * 2) / 2 : Math.round(x); return `${v} ${v === 1 ? 'hour' : 'hours'}`; };
    $('n').textContent = n; $('m').textContent = m; $('h').textContent = hrs(h); $('b').textContent = hrs(h / 2); $('d').textContent = d < 1 ? 'less than a working day' : `about ${d} working ${d === 1 ? 'day' : 'days'}`; $('t').textContent = n + ' jobs';
    R.forEach(r => r.style.setProperty('--p', (r.value - r.min) / (r.max - r.min) * 100 + '%')); knob.setAttribute('transform', `translate(318 69) rotate(${n * 3.2 - 60})`); sp = .55 + n / 34;
  }
  R.forEach(r => r.addEventListener('input', sum)); sum(); pose(0);
  if (still) return;
  function tick(ms) { if (!on) return; const dt = Math.min(.05, (ms - last) / 1000); last = ms; a += dt * sp; pose(ms / 1000); requestAnimationFrame(tick); }
  new IntersectionObserver(e => { const v = e[e.length - 1].isIntersecting; if (v && !on) { on = true; last = performance.now(); requestAnimationFrame(tick); } else if (!v) on = false; }).observe(art);
})();
