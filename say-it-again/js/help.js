/* Help for every page, kept short: what it is, what to do, and the one thing that is not obvious. HELP[page]() returns [title, [[heading, text or list], …]]. */
const on = () => Checker.on(), isCheck = () => story?.kind === 'check', isPlay = () => story?.kind === 'play', roundNow = () => story?.tellings.length || 0;
const WRONG = ['Can it be wrong?', 'Yes. An AI writes this from your words. It never hears your voice. If you do not agree with a sentence, remove it in My words.'];
const TALK = ['Your 2-minute talk', [
  ['Why do it?', 'Real conversations come without practice. This trains you to find words quickly. There are no corrections.'],
  ['What to do', ['Talk until the time is up, or tap I’ve finished. Mistakes and pauses are fine.', 'After a few weeks, open a talk in My stories and play it after your first one.']]]];
const ACTING = () => ['Role play', [
  ['What to do', ['Listen to the person. Tap the speaker to hear it again.', 'Give one long answer. Nobody interrupts you.', 'The person asks one more thing, and you answer again.']],
  ['How to fill the time', ['Say what you want first.', 'Tell what happened, in order.', 'Give two reasons and one example.', 'End by saying again what you want.']],
  ['Who writes the reply?', on() ? 'An AI, so it fits what you said. It gets your words, never your voice.' : 'The replies are written in the app. Nothing leaves this phone.']]];
const ACTED = () => ['Your role play', [
  ['What to do', ['Read the sentences on this page aloud.', 'Open The whole scene and play your second answer. Did you give reasons?']], ...(on() && me.review ? [WRONG] : [])]];
const HELP = {
  today: () => ['Practise', [
    ['Two parts, every day', 'First a story, then a role play or a talk. It takes about 15 minutes.'],
    ['The three ways', ['Story: tell the same story three times' + (on() ? ', and get corrections.' : ', a little faster each time.'), 'Role play: someone talks to you, and you give two long answers.', 'Talk: speak once for 2 minutes about something new.']],
    ['Is it recording now?', 'No. Recording starts only when you tap the red button on the next page.']]],
  ready: () => isCheck() ? TALK : isPlay() ? ACTING() : [`Before round ${roundNow() + 1}`, [
    ['What to do', roundNow() ? ['Read the sentences on this page aloud once.', 'Tap Start talking and tell the same story again, in less time.'] : ['Read the questions and think for a minute.', 'Tap Start talking and tell the story as you would tell a friend.']],
    ['If you get stuck', 'Tap Help me go on. You get the start of a sentence to finish.']]],
  after: () => [`After round ${roundNow()}`, [
    ['What is happening?', !on() ? 'Your recording is saved on this phone. Corrections are off. You can turn them on under Settings.' : roundNow() === 1 ? 'The app looks for up to two mistakes, and for wording that could sound more natural. This can take up to a minute.' : me.say ? 'The app looks for up to three words that were hard to understand, in all your rounds. This takes about 20 seconds.' : 'Your recording is saved.'],
    ['What to do', ['Listen to yourself.', 'You can carry on without waiting. Results are saved with the story.']]]],
  fix: () => ['Fixing a mistake', [
    ['What to do', ['Say the whole sentence aloud, the right way. You remember it better if you try before you look.', 'Tap Show the answer and compare.']],
    ['If it is wrong', 'The app sometimes hears a word wrongly. Tap I didn’t say that, and it is left out.']]],
  ways: () => ['Better ways to say it', [
    ['What is this?', 'These are not grammar mistakes. But in other countries they can sound unusual.'],
    ['What to do', ['Tap the speaker, say it aloud, and use it in round 2.', 'If you do not want to change it, tap Not for me. The others are saved in My words.']]]],
  story: () => isCheck() ? TALK : isPlay() ? ACTED() : ['Your story', [
    ['What to do', ['Play round 1, then round 3. Listen for fewer pauses.', ...(on() && me.review ? ['Say each sentence under What to work on aloud once.', 'You will see the goal under Next time again before your next story.'] : [])]],
    ['The bars next to a recording', 'High bars are your voice. Low, flat parts are pauses.'], ...(on() && me.review ? [WRONG] : [])]],
  stories: () => ['My stories', [
    ['What to do', 'Tap one to hear it again and see what to work on. Once in a while, play an old one. Progress is easy to hear after a month.'],
    ['Keep a recording', 'If you delete the app, the recordings on this phone are gone. Open a story and tap Save file to keep one.']]],
  words: () => ['My words', [
    ['What to do', ['Open it for two minutes before you practise.', 'Tap the speaker, then say it aloud three times.']],
    ['How to read a word', 'In a spelling like WEE-kend, say the part in capitals more strongly. The signs next to it are the same sounds in dictionary style.'],
    ['Tricky o sounds', 'The app has a hidden list of 40 words. When you use one in a story, it opens here. It does not mean that you said it wrong.'],
    ['When is a word learned?', 'When it was clear in three stories in a row.']]],
  week: () => ['Last week', [
    ['What is this?', 'Everything you said in the last seven days, looked at together. A full circle is a day you practised.'],
    ['What to do', 'Read the first mistake and say the better sentences aloud. In your next stories, pay attention to just that one thing.'],
    ['What does Again mean?', 'The same mistake was also in the page before. That is normal. Habits take a few weeks to change.'],
    ['Who writes it?', 'An AI reads the words of your stories, never your voice. It writes a new page every Wednesday and Sunday. It can be wrong.']]],
  settings: () => ['Settings', [
    ['Voice', 'Choose if sentences are read to you in British or American English.'],
    ['Corrections', 'Mistakes after round 1, words to say clearly after round 2, and a review after round 3. With corrections off, nothing leaves this phone.']]],
  learn: () => ['Things to keep in mind', [
    ['What to do', 'Read one lesson. Then listen for that one thing when you play your next recording.'],
    ['Do I have to learn all this?', 'No. Telling stories is the real practice. These lessons only help you notice things.']]]
};
const helpBox = document.getElementById('help');
function openHelp(page) {
  const [title, parts] = HELP[page]();
  helpBox.innerHTML = `<div><button class="dark shut" data-h="shut">Close</button><h1 tabindex="-1" id="helptitle">${esc(title)}</h1>${parts.map(([h, t]) => `<h2>${esc(h)}</h2>${Array.isArray(t) ? `<ul>${t.map(x => `<li>${esc(x)}</li>`).join('')}</ul>` : `<p>${esc(t)}</p>`}`).join('')}</div>`;
  if (!helpBox.open) helpBox.showModal(); helpBox.scrollTop = 0; helpBox.querySelector('h1').focus({ preventScroll: true });
}
helpBox.addEventListener('click', e => { if (e.target === helpBox || e.target.closest('[data-h]')) helpBox.close(); });
