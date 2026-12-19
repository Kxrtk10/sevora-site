/* Real AI for the SEVORA chat demos on the public website.
   Inside Claude the demos use Claude's own AI; on the website they call SEVORA Core, which asks Gemini.
   The demo's tools (book a slot, add to order...) still run here in the browser.
   If the AI can't be reached, the demo quietly falls back to its built-in demo mode. */
(() => {
  const API = 'https://sevora-core.onrender.com';
  const SITE = (location.pathname.split('/').pop() || '').replace('.html', '');

  // wake the server as soon as the page opens (the free plan sleeps when idle)
  let up = null;
  function wake() {
    if (!up) up = fetch(API + '/health', { cache: 'no-store' }).then(r => r.ok).catch(() => false);
    return up;
  }
  wake();

  function fail(code) { const e = new Error(code); e.code = code; return e; }

  async function post(body) {
    const ctl = new AbortController();
    const t = setTimeout(() => ctl.abort(), 30000);
    try {
      const r = await fetch(API + '/ai/chat', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body), signal: ctl.signal });
      if (r.status === 429) throw fail('rate_limited');
      if (!r.ok) throw fail('tools_unavailable');
      return await r.json();
    } catch (e) {
      throw e.code ? e : fail('tools_unavailable');
    } finally { clearTimeout(t); }
  }

  /* same shape as Claude's sample(): sample(messages, {tools, onText}) -> {text} */
  async function sample(messages, opts = {}) {
    const tools = opts.tools || [];
    const list = messages.slice();
    // the demos send their rules as the first message: give them to the model as instructions
    let system = '';
    if (list.length && list[0].role === 'user' && typeof list[0].content === 'string' && list[0].content.length > 300) system = list.shift().content;
    const turns = list.map(m => ({ role: m.role === 'assistant' ? 'assistant' : 'user', content: typeof m.content === 'string' ? m.content : JSON.stringify(m.content) }));
    const decl = tools.map(t => ({ name: t.name, description: t.description || '', parameters: t.inputSchema || t.parameters || {} }));

    for (let round = 0; round < 6; round++) {
      const out = await post({ system, messages: turns, tools: decl, site: SITE });
      if (!out.calls || !out.calls.length) {
        const text = out.text || '';
        if (opts.onText) opts.onText({ text });
        return { text };
      }
      // the model wants to use tools: run them here and send back what happened
      turns.push({ role: 'assistant', content: out.text || null, calls: out.calls });
      for (const c of out.calls) {
        const tool = tools.find(t => t.name === c.name);
        let result;
        try { result = tool ? await tool.execute(c.args || {}) : 'Unknown tool'; }
        catch (e) { result = 'Error: ' + (e && e.message ? e.message : String(e)); }
        if (result === undefined) result = 'done';
        turns.push({ role: 'tool', name: c.name, result: typeof result === 'object' ? result : String(result) });
      }
    }
    return { text: 'Done.' };
  }

  // the demos ask whether tools are supported before switching to "Live AI"
  sample.limits = async () => ((await wake()) ? { tools: true } : { tools: false });
  window.SevAI = sample;
})();
