gsap.registerPlugin(ScrollTrigger);

/* ---------- smooth scroll (Lenis) ---------- */
const lenis = new Lenis({ duration: 1.25, easing: t => Math.min(1, 1.001 - Math.pow(2, -10 * t)), smoothWheel: true });
lenis.on('scroll', ScrollTrigger.update);
gsap.ticker.add(t => lenis.raf(t * 1000));
gsap.ticker.lagSmoothing(0);
document.querySelectorAll('a[href^="#"]').forEach(a => a.addEventListener('click', e => {
  const id = a.getAttribute('href'); const el = document.querySelector(id);
  if (el) { e.preventDefault(); lenis.scrollTo(el, { offset: id === '#simulacao' ? 0 : 0, duration: 1.8 }); }
}));

const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
const desktop = () => innerWidth > 860;
const E = { out: 'expo.out', soft: 'power3.out', back: 'back.out(1.8)' };

/* progress bar + nav */
gsap.to('.progress i', { scaleX: 1, ease: 'none', scrollTrigger: { start: 0, end: 'max', scrub: 0.3 } });
gsap.set('#nav', { xPercent: -50, yPercent: -170 });
ScrollTrigger.create({ start: () => innerHeight * 0.55, end: 'max', onToggle: s => gsap.to('#nav', { yPercent: s.isActive ? 0 : -170, duration: .8, ease: s.isActive ? E.out : 'power3.in' }) });

