// Day and night, chosen by the reader.
//
// The stylesheets write the night colours inside @media (prefers-color-scheme:
// dark), so until now the phone's own setting decided and there was no switch.
// This file keeps those rules as they are and only changes the condition they
// answer to: "all" when the reader chose night, "not all" when he chose day, and
// the original condition when he has not chosen. One choice, kept on this device.
(function () {
  var KEY = 'zf.theme';
  var ORIGINAL = typeof WeakMap === 'function' ? new WeakMap() : null;

  function storedChoice() {
    try { var v = localStorage.getItem(KEY); return v === 'light' || v === 'dark' ? v : ''; } catch (err) { return ''; }
  }
  function systemDark() {
    return !!(window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches);
  }
  function current() {
    var v = storedChoice();
    return v || (systemDark() ? 'dark' : 'light');
  }

  function walk(rules, choice) {
    for (var i = 0; i < rules.length; i++) {
      var rule = rules[i];
      if (rule.media && rule.cssRules) {
        var original = ORIGINAL && ORIGINAL.has(rule) ? ORIGINAL.get(rule) : rule.media.mediaText;
        if (ORIGINAL && !ORIGINAL.has(rule)) ORIGINAL.set(rule, original);
        var dark = /prefers-color-scheme:\s*dark/.test(original);
        var light = /prefers-color-scheme:\s*light/.test(original);
        if (dark || light) {
          var want = !choice ? original : ((choice === 'dark') === dark ? 'all' : 'not all');
          if (rule.media.mediaText !== want) rule.media.mediaText = want;
        }
        walk(rule.cssRules, choice);
      }
    }
  }

  function apply() {
    var choice = storedChoice();
    for (var i = 0; i < document.styleSheets.length; i++) {
      var sheet = document.styleSheets[i];
      var rules;
      try { rules = sheet.cssRules; } catch (err) { continue; }
      if (rules) walk(rules, choice);
    }
    document.documentElement.style.colorScheme = choice || 'light dark';
    document.documentElement.setAttribute('data-theme', current());
    var buttons = document.querySelectorAll('[data-theme-toggle]');
    for (var b = 0; b < buttons.length; b++) buttons[b].innerHTML = icon();
  }

  // The icon shows where a press takes you: a moon by day, a sun by night.
  function icon() {
    return current() === 'dark'
      ? '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" aria-hidden="true"><circle cx="12" cy="12" r="4.2"/><path d="M12 2.5v2.2M12 19.3v2.2M2.5 12h2.2M19.3 12h2.2M5.3 5.3l1.6 1.6M17.1 17.1l1.6 1.6M5.3 18.7l1.6-1.6M17.1 6.9l1.6-1.6"/></svg>'
      : '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round" aria-hidden="true"><path d="M20.5 14.2A8.5 8.5 0 0 1 9.8 3.5a8.5 8.5 0 1 0 10.7 10.7z"/></svg>';
  }

  function set(next) {
    try { localStorage.setItem(KEY, next); } catch (err) { /* lasts the visit */ }
    apply();
  }

  window.zfTheme = {
    current: current,
    icon: icon,
    apply: apply,
    toggle: function () { set(current() === 'dark' ? 'light' : 'dark'); },
    button: function (extraClass) {
      var label = typeof tr === 'function' ? tr('theme.toggle') : 'Day / night';
      return '<button type="button" class="' + (extraClass || 'ev-icon-btn') + '" data-theme-toggle title="' + label + '" aria-label="' + label + '">' + icon() + '</button>';
    }
  };

  document.addEventListener('click', function (event) {
    var b = event.target && event.target.closest ? event.target.closest('[data-theme-toggle]') : null;
    if (!b) return;
    event.preventDefault();
    window.zfTheme.toggle();
  });

  apply();
  // Sheets that finish loading after this script, and screens drawn later, get
  // the same choice.
  document.addEventListener('DOMContentLoaded', apply);
  window.addEventListener('load', apply);
  if (window.matchMedia) {
    var mq = window.matchMedia('(prefers-color-scheme: dark)');
    var follow = function () { if (!storedChoice()) apply(); };
    if (mq.addEventListener) mq.addEventListener('change', follow); else if (mq.addListener) mq.addListener(follow);
  }
})();
