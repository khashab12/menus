// The owner's Requests screen: every person who asked to join and every client
// who asked to renew, with what he answered, what he paid and the receipt. The
// owner approves (as a client or as a coach) or turns the request down with a
// reason the client reads. This is the other half of features/lifecycle.
//
// Also here: the "needs you" strip on the dashboard (requests, subscriptions
// about to end, paused accounts) and the pause / unpause buttons on a client.
var REQUESTS = { open: 0, rows: [], packages: [], coaches: [] };
var LIFE_SUMMARY = null;

(function () {
  function rt(key, vars) { return tr('life.' + key, vars); }
  function rqMoney(n) { return (Number(n) || 0).toLocaleString(lang() === 'ar' ? 'ar-EG' : 'en-US') + ' ' + rt('currency'); }
  function ago(iso) {
    if (!iso) return '';
    var mins = Math.max(0, Math.round((Date.now() - new Date(iso).getTime()) / 60000));
    if (mins < 60) return rt('minutesAgo', { n: mins });
    var hours = Math.round(mins / 60);
    if (hours < 48) return rt('hoursAgo', { n: hours });
    return trDate(iso.slice(0, 10));
  }
  function wa(phone) {
    var n = String(phone || '').replace(/[^0-9]/g, '');
    if (!n) return '';
    if (n.indexOf('0') === 0 && n.length === 11) n = '2' + n;
    return '<a class="btn sm" target="_blank" rel="noopener" href="https://wa.me/' + n + '">' + ic('chat') + ' ' + esc(rt('whatsapp')) + '</a>';
  }
  var GOAL = { lose: 'goalLose', gain: 'goalGain', recomp: 'goalRecomp', maintain: 'goalMaintain' };
  var ACT = { sedentary: 'actSedentary', light: 'actLight', moderate: 'actModerate', active: 'actActive', athlete: 'actAthlete' };

  function intakeBlock(o) {
    if (!o) return '<p class="rq-muted">' + esc(rt('noIntake')) + '</p>';
    var age = o.birthYear ? new Date().getFullYear() - o.birthYear : '';
    var cells = [
      [rt('sex'), rt(o.sex === 'female' ? 'female' : 'male')],
      [rt('age'), age],
      [rt('height'), o.heightCm + ' ' + rt('cm')],
      [rt('weight'), o.weightKg + ' → ' + o.goalWeightKg + ' ' + rt('kg')],
      [rt('goal'), rt(GOAL[o.goal] || 'goalMaintain')],
      [rt('activity'), rt(ACT[o.activity] || 'actModerate')],
      [rt('trainingDays'), o.trainingDays]
    ];
    return '<div class="rq-intake">' + cells.map(function (c) { return '<div><span>' + esc(c[0]) + '</span><b>' + esc(c[1]) + '</b></div>'; }).join('') + '</div>' +
      (o.health || o.injuries ? '<p class="rq-health">' + ic('alert') + ' ' + esc([o.health, o.injuries].filter(Boolean).join(' · ')) + '</p>' : '') +
      (o.notes ? '<p class="rq-muted">' + esc(o.notes) + '</p>' : '');
  }

  function rqCard(r) {
    var open = r.status === 'open';
    var kind = r.kind === 'renewal' ? '<span class="badge blue">' + esc(rt('kindRenewal')) + '</span>' : '<span class="badge purple">' + esc(rt('kindJoin')) + '</span>';
    var state = open ? '' : r.status === 'approved'
      ? '<span class="badge green">' + esc(r.decision === 'coach' ? rt('approvedCoach') : rt('approved')) + '</span>'
      : r.status === 'cancelled' ? '<span class="badge grey">' + esc(rt('cancelled')) + '</span>'
      : '<span class="badge red">' + esc(rt('rejected')) + '</span>';
    var m = r.member || {};
    return '<article class="card rq-card' + (open ? ' open' : '') + '">' +
      '<header class="rq-head">' +
        '<div class="rq-who"><span class="rq-avatar">' + esc((m.name || '?').trim().charAt(0).toUpperCase()) + '</span>' +
          '<div><h3>' + esc(m.name || '') + '</h3><p class="rq-muted">' + esc([m.code, m.phone, m.email].filter(Boolean).join(' · ')) + '</p></div></div>' +
        '<div class="rq-tags">' + kind + state + '<span class="rq-muted">' + esc(ago(r.createdAt)) + '</span></div>' +
      '</header>' +
      '<div class="rq-body">' +
        '<div class="rq-money">' +
          '<div><span>' + esc(rt('package')) + '</span><b>' + esc(r.packageName) + '</b></div>' +
          '<div><span>' + esc(rt('amountSent')) + '</span><b>' + rqMoney(r.amount) + '</b></div>' +
          '<div><span>' + esc(rt('reference')) + '</span><b dir="ltr">' + esc(r.reference || '—') + '</b></div>' +
          (r.kind === 'renewal' && m.subEnd ? '<div><span>' + esc(rt('currentEnd')) + '</span><b>' + esc(trDate(m.subEnd)) + '</b></div>' : '') +
        '</div>' +
        (r.receiptKey ? '<button type="button" class="rq-receipt" data-req-act="receipt" data-key="' + esc(r.receiptKey) + '" aria-label="' + esc(rt('openReceipt')) + '">' +
          (/\.pdf$/i.test(r.receiptKey) ? '<span class="lc-pdf">PDF</span>' : '<img alt="" data-file-key="' + esc(r.receiptKey) + '" />') + '<span>' + esc(rt('openReceipt')) + '</span></button>' : '<p class="rq-muted">' + esc(rt('noReceipt')) + '</p>') +
      '</div>' +
      (r.kind === 'join' ? '<details class="rq-more"' + (open ? ' open' : '') + '><summary>' + esc(rt('intakeAnswers')) + '</summary>' + intakeBlock(m.onboarding) + '</details>' : '') +
      (r.note ? '<p class="rq-quote">“' + esc(r.note) + '”</p>' : '') +
      (!open && r.decisionNote ? '<p class="rq-muted">' + esc(rt('decisionBy', { who: r.decidedBy, date: trDate((r.decidedAt || '').slice(0, 10)) })) + ' — ' + esc(r.decisionNote) + '</p>' : '') +
      '<footer class="rq-actions">' + wa(m.phone) +
        (open ? '<button type="button" class="btn sm" data-req-act="reject" data-id="' + esc(r.id) + '">' + esc(rt('reject')) + '</button>' +
          '<button type="button" class="btn sm primary" data-req-act="approve" data-id="' + esc(r.id) + '">' + ic('checkcircle') + ' ' + esc(rt('approve')) + '</button>'
          : (r.status === 'approved' && r.decision !== 'coach' ? '<button type="button" class="btn sm" data-act="open-client" data-id="' + esc(r.memberId) + '">' + esc(rt('openClient')) + '</button>' : '')) +
      '</footer>' +
    '</article>';
  }

  window.pageRequests = function () {
    var tab = S.reqTab || 'open';
    var rows = REQUESTS.rows || [];
    var tabs = [['open', rt('tabOpen'), REQUESTS.open], ['closed', rt('tabHistory')]];
    return '<div class="page-head"><div><h1>' + esc(rt('requestsTitle')) + '</h1><p class="sub">' + esc(rt('requestsSub')) + '</p></div></div>' +
      '<div class="rq-tabs" role="tablist">' + tabs.map(function (x) {
        return '<button type="button" role="tab" aria-selected="' + (tab === x[0]) + '" class="chip' + (tab === x[0] ? ' on' : '') + '" data-req-tab="' + x[0] + '">' + esc(x[1]) + (x[2] ? ' <span class="cnt">' + x[2] + '</span>' : '') + '</button>';
      }).join('') + '</div>' +
      (rows.length ? '<div class="rq-list">' + rows.map(rqCard).join('') + '</div>'
        : '<div class="card rq-empty"><div class="rq-empty-mark">' + ic('checkcircle') + '</div><h3>' + esc(tab === 'open' ? rt('noOpen') : rt('noHistory')) + '</h3><p class="rq-muted">' + esc(rt('noOpenHint')) + '</p></div>');
  };

  // ---------------------------------------------------------------- approve
  function approveModal(r) {
    var m = r.member || {};
    var packs = REQUESTS.packages || [];
    var coaches = REQUESTS.coaches || [];
    openModal(modalHead(esc(rt('approveTitle', { name: m.name || '' }))) +
      '<form id="rq-approve" class="rq-form">' +
        (r.kind === 'join' ? '<div class="rq-f"><label class="field">' + esc(rt('approveAs')) + '</label><div class="rq-seg">' +
          '<label><input type="radio" name="as" value="client" checked /> <span>' + esc(rt('asClient')) + '</span></label>' +
          '<label><input type="radio" name="as" value="coach" /> <span>' + esc(rt('asCoach')) + '</span></label></div>' +
          '<p class="rq-muted" data-coach-note hidden>' + esc(rt('asCoachNote')) + '</p></div>' : '') +
        '<div data-client-fields>' +
          '<div class="rq-f"><label class="field">' + esc(rt('package')) + '</label><select class="input" name="packageId">' + packs.map(function (p) {
            return '<option value="' + esc(p.id) + '"' + (p.id === r.packageId ? ' selected' : '') + '>' + esc(p.name + (p.duration ? ' · ' + p.duration : '') + (p.amount ? ' · ' + rqMoney(p.amount) : '')) + '</option>';
          }).join('') + '</select></div>' +
          '<div class="grid c2">' +
            '<div class="rq-f"><label class="field">' + esc(rt('amountReceived')) + '</label><input class="input" name="amount" inputmode="decimal" dir="ltr" value="' + esc(r.amount || '') + '" /></div>' +
            '<div class="rq-f"><label class="field">' + esc(rt('startDate')) + '</label><input class="input" name="startDate" type="date" value="" /><p class="rq-muted">' + esc(r.kind === 'renewal' ? rt('startRenewHint') : rt('startHint')) + '</p></div>' +
          '</div>' +
          '<div class="rq-f"><label class="field">' + esc(rt('coach')) + '</label><select class="input" name="coachId"><option value="">' + esc(rt('noCoach')) + '</option>' + coaches.map(function (c) {
            return '<option value="' + esc(c.id) + '"' + (c.id === m.coachId ? ' selected' : '') + '>' + esc(c.name) + '</option>';
          }).join('') + '</select></div>' +
        '</div>' +
        '<div class="rq-f"><label class="field">' + esc(rt('noteOptional')) + '</label><input class="input" name="note" /></div>' +
        '<div class="rq-modal-actions"><button type="button" class="btn" data-close>' + esc(tr('label.cancel') || 'Cancel') + '</button><button type="submit" class="btn primary">' + esc(rt('approve')) + '</button></div>' +
      '</form>');
    var form = document.getElementById('rq-approve');
    form.addEventListener('change', function () {
      var coach = form.querySelector('input[name="as"]:checked');
      var isCoach = coach && coach.value === 'coach';
      form.querySelector('[data-client-fields]').hidden = isCoach;
      var note = form.querySelector('[data-coach-note]');
      if (note) note.hidden = !isCoach;
    });
    form.addEventListener('submit', function (ev) {
      ev.preventDefault();
      var as = form.querySelector('input[name="as"]:checked');
      var body = {
        as: as ? as.value : 'client',
        packageId: form.packageId.value,
        amount: form.amount.value,
        startDate: form.startDate.value,
        coachId: form.coachId.value,
        note: form.note.value
      };
      var btn = form.querySelector('[type=submit]'); btn.disabled = true;
      API.post('/api/requests/' + encodeURIComponent(r.id) + '/approve', body).then(function (res) {
        closeModal();
        toast(res.as === 'coach' ? rt('doneCoach') : rt('doneClient', { date: trDate(res.subEnd) }));
        LIFE_SUMMARY = null;
        refreshAdmin('requests');
      }).catch(function (err) { btn.disabled = false; apiErrorToast(err); });
    });
  }

  function rejectModal(r) {
    var reasons = [rt('reasonShort'), rt('reasonNoTransfer'), rt('reasonUnclear'), rt('reasonFull')];
    openModal(modalHead(esc(rt('rejectTitle'))) +
      '<form id="rq-reject" class="rq-form">' +
        '<p class="rq-muted">' + esc(rt('rejectHint')) + '</p>' +
        '<div class="rq-reasons">' + reasons.map(function (x) { return '<button type="button" class="chip" data-reason="' + esc(x) + '">' + esc(x) + '</button>'; }).join('') + '</div>' +
        '<div class="rq-f"><label class="field">' + esc(rt('reason')) + '</label><textarea class="input" name="reason" rows="3" required></textarea></div>' +
        '<div class="rq-modal-actions"><button type="button" class="btn" data-close>' + esc(tr('label.cancel') || 'Cancel') + '</button><button type="submit" class="btn danger">' + esc(rt('reject')) + '</button></div>' +
      '</form>');
    var form = document.getElementById('rq-reject');
    form.querySelectorAll('[data-reason]').forEach(function (b) {
      b.addEventListener('click', function () { form.reason.value = b.getAttribute('data-reason'); form.reason.focus(); });
    });
    form.addEventListener('submit', function (ev) {
      ev.preventDefault();
      if (!form.reason.value.trim()) { form.reason.focus(); return; }
      API.post('/api/requests/' + encodeURIComponent(r.id) + '/reject', { reason: form.reason.value.trim() }).then(function () {
        closeModal(); toast(rt('doneReject')); LIFE_SUMMARY = null; refreshAdmin('requests');
      }).catch(apiErrorToast);
    });
  }

  function receiptModal(key) {
    var pdf = /\.pdf$/i.test(key);
    openModal(modalHead(esc(rt('receipt'))) + '<div class="rq-receipt-big">' +
      (pdf ? '<p><button type="button" class="btn primary" data-open-file="' + esc(key) + '">' + esc(rt('openPdf')) + '</button></p>' : '<img alt="" data-file-key="' + esc(key) + '" />') + '</div>', true);
    var b = document.querySelector('[data-open-file]');
    if (b) b.addEventListener('click', function () { API.fileUrl(key).then(function (url) { window.open(url, '_blank', 'noopener'); }); });
  }

  document.addEventListener('click', function (ev) {
    var tab = ev.target.closest && ev.target.closest('[data-req-tab]');
    if (tab) { S.reqTab = tab.getAttribute('data-req-tab'); refreshAdmin('requests'); return; }
    var b = ev.target.closest && ev.target.closest('[data-req-act]');
    if (!b) return;
    var what = b.getAttribute('data-req-act');
    if (what === 'receipt') { receiptModal(b.getAttribute('data-key')); return; }
    var r = (REQUESTS.rows || []).filter(function (x) { return x.id === b.getAttribute('data-id'); })[0];
    if (!r) return;
    if (what === 'approve') approveModal(r);
    else if (what === 'reject') rejectModal(r);
  });

  // ---------------------------------------------------------------- dashboard strip
  window.lifeStrip = function () {
    var s = LIFE_SUMMARY;
    if (!s) return '';
    var reqs = s.requests || [], ending = s.ending || [], paused = s.paused || [];
    if (!reqs.length && !ending.length && !paused.length) return '';
    function tile(tone, n, title, hint, page, list, detail) {
      return '<div class="rq-tile ' + tone + '">' +
        '<div class="rq-tile-top"><b>' + n + '</b><span>' + esc(title) + '</span></div>' +
        '<p class="rq-muted">' + esc(hint) + '</p>' +
        (list.length ? '<ul>' + list.slice(0, 3).map(function (x) {
          return '<li><button type="button" ' + (x.page ? 'data-admin="' + x.page + '"' : 'data-act="open-client" data-id="' + esc(x.id) + '"') + '>' + esc(x.name) + '<span>' + esc(detail(x)) + '</span></button></li>';
        }).join('') + '</ul>' : '') +
        (page ? '<button type="button" class="btn sm" data-admin="' + page[0] + '"' + (page[1] ? ' data-apply-key="userFilter" data-apply-val="' + page[1] + '"' : '') + '>' + esc(rt('openAll')) + '</button>' : '') +
      '</div>';
    }
    return '<section class="rq-strip">' +
      (S.accountRole === 'admin' || !S.accountRole ? tile('ember', reqs.length, rt('tileRequests'), rt('tileRequestsHint'), ['requests'], reqs.map(function (r) { return { name: r.name, page: 'requests', kind: r.kind }; }), function (x) { return x.kind === 'renewal' ? rt('kindRenewal') : rt('kindJoin'); }) : '') +
      tile('amber', ending.length, rt('tileEnding'), rt('tileEndingHint'), ['users', 'ending-week'], ending, function (x) { return rt('daysLeft', { n: x.daysLeft }); }) +
      tile('ink', paused.length, rt('tilePaused'), rt('tilePausedHint'), ['users', 'paused'], paused, function (x) { return x.reason === 'owner' ? rt('pausedByOwner') : rt('pausedExpired'); }) +
    '</section>';
  };

  // ---------------------------------------------------------------- client card
  // The owner's pause / unpause control, drawn on the client's page.
  window.lifeClientControls = function (client) {
    if (!client || (S.accountRole && S.accountRole !== 'admin')) return '';
    var status = client.status || 'active';
    var paused = status === 'paused';
    return '<span class="rq-status ' + status + '">' + esc(rt('status_' + status)) + '</span>' +
      (paused
        ? '<button type="button" class="btn sm" data-life-act="unlock" data-id="' + esc(client.id) + '">' + esc(rt('unpause')) + '</button>'
        : status === 'active' ? '<button type="button" class="btn sm" data-life-act="lock" data-id="' + esc(client.id) + '">' + esc(rt('pause')) + '</button>' : '');
  };
  document.addEventListener('click', function (ev) {
    var b = ev.target.closest && ev.target.closest('[data-life-act]');
    if (!b) return;
    var id = b.getAttribute('data-id');
    if (b.getAttribute('data-life-act') === 'lock') {
      openModal(modalHead(esc(rt('pauseTitle'))) + '<form id="rq-lock" class="rq-form"><p class="rq-muted">' + esc(rt('pauseHint')) + '</p>' +
        '<div class="rq-f"><label class="field">' + esc(rt('reasonForClient')) + '</label><input class="input" name="reason" /></div>' +
        '<div class="rq-modal-actions"><button type="button" class="btn" data-close>' + esc(tr('label.cancel') || 'Cancel') + '</button><button class="btn danger" type="submit">' + esc(rt('pause')) + '</button></div></form>');
      document.getElementById('rq-lock').addEventListener('submit', function (e) {
        e.preventDefault();
        API.post('/api/clients/' + encodeURIComponent(id) + '/lock', { reason: e.target.reason.value }).then(function () {
          closeModal(); toast(rt('pausedToast')); refreshAdmin(S.adminPage);
        }).catch(apiErrorToast);
      });
    } else {
      API.post('/api/clients/' + encodeURIComponent(id) + '/unlock', {}).then(function () { toast(rt('unpausedToast')); refreshAdmin(S.adminPage); }).catch(apiErrorToast);
    }
  });
})();

