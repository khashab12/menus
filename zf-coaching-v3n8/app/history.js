// The browser's Back button, and the app's own "Back", go to the screen before.
//
// Every screen is drawn into #app without a change of address, so the browser
// kept one history entry for the whole visit: Back left the site, and the app's
// Back button always went home. Here each screen that gets drawn adds an entry
// that names it (who is looking, which page, which client and tab), and going
// back puts those few values back and draws the screen again. The address
// itself does not change, so nothing else that reads it is affected.
(function () {
  if (!window.history || !history.pushState) return;

  function snapshot() {
    if (!S || !S.role) return null;
    if (S.role === 'member') return { r: 'member', m: S.memberPage || 'home' };
    var page = S.adminPage || 'dashboard';
    var snap = { r: S.role, a: page };
    if (page === 'client') { snap.c = S.clientId; snap.t = S.clientTab || 'overview'; }
    return snap;
  }

  function record() {
    var snap = snapshot();
    if (!snap) return;
    var key = JSON.stringify(snap);
    var current = history.state && history.state.zf;
    if (current === key) return;
    // A new screen: let its blocks rise in once (styles/refresh.css). A repaint
    // of the same screen after a press does not get here, so it stays still.
    var root = document.documentElement;
    root.classList.remove('zf-enter');
    void root.offsetWidth;
    root.classList.add('zf-enter');
    clearTimeout(window.__zfEnterTimer);
    window.__zfEnterTimer = setTimeout(function () { root.classList.remove('zf-enter'); }, 900);
    var entry = { zf: key, depth: current ? (history.state.depth || 0) + 1 : 0 };
    try {
      if (current) history.pushState(entry, '', location.href);
      else history.replaceState(entry, '', location.href);
    } catch (err) { /* a browser that refuses history still has a working app */ }
  }

  function wrap(name) {
    var original = window[name];
    if (typeof original !== 'function') return;
    window[name] = function () {
      var out = original.apply(this, arguments);
      record();
      return out;
    };
  }
  wrap('renderAdminNow');
  wrap('renderMemberNow');

  window.addEventListener('popstate', function (event) {
    var key = event.state && event.state.zf;
    if (!key || !S || !S.role) return;
    var snap;
    try { snap = JSON.parse(key); } catch (err) { return; }
    // A client's account never opens the coach's screens, whatever the entry says.
    if (snap.r !== 'member' && S.accountRole === 'member') return;
    if (typeof closeModal === 'function') closeModal();
    if (snap.r === 'member') {
      S.role = 'member';
      S.memberPage = snap.m;
      if (typeof closeDrawers === 'function') closeDrawers();
      renderMember();
    } else {
      S.role = snap.r;
      if (snap.a === 'client') { S.clientId = snap.c; S.clientTab = snap.t; }
      goAdmin(snap.a);
    }
    window.scrollTo(0, 0);
  });

  // The app's own Back button: the screen before when there is one in this
  // visit, home when the visit started here.
  window.zfGoBack = function (fallback) {
    if (history.state && history.state.depth > 0) { history.back(); return; }
    fallback();
  };
})();
