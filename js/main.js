/* ============================================================
   DRIVEEU — CORE JAVASCRIPT
   Navigation, Scroll Effects, Language, Animations
   ============================================================ */

'use strict';

/* ── 1. Navigation ───────────────────────────────────────── */
(function initNav() {
  const nav      = document.getElementById('mainNav');
  const toggle   = document.getElementById('navToggle');
  const mobile   = document.getElementById('navMobile');

  if (!nav) return;

  // Scroll effect
  const onScroll = () => {
    nav.classList.toggle('scrolled', window.scrollY > 20);
  };
  window.addEventListener('scroll', onScroll, { passive: true });
  onScroll();

  // Mobile toggle
  if (toggle && mobile) {
    toggle.addEventListener('click', () => {
      const isOpen = mobile.classList.toggle('open');
      toggle.classList.toggle('active', isOpen);
      toggle.setAttribute('aria-expanded', isOpen);
      mobile.setAttribute('aria-hidden', !isOpen);
      document.body.style.overflow = isOpen ? 'hidden' : '';
    });
  }

  // Close mobile on link click
  mobile?.querySelectorAll('a').forEach(link => {
    link.addEventListener('click', () => {
      mobile.classList.remove('open');
      toggle?.classList.remove('active');
      toggle?.setAttribute('aria-expanded', 'false');
      mobile.setAttribute('aria-hidden', 'true');
      document.body.style.overflow = '';
    });
  });

  // Close on outside click
  document.addEventListener('click', e => {
    if (mobile?.classList.contains('open') &&
        !mobile.contains(e.target) &&
        !toggle?.contains(e.target)) {
      mobile.classList.remove('open');
      toggle?.classList.remove('active');
      document.body.style.overflow = '';
    }
  });

  // Active link highlight
  const currentPath = window.location.pathname.split('/').pop() || 'index.html';
  document.querySelectorAll('.nav-link, .nav-mobile-link').forEach(link => {
    const href = link.getAttribute('href')?.split('/').pop();
    if (href && href === currentPath) {
      link.classList.add('active');
    }
  });
})();

/* ── 2. Language Selector ────────────────────────────────── */
(function initLang() {
  const selector = document.getElementById('langSelector');
  const btn      = document.getElementById('langBtn');
  const dropdown = document.getElementById('langDropdown');
  const current  = document.getElementById('currentLang');

  if (!selector) return;

  const langs = {
    fr: { flag: '🇫🇷', label: 'FR', name: 'Français' },
    en: { flag: '🇬🇧', label: 'EN', name: 'English' },
    de: { flag: '🇩🇪', label: 'DE', name: 'Deutsch' },
    es: { flag: '🇪🇸', label: 'ES', name: 'Español' },
    it: { flag: '🇮🇹', label: 'IT', name: 'Italiano' },
  };

  // Restore saved lang
  const saved = localStorage.getItem('driveeu_lang') || 'fr';
  setLang(saved, false);

  btn?.addEventListener('click', e => {
    e.stopPropagation();
    const isOpen = selector.classList.toggle('open');
    btn.setAttribute('aria-expanded', isOpen);
  });

  dropdown?.querySelectorAll('.lang-option').forEach(opt => {
    opt.addEventListener('click', () => {
      const lang = opt.dataset.lang;
      setLang(lang, true);
      selector.classList.remove('open');
    });
  });

  document.addEventListener('click', e => {
    if (!selector.contains(e.target)) {
      selector.classList.remove('open');
    }
  });

  function setLang(lang, save) {
    const data = langs[lang];
    if (!data) return;
    if (btn) {
      const flagEl = btn.querySelector('.lang-flag');
      if (flagEl) flagEl.textContent = data.flag;
    }
    if (current) current.textContent = data.label;
    dropdown?.querySelectorAll('.lang-option').forEach(opt => {
      opt.classList.toggle('active', opt.dataset.lang === lang);
    });
    if (save) {
      localStorage.setItem('driveeu_lang', lang);
      document.documentElement.setAttribute('lang', lang);
      applyTranslations(lang);
    }
  }

  function applyTranslations(lang) {
    // Apply data-i18n attributes
    document.querySelectorAll('[data-i18n]').forEach(el => {
      const key = el.dataset.i18n;
      const t = window.DRIVEEU_I18N?.[lang]?.[key];
      if (t) el.textContent = t;
    });
  }
})();

/* ── 3. Scroll Reveal Animations ────────────────────────── */
(function initReveal() {
  const observer = new IntersectionObserver(
    entries => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          entry.target.classList.add('visible');
          observer.unobserve(entry.target);
        }
      });
    },
    { threshold: 0.1, rootMargin: '0px 0px -60px 0px' }
  );

  document.querySelectorAll('.reveal, .reveal-left, .reveal-right, .reveal-scale')
    .forEach(el => observer.observe(el));
})();

