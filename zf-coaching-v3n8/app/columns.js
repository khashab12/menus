// Column order, and the sections that build the tables.
    /* Column order is the owner's (spec video): pic, groups (instead of a
       follow-up column), user, contact + code, subscription, last activity,
       the 3 forms, last assigned workout, latest diet, actions, presented
       in the reference app's table style, with its filter pills, toolbar,
       Data Column picker and segment heading. */
    // Each row action can be hidden on its own, the same way columns are.
    // Built when it is read, not when the script loads, so a language switch
    // in place gives the words of the language now chosen.
    Object.defineProperty(window, 'ROW_ACTIONS', { configurable: true, get: function () { return ([
      { k: 'plan', t: 'Plan creation & edit' },
      { k: 'edit', t: tr('clientRow.editClient') },
      { k: 'chat', t: 'Chat' },
      { k: 'finish', t: 'Finished / reopen' },
      { k: 'delete', t: 'Delete / restore' }
    ]); } });
    function actionOn(key) {
      loadColPrefs();
      if (S.actionVis && S.actionVis[key] !== undefined) return S.actionVis[key] !== false;
      return true;
    }
    // t is a dictionary key, not a word: a label stored here keeps whatever language
    // was loaded at boot, and the table then shows it in the other language.
    var MEMBER_COLS = [
      { k: 'pic', t: 'clients.colPic' },
      { k: 'groups', t: 'clients.colGroups' },
      { k: 'user', t: 'clients.colName' },
      { k: 'contact', t: 'clients.colContact' },
      { k: 'sub', t: 'clients.colSubscription' },
      { k: 'activity', t: 'clients.colActivity' },
      { k: 'forms', t: 'clients.colForms' },
      { k: 'workout', t: 'clients.colWorkout' },
      { k: 'diet', t: 'clients.colDiet' },
      { k: 'actions', t: 'clients.colActions' },
      { k: 'category', t: 'clients.colCategory', extra: true },
      { k: 'status', t: 'clients.colStatus', extra: true },
      { k: 'signup', t: 'clients.colSignup', extra: true },
      { k: 'lastengaged', t: 'clients.colLastEngaged', extra: true }
    ];
    var SEGMENT_NAMES = {
      'all': 'clients.allClients', 'connected': 'usersUi.connected', 'offline': 'usersUi.offline',
      'waiting-activation': 'clients.waitingActivation', 'need-programming': 'clients.needProgramming',
      'archived': 'nav.archived', 'just-joined': 'clientStatus.justJoined',
      'ending-week': 'dashboard.endingThisWeek', 'pending-payment': 'clientStatus.pendingPayment', 'not-yet-payment': 'clientStatus.notYetPaid', 'expired': 'clients.subscriptionFinished',
      'finished': 'dashboard.finishedClients',
      'ending-next-week': 'dashboard.endingNextWeek', 'ending-15-30': 'dashboard.ending15to30',
      'ending-30-plus': 'dashboard.endingLater', 'unpaid': 'dashboard.notPaid'
    };
    var colPrefsLoaded = false;
    // The tag list he builds himself. It is kept in the workspace settings, so
    // every device sees the same list and a tag added once stays available.
    function exerciseTags() {
      // The manager writes the stored list; the settings key is what an older
      // build wrote, so it is still read when nothing is stored yet.
      if (listRows('library-tag').length) return listNames('library-tag', DEFAULT_LIBRARY_TAGS);
      var stored = settingsJson('exercise_tags');
      if (Object.prototype.toString.call(stored) === '[object Array]' && stored.length) return stored;
      return LIBRARY_TAGS.slice();
    }
    function persistExerciseTags(list) {
      LIBRARY_TAGS = list.slice();
      return API.put('/api/settings', { exercise_tags: JSON.stringify(list) }).then(function (saved) {
        if (saved && saved.settings) applySettings(saved.settings);
      });
    }
    function loadColPrefs() {
      if (colPrefsLoaded) return;
      colPrefsLoaded = true;
      try {
        var saved = JSON.parse(localStorage.getItem('zf-member-columns') || 'null');
        if (saved) { S.colVis = saved.vis || {}; S.colOrder = saved.order || null; S.colWidths = saved.widths || {}; S.actionVis = saved.actions || {}; }
      } catch (err) { /* storage unavailable: default columns stand */ }
    }
    function saveColPrefs() {
      try { localStorage.setItem('zf-member-columns', JSON.stringify({ vis: S.colVis, order: S.colOrder, widths: S.colWidths || {}, actions: S.actionVis || {} })); } catch (err) { /* storage unavailable: choice lasts for the session */ }
    }
    function orderedCols() {
      loadColPrefs();
      var byKey = {};
      MEMBER_COLS.forEach(function (c) { byKey[c.k] = c; });
      var order = (S.colOrder || []).filter(function (k) { return byKey[k]; });
      MEMBER_COLS.forEach(function (c) { if (order.indexOf(c.k) < 0) order.push(c.k); });
      return order.map(function (k) { return byKey[k]; });
    }
    function colIsVisible(col) {
      loadColPrefs();
      if (S.colVis[col.k] !== undefined) return S.colVis[col.k] !== false;
      return !col.extra;
    }
    function visibleCols() { return orderedCols().filter(colIsVisible); }
    // The label above a column, in the reader's language.
    function colLabel(c) { return c && c.t ? tr(c.t) : ''; }
    function dayFilterMatches(filter, days) {
      if (!filter) return true;
      if (days == null) return false;
      if (filter.op === 'More than') return days > filter.days;
      if (filter.op === 'Exactly') return days === filter.days;
      return days < filter.days;
    }
    function memberMatches(u) {
      var q = S.userQ.toLowerCase();
      var searchOk = !q || u.n.toLowerCase().indexOf(q) > -1 || u.e.toLowerCase().indexOf(q) > -1 ||
        phoneMatches(u.ph, q) || (u.code || '').toLowerCase().indexOf(q) > -1;
      if (!searchOk) return false;
      if (S.catFilter && S.catFilter !== 'All' && u.cat !== S.catFilter) return false;
      if (S.groupFilter && S.groupFilter !== 'All' && (u.groups || []).indexOf(S.groupFilter) < 0) return false;
      if (S.statusFilter && S.statusFilter !== 'All') {
        var st = lastActiveDaysOf(u) == null ? 'Never signed in' : isConnectedMember(u) ? 'Connected' : 'Offline';
        if (u.forms.welcome !== 'Done') st = 'Pending';
        if (st !== S.statusFilter) return false;
      }
      if (!dayFilterMatches(S.lastActFilter, lastActiveDaysOf(u))) return false;
      if (!dayFilterMatches(S.lastWoFilter, u.lw ? daysSince(u.lw.date) : null)) return false;
      var f = S.userFilter || 'all';
      if (f === 'archived') return !!u.archived;
      if (f === 'finished') return !u.archived && !!u.finished;
      if (u.archived || u.finished) return false;
      if (f === 'just-joined') return !u.lw && !u.ld;
      if (f === 'connected') return isConnectedMember(u);
      if (f === 'offline') return !isConnectedMember(u);
      if (f === 'waiting-activation') return u.forms.welcome !== 'Done' || u.forms.initial !== 'Done';
      if (f === 'need-programming') return !u.lw || !u.ld;
      if (f === 'ending-week') return daysLeft(u) != null && daysLeft(u) > 0 && daysLeft(u) <= 7;
      if (f === 'pending-payment') return u.paid === 'Pending';
      if (f === 'not-yet-payment') return u.paid === 'Not yet';
      if (f === 'expired') return daysLeft(u) != null && daysLeft(u) <= 0;
      return true;
    }
    // The payment state is stored in English; the screen shows it in Arabic and
    // keeps the stored value itself untouched.
    function payLabel(value) {
      if (value === 'Paid') return tr('common.paid');
      if (value === 'Pending') return tr('common.pending');
      return value === 'Not yet' ? tr('common.notYet') : (value || '');
    }
    function paidBadge(u) {
      var cls = u.paid === 'Paid' ? 'green' : u.paid === 'Pending' ? 'amber' : 'red';
      var openIssues = Number(u.openIssues || 0);
      return '<span class="badge ' + cls + '">' + esc(payLabel(u.paid)) + '</span>' +
        (daysLeft(u) != null && daysLeft(u) <= 0 ? ' <span class="badge red">' + tr('common.expired') + '</span>' : '') +
        // A client with something open is marked from the issue records, not a flag.
        (openIssues > 0 ? ' <span class="badge amber" title="' + tr('paidBadge.openIssues') + '">' + countLabel(openIssues, 'issue') + '</span>' : '');
    }
    // A stored value can arrive as a word or as an object holding it. Printing the
    // object is how "[object Object]" reached the client list.
    function txt(v) {
      if (v && typeof v === 'object') return v.n || v.name || v.title || v.label || v.state || v.status || v.value || '';
      return v == null ? '' : v;
    }
    function planCell(plan, icon, kind, memberIdx, label) {
      if (!plan) return '<span style="color:var(--ink-3);font-size:.85rem">' + tr('clientRecord.notMadeYet') + '</span>';
      if (typeof plan === 'object') plan = { date: txt(plan.date), coach: txt(plan.coach), plan: txt(plan.plan) };
      return '<span style="display:flex;gap:.55rem;align-items:flex-start">' +
        '<button class="icon-tile" style="width:34px;height:34px;flex:none" data-act="open-member-plan" data-kind="' + kind + '" data-i="' + memberIdx + '" title="Open this client\'s ' + label + '" aria-label="Open this client\'s ' + label + '">' + ic(icon) + '</button>' +
        '<span style="font-size:.85rem;line-height:1.35"><strong>' + fmtDate(plan.date) + '</strong><br />' +
        '<span style="color:var(--ink-3)">' + agoLabel(daysSince(plan.date)) + ' · ' + esc(txt(plan.coach)) + '</span></span></span>';
    }
    function formLogo(kind) {
      // The welcome form is his Microsoft Forms link, so it carries the Microsoft
      // mark; the forms inside the app carry his own initials.
      if (kind === 'ms') {
        return '<span title="Microsoft Forms" style="display:inline-flex;align-items:center;justify-content:center;width:16px;height:16px;border-radius:3px;background:#0364b8;color:#fff;font-size:.62rem;font-weight:700;line-height:1;margin-right:.3rem;vertical-align:-3px">M</span>';
      }
      return '<span title="' + tr('formMeta.zfForm') + '" style="display:inline-flex;align-items:center;justify-content:center;width:16px;height:16px;border-radius:50%;background:var(--wa-dark);color:#fff;font-size:.55rem;font-weight:700;line-height:1;margin-right:.3rem;vertical-align:-3px">ZF</span>';
    }
    function formWhen(dateStr) {
      if (!dateStr) return '<span style="color:var(--ink-3)">' + tr('usersUi.dateNotRecorded') + '</span>';
      return '<span style="color:var(--ink-3)">made ' + fmtDate(dateStr) + ' · ' + agoLabel(daysSince(dateStr)).toLowerCase() + '</span>';
    }
    // One line per client. The dates and the copy/send buttons used to be stacked
    // here, which made every row three lines tall on its own; the detail lives in
    // the client card and the buttons live in the row's action menu.
    // Form states are stored in English too; only the label on screen changes.
    // The category is stored in English and shown in the reader's language. One
    // map, so the create form, the list and the record cannot drift apart.
    var CATEGORY_KEYS = { Online: 'newClient.catOnline', 'In-Person': 'newClient.catInPerson', Hybrid: 'newClient.catHybrid' };
    // The filter list stores the English status and shows the reader's word.
    var STATUS_FILTER_KEYS = { All: 'label.all', Connected: 'usersUi.connected', Pending: 'usersUi.pending', Offline: 'usersUi.offline' };
    function statusLabel(value) { var key = STATUS_FILTER_KEYS[value]; return key ? tr(key) : (value || ''); }
    function catLabel(value) {
      var key = CATEGORY_KEYS[value];
      return key ? tr(key) : (value || '');
    }
    function formState(value, whenMissing) {
      // The stored shape is a word, but a record written by an older import can
      // carry an object with the word inside it. Printing that object put
      // "[object Object]" in the client list, so the word is dug out first.
      if (value && typeof value === 'object') value = value.state || value.status || value.value || value.done || '';
      if (!value) return tr(whenMissing === 'notSent' ? 'common.notSent' : 'common.pending');
      var word = String(value).trim().toLowerCase();
      if (word === 'done') return tr('common.statusDone');
      if (word === 'sent') return tr('common.statusSent');
      if (word === 'not sent' || word === 'notsent') return tr('common.notSent');
      if (word === 'pending') return tr('common.pending');
      if (word === 'not filled') return tr('clients.notFilled');
      return value;
    }
    function formsCell(u, memberIdx) {
      var f = u.forms || {};
      var idx = memberIdx == null ? USERS.indexOf(u) : memberIdx;
      var welcomeCls = f.welcome === 'Done' ? 'green' : f.welcome === 'Sent' ? 'amber' : 'grey';
      var initialCls = f.initial === 'Done' ? 'green' : f.amber === undefined && f.initial === 'Done' ? 'green' : 'amber';
      var history = (f.checkins || []).length;
      var checkin = f.checkin ? agoLabel(daysSince(f.checkin)).toLowerCase() : null;
      return '<div class="forms-line" style="font-size:.8rem;line-height:1.6;min-width:190px">' +
        '<span class="badge ' + welcomeCls + '">' + tr('clients.formWelcome') + ': ' + esc(formState(f.welcome, 'notSent')) + '</span> ' +
        '<span class="badge ' + initialCls + '">' + tr('clients.formInitial') + ': ' + esc(formState(f.initial, 'pending')) + '</span> ' +
        '<span class="badge ' + (checkin ? 'green' : 'grey') + '">' + tr('clients.formCheckin') + ': ' + esc(checkin || tr('clients.notFilled')) + '</span>' +
        (history > 1 ? ' <span style="color:var(--ink-3)">' + countLabel(history, 'checkin') + ' ' + tr('clients.checkinsSoFar') + '</span>' : '') +
        '</div>';
    }
    function userRow(u, i) {
      var digits = u.ph.replace(/[^0-9]/g, '');
      var cells = {
        pic: '<td data-l="' + tr('label.client') + '"><button class="avatar ' + u.color + '" data-act="view-client" data-i="' + i + '" data-id="' + esc(u.id || '') + '" title="Open ' + esc(u.n) + '" aria-label="Open ' + esc(u.n) + '" style="border:0;cursor:pointer;width:34px;height:34px;font-size:.78rem;overflow:hidden;padding:0">' + (u.photo ? '<img ' + zfImgAttr(u.photo) + ' alt="" style="width:100%;height:100%;object-fit:cover" />' : initials(u.n)) + '</button></td>',
        groups: '<td data-l="' + tr('label.groups') + '">' + (u.groups && u.groups.length
          ? u.groups.map(function (g) { return '<span class="badge grey" style="margin:0 .25rem .25rem 0">' + esc(g) + '</span>'; }).join('')
          : '<span style="color:var(--ink-3)">-</span>') + '</td>',
        user: '<td data-l="' + tr('label.name') + '"><button class="u-name-link" data-act="view-client" data-i="' + i + '" data-id="' + esc(u.id || '') + '">' + esc(u.n) + '</button>' +
          (u.medical ? ' <button class="medical-icon" data-act="medical-view" data-i="' + i + '" title="' + tr('clientRow.medicalCondition') + '" aria-label="Medical condition for ' + esc(u.n) + '">' + ic('alert') + '</button>' : '') +
          ' <span style="color:var(--ink-3)" title="' + tr('label.assign') + '">' + ic('arrowlr') + '</span> <a href="' + waLink(digits) + '" target="_blank" rel="noopener" style="color:var(--ink-3)" title="' + tr('clientRow.messageOnWhatsApp') + '">' + ic('chat') + '</a>' +
          '<div class="u-mail">' + esc(u.e) + '</div></td>',
        contact: '<td data-l="' + tr('clients.colContact') + '"><span class="phone-cell"><a class="wa-ic" href="' + waLink(digits) + '" target="_blank" rel="noopener" title="' + tr('clientRow.chatOnWhatsApp') + '" aria-label="' + tr('clientRow.chatOnWhatsApp') + '">' + I.wa + '</a>' + esc(u.ph) + '</span>' +
          '<div style="margin-top:.3rem"><span class="badge blue" title="' + tr('clientRow.codeHint') + '">' + esc(u.code || '') + '</span></div></td>',
        sub: '<td data-l="' + tr('label.subscription') + '" title="' + esc(tr('usersUi.endsOn', { date: fmtDate(u.subEnd) })) + '"><div>' + esc(dataLabel(u.sub)) + '</div><div style="display:flex;gap:.35rem;flex-wrap:wrap;margin-top:.2rem">' + daysBadge(u) + paidBadge(u) + '</div></td>',
        activity: '<td data-l="' + tr('clientRow.lastActivity') + '"><strong style="font-size:.88rem">' + trDate(u.lastLoginDate) + '</strong><div class="u-mail">' + tr('clients.lastLogin') + ' · ' + activityLabel(u) + '</div></td>',
        forms: '<td data-l="' + tr('label.forms') + '">' + formsCell(u, i) + '</td>',
        workout: '<td data-l="' + tr('clientRow.lastAssignedWorkout') + '">' + planCell(u.lw, 'dumbbell', 'workout', i, 'workout plan') + '</td>',
        diet: '<td data-l="' + tr('clientRow.latestDiet') + '">' + planCell(u.ld, 'food', 'diet', i, 'diet plan') + '</td>',
        category: '<td data-l="' + tr('label.category') + '">' + esc(catLabel(u.cat) || 'Online') + '</td>',
        status: '<td data-l="' + tr('label.status') + '">' + (u.forms.welcome !== 'Done' ? tr('usersUi.pending') : lastActiveDaysOf(u) == null ? tr('clientRow.neverSignedIn') : isConnectedMember(u) ? tr('usersUi.connected') : tr('usersUi.offline')) + '</td>',
        signup: '<td data-l="' + tr('clientRow.signUpDate') + '">' + fmtDate(u.joinedDate) + '</td>',
        lastengaged: '<td data-l="' + tr('clientRow.lastEngaged') + '">' + activityLabel(u) + '</td>',
        actions: '<td data-l="' + tr('label.actions') + '" class="col-actions">' +
          '<button class="btn sm row-menu-btn" type="button" data-act="row-menu" data-i="' + i + '" aria-haspopup="menu" aria-expanded="false" title="Actions for ' + esc(u.n) + '" aria-label="Actions for ' + esc(u.n) + '">⋯</button>' +
          '<div class="row-menu" data-row-menu="' + i + '" role="menu" hidden>' +
          '<span style="display:grid;gap:.35rem;text-align:left">' +
          '<button class="btn sm" data-act="welcome-send" data-i="' + i + '">' + tr('clientRow.sendWelcomeForm') + '</button>' +
          '<button class="btn sm" data-act="welcome-copy" data-i="' + i + '">' + tr('clientRow.copyWelcomeLink') + '</button>' +
          (actionOn('plan') ? '<button class="btn sm" data-act="assign" data-i="' + i + '">' + tr('rowMenu.planCreationEdit') + '</button>' : '') +
          (actionOn('edit') ? '<button class="btn sm" data-act="edit-member" data-i="' + i + '">' + tr('clientRow.editClient') + '</button>' : '') +
          (actionOn('chat') ? '<a class="btn sm wa" href="' + waLink(digits) + '" target="_blank" rel="noopener">' + I.wa + ' Chat</a>' : '') +
          (daysLeft(u) != null && daysLeft(u) <= 0 && !u.archived ? '<button class="btn sm" data-act="move-potential" data-i="' + i + '">' + tr('clientRow.moveToPotential') + '</button>' : '') +
          (actionOn('finish') && !u.archived
            ? (u.finished
              ? '<button class="btn sm" data-act="unfinish-member" data-i="' + i + '">' + tr('clientRow.reopen') + '</button>'
              : '<button class="btn sm" data-act="finish-member" data-i="' + i + '">' + tr('clientRow.markFinished') + '</button>')
            : '') +
          (actionOn('delete')
            ? (u.archived
              ? '<button class="btn sm" data-act="restore-member" data-i="' + i + '">' + tr('usersUi.restore') + '</button>' +
                '<button class="btn sm danger" data-act="delete-member-permanently" data-i="' + i + '">' + tr('clientRow.deletePermanently') + '</button>'
              : '<button class="btn sm" data-act="delete-member" data-i="' + i + '">' + tr('label.delete') + '</button>')
            : '') +
          '</span></div></td>'
      };
      return '<tr>' + visibleCols().map(function (c) { return cells[c.k]; }).join('') + '</tr>';
    }
    function memberRowsHtml() {
      var sortValue = {
        name: function (u) { return u.n.toLowerCase(); },
        activity: function (u) { return u.lastLoginDate || ''; },
        sub: function (u) { return u.subEnd || ''; },
        workout: function (u) { return u.lw ? u.lw.date : ''; },
        diet: function (u) { return u.ld ? u.ld.date : ''; },
        signup: function (u) { return u.joinedDate || ''; }
      }[S.sortKey || 'name'];
      var rows = USERS.map(function (u, i) { return { u: u, i: i }; })
        .filter(function (r) { return memberMatches(r.u); })
        .sort(function (a, b) {
          var av = sortValue(a.u), bv = sortValue(b.u);
          return (av < bv ? -1 : av > bv ? 1 : 0) * (S.sortDir || 1);
        })
        .map(function (r) { return userRow(r.u, r.i); }).join('');
      if (!rows) rows = '<tr><td colspan="' + visibleCols().length + '" style="text-align:center;color:var(--ink-3);padding:1.4rem">' + tr('clients.noMatch') + '</td></tr>';
      return rows;
    }
    function memberShownCount() { return USERS_TOTAL || USERS.filter(memberMatches).length; }

    var FEATURE_GROUPS = {
      dietFeatures: ['macros', 'mealPlan', 'foodJournal'],
      trainingFeatures: ['workoutComments', 'restDayMessage', 'logActivities', 'activityComments', 'workoutSettings', 'customWorkout', 'moveSessions']
    };
    // A master says on only when every switch under it is on, and it is worked
    // out from the items rather than stored separately, so it can never claim a
    // group is on while one of its items is off.
    function featureGroupOn(settings, key) {
      if (key === 'allFeatures') {
        return Object.keys(FEATURE_GROUPS).every(function (group) { return featureGroupOn(settings, group); });
      }
      var children = FEATURE_GROUPS[key] || [];
      return children.length > 0 && children.every(function (child) { return settings[child] !== false; });
    }
    function refreshFeatureMasters(settings) {
      Object.keys(FEATURE_GROUPS).forEach(function (group) {
        settings[group] = featureGroupOn(settings, group);
      });
      settings.allFeatures = featureGroupOn(settings, 'allFeatures');
      return settings;
    }
    var CARD_LAYOUT = [];
    // Built when it is read, not when the script loads, so a language switch
    // in place gives the words of the language now chosen.
    Object.defineProperty(window, 'CARD_BLOCK_LABELS', { configurable: true, get: function () { return ({
      training: tr('label.training'), photos: tr('clientRecord.progressPhotos'), profile: tr('label.profile'), subscription: tr('label.subscription'),
      metrics: tr('clientRecord.bodyMetricsOverview'), goals: tr('featureMasters.goalCountdown'), notes: tr('label.notes'), forms: tr('label.forms'), plans: tr('clientRecord.latestPlans')
    }); } });
    // Built when it is read, not when the script loads, so a language switch
    // in place gives the words of the language now chosen.
    Object.defineProperty(window, 'CLIENT_TABS', { configurable: true, get: function () { return ([
      ['overview', tr('clientUi.tabOverview')], ['training', tr('label.training')], ['tasks', tr('clientUi.tabTasks')],
      ['metrics', tr('clientUi.tabMetrics')], ['food', tr('featureMasters.foodJournal')], ['macros', tr('clientUi.macros')], ['mealplan', tr('featureMasters.mealPlan')],
      ['documents', tr('label.documents')], ['payments', tr('clientUi.tabPayments')], ['settings', tr('label.settings')]
    ]); } });
    function calChrome(weeks) {
      var now = new Date();
      var start = new Date(now); start.setDate(now.getDate() - ((now.getDay() + 6) % 7));
      var end = new Date(start); end.setDate(start.getDate() + weeks * 7 - 1);
      function md(d) { return trDate(d, { year: false }); }
      return { start: start, label: md(start) + ' - ' + md(end), month: trDate(new Date(now.getFullYear(), now.getMonth(), 1)).replace(/^\d+\s*/, ''), todayIdx: (now.getDay() + 6) % 7 };
    }
    function weekGrid(weeks, cellFn) {
      var cal = calChrome(weeks);
      var days = [tr('clientUi.dayMon'), tr('clientUi.dayTue'), tr('clientUi.dayWed'), tr('clientUi.dayThu'), tr('clientUi.dayFri'), tr('clientUi.daySat'), tr('clientUi.daySun')];
      // The month sits above the grid, not inside the first cell, where it used
      // to push into the date number and the cell's own content.
      var h = '<div class="ev-cal"><div class="ev-cal-month">' + cal.month + '</div><div class="ev-cal-head">' + days.map(function (d) { return '<div>' + d + '</div>'; }).join('') + '</div>';
      for (var w = 0; w < weeks; w++) {
        h += '<div class="ev-cal-row">';
        for (var d = 0; d < 7; d++) {
          var date = new Date(cal.start); date.setDate(cal.start.getDate() + w * 7 + d);
          var isToday = w === 0 && d === cal.todayIdx;
          h += '<div class="ev-cal-cell' + (isToday ? ' today' : '') + '">' +
            '<span class="dnum">' + date.getDate() + '</span>' + cellFn(w, d, date) + '</div>';
        }
        h += '</div>';
      }
      return h + '</div>';
    }
    // One view of every weekly check-in: a row per week, newest first, with the
    // month as a divider inside the same table and the change from the week
    // before shown next to the newest answer.
    function checkinComparisonHtml(u) {
      var entries = (u.forms.checkins || []).slice().sort(function (a, b) { return a.date < b.date ? 1 : -1; });
      if (!entries.length) return '<p style="color:var(--ink-3);font-size:.88rem">' + tr('clientUi.noCheckinsYet') + '</p>';
      // Every answer carries its question, in the order the client was asked.
      // A bare value in a column told a coach nothing, especially on a phone.
      var order = [];
      entries.forEach(function (entry) {
        Object.keys(entry.answers || {}).forEach(function (q) { if (order.indexOf(q) < 0) order.push(q); });
      });
      function numeric(value) {
        var n = parseFloat(String(value == null ? '' : value).replace(/[^0-9.\-]/g, ''));
        return isFinite(n) ? n : null;
      }
      return entries.map(function (entry, idx) {
        var older = entries[idx + 1] || null;
        var rows = order.map(function (question) {
          var answer = (entry.answers || {})[question];
          var missing = answer == null || String(answer).trim() === '';
          var delta = '';
          if (!missing && idx === 0 && older) {
            var now = numeric(answer), was = numeric((older.answers || {})[question]);
            if (now != null && was != null && now !== was) {
              var up = now > was;
              delta = ' <span style="font-size:.78rem;color:var(--' + (up ? 'green-dark' : 'red') + ')">' + (up ? '\u2191' : '\u2193') + ' ' + Math.abs(Math.round((now - was) * 10) / 10) + '</span>';
            }
          }
          return '<div class="kv"><span>' + esc(question) + '</span><b style="white-space:nowrap;text-align:right">' +
            (missing ? '<span style="color:var(--ink-3);font-weight:600">' + tr('clientForms.notAnswered') + '</span>' : esc(String(answer)) + delta) + '</b></div>';
        }).join('');
        return '<div class="card" style="margin-top:.7rem" data-checkin-week="' + esc(entry.date) + '">' +
          '<div style="display:flex;align-items:baseline;gap:.5rem;margin-bottom:.35rem"><strong>' + trDate(entry.date) + '</strong>' +
          '<span style="font-size:.8rem;color:var(--ink-3)">' + agoLabel(daysSince(entry.date)).toLowerCase() + '</span></div>' + rows + '</div>';
      }).join('');
    }
    // Every per-client setting writes before it says saved. These used to change
    // the page and wait for the next navigation to flush, so a reload lost them
    // while the toast had already claimed they were stored.
    function saveClientSetting(member, key, value, successMessage) {
      if (!member) return;
      normalizeMember(member);
      member.clientSettings[key] = value;
      var body = { clientSettings: {} };
      body.clientSettings[key] = value;
      if (key === 'assignedCoach') body.coach = value;
      API.patch('/api/clients/' + member.id, body).then(function () {
        toast(successMessage || tr('toast.savedFor', { name: member.n }));
      }).catch(apiErrorToast);
    }

    function clientSettingsHtml(u, i) {
      normalizeMember(u);
      var settings = u.clientSettings || {};
      var activeSection = S.clientSettingsTab || 'Units';
      function unitSeg(label, key, options) {
        return '<div class="kv"><span>' + label + '</span><span class="ev-seg">' + options.map(function (option) {
          return '<button class="' + (settings[key] === option ? 'on' : '') + '" data-act="client-unit" data-i="' + i + '" data-k="' + key + '" data-v="' + option + '">' + option + '</button>';
        }).join('') + '</span></div>';
      }
      function featureRow(label, key, note) {
        return '<div class="kv"><span>' + label + (note ? '<br /><small style="color:var(--ink-3)">' + note + '</small>' : '') + '</span>' +
          '<button class="ev-toggle' + (settings[key] ? ' on' : '') + '" data-act="client-feature" data-i="' + i + '" data-k="' + key + '" aria-label="' + tr('clientUi.toggleFor', { label: label }) + '"></button></div>';
      }
      function masterRow(label, key, children) {
        return '<div class="kv" style="background:var(--surface-2);border-radius:8px;padding:.5rem .6rem"><span><strong>' + label +
          '</strong><br /><small style="color:var(--ink-3)">' + tr('clientUi.switchesBelow', { count: children.length }) + '</small></span>' +
          '<button class="ev-toggle' + (featureGroupOn(settings, key) ? ' on' : '') + '" data-act="client-feature-group" data-i="' + i + '" data-k="' + key +
          '" data-children="' + children.join(',') + '" aria-label="' + tr('clientUi.toggleFor', { label: label }) + '"></button></div>';
      }
      function textSetting(label, key, placeholder) {
        return '<div style="margin-bottom:.9rem"><label class="field">' + label + '</label>' +
          '<input class="input" data-client-setting-text="' + key + '" data-i="' + i + '" placeholder="' + placeholder + '" value="' + esc(settings[key] || '') + '" /></div>';
      }
      var subnav = ['Units', 'Timezone', 'Features', 'Workout Settings', 'Workout Customization', 'Team Permission', 'Highlights'];
      var subnavLabel = {
        Units: tr('settings.units'), Timezone: tr('clientUi.timezone'), Features: tr('label.features'),
        'Workout Settings': tr('clientUi.workoutSettingsTitle'), 'Workout Customization': tr('clientUi.workoutCustomizationTitle'),
        'Team Permission': tr('clientUi.teamPermissionTitle'), Highlights: tr('clientUi.highlightsTitle')
      };
      var subnavLabel = {
        Units: tr('settings.units'), Timezone: tr('clientUi.timezone'), Features: tr('label.features'),
        'Workout Settings': tr('clientUi.workoutSettingsTitle'), 'Workout Customization': tr('clientUi.workoutCustomizationTitle'),
        'Team Permission': tr('clientUi.teamPermissionTitle'), Highlights: tr('clientUi.highlightsTitle')
      };
      var sectionHtml = '';
      if (activeSection === 'Units') {
        sectionHtml = '<h3 style="margin-bottom:.6rem">' + tr('settings.units') + '</h3>' +
          unitSeg(tr('settings.weight'), 'weightUnit', ['kg', 'lb']) +
          unitSeg(tr('settings.height'), 'heightUnit', ['cm', 'in']) +
          unitSeg(tr('label.distance'), 'distanceUnit', ['km', 'mi']) +
          unitSeg(tr('label.water'), 'waterUnit', ['ml', 'oz']);
      } else if (activeSection === 'Timezone') {
        sectionHtml = '<h3 style="margin-bottom:.6rem">Timezone</h3>' +
          '<select class="input" style="max-width:320px" aria-label="' + tr('pages.availability.timezone') + '" data-client-timezone="' + i + '">' +
          ['Africa/Cairo (UTC+2)', 'Asia/Riyadh (UTC+3)', 'Asia/Dubai (UTC+4)'].map(function (zone) {
            return '<option' + (settings.timezone === zone ? ' selected' : '') + '>' + zone + '</option>';
          }).join('') + '</select>';
      } else if (activeSection === 'Features') {
        sectionHtml = '<h3 style="margin-bottom:.6rem">' + tr('clientSettings.featuresForClient') + '</h3>' +
          masterRow(tr('clientSettings.allFeatures'), 'allFeatures', ['dietFeatures', 'trainingFeatures', 'macros', 'mealPlan', 'foodJournal', 'workoutComments', 'restDayMessage', 'logActivities', 'activityComments', 'workoutSettings', 'customWorkout']) +
          '<div class="ev-eyebrow" style="margin:1rem 0 .4rem">' + tr('clientUi.dietUpper') + '</div>' +
          masterRow(tr('clientSettings.allDietFeatures'), 'dietFeatures', ['macros', 'mealPlan', 'foodJournal']) +
          featureRow(tr('clientUi.macros'), 'macros') +
          featureRow(tr('clientSettings.mealPlan'), 'mealPlan') +
          featureRow(tr('clientSettings.foodJournal'), 'foodJournal') +
          '<div class="ev-eyebrow" style="margin:1rem 0 .4rem">' + tr('clientUi.trainingUpper') + '</div>' +
          masterRow(tr('clientSettings.allTrainingFeatures'), 'trainingFeatures', ['workoutComments', 'restDayMessage', 'logActivities', 'activityComments', 'workoutSettings', 'customWorkout']) +
          featureRow(tr('clientSettings.workoutComments'), 'workoutComments') +
          featureRow(tr('clientSettings.showRestDayMessage'), 'restDayMessage') +
          featureRow(tr('clientSettings.logActivities'), 'logActivities') +
          featureRow(tr('clientSettings.activityComments'), 'activityComments') +
          featureRow(tr('clientSettings.clientWorkoutSettings'), 'workoutSettings') +
          featureRow(tr('clientSettings.flexibility'), 'customWorkout') +
          featureRow(tr('clientSettings.canMoveSessions'), 'moveSessions', tr('clientSettings.canMoveSessionsHint')) +
          '<div class="ev-eyebrow" style="margin:1rem 0 .4rem">' + tr('clientUi.otherUpper') + '</div>' +
          featureRow(tr('clientSettings.communityAccess'), 'community') +
          featureRow(tr('clientUi.selfBooking'), 'selfBooking') +
          '<div style="margin:1rem 0 .4rem"><label class="field">' + tr('clientSettings.checkinDay') + '</label>' +
          '<select class="input" data-client-setting-day="checkinDay" data-i="' + i + '">' +
            [tr('settings.sunday'), tr('settings.monday'), tr('settings.tuesday'), tr('settings.wednesday'), tr('settings.thursday'), tr('settings.friday'), tr('settings.saturday')].map(function (dayName, dayIdx) {
              var on = Number(settings.checkinDay == null ? 0 : settings.checkinDay) === dayIdx;
              return '<option value="' + dayIdx + '"' + (on ? ' selected' : '') + '>' + dayName + '</option>';
            }).join('') + '</select>' +
          '<p style="font-size:.8rem;color:var(--ink-3);margin-top:.25rem">' + tr('clientSettings.checkinDayHint') + '</p></div>' +
          '<div style="margin-bottom:.6rem"><label class="field">' + tr('clientSettings.checkinTime') + '</label>' +
          '<input class="input" type="time" data-client-setting-time="checkinTime" data-i="' + i + '" value="' + esc(settings.checkinTime || '09:00') + '" /></div>' +
          featureRow(tr('label.courses'), 'courses', tr('clientSettings.showCourses')) +
          featureRow(tr('label.documents'), 'documents', tr('clientSettings.documentsOffByDefault')) +
          featureRow(tr('clientRecord.medicalResults'), 'medicalDocs', tr('clientSettings.medicalOffByDefault')) +
          featureRow(tr('clientUi.screenshots'), 'extraPrivate', tr('clientSettings.screenshotsOnByDefault'));
      } else if (activeSection === 'Workout Settings') {
        sectionHtml = '<h3 style="margin-bottom:.6rem">' + tr('clientUi.workoutSettingsTitle') + '</h3>' +
          '<div style="margin-bottom:.9rem"><label class="field">' + tr('clientSettings.defaultRest') + '</label>' +
          '<input class="input" type="number" min="0" max="600" data-client-setting-number="workoutRestSeconds" data-i="' + i + '" value="' + (settings.workoutRestSeconds || 60) + '" /></div>' +
          featureRow(tr('clientSettings.workoutReminders'), 'workoutReminders') +
          featureRow(tr('clientSettings.autoStartRest'), 'autoRestTimer') +
          textSetting(tr('clientSettings.workoutNoteToClient'), 'workoutNote', tr('clientSettings.workoutNotePlaceholder'));
      } else if (activeSection === 'Workout Customization') {
        sectionHtml = '<h3 style="margin-bottom:.6rem">' + tr('clientUi.workoutCustomizationTitle') + '</h3>' +
          textSetting(tr('clientSettings.customExerciseNames'), 'customExerciseNames', tr('clientUi.customNamesPlaceholder')) +
          featureRow(tr('clientSettings.allowSwaps'), 'allowExerciseSwaps') +
          featureRow(tr('clientSettings.showAlternates'), 'showAlternates');
      } else if (activeSection === 'Team Permission') {
        sectionHtml = '<h3 style="margin-bottom:.6rem">' + tr('clientUi.teamPermissionTitle') + '</h3>' +
          featureRow(tr('clientSettings.teamCanView'), 'teamCanView') +
          featureRow(tr('clientSettings.teamCanEdit'), 'teamCanEdit') +
          textSetting(tr('clientSettings.assignedCoach'), 'assignedCoach', tr('clientSettings.coachName'));
      } else {
        sectionHtml = '<h3 style="margin-bottom:.6rem">' + tr('clientUi.highlightsTitle') + '</h3>' +
          textSetting(tr('clientSettings.highlightTitle'), 'highlightTitle', tr('clientSettings.highlightPlaceholder')) +
          textSetting(tr('clientSettings.highlightNote'), 'highlightNote', tr('clientSettings.highlightNoteHint')) +
          featureRow(tr('clientSettings.showHighlight'), 'showHighlight');
      }
      return '<div class="grid" style="grid-template-columns:210px 1fr;gap:1rem;align-items:start">' +
        '<div class="card" style="padding:.6rem">' + subnav.map(function (section) {
          return '<button class="ev-sub-item' + (section === activeSection ? ' on' : '') + '" data-client-settings-tab="' + section + '"><span>' + (subnavLabel[section] || section) + '</span></button>';
        }).join('') + '</div>' +
        '<div class="card">' + sectionHtml +
        '<p style="color:var(--ink-3);font-size:.83rem;margin-top:.8rem">' + tr('clientUi.settingsFooter', { name: u.n }) + '</p>' +
        '</div></div>';
    }
    // What the client actually did: his open session with the numbers he entered,
    // and his last finished session. Without this the coach has a calendar and no
    // record of the work.
    // What the client wrote to his coach from inside the app. It was saved but
    // had no coach-side surface at all, so it read as a message into a void.
    function clientMessagesCard(u) {
      var messages = (u.messages || []).slice().sort(function (a, b) { return String(a.when).localeCompare(String(b.when)); }).slice(-10).reverse();
      return '<div class="card" style="margin-top:1rem"><h3 style="margin-bottom:.5rem">' + tr('clientUi.wroteToYou', { name: (u.n || '').split(' ')[0] }) + '</h3>' +
        (messages.length ? messages.map(function (message) {
          return '<div class="kv"><span>' + esc(message.body || '') +
            '<br /><small style="color:var(--ink-3)">' + esc(message.topic || tr('clientUi.message')) + ' · ' + trDate(String(message.when || '').slice(0, 10)) + '</small></span></div>';
        }).join('') : '<p class="detail-copy">' + tr('clientMessages.nothingYet') + '</p>') +
        '</div>';
    }
    function clientSessionLogCard(u) {
      normalizeMember(u);
      var session = (u.tracking && u.tracking.workoutSession) || [];
      var history = (u.workoutHistory || []).slice().sort(function (a, b) { return String(b.date).localeCompare(String(a.date)); });
      var last = history[0];
      var sessionHtml = session.length
        ? session.map(function (exercise) {
            return '<div class="kv"><span>' + (exercise.done ? '✓ ' : '') + esc(exercise.name) +
              '<br /><small style="color:var(--ink-3)">' + tr('clientUi.setsReps', { sets: exercise.sets, reps: exercise.reps }) +
              (exercise.load ? ' · ' + esc(exercise.load) : '') + '</small></span>' +
              '<span class="badge ' + (exercise.done ? 'green' : 'grey') + '">' + (exercise.done ? tr('common.statusDone') : tr('label.notDone')) + '</span></div>';
          }).join('')
        : '<p class="detail-copy">' + tr('sessionLog.noneOpen') + '</p>';
      var lastHtml = last
        ? '<div style="margin-top:.9rem;border-top:1px solid var(--line);padding-top:.7rem"><strong>' + tr('sessionLog.lastFinished') + '</strong>' +
          '<div class="kv"><span>' + esc(last.n || 'Workout') + '<br /><small style="color:var(--ink-3)">' + fmtDate(last.date) + '</small></span>' +
          '<span>' + esc(last.exercises || '') + '</span></div>' +
          (last.detail ? '<p style="color:var(--ink-2);font-size:.86rem;margin-top:.35rem;overflow-wrap:anywhere;padding-right:3.5rem">' + esc(last.detail) + '</p>' : '') + '</div>'
        : '';
      return '<div class="card" style="margin-top:1rem"><h3 style="margin-bottom:.5rem">' + tr('clientUi.whatLogged', { name: u.n.split(' ')[0] }) + '</h3>' +
        sessionHtml + lastHtml + '</div>';
    }
    // One client, as a file the owner keeps. Nothing is changed by this.
    function exportClientRecord(client) {
      toast(tr('toast.preparing_the_export'));
      API.get('/api/clients/' + client.id + '/export').then(function (data) {
        var blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
        var url = URL.createObjectURL(blob);
        var link = document.createElement('a');
        link.href = url;
        link.download = 'client-' + (client.code || client.id) + '-' + new Date().toISOString().slice(0, 10) + '.json';
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
        setTimeout(function () { URL.revokeObjectURL(url); }, 4000);
        toast(tr('toast.exportDownloaded', { size: Math.round(blob.size / 1024) }));
      }, function (err) { apiErrorToast(err); });
    }

    // Deleting a person for good. It says what is about to go, with numbers, and
    // the button stays dead until the client's own code is typed exactly.
    function purgeClientDialog(client) {
      toast(tr('toast.counting_what_would_be_deleted'));
      API.get('/api/clients/' + client.id + '/export').then(function (data) {
        var tables = data.tables || {};
        var count = function (name) { return (tables[name] || []).length; };
        var files = (data.files || []).length;
        var lines = [
          ['Check-ins', count('member_checkins')],
          ['Documents', count('documents')],
          ['Uploaded files', files],
          [tr('purge.issuesSent'), count('issues')],
          ['Weight, water and food entries', count('member_weight_log') + count('member_water_log') + count('member_food_log')],
          ['Bookings', count('bookings')],
          ['Goals, metrics and tasks', count('member_goals') + count('member_metrics') + count('member_tasks')]
        ];
        openModal('<div class="ev-modal-head"><h2 style="margin:0;font-size:1.1rem">Delete ' + esc(client.n) + ' permanently</h2></div>' +
          '<p style="color:var(--ink-2);font-size:.9rem;margin:.6rem 0">This deletes the client, his login, everything listed below, the files he uploaded, ' +
          'and his rows inside the backups this app holds. It cannot be undone from inside the app.</p>' +
          '<div class="card" style="background:var(--red-soft);border:1px solid var(--red);margin-bottom:.8rem">' +
            '<strong style="font-size:.9rem">' + tr('purge.aboutToBeDestroyed') + '</strong>' +
            '<div style="margin-top:.4rem;font-size:.88rem">' + lines.map(function (line) {
              return '<div class="kv"><span>' + esc(line[0]) + '</span><b>' + Number(line[1]) + '</b></div>';
            }).join('') + '</div></div>' +
          '<p style="font-size:.85rem;color:var(--ink-2);margin-bottom:.35rem">Export him first if you want a copy: ' +
            '<button class="btn sm" data-export-now="' + esc(client.id) + '">' + tr('purge.exportClient') + '</button></p>' +
          '<label class="field" for="purge-code">' + tr('purge.typeCodeToConfirm') + '</label>' +
          '<input class="input" id="purge-code" autocomplete="off" placeholder="' + esc(client.code || '') + '" />' +
          '<div class="dlg-foot" style="margin-top:.9rem;display:flex;gap:.5rem;justify-content:flex-end">' +
            '<button class="btn" type="button" data-close>' + tr('purge.keepClient') + '</button>' +
            '<button class="btn danger" type="button" id="purge-confirm" disabled data-purge-client="' + esc(client.id) + '" data-purge-code="' + esc(client.code || '') + '">' + tr('clientRow.deletePermanently') + '</button>' +
          '</div>');
        var input = document.getElementById('purge-code');
        var button = document.getElementById('purge-confirm');
        if (input && button) {
          input.addEventListener('input', function () {
            var typed = String(input.value || '').trim().toUpperCase();
            button.disabled = !typed || typed !== String(client.code || '').toUpperCase();
          });
          input.focus();
        }
      }, function (err) { apiErrorToast(err); });
    }
