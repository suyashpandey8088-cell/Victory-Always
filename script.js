/* ============================================================
   VICTORY ALWAYS ACADEMY
   Cinematic camera-movement scroll engine
   Natural native scroll · refined timing · layered depth
   ============================================================ */
(() => {
  'use strict';

  const $ = (s, c = document) => c.querySelector(s);
  const $$ = (s, c = document) => [...c.querySelectorAll(s)];
  const root = document.documentElement;
  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const isMobile = () => window.matchMedia('(max-width: 860px)').matches;
  const finePointer = window.matchMedia('(hover: hover) and (pointer: fine)').matches;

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
    window.setTimeout(dismissIntro, 2200);
    const skip = () => dismissIntro();
    ['click', 'wheel', 'keydown', 'touchstart'].forEach((ev) =>
      window.addEventListener(ev, skip, { once: true, passive: true })
    );
  }

  /* ----------------------------------------------------------------
     LENIS — smooth, natural, non-hijacking scroll
  ---------------------------------------------------------------- */
  let lenis = null;
  if (!reducedMotion && window.Lenis) {
    lenis = new window.Lenis({
      duration: 1.15,
      smoothWheel: true,
      wheelMultiplier: 1,
      touchMultiplier: 1.1,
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
    el.dataset.splitDone = '1';
    const childNodes = [...el.childNodes];
    el.textContent = '';
    el.classList.add('is-split');
    const nodes = [];
    const pushText = (text) => {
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
          if (ch === '\n') { el.append(document.createElement('br')); return; }
          const span = document.createElement('span');
          span.className = 'char';
          if (ch === ' ') { span.innerHTML = '&nbsp;'; span.style.width = '0.28em'; }
          else span.textContent = ch;
          el.append(span);
          nodes.push(span);
        });
      }
    };
    childNodes.forEach((node) => {
      if (node.nodeType === 1 && node.tagName === 'BR') el.append(document.createElement('br'));
      else pushText(node.textContent);
    });
    return nodes;
  }

  /* ----------------------------------------------------------------
     NAV + progress UI
  ---------------------------------------------------------------- */
  const header = $('#site-header');
  const currentStep = $('.progress-current');
  const navLinks = $$('.desktop-nav a');
  const stepSections = $$('[data-step]');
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
      cx += (mx - cx) * 0.18;
      cy += (my - cy) * 0.18;
      if (cursor) cursor.style.transform = `translate3d(${cx}px,${cy}px,0) translate(-50%,-50%)`;
      requestAnimationFrame(renderCursor);
    };
    window.addEventListener('pointermove', (e) => {
      mx = e.clientX; my = e.clientY;
      cursor?.classList.remove('is-hidden');
    }, { passive: true });
    document.documentElement.addEventListener('mouseleave', () => cursor?.classList.add('is-hidden'));
    renderCursor();

    $$('a, button, [data-cursor]').forEach((el) => {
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
     GSAP / ScrollTrigger engine
  ---------------------------------------------------------------- */
  const canAnimate = !reducedMotion && window.gsap && window.ScrollTrigger;
  if (!canAnimate) {
    root.classList.add('no-motion-engine');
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
    $$('[data-split]').forEach((el) => splitText(el, el.dataset.split));

    /* ---- reveal utility (text + elements) ---- */
    const revealItems = $$('.reveal, [data-reveal]');
    if (revealItems.length) {
      const ro = new IntersectionObserver((entries) => {
        entries.forEach((e) => { if (e.isIntersecting) { e.target.classList.add('in-view'); ro.unobserve(e.target); } });
      }, { threshold: 0.15, rootMargin: '0px 0px -8% 0px' });
      revealItems.forEach((el, i) => { el.style.transitionDelay = `${(i % 4) * 80}ms`; ro.observe(el); });
    }

    /* =========================================================
       HERO — cinematic camera dolly (no pinning)
       ========================================================= */
    const heroChars = $$('.hero-headline .char');
    const introMarkChars = $$('.intro-mark .char');
    gsap.set(heroChars, { yPercent: 115, opacity: 0 });
    gsap.set('.hero-lede .word', { yPercent: 60, opacity: 0 });
    gsap.set('.hero-actions', { opacity: 0, y: 24 });

    // intro mark animates during the intro
    if (!reducedMotion) {
      gsap.set(introMarkChars, { yPercent: 115, opacity: 0 });
      gsap.to(introMarkChars, { yPercent: 0, opacity: 1, duration: 0.7, stagger: 0.05, delay: 0.5, ease: 'power4.out' });
      gsap.to('.intro-bar i', { width: '100%', duration: 2, delay: 0.3, ease: 'power1.inOut' });
    }

    // hero entrance as the intro lifts
    const heroDelay = reducedMotion ? 0.15 : 2.2;
    const heroEntrance = gsap.timeline({ delay: heroDelay });
    heroEntrance
      .to(heroChars, { yPercent: 0, opacity: 1, duration: 1, stagger: 0.04, ease: 'power4.out' }, 0)
      .to('.hero-lede .word', { yPercent: 0, opacity: 1, duration: 0.8, stagger: 0.05, ease: 'power3.out' }, 0.4)
      .to('.hero-actions', { opacity: 1, y: 0, duration: 0.7, ease: 'power3.out' }, 0.6);

    // camera dolly as the hero scrolls away
    gsap.timeline({
      scrollTrigger: { trigger: '.hero', start: 'top top', end: 'bottom top', scrub: true }
    })
      .to('.hero-media img', { scale: 1.08, ease: 'none' }, 0)
      .to('.hero-copy', { yPercent: -20, ease: 'none' }, 0)
      .to('.hero-emblem', { yPercent: -6, ease: 'none' }, 0)
      .to('.hero-media-shade', { opacity: 0.35, ease: 'none' }, 0)
      .to('.hero-bottom', { opacity: 0, yPercent: -40, ease: 'none' }, 0.15);

    /* =========================================================
       ACADEMY STORY — layered depth + text reveals
       ========================================================= */
    const storyChars = $$('.story-copy h2 .char');
    gsap.set(storyChars, { yPercent: 110, opacity: 0 });
    gsap.set('.story-lede .word', { yPercent: 40, opacity: 0 });
    gsap.set('.story-pillars .pillar', { opacity: 0, y: 30 });

    gsap.timeline({ scrollTrigger: { trigger: '.story', start: 'top 72%' } })
      .to(storyChars, { yPercent: 0, opacity: 1, stagger: 0.04, duration: 0.9, ease: 'power4.out' }, 0)
      .to('.story-lede .word', { yPercent: 0, opacity: 1, stagger: 0.04, duration: 0.7, ease: 'power3.out' }, 0.2)
      .to('.story-pillars .pillar', { opacity: 1, y: 0, stagger: 0.12, duration: 0.7, ease: 'power3.out' }, 0.4);

    // layered parallax — foreground and background move at different speeds
    $$('[data-parallax]').forEach((el) => {
      const speed = parseFloat(el.dataset.parallax) || 0.1;
      gsap.to(el, {
        yPercent: -speed * 100, ease: 'none',
        scrollTrigger: { trigger: '.story', start: 'top bottom', end: 'bottom top', scrub: true }
      });
    });

    /* =========================================================
       LEARNING EXPERIENCE — sequential path reveals
       ========================================================= */
    const learningChars = $$('.learning-head h2 .char');
    gsap.set(learningChars, { yPercent: 110, opacity: 0 });
    gsap.set('.learning-lede .word', { yPercent: 40, opacity: 0 });
    gsap.set('.path-item', { opacity: 0, y: 36 });

    gsap.timeline({ scrollTrigger: { trigger: '.learning', start: 'top 70%' } })
      .to(learningChars, { yPercent: 0, opacity: 1, stagger: 0.04, duration: 0.9, ease: 'power4.out' }, 0)
      .to('.learning-lede .word', { yPercent: 0, opacity: 1, stagger: 0.04, duration: 0.7, ease: 'power3.out' }, 0.2);

    $$('.path-item').forEach((item, i) => {
      gsap.to(item, {
        opacity: 1, y: 0, duration: 0.8, ease: 'power3.out',
        scrollTrigger: { trigger: item, start: 'top 82%' }
      });
      // subtle parallax on the number
      gsap.to(item.querySelector('.path-num'), {
        yPercent: -12, ease: 'none',
        scrollTrigger: { trigger: item, start: 'top bottom', end: 'bottom top', scrub: true }
      });
    });

    /* =========================================================
       COURSES — vertical stack, staggered reveal + settle
       ========================================================= */
    const coursesChars = $$('.courses-head h2 .char');
    gsap.set(coursesChars, { yPercent: 110, opacity: 0 });
    gsap.set('.courses-lede .word', { yPercent: 40, opacity: 0 });
    gsap.set('.course-card', { opacity: 0, y: 44 });

    gsap.timeline({ scrollTrigger: { trigger: '.courses', start: 'top 72%' } })
      .to(coursesChars, { yPercent: 0, opacity: 1, stagger: 0.04, duration: 0.9, ease: 'power4.out' }, 0)
      .to('.courses-lede .word', { yPercent: 0, opacity: 1, stagger: 0.04, duration: 0.7, ease: 'power3.out' }, 0.2);

    $$('.course-card').forEach((card, i) => {
      gsap.to(card, {
        opacity: 1, y: 0, duration: 0.8, delay: i * 0.07, ease: 'power3.out',
        scrollTrigger: { trigger: '.courses-stack', start: 'top 78%' }
      });
      // subtle scale-settle as the section scrolls through
      gsap.fromTo(card, { scale: 0.98 }, {
        scale: 1, ease: 'none',
        scrollTrigger: { trigger: card, start: 'top 88%', end: 'top 50%', scrub: true }
      });
    });

    /* =========================================================
       ACHIEVEMENTS — masked reveals + stats + subtle parallax
       ========================================================= */
    const achChars = $$('.achievements-head h2 .char');
    gsap.set(achChars, { yPercent: 110, opacity: 0 });
    gsap.set('.ap-photo', { clipPath: 'inset(100% 0 0 0)' });

    gsap.timeline({ scrollTrigger: { trigger: '.achievements', start: 'top 72%' } })
      .to(achChars, { yPercent: 0, opacity: 1, stagger: 0.04, duration: 0.9, ease: 'power4.out' }, 0);

    $$('.ap-photo').forEach((photo, i) => {
      gsap.to(photo, {
        clipPath: 'inset(0% 0 0 0)', duration: 1, delay: i * 0.12, ease: 'power3.out',
        scrollTrigger: { trigger: '.achievements-photos', start: 'top 78%' }
      });
      gsap.to(photo, {
        yPercent: (i % 2 ? 1 : -1) * 6, ease: 'none',
        scrollTrigger: { trigger: '.achievements', start: 'top bottom', end: 'bottom top', scrub: true }
      });
    });

    // stats count-up
    const stats = $$('.stat strong');
    ScrollTrigger.create({
      trigger: '.achievements-stats', start: 'top 80%', once: true,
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
       GALLERY — scale reveals + hover
       ========================================================= */
    const galleryChars = $$('.gallery-head h2 .char');
    gsap.set(galleryChars, { yPercent: 110, opacity: 0 });
    gsap.set('.gallery-lede .word', { yPercent: 40, opacity: 0 });
    gsap.set('.g-item', { opacity: 0, scale: 0.92 });

    gsap.timeline({ scrollTrigger: { trigger: '.gallery', start: 'top 72%' } })
      .to(galleryChars, { yPercent: 0, opacity: 1, stagger: 0.04, duration: 0.9, ease: 'power4.out' }, 0)
      .to('.gallery-lede .word', { yPercent: 0, opacity: 1, stagger: 0.04, duration: 0.7, ease: 'power3.out' }, 0.2);

    $$('.g-item').forEach((item, i) => {
      gsap.to(item, {
        opacity: 1, scale: 1, duration: 0.9, delay: (i % 4) * 0.08, ease: 'power3.out',
        scrollTrigger: { trigger: item, start: 'top 88%' }
      });
    });

    /* =========================================================
       CONTACT — reveal
       ========================================================= */
    const contactChars = $$('.contact-heading h2 .char');
    gsap.set(contactChars, { yPercent: 110, opacity: 0 });
    gsap.set('.contact-lede .word', { yPercent: 40, opacity: 0 });
    gsap.set('.contact-card', { opacity: 0, y: 44 });

    gsap.timeline({ scrollTrigger: { trigger: '.contact', start: 'top 72%' } })
      .to(contactChars, { yPercent: 0, opacity: 1, stagger: 0.04, duration: 0.9, ease: 'power4.out' }, 0)
      .to('.contact-card', { opacity: 1, y: 0, duration: 0.9, ease: 'power3.out' }, 0.2)
      .to('.contact-lede .word', { yPercent: 0, opacity: 1, stagger: 0.04, duration: 0.7, ease: 'power3.out' }, 0.35);

    /* refresh after fonts load */
    if (document.fonts?.ready) document.fonts.ready.then(() => ScrollTrigger.refresh());
    window.addEventListener('load', () => ScrollTrigger.refresh(), { once: true });
    window.addEventListener('resize', () => ScrollTrigger.refresh());
  }
})();
