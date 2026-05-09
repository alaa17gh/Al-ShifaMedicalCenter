/* ============================================================
   AL-SHIFA MEDICAL CENTER — LANGUAGE / i18n MODULE
   Usage:
     - Elements with data-i18n="section.key" are auto-translated
     - Elements with data-i18n-ph="section.key" get placeholder set
     - Elements with data-i18n-aria="section.key" get aria-label set
     - Call window.t('section.key') anywhere to get a string
   ============================================================ */

(function () {
  'use strict';

  const STORAGE_KEY = 'alshifa_lang';
  const DEFAULT_LANG = 'en';
  const LANGS = ['en', 'ar'];

  let _translations = {};
  let _currentLang = DEFAULT_LANG;

  /* ── Resolve a dot-notation key from the translations object ── */
  function resolve(obj, path) {
    if (!path) return '';
    const parts = path.split('.');
    let cur = obj;
    for (const p of parts) {
      if (cur == null || typeof cur !== 'object') return '';
      cur = cur[p];
    }
    return cur != null ? String(cur) : '';
  }

  /* ── Public helper: t('nav.home') ── */
  window.t = function (key) {
    return resolve(_translations, key) || key;
  };

  /* ── Apply translations to every data-i18n element ── */
  function applyTranslations(root) {
    root = root || document;

    root.querySelectorAll('[data-i18n]').forEach(function (el) {
      const key = el.getAttribute('data-i18n');
      const val = resolve(_translations, key);
      if (val) el.textContent = val;
    });

    root.querySelectorAll('[data-i18n-html]').forEach(function (el) {
      const key = el.getAttribute('data-i18n-html');
      const val = resolve(_translations, key);
      if (val) el.innerHTML = val;
    });

    root.querySelectorAll('[data-i18n-ph]').forEach(function (el) {
      const key = el.getAttribute('data-i18n-ph');
      const val = resolve(_translations, key);
      if (val) el.setAttribute('placeholder', val);
    });

    root.querySelectorAll('[data-i18n-aria]').forEach(function (el) {
      const key = el.getAttribute('data-i18n-aria');
      const val = resolve(_translations, key);
      if (val) el.setAttribute('aria-label', val);
    });

    root.querySelectorAll('[data-i18n-title]').forEach(function (el) {
      const key = el.getAttribute('data-i18n-title');
      const val = resolve(_translations, key);
      if (val) el.setAttribute('title', val);
    });

    /* Page <title> */
    const pageTitleEl = document.querySelector('meta[name="i18n-page-title"]');
    if (pageTitleEl) {
      const key = pageTitleEl.getAttribute('content');
      const val = resolve(_translations, key);
      if (val) document.title = val + ' | ' + resolve(_translations, 'common.hospital_name');
    }
  }

  /* ── Set direction, lang attr, font family ── */
  function applyDirection(lang) {
    const dir = lang === 'ar' ? 'rtl' : 'ltr';
    document.documentElement.setAttribute('dir', dir);
    document.documentElement.setAttribute('lang', lang);

    /* Swap Google Font link tags if present */
    const fontEn = document.getElementById('font-en');
    const fontAr = document.getElementById('font-ar');
    if (fontEn) fontEn.disabled = (lang === 'ar');
    if (fontAr) fontAr.disabled = (lang === 'en');

    /* CSS font-family fallback via body class */
    document.body.classList.toggle('lang-ar', lang === 'ar');
    document.body.classList.toggle('lang-en', lang === 'en');
  }

  /* ── Update the language toggle button label ── */
  function updateLangBtn(lang) {
    const btns = document.querySelectorAll('.lang-btn');
    btns.forEach(function (btn) {
      const label = lang === 'en' ? 'عربي' : 'English';
      btn.textContent = label;
      btn.setAttribute('aria-label', lang === 'en' ? 'Switch to Arabic' : 'Switch to English');
    });
  }

  /* ── Core: load JSON and apply ── */
  function loadLang(lang, callback) {
    const url = lang + '.json';
    fetch(url)
      .then(function (res) {
        if (!res.ok) throw new Error('Failed to load ' + url);
        return res.json();
      })
      .then(function (data) {
        _translations = data;
        _currentLang = lang;
        localStorage.setItem(STORAGE_KEY, lang);
        applyDirection(lang);
        applyTranslations();
        updateLangBtn(lang);
        document.dispatchEvent(new CustomEvent('langchange', { detail: { lang: lang } }));
        if (typeof callback === 'function') callback();
      })
      .catch(function (err) {
        console.warn('[lang.js] ' + err.message);
      });
  }

  /* ── Toggle between en / ar ── */
  function toggleLang() {
    const next = _currentLang === 'en' ? 'ar' : 'en';
    loadLang(next);
  }

  /* ── Wire up all .lang-btn clicks ── */
  function bindButtons() {
    document.addEventListener('click', function (e) {
      if (e.target.closest('.lang-btn')) {
        toggleLang();
      }
    });
  }

  /* ── Init: read saved preference or browser lang ── */
  function init() {
    let saved = localStorage.getItem(STORAGE_KEY);
    if (!saved || !LANGS.includes(saved)) {
      const browser = (navigator.language || navigator.userLanguage || 'en').slice(0, 2).toLowerCase();
      saved = browser === 'ar' ? 'ar' : DEFAULT_LANG;
    }
    bindButtons();
    loadLang(saved);
  }

  /* ── Expose for programmatic use ── */
  window.LangModule = {
    get current() { return _currentLang; },
    load: loadLang,
    toggle: toggleLang,
    translate: applyTranslations,
    t: window.t
  };

  /* ── Boot ── */
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})();
