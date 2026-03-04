/**
 * AntiGrav Systems – Landing Page Interactions
 * Features: Scroll progress, Nav transforms, Scroll spy,
 *           Reveal animations, Gravity demo, Counters,
 *           Testimonial carousel, Contact form, Hamburger
 */
'use strict';

/* ── Utility ── */
const $ = (sel, ctx = document) => ctx.querySelector(sel);
const $$ = (sel, ctx = document) => [...ctx.querySelectorAll(sel)];

/* ── DOM refs ── */
const navbar          = $('#navbar');
const scrollBar       = $('#scroll-progress');
const hamburger       = $('#hamburger');
const navLinks        = $('#nav-links');
const mobileOverlay   = $('#mobile-overlay');
const navLinkItems    = $$('.nav-link');

/* ============================================================
   SCROLL PROGRESS BAR
============================================================ */
function updateScrollProgress() {
  const scrolled = window.scrollY;
  const total    = document.documentElement.scrollHeight - window.innerHeight;
  const pct      = total > 0 ? (scrolled / total) * 100 : 0;
  scrollBar.style.width = `${pct}%`;
}

/* ============================================================
   NAVBAR SCROLL TRANSFORM
============================================================ */
function updateNavbar() {
  if (window.scrollY > 60) {
    navbar.classList.add('scrolled');
  } else {
    navbar.classList.remove('scrolled');
  }
}

/* ============================================================
   SCROLL SPY – Active nav link
============================================================ */
const sections = $$('section[id]');

function updateScrollSpy() {
  const mid = window.scrollY + window.innerHeight * 0.45;
  let current = '';
  sections.forEach(sec => {
    if (sec.offsetTop <= mid) current = sec.id;
  });
  navLinkItems.forEach(a => {
    a.classList.toggle('active', a.dataset.section === current);
  });
}

/* ============================================================
   DEBOUNCED SCROLL HANDLER (rAF)
============================================================ */
let ticking = false;
window.addEventListener('scroll', () => {
  if (!ticking) {
    requestAnimationFrame(() => {
      updateScrollProgress();
      updateNavbar();
      updateScrollSpy();
      checkReveal();
      checkCounters();
      ticking = false;
    });
    ticking = true;
  }
}, { passive: true });

// Initial call
updateScrollProgress();
updateNavbar();
updateScrollSpy();

/* ============================================================
   HAMBURGER / MOBILE NAV
============================================================ */
function openMenu() {
  hamburger.classList.add('open');
  navLinks.classList.add('open');
  mobileOverlay.classList.add('visible');
  mobileOverlay.style.display = 'block';
  hamburger.setAttribute('aria-expanded', 'true');
  document.body.style.overflow = 'hidden';
}

function closeMenu() {
  hamburger.classList.remove('open');
  navLinks.classList.remove('open');
  mobileOverlay.classList.remove('visible');
  hamburger.setAttribute('aria-expanded', 'false');
  document.body.style.overflow = '';
  setTimeout(() => { mobileOverlay.style.display = 'none'; }, 300);
}

hamburger.addEventListener('click', () => {
  hamburger.classList.contains('open') ? closeMenu() : openMenu();
});
mobileOverlay.addEventListener('click', closeMenu);

// Close on nav link click
navLinkItems.forEach(link => {
  link.addEventListener('click', () => {
    closeMenu();
  });
});

