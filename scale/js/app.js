/* ============================================================
   CONSTANTS
   ============================================================ */
const FRAME_COUNT     = 117;
const FRAME_SPEED     = 2.0;
const REVERSE_ON_EXIT = true;
const IMAGE_SCALE     = 0.85;
const PRELOAD_FIRST   = 10;

// Scroll container dimensions (must match CSS height: 800vh)
// ScrollTrigger fires from scroll=100vh (hero height) to scroll=800vh
// → total range = 700vh
const CONTAINER_VH    = 800;
const TRIGGER_RANGE   = 700; // CONTAINER_VH - viewport height (100vh)

/* ============================================================
   STATE
   ============================================================ */
let lenis; // module-level so debug overlay can reference it
const frames = new Array(FRAME_COUNT).fill(null);
let currentFrame   = 0;
let framesLoaded   = 0;
let sampledBgColor = '#f8f6f3';

/* ============================================================
   DOM REFS
   ============================================================ */
const loader      = document.getElementById('loader');
const loaderFill  = document.getElementById('loader-bar-fill');
const loaderPct   = document.getElementById('loader-percent');
const canvas      = document.getElementById('canvas');
const canvasWrap  = document.getElementById('canvas-wrap');
const ctx         = canvas.getContext('2d');
const marqueeWrap = document.getElementById('marquee-wrap');
const marqueeText = marqueeWrap.querySelector('.marquee-text');
const m1Wrap      = document.getElementById('marquee-1');
const m1Text      = m1Wrap.querySelector('.m1-text');
const m1bWrap     = document.getElementById('marquee-1b');
const m1bInner    = m1bWrap.querySelector('.m1b-inner');
const m2Wrap      = document.getElementById('marquee-2');
const m2Inner     = m2Wrap.querySelector('.m2-inner');
const m3Wrap      = document.getElementById('marquee-3');
const m3Text      = m3Wrap.querySelector('.m3-text');
const scrollCont  = document.getElementById('scroll-container');
const heroSection = document.querySelector('.hero-standalone');

/* ============================================================
   CANVAS RESIZE
   ============================================================ */
function resizeCanvas() {
  const dpr = window.devicePixelRatio || 1;
  canvas.width  = window.innerWidth  * dpr;
  canvas.height = window.innerHeight * dpr;
  ctx.scale(dpr, dpr);
  drawFrame(currentFrame);
}
window.addEventListener('resize', resizeCanvas);

/* ============================================================
   BACKGROUND COLOR SAMPLER
   ============================================================ */
function sampleBgColor(img) {
  const tempCanvas = document.createElement('canvas');
  const tempCtx    = tempCanvas.getContext('2d', { willReadFrequently: true });
  const s = 8;
  tempCanvas.width  = img.naturalWidth;
  tempCanvas.height = img.naturalHeight;
  tempCtx.drawImage(img, 0, 0);

  const corners = [
    [0, 0],
    [img.naturalWidth - s, 0],
    [0, img.naturalHeight - s],
    [img.naturalWidth - s, img.naturalHeight - s],
  ];

  let r = 0, g = 0, b = 0, count = 0;
  corners.forEach(([x, y]) => {
    try {
      const d = tempCtx.getImageData(x, y, s, s).data;
      for (let i = 0; i < d.length; i += 4) {
        r += d[i]; g += d[i + 1]; b += d[i + 2]; count++;
      }
    } catch (e) { /* tainted canvas */ }
  });

  if (count > 0) {
    sampledBgColor = `rgb(${Math.round(r/count)},${Math.round(g/count)},${Math.round(b/count)})`;
  }
}

/* ============================================================
   DRAW FRAME
   ============================================================ */
function drawFrame(index) {
  const img = frames[index];
  if (!img) return;

  const dpr = window.devicePixelRatio || 1;
  const cw = canvas.width  / dpr;
  const ch = canvas.height / dpr;
  const iw = img.naturalWidth;
  const ih = img.naturalHeight;

  const scale = Math.max(cw / iw, ch / ih) * IMAGE_SCALE;
  const dw = iw * scale;
  const dh = ih * scale;
  const dx = (cw - dw) / 2;
  const dy = (ch - dh) / 2;

  ctx.fillStyle = sampledBgColor;
  ctx.fillRect(0, 0, cw, ch);
  ctx.drawImage(img, dx, dy, dw, dh);
}

/* ============================================================
   FRAME PRELOADER
   ============================================================ */