/* ── 4. Counter Animation ────────────────────────────────── */
(function initCounters() {
  const format = (n, suffix) => {
    if (n >= 1000000) return (n / 1000000).toFixed(1) + 'M' + suffix;
    if (n >= 1000)    return (n / 1000).toFixed(0) + 'k' + suffix;
    return n + suffix;
  };

  const counters = document.querySelectorAll('[data-count]');
  if (!counters.length) return;

  const observer = new IntersectionObserver(entries => {
    entries.forEach(entry => {
      if (!entry.isIntersecting) return;
      const el      = entry.target;
      const target  = parseInt(el.dataset.count, 10);
      const suffix  = el.dataset.suffix || '';
      const dur     = 1800;
      const start   = performance.now();

      const tick = now => {
        const pct = Math.min((now - start) / dur, 1);
        // ease out cubic
        const ease = 1 - Math.pow(1 - pct, 3);
        el.textContent = format(Math.round(ease * target), suffix);
        if (pct < 1) requestAnimationFrame(tick);
      };

      requestAnimationFrame(tick);
      observer.unobserve(el);
    });
  }, { threshold: 0.5 });

  counters.forEach(el => observer.observe(el));
})();

/* ── 5. FAQ Accordion ────────────────────────────────────── */
(function initFAQ() {
  document.querySelectorAll('.faq-item').forEach(item => {
    const question = item.querySelector('.faq-question');
    const answer   = item.querySelector('.faq-answer');
    if (!question || !answer) return;

    question.setAttribute('tabindex', '0');
    question.setAttribute('role', 'button');
    question.setAttribute('aria-expanded', 'false');

    const toggle = () => {
      const isOpen = item.classList.toggle('open');
      question.setAttribute('aria-expanded', isOpen);
    };

    question.addEventListener('click', toggle);
    question.addEventListener('keydown', e => {
      if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        toggle();
      }
    });
  });
})();

/* ── 6. Smooth Scroll ────────────────────────────────────── */
document.querySelectorAll('a[href^="#"]').forEach(anchor => {
  anchor.addEventListener('click', function(e) {
    const target = document.querySelector(this.getAttribute('href'));
    if (!target) return;
    e.preventDefault();
    const top = target.getBoundingClientRect().top + window.scrollY - 90;
    window.scrollTo({ top, behavior: 'smooth' });
  });
});

/* ── 7. Form Validation Helper ───────────────────────────── */
window.DriveEUForm = {
  validate(form) {
    let valid = true;
    form.querySelectorAll('[required]').forEach(field => {
      const val = field.value.trim();
      const group = field.closest('.form-group');
      const err = group?.querySelector('.form-error');

      if (!val) {
        field.classList.add('error');
        if (err) err.style.display = 'block';
        valid = false;
      } else {
        field.classList.remove('error');
        if (err) err.style.display = 'none';
      }

      // Email check
      if (field.type === 'email' && val) {
        const emailOk = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(val);
        if (!emailOk) {
          field.classList.add('error');
          valid = false;
        }
      }
    });
    return valid;
  }
};

/* ── 8. Toast Notifications ──────────────────────────────── */
window.DriveEUToast = {
  container: null,
  init() {
    this.container = document.createElement('div');
    this.container.className = 'toast-container';
    document.body.appendChild(this.container);
  },
  show(message, type = 'info', duration = 4000) {
    if (!this.container) this.init();
    const icons = { success: '✅', error: '❌', info: 'ℹ️', warning: '⚠️' };
    const toast = document.createElement('div');
    toast.className = 'toast';
    toast.innerHTML = `
      <span style="font-size:1.2rem">${icons[type]}</span>
      <span style="flex:1;font-size:.88rem">${message}</span>
      <button onclick="this.parentElement.remove()" style="background:none;border:none;color:var(--grey-400);cursor:pointer;font-size:1rem;padding:0">×</button>
    `;
    this.container.appendChild(toast);
    if (duration) setTimeout(() => toast.remove(), duration);
    return toast;
  }
};

/* ── 9. Lazy Image Loading ───────────────────────────────── */
(function initLazyImages() {
  const imgs = document.querySelectorAll('img[data-src]');
  if (!imgs.length) return;

  const io = new IntersectionObserver(entries => {
    entries.forEach(entry => {
      if (!entry.isIntersecting) return;
      const img = entry.target;
      img.src = img.dataset.src;
      if (img.dataset.srcset) img.srcset = img.dataset.srcset;
      img.removeAttribute('data-src');
      img.removeAttribute('data-srcset');
      io.unobserve(img);
    });
  }, { rootMargin: '200px' });

  imgs.forEach(img => io.observe(img));
})();

