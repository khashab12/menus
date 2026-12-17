// The app shell: sidebar, icon rail, flyouts, top bar, the account menu,
// notifications, the top search, popovers and the two ways into a page
// (goAdmin and goMember). It was inline in index.html until Batch 0; the
// code is unchanged, only the file moved.

    /* Every word the shell shows goes through tr(). A key with no entry in the
       language file falls back to the English written here, so a missing
       translation shows a real word and never a bare key. */
    function trOr(key, english) {
      var f = window.tr;
      if (typeof f !== 'function') return english;
      var out = f(key);
      return out === key ? english : out;
    }
    /* Shell follows the reference coach app literally: expanded labeled
       sidebar, collapsed icon rail with a pinned light-gray subpanel,
       black hover flyouts, icon top bar. The client's own requirements
       (dashboard summary, client columns, potential clients) live inside. */
    function clientCounts() {
      var c = (COUNTS && COUNTS.clients) || {};
      var members = USERS.filter(function (u) { return !u.archived; });
      function mc(fn) { return members.filter(fn).length; }
      function pick(key, fallback) { return c[key] == null ? fallback : c[key]; }
      return {
        members: members,
        all: pick('all', members.length),
        connected: pick('connected', mc(isConnectedMember)),
        offline: pick('offline', mc(function (u) { return !isConnectedMember(u); })),
        waiting: pick('waitingActivation', 0),
        needProg: pick('needProgramming', 0),
        endingWeek: pick('endingWeek', 0),
        pending: pick('pendingPayment', mc(function (u) { return u.paid === 'Pending'; })),
        expired: pick('expired', 0),
        archived: pick('archived', 0),
        newThisMonth: pick('newThisWeek', 0)
      };
    }
    function adminNavSections() {
      // Sections the owner asked to keep out of the sidebar. Their pages still
      // exist and still open by their own route; they are just not offered here.
      var c = clientCounts();
      var clientSubs = [
        { t: trOr('nav.allClients', 'All Clients'), page: 'users', i: 'users', apply: ['userFilter', 'all'], count: c.all },
        { t: trOr('nav.connected', 'Connected'), page: 'users', i: 'checkcircle', apply: ['userFilter', 'connected'], count: c.connected },
        { t: trOr('nav.offline', 'Offline'), page: 'users', i: 'moon', apply: ['userFilter', 'offline'], count: c.offline },
        { t: trOr('nav.waitingActivation', 'Waiting Activation'), page: 'users', i: 'clock', apply: ['userFilter', 'waiting-activation'], count: c.waiting },
        { t: trOr('nav.needProgramming', 'Need Programming'), page: 'users', i: 'dumbbell', apply: ['userFilter', 'need-programming'], count: c.needProg },
        { t: trOr('nav.archived', 'Archived'), page: 'users', i: 'layers', apply: ['userFilter', 'archived'], count: c.archived },
        { sep: true }
      ];
      if (!S.accountRole || S.accountRole === 'admin') {
        // The people waiting for the owner's answer: new sign-ups and renewals.
        var openRequests = (typeof REQUESTS !== 'undefined' && REQUESTS && REQUESTS.rows && S.adminPage === 'requests' && S.reqTab !== 'closed')
          ? REQUESTS.open : ((typeof LIFE_SUMMARY !== 'undefined' && LIFE_SUMMARY && LIFE_SUMMARY.requests) ? LIFE_SUMMARY.requests.length : null);
        clientSubs.unshift({ t: trOr('life.navRequests', 'Requests'), page: 'requests', i: 'clipcheck', count: openRequests });
        clientSubs.push({ t: trOr('life.navPaused', 'Paused'), page: 'users', i: 'clock', apply: ['userFilter', 'paused'] });
        clientSubs.push({ t: trOr('nav.accountsAccess', 'Accounts & access'), page: 'accounts', i: 'gear' });
      }
      var libraryPanel = [
        { headline: trOr('nav.trainingSection', '1 · Training') },
        { t: trOr('nav.exercises', 'Exercises'), page: 'exercises', i: 'dumbbell' },
        { t: trOr('nav.sections', 'Sections'), page: 'sections', i: 'layers' },
        { t: trOr('nav.workouts', 'Workouts'), page: 'workouts', i: 'follow' },
        { t: trOr('nav.programs', 'Programs'), page: 'programs', i: 'layers' },
        { headline: trOr('nav.dietSection', '2 · Diet') },
        { t: trOr('nav.ingredients', 'Ingredients'), page: 'ingredients', i: 'food' },
        { t: trOr('nav.recipes', 'Recipes'), page: 'recipes', i: 'book' },
        { t: trOr('nav.recipeBooks', 'Recipe Books'), page: 'recipebooks', i: 'book' },
        { t: trOr('nav.mealPlanTemplates', 'Meal Plan Templates'), page: 'mealplans', i: 'food' },
        { t: trOr('nav.formsSection', '3 · Forms & Questionnaires'), page: 'forms', i: 'quiz', headlineItem: true },
        { t: trOr('nav.tasksSection', '4 · Tasks'), page: 'tasks', i: 'clipcheck', headlineItem: true },
        { t: trOr('nav.metricGroupsSection', '5 · Metric Groups'), page: 'metricgroups', i: 'chart', headlineItem: true },
        { t: trOr('nav.knowledgeSection', '6 · Knowledge Base (FAQ)'), page: 'knowledge', i: 'help', headlineItem: true },
        { t: trOr('nav.coursesSection', '7 · Courses'), page: 'courses', i: 'book', headlineItem: true },
        { t: trOr('nav.documentsSection', '8 · Documents (Clients info)'), page: 'documents', i: 'layers', headlineItem: true },
        { t: trOr('nav.lists', 'Lists'), page: 'list-options', i: 'list', headlineItem: true }
      ];
      return [
        { id: 'overview', t: trOr('nav.dashboard', 'Dashboard'), i: 'grid', page: 'dashboard', subs: [
          { t: trOr('nav.dashboard', 'Dashboard'), page: 'dashboard', i: 'grid' },
          { t: trOr('nav.dailySummary', 'Daily summary'), page: 'daily', i: 'calendar' }
        ]},
        { id: 'clients', t: trOr('nav.clients', 'Clients'), i: 'users', page: 'users', subs: clientSubs.concat([
          { sep: true },
          { t: trOr('nav.checkinFollowUp', 'Check-in follow-up'), page: 'followup', i: 'clipcheck', count: (window.FOLLOW_UP && window.FOLLOW_UP.today) || 0 },
          { t: trOr('nav.potentialClients', 'Potential clients'), page: 'potential', i: 'spark', apply: ['potStatus', 'All'], count: POTENTIAL.length }
        ])},
        { id: 'library', t: trOr('nav.library', 'Library'), i: 'book', page: 'exercises', subs: libraryPanel, panelSubs: libraryPanel },
        { id: 'tools', t: trOr('nav.tools', 'Tools'), i: 'chart', page: 'tools', subs: [
          { t: trOr('nav.bmrKatch', 'BMR — Katch-McArdle'), page: 'tools', i: 'chart', apply: ['toolTab', 'bmr-katch'] },
          { t: trOr('nav.bmrMifflin', 'BMR — Mifflin-St Jeor'), page: 'tools', i: 'chart', apply: ['toolTab', 'bmr-mifflin'] },
          { t: trOr('nav.macroDistribution', 'Macro Distribution'), page: 'tools', i: 'chart', apply: ['toolTab', 'macros'] },
          { t: trOr('nav.waterIntake', 'Water Intake'), page: 'tools', i: 'food', apply: ['toolTab', 'water'] }
        ]},
        { id: 'inbox', t: trOr('nav.inbox', 'Inbox'), i: 'chat', page: 'chat', noFly: true, subs: [
          { t: trOr('nav.inbox', 'Inbox'), page: 'chat', i: 'chat' },
          { t: trOr('nav.issueManagement', 'Issue Management'), page: 'issues', i: 'alert', apply: ['issueStatus', 'All'], count: ISSUES.length }
        ]},
        { id: 'booking', t: trOr('nav.booking', 'Booking'), i: 'calendar', page: 'booking-calendar', subs: [
          { t: trOr('nav.calendar', 'Calendar'), page: 'booking-calendar', i: 'calendar' },
          { t: trOr('nav.sessionTypes', 'Session Types'), page: 'session-types', i: 'clock' },
          { t: trOr('nav.availability', 'Availability'), page: 'availability', i: 'checkcircle' },
          { t: trOr('nav.bookingActivities', 'Booking Activities'), page: 'booking-activities', i: 'list' }
        ]},
        { id: 'automation', t: trOr('nav.automation', 'Automation'), i: 'nodes', page: 'onboarding', subs: [
          { t: trOr('nav.onboardingFlow', 'Onboarding Flow'), page: 'onboarding', i: 'nodes' },
          { t: trOr('nav.autoflow', 'Autoflow'), page: 'autoflow', i: 'spark' }
        ]},
        { id: 'ondemand', hidden: true, t: trOr('nav.ondemand', 'On-demand'), i: 'folderplay', page: 'ondemand', subs: [
          { t: trOr('nav.resourceCollections', 'Resource Collections'), page: 'ondemand', i: 'folderplay', apply: ['ondemandTab', 'resources'] },
          { t: trOr('nav.workoutCollections', 'Workout Collections'), page: 'ondemand', i: 'dumbbell', apply: ['ondemandTab', 'workouts'] },
          { t: trOr('nav.ondemandPrograms', 'On-demand Programs'), page: 'ondemand', i: 'layers', apply: ['ondemandTab', 'programs'] }
        ]},
        { id: 'community', hidden: true, t: trOr('nav.communityForums', 'Community Forums'), i: 'network', page: 'forums', noFly: true, subs: FORUMS.map(function (f, i) {
          return { t: f.n, page: 'forums', i: 'network', apply: ['forumIdx', i], count: f.members };
        })},
        { id: 'payment', hidden: true, t: trOr('nav.paymentPackages', 'Payment & Packages'), i: 'card', page: 'packages', subs: [
          { t: trOr('nav.packages', 'Packages'), page: 'packages', i: 'card' },
          { t: trOr('nav.paymentActivity', 'Payment Activity'), page: 'payment-activity', i: 'list' },
          { t: trOr('nav.balance', 'Balance'), page: 'balance', i: 'chart' },
          { t: trOr('nav.setupPayment', 'Setup Payment'), page: 'setup-payment', i: 'gear' },
          { t: trOr('nav.coachBios', 'Coach Bios'), page: 'coach-bios', i: 'users' }
        ], panelSubs: [
          { t: trOr('nav.packages', 'Packages'), page: 'packages', i: 'card' },
          { t: trOr('nav.sequences', 'Sequences'), page: 'sequences', i: 'follow' },
          { t: trOr('nav.paymentActivity', 'Payment Activity'), page: 'payment-activity', i: 'list' },
          { t: trOr('nav.balance', 'Balance'), page: 'balance', i: 'chart', pill: trOr('nav.newBadge', 'NEW') },
          { t: trOr('nav.setupPayment', 'Setup Payment'), page: 'setup-payment', i: 'gear' },
          { t: trOr('nav.coachBios', 'Coach Bios'), page: 'coach-bios', i: 'users' }
        ]},
        { id: 'quickstart', hidden: true, t: trOr('nav.quickStart', 'Quick Start Guide'), i: 'rocket', page: 'quickstart', bottom: true, subs: [
          { t: trOr('nav.quickStart', 'Quick Start Guide'), page: 'quickstart', i: 'rocket' },
          { t: trOr('nav.openApp', 'Open the app'), page: 'openapp', i: 'app' },
          { t: trOr('nav.productUpdates', 'Product Updates'), page: 'product-updates', i: 'mega' }
        ]},
        { id: 'marketplace', hidden: true, t: trOr('nav.marketplace', 'Marketplace'), i: 'store', page: 'marketplace', bottom: true, blue: true, noFly: true, subs: [
          { t: trOr('nav.marketplace', 'Marketplace'), page: 'marketplace', i: 'store' }
        ]}
      ];
      // Sections the owner asked to keep out of the sidebar. Their pages still
      // open by their own route; they are just not offered in the menu.
      return secs.filter(function (sec) { return !sec.hidden; });
    }
    var PAGE_SECTION = {
      dashboard: 'overview', daily: 'overview',
      users: 'clients', client: 'clients', potential: 'clients', accounts: 'clients', requests: 'clients',
      exercises: 'library', workouts: 'library', sections: 'library', programs: 'library', program: 'library',
      tasks: 'library', forms: 'library', mealplans: 'library', mealplan: 'library', recipes: 'library',
      ingredients: 'library', recipebooks: 'library', metricgroups: 'library', help: 'library',
      difficulty: 'library', courses: 'library', documents: 'library',
      tools: 'tools', followup: 'clients',
      chat: 'inbox', issues: 'inbox',
      'booking-calendar': 'booking', 'session-types': 'booking', availability: 'booking', 'booking-activities': 'booking',
      onboarding: 'automation', autoflow: 'automation', ondemand: 'ondemand', forums: 'community',
      packages: 'payment', 'payment-activity': 'payment', balance: 'payment', 'setup-payment': 'payment',
      'coach-bios': 'payment', sequences: 'payment', 'list-options': 'library',
      quickstart: 'quickstart', openapp: 'quickstart', 'product-updates': 'quickstart',
      knowledge: 'library', marketplace: 'marketplace', settings: 'overview'
    };
    function activeSection() {
      var id = PAGE_SECTION[S.adminPage] || 'overview';
      var secs = adminNavSections();
      for (var i = 0; i < secs.length; i++) if (secs[i].id === id) return secs[i];
      return secs[0];
    }
    function subIsOn(s) {
      if (s.page !== S.adminPage) return false;
      if (s.apply) return String(S[s.apply[0]]) === String(s.apply[1]);
      if (S.adminPage === 'users') return (S.userFilter || 'all') === 'all';
      return true;
    }
    function flyPanelHtml(sec, activePage, attr) {
      // No heading: the section's own name is already the first thing inside the
      // panel for half the sections, and a panel that says "Dashboard" above an
      // item called "Dashboard" reads as two screens.
      return '<div class="fly-panel ev-fly" data-flypanel="' + sec.id + '" role="menu">' +
        (sec.subs || []).map(function (s) {
          if (s.sep) return '<div class="fly-sep"></div>';
          if (s.headline) return '<div class="fly-headline">' + esc(s.headline) + '</div>';
          var apply = s.apply ? ' data-apply-key="' + s.apply[0] + '" data-apply-val="' + s.apply[1] + '"' : '';
          return '<button class="fly-item' + (subIsOn(s) ? ' on' : '') + '" ' + attr + '="' + s.page + '"' + apply + ' role="menuitem">' +
            (s.i ? ic(s.i) : '') + '<span>' + esc(s.t) + '</span>' + (s.count != null ? '<span class="cnt">' + s.count + '</span>' : '') + '</button>';
        }).join('') + '</div>';
    }
    function evSideHtml(rail, overlay) {
      var secs = adminNavSections().filter(function (sec) { return !sec.hidden; });
      var act = activeSection().id;
      function link(sec) {
        // A section with nothing under it gets no panel: an empty black box next
        // to the sidebar reads as a menu that failed to open.
        var hasChildren = (sec.subs || []).some(function (sub) { return !sub.sep && !sub.headline; });
        var h = '<button class="ev-link' + (act === sec.id ? ' active' : '') + '" data-section="' + sec.id + '"' +
          (sec.noFly || !hasChildren ? '' : ' data-fly="' + sec.id + '" aria-haspopup="menu"') +
          (rail ? ' data-tip="' + esc(sec.t) + '" title="' + esc(sec.t) + '"' : '') + '>' +
          '<span' + (sec.blue ? ' style="color:var(--ev-blue)"' : '') + '>' + ic(sec.i) + '</span><span class="lbl">' + esc(sec.t) + '</span></button>';
        if (!sec.noFly && hasChildren) h += flyPanelHtml(sec, S.adminPage, 'data-admin');
        return h;
      }
      return '<aside class="ev-side' + (rail ? ' ev-rail' : '') + (overlay ? ' ev-overlay' : '') + '" id="' + (overlay ? 'ev-overlay' : 'ev-side') + '">' +
        '<div class="ev-side-top">' +
          (rail
            ? '<button class="ev-icon-btn" data-nav-toggle title="' + trOr('nav.expandSidebar', 'Expand sidebar') + '" aria-label="' + trOr('nav.expandSidebar', 'Expand sidebar') + '"><span style="font-weight:800;color:var(--ev-blue)">ZF</span></button>'
            : '<div class="ev-wordmark">ZF <span>Coaching</span></div><button class="ev-icon-btn" data-nav-toggle title="' + trOr('nav.collapseSidebar', 'Collapse sidebar') + '" aria-label="' + trOr('nav.collapseSidebar', 'Collapse sidebar') + '">' + ic('panel') + '</button>') +
        '</div>' +
        '<nav class="ev-nav">' + secs.filter(function (s) { return !s.bottom; }).map(link).join('') + '</nav>' +
        '<div class="ev-side-bottom">' +
          secs.filter(function (s) { return s.bottom; }).map(link).join('') +
          '<button class="ev-coach" data-account-menu aria-haspopup="menu"><span class="avatar">ZF</span><span class="lbl">' + esc(COACH.name) + '</span></button>' +
          // The way out is a row of its own: a menu behind a name is not a door
          // anyone finds, and a coach who cannot leave his own account is stuck.
          '<button class="ev-link ev-logout" data-logout title="' + esc(trOr('nav.logOut', 'Log out')) + '"><span>' + ic('logout') + '</span><span class="lbl">' + esc(trOr('nav.logOut', 'Log out')) + '</span></button>' +
        '</div></aside>';
    }
    function evSubpanelHtml() {
      var sec = activeSection();
      var subs = sec.panelSubs || sec.subs;
      var c = clientCounts();
      var extra = '';
      if (sec.id === 'clients') {
        extra = S.showMoreSeg
          ? '<button class="ev-sub-item" data-admin="users" data-apply-key="userFilter" data-apply-val="pending-payment">' + ic('eye') + '<span>Pending</span><span class="cnt">' + c.pending + '</span></button>' +
            '<button class="ev-sub-item" data-seg-more><span>' + trOr('nav.showMore', 'Hide') + '</span>' + ic('chevd') + '</button>'
          : '<button class="ev-sub-item" data-seg-more><span>' + trOr('nav.showMore', 'Show more') + '</span>' + ic('chevd') + '</button>';
      }
      // The real address a coach sends clients to. On a local address there is
      // nothing useful to share, so the block is not shown at all.
      var shareableAddress = COACH.invite && !/^(localhost|127\.0\.0\.1|0\.0\.0\.0)(:\d+)?$/.test(COACH.invite);
      var invite = sec.id === 'clients' && shareableAddress
        ? '<div class="ev-invite"><div class="lbl">' + trOr('nav.appAddress', 'YOUR APP ADDRESS') + '</div><div class="link"><span>' + esc(COACH.invite) + '</span>' +
          '<button data-copy-invite title="' + trOr('nav.copyAppAddress', 'Copy app address') + '" aria-label="' + trOr('nav.copyAppAddress', 'Copy app address') + '">' + ic('copy') + '</button></div></div>'
        : '';
      return '<aside class="ev-subpanel" id="ev-subpanel">' +
        '<div class="ev-sub-head"><span style="flex:1">' + esc(sec.t) + '</span>' +
        (sec.id === 'clients' ? '<button class="ev-icon-btn" data-act="manage-segments" title="' + trOr('nav.manageSegments', 'Manage Segments') + '" aria-label="' + trOr('nav.manageSegments', 'Manage Segments') + '">' + ic('gear') + '</button>' : '') +
        '</div>' +
        '<nav class="ev-sub-nav">' +
          subs.map(function (s) {
            if (s.sep) return '<div class="ev-sub-sep"></div>';
            if (s.headline) return '<div class="ev-sub-headline">' + esc(s.headline) + '</div>';
            var apply = s.apply ? ' data-apply-key="' + s.apply[0] + '" data-apply-val="' + s.apply[1] + '"' : '';
            return '<button class="ev-sub-item' + (s.indent ? ' indent' : '') + (s.headlineItem ? ' headline-item' : '') + (subIsOn(s) ? ' on' : '') + '" data-admin="' + s.page + '"' + apply + '>' +
              '<span>' + esc(s.t) + '</span>' +
              (s.pill ? '<span class="new-pill" style="margin-left:auto;background:var(--blue-soft);color:var(--blue);font-size:.6rem;font-weight:800;border-radius:4px;padding:.08rem .32rem">' + s.pill + '</span>' : '') +
              (s.count != null ? '<span class="cnt">' + s.count + '</span>' : '') + '</button>';
          }).join('') + extra +
        '</nav>' + invite + '</aside>';
    }
    function evTopbarHtml() {
      var unread = NOTIFICATIONS.filter(function (n) { return n.unread; }).length;
      return '<div class="ev-topbar">' +
        '<button class="ev-icon-btn" data-subpanel-toggle title="' + trOr('nav.togglePanel', 'Toggle panel') + '" aria-label="' + trOr('nav.togglePanel', 'Toggle panel') + '">' + ic('list') + '</button>' +
        (S.navMode === 'hidden'
          ? '<button class="ev-icon-btn" data-nav-toggle aria-label="' + trOr('nav.openMenu', 'Open menu') + '" id="ev-burger">' + ic('menu') + '</button>'
          : '<button class="ev-icon-btn" data-menu="admin" aria-label="' + trOr('nav.openMenu', 'Open menu') + '" style="display:none" id="ev-burger">' + ic('menu') + '</button>') +
        '<span class="spacer"></span>' +
        '<span class="ev-search-wrap"><button class="ev-icon-btn ev-tip" data-top-search data-tip="' + trOr('nav.searchClients', 'Search clients') + '" aria-label="' + trOr('nav.searchClients', 'Search clients') + '">' + ic('search') + '</button><span id="ev-search-slot"></span></span>' +
        '<button class="ev-icon-btn ev-tip" data-admin="help" data-tip="' + trOr('nav.helpGuides', 'Help &amp; Guides') + '" aria-label="' + trOr('nav.helpGuides', 'Help and Guides') + '">' + ic('book') + '</button>' +
        '<button class="ev-icon-btn ev-tip" data-admin="product-updates" data-tip="' + trOr('nav.productUpdates', 'Product Updates') + '" aria-label="' + trOr('nav.productUpdates', 'Product Updates') + '">' + ic('mega') + '</button>' +
        '<button class="ev-icon-btn ev-tip" data-admin="tasks" data-tip="' + trOr('nav.tasksSection', 'Tasks') + '" aria-label="' + trOr('nav.tasksSection', 'Tasks') + '">' + ic('clipcheck') + '</button>' +
        '<button class="ev-icon-btn ev-tip" data-admin="quickstart" data-tip="' + tr('label.resources') + '" aria-label="' + tr('label.resources') + '">' + ic('rocket') + '</button>' +
        '<button class="ev-icon-btn ev-tip" data-notifications data-tip="' + trOr('nav.notificationCenter', 'Notifications') + '" aria-label="' + trOr('nav.notificationCenter', 'Notifications') + '">' + ic('bell') +
          (unread ? '<span class="ev-badge-dot">' + unread + '</span>' : '') + '</button>' +
        // The language, where the rest of the app's own controls live. It reads as
        // the language you would get, not the one you are in.
        (window.zfTheme ? window.zfTheme.button('ev-icon-btn') : '') +
        '<button class="ev-lang-btn ev-icon-btn" data-lang-switch type="button" title="' + tr('lang.switchTitle') + '" aria-label="' + tr('lang.switchTitle') + '" style="font-weight:800;font-size:.72rem;letter-spacing:.06em;min-width:2.6rem">' + (lang() === 'en' ? 'AR' : 'EN') + '</button>' +
      '</div>';
    }
    function renderAdmin() {
      // Save whatever changed before re-rendering: the screen check below can
      // reload from the database, which would throw an unsaved edit away.
      var page = S.adminPage || 'dashboard';
      var done = function () {
        var signature = screenSignature(page);
        // Still loading for the first time: wait for that load, then draw. Going
        // to refreshAdmin here sent the same requests a second time.
        if (SCREEN_SIG[page] !== signature && typeof SCREEN_LOADING !== 'undefined' && SCREEN_LOADING[page]) {
          SCREEN_LOADING[page].then(function () { renderAdmin(); }, function () { renderAdmin(); });
          return;
        }
        if (SCREEN_SIG[page] !== signature) { refreshAdmin(page); return; }
        renderAdminNow();
      };
      var saving = (typeof flushChanges === 'function') ? flushChanges() : null;
      if (saving && typeof saving.then === 'function') { saving.then(done, done); return; }
      done();
    }
    // What the frame around a screen is made of: the sidebar, the subpanel and the
    // top bar. A change that leaves all of it alone only has to redraw .content,
    // so tapping a filter on the client list no longer rebuilds the whole page.
    var SHELL_SIG = null;
    var NAV_W = null;
    function shellSignature() {
      var unread = (NOTIFICATIONS || []).filter(function (n) { return n.unread; }).length;
      // The language is part of the frame: switching it has to redraw the sidebar
      // and the drawer, not just the screen inside them. Without it the content
      // turned English and the menu beside it stayed Arabic.
      return JSON.stringify([S.adminPage, S.navMode, S.subpanelOpen, S.showMoreSeg,
        S.accountRole || '', COACH.invite || '', unread, COUNTS || null,
        (typeof window.lang === 'function' ? window.lang() : '')]);
    }
    // The sidebar and the flyouts mark the segment a screen is filtered to. When
    // the frame is kept they are the only part of it that has to follow a filter
    // change, so the mark is moved instead of the whole frame being rebuilt.
    function syncNavActive() {
      document.querySelectorAll('.ev-sub-item[data-admin], .fly-item[data-admin]').forEach(function (b) {
        var page = b.getAttribute('data-admin');
        var key = b.getAttribute('data-apply-key');
        var val = b.getAttribute('data-apply-val');
        var on = page === S.adminPage && (key
          ? String(S[key]) === String(val)
          : (S.adminPage === 'users' ? (S.userFilter || 'all') === 'all' : true));
        b.classList.toggle('on', on);
      });
    }
    // The few shell attributes that also appear inside a screen: a card's "Back to
    // the dashboard", a member link, a log out button. bindShell binds them for the
    // whole page; a screen drawn inside a frame that is kept binds its own.
    function bindContentChrome(root) {
      root.querySelectorAll('[data-admin]').forEach(function (b) {
        b.addEventListener('click', function () {
          goAdmin(b.getAttribute('data-admin'), b.getAttribute('data-apply-key'), b.getAttribute('data-apply-val'));
        });
      });
      root.querySelectorAll('[data-member]:not([data-act])').forEach(function (b) {
        b.addEventListener('click', function () { goMember(b.getAttribute('data-member')); });
      });
      root.querySelectorAll('[data-logout]').forEach(function (b) { b.addEventListener('click', logout); });
      bindSocialExtra(root);
    }
    // The social row used to open its extra fields with an inline onchange, and
    // the policy refuses to run a handler written in markup, so the switch did
    // nothing at all. It is bound here, with every other control on the page.
    function bindSocialExtra(root) {
      var box = root.querySelector('#set-social-more');
      var extra = root.querySelector('#set-social-extra');
      if (!box || !extra) return;
      box.addEventListener('change', function () {
        extra.style.display = box.checked ? 'grid' : 'none';
      });
    }
    function renderAdminNow() {
      var pages = {
        dashboard: pageDashboard, requests: pageRequests, users: pageUsers, client: pageClient, accounts: pageAccounts, daily: pageDaily, issues: pageIssues,
        tools: pageTools, followup: pageFollowUp,
        chat: pageChat, help: pageHelp, knowledge: pageKnowledge, openapp: pageOpenApp, settings: pageSettings,
        difficulty: pageDifficulty, courses: pageCourses, documents: pageDocuments,
        programs: pagePrograms, program: pageProgram, exercises: pageExercises, potential: pagePotential,
        mealplans: pageMealPlans, mealplan: pageMealPlan, recipes: pageRecipesAdmin,
        workouts: pageWorkouts, sections: pageSections, tasks: pageTasks, forms: pageForms,
        ingredients: pageIngredients, recipebooks: pageRecipeBooks, metricgroups: pageMetricGroups,
        'booking-calendar': pageBookingCalendar, 'session-types': pageSessionTypes,
        availability: pageAvailability, 'booking-activities': pageBookingActivities,
        onboarding: pageOnboarding, autoflow: pageAutoflow, ondemand: pageOndemand, forums: pageForums,
        packages: pagePackages, 'payment-activity': pagePaymentActivity, balance: pageBalance,
        'setup-payment': pageSetupPayment, 'coach-bios': pageCoachBios, sequences: pageSequences,
        quickstart: pageQuickStart, marketplace: pageMarketplace, 'product-updates': pageProductUpdates,
        'list-options': pageListOptions
      };
      var pinned = S.navMode === 'pinned';
      var navHidden = S.navMode === 'hidden';
      var signature = shellSignature();
      var content = document.querySelector('.shell.ev-admin .main .content');
      closeFlyouts();
      // Same frame as the last paint: draw the screen inside it and leave the
      // sidebar, the subpanel and the top bar where they are. The rows, the chips
      // and the counters are the only things a filter tap changes.
      if (content && SHELL_SIG === signature) {
        content.innerHTML = (pages[S.adminPage] || pageDashboard)() + appLegalFooter();
        bindContentChrome(content);
        syncNavActive();
        applyCardLayout();
        bindPage();
        if (typeof guardFloatingButtons === 'function') requestAnimationFrame(function () { guardFloatingButtons(); });
        applyTerminology();
        assertClientRowsMatchRecords();
        return;
      }
      // A pin or an unpin moves two boxes, not one: the sidebar and the subpanel
      // beside it. They travel together, or the page jumps by the width of the
      // one that vanished before the other has moved.
      var navMoved = NAV_W && NAV_W !== S.navMode ? (S.navMode === 'expanded' ? 'out' : 'in') : null;
      app.innerHTML = '<div class="shell ev-admin">' +
        (pinned && !navHidden ? '<div class="ev-rail-space" aria-hidden="true"></div>' : '') +
        (navHidden ? '' : evSideHtml(pinned, false)) +
        ((pinned && !navHidden && S.subpanelOpen) || navMoved ? evSubpanelHtml() : '') +

        '<div class="main">' + evTopbarHtml() +
        '<div class="content">' + (pages[S.adminPage] || pageDashboard)() + appLegalFooter() + '</div></div></div>' +
        '<button class="ev-chat-bubble" data-admin="chat" title="' + tr('nav.inbox') + '" aria-label="' + tr('shell.openInbox') + '">' + ic('chat') + '</button>' +
        '<div class="scrim" data-scrim></div><div id="modal-root"></div><div id="ev-layer-root"></div>';
      SHELL_SIG = signature;
      // Pinning and unpinning slide the page the way the rail slides: the piece
      // that holds the space grows or shrinks from where the other state left
      // it, so the switch is one motion instead of a jump.
      if (NAV_W && NAV_W !== S.navMode) {
        var spacer = document.querySelector('.ev-rail-space') || document.querySelector('.shell > .ev-side:not(.ev-rail)');
        if (spacer) {
          var fromW = NAV_W === 'pinned' ? 52 : 184;
          var toW = S.navMode === 'pinned' ? 52 : 184;
          spacer.style.transition = 'width .2s ease-out';
          spacer.style.width = fromW + 'px';
          requestAnimationFrame(function () {
            requestAnimationFrame(function () { spacer.style.width = toW + 'px'; });
          });
        }
        var sub = document.querySelector('.ev-subpanel');
        if (sub) {
          var subFrom = navMoved === 'out' ? '204px' : '0px';
          var subTo = navMoved === 'out' ? '0px' : '204px';
          sub.style.overflow = 'hidden';
          sub.style.transition = 'width .2s ease-out, opacity .2s ease-out';
          sub.style.width = subFrom;
          sub.style.opacity = navMoved === 'out' ? '1' : '0';
          requestAnimationFrame(function () {
            requestAnimationFrame(function () {
              sub.style.width = subTo;
              sub.style.opacity = navMoved === 'out' ? '0' : '1';
            });
          });
          setTimeout(function () {
            sub.style.overflow = ''; sub.style.transition = ''; sub.style.width = ''; sub.style.opacity = '';
          }, 260);
        }
      }
      NAV_W = S.navMode;
      applyCardLayout();
      bindShell('admin');
      bindSocialExtra(document);
      // The paint is done here, so this is the moment the floating inbox button
      // can be told to step aside if it landed on a control.
      if (typeof guardFloatingButtons === 'function') requestAnimationFrame(function () { guardFloatingButtons(); });
      applyTerminology();
      assertClientRowsMatchRecords();
    }
    // Screens the server only serves to the owner. A coach who reaches one by URL
    // gets a plain refusal, not a page that sits on "Loading…" because the answer
    // was 403.
    var OWNER_ONLY_PAGES = { accounts: 'shell.accountsAndAccess', requests: 'life.requestsTitle' };
    function goAdmin(page, applyKey, applyVal) {
      if (applyKey) S[applyKey] = applyVal;
      if (OWNER_ONLY_PAGES[page] && S.accountRole && S.accountRole !== 'admin') {
        S.adminPage = page; S.navMode = 'pinned'; S.subpanelOpen = true;
        closeFlyouts(); closeDrawers(); closeEvLayers(); closeModal();
        // This frame is a single card, not the app's own shell: the next paint
        // must build the real one rather than draw a screen into this.
        SHELL_SIG = null;
        app.innerHTML = '<div class="shell ev-admin"><div class="main"><div class="content">' +
          '<div class="card" style="max-width:520px;margin:2rem auto"><h3>' + esc(tr(OWNER_ONLY_PAGES[page])) + ' \u2014 ' + esc(tr('nav.coachOnlyScreen')) + '</h3>' +
          '<div style="height:1rem"></div>' +
          '<button class="btn primary" type="button" data-admin="dashboard">' + tr('usersUi.backToDashboard') + '</button></div>' +
          '</div></div></div>';
        window.scrollTo(0, 0);
        return;
      }
      S.adminPage = page;
      S.navMode = 'pinned';
      S.subpanelOpen = true;
      closeFlyouts(); closeDrawers(); closeEvLayers(); closeModal();
      var signature = screenSignature(page);
      if (SCREEN_SIG[page] === signature) { flushChanges(); renderAdminNow(); window.scrollTo(0, 0); return; }
      // A filter change on the screen already on display is not a reason to wipe
      // it: the rows stay in place while the new ones arrive, so the page never
      // flashes "Loading…" between two taps on the same list.
      var staying = S.adminPage === page && document.querySelector('.shell.ev-admin');
      if (!staying) {
        // A placeholder, not the shell: the paint that follows has to build it.
        SHELL_SIG = null;
        app.innerHTML = '<div class="shell ev-admin"><div class="main"><div class="content"><p style="padding:2rem;color:var(--ink-3)">Loading…</p></div></div></div>';
      }
      refreshAdmin(page).then(function () { window.scrollTo(0, 0); });
    }
    var flyAnchorFrame = null;
    var flyAnchorBtn = null;
    function flyRootPanel() {
      var panel = document.getElementById('fly-root-panel');
      if (!panel) {
        panel = document.createElement('div');
        panel.id = 'fly-root-panel';
        panel.className = 'fly-panel ev-fly';
        panel.setAttribute('role', 'menu');
        document.body.appendChild(panel);
        panel.addEventListener('pointerenter', function () { clearTimeout(window.__flyCloseTimer); });
        panel.addEventListener('pointerleave', function () {
          // A short grace: the pointer crossing the gap between the button and the
          // menu is not a decision to close it.
          clearTimeout(window.__flyCloseTimer);
          window.__flyCloseTimer = setTimeout(function () {
            // The press itself moves the pointer off the button for a frame while
            // the panel is placed, so a menu that has just opened is left alone.
            if (Date.now() - (window.__flyOpenedAt || 0) < 500) return;
            if (panel.matches(':hover')) return;
            if (flyAnchorBtn && flyAnchorBtn.matches(':hover')) return;
            closeFlyouts();
          }, 150);
        });
        panel.addEventListener('click', function (e) {
          var item = e.target.closest('[data-admin], [data-member]');
          if (!item) return;
          e.stopPropagation();
          if (item.hasAttribute('data-admin')) {
            goAdmin(item.getAttribute('data-admin'), item.getAttribute('data-apply-key'), item.getAttribute('data-apply-val'));
          } else {
            S.memberPage = item.getAttribute('data-member');
            closeFlyouts(); closeDrawers(); renderMember(); window.scrollTo(0, 0);
            API.get('/api/me').then(function (data) {
              if (!data || !data.member) return;
              MEMBER = data.member; trackMember(MEMBER, 'me'); renderMember();
            }).catch(function () {});
          }
        });
      }
      return panel;
    }
    function closeFlyouts() {
      if (flyAnchorFrame) { cancelAnimationFrame(flyAnchorFrame); flyAnchorFrame = null; }
      flyAnchorBtn = null;
      var panel = document.getElementById('fly-root-panel');
      // A panel leaves the way it came in: it fades out over the closing rhythm
      // and is emptied once it is out of sight, never mid-fade.
      if (panel && panel.classList.contains('open')) {
        panel.classList.remove('open');
        panel.classList.add('closing');
        // Opening sets visibility inline so the panel cannot flash while it is
        // measured. That inline value outranks the stylesheet's hidden state, so
        // it has to be dropped on the way out: otherwise the emptied panel keeps
        // its padding and border and shows as a 248 by 16 white strip with a
        // shadow where the menu used to be.
        panel.style.visibility = '';
        // Only empty it if nothing reopened it in the meantime: a shared panel
        // that is wiped by an old timer is a panel that shows up blank.
        setTimeout(function () {
          panel.classList.remove('closing');
          if (!panel.classList.contains('open')) { panel.innerHTML = ''; panel.style.visibility = ''; }
        }, 130);
      } else if (panel) {
        panel.innerHTML = '';
        panel.style.visibility = '';
      }
      document.querySelectorAll('.fly-panel.open').forEach(function (p) {
        p.classList.remove('open');
        p.classList.add('closing');
        p.style.visibility = '';
        setTimeout(function () { p.classList.remove('closing'); }, 130);
      });
      document.querySelectorAll('.side-link.fly-open, .ev-link.fly-open').forEach(function (b) { b.classList.remove('fly-open'); });
    }
    function closeEvLayers() {
      S.colOpen = false;
      document.querySelectorAll('[data-pop-btn].on').forEach(function (el) { el.classList.remove('on'); });
      var r = document.getElementById('ev-layer-root');
      if (r) r.innerHTML = '';
      releaseScrollLock('notifications');
      var slot = document.getElementById('ev-search-slot');
      if (slot) slot.innerHTML = '';
      document.querySelectorAll('.ev-pop, .ev-rowmenu').forEach(function (el) { el.remove(); });
    }
    function positionFlyout(btn, panel) {
      var r = btn.getBoundingClientRect();
      var aside = btn.closest('aside');
      var overlay = document.getElementById('ev-overlay');
      var anchorRight = r.right;
      if (overlay && overlay.classList.contains('show')) anchorRight = Math.max(anchorRight, overlay.getBoundingClientRect().right);
      else if (aside) anchorRight = aside.getBoundingClientRect().right;
      var vw = window.innerWidth;
      // The panel's coordinate space is whatever it happens to be nested in, and
      // the button's rect is in viewport coordinates. Park the panel at 0,0, read
      // where that lands, and work every position out from there: that holds
      // whether the page is scrolled and whatever the panel is inside.
      panel.style.right = 'auto';
      panel.style.left = '0px';
      panel.style.top = '0px';
      var origin = panel.getBoundingClientRect();
      function place(x, y) {
        panel.style.left = (x - origin.left) + 'px';
        panel.style.top = (y - origin.top) + 'px';
      }
      // On a phone the menu opens inside the drawer, under its own item, and is
      // never taller than the screen: a menu that runs off the bottom is a menu
      // whose last items cannot be reached.
      if (vw <= 760) {
        panel.style.maxHeight = Math.max(180, window.innerHeight - 24) + 'px';
        panel.style.overflowY = 'auto';
        var mh = Math.min(panel.offsetHeight, window.innerHeight - 24);
        var my = r.bottom + 8;
        if (my + mh > window.innerHeight - 12) my = Math.max(12, window.innerHeight - 12 - mh);
        // The drawer sits on the inline start edge, which is the right on an
        // Arabic page. The menu lines up with it instead of flying to the far
        // left of the screen, which is what "it shows on the wrong side" was.
        var rtl = getComputedStyle(document.documentElement).direction === 'rtl';
        var wide = panel.offsetWidth || 248;
        place(rtl ? Math.max(12, window.innerWidth - 12 - wide) : 12, my);
        return;
      }
      panel.style.maxHeight = '';
      panel.style.overflowY = '';
      var width = panel.offsetWidth || 248;
      var GAP = 6; // 4-8: close enough to read as attached, far enough not to touch
      var left = anchorRight + GAP;
      // no room on the right: open to the left of the item instead
      if (left + width > vw - 10) left = Math.max(10, r.left - width - GAP);
      var top = Math.min(r.top, window.innerHeight - panel.offsetHeight - 14);
      place(left, Math.max(10, top));
      // Where it actually landed, not where it was asked to land: whatever the
      // panel is inside, every section's menu sits the same 6px from the sidebar
      // and level with its own item.
      var landed = panel.getBoundingClientRect();
      if (Math.abs(landed.left - left) > 0.5 || Math.abs(landed.top - Math.max(10, top)) > 0.5) {
        panel.style.left = (parseFloat(panel.style.left) + (left - landed.left)) + 'px';
        panel.style.top = (parseFloat(panel.style.top) + (Math.max(10, top) - landed.top)) + 'px';
      }
    }
    function trackFlyoutAnchor(btn, panel) {
      if (flyAnchorFrame) cancelAnimationFrame(flyAnchorFrame);
      function step() {
        if (!panel.classList.contains('open') || flyAnchorBtn !== btn || !btn.isConnected) { flyAnchorFrame = null; return; }
        positionFlyout(btn, panel);
        flyAnchorFrame = requestAnimationFrame(step);
      }
      flyAnchorFrame = requestAnimationFrame(step);
    }
    function bindFlyouts(root) {
      (root || document).querySelectorAll('[data-fly]').forEach(function (b) {
        // A sidebar section is a page: one press opens it, and its screens are
        // in the panel beside it. It does not also open a menu.
        if (b.hasAttribute('data-section')) return;
        if (b.dataset.flyBound) return; b.dataset.flyBound = '1';
        var template = b.nextElementSibling && b.nextElementSibling.classList.contains('fly-panel')
          ? b.nextElementSibling
          : b.parentElement.querySelector('[data-flypanel="' + b.getAttribute('data-fly') + '"]');
        function openFly() {
          if (!template) return;
          var panel = flyRootPanel();
          if (panel.classList.contains('open') && flyAnchorBtn === b) return;
          closeFlyouts();
          panel.innerHTML = template.innerHTML;
          panel.setAttribute('data-flypanel', b.getAttribute('data-fly'));
          flyAnchorBtn = b;
          panel.style.visibility = 'hidden';
          panel.classList.add('open');
          b.classList.add('fly-open');
          positionFlyout(b, panel);
          void panel.offsetHeight;
          positionFlyout(b, panel);
          panel.style.visibility = 'visible';
          window.__flyOpenedAt = Date.now();
          trackFlyoutAnchor(b, panel);
        }
        function scheduleClose() {
          clearTimeout(window.__flyCloseTimer);
          window.__flyCloseTimer = setTimeout(function () {
            if (document.querySelector('[data-fly]:hover, .fly-panel:hover')) return;
            closeFlyouts();
          }, 350);
        }
        // A keyboard user gets the same panel: Enter or Space opens it, Escape
        // closes it, and focus moves into it so the next Tab walks the items.
        b.addEventListener('keydown', function (ev) {
          if (ev.key === 'Enter' || ev.key === ' ' || ev.key === 'Spacebar' || ev.key === 'ArrowRight') {
            ev.preventDefault();
            openFly();
            var first = document.querySelector('.fly-panel.open .fly-item');
            if (first) first.focus();
          } else if (ev.key === 'Escape') {
            closeFlyouts();
          }
        });
        document.addEventListener('keydown', function (ev) {
          if (ev.key === 'Escape') closeFlyouts();
        });
        // A menu opens because someone pressed it, and closes because they pressed
        // outside it or pressed Escape. Hover was the flicker: the pointer left the
        // icon before it reached the panel, so the panel shut and reopened under
        // the same hand. One gesture, one state.
        b.addEventListener('click', function (e) {
          e.stopPropagation();
          var panel = document.getElementById('fly-root-panel');
          var wasOpen = panel && panel.classList.contains('open') && flyAnchorBtn === b;
          closeFlyouts();
          if (!wasOpen) openFly();
        });
        // Open stays a press. Closing also happens when the pointer walks away, so
        // nobody has to hunt for empty space to press.
        b.addEventListener('pointerleave', function () {
          clearTimeout(window.__flyCloseTimer);
          window.__flyCloseTimer = setTimeout(function () {
            var panel = document.getElementById('fly-root-panel');
            if (!panel || !panel.classList.contains('open')) return;
            if (Date.now() - (window.__flyOpenedAt || 0) < 500) return;
            if (panel.matches(':hover') || b.matches(':hover')) return;
            closeFlyouts();
          }, 150);
        });
      });
      if (!window.__flyReposition) {
        window.__flyReposition = true;
        window.addEventListener('scroll', function () {
          var panel = document.getElementById('fly-root-panel');
          if (panel && panel.classList.contains('open') && flyAnchorBtn) positionFlyout(flyAnchorBtn, panel);
        }, true);
        window.addEventListener('resize', function () {
          var panel = document.getElementById('fly-root-panel');
          if (panel && panel.classList.contains('open') && flyAnchorBtn) positionFlyout(flyAnchorBtn, panel);
        });
      }
    }
    function bindShell(kind) {
      document.querySelectorAll('[data-admin]').forEach(function (b) {
        b.addEventListener('click', function () {
          goAdmin(b.getAttribute('data-admin'), b.getAttribute('data-apply-key'), b.getAttribute('data-apply-val'));
        });
      });
      // A section with no menu of its own still has to dismiss the menu the
      // pointer left behind, or the previous section's items look like this
      // section's items.
      document.querySelectorAll('[data-section]').forEach(function (b) {
        if (b.hasAttribute('data-fly')) return;
        b.addEventListener('mouseenter', function () { closeFlyouts(); });
      });
      document.querySelectorAll('[data-section]').forEach(function (b) {
        b.addEventListener('click', function () {
          // A section that has a menu opens that menu and stays put, at every
          // width: jumping to the section's first screen in the same click tore
          // the menu down again, which read as a menu that flashes open and shut.
          // The items inside the menu are what navigate.
          var sec = adminNavSections().filter(function (s) { return s.id === b.getAttribute('data-section'); })[0];
          if (sec) goAdmin(sec.page);
        });
      });
      document.querySelectorAll('[data-nav-toggle]').forEach(function (b) {
        b.addEventListener('click', function (e) {
          e.stopPropagation();
          // Two states: the icon rail, and the full menu held open. There is no
          // third. From the rail the pointer opens the menu over the page and
          // leaving puts it back; from the full menu a press returns to the rail.
          S.navMode = S.navMode === 'pinned' ? 'expanded' : 'pinned';
          S.subpanelOpen = true;
          renderAdmin();
        });
      });
      document.querySelectorAll('[data-subpanel-toggle]').forEach(function (b) {
        b.addEventListener('click', function () {
          if (S.navMode !== 'pinned') { S.navMode = 'pinned'; S.subpanelOpen = true; }
          else S.subpanelOpen = !S.subpanelOpen;
          renderAdmin();
        });
      });
      document.querySelectorAll('[data-seg-more]').forEach(function (b) {
        b.addEventListener('click', function () { S.showMoreSeg = !S.showMoreSeg; renderAdmin(); });
      });
      document.querySelectorAll('[data-copy-invite]').forEach(function (b) {
        b.addEventListener('click', function () {
          if (navigator.clipboard) navigator.clipboard.writeText((typeof APP_URL !== 'undefined' && APP_URL) || ('https://' + COACH.invite));
          toast(tr('toast.appAddressCopied', { address: COACH.invite }));
        });
      });
      // The rail is the sidebar, narrower. The pointer widens it in place, over
      // the page, and leaving puts it back: the same element, so the icons cannot
      // move and the content cannot jump.
      var rail = document.querySelector('.ev-rail');
      if (rail) {
        var railTimer = null;
        var shellEl = rail.closest('.shell');
        rail.addEventListener('mouseenter', function () {
          clearTimeout(railTimer);
          rail.classList.add('ev-rail-open');
          if (shellEl) shellEl.classList.add('ev-rail-hover');
        });
        rail.addEventListener('mouseleave', function () {
          clearTimeout(railTimer);
          railTimer = setTimeout(function () {
            if (rail.matches(':hover') || document.querySelector('.fly-panel:hover')) return;
            rail.classList.remove('ev-rail-open');
            if (shellEl) shellEl.classList.remove('ev-rail-hover');
            closeFlyouts();
          }, 150);
        });
      }
      bindFlyouts(document);
      if (!window.__evDocClick) {
        window.__evDocClick = true;
        document.addEventListener('click', function (e) {
          // The tap that opens a section's menu is not a tap outside it: the
          // anchor is a sibling of the panel, so closing here made the menu
          // appear and vanish in the same tap.
          if (!e.target.closest('.fly-panel') && !e.target.closest('[data-fly]')) closeFlyouts();
          if (!e.target.closest('.ev-pop, .ev-rowmenu, [data-pop-btn], [data-rowmenu]')) {
            document.querySelectorAll('.ev-pop, .ev-rowmenu').forEach(function (el) { el.remove(); });
          }
          if (!e.target.closest('.ev-menu, [data-account-menu]')) {
            document.querySelectorAll('.ev-menu').forEach(function (el) { el.remove(); });
          }
          if (!e.target.closest('.ev-search-wrap')) {
            var slot = document.getElementById('ev-search-slot');
            if (slot) slot.innerHTML = '';
          }
        });
      }
      document.querySelectorAll('[data-account-menu]').forEach(function (b) {
        b.addEventListener('click', function (e) { e.stopPropagation(); openAccountMenu(b); });
      });
      document.querySelectorAll('[data-lang-switch]').forEach(function (b) {
        b.addEventListener('click', function () { window.setLang(window.lang() === 'en' ? 'ar' : 'en'); });
      });
      document.querySelectorAll('[data-notifications]').forEach(function (b) {
        b.addEventListener('click', function () { openNotifications(); });
      });
      document.querySelectorAll('[data-top-search]').forEach(function (b) {
        b.addEventListener('click', function (e) { e.stopPropagation(); openTopSearch(); });
      });
      // data-member means two different things: a page to open in the client app,
      // and the index of a client on an admin button. An admin action carries
      // data-act as well, so it is not navigation and must not switch the app.
      document.querySelectorAll('[data-member]:not([data-act])').forEach(function (b) {
        b.addEventListener('click', function () { goMember(b.getAttribute('data-member')); });
      });
      document.querySelectorAll('[data-logout]').forEach(function (b) { b.addEventListener('click', logout); });
      document.querySelectorAll('[data-menu]').forEach(function (b) {
        b.addEventListener('click', function () {
          var s = document.getElementById('ev-side');
          var sc = document.querySelector('.scrim');
          if (s) s.classList.add('open');
          if (sc) sc.classList.add('show');
          acquireScrollLock('drawer');
        });
      });
      var burger = document.getElementById('ev-burger');
      if (burger && window.innerWidth <= 760) burger.style.display = '';
      // A drawer that is open when the width changes keeps the edge it opened on:
      // switch the language, widen the window, and a strip of the old drawer stays
      // on screen. Closing it on a real width change is honest and cheap. The
      // threshold keeps a phone keyboard's resize from shutting the menu.
      var zfLastWidth = window.innerWidth;
      window.addEventListener('resize', function () {
        if (Math.abs(window.innerWidth - zfLastWidth) < 24) return;
        zfLastWidth = window.innerWidth;
        if (typeof closeDrawers === 'function') closeDrawers();
      });
      var sc = document.querySelector('[data-scrim]');
      if (sc) sc.addEventListener('click', function () {
        closeDrawers();
        var s = document.getElementById('ev-side');
        if (s) s.classList.remove('open');
      });
      document.onkeydown = function (e) {
        if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') { e.preventDefault(); openTopSearch(); }
        if (e.key === 'Escape') { closeFlyouts(); closeEvLayers(); closeModal(); }
      };
      bindPage();
    }
    function openAccountMenu(btn) {
      closeEvLayers();
      var r = btn.getBoundingClientRect();
      var items = [
        [trOr('nav.workspace', 'Workspace'), 'dashboard'], [trOr('nav.settings', 'Settings'), 'settings'],
        [trOr('nav.customBranding', 'Custom Branding'), 'settings'],
        [trOr('nav.referralProgram', 'Referral Program'), 'quickstart'],
        [trOr('nav.notificationCenter', 'Notification Center'), null], [trOr('nav.logOut', 'Log out'), null]
      ];
      // The menu keeps its English labels to route clicks, and shows them in the
      // reader's language. "Log out" was the one the Arabic console still showed
      // in English.
      var ACCT_LABELS = {
        'Workspace': 'nav.dashboard', 'Custom Branding': 'nav.customBranding',
        'Referral Program': 'nav.referralProgram', 'Notification Center': 'nav.notificationCenter',
        'Log out': 'nav.logOut'
      };
      ACCT_LABELS['Settings'] = 'label.settings';
      var root = document.getElementById('ev-layer-root');
      root.innerHTML = '<div class="ev-menu" style="left:' + Math.min(r.left, window.innerWidth - 260) + 'px;bottom:' + (window.innerHeight - r.top + 8) + 'px">' +
        '<div class="hd"><div style="font-weight:750">' + esc(COACH.name) + '</div>' +
        (COACH.email ? '<div style="font-size:.8rem;color:var(--ink-3)">' + esc(COACH.email) + '</div>' : '<div style="font-size:.8rem;color:var(--ink-3)">No email set in Settings</div>') + '</div>' +
        items.map(function (it) {
          return '<button data-acct="' + esc(it[0]) + '"' + (it[1] ? ' data-acct-page="' + it[1] + '"' : '') + '>' + esc(ACCT_LABELS[it[0]] ? tr(ACCT_LABELS[it[0]]) : it[0]) + '</button>';
        }).join('') + '</div>';
      root.querySelectorAll('[data-acct]').forEach(function (b) {
        b.addEventListener('click', function () {
          var page = b.getAttribute('data-acct-page');
          var label = b.getAttribute('data-acct');
          closeEvLayers();
          if (label === trOr('nav.logOut', 'Log out')) logout();
          else if (label === 'Notification Center') openNotifications();
          else if (page) goAdmin(page);
        });
      });
    }
    function openNotifications() {
      closeEvLayers();
      acquireScrollLock('notifications');
      var groups = ['Today', 'Yesterday', 'Last 7 Days'];
      var root = document.getElementById('ev-layer-root');
      root.innerHTML = '<div class="ev-drawer" role="dialog" aria-label="' + tr('settings.notifications') + '">' +
        '<div class="ev-drawer-head"><h2>Notifications</h2>' +
        '<button class="ev-icon-btn" data-notif-read title="' + tr('nav.markAllRead') + '" aria-label="' + tr('nav.markAllRead') + '">' + ic('check') + '</button>' +
        '<button class="ev-icon-btn" data-admin="settings" title="' + tr('nav.notificationSettings') + '" aria-label="' + tr('nav.notificationSettings') + '">' + ic('gear') + '</button>' +
        '<button class="ev-icon-btn" data-notif-close title="' + tr('label.close') + '" aria-label="' + tr('label.close') + '">' + ic('x') + '</button></div>' +
        '<div class="tabs" style="padding:0 1.1rem;margin-bottom:0"><button class="on" data-notif-tab="all">All</button>' +
        '<button data-notif-tab="unread">Unread (' + NOTIFICATIONS.filter(function (n) { return n.unread; }).length + ')</button></div>' +
        '<div style="flex:1;overflow-y:auto;overscroll-behavior:contain" id="ev-notif-list">' + notifListHtml('all') + '</div>' +
        '<div style="padding:.8rem 1.1rem;border-top:1px solid var(--line);font-size:.78rem;color:var(--ink-3)">Tip: press Ctrl K anywhere to search clients.</div></div>';
      root.querySelector('[data-notif-close]').addEventListener('click', closeEvLayers);
      root.querySelector('[data-notif-read]').addEventListener('click', function () {
        NOTIFICATIONS.forEach(function (n) { n.unread = false; });
        renderAdmin(); openNotifications();
      });
      root.querySelectorAll('[data-notif-tab]').forEach(function (b) {
        b.addEventListener('click', function () {
          root.querySelectorAll('[data-notif-tab]').forEach(function (x) { x.classList.remove('on'); });
          b.classList.add('on');
          document.getElementById('ev-notif-list').innerHTML = notifListHtml(b.getAttribute('data-notif-tab'));
        });
      });
      var gear = root.querySelector('[data-admin]');
      if (gear) gear.addEventListener('click', function () { goAdmin('settings'); });
    }
    function notifListHtml(tab) {
      var groups = ['Today', 'Yesterday', 'Last 7 Days'];
      return groups.map(function (g) {
        var items = NOTIFICATIONS.filter(function (n) { return n.group === g && (tab === 'all' || n.unread); });
        if (!items.length) return '';
        return '<div class="ev-eyebrow" style="padding:.9rem 1.1rem .2rem">' + g + '</div>' + items.map(function (n) {
          return '<div class="ev-notif"><span class="avatar">' + initials(n.who) + '</span>' +
            '<span style="flex:1;font-size:.87rem"><strong>' + esc(n.who) + '</strong> ' + esc(n.text) +
            '<span style="display:block;color:var(--ink-3);font-size:.78rem;margin-top:.1rem">' + esc(n.when) + '</span></span>' +
            (n.unread ? '<span class="dot"></span>' : '') + '</div>';
        }).join('');
      }).join('') || '<p style="padding:1.2rem 1.1rem;color:var(--ink-3)">' + tr('nav.noNotifications') + '</p>';
    }
    function openTopSearch() {
      var slot = document.getElementById('ev-search-slot');
      if (!slot) return;
      if (slot.innerHTML) { slot.innerHTML = ''; return; }
      var recent = USERS.filter(function (u) { return !u.archived; }).slice(0, 7);
      slot.innerHTML = '<div class="ev-search-drop">' +
        '<div class="searchbox" style="flex:none"><span class="mag">' + I.search + '</span><input class="input" id="ev-top-q" type="text" placeholder="Name, email, phone or code" autocomplete="off" /></div>' +
        '<div class="hd"><span>MOST RECENT (' + recent.length + ')</span><span>Hotkey J</span></div>' +
        '<div id="ev-top-results">' + topSearchRows(recent) + '</div></div>';
      var input = document.getElementById('ev-top-q');
      input.focus();
      input.addEventListener('input', function () {
        var q = input.value.toLowerCase();
        var list = USERS.filter(function (u) {
          return !u.archived && (!q || u.n.toLowerCase().indexOf(q) > -1 || u.e.toLowerCase().indexOf(q) > -1 || (u.code || '').toLowerCase().indexOf(q) > -1 || phoneMatches(u.ph, q));
        }).slice(0, 7);
        document.getElementById('ev-top-results').innerHTML = topSearchRows(list);
        bindTopSearchRows();
      });
      bindTopSearchRows();
    }
    function topSearchRows(list) {
      if (!list.length) return '<p style="padding:.6rem;color:var(--ink-3);font-size:.85rem">' + tr('nav.noClientsMatch') + '</p>';
      return list.map(function (u) {
        return '<button class="ev-search-row" data-top-client="' + USERS.indexOf(u) + '"><span class="avatar ' + u.color + '">' + initials(u.n) + '</span>' +
          '<span style="min-width:0"><span style="display:block;font-weight:650;font-size:.88rem">' + esc(u.n) + '</span>' +
          '<span style="display:block;font-size:.78rem;color:var(--ink-3)">' + esc(u.e) + ' · ' + esc(u.ph) + ' · ' + esc(u.code || '') + '</span></span></button>';
      }).join('');
    }
    function bindTopSearchRows() {
      document.querySelectorAll('[data-top-client]').forEach(function (b) {
        b.addEventListener('click', function () {
          S.clientIdx = parseInt(b.getAttribute('data-top-client'), 10);
          S.clientId = (USERS[S.clientIdx] || {}).id;
          S.clientTab = 'overview';
          goAdmin('client');
        });
      });
    }
    function openPop(btn, html, cls) {
      document.querySelectorAll('.ev-pop, .ev-rowmenu').forEach(function (el) { el.remove(); });
      var div = document.createElement('div');
      div.className = cls || 'ev-pop';
      div.innerHTML = html;
      document.body.appendChild(div);
      var r = btn.getBoundingClientRect();
      div.style.left = Math.max(10, Math.min(r.left, window.innerWidth - div.offsetWidth - 12)) + 'px';
      // Below the button and scrolling inside its own box when the space is
      // short. Flipping a tall panel above the button on a phone pushed it to the
      // top of the screen, away from the control that opened it.
      var spaceBelow = window.innerHeight - (r.bottom + 8) - 12;
      if (spaceBelow >= 180) {
        div.style.top = (r.bottom + 8 + window.scrollY) + 'px';
        div.style.maxHeight = spaceBelow + 'px';
        div.style.overflowY = 'auto';
      } else {
        div.style.top = Math.max(10 + window.scrollY, r.top - 8 - div.offsetHeight + window.scrollY) + 'px';
      }
      return div;
    }
    function paginationHtml(shown, total) {
      // The count only. The two arrows beside it had no handler: every list shows
      // all its rows, so there was never a page to move to.
      return '<div class="ev-pagination">' +
        '<span>' + (window.tr ? tr('shell.pagination', { range: shown ? '1 - ' + shown : '0', total: total }) : (shown ? '1 - ' + shown : '0') + ' of ' + total) + '</span></div>';
    }
    function goMember(page) {
      S.role = 'member'; S.memberPage = page || 'home'; S.fromAdmin = true; closeDrawers(); renderMember(); window.scrollTo(0, 0);
    }
