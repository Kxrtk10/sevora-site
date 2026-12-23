/* When a tool runs inside the SEVORA app: hide its shop window, and let the app handle AI, the business profile and handoffs. */
(() => {
  if (window.name !== 'sevora-app' || window.parent === window) return;
  const wait = {}, on = {}, last = {}; let n = 0;
  const post = m => window.parent.postMessage(Object.assign({ sev: 1 }, m), '*');
  const ask = (kind, body) => new Promise((ok, no) => { const id = ++n; wait[id] = [ok, no]; post({ kind, id, body }) });
  addEventListener('message', e => { if (e.source !== window.parent || !e.data || !e.data.sev) return; const m = e.data; if (m.kind === 'reply') { const w = wait[m.id]; if (!w) return; delete wait[m.id]; if (m.error) { const x = new Error(m.error); x.code = m.error; w[1](x) } else w[0](m.value) } else { last[m.kind] = m.body; (on[m.kind] || []).forEach(f => f(m.body)) } });
  window.SEV_APP = { send: (kind, body) => post({ kind, body }), on: (kind, f) => { (on[kind] = on[kind] || []).push(f); if (kind in last) f(last[kind]) } };
  window.SevAI = { json: p => ask('ai', String(p)), limits: () => ask('limits'), ready: () => { } };
  document.documentElement.classList.add('inapp');
  const s = document.createElement('style'); s.textContent = '.inapp .film,.inapp .overfilm,.inapp footer,.inapp .cta,.inapp main>.hero,.inapp .story,.inapp #hdr .brand,.inapp #team,.inapp #how,.inapp #faq,.inapp #levels,.inapp #contact,.inapp #autopilot,.inapp #pAuto,.inapp #pDone,.inapp #pInbox,.inapp #pNet .biz,.inapp #pTrack,.inapp .intro .lead .peek{display:none!important}.inapp .filmtop>#hdr{position:static}.inapp #hdr{padding-block:8px;justify-content:flex-end;min-height:0}.inapp #hdr:not(:has(#restart:not([hidden]))){display:none}.inapp .talk-col{height:calc(100svh - 24px)}.inapp .step[data-off]{opacity:1}.inapp main{padding-top:14px;padding-bottom:28px}@media(max-width:900px){.inapp .talk-col{height:calc(100svh - 215px)}}'; document.head.append(s);
  addEventListener('DOMContentLoaded', () => post({ kind: 'ready' }));
})();