/* ── 10. Cookie Banner ───────────────────────────────────── */
(function initCookieBanner() {
  if (localStorage.getItem('driveeu_cookies_accepted')) return;

  const banner = document.createElement('div');
  banner.id = 'cookieBanner';
  banner.style.cssText = `
    position:fixed;bottom:1.5rem;left:50%;transform:translateX(-50%);
    background:var(--navy-mid);border:1px solid var(--glass-border-bright);
    border-radius:16px;padding:1.25rem 1.5rem;
    display:flex;align-items:center;gap:1.5rem;flex-wrap:wrap;
    z-index:9998;box-shadow:0 20px 60px rgba(0,0,0,.5);
    max-width:680px;width:calc(100% - 2rem);
    font-size:.85rem;color:var(--grey-200);
    animation:toast-in .3s cubic-bezier(.34,1.56,.64,1);
  `;
  banner.innerHTML = `
    <span>🍪</span>
    <span style="flex:1">Nous utilisons des cookies pour améliorer votre expérience. 
      <a href="pages/cookies.html" style="color:var(--blue-glow)">En savoir plus</a>
    </span>
    <div style="display:flex;gap:.75rem;flex-shrink:0;">
      <button id="cookieDecline" style="padding:.5rem 1rem;border:1px solid var(--glass-border);
        border-radius:999px;background:none;color:var(--grey-400);cursor:pointer;font-size:.82rem;
        font-family:inherit">Refuser</button>
      <button id="cookieAccept" style="padding:.5rem 1.25rem;background:var(--blue-bright);
        border:none;border-radius:999px;color:#fff;cursor:pointer;font-weight:600;font-size:.82rem;
        font-family:inherit">Accepter</button>
    </div>
  `;
  document.body.appendChild(banner);

  const dismiss = () => {
    banner.style.opacity = '0';
    banner.style.transform = 'translateX(-50%) translateY(20px)';
    banner.style.transition = 'all .3s ease';
    setTimeout(() => banner.remove(), 300);
  };

  document.getElementById('cookieAccept')?.addEventListener('click', () => {
    localStorage.setItem('driveeu_cookies_accepted', '1');
    dismiss();
  });
  document.getElementById('cookieDecline')?.addEventListener('click', dismiss);
})();

/* ── 11. Newsletter ──────────────────────────────────────── */
document.querySelectorAll('.footer-newsletter-form').forEach(form => {
  const btn = form.querySelector('.footer-newsletter-btn');
  const inp = form.querySelector('.footer-newsletter-input');
  btn?.addEventListener('click', () => {
    const email = inp?.value.trim();
    if (!email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      window.DriveEUToast?.show('Veuillez entrer une adresse email valide', 'error');
      return;
    }
    // Simulate API call
    btn.textContent = '✓';
    btn.style.background = 'var(--green)';
    if (inp) inp.value = '';
    window.DriveEUToast?.show('Inscription confirmée ! Merci 🎉', 'success');
    setTimeout(() => { btn.textContent = '→'; btn.style.background = ''; }, 3000);
  });
});

/* ── 12. Progress Bar Animation ─────────────────────────── */
(function initProgressBars() {
  document.querySelectorAll('[data-progress]').forEach(bar => {
    const observer = new IntersectionObserver(entries => {
      if (entries[0].isIntersecting) {
        bar.style.width = bar.dataset.progress + '%';
        observer.unobserve(bar);
      }
    }, { threshold: 0.5 });
    observer.observe(bar);
    bar.style.width = '0%';
  });
})();

/* ── 13. Parallax Hero ───────────────────────────────────── */
(function initParallax() {
  const heroBg = document.querySelector('.hero-bg');
  if (!heroBg) return;
  window.addEventListener('scroll', () => {
    const y = window.scrollY;
    heroBg.style.transform = `translateY(${y * 0.25}px)`;
  }, { passive: true });
})();

/* ── 14. Page Transition ─────────────────────────────────── */
document.addEventListener('DOMContentLoaded', () => {
  document.body.style.opacity = '0';
  document.body.style.transition = 'opacity .3s ease';
  requestAnimationFrame(() => {
    document.body.style.opacity = '1';
  });
});

document.querySelectorAll('a[href]').forEach(link => {
  const href = link.getAttribute('href');
  if (!href || href.startsWith('#') || href.startsWith('mailto') ||
      href.startsWith('tel') || href.startsWith('http') ||
      link.target === '_blank') return;

  link.addEventListener('click', e => {
    e.preventDefault();
    document.body.style.opacity = '0';
    setTimeout(() => { window.location.href = href; }, 200);
  });
});

console.log('%cDriveEU Platform v1.0', 'color:#2563eb;font-size:1.2rem;font-weight:bold');
console.log('%cPlateforme européenne d\'accompagnement au permis de conduire', 'color:#10b981');
