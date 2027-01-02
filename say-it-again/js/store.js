/* Stories and recordings live in IndexedDB on this device. If the browser blocks that, they stay in memory and the page says so. */
const Store = {
  db: null, kept: true, mem: { stories: new Map(), audio: new Map() },
  open() {
    return new Promise(done => {
      const fail = () => { this.kept = false; done(); };
      try {
        const q = indexedDB.open('say-it-again', 1);
        q.onupgradeneeded = () => ['stories', 'audio'].forEach(n => q.result.createObjectStore(n, { keyPath: 'id' }));
        q.onsuccess = () => { this.db = q.result; this.db.onclose = () => { this.db = null; this.open(); }; done(); };
        q.onerror = q.onblocked = fail;
      } catch { fail(); }
    });
  },
  run(names, mode, work) {
    return new Promise((ok, no) => {
      const t = this.db.transaction(names, mode); let r;
      t.oncomplete = () => ok(r && r.result); t.onerror = t.onabort = () => no(t.error);
      r = work(t);
    });
  },
  /* saves the story and its new recording together, so neither is left without the other */
  async add(story, audio) {
    if (this.db) await this.run(['stories', 'audio'], 'readwrite', t => { t.objectStore('audio').put(audio); return t.objectStore('stories').put(story); });
    else { this.mem.audio.set(audio.id, audio); this.mem.stories.set(story.id, story); }
  },
  async save(story) { if (this.db) await this.run(['stories'], 'readwrite', t => t.objectStore('stories').put(story)); else this.mem.stories.set(story.id, story); },
  async audio(id) { return this.mem.audio.get(id) || (this.db ? this.run(['audio'], 'readonly', t => t.objectStore('audio').get(id)) : undefined); },
  async all() {
    const a = this.db ? await this.run(['stories'], 'readonly', t => t.objectStore('stories').getAll()) : [];
    const m = new Map(a.map(s => [s.id, s])); this.mem.stories.forEach(s => m.set(s.id, s));
    return [...m.values()].sort((x, y) => y.created - x.created);
  },
  /* drops some recordings, and the story itself unless a shorter version of it is given */
  async drop(story, ids, keep) {
    ids.forEach(i => this.mem.audio.delete(i)); if (keep) { if (this.mem.stories.has(story.id)) this.mem.stories.set(story.id, keep); } else this.mem.stories.delete(story.id);
    if (this.db) await this.run(['stories', 'audio'], 'readwrite', t => { ids.forEach(i => t.objectStore('audio').delete(i)); return keep ? t.objectStore('stories').put(keep) : t.objectStore('stories').delete(story.id); });
  },
  get(k) { try { return localStorage.getItem('say-it-again.' + k); } catch { return null; } },
  set(k, v) { try { localStorage.setItem('say-it-again.' + k, v); } catch { } }
};
