// The client's request screen: what a person sees until the owner lets him in,
// and again whenever his subscription has to be renewed.
//
//   1 About you   the intake the coach needs before the first plan
//   2 Payment     the package, the owner's transfer details, the transfer number
//                 and a photo of the receipt
//   3 Approval    the owner checks the money and opens the account
//
// Every state the server can answer has its own view here: waiting, turned down
// (with the owner's reason and a way to send again), paused because the period
// ended, paused by the owner, back from the archive, and an active client who
// wants to renew early. Nothing on this screen is decoration: each button sends
// something the owner's Requests screen receives.
(function () {
  var LC = null;          // the last answer of /api/me/lifecycle
  var VIEW = 'auto';      // 'auto' | 'intake' | 'payment'
  var FROM_APP = false;   // an active client opened it to renew early
  var DRAFT = {};         // intake answers being typed
  var PAY = { packageId: '', amount: '', reference: '', note: '', receiptKey: '', receiptName: '' };
  var BUSY = false;

  function lt(key, vars) { return tr('life.' + key, vars); }
  function e(s) { return esc(s); }
  function lcMoney(n) {
    var v = Number(n) || 0;
    return v.toLocaleString(lang() === 'ar' ? 'ar-EG' : 'en-US') + ' ' + lt('currency');
  }
  function day(d) {
    if (!d) return '';
    try { return new Date(d + (d.length === 10 ? 'T00:00:00' : '')).toLocaleDateString(lang() === 'ar' ? 'ar-EG' : 'en-GB', { day: 'numeric', month: 'long', year: 'numeric' }); }
    catch (err) { return d; }
  }
  var SVG = {
    check: '<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 12.5l4.2 4.2L19 7"/></svg>',
    copy: '<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="9" y="9" width="11" height="11" rx="2.5"/><path d="M5 15V6.5A1.5 1.5 0 0 1 6.5 5H15"/></svg>',
    upload: '<svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 16V4M7 9l5-5 5 5"/><path d="M4 15v3.5A1.5 1.5 0 0 0 5.5 20h13a1.5 1.5 0 0 0 1.5-1.5V15"/></svg>',
    wa: '<svg viewBox="0 0 24 24" width="17" height="17" fill="currentColor" aria-hidden="true"><path d="M12 2.2a9.8 9.8 0 0 0-8.4 14.8L2.2 21.8l4.9-1.3A9.8 9.8 0 1 0 12 2.2zm0 17.8a8 8 0 0 1-4.1-1.1l-.3-.2-2.9.8.8-2.8-.2-.3A8 8 0 1 1 12 20zm4.4-5.9c-.2-.1-1.4-.7-1.6-.8s-.4-.1-.5.1-.6.8-.8 1-.3.2-.5.1a6.6 6.6 0 0 1-3.3-2.9c-.2-.4.3-.4.8-1.3a.5.5 0 0 0 0-.5l-.8-1.8c-.2-.5-.4-.4-.5-.4h-.5a.9.9 0 0 0-.6.3 2.7 2.7 0 0 0-.9 2 4.7 4.7 0 0 0 1 2.5 10.7 10.7 0 0 0 4.1 3.6c1.5.7 2.1.7 2.9.6a2.4 2.4 0 0 0 1.6-1.1 2 2 0 0 0 .1-1.1c0-.1-.2-.2-.4-.3z"/></svg>'
  };

  // ---------------------------------------------------------------- frame
  function frame(inner) {
    var brand = (window.SETTINGS && SETTINGS.brand_name) || 'ZF Coaching';
    var other = lang() === 'ar' ? 'EN' : 'ع';
    return '<div class="lc-page">' +
      '<header class="lc-top">' +
        '<div class="lc-brand"><span class="lc-mark" aria-hidden="true">ZF</span><span>' + e(brand) + '</span></div>' +
        '<div class="lc-top-actions">' +
          (FROM_APP ? '<button type="button" class="lc-ghost" data-lc="back">' + lt('backToApp') + '</button>' : '') +
          '<button type="button" class="lc-icon" data-lc="lang" aria-label="' + e(lt('language')) + '">' + other + '</button>' +
          (window.zfTheme ? window.zfTheme.button('lc-icon') : '') +
          '<button type="button" class="lc-ghost" data-lc="logout">' + lt('signOut') + '</button>' +
        '</div>' +
      '</header>' +
      '<main class="lc-main zf-enter">' + inner + '</main>' +
    '</div>';
  }

  function steps(current, renewal) {
    var list = renewal ? [lt('stepPayment'), lt('stepApproval')] : [lt('stepAbout'), lt('stepPayment'), lt('stepApproval')];
    var at = renewal ? current - 1 : current;
    return '<ol class="lc-steps" aria-label="' + e(lt('progress')) + '">' + list.map(function (label, i) {
      var n = i + 1;
      var state = n < at ? 'done' : n === at ? 'now' : 'next';
      return '<li class="lc-step ' + state + '"' + (state === 'now' ? ' aria-current="step"' : '') + '><span class="lc-dot">' + (state === 'done' ? SVG.check : n) + '</span><span class="lc-step-label">' + e(label) + '</span></li>';
    }).join('<li class="lc-bar" aria-hidden="true"></li>') + '</ol>';
  }

  function hero(kicker, title, body, tone) {
    return '<section class="lc-hero ' + (tone || '') + '">' +
      (kicker ? '<p class="lc-kicker">' + e(kicker) + '</p>' : '') +
      '<h1>' + e(title) + '</h1>' + (body ? '<p class="lc-lead">' + body + '</p>' : '') +
    '</section>';
  }

  // ---------------------------------------------------------------- intake
  function chips(name, options, value) {
    return '<div class="lc-chips" role="radiogroup">' + options.map(function (o) {
      var on = String(value) === String(o[0]);
      return '<button type="button" role="radio" aria-checked="' + on + '" class="lc-chip' + (on ? ' on' : '') + '" data-chip="' + name + '" data-val="' + e(o[0]) + '">' + e(o[1]) + '</button>';
    }).join('') + '</div>';
  }
  function field(label, control, hint) {
    return '<label class="lc-field"><span class="lc-label">' + e(label) + '</span>' + control + (hint ? '<span class="lc-hint">' + e(hint) + '</span>' : '') + '</label>';
  }
  function lcInput(name, type, value, extra) {
    return '<input class="lc-input" name="' + name + '" type="' + type + '" value="' + e(value == null ? '' : value) + '"' + (extra || '') + ' />';
  }

  function intakeView() {
    var d = DRAFT;
    var renewal = false;
    return steps(1, renewal) +
      hero(lt('welcomeKicker'), lt('intakeTitle'), e(lt('intakeLead'))) +
      '<form class="lc-card" id="lc-intake" novalidate>' +
        '<div class="lc-grid">' +
          '<div class="lc-span">' + field(lt('sex'), chips('sex', [['male', lt('male')], ['female', lt('female')]], d.sex)) + '</div>' +
          field(lt('birthYear'), lcInput('birthYear', 'number', d.birthYear, ' inputmode="numeric" min="1930" max="2015" placeholder="1998"')) +
          field(lt('height'), lcInput('heightCm', 'number', d.heightCm, ' inputmode="decimal" min="120" max="230" placeholder="175"'), lt('cm')) +
          field(lt('weight'), lcInput('weightKg', 'number', d.weightKg, ' inputmode="decimal" min="30" max="300" step="0.1" placeholder="85"'), lt('kg')) +
          field(lt('goalWeight'), lcInput('goalWeightKg', 'number', d.goalWeightKg, ' inputmode="decimal" min="30" max="300" step="0.1" placeholder="78"'), lt('kg')) +
          '<div class="lc-span">' + field(lt('goal'), chips('goal', [['lose', lt('goalLose')], ['gain', lt('goalGain')], ['recomp', lt('goalRecomp')], ['maintain', lt('goalMaintain')]], d.goal)) + '</div>' +
          '<div class="lc-span">' + field(lt('activity'), chips('activity', [['sedentary', lt('actSedentary')], ['light', lt('actLight')], ['moderate', lt('actModerate')], ['active', lt('actActive')], ['athlete', lt('actAthlete')]], d.activity)) + '</div>' +
          '<div class="lc-span">' + field(lt('experience'), chips('experience', [['beginner', lt('expBeginner')], ['intermediate', lt('expIntermediate')], ['advanced', lt('expAdvanced')]], d.experience || 'beginner')) + '</div>' +
          '<div class="lc-span">' + field(lt('trainingDays'), chips('trainingDays', [[2, '2'], [3, '3'], [4, '4'], [5, '5'], [6, '6']], d.trainingDays || 3)) + '</div>' +
          '<div class="lc-span">' + field(lt('health'), '<textarea class="lc-input" name="health" rows="2" placeholder="' + e(lt('healthPh')) + '">' + e(d.health || '') + '</textarea>') + '</div>' +
          '<div class="lc-span">' + field(lt('injuries'), '<textarea class="lc-input" name="injuries" rows="2" placeholder="' + e(lt('injuriesPh')) + '">' + e(d.injuries || '') + '</textarea>') + '</div>' +
          '<div class="lc-span">' + field(lt('notes'), '<textarea class="lc-input" name="notes" rows="2" placeholder="' + e(lt('notesPh')) + '">' + e(d.notes || '') + '</textarea>') + '</div>' +
        '</div>' +
        '<div class="lc-actions"><button class="lc-primary" type="submit"' + (BUSY ? ' disabled' : '') + '>' + lt('continue') + '</button></div>' +
      '</form>';
  }

  // ---------------------------------------------------------------- payment
  function transferBox() {
    var tr_ = LC.transfer || {};
    if (!tr_.account && !tr_.method) {
      return '<div class="lc-transfer empty"><p>' + e(lt('noTransferDetails')) + '</p>' + waButton() + '</div>';
    }
    return '<div class="lc-transfer">' +
      '<p class="lc-kicker">' + e(lt('sendTo')) + '</p>' +
      (tr_.method ? '<p class="lc-transfer-method">' + e(tr_.method) + '</p>' : '') +
      (tr_.account ? '<div class="lc-transfer-acc"><span dir="ltr">' + e(tr_.account) + '</span><button type="button" class="lc-icon" data-lc="copy" data-copy="' + e(tr_.account) + '" aria-label="' + e(lt('copy')) + '">' + SVG.copy + '</button></div>' : '') +
      (tr_.business ? '<p class="lc-hint">' + e(lt('inTheNameOf', { name: tr_.business })) + '</p>' : '') +
    '</div>';
  }

  function waButton() {
    var n = String((LC && LC.transfer && LC.transfer.whatsapp) || (window.SETTINGS && SETTINGS.whatsapp_number) || '').replace(/[^0-9]/g, '');
    if (!n) return '';
    return '<a class="lc-ghost lc-wa" target="_blank" rel="noopener" href="https://wa.me/' + n + '">' + SVG.wa + '<span>' + lt('askOnWhatsapp') + '</span></a>';
  }

  function paymentView() {
    var renewal = LC.status === 'paused' || LC.status === 'active';
    var packs = LC.packages || [];
    if (!PAY.packageId && packs.length) {
      var same = packs.filter(function (p) { return p.name === LC.subscription; })[0];
      PAY.packageId = (same || packs[0]).id;
    }
    var chosen = packs.filter(function (p) { return p.id === PAY.packageId; })[0];
    if (chosen && PAY.amount === '') PAY.amount = chosen.amount ? String(chosen.amount) : '';
    var intro = '';
    if (LC.status === 'rejected' && LC.lastDecision) {
      intro = '<div class="lc-note bad"><strong>' + e(lt('rejectedTitle')) + '</strong><p>' + e(LC.lastDecision.decisionNote || '') + '</p></div>';
    }
    var head;
    if (LC.status === 'active') head = hero(lt('renewKicker'), lt('renewEarlyTitle'), e(lt('renewEarlyLead', { date: day(LC.subEnd) })));
    else if (LC.status === 'paused' && LC.reason === 'archived') head = hero(lt('welcomeBackKicker'), lt('welcomeBackTitle'), e(lt('welcomeBackLead')));
    else if (LC.status === 'paused' && LC.reason === 'owner') head = hero(lt('pausedKicker'), lt('pausedOwnerTitle'), e(lt('pausedOwnerLead')), 'warn');
    else if (LC.status === 'paused') head = hero(lt('pausedKicker'), lt('expiredTitle'), e(lt('expiredLead', { date: day(LC.subEnd) })), 'warn');
    else head = hero(lt('almostKicker'), lt('paymentTitle'), e(lt('paymentLead')));
    return steps(2, renewal) + head + intro +
      '<form class="lc-card" id="lc-pay" novalidate>' +
        '<h2 class="lc-h2">' + e(lt('choosePackage')) + '</h2>' +
        (packs.length ? '<div class="lc-packs" role="radiogroup">' + packs.map(function (p) {
          var on = p.id === PAY.packageId;
          return '<button type="button" role="radio" aria-checked="' + on + '" class="lc-pack' + (on ? ' on' : '') + '" data-pack="' + e(p.id) + '">' +
            '<span class="lc-pack-name">' + e(p.name) + '</span>' +
            '<span class="lc-pack-price">' + (p.amount ? lcMoney(p.amount) : e(p.price || lt('askPrice'))) + '</span>' +
            '<span class="lc-pack-dur">' + e(p.duration || '') + '</span>' +
            (p.description ? '<span class="lc-hint">' + e(p.description) + '</span>' : '') +
          '</button>';
        }).join('') + '</div>' : '<p class="lc-note">' + e(lt('noPackages')) + '</p>') +
        '<div class="lc-split">' +
          '<div>' + transferBox() + '</div>' +
          '<div class="lc-grid one">' +
            field(lt('amountSent'), lcInput('amount', 'text', PAY.amount, ' inputmode="decimal" dir="ltr"'), lt('currency')) +
            field(lt('reference'), lcInput('reference', 'text', PAY.reference, ' dir="ltr" placeholder="' + e(lt('referencePh')) + '"')) +
          '</div>' +
        '</div>' +
        '<div class="lc-drop' + (PAY.receiptKey ? ' has' : '') + '">' +
          '<input id="lc-receipt" type="file" accept="image/png,image/jpeg,image/webp,application/pdf" />' +
          (PAY.receiptKey
            ? (/\.pdf$/i.test(PAY.receiptName) ? '<span class="lc-pdf">PDF</span>' : '<img alt="" data-file-key="' + e(PAY.receiptKey) + '" />') +
              '<span><strong>' + e(lt('receiptAdded')) + '</strong><span class="lc-hint">' + e(PAY.receiptName) + '</span></span>' +
              '<label for="lc-receipt" class="lc-ghost">' + lt('change') + '</label>'
            : '<label for="lc-receipt" class="lc-drop-label">' + SVG.upload + '<strong>' + lt('addReceipt') + '</strong><span class="lc-hint">' + lt('receiptHint') + '</span></label>') +
        '</div>' +
        field(lt('noteToOwner'), '<textarea class="lc-input" name="note" rows="2">' + e(PAY.note) + '</textarea>') +
        '<div class="lc-actions">' +
          (LC.status === 'pending' || LC.status === 'rejected' ? '<button type="button" class="lc-ghost" data-lc="edit-intake">' + lt('editAnswers') + '</button>' : '') +
          '<button class="lc-primary" type="submit"' + (BUSY || !packs.length ? ' disabled' : '') + '>' + (renewal ? lt('sendRenewal') : lt('sendRequest')) + '</button>' +
        '</div>' +
      '</form>';
  }

  // ---------------------------------------------------------------- waiting
  function waitingView() {
    var r = LC.openRequest;
    var renewal = r.kind === 'renewal';
    return steps(3, renewal) +
      '<section class="lc-wait">' +
        '<div class="lc-orbit" aria-hidden="true"><span></span><span></span><i></i></div>' +
        '<h1>' + e(renewal ? lt('waitRenewTitle') : lt('waitTitle')) + '</h1>' +
        '<p class="lc-lead">' + e(lt('waitLead')) + '</p>' +
      '</section>' +
      '<div class="lc-card lc-timeline">' +
        '<div class="lc-tl done"><span class="lc-dot">' + SVG.check + '</span><div><strong>' + e(lt('tlSent')) + '</strong><span class="lc-hint">' + e(day(r.createdAt.slice(0, 10))) + '</span></div></div>' +
        '<div class="lc-tl now"><span class="lc-dot"><i></i></span><div><strong>' + e(lt('tlReview')) + '</strong><span class="lc-hint">' + e(lt('tlReviewHint')) + '</span></div></div>' +
        '<div class="lc-tl next"><span class="lc-dot">3</span><div><strong>' + e(renewal ? lt('tlRenewed') : lt('tlOpen')) + '</strong><span class="lc-hint">' + e(lt('tlOpenHint')) + '</span></div></div>' +
      '</div>' +
      '<div class="lc-card lc-summary">' +
        '<div><span class="lc-hint">' + e(lt('package')) + '</span><strong>' + e(r.packageName) + '</strong></div>' +
        '<div><span class="lc-hint">' + e(lt('amountSent')) + '</span><strong>' + lcMoney(r.amount) + '</strong></div>' +
        (r.reference ? '<div><span class="lc-hint">' + e(lt('reference')) + '</span><strong dir="ltr">' + e(r.reference) + '</strong></div>' : '') +
        (r.receiptKey ? '<div><span class="lc-hint">' + e(lt('receipt')) + '</span><strong>' + SVG.check + ' ' + e(lt('attached')) + '</strong></div>' : '') +
      '</div>' +
      '<div class="lc-actions center">' + waButton() +
        '<button type="button" class="lc-ghost" data-lc="refresh">' + lt('checkAgain') + '</button>' +
        '<button type="button" class="lc-ghost danger" data-lc="cancel" data-id="' + e(r.id) + '">' + lt('cancelRequest') + '</button>' +
      '</div>';
  }

  // ---------------------------------------------------------------- render
  function body() {
    if (!LC) return '';
    if (LC.openRequest) return waitingView();
    var needsIntake = (LC.status === 'pending' || LC.status === 'rejected') && !LC.onboarding;
    if (VIEW === 'intake' || needsIntake) return intakeView();
    return paymentView();
  }

  function lcPaint() {
    var app = document.getElementById('app');
    if (!app) return;
    if (typeof SHELL_SIG !== 'undefined') SHELL_SIG = null;
    app.innerHTML = frame(body()) + '<div id="modal-root"></div>';
    bind(app);
    window.scrollTo(0, 0);
  }

  function readIntake(form) {
    var out = Object.assign({}, DRAFT);
    ['birthYear', 'heightCm', 'weightKg', 'goalWeightKg', 'health', 'injuries', 'notes'].forEach(function (k) {
      var el = form.querySelector('[name="' + k + '"]');
      if (el) out[k] = el.value.trim();
    });
    return out;
  }
  function readPay(form) {
    ['amount', 'reference', 'note'].forEach(function (k) {
      var el = form.querySelector('[name="' + k + '"]');
      if (el) PAY[k] = el.value.trim();
    });
  }

  function fail(err) {
    BUSY = false;
    if (typeof apiErrorToast === 'function') apiErrorToast(err); else toast((err && err.message) || 'Error');
    lcPaint();
  }

  function uploadReceipt(file) {
    if (!file) return;
    if (file.size > 5 * 1024 * 1024) { toast(lt('receiptTooBig')); return; }
    var headers = { 'content-type': file.type || 'application/octet-stream' };
    var csrf = typeof csrfToken === 'function' ? csrfToken() : '';
    if (csrf) headers['x-csrf-token'] = csrf;
    var form = document.getElementById('lc-pay');
    if (form) readPay(form);
    BUSY = true;
    var drop = document.querySelector('.lc-drop');
    if (drop) drop.classList.add('busy');
    fetch(API.base + '/api/me/receipt?name=' + encodeURIComponent(file.name || 'receipt.jpg'), { method: 'POST', headers: headers, credentials: 'same-origin', body: file })
      .then(function (res) {
        return res.json().catch(function () { return {}; }).then(function (data) {
          if (!res.ok) { var err = new Error((window.trError && trError(data.code, data.error)) || data.error || lt('uploadFailed')); err.code = data.code; throw err; }
          return data;
        });
      })
      .then(function (data) { BUSY = false; PAY.receiptKey = data.key; PAY.receiptName = file.name || ''; lcPaint(); })
      .catch(fail);
  }

  function bind(root) {
    root.querySelectorAll('[data-chip]').forEach(function (b) {
      b.addEventListener('click', function () {
        var name = b.getAttribute('data-chip');
        var form = document.getElementById('lc-intake');
        if (form) DRAFT = readIntake(form);
        DRAFT[name] = name === 'trainingDays' ? Number(b.getAttribute('data-val')) : b.getAttribute('data-val');
        b.parentNode.querySelectorAll('.lc-chip').forEach(function (x) { x.classList.toggle('on', x === b); x.setAttribute('aria-checked', String(x === b)); });
      });
    });
    root.querySelectorAll('[data-pack]').forEach(function (b) {
      b.addEventListener('click', function () {
        var form = document.getElementById('lc-pay');
        if (form) readPay(form);
        PAY.packageId = b.getAttribute('data-pack');
        var p = (LC.packages || []).filter(function (x) { return x.id === PAY.packageId; })[0];
        PAY.amount = p && p.amount ? String(p.amount) : '';
        lcPaint();
      });
    });
    var intake = document.getElementById('lc-intake');
    if (intake) intake.addEventListener('submit', function (ev) {
      ev.preventDefault();
      DRAFT = readIntake(intake);
      var missing = ['sex', 'birthYear', 'heightCm', 'weightKg', 'goalWeightKg', 'goal', 'activity'].filter(function (k) { return DRAFT[k] === undefined || DRAFT[k] === ''; });
      if (missing.length) {
        toast(lt('fillAll'));
        missing.forEach(function (k) {
          var el = intake.querySelector('[name="' + k + '"]') || intake.querySelector('[data-chip="' + k + '"]');
          if (el) (el.closest('.lc-field') || el).classList.add('lc-missing');
        });
        return;
      }
      BUSY = true; lcPaint();
      API.put('/api/me/onboarding', DRAFT).then(function (res) {
        BUSY = false; LC.onboarding = res.onboarding; VIEW = 'payment'; lcPaint();
      }).catch(fail);
    });
    var pay = document.getElementById('lc-pay');
    if (pay) pay.addEventListener('submit', function (ev) {
      ev.preventDefault();
      readPay(pay);
      if (!PAY.reference && !PAY.receiptKey) { toast(lt('needProof')); return; }
      BUSY = true; lcPaint();
      API.post('/api/me/requests', { packageId: PAY.packageId, amount: PAY.amount, reference: PAY.reference, receiptKey: PAY.receiptKey, note: PAY.note, method: (LC.transfer && LC.transfer.method) || 'Transfer' })
        .then(function () { BUSY = false; return lcLoad(); })
        .catch(fail);
    });
    var file = document.getElementById('lc-receipt');
    if (file) file.addEventListener('change', function () { uploadReceipt(file.files && file.files[0]); });
    root.querySelectorAll('[data-lc]').forEach(function (b) {
      b.addEventListener('click', function (ev) {
        var what = b.getAttribute('data-lc');
        if (what === 'logout') { ev.preventDefault(); if (typeof logout === 'function') logout(); }
        else if (what === 'lang') { window.setLang(lang() === 'en' ? 'ar' : 'en'); }
        else if (what === 'refresh') { lcLoad(); }
        else if (what === 'edit-intake') { DRAFT = Object.assign({}, LC.onboarding || {}); VIEW = 'intake'; lcPaint(); }
        else if (what === 'back') { FROM_APP = false; VIEW = 'auto'; if (typeof renderMember === 'function') renderMember(); }
        else if (what === 'copy') {
          var text = b.getAttribute('data-copy') || '';
          (navigator.clipboard ? navigator.clipboard.writeText(text) : Promise.reject()).then(function () { toast(lt('copied')); }, function () { toast(text); });
        } else if (what === 'cancel') {
          if (!window.confirm(lt('cancelConfirm'))) return;
          API.del('/api/me/requests/' + encodeURIComponent(b.getAttribute('data-id'))).then(lcLoad).catch(fail);
        }
      });
    });
  }

  function lcLoad() {
    return API.get('/api/me/lifecycle').then(function (data) {
      LC = data;
      // Approved while he was looking: the app is his now.
      if (LC.status === 'active' && !FROM_APP) { window.location.reload(); return; }
      if (LC.onboarding && !DRAFT.sex) DRAFT = Object.assign({}, LC.onboarding);
      if (VIEW === 'intake' && LC.onboarding && !LC.openRequest) VIEW = 'auto';
      lcPaint();
    }).catch(fail);
  }

  // The screen for a client who is not active. `data` is the lifecycle answer the
  // session already carried, so the first paint costs no extra request.
  window.renderLifecycle = function (data, opts) {
    FROM_APP = !!(opts && opts.fromApp);
    VIEW = 'auto';
    if (data) {
      LC = data;
      if (LC.onboarding) DRAFT = Object.assign({}, LC.onboarding);
      lcPaint();
      return;
    }
    lcLoad();
  };
  // A language switch repaints in place: if the request screen is the one on
  // display, it draws itself again in the new language.
  window.zfLifecycleRepaint = function () {
    if (!LC || !document.querySelector('.lc-page')) return false;
    lcPaint();
    return true;
  };
  // An active client opens it from the renewal banner.
  window.openRenewal = function () { FROM_APP = true; VIEW = 'payment'; PAY.receiptKey = ''; PAY.reference = ''; lcLoad(); };
  // Any call refused with account_pending / account_paused / account_rejected
  // means the account changed under the open page: show where he stands now.
  window.zfLifecycleRefresh = function () {
    if (!window.S || S.role !== 'member') return;
    FROM_APP = false;
    lcLoad();
  };
})();

// The renewal strip on the client's home screen opens the payment step.
document.addEventListener('click', function (event) {
  var b = event.target && event.target.closest ? event.target.closest('[data-open-renewal]') : null;
  if (!b) return;
  event.preventDefault();
  if (typeof window.openRenewal === 'function') window.openRenewal();
});
