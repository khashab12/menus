// The inbox: the conversation list, the thread, the composer, and issue
// management, which the same section of the sidebar carries. Inline in
// index.html until the screen split; the code is unchanged, only the file moved.

    // A filter's options are the stored words ("App bug", "Support team"). The
    // dictionary has a key for each one, named after the words themselves, so
    // the value finds its Arabic label without a second list to keep in step.
    // An issue's status, priority, type and assignee are stored in English. The menu
    // shows the Arabic label and keeps the stored word as the option's value.
    var ISSUE_VALUE_KEYS = {
      'OPEN': 'issues.statusOpen', 'WAITING': 'issues.statusWaiting', 'IN PROGRESS': 'issues.inProgress', 'RESOLVED': 'issues.statusResolved',
      'High': 'issues.priorityHigh', 'Medium': 'issues.priorityMedium', 'Low': 'issues.priorityLow',
      'App bug': 'issues.appBug', 'Diet plan': 'issues.dietPlan', 'Workout plan': 'issues.workoutPlan', 'Payments': 'issues.payments',
      'Support team': 'issues.supportTeam', 'Nutrition team': 'issues.nutritionTeam', 'Billing': 'issues.billing'
    };
    function issueValueLabel(value) { return ISSUE_VALUE_KEYS[value] ? tr(ISSUE_VALUE_KEYS[value]) : value; }
    function issueOptionListHtml(values, current) {
      return (values || []).map(function (value) {
        return '<option value="' + esc(value) + '"' + (value === current ? ' selected' : '') + '>' + esc(issueValueLabel(value)) + '</option>';
      }).join('');
    }
    function issueOptionLabel(value) {
      var slug = String(value || '').trim().split(/\s+/).map(function (word, idx) {
        var clean = word.replace(/[^A-Za-z0-9]/g, '');
        return idx === 0 ? clean.charAt(0).toLowerCase() + clean.slice(1) : clean.charAt(0).toUpperCase() + clean.slice(1);
      }).join('');
      if (ISSUE_VALUE_KEYS[value]) return tr(ISSUE_VALUE_KEYS[value]);
      var key = 'issues.' + slug;
      var text = tr(key);
      return text === key ? value : text;
    }
    function issueListHtml() {
      var q = (S.issueQ || '').toLowerCase();
      var rows = ISSUES.map(function (it, i) { return { it: it, i: i }; }).filter(function (r) {
        var it = r.it;
        return (!q || it.t.toLowerCase().indexOf(q) > -1 || it.id.toLowerCase().indexOf(q) > -1 || it.ph.indexOf(q) > -1 || it.d.toLowerCase().indexOf(q) > -1) &&
          (!S.issueStatus || S.issueStatus === 'All' || it.status === S.issueStatus) &&
          (!S.issuePri || S.issuePri === 'All' || it.pri === S.issuePri) &&
          (!S.issueType || S.issueType === 'All' || it.type === S.issueType) &&
          (!S.issueTo || S.issueTo === 'All' || it.to === S.issueTo);
      });
      if (!rows.length) return '<p style="color:var(--ink-3);padding:1rem 0">' + tr('issues.noMatch') + '</p>';
      return rows.map(function (r) {
        var it = r.it;
        var b = it.status === 'OPEN' ? 'red' : it.status === 'WAITING' ? 'amber' : 'green';
        return '<div class="issue-row"><div style="flex:1;min-width:230px"><div class="t">' + esc(it.t) + ' <span class="badge grey">' + it.id + '</span></div><div class="d">' + esc(it.d) + '</div>' +
          '<div class="d">' + tr('issues.phone') + esc(it.ph) + ' ' + tr('issues.typeDot') + ' ' + esc(dataLabel(it.type)) + ' ' + tr('issues.assignedToDot') + ' ' + esc(it.to) + '</div>' +
          '<span class="badge ' + (it.pri === 'High' ? 'red' : it.pri === 'Medium' ? 'amber' : 'grey') + '">' + tr('issues.priorityBadge', { level: tr('issues.priority' + it.pri) }) + '</span>' +
          '<span class="badge ' + b + '">' + tr('issues.status' + it.status.charAt(0) + it.status.slice(1).toLowerCase()) + '</span>' +
          '<button class="btn sm" data-act="issue-edit" data-i="' + r.i + '">' + tr('issues.editButton') + '</button>' +
          '<button class="btn sm" data-act="issue-delete" data-i="' + r.i + '">' + tr('issues.deleteButton') + '</button>' +
          '<button class="btn sm" data-act="resolve" data-i="' + r.i + '">' + (it.status === 'RESOLVED' ? tr('issues.reopen') : tr('issues.markResolved')) + '</button></div>';
      }).join('');
    }
    function pageIssues() {
      var open = ISSUES.filter(function (i) { return i.status === 'OPEN'; }).length;
      var waiting = ISSUES.filter(function (i) { return i.status === 'WAITING'; }).length;
      var resolved = ISSUES.filter(function (i) { return i.status === 'RESOLVED'; }).length;
      function sel(id, label, opts, cur) {
        return '<select class="input" id="' + id + '" aria-label="' + label + '">' + opts.map(function (o) {
          return '<option value="' + o + '"' + (cur === o ? ' selected' : '') + '>' + (o === 'All' ? tr('issues.allOption', { label: label }) : issueOptionLabel(o)) + '</option>';
        }).join('') + '</select>';
      }
      return '<div class="issues-page"><div class="issue-hero"><h1>' + tr('nav.issueManagement') + '</h1><p class="sub">' + tr('issues.subtitle') + '</p>' +
        '<div class="issue-stats">' +
          '<div class="issue-stat"><div class="l">' + tr('issues.total') + '</div><div class="n">' + ISSUES.length + '</div></div>' +
          '<div class="issue-stat"><div class="l">' + tr('issues.statusOpen') + '</div><div class="n">' + open + '</div></div>' +
          '<div class="issue-stat"><div class="l">' + tr('issues.statusWaiting') + '</div><div class="n">' + waiting + '</div></div>' +
          '<div class="issue-stat"><div class="l">' + tr('issues.statusResolved') + '</div><div class="n">' + resolved + '</div></div>' +
        '</div></div>' +
        '<div class="card" style="margin-bottom:1rem"><div style="display:flex;flex-wrap:wrap;gap:.8rem;align-items:center"><strong>' + tr('issues.quickActions') + '</strong><span style="flex:1"></span>' +
        '<button class="btn primary" data-act="create-issue">+ ' + tr('issues.create') + '</button>' +
        '<button class="btn" data-admin="chat">' + tr('shell.openInbox') + '</button>' +
        '<button class="btn" data-admin="users">' + tr('settings.openClients') + '</button></div></div>' +
        '<div class="card"><h3 style="margin-bottom:.8rem">' + tr('issues.filtersSearch') + '</h3><div class="filter-row">' +
          '<div class="searchbox"><span class="mag">' + I.search + '</span><input class="input" id="issue-q" type="text" placeholder="' + tr('issues.searchPlaceholder') + '" value="' + esc(S.issueQ || '') + '" /></div>' +
          sel('issue-status', tr('issues.status'), ['All', 'OPEN', 'WAITING', 'RESOLVED'], S.issueStatus) +
          sel('issue-pri', tr('issues.priority'), ['All', 'High', 'Medium', 'Low'], S.issuePri) +
          sel('issue-type', tr('issues.issueType'), ['All', 'App bug', 'Diet plan', 'Workout plan', 'Payments'], S.issueType) +
          sel('issue-to', tr('issues.assignedTo'), ['All', 'Support team', 'Nutrition team', 'Billing'], S.issueTo) +
        '</div><div id="issue-list" style="margin-top:.6rem">' + issueListHtml() + '</div></div></div>';
    }

    // The inbox reads the server's own conversation list and the messages it kept,
    // so a coach sees the thread itself rather than a sample list built in the
    // page. The WhatsApp button stays: it opens the same conversation on the
    // phone, which is where a reply is still sent from.
    var ZF_INBOX = { rows: null, loading: false, threadFor: '', thread: null, threadLoading: false };

    // A stored body can carry the server's separator between parts. Each part is
    // shown on its own line instead of being run together.
    function zfInboxParts(text) {
      return String(text == null ? '' : text).split('\u0000').filter(function (part) { return part !== ''; });
    }
    function zfInboxPad(n) { return (n < 10 ? '0' : '') + n; }
    function zfInboxClock(iso) {
      var at = new Date(iso);
      if (isNaN(at.getTime())) return '';
      return zfInboxPad(at.getHours()) + ':' + zfInboxPad(at.getMinutes());
    }
    function zfInboxWhen(iso) {
      var at = new Date(iso);
      if (isNaN(at.getTime())) return '';
      var mins = Math.round((Date.now() - at.getTime()) / 60000);
      if (mins < 1) return tr('chat.today');
      if (mins < 60) return countLabel(mins, 'minute');
      var hours = Math.round(mins / 60);
      if (hours < 24) return countLabel(hours, 'hour');
      return Math.round(hours / 24) + 'd';
    }
    function zfInboxLoad() {
      if (ZF_INBOX.rows || ZF_INBOX.loading) return;
      ZF_INBOX.loading = true;
      API.get('/api/inbox').then(function (data) {
        ZF_INBOX.rows = (data && data.rows) || [];
        ZF_INBOX.loading = false;
        renderAdmin();
      }).catch(function () {
        ZF_INBOX.rows = [];
        ZF_INBOX.loading = false;
        renderAdmin();
      });
    }
    function zfInboxThread(memberId) {
      if (!memberId || ZF_INBOX.threadFor === memberId || ZF_INBOX.threadLoading) return;
      ZF_INBOX.threadLoading = true;
      API.get('/api/inbox/' + encodeURIComponent(memberId)).then(function (data) {
        ZF_INBOX.threadFor = memberId;
        ZF_INBOX.thread = data || null;
        ZF_INBOX.threadLoading = false;
        renderAdmin();
      }).catch(function () {
        ZF_INBOX.threadFor = memberId;
        ZF_INBOX.thread = null;
        ZF_INBOX.threadLoading = false;
        renderAdmin();
      });
    }
    // A reply is a message the app keeps: the server writes it and hands back the
    // row it stored, so the thread shows what was saved rather than what was
    // typed. Opening the conversation in WhatsApp stays its own button.
    function zfInboxSend(memberId, text) {
      if (!memberId || !text) return Promise.resolve(false);
      return API.post('/api/inbox', { memberId: memberId, body: text }).then(function (saved) {
        var row = saved && saved.id ? saved : null;
        if (row) {
          var thread = zfInboxThreadData({ memberId: memberId });
          if (!thread) thread = ZF_INBOX.thread = { member: { id: memberId }, rows: [] };
          thread.rows = (thread.rows || []).concat([row]);
          (ZF_INBOX.rows || []).forEach(function (r) {
            if (r.memberId !== memberId) return;
            r.lastBody = row.body;
            r.lastAt = row.at;
            r.lastAuthor = row.author;
          });
          ZF_INBOX.threadFor = memberId;
        }
        renderAdmin();
        return true;
      });
    }
    function zfInboxThreadData(row) {
      var thread = ZF_INBOX.thread;
      if (!thread || !thread.member || thread.member.id !== row.memberId) return null;
      return thread;
    }
    function zfInboxPhone(row) {
      var thread = zfInboxThreadData(row);
      return String((thread && thread.member && thread.member.phone) || '');
    }
    function zfInboxThreadHtml(row) {
      var thread = zfInboxThreadData(row);
      if (!thread) {
        return '<div class="ev-thread-body"><p style="color:var(--ink-3)">' + tr('chat.loadingThread') + '</p></div>';
      }
      var msgs = thread.rows || [];
      if (!msgs.length) {
        return '<div class="ev-thread-body"><p style="color:var(--ink-3)">' + tr('chat.noMessages') + '</p></div>';
      }
      return '<div class="ev-thread-body" style="align-items:stretch;gap:.5rem">' + msgs.map(function (m) {
        var mine = m.author === 'coach';
        return '<div style="display:flex;flex-direction:column;max-width:100%;' + (mine ? 'align-items:flex-end' : 'align-items:flex-start') + '">' +
          '<div style="max-width:78%;padding:.5rem .75rem;border-radius:14px;font-size:.9rem;line-height:1.6;' +
            (mine ? 'background:var(--ev-blue);color:var(--on-accent)' : 'background:var(--surface-2,#eef1f5);color:var(--ink)') + '">' +
            zfInboxParts(m.body).map(function (part) { return esc(part); }).join('<br />') + '</div>' +
          '<span style="font-size:.7rem;color:var(--ink-3);margin-top:.15rem">' + esc(zfInboxClock(m.at)) + '</span></div>';
      }).join('') + '</div>';
    }
    function pageChat() {
      var members = USERS.filter(function (u) { return !u.archived; });
      var sel = members[Math.min(S.inboxSel || 0, members.length - 1)] || members[0];
      var chip = S.inboxChip || 'All';
      var list = members.filter(function (u) {
        if (chip === 'Unread') return !u.forms.checkin || daysSince(u.forms.checkin) > 7;
        if (chip === 'Groups' || chip === 'Team') return false;
        return true;
      });
      var rows = list.map(function (u) {
        var idx = members.indexOf(u);
        return '<button class="ev-conv' + (sel === u ? ' on' : '') + '" data-inbox-sel="' + idx + '">' +
          '<span class="avatar ' + u.color + '">' + initials(u.n) + '</span>' +
          '<span style="min-width:0;flex:1"><span style="display:block;font-weight:650;font-size:.9rem">' + esc(u.n) + '</span>' +
          '<span class="pv" style="display:block">' + esc(dataLabel(u.sub)) + ' · ' + (daysLeft(u) > 0 ? tr('dashboard.daysLeft', { count: countLabel(daysLeft(u), 'day') }) : tr('dashboard.expired')) + '</span></span>' +
          ((!u.forms.checkin || daysSince(u.forms.checkin) > 7) ? '<span class="ev-badge-dot" style="position:static"></span>' : '') +
          '<span style="font-size:.72rem;color:var(--ink-3);flex:none">' + (lastActiveDaysOf(u) === 0 ? tr('chat.today') : lastActiveDaysOf(u) == null ? tr('chat.never') : lastActiveDaysOf(u) + 'd') + '</span></button>';
      }).join('');
      // The conversation list is the server's: it knows which members have a
      // thread and what the last message said. Until it answers, the member list
      // stands in so the pane is never empty.
      zfInboxLoad();
      var apiRows = ZF_INBOX.rows || [];
      var apiSel = null;
      if (apiRows.length) {
        var needle = String(S.inboxQ || '').trim().toLowerCase();
        var keep = apiRows.filter(function (r) {
          if (chip === 'Unread' && !(r.unread > 0)) return false;
          if (chip === 'Groups' || chip === 'Team') return false;
          if (!needle) return true;
          return String(r.name || '').toLowerCase().indexOf(needle) > -1 || String(r.lastBody || '').toLowerCase().indexOf(needle) > -1;
        });
        apiSel = keep[Math.min(S.inboxSel || 0, keep.length - 1)] || null;
        S.inboxMemberId = apiSel ? apiSel.memberId : '';
        if (apiSel) zfInboxThread(apiSel.memberId);
        rows = keep.map(function (r, idx) {
          var preview = zfInboxParts(r.lastBody).join(' ') || r.code || '';
          return '<button class="ev-conv' + (apiSel === r ? ' on' : '') + '" data-inbox-sel="' + idx + '">' +
            '<span class="avatar" style="background:var(--ev-blue);color:var(--on-accent)">' + esc(initials(r.name || '')) + '</span>' +
            '<span style="min-width:0;flex:1"><span style="display:block;font-weight:650;font-size:.9rem">' + esc(r.name || '') + '</span>' +
            '<span class="pv" style="display:block;white-space:nowrap;overflow:hidden;text-overflow:ellipsis">' + esc(preview) + '</span></span>' +
            (r.unread > 0 ? '<span class="ev-badge-dot" style="position:static"></span>' : '') +
            '<span style="font-size:.72rem;color:var(--ink-3);flex:none">' + esc(zfInboxWhen(r.lastAt)) + '</span></button>';
        }).join('');
        if (!keep.length) rows = '<p style="padding:1rem;color:var(--ink-3)">' + tr('chat.noConversations') + '</p>';
      }
      var digits = apiSel ? zfInboxPhone(apiSel).replace(/[^0-9]/g, '') : (sel ? sel.ph.replace(/[^0-9]/g, '') : '');
      return '<div class="ev-inbox inbox-page">' +
      '<div class="ev-inbox-list">' +
        '<div class="ev-inbox-head"><h1>' + tr('nav.inbox') + '</h1>' +
        '<button class="ev-icon-btn" data-admin="settings" title="' + tr('chat.inboxSettings') + '" aria-label="' + tr('chat.inboxSettings') + '">' + ic('gear') + '</button>' +
        '<button class="ev-icon-btn" data-act="broadcast" title="' + tr('chat.broadcast') + '" aria-label="' + tr('chat.broadcast') + '">' + ic('broadcast') + '<span class="ev-badge-dot">1</span></button>' +
        '<button class="ev-icon-btn" data-act="compose" title="' + tr('chat.newMessage') + '" aria-label="' + tr('chat.newMessage') + '">' + ic('compose') + '</button></div>' +
        '<div class="ev-eyebrow" style="padding:.2rem .95rem .5rem">' + tr('chat.myMessages', { count: members.length }) + '</div>' +
        '<div style="padding:0 .9rem .6rem"><div class="searchbox"><span class="mag">' + I.search + '</span>' +
        '<input class="input" id="inbox-q" type="text" placeholder="' + tr('chat.search') + '" value="' + esc(S.inboxQ || '') + '" /></div></div>' +
        '<div class="chip-row" style="padding:0 .9rem .7rem">' +
          ['All', 'Unread', 'Groups', 'Team'].map(function (c) {
            return '<button class="chip' + (chip === c ? ' on' : '') + '" data-inbox-chip="' + c + '">' + tr('chat.chip' + c) + '</button>';
          }).join('') + '</div>' +
        '<div style="overflow-y:auto">' + (rows || '<p style="padding:1rem;color:var(--ink-3)">' + tr('chat.noConversations') + '</p>') + '</div>' +
      '</div>' +
      '<div class="ev-thread">' +
        '<div class="ev-thread-head"><span class="avatar ' + (apiSel ? '' : (sel ? sel.color : '')) + '" style="width:34px;height:34px;font-size:.78rem;' + (apiSel ? 'background:var(--ev-blue);color:var(--on-accent)' : '') + '">' + (apiSel ? esc(initials(apiSel.name || '')) : (sel ? initials(sel.n) : '')) + '</span>' +
        '<span style="flex:1">' + (apiSel ? esc(apiSel.name || '') : (sel ? esc(sel.n) : '')) + '</span>' +
        (digits ? '<a class="btn sm wa" href="' + waLink(digits) + '" target="_blank" rel="noopener">' + I.wa + ' ' + tr('chat.openInWhatsApp') + '</a>' : '') +
        '<button class="ev-icon-btn" data-rowmenu="inbox" title="' + tr('clientRecord.moreOptions') + '" aria-label="' + tr('clientRecord.moreOptions') + '">' + ic('dots') + '</button></div>' +
        (apiSel ? zfInboxThreadHtml(apiSel) : '<div class="ev-thread-body">' +
          '<span class="ev-date-pill">' + tr('chat.today') + '</span>' +
          '<div class="wa-badge" style="width:64px;height:64px;border-radius:50%;background:var(--wa);color:#fff;display:grid;place-items:center">' + I.wa + '</div>' +
          '<h3>' + tr('chat.opensInWhatsApp') + '</h3>' +
          '<p style="color:var(--ink-2);max-width:430px;font-size:.92rem">' + tr('chat.explainer', { number: '<strong>' + esc(S.waDisplay) + '</strong>' }) + '</p>' +
        '</div>') +
        '<div class="ev-composer"><input id="inbox-msg" type="text" placeholder="' + tr('chat.typeMessage') + '" />' +
        // Attachments are not built and nobody asked for them, so they are not
        // offered. A control that cannot do what it names is worse than none.
        '<button class="ev-icon-btn" data-act="inbox-saved" title="' + tr('chat.savedReplies') + '" aria-label="' + tr('chat.savedReplies') + '">' + ic('bookmark') + '</button>' +
        '<button class="ev-send-btn" data-act="inbox-send" title="' + tr('chat.sendViaWhatsApp') + '" aria-label="' + tr('chat.sendViaWhatsApp') + '">' + ic('send') + '</button></div>' +
      '</div></div>';
    }