function loadFrame(index) {
  return new Promise((resolve) => {
    const img = new Image();
    const padded = String(index + 1).padStart(4, '0');
    img.src = `frames/frame_${padded}.webp`;
    img.onload = () => {
      frames[index] = img;
      framesLoaded++;
      const pct = Math.round((framesLoaded / FRAME_COUNT) * 100);
      loaderFill.style.width = pct + '%';
      loaderPct.textContent  = pct + '%';
      if (framesLoaded === 1) {
        sampleBgColor(img);
        resizeCanvas();
        drawFrame(0);
      }
      if (index % 20 === 0) sampleBgColor(img);
      resolve();
    };
    img.onerror = () => { framesLoaded++; resolve(); };
  });
}

async function preloadFrames() {
  const phase1 = [];
  for (let i = 0; i < Math.min(PRELOAD_FIRST, FRAME_COUNT); i++) {
    phase1.push(loadFrame(i));
  }
  await Promise.all(phase1);

  const phase2 = [];
  for (let i = PRELOAD_FIRST; i < FRAME_COUNT; i++) {
    phase2.push(loadFrame(i));
  }
  Promise.all(phase2).then(hideLoader);
}

function hideLoader() {
  gsap.to(loader, {
    opacity: 0,
    duration: 0.7,
    ease: 'power2.inOut',
    onComplete: () => {
      loader.style.display = 'none';
      initHeroReveal();
    },
  });
}

/* ============================================================
   LENIS SMOOTH SCROLL
   ============================================================ */
function initLenis() {
  lenis = new Lenis({
    duration: 1.2,
    easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
    smoothWheel: true,
  });
  lenis.on('scroll', ScrollTrigger.update);
  gsap.ticker.add((time) => lenis.raf(time * 1000));
  gsap.ticker.lagSmoothing(0);
}

/* ============================================================
   FRAME → SCROLL BINDING
   ============================================================ */
function initFrameScroll() {
  ScrollTrigger.create({
    trigger: scrollCont,
    start: 'top top',
    end: 'bottom bottom',
    scrub: true,
    onUpdate: (self) => {
      const p = self.progress;
      let frameProgress;

      if (REVERSE_ON_EXIT) {
        frameProgress = p <= 0.5
          ? Math.min(p * FRAME_SPEED * 2, 1)
          : Math.max(0, 1 - (p - 0.5) * FRAME_SPEED * 2);
      } else {
        frameProgress = Math.min(p * FRAME_SPEED, 1);
      }

      const index = Math.min(Math.floor(frameProgress * FRAME_COUNT), FRAME_COUNT - 1);
      if (index !== currentFrame) {
        currentFrame = index;
        requestAnimationFrame(() => drawFrame(currentFrame));
      }
    },
  });
}

/* ============================================================
   HERO TRANSITION — tied to the HERO SECTION, not the scroll container.
   This makes the reveal start from the very first pixel of page scroll
   (not after the hero has fully scrolled away at ~8% of total page).
   Progress 0 = page top, progress 1 = hero bottom at viewport top (100vh scrolled).
   ============================================================ */
function initHeroTransition() {
  // Hero fades as it scrolls — canvas wipe is handled in initMarquee1()
  ScrollTrigger.create({
    trigger: heroSection,
    start: 'top top',
    end: 'bottom top',
    scrub: true,
    onUpdate: (self) => {
      heroSection.style.opacity = Math.max(0, 1 - self.progress * 1.6);
    },
  });
}

/* ============================================================
   MARQUEE 1 + 1b + 2 + 3 — page-level scroll controller
   Uses document.documentElement trigger (full page 0–100%)

   Canvas wipe: delayed to 10% page, complete by 25%

   Marquee-1 (leftward, opacity 0.15, below canvas z:4):
     Phase 1: 3% fade in → 5% full → 20% fade out → 23% gone
     Phase 2: 75% fade in → 78% full → 88% fade out → 90.8% gone

   Marquee-1b (rightward like m2, below canvas z:4, independently timed):
     Phase 1: 3% fade in → 5% full → 20% fade out → 23% gone
     Phase 2: 74% fade in → 77% full → 88% fade out → 90.8% gone

   Marquee-2 (rightward, above canvas z:13):
     Phase 2 only: 74% fade in → 77% full → 88% fade out → 90.8% gone

   Marquee-3 (leftward like m1, above canvas z:12):
     Phase 2 only: 75% fade in → 78% full → 83% fade out → 85.5% gone
   ============================================================ */
