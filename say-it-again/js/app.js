/* Screens and buttons. SCREENS[name]() returns the HTML; ACTIONS[name](button, event) runs for data-a="name". */
const app = document.getElementById('app'), nav = document.getElementById('nav'), live = document.getElementById('live'), $ = s => app.querySelector(s);
const esc = s => String(s).replace(/[&<>"']/g, c => `&#${c.charCodeAt(0)};`);
const clock = s => { s = Math.max(0, Math.ceil(s)); return Math.floor(s / 60) + ':' + String(s % 60).padStart(2, '0'); };
const mins = s => s < 60 ? `${s} seconds` : `${Math.floor(s / 60)} minute${s < 120 ? '' : 's'}${s % 60 ? ` ${s % 60} seconds` : ''}`;
const date = t => new Date(t).toLocaleDateString(undefined, { weekday: 'short', day: 'numeric', month: 'short' });
const dayNo = t => { const d = new Date(t); return Math.round(Date.UTC(d.getFullYear(), d.getMonth(), d.getDate()) / 864e5); };
const rnd = a => a[Math.floor(Math.random() * a.length)];
const PLAY = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M7 3.800v16.400a1 1 0 0 0 1.500.860l13-8.200a1 1 0 0 0 0-1.720l-13-8.200A1 1 0 0 0 7 3.800z"/></svg>';
const PAUSE = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 4h5v16H5zM14 4h5v16h-5z"/></svg>';
const SPEAK = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 9.500v5h3.500L12.500 19V5L7.500 9.500z"/><path d="M15.500 9a4.200 4.200 0 0 1 0 6M18 6.500a7.800 7.800 0 0 1 0 11" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"/></svg>';
const onIphone = 'standalone' in navigator && navigator.maxTouchPoints > 1;   // only Apple's browsers have navigator.standalone
const installed = navigator.standalone === true || matchMedia('(display-mode: standalone)').matches;

let view = 'today', back = 'today', story = null, past = [], note = '', asking = false, own = false, busy = false, fixAt = 0, answer = false, codeBox = false;
let topic = Store.get('topic') || '', topicAt = +Store.get('topicat') || 0, talk = Store.get('talk') || '', talkAt = +Store.get('talkat') || 0, len = LENGTHS[Store.get('len')] ? Store.get('len') : 'usual', starter = { text: '', last: '', at: 0 }, out = false;
let voice = Store.get('voice') || 'en-GB', openTopic = '', seenO = 0;   // voice: which English reads sentences aloud

const complete = s => s.tellings.length >= s.lens.length, stories = () => past.filter(s => s.kind !== 'check'), checks = () => past.filter(s => s.kind === 'check' && complete(s));
const questions = s => { const x = [...TOPICS, ...CHECKS].find(a => a[0] === s.topic); return x ? x.slice(1) : ['Where and when was it?', 'What happened?', 'How did it end?']; };
const unfinished = () => past.find(s => s.tellings.length && !complete(s) && dayNo(Date.now()) - dayNo(s.created) < 2);
const checkDue = () => !checks().some(c => dayNo(c.created) === dayNo(Date.now()));   // one 2-minute talk every day
/* One nobody has used yet, or else one of the ten from longest ago, so a topic never comes back soon. */
const nextOf = (list, used, not) => { const last = t => used.find(s => s.topic === t)?.created || 0, all = list.map(a => a[0]).filter(t => !not.includes(t)), free = all.filter(t => !last(t)); return rnd(free.length ? free : all.sort((a, b) => last(a) - last(b)).slice(0, 10)); };
const newTalk = () => { talk = nextOf(CHECKS, past.filter(s => s.kind === 'check'), [talk]); talkAt = Date.now(); Store.set('talk', talk); Store.set('talkat', String(talkAt)); };
const talkTopic = () => { if (!CHECKS.some(c => c[0] === talk) || checks().some(s => s.topic === talk && s.created > talkAt)) newTalk(); return talk; };
const newTopic = () => { topic = nextOf(TOPICS, tales(), [topic]); topicAt = Date.now(); Store.set('topic', topic); Store.set('topicat', String(topicAt)); };
const told = () => tales().some(s => s.topic === topic && complete(s) && s.created > topicAt);   // since it was offered: in time, old topics come back
const begin = (kind, topic, lens, more = {}) => { story = { ...more, id: 's' + Date.now(), kind, created: Date.now(), topic, lens: lens.slice(), tellings: [], score: 0 }; show('ready'); };

/* after telling 1 come the fixes, if there are any left to do */
const todo = (s, n) => { const t = s?.tellings[n]; return !!t && (n === 0 ? !['check', 'play'].includes(s.kind) && !t.fixes : n === 1 ? sayable(s) : followable(s)); };
const toFix = () => story.tellings.length === 1 && story.tellings[0].fixes ? story.tellings[0].fixes.findIndex(f => !f.done) : -1;
/* Feedback belongs to round 1: tellings[0].fixes is missing until it has been checked. chk holds what is happening now: busy, failed, offline or code. */
const chk = {}, unchecked = () => Checker.on() ? tales().filter(s => { const t = s.tellings[0]; return t && !t.fixes && !t.quiet && chk[t.id] !== 'busy'; }) : [];
const found = t => (t.fixes || []).filter(f => f.done !== 'no'), things = (n, w) => `${n === 1 ? 'one' : 'two'} ${w}${n === 1 ? '' : 's'}`;
/* Her lists live on the home server. This device keeps a copy, so they also open without internet. */
let me = { phrases: [], words: [], say: false, review: false, week: null, o: null }; try { me = { ...me, ...JSON.parse(Store.get('me') || '{}') }; } catch { }
function keep(x) { if (!x?.phrases) return; const more = (x.o?.words.length || 0) !== (me.o?.words.length || 0); me = x; Store.set('me', JSON.stringify(x)); if (more && ['after', 'story'].includes(view)) refresh(); else if (['words', 'week'].includes(view) || view === 'progress' && !codeBox || view === 'today' && newWeek() && !own) show(view, false); }
async function sync(change) { if (!Checker.on()) return; try { keep(await Checker.me(change)); } catch { } }
async function sendOld() {   // mistakes found before the lists existed
  if (Store.get('sent') || !Checker.on()) return; const add = tales().flatMap(s => found(s.tellings[0] || {}).filter(f => !f.id).map(({ kind, said, better }) => ({ kind, said, better })));
  try { keep(await Checker.me(add.length ? { add } : undefined)); Store.set('sent', '1'); } catch { }
}
const newWeek = () => Checker.on() && !!me.week && Number(Store.get('read') || 0) < me.week.at; let weekAt = 0;   // 0: the newest page
const weekCard = () => newWeek() ? `<div class="card"><h2>Your week in review</h2><p>See which mistakes came back in your stories, and the ideas behind them.</p><button class="dark" data-a="week">Read Last week</button></div>` : '';
const ways = t => (t?.phrases || []).filter(x => !x.no);
const sayable = s => { const t = s.tellings[1]; return Checker.on() && me.say && s.kind !== 'check' && !!t && !t.quiet && (!t.say || !t.say.length && !t.again); };   // none found used to mean nothing to show, so those are asked about once more
/* Round 3 shows whether she fixed them. Each fix then carries r3: { state: fixed, still or unused, and what she said }. */
const followable = s => { const t = s.tellings[2]; return Checker.on() && s.kind !== 'check' && !!t && !t.quiet && !t.follow && found(s.tellings[0]).length > 0; };
const r3 = s => { const f = found(s.tellings[0]); return !s.tellings[2]?.follow || !f.length ? '' : f.every(x => x.r3?.state === 'fixed') ? 'fixed' : f.some(x => x.r3?.state === 'still') ? 'still' : 'part'; };
const status = s => { const t = s.tellings[0]; if (['check', 'play'].includes(s.kind) || !t) return ''; const n = found(t).length; return chk[t.id] === 'busy' ? 'looking for mistakes…' : t.fixes ? (n ? things(n, 'mistake') + ' found' + (chk[s.tellings[2]?.id] === 'busy' ? ', checking round 3…' : { fixed: ', fixed in round 3', still: ', still to practise' }[r3(s)] || '') : 'no clear mistakes found') : Checker.on() && !t.quiet ? 'not checked yet' : ''; };
const leftToFix = s => s.tellings.length === 1 ? (s.tellings[0].fixes || []).filter(f => !f.done).length : 0;
const onward = () => { if (complete(story)) return show('story'); if (story.kind === 'play') { show('ready'); hearBack(story); return; } fixAt = toFix(); answer = false; show(fixAt >= 0 ? 'fix' : story.tellings.length === 1 && ways(story.tellings[0]).length && !story.tellings[0].seen ? 'ways' : 'ready'); };
const marked = f => `${esc(f.said.slice(0, f.mark[0]))}<mark>${esc(f.said.slice(...f.mark))}</mark>${esc(f.said.slice(f.mark[1]))}`;

/* ---- pieces ---- */
const discs = (lens, n, word = 'Round') => lens.length < 2 ? '' : `<ol class="discs" aria-label="${word}s">${lens.map((s, i) => `<li class="${i < n ? 'was' : i === n ? 'now' : ''}"><span class="disc" style="--d:calc(min(92px,24vw)*${Math.sqrt(s / lens[0]).toFixed(3)})">${i < n ? 'Done' : clock(s)}</span>${word} ${i + 1}</li>`).join('')}</ol>`;
const doneToday = () => tales().some(isToday);
const howTo = open => `<details${open ? ' open' : ''}><summary>How it works</summary><ol class="how"><li>Talk about one topic in English. Your voice is recorded.</li><li>${Checker.on() ? 'See your mistakes and better ways to say things.' : 'Listen to yourself.'}</li><li>Tell the same story two more times, a little faster.</li><li>${Checker.on() ? 'See what went well and what to work on. Then hear round 3 next to round 1.' : 'Hear how round 3 sounds next to round 1.'}</li></ol><p>It takes about 10 minutes. <button class="link" data-a="idea">Why three times?</button></p></details>`;
const bars = (levels, N = 48) => { const o = []; for (let i = 0; i < N; i++) { const a = Math.floor(i * levels.length / N), part = levels.slice(a, Math.max(a + 1, Math.floor((i + 1) * levels.length / N))); o.push(part.reduce((x, y) => x + y, 0) / (part.length || 1)); } const top = Math.max(.01, ...o); return o.map(v => Math.max(6, Math.round(100 * v / top))); };
const player = (s, i, name) => { const t = s.tellings[i]; return `<div class="tell" data-key="${esc(t.id)}" data-name="${esc(name)}"><button class="play" data-a="play" data-s="${esc(s.id)}" data-i="${i}" aria-label="Play ${esc(name)}">${PLAY}</button><div class="top"><span>${esc(name)}, ${clock(Math.round(t.secs))}</span><button class="link" data-a="save" data-s="${esc(s.id)}" data-i="${i}" aria-label="Save ${esc(name)} as a file">Save file</button></div><button class="wave" data-a="seek" data-s="${esc(s.id)}" data-i="${i}" tabindex="-1" aria-hidden="true">${bars(t.levels).map(h => `<i style="height:${h}%"></i>`).join('')}</button></div>`; };
const notes = () => (Store.kept ? '' : '<p class="note">This browser will not keep recordings after you close the page. Save each file first.</p>') + (note ? `<p class="note">${esc(note)}</p>` : '');
const listed = s => `<button class="past" data-a="open" data-s="${esc(s.id)}">${esc(s.topic)}<small>${s.kind === 'play' ? 'Role play, ' : ''}${date(s.created)}${complete(s) ? '' : `, ${s.tellings.length} of ${s.lens.length} ${s.kind === 'play' ? 'answers' : 'rounds'}`}${s.score ? `, you gave it ${s.score} out of 10` : ''}${status(s) ? `<br>${status(s)[0].toUpperCase() + status(s).slice(1)}` : ''}</small></button>`;
const scoreBox = s => `<fieldset><legend>Could you say what you wanted to say?</legend><p class="quiet">1 is not at all, 10 is completely.</p><div class="score">${Array.from({ length: 10 }, (_, i) => `<button data-a="score" data-k="${i + 1}" aria-pressed="${s.score === i + 1}">${i + 1}</button>`).join('')}</div></fieldset>`;

const NAMES = { past: 'Talking about the past', after_did: 'The verb after did', agreement: 'He, she and it verbs', since_for: 'Since and for', state: 'I know, not I am knowing', verb_form: 'Verb forms', compare: 'Comparing', plural: 'More than one', possessive: 'Belonging, with ’s', article: 'A, an and the', extra_prep: 'Extra small words', missing_prep: 'Missing small words', prep: 'Small words: in, on, at', pronoun: 'He, she, it and they', order: 'Word order', missing: 'Missing words' };
function habits() {
  const n = new Map(); for (const s of tales().slice(0, 20)) for (const f of s.tellings[0]?.fixes || []) if (f.done === 'yes') { const x = n.get(f.kind) || { c: 0, f }; x.c++; n.set(f.kind, x); }
  const top = [...n.values()].filter(x => x.c > 1).sort((a, b) => b.c - a.c).slice(0, 3);
  return top.length ? `<h2>Worth watching</h2><p>These came up more than once in your last 20 stories.</p><div class="card"><ul>${top.map(x => `<li><strong>${esc(NAMES[x.f.kind] || 'Grammar')}</strong>, ${x.c} times. ${esc(x.f.rule)}</li>`).join('')}</ul></div>` : '';
}
const codeCard = () => Checker.on() ? `<h2>Corrections are on</h2><p>After round 1, you get up to two mistakes to fix and better ways to say things. ${me.say ? 'After round 2, you get one to three words to say clearly. ' : ''}After round 3, you see if you fixed them${me.review ? ' and get a review of the whole story' : ''}.</p><div class="row"><button class="link" data-a="codeoff">Turn corrections off</button></div>`
  : `<h2>Corrections</h2><p>Get up to two mistakes to fix after round 1. You need a connection code.</p>${codeBox ? '<div class="card"><label for="code">Connection code</label><input id="code" autocomplete="off" autocapitalize="off" spellcheck="false"><div class="row"><button class="dark" data-a="codeon">Connect</button></div></div>' : '<div class="row"><button data-a="codebox">Enter the code</button></div>'}`;
const nextLabel = () => { const n = story.tellings.length, left = toFix(); return complete(story) ? 'Next: hear the change' : n === 1 && chk[story.tellings[0].id] === 'busy' ? 'Carry on without waiting' : left >= 0 ? (leftToFix(story) > 1 ? 'Next: fix two things' : 'Next: fix one thing') : n === 1 && ways(story.tellings[0]).length && !story.tellings[0].seen ? 'Next: better ways to say it' : `Next: round ${n + 1}`; };
const card = (h, p, b = '') => `<div class="card"><h2>${h}</h2><p>${p}</p>${b}</div>`;
const checkState = t => {   // everything except mistakes that were found
  const c = chk[t.id];
  return c === 'busy' ? card('Looking for mistakes…', 'This can take up to a minute. Listen to yourself while you wait.')
    : t.fixes ? (t.words < 5 ? card('I could not hear enough', 'Next time, hold the phone a little closer.') : card('No clear mistakes found', `${ways(t).length ? 'But some things could sound more natural. ' : ''}${t.words ? `I checked about ${t.words} words. ` : ''}Small mistakes can still slip past me.`))
    : !Checker.on() ? '<p class="quiet">Corrections are off. You can turn them on under Progress.</p>' : t.quiet ? ''
    : c === 'code' ? card('Corrections are off', 'The connection code no longer works. Enter a new one under Progress.')
    : c ? card('I could not check this one', 'You can try again, or carry on without corrections.', '<button data-a="look">Try again</button>')
    : card('Round 1 is not checked yet', 'Find up to two mistakes, and see if you fixed them in round 3.', '<button class="dark" data-a="look">Find mistakes</button>');
};
const r3State = s => { const c = chk[s.tellings[2]?.id]; return !followable(s) ? '' : c === 'busy' ? card('Checking round 3…', 'Did you fix your mistakes? This takes a few seconds.') : c === 'code' ? card('Corrections are off', 'The connection code no longer works. Enter a new one under Progress.')
  : card(c ? 'I could not check round 3' : 'Did you fix them in round 3?', c ? 'You can try again, or carry on.' : 'Round 3 goes to your home server and is deleted there after a week.', `<button class="dark" data-a="look3">${c ? 'Try again' : 'Check round 3'}</button>`); };
const r3Line = (f, i) => !f.r3 ? '' : f.r3.state === 'unused' ? '<p><strong>Not heard in round 3.</strong> I could not find this sentence there.</p>' : `<p><strong>${f.r3.state === 'fixed' ? 'You fixed it.' : 'Still to practise.'}</strong> In round 3 you said: “${esc(f.r3.said)}”</p><button class="link" data-a="clip3" data-i="${i}">Hear it in round 3</button>`;
/* ---- words and sentences to say, each with a button that reads it aloud ---- */
const speaker = (text, lang = voice) => `<button class="hear" data-a="speak" data-w="${esc(text)}" data-l="${lang}" aria-label="Hear ${esc(text)}, ${lang === 'en-GB' ? 'British' : 'American'} voice">${SPEAK}</button>`;
const ukOf = w => w.uk || [...me.words, ...me.o?.words || []].find(x => x.word.toLowerCase() === w.word.toLowerCase())?.uk;
const easyOf = w => (voice === 'en-GB' && ukOf(w) || w).easy;
const says = w => { const uk = ukOf(w), row = (name, x, lang) => `<span class="label">${name}</span><p><strong>${esc(x.easy)}</strong> <span class="quiet ipa">${esc(x.ipa)}</span></p>${speaker(w.word, lang)}`; return `<div class="two">${!uk ? row('American', w, 'en-US') : uk.ipa === w.ipa ? row('Both', w) : row('British', uk, 'en-GB') + row('American', w, 'en-US')}</div>`; };
const wordCard = (w, more = '', extra = '', tag = '') => `<div class="item"><div class="top"><h3 class="better">${esc(w.word)}${tag ? ` <span class="tag">${tag}</span>` : ''}</h3>${more}</div>${says(w)}${w.sound ? `<p>Listen for <strong>${esc(w.sound)}</strong>.${w.heard ? ` It sounded like ${esc(w.heard)}.` : ''} ${esc(w.tip || '')}</p>` : ''}${extra}</div>`;
const swap = (label, from, to, why, acts = '', more = '') => `<div class="item"><div class="two"><span class="label">${label}</span><p class="from">${from}</p><i></i><span class="label">Say</span><p class="better">${esc(to)}</p>${speaker(to)}</div><p>${why}</p>${more}${acts ? `<div class="row left">${acts}</div>` : ''}</div>`;
const newO = s => { const t = s.tellings.at(-1); return !t || s.kind === 'check' ? [] : (me.o?.words || []).filter(w => w.first * 1000 > s.created && w.first * 1000 < t.at + 9e5); };
const metBox = () => { const n = ['after', 'story'].includes(view) ? newO(story) : []; return n.length ? `<details class="found"><summary>You found ${n.length === 1 ? 'a tricky word' : n.length + ' tricky words'} with an o sound: ${n.map(w => esc(w.word)).join(', ')}</summary><div>${n.map(w => wordCard(w, '', `<p>${esc(w.tip)}</p>`)).join('')}<p class="quiet">${n.length === 1 ? 'It is' : 'They are'} saved in My words. This does not mean that you said ${n.length === 1 ? 'it' : 'them'} wrong. Listen and compare.</p></div></details>` : ''; };
const wayCard = (x, i) => swap('You said', marked(x), x.to, esc(x.why), `<button class="link" data-a="noway" data-i="${i}">Not for me</button>`);
const wayList = t => (t.phrases || []).map((x, i) => x.no ? '' : wayCard(x, i)).join('');
const sayBox = s => {
  const t = s.tellings[1], c = chk[t?.id]; if (!t || t.quiet || !Checker.on()) return '';
  const place = w => { const n = w.round || 2; return s.kind === 'play' ? `your ${n === 2 ? 'second' : 'first'} answer` : 'round ' + n; };
  if (t.say?.length || t.say && t.again) return t.say.length ? `${t.say[0].polish ? '<h2>One word to polish</h2><p>Every word was easy to understand. This one was the least clear, so say it aloud three times.</p>' : '<h2>Words to say clearly</h2><p>Hear each word, then say it aloud three times. The capitals show the strong part.</p>'}${t.say.map((w, i) => wordCard(w, '', `${w.times > 1 ? `<p class="quiet">This came up in ${w.times} rounds.</p>` : ''}<button class="link" data-a="clip2" data-i="${i}">Hear yourself say it in ${place(w)}</button>`)).join('')}` : card('No word to show this time', 'I could not hear enough clear words in this recording.');
  if (!me.say) return '';
  return c === 'busy' ? card('Checking your pronunciation…', 'This takes about 20 seconds. Listen to yourself while you wait.') : c ? card('I could not check your pronunciation', 'You can try again, or carry on.', '<button data-a="look2">Try again</button>') : card('Pronunciation is not checked yet', `Find the words in ${s.kind === 'play' ? 'your second answer' : 'round 2'} that were hard to understand.`, '<button class="dark" data-a="look2">Check it</button>');
};
const lookBox = () => {
  const n = story.tellings.length, t = story.tellings[0], left = leftToFix(story);
  if (!n || story.kind === 'check') return '';
  if (story.kind === 'play') return view === 'story' ? sayBox(story) : '';
  if (view === 'story') { const more = (n === 1 && left ? card(left > 1 ? 'Two things to fix' : 'One thing to fix', 'Do this before round 2.', `<button class="dark" data-a="carry">${left > 1 ? 'Fix them now' : 'Fix it now'}</button>`)
    : found(t).length ? `<h2>Mistakes in round 1</h2><p>The underlined part needs to change.</p>${r3State(story)}${t.fixes.map((f, i) => f.done === 'no' ? '' : swap('You said', marked(f), f.better, esc(f.rule), `<button class="link" data-a="clip" data-i="${i}">Hear it in round 1</button><button class="link" data-a="notsaid" data-i="${i}">I didn’t say that</button>`, r3Line(f, i))).join('')}` : checkState(t)) + (ways(t).length ? `<h2>Better ways to say it</h2>${wayList(t)}` : ''); return (reviewOf(story) && more && !(n === 1 && left) ? `<details><summary>Checks from round 1</summary><div>${more}</div></details>` : more) + sayBox(story); }
  if (n > 1) {
    if (view !== 'after' || !Checker.on()) return '';
    if (n === 2) { const b = sayBox(story); if (b) return b; }
    if (!complete(story)) return `<p class="quiet">${found(t).some(f => !f.done) ? 'Round 1 had something to fix. You will see it at the end.' : found(t).length ? 'After round 3, you will see if you fixed your mistakes.' : 'New mistakes are only checked in round 1.'}</p>`;
    const f = found(t), ok = f.filter(x => x.r3?.state === 'fixed').length, on = 'The next screen shows what you said.';
    return chk[t.id] === 'busy' ? checkState(t) : r3State(story) || (!r3(story) ? '' : ok === f.length ? card(ok > 1 ? 'You fixed both mistakes' : 'You fixed your mistake', on) : r3(story) === 'still' ? card(ok ? 'You fixed one of two' : 'Still to practise', on) : card(ok ? 'You fixed one of two' : 'Your corrected sentences', ok ? on : 'I could not find them in round 3. Next time, try to use them.'));
  }
  if (left) return card(left > 1 ? 'Two things to fix' : 'One thing to fix', 'Do this before round 2.', view === 'ready' ? `<button class="dark" data-a="carry">${left > 1 ? 'Fix them now' : 'Fix it now'}</button>` : '');
  return t.fixes?.length || (view === 'ready' && !Checker.on()) ? '' : checkState(t);
};

/* ---- every screen: a yellow top with the title, then a light sheet for reading ---- */
const head = (label, title, more = '') => `<header class="hero"><div class="in"><div class="bar"><p class="label">${label}</p><button class="q" data-a="help" aria-label="Help for this page">?</button></div><h1 tabindex="-1">${title}</h1>${more}</div></header>`;
const sheet = (html, dock = '') => `<div class="sheet"><div class="in">${html}</div>${dock ? `<div class="dock"><div class="in">${dock}</div></div>` : ''}</div>`;
const lookAll = () => lookBox() + metBox();
const DAYS7 = () => { const t = dayNo(Date.now()), did = new Set(past.flatMap(s => s.tellings.map(x => dayNo(x.at)))), week = Array.from({ length: 7 }, (_, i) => t - 6 + i), n = week.filter(d => did.has(d)).length; return [n, `<div class="days" role="img" aria-label="Practised on ${n} of the last 7 days">${week.map(d => `<span class="${did.has(d) ? 'did' : ''}"><i></i>${new Date(d * 864e5).toLocaleDateString(undefined, { weekday: 'short', timeZone: 'UTC' })}</span>`).join('')}</div>`]; };

/* The 40 words with an o sound: a ring for each one, filled when she has used the word. Hidden words are not even on this phone. */
const oBox = () => {
  const o = me.o; if (!o?.all) return ''; const n = o.words.length;
  return `<h2>Tricky o sounds</h2><div class="os" role="img" aria-label="${n} of ${o.all} words found">${Array.from({ length: o.all }, (_, i) => `<i${i < n ? ' class="on"' : ''}></i>`).join('')}</div><p>${n === o.all ? 'You have found them all.' : n ? `You have found ${n} of ${o.all}. The others stay hidden until you use them in a story.` : `${o.all} words are hidden here. Each one opens when you use it in a story.`}</p><button class="link" data-a="topic" data-k="o">Why are o sounds tricky?</button>
  ${o.groups.map(g => { const list = o.words.filter(w => w.group === g.key); return list.length ? `<details${list.some(w => w.first > seenO) ? ' open' : ''}><summary>${esc(g.title)} <small>${list.length} of ${g.all}</small></summary><div>${g.key === 'odd' ? '' : `<p>${esc(list[0].tip)}</p>`}${list.map(w => wordCard(w, '', g.key === 'odd' ? `<p>${esc(w.tip)}</p>` : '', w.first > seenO ? 'New' : '')).join('')}</div></details>` : ''; }).join('')}`;
};

/* ---- screens ---- */
const SCREENS = {
  today() {
    const open = !mode && unfinished(), home = onIphone && !installed ? '<div class="card"><h2>Put this on your Home Screen first</h2><p>In Safari, tap Share, then Add to Home Screen, and open it from there. Recordings made here in Safari do not move across.</p></div>' : '', now = mode || suggest(), rest = home + notes() + weekCard();
    const times = `<details><summary>Change the time</summary><div class="pick" role="group" aria-label="Time to talk">${Object.entries(LENGTHS).map(([k, [name, l]]) => `<button data-a="len" data-k="${k}" aria-pressed="${k === len}">${name}<small>${l.slice(0, now === 'play' ? 2 : 3).map(clock).join(', ')}</small></button>`).join('')}</div></details>`;
    if (open) { const n = open.tellings.length, left = leftToFix(open), play = open.kind === 'play';
      return head(`Your ${play ? 'role play' : 'story'} is not finished`, esc(open.topic), `${discs(open.lens, n, play ? 'Answer' : 'Round')}<p class="mid">${play ? `Next: your second answer, in ${mins(open.lens[n])}.` : left ? `Next: fix ${left > 1 ? 'two things' : 'one thing'}, then round 2.` : `Next: round ${n + 1}. Tell the same story in ${mins(open.lens[n])}.`}</p><button class="go" data-a="resume" data-s="${esc(open.id)}">Carry on</button>`) + sheet(`${rest}<h2>Or start something else</h2>${modeBar('')}`); }
    if (!now) { const [, days] = DAYS7(); return head('Today', 'Done for today', `<p>You did both parts. Come back tomorrow for something new.</p>${days}`) + sheet(`${rest}<h2>Want to do more?</h2>${modeBar('')}`); }
    const parts = !tales().some(complete) ? MODES[now] : now === 'story' ? (doneToday() ? 'One more story' : 'Today, part 1 of 2') : !doneToday() || part2() ? MODES[now] : 'Today, part 2 of 2', start = '<p class="mid quiet">Recording does not start yet.</p>';
    if (now === 'play') { const x = sceneNow(); return head(parts, esc(x.title), `${modeBar(now)}<p>${esc(x.you)}</p><p>You talk to <strong>${esc(low(x.name))}</strong>, ${esc(x.role)}.</p><div class="row left"><button data-a="otherscene">Another scene</button></div><button class="go" data-a="play1">Start the scene</button>${start}`) + sheet(`${rest}<h2>How it works</h2><ol class="how"><li>${esc(x.name)} speaks to you. You give one long answer.</li><li>${esc(x.name)} is not sure yet, and asks you one more thing.</li><li>You give a second long answer.${Checker.on() && me.review ? ' Then you get a review.' : ''}</li></ol>${times}`); }
    if (now === 'check') return head(parts, esc(talkTopic()), `${modeBar(now)}<p>Talk once for 2 minutes about something new, without practice.</p><div class="row left"><button data-a="othertalk">Another topic</button></div><button class="go" data-a="check">Start</button>${start}`) + sheet(`${rest}<h2>Why only once?</h2><p>Real conversations come without practice. Every talk is kept under Progress, so you can hear how you change.</p>`);
    return head(parts, esc(topic), `${modeBar(now)}<div class="row left"><button data-a="shuffle">Another topic</button><button data-a="own" aria-expanded="${own}">My own topic</button></div>
    ${own ? '<div class="card"><label for="mine">What do you want to talk about?</label><input id="mine" maxlength="80" autocomplete="off" enterkeyhint="done"><div class="row"><button class="dark" data-a="useown">Use this topic</button></div></div>' : ''}
    ${discs(LENGTHS[len][1], 0)}<p class="mid">Tell this story in English, three times.</p><button class="go" data-a="begin">Start</button>${start}`) + sheet(`${home}${notes()}
    ${tales().length ? '' : howTo(true)}${times}${weekCard()}`);
  },
  stories() { return head(stories().length ? `${stories().length} ${stories().length === 1 ? 'story' : 'stories'} so far` : 'Nothing here yet', 'My stories', stories().length ? '<p>Tap a story to hear it and see what to work on.</p>' : '<p>Your recordings are kept here after you tell a story.</p><button class="go" data-a="home">Tell your first story</button>') + sheet(`${notes()}${unchecked().length ? `<div class="card"><h2>${unchecked().length === 1 ? 'One story is' : unchecked().length + ' stories are'} not checked yet</h2><p>Find mistakes in what you already recorded. They go to your home server and are deleted there after a week.</p><button class="dark" data-a="lookall">Find mistakes</button></div>` : ''}<div class="list">${stories().map(listed).join('')}</div><details><summary>Where do my recordings go?</summary><p>${Checker.on() ? `Recordings stay on this device. Each round also goes to your home server to be checked. It is kept there for a week, so that someone can go through it with you, and then deleted.${me.review ? ' For your review, the words of your story go to an AI service on the internet, but never your voice. That service is listed as keeping nothing.' : ''} Words and sentences to practise are kept there as text.` : 'Recordings stay on this device. Nothing is sent anywhere.'}</p></details>`); },
  progress() {
    const c = checks(), [n, days] = DAYS7(), f = c.at(-1), l = c[0];
    return head('Progress', n === 0 ? 'No practice yet this week' : `${n} ${n === 1 ? 'day' : 'days'} in the last week`, `${days}<p>Try to practise every day. If you miss a day, just carry on the next day.</p>`) + sheet(`${notes()}
    ${me.review && Checker.on() ? `<div class="card"><h2>Last week</h2><p>${me.week ? `The mistakes that came back in your stories, and the ideas behind them. Written on ${date(me.week.at * 1000)}.` : 'The app reads all your stories of the week together and shows you which mistakes come back, and why.'}</p><button class="dark" data-a="week">${me.week ? 'Read Last week' : 'How it works'}</button></div>` : habits()}
    <h2>2-minute talks</h2>${!c.length ? '<p>Talk for 2 minutes about something new, without practice. Later you can compare the first one with the latest.</p><button class="go" data-a="check">Record the first one</button>'
      : c.length === 1 ? `<p>This is your first talk. ${checkDue() ? 'Today’s talk is ready.' : 'The next one is ready tomorrow.'}</p>${player(f, 0, 'First talk')}${checkDue() ? '<button class="go" data-a="check">Start today’s talk</button>' : ''}<h3>All talks</h3><div class="list">${listed(l)}</div>`
        : `<p>Hear how you have changed. Low, flat parts are pauses.</p>${player(f, 0, 'First, ' + date(f.created))}${player(l, 0, 'Latest, ' + date(l.created))}<button class="go" data-a="thennow">Play the first, then the latest</button>${checkDue() ? '<div class="row"><button class="dark" data-a="check">Start today’s talk</button></div>' : ''}<details><summary>All talks <small>${c.length}</small></summary><div class="list">${c.map(listed).join('')}</div></details>`}
    <h2>Voice</h2><p>Which English do you want to hear when the app reads a sentence?</p><div class="pick" role="group" aria-label="Voice">${[['en-GB', 'British'], ['en-US', 'American']].map(([k, name]) => `<button data-a="voice" data-k="${k}" aria-pressed="${k === voice}">${name}</button>`).join('')}</div>${codeCard()}`);
  },
  ready() {
    if (story.kind === 'play') return readyPlay();
    const n = story.tellings.length, check = story.kind === 'check', time = mins(story.lens[n]), fix = n ? [...(story.tellings[0].fixes || []).filter(f => f.done === 'yes').map(f => f.better), story.tellings[n - 1].note].filter(Boolean) : [], use = n ? ways(story.tellings[0]).map(x => x.to) : [];
    const hard = n === 2 ? story.tellings[1].say || [] : [], clear = n ? [...hard, ...newO(story).filter(w => !hard.some(x => x.word === w.word.toLowerCase())).slice(0, 3)] : [], box = (h, list) => list.length ? `<h2>${h}</h2><ul>${list.map(x => `<li>${x}</li>`).join('')}</ul>` : '';
    return head(esc(story.topic), check ? 'Talk for 2 minutes' : ['Round 1: tell the story', 'Round 2: tell it again', 'Round 3: one last time'][n], `${n ? discs(story.lens, n) : ''}<p>${n === 0 ? `Think about the questions first. Then tap the button and talk for up to ${time}.` : `Tell the same story in ${time}. Skip small details, but get to the end.`}</p>`) + sheet(`${notes()}<div id="look" role="status">${lookBox()}</div>
    ${n === 0 ? `<h2>Think about</h2><ul class="ask">${questions(story).map(q => `<li>${esc(q)}</li>`).join('')}</ul>` : ''}${n === 0 && !check && goal() ? `<div class="card"><h2>Your goal from last time</h2><p>${esc(goal())}</p></div>` : ''}${box('Say it this way in this round', fix.map(esc))}${box('Try to use', use.map(esc))}${box('Say these words clearly', clear.map(w => `${esc(w.word)}: <strong>${esc(easyOf(w))}</strong>`))}
    <div class="row"><button class="link" data-a="leave">Stop for now</button></div>`, '<button class="go" data-a="record">Start talking</button><p class="mid quiet">Recording starts when you tap. Mistakes are fine.</p>');
  },
  rec() {
    if (story.kind === 'play') return recPlay();
    const n = story.tellings.length;
    return `<div class="in rec"><h1 tabindex="-1" class="small mid">${story.kind === 'check' ? '2-minute talk' : `Round ${n + 1} of ${story.lens.length}`}</h1><p class="mid">${esc(story.topic)}</p>
    <div class="stage"><i class="halo"></i><i class="fill"></i><span class="time" role="timer">${clock(story.lens[n])}</span></div><div class="say" id="say"><b>Talk now</b><span>You are being recorded.</span></div>
    <button class="go" data-a="finish">I’ve finished</button><div class="row"><button data-a="stuck">Help me go on</button><button data-a="cancel">Start again</button></div></div>`;
  },
  after() {
    const n = story.tellings.length, t = story.tellings[n - 1];
    return head(esc(story.topic), `Round ${n} is done`, `<div class="card">${player(story, n - 1, 'Round ' + n)}</div>`) + sheet(`${notes()}<div id="look" role="status">${lookAll()}</div>${complete(story) && reviewable(story) && coached[story.id] === 'busy' ? '<p class="quiet" id="soon">I am writing your review. You will see it on the next screen.</p>' : ''}
    ${n < story.lens.length ? `<details${t.note ? ' open' : ''}><summary>Write a note for the next round</summary><div><label for="note">What do you want to say better?</label><textarea id="note" rows="2" maxlength="300" placeholder="For example: I went, not I go">${esc(t.note || '')}</textarea></div></details>` : ''}
    <div class="row"><button class="link" data-a="redo">Record again</button><button class="link" data-a="leave">Stop for now</button></div>`, `<button class="go" data-a="next">${nextLabel()}</button>`);
  },
  story() {
    if (story.kind === 'play') return storyPlay();
    const n = story.tellings.length, check = story.kind === 'check', full = complete(story);
    return head(`${check ? '2-minute talk, ' : full ? 'All three rounds are done, ' : ''}${date(story.created)}`, esc(story.topic), n > 1 ? `<button class="go" data-a="compare">Play round 1, then round ${n}</button><p class="mid">Can you hear fewer pauses at the end?</p>` : '') + sheet(`${notes()}<div id="review" role="status">${reviewBox(story)}</div><div id="look" role="status">${lookAll()}</div>
    <h2>${check ? 'Recording' : 'Recordings'}</h2>${story.tellings.map((_, i) => player(story, i, check ? 'Recording' : `Round ${i + 1}`)).join('')}
    ${check ? '' : '<p class="quiet">Low, flat parts are pauses.</p>'}${full ? scoreBox(story) : ''}
    <div class="row">${check && back === 'today' ? '<button class="link" data-a="redo">Record it again</button>' : ''}${asking ? '<button class="soft" data-a="drop">Yes, delete it</button><button class="soft" data-a="keep">Keep it</button>' : `<button class="link" data-a="ask">Delete this ${check ? 'recording' : 'story'}</button>`}</div><div class="row">${full ? '<button class="dark" data-a="leave">Finish</button>' : `<button class="go" data-a="carry">Carry on with round ${n + 1}</button>`}</div>`);
  },
  fix() {
    const t = story.tellings[0], f = t.fixes[fixAt], n = t.fixes.length;
    return head(esc(story.topic), n > 1 ? `Fix ${fixAt + 1} of ${n}` : 'One thing to fix', `<div class="card"><p class="label">You said</p><p class="said">${marked(f)}</p><button class="link" data-a="clip">Hear yourself say it</button></div>`) + sheet(`${notes()}${answer ? `<p class="label">Say it like this</p><div class="top"><p class="better big">${esc(f.better)}</p>${speaker(f.better)}</div><p>${esc(f.rule)}</p><p>Say it aloud twice now. Then say it this way in round 2.</p>`
      : `<p>The underlined part needs to change. ${esc(f.hint)}</p><p><strong>Try the whole sentence aloud.</strong></p>`}
    <div class="row"><button class="link" data-a="notsaid">I didn’t say that</button><button class="link" data-a="leave">Stop for now</button></div>`, answer ? '<button class="go" data-a="fixed">I’ve said it</button>' : '<button class="go" data-a="answer">Show the answer</button>');
  },
  ways() {
    const t = story.tellings[0];
    return head(esc(story.topic), 'Better ways to say it', '<p>These sound more natural in English. Say each one aloud, then use it in round 2.</p>') + sheet(`${notes()}${wayList(t)}<div class="row"><button class="link" data-a="leave">Stop for now</button></div>`, '<button class="go" data-a="wayson">Next: round 2</button>');
  },
  week() {
    const all = me.week ? [me.week, ...me.week.older || []] : [], w = all[weekAt] || all[0], hard = me.words.filter(x => !x.learned).slice(0, 5), old = '<div class="row"><button class="soft" data-a="tab" data-k="progress">Back to Progress</button></div>';
    const slim = x => `<div class="item slim"><p class="better">${esc(x)}</p>${speaker(x)}</div>`, day = t => date(t * 1000);
    if (!w) return head('All your stories together', 'Last week') + sheet(`${notes()}<p>Nothing here yet. Tell two or three stories first. Then an AI reads everything you said and looks for mistakes that come back.</p><p>After that, a new page comes every Wednesday and Sunday morning.</p>${old}`);
    return head(`${day(w.from) === day(w.at) ? day(w.at) : `${day(w.from)} to ${day(w.at)}`}, ${w.stories} ${w.stories === 1 ? 'story' : 'stories'}`, w === all[0] ? 'Last week' : 'An earlier week', w.mistakes.length ? `<p>${w.mistakes.length === 1 ? 'One mistake' : w.mistakes.length + ' mistakes'} came back in what you said:</p><ol class="came">${w.mistakes.map(m => `<li>${esc(m.title)}</li>`).join('')}</ol>` : '<p>No mistake came back. That is a very good week.</p>') + sheet(`${notes()}
    ${w.good.length ? `<h2>What went well</h2><ul class="good">${w.good.map(x => `<li>${esc(x)}</li>`).join('')}</ul>` : ''}
    ${w.mistakes.length ? '<h2>Mistakes that came back</h2>' : ''}${w.mistakes.map(m => `<div class="item"><h3>${esc(m.title)}${m.again ? ' <span class="tag">Again</span>' : ''}</h3>${m.why ? `<p>${esc(m.why)}</p>` : ''}${m.examples.map(x => `<div class="two"><span class="label">You said</span><p class="from">${esc(x.from)}</p><i></i><span class="label">Say</span><p class="better">${esc(x.to)}</p>${speaker(x.to)}</div>`).join('')}</div>`).join('')}
    ${w.concepts.length ? `<h2>${w.mistakes.length ? 'The ideas behind them' : 'Ideas to keep in mind'}</h2>${w.concepts.map((c, i) => `<details class="topic"${i ? '' : ' open'}><summary>${esc(c.title)}</summary><div><p>${esc(c.idea)}</p>${c.remember ? `<div class="card"><h3>Remember</h3><p>${esc(c.remember)}</p></div>` : ''}${c.sentences.length ? `<h3>Say these aloud</h3>${c.sentences.map(slim).join('')}` : ''}</div></details>`).join('')}` : ''}
    ${w.words.length ? `<h2>Words you use a lot</h2>${w.words.map(x => `<div class="item"><h3>${esc(x.word)}, ${x.times} times</h3><p>Next time, try: ${x.instead.map(y => `<strong>${esc(y)}</strong>`).join(', ')}.</p></div>`).join('')}` : ''}
    ${w.practice ? `<h2>Until the next page</h2><div class="card"><p>${esc(w.practice)}</p></div>` : ''}
    ${w === all[0] && hard.length ? `<h2>Words to say clearly</h2>${hard.map(x => `<div class="item slim"><p><strong>${esc(x.word)}</strong>: ${esc(easyOf(x))}</p>${speaker(x.word)}</div>`).join('')}` : ''}
    ${all.length > 1 ? `<details><summary>Other weeks <small>${all.length - 1}</small></summary><div>${all.map((x, i) => x === w ? '' : `<button class="soft wide" data-a="week" data-i="${i}">${day(x.at)}</button>`).join('')}</div></details>` : ''}
    <p class="quiet">A new page comes every Wednesday and Sunday morning, if you told a new story. An AI writes it from your words, so it can be wrong.</p>${old}`);
  },
  words() {
    const hard = me.words.filter(w => !w.learned), done = me.words.filter(w => w.learned), of = t => me.phrases.filter(p => p.type === 'fix' === t), rm = (k, id, name) => `<button class="link" data-a="drop1" data-k="${k}" data-id="${esc(id)}" aria-label="Remove ${esc(name)}">Remove</button>`;
    const phrase = p => swap(p.type === 'phrase' ? 'Not' : 'You said', esc(p.from), p.to, `${esc(p.why)}${p.n > 1 ? ` <span class="quiet">This came up ${p.n} times.</span>` : ''}`, rm('phrases', p.id, p.to));
    const word = w => wordCard(w, rm('words', w.word, w.word), `<p class="quiet">Hard to understand in ${w.missed} of ${w.tried} ${w.tried === 1 ? 'story' : 'stories'}.</p>`);
    const part = (title, intro, list, f) => list.length ? `<h2>${title}</h2><p>${intro}</p>${list.slice(0, 5).map(f).join('')}${list.length > 5 ? `<details><summary>Show ${list.length - 5} more</summary><div>${list.slice(5).map(f).join('')}</div></details>` : ''}` : '';
    const empty = !me.words.length && !me.phrases.length && !me.o?.words.length;
    return head('To practise aloud', 'My words', !Checker.on() ? '<p>Turn on corrections under Progress. Then words and sentences to practise are collected here.</p>' : empty ? '<p>After each story, words and sentences to practise are added here.</p><button class="go" data-a="home">Tell a story</button>' : '<p>Tap the speaker, then say it aloud three times.</p>') + sheet(`${notes()}
    ${part('Words to say clearly', 'The ones that go wrong most often come first. The capitals show the strong part.', hard, word)}${Checker.on() ? oBox() : ''}${part('Better ways to say it', 'Read each one aloud.', of(false), phrase)}${part('Sentences you corrected', 'Newest first.', of(true), phrase)}${done.length ? `<h2>Learned</h2><p>Clear in your last three stories: ${done.map(w => esc(w.word)).join(', ')}.</p>` : ''}`);
  },
  learn() {
    return head('To read again any time', 'Things to keep in mind', '<p>Short lessons on how you get better and how English sounds. Read one, then listen for it in your next story.</p>') + sheet(`${LEARN.map(([h, list]) => `<h2>${h}</h2>${list.map(([k, t, p]) => `<details class="topic" id="t-${k}"${k === openTopic ? ' open' : ''}><summary>${esc(t)}</summary><div>${parts(p)}</div></details>`).join('')}`).join('')}
    <h2>Where this comes from</h2><p>Some of these studies are small. The list of words with o is partly our own choice.</p><ul>${SOURCES.map(([t, who, u]) => `<li>${esc(t)}: ${u ? `<a href="${u}" target="_blank" rel="noopener">${esc(who)}</a>` : esc(who)}</li>`).join('')}</ul>`);
  },
  mic() {
    return head('Before you can record', note === 'NotFoundError' ? 'No microphone found' : note === 'NotSupportedError' ? 'This browser cannot record' : 'The microphone is off') + sheet(`${note === 'NotFoundError' ? '<p>Connect a microphone or headset, then try again.</p>' : note === 'NotSupportedError' ? '<p>Open this page in Safari or Chrome, and update the phone if it is old.</p>'
      : `<ul><li>Tap Try again. If a question appears, choose Allow.</li><li>${onIphone ? 'If no question appears, close the app completely and open it again.</li><li>Still off? In the iPhone’s Settings, open Safari, then Microphone, and choose Ask or Allow.' : 'If no question appears, allow the microphone for this page in the browser’s site settings, then reload.'}</li></ul>`}<button class="go" data-a="record">Try again</button><div class="row"><button class="link" data-a="leave">Back</button></div>`);
  }
};
function show(v, move = true) {
  hush(); if (move) window.speechSynthesis?.cancel(); view = v; app.innerHTML = SCREENS[v](); note = '';
  nav.hidden = !['week', 'today', 'stories', 'words', 'learn', 'progress', 'story'].includes(v);
  for (const b of nav.children) if (b.dataset.tab === (v === 'story' ? back : v === 'week' ? 'progress' : v)) b.setAttribute('aria-current', 'page'); else b.removeAttribute('aria-current');
  if (move) { scrollTo(0, 0); $('h1').focus({ preventScroll: true }); }
}

/* ---- playback ---- */
const sound = new Audio(); let P = null;
function hush() { if (!P) return; const url = P.url; P = null; sound.pause(); sound.removeAttribute('src'); sound.load(); URL.revokeObjectURL(url); }
function mark() {
  for (const el of app.querySelectorAll('.tell')) {
    const on = !!P && el.dataset.key === P.key, b = el.querySelector('.play'), going = on && !sound.paused, label = `${going ? 'Pause' : 'Play'} ${el.dataset.name}`, f = on ? sound.currentTime / P.secs : 0;
    if (b.getAttribute('aria-label') !== label) { b.innerHTML = going ? PAUSE : PLAY; b.setAttribute('aria-label', label); }
    el.querySelectorAll('.wave i').forEach((x, i, a) => x.classList.toggle('on', on && i < f * a.length));
  }
}
const say2 = text => { note = text; show(view, false); };
async function play(s, i, from, then, until) {
  const t = s.tellings[i];
  if (P?.key === t.id && from == null) { P.then = null; if (!sound.paused) return sound.pause(); }
  else if (P?.key !== t.id) {
    const a = await Store.audio(t.id); if (!a) return say2('That recording is no longer on this device.');
    hush(); P = { key: t.id, secs: t.secs, url: URL.createObjectURL(new Blob([a.buf], { type: a.mime })) }; sound.src = P.url;
  }
  P.then = then || null; P.until = until || 0; if (from != null) sound.currentTime = from * t.secs;
  try { await sound.play(); } catch (e) { if (e.name === 'NotAllowedError') live.textContent = 'Tap play again.'; else if (e.name !== 'AbortError') say2('This browser could not play the recording. Save the file and open it instead.'); }
}
sound.addEventListener('timeupdate', () => { if (P?.until && sound.currentTime >= P.until) { P.until = 0; sound.pause(); } });
for (const e of ['timeupdate', 'play', 'pause']) sound.addEventListener(e, mark);
sound.addEventListener('ended', () => { const then = P?.then; if (P) sound.currentTime = 0; mark(); then?.(); });

/* ---- recording ---- */
const say = html => { const s = $('#say'); if (s) s.innerHTML = html; };
function help() { if (out) return; const play = story.kind === 'play', list = play ? story.points[story.tellings.length] : story.kind === 'check' ? CHECK_STARTERS : STARTERS; starter = { text: rnd(list.filter(x => x !== starter.last)), at: performance.now() }; starter.last = starter.text; say(`<span>${play ? 'You could talk about' : 'Try starting with'}</span><b>${esc(starter.text)}</b>`); }
function tick(s) {
  if (view !== 'rec') return;
  const time = $('.time'); time.textContent = clock(s.left); time.classList.toggle('low', s.left < s.len * .42);
  $('.fill').style.transform = `scale(${Math.sqrt(Math.max(0, s.left / s.len))})`; $('.halo').style.transform = `scale(${1 + Math.min(.14, s.level * 1.2)})`;
  if (s.left <= 0) { if (!out) { out = true; say('<b>Time is up</b><span>Finish your sentence.</span>'); live.textContent = 'Time is up. Finish your sentence.'; } return; }
  if (starter.text) { if (s.talking && performance.now() - starter.at > 2500) { starter.text = ''; say('<span>Keep going.</span>'); } }
  else if (s.silent > 4) help(); else if (s.spoke && $('#say').textContent.startsWith('Talk now')) say('<span>Keep going.</span>');
}
async function done(r) {
  if (!r) return show('ready');
  const t = { id: `${story.id}-${Date.now()}`, secs: r.secs, levels: r.levels, at: Date.now(), note: '', quiet: r.quiet, asked: story.kind !== 'check' && !r.quiet && Checker.on() && (story.tellings.length !== 1 || me.say) }, audio = { id: t.id, mime: r.mime, buf: r.buf };
  story.tellings.push(t); let text = r.cut ? 'The recording stopped early, maybe because of a call or another app. What you said before that is saved.' : r.quiet ? 'This recording sounds silent. Play it, and if you hear nothing, record it again.' : '';
  try { await Store.add(story, audio); navigator.storage?.persist?.().catch(() => { }); } catch { Store.mem.audio.set(audio.id, audio); Store.mem.stories.set(story.id, story); text = 'There was no room to keep this recording. Save the file before you close the app.'; }
  past = await Store.all(); story = past.find(s => s.id === story.id) || story; note = text; back = 'today'; show(story.kind === 'check' || story.kind === 'play' && complete(story) ? 'story' : story.kind === 'play' ? 'ready' : 'after');
  if (story.kind === 'play' && !complete(story)) hearBack(story);
  if (t.asked) look(story, story.tellings.length - 1); if (complete(story) && reviewable(story)) { story.wants = true; Store.save(story).catch(() => { }); review(story); if (view === 'after') show('after', false); }
}

/* Checks round 1 in the background, one story at a time. The result is saved with the story, whatever screen is open. "asked" makes an interrupted check start again by itself. */
let line = Promise.resolve();
function look(s, n = 0) { const t = s?.tellings[n]; if (!todo(s, n) || chk[t.id] === 'busy') return; chk[t.id] = 'busy'; refresh(); line = line.then(() => lookNow(s.id, t.id, n)).catch(e => { console.error(e); chk[t.id] = 'offline'; refresh(); }); }
async function lookNow(sid, tid, n) {
  const current = async () => { const x = story?.id === sid ? story : (await Store.all()).find(o => o.id === sid); return x?.tellings[n]?.id === tid ? x : null; };   // she may have deleted it or recorded it again
  let now = await current(), x, c = ''; if (!now) return;
  if (!now.tellings[n].asked) { now.tellings[n].asked = true; await Store.save(now); }
  const shown = (now.tellings[0].fixes || []).map((f, i) => [f, i]).filter(([f]) => f.done !== 'no');
  try { const a = await Store.audio(tid); if (!a) throw Error('failed'); const b = new Blob([a.buf], { type: a.mime }); x = n === 2 ? await Checker.follow(b, shown.map(([f]) => f), tid) : n ? await Checker.say(b, tid) : await Checker.check(b, tid); } catch (e) { c = ['code', 'failed'].includes(e.message) ? e.message : 'offline'; }
  now = await current(); chk[tid] = c; if (!now) return;
  if (x) {
    now.tellings[n].kept = Date.now();
    if (n === 1) { now.tellings[1].say = x; now.tellings[1].again = true; } else if (n) { shown.forEach(([, i], k) => { now.tellings[0].fixes[i].r3 = x[k]; }); now.tellings[n].follow = true; } else Object.assign(now.tellings[0], { fixes: x.fixes, phrases: x.phrases, words: x.words });
    await Store.save(now); past = await Store.all(); sync();
  }
  refresh(); if (x && !n) look(now, 2);                              // all three rounds may already be there
}
function again() { if (Checker.on()) for (const s of stories()) for (const n of [0, 1, 2]) { const t = s.tellings[n]; if (t?.asked && todo(s, n) && (!chk[t.id] || chk[t.id] === 'offline')) look(s, n); if (n === 2 && s.wants && !['code', 'failed'].includes(coached[s.id])) review(s); } }
document.addEventListener('visibilitychange', () => { if (!document.hidden) again(); });
function refresh() {
  if (view === 'stories' || (view === 'today' && !own && !mode && unfinished())) return show(view, false);
  if (!story || !['after', 'ready', 'story'].includes(view)) return;
  const el = $('#look'); if (!el) return; el.innerHTML = view === 'ready' ? lookBox() : lookAll(); if (view === 'story') $('#review').innerHTML = reviewBox(story); if (view === 'after') $('[data-a=next]').textContent = nextLabel();
}

/* ---- saving a file: the share sheet on phones, a download elsewhere ---- */
async function save(s, i) {
  const a = await Store.audio(s.tellings[i].id); if (!a) return say2('That recording is no longer on this device.');
  const d = new Date(s.created), p = x => String(x).padStart(2, '0'), name = `${d.getFullYear()}-${p(d.getMonth() + 1)}-${p(d.getDate())} ${s.topic.replace(/[^\p{L}\p{N} ]/gu, '').trim().slice(0, 40) || 'story'} ${i + 1}.${/mp4/.test(a.mime) ? 'm4a' : 'webm'}`, file = new File([a.buf], name, { type: a.mime });
  if (matchMedia('(pointer: coarse)').matches && navigator.canShare?.({ files: [file] })) { try { await navigator.share({ files: [file] }); return; } catch (e) { if (e.name === 'AbortError') return; } }
  const url = URL.createObjectURL(file), link = Object.assign(document.createElement('a'), { href: url, download: name }); link.click(); setTimeout(() => URL.revokeObjectURL(url), 6e4);
}

/* ---- the review of a whole story: what went well, what to work on, one goal. It starts by itself after the last round. ---- */
const coached = {}, there = t => t.kept > Date.now() - 6 * 864e5;   // the home server still has this round
const reviewable = s => Checker.on() && me.review && s.kind !== 'check' && s.tellings.length > 0 && s.tellings.every(t => !t.quiet);
const reviewOf = s => s.review && s.review.ids.join() === s.tellings.map(t => t.id).join() ? s.review : null;   // not after another round or a new recording
const goal = () => { const s = stories().find(x => x.id !== story?.id && reviewOf(x)?.next); return s ? s.review.next : ''; };
const reviewBox = s => {
  const r = reviewOf(s), c = coached[s.id]; if (!r && !reviewable(s)) return '';
  if (c === 'busy') return card('Writing your review…', 'What went well and what to work on. This takes up to a minute. You can leave this screen.');
  if (!r) return card(c ? 'I could not write your review' : 'What should you work on?', c === 'code' ? 'The connection code no longer works. Enter a new one under Progress.' : c ? 'Check the internet and try again.' : 'Get a review of everything you said. Your words go to an AI service on the internet, but never your voice.', c === 'code' ? '' : `<button class="dark" data-a="review">${c ? 'Try again' : 'Get my review'}</button>`);
  if (r.short) return card('No review this time', 'I could not hear enough words.');
  const work = r.work.map((w, i) => w.no ? '' : swap('You said', esc(w.said), w.better, `${esc(w.why)} <span class="quiet">This was in ${s.kind === 'play' ? `your ${w.round === 2 ? 'second' : 'first'} answer` : `round ${w.round}`}.</span>`, `<button class="link" data-a="nowork" data-i="${i}">Not for me</button>`)).join('');
  return `${r.well.length ? `<h2>What went well</h2><ul class="good">${r.well.map(x => `<li>${esc(x)}</li>`).join('')}</ul>` : ''}<h2>What to work on</h2>${work || '<p>Nothing this time. Your English sounded natural.</p>'}${r.more?.length ? `<h2>You could also say</h2><p>These would make your answer stronger. Say each one aloud.</p>${r.more.map(x => `<div class="item slim"><p class="better">${esc(x)}</p>${speaker(x)}</div>`).join('')}` : ''}${r.next ? `<h2>Next time</h2><div class="card"><p>${esc(r.next)}</p></div>` : ''}<p class="quiet">An AI wrote this review, so it can be wrong. ${work ? 'The sentences are saved in My words.' : ''}</p>`;
};
function review(s) { if (!s || !reviewable(s) || reviewOf(s) || coached[s.id] === 'busy') return; coached[s.id] = 'busy'; refresh(); line = line.then(() => reviewNow(s.id)).catch(e => { console.error(e); coached[s.id] = 'failed'; refresh(); }); }
async function reviewNow(sid) {
  const current = async () => story?.id === sid ? story : (await Store.all()).find(o => o.id === sid); let s = await current(), c = '', r; if (!s?.tellings.length) { coached[sid] = ''; return; }
  const ids = s.tellings.map(t => t.id);
  for (let go = 0; go < 2; go++) try {
    for (const [i, t] of s.tellings.entries()) if (go || !there(t)) { const a = await Store.audio(t.id); if (!a) throw Error('failed'); await Checker.send(new Blob([a.buf], { type: a.mime }), { id: t.id, round: i + 1, of: s.lens.length, topic: s.topic, at: t.at, secs: t.secs, mime: a.mime }); t.kept = Date.now(); }
    r = await Checker.review(s.topic, ids, s.kind === 'play' ? { ...aboutScene(s), reply: s.lines[1] || '' } : undefined); c = ''; break;
  } catch (e) { c = e.message === 'code' ? 'code' : 'failed'; if (e.message !== 'status 409') break; }   // 409: the home server no longer has a round, so send them again
  s = await current(); coached[sid] = c; if (s && !c) { s.review = { ids, ...(r.review || { short: true, well: [], work: [], next: '' }) }; if (r.say?.length && s.tellings[1]) Object.assign(s.tellings[1], { say: r.say, again: true }); }
  if (s) { await Store.save(s); past = await Store.all(); } if (!c && s) sync(); refresh();
}

/* ---- reading aloud: slowly for words to copy, closer to normal speed for a person in a scene ---- */
function aloud(text, lang = voice) { const u = new SpeechSynthesisUtterance(text); u.lang = lang; u.voice = speechSynthesis.getVoices().find(v => v.lang.replace('_', '-') === u.lang && v.default) || null; u.rate = story?.kind === 'play' && story.lines.includes(text) ? .92 : .8; speechSynthesis.cancel(); speechSynthesis.speak(u); }

/* ---- buttons ---- */
const at = b => past.find(s => s.id === b.dataset.s) || story;
async function keepNote() { const el = $('#note'), t = story?.tellings.at(-1); if (el && t && t.note !== el.value.trim()) { t.note = el.value.trim(); await Store.save(story); } }
const ACTIONS = {
  week(b) { weekAt = +b.dataset.i || 0; if (me.week) Store.set('read', String(me.week.at)); show('week'); }, tab(b) { back = b.dataset.k; show(back); },
  topic(b) { openTopic = b.dataset.k; back = 'learn'; show('learn'); document.getElementById('t-' + openTopic)?.scrollIntoView(); },
  voice(b) { voice = b.dataset.k; Store.set('voice', voice); show('progress', false); $(`[data-k=${voice}]`).focus({ preventScroll: true }); },
  help() { openHelp(view); }, idea() { openHelp('idea'); },
  home() { back = 'today'; show('today'); }, mode(b) { mode = b.dataset.k; own = false; if (mode === 'story' && tales().some(s => s.topic === topic && s.created > topicAt)) newTopic(); show('today'); },
  play1() { const x = sceneNow(); mode = ''; begin('play', x.title, LENGTHS[len][1].slice(0, 2), { lines: [x.open], points: [x.say] }); aloud(x.open); },
  otherscene() { newScene(); show('today', false); }, nowait() { return ownLine(story); },
  begin() { mode = ''; begin('story', topic, LENGTHS[len][1]); },
  check() { mode = ''; begin('check', talkTopic(), [CHECK_SECONDS]); },
  othertalk() { newTalk(); show('today', false); },
  shuffle() { own = false; newTopic(); show('today', false); }, own() { own = !own; show('today', false); $('#mine')?.focus(); },
  useown() { const v = $('#mine').value.trim(); if (!v) return $('#mine').focus(); topic = v; Store.set('topic', v); own = false; show('today'); },
  len(b) { len = b.dataset.k; Store.set('len', len); show('today', false); $(`[data-k=${len}]`).focus({ preventScroll: true }); },
  async record() {
    if (busy || Recorder.now) return; busy = true; hush(); speechSynthesis.cancel(); starter = { text: '', last: starter.last, at: 0 }; out = false;
    try { await Recorder.start(story.lens[story.tellings.length], { tick, done }); show('rec'); } catch (e) { note = e.name; show('mic'); } finally { busy = false; }
  },
  finish() { Recorder.stop(); }, cancel() { Recorder.stop(false); }, stuck: help,
  async next() { await keepNote(); onward(); }, review() { review(story); }, async nowork(b) { const x = story.review.work[b.dataset.i]; x.no = true; await Store.save(story); if (x.id) sync({ drop: ['phrases', x.id] }); show(view, false); }, carry: onward, resume(b) { story = at(b); back = 'today'; onward(); }, look() { look(story); }, look3() { look(story, 2); }, look2() { look(story, 1); },
  speak(b) { hush(); aloud(b.dataset.w, b.dataset.l); },
  clip2(b) { const w = story.tellings[1].say[b.dataset.i]; const n = Math.min(w.round || 2, story.tellings.length) - 1; return play(story, n, w.start / story.tellings[n].secs, null, w.end); },
  async noway(b) { const x = story.tellings[0].phrases[b.dataset.i]; x.no = true; await Store.save(story); if (x.id) sync({ drop: ['phrases', x.id] }); if (view === 'ways' && !ways(story.tellings[0]).length) onward(); else show(view, false); },
  async wayson() { story.tellings[0].seen = true; await Store.save(story); onward(); },
  async drop1(b) { const { k, id } = b.dataset, was = me[k]; me[k] = was.filter(x => (x.id || x.word) !== id); show('words', false); try { keep(await Checker.me({ drop: [k, id] })); } catch { me[k] = was; say2('That could not be removed. Check the internet and try again.'); } }, lookall() { unchecked().forEach(s => look(s)); },
  clip3(b) { const x = story.tellings[0].fixes[b.dataset.i].r3; return play(story, 2, x.start / story.tellings[2].secs, null, x.end); },
  clip(b) { const f = story.tellings[0].fixes[b.dataset.i ?? fixAt]; return play(story, 0, f.start / story.tellings[0].secs, null, f.end); },
  answer() { answer = true; show('fix'); },
  async fixed() { story.tellings[0].fixes[fixAt].done = 'yes'; await Store.save(story); onward(); },
  async notsaid(b) { const f = story.tellings[0].fixes[b.dataset.i ?? fixAt]; f.done = 'no'; await Store.save(story); if (f.id) sync({ drop: ['phrases', f.id] }); if (view === 'story') show('story', false); else onward(); },
  codebox() { codeBox = true; show('progress', false); $('#code').focus(); }, codeoff() { Checker.forget(); show('progress', false); },
  async codeon(b) { const v = $('#code').value; b.disabled = true; b.textContent = 'Connecting…'; const bad = await Checker.connect(v); codeBox = !!bad; if (bad) note = bad; else { for (const k in chk) if (chk[k] === 'code') delete chk[k]; sync().then(sendOld); again(); } show('progress', !!bad); },
  async redo() { const t = story.tellings.pop(); delete story.review; delete story.wants; if (story.kind === 'play' && !story.tellings.length) { story.lines.length = story.points.length = 1; } for (const f of story.tellings[0]?.fixes || []) delete f.r3; await Store.drop(story, [t.id], story.tellings.length ? story : null); past = await Store.all(); show('ready'); },
  play(b) { return play(at(b), +b.dataset.i); }, save(b) { return save(at(b), +b.dataset.i); },
  seek(b, e) { const x = b.getBoundingClientRect(); return play(at(b), +b.dataset.i, Math.min(.98, Math.max(0, (e.clientX - x.left) / x.width))); },
  compare() { return play(story, 0, 0, () => play(story, story.tellings.length - 1, 0)); },
  thennow() { const c = checks(); return play(c.at(-1), 0, 0, () => play(c[0], 0, 0)); },
  async score(b) { story.score = +b.dataset.k; await Store.save(story); past = await Store.all(); for (const x of app.querySelectorAll('[data-a=score]')) x.setAttribute('aria-pressed', x === b); },
  open(b) { story = at(b); back = view; asking = false; show('story'); }, ask() { asking = true; show('story', false); }, keep() { asking = false; show('story', false); },
  async drop() { await Store.drop(story, story.tellings.map(t => t.id)); asking = false; story = null; past = await Store.all(); show(back); },
  async leave() { await keepNote(); past = await Store.all(); asking = false; if (told()) newTopic(); show(back); }
};
app.addEventListener('click', async e => { const b = e.target.closest('[data-a]'); if (!b) return; try { await ACTIONS[b.dataset.a](b, e); } catch (x) { console.error(x); say2('Something went wrong. Please try that again.'); } });
app.addEventListener('change', e => { if (e.target.id === 'note') keepNote(); });
app.addEventListener('keydown', e => { if (e.key === 'Enter' && e.target.id === 'mine') ACTIONS.useown(); });
nav.addEventListener('click', e => { const b = e.target.closest('button'); if (b) { back = b.dataset.tab; asking = own = false; mode = openTopic = ''; if (back === 'words') { seenO = Number(Store.get('o') || 0); const w = me.o?.words[0]; if (w) Store.set('o', String(w.first)); } show(back); if (back === 'words') sync(); } });

(async () => {
  await Store.open(); past = await Store.all().catch(() => []);
  if (!topic || told()) newTopic();
  show('today', false); sync().then(sendOld); again(); if (location.protocol === 'https:') navigator.serviceWorker?.register('sw.js').catch(() => { });
})();
