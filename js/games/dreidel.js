// Spin the Dreidel: spin, read a word, light a candle.
//
// The dreidel is the fun, and the reading is the work. A tap sets it spinning; it comes to rest
// on one of its four letters, and that letter says how many candles are on offer - nun one,
// shin one, hey two, gimel the lot, three. Then a word turns up, and the candles are only lit
// if it is read right. Eight candles, one for each night, and the menorah is lit.
//
// The spin is luck, which children love and which costs nothing: however it lands, the reading
// is the same job. It only changes how fast the menorah fills, so a child who reads well is
// never held back by a bad spin for long.
//
// No coins anywhere, although gelt belongs to the game: the picture for "coin" is one of the
// words this game asks for, and a coin that is sometimes a score and sometimes an answer is a
// coin doing two jobs. The menorah counts instead, which is the better picture anyway.
App.register({
  id: 'dreidel',
  name: 'Spin the Dreidel',
  emoji: '🕎',
  color: '#2f6fb8',
  levels: ['Tap the picture', 'Read it yourself', 'Which sound is missing?', 'Build the word', 'No help at all'],

  create(stage, api) {
    const GOAL = 8;                                  // eight candles, one for each night
    const L = api.level;
    const SAYS_IT = L === 1;                         // is the word read out before they choose?
    const CHOICES = L >= 5 ? 4 : L >= 2 ? 3 : 2;

    const SIDES = [
      { he: 'נ', name: 'Nun', gives: 1, line: 'Nun. One candle.' },
      { he: 'ג', name: 'Gimel', gives: 3, line: 'Gimel! Take the lot. Three candles!' },
      { he: 'ה', name: 'Hey', gives: 2, line: 'Hey. Two candles.' },
      { he: 'ש', name: 'Shin', gives: 1, line: 'Shin. One candle.' },
    ];

    const words = DATA.hanukkah;
    const everyBit = [...new Set(words.flatMap(w => w.c))];

    let queue = [];
    let word = null;
    let side = null;
    let lit = 0;
    let spinning = false;
    let waiting = false;      // a word is on the screen, waiting to be read
    let gap = -1;             // which sound is missing, on level 3
    let built = [];           // what has been put down so far, on level 4

    // ---- the menorah: eight candles and the shamash in the middle ----
    const candles = Array.from({ length: GOAL }, (_, i) => UI.el('span', { class: 'dr-candle' },
      UI.el('span', { class: 'dr-flame' }), UI.el('span', { class: 'dr-wax', style: `--n:${i}` })));
    const menorah = UI.el('div', { class: 'dr-menorah', 'aria-label': 'the menorah' },
      UI.el('div', { class: 'dr-row' },
        ...candles.slice(0, 4),
        UI.el('span', { class: 'dr-candle dr-shamash lit' }, UI.el('span', { class: 'dr-flame' }), UI.el('span', { class: 'dr-wax' })),
        ...candles.slice(4)),
      UI.el('span', { class: 'dr-base' }));

    // ---- the dreidel itself: there is no dreidel in any set of pictures, so it is drawn ----
    const face = UI.el('span', { class: 'dr-face', lang: 'he' });
    const top = UI.el('button', { class: 'dr-top', 'aria-label': 'Spin the dreidel' },
      UI.el('span', { class: 'dr-handle' }),
      UI.el('span', { class: 'dr-body' }, face),
      UI.el('span', { class: 'dr-point' }));
    const call = UI.el('p', { class: 'dr-call' });
    const job = UI.el('div', { class: 'dr-job' });
    stage.append(menorah, top, call, job);

    top.addEventListener('click', () => spin());

    function light(n) {
      for (let i = 0; i < n && lit < GOAL; i++) {
        candles[lit].classList.add('lit');
        lit++;
      }
      api.progress(lit, GOAL);
      UI.replayClass(menorah, 'bounce');
    }

    // ---- the spin ----
    function spin() {
      if (spinning || waiting) { if (waiting) askAgain(); return; }
      spinning = true;
      job.replaceChildren();
      call.textContent = '';
      Sound.sfx('flip');
      UI.replayClass(top, 'dr-spinning');

      // the letters flicker past while it turns, and it stops on the one it landed on
      let n = 0;
      const flicker = setInterval(() => { face.textContent = SIDES[n++ % 4].he; }, 90);
      api.later(() => {
        clearInterval(flicker);
        if (!api.alive) return;
        side = UI.pick(SIDES);
        face.textContent = side.he;
        spinning = false;
        call.textContent = `${side.name} — ${side.gives === 1 ? 'one candle' : `${side.gives} candles`}`;
        const spoken = Sound.say(side.line, 300, 'Read this to light it.');
        api.after(spoken, () => { if (api.alive) ask(); }, 900);
      }, 1500);
    }

    // ---- the word, and the job that goes with it ----
    function ask() {
      waiting = true;
      if (!queue.length) queue = UI.shuffle(words).filter(w => L !== 3 || w.c.length >= 3);
      word = queue.pop();
      built = [];
      gap = -1;
      if (L === 3) {
        const spots = word.c.map((_, i) => i).filter(i => i > 0 || word.c.length > 2);
        gap = UI.pick(spots);
      }
      job.replaceChildren(L === 4 ? buildJob() : L === 3 ? gapJob() : readJob());
      UI.replayClass(job, 'pop-in');
      askAgain();
    }

    const sounded = w => [...w.c.flatMap(b => [{ sound: b }, 110]), 150, `${w.w}!`];

    function askAgain() {
      if (!word) return;
      if (L === 4) { Sound.say('Build the word.', 250, `${word.w}.`); return; }
      if (L === 3) { Sound.say(`${word.w}.`, 300, 'Which sound is missing?'); return; }
      if (SAYS_IT) { Sound.say(`${word.w}.`, 300, 'Tap the picture.'); return; }
      Sound.say('Read it, then tap the picture.');
    }

    // the word written out, and pictures to choose from
    function readJob() {
      const line = UI.el('button', { class: 'dr-word', 'aria-label': `sound out ${word.w}` },
        ...word.c.map(b => UI.el('span', { class: `letter${b.length > 1 ? ' pair' : ''}`, text: UI.showLetter(b) })));
      line.addEventListener('click', () => Sound.say(...sounded(word)));

      const wrong = UI.shuffle(words.filter(w => w.w !== word.w && w.e !== word.e)).slice(0, CHOICES - 1);
      const pics = UI.el('div', { class: 'dr-picks' }, ...UI.shuffle([word, ...wrong]).map((w, i) => {
        const btn = UI.el('button', {
          class: 'dr-pick pop-in', style: `animation-delay:${0.06 + i * 0.07}s`, 'aria-label': w.w,
        }, UI.el('span', { class: 'emoji', text: w.e }));
        btn.addEventListener('click', () => {
          if (!waiting || btn.disabled) return;
          if (w.w !== word.w) { slip(btn, `That one is ${w.w}.`); return; }
          btn.classList.add('right');
          won();
        });
        return btn;
      }));
      return UI.el('div', { class: 'dr-task' }, line, pics);
    }

    // the word with a sound taken out, the picture beside it
    function gapJob() {
      const hole = UI.el('span', { class: 'dr-gap' });
      const line = UI.el('div', { class: 'dr-word' }, ...word.c.map((b, i) => (i === gap
        ? hole : UI.el('span', { class: `letter${b.length > 1 ? ' pair' : ''}`, text: UI.showLetter(b) }))));
      const answer = word.c[gap];
      const wrong = UI.shuffle(everyBit.filter(b => b !== answer)).slice(0, 2);
      const picks = UI.el('div', { class: 'dr-picks' }, ...UI.shuffle([answer, ...wrong]).map(bit => {
        const btn = UI.el('button', { class: 'dr-bit', 'aria-label': bit },
          UI.el('span', { class: 'letter', text: UI.showLetter(bit) }));
        btn.addEventListener('click', () => {
          if (!waiting || btn.disabled) return;
          if (bit !== answer) { slip(btn, 'That says', { sound: bit }); return; }
          hole.replaceChildren(UI.el('span', { class: 'letter', text: UI.showLetter(bit) }));
          hole.classList.add('filled');
          won();
        });
        return btn;
      }));
      return UI.el('div', { class: 'dr-task' },
        UI.el('div', { class: 'dr-head' }, UI.el('span', { class: 'emoji', text: word.e }), line), picks);
    }

    // the picture, and the sounds of the word jumbled up to put back in order
    function buildJob() {
      const slots = word.c.map(() => UI.el('span', { class: 'dr-slot' }));
      const line = UI.el('div', { class: 'dr-word' }, ...slots);
      const tiles = UI.shuffle(word.c.map((b, i) => ({ b, i }))).map(({ b }) => {
        const tile = UI.el('button', { class: `dr-bit${b.length > 1 ? ' pair' : ''}`, 'aria-label': b },
          UI.el('span', { class: 'letter', text: UI.showLetter(b) }));
        tile.addEventListener('click', () => {
          if (!waiting || tile.disabled) return;
          const at = built.length;
          if (b !== word.c[at]) { slip(tile, 'Not that one yet.', 250, `${word.w}.`); return; }
          tile.disabled = true;
          tile.classList.add('used');
          built.push(b);
          slots[at].replaceChildren(UI.el('span', { class: 'letter', text: UI.showLetter(b) }));
          slots[at].classList.add('filled');
          Sound.sfx('tap');
          if (built.length < word.c.length) { Sound.say({ sound: b }); return; }
          won();
        });
        return tile;
      });
      return UI.el('div', { class: 'dr-task' },
        UI.el('div', { class: 'dr-head' }, UI.el('span', { class: 'emoji', text: word.e }), line),
        UI.el('div', { class: 'dr-picks' }, ...tiles));
    }

    function slip(btn, ...said) {
      btn.disabled = true;
      btn.classList.add('wrong');
      Sound.sfx('wrong');
      UI.replayClass(btn, 'shake');
      Sound.say(...said, 300, 'Listen:', 200, ...sounded(word));
    }

    function won() {
      waiting = false;
      Sound.sfx('correct');
      light(side ? side.gives : 1);
      const left = GOAL - lit;
      const spoken = Sound.say(...sounded(word), 250, UI.pick(UI.PRAISE), 250,
        lit >= GOAL ? 'The menorah is lit!' : left === 1 ? 'One candle to go!' : `${left} candles to go. Spin again!`);
      api.after(spoken, () => {
        if (!api.alive) return;
        if (lit >= GOAL) { api.win(); return; }
        job.replaceChildren();
        call.textContent = 'Tap the dreidel!';
        UI.replayClass(top, 'bounce');
      }, 1200);
    }

    api.progress(0, GOAL);
    face.textContent = SIDES[0].he;
    call.textContent = 'Tap the dreidel!';
    api.later(() => Sound.say('Spin the dreidel!', 250, 'Read the word it gives you, and light a candle.'), 500);

    return { replay: () => (waiting ? askAgain() : Sound.say('Tap the dreidel to spin it!')) };
  },
});