function initMarquee1() {
  const html    = document.documentElement;
  const M1_MAX  = 0.15;
  const FADE    = 0.03;
  // m1 + m3 phase windows (page %)
  const P1_IN   = 0.03;  const P1_FULL = 0.05;  const P1_OUT  = 0.20;  const P1_END  = 0.23;
  const P2_IN   = 0.75;  const P2_FULL = 0.78;  const FADE_OUT = 0.88;  const GONE    = 0.908;
  // m1b phase 1 window — starts at 3%/0.0%, shares m1 phase 1 exit
  const P1B_IN  = 0.03;  const P1B_FULL = 0.05;  const P1B_OUT = 0.20;  const P1B_END = 0.23;
  // m2 + m1b phase 2 window — shifted earlier than m1/m3 phase 2
  const M2_P2_IN   = 0.74;  // ~76.3% page observed (Lenis lag offset)
  const M2_P2_FULL = 0.77;
  // m3 has its own fade-out window — gone by 85.5% page
  const M3_FADE_OUT = 0.83;
  const M3_GONE     = 0.855;
  // x travel
  const M1_DIST = 250;   // vw, leftward
  const M2_DIST = 300;   // vw, rightward

  ScrollTrigger.create({
    trigger: html,
    start: 'top top',
    end: 'bottom bottom',
    scrub: true,
    onUpdate: (self) => {
      const p = self.progress;

      // Canvas circle-wipe — delayed to 10% page, complete by 25%
      const wipeP = Math.max(0, Math.min(1, (p - 0.10) / 0.15));
      canvasWrap.style.clipPath = `circle(${wipeP * 75}% at 50% 50%)`;

      // ── Marquee-1 opacity (ghosted 0.15) ───────────────────────────
      let m1Op = 0;
      if      (p >= P1_IN   && p < P1_FULL)  m1Op = (p - P1_IN)  / (P1_FULL - P1_IN)  * M1_MAX;
      else if (p >= P1_FULL && p < P1_OUT)   m1Op = M1_MAX;
      else if (p >= P1_OUT  && p < P1_END)   m1Op = M1_MAX * (1 - (p - P1_OUT) / (P1_END - P1_OUT));
      else if (p >= P2_IN   && p < P2_FULL)  m1Op = (p - P2_IN)  / FADE               * M1_MAX;
      else if (p >= P2_FULL && p < FADE_OUT) m1Op = M1_MAX;
      else if (p >= FADE_OUT && p < GONE)    m1Op = M1_MAX * (1 - (p - FADE_OUT) / (GONE - FADE_OUT));
      m1Wrap.style.opacity = m1Op;

      // ── Marquee-1 x — phase-based reset, leftward ─────────────────
      if (p >= P1_IN && p <= P1_END) {
        const pp = Math.min(1, (p - P1_IN) / (P1_END - P1_IN));
        gsap.set(m1Text, { x: `${100 - pp * M1_DIST}vw` });
      } else if (p >= P2_IN && p <= GONE) {
        const pp = Math.min(1, (p - P2_IN) / (GONE - P2_IN));
        gsap.set(m1Text, { x: `${100 - pp * M1_DIST}vw` });
      }

      // ── Marquee-1b opacity — phase 1 (5–23%) + phase 2 (74%) ──────
      let m1bOp = 0;
      if      (p >= P1B_IN   && p < P1B_FULL)          m1bOp = (p - P1B_IN) / (P1B_FULL - P1B_IN);
      else if (p >= P1B_FULL && p < P1B_OUT)            m1bOp = 1;
      else if (p >= P1B_OUT  && p < P1B_END)            m1bOp = 1 - (p - P1B_OUT) / (P1B_END - P1B_OUT);
      else if (p >= M2_P2_IN   && p < M2_P2_FULL)       m1bOp = (p - M2_P2_IN) / FADE;
      else if (p >= M2_P2_FULL && p < FADE_OUT)          m1bOp = 1;
      else if (p >= FADE_OUT   && p < GONE)              m1bOp = 1 - (p - FADE_OUT) / (GONE - FADE_OUT);
      m1bWrap.style.opacity = m1bOp;

      // ── Marquee-1b x — rightward like m2, phase-based reset ───────
      if (p >= P1B_IN && p <= P1B_END) {
        const pp = Math.min(1, (p - P1B_IN) / (P1B_END - P1B_IN));
        gsap.set(m1bInner, { x: `${-100 + pp * M2_DIST}vw` });
      } else if (p >= M2_P2_IN && p <= GONE) {
        const pp = Math.min(1, (p - M2_P2_IN) / (GONE - M2_P2_IN));
        gsap.set(m1bInner, { x: `${-100 + pp * M2_DIST}vw` });
      }

      // ── Marquee-2 opacity — phase 2 only (shifted to M2_P2_IN) ────
      let m2Op = 0;
      if      (p >= M2_P2_IN   && p < M2_P2_FULL)  m2Op = (p - M2_P2_IN) / FADE;
      else if (p >= M2_P2_FULL && p < FADE_OUT)     m2Op = 1;
      else if (p >= FADE_OUT   && p < GONE)         m2Op = 1 - (p - FADE_OUT) / (GONE - FADE_OUT);
      m2Wrap.style.opacity = m2Op;

      // ── Marquee-2 x — enters from left, moves rightward ───────────
      if (p >= M2_P2_IN && p <= GONE) {
        const pp = Math.min(1, (p - M2_P2_IN) / (GONE - M2_P2_IN));
        gsap.set(m2Inner, { x: `${-100 + pp * M2_DIST}vw` });
      }

      // ── Marquee-3 — phase 2 only, fades out at 85.5% ──────────────
      let m3Op = 0;
      if      (p >= P2_IN      && p < P2_FULL)      m3Op = (p - P2_IN) / FADE;
      else if (p >= P2_FULL    && p < M3_FADE_OUT)  m3Op = 1;
      else if (p >= M3_FADE_OUT && p < M3_GONE)     m3Op = 1 - (p - M3_FADE_OUT) / (M3_GONE - M3_FADE_OUT);
      m3Wrap.style.opacity = m3Op;

      // m3Text x mirrors m1 phase 2 movement (leftward)
      if (p >= P2_IN && p <= M3_GONE) {
        const pp = Math.min(1, (p - P2_IN) / (M3_GONE - P2_IN));
        gsap.set(m3Text, { x: `${100 - pp * M1_DIST}vw` });
      }
    },
  });

  // Set initial off-screen positions
  gsap.set(m1Text,   { x: '100vw' });
  gsap.set(m1bInner, { x: '-100vw' });
  gsap.set(m2Inner,  { x: '-100vw' });
  gsap.set(m3Text,   { x: '100vw' });
}