if (!reduce) {
  /* ---------- HERO intro ---------- */
  const tl = gsap.timeline({ defaults: { ease: E.out } });
  gsap.set('.hero .ln > *', { yPercent: 115 });
  gsap.set('.hero__green', { scaleY: 0, transformOrigin: 'top' });
  gsap.set(['.hero__clouds', '.hero__logo-s', '.hero__logo'], { opacity: 0 });
  gsap.set('.hero__kit', { xPercent: -14, opacity: 0, scale: .94, transformOrigin: '50% 100%' });
  gsap.set('.hero__swirl', { opacity: 0, scale: .6, rotate: -40 });
  gsap.set('.hero__circle', { opacity: 0, scale: .5 });
  gsap.set('.hero__sun', { opacity: 0, y: 160, scale: .4 });
  gsap.set('.hero__scene', { opacity: 0, y: 140, clipPath: 'inset(100% 0 0 0)' });

  tl.to('.hero__green', { scaleY: 1, duration: 1.2 }, 0)
    .to('.hero__clouds', { opacity: 1, x: 0, duration: 1.6 }, .3)
    .to('.hero__swirl', { opacity: 1, scale: 1, rotate: 0, duration: 1.8 }, .3)
    .to('.hero__circle', { opacity: 1, scale: 1, duration: 1.6 }, .4)
    .to('.hero__kit', { xPercent: 0, opacity: 1, scale: 1, duration: 1.5 }, .5)
    .to('.hero__sun', { opacity: 1, y: 0, scale: 1, duration: 1.6, ease: E.back }, .8)
    .to('.hero__logo-s', { opacity: 1, duration: 1 }, 1)
    .to('.hero__logo', { opacity: 1, duration: 1 }, .9)
    .to('.hero h1 .ln > *', { yPercent: 0, duration: 1.3, stagger: .12 }, 1)
    .to('.hero p .ln > *', { yPercent: 0, duration: 1.2, stagger: .1 }, 1.3)
    .to('.hero__scene', { opacity: 1, y: 0, clipPath: 'inset(0% 0 0 0)', duration: 1.6 }, 1.1);

  /* continuous life */
  gsap.to('.hero__swirl', { rotate: 360, duration: 90, ease: 'none', repeat: -1 });
  gsap.to('.hero__sun', { rotate: 360, duration: 40, ease: 'none', repeat: -1 });
  gsap.to('.hero__clouds', { x: 40, duration: 9, ease: 'sine.inOut', yoyo: true, repeat: -1 });

  /* kit: flutuação suave + inclinação 3D */
  gsap.set('.hero__float', { transformPerspective: 1200 });
  gsap.to('.hero__float', { y: -14, rotation: .6, duration: 4.2, ease: 'sine.inOut', yoyo: true, repeat: -1 });
  gsap.to('.hero__shadow', { scaleX: .93, opacity: .75, duration: 4.2, ease: 'sine.inOut', yoyo: true, repeat: -1 });
  gsap.set(['.hero__glow', '.hero__rays'], { opacity: 0 });
  gsap.to('.hero__glow', { opacity: 1, duration: 2.5, delay: 1.2 });
  gsap.to('.hero__rays', { opacity: .5, duration: 3, delay: 1 });

  /* hero scroll parallax */
  const hs = { trigger: '.hero', start: 'top top', end: 'bottom top', scrub: true };
  gsap.to('.hero__kit', { y: -60, scrollTrigger: hs });
  gsap.to('.hero__swirl', { y: 120, scrollTrigger: hs });
  gsap.to('.hero__scene', { y: -70, scrollTrigger: hs });
  gsap.to('.hero__txt', { y: 80, opacity: .2, scrollTrigger: hs });
  gsap.to('.hero__circle', { y: -50, scale: 1.1, scrollTrigger: hs });
  gsap.to('.hero__sun', { y: -110, scrollTrigger: hs });

  /* mouse parallax (desktop) */
  if (desktop() && matchMedia('(pointer:fine)').matches) {
    const layers = [['.hero__kit', 14], ['.hero__swirl', -22], ['.hero__scene', 18], ['.hero__sun', -30], ['.hero__clouds', 10], ['.hero__txt', 8]]
      .map(([s, k]) => ({ x: gsap.quickTo(s, 'x', { duration: 1.2, ease: 'power3.out' }), y: gsap.quickTo(s, 'yPercent', { duration: 1.2, ease: 'power3.out' }), k }));
    const tiltY = gsap.quickTo('.hero__float', 'rotationY', { duration: 1.2, ease: 'power3.out' }), tiltX = gsap.quickTo('.hero__float', 'rotationX', { duration: 1.2, ease: 'power3.out' });
    document.querySelector('.hero').addEventListener('mousemove', e => {
      const nx = e.clientX / innerWidth - .5, ny = e.clientY / innerHeight - .5;
      layers.forEach(l => { l.x(nx * l.k * 2); l.y(ny * l.k * .25); });
      tiltY(nx * 7); tiltX(-ny * 5);
    });
  }

  /* ---------- generic line reveals ---------- */
  const reveal = (scope, trig, opts = {}) => {
    const el = document.querySelector(scope); if (!el) return;
    const lines = el.querySelectorAll('.ln > *');
    gsap.set(lines, { yPercent: 115 });
    gsap.to(lines, { yPercent: 0, duration: 1.2, stagger: .1, ease: E.out, scrollTrigger: { trigger: trig || el, start: 'top 82%', ...opts } });
  };

  /* ---------- COMO FUNCIONA ---------- */
  reveal('.como__txt .ln-h', '.como__txt');
  gsap.set('.como__txt p .ln > *', { yPercent: 115 });
  gsap.to('.como__txt p .ln > *', { yPercent: 0, duration: 1.2, stagger: .12, delay: .2, ease: E.out, scrollTrigger: { trigger: '.como__txt', start: 'top 82%' } });
  gsap.from('.como__build', { xPercent: -30, opacity: 0, duration: 1.8, ease: E.out, scrollTrigger: { trigger: '.como', start: 'top 70%' } });
  gsap.from('.como__grid', { opacity: 0, x: -80, duration: 2, ease: E.soft, scrollTrigger: { trigger: '.como', start: 'top 80%' } });
  gsap.from('.como__plus', { scale: 0, rotate: -45, opacity: 0, duration: 1.2, ease: E.back, stagger: .12, scrollTrigger: { trigger: '.como', start: 'top 60%' } });
  document.querySelectorAll('.como__plus').forEach((p, i) => {
    gsap.to(p, { y: i % 2 ? -18 : 18, rotate: i % 2 ? 6 : -6, duration: 2.6 + i * .35, ease: 'sine.inOut', yoyo: true, repeat: -1, delay: 1.5 + i * .1 });
    gsap.to(p, { yPercent: (i % 3 - 1) * 35, ease: 'none', scrollTrigger: { trigger: '.como', start: 'top bottom', end: 'bottom top', scrub: true } });
  });
  gsap.to('.como__build', { yPercent: -6, ease: 'none', scrollTrigger: { trigger: '.como', start: 'top bottom', end: 'bottom top', scrub: true } });

  /* ---------- QUEM PODE PARTICIPAR ---------- */
  reveal('.quem .ln-h', '.quem');
  const cards = gsap.utils.toArray('.card');
  gsap.set(cards, { y: 110, opacity: 0, scale: .9, rotateX: 18, transformPerspective: 900 });
  gsap.set('.card img', { scale: 0, rotate: -20 });
  gsap.set('.card h3', { y: 20, opacity: 0 });
  gsap.set('.cards__note', { opacity: 0, x: 40 });
  ScrollTrigger.create({ trigger: '.cards', start: 'top 72%', once: true, onEnter: () => {
    gsap.to(cards, { y: 0, opacity: 1, scale: 1, rotateX: 0, duration: 1.4, stagger: .14, ease: E.out, clearProps: 'transform' });
    gsap.to('.card img', { scale: 1, rotate: 0, duration: 1, stagger: .14, delay: .45, ease: E.back });
    gsap.to('.card h3', { y: 0, opacity: 1, duration: .9, stagger: .14, delay: .6, ease: E.out });
    gsap.to('.cards__note', { opacity: 1, x: 0, duration: 1.2, delay: 1, ease: E.out });
  }});

  /* ---------- SPLIT (card-like scale-in, as in the reference) ---------- */
  if (desktop()) {
    gsap.fromTo('.split__in', { scale: .86, borderRadius: '8rem', y: 60 }, { scale: 1, borderRadius: '0rem', y: 0, ease: 'none',
      scrollTrigger: { trigger: '.split', start: 'top 95%', end: 'top 25%', scrub: true } });
  }
  gsap.set('.split__l .ln > *', { yPercent: 115 });
  gsap.set('.split__r .ln > *', { yPercent: 115 });
  gsap.set('.split__l li', { x: -50, opacity: 0 });
  gsap.set('.split__r p', { y: 30, opacity: 0 });
  gsap.set('.split__r .btn', { scale: .6, opacity: 0 });
  const st = gsap.timeline({ scrollTrigger: { trigger: '.split', start: 'top 55%' }, defaults: { ease: E.out } });
  st.to('.split__l .ln > *', { yPercent: 0, duration: 1.2, stagger: .1 }, 0)
    .to('.split__l li', { x: 0, opacity: 1, duration: 1, stagger: .1 }, .3)
    .to('.split__r .ln > *', { yPercent: 0, duration: 1.2, stagger: .1 }, .2)
    .to('.split__r p', { y: 0, opacity: 1, duration: 1.2 }, .6)
    .to('.split__r .btn', { scale: 1, opacity: 1, duration: 1.2, ease: E.back }, .9);

  /* ---------- FORMS ---------- */
  gsap.set('.form h3', { y: 40, opacity: 0 });
  gsap.set('.f', { y: 50, opacity: 0 });
  gsap.set('.form .btn', { y: 50, opacity: 0, scale: .9 });
  gsap.set('.forms__div', { scaleY: 0, transformOrigin: 'top' });
  const ft = gsap.timeline({ scrollTrigger: { trigger: '.forms', start: 'top 60%' }, defaults: { ease: E.out } });
  ft.to('.forms__div', { scaleY: 1, duration: 1.6 }, 0)
    .to('.form h3', { y: 0, opacity: 1, duration: 1, stagger: .15 }, .1)
    .to('.form:first-child .f', { y: 0, opacity: 1, duration: 1, stagger: .08 }, .25)
    .to('.form:last-child .f', { y: 0, opacity: 1, duration: 1, stagger: .08 }, .4)
    .to('.form .btn', { y: 0, opacity: 1, scale: 1, duration: 1.2, stagger: .15, ease: E.back }, 1);

  /* ---------- SOBRE ---------- */
  reveal('.sobre .ln-h', '.sobre__txt');
  gsap.set('.sobre__txt p', { y: 40, opacity: 0 });
  gsap.to('.sobre__txt p', { y: 0, opacity: 1, duration: 1.4, delay: .2, ease: E.out, scrollTrigger: { trigger: '.sobre', start: 'top 65%' } });
  gsap.from('.sobre__img img', { xPercent: 40, rotate: 8, opacity: 0, duration: 1.8, ease: E.out, scrollTrigger: { trigger: '.sobre', start: 'top 65%' } });
  gsap.from('.sobre__shadow', { scaleX: 0, opacity: 0, duration: 1.8, ease: E.out, scrollTrigger: { trigger: '.sobre', start: 'top 65%' } });
  gsap.to('.sobre__img img', { yPercent: -5, ease: 'none', scrollTrigger: { trigger: '.sobre', start: 'top bottom', end: 'bottom top', scrub: true } });

  /* ---------- FOOTER ---------- */
  gsap.from(['.foot p', '.foot__logos img'], { y: 40, opacity: 0, duration: 1.2, stagger: .15, ease: E.out, scrollTrigger: { trigger: '.foot', start: 'top 85%' } });

  /* ---------- magnetic buttons ---------- */
  if (matchMedia('(pointer:fine)').matches) {
    document.querySelectorAll('.magnetic').forEach(b => {
      const xt = gsap.quickTo(b, 'x', { duration: .6, ease: 'power3.out' }), yt = gsap.quickTo(b, 'y', { duration: .6, ease: 'power3.out' });
      b.addEventListener('mousemove', e => { const r = b.getBoundingClientRect(); xt((e.clientX - r.left - r.width / 2) * .25); yt((e.clientY - r.top - r.height / 2) * .35); });
      b.addEventListener('mouseleave', () => { xt(0); yt(0); });
    });
  }
}

