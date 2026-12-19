/*
  Hero intro + particle portrait.

  Timeline (matches the reference video):
    1. a dot drops in and bounces, a stem grows on it -> "!"
    2. the name's letters tumble in around the "!" (its stem becomes one letter)
    3. the name scrambles, letter by letter, into the big word (PORTFOLIO)
    4. the word glides down, the role line + buttons and the top bar fade in
    5. pixels gather into a spinning ball, which bursts into the particle photo

  Add ?skip to the address to jump straight to the end.
*/
(() => {
  'use strict';

  const root = document.documentElement;
  const hero = document.querySelector('.hero');
  const stage = document.querySelector('.stage');
  const word = document.getElementById('word');
  const meta = document.querySelector('.meta');
  const nav = document.querySelector('.nav');
  const canvas = document.getElementById('particles');

  const INTRO = (word.dataset.intro || 'HELLO').toUpperCase();
  // In data-final, a | marks a line break
  const PHONE = matchMedia('(max-width: 599px)');   // phone layout, matches the phone block in hero.css
  const toLines = (t) => t.replace(/\s*\|\s*/g, '\n').toUpperCase();
  const finalText = () => toLines((PHONE.matches && word.dataset.finalPhone) || word.dataset.final || 'PORTFOLIO');
  let FINAL = finalText();

  // Writes the big word. On phones every line is its own block: the last line is smaller and silver.
  function setWord(text) {
    if (!PHONE.matches) { word.textContent = text; return; }
    word.replaceChildren(...text.split('\n').map((line, i) => {
      const el = document.createElement('span');
      el.className = i === FINAL.split('\n').length - 1 ? 'ln last' : 'ln';
      el.textContent = line || '\u00a0';
      return el;
    }));
    if (phase === 'intro' && !CALM) word.style.transform = centerTransform();   // stay centred while lines are added
  }
  const CALM = matchMedia('(prefers-reduced-motion: reduce)').matches || /[?&]skip/.test(location.search);

  const NAME_HOLD_MS = 1000;                        // how long the formed name stays (ms)
  const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
  let phase = 'intro';            // intro -> moving -> done
  let textStartAt = 0;            // the background plays its entrance first; the text intro waits until this time
  let introScale = 1;

  /* ---------------- Big word sizing ---------------- */

  function fitWord() {
    FINAL = finalText();
    const probe = document.createElement('span');
    probe.style.cssText =
      'position:absolute;left:-9999px;top:0;white-space:pre;font-weight:800;font-size:100px;' +
      'letter-spacing:-0.035em;font-kerning:none;font-family:' + getComputedStyle(word).fontFamily;
    const phone = PHONE.matches;
    probe.textContent = phone ? FINAL.split('\n').pop() : FINAL;   // phones: the last line spans the full width
    document.body.appendChild(probe);
    const w100 = probe.getBoundingClientRect().width;
    probe.remove();
    const W = hero.clientWidth;
    const H = hero.clientHeight;
    if (phone) {
      const last = Math.min((W * 0.905) / w100 * 100, H * 0.1);
      word.style.fontSize = (last / 0.78).toFixed(1) + 'px';        // .last is 0.78em in hero.css
      return;
    }
    const share = 0.74;
    const lines = FINAL.split('\n').length;
    const fs = Math.min((W * share) / w100 * 100, (H * 0.27) / Math.max(1, lines * 0.8));
    word.style.fontSize = fs.toFixed(1) + 'px';
  }

  // Transform that puts the word in the middle of the screen (its final spot is near the bottom)
  function centerTransform() {
    const hr = hero.getBoundingClientRect();
    const sr = stage.getBoundingClientRect();
    const dy = hr.top + hr.height / 2 - (sr.top + word.offsetHeight / 2);
    return 'translateY(' + dy.toFixed(1) + 'px) scale(' + introScale.toFixed(4) + ')';
  }

  /* ---------------- Intro ---------------- */

  function buildLetters() {
    word.classList.remove('grad');
    word.textContent = '';
    const chars = Array.from(INTRO);
    const mid = (chars.length - 1) / 2;
    // The "!" turns into an I if the name has one, otherwise into the middle letter
    const pick = (test) => {
      let best = -1, dist = 1e9;
      chars.forEach((c, i) => { if (test(c) && Math.abs(i - mid) < dist) { dist = Math.abs(i - mid); best = i; } });
      return best;
    };
    let pivot = pick((c) => c === 'I');
    if (pivot < 0) pivot = pick((c) => c !== ' ');

    const els = chars.map((c, i) => {
      const s = document.createElement('span');
      if (c === ' ') { s.className = 'sp'; word.appendChild(s); return s; }
      if (i === pivot) {
        s.className = 'ch pivot';
        s.innerHTML = '<span class="g glyph"></span><i class="flash"></i><i class="stem"></i><i class="dot"></i>';
        s.firstChild.textContent = c;
      } else {
        s.className = 'ch g';
        s.textContent = c;
      }
      word.appendChild(s);
      return s;
    });
    return { els, pivot };
  }

  async function playIntro() {
    const { els, pivot } = buildLetters();
    const pv = els[pivot];
    const glyph = pv.querySelector('.glyph');
    const stem = pv.querySelector('.stem');
    const dot = pv.querySelector('.dot');
    const flash = pv.querySelector('.flash');

    word.style.transform = 'none';
    introScale = Math.min(1, (hero.clientWidth * (PHONE.matches ? 0.886 : 0.92)) / Math.max(word.offsetWidth, word.scrollWidth));
    word.style.transform = centerTransform();

    els.forEach((e, i) => { if (i !== pivot) e.style.opacity = '0'; });
    glyph.style.opacity = '0';
    stem.style.opacity = '0';
    dot.style.opacity = '0';
    stem.style.clipPath = 'polygon(0 0, 100% 0, 70% 100%, 30% 100%)';
    root.classList.add('ready');

    const T0 = performance.now();
    const at = (ms) => sleep(Math.max(0, T0 + ms - performance.now()));
    const fs = parseFloat(word.style.fontSize) * introScale;
    const H = hero.clientHeight;

    // 1. Dot falls from above and bounces
    await at(200);
    dot.style.opacity = '';
    const drop = H * 0.42 / introScale;
    dot.animate([
      { transform: `translateY(${-drop}px)`, opacity: 0, easing: 'cubic-bezier(.55,0,1,.45)' },
      { transform: `translateY(${-drop * 0.92}px)`, opacity: 1, offset: 0.04, easing: 'cubic-bezier(.55,0,1,.45)' },
      { transform: 'translateY(0) scale(1.15, .82)', offset: 0.46, easing: 'cubic-bezier(0,.55,.45,1)' },
      { transform: `translateY(${-fs * 0.55}px)`, offset: 0.68, easing: 'cubic-bezier(.55,0,1,.45)' },
      { transform: 'translateY(0) scale(1.08, .9)', offset: 0.84, easing: 'cubic-bezier(0,.55,.45,1)' },
      { transform: `translateY(${-fs * 0.12}px)`, offset: 0.92, easing: 'cubic-bezier(.55,0,1,.45)' },
      { transform: 'translateY(0)' }
    ], { duration: 900 });

    // 2. Stem grows on top of the dot -> "!" with a soft glow
    await at(1000);
    stem.style.opacity = '';
    stem.animate([
      { transform: 'scaleY(0)' },
      { transform: 'scaleY(1.12)', offset: 0.65 },
      { transform: 'scaleY(1)' }
    ], { duration: 360, easing: 'cubic-bezier(.2,.8,.3,1)' });
    flash.animate([{ opacity: 0, transform: 'scale(.4)' }, { opacity: 1, transform: 'scale(1)', offset: 0.35 }, { opacity: 0.55, transform: 'scale(1.05)' }],
      { duration: 700, easing: 'ease-out', fill: 'forwards' });

    // 3. The "!" leans left -> left letters pop out of its tip; it swings right -> right letters
    //    pop out of its tip; then it straightens up. Letters scramble as they pop into place.
    const STAGGER = 30, FLY = 260;               // gap between letters, time per letter (ms) - smaller = faster
    const nLeft = pivot;                         // slots to the left of the "!"
    const nRight = els.length - pivot - 1;       // slots to the right
    const LEAN_L = -90, LEAN_R = 90;             // lean angles of the "!" (degrees): flat left, flat right = 180° swing
    const LEAN_START = 1250, LEAN_IN = 380;      // the "!" takes 0.38s to fall flat to the left
    const T_LEFT = LEAN_START + LEAN_IN;                                   // fully leaning left
    const SWING_START = T_LEFT + Math.max(0, nLeft - 1) * STAGGER + 230;   // stays flat on the left while its letters pop out
    const T_RIGHT = SWING_START + 380;                                     // swung over to the right
    const SETTLE_START = T_RIGHT + Math.max(0, nRight - 1) * STAGGER + 230;   // stays flat on the right while its letters pop out
    const SETTLE_END = SETTLE_START + 420;
    let lastEnd = SETTLE_END;

    // Where the tip of the "!" is, as an offset from each letter's centre (px, before the word's scale)
    const em = parseFloat(word.style.fontSize);
    const pivotX = pv.offsetLeft + pv.offsetWidth / 2;
    const STEM_TOP = 0.137, STEM_H = 0.727;      // em, matches .stem in hero.css
    const tipFrom = (el, deg) => {
      const r = (deg * Math.PI) / 180;
      const tipX = pivotX + Math.sin(r) * STEM_H * em;
      const tipY = (STEM_TOP + (1 - Math.cos(r)) * STEM_H) * em;
      return [tipX - (el.offsetLeft + el.offsetWidth / 2), tipY - 0.5 * em];
    };

    els.forEach((el, i) => {
      if (i === pivot || el.classList.contains('sp')) return;
      const side = i < pivot ? -1 : 1;
      const k = Math.abs(i - pivot);
      const delay = (side < 0 ? T_LEFT : T_RIGHT) + (k - 1) * STAGGER;
      lastEnd = Math.max(lastEnd, delay + FLY);
      const [dx, dy] = tipFrom(el, side < 0 ? LEAN_L : LEAN_R);
      setTimeout(() => {
        el.style.opacity = '';
        // Pop up out of the top tip of the "!": tiny at the tip -> jumps up above it -> drops into its spot
        el.animate([
          { opacity: 0, transform: `translate(${dx}px, ${dy}px) scale(.1)`, easing: 'cubic-bezier(.2,.8,.4,1)' },
          { opacity: 1, transform: `translate(${dx * 0.85}px, ${dy - 0.35 * em}px) scale(.55)`, offset: 0.25, easing: 'ease-out' },
          { opacity: 1, transform: `translate(${dx * 0.45}px, ${dy - 0.75 * em}px) scale(1.05)`, offset: 0.55, easing: 'cubic-bezier(.5,0,.75,.5)' },
          { opacity: 1, transform: 'translate(0, 0) scale(1)' }
        ], { duration: FLY });
        scrambleLetter(el, el.textContent, FLY * 0.8);
      }, Math.max(0, T0 + delay - performance.now()));
    });
    const leanLen = SETTLE_END - LEAN_START;
    const at01 = (ms) => (ms - LEAN_START) / leanLen;   // timeline ms -> keyframe offset
    const SWAY = 'cubic-bezier(.45,0,.25,1)';
    setTimeout(() => {
      stem.animate([
        { transform: 'rotate(0deg)', offset: 0, easing: SWAY },
        { transform: `rotate(${LEAN_L}deg)`, offset: at01(T_LEFT), easing: 'ease-in-out' },       // lean left
        { transform: `rotate(${LEAN_L}deg)`, offset: at01(SWING_START), easing: SWAY },          // hold while left letters pop
        { transform: `rotate(${LEAN_R}deg)`, offset: at01(T_RIGHT), easing: 'ease-in-out' },      // swing right
        { transform: `rotate(${LEAN_R}deg)`, offset: at01(SETTLE_START), easing: SWAY },          // hold while right letters pop
        { transform: 'rotate(-8deg)', offset: at01(SETTLE_START + 300), easing: 'ease-out' },
        { transform: 'rotate(0deg)', offset: 1 }                                           // upright
      ], { duration: leanLen, fill: 'forwards' });
      flash.animate([
        { opacity: 0.55, offset: 0 },
        { opacity: 1, offset: at01(T_LEFT) },
        { opacity: 0.45, offset: at01(SWING_START) },
        { opacity: 1, offset: at01(T_RIGHT) },
        { opacity: 0.4, offset: at01(SETTLE_START) },
        { opacity: 0, offset: 1 }
      ], { duration: leanLen, fill: 'forwards' });
    }, Math.max(0, T0 + LEAN_START - performance.now()));

    // 4. Everything lands: the stem becomes its letter
    await at(lastEnd + 30);
    await stem.animate([{ clipPath: 'polygon(0 0, 100% 0, 70% 100%, 30% 100%)' }, { clipPath: 'polygon(0 0, 100% 0, 100% 100%, 0 100%)' }],
      { duration: 90, fill: 'forwards' }).finished;
    if (INTRO[pivot] === 'I') {
      glyph.style.opacity = '';
      stem.style.opacity = '0';
    } else {
      stem.animate([{ opacity: 1, transform: 'scaleY(1)' }, { opacity: 0, transform: 'scaleY(.2)' }], { duration: 220, fill: 'forwards' });
      glyph.style.opacity = '';
      glyph.animate([{ opacity: 0, transform: 'scale(.6)' }, { opacity: 1, transform: 'scale(1)' }], { duration: 320, easing: 'cubic-bezier(.3,1.5,.5,1)' });
      scrambleLetter(glyph, INTRO[pivot], 300);
    }

    // 5. Dot drops away, then the name scrambles into the big word
    await at(lastEnd + 170);
    await dot.animate([{ opacity: 1, transform: 'none' }, { opacity: 0, transform: 'translateY(.25em) scale(.3)' }],
      { duration: 150, easing: 'ease-in', fill: 'forwards' }).finished;
    setWord(INTRO);
    word.classList.add('grad');
    await sleep(NAME_HOLD_MS);                       // let the finished name stay on screen before it changes
    await scramble(Array.from(INTRO), Array.from(FINAL));

    // 6. Hold, then glide down to the final spot
    await sleep(120);
    phase = 'moving';
    const move = word.animate([{ transform: centerTransform() }, { transform: 'translateY(0) scale(1)' }],
      { duration: 480, easing: 'cubic-bezier(.65,0,.25,1)', fill: 'forwards' });
    word.style.transform = '';
    setTimeout(revealMeta, 140);
    setTimeout(startParticles, 250);
    setTimeout(revealNav, 450);
    await move.finished;
    move.cancel();
    phase = 'done';
  }

  const GLYPHS = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ';

  // One letter flickers through random letters, then settles on its own.
  // Its width is held fixed meanwhile so the neighbours don't jiggle.
  function scrambleLetter(el, finalChar, ms) {
    el.style.width = getComputedStyle(el).width;
    el.style.textAlign = 'center';
    const end = performance.now() + ms;
    (function step() {
      if (performance.now() >= end) {
        el.textContent = finalChar;
        el.style.width = el.style.textAlign = '';
        return;
      }
      el.textContent = GLYPHS[(Math.random() * 26) | 0];
      setTimeout(step, 30);
    })();
  }
  async function scramble(from, to) {
    const n = Math.max(from.length, to.length);
    for (let i = 0; i < n; i++) {
      const head = to.slice(0, i).join('');
      const tail = from.slice(i + 1).join('');
      if (i < to.length) {
        setWord(head + (/\s/.test(to[i]) ? to[i] : GLYPHS[(Math.random() * 26) | 0]) + tail);
        await sleep(20);
        setWord(head + to[i] + tail);
      } else {
        setWord(to.join('') + tail);
      }
      await sleep(24);
    }
    setWord(to.join(''));
  }

  function revealMeta() {
    meta.animate([{ opacity: 0, transform: 'translateY(14px)' }, { opacity: 1, transform: 'none' }],
      { duration: 700, easing: 'cubic-bezier(.2,.8,.2,1)', fill: 'forwards' });
  }
  function revealNav() {
    nav.animate([{ opacity: 0, transform: 'translateY(-8px)' }, { opacity: 1, transform: 'none' }],
      { duration: 800, easing: 'ease-out', fill: 'forwards' });
  }

  /* ---------------- Particle portrait ---------------- */

  const PD = window.PARTICLES;

  // How much of the photo's real colour shows: 0 = blue/white glitter only, 1 = full photo colour
  const COLOR = 0.78;                 // most of the photo's real colour
  // Extra colour punch for the real colours (1 = as in the photo)
  const SATURATION = 1.0;

  // ASCII ball timeline (seconds after the big word lands)
  const T_GATHER = 0.25;     // characters start flying together
  const GATHER_DUR = 0.75;    // how long each one takes to reach the ball
  const T_CONVERT = 1.5;     // ball bursts and turns into the photo
  // Ball centre and radius, in photo units (0..1): over the face
  const BALL = { x: 0.49, y: 0.35, r: 0.3 };
  // Most pixels the ball can have (more = denser ball; it also scales with screen size)
  const BALL_PIXELS = 6500;

  let N = 0;
  let sx, sy, bright, fade, kind, delay, dur, ox, oy, ph, spd, sizeR, size;
  let dx, dy, vx, vy;                            // small hover push (offset + speed) per particle
  // Gentle hover scatter: radius in CSS px, push strength (bigger = stronger)
  const HOVER_RADIUS = 55, HOVER_FORCE = 0.9;
  const mouse = { x: 0, y: 0, on: false };
  let cr, cg, cb;                                // final colour of each particle at full brightness
  let ctx, img, buf, dpr = 1, scale = 1, off = 0, pStart = 0, running = false;

  function decode() {
    if (!PD || !PD.data) { console.warn('particles-data.js is missing'); return; }
    const bin = atob(PD.data);
    N = PD.count;
    const F = (n) => new Float32Array(n);
    sx = F(N); sy = F(N); bright = F(N); fade = F(N); delay = F(N); dur = F(N);
    ox = F(N); oy = F(N); ph = F(N); spd = F(N); sizeR = F(N);
    dx = F(N); dy = F(N); vx = F(N); vy = F(N);
    kind = new Uint8Array(N); size = new Uint8Array(N);
    cr = new Uint8Array(N); cg = new Uint8Array(N); cb = new Uint8Array(N);
    const stride = PD.stride || 5;               // 8 = file has real colours
    for (let i = 0; i < N; i++) {
      const o = i * stride;
      const x = (bin.charCodeAt(o) | (bin.charCodeAt(o + 1) << 8)) / 65535;
      const y = (bin.charCodeAt(o + 2) | (bin.charCodeAt(o + 3) << 8)) / 65535;
      const l = bin.charCodeAt(o + 4) / 255;
      sx[i] = x; sy[i] = y;
      const r = Math.random();
      kind[i] = r < 0.02 ? 2 : r < 0.07 ? 1 : 0;           // 2 = teal speck, 1 = white sparkle (fewer = a cleaner face)
      let v = 0.10 + 0.90 * Math.pow(l, 0.8);            // bright skin, but eyes / beard / hair stay dark so features read
      if (kind[i] === 1) v = Math.min(1, v * 1.1 + 0.28);
      bright[i] = v;

      // Colour: blue glitter tint mixed with the photo's own colour
      const lt = kind[i] === 2 ? LUT_BLUE[(v * 255) | 0] : LUT_TINT[(v * 255) | 0];
      let r0 = lt & 255, g0 = (lt >> 8) & 255, b0 = (lt >> 16) & 255;
      if (stride >= 8 && kind[i] !== 2) {
        let pr = bin.charCodeAt(o + 5), pg = bin.charCodeAt(o + 6), pb = bin.charCodeAt(o + 7);
        // boost saturation around the pixel's grey value
        const gy = 0.299 * pr + 0.587 * pg + 0.114 * pb;
        pr = gy + (pr - gy) * SATURATION; pg = gy + (pg - gy) * SATURATION; pb = gy + (pb - gy) * SATURATION;
        // match the particle's brightness so the portrait stays glowing
        const k = (v * 255 * 1.18) / Math.max(24, gy);
        pr *= k; pg *= k; pb *= k;
        const mix = kind[i] === 1 ? COLOR * 0.45 : COLOR;   // sparkles stay whiter
        r0 += (pr - r0) * mix; g0 += (pg - g0) * mix; b0 += (pb - b0) * mix;
      }
      cr[i] = Math.max(0, Math.min(255, r0));
      cg[i] = Math.max(0, Math.min(255, g0));
      cb[i] = Math.max(0, Math.min(255, b0));

      // Fade out the bottom and side edges of the photo so it melts into black
      let f = 1;
      if (y > 0.76) f *= Math.pow(Math.max(0, 1 - (y - 0.76) / 0.24), 1.4);
      const side = Math.min(x, 1 - x);
      if (side < 0.1) f *= side / 0.1;
      fade[i] = f;
      // Each particle bursts out of the ASCII ball and flies to its place in the photo;
      // nearer the ball = earlier
      const ang = Math.random() * Math.PI * 2;
      const rad = BALL.r * Math.sqrt(0.15 + 0.85 * Math.random());
      const bx = BALL.x + Math.cos(ang) * rad, by = BALL.y + Math.sin(ang) * rad;
      ox[i] = bx - x;
      oy[i] = by - y;
      const dist = Math.hypot(x - BALL.x, y - BALL.y);
      delay[i] = T_CONVERT + 0.05 + Math.random() * 0.35 + dist * 0.5;
      dur[i] = 0.65 + Math.random() * 0.45;
      ph[i] = Math.random() * Math.PI * 2;
      spd[i] = 1.2 + Math.random() * 3.8;
      sizeR[i] = Math.random();
    }
  }

  function lut(stops) {
    const out = new Uint32Array(256);
    for (let i = 0; i < 256; i++) {
      const t = i / 255;
      let k = 0;
      while (k < stops.length - 2 && t > stops[k + 1][0]) k++;
      const [t0, c0] = stops[k], [t1, c1] = stops[k + 1];
      const u = Math.min(1, Math.max(0, (t - t0) / (t1 - t0)));
      const c = c0.map((v, j) => Math.round(v + (c1[j] - v) * u));
      out[i] = c[0] | (c[1] << 8) | (c[2] << 16);
    }
    return out;
  }
  const LUT_TINT = lut([[0, [14, 28, 44]], [0.35, [36, 150, 142]], [0.65, [128, 226, 214]], [1, [244, 255, 252]]]);
  const LUT_BLUE = lut([[0, [8, 56, 70]], [1, [64, 224, 200]]]);

  function layoutParticles() {
    if (!N) return;
    dpr = Math.min(window.devicePixelRatio || 1, 1.5);
    const W = hero.clientWidth, H = hero.clientHeight;
    const hr = hero.getBoundingClientRect();
    const sr = stage.getBoundingClientRect();
    const wordBottom = sr.top - hr.top + word.offsetHeight;
    let Hp = Math.min(H * 0.76, W * (W < 600 ? 1.3 : 1.05));
    const wordTop = sr.top - hr.top;
    const bottom = Math.min(H, wordTop + (wordBottom - wordTop) * 0.62);   // shoulders behind the text, face clear above it
    let top = bottom - Hp;
    if (top < 60) { Hp = bottom - 60; top = 60; }
    if (PHONE.matches) {                              // phones: whole portrait in the free space above the text
      // (use the finished text's height: during the intro the word is still a single line)
      const textH = parseFloat(word.style.fontSize) * 1.05 * (FINAL.split('\n').length - 1 + 0.78);
      const textTop = sr.bottom - hr.top - textH;
      Hp = Math.min(textTop * 0.63, W * 0.8);
      top = (textTop - Hp) * 0.69;
    }
    const left = W / 2 - Hp * 0.49;
    const pad = 80;
    const cw = Hp + pad * 2;
    Object.assign(canvas.style, { left: (left - pad) + 'px', top: (top - pad) + 'px', width: cw + 'px', height: cw + 'px' });
    canvas.width = canvas.height = Math.round(cw * dpr);
    ctx = canvas.getContext('2d');
    img = ctx.createImageData(canvas.width, canvas.height);
    buf = new Uint32Array(img.data.buffer);
    scale = Hp * dpr;
    off = pad * dpr;
    const psz = Math.max(1, 1.05 * dpr * Math.sqrt(Hp / 540));
    const base = Math.floor(psz), frac = psz - base;
    for (let i = 0; i < N; i++) size[i] = base + (sizeR[i] < frac ? 1 : 0);
    layoutAscii(W, H, left, top, Hp);
  }

  /* ---------------- Pixels -> ball -> photo ---------------- */
  // The ball is made of exactly the same pixels as the portrait: plain squares,
  // the same size and the same natural colours. Each ball pixel later lands on its own spot.

  const asciiCanvas = document.getElementById('ascii');
  const actx = asciiCanvas.getContext('2d');
  let PIXEL_TINTS = ['#f4f6ff'];       // colours taken from the portrait (see initAscii)
  const PALETTE_SIZE = 64;
  let G = 0;                           // number of pixels
  let gx0, gy0, gux, guy, guz, gtint, gfade, ggather, gconv, gph, gsize, gtar, gorder;
  const BALLPX = { x: 0, y: 0, r: 100 };
  const PORT = { left: 0, top: 0, Hp: 1 };   // portrait box on screen (CSS px)
  const LAND_DUR = 0.9;                // seconds for a ball pixel to fly to its spot in the photo
  let asciiW = 0, asciiH = 0;

  // A portrait particle that a ball pixel can land on: natural colour, not too dark, not faded
  function goodTarget(j) {
    const r = cr[j], g = cg[j], b = cb[j];
    if (kind[j] === 2 || b > r + 25) return false;                // skip the blue sparkle specks
    return 0.299 * r + 0.587 * g + 0.114 * b >= 70 && fade[j] >= 0.6;
  }

  function initAscii() {
    if (!N) return;
    const area = hero.clientWidth * hero.clientHeight;
    G = Math.round(Math.max(2000, Math.min(BALL_PIXELS, area / 160)));
    const F = (n) => new Float32Array(n);
    gx0 = F(G); gy0 = F(G); gux = F(G); guy = F(G); guz = F(G);
    gfade = F(G); ggather = F(G); gconv = F(G); gph = F(G); gsize = F(G);
    gtint = new Uint8Array(G);
    gtar = new Uint32Array(G);

    // Every ball pixel gets its own spot in the portrait; its colour comes from that spot
    for (let i = 0; i < G; i++) {
      let j = 0;
      for (let tries = 0; tries < 40; tries++) { j = (Math.random() * N) | 0; if (goodTarget(j)) break; }
      gtar[i] = j;
    }
    // Palette of real portrait colours; each pixel uses the closest one
    const pal = [];
    for (let i = 0; i < G && pal.length < PALETTE_SIZE; i++) pal.push([cr[gtar[i]], cg[gtar[i]], cb[gtar[i]]]);
    if (pal.length) PIXEL_TINTS = pal.map(([r, g, b]) => `rgb(${r},${g},${b})`);

    const golden = Math.PI * (3 - Math.sqrt(5));
    for (let i = 0; i < G; i++) {
      gx0[i] = Math.random(); gy0[i] = Math.random();          // scattered over the screen
      const y = 1 - (i / (G - 1)) * 2, r = Math.sqrt(1 - y * y); // even points on a sphere
      const th = golden * i;
      gux[i] = Math.cos(th) * r; guy[i] = y; guz[i] = Math.sin(th) * r;
      const j = gtar[i];
      let best = 0, bd = 1e9;
      for (let k = 0; k < pal.length; k++) {
        const d = (pal[k][0] - cr[j]) ** 2 + (pal[k][1] - cg[j]) ** 2 + (pal[k][2] - cb[j]) ** 2;
        if (d < bd) { bd = d; best = k; }
      }
      gtint[i] = best;
      gfade[i] = Math.random() * 0.25;
      ggather[i] = T_GATHER + Math.random() * 0.3;
      gconv[i] = T_CONVERT + Math.random() * 0.4;
      gph[i] = Math.random() * Math.PI * 2;
      gsize[i] = 2 + Math.random() * 2;                         // pixel size while scattered (CSS px)
    }
    // Draw grouped by colour (fewer colour switches = faster)
    gorder = Array.from({ length: G }, (_, i) => i).sort((a, b) => gtint[a] - gtint[b]);
  }

  // Uses the same pixel grid as the portrait canvas, so pixels match exactly
  function layoutAscii(W, H, left, top, Hp) {
    asciiW = Math.round(W * dpr); asciiH = Math.round(H * dpr);
    asciiCanvas.width = asciiW;
    asciiCanvas.height = asciiH;
    BALLPX.x = (left + BALL.x * Hp) * dpr;
    BALLPX.y = (top + BALL.y * Hp) * dpr;
    BALLPX.r = BALL.r * Hp * dpr;
    PORT.left = left * dpr; PORT.top = top * dpr; PORT.Hp = Hp * dpr;
  }

  const smooth = (u) => (u <= 0 ? 0 : u >= 1 ? 1 : u < 0.5 ? 4 * u * u * u : 1 - Math.pow(-2 * u + 2, 3) / 2);

  function drawAscii(t) {
    actx.clearRect(0, 0, asciiW, asciiH);
    if (!G) return;

    // Spinning, slightly tilted ball that breathes while it waits
    const rot = t * 1.1, cr0 = Math.cos(rot), sr0 = Math.sin(rot);
    const tilt = 0.38, ct = Math.cos(tilt), st = Math.sin(tilt);
    const breathe = 1 + 0.03 * Math.sin(t * 5);
    const cx = BALLPX.x, cy = BALLPX.y, R = BALLPX.r * breathe;
    let tint = -1;

    for (let n = 0; n < G; n++) {
      const i = gorder[n];
      const fadeIn = Math.min(1, Math.max(0, (t - gfade[i]) / 0.3));
      if (fadeIn <= 0) continue;

      // Where it sits on the ball right now (rotate around Y, then tilt)
      const px = gux[i] * cr0 + guz[i] * sr0;
      const pz0 = -gux[i] * sr0 + guz[i] * cr0;
      const py = guy[i] * ct - pz0 * st;
      const pz = guy[i] * st + pz0 * ct;
      const depth = (pz + 1) / 2;                       // 0 back .. 1 front
      const persp = 1 / (1 - pz * 0.22);
      const bx = cx + px * R * persp;
      const by = cy + py * R * persp;

      // Before gathering: drift gently where it was scattered
      const sx0 = gx0[i] * asciiW + Math.sin(t * 0.7 + gph[i]) * 8 * dpr;
      const sy0 = gy0[i] * asciiH + Math.cos(t * 0.6 + gph[i]) * 8 * dpr;
      const e = smooth((t - ggather[i]) / GATHER_DUR);
      const X1 = sx0 + (bx - sx0) * e;
      const Y1 = sy0 + (by - sy0) * e;

      // Then the ball pixel flies to its own spot in the portrait and stays there
      const j = gtar[i];
      const L = smooth((t - gconv[i]) / LAND_DUR);
      // (dx/dy = the hover push of the portrait pixel it lands on, so both move together)
      const X = X1 + (PORT.left + sx[j] * PORT.Hp + dx[j] - X1) * L;
      const Y = Y1 + (PORT.top + sy[j] * PORT.Hp + dy[j] - Y1) * L;

      // Same brightness/twinkle as the portrait pixel it becomes; the back of the ball is dimmer
      const tw = CALM ? 1 : 0.88 + 0.12 * Math.sin(t * spd[j] + ph[j]);
      const pixA = ((50 + 205 * bright[j] * tw) / 255) * fade[j];
      const scatterA = 0.45 * (0.75 + 0.25 * Math.sin(t * 4 + gph[i] * 3));
      const ballA = Math.max(pixA, 0.75) * (0.3 + 0.7 * depth);
      const a0 = (scatterA + (ballA - scatterA) * e) * fadeIn;
      const a = a0 + (pixA - a0) * L;
      if (a < 0.02) continue;

      // Size: a little bigger while scattered, exactly the portrait pixel size on the ball
      const s = Math.max(1, Math.round(size[j] + (gsize[i] * dpr - size[j]) * (1 - e)));

      if (gtint[i] !== tint) { tint = gtint[i]; actx.fillStyle = PIXEL_TINTS[tint]; }
      actx.globalAlpha = a;
      actx.fillRect(X | 0, Y | 0, s, s);
    }
    actx.globalAlpha = 1;
  }

  // Performance: draw only while the hero is on screen, and at most ~30 times a second.
  // (When it is embedded in the main site it shares that page's thread, so heavy drawing makes scrolling lag.)
  let onScreen = true, rafOn = false, lastDraw = 0;
  const FRAME_MS = 1000 / 30;
  function schedule() { if (!rafOn) { rafOn = true; requestAnimationFrame(tick); } }
  // The main page sets window.__heroCovered while another section fully covers the hero, then calls this.
  window.heroResume = () => { if (onScreen && running) schedule(); };
  new IntersectionObserver((entries) => {
    onScreen = entries[entries.length - 1].isIntersecting;
    if (onScreen && running) schedule();
  }, { threshold: 0 }).observe(hero);

  // While the main page is scrolling, stop drawing (the last frame stays on screen) so the scroll stays smooth.
  // Drawing picks up again a moment after the scrolling stops.
  let scrolling = false, scrollTimer = 0;
  function onParentScroll() {
    scrolling = true;
    clearTimeout(scrollTimer);
    scrollTimer = setTimeout(() => { scrolling = false; if (onScreen && running) schedule(); }, 140);
  }
  try {
    if (window.parent !== window) window.parent.addEventListener('scroll', onParentScroll, { passive: true });
  } catch (_) { /* cross-origin parent: nothing to listen to */ }

  function tick(now) {
    rafOn = false;
    if (!onScreen || scrolling || window.__heroCovered) return;   // paused (off screen / scrolling / covered by the next section)
    if (now - lastDraw < FRAME_MS - 1) { schedule(); return; }
    lastDraw = now;
    const t = (now - pStart) / 1000;
    drawAscii(t);
    const BW = canvas.width, BH = canvas.height;
    buf.fill(0);
    const HR = HOVER_RADIUS * dpr, HR2 = HR * HR, HF = HOVER_FORCE * dpr;
    const mx = mouse.x, my = mouse.y, mon = mouse.on;
    for (let i = 0; i < N; i++) {
      let p = (t - delay[i]) / dur[i];
      if (p <= 0) continue;
      if (p > 1) p = 1;
      const q = 1 - p, e = 1 - q * q * q, rest = 1 - e;
      const hx = off + (sx[i] + ox[i] * rest) * scale;
      const hy = off + (sy[i] + oy[i] * rest) * scale;

      // Gentle hover scatter: the mouse nudges nearby pixels away, a spring brings them back
      let ddx = dx[i], ddy = dy[i], vvx = vx[i], vvy = vy[i];
      if (mon) {
        const rx = hx + ddx - mx, ry = hy + ddy - my, d2 = rx * rx + ry * ry;
        if (d2 < HR2) { const d = Math.sqrt(d2) + 0.01, f = (1 - d / HR) * HF; vvx += (rx / d) * f; vvy += (ry / d) * f; }
      }
      if (vvx !== 0 || vvy !== 0 || ddx !== 0 || ddy !== 0) {
        vvx = (vvx - ddx * 0.08) * 0.84;
        vvy = (vvy - ddy * 0.08) * 0.84;
        ddx += vvx; ddy += vvy;
        if (ddx * ddx + ddy * ddy < 0.004 && vvx * vvx + vvy * vvy < 0.004) ddx = ddy = vvx = vvy = 0;
        dx[i] = ddx; dy[i] = ddy; vx[i] = vvx; vy[i] = vvy;
      }

      const s = size[i];
      const X = (hx + ddx) | 0, Y = (hy + ddy) | 0;
      if (X < 0 || Y < 0 || X + s > BW || Y + s > BH) continue;

      const tw = CALM ? 1 : 0.88 + 0.12 * Math.sin(t * spd[i] + ph[i]);
      const v = bright[i] * tw;
      const appear = p < 0.6 ? p / 0.6 : 1;
      const a = ((50 + 205 * v) * appear * fade[i]) | 0;
      if (a < 3) continue;
      // Natural portrait colour, also while flying in
      const m = tw * fade[i];
      const c = (((cr[i] * m) | 0) | (((cg[i] * m) | 0) << 8) | (((cb[i] * m) | 0) << 16) | (a << 24)) >>> 0;
      let k = Y * BW + X;
      buf[k] = c;
      if (s > 1) {
        for (let yy = 0; yy < s; yy++, k += BW) for (let xx = 0; xx < s; xx++) buf[k + xx] = c;
      }
    }
    ctx.putImageData(img, 0, 0);
    schedule();
  }

  function startParticles() {
    if (running || !N) return;
    running = true;
    pStart = performance.now() - (CALM ? 60000 : 0);
    schedule();
  }

  hero.addEventListener('pointermove', (e) => {
    const r = canvas.getBoundingClientRect();
    mouse.x = (e.clientX - r.left) * (canvas.width / r.width);
    mouse.y = (e.clientY - r.top) * (canvas.height / r.height);
    mouse.on = true;
  });
  hero.addEventListener('pointerleave', () => { mouse.on = false; });
  hero.addEventListener('pointercancel', () => { mouse.on = false; });

  // Brand name replays the intro
  document.querySelector('.brand').addEventListener('click', (e) => {
    if (phase !== 'done') return;
    e.preventDefault();
    location.href = location.pathname;
  });

  let resizeTimer;
  addEventListener('resize', () => {
    clearTimeout(resizeTimer);
    resizeTimer = setTimeout(() => {
      fitWord();
      if (phase === 'done') setWord(FINAL);
      if (phase === 'intro' && root.classList.contains('ready')) word.style.transform = centerTransform();
      layoutParticles();
    }, 120);
  });


  /* ---------------- Parallax background ---------------- */
  // Each .layer drifts with the pointer (data-depth, px at the screen edge, eased) and moves with page scroll
  // at its own speed (data-speed: fraction of the scroll; data-zoom: growth as the hero scrolls away).
  // Only transforms are touched (cheap), and the loop sleeps when the hero is off screen.
  (function parallaxBg() {
    if (CALM) { const bg = document.querySelector('.bg'); if (bg) bg.style.visibility = 'visible'; return; }
    const layers = Array.from(document.querySelectorAll('.bg .layer')).map((el) => ({
      el, depth: parseFloat(el.dataset.depth || '0'),
      speed: parseFloat(el.dataset.speed || '0'), zoom: parseFloat(el.dataset.zoom || '0'),
    }));
    if (!layers.length) return;

    // Entrance: the background comes in first, layer by layer; the text intro starts after it.
    // (Uses translate/scale/rotate, which add on top of the parallax transform below.)
    const BG_STAGGER = 55;      // ms between layers
    const BG_DUR = 850;         // ms each layer takes
    const TEXT_AFTER = 550;     // ms after the background starts before the text begins (smaller = overlap more)
    const from = (el) =>
      el.classList.contains('glow') ? { opacity: 0, scale: '1.35' } :
      el.classList.contains('ring') ? { opacity: 0, scale: '0.8' } :
      el.classList.contains('dots') ? { opacity: 0, translate: '0 60px' } :
      { opacity: 0, scale: '0', rotate: '-140deg' };                       // sparkles
    const bgEl = document.querySelector('.bg');
    bgEl.style.visibility = 'visible';
    layers.forEach((L, i) => {
      L.el.animate([{ ...from(L.el), offset: 0 }], {      // animates to the layer's normal look
        duration: BG_DUR, delay: i * BG_STAGGER, easing: 'cubic-bezier(.2,.8,.2,1)', fill: 'backwards',
      });
    });
    textStartAt = performance.now() + TEXT_AFTER;

    const tgt = { x: 0, y: 0 }, cur = { x: 0, y: 0 };      // mouse: eased
    let visible = true, raf = 0;

    const scrollY = () => { try { return window.parent !== window ? window.parent.scrollY : window.scrollY; } catch (_) { return 0; } };
    // When embedded, measure how far the frame has actually moved on screen (0 while the page keeps it pinned)
    const fe = (() => { try { return window.frameElement; } catch (_) { return null; } })();
    const feBase = fe ? fe.getBoundingClientRect().top : 0;
    const screenShift = (sy) => (fe ? Math.max(0, feBase - fe.getBoundingClientRect().top) : sy);

    hero.addEventListener('pointermove', (e) => {
      if (e.pointerType && e.pointerType !== 'mouse') return;
      const r = hero.getBoundingClientRect();
      tgt.x = ((e.clientX - r.left) / r.width) * 2 - 1;
      tgt.y = ((e.clientY - r.top) / r.height) * 2 - 1;
      wake();
    });
    hero.addEventListener('pointerleave', () => { tgt.x = 0; tgt.y = 0; wake(); });
    try { window.parent.addEventListener('scroll', wake, { passive: true }); } catch (_) {}
    addEventListener('scroll', wake, { passive: true });
    new IntersectionObserver((en) => { visible = en[en.length - 1].isIntersecting; if (visible) wake(); }, { threshold: 0 }).observe(hero);

    function wake() { if (!raf && visible) raf = requestAnimationFrame(step); }
    function step() {
      raf = 0;
      if (!visible) return;
      const k = 0.075;                                   // mouse easing: lower = softer / slower
      cur.x += (tgt.x - cur.x) * k;
      cur.y += (tgt.y - cur.y) * k;
      // Scroll: follows the page scroll exactly (the page's smooth scroller already eases it)
      const sy = Math.max(0, scrollY());
      const sh = screenShift(sy);                        // how far the hero itself has moved up on screen
      const p = Math.min(1.5, sy / Math.max(1, hero.clientHeight));   // 0 at the top, 1 = hero scrolled away
      for (const L of layers) {
        const x = cur.x * L.depth;
        // on-screen motion = -sy * (1 - speed), whether the hero scrolls away or stays pinned
        const y = cur.y * L.depth - sy * (1 - L.speed) + sh;
        const z = 1 + p * L.zoom;
        L.el.style.transform = 'translate3d(' + x.toFixed(2) + 'px,' + y.toFixed(2) + 'px,0) scale(' + z.toFixed(4) + ')';
      }
      bgEl.style.opacity = Math.max(0.15, 1 - p * 0.85).toFixed(3);   // fades as the hero leaves
      // keep going until the mouse drift has settled (scrolling wakes it again)
      if (Math.abs(tgt.x - cur.x) + Math.abs(tgt.y - cur.y) > 0.0008) raf = requestAnimationFrame(step);
    }
    wake();
  })();

  /* ---------------- Start ---------------- */

  async function init() {
    decode();
    try { await Promise.race([document.fonts.load('800 100px Inter'), sleep(2500)]); } catch (_) {}
    fitWord();
    initAscii();
    layoutParticles();
    if (CALM) {
      word.classList.add('grad');
      setWord(FINAL);
      root.classList.add('ready');
      meta.style.opacity = nav.style.opacity = '1';
      phase = 'done';
      startParticles();
      return;
    }
    const wait = textStartAt - performance.now();
    if (wait > 0) await sleep(wait);
    playIntro();
  }
  init();
})();