// The owner's rules for subscriptions and where clients send the money, on the
// settings screen. These are the settings the request screen and the nightly
// watch read; the save goes through the same /api/settings as the rest.
function lifeSettingsCard(s) {
  if (S.accountRole && S.accountRole !== 'admin') return '';
  var rt = function (k, v) { return tr('life.' + k, v); };
  var autoOn = String(s.auto_lock === undefined || s.auto_lock === '' ? '1' : s.auto_lock) !== '0';
  function rqNum(id, value, fallback, label, hint) {
    return '<div><label class="field" for="' + id + '">' + esc(label) + '</label><input class="input" id="' + id + '" type="number" min="0" max="60" inputmode="numeric" value="' + esc(value === undefined || value === '' ? fallback : value) + '" />' +
      (hint ? '<p style="color:var(--ink-3);font-size:.8rem;margin-top:.25rem">' + esc(hint) + '</p>' : '') + '</div>';
  }
  function text(id, value, label, ph) {
    return '<div><label class="field" for="' + id + '">' + esc(label) + '</label><input class="input" id="' + id + '" value="' + esc(value || '') + '" placeholder="' + esc(ph || '') + '" /></div>';
  }
  return '<div class="card" data-life-settings><h3>' + esc(rt('settingsTitle')) + '</h3>' +
    '<p style="color:var(--ink-2);font-size:.9rem;margin:.5rem 0 1rem">' + esc(rt('settingsHint')) + '</p>' +
    '<div style="display:grid;gap:.8rem">' +
      '<div class="grid c2">' + rqNum('set-life-notice', s.renewal_notice_days, 7, rt('noticeDays'), rt('noticeDaysHint')) + rqNum('set-life-grace', s.grace_days, 3, rt('graceDays'), rt('graceDaysHint')) + '</div>' +
      '<label class="kv" style="cursor:pointer"><span>' + esc(rt('autoLock')) + '</span><input type="checkbox" id="set-life-autolock"' + (autoOn ? ' checked' : '') + ' /></label>' +
      '<div class="ev-eyebrow" style="margin-top:.3rem">' + esc(rt('whereToPay')) + '</div>' +
      text('set-pay-method', s.payment_method, rt('payMethod'), rt('payMethodPh')) +
      text('set-pay-account', s.payment_account, rt('payAccount'), '01000000000') +
      text('set-pay-business', s.payment_business, rt('payName'), '') +
    '</div>' +
    '<button class="btn primary" style="margin-top:.9rem" type="button" data-life-save>' + esc(rt('save')) + '</button></div>';
}
document.addEventListener('click', function (ev) {
  var b = ev.target.closest && ev.target.closest('[data-life-save]');
  if (!b) return;
  var v = function (id) { var el = document.getElementById(id); return el ? el.value.trim() : ''; };
  var body = {
    renewal_notice_days: v('set-life-notice'),
    grace_days: v('set-life-grace'),
    auto_lock: document.getElementById('set-life-autolock').checked ? '1' : '0',
    payment_method: v('set-pay-method'),
    payment_account: v('set-pay-account'),
    payment_business: v('set-pay-business')
  };
  b.disabled = true;
  API.put('/api/settings', body).then(function (res) {
    b.disabled = false;
    if (res && res.settings && typeof applySettings === 'function') applySettings(res.settings);
    toast(tr('life.saved'));
  }).catch(function (err) { b.disabled = false; apiErrorToast(err); });
});