/* ---------- forms ---------- */
document.querySelectorAll('.form').forEach(form => {
  form.addEventListener('submit', e => {
    e.preventDefault();
    let ok = true;
    form.querySelectorAll('input[required]').forEach(i => {
      const bad = !i.value.trim() || (i.type === 'email' && !/^\S+@\S+\.\S+$/.test(i.value));
      i.classList.toggle('err', bad); if (bad) ok = false;
    });
    if (!ok) { gsap.fromTo(form.querySelectorAll('.err'), { x: -8 }, { x: 0, duration: .6, ease: 'elastic.out(1,.3)' }); return; }
    // TODO: enviar para o backend / CRM (ex.: fetch('/api/lead', { method:'POST', body:new FormData(form) }))
    console.log('lead', form.dataset.tipo, Object.fromEntries(new FormData(form)));
    const msg = form.querySelector('.form__ok'); msg.hidden = false;
    gsap.fromTo(msg, { y: 20, opacity: 0 }, { y: 0, opacity: 1, duration: .8, ease: 'expo.out' });
    form.reset();
  });
  form.querySelectorAll('input').forEach(i => i.addEventListener('input', () => i.classList.remove('err')));
});

/* ---------- POPUP EDITAL CONVOCAÇÃO ---------- */
const editalCard = document.getElementById('editalCard');
const editalCloseBtn = document.getElementById('editalCloseBtn');
const editalOpenBtn = document.getElementById('editalOpenBtn');
const editalModalOverlay = document.getElementById('editalModalOverlay');
const editalModalClose = document.getElementById('editalModalClose');
const editalModalDismiss = document.getElementById('editalModalDismiss');

