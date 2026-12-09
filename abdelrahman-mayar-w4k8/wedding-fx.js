/*!
 * wedding-fx.js — GSAP intro + animations for Abdelrahman & Mayar
 * Drop-in: <script src="/wedding-fx.js" defer></script>
 * - Envelope "open invitation" screen: the tap starts the music (phones block autoplay)
 * - Hero timeline, focus-pull names with gold glow, countdown pop, scroll reveals, falling petals
 */
(function () {
  if (window.__weddingFx) return;
  window.__weddingFx = true;

  var REDUCED = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;
  var SAGE = '#a9b488', INK = '#232d1f', CREAM = '#f6f2e8', GOLD = '#c8a96a';

  function load(src) {
    return new Promise(function (res, rej) {
      var s = document.createElement('script');
      s.src = src; s.onload = res; s.onerror = rej;
      document.head.appendChild(s);
    });
  }
  function $(sel, root) { return (root || document).querySelector(sel); }
  function $$(sel, root) { return Array.prototype.slice.call((root || document).querySelectorAll(sel)); }
  function byClass(part, root) { return $$('[class*="' + part + '"]', root); }

  /* ---------- styles ---------- */
  var css = '' +
    '#wfx-intro{position:fixed;inset:0;z-index:9999;display:flex;align-items:center;justify-content:center;flex-direction:column;gap:clamp(18px,4vh,36px);padding:24px;' +
    'background:radial-gradient(120% 90% at 50% 40%,#eef0e2 0%,#d9dfc4 55%,' + SAGE + ' 100%);overflow:hidden;perspective:1200px}' +
    '#wfx-intro .wfx-env{position:relative;width:min(78vw,360px,52vh);aspect-ratio:1.45;flex:none;filter:drop-shadow(0 24px 40px rgba(35,45,31,.28))}' +
    '#wfx-intro .wfx-back,#wfx-intro .wfx-front,#wfx-intro .wfx-flap{position:absolute;left:0;width:100%}' +
    '#wfx-intro .wfx-back{inset:0;background:#e9e3d2;border-radius:6px}' +
    '#wfx-intro .wfx-card{position:absolute;left:7%;right:7%;top:8%;bottom:8%;background:' + CREAM + ';border-radius:4px;' +
    'display:flex;flex-direction:column;align-items:center;justify-content:center;gap:.2em;box-shadow:0 2px 10px rgba(0,0,0,.08);' +
    'font-family:var(--wfx-script,Parisienne,cursive);color:' + INK + ';text-align:center}' +
    '#wfx-intro .wfx-card b{font-weight:400;font-size:clamp(22px,6vw,30px);line-height:1.1}' +
    '#wfx-intro .wfx-card i{font-style:normal;font-family:Georgia,serif;font-size:11px;letter-spacing:.3em;text-transform:uppercase;opacity:.7}' +
    '#wfx-intro .wfx-front{bottom:0;height:100%;background:linear-gradient(160deg,#f1ecdf,#e3dcc8);' +
    'clip-path:polygon(0 0,50% 55%,100% 0,100% 100%,0 100%);border-radius:6px}' +
    '#wfx-intro .wfx-flap{top:0;height:62%;background:linear-gradient(180deg,#ebe5d4,#ddd5bf);clip-path:polygon(0 0,100% 0,50% 100%);' +
    'transform-origin:50% 0;z-index:3;backface-visibility:hidden}' +
    '#wfx-intro .wfx-seal{position:absolute;left:50%;top:62%;width:64px;height:64px;margin:-32px 0 0 -32px;border-radius:50%;z-index:4;' +
    'background:radial-gradient(circle at 35% 30%,#8a9a62,#5f6e3f 70%);color:' + CREAM + ';display:flex;align-items:center;justify-content:center;' +
    'font-family:var(--wfx-script,Parisienne,cursive);font-size:26px;box-shadow:0 4px 12px rgba(0,0,0,.3),inset 0 -3px 6px rgba(0,0,0,.25)}' +
    '#wfx-intro .wfx-cta{display:flex;flex-direction:column;align-items:center;gap:10px}' +
    '#wfx-intro button{font:inherit;font-family:Georgia,serif;letter-spacing:.25em;text-transform:uppercase;font-size:12px;color:' + CREAM + ';' +
    'background:' + INK + ';border:0;border-radius:999px;padding:14px 26px;cursor:pointer;box-shadow:0 8px 24px rgba(35,45,31,.3)}' +
    '#wfx-intro .wfx-hint{font-family:Georgia,serif;font-size:11px;color:' + INK + ';opacity:.6;letter-spacing:.1em}' +
    '#wfx-intro .wfx-names{text-align:center;line-height:1.1;font-family:var(--wfx-script,Parisienne,cursive);' +
    'color:' + INK + ';font-size:clamp(30px,min(8vw,7vh),46px)}' +
    '#wfx-petals{position:fixed;inset:0;pointer-events:none;z-index:5}' +
    'html.wfx-lock,html.wfx-lock body{overflow:hidden!important;height:100%}';
  try {
    var h = document.querySelector('h1 span') || document.querySelector('h1');
    if (h) document.documentElement.style.setProperty('--wfx-script', getComputedStyle(h).fontFamily);
  } catch (e) {}
  var st = document.createElement('style');
  st.textContent = css;
  document.head.appendChild(st);

  /* ---------- intro (built immediately so the page never flashes) ---------- */
  var intro = document.createElement('div');
  intro.id = 'wfx-intro';
  intro.innerHTML =
    '<div class="wfx-names">Abdelrahman &amp; Mayar</div>' +
    '<div class="wfx-env">' +
    '  <div class="wfx-back"></div>' +
    '  <div class="wfx-card"><i>You are invited</i><b>Abdelrahman<br>&amp; Mayar</b><i>11 · 12 · 2026</i></div>' +
    '  <div class="wfx-front"></div>' +
    '  <div class="wfx-flap"></div>' +
    '  <div class="wfx-seal">AM</div>' +
    '</div>' +
    '<div class="wfx-cta"><button type="button">Open invitation</button>' +
    '<span class="wfx-hint">♪ with music</span></div>';
  document.documentElement.classList.add('wfx-lock');
  (document.body || document.documentElement).appendChild(intro);

  var gsapReady = (window.gsap ? Promise.resolve() :
    load('https://cdn.jsdelivr.net/npm/gsap@3.12.5/dist/gsap.min.js'))
    .then(function () {
      return window.ScrollTrigger ? null : load('https://cdn.jsdelivr.net/npm/gsap@3.12.5/dist/ScrollTrigger.min.js');
    })
    .then(function () { gsap.registerPlugin(ScrollTrigger); });

  function startMusic() {
    var audio = $('audio');
    var btn = byClass('musicBtn')[0];
    if (!audio) return;
    if (!audio.paused) return;
    // Use the site's own button so its play/pause icon stays in sync
    if (btn) btn.click(); else audio.play().catch(function () {});
    // fade the volume in
    try {
      audio.volume = 0;
      var v = 0, t = setInterval(function () {
        v = Math.min(1, v + 0.05); audio.volume = v;
        if (v >= 1) clearInterval(t);
      }, 120);
    } catch (e) {}
  }

  /* ---------- falling petals ---------- */
  function petals() {
    if (REDUCED) return;
    var c = document.createElement('canvas');
    c.id = 'wfx-petals';
    document.body.appendChild(c);
    var ctx = c.getContext('2d'), W, H, dpr = Math.min(2, window.devicePixelRatio || 1);
    function size() { W = innerWidth; H = innerHeight; c.width = W * dpr; c.height = H * dpr; ctx.setTransform(dpr, 0, 0, dpr, 0, 0); }
    size(); addEventListener('resize', size);
    var cols = ['rgba(255,255,255,.9)', 'rgba(246,242,232,.95)', 'rgba(232,214,214,.9)', 'rgba(200,169,106,.55)'];
    var P = [];
    var n = innerWidth < 600 ? 18 : 30;
    for (var i = 0; i < n; i++) P.push(make(true));
    function make(any) {
      return { x: Math.random() * W, y: any ? Math.random() * H : -20, r: 4 + Math.random() * 6, vy: .4 + Math.random() * .8,
        sw: Math.random() * 6.28, sp: .01 + Math.random() * .02, rot: Math.random() * 6.28, vr: (Math.random() - .5) * .04,
        c: cols[(Math.random() * cols.length) | 0] };
    }
    (function tick() {
      ctx.clearRect(0, 0, W, H);
      for (var i = 0; i < P.length; i++) {
        var p = P[i];
        p.sw += p.sp; p.y += p.vy; p.x += Math.sin(p.sw) * .6; p.rot += p.vr;
        if (p.y > H + 20) P[i] = make(false);
        ctx.save(); ctx.translate(p.x, p.y); ctx.rotate(p.rot); ctx.scale(1, .55 + .45 * Math.abs(Math.sin(p.sw)));
        ctx.fillStyle = p.c; ctx.beginPath(); ctx.ellipse(0, 0, p.r, p.r * .6, 0, 0, 6.283); ctx.fill(); ctx.restore();
      }
      requestAnimationFrame(tick);
    })();
  }

  /* ---------- page animations after the envelope opens ----------
   * Note: the invitation is one tall artwork with absolutely positioned
   * text spans. Never put a transform on a wrapper of those spans (it would
   * become their containing block and move them), and never move the spans
   * with x/y (they are centred with translate). Only opacity/scale/blur.
   */
  function animatePage() {
    var vh = innerHeight;
    var texts = byClass('Home_invitationText');
    var names = $$('h1 [class*="Home_invitationText"]');
    var discs = byClass('Disc_disc');
    var doves = byClass('Dove_dove');
    var layers = byClass('Home_pageLayer');
    var cells = byClass('Home_countdownCell');
    var locBtn = byClass('Home_locationBtn')[0];
    var card = byClass('Home_rsvpCard')[0];
    function inHero(el) { return el.getBoundingClientRect().top < vh * .95; }

    var tl = gsap.timeline({ defaults: { ease: 'power3.out' } });

    // names: soft focus-pull, one after another
    tl.from(names, { opacity: 0, scale: .6, filter: 'blur(12px)', duration: 1.3, stagger: .35, ease: 'back.out(1.4)' }, .2);

    var heroRest = texts.filter(function (t) { return names.indexOf(t) < 0 && inHero(t); });
    if (heroRest.length) tl.from(heroRest, { opacity: 0, scale: .9, filter: 'blur(8px)', duration: .9, stagger: .15 }, 1.2);
    if (cells.length && inHero(cells[0])) tl.from(cells, { opacity: 0, scale: .4, duration: .7, stagger: .1, ease: 'back.out(2)' }, '-=.4');

    // doves fly in: use the individual translate/rotate properties so the
    // site's own flip (scaleX(-1)) and wing animation are left alone
    doves.forEach(function (d, i) {
      var flipped = /matrix\(-1/.test(getComputedStyle(d).transform);
      var dx = flipped ? 260 : -260;
      var vars = { translate: dx + 'px -160px', rotate: (flipped ? 20 : -20) + 'deg', opacity: 0, duration: 2, ease: 'power2.out' };
      if (inHero(d)) tl.from(d, vars, .4 + i * .25);
      else gsap.from(d, Object.assign(vars, { scrollTrigger: { trigger: d, start: 'top 90%', once: true } }));
    });

    // name glow after they land
    tl.add(function () {
      gsap.to(names, { textShadow: '0 0 18px rgba(200,169,106,.85)', duration: 1.6, ease: 'sine.inOut', yoyo: true, repeat: -1, stagger: .4 });
    });

    // countdown seconds pulse
    var nums = byClass('Home_countdownNum');
    var sec = nums[nums.length - 1];
    if (sec && window.MutationObserver) {
      new MutationObserver(function () {
        gsap.fromTo(sec, { scale: 1.3, color: GOLD }, { scale: 1, color: INK, duration: .55, ease: 'power2.out', overwrite: true });
      }).observe(sec, { childList: true, characterData: true, subtree: true });
    }

    /* ----- scroll reveals ----- */
    function reveal(el, vars) {
      gsap.from(el, Object.assign({ opacity: 0, duration: 1.1, ease: 'power3.out',
        scrollTrigger: { trigger: el, start: 'top 88%', once: true } }, vars));
    }
    texts.forEach(function (t) {
      if (names.indexOf(t) >= 0 || heroRest.indexOf(t) >= 0) return;
      reveal(t, { scale: .88, filter: 'blur(8px)' });
    });
    if (cells.length && !inHero(cells[0])) {
      gsap.from(cells, { opacity: 0, scale: .4, duration: .7, stagger: .1, ease: 'back.out(2)',
        scrollTrigger: { trigger: cells[0], start: 'top 90%', once: true } });
    }
    discs.forEach(function (d, i) {
      var v = { scale: 0, rotation: i % 2 ? 140 : -140, duration: 1.4, ease: 'back.out(1.5)' };
      if (inHero(d)) tl.from(d, v, .6 + i * .2); else reveal(d, v);
    });
    layers.forEach(function (l) {
      if (inHero(l)) tl.from(l, { opacity: 0, y: 40, duration: 1.4 }, .5); else reveal(l, { y: 50 });
    });
    if (locBtn) reveal(locBtn, { scale: .7, ease: 'back.out(2)' });
    if (card) {
      reveal(card, { y: 70, scale: .96 });
      var fields = $$('label, input:not([tabindex="-1"]), textarea, [class*="rsvpChoices"], button', card);
      gsap.from(fields, { opacity: 0, y: 20, duration: .6, stagger: .06, ease: 'power2.out',
        scrollTrigger: { trigger: card, start: 'top 70%', once: true } });
    }

    // celebrate a sent RSVP
    if (card && window.MutationObserver) {
      var fired = false;
      new MutationObserver(function () {
        if (fired || $('#rsvp-name')) return;
        fired = true; confetti();
      }).observe(card, { childList: true, subtree: true });
    }
    ScrollTrigger.refresh();
  }

  function confetti() {
    var box = document.createElement('div');
    box.style.cssText = 'position:fixed;inset:0;pointer-events:none;z-index:9998;overflow:hidden';
    document.body.appendChild(box);
    var cols = [SAGE, GOLD, '#fff', '#e8d6d6', INK];
    for (var i = 0; i < 70; i++) {
      var p = document.createElement('i');
      p.style.cssText = 'position:absolute;left:50%;top:60%;width:8px;height:12px;border-radius:2px;background:' + cols[i % cols.length];
      box.appendChild(p);
      gsap.to(p, { x: (Math.random() - .5) * innerWidth, y: -innerHeight * (.3 + Math.random() * .5), rotation: Math.random() * 720,
        duration: 1.2 + Math.random(), ease: 'power2.out' });
      gsap.to(p, { y: '+=' + innerHeight, opacity: 0, duration: 1.6, delay: 1.2, ease: 'power1.in' });
    }
    setTimeout(function () { box.remove(); }, 4500);
  }

  /* ---------- open sequence ---------- */
  function openInvitation() {
    startMusic();
    var btn = $('button', intro);
    btn.disabled = true;
    gsapReady.then(function () {
      var tl = gsap.timeline({
        onComplete: function () {
          intro.remove();
          document.documentElement.classList.remove('wfx-lock');
          window.scrollTo(0, 0);
          petals();
        }
      });
      tl.to('#wfx-intro .wfx-cta, #wfx-intro .wfx-names', { opacity: 0, y: 20, duration: .4 })
        .to('#wfx-intro .wfx-seal', { scale: 1.3, duration: .2 }, '<')
        .to('#wfx-intro .wfx-seal', { scale: 0, opacity: 0, rotate: 90, duration: .35, ease: 'back.in(2)' })
        .to('#wfx-intro .wfx-flap', { rotateX: 180, duration: .8, ease: 'power2.inOut' })
        .set('#wfx-intro .wfx-flap', { zIndex: 0 })
        .to('#wfx-intro .wfx-card', { yPercent: -70, duration: .9, ease: 'power3.out' })
        .to('#wfx-intro .wfx-card', { scale: 1.15, yPercent: -40, zIndex: 5, duration: .5, ease: 'power2.inOut' })
        .to('#wfx-intro', { opacity: 0, duration: .7, ease: 'power2.inOut' }, '+=.2')
        .add(animatePage, '-=.6');
    }).catch(function () {
      // GSAP failed to load: just reveal the page
      intro.remove();
      document.documentElement.classList.remove('wfx-lock');
    });
  }

  $('button', intro).addEventListener('click', openInvitation);

  // idle animation on the closed envelope
  gsapReady.then(function () {
    if (!document.body.contains(intro)) return;
    gsap.from('#wfx-intro .wfx-env', { y: 60, opacity: 0, rotateX: 25, duration: 1.2, ease: 'power3.out' });
    gsap.from('#wfx-intro .wfx-names', { y: -20, opacity: 0, duration: 1.2, delay: .2 });
    gsap.from('#wfx-intro .wfx-cta', { y: 20, opacity: 0, duration: 1, delay: .6 });
    gsap.to('#wfx-intro .wfx-env', { y: -8, duration: 2.2, ease: 'sine.inOut', yoyo: true, repeat: -1, delay: 1.2 });
    gsap.to('#wfx-intro .wfx-seal', { scale: 1.06, duration: 1.1, ease: 'sine.inOut', yoyo: true, repeat: -1 });
  });
})();
