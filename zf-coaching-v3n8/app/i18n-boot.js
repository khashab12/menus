// The Arabic dictionary, and the fallback that keeps a missing key readable.
    // The app speaks Arabic: i18n/ar.js holds every key. The English file is the
    // fallback tr() reaches for when Arabic has no entry for a key, and today it
    // has no key Arabic is missing, so the page was downloading 64 KB of words
    // nobody reads before it could paint. It is fetched only when a key really is
    // missing, once, and the screen is drawn again when it lands.
    (function () {
      var base = window.tr, loading = false, loaded = false;
      function redraw() {
        try {
          if (window.S && S.role === 'member' && typeof renderMember === 'function') { renderMember(); return; }
          if (typeof renderAdminNow === 'function') renderAdminNow();
        } catch (err) { /* the words arrive with the next paint */ }
      }
      window.tr = function (key, vars) {
        var out = base.apply(this, arguments);
        if (out === key && !loaded && !loading) {
          loading = true;
          var s = document.createElement('script');
          s.src = window.ZF_EN_SRC || 'i18n/en.js';
          s.onload = function () { loaded = true; loading = false; redraw(); };
          s.onerror = function () { loading = false; };
          document.head.appendChild(s);
        }
        return out;
      };
    })();
    
