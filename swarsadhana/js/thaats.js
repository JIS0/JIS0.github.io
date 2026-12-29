/* The ten thaats and the raagas under them. Scales as sung in the Riyaz TV lesson youtu.be/CfK4i1-fZG8. Raaga facts were compared across tanarang.com
   and swarganga.org, and against the lists on Wikipedia; where they disagree the entry says so (alt, v2) or gives the wider hours.
   Raaga: id, name, Devanagari, aroh, avroh, vadi, samvadi, prahars (1 = 6-9 am ... 8 = 3-6 am) or words, how to know it, {alt: other placing, v2: other vadi/samvadi} */
const THAATS = (() => {
  const D = typeof module !== 'undefined' ? require('./data.js') : { RAAGAS, SW, SW_FULL, SW_NAME, N, pc };
  const HRS = ['', '6–9 am', '9 am–12 pm', '12–3 pm', '3–6 pm', '6–9 pm', '9 pm–12 am', '12–3 am', '3–6 am'], hours = t => { if (!/^\d+$/.test(t)) return t; if (t.length === 1) return HRS[+t]; const [a, b] = [HRS[+t[0]], HRS[+t[t.length - 1]]].map((h, i) => { const p = h.split('–')[i]; return / /.test(p) ? p : p + h.slice(-3); }); return a.slice(-2) === b.slice(-2) ? a.slice(0, -3) + '–' + b : a + '–' + b; };
  const T = [
    ['bilawal', 'Bilawal', 'बिलावल', 'S R G m P D N', 'Alhaiya Bilawal', 'the major scale (Ionian mode)', 'Shankarabharanam', 'The starting point. All seven swaras are shuddha, and every other thaat is described by what it changes from here.', [
      ['alhaiya', 'Alhaiya Bilawal', 'अल्हैया बिलावल', "S R G P D N S'", "S' N D P D n D P m G R S", 'D', 'G', '1', 'The Bilawal most often sung today. Ma is skipped while climbing, and komal ni slips in between two Dhas on the way down.'],
      'bihag', 'durga',
      ['deshkar', 'Deshkar', 'देशकार', "S R G P D S'", "S' D P D G P G R S", 'D', 'G', '1', 'The same five swaras as Bhupali, but Dha is the hero and it belongs to the morning.'],
      ['shankara', 'Shankara', 'शंकरा', "S G P N D S'", "S' N P D P G P G R S", 'G', 'N', '6', 'Ma is left out completely. Ga and Ni stand strong, and Re is only touched on the way down.'],
      ['hansdhwani', 'Hansdhwani', 'हंसध्वनि', "S R G P N S'", "S' N P G R S", 'S', 'P', '56', 'Came north from Carnatic music. No Ma and no Dha, so it feels open and bright.', { alt: 'Some place it in Kalyan. It has no Ma, and Ma is the only swara that separates the two thaats.', v2: 'P R' }],
      ['bhinna', 'Bhinna Shadja', 'भिन्न षड्ज', "S G m D N S'", "S' N D m G S", 'm', 'S', '6', 'Also called Kaushik Dhwani. No Re and no Pa; it rests on ma.'],
      ['hemant', 'Hemant', 'हेमंत', "S G m D N S'", "S' N D P m G R S", 'm', 'S', '6', 'Climbs exactly like Bhinna Shadja. Re and Pa appear only on the way down.'],
      ['devgiri', 'Devgiri Bilawal', 'देवगिरी बिलावल', "S R G P D N S'", "S' N D P D n D P m G R S", 'S', 'P', '1', 'A Bilawal with a touch of Yaman in how it moves around Sa, but Ma stays shuddha.'],
      ['pahadi', 'Pahadi', 'पहाड़ी', ",P ,D S R G P D S'", "S' N D P m G R S ,D ,P ,D S", 'S', 'P', '5', 'A folk melody of the hills. It lives low, around mandra Pa and Dha, and borrows other swaras freely.'],
      ['mand', 'Mand', 'मांड', "S R G m P D N P D S'", "S' N D P m G R G S", 'S', 'P', '56', 'From the folk music of Rajasthan. All swaras are shuddha and the line winds instead of running straight.']]],
    ['kalyan', 'Kalyan', 'कल्याण', 'S R G M P D N', 'Yaman, once called Kalyan', 'the Lydian mode', 'Mechakalyani', 'Raise one swara of Bilawal: ma becomes tivra Ma.', [
      'yaman', 'bhupali',
      ['shuddhakalyan', 'Shuddha Kalyan', 'शुद्ध कल्याण', "S R G P D S'", "S' N D P M G R S", 'G', 'D', '5', 'Climbs like Bhupali and comes down like Yaman, with Ni and tivra Ma only brushed.'],
      ['hameer', 'Hameer', 'हमीर', "S G m D N S'", "S' N D P M P D P G m R S", 'D', 'G', '6', 'The bold leap Ga ma Dha announces it. Both Mas are used.'],
      ['kedar', 'Kedar', 'केदार', "S m P D N S'", "S' N D P M P D P m R S", 'm', 'S', '56', 'Sa leaps straight to shuddha ma and rests there. Tivra Ma appears near Pa; Ga is hidden at most.'],
      ['kamod', 'Kamod', 'कामोद', "S R P M P D N S'", "S' N D P M P D P G m P G m R S", 'P', 'R', '5', 'Known by the leap from Re up to Pa, then Ga ma Pa, Ga ma Re Sa.'],
      ['chhayanat', 'Chhayanat', 'छायानट', "S R G m P D N S'", "S' N D P M P D P R G m P m G R S", 'P', 'R', '6', 'The long slide from Pa down to Re is its signature. Tivra Ma only decorates Pa.', { v2: 'R P' }],
      ['shyamkalyan', 'Shyam Kalyan', 'श्याम कल्याण', ",N S R M P N S'", "S' N D P M P G m R S", 'P', 'S', '5', 'Climbs Re Ma Pa Ni like a Sarang, then comes home through Ga ma Re.', { v2: 'R P' }],
      ['marubihag', 'Maru Bihag', 'मारू बिहाग', ",N S G M P N S'", "S' N D P M G R S", 'G', 'N', '6', 'Bihag turned towards tivra Ma. Here tivra Ma is strong and shuddha ma is only a rare touch.', { v2: 'P S' }],
      ['hindol', 'Hindol', 'हिंडोल', "S G M D N M D S'", "S' N D M G S", 'D', 'G', '78', 'No Re and no Pa, so it swings in wide steps. Ni is very light. Its swaras are also found in Marwa thaat.'],
      ['gaudsarang', 'Gaud Sarang', 'गौड़ सारंग', ",N S G R m G P M D P N S'", "S' N D P M P D P G R m G P R S", 'G', 'D', '3', 'Zigzag all the way. Listen for Ga Re ma Ga.'],
      ['nand', 'Nand', 'नंद', "S G m P D N P S'", "S' D N P D M P G m D P R S", 'S', 'P', '6', 'Also called Anandi. The phrase Ga ma Dha Pa Re Sa gives it away.'],
      ['shuddhasarang', 'Shuddha Sarang', 'शुद्ध सारंग', ",N S R M P N S'", "S' N D P M P m R S", 'R', 'P', '23', 'Tivra Ma climbs, shuddha ma comes down, and Ga is never sung.', { alt: 'Older lists put it in Kafi with the other Sarangs.' }]]],
    ['khamaj', 'Khamaj', 'खमाज', 'S R G m P D n', 'Khamaj', 'the Mixolydian mode', 'Harikambhoji', 'Soften one swara of Bilawal: Ni becomes komal. Many of its raagas climb with shuddha Ni and come down with komal ni.', [
      'khamaj', 'des',
      ['tilakkamod', 'Tilak Kamod', 'तिलक कामोद', "S R m P N S'", "S' P D m G S R G S ,N S", 'S', 'P', '56', 'Falls from taar Sa straight to Pa, and circles home with Sa Re Ga Sa. Komal ni is rare.'],
      ['jhinjhoti', 'Jhinjhoti', 'झिंझोटी', "S R m P D S'", "S' n D P m G R G S", 'G', 'n', '6', 'Relaxed and folk-like. Ni is skipped while climbing and is komal on the way down.'],
      ['rageshree', 'Rageshree', 'रागेश्री', "S G m D n S'", "S' n D m G m R S", 'm', 'S', '6', 'Bageshri’s cousin with shuddha Ga. Pa is left out completely.', { v2: 'G n' }],
      ['kalavati', 'Kalavati', 'कलावती', "S G P D n S'", "S' n D P G S", 'P', 'S', '6', 'No Re and no ma, so the steps from Sa to Ga to Pa are wide.', { v2: 'S P' }],
      ['jaijaiwanti', 'Jaijaiwanti', 'जयजयवंती', "S R G m P N S'", "S' n D P m G R g R S", 'R', 'P', '56', 'Uses both Gas and both Nis. The turn Re ga Re Sa, with komal ga, is its call.', { alt: 'Some place it in Kafi, because of that komal ga.' }],
      ['tilang', 'Tilang', 'तिलंग', "S G m P N S'", "S' n P m G S", 'G', 'N', '56', 'No Re and no Dha. Light and playful, a favourite for thumri.'],
      ['gorakhkalyan', 'Gorakh Kalyan', 'गोरख कल्याण', "S R m D S'", "S' n D m R S", 'm', 'S', '6', 'Not a Kalyan in spite of its name. It has no Ga, and Pa is at most a passing touch.', { alt: 'Some place it in Kafi. It has no Ga, and Ga is the only swara that separates the two thaats.' }],
      ['gaudmalhar', 'Gaud Malhar', 'गौड़ मल्हार', "S R G m R P m P D N S'", "S' D n P m P m R G R S", 'm', 'S', 'Late evening, or any time in the rains', 'A monsoon raaga that leans on shuddha Ga and ma. Both Nis are used.', { alt: 'Some place it in Bilawal.' }]]],
    ['asavari', 'Asavari', 'आसावरी', 'S R g m P d n', 'Asavari', 'the natural minor scale (Aeolian mode)', 'Natabhairavi', 'Three swaras are komal: ga, dha and ni. Re stays shuddha.', [
      ['asavari', 'Asavari', 'आसावरी', "S R m P d S'", "S' n d P m g R S", 'd', 'g', '2', 'Ga and ni are skipped while climbing. Some gharanas sing it with komal re; that form is listed under Bhairavi.', { v2: 'P S' }],
      ['jaunpuri', 'Jaunpuri', 'जौनपुरी', "S R m P d n S'", "S' n d P m g R S", 'd', 'g', '2', 'Very close to Asavari, but komal ni also climbs.'],
      ['darbari', 'Darbari Kanada', 'दरबारी कान्हड़ा', "S R g m P d n S'", "S' d n P m P g m R S", 'R', 'P', '67', 'Slow and majestic, mostly in the low octave. Komal ga and dha sway heavily (andolan). Linked by tradition to Tansen.'],
      ['adana', 'Adana', 'अड़ाना', "S R m P d n S'", "S' d n P m P g m R S", 'S', 'P', '67', 'Darbari’s quick, bright relative. It lives in the upper octave, around taar Sa.'],
      ['desi', 'Desi', 'देसी', "S R m P n S'", "S' P D P d m P R g S R ,n S", 'P', 'S', '12', 'Winding on the way down: Pa Re ga, Sa Re ni Sa. Some sing shuddha Dha, some komal, some both.', { alt: 'Placed in Kafi when Dha is sung shuddha.', v2: 'P R' }]]],
    ['kafi', 'Kafi', 'काफ़ी', 'S R g m P D n', 'Kafi', 'the Dorian mode', 'Kharaharapriya', 'Two swaras are komal: ga and ni. A large family that holds the Sarangs, the Malhars and several Kanadas.', [
      'kafi', 'bhimpalasi', 'bageshri',
      ['patdeep', 'Patdeep', 'पटदीप', ",N S g m P N S'", "S' N D P m g R S", 'P', 'S', '34', 'Bhimpalasi’s shape with shuddha Ni in place of komal ni.'],
      ['pilu', 'Pilu', 'पीलू', ",N S G m P N S'", "S' n D P m g R S ,N S", 'g', 'N', '34', 'Light and free. It uses both forms of Ga, Dha and Ni, and suits thumri and folk songs.', { v2: 'P S' }],
      ['brindavani', 'Brindavani Sarang', 'वृंदावनी सारंग', ",N S R m P N S'", "S' n P m R S", 'R', 'P', '23', 'No Ga and no Dha. Shuddha Ni climbs, komal ni comes down. The sound of midday.'],
      ['megh', 'Megh', 'मेघ', "S R m P n S'", "S' n P m R S", 'S', 'P', 'Any time in the rains', 'The rain raaga. No Ga and no Dha, and Re is reached by sliding from ma.', { v2: 'm S' }],
      ['miyanmalhar', 'Miyan ki Malhar', 'मियाँ की मल्हार', "S m R P m P n D N S'", "S' n P m P g m R S", 'P', 'S', 'Late evening, or any time in the rains', 'Named after Miyan Tansen. Both Nis turn around Dha (ni Dha Ni Sa), and komal ga sways.', { v2: 'R P' }],
      ['bahar', 'Bahar', 'बहार', "S m P g m n D N S'", "S' n P m P g m R S", 'm', 'S', 'Late night, or any time in spring', 'The raaga of spring. Sa leaps to ma, and both Nis are used.'],
      ['jog', 'Jog', 'जोग', "S G m P n S'", "S' n P m G m g S", 'm', 'S', '67', 'Shuddha Ga climbs and komal ga slips into Sa on the way home. No Re and no Dha.'],
      ['dhani', 'Dhani', 'धानी', "S g m P n S'", "S' n P m g S", 'g', 'n', 'Any time, often 12–3 pm', 'Bhimpalasi without Re and Dha: five swaras, light and quick.'],
      ['abhogi', 'Abhogi', 'आभोगी', "S R g m D S'", "S' D m g R S", 'm', 'S', '6', 'Came from Carnatic music. No Pa and no ni.'],
      ['shivranjani', 'Shivranjani', 'शिवरंजनी', "S R g P D S'", "S' D P g R S", 'P', 'S', '67', 'Bhupali with komal ga. That one change turns calm into longing.'],
      ['nayaki', 'Nayaki Kanada', 'नायकी कान्हड़ा', "S R m P n S'", "S' n P m P g m R S", 'm', 'S', '6', 'A Kanada without any Dha. The turn ga ma Re Sa marks the family.'],
      ['hanskinkini', 'Hanskinkini', 'हंसकिंकिणी', ",N S G m P N S'", "S' n D P m P g R S", 'P', 'S', '3', 'Shuddha Ga and Ni climb; komal ga and ni come down.']]],
    ['bhairavi', 'Bhairavi', 'भैरवी', 'S r g m P d n', 'Bhairavi', 'the Phrygian mode', 'Hanumatodi', 'All four swaras that can be komal are komal: re, ga, dha and ni.', [
      'bhairavi', 'malkauns',
      ['bilaskhani', 'Bilaskhani Todi', 'बिलासखानी तोड़ी', "S r g P d S'", "S' r' n d m g r S", 'd', 'g', '2', 'Moves like Todi but uses Bhairavi’s swaras, so ma is shuddha. Named after Bilas Khan, Tansen’s son.'],
      ['bhupaltodi', 'Bhupal Todi', 'भूपाल तोड़ी', "S r g P d S'", "S' d P g r S", 'd', 'g', '12', 'Bhupali’s five steps with re, ga and dha made komal.'],
      ['komalrishabh', 'Komal Rishabh Asavari', 'कोमल ऋषभ आसावरी', "S r m P d S'", "S' r' n d P m P g r S", 'd', 'g', '2', 'The Asavari with komal re. Ga and ni are skipped while climbing.', { v2: 'd r' }]]],
    ['bhairav', 'Bhairav', 'भैरव', 'S r G m P d N', 'Bhairav', 'the double harmonic major scale', 'Mayamalavagowla', 'Re and dha are komal, Ga and Ni are shuddha. That leaves a wide gap on both sides: re to Ga, and dha to Ni.', [
      'bhairav',
      ['ahirbhairav', 'Ahir Bhairav', 'अहीर भैरव', "S r G m P D n S'", "S' n D P m G r S", 'm', 'S', '1', 'Bhairav in the lower half, Kafi in the upper half.'],
      ['natbhairav', 'Nat Bhairav', 'नट भैरव', "S R G m P d N S'", "S' N d P m G R S", 'm', 'S', '1', 'Re is shuddha here; only dha is komal.', { v2: 'P S' }],
      ['ramkali', 'Ramkali', 'रामकली', "S r G m P d N S'", "S' N d P M P d n d P G m r S", 'P', 'S', '1', 'Bhairav with a small turn near Pa that touches tivra Ma and komal ni.'],
      ['jogiya', 'Jogiya', 'जोगिया', "S r m P d S'", "S' N d P m r S", 'm', 'S', '1', 'Plaintive and simple. Ga is left out, or only hinted between ma and re.'],
      ['gunkali', 'Gunkali', 'गुणकली', "S r m P d S'", "S' d P m r S", 'd', 'r', '1', 'Only five swaras, with no Ga and no Ni. A Bilawal raaga called Gunakali has nearly the same name.'],
      ['bairagi', 'Bairagi', 'बैरागी', "S r m P n S'", "S' n P m r S", 'm', 'S', '1', 'No Ga and no Dha, and its ni is komal. Still and meditative.', { v2: 'n m' }],
      ['vibhas', 'Vibhas', 'विभास', "S r G P d S'", "S' d P G r S", 'd', 'r', '1', 'Bhupali’s five steps with komal re and dha. Other raagas called Vibhas are placed in Marwa and Poorvi.'],
      ['basantmukhari', 'Basant Mukhari', 'बसंत मुखारी', "S r G m P d n S'", "S' n d P m G r S", 'P', 'S', '2', 'Bhairav in the lower half, Bhairavi in the upper half.'],
      ['kalingada', 'Kalingada', 'कालिंगड़ा', "S r G m P d N S'", "S' N d P m G r S", 'P', 'S', '8', 'Bhairav’s swaras sung lightly, without the slow sway on re and dha.']]],
    ['marwa', 'Marwa', 'मारवा', 'S r G M P D N', 'Marwa', '', 'Gamanashrama', 'Kalyan with komal re. Its raagas gather around sunset and the end of the night, and many leave out Pa.', [
      ['marwa', 'Marwa', 'मारवा', "S r G M D N S'", "S' N D M G r S", 'r', 'D', '4', 'No Pa, and Sa is held back. Re and Dha carry the weight, which makes it restless.'],
      ['puriya', 'Puriya', 'पूरिया', ",N r G M D N S'", "S' N D M G r S", 'G', 'N', '56', 'The same swaras as Marwa, but Ga and Ni rule and it stays low.'],
      ['sohni', 'Sohni', 'सोहनी', "S G M D N S'", "S' N D M G r S", 'D', 'G', '8', 'The same swaras once more, but high and quick around taar Sa. Re is skipped while climbing.'],
      ['puriyakalyan', 'Puriya Kalyan', 'पूरिया कल्याण', ",N r G M P D N S'", "S' N D P M G r S", 'G', 'N', '4', 'Puriya with Pa added, so all seven swaras of the thaat are heard.', { v2: 'S P' }],
      ['bhatiyar', 'Bhatiyar', 'भटियार', "S r S m D P G M D S'", "S' r' N D P m P G r S", 'm', 'S', '8', 'Sa leaps to shuddha ma, and tivra Ma appears only in the climb to taar Sa.'],
      ['jait', 'Jait', 'जैत', "S r G P D P S'", "S' P D P G r S", 'P', 'S', '45', 'Also written Jayat. Ma and Ni are left out, and everything turns around Pa.']]],
    ['poorvi', 'Poorvi', 'पूर्वी', 'S r G M P d N', 'Poorvi', '', 'Kamavardhini', 'Marwa with komal dha, or Bhairav with tivra Ma. The sound of dusk.', [
      ['poorvi', 'Poorvi', 'पूर्वी', ",N r G M P d N S'", "S' N d P M G m G r S", 'G', 'N', '4', 'Shuddha ma is touched between two Gas (Ga ma Ga). That is how to tell it from Puriya Dhanashree.'],
      ['puriyadhanashree', 'Puriya Dhanashree', 'पूरिया धनाश्री', ",N r G M P d N S'", "S' N d P M G M r G r S", 'P', 'S', '4', 'Only tivra Ma is used, and phrases come to rest on Pa.'],
      ['shree', 'Shree', 'श्री', "S r M P N S'", "S' r' N d P M G r S", 'r', 'P', '4', 'The slide between komal re and Pa is its heart. Ga and dha are skipped while climbing. Counted among the hardest raagas.'],
      ['basant', 'Basant', 'बसंत', "S G M d N S'", "S' N d P M G M G r S", 'S', 'P', 'Late night, or any time in spring', 'A spring raaga that shines around taar Sa. Re and Pa are skipped while climbing.'],
      ['paraj', 'Paraj', 'परज', ",N S G M d N S'", "S' N d P M P d P G m G r S", 'S', 'P', '7', 'Close to Basant but livelier. Shuddha ma is heard only between two Gas: Ga ma Ga.'],
      ['gauri', 'Gauri', 'गौरी', "S r M P d N S'", "S' N d P d m P M d M G r G r S", 'P', 'S', '45', 'Turns around komal re again and again, with a glimpse of shuddha ma after dha.', { alt: 'There is another Gauri in Bhairav thaat, with no tivra Ma.' }],
      ['lalit', 'Lalit', 'ललित', ",N r G m M d N S'", "S' N d M m G M G r S", 'm', 'S', '8', 'Both Mas are sung side by side and Pa is missing. Hardly any other raaga does this.', { alt: 'Some place it in Marwa and sing its Dha higher.' }]]],
    ['todi', 'Todi', 'तोड़ी', 'S r g M P d N', 'Miyan ki Todi', '', 'Shubhapantuvarali', 'Three komal swaras (re, ga, dha) with tivra Ma and shuddha Ni: the furthest from Bilawal.', [
      ['todi', 'Miyan ki Todi', 'मियाँ की तोड़ी', "S r g M P d N S'", "S' N d P M g r S", 'd', 'g', '2', 'Usually just called Todi. Komal ga is sung very low, and Pa is used sparingly.'],
      ['gujari', 'Gujari Todi', 'गुजरी तोड़ी', "S r g M d N S'", "S' N d M g r S", 'd', 'r', '2', 'Todi without Pa.'],
      ['multani', 'Multani', 'मुलतानी', ",N S g M P N S'", "S' N d P M g r S", 'P', 'S', '34', 'Todi’s swaras in the afternoon. Re and dha are skipped while climbing, and Pa is strong.'],
      ['madhuvanti', 'Madhuvanti', 'मधुवंती', ",N S g M P N S'", "S' N D P M g R S", 'P', 'S', '34', 'Multani’s shape, but Re and Dha are shuddha. Todi is only its nearest thaat.']]]
  ];
  const OUT = [
    ['chandrakauns', 'Chandrakauns', 'चंद्रकौंस', "S g m d N S'", "S' N d m g S", 'm', 'S', '67', 'Malkauns with shuddha Ni. Komal ga and dha with shuddha Ni match none of the ten.'],
    ['charukeshi', 'Charukeshi', 'चारुकेशी', "S R G m P d n S'", "S' n d P m G R S", 'm', 'S', '2', 'Shuddha below Pa, komal dha and ni above it. Taken from Carnatic music.', { v2: 'P S' }],
    ['kirwani', 'Kirwani', 'किरवानी', "S R g m P d N S'", "S' N d P m g R S", 'P', 'S', '6', 'The Western harmonic minor scale. Taken from Carnatic music.'],
    ['madhukauns', 'Madhukauns', 'मधुकौंस', "S g M P n S'", "S' n P M g S", 'P', 'S', '6', 'Komal ga and ni with tivra Ma.', { alt: 'Some still file it under Kafi.' }]
  ];
  const LET = n => 'SRRGGMMPDDNN'[n];
  const mk = (x, th) => {
    if (typeof x === 'string') { const r = D.RAAGAS.find(q => q.id === x), note = /\((.*)\)/.exec(r.thaat); return { id: x, name: r.name, dev: r.dev, aroh: r.aroh, avroh: r.avroh, vadi: r.vadi, samvadi: r.samvadi, time: r.time, tip: r.tip, full: true, alt: note ? note[1][0].toUpperCase() + note[1].slice(1) + '.' : '', v2: '', th, left: r.varjit, set: r.set }; }
    const [id, name, dev, aroh, avroh, vadi, samvadi, t, tip, o = {}] = x, up = D.N(aroh), dn = D.N(avroh), all = new Set([...up, ...dn].map(n => LET(D.pc(n)))), nm = { S: 'Sa', R: 'Re', G: 'Ga', M: 'Ma', P: 'Pa', D: 'Dha', N: 'Ni' }, seven = Object.keys(nm), never = seven.filter(k => !all.has(k)), u = new Set(up.map(n => LET(D.pc(n)))), d = new Set(dn.map(n => LET(D.pc(n)))), rise = seven.filter(k => all.has(k) && !u.has(k)), fall = seven.filter(k => all.has(k) && !d.has(k)), say = a => a.map(k => nm[k]).join(' and ');
    return { id, name, dev, aroh, avroh, vadi, samvadi, time: hours(t), tip, alt: o.alt || '', v2: o.v2 || '', th, left: [never.length ? say(never) : '', rise.length ? say(rise) + ' while ascending' : '', fall.length ? say(fall) + ' while descending' : ''].filter(Boolean).join('; ') || 'None', set: [...new Set([...up, ...dn].map(D.pc))].sort((a, b) => a - b) };
  };
  const out = T.map(([id, name, dev, scale, janak, west, carnatic, about, rs]) => { const set = D.N(scale); return { id, name, dev, scale, janak, west, carnatic, about, set, changed: set.filter(n => [1, 3, 6, 8, 10].includes(n)), raagas: rs.map(x => mk(x, id)) }; });
  out.outside = OUT.map(x => mk(x, 'outside')); out.all = [...out.flatMap(t => t.raagas), ...out.outside]; return out;
})();
const thaatOf = id => THAATS.find(t => t.id === id);
if (typeof module !== 'undefined') module.exports = { THAATS, thaatOf };