/* ============================================================
   SMOOTH SCROLL for nav links
============================================================ */
document.querySelectorAll('a[href^="#"]').forEach(a => {
  a.addEventListener('click', e => {
    const target = document.querySelector(a.getAttribute('href'));
    if (target) {
      e.preventDefault();
      target.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  });
});

/* ============================================================
   SCROLL REVEAL (Intersection Observer)
============================================================ */
const revealObserver = new IntersectionObserver((entries) => {
  entries.forEach(entry => {
    if (entry.isIntersecting) {
      entry.target.classList.add('visible');
    }
  });
}, { threshold: 0.12, rootMargin: '0px 0px -40px 0px' });

function checkReveal() { /* handled by IO */ }

$$('.reveal-child').forEach(el => revealObserver.observe(el));

/* ============================================================
   ANIMATED COUNTERS (Intersection Observer)
============================================================ */
const metricCards       = $$('.metric-number');
const animatedCounters  = new Set();

function animateCounter(el) {
  if (animatedCounters.has(el)) return;
  animatedCounters.add(el);

  const target   = parseFloat(el.dataset.target);
  const suffix   = el.dataset.suffix  || '';
  const decimals = parseInt(el.dataset.decimals || '0', 10);
  const duration = 1800;
  const start    = performance.now();

  function tick(now) {
    const elapsed  = Math.min(now - start, duration);
    const progress = elapsed / duration;
    // Ease-out cubic
    const ease     = 1 - Math.pow(1 - progress, 3);
    const value    = target * ease;
    el.textContent = value.toFixed(decimals) + suffix;
    if (progress < 1) requestAnimationFrame(tick);
    else el.textContent = target.toFixed(decimals) + suffix;
  }
  requestAnimationFrame(tick);
}

const counterObserver = new IntersectionObserver((entries) => {
  entries.forEach(entry => {
    if (entry.isIntersecting) animateCounter(entry.target);
  });
}, { threshold: 0.4 });

metricCards.forEach(el => counterObserver.observe(el));

function checkCounters() { /* handled by IO */ }

/* ============================================================
   GRAVITY DEMO SIMULATION
============================================================ */
(function initDemo() {
  const ball         = $('#demo-ball');
  const arena        = $('#demo-arena');
  const gravSlider   = $('#gravity-slider');
  const liftSlider   = $('#lift-slider');
  const gravValue    = $('#gravity-value');
  const liftValue    = $('#lift-value');
  const netForceEl   = $('#net-force');
  const ballStateEl  = $('#ball-state');
  const resetBtn     = $('#demo-reset');

  if (!ball || !arena) return;

  const ARENA_PADDING  = 20;   // px from floor
  const BALL_DIAMETER  = 54;   // px
  const MAX_LIFT_PX    = 300;  // max lift in px

  function calcPosition() {
    const g    = parseFloat(gravSlider.value);
    const l    = parseFloat(liftSlider.value) / 100; // 0–1
    const netG = g - (l * 10);                        // net gravity

    // Clamp: positive = falls, negative = rises
    const norm   = Math.max(0, Math.min(1, (netG + 10) / 20)); // 0=float, 1=ground
    const maxY   = arena.clientHeight - BALL_DIAMETER - ARENA_PADDING;
    const bottomPx = Math.round((1 - norm) * maxY) + ARENA_PADDING;

    ball.style.bottom = `${bottomPx}px`;

    // Labels
    gravValue.textContent = `${g.toFixed(1)} G`;
    liftValue.textContent = `${Math.round(l * 100)}%`;
    netForceEl.textContent = `${netG.toFixed(1)} G`;

    if (Math.abs(netG) < 0.5)      ballStateEl.textContent = 'Balanced ⚖';
    else if (netG > 0)              ballStateEl.textContent = 'Falling ↓';
    else                            ballStateEl.textContent = 'Rising ↑';
  }

  gravSlider.addEventListener('input', calcPosition);
  liftSlider.addEventListener('input', calcPosition);

  resetBtn.addEventListener('click', () => {
    gravSlider.value  = 5;
    liftSlider.value  = 50;
    calcPosition();
  });

  // Click arena to boost gravity temporarily
  arena.addEventListener('click', (e) => {
    if (e.target === ball) return;
    const prev = gravSlider.value;
    gravSlider.value = 10;
    calcPosition();
    setTimeout(() => {
      gravSlider.value = prev;
      calcPosition();
    }, 600);
  });

  calcPosition();
})();

/* ============================================================
   TESTIMONIAL CAROUSEL
============================================================ */
(function initCarousel() {
  const track   = $('#testimonial-track');
  const dotsEl  = $('#cc-dots');
  const prevBtn = $('#cc-prev');
  const nextBtn = $('#cc-next');

  if (!track) return;

  const cards = $$('.tcard', track);
  let current = 0;
  let autoTimer;

  // Build dots
  cards.forEach((_, i) => {
    const dot = document.createElement('button');
    dot.className = `cc-dot${i === 0 ? ' active' : ''}`;
    dot.setAttribute('role', 'tab');
    dot.setAttribute('aria-label', `Testimonial ${i + 1}`);
    dot.setAttribute('aria-selected', String(i === 0));
    dot.addEventListener('click', () => goTo(i));
    dotsEl.appendChild(dot);
  });

  function goTo(index) {
    current = (index + cards.length) % cards.length;
    track.style.transform = `translateX(-${current * 100}%)`;
    $$('.cc-dot', dotsEl).forEach((d, i) => {
      d.classList.toggle('active', i === current);
      d.setAttribute('aria-selected', String(i === current));
    });
    resetAuto();
  }

  prevBtn.addEventListener('click', () => goTo(current - 1));
  nextBtn.addEventListener('click', () => goTo(current + 1));

  // Keyboard nav
  document.addEventListener('keydown', (e) => {
    if (e.key === 'ArrowLeft')  goTo(current - 1);
    if (e.key === 'ArrowRight') goTo(current + 1);
  });

  // Touch swipe
  let touchStartX = 0;
  track.addEventListener('touchstart', e => {
    touchStartX = e.changedTouches[0].clientX;
  }, { passive: true });
  track.addEventListener('touchend', e => {
    const dx = e.changedTouches[0].clientX - touchStartX;
    if      (dx >  50) goTo(current - 1);
    else if (dx < -50) goTo(current + 1);
  }, { passive: true });

  function startAuto() { autoTimer = setInterval(() => goTo(current + 1), 5000); }
  function resetAuto()  { clearInterval(autoTimer); startAuto(); }
  startAuto();
})();

/* ============================================================
   CONTACT FORM
============================================================ */
(function initContactForm() {
  const form    = $('#contact-form');
  if (!form) return;

  const fields = [
    { id: 'cf-name',    errId: 'err-name',    msg: 'Please enter your full name.' },
    { id: 'cf-email',   errId: 'err-email',   msg: 'Please enter a valid email.',  validate: v => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v) },
    { id: 'cf-subject', errId: 'err-subject', msg: 'Please enter a subject.' },
    { id: 'cf-message', errId: 'err-message', msg: 'Please enter your message.' },
  ];

  function validate() {
    let valid = true;
    fields.forEach(({ id, errId, msg, validate: fn }) => {
      const input   = $(`#${id}`);
      const errSpan = $(`#${errId}`);
      const val     = input.value.trim();
      const ok      = val.length > 0 && (fn ? fn(val) : true);
      errSpan.textContent = ok ? '' : msg;
      input.classList.toggle('invalid', !ok);
      if (!ok) valid = false;
    });
    return valid;
  }

  // Live validation on blur
  fields.forEach(({ id, errId, msg, validate: fn }) => {
    const input = $(`#${id}`);
    input.addEventListener('blur', () => {
      const val = input.value.trim();
      const ok  = val.length > 0 && (fn ? fn(val) : true);
      $(`#${errId}`).textContent = ok ? '' : msg;
      input.classList.toggle('invalid', !ok);
    });
    input.addEventListener('input', () => {
      input.classList.remove('invalid');
      $(`#${errId}`).textContent = '';
    });
  });

  form.addEventListener('submit', (e) => {
    e.preventDefault();
    if (!validate()) return;

    const btn     = $('#cf-submit');
    const success = $('#form-success');
    btn.disabled  = true;
    btn.querySelector('.btn-text').textContent = 'Sending…';

    // Simulate async send
    setTimeout(() => {
      success.textContent = '✓ Message sent! We\'ll be in touch within 24 hours.';
      form.reset();
      btn.disabled = false;
      btn.querySelector('.btn-text').textContent = 'Send Message';
      setTimeout(() => { success.textContent = ''; }, 6000);
    }, 1400);
  });
})();

/* ============================================================
   SCROLL INDICATOR – smooth scroll to next section
============================================================ */
const scrollIndicator = document.querySelector('.scroll-indicator');
if (scrollIndicator) {
  scrollIndicator.addEventListener('click', () => {
    const tech = $('#technology');
    if (tech) tech.scrollIntoView({ behavior: 'smooth', block: 'start' });
  });
}
