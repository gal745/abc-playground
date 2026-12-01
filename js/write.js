// How a small letter is made: the strokes, in the order a hand draws them.
//
// Every letter lives in a 100 x 100 box with the same four handwriting lines, so letters can
// stand next to each other in a word and still line up:
//
//        y = 14   the top line  (b d f h k l t reach up to here)
//        y = 40   the middle line (the top of a c e m n o ...)
//        y = 78   the bottom line - everything sits on this
//        y = 94   below the line (g j p q y hang down to here)
//
// The round letters are all the same circle - middle (50, 59), 19 across - so a, c, d, g, o and
// q are the same shape with different bits added, which is exactly what we tell a child.
//
// A stroke is a list of pieces, and the pieces join up: a straight line L(x1,y1,x2,y2), or a
// piece of a circle A(centre x, centre y, radius, from angle, to angle). Angles are in degrees,
// 0 points right, and they go CLOCKWISE on the screen as the number grows (because y counts
// downwards). So A(50,59,19,-90,-450) starts at the top of the circle and goes all the way round
// anticlockwise - "round the back way", the way every round letter starts.
const Write = (() => {
  const BASE = 78;    // the line the letter sits on
  const XTOP = 40;    // the top of a small letter
  const ASC = 14;     // the top of a tall letter
  const DESC = 94;    // the bottom of a tail

  const L = (x1, y1, x2, y2) => ({ t: 'l', x1, y1, x2, y2 });
  const A = (cx, cy, r, a1, a2) => ({ t: 'a', cx, cy, r, a1, a2 });
  const rad = d => (d * Math.PI) / 180;
  const n = v => Math.round(v * 100) / 100;

  // where a piece is, part of the way along it (t from 0 to 1)
  function at(s, t) {
    if (s.t === 'l') return [s.x1 + (s.x2 - s.x1) * t, s.y1 + (s.y2 - s.y1) * t];
    const a = rad(s.a1 + (s.a2 - s.a1) * t);
    return [s.cx + s.r * Math.cos(a), s.cy + s.r * Math.sin(a)];
  }

  // one stroke as an SVG path. Long arcs are cut into quarters so the two arc flags are
  // never in doubt: each piece is less than half a circle, and the way round is just the
  // direction the angle is going.
  function dOf(stroke) {
    let d = '';
    stroke.forEach((s, i) => {
      if (!i) {
        const [sx, sy] = at(s, 0);
        d += `M${n(sx)},${n(sy)}`;
      }
      if (s.t === 'l') { d += `L${n(s.x2)},${n(s.y2)}`; return; }
      const span = s.a2 - s.a1;
      const steps = Math.max(1, Math.ceil(Math.abs(span) / 90));
      const sweep = span > 0 ? 1 : 0;
      for (let k = 1; k <= steps; k++) {
        const [x, y] = at(s, k / steps);
        d += `A${n(s.r)},${n(s.r)} 0 0,${sweep} ${n(x)},${n(y)}`;
      }
    });
    return d;
  }

  // The round letters: one circle, centre (50, 59), 19 across.
  const O = (from, to) => A(50, 59, 19, from, to);
  const BOWL_BACK = O(-90, -450);    // from the top, all the way round anticlockwise
  const BOWL_FWD = O(180, 540);      // from the stem, all the way round clockwise

  const letters = {
    // round and back, then the stem down the side
    a: { s: [[BOWL_BACK], [L(69, XTOP, 69, BASE)]] },
    b: { s: [[L(31, ASC, 31, BASE)], [BOWL_FWD]] },
    c: { s: [[O(-50, -310)]] },
    d: { s: [[BOWL_BACK], [L(69, ASC, 69, BASE)]] },
    // across, then round the back and down
    e: { s: [[L(31, 59, 69, 59), O(0, -305)]] },
    f: { s: [[A(48, 28, 14, 0, -180), L(34, 28, 34, BASE)], [L(23, XTOP, 47, XTOP)]] },
    g: { s: [[BOWL_BACK], [L(69, XTOP, 69, 82), A(57, 82, 12, 0, 150)]] },
    h: { s: [[L(31, ASC, 31, BASE)], [O(180, 360), L(69, 59, 69, BASE)]] },
    i: { s: [[L(50, XTOP, 50, BASE)]], dots: [[50, 24]] },
    j: { s: [[L(50, XTOP, 50, 82), A(38, 82, 12, 0, 150)]], dots: [[50, 24]] },
    k: { s: [[L(31, ASC, 31, BASE)], [L(67, XTOP, 33, 62)], [L(45, 54, 67, BASE)]] },
    l: { s: [[L(50, ASC, 50, BASE)]] },
    // down, then up and over twice
    m: {
      s: [[L(28, XTOP, 28, BASE)],
        [A(38, 50, 10, 180, 360), L(48, 50, 48, BASE)],
        [A(58, 50, 10, 180, 360), L(68, 50, 68, BASE)]],
    },
    n: { s: [[L(31, XTOP, 31, BASE)], [O(180, 360), L(69, 59, 69, BASE)]] },
    o: { s: [[BOWL_BACK]] },
    p: { s: [[L(31, XTOP, 31, DESC)], [BOWL_FWD]] },
    q: { s: [[BOWL_BACK], [L(69, XTOP, 69, DESC)]] },
    r: { s: [[L(31, XTOP, 31, BASE)], [A(45, 57, 15, 180, 300)]] },
    // one wiggle: round the top the back way, then round the bottom the other way
    s: { s: [[A(50, 50, 10, -30, -270), A(50, 69, 9, -90, 135)]] },
    t: { s: [[L(45, 20, 45, 70), A(53, 70, 8, 180, 90)], [L(33, XTOP, 57, XTOP)]] },
    u: { s: [[L(31, XTOP, 31, 59), O(180, 0)], [L(69, XTOP, 69, BASE)]] },
    v: { s: [[L(31, XTOP, 50, BASE), L(50, BASE, 69, XTOP)]] },
    w: { s: [[L(26, XTOP, 38, BASE), L(38, BASE, 50, 45), L(50, 45, 62, BASE), L(62, BASE, 74, XTOP)]] },
    x: { s: [[L(31, XTOP, 69, BASE)], [L(69, XTOP, 31, BASE)]] },
    y: { s: [[L(31, XTOP, 50, 70)], [L(69, XTOP, 37, DESC)]] },
    z: { s: [[L(32, XTOP, 68, XTOP), L(68, XTOP, 32, BASE), L(32, BASE, 68, BASE)]] },
  };

  const has = ch => !!letters[String(ch || '').toLowerCase()];

  // the box a letter fills, so the page knows whether to draw the top or the bottom line
  function boxOf(def) {
    let top = BASE;
    let bottom = XTOP;
    const seen = ([, y]) => { top = Math.min(top, y); bottom = Math.max(bottom, y); };
    def.s.forEach(st => st.forEach(s => {
      for (let i = 0; i <= 16; i++) seen(at(s, i / 16));
    }));
    (def.dots || []).forEach(([, y]) => seen([0, y - 4]));
    return { top, bottom };
  }

  const SVGNS = 'http://www.w3.org/2000/svg';
  function mk(tag, attrs, ...kids) {
    const e = document.createElementNS(SVGNS, tag);
    for (const k in attrs) if (attrs[k] != null) e.setAttribute(k, attrs[k]);
    kids.forEach(k => e.appendChild(k));
    return e;
  }

  function ruleLine(y, dashed) {
    return mk('line', {
      x1: 2, y1: y, x2: 98, y2: y,
      class: `wg-line${dashed ? ' wg-line-dash' : ''}`,
    });
  }

  // A letter with its dotted outline, a numbered dot where each stroke starts, and an arrow
  // where it ends. `play()` draws it, stroke by stroke, with a pen that follows the line.
  //
  //   road    how thick the pale "road" under the letter is (0 for none)
  //   dotted  the dotted outline on top of it
  //   arrows  the start dots and the arrows
  //   numbers the little number inside each start dot
  function guide(letter, opts = {}) {
    const ch = String(letter || '').toLowerCase();
    const def = letters[ch];
    if (!def) return null;
    const road = opts.road == null ? 13 : opts.road;
    const dotted = opts.dotted !== false;
    const arrows = opts.arrows !== false;
    const numbers = opts.numbers !== false && def.s.length + (def.dots ? 1 : 0) > 1;
    const box = boxOf(def);

    // `tight` crops the empty margin at the sides, so letters standing in a word come out
    // bigger without the handwriting lines moving: every letter keeps the same baseline.
    const svg = mk('svg', {
      viewBox: opts.tight ? '16 4 68 96' : '0 0 100 100',
      class: `wg${opts.tight ? ' wg-tight' : ''}`, focusable: 'false', 'aria-hidden': 'true',
    });
    svg.appendChild(ruleLine(BASE, false));
    svg.appendChild(ruleLine(XTOP, true));
    if (box.top < XTOP - 6) svg.appendChild(ruleLine(ASC, true));
    if (box.bottom > BASE + 6) svg.appendChild(ruleLine(DESC, true));

    const inks = [];
    const marks = [];
    def.s.forEach((stroke, i) => {
      const d = dOf(stroke);
      if (road > 0) svg.appendChild(mk('path', { d, class: 'wg-road', 'stroke-width': road }));
      if (dotted) svg.appendChild(mk('path', { d, class: 'wg-dot' }));
      const ink = mk('path', { d, class: 'wg-ink' });
      inks.push(ink);
      svg.appendChild(ink);

      if (!arrows) return;
      const last = stroke[stroke.length - 1];
      const [ex, ey] = at(last, 1);
      const [bx, by] = at(last, 0.93);
      const deg = (Math.atan2(ey - by, ex - bx) * 180) / Math.PI;
      marks.push(mk('polygon', {
        points: '0,0 -8.5,-4.6 -8.5,4.6', class: 'wg-arrow',
        transform: `translate(${n(ex)},${n(ey)}) rotate(${n(deg)})`,
      }));
      const [sx, sy] = at(stroke[0], 0);
      const badge = mk('g', { class: 'wg-badge' }, mk('circle', { cx: n(sx), cy: n(sy), r: 6.4 }));
      if (numbers) {
        const num = mk('text', { x: n(sx), y: n(sy), class: 'wg-num' });
        num.textContent = String(i + 1);
        badge.appendChild(num);
      }
      marks.push(badge);
    });

    // the dot on an i or a j is its own little stroke, and it goes on last
    const dotMarks = [];
    (def.dots || []).forEach(([x, y]) => {
      const dot = mk('circle', { cx: x, cy: y, r: 4.6, class: 'wg-tittle' });
      dotMarks.push(dot);
      svg.appendChild(dot);
      if (!arrows) return;
      const badge = mk('g', { class: 'wg-badge' }, mk('circle', { cx: x + 13, cy: y, r: 6.4 }));
      if (numbers) {
        const t = mk('text', { x: x + 13, y, class: 'wg-num' });
        t.textContent = String(def.s.length + 1);
        badge.appendChild(t);
      }
      marks.push(badge);
    });

    marks.forEach(m => svg.appendChild(m));
    const pen = mk('circle', { cx: -20, cy: -20, r: 4.2, class: 'wg-pen' });
    svg.appendChild(pen);

    const wrap = document.createElement('div');
    wrap.className = 'wg-wrap';
    wrap.appendChild(svg);

    let timer = 0;
    let frame = 0;
    let playing = false;

    function reset() {
      cancelAnimationFrame(frame);
      clearTimeout(timer);
      playing = false;
      pen.classList.remove('on');
      inks.forEach(p => {
        const len = lengthOf(p);
        p.style.strokeDasharray = len ? `${len}` : '';
        p.style.strokeDashoffset = len ? `${len}` : '';
      });
      dotMarks.forEach(d => d.classList.remove('on'));
    }

    function lengthOf(p) {
      try { return p.getTotalLength() || 0; } catch (e) { return 0; }
    }

    // draw one stroke, with the pen on the end of the line
    function drawOne(i, done) {
      const p = inks[i];
      const len = lengthOf(p);
      if (!len) { p.style.strokeDashoffset = '0'; done(); return; }
      const ms = Math.max(420, Math.min(1500, len * 11)) / (opts.speed || 1);
      const t0 = performance.now();
      pen.classList.add('on');
      const step = now => {
        const k = Math.min(1, (now - t0) / ms);
        p.style.strokeDashoffset = `${len * (1 - k)}`;
        const pt = p.getPointAtLength(len * k);
        pen.setAttribute('cx', n(pt.x));
        pen.setAttribute('cy', n(pt.y));
        if (k < 1) { frame = requestAnimationFrame(step); return; }
        done();
      };
      frame = requestAnimationFrame(step);
    }

    let endFn = opts.onDone || null;

    function run(i) {
      if (i >= inks.length) {
        dotMarks.forEach(d => d.classList.add('on'));
        pen.classList.remove('on');
        playing = false;
        if (endFn) endFn();
        return;
      }
      drawOne(i, () => { timer = setTimeout(() => run(i + 1), 260); });
    }

    return {
      letter: ch,
      el: wrap,
      svg,
      get playing() { return playing; },
      play() { reset(); playing = true; run(0); },
      onEnd(fn) { endFn = fn; },
      finish() { reset(); inks.forEach(p => { p.style.strokeDashoffset = '0'; }); dotMarks.forEach(d => d.classList.add('on')); },
      clear: reset,
    };
  }

  // A whole word, letter by letter. Each letter waits for the one before it to finish, so the
  // word is written the way it is read: left to right, one letter at a time.
  function wordGuide(text, opts = {}) {
    const row = document.createElement('div');
    row.className = 'wg-word';
    const parts = [...String(text)].filter(has).map(ch => guide(ch, { ...opts, onDone: null }));
    parts.forEach(p => row.appendChild(p.el));
    parts.forEach((p, k) => p.onEnd(() => {
      if (k + 1 < parts.length) setTimeout(() => parts[k + 1].play(), 200);
      else if (opts.onDone) opts.onDone();
    }));
    return {
      el: row,
      parts,
      play() { parts.forEach(p => p.clear()); if (parts.length) parts[0].play(); },
      clear() { parts.forEach(p => p.clear()); },
    };
  }

  // the separate bits of a letter - each stroke, and the dot on an i or a j - so a game can
  // ask not only "how much of the letter was covered" but "was every bit of it written"
  function pieces(letter) {
    const def = letters[String(letter || '').toLowerCase()];
    if (!def) return [];
    return [...def.s.map(st => ({ d: dOf(st) })), ...(def.dots || []).map(([x, y]) => ({ dot: [x, y] }))];
  }

  // paint one bit onto a canvas, for checking what a finger has covered
  function paintPiece(piece, ctx, size, width) {
    const k = size / 100;
    ctx.save();
    ctx.scale(k, k);
    ctx.lineWidth = width;
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    if (piece.d) ctx.stroke(new Path2D(piece.d));
    else {
      ctx.beginPath();
      ctx.arc(piece.dot[0], piece.dot[1], width * 0.55, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();
  }

  function paint(letter, ctx, size, width) {
    pieces(letter).forEach(p => paintPiece(p, ctx, size, width));
  }

  // how a stroke starts, in words a child can follow
  const HOW = {
    a: 'Round the back way, then down.', b: 'Down, then round.', c: 'Round the back way.',
    d: 'Round the back way, up, and down.', e: 'Across, then round.', f: 'Over the top, down, then across.',
    g: 'Round the back way, down, and a tail.', h: 'Down, up, and over.', i: 'Down, then the dot on top.',
    j: 'Down, round the tail, then the dot.', k: 'Down, in, and out.', l: 'Straight down.',
    m: 'Down, up and over, up and over.', n: 'Down, up and over.', o: 'Round the back way, all the way.',
    p: 'Down past the line, then round.', q: 'Round the back way, then down past the line.',
    r: 'Down, up, and a little over.', s: 'Round one way, then the other.', t: 'Down, a little curl, then across.',
    u: 'Down, round, and down again.', v: 'Down, and up.', w: 'Down, up, down, up.',
    x: 'One way, then the other.', y: 'Down to the middle, then a long tail.', z: 'Across, back, and across.',
  };

  return { letters, has, guide, word: wordGuide, paint, pieces, paintPiece, how: ch => HOW[String(ch || '').toLowerCase()] || '', BASE, XTOP, ASC, DESC, dOf, at };
})();
