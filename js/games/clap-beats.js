// Clap the Beats: how many claps in the animal's name?
//
// Not a reading game. The name is said out loud and never written, which is the whole point:
// hearing a long word come apart into beats - rab-bit, el-e-phant - is the step before reading
// one, and it can be done long before a child could sound those words out. So the animals here
// are the big exciting ones a four-year-old can say but not yet read.
//
// Getting it right splits the word on the screen, one piece at a time, with a clap for each.
// That is the teaching bit: they hear what they just counted.
App.register({
  id: 'beats',
  name: 'Clap the Beats',
  emoji: '🐾',
  color: '#c1763b',
  levels: ['One clap or two', 'Up to three', 'All the animals', 'Said just once', 'Listen: no picture'],

  create(stage, api) {
    const GOAL = 6;
    const L = api.level;
    const MOST = L === 1 ? 2 : 3;                 // how many beats a name can have
    const TWICE = L <= 3;                          // is the name said twice before they choose?
    const hidePicture = L === 5;

    const pool = DATA.beats.filter(a => a.b.length <= MOST);
    // the later levels lean on the longer names, where the counting is actually work
    const weighted = L >= 3 ? [...pool, ...pool.filter(a => a.b.length >= 2)] : pool;

    let queue = [];
    let animal = null;
    let found = 0;
    let locked = false;

    const paws = UI.el('div', { class: 'cb-score' });
    const pic = UI.el('button', { class: 'cb-pic', 'aria-label': 'Say it again' });
    const word = UI.el('div', { class: 'cb-word' });
    const picks = UI.el('div', { class: 'cb-picks' });
    stage.append(paws, pic, word, picks);
    pic.addEventListener('click', () => ask());

    function next() {
      locked = false;
      if (!queue.length) queue = UI.shuffle(weighted);
      const pick = queue.pop();
      if (animal && pick.w === animal.w && queue.length) { queue.unshift(pick); next(); return; }
      animal = pick;

      pic.replaceChildren(UI.el('span', { class: 'emoji', text: hidePicture ? '👂' : animal.e }));
      UI.replayClass(pic, 'pop-in');
      word.replaceChildren();

      picks.replaceChildren(...Array.from({ length: MOST }, (_, i) => {
        const n = i + 1;
        const btn = UI.el('button', {
          class: 'cb-pick pop-in', style: `animation-delay:${0.08 + i * 0.08}s`,
          'aria-label': `${n} ${n === 1 ? 'clap' : 'claps'}`,
        },
        UI.el('span', { class: 'cb-paws emoji', text: '🐾'.repeat(n) }),
        UI.el('span', { class: 'cb-num', text: String(n) }));
        btn.addEventListener('click', () => choose(btn, n));
        return btn;
      }));
      api.later(ask, found === 0 ? 550 : 300);
    }

    const ask = () => Sound.say(`${animal.w}.`, TWICE ? 350 : null, TWICE ? `${animal.w}.` : null,
      350, 'How many claps?');

    // the name coming apart, one beat at a time, with a clap for each
    function playBeats(done) {
      word.replaceChildren();
      let i = 0;
      const step = () => {
        if (!api.alive) return;
        if (i >= animal.b.length) { api.later(done, 420); return; }
        // append() turns a null into the word "null", so only ever hand it real elements
        if (i) word.append(UI.el('span', { class: 'cb-dot', text: '·' }));
        word.append(UI.el('span', { class: 'letter cb-bit pop-in', text: UI.showLetter(animal.b[i]) }));
        Sound.sfx('tap');
        i++;
        api.later(step, 520);
      };
      step();
    }

    function choose(btn, n) {
      if (locked || btn.disabled) return;
      const want = animal.b.length;

      if (n !== want) {
        btn.disabled = true;
        btn.classList.add('wrong');
        Sound.sfx('wrong');
        UI.replayClass(btn, 'shake');
        Sound.say('Listen again.', 300, ...animal.b.flatMap(bit => [bit, 220]), 250, `${animal.w}.`);
        return;
      }

      locked = true;
      btn.classList.add('right');
      Sound.sfx('correct');
      found++;
      api.progress(found, GOAL);
      paws.replaceChildren(UI.el('span', { class: 'emoji', text: '🐾'.repeat(Math.min(found, GOAL)) }));
      UI.replayClass(paws, 'bounce');
      if (hidePicture) pic.replaceChildren(UI.el('span', { class: 'emoji pop-in', text: animal.e }));

      playBeats(() => {
        const spoken = Sound.say(...animal.b.flatMap(bit => [bit, 220]), 250,
          `${animal.w}. ${want} ${want === 1 ? 'clap' : 'claps'}!`, 250, UI.pick(UI.PRAISE));
        api.after(spoken, () => (found >= GOAL ? api.win() : next()), 1200);
      });
    }

    api.progress(0, GOAL);
    next();

    return { replay: ask };
  },
});
