// Check-ins, courses and the member screens that read them.
    // Every check-in that came in, today's first, with what he did about it.

    function courseModal(editIdx) {
      var existing = editIdx == null ? null : COURSES[editIdx];
      openModal(modalHead(existing ? tr('course.edit') : tr('course.add')) +
      '<form id="course-form" style="display:grid;gap:.85rem">' +
        '<div><label class="field">' + tr('course.title') + '</label><input class="input" id="course-name" required placeholder="' + tr('course.titleHint') + '" value="' + (existing ? esc(existing.n) : '') + '" /></div>' +
        '<div><label class="field">' + tr('label.description') + '</label><textarea class="input" id="course-desc" rows="3" placeholder="' + tr('course.whatLearn') + '">' + (existing ? esc(existing.desc) : '') + '</textarea></div>' +
        '<div><label class="field">' + tr('course.lessons') + '</label><textarea class="input" id="course-lessons" rows="5" placeholder="' + tr('course.lessonsHint') + '">' + (existing ? esc(existing.lessons.join('\n')) : '') + '</textarea></div>' +
        '<label style="display:flex;gap:.5rem;align-items:center;font-size:.9rem;cursor:pointer"><input type="checkbox" id="course-visible"' + (!existing || existing.visible ? ' checked' : '') + ' /> ' + tr('course.visible') + '</label>' +
        '<button class="btn primary" type="submit">' + (existing ? tr('course.save') : tr('course.addAction')) + '</button></form>');
      document.getElementById('course-form').addEventListener('submit', function (e) {
        e.preventDefault();
        var record = {
          n: document.getElementById('course-name').value.trim(),
          desc: document.getElementById('course-desc').value.trim(),
          lessons: document.getElementById('course-lessons').value.split(/\n/).map(function (s) { return s.trim(); }).filter(Boolean),
          visible: document.getElementById('course-visible').checked
        };
        if (existing) Object.keys(record).forEach(function (key) { existing[key] = record[key]; });
        else COURSES.unshift(record);
        closeModal(); renderAdmin(); toast(tr('course.saved', { name: record.n }));
        persistLocalChange();
      });
    }


    // A menu whose value is the stored word and whose option reads in the reader's
    // language: the select still hands back the English value it always did.
    function optionListLabelledHtml(values, current, labelFn) {
      return (values || []).map(function (value) {
        return '<option value="' + esc(value) + '"' + (value === current ? ' selected' : '') + '>' + esc(labelFn(value)) + '</option>';
      }).join('');
    }
    // A booking keeps its state, its place and its length in English; the screen
    // reads them in the reader's language.
    var SESSION_STATUS_KEYS = { 'Booked': 'label.booked', 'Completed': 'label.completed', 'Canceled': 'label.canceled', 'No-show': 'label.noShow' };
    function sessionStatusLabel(value) { return SESSION_STATUS_KEYS[value] ? tr(SESSION_STATUS_KEYS[value]) : value; }
    var SESSION_LOCATION_KEYS = { 'In-person': 'label.inPerson', 'Phone': 'label.phone', 'Video': 'label.video', 'Online': 'label.online' };
    function sessionLocationLabel(value) { return SESSION_LOCATION_KEYS[value] ? tr(SESSION_LOCATION_KEYS[value]) : value; }
    function sessionFormatLabel(value) { return value === 'Group' ? tr('session.formatGroup') : value; }
    // A package length is stored in English and read in the reader's language.
    // A session type's name can already carry its length ("Nutrition Consultation
    // — 45 min"), and the card also prints the length on its own line. Adding it
    // again read "45 min 45 min", so the length is translated where it already is
    // and only appended when the name does not have it.
    function sessionTypeLabel(name, duration) {
      var text = String(name || '');
      var length = String(duration || '');
      if (!length) return text;
      // A name that already carries a length in either language keeps it: the
      // calendar used to print "60 دقيقة 60 minutes" for one session.
      if (/\d+\s*(دقيقة|دقائق|min|mins|minute|minutes)/i.test(text)) return text;
      if (text.indexOf(length) !== -1) return text.split(length).join(durationLabel(length));
      return text + ' ' + durationLabel(length);
    }
    function blockedReasonLabel(value) { return !value || value === 'Unavailable' ? tr('pages.availability.unavailable') : value; }
    // A saved repeat reads "Weekly on Sun, 12 sessions"; the screen says the same
    // thing in Arabic without touching what is stored.
    function repeatSummaryLabel(stored) {
      if (!stored) return '';
      var text = String(stored);
      var frequency = text.indexOf('Every 2 weeks') === 0 ? tr('repeatSession.every2Weeks')
        : text.indexOf('Monthly') === 0 ? tr('repeatSession.monthlyAdverb') : tr('repeatSession.weeklyAdverb');
      var dayMatch = /on (Mon|Tue|Wed|Thu|Fri|Sat|Sun)/.exec(text);
      var untilMatch = /until (.+)$/.exec(text);
      var countMatch = /(\d+) sessions/.exec(text);
      var ending = untilMatch ? tr('repeatSession.until', { date: untilMatch[1] })
        : countMatch ? countLabel(countMatch[1], 'session') : '';
      return [frequency, dayMatch ? tr('repeatSession.onDay', { day: weekdayLabel(dayMatch[1]) }) : '', ending].filter(Boolean).join(' · ');
    }
    // "Trainer: You" and "Client: All" are stored filter values, not copy.
    function bookingFilterLabel(value) {
      if (value === 'Trainer: You') return tr('bookingFilter.trainerYou');
      if (value === 'Client: All') return tr('bookingFilter.clientAll');
      if (value.indexOf('Trainer: ') === 0) return tr('bookingFilter.trainerPrefix', { name: value.slice(9) });
      if (value.indexOf('Client: ') === 0) return tr('bookingFilter.clientPrefix', { name: value.slice(8) });
      return value;
    }
    function bookingViewLabel(value) {
      var map = { Week: 'bookingView.week', Day: 'bookingView.day', Month: 'bookingView.month' };
      return map[value] ? tr(map[value]) : value;
    }
    function shareValueLabel(value) {
      var map = { 'Private to owner': 'share.privateToOwner', 'Shared with org': 'share.sharedWithOrg' };
      return map[value] ? tr(map[value]) : value;
    }
    function paymentMethodLabel(value) {
      var map = { 'Bank account': 'paymentMethod.bank', 'InstaPay': 'paymentMethod.instapay', 'Vodafone Cash': 'paymentMethod.vodafone' };
      return map[value] ? tr(map[value]) : value;
    }
    // A booking schedule the app seeds keeps its stored name; the heading reads Arabic.
    function scheduleNameLabel(value) {
      var map = { 'Working hours': 'availability.workingHours' };
      return map[value] ? tr(map[value]) : value;
    }
    // A weekday is stored in English and read in the reader's language.
    var WEEKDAY_KEYS = {
      'Monday': 'pages.booking.mon', 'Tuesday': 'pages.booking.tue', 'Wednesday': 'pages.booking.wed',
      'Thursday': 'pages.booking.thu', 'Friday': 'pages.booking.fri', 'Saturday': 'pages.booking.sat',
      'Sunday': 'pages.booking.sun'
    };
    var WEEKDAY_SHORT_KEYS = { 'Mon': 'pages.booking.mon', 'Tue': 'pages.booking.tue', 'Wed': 'pages.booking.wed', 'Thu': 'pages.booking.thu', 'Fri': 'pages.booking.fri', 'Sat': 'pages.booking.sat', 'Sun': 'pages.booking.sun' };
    function weekdayLabel(value) { return WEEKDAY_KEYS[value] || WEEKDAY_SHORT_KEYS[value] ? tr(WEEKDAY_KEYS[value] || WEEKDAY_SHORT_KEYS[value]) : value; }
    // A list that is a table of its own carries its own place and switch, but only
    // when the server sends them: a control that saves nothing is worse than no
    // control at all, so a row without a position gets none.
    function listRowControls(kind, index, rows, row) {
      if (!row || row.position === undefined) return '';
      return '<div style="display:flex;gap:.4rem;align-items:center;margin-top:.55rem;flex-wrap:wrap">' +
        '<button class="btn ghost sm" data-act="' + kind + '-move" data-i="' + index + '" data-d="-1"' + (index === 0 ? ' disabled' : '') + ' aria-label="' + tr('lists.moveUp') + '">↑</button>' +
        '<button class="btn ghost sm" data-act="' + kind + '-move" data-i="' + index + '" data-d="1"' + (index === rows.length - 1 ? ' disabled' : '') + ' aria-label="' + tr('lists.moveDown') + '">↓</button>' +
        '<button class="btn ghost sm" data-act="' + kind + '-active" data-i="' + index + '">' + (row.active === false ? tr('lists.turnOn') : tr('lists.turnOff')) + '</button>' +
        (row.active === false ? '<span class="badge grey">' + tr('lists.off') + '</span>' : '') +
        '</div>';
    }
    // Moving swaps a row with its neighbour and saves both places. Switching one off
    // leaves the row where it is, so the bookings and clients that name it keep it.
    function moveListRowBy(rows, index, delta) {
      var target = index + delta;
      if (!rows || target < 0 || target >= rows.length) return;
      var moving = rows[index];
      var other = rows[target];
      var movingPlace = moving.position == null ? index : moving.position;
      var otherPlace = other.position == null ? target : other.position;
      moving.position = otherPlace;
      other.position = movingPlace;
      rows[index] = other;
      rows[target] = moving;
      flushChanges().then(function () { renderAdmin(); }, apiErrorToast);
    }
    function toggleListRowActive(rows, index) {
      var row = rows[index];
      if (!row) return;
      var turningOn = row.active === false;
      row.active = turningOn;
      flushChanges().then(function () {
        toast(turningOn ? tr('lists.turnedOn', { name: row.n }) : tr('lists.turnedOff', { name: row.n }));
        renderAdmin();
      }, apiErrorToast);
    }

    // The onboarding cards and the product-update notes ship with English words
    // in the database. Each stored title maps to its Arabic label; a card the
    // coach writes himself keeps his own words.
    var SEED_CARD_LABELS = {
      'Onboarding Forms': ['seedUi.onbFormsTitle', 'seedUi.onbFormsDesc', 'seedUi.onbFormsMeta'],
      'Onboarding Messages': ['seedUi.onbMessagesTitle', 'seedUi.onbMessagesDesc', 'seedUi.onbMessagesMeta'],
      'Assignments': ['seedUi.onbAssignTitle', 'seedUi.onbAssignDesc', 'seedUi.notSet'],
      'Recipe Book': ['seedUi.onbRecipeTitle', 'seedUi.onbRecipeDesc', 'seedUi.notSet']
    };
    var UPDATE_CARD_LABELS = {
      'Clients segments': ['seedUi.puSegmentsTitle', 'seedUi.puSegmentsDesc'],
      'Potential clients board': ['seedUi.puBoardTitle', 'seedUi.puBoardDesc'],
      'Workout Analytics': ['seedUi.puAnalyticsTitle', 'seedUi.puAnalyticsDesc']
    };
    // A package is stored as the words the coach picked; the screen says them in
    // the reader's language and leaves the stored value alone.
    var PACKAGE_LABELS = {
      'diet + training': 'package.dietTraining', 'diet only': 'package.dietOnly',
      'training only': 'package.trainingOnly', 'diet & training': 'package.dietTraining',
      // A coach's own specialty is one word: "Diet", not "Diet only".
      'diet': 'specialty.diet', 'training': 'specialty.training',
      'nutrition': 'specialty.diet', 'workout': 'specialty.training'
    };
    // The server sends the word beside the value (label), and sometimes the value
    // is an object rather than a string. One reader for every display.
    // The server sends a parallel array of labels beside a list of names
    // (recipeNamesLabels beside recipeNames, labels beside a day's exercises).
    function labelAt(list, labels, index, fallback) {
      if (labels && labels[index] != null && labels[index] !== '') return String(labels[index]);
      return serverLabel(list ? list[index] : '', fallback);
    }
    function serverLabel(item, fallback) {
      if (item == null) return '';
      if (typeof item === 'object') {
        if (item.label) return String(item.label);
        var name = item.n != null ? item.n : (item.name != null ? item.name : '');
        return String(fallback ? fallback(name) : name);
      }
      return String(fallback ? fallback(item) : item);
    }
    function packageLabel(value) {
      var key = PACKAGE_LABELS[String(value || '').trim().toLowerCase()];
      if (!key) return String(value || '');
      var word = tr(key);
      return word === key ? String(value || '') : word;
    }
    function cardLabel(card, index) {
      var hit = SEED_CARD_LABELS[card.n];
      if (!hit) return card.n;
      return index === 0 ? tr(hit[0]) : index === 1 ? tr(hit[1]) : tr(hit[2]);
    }
    function updateLabel(card, index) {
      var hit = UPDATE_CARD_LABELS[card.t];
      if (!hit) return index === 0 ? card.t : card.d;
      return tr(hit[index]);
    }

    function pageOnboarding() {
      return '<div class="page-head" style="margin-bottom:.7rem"><div><h1>' + tr('nav.onboardingFlow') + '</h1>' +
        '<p class="sub">' + tr('onboardingPage.subtitle') + '</p></div>' +
        '<div class="spacer"></div><button class="btn primary" data-act="onboarding-add">+ ' + tr('onboarding.addAction') + '</button></div>' +
        '<div class="ev-hscroll">' + ONBOARDING_CARDS.map(function (c, i) {
          return '<div class="card"><div style="display:flex;gap:.6rem;align-items:flex-start"><span class="icon-tile blue">' + ic('nodes') + '</span>' +
            '<h3 style="flex:1">' + esc(cardLabel(c, 0)) + '</h3>' +
            '<button class="ev-toggle' + (c.on ? ' on' : '') + '" data-onboard-toggle="' + i + '" aria-label="' + tr('onboarding.toggleNamed', { name: c.n }) + '"></button></div>' +
            '<p style="color:var(--ink-2);font-size:.88rem;margin:.7rem 0">' + esc(cardLabel(c, 1)) + '</p>' +
            '<div style="display:flex;align-items:center;gap:.6rem"><span class="badge grey">' + esc(cardLabel(c, 2)) + '</span>' +
            '<span style="flex:1"></span><button class="btn sm" data-act="edit-onboarding" data-i="' + i + '">' + tr('label.edit') + '</button>' +
            '<button class="btn sm" data-act="onboarding-delete" data-i="' + i + '">' + tr('label.delete') + '</button></div>' +
            (c.target ? '<p style="color:var(--ink-3);font-size:.83rem;margin-top:.55rem">' + tr('onboarding.sendsLabel', { value: esc(cardLabel(c, 2)) }) + '</p>' : '') + '</div>';
        }).join('') + '</div>';
    }
    function pageAutoflow() {
      return '<div class="page-head" style="margin-bottom:.7rem"><div><h1>' + tr('nav.autoflow') + '</h1></div></div>' +
        '<div class="card" style="text-align:center;padding:2.6rem 1.4rem">' +
        '<div style="font-size:2.4rem">🤖</div>' +
        '<h2 style="margin:.6rem 0 .4rem">' + tr('autoflow.title') + '</h2>' +
        '<p style="color:var(--ink-2);max-width:520px;margin:0 auto">' + tr('autoflow.subtitle') + '</p>' +
        '<div style="display:flex;gap:.7rem;justify-content:center;margin-top:1.4rem;flex-wrap:wrap">' +
        '<button class="btn orange" data-act="trial">' + tr('autoflow.addAutomation') + '</button></div>' +
        '<div style="margin-top:1.4rem;color:var(--ink-3);letter-spacing:.4em">● ○</div></div>';
    }

    function pageSequences() {
      var steps = [tr('pages.sequences.stepPackage'), tr('pages.sequences.stepAssign'), tr('pages.sequences.stepProgram'), tr('pages.sequences.stepForum'), tr('pages.sequences.stepOnboarding'), tr('pages.sequences.stepResource'), tr('pages.sequences.stepNutrition'), tr('pages.sequences.stepMessages')];
      return '<div class="page-head" style="margin-bottom:.7rem"><div><h1>' + tr('pages.sequences.title') + '</h1></div></div>' +
        '<div class="card" style="text-align:center;padding:2.6rem 1.4rem">' +
        '<h2 style="margin:.2rem 0 .4rem">' + tr('pages.sequences.headline') + '</h2>' +
        '<p style="color:var(--ink-2);max-width:560px;margin:0 auto">' + tr('pages.sequences.body') + '</p>' +
        '<div style="display:flex;flex-wrap:wrap;gap:.5rem;justify-content:center;margin:1.4rem auto;max-width:640px">' +
        steps.map(function (st, idx) {
          return '<span class="badge ' + (idx === 0 ? 'blue' : 'grey') + '" style="font-size:.8rem;padding:.4rem .7rem">' + st + '</span>' +
            (idx < steps.length - 1 ? '<span style="color:var(--ink-3);align-self:center">→</span>' : '');
        }).join('') + '</div>' +
        '<button class="btn primary" style="min-width:220px" data-act="trial">' + tr('pages.sequences.getPayment') + '</button></div>';
    }

    // The quick-start checklist is seeded and the coach cannot rewrite it, so the
    // six steps the app ships with read in Arabic; a step the app has never seen
    // shows exactly as stored.
    var QUICK_START_KEYS = {
      'qs-clients': ['quickStart.clientsTitle', 'quickStart.clientsBody'],
      'qs-workout': ['quickStart.workoutTitle', 'quickStart.workoutBody'],
      'qs-program': ['quickStart.programTitle', 'quickStart.programBody'],
      'qs-meal': ['quickStart.mealTitle', 'quickStart.mealBody'],
      'qs-booking': ['quickStart.bookingTitle', 'quickStart.bookingBody'],
      'qs-community': ['quickStart.communityTitle', 'quickStart.communityBody']
    };
    function quickStartTitle(step) {
      var keys = QUICK_START_KEYS[step.id];
      return keys ? tr(keys[0]) : step.t;
    }
    function quickStartBody(step) {
      var keys = QUICK_START_KEYS[step.id];
      return keys ? tr(keys[1]) : step.d;
    }
    function pageQuickStart() {
      var done = QUICK_START.filter(function (q) { return S.quickChecks[q.id]; }).length;
      return '<div class="ev-banner"><div style="flex:1;min-width:240px"><h2>' + tr('quickStart.title') + '</h2>' +
        '<p>' + tr('quickStart.subtitle', { done: done, total: QUICK_START.length }) + '</p></div>' +
        '<div style="font-size:2.2rem;color:#fff">' + ic('rocket') + '</div></div>' +
        '<div class="progress-track" style="margin-bottom:1.1rem"><div class="progress-fill" style="width:' + Math.round(done / QUICK_START.length * 100) + '%;background:var(--ev-blue)"></div></div>' +
        '<div class="grid c2">' + QUICK_START.map(function (q) {
          var isDone = !!S.quickChecks[q.id];
          return '<div class="card ev-checklist-item">' +
            '<button class="ev-check' + (isDone ? ' done' : '') + '" data-quick-check="' + q.id + '" aria-label="' + tr('quickStart.markDone', { name: quickStartTitle(q) }) + '">' + (isDone ? ic('check') : '') + '</button>' +
            '<div style="flex:1"><h3 style="' + (isDone ? 'text-decoration:line-through;color:var(--ink-3)' : '') + '">' + esc(quickStartTitle(q)) + '</h3>' +
            '<p style="color:var(--ink-2);font-size:.88rem;margin:.3rem 0 .7rem">' + esc(quickStartBody(q)) + '</p>' +
            '<button class="btn sm" data-admin="' + q.page + '">' + tr('label.open') + '</button></div></div>';
        }).join('') + '</div>';
    }
    function pageMarketplace() {
      return '<div class="page-head" style="margin-bottom:.7rem"><div><h1>' + tr('pages.marketplace.title') + '</h1></div></div>' +
        '<div class="card" style="text-align:center;padding:2.6rem 1.4rem">' +
        '<div style="font-size:2.4rem">🛍️</div>' +
        '<h2 style="margin:.6rem 0 .4rem">' + tr('pages.marketplace.emptyTitle') + '</h2>' +
        '<p style="color:var(--ink-2);max-width:520px;margin:0 auto">' + tr('pages.marketplace.body') + '</p>' +
        '<div style="display:flex;gap:.7rem;justify-content:center;margin-top:1.4rem;flex-wrap:wrap">' +
        '<button class="btn primary" data-admin="packages">' + tr('pages.marketplace.setupPackages') + '</button>' +
        '<button class="btn" data-admin="coach-bios">' + tr('pages.marketplace.coachBios') + '</button></div></div>';
    }
    // The timing badge on a product update is a fixed word the seed writes; a
    // value the app has never seen is shown as it came.
    function productUpdateWhen(value) {
      var map = { 'Today': 'label.today', 'Yesterday': 'clients.yesterday', 'This week': 'generateMeals.thisWeek', 'Last week': 'productUpdates.lastWeek' };
      return map[value] ? tr(map[value]) : esc(value);
    }
    function pageProductUpdates() {
      return '<div class="page-head" style="margin-bottom:.7rem"><div><h1>' + tr('nav.productUpdates') + '</h1>' +
        '<p class="sub">' + tr('productUpdates.subtitle') + '</p></div></div>' +
        PRODUCT_UPDATES.map(function (u) {
          return '<div class="card" style="margin-bottom:1rem"><div style="display:flex;gap:.6rem;align-items:center">' +
            '<span class="icon-tile blue">' + ic('mega') + '</span><h3 style="flex:1">' + esc(updateLabel(u, 0)) + '</h3>' +
            '<span class="badge grey">' + productUpdateWhen(u.when) + '</span></div>' +
            '<p style="color:var(--ink-2);font-size:.9rem;margin-top:.6rem">' + esc(updateLabel(u, 1)) + '</p></div>';
        }).join('');
    }

    // Groups are rows on the server: one row per group, the clients linked to it.
    // This screen used to draw a list written into the code and change it in
    // memory, so a rename or a delete was gone on the next load while the clients
    // kept the old name. It now reads the groups from the server and writes every
    // change back before it says anything was saved.
    function manageSegmentsModal() {
      var rows = [];
      // The filter and the two client forms draw the same list, so they follow a
      // rename or a delete without the page being reloaded.
      function refreshClients() {
        return API.get(clientQuery()).then(function (data) {
          USERS = data.rows; USERS_TOTAL = data.total; trackClients(USERS);
          renderAdmin();
        }).catch(apiErrorToast);
      }
      function draw() {
        openModal(modalHead(tr('segments.manageGroups')) +
          '<p style="color:var(--ink-2);font-size:.92rem;line-height:1.55;margin-bottom:.8rem">' + tr('segments.manageGroupsIntro') + '</p>' +
          '<div style="display:grid;gap:.45rem">' + (rows.length ? rows.map(function (group, idx) {
            return '<div class="kv"><span><strong>' + esc(group.name) + '</strong> <span style="color:var(--ink-3)">· ' + countLabel(group.count, 'client') + '</span></span><span>' +
              '<button class="btn ghost sm" data-group-rename="' + idx + '">' + tr('label.rename') + '</button>' +
              '<button class="btn ghost sm" data-group-delete="' + idx + '">' + tr('label.delete') + '</button></span></div>';
          }).join('') : '<p style="color:var(--ink-2);font-size:.92rem">' + tr('segments.noGroups') + '</p>') + '</div>' +
          '<div style="display:flex;justify-content:flex-end;margin-top:1.3rem"><button class="btn primary" data-close style="min-width:110px">' + tr('label.done') + '</button></div>');
        bindActions();
        document.querySelectorAll('[data-group-rename]').forEach(function (b) {
          b.addEventListener('click', function () {
            var idx = parseInt(b.getAttribute('data-group-rename'), 10);
            var oldName = rows[idx] && rows[idx].name;
            if (!oldName) return;
            openEntityEditor({
              title: tr('segments.renameGroup'),
              saveLabel: tr('label.saveChanges'),
              values: { name: oldName },
              fields: [{ key: 'name', label: tr('segments.groupName'), required: true }],
              onSave: function (values) {
                var newName = String(values.name || '').trim();
                if (!newName || newName === oldName) { load(); return; }
                API.post('/api/client-groups/rename', { from: oldName, to: newName }).then(function () {
                  if (S.groupFilter === oldName) S.groupFilter = newName;
                  toast(tr('toast.groupRenamed', { name: newName }));
                  return refreshClients();
                }).then(load).catch(function (err) {
                  if (err && (err.code === 'group_exists' || err.status === 409)) toast(tr('toast.a_group_with_that_name'));
                  else apiErrorToast(err);
                  load();
                });
              }
            });
          });
        });
        document.querySelectorAll('[data-group-delete]').forEach(function (b) {
          b.addEventListener('click', function () {
            var idx = parseInt(b.getAttribute('data-group-delete'), 10);
            var group = rows[idx] && rows[idx].name;
            if (!group) return;
            confirmDelete('group', group, function () {
              API.del('/api/client-groups/' + encodeURIComponent(group)).then(function () {
                if (S.groupFilter === group) S.groupFilter = 'All';
                toast(tr('toast.groupDeleted', { name: group }));
                return refreshClients();
              }).then(load).catch(function (err) { apiErrorToast(err); load(); });
            }, tr('segments.clientsStay'));
          });
        });
      }
      function load() {
        return API.get('/api/client-groups').then(function (data) {
          rows = (data && data.rows) || [];
          GROUPS = rows.map(function (group) { return group.name; });
          draw();
        }, function (err) { apiErrorToast(err); draw(); });
      }
      load();
    }
    // The day filter's own words: three stored tokens, read in the reader's language.
    function dayFilterWord(token) {
      var map = { 'More than': 'usersUi.moreThan', 'Exactly': 'usersUi.exactly', 'Less than': 'usersUi.lessThan' };
      return map[token] ? tr(map[token]) : token;
    }
    function workoutAnalyticsModal(days) {
      days = days || 7;
      var members = USERS.filter(function (u) { return !u.archived; });
      var assigned = members.filter(function (u) { return u.lw; }).length * (days === 7 ? 5 : days === 30 ? 20 : 60);
      var completed = Math.round(assigned * 0.72);
      var pct = assigned ? Math.round(completed / assigned * 100) : 0;
      var maxBar = Math.max(assigned, 1);
      openModal(modalHead(tr('workoutAnalytics.title')) +
        '<div class="ev-seg" style="margin-bottom:1.1rem">' +
          [7, 30, 90].map(function (d) {
            return '<button class="' + (days === d ? 'on' : '') + '" data-wa-days="' + d + '">' + tr('workoutAnalytics.lastDays', { count: countLabel(d, 'day') }) + '</button>';
          }).join('') + '</div>' +
        '<div class="grid c2" style="align-items:start">' +
        '<div><h3 style="margin-bottom:.6rem">' + tr('workoutAnalytics.completion') + '</h3>' +
          '<div style="display:flex;gap:1.2rem;font-size:.83rem;color:var(--ink-2);margin-bottom:.8rem">' +
          '<span><span style="display:inline-block;width:11px;height:11px;border-radius:var(--radius);background:var(--ink-2);margin-right:.35rem"></span>' + tr('workoutAnalytics.completed') + '</span>' +
          '<span><span style="display:inline-block;width:11px;height:11px;border-radius:var(--radius);background:var(--line-2);margin-right:.35rem"></span>' + tr('workoutAnalytics.assigned') + '</span></div>' +
          barRow(tr('workoutAnalytics.assigned'), assigned, maxBar, 'grey') +
          barRow(tr('workoutAnalytics.completed'), completed, maxBar, 'green') +
          '<div style="display:flex;gap:1rem;align-items:baseline;margin-top:.9rem">' +
          '<span style="font-size:1.9rem;font-weight:800;color:var(--ink-2)">' + pct + '%</span>' +
          '<span style="color:var(--ink-2);font-size:.9rem">' + tr('workoutAnalytics.ratio', { done: completed, total: countLabel(assigned, 'workout') }) + '</span></div>' +
          '<p style="color:var(--ink-3);font-size:.82rem;margin-top:.7rem">' + tr('workoutAnalytics.dataNote') + '</p></div>' +
        '<div><h3 style="margin-bottom:.6rem">' + tr('workoutAnalytics.clientCompletion') + '</h3>' +
          '<div class="searchbox" style="margin-bottom:.7rem"><span class="mag">' + I.search + '</span>' +
          '<input class="input" id="wa-q" type="text" placeholder="' + tr('workoutAnalytics.searchClient') + '" /></div>' +
          '<div id="wa-rows">' + waRowsHtml(members, days, '') + '</div></div>' +
        '</div>', true);
      document.querySelectorAll('[data-wa-days]').forEach(function (b) {
        b.addEventListener('click', function () { workoutAnalyticsModal(parseInt(b.getAttribute('data-wa-days'), 10)); });
      });
      var q = document.getElementById('wa-q');
      q.addEventListener('input', function () {
        document.getElementById('wa-rows').innerHTML = waRowsHtml(members, days, q.value.toLowerCase());
      });
    }
    function waRowsHtml(members, days, q) {
      var per = days === 7 ? 5 : days === 30 ? 20 : 60;
      var list = members.filter(function (u) { return !q || u.n.toLowerCase().indexOf(q) > -1; });
      if (!list.length) return '<p style="color:var(--ink-3);font-size:.88rem">' + tr('clients.noMatchShort') + '</p>';
      return list.map(function (u) {
        var done = u.lw ? Math.round(per * (daysSince(u.lw.date) <= 7 ? 0.9 : 0.4)) : 0;
        var pct = per ? Math.round(done / per * 100) : 0;
        return '<div style="margin-bottom:.65rem"><div style="display:flex;gap:.6rem;align-items:center;font-size:.87rem">' +
          '<span class="avatar ' + u.color + '" style="width:28px;height:28px;font-size:.68rem">' + initials(u.n) + '</span>' +
          '<strong style="flex:1">' + esc(u.n) + '</strong><span>' + done + '/' + per + ' (' + pct + '%)</span></div>' +
          '<div class="progress-track" style="margin-top:.3rem"><div class="progress-fill" style="width:' + pct + '%"></div></div></div>';
      }).join('');
    }
    function initialAnswersModal(i) {
      var u = USERS[i]; if (!u) return;
      var answers = u.forms.initialAnswers || {};
      var keys = Object.keys(answers);
      openModal(modalHead(tr('clientUi.initialFormTitle', { name: u.n })) +
        (keys.length
          ? keys.map(function (key) { return '<div class="kv"><span>' + esc(answerQuestionLabel(key)) + '</span><b>' + formAnswerHtml(answers[key]) + '</b></div>'; }).join('')
          : '<p style="color:var(--ink-2);font-size:.92rem;line-height:1.6">' + tr('clientUi.initialFormNotFilled') + '</p>') +
        '<button class="btn primary" data-close style="margin-top:1rem">' + tr('common.statusDone') + '</button>');
      bindActions();
    }
    function medicalModal(i) {
      var u = USERS[i]; if (!u) return;
      openModal(modalHead(tr('clientUi.medicalNotes', { name: u.n })) +
        '<p style="color:var(--ink-2);font-size:.95rem;line-height:1.65">' + esc(u.medical || tr('medical.none')) + '</p>' +
        '<div style="display:flex;gap:.6rem;margin-top:1.1rem"><button class="btn" id="med-edit" style="flex:1">' + tr('clientRow.editClient') + '</button>' +
        '<button class="btn primary" data-close style="flex:1">' + tr('common.statusDone') + '</button></div>');
      bindActions();
      document.getElementById('med-edit').addEventListener('click', function () { editMemberModal(i); });
    }
    function openMemberPlanModal(i, kind) {
      var u = USERS[i]; if (!u) return;
      var plan = kind === 'workout' ? u.lw : u.ld;
      var title = kind === 'workout' ? 'Workout plan' : 'Diet plan';
      if (!plan) {
        openModal(modalHead(title + '-' + esc(u.n)) +
          '<p style="color:var(--ink-2);font-size:.92rem;line-height:1.6">No ' + title.toLowerCase() + ' made for this client yet.</p>' +
          '<button class="btn primary" id="omp-assign" style="margin-top:1rem">' + tr('rowMenu.planCreationEdit') + '</button>');
        document.getElementById('omp-assign').addEventListener('click', function () { assignModal(i); });
        return;
      }
      var detail = kind === 'workout'
        ? WORKOUTS.slice(0, 5).map(function (w) { return '<div class="kv"><span>' + esc(w.n) + '</span><b>' + esc(w.focus || '') + '</b></div>'; }).join('')
        : RECIPES.slice(0, 5).map(function (r) { return '<div class="kv"><span>' + esc(r.n) + '</span><b>' + r.kcal + ' kcal</b></div>'; }).join('');
      openModal(modalHead(title + '-' + esc(u.n)) +
        '<div class="kv"><span>' + tr('label.plan') + '</span><b>' + esc(plan.plan || title) + '</b></div>' +
        '<div class="kv"><span>' + tr('clientUi.madeField') + '</span><b>' + fmtDate(plan.date) + '</b></div>' +
        '<div class="kv"><span>' + tr('clientUi.byField') + '</span><b>' + esc(plan.coach) + '</b></div>' +
        '<h3 style="margin:1rem 0 .4rem;font-size:.98rem">' + (kind === 'workout' ? tr('planModal.workoutsInPlan') : tr('planModal.mealsInPlan')) + '</h3>' + detail +
        '<div style="display:flex;gap:.6rem;margin-top:1.1rem"><button class="btn" id="omp-assign" style="flex:1">' + tr('rowMenu.planCreationEdit') + '</button>' +
        '<button class="btn primary" data-close style="flex:1">' + tr('common.statusDone') + '</button></div>');
      bindActions();
      document.getElementById('omp-assign').addEventListener('click', function () { assignModal(i); });
    }
    function addDocumentModal(memberIdx, docIdx) {
      var sourceMember = memberIdx != null && !isNaN(memberIdx) ? USERS[memberIdx] : null;
      var existing = sourceMember && docIdx != null ? sourceMember.documents[docIdx] : null;
      openModal(modalHead(existing ? tr('document.edit') : tr('document.add')) +
      '<form id="doc-form" style="display:grid;gap:.85rem">' +
        '<div><label class="field">' + tr('label.client') + '</label><select class="input" id="doc-client">' +
          USERS.map(function (member, idx) {
            return '<option value="' + idx + '"' + (member === sourceMember ? ' selected' : '') + '>' + esc(member.n) + ' · ' + esc(member.code) + '</option>';
          }).join('') + '</select></div>' +
        '<div><label class="field">' + tr('document.title') + '</label><input class="input" id="doc-title" required placeholder="' + tr('document.titlePlaceholder') + '" value="' + (existing ? esc(existing.title) : '') + '" /></div>' +
        '<div class="grid c2" style="gap:.85rem"><div><label class="field">' + tr('label.type') + '</label><select class="input" id="doc-type">' +
          [['Lab results', 'document.labResults'], ['Medical report', 'document.medicalReport'], ['Contract', 'document.contract'],
           ['Progress note', 'document.progressNote'], ['Other', 'document.other']].map(function (option) {
            var current = existing ? existing.type : 'Lab results';
            return '<option value="' + option[0] + '"' + (current === option[0] ? ' selected' : '') + '>' + esc(option[1] ? tr(option[1]) : option[0]) + '</option>';
          }).join('') + '</select></div>' +
        '<div><label class="field">' + tr('label.date') + '</label><input class="input" id="doc-date" type="date" value="' + esc(existing ? existing.date : todayStr()) + '" /></div></div>' +
        '<div><label class="field">' + tr('label.file') + '</label>' +
          '<div class="file-pick"><label class="btn sm" for="doc-file">' + tr('document.chooseFile') + '</label>' +
          '<span class="file-pick-name" id="doc-file-picked">' + tr('editClient.noFileChosen') + '</span>' +
          '<input id="doc-file" type="file" hidden /></div>' +
          (existing && existing.fileName ? '<p class="file-pick-help">Current file: ' + esc(existing.fileName) + (existing.fileKey ? ' · <button type="button" class="btn ghost sm" data-open-file="' + esc(existing.fileKey) + '">' + tr('document.openFile') + '</button>' : '') + '</p>' : '<p class="file-pick-help">' + tr('document.anyFile') + '</p>') + '</div>' +
        '<div><label class="field">' + tr('document.fileName') + '</label><input class="input" id="doc-file-name" placeholder="' + tr('document.storedName') + '" value="' + (existing ? esc(existing.fileName || '') : '') + '" /></div>' +
        '<div><label class="field">' + tr('clientUi.noteField') + '</label><textarea class="input" id="doc-note" rows="3" placeholder="' + tr('document.whatIsIt') + '">' + (existing ? esc(existing.note || '') : '') + '</textarea></div>' +
        '<div><label class="field">' + tr('document.whoCanSee') + '</label>' +
        '<label style="display:flex;gap:.5rem;align-items:center;font-size:.9rem"><input type="checkbox" id="doc-visible"' + (existing && existing.visibleToClient ? ' checked' : '') + ' />' + tr('document.showToClient') + '</label>' +
        '<p style="font-size:.84rem;color:var(--ink-3);margin-top:.3rem">' + tr('document.offMeans') + '</p></div>' +
        '<button class="btn primary" type="submit">' + (existing ? tr('common.saveChanges') : tr('document.save')) + '</button></form>');
      document.getElementById('doc-file').addEventListener('change', function () {
        var f = this.files[0];
        var picked = document.getElementById('doc-file-picked');
        if (picked) picked.textContent = f ? f.name : tr('editClient.noFileChosen');
        // The file already knows its name: fill the field from it, and leave it
        // editable so the coach can still rename the stored copy.
        var nameField = document.getElementById('doc-file-name');
        if (nameField && f && !nameField.value.trim()) nameField.value = f.name;
        if (nameField && f) nameField.value = f.name;
      });
      document.getElementById('doc-form').addEventListener('submit', function (e) {
        e.preventDefault();
        var targetMember = USERS[parseInt(document.getElementById('doc-client').value, 10)];
        if (!targetMember) return;
        normalizeMember(targetMember);
        var fileInput = document.getElementById('doc-file');
        var chosen = fileInput.files[0];
        function saveRecord(fileKey, storedName) {
          var record = {
            title: document.getElementById('doc-title').value.trim(),
            n: document.getElementById('doc-title').value.trim(),
            type: document.getElementById('doc-type').value,
            date: document.getElementById('doc-date').value || todayStr(),
            fileName: storedName || (chosen ? chosen.name : document.getElementById('doc-file-name').value.trim()),
            note: document.getElementById('doc-note').value.trim(),
            visibleToClient: !!document.getElementById('doc-visible').checked
          };
          if (fileKey) record.fileKey = fileKey;
          else if (existing && existing.fileKey) record.fileKey = existing.fileKey;
          record.memberId = targetMember.id;
          record.code = targetMember.code;
          if (existing) {
            if (targetMember !== sourceMember) {
              sourceMember.documents.splice(docIdx, 1);
              targetMember.documents.unshift(Object.assign({}, existing, record));
            } else Object.assign(existing, record);
          } else targetMember.documents.unshift(record);
          closeModal(); renderAdmin();
          // A record on the page is not a record in the database: send it.
          var sent = record.id ? API.patch('/api/r/documents/' + record.id, record) : API.post('/api/r/documents', record);
          sent.then(function (saved) {
            record.id = saved.id;
            toast(existing ? tr('document.updatedUnder', { name: targetMember.n }) : tr('document.savedUnder', { name: targetMember.n }));
          }).catch(function (err) {
            toast(err.message || tr('document.notSaved'));
          });
        }
        // The bytes go to storage first; the record is saved only once the file
        // is really there, so a document never points at nothing.
        if (chosen) {
          var submit = e.target.querySelector('button[type=submit]');
          if (submit) { submit.disabled = true; submit.textContent = tr('uploadFile.uploading', { name: chosen.name }); }
          zfUploadFile(chosen, function (saved) { saveRecord(saved.key, saved.name); });
          return;
        }
        saveRecord('', '');
      });
    }

    function openClientFilterPop(btn, kind) {
      var html = '';
      if (kind === 'cat' || kind === 'status') {
        var opts = kind === 'cat' ? ['All', 'Online', 'In-Person', 'Hybrid'] : ['All', 'Connected', 'Pending', 'Offline'];
        var cur = kind === 'cat' ? (S.catFilter || 'All') : (S.statusFilter || 'All');
        html = '<h4>' + (kind === 'cat' ? tr('usersUi.category') : tr('usersUi.status')) + '</h4>' + opts.map(function (o) {
          return '<label class="ev-check-row"><input type="radio" name="ev-f-' + kind + '" value="' + o + '"' + (cur === o ? ' checked' : '') + ' /> ' + esc(catLabel(o) || statusLabel(o)) + '</label>';
        }).join('');
      } else if (kind === 'group') {
        html = '<h4>' + tr('usersUi.group') + '</h4><div class="searchbox" style="flex:none;margin-bottom:.5rem"><span class="mag">' + I.search + '</span><input class="input" id="ev-group-q" type="text" placeholder="' + tr('usersUi.enterGroup') + '" /></div>' +
          '<div class="ev-eyebrow" style="margin:.4rem 0">' + tr('usersUi.group') + '</div>' +
          ['All'].concat(GROUPS).map(function (g) {
            return '<label class="ev-check-row"><input type="radio" name="ev-f-group" value="' + esc(g) + '"' + ((S.groupFilter || 'All') === g ? ' checked' : '') + ' /> ' + esc(g) + '</label>';
          }).join('') +
          '<div style="display:flex;gap:.6rem;border-top:1px solid var(--line);margin-top:.7rem;padding-top:.7rem">' +
          '<button class="btn sm" data-act="create-group">⊕ ' + tr('label.create') + '</button>' +
          '<button class="btn sm" data-act="manage-segments">⚙ ' + tr('label.manage') + '</button></div>';
      } else {
        var label = kind === 'lastact' ? tr('usersUi.lastActivity') : tr('usersUi.lastWorkout');
        var current = kind === 'lastact' ? S.lastActFilter : S.lastWoFilter;
        html = '<h4>' + label + '</h4>' +
          ['More than', 'Exactly', 'Less than'].map(function (r) {
            var checked = current ? current.op === r : r === 'More than';
            var days = current && current.op === r ? current.days : 7;
            return '<label class="ev-check-row"><input type="radio" name="ev-f-days" value="' + r + '"' + (checked ? ' checked' : '') + ' /> ' + dayFilterWord(r) +
              ' <input class="input" type="number" min="0" value="' + days + '" data-days-for="' + r + '" style="width:70px;padding:.25rem .5rem" /> ' + tr('usersUi.daysAgoSuffix') + '</label>';
          }).join('') +
          '<div style="display:flex;justify-content:flex-end;gap:.6rem;margin-top:.9rem">' +
          '<button class="btn sm" data-pop-clear-days="' + kind + '">' + tr('label.clear') + '</button>' +
          '<button class="btn sm" data-pop-close>' + tr('label.cancel') + '</button>' +
          '<button class="btn primary sm" data-pop-save-days="' + kind + '">' + tr('label.save') + '</button></div>';
      }
      var pop = openPop(btn, html);
      pop.querySelectorAll('input[type="radio"]').forEach(function (r) {
        if (r.name === 'ev-f-days') return;
        r.addEventListener('change', function () {
          if (kind === 'cat') S.catFilter = r.value;
          else if (kind === 'status') S.statusFilter = r.value;
          else if (kind === 'group') S.groupFilter = r.value;
          closeEvLayers(); renderAdmin();
        });
      });
      pop.querySelectorAll('[data-pop-close]').forEach(function (b) { b.addEventListener('click', closeEvLayers); });
      pop.querySelectorAll('[data-pop-save-days]').forEach(function (b) {
        b.addEventListener('click', function () {
          var chosen = pop.querySelector('input[name="ev-f-days"]:checked');
          var op = chosen ? chosen.value : 'More than';
          var daysInput = pop.querySelector('[data-days-for="' + op + '"]');
          var filter = { op: op, days: Math.max(0, parseInt(daysInput ? daysInput.value : '7', 10) || 0) };
          if (kind === 'lastact') S.lastActFilter = filter; else S.lastWoFilter = filter;
          closeEvLayers(); renderAdmin();
          toast(tr('usersUi.filteredDays', { label: label, op: dayFilterWord(op), count: countLabel(filter.days, 'day') }));
        });
      });
      pop.querySelectorAll('[data-pop-clear-days]').forEach(function (b) {
        b.addEventListener('click', function () {
          if (kind === 'lastact') S.lastActFilter = null; else S.lastWoFilter = null;
          closeEvLayers(); renderAdmin();
        });
      });
      bindActions();
    }
    function openDataColumnPop(btn) {
      function rowsHtml() {
        return orderedCols().map(function (c, idx) {
          return '<div class="ev-check-row" style="display:flex;align-items:center;gap:.45rem">' +
            '<label style="flex:1;display:flex;gap:.5rem;align-items:center;cursor:pointer">' +
            '<input type="checkbox" data-datacol="' + c.k + '"' + (colIsVisible(c) ? ' checked' : '') + ' /> ' + c.t + '</label>' +
            '<button class="btn ghost sm" data-col-up="' + idx + '" aria-label="Move ' + c.t + ' up">↑</button>' +
            '<button class="btn ghost sm" data-col-down="' + idx + '" aria-label="Move ' + c.t + ' down">↓</button></div>';
        }).join('');
      }
      var html = '<h4>Data Column</h4>' +
        '<p style="font-size:.82rem;color:var(--ink-3);margin-bottom:.5rem">Add or remove any column, picture and name included, and reorder with the arrows. Your choice is saved on this device.</p>' +
        '<div id="datacol-rows" style="max-height:300px;overflow-y:auto">' + rowsHtml() + '</div>' +
        '<h4 style="margin-top:.7rem">' + tr('columns.rowActions') + '</h4>' +
        '<p style="font-size:.82rem;color:var(--ink-3);margin-bottom:.4rem">' + tr('columns.hideButtons') + '</p>' +
        '<div>' + ROW_ACTIONS.map(function (a) {
          return '<label style="display:flex;gap:.5rem;align-items:center;cursor:pointer;font-size:.88rem;padding:.15rem 0">' +
            '<input type="checkbox" data-actionvis="' + a.k + '"' + (actionOn(a.k) ? ' checked' : '') + ' /> ' + a.t + '</label>';
        }).join('') + '</div>';
      var pop = openPop(btn, html);
      pop.style.width = '330px';
      // Start below the table header so the Actions header stays readable while
      // the panel is open, and keep the panel inside the window.
      var headRow = document.querySelector('table.users thead');
      if (headRow) {
        var headBottom = headRow.getBoundingClientRect().bottom + 8;
        if (headBottom > (parseFloat(pop.style.top) || 0)) pop.style.top = headBottom + 'px';
        var room = window.innerHeight - headBottom - 14;
        if (pop.offsetHeight > room) { pop.style.maxHeight = Math.max(220, room) + 'px'; pop.style.overflowY = 'auto'; }
      }
      function bindColumnRows() {
        pop.querySelectorAll('[data-datacol]').forEach(function (box) {
          box.addEventListener('change', function () {
            S.colVis[box.getAttribute('data-datacol')] = box.checked;
            saveColPrefs(); renderAdmin();
            var fresh = document.querySelector('.ev-pop');
            if (!fresh) return;
          });
        });
        pop.querySelectorAll('[data-col-up]').forEach(function (b) {
          b.addEventListener('click', function () { moveColumn(parseInt(b.getAttribute('data-col-up'), 10), -1); });
        });
        pop.querySelectorAll('[data-col-down]').forEach(function (b) {
          b.addEventListener('click', function () { moveColumn(parseInt(b.getAttribute('data-col-down'), 10), 1); });
        });
        pop.querySelectorAll('[data-actionvis]').forEach(function (box) {
          box.addEventListener('change', function () {
            if (!S.actionVis) S.actionVis = {};
            S.actionVis[box.getAttribute('data-actionvis')] = box.checked;
            saveColPrefs(); renderAdmin();
          });
        });
      }
      function moveColumn(idx, delta) {
        var order = orderedCols().map(function (c) { return c.k; });
        var target = idx + delta;
        if (target < 0 || target >= order.length) return;
        var tmp = order[idx]; order[idx] = order[target]; order[target] = tmp;
        S.colOrder = order;
        saveColPrefs();
        document.getElementById('datacol-rows').innerHTML = rowsHtml();
        bindColumnRows();
        renderAdmin();
      }
      bindColumnRows();
    }
    function openExerciseFilterPop(btn) {
      function chipGroup(title, values, attr, current, labelFn) {
        return '<div class="ev-eyebrow" style="margin-top:.7rem">' + title + '</div><div class="ev-chipset">' +
          values.map(function (v) {
            return '<button data-' + attr + '="' + esc(v) + '"' + (current === v ? ' class="on"' : '') + '>' + esc(v === 'All' ? tr('label.all') : labelFn(v)) + '</button>';
          }).join('') + '</div>';
      }
      var html = '<div style="display:flex;align-items:center;gap:.6rem"><h4 style="flex:1;margin:0">' + tr('exerciseFilters.title') + '</h4>' +
        '<button class="btn ghost sm" data-ex-clear style="color:var(--ev-blue)">' + tr('exerciseFilters.clearAll') + '</button></div>' +
        chipGroup(tr('exercise.difficultyLevel'), ['All'].concat(DIFFICULTY_LEVELS), 'ex-level', S.exLevel || 'All', diffLevelLabel) +
        chipGroup(tr('exercise.muscleGroup'), ['All'].concat(MUSCLE_GROUPS), 'ex-muscle', S.exMuscle || 'All', muscleLabel) +
        chipGroup(tr('label.tags'), ['All'].concat(exerciseTags()), 'ex-tag', S.exTag || 'All', muscleLabel) +
        '<div style="display:flex;justify-content:flex-end;margin-top:.8rem"><button class="btn primary sm" data-ex-update style="min-width:110px">' + tr('exerciseFilters.update') + '</button></div>';
      var pop = openPop(btn, html);
      pop.style.width = '360px';
      var draft = { level: S.exLevel || 'All', muscle: S.exMuscle || 'All', tag: S.exTag || 'All' };
      [['ex-level', 'level'], ['ex-muscle', 'muscle'], ['ex-tag', 'tag']].forEach(function (pair) {
        pop.querySelectorAll('[data-' + pair[0] + ']').forEach(function (b) {
          b.addEventListener('click', function () {
            draft[pair[1]] = b.getAttribute('data-' + pair[0]);
            pop.querySelectorAll('[data-' + pair[0] + ']').forEach(function (x) { x.classList.remove('on'); });
            b.classList.add('on');
          });
        });
      });
      pop.querySelector('[data-ex-clear]').addEventListener('click', function () {
        draft = { level: 'All', muscle: 'All', tag: 'All' };
        pop.querySelectorAll('.on').forEach(function (x) { x.classList.remove('on'); });
      });
      pop.querySelector('[data-ex-update]').addEventListener('click', function () {
        S.exLevel = draft.level; S.exMuscle = draft.muscle; S.exTag = draft.tag;
        closeEvLayers(); renderAdmin();
      });
    }
    function openTagsPop(btn) {
      var pageTagState = {
        exercises: ['exTag'], workouts: ['woTag'], ingredients: ['ingTag'],
        recipes: ['recipeDiet'], mealplans: ['planTag']
      }[S.adminPage] || ['exTag'];
      var stateKey = pageTagState[0];
      var tagPool = (S.adminPage === 'recipes' || S.adminPage === 'mealplans') ? DIET_TAGS : LIBRARY_TAGS;
      var tagLabel = (S.adminPage === 'recipes' || S.adminPage === 'mealplans') ? dietTagLabel : muscleLabel;
      var selected = S[stateKey] && S[stateKey] !== 'All' ? S[stateKey] : '';
      function tagRows(query) {
        return tagPool.filter(function (tag) { return !query || tag.toLowerCase().indexOf(query) > -1; }).map(function (tag) {
          return '<label class="ev-check-row"><input type="radio" name="ev-tag" value="' + esc(tag) + '"' + (selected === tag ? ' checked' : '') + ' /> ' + esc(tagLabel(tag)) + '</label>';
        }).join('') || '<p style="color:var(--ink-3);font-size:.86rem">' + tr('tags.noMatch') + '</p>';
      }
      var html = '<h4>' + tr('label.tags') + '</h4><div class="searchbox" style="flex:none;margin-bottom:.6rem"><span class="mag">' + I.search + '</span><input class="input" id="tag-q" type="text" placeholder="' + tr('tags.search') + '" /></div>' +
        '<div id="tag-rows">' + tagRows('') + '</div>' +
        '<div style="display:flex;gap:.6rem;border-top:1px solid var(--line);margin-top:.7rem;padding-top:.7rem">' +
        '<button class="btn sm" data-tag-create>' + tr('label.create') + '</button>' +
        '<button class="btn sm" data-tag-clear>' + tr('label.clear') + '</button>' +
        '<span style="flex:1"></span><button class="btn primary sm" data-tag-apply>' + tr('label.apply') + '</button></div>';
      var pop = openPop(btn, html);
      function bindTagRows() {
        pop.querySelectorAll('input[name="ev-tag"]').forEach(function (r) {
          r.addEventListener('change', function () { selected = r.value; });
        });
      }
      bindTagRows();
      pop.querySelector('#tag-q').addEventListener('input', function () {
        document.getElementById('tag-rows').innerHTML = tagRows(this.value.toLowerCase());
        bindTagRows();
      });
      pop.querySelector('[data-tag-create]').addEventListener('click', function () {
        var name = prompt(tr('tags.newTagName'));
        if (!name || !name.trim()) return;
        name = name.trim();
        if (tagPool.indexOf(name) < 0) tagPool.push(name);
        selected = name;
        document.getElementById('tag-rows').innerHTML = tagRows('');
        bindTagRows();
        toast(tr('tags.created', { name: name }));
      });
      pop.querySelector('[data-tag-clear]').addEventListener('click', function () {
        S[stateKey] = 'All'; closeEvLayers(); renderAdmin();
      });
      pop.querySelector('[data-tag-apply]').addEventListener('click', function () {
        S[stateKey] = selected || 'All';
        closeEvLayers(); renderAdmin();
        if (selected) toast(tr('toast.filteredByTag', { tag: selected }));
      });
    }
    function openRowMenu(btn, kind, i) {
      var form = kind === 'form' ? FORMS_LIB[i] : null;
      var items = {
        workout: ['Open', 'Edit', 'Duplicate', 'Delete'],
        section: ['Open', 'Edit', 'Duplicate', 'Delete'],
        task: ['Open', 'Edit', 'Duplicate', 'Delete'],
        form: form && form.archived
          ? ['Edit questions', 'Edit details', 'Preview', 'Duplicate', 'Restore', 'Delete']
          : ['Edit questions', 'Edit details', 'Preview', 'Duplicate', 'Archive'],
        ingredient: ['Edit', 'Duplicate', 'Delete'],
        exercise: ['View', 'Edit', 'Duplicate', 'Delete'],
        program: ['Open', 'Edit', 'Duplicate', 'Delete'],
        mealplan: ['Open', 'Edit', 'Duplicate', 'Delete'],
        recipe: ['Open', 'Edit', 'Duplicate', 'Delete'],
        recipebook: ['Open', 'Edit', 'Export PDF', 'Duplicate', 'Delete'],
        metricgroup: ['Open', 'Edit', 'Duplicate', 'Delete'],
        sessiontype: ['Edit', 'Duplicate', 'Delete'],
        booking: ['Open', 'Edit', 'Cancel booking', 'Delete'],
        package: ['Edit', 'Duplicate', 'Delete'],
        payment: ['View client'],
        // The harmless actions first, the destructive one last and on its own.
        client: ['Plan Creation & Edit', 'Edit client', 'Export this client', 'Archive client', 'Delete permanently'],
        inbox: ['View profile', 'Archive chat']
      }[kind] || ['Edit', 'Delete'];
      var menu = openPop(btn, items.map(function (label) {
        return '<button data-rowmenu-act="' + esc(label) + '">' + esc(rowMenuLabel(label)) + '</button>';
      }).join(''), 'ev-rowmenu');
      menu.querySelectorAll('[data-rowmenu-act]').forEach(function (button) {
        button.addEventListener('click', function () {
          var action = button.getAttribute('data-rowmenu-act');
          closeEvLayers();
          rowMenuAction(kind, i, action);
        });
      });
    }
    // The row menu keeps its English action names (that is what rowMenuAction
    // switches on) and shows the reader the Arabic label.
    var ROW_MENU_KEYS = { 'Open': 'rowMenu.open', 'Edit': 'rowMenu.edit', 'Duplicate': 'rowMenu.duplicate', 'Delete': 'rowMenu.delete', 'Export PDF': 'rowMenu.exportPdf', 'View': 'rowMenu.view', 'View client': 'rowMenu.viewClient', 'Edit questions': 'rowMenu.editQuestions', 'Edit details': 'rowMenu.editDetails', 'Preview': 'rowMenu.preview', 'Restore': 'rowMenu.restore', 'Archive': 'rowMenu.archive', 'Cancel booking': 'rowMenu.cancelBooking', 'Plan Creation & Edit': 'rowMenu.planCreation', 'Edit client': 'rowMenu.editClient', 'Export this client': 'rowMenu.exportClient', 'Archive client': 'rowMenu.archiveClient', 'Delete permanently': 'rowMenu.deletePermanently', 'View profile': 'rowMenu.viewProfile', 'Archive chat': 'rowMenu.archiveChat', 'Assign': 'rowMenu.assign' };
    function rowMenuLabel(label) {
      var key = ROW_MENU_KEYS[label];
      return key ? tr(key) : label;
    }
    function rowMenuAction(kind, i, act) {
      var lists = {
        workout: WORKOUTS, section: SECTIONS, task: TASKS_LIB, ingredient: INGREDIENTS,
        exercise: EXERCISES_LIB, program: PROGRAMS, mealplan: MEALPLANS, recipe: RECIPES,
        recipebook: RECIPE_BOOKS, metricgroup: METRIC_GROUPS,
        sessiontype: SESSION_TYPES, package: PACKAGES
      };
      var labels = {
        workout: 'workout', section: 'section', task: 'task', ingredient: 'ingredient',
        exercise: 'exercise', program: 'program', mealplan: 'meal plan', recipe: 'recipe',
        recipebook: 'recipe book', metricgroup: 'metric group',
        sessiontype: 'session type', package: 'package'
      };
      if (kind === 'client') {
        var client = USERS[S.clientIdx];
        if (act === 'Plan Creation & Edit') assignModal(S.clientIdx);
        else if (act === 'Edit client') editMemberModal(S.clientIdx);
        else if (act === 'Export this client' && client) exportClientRecord(client);
        else if (act === 'Delete permanently' && client) purgeClientDialog(client);
        else if ((act === 'Archive client' || act === 'Delete') && client) {
          confirmDelete('client', client.n + ' (' + client.code + ')', function () {
            client.archived = true;
          persistMemberFlag(client, { archived: true });
            goAdmin('users');
            toast(tr('toast.clientArchivedShort', { name: client.n }));
          }, tr('delete.clientMovesToArchive'));
        }
        return;
      }
      if (kind === 'inbox') {
        var inboxMembers = USERS.filter(function (member) { return !member.archived; });
        var inboxMember = inboxMembers[Math.min(S.inboxSel || 0, inboxMembers.length - 1)];
        if (act === 'View profile' && inboxMember) {
          S.clientIdx = USERS.indexOf(inboxMember);
          S.clientId = (inboxMember || {}).id;
          S.clientTab = 'overview';
          S.adminPage = 'client';
          renderAdmin();
        } else if (act === 'Archive chat' && inboxMember) {
          S.archivedChats = S.archivedChats || {};
          S.archivedChats[inboxMember.code] = true;
          renderAdmin();
          toast(tr('toast.chatArchived', { name: inboxMember.n }));
        }
        return;
      }
      if (kind === 'booking') {
        var booking = BOOKING_ACTIVITIES[i];
        if (!booking) return;
        if (act === 'Open') bookingDetailModal(i);
        else if (act === 'Edit') bookSessionModal(booking.format, i);
        else if (act === 'Cancel booking') {
          booking.status = 'Canceled';
          renderAdmin();
          toast(tr('toast.booking_canceled'));
        } else if (act === 'Delete') {
          confirmDelete('booking', booking.client + '-' + booking.session, function () {
            var currentIdx = BOOKING_ACTIVITIES.indexOf(booking);
            if (currentIdx > -1) BOOKING_ACTIVITIES.splice(currentIdx, 1);
            renderAdmin();
            persistLocalChange();
            toast(tr('toast.booking_deleted'));
          });
        }
        return;
      }
      if (kind === 'payment') {
        var paymentMember = USERS[i];
        if (paymentMember) {
          S.clientIdx = i;
          S.clientId = (USERS[i] || {}).id;
          S.clientTab = 'overview';
          S.adminPage = 'client';
          renderAdmin();
        }
        return;
      }
      if (kind === 'form') {
        var form = FORMS_LIB[i];
        if (!form) return;
        if (act === 'Edit questions') formBuilderModal(i);
        else if (act === 'Edit details') formMetadataEditor(i);
        else if (act === 'Preview') previewFormModal(form);
        else if (act === 'Archive') {
          form.archived = true;
          renderAdmin();
          persistLocalChange();
          toast(tr('toast.formArchived', { name: form.n }));
        } else if (act === 'Restore') {
          form.archived = false;
          renderAdmin();
          persistLocalChange();
          toast(tr('toast.formRestored', { name: form.n }));
        } else if (act === 'Duplicate') duplicateRecordAt(FORMS_LIB, i, 'Form');
        else if (act === 'Delete') {
          if (form.key) {
            toast(tr('toast.core_forms_can_be_archived'));
            return;
          }
          deleteRecordAt(FORMS_LIB, i, 'form');
        }
        return;
      }
      var list = lists[kind];
      var record = list && list[i];
      if (!record) return;
      if (act === 'Delete') {
        deleteRecordAt(list, i, labels[kind], function () {
          if (kind === 'program' && S.adminPage === 'program') S.adminPage = 'programs';
          if (kind === 'mealplan' && S.adminPage === 'mealplan') S.adminPage = 'mealplans';
        });
      } else if (act === 'Duplicate') duplicateRecordAt(list, i, labels[kind]);
      else if (act === 'Open' && kind === 'workout') workoutDetailModal(i);
      else if (act === 'Open' && kind === 'section') sectionDetailModal(i);
      else if (act === 'Open' && kind === 'task') taskDetailModal(i);
      else if (act === 'Open' && kind === 'recipe') recipeDetailModal(i);
      else if (act === 'Open' && kind === 'recipebook') recipeBookDetailModal(i);
      else if (act === 'Open' && kind === 'metricgroup') metricGroupDetailModal(i);
      else if (act === 'Open' && kind === 'program') { S.programIdx = i; S.programId = (PROGRAMS[i] || {}).id; S.progWeek = 1; goAdmin('program'); }
      else if (act === 'Open' && kind === 'mealplan') { S.planIdx = i; S.planId = (MEALPLANS[i] || {}).id; goAdmin('mealplan'); }
      else if (act === 'Export PDF' && kind === 'recipebook') exportRecipeBook(i);
      else if (act === 'View' && kind === 'exercise') exModal(i);
      else if (act === 'Edit' && kind === 'workout') newWorkoutModal(i);
      else if (act === 'Edit' && kind === 'section') newSectionModal(record.format, i);
      else if (act === 'Edit' && kind === 'task') customTaskModal(record.kind || 'general', record.n, i);
      else if (act === 'Edit' && kind === 'exercise') createExerciseModal(i);
      else if (act === 'Edit' && kind === 'ingredient') createIngredientModal(i);
      else if (act === 'Edit' && kind === 'program') createProgramModal2(i);
      else if (act === 'Edit' && kind === 'mealplan') createMealPlanModal(i);
      else if (act === 'Edit' && kind === 'recipe') createRecipeModal(i);
      else if (act === 'Edit' && kind === 'recipebook') recipeBookEditor(i);
      else if (act === 'Edit' && kind === 'metricgroup') createMetricGroupModal(i);
      else if (act === 'Edit' && kind === 'sessiontype') createSessionTypeModal(i);
      else if (act === 'Edit' && kind === 'package') createPackageModal(i);
    }
    function extraAct(act, b) {
      var i = parseInt(b.getAttribute('data-i'), 10);
      var memberIdx = parseInt(b.getAttribute('data-member'), 10);
      if (act === 'issue-edit') { createIssueModal(i); return; }
      if (act === 'issue-delete') { deleteRecordAt(ISSUES, i, 'issue'); return; }
      if (act === 'workout-open') { workoutDetailModal(i); return; }
      if (act === 'section-open') { sectionDetailModal(i); return; }
      if (act === 'task-open') { taskDetailModal(i); return; }
      if (act === 'recipe-open') { recipeDetailModal(i); return; }
      if (act === 'recipe-edit') { createRecipeModal(i); return; }
      if (act === 'recipe-delete') { deleteRecordAt(RECIPES, i, 'recipe'); return; }
      if (act === 'ingredient-edit') { createIngredientModal(i); return; }
      if (act === 'book-open') { recipeBookDetailModal(i); return; }
      if (act === 'book-edit') { recipeBookEditor(i); return; }
      if (act === 'book-delete') { deleteRecordAt(RECIPE_BOOKS, i, 'recipe book'); return; }
      if (act === 'metricgroup-open') { metricGroupDetailModal(i); return; }
      if (act === 'metricgroup-edit') { createMetricGroupModal(i); return; }
      if (act === 'metricgroup-delete') { deleteRecordAt(METRIC_GROUPS, i, 'metric group'); return; }
      if (act === 'difficulty-level-edit') { difficultyLevelEditor(i); return; }
      if (act === 'manage-tags' || act === 'manage-diet-tags') { taxonomyManagerModal(act === 'manage-diet-tags' ? 'diet' : 'tag'); return; }
      if (act === 'manage-calorie-tags') { taxonomyManagerModal('calorie'); return; }
      if (act === 'manage-recipe-categories') { taxonomyManagerModal('recipeCategory'); return; }
      if (act === 'manage-muscles') { taxonomyManagerModal('muscle'); return; }
      if (act === 'manage-categories') { taxonomyManagerModal('category'); return; }
      if (act === 'program-edit') { createProgramModal2(i); return; }
      if (act === 'program-delete') {
        deleteRecordAt(PROGRAMS, i, 'program', function () { S.adminPage = 'programs'; });
        return;
      }
      if (act === 'prog-day-add') { programDayEditor(S.programIdx, null); return; }
      if (act === 'prog-day-edit') { programDayEditor(S.programIdx, i); return; }
      if (act === 'prog-day-delete') {
        var programForDay = PROGRAMS[S.programIdx];
        if (programForDay && programForDay.days[i]) {
          var dayToDelete = programForDay.days[i];
          confirmDelete('training day', dayToDelete.n, function () {
            var currentDayIdx = programForDay.days.indexOf(dayToDelete);
            if (currentDayIdx > -1) programForDay.days.splice(currentDayIdx, 1);
            programForDay.dpw = Math.max(1, programForDay.days.length);
            renderAdmin();
            persistLocalChange();
            toast(tr('toast.trainingDayDeleted', { name: dayToDelete.n }));
          });
        }
        return;
      }
      if (act === 'prog-exercise-swap') { programExerciseSwap(i, parseInt(b.getAttribute('data-ex'), 10)); return; }
      if (act === 'prog-exercise-add') { programExerciseEditor(S.programIdx, i, null); return; }
      if (act === 'prog-exercise-edit') {
        programExerciseEditor(S.programIdx, i, parseInt(b.getAttribute('data-ex'), 10));
        return;
      }
      if (act === 'prog-exercise-delete') {
        var programForExercise = PROGRAMS[S.programIdx];
        var exerciseDay = programForExercise && programForExercise.days[i];
        var exerciseIdx = parseInt(b.getAttribute('data-ex'), 10);
        if (exerciseDay && exerciseDay.ex[exerciseIdx]) {
          var exerciseToDelete = exerciseDay.ex[exerciseIdx];
          confirmDelete('program exercise', exerciseToDelete[0], function () {
            var currentExerciseIdx = exerciseDay.ex.indexOf(exerciseToDelete);
            if (currentExerciseIdx > -1) exerciseDay.ex.splice(currentExerciseIdx, 1);
            renderAdmin();
            persistLocalChange();
            toast(tr('toast.exerciseRemoved', { name: exerciseDay.n }));
          });
        }
        return;
      }
      if (act === 'plan-edit') { createMealPlanModal(i); return; }
      if (act === 'plan-delete') {
        deleteRecordAt(MEALPLANS, i, 'meal plan', function () { S.adminPage = 'mealplans'; });
        return;
      }
      if (act === 'plan-meal-add') { mealPlanMealEditor(S.planIdx, null); return; }
      if (act === 'plan-meal-edit') { mealPlanMealEditor(S.planIdx, i); return; }
      if (act === 'plan-meal-delete') {
        var planForMeal = MEALPLANS[S.planIdx];
        if (planForMeal && planForMeal.meals[i]) {
          var mealToDelete = planForMeal.meals[i];
          confirmDelete('meal', mealToDelete[0] + '-' + mealToDelete[1], function () {
            var currentMealIdx = planForMeal.meals.indexOf(mealToDelete);
            if (currentMealIdx > -1) planForMeal.meals.splice(currentMealIdx, 1);
            renderAdmin();
            persistLocalChange();
            toast(tr('toast.mealRemoved', { name: planForMeal.n }));
          });
        }
        return;
      }
      if (act === 'faq-delete') {
        deleteRecordAt(HELP_VIDEOS, S.helpIdx, 'FAQ article', function () {
          S.helpIdx = Math.max(0, Math.min(S.helpIdx, HELP_VIDEOS.length - 1));
        });
        return;
      }
      if (act === 'edit-document') {
        addDocumentModal(i, parseInt(b.getAttribute('data-doc'), 10));
        return;
      }
      if (act === 'booking-open') { bookingDetailModal(i); return; }
      if (act === 'booking-edit') { bookSessionModal(BOOKING_ACTIVITIES[i] ? BOOKING_ACTIVITIES[i].format : '1:1', i); return; }
      if (act === 'booking-delete') { rowMenuAction('booking', i, 'Delete'); return; }
      if (act === 'sessiontype-edit') { createSessionTypeModal(i); return; }
      if (act === 'sessiontype-delete') { deleteRecordAt(SESSION_TYPES, i, 'session type'); return; }
      if (act === 'schedule-edit') { createScheduleModal(i); return; }
      if (act === 'schedule-delete') { deleteRecordAt(BOOKING_SCHEDULES, i, 'schedule'); return; }
      if (act === 'schedule-apply') {
        var scheduleToApply = BOOKING_SCHEDULES[i];
        if (scheduleToApply) {
          AVAILABILITY.splice.apply(AVAILABILITY, [0, AVAILABILITY.length].concat(cloneRecord(scheduleToApply.days || [])));
          S.bookingTimezone = scheduleToApply.timezone;
          renderAdmin();
          toast(tr('toast.scheduleApplied', { name: scheduleToApply.n }));
        }
        return;
      }
      if (act === 'blocked-edit') { blockedTimeModal(i); return; }
      if (act === 'blocked-delete') { deleteRecordAt(BLOCKED_TIMES, i, 'blocked time'); return; }
      if (act === 'onboarding-add') { onboardingEditor(null); return; }
      if (act === 'onboarding-delete') { deleteRecordAt(ONBOARDING_CARDS, i, 'onboarding step'); return; }
      if (act === 'forum-edit') { createForumModal(i); return; }
      if (act === 'forum-delete') {
        deleteRecordAt(FORUMS, i, 'forum', function () {
          S.forumIdx = Math.max(0, Math.min(S.forumIdx || 0, FORUMS.length - 1));
        });
        return;
      }
      if (act === 'forum-post-edit') { forumPostEditor(S.forumIdx || 0, i); return; }
      if (act === 'forum-post-delete') {
        var forumForPost = FORUMS[S.forumIdx || 0];
        if (forumForPost && forumForPost.posts[i]) {
          var postToDelete = forumForPost.posts[i];
          confirmDelete('forum post', postToDelete.text.slice(0, 60), function () {
            var currentPostIdx = forumForPost.posts.indexOf(postToDelete);
            if (currentPostIdx > -1) forumForPost.posts.splice(currentPostIdx, 1);
            renderAdmin();
            persistLocalChange();
            toast(tr('toast.forum_post_deleted'));
          });
        }
        return;
      }
      if (act === 'package-edit') { createPackageModal(i); return; }
      if (act === 'package-delete') { deleteRecordAt(PACKAGES, i, 'package'); return; }
      if (act === 'coach-add') { coachBioEditor(null); return; }
      if (act === 'coach-edit') { coachBioEditor(i); return; }
      if (act === 'coach-delete') { deleteRecordAt(COACH_BIOS, i, 'coach bio'); return; }
      if (act === 'goal-edit') { goalsModal('goal', memberIdx, i); return; }
      if (act === 'countdown-edit') { goalsModal('countdown', memberIdx, i); return; }
      if (act === 'goal-delete' || act === 'countdown-delete') {
        var goalMember = USERS[memberIdx];
        if (goalMember) {
          normalizeMember(goalMember);
          var goalRecords = act === 'goal-delete' ? goalMember.goals : goalMember.countdowns;
          var goalRecord = goalRecords[i];
          if (goalRecord) confirmDelete(act === 'goal-delete' ? 'goal' : 'countdown', goalRecord.n, function () {
            var currentGoalIdx = goalRecords.indexOf(goalRecord);
            if (currentGoalIdx > -1) goalRecords.splice(currentGoalIdx, 1);
            renderAdmin();
            toast(act === 'goal-delete' ? tr('toast.goalDeletedFor', { name: goalMember.n }) : tr('toast.countdownDeletedFor', { name: goalMember.n }));
          });
        }
        return;
      }
      if (act === 'client-feature-group') {
        var groupMember = USERS[parseInt(b.getAttribute('data-i'), 10)];
        var groupKey = b.getAttribute('data-k');
        if (groupMember) {
          normalizeMember(groupMember);
          var groupSettings = groupMember.clientSettings;
          var on = !featureGroupOn(groupSettings, groupKey);
          (b.getAttribute('data-children') || '').split(',').filter(Boolean).forEach(function (child) {
            groupSettings[child] = on;
          });
          refreshFeatureMasters(groupSettings);
          renderAdmin();
          toast(clientSwitchSentence(groupKey, on, groupMember.n));
        }
        return;
      }
      if (act === 'open-client') {
        S.clientId = b.getAttribute('data-id');
        S.clientTab = 'overview';
        goAdmin('client');
        return;
      }
      if (act === 'client-file-add') { clientFileModal(b.getAttribute('data-key'), parseInt(b.getAttribute('data-i'), 10), null); return; }
      if (act === 'client-file-edit') { clientFileModal(b.getAttribute('data-key'), parseInt(b.getAttribute('data-i'), 10), parseInt(b.getAttribute('data-file'), 10)); return; }
      if (act === 'client-file-delete') {
        var fileMember = USERS[parseInt(b.getAttribute('data-i'), 10)];
        var fileKey = b.getAttribute('data-key');
        var fileIdx = parseInt(b.getAttribute('data-file'), 10);
        var fileList = fileMember && fileMember[fileKey];
        if (fileList && fileList[fileIdx]) {
          var fileRecord = fileList[fileIdx];
          confirmDelete(fileKey === 'medicalResults' ? 'medical result' : 'screenshot', fileRecord.title || fileRecord.n, function () {
            var at = fileList.indexOf(fileRecord);
            if (at > -1) fileList.splice(at, 1);
            renderAdmin();
            toast(tr('toast.deleted'));
          });
        }
        return;
      }
      if (act === 'card-block-up' || act === 'card-block-down') {
        moveCardBlock(b.getAttribute('data-block'), act === 'card-block-up' ? -1 : 1);
        return;
      }
      if (act === 'card-block-remove') { setCardBlockHidden(b.getAttribute('data-block'), true); return; }
      if (act === 'card-block-add') { cardBlockPicker(); return; }
      if (act === 'client-note-edit') { clientNoteEditor(memberIdx); return; }
      if (act === 'client-metric-edit') { clientMetricEditor(memberIdx, i); return; }
      if (act === 'client-metric-delete') {
        var metricMember = USERS[memberIdx];
        if (metricMember) {
          normalizeMember(metricMember);
          var metricRecord = metricMember.metrics[i];
          if (metricRecord) confirmDelete('client metric', metricRecord.n, function () {
            var currentMetricIdx = metricMember.metrics.indexOf(metricRecord);
            if (currentMetricIdx > -1) metricMember.metrics.splice(currentMetricIdx, 1);
            renderAdmin();
            persistLocalChange();
            toast(tr('toast.metricRemoved', { name: metricMember.n }));
          });
        }
        return;
      }
      if (act === 'client-task-edit') { addYourTaskModal(memberIdx, i); return; }
      if (act === 'client-task-delete') {
        var taskMember = USERS[memberIdx];
        if (taskMember) {
          normalizeMember(taskMember);
          var taskRecord = taskMember.assignedTasks[i];
          if (taskRecord) confirmDelete('client task', taskRecord.n, function () {
            var currentTaskIdx = taskMember.assignedTasks.indexOf(taskRecord);
            if (currentTaskIdx > -1) taskMember.assignedTasks.splice(currentTaskIdx, 1);
            renderAdmin();
            persistLocalChange();
            toast(tr('toast.taskRemoved', { name: taskMember.n }));
          });
        }
        return;
      }
      if (act === 'client-task-toggle') {
        var toggleMember = USERS[memberIdx];
        if (toggleMember) {
          normalizeMember(toggleMember);
          var toggleTask = toggleMember.assignedTasks[i];
          if (toggleTask) {
            toggleTask.status = toggleTask.status === 'Done' ? 'Pending' : 'Done';
            renderAdmin();
          }
        }
        return;
      }
      if (act === 'workout-day-edit') { clientWorkoutDayEditor(memberIdx, i); return; }
      if (act === 'workout-day-delete') {
        var workoutMember = USERS[memberIdx];
        if (workoutMember) {
          normalizeMember(workoutMember);
          var workoutDay = workoutMember.workoutCalendar[i];
          if (workoutDay) confirmDelete('workout day', workoutDay.n, function () {
            var currentWorkoutIdx = workoutMember.workoutCalendar.indexOf(workoutDay);
            if (currentWorkoutIdx > -1) workoutMember.workoutCalendar.splice(currentWorkoutIdx, 1);
            renderAdmin();
            persistLocalChange();
            toast(tr('toast.workoutDayRemoved', { name: workoutMember.n }));
          });
        }
        return;
      }
      if (act === 'meal-option-edit') { clientMealOptionEditor(memberIdx, b.getAttribute('data-slot'), i); return; }
      if (act === 'meal-option-add') { clientMealOptionEditor(memberIdx, b.getAttribute('data-slot'), null); return; }
      if (act === 'meal-option-delete') {
        var mealMember = USERS[memberIdx];
        var mealSlot = b.getAttribute('data-slot');
        if (mealMember) {
          normalizeMember(mealMember);
          var mealOption = (mealMember.mealOptions[mealSlot] || [])[i];
          if (mealOption) confirmDelete('meal option', mealOption.n, function () {
            var currentMealOptionIdx = mealMember.mealOptions[mealSlot].indexOf(mealOption);
            if (currentMealOptionIdx > -1) mealMember.mealOptions[mealSlot].splice(currentMealOptionIdx, 1);
            renderAdmin();
            persistLocalChange();
            toast(tr('toast.mealOptionRemoved', { name: mealMember.n }));
          });
        }
        return;
      }
      if (act === 'macro-targets-edit') { macroTargetsEditor(memberIdx); return; }
      if (act === 'food-entry-edit') { foodJournalEditor(memberIdx, i); return; }
      if (act === 'food-entry-add') { foodJournalEditor(memberIdx, null); return; }
      if (act === 'food-entry-delete') {
        var foodMember = USERS[memberIdx];
        if (foodMember) {
          normalizeMember(foodMember);
          var foodEntry = foodMember.foodJournal[i];
          if (foodEntry) confirmDelete('food journal entry', foodEntry.n, function () {
            var currentFoodIdx = foodMember.foodJournal.indexOf(foodEntry);
            if (currentFoodIdx > -1) foodMember.foodJournal.splice(currentFoodIdx, 1);
            renderAdmin();
            persistLocalChange();
            toast(tr('toast.foodEntryDeleted', { name: foodMember.n }));
          });
        }
        return;
      }
      if (act === 'progress-photo-edit') { progressPhotoEditor(memberIdx, i); return; }
      if (act === 'progress-photo-add') { progressPhotoEditor(memberIdx, null); return; }
      if (act === 'pay-add') { paymentModal(memberIdx); return; }
      if (act === 'pay-delete') {
        var payMember = USERS[memberIdx];
        var payEntry = payMember && payMember.payments && (payMember.payments.entries || [])[i];
        if (payEntry) confirmDelete('payment', payEntry.note || paymentKindLabel(payEntry.kind) + ' ' + egp(payEntry.amount), function () {
          API.del('/api/payments/' + payEntry.id).then(function () {
            reloadClientPayments(payMember);
            toast(tr('payments.deleted'));
          }, apiErrorToast);
        });
        return;
      }
      if (act === 'progress-photo-delete') {
        var photoMember = USERS[memberIdx];
        if (photoMember) {
          normalizeMember(photoMember);
          var photoRecord = photoMember.progressPhotos[i];
          if (photoRecord) confirmDelete('progress photo', photoRecord.n, function () {
            var currentPhotoIdx = photoMember.progressPhotos.indexOf(photoRecord);
            if (currentPhotoIdx > -1) photoMember.progressPhotos.splice(currentPhotoIdx, 1);
            renderAdmin();
            persistLocalChange();
            toast(tr('toast.progressPhotoDeleted', { name: photoMember.n }));
          });
        }
        return;
      }
      if (act === 'initial-answer-edit') { initialAnswerEditor(memberIdx, b.getAttribute('data-key')); return; }
      if (act === 'checkin-entry-edit') { checkinEntryEditor(memberIdx, i); return; }
      if (act === 'checkin-entry-delete') {
        var checkinMember = USERS[memberIdx];
        if (checkinMember && checkinMember.forms.checkins && checkinMember.forms.checkins[i]) {
          var checkinEntry = checkinMember.forms.checkins[i];
          confirmDelete('weekly check-in', fmtDate(checkinEntry.date), function () {
            var currentCheckinIdx = checkinMember.forms.checkins.indexOf(checkinEntry);
            if (currentCheckinIdx > -1) checkinMember.forms.checkins.splice(currentCheckinIdx, 1);
            checkinMember.forms.checkin = checkinMember.forms.checkins.length
              ? checkinMember.forms.checkins[checkinMember.forms.checkins.length - 1].date : null;
            renderAdmin();
            persistLocalChange();
            toast(tr('toast.checkinDeleted', { name: checkinMember.n }));
          });
        }
        return;
      }
      if (act === 'manage-segments') manageSegmentsModal();
      else if (act === 'workout-analytics') workoutAnalyticsModal(7);
      else if (act === 'hide-filters') { S.showFilters = !S.showFilters; renderAdmin(); }
      else if (act === 'sessiontype-move') moveListRowBy(SESSION_TYPES, parseInt(b.getAttribute('data-i'), 10), parseInt(b.getAttribute('data-d'), 10));
      else if (act === 'sessiontype-active') toggleListRowActive(SESSION_TYPES, parseInt(b.getAttribute('data-i'), 10));
      else if (act === 'package-move') moveListRowBy(PACKAGES, parseInt(b.getAttribute('data-i'), 10), parseInt(b.getAttribute('data-d'), 10));
      else if (act === 'package-active') toggleListRowActive(PACKAGES, parseInt(b.getAttribute('data-i'), 10));
      else if (act === 'create-group') genericAddModal(tr('toast2.createGroup'), [['name', tr('toast2.groupName'), tr('toast2.groupNamePlaceholder'), 1]], function (v) {
        var name = String((v && v.name) || '').trim();
        if (!name) return;
        // The row is written before the screen says it worked: a group that only
        // exists in this tab is a group the next reload takes away.
        API.post('/api/r/client-groups', { n: name }).then(function () {
          return loadClientGroups();
        }).then(function () {
          toast(tr('toast.groupCreated', { name: name }));
          render();
        }, function (err) {
          var code = err && (err.code || (err.payload && err.payload.code));
          if (code === 'already_exists' || (err && err.status === 409)) toast(tr('toast2.groupExists'));
          else toast(tr('toast2.groupFailed'));
        });
      });
      else if (act === 'learn-segments') toast(tr('toast.segments_group_clients_by_attributes'));
      else if (act === 'broadcast') toast(tr('toast.broadcast_opens_in_your_real'));
      else if (act === 'compose') toast(tr('toast.pick_a_client_from_the'));
      else if (act === 'inbox-saved') toast(tr('toast.saved_replies_live_in_your'));
      else if (act === 'inbox-send') {
        var inboxInput = document.getElementById('inbox-msg');
        var inboxText = inboxInput ? inboxInput.value.trim() : '';
        if (!inboxText) { if (inboxInput) inboxInput.focus(); return; }
        if (!S.inboxMemberId) { toast(tr('chat.noConversations')); return; }
        if (inboxInput) inboxInput.value = '';
        // The message is the app's, not WhatsApp's: it is written to the server
        // and shown in the thread. Opening WhatsApp stays the button beside it.
        zfInboxSend(S.inboxMemberId, inboxText).catch(function (err) {
          if (inboxInput && !inboxInput.value) inboxInput.value = inboxText;
          apiErrorToast(err);
        });
      }
      else if (act === 'wo-clear-tag') { S.woTag = 'All'; renderAdmin(); }
      else if (act === 'ing-clear-tag') { S.ingTag = 'All'; renderAdmin(); }
      else if (act === 'cal-add-manual' || act === 'cal-add-template') {
        var calMember = USERS[parseInt(b.getAttribute('data-i'), 10)] || USERS[S.clientIdx];
        if (act === 'cal-add-template') {
          openModal(modalHead(tr('calendar.addFromTemplate')) +
            '<div style="display:grid;gap:.55rem">' + WORKOUTS.map(function (w) {
              return '<button class="tpl-row" data-cal-template="' + esc(w.n) + '"><b>' + esc(w.n) + '</b><span class="meta">' + countLabel(w.ex, 'exercise') + '</span></button>';
            }).join('') + '</div>');
          document.querySelectorAll('[data-cal-template]').forEach(function (row) {
            row.addEventListener('click', function () {
              if (calMember) calMember.lw = { date: todayStr(), coach: calMember.coach || '', plan: row.getAttribute('data-cal-template') };
              closeModal(); renderAdmin();
              toast(tr('toast.workoutAddedToCalendar', { name: calMember ? calMember.n : tr('toast.aClient'), template: row.getAttribute('data-cal-template') }));
            });
          });
        } else {
          var workoutName = prompt(tr('toast2.workoutNameFor', { name: calMember ? calMember.n : tr('label.client') }));
          if (workoutName && workoutName.trim() && calMember) {
            calMember.lw = { date: todayStr(), coach: calMember.coach || '', plan: workoutName.trim() };
            persistLocalChange();
            renderAdmin(); toast(tr('toast.workoutAdded', { name: workoutName.trim() }));
          }
        }
      }
      else if (act === 'faq-edit') createFaqModal(S.helpIdx);
      else if (act === 'prog-day-move') {
        var program = PROGRAMS[S.programIdx];
        var dayIdx = parseInt(b.getAttribute('data-i'), 10);
        var target = dayIdx + parseInt(b.getAttribute('data-v'), 10);
        if (program && target >= 0 && target < program.days.length) {
          var movedDay = program.days.splice(dayIdx, 1)[0];
          program.days.splice(target, 0, movedDay);
          persistLocalChange();
          renderAdmin(); toast(tr('toast.trainingDayMoved', { name: movedDay.n }));
        }
      }
      else if (act === 'form-open') formBuilderModal(parseInt(b.getAttribute('data-i'), 10));
      else if (act === 'difficulty-open') { S.exLevel = b.getAttribute('data-v'); S.adminPage = 'exercises'; renderAdmin(); }
      else if (act === 'difficulty-edit') createExerciseModal(parseInt(b.getAttribute('data-i'), 10));
      else if (act === 'course-add') courseModal(null);
      else if (act === 'course-edit') courseModal(parseInt(b.getAttribute('data-i'), 10));
      else if (act === 'course-visibility') {
        var course = COURSES[parseInt(b.getAttribute('data-i'), 10)];
        if (course) { course.visible = !course.visible; renderAdmin(); toast(course.n + (course.visible ? ' is now visible to clients with Courses on.' : ' is hidden from clients.')); }
      }
      else if (act === 'course-delete') deleteRecordAt(COURSES, parseInt(b.getAttribute('data-i'), 10), 'course');
      else if (act === 'book-pdf') exportRecipeBook(parseInt(b.getAttribute('data-i'), 10));
      else if (act === 'create-workout') createWorkoutModal();
      else if (act === 'create-section') createSectionModal();
      else if (act === 'create-task') createTaskModal();
      else if (act === 'term-add-row') {
        var rows = document.getElementById('term-custom-rows');
        var row = document.createElement('div');
        row.className = 'term-custom';
        row.style.cssText = 'display:flex;gap:.5rem;margin-bottom:.5rem';
        row.innerHTML = '<input class="input" data-custom-from maxlength="40" placeholder="' + tr('settings.wordAsIs') + '" style="flex:1" />' +
          '<input class="input" data-custom-to maxlength="30" placeholder="Word you want instead" style="flex:1" />';
        rows.appendChild(row);
        var first = row.querySelector('[data-custom-from]');
        if (first) first.focus();
      }
      else if (act === 'save-workspace') {
        API.put('/api/settings', {
          workspace_logo: document.getElementById('ws-logo').value.trim(),
          workspace_website: document.getElementById('ws-website').value.trim(),
          workspace_address: document.getElementById('ws-address').value.trim(),
          workspace_currency: document.getElementById('ws-currency').value,
          workspace_week_start: document.getElementById('ws-week').value
        }).then(function (saved) {
          applySettings(saved.settings);
          toast(tr('toast.workspace_saved'));
          refreshAdmin('settings');
        }).catch(apiErrorToast);
      }
      else if (act === 'save-terminology') {
        var terms = {};
        document.querySelectorAll('[data-term]').forEach(function (input) {
          var word = input.getAttribute('data-term');
          var value = input.value.trim();
          if (value && value.toLowerCase() !== word.toLowerCase()) terms[word] = value;
        });
        var custom = [];
        document.querySelectorAll('#term-custom-rows .term-custom').forEach(function (row) {
          var from = (row.querySelector('[data-custom-from]') || {}).value || '';
          var to = (row.querySelector('[data-custom-to]') || {}).value || '';
          if (from.trim() && to.trim()) custom.push([from.trim(), to.trim()]);
        });
        if (custom.length) terms.__custom = custom;
        API.put('/api/settings', { terminology: JSON.stringify(terms) }).then(function (saved) {
          applySettings(saved.settings);
          toast(tr('toast.terminology_saved'));
          refreshAdmin('settings');
        }).catch(apiErrorToast);
      }
      else if (act === 'term-reset') {
        API.put('/api/settings', { terminology: '{}' }).then(function (saved) {
          applySettings(saved.settings);
          toast(tr('toast.the_app_uses_the_default'));
          refreshAdmin('settings');
        }).catch(apiErrorToast);
      }
      else if (act === 'save-social') {
        var platforms = {};
        ['tiktok', 'youtube', 'facebook'].forEach(function (key) {
          var el = document.getElementById('set-' + key);
          if (el && el.value.trim()) platforms[key] = el.value.trim();
        });
        API.put('/api/settings', {
          social_instagram: document.getElementById('set-ig').value.trim().replace(/^@+/, '').slice(0, 30),
          social_platforms: JSON.stringify(platforms)
        }).then(function (saved) {
          applySettings(saved.settings);
          toast(tr('toast.social_sharing_saved'));
          refreshAdmin('settings');
        }).catch(apiErrorToast);
      }
      else if (act === 'save-form-links') {
        API.put('/api/settings', {
          welcome_form_url: document.getElementById('form-link-welcome').value.trim(),
          extra_form_url: document.getElementById('form-link-extra').value.trim()
        }).then(function (saved) {
          applySettings(saved.settings);
          toast(tr('toast.form_links_saved'));
          refreshAdmin('forms');
        }).catch(apiErrorToast);
      }
      else if (act === 'task-assign') taskAssignModal(parseInt(b.getAttribute('data-i'), 10));
      else if (act === 'kb-add') kbEditor();
      else if (act === 'kb-edit') kbEditor(parseInt(b.getAttribute('data-i'), 10));
      else if (act === 'kb-delete') {
        var kbIdx = parseInt(b.getAttribute('data-i'), 10);
        var kbArticle = KB_ARTICLES[kbIdx];
        if (kbArticle && window.confirm(tr('toast2.confirmDeleteQuestion'))) {
          KB_ARTICLES.splice(kbIdx, 1);
          renderAdmin();
          flushChanges().then(function () { toast(tr('toast.question_deleted')); }, apiErrorToast);
        }
      }
      else if (act === 'create-form') createFormModal();
      else if (act === 'create-ingredient') createIngredientModal();
      else if (act === 'create-recipebook') createRecipeBookModal();
      else if (act === 'create-metricgroup') createMetricGroupModal();
      else if (act === 'create-recipe') createRecipeModal();
      else if (act === 'create-article') createFaqModal();
      else if (act === 'create-tag') taxonomyManagerModal(S.adminPage === 'recipes' || S.adminPage === 'mealplans' ? 'diet' : 'tag');
      else if (act === 'add-booking') bookSessionModal('1:1');
      else if (act === 'create-session-type') createSessionTypeModal();
      else if (act === 'connect-calendar') {
        var calendarUrl = prompt('Calendar feed URL (leave empty to disconnect)', S.connectedCalendarUrl || '');
        if (calendarUrl != null) {
          S.connectedCalendarUrl = calendarUrl.trim();
          toast(S.connectedCalendarUrl ? tr('toast2.calendarConnected') : tr('toast2.calendarDisconnected'));
        }
      }
      else if (act === 'cal-today') renderAdmin();
      else if (act === 'save-availability') {
        var timezoneSelect = document.getElementById('booking-timezone');
        if (timezoneSelect) S.bookingTimezone = timezoneSelect.value;
        var hoursWrite = flushChanges();
        var timezoneWrite = API.put('/api/settings', { timezone: S.bookingTimezone || 'Africa/Cairo (UTC+2)' });
        Promise.all([hoursWrite, timezoneWrite]).then(function () {
          renderAdmin();
          toast(tr('toast.availability_saved'));
        }).catch(apiErrorToast);
      }
      else if (act === 'edit-onboarding') onboardingEditor(parseInt(b.getAttribute('data-i'), 10));
      else if (act === 'trial') toast(tr('toast.this_feature_is_not_active'));
      else if (act === 'forum-attach') {
        var attachmentInput = document.getElementById('forum-attachment');
        if (attachmentInput) {
          attachmentInput.value = b.getAttribute('data-v') + ': ';
          attachmentInput.focus();
        }
      }
      else if (act === 'forum-invite') {
        var inviteForum = FORUMS[S.forumIdx || 0];
        var inviteText = 'Join ' + (inviteForum ? inviteForum.n : 'the community') + ' inside the ZF Coaching app.';
        if (navigator.clipboard) navigator.clipboard.writeText(inviteText);
        toast(tr('toast.invite_text_copied_send_it'));
      }
      else if (act === 'forum-post-btn') {
        var input = document.getElementById('forum-post');
        var text = input ? input.value.trim() : '';
        if (!text) { toast(tr('toast.write_something_first')); return; }
        var attachment = document.getElementById('forum-attachment');
        FORUMS[S.forumIdx || 0].posts.unshift({
          who: COACH.name, when: 'Just now', text: text,
          attachment: attachment ? attachment.value.trim() : ''
        });
        persistLocalChange();
        renderAdmin(); toast(tr('toast.postedTo', { name: FORUMS[S.forumIdx || 0].n }));
      }
      else if (act === 'create-package') createPackageModal();
      else if (act === 'save-payment-setup') {
        var paymentBox = {
          payment_business: document.getElementById('payment-business').value.trim(),
          payment_method: document.getElementById('payment-method').value,
          payment_account: document.getElementById('payment-account').value.trim()
        };
        API.put('/api/settings', paymentBox).then(function (saved) {
          applySettings(saved.settings);
          renderAdmin();
          toast(tr('toast.payment_setup_saved'));
        }).catch(apiErrorToast);
      }
      else if (act === 'create-sequence') toast(tr('toast.sequences_are_not_active_on'));
      else if (act === 'sess-tab') toast(tr('toast.this_tab_opens_here_once'));
      else if (act === 'add-metric') addNewMetricModal();
      else if (act === 'manage-metrics') manageMetricsModal();
      else if (act === 'create-forum') createForumModal();
      else if (act === 'add-schedule') createScheduleModal();
      else if (act === 'add-blocked') blockedTimeModal();
      else if (act === 'book-group') bookSessionModal('Group');
      else if (act === 'add-goal') goalsModal('goal', parseInt(b.getAttribute('data-i'), 10));
      else if (act === 'add-countdown') goalsModal('countdown', parseInt(b.getAttribute('data-i'), 10));
      else if (act === 'book-session') bookSessionModal('1:1');
      else if (act === 'add-your-task') addYourTaskModal(parseInt(b.getAttribute('data-i'), 10));
      else if (act === 'update-results') clientMetricEditor(parseInt(b.getAttribute('data-i'), 10), null);
      else if (act === 'copy-week') {
        var copyMember = USERS[parseInt(b.getAttribute('data-i'), 10)];
        if (copyMember) {
          normalizeMember(copyMember);
          // One console-wide clipboard: copying on one client and pasting on
          // another is the whole point, so it cannot live on either client.
          MEAL_CLIPBOARD = { from: copyMember.n, options: cloneRecord(copyMember.mealOptions) };
          toast(tr('toast.mealsCopied', { name: copyMember.n }));
        }
      }
      else if (act === 'paste-week') {
        var pasteMember = USERS[parseInt(b.getAttribute('data-i'), 10)];
        if (pasteMember) {
          normalizeMember(pasteMember);
          if (MEAL_CLIPBOARD && MEAL_CLIPBOARD.options) {
            pasteMember.mealOptions = cloneRecord(MEAL_CLIPBOARD.options);
            renderAdmin();
            toast(tr('toast.mealsPasted', { from: MEAL_CLIPBOARD.from, name: pasteMember.n }));
          } else toast(tr('toast.press_copy_week_on_a'));
        }
      }
      else if (act === 'gen-meals') generateMealsModal(parseInt(b.getAttribute('data-i'), 10));
      else if (act === 'cal-history') workoutHistoryModal(parseInt(b.getAttribute('data-i'), 10));
      else if (act === 'welcome-copy') {
        var welcomeMember = USERS[parseInt(b.getAttribute('data-i'), 10)];
        if (!welcomeFormUrl()) { toast(tr('toast.no_welcome_form_link_set')); return; }
        if (navigator.clipboard) navigator.clipboard.writeText(welcomeFormUrl());
        toast(tr('toast.welcomeLinkCopied', { name: welcomeMember ? tr('toast.nameSuffix', { name: welcomeMember.n }) : '' }));
      }
      else if (act === 'finish-member' || act === 'unfinish-member') {
        var finMember = USERS[parseInt(b.getAttribute('data-i'), 10)];
        if (finMember) {
          var isFin = act === 'finish-member';
          API.patch('/api/clients/' + finMember.id, { finished: isFin }).then(function () {
            finMember.finished = isFin;
            toast(isFin ? finMember.n + ' moved to Finished clients.' : finMember.n + ' is back in the working list.');
            refreshAdmin('users');
          }).catch(apiErrorToast);
        }
      }
      else if (act === 'dash-shortcut') {
        S.userFilter = b.getAttribute('data-filter');
        goAdmin('users');
      }
      else if (act === 'welcome-send') {
        var sendMember = USERS[parseInt(b.getAttribute('data-i'), 10)];
        if (sendMember) {
          var sendStamp = todayStr();
          if (sendMember.forms.welcome !== 'Done') sendMember.forms.welcome = 'Sent';
          if (!sendMember.forms.welcomeSentAt) sendMember.forms.welcomeSentAt = sendStamp;
          API.patch('/api/clients/' + sendMember.id, { forms: { welcome: sendMember.forms.welcome, welcomeSentAt: sendMember.forms.welcomeSentAt } }).catch(apiErrorToast);
          var welcomeUrl = welcomeFormUrl();
          var welcomeText = 'Hello ' + sendMember.n + ', welcome to ZF Coaching.'
            + (welcomeUrl ? ' Please fill in your Welcome form here: ' + welcomeUrl : ' Your coach will send you the Welcome form link shortly.');
          window.open(waLink(sendMember.ph) + '?text=' + encodeURIComponent(welcomeText), '_blank');
          renderAdmin();
          toast(tr('toast.welcomeSent', { name: sendMember.n }));
        }
      }
      else if (act === 'checkin-send') {
        var checkinMember = USERS[parseInt(b.getAttribute('data-i'), 10)];
        if (checkinMember) {
          window.open(waLink(checkinMember.ph) + '?text=' + encodeURIComponent('Hello ' + checkinMember.n + ', it is time for your Weekly Check-in. Open the ZF Coaching app, go to Forms, and fill it in, it takes two minutes.'), '_blank');
          toast(tr('toast.checkinSent', { name: checkinMember.n }));
        }
      }
      else if (act === 'initial-answers') initialAnswersModal(parseInt(b.getAttribute('data-i'), 10));
      else if (act === 'open-member-plan') openMemberPlanModal(parseInt(b.getAttribute('data-i'), 10), b.getAttribute('data-kind'));
      else if (act === 'medical-view') medicalModal(parseInt(b.getAttribute('data-i'), 10));
      else if (act === 'clear-day-filters') { S.lastActFilter = null; S.lastWoFilter = null; renderAdmin(); }
      else if (act === 'ex-group-level') { S.exGroupLevel = !S.exGroupLevel; renderAdmin(); }
      else if (act === 'ex-clear-tag') { S.exTag = 'All'; renderAdmin(); }
      else if (act === 'cal-prev-month') { S.calMonthOffset = (S.calMonthOffset || 0) - 1; renderAdmin(); }
      else if (act === 'cal-next-month') { S.calMonthOffset = (S.calMonthOffset || 0) + 1; renderAdmin(); }
      else if (act === 'progress-photos') progressPhotosModal(parseInt(b.getAttribute('data-i'), 10));
      else if (act === 'request-photos') {
        var reqMember = USERS[S.clientIdx];
        if (reqMember) window.open(waLink(reqMember.ph) + '?text=' + encodeURIComponent('Hello ' + reqMember.n + ', please send your progress photos for this week.'), '_blank');
      }
      else if (act === 'add-document') addDocumentModal(parseInt(b.getAttribute('data-i'), 10));
      else if (act === 'delete-document') {
        var docMember = USERS[parseInt(b.getAttribute('data-i'), 10)];
        var docIdx = parseInt(b.getAttribute('data-doc'), 10);
        if (docMember && docMember.documents[docIdx]) {
          var documentRecord = docMember.documents[docIdx];
          confirmDelete('document', documentRecord.title, function () {
            var currentDocIdx = docMember.documents.indexOf(documentRecord);
            if (currentDocIdx > -1) docMember.documents.splice(currentDocIdx, 1);
            renderAdmin();
            persistLocalChange();
            toast(tr('toast.document_deleted'));
          });
        }
      }
      else if (act === 'client-unit') {
        var unitMember = USERS[parseInt(b.getAttribute('data-i'), 10)];
        if (unitMember) {
          var unitKey = b.getAttribute('data-k');
          var unitValue = b.getAttribute('data-v');
          unitMember.clientSettings[unitKey] = unitValue;
          var unitBody = {};
          unitBody[unitKey] = unitValue;
          // Written before the toast, so "saved" is a fact rather than a hope.
          API.patch('/api/clients/' + unitMember.id, { clientSettings: unitBody }).then(function () {
            renderAdmin();
            toast(tr('toast.unitsSavedFor', { name: unitMember.n }));
          }).catch(apiErrorToast);
        }
      }
      else if (act === 'client-feature') {
        var featMember = USERS[parseInt(b.getAttribute('data-i'), 10)];
        if (featMember) {
          var featureKey = b.getAttribute('data-k');
          featMember.clientSettings[featureKey] = !featMember.clientSettings[featureKey];
          // one item off means its group is no longer fully on
          refreshFeatureMasters(featMember.clientSettings);
          renderAdmin();
          toast(clientSwitchSentence(featureKey, !!featMember.clientSettings[featureKey], featMember.n));
        }
      }
      else if (act === 'save-program') {
        var sourceMember = USERS[S.clientIdx];
        var programName = prompt('Program name', sourceMember && sourceMember.lw ? sourceMember.lw.plan : 'New program');
        if (programName && programName.trim()) {
          var templateDays = sourceMember ? cloneRecord(sourceMember.workoutCalendar || []).map(function (day) {
            return { n: day.n, ex: [[day.plan || day.n, day.status || 'Planned', day.rest || '60 sec']] };
          }) : [];
          // A client with no days on his calendar still has a session today, and
          // that is what the coach means by his block. Save it as one day rather
          // than a template with nothing in it.
          if (!templateDays.length && sourceMember) {
            var todaySession = (sourceMember.tracking && sourceMember.tracking.workoutSession) || [];
            if (todaySession.length) {
              templateDays = [{
                n: (sourceMember.lw && sourceMember.lw.plan) || 'Saved session',
                ex: todaySession.map(function (exercise) {
                  return [exercise.name, (exercise.sets || 3) + ' × ' + (exercise.reps || 10), (sourceMember.clientSettings && sourceMember.clientSettings.workoutRestSeconds ? sourceMember.clientSettings.workoutRestSeconds : 90) + 's'];
                })
              }];
            }
          }
          // This said "saved" while only touching the page's own list. It is a
          // real program now, written before the toast says so.
          API.post('/api/r/programs', {
            n: programName.trim(), level: 'All Levels', weeks: 1, dpw: Math.max(1, templateDays.length), members: 0,
            desc: 'Saved from ' + (sourceMember ? sourceMember.n : 'client') + ' training block.',
            focus: '', coverName: '', recent: 'Today',
            days: templateDays
          }).then(function (savedProgram) {
            PROGRAMS.unshift(savedProgram);
            renderAdmin();
            toast(tr('toast.blockSavedAsTemplate', { name: programName.trim() }));
          }).catch(apiErrorToast);
        }
      }
    }
    function bindPageExtra() {
      document.querySelectorAll('[data-pop-btn]').forEach(function (b) {
        b.addEventListener('click', function (e) {
          e.stopPropagation();
          var kind = b.getAttribute('data-pop-btn');
          if (kind === 'cat' || kind === 'status' || kind === 'group' || kind === 'lastact' || kind === 'lastwo') openClientFilterPop(b, kind);
          else if (kind === 'datacol') { S.colOpen = true; b.classList.add('on'); openDataColumnPop(b); }
          else if (kind === 'exfilter') openExerciseFilterPop(b);
          else if (kind === 'extags' || kind === 'libtags') openTagsPop(b);
          else if (kind === 'libfilter' || kind === 'recipefilter') openExerciseFilterPop(b);
          else if (kind === 'bookingadd') {
            var bmenu = openPop(b, '<button data-bk="1">' + tr('bindPageExtra.add1on1') + '</button><button data-bk="g">' + tr('bindPageExtra.addGroup') + '</button><button data-bk="b">' + tr('blockedTime.add') + '</button>', 'ev-rowmenu');
            bmenu.querySelectorAll('[data-bk]').forEach(function (x) {
              x.addEventListener('click', function () {
                closeEvLayers();
                var k = x.getAttribute('data-bk');
                if (k === 'g') bookSessionModal('Group'); else if (k === 'b') blockedTimeModal(); else bookSessionModal('1:1');
              });
            });
          }
          else if (kind === 'addclient') {
            var menu = openPop(b, '<button data-add-single>' + tr('usersUi.addSingle') + '</button><button data-add-multi>' + tr('usersUi.addMultiple') + '</button>', 'ev-rowmenu');
            menu.querySelector('[data-add-single]').addEventListener('click', function () { closeEvLayers(); createUserModal(); });
            menu.querySelector('[data-add-multi]').addEventListener('click', function () { closeEvLayers(); importModal(); });
          }
        });
      });
      document.querySelectorAll('[data-open-file]').forEach(function (b) {
        b.addEventListener('click', function () {
          API.fileUrl(b.getAttribute('data-open-file')).then(function (url) { window.open(url, '_blank'); })
            .catch(function () { toast(tr('toast.that_file_could_not_be')); });
        });
      });
      document.querySelectorAll('[data-rowmenu]').forEach(function (b) {
        b.addEventListener('click', function (e) {
          e.stopPropagation();
          openRowMenu(b, b.getAttribute('data-rowmenu'), parseInt(b.getAttribute('data-i'), 10));
        });
      });
      document.querySelectorAll('[data-toggle]').forEach(function (b) {
        b.addEventListener('click', function () { b.classList.toggle('on'); });
      });
      document.querySelectorAll('[data-calweeks]').forEach(function (b) {
        b.addEventListener('click', function () { S.calWeeks = parseInt(b.getAttribute('data-calweeks'), 10); renderAdmin(); });
      });
      document.querySelectorAll('[data-inbox-sel]').forEach(function (b) {
        b.addEventListener('click', function () { S.inboxSel = parseInt(b.getAttribute('data-inbox-sel'), 10); renderAdmin(); });
      });
      document.querySelectorAll('[data-inbox-chip]').forEach(function (b) {
        b.addEventListener('click', function () { S.inboxChip = b.getAttribute('data-inbox-chip'); renderAdmin(); });
      });
      var iq2 = document.getElementById('inbox-q');
      if (iq2) iq2.addEventListener('input', function () {
        S.inboxQ = iq2.value;
        var q = iq2.value.toLowerCase();
        document.querySelectorAll('.ev-conv').forEach(function (row) {
          row.style.display = row.textContent.toLowerCase().indexOf(q) > -1 ? '' : 'none';
        });
      });
      document.querySelectorAll('[data-forum-tab]').forEach(function (b) {
        b.addEventListener('click', function () { S.forumTab = b.getAttribute('data-forum-tab'); renderAdmin(); });
      });
      document.querySelectorAll('[data-forum-select]').forEach(function (b) {
        b.addEventListener('click', function () {
          S.forumIdx = parseInt(b.getAttribute('data-forum-select'), 10);
          renderAdmin();
        });
      });
      [['booking-view', 'bookingView'], ['booking-trainer', 'bookingTrainer'], ['booking-client', 'bookingClient'], ['booking-timezone', 'bookingTimezone']].forEach(function (pair) {
        var select = document.getElementById(pair[0]);
        if (select) select.addEventListener('change', function () {
          S[pair[1]] = select.value;
          renderAdmin();
        });
      });
      document.querySelectorAll('[data-client-settings-tab]').forEach(function (button) {
        button.addEventListener('click', function () {
          S.clientSettingsTab = button.getAttribute('data-client-settings-tab');
          renderAdmin();
        });
      });
      document.querySelectorAll('[data-client-metric-view]').forEach(function (button) {
        button.addEventListener('click', function () {
          S.clientMetricView = button.getAttribute('data-client-metric-view');
          renderAdmin();
        });
      });
      document.querySelectorAll('[data-client-meal-view]').forEach(function (button) {
        button.addEventListener('click', function () {
          S.clientMealView = button.getAttribute('data-client-meal-view');
          renderAdmin();
        });
      });
      document.querySelectorAll('[data-client-timezone]').forEach(function (select) {
        select.addEventListener('change', function () {
          var member = USERS[parseInt(select.getAttribute('data-client-timezone'), 10)];
          if (member) saveClientSetting(member, 'timezone', select.value, tr('toast.timezoneSavedFor', { name: member.n }));
        });
      });
      document.querySelectorAll('[data-client-setting-text]').forEach(function (input) {
        input.addEventListener('change', function () {
          var member = USERS[parseInt(input.getAttribute('data-i'), 10)];
          if (member) saveClientSetting(member, input.getAttribute('data-client-setting-text'), input.value.trim(), 'Client setting saved for ' + member.n + '.');
        });
      });
      document.querySelectorAll('[data-client-setting-day]').forEach(function (input) {
        input.addEventListener('change', function () {
          var member = USERS[parseInt(input.getAttribute('data-i'), 10)];
          if (member) saveClientSetting(member, input.getAttribute('data-client-setting-day'), parseInt(input.value, 10) || 0, 'Check-in day saved for ' + member.n + '.');
        });
      });
      document.querySelectorAll('[data-client-setting-time]').forEach(function (input) {
        input.addEventListener('change', function () {
          var member = USERS[parseInt(input.getAttribute('data-i'), 10)];
          if (member) saveClientSetting(member, input.getAttribute('data-client-setting-time'), input.value || '09:00', 'Check-in time saved for ' + member.n + '.');
        });
      });
      document.querySelectorAll('[data-client-setting-number]').forEach(function (input) {
        input.addEventListener('change', function () {
          var member = USERS[parseInt(input.getAttribute('data-i'), 10)];
          if (member) saveClientSetting(member, input.getAttribute('data-client-setting-number'), parseInt(input.value, 10) || 0, 'Client setting saved for ' + member.n + '.');
        });
      });
      document.querySelectorAll('[data-avail-from]').forEach(function (input) {
        input.addEventListener('change', function () {
          AVAILABILITY[parseInt(input.getAttribute('data-avail-from'), 10)].from = input.value;
        });
      });
      document.querySelectorAll('[data-avail-to]').forEach(function (input) {
        input.addEventListener('change', function () {
          AVAILABILITY[parseInt(input.getAttribute('data-avail-to'), 10)].to = input.value;
        });
      });
      document.querySelectorAll('[data-pa-filter]').forEach(function (box) {
        box.addEventListener('change', function () {
          S.paFilters = Array.prototype.map.call(document.querySelectorAll('[data-pa-filter]:checked'), function (x) { return x.getAttribute('data-pa-filter'); });
          renderAdmin();
        });
      });
      var paQ = document.getElementById('pa-q');
      if (paQ) paQ.addEventListener('input', function () {
        S.paQ = paQ.value;
        var pos = paQ.selectionStart;
        renderAdmin();
        var fresh = document.getElementById('pa-q');
        if (fresh) { fresh.focus(); fresh.setSelectionRange(pos, pos); }
      });
      document.querySelectorAll('[data-ingtagfilter]').forEach(function (b) {
        b.addEventListener('click', function () {
          var tag = b.getAttribute('data-ingtagfilter');
          S.ingTag = S.ingTag === tag ? 'All' : tag;
          renderAdmin();
        });
      });
      document.querySelectorAll('[data-ingsort]').forEach(function (b) {
        b.addEventListener('click', function () { S.ingSort = b.getAttribute('data-ingsort'); renderAdmin(); });
      });
      [['course-q', 'courseQ'], ['doc-q', 'docQ']].forEach(function (pair) {
        var input = document.getElementById(pair[0]);
        if (input) input.addEventListener('input', function () {
          S[pair[1]] = input.value;
          var pos = input.selectionStart;
          renderAdmin();
          var fresh = document.getElementById(pair[0]);
          if (fresh) { fresh.focus(); fresh.setSelectionRange(pos, pos); }
        });
      });
      document.querySelectorAll('[data-prog-day]').forEach(function (card) {
        if (!card.dataset.zfPickBound) {
          card.dataset.zfPickBound = '1';
          card.addEventListener('click', function (ev) {
            if (ZF_PICKED == null) return;
            if (ev.target.closest && ev.target.closest('button, a, input, select, textarea')) return;
            zfAddPickedToDay(card);
          });
        }
        card.addEventListener('dragstart', function (e) { e.dataTransfer.setData('text/plain', card.getAttribute('data-prog-day')); });
        card.addEventListener('dragover', function (e) { e.preventDefault(); });
        card.addEventListener('drop', function (e) {
          e.preventDefault();
          var program = PROGRAMS[S.programIdx]; if (!program) return;
          // Only a day index reorders days. An exercise dropped on the card is
          // the document-level handler's job, and parseInt('zf-exercise:3') is
          // NaN, which would have moved the wrong day.
          var raw = e.dataTransfer.getData('text/plain');
          if (!/^\d+$/.test(raw)) return;
          var from = parseInt(raw, 10);
          var to = parseInt(card.getAttribute('data-prog-day'), 10);
          var moved = program.days.splice(from, 1)[0];
          program.days.splice(to, 0, moved);
          renderAdmin(); toast(tr('toast.trainingDayMoved', { name: moved.n }));
        });
      });
      document.querySelectorAll('[data-forms-tab]').forEach(function (b) {
        b.addEventListener('click', function () { S.formsTab = b.getAttribute('data-forms-tab'); renderAdmin(); });
      });
      document.querySelectorAll('[data-ondemand-tab]').forEach(function (b) {
        b.addEventListener('click', function () { S.ondemandTab = b.getAttribute('data-ondemand-tab'); renderAdmin(); });
      });
      document.querySelectorAll('[data-quick-check]').forEach(function (b) {
        b.addEventListener('click', function () {
          var id = b.getAttribute('data-quick-check');
          S.quickChecks[id] = !S.quickChecks[id];
          renderAdmin();
        });
      });
      document.querySelectorAll('[data-avail-toggle]').forEach(function (b) {
        b.addEventListener('click', function () {
          var a = AVAILABILITY[parseInt(b.getAttribute('data-avail-toggle'), 10)];
          a.on = !a.on; renderAdmin();
        });
      });
      document.querySelectorAll('[data-onboard-toggle]').forEach(function (b) {
        b.addEventListener('click', function () {
          var c = ONBOARDING_CARDS[parseInt(b.getAttribute('data-onboard-toggle'), 10)];
          c.on = !c.on; renderAdmin();
          toast(c.n + (c.on ? ' turned on.' : ' turned off.'));
        });
      });
      [['wo-q', 'woQ'], ['sec-q', 'secQ'], ['task-q', 'taskQ'], ['ing-q', 'ingQ'], ['rb-q', 'rbQ'], ['mg-q', 'mgQ']].forEach(function (pair) {
        var el = document.getElementById(pair[0]);
        if (el) el.addEventListener('input', function () {
          S[pair[1]] = el.value;
          var pos = el.selectionStart;
          renderAdmin();
          var again = document.getElementById(pair[0]);
          if (again) { again.focus(); again.setSelectionRange(pos, pos); }
        });
      });
    }

    function dlgHead(t, sub, back) {
      return (back ? '<button class="dlg-back" data-dlg-back>‹ ' + tr('label.back') + '</button>' : '') +
        '<h2 style="font-size:1.25rem;margin:.1rem 0 .9rem">' + t + '</h2>' +
        (sub ? '<p class="dlg-sub">' + sub + '</p>' : '');
    }
    function onBack(fn) { var b = document.querySelector('[data-dlg-back]'); if (b) b.addEventListener('click', fn); }
    function wireSwitches(root) {
      (root || document).querySelectorAll('.switch').forEach(function (s) {
        s.addEventListener('click', function () { s.classList.toggle('on'); });
      });
    }
    function switchHtml(on) { return '<button type="button" class="switch' + (on ? ' on' : '') + '" role="switch" aria-checked="' + !!on + '"></button>'; }
    function gateBtn(inputId, btnId) {
      var inp = document.getElementById(inputId), btn = document.getElementById(btnId);
      if (!inp || !btn) return;
      function sync() { btn.disabled = !inp.value.trim(); }
      inp.addEventListener('input', sync); sync();
    }
    function ownerShareHtml(owner, share) {
      var owners = [COACH.name + ' (You)'].concat(COACH_BIOS.map(function (coach) { return coach.n; }));
      var ownerValue = owner === COACH.name ? COACH.name + ' (You)' : (owner || owners[0]);
      return '<div><label class="field">' + tr('share.owner') + '</label><select class="input" id="owner-share-owner">' + optionListHtml(owners, ownerValue) + '</select></div>' +
        '<div><label class="field">' + tr('share.shareWithOrg') + '</label><select class="input" id="owner-share-share">' +
          optionListLabelledHtml(['Private to owner', 'Shared with org'], share || 'Private to owner', shareValueLabel) + '</select></div>';
    }
    // A photo saved after this change is the key of a stored file, not a data URL.
    function zfIsFileKey(value) {
      return typeof value === 'string' && /^fil[A-Za-z0-9_-]{6,}/.test(value);
    }
    var zfFileUrls = {};
    function zfHydrateFiles() {
      document.querySelectorAll('img[data-file-key]').forEach(function (img) {
        var key = img.getAttribute('data-file-key');
        if (!key || img.getAttribute('data-zf-loaded') === key) return;
        img.setAttribute('data-zf-loaded', key);
        if (zfFileUrls[key]) { img.src = zfFileUrls[key]; return; }
        API.fileUrl(key).then(function (url) {
          zfFileUrls[key] = url;
          document.querySelectorAll('img[data-file-key="' + key + '"]').forEach(function (each) { each.src = url; });
        }).catch(function () { img.setAttribute('data-zf-failed', '1'); });
      });
    }
    function zfImgAttr(value) {
      return zfIsFileKey(value) ? 'data-file-key="' + esc(value) + '"' : 'src="' + esc(value || '') + '"';
    }
    // One place for the size rule, so the message a coach sees is the server's.
    function zfUploadFile(file, done) {
      if (!file) return;
      if (file.size > 10 * 1024 * 1024) {
        toast(tr('toast.fileTooLarge', { size: (file.size / (1024 * 1024)).toFixed(1) }));
        return;
      }
      API.upload(file).then(done).catch(function (err) { toast(err.message || tr('uploadFile.failed')); });
    }
    function uploadBoxHtml(btnLabel) {
      return '<div class="upload-box"><span>' + tr('upload.dropHere') + '</span><span style="color:var(--ink-3)">' + tr('upload.or') + '</span>' +
        '<button type="button" class="btn primary sm" data-upload-img>' + btnLabel + '</button></div>';
    }
    function wireUpload(onFile) {
      document.querySelectorAll('[data-upload-img]').forEach(function (button) {
        button.addEventListener('click', function () {
          var fileInput = document.createElement('input');
          fileInput.type = 'file';
          fileInput.accept = 'image/*';
          fileInput.addEventListener('change', function () {
            if (!fileInput.files || !fileInput.files[0]) return;
            var fileName = fileInput.files[0].name;
            button.textContent = fileName;
            if (onFile) onFile(fileName);
          });
          fileInput.click();
        });
      });
    }

    var WORKOUT_TEMPLATES = [
      { n: 'Steady State Cardio', ex: 15, sec: 3 }, { n: 'Bodyweight Strength', ex: 15, sec: 3 },
      { n: '30:15 Interval Training', ex: 21, sec: 4 }, { n: 'Machine Cardio', ex: 5, sec: 3 },
      { n: 'Upper Body Strength', ex: 14, sec: 3 }, { n: 'Lower Body Strength', ex: 12, sec: 3 },
      { n: 'Full Body Circuit', ex: 16, sec: 4 }, { n: 'Core & Conditioning', ex: 10, sec: 2 }
    ];




    function chooseMetricsModal(preselected, onSave) {
      var sel = (preselected || []).slice();
      openModal(dlgHead(tr('metric.chooseMetrics'), '', true) +
        '<div class="searchbox" style="flex:none;margin-bottom:1rem"><span class="mag">' + I.search + '</span><input class="input" id="cm-q" placeholder="' + tr('metric.searchMetrics') + '" /></div>' +
        '<div class="scroll-body"><table class="users" style="min-width:0"><thead><tr><th></th><th>' + tr('metric.colMetrics') + '</th><th>' + tr('label.type') + '</th><th>' + tr('label.unit') + '</th></tr></thead>' +
        '<tbody id="cm-body"></tbody></table></div>' +
        '<div class="dlg-foot"><button type="button" class="dlg-back" id="cm-manage">' + tr('clientRecord.manageMetrics') + '</button><span class="spacer"></span>' +
        '<button class="btn primary" id="cm-save" disabled>' + tr('label.save') + '</button></div>', true);
      onBack(function () { onSave(sel); });
      function draw() {
        var q = document.getElementById('cm-q').value.toLowerCase();
        document.getElementById('cm-body').innerHTML = METRIC_CATALOG.filter(function (m) {
          return !q || m[0].toLowerCase().indexOf(q) > -1;
        }).map(function (m) {
          return '<tr><td><input type="checkbox" data-metric="' + esc(m[0]) + '"' + (sel.indexOf(m[0]) > -1 ? ' checked' : '') + ' style="width:17px;height:17px;accent-color:var(--ev-blue)" /></td>' +
            '<td>' + esc(m[0]) + '</td><td>' + m[1] + '</td><td>' + m[2] + '</td></tr>';
        }).join('');
        document.querySelectorAll('[data-metric]').forEach(function (box) {
          box.addEventListener('change', function () {
            var name = box.getAttribute('data-metric');
            if (box.checked) { if (sel.indexOf(name) < 0) sel.push(name); }
            else sel = sel.filter(function (x) { return x !== name; });
            document.getElementById('cm-save').disabled = !sel.length;
          });
        });
        document.getElementById('cm-save').disabled = !sel.length;
      }
      document.getElementById('cm-q').addEventListener('input', draw);
      draw();
      document.getElementById('cm-manage').addEventListener('click', function () { manageMetricsModal(); });
      document.getElementById('cm-save').addEventListener('click', function () { onSave(sel); });
    }












    function repeatSessionModal(currentRepeat, onSave, onCancel) {
      var days = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];
      var selectedDay = days.filter(function (day) { return currentRepeat && currentRepeat.indexOf(day) > -1; })[0] || 'Sun';
      var frequency = currentRepeat && currentRepeat.indexOf('Every 2 weeks') > -1 ? 'Every 2 weeks'
        : currentRepeat && currentRepeat.indexOf('Monthly') > -1 ? 'Monthly' : 'Weekly';
      openModal(dlgHead(tr('repeatSession.title')) +
        '<div style="display:grid;gap:1rem">' +
        '<div><label class="field">' + tr('label.repeat') + '</label><select class="input" id="rep-frequency">' +
          optionListLabelledHtml(['Weekly', 'Every 2 weeks', 'Monthly'], frequency, function (value) {
            return value === 'Weekly' ? tr('repeatSession.weekly') : value === 'Monthly' ? tr('repeatSession.monthly') : tr('repeatSession.every2Weeks');
          }) + '</select></div>' +
        '<div><label class="field">' + tr('repeatSession.onDayLabel') + '</label><div class="day-pick">' +
          days.map(function (day) { return '<button type="button" data-day="' + day + '" style="width:auto;min-width:56px;padding:0 .45rem;font-size:.78rem"' + (day === selectedDay ? ' class="on"' : '') + '>' + esc(weekdayLabel(day)) + '</button>'; }).join('') + '</div></div>' +
        '<div><label class="field">' + tr('repeatSession.endsLabel') + '</label><div style="display:grid;gap:.5rem">' +
        '<label style="display:flex;gap:.5rem;align-items:center"><input type="radio" name="rep-end" value="sessions" checked style="accent-color:var(--ev-blue)" /> ' + tr('repeatSession.after') + ' <input class="input" id="rep-count" type="number" min="1" max="52" value="12" style="width:80px" /> <span id="rep-count-word">' + pluralWord(12, 'session') + '</span></label>' +
        '<label style="display:flex;gap:.5rem;align-items:center"><input type="radio" name="rep-end" value="date" style="accent-color:var(--ev-blue)" /> ' + tr('repeatSession.onDate') + ' <input class="input" id="rep-end-date" type="date" style="width:auto" /></label></div></div>' +
        '<p id="rep-summary" style="color:var(--ink-2);font-size:.88rem"></p>' +
        '<div class="dlg-foot"><span class="spacer"></span><button class="btn" id="rep-cancel">' + tr('label.cancel') + '</button>' +
        '<button class="btn primary" id="rep-save">' + tr('label.save') + '</button></div></div>');
      function repeatLabel() {
        var endMode = document.querySelector('input[name="rep-end"]:checked').value;
        var ending = endMode === 'date' && document.getElementById('rep-end-date').value
          ? 'until ' + fmtDate(document.getElementById('rep-end-date').value)
          : (parseInt(document.getElementById('rep-count').value, 10) || 12) + ' sessions';
        return document.getElementById('rep-frequency').value + ' on ' + selectedDay + ', ' + ending;
      }
      function syncSummary() {
        document.getElementById('rep-summary').textContent = tr('repeatSession.summary', { text: repeatSummaryLabel(repeatLabel()) });
        var countWord = document.getElementById('rep-count-word');
        if (countWord) countWord.textContent = pluralWord(parseInt(document.getElementById('rep-count').value, 10) || 12, 'session');
      }
      // This panel sits outside the admin scope that defines --ev-blue, so the
      // chosen day carries its own colours instead of relying on the class alone.
      function paintDays() {
        document.querySelectorAll('[data-day]').forEach(function (button) {
          var on = button.getAttribute('data-day') === selectedDay;
          button.classList.toggle('on', on);
          button.style.background = on ? 'var(--ember)' : '';
          button.style.borderColor = on ? 'var(--ember)' : '';
          button.style.color = on ? '#fff' : '';
        });
      }
      document.querySelectorAll('[data-day]').forEach(function (button) {
        button.addEventListener('click', function () {
          selectedDay = button.getAttribute('data-day');
          paintDays();
          syncSummary();
        });
      });
      ['rep-frequency', 'rep-count', 'rep-end-date'].forEach(function (id) {
        document.getElementById(id).addEventListener('input', syncSummary);
        document.getElementById(id).addEventListener('change', syncSummary);
      });
      document.querySelectorAll('input[name="rep-end"]').forEach(function (radio) { radio.addEventListener('change', syncSummary); });
      paintDays();
      syncSummary();
      document.getElementById('rep-cancel').addEventListener('click', function () {
        if (onCancel) onCancel(); else bookSessionModal();
      });
      document.getElementById('rep-save').addEventListener('click', function () {
        var label = repeatLabel();
        if (onSave) onSave(label);
        else { bookSessionModal(); toast(tr('repeatSession.saved')); }
      });
    }

    function blockedTimeModal(editIdx) {
      var existing = editIdx == null ? null : BLOCKED_TIMES[editIdx];
      openModal(dlgHead(existing ? tr('blockedTime.edit') : tr('blockedTime.add')) +
        '<form id="bt-form" style="display:grid;gap:.9rem">' +
        '<div><label class="field">' + tr('blockedTime.date') + '</label><input class="input" id="bt-date" type="date" value="' + esc(existing ? existing.date : new Date().toISOString().slice(0, 10)) + '" /></div>' +
        '<div class="grid c2" style="gap:.85rem"><div><label class="field">' + tr('blockedTime.startTime') + '</label><input class="input" id="bt-from" type="time" value="' + esc(existing ? existing.from : '12:00') + '" /></div>' +
        '<div><label class="field">' + tr('blockedTime.endTime') + '</label><input class="input" id="bt-to" type="time" value="' + esc(existing ? existing.to : '14:00') + '" /></div></div>' +
        '<div><label class="field">' + tr('blockedTime.reason') + '</label><input class="input" id="bt-reason" placeholder="' + tr('blockedTime.labelPlaceholder') + '" value="' + esc(existing ? existing.reason : '') + '" /></div>' +
        '<div class="set-row"><div class="grow"><b>' + tr('blockedTime.repeatWeekly') + '</b></div><span id="bt-repeat-wrap">' + switchHtml(existing ? !!existing.repeatWeekly : false) + '</span></div>' +
        '<div class="dlg-foot"><span class="spacer"></span><button class="btn" type="button" data-close>' + tr('label.cancel') + '</button>' +
        '<button class="btn primary" type="submit">' + (existing ? tr('common.saveChanges') : tr('label.add')) + '</button></div></form>');
      wireSwitches();
      document.getElementById('bt-form').addEventListener('submit', function (e) {
        e.preventDefault();
        var record = {
          date: document.getElementById('bt-date').value,
          from: document.getElementById('bt-from').value,
          to: document.getElementById('bt-to').value,
          reason: document.getElementById('bt-reason').value.trim() || 'Unavailable',
          repeatWeekly: document.querySelector('#bt-repeat-wrap .switch').classList.contains('on')
        };
        if (record.to <= record.from) { toast(tr('blockedTime.endAfterStart')); return; }
        if (existing) Object.assign(existing, record);
        else BLOCKED_TIMES.unshift(record);
        closeModal(); S.adminPage = 'availability'; renderAdmin();
        toast(existing ? tr('blockedTime.updated') : tr('blockedTime.added'));
      });
    }


    function createScheduleModal(editIdx) {
      var existing = editIdx == null ? null : BOOKING_SCHEDULES[editIdx];
      var scheduleDays = existing ? cloneRecord(existing.days || AVAILABILITY) : cloneRecord(AVAILABILITY);
      openModal(dlgHead(existing ? tr('schedule.edit') : tr('schedule.create')) +
        '<form id="cs-form"><div class="scroll-body" style="display:grid;gap:.9rem">' +
        '<div><label class="field">' + tr('schedule.name') + '</label><input class="input" id="cs-name" placeholder="' + tr('schedule.nameHint') + '" value="' + (existing ? esc(existing.n) : '') + '" /></div>' +
        '<div><label class="field">' + tr('pages.availability.timezone') + '</label><select class="input" id="cs-timezone">' +
          optionListHtml(['Africa/Cairo (UTC+2)', 'Asia/Riyadh (UTC+3)', 'Asia/Dubai (UTC+4)'], existing ? existing.timezone : S.bookingTimezone || 'Africa/Cairo (UTC+2)') + '</select></div>' +
        scheduleDays.map(function (day, dayIdx) {
          return '<div class="set-row" style="border-bottom:1px solid var(--line)"><b style="min-width:64px">' + esc(weekdayLabel(day.d)) + '</b>' +
            '<input class="input" type="time" value="' + day.from + '" style="width:auto" data-schedule-from="' + dayIdx + '" />' +
            '<span style="color:var(--ink-3)">-</span><input class="input" type="time" value="' + day.to + '" style="width:auto" data-schedule-to="' + dayIdx + '" />' +
            '<span class="spacer" style="flex:1"></span><span data-schedule-toggle="' + dayIdx + '">' + switchHtml(day.on) + '</span></div>';
        }).join('') +
        '</div><div class="dlg-foot"><span class="spacer"></span><button class="btn" type="button" data-close>' + tr('label.cancel') + '</button>' +
        '<button class="btn primary" type="submit" id="cs-create" disabled>' + (existing ? tr('common.saveChanges') : tr('label.create')) + '</button></div></form>', true);
      wireSwitches();
      gateBtn('cs-name', 'cs-create');
      document.getElementById('cs-form').addEventListener('submit', function (e) {
        e.preventDefault();
        scheduleDays.forEach(function (day, dayIdx) {
          day.from = document.querySelector('[data-schedule-from="' + dayIdx + '"]').value;
          day.to = document.querySelector('[data-schedule-to="' + dayIdx + '"]').value;
          day.on = document.querySelector('[data-schedule-toggle="' + dayIdx + '"] .switch').classList.contains('on');
        });
        var record = {
          n: document.getElementById('cs-name').value.trim(),
          timezone: document.getElementById('cs-timezone').value,
          days: scheduleDays
        };
        if (existing) Object.assign(existing, record);
        else BOOKING_SCHEDULES.unshift(record);
        closeModal(); S.adminPage = 'availability'; renderAdmin();
        toast(existing ? tr('schedule.updated', { name: record.n }) : tr('schedule.created', { name: record.n }));
      });
    }

    function generateMealsModal(memberIdx) {
      var member = USERS[memberIdx == null ? S.clientIdx : memberIdx];
      if (!member) return;
      normalizeMember(member);
      var targets = member.macroTargets;
      var totalMacroCalories = Math.max(1, targets.p * 4 + targets.c * 4 + targets.f * 9);
      var proteinShare = Math.round(targets.p * 4 / totalMacroCalories * 100);
      var carbsShare = Math.round(targets.c * 4 / totalMacroCalories * 100);
      openModal(dlgHead('Generate Meals') +
        '<div style="display:grid;gap:1rem">' +
        '<div><label class="field">' + tr('generateMeals.targetWeek') + '</label><select class="input" id="gm-week">' + optionListHtml(['This week', 'Next week'], 'This week') + '</select></div>' +
        '<div><label class="field">Macro Goal Priority</label><select class="input" id="gm-priority">' + optionListHtml(['All Macros', 'Protein', 'Calories'], 'All Macros') + '</select></div>' +
        '<div style="display:flex;gap:1.2rem;align-items:center">' +
        '<div style="width:104px;height:104px;border-radius:50%;background:conic-gradient(var(--macro-p) 0 ' + proteinShare + '%, var(--macro-c) ' + proteinShare + '% ' + (proteinShare + carbsShare) + '%, var(--macro-f) ' + (proteinShare + carbsShare) + '% 100%);display:grid;place-items:center;flex:none">' +
        '<div style="width:68px;height:68px;border-radius:50%;background:var(--surface);display:grid;place-items:center;text-align:center"><b style="font-size:.95rem">' + targets.kcal.toLocaleString('en-US') + '</b></div></div>' +
        '<div style="display:grid;gap:.35rem;font-size:.92rem">' +
        '<span><b style="color:var(--macro-p)">●</b> Protein ' + targets.p + ' g</span>' +
        '<span><b style="color:var(--macro-c)">●</b> Carbs ' + targets.c + ' g</span>' +
        '<span><b style="color:var(--macro-f)">●</b> Fat ' + targets.f + ' g</span>' +
        '<span style="color:var(--ink-2)">' + targets.kcal.toLocaleString('en-US') + ' kcal per day</span></div></div>' +
        '<div class="dlg-foot"><span class="spacer"></span><button class="btn" data-close>' + tr('label.cancel') + '</button>' +
        '<button class="btn primary" id="gm-go">' + tr('usersUi.generate') + '</button></div></div>');
      document.getElementById('gm-go').addEventListener('click', function () {
        var priority = document.getElementById('gm-priority').value;
        var weekLabel = document.getElementById('gm-week').value;
        // The recipes library is only in memory when its own screen has been
        // opened, so load it here rather than indexing an empty list.
        var build = function (recipes) {
          if (!recipes.length) { toast(tr('toast.your_recipe_library_is_empty')); return; }
          var rankedRecipes = recipes.slice().sort(function (a, b) {
            if (priority === 'Protein') return b.p - a.p;
            return Math.abs(a.kcal - targets.kcal / 4) - Math.abs(b.kcal - targets.kcal / 4);
          });
          ['Breakfast', 'Lunch', 'Dinner', 'Snack'].forEach(function (slot, slotIdx) {
            var recipe = rankedRecipes[slotIdx % rankedRecipes.length];
            member.mealOptions[slot] = [{
              n: recipe.n, kcal: recipe.kcal, p: recipe.p, c: recipe.c, f: recipe.f, note: 'Generated ' + weekLabel.toLowerCase()
            }];
          });
          closeModal(); renderAdmin();
          toast(tr('toast.mealsGenerated', { name: member.n }));
        };
        if (RECIPES && RECIPES.length) { build(RECIPES); return; }
        API.get('/api/r/recipes?all=1').then(function (data) {
          RECIPES = data.rows || [];
          build(RECIPES);
        }).catch(function () { toast(tr('toast.could_not_load_the_recipes')); });
      });
    }


    function createForumModal(editIdx, draft) {
      var existing = editIdx == null ? null : FORUMS[editIdx];
      var state = draft || {
        name: existing ? existing.n : '',
        desc: existing ? existing.desc || '' : '',
        memberChoice: existing ? existing.memberChoice || 'All clients' : 'All clients',
        coverName: existing ? existing.coverName || '' : ''
      };
      var dirty = false;
      openModal(dlgHead(existing ? tr('forum.edit') : tr('forum.create')) +
        '<form id="forum-form"><div class="scroll-body" style="display:grid;gap:.95rem">' +
        '<div><label class="field">' + tr('forum.coverImage') + '</label>' + uploadBoxHtml(state.coverName || tr('forum.uploadImage')) + '</div>' +
        '<div><label class="field">' + tr('forum.name') + '</label><input class="input" id="forum-name" placeholder="' + tr('forum.nameHint') + '" value="' + esc(state.name) + '" /></div>' +
        '<div><label class="field">' + tr('label.description') + '</label><textarea class="input" id="forum-desc" rows="3" placeholder="' + tr('forum.about') + '">' + esc(state.desc) + '</textarea></div>' +
        '<div><label class="field">' + tr('forum.addMembers') + '</label><select class="input" id="forum-members">' +
          ['All clients', 'Choose clients…', 'Nobody yet'].map(function (choice) {
            return '<option value="' + esc(choice) + '"' + (choice === state.memberChoice ? ' selected' : '') + '>' + esc(forumMemberLabel(choice)) + '</option>';
          }).join('') + '</select></div>' +
        '</div><div class="dlg-foot"><button type="button" class="dlg-back" id="forum-back">' + tr('forum.goBack') + '</button><span class="spacer"></span>' +
        '<button class="btn primary" type="submit" id="forum-create" disabled>' + (existing ? tr('common.saveChanges') : tr('forum.createAction')) + '</button></div></form>', true);
      wireUpload(function (fileName) { state.coverName = fileName; dirty = true; });
      gateBtn('forum-name', 'forum-create');
      function captureDraft() {
        state.name = document.getElementById('forum-name').value;
        state.desc = document.getElementById('forum-desc').value;
        state.memberChoice = document.getElementById('forum-members').value;
        return state;
      }
      ['forum-name', 'forum-desc', 'forum-members'].forEach(function (id) {
        document.getElementById(id).addEventListener('input', function () { dirty = true; });
        document.getElementById(id).addEventListener('change', function () { dirty = true; });
      });
      document.getElementById('forum-back').addEventListener('click', function () {
        if (!dirty) { closeModal(); return; }
        captureDraft();
        openModal(dlgHead(tr('session.discardChangesQ')) +
          '<p style="color:var(--ink-2)">' + tr('forum.unsaved') + '</p>' +
          '<div class="dlg-foot"><span class="spacer"></span><button class="btn" id="fd-keep">' + tr('label.cancel') + '</button>' +
          '<button class="btn danger" id="fd-yes">' + tr('session.discardChanges') + '</button></div>');
        document.getElementById('fd-keep').addEventListener('click', function () { createForumModal(editIdx, state); });
        document.getElementById('fd-yes').addEventListener('click', closeModal);
      });
      document.getElementById('forum-form').addEventListener('submit', function (e) {
        e.preventDefault();
        captureDraft();
        var record = {
          n: state.name.trim(), desc: state.desc.trim(),
          memberChoice: state.memberChoice, coverName: state.coverName,
          members: state.memberChoice === 'Nobody yet' ? 0 : USERS.filter(function (member) { return !member.archived; }).length
        };
        if (existing) Object.assign(existing, record);
        else {
          FORUMS.unshift(Object.assign({ posts: [] }, record));
          S.forumIdx = 0;
        }
        closeModal(); S.adminPage = 'forums'; renderAdmin();
        toast(existing ? tr('forum.updated', { name: record.n }) : tr('forums.created'));
        persistLocalChange();
      });
    }
