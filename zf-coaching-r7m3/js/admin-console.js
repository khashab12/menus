    var ADMIN_NAV = [
      { g: 'nav.overview', links: [
        { id: 'dashboard', k: 'nav.dashboard', i: 'grid' },
        { id: 'daily', k: 'nav.daily', i: 'calendar' }
      ]},
      { g: 'nav.members', links: [
        { id: 'users', k: 'nav.users', i: 'users' },
        { id: 'openapp', k: 'nav.openapp', i: 'app' }
      ]},
      { g: 'nav.training', links: [
        { id: 'programs', k: 'nav.programs', i: 'layers' },
        { id: 'exercises', k: 'nav.exercises', i: 'dumbbell' }
      ]},
      { g: 'nav.nutrition', links: [
        { id: 'mealplans', k: 'nav.mealplans', i: 'food' },
        { id: 'recipes', k: 'nav.recipes', i: 'book' }
      ]},
      { g: 'nav.engagement', links: [
        { id: 'chat', k: 'nav.chat', i: 'chat' },
        { id: 'followups', k: 'nav.followups', i: 'follow' }
      ]},
      { g: 'nav.support', links: [
        { id: 'issues', k: 'nav.issues', i: 'alert', count: '2 open' }
      ]},
      { g: 'nav.system', links: [
        { id: 'help', k: 'nav.help', i: 'help' },
        { id: 'settings', k: 'nav.settings', i: 'gear' }
      ]}
    ];

    var SETTINGS_NAV = [
      { id: 'account', k: 'settings.yourAccount', tabs: [
        { id: 'details', k: 'settings.accountDetails' },
        { id: 'notification', k: 'settings.notification' },
        { id: 'defaults', k: 'settings.defaults' },
        { id: 'sharing', k: 'settings.sharing' },
        { id: 'terminology', k: 'settings.terminology' }
      ]},
      { id: 'workspace', k: 'settings.workspace', tabs: [
        { id: 'general', k: 'settings.workspaceGeneral' },
        { id: 'integration', k: 'settings.integration' }
      ]}
    ];

    function adminSidebar() {
      var html = '<aside class="sidebar">' +
        '<div class="brand"><div class="brand-mark">ZF</div><div><div class="brand-name" style="font-size:1.08rem">ZF Coaching</div></div></div>' +
        '<div class="admin-tag">Admin console</div>' +
        '<div class="side-search"><span class="mag">' + I.search + '</span><input id="side-q" type="text" placeholder="Search..." aria-label="Search" /><kbd>Ctrl K</kbd></div>' +
        '<nav class="side-nav">';
      ADMIN_NAV.forEach(function (navGroup) {
        html += '<div class="side-group"><h4>' + TH(navGroup.g) + '</h4>';
        navGroup.links.forEach(function (navItem) {
          var active = S.adminPage === navItem.id || (S.adminPage === 'client' && navItem.id === 'users') || (S.adminPage === 'program' && navItem.id === 'programs') || (S.adminPage === 'mealplan' && navItem.id === 'mealplans');
          html += '<button class="side-link' + (active ? ' active' : '') + '" data-admin="' + navItem.id + '">' + ic(navItem.i) + '<span>' + TH(navItem.k) + '</span>' +
            (navItem.count ? '<span class="count badge red">' + navItem.count + '</span>' : '') + '</button>';
        });
        html += '</div>';
      });
      html += '</nav>' +
        '<div class="side-user"><div class="avatar">AD</div><div style="min-width:0"><div class="nm">Admin</div><div class="rl">' + ADMIN_EMAIL + '</div></div>' +
        '<button class="btn ghost sm" data-logout title="Sign out" style="margin-left:auto">' + I.logout + '</button></div>' +
      '</aside>';
      return html;
    }

    function renderAdmin() {
      var pages = {
        dashboard: pageDashboard, users: pageUsers, client: pageClient, daily: pageDaily, issues: pageIssues,
        chat: pageChat, followups: pageFollowups, help: pageHelp, openapp: pageOpenApp, settings: pageSettings,
        programs: pagePrograms, program: pageProgram, exercises: pageExercises,
        mealplans: pageMealPlans, mealplan: pageMealPlan, recipes: pageRecipesAdmin
      };
      var titles = { dashboard: 'Dashboard', users: T('nav.users'), client: 'Client profile', daily: 'Daily summary', issues: 'Issue Management', chat: 'Chat inbox', followups: 'My follow-ups', help: 'Help & explanation', openapp: 'Open the app', settings: T('nav.settings'), programs: T('nav.programs'), program: 'Program', exercises: 'Exercise Library', mealplans: T('nav.mealplans'), mealplan: T('term.mealplan'), recipes: 'Recipes' };
      app.innerHTML = '<div class="shell">' + adminSidebar() +
        '<div class="main"><div class="topbar"><button class="btn ghost sm" data-menu="admin" aria-label="Open menu">' + I.menu + '</button>' +
        '<span class="tb-title">' + esc(titles[S.adminPage] || 'Admin console') + '</span><span style="flex:1"></span>' +
        '<button class="btn primary sm" data-act="create-user">Create New User</button></div>' +
        '<div class="content">' + (pages[S.adminPage] || pageDashboard)() + '</div></div></div>' +
        '<div class="scrim" data-scrim></div><div id="modal-root"></div>';
      bindShell('admin');
    }

    function bindShell(kind) {
      document.querySelectorAll('[data-admin]').forEach(function (link) {
        link.addEventListener('click', function () {
          var pg = link.getAttribute('data-admin');
          S.adminPage = pg; closeDrawers(); renderAdmin(); window.scrollTo(0, 0);
        });
      });
      document.querySelectorAll('[data-member]').forEach(function (link) {
        link.addEventListener('click', function () { goMember(link.getAttribute('data-member')); });
      });
      document.querySelectorAll('[data-logout]').forEach(function (button) { button.addEventListener('click', renderLogin); });
      document.querySelectorAll('[data-menu]').forEach(function (button) { button.addEventListener('click', function () { openDrawer(button.getAttribute('data-menu')); }); });
      var sc = document.querySelector('[data-scrim]');
      if (sc) sc.addEventListener('click', closeDrawers);
      var sq = document.getElementById('side-q');
      if (sq) {
        sq.addEventListener('keydown', function (event) { if (event.key === 'Enter') { S.adminPage = 'users'; S.userQ = sq.value; renderAdmin(); } });
      }
      document.onkeydown = function (event) {
        if ((event.ctrlKey || event.metaKey) && event.key.toLowerCase() === 'k') { event.preventDefault(); var searchInput = document.getElementById('side-q'); if (searchInput) { openDrawer('admin'); searchInput.focus(); } }
      };
      bindPage();
    }
    function goMember(page) {
      S.role = 'member'; S.memberPage = page || 'home'; closeDrawers(); renderMember(); window.scrollTo(0, 0);
    }

    function toolCard(icon, cls, title, desc, page) {
      return '<button class="tool-card" data-admin="' + page + '"><span class="icon-tile ' + cls + '">' + ic(icon) + '</span><span><h3>' + title + '</h3><p>' + desc + '</p></span></button>';
    }
    function expRow(entry) {
      var user = entry.u, digits = user.ph.replace(/[^0-9]/g, '');
      return '<div class="member-row"><button class="exp-main" data-act="view-client" data-i="' + entry.i + '"><span class="avatar ' + user.color + '">' + initials(user.n) + '</span>' +
        '<span style="min-width:0"><span class="nm">' + esc(user.n) + '</span><span class="em">' + esc(user.sub) + '</span></span></button>' +
        '<span style="margin-left:auto;display:flex;gap:.5rem;align-items:center;flex-wrap:wrap;justify-content:flex-end">' + daysBadge(user) + statusBadge(user.call) +
        '<a class="wa-ic" href="' + waLink(digits) + '" target="_blank" rel="noopener" title="Chat on WhatsApp" aria-label="Chat on WhatsApp">' + I.wa + '</a></span></div>';
    }
    function pageDashboard() {
      var sorted = USERS.map(function (user, i) { return { u: user, i: i }; }).sort(function (first, second) { return daysLeft(first.u) - daysLeft(second.u); });
      var endingSoon = sorted.filter(function (entry) { return daysLeft(entry.u) <= 14; }).slice(0, 5);
      var stillTime = sorted.filter(function (entry) { return daysLeft(entry.u) > 14; }).sort(function (first, second) { return daysLeft(second.u) - daysLeft(first.u); }).slice(0, 5);
      return '<div class="page-head"><div><h1>Welcome back</h1><p class="sub">Subscriptions first: who is about to finish, who still has time, then your tools.</p></div>' +
        '<div class="spacer"></div><button class="btn" data-admin="openapp">' + ic('app') + ' Open the app</button>' +
        '<button class="btn primary" data-act="create-user">' + ic('users') + ' Create New User</button></div>' +
        '<div class="grid c4">' +
          statCard('Active subscriptions', '3,693', 'Currently paying members') +
          statCard('Ending this week', '218', 'Renewals to follow up', 'red') +
          statCard('Ending this month', '764', 'Plan renewal calls early', 'amber') +
          statCard('New this week', '98', 'Joined in the last 7 days') +
        '</div>' +
        '<div class="section-label">SUBSCRIPTIONS ENDING SOON — SOONEST FIRST</div>' +
        '<div class="card">' + endingSoon.map(expRow).join('') +
          '<div style="display:flex;gap:.6rem;flex-wrap:wrap;margin-top:.9rem"><button class="btn" data-admin="followups">Go to My follow-ups</button><button class="btn" data-admin="users">Open User Management</button></div></div>' +
        '<div class="grid c2" style="margin-top:1rem">' +
          '<div class="card"><h3 style="margin-bottom:.4rem">Still have time</h3><p style="color:var(--ink-2);font-size:.88rem">Members with the most time left on their subscription.</p>' + stillTime.map(expRow).join('') + '</div>' +
          '<div class="card"><h3 style="margin-bottom:.4rem">User Engagement</h3><p style="color:var(--ink-2);font-size:.9rem">1400 users haven\'t logged in this week. Send them a follow-up before they drop off.</p>' +
          '<div style="margin-top:.6rem">' + followRow('Ahmed Samy', 'Renewal call — subscription ends in 8 days', 'Call First') + followRow('Omar Adel', 'Subscription ends in 3 days', 'Call First') + followRow('Hana Tarek', 'Diet update not submitted yet', 'No Call') + '</div>' +
          '<button class="btn" style="margin-top:.6rem" data-admin="daily">Open Daily summary</button></div>' +
        '</div>' +
        '<div class="section-label">TOOLS</div>' +
        '<div class="grid c3">' +
          toolCard('users', '', 'User Management', 'Every client in one place — open a member to see everything about them', 'users') +
          toolCard('layers', 'blue', 'Workout Programs', 'Your training programs — open one to see its weeks, days and exercises', 'programs') +
          toolCard('dumbbell', 'purple', 'Exercise Library', 'Every exercise with its video and instructions', 'exercises') +
          toolCard('food', '', 'Meal Plans', 'The diet plans you assign, built from the recipes database', 'mealplans') +
          toolCard('book', 'amber', 'Recipes', 'The 2,014-recipe database behind every meal plan', 'recipes') +
          toolCard('calendar', 'blue', 'Daily summary', 'Today\'s new members, check-ins and follow-ups', 'daily') +
          toolCard('chat', '', 'Chat inbox', 'Pick a member and the chat opens in your real WhatsApp', 'chat') +
          toolCard('follow', 'amber', 'My follow-ups', 'Call First, No Call and Done — set by you', 'followups') +
          toolCard('alert', 'red', 'Issue Management', '2 open issues to handle', 'issues') +
          toolCard('help', 'purple', 'Help & explanation', 'Video tutorials for every part of the console', 'help') +
        '</div>' +
        '<div class="section-label">OPEN THE APP</div>' +
        '<div class="card" style="display:flex;flex-wrap:wrap;gap:1rem;align-items:center"><div style="flex:1;min-width:220px"><strong>Open any page as members see it</strong><p style="color:var(--ink-2);font-size:.9rem">Preview the member app exactly the way your members use it.</p></div>' +
        '<button class="btn primary" data-admin="openapp">Open the app</button></div>';
    }

    function bindPage() {
      document.querySelectorAll('[data-clevel]').forEach(function (levelSelect) {
        levelSelect.addEventListener('change', function () {
          saved(SettingsStore.setClientLevel(levelSelect.dataset.clevel, levelSelect.value), 'client.levelSaved');
          renderAdmin();
        });
      });
      document.querySelectorAll('[data-chip]').forEach(function (chipButton) {
        chipButton.addEventListener('click', function () {
          var row = chipButton.closest('.chip-row');
          if (row) row.querySelectorAll('.chip').forEach(function (sibling) { sibling.classList.remove('on'); });
          chipButton.classList.add('on');
        });
      });
      document.querySelectorAll('.seg button').forEach(function (segButton) {
        segButton.addEventListener('click', function () {
          var seg = segButton.closest('.seg'); if (!seg) return;
          seg.querySelectorAll('button').forEach(function (sibling) { sibling.classList.remove('on'); });
          segButton.classList.add('on');
        });
      });
      var uq = document.getElementById('user-q');
      if (uq) uq.addEventListener('input', function () {
        S.userQ = uq.value;
        var tbody = document.querySelector('table.users tbody');
        if (tbody) {
          var query = S.userQ.toLowerCase();
          var rows = USERS.map(function (user, i) { return { u: user, i: i }; })
            .filter(function (entry) { return !query || entry.u.n.toLowerCase().indexOf(query) > -1 || entry.u.e.toLowerCase().indexOf(query) > -1 || entry.u.ph.indexOf(query) > -1; })
            .map(function (entry) { return userRow(entry.u, entry.i); }).join('');
          tbody.innerHTML = rows || '<tr><td colspan="10" style="text-align:center;color:var(--ink-3);padding:1.4rem">No members match your search.</td></tr>';
          bindActions();
        }
      });
      document.querySelectorAll('[data-help]').forEach(function (button) {
        button.addEventListener('click', function () { S.helpIdx = parseInt(button.getAttribute('data-help'), 10); renderAdmin(); });
      });
      document.querySelectorAll('[data-ctab]').forEach(function (tabButton) {
        tabButton.addEventListener('click', function () { S.clientTab = tabButton.getAttribute('data-ctab'); renderAdmin(); window.scrollTo(0, 0); });
      });
      var exq = document.getElementById('ex-q');
      if (exq) exq.addEventListener('input', function () {
        S.exQ = exq.value;
        var tbody = document.getElementById('ex-tbody');
        if (tbody) { tbody.innerHTML = exRowsHtml(); bindActions(); }
        var counter = document.getElementById('ex-count');
        if (counter) counter.textContent = exCountText();
      });
      document.querySelectorAll('[data-exmuscle]').forEach(function (button) {
        button.addEventListener('click', function () { S.exMuscle = button.getAttribute('data-exmuscle'); renderAdmin(); });
      });
      var nq = document.getElementById('nut-q');
      if (nq) nq.addEventListener('input', function () {
        S.nutQ = nq.value;
        var tbody = document.getElementById('nut-tbody');
        if (tbody) { tbody.innerHTML = nutRowsHtml(); bindActions(); }
        var counter = document.getElementById('nut-count');
        if (counter) counter.textContent = nutCountText();
      });
      document.querySelectorAll('[data-nutcat]').forEach(function (button) {
        button.addEventListener('click', function () { S.nutCat = button.getAttribute('data-nutcat'); renderAdmin(); });
      });
      var programSearch = document.getElementById('prog-q');
      if (programSearch) programSearch.addEventListener('input', function () {
        S.progQ = programSearch.value;
        var tbody = document.getElementById('prog-tbody');
        if (tbody) { tbody.innerHTML = progRowsHtml(); bindActions(); }
        var counter = document.getElementById('prog-count');
        if (counter) counter.textContent = progCountText();
      });
      var planSearch = document.getElementById('plan-q');
      if (planSearch) planSearch.addEventListener('input', function () {
        S.planQ = planSearch.value;
        var tbody = document.getElementById('plan-tbody');
        if (tbody) { tbody.innerHTML = planRowsHtml(); bindActions(); }
        var counter = document.getElementById('plan-count');
        if (counter) counter.textContent = planCountText();
      });
      function refreshIssues() {
        var issueList = document.getElementById('issue-list');
        if (issueList) { issueList.innerHTML = issueListHtml(); bindActions(); }
      }
      var issueSearch = document.getElementById('issue-q');
      if (issueSearch) issueSearch.addEventListener('input', function () { S.issueQ = issueSearch.value; refreshIssues(); });
      [['issue-status', 'issueStatus'], ['issue-pri', 'issuePri'], ['issue-type', 'issueType'], ['issue-to', 'issueTo']].forEach(function (filter) {
        var filterSelect = document.getElementById(filter[0]);
        if (filterSelect) filterSelect.addEventListener('change', function () { S[filter[1]] = filterSelect.value; refreshIssues(); });
      });
      document.querySelectorAll('[data-fu]').forEach(function (button) {
        button.addEventListener('click', function () { S.fuWhen = button.getAttribute('data-fu'); renderAdmin(); });
      });
      document.querySelectorAll('[data-check-all]').forEach(function (selectAll) {
        selectAll.addEventListener('change', function () {
          var tbody = document.getElementById(selectAll.getAttribute('data-check-all'));
          if (tbody) tbody.querySelectorAll('input[type="checkbox"]').forEach(function (rowCheckbox) { rowCheckbox.checked = selectAll.checked; });
        });
      });
      bindSettings();
      bindActions();
    }

    function bindActions() {
      document.querySelectorAll('[data-act]').forEach(function (button) {
        if (button.dataset.bound) return; button.dataset.bound = '1';
        button.addEventListener('click', function () {
          var act = button.getAttribute('data-act');
          if (act === 'create-user') createUserModal();
          else if (act === 'view-client') { S.clientIdx = parseInt(button.getAttribute('data-i'), 10); S.clientTab = 'overview'; S.adminPage = 'client'; renderAdmin(); window.scrollTo(0, 0); }
          else if (act === 'call-set') { var cu = USERS[S.clientIdx]; if (cu) { cu.call = button.getAttribute('data-v'); renderAdmin(); toast('Call status updated for ' + cu.n + '.'); } }
          else if (act === 'import') importModal();
          else if (act === 'assign') assignModal(parseInt(button.getAttribute('data-i'), 10));
          else if (act === 'create-issue') createIssueModal();
          else if (act === 'stats') toast('Statistics: 49,362 total members · 3,693 active subscriptions · 218 ending this week.');
          else if (act === 'select10') toast('First 10 members selected for a group task.');
          else if (act === 'resolve') { var i = parseInt(button.getAttribute('data-i'), 10); ISSUES[i].status = ISSUES[i].status === 'RESOLVED' ? 'OPEN' : 'RESOLVED'; renderAdmin(); }
          else if (act === 'fu-done') { button.textContent = 'Done ✓'; button.disabled = true; }
          else if (act === 'play') toast('Tutorial video will play here.');
          else if (act === 'help-prev') { if (S.helpIdx > 0) { S.helpIdx--; renderAdmin(); } }
          else if (act === 'help-next') { if (S.helpIdx < HELP_VIDEOS.length - 1) { S.helpIdx++; renderAdmin(); } }
          else if (act === 'imp-example') { var textarea = document.getElementById('imp-text'); if (textarea) textarea.value = 'Omar Adel, omar.adel@mail.com, +20 102 778 3315\nHana Tarek, hana.t@mail.com, +20 112 630 5518'; }
          else if (act === 'imp-run') runImport();
          else if (act === 'view-program') { S.programIdx = parseInt(button.getAttribute('data-i'), 10); S.progWeek = 1; S.adminPage = 'program'; renderAdmin(); window.scrollTo(0, 0); }
          else if (act === 'prog-week') { S.progWeek = parseInt(button.getAttribute('data-v'), 10) || 1; renderAdmin(); }
          else if (act === 'view-plan') { S.planIdx = parseInt(button.getAttribute('data-i'), 10); S.adminPage = 'mealplan'; renderAdmin(); window.scrollTo(0, 0); }
          else if (act === 'view-ex') exModal(parseInt(button.getAttribute('data-i'), 10));
          else if (act === 'create-program') createProgramModal();
          else if (act === 'create-plan') createPlanModal();
          else if (act === 'create-exercise') createExerciseModal();
          else if (act === 'hide-banner') { S.hideProgBanner = true; renderAdmin(); }
          else if (act === 'prog-templates') toast('Program templates: duplicate any program from the library and adjust its weeks and days.');
        });
      });
    }
