    var deferredInstallPrompt = null;
    var installDismissed = false;

    function isStandaloneApp() {
      return (window.matchMedia && window.matchMedia('(display-mode: standalone)').matches) || window.navigator.standalone === true;
    }
    function isIosDevice() {
      return /iphone|ipad|ipod/i.test(window.navigator.userAgent || '');
    }
    function hideInstallBanner() {
      var installRoot = document.getElementById('install-root');
      if (installRoot) installRoot.innerHTML = '';
      document.body.classList.remove('has-member-tabbar');
    }
    function showInstallBanner() {
      if (isStandaloneApp() || installDismissed) return;
      var installRoot = document.getElementById('install-root');
      if (!installRoot || installRoot.innerHTML) return;
      if (document.querySelector('.member-tabbar')) document.body.classList.add('has-member-tabbar');
      installRoot.innerHTML =
        '<div class="install-banner" role="dialog" aria-label="Install ZF Coaching">' +
          '<img src="data:image/png;base64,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" alt="" width="48" height="48" />' +
          '<div style="flex:1;min-width:160px"><div class="t">ZF Coaching app</div>' +
          '<div class="d">Add it to your home screen and open it like an app.</div></div>' +
          '<div class="actions">' +
            '<button class="btn primary sm" type="button" data-install>Install</button>' +
            '<button class="btn ghost sm" type="button" data-install-dismiss aria-label="Dismiss install prompt">Not now</button>' +
          '</div>' +
        '</div>';
      var dismiss = installRoot.querySelector('[data-install-dismiss]');
      if (dismiss) dismiss.addEventListener('click', function () { installDismissed = true; hideInstallBanner(); });
    }
    function showInstallHelp() {
      var installRoot = document.getElementById('install-root');
      if (!installRoot) return;
      var steps = isIosDevice()
        ? '<ol><li>Tap the <strong>Share</strong> button in your browser.</li><li>Scroll down and tap <strong>Add to Home Screen</strong>.</li><li>Tap <strong>Add</strong> — the ZF Coaching icon will appear on your home screen.</li><li>Open ZF Coaching from that icon: it runs standalone, without the browser bar.</li></ol>'
        : '<ol><li>Open your browser menu (the <strong>⋮</strong> or <strong>⋯</strong> button).</li><li>Tap <strong>Install app</strong> or <strong>Add to Home screen</strong>.</li><li>Confirm <strong>Install / Add</strong> — the ZF Coaching icon will appear on your home screen.</li><li>Open ZF Coaching from that icon: it runs standalone, without the browser bar.</li></ol>';
      installRoot.innerHTML =
        '<div class="install-help" data-install-help-bg>' +
          '<div class="install-help-card" role="dialog" aria-modal="true" aria-label="Add ZF Coaching to your home screen">' +
            '<div style="display:flex;align-items:center;gap:.7rem"><img src="data:image/png;base64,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" alt="" width="44" height="44" style="border-radius:11px" />' +
            '<h3 style="margin:0">Add ZF Coaching to your home screen</h3></div>' +
            steps +
            '<button class="btn primary" type="button" data-install-help-close style="width:100%">Got it</button>' +
          '</div>' +
        '</div>';
      var bg = installRoot.querySelector('[data-install-help-bg]');
      if (bg) bg.addEventListener('click', function (event) { if (event.target === bg) hideInstallBanner(); });
      var close = installRoot.querySelector('[data-install-help-close]');
      if (close) close.addEventListener('click', hideInstallBanner);
    }
    function handleInstallClick() {
      if (isStandaloneApp()) {
        if (typeof toast === 'function') toast('ZF Coaching is already open as an app.');
        return;
      }
      if (deferredInstallPrompt) {
        var triggerInstall = deferredInstallPrompt.prompt;
        triggerInstall.call(deferredInstallPrompt);
        deferredInstallPrompt.userChoice.then(function (choice) {
          if (choice && choice.outcome === 'accepted') hideInstallBanner();
          deferredInstallPrompt = null;
        }).catch(function () { deferredInstallPrompt = null; showInstallHelp(); });
        return;
      }
      showInstallHelp();
    }
    function bindInstallButtons() {
      document.querySelectorAll('[data-install]').forEach(function (button) {
        if (button.dataset.installBound) return;
        button.dataset.installBound = '1';
        button.addEventListener('click', handleInstallClick);
      });
    }
    // Delegated so install buttons keep working after every re-render.
    document.addEventListener('click', function (event) {
      var installButton = event.target && event.target.closest ? event.target.closest('[data-install]') : null;
      if (installButton && !installButton.dataset.installBound) { event.preventDefault(); handleInstallClick(); }
    });
    window.addEventListener('beforeinstallprompt', function (event) {
      event.preventDefault();
      deferredInstallPrompt = event;
      showInstallBanner();
    });
    window.addEventListener('appinstalled', function () {
      deferredInstallPrompt = null;
      hideInstallBanner();
      if (typeof toast === 'function') toast('ZF Coaching was added to your home screen.');
    });
    if ('serviceWorker' in navigator) {
      window.addEventListener('load', function () {
        navigator.serviceWorker.register('data:application/javascript;base64,LyogWkYgQ29hY2hpbmcgc2VydmljZSB3b3JrZXIgLSBlbmFibGVzIGluc3RhbGxhYmxlIGFwcCBiZWhhdmlvdXIgKi8KdmFyIENBQ0hFID0gJ3pmLWNvYWNoaW5nLXYxJzsKc2VsZi5hZGRFdmVudExpc3RlbmVyKCdpbnN0YWxsJywgZnVuY3Rpb24gKGUpIHsKICBzZWxmLnNraXBXYWl0aW5nKCk7CiAgZS53YWl0VW50aWwoCiAgICBjYWNoZXMub3BlbihDQUNIRSkudGhlbihmdW5jdGlvbiAoYykgewogICAgICByZXR1cm4gYy5hZGRBbGwoWycuLi8nLCAnLi4vaW5kZXguaHRtbCddKS5jYXRjaChmdW5jdGlvbiAoKSB7fSk7CiAgICB9KQogICk7Cn0pOwpzZWxmLmFkZEV2ZW50TGlzdGVuZXIoJ2FjdGl2YXRlJywgZnVuY3Rpb24gKGUpIHsKICBlLndhaXRVbnRpbChzZWxmLmNsaWVudHMuY2xhaW0oKSk7Cn0pOwpzZWxmLmFkZEV2ZW50TGlzdGVuZXIoJ2ZldGNoJywgZnVuY3Rpb24gKGUpIHsKICBpZiAoZS5yZXF1ZXN0Lm1ldGhvZCAhPT0gJ0dFVCcpIHJldHVybjsKICBlLnJlc3BvbmRXaXRoKAogICAgZmV0Y2goZS5yZXF1ZXN0KS50aGVuKGZ1bmN0aW9uIChyZXMpIHsKICAgICAgdmFyIGNvcHkgPSByZXMuY2xvbmUoKTsKICAgICAgY2FjaGVzLm9wZW4oQ0FDSEUpLnRoZW4oZnVuY3Rpb24gKGMpIHsgYy5wdXQoZS5yZXF1ZXN0LCBjb3B5KTsgfSkuY2F0Y2goZnVuY3Rpb24gKCkge30pOwogICAgICByZXR1cm4gcmVzOwogICAgfSkuY2F0Y2goZnVuY3Rpb24gKCkgewogICAgICByZXR1cm4gY2FjaGVzLm1hdGNoKGUucmVxdWVzdCk7CiAgICB9KQogICk7Cn0pOwo=').catch(function (error) { AppErrors.report('installUnavailable', error, false); });
      });
    }
    // iOS never fires beforeinstallprompt, so offer the manual-install banner there.
    setTimeout(function () {
      if (!isStandaloneApp() && (isIosDevice() || deferredInstallPrompt)) showInstallBanner();
      bindInstallButtons();
    }, 1200);
    // The shells re-render without a hook, so re-bind and re-check on an interval.
    setInterval(function () {
      bindInstallButtons();
      if (document.querySelector('.member-tabbar')) document.body.classList.add('has-member-tabbar');
      else document.body.classList.remove('has-member-tabbar');
    }, 1500);
