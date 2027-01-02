/* Topics, starter phrases and timings. Edit here to add a topic: title, then three helper questions. */
const TOPICS = [
  ['A time you got lost', 'Where were you going?', 'What did you do first?', 'How did it end?'],
  ['A meal you will never forget', 'Who was there?', 'What did you eat?', 'Why do you still remember it?'],
  ['Something you learned to do', 'Why did you want to learn it?', 'What was hard?', 'How are you at it now?'],
  ['A journey you enjoyed', 'Where did you go?', 'What did you see?', 'Would you go again?'],
  ['Your best friend at school', 'How did you meet?', 'What did you do together?', 'Where are they now?'],
  ['A day when everything went wrong', 'What happened first?', 'What did you do?', 'Is it funny now?'],
  ['A present you loved', 'Who gave it to you?', 'What was special about it?', 'Do you still have it?'],
  ['The place where you grew up', 'What did it look like?', 'Who lived near you?', 'What has changed?'],
  ['A time you helped someone', 'Who needed help?', 'What did you do?', 'How did you both feel?'],
  ['What you did last weekend', 'What did you do first?', 'Who were you with?', 'What was the best part?'],
  ['A film or show you liked', 'What is it about?', 'Who is the best character?', 'Who should watch it?'],
  ['A problem you solved', 'What was the problem?', 'What did you try?', 'What finally worked?'],
  ['Your morning, from waking up', 'What do you do first?', 'What takes the longest?', 'What would you change?'],
  ['A family celebration', 'What was it for?', 'What did people do?', 'What was your favourite moment?'],
  ['Something you bought and regretted', 'Why did you buy it?', 'What was wrong with it?', 'What did you do with it?'],
  ['A teacher you remember', 'What did they teach?', 'What were they like?', 'What did you learn from them?'],
  ['How to cook a dish you know well', 'What do you need?', 'What do you do first?', 'What is the secret?'],
  ['A time you were very nervous', 'What was about to happen?', 'What did you feel?', 'How did it go?'],
  ['A plan you have for this year', 'What is it?', 'Why does it matter to you?', 'What is the first step?'],
  ['A phone call you remember', 'Who called?', 'What did they say?', 'What did you do next?']
];
/* Weekly checks use their own topics, never practised, because a rehearsed story always sounds better. */
const CHECKS = [
  ['Describe your home to someone who has never seen it', 'What do you see first?', 'Which room do you like most?', 'What would you change?'],
  ['Is it better to live in a city or a village?', 'What is good about each?', 'Which do you prefer?', 'Why?'],
  ['A person you admire', 'Who is it?', 'What have they done?', 'What can others learn from them?'],
  ['How phones have changed our lives', 'What is easier now?', 'What is worse?', 'What would you miss most?'],
  ['Your perfect day off', 'Where are you?', 'What do you do?', 'Who is with you?'],
  ['Should children have less homework?', 'What do you think?', 'Why?', 'What would others say?'],
  ['Something you want to change about your town', 'What is the problem?', 'Who does it affect?', 'What should be done?'],
  ['A skill everyone should learn', 'What is it?', 'Why is it useful?', 'How can people learn it?']
];
const STARTERS = ['After that…', 'The funny thing was…', 'What I remember most is…', 'At first, I thought…', 'It happened because…', 'What I mean is…', 'The best part was…', 'In the end…'];
const CHECK_STARTERS = ['I think that…', 'For example…', 'The main reason is…', 'On the other hand…', 'What I mean is…', 'Another thing is…', 'In my experience…'];
/* seconds for tellings 1, 2 and 3 */
const LENGTHS = {
  usual: ['Usual', [120, 90, 60]], short: ['Shorter', [60, 45, 30]], quick: ['Shortest', [45, 35, 30]],
  long: ['Longer', [240, 180, 120]], test: ['Sound test', [15, 10, 8]]
};
const CHECK_SECONDS = 120, CHECK_EVERY = 7;
