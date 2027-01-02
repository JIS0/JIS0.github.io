/* Things to keep in mind. Each topic: key, title, parts ([heading or '', text or list]). The first three also make up "The idea behind the app". */
const lips = (x, rx, ry, ix, iy) => `<ellipse cx="${x}" cy="40" rx="${rx}" ry="${ry}" fill="var(--hot)"/><ellipse cx="${x}" cy="40" rx="${ix}" ry="${iy}" fill="var(--mouth)"/>`;
const MOUTHS = `<div class="mouths">${[['office', 'Open and short', lips(50, 27, 31, 15, 20)], ['onion', 'Relaxed, not round', lips(50, 36, 20, 24, 9)], ['home', 'Open, then small', lips(26, 22, 26, 12, 16) + '<path d="M54 40h10m-4-5 5 5-5 5" fill="none" stroke="currentColor" stroke-width="2.500" stroke-linecap="round" stroke-linejoin="round"/>' + lips(83, 13, 15, 4, 5)]].map(([w, t, m]) => `<figure><svg viewBox="0 0 100 80" aria-hidden="true">${m}</svg><figcaption><strong>${w}</strong>${t}</figcaption></figure>`).join('')}</div>`;
const LEARN = [
  ['How you get better', [
    ['three', 'Tell it three times', [
      ['', 'In round 1 you work out what to say. In rounds 2 and 3 you already know, so you can say it faster and better.'],
      ['', 'Teachers call this 4/3/2. In one classroom study, people who repeated their talks also became more fluent when they talked about new topics.'],
      ['', 'Each round is shorter. That pushes you to speak without long pauses.']]],
    ['fix', 'Fix a little, then use it', [
      ['', 'If you only repeat, you can repeat the same mistakes too. So you get a few corrections after round 1, and use them straight away in round 2.'],
      ['', 'Try to find the right sentence yourself before you look at the answer. You remember it better that way.'],
      ['', 'It is easier to fix two things well than ten things badly.']]],
    ['often', 'Short and often', [
      ['', 'You already know a lot of English. The hard part is finding the words quickly while you speak. That gets easier by speaking often, more than by reading rules.'],
      ['What helps most', ['A little every day, not one long session a week.', 'Speaking aloud, even when it feels strange.', 'Using new words in your next real conversation.']],
      ['', 'Compare your 2-minute talks after a month, not after a day.']]],
    ['long', 'Give a long answer', [
      ['', 'A long answer is easier when you know its shape. Then you never have to ask yourself what comes next.'],
      ['Four steps', ['Say your main point first: I need a seat on the next flight.', 'Tell what happened, in order.', 'Give two reasons, and one example.', 'End with what you want: So please find me a seat today.']],
      ['Words that join the parts', ['First of all, After that, In the end', 'The reason is, For example', 'I understand that, but', 'So what I am asking is']],
      ['', 'If you get stuck, say your last idea again in other words. It gives you time to think.']]]]],
  ['How English sounds', [
    ['o', 'The o sounds', [
      ['', 'Malayalam is read the way it is written. English is not. So it is easy to say every o in the same way, often as a long oo.'],
      MOUTHS,
      ['Five kinds to know', ['Short o: office, coffee, doctor. Do not stretch it.', 'Like the u in cup: onion, money, mother. Your lips stay relaxed.', 'Long o that moves: home, road, phone. Your lips close a little at the end.', 'Sounds like o, but is spelled with a: called, talk, water, daughter. Say aw and keep your lips still. If they close, called turns into cold.', 'Not what the spelling says: women sounds like wimmin. Work does not sound like walk.']],
      ['Find them yourself', 'The app has a hidden list of 40 words like these. Each one opens under My words when you use it in a story.']]],
    ['strong', 'One part of a word is strong', [
      ['', 'In many Indian languages, every part of a word gets about the same weight. In English, one part is longer and louder, and the others are quick and weak.'],
      ['', 'Listeners use the strong part to recognise the word. If it is in the wrong place, even a well-said word can be hard to understand.'],
      ['Try it', ['HOSS-pi-tuhl: strong at the start.', 'hoh-TEL: strong at the end.', 'FOH-toh, but fuh-TOG-ruh-fuh: a photo, but a photographer.']],
      ['', 'In this app, the part in capitals is the strong one. Tap the table with your hand when you say it.']]],
    ['accents', 'British or American?', [
      ['', 'Both are right. Choose the one you like to hear, and do not worry about mixing them. The app shows both and accepts both.'],
      ['What is different', ['Short o: British hot has round lips. American hot sounds more like haht.', 'The letter r: Americans say it in car and doctor. In British English it is silent there.', 'The letter a: British ask has a long ah. American ask has the a in cat.', 'Long o: the start is a little different, as in go.']]]],
    ['vw', 'v and w are two sounds', [
      ['', 'In Malayalam they are not two separate sounds, so very can come out as wery.'],
      ['How to say them', ['v: your top teeth touch your bottom lip, and it buzzes. Very, visit, seven.', 'w: your lips make a small round kiss, and no teeth touch. We, week, away.']],
      ['Practise', 'Say slowly: We visited a very warm village.']]],
    ['small', 'Small sounds that help', [
      ['p, t and k', 'At the start of a word, let out a small puff of air: pen, time, car. In one study, Malayalam speakers used the smallest puff of four South Indian groups. Hold your hand in front of your mouth to feel it.'],
      ['cat, not kyat', 'There is no y in cat, cap or gas. Go straight from the k or g to the a.'],
      ['Double letters', 'Two letters, one short sound. Brilliant, summer and coffee have no long middle.'],
      ['s that sounds like z', 'The s in reason, cousin and easy buzzes like a z.'],
      ['Words that end in -ed', 'After t or d, say id: wanted, needed. After other sounds, do not add a new part: worked, called.']]],
    ['clear', 'Clear, not perfect', [
      ['', 'The goal is to be easy to understand, not to lose your accent. Many good speakers of English in India say home with one steady o, and they are easy to understand.'],
      ['', 'So start with the words that people ask you to repeat. Those matter most.']]]]]
];
const SOURCES = [
  ['Repeating a talk helps with new topics', 'De Jong and Perfetti, 2011'], ['Repeating alone also repeats mistakes', 'Boers, 2014'],
  ['Recordings of 20 speakers from South India', 'Wiltshire, 2015', 'https://slam.lin.ufl.edu/wp-content/uploads/sites/106/2020/01/2015-Wiltshire-IJDL-Dravid-Eng.pdf'],
  ['How Malayalam changes spoken English', 'Thomas, 2021', 'https://ijcrt.org/papers/IJCRT2102485.pdf'], ['More on Malayalam and English sounds', 'TIJER, 2023', 'https://tijer.org/tijer/papers/TIJER2304085.pdf'],
  ['A class of 26 students in Kerala', 'IJRTI, 2025', 'https://www.ijrti.org/papers/IJRTI2504202.pdf']
];
const parts = list => list.map(p => typeof p === 'string' ? p : `${p[0] ? `<h3>${esc(p[0])}</h3>` : ''}${Array.isArray(p[1]) ? `<ul>${p[1].map(x => `<li>${esc(x)}</li>`).join('')}</ul>` : `<p>${esc(p[1])}</p>`}`).join('');
