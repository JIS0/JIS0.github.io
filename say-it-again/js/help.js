/* Help for every page. HELP[page]() returns [title, [[heading, text or list], …]]. The button is added by show() in app.js. */
const on = () => Checker.on(), isCheck = () => story?.kind === 'check', roundNow = () => story?.tellings.length || 0;
const WEEKLY = ['Your weekly check', [
  ['What is this?', 'You talk for 2 minutes about a topic you have not practised. There are no corrections.'],
  ['Why do it?', 'It shows how you speak on a normal day, without practice. Play the first one and the latest one under Progress, and hear what has changed.'],
  ['What to do', ['Tap Start talking and speak until the time is up, or tap I’ve finished.', 'Do not prepare. Mistakes and pauses are fine.']]]];
const HELP = {
  today: () => ['Practise', [
    ['What is this page?', 'Your practice starts here. You get one topic and tell the same story about it three times. It takes about 10 minutes.'],
    ['What happens', ['Round 1: tell the story.' + (on() ? ' Then see mistakes and better ways to say things.' : ''), 'Round 2: tell it again in less time.' + (on() && me.say ? ' Then see words to say more clearly.' : ''), 'Round 3: tell it one last time, faster again.' + (on() && me.review ? ' Then get a review of the whole story.' : '')]],
    ['You can change', ['The topic: tap Another topic, or My own topic.', 'The time for each round: tap Change the time. Start with short rounds if talking for long is hard.']],
    ['Is it recording now?', 'No. Recording starts only when you tap Start talking on the next page.']]],
  ready: () => isCheck() ? WEEKLY : [`Before round ${roundNow() + 1}`, [
    ['What to do', roundNow() ? ['Read the sentences on this page aloud once.', 'Tap Start talking and tell the same story again.', 'You have less time now. Leave out small details, but get to the end.'] : ['Read the questions and think for a minute.', 'Tap Start talking and tell the story as you would tell a friend.', 'Do not write it down or stop to fix mistakes.']],
    ['Why?', [`You already know the story now, so your mind is free to find words faster and use the corrections.`, `The first round is for finding out what you want to say. It does not need to be good.`][roundNow() ? 0 : 1]],
    ['If you get stuck', 'While you record, tap Help me go on. You get the start of a sentence to finish.']]],
  after: () => isCheck() ? WEEKLY : [`After round ${roundNow()}`, [
    ['What is happening?', !on() ? 'Your recording is saved on this phone. Corrections are off. You can turn them on under Progress.' : ['', 'The app listens to round 1. It looks for up to two mistakes, and for wording that could sound more natural. This can take up to a minute.', me.say ? 'The app listens to how you say each word. It picks up to three words that were hard to understand. This takes about 20 seconds.' : 'Your recording is saved.', 'The app checks if you fixed your mistakes from round 1.' + (me.review ? ' Then it writes a review of all three rounds.' : '')][roundNow()]],
    ['What to do', ['Listen to yourself. Most people do not like their own voice at first. That passes.', 'You can carry on without waiting. Results are saved with the story.', 'If something went wrong with the recording, tap Record again.']],
    ...(on() ? [['Why only a few things?', 'It is easier to fix two things well than ten things badly.']] : [])]],
  fix: () => ['Fixing a mistake', [
    ['What is this page?', 'This is a sentence you said in round 1. The underlined part needs to change.'],
    ['What to do', ['Read the hint and say the whole sentence aloud, the right way.', 'Tap Show the answer and compare.', 'Say the right sentence twice. Then use it in round 2.']],
    ['Why not show the answer first?', 'You remember a correction better when you try to find it yourself.'],
    ['If it is wrong', 'The app sometimes hears a word wrongly. Tap I didn’t say that, and it is left out.']]],
  ways: () => ['Better ways to say it', [
    ['What is this page?', 'These are not grammar mistakes. People in India will understand them, but in other countries they can sound unusual.'],
    ['What to do', ['Tap the speaker, then say it aloud.', 'Use it in round 2.', 'If you do not want to change it, tap Not for me.']],
    ['Where do they go?', 'They are saved in My words, so you can read them again later.']]],
  story: () => isCheck() ? WEEKLY : ['Your story', [
    ['What is this page?', 'Everything about one story: your recordings and what the app found.'],
    ['What to do', ['Play round 1, then the last round. Listen for fewer pauses and smoother sentences.', ...(on() && me.review ? ['Read What to work on. Say each new sentence aloud once.', 'Remember the goal under Next time. You will see it again when you start your next story.'] : []), 'Give yourself a score from 1 to 10. Only you see it. It is for noticing how it felt.']],
    ...(on() && me.review ? [['Who writes the review?', 'An AI reads the words of your three rounds. It does not hear your voice, so it says nothing about pronunciation. It can be wrong. Tap Not for me if you disagree.']] : []),
    ['The bars next to a recording', 'High bars are your voice. Low, flat parts are pauses.']]],
  stories: () => ['My stories', [
    ['What is this page?', 'Every story you have told, newest first. Tap one to hear it again and see what to work on.'],
    ['What to do', 'Once in a while, play an old story. It is hard to notice progress from day to day, but easy after a month.'],
    ['Where are my recordings?', on() ? 'On this phone. A copy goes to your home server to be checked, and is deleted there after a week. If you delete the app from the phone, the recordings on it are gone. Tap Save file to keep one.' : 'Only on this phone. If you delete the app, they are gone. Tap Save file to keep one.']]],
  words: () => ['My words', [
    ['What is this page?', 'Your own list. After each story, the app adds words that were hard to understand and better ways to say things.'],
    ['What to do', ['Open it for two minutes before you practise.', 'Tap the speaker, then say it aloud three times.', 'Try to use one of them in your next story.']],
    ['How to read a word', 'In a spelling like WEE-kend, say the part in capitals more strongly. The signs next to it are the same sounds in dictionary style. British and American English sometimes differ. Both are right.'],
    ['Tricky words with o', 'The app has a hidden list of 28 words that are often said as they are spelled. When you use one in a story, it opens here. It does not mean that you said it wrong. The app cannot hear that yet, so listen and compare.'],
    ['When is a word learned?', 'When it was clear in three stories in a row. It then moves to Learned.']]],
  summary: () => ['What keeps coming back', [
    ['What is this page?', 'Each review looks at one story. This page looks at all your stories together and shows what comes back again and again.'],
    ['When is it new?', 'Every Wednesday and Sunday morning, if you told a story since the last one. You will see a note under Practise.'],
    ['What to do', ['Read the first pattern only. It came up most often.', 'Do the small practice under This week.', 'In your next story, pay attention to just that one thing.']],
    ['If you do not agree', 'Remove the sentence under My words. It will not be counted next time.']]],
  progress: () => ['Progress', [
    ['What is this page?', 'It shows how often you practised, and lets you compare your speaking over time.'],
    ['The circles', 'One circle for each of the last seven days. A full circle means you practised. Five days a week is plenty.'],
    ['Weekly checks', 'Once a week, talk for 2 minutes about a new topic. Comparing these recordings is the most honest way to hear if you are getting better.'],
    ['Voice', 'Choose if sentences are read to you in British or American English.'],
    ['Corrections', 'Here you can also turn corrections on or off. With corrections off, nothing leaves this phone.']]],
  learn: () => ['Things to keep in mind', [
    ['What is this page?', 'Short lessons on how you get better and how English sounds. They come from studies, many of them about speakers from Kerala and South India.'],
    ['What to do', ['Read one lesson. It takes a minute.', 'Listen for that one thing when you play your next recording.', 'Come back and read it again after a week.']],
    ['Do I have to learn all this?', 'No. Telling stories is the real practice. These lessons only help you notice things.']]],
  idea: () => ['The idea behind the app', [...LEARN[0][1].map(([, t, p]) => [t, p.map(x => Array.isArray(x[1]) ? x[1].join(' ') : x[1]).join(' ')]),
    ['Can the app be wrong?', 'Yes. It can mishear you, miss a mistake or suggest something you do not need. You can remove anything you do not agree with.']]]
};
const helpBox = document.getElementById('help');
function openHelp(page) {
  const [title, parts] = HELP[page]();
  helpBox.innerHTML = `<div><button class="dark shut" data-h="shut">Close</button><h1 tabindex="-1" id="helptitle">${esc(title)}</h1>${parts.map(([h, t]) => `<h2>${esc(h)}</h2>${Array.isArray(t) ? `<ul>${t.map(x => `<li>${esc(x)}</li>`).join('')}</ul>` : `<p>${esc(t)}</p>`}`).join('')}
    <div class="row">${page === 'idea' ? (HELP[view] ? '<button data-h="page">Help for this page</button>' : '') : '<button data-h="idea">The idea behind the app</button>'}<button class="dark" data-h="shut">Close</button></div></div>`;
  if (!helpBox.open) helpBox.showModal(); helpBox.scrollTop = 0; helpBox.querySelector('h1').focus({ preventScroll: true });
}
helpBox.addEventListener('click', e => { const h = e.target === helpBox ? 'shut' : e.target.closest('[data-h]')?.dataset.h; if (h === 'shut') helpBox.close(); else if (h) openHelp(h === 'page' ? view : h); });
