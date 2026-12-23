/* The exact instructions the AI gets for judging work. Shared, so the exam on the Proof page tests the same thing the tools use. */
(() => {
  const CRIT = [['opening', 'Opening', 'Did the first lines earn attention?'], ['discovery', 'Questions', 'Did they learn about the buyer before selling?'], ['value', 'Clear value', 'Was the benefit specific to this buyer?'], ['proof', 'Proof', 'Were claims backed up honestly?'], ['objections', 'Handling doubts', 'Were doubts answered straight?'], ['close', 'Asking for the next step', 'Was there a concrete ask?']];
  window.SEVPrompts = {
    CRIT,
    score: ctx => `You are a strict, fair sales coach scoring the SELLER only. 5 is average, 8 is strong, 10 is rare. If something never happened, score it 1 to 3. Judge only what is in the transcript.\n${ctx}\n\nCriteria: ${CRIT.map(c => `${c[0]} (${c[2]})`).join(', ')}.\nJSON: {"summary":"two plain sentences to the seller: what decided this meeting","criteria":[{"k":"criterion key","score":0-10,"quote":"exact words copied from a SELLER line that show this, or empty","fix":"one concrete thing to do next time, max 24 words"}]}`,
    critic: (ctx, ch, d) => `You are the Critic: the busy person receiving this ${ch} message, and also a strict fact-checker. 9 or 10 means you would reply. Most first drafts deserve 5 to 7.\n${ctx}\n\nMESSAGE:\n"""${d}"""\n\nCheck: is every claim supported by the notes or the seller's own words? Is it about them or about the seller? Is the ask small? Does it sound human? JSON: {"score":0-10,"unsupported":["any claim not supported, copied exactly"],"problem":"the biggest weakness, max 24 words","fix":"what to change, max 24 words"}`
  };
})();
