    function pageOpenApp() {
      return '<div class="page-head"><div><h1>Open the app</h1><p class="sub">Every page exactly as the demo member sees it.</p></div></div>' +
        MEMBER_NAV.map(function (navGroup) {
          return '<div class="section-label">' + navGroup.g + '</div><div class="app-grid">' + navGroup.links.map(function (navItem) {
            return '<button class="app-tile" data-member="' + navItem.id + '"><span class="icon-tile">' + ic(navItem.i) + '</span><span>' + navItem.t + '</span></button>';
          }).join('') + '</div>';
        }).join('');
    }

    function createUserModal() {
      openModal(modalHead('Create New User') +
      '<form id="cu-form" style="display:grid;gap:.85rem">' +
        '<div><label class="field">Full name</label><input class="input" id="cu-name" required placeholder="e.g. Ahmed Samy" /></div>' +
        '<div class="grid c2" style="gap:.85rem"><div><label class="field">Email</label><input class="input" id="cu-email" type="email" required placeholder="name@mail.com" /></div>' +
        '<div><label class="field">Phone (WhatsApp)</label><input class="input" id="cu-phone" type="tel" required placeholder="+20 1xx xxx xxxx" /></div></div>' +
        '<div class="grid c2" style="gap:.85rem"><div><label class="field">Subscription</label><select class="input" id="cu-sub"><option>Premium · Monthly</option><option>Premium · 3 Months</option><option>Premium · 6 Months</option><option>Basic · Monthly</option><option>Basic · 3 Months</option></select></div>' +
        '<div><label class="field">Coach (follow-up)</label><select class="input" id="cu-coach"><option value="">Unassigned</option><option>Coach Karim</option><option>Coach Nour</option><option>Coach Salma</option></select></div></div>' +
        '<div class="grid c2" style="gap:.85rem"><div><label class="field">Workout plan</label><select class="input" id="cu-wo"><option>Push / Pull / Legs — 5 days</option><option>Upper / Lower — 4 days</option><option>Full Body — 3 days</option><option>Home Workout — 4 days</option><option>Not assigned yet</option></select></div>' +
        '<div><label class="field">Diet plan</label><select class="input" id="cu-diet"><option>Balanced — 2,200 kcal</option><option>Fat Loss — 1,800 kcal</option><option>Muscle Gain — 2,800 kcal</option><option>Low Carb — 1,900 kcal</option><option>Not assigned yet</option></select></div></div>' +
        '<div><label class="field">Goal</label><select class="input"><option>Lose weight</option><option>Build muscle</option><option>Maintain &amp; get fit</option><option>Sports performance</option></select></div>' +
        '<button class="btn primary" type="submit">Create user</button>' +
        '<p style="font-size:.82rem;color:var(--ink-3)">How it works in ZF Coaching: the member gets access with this email, and the plans above appear in their app right away.</p>' +
      '</form>');
      document.getElementById('cu-form').addEventListener('submit', function (event) {
        event.preventDefault();
        USERS.unshift({
          n: document.getElementById('cu-name').value.trim(),
          e: document.getElementById('cu-email').value.trim(),
          ph: document.getElementById('cu-phone').value.trim(),
          sub: document.getElementById('cu-sub').value, left: '30D LEFT', call: 'No Call',
          quiz: 'Pending',
          wo: document.getElementById('cu-wo').value === 'Not assigned yet' ? 'Pending' : 'COMPLETED',
          diet: document.getElementById('cu-diet').value === 'Not assigned yet' ? 'Pending' : 'COMPLETED',
          coach: document.getElementById('cu-coach').value, color: ''
        });
        closeModal(); S.adminPage = 'users'; renderAdmin(); toast('User created and added to User Management.');
      });
    }

    function importModal() {
      openModal(modalHead('Import users') +
      '<p style="color:var(--ink-2);font-size:.9rem;margin-bottom:.9rem">Import your current clients in bulk — the same CSV format used in ZF Coaching: one member per line with <strong>name, email, phone</strong>. You can paste rows below or upload a CSV file.</p>' +
      '<div style="display:grid;gap:.85rem">' +
      '<div><label class="field">Paste CSV rows</label><textarea class="input" id="imp-text" rows="6" placeholder="Name, email, phone&#10;Ahmed Samy, ahmed@mail.com, +20 100 000 0000"></textarea></div>' +
      '<div><label class="field">Or upload a .csv file</label><input class="input" id="imp-file" type="file" accept=".csv,text/csv" /></div>' +
      '<div style="display:flex;flex-wrap:wrap;gap:.6rem"><button class="btn" data-act="imp-example">Use example rows</button>' +
      '<button class="btn primary" data-act="imp-run">Import users</button></div>' +
      '<p style="font-size:.82rem;color:var(--ink-3)">After importing, open any member and use Plans &amp; assignment to add their workout plan, diet plan and subscription — exactly like your current flow.</p></div>');
      var file = document.getElementById('imp-file');
      file.addEventListener('change', function () {
        var f = file.files[0]; if (!f) return;
        var rd = new FileReader();
        rd.onload = function () { document.getElementById('imp-text').value = String(rd.result); };
        rd.readAsText(f);
      });
    }

    function runImport() {
      var txt = (document.getElementById('imp-text') || {}).value || '';
      var lines = txt.split(/\n/).map(function (line) { return line.trim(); }).filter(Boolean);
      var added = 0;
      lines.forEach(function (line) {
        var parts = line.split(',').map(function (part) { return part.trim(); });
        if (parts.length >= 3 && parts[0].toLowerCase() !== 'name') {
          USERS.unshift({ n: parts[0], e: parts[1], ph: parts[2], sub: 'Premium · Monthly', left: '30D LEFT', call: 'No Call', quiz: 'Pending', wo: 'Pending', diet: 'Pending', coach: '', color: 'blue' });
          added++;
        }
      });
      closeModal(); S.adminPage = 'users'; renderAdmin();
      toast(added ? added + ' user(s) imported into User Management.' : 'No valid rows found — use: name, email, phone per line.');
    }

    function assignModal(i) {
      var user = USERS[i]; if (!user) return;
      openModal(modalHead('Plans & assignment — ' + esc(user.n)) +
      '<form id="as-form" style="display:grid;gap:.85rem">' +
        '<div><label class="field">Follow-up coach</label><select class="input" id="as-coach"><option value="">Unassigned</option><option>Coach Karim</option><option>Coach Nour</option><option>Coach Salma</option></select></div>' +
        '<div class="grid c2" style="gap:.85rem"><div><label class="field">Workout plan</label><select class="input" id="as-wo"><option>Push / Pull / Legs — 5 days</option><option>Upper / Lower — 4 days</option><option>Full Body — 3 days</option><option>Home Workout — 4 days</option><option>Not assigned yet</option></select></div>' +
        '<div><label class="field">Diet plan</label><select class="input" id="as-diet"><option>Balanced — 2,200 kcal</option><option>Fat Loss — 1,800 kcal</option><option>Muscle Gain — 2,800 kcal</option><option>Low Carb — 1,900 kcal</option><option>Not assigned yet</option></select></div></div>' +
        '<div class="grid c2" style="gap:.85rem"><div><label class="field">Subscription</label><select class="input" id="as-sub"><option>Premium · Monthly</option><option>Premium · 3 Months</option><option>Premium · 6 Months</option><option>Basic · Monthly</option><option>Basic · 3 Months</option></select></div>' +
        '<div><label class="field">Call status</label><select class="input" id="as-call"><option>No Call</option><option>Call First</option><option>Done</option></select></div></div>' +
        '<button class="btn primary" type="submit">Save assignment</button></form>');
      document.getElementById('as-coach').value = user.coach || '';
      document.getElementById('as-sub').value = user.sub;
      document.getElementById('as-call').value = user.call === 'DONE' ? 'Done' : user.call;
      document.getElementById('as-form').addEventListener('submit', function (event) {
        event.preventDefault();
        user.coach = document.getElementById('as-coach').value;
        user.sub = document.getElementById('as-sub').value;
        var call = document.getElementById('as-call').value;
        user.call = call === 'Done' ? 'DONE' : call;
        user.wo = document.getElementById('as-wo').value === 'Not assigned yet' ? 'Pending' : 'COMPLETED';
        user.diet = document.getElementById('as-diet').value === 'Not assigned yet' ? 'Pending' : 'COMPLETED';
        closeModal(); renderAdmin(); toast('Plans & assignment saved for ' + user.n + '.');
      });
    }

    function userRow(user, i) {
      var digits = user.ph.replace(/[^0-9]/g, '');
      return '<tr><td data-l="#">' + (i + 1) + '</td>' +
        '<td data-l="Coach">' + (user.coach ? '<span class="badge green">' + esc(user.coach) + '</span>' : '<button class="btn sm" data-act="assign" data-i="' + i + '">+ Assign</button>') + '</td>' +
        '<td data-l="Client"><button class="u-name-link" data-act="view-client" data-i="' + i + '">' + esc(user.n) + '</button><div class="u-mail">' + esc(user.e) + '</div></td>' +
        '<td data-l="Contact"><span class="phone-cell"><a class="wa-ic" href="' + waLink(digits) + '" target="_blank" rel="noopener" title="Chat on WhatsApp" aria-label="Chat on WhatsApp">' + I.wa + '</a>' + esc(user.ph) + '</span></td>' +
        '<td data-l="Subscription"><div>' + esc(user.sub) + '</div><span class="badge amber">' + esc(user.left) + '</span></td>' +
        '<td data-l="Call">' + statusBadge(user.call) + '</td>' +
        '<td data-l="Quiz">' + statusBadge(user.quiz) + '</td>' +
        '<td data-l="Workout">' + statusBadge(user.wo) + '</td>' +
        '<td data-l="Diet">' + statusBadge(user.diet) + '</td>' +
        '<td data-l="Actions"><span style="display:flex;gap:.4rem;flex-wrap:wrap"><button class="btn sm" data-act="view-client" data-i="' + i + '">View profile</button><button class="btn sm" data-act="assign" data-i="' + i + '">Plans &amp; assignment</button></span></td></tr>';
    }

    var USER_FILTERS = [
      { key: 'uTime', label: 'Time left', options: [['', 'Any time left'], ['week', 'Ending this week'], ['month', 'Under 30 days'], ['long', '30 days or more']],
        test: function (user, value) { var left = daysLeft(user); return value === 'week' ? left <= 7 : value === 'month' ? left < 30 : left >= 30; } },
      { key: 'uPlan', label: 'Plan', options: [['', 'Any plan'], ['Premium', 'Premium'], ['Basic', 'Basic']],
        test: function (user, value) { return user.sub.indexOf(value) === 0; } },
      { key: 'uCoach', label: 'Coach', options: null,
        test: function (user, value) { return value === 'none' ? !user.coach : user.coach === value; } },
      { key: 'uCall', label: 'Call', options: [['', 'Any call status'], ['Call First', 'Call First'], ['No Call', 'No Call'], ['DONE', 'Done']],
        test: function (user, value) { return user.call === value; } },
      { key: 'uPending', label: 'Updates', options: [['', 'Any updates'], ['quiz', 'Quiz pending'], ['wo', 'Workout pending'], ['diet', 'Diet pending']],
        test: function (user, value) { return user[value] === 'Pending'; } }
    ];
    function coachOptions() {
      var coaches = USERS.map(function (user) { return user.coach; }).filter(function (coach, i, all) { return coach && all.indexOf(coach) === i; }).sort();
      return [['', 'Any coach'], ['none', 'No coach yet']].concat(coaches.map(function (coach) { return [coach, coach]; }));
    }
    function filteredUsers() {
      var query = (S.userQ || '').toLowerCase();
      return USERS.map(function (user, i) { return { u: user, i: i }; }).filter(function (entry) {
        var user = entry.u;
        if (query && user.n.toLowerCase().indexOf(query) < 0 && user.e.toLowerCase().indexOf(query) < 0 && user.ph.replace(/\s/g, '').indexOf(query.replace(/\s/g, '')) < 0) return false;
        return USER_FILTERS.every(function (filter) { return !S[filter.key] || filter.test(user, S[filter.key]); });
      });
    }

    function pageUsers() {
      var matches = filteredUsers();
      var rows = matches.map(function (entry) { return userRow(entry.u, entry.i); }).join('') ||
        '<tr><td colspan="10" class="empty-row">No clients match these filters.</td></tr>';
      var anyFilter = USER_FILTERS.some(function (filter) { return S[filter.key]; }) || S.userQ;
      return '<div class="page-head"><div><h1>' + TH('nav.users') + '</h1><p class="sub">Showing ' + matches.length + ' of ' + USERS.length + '</p></div>' +
        '<div class="spacer"></div>' +
        '<button class="btn" data-act="import">Import</button>' +
        '<button class="btn primary" data-act="create-user">' + ic('plus') + ' New client</button></div>' +
        '<div class="toolbar">' +
          '<div class="searchbox"><span class="mag">' + I.search + '</span><input class="input" id="user-q" type="search" placeholder="Name, email or phone" aria-label="Search clients" value="' + esc(S.userQ) + '" /></div>' +
          USER_FILTERS.map(function (filter) {
            return '<select class="input" data-ufilter="' + filter.key + '" aria-label="' + filter.label + '">' + (filter.options || coachOptions()).map(function (option) {
              return '<option value="' + esc(option[0]) + '"' + ((S[filter.key] || '') === option[0] ? ' selected' : '') + '>' + esc(option[1]) + '</option>';
            }).join('') + '</select>';
          }).join('') +
          (anyFilter ? '<button class="btn ghost sm" data-act="clear-filters">Clear</button>' : '') +
        '</div>' +
        '<div class="table-wrap"><table class="users"><thead><tr>' +
          '<th>#</th><th>Coach</th><th>' + TH('term.client') + '</th><th>Contact</th><th>Subscription</th><th>Call</th><th>Quiz</th><th>Workout</th><th>Diet</th><th class="col-actions">Actions</th>' +
        '</tr></thead><tbody>' + rows + '</tbody></table></div>';
    }

    function clientLevelSelect(email) {
      var clientLevel = SettingsStore.clientLevel(email);
      return '<select class="input level-select" id="client-level" data-clevel="' + esc(email) + '">' +
        '<option value=""' + (clientLevel ? '' : ' selected') + '>' + TH('client.levelNone') + '</option>' +
        SettingsStore.catalog().trainingLevels.map(function (level) {
          return '<option value="' + level + '"' + (clientLevel === level ? ' selected' : '') + '>' + TH('level.' + level) + '</option>';
        }).join('') + '</select>';
    }

    function pageClient() {
      var i = S.clientIdx, user = USERS[i];
      if (!user) return pageUsers();
      var digits = user.ph.replace(/[^0-9]/g, '');
      var tab = S.clientTab || 'overview';
      var price = user.sub.indexOf('Premium') > -1 ? 'EGP 1,500' : 'EGP 900';
      var period = user.sub.indexOf('6 Months') > -1 ? 'every 6 months' : user.sub.indexOf('3 Months') > -1 ? 'every 3 months' : 'per month';
      var head = '<button class="btn ghost sm" data-admin="users" style="margin-bottom:1rem;padding-left:0">← Back to User Management</button>' +
      '<div class="card" style="display:flex;flex-wrap:wrap;gap:1rem;align-items:center;margin-bottom:1rem">' +
        '<div class="avatar ' + user.color + '" style="width:56px;height:56px;font-size:1.1rem">' + initials(user.n) + '</div>' +
        '<div style="flex:1;min-width:210px"><h1 style="font-size:1.4rem">' + esc(user.n) + '</h1>' +
        '<p style="color:var(--ink-2);font-size:.9rem">' + esc(user.e) + ' · ' + esc(user.ph) + '</p></div>' +
        '<div style="display:flex;gap:.5rem;flex-wrap:wrap;align-items:center">' + daysBadge(user) + statusBadge(user.call) +
        (SettingsStore.clientLevel(user.e) ? '<span class="badge grey">' + TH('level.' + SettingsStore.clientLevel(user.e)) + '</span>' : '') +
        '<a class="btn wa sm" href="' + waLink(digits) + '" target="_blank" rel="noopener">' + I.wa + ' WhatsApp</a>' +
        '<button class="btn primary sm" data-act="assign" data-i="' + i + '">Plans &amp; assignment</button></div></div>';
      var tabs = '<div class="tabs" role="tablist">' +
        [['overview', 'Overview'], ['plans', 'Workout & Diet'], ['progress', 'Progress'], ['payments', 'Subscription & Payments'], ['follow', 'Follow-ups']].map(function (tabEntry) {
          return '<button role="tab" data-ctab="' + tabEntry[0] + '" class="' + (tab === tabEntry[0] ? 'on' : '') + '">' + tabEntry[1] + '</button>';
        }).join('') + '</div>';
      var body = '';
      if (tab === 'overview') {
        body = '<div class="grid c2">' +
        '<div class="card"><h3 style="margin-bottom:.5rem">Subscription</h3>' +
          '<div class="kv"><span>Plan</span><b>' + esc(user.sub) + '</b></div>' +
          '<div class="kv"><span>Time left</span>' + daysBadge(user) + '</div>' +
          '<div class="kv"><span>Renews in</span><b>' + daysLeft(user) + ' days</b></div>' +
          '<div class="kv"><span>Price</span><b>' + price + ' ' + period + '</b></div></div>' +
        '<div class="card"><h3 style="margin-bottom:.5rem">Status</h3>' +
          '<div class="kv"><span>Follow-up coach</span><b>' + (user.coach ? esc(user.coach) : 'Unassigned') + '</b></div>' +
          '<div class="kv"><label for="client-level">' + TH('client.level') + '</label>' + clientLevelSelect(user.e) + '</div>' +
          '<div class="kv"><span>Call status</span>' + statusBadge(user.call) + '</div>' +
          '<div class="kv"><span>Latest quiz</span>' + statusBadge(user.quiz) + '</div>' +
          '<div class="kv"><span>Latest workout</span>' + statusBadge(user.wo) + '</div>' +
          '<div class="kv"><span>Latest diet</span>' + statusBadge(user.diet) + '</div></div>' +
        '</div>' +
        '<div class="card" style="margin-top:1rem;display:flex;flex-wrap:wrap;gap:.6rem;align-items:center"><strong style="margin-right:.4rem">Quick actions</strong>' +
          '<a class="btn wa sm" href="' + waLink(digits) + '" target="_blank" rel="noopener">' + I.wa + ' Chat on WhatsApp</a>' +
          '<button class="btn sm" data-act="assign" data-i="' + i + '">Plans &amp; assignment</button>' +
          '<button class="btn sm" data-ctab="follow">Set call status</button>' +
          '<button class="btn sm" data-admin="openapp">See the member app</button></div>';
      } else if (tab === 'plans') {
        body = '<div class="grid c2">' +
        '<div class="card"><h3 style="margin-bottom:.5rem">Workout plan</h3>' +
          '<div class="kv"><span>Status</span>' + statusBadge(user.wo) + '</div>' +
          '<p style="color:var(--ink-2);font-size:.9rem;margin-top:.6rem">The workout program this member follows in the app, with exercise videos for every movement.</p>' +
          '<button class="btn sm" style="margin-top:.8rem" data-admin="programs">Open Workout Programs</button></div>' +
        '<div class="card"><h3 style="margin-bottom:.5rem">Diet plan</h3>' +
          '<div class="kv"><span>Status</span>' + statusBadge(user.diet) + '</div>' +
          '<p style="color:var(--ink-2);font-size:.9rem;margin-top:.6rem">The meal plan and calories this member follows, built from the recipes database.</p>' +
          '<button class="btn sm" style="margin-top:.8rem" data-admin="mealplans">Open Meal Plans</button></div>' +
        '</div>' +
        '<div class="card" style="margin-top:1rem"><p style="color:var(--ink-2);font-size:.9rem;margin-bottom:.9rem">Change the coach, workout plan, diet plan, subscription or call status for this member:</p>' +
        '<button class="btn primary" data-act="assign" data-i="' + i + '">Open Plans &amp; assignment</button></div>';
      } else if (tab === 'progress') {
        body = '<div class="card"><h3 style="margin-bottom:.5rem">Check-ins</h3>' +
          '<div class="kv"><span>Latest quiz</span>' + statusBadge(user.quiz) + '</div>' +
          '<div class="kv"><span>Latest workout update</span>' + statusBadge(user.wo) + '</div>' +
          '<div class="kv"><span>Latest diet update</span>' + statusBadge(user.diet) + '</div>' +
          '<p style="color:var(--ink-2);font-size:.9rem;margin-top:.8rem">Weight, measurements, sleep, water and steps live in the member\'s trackers. Open the app to see them exactly as the member does.</p>' +
          '<button class="btn" style="margin-top:.8rem" data-admin="openapp">Open the app</button></div>';
      } else if (tab === 'payments') {
        body = '<div class="card"><h3 style="margin-bottom:.5rem">Subscription &amp; payments</h3>' +
          '<div class="kv"><span>Current plan</span><b>' + esc(user.sub) + '</b></div>' +
          '<div class="kv"><span>Price</span><b>' + price + ' ' + period + '</b></div>' +
          '<div class="kv"><span>Renews in</span><b>' + daysLeft(user) + ' days</b></div>' +
          '<div class="kv"><span>Current period</span><span class="badge green">Paid</span></div>' +
          '<div class="kv"><span>Previous period</span><span class="badge green">Paid</span></div>' +
          '<div class="kv"><span>Period before</span><span class="badge green">Paid</span></div>' +
          '<p style="color:var(--ink-2);font-size:.9rem;margin-top:.8rem">To change the plan or renewal, use Plans &amp; assignment.</p>' +
          '<button class="btn" style="margin-top:.6rem" data-act="assign" data-i="' + i + '">Plans &amp; assignment</button></div>';
      } else {
        body = '<div class="card"><h3 style="margin-bottom:.5rem">Follow-up</h3>' +
          '<div class="kv"><span>Follow-up coach</span><b>' + (user.coach ? esc(user.coach) : 'Unassigned') + '</b></div>' +
          '<div class="kv"><span>Call status</span>' + statusBadge(user.call) + '</div>' +
          '<p style="color:var(--ink-2);font-size:.9rem;margin:.8rem 0 .6rem">Call statuses are set by you, by hand — the site does not track calls itself. Tap to update this member:</p>' +
          '<div class="chip-row">' +
            '<button class="chip' + (user.call === 'Call First' ? ' on' : '') + '" data-act="call-set" data-v="Call First">Call First</button>' +
            '<button class="chip' + (user.call === 'No Call' ? ' on' : '') + '" data-act="call-set" data-v="No Call">No Call</button>' +
            '<button class="chip' + (user.call === 'DONE' ? ' on' : '') + '" data-act="call-set" data-v="DONE">Done</button>' +
          '</div>' +
          '<div style="display:flex;gap:.6rem;flex-wrap:wrap;margin-top:1.1rem"><a class="btn wa sm" href="' + waLink(digits) + '" target="_blank" rel="noopener">' + I.wa + ' Chat on WhatsApp</a>' +
          '<button class="btn sm" data-admin="followups">Open My follow-ups</button></div></div>';
      }
      return head + tabs + body;
    }
