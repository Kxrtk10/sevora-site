/* SEVORA numbers engine. Plain arithmetic on a business's own sales, no AI and nothing sent anywhere.
   Question it answers: "How many should we make tomorrow?"
   It only ever looks at days before the one it is planning, so testing it on old records is a fair test. */
(function (root) {
  const DAY = 864e5, avg = a => a.reduce((s, x) => s + x, 0) / (a.length || 1);
  const P = { half: 35, wdHalf: 10, near: .25, errDays: 168 }; /* chosen on 18 bakery shops, first 60% of days only */
  function quantile(a, q) { if (!a.length) return 1; const s = [...a].sort((x, y) => x - y), i = (s.length - 1) * q, l = Math.floor(i); return s[l] + (s[Math.min(s.length - 1, l + 1)] - s[l]) * (i - l) }
  /* days: [{t: day number, q: sold, x: true if the shop was shut that day}], oldest first. cost: what one costs to make, as a share of its price (0.35 = 35%) */
  function walk(days, cost, from, o) {
    const S = Object.assign({}, P, o), serve = 1 - cost, wd = Array(7).fill(null), nw = Array(7).fill(0), errs = [], out = []; let level = null, near = null, n = 0; const first = [];
    for (let i = 0; i < days.length; i++) {
      const d = days[i], k = ((d.t % 7) + 7) % 7, f = wd[k] == null ? 1 : wd[k];
      const base = level == null ? null : (level * (1 - S.near) + near * S.near) * f;
      if (base != null && i >= 28) {
        const recent = errs.slice(-S.errDays), make = Math.max(0, Math.round(base * quantile(recent, serve)));
        if (i >= from && (!d.x || o && o.plan)) out.push({ i, t: d.t, sold: d.q, make, guess: base });
      }
      if (d.x) continue;
      if (base != null && base > .5) errs.push(d.q / base);
      /* learn from the day, after planning it */
      /* early on, every day counts equally; later, recent days count more */
      const rate = (half, c) => Math.max(1 - Math.pow(.5, 1 / half), 1 / (c + 1));
      n++; if (n <= W(days)) { level = level == null ? d.q : level + (d.q - level) / n; near = level; first.push([k, d.q]); if (n === W(days)) for (const [a, q] of first) if (level > 0) { wd[a] = Math.min(4, q / level); nw[a] = 1 } continue }
      if (f > .1) { const flat = d.q / f; level += (flat - level) * rate(S.half, Math.max(n - 1, 13)); near += (flat - near) * (1 - Math.pow(.5, 1 / 4)) }
      if (level > 0) { const x = Math.min(4, d.q / level); if (wd[k] == null) { wd[k] = x; nw[k] = 1 } else { wd[k] += (x - wd[k]) * rate(S.wdHalf, nw[k]); nw[k]++ } }
    }
    return out;
  }
  /* what owners usually do */
  const W = days => days.wk || 7, lastWeek = (days, i) => i >= W(days) ? days[i - W(days)].q : null, fourWeeks = (days, i) => i >= 4 * W(days) ? avg([1, 2, 3, 4].map(b => days[i - b * W(days)].q)) : null;
  /* unsold food costs its ingredients; a missed sale costs the profit on it. Both in units of one item's price. */
  function score(rows, make, cost) { let waste = 0, missed = 0, sold = 0; for (const r of rows) { const m = make(r); waste += Math.max(0, m - r.sold); missed += Math.max(0, r.sold - m); sold += r.sold } return { waste, missed, sold, loss: waste * cost + missed * (1 - cost) } }
  /* the habit also gets the best fixed safety margin we can find in its own past, so the comparison is fair */
  function bestBuffer(days, rule, cost, until) { let best = 1, low = Infinity; for (let b = .8; b <= 1.401; b += .05) { let l = 0; for (let i = 28; i < until; i++) { if (days[i].x) continue; const m = Math.round(rule(days, i) * b), q = days[i].q; l += Math.max(0, m - q) * cost + Math.max(0, q - m) * (1 - cost) } if (l < low) { low = l; best = b } } return best }
  function test(days, cost, from, o) {
    const rows = walk(days, cost, from, o), b4 = bestBuffer(days, fourWeeks, cost, from);
    return { rows, buffer: b4, engine: score(rows, r => r.make, cost), lastWeek: score(rows, r => lastWeek(days, r.i), cost), fourWeeks: score(rows, r => Math.round(fourWeeks(days, r.i) * b4), cost) };
  }
  /* how many to make on the next day */
  function plan(days, t, cost) { const r = walk([...days, { t, q: 0, x: true }], cost, days.length, { plan: true }); return r.length ? { make: r[0].make, guess: r[0].guess } : null }
  root.SEVEngine = { plan, walk, test, score, quantile, lastWeek, fourWeeks, P, DAY };
})(typeof window === 'undefined' ? globalThis : window);
