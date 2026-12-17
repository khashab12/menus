// The one place a key becomes words. Every screen asks this, so the app speaks the
// reader's language everywhere and a missing key shows the key itself instead of an
// empty space that nobody notices.
//
// The language is one setting for the whole site: the landing page and the app read
// the same key, so a person who chose English on the way in does not land in Arabic
// after signing in. Arabic is the default; English is the second dictionary and the
// fallback in both directions, so a key that exists in only one of them still reads.
(function () {
  var AR = window.ZF_AR || {};
  var EN = window.ZF_EN || {};
  var KEY = 'zf.lang';
  var LEGACY = 'zf.landing.lang';

  function readStored() {
    try {
      var own = localStorage.getItem(KEY);
      if (own === 'en' || own === 'ar') return own;
      var old = localStorage.getItem(LEGACY);
      if (old === 'en' || old === 'ar') return old;
    } catch (err) { /* private mode: the choice lasts the page */ }
    return 'ar';
  }

  var LANG = readStored();
  window.ZF_LANG = LANG;

  // The dictionaries are read at call time, not captured once: the English file
  // arrives after this one (lazily, when someone asks for English), and a copy
  // taken at load would stay empty and leave the page in Arabic for ever.
  function dictAr() { return window.ZF_AR || AR; }
  function dictEn() { return window.ZF_EN || EN; }

  function tr(key, vars) {
    var ar = dictAr(), en = dictEn();
    var text = LANG === 'en' ? (en[key] != null ? en[key] : ar[key]) : (ar[key] != null ? ar[key] : en[key]);
    if (text == null) return key;
    if (!vars) return String(text);
    return String(text).replace(/\{(\w+)\}/g, function (match, name) {
      return vars[name] == null ? match : String(vars[name]);
    });
  }

  // A date the way the reader says it: 14 ديسمبر 2026 in Arabic, 14 December 2026 in
  // English. The page's own fmtDate says it the English way, so screens call this.
  var MONTHS_AR = ['يناير', 'فبراير', 'مارس', 'أبريل', 'مايو', 'يونيو', 'يوليو', 'أغسطس', 'سبتمبر', 'أكتوبر', 'نوفمبر', 'ديسمبر'];
  var MONTHS_EN = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
  function trDate(value, opts) {
    if (!value) return '—';
    var raw = String(value);
    var d = new Date(/T|\d{2}:\d{2}/.test(raw) ? raw : raw + 'T00:00:00');
    if (isNaN(d.getTime())) return '—';
    var text = LANG === 'en'
      ? d.getDate() + ' ' + MONTHS_EN[d.getMonth()]
      : d.getDate() + ' ' + MONTHS_AR[d.getMonth()];
    if (!opts || opts.year !== false) text += ' ' + d.getFullYear();
    return text;
  }

  // A number and the word it counts, said the way the reader says it. Arabic has
  // six forms and English two, so every counter asks this instead of pasting a
  // number beside a word: 1 تمرين, 2 تمرينان, 3 تمارين, 11 تمرينًا.
  function pluralWord(n, noun) {
    var num = Number(n);
    if (!isFinite(num)) num = 0;
    num = Math.floor(num);
    var form;
    if (LANG === 'en') {
      form = num === 1 ? 'one' : 'other';
    } else {
      var rest = num % 100;
      if (num === 0) form = 'zero';
      else if (num === 1) form = 'one';
      else if (num === 2) form = 'two';
      else if (rest >= 3 && rest <= 10) form = 'few';
      else if (rest >= 11 && rest <= 99) form = 'many';
      else form = 'other';
    }
    var key = 'plural.' + noun + '.' + form;
    var word = tr(key);
    if (word === key) word = tr('plural.' + noun + '.other');
    return word;
  }

  // The number and the word together. A count box already shows the number, so
  // a label beside it asks pluralWord instead and never says the number twice.
  function countLabel(n, noun) {
    var num = Number(n);
    if (!isFinite(num)) num = 0;
    num = Math.floor(num);
    return num + ' ' + pluralWord(num, noun);
  }

  function lang() { return LANG; }

  // Switching language is a decision about the page, not about one screen: the
  // document's own lang and dir change here, the choice is written down, and the
  // page re-renders through the hook index.html installs.
  function setLang(next) {
    LANG = next === 'en' ? 'en' : 'ar';
    window.ZF_LANG = LANG;
    try {
      localStorage.setItem(KEY, LANG);
      localStorage.setItem(LEGACY, LANG);
    } catch (err) { /* private mode: the choice lasts the page */ }
    document.documentElement.lang = LANG;
    document.documentElement.dir = LANG === 'ar' ? 'rtl' : 'ltr';
    // English lives in a second file. Fetch it before the page is painted again,
    // or the switch redraws Arabic words in an English page.
    if (LANG === 'en' && !window.ZF_EN) {
      var s = document.createElement('script');
      s.src = window.ZF_EN_SRC || 'i18n/en.js';
      s.onload = function () { if (typeof window.onLangChange === 'function') window.onLangChange(LANG); };
      s.onerror = function () { if (typeof window.onLangChange === 'function') window.onLangChange(LANG); };
      document.head.appendChild(s);
      return;
    }
    if (typeof window.onLangChange === 'function') window.onLangChange(LANG);
  }

  // tr, not t: a lot of the page's callbacks already use t as a parameter name.
  window.tr = tr;
  window.countLabel = countLabel;
  window.pluralWord = pluralWord;
  window.trDate = trDate;
  window.lang = lang;
  window.setLang = setLang;
})();
