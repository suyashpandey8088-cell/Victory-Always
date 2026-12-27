/* ============================================================
   VICTORY ALWAYS ACADEMY — Immersive scroll engine
   GSAP + ScrollTrigger + Lenis + custom SplitText + 3D hooks
   ============================================================ */
(() => {
  'use strict';

  const $ = (s, c = document) => c.querySelector(s);
  const $$ = (s, c = document) => [...c.querySelectorAll(s)];
  const root = document.documentElement;
  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const isMobile = () => window.matchMedia('(max-width: 860px)').matches;
  const finePointer = window.matchMedia('(hover: hover) and (pointer: fine)').matches;

  /* Shared state read by the Three.js module */
  const VA = (window.__va = {
    mouse: { x: 0, y: 0 },
    velocity: 0,
    progress: { hero: 0, journey: 0, courses: 0, potential: 0, wall: 0, finale: 0, contact: 0 }
  });

  /* ----------------------------------------------------------------
     CINEMATIC INTRO
  ---------------------------------------------------------------- */
  const intro = $('#intro');
  const dismissIntro = () => {
    if (!intro || intro.classList.contains('done')) return;
    intro.classList.add('done');
    window.setTimeout(() => { intro.style.display = 'none'; }, 1100);
  };
  if (reducedMotion) { intro && (intro.style.display = 'none'); }
  else {
    window.setTimeout(dismissIntro, 2400);
    // allow skip on first interaction
    const skip = () => dismissIntro();
    ['click', 'wheel', 'keydown', 'touchstart'].forEach((ev) =>
      window.addEventListener(ev, skip, { once: true, passive: true })
    );
  }

  /* ----------------------------------------------------------------
     LENIS smooth scroll
  ---------------------------------------------------------------- */
  let lenis = null;
  if (!reducedMotion && window.Lenis) {
    lenis = new window.Lenis({
      duration: 1.05,
      smoothWheel: true,
      wheelMultiplier: 0.9,
      touchMultiplier: 1.05,
      syncTouch: false
    });
    window.lenis = lenis;
  }

  /* anchor links */
  $$('a[href^="#"]').forEach((anchor) => {
    anchor.addEventListener('click', (event) => {
      const id = anchor.getAttribute('href');
      if (!id || id === '#') return;
      const destination = $(id);
      if (!destination) return;
      event.preventDefault();
      if (lenis) lenis.scrollTo(destination, { offset: -10, duration: 1.2 });
      else destination.scrollIntoView({ behavior: reducedMotion ? 'auto' : 'smooth', block: 'start' });
    });
  });

  /* ----------------------------------------------------------------
     Custom SplitText (chars / words)
  ---------------------------------------------------------------- */
  function splitText(el, type) {
    if (!el || el.dataset.splitDone) return [];
    const text = el.textContent;
    el.dataset.splitDone = '1';
    el.textContent = '';
    el.classList.add('is-split');
    const nodes = [];
    if (type === 'words') {
      text.split(/(\s+)/).forEach((part) => {
        if (part === '') return;
        if (/^\s+$/.test(part)) { el.append(document.createTextNode(' ')); return; }
        const word = document.createElement('span');
        word.className = 'word';
        word.textContent = part;
        el.append(word);
        nodes.push(word);
      });
    } else {
      [...text].forEach((ch) => {
        const span = document.createElement('span');
        span.className = 'char';
        if (ch === ' ') { span.innerHTML = '&nbsp;'; span.style.width = '0.28em'; }
        else span.textContent = ch;
        el.append(span);
        nodes.push(span);
      });
    }
    return nodes;
  }

  /* ----------------------------------------------------------------
     AMBIENT background color system
  ---------------------------------------------------------------- */
  const hexToRgb = (h) => {
    const n = parseInt(h.replace('#', ''), 16);
    return [(n >> 16) & 255, (n >> 8) & 255, n & 255];
  };
  const rgbToHex = ([r, g, b]) =>
    '#' + [r, g, b].map((v) => Math.round(v).toString(16).padStart(2, '0')).join('');
  const lerp = (a, b, t) => a + (b - a) * t;
  const lerpColor = (c1, c2, t) =>
    rgbToHex(hexToRgb(c1).map((v, i) => lerp(v, hexToRgb(c2)[i], t)));

  // Each section: entry ambient → exit ambient (exit = next section's entry)
  const AMBIENT = {
    hero:     { a: '#f4f0e7', b: '#e9e0cf' },
    journey:  { a: '#8a0a14', b: '#5a0a12' },
    courses:  { a: '#ff5a1f', b: '#c4390c' },
    potential:{ a: '#5a0a12', b: '#3a0710' },
    wall:     { a: '#f6d9d9', b: '#eec4c4' },
    finale:   { a: '#36060e', b: '#240409' },
    contact:  { a: '#7a0a14', b: '#5a0a12' }
  };
  // per-section text color (constant; hero lerps separately)
  const FG = {
    hero: null, // lerped
    journey: '#ffffff',
    courses: '#ffffff',
    potential: '#ffffff',
    wall: '#2a1418',
    finale: '#ffffff',
    contact: '#2a1418'
  };
  const ambientEl = $('.ambient-base');
  function setAmbient(colorA, colorB, fg) {
    if (ambientEl) {
      ambientEl.style.setProperty('--bg-a', colorA);
      ambientEl.style.setProperty('--bg-b', colorB);
    }
    if (fg) root.style.setProperty('--fg', fg);
  }

  /* ----------------------------------------------------------------
     NAV + progress UI
  ---------------------------------------------------------------- */
  const header = $('#site-header');
  const currentStep = $('.progress-current');
  const navLinks = $$('.desktop-nav a');
  const stepSections = $$('.step-section, [data-step]');
  let ticking = false;
  function updateUI() {
    const y = window.scrollY;
    const max = Math.max(1, document.documentElement.scrollHeight - window.innerHeight);
    root.style.setProperty('--page-progress', `${Math.min(100, (y / max) * 100)}%`);
    header?.classList.toggle('scrolled', y > 70);
    const focus = window.innerHeight * 0.46;
    let closest = null, dist = Infinity;
    stepSections.forEach((sec) => {
      const r = sec.getBoundingClientRect();
      const d = r.top <= focus && r.bottom >= focus ? 0
        : Math.min(Math.abs(r.top - focus), Math.abs(r.bottom - focus));
      if (d < dist) { dist = d; closest = sec; }
    });
    if (closest) {
      const step = closest.dataset.step;
      if (step && currentStep && currentStep.textContent !== step) currentStep.textContent = step;
      const navId = closest.dataset.nav;
      navLinks.forEach((l) => l.classList.toggle('active', l.dataset.nav === navId));
    }
    ticking = false;
  }
  window.addEventListener('scroll', () => {
    if (!ticking) { ticking = true; requestAnimationFrame(updateUI); }
  }, { passive: true });
  updateUI();

  /* mobile menu */
  const menuButton = $('.menu-toggle');
  const mobileMenu = $('#mobile-menu');
  const menuLinks = $$('a', mobileMenu);
  function setMenu(open) {
    if (!menuButton || !mobileMenu) return;
    menuButton.classList.toggle('open', open);
    menuButton.setAttribute('aria-expanded', String(open));
    mobileMenu.classList.toggle('open', open);
    mobileMenu.setAttribute('aria-hidden', String(!open));
    document.body.classList.toggle('menu-open', open);
    if (open) window.setTimeout(() => menuLinks[0]?.focus(), 400);
  }
  menuButton?.addEventListener('click', () => setMenu(!mobileMenu.classList.contains('open')));
  menuLinks.forEach((l) => l.addEventListener('click', () => setMenu(false)));
  document.addEventListener('keydown', (e) => { if (e.key === 'Escape') setMenu(false); });

  /* ----------------------------------------------------------------
     CUSTOM CURSOR + magnetic
  ---------------------------------------------------------------- */
  if (finePointer && !reducedMotion) {
    document.body.classList.add('has-cursor');
    const cursor = $('.cursor');
    const cursorLabel = $('.cursor span');
    let mx = -100, my = -100, cx = -100, cy = -100;
    const renderCursor = () => {
      cx += (mx - cx) * 0.2;
      cy += (my - cy) * 0.2;
      if (cursor) cursor.style.transform = `translate3d(${cx}px,${cy}px,0) translate(-50%,-50%)`;
      requestAnimationFrame(renderCursor);
    };
    window.addEventListener('pointermove', (e) => {
      mx = e.clientX; my = e.clientY;
      VA.mouse.x = (e.clientX / window.innerWidth) * 2 - 1;
      VA.mouse.y = (e.clientY / window.innerHeight) * 2 - 1;
      cursor?.classList.remove('is-hidden');
    }, { passive: true });
    document.documentElement.addEventListener('mouseleave', () => cursor?.classList.add('is-hidden'));
    renderCursor();

    $$('a, button, [data-cursor], .course-card, .wall-card, .pillar').forEach((el) => {
      el.addEventListener('mouseenter', () => {
        cursorLabel.textContent = el.dataset.cursor || '';
        cursor?.classList.add('is-hover');
      });
      el.addEventListener('mouseleave', () => cursor?.classList.remove('is-hover'));
    });

    $$('.magnetic').forEach((el) => {
      const xTo = gsap.quickTo(el, 'x', { duration: 0.4, ease: 'power3' });
      const yTo = gsap.quickTo(el, 'y', { duration: 0.4, ease: 'power3' });
      el.addEventListener('mousemove', (e) => {
        const r = el.getBoundingClientRect();
        xTo((e.clientX - r.left - r.width / 2) * 0.25);
        yTo((e.clientY - r.top - r.height / 2) * 0.35);
      });
      el.addEventListener('mouseleave', () => { xTo(0); yTo(0); });
    });
  }

  /* ----------------------------------------------------------------
     SCROLL VELOCITY tracking
  ---------------------------------------------------------------- */
  let lastY = window.scrollY;
  let velSmooth = 0;
  const velocityLoop = () => {
    const raw = lenis ? lenis.velocity : (window.scrollY - lastY);
    velSmooth += (raw - velSmooth) * 0.12;
    VA.velocity = velSmooth;
    lastY = window.scrollY;
    requestAnimationFrame(velocityLoop);
  };
  velocityLoop();

  /* ----------------------------------------------------------------
     GSAP / ScrollTrigger engine
  ---------------------------------------------------------------- */
  const canAnimate = !reducedMotion && window.gsap && window.ScrollTrigger;
  if (!canAnimate) {
    root.classList.add('no-motion-engine');
    // still apply base ambient + reveal everything
    setAmbient('#f4f0e7', '#e9e0cf', '#1b1216');
    $$('.reveal').forEach((el) => el.classList.add('in-view'));
  } else {
    const gsap = window.gsap;
    const ScrollTrigger = window.ScrollTrigger;
    gsap.registerPlugin(ScrollTrigger);
    if (lenis) {
      lenis.on('scroll', ScrollTrigger.update);
      gsap.ticker.add((t) => lenis.raf(t * 1000));
      gsap.ticker.lagSmoothing(0);
    }
    buildExperience(gsap, ScrollTrigger);
  }

  function buildExperience(gsap, ScrollTrigger) {
    const mobile = isMobile();

    /* ---- split all marked text ---- */
    const splitTargets = $$('[data-split]');
    splitTargets.forEach((el) => splitText(el, el.dataset.split));

    /* ---- ambient morph per section ---- */
    const ambientOrder = ['hero', 'journey', 'courses', 'potential', 'wall', 'finale', 'contact'];
    ambientOrder.forEach((key, i) => {
      const section = document.querySelector(`[data-nav="${key}"], #${key === 'hero' ? 'home' : key}`)
        || document.getElementById(key === 'hero' ? 'home' : key);
      if (!section) return;
      const entry = AMBIENT[key];
      const exit = AMBIENT[ambientOrder[i + 1]] || AMBIENT[key];
      const fg = FG[key];
      const state = { t: 0 };
      ScrollTrigger.create({
        trigger: section,
        start: 'top bottom',
        end: 'bottom top',
        scrub: true,
        onUpdate: (self) => {
          const t = self.progress;
          setAmbient(
            lerpColor(entry.a, exit.a, t),
            lerpColor(entry.b, exit.b, t),
            key === 'hero' ? lerpColor('#1b1216', '#ffffff', t) : fg
          );
        }
      });
    });
    setAmbient('#f4f0e7', '#e9e0cf', '#1b1216');

    /* ---- reveal utility ---- */
    const revealItems = $$('.reveal');
    if (revealItems.length) {
      const ro = new IntersectionObserver((entries) => {
        entries.forEach((e) => { if (e.isIntersecting) { e.target.classList.add('in-view'); ro.unobserve(e.target); } });
      }, { threshold: 0.12, rootMargin: '0px 0px -6% 0px' });
      revealItems.forEach((el, i) => { el.style.transitionDelay = `${(i % 4) * 70}ms`; ro.observe(el); });
    }

    /* =========================================================
       HERO — pinned, letters separate, emblem floats, ivory→crimson
       ========================================================= */
    const hero = $('.hero');
    const heroChars = $$('.hero-headline .char');
    gsap.set(heroChars, { yPercent: 115, opacity: 0 });
    gsap.set('.hero-lede .word', { yPercent: 60, opacity: 0 });
    gsap.set('.hero-actions', { opacity: 0, y: 30 });
    gsap.set('.hero-emblem, .hero-ribbon, .hero-symbol, .hero-ring, .depth-dot', { opacity: 0 });

    // Intro mark animates during the cinematic intro; hero reveals as intro lifts.
    const heroDelay = reducedMotion ? 0.15 : 2.4;
    if (!reducedMotion) {
      gsap.to('.intro-mark .char', { yPercent: 0, opacity: 1, duration: 0.7, stagger: 0.05, delay: 0.5, ease: 'power4.out' });
      gsap.to('.intro-bar i', { width: '100%', duration: 2.2, delay: 0.3, ease: 'power1.inOut' });
    }

    // hero entrance (after the intro has lifted away)
    const heroEntrance = gsap.timeline({ delay: heroDelay });
    heroEntrance
      .to('.hero-emblem', { opacity: 1, duration: 0.8, ease: 'power2.out' }, 0)
      .to('.hero-ribbon', { opacity: 0.5, duration: 1, ease: 'power2.out' }, 0.1)
      .to('.hero-symbol', { opacity: 0.8, duration: 0.8, stagger: 0.05, ease: 'power2.out' }, 0.2)
      .to('.hero-ring', { opacity: 0.3, duration: 1, stagger: 0.1 }, 0.2)
      .to('.depth-dot', { opacity: 0.4, duration: 0.8, stagger: 0.05 }, 0.3)
      .to(heroChars, { yPercent: 0, opacity: 1, duration: 1, stagger: 0.035, ease: 'power4.out' }, 0.1)
      .to('.hero-lede .word', { yPercent: 0, opacity: 1, duration: 0.8, stagger: 0.05, ease: 'power3.out' }, 0.5)
      .to('.hero-actions', { opacity: 1, y: 0, duration: 0.7, ease: 'power3.out' }, 0.7);

    // pinned scroll: letters scatter, emblem drifts, bg deepens
    const heroTL = gsap.timeline({
      scrollTrigger: {
        trigger: hero, start: 'top top', end: 'bottom top', scrub: 1, pin: true,
        onUpdate: (self) => { VA.progress.hero = self.progress; }
      }
    });
    heroTL
      .to('.hero-headline .char', {
        yPercent: (i) => (i % 2 ? 1 : -1) * (30 + (i % 4) * 16),
        xPercent: (i) => (i % 2 ? 1 : -1) * (i % 3) * 6,
        rotate: (i) => (i % 2 ? 1 : -1) * (i % 5) * 4,
        opacity: 0.15,
        ease: 'none'
      }, 0)
      .to('.hero-copy', { yPercent: -22, ease: 'none' }, 0.05)
      .to('.hero-emblem', { y: -160, rotate: 40, scale: 0.7, opacity: 0, ease: 'none' }, 0.1)
      .to('.hero-ribbon', { yPercent: 30, xPercent: 8, ease: 'none' }, 0)
      .to('.hero-symbol', { y: (i) => (i % 2 ? 1 : -1) * 120, rotate: (i) => (i % 2 ? 40 : -40), ease: 'none' }, 0)
      .to('.hero-ring', { scale: 1.5, opacity: 0, ease: 'none' }, 0.15)
      .to('.hero-stage', { scale: 0.94, ease: 'none' }, 0.2)
      .to('.hero-actions', { opacity: 0, y: -30, ease: 'none' }, 0.25);

    // mouse-responsive 3D parallax on hero elements
    if (finePointer) {
      const emblem = $('.hero-emblem');
      const xE = gsap.quickTo(emblem, 'rotationY', { duration: 0.6, ease: 'power2' });
      const yE = gsap.quickTo(emblem, 'rotationX', { duration: 0.6, ease: 'power2' });
      const rings = $$('.hero-ring');
      const rx = gsap.quickTo(rings, 'rotationY', { duration: 0.8 });
      const ry = gsap.quickTo(rings, 'rotationX', { duration: 0.8 });
      window.addEventListener('pointermove', (e) => {
        const nx = (e.clientX / window.innerWidth) * 2 - 1;
        const ny = (e.clientY / window.innerHeight) * 2 - 1;
        if (emblem) { xE(nx * 25); yE(-ny * 18); }
        if (rings[0]) { rx(nx * 12); ry(-ny * 10); }
      }, { passive: true });
    }

    /* =========================================================
       TRANSITION: giant red circle (hero → journey)
       ========================================================= */
    const tc = $('.transition-circle');
    if (tc) {
      gsap.set(tc, { opacity: 0 });
      const tcChars = $$('.tc-letter .char');
      if (tcChars.length) gsap.set(tcChars, { yPercent: 120, opacity: 0 });
      gsap.timeline({
        scrollTrigger: { trigger: hero, start: 'bottom 78%', end: 'top 22%', scrub: 0.7 }
      })
        .to(tc, { opacity: 1, duration: 0.1, ease: 'none' }, 0)
        .to(tc, { clipPath: 'circle(150% at 50% 50%)', ease: 'none' }, 0)
        .to(tcChars, { yPercent: 0, opacity: 1, stagger: 0.03, duration: 0.3, ease: 'power3.out' }, 0.25)
        .to(tc, { yPercent: -100, opacity: 0, ease: 'none' }, 0.62);
    }

    /* =========================================================
       JOURNEY — 3D staircase + pillars + stats
       ========================================================= */
    const journey = $('.journey');
    const stairSteps = $$('.stair-step');
    const journeyChars = $$('.journey-head h2 .char');
    gsap.set(journeyChars, { yPercent: 110, opacity: 0 });
    gsap.set('.journey-lede .word', { yPercent: 40, opacity: 0 });
    gsap.set(stairSteps, { opacity: 0, y: 60 });
    gsap.set('.pillar', { y: 80, opacity: 0 });

    const jTL = gsap.timeline({
      scrollTrigger: { trigger: journey, start: 'top 75%', end: 'bottom 70%', scrub: 0.8 }
    });
    jTL
      .to(journeyChars, { yPercent: 0, opacity: 1, stagger: 0.04, ease: 'power4.out' }, 0)
      .to('.journey-lede .word', { yPercent: 0, opacity: 1, stagger: 0.04, ease: 'power3.out' }, 0.2)
      .to(stairSteps, { opacity: 1, y: 0, stagger: 0.12, ease: 'power3.out' }, 0.35);

    // staircase camera moves up + steps rise toward viewer (desktop only)
    if (!mobile) {
      const stairTL = gsap.timeline({
        scrollTrigger: { trigger: journey, start: 'top top', end: 'bottom bottom', scrub: 1 }
      });
      stairTL.to('.staircase', { y: -120, rotateX: 8, ease: 'none' }, 0)
        .to('.stair-step', { z: 120, rotateX: 0, ease: 'none' }, 0);
    }

    // pillars stagger in
    gsap.to('.pillar', {
      y: 0, opacity: 1, duration: 0.8, stagger: 0.14, ease: 'power3.out',
      scrollTrigger: { trigger: '.pillars', start: 'top 72%' }
    });

    // floating symbols parallax
    $$('.float-sym').forEach((sym, i) => {
      gsap.to(sym, {
        y: (i % 2 ? 1 : -1) * 90, rotate: (i % 2 ? 30 : -30), ease: 'none',
        scrollTrigger: { trigger: journey, start: 'top bottom', end: 'bottom top', scrub: 1 }
      });
    });

    // stats count-up
    const stats = $$('.stat strong');
    ScrollTrigger.create({
      trigger: '.stat-row', start: 'top 80%', once: true,
      onEnter: () => {
        const values = [
          (p) => `${Math.round(5 * p)}–${Math.round(12 * p)}`,
          (p) => `${Math.round(10 * p)}th`,
          (p) => `${Math.round(12 * p)}th`,
          (p) => `${(4.9 * p).toFixed(1)}+<sup>★</sup>`
        ];
        stats.forEach((stat, i) => {
          const s = { p: 0 };
          gsap.to(s, { p: 1, duration: 1.4, delay: i * 0.1, ease: 'power3.out',
            onUpdate: () => { stat.innerHTML = values[i](s.p); } });
        });
      }
    });

    /* =========================================================
       TRANSITION: flowing ribbon (journey → courses)
       ========================================================= */
    const tr = $('.transition-ribbon');
    if (tr) {
      gsap.set(tr, { opacity: 0 });
      gsap.timeline({
        scrollTrigger: { trigger: journey, start: 'bottom 80%', end: 'top 20%', scrub: 0.7 }
      })
        .to(tr, { opacity: 1, clipPath: 'polygon(0 0, 100% 0, 100% 100%, 0 100%)', ease: 'none' }, 0)
        .to(tr, { xPercent: 100, ease: 'none' }, 0.5);
    }

    /* =========================================================
       COURSES IN MOTION — horizontal, pinned
       ========================================================= */
    const courses = $('.courses');
    const coursesTrack = $('#courses-track');
    const courseCards = $$('.course-card');
    const coursesCurrent = $('.courses-current');
    const coursesFill = $('.courses-counter i b');
    gsap.set('.courses-head h2 .char', { yPercent: 110, opacity: 0 });
    gsap.set('.courses-head p .word', { yPercent: 40, opacity: 0 });

    const cDist = () => Math.max(0, coursesTrack.scrollWidth - window.innerWidth + 80);
    if (!mobile) {
      const cTL = gsap.timeline({
        scrollTrigger: {
          trigger: courses, start: 'top top',
          end: () => `+=${Math.max(window.innerHeight * 2.6, cDist() * 1.35)}`,
          pin: true, scrub: 0.7, invalidateOnRefresh: true,
          onUpdate: (self) => {
            const idx = Math.min(courseCards.length - 1, Math.floor(self.progress * courseCards.length));
            courseCards.forEach((c, i) => c.classList.toggle('is-active', i === idx));
            if (coursesCurrent) coursesCurrent.textContent = String(idx + 1).padStart(2, '0');
            if (coursesFill) coursesFill.style.width = `${((idx + 1) / courseCards.length) * 100}%`;
            VA.progress.courses = self.progress;
          }
        }
      });
      cTL
        .to('.courses-head h2 .char', { yPercent: 0, opacity: 1, stagger: 0.03, ease: 'power4.out' }, 0)
        .to('.courses-head p .word', { yPercent: 0, opacity: 1, stagger: 0.03, ease: 'power3.out' }, 0.15)
        .to(coursesTrack, { x: () => -cDist(), ease: 'none' }, 0.25);

      // cards rotate in 3D + active expands
      courseCards.forEach((card) => {
        gsap.set(card, { rotationY: -8, z: -40 });
        gsap.to(card, {
          rotationY: 0, z: 0, ease: 'none',
          scrollTrigger: { trigger: courses, start: 'top top', end: 'bottom bottom', scrub: 0.8 }
        });
      });
    } else {
      // mobile: simple staggered reveal, native vertical scroll
      gsap.timeline({ scrollTrigger: { trigger: courses, start: 'top 72%' } })
        .to('.courses-head h2 .char', { yPercent: 0, opacity: 1, stagger: 0.03, ease: 'power4.out' })
        .to('.courses-head p .word', { yPercent: 0, opacity: 1, stagger: 0.03, ease: 'power3.out' }, '-=0.5')
        .to(courseCards, { opacity: 1, y: 0, stagger: 0.1, ease: 'power3.out' }, '-=0.3');
      gsap.set(courseCards, { opacity: 0, y: 50 });
    }

    /* =========================================================
       TRANSITION: diagonal wipe / image zoom (courses → potential)
       ========================================================= */
    const tw = $('.transition-wipe');
    if (tw) {
      gsap.set(tw, { opacity: 0 });
      gsap.timeline({
        scrollTrigger: { trigger: courses, start: 'bottom 80%', end: 'top 20%', scrub: 0.7 }
      })
        .to(tw, { opacity: 1, clipPath: 'inset(0 0 0% 0)', ease: 'none' }, 0)
        .to(tw.querySelector('img'), { scale: 1, ease: 'none' }, 0)
        .to(tw, { yPercent: -100, opacity: 0, ease: 'none' }, 0.55);
    }

    /* =========================================================
       POTENTIAL — kinetic typography, pinned
       ========================================================= */
    const potential = $('.potential');
    const powerWords = $$('.power-word');
    powerWords.forEach((w) => gsap.set(w.querySelectorAll('.char'), { yPercent: 120, opacity: 0 }));
    gsap.set('.potential-head .word', { yPercent: 40, opacity: 0 });

    if (!mobile) {
      const pTL = gsap.timeline({
        scrollTrigger: { trigger: potential, start: 'top top', end: '+=320%', pin: true, scrub: 0.85 }
      });
      powerWords.forEach((w, i) => {
        const chars = w.querySelectorAll('.char');
        if (i === 0) {
          pTL.to(chars, { yPercent: 0, opacity: 1, stagger: 0.05, duration: 0.5, ease: 'power4.out' }, i * 0.5);
        } else {
          pTL.fromTo(chars, { yPercent: -120, opacity: 0 },
            { yPercent: 0, opacity: 1, stagger: 0.05, duration: 0.5, ease: 'power4.out' }, i * 0.5);
        }
        pTL.to(chars, { yPercent: -140, opacity: 0, stagger: 0.03, duration: 0.4, ease: 'none' }, i * 0.5 + 0.45);
      });
      pTL.to('.potential-head .word', { yPercent: 0, opacity: 1, stagger: 0.04, ease: 'power3.out' }, 0);
    } else {
      // mobile: sequential reveal, no pinning
      gsap.to('.potential-head .word', { yPercent: 0, opacity: 1, stagger: 0.04, ease: 'power3.out',
        scrollTrigger: { trigger: potential, start: 'top 70%' } });
      powerWords.forEach((w, i) => {
        const chars = w.querySelectorAll('.char');
        gsap.to(chars, { yPercent: 0, opacity: 1, stagger: 0.04, ease: 'power4.out',
          scrollTrigger: { trigger: w, start: 'top 75%' } });
      });
    }
    VA.progress.potential = 0;
    ScrollTrigger.create({
      trigger: potential, start: 'top top', end: 'bottom bottom', scrub: true,
      onUpdate: (self) => { VA.progress.potential = self.progress; }
    });

    // marquee strip — infinite loop, speed modulated by scroll velocity
    const strip = $('.potential-strip');
    let stripTween = null;
    if (strip) {
      stripTween = gsap.to(strip, { x: '-50%', ease: 'none', repeat: -1, duration: 26 });
    }

    /* =========================================================
       TRANSITION: torn paper (potential → wall)
       ========================================================= */
    const ttorn = $('.transition-torn');
    if (ttorn) {
      const spans = $$('.transition-torn span');
      gsap.set(spans[0], { clipPath: 'polygon(0 0, 100% 0, 100% 0, 0 0)' });
      gsap.set(spans[1], { clipPath: 'polygon(0 100%, 100% 100%, 100% 100%, 0 100%)' });
      gsap.set(ttorn, { opacity: 0 });
      gsap.timeline({
        scrollTrigger: { trigger: potential, start: 'bottom 80%', end: 'top 20%', scrub: 0.7 }
      })
        .to(ttorn, { opacity: 1, ease: 'none' }, 0)
        .to(spans[0], { clipPath: 'polygon(0 0, 100% 0, 100% 100%, 0 100%)', ease: 'none' }, 0)
        .to(spans[1], { clipPath: 'polygon(0 0, 100% 0, 100% 100%, 0 100%)', ease: 'none' }, 0.1)
        .to(ttorn, { yPercent: -100, opacity: 0, ease: 'none' }, 0.6);
    }

    /* =========================================================
       VICTORY WALL — collage reveal + parallax
       ========================================================= */
    const wall = $('.wall');
    const wallCards = $$('.wall-card');
    const wallQuotes = $$('.wall-quote');
    const wallChars = $$('.wall-head h2 .char');
    gsap.set(wallChars, { yPercent: 110, opacity: 0 });
    gsap.set('.wall-head p .word', { yPercent: 40, opacity: 0 });
    gsap.set(wallCards, { clipPath: 'inset(0 0 100% 0)', opacity: 0 });
    gsap.set(wallQuotes, { clipPath: 'inset(0 0 100% 0)', scale: 0.8, opacity: 0 });

    const wTL = gsap.timeline({
      scrollTrigger: { trigger: wall, start: 'top 70%', end: 'center 40%', scrub: 0.8 }
    });
    wTL
      .to(wallChars, { yPercent: 0, opacity: 1, stagger: 0.04, ease: 'power4.out' }, 0)
      .to('.wall-head p .word', { yPercent: 0, opacity: 1, stagger: 0.04, ease: 'power3.out' }, 0.15);

    wallCards.forEach((card, i) => {
      gsap.to(card, {
        clipPath: 'inset(0 0 0% 0)', opacity: 1, duration: 0.9, delay: i * 0.08, ease: 'power3.out',
        scrollTrigger: { trigger: wall, start: 'top 65%' }
      });
      // depth parallax (separate property from the reveal)
      const depth = parseFloat(card.dataset.depth) || 0.2;
      gsap.to(card, {
        y: (i % 2 ? 1 : -1) * 120 * depth, ease: 'none',
        scrollTrigger: { trigger: wall, start: 'top bottom', end: 'bottom top', scrub: 1 }
      });
    });
    wallQuotes.forEach((q, i) => {
      gsap.to(q, {
        clipPath: 'inset(0 0 0% 0)', scale: 1, opacity: 1, duration: 0.9, delay: 0.3 + i * 0.12, ease: 'power3.out',
        scrollTrigger: { trigger: wall, start: 'top 60%' }
      });
      gsap.to(q, {
        y: (i % 2 ? 1 : -1) * 70, ease: 'none',
        scrollTrigger: { trigger: wall, start: 'top bottom', end: 'bottom top', scrub: 1.1 }
      });
    });

    /* =========================================================
       TRANSITION: giant letter clip (wall → finale)
       ========================================================= */
    const tlet = $('.transition-letter');
    if (tlet) {
      const letChars = $$('.transition-letter .char');
      gsap.set(tlet, { opacity: 0 });
      if (letChars.length) gsap.set(letChars, { scale: 0.4, opacity: 0 });
      gsap.timeline({
        scrollTrigger: { trigger: wall, start: 'bottom 80%', end: 'top 20%', scrub: 0.7 }
      })
        .to(tlet, { opacity: 1, ease: 'none' }, 0)
        .to(tlet, { clipPath: 'inset(0% 0% 0% 0%)', ease: 'none' }, 0)
        .to(letChars, { scale: 1, opacity: 1, duration: 0.3, ease: 'power3.out' }, 0.2)
        .to(tlet, { clipPath: 'inset(50% 0 50% 0)', opacity: 0, ease: 'none' }, 0.6);
    }

    /* =========================================================
       FINALE — pinned, expanding typography
       ========================================================= */
    const finale = $('.finale');
    const finaleChars = $$('.finale-headline .char');
    gsap.set(finaleChars, { yPercent: 120, opacity: 0 });
    gsap.set('.finale-copy .eyebrow .word', { yPercent: 40, opacity: 0 });
    gsap.set('.finale-cta', { opacity: 0, y: 40, scale: 0.8 });
    gsap.set('.finale-logo', { opacity: 0, scale: 0.6 });
    gsap.set('.ff-sym', { opacity: 0, scale: 0 });

    const fTL = gsap.timeline({
      scrollTrigger: { trigger: finale, start: 'top top', end: '+=240%', pin: true, scrub: 0.85 }
    });
    fTL
      .to('.finale-copy .eyebrow .word', { yPercent: 0, opacity: 1, stagger: 0.04, ease: 'power3.out' }, 0)
      .to(finaleChars, { yPercent: 0, opacity: 1, stagger: 0.04, duration: 0.7, ease: 'power4.out' }, 0.1)
      .to('.ff-sym', { opacity: 0.5, scale: 1, stagger: 0.06, ease: 'power2.out' }, 0.3)
      .to('.finale-logo', { opacity: 0.16, scale: 1, ease: 'power2.out' }, 0.3)
      .to('.finale-headline .char', { scale: 1.18, ease: 'none' }, 0.6)
      .to('.finale-cta', { opacity: 1, y: 0, scale: 1, ease: 'power3.out' }, 0.7)
      .to('.finale-headline .char', { scale: 1.3, yPercent: -8, ease: 'none' }, 0.85);
    VA.progress.finale = 0;
    ScrollTrigger.create({
      trigger: finale, start: 'top top', end: 'bottom bottom', scrub: true,
      onUpdate: (self) => { VA.progress.finale = self.progress; }
    });

    // floating symbols drift + converge
    $$('.ff-sym').forEach((sym, i) => {
      gsap.to(sym, {
        y: (i % 2 ? 1 : -1) * 60, x: (i % 2 ? 1 : -1) * 40, ease: 'none',
        scrollTrigger: { trigger: finale, start: 'top bottom', end: 'bottom top', scrub: 1 }
      });
    });

    /* =========================================================
       CONTACT — reveal
       ========================================================= */
    const contact = $('.contact');
    const contactChars = $$('.contact-heading h2 .char');
    gsap.set(contactChars, { yPercent: 110, opacity: 0 });
    gsap.set('.contact-note .word', { yPercent: 40, opacity: 0 });
    gsap.set('.contact-card', { y: 60, opacity: 0 });

    gsap.timeline({ scrollTrigger: { trigger: contact, start: 'top 70%', scrub: 0.7 } })
      .to(contactChars, { yPercent: 0, opacity: 1, stagger: 0.04, ease: 'power4.out' }, 0)
      .to('.contact-card', { y: 0, opacity: 1, ease: 'power3.out' }, 0.15)
      .to('.contact-note .word', { yPercent: 0, opacity: 1, stagger: 0.03, ease: 'power3.out' }, 0.25);

    /* =========================================================
       SCROLL VELOCITY reactions (subtle, readability-preserving)
       ========================================================= */
    // headlines briefly stretch on fast scroll
    gsap.ticker.add(() => {
      const boost = Math.min(Math.abs(VA.velocity) * 0.0009, 0.06);
      root.style.setProperty('--stretch', (1 + boost).toFixed(3));
    });
    // marquee accelerates on fast scroll, settles when slow
    if (stripTween) {
      gsap.ticker.add(() => {
        const boost = Math.min(Math.abs(VA.velocity) * 0.012, 1.6);
        stripTween.timeScale(1 + boost);
      });
    }
    // ambient wash rotates & breathes with scroll velocity
    const wash = $('.ambient-wash');
    if (wash) {
      gsap.ticker.add(() => {
        const boost = Math.min(Math.abs(VA.velocity) * 0.004, 0.5);
        gsap.set(wash, { rotate: VA.velocity * 0.015, scale: 1 + boost });
      });
    }

    /* refresh after fonts load */
    if (document.fonts?.ready) document.fonts.ready.then(() => ScrollTrigger.refresh());
    window.addEventListener('load', () => ScrollTrigger.refresh(), { once: true });
    window.addEventListener('resize', () => ScrollTrigger.refresh());
  }
})();
