// The legal pages read the same language setting the app writes (zf.lang, and
// the older zf.landing.lang), so a reader who chose English inside the app does
// not land on an Arabic page. Arabic is the site's default.
//
// This file is loaded in <head>, not at the end of the body: it puts the
// language class on <html> before anything is painted, so an English reader
// never gets one frame of a right-to-left page.
(function () {
  var KEY = 'zf.lang';
  var LEGACY = 'zf.landing.lang';

  function stored() {
    try {
      var own = localStorage.getItem(KEY);
      if (own === 'en' || own === 'ar') return own;
      var old = localStorage.getItem(LEGACY);
      if (old === 'en' || old === 'ar') return old;
    } catch (err) { /* private mode: the choice lasts the page */ }
    return 'ar';
  }

  var LANG = stored();

  function paint() {
    var root = document.documentElement;
    root.lang = LANG;
    root.dir = LANG === 'en' ? 'ltr' : 'rtl';
    root.className = LANG === 'en' ? 'legal-lang-en' : 'legal-lang-ar';
    var title = root.getAttribute('data-title-' + LANG);
    if (title) document.title = title;
    var button = document.querySelector('[data-legal-lang]');
    if (button) {
      // The button says what you would get, not what you are reading, the way
      // the app's own language switch does.
      button.textContent = LANG === 'en' ? 'عربي' : 'English';
      button.setAttribute('lang', LANG === 'en' ? 'ar' : 'en');
      button.setAttribute('aria-label', LANG === 'en' ? 'التبديل إلى العربية' : 'Switch to English');
    }
  }

  // Before the body exists only the document element is there, and that is the
  // part that decides direction, so this half is enough to stop the flash.
  paint();

  document.addEventListener('DOMContentLoaded', function () {
    paint();
    var button = document.querySelector('[data-legal-lang]');
    if (!button) return;
    button.addEventListener('click', function () {
      LANG = LANG === 'en' ? 'ar' : 'en';
      try {
        localStorage.setItem(KEY, LANG);
        localStorage.setItem(LEGACY, LANG);
      } catch (err) { /* private mode: the choice lasts the page */ }
      paint();
    });
  });
})();
