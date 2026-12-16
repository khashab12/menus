// Small pure helpers: escaping, dates, phone digits, counts. They were inline in
// index.html until Batch 0 of the split; the code is unchanged, only the file
// moved. Each one is still a plain function on the page, so every caller reads
// exactly as it did before.

    // Words that arrive as stored data in English (a plan written as
    // "Diet + Training · 3 months", a payment marked "Paid"), shown in the
    // reader's language. Anything it does not know is shown as stored.
    function dataLabel(s) {
      var text = String(s == null ? '' : s);
      if (!text || (window.ZF_LANG || 'ar') !== 'ar') return text;
      return text
        .replace(/Diet \+ Training/g, tr('package.dietTraining'))
        .replace(/Diet only/g, tr('package.dietOnly'))
        .replace(/Training only/g, tr('package.trainingOnly'))
        .replace(/\b(1|3|6|12) months?\b/g, function (m, n) { return tr({ 1: 'package.month1', 3: 'package.month3', 6: 'package.month6', 12: 'package.month12' }[n]); })
        .replace(/^Online$/, tr('newClient.catOnline'))
        .replace(/^In-Person$/, tr('newClient.catInPerson'))
        .replace(/^Hybrid$/, tr('newClient.catHybrid'))
        .replace(/^Client report$/, tr('api.clientReport'))
        .replace(/^Owner$/, tr('settings.roleOwner'))
        .replace(/\bNot yet\b/g, tr('dashboard.notYet'))
        .replace(/\bPaid\b/g, tr('status.paid'))
        .replace(/\bPending\b/g, tr('status.pending'));
    }
    // Text that sits on a colour someone picked (a recipe category, an exercise
    // tag): ink on a light colour, white on a dark one, so it can always be read.
    function inkOn(colour) {
      var m = /^#([0-9a-f]{3}|[0-9a-f]{6})$/i.exec(String(colour || '').trim());
      if (!m) return 'var(--ink)';
      var h = m[1].length === 3 ? m[1].replace(/./g, '$&$&') : m[1];
      var c = [0, 2, 4].map(function (i) {
        var v = parseInt(h.substr(i, 2), 16) / 255;
        return v <= 0.03928 ? v / 12.92 : Math.pow((v + 0.055) / 1.055, 2.4);
      });
      var lum = 0.2126 * c[0] + 0.7152 * c[1] + 0.0722 * c[2];
      return lum > 0.18 ? '#16140f' : '#fff';
    }
    function esc(s) { return String(s == null ? '' : s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;'); }
    function initials(n) { return n.split(' ').map(function (w) { return w[0]; }).slice(0, 2).join('').toUpperCase(); }

    // A fixed button on top of a field is a field the coach cannot press. This
    // hides the floating buttons whenever one would sit on something tappable,
    // and brings them back the moment the way is clear.
    var floatingGuardTicking = false;
    function guardFloatingButtons() {
      var floats = document.querySelectorAll('.wa-float, .ev-chat-bubble');
      if (!floats.length) return;
      var targets = Array.prototype.slice.call(document.querySelectorAll('.content a, .content button, .content input, .content select, .content textarea, .content [data-act], .content [data-admin]'));
      var boxes = targets.map(function (el) {
        var r = el.getBoundingClientRect();
        if (r.width < 1 || r.height < 1 || r.bottom < 0 || r.top > window.innerHeight) return null;
        return { l: r.left, t: r.top, r: r.right, b: r.bottom };
      }).filter(Boolean);
      Array.prototype.forEach.call(floats, function (btn) {
        var b = btn.getBoundingClientRect();
        var clash = boxes.some(function (x) { return b.left < x.r && x.l < b.right && b.top < x.b && x.t < b.bottom; });
        if (clash) btn.classList.add('is-tucked'); else btn.classList.remove('is-tucked');
      });
    }
    function guardFloatingOnScroll() {
      if (floatingGuardTicking) return;
      floatingGuardTicking = true;
      requestAnimationFrame(function () { floatingGuardTicking = false; guardFloatingButtons(); });
    }
    window.addEventListener('scroll', guardFloatingOnScroll, { passive: true });
    window.addEventListener('resize', guardFloatingOnScroll);
    function waLink(num) { return 'https://wa.me/' + String(num).replace(/[^0-9]/g, ''); }
    // The team chat exists only when Settings holds a real number. With none, the
    // button is not drawn at all rather than pointing at a blank wa.me.
    function teamWhatsApp(className, label, style) {
      var digits = String(S.waNumber || '').replace(/[^0-9]/g, '');
      if (!digits) return '';
      return '<a class="' + className + '"' + (style ? ' style="' + style + '"' : '') + ' href="' + waLink(digits) + '" target="_blank" rel="noopener">' + I.wa + ' ' + label + '</a>';
    }
    function daysSince(dateStr) {
      if (!dateStr) return null;
      // Timestamps arrive as 2026-12-14T05:30:12Z and plain dates as 2026-12-14;
      // only the day matters here, so take the day part of either.
      var day = String(dateStr).slice(0, 10);
      var then = new Date(day + 'T00:00:00'), now = new Date();
      now.setHours(0, 0, 0, 0);
      return Math.round((now - then) / 86400000);
    }
    function fmtDate(dateStr) {
      if (!dateStr) return '-';
      var raw = String(dateStr);
      // A login timestamp arrives as a full ISO date-time; a joined date arrives
      // as YYYY-MM-DD. Appending a time to a timestamp produced "Invalid Date"
      // on the coach's client list, so parse what is actually there.
      var d = new Date(/T|\d{2}:\d{2}/.test(raw) ? raw : raw + 'T00:00:00');
      if (isNaN(d.getTime())) return 'unknown';
      // The page speaks Arabic, so a date reads 14 ديسمبر 2026 rather than 14 Dec 2026.
      if (window.trDate) return trDate(d);
      return d.toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' });
    }
    function agoLabel(days) {
      if (days == null) return '-';
      if (days <= 0) return tr('clients.today');
      if (days === 1) return tr('clients.yesterday');
      return tr('clients.daysAgo', { count: countLabel(days, 'day') });
    }
    function todayStr() {
      var d = new Date();
      return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0');
    }
    function phoneDigits(value) {
      var digits = String(value || '').replace(/[^0-9]/g, '');
      if (digits.indexOf('0020') === 0) digits = digits.slice(2);
      if (digits.indexOf('20') === 0 && digits.length > 10) digits = digits.slice(2);
      if (digits.charAt(0) === '0') digits = digits.slice(1);
      return digits;
    }
    function phoneMatches(stored, query) {
      var q = phoneDigits(query);
      return !!q && phoneDigits(stored).indexOf(q) > -1;
    }
    function memberCodeNumber(code) {
      var match = /^(\d+)$/.exec(String(code || '').replace(/^ZF-/, ''));
      return match ? parseInt(match[1], 10) : 0;
    }
    // The count line speaks the page's language; the noun arrives in English and
    // is looked up, and anything without a key keeps the word it came with.

    // A select is built from stored values, but a person reads labels. The map
    // below is the words the app actually puts in these lists; anything else is
    // looked up by its own shape and, failing that, shown as it came.
    var OPTION_LABELS = {
      'Week': 'pages.booking.week', 'Day': 'pages.booking.day', 'Month': 'pages.booking.month',
      'Bank account': 'setupPayment.bankAccount',
      'Trainer: You': 'bookingCalendar.trainerYou', 'Client: All': 'bookingCalendar.clientAll',
      'OPEN': 'issues.statusOpen', 'IN PROGRESS': 'issues.inProgress', 'RESOLVED': 'issues.statusResolved',
      'High': 'issues.priorityHigh', 'Medium': 'issues.priorityMedium', 'Low': 'issues.priorityLow',
      'App bug': 'issues.appBug', 'Support team': 'issues.supportTeam'
    };
    function optionLabel(value) {
      if (!window.tr) return String(value == null ? '' : value);
      // The booking filters store "Trainer: <name>" and "Client: <name>": the
      // prefix is a word to translate, the name is a person.
      var prefixed = /^(Trainer|Client):\s*(.+)$/.exec(String(value == null ? '' : value));
      if (prefixed) {
        // "You" and "All" are the two options that are not a person's name.
        if (prefixed[1] === 'Trainer' && prefixed[2] === 'You') return tr('pages.booking.trainerYou');
        if (prefixed[1] === 'Client' && prefixed[2] === 'All') return tr('pages.booking.clientAll');
        var head = prefixed[1] === 'Trainer' ? tr('pages.booking.trainer') : tr('pages.table.client');
        return head + ': ' + prefixed[2];
      }
      var key = OPTION_LABELS[value];
      if (!key) {
        var slug = String(value == null ? '' : value).replace(/[^A-Za-z0-9]+(.)?/g, function (m, c) {
          return c ? c.toUpperCase() : '';
        });
        slug = slug.charAt(0).toLowerCase() + slug.slice(1);
        var candidates = ['label.' + slug, 'common.' + slug, 'issues.' + slug, 'pages.booking.' + slug];
        key = candidates.filter(function (candidate) { return tr(candidate) !== candidate; })[0];
      }
      if (!key) return String(value == null ? '' : value);
      var text = tr(key);
      return text === key ? String(value == null ? '' : value) : text;
    }

    // Some answers come back with a sentence written by the server. The code
    // cannot change (that would mean redeploying the worker), so the two it can
    // send are recognised here and anything else gets our own words rather than
    // an English sentence inside an Arabic screen.
    var SERVER_SENTENCES = {
      'No weight logged for this client yet.': 'api.noWeightForClient'
    };
    function serverSentence(text, fallbackKey) {
      if (!text) return window.tr && fallbackKey ? tr(fallbackKey) : '';
      var key = SERVER_SENTENCES[String(text).trim()];
      if (key && window.tr) return tr(key);
      return window.tr && fallbackKey ? tr(fallbackKey) : String(text);
    }
    function optionListHtml(values, current) {
      return (values || []).map(function (value) {
        return '<option value="' + esc(value) + '"' + (String(current) === String(value) ? ' selected' : '') + '>' + esc(optionLabel(value)) + '</option>';
      }).join('');
    }
    function countLine(shown, total, noun) {
      var range = shown ? '1 - ' + shown : '0';
      var word = window.tr ? tr('count.' + noun.replace(/\s+/g, '')) : noun;
      if (!word || word === 'count.' + noun.replace(/\s+/g, '')) word = noun;
      return window.tr ? tr('shell.countLine', { range: range, total: total, noun: word }) : range + ' of ' + total + ' ' + noun;
    }

    // The three legal pages, in one line at the bottom of the screens that have a
    // bottom. The public landing page draws its own footer from LANDING_COPY; the
    // two apps call this. A page that has no footer is a page where nobody can find
    // the terms they agreed to.
    function appLegalFooter() {
      if (typeof tr !== 'function') return '';
      return '<footer class="app-legal-footer">' +
        '<a href="legal/privacy.html">' + tr('legal.privacy') + '</a>' +
        '<a href="legal/terms.html">' + tr('legal.terms') + '</a>' +
        '<a href="legal/medical-disclaimer.html">' + tr('legal.medical') + '</a>' +
        '<span class="legal-rights">' + tr('legal.rights', { year: new Date().getFullYear() }) + '</span>' +
        '</footer>';
    }
