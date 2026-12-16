// This copy of ZF Coaching is for looking at, with no server behind it.
//
// The screens are the real ones. What the server would answer comes from two
// recordings of a test database (demo-owner.json, demo-member.json): sample
// clients with made-up names, no real person. Anything you change is answered
// "saved" and forgotten on reload.
//
//   ?as=owner   opens the owner's console
//   ?as=member  opens the client app (also: "Browse first" on the landing page)
//   ?as=out     back to the landing page
(function () {
  var KEY = 'zf.static.as';
  var params = new URLSearchParams(location.search);
  var asked = params.get('as');
  try {
    if (asked === 'owner' || asked === 'member') localStorage.setItem(KEY, asked);
    if (asked === 'out') localStorage.removeItem(KEY);
  } catch (err) { /* storage off: landing page only */ }
  if (asked) history.replaceState(null, '', location.pathname);

  function role() { try { return localStorage.getItem(KEY) || ''; } catch (err) { return ''; } }
  function setRole(r) { try { if (r) localStorage.setItem(KEY, r); else localStorage.removeItem(KEY); } catch (err) { /* nothing */ } }

  var real = window.fetch;
  var books = {};
  function book(name) {
    if (!books[name]) books[name] = real('demo-' + name + '.json').then(function (r) { return r.json(); }).catch(function () { return {}; });
    return books[name];
  }
  function reply(status, body) {
    return new Response(JSON.stringify(body), { status: status, headers: { 'content-type': 'application/json' } });
  }
  function find(rec, key) {
    if (rec[key]) return rec[key];
    var path = key.split('?')[0];
    for (var k in rec) if (k.split('?')[0] === path) return rec[k];
    // a record of the same kind with another id: /api/clients/abc -> /api/clients/xyz
    var shape = path.replace(/\/[a-z]+_[a-z0-9]+/g, '/:id');
    for (var k2 in rec) if (k2.split('?')[0].replace(/\/[a-z]+_[a-z0-9]+/g, '/:id') === shape) return rec[k2];
    return null;
  }
  var made = 0;

  window.fetch = function (input, init) {
    var url = typeof input === 'string' ? input : (input && input.url) || '';
    var u;
    try { u = new URL(url, location.href); } catch (err) { return real.apply(this, arguments); }
    var at = u.pathname.indexOf('/api/');
    if (at < 0) return real.apply(this, arguments);
    var key = u.pathname.slice(at) + u.search;
    var method = String((init && init.method) || (input && input.method) || 'GET').toUpperCase();

    if (key.indexOf('/api/public/browse') === 0) { setRole('member'); return Promise.resolve(reply(200, { token: 'static-copy' })); }
    if (key.indexOf('/api/auth/logout') === 0) { setRole(''); return Promise.resolve(reply(200, { ok: true })); }
    if (key.indexOf('/api/auth/login') === 0) {
      return Promise.resolve(reply(401, { error: 'هذه نسخة للعرض فقط: افتحها بـ ?as=owner أو ?as=member', code: 'login_failed' }));
    }
    var who = role();
    if (!who) return Promise.resolve(reply(401, { error: 'Not signed in.', code: 'unauthorized' }));

    if (method !== 'GET') {
      var body = {};
      try { body = init && init.body ? JSON.parse(init.body) : {}; } catch (err) { body = {}; }
      made++;
      return Promise.resolve(reply(200, Object.assign({ ok: true, id: 'demo_' + made }, body)));
    }
    return book(who).then(function (rec) {
      var hit = find(rec, key);
      return reply(200, hit || { rows: [], items: [] });
    });
  };
})();
