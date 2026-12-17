// The member app: the phone screen the client opens. Its sidebar, its pages
// (home, workout, diet, trackers, forms, courses, documents, profile), the rest
// timer, the calculators and every editor it opens. Inline in index.html until
// the screen split; the code is unchanged, only the file moved.

    // Numbers stay in Latin digits with a plain decimal point, and without a
    // thousands separator: "2200" and "2.8" read cleanly inside Arabic, while
    // "٢٬٢٠٠" loses its weight and an Arabic zero reads as a bullet at card size.
    function arNum(value) {
      var n = Number(value);
      if (!isFinite(n)) return value == null ? '' : String(value);
      return String(n);
    }
    // Fixed vocabulary the database stores in English: difficulty levels, muscle
    // groups and food categories. A client's own words are not in this table and
    // pass through untouched.
    var MEMBER_VOCAB = {
      'Beginner': 'label.beginner', 'Intermediate': 'label.intermediate', 'Advanced': 'label.advanced',
      'Expert': 'label.expert', 'All levels': 'programForm.allLevels',
      'Chest': 'label.chest', 'Arms': 'label.arms', 'Back': 'label.back', 'Legs': 'label.legs',
      'Cardio': 'label.cardio', 'Core': 'label.core', 'Shoulders': 'label.shoulders',
      'Glutes': 'label.glutes', 'Biceps': 'label.biceps', 'Triceps': 'label.triceps',
      'Quads': 'label.quads', 'Calves': 'label.calves', 'Full Body': 'label.fullBody',
      'Breakfast': 'label.breakfast', 'Lunch': 'label.lunch', 'Dinner': 'label.dinner',
      'Snack': 'label.snack', 'Snacks': 'label.snacks', 'Seafood': 'label.seafood',
      'Beef': 'label.beef', 'Chicken': 'label.chicken', 'Vegetarian': 'label.vegetarian',
      'Low Carb': 'label.lowCarb', 'Low Fat': 'label.lowFat', 'High Protein': 'label.highProtein',
      'Balanced': 'label.balanced'
    };
    function vocab(v) {
      if (v == null) return v;
      var key = MEMBER_VOCAB[v];
      if (key) return tr(key);
      // A stored value can carry its level with it: 'B · Intermediate'.
      var text = String(v);
      if (text.indexOf(' · ') < 0) return v;
      return text.split(' · ').map(function (part) {
        var partKey = MEMBER_VOCAB[part];
        return partKey ? tr(partKey) : part;
      }).join(' · ');
    }
    // Built when it is read, not when the script loads, so a language switch
    // in place gives the words of the language now chosen.
    Object.defineProperty(window, 'MEMBER_SECTIONS', { configurable: true, get: function () { return ([
      { id: 'main', t: tr('label.main'), i: 'home', subs: [
        { t: tr('memberHome.title'), page: 'home' },
        { t: tr('label.features'), page: 'features' }
      ]},
      { id: 'training', t: tr('label.training'), i: 'dumbbell', subs: [
        { t: tr('memberWorkout.dashboard'), page: 'workout' },
        { t: tr('memberNav.mySessions'), page: 'sessions' },
        { t: tr('memberNav.workoutPrograms'), page: tr('count.programs') },
        { t: tr('memberNav.workoutBuilder'), page: 'builder' },
        { t: tr('memberNav.exerciseVideos'), page: 'videos' }
      ]},
      { id: 'nutrition', t: tr('label.nutrition'), i: 'food', subs: [
        { t: tr('memberNav.dietDashboard'), page: 'diet' },
        { t: tr('memberNav.addDietEntry'), page: 'add-diet' },
        { t: tr('memberNav.mealPlans'), page: 'mealplans' },
        { t: tr('nav.recipes'), page: tr('count.recipes') },
        { t: tr('memberNav.foodAlternatives'), page: 'alternatives' }
      ]},
      { id: 'tracking', t: tr('label.tracking'), i: 'chart', subs: [
        { t: tr('memberNav.weightTracker'), page: 'weight' },
        { t: tr('memberNav.waterTracker'), page: 'water' },
        { t: tr('memberNav.sleepAnalysis'), page: 'sleep' },
        { t: tr('memberNav.activitySteps'), page: 'activity' },
        { t: tr('label.progress'), page: 'progress' }
      ]},
      { id: 'tools', t: tr('nav.tools'), i: 'spark', subs: [
        { t: tr('memberInsights.title'), page: 'insights' },
        { t: tr('memberNav.nutritionScanner'), page: 'scanner' },
        { t: tr('memberNav.physiqueAnalyzer'), page: 'physique' }
      ]},
      { id: 'tests', t: tr('memberNav.testsCalculators'), i: 'calc', subs: [
        { t: tr('memberStrength.title'), page: 'strength' },
        { t: tr('memberNav.enduranceTest'), page: 'endurance' },
        { t: tr('memberNav.mobilityTest'), page: 'mobility' },
        { t: tr('memberNav.waterCalculator'), page: 'water-calc' },
        { t: tr('memberNav.bmrCalculator'), page: 'bmr' },
        { t: tr('memberNav.mifflinCalc'), page: 'mifflin' }
      ]},
      { id: 'account', t: tr('label.account'), i: 'card', subs: [
        { t: tr('label.profile'), page: 'profile' },
        { t: tr('label.messages'), page: 'messages' },
        { t: tr('memberNav.subscriptionPayments'), page: 'subscription' },
        { t: tr('label.forms'), page: 'quizzes' },
        { t: tr('label.courses'), page: 'courses' },
        { t: tr('label.documents'), page: 'documents' }
      ]}
    ]); } });

    function memberSidebar() {
      var h = '<aside class="member-nav">' +
        '<div class="brand" style="padding:1.1rem 1.1rem .4rem"><div class="brand-mark">ZF</div><div><div class="brand-name" style="font-size:1.08rem">ZF Coaching</div><div class="brand-sub">' + tr('nav.memberApp') + '</div></div></div>' +
        '<nav class="side-nav" style="margin-top:.4rem">';
      var member = currentMember();
      MEMBER_SECTIONS.forEach(function (sec) {
        var subs = sec.subs.filter(function (s) {
          if (!member) return true;
          if (s.page === 'courses') return !!member.clientSettings.courses;
          if (s.page === 'documents') return !!member.clientSettings.documents;
          if (s.page === 'mealplans') return member.clientSettings.mealPlan !== false;
          if (s.page === 'macros') return member.clientSettings.macros !== false;
          return true;
        });
        if (!subs.length) return;
        sec = { id: sec.id, t: sec.t, i: sec.i, subs: subs };
        var active = sec.subs.some(function (s) { return s.page === S.memberPage; });
        // One press opens the section's first screen; the section's other screens
        // are listed under it while it is open. A menu that popped out beside
        // the sidebar read as a press that did nothing.
        h += '<button class="side-link' + (active ? ' active' : '') + '" data-member="' + sec.subs[0].page + '"' + (active ? ' aria-expanded="true"' : '') + '>' +
          ic(sec.i) + '<span>' + sec.t + '</span></button>';
        if (active && sec.subs.length > 1) {
          h += '<div class="side-subs">' + sec.subs.map(function (s) {
            return '<button class="side-sub' + (s.page === S.memberPage ? ' on' : '') + '" data-member="' + s.page + '">' + esc(s.t) + '</button>';
          }).join('') + '</div>';
        }
      });
      // The day/night and language switches, on the desktop sidebar too: the top
      // bar that carries them on a phone is hidden on a wide screen, so a client
      // on a laptop had no way to switch either.
      h += '</nav>' +
        '<div class="side-switches" style="display:flex;gap:.4rem;padding:.4rem 1rem .6rem">' +
          (window.zfTheme ? window.zfTheme.button('btn ghost sm zf-top-icon') : '') +
          '<button class="btn ghost sm zf-top-icon" data-lang-switch type="button" title="' + tr('lang.switchTitle') + '" aria-label="' + tr('lang.switchTitle') + '" style="font-weight:800;font-size:.72rem;letter-spacing:.06em">' + (lang() === 'en' ? 'AR' : 'EN') + '</button>' +
        '</div>' +
        '<div class="side-user"><div class="avatar blue" style="overflow:hidden">' +
        (member && member.photo ? '<img ' + zfImgAttr(member.photo) + ' alt="" style="width:100%;height:100%;object-fit:cover" />' : initials(member ? member.n : tr('label.member'))) +
        '</div><div style="min-width:0"><div class="nm">' + esc(member ? member.n : tr('label.member')) + '</div><div class="rl">' + esc(member ? (member.e || tr('nav.noEmailOnFile')) : '') + '</div></div>' +
        '<button class="btn ghost sm" data-logout title="' + tr('nav.signOut') + '" aria-label="' + tr('nav.signOut') + '" style="margin-left:auto;min-height:2.75rem;min-width:2.75rem">' + I.logout + '</button></div></aside>';
      return h;
    }
    function renderMember() {
      flushChanges();
      var memberPage = S.memberPage || 'home';
      if (typeof loadMemberScreen === 'function') {
        loadMemberScreen(memberPage).then(function () { renderMemberNow(); });
        return;
      }
      renderMemberNow();
    }
    // Reminders: the in-app card is the floor that always works. Push on top of it
    // only after the client says yes, at a moment where he can see what it is for.
    var MEMBER_REMINDERS = null;
    var MEMBER_PUSH_ON = false;
    var MEMBER_VAPID = '';
    // One call for both badges. The two used to be two requests on every render,
    // and the builder renders more than once per visit, so the same answer was
    // asked for twice while the screen waited.
    var zfBadgesLoading = false;
    var zfBadgesAt = 0;
    // Once per visit, not once per render: the screen re-renders on every
    // navigation and on every change it makes, and each render used to ask the
    // server the same question again. A minute later, or when something the
    // badges depend on changed, it asks again.
    function zfLoadBadges(force) {
      if (!ACCOUNT || ACCOUNT.role !== 'member') return;
      if (zfBadgesLoading) return;
      if (!force && zfBadgesAt && (Date.now() - zfBadgesAt) < 60000) return;
      zfBadgesLoading = true;
      zfBadgesAt = Date.now();
      API.get('/api/me/badges').then(function (data) {
        zfBadgesLoading = false;
        var before = JSON.stringify([MEMBER_REMINDERS, MEMBER_CHECKIN]);
        var reminders = (data && data.reminders) || {};
        MEMBER_REMINDERS = reminders.rows || [];
        MEMBER_PUSH_ON = !!reminders.pushOn;
        MEMBER_VAPID = reminders.vapidKey || '';
        var due = (data && data.checkinDue) || null;
        MEMBER_CHECKIN = due && due.due ? due : null;
        if (JSON.stringify([MEMBER_REMINDERS, MEMBER_CHECKIN]) !== before) renderMemberNow();
      }).catch(function () { zfBadgesLoading = false; /* the rest of his screen still works */ });
    }
    function zfRemindersCard() {
      if (!MEMBER_REMINDERS || !MEMBER_REMINDERS.length) return '';
      var rows = MEMBER_REMINDERS.map(function (r) {
        return '<div class="kv"><span><strong>' + esc(r.n) + '</strong>' +
          (r.detail ? '<br /><small style="color:var(--ink-3)">' + esc(r.detail) + '</small>' : '') + '</span>' +
          '<button class="btn ghost sm" type="button" data-reminder-done="' + esc(r.id) + '">' + tr('label.done') + '</button></div>';
      }).join('');
      var pushLine = MEMBER_PUSH_ON
        ? '<p class="file-pick-help">' + tr('push.onForDevice') + '</p>'
        : '<p class="file-pick-help">' + tr('remindersCard.wantNotifications') + '</p>' +
          '<button class="btn sm" type="button" data-enable-push>' + tr('remindersCard.turnOn') + '</button>';
      return '<div class="card" style="border-color:var(--ev-blue);margin-bottom:1rem" data-reminders-card>' +
        '<h3 style="margin-bottom:.4rem">' + tr('remindersCard.fromCoach') + '</h3>' + rows + pushLine + '</div>';
    }
    function zfUrlB64ToBytes(value) {
      var s = String(value || '').replace(/-/g, '+').replace(/_/g, '/');
      var pad = s.length % 4 ? '='.repeat(4 - (s.length % 4)) : '';
      var bin = atob(s + pad);
      var out = new Uint8Array(bin.length);
      for (var i = 0; i < bin.length; i++) out[i] = bin.charCodeAt(i);
      return out;
    }
    function zfEnablePush() {
      if (!('serviceWorker' in navigator) || !('PushManager' in window) || !('Notification' in window)) {
        toast(tr('push.notSupported'));
        return;
      }
      if (!MEMBER_VAPID) { toast(tr('push.notSetUpServer')); return; }
      Notification.requestPermission().then(function (permission) {
        if (permission !== 'granted') {
          toast(tr('push.stayOff'));
          return;
        }
        return navigator.serviceWorker.ready.then(function (reg) {
          return reg.pushManager.getSubscription().then(function (existing) {
            return existing || reg.pushManager.subscribe({ userVisibleOnly: true, applicationServerKey: zfUrlB64ToBytes(MEMBER_VAPID) });
          });
        }).then(function (sub) {
          return API.post('/api/me/push', sub.toJSON());
        }).then(function () {
          MEMBER_PUSH_ON = true;
          toast(tr('push.onForDevice'));
          renderMemberNow();
        });
      }).catch(function (err) {
        toast((err && err.message) || tr('push.couldNotTurnOn'));
      });
    }
    // A check-in the schedule sent is only delivered when the client can see it.
    // The row in the database is the promise; this is the payment.
    var MEMBER_CHECKIN = null;

    function zfCheckinBanner() {
      if (!MEMBER_CHECKIN) return '';
      return '<div class="card" style="border-color:var(--ev-blue);margin-bottom:1rem" data-checkin-banner>' +
        '<h3 style="margin-bottom:.35rem">' + tr('checkinBanner.ready') + '</h3>' +
        '<p style="color:var(--ink-2);font-size:.9rem;margin-bottom:.7rem">' + tr('checkinBanner.hint') + '</p>' +
        '<button class="btn primary sm" type="button" data-open-checkin>' + tr('checkinBanner.start') + '</button></div>';
    }
    function renderMemberNow() {
      if (typeof closeFlyouts === 'function') closeFlyouts();
      // Only the owner, jumping into a member's view from the console, gets a way
      // back. A real client never sees a door to the admin console.
      var back = (S.fromAdmin && S.accountRole !== 'member') ? '<button class="btn" data-back-admin style="margin-bottom:1rem">' + tr('memberPreview.backToAdmin') + '</button>' : '';
      app.innerHTML = '<div class="shell">' + memberSidebar() +
        '<div class="main"><div class="topbar"><button class="btn ghost sm" data-menu="member" aria-label="' + tr('nav.openMenu') + '" style="min-height:2.75rem;min-width:2.75rem">' + I.menu + '</button><strong>ZF Coaching</strong>' +
          '<span style="margin-inline-start:auto;display:flex;gap:.35rem;align-items:center">' +
          (window.zfTheme ? window.zfTheme.button('btn ghost sm zf-top-icon') : '') +
          '<button class="btn ghost sm zf-top-icon" data-lang-switch type="button" title="' + tr('lang.switchTitle') + '" aria-label="' + tr('lang.switchTitle') + '" style="font-weight:800;font-size:.72rem;letter-spacing:.06em">' + (lang() === 'en' ? 'AR' : 'EN') + '</button></span></div>' +
        '<div class="content">' + back + zfCheckinBanner() + zfRemindersCard() + memberContent(S.memberPage) + appLegalFooter() + '</div></div></div>' +
        '<nav class="member-tabbar">' +
          tabBtn('home', 'home', tr('label.home')) + tabBtn('workout', 'dumbbell', tr('label.workout')) + tabBtn('diet', 'food', tr('label.diet')) + tabBtn(tr('count.recipes'), 'food', tr('nav.recipes')) +
          '<button data-menu="member" style="min-height:2.75rem">' + I.menu + '<span>' + tr('label.more') + '</span></button></nav>' +
        teamWhatsApp('wa-float', '<span>' + tr('dashboard.chatOnWhatsApp') + '<small>' + tr('memberPreview.tapToChat') + '</small></span>') +
        '<div class="scrim" data-scrim></div><div id="modal-root"></div>';
      bindMemberShell();
      bindMemberPage();
      if (typeof guardFloatingButtons === 'function') guardFloatingButtons();
      applyTerminology();
      zfLoadBadges();
      var enablePush = document.querySelector('[data-enable-push]');
      if (enablePush) enablePush.addEventListener('click', zfEnablePush);
      document.querySelectorAll('[data-reminder-done]').forEach(function (b) {
        b.addEventListener('click', function () {
          API.post('/api/me/reminders/' + encodeURIComponent(b.getAttribute('data-reminder-done')) + '/done', {})
            .then(function () { zfLoadBadges(true); })
            .catch(function (err) { toast(err.message || tr('memberPreview.reminderNotClosed')); });
        });
      });
      var startCheckin = document.querySelector('[data-open-checkin]');
      if (startCheckin) startCheckin.addEventListener('click', function () {
        // The weekly check-in lives on the member's Forms page, which the app
        // calls quizzes, and the form itself is the last card on it.
        openMemberPage('quizzes');
        setTimeout(function () {
          var slot = document.getElementById('checkin-form-slot');
          if (slot) slot.scrollIntoView({ block: 'center' });
        }, 900);
      });
    }
    // A client's screens show what the coach has assigned him, so opening one
    // reads his record again instead of trusting the copy loaded at sign-in.
    var MEMBER_FETCHED_AT = 0;
    function openMemberPage(page) {
      S.memberPage = page;
      closeDrawers();
      renderMember();
      window.scrollTo(0, 0);
      // His own record does not change between two taps a second apart. Reading it
      // on every tab switch put a round trip in front of every navigation; the
      // first open of a visit (and anything a minute later) still reads it.
      if (MEMBER_FETCHED_AT && (Date.now() - MEMBER_FETCHED_AT) < 60000) return;
      API.get('/api/me').then(function (data) {
        MEMBER_FETCHED_AT = Date.now();
        if (!data || !data.member) return;
        MEMBER = data.member;
        trackMember(MEMBER, 'me');
        renderMember();
      }).catch(function () { /* the screen he has is still his own data */ });
    }
    function tabBtn(id, icon, label) {
      return '<button class="' + (S.memberPage === id ? 'active' : '') + '" data-member="' + id + '">' + ic(icon) + '<span>' + label + '</span></button>';
    }
    // One listener for the whole document, so a way out exists on every screen,
    // including the ones drawn without the shell. The sidebar binds its own, so
    // this one skips anything inside it.
    if (!window.ZF_MEMBER_EXITS_BOUND) {
      window.ZF_MEMBER_EXITS_BOUND = true;
      document.addEventListener('click', function (e) {
        var el = e.target && e.target.closest ? e.target : null;
        if (!el) return;
        var out = el.closest('[data-logout]');
        if (out && !out.closest('aside')) { e.preventDefault(); logout(); return; }
        var back = el.closest('[data-back-member]');
        if (back) { e.preventDefault(); zfGoBack(function () { openMemberPage('home'); }); }
      }, true);
    }
    function bindMemberShell() {
      document.querySelectorAll('[data-member]').forEach(function (b) {
        b.addEventListener('click', function () { openMemberPage(b.getAttribute('data-member')); });
      });
      document.querySelectorAll('[data-logout]').forEach(function (b) { b.addEventListener('click', logout); });
      document.querySelectorAll('.topbar [data-lang-switch], .side-switches [data-lang-switch]').forEach(function (b) {
        b.addEventListener('click', function () { window.setLang(window.lang() === 'en' ? 'ar' : 'en'); });
      });
      document.querySelectorAll('[data-menu]').forEach(function (b) { b.addEventListener('click', function () { openDrawer('member'); }); });
      var sc = document.querySelector('[data-scrim]');
      if (sc) sc.addEventListener('click', closeDrawers);
      bindFlyouts(document);
      var back = document.querySelector('[data-back-admin]');
      if (back) back.addEventListener('click', function () { S.role = 'admin'; S.fromAdmin = false; S.adminPage = 'openapp'; renderAdmin(); window.scrollTo(0, 0); });
    }

    // Every member screen carries a way out. The forms screen used to be the one
    // screen with no shell around it, so a client who landed there had no sign-out
    // and no way back to the rest of his app.
    function mHead(t, sub) {
      return '<div class="page-head"><div><h1>' + t + '</h1>' + (sub ? '<p class="sub">' + sub + '</p>' : '') + '</div>' +
        '<div class="spacer"></div>' +
        ((S.memberPage || 'home') === 'home' ? '' : '<button class="btn sm" type="button" data-back-member>' + tr('label.back') + '</button>') +
        '<button class="ev-icon-btn" type="button" data-logout title="' + tr('nav.signOut') + '" aria-label="' + tr('nav.signOut') + '">' + I.logout + '</button>' +
        '</div>';
    }
    // A finished exercise: a check drawn in green, the same width done or not so
    // the names stay in line. Given a key, it draws itself in when it becomes
    // done (app/motion.js); without one it simply shows.
    function doneMark(done, key) {
      return '<svg class="zf-check" width="16" height="16" viewBox="0 0 16 16" aria-hidden="true"' +
        (key ? ' data-zf-watch="' + key + '" data-zf-value="' + (done ? 1 : 0) + '"' : '') +
        (done ? '' : ' style="visibility:hidden"') + '>' +
        '<path pathLength="1" d="M3 8.5 L6.5 12 L13 4.5" fill="none" stroke="var(--green)" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" /></svg> ';
    }
    // color: optional, for a mark that has its own colour (water is always water).

    // ---------------------------------------------------------------- home graphics
    // The day at a glance as pictures, not four bare numbers: a calorie ring with
    // the three macros under it, the water glass he can fill from here, a steps
    // ring, and the weight line with the goal on it.
    function ringSvg(pct, color, label) {
      var r = 42, c = 2 * Math.PI * r;
      var p = Math.max(0, Math.min(100, Number(pct) || 0));
      return '<svg class="zf-ring" viewBox="0 0 100 100" width="112" height="112" role="img" aria-label="' + esc(label || (p + '%')) + '">' +
        '<circle cx="50" cy="50" r="' + r + '" fill="none" stroke="var(--surface-3)" stroke-width="9" />' +
        '<circle class="zf-ring-arc" cx="50" cy="50" r="' + r + '" fill="none" stroke="' + (color || 'var(--ember)') + '" stroke-width="9" stroke-linecap="round"' +
          ' stroke-dasharray="' + c.toFixed(1) + '" stroke-dashoffset="' + (c * (1 - p / 100)).toFixed(1) + '" style="--zf-ring-c:' + c.toFixed(1) + '" transform="rotate(-90 50 50)" />' +
      '</svg>';
    }
    function macroBar(label, value, target, color) {
      var pct = Math.min(100, Math.round((Number(value) || 0) / Math.max(1, Number(target) || 1) * 100));
      return '<div class="zf-macro"><div class="zf-macro-top"><span>' + esc(label) + '</span><b class="zf-num">' + Math.round(value || 0) + '<small>/' + Math.round(target || 0) + '</small></b></div>' +
        '<div class="zf-macro-track"><i style="width:' + pct + '%;background:' + color + '"></i></div></div>';
    }
    function weightSpark(member) {
      var log = (member.tracking.weightLog || [])
        .filter(function (e) { return e && isFinite(Number(e.kg)); })
        .map(function (e) { return { date: e.date, kg: Number(e.kg) }; })
        .sort(function (a, b) { return a.date < b.date ? -1 : 1; }).slice(-12);
      var goal = isFinite(Number(member.tracking.weightGoalKg)) && Number(member.tracking.weightGoalKg) > 0 ? Number(member.tracking.weightGoalKg) : null;
      if (log.length < 2) {
        return '<div class="zf-spark-empty"><svg viewBox="0 0 160 56" width="100%" height="56" aria-hidden="true"><path d="M4 44 C40 40 60 24 92 26 S140 14 156 10" fill="none" stroke="var(--line-2)" stroke-width="2" stroke-dasharray="4 5" stroke-linecap="round"/></svg>' +
          '<button class="btn sm" data-member="weight">' + tr('memberHome.logFirstWeight') + '</button></div>';
      }
      var vals = log.map(function (e) { return e.kg; }).concat(goal == null ? [] : [goal]);
      var lo = Math.min.apply(null, vals), hi = Math.max.apply(null, vals);
      var W = 160, H = 56, pad = 5;
      var x = function (i) { return pad + i / (log.length - 1) * (W - 2 * pad); };
      var y = function (kg) { return hi === lo ? H / 2 : pad + (hi - kg) / (hi - lo) * (H - 2 * pad); };
      var line = log.map(function (e, i) { return (i ? 'L' : 'M') + x(i).toFixed(1) + ' ' + y(e.kg).toFixed(1); }).join(' ');
      var area = line + ' L' + x(log.length - 1).toFixed(1) + ' ' + H + ' L' + x(0).toFixed(1) + ' ' + H + ' Z';
      var last = log[log.length - 1];
      return '<svg class="zf-spark" viewBox="0 0 ' + W + ' ' + H + '" width="100%" height="' + H + '" preserveAspectRatio="none" role="img" aria-label="' + esc(tr('memberWeight.chart')) + '">' +
        '<defs><linearGradient id="zf-spark-fill" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="var(--ember)" stop-opacity=".28"/><stop offset="1" stop-color="var(--ember)" stop-opacity="0"/></linearGradient></defs>' +
        (goal == null ? '' : '<line x1="0" x2="' + W + '" y1="' + y(goal).toFixed(1) + '" y2="' + y(goal).toFixed(1) + '" stroke="var(--green, #1f8a4c)" stroke-width="1.2" stroke-dasharray="3 4" />') +
        '<path d="' + area + '" fill="url(#zf-spark-fill)" />' +
        '<path class="zf-spark-line" d="' + line + '" fill="none" stroke="var(--ember)" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" vector-effect="non-scaling-stroke" />' +
        '<circle cx="' + x(log.length - 1).toFixed(1) + '" cy="' + y(last.kg).toFixed(1) + '" r="3.4" fill="var(--surface)" stroke="var(--ember)" stroke-width="2" vector-effect="non-scaling-stroke" />' +
      '</svg>';
    }
    function homeHero(member, foodTotals, todayActivity) {
      var t = member.macroTargets || {};
      var kcalPct = Math.round(foodTotals.kcal / Math.max(1, t.kcal || 1) * 100);
      var water = safeNum(todayWaterMl(member)) || 0;
      var waterGoal = safeNum(member.tracking.waterGoalMl) || 0;
      var steps = Number(todayActivity.steps) || 0;
      var stepGoal = Number(member.tracking.activityGoalSteps) || 0;
      var log = (member.tracking.weightLog || []).filter(function (e) { return e && isFinite(Number(e.kg)); });
      var latest = log.length ? Number(log[log.length - 1].kg) : null;
      var firstKg = log.length ? Number(log[0].kg) : null;
      var change = latest != null && firstKg != null ? latest - firstKg : null;
      var goalKg = Number(member.tracking.weightGoalKg) || null;
      var left = Math.max(0, (t.kcal || 0) - foodTotals.kcal);
      return '<div class="zf-hero">' +
        '<section class="card zf-hero-card zf-kcal">' +
          '<header><h3>' + tr('memberHome.caloriesToday') + '</h3><button class="zf-link" data-member="add-diet">+ ' + tr('memberHome.addMeal') + '</button></header>' +
          '<div class="zf-kcal-body"><div class="zf-ring-wrap">' + ringSvg(kcalPct, 'var(--ember)', kcalPct + '%') +
            '<div class="zf-ring-center"><b class="zf-num">' + Math.round(foodTotals.kcal).toLocaleString('en-US') + '</b><small>/ ' + (t.kcal || 0).toLocaleString('en-US') + '</small></div></div>' +
            '<div class="zf-macros">' +
              macroBar(tr('memberHome.protein'), foodTotals.p, t.p, '#d4501f') +
              macroBar(tr('memberHome.carbs'), foodTotals.c, t.c, '#e0a13a') +
              macroBar(tr('memberHome.fat'), foodTotals.f, t.f, '#7c8b6f') +
              '<p class="zf-hint">' + esc(tr('memberHome.kcalLeft', { n: left.toLocaleString('en-US') })) + '</p>' +
            '</div></div>' +
        '</section>' +
        '<section class="card zf-hero-card zf-water">' +
          '<header><h3>' + tr('label.water') + '</h3><button class="zf-link" data-member="water">' + tr('memberHome.details') + '</button></header>' +
          '<div class="zf-water-body">' + waterGlass(water, waterGoal || 1) +
            '<div><b class="zf-big zf-num">' + (water / 1000).toFixed(2) + '<small> ' + tr('label.l') + '</small></b>' +
            '<p class="zf-hint">' + (waterGoal ? tr('label.of') + ' ' + (waterGoal / 1000).toFixed(1) + ' ' + tr('memberHome.litersGoal') : tr('label.noDailyGoalSet')) + '</p>' +
            '<div class="zf-water-add"><button class="btn sm" data-act-m="water" data-ml="250">+250</button><button class="btn sm" data-act-m="water" data-ml="500">+500</button></div>' +
            '<p class="zf-hint">' + tr('memberHome.waterResets') + '</p></div>' +
          '</div>' +
        '</section>' +
        '<section class="card zf-hero-card zf-steps">' +
          '<header><h3>' + tr('label.steps') + '</h3><button class="zf-link" data-member="activity">' + tr('memberHome.details') + '</button></header>' +
          '<div class="zf-ring-wrap">' + ringSvg(Math.round(steps / Math.max(1, stepGoal) * 100), '#3a8fd4', '') +
            '<div class="zf-ring-center"><b class="zf-num">' + steps.toLocaleString('en-US') + '</b><small>/ ' + stepGoal.toLocaleString('en-US') + '</small></div></div>' +
        '</section>' +
        '<section class="card zf-hero-card zf-weight">' +
          '<header><h3>' + tr('memberHome.currentWeight') + '</h3><button class="zf-link" data-member="weight">' + tr('memberHome.details') + '</button></header>' +
          '<div class="zf-weight-top"><b class="zf-big zf-num">' + (latest == null ? '–' : latest + '<small> ' + tr('label.kg') + '</small>') + '</b>' +
            (change == null || log.length < 2 ? '' : '<span class="zf-delta ' + (change <= 0 ? 'down' : 'up') + '"><bdi dir="ltr">' + (change > 0 ? '+' : '') + change.toFixed(1) + '</bdi> ' + tr('label.kg') + '</span>') + '</div>' +
          weightSpark(member) +
          (goalKg ? '<p class="zf-hint">' + tr('potential.goal') + ' ' + goalKg + ' ' + tr('label.kg') + '</p>' : '') +
        '</section>' +
      '</div>';
    }

    function ringCard(title, big, small, pct, color) {
      return '<div class="card" style="text-align:center"><div style="font-weight:700;color:var(--ink-2);font-size:.88rem">' + title + '</div>' +
      '<div class="zf-num" style="font-size:2rem;font-weight:800;margin:.4rem 0 .1rem">' + big + '</div><div style="color:var(--ink-3);font-size:.85rem">' + small + '</div>' +
      '<div class="progress-track" style="margin-top:.8rem"><div class="progress-fill" style="width:' + pct + '%' + (color ? ';background:' + color : '') + '"></div></div></div>';
    }

    function memberContent(id) {
      switch (id) {
        case 'home': return mHome();
        case 'features': return mFeatures();
        case 'workout': return mWorkout();
        case 'diet': return mDiet();
        case 'add-diet': return mAddDiet();
        case 'sleep': return mSleep();
        case 'weight': return mWeight();
        case 'water': return mWater();
        case 'activity': return mActivity();
        case 'insights': return mInsights();
        case 'scanner': return mScanner();
        case 'physique': return mPhysique();
        case 'alternatives': return mAlternatives();
        case 'strength': return mStrength();
        case 'endurance': return mEndurance();
        case 'mobility': return mMobility();
        case 'water-calc': return mWaterCalc();
        case 'bmr': return mCalc('bmr');
        case 'mifflin': return mCalc('mifflin');
        case 'recipes': return mRecipes();
        case 'videos': return mVideos();
        case 'sessions': return mSessions();
        case 'programs': return mPrograms();
        case 'builder': return mBuilder();
        case 'mealplans': return mMealPlans();
        case 'progress': return mProgress();
        case 'profile': return mProfile();
        case 'messages': return mMessages();
        case 'subscription': return mSubscription();
        case 'quizzes': return mForms();
        case 'courses': return mCourses();
        case 'documents': return mDocuments();
        case 'issues': return mIssues();
        default: return mHome();
      }
    }

    // A few days before the subscription ends: say so on the home screen, with
    // the one button that sends the renewal. Nothing when a renewal is already
    // waiting for the owner, and nothing for a coach previewing the client.
    function renewStrip() {
      var lc = window.MY_LIFECYCLE;
      if (!lc || !lc.renewSoon || (window.S && S.accountRole && S.accountRole !== 'member')) return '';
      var waiting = lc.openRequest && lc.openRequest.kind === 'renewal';
      return '<div class="lc-renew-strip"><div><p><strong>' + esc(waiting ? tr('life.renewWaiting') : tr('life.renewSoonTitle', { days: Math.max(0, lc.daysLeft) })) + '</strong></p>' +
        '<p class="lc-hint">' + esc(tr('life.renewSoonHint', { date: typeof trDate === 'function' ? trDate(lc.subEnd) : lc.subEnd })) + '</p></div>' +
        (waiting ? '' : '<button type="button" class="lc-primary" data-open-renewal>' + esc(tr('life.renewNow')) + '</button>') + '</div>';
    }
    function mHome() {
      var member = currentMember();
      normalizeMember(member);
      var restDay = window.MY_REST_DAY || { show: false, message: '' };
      var todayFood = member.foodJournal.filter(function (entry) { return entry.date === todayStr(); });
      var foodTotals = todayFood.reduce(function (sum, entry) {
        sum.kcal += entry.kcal; sum.p += entry.p; sum.c += entry.c; sum.f += entry.f;
        return sum;
      }, { kcal: 0, p: 0, c: 0, f: 0 });
      var hasWeight = member.tracking.weightLog.length > 0;
      var latestWeight = hasWeight ? member.tracking.weightLog[member.tracking.weightLog.length - 1].kg : null;
      var firstWeight = hasWeight ? member.tracking.weightLog[0].kg : null;
      var todayActivity = member.tracking.activityLog.filter(function (entry) { return entry.date === todayStr(); })[0] || { steps: 0 };
      var session = member.tracking.workoutSession || [];
      var doneExercises = session.filter(function (exercise) { return exercise.done; }).length;
      // A day with a session on it is not a rest day, whatever the schedule says,
      // and an empty session is not a workout he can continue.
      var hasSession = session.length > 0;
      var isRestDay = restDay.show && !hasSession;
      return mHead(tr('memberHome.title'), tr('memberHome.goodMorning') + ' ' + esc(member.n.split(' ')[0]) + ' ' + tr('label.hereIsYourDayAtAGlance')) +
      renewStrip() +
      (isRestDay ? '<div class="card" style="margin-bottom:1rem;border-left:4px solid var(--blue)"><h3 style="margin-bottom:.3rem">' + tr('memberHome.restDay') + '</h3>' +
        '<p style="color:var(--ink-2);font-size:.92rem">' + esc(restDay.message === 'Rest day. Recover, eat well and come back stronger tomorrow.' ? tr('api.restDayMessage') : restDay.message) + '</p></div>' : '') +
      homeHero(member, foodTotals, todayActivity) +
      '<div class="grid c2" style="margin-top:1rem">' +
        (isRestDay ? '<div class="card"><h3>' + tr('label.today') + '</h3><p style="color:var(--ink-2);margin:.4rem 0 0">' + tr('memberHome.noSessionToday') + '</p></div>'
        : '<div class="card"><h3>' + tr('label.todaySWorkout') + '</h3><p style="color:var(--ink-2);margin:.4rem 0 1rem">' +
        esc(member.lw ? member.lw.plan : tr('memberHome.noPlanAssigned')) +
        (hasSession ? ' · ' + countLabel(session.length, 'exercise') : ' ' + tr('memberHome.noExercisesYet')) + '</p>' +
        '<div class="progress-track"><div class="progress-fill" style="width:' + (hasSession ? Math.round(doneExercises / session.length * 100) : 0) + '%"></div></div>' +
        '<p style="font-size:.83rem;color:var(--ink-3);margin:.5rem 0 1rem">' +
        (hasSession ? countLabel(doneExercises, 'exercise') + ' ' + tr('label.of') + ' ' + countLabel(session.length, 'exercise') : tr('memberHome.coachHasNotAdded')) + '</p>' +
        (hasSession ? '<button class="btn primary" data-member="workout">' + tr('memberHome.continueWorkout') + '</button>' : '') + '</div>') +
        '<div class="card"><h3>' + tr('label.todaySMeals') + '</h3>' +
          (todayFood.length ? todayFood.map(function (entry) {
            var entryIdx = member.foodJournal.indexOf(entry);
            return '<div class="kv"><span>' + esc(entry.n) + '</span><span><b>' + entry.kcal + ' ' + tr('label.kcal') + '</b> ' +
              '<button class="btn ghost sm" data-act-m="food-edit" data-i="' + entryIdx + '">' + tr('label.edit') + '</button>' +
              '<button class="btn ghost sm" data-act-m="food-delete" data-i="' + entryIdx + '">' + tr('label.delete') + '</button></span></div>';
          }).join('') : '<p class="detail-copy">' + tr('memberHome.noMealsLogged') + '</p>') +
        '<button class="btn" style="margin-top:1rem" data-member="add-diet">' + tr('label.addDietEntry') + '</button></div>' +
      '</div>' +
      '<div class="section-label">' + tr('memberHome.quickAccess') + '</div><div class="app-grid">' +
        [tr('count.recipes'), 'strength', 'scanner', 'weight', 'water', 'quizzes'].map(function (pid) {
          var page = MEMBER_PAGES.filter(function (candidate) { return candidate.id === pid; })[0] || { t: pid, d: '' };
          if (pid === 'recipes') page = { t: 'nav.recipes', d: 'memberHome.recipesCard' };
          if (pid === 'quizzes') page = { t: 'label.forms', d: 'memberHome.formsCard' };
          // Six doors with six different marks: the icon says what is behind
          // the door, so a row of six does not read as six of the same thing.
          var tileIcon = { recipes: 'food', strength: 'dumbbell', scanner: 'scan', weight: 'chart', water: 'drop', quizzes: 'quiz' }[pid] || 'app';
          return '<button class="app-tile" data-member="' + pid + '"><span class="icon-tile">' + ic(tileIcon) + '</span><span>' + tr(page.t) + '</span><small>' + esc(tr(page.d)) + '</small></button>';
        }).join('') + '</div>';
    }

    function mFeatures() {
      var feats = [
        [tr('memberFeatures.workoutPrograms'), tr('memberFeatures.workoutProgramsBody')],
        [tr('memberFeatures.dietRecipes'), tr('memberFeatures.dietRecipesBody')],
        [tr('label.trackers'), tr('memberFeatures.trackersBody')],
        [tr('memberFeatures.progressTools'), tr('memberFeatures.progressToolsBody')],
        [tr('memberFeatures.tests'), tr('memberFeatures.testsBody')],
        [tr('memberFeatures.coachChat'), tr('memberFeatures.coachChatBody')]
      ];
      return mHead(tr('label.features'), tr('memberFeatures.allIncluded')) +
      '<div class="grid c3">' + feats.map(function (f) {
        return '<div class="card"><span class="icon-tile" style="margin-bottom:.7rem">' + ic('check') + '</span><h3>' + f[0] + '</h3><p style="color:var(--ink-2);font-size:.9rem;margin-top:.3rem">' + f[1] + '</p></div>';
      }).join('') + '</div>';
    }

    // A finished session stays on the page as a record, with nothing left to press.
    function closedSessionCard(member) {
      var session = member.tracking.workoutSession || [];
      var done = session.filter(function (exercise) { return exercise.done; }).length;
      return '<div class="card" style="margin-top:1rem;border-left:4px solid var(--green-dark, #1da463)">' +
        '<h3 style="margin-bottom:.3rem">' + tr('label.todaySSessionIsDone') + '</h3>' +
        '<p style="color:var(--ink-2);font-size:.92rem;margin:.2rem 0 .7rem">' + tr('label.youFinished') + ' ' + done + ' ' + tr('label.of') + ' ' + session.length +
        ' ' + tr('label.exercisesOn') + ' ' + fmtDate(member.tracking.sessionClosedOn) + tr('label.itIsSavedToYourHistoryAndYouCanStartAFreshSessionTomorrow') + '</p>' +
        session.map(function (exercise) {
          return '<div class="kv"><span>' + doneMark(exercise.done) + esc(exercise.name) +
            '<br /><small style="color:var(--ink-3)">' + exercise.sets + ' ' + tr('label.setsTimes') + ' ' + countLabel(exercise.reps, 'rep') +
            (exercise.load ? ' · ' + esc(exercise.load) : '') + '</small></span>' +
            '<span class="badge ' + (exercise.done ? 'green' : 'grey') + '">' + (exercise.done ? tr('label.done') : tr('sessionLog.notDone')) + '</span></div>';
        }).join('') + '</div>';
    }
    function mWorkoutControls(member) {
      var settings = member.clientSettings || {};
      var canComment = settings.workoutComments !== false;
      // The coach's switch is customWorkout; reading a different key here meant
      // the feature could never be turned on for anyone.
      var canCustomize = settings.customWorkout === true;
      // The card stays even with everything off, so a client who had the box
      // yesterday is told why it is gone rather than left wondering.

      var comments = (member.messages || []).filter(function (message) { return message.author === 'member'; }).slice(-3).reverse();
      return '<div class="card" style="margin-top:1rem"><div style="display:flex;gap:.6rem;align-items:center;flex-wrap:wrap">' +
        '<h3 style="flex:1;margin:0">' + tr('memberWorkoutControls.ownNotes') + '</h3>' +
        (canCustomize ? '<button class="btn sm primary" data-act-m="custom-workout-add">' + tr('label.addMyOwnSession') + '</button>' : '') + '</div>' +
        (canComment
          ? '<div style="display:flex;gap:.5rem;margin-top:.7rem"><input class="input" id="wc-text" placeholder="' + tr('memberWorkoutControls.howDidItGo') + '" style="flex:1" />' +
            '<button class="btn primary sm" data-act-m="workout-comment-save">' + tr('label.send') + '</button></div>'
          : '<p style="color:var(--ink-2);font-size:.9rem;margin-top:.6rem">' + tr('memberWorkoutControls.commentsOff') + '</p>') +
        (comments.length ? '<div style="margin-top:.7rem">' + comments.map(function (message) {
          return '<div class="kv"><span style="font-size:.88rem">' + esc(message.body) + '</span><span style="font-size:.78rem;color:var(--ink-3)">' + fmtDate(String(message.when).slice(0, 10)) + '</span></div>';
        }).join('') + '</div>' : '') +
        '</div>';
    }
    // The rest timer the settings screen already promised. Its state lives on S
    // so a redraw does not lose the count, and it counts from a wall-clock end
    // time rather than by subtracting a tick, so a backgrounded tab stays right.
    function restSecondsFor(member) {
      var n = Number(member && member.clientSettings && member.clientSettings.workoutRestSeconds);
      return Number.isFinite(n) && n > 0 ? Math.round(n) : 90;
    }
    function restClockText(remaining) {
      var r = Math.max(0, Math.round(remaining));
      return Math.floor(r / 60) + ':' + String(r % 60).padStart(2, '0');
    }
    function restTimerState() {
      if (!window.S.restTimer) window.S.restTimer = { endsAt: 0, remaining: null, running: false, paused: false };
      return window.S.restTimer;
    }
    function stopRestTicker() {
      if (window.REST_TICKER) { clearInterval(window.REST_TICKER); window.REST_TICKER = null; }
    }
    // The buttons are part of the timer's state, so they are painted with it.
    // Without this, "Start rest" stayed clickable while the timer ran and Pause
    // stayed disabled, so the one control that could stop it did nothing.
    function paintRestButtons() {
      var state = restTimerState();
      var start = document.querySelector('[data-act-m="rest-start"]');
      if (start) {
        start.disabled = !!state.running;
        start.textContent = state.running ? tr('label.resting') : state.paused ? tr('label.resume') : tr('rest.start');
      }
      var pause = document.querySelector('[data-act-m="rest-pause"]');
      if (pause) pause.disabled = !state.running;
    }
    function paintRestClock() {
      var state = restTimerState();
      var member = currentMember();
      var shown = state.remaining == null ? restSecondsFor(member) : state.remaining;
      var el = document.getElementById('rest-clock');
      if (el) el.textContent = restClockText(shown);
      var note = document.getElementById('rest-note');
      if (note) note.textContent = state.running ? tr('label.resting') : shown <= 0 ? tr('rest.over') : state.paused ? tr('label.paused') : tr('label.ready');
      paintRestButtons();
    }
    function startRestTimer(seconds) {
      var state = restTimerState();
      var total = seconds == null ? restSecondsFor(currentMember()) : seconds;
      state.remaining = total;
      state.endsAt = Date.now() + total * 1000;
      state.running = true;
      state.paused = false;
      stopRestTicker();
      paintRestClock();
      window.REST_TICKER = setInterval(function () {
        var live = restTimerState();
        var left = (live.endsAt - Date.now()) / 1000;
        live.remaining = Math.max(0, left);
        if (left <= 0) { live.running = false; live.remaining = 0; stopRestTicker(); }
        paintRestClock();
      }, 250);
    }
    function pauseRestTimer() {
      var state = restTimerState();
      if (!state.running) return;
      state.remaining = Math.max(0, (state.endsAt - Date.now()) / 1000);
      state.running = false;
      state.paused = true;
      stopRestTicker();
      paintRestClock();
    }
    function resetRestTimer() {
      stopRestTicker();
      var state = restTimerState();
      state.running = false;
      state.paused = false;
      state.remaining = restSecondsFor(currentMember());
      paintRestClock();
    }
    function restTimerCard(member) {
      var state = restTimerState();
      var seconds = restSecondsFor(member);
      var shown = state.remaining == null ? seconds : state.remaining;
      var auto = !(member.clientSettings && member.clientSettings.autoRestTimer === false);
      return '<div class="card" style="margin-top:1rem"><div style="display:flex;gap:.9rem;align-items:center;flex-wrap:wrap">' +
        '<div><h3 style="margin:0">' + tr('rest.timer') + '</h3><small style="color:var(--ink-3)" id="rest-note">' +
          (state.running ? tr('label.resting') : shown <= 0 ? tr('rest.over') : state.paused ? tr('label.paused') : tr('label.ready')) + '</small></div>' +
        '<div id="rest-clock" style="font-size:1.7rem;font-weight:800;letter-spacing:.02em">' + restClockText(shown) + '</div>' +
        '<span style="flex:1"></span>' +
        '<button class="btn primary sm" data-act-m="rest-start"' + (state.running ? ' disabled' : '') + '>' +
          (state.running ? tr('label.resting') : state.paused ? tr('label.resume') : tr('rest.start')) + '</button>' +
        '<button class="btn sm" data-act-m="rest-pause"' + (state.running ? '' : ' disabled') + '>' + tr('label.pause') + '</button>' +
        '<button class="btn ghost sm" data-act-m="rest-plus">' + tr('label.15s') + '</button>' +
        '<button class="btn ghost sm" data-act-m="rest-reset">' + tr('label.reset') + '</button>' +
        '</div><small style="color:var(--ink-3)">' + seconds + ' ' + tr('rest.secondsBetweenSets') + ' ' +
          (auto ? tr('rest.startsItself') : tr('rest.autoOff')) + '</small></div>';
    }

    function mWorkout() {
      var member = currentMember();
      normalizeMember(member);
      var session = member.tracking.workoutSession || [];
      var doneCount = session.filter(function (exercise) { return exercise.done; }).length;
      var assignedProgram = PROGRAMS.filter(function (program) { return member.lw && program.n === member.lw.plan; })[0];
      // The program list the client can read carries weeks and days a week but
      // not the day-by-day plan, so progress comes from his own session and the
      // label never claims the program has no sessions.
      var progress = session.length
        ? Math.round(doneCount / session.length * 100)
        : (assignedProgram && member.tracking.programProgress[assignedProgram.n] != null
          ? member.tracking.programProgress[assignedProgram.n]
          : 0);
      return mHead(tr('memberWorkout.dashboard'), esc(member.lw ? member.lw.plan : tr('memberWorkout.assignedTraining'))) +
      '<div class="grid c3">' +
        statCard(tr('memberWorkout.exercisesDone'), (doneCount || 0) + '/' + (session.length || 0), tr('label.inTodaySSession')) +
        statCard(tr('memberWorkout.daysPlanned'),
          String(member.workoutCalendar.filter(function (day) { return day.status === 'Planned'; }).length
            || (assignedProgram && assignedProgram.dpw ? assignedProgram.dpw : 0)),
          member.workoutCalendar.filter(function (day) { return day.status === 'Planned'; }).length
            ? tr('memberWorkout.onYourCalendar')
            : (assignedProgram && assignedProgram.dpw ? tr('memberWorkout.daysPerWeek') : tr('memberWorkout.noDaysPlanned'))) +
        statCard(tr('memberWorkout.programProgress'),
          session.length ? progress + '%' : '-',
          assignedProgram
            ? (session.length ? tr('label.ofTodaySSession') : assignedProgram.weeks + ' ' + tr('label.weekProgram') + ' ' + assignedProgram.dpw + ' ' + tr('label.daysAWeek'))
            : tr('memberWorkout.currentSession')) +
      '</div>' +
      (member.tracking.sessionClosedOn === todayStr() ? closedSessionCard(member) : '') +
      '<div class="card" style="margin-top:1rem' + (member.tracking.sessionClosedOn === todayStr() ? ';display:none' : '') + '"><div style="display:flex;gap:.6rem;align-items:center;flex-wrap:wrap"><h3 style="flex:1">' + tr('label.todayComma') + ' ' + esc((member.lw && member.lw.plan) || tr('label.yourWorkout')) + '</h3>' +
      '<button class="btn sm" data-act-m="session-exercise-add">' + tr('label.addExercise') + '</button></div>' +
      (session.length ? session.map(function (exercise, exerciseIdx) {
        return '<div class="kv"><span>' + doneMark(exercise.done, 'ex-' + exerciseIdx) + esc(exercise.name) +
          '<br /><small style="color:var(--ink-3)">' + exercise.sets + ' ' + tr('label.setsTimes') + ' ' + exercise.reps + ' ' + tr('memberWorkout.repsDot') + ' ' + esc(exercise.load) + '</small></span>' +
          '<span><button class="btn ghost sm" data-act-m="session-exercise-edit" data-i="' + exerciseIdx + '">' + tr('label.edit') + '</button>' +
          '<button class="btn ghost sm" data-act-m="session-exercise-delete" data-i="' + exerciseIdx + '">' + tr('label.delete') + '</button>' +
          '<button class="btn sm" data-act-m="ex-done" data-i="' + exerciseIdx + '">' + (exercise.done ? tr('label.undo') : tr('memberWorkout.markDone')) + '</button></span></div>';
      }).join('') : '<p class="detail-copy">' + tr('label.noExercisesInTodaySSessionYet') + '</p>') +
      '<div style="display:flex;gap:.6rem;margin-top:1rem;flex-wrap:wrap">' +
      (session.length ? '<button class="btn primary" data-act-m="finish-wo">' + tr('memberWorkout.finish') + '</button>' : '') +
      '<button class="btn" data-member="videos">' + tr('memberWorkout.watchVideos') + '</button></div></div>' +
      restTimerCard(member) +
      // A session the client added to his own calendar belongs on this screen,
      // not only in the database.
      (function () {
        var added = (member.workoutCalendar || []).slice().sort(function (a, b) { return String(a.date).localeCompare(String(b.date)); }).slice(0, 6);
        if (!added.length) return '';
        return '<div class="card" style="margin-top:1rem"><h3 style="margin-bottom:.5rem">' + tr('memberWorkout.onYourCalendar') + '</h3>' +
          added.map(function (day, dayIdx) {
            return '<div class="kv"><span><strong>' + esc(day.n) + '</strong><br /><small style="color:var(--ink-3)">' +
              fmtDate(day.date) + ' · ' + esc(day.status || tr('label.planned')) + '</small></span><span>' +
              '<button class="btn ghost sm" data-act-m="custom-workout-edit" data-i="' + (member.workoutCalendar.indexOf(day)) + '">' + tr('label.edit') + '</button>' +
              '<button class="btn ghost sm" data-act-m="custom-workout-delete" data-i="' + (member.workoutCalendar.indexOf(day)) + '">' + tr('label.delete') + '</button></span></div>';
          }).join('') + '</div>';
      })() +
      mWorkoutControls(member);
    }

    function mealRows() {
      var member = currentMember();
      normalizeMember(member);
      var todayFood = member.foodJournal.filter(function (entry) { return entry.date === todayStr(); });
      if (!todayFood.length) return '<p class="detail-copy">' + tr('memberHome.noMealsLogged') + '</p>';
      return todayFood.map(function (entry) {
        var entryIdx = member.foodJournal.indexOf(entry);
        return '<div class="kv"><span>' + esc(entry.n) + '<br /><small style="color:var(--ink-3)">' + esc(entry.meal) +
          ' ' + tr('macro.dotP') + ' ' + entry.p + tr('macro.gC') + ' ' + entry.c + tr('macro.gF') + ' ' + entry.f + 'g</small></span>' +
          '<span><b>' + entry.kcal + ' ' + tr('label.kcal') + '</b> ' +
          '<button class="btn ghost sm" data-act-m="food-edit" data-i="' + entryIdx + '">' + tr('label.edit') + '</button>' +
          '<button class="btn ghost sm" data-act-m="food-delete" data-i="' + entryIdx + '">' + tr('label.delete') + '</button></span></div>';
      }).join('');
    }

    function mDiet() {
      var member = currentMember();
      normalizeMember(member);
      var todayFood = member.foodJournal.filter(function (entry) { return entry.date === todayStr(); });
      var totals = todayFood.reduce(function (sum, entry) {
        sum.kcal += entry.kcal; sum.p += entry.p; sum.c += entry.c; sum.f += entry.f;
        return sum;
      }, { kcal: 0, p: 0, c: 0, f: 0 });
      var targets = member.macroTargets;
      return mHead(tr('memberNav.dietDashboard'), esc(member.ld ? member.ld.plan : tr('memberDiet.title')) + '-' + targets.kcal.toLocaleString('en-US') + ' ' + tr('label.kcalTarget')) +
      '<div class="grid c4">' +
        ringCard(tr('label.calories'), totals.kcal.toLocaleString('en-US'), tr('label.of') + ' ' + targets.kcal.toLocaleString('en-US') + ' ' + tr('label.kcal'),
          Math.min(100, Math.round(totals.kcal / Math.max(1, targets.kcal) * 100))) +
        '<div class="card"><div class="grid c3" style="gap:.4rem">' +
          '<div class="macro"><div class="v">' + totals.p + ' ' + tr('label.gram') + '</div><div class="l">' + tr('label.proteinSlash') + ' ' + targets.p + ' ' + tr('label.gram') + '</div></div>' +
          '<div class="macro"><div class="v">' + totals.c + ' ' + tr('label.gram') + '</div><div class="l">' + tr('label.carbsSlash') + ' ' + targets.c + ' ' + tr('label.gram') + '</div></div>' +
          '<div class="macro"><div class="v">' + totals.f + ' ' + tr('label.gram') + '</div><div class="l">' + tr('label.fatSlash') + ' ' + targets.f + ' ' + tr('label.gram') + '</div></div></div>' +
          '<div class="progress-track" style="margin-top:.9rem"><div class="progress-fill" style="width:' +
          Math.min(100, Math.round(totals.kcal / Math.max(1, targets.kcal) * 100)) + '%"></div></div>' +
          '<p style="text-align:center;color:var(--ink-3);font-size:.82rem;margin-top:.4rem">' + tr('memberDiet.macrosToday') + '</p></div>' +
        ringCard(tr('memberDiet.mealsLogged'), String(todayFood.length), tr('label.entriesToday'), Math.min(100, todayFood.length * 25)) +
        ringCard(tr('label.water'), arNum(litres(todayWaterMl(member), 2) || 0) + ' ' + tr('label.l'), (litres(member.tracking.waterGoalMl, 1) === null ? tr('label.noDailyGoalSet') : tr('label.of') + ' ' + arNum(litres(member.tracking.waterGoalMl, 1)) + ' ' + tr('memberHome.litersGoal')),
          Math.min(100, Math.round((safeNum(todayWaterMl(member)) || 0) / Math.max(1, safeNum(member.tracking.waterGoalMl) || 1) * 100)), 'var(--water)') +
      '</div>' +
      '<div class="card" style="margin-top:1rem"><h3 style="margin-bottom:.4rem">' + tr('label.todaySMeals') + '</h3>' + mealRows() +
      '<button class="btn primary" style="margin-top:1rem" data-member="add-diet">' + tr('label.addDietEntry') + '</button> ' +
      '<button class="btn" data-member="recipes">' + tr('memberDiet.browseRecipes') + '</button></div>';
    }

    function mAddDiet() {
      var opts = RECIPES.map(function (r) { return '<option value="' + esc(r.n) + '">' + esc(r.n) + '-' + r.kcal + ' ' + tr('label.kcal') + '</option>'; }).join('');
      return mHead(tr('memberNav.addDietEntry'), tr('memberDiet.logFromDatabase')) +
      '<div class="card" style="max-width:640px"><form id="diet-form" style="display:grid;gap:.9rem">' +
      '<div><label class="field">' + tr('label.meal') + '</label><select class="input" id="de-meal"><option>' + tr('label.breakfast') + '</option><option>' + tr('label.lunch') + '</option><option>' + tr('label.dinner') + '</option><option>' + tr('label.snack') + '</option></select></div>' +
      '<div><label class="field">' + tr('label.recipe') + '</label><select class="input" id="de-recipe">' + opts + '</select></div>' +
      '<div><label class="field">' + tr('memberDiet.orType') + '</label><input class="input" id="de-custom" placeholder="' + tr('memberDiet.foodHint') + '" /></div>' +
      '<div><label class="field">' + tr('memberDiet.portion') + '</label><input class="input" id="de-grams" type="number" value="100" min="1" /></div>' +
      '<button class="btn primary" type="submit">' + tr('foodJournal.addEntry') + '</button></form></div>' +
      '<div class="card" style="margin-top:1rem;max-width:640px"><h3 style="margin-bottom:.4rem">' + tr('memberDiet.loggedToday') + '</h3>' + mealRows() + '</div>';
    }

    function mSleep() {
      var member = currentMember();
      normalizeMember(member);
      var latest = member.tracking.sleepLog.length
        ? member.tracking.sleepLog[member.tracking.sleepLog.length - 1]
        : { date: todayStr(), hours: 0, score: 0, deepMinutes: 0, remMinutes: 0, lightMinutes: 0, awakeMinutes: 0 };
      function durationLabel(minutes) {
        return Math.floor(minutes / 60) + 'h ' + String(minutes % 60).padStart(2, '0') + 'm';
      }
      return mHead(tr('memberNav.sleepAnalysis'), tr('memberSleep.subtitle')) +
      '<div class="grid c3">' +
        ringCard(tr('memberSleep.duration'), durationLabel(Math.round(latest.hours * 60)), tr('potential.goal') + ' ' + member.tracking.sleepGoalHours + 'h',
          Math.min(100, Math.round(latest.hours / Math.max(1, member.tracking.sleepGoalHours) * 100))) +
        ringCard(tr('memberSleep.score'), String(latest.score), latest.score >= 80 ? tr('label.good') : tr('memberSleep.keepImproving'), latest.score) +
        ringCard(tr('memberSleep.deep'), durationLabel(latest.deepMinutes), tr('memberUi.percentOfNight', { count: Math.round(latest.deepMinutes / Math.max(1, latest.hours * 60) * 100) }),
          Math.min(100, latest.deepMinutes)) +
      '</div>' +
      '<div class="card" style="margin-top:1rem"><div style="display:flex;gap:.6rem;align-items:center;flex-wrap:wrap"><h3 style="flex:1">' + tr('memberSleep.log') + '</h3>' +
      '<button class="btn sm primary" data-act-m="sleep-add">' + tr('label.addSleepEntry') + '</button></div>' +
      member.tracking.sleepLog.slice().reverse().map(function (entry) {
        var entryIdx = member.tracking.sleepLog.indexOf(entry);
        return '<div class="kv"><span><strong>' + fmtDate(entry.date) + '</strong><br /><small style="color:var(--ink-3)">' + tr('label.score') + ' ' + entry.score +
          ' ' + tr('memberSleep.deepDot') + ' ' + durationLabel(entry.deepMinutes) + ' ' + tr('memberSleep.remDot') + ' ' + durationLabel(entry.remMinutes) + '</small></span>' +
          '<span><b>' + durationLabel(Math.round(entry.hours * 60)) + '</b> ' +
          '<button class="btn ghost sm" data-act-m="sleep-edit" data-i="' + entryIdx + '">' + tr('label.edit') + '</button>' +
          '<button class="btn ghost sm" data-act-m="sleep-delete" data-i="' + entryIdx + '">' + tr('label.delete') + '</button></span></div>';
      }).join('') +
      '<h3 style="margin:1rem 0 .6rem">' + tr('memberSleep.latestStages') + '</h3>' +
        [[tr('label.awake'), latest.awakeMinutes], [tr('label.rem'), latest.remMinutes], [tr('label.light'), latest.lightMinutes], [tr('label.deep'), latest.deepMinutes]].map(function (stage) {
          var pct = Math.round(stage[1] / Math.max(1, latest.hours * 60) * 100);
          return '<div class="kv"><span>' + stage[0] + '</span><b>' + durationLabel(stage[1]) + '</b></div>' +
            '<div class="progress-track" style="margin-bottom:.4rem"><div class="progress-fill" style="width:' + pct + '%"></div></div>';
        }).join('') + '</div>';
    }

    function mWeight() {
      var member = currentMember();
      normalizeMember(member);
      // A row with no weight in it used to reach the chart as a number, and one
      // NaN point turns the whole line into points="0,NaN 90,NaN". Only entries
      // that carry a real weight are charted, and the goal only counts when it is
      // a real number too.
      var log = member.tracking.weightLog
        .filter(function (entry) { return entry && isFinite(Number(entry.kg)); })
        .map(function (entry) { return { date: entry.date, kg: Number(entry.kg) }; })
        .sort(function (a, b) { return a.date < b.date ? -1 : 1; });
      var goalKg = isFinite(Number(member.tracking.weightGoalKg)) && Number(member.tracking.weightGoalKg) > 0
        ? Number(member.tracking.weightGoalKg) : null;
      var latest = log.length ? log[log.length - 1] : { kg: 0, date: todayStr() };
      var first = log.length ? log[0] : latest;
      var scale = log.map(function (entry) { return entry.kg; }).concat(goalKg == null ? [] : [goalKg]);
      var minKg = scale.length ? Math.min.apply(null, scale) : 0;
      var maxKg = scale.length ? Math.max.apply(null, scale) : 0;
      var points = log.map(function (entry, idx) {
        var x = log.length === 1 ? 180 : Math.round(idx / (log.length - 1) * 360);
        var y = maxKg === minKg ? 50 : Math.round(88 - (entry.kg - minKg) / (maxKg - minKg) * 72);
        return x + ',' + y;
      }).join(' ');
      return mHead(tr('memberNav.weightTracker'), tr('memberWeight.subtitle')) +
      '<div class="grid c3">' +
        statCard(tr('memberHome.currentWeight'), latest.kg + ' ' + tr('label.kg'), tr('label.updated') + ' ' + fmtDate(latest.date)) +
        statCard(tr('label.change'), '<bdi dir="ltr">' + (latest.kg - first.kg).toFixed(1) + '</bdi> ' + tr('label.kg'), tr('memberWeight.since') + ' ' + fmtDate(first.date)) +
        statCard(tr('potential.goal'), goalKg == null ? '-' : goalKg + ' ' + tr('label.kg'), goalKg == null ? tr('memberWeight.noGoalYet') : Math.abs(latest.kg - goalKg).toFixed(1) + ' ' + tr('memberWeight.kgToGo')) +
      '</div>' +
      '<div class="card" style="margin-top:1rem"><div style="display:flex;gap:.6rem;align-items:center;flex-wrap:wrap"><h3 style="flex:1">' + tr('memberWeight.history') + '</h3>' +
      '<button class="btn sm" data-act-m="weight-goal-edit">' + tr('goal.edit') + '</button></div>' +
      '<svg viewBox="0 0 360 100" style="width:100%;height:auto;overflow:visible" role="img" aria-label="' + tr('memberWeight.chart') + '">' +
      '<line x1="0" y1="90" x2="360" y2="90" stroke="var(--line)" />' +
      // The highest and lowest weights as faint rules, so the slope has a scale.
      (points && maxKg !== minKg ? '<line x1="0" y1="16" x2="360" y2="16" stroke="var(--line)" stroke-dasharray="2 4" />' +
        '<text x="0" y="12" font-size="10" fill="var(--ink-3)" direction="ltr" class="zf-num-label">' + arNum(maxKg) + ' ' + tr('label.kg') + '</text>' +
        '<text x="0" y="86" font-size="10" fill="var(--ink-3)" direction="ltr" class="zf-num-label">' + arNum(minKg) + ' ' + tr('label.kg') + '</text>' : '') +
      // The line draws itself in the first time it is seen and whenever a weight
      // changes it (app/motion.js); the newest weigh-in is the dot at its end.
      (points ? '<polyline class="zf-draw" pathLength="1" points="' + points + '" fill="none" stroke="var(--ev-blue)" stroke-width="2.5" stroke-linejoin="round" stroke-linecap="round" />' +
        '<circle class="zf-dot" cx="' + points.split(' ').pop().split(',')[0] + '" cy="' + points.split(' ').pop().split(',')[1] + '" r="4.5" fill="var(--ev-blue)" stroke="var(--surface)" stroke-width="2" />' : '') + '</svg>' +
      log.slice().reverse().map(function (entry) {
        var entryIdx = member.tracking.weightLog.indexOf(entry);
        return '<div class="kv"><span>' + fmtDate(entry.date) + '</span><span><b>' + entry.kg + ' ' + tr('label.kg') + '</b> ' +
          '<button class="btn ghost sm" data-act-m="weight-edit" data-i="' + entryIdx + '">' + tr('label.edit') + '</button>' +
          '<button class="btn ghost sm" data-act-m="weight-delete" data-i="' + entryIdx + '">' + tr('label.delete') + '</button></span></div>';
      }).join('') +
      '<form id="weight-form" style="display:flex;gap:.6rem;margin-top:1rem;flex-wrap:wrap">' +
      '<input class="input" id="w-date" type="date" value="' + todayStr() + '" style="width:auto" />' +
      '<input class="input" id="w-val" type="number" step="0.1" placeholder="' + tr('memberWeight.addWeight') + '" style="flex:1;min-width:200px" required />' +
      '<button class="btn primary" type="submit">' + tr('memberWeight.logWeight') + '</button></form></div>';
    }

    // The glass: the level rises to today's share of the goal, a drop falls in
    // when water is added, and a stamp lands the moment the goal is reached.
    // app/motion.js moves them; here they are only drawn where they belong.
    function waterGlass(ml, goal) {
      var share = Math.max(0, Math.min(1, ml / Math.max(1, goal)));
      var top = 8;
      var depth = 108;
      var level = Math.round(top + (1 - share) * depth);
      var ticks = [0.25, 0.5, 0.75].map(function (f) {
        var y = Math.round(top + (1 - f) * depth);
        return '<line x1="14" y1="' + y + '" x2="22" y2="' + y + '" stroke="var(--ink-3)" stroke-width="1" />';
      }).join('');
      return '<svg class="zf-glass" width="96" height="132" viewBox="0 0 96 132" role="img" aria-label="' +
        esc(tr('memberWater.glass', { pct: Math.round(share * 100) + '%' })) + '">' +
        '<defs><clipPath id="zf-glass-inside"><path d="M12 8 L84 8 L74 124 L22 124 Z" /></clipPath></defs>' +
        '<g clip-path="url(#zf-glass-inside)">' +
          '<rect x="0" y="0" width="96" height="132" fill="var(--water-soft)" />' +
          '<g class="zf-glass-level" data-zf-y="' + level + '" data-zf-y0="' + (top + depth) + '" style="transform:translateY(' + level + 'px)">' +
            '<g class="zf-wave"><path d="M0 4 Q15 0 30 4 T60 4 T90 4 T120 4 T150 4 T180 4 V140 H0 Z" fill="var(--water)" /></g>' +
          '</g>' +
          '<circle class="zf-drop" data-zf-watch="water-ml" data-zf-value="' + ml + '" cx="48" cy="22" r="4" fill="var(--water)" />' +
        '</g>' +
        ticks +
        '<path d="M12 8 L84 8 L74 124 L22 124 Z" fill="none" stroke="var(--ink)" stroke-width="2" stroke-linejoin="round" />' +
      '</svg>';
    }
    function mWater() {
      var member = currentMember();
      normalizeMember(member);
      var goal = member.tracking.waterGoalMl;
      var ml = todayWaterMl(member);
      var pct = Math.min(100, Math.round(ml / Math.max(1, goal) * 100));
      var reached = goal > 0 && ml >= goal;
      return mHead(tr('memberNav.waterTracker'), tr('memberWater.subtitle')) +
      '<div class="card" style="max-width:560px">' +
      '<div style="display:flex;gap:1.25rem;align-items:center;flex-wrap:wrap">' + waterGlass(ml, goal) +
      '<div style="flex:1;min-width:160px">' +
        '<div style="font-size:2.2rem;font-weight:700;line-height:1.15"><span class="zf-num">' + (ml / 1000).toFixed(2) + '</span> <span style="font-size:1rem;font-weight:500;color:var(--ink-2)">' + tr('label.l') + '</span></div>' +
        '<p style="color:var(--ink-2);margin:.2rem 0 .6rem">' + tr('label.of') + ' ' + (goal / 1000).toFixed(1) + ' ' + tr('memberWater.dailyGoal') + ' ' + pct + '%</p>' +
        '<div class="progress-track"><div class="progress-fill" style="width:' + pct + '%;background:var(--water)"></div></div>' +
        '<div style="min-height:2.2rem;margin-top:.7rem">' +
          '<span class="zf-stamp" data-zf-watch="water-goal" data-zf-value="' + (reached ? 1 : 0) + '"' + (reached ? '' : ' hidden') + '>' + tr('memberWater.goalReached') + '</span>' +
        '</div>' +
      '</div></div>' +
      '<div style="display:flex;gap:.6rem;flex-wrap:wrap;margin-top:1rem">' +
      '<button class="btn" data-act-m="water" data-ml="250">' + tr('label.250MlGlass') + '</button>' +
      '<button class="btn" data-act-m="water" data-ml="500">' + tr('label.500MlBottle') + '</button>' +
      '<button class="btn" data-act-m="water-custom">' + tr('memberWater.customAmount') + '</button>' +
      '<button class="btn" data-act-m="water-goal-edit">' + tr('goal.edit') + '</button>' +
      '<button class="btn" data-act-m="water-reset">' + tr('label.reset') + '</button></div>' +
      '<div style="text-align:start;margin-top:1rem"><h3 style="margin-bottom:.5rem">' + tr('member.waterLog') + '</h3>' +
      member.tracking.waterLog.slice().reverse().map(function (entry) {
        var entryIdx = member.tracking.waterLog.indexOf(entry);
        return '<div class="kv"><span>' + fmtDate(entry.date) + '</span><span><b>' + entry.ml + ' ' + tr('label.ml') + '</b> ' +
          '<button class="btn ghost sm" data-act-m="water-entry-edit" data-i="' + entryIdx + '">' + tr('label.edit') + '</button>' +
          '<button class="btn ghost sm" data-act-m="water-entry-delete" data-i="' + entryIdx + '">' + tr('label.delete') + '</button></span></div>';
      }).join('') + '</div>' +
      '<p style="color:var(--ink-3);font-size:.85rem;margin-top:1rem">' + tr('memberWater.notSure') + ' ' + '<a href="#" data-member="water-calc">' + tr('memberNav.waterCalculator') + '</a>.</p></div>';
    }

    function mActivity() {
      var member = currentMember();
      normalizeMember(member);
      var today = member.tracking.activityLog.filter(function (entry) { return entry.date === todayStr(); })[0]
        || { steps: 0, distanceKm: 0, activeMinutes: 0 };
      return mHead(tr('memberNav.activitySteps'), tr('memberActivity.subtitle')) +
      '<div class="grid c3">' +
        ringCard(tr('memberActivity.stepsToday'), arNum(today.steps), tr('label.of') + ' ' + arNum(member.tracking.activityGoalSteps) + ' ' + tr('label.goal'),
          Math.min(100, Math.round(today.steps / Math.max(1, member.tracking.activityGoalSteps) * 100))) +
        ringCard(tr('label.distance'), tr('memberUi.km', { count: today.distanceKm }), tr('memberActivity.walkingRunning'), Math.min(100, Math.round(today.distanceKm / 9 * 100))) +
        ringCard(tr('memberActivity.activeMinutes'), countLabel(today.activeMinutes, 'minute'), tr('label.of90MinGoal'), Math.min(100, Math.round(today.activeMinutes / 90 * 100))) +
      '</div>' +
      '<div class="card" style="margin-top:1rem"><div style="display:flex;gap:.6rem;align-items:center;flex-wrap:wrap"><h3 style="flex:1">' + tr('memberActivity.log') + '</h3>' +
      '<button class="btn sm" data-act-m="activity-goal-edit">' + tr('member.editStepGoal') + '</button>' +
      (member.clientSettings.logActivities === false
        ? '<span class="badge grey">' + tr('memberActivity.loggingOff') + '</span>'
        : '<button class="btn sm primary" data-act-m="activity-add">' + tr('label.addActivity') + '</button>') + '</div>' +
      member.tracking.activityLog.slice().reverse().map(function (entry) {
        var entryIdx = member.tracking.activityLog.indexOf(entry);
        var pct = Math.min(100, Math.round(entry.steps / Math.max(1, member.tracking.activityGoalSteps) * 100));
        return '<div class="kv"><span><strong>' + fmtDate(entry.date) + '</strong><br /><small style="color:var(--ink-3)">' +
          entry.distanceKm + ' ' + tr('memberActivity.kmDot') + ' ' + entry.activeMinutes + ' ' + tr('label.activeMin') + '</small></span>' +
          '<span><b>' + arNum(entry.steps) + ' ' + tr('forums.stepsWord') + '</b> ' +
          (member.clientSettings.logActivities === false ? '' :
            '<button class="btn ghost sm" data-act-m="activity-edit" data-i="' + entryIdx + '">' + tr('label.edit') + '</button>' +
            '<button class="btn ghost sm" data-act-m="activity-delete" data-i="' + entryIdx + '">' + tr('label.delete') + '</button>') + '</span></div>' +
          '<div class="progress-track" style="margin-bottom:.35rem"><div class="progress-fill" style="width:' + pct + '%"></div></div>';
      }).join('') + '</div>';
    }

    function mInsights() {
      // Every line here is worked out from what the client has logged. The page
      // used to print a made-up weekly drop, a made-up protein gap and a
      // strength test that was never scheduled.
      var member = MEMBER || {};
      var tracking = member.tracking || {};
      var weights = (tracking.weightLog || []).slice().sort(function (a, b) { return String(a.date).localeCompare(String(b.date)); });
      var weightLine;
      if (weights.length >= 2) {
        var first = weights[0];
        var last = weights[weights.length - 1];
        var days = Math.max(1, Math.round((new Date(last.date + 'T00:00:00') - new Date(first.date + 'T00:00:00')) / 86400000));
        var perWeek = ((Number(first.kg) - Number(last.kg)) / days) * 7;
        if (perWeek > 0.05) weightLine = tr('memberInsights.weightDown') + ' ' + perWeek.toFixed(2) + ' ' + tr('label.kgAWeekSince') + ' ' + fmtDate(first.date) + '.';
        else if (perWeek < -0.05) weightLine = tr('memberInsights.weightUp') + ' ' + Math.abs(perWeek).toFixed(2) + ' ' + tr('label.kgAWeekSince') + ' ' + fmtDate(first.date) + '.';
        else weightLine = tr('memberInsights.weightSteady', { date: fmtDate(first.date) }) + '.';
      } else {
        weightLine = tr('memberInsights.weightHint');
      }
      var entries = (member.foodJournal || []).filter(function (entry) { return Number(entry.p) > 0; });
      var proteinTarget = Number((member.macroTargets || {}).p) || 0;
      var proteinLine = entries.length && proteinTarget
        ? tr('memberInsights.proteinAverages') + ' ' + Math.round(entries.reduce(function (sum, entry) { return sum + Number(entry.p); }, 0) / entries.length) + tr('label.gramsADayAgainstYour') + ' ' + proteinTarget + tr('memberInsights.proteinTarget') + ' ' + entries.length + ' logged ' + (entries.length === 1 ? 'meal' : 'meals') + '.'
        : tr('memberInsights.proteinHint');
      var tests = (tracking.testResults || []).slice().sort(function (a, b) { return String(b.date || '').localeCompare(String(a.date || '')); });
      var testLine = tests.length
        ? tr('memberInsights.lastTest') + ' ' + esc(tests[0].n || 'test') + ' at ' + esc(tests[0].v || '-') + ' on ' + fmtDate(tests[0].date) + '.'
        : tr('memberInsights.noStrengthTest');
      var coachNote = (member.clientSettings && member.clientSettings.highlightNote) || '';
      return mHead(tr('memberInsights.title'), tr('memberInsights.subtitle')) +
      '<div class="grid c2">' +
      '<div class="card"><h3>' + tr('memberInsights.progressInsight') + '</h3><p style="color:var(--ink-2);margin-top:.4rem">' + weightLine + ' ' + proteinLine + '</p></div>' +
      '<div class="card"><h3>' + (coachNote ? tr('memberInsights.fromCoach') : tr('memberInsights.yourLastTest')) + '</h3><p style="color:var(--ink-2);margin-top:.4rem">' +
        (coachNote ? esc(coachNote) : testLine) + '</p>' +
      '<button class="btn" style="margin-top:.9rem" data-member="strength">' + tr('memberInsights.openStrengthTest') + '</button></div></div>';
    }

    function mScanner() {
      return mHead(tr('memberNav.nutritionScanner'), tr('memberScanner.subtitle')) +
      '<div class="card" style="max-width:640px"><form id="scan-form" style="display:grid;gap:.85rem">' +
      '<div><label class="field" for="scan-photo">' + tr('memberScanner.photo') + '</label>' +
      '<input class="input" id="scan-photo" type="file" accept="image/*" capture="environment" /></div>' +
      '<div><label class="field" for="scan-name">' + tr('memberScanner.whatAte') + '</label>' +
      '<input class="input" id="scan-name" placeholder="' + tr('memberScanner.example') + '" /></div>' +
      '<div class="grid c2" style="gap:.85rem">' +
      '<div><label class="field" for="scan-kcal">' + tr('memberScanner.calories') + '</label><input class="input" id="scan-kcal" type="number" min="0" /></div>' +
      '<div><label class="field" for="scan-p">' + tr('mealPlan.proteinG') + '</label><input class="input" id="scan-p" type="number" min="0" /></div>' +
      '<div><label class="field" for="scan-c">' + tr('mealPlan.carbsG') + '</label><input class="input" id="scan-c" type="number" min="0" /></div>' +
      '<div><label class="field" for="scan-f">' + tr('mealPlan.fatG') + '</label><input class="input" id="scan-f" type="number" min="0" /></div></div>' +
      '<button class="btn primary" type="submit">' + tr('label.saveToTodaySDiet') + '</button></form>' +
      '<p style="color:var(--ink-3);font-size:.85rem;margin-top:.8rem">' + tr('memberScanner.photoNote') + '</p></div>';
    }

    function mPhysique() {
      var member = currentMember();
      normalizeMember(member);
      var physique = member.tracking.physique;
      return mHead(tr('memberNav.physiqueAnalyzer'), tr('memberPhysique.subtitle')) +
      '<div class="grid c3">' +
        statCard(tr('member.bodyFatEstimate'), physique.bodyFat || '-', physique.bodyFat ? tr('label.fromYourLatestPhotos') : tr('label.noEstimateYet')) +
        statCard(tr('member.muscleMassTrend'), physique.muscleTrend || '-', physique.muscleTrend ? tr('label.recentCheckIns') : tr('label.noEstimateYet')) +
        statCard(tr('member.postureScore'), physique.posture || '-', physique.posture ? tr('label.latestAssessment') : tr('label.noEstimateYet')) +
      '</div>' +
      '<div class="card" style="margin-top:1rem"><h3>' + tr('memberPhysique.howItWorks') + '</h3><p style="color:var(--ink-2);margin-top:.4rem">' + tr('label.physiqueIntro') + '</p>' +
      '<div class="entity-actions"><button class="btn primary" data-act-m="physique-upload">' + tr('memberPhysique.uploadPhotos') + '</button>' +
      '<button class="btn" data-act-m="physique-edit">' + tr('memberPhysique.editEstimates') + '</button></div>' +
      (member.progressPhotos.length ? '<h3 style="margin:1rem 0 .5rem">' + tr('memberPhysique.yourPhotos') + '</h3>' +
        member.progressPhotos.map(function (photo, photoIdx) {
          return '<div class="kv"><span><strong>' + esc(photo.n) + '</strong><br /><small style="color:var(--ink-3)">' +
            fmtDate(photo.date) + ' · ' + esc(photo.view) + '</small></span><span>' +
            '<button class="btn ghost sm" data-act-m="photo-edit" data-i="' + photoIdx + '">' + tr('label.edit') + '</button>' +
            '<button class="btn ghost sm" data-act-m="photo-delete" data-i="' + photoIdx + '">' + tr('label.delete') + '</button></span></div>';
        }).join('') : '<p class="detail-copy" style="margin-top:.8rem">' + tr('memberPhysique.noPhotos') + '</p>') + '</div>';
    }

    function mAlternatives() {
      var member = currentMember();
      normalizeMember(member);
      return mHead(tr('memberNav.foodAlternatives'), tr('memberAlternatives.subtitle')) +
      '<div class="card"><div style="display:flex;gap:.6rem;align-items:center;flex-wrap:wrap"><h3 style="flex:1">' + tr('memberAlternatives.yours') + '</h3>' +
      '<button class="btn sm primary" data-act-m="alternative-add">' + tr('label.addAlternative') + '</button></div>' +
      member.tracking.foodAlternatives.map(function (alternative, alternativeIdx) {
        return '<div class="follow-row"><div style="flex:1;min-width:200px"><strong>' + esc(alternative.from) + '</strong>' +
          '<div style="color:var(--ink-2);font-size:.88rem">' + tr('memberAlternatives.tryInstead') + ' ' + '<strong>' + esc(alternative.to) + '</strong></div></div>' +
          '<span class="badge grey">' + esc(alternative.benefit) + '</span>' +
          '<button class="btn ghost sm" data-act-m="alternative-edit" data-i="' + alternativeIdx + '">' + tr('label.edit') + '</button>' +
          '<button class="btn ghost sm" data-act-m="alternative-delete" data-i="' + alternativeIdx + '">' + tr('label.delete') + '</button></div>';
      }).join('') + '</div>';
    }

    function mProfile() {
      var member = currentMember();
      normalizeMember(member);
      return mHead(tr('label.profile'), tr('memberProfile.subtitle')) +
      '<div class="grid c2" style="align-items:start">' +
      '<div class="card"><div style="display:flex;gap:.9rem;align-items:center;margin-bottom:1rem">' +
      '<div class="avatar blue" style="width:64px;height:64px;font-size:1.2rem;overflow:hidden">' +
      (member.photo ? '<img ' + zfImgAttr(member.photo) + ' alt="" style="width:100%;height:100%;object-fit:cover" />' : initials(member.n)) + '</div>' +
      '<div><h3>' + esc(member.n) + '</h3><p style="color:var(--ink-3);font-size:.88rem">' + esc(member.code) + ' · ' + esc(member.cat || tr('label.online')) + '</p></div></div>' +
      '<div class="kv"><span>' + tr('label.email') + '</span><b>' + esc(member.e) + '</b></div>' +
      '<div class="kv"><span>' + tr('label.phone') + '</span><b>' + esc(member.ph) + '</b></div>' +
      '<div class="kv"><span>' + tr('label.coach') + '</span><b>' + esc(member.coach || tr('memberMessages.team')) + '</b></div>' +
      '<div class="kv"><span>' + tr('label.groups') + '</span><b>' + esc((member.groups || []).join(', ') || '-') + '</b></div>' +
      '<div class="kv"><span>' + tr('clientRow.medicalCondition') + '</span><b>' + esc(member.medical || tr('label.none')) + '</b></div>' +
      '<button class="btn primary" style="margin-top:1rem" data-act-m="profile-edit">' + tr('memberProfile.edit') + '</button></div>' +
      '<div class="card" style="margin-top:1rem"><h3 style="margin-bottom:.6rem">' + tr('memberProfile.workoutSettings') + '</h3>' +
        (member.clientSettings.workoutSettings === false
          ? '<p style="color:var(--ink-2);font-size:.9rem">' + tr('memberProfile.settingsNote') + '</p>'
          : '<div class="kv"><span>' + tr('memberProfile.restBetweenSets') + '</span><b><input class="input" id="ws-rest" type="number" min="0" max="600" value="' + Number(member.clientSettings.workoutRestSeconds || 90) + '" style="width:90px" /></b></div>' +
            '<div class="kv"><span>' + tr('clientSettings.workoutReminders') + '</span><b><input type="checkbox" id="ws-reminders"' + (member.clientSettings.workoutReminders !== false ? ' checked' : '') + ' /></b></div>' +
            '<div class="kv"><span>' + tr('memberProfile.autoRest') + '</span><b><input type="checkbox" id="ws-autorest"' + (member.clientSettings.autoRestTimer !== false ? ' checked' : '') + ' /></b></div>' +
            '<button class="btn primary sm" style="margin-top:.8rem" data-act-m="workout-settings-save">' + tr('memberProfile.saveWorkoutSettings') + '</button>') +
      '</div>' +
      // The goals and subscription cards were dead code after a stray semicolon,
      // so a client had no way to see or set a goal at all.
      '<div class="card"><h3 style="margin-bottom:.6rem">' + tr('label.goals') + '</h3>' +
      (member.goals.length ? member.goals.map(function (goal, goalIdx) {
        return '<div class="kv"><span><strong>' + esc(goal.n) + '</strong><br /><small style="color:var(--ink-3)">' + esc(goal.status) +
          (goal.date ? ' · ' + fmtDate(goal.date) : '') + '</small></span><span>' +
          '<button class="btn ghost sm" data-act-m="goal-edit" data-i="' + goalIdx + '">' + tr('label.edit') + '</button>' +
          '<button class="btn ghost sm" data-act-m="goal-delete" data-i="' + goalIdx + '">' + tr('label.delete') + '</button></span></div>';
      }).join('') : '<p class="detail-copy">' + tr('memberProfile.noGoals') + '</p>') +
      '<button class="btn sm" style="margin-top:.8rem" data-act-m="goal-add">' + tr('label.addGoal') + '</button>' +
      '<h3 style="margin:1.2rem 0 .6rem">' + tr('label.subscription') + '</h3>' +
      '<div class="kv"><span>' + tr('label.plan') + '</span><b>' + esc(dataLabel(member.sub)) + '</b></div>' +
      '<div class="kv"><span>' + tr('label.ends') + '</span><b>' + fmtDate(member.subEnd) + '</b></div>' +
      '<div class="kv"><span>' + tr('label.payment') + '</span><b>' + esc(dataLabel(member.paid)) + '</b></div>' +
      '<button class="btn sm" style="margin-top:.8rem" data-member="subscription">' + tr('memberProfile.openSubscription') + '</button></div></div>';
    }

    function mStrength() {
      return mHead(tr('memberStrength.title'), tr('memberStrength.intro')) +
      '<div class="grid c2">' +
        '<div class="card"><span class="icon-tile" style="margin-bottom:.7rem">' + ic('dumbbell') + '</span><h3>' + tr('memberStrength.upperBody') + '</h3>' +
        '<p style="color:var(--ink-2);margin-top:.3rem">' + tr('memberStrength.benchAssessment') + '</p>' +
        '<form class="st-form" data-test="bench" style="display:grid;gap:.7rem;margin-top:1rem">' +
        '<div><label class="field">' + tr('memberStrength.weightLifted') + '</label><input class="input st-w" type="number" value="80" min="1" /></div>' +
        '<div><label class="field">' + tr('memberStrength.repsCompleted') + '</label><input class="input st-r" type="number" value="5" min="1" max="15" /></div>' +
        '<div><label class="field">' + tr('memberStrength.bodyWeight') + '</label><input class="input st-bw" type="number" value="86" min="1" /></div>' +
        '<button class="btn primary" type="submit">' + tr('memberStrength.calculate') + '</button><div class="st-out"></div></form></div>' +
        '<div class="card"><span class="icon-tile blue" style="margin-bottom:.7rem">' + ic('dumbbell') + '</span><h3>' + tr('memberStrength.lowerBody') + '</h3>' +
        '<p style="color:var(--ink-2);margin-top:.3rem">' + tr('memberStrength.legAssessment') + '</p>' +
        '<form class="st-form" data-test="leg" style="display:grid;gap:.7rem;margin-top:1rem">' +
        '<div><label class="field">' + tr('memberStrength.weightLifted') + '</label><input class="input st-w" type="number" value="160" min="1" /></div>' +
        '<div><label class="field">' + tr('memberStrength.repsCompleted') + '</label><input class="input st-r" type="number" value="6" min="1" max="15" /></div>' +
        '<div><label class="field">' + tr('memberStrength.bodyWeight') + '</label><input class="input st-bw" type="number" value="86" min="1" /></div>' +
        '<button class="btn primary" type="submit">' + tr('memberStrength.calculate') + '</button><div class="st-out"></div></form></div>' +
      '</div>' + memberTestHistoryHtml([tr('member.benchPress1rm'), tr('member.legPress1rm')]) +
      '<div class="card" style="margin-top:1rem"><h3 style="margin-bottom:.5rem">' + tr('memberStrength.acsmRatings') + '</h3>' +
      '<div class="kv"><span>' + tr('memberStrength.benchExcellent') + '</span><b>' + tr('memberStrength.above125') + '</b></div><div class="kv"><span>' + tr('memberStrength.benchGood') + '</span><b>1.00, 1.25</b></div><div class="kv"><span>' + tr('memberStrength.benchAverage') + '</span><b>0.80, 1.00</b></div><div class="kv"><span>' + tr('memberStrength.benchBelow') + '</span><b>' + tr('memberStrength.under080') + '</b></div>' +
      '<div class="kv"><span>' + tr('memberStrength.legExcellent') + '</span><b>' + tr('memberStrength.above230') + '</b></div><div class="kv"><span>' + tr('memberStrength.legGood') + '</span><b>1.90, 2.30</b></div><div class="kv"><span>' + tr('memberStrength.legAverage') + '</span><b>1.50, 1.90</b></div><div class="kv"><span>' + tr('memberStrength.legBelow') + '</span><b>' + tr('memberStrength.under150') + '</b></div></div>';
    }

    function mEndurance() {
      var member = currentMember();
      normalizeMember(member);
      var enduranceResults = member.tracking.testResults.filter(function (result) { return result.n === 'Cooper test'; });
      var latest = enduranceResults.length ? enduranceResults[enduranceResults.length - 1] : null;
      return mHead(tr('memberNav.enduranceTest'), tr('memberEndurance.subtitle')) +
      '<div class="card" style="max-width:640px"><p style="color:var(--ink-2)">' + tr('memberEndurance.howTo') + '</p>' +
      '<form id="coop-form" style="display:grid;gap:.8rem;margin-top:1rem">' +
      '<div><label class="field">' + tr('memberEndurance.distance') + '</label><input class="input" id="coop-d" type="number" value="2400" min="100" /></div>' +
      '<button class="btn primary" type="submit">' + tr('memberEndurance.calculate') + '</button><div id="coop-out"></div></form></div>' +
      '<div class="grid c3" style="margin-top:1rem">' +
        statCard(tr('memberEndurance.lastTest'), latest ? latest.v : tr('memberEndurance.noTest'), latest ? fmtDate(latest.date) : tr('memberEndurance.runFirst')) +
        statCard(tr('memberEndurance.vo2'), latest ? latest.detail : tr('label.notRecorded'), tr('label.mlPerKgPerMin')) +
        statCard(tr('memberEndurance.testsSaved'), String(enduranceResults.length), tr('memberEndurance.editableBelow')) + '</div>' +
      memberTestHistoryHtml([tr('member.cooperTest')]);
    }

    function mMobility() {
      var member = currentMember();
      normalizeMember(member);
      var items = [[tr('memberMobility.shoulder'), tr('memberMobility.shoulderHow')], [tr('memberMobility.hip'), tr('memberMobility.hipHow')], [tr('memberMobility.ankle'), tr('memberMobility.ankleHow')], [tr('memberMobility.thoracic'), tr('memberMobility.thoracicHow')], [tr('memberMobility.squat'), tr('memberMobility.squatHow')]];
      return mHead(tr('memberNav.mobilityTest'), tr('memberMobility.subtitle')) +
      '<div class="card" style="max-width:680px">' + items.map(function (item) {
        var current = member.tracking.mobilityResults[item[0]] || tr('label.pass');
        return '<div class="follow-row"><div style="flex:1;min-width:200px"><strong>' + item[0] + '</strong><div style="color:var(--ink-2);font-size:.88rem">' + item[1] + '</div></div>' +
        '<span class="seg mob-seg" data-mobility-item="' + esc(item[0]) + '">' +
        [tr('label.pass'), tr('label.tight'), tr('label.pain')].map(function (result) {
          return '<button class="' + (result === current ? 'on' : '') + '">' + result + '</button>';
        }).join('') + '</span></div>';
      }).join('') +
      '<button class="btn primary" style="margin-top:1rem" data-act-m="mob-save">' + tr('memberMobility.save') + '</button></div>';
    }

    function mWaterCalc() {
      return mHead(tr('memberNav.waterCalculator'), tr('memberWaterCalc.subtitle')) +
      '<div class="card" style="max-width:640px"><form id="wc-form" style="display:grid;gap:.85rem">' +
      '<div><label class="field">' + tr('memberWaterCalc.bodyWeight') + '</label><input class="input" id="wc-w" type="number" value="86" min="1" /></div>' +
      '<div><label class="field">' + tr('memberCalc.activityLevel') + '</label><select class="input" id="wc-a"><option value="0">' + tr('memberWaterCalc.sedentary') + '</option><option value="350" selected>' + tr('memberWaterCalc.moderate') + '</option><option value="700">' + tr('memberWaterCalc.intense') + '</option></select></div>' +
      '<button class="btn primary" type="submit">' + tr('label.calculate') + '</button><div id="wc-out"></div></form>' +
      '<p style="color:var(--ink-3);font-size:.85rem;margin-top:.8rem">' + tr('memberWaterCalc.formula') + '</p></div>' +
      memberTestHistoryHtml([tr('member.waterTarget')]);
    }

    function mCalc(kind) {
      var isBmr = kind === 'bmr';
      return mHead(isBmr ? tr('memberNav.bmrCalculator') : tr('memberNav.mifflinCalc'), isBmr ? tr('memberCalc.bmrSubtitle') : tr('memberCalc.mifflinSubtitle')) +
      '<div class="card" style="max-width:640px"><form class="calc-form" data-kind="' + kind + '" style="display:grid;gap:.85rem">' +
      '<div><label class="field">' + tr('label.gender') + '</label><select class="input cf-g"><option value="m">' + tr('label.male') + '</option><option value="f">' + tr('label.female') + '</option></select></div>' +
      '<div class="grid c3" style="gap:.85rem"><div><label class="field">' + tr('label.age') + '</label><input class="input cf-age" type="number" value="32" min="1" /></div>' +
      '<div><label class="field">' + tr('memberCalc.weightKg') + '</label><input class="input cf-w" type="number" value="86" min="1" /></div>' +
      '<div><label class="field">' + tr('welcomeForm.heightCm') + '</label><input class="input cf-h" type="number" value="178" min="1" /></div></div>' +
      (isBmr ? '' : '<div><label class="field">' + tr('memberCalc.activityLevel') + '</label><select class="input cf-act"><option value="1.2">' + tr('memberCalc.sedentary') + '</option><option value="1.375">' + tr('memberCalc.light') + '</option><option value="1.55" selected>' + tr('memberCalc.moderate') + '</option><option value="1.725">' + tr('memberCalc.active') + '</option><option value="1.9">' + tr('memberCalc.athlete') + '</option></select></div>') +
      '<button class="btn primary" type="submit">' + tr('label.calculate') + '</button><div class="cf-out"></div></form></div>' +
      memberTestHistoryHtml([isBmr ? tr('label.bmr') : tr('member.mifflinTdee')]);
    }

    // "Yours" and "Database" are stored words; the badge shows them in Arabic and
    // anything else keeps the name it came with.
    function sourceLabel(source) {
      if (!source) return tr('label.yours');
      if (source === 'Yours') return tr('label.yours');
      if (source === 'Database') return tr('label.database');
      return source;
    }
    function mRecipes() {
      var member = currentMember();
      normalizeMember(member);
      var cats = [tr('label.all')];
      RECIPES.forEach(function (recipe) { if (cats.indexOf(recipe.cat) < 0) cats.push(recipe.cat); });
      var q = S.recipeQ.toLowerCase();
      var list = RECIPES.map(function (recipe, recipeIdx) { return { recipe: recipe, recipeIdx: recipeIdx }; }).filter(function (row) {
        return (S.recipeCat === 'All' || row.recipe.cat === S.recipeCat) && (!q || row.recipe.n.toLowerCase().indexOf(q) > -1);
      });
      var cards = list.map(function (row) {
        var recipe = row.recipe;
        var favorite = member.tracking.favoriteRecipes.indexOf(recipe.n) > -1;
        return '<div class="card recipe-card"><div class="recipe-thumb" style="background:var(--surface-2);color:var(--ink-2)">' + esc(vocab(recipe.cat)) + '</div>' +
        '<div class="body"><h3><button class="u-name-link" data-act-m="recipe-open" data-i="' + row.recipeIdx + '">' + esc(recipe.n) + '</button></h3><div class="recipe-meta">' +
        '<span class="badge grey">' + recipe.kcal + ' ' + tr('label.kcal') + '</span><span class="badge grey">P ' + recipe.p + 'g</span><span class="badge grey">C ' + recipe.c + 'g</span><span class="badge grey">F ' + recipe.f + 'g</span><span class="badge blue">' + recipe.min + ' ' + tr('label.min') + '</span>' +
        '<span class="badge ' + (recipe.source === 'Database' ? 'grey' : 'blue') + '">' + esc(sourceLabel(recipe.source)) + '</span></div>' +
        '<div class="entity-actions"><button class="btn sm" data-act-m="recipe-open" data-i="' + row.recipeIdx + '">' + tr('label.open') + '</button>' +
        '<button class="btn sm" data-act-m="recipe-favorite" data-n="' + esc(recipe.n) + '">' + (favorite ? tr('label.favorited') : tr('label.favorite')) + '</button>' +
        '<button class="btn sm primary" data-act-m="recipe-add" data-n="' + esc(recipe.n) + '">' + tr('member.addToToday') + '</button></div></div></div>';
      }).join('');
      return mHead(tr('nav.recipes'), tr('memberRecipes.subtitle')) +
      '<div class="card" style="margin-bottom:1rem"><div class="filter-row"><div class="searchbox"><span class="mag">' + I.search + '</span>' +
      '<input class="input" id="recipe-q" type="text" placeholder="' + tr('memberRecipes.search') + '" value="' + esc(S.recipeQ) + '" /></div>' +
      cats.map(function (category) { return '<button class="chip' + (S.recipeCat === category ? ' on' : '') + '" data-rcat="' + esc(category) + '">' + esc(vocab(category)) + '</button>'; }).join('') +
      '</div></div>' +
      '<div class="recipe-grid">' + (cards || '<div class="card">' + tr('memberRecipes.noMatch') + '</div>') + '</div>' +
      '<p style="color:var(--ink-3);font-size:.85rem;margin-top:.9rem">' + tr('label.showing') + ' ' + countLabel(list.length, 'recipe') + '</p>';
    }

    function mVideos() {
      var teamVideos = EXERCISES_LIB.filter(function (exercise) { return exercise.video; }).slice(0, 8);
      var fallbackVideos = EXERCISES_LIB.slice(0, 4);
      var videos = teamVideos.length ? teamVideos : fallbackVideos;
      return mHead(tr('memberNav.exerciseVideos'), tr('label.techniqueVideosFromYourCoachSExerciseLibrary')) +
      '<div class="section-label" style="margin-top:0">' + tr('memberVideos.library') + '</div><div class="grid c2">' +
      videos.map(function (exercise) {
        var exerciseIdx = EXERCISES_LIB.indexOf(exercise);
        return '<div class="card"><div class="video-frame"><div>' +
          (exercise.video
            ? '<a class="play" href="' + esc(exercise.video) + '" target="_blank" rel="noopener" aria-label="Play ' + esc(exercise.n) + '">' + I.play + '</a>'
            : '<button class="play" data-act-m="play-vid" data-i="' + exerciseIdx + '" aria-label="Open ' + esc(exercise.n) + '">' + I.play + '</button>') +
          '<div style="font-weight:700">' + esc(exercise.n) + '</div><div style="font-size:.83rem;opacity:.75">' +
          esc(sentLabel(exercise, 'muscle') || vocab(exercise.muscle)) + ' · ' + esc(sentLabel(exercise, 'difficulty') || vocab(exercise.difficulty)) + ' · ' + esc(exercise.video ? (exercise.src || tr('exerciseModal.videoLink')) : tr('exerciseModal.noVideo')) + '</div></div></div>' +
          '<button class="btn sm" style="margin-top:.7rem" data-act-m="play-vid" data-i="' + exerciseIdx + '">' + tr('memberVideos.openExercise') + '</button></div>';
      }).join('') + '</div>';
    }

    function mySessions() {
      var mine = window.MY_SESSIONS || { rows: [], canMove: false };
      return mine;
    }
    function mSessions() {
      var mine = mySessions();
      var rows = mine.rows || [];
      var canMove = !!mine.canMove;
      var me = currentMember();
      normalizeMember(me);
      var canBook = !!(me.clientSettings && me.clientSettings.selfBooking);
      var upcoming = rows.filter(function (row) { return row.status !== 'Canceled'; });
      return mHead(tr('memberNav.mySessions'), canMove
        ? tr('memberSessions.subtitle')
        : tr('memberSessions.movingOff')) +
        '<div class="card"><div style="display:flex;gap:.6rem;align-items:center;flex-wrap:wrap">' +
        '<h3 style="flex:1;margin:0">' + tr('label.bookedSessions') + upcoming.length + ')</h3>' +
        (canMove ? '<span class="ev-pill green"><span class="dot"></span>' + tr('memberSessions.canMove') + '</span>' : '<span class="ev-pill grey">' + tr('memberSessions.movingIsOff') + '</span>') + '</div>' +
        (upcoming.length ? upcoming.map(function (row, idx) {
          return '<div class="kv" style="align-items:center"><span><strong>' + esc(row.session || tr('label.session')) + '</strong><br />' +
            '<small style="color:var(--ink-3)">' + fmtDate(row.date) + ' · ' + esc(row.time || '') + (row.trainer ? ' · ' + esc(row.trainer) : '') + '</small></span>' +
            '<span>' + (canMove
              ? '<button class="btn sm" data-act-m="session-move" data-id="' + esc(row.id) + '">' + tr('label.move') + '</button>'
              : '<span class="badge grey">' + esc(row.status || tr('label.booked')) + '</span>') + '</span></div>';
        }).join('') : '<p style="color:var(--ink-2);font-size:.9rem">' + tr('memberSessions.noneBooked') + '</p>') +
        '</div>' +
        (canBook ? '<div class="card" style="margin-top:1rem"><h3>' + tr('memberSessions.book') + '</h3>' +
          '<p style="color:var(--ink-2);font-size:.9rem;margin:.4rem 0 .9rem">' + tr('memberSessions.bookHint') + '</p>' +
          '<form id="book-form" style="display:grid;gap:.85rem">' +
          '<div><label class="field" for="book-session">' + tr('label.session') + '</label><select class="input" id="book-session">' +
            (SESSION_TYPES.length ? SESSION_TYPES.map(function (type) { return '<option>' + esc(type.n) + '</option>'; }).join('') : '<option>' + tr('api.trainingSession') + '</option>') +
          '</select></div>' +
          '<div class="grid c2" style="gap:.85rem"><div><label class="field" for="book-date">' + tr('label.date') + '</label>' +
          '<input class="input" id="book-date" type="date" value="' + dateDaysAgo(-1) + '" /></div>' +
          '<div><label class="field" for="book-time">' + tr('label.time') + '</label><input class="input" id="book-time" type="time" value="18:00" /></div></div>' +
          '<div><label class="field" for="book-note">' + tr('memberSessions.noteToCoach') + '</label>' +
          '<input class="input" id="book-note" placeholder="' + tr('label.optional') + '" /></div>' +
          '<button class="btn primary" type="submit">' + tr('memberSessions.bookThis') + '</button></form></div>' : '');
    }
    function sessionMoveModal(sessionId) {
      var mine = mySessions();
      var row = (mine.rows || []).filter(function (item) { return item.id === sessionId; })[0];
      if (!row) return;
      openModal(modalHead(tr('label.move') + ' ' + (row.session || 'session')) +
        '<p style="color:var(--ink-2);font-size:.9rem">' + tr('label.now') + ' ' + fmtDate(row.date) + ' at ' + esc(row.time || '') + tr('label.pickTheNewDateAndTime') + '</p>' +
        '<div style="display:grid;gap:.7rem;margin-top:.6rem">' +
        '<div><label class="field">' + tr('sessionMove.newDate') + '</label><input class="input" type="date" id="sm-date" value="' + esc(row.date) + '" /></div>' +
        '<div><label class="field">' + tr('sessionMove.newTime') + '</label><input class="input" type="time" id="sm-time" value="' + esc(row.time || '18:00') + '" /></div>' +
        '<button class="btn primary" id="sm-save">' + tr('sessionMove.move') + '</button></div>');
      document.getElementById('sm-save').addEventListener('click', function () {
        var date = document.getElementById('sm-date').value;
        var time = document.getElementById('sm-time').value;
        API.patch('/api/sessions/mine/' + encodeURIComponent(sessionId), { date: date, time: time }).then(function (data) {
          closeModal();
          var list = mySessions();
          list.rows = (list.rows || []).map(function (item) {
            return item.id === sessionId ? Object.assign({}, item, data.session) : item;
          });
          window.MY_SESSIONS = list;
          renderMember();
          toast(tr('memberUi.atTime', { what: tr('sessionMove.movedTo', { date: fmtDate(date) }), when: time }));
        }, function (err) {
          toast(err && err.message ? err.message : tr('sessionMove.notMoved'));
        });
      });
    }
    function mPrograms() {
      var member = currentMember();
      normalizeMember(member);
      return mHead(tr('memberNav.workoutPrograms'), tr('memberPrograms.subtitle')) +
      '<div class="grid c2">' + PROGRAMS.map(function (program, programIdx) {
        var progress = member.tracking.programProgress[program.n] || 0;
        var assigned = member.lw && member.lw.plan === program.n;
        return '<div class="card"><h3>' + esc(program.n) + (assigned ? ' <span class="badge blue">' + tr('label.assigned') + '</span>' : '') + '</h3>' +
        '<p style="color:var(--ink-2);font-size:.9rem;margin:.3rem 0 .8rem">' + program.dpw + ' ' + tr('memberPrograms.daysPerWeekDot') + ' ' + program.weeks + ' ' + tr('memberPrograms.weeksDot') + ' ' + esc(sentLabel(program, 'level') || vocab(program.level)) + '</p>' +
        '<p class="detail-copy">' + esc(program.desc) + '</p>' +
        '<div class="progress-track" style="margin-top:.8rem"><div class="progress-fill" style="width:' + progress + '%"></div></div>' +
        '<p style="font-size:.83rem;color:var(--ink-3);margin:.45rem 0 .9rem">' + (progress === 100 ? tr('label.completed') : progress === 0 ? tr('memberPrograms.notStarted') : tr('memberUi.percentComplete', { count: progress })) + '</p>' +
        '<div class="entity-actions"><button class="btn ' + (assigned ? 'primary' : '') + '" data-member="workout">' + (assigned ? tr('label.continue') : tr('label.openWorkout')) + '</button>' +
        '<button class="btn" data-act-m="program-progress-edit" data-i="' + programIdx + '">' + tr('label.editProgress') + '</button></div></div>';
      }).join('') + '</div>' +
      '<div class="card" style="margin-top:1rem"><h3 style="margin-bottom:.6rem">' + tr('memberPrograms.customWorkouts') + '</h3>' +
      (member.tracking.customWorkouts.length ? member.tracking.customWorkouts.map(function (workout, workoutIdx) {
        return '<div class="kv"><span><strong>' + esc(workout.n) + '</strong><br /><small style="color:var(--ink-3)">' +
          countLabel(workout.exercises.length, 'exercise') + ' · ' + fmtDate(workout.date) + '</small></span><span>' +
          '<button class="btn ghost sm" data-act-m="custom-workout-open" data-i="' + workoutIdx + '">' + tr('label.open') + '</button>' +
          '<button class="btn ghost sm" data-act-m="custom-workout-edit" data-i="' + workoutIdx + '">' + tr('label.edit') + '</button>' +
          '<button class="btn ghost sm" data-act-m="custom-workout-delete" data-i="' + workoutIdx + '">' + tr('label.delete') + '</button></span></div>';
      }).join('') : '<p class="detail-copy">' + tr('memberPrograms.noCustomYet') + '</p>') + '</div>';
    }

    function mBuilder() {
      var member = currentMember();
      normalizeMember(member);
      builderSession = member.tracking.builderSession || (member.tracking.builderSession = []);
      return mHead(tr('memberNav.workoutBuilder'), tr('memberBuilder.subtitle')) +
      '<div class="card" style="max-width:720px"><div id="builder-list">' +
      EXERCISES_LIB.slice(0, 12).map(function (exercise) {
        return '<div class="kv"><span>' + esc(exercise.n) + '<br /><small style="color:var(--ink-3)">' + esc(sentLabel(exercise, 'muscle') || vocab(exercise.muscle)) + ' · ' + esc(sentLabel(exercise, 'difficulty') || vocab(exercise.difficulty)) + '</small></span>' +
          '<span style="display:flex;gap:.4rem;align-items:center;flex-wrap:wrap"><select class="input b-sets" style="width:86px" aria-label="' + tr('label.sets') + '"><option>3</option><option>4</option><option>5</option></select>' +
          '<select class="input b-reps" style="width:92px" aria-label="' + tr('label.reps') + '"><option>8</option><option>10</option><option>12</option><option>15</option></select>' +
          '<button class="btn sm" data-act-m="b-add" data-n="' + esc(exercise.n) + '">' + tr('label.add') + '</button></span></div>';
      }).join('') + '</div>' +
      '<h3 style="margin-top:1.2rem">' + tr('memberBuilder.yourSession') + '</h3><div id="builder-out">' + builderSessionHtml() + '</div>' +
      '<div class="entity-actions"><button class="btn primary" data-act-m="b-save">' + tr('memberBuilder.saveAsWorkout') + '</button>' +
      '<button class="btn" data-act-m="b-clear">' + tr('memberBuilder.clear') + '</button></div></div>';
    }
    function builderSessionHtml() {
      if (!builderSession.length) return '<p style="color:var(--ink-3);font-size:.9rem">' + tr('builder.noExercises') + '</p>';
      return builderSession.map(function (exercise, exerciseIdx) {
        return '<div class="kv"><span>' + esc(exercise.name) + '<br /><small style="color:var(--ink-3)">' +
          exercise.sets + ' ' + tr('label.setsTimes') + ' ' + countLabel(exercise.reps, 'rep') + '</small></span><span>' +
          '<button class="btn ghost sm" data-act-m="b-up" data-i="' + exerciseIdx + '" aria-label="' + tr('exercise.moveUp') + '">↑</button>' +
          '<button class="btn ghost sm" data-act-m="b-down" data-i="' + exerciseIdx + '" aria-label="' + tr('exercise.moveDown') + '">↓</button>' +
          '<button class="btn ghost sm" data-act-m="b-edit" data-i="' + exerciseIdx + '">' + tr('label.edit') + '</button>' +
          '<button class="btn ghost sm" data-act-m="b-delete" data-i="' + exerciseIdx + '">' + tr('label.delete') + '</button></span></div>';
      }).join('');
    }

    // The four plans the app ships with are labelled in Arabic; a plan the coach
    // writes himself keeps his own words. The stored name is the key, so nothing
    // about the record changes.
    var SEEDED_PLANS = {
      'Balanced — 2,200 kcal': ['memberPlan.balancedName', 'memberPlan.balancedDesc'],
      'Fat Loss — 1,800 kcal': ['memberPlan.fatLossName', 'memberPlan.fatLossDesc'],
      'Muscle Gain — 2,800 kcal': ['memberPlan.muscleGainName', 'memberPlan.muscleGainDesc'],
      'Low Carb — 1,900 kcal': ['memberPlan.lowCarbName', 'memberPlan.lowCarbDesc']
    };
    function planName(plan) { var hit = SEEDED_PLANS[plan.n]; return hit ? tr(hit[0]) : plan.n; }
    function planDesc(plan) { var hit = SEEDED_PLANS[plan.n]; return hit ? tr(hit[1]) : plan.desc; }

    function mMealPlans() {
      var member = currentMember();
      normalizeMember(member);
      return mHead(tr('memberNav.mealPlans'), tr('memberMealPlans.subtitle')) +
      '<div class="grid c2">' + MEALPLANS.map(function (plan, planIdx) {
        var current = member.ld && member.ld.plan === plan.n;
        var requested = member.tracking.mealPlanRequest === plan.n;
        return '<div class="card"><h3>' + esc(planName(plan)) + '</h3>' +
        '<p style="color:var(--ink-2);font-size:.9rem;margin:.3rem 0 .9rem">' + esc(planDesc(plan)) + '<br />' +
        plan.kcal + ' ' + tr('label.kcal') + ' · ' + tr('label.proteinShort') + ' ' + plan.p + ' ' + tr('label.gram') + ' · ' + tr('label.carbShort') + ' ' + plan.c + ' ' + tr('label.gram') + ' · ' + tr('label.fatShort') + ' ' + plan.f + ' ' + tr('label.gram') + '</p>' +
        (current ? '<span class="badge blue">' + tr('memberMealPlans.currentPlan') + '</span>'
          : requested ? '<span class="badge grey">' + tr('memberMealPlans.switchRequested') + '</span>'
          : '<button class="btn sm" data-act-m="plan-ask" data-i="' + planIdx + '">' + tr('label.askCoachToSwitch') + '</button>') + '</div>';
      }).join('') + '</div>' +
      '<div class="card" style="margin-top:1rem"><h3 style="margin-bottom:.5rem">' + tr('memberMealPlans.dayOnPlan') + '</h3>' +
      [tr('label.breakfast'), tr('label.lunch'), tr('label.snack'), tr('label.dinner')].map(function (slot) {
        var options = member.mealOptions[slot] || [];
        return options.map(function (option) {
          return '<div class="kv"><span><strong>' + slot + '</strong>, ' + esc(option.n) + '</span><b>' + option.kcal + ' ' + tr('label.kcal') + '</b></div>';
        }).join('') || '<div class="kv"><span><strong>' + slot + '</strong></span><span style="color:var(--ink-3)">' + tr('memberMealPlans.noOption') + '</span></div>';
      }).join('') + '</div>';
    }

    function mProgress() {
      var member = currentMember();
      normalizeMember(member);
      var progressWeight = member.tracking.weightLog.length
        ? member.tracking.weightLog[member.tracking.weightLog.length - 1].kg : null;
      var waist = member.metrics.filter(function (metric) { return metric.n === 'Waist'; })[0];
      var chest = member.metrics.filter(function (metric) { return metric.n === 'Chest'; })[0];
      return mHead(tr('label.progress'), tr('memberProgress.subtitle')) +
      '<div class="grid c4">' +
        statCard(tr('label.weight'), progressWeight === null ? '-' : progressWeight + ' ' + tr('label.kg'), progressWeight === null ? tr('memberHome.noWeightYet') : tr('potential.goal') + ' ' + member.tracking.weightGoalKg + ' ' + tr('label.kg')) +
        statCard(tr('label.waist'), waist ? waist.v : '-', waist ? tr('label.updated') + ' ' + waist.upd : tr('clientRecord.noData')) +
        statCard(tr('label.chest'), chest ? chest.v : '-', chest ? tr('label.updated') + ' ' + chest.upd : tr('clientRecord.noData')) +
        statCard(tr('memberProgress.bodyFat'), member.tracking.physique.bodyFat || '-', member.tracking.physique.bodyFat ? tr('label.latestEstimate') : tr('label.noEstimateYet')) +
      '</div>' +
      '<div class="card" style="margin-top:1rem"><div style="display:flex;gap:.6rem;align-items:center;flex-wrap:wrap"><h3 style="flex:1">' + tr('label.measurements') + '</h3>' +
      '<button class="btn sm primary" data-act-m="measurement-add">' + tr('label.addMeasurement') + '</button></div>' +
      member.tracking.measurements.map(function (measurement, measurementIdx) {
        return '<div class="kv"><span>' + esc(measurement.name) + '</span><span>' + tr('memberProgress.start') + ' ' + '<b>' + esc(measurement.start) + '</b>' + ' ' + tr('memberProgress.now') + ' ' + '<b>' + esc(measurement.current) + '</b> ' +
          '<button class="btn ghost sm" data-act-m="measurement-edit" data-i="' + measurementIdx + '">' + tr('label.edit') + '</button>' +
          '<button class="btn ghost sm" data-act-m="measurement-delete" data-i="' + measurementIdx + '">' + tr('label.delete') + '</button></span></div>';
      }).join('') +
      '<div class="entity-actions"><button class="btn" data-member="weight">' + tr('memberProgress.openWeightTracker') + '</button>' +
      '<button class="btn" data-act-m="photo-add">' + tr('label.addProgressPhoto') + '</button></div>' +
      (member.progressPhotos.length ? '<h3 style="margin:1rem 0 .5rem">' + tr('member.progressPhotos') + '</h3>' +
        member.progressPhotos.map(function (photo, photoIdx) {
          return '<div class="kv"><span><strong>' + esc(photo.n) + '</strong><br /><small style="color:var(--ink-3)">' +
            fmtDate(photo.date) + ' · ' + esc(photo.view) + '</small></span><span>' +
            '<button class="btn ghost sm" data-act-m="photo-edit" data-i="' + photoIdx + '">' + tr('label.edit') + '</button>' +
            '<button class="btn ghost sm" data-act-m="photo-delete" data-i="' + photoIdx + '">' + tr('label.delete') + '</button></span></div>';
        }).join('') : '') + '</div>';
    }

    function mMessages() {
      var member = currentMember();
      normalizeMember(member);
      var coachName = member.coach || '';
      return mHead(tr('label.messages'), tr('memberMessages.explainer')) +
      '<div class="card" style="max-width:680px"><div style="display:flex;gap:.8rem;align-items:center;margin-bottom:1rem">' +
      '<span class="avatar">' + initials(coachName.replace('Coach ', '')) + '</span>' +
      '<div><div style="font-weight:700">' + esc(coachName) + '</div><div style="font-size:.82rem;color:var(--ink-3)">' + tr('memberMessages.team') + '</div></div></div>' +
      '<p class="detail-copy">' + tr('memberMessages.teamExplainer') + '</p>' +
      teamWhatsApp('btn wa', tr('memberMessages.openInWhatsApp'), 'margin-top:1rem') + '</div>';
    }

    function mSubscription() {
      var member = currentMember();
      var left = member ? subscriptionDaysLeft(member) : 0;
      return mHead(tr('memberNav.subscriptionPayments'), tr('memberSubscription.subtitle')) +
      '<div class="grid c3">' +
        statCard(tr('memberMealPlans.currentPlan'), member ? esc(dataLabel(member.sub)) : 'Premium · Monthly', tr('memberSubscription.featureLine')) +
        statCard(tr('editClient.subscriptionEnds'), member && member.subEnd ? fmtDate(member.subEnd) : tr('memberSubscription.notSet'),
          left == null ? tr('memberSubscription.noEndDate') : (left > 0 ? tr('memberUi.daysLeft', { count: countLabel(left, 'day') }) : tr('memberSubscription.expired')),
          left == null ? '' : (left > 0 ? '' : 'red')) +
        statCard(tr('memberSubscription.paymentStatus'), member ? esc(dataLabel(member.paid)) : tr('dashboard.barPaid'), tr('memberSubscription.confirmedOnWhatsApp')) +
      '</div>' +
      '<div class="card" style="margin-top:1rem"><h3 style="margin-bottom:.5rem">' + tr('memberSubscription.history') + '</h3>' +
      (member ? '<div class="kv"><span>' + esc(dataLabel(member.sub)) + ' ' + tr('label.endsLabel') + ' ' + fmtDate(member.subEnd) + '</span><span>' + paidBadge(member) + '</span></div>' : '') +
      '<p style="color:var(--ink-2);font-size:.9rem;margin-top:1rem">' + tr('memberSubscription.billingHint') + '</p>' +
      teamWhatsApp('btn wa', tr('dashboard.chatOnWhatsApp'), 'margin-top:.7rem') + '</div>';
    }

    function memberQuestionInput(question, idx, existingAnswers) {
      var name = 'q-' + idx;
      var existing = existingAnswers && existingAnswers[name] != null ? String(existingAnswers[name])
        : (existingAnswers && existingAnswers[question.text] != null ? String(existingAnswers[question.text]) : '');
      if (question.type === 'Welcome screen') return '<p style="color:var(--ink-2);font-size:.92rem">' + tr('memberQuestionInput.intro') + '</p>';
      if (question.type === 'Choice' || question.type === 'Multiple choice') {
        return (question.options || []).map(function (option) {
          var checked = existing.split(', ').indexOf(option) > -1;
          return '<label class="ev-check-row"><input type="' + (question.type === 'Choice' ? 'radio' : 'checkbox') + '" name="' + name + '" value="' + esc(option) + '"' + (checked ? ' checked' : '') + (question.required && question.type === 'Choice' ? ' required' : '') + ' /> ' + esc(option) + '</label>';
        }).join('');
      }
      if (question.type === 'Yes / No') {
        return [tr('label.yes'), tr('label.no')].map(function (option) {
          return '<label class="ev-check-row"><input type="radio" name="' + name + '" value="' + option + '"' + (existing === option ? ' checked' : '') + (question.required ? ' required' : '') + ' /> ' + option + '</label>';
        }).join('');
      }
      if (question.type === 'Signature') {
        return '<canvas class="signature-pad" data-signature-pad="' + idx + '" width="640" height="220" aria-label="' + tr('memberQuestionInput.drawSignature') + '"></canvas>' +
          '<input type="hidden" name="' + name + '" data-signature-value="' + idx + '" value="' + esc(existing.indexOf('data:image') === 0 ? existing : '') + '" />' +
          (existing && existing.indexOf('data:image') === 0 ? '<img src="' + esc(existing) + '" alt="' + tr('memberQuestionInput.savedSignature') + '" style="max-width:280px;border:1px solid var(--line);border-radius:8px;background:#fff" />' : '') +
          '<div style="display:flex;gap:.5rem;align-items:center;flex-wrap:wrap"><input class="input" data-signature-name="' + idx + '" placeholder="' + tr('memberQuestionInput.orTypeName') + '" value="' + esc(existing.indexOf('Signed: ') === 0 ? existing.slice(8) : '') + '" style="flex:1;min-width:180px" />' +
          '<button type="button" class="btn sm" data-signature-clear="' + idx + '">' + tr('label.clear') + '</button></div>';
      }
      if (question.type === 'Image and text') return questionImageHtml(question) + '<textarea class="input" name="' + name + '" rows="3" placeholder="' + tr('memberQuestionInput.yourAnswer') + '"' + (question.required ? ' required' : '') + '>' + esc(existing) + '</textarea>';
      if (question.type === 'Long text') return '<textarea class="input" name="' + name + '" rows="3" placeholder="' + tr('memberQuestionInput.yourAnswer') + '"' + (question.required ? ' required' : '') + '>' + esc(existing) + '</textarea>';
      if (question.type === 'Photo upload') return '<input class="input" name="' + name + '" type="file" accept="image/*" multiple />';
      if (question.type === 'Rating') return '<input class="input" name="' + name + '" type="number" min="1" max="10" placeholder="1 - 10" value="' + esc(existing) + '"' + (question.required ? ' required' : '') + ' />';
      return '<input class="input" name="' + name + '" type="' + (question.type === 'Number' ? 'number' : question.type === 'Date' ? 'date' : 'text') + '" placeholder="' + tr('memberQuestionInput.yourAnswer') + '" value="' + esc(existing) + '"' + (question.required ? ' required' : '') + ' />';
    }
    function memberFormCards(formName, formId, submitLabel, existingAnswers) {
      var questions = formQuestionsNamed(formName);
      return '<form id="' + formId + '" style="display:grid;gap:.8rem">' +
        questions.map(function (question, idx) {
          return '<div class="form-card"><div class="form-card-head"><span class="badge blue">' + (idx + 1) + '</span>' +
            '<strong>' + esc(question.text) + (question.required ? ' *' : '') + '</strong></div>' +
            memberQuestionInput(question, idx, existingAnswers || {}) + '</div>';
        }).join('') +
        '<button class="btn primary" type="submit">' + submitLabel + '</button></form>';
    }
    function collectFormAnswers(formEl, formName) {
      var questions = formQuestionsNamed(formName);
      var answers = {};
      questions.forEach(function (question, idx) {
        if (question.type === 'Welcome screen') return;
        var fields = formEl.querySelectorAll('[name="q-' + idx + '"]');
        var values = [];
        fields.forEach(function (field) {
          if (field.type === 'radio' || field.type === 'checkbox') { if (field.checked) values.push(field.value); }
          else if (field.type === 'file') { if (field.files.length) values.push(tr('memberUi.photosUploaded', { count: countLabel(field.files.length, 'image') })); }
          else if (field.value.trim()) values.push(field.value.trim());
        });
        if (!values.length && question.type === 'Signature') {
          var typedName = formEl.querySelector('[data-signature-name="' + idx + '"]');
          if (typedName && typedName.value.trim()) values.push(tr('memberUi.signedBy', { name: typedName.value.trim() }));
        }
        // The key is the field's own name (q-0, q-1...), not the question's
        // wording: a member who answers in English and then in Arabic used to
        // leave the coach two lines for the same question.
        if (values.length) answers['q-' + idx] = values.join(', ');
      });
      return answers;
    }
    function mForms() {
      var member = currentMember();
      normalizeMember(member);
      var checkins = member.forms.checkins || [];
      var newest = checkins.length ? checkins[checkins.length - 1] : null;
      var welcomeForm = FORMS_LIB.filter(function (form) { return form.key === 'welcome'; })[0];
      var initialForm = FORMS_LIB.filter(function (form) { return form.key === 'initial'; })[0];
      var weeklyForm = FORMS_LIB.filter(function (form) { return form.key === 'weekly'; })[0];
      var welcomeTitle = welcomeForm ? welcomeForm.n : tr('seedForm.welcomeForm');
      var initialTitle = initialForm ? initialForm.n : tr('member.initialForm');
      var weeklyTitle = weeklyForm ? weeklyForm.n : tr('member.weeklyCheckin');
      return mHead(tr('label.forms'), tr('memberForms.subtitle')) +
      '<div class="grid c2" style="align-items:start">' +
      '<div style="display:grid;gap:1rem">' +
        '<div class="card"><h3>' + esc(welcomeTitle) + '</h3>' +
        '<p style="color:var(--ink-2);font-size:.9rem;margin:.3rem 0 .9rem">' + tr('memberForms.welcomeStatus') + ' ' + '<strong>' + esc(member.forms.welcome) + '</strong></p>' +
        (welcomeFormUrl()
          ? '<a class="btn primary" href="' + esc(welcomeFormUrl()) + '" target="_blank" rel="noopener">' + tr('label.open') + ' ' + esc(welcomeTitle) + '</a>'
          : '<span class="badge grey">' + tr('memberForms.noLinkYet') + '</span>') +
        (member.forms.welcome === 'Done'
          ? '<span class="badge green" style="margin-left:.6rem">' + tr('label.done') + (member.forms.welcomeDoneAt ? ' · ' + fmtDate(member.forms.welcomeDoneAt) : '') + '</span>'
          : '<button class="btn sm" data-act-m="welcome-done" style="margin-left:.6rem">' + tr('memberForms.iSentIt') + '</button>') +
        '</div>' +
        '<div class="card"><h3>' + esc(initialTitle) + '</h3>' +
        '<p style="color:var(--ink-2);font-size:.9rem;margin:.3rem 0 .9rem">' + tr('memberForms.initialStatus') + ' ' + '<strong>' + esc(member.forms.initial) + '</strong></p>' +
        (member.forms.initial === 'Done'
          ? '<span class="badge blue">' + tr('label.done') + '</span> <button class="btn sm" data-act-m="initial-again" style="margin-left:.5rem">' + tr('memberForms.editAnswers') + '</button><div id="initial-form-slot"></div>'
          : memberFormCards(tr('member.initialForm'), 'initial-form', tr('label.submit') + ' ' + initialTitle, member.forms.initialAnswers || {})) +
        '</div>' +
      '</div>' +
      '<div style="display:grid;gap:1rem">' +
        '<div class="card"><h3>' + esc(weeklyTitle) + '</h3>' +
        '<p style="color:var(--ink-2);font-size:.9rem;margin:.3rem 0 .9rem">' + tr('label.fillItEveryWeekYourCoachComparesTheWeeksMonthByMonth') +
        (newest ? ' ' + tr('label.lastFilled') + ' ' + '<strong>' + fmtDate(newest.date) + '</strong>.' : ' ' + tr('memberForms.notFilledYet')) + '</p>' +
        '<div id="checkin-form-slot">' + memberFormCards(tr('member.weeklyCheckin'), 'checkin-form', tr('label.submit') + ' ' + weeklyTitle) + '</div></div>' +
        '<div class="card"><h3 style="margin-bottom:.5rem">' + tr('memberForms.checkinHistory') + '</h3>' +
        (checkins.length ? checkins.slice().reverse().map(function (entry) {
          var entryIdx = checkins.indexOf(entry);
          return '<div class="kv"><span>' + esc(weeklyTitle) + '-' + fmtDate(entry.date) +
            '<br /><small style="color:var(--ink-3)">' + countLabel(Object.keys(entry.answers || {}).length, 'answer') + '</small></span><span>' +
            '<button class="btn ghost sm" data-act-m="checkin-edit" data-i="' + entryIdx + '">' + tr('label.edit') + '</button>' +
            '<button class="btn ghost sm" data-act-m="checkin-delete" data-i="' + entryIdx + '">' + tr('label.delete') + '</button></span></div>';
        }).join('') : '<p style="color:var(--ink-3);font-size:.9rem">' + tr('memberForms.noCheckins') + '</p>') +
        '</div>' +
      '</div></div>';
    }

    // A client reporting a problem. The server files it against the session's
    // client, and returns only this client's issues back.
    function mIssues() {
      var rows = window.MY_ISSUES || [];
      var list = rows.length ? rows.map(function (it) {
        return '<div style="display:flex;gap:.6rem;align-items:flex-start;justify-content:space-between;padding:.7rem 0;border-bottom:1px solid var(--line)">' +
          '<span style="min-width:0"><strong>' + esc(it.title) + '</strong>' +
          (it.description ? '<br /><small style="color:var(--ink-2)">' + esc(it.description) + '</small>' : '') +
          '<br /><small style="color:var(--ink-3)">' + esc(it.id) + ' · ' + fmtDate(it.created_at) + '</small></span>' +
          '<span class="badge ' + (it.status === 'RESOLVED' ? 'green' : it.status === 'WAITING' ? 'amber' : '') + '">' +
          esc(it.statusLabel || it.status) + '</span></div>';
      }).join('') : '<p style="color:var(--ink-2);font-size:.9rem">' + tr('memberIssues.noneYet') + '</p>';
      return mHead(tr('memberIssues.report'), tr('memberIssues.explainer')) +
        '<div class="card"><h3 style="margin-bottom:.6rem">' + tr('memberIssues.somethingWrong') + '</h3>' +
        '<label class="field">' + tr('memberIssues.whatWrong') + '</label>' +
        '<input class="input" id="issue-title" placeholder="' + tr('memberIssues.example') + '" />' +
        '<label class="field" style="margin-top:.6rem">' + tr('memberIssues.details') + '</label>' +
        '<textarea class="input" id="issue-detail" rows="3" placeholder="' + tr('memberIssues.detailsHint') + '"></textarea>' +
        '<div style="margin-top:.8rem"><button class="btn primary" data-issue-send>' + tr('memberIssues.sendToCoach') + '</button></div></div>' +
        '<div class="card" style="margin-top:1rem"><h3 style="margin-bottom:.3rem">' + tr('label.yourReports') + rows.length + ')</h3>' + list + '</div>';
    }

    function mDocuments() {
      var member = currentMember();
      normalizeMember(member);
      if (!member.clientSettings.documents) {
        return mHead(tr('label.documents'), tr('memberDocuments.off'));
      }
      var docs = window.MY_DOCUMENTS || [];
      function fileRows(items, emptyText) {
        return items.length ? items.map(function (doc) {
          return '<div class="kv"><span><strong>' + esc(doc.title || doc.n || tr('label.file')) + '</strong><br />' +
            '<small style="color:var(--ink-3)">' + fmtDate(doc.date) + (doc.fileName ? ' · ' + esc(doc.fileName) : '') +
            (doc.note ? ' · ' + esc(doc.note) : '') + '</small></span></div>';
        }).join('') : '<p style="color:var(--ink-2);font-size:.9rem">' + emptyText + '</p>';
      }
      var medical = member.clientSettings.medicalDocs ? (window.MY_MEDICAL || []) : null;
      var shots = member.clientSettings.extraPrivate ? (window.MY_SCREENSHOTS || []) : null;
      return mHead(tr('label.documents'), tr('memberDocuments.subtitle')) +
        '<div class="card"><h3 style="margin-bottom:.5rem">' + tr('label.yourDocuments') + docs.length + ')</h3>' +
        (docs.length ? docs.map(function (doc) {
          return '<div class="kv"><span><strong>' + esc(doc.title || doc.n || tr('label.document')) + '</strong><br />' +
            '<small style="color:var(--ink-3)">' + esc(doc.type || tr('label.file')) + (doc.date ? ' · ' + fmtDate(doc.date) : '') +
            (doc.note ? ' · ' + esc(doc.note) : '') + '</small></span>' +
            '<span><span class="badge grey">' + esc(doc.fileName || tr('label.noFile')) + '</span></span></div>';
        }).join('') : '<p style="color:var(--ink-2);font-size:.9rem">' + tr('memberDocuments.noneYet') + '</p>') +
        '</div>' +
        (medical ? '<div class="card" style="margin-top:1rem"><h3 style="margin-bottom:.5rem">' + tr('label.medicalResults') + medical.length + ')</h3>' +
          fileRows(medical, tr('memberDocuments.noResults')) + '</div>' : '') +
        (shots ? '<div class="card" style="margin-top:1rem"><h3 style="margin-bottom:.5rem">' + tr('label.screenshots') + shots.length + ')</h3>' +
          fileRows(shots, tr('memberDocuments.noScreenshots')) + '</div>' : '');
    }
    function mCourses() {
      var member = currentMember();
      normalizeMember(member);
      if (member.clientSettings.courses === false) {
        return mHead(tr('label.courses'), tr('memberCourses.off'));
      }
      var visibleCourses = COURSES.filter(function (course) {
        return course.visible && (course.audience === 'All clients' ||
          (course.audience === 'Selected clients' && (course.clients || []).indexOf(member.code) > -1));
      });
      return mHead(tr('label.courses'), tr('memberCourses.subtitle')) +
      '<div class="grid c2">' + visibleCourses.map(function (course) {
        var courseIdx = COURSES.indexOf(course);
        var progress = member.tracking.courseProgress[course.n] || {};
        var doneLessons = course.lessons.filter(function (lesson) { return progress[lesson]; }).length;
        var pct = course.lessons.length ? Math.round(doneLessons / course.lessons.length * 100) : 0;
        return '<div class="card"><h3>' + esc(course.n) + '</h3>' +
        '<p style="color:var(--ink-2);font-size:.9rem;margin:.35rem 0 .8rem">' + esc(course.desc) + '</p>' +
        '<span class="badge grey">' + countLabel(course.lessons.length, 'lesson') + '</span> <span class="badge blue">' + esc(course.audience) + '</span>' +
        '<div class="progress-track" style="margin:.8rem 0 .4rem"><div class="progress-fill" style="width:' + pct + '%"></div></div>' +
        '<p style="font-size:.83rem;color:var(--ink-3)">' + countLabel(doneLessons, 'lesson') + ' ' + tr('label.of') + ' ' + countLabel(course.lessons.length, 'lesson') + '</p>' +
        '<div style="margin-top:.6rem">' + course.lessons.map(function (lesson, lessonIdx) {
          return '<div class="kv"><span>' + (progress[lesson] ? '✓ ' : '') + esc(lesson) + '</span>' +
            '<button class="btn ghost sm" data-act-m="course-lesson-toggle" data-i="' + courseIdx + '" data-lesson="' + lessonIdx + '">' +
            (progress[lesson] ? tr('label.undo') : tr('memberWorkout.markDone')) + '</button></div>';
        }).join('') + '</div>' +
        (course.materials ? '<p style="color:var(--ink-3);font-size:.85rem;margin-top:.6rem">' + tr('label.materials') + ' ' + esc(course.materials) + '</p>' : '') +
        '</div>';
      }).join('') + '</div>' +
      (visibleCourses.length ? '' : '<div class="card">' + tr('memberCourses.noneYet') + '</div>');
    }

    function memberTestHistoryHtml(testNames) {
      var member = currentMember();
      normalizeMember(member);
      var results = member.tracking.testResults.filter(function (result) { return testNames.indexOf(result.n) > -1; });
      return '<div class="card" style="margin-top:1rem"><h3 style="margin-bottom:.5rem">' + tr('memberTests.savedResults') + '</h3>' +
        (results.length ? results.slice().reverse().map(function (result) {
          var resultIdx = member.tracking.testResults.indexOf(result);
          return '<div class="kv"><span><strong>' + esc(result.n) + '</strong><br /><small style="color:var(--ink-3)">' +
            fmtDate(result.date) + (result.detail ? ' · ' + esc(result.detail) : '') + '</small></span>' +
            '<span><b>' + esc(result.v) + '</b> ' +
            '<button class="btn ghost sm" data-act-m="test-result-edit" data-i="' + resultIdx + '">' + tr('label.edit') + '</button>' +
            '<button class="btn ghost sm" data-act-m="test-result-delete" data-i="' + resultIdx + '">' + tr('label.delete') + '</button></span></div>';
        }).join('') : '<p class="detail-copy">' + tr('memberTests.noneYet') + '</p>') + '</div>';
    }
    // Save a test result, redraw the page so the saved list shows it, and put the
    // working back where it was, so the number stays on screen with the list.
    function showTestResult(selector, out) {
      renderMember();
      setTimeout(function () {
        var fresh = document.querySelector(selector);
        if (fresh) fresh.innerHTML = out;
      }, 350);
    }
    function saveMemberTestResult(resultName, resultValue, resultDetail) {
      var member = currentMember();
      normalizeMember(member);
      member.tracking.testResults.push({
        n: resultName,
        v: String(resultValue),
        detail: resultDetail || '',
        date: todayStr()
      });
    }
    function memberProfileEditor() {
      var member = currentMember();
      openEntityEditor({
        title: tr('memberProfile.edit'),
        saveLabel: tr('memberProfileEditor.save'),
        fields: [
          { name: 'name', label: tr('label.name'), required: true, value: member.n },
          { name: 'email', label: tr('label.email'), type: 'email', required: true, value: member.e },
          { name: 'phone', label: tr('label.phone'), type: 'tel', required: true, value: member.ph },
          { name: 'photo', label: tr('memberProfileEditor.photoLink'), value: member.photo || '' },
          { name: 'medical', label: tr('clientRow.medicalCondition'), value: member.medical || '' },
          { name: tr('label.goal'), label: tr('memberProfileEditor.mainGoal'), value: member.groups && member.groups[0] || '' }
        ],
        onSave: function (values) {
          member.n = values.name;
          member.e = values.email;
          member.ph = values.phone;
          member.photo = values.photo;
          member.medical = values.medical;
          if (values.goal) {
            member.groups = member.groups || [];
            if (member.groups.length) member.groups[0] = values.goal;
            else member.groups.push(values.goal);
          }
          S.memberEmail = values.email;
          persistLocalChange();
          toast(tr('memberProfileEditor.saved'));
          renderMember();
        }
      });
    }
    function memberFoodEditor(entryIdx) {
      var member = currentMember();
      var existing = entryIdx == null ? null : member.foodJournal[entryIdx];
      openEntityEditor({
        title: existing ? tr('memberFoodEditor.edit') : tr('memberFoodEditor.add'),
        saveLabel: existing ? tr('common.saveChanges') : tr('foodJournal.addEntry'),
        fields: [
          { name: 'name', label: tr('label.food'), required: true, value: existing ? existing.n : '' },
          { name: 'meal', label: tr('label.meal'), type: 'select', options: [tr('label.breakfast'), tr('label.lunch'), tr('label.dinner'), tr('label.snack'), tr('memberFoodEditor.loggedMeal')], value: existing ? existing.meal : tr('memberFoodEditor.loggedMeal') },
          { name: 'date', label: tr('label.date'), type: 'date', required: true, value: existing ? existing.date : todayStr() },
          { name: tr('label.kcal'), label: tr('memberScanner.calories'), type: 'number', required: true, value: existing ? existing.kcal : '' },
          { name: 'protein', label: tr('mealPlan.proteinG'), type: 'number', value: existing ? existing.p : 0 },
          { name: 'carbs', label: tr('mealPlan.carbsG'), type: 'number', value: existing ? existing.c : 0 },
          { name: 'fat', label: tr('mealPlan.fatG'), type: 'number', value: existing ? existing.f : 0 },
          { name: 'note', label: tr('label.note'), type: 'textarea', value: existing ? existing.note : '' }
        ],
        onSave: function (values) {
          var record = {
            n: values.name, meal: values.meal, date: values.date,
            kcal: Number(values.kcal) || 0, p: Number(values.protein) || 0,
            c: Number(values.carbs) || 0, f: Number(values.fat) || 0,
            note: values.note
          };
          if (existing) member.foodJournal[entryIdx] = record;
          else member.foodJournal.push(record);
          toast(existing ? tr('memberFoodEditor.saved') : tr('memberFoodEditor.added'));
          renderMember();
        }
      });
    }
    function memberSessionExerciseEditor(exerciseIdx) {
      var member = currentMember();
      var existing = exerciseIdx == null ? null : member.tracking.workoutSession[exerciseIdx];
      openEntityEditor({
        title: existing ? tr('exerciseModal.edit') : tr('memberSessionExercise.add'),
        saveLabel: existing ? tr('common.saveChanges') : tr('memberSessionExercise.add'),
        fields: [
          { name: 'name', label: tr('label.exercise'), type: EXERCISES_LIB.length ? 'select' : 'text', options: EXERCISES_LIB.map(function (exercise) { return exercise.n; }), value: existing ? existing.name : (EXERCISES_LIB[0] ? EXERCISES_LIB[0].n : '') },
          { name: 'sets', label: tr('label.sets'), type: 'number', required: true, value: existing ? existing.sets : 3 },
          { name: 'reps', label: tr('label.reps'), type: 'number', required: true, value: existing ? existing.reps : 10 },
          { name: 'load', label: tr('label.load'), value: existing ? existing.load : '' },
          { name: 'done', label: tr('label.done'), type: 'checkbox', value: existing ? existing.done : false }
        ],
        onSave: function (values) {
          var record = {
            name: values.name, sets: Number(values.sets) || 0,
            reps: Number(values.reps) || 0, load: values.load,
            done: !!values.done
          };
          if (existing) member.tracking.workoutSession[exerciseIdx] = record;
          else member.tracking.workoutSession.push(record);
          toast(existing ? tr('memberBuilderExercise.saved') : tr('memberSessionExercise.added'));
          renderMember();
        }
      });
    }
    function memberCustomWorkoutEditor(workoutIdx) {
      var member = currentMember();
      var existing = member.tracking.customWorkouts[workoutIdx];
      if (!existing) return;
      openEntityEditor({
        title: tr('memberCustomWorkout.edit'),
        saveLabel: tr('common.saveChanges'),
        fields: [
          { name: 'name', label: tr('member.workoutName'), required: true, value: existing.n },
          { name: tr('count.exercises'), label: tr('label.exercisesOnePerLineNameSetsReps'), type: 'textarea',
            value: existing.exercises.map(function (exercise) {
              return exercise.name + ' | ' + exercise.sets + ' | ' + exercise.reps;
            }).join('\n') }
        ],
        onSave: function (values) {
          existing.n = values.name;
          existing.exercises = values.exercises.split('\n').map(function (line) { return line.trim(); })
            .filter(Boolean).map(function (line) {
              var parts = line.split('|').map(function (part) { return part.trim(); });
              return { name: parts[0], sets: Number(parts[1]) || 3, reps: Number(parts[2]) || 10, load: '', done: false };
            });
          persistLocalChange();
          toast(tr('memberCustomWorkout.saved'));
          renderMember();
        }
      });
    }
    function memberBuilderExerciseEditor(exerciseIdx) {
      var existing = builderSession[exerciseIdx];
      if (!existing) return;
      openEntityEditor({
        title: tr('memberBuilderExercise.edit'),
        saveLabel: tr('common.saveChanges'),
        fields: [
          { name: 'name', label: tr('label.exercise'), type: 'select', options: EXERCISES_LIB.map(function (exercise) { return exercise.n; }), value: existing.name },
          { name: 'sets', label: tr('label.sets'), type: 'number', required: true, value: existing.sets },
          { name: 'reps', label: tr('label.reps'), type: 'number', required: true, value: existing.reps }
        ],
        onSave: function (values) {
          builderSession[exerciseIdx] = {
            name: values.name, sets: Number(values.sets) || 0,
            reps: Number(values.reps) || 0, load: existing.load || '', done: false
          };
          var output = document.getElementById('builder-out');
          if (output) output.innerHTML = builderSessionHtml();
          persistLocalChange();
          toast(tr('memberBuilderExercise.saved'));
        }
      });
    }
    function memberWeightEditor(entryIdx) {
      var member = currentMember();
      var existing = member.tracking.weightLog[entryIdx];
      if (!existing) return;
      openEntityEditor({
        title: tr('memberWeightEditor.edit'),
        saveLabel: tr('common.saveChanges'),
        fields: [
          { name: 'date', label: tr('label.date'), type: 'date', required: true, value: existing.date },
          { name: tr('label.kg'), label: tr('memberCalc.weightKg'), type: 'number', required: true, value: existing.kg }
        ],
        onSave: function (values) {
          existing.date = values.date;
          existing.kg = Number(values.kg) || existing.kg;
          member.tracking.weightLog.sort(function (a, b) { return a.date < b.date ? -1 : 1; });
          syncMemberWeightMetric(member);
          toast(tr('memberWeightEditor.saved'));
          renderMember();
        }
      });
    }
    function syncMemberWeightMetric(member) {
      var log = member.tracking.weightLog.slice().sort(function (a, b) { return a.date < b.date ? -1 : 1; });
      if (!log.length) return;
      var latest = log[log.length - 1];
      var weightMetric = member.metrics.filter(function (metric) { return metric.n === 'Body weight'; })[0];
      if (weightMetric) {
        weightMetric.v = latest.kg + ' ' + tr('label.kg');
        weightMetric.date = latest.date;
        weightMetric.upd = fmtDate(latest.date);
      }
      var measurement = member.tracking.measurements.filter(function (row) { return row.name === 'Weight'; })[0];
      if (measurement) measurement.current = latest.kg + ' ' + tr('label.kg');
    }
    function memberSleepEditor(entryIdx) {
      var member = currentMember();
      var existing = entryIdx == null ? null : member.tracking.sleepLog[entryIdx];
      openEntityEditor({
        title: existing ? tr('memberSleepEditor.edit') : tr('memberSleepEditor.add'),
        saveLabel: existing ? tr('common.saveChanges') : tr('foodJournal.addEntry'),
        fields: [
          { name: 'date', label: tr('label.date'), type: 'date', required: true, value: existing ? existing.date : dateDaysAgo(1) },
          { name: 'hours', label: tr('memberSleepEditor.hours'), type: 'number', required: true, value: existing ? existing.hours : 7.5 },
          { name: 'score', label: tr('memberSleep.score'), type: 'number', value: existing ? existing.score : 80 },
          { name: 'deep', label: tr('memberSleepEditor.deepMinutes'), type: 'number', value: existing ? existing.deepMinutes : 80 },
          { name: 'rem', label: tr('memberSleepEditor.remMinutes'), type: 'number', value: existing ? existing.remMinutes : 90 },
          { name: 'light', label: tr('memberSleepEditor.lightMinutes'), type: 'number', value: existing ? existing.lightMinutes : 240 },
          { name: 'awake', label: tr('memberSleepEditor.awakeMinutes'), type: 'number', value: existing ? existing.awakeMinutes : 15 }
        ],
        onSave: function (values) {
          var record = {
            date: values.date, hours: Number(values.hours) || 0, score: Number(values.score) || 0,
            deepMinutes: Number(values.deep) || 0, remMinutes: Number(values.rem) || 0,
            lightMinutes: Number(values.light) || 0, awakeMinutes: Number(values.awake) || 0
          };
          if (existing) member.tracking.sleepLog[entryIdx] = record;
          else member.tracking.sleepLog.push(record);
          member.tracking.sleepLog.sort(function (a, b) { return a.date < b.date ? -1 : 1; });
          toast(existing ? tr('memberSleepEditor.saved') : tr('memberSleepEditor.added'));
          renderMember();
        }
      });
    }
    // The shareable workout result. The coach's handle only exists when the
    // owner set one and left social sharing on for this client; otherwise the
    // server says show:false and nothing opens.
    // The share card's three backgrounds, flat and from the app's own sheet: ink,
    // ember and green. They used to be gradients in colours the app uses nowhere
    // else (pink, sky, indigo). The ids stay, so a choice already made still maps.
    // White on each: 17.8:1, 5.6:1 and 7.9:1.
    // Built when it is read, not when the script loads, so a language switch
    // in place gives the words of the language now chosen.
    Object.defineProperty(window, 'ACHIEVEMENT_BG', { configurable: true, get: function () { return ([
      { id: 'ink', name: tr('label.charcoal'), bg: '#16140f' },
      { id: 'sun', name: tr('label.sunrise'), bg: '#bc3b14' },
      { id: 'sky', name: tr('label.sky'), bg: '#2f5d3f' }
    ]); } });
    function memberAchievement() {
      API.get('/api/me/achievement').then(function (data) {
        if (!data || !data.show) return;
        openModal(modalHead(tr('memberAchievement.workoutDone')) + achievementCard(data, 'ink'));
        var card = document.getElementById('ach-card');
        document.querySelectorAll('[data-ach-bg]').forEach(function (swatch) {
          swatch.addEventListener('click', function () {
            document.querySelectorAll('[data-ach-bg]').forEach(function (other) { other.classList.remove('on'); });
            swatch.classList.add('on');
            card.setAttribute('data-bg', swatch.getAttribute('data-ach-bg'));
            var theme = ACHIEVEMENT_BG.filter(function (b) { return b.id === swatch.getAttribute('data-ach-bg'); })[0] || ACHIEVEMENT_BG[0];
            card.style.background = theme.bg;
          });
        });
        var copyBtn = document.getElementById('ach-copy');
        if (copyBtn) copyBtn.addEventListener('click', function () {
          var handle = '@' + data.instagram;
          var done = function () { toast(tr('memberUi.copiedPasteStory', { text: handle })); };
          if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(handle).then(done).catch(function () { toast(tr('memberAchievement.copyFailed', { handle: data.instagram })); });
          else toast(tr('memberAchievement.handle', { handle: data.instagram }));
        });
        var saveBtn = document.getElementById('ach-save');
        if (saveBtn) saveBtn.addEventListener('click', function () { achievementImage(data, card.getAttribute('data-bg') || 'ink'); });
        var shareBtn = document.getElementById('ach-share');
        if (shareBtn) shareBtn.addEventListener('click', function () {
          var text = tr('memberUi.finishedFollow', { name: data.workout && data.workout.name ? data.workout.name : 'my workout' }) + data.instagram;
          if (navigator.share) navigator.share({ text: text }).catch(function () {});
          else { navigator.clipboard.writeText(text); toast(tr('memberAchievement.copied')); }
        });
      }).catch(function () { /* the card is a bonus; a failure never blocks the workout log */ });
    }
    function achievementCard(data, bg) {
      var theme = ACHIEVEMENT_BG.filter(function (b) { return b.id === bg; })[0] || ACHIEVEMENT_BG[0];
      return '<div id="ach-card" data-bg="' + theme.id + '" style="border-radius:var(--radius-lg);padding:1.4rem 1.2rem;color:#fff;background:' + theme.bg + '">' +
        '<div style="font-size:.78rem;letter-spacing:.14em;text-transform:uppercase;opacity:.85">' + tr('achievement.workoutComplete') + '</div>' +
        '<div style="font-size:1.5rem;font-weight:800;margin:.35rem 0 .2rem">' + esc((data.workout && data.workout.name) || tr('api.trainingSession')) + '</div>' +
        '<div style="opacity:.9;font-size:.9rem">' + esc(fmtDate((data.workout && data.workout.date) || todayStr())) + '</div>' +
        '<div style="margin-top:1rem;display:flex;align-items:center;gap:.5rem;background:rgba(255,255,255,.16);border-radius:12px;padding:.6rem .8rem">' +
          '<div style="flex:1"><div style="font-size:.72rem;opacity:.85">' + tr('label.coach') + (data.coach ? ' · ' + esc(data.coach) : '') + '</div><div style="font-weight:700">@' + esc(data.instagram) + '</div></div>' +
          '<button class="btn sm" id="ach-copy" style="background:#fff;color:#111">' + tr('label.copyAction') + '</button></div>' +
        '<div style="margin-top:.9rem;display:flex;gap:.45rem">' +
          ACHIEVEMENT_BG.map(function (b) {
            return '<button data-ach-bg="' + b.id + '" class="' + (b.id === theme.id ? 'on' : '') + '" title="' + b.name + '" style="width:26px;height:26px;border-radius:50%;border:2px solid rgba(255,255,255,' + (b.id === theme.id ? '.95' : '.35') + ');background:' + b.bg + '"></button>';
          }).join('') + '</div></div>' +
        '<div style="display:flex;gap:.6rem;margin-top:1rem;flex-wrap:wrap"><button class="btn primary" id="ach-save">' + tr('achievement.saveImage') + '</button>' +
        '<button class="btn" id="ach-share">' + tr('label.share') + '</button></div>';
    }
    function achievementImage(data, bg) {
      var theme = ACHIEVEMENT_BG.filter(function (b) { return b.id === bg; })[0] || ACHIEVEMENT_BG[0];
      var canvas = document.createElement('canvas');
      canvas.width = 1080; canvas.height = 1350;
      var ctx = canvas.getContext('2d');
      var grad = ctx.createLinearGradient(0, 0, 1080, 1350);
      grad.addColorStop(0, theme.from); grad.addColorStop(1, theme.to);
      ctx.fillStyle = grad; ctx.fillRect(0, 0, 1080, 1350);
      ctx.fillStyle = 'rgba(255,255,255,.85)'; ctx.font = '600 34px sans-serif';
      ctx.fillText(tr('achievement.imageTitle'), 90, 260);
      ctx.fillStyle = '#fff'; ctx.font = '800 76px sans-serif';
      var title = (data.workout && data.workout.name) || tr('api.trainingSession');
      ctx.fillText(title.slice(0, 20), 90, 370);
      ctx.font = '500 36px sans-serif';
      ctx.fillText(fmtDate((data.workout && data.workout.date) || todayStr()), 90, 430);
      ctx.fillStyle = 'rgba(255,255,255,.16)';
      ctx.fillRect(90, 560, 900, 150);
      ctx.fillStyle = 'rgba(255,255,255,.8)'; ctx.font = '500 28px sans-serif';
      ctx.fillText(tr('label.coach'), 130, 620);
      ctx.fillStyle = '#fff'; ctx.font = '700 54px sans-serif';
      ctx.fillText('@' + data.instagram, 130, 680);
      ctx.font = '500 28px sans-serif'; ctx.fillStyle = 'rgba(255,255,255,.85)';
      ctx.fillText(data.coach || '', 90, 1260);
      var link = document.createElement('a');
      link.download = 'workout-' + todayStr() + '.png';
      link.href = canvas.toDataURL('image/png');
      link.click();
      toast(tr('achievement.imageSaved'));
    }

    function memberActivityEditor(entryIdx) {
      var member = currentMember();
      var existing = entryIdx == null ? null : member.tracking.activityLog[entryIdx];
      openEntityEditor({
        title: existing ? tr('memberActivityEditor.edit') : tr('memberActivityEditor.add'),
        saveLabel: existing ? tr('common.saveChanges') : tr('foodJournal.addEntry'),
        fields: [
          { name: 'date', label: tr('label.date'), type: 'date', required: true, value: existing ? existing.date : todayStr() },
          { name: tr('forums.stepsWord'), label: tr('label.steps'), type: 'number', required: true, value: existing ? existing.steps : 8000 },
          { name: 'distance', label: tr('memberActivityEditor.distance'), type: 'number', value: existing ? existing.distanceKm : 5 },
          { name: 'minutes', label: tr('memberActivity.activeMinutes'), type: 'number', value: existing ? existing.activeMinutes : 60 }
        ],
        onSave: function (values) {
          var record = {
            date: values.date, steps: Number(values.steps) || 0,
            distanceKm: Number(values.distance) || 0, activeMinutes: Number(values.minutes) || 0
          };
          if (existing) member.tracking.activityLog[entryIdx] = record;
          else member.tracking.activityLog.push(record);
          member.tracking.activityLog.sort(function (a, b) { return a.date < b.date ? -1 : 1; });
          toast(existing ? tr('memberActivityEditor.saved') : tr('memberActivityEditor.added'));
          renderMember();
        }
      });
    }
    function memberMeasurementEditor(measurementIdx) {
      var member = currentMember();
      var existing = measurementIdx == null ? null : member.tracking.measurements[measurementIdx];
      openEntityEditor({
        title: existing ? tr('memberMeasurementEditor.edit') : tr('memberMeasurementEditor.add'),
        saveLabel: existing ? tr('common.saveChanges') : tr('memberMeasurementEditor.add'),
        fields: [
          { name: 'name', label: tr('label.measurement'), required: true, value: existing ? existing.name : '' },
          { name: 'start', label: tr('memberMeasurementEditor.startValue'), required: true, value: existing ? existing.start : '' },
          { name: 'current', label: tr('memberMeasurementEditor.currentValue'), required: true, value: existing ? existing.current : '' }
        ],
        onSave: function (values) {
          var record = { name: values.name, start: values.start, current: values.current };
          if (existing) member.tracking.measurements[measurementIdx] = record;
          else member.tracking.measurements.push(record);
          var metric = member.metrics.filter(function (candidate) {
            return candidate.n === values.name || (values.name === 'Weight' && candidate.n === 'Body weight');
          })[0];
          if (metric) {
            metric.v = values.current;
            metric.date = todayStr();
            metric.upd = fmtDate(todayStr());
          }
          toast(existing ? tr('memberMeasurementEditor.saved') : tr('memberMeasurementEditor.added'));
          renderMember();
        }
      });
    }
    function memberTestResultEditor(resultIdx) {
      var member = currentMember();
      var existing = member.tracking.testResults[resultIdx];
      if (!existing) return;
      openEntityEditor({
        title: tr('memberTestResult.edit'),
        saveLabel: tr('common.saveChanges'),
        fields: [
          { name: 'name', label: tr('label.result'), required: true, value: existing.n },
          { name: 'value', label: tr('label.value'), required: true, value: existing.v },
          { name: 'detail', label: tr('label.detail'), value: existing.detail || '' },
          { name: 'date', label: tr('label.date'), type: 'date', required: true, value: existing.date }
        ],
        onSave: function (values) {
          existing.n = values.name;
          existing.v = values.value;
          existing.detail = values.detail;
          existing.date = values.date;
          persistLocalChange();
          toast(tr('memberTestResult.saved'));
          renderMember();
        }
      });
    }
    function memberAlternativeEditor(alternativeIdx) {
      var member = currentMember();
      var existing = alternativeIdx == null ? null : member.tracking.foodAlternatives[alternativeIdx];
      openEntityEditor({
        title: existing ? tr('memberAlternativeEditor.edit') : tr('memberAlternativeEditor.add'),
        saveLabel: existing ? tr('common.saveChanges') : tr('memberAlternativeEditor.addAction'),
        fields: [
          { name: 'from', label: tr('label.food'), required: true, value: existing ? existing.from : '' },
          { name: 'to', label: tr('memberAlternativeEditor.better'), required: true, value: existing ? existing.to : '' },
          { name: 'benefit', label: tr('label.benefit'), value: existing ? existing.benefit : '' }
        ],
        onSave: function (values) {
          var record = { from: values.from, to: values.to, benefit: values.benefit };
          if (existing) member.tracking.foodAlternatives[alternativeIdx] = record;
          else member.tracking.foodAlternatives.push(record);
          toast(existing ? tr('memberAlternativeEditor.saved') : tr('memberAlternativeEditor.added'));
          renderMember();
        }
      });
    }
    function memberGoalEditor(goalIdx) {
      var member = currentMember();
      var existing = goalIdx == null ? null : member.goals[goalIdx];
      openEntityEditor({
        title: existing ? tr('goal.edit') : tr('memberGoalEditor.add'),
        saveLabel: existing ? tr('common.saveChanges') : tr('memberGoalEditor.add'),
        fields: [
          { name: 'name', label: tr('potential.goal'), required: true, value: existing ? existing.n : '' },
          { name: 'date', label: tr('memberGoalEditor.targetDate'), type: 'date', value: existing ? existing.date : '' },
          { name: 'status', label: tr('label.status'), type: 'select', options: [tr('common.inProgress'), tr('label.achieved'), tr('label.paused')], value: existing ? existing.status : tr('common.inProgress') },
          { name: 'note', label: tr('label.note'), type: 'textarea', value: existing ? existing.note : '' }
        ],
        onSave: function (values) {
          var record = { n: values.name, date: values.date, status: values.status, note: values.note };
          if (existing) member.goals[goalIdx] = record;
          else member.goals.push(record);
          toast(existing ? tr('memberGoalEditor.saved') : tr('memberGoalEditor.added'));
          renderMember();
        }
      });
    }
    function memberPhotoEditor(photoIdx) {
      var member = currentMember();
      var existing = photoIdx == null ? null : member.progressPhotos[photoIdx];
      openEntityEditor({
        title: existing ? tr('memberPhotoEditor.edit') : tr('memberPhotoEditor.add'),
        saveLabel: existing ? tr('common.saveChanges') : tr('memberPhotoEditor.addAction'),
        fields: [
          { name: 'name', label: tr('memberPhotoEditor.photoName'), required: true, value: existing ? existing.n : tr('memberPhotoEditor.progressPhoto') },
          { name: 'date', label: tr('label.date'), type: 'date', required: true, value: existing ? existing.date : todayStr() },
          { name: 'view', label: tr('label.view'), type: 'select', options: [tr('label.front'), tr('label.side'), tr('label.back')], value: existing ? existing.view : tr('label.front') },
          { name: 'image', label: tr('memberPhotoEditor.imageLink'), value: existing ? existing.image : '' },
          { name: 'note', label: tr('label.note'), type: 'textarea', value: existing ? existing.note : '' }
        ],
        onSave: function (values) {
          var record = { n: values.name, date: values.date, view: values.view, image: values.image, note: values.note };
          if (existing) member.progressPhotos[photoIdx] = record;
          else member.progressPhotos.push(record);
          if (member.tracking.physique) member.tracking.physique.photos = member.progressPhotos;
          toast(existing ? tr('memberPhotoEditor.saved') : tr('memberPhotoEditor.added'));
          renderMember();
        }
      });
    }

    function bindSignaturePads() {
      document.querySelectorAll('[data-signature-pad]').forEach(function (pad) {
        if (pad.dataset.bound) return;
        pad.dataset.bound = '1';
        var idx = pad.getAttribute('data-signature-pad');
        var valueInput = document.querySelector('[data-signature-value="' + idx + '"]');
        var ctx = pad.getContext('2d');
        ctx.lineWidth = 2.4; ctx.lineCap = 'round'; ctx.lineJoin = 'round'; ctx.strokeStyle = '#17233b';
        var drawing = false;
        function point(e) {
          var rect = pad.getBoundingClientRect();
          return { x: (e.clientX - rect.left) * pad.width / rect.width, y: (e.clientY - rect.top) * pad.height / rect.height };
        }
        pad.addEventListener('pointerdown', function (e) {
          drawing = true;
          pad.setPointerCapture(e.pointerId);
          var p = point(e);
          ctx.beginPath(); ctx.moveTo(p.x, p.y);
        });
        pad.addEventListener('pointermove', function (e) {
          if (!drawing) return;
          var p = point(e);
          ctx.lineTo(p.x, p.y); ctx.stroke();
          pad.dataset.signed = '1';
        });
        function finishStroke() {
          if (!drawing) return;
          drawing = false;
          if (pad.dataset.signed && valueInput) valueInput.value = pad.toDataURL('image/png');
        }
        pad.addEventListener('pointerup', finishStroke);
        pad.addEventListener('pointercancel', finishStroke);
        var clearBtn = document.querySelector('[data-signature-clear="' + idx + '"]');
        if (clearBtn) clearBtn.addEventListener('click', function () {
          ctx.clearRect(0, 0, pad.width, pad.height);
          delete pad.dataset.signed;
          if (valueInput) valueInput.value = '';
          var typedName = document.querySelector('[data-signature-name="' + idx + '"]');
          if (typedName) typedName.value = '';
        });
      });
    }
    function missingRequiredSignature(formEl, formName) {
      var missing = null;
      formQuestionsNamed(formName).forEach(function (question, idx) {
        if (missing || question.type !== 'Signature' || !question.required) return;
        var valueInput = formEl.querySelector('[data-signature-value="' + idx + '"]');
        var typedName = formEl.querySelector('[data-signature-name="' + idx + '"]');
        if (!(valueInput && valueInput.value) && !(typedName && typedName.value.trim())) missing = question.text;
      });
      return missing;
    }
    var builderSession = [];
    // One submit listener for the whole document, registered once. Binding it
    // per render is what saved a check-in twice: every redraw added another
    // handler to a fresh form, so a single press ran the save more than once.
    var MEMBER_FORMS_BOUND = false;
    // A member's own edit goes to the server through the same flush the coach's
    // edits use, and the screen only says it worked once the server said so.
    function saveMemberChange(doneMessage) {
      flushChanges().then(function () {
        if (doneMessage) toast(doneMessage);
      }, function () {
        toast(tr('memberForms.saveFailed'));
      });
    }
    function bindMemberFormsOnce() {
      if (MEMBER_FORMS_BOUND) return;
      MEMBER_FORMS_BOUND = true;
      document.addEventListener('submit', function (e) {
        var form = e.target;
        if (!form || !form.id) return;
        if (form.id === 'initial-form') {
          e.preventDefault();
          var missingInitial = missingRequiredSignature(form, tr('member.initialForm'));
          if (missingInitial) { toast(tr('memberForms.pleaseSign') + ' ' + missingInitial); return; }
          var memberInitial = currentMember(); if (!memberInitial) return;
          memberInitial.forms.initialAnswers = collectFormAnswers(form, tr('member.initialForm'));
          memberInitial.forms.initial = tr('label.done');
          // The answers were only in this tab: the screen said Submitted, the
          // server still had Pending and null answers, and a reload lost them.
          API.patch('/api/me', { forms: { initial: 'Done', initialAnswers: memberInitial.forms.initialAnswers } })
            .then(function () {
              toast(tr('memberForms.initialSubmitted'));
              renderMember();
            })
            .catch(function (err) {
              toast(err && err.message ? err.message : tr('memberForms.saveFailed'));
            });
          return;
        }
        if (form.id === 'diet-form') {
          e.preventDefault();
          var customFood = document.getElementById('de-custom').value.trim();
          var chosenRecipe = document.getElementById('de-recipe').value;
          var grams = parseFloat(document.getElementById('de-grams').value) || 100;
          var mealName = document.getElementById('de-meal').value;
          var recipe = RECIPES.filter(function (r) { return r.n === chosenRecipe; })[0];
          var memberFood = currentMember(); if (!memberFood) return;
          normalizeMember(memberFood);
          if (customFood) {
            memberFood.foodJournal.push({ n: customFood, meal: mealName, kcal: Math.round(grams * 1.8), p: 12, c: 14, f: 6, date: todayStr(), note: '' });
          } else if (recipe) {
            var factor = grams / 350;
            memberFood.foodJournal.push({ n: recipe.n, meal: mealName, kcal: Math.round(recipe.kcal * factor), p: Math.round(recipe.p * factor), c: Math.round(recipe.c * factor), f: Math.round(recipe.f * factor), date: todayStr(), note: '' });
          }
          toast(tr('memberForms.dietEntryAdded'));
          S.memberPage = 'diet';
          renderMember();
          return;
        }
        if (form.id === 'weight-form') {
          e.preventDefault();
          var weightValue = Number(document.getElementById('w-val').value);
          var weightDate = document.getElementById('w-date') ? document.getElementById('w-date').value : todayStr();
          if (!weightValue || !weightDate) return;
          var memberWeight = currentMember(); if (!memberWeight) return;
          normalizeMember(memberWeight);
          memberWeight.tracking.weightLog.push({ date: weightDate, kg: weightValue });
          memberWeight.tracking.weightLog.sort(function (a, b) { return a.date < b.date ? -1 : 1; });
          syncMemberWeightMetric(memberWeight);
          toast(tr('memberForms.weightLogged', { weight: weightValue }));
          renderMember();
          return;
        }
        if (form.id === 'checkin-form') {
          e.preventDefault();
          var missingCheckin = missingRequiredSignature(form, tr('member.weeklyCheckin'));
          if (missingCheckin) { toast(tr('memberForms.pleaseSign') + ' ' + missingCheckin); return; }
          var member = currentMember(); if (!member) return;
          var answers = collectFormAnswers(form, tr('member.weeklyCheckin'));
          normalizeMember(member);
          var editIdx = form.getAttribute('data-edit-idx');
          var entry = (editIdx != null && editIdx !== '') ? member.forms.checkins[Number(editIdx)] : null;
          // A check-in on the screen is not a check-in the coach can read: send it.
          var saving = entry && entry.id
            ? API.patch('/api/me/checkins/' + entry.id, { date: entry.date, answers: answers })
            : API.post('/api/me/checkins', { date: todayStr(), answers: answers });
          saving.then(function (saved) {
            if (entry) { entry.answers = answers; if (saved && saved.id) entry.id = saved.id; }
            else member.forms.checkins.push({ id: saved && saved.id, date: todayStr(), answers: answers });
            member.forms.checkins.sort(function (a, b) { return a.date < b.date ? -1 : 1; });
            member.forms.checkin = member.forms.checkins.length ? member.forms.checkins[member.forms.checkins.length - 1].date : null;
            member.quizDate = member.forms.checkin;
            MEMBER_CHECKIN = null;
            toast(entry ? tr('memberForms.checkinSaved') : tr('memberForms.checkinSubmitted'));
            renderMember();
          }).catch(function (err) {
            toast(err.message || tr('memberForms.checkinNotSent'));
          });
        }
      });
    }
    // Bind an element's handler once, however many times its screen is redrawn.
    // Every duplicate save tonight came from a handler added again on redraw.
    function bindOnce(el, event, handler) {
      if (!el || el.getAttribute('data-bound-' + event)) return;
      el.setAttribute('data-bound-' + event, '1');
      el.addEventListener(event, handler);
    }
    function bindMemberPage() {
      bindSignaturePads();
      document.querySelectorAll('a[data-member]').forEach(function (b) {
        b.addEventListener('click', function (e) { e.preventDefault(); });
      });
      document.querySelectorAll('[data-rcat]').forEach(function (b) {
        b.addEventListener('click', function () { S.recipeCat = b.getAttribute('data-rcat'); renderMember(); });
      });
      var rq = document.getElementById('recipe-q');
      if (rq) rq.addEventListener('input', function () {
        S.recipeQ = rq.value; var grid = document.querySelector('.recipe-grid');
        if (grid) { renderMember(); var nq = document.getElementById('recipe-q'); if (nq) { nq.focus(); nq.setSelectionRange(nq.value.length, nq.value.length); } }
      });
      document.querySelectorAll('.st-form').forEach(function (f) {
        bindOnce(f, 'submit', function (e) {
          e.preventDefault();
          var w = parseFloat(f.querySelector('.st-w').value) || 0;
          var r = parseFloat(f.querySelector('.st-r').value) || 0;
          var bw = parseFloat(f.querySelector('.st-bw').value) || 1;
          var rm = w * (1 + r / 30);
          var ratio = rm / bw;
          var kind = f.getAttribute('data-test');
          var bands = kind === 'bench' ? [1.25, 1.0, 0.8] : [2.3, 1.9, 1.5];
          var rating = ratio >= bands[0] ? tr('label.excellent') : ratio >= bands[1] ? tr('label.good') : ratio >= bands[2] ? tr('label.average') : tr('member.belowAverage');
          saveMemberTestResult(kind === 'bench' ? tr('member.benchPress1rm') : tr('member.legPress1rm'), rm.toFixed(1) + ' ' + tr('label.kg'), rating + ' ' + tr('member.ratio') + ' ' + ratio.toFixed(2));
          showTestResult('.st-out', '<div style="background:var(--surface-2);border:1px solid var(--line);border-radius:var(--radius);padding:.8rem 1rem;margin-top:.4rem"><strong>' + tr('label.estimated1rm') + ' ' + rm.toFixed(1) + ' ' + tr('label.kg') + '</strong><br /><span style="font-size:.88rem">' + tr('label.ratioToBodyWeight') + ' ' + ratio.toFixed(2) + ', ACSM rating: <strong>' + rating + '</strong></span><br /><span style="font-size:.85rem;color:var(--ink-3)">' + tr('member.savedToResults') + '</span></div>');
        });
      });
      document.querySelectorAll('.calc-form').forEach(function (f) {
        bindOnce(f, 'submit', function (e) {
          e.preventDefault();
          var g = f.querySelector('.cf-g').value;
          var age = parseFloat(f.querySelector('.cf-age').value) || 0;
          var w = parseFloat(f.querySelector('.cf-w').value) || 0;
          var h = parseFloat(f.querySelector('.cf-h').value) || 0;
          var bmr = 10 * w + 6.25 * h - 5 * age + (g === 'm' ? 5 : -161);
          var out = '<div style="background:var(--surface-2);border:1px solid var(--line);border-radius:var(--radius);padding:.8rem 1rem;margin-top:.4rem"><strong>' + tr('label.bmr') + ' ' + Math.round(bmr) + ' ' + tr('label.kcalDay') + '</strong>';
          if (f.getAttribute('data-kind') === 'mifflin') {
            var act = parseFloat(f.querySelector('.cf-act').value) || 1.55;
            var tdee = bmr * act;
            out += '<br /><span style="font-size:.9rem">' + tr('member.tdeeMaintenance') + ' ' + '<strong>' + Math.round(tdee) + ' ' + tr('label.kcalDay') + '</strong>' + ' ' + tr('member.fatLoss') + ' ' + '<strong>' + Math.round(tdee - 500) + '</strong>' + ' ' + tr('member.muscleGain') + ' ' + '<strong>' + Math.round(tdee + 300) + '</strong></span>';
          }
          out += '<br /><span style="font-size:.85rem;color:var(--ink-3)">' + tr('member.savedToResults') + '</span></div>';
          var isMifflin = f.getAttribute('data-kind') === 'mifflin';
          var resultValue = isMifflin ? Math.round(bmr * (parseFloat(f.querySelector('.cf-act').value) || 1.55)) : Math.round(bmr);
          saveMemberTestResult(isMifflin ? tr('member.mifflinTdee') : tr('label.bmr'), arNum(resultValue) + ' ' + tr('label.kcal'), '');
          showTestResult('.cf-out', out);
        });
      });
      var wf = document.getElementById('wc-form');
      bindOnce(wf, 'submit', function (e) {
        e.preventDefault();
        var w = parseFloat(document.getElementById('wc-w').value) || 0;
        var extra = parseFloat(document.getElementById('wc-a').value) || 0;
        var total = Math.round(w * 35 + extra);
        saveMemberTestResult(tr('member.waterTarget'), (total / 1000).toFixed(2) + ' ' + tr('member.litersPerDay'), tr('memberUi.kgBodyWeight', { count: w }));
        var waterMember = currentMember();
        normalizeMember(waterMember);
        waterMember.tracking.waterGoalMl = total;
        showTestResult('#wc-out', '<div style="background:var(--surface-2);border:1px solid var(--line);border-radius:var(--radius);padding:.8rem 1rem;margin-top:.4rem"><strong>' + tr('label.yourDailyTarget') + ' ' + arNum(total) + ' ' + tr('label.mlOpen') + (total / 1000).toFixed(2) + ' ' + tr('label.lClose') + '</strong><br /><span style="font-size:.85rem;color:var(--ink-3)">' + tr('member.waterGoalSet') + '</span></div>');
      });
      var bookForm = document.getElementById('book-form');
      bindOnce(bookForm, 'submit', function (e) {
        e.preventDefault();
        var payload = {
          session: document.getElementById('book-session').value,
          date: document.getElementById('book-date').value,
          time: document.getElementById('book-time').value,
          note: document.getElementById('book-note').value.trim()
        };
        if (!payload.date) { toast(tr('member.pickSessionDate')); return; }
        API.post('/api/sessions/mine', payload).then(function () {
          toast(tr('memberUi.atTime', { what: tr('member.sessionBookedFor', { date: fmtDate(payload.date) }), when: payload.time }));
          // read the list back from the server so his own page shows the booking
          return API.get('/api/sessions/mine').then(function (data) {
            window.MY_SESSIONS = { rows: data.rows || [], canMove: !!data.canMove };
            renderMember();
          });
        }).catch(function (err) { toast(err && err.message ? err.message : tr('member.sessionNotBooked')); });
      });
      var scanForm = document.getElementById('scan-form');
      bindOnce(scanForm, 'submit', function (e) {
        e.preventDefault();
        var scanName = document.getElementById('scan-name').value.trim();
        if (!scanName) { toast(tr('member.typeWhatYouAte')); return; }
        var scanKcal = parseFloat(document.getElementById('scan-kcal').value) || 0;
        var scanMember = currentMember();
        normalizeMember(scanMember);
        scanMember.foodJournal.push({
          n: scanName, meal: 'Logged meal',
          kcal: scanKcal,
          p: parseFloat(document.getElementById('scan-p').value) || 0,
          c: parseFloat(document.getElementById('scan-c').value) || 0,
          f: parseFloat(document.getElementById('scan-f').value) || 0,
          date: todayStr(), note: tr('member.loggedFromPhoto')
        });
        toast(tr('label.savedToTodaySDiet'));
        S.memberPage = 'diet';
        renderMember();
      });
      var coop = document.getElementById('coop-form');
      bindOnce(coop, 'submit', function (e) {
        e.preventDefault();
        var d = parseFloat(document.getElementById('coop-d').value) || 0;
        var vo2 = (d - 504.9) / 44.73;
        saveMemberTestResult(tr('member.cooperTest'), Math.round(d) + ' m', vo2.toFixed(1) + ' ' + tr('label.mlPerKgPerMin'));
        showTestResult('#coop-out', '<div style="background:var(--surface-2);border:1px solid var(--line);border-radius:var(--radius);padding:.8rem 1rem;margin-top:.4rem"><strong>' + tr('memberEndurance.vo2') + ' ' + vo2.toFixed(1) + ' ' + tr('label.mlPerKgPerMin') + '</strong><br /><span style="font-size:.85rem;color:var(--ink-3)">' + tr('member.savedToResults') + '</span></div>');
      });
      bindMemberFormsOnce();
      document.querySelectorAll('[data-act-m]').forEach(function (button) {
        // A partial redraw calls this binder again, so a button that already has
        // its listener must not get a second one: one click would run the action
        // twice, which is how an exercise got added twice.
        if (button.getAttribute('data-bound-m')) return;
        button.setAttribute('data-bound-m', '1');
        button.addEventListener('click', function () {
          var action = button.getAttribute('data-act-m');
          var member = currentMember();
          if (!member) return;
          normalizeMember(member);
          var recordIdx = button.getAttribute('data-i') == null ? null : Number(button.getAttribute('data-i'));
          function deleteMemberRecord(records, label) {
            var record = records[recordIdx];
            if (!record) return;
            confirmDelete(label, record.n || record.name || label, function () {
              var currentIdx = records.indexOf(record);
              if (currentIdx > -1) records.splice(currentIdx, 1);
              // Deleting the last exercise leaves nothing to rest from, so the
              // clock goes with it instead of sitting frozen on an empty screen.
              if (records === member.tracking.workoutSession && !records.length) {
                stopRestTicker();
                var clearedTimer = restTimerState();
                clearedTimer.running = false;
                clearedTimer.paused = false;
                clearedTimer.remaining = null;
              }
              persistLocalChange();
              toast(tr('memberUi.deleted', { name: label }));
              renderMember();
            });
          }
          if (action === 'profile-edit') memberProfileEditor();
          else if (action === 'goal-add') memberGoalEditor(null);
          else if (action === 'goal-edit') memberGoalEditor(recordIdx);
          else if (action === 'goal-delete') deleteMemberRecord(member.goals, tr('label.goal'));
          else if (action === 'food-edit') memberFoodEditor(recordIdx);
          else if (action === 'food-delete') deleteMemberRecord(member.foodJournal, tr('common.foodEntry'));
          else if (action === 'session-exercise-add') memberSessionExerciseEditor(null);
          else if (action === 'session-exercise-edit') memberSessionExerciseEditor(recordIdx);
          else if (action === 'session-exercise-delete') deleteMemberRecord(member.tracking.workoutSession, tr('label.exercise'));
          else if (action === 'ex-done') {
            var exercise = member.tracking.workoutSession[recordIdx];
            if (exercise) {
              exercise.done = !exercise.done;
              toast(exercise.done ? tr('member.exerciseDone') : tr('member.exerciseReopened'));
              renderMember();
              // "Auto-start rest timer" now means what it says.
              if (exercise.done && !(member.clientSettings && member.clientSettings.autoRestTimer === false)) startRestTimer();
            }
          }
          else if (action === 'rest-start') { startRestTimer(); toast(tr('member.restStarted')); }
          else if (action === 'rest-pause') { pauseRestTimer(); }
          else if (action === 'rest-plus') {
            var bump = restTimerState();
            bump.remaining = (bump.remaining == null ? restSecondsFor(member) : bump.remaining) + 15;
            if (bump.running) bump.endsAt += 15000;
            paintRestClock();
          }
          else if (action === 'rest-reset') { resetRestTimer(); }
          else if (action === 'finish-wo') {
            if (member.tracking.sessionClosedOn === todayStr()) {
              toast(tr('label.youAlreadyFinishedTodaySSessionItIsClosed'));
              return;
            }
            // A session with no exercises is not a workout to finish. The button
            // is not drawn for it, and this is the same rule one layer down.
            if (!member.tracking.workoutSession.length) {
              toast(tr('member.noWorkoutToFinish'));
              return;
            }
            var doneCount = member.tracking.workoutSession.filter(function (exercise) { return exercise.done; }).length;
            member.workoutHistory = member.workoutHistory || [];
            var sessionLines = member.tracking.workoutSession.map(function (exercise) {
              return exercise.name + ' ' + exercise.sets + '×' + exercise.reps + (exercise.load ? ' @ ' + exercise.load : '') + (exercise.done ? ' done' : ' ' + tr('label.notDone'));
            });
            member.workoutHistory.push({
              date: todayStr(),
              n: member.lw ? member.lw.plan : 'Workout',
              exercises: tr('memberUi.exercisesDoneOf', { done: doneCount, total: member.tracking.workoutSession.length }),
              detail: sessionLines.join('; ')
            });
            var assignedProgram = PROGRAMS.filter(function (program) { return member.lw && program.n === member.lw.plan; })[0];
            if (assignedProgram) {
              var currentProgress = member.tracking.programProgress[assignedProgram.n] || 0;
              member.tracking.programProgress[assignedProgram.n] = Math.min(100, currentProgress + 5);
            }
            member.tracking.sessionClosedOn = todayStr();
            toast(tr('member.workoutFinished'));
            renderMember();
            memberAchievement();
          }
          else if (action === 'program-progress-edit') {
            var program = PROGRAMS[recordIdx];
            if (program) openEntityEditor({
              title: tr('member.editProgramProgress'),
              saveLabel: tr('member.saveProgress'),
              fields: [{ name: 'progress', label: tr('member.progressPercent'), type: 'number', required: true, value: member.tracking.programProgress[program.n] || 0 }],
              onSave: function (values) {
                member.tracking.programProgress[program.n] = Math.max(0, Math.min(100, Number(values.progress) || 0));
                persistLocalChange();
                toast(tr('member.programProgressSaved'));
                renderMember();
              }
            });
          }
          else if (action === 'custom-workout-open') {
            var workout = member.tracking.customWorkouts[recordIdx];
            if (workout) openEntityDetail({
              title: workout.n,
              description: countLabel(workout.exercises.length, 'exercise') + ' · ' + fmtDate(workout.date),
              rows: workout.exercises.map(function (exercise, exerciseIdx) {
                return [(exerciseIdx + 1) + '. ' + exercise.name, exercise.sets + ' × ' + exercise.reps];
              }),
              actions: [{ label: tr('member.editWorkout'), primary: true, onClick: function () { memberCustomWorkoutEditor(recordIdx); } }]
            });
          }
          else if (action === 'custom-workout-edit') memberCustomWorkoutEditor(recordIdx);
          else if (action === 'custom-workout-delete') deleteMemberRecord(member.tracking.customWorkouts, tr('member.customWorkout'));
          else if (action === 'b-add') {
            var builderRow = button.closest('.kv');
            var sets = Number(builderRow.querySelector('.b-sets').value);
            var reps = Number(builderRow.querySelector('.b-reps').value);
            builderSession = member.tracking.builderSession || (member.tracking.builderSession = []);
            builderSession.push({ name: button.getAttribute('data-n'), sets: sets, reps: reps, load: '', done: false });
            var builderOutput = document.getElementById('builder-out');
            if (builderOutput) builderOutput.innerHTML = builderSessionHtml();
            bindMemberPage();
            persistLocalChange();
            toast(tr('member.exerciseAdded'));
          }
          else if (action === 'b-edit') memberBuilderExerciseEditor(recordIdx);
          else if (action === 'b-delete') {
            confirmDelete(tr('label.exercise'), builderSession[recordIdx] ? builderSession[recordIdx].name : tr('label.exercise'), function () {
              builderSession.splice(recordIdx, 1);
              renderMember();
            });
          }
          else if (action === 'b-up' && recordIdx > 0) {
            var movingUp = builderSession.splice(recordIdx, 1)[0];
            builderSession.splice(recordIdx - 1, 0, movingUp);
            renderMember();
          }
          else if (action === 'b-down' && recordIdx < builderSession.length - 1) {
            var movingDown = builderSession.splice(recordIdx, 1)[0];
            builderSession.splice(recordIdx + 1, 0, movingDown);
            renderMember();
          }
          else if (action === 'b-clear') {
            confirmDelete(tr('label.session'), tr('member.builderSession'), function () {
              builderSession.length = 0;
              renderMember();
            }, tr('member.builderWillClear'));
          }
          else if (action === 'b-save') {
            if (!builderSession.length) { toast(tr('member.addOneExercise')); return; }
            openEntityEditor({
              title: tr('member.saveCustomWorkout'),
              saveLabel: tr('member.saveWorkout'),
              fields: [{ name: 'name', label: tr('member.workoutName'), required: true, value: tr('member.myWorkout') + ' ' + fmtDate(todayStr()) }],
              onSave: function (values) {
                member.tracking.customWorkouts.push({
                  n: values.name,
                  date: todayStr(),
                  exercises: JSON.parse(JSON.stringify(builderSession))
                });
                builderSession.length = 0;
                persistLocalChange();
                toast(tr('member.workoutSaved'));
                S.memberPage = tr('count.programs');
                renderMember();
              }
            });
          }
          else if (action === 'recipe-open') {
            var recipe = RECIPES[recordIdx];
            if (recipe) openEntityDetail({
              title: recipe.n,
              description: recipe.cat + ' · ' + recipe.min + ' ' + tr('member.minDot') + ' ' + (recipe.source || tr('label.yours')),
              rows: [
                [tr('label.calories'), recipe.kcal + ' ' + tr('label.kcal')],
                [tr('label.protein'), recipe.p + 'g'],
                [tr('label.carbs'), recipe.c + 'g'],
                [tr('label.fat'), recipe.f + 'g'],
                [tr('clientRecord.dietTags'), (recipe.dietTags || []).join(', ') || '-']
              ],
              body: '<h3 style="margin:.8rem 0 .4rem">' + tr('nav.ingredients') + '</h3><p class="detail-copy">' +
                esc((recipe.ing || []).join('\n')).replace(/\n/g, '<br />') + '</p>' +
                '<h3 style="margin:.8rem 0 .4rem">' + tr('label.instructions') + '</h3><p class="detail-copy">' +
                esc(recipe.instructions || tr('member.noInstructions')).replace(/\n/g, '<br />') + '</p>',
              actions: [{
                label: tr('member.addToToday'),
                primary: true,
                onClick: function () {
                  member.foodJournal.push({ n: recipe.n, meal: 'Logged meal', kcal: recipe.kcal, p: recipe.p, c: recipe.c, f: recipe.f, date: todayStr(), note: '' });
                  persistLocalChange();
                  toast(tr('memberUi.addedToTodayDiet', { name: recipe.n }));
                  renderMember();
                }
              }]
            });
          }
          else if (action === 'recipe-favorite') {
            var recipeName = button.getAttribute('data-n');
            var favoriteIdx = member.tracking.favoriteRecipes.indexOf(recipeName);
            if (favoriteIdx > -1) member.tracking.favoriteRecipes.splice(favoriteIdx, 1);
            else member.tracking.favoriteRecipes.push(recipeName);
            toast(favoriteIdx > -1 ? tr('member.removedFromFavorites') : tr('member.addedToFavorites'));
            renderMember();
          }
          else if (action === 'recipe-add') {
            var selectedRecipe = RECIPES.filter(function (candidate) { return candidate.n === button.getAttribute('data-n'); })[0];
            if (selectedRecipe) {
              member.foodJournal.push({ n: selectedRecipe.n, meal: 'Logged meal', kcal: selectedRecipe.kcal, p: selectedRecipe.p, c: selectedRecipe.c, f: selectedRecipe.f, date: todayStr(), note: '' });
              toast(selectedRecipe.n + ' ' + tr('label.addedToTodaySDietYouCanEditItFromHomeOrDiet'));
              renderMember();
            }
          }
          else if (action === 'play-vid') {
            var videoExercise = EXERCISES_LIB[recordIdx];
            if (videoExercise) openEntityDetail({
              title: videoExercise.n,
              description: (sentLabel(videoExercise, 'muscle') || vocab(videoExercise.muscle)) + ' · ' + vocab(videoExercise.equipment) + ' · ' + (sentLabel(videoExercise, 'difficulty') || vocab(videoExercise.difficulty)),
              rows: [[tr('label.category'), videoExercise.cat], [tr('label.source'), videoExercise.src || 'ZF Coaching']],
              body: '<h3 style="margin:.8rem 0 .4rem">' + tr('label.instructions') + '</h3><p class="detail-copy">' +
                esc(videoExercise.steps || tr('member.noInstructions')).replace(/\n/g, '<br />') + '</p>' +
                (videoExercise.video ? '<p style="margin-top:.8rem"><a class="btn primary" href="' + esc(videoExercise.video) + '" target="_blank" rel="noopener">' + tr('member.watchVideo') + '</a></p>' : '')
            });
          }
          else if (action === 'plan-ask') {
            var mealPlan = MEALPLANS[recordIdx];
            if (mealPlan) {
              member.tracking.mealPlanRequest = mealPlan.n;
              persistLocalChange();
              toast(tr('member.switchRequestSaved', { detail: mealPlan.n }));
              renderMember();
            }
          }
          else if (action === 'measurement-add') memberMeasurementEditor(null);
          else if (action === 'measurement-edit') memberMeasurementEditor(recordIdx);
          else if (action === 'measurement-delete') deleteMemberRecord(member.tracking.measurements, tr('label.measurement'));
          else if (action === 'photo-add') memberPhotoEditor(null);
          else if (action === 'photo-edit') memberPhotoEditor(recordIdx);
          else if (action === 'photo-delete') {
            deleteMemberRecord(member.progressPhotos, tr('memberPhotoEditor.progressPhoto'));
            if (member.tracking.physique) member.tracking.physique.photos = member.progressPhotos;
          }
          else if (action === 'physique-upload') memberPhotoEditor(null);
          else if (action === 'physique-edit') {
            openEntityEditor({
              title: tr('member.editPhysiqueEstimates'),
              saveLabel: tr('member.saveEstimates'),
              fields: [
                { name: 'bodyFat', label: tr('member.bodyFatEstimate'), required: true, value: member.tracking.physique.bodyFat },
                { name: 'muscleTrend', label: tr('member.muscleMassTrend'), value: member.tracking.physique.muscleTrend },
                { name: 'posture', label: tr('member.postureScore'), value: member.tracking.physique.posture }
              ],
              onSave: function (values) {
                member.tracking.physique.bodyFat = values.bodyFat;
                member.tracking.physique.muscleTrend = values.muscleTrend;
                member.tracking.physique.posture = values.posture;
                persistLocalChange();
                toast(tr('member.estimatesSaved'));
                renderMember();
              }
            });
          }
          else if (action === 'alternative-add') memberAlternativeEditor(null);
          else if (action === 'alternative-edit') memberAlternativeEditor(recordIdx);
          else if (action === 'alternative-delete') {
            var alternative = member.tracking.foodAlternatives[recordIdx];
            if (alternative) confirmDelete(tr('member.foodAlternative'), alternative.from + ' → ' + alternative.to, function () {
              var currentIdx = member.tracking.foodAlternatives.indexOf(alternative);
              if (currentIdx > -1) member.tracking.foodAlternatives.splice(currentIdx, 1);
              toast(tr('member.foodAlternativeDeleted'));
              renderMember();
            });
          }
          else if (action === 'session-move') sessionMoveModal(button.getAttribute('data-id'));
          else if (action === 'workout-settings-save') {
            var wsRest = Number((document.getElementById('ws-rest') || {}).value) || 90;
            var wsReminders = !!((document.getElementById('ws-reminders') || {}).checked);
            var wsAuto = !!((document.getElementById('ws-autorest') || {}).checked);
            API.patch('/api/me', { clientSettings: { workoutRestSeconds: wsRest, workoutReminders: wsReminders, autoRestTimer: wsAuto } })
              .then(function (saved) {
                if (saved && saved.member) window.MEMBER = saved.member;
                toast(tr('member.workoutSettingsSaved'));
                renderMember();
              }, function (err) { toast(err && err.message ? err.message : tr('member.workoutSettingsNotSaved')); });
          }
          else if (action === 'workout-comment-save') {
            var wcText = ((document.getElementById('wc-text') || {}).value || '').trim();
            if (!wcText) { toast(tr('member.writeSomethingFirst')); return; }
            API.post('/api/me/messages', { body: wcText, topic: 'workout' }).then(function (saved) {
              member.messages = (member.messages || []).concat([saved]);
              toast(tr('member.commentSent'));
              renderMember();
            }, function (err) { toast(err && err.message ? err.message : tr('member.commentNotSent')); });
          }
          else if (action === 'custom-workout-add') {
            var cwName = prompt(tr('member.whatAreYouAdding'), tr('member.myOwnSession'));
            if (!cwName) return;
            API.post('/api/me/workoutCalendar', { n: cwName, date: todayStr(), status: tr('label.planned') }).then(function (saved) {
              member.workoutCalendar = (member.workoutCalendar || []).concat([saved]);
              toast(tr('member.addedToCalendar'));
              renderMember();
            }, function (err) { toast(err && err.message ? err.message : tr('member.notAdded')); });
          }
          else if (action === 'weight-edit') memberWeightEditor(recordIdx);
          else if (action === 'weight-delete') {
            var weightEntry = member.tracking.weightLog[recordIdx];
            if (weightEntry) confirmDelete(tr('member.weightEntry'), weightEntry.kg + ' ' + tr('label.kgComma') + ' ' + fmtDate(weightEntry.date), function () {
              var currentIdx = member.tracking.weightLog.indexOf(weightEntry);
              if (currentIdx > -1) member.tracking.weightLog.splice(currentIdx, 1);
              syncMemberWeightMetric(member);
              toast(tr('member.weightEntryDeleted'));
              renderMember();
            });
          }
          else if (action === 'weight-goal-edit') {
            openEntityEditor({
              title: tr('member.editWeightGoal'),
              saveLabel: tr('member.saveGoal'),
              fields: [{ name: tr('label.goal'), label: tr('member.goalWeightKg'), type: 'number', required: true, value: member.tracking.weightGoalKg }],
              onSave: function (values) {
                member.tracking.weightGoalKg = Number(values.goal) || member.tracking.weightGoalKg;
                toast(tr('member.weightGoalSaved'));
                renderMember();
              }
            });
          }
          else if (action === 'water') {
            var addedMl = parseInt(button.getAttribute('data-ml'), 10) || 0;
            member.tracking.waterMl = todayWaterMl(member) + addedMl;
            var todayWater = member.tracking.waterLog.filter(function (entry) { return entry.date === todayStr(); })[0];
            if (todayWater) todayWater.ml = member.tracking.waterMl;
            else member.tracking.waterLog.push({ date: todayStr(), ml: member.tracking.waterMl });
            S.waterMl = member.tracking.waterMl;
            renderMember();
          }
          else if (action === 'water-custom') {
            openEntityEditor({
              title: tr('member.addWater'),
              saveLabel: tr('member.addWater'),
              fields: [{ name: tr('label.ml'), label: tr('member.amountMl'), type: 'number', required: true, value: 250 }],
              onSave: function (values) {
                member.tracking.waterMl = todayWaterMl(member) + (Number(values.ml) || 0);
                var todayEntry = member.tracking.waterLog.filter(function (entry) { return entry.date === todayStr(); })[0];
                if (todayEntry) todayEntry.ml = member.tracking.waterMl;
                else member.tracking.waterLog.push({ date: todayStr(), ml: member.tracking.waterMl });
                S.waterMl = member.tracking.waterMl;
                renderMember();
              }
            });
          }
          else if (action === 'water-goal-edit') {
            openEntityEditor({
              title: tr('member.editWaterGoal'),
              saveLabel: tr('member.saveGoal'),
              fields: [{ name: tr('label.goal'), label: tr('member.dailyGoalMl'), type: 'number', required: true, value: member.tracking.waterGoalMl }],
              onSave: function (values) {
                member.tracking.waterGoalMl = Number(values.goal) || member.tracking.waterGoalMl;
                persistLocalChange();
                toast(tr('member.waterGoalSaved'));
                renderMember();
              }
            });
          }
          else if (action === 'water-reset') {
            confirmDelete(tr('member.waterLog'), tr('label.todaySWater'), function () {
              member.tracking.waterMl = 0;
              var todayEntry = member.tracking.waterLog.filter(function (entry) { return entry.date === todayStr(); })[0];
              if (todayEntry) todayEntry.ml = 0;
              S.waterMl = 0;
              renderMember();
            }, tr('label.todaySWaterTotalWillReturnToZero'));
          }
          else if (action === 'water-entry-edit') {
            var waterEntry = member.tracking.waterLog[recordIdx];
            if (waterEntry) openEntityEditor({
              title: tr('member.editWaterEntry'),
              saveLabel: tr('common.saveChanges'),
              fields: [
                { name: 'date', label: tr('label.date'), type: 'date', required: true, value: waterEntry.date },
                { name: tr('label.ml'), label: tr('member.waterMl'), type: 'number', required: true, value: waterEntry.ml }
              ],
              onSave: function (values) {
                waterEntry.date = values.date;
                waterEntry.ml = Number(values.ml) || 0;
                if (waterEntry.date === todayStr()) member.tracking.waterMl = waterEntry.ml;
                S.waterMl = member.tracking.waterMl;
                persistLocalChange();
                toast(tr('member.waterEntrySaved'));
                renderMember();
              }
            });
          }
          else if (action === 'water-entry-delete') {
            var deletingWater = member.tracking.waterLog[recordIdx];
            if (deletingWater) confirmDelete(tr('member.waterEntry'), deletingWater.ml + ' ' + tr('label.mlComma') + ' ' + fmtDate(deletingWater.date), function () {
              var currentIdx = member.tracking.waterLog.indexOf(deletingWater);
              if (currentIdx > -1) member.tracking.waterLog.splice(currentIdx, 1);
              if (deletingWater.date === todayStr()) member.tracking.waterMl = 0;
              S.waterMl = member.tracking.waterMl;
              persistLocalChange();
              toast(tr('member.waterEntryDeleted'));
              renderMember();
            });
          }
          else if (action === 'sleep-add') memberSleepEditor(null);
          else if (action === 'sleep-edit') memberSleepEditor(recordIdx);
          else if (action === 'sleep-delete') {
            var sleepEntry = member.tracking.sleepLog[recordIdx];
            if (sleepEntry) confirmDelete(tr('member.sleepEntry'), fmtDate(sleepEntry.date), function () {
              var currentIdx = member.tracking.sleepLog.indexOf(sleepEntry);
              if (currentIdx > -1) member.tracking.sleepLog.splice(currentIdx, 1);
              persistLocalChange();
              toast(tr('member.sleepEntryDeleted'));
              renderMember();
            });
          }
          else if (action === 'activity-add') memberActivityEditor(null);
          else if (action === 'activity-edit') memberActivityEditor(recordIdx);
          else if (action === 'activity-delete') {
            var activityEntry = member.tracking.activityLog[recordIdx];
            if (activityEntry) confirmDelete(tr('member.activityEntry'), fmtDate(activityEntry.date), function () {
              var currentIdx = member.tracking.activityLog.indexOf(activityEntry);
              if (currentIdx > -1) member.tracking.activityLog.splice(currentIdx, 1);
              persistLocalChange();
              toast(tr('member.activityEntryDeleted'));
              renderMember();
            });
          }
          else if (action === 'activity-goal-edit') {
            openEntityEditor({
              title: tr('member.editStepGoal'),
              saveLabel: tr('member.saveGoal'),
              fields: [{ name: tr('label.goal'), label: tr('member.dailyStepGoal'), type: 'number', required: true, value: member.tracking.activityGoalSteps }],
              onSave: function (values) {
                member.tracking.activityGoalSteps = Number(values.goal) || member.tracking.activityGoalSteps;
                persistLocalChange();
                toast(tr('member.stepGoalSaved'));
                renderMember();
              }
            });
          }
          else if (action === 'test-result-edit') memberTestResultEditor(recordIdx);
          else if (action === 'test-result-delete') deleteMemberRecord(member.tracking.testResults, tr('member.savedResult'));
          else if (action === 'mob-save') {
            document.querySelectorAll('.mob-seg').forEach(function (segment) {
              var selected = segment.querySelector('button.on');
              if (selected) member.tracking.mobilityResults[segment.getAttribute('data-mobility-item')] = selected.textContent.trim();
            });
            persistLocalChange();
            toast(tr('member.mobilitySaved'));
            renderMember();
          }
          else if (action === 'welcome-done') {
            // The client says he has sent the welcome form: that is a record, so
            // his coach's list stops showing him as pending on a guess.
            member.forms.welcome = tr('label.done');
            member.forms.welcomeDoneAt = todayStr();
            API.patch('/api/me', { forms: { welcome: tr('label.done'), initial: member.forms.initial, initialAnswers: member.forms.initialAnswers, welcomeDoneAt: member.forms.welcomeDoneAt, welcomeSentAt: member.forms.welcomeSentAt || null } })
              .then(function () { toast(tr('member.coachSeesItIn')); renderMember(); })
              .catch(function (err) { toast(err && err.message ? err.message : tr('member.couldNotSave')); });
          }
          else if (action === 'initial-again') {
            var initialSlot = document.getElementById('initial-form-slot');
            if (initialSlot) {
              initialSlot.innerHTML = '<div style="margin-top:.9rem">' +
                memberFormCards(tr('member.initialForm'), 'initial-form', tr('member.saveInitialForm'), member.forms.initialAnswers || {}) + '</div>';
              bindMemberPage();
            }
          }
          else if (action === 'checkin-edit') {
            var checkinEntry = member.forms.checkins[recordIdx];
            var checkinSlot = document.getElementById('checkin-form-slot');
            if (checkinEntry && checkinSlot) {
              checkinSlot.innerHTML = memberFormCards(tr('member.weeklyCheckin'), 'checkin-form', tr('member.saveWeeklyCheckin'), checkinEntry.answers || {});
              var form = document.getElementById('checkin-form');
              if (form) form.setAttribute('data-edit-idx', String(recordIdx));
              bindMemberPage();
              checkinSlot.scrollIntoView({ behavior: 'smooth', block: 'start' });
            }
          }
          else if (action === 'checkin-delete') {
            var deletingCheckin = member.forms.checkins[recordIdx];
            if (deletingCheckin) confirmDelete(tr('member.weeklyCheckin'), fmtDate(deletingCheckin.date), function () {
              var currentIdx = member.forms.checkins.indexOf(deletingCheckin);
              if (currentIdx > -1) member.forms.checkins.splice(currentIdx, 1);
              member.forms.checkin = member.forms.checkins.length
                ? member.forms.checkins[member.forms.checkins.length - 1].date : null;
              member.quizDate = member.forms.checkin;
              persistLocalChange();
              toast(tr('member.weeklyCheckinDeleted'));
              renderMember();
            });
          }
          else if (action === 'course-lesson-toggle') {
            var course = COURSES[recordIdx];
            var lessonIdx = Number(button.getAttribute('data-lesson'));
            if (course && course.lessons[lessonIdx]) {
              member.tracking.courseProgress[course.n] = member.tracking.courseProgress[course.n] || {};
              var lesson = course.lessons[lessonIdx];
              member.tracking.courseProgress[course.n][lesson] = !member.tracking.courseProgress[course.n][lesson];
              toast(member.tracking.courseProgress[course.n][lesson] ? tr('member.lessonDone') : tr('member.lessonReopened'));
              renderMember();
            }
          }
        });
      });
      document.querySelectorAll('.mob-seg button').forEach(function (b) {
        b.addEventListener('click', function () {
          var seg = b.closest('.seg'); seg.querySelectorAll('button').forEach(function (x) { x.classList.remove('on'); }); b.classList.add('on');
        });
      });
    }