/* ============================================================
   EXISTING BOTTOM MARQUEE — enters from right, exits left, opacity 0.2
   ============================================================ */
function initMarquee() {
  const showStart = 0.20;
  const showEnd   = 0.68;
  const fade      = 0.04;

  ScrollTrigger.create({
    trigger: scrollCont,
    start: 'top top',
    end: 'bottom bottom',
    scrub: true,
    onUpdate: (self) => {
      const p = self.progress;
      let opacity = 0;
      if (p >= showStart && p < showStart + fade) {
        opacity = (p - showStart) / fade * 0.2;
      } else if (p >= showStart + fade && p < showEnd - fade) {
        opacity = 0.2;
      } else if (p >= showEnd - fade && p <= showEnd) {
        opacity = 0.2 * (1 - (p - (showEnd - fade)) / fade);
      }
      marqueeWrap.style.opacity = opacity;
    },
  });

  gsap.fromTo(marqueeText,
    { x: '80vw' },
    {
      x: '-120vw',
      ease: 'none',
      scrollTrigger: {
        trigger: scrollCont,
        start: 'top top',
        end: 'bottom bottom',
        scrub: true,
      },
    }
  );
}

/* ============================================================
   SECTION ANIMATION SYSTEM
   ============================================================ */
function setupSections() {
  document.querySelectorAll('.scroll-section').forEach((section) => {
    const enterPct = parseFloat(section.dataset.enter);
    const leavePct = parseFloat(section.dataset.leave);
    const enter    = enterPct / 100;
    const leave    = leavePct / 100;
    const persist  = section.dataset.persist === 'true';
    const type     = section.dataset.animation || 'fade-up';

    // Position section top at 70vh below viewport top when scroll = enter
    // (no translateY — section slides naturally into view from below)
    const autoTop = (enter * TRIGGER_RANGE + 70) / CONTAINER_VH * 100;
    const topPct  = section.dataset.top ? parseFloat(section.dataset.top) : autoTop;
    section.style.top = topPct + '%';

    const children = section.querySelectorAll(
      '.section-label, .section-heading, .section-body, ' +
      '.cta-heading, .cta-body, .cta-button'
    );

    // From-state: push children fully below viewport so they slide up into view
    // window.innerHeight ensures the offset exceeds any viewport size
    const offscreen = window.innerHeight + 50;
    const fromVars = type === 'rotate-in'
      ? { y: offscreen, rotation: 2, opacity: 0 }
      : { y: offscreen, opacity: 0 };

    // Pre-set all children to hidden/below-viewport state immediately
    gsap.set(children, fromVars);

    let visible = false;

    ScrollTrigger.create({
      trigger: scrollCont,
      start: 'top top',
      end: 'bottom bottom',
      onUpdate: (self) => {
        const p = self.progress;
        const inRange = p >= enter && p <= leave;

        if (inRange && !visible) {
          visible = true;
          section.style.opacity = '1';
          section.classList.add('is-visible');
          // Animate children in from their pre-set from-state
          if (type === 'rotate-in') {
            gsap.to(children, { y: 0, rotation: 0, opacity: 1, stagger: 0.14, duration: 1.44, ease: 'power3.out', overwrite: 'auto' });
          } else {
            gsap.to(children, { y: 0, opacity: 1, stagger: 0.2, duration: 1.6, ease: 'power3.out', overwrite: 'auto' });
          }
        } else if (!inRange && visible && !persist) {
          visible = false;
          section.style.opacity = '0';
          section.classList.remove('is-visible');
          // Instantly reset so children are ready for re-entry
          gsap.set(children, fromVars);
        }
      },
    });
  });
}

