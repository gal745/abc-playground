// Animal Hide and Seek: the animals are hiding under leaves, and so are their names.
//
// Turn over two leaves. One hides an animal, one hides a word, and they only stay up if the
// word says that animal - so the word has to be read before the second leaf is worth turning.
// That is the part that makes this a reading game rather than a memory game: remembering where
// the duck was is no use unless you can tell "duck" from "deer".
//
// Nothing is read out when a word is turned over, from level two on. The whole job is on the
// page. A pair that does not match is sounded out before the leaves go back, so a wrong guess
// still teaches the word it turned up.
App.register({
  id: 'hide',
  name: 'Animal Hide and Seek',
  emoji: '🙈',
  color: '#3f8f5b',
  levels: ['Three to find', 'Four to find', 'Five to find', 'Words with two letters in one sound', 'Six to find'],

  create(stage, api) {
    const L = api.level;
    const PAIRS = [3, 4, 5, 5, 6][L - 1];
    const SAYS_IT = L === 1;                // level one reads a word out as it is turned over
    const pairWords = w => w.c.some(b => b.length > 1);

    const all = DATA.zoo;
    const pool = L === 4 ? all.filter(pairWords) : all;
    const chosen = UI.shuffle(pool.length >= PAIRS ? pool : all).slice(0, PAIRS);

    let open = [];          // the cards face up and not yet settled
    let found = 0;
    let locked = false;

    const board = UI.el('div', { class: `hs-board hs-${PAIRS}` });
    const row = UI.el('div', { class: 'hs-found' });
    stage.append(board, row);

    // two cards for each animal: the picture, and the name
    const cards = UI.shuffle(chosen.flatMap(w => [{ w, kind: 'pic' }, { w, kind: 'word' }]))
      .map((card, i) => {
        const face = card.kind === 'pic'
          ? UI.el('span', { class: 'emoji', text: card.w.e })
          : UI.el('span', { class: 'letter', text: UI.showLetter(card.w.w) });
        const el = UI.el('button', {
          class: 'hs-card pop-in', style: `animation-delay:${0.03 * i}s`,
          'aria-label': 'a leaf, with something under it',
        },
        UI.el('span', { class: 'hs-leaf emoji', text: '🍃' }),
        UI.el('span', { class: 'hs-face' }, face));
        el.addEventListener('click', () => turn(card));
        card.el = el;
        return card;
      });
    board.replaceChildren(...cards.map(c => c.el));

    const sounded = w => [...(w.c || [...w.w]).flatMap(b => [{ sound: b }, 110]), 150, `${w.w}!`];

    function turn(card) {
      if (locked || card.done || open.includes(card)) return;
      card.el.classList.add('up');
      open.push(card);
      Sound.sfx('flip');

      if (open.length === 1) {
        if (card.kind === 'word' && SAYS_IT) Sound.say(`${card.w.w}.`);
        return;
      }

      const [a, b] = open;
      // two pictures or two words can never be a pair: say so, and let them go again
      if (a.kind === b.kind) { miss('Two of the same. Find a word and a picture.'); return; }
      if (a.w.w !== b.w.w) {
        const said = open.find(c => c.kind === 'word').w;
        miss(['That says', ...sounded(said), 300, 'Not a match. Look again.']);
        return;
      }

      locked = true;
      open.forEach(c => { c.done = true; c.el.classList.add('found'); c.el.disabled = true; });
      open = [];
      found++;
      api.progress(found, PAIRS);
      row.append(UI.el('span', { class: 'emoji hs-win pop-in', text: a.w.e }));
      Sound.sfx('correct');
      const spoken = Sound.say(...sounded(a.w), 250,
        found >= PAIRS ? 'You found them all!' : UI.pick(UI.PRAISE));
      api.after(spoken, () => {
        locked = false;
        if (found >= PAIRS) api.win();
      }, 900);
    }

    function miss(say) {
      locked = true;
      Sound.sfx('wrong');
      const spoken = Sound.say(...(Array.isArray(say) ? say : [say]));
      api.after(spoken, () => {
        open.forEach(c => c.el.classList.remove('up'));
        open = [];
        locked = false;
      }, 1100);
    }

    api.progress(0, PAIRS);
    api.later(() => Sound.say('The animals are hiding under the leaves.', 300,
      'Turn over two: find an animal and its name.'), 450);

    return { replay: () => Sound.say('Find an animal and its name. Turn over two leaves.') };
  },
});