if (editalCard && editalModalOverlay) {
  let isShown = false;
  const showCard = () => {
    if (isShown) return;
    isShown = true;
    editalCard.classList.remove('is-dismissed');
    editalCard.classList.add('is-visible');
  };

  // Reveal smoothly after 1.2s on page load
  setTimeout(showCard, 1200);

  // Or immediately when the user starts scrolling
  window.addEventListener('scroll', () => {
    if (window.scrollY > 30) showCard();
  }, { passive: true });

  // Dismiss card
  if (editalCloseBtn) {
    editalCloseBtn.addEventListener('click', e => {
      e.stopPropagation();
      editalCard.classList.remove('is-visible');
      editalCard.classList.add('is-dismissed');
    });
  }

  // Open modal
  const openModal = () => {
    editalModalOverlay.hidden = false;
    void editalModalOverlay.offsetWidth;
    editalModalOverlay.classList.add('is-open');
    if (window.lenis) lenis.stop();
    document.body.style.overflow = 'hidden';
  };

  // Close modal
  const closeModal = () => {
    editalModalOverlay.classList.remove('is-open');
    setTimeout(() => {
      editalModalOverlay.hidden = true;
      if (window.lenis) lenis.start();
      document.body.style.overflow = '';
    }, 450);
  };

  if (editalOpenBtn) {
    editalOpenBtn.addEventListener('click', e => {
      e.preventDefault();
      openModal();
    });
  }

  editalCard.addEventListener('click', e => {
    if (e.target.closest('#editalCloseBtn')) return;
    openModal();
  });

  if (editalModalClose) editalModalClose.addEventListener('click', closeModal);
  if (editalModalDismiss) editalModalDismiss.addEventListener('click', closeModal);

  editalModalOverlay.addEventListener('click', e => {
    if (!e.target.closest('.edital-modal')) {
      closeModal();
    }
  });

  window.addEventListener('keydown', e => {
    if (e.key === 'Escape' && editalModalOverlay.classList.contains('is-open')) {
      closeModal();
    }
  });
}

addEventListener('load', () => ScrollTrigger.refresh());