/* ============================================================
   HERO WORD REVEAL (called after loader hides)
   ============================================================ */
function initHeroReveal() {
  const words     = document.querySelectorAll('.hero-word');
  const label     = document.querySelector('.hero-standalone .section-label');
  const tagline   = document.querySelector('.hero-tagline');
  const scrollInd = document.querySelector('.scroll-indicator');

  gsap.set([words, label, tagline, scrollInd], { opacity: 0, y: 30 });
  gsap.to(label,     { opacity: 1, y: 0, duration: 0.7, ease: 'power3.out', delay: 0.05 });
  gsap.to(words,     { opacity: 1, y: 0, duration: 1.0, ease: 'power3.out', stagger: 0.12, delay: 0.15 });
  gsap.to(tagline,   { opacity: 1, y: 0, duration: 0.8, ease: 'power3.out', delay: 0.50 });
  gsap.to(scrollInd, { opacity: 1, y: 0, duration: 0.6, ease: 'power3.out', delay: 0.75 });
}

/* ============================================================
   DEBUG OVERLAY — remove initDebugOverlay() call to hide in production
   ============================================================ */
function initDebugOverlay() {
  const el = document.createElement('div');
  el.style.cssText = [
    'position:fixed', 'bottom:1rem', 'right:1rem', 'z-index:99999',
    'font-family:monospace', 'font-size:0.68rem', 'line-height:1.6',
    'color:#fff', 'background:rgba(0,0,0,0.65)',
    'padding:0.35rem 0.7rem', 'border-radius:3px',
    'pointer-events:none', 'letter-spacing:0.04em',
  ].join(';');
  document.body.appendChild(el);

  let contP = 0;
  ScrollTrigger.create({
    trigger: scrollCont,
    start: 'top top',
    end: 'bottom bottom',
    onUpdate: (self) => { contP = self.progress; },
  });

  function tick() {
    const maxScroll = document.body.scrollHeight - window.innerHeight;
    const pagePct   = maxScroll > 0 ? (window.scrollY / maxScroll * 100).toFixed(1) : '0.0';
    el.textContent  = `page ${pagePct}%  |  container ${(contP * 100).toFixed(1)}%`;
    requestAnimationFrame(tick);
  }
  tick();
}

/* ============================================================
   BOOT
   ============================================================ */
window.addEventListener('DOMContentLoaded', () => {
  gsap.registerPlugin(ScrollTrigger);

  resizeCanvas();
  initLenis();

  // All scroll animations init immediately — none depend on frames
  initHeroTransition();   // hero fade only — canvas wipe is in initMarquee1()
  initFrameScroll();
  initMarquee1();         // page-level: canvas wipe + m1 + m2 opacities + x movement
  initMarquee();          // bottom marquee
  setupSections();

  // initDebugOverlay();

  // Frames load in background; hero word reveal fires when loader hides
  preloadFrames();
});
