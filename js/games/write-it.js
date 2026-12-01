// Write It: watch how the letter is made, then make it yourself.
//
// Trace It already asks a child to colour a letter in with a finger. This one is about the
// ORDER and the DIRECTION the hand moves, which is the part that matters once there is a pencil
// in it: a numbered dot where each stroke starts, an arrow where it ends, and a pen that walks
// the line so the child sees the movement before copying it.
//
// The levels take the help away a bit at a time - the thick road first, then only the dots,
// then only the arrows, then an empty page with nothing but the lines. The eye button brings
// the pen back at any point, at any level, because being stuck is not the lesson.
App.register({
  id: 'writeit',
  name: 'Write It',
  emoji: '✍️',
  color: '#2b7a62',
  levels: ['Watch, then write it', 'A thinner road', 'Dots and arrows only', 'Just the arrows', 'Write it on your own'],

  create(stage, api) {
    const GOAL = 5;
    const L = api.level;
    const SHOW = [                                     // how much of the letter is on the page
      { road: 15, dotted: true, arrows: true },
      { road: 9, dotted: true, arrows: true },
      { road: 0, dotted: true, arrows: true },
      { road: 0, dotted: false, arrows: true },
      { road: 0, dotted: false, arrows: false },
    ][L - 1];
    const AUTO = L <= 2;                                // does the pen show itself every time?
    const BRUSH = 0.12;                                 // the child's finger, as a share of the box
    const MASK = 13;                                    // how wide the letter counts as, out of 100
    const NEED = [0.62, 0.64, 0.66, 0.66, 0.66][L - 1]; // how much of the letter has to be covered
    const PART = 0.55;                                  // and how much of its every stroke
    const N = 90;                                       // the grid the checking is done on
    const INK = '#ff8c1a';

    const letters = UI.activeLetters().filter(ch => Write.has(ch));

    let queue = [];
    let round = 0;
    let letter = null;
    let guide = null;
    let locked = true;
    let hinted = false;
    let strokes = [];
    let drawing = null;
    let size = 300;
    let mask = null;
    let parts = [];
    let maskCount = 1;
    let near = null;

    const canvas = UI.el('canvas', { class: 'wr-canvas', 'aria-label': 'Writing area' });
    const box = UI.el('div', { class: 'wr-box' }, canvas);
    const showBtn = UI.el('button', { class: 'round-btn', 'aria-label': 'Show me how' }, UI.el('span', { class: 'emoji', text: '👀' }));
    const clearBtn = UI.el('button', { class: 'round-btn', 'aria-label': 'Start the letter again' }, UI.el('span', { class: 'emoji', text: '🧽' }));
    const tools = UI.el('div', { class: 'wr-tools' }, showBtn, clearBtn);
    const how = UI.el('p', { class: 'wr-say' });
    stage.append(box, tools, how);
    const ctx = canvas.getContext('2d');

    function layout() {
      const w = stage.clientWidth - 24;
      const h = stage.clientHeight - 150;
      size = Math.max(180, Math.min(w, h, 460));
      box.style.width = `${size}px`;
      box.style.height = `${size}px`;
      const dpr = window.devicePixelRatio || 1;
      canvas.width = Math.round(size * dpr);
      canvas.height = Math.round(size * dpr);
      canvas.style.width = `${size}px`;
      canvas.style.height = `${size}px`;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    }

    // Each bit of the letter, painted small, so we can count how much of it a finger has been
    // over - one grid per stroke, and one for the dot on an i or a j. Counting the bits
    // separately is what stops a letter being half-written: a lovely tall line is not an i.
    function buildMask() {
      const grids = Write.pieces(letter).map(piece => {
        const off = document.createElement('canvas');
        off.width = N;
        off.height = N;
        const c = off.getContext('2d');
        c.strokeStyle = '#000';
        c.fillStyle = '#000';
        Write.paintPiece(piece, c, N, MASK);
        const data = c.getImageData(0, 0, N, N).data;
        const grid = new Uint8Array(N * N);
        let count = 0;
        for (let i = 0; i < N * N; i++) if (data[i * 4 + 3] > 100) { grid[i] = 1; count++; }
        return { grid, count: Math.max(1, count) };
      });
      parts = grids;
      mask = new Uint8Array(N * N);
      maskCount = 0;
      for (let i = 0; i < N * N; i++) {
        if (!grids.some(g => g.grid[i])) continue;
        mask[i] = 1;
        maskCount++;
      }
      maskCount = Math.max(1, maskCount);
      near = new Uint8Array(N * N);
      const r = 5;
      for (let gy = 0; gy < N; gy++) {
        for (let gx = 0; gx < N; gx++) {
          if (!mask[gy * N + gx]) continue;
          for (let dy = -r; dy <= r; dy++) {
            for (let dx = -r; dx <= r; dx++) {
              const xx = gx + dx;
              const yy = gy + dy;
              if (xx >= 0 && yy >= 0 && xx < N && yy < N) near[yy * N + xx] = 1;
            }
          }
        }
      }
    }

    function strokePaths(c, s) {
      for (const st of strokes) {
        c.beginPath();
        st.forEach((p, i) => (i ? c.lineTo(p[0] * s, p[1] * s) : c.moveTo(p[0] * s, p[1] * s)));
        if (st.length === 1) c.lineTo(st[0][0] * s + 0.1, st[0][1] * s);
        c.stroke();
      }
    }

    function draw(won) {
      ctx.clearRect(0, 0, size, size);
      ctx.save();
      ctx.lineCap = 'round';
      ctx.lineJoin = 'round';
      ctx.lineWidth = BRUSH * size;
      ctx.strokeStyle = won ? 'rgba(67, 170, 139, .75)' : INK;
      strokePaths(ctx, size);
      ctx.restore();
    }

    function check() {
      const off = document.createElement('canvas');
      off.width = N;
      off.height = N;
      const c = off.getContext('2d');
      c.lineCap = 'round';
      c.lineJoin = 'round';
      c.lineWidth = BRUSH * N;
      c.strokeStyle = '#000';
      strokePaths(c, N);
      const d = c.getImageData(0, 0, N, N).data;
      let inked = 0;
      let covered = 0;
      let outside = 0;
      const hit = parts.map(() => 0);
      for (let i = 0; i < N * N; i++) {
        if (d[i * 4 + 3] <= 100) continue;
        inked++;
        if (mask[i]) covered++;
        if (!near[i]) outside++;
        parts.forEach((p, k) => { if (p.grid[i]) hit[k]++; });
      }
      const worst = parts.length ? Math.min(...parts.map((p, k) => hit[k] / p.count)) : 0;
      return { cover: covered / maskCount, outside: inked ? outside / inked : 0, worst };
    }

    const point = e => {
      const r = canvas.getBoundingClientRect();
      return [(e.clientX - r.left) / r.width, (e.clientY - r.top) / r.height];
    };

    canvas.addEventListener('pointerdown', e => {
      if (locked) return;
      e.preventDefault();
      try { canvas.setPointerCapture(e.pointerId); } catch (err) { /* carry on without capture */ }
      if (guide) guide.clear();
      drawing = [point(e)];
      strokes.push(drawing);
      draw();
    });
    canvas.addEventListener('pointermove', e => {
      if (!drawing) return;
      drawing.push(point(e));
      draw();
    });
    const endStroke = () => {
      if (!drawing) return;
      drawing = null;
      evaluate();
    };
    canvas.addEventListener('pointerup', endStroke);
    canvas.addEventListener('pointercancel', endStroke);

    clearBtn.addEventListener('click', () => {
      if (locked) return;
      strokes = [];
      Sound.sfx('flip');
      draw();
    });
    showBtn.addEventListener('click', () => {
      if (locked || !guide) return;
      strokes = [];
      draw();
      show(true);
    });

    // the pen walks the letter, and the words for it are said at the same time
    function show(spoken) {
      if (!guide) return;
      guide.play();
      if (spoken) Sound.say(Write.how(letter));
    }

    function evaluate() {
      const { cover, outside, worst } = check();
      box.dataset.score = `${cover.toFixed(2)} ${worst.toFixed(2)} ${outside.toFixed(2)}`;  // handy when checking the game
      if (cover >= NEED && worst >= PART && outside <= 0.35) { success(); return; }
      if (outside > 0.5 && strokes.length >= 2 && !hinted) {
        hinted = true;
        Sound.say('Try to stay on the letter!', 200, 'Tap the eye to watch it again.');
      }
    }

    function success() {
      locked = true;
      round++;
      api.progress(round, GOAL);
      Sound.sfx('correct');
      draw(true);
      if (guide) guide.finish();
      UI.replayClass(box, 'bounce');
      const spoken = Sound.say(UI.pick(UI.PRAISE), 150, `You wrote ${Sound.letterName(letter)}!`, 150, 'It says', { sound: letter });
      api.after(spoken, () => (round >= GOAL ? api.win() : next()), 1500);
    }

    const ask = () => Sound.say(`Write the letter ${Sound.letterName(letter)}.`, 200, 'It says',
      { sound: letter }, 300, L === 5 ? 'All on your own this time.' : Write.how(letter));

    function next() {
      if (!queue.length) queue = UI.shuffle(letters);
      letter = queue.pop();
      strokes = [];
      hinted = false;
      locked = false;
      buildMask();
      guide = Write.guide(letter, SHOW);
      box.replaceChildren(guide.el, canvas);
      how.textContent = Write.how(letter);
      draw();
      UI.replayClass(box, 'pop-in');
      ask();
      if (AUTO) api.later(() => show(false), 1800);
    }

    const onResize = () => { layout(); draw(); };

    api.progress(0, GOAL);
    layout();
    window.addEventListener('resize', onResize);
    next();

    return {
      replay: () => { if (!locked) ask(); },
      destroy() { window.removeEventListener('resize', onResize); },
    };
  },
});
