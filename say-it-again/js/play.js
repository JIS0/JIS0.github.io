/* Role plays: two long answers in one scene. story.kind is 'play', story.lines holds what the other person said, story.points what she could talk about. */
const sceneOf = s => SCENES.find(x => x.title === s.topic) || SCENES[0];
const plays = () => past.filter(s => s.kind === 'play'), tales = () => past.filter(s => !['check', 'play'].includes(s.kind));
const low = name => name.replace(/^(Your|The)\b/, x => x.toLowerCase());
const aboutScene = s => { const { title, name, role, you, open } = sceneOf(s); return { title, name, role, you, open }; };
let scene = Store.get('scene') || '', sceneAt = +Store.get('sceneat') || 0;
const newScene = () => { scene = nextOf(SCENES.map(x => [x.title]), plays(), [scene]); sceneAt = Date.now(); Store.set('scene', scene); Store.set('sceneat', String(sceneAt)); };
const sceneNow = () => { if (!SCENES.some(x => x.title === scene) || plays().some(s => s.topic === scene && complete(s) && s.created > sceneAt)) newScene(); return SCENES.find(x => x.title === scene); };

/* What the other person says, as a speech bubble with a button to hear it. */
const bubble = (name, line) => `<div class="bubble"><p class="label">${esc(name)}</p><div class="top"><p>${esc(line)}</p>${speaker(line)}</div></div>`;
const covers = (h, list) => `<h2>${h}</h2><ul class="ask">${list.map(x => `<li>${esc(x)}</li>`).join('')}</ul>`;

/* After her first answer the home server writes a reply to what she really said. Until then, or without it, the scene has its own. */
const thinking = {};
async function setLine(s, line, points) { if (s.lines[1]) return; s.lines[1] = line; s.points[1] = points; await Store.save(s).catch(() => { }); past = await Store.all(); if (view === 'ready' && story?.id === s.id) { show('ready'); aloud(line); } }
const ownLine = s => { const x = sceneOf(s); return setLine(s, x.push, x.then); };
async function hearBack(s) {
  const t = s.tellings[0]; if (!t || s.lines[1] || thinking[t.id]) return; if (!Checker.on() || t.quiet) return ownLine(s);
  thinking[t.id] = true; let r = null;
  try { const a = await Store.audio(t.id); r = a && await Promise.race([Checker.reply(new Blob([a.buf], { type: a.mime }), aboutScene(s), t.id).then(x => { t.kept = Date.now(); return x; }), new Promise(done => setTimeout(done, 50000))]); } catch (e) { console.warn('no reply', e.message); }
  delete thinking[t.id]; const now = story?.id === s.id ? story : (await Store.all()).find(x => x.id === s.id); if (now?.tellings[0]?.id !== t.id) return;   // recorded again or deleted
  now.tellings[0].kept = t.kept; return r ? setLine(now, r.line, r.points) : ownLine(now);
}

function readyPlay() {
  const x = sceneOf(story), n = story.tellings.length, time = mins(story.lens[n]), line = story.lines[n], stop = '<div class="row">' + (n ? '<button class="link" data-a="redo">Say my first answer again</button>' : '') + '<button class="link" data-a="leave">Stop for now</button></div>';
  if (!line) return head(esc(x.title), `${esc(x.name)} is thinking…`, '<p>About what you just said. This can take half a minute.</p><div class="dots" aria-hidden="true"><i></i><i></i><i></i></div>') + sheet(`${notes()}<h2>While you wait</h2><p>Take a breath and drink some water. ${esc(x.name)} will not agree yet, so be ready to explain more.</p>${stop}`, '<button class="soft" data-a="nowait">Carry on without waiting</button>');
  return head(n ? esc(x.title) : 'Role play', n ? 'Answer one more time' : esc(x.title), `<p>${n ? `Talk for up to ${time}. Stay calm and give your reasons.` : esc(x.you)}</p>${bubble(`${x.name}${n ? '' : ', ' + x.role}`, line)}`) + sheet(`${notes()}${covers('You could talk about', story.points[n])}
    ${n ? '' : `<p>Give one long answer, up to ${time}. Nobody will interrupt you. Then ${esc(low(x.name))} speaks once more, and you answer again.</p>${goal() ? `<div class="card"><h2>Your goal from last time</h2><p>${esc(goal())}</p></div>` : ''}`}${stop}`, `<button class="go" data-a="record">Answer ${esc(low(x.name))}</button><p class="mid quiet">Recording starts when you tap.</p>`);
}
function recPlay() {
  const x = sceneOf(story), n = story.tellings.length;
  return `<div class="in rec"><h1 tabindex="-1" class="small mid">You are talking to ${esc(low(x.name))}</h1><p class="mid">${n ? 'Second answer' : 'First answer'}</p>
    <div class="stage"><i class="halo"></i><i class="fill"></i><span class="time" role="timer">${clock(story.lens[n])}</span></div><div class="say" id="say"><b>Talk now</b><span>You are being recorded.</span></div>
    <ul class="cues">${story.points[n].map(p => `<li>${esc(p)}</li>`).join('')}</ul>
    <button class="go" data-a="finish">I’ve finished</button><div class="row"><button data-a="stuck">Help me go on</button><button data-a="cancel">Start again</button></div></div>`;
}
function storyPlay() {
  const x = sceneOf(story), full = complete(story), n = story.tellings.length;
  return head(`Role play, ${date(story.created)}`, esc(x.title), full ? bubble(x.name, x.end) : '') + sheet(`${notes()}<div id="review" role="status">${reviewBox(story)}</div><div id="look" role="status">${lookAll()}</div>
    <h2>The scene</h2><p>${esc(x.you)}</p>${story.tellings.map((_, i) => `${story.lines[i] ? bubble(x.name, story.lines[i]) : ''}${player(story, i, `Your ${i ? 'second' : 'first'} answer`)}`).join('')}${full ? scoreBox(story) : ''}
    <div class="row">${full && back === 'today' ? '<button class="link" data-a="redo">Record the last answer again</button>' : ''}${asking ? '<button class="soft" data-a="drop">Yes, delete it</button><button class="soft" data-a="keep">Keep it</button>' : '<button class="link" data-a="ask">Delete this role play</button>'}</div><div class="row">${full ? '<button class="dark" data-a="leave">Finish</button>' : `<button class="go" data-a="carry">Carry on with ${n ? 'the second' : 'the first'} answer</button>`}</div>`);
}

/* ---- the three ways to practise, and what today still needs ---- */
let mode = '';                                                       // what she tapped; empty: the app suggests the next part
const MODES = { story: 'Story', play: 'Role play', check: 'Talk' };
const isToday = s => complete(s) && dayNo(s.tellings.at(-1).at) === dayNo(Date.now());
const part2 = () => past.some(s => ['check', 'play'].includes(s.kind) && isToday(s));
/* After the story comes a role play one day and a 2-minute talk the next. */
const suggest = () => !doneToday() ? 'story' : part2() ? '' : past.find(s => ['check', 'play'].includes(s.kind) && complete(s))?.kind === 'play' ? 'check' : 'play';
const modeBar = now => `<div class="modes" role="group" aria-label="Ways to practise">${Object.entries(MODES).map(([k, name]) => `<button data-a="mode" data-k="${k}" aria-pressed="${k === now}">${name}</button>`).join('')}</div>`;
