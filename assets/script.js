/* ============================================================
   ליאת סיטבון — interactions
   ============================================================ */

(() => {
  const $  = (s, c = document) => c.querySelector(s);
  const $$ = (s, c = document) => [...c.querySelectorAll(s)];
  const reduceMotion = matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* ---------- Year ---------- */
  const yearEl = $('#year');
  if (yearEl) yearEl.textContent = new Date().getFullYear();

  /* ---------- Scroll progress + sticky header state ---------- */
  const progressBar = $('.scroll-progress span');
  const header = $('#siteHeader');
  const onScroll = () => {
    const h = document.documentElement;
    const max = h.scrollHeight - h.clientHeight;
    const ratio = max > 0 ? (h.scrollTop / max) : 0;
    if (progressBar) progressBar.style.width = (ratio * 100).toFixed(2) + '%';
    if (header) header.classList.toggle('scrolled', h.scrollTop > 8);
  };
  document.addEventListener('scroll', onScroll, { passive: true });
  onScroll();

  /* ---------- Mobile menu ---------- */
  const toggle = $('.menu-toggle');
  const mobileMenu = $('#mobileMenu');
  if (toggle && mobileMenu) {
    const close = () => {
      toggle.setAttribute('aria-expanded', 'false');
      mobileMenu.setAttribute('aria-hidden', 'true');
      mobileMenu.classList.remove('is-open');
      document.body.style.overflow = '';
    };
    toggle.addEventListener('click', () => {
      const open = toggle.getAttribute('aria-expanded') === 'true';
      if (open) {
        close();
      } else {
        toggle.setAttribute('aria-expanded', 'true');
        mobileMenu.setAttribute('aria-hidden', 'false');
        mobileMenu.classList.add('is-open');
        document.body.style.overflow = 'hidden';
      }
    });
    $$('a', mobileMenu).forEach(a => a.addEventListener('click', close));
    document.addEventListener('keydown', e => {
      if (e.key === 'Escape') close();
    });
  }

  /* ---------- Reveal on scroll ---------- */
  const revealEls = $$('[data-reveal]');
  if ('IntersectionObserver' in window && !reduceMotion) {
    const io = new IntersectionObserver((entries) => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          const delay = entry.target.dataset.revealDelay || 0;
          entry.target.style.setProperty('--reveal-delay', delay + 'ms');
          entry.target.classList.add('is-revealed');
          io.unobserve(entry.target);
        }
      });
    }, { rootMargin: '0px 0px -10% 0px', threshold: 0.05 });
    revealEls.forEach(el => io.observe(el));
  } else {
    revealEls.forEach(el => el.classList.add('is-revealed'));
  }

  /* ---------- Stat counters ---------- */
  const counters = $$('[data-counter]');
  const startCounter = (el) => {
    const target = +el.dataset.counter;
    const suffix = el.dataset.suffix || '';
    const duration = 1600;
    const start = performance.now();
    const tick = (now) => {
      const t = Math.min(1, (now - start) / duration);
      const eased = 1 - Math.pow(1 - t, 3);
      el.textContent = Math.round(target * eased) + suffix;
      if (t < 1) requestAnimationFrame(tick);
    };
    requestAnimationFrame(tick);
  };
  if ('IntersectionObserver' in window && !reduceMotion) {
    const cIO = new IntersectionObserver((entries) => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          startCounter(entry.target);
          cIO.unobserve(entry.target);
        }
      });
    }, { threshold: 0.4 });
    counters.forEach(c => cIO.observe(c));
  } else {
    counters.forEach(c => c.textContent = c.dataset.counter + (c.dataset.suffix || ''));
  }

  /* ---------- FAQ accordion ---------- */
  $$('.faq-q').forEach(btn => {
    btn.addEventListener('click', () => {
      const open = btn.getAttribute('aria-expanded') === 'true';
      $$('.faq-q').forEach(b => b.setAttribute('aria-expanded', 'false'));
      btn.setAttribute('aria-expanded', open ? 'false' : 'true');
    });
  });

  /* ---------- Testimonials carousel ---------- */
  const rail = $('.rail-track');
  const prev = $('.rail-prev');
  const next = $('.rail-next');
  if (rail && prev && next) {
    let index = 0;
    const update = () => {
      const cards = $$('.testimonial-card', rail);
      if (!cards.length) return;
      const cardWidth = cards[0].getBoundingClientRect().width;
      const viewportWidth = rail.parentElement.getBoundingClientRect().width;
      const visible = Math.max(1, Math.round(viewportWidth / (cardWidth + 22)));
      const maxIndex = Math.max(0, cards.length - visible);
      index = Math.min(Math.max(0, index), maxIndex);
      const totalShift = index * (cardWidth + 22);
      // RTL: positive translateX moves visually toward "next" (left side in RTL doesn't apply — we use logical)
      rail.style.transform = `translateX(${totalShift}px)`;
    };
    // RTL: "next" goes visually left, "prev" goes visually right. In RTL, increasing index advances the rail toward the left.
    next.addEventListener('click', () => { index += 1; update(); });
    prev.addEventListener('click', () => { index -= 1; update(); });
    window.addEventListener('resize', update);
    update();

    // Auto-advance, pause on hover
    let auto = setInterval(() => { index += 1; update(); }, 5500);
    rail.parentElement.addEventListener('mouseenter', () => clearInterval(auto));
    rail.parentElement.addEventListener('mouseleave', () => {
      auto = setInterval(() => { index += 1; update(); }, 5500);
    });

    // Loop back at end
    const loopCheck = () => {
      const cards = $$('.testimonial-card', rail);
      if (!cards.length) return;
      const cardWidth = cards[0].getBoundingClientRect().width;
      const viewportWidth = rail.parentElement.getBoundingClientRect().width;
      const visible = Math.max(1, Math.round(viewportWidth / (cardWidth + 22)));
      if (index > cards.length - visible) index = 0;
      update();
    };
    setInterval(loopCheck, 5500);
  }

  /* ---------- 3D card tilt ---------- */
  if (!reduceMotion && matchMedia('(hover: hover)').matches) {
    $$('[data-tilt]').forEach(card => {
      const max = 8;
      card.addEventListener('mousemove', (e) => {
        const r = card.getBoundingClientRect();
        const px = (e.clientX - r.left) / r.width - .5;
        const py = (e.clientY - r.top) / r.height - .5;
        card.style.transform = `perspective(900px) rotateX(${(-py * max).toFixed(2)}deg) rotateY(${(px * max).toFixed(2)}deg) translateY(-6px)`;
      });
      card.addEventListener('mouseleave', () => {
        card.style.transform = '';
      });
    });
  }

  /* ---------- Parallax for hero floating elements ---------- */
  if (!reduceMotion) {
    const floats = $$('.hero-float > *');
    document.addEventListener('scroll', () => {
      const y = window.scrollY;
      if (y > window.innerHeight) return;
      floats.forEach((el, i) => {
        const speed = (i + 1) * 0.06;
        const ty = y * speed;
        el.style.translate = `0 ${ty}px`;
      });
    }, { passive: true });

    // Mouse parallax
    const heroSection = $('.hero');
    if (heroSection) {
      heroSection.addEventListener('mousemove', (e) => {
        const r = heroSection.getBoundingClientRect();
        const px = (e.clientX - r.left) / r.width - .5;
        const py = (e.clientY - r.top) / r.height - .5;
        floats.forEach((el, i) => {
          const depth = (i + 1) * 6;
          el.style.setProperty('--mx', `${(px * depth).toFixed(2)}px`);
          el.style.setProperty('--my', `${(py * depth).toFixed(2)}px`);
          el.style.translate = `${(px * depth).toFixed(2)}px ${(py * depth).toFixed(2)}px`;
        });
      });
    }
  }

  /* ---------- Contact form ---------- */
  const form = $('.contact-form');
  if (form) {
    form.addEventListener('submit', (e) => {
      e.preventDefault();
      // Basic browser validation
      if (!form.checkValidity()) {
        form.reportValidity();
        return;
      }
      // Simulated submission (no backend). Replace with real endpoint.
      const success = $('.form-success', form);
      if (success) {
        success.hidden = false;
        form.reset();
        setTimeout(() => { success.hidden = true; }, 6000);
      }
    });
  }

  /* ---------- Accessibility menu ---------- */
  const a11yBtn   = $('.a11y-btn');
  const a11yPanel = $('#a11yPanel');
  const a11yClose = $('.a11y-close');
  if (a11yBtn && a11yPanel) {
    const open = () => {
      a11yPanel.hidden = false;
      a11yBtn.setAttribute('aria-expanded', 'true');
    };
    const close = () => {
      a11yPanel.hidden = true;
      a11yBtn.setAttribute('aria-expanded', 'false');
    };
    a11yBtn.addEventListener('click', () => {
      a11yPanel.hidden ? open() : close();
    });
    a11yClose && a11yClose.addEventListener('click', close);
    document.addEventListener('click', (e) => {
      if (!a11yPanel.hidden && !a11yPanel.contains(e.target) && !a11yBtn.contains(e.target)) close();
    });
    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape' && !a11yPanel.hidden) close();
    });
  }

  // Apply saved a11y prefs
  const A11Y_KEY = 'liat-a11y';
  const loadA11y = () => {
    try {
      const data = JSON.parse(localStorage.getItem(A11Y_KEY) || '{}');
      if (data.fontStep) document.documentElement.style.fontSize = (16 + data.fontStep * 2) + 'px';
      ['contrast', 'links', 'noMotion'].forEach(key => {
        if (data[key]) document.body.classList.add('a11y-' + key.replace('noMotion', 'no-motion'));
      });
      // Mark active buttons
      if (data.contrast) markActive('contrast');
      if (data.links) markActive('links');
      if (data.noMotion) markActive('motion');
    } catch (_) {}
  };
  const saveA11y = (data) => localStorage.setItem(A11Y_KEY, JSON.stringify(data));
  const getA11y = () => { try { return JSON.parse(localStorage.getItem(A11Y_KEY) || '{}'); } catch (_) { return {}; } };
  const markActive = (key) => {
    const map = { 'contrast': 'contrast', 'links': 'links', 'motion': 'motion' };
    const btn = $(`[data-a11y="${map[key]}"]`);
    if (btn) btn.classList.add('is-active');
  };

  $$('.a11y-panel [data-a11y]').forEach(btn => {
    btn.addEventListener('click', () => {
      const action = btn.dataset.a11y;
      const data = getA11y();
      switch (action) {
        case 'font-up':
          data.fontStep = Math.min(4, (data.fontStep || 0) + 1);
          document.documentElement.style.fontSize = (16 + data.fontStep * 2) + 'px';
          break;
        case 'font-down':
          data.fontStep = Math.max(-2, (data.fontStep || 0) - 1);
          document.documentElement.style.fontSize = (16 + data.fontStep * 2) + 'px';
          break;
        case 'contrast':
          data.contrast = !data.contrast;
          document.body.classList.toggle('a11y-contrast', data.contrast);
          btn.classList.toggle('is-active', data.contrast);
          break;
        case 'links':
          data.links = !data.links;
          document.body.classList.toggle('a11y-links', data.links);
          btn.classList.toggle('is-active', data.links);
          break;
        case 'motion':
          data.noMotion = !data.noMotion;
          document.body.classList.toggle('a11y-no-motion', data.noMotion);
          btn.classList.toggle('is-active', data.noMotion);
          break;
        case 'reset':
          localStorage.removeItem(A11Y_KEY);
          document.documentElement.style.fontSize = '';
          ['a11y-contrast', 'a11y-links', 'a11y-no-motion'].forEach(c => document.body.classList.remove(c));
          $$('.a11y-panel button').forEach(b => b.classList.remove('is-active'));
          return;
      }
      saveA11y(data);
    });
  });
  loadA11y();

})();
