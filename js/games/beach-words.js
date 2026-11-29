// Beach Words: a day at the beach with one letter missing from each word.
//
// The whole word is on the screen with a hole in it, the picture beside it, and the letters to
// choose from underneath. That makes it a different job from Space Words and the zoo, where the
// word has to be built out of nothing: here the shape of the word is a clue, and the question is
// only "which sound goes in the hole". It is the easier half of spelling, and the half they can
// do while still getting the long words right.
//
// The levels move the hole: the front of the word first, where the sound is easiest to hear, then
// the end, then the middle - which is the hardest, because the middle of a word is the part that
// gets swallowed when a child says it fast - then anywhere, and last with no picture at all.
App.register({
  id: 'beach',
  name: 'Beach Words',
  emoji: '🏖️',
  color: '#f4a261',
  levels: ['The first letter', 'The last letter', 'In the middle', 'Anywhere in the word', 'Listen: no picture'],

  create(stage, api) {
    const GOAL = 6;
    const L = api.level;
    const CHOICES = L >= 4 ? 4 : 3;
    const hidePicture = L === 5;

    const all = DATA.beach;
    // every sound that turns up in these words, to draw the wrong answers from
    const everyBit = [...new Set(all.flatMap(w => w.c))];

    // which hole this level makes. Early on it is always a single letter: a hole where sh or ll
    // belongs is a different question, and it can wait until the last two levels.
    function holeIn(w) {
      const simple = w.c.map((bit, i) => i).filter(i => w.c[i].length === 1);
      const spots = L >= 4 ? w.c.map((_, i) => i) : simple;
      if (!spots.length) return -1;
      if (L === 1) return spots.includes(0) ? 0 : -1;
      if (L === 2) return spots.includes(w.c.length - 1) ? w.c.length - 1 : -1;
      if (L === 3) {
        const middles = spots.filter(i => i > 0 && i < w.c.length - 1);
        return middles.length ? UI.pick(middles) : -1;
      }
      return UI.pick(spots);
    }

    let queue = [];
    let word = null;
    let at = -1;
    let found = 0;
    let locked = false;

    // a row of shells, one per word: no bucket icon here, because one of the words IS bucket
    const bucket = UI.el('div', { class: 'bch-shells' }, UI.el('span', { class: 'bch-count' }));
    const picture = UI.el('button', { class: 'bch-pic', 'aria-label': 'Say it again', onclick: () => ask() });
    const line = UI.el('div', { class: 'bch-word' });
    const picks = UI.el('div', { class: 'bch-picks' });
    stage.append(bucket, picture, line, picks);

    function next() {
      locked = false;
      if (!queue.length) queue = UI.shuffle(all).filter(w => holeIn(w) >= 0);
      word = queue.pop();
      at = holeIn(word);
      if (at < 0) { next(); return; }

      picture.replaceChildren(UI.el('span', { class: 'emoji', text: hidePicture ? '👂' : word.e }));
      UI.replayClass(picture, 'pop-in');

      line.replaceChildren(...word.c.map((bit, i) => (i === at
        ? UI.el('span', { class: 'bch-gap', 'aria-label': 'the missing letter' })
        : UI.el('span', { class: 'letter bch-bit', text: UI.showLetter(bit) }))));

      const answer = word.c[at];
      const wrong = UI.shuffle(everyBit.filter(b => b !== answer && b.length === answer.length))
        .slice(0, CHOICES - 1);
      picks.replaceChildren(...UI.shuffle([answer, ...wrong]).map((bit, i) => {
        const btn = UI.el('button', {
          class: `bch-pick pop-in${bit.length > 1 ? ' pair' : ''}`,
          style: `animation-delay:${0.08 + i * 0.07}s`, 'aria-label': bit,
        }, UI.el('span', { class: 'letter', text: UI.showLetter(bit) }));
        btn.addEventListener('click', () => choose(btn, bit));
        return btn;
      }));
      api.later(ask, found === 0 ? 500 : 250);
    }

    function ask() {
      if (!word) return null;
      return Sound.say(`${word.w}.`, 300, 'Which letter is missing?', 250, `${word.w}`);
    }

    function choose(btn, bit) {
      if (locked || btn.disabled) return;
      const answer = word.c[at];

      if (bit !== answer) {
        btn.disabled = true;
        btn.classList.add('wrong');
        Sound.sfx('wrong');
        UI.replayClass(btn, 'shake');
        Sound.say('That one says', { sound: bit }, 300, 'Listen again:', 200,
          ...word.c.flatMap(b => [{ sound: b }, 110]), 150, `${word.w}.`);
        return;
      }

      locked = true;
      Sound.sfx('correct');
      const gap = line.querySelector('.bch-gap');
      if (gap) {
        gap.replaceChildren(UI.el('span', { class: 'letter', text: UI.showLetter(bit) }));
        gap.classList.add('filled');
      }
      if (hidePicture) picture.replaceChildren(UI.el('span', { class: 'emoji pop-in', text: word.e }));
      found++;
      api.progress(found, GOAL);
      bucket.querySelector('.bch-count').textContent = '🐚'.repeat(Math.min(found, GOAL));
      UI.replayClass(bucket, 'bounce');

      const spoken = Sound.say(...word.c.flatMap(b => [{ sound: b }, 110]), 200, `${word.w}!`,
        250, UI.pick(UI.PRAISE));
      api.after(spoken, () => (found >= GOAL ? api.win() : next()), 1200);
    }

    api.progress(0, GOAL);
    next();

    return { replay: ask };
  },
});
