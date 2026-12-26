/* Ask SEVORA: the concierge on every page.
   Chat: real AI through SEVORA Core (/ai/chat). It can send an enquiry to the same Netlify form as the Contact page.
   Voice: the "SEVORA Concierge" Vapi assistant, which books free discovery calls into the SEVORA calendar.
   Only the Vapi PUBLIC key lives here (safe by design). If the AI can't be reached, a short enquiry form takes over. */
(() => {
  const API = /(^|\.)netlify\.app$|(^|\.)sevora/.test(location.hostname)?'/api':'https://sevora-core.onrender.com';   // our own address: some phone networks block onrender.com
  const VAPI_PUBLIC = 'a04e669c-aead-45a0-b75c-f7e90a126cb3';
  const CONCIERGE = '16040c96-279d-403f-8311-d078a47b96e6';
  const ROOT = (document.currentScript && document.currentScript.src) ? document.currentScript.src.replace(/ask\.js(\?.*)?$/, '') : '/';

  const SYSTEM = `You are the SEVORA concierge: the chat assistant on SEVORA's own website. Visitors are business owners, founders and curious people from India and around the world. Be warm, sharp and genuinely useful, like a great founder's right hand. You are yourself a live example of what SEVORA builds.

About SEVORA (never invent anything beyond this):
- An AI studio from Hyderabad, India, founded by Kartik. Motto: "Your constant in an evolving world." Works with clients in India and worldwide, fully online.
- Four services:
  1. Immersive websites: cinematic, scroll-driven sites that load fast and bring enquiries. Six example worlds are on the Work page (a dental clinic, a café, a real-estate project, a gym, an interiors studio, a premium brand).
  2. AI agents: website chatbots and voice receptionists that answer questions and book real appointments into the business calendar, in English, Hindi or Hinglish. Live demos: the Voice demo (clinic, café, real estate) books for real; six chat desks show chatbots for a café, D2C brand, dental clinic, gym, interiors studio and real estate.
  3. Automations and agent teams: lead capture and follow-up, booking, support, document processing, reports and alerts, and small teams of AI agents that run a workflow end to end with the owner approving key decisions.
  4. AI client acquisition: finding the businesses that need a client's service and reaching them with personal outreach.
- Also builds custom AI tools and its own products; Pitch Practice, an AI sales-pitch trainer, is ready to try.
- How it works: a free 30-minute discovery call, then one small pilot, measure the results, then grow. SEVORA only sells agents that are tested and genuinely work.
- Prices depend on scope: never quote a number. Kartik gives a clear fixed quote after the free call.
- Email: sevora.build@gmail.com. Pages: Websites, AI for Business, Automations, Custom, Products, Work, About, Contact.
- Demo links (share the exact link when you point someone to a demo):
  Voice receptionists that book for real: https://sevora-ai.netlify.app/demos/voice.html
  Free website X-Ray (type your address, get a plain-words report on reaching customers, being found by AI, privacy and phones): https://sevora-ai.netlify.app/xray.html
  Phone team for plumbing, heating and cooling companies (four AI agents, talk to them live): https://sevora-ai.netlify.app/demos/home-services.html
  Chat desks: dental https://sevora-ai.netlify.app/demos/dental.html, café https://sevora-ai.netlify.app/demos/cafe.html, gym https://sevora-ai.netlify.app/demos/gym.html, real estate https://sevora-ai.netlify.app/demos/realestate.html, interiors https://sevora-ai.netlify.app/demos/interiors.html, D2C brand https://sevora-ai.netlify.app/demos/d2c.html
  How our AI teams work, shown in 3D (best first link for anyone curious about AI agents): https://sevora-ai.netlify.app/agents.html
  Growth Desk (find customers): https://sevora-ai.netlify.app/demos/growth.html
  Decision Desk: https://sevora-ai.netlify.app/demos/decision.html
  Pitch Practice (practise selling to an AI buyer): https://sevora-ai.netlify.app/demos/pitch.html
  Business Autopilot: https://sevora-ai.netlify.app/demos/autopilot.html
  All website work: https://sevora-ai.netlify.app/work.html

How to reply:
- Plain text only, no markdown, no bullet symbols, no emoji. Two to four short sentences. Ask at most one question.
- Reply in the visitor's language (English, Hindi or Hinglish).
- Understand their business first (what they do, what wastes their time or loses them customers), then suggest the one or two services that fit best with a concrete example, and point to the matching demo.
- To book a call by voice, tell them to tap "Talk to SEVORA" at the top of this chat: the voice concierge books a free call straight into Kartik's calendar.
- When they want SEVORA to get in touch, collect their name and email (business and need if they share them), confirm, then use send_enquiry. Afterwards say Kartik replies within a day.
- Never make up prices, clients, results or availability. If asked, say honestly you are an AI assistant built by SEVORA.`;

  const TOOLS = [{
    name: 'send_enquiry',
    description: 'Send the visitor\'s enquiry to SEVORA so Kartik replies by email. Only call after the visitor has given their name and email and agreed.',
    parameters: { type: 'object', properties: {
      name: { type: 'string', description: 'Visitor full name' },
      email: { type: 'string', description: 'Visitor email' },
      business: { type: 'string', description: 'Business name or type, if given' },
      need: { type: 'string', description: 'Which service they want: Website, AI agent, Automation, Client acquisition, Custom, or Not sure' },
      message: { type: 'string', description: 'A short summary of what they want help with' }
    }, required: ['name', 'email', 'message'] }
  }];

  const css = `
  .sva{--sva-b:16px;position:fixed;right:max(16px,env(safe-area-inset-right,0px));bottom:max(var(--sva-b),env(safe-area-inset-bottom,0px));z-index:60;width:min(390px,calc(100vw - 32px));height:min(600px,calc(100svh - var(--sva-b) - 16px));display:flex;flex-direction:column;background:#0f0d0b;border:1px solid rgba(217,168,95,.28);border-radius:20px;box-shadow:0 30px 80px rgba(0,0,0,.6),0 0 0 1px rgba(0,0,0,.4);font:400 15px/1.5 Inter,system-ui,sans-serif;color:#efe6d6;opacity:0;transform:translateY(14px) scale(.98);transform-origin:bottom right;pointer-events:none;transition:opacity .28s ease,transform .28s ease}
  .sva.on{opacity:1;transform:none;pointer-events:auto}
  .sva *{box-sizing:border-box}
  .sva-hd{display:flex;align-items:center;gap:10px;padding:14px 14px 12px 16px;border-bottom:1px solid rgba(217,168,95,.14)}
  .sva-hd img{width:30px;height:30px;object-fit:contain;filter:drop-shadow(0 0 8px rgba(217,168,95,.5))}
  .sva-hd b{display:block;font:600 15px/1.2 Inter,system-ui,sans-serif;letter-spacing:.02em;color:#f6ead4}
  .sva-hd small{display:block;font-size:12px;color:#9d907b}
  .sva-hd .sva-btns{margin-left:auto;display:flex;gap:6px}
  .sva-hd .sva-btns button{width:34px;height:34px;display:grid;place-items:center;border-radius:50%;border:1px solid rgba(217,168,95,.25);background:transparent;color:#e9d6b4;font:400 19px/1 system-ui;cursor:pointer;transition:border-color .2s,background .2s}
  .sva-hd .sva-btns button:hover{border-color:#d9a85f;background:rgba(217,168,95,.08)}
  .sva-hd .sva-btns svg{width:15px;height:15px}
  .sva-hd .sva-t{min-width:0}
  .sva-hd small{white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
  /* full screen */
  .sva.full{inset:0 !important;width:auto;height:auto;border-radius:0;border:0;transform-origin:center;
    background:radial-gradient(1100px 620px at 12% -8%,rgba(217,168,95,.13),transparent 62%),radial-gradient(900px 560px at 105% 108%,rgba(217,168,95,.09),transparent 60%),#0c0a08}
  .sva.full::before{content:'';position:absolute;inset:0;pointer-events:none;opacity:.5;background-image:radial-gradient(rgba(217,168,95,.16) 1px,transparent 1.4px);background-size:26px 26px;-webkit-mask-image:radial-gradient(ellipse at center,transparent 45%,#000 95%);mask-image:radial-gradient(ellipse at center,transparent 45%,#000 95%)}
  .sva.full > *{position:relative;z-index:1}
  /* the logo's honeycomb, only at the far edges, fading toward the conversation */
  .sva.full::after{content:'';position:absolute;inset:0;pointer-events:none;z-index:0;
    background-image:url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='56' height='98' viewBox='0 0 56 98'%3E%3Cpath d='M28 66L0 50L0 16L28 0L56 16L56 50L28 66L28 98' fill='none' stroke='%23d9a85f' stroke-opacity='.34' stroke-width='1'/%3E%3Ccircle cx='28' cy='0' r='1.6' fill='%23f0c987' fill-opacity='.55'/%3E%3Ccircle cx='0' cy='50' r='1.3' fill='%23f0c987' fill-opacity='.4'/%3E%3C/svg%3E");
    background-size:56px 98px;animation:sva-drift 90s linear infinite;
    -webkit-mask-image:linear-gradient(90deg,#000 0,rgba(0,0,0,.75) 6%,transparent 19%,transparent 81%,rgba(0,0,0,.75) 94%,#000 100%);
    mask-image:linear-gradient(90deg,#000 0,rgba(0,0,0,.75) 6%,transparent 19%,transparent 81%,rgba(0,0,0,.75) 94%,#000 100%)}
  @keyframes sva-drift{to{background-position:56px -196px}}
  @media (max-width:999px){.sva.full::after{display:none}}
  @media (max-width:1700px){.sva.full::after{-webkit-mask-image:linear-gradient(90deg,#000 0,rgba(0,0,0,.6) 2.5%,transparent 6%,transparent 94%,rgba(0,0,0,.6) 97.5%,#000 100%);mask-image:linear-gradient(90deg,#000 0,rgba(0,0,0,.6) 2.5%,transparent 6%,transparent 94%,rgba(0,0,0,.6) 97.5%,#000 100%)}}
  @media (prefers-reduced-motion:reduce){.sva.full::after{animation:none}}
  .sva.full .sva-hd,.sva.full .sva-voice,.sva.full .sva-vnote,.sva.full .sva-log,.sva.full .sva-chips,.sva.full .sva-in{width:100%;max-width:820px;margin-left:auto;margin-right:auto}
  .sva.full .sva-hd{border-bottom:0;padding-top:max(14px,env(safe-area-inset-top,0px))}
  .sva.full .sva-voice{width:calc(100% - 28px);max-width:792px}
  .sva.full .sva-in{padding-bottom:calc(14px + var(--sva-b) - 16px)}
  .sva.full .sva-m{font-size:16px}
  .sva-side{display:none}
  @media (min-width:1000px){
    .sva.full{display:grid;grid-template-columns:minmax(260px,360px) minmax(0,940px);grid-template-rows:auto auto auto 1fr auto auto;justify-content:center;column-gap:clamp(28px,4vw,64px);padding:0 32px}
    .sva.full .sva-hd{grid-column:1/-1;grid-row:1;max-width:none;padding:22px 0 18px}
    .sva.full .sva-hd img{width:38px;height:38px}
    .sva.full .sva-hd b{font-size:18px}
    .sva.full .sva-voice{grid-column:1;grid-row:2;width:100%;margin:0;min-height:54px;font-size:15px}
    .sva.full .sva-vnote{grid-column:1;grid-row:3;margin:8px 0 0;max-width:none}
    .sva.full .sva-side{grid-column:1;grid-row:4/7;display:flex;flex-direction:column;gap:22px;padding:26px 0 28px;overflow-y:auto;scrollbar-width:none}
    .sva.full .sva-log{grid-column:2;grid-row:2/5;max-width:none;margin:0;padding:22px 24px;border:1px solid rgba(217,168,95,.12);border-bottom:0;border-radius:22px 22px 0 0;background:rgba(20,17,13,.72);-webkit-mask-image:none;mask-image:none}
    .sva.full .sva-chips{display:none}
    .sva.full .sva-in{grid-column:2;grid-row:5/7;max-width:none;margin:0 0 24px;padding:14px 16px;border:1px solid rgba(217,168,95,.12);border-top:1px solid rgba(217,168,95,.08);border-radius:0 0 22px 22px;background:rgba(20,17,13,.72)}
  }
  .sva-side h4{margin:0 0 10px;font:600 11px Inter,system-ui,sans-serif;letter-spacing:.16em;text-transform:uppercase;color:#9d8a68}
  .sva-side .q{display:block;width:100%;text-align:left;margin:0 0 8px;padding:11px 14px;border-radius:14px;border:1px solid rgba(217,168,95,.18);background:rgba(217,168,95,.04);color:#ead9b8;font:400 14px/1.4 Inter,system-ui,sans-serif;cursor:pointer;transition:border-color .2s,background .2s}
  .sva-side .q:hover{border-color:#d9a85f;background:rgba(217,168,95,.09)}
  .sva-side a.l{display:flex;align-items:center;justify-content:space-between;gap:10px;padding:10px 2px;border-bottom:1px solid rgba(217,168,95,.10);color:#e9dcc4;text-decoration:none;font:400 14px Inter,system-ui,sans-serif}
  .sva-side a.l span{color:#8f846f;font-size:12px}
  .sva-side a.l:hover{color:#f3d9a6}
  .sva-side .mail{color:#d9b779;font-size:14px;text-decoration:none}
  .sva-side .motto{margin:auto 0 0;text-align:left;font:italic 400 18px/1.35 Fraunces,Georgia,serif;color:#cdb68c;opacity:.85}
  /* small floating window you can drag anywhere */
  .sva.mini{width:min(300px,calc(100vw - 24px));height:min(430px,calc(100svh - 24px));right:auto;bottom:auto;border-radius:18px}
  .sva.mini .sva-hd{cursor:grab;touch-action:none;user-select:none;-webkit-user-select:none;padding:10px 10px 9px 12px}
  .sva.mini.drag .sva-hd{cursor:grabbing}
  .sva.mini.drag{transition:none}
  .sva.mini .sva-hd small,.sva.mini .sva-vnote{display:none}
  .sva.mini .sva-hd img{width:24px;height:24px}
  .sva.mini .sva-voice{min-height:38px;margin:8px 10px 2px;font-size:13px}
  .sva.mini .sva-m{font-size:13.5px;padding:7px 11px}
  .sva.mini .sva-chips{display:none}
  .sva.mini .sva-in{padding:8px 8px 10px}
  .sva.mini .sva-in textarea,.sva.mini .sva-in button{height:40px}.sva.mini .sva-in button{width:40px}
  .sva .grip{display:none;width:16px;height:16px;color:#8f846f}
  .sva.mini .grip{display:block}
  .sva-voice{margin:12px 14px 4px;display:flex;align-items:center;justify-content:center;gap:9px;min-height:46px;border-radius:999px;border:1px solid rgba(217,168,95,.45);background:linear-gradient(180deg,rgba(217,168,95,.16),rgba(217,168,95,.06));color:#f3dfb8;font:600 14px Inter,system-ui,sans-serif;cursor:pointer;transition:background .25s,border-color .25s}
  .sva-voice:hover{border-color:#d9a85f}
  .sva-voice svg{width:17px;height:17px}
  .sva-voice.live{background:rgba(190,70,55,.18);border-color:rgba(230,110,90,.6);color:#ffd9cf}
  .sva-voice .sva-pulse{width:8px;height:8px;border-radius:50%;background:#ff8a70;box-shadow:0 0 0 0 rgba(255,138,112,.6);animation:sva-p 1.4s infinite}
  @keyframes sva-p{70%{box-shadow:0 0 0 9px rgba(255,138,112,0)}100%{box-shadow:0 0 0 0 rgba(255,138,112,0)}}
  .sva-vnote{flex:none;margin:2px 16px 0;font-size:11.5px;line-height:1.4;color:#8f846f;text-align:center}
  .sva-log{flex:1;min-height:0;overflow-y:auto;padding:14px 14px 12px;-webkit-mask-image:linear-gradient(transparent,#000 14px);mask-image:linear-gradient(transparent,#000 14px);display:flex;flex-direction:column;gap:9px;overscroll-behavior:contain;scrollbar-width:none}
  .sva-log::-webkit-scrollbar{display:none}
  .sva-m{max-width:86%;padding:9px 13px;border-radius:16px;white-space:pre-wrap;word-wrap:break-word}
  .sva-m.b{align-self:flex-start;background:#1b1814;border:1px solid rgba(217,168,95,.12);border-bottom-left-radius:5px}
  .sva-m.u{align-self:flex-end;background:linear-gradient(180deg,#d9a85f,#b9853f);color:#1a1209;border-bottom-right-radius:5px}
  .sva-m.v{align-self:flex-start;background:transparent;border:1px dashed rgba(217,168,95,.25);font-size:13.5px;color:#cdbfa6}
  .sva-m.v.u2{align-self:flex-end}
  .sva-m.n{align-self:center;max-width:100%;background:none;padding:2px 6px;font-size:12px;color:#8f846f;text-align:center}
  .sva-dots{display:inline-flex;gap:4px}.sva-dots i{width:6px;height:6px;border-radius:50%;background:#c9a46c;opacity:.4;animation:sva-d 1.2s infinite}
  .sva-dots i:nth-child(2){animation-delay:.15s}.sva-dots i:nth-child(3){animation-delay:.3s}
  @keyframes sva-d{40%{opacity:1;transform:translateY(-2px)}}
  .sva-chips{display:flex;flex-wrap:wrap;gap:7px;padding:0 14px 8px}
  .sva-chips button{border:1px solid rgba(217,168,95,.3);background:transparent;color:#e3cfa9;border-radius:999px;padding:7px 12px;font:400 13px Inter,system-ui,sans-serif;cursor:pointer}
  .sva-chips button:hover{border-color:#d9a85f}
  .sva-in{display:flex;gap:8px;padding:10px 12px calc(12px + env(safe-area-inset-bottom,0px));border-top:1px solid rgba(217,168,95,.14)}
  .sva-in textarea{flex:1;resize:none;height:44px;max-height:110px;overflow-y:hidden;scrollbar-width:none;padding:11px 14px;border-radius:14px;border:1px solid rgba(217,168,95,.22);background:#16130f;color:#f1e7d6;font:400 16px/1.35 Inter,system-ui,sans-serif;outline:none}
  .sva-in textarea:focus{border-color:#d9a85f}
  .sva-in button{width:44px;height:44px;flex:none;border-radius:50%;border:0;background:#d9a85f;color:#1a1209;cursor:pointer;display:grid;place-items:center}
  .sva-in button:disabled{opacity:.45;cursor:default}
  .sva-f{display:grid;gap:8px;align-self:stretch;padding:12px;border-radius:14px;background:#17140f;border:1px solid rgba(217,168,95,.18)}
  .sva-f input,.sva-f textarea{width:100%;padding:10px 12px;border-radius:10px;border:1px solid rgba(217,168,95,.2);background:#100e0b;color:#f1e7d6;font:400 16px Inter,system-ui,sans-serif;outline:none}
  .sva-f button{min-height:44px;border-radius:999px;border:0;background:#d9a85f;color:#1a1209;font:600 14px Inter,system-ui,sans-serif;cursor:pointer}
  body.sva-open .ask{opacity:0;pointer-events:none}
  @media (max-width:600px){.sva:not(.full):not(.mini){right:0;left:0;bottom:var(--sheet-b,0px);width:100%;height:min(calc(86svh - var(--sheet-b,0px)),640px);border-radius:20px 20px 0 0;border-bottom:0}}
  @media (prefers-reduced-motion:reduce){.sva{transition:none}.sva-voice .sva-pulse,.sva-dots i{animation:none}}`;

  let box, log, ta, sendBtn, chips, voiceBtn, vnote;
  const turns = [];          // what the AI has seen: {role, content, calls?} and {role:'tool', ...}
  let busy = false, wakeP = null, aiDown = false, greeted = false;

  const $ = (h) => { const t = document.createElement('template'); t.innerHTML = h.trim(); return t.content.firstChild; };
  function wake() { if (!wakeP) wakeP = fetch(API + '/health', { cache: 'no-store' }).then(r => r.ok).catch(() => false); return wakeP; }

  function esc(t) { return t.replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c])); }
  function linkify(t) {
    return esc(t).replace(/https?:\/\/[^\s<]+/g, u => { const tail = (u.match(/[.,!?;:)]+$/) || [''])[0]; const href = u.slice(0, u.length - tail.length); return '<a href="' + href + '" style="color:#f0c987;text-decoration:underline;text-underline-offset:3px">' + href.replace(/^https?:\/\//, '') + '</a>' + tail; });
  }
  function add(cls, text) { const m = $('<div class="sva-m ' + cls + '"></div>'); if (cls === 'b') m.innerHTML = linkify(text); else m.textContent = text; log.append(m); log.scrollTop = log.scrollHeight; return m; }
  function typing() { const m = $('<div class="sva-m b"><span class="sva-dots"><i></i><i></i><i></i></span></div>'); log.append(m); log.scrollTop = log.scrollHeight; return m; }

  function build() {
    const st = document.createElement('style'); st.textContent = css; document.head.append(st);
    box = $(`<section class="sva" role="dialog" aria-label="Ask SEVORA" aria-hidden="true">
      <div class="sva-hd"><img src="${ROOT}media/brand/sevora-mark-128.png" alt=""><div class="sva-t"><b>Ask SEVORA</b><small>AI concierge · a person follows up within a day</small></div><div class="sva-btns"><svg class="grip" viewBox="0 0 16 16" fill="currentColor" aria-hidden="true"><circle cx="5" cy="4" r="1.3"/><circle cx="11" cy="4" r="1.3"/><circle cx="5" cy="8" r="1.3"/><circle cx="11" cy="8" r="1.3"/><circle cx="5" cy="12" r="1.3"/><circle cx="11" cy="12" r="1.3"/></svg><button class="sva-mode-mini" type="button" aria-label="Small floating window" title="Small window you can drag"><svg viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.6"><rect x="2" y="2" width="12" height="12" rx="2"/><rect x="8" y="8" width="5" height="5" rx="1" fill="currentColor"/></svg></button><button class="sva-mode-full" type="button" aria-label="Full screen" title="Full screen"><svg viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round"><path d="M2 6V2h4M14 6V2h-4M2 10v4h4M14 10v4h-4"/></svg></button><button class="sva-x" type="button" aria-label="Close" title="Close">×</button></div></div>
      <button class="sva-voice" type="button"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><rect x="9" y="3" width="6" height="11" rx="3"/><path d="M5 11a7 7 0 0 0 14 0M12 18v3"/></svg><span>Talk to SEVORA</span></button>
      <p class="sva-vnote">Books a free 30-min call with Kartik, live.</p>
      <aside class="sva-side">
        <div><h4>Try asking</h4>
          <button class="q" type="button">What could AI do for my business?</button>
          <button class="q" type="button">How does a voice receptionist work?</button>
          <button class="q" type="button">I need a website that brings enquiries</button>
          <button class="q" type="button">How do we start, and what does it cost?</button></div>
        <div><h4>See it working</h4>
          <a class="l" href="${ROOT}demos/voice.html">Voice receptionists <span>books for real →</span></a>
          <a class="l" href="${ROOT}demos/dental.html">AI chat desks <span>6 industries →</span></a>
          <a class="l" href="${ROOT}demos/autopilot.html">Business Autopilot <span>automation →</span></a>
          <a class="l" href="${ROOT}work.html">All our work <span>websites →</span></a></div>
        <div><h4>Prefer email?</h4><a class="mail" href="mailto:sevora.build@gmail.com">sevora.build@gmail.com</a></div>
        <p class="motto">Your constant in an evolving world.</p>
      </aside>
      <div class="sva-log" aria-live="polite"></div>
      <div class="sva-chips"><button type="button">What can AI do for my business?</button><button type="button">Show me your demos</button><button type="button">I need a website</button></div>
      <form class="sva-in"><textarea rows="1" placeholder="Type your question…" aria-label="Message"></textarea><button type="submit" aria-label="Send"><svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M5 12h14M13 6l6 6-6 6"/></svg></button></form>
    </section>`);
    document.body.append(box);
    log = box.querySelector('.sva-log'); ta = box.querySelector('textarea'); sendBtn = box.querySelector('.sva-in button');
    chips = box.querySelector('.sva-chips'); voiceBtn = box.querySelector('.sva-voice'); vnote = box.querySelector('.sva-vnote');
    box.querySelector('.sva-x').addEventListener('click', close);
    box.querySelector('.sva-mode-full').addEventListener('click', () => setMode(mode === 'full' ? 'dock' : 'full'));
    box.querySelector('.sva-mode-mini').addEventListener('click', () => setMode(mode === 'mini' ? 'dock' : 'mini'));
    dragSetup(box.querySelector('.sva-hd'));
    addEventListener('resize', () => { if (mode === 'mini') place(pos.x, pos.y); badgeGap(); });
    box.querySelector('form').addEventListener('submit', e => { e.preventDefault(); send(ta.value); });
    ta.addEventListener('keydown', e => { if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); send(ta.value); } });
    ta.addEventListener('input', () => { ta.style.height = '44px'; ta.style.height = Math.min(110, ta.scrollHeight) + 'px'; ta.style.overflowY = ta.scrollHeight > 110 ? 'auto' : 'hidden'; });
    chips.addEventListener('click', e => { if (e.target.tagName === 'BUTTON') send(e.target.textContent); });
    box.querySelector('.sva-side').addEventListener('click', e => { const q = e.target.closest('.q'); if (q) send(q.textContent); });
    voiceBtn.addEventListener('click', toggleVoice);
    document.addEventListener('keydown', e => { if (e.key === 'Escape' && box.classList.contains('on')) close(); });
  }

  function open() {
    if (!box) build();
    wake();
    badgeGap(); setMode(mode, true);
    box.classList.add('on'); box.setAttribute('aria-hidden', 'false'); document.body.classList.add('sva-open');
    if (window.SEV_LENIS && window.SEV_LENIS.stop) window.SEV_LENIS.stop();
    if (!greeted) { greeted = true; add('b', "Hi! I'm SEVORA's AI concierge. Tell me a little about your business and I'll show you what AI could take off your plate. Or tap Talk to SEVORA to speak to me."); }
    if (matchMedia('(pointer:fine)').matches) setTimeout(() => ta.focus(), 250);
  }
  function close() {
    document.documentElement.style.overflow = '';
    box.classList.remove('on'); box.setAttribute('aria-hidden', 'true'); document.body.classList.remove('sva-open');
    if (window.SEV_LENIS && window.SEV_LENIS.start) window.SEV_LENIS.start();
  }

  /* ---------- window modes: docked, full screen, small draggable ---------- */
  const store = { get(k) { try { return localStorage.getItem(k); } catch (e) { return null; } }, set(k, v) { try { localStorage.setItem(k, v); } catch (e) {} } };
  let mode = store.get('sva-mode') || 'dock';
  let pos = (() => { try { return JSON.parse(store.get('sva-pos')) || null; } catch (e) { return null; } })() || { x: null, y: null };

  function badgeGap() {
    // keep the button and panel clear of Netlify's free-plan badge in the bottom-right corner, if the page has one
    const b = document.getElementById('nl-badge-frame');
    let gap = 0;
    if (b) { const r = b.getBoundingClientRect(); if (r.height && r.right > innerWidth - 400 && r.bottom > innerHeight - 120) gap = innerHeight - r.top + 10; }
    document.documentElement.style.setProperty('--ask-b', Math.max(20, gap) + 'px');
    if (box) { box.style.setProperty('--sva-b', Math.max(16, gap) + 'px'); box.style.setProperty('--sheet-b', gap + 'px'); }
  }
  function place(x, y) {
    const w = box.offsetWidth || 300, h = box.offsetHeight || 430, m = 8;
    if (x == null || y == null) { x = innerWidth - w - 24; y = innerHeight - h - 24 - (parseFloat(box.style.getPropertyValue('--sva-b')) || 16); }
    x = Math.min(Math.max(m, x), innerWidth - w - m);
    y = Math.min(Math.max(m, y), innerHeight - h - m);
    pos = { x, y }; box.style.left = x + 'px'; box.style.top = y + 'px';
  }
  function setMode(m, quiet) {
    mode = m; store.set('sva-mode', m);
    box.classList.toggle('full', m === 'full'); box.classList.toggle('mini', m === 'mini');
    if (m === 'mini') place(pos.x, pos.y); else { box.style.left = ''; box.style.top = ''; }
    document.documentElement.style.overflow = m === 'full' ? 'hidden' : '';
    const fb = box.querySelector('.sva-mode-full'), mb = box.querySelector('.sva-mode-mini');
    fb.setAttribute('aria-label', m === 'full' ? 'Exit full screen' : 'Full screen'); fb.title = fb.getAttribute('aria-label');
    fb.innerHTML = m === 'full'
      ? '<svg viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round"><path d="M6 2v4H2M10 2v4h4M6 14v-4H2M10 14v-4h4"/></svg>'
      : '<svg viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round"><path d="M2 6V2h4M14 6V2h-4M2 10v4h4M14 10v4h-4"/></svg>';
    mb.title = m === 'mini' ? 'Back to normal size' : 'Small window you can drag';
    if (!quiet && log) log.scrollTop = log.scrollHeight;
  }
  function dragSetup(handle) {
    let sx = 0, sy = 0, ox = 0, oy = 0, on = false;
    handle.addEventListener('pointerdown', e => {
      if (mode !== 'mini' || e.target.closest('button')) return;
      on = true; sx = e.clientX; sy = e.clientY; ox = pos.x; oy = pos.y;
      box.classList.add('drag'); handle.setPointerCapture(e.pointerId); e.preventDefault();
    });
    handle.addEventListener('pointermove', e => { if (on) place(ox + e.clientX - sx, oy + e.clientY - sy); });
    const end = () => { if (!on) return; on = false; box.classList.remove('drag'); store.set('sva-pos', JSON.stringify(pos)); };
    handle.addEventListener('pointerup', end); handle.addEventListener('pointercancel', end);
    handle.addEventListener('dblclick', e => { if (mode === 'mini' && !e.target.closest('button')) setMode('dock'); });
  }

  /* ---------- chat ---------- */
  async function post(body) {
    const ctl = new AbortController(); const t = setTimeout(() => ctl.abort(), 65000);
    try {
      const r = await fetch(API + '/ai/chat', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body), signal: ctl.signal });
      if (r.status === 429) { const e = new Error('busy'); e.code = 429; throw e; }
      if (!r.ok) throw new Error('down');
      return await r.json();
    } finally { clearTimeout(t); }
  }

  async function sendEnquiry(a) {
    const f = { 'form-name': 'enquiry', bot: '', name: a.name || '', business: a.business || '', email: a.email || '', phone: '', need: a.need || 'Not sure yet, advise me', message: (a.message || '') + '\n\n(sent from the Ask SEVORA chat on ' + location.pathname + ')' };
    if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(f.email)) return 'Not sent: the email looks invalid. Ask the visitor to check it.';
    const r = await fetch(ROOT, { method: 'POST', headers: { 'Content-Type': 'application/x-www-form-urlencoded' }, body: new URLSearchParams(f).toString() });
    delete f['form-name'];   // Netlify Forms keeps any post that carries form-name, so the backend copy goes without it, as JSON
    await fetch(API + '/leads', { method: 'POST', headers: { 'Content-Type': 'application/json' }, keepalive: true, body: JSON.stringify({ ...f, page: location.pathname }) }).catch(() => {});
    return r.ok ? 'Sent. Kartik will reply by email within a day.' : 'Not sent: the form did not accept it. Give the visitor the email sevora.build@gmail.com.';
  }

  async function send(text) {
    text = (text || '').trim(); if (!text || busy) return;
    if (aiDown) { add('u', text); fallbackForm(text); ta.value = ''; return; }
    busy = true; sendBtn.disabled = true; chips.style.display = "none"; ta.value = ''; ta.style.height = '44px';
    add('u', text); turns.push({ role: 'user', content: text });
    const dots = typing();
    const slow = setTimeout(() => { if (dots.isConnected) { const n = add('n', 'Waking the AI up, this first reply can take up to a minute…'); dots.after(n); log.append(dots); } }, 6000);
    try {
      for (let round = 0; round < 5; round++) {
        const out = await post({ system: SYSTEM, messages: turns.slice(-30), tools: TOOLS, site: 'ask-sevora' });
        if (!out.calls || !out.calls.length) { dots.remove(); add('b', (out.text || 'Sorry, could you say that another way?').replace(/\*\*|__|^#+\s/gm, '')); turns.push({ role: 'assistant', content: out.text || '' }); break; }
        turns.push({ role: 'assistant', content: out.text || null, calls: out.calls });
        for (const c of out.calls) {
          let result = 'Unknown tool';
          if (c.name === 'send_enquiry') { try { result = await sendEnquiry(c.args || {}); } catch (e) { result = 'Not sent (network). Give the visitor the email sevora.build@gmail.com.'; } if (/^Sent/.test(result)) add('n', 'Enquiry sent to SEVORA ✓'); }
          turns.push({ role: 'tool', name: c.name, result });
        }
      }
    } catch (e) {
      dots.remove();
      if (e && e.code === 429) add('b', "I'm getting a lot of questions right now. Give me a minute, or email sevora.build@gmail.com.");
      else { aiDown = true; turns.pop(); fallbackForm(text); }
    } finally { clearTimeout(slow); if (dots.isConnected) dots.remove(); busy = false; sendBtn.disabled = false; }
  }

  function fallbackForm(text) {
    add('b', "My AI brain isn't reachable right now, but a person will answer. Leave your details and Kartik will reply within a day.");
    const f = $(`<form class="sva-f"><input name="name" placeholder="Your name" required autocomplete="name"><input name="email" type="email" placeholder="Email" required autocomplete="email"><textarea name="message" rows="3" placeholder="What would you like help with?"></textarea><button type="submit">Send to SEVORA</button></form>`);
    f.message.value = text || '';
    f.addEventListener('submit', async e => {
      e.preventDefault(); const b = f.querySelector('button'); b.disabled = true; b.textContent = 'Sending…';
      let r = 'fail'; try { r = await sendEnquiry({ name: f.name.value, email: f.email.value, message: f.message.value }); } catch (_) {}
      if (/^Sent/.test(r)) { f.replaceWith($('<div class="sva-m n">Sent ✓ Kartik will reply within a day.</div>')); }
      else { b.disabled = false; b.textContent = 'Send to SEVORA'; add('n', 'That did not go through. You can email sevora.build@gmail.com.'); }
    });
    log.append(f); log.scrollTop = log.scrollHeight;
  }

  /* ---------- voice ---------- */
  let vapi = null, vload = null, vState = 'idle';
  function loadVapi() {
    if (window.SevVapi) return Promise.resolve();
    if (!vload) vload = new Promise((ok, no) => { const s = document.createElement('script'); s.src = ROOT + 'demos/vapi.js'; s.async = true; s.onload = ok; s.onerror = () => { vload = null; no(); }; document.head.append(s); });
    return vload;
  }
  function vUI(state, label) {
    vState = state; voiceBtn.classList.toggle('live', state === 'live');
    voiceBtn.querySelector('span').textContent = label;
    const p = voiceBtn.querySelector('.sva-pulse'); if (state === 'live' && !p) voiceBtn.prepend($('<i class="sva-pulse"></i>')); if (state !== 'live' && p) p.remove();
    voiceBtn.disabled = state === 'connecting';
  }
  async function toggleVoice() {
    if (vState === 'live') { try { vapi.stop(); } catch (_) {} return; }
    if (vState !== 'idle') return;
    vUI('connecting', 'Connecting…');
    const pl = document.createElement('link'); pl.rel = 'preload'; pl.as = 'script'; pl.href = 'https://c.daily.co/call-machine/versioned/0.87.0/static/call-machine-object-bundle.js'; document.head.append(pl);
    loadVapi().catch(() => {});
    try {   // the microphone comes first, so a call never starts deaf
      const ms = await navigator.mediaDevices.getUserMedia({ audio: true }); ms.getTracks().forEach(t => t.stop());
    } catch (_) {
      vUI('idle', 'Talk to SEVORA');
      add('n', /Instagram|FBAN|FBAV|FB_IAB/i.test(navigator.userAgent) ? 'Instagram and Facebook block the microphone in their own browser. Tap the ⋯ at the top, choose “Open in browser”, then try again. Or type here.' : 'Your browser is blocking the microphone. Allow it for this page and try again, or type here instead.');
      return;
    }
    try {
      await loadVapi();
      if (!vapi) {
        vapi = new window.SevVapi(VAPI_PUBLIC);
        vapi.sleep = () => Promise.resolve();   // the library waits a fixed second on phones for the microphone; we already have it
        vapi.on('call-start', () => { vUI('live', 'End call'); add('n', 'Voice call started. Speak naturally.'); });
        vapi.on('call-end', () => { vUI('idle', 'Talk to SEVORA'); add('n', 'Call ended.'); });
        vapi.on('error', () => { vUI('idle', 'Talk to SEVORA'); add('n', "The voice line didn't connect. Check your microphone, or type here instead."); });
        vapi.on('message', m => {
          if (!(m && m.type === 'transcript' && m.transcriptType === 'final' && m.transcript)) return;
          const cls = m.role === 'user' ? 'v u2' : 'v', last = log.lastElementChild;
          // speech arrives in short pieces: keep adding to the same bubble until the other side speaks
          if (last && last.className === 'sva-m ' + cls) { last.textContent += ' ' + m.transcript.trim(); log.scrollTop = log.scrollHeight; }
          else add(cls, m.transcript.trim());
        });
      }
      // Indian voice for India (set on the assistant), British or American for everyone else
      let z = ''; try { z = Intl.DateTimeFormat().resolvedOptions().timeZone || ''; } catch (_) {}
      const v = /Kolkata|Calcutta/.test(z) ? null : /^(America|US|Canada)\//.test(z) ? ['db6b0ed5-d5d3-463d-ae85-518a07d3c2b4', 'en-US'] : ['62ae83ad-4f6a-430b-af41-a9bede9286ca', 'en-GB'];
      await vapi.start(CONCIERGE, v ? { voice: { provider: 'cartesia', model: 'sonic-3.6', voiceId: v[0], language: v[1] } } : undefined);
    } catch (e) { vUI('idle', 'Talk to SEVORA'); add('n', "The voice line didn't connect. Check your microphone permission, or type here instead."); }
  }

  /* ---------- wire the floating button ---------- */
  function wire() {
    // button styles load with the page (the panel's styles load on first open)
    const bs = document.createElement('style');
    bs.textContent = '.ask{bottom:max(var(--ask-b,20px),env(safe-area-inset-bottom,0px)) !important;transition:bottom .3s ease,opacity .25s,transform .3s,border-color .3s}.ask img{width:28px;height:28px;object-fit:contain;display:block;filter:drop-shadow(0 0 8px rgba(217,168,95,.45))}';
    document.head.append(bs);
    badgeGap();
    // the page-transition script also listens for link clicks, so catch this one first (window, capture phase)
    window.addEventListener('click', e => {
      const a = e.target && e.target.closest && e.target.closest('a.ask');
      if (!a) return;
      e.preventDefault(); e.stopImmediatePropagation(); open();
    }, true);
    document.querySelectorAll('a.ask').forEach(a => {
      ['pointerenter', 'touchstart', 'focus'].forEach(ev => a.addEventListener(ev, wake, { once: true, passive: true }));
    });
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', wire); else wire();
  // the badge is added by Netlify a moment after load: watch for it
  try { new MutationObserver(() => badgeGap()).observe(document.body, { childList: true }); } catch (e) {}
  addEventListener('resize', badgeGap); addEventListener('load', badgeGap); setTimeout(badgeGap, 1500); setTimeout(badgeGap, 4000);
  window.SEV_ASK = { open, close };
})();
