/* Music knowledge: swaras, raagas, taals, alankars.
   Notation: S r R g G m M P d D n N (lower case = komal, m = shuddha Ma, M = tivra Ma).
   A leading comma = mandra saptak, a trailing apostrophe = taar saptak.
   "-" holds the previous swara for one more unit, "_" is a rest, "~G" slides (meend) into G. */
const SW = ['S','r','R','g','G','m','M','P','d','D','n','N'];
const SW_NAME = {S:'Sa',r:'re',R:'Re',g:'ga',G:'Ga',m:'ma',M:'Ma',P:'Pa',d:'dha',D:'Dha',n:'ni',N:'Ni'};
const SW_FULL = {S:'Sa',r:'Komal Re',R:'Shuddha Re',g:'Komal Ga',G:'Shuddha Ga',m:'Shuddha Ma',M:'Tivra Ma',P:'Pa',d:'Komal Dha',D:'Shuddha Dha',n:'Komal Ni',N:'Shuddha Ni'};
const SW_DEV = {S:'सा',r:'रे',R:'रे',g:'ग',G:'ग',m:'म',M:'म',P:'प',d:'ध',D:'ध',n:'नि',N:'नि'};
const KOMAL = new Set(['r','g','d','n']);
/* Just-intonation ratios commonly used against a tanpura */
const JI = [1,16/15,9/8,6/5,5/4,4/3,45/32,3/2,8/5,5/3,9/5,15/8];

