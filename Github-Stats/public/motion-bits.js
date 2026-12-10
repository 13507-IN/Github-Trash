const BIT_GLYPHS = '01▓▒░▪▫';
const HEAT_COLORS = [
  'rgba(37, 35, 56, 0.36)',
  'rgba(6, 78, 59, 0.85)',
  'rgba(6, 214, 160, 0.72)',
  'rgba(255, 77, 109, 0.76)',
  'rgba(255, 209, 102, 0.88)',
];

const activeDecodeFrames = new WeakMap();
const activeCountFrames = new WeakMap();

function prefersReducedMotion() {
  return window.matchMedia('(prefers-reduced-motion: reduce)').matches;
}

function easeOutExpo(t) {
  return t >= 1 ? 1 : 1 - Math.pow(2, -10 * t);
}

/**
 * Decodes an element's text through digital bit glyphs before locking in place.
 */
export function animateBitDecode(element, finalText, { duration = 420 } = {}) {
  if (!element) return;
  const prev = activeDecodeFrames.get(element);
  if (prev) cancelAnimationFrame(prev);

  const text = String(finalText ?? '');
  if (!text || prefersReducedMotion()) {
    element.textContent = text;
    return;
  }

  const start = performance.now();
  const len = text.length;

  const step = (now) => {
    const progress = Math.min(1, (now - start) / duration);
    const lockedCount = Math.floor(progress * len);
    let out = '';

    for (let i = 0; i < len; i += 1) {
      const ch = text[i];
      if (ch === ' ' || ch === '/' || ch === '·') {
        out += ch;
      } else if (i < lockedCount) {
        out += ch;
      } else {
        const idx = Math.floor((now / 36 + i * 3) % BIT_GLYPHS.length);
        out += BIT_GLYPHS[idx];
      }
    }

    element.textContent = out;
    if (progress < 1) {
      activeDecodeFrames.set(element, requestAnimationFrame(step));
    } else {
      element.textContent = text;
      activeDecodeFrames.delete(element);
    }
  };

  activeDecodeFrames.set(element, requestAnimationFrame(step));
}

/**
 * Counts up numeric values inside stat tiles (e.g. "1,638" or "243 / 340"),
 * falling back to a crisp bit-decode flash for non-numeric grades (e.g. "A+").
 */
export function animateCountUp(element, { duration = 660 } = {}) {
  if (!element) return;
  const prev = activeCountFrames.get(element);
  if (prev) cancelAnimationFrame(prev);

  const rawText = element.getAttribute('data-target-text') || element.textContent.trim();
  element.setAttribute('data-target-text', rawText);

  if (!rawText || prefersReducedMotion()) {
    element.textContent = rawText;
    return;
  }

  const tokens = [];
  const regex = /\d[\d,]*/g;
  let lastIndex = 0;
  let match;
  while ((match = regex.exec(rawText)) !== null) {
    if (match.index > lastIndex) {
      tokens.push({ type: 'text', value: rawText.slice(lastIndex, match.index) });
    }
    const numeric = Number(match[0].replace(/,/g, ''));
    const useCommas = match[0].includes(',') || numeric >= 1000;
    tokens.push({
      type: 'num',
      target: numeric,
      useCommas,
      // Years like 2024 start near 1990 for a punchier roll
      from: numeric >= 1970 && numeric <= 2035 ? Math.max(1995, numeric - 28) : 0,
    });
    lastIndex = match.index + match[0].length;
  }
  if (lastIndex < rawText.length) {
    tokens.push({ type: 'text', value: rawText.slice(lastIndex) });
  }

  const hasNumber = tokens.some((t) => t.type === 'num');
  if (!hasNumber) {
    animateBitDecode(element, rawText, { duration: 340 });
    return;
  }

  const start = performance.now();
  const step = (now) => {
    const progress = Math.min(1, (now - start) / duration);
    const eased = easeOutExpo(progress);

    let out = '';
    for (const token of tokens) {
      if (token.type === 'text') {
        out += token.value;
      } else {
        const val = Math.round(token.from + (token.target - token.from) * eased);
        out += token.useCommas ? val.toLocaleString('en-US') : String(val);
      }
    }

    element.textContent = out;
    if (progress < 1) {
      activeCountFrames.set(element, requestAnimationFrame(step));
    } else {
      element.textContent = rawText;
      activeCountFrames.delete(element);
    }
  };

  activeCountFrames.set(element, requestAnimationFrame(step));
}

