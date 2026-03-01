/**
 * RAK Website — main.js  (OPTIMISED)
 * Handles: Navbar, Mobile menu, Scroll reveals, Parallax,
 *          Stats counter, Form, Smooth scroll, Active links,
 *          Drink carousel buttons + drag-to-scroll
 *
 * FIX: scroll-behavior: smooth removed from CSS (bfcache failure).
 *      All smooth scrolling now handled here via scrollTo({ behavior: 'smooth' }).
 */

'use strict';

const $ = (sel, ctx = document) => ctx.querySelector(sel);
const $$ = (sel, ctx = document) => [...ctx.querySelectorAll(sel)];
const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

/* ---------------------------------------------------------------
   1. NAVBAR — scroll-activated styling
   --------------------------------------------------------------- */
(function initNavbar() {
  const navbar = $('#navbar');
  if (!navbar) return;

  let ticking = false;

  function onScroll() {
    if (!ticking) {
      requestAnimationFrame(() => {
        navbar.classList.toggle('scrolled', window.scrollY > 40);
        ticking = false;
      });
      ticking = true;
    }
  }

  window.addEventListener('scroll', onScroll, { passive: true });
  onScroll();
})();

/* ---------------------------------------------------------------
   2. HAMBURGER MOBILE MENU
   --------------------------------------------------------------- */
(function initMobileMenu() {
  const hamburger = $('#hamburger');
  const menu = $('#mobile-menu');
  if (!hamburger || !menu) return;

  function openMenu() {
    hamburger.classList.add('open');
    menu.classList.add('open');
    hamburger.setAttribute('aria-expanded', 'true');
    menu.setAttribute('aria-hidden', 'false');
    $$('.mobile-nav-link, .mobile-cta', menu).forEach(el => el.removeAttribute('tabindex'));
    document.addEventListener('keydown', handleEscape);
  }

  function closeMenu() {
    hamburger.classList.remove('open');
    menu.classList.remove('open');
    hamburger.setAttribute('aria-expanded', 'false');
    menu.setAttribute('aria-hidden', 'true');
    $$('.mobile-nav-link, .mobile-cta', menu).forEach(el => el.setAttribute('tabindex', '-1'));
    document.removeEventListener('keydown', handleEscape);
  }

  function handleEscape(e) { if (e.key === 'Escape') { closeMenu(); hamburger.focus(); } }

  hamburger.addEventListener('click', () => menu.classList.contains('open') ? closeMenu() : openMenu());

  $$('.mobile-nav-link, .mobile-cta', menu).forEach(link => link.addEventListener('click', closeMenu));

  document.addEventListener('click', (e) => {
    if (menu.classList.contains('open') && !menu.contains(e.target) && !hamburger.contains(e.target)) {
      closeMenu();
    }
  });
})();

/* ---------------------------------------------------------------
   3. SCROLL REVEAL
   --------------------------------------------------------------- */
(function initScrollReveal() {
  if (prefersReducedMotion) {
    $$('.fade-up, .reveal-child').forEach(el => el.classList.add('visible'));
    return;
  }

  setTimeout(() => $$('.fade-up').forEach(el => el.classList.add('visible')), 300);

  const revealObserver = new IntersectionObserver(
    (entries) => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          $$('.reveal-child', entry.target).forEach((child, i) => {
            setTimeout(() => child.classList.add('visible'), i * 90);
          });
          revealObserver.unobserve(entry.target);
        }
      });
    },
    { threshold: 0.08, rootMargin: '0px 0px -48px 0px' }
  );

  $$('.reveal-section').forEach(el => revealObserver.observe(el));
})();

/* ---------------------------------------------------------------
   4. HERO PARALLAX (desktop only)
   --------------------------------------------------------------- */
(function initParallax() {
  if (prefersReducedMotion || window.innerWidth < 900 || ('ontouchstart' in window)) return;

  const heroContent = $('.hero__content');
  const heroBlobs = $('.blobs');
  if (!heroContent) return;

  let ticking = false;

  function updateParallax() {
    const scrollY = window.scrollY;
    heroContent.style.transform = `translateY(${scrollY * 0.25}px)`;
    if (heroBlobs) heroBlobs.style.transform = `translateY(${scrollY * 0.1}px)`;
    ticking = false;
  }

  window.addEventListener('scroll', () => {
    if (!ticking) { requestAnimationFrame(updateParallax); ticking = true; }
  }, { passive: true });
})();

/* ---------------------------------------------------------------
   5. ANIMATED STAT COUNTERS
   --------------------------------------------------------------- */
(function initStatCounters() {
  const statNums = $$('.stat-item__num[data-count]');
  if (!statNums.length) return;

  if (prefersReducedMotion) {
    statNums.forEach(el => { el.textContent = el.dataset.count; });
    return;
  }

  function easeOutQuad(t) { return t * (2 - t); }

  function animateCount(el) {
    const target = parseFloat(el.dataset.count);
    const duration = 1800;
    const start = performance.now();

    function tick(now) {
      const progress = Math.min((now - start) / duration, 1);
      el.textContent = (easeOutQuad(progress) * target).toFixed(0);
      if (progress < 1) requestAnimationFrame(tick);
      else el.textContent = target;
    }

    requestAnimationFrame(tick);
  }

  const observer = new IntersectionObserver(
    (entries) => {
      entries.forEach(entry => {
        if (entry.isIntersecting) { animateCount(entry.target); observer.unobserve(entry.target); }
      });
    },
    { threshold: 0.5 }
  );

  statNums.forEach(el => observer.observe(el));
})();

/* ---------------------------------------------------------------
   6. CONTACT FORM — Opens WhatsApp + Email on submit
   --------------------------------------------------------------- */
