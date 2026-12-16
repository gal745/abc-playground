// All the letters, sounds, words and pictures used by the games.
// Word lists are written as "word emoji, word emoji" to keep them easy to edit.
const DATA = (() => {
  const parse = list => list.split(',').map(s => s.trim()).filter(Boolean).map(s => {
    const i = s.indexOf(' ');
    return { w: s.slice(0, i), e: s.slice(i + 1).trim() };
  });

  const letters = 'abcdefghijklmnopqrstuvwxyz'.split('');

  // Spelled so that text-to-speech voices say the letter NAME clearly.
  const names = {
    a: 'ay', b: 'bee', c: 'see', d: 'dee', e: 'ee', f: 'eff', g: 'gee', h: 'aitch', i: 'eye',
    j: 'jay', k: 'kay', l: 'ell', m: 'em', n: 'en', o: 'oh', p: 'pee', q: 'cue', r: 'are',
    s: 'ess', t: 'tee', u: 'you', v: 'vee', w: 'double you', x: 'ex', y: 'why', z: 'zee',
  };

  // Approximate letter SOUNDS for text-to-speech. Recordings in audio/sounds/ replace these,
  // and a grown-up can change any of them on the Sound check page.
  //
  // These are spellings a voice has to read, so they must be words it cannot misread. The
  // old "-uh" endings were invented words: British voices turned "puh" into "poo" and "buh"
  // into "boo". An "-ah" ending is read the same way by every voice (bah, nah, rah, wah are
  // real words), so the consonant at the front comes out clearly. The sounds that can be
  // held on their own - mmm - are written as they are hummed.
  //
  // A spelling that is not a word AND has no vowel in it is the danger: the voice gives up and
  // reads the letters out instead. "ih" came out as "I. H." and "sss" as "ESS ESS", so i is
  // spelled "ihh" and s is spelled "sah" like the other consonants. "mmm" is safe because it
  // is a real word. If any sound comes out wrong on a particular device, the Sound check page
  // (sounds.html) changes it by ear.
  const sounds = {
    a: 'ah', b: 'bah', c: 'kah', d: 'dah', e: 'eh', f: 'fah', g: 'gah', h: 'hah', i: 'ihh',
    j: 'jah', k: 'kah', l: 'lah', m: 'mmm', n: 'nah', o: 'aw', p: 'pah', q: 'kwah', r: 'rah',
    s: 'sah', t: 'tah', u: 'uh', v: 'vah', w: 'wah', x: 'ksah', y: 'yah', z: 'zah',
  };

  // Pictures that START with each letter sound. The first word is the letter's "keyword".
  const words = {
    a: parse('apple 🍎, ant 🐜, ambulance 🚑'),
    b: parse('balloon 🎈, banana 🍌, bear 🐻, bus 🚌, bee 🐝'),
    c: parse('cat 🐱, car 🚗, cake 🎂, cow 🐮, carrot 🥕'),
    d: parse('dog 🐶, duck 🦆, drum 🥁, door 🚪, dinosaur 🦕'),
    e: parse('egg 🥚, elephant 🐘'),
    f: parse('fish 🐟, frog 🐸, fox 🦊, fire 🔥, flower 🌸'),
    g: parse('goat 🐐, gift 🎁, grapes 🍇, guitar 🎸, gorilla 🦍'),
    h: parse('hat 🎩, horse 🐴, house 🏠, heart ❤️, hippo 🦛'),
    i: parse('insect 🪲'),
    j: parse('jeans 👖, juice 🧃'),
    k: parse('kite 🪁, key 🔑, king 🤴, kangaroo 🦘, koala 🐨'),
    l: parse('lion 🦁, leaf 🍃, lemon 🍋, lollipop 🍭, ladybug 🐞'),
    m: parse('moon 🌙, monkey 🐵, mouse 🐭, milk 🥛, mushroom 🍄'),
    n: parse('nose 👃, nut 🥜, net 🥅'),
    o: parse('octopus 🐙, ox 🐂, otter 🦦'),
    p: parse('pig 🐷, pizza 🍕, penguin 🐧, pear 🍐, panda 🐼'),
    q: parse('queen 👸'),
    r: parse('rabbit 🐰, rainbow 🌈, robot 🤖, rocket 🚀, ring 💍'),
    s: parse('sun ☀️, snake 🐍, star ⭐, sock 🧦, strawberry 🍓'),
    t: parse('tiger 🐯, tree 🌳, turtle 🐢, tent ⛺, tomato 🍅'),
    u: parse('umbrella ☂️'),
    v: parse('van 🚐, volcano 🌋, violin 🎻'),
    w: parse('whale 🐳, watch ⌚, web 🕸️, watermelon 🍉, wolf 🐺'),
    x: [],
    y: parse('yo-yo 🪀, yarn 🧶'),
    z: parse('zebra 🦓'),
  };

  // Rhyming families. `vowel` stops near-rhymes (e.g. sock / fox) being used as wrong answers.
  const rhyme = (vowel, list) => ({ vowel, words: parse(list) });
  const rhymes = [
    rhyme('a', 'cat 🐱, hat 🎩, bat 🦇'),
    rhyme('o', 'dog 🐶, frog 🐸'),
    rhyme('ee', 'bee 🐝, tree 🌳, key 🔑'),
    rhyme('oo', 'moon 🌙, spoon 🥄, balloon 🎈'),
    rhyme('ar', 'car 🚗, star ⭐, guitar 🎸'),
    rhyme('ay', 'cake 🎂, snake 🐍'),
    rhyme('air', 'bear 🐻, pear 🍐, chair 🪑'),
    rhyme('o', 'sock 🧦, clock ⏰'),
    rhyme('ow', 'mouse 🐭, house 🏠'),
    rhyme('oa', 'goat 🐐, boat 🚤, coat 🧥'),
    rhyme('i', 'king 🤴, ring 💍'),
    rhyme('o', 'fox 🦊, box 📦'),
    rhyme('oa', 'nose 👃, rose 🌹'),
    rhyme('ay', 'snail 🐌, whale 🐳'),
    rhyme('e', 'pen 🖊️, ten 🔟'),
    rhyme('e', 'bell 🔔, shell 🐚'),
    rhyme('igh', 'tie 👔, pie 🥧'),
    rhyme('ay', 'train 🚂, rain 🌧️'),
    rhyme('e', 'bed 🛏️, bread 🍞'),
    rhyme('igh', 'bike 🚲, kite 🪁'),
    rhyme('u', 'drum 🥁, thumb 👍'),
    rhyme('or', 'four 4️⃣, door 🚪'),
    rhyme('oo', 'shoe 👟, two 2️⃣'),
  ];

  // Three-letter words for Build a Word and Middle Sound. Every one is a word a five- to
  // eight-year-old already knows in their own language and can see in the picture: no "bud",
  // no "tin", nothing they would have to be taught the meaning of before they can read it.
  const cvc = parse(
    'cat 🐱, dog 🐶, pig 🐷, sun ☀️, bus 🚌, hat 🎩, bed 🛏️, box 📦, fox 🦊, ten 🔟, net 🥅, ' +
    'bat 🦇, map 🗺️, van 🚐, bug 🐛, web 🕸️, pen 🖊️, nut 🥜, rat 🐀, leg 🦵, six 6️⃣, cup 🥤, red 🔴, ' +
    'pin 📌, bin 🗑️, lip 👄, log 🪵, pot 🍲, mug ☕, hen 🐔, pan 🍳, cap 🧢, jet ✈️, ' +
    'bag 👜, hug 🤗, man 👨, tap 🚰, nap 😴, kid 🧒, win 🏆, wet 💦, run 🏃, cut ✂️, hot 🥵'
  );

  // Two letters that hold hands and make ONE sound. Each word is written in the chunks it is
  // read in, so sh-o-p is three sounds, not four. Only words that chunk cleanly belong here.
  const chunked = list => list.split(',').map(s => {
    const [bits, e] = s.trim().split(/\s+/);
    return { c: bits.split('-'), w: bits.replace(/-/g, ''), e };
  });
  const pair = (p, list) => ({ p, words: chunked(list) });
  const soundPairs = [
    pair('sh', 'sh-i-p 🚢, sh-o-p 🏪, f-i-sh 🐟, d-i-sh 🍽️'),   // no shed: the picture is a tumbledown house, and the word is one more to teach
    pair('ch', 'ch-i-p 🍟, ch-i-ck 🐤, ch-o-p 🪓, ch-a-t 💬'),
    pair('th', 'b-a-th 🛁, t-ee-th 🦷, th-r-ee 3️⃣, th-i-n-k 🤔'),
    pair('oo', 'm-oo-n 🌙, b-oo-t 👢, b-oo-k 📖, f-oo-t 🦶, p-oo-l 🏊, b-r-oo-m 🧹'),
    pair('ee', 'b-ee 🐝, t-r-ee 🌳, f-ee-t 👣, g-r-ee-n 💚, sh-ee-p 🐑, d-ee-r 🦌'),
    // ck is the new one: two letters for one /k/ sound, always at the end of a word
    pair('ck', 'd-u-ck 🦆, s-o-ck 🧦, c-l-o-ck ⏰, r-o-ck 🪨, k-i-ck ⚽'),
  ];
  // A few more pairs to meet later on.
  const morePairs = [
    pair('ng', 'r-i-ng 💍, k-i-ng 🤴, s-o-ng 🎵, l-o-ng 📏'),
    pair('ai', 'r-ai-n 🌧️, t-r-ai-n 🚂, s-n-ai-l 🐌, s-ai-l ⛵'),
    pair('ar', 'c-ar 🚗, s-t-ar ⭐, sh-ar-k 🦈, f-ar-m 🚜'),
    pair('or', 'f-or-k 🍴, c-or-n 🌽, h-or-n 📯, s-t-or-m ⛈️'),
  ];

  // How the voice should say each pair, in the same spelling style as the letter sounds.
  const pairSounds = {
    sh: 'shh', ch: 'chah', th: 'thah', oo: 'ooh', ee: 'ee',
    ck: 'kah', ng: 'ung', ai: 'ay', ar: 'ar', or: 'or', gg: 'gah', ll: 'lah', oa: 'oh', oi: 'oy',   // "ng" alone has no vowel: voices read it as "en gee"
  };

  // Easy animal words, for the caterpillar.
  const animals = 'cat dog pig bat rat hen bug fox'.split(' ');

  // Two letters that make a word on their own: the first joining-up step, before c-a-t.
  // No pictures: these are little words you hear in a sentence, not things you can draw.
  const joins = 'am an at if in it on ox up us'.split(' ');

  // Short vowels with the word they are usually taught with.
  const shortVowels = parse('a 🍎, e 🥚, i 🐛, o 🐙, u ☂️').map((x, i) => ({
    ...x, word: ['apple', 'egg', 'insect', 'octopus', 'umbrella'][i],
  }));

  // Rhyming word families for reading: the ending stays the same and the first letter changes.
  const fam = (end, list) => ({ end, words: parse(list) });
  const families = [
    fam('at', 'cat 🐱, hat 🎩, bat 🦇, rat 🐀'),
    fam('an', 'van 🚐, pan 🍳, man 👨'),
    fam('ap', 'cap 🧢, map 🗺️, tap 🚰, nap 😴'),
    fam('ug', 'bug 🐛, mug ☕, hug 🤗'),
    fam('en', 'pen 🖊️, ten 🔟, hen 🐔'),
    fam('og', 'dog 🐶, log 🪵, frog 🐸'),
    fam('ox', 'box 📦, fox 🦊, ox 🐂'),
    fam('in', 'pin 📌, bin 🗑️, win 🏆'),
    fam('et', 'net 🥅, jet ✈️, wet 💦'),
    fam('ed', 'bed 🛏️, red 🔴, sled 🛷'),
    fam('un', 'sun ☀️, run 🏃'),
  ];

  // Words that are the same apart from the middle vowel: pan, pin, pen.
  const vowelSwaps = [
    parse('pan 🍳, pin 📌, pen 🖊️'),
    parse('cap 🧢, cup 🥤'),
    parse('log 🪵, leg 🦵'),
    parse('net 🥅, nut 🥜'),
    parse('bag 👜, bug 🐛'),
  ];

  // Four-letter words with blends, for the later Build a Word levels.
  const cvcc = parse(
    'frog 🐸, drum 🥁, crab 🦀, milk 🥛, tent ⛺, hand ✋, gift 🎁, flag 🚩, sled 🛷, clap 👏, lamp 💡, ' +
    'stop 🛑, drop 💧, mask 😷, swan 🦢, grin 😁'
  );

  // Days of the week, in order. Every name ends in "day", so that part is filled in already
  // and children only spell the beginning (`pre`).
  const days = [
    { w: 'Monday', pre: 'mon' },
    { w: 'Tuesday', pre: 'tues' },
    { w: 'Wednesday', pre: 'wednes' },
    { w: 'Thursday', pre: 'thurs' },
    { w: 'Friday', pre: 'fri' },
    { w: 'Saturday', pre: 'satur' },
    { w: 'Sunday', pre: 'sun' },
  ];

  // Short sentences for reading. Nothing in them is longer than four letters, the little words
  // (a, in, on, up) are the ones joined up in `joins`, and every one of them says something a
  // child can picture - a cat up a tree, a dog in a bath - rather than a rhyme that happens to
  // fit, like an ox in a box.
  // Space words, for the lesson and for Space Words. Every one can be sounded out with sounds
  // they have met - oo in moon, ar in star, ck in rock and rocket - and every picture is one a
  // child names the same way: no "dark" (which is a black circle and might as well be a moon)
  // and no "sky" (which is a picture of stars). The long ones are the point: rocket and planet
  // look frightening whole and come apart neatly into sounds.
  const space = chunked(
    'm-oo-n 🌙, s-u-n ☀️, s-t-ar ⭐, r-o-ck 🪨, f-l-a-g 🚩, ' +
    'r-o-ck-e-t 🚀, p-l-a-n-e-t 🪐, c-o-m-e-t ☄️, r-o-b-o-t 🤖'
  );

  // Animals for the zoo and food for the fridge: every one can be sounded out with sounds they
  // have met, and every picture is the one that word already has everywhere else on the site.
  // Left out on purpose: lion, tiger, zebra and monkey (no child can sound those out yet), goat
  // and snake (oa and magic e are not taught), bread, cheese and soup (ea, magic e, ou).
  const zoo = chunked(
    'c-a-t 🐱, d-o-g 🐶, p-i-g 🐷, f-o-x 🦊, r-a-t 🐀, h-e-n 🐔, b-a-t 🦇, b-u-g 🐛, b-ee 🐝, o-x 🐂, ' +
    'f-r-o-g 🐸, c-r-a-b 🦀, d-u-ck 🦆, f-i-sh 🐟, d-ee-r 🦌, ' +
    'sh-ee-p 🐑, ch-i-ck 🐤, s-n-ai-l 🐌, sh-ar-k 🦈'
  );
  const fridge = chunked(
    'e-gg 🥚, n-u-t 🥜, ch-i-p 🍟, m-i-l-k 🥛, c-or-n 🌽, ' +
    'm-e-l-o-n 🍈, l-e-m-o-n 🍋, s-a-l-a-d 🥗, d-o-n-u-t 🍩, ' +
    'p-o-p-c-or-n 🍿, m-u-sh-r-oo-m 🍄, s-a-n-d-w-i-ch 🥪, d-u-m-p-l-i-ng 🥟'
  );

  // A day at the beach, for Beach Words. The whole word is on the screen there with one letter
  // taken out, so a word does not have to be perfectly decodable to belong - but the letter that
  // is missing always makes a sound they have met. "water" is left out (that a says /or/ and the
  // er is not taught) and so is "swim", because the only honest picture for it is the swimmer
  // that already belongs to "pool".
  // Hanukkah, for the festival lesson and Spin the Dreidel. Every one can be sounded out, and
  // the two that carry the new sound - oil and coin, the oil in the lamp and the coins to play
  // for - are the two the festival is made of. Left out on purpose: menorah, dreidel, latke and
  // sufganiyah (no child reading three-letter words can sound those out), candle (the -le
  // ending is not taught), and jam, which has no picture of its own: the only honest ones are
  // the strawberry and the honey pot, and both of those already mean another word.
  const hanukkah = chunked(
    'oi-l 🫒, c-oi-n 🪙, l-a-m-p 💡, g-i-f-t 🎁, s-p-i-n 🌀, ' +
    'p-a-n 🍳, p-o-t 🍲, n-u-t 🥜, e-gg 🥚, d-o-n-u-t 🍩, ' +
    's-o-ng 🎵, w-i-n 🏆'
  );

  const beach = chunked(
    's-u-n ☀️, p-oo-l 🏊, s-a-n-d 🏖️, b-u-ck-e-t 🪣, sh-e-ll 🐚, ' +
    'c-r-a-b 🦀, f-i-sh 🐟, sh-ar-k 🦈, b-oa-t 🚤, w-e-t 💦'
  );

  const sentences = [
    'a cat on a bed', 'a cat in a box', 'a cat up a tree', 'a dog on a bed',
    'a dog in a bath', 'a fox in a box', 'a frog on a log', 'a frog in a pool',
    'a fish in a pool', 'a fish on a dish', 'a duck in a pool', 'a man in a van',
    'a man on a bus', 'a kid on a bus', 'a kid in a tent', 'a hat on a man',
    'a cap on a kid', 'a bug on a leg', 'a bug in a web', 'a bug in a mug',
    'a rat in a bin', 'a pen in a bag', 'a pen in a cup', 'a book on a bed',
    'a book in a bag', 'a chip on a dish',
    // the zoo: animals a child can sound out, doing something an animal really does
    'a hen on a log', 'a hen in a box', 'a crab in a pool', 'a crab on a rock',
    'a bug on a log', 'a duck on a rock', 'a frog on a rock', 'a bat on a log',
    'a bee on a log', 'a pig in a pool', 'a fox in a bin', 'a cat in a bag',
    'a nut in a cup', 'a bug on a nut',
    // Hanukkah
    'a gift in a box', 'a gift in a bag', 'a coin in a cup', 'a coin in a pot',
    'a nut in a pot', 'oil in a pot', 'a lamp on a box',
    'a flag on the moon', 'a rock on the moon', 'a star and a moon',
  ];

  // Every word that has a picture, looked up by the word itself.
  const pics = {};
  [...cvc, ...cvcc, ...soundPairs.flatMap(g => g.words), ...morePairs.flatMap(g => g.words),
    ...families.flatMap(f => f.words), ...rhymes.flatMap(r => r.words), ...space, ...zoo, ...fridge, ...beach,
    ...hanukkah]
    .forEach(w => { if (w.e && !pics[w.w]) pics[w.w] = w.e; });

  // Words a child already knows how to SAY, grouped the way they think about words rather than
  // by how hard they are to read. The b Words and d Words games use these: there the job is the
  // first sound of a word they already own, so banana and butterfly are welcome - the picture
  // says what the word is, and nobody has to sound it out. Every picture inside one group is
  // different, because a game only ever shows one group at a time.
  const picSets = {
    animals: parse(`bear 🐻, bee 🐝, bat 🦇, bird 🐦, bug 🐛, rabbit 🐰, butterfly 🦋,
      dog 🐶, duck 🦆, deer 🦌, dolphin 🐬, dinosaur 🦕,
      cat 🐱, pig 🐷, fox 🦊, frog 🐸, fish 🐟, sheep 🐑, snail 🐌, shark 🦈, cow 🐮, lion 🦁,
      tiger 🐯, monkey 🐵, mouse 🐭, owl 🦉, horse 🐴, crab 🦀, hen 🐔, goat 🐐, snake 🐍,
      elephant 🐘, zebra 🦓, penguin 🐧, donkey 🫎`),
    food: parse(`banana 🍌, bread 🍞, burger 🍔, butter 🧈, biscuit 🍪, bacon 🥓, broccoli 🥦,
      donut 🍩, dumpling 🥟,
      apple 🍎, avocado 🥑, egg 🥚, cake 🎂, pizza 🍕, milk 🥛, rice 🍚, grapes 🍇, pear 🍐,
      lemon 🍋, melon 🍈, carrot 🥕, corn 🌽, cheese 🧀, honey 🍯, orange 🍊,
      strawberry 🍓, mango 🥭, salad 🥗, cherry 🍒, coconut 🥥, cupcake 🧁, garlic 🧄, kiwi 🥝,
      lollipop 🍭, noodles 🍜, onion 🧅, pancake 🥞, peach 🍑, pineapple 🍍, popcorn 🍿,
      sandwich 🥪, taco 🌮, tomato 🍅, watermelon 🍉`),
    toys: parse(`ball 🏀, balloon 🎈, bike 🚲, boat 🚤, blocks 🧱,
      doll 🪆, drum 🥁, dice 🎲,
      car 🚗, kite 🪁, train 🚂, robot 🤖, plane 🛩️, teddy 🧸, puzzle 🧩, yo-yo 🪀,
      skateboard 🛹, rocket 🚀, guitar 🎸, paints 🎨, crayons 🖍️`),
    things: parse(`bed 🛏️, book 📖, bag 👜, box 📦, bath 🛁, bin 🗑️, boot 👢, broom 🧹,
      bowl 🥣, bell 🔔,
      door 🚪, dish 🍽️, dress 👗,
      sock 🧦, hat 🎩, lamp 💡, clock ⏰, key 🔑, chair 🪑, spoon 🥄, phone 📱, shoe 👟, window 🪟, pen 🖊️, map 🗺️, candle 🕯️, glasses 👓, hammer 🔨,
      ladder 🪜, mirror 🪞, torch 🔦, umbrella ☂️, watch ⌚`),
  };

  // Animal names split into their beats, for Clap the Beats: rab-bit is two claps, el-e-phant
  // is three. Hearing a long word break into beats is the step before reading one, and this is
  // a listening job - the name is said, never shown - so animals a child could not possibly
  // sound out yet are exactly the ones worth having. Every picture is the one that animal
  // already has elsewhere on the site.
  //
  // Left out on purpose: lion and owl. Say them slowly and they have two beats, say them at
  // speed and they have one, and a question with two right answers is not a fair question.
  const beats = `dog \u{1F436}, cat \u{1F431}, pig \u{1F437}, fish \u{1F41F}, bear \u{1F43B}, duck \u{1F986},
    sheep \u{1F411}, frog \u{1F438}, crab \u{1F980}, snake \u{1F40D}, horse \u{1F434}, goat \u{1F410},
    cow \u{1F42E}, mouse \u{1F42D}, bird \u{1F426}, shark \u{1F988}, deer \u{1F98C}, bee \u{1F41D}, snail \u{1F40C},
    rab-bit \u{1F430}, ti-ger \u{1F42F}, mon-key \u{1F435}, ze-bra \u{1F993}, pen-guin \u{1F427},
    dol-phin \u{1F42C}, don-key \u{1FACE}, pan-da \u{1F43C}, par-rot \u{1F99C}, cam-el \u{1F42B},
    spi-der \u{1F577}\u{FE0F}, tur-tle \u{1F422},
    el-e-phant \u{1F418}, but-ter-fly \u{1F98B}, di-no-saur \u{1F995}, oc-to-pus \u{1F419},
    kan-ga-roo \u{1F998}, croc-o-dile \u{1F40A}`
    .split(',').map(x => x.trim().split(/\s+/))
    .map(([bits, e]) => ({ w: bits.replace(/-/g, ''), e, b: bits.split('-') }));

  // Letter groups in a common phonics teaching order.
  const sets = [
    { label: 'All letters', letters },
    { label: 's a t p i n', letters: [...'satpin'] },
    { label: 'c k e h r m d', letters: [...'ckehrmd'] },
    { label: 'g o u l f b', letters: [...'goulfb'] },
    { label: 'j z w v y x q', letters: [...'jzwvyxq'] },
  ];

  // Letters that make the same first sound, so they are never offered as a wrong answer for each other.
  const soundAlikes = [['c', 'k', 'q']];

  // Letters that are easy to mix up by shape, used to make later levels trickier.
  const lookAlikes = {
    a: 'eo', b: 'dpq', c: 'eo', d: 'bpq', e: 'ca', f: 't', g: 'qy', h: 'nb', i: 'lj', j: 'ig', k: 'hx', l: 'it', m: 'nw',
    n: 'mhu', o: 'ac', p: 'qbd', q: 'pdg', r: 'n', s: 'z', t: 'fl', u: 'nv', v: 'uwy', w: 'mv', x: 'k', y: 'vg', z: 's',
  };

  return {
    letters, names, sounds, words, rhymes, cvc, cvcc, joins, shortVowels, animals,
    soundPairs, morePairs, pairSounds, sentences, pics, picSets, space, zoo, fridge, beach, hanukkah,
    beats,
    families, vowelSwaps, days, sets, soundAlikes, lookAlikes,
  };
})();
