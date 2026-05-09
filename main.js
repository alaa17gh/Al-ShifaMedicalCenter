/* ============================================================
   AL-SHIFA MEDICAL CENTER — MAIN JAVASCRIPT
   ============================================================ */

(function () {
  'use strict';

  /* ── 1. DARK MODE ─────────────────────────────────────────── */
  (function initDarkMode() {
    const STORAGE_KEY = 'alshifa_theme';
    const html = document.documentElement;

    function applyTheme(theme) {
      html.setAttribute('data-theme', theme);
      localStorage.setItem(STORAGE_KEY, theme);
      document.querySelectorAll('.dark-btn').forEach(function (btn) {
        const icon = btn.querySelector('[data-icon-sun]');
        const icon2 = btn.querySelector('[data-icon-moon]');
        if (icon)  icon.style.display  = theme === 'dark' ? 'none'  : 'block';
        if (icon2) icon2.style.display = theme === 'dark' ? 'block' : 'none';
        btn.setAttribute('aria-pressed', theme === 'dark');
      });
    }

    function getSaved() {
      const saved = localStorage.getItem(STORAGE_KEY);
      if (saved) return saved;
      return window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
    }

    applyTheme(getSaved());

    document.addEventListener('click', function (e) {
      if (e.target.closest('.dark-btn')) {
        const current = html.getAttribute('data-theme') || 'light';
        applyTheme(current === 'dark' ? 'light' : 'dark');
      }
    });
  })();

  /* ── 2. STICKY HEADER SHADOW ──────────────────────────────── */
  (function initHeader() {
    const header = document.querySelector('.site-header');
    if (!header) return;

    function onScroll() {
      header.classList.toggle('scrolled', window.scrollY > 10);
    }

    window.addEventListener('scroll', onScroll, { passive: true });
    onScroll();
  })();

  /* ── 3. MOBILE NAV ────────────────────────────────────────── */
  (function initMobileNav() {
    const hamburger  = document.querySelector('.hamburger');
    const mobileNav  = document.querySelector('.mobile-nav');
    const closeBtn   = document.querySelector('.mobile-close');
    const body       = document.body;

    if (!hamburger || !mobileNav) return;

    function openNav() {
      mobileNav.classList.add('open');
      body.style.overflow = 'hidden';
      hamburger.setAttribute('aria-expanded', 'true');
      closeBtn && closeBtn.focus();
    }

    function closeNav() {
      mobileNav.classList.remove('open');
      body.style.overflow = '';
      hamburger.setAttribute('aria-expanded', 'false');
      hamburger.focus();
    }

    hamburger.addEventListener('click', openNav);
    closeBtn && closeBtn.addEventListener('click', closeNav);

    /* Close on overlay click */
    mobileNav.addEventListener('click', function (e) {
      if (e.target === mobileNav) closeNav();
    });

    /* Close on Escape */
    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape' && mobileNav.classList.contains('open')) closeNav();
    });

    /* Close when a link inside is clicked */
    mobileNav.querySelectorAll('a').forEach(function (link) {
      link.addEventListener('click', closeNav);
    });
  })();

  /* ── 4. SMOOTH SCROLL ─────────────────────────────────────── */
  (function initSmoothScroll() {
    document.addEventListener('click', function (e) {
      const link = e.target.closest('a[href^="#"]');
      if (!link) return;
      const id = link.getAttribute('href').slice(1);
      if (!id) return;
      const target = document.getElementById(id);
      if (!target) return;
      e.preventDefault();
      const headerH = parseInt(getComputedStyle(document.documentElement)
        .getPropertyValue('--header-h')) || 72;
      const top = target.getBoundingClientRect().top + window.scrollY - headerH - 16;
      window.scrollTo({ top: top, behavior: 'smooth' });
    });
  })();

  /* ── 5. BACK TO TOP ───────────────────────────────────────── */
  (function initBackToTop() {
    const btn = document.querySelector('.back-to-top');
    if (!btn) return;

    window.addEventListener('scroll', function () {
      btn.classList.toggle('visible', window.scrollY > 400);
    }, { passive: true });

    btn.addEventListener('click', function () {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    });
  })();

  /* ── 6. SCROLL REVEAL ─────────────────────────────────────── */
  (function initReveal() {
    const els = document.querySelectorAll('.reveal');
    if (!els.length) return;

    if (!('IntersectionObserver' in window)) {
      els.forEach(function (el) { el.classList.add('visible'); });
      return;
    }

    const observer = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          entry.target.classList.add('visible');
          observer.unobserve(entry.target);
        }
      });
    }, { threshold: 0.12, rootMargin: '0px 0px -40px 0px' });

    els.forEach(function (el) { observer.observe(el); });
  })();

  /* ── 7. ACTIVE NAV LINK ───────────────────────────────────── */
  (function initActiveNav() {
    const current = window.location.pathname.split('/').pop() || 'index.html';
    document.querySelectorAll('.nav-link, .mobile-nav-link').forEach(function (link) {
      const href = (link.getAttribute('href') || '').split('/').pop();
      if (href && href === current) {
        link.classList.add('active');
      }
    });
  })();

  /* ── 8. DOCTORS FILTER & SEARCH ──────────────────────────── */
  (function initDoctorsFilter() {
    const grid      = document.querySelector('.doctors-grid');
    const searchIn  = document.querySelector('.filter-search input');
    const filterBtns = document.querySelectorAll('.filter-btn');
    if (!grid) return;

    let activeFilter = 'all';

    function normalize(str) {
      return (str || '').toLowerCase().trim();
    }

    function filterCards() {
      const query = searchIn ? normalize(searchIn.value) : '';
      grid.querySelectorAll('.doctor-card').forEach(function (card) {
        const specialty = normalize(card.getAttribute('data-specialty'));
        const name      = normalize(card.querySelector('.doctor-name') ? card.querySelector('.doctor-name').textContent : '');
        const matchFilter = activeFilter === 'all' || specialty === activeFilter;
        const matchSearch = !query || name.includes(query) || specialty.includes(query);
        card.style.display = (matchFilter && matchSearch) ? '' : 'none';
      });
    }

    filterBtns.forEach(function (btn) {
      btn.addEventListener('click', function () {
        filterBtns.forEach(function (b) { b.classList.remove('active'); });
        btn.classList.add('active');
        activeFilter = btn.getAttribute('data-filter') || 'all';
        filterCards();
      });
    });

    if (searchIn) {
      searchIn.addEventListener('input', filterCards);
    }
  })();

  /* ── 9. FORM VALIDATION ───────────────────────────────────── */
  (function initForms() {
    document.querySelectorAll('form[data-validate]').forEach(function (form) {
      const successBox = form.closest('[data-form-wrapper]')
        ? form.closest('[data-form-wrapper]').querySelector('.form-success')
        : null;

      /* Mark field as touched on blur */
      form.querySelectorAll('.form-control').forEach(function (field) {
        field.addEventListener('blur', function () {
          field.classList.add('touched');
          validateField(field);
        });
        field.addEventListener('input', function () {
          if (field.classList.contains('touched')) validateField(field);
        });
      });

      form.addEventListener('submit', function (e) {
        e.preventDefault();
        let valid = true;

        form.querySelectorAll('.form-control[required]').forEach(function (field) {
          field.classList.add('touched');
          if (!validateField(field)) valid = false;
        });

        /* Email pattern check */
        form.querySelectorAll('input[type="email"]').forEach(function (field) {
          if (field.value && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(field.value)) {
            setError(field, true);
            valid = false;
          }
        });

        if (valid) {
          if (successBox) {
            form.style.display = 'none';
            successBox.classList.add('show');
            successBox.scrollIntoView({ behavior: 'smooth', block: 'center' });
          } else {
            showToast(window.t ? window.t('common.success_msg') : 'Request submitted successfully!', 'success');
            form.reset();
            form.querySelectorAll('.form-control').forEach(function (f) {
              f.classList.remove('touched');
            });
          }
        } else {
          const firstErr = form.querySelector('.form-group.has-error .form-control');
          if (firstErr) firstErr.focus();
        }
      });
    });

    function validateField(field) {
      const group = field.closest('.form-group');
      if (!group) return true;
      const required = field.hasAttribute('required');
      const empty    = !field.value.trim();
      if (required && empty) {
        setError(field, true);
        return false;
      }
      setError(field, false);
      return true;
    }

    function setError(field, hasError) {
      const group = field.closest('.form-group');
      if (!group) return;
      group.classList.toggle('has-error', hasError);
    }
  })();

  /* ── 10. TOAST NOTIFICATION ───────────────────────────────── */
  window.showToast = function (message, type) {
    type = type || 'info';
    const existing = document.querySelector('.toast-notification');
    if (existing) existing.remove();

    const toast = document.createElement('div');
    toast.className = 'toast-notification toast-' + type;
    toast.setAttribute('role', 'alert');
    toast.setAttribute('aria-live', 'polite');
    toast.innerHTML = '<span>' + message + '</span>';

    Object.assign(toast.style, {
      position:     'fixed',
      bottom:       '24px',
      left:         '50%',
      transform:    'translateX(-50%) translateY(80px)',
      background:   type === 'success' ? '#43A047' : type === 'error' ? '#E53935' : '#1565C0',
      color:        '#fff',
      padding:      '12px 24px',
      borderRadius: '999px',
      fontSize:     '14px',
      fontWeight:   '600',
      boxShadow:    '0 8px 32px rgba(0,0,0,0.18)',
      zIndex:       '9999',
      transition:   'transform 0.35s ease, opacity 0.35s ease',
      opacity:      '0',
      maxWidth:     '90vw',
      textAlign:    'center',
      fontFamily:   'inherit'
    });

    document.body.appendChild(toast);

    requestAnimationFrame(function () {
      requestAnimationFrame(function () {
        toast.style.transform  = 'translateX(-50%) translateY(0)';
        toast.style.opacity    = '1';
      });
    });

    setTimeout(function () {
      toast.style.transform = 'translateX(-50%) translateY(80px)';
      toast.style.opacity   = '0';
      setTimeout(function () { toast.remove(); }, 400);
    }, 4000);
  };

  /* ── 11. DROPDOWN KEYBOARD NAV ────────────────────────────── */
  (function initDropdownKeyboard() {
    document.querySelectorAll('.nav-dropdown').forEach(function (dropdown) {
      const trigger = dropdown.querySelector('.nav-link');
      const menu    = dropdown.querySelector('.dropdown-menu');
      if (!trigger || !menu) return;

      trigger.addEventListener('keydown', function (e) {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          const isOpen = menu.style.opacity === '1';
          if (isOpen) {
            menu.style.opacity = '';
            menu.style.visibility = '';
          } else {
            menu.style.opacity    = '1';
            menu.style.visibility = 'visible';
            menu.style.transform  = 'translateY(0)';
            const first = menu.querySelector('.dropdown-item');
            if (first) first.focus();
          }
        }
        if (e.key === 'Escape') {
          menu.style.opacity = '';
          menu.style.visibility = '';
          trigger.focus();
        }
      });

      menu.addEventListener('keydown', function (e) {
        if (e.key === 'Escape') {
          menu.style.opacity = '';
          menu.style.visibility = '';
          trigger.focus();
        }
      });
    });
  })();

  /* ── 12. IMAGE LAZY LOADING FALLBACK ──────────────────────── */
  (function initLazyImages() {
    document.querySelectorAll('img[loading="lazy"]').forEach(function (img) {
      img.addEventListener('error', function () {
        img.src = 'https://images.unsplash.com/photo-1519494026892-80bbd2d6fd0d?w=800&q=80';
        img.alt = '';
      });
    });
  })();

  /* ── 13. STAT COUNTER ANIMATION ───────────────────────────── */
  (function initCounters() {
    const counters = document.querySelectorAll('[data-count]');
    if (!counters.length) return;

    function animateCount(el, target, suffix, duration) {
      let start = 0;
      const step = target / (duration / 16);
      function tick() {
        start = Math.min(start + step, target);
        el.textContent = Math.round(start).toLocaleString() + suffix;
        if (start < target) requestAnimationFrame(tick);
      }
      requestAnimationFrame(tick);
    }

    if (!('IntersectionObserver' in window)) {
      counters.forEach(function (el) {
        const raw    = el.getAttribute('data-count');
        const suffix = el.getAttribute('data-suffix') || '';
        el.textContent = raw + suffix;
      });
      return;
    }

    const observer = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (!entry.isIntersecting) return;
        const el     = entry.target;
        const raw    = el.getAttribute('data-count');
        const suffix = el.getAttribute('data-suffix') || '';
        const num    = parseFloat(raw.replace(/[^0-9.]/g, ''));
        animateCount(el, num, suffix, 1400);
        observer.unobserve(el);
      });
    }, { threshold: 0.5 });

    counters.forEach(function (el) { observer.observe(el); });
  })();

  /* ── 14. CLINIC ACCORDION (clinics page) ──────────────────── */
  (function initAccordion() {
    document.querySelectorAll('.accordion-header').forEach(function (header) {
      header.addEventListener('click', function () {
        const item    = header.closest('.accordion-item');
        const body    = item.querySelector('.accordion-body');
        const isOpen  = item.classList.contains('open');

        /* Close all */
        document.querySelectorAll('.accordion-item.open').forEach(function (openItem) {
          openItem.classList.remove('open');
          const b = openItem.querySelector('.accordion-body');
          if (b) b.style.maxHeight = '0';
        });

        /* Toggle clicked */
        if (!isOpen) {
          item.classList.add('open');
          if (body) body.style.maxHeight = body.scrollHeight + 'px';
        }
      });
    });
  })();

  /* ── 15. TABS (for department pages) ─────────────────────── */
  (function initTabs() {
    document.querySelectorAll('.tab-nav').forEach(function (nav) {
      const tabs    = nav.querySelectorAll('.tab-btn');
      const wrapper = nav.closest('.tabs-wrapper');
      if (!wrapper) return;
      const panels  = wrapper.querySelectorAll('.tab-panel');

      tabs.forEach(function (btn, i) {
        btn.addEventListener('click', function () {
          tabs.forEach(function (t) {
            t.classList.remove('active');
            t.setAttribute('aria-selected', 'false');
          });
          panels.forEach(function (p) { p.hidden = true; });
          btn.classList.add('active');
          btn.setAttribute('aria-selected', 'true');
          if (panels[i]) panels[i].hidden = false;
        });
      });

      /* Init: activate first */
      if (tabs[0]) {
        tabs[0].classList.add('active');
        tabs[0].setAttribute('aria-selected', 'true');
      }
      panels.forEach(function (p, i) { p.hidden = i !== 0; });
    });
  })();

  /* ── 16. HERO PARALLAX (subtle, desktop only) ─────────────── */
  (function initParallax() {
    const heroBg = document.querySelector('.hero-bg');
    if (!heroBg) return;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

    window.addEventListener('scroll', function () {
      if (window.innerWidth < 1024) return;
      heroBg.style.transform = 'translateY(' + (window.scrollY * 0.3) + 'px)';
    }, { passive: true });
  })();

})();
