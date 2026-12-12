var Motion = (function () {
  'use strict';

  var lastPage = null;

  function ready() {
    if (typeof window.gsap === 'undefined') return false;
    return !(window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches);
  }

  // Splits a heading into a masked line so it can rise in without the text reflowing.
  function maskTitle(heading) {
    if (!heading || heading.querySelector('.title-mask')) return heading && heading.querySelector('.title-mask > span');
    var inner = document.createElement('span');
    while (heading.firstChild) inner.appendChild(heading.firstChild);
    var mask = document.createElement('span');
    mask.className = 'title-mask';
    mask.appendChild(inner);
    heading.appendChild(mask);
    return inner;
  }

  // GSAP warns on an empty target, so every tween goes through this check.
  function tween(timeline, targets, from, to, at) {
    var list = targets && targets.length !== undefined ? Array.prototype.slice.call(targets) : (targets ? [targets] : []);
    if (list.length) timeline.fromTo(list, from, to, at);
  }

  var NUMBER_SELECTOR = '.stat-card .num, .highlight-value, .meter-value, .issue-stat .n, .big-number, .macro .v';

  function countUp(element) {
    var text = element.firstChild && element.firstChild.nodeType === 3 ? element.firstChild : null;
    if (!text) return;
    var match = /^(\D*)([\d,]+(?:\.\d+)?)(.*)$/.exec(text.nodeValue);
    if (!match) return;
    var target = parseFloat(match[2].replace(/,/g, ''));
    var decimals = (match[2].split('.')[1] || '').length;
    var grouped = match[2].indexOf(',') >= 0;
    var counter = { value: 0 };
    window.gsap.to(counter, {
      value: target, duration: 1.1, ease: 'power3.out',
      onUpdate: function () {
        var shown = counter.value.toFixed(decimals);
        if (grouped) shown = Number(shown).toLocaleString('en-US', { minimumFractionDigits: decimals });
        text.nodeValue = match[1] + shown + match[3];
      }
    });
  }

  function page(root, key) {
    if (!root || !ready()) { lastPage = key; return; }
    var isNewPage = key !== lastPage;
    lastPage = key;
    if (!isNewPage) return;
    var gsap = window.gsap;
    var content = root.querySelector('.content') || root;
    var title = maskTitle(content.querySelector('.page-head h1, .issue-hero h1'));
    var blocks = Array.prototype.slice.call(content.children).filter(function (child) {
      return !child.classList.contains('page-head') && !child.classList.contains('back-admin');
    }).slice(0, 6);

    var timeline = gsap.timeline({ defaults: { ease: 'expo.out' } });
    tween(timeline, title, { yPercent: 105 }, { yPercent: 0, duration: .9 }, 0);
    tween(timeline, content.querySelectorAll('.page-head .sub, .page-head .eyebrow, .page-head .btn'), { opacity: 0 }, { opacity: 1, duration: .6, stagger: .05 }, .25);
    tween(timeline, blocks, { opacity: 0, y: 14 }, { opacity: 1, y: 0, duration: .8, stagger: .06, clearProps: 'transform,opacity' }, .2);
    tween(timeline, content.querySelectorAll('.progress-fill'), { scaleX: 0 }, { scaleX: 1, duration: 1.1, ease: 'power3.out', stagger: .04 }, .35);
    content.querySelectorAll(NUMBER_SELECTOR).forEach(countUp);
    // Revealing the chart left to right reads as the weight changing over time.
    tween(timeline, content.querySelector('svg.trend'), { clipPath: 'inset(0 100% 0 0)' }, { clipPath: 'inset(0 0% 0 0)', duration: 1.4, ease: 'power2.inOut', clearProps: 'clipPath' }, .3);
  }

  function modal(backdrop) {
    if (!backdrop || !ready()) return;
    var sheet = backdrop.firstElementChild;
    var fromBelow = window.innerWidth <= 760;
    window.gsap.fromTo(backdrop, { opacity: 0 }, { opacity: 1, duration: .25, ease: 'power1.out' });
    window.gsap.fromTo(sheet, fromBelow ? { yPercent: 40 } : { y: 18, scale: .98, opacity: 0 },
      fromBelow ? { yPercent: 0, duration: .5, ease: 'expo.out' } : { y: 0, scale: 1, opacity: 1, duration: .45, ease: 'expo.out' });
  }

  function toast(element) {
    if (!element || !ready()) return;
    window.gsap.fromTo(element, { y: 24, opacity: 0 }, { y: 0, opacity: 1, duration: .45, ease: 'back.out(1.6)' });
  }

  // The sign-in screen is the one place the plates move on their own: they roll in once, then stop.
  function login(root) {
    lastPage = null;
    if (!root || !ready()) return;
    var gsap = window.gsap;
    var timeline = gsap.timeline({ defaults: { ease: 'expo.out' } });
    tween(timeline, root.querySelectorAll('.login-art .plate'), { x: 260, rotation: 140, opacity: 0 }, { x: 0, rotation: 0, opacity: .9, duration: 1.6, stagger: .12 }, 0);
    tween(timeline, root.querySelector('.login-art h2'), { y: 30, opacity: 0 }, { y: 0, opacity: 1, duration: 1 }, .35);
    tween(timeline, root.querySelector('.login-art p'), { opacity: 0 }, { opacity: 1, duration: .8 }, .6);
    tween(timeline, root.querySelectorAll('.login-card > *'), { y: 10, opacity: 0 }, { y: 0, opacity: 1, duration: .7, stagger: .05, clearProps: 'transform,opacity' }, .15);
  }

  function reset() { lastPage = null; }

  return { page: page, login: login, modal: modal, toast: toast, reset: reset };
})();