(function initContactForm() {
  const form       = $('#contact-form');
  const submitBtn  = $('#submit-btn');
  const successMsg = $('#form-success');
  if (!form) return;

  form.addEventListener('submit', (e) => {
    e.preventDefault();
    if (!form.checkValidity()) { form.reportValidity(); return; }

    // Collect values
    const name      = form.querySelector('#name').value.trim();
    const email     = form.querySelector('#email').value.trim();
    const phone     = form.querySelector('#phone').value.trim() || 'Not provided';
    const eventType = form.querySelector('#event-type').value;
    const message   = form.querySelector('#message').value.trim() || 'No details provided';

    // ── WHATSAPP ──────────────────────────────────────────────
    const waText = encodeURIComponent(
      `🎉 New Booking Request — Liquid Canvas\n\n` +
      `👤 Name: ${name}\n` +
      `📧 Email: ${email}\n` +
      `📞 Phone: ${phone}\n` +
      `🎊 Event Type: ${eventType}\n` +
      `📝 Details: ${message}`
    );
    const waURL = `https://wa.me/917204839429?text=${waText}`;

    // ── EMAIL ─────────────────────────────────────────────────
    const emailSubject = encodeURIComponent(`New Booking Request — ${name}`);
    const emailBody = encodeURIComponent(
      `New Booking Request — Liquid Canvas\n\n` +
      `Name: ${name}\n` +
      `Email: ${email}\n` +
      `Phone: ${phone}\n` +
      `Event Type: ${eventType}\n` +
      `Details: ${message}\n\n` +
      `— Sent from Liquid Canvas website`
    );
    const mailURL = `mailto:Liquidcanvas.06@gmail.com?subject=${emailSubject}&body=${emailBody}`;

    // ── OPEN BOTH ─────────────────────────────────────────────
    window.open(waURL, '_blank');
    setTimeout(() => { window.location.href = mailURL; }, 500);

    // ── UI FEEDBACK ───────────────────────────────────────────
    submitBtn.disabled = true;
    const btnText = submitBtn.querySelector('.btn-text');
    const btnIcon = submitBtn.querySelector('.btn-icon');
    if (btnText) btnText.textContent = 'Sent!';
    if (btnIcon) btnIcon.textContent = '✓';

    if (successMsg) {
      successMsg.hidden = false;
      successMsg.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
    }

    form.reset();

    // Reset button after 4s
    setTimeout(() => {
      submitBtn.disabled = false;
      if (btnText) btnText.textContent = 'Request a Callback';
      if (btnIcon) btnIcon.textContent = '→';
    }, 4000);
  });
})();

/* ---------------------------------------------------------------
   7. SMOOTH SCROLL for anchor links
   FIX: Handles offset for sticky navbar — replaces CSS scroll-behavior
        which caused bfcache restoration failure
   --------------------------------------------------------------- */
(function initSmoothScroll() {
  const navbarH = parseInt(
    getComputedStyle(document.documentElement).getPropertyValue('--navbar-h'), 10
  ) || 72;

  document.addEventListener('click', (e) => {
    const anchor = e.target.closest('a[href^="#"]');
    if (!anchor) return;

    const target = document.querySelector(anchor.getAttribute('href'));
    if (!target) return;

    e.preventDefault();
    const top = target.getBoundingClientRect().top + window.scrollY - navbarH;
    window.scrollTo({ top, behavior: 'smooth' });
  });
})();

/* ---------------------------------------------------------------
   8. ACTIVE NAV LINK HIGHLIGHT
   --------------------------------------------------------------- */
(function initActiveNavLinks() {
  const sections = $$('section[id]');
  const navLinks = $$('.nav-link');
  if (!sections.length || !navLinks.length) return;

  const observer = new IntersectionObserver(
    (entries) => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          navLinks.forEach(link => {
            link.style.color = link.getAttribute('href') === `#${entry.target.id}` ? 'var(--clr-pink)' : '';
          });
        }
      });
    },
    { threshold: 0.35, rootMargin: '-72px 0px 0px 0px' }
  );

  sections.forEach(s => observer.observe(s));
})();

/* ---------------------------------------------------------------
   9. DRINK CAROUSEL — Scroll Buttons + Drag to scroll
   --------------------------------------------------------------- */
(function initDrinkCarousels() {
  $$('.drink-carousel').forEach(carousel => {
    const scroll = carousel.querySelector('.drink-scroll');
    const btnLeft = carousel.querySelector('.scroll-btn--left');
    const btnRight = carousel.querySelector('.scroll-btn--right');

    if (!scroll) return;

    if (btnLeft) {
      btnLeft.addEventListener('click', () => {
        scroll.scrollBy({ left: -scroll.clientWidth * 0.8, behavior: 'smooth' });
      });
    }
    if (btnRight) {
      btnRight.addEventListener('click', () => {
        scroll.scrollBy({ left: scroll.clientWidth * 0.8, behavior: 'smooth' });
      });
    }

    // Drag to scroll (mouse)
    if (!('ontouchstart' in window)) {
      let isDown = false;
      let startX = 0;
      let scrollLeft = 0;

      scroll.addEventListener('mousedown', (e) => {
        isDown = true;
        scroll.classList.add('is-dragging');
        startX = e.pageX - scroll.offsetLeft;
        scrollLeft = scroll.scrollLeft;
      });

      scroll.addEventListener('mouseleave', () => { isDown = false; scroll.classList.remove('is-dragging'); });
      scroll.addEventListener('mouseup',    () => { isDown = false; scroll.classList.remove('is-dragging'); });

      scroll.addEventListener('mousemove', (e) => {
        if (!isDown) return;
        e.preventDefault();
        const x = e.pageX - scroll.offsetLeft;
        scroll.scrollLeft = scrollLeft - (x - startX) * 1.5;
      });
    }
  });
})();