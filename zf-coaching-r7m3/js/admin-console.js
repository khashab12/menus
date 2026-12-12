    var ADMIN_NAV = [
      { g: 'nav.coaching', links: [
        { id: 'dashboard', k: 'nav.dashboard', i: 'grid' },
        { id: 'users', k: 'nav.users', i: 'users' },
        { id: 'chat', k: 'nav.chat', i: 'chat' },
        { id: 'followups', k: 'nav.followups', i: 'follow' },
        { id: 'issues', k: 'nav.issues', i: 'alert', count: function () { return ISSUES.filter(function (issue) { return issue.status === 'OPEN'; }).length; } }
      ]},
      { g: 'nav.library', links: [
        { id: 'programs', k: 'nav.programs', i: 'layers' },
        { id: 'exercises', k: 'nav.exercises', i: 'dumbbell' },
        { id: 'mealplans', k: 'nav.mealplans', i: 'food' },
        { id: 'recipes', k: 'nav.recipes', i: 'book' }
      ]},
      { g: 'nav.system', links: [
        { id: 'openapp', k: 'nav.openapp', i: 'app' },
        { id: 'help', k: 'nav.help', i: 'help' },
        { id: 'settings', k: 'nav.settings', i: 'gear' }
      ]}
    ];
    // Old page ids (bookmarked state, links in older copy) land on the page that replaced them.
    var ADMIN_PAGE_ALIASES = { daily: 'dashboard' };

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
        '<div class="brand"><div class="brand-mark">ZF</div><div><div class="brand-name">' + esc(SettingsStore.section('account').businessName || 'ZF Coaching') + '</div><div class="brand-sub">Coach console</div></div></div>' +
        '<div class="side-search"><span class="mag">' + I.search + '</span><input id="side-q" type="text" placeholder="Search..." aria-label="Search" /><kbd>Ctrl K</kbd></div>' +
        '<nav class="side-nav">';
      ADMIN_NAV.forEach(function (navGroup) {
        html += '<div class="side-group"><h4>' + TH(navGroup.g) + '</h4>';
        navGroup.links.forEach(function (navItem) {
          var active = S.adminPage === navItem.id || (S.adminPage === 'client' && navItem.id === 'users') || (S.adminPage === 'program' && navItem.id === 'programs') || (S.adminPage === 'mealplan' && navItem.id === 'mealplans');
          var count = navItem.count ? navItem.count() : 0;
          html += '<button class="side-link' + (active ? ' active' : '') + '" data-admin="' + navItem.id + '">' + ic(navItem.i) + '<span>' + TH(navItem.k) + '</span>' +
            (count ? '<span class="count">' + count + '</span>' : '') + '</button>';
        });
        html += '</div>';
      });
      html += '</nav>' +
        sideUser() +
      '</aside>';
      return html;
    }

    function sideUser() {
      var account = SettingsStore.section('account');
      var avatar = account.photo ? '<img class="avatar" src="' + esc(account.photo) + '" alt="" />' : '<div class="avatar">' + esc(initials(account.ownerName || 'Admin')) + '</div>';
      return '<div class="side-user">' + avatar + '<div style="min-width:0"><div class="nm">' + esc(account.ownerName || 'Admin') + '</div><div class="rl">' + esc(account.ownerEmail) + '</div></div>' +
        '<button class="btn ghost sm" data-logout title="Sign out" aria-label="Sign out" style="margin-left:auto">' + I.logout + '</button></div>';
    }

    function renderAdmin() {
      if (ADMIN_PAGE_ALIASES[S.adminPage]) S.adminPage = ADMIN_PAGE_ALIASES[S.adminPage];
      var pages = {
        dashboard: pageDashboard, users: pageUsers, client: pageClient, issues: pageIssues,
        chat: pageChat, followups: pageFollowups, help: pageHelp, openapp: pageOpenApp, settings: pageSettings,
        programs: pagePrograms, program: pageProgram, exercises: pageExercises,
        mealplans: pageMealPlans, mealplan: pageMealPlan, recipes: pageRecipesAdmin
      };
      var titles = { client: 'Client profile', program: T('term.program'), mealplan: T('term.mealplan') };
      ADMIN_NAV.forEach(function (navGroup) { navGroup.links.forEach(function (navItem) { titles[navItem.id] = T(navItem.k); }); });
      app.innerHTML = '<div class="shell">' + adminSidebar() +
        '<div class="main"><div class="topbar"><button class="btn ghost sm" data-menu="admin" aria-label="Open menu">' + I.menu + '</button>' +
        '<span class="tb-title">' + esc(titles[S.adminPage] || 'Admin console') + '</span></div>' +
        '<div class="content">' + (pages[S.adminPage] || pageDashboard)() + '</div></div></div>' +
        '<div class="scrim" data-scrim></div><div id="modal-root"></div>';
      bindShell('admin');
      Motion.page(app, 'admin/' + S.adminPage + '/' + (S.adminPage === 'settings' ? S.settingsTab : ''));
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

    function expRow(entry) {
      var user = entry.u, digits = user.ph.replace(/[^0-9]/g, '');
      return '<div class="member-row"><button class="exp-main" data-act="view-client" data-i="' + entry.i + '"><span class="avatar ' + user.color + '">' + initials(user.n) + '</span>' +
        '<span style="min-width:0"><span class="nm">' + esc(user.n) + '</span><span class="em">' + esc(user.sub) + '</span></span></button>' +
        '<span style="margin-left:auto;display:flex;gap:.5rem;align-items:center;flex-wrap:wrap;justify-content:flex-end">' + daysBadge(user) + statusBadge(user.call) +
        '<a class="wa-ic" href="' + waLink(digits) + '" target="_blank" rel="noopener" title="Chat on WhatsApp" aria-label="Chat on WhatsApp">' + I.wa + '</a></span></div>';
    }
    function pageDashboard() {
      var byDaysLeft = USERS.map(function (user, i) { return { u: user, i: i }; }).sort(function (first, second) { return daysLeft(first.u) - daysLeft(second.u); });
      var active = USERS.filter(function (user) { return daysLeft(user) > 0; }).length;
      var endingWeek = USERS.filter(function (user) { return daysLeft(user) <= 7; }).length;
      var callFirst = byDaysLeft.filter(function (entry) { return entry.u.call === 'Call First'; });
      var pending = byDaysLeft.filter(function (entry) { return entry.u.quiz === 'Pending' || entry.u.wo === 'Pending' || entry.u.diet === 'Pending'; });
      var openIssues = ISSUES.filter(function (issue) { return issue.status !== 'RESOLVED'; });
      var name = splitName(SettingsStore.section('account').ownerName)[0];
      return '<div class="page-head hero-head"><div><p class="eyebrow">' + new Date().toLocaleDateString('en-GB', { weekday: 'long', day: 'numeric', month: 'long' }) + '</p><h1>' + (name && name !== 'Admin' ? 'Hi ' + esc(name) : 'Today') + '</h1></div>' +
        '<div class="spacer"></div><button class="btn primary" data-act="create-user">' + ic('plus') + ' New client</button></div>' +
        '<div class="grid c4">' +
          statCard('Active clients', String(active), 'of ' + USERS.length + ' on your list') +
          statCard('Ending this week', String(endingWeek), 'renewals to follow up', endingWeek ? 'red' : '') +
          statCard('To call first', String(callFirst.length), 'marked Call First', callFirst.length ? 'amber' : '') +
          statCard('Open issues', String(openIssues.length), 'support tickets', openIssues.length ? 'amber' : '') +
        '</div>' +
        '<div class="grid c2-wide section-gap">' +
          '<div class="card"><div class="card-head"><h3>Renewals coming up</h3><button class="btn ghost sm" data-admin="followups">All follow-ups</button></div>' +
            byDaysLeft.slice(0, 5).map(expRow).join('') + '</div>' +
          '<div class="card"><div class="card-head"><h3>Waiting on updates</h3><button class="btn ghost sm" data-admin="users">All clients</button></div>' +
            (pending.length ? pending.slice(0, 5).map(function (entry) {
              var missing = [['Quiz', entry.u.quiz], ['Workout', entry.u.wo], ['Diet', entry.u.diet]].filter(function (part) { return part[1] === 'Pending'; }).map(function (part) { return part[0]; }).join(', ');
              return '<button class="list-row" data-act="view-client" data-i="' + entry.i + '"><span class="avatar ' + entry.u.color + '">' + initials(entry.u.n) + '</span><span class="grow"><span class="nm">' + esc(entry.u.n) + '</span><span class="em">' + missing + ' pending</span></span></button>';
            }).join('') : '<p class="muted">Everyone is up to date.</p>') +
            (openIssues.length ? '<div class="card-head section-gap"><h3>Open issues</h3><button class="btn ghost sm" data-admin="issues">All issues</button></div>' + openIssues.slice(0, 3).map(function (issue) {
              return '<div class="kv"><span><strong>' + esc(issue.t) + '</strong><small>' + esc(issue.id) + ' · ' + esc(issue.to) + '</small></span>' + (issue.status === 'OPEN' ? '<span class="badge red">Open</span>' : '<span class="badge amber">Waiting</span>') + '</div>';
            }).join('') : '') +
          '</div>' +
        '</div>';
    }

    function bindPage() {
      document.querySelectorAll('[data-clevel]').forEach(function (levelSelect) {
        levelSelect.addEventListener('change', function () {
          saved(SettingsStore.setClientLevel(levelSelect.dataset.clevel, levelSelect.value), 'client.levelSaved');
          renderAdmin();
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
          var matches = filteredUsers();
          tbody.innerHTML = matches.map(function (entry) { return userRow(entry.u, entry.i); }).join('') || '<tr><td colspan="10" class="empty-row">No clients match these filters.</td></tr>';
          var count = document.querySelector('.page-head .sub');
          if (count) count.textContent = 'Showing ' + matches.length + ' of ' + USERS.length;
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
      document.querySelectorAll('[data-ufilter]').forEach(function (filterSelect) {
        filterSelect.addEventListener('change', function () { S[filterSelect.getAttribute('data-ufilter')] = filterSelect.value; renderAdmin(); });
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
          else if (act === 'clear-filters') { S.userQ = ''; ['uTime', 'uPlan', 'uCoach', 'uCall', 'uPending'].forEach(function (key) { S[key] = ''; }); renderAdmin(); }
          else if (act === 'resolve') { var i = parseInt(button.getAttribute('data-i'), 10); ISSUES[i].status = ISSUES[i].status === 'RESOLVED' ? 'OPEN' : 'RESOLVED'; renderAdmin(); }
          else if (act === 'fu-done') { button.textContent = 'Done ✓'; button.disabled = true; }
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