const pc = n => ((n % 12) + 12) % 12;
const octOf = n => Math.floor(n / 12);
const tok = n => { const o = octOf(n), s = SW[pc(n)]; return o < 0 ? ','.repeat(-o) + s : s + "'".repeat(o); };
function parseSeq(str) {
  const out = [];
  for (let t of str.trim().split(/\s+/)) {
    if (t === '|' || !t) continue;
    if (t === '-') { if (out.length) out[out.length - 1].d++; continue; }
    if (t === '_') { out.push({ n: null, d: 1 }); continue; }
    let slide = false;
    if (t[0] === '~') { slide = true; t = t.slice(1); }
    const m = /^(,*)([SrRgGmMPdDnN])('*)$/.exec(t);
    if (!m) throw new Error('Bad swara "' + t + '" in: ' + str);
    out.push({ n: SW.indexOf(m[2]) + 12 * (m[3].length - m[1].length), d: 1, ...(slide && { slide }) });
  }
  return out;
}
const N = str => parseSeq(str).filter(x => x.n !== null).map(x => x.n);
const seqStr = ns => ns.map(tok).join(' ');

const RAAGAS = [
 {id:'yaman',name:'Yaman',dev:'यमन',thaat:'Kalyan',jati:'Sampurna – Sampurna',vadi:'G',samvadi:'N',time:'First prahar of night, 6–9 pm',hours:[18,21],
  mood:'Serene, devotional, romantic',varjit:'None. Sa and Pa are often skipped while climbing.',nyas:'S G P N',
  aroh:",N R G M D N S'",avroh:"S' N D P M G R S",pakad:',N R G - R S | P M G R S',
  phrases:[',N R G','G M D','M D N S\'',',N R G M P','P M G R S',',N R S','M D N D P','P M G R',',N ,D ,N R S','N D P M G R','R G M P',"N R' S'",'S R G M P'],
  alaap:[',N - R G - - - R - S - -','G - M D - P - - M G - R - S - -',",N R G - M D N - D P - - M G R - G - R S - -"],
  similar:['bihag','bhupali'],tip:'Start from mandra Ni rather than Sa: Ni Re Ga is the front door of Yaman. Tivra Ma is steady, never an ornament.'},
 {id:'bhupali',name:'Bhupali',dev:'भूपाली',thaat:'Kalyan',jati:'Audav – Audav',vadi:'G',samvadi:'D',time:'First prahar of night, 6–9 pm',hours:[18,21],
  mood:'Calm, spacious, devotional',varjit:'Ma and Ni',nyas:'S G P',
  aroh:"S R G P D S'",avroh:"S' D P G R S",pakad:'S R G - R S | ,D S R G | P G - D P G R S',
  phrases:['S R G','P G','D P G R','G R S',"G P D S'","S' D P G",'S ,D S R G','G R P G','P D P G R S',',D S R G',"D S' D P",'G P D P G'],
  alaap:['S - ,D - S R G - - - R S - -','G - R P G - - D P - G - R S - -',"G P D - S' - - D P - G - - R G R S - -"],
  similar:['durga','yaman'],tip:'Rest on Ga. If Dha becomes the hero, the same five swaras turn into Deshkar, a morning raaga.'},
 {id:'bihag',name:'Bihag',dev:'बिहाग',thaat:'Bilawal (some musicians place it in Kalyan)',jati:'Audav – Sampurna (vakra)',vadi:'G',samvadi:'N',time:'Second prahar of night, 9 pm–12 am',hours:[21,24],
  mood:'Romantic, joyful with a little longing',varjit:'Re and Dha while ascending',nyas:'S G P N',
  aroh:",N S G m P N S'",avroh:"S' N D P M P G m G R S",pakad:'P M G m G - | R S',
  phrases:[',N S G m P','P M G m G','P M P G m G',"G m P N S'","S' N D P M P G m G",'G m G R S','m G R S ,N S','G m P','N D P','G m G',"P N S'",'S G m G','N D P m G R S'],run:"S' N D P m G R S",
  alaap:[',N - S G - - m G - - R S - -','G m P - - M P G m G - - R S - -',"G m P N - - S' - - N D P - M P G m G - - R S - -"],
  similar:['yaman','khamaj'],tip:'Shuddha Ma belongs to the climb. Tivra Ma only leans against Pa on the way down, then Ga ma Ga settles the phrase.'},
 {id:'durga',name:'Durga',dev:'दुर्गा',thaat:'Bilawal',jati:'Audav – Audav',vadi:'m',samvadi:'S',time:'Second prahar of night, 9 pm–12 am',hours:[21,24],
  mood:'Bright, open, folk-like',varjit:'Ga and Ni',nyas:'S R m D',
  aroh:"S R m P D S'",avroh:"S' D P D m R S",pakad:'R m P D - | m R - ,D S',
  phrases:['R m P D','D m R',"S' D P D m",'m R ,D S','R R m R','P D m',"m P D S'",'S R m','m R S',"D S' D",'D m R S','D P m R S'],
  alaap:['S - R m - - R - ,D S - -','R m P D - - m - R - ,D S - -',"m P D - S' - - D P D m - - R - S ,D S - -"],
  similar:['bhupali','des'],tip:'Coming down, pass over Pa quickly and land on Ma: Dha Pa Dha Ma, Re. Resting on Pa blurs the raaga.'},
 {id:'bhairav',name:'Bhairav',dev:'भैरव',thaat:'Bhairav',jati:'Sampurna – Sampurna',vadi:'d',samvadi:'r',time:'First prahar of day, 6–9 am',hours:[6,9],
  mood:'Grave, awake, meditative',varjit:'None. Re and Pa are sometimes skipped while climbing.',nyas:'S r m P d',
  aroh:"S r G m P d N S'",avroh:"S' N d P m G r S",pakad:'G m d - d P | G m r - r S',
  phrases:['G m d P','G m r S','S G m P',"d N S'",'m P d P',"S' N d P",',d ,N S','G m P d P','P m G m r S','G m P','r G m','m G r S'],
  alaap:['S - ~r - - S ,N S - ~r - S - -','S G m - ~r - - S - G m P - ~d - P - -',"G m ~d - - P - d N S' - - N ~d - P - m G m ~r - - S - -"],
  similar:['bhairavi','kafi'],tip:'Komal Re and komal Dha are not still swaras. Let them sway slowly (andolan) and take your time on each.'},
 {id:'bhimpalasi',name:'Bhimpalasi',dev:'भीमपलासी',thaat:'Kafi',jati:'Audav – Sampurna',vadi:'m',samvadi:'S',time:'Fourth prahar of day, 3–6 pm',hours:[15,18],
  mood:'Yearning, tender, afternoon light',varjit:'Re and Dha while ascending',nyas:'S g m P',
  aroh:",n S g m P n S'",avroh:"S' n D P m g R S",pakad:',n S m - | m g P m g m g R S',
  phrases:[',n S m',',n S g m P',"g m P n S'",'n D P','m g R S',"P n S'","S' n D P",'P m g m','m P g m','P m g R S','g m P','m P m g R S','m g P m'],
  alaap:[',n - S m - - - g m g - R S - -',',n S g m P - - - m P g - m - g R S - -',"g m P n - - S' - - n D P - - m P ~g - m g R S - -"],
  similar:['bageshri','kafi'],tip:'Approach Ni and Ga from the swara above with a small slide. Re and Dha appear only as you come home.'},
 {id:'bageshri',name:'Bageshri',dev:'बागेश्री',thaat:'Kafi',jati:'Audav or Shadav – Sampurna',vadi:'m',samvadi:'S',time:'Late night, around midnight',hours:[21,24],
  mood:'Waiting, intimacy, longing',varjit:'Pa while ascending. Many teachers also skip Re.',nyas:'S g m D',
  aroh:"S g m D n S'",avroh:"S' n D m P D m g R S",pakad:'S g m D - | m P D m g - R S',
  phrases:[',D ,n S m','S g m D','g m n D','m D n D m','m P D m g','m g R S',',n ,D ,n S',"D n S'","m D n S'","S' n D m",'D m g R S','S g m'],run:"S' n D m g R S",
  alaap:['S - ,n ,D - ,n S m - - - g R S - -','S g m D - - - n D m - - g R S - -',"g m D n - - S' - - n D - m - P D m g - - R S - -"],
  similar:['bhimpalasi','kafi'],tip:'Pa is a passing guest, heard only in the turn ma Pa Dha ma ga. Dha and ma carry the weight.'},
 {id:'khamaj',name:'Khamaj',dev:'खमाज',thaat:'Khamaj',jati:'Shadav – Sampurna',vadi:'G',samvadi:'N',time:'Second prahar of night, 9 pm–12 am',hours:[21,24],
  mood:'Light, playful, romantic (thumri)',varjit:'Re while ascending',nyas:'S G P',
  aroh:"S G m P D N S'",avroh:"S' n D P m G R S",pakad:"n D - m P D - m G",
  phrases:['G m P D','G m G',"P N S'",'n D P','m P m G','P D m G',"S' n D P",'S G m P','m G R S',"G m P D N S'",'P D n D P','n D m P D m G'],
  alaap:['S - G m G - - m P m G - - R S - -','G m P D - - n D P - - D m G - - R S - -',"G m P D N - S' - - n D - P - D m G - - m G R S - -"],
  similar:['des','bihag'],tip:'Shuddha Ni climbs, komal Ni comes down. Hearing that switch is the quickest way to recognise Khamaj.'},
 {id:'des',name:'Des',dev:'देस',thaat:'Khamaj',jati:'Audav – Sampurna (vakra)',vadi:'R',samvadi:'P',time:'Second prahar of night, 9 pm–12 am',hours:[21,24],
  mood:'Monsoon, homesick, sweet',varjit:'Ga and Dha while ascending',nyas:'S R P',
  aroh:"S R m P N S'",avroh:"S' n D P m G R G ,N S",run:"S' n D P m G R S",pakad:'R m P - n D P - D m G R - G ,N S',
  phrases:["R m P N S'","S' n D P",'D m G R','G ,N S','R m P','m G R G ,N S','n D P m G R',"P N S'",'P D m G R','S R m P',"n D P D m G R",'P n D P','P m G R S'],
  alaap:['S - R m G R - - G ,N S - -','R m P - - - D m G R - - G ,N S - -',"m P N - - S' - - n D P - - D m G R - - G ,N S - -"],
  similar:['khamaj','durga'],tip:'Everything falls onto Re. The turn Dha ma Ga Re, then Ga Ni Sa, is the signature of Des.'},
 {id:'malkauns',name:'Malkauns',dev:'मालकौंस',thaat:'Bhairavi',jati:'Audav – Audav',vadi:'m',samvadi:'S',time:'Third prahar of night, 12–3 am',hours:[0,3],
  mood:'Deep, solemn, meditative',varjit:'Re and Pa',nyas:'S g m',tanpura:'m',
  aroh:"S g m d n S'",avroh:"S' n d m g S",pakad:'g m d - m | g m g - S',
  phrases:['g m d',"m d n S'",'d n d m','m g m g S',"S' n d m",'S g m g S',',d ,n S m','m g S',',d ,n S g m','g m d n','d m g S','S g m'],
  alaap:['S - ,n ,d - ,n S m - - - g - S - -','g m d - - m - - g m g - S - -',"g m d n - - S' - - n d - m - - g m g - S - -"],
  similar:['bageshri','bhairavi'],tip:'Tune the tanpura to ma, since Pa is absent. Every phrase leans towards ma; go slowly and stay low.'},
 {id:'kafi',name:'Kafi',dev:'काफ़ी',thaat:'Kafi',jati:'Sampurna – Sampurna',vadi:'P',samvadi:'S',time:'Late evening; often sung at any hour, and at Holi',hours:[21,24],
  mood:'Playful, romantic, folk-like',varjit:'None',nyas:'S R P',
  aroh:"S R g m P D n S'",avroh:"S' n D P m g R S",pakad:'S S R R g g m m P - -',
  phrases:['S R g m P','m P D','m P m g R','n D P',"m P D n S'",'R g m P','P m g R S','g R S','S R g R','D n S\'',"S' n D P",'R g R S'],
  alaap:['S R g - R - - g m g R - S - -','S R g m P - - - m P m g R - - S - -',"m P D n - S' - - n D P - - m P m g R - - S - -"],
  similar:['bhimpalasi','bageshri'],tip:'The parent of the Kafi thaat. A straight run up to Pa and a rest there is enough to announce it.'},
 {id:'bhairavi',name:'Bhairavi',dev:'भैरवी',thaat:'Bhairavi',jati:'Sampurna – Sampurna',vadi:'m',samvadi:'S',time:'Morning; also the traditional closing raaga',hours:[6,12],
  mood:'Tender, devotional, farewell',varjit:'None. Other swaras are often borrowed in thumri and bhajan.',nyas:'S g m P',
  aroh:"S r g m P d n S'",avroh:"S' n d P m g r S",pakad:'S g m P - d P - | r g m g r S',
  phrases:['S g m P d P','r g m g r S','g m P',"d n S'",'m g r S','n d P','S r g r S',',d ,n S','d P m g r S','g m g','P d P',"S' n d P","g m d n S'",'S ,n ,d ,n S'],
  alaap:['S - r g - r S - ,n ,d ,n S - -','S g m P - - d P - m g - r S - -',"g m d n - S' - - n d P - - m g m g r - S - -"],
  similar:['malkauns','bhairav'],tip:'All four movable swaras are komal. Think of each as slightly soft and leaning down, never sharp.'}
];

const PAIRS = {
 'bihag+yaman':'Both rest on Ga and touch tivra Ma. In Yaman tivra Ma is the only Ma and climbs openly (Ga Ma Dha Ni). In Bihag shuddha ma climbs, Re and Dha are dropped on the way up, and tivra Ma only leans against Pa. If you hear “Ga ma Ga”, it is Bihag; if you hear “Ni Re Ga”, it is Yaman.',
 'bhupali+durga':'Both have five shuddha-type swaras. Bhupali has Ga and no ma; Durga has ma and no Ga. Listen for the resting place: Ga in Bhupali, ma falling to Re in Durga.',
 'bhupali+yaman':'Same thaat, same hour, same love of Ga. Bhupali leaves out Ma and Ni completely, so one tivra Ma or Ni is enough to say Yaman.',
 'bageshri+bhimpalasi':'Same swaras, different roads. Bhimpalasi climbs through Pa (ga ma Pa ni) and avoids Dha going up. Bageshri climbs through Dha (ga ma Dha ni) and Pa is only a passing turn.',
 'des+khamaj':'Both use two Nis. Khamaj climbs through Ga and rests on it. Des skips Ga while climbing (Re ma Pa Ni) and always falls back to Re.',
 'bhimpalasi+kafi':'Kafi climbs step by step using Re and Dha. Bhimpalasi leaves both out while climbing, starting from mandra ni.',
 'bageshri+kafi':'Kafi rests on Pa. Bageshri avoids Pa while climbing and rests on ma and Dha.',
 'bhairavi+malkauns':'Same thaat, but Malkauns has no Re and no Pa, so its steps are wide and its centre is ma. Bhairavi uses all seven swaras.',
 'bhairav+bhairavi':'Similar names, very different colour. Bhairav has shuddha Ga and shuddha Ni with a swaying komal Re. Bhairavi has komal Ga and komal ni.',
 'bageshri+malkauns':'Both centre on ma late at night. Bageshri has shuddha Dha and a touch of Re and Pa; Malkauns has komal Dha and neither Re nor Pa.',
 'des+durga':'Both start Re ma Pa. Durga goes on to Dha and has no Ni or Ga; Des goes on to Ni and descends through komal ni and Ga.',
 'bihag+khamaj':'Both climb Ga ma Pa Ni. Khamaj comes down with komal ni and no tivra Ma; Bihag comes down with shuddha Ni and a touch of tivra Ma.',
 'bhairav+kafi':'Bhairav has komal Re and Dha with shuddha Ga and Ni. Kafi is the mirror image: shuddha Re and Dha with komal Ga and Ni.'
};

/* mark: 'X' sam, '0' khali, number = taali. khaliSam: Rupak begins on khali */
const TAALS = [
 {id:'teentaal',name:'Teentaal',dev:'तीनताल',vib:[4,4,4,4],mark:['X','2','0','3'],theka:'Dha Dhin Dhin Dha Dha Dhin Dhin Dha Dha Tin Tin Ta Ta Dhin Dhin Dha',bpm:90,west:'Counts like four bars of 4/4. Unlike 4/4, the third group empties out (khali) and everything resolves on the next sam, not at each bar.',use:'Khayal, taans, tabla solo'},
 {id:'keherwa',name:'Keherwa',dev:'कहरवा',vib:[4,4],mark:['X','0'],theka:'Dha Ge Na Ti Na Ka Dhi Na',bpm:120,west:'Feels like two bars of 4/4 or one of 8/8. The bass drops out on beat 5, which gives it the lilt.',use:'Bhajan, ghazal, film songs'},
 {id:'dadra',name:'Dadra',dev:'दादरा',vib:[3,3],mark:['X','0'],theka:'Dha Dhi Na Dha Ti Na',alias:{Ti:'Tin'},bpm:120,west:'Close to 6/8, or two bars of 3/4, with the second half lighter.',use:'Dadra, bhajan, film songs'},
 {id:'rupak',name:'Rupak',dev:'रूपक',vib:[3,2,2],mark:['0','1','2'],theka:'Tin Tin Na Dhin Na Dhin Na',bpm:90,west:'Close to 7/4 grouped 3+2+2. Unusually, the sam itself is khali, so beat 1 is light.',use:'Khayal, ghazal, bhajan'},
 {id:'jhaptaal',name:'Jhaptaal',dev:'झपताल',vib:[2,3,2,3],mark:['X','2','0','3'],theka:'Dhin Na Dhin Dhin Na Tin Na Dhin Dhin Na',bpm:80,west:'Like 10/4 or two bars of 5/4 grouped 2+3. The second five is the khali half.',use:'Madhya laya khayal'},
 {id:'ektaal',name:'Ektaal',dev:'एकताल',vib:[2,2,2,2,2,2],mark:['X','0','2','0','3','4'],theka:'Dhin Dhin DhaGe TiRaKiTa Tu Na Kat Ta DhaGe TiRaKiTa Dhin Na',bpm:80,west:'Twelve beats, but heard as six pairs rather than three bars of 4/4.',use:'Vilambit and drut khayal'},
 {id:'chautaal',name:'Chautaal',dev:'चौताल',vib:[2,2,2,2,2,2],mark:['X','0','2','0','3','4'],theka:'Dha Dha Din Ta KiTa Dha Din Ta TiTa KaTa GaDi GaNa',bpm:80,west:'Twelve beats in pairs, played with open pakhawaj strokes.',use:'Dhrupad'},
 {id:'deepchandi',name:'Deepchandi',dev:'दीपचंदी',vib:[3,4,3,4],mark:['X','2','0','3'],theka:'Dha Dhin - Dha Ge Tin - Ta Tin - Dha Ge Dhin -',bpm:110,west:'Like two bars of 7/4 grouped 3+4.',use:'Thumri, hori'},
 {id:'dhamar',name:'Dhamar',dev:'धमार',vib:[5,2,3,4],mark:['X','2','0','3'],theka:'Ka Dhi Ta Dhi Ta Dha - Ga Ti Ta Ti Ta Ta -',bpm:90,west:'Fourteen beats grouped 5+2+3+4. No common Western bar matches it.',use:'Dhamar, hori'},
 {id:'tilwada',name:'Tilwada',dev:'तिलवाड़ा',vib:[4,4,4,4],mark:['X','2','0','3'],theka:'Dha TiRaKiTa Dhin Dhin Dha Dha Tin Tin Ta TiRaKiTa Dhin Dhin Dha Dha Dhin Dhin',bpm:70,west:'Sixteen beats like Teentaal, but slower and with different bols.',use:'Vilambit khayal'}
];
TAALS.forEach(t => { t.bols = t.theka.split(' '); t.n = t.bols.length; let s = 0; t.start = t.vib.map(v => (s += v) - v); });

/* Alankar cells: scale-step offsets, moved up one step at a time, then mirrored coming down */
const ALANKARS = `0|0 0|0 0 0|0 1|0 1 2|0 1 2 3|0 1 2 3 4|0 1 0|0 2|0 1 0 1 2
0 1 2 0 1 2 3|0 0 1 1|0 0 1 1 2 2|0 1 1 0|0 2 1|0 2 1 3|0 1 2 1|0 1 2 1 0|0 2 1 2|1 0
2 1 0|0 1 2 2 1 0|0 3|0 1 2 3 2 1|0 1 2 3 2 1 0|0 2 0|0 1 0 2|0 1 2 0|0 2 1 0|1 0 2 1
0 3 2 1|0 1 3 2|0 2 3 1|0 1 0 1 2 3|0 1 2 1 2 3|0 4|0 2 4|0 1 2 3 4 3 2 1|0 0 1 2 2 1|0 1 1 2 2 3
0 2 1 3 2 4|3 2 1 0|0 1 2 3 0 2|0 3 1 2|2 0 1|0 1 0 1 0 1 2 3|0 2 1 0 1 2|0 1 2 3 1 2|4 3 2 1 0|0 1 2 3 4 2 3 1`
 .split(/[|\n]/).map((s, i) => ({ id: 'a' + (i + 1), no: i + 1, cell: s.trim().split(' ').map(Number), level: i < 10 ? 1 : i < 20 ? 2 : i < 30 ? 3 : i < 40 ? 4 : 5 }));

const prepRaaga = r => {
  r.up = N(r.aroh); r.down = N(r.avroh); r.runDown = r.run ? N(r.run) : r.down; if (r.runUp) r.runUp = N(r.runUp); r.ph = r.phrases.map(N); r.nyasSet = r.nyas.split(' ');
  r.set = [...new Set([...r.up, ...r.down, ...r.ph.flat()].map(pc))].sort((a, b) => a - b);
};
RAAGAS.forEach(prepRaaga);
/* MORE is filled by lessons.js: raagas with full lessons that stay out of the mixed quizzes and the song analyser */
const MORE = [], raagaOf = id => RAAGAS.find(r => r.id === id) || MORE.find(r => r.id === id), taalOf = id => TAALS.find(t => t.id === id);
const pairText = (a, b) => PAIRS[[a, b].sort().join('+')];

if (typeof module !== 'undefined') module.exports = { SW, SW_NAME, SW_FULL, JI, pc, octOf, tok, parseSeq, N, seqStr, RAAGAS, MORE, prepRaaga, TAALS, ALANKARS, PAIRS, raagaOf, taalOf, pairText };
