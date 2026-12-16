// The install affordance.
    /* ================= Install app, ZF Coaching (PWA) =================
       The install affordance is platform-gated on purpose. A laptop gets
       nothing: no button, no banner, no hint. Android gets the browser's own
       install prompt, and only once the browser says the app is installable.
       iPhone gets the Share then Add to Home Screen hint, because Safari has no
       prompt. An app already running standalone never asks to install itself. */
    var zfDeferredPrompt = null;

    function zfStandalone() {
      return (window.matchMedia && window.matchMedia('(display-mode: standalone)').matches) ||
             window.navigator.standalone === true;
    }
    function zfUa() { return String(window.navigator.userAgent || ''); }
    // iPadOS 13 and later report a Mac user agent, so the touch points decide.
    function zfIsIpad() {
      var ua = zfUa();
      return /ipad/i.test(ua) || (/macintosh/i.test(ua) && (window.navigator.maxTouchPoints || 0) > 1);
    }
    function zfIsIos() { return /iphone|ipod/i.test(zfUa()) || zfIsIpad(); }
    function zfIsAndroid() { return /android/i.test(zfUa()); }
    function zfIsMobile() { return zfIsIos() || zfIsAndroid(); }
    function zfIsIosSafari() {
      // Only Safari on iOS can add to the home screen; Chrome, Firefox, Edge and
      // the in-app browsers there cannot, so they get no hint to follow.
      var ua = zfUa();
      if (!zfIsIos()) return false;
      return /safari/i.test(ua) && !/crios|fxios|edgios|opios|mercury|gsa/i.test(ua);
    }
    // Show the affordance only where the person can actually act on it: never on
    // a laptop, never inside an app that is already installed, on Android only
    // once the browser has offered to install, on iOS Safari always.
    // A phone-sized window is the case this is for, whatever the browser calls
    // itself: the old rule asked only the user agent, so a narrow window on a
    // desktop engine (and every emulated phone) never saw the offer at all.
    function zfSmallScreen() {
      return !!(window.matchMedia && window.matchMedia('(max-width: 760px)').matches);
    }
    function zfCanOffer() {
      if (zfStandalone()) return false;
      if (zfIsIosSafari()) return true;
      if (zfDeferredPrompt) return true;
      if (zfIsAndroid()) return true;
      return zfSmallScreen();
    }
    // Some screens carry their own install offer; a screen that does not gets this
    // one, so the offer exists wherever the person happens to be. Dismissing it is
    // remembered: a hint that cannot be put away is a nuisance, not a hint.
    function zfEnsureInstallOffer() {
      if (!zfCanOffer()) return;
      if (document.querySelector('[data-install-gate]')) return;
      try { if (localStorage.getItem('zf.install.dismissed') === '1') return; } catch (err) { /* private mode */ }
      var host = document.createElement('div');
      host.className = 'zf-install-offer';
      host.setAttribute('data-install-gate', '');
      host.innerHTML = '<div style="flex:1 1 100%;min-width:0"><strong data-install-heading></strong>' +
        '<div style="font-size:.82rem;color:var(--ink-2);line-height:1.4" data-install-note></div></div>' +
        '<button class="btn primary sm" type="button" data-install><span data-install-label></span></button>' +
        '<button class="btn ghost sm" type="button" data-install-dismiss aria-label="×">×</button>';
      document.body.appendChild(host);
      // A bar that covers the last card is a bar that hides what it points at.
      var zfMakeRoom = function () {
        var h = host.getBoundingClientRect().height || 0;
        document.body.style.paddingBottom = h ? (h + 28) + 'px' : '';
      };
      zfMakeRoom();
      host.querySelector('[data-install-dismiss]').addEventListener('click', function () {
        try { localStorage.setItem('zf.install.dismissed', '1'); } catch (err) { /* private mode */ }
        host.remove();
        document.body.style.paddingBottom = '';
      });
    }
    function zfRenderInstall() {
      var on = zfCanOffer();
      if (on) document.body.classList.add('zf-installable');
      else document.body.classList.remove('zf-installable');
      if (!on) return;
      zfEnsureInstallOffer();
      // The words have to be true on that phone: Android really installs, iOS
      // can only be shown where the browser keeps that option.
      var ios = zfIsIos();
      var direct = !!zfDeferredPrompt;
      // The offer speaks the page's language like everything else.
      var label = ios ? tr('install.labelSteps') : (direct ? tr('install.label') : tr('install.labelSteps'));
      var heading = ios ? tr('install.headingIos') : (direct ? tr('install.heading') : tr('install.headingIos'));
      var note = ios ? tr('install.noteIos') : (direct ? tr('install.note') : tr('install.noteSteps'));
      var i, els = document.querySelectorAll('[data-install-label]');
      for (i = 0; i < els.length; i++) if (els[i].textContent !== label) els[i].textContent = label;
      els = document.querySelectorAll('[data-install-heading]');
      for (i = 0; i < els.length; i++) if (els[i].textContent !== heading) els[i].textContent = heading;
      els = document.querySelectorAll('[data-install-note]');
      for (i = 0; i < els.length; i++) if (els[i].textContent !== note) els[i].textContent = note;
    }
    function zfInstallSteps() {
      if (document.querySelector('.install-help')) return;
      var host = document.createElement('div');
      host.innerHTML =
        '<div class="install-help" data-install-help-bg>' +
          '<div class="install-help-card" role="dialog" aria-modal="true" aria-label="Add ZF Coaching to your home screen">' +
            '<h3 style="margin:0 0 .6rem">Add ZF Coaching to your home screen</h3>' +
            '<ol><li>Tap the <strong>Share</strong> button in Safari.</li>' +
            '<li>Scroll down and tap <strong>Add to Home Screen</strong>.</li>' +
            '<li>Tap <strong>Add</strong>. The ZF Coaching icon appears on your home screen.</li>' +
            '<li>Open it from that icon: it runs full screen, without the browser bar.</li></ol>' +
            '<button class="btn primary" type="button" data-install-help-close style="width:100%">' + tr('label.gotIt') + '</button>' +
          '</div>' +
        '</div>';
      document.body.appendChild(host.firstChild);
    }
    function zfPromptInstall() {
      // iOS has no install prompt API at all: there the only route is the
      // browser's own Share menu, so it always gets the steps, whatever event
      // the engine happens to fire.
      if (zfIsIos()) { zfInstallSteps(); return; }
      if (zfDeferredPrompt) {
        zfDeferredPrompt.prompt();
        zfDeferredPrompt.userChoice.then(function () { zfDeferredPrompt = null; zfRenderInstall(); })
          .catch(function () { zfDeferredPrompt = null; zfRenderInstall(); });
        return;
      }
      zfInstallSteps();
    }
    document.addEventListener('click', function (e) {
      var t = e.target && e.target.closest ? e.target : null;
      if (!t) return;
      if (t.closest('[data-install]')) { e.preventDefault(); zfPromptInstall(); return; }
      var close = t.closest('[data-install-help-close]');
      if (close) { e.preventDefault(); var h = document.querySelector('.install-help'); if (h) h.remove(); return; }
      var bg = t.closest('[data-install-help-bg]');
      if (bg && t === bg) bg.remove();
    }, true); // capture: the app's own click router stops propagation, so this
             // has to run before it, not after.
    window.addEventListener('beforeinstallprompt', function (e) {
      e.preventDefault();
      zfDeferredPrompt = e;
      zfRenderInstall();
    });
    window.addEventListener('appinstalled', function () { zfDeferredPrompt = null; zfRenderInstall(); });
    window.addEventListener('resize', zfRenderInstall);
    if ('serviceWorker' in navigator) {
      window.addEventListener('load', function () {
        navigator.serviceWorker.register('./sw.js').then(function (reg) {
          // The reminder a push shows is written in the reader's language, and a
          // worker cannot read localStorage: hand it over, now and on every change.
          var tell = function () {
            var chosen = (typeof lang === 'function' ? lang() : 'ar');
            // Every worker this registration has: the active one shows reminders
            // now, the waiting one takes over the moment the old tabs are gone.
            [reg.active, reg.waiting, reg.installing].forEach(function (worker) {
              if (!worker) return;
              worker.postMessage({ type: 'zf-lang', lang: chosen });
              if (worker === reg.waiting) worker.postMessage({ type: 'SKIP_WAITING' });
            });
          };
          tell();
          navigator.serviceWorker.addEventListener('controllerchange', tell);
          // A worker that installs behind an open tab waits, and this browser has
          // been seen to keep it waiting even after skipWaiting. So the reader is
          // offered the update: one tap, and the new build is what they get.
          var offerUpdate = function () {
            if (document.getElementById('zf-update-ready')) return;
            var btn = document.createElement('button');
            btn.id = 'zf-update-ready';
            btn.className = 'btn primary';
            btn.style.cssText = 'position:fixed;bottom:1rem;inset-inline-start:1rem;z-index:9999;box-shadow:0 6px 20px rgba(0,0,0,.18)';
            btn.textContent = tr('nav.updateReady');
            btn.addEventListener('click', function () {
              btn.disabled = true;
              navigator.serviceWorker.getRegistration().then(function (r) {
                if (r && r.waiting) r.waiting.postMessage({ type: 'SKIP_WAITING' });
                setTimeout(function () {
                  navigator.serviceWorker.getRegistration().then(function (again) {
                    // Still waiting: take the old worker out of the way and reload.
                    if (again && again.waiting) { again.unregister().then(function () { location.reload(); }); return; }
                    location.reload();
                  });
                }, 700);
              });
            });
            document.body.appendChild(btn);
          };
          reg.addEventListener('updatefound', function () {
            var fresh = reg.installing;
            if (!fresh) return;
            fresh.addEventListener('statechange', function () {
              if (fresh.state === 'installed' && navigator.serviceWorker.controller) offerUpdate();
            });
          });
          if (reg.waiting && navigator.serviceWorker.controller) offerUpdate();
          if (typeof window.setLang === 'function' && !window.__zfLangTold) {
            window.__zfLangTold = true;
            var original = window.setLang;
            window.setLang = function (next) { var out = original(next); tell(); return out; };
          }
        }).catch(function () { /* installability is a nicety, never a blocker */ });
      });
    }
    // Screens re-render constantly, so re-apply the gate after any change rather
    // than only once at load.
    if (window.MutationObserver) {
      var zfPending = false;
      new MutationObserver(function () {
        if (zfPending) return;
        zfPending = true;
        setTimeout(function () { zfPending = false; zfRenderInstall(); }, 50);
      }).observe(document.documentElement, { childList: true, subtree: true });
    }
    document.addEventListener('DOMContentLoaded', zfRenderInstall);
    zfRenderInstall();
