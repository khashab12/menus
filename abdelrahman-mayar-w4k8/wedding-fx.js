/*!
 * wedding-fx.js v2 — Abdelrahman & Mayar
 * Scroll-driven envelope opening + scroll animations for the invitation.
 * Uses the invitation's own fonts (Parisienne / Cormorant Garamond) and artwork.
 */
(function () {
  if (window.__weddingFx) return;
  window.__weddingFx = true;

  var ASSET = 'https://abdelrhman-mayar-wedding-rsvp.vercel.app';
  var REDUCED = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;
  var INK = '#1f2a1f', ROSE = '#7f5155', PAPER = '#f4ede0', GOLD = '#b8975a';

  function $(s, r) { return (r || document).querySelector(s); }
  function $$(s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); }
  function byClass(p, r) { return $$('[class*="' + p + '"]', r); }
  function load(src) {
    return new Promise(function (res, rej) {
      var s = document.createElement('script'); s.src = src; s.onload = res; s.onerror = rej; document.head.appendChild(s);
    });
  }

  /* ------------------------------------------------------------------ styles */
  var SCRIPT = 'var(--font-script),"Parisienne",cursive';
  var SERIF = 'var(--font-serif),"Cormorant Garamond",serif';
  var css = [
    '#wx{position:relative;height:420vh;margin-bottom:-100vh;margin-bottom:-100svh;z-index:3;pointer-events:none}',
    '#wx .wx-stage>*{pointer-events:auto}',
    '#wx .wx-stage{position:sticky;top:0;height:100vh;height:100svh;overflow:hidden;perspective:1400px;',
    '  display:flex;flex-direction:column;align-items:center;justify-content:center;gap:min(5svh,40px);padding-bottom:9svh;box-sizing:border-box;background:#dfe3cf}',
    '#wx .wx-bg{position:absolute;inset:-6%;background:url(' + ASSET + '/invitation/page.jpg) center 54%/cover no-repeat;',
    '  filter:blur(7px) saturate(.85);transform-origin:50% 40%}',
    '#wx .wx-veil{position:absolute;inset:0;background:radial-gradient(90% 70% at 50% 45%,rgba(244,237,224,.35),rgba(223,227,207,.6) 70%,rgba(150,165,120,.6))}',
    '#wx .wx-flw{position:absolute;inset:0;pointer-events:none}',
    '#wx .wx-fl{position:absolute;top:50%;width:min(46vw,300px);pointer-events:none;filter:drop-shadow(0 10px 18px rgba(31,42,31,.18))}',
    '#wx .wx-envwrap{position:relative;flex:none;transform-style:preserve-3d}',
    '#wx .wx-hint-in{display:flex;flex-direction:column;align-items:center;gap:12px}',
    '#wx .wx-fl.l{left:-4%;transform:translateY(-58%)}',
    '#wx .wx-fl.r{right:-4%;transform:translateY(-42%)}',
    '#wx .wx-title{position:relative;z-index:2;text-align:center;color:' + INK + '}',
    '#wx .wx-kicker{font-family:' + SERIF + ';font-weight:600;font-size:12px;letter-spacing:.42em;padding-left:.42em;text-transform:uppercase;color:' + ROSE + '}',
    '#wx .wx-names{font-family:' + SCRIPT + ';font-size:clamp(34px,min(11vw,9svh),64px);line-height:1;margin-top:.15em}',
    '#wx .wx-names span{display:inline-block}',
    '#wx .wx-env{position:relative;width:min(82vw,380px,62svh);aspect-ratio:1.42;transform-style:preserve-3d;flex:none}',
    '#wx .wx-back{position:absolute;inset:0;border-radius:3px;background:linear-gradient(180deg,#e9e0cd,#e2d8c2);',
    '  box-shadow:0 30px 60px -20px rgba(31,42,31,.45),0 2px 0 rgba(255,255,255,.4) inset}',
    '#wx .wx-card{position:absolute;left:6%;right:6%;top:6%;height:88%;border-radius:2px;background:' + PAPER + ';',
    '  box-shadow:0 1px 0 rgba(0,0,0,.04),0 10px 30px -12px rgba(0,0,0,.25);display:flex;flex-direction:column;align-items:center;',
    '  justify-content:center;text-align:center;color:' + INK + ';overflow:hidden}',
    '#wx .wx-card:before{content:"";position:absolute;inset:7px;border:1px solid rgba(127,81,85,.35)}',
    '#wx .wx-card .c1{font-family:' + SERIF + ';font-weight:600;font-size:10px;letter-spacing:.36em;padding-left:.36em;text-transform:uppercase;color:' + ROSE + '}',
    '#wx .wx-card .c2{font-family:' + SCRIPT + ';font-size:clamp(28px,8vw,40px);line-height:1.02;margin:.25em 0 .2em}',
    '#wx .wx-card .c3{font-family:' + SERIF + ';font-weight:600;font-size:12px;letter-spacing:.3em;padding-left:.3em;color:' + INK + '}',
    '#wx .wx-liner{position:absolute;left:0;right:0;top:0;height:60%;clip-path:polygon(0 0,100% 0,50% 100%);',
    '  background:url(' + ASSET + '/invitation/page.jpg) center 54%/220% auto;opacity:.9}',
    '#wx .wx-front{position:absolute;inset:0;border-radius:3px;background:linear-gradient(165deg,#f3ecdd 0%,#eae1cd 100%);',
    '  clip-path:polygon(0 0,50% 52%,100% 0,100% 100%,0 100%);box-shadow:0 -1px 0 rgba(0,0,0,.03) inset}',
    '#wx .wx-front:after{content:"";position:absolute;inset:0;background:linear-gradient(to top right,transparent 49.6%,rgba(0,0,0,.06) 50%,transparent 50.4%),',
    '  linear-gradient(to top left,transparent 49.6%,rgba(0,0,0,.06) 50%,transparent 50.4%)}',
    '#wx .wx-to{position:absolute;left:0;right:0;bottom:12%;text-align:center;font-family:' + SCRIPT + ';font-size:clamp(18px,5vw,24px);color:' + ROSE + '}',
    '#wx .wx-flap{position:absolute;left:0;right:0;top:0;height:60%;transform-origin:50% 0;transform-style:preserve-3d;z-index:4}',
    '#wx .wx-flap i{position:absolute;inset:0;clip-path:polygon(0 0,100% 0,50% 100%);backface-visibility:hidden}',
    '#wx .wx-flap .o{background:linear-gradient(180deg,#efe7d6,#e4dac5);filter:drop-shadow(0 3px 2px rgba(0,0,0,.08))}',
    '#wx .wx-flap .in{transform:rotateX(180deg);background:url(' + ASSET + '/invitation/page.jpg) center 54%/220% auto}',
    '#wx .wx-seal{position:absolute;left:50%;top:60%;width:76px;height:76px;margin:-38px 0 0 -38px;z-index:6}',
    '#wx .wx-seal b{position:absolute;inset:0;border-radius:47% 53% 50% 50%/52% 46% 54% 48%;',
    '  background:radial-gradient(circle at 34% 30%,#9c6a6e,#7f5155 45%,#5c3639 100%);',
    '  box-shadow:0 6px 14px rgba(40,20,20,.35),inset 0 -4px 8px rgba(0,0,0,.3),inset 0 3px 6px rgba(255,255,255,.18)}',
    '#wx .wx-seal b.l{clip-path:polygon(0 0,52% 0,46% 35%,55% 60%,48% 100%,0 100%)}',
    '#wx .wx-seal b.r{clip-path:polygon(52% 0,100% 0,100% 100%,48% 100%,55% 60%,46% 35%)}',
    '#wx .wx-seal em{position:absolute;inset:0;display:flex;align-items:center;justify-content:center;font-style:normal;',
    '  font-family:' + SCRIPT + ';font-size:30px;color:rgba(255,236,230,.82);text-shadow:0 -1px 0 rgba(0,0,0,.35);pointer-events:none}',
    '#wx .wx-hint{position:absolute;bottom:max(3svh,16px);left:0;right:0;display:flex;flex-direction:column;align-items:center;gap:12px;color:' + INK + '}',
    '#wx .wx-hint span{font-family:' + SERIF + ';font-weight:600;font-size:12px;letter-spacing:.38em;padding-left:.38em;text-transform:uppercase}',
    '#wx .wx-hint i{display:block;width:1px;height:min(46px,6svh);background:linear-gradient(' + INK + ',transparent);transform-origin:top}',
    '#wx .wx-dove{position:absolute;width:min(22vw,120px);aspect-ratio:443/629;z-index:7;pointer-events:none}',
    '#wx-petals{position:fixed;inset:0;pointer-events:none;z-index:5}',
    '.wx-music-nudge{animation:wxNudge 1.6s ease-in-out infinite}',
    '@keyframes wxNudge{0%,100%{box-shadow:0 0 0 0 rgba(127,81,85,.45)}50%{box-shadow:0 0 0 12px rgba(127,81,85,0)}}'
  ].join('');
  var st = document.createElement('style'); st.textContent = css; document.head.appendChild(st);

  /* ------------------------------------------------------------- dove markup */
  function dove() {
    return '<div class="Dove_bird___pqIG">' +
      '<img src="' + ASSET + '/art/dove/far-wing.png" alt="" class="Dove_layer__BQAgm Dove_farWing__68IKI" style="left:7.22%;top:2.86%;width:57.79%;height:62.64%;transform-origin:74% 97%">' +
      '<img src="' + ASSET + '/art/dove/body-tail.png" alt="" class="Dove_layer__BQAgm" style="left:3.84%;top:44.2%;width:83.3%;height:53.1%">' +
      '<img src="' + ASSET + '/art/dove/head-neck.png" alt="" class="Dove_layer__BQAgm Dove_headNeck__woUM8" style="left:47.18%;top:24.32%;width:48.76%;height:42.61%;transform-origin:60% 95%">' +
      '<img src="' + ASSET + '/art/dove/near-wing.png" alt="" class="Dove_layer__BQAgm Dove_nearWing__sQ1YD" style="left:11.74%;top:15.58%;width:60.72%;height:59.62%;transform-origin:82% 95%">' +
      '</div>';
  }

  /* ------------------------------------------------------------ build intro */
  var main = $('main');
  var host = main ? main.parentNode : document.body;
  var wx = document.createElement('section');
  wx.id = 'wx';
  wx.setAttribute('aria-label', 'Invitation envelope');
  wx.innerHTML =
    '<div class="wx-stage">' +
    '  <div class="wx-bg"></div><div class="wx-veil"></div>' +
    '  <div class="wx-flw fl1"><img class="wx-fl l" src="' + ASSET + '/art/disc/left-flowers.png" alt=""></div>' +
    '  <div class="wx-flw fl2"><img class="wx-fl r" src="' + ASSET + '/art/disc/right-flowers.png" alt=""></div>' +
    '  <div class="wx-title"><div class="wx-kicker">Mini Wedding</div>' +
    '    <div class="wx-names"><span>Abdelrahman</span> <span>&amp;</span> <span>Mayar</span></div></div>' +
    '  <div class="wx-envwrap"><div class="wx-env">' +
    '    <div class="wx-back"></div>' +
    '    <div class="wx-liner"></div>' +
    '    <div class="wx-card"><div class="c1">Together with love</div><div class="c2">Abdelrahman<br>&amp; Mayar</div><div class="c3">11 · 12 · 2026</div></div>' +
    '    <div class="wx-front"><div class="wx-to">to our dearest guest</div></div>' +
    '    <div class="wx-flap"><i class="o"></i><i class="in"></i></div>' +
    '    <div class="wx-seal"><b class="l"></b><b class="r"></b><em>AM</em></div>' +
    '  </div></div>' +
    '  <div class="Dove_dove__HwCzZ wx-dove d1" style="--flap:.9s;--nod:2s;--delay:0s">' + dove() + '</div>' +
    '  <div class="Dove_dove__HwCzZ wx-dove d2" style="--flap:1s;--nod:2.3s;--delay:-.4s">' + dove() + '</div>' +
    '  <div class="wx-hint"><div class="wx-hint-in"><span>Scroll to open</span><i></i></div></div>' +
    '</div>';
  host.insertBefore(wx, main || null);
  // keep the script/serif fonts available (they live on the next/font wrapper)
  if (host.className && host.className.indexOf('__variable') < 0) {
    var v = $('[class*="__variable"]'); if (v) wx.className = v.className;
  }
  try { history.scrollRestoration = 'manual'; } catch (e) {}
  window.scrollTo(0, 0);

  /* ------------------------------------------------------------------ music */
  var audio = $('audio');
  var musicBtn = byClass('Home_musicBtn')[0];
  function tryMusic() {
    if (!audio || !audio.paused) return;
    var p = musicBtn ? (musicBtn.click(), null) : audio.play();
    if (p && p.catch) p.catch(function () {});
    try {
      audio.volume = 0;
      var vol = 0, t = setInterval(function () { vol = Math.min(1, vol + .04); audio.volume = vol; if (vol >= 1) clearInterval(t); }, 120);
    } catch (e) {}
  }
  // Browsers only allow sound after a touch/click/key — start on the first one
  ['pointerdown', 'touchend', 'keydown', 'click'].forEach(function (ev) {
    addEventListener(ev, function first(e) {
      if (musicBtn && musicBtn.contains(e.target)) return; // let the button do its own thing
      tryMusic();
      if (audio && !audio.paused) ['pointerdown', 'touchend', 'keydown', 'click'].forEach(function (x) { removeEventListener(x, first, true); });
    }, true);
  });
  if (audio) {
    audio.addEventListener('play', function () { musicBtn && musicBtn.classList.remove('wx-music-nudge'); });
  }

  /* ----------------------------------------------------------------- petals */
  function petals() {
    if (REDUCED || $('#wx-petals')) return;
    var c = document.createElement('canvas'); c.id = 'wx-petals'; document.body.appendChild(c);
    var ctx = c.getContext('2d'), W, H, dpr = Math.min(2, devicePixelRatio || 1);
    function size() { W = innerWidth; H = innerHeight; c.width = W * dpr; c.height = H * dpr; ctx.setTransform(dpr, 0, 0, dpr, 0, 0); }
    size(); addEventListener('resize', size);
    var cols = ['rgba(255,255,255,.92)', 'rgba(244,226,226,.95)', 'rgba(236,206,206,.9)', 'rgba(184,151,90,.5)'];
    var P = [], n = W < 600 ? 20 : 34, wind = 0, lastY = scrollY;
    function make(any) {
      return { x: Math.random() * W, y: any ? Math.random() * H : -20, r: 4 + Math.random() * 7, vy: .35 + Math.random() * .8,
        sw: Math.random() * 6.28, sp: .01 + Math.random() * .02, rot: Math.random() * 6.28, vr: (Math.random() - .5) * .05,
        c: cols[(Math.random() * cols.length) | 0] };
    }
    for (var i = 0; i < n; i++) P.push(make(true));
    (function tick() {
      var dy = scrollY - lastY; lastY = scrollY; wind += (Math.max(-30, Math.min(30, dy)) - wind) * .08;
      ctx.clearRect(0, 0, W, H);
      for (var i = 0; i < P.length; i++) {
        var p = P[i];
        p.sw += p.sp; p.y += p.vy - wind * .25; p.x += Math.sin(p.sw) * .6; p.rot += p.vr + wind * .002;
        if (p.y > H + 20) P[i] = make(false);
        if (p.y < -30) p.y = H + 10;
        ctx.save(); ctx.translate(p.x, p.y); ctx.rotate(p.rot); ctx.scale(1, .5 + .5 * Math.abs(Math.sin(p.sw)));
        ctx.fillStyle = p.c; ctx.beginPath();
        ctx.moveTo(0, -p.r); ctx.quadraticCurveTo(p.r, 0, 0, p.r); ctx.quadraticCurveTo(-p.r, 0, 0, -p.r); ctx.fill();
        ctx.restore();
      }
      requestAnimationFrame(tick);
    })();
  }

  /* ---------------------------------------------------- GSAP: everything else */
  (window.gsap ? Promise.resolve() : load('https://cdn.jsdelivr.net/npm/gsap@3.12.5/dist/gsap.min.js'))
    .then(function () { return window.ScrollTrigger ? 0 : load('https://cdn.jsdelivr.net/npm/gsap@3.12.5/dist/ScrollTrigger.min.js'); })
    .then(function () { gsap.registerPlugin(ScrollTrigger); run(); })
    .catch(function () { wx.remove(); });

  function run() {
    petals();
    if (REDUCED) { wx.remove(); return; }
    var q = function (s) { return $(s, wx); };

    /* idle state before scrolling */
    gsap.from(q('.wx-names').children, { opacity: 0, y: 30, filter: 'blur(10px)', duration: 1.4, stagger: .18, ease: 'power3.out', delay: .2 });
    gsap.from(q('.wx-kicker'), { opacity: 0, letterSpacing: '1.2em', duration: 1.6, ease: 'power3.out' });
    // entrance + idle live on wrapper elements so they never fight the scroll timeline
    var envWrap = q('.wx-envwrap');
    gsap.from(envWrap, { opacity: 0, y: 80, rotateX: 30, duration: 1.5, ease: 'power3.out', delay: .3 });
    gsap.from([q('.fl1'), q('.fl2')], { opacity: 0, x: function (i) { return i ? 120 : -120; }, duration: 1.8, ease: 'power3.out', delay: .4 });
    var idle = gsap.to(q('.wx-env'), { y: -10, rotateZ: -1.2, duration: 2.4, ease: 'sine.inOut', yoyo: true, repeat: -1 });
    var hintLine = gsap.fromTo(q('.wx-hint i'), { scaleY: 0 }, { scaleY: 1, duration: 1.2, ease: 'power2.inOut', repeat: -1, repeatDelay: .2 });
    gsap.from(q('.wx-hint-in'), { opacity: 0, y: 16, duration: 1, delay: 1.1 });
    gsap.set(q('.wx-dove.d1'), { xPercent: -200, x: 0, left: 0, top: '62%', rotate: -10 });
    gsap.set(q('.wx-dove.d2'), { xPercent: 100, left: '100%', top: '22%', scaleX: -1, rotate: 8 });

    /* scroll-scrubbed opening */
    var tl = gsap.timeline({
      defaults: { ease: 'none' },
      scrollTrigger: {
        trigger: wx, start: 'top top', end: 'bottom bottom', scrub: 1.1,
        onUpdate: function (self) {
          if (self.progress > .01) {
            if (!idle.paused()) { idle.pause(); hintLine.pause(); gsap.to(q('.wx-env'), { y: 0, rotateZ: 0, duration: .5, overwrite: 'auto' }); }
          } else if (idle.paused()) { idle.play(); hintLine.play(); }
        }
      }
    });
    tl.fromTo(q('.wx-hint'), { opacity: 1, y: 0 }, { opacity: 0, y: 20, duration: .4, immediateRender: false }, 0)
      .to(q('.wx-bg'), { scale: 1.12, duration: 10 }, 0)
      // seal cracks and falls apart
      .to(q('.wx-seal'), { scale: 1.15, duration: .4, ease: 'power2.out' }, .2)
      .to(q('.wx-seal em'), { opacity: 0, duration: .3 }, .6)
      .to(q('.wx-seal b.l'), { x: -26, y: 70, rotate: -38, opacity: 0, duration: 1, ease: 'power2.in' }, .6)
      .to(q('.wx-seal b.r'), { x: 26, y: 80, rotate: 42, opacity: 0, duration: 1, ease: 'power2.in' }, .6)
      // flap opens in 3D
      .to(q('.wx-flap'), { rotateX: 180, duration: 1.4, ease: 'power1.inOut' }, 1.2)
      .set(q('.wx-flap'), { zIndex: 1 }, 1.9)
      // doves cross the scene
      .to(q('.wx-dove.d1'), { left: '100%', xPercent: 120, top: '18%', rotate: -18, duration: 4, ease: 'power1.inOut' }, 1.4)
      .to(q('.wx-dove.d2'), { left: '0%', xPercent: -220, top: '58%', rotate: 14, duration: 4.4, ease: 'power1.inOut' }, 1.8)
      // card slides out of the envelope
      .to(q('.wx-card'), { yPercent: -78, duration: 1.8, ease: 'power2.out' }, 2.6)
      .set(q('.wx-card'), { zIndex: 8 }, 4.4)
      // envelope falls away, card comes forward
      .to([q('.wx-back'), q('.wx-liner'), q('.wx-front'), q('.wx-flap')], { y: '60vh', rotate: 6, opacity: 0, duration: 2, ease: 'power2.in' }, 4.4)
      .to(q('.wx-card'), { yPercent: -10, scale: 1.55, duration: 2.2, ease: 'power2.inOut' }, 4.5)
      .to(q('.wx-title'), { y: -60, opacity: 0, filter: 'blur(6px)', duration: 1.2 }, 2.2)
      .to(q('.wx-fl.l'), { x: '-8vw', scale: 1.25, duration: 3 }, 4.2)
      .to(q('.wx-fl.r'), { x: '8vw', scale: 1.25, duration: 3 }, 4.2)
      // card dissolves and the whole scene crossfades into the invitation,
      // which is already sliding up underneath (#wx overlaps it by 100vh)
      .to(q('.wx-card'), { scale: 2.1, opacity: 0, filter: 'blur(6px)', duration: 2, ease: 'power2.in' }, 7)
      .to(q('.wx-fl.l'), { x: '-40vw', opacity: 0, duration: 2 }, 7.2)
      .to(q('.wx-fl.r'), { x: '40vw', opacity: 0, duration: 2 }, 7.2)
      .to(q('.wx-stage'), { autoAlpha: 0, duration: 2.2, ease: 'power1.inOut' }, 7.8);
    tl.call(tryMusic, null, 1.2);
    tl.call(function () {
      if (audio && audio.paused && musicBtn) musicBtn.classList.add('wx-music-nudge');
    }, null, 6);

    animatePage();
  }

  /* -------------------------------------------- the invitation page itself
   * The artwork is one tall image with absolutely positioned text that is
   * centred with translate(). Never move those spans with x/y and never
   * transform their wrappers; use clip-path, opacity, blur, scale, spacing. */
  function animatePage() {
    var names = $$('h1 [class*="Home_invitationText"]');
    var texts = byClass('Home_invitationText');
    var discs = byClass('Disc_disc');
    var doves = byClass('Dove_dove').filter(function (d) { return !wx.contains(d); });
    var layers = byClass('Home_pageLayer');
    var cells = byClass('Home_countdownCell');
    var mono = byClass('Home_invitationMonogram')[0];
    var loc = byClass('Home_locationBtn')[0];
    var card = byClass('Home_rsvpCard')[0];

    // monogram draws in
    if (mono) gsap.from(mono, { opacity: 0, scale: .7, transformOrigin: '50% 5.8%', duration: 1.6, ease: 'power3.out',
      scrollTrigger: { trigger: mono, start: 'top 40%', once: true } });

    // names are "written" left to right
    names.forEach(function (n, i) {
      gsap.fromTo(n, { clipPath: 'inset(-20% 100% -20% 0)', opacity: .2 },
        { clipPath: 'inset(-20% -5% -20% -5%)', opacity: 1, duration: i === 1 ? .6 : 1.6, ease: 'power2.inOut', delay: i * .5,
          scrollTrigger: { trigger: names[0], start: 'top 50%', once: true } });
    });

    // every other line: letters gather in from wide spacing, focus-pull
    texts.forEach(function (t) {
      if (names.indexOf(t) >= 0) return;
      var para = /invitationPara/.test(t.className);
      var ls = getComputedStyle(t).letterSpacing;
      var from = para ? { opacity: 0, filter: 'blur(10px)', clipPath: 'inset(0 0 100% 0)' }
                      : { opacity: 0, filter: 'blur(8px)', letterSpacing: '0.9em' };
      var to = para ? { opacity: 1, filter: 'blur(0px)', clipPath: 'inset(0 0 0% 0)', duration: 1.4 }
                    : { opacity: 1, filter: 'blur(0px)', letterSpacing: ls === 'normal' ? '0em' : ls, duration: 1.3 };
      to.ease = 'power3.out';
      to.scrollTrigger = { trigger: t, start: 'top 88%', once: true };
      gsap.fromTo(t, from, to);
    });

    // countdown cells flip in
    if (cells.length) gsap.from(cells, { opacity: 0, rotateX: -90, transformPerspective: 500, duration: .9, stagger: .12, ease: 'back.out(1.8)',
      scrollTrigger: { trigger: cells[0], start: 'top 88%', once: true } });
    var nums = byClass('Home_countdownNum'), sec = nums[nums.length - 1];
    if (sec && window.MutationObserver) new MutationObserver(function () {
      gsap.fromTo(sec, { rotateX: -80, opacity: .3 }, { rotateX: 0, opacity: 1, duration: .45, ease: 'power2.out', overwrite: true });
    }).observe(sec, { childList: true, characterData: true, subtree: true });

    // discs: roll in, then keep turning with the scroll
    discs.forEach(function (d, i) {
      gsap.from(d, { scale: 0, opacity: 0, rotation: i % 2 ? 160 : -160, duration: 1.6, ease: 'back.out(1.4)',
        scrollTrigger: { trigger: d, start: 'top 90%', once: true } });
      gsap.to(d, { rotation: i % 2 ? -50 : 50, ease: 'none',
        scrollTrigger: { trigger: d, start: 'top bottom', end: 'bottom top', scrub: 1 } });
    });
    layers.forEach(function (l, i) {
      gsap.from(l, { opacity: 0, scale: .6, rotation: i % 2 ? 12 : -12, duration: 1.6, ease: 'power3.out',
        scrollTrigger: { trigger: l, start: 'top 88%', once: true } });
    });

    // page doves fly in and drift with the scroll (individual CSS props keep the site's flip + wing flaps)
    doves.forEach(function (d, i) {
      var flipped = /matrix\(-1/.test(getComputedStyle(d).transform);
      gsap.from(d, { translate: (flipped ? '70vw' : '-70vw') + ' -30vh', rotate: flipped ? '25deg' : '-25deg', opacity: 0, duration: 2.2, ease: 'power2.out',
        scrollTrigger: { trigger: d, start: 'top 85%', once: true } });
    });

    if (loc) gsap.from(loc, { opacity: 0, scale: .6, duration: 1, ease: 'back.out(2)', scrollTrigger: { trigger: loc, start: 'top 90%', once: true } });
    if (card) {
      gsap.from(card, { opacity: 0, scale: .85, duration: 1.2, ease: 'power3.out', scrollTrigger: { trigger: card, start: 'top 85%', once: true } });
      gsap.from($$('h2, p, a, button, label, input, textarea', card), { opacity: 0, y: 18, duration: .7, stagger: .08, ease: 'power2.out',
        scrollTrigger: { trigger: card, start: 'top 75%', once: true } });
    }
    ScrollTrigger.refresh();
  }
})();
