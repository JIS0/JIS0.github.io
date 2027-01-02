/* Sends recordings to the private corrections service. The connection code is "https://address#secret" and stays on this device. */
const Checker = {
  parts() { const m = /^(https:\/\/[^\s#]+|http:\/\/localhost:\d+)#([\w-]{24,})$/.exec(Store.get('code') || ''); return m && { url: m[1].replace(/\/$/, ''), key: m[2] }; },
  on() { return !!this.parts(); }, forget() { Store.set('code', ''); },
  async ask(path, opts = {}) {
    const p = this.parts(); if (!p) throw Error('code');
    const r = await fetch(p.url + path, { ...opts, headers: { Authorization: 'Bearer ' + p.key, ...opts.headers }, signal: AbortSignal.timeout(opts.body ? 90000 : 15000) });
    if (r.status === 401) throw Error('code'); if (!r.ok) throw Error('status ' + r.status); return r.json();
  },
  /* returns what went wrong, or '' */
  async connect(text) {
    Store.set('code', text.replace(/\s+/g, '')); if (!this.on()) { this.forget(); return 'That is not a full connection code. Copy all of it and paste it again.'; }
    try { await this.ask('/ready'); return ''; } catch (e) { this.forget(); return e.message === 'code' ? 'That code was not accepted.' : 'The corrections service did not answer. Check the internet and try again.'; }
  },
  /* round 1 -> up to two mistakes */
  async check(blob, id) { const j = await this.wait('/check?id=' + id, blob); return { fixes: j.fixes.slice(0, 2), phrases: (j.phrases || []).slice(0, 2), words: j.words || 0 }; },
  /* round 2 -> up to three words that were hard to understand in any round so far, or the least clear one */
  async say(blob, id) { return (await this.wait('/say?id=' + id, blob)).say; },
  /* her saved lists; change = { drop: [list, id] } or { add: [fixes] } */
  me(change) { return this.ask('/me', change ? { method: 'POST', body: JSON.stringify(change), headers: { 'Content-Type': 'text/plain' } } : {}); },
  /* round 3, with the mistakes she was shown -> fixed, still or unused for each */
  async follow(blob, fixes, id) { return (await this.wait('/follow?id=' + id, new Blob([JSON.stringify(fixes.map(({ kind, said, better, mark }) => ({ kind, said, better, mark }))) + '\n', blob], { type: blob.type }))).follow; },
  /* the whole story, once every round is on the home server -> { review: { well, work, next } or null if there were too few words, say: the words to say clearly from all rounds } */
  async review(topic, ids, scene) { return (await this.wait('/review', new Blob([JSON.stringify({ topic, ids, scene })], { type: 'text/plain' }))); },
  /* her first answer in a role play -> what the other person says next, or null */
  async reply(blob, scene, id) { return (await this.wait('/reply?id=' + id, new Blob([JSON.stringify(scene) + '\n', blob], { type: blob.type }))).reply; },
  /* a round that was not checked, so that the review can use it */
  send(blob, about) { return this.ask('/send', { method: 'POST', body: new Blob([JSON.stringify(about) + '\n', blob], { type: blob.type }), headers: { 'Content-Type': blob.type } }); },
  async wait(path, body) {
    const { id } = await this.ask(path, { method: 'POST', body, headers: { 'Content-Type': body.type } }); let misses = 0;
    for (const end = Date.now() + 300000; Date.now() < end;) {
      await new Promise(r => setTimeout(r, 1500)); let j;
      try { j = await this.ask('/check/' + id); misses = 0; } catch (e) { if (e.message === 'code' || e.message === 'status 404' || ++misses > 5) throw e; continue; }   // a locked phone drops a request or two
      if (j.state === 'failed') throw Error('failed'); if (j.state === 'done') return j;
    }
    throw Error('slow');
  }
};
