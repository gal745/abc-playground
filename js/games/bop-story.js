// Bop the Robot: a silly story that only happens if you read the word.
//
// Bop holds up a word and says nothing at all. The child reads it, taps the picture it means,
// and then Bop does something ridiculous with it - puts it on his head, sits on it, takes it to
// bed - and that panel is added to a comic strip across the bottom. Five panels make a story,
// and at the end the whole daft thing is read back from the beginning.
//
// Nothing is spoken before the tap, on purpose: this is the one game where the word has to be
// read off the page with no help, and the reward for getting it right is finding out what
// happens next. Picking the wrong picture is never told off - the word that WAS picked is
// sounded out instead, so a wrong tap still teaches a word.
App.register({
  id: 'bop',
  name: 'Bop the Robot',
  emoji: '🤖',
  color: '#8e7cc3',
  levels: ['Two to choose from', 'Three to choose from', 'Words with sh ch th oo ee ck', 'Longer words', 'Everything, four to pick from'],

  create(stage, api) {
    const GOAL = 5;
    const L = api.level;
    const CHOICES = [2, 3, 3, 3, 4][L - 1];

    // Only things Bop could actually pick up or sit on, so every sentence is funny rather than
    // puzzling. No robot: Bop is the robot, and two robots on one screen is one too many.
    const OK_CVC = 'cat dog pig sun bus hat bed box fox net bat map van bug web pen nut rat cup pin bin log pot mug hen pan cap jet bag tap'.split(' ');
    const OK_PAIR = 'ship shop fish dish chip chick moon boot book broom bee tree sheep deer duck sock clock rock'.split(' ');
    const OK_LONG = 'frog drum crab milk tent gift flag sled lamp mask swan rocket planet comet melon lemon donut snail shark bucket shell boat egg corn'.split(' ');

    const byName = {};
    [...DATA.cvc, ...DATA.cvcc, ...DATA.soundPairs.flatMap(g => g.words),
      ...DATA.space, ...DATA.zoo, ...DATA.fridge, ...DATA.beach]
      .forEach(w => { if (!byName[w.w] && w.e) byName[w.w] = w; });

    const take = names => names.map(nm => byName[nm]).filter(Boolean);
    const POOL = [
      take(OK_CVC), take(OK_CVC), take(OK_PAIR), take(OK_LONG),
      [...take(OK_CVC), ...take(OK_PAIR), ...take(OK_LONG)],
    ][L - 1];

    // what Bop does with it, and where the thing ends up in the picture
    const DEEDS = [
      { say: w => `Bop put the ${w} on his head!`, pos: 'up' },
      { say: w => `Bop sat on the ${w}!`, pos: 'down' },
      { say: w => `Bop had the ${w} for lunch!`, pos: 'side' },
      { say: w => `Bop danced with the ${w}!`, pos: 'side' },
      { say: w => `Bop found the ${w} in his bath!`, pos: 'down' },
      { say: w => `Bop sang a song to the ${w}!`, pos: 'side' },
      { say: w => `Bop popped the ${w} in his pocket!`, pos: 'down' },
      { say: w => `Bop put the ${w} on his nose!`, pos: 'up' },
      { say: w => `Bop took the ${w} to bed!`, pos: 'side' },
      { say: w => `Bop gave the ${w} a big hug!`, pos: 'side' },
      { say: w => `Bop ran all the way home with the ${w}!`, pos: 'side' },
      { say: w => `Bop balanced the ${w} on one foot!`, pos: 'up' },
    ];

    let queue = [];
    let deeds = [];
    let word = null;
    let deed = null;
    let found = 0;
    let locked = false;
    const story = [];

    const face = UI.el('span', { class: 'emoji bop-face', text: '🤖' });
    const line = UI.el('div', { class: 'bop-word' });
    const bubble = UI.el('div', { class: 'bop-bubble' }, line);
    const top = UI.el('div', { class: 'bop-top' }, face, bubble);
    const picks = UI.el('div', { class: 'bop-picks' });
    const strip = UI.el('div', { class: 'bop-strip' });
    stage.append(top, picks, strip);

    const bitsOf = w => (w.c || [...w.w]);
    const sounded = w => [...bitsOf(w).flatMap(b => [{ sound: b }, 110]), 150, `${w.w}.`];

    // The other pictures on offer. Later on they are words that start or end the same way, so
    // the first letter alone is not enough to go on and the whole word has to be read. No two
    // of them ever share a picture, with each other or with the right answer.
    function pickWrong() {
      const mine = bitsOf(word);
      const alike = w => {
        const b = bitsOf(w);
        return (b[0] === mine[0] ? 1 : 0) + (b[b.length - 1] === mine[mine.length - 1] ? 1 : 0);
      };
      let rest = UI.shuffle(POOL.filter(w => w.w !== word.w && w.e !== word.e));
      if (L >= 3) rest = rest.sort((x, y) => alike(y) - alike(x));
      const out = [];
      const seen = new Set([word.e]);
      for (const w of rest) {
        if (out.length >= CHOICES - 1) break;
        if (seen.has(w.e)) continue;
        seen.add(w.e);
        out.push(w);
      }
      return out;
    }

    function next() {
      locked = false;
      if (!queue.length) queue = UI.shuffle(POOL);
      if (!deeds.length) deeds = UI.shuffle(DEEDS);
      word = queue.pop();
      deed = deeds.pop();

      line.replaceChildren(...bitsOf(word).map(b =>
        UI.el('span', { class: 'letter', text: UI.showLetter(b) })));
      UI.replayClass(bubble, 'pop-in');

      const wrong = pickWrong();
      picks.replaceChildren(...UI.shuffle([word, ...wrong]).map((w, i) => {
        const btn = UI.el('button', {
          class: 'bop-pick pop-in', style: `animation-delay:${0.08 + i * 0.07}s`, 'aria-label': w.w,
        }, UI.el('span', { class: 'emoji', text: w.e }));
        btn.addEventListener('click', () => choose(btn, w));
        return btn;
      }));
      api.later(ask, found === 0 ? 650 : 350);
    }

    // The word itself is never said out loud here - that is the whole game.
    const ask = () => Sound.say(found === 0
      ? 'Bop wants something. Read his word, then tap the picture.'
      : 'What does Bop want now? Read it.');

    function choose(btn, w) {
      if (locked || btn.disabled) return;

      if (w.w !== word.w) {
        btn.disabled = true;
        btn.classList.add('wrong');
        Sound.sfx('wrong');
        UI.replayClass(btn, 'shake');
        Sound.say('That one is', ...sounded(w), 250, 'Look at Bop\'s word again.');
        return;
      }

      locked = true;
      btn.classList.add('right');
      Sound.sfx('correct');
      found++;
      api.progress(found, GOAL);
      story.push({ w: word, deed });

      const panel = UI.el('div', { class: `bop-panel pop-in ${deed.pos}` },
        UI.el('div', { class: 'bop-pair' },
          UI.el('span', { class: 'emoji', text: '🤖' }),
          UI.el('span', { class: 'emoji', text: word.e })),
        UI.el('span', { class: 'bop-cap letter', text: UI.showLetter(word.w) }));
      strip.appendChild(panel);
      UI.replayClass(strip, 'bounce');

      const spoken = Sound.say(...sounded(word), 250, deed.say(word.w), 250,
        found >= GOAL ? 'And that is the end!' : UI.pick(UI.PRAISE));
      api.after(spoken, () => (found >= GOAL ? readBack() : next()), 1400);
    }

    // the whole silly story, from the beginning
    function readBack() {
      picks.remove();
      strip.classList.add('big');   // nothing else on the screen now: the story takes the middle
      line.replaceChildren(UI.el('span', { class: 'emoji', text: '📖' }));
      const spoken = Sound.say('Here is your story.', 350,
        ...story.flatMap(s => [s.deed.say(s.w.w), 300]), 'The end!');
      api.after(spoken, () => api.win(), 2000);
    }

    api.progress(0, GOAL);
    next();

    return { replay: ask };
  },
});
