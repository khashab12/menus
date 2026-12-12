    function pageDaily() {
      var endingWeek = USERS.filter(function (user) { return daysLeft(user) <= 7; });
      var due = USERS.filter(function (user) { return user.call === 'Call First'; });
      var openIssues = ISSUES.filter(function (i) { return i.status !== 'RESOLVED'; });
      var pending = USERS.filter(function (user) { return user.quiz === 'Pending' || user.wo === 'Pending' || user.diet === 'Pending'; });
      var follow = USERS.slice().sort(function (first, second) { return daysLeft(first) - daysLeft(second); }).slice(0, 3).map(function (user) {
        return followRow(user.n, 'Subscription ends in ' + dayWord(daysLeft(user)) + ' · ' + user.sub, user.call);
      }).join('');
      var activity = USERS.filter(function (user) { return user.quiz === 'COMPLETED' && user.diet === 'COMPLETED'; }).slice(0, 3).map(function (user) {
        return followRow(user.n, 'Quiz and diet update completed · ' + user.sub, 'COMPLETED');
      }).join('');
      return '<div class="page-head"><div><h1>Daily summary</h1><p class="sub">Today at a glance — renewals, follow-ups and open issues, straight from your member list.</p></div></div>' +
      '<div class="grid c4">' +
        statCard('Ending this week', String(endingWeek.length), 'Subscriptions finishing within 7 days', 'amber') +
        statCard('Follow-ups due', String(due.length), 'Members marked Call First') +
        statCard('Open issues', String(openIssues.length), 'Support tickets not resolved yet') +
        statCard('Pending updates', String(pending.length), 'Quiz, workout or diet update missing') +
      '</div>' +
      '<div class="grid c2" style="margin-top:1rem">' +
        '<div class="card"><h3 style="margin-bottom:.6rem">Soonest renewals</h3>' + follow +
          '<button class="btn sm" style="margin-top:.7rem" data-admin="followups">Open My follow-ups</button></div>' +
        '<div class="card"><h3 style="margin-bottom:.6rem">Latest activity</h3>' + activity +
          '<button class="btn sm" style="margin-top:.7rem" data-admin="users">Open User Management</button></div>' +
      '</div>';
    }

    function pageIssues() {
      var open = ISSUES.filter(function (i) { return i.status === 'OPEN'; }).length;
      var waiting = ISSUES.filter(function (i) { return i.status === 'WAITING'; }).length;
      var resolved = ISSUES.filter(function (i) { return i.status === 'RESOLVED'; }).length;
      function filterSelect(id, label, options, selected) {
        return '<select class="input" id="' + id + '" aria-label="' + label + '">' + options.map(function (option) {
          return '<option value="' + option + '"' + (selected === option ? ' selected' : '') + '>' + (option === 'All' ? label + ': All' : option) + '</option>';
        }).join('') + '</select>';
      }
      return '<div class="issue-hero"><h1>Issue Management</h1><p class="sub">Manage and track all support issues</p>' +
        '<div class="issue-stats">' +
          '<div class="issue-stat"><div class="l">TOTAL ISSUES</div><div class="n">' + ISSUES.length + '</div></div>' +
          '<div class="issue-stat"><div class="l">OPEN</div><div class="n">' + open + '</div></div>' +
          '<div class="issue-stat"><div class="l">WAITING</div><div class="n">' + waiting + '</div></div>' +
          '<div class="issue-stat"><div class="l">RESOLVED</div><div class="n">' + resolved + '</div></div>' +
        '</div></div>' +
        '<div class="card" style="margin-bottom:1rem"><div style="display:flex;flex-wrap:wrap;gap:.8rem;align-items:center"><strong>Quick Actions</strong><span style="flex:1"></span>' +
        '<button class="btn purple" data-act="create-issue">+ Create Issue</button>' +
        '<button class="btn" data-admin="chat">Open Chat inbox</button>' +
        '<button class="btn" data-admin="followups">My follow-ups</button></div></div>' +
        '<div class="card"><h3 style="margin-bottom:.8rem">Filters &amp; Search</h3><div class="filter-row">' +
          '<div class="searchbox"><span class="mag">' + I.search + '</span><input class="input" id="issue-q" type="text" placeholder="Search by title, ticket ID, phone number, or description..." value="' + esc(S.issueQ || '') + '" /></div>' +
          filterSelect('issue-status', 'Status', ['All', 'OPEN', 'WAITING', 'RESOLVED'], S.issueStatus) +
          filterSelect('issue-pri', 'Priority', ['All', 'High', 'Medium', 'Low'], S.issuePri) +
          filterSelect('issue-type', 'Issue Type', ['All', 'App bug', 'Diet plan', 'Workout plan', 'Payments'], S.issueType) +
          filterSelect('issue-to', 'Assigned To', ['All', 'Support team', 'Nutrition team', 'Billing', 'Coach Karim'], S.issueTo) +
        '</div><div id="issue-list" style="margin-top:.6rem">' + issueListHtml() + '</div></div>';
    }

    function pageChat() {
      var threads = USERS.slice(0, 8).map(function (user) {
        var digits = user.ph.replace(/[^0-9]/g, '');
        return '<a class="chat-item" href="' + waLink(digits) + '" target="_blank" rel="noopener"><span class="avatar ' + user.color + '">' + initials(user.n) + '</span>' +
          '<span style="min-width:0"><span class="nm">' + esc(user.n) + '</span><br /><span class="pv">' + esc(user.sub) + ' · ' + esc(user.left) + '</span></span>' +
          '<span class="tm">' + statusBadge(user.call) + '</span></a>';
      }).join('');
      return '<div class="page-head"><div><h1>Chat inbox</h1><p class="sub">Pick a member and the conversation opens in your real WhatsApp on <strong>' + esc(S.waDisplay) + '</strong> — the number saved in Settings. Nothing is stored inside this page.</p></div></div>' +
      '<div class="chat-shell"><div class="chat-list"><div class="head">' + I.wa + ' Chats — tap a member to open WhatsApp</div>' + threads + '</div>' +
      '<div class="chat-main">' +
      '<div class="head wa-head">' + I.wa + '<div><div style="font-weight:700">WhatsApp</div><div style="font-size:.78rem;opacity:.85">' + esc(S.waDisplay) + '</div></div>' +
      '<a class="btn sm wa" style="margin-left:auto" href="' + waLink(S.waNumber) + '" target="_blank" rel="noopener">' + I.wa + ' Open WhatsApp</a></div>' +
      '<div class="chat-body"><div class="chat-empty">' +
      '<div class="wa-badge">' + I.wa + '</div>' +
      '<h3>Your chats open in WhatsApp</h3>' +
      '<p>There are no conversations inside this page. Pick a member from the list and your real WhatsApp opens on their number, where the conversation already lives.</p>' +
      '<a class="btn wa" style="margin-top:.6rem" href="' + waLink(S.waNumber) + '" target="_blank" rel="noopener">' + I.wa + ' Open WhatsApp</a>' +
      '</div></div>' +
      '</div></div>';
    }

    function pageFollowups() {
      var when = S.fuWhen || 'today';
      var all = followupRows();
      var rows = all.filter(function (entry) {
        return when === 'all' || entry.when === when || (when === 'week' && entry.when === 'today');
      }).map(function (entry) {
        var user = entry.u;
        return '<div class="follow-row"><div class="avatar ' + user.color + '">' + initials(user.n) + '</div><div style="flex:1;min-width:200px"><div style="font-weight:700">' + esc(user.n) + '</div><div style="color:var(--ink-2);font-size:.88rem">' + esc(entry.d) + '</div><div style="color:var(--ink-3);font-size:.8rem">' + esc(user.coach || 'Unassigned') + ' · ' + esc(user.sub) + '</div></div>' + statusBadge(user.call) +
        '<button class="btn sm" data-act="view-client" data-i="' + entry.i + '">Open</button>' +
        '<button class="btn sm" data-act="fu-done">Mark done</button></div>';
      }).join('');
      function segBtn(range, label) { return '<button class="' + (when === range ? 'on' : '') + '" data-fu="' + range + '">' + label + '</button>'; }
      return '<div class="page-head"><div><h1>My follow-ups</h1><p class="sub">Your calls and check-ins, sorted by whose subscription ends first.</p></div><div class="spacer"></div>' +
      '<span class="seg" role="group" aria-label="Follow-up range">' + segBtn('today', 'Today') + segBtn('week', 'This week') + segBtn('all', 'All') + '</span></div>' +
      '<div class="card">' + (rows || '<p style="color:var(--ink-3);padding:.6rem 0">Nothing due in this range. Switch to All to see every follow-up.</p>') + '</div>' +
      '<p style="color:var(--ink-3);font-size:.83rem;margin-top:.7rem">' + all.length + ' members need a follow-up in total — renewal calls first, then pending quiz, workout and diet updates.</p>';
    }

    function pageHelp() {
      var video = HELP_VIDEOS[S.helpIdx];
      var rows = HELP_VIDEOS.map(function (helpVideo, i) {
        return '<button class="help-item' + (S.helpIdx === i ? ' active' : '') + '" data-help="' + i + '"><span class="no">' + (i + 1) + '</span><span>' + esc(helpVideo.t) + '</span></button>';
      }).join('');
      return '<div class="page-head"><div><h1>Help &amp; explanation</h1><p class="sub">Video tutorials for every part of the admin console.</p></div></div>' +
      '<div class="help-layout"><div class="card" style="padding:.7rem">' + rows + '</div>' +
      '<div class="card"><div class="video-frame"><div><button class="play" data-act="play" aria-label="Play video">' + I.play + '</button>' +
      '<div style="font-weight:700;font-size:1.05rem">' + (S.helpIdx + 1) + '- ' + esc(video.t.replace(/^(Create New User)$/, 'Create user')) + '</div>' +
      '<div style="font-size:.85rem;opacity:.75">Tutorial video</div></div></div>' +
      '<div style="display:flex;gap:.6rem;margin-top:1rem"><button class="btn" data-act="help-prev" ' + (S.helpIdx === 0 ? 'disabled style="opacity:.45"' : '') + '>Previous</button>' +
      '<button class="btn primary" data-act="help-next" ' + (S.helpIdx === HELP_VIDEOS.length - 1 ? 'disabled style="opacity:.45"' : '') + '>Next</button></div>' +
      '<h3 style="margin-top:1.3rem">Explanation</h3><p style="color:var(--ink-2);margin-top:.4rem">' + esc(video.explanation) + '</p></div></div>';
    }

    function createIssueModal() {
      openModal(modalHead('Create Issue') +
      '<form id="ci-form" style="display:grid;gap:.85rem">' +
        '<div><label class="field">Title</label><input class="input" id="ci-t" required placeholder="Issue title" /></div>' +
        '<div><label class="field">Description</label><textarea class="input" id="ci-d" rows="3" placeholder="Describe the issue..."></textarea></div>' +
        '<div class="grid c2" style="gap:.85rem"><div><label class="field">Priority</label><select class="input" id="ci-p"><option>High</option><option>Medium</option><option>Low</option></select></div>' +
        '<div><label class="field">Issue Type</label><select class="input" id="ci-ty"><option>App bug</option><option>Diet plan</option><option>Workout plan</option><option>Payments</option></select></div></div>' +
        '<div><label class="field">Assigned To</label><select class="input" id="ci-to"><option>Support team</option><option>Nutrition team</option><option>Billing</option><option>Coach Karim</option></select></div>' +
        '<button class="btn purple" type="submit">+ Create Issue</button></form>');
      document.getElementById('ci-form').addEventListener('submit', function (event) {
        event.preventDefault();
        ISSUES.unshift({ id: 'TKT-' + (1043 + Math.floor(Math.random() * 40)), t: document.getElementById('ci-t').value.trim(), d: document.getElementById('ci-d').value.trim() || '—', status: 'OPEN', pri: document.getElementById('ci-p').value, type: document.getElementById('ci-ty').value, to: document.getElementById('ci-to').value, ph: S.waDisplay });
        closeModal(); renderAdmin(); toast('Issue created.');
      });
    }

    function issueListHtml() {
      var query = (S.issueQ || '').toLowerCase();
      var rows = ISSUES.map(function (issue, i) { return { it: issue, i: i }; }).filter(function (entry) {
        var issue = entry.it;
        return (!query || issue.t.toLowerCase().indexOf(query) > -1 || issue.id.toLowerCase().indexOf(query) > -1 || issue.ph.indexOf(query) > -1 || issue.d.toLowerCase().indexOf(query) > -1) &&
          (!S.issueStatus || S.issueStatus === 'All' || issue.status === S.issueStatus) &&
          (!S.issuePri || S.issuePri === 'All' || issue.pri === S.issuePri) &&
          (!S.issueType || S.issueType === 'All' || issue.type === S.issueType) &&
          (!S.issueTo || S.issueTo === 'All' || issue.to === S.issueTo);
      });
      if (!rows.length) return '<p style="color:var(--ink-3);padding:1rem 0">No issues match your filters.</p>';
      return rows.map(function (entry) {
        var issue = entry.it;
        var badgeColor = issue.status === 'OPEN' ? 'red' : issue.status === 'WAITING' ? 'amber' : 'green';
        return '<div class="issue-row"><div style="flex:1;min-width:230px"><div class="t">' + esc(issue.t) + ' <span class="badge grey">' + issue.id + '</span></div><div class="d">' + esc(issue.d) + '</div>' +
          '<div class="d">Phone: ' + esc(issue.ph) + ' · Type: ' + esc(issue.type) + ' · Assigned to: ' + esc(issue.to) + '</div></div>' +
          '<span class="badge ' + (issue.pri === 'High' ? 'red' : issue.pri === 'Medium' ? 'amber' : 'grey') + '">' + issue.pri + ' priority</span>' +
          '<span class="badge ' + badgeColor + '">' + issue.status + '</span>' +
          '<button class="btn sm" data-act="resolve" data-i="' + entry.i + '">' + (issue.status === 'RESOLVED' ? 'Reopen' : 'Mark resolved') + '</button></div>';
      }).join('');
    }

    function followupRows() {
      return USERS.map(function (user, i) {
        var left = daysLeft(user);
        var needs = [];
        if (user.call === 'Call First') needs.push('Renewal call — subscription ends in ' + dayWord(left));
        else if (left <= 7) needs.push('Subscription ends in ' + dayWord(left));
        if (user.quiz === 'Pending') needs.push('First quiz not completed yet');
        if (user.wo === 'Pending') needs.push('Workout update pending');
        if (user.diet === 'Pending') needs.push('Diet update pending');
        var when = (user.call === 'Call First' || left <= 3) ? 'today' : (left <= 7 || needs.length > 1) ? 'week' : 'all';
        return { u: user, i: i, left: left, d: needs.join(' · '), when: when };
      }).filter(function (entry) { return entry.d; })
        .sort(function (first, second) { return first.left - second.left; });
    }
