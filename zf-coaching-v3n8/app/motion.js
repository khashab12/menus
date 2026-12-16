// Motion, in one place. Every screen is drawn as a string and dropped into #app,
// so a mark cannot remember what it showed a moment ago. This file does that
// remembering: when a screen lands, each bar, line, number and glass is compared
// with what the same place showed last time, and it moves only if it is seen for
// the first time or its value changed. A re-render that changes nothing moves
// nothing.
//
// What it moves, and how a screen asks for it:
//   .progress-fill            width, from the last value (or 0) to the new one
//   .zf-draw                  a line (with pathLength="1") draws itself in
//   .stat-card .num, .zf-num  a plain number counts to its new value
//   [data-zf-y]               moves to translateY(data-zf-y px), from the last
//                             value or from data-zf-y0 (the water level)
//   [data-zf-watch]           gets the class "go" when data-zf-value went up
//                             (the drop that falls, the stamp that lands)
//
// Light by rule: one observer, one pass per frame, only transform, opacity,
// stroke and width; nothing moves for a reader who asked for less motion.
(function () {
  var seen = new Map();          // place -> last value shown there
  var done = new WeakSet();      // elements already handled in this render
  var calm = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)');
  var queued = false;

  function still() { return !!(calm && calm.matches); }

  // A place is the screen plus the mark's position on it, so the third bar on
  // the water page is the same place on every render of that page.
  function screenId() {
    var s = window.S || {};
    return (s.role || '') + ':' + (s.role === 'member' ? (s.memberPage || '') : (s.adminPage || ''));
  }

  function restart(el, from, to, set) {
    el.style.transition = 'none';
    set(from);
    void el.getBoundingClientRect();
    el.style.transition = '';
    set(to);
  }

  function bars(root, screen) {
    root.querySelectorAll('.progress-fill').forEach(function (el, i) {
      if (done.has(el)) return;
      done.add(el);
      var to = parseFloat(el.style.width);
      if (!isFinite(to)) return;
      var key = screen + '|bar|' + i;
      var before = seen.get(key);
      seen.set(key, to);
      if (still() || before === to) return;
      restart(el, (before === undefined ? 0 : before) + '%', to + '%', function (v) { el.style.width = v; });
    });
  }

  function lines(root, screen) {
    root.querySelectorAll('.zf-draw').forEach(function (el, i) {
      if (done.has(el)) return;
      done.add(el);
      var value = el.getAttribute('points') || el.getAttribute('d') || '';
      var key = screen + '|line|' + i;
      var before = seen.get(key);
      seen.set(key, value);
      if (still() || before === value) return;
      el.classList.add('zf-from');
      void el.getBoundingClientRect();
      el.classList.remove('zf-from');
    });
  }

  // Only a bare number with one decimal style is counted: "82.5 kg", "14", "0.75 L".
  // Anything with thousands separators, words in front or markup inside is left
  // as it is, because counting it could show a value that never existed.
  var NUMBER = /^(\s*)(-?\d+(?:\.(\d+))?)(\s*[^\d.,\s][\s\S]*|\s*)$/;
  function numbers(root, screen) {
    root.querySelectorAll('.stat-card .num, .zf-num').forEach(function (el, i) {
      if (done.has(el)) return;
      done.add(el);
      if (el.childNodes.length !== 1 || el.firstChild.nodeType !== 3) return;
      var text = el.firstChild.nodeValue;
      var m = NUMBER.exec(text);
      if (!m) return;
      var to = parseFloat(m[2]);
      var decimals = m[3] ? m[3].length : 0;
      var key = screen + '|num|' + i;
      var before = seen.get(key);
      seen.set(key, to);
      if (still() || before === to) return;
      var from = before === undefined ? 0 : before;
      var node = el.firstChild;
      var start = performance.now();
      var span = 650;
      (function step(now) {
        if (!node.isConnected) return;
        var p = Math.min(1, (now - start) / span);
        p = 1 - Math.pow(1 - p, 3);
        node.nodeValue = m[1] + (from + (to - from) * p).toFixed(decimals) + m[4];
        if (p < 1) requestAnimationFrame(step);
        else node.nodeValue = text;
      })(start);
    });
  }

  function levels(root, screen) {
    root.querySelectorAll('[data-zf-y]').forEach(function (el, i) {
      if (done.has(el)) return;
      done.add(el);
      var to = parseFloat(el.getAttribute('data-zf-y'));
      if (!isFinite(to)) return;
      var key = screen + '|y|' + i;
      var before = seen.get(key);
      seen.set(key, to);
      var start = before === undefined ? parseFloat(el.getAttribute('data-zf-y0')) : before;
      var set = function (v) { el.style.transform = 'translateY(' + v + 'px)'; };
      if (still() || before === to || !isFinite(start)) { set(to); return; }
      restart(el, start, to, set);
    });
  }

  function events(root) {
    root.querySelectorAll('[data-zf-watch]').forEach(function (el) {
      if (done.has(el)) return;
      done.add(el);
      var key = 'watch|' + el.getAttribute('data-zf-watch');
      var to = parseFloat(el.getAttribute('data-zf-value'));
      var before = seen.get(key);
      seen.set(key, to);
      if (still() || before === undefined || !(to > before)) return;
      el.classList.remove('go');
      void el.getBoundingClientRect();
      el.classList.add('go');
    });
  }

  function pass() {
    queued = false;
    var root = document.getElementById('app');
    if (!root) return;
    var screen = screenId();
    bars(root, screen);
    lines(root, screen);
    numbers(root, screen);
    levels(root, screen);
    events(root);
  }

  function startMotion() {
    var root = document.getElementById('app');
    if (!root || typeof MutationObserver === 'undefined') return;
    new MutationObserver(function () {
      if (queued) return;
      queued = true;
      requestAnimationFrame(pass);
    }).observe(root, { childList: true, subtree: true });
    pass();
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', startMotion);
  else startMotion();
})();