/**
 * Full-screen ambient pixel-bit matrix canvas with pointer glow,
 * directional chapter transition waves, and Verdict bit bursts.
 */
export function createBitMatrixCanvas(canvas, deckEl) {
  if (!canvas || !deckEl) {
    return {
      triggerWave() {},
      triggerBurst() {},
      setChapter() {},
      setActive() {},
      resize() {},
    };
  }

  const ctx = canvas.getContext('2d');
  let width = 0;
  let height = 0;
  let dpr = 1;
  let cols = 0;
  let rows = 0;
  const pitch = 24;
  const bitSize = 5;

  let bits = [];
  let wave = null;
  let bursts = [];
  let chapterIndex = 0;
  let isActive = true;
  let rafId = 0;
  const pointer = { x: -9999, y: -9999, active: false };

  function rebuildGrid() {
    width = Math.max(1, deckEl.clientWidth);
    height = Math.max(1, deckEl.clientHeight);
    dpr = Math.min(2, window.devicePixelRatio || 1);

    canvas.width = Math.floor(width * dpr);
    canvas.height = Math.floor(height * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

    cols = Math.ceil(width / pitch) + 1;
    rows = Math.ceil(height / pitch) + 1;
    bits = new Array(cols * rows);

    for (let r = 0; r < rows; r += 1) {
      for (let c = 0; c < cols; c += 1) {
        const seed = Math.sin(c * 12.9898 + r * 78.233) * 43758.5453;
        const frac = seed - Math.floor(seed);
        bits[r * cols + c] = {
          x: c * pitch + 8,
          y: r * pitch + 8,
          colNorm: cols > 1 ? c / (cols - 1) : 0,
          rowNorm: rows > 1 ? r / (rows - 1) : 0,
          phase: frac * Math.PI * 2,
          speed: 0.45 + (frac * 1.4),
          activeChance: frac,
          flash: 0,
        };
      }
    }
  }

  function drawFrame(now) {
    ctx.clearRect(0, 0, width, height);
    const t = now * 0.001;
    const reduced = prefersReducedMotion();

    // Update chapter transition wave
    let wavePos = -1;
    let waveDir = 1;
    let waveStrength = 0;
    if (wave && !reduced) {
      const elapsed = (now - wave.start) / wave.duration;
      if (elapsed >= 1) {
        wave = null;
      } else {
        waveDir = wave.direction;
        wavePos = waveDir >= 0 ? -0.18 + elapsed * 1.36 : 1.18 - elapsed * 1.36;
        waveStrength = Math.sin(elapsed * Math.PI);
      }
    }

    const densityThreshold = chapterIndex === 1 ? 0.72 : chapterIndex === 6 ? 0.76 : 0.84;

    for (let i = 0; i < bits.length; i += 1) {
      const b = bits[i];
      // Keep the center area calmer so foreground typography stays crisp
      const dxCenter = b.colNorm - 0.5;
      const dyCenter = b.rowNorm - 0.48;
      const centerDist = Math.sqrt(dxCenter * dxCenter + dyCenter * dyCenter);
      const vignette = Math.min(1, 0.28 + centerDist * 1.15);

      let level = 0;
      let alphaBoost = 0;

      if (b.activeChance > densityThreshold) {
        const pulse = reduced ? 0.65 : 0.5 + 0.5 * Math.sin(t * b.speed + b.phase);
        if (pulse > 0.86) level = 3;
        else if (pulse > 0.62) level = 2;
        else if (pulse > 0.32) level = 1;
      }

      if (wave) {
        const distWave = Math.abs(b.colNorm - wavePos);
        if (distWave < 0.14) {
          const proximity = 1 - distWave / 0.14;
          const waveLevel = proximity > 0.62 ? 4 : proximity > 0.3 ? 3 : 2;
          if (waveLevel > level) level = waveLevel;
          alphaBoost = Math.max(alphaBoost, proximity * waveStrength * 0.55);
        }
      }

      if (pointer.active && !reduced) {
        const pdx = b.x - pointer.x;
        const pdy = b.y - pointer.y;
        const pDistSq = pdx * pdx + pdy * pdy;
        if (pDistSq < 18225) {
          const prox = 1 - Math.sqrt(pDistSq) / 135;
          const pLevel = prox > 0.65 ? 4 : prox > 0.3 ? 3 : 2;
          if (pLevel > level) level = pLevel;
          alphaBoost = Math.max(alphaBoost, prox * 0.45);
        }
      }

      if (level === 0 && b.activeChance < 0.42) continue;

      ctx.globalAlpha = Math.min(0.95, (level === 0 ? 0.22 : 0.38 * vignette) + alphaBoost);
      ctx.fillStyle = HEAT_COLORS[level];
      ctx.fillRect(b.x, b.y, bitSize, bitSize);
    }

    // Draw Verdict pixel bursts
    if (bursts.length && !reduced) {
      const nextBursts = [];
      for (const p of bursts) {
        const age = (now - p.born) / p.life;
        if (age >= 1) continue;
        p.x += p.vx;
        p.y += p.vy;
        p.vx *= 0.975;
        p.vy *= 0.975;

        ctx.globalAlpha = (1 - age) * 0.85;
        ctx.fillStyle = p.color;
        ctx.fillRect(Math.round(p.x), Math.round(p.y), p.size, p.size);
        nextBursts.push(p);
      }
      bursts = nextBursts;
    }

    ctx.globalAlpha = 1;
  }

  function loop(now) {
    if (!isActive || prefersReducedMotion()) {
      rafId = 0;
      return;
    }
    drawFrame(now);
    rafId = requestAnimationFrame(loop);
  }

  function ensureRunning() {
    if (prefersReducedMotion()) {
      drawFrame(performance.now());
      return;
    }
    if (isActive && !rafId) {
      rafId = requestAnimationFrame(loop);
    }
  }

  function triggerWave(direction = 1) {
    if (prefersReducedMotion()) return;
    wave = {
      start: performance.now(),
      duration: 680,
      direction,
    };
    ensureRunning();
  }

  function triggerBurst() {
    if (prefersReducedMotion()) return;
    const cx = width * 0.5;
    const cy = height * 0.42;
    const palette = ['#FFD166', '#FF4D6D', '#06D6A0', '#FAF8F5'];
    const now = performance.now();

    for (let i = 0; i < 48; i += 1) {
      const angle = (Math.PI * 2 * i) / 48 + (Math.random() - 0.5) * 0.24;
      const speed = 2.2 + Math.random() * 5.4;
      bursts.push({
        x: cx,
        y: cy,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed,
        size: i % 3 === 0 ? 6 : 4,
        color: palette[i % palette.length],
        born: now,
        life: 950 + Math.random() * 550,
      });
    }
    ensureRunning();
  }

  deckEl.addEventListener('pointermove', (e) => {
    const rect = deckEl.getBoundingClientRect();
    pointer.x = e.clientX - rect.left;
    pointer.y = e.clientY - rect.top;
    pointer.active = true;
  }, { passive: true });

  deckEl.addEventListener('pointerleave', () => {
    pointer.active = false;
  }, { passive: true });

  const resizeObserver = new ResizeObserver(() => {
    rebuildGrid();
    drawFrame(performance.now());
  });
  resizeObserver.observe(deckEl);

  document.addEventListener('visibilitychange', () => {
    if (document.hidden) {
      if (rafId) {
        cancelAnimationFrame(rafId);
        rafId = 0;
      }
    } else if (isActive) {
      ensureRunning();
    }
  });

  rebuildGrid();
  ensureRunning();

  return {
    triggerWave,
    triggerBurst,
    setChapter(nextIndex, direction = 1) {
      chapterIndex = nextIndex;
      triggerWave(direction);
      if (nextIndex === 6) {
        triggerBurst();
      }
    },
    setActive(nextActive) {
      isActive = Boolean(nextActive);
      if (isActive) {
        ensureRunning();
      } else if (rafId) {
        cancelAnimationFrame(rafId);
        rafId = 0;
      }
    },
    resize: rebuildGrid,
  };
}
