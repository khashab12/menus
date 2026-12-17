// The API client: one place that knows the base URL, how to send a request and
// how to read an error back.
//
// The session is a cookie the browser holds and the page cannot read: there is
// no token in localStorage any more. The API answers on this same origin
// (functions/api/[[path]].js forwards it to the worker), so the cookie is
// first-party and rides along on every call. A write also carries the CSRF
// token the server put in a readable cookie, which a page on another origin
// cannot read.
var API_BASE = window.ZF_API_BASE || '';
var API_TOKEN_KEY = 'zf.session.token'; // only read once, to clear an old one
function csrfToken() {
  try {
    var match = document.cookie.match(/(?:^|;\s*)zf_csrf=([^;]+)/);
    return match ? decodeURIComponent(match[1]) : '';
  } catch (err) { return ''; }
}

// The server says what went wrong in English and, when it can, names the case in
// code. A code the dictionary knows becomes Arabic; anything else is shown the
// way the server wrote it, so a message never disappears.
function serverMessage(data, fallback) {
  var raw = (data && (data.error || data.detail)) || fallback;
  var code = data && data.code;
  if (code && window.trError) {
    var translated = window.trError(code, raw);
    if (translated) {
      // A server error carries the id that matches the server log, so a report
      // can be traced back to the exact failure.
      if (code === 'server_error' && data.requestId) translated += ' ' + data.requestId;
      return translated;
    }
  }
  return raw;
}

var API = {
  token: '',
  base: API_BASE,
  init: function () {
    // A token from the old build is not a session any more: drop it rather than
    // leave it lying in the browser for ever.
    this.token = '';
    try { localStorage.removeItem(API_TOKEN_KEY); } catch (err) { /* storage blocked */ }
  },
  // Kept so the sign-in and sign-out paths read the same as before; nothing is
  // written to storage. The cookie is the session.
  save: function (token) {
    this.token = token ? 'cookie' : '';
    try { localStorage.removeItem(API_TOKEN_KEY); } catch (err) { /* storage blocked */ }
  },
  upload: function (file) {
    var headers = { 'content-type': file.type || 'application/octet-stream' };
    var csrfUpload = csrfToken();
    if (csrfUpload) headers['x-csrf-token'] = csrfUpload;
    var path = '/api/files?name=' + encodeURIComponent(file.name || 'file') +
      '&type=' + encodeURIComponent(file.type || 'application/octet-stream');
    return fetch(this.base + path, { method: 'POST', headers: headers, credentials: 'same-origin', body: file }).then(function (res) {
      return res.text().then(function (text) {
        var data = null;
        try { data = text ? JSON.parse(text) : null; } catch (err) { data = { error: text }; }
        if (!res.ok) {
          var error = new Error(serverMessage(data, tr('api.uploadFailed', { status: res.status })));
          error.status = res.status;
          error.code = data && data.code;
          throw error;
        }
        return data;
      });
    });
  },
  // The file endpoint needs the session, so a picture is fetched with the token
  // and handed to the page as a blob URL rather than as a bare src.
  fileUrl: function (key) {
    return fetch(this.base + '/api/files/' + encodeURIComponent(key), { credentials: 'same-origin' }).then(function (res) {
      if (!res.ok) throw new Error(tr('api.fileCouldNotLoad'));
      return res.blob();
    }).then(function (blob) { return URL.createObjectURL(blob); });
  },
  // Every read under /api/r/ carries the language the reader chose: the server
  // answers in that language, and the same path in two languages is two cache
  // entries, so switching language never shows the other one's copy.
  lang: function () {
    try {
      var chosen = typeof window.lang === 'function' ? window.lang() : window.ZF_LANG;
      return chosen === 'en' ? 'en' : 'ar';
    } catch (err) { return 'ar'; }
  },
  withLang: function (path) {
    var p = String(path == null ? '' : path);
    if (p.indexOf('/api/r/') !== 0) return p;
    if (/[?&]lang=/.test(p)) return p;
    return p + (p.indexOf('?') > -1 ? '&' : '?') + 'lang=' + this.lang();
  },
  req: function (method, path, body) {
    path = this.withLang(path);
    // The language rides in the query string only: a header the server does not
    // list in its CORS allow-list makes the browser refuse the whole call, and
    // the screen then shows "no connection" over data that was never asked for.
    var headers = { 'content-type': 'application/json' };
    if (!/^(GET|HEAD|OPTIONS)$/i.test(method)) {
      var csrf = csrfToken();
      if (csrf) headers['x-csrf-token'] = csrf;
    }
    return fetch(this.base + path, {
      method: method,
      headers: headers,
      credentials: 'same-origin',
      body: body === undefined ? undefined : JSON.stringify(body)
    }).then(function (res) {
      return res.text().then(function (text) {
        var data = null;
        try { data = text ? JSON.parse(text) : null; } catch (err) { data = { error: text }; }
        if (!res.ok) {
          var error = new Error(serverMessage(data, tr('api.requestFailed', { status: res.status })));
          error.status = res.status;
          error.code = data && data.code;
          // The account stopped being active while the page was open (the owner
          // paused it, or the subscription ran out): show the request screen.
          if (error.code && /^account_(pending|paused|rejected)$/.test(error.code) && typeof window.zfLifecycleRefresh === 'function') {
            setTimeout(window.zfLifecycleRefresh, 0);
          }
          error.payload = data;
          throw error;
        }
        return data;
      });
    }).catch(function (err) {
      // A fetch that never reached the server throws a TypeError with a browser
      // sentence like "Failed to fetch". A person reads our own words instead,
      // and no technical detail comes with them.
      if (err && (err.status || err.code)) throw err;
      var offline = new Error(window.tr ? window.tr('errors.network') : 'No connection to the server. Try again.');
      offline.code = 'network';
      throw offline;
    });
  },
  // Reads that several screens ask for over and over (the badge counts, the
  // reference lists, settings) are kept for a minute, and a shared request is
  // joined rather than repeated. Any write clears the whole cache, so a screen
  // never shows a number the app just changed.
  cache: {},
  cacheTtlMs: 60000,
  cachedGet: function (path, ttlMs) {
    var now = Date.now();
    var key = this.withLang(path);
    var hit = this.cache[key];
    if (hit && (hit.pending || now - hit.at < (ttlMs || this.cacheTtlMs))) return hit.pending || Promise.resolve(hit.value);
    var self = this;
    var entry = { at: now, pending: null, value: null };
    entry.pending = this.req('GET', path).then(function (data) {
      entry.pending = null;
      entry.value = data;
      entry.at = Date.now();
      return data;
    }, function (err) {
      delete self.cache[key];
      throw err;
    });
    this.cache[key] = entry;
    return entry.pending;
  },
  clearCache: function () { this.cache = {}; },
  get: function (path) { return this.req('GET', path); },
  post: function (path, body) { this.clearCache(); return this.req('POST', path, body); },
  patch: function (path, body) { this.clearCache(); return this.req('PATCH', path, body); },
  put: function (path, body) { this.clearCache(); return this.req('PUT', path, body); },
  del: function (path, body) { this.clearCache(); return this.req('DELETE', path, body); }
}
