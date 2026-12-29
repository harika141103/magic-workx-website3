'use strict';

// Progressive enhancement. No animation library, no perpetual frame loop.
(() => {
  const root = document.documentElement;
  const preference = window.matchMedia('(prefers-reduced-motion: reduce)');
  const finePointer = window.matchMedia('(hover: hover) and (pointer: fine)');
  const heroFrame = document.querySelector('.hero-image-frame');
  const portfolio = document.querySelector('#portfolio-grid');
  const timeline = document.querySelector('.process-grid');
  const targets = [...document.querySelectorAll(
    '.section-heading, .group-heading, .service-card, .project, .about-visual, .about-copy, .process-grid li, .contact-copy, .enquiry'
  )];
  let observer = null;
  let timelineObserver = null;
  let pointerFrame = 0;
  let pendingPoint = null;
  let frameBounds = null;
  let started = false;

  function reveal(item) {
    if (!item.classList.contains('motion-pending')) return;
    item.classList.remove('motion-pending');
    item.classList.add('motion-in');
    observer?.unobserve(item);
  }

  function revealFocus(event) {
    const item = event.target.closest('.motion-pending');
    if (item) reveal(item);
  }

  function resetParallax() {
    pendingPoint = null;
    frameBounds = null;
    if (pointerFrame) cancelAnimationFrame(pointerFrame);
    pointerFrame = 0;
    heroFrame.style.removeProperty('--image-x');
    heroFrame.style.removeProperty('--image-y');
  }

  function moveVisual(event) {
    if (preference.matches || !finePointer.matches || !started || event.pointerType === 'touch') return;
    // Measure once per pointer entry; write at most once per rendering frame.
    if (!frameBounds) frameBounds = heroFrame.getBoundingClientRect();
    pendingPoint = {x: event.clientX, y: event.clientY};
    if (pointerFrame) return;
    pointerFrame = requestAnimationFrame(() => {
      pointerFrame = 0;
      if (!pendingPoint || !frameBounds) return;
      const nx = Math.max(-.5, Math.min(.5, (pendingPoint.x-frameBounds.left)/frameBounds.width-.5));
      const ny = Math.max(-.5, Math.min(.5, (pendingPoint.y-frameBounds.top)/frameBounds.height-.5));
      heroFrame.style.setProperty('--image-x', (-nx*14).toFixed(2)+'px');
      heroFrame.style.setProperty('--image-y', (-ny*14).toFixed(2)+'px');
    });
  }

  function enable() {
    if (preference.matches || started) return;
    started = true;
    root.classList.add('motion-ready');
    if ('IntersectionObserver' in window) {
      observer = new IntersectionObserver(entries => {
        for (const entry of entries) if (entry.isIntersecting) reveal(entry.target);
      }, {rootMargin:'0px 0px 45px 0px', threshold:.035});
      targets.forEach((item,index) => {
        // Only elements below the first viewport are staged. Their layout is never removed.
        item.style.setProperty('--motion-delay', String((index%3)*65)+'ms');
        if (item.getBoundingClientRect().top > window.innerHeight + 30) {
          item.classList.add('motion-pending');
          observer.observe(item);
        }
      });
      timelineObserver = new IntersectionObserver(entries => {
        if (entries.some(entry => entry.isIntersecting)) {
          timeline.classList.add('timeline-visible');
          timelineObserver.disconnect();
        }
      }, {threshold:.12});
      timelineObserver.observe(timeline);
    } else {
      timeline.classList.add('timeline-visible');
    }
  }

  function disable() {
    started = false;
    root.classList.remove('motion-ready');
    observer?.disconnect();
    timelineObserver?.disconnect();
    targets.forEach(item => {
      item.classList.remove('motion-pending','motion-in','filter-enter');
      item.style.removeProperty('--motion-delay');
    });
    timeline.classList.add('timeline-visible');
    resetParallax();
  }

  document.addEventListener('focusin', revealFocus);
  heroFrame.addEventListener('pointermove', moveVisual, {passive:true});
  heroFrame.addEventListener('pointerleave', resetParallax, {passive:true});
  window.addEventListener('scroll', () => { frameBounds = null; }, {passive:true});
  window.addEventListener('resize', resetParallax, {passive:true});
  finePointer.addEventListener('change', resetParallax);
  preference.addEventListener('change', () => preference.matches ? disable() : enable());
  portfolio.addEventListener('conceptfilter', () => {
    if (!started || preference.matches) return;
    portfolio.querySelectorAll('.project:not([hidden])').forEach(item => {
      reveal(item);
      item.classList.remove('filter-enter');
      // Restart next animation frame; no forced style/layout read.
      requestAnimationFrame(() => { if (started && !item.hidden) item.classList.add('filter-enter'); });
    });
  });
  enable();
})();
