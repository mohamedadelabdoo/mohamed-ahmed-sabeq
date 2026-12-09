/* Mohamed Ahmed Sabeq — site behaviour
   Theme toggle (remembered), language toggle EN/AR with RTL (remembered),
   scroll reveals, reading progress, active nav link. */
(function () {
  'use strict';

  var root = document.documentElement;
  var THEME_KEY = 'mas-theme';
  var LANG_KEY = 'mas-lang';

  /* ---------------- language ---------------- */
  var langBtn = document.getElementById('langToggle');
  var T = {
    en: {
      themeToDark: 'Switch to dark theme',
      themeToLight: 'Switch to light theme',
      langToAr: 'Switch language to Arabic',
      langToEn: 'Switch language to English'
    },
    ar: {
      themeToDark: 'التبديل إلى الوضع الليلي',
      themeToLight: 'التبديل إلى الوضع النهاري',
      langToAr: 'تحويل اللغة إلى العربية',
      langToEn: 'تحويل اللغة إلى الإنجليزية'
    }
  };
  var currentLang = root.getAttribute('data-lang') === 'ar' ? 'ar' : 'en';

  function label(key) {
    var pack = T[currentLang] || T.en;
    return pack[key] || T.en[key];
  }

  /* ---------------- theme ---------------- */
  var themeBtn = document.getElementById('themeToggle');
  var themeColor = document.getElementById('themeColor');
  var THEME_COLORS = { light: '#f4f2ec', dark: '#0c1216' };

  function applyTheme(theme, persist) {
    root.setAttribute('data-theme', theme);
    if (themeBtn) {
      themeBtn.setAttribute('aria-pressed', theme === 'dark' ? 'true' : 'false');
      themeBtn.setAttribute('aria-label', label(theme === 'dark' ? 'themeToLight' : 'themeToDark'));
    }
    if (themeColor) themeColor.setAttribute('content', THEME_COLORS[theme] || THEME_COLORS.light);
    if (persist) {
      try { localStorage.setItem(THEME_KEY, theme); } catch (e) {}
    }
  }

  if (themeBtn) {
    themeBtn.addEventListener('click', function () {
      var next = root.getAttribute('data-theme') === 'dark' ? 'light' : 'dark';
      applyTheme(next, true);
    });
    applyTheme(root.getAttribute('data-theme') === 'dark' ? 'dark' : 'light', false);
  }

  function applyLang(lang, persist) {
    currentLang = lang;
    root.setAttribute('data-lang', lang);
    root.setAttribute('lang', lang);
    root.setAttribute('dir', lang === 'ar' ? 'rtl' : 'ltr');
    document.title = lang === 'ar'
      ? 'محمد أحمد سابق | مهندس إنشائي'
      : 'Mohamed Ahmed Sabeq | Structural Engineer';
    if (langBtn) {
      langBtn.setAttribute('aria-pressed', lang === 'ar' ? 'true' : 'false');
      langBtn.setAttribute('aria-label', label(lang === 'ar' ? 'langToEn' : 'langToAr'));
    }
    if (themeBtn) {
      themeBtn.setAttribute('aria-label', label(root.getAttribute('data-theme') === 'dark' ? 'themeToLight' : 'themeToDark'));
    }
    if (persist) {
      try { localStorage.setItem(LANG_KEY, lang); } catch (e) {}
    }
  }

  if (langBtn) {
    langBtn.addEventListener('click', function () {
      applyLang(currentLang === 'ar' ? 'en' : 'ar', true);
    });
  }
  applyLang(currentLang, false);


  /* ---------------- portrait photo ---------------- */
  var photo = document.querySelector('.portrait-photo');
  if (photo) {
    var frame = photo.closest('.portrait-frame');
    var markPhoto = function () {
      if (frame) frame.classList.toggle('has-photo', !!(photo.complete && photo.naturalWidth > 0));
    };
    markPhoto();
    photo.addEventListener('load', markPhoto);
    photo.addEventListener('error', markPhoto);
  }

  /* ---------------- scroll reveals ---------------- */
  var reveals = Array.prototype.slice.call(document.querySelectorAll('.reveal'));
  var meters = Array.prototype.slice.call(document.querySelectorAll('.meter'));
  var reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  if (!('IntersectionObserver' in window) || reduce) {
    reveals.forEach(function (el) { el.classList.add('in'); });
    meters.forEach(function (el) { el.classList.add('is-in'); });
  } else {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          entry.target.classList.add('in');
          io.unobserve(entry.target);
        }
      });
    }, { rootMargin: '0px 0px -8% 0px', threshold: 0.12 });
    reveals.forEach(function (el) { io.observe(el); });

    var mo = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          entry.target.classList.add('is-in');
          mo.unobserve(entry.target);
        }
      });
    }, { threshold: 0.35 });
    meters.forEach(function (el) { mo.observe(el); });
  }

  /* ---------------- reading progress ---------------- */
  var bar = document.querySelector('.progress span');
  var ticking = false;

  function updateProgress() {
    if (!bar) return;
    var doc = document.documentElement;
    var max = doc.scrollHeight - window.innerHeight;
    var pct = max > 0 ? Math.min(100, Math.max(0, (window.scrollY / max) * 100)) : 0;
    bar.style.width = pct.toFixed(2) + '%';
    ticking = false;
  }

  window.addEventListener('scroll', function () {
    if (!ticking) {
      ticking = true;
      window.requestAnimationFrame(updateProgress);
    }
  }, { passive: true });
  updateProgress();

  /* ---------------- active nav ---------------- */
  var navLinks = Array.prototype.slice.call(document.querySelectorAll('.nav a'));
  var sections = navLinks.map(function (a) {
    return document.querySelector(a.getAttribute('href'));
  }).filter(Boolean);

  if ('IntersectionObserver' in window && sections.length) {
    var so = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (!entry.isIntersecting) return;
        navLinks.forEach(function (a) {
          a.classList.toggle('is-active', a.getAttribute('href') === '#' + entry.target.id);
        });
      });
    }, { rootMargin: '-45% 0px -50% 0px', threshold: 0 });
    sections.forEach(function (s) { so.observe(s); });
  }


  /* ---------------- print / save as PDF ---------------- */
  Array.prototype.forEach.call(document.querySelectorAll('[data-print]'), function (btn) {
    btn.addEventListener('click', function () { window.print(); });
  });

  /* ---------------- year ---------------- */
  var year = document.getElementById('year');
  if (year) year.textContent = String(new Date().getFullYear());
})();
