// The client screens: the list, one client, potential clients, the accounts
// screen and the check-in follow-up. Moved out of index.html in the split;
// the code is unchanged, only the file moved.

    // The list keeps 'All' in its own state; a person reads the Arabic word for it.
    function filterWord(value) {
      return !value || value === 'All' ? tr('clients.filterAll') : value;
    }
    function segmentTitle(name) {
      return name === 'All clients' ? tr('clients.allClients') : name;
    }
    // The list's own pager: the shell's one speaks English, and this screen speaks Arabic.
    // It counts the rows on screen against the total the server reported, so it
    // never claims to be showing rows it did not draw.
    function clientsPagination(rendered, total) {
      var label = rendered
        ? (rendered < total ? tr('usersUi.pageRange', { from: 1, to: rendered, total: total }) : tr('usersUi.pageRangeAll', { total: total }))
        : tr('usersUi.pageRangeEmpty', { total: total });
      return '<div class="ev-pagination"><span>' + label + '</span></div>';
    }
    // A count from the server when it has arrived, and the list's own count only
    // where the server has nothing to say.
    function statOf(key, fallback) {
      var stats = window.CLIENT_STATS;
      if (stats && typeof stats[key] === 'number') return stats[key];
      return fallback ? fallback() : '—';
    }
    // One number for "all clients" on this screen: the one the sidebar shows, from
    // the server. The title, the chips and the stats line used to count three
    // different things and disagree in front of the coach.
    function allClientsCount(fallback) {
      try {
        if (typeof clientCounts === 'function') {
          var counts = clientCounts();
          if (counts && typeof counts.all === 'number') return counts.all;
        }
      } catch (err) { /* fall through to what the list has */ }
      return fallback;
    }
    function pageUsers() {
      var members = USERS.filter(function (u) { return !u.archived && !u.finished; });
      var archived = USERS.filter(function (u) { return u.archived; });
      var finished = USERS.filter(function (u) { return u.finished && !u.archived; });
      var f = S.userFilter || 'all';
      var segName = tr(SEGMENT_NAMES[f] || 'clients.allClients');
      var shown = memberShownCount();
      function qchip(key, label, count) {
        var shownCount = count == null ? '-' : String(count);
        return '<button class="chip' + (f === key ? ' on' : '') + '" data-ufilter="' + key + '">' + label + ' (' + shownCount + ')</button>';
      }
      // The client list's groups. Every number is a count the server made over
      // all his clients, and clicking one filters the same list to those people.
      function groupChips() {
        var counted = (window.GROUP_COUNTS && window.GROUP_COUNTS.groups) || [];
        var byKey = {};
        counted.forEach(function (g) { byKey[g.key] = g.count; });
        var active = window.GROUP_COUNTS ? window.GROUP_COUNTS.active : null;
        var out = [qchip('all', tr('clients.allClients'), allClientsCount(active))];
        [['connected', tr('nav.connected')], ['offline', tr('nav.offline')], ['waiting-activation', tr('clients.waitingActivation')],
         ['need-programming', tr('clients.needProgramming')], ['expired', tr('clients.subscriptionFinished')], ['archived', tr('nav.archived')]
        ].forEach(function (pair) {
          out.push(qchip(pair[0], pair[1], Object.prototype.hasOwnProperty.call(byKey, pair[0]) ? byKey[pair[0]] : null));
        });
        return out.join('');
      }
      var stats = [
        // The header counts every client the server reported, not the page in front
        // of him, so the card that says 'total' reads the same number.
        // The six numbers are the server's, counted over every client. Counting
        // them here counted the page of a hundred and told the coach a lie about
        // the rest of the list.
        [tr('clients.totalClients'), statOf('total', function () { return allClientsCount(memberShownCount()); })],
        [tr('clients.newWorkout'), statOf('newWithoutPlan', null)],
        [tr('clients.newDiet'), statOf('newWithoutDiet', null)],
        [tr('clients.updateWorkout'), statOf('shareNeedsUpdate', null)],
        [tr('clients.updateDiet'), statOf('planNeedsUpdate', null)],
        [tr('clients.pendingQuizzes'), statOf('pendingForms', null)]
      ];
      var activeFilterCount = [S.catFilter && S.catFilter !== 'All', S.statusFilter && S.statusFilter !== 'All',
        S.groupFilter && S.groupFilter !== 'All', S.lastActFilter, S.lastWoFilter, f !== 'all'].filter(Boolean).length;
      // One control for every filter on the screen: the pills and the chips open
      // and close together, so there is never a tr('clients.showFilters') beside a "Filters".
      var narrowScreen = (window.innerWidth || 1024) < 1024;
      var chipsOpen = narrowScreen ? !!S.showChips : true;
      var filters = chipsOpen
        ? '<div class="ev-toolbar u-mb-_6rem">' +
            '<button class="ev-filter-pill" data-pop-btn="cat">' + tr('clients.filterCategory') + ' ' + esc(filterWord(S.catFilter)) + ' ' + ic('chevd') + '</button>' +
            '<button class="ev-filter-pill" data-pop-btn="status">' + tr('clients.filterStatus') + ' ' + esc(filterWord(S.statusFilter)) + ' ' + ic('chevd') + '</button>' +
            '<button class="ev-filter-pill" data-pop-btn="group">' + tr('clients.filterGroup') + ' ' + esc(filterWord(S.groupFilter)) + ' ' + ic('chevd') + '</button>' +
            '<button class="ev-filter-pill" data-pop-btn="lastact">' + tr('clients.colActivity') + (S.lastActFilter ? ': ' + S.lastActFilter.op + ' ' + S.lastActFilter.days + 'd' : '') + ' ' + ic('chevd') + '</button>' +
            '<button class="ev-filter-pill" data-pop-btn="lastwo">' + tr('clients.colWorkout') + (S.lastWoFilter ? ': ' + S.lastWoFilter.op + ' ' + S.lastWoFilter.days + 'd' : '') + ' ' + ic('chevd') + '</button>' +
            ((S.lastActFilter || S.lastWoFilter) ? '<button class="btn ghost sm u-c-ev-blue" data-act="clear-day-filters">' + tr('clients.clearDayFilters') + '</button>' : '') +

          '</div>'
        : ''; // the single Filters control above is the only way in or out
      var headlineCount = f === 'all' ? allClientsCount(shown) : shown;
      return '<div class="page-head u-mb-_7rem"><div><h1>' + esc(segmentTitle(segName)) + ' (' + headlineCount + ')</h1></div>' +
        '<div class="spacer"></div>' +
        '<div class="searchbox"><span class="mag">' + I.search + '</span><input class="input" id="user-q" type="text" placeholder="' + tr('clients.searchPlaceholder') + '" value="' + esc(S.userQ) + '" /></div>' +
        '<button class="btn" data-act="workout-analytics">' + tr('clients.workoutAnalytics') + '</button>' +
        '<span class="ev-split"><button class="btn primary" data-act="create-user">' + tr('clients.addClient') + '</button>' +
        '<button class="btn primary" data-pop-btn="addclient" aria-label="' + tr('clients.moreAddOptions') + '">' + ic('chevd') + '</button></span>' +
        '</div>' +
        '<div class="list-tools">' +
        '<button class="btn sm' + (S.colOpen ? ' on' : '') + '" data-pop-btn="datacol" aria-label="' + tr('clients.columns') + '">' + tr('clients.columns') + '</button>' +
        filters +
        '<button class="btn sm list-chips-toggle' + (chipsOpen ? ' on' : '') + '" data-act="toggle-chips">' + tr('clients.filters') + (activeFilterCount ? ' (' + activeFilterCount + ')' : '') + (chipsOpen ? ' ▴' : ' ▾') + '</button></div>' +
        // The groups are the main way he moves around the list, so they are
        // always in sight on a phone, not folded behind the Filters button.
        '<div class="chip-row list-chips open u-mb-_8rem">' +
          groupChips() +
        '</div>' +
        '<div style="display:flex;flex-wrap:wrap;gap:1.4rem;margin-bottom:.9rem">' +
          stats.map(function (s) {
            return '<span style="font-size:.85rem;color:var(--ink-2)">' + s[0] + ' <strong style="color:var(--ink);font-size:1rem">' + s[1] + '</strong></span>';
          }).join('') +
        '</div>' +
        '<div class="table-wrap"><table class="users"><thead><tr>' +
          visibleCols().map(function (c) {
            var sortKeys = { user: 'name', activity: 'activity', sub: 'sub', workout: 'workout', diet: 'diet', signup: 'signup' };
            var label = sortKeys[c.k]
              ? '<button class="th-sort" data-sort="' + sortKeys[c.k] + '" title="' + tr('label.sortByCol', { name: colLabel(c) }) + '">' + colLabel(c) + (S.sortKey === sortKeys[c.k] ? (S.sortDir === 1 ? ' ↑' : ' ↓') : ' ∨') + '</button>'
              : colLabel(c);
            var width = (S.colWidths || {})[c.k];
            return '<th data-col="' + c.k + '"' + (c.k === 'actions' ? ' class="col-actions"' : '') + (width ? ' style="width:' + width + 'px;min-width:' + width + 'px"' : '') + '>' + label +
              '<span class="col-resize-handle" data-col-resize="' + c.k + '" title="' + tr('clients.dragToResize') + '"></span></th>';
          }).join('') +
        '</tr></thead><tbody id="users-tbody">' + memberRowsHtml() + '</tbody></table></div>' +
        clientsPagination(USERS.length, shown) +
        '<p style="color:var(--ink-3);font-size:.83rem;margin-top:.4rem">' + tr('usersUi.codeNote') + '</p>';
    }
    // What the client was charged, what he paid, what came back, and what is
    // still owed. The numbers arrive ready from the record; the screen only says
    // them in pounds and lets the coach add or remove a line.
    // Pending / Active / Done are the stored words; the screen says them in the
    // reader's language and leaves the value alone.
    var PLAN_STATUS_KEYS = { Pending: 'planStatus.pending', Active: 'planStatus.active', Done: 'planStatus.done', Sent: 'planStatus.sent' };
    function planStatusLabel(value) {
      var key = PLAN_STATUS_KEYS[value];
      return key ? tr(key) : String(value || '');
    }
    function paymentsPanel(u, memberIdx) {
      var p = u.payments || {};
      // Two shapes reach here: the record's own {charged, paid, refunded, due,
      // entries} and the payments endpoint's {rows, balance}.
      var entries = p.entries || p.rows || [];
      if (p.balance) p = { charged: p.balance.charged, paid: p.balance.paid, refunded: p.balance.refunded, due: p.balance.due };
      function figure(label, value, tone) {
        return '<div class="card u-ta-center"><div class="lbl">' + label + '</div>' +
          '<div class="num" style="' + (tone ? 'color:var(--' + tone + ')' : '') + '">' + egp(value) + '</div></div>';
      }
      return '<div class="grid c2 u-mb-_9rem">' +
          figure(tr('payments.charged'), p.charged, '') +
          figure(tr('payments.paid'), p.paid, '') +
          figure(tr('payments.refunded'), p.refunded, '') +
          figure(tr('payments.due'), p.due, (p.due || 0) > 0 ? 'red' : 'green') +
        '</div>' +
        '<div class="ev-toolbar u-mb-_6rem"><span class="ev-eyebrow" style="margin:0">' + tr('payments.entries') + '</span>' +
          '<span class="u-flex-1"></span>' +
          '<button class="btn primary sm" data-act="pay-add" data-member="' + memberIdx + '">' + ic('plus') + ' ' + tr('payments.add') + '</button></div>' +
        (entries.length
          ? '<div class="table-wrap"><table class="users"><thead><tr><th>' + tr('label.date') + '</th><th>' + tr('payments.kind') + '</th><th>' + tr('payments.amount') + '</th><th>' + tr('payments.method') + '</th><th>' + tr('payments.note') + '</th><th class="col-actions"></th></tr></thead><tbody>' +
            entries.map(function (entry, entryIdx) {
              var isCharge = entry.kind === 'Charge';
              var tone = isCharge ? 'var(--ink)' : entry.kind === 'Refund' ? 'var(--red, #b91c1c)' : 'var(--green, #15803d)';
              return '<tr><td>' + esc(trDate(entry.paidOn || entry.date)) + '</td><td>' + esc(paymentKindLabel(entry.kind)) + '</td>' +
                '<td><b style="color:' + tone + '">' + (isCharge ? '' : entry.kind === 'Refund' ? '−' : '+') + esc(egp(entry.amount)) + '</b></td>' +
                '<td>' + esc(paymentMethodLabel(entry.method)) + '</td><td>' + esc(entry.note || '') + '</td>' +
                '<td class="col-actions"><button class="btn ghost sm" data-act="pay-delete" data-member="' + memberIdx + '" data-i="' + entryIdx + '">' + tr('label.delete') + '</button></td></tr>';
            }).join('') + '</tbody></table></div>'
          : '<div class="card ev-empty"><h3>' + tr('payments.noneYet') + '</h3><p class="u-mt-_4rem">' + tr('payments.noneHint') + '</p></div>');
    }

    // The client's progress as pictures on the overview: the weight line with his
    // goal on it, water over the last seven days, and what he answered at sign-up.
    function clientProgressCard(u) {
      var tracking = u.tracking || {};
      var log = (tracking.weightLog || []).filter(function (e) { return e && isFinite(Number(e.kg)); })
        .map(function (e) { return { date: e.date, kg: Number(e.kg) }; })
        .sort(function (a, b) { return a.date < b.date ? -1 : 1; }).slice(-12);
      var goal = Number(tracking.weightGoalKg) || null;
      var weight;
      if (log.length >= 2) {
        var vals = log.map(function (e) { return e.kg; }).concat(goal ? [goal] : []);
        var lo = Math.floor(Math.min.apply(null, vals) - 1), hi = Math.ceil(Math.max.apply(null, vals) + 1);
        var change = log[log.length - 1].kg - log[0].kg;
        weight = '<div class="zf-trend-head"><h3>' + tr('memberHome.currentWeight') + '</h3><span class="zf-trend-delta ' + (change <= 0 ? 'up' : 'down') + '"><bdi dir="ltr">' + (change > 0 ? '+' : '') + change.toFixed(1) + '</bdi> ' + tr('label.kg') + '</span></div>' +
          '<div><b style="font-size:1.45rem;font-weight:800">' + log[log.length - 1].kg + '</b> <small class="u-c-ink-3">' + tr('label.kg') + '</small></div>' +
          zfLine(log.map(function (e) { return e.kg; }), log.map(function (e) { return trDate(e.date).split(' ').slice(0, 2).join(' '); }), { min: lo, max: hi, unit: ' kg', target: goal, targetLabel: goal ? tr('potential.goal') + ' ' + goal : '' });
      } else {
        weight = '<div class="zf-trend-head"><h3>' + tr('memberHome.currentWeight') + '</h3></div><p class="u-c-ink-3_fs-_88rem">' + tr('clientUi.noWeightYet') + '</p>';
      }
      var days = [];
      for (var k = 6; k >= 0; k--) days.push(new Date(Date.now() - k * 864e5).toISOString().slice(0, 10));
      var waterBy = {};
      (tracking.waterLog || []).forEach(function (e) { if (e && e.date) waterBy[e.date] = (waterBy[e.date] || 0) + (Number(e.ml) || 0); });
      var water = days.map(function (dd) { return Math.round((waterBy[dd] || 0) / 100) / 10; });
      var waterCard = '<div class="zf-trend-head"><h3>' + tr('label.water') + '</h3><small class="u-c-ink-3">' + tr('clientUi.last7Days') + '</small></div>' +
        zfBars(water, days.map(function (dd) { return dd.slice(8); }), { color: '#3a8fd4', label: tr('label.water') });
      var intake = u.intake;
      var intakeHtml = intake ? '<div class="zf-trend-head"><h3>' + tr('life.intakeAnswers') + '</h3></div>' +
        '<div class="kv"><span>' + tr('life.age') + '</span><b>' + (new Date().getFullYear() - intake.birthYear) + '</b></div>' +
        '<div class="kv"><span>' + tr('life.height') + '</span><b>' + intake.heightCm + ' ' + tr('life.cm') + '</b></div>' +
        '<div class="kv"><span>' + tr('life.weight') + '</span><b>' + intake.weightKg + ' → ' + intake.goalWeightKg + ' ' + tr('life.kg') + '</b></div>' +
        '<div class="kv"><span>' + tr('life.trainingDays') + '</span><b>' + intake.trainingDays + '</b></div>' +
        ((intake.health || intake.injuries) ? '<p style="margin:.5rem 0 0;color:#b45309;font-size:.86rem">' + esc([intake.health, intake.injuries].filter(Boolean).join(' · ')) + '</p>' : '')
        : '';
      return '<div class="zf-trends" data-block="progress">' +
        '<section class="card zf-trend">' + weight + '</section>' +
        '<section class="card zf-trend">' + waterCard + '</section>' +
        (intakeHtml ? '<section class="card zf-trend">' + intakeHtml + '</section>' : '') +
      '</div>';
    }
    function pageClient() {
      var i = S.clientIdx, u = USERS[i];
      if (!u) return pageUsers();
      var digits = u.ph.replace(/[^0-9]/g, '');
      var tab = S.clientTab || 'overview';
      if (!CLIENT_TABS.some(function (t) { return t[0] === tab; })) tab = 'overview';
      normalizeMember(u);
      // The list row carries only what a list draws: name, subscription, the two
      // plan dates and the form states. The record is the whole client, so it is
      // fetched once here and merged over the row, then the screen draws again.
      // The save baseline is refreshed with it, so a later save compares against
      // what the record actually holds instead of against a thin row.
      if (!u.recordLoaded && !u.recordLoading) {
        u.recordLoading = true;
        API.get('/api/clients/' + u.id).then(function (data) {
          // The record from this call carries no logs (weights, water, sleep...).
          // Merging its tracking over the row's used to drop the logs the card had,
          // and the next save then deleted them on the server as "removed". The
          // logs already on the row stay.
          Object.keys(data || {}).forEach(function (key) {
            if (key === 'tracking' && u.tracking && data.tracking) {
              var kept = {};
              ['weightLog', 'waterLog', 'sleepLog', 'activityLog', 'measurements', 'testResults', 'foodAlternatives'].forEach(function (k) {
                if (Array.isArray(u.tracking[k]) && !(Array.isArray(data.tracking[k]) && data.tracking[k].length)) kept[k] = u.tracking[k];
              });
              u.tracking = Object.assign({}, data.tracking, kept);
              return;
            }
            u[key] = data[key];
          });
          u.recordLoaded = true;
          u.recordLoading = false;
          if (typeof TRACK !== 'undefined' && TRACK['@clients'] && TRACK['@clients'].snapshot) {
            TRACK['@clients'].snapshot[u.id] = baseMemberBody(u);
          }
          if (typeof renderAdmin === 'function') renderAdmin();
        }, function () {
          // The record did not arrive: stop waiting on it, so the screen can still
          // be edited against what the row holds.
          u.recordLoading = false;
          u.recordLoaded = true;
        });
      }
      var connected = isConnectedMember(u);
      var neverSignedIn = lastActiveDaysOf(u) == null;
      var head = '<div class="ev-profile-head">' +
        '<button class="ev-icon-btn" data-admin="users" title="' + tr('clientRecord.backToClients') + '" aria-label="' + tr('clientRecord.backToClients') + '">' + ic('chevl') + '</button>' +
        '<div class="avatar ' + u.color + '" style="overflow:hidden">' + (u.photo ? '<img ' + zfImgAttr(u.photo) + ' alt="" style="width:100%;height:100%;object-fit:cover" />' : initials(u.n)) + '</div>' +
        '<h1 style="font-size:1.35rem">' + esc(u.n) + '</h1>' +
        (neverSignedIn ? '<span class="ev-pill grey">' + tr('clients.neverSignedIn') + '</span>'
          : connected ? '<span class="ev-pill green"><span class="dot"></span>' + tr('nav.connected') + '</span>' : '<span class="ev-pill grey">' + tr('nav.offline') + '</span>') +
        // This is the client's category, not a second status: an unlabelled
        // "Online" next to tr('nav.offline') read as the app contradicting itself.
        '<span class="ev-pill grey" title="' + tr('clientRecord.howHeTrains') + '">' + tr('clientUi.categoryPill', { cat: catLabel(u.cat || 'Online') }) + '</span>' +
        '<span class="badge blue" title="' + tr('clientRow.codeHint') + '">' + esc(u.code || '') + '</span>' +
        inviteShareHtml(u) +
        (typeof lifeClientControls === 'function' ? lifeClientControls(u) : '') +
        '<span class="u-flex-1"></span>' +
        '<a class="ev-icon-btn" href="' + waLink(digits) + '" target="_blank" rel="noopener" title="' + tr('clientRow.messageOnWhatsApp') + '" aria-label="' + tr('clientRow.messageOnWhatsApp') + '">' + ic('chat') + '</a>' +
        '<a class="ev-icon-btn" href="tel:' + esc(u.ph.replace(/\s/g, '')) + '" title="' + tr('label.call') + '" aria-label="' + tr('label.call') + '">' + ic('phone') + '</a>' +
        '<button class="ev-icon-btn" data-rowmenu="client" title="' + tr('clientRecord.moreOptions') + '" aria-label="' + tr('clientRecord.moreOptions') + '">' + ic('dots') + '</button></div>' +
        '<div class="tabs" role="tablist">' + CLIENT_TABS.map(function (t) {
          return '<button role="tab" data-ctab="' + t[0] + '" class="' + (tab === t[0] ? 'on' : '') + '">' + t[1] + '</button>';
        }).join('') + '</div>';
      var body = '';
      if (tab === 'overview') {
        body = '<div class="ev-toolbar u-mb-_7rem"><span class="ev-eyebrow" style="margin:0">' + tr('clientRecord.cardBlocks') + '</span>' +
          '<span class="u-flex-1"></span>' +
          '<span class="u-fs-_82rem_c-ink-3">' + tr('clientUi.blockHint') + '</span>' +
          '<button class="btn sm" data-act="card-block-add" data-i="' + i + '">' + tr('clientRecord.addBlock') + '</button></div>' +
        '<div class="card" data-block="tools" style="margin:0 0 .9rem"><h3 class="u-mb-_5rem">' + tr('clientRecord.toolsTitle') + '</h3>' +
          (function () {
            var t = u.tools;
            if (!t) return '<p class="u-fs-_88rem_c-ink-2">' + tr('clientRecord.toolsEmpty') + '</p>';
            if (!t.available) return '<p class="u-fs-_88rem_c-ink-2">' + esc(serverSentence(t.reason, 'clientRecord.toolsNotEnough')) + '</p>';
            function line(label, res) {
              if (!res || !res.ok) return '<div class="kv"><span>' + label + '</span><b class="u-c-ink-3">' + esc((res && res.reason) || tr('clientUi.notAvailable')) + '</b></div>';
              var shown = (res.value && typeof res.value === 'object') ? (res.value.litres + ' L') : (res.value + ' ' + (res.unit || ''));
              return '<div class="kv"><span>' + label + '</span><b>' + esc(String(shown)) + '</b></div>';
            }
            return line(tr('nav.bmrKatch'), t.katch) + line(tr('nav.bmrMifflin'), t.mifflin) + line(tr('clientRecord.waterADay'), t.water) +
              '<button class="btn sm u-mt-_5rem" data-act="open-tools" data-id="' + esc(u.id) + '">' + tr('clientRecord.openTools') + '</button>';
          })() + '</div>' +
        clientProgressCard(u) +
        '<div class="grid c3" id="client-card-grid">' +
        '<div class="card" data-block="training"><h3 class="u-mb-_5rem">' + tr('label.training') + '</h3>' +
          '<div class="kv"><span>' + tr('clientRecord.plan') + '</span><b>' + (u.program && (u.program.label || u.program.name) ? esc(u.program.label || u.program.name) : (u.lw ? esc(u.lw.plan || tr('clientRecord.notMadeYet')) : tr('clientRecord.notMadeYet'))) + '</b></div>' +
          '<div class="kv"><span>' + tr('clientRecord.workoutPlanMade') + '</span><b>' + (u.lw ? trDate(u.lw.date) + ' · ' + agoLabel(daysSince(u.lw.date)).toLowerCase() : tr('clientRecord.notMadeYet')) + '</b></div>' +
          '<div class="kv"><span>' + tr('clientRecord.dietPlanMade') + '</span><b>' + (u.ld ? trDate(u.ld.date) + ' · ' + agoLabel(daysSince(u.ld.date)).toLowerCase() : tr('clientRecord.notMadeYet')) + '</b></div>' +
          '<div class="kv"><span>' + tr('clientRecord.nextWeek') + '</span><b>' + tr('clientUi.workoutsScheduled', { count: countLabel(u.workoutCalendar.filter(function (day) { return day.status === 'Planned'; }).length, 'workout') }) + '</b></div>' +
          '<div class="kv"><span>' + tr('clientRecord.status') + '</span><b>' + esc(planStatusLabel(u.wo)) + '</b></div>' +
        '<div class="kv"><span>' + tr('clients.colWorkout') + '</span><b>' + (u.lw ? trDate(u.lw.date) + ' · ' + esc(u.lw.coach) : tr('clientRecord.notMadeYet')) + '</b></div></div>' +
        '<div class="card" data-block="photos"><h3 class="u-mb-_5rem">' + tr('clientRecord.progressPhotos') + '</h3>' +
          (u.progressPhotos.length
            ? u.progressPhotos.slice(0, 3).map(function (photo, photoIdx) {
                return '<div class="kv"><span><strong>' + esc(photo.n) + '</strong><br /><small class="u-c-ink-3">' + trDate(photo.date) + ' · ' + esc(photo.view) + '</small></span>' +
                  '<span><button class="btn ghost sm" data-act="progress-photo-edit" data-member="' + i + '" data-i="' + photoIdx + '">' + tr('label.edit') + '</button>' +
                  '<button class="btn ghost sm" data-act="progress-photo-delete" data-member="' + i + '" data-i="' + photoIdx + '">' + tr('label.delete') + '</button></span></div>';
              }).join('')
            : '<p class="u-c-ink-2_fs-_9rem">' + tr('clientRecord.progressPhotosHint') + '</p>') +
          '<div class="entity-actions"><button class="btn sm" data-act="progress-photos" data-i="' + i + '">' + tr('clientRecord.viewProgressPhotos') + '</button>' +
          '<button class="btn sm primary" data-act="progress-photo-add" data-member="' + i + '">' + tr('clientRecord.addPhoto') + '</button></div></div>' +
        '<div class="card" data-block="profile"><h3 class="u-mb-_5rem">' + tr('label.profile') + '</h3>' +
          '<div class="kv"><span>' + tr('label.email') + '</span><b>' + esc(u.e) + '</b></div>' +
          '<div class="kv"><span>' + tr('label.phone') + '</span><b>' + esc(u.ph) + '</b></div>' +
          '<div class="kv"><span>' + tr('clients.colCategory') + '</span><b>' + esc(dataLabel(u.cat || 'Online')) + '</b></div>' +
          '<div class="kv"><span>' + tr('clients.colGroups') + '</span><b>' + esc((u.groups || []).join(', ') || '-') + '</b></div>' +
          '<div class="kv"><span>' + tr('clientRow.medicalCondition') + '</span><b>' + esc(u.medical || tr('label.none')) + '</b></div>' +
          '<div class="kv"><span>' + tr('clients.colActivity') + '</span><b>' + trDate(u.lastLoginDate) + ' · ' + activityLabel(u) + '</b></div>' +
          '<div class="kv"><span>' + tr('label.joined') + '</span><b>' + trDate(u.joinedDate) + '</b></div></div>' +
        '<div class="card" data-block="subscription"><h3 class="u-mb-_5rem">' + tr('clients.colSubscription') + '</h3>' +
          '<div class="kv"><span>' + tr('label.plan') + '</span><b>' + esc(dataLabel(u.sub)) + '</b></div>' +
          '<div class="kv"><span>' + tr('clientRecord.timeLeft') + '</span>' + daysBadge(u) + '</div>' +
          '<div class="kv"><span>' + tr('label.ends') + '</span><b>' + trDate(u.subEnd) + '</b></div>' +
          '<div class="kv"><span>' + tr('label.payment') + '</span>' + paidBadge(u) + '</div></div>' +
        '<div class="card" data-block="metrics"><h3 class="u-mb-_5rem">' + tr('clientRecord.bodyMetricsOverview') + '</h3>' +
          u.metrics.slice(0, 4).map(function (metric, metricIdx) {
            return '<div class="kv"><span>' + esc(metric.n) + '</span><span><b>' + esc(metric.v) + '</b> ' +
              '<button class="btn ghost sm" data-act="client-metric-edit" data-member="' + i + '" data-i="' + metricIdx + '">' + tr('label.edit') + '</button></span></div>';
          }).join('') +
          '<button class="btn sm u-mt-_6rem" data-ctab="metrics">' + tr('clientRecord.openMetrics') + '</button></div>' +
        '<div class="card" data-block="goals"><h3 class="u-mb-_5rem">' + tr('featureMasters.goalCountdown') + '</h3>' +
          (u.goals.length ? u.goals.map(function (goal, goalIdx) {
            return '<div class="kv"><span><strong>' + esc(goal.n) + '</strong><br /><small class="u-c-ink-3">' + esc(goal.status) +
              (goal.date ? ' · ' + trDate(goal.date) : '') + (goal.note ? ' · ' + esc(goal.note) : '') + '</small></span>' +
              '<span><button class="btn ghost sm" data-act="goal-edit" data-member="' + i + '" data-i="' + goalIdx + '">' + tr('label.edit') + '</button>' +
              '<button class="btn ghost sm" data-act="goal-delete" data-member="' + i + '" data-i="' + goalIdx + '">' + tr('label.delete') + '</button></span></div>';
          }).join('') : '<div class="kv"><span>' + tr('label.goal') + '</span><b>' + esc((u.groups || [])[0] || tr('welcomeForm.generalFitness')) + '</b></div>') +
          (u.countdowns.length ? u.countdowns.map(function (countdown, countdownIdx) {
            return '<div class="kv"><span><strong>' + (countdown.emoji ? esc(countdown.emoji) + ' ' : I.target + ' ') + esc(countdown.n) + '</strong><br /><small class="u-c-ink-3">' +
              trDate(countdown.date) + tr('clientRecord.remind') + esc(countdown.remind) + '</small></span>' +
              '<span><button class="btn ghost sm" data-act="countdown-edit" data-member="' + i + '" data-i="' + countdownIdx + '">' + tr('label.edit') + '</button>' +
              '<button class="btn ghost sm" data-act="countdown-delete" data-member="' + i + '" data-i="' + countdownIdx + '">' + tr('label.delete') + '</button></span></div>';
          }).join('') : '<div class="kv"><span>' + tr('clientRecord.subscriptionEndsIn') + '</span><b>' + (daysLeft(u) == null ? tr('dashboard.noEndDate') : tr('dashboard.daysLeft', { count: countLabel(daysLeft(u), 'day') })) + '</b></div>') +
          '<div class="kv"><span>' + tr('clientRecord.latestDietPlan') + '</span><b>' + (u.ld ? trDate(u.ld.date) + ' · ' + esc(u.ld.coach) : tr('clientRecord.notMadeYet')) + '</b></div>' +
          '<div style="display:flex;gap:.5rem;margin-top:.7rem"><button class="btn sm" data-act="add-goal" data-i="' + i + '">' + tr('clientUi.addGoal') + '</button>' +
          '<button class="btn sm" data-act="add-countdown" data-i="' + i + '">' + tr('clientUi.addCountdown') + '</button></div></div>' +
        '<div class="card" data-block="notes"><div style="display:flex;gap:.6rem;align-items:center"><h3 style="flex:1;margin-bottom:.5rem">' + tr('label.notes') + '</h3>' +
          '<button class="btn sm" data-act="client-note-edit" data-member="' + i + '">' + tr('clientRecord.editNotes') + '</button></div>' +
          '<p class="u-c-ink-2_fs-_9rem">' + esc(u.note || tr('clientRecord.noGeneralNote')) + '</p>' +
          (u.medical ? '<p style="color:var(--ink-2);font-size:.9rem;margin-top:.45rem"><strong>' + tr('clientRecord.medicalPrefix') + '</strong> ' + esc(u.medical) + '</p>' : '') +
          '</div>' +
        '<div data-block="forms">' + clientFormsCard(u, i) + '</div>' +
        '<div class="card" data-block="plans"><h3 class="u-mb-_5rem">' + tr('clientRecord.latestPlans') + '</h3>' +
          '<div class="kv"><span>' + tr('clientRecord.latestWorkout') + '</span><b>' + (u.lw ? trDate(u.lw.date) + ' · ' + esc(u.lw.coach) : tr('clientRecord.notMadeYet')) + '</b></div>' +
          '<div class="kv"><span>' + tr('clientRecord.latestDiet') + '</span><b>' + (u.ld ? trDate(u.ld.date) + ' · ' + esc(u.ld.coach) : tr('clientRecord.notMadeYet')) + '</b></div>' +
          '<div class="kv"><span>' + tr('clientRecord.newestCheckin') + '</span><b>' + (u.forms.checkin ? trDate(u.forms.checkin) : tr('clientRecord.notFilledYet')) + '</b></div>' +
          '<div style="display:flex;flex-wrap:wrap;gap:.5rem;margin-top:.9rem">' +
          '<a class="btn wa sm" href="' + waLink(digits) + '" target="_blank" rel="noopener">' + I.wa + ' ' + tr('clientRow.chatOnWhatsApp') + '</a>' +
          '<button class="btn primary sm" data-act="assign" data-i="' + i + '">' + tr('rowMenu.planCreationEdit') + '</button>' +
          '<button class="btn sm" data-act="edit-member" data-i="' + i + '">' + tr('clientRow.editClient') + '</button></div></div>' +
        '</div>';
      } else if (tab === 'training') {
        var monthOffset = S.calMonthOffset || 0;
        var shownMonth = new Date(); shownMonth.setDate(1); shownMonth.setMonth(shownMonth.getMonth() + monthOffset);
        var monthLabel = trDate(shownMonth).replace(/^\d+\s*/, '');
        var firstWeekday = (shownMonth.getDay() + 6) % 7;
        var daysInMonth = new Date(shownMonth.getFullYear(), shownMonth.getMonth() + 1, 0).getDate();
        var prog = PROGRAMS.filter(function (program) { return u.lw && program.n === u.lw.plan; })[0] || PROGRAMS[0];
        var cells = '';
        for (var blank = 0; blank < firstWeekday; blank++) cells += '<div class="ev-cal-cell" style="opacity:.35"></div>';
        for (var dayNum = 1; dayNum <= daysInMonth; dayNum++) {
          var cellDate = new Date(shownMonth.getFullYear(), shownMonth.getMonth(), dayNum);
          var weekday = (cellDate.getDay() + 6) % 7;
          var isTodayCell = cellDate.toDateString() === new Date().toDateString();
          var dateKey = cellDate.getFullYear() + '-' + String(cellDate.getMonth() + 1).padStart(2, '0') + '-' + String(dayNum).padStart(2, '0');
          var calendarDays = u.workoutCalendar.filter(function (day) { return day.date === dateKey; });
          var dayPlan = !calendarDays.length && weekday < 5 && prog && prog.days && prog.days.length ? prog.days[weekday % prog.days.length] : null;
          cells += '<div class="ev-cal-cell' + (isTodayCell ? ' today' : '') + '"><span class="dnum">' + dayNum + '</span>' +
            calendarDays.map(function (day) {
              var dayIdx = u.workoutCalendar.indexOf(day);
              return '<button class="ev-task-card" data-act="workout-day-edit" data-member="' + i + '" data-i="' + dayIdx + '" style="display:block;width:100%;text-align:left;border:0;cursor:pointer">' +
                esc(day.n) + '<br /><span class="u-fwt-500">' + esc(day.status) + '</span></button>';
            }).join('') +
            (dayPlan ? '<div class="ev-task-card">' + esc(dayPlan.n.replace(/^Day \d+ — /, '')) + '<br /><span class="u-fwt-500">' + countLabel(dayPlan.ex.length, 'exercise') + '</span></div>' : '') +
            (CLIENT_BOOKINGS || []).filter(function (booking) { return booking.memberId === u.id && booking.date === dateKey; }).map(function (booking) {
              return '<div class="ev-task-card" style="background:var(--blue-soft)">' + esc(booking.time || '') + ' · ' + esc(booking.session || tr('label.session')) +
                '<br /><span class="u-fwt-500">' + esc(booking.status || tr('label.booked')) + '</span></div>';
            }).join('') +
            (u.workoutHistory || []).filter(function (session) { return session.date === dateKey; }).map(function (session) {
              return '<div class="ev-task-card" style="background:var(--green-soft)">✓ ' + esc(session.n || tr('label.workout')) +
                '<br /><span class="u-fwt-500">' + esc(session.exercises || tr('clientUi.finishedWord')) + '</span></div>';
            }).join('') + '</div>';
        }
        body = '<div class="ev-toolbar"><span class="ev-pill grey">' + tr('clients.today') + '</span>' +
          '<button class="ev-icon-btn" data-act="cal-prev-month" aria-label="' + tr('clientRecord.previousMonth') + '"><span style="font-size:1rem">‹</span></button>' +
          '<strong>' + monthLabel + '</strong>' +
          '<button class="ev-icon-btn" data-act="cal-next-month" aria-label="' + tr('clientRecord.nextMonth') + '"><span style="font-size:1rem">›</span></button>' +
          '<span class="u-flex-1"></span>' +
          '<button class="btn primary sm" data-act="assign" data-i="' + i + '">' + tr('label.assignment') + '</button>' +
          '<button class="btn sm" data-act="cal-add-manual" data-i="' + i + '">' + tr('clientUi.addWorkout') + '</button>' +
          '<button class="btn sm" data-act="cal-add-template" data-i="' + i + '">' + tr('clientUi.fromTemplate') + '</button>' +
          '<button class="btn sm" data-act="cal-history" data-i="' + i + '">' + tr('label.history') + '</button>' +
          '<button class="btn sm" data-admin="programs">' + tr('clientRecord.masterPlanner') + '</button>' +
          '<button class="btn sm" data-act="save-program">' + tr('clientRecord.saveAsProgram') + '</button></div>' +
          '<div class="ev-cal"><div class="ev-cal-head">' + [tr('clientUi.dayMon'), tr('clientUi.dayTue'), tr('clientUi.dayWed'), tr('clientUi.dayThu'), tr('clientUi.dayFri'), tr('clientUi.daySat'), tr('clientUi.daySun')].map(function (d) { return '<div>' + d + '</div>'; }).join('') + '</div>' +
          '<div class="ev-cal-row" style="grid-auto-rows:minmax(92px,auto)">' + cells + '</div></div>' +
          clientSessionLogCard(u) +
          clientMessagesCard(u) +
          '<div class="card u-mt-1rem"><div class="u-d-flex_gap-_6rem_ai-center_fw-wrap"><h3 class="u-flex-1">' + tr('clientRecord.workoutDays') + '</h3>' +
          '<button class="btn sm primary" data-act="workout-day-edit" data-member="' + i + '">' + tr('clientRecord.addWorkoutDay') + '</button></div>' +
          (u.workoutCalendar.length ? u.workoutCalendar.map(function (day, dayIdx) {
            return '<div class="kv"><span><strong>' + esc(day.n) + '</strong><br /><small class="u-c-ink-3">' + trDate(day.date) + ' · ' + esc(day.status) +
              (day.plan ? ' · ' + esc(day.plan) : '') + (day.note ? ' · ' + esc(day.note) : '') + '</small></span>' +
              '<span><button class="btn ghost sm" data-act="workout-day-edit" data-member="' + i + '" data-i="' + dayIdx + '">' + tr('label.edit') + '</button>' +
              '<button class="btn ghost sm" data-act="workout-day-delete" data-member="' + i + '" data-i="' + dayIdx + '">' + tr('label.delete') + '</button></span></div>';
          }).join('') : '<p class="detail-copy">' + tr('clientRecord.noCustomDays') + '</p>') + '</div>' +
          '<p style="color:var(--ink-3);font-size:.83rem;margin-top:.6rem">' + tr('clientRecord.calendarHint') + '</p>' +
          '<div class="card u-mt-1rem"><h3 class="u-mb-_6rem">' + tr('clientRecord.recentWorkouts') + '</h3>' +
          ((u.workoutHistory && u.workoutHistory.length)
            ? u.workoutHistory.slice().sort(function (a, b) { return String(b.date).localeCompare(String(a.date)); }).slice(0, 20).map(function (entry) {
                return '<div class="kv"><span><strong>' + esc(entry.n || entry.name || tr('label.workout')) + '</strong>' +
                  (entry.exercises ? '<br /><small class="u-c-ink-3">' + esc(entry.exercises) + '</small>' : '') +
                  '</span><b>' + trDate(entry.date) + '</b></div>';
              }).join('')
            : '<p class="detail-copy">' + tr('clientRecord.nothingLogged') + '</p>') + '</div>';
      } else if (tab === 'tasks') {
        var weeks = S.calWeeks || 2;
        var cal = calChrome(weeks);
        body = '<div class="ev-toolbar"><span class="ev-pill grey">' + tr('clients.today') + '</span><strong>' + cal.label + '</strong><span class="u-flex-1"></span>' +
          '<button class="btn sm" data-act="add-your-task" data-i="' + i + '">' + tr('clientUi.addClientTask') + '</button>' +
          '<button class="btn primary sm" data-admin="tasks">' + tr('clientUi.addTask') + '</button>' +
          '<span class="ev-seg" role="group" aria-label="' + tr('clientRecord.calendarWeeks') + '">' +
            [1, 2, 4].map(function (w) {
              return '<button class="' + (weeks === w ? 'on' : '') + '" data-calweeks="' + w + '">' + countLabel(w, 'week') + '</button>';
            }).join('') + '</span></div>' +
          weekGrid(weeks, function (w, d, date) {
            var dateKey = date.getFullYear() + '-' + String(date.getMonth() + 1).padStart(2, '0') + '-' + String(date.getDate()).padStart(2, '0');
            return u.assignedTasks.filter(function (task) { return task.date === dateKey; }).map(function (task) {
              var taskIdx = u.assignedTasks.indexOf(task);
              return '<button class="ev-task-card" data-act="client-task-edit" data-member="' + i + '" data-i="' + taskIdx + '" title="' + esc(task.n) + '" style="display:block;width:100%;text-align:left;border:0;cursor:pointer;white-space:nowrap;overflow:hidden;text-overflow:ellipsis">' +
                esc(task.n) + '<br /><span class="u-fwt-500">' + esc(task.status) + '</span></button>';
            }).join('');
          }) +
          '<div class="card u-mt-1rem"><h3 class="u-mb-_6rem">' + tr('clientRecord.assignedTasks') + '</h3>' +
          (u.assignedTasks.length ? u.assignedTasks.map(function (task, taskIdx) {
            // A reminder says what really happened to it, in the coach's own words.
            // tr('clientRecord.sentToPhone') is only ever written when a push really went out.
            var reminderLine = '';
            if (task.reminder) {
              if (task.reminderChannel === 'push') {
                reminderLine = '<br /><small style="color:var(--green-dark)">' + tr('clientRecord.sentToPhone') + (task.reminderSentAt ? ' · ' + trDate(String(task.reminderSentAt).slice(0, 10)) : '') + '</small>';
              } else if (task.reminderChannel === 'in-app') {
                reminderLine = '<br /><small style="color:var(--amber-dark, #8a6d1f)">' + tr('clientRecord.waitingInApp') + '</small>';
              } else {
                reminderLine = '<br /><small class="u-c-ink-3">' + tr('clientRecord.reminderOnNotSent') + '</small>';
              }
            }
            return '<div class="kv"><span><strong>' + esc(task.n) + '</strong><br /><small class="u-c-ink-3">' + trDate(task.date) + ' · ' + esc(task.status) +
              (task.detail ? ' · ' + esc(task.detail) : '') + '</small>' + reminderLine + '</span><span>' +
              '<button class="btn ghost sm" data-act="client-task-toggle" data-member="' + i + '" data-i="' + taskIdx + '">' + (task.status === 'Done' ? tr('issues.reopen') : tr('label.done')) + '</button>' +
              '<button class="btn ghost sm" data-act="client-task-edit" data-member="' + i + '" data-i="' + taskIdx + '">' + tr('label.edit') + '</button>' +
              '<button class="btn ghost sm" data-act="client-task-delete" data-member="' + i + '" data-i="' + taskIdx + '">' + tr('label.delete') + '</button></span></div>';
          }).join('') : '<p class="detail-copy">' + tr('clientRecord.noTasks') + '</p>') + '</div>';
      } else if (tab === 'metrics') {
        var metricView = S.clientMetricView || 'body';
        body = '<div class="ev-toolbar"><span class="ev-seg">' +
          '<button class="' + (metricView === 'body' ? 'on' : '') + '" data-client-metric-view="body">' + tr('clientRecord.bodyMetrics') + '</button>' +
          '<button class="' + (metricView === 'exercise' ? 'on' : '') + '" data-client-metric-view="exercise">' + tr('clientRecord.exerciseMetrics') + '</button></span>' +
          '<span class="u-flex-1"></span><button class="btn sm" data-act="manage-metrics">' + tr('clientRecord.manageMetrics') + '</button>' +
          '<button class="btn primary sm" data-act="update-results" data-i="' + i + '">' + tr('clientRecord.addNew') + '</button></div>' +
          (metricView === 'exercise'
            ? '<div class="card"><h3 class="u-mb-_6rem">' + tr('clientRecord.exerciseMetrics') + '</h3>' +
              (u.tracking.testResults.length ? u.tracking.testResults.map(function (result) {
                return '<div class="kv"><span>' + esc(result.n) + '</span><b>' + esc(result.v) + ' · ' + trDate(result.date) + '</b></div>';
              }).join('') : '<p class="detail-copy">' + tr('clientRecord.noTestResults') + '</p>') + '</div>'
            : '<div class="grid c2 u-ai-start">' +
              '<div class="card" style="padding:0;overflow:hidden"><div style="padding:.9rem 1.1rem;font-weight:750">' + tr('clientUi.allMetrics', { count: u.metrics.length }) + '</div>' +
              '<table class="users u-minw-0"><thead><tr><th>' + tr('clients.colName') + '</th><th>' + tr('label.value') + '</th><th>' + tr('clientRecord.lastUpdate') + '</th><th></th></tr></thead><tbody>' +
              u.metrics.map(function (metric, metricIdx) {
                return '<tr><td data-l="' + tr('label.name') + '"><strong>' + esc(metric.n) + '</strong></td><td data-l="' + tr('label.value') + '">' + esc(metric.v) + '</td>' +
                  '<td data-l="' + tr('label.lastUpdate') + '">' + esc(metric.upd || trDate(metric.date)) + '</td>' +
                  '<td class="col-actions"><button class="btn ghost sm" data-act="client-metric-edit" data-member="' + i + '" data-i="' + metricIdx + '">' + tr('label.edit') + '</button>' +
                  '<button class="btn ghost sm" data-act="client-metric-delete" data-member="' + i + '" data-i="' + metricIdx + '">' + tr('label.delete') + '</button></td></tr>';
              }).join('') + '</tbody></table></div>' +
              '<div class="grid" style="gap:1rem">' +
              [tr('label.weight'), tr('label.chest'), tr('label.shoulders'), tr('label.waist'), tr('label.hip'), tr('clientRecord.bodyFat')].map(function (metricName) {
                var metricIdx = u.metrics.findIndex(function (metric) { return metric.n === metricName || metric.n === metricName + ' %'; });
                var metric = metricIdx > -1 ? u.metrics[metricIdx] : null;
                // Weight comes from the client's own weight log when no manual metric exists.
                if (!metric && metricName === tr('label.weight') && u.tracking && u.tracking.weightLog && u.tracking.weightLog.length) {
                  var latestWeight = u.tracking.weightLog.slice().sort(function (a, b) { return String(b.date).localeCompare(String(a.date)); })[0];
                  metric = { n: tr('label.weight'), v: latestWeight.kg + ' ' + tr('label.kg'), upd: trDate(latestWeight.date) };
                }
                return '<div class="card"><div class="u-d-flex_ai-center_gap-_6rem"><strong class="u-flex-1">' + metricName + '</strong>' +
                  '<select class="input u-w-auto" aria-label="' + tr('label.rangeForMetric', { name: metricName }) + '"><option>' + tr('clientRecord.last4Weeks') + '</option><option>' + tr('clientRecord.last12Weeks') + '</option><option>' + tr('clientRecord.allTime') + '</option></select></div>' +
                  (metric
                    ? '<div style="font-size:1.5rem;font-weight:800;margin-top:.5rem">' + esc(metric.v) + '</div><p style="color:var(--ink-3);font-size:.82rem">' + tr('clientUi.updatedOn', { date: metric.upd || trDate(metric.date) }) + '</p>'
                    : '<p style="color:var(--ink-3);margin-top:.6rem">' + tr('clientRecord.noData') + '</p>') +
                  '<button class="btn sm u-mt-_7rem" data-act="' + (metric ? 'client-metric-edit' : 'update-results') + '" data-member="' + i + '" data-i="' + (metric ? metricIdx : i) + '">' + tr('clientRecord.updateResults') + '</button></div>';
                }).join('') + '</div>' +               '<div class="card u-mt-1rem"><h3 class="u-mb-_6rem">' + tr('clientRecord.weightLog') + '</h3>' +
              ((u.tracking && u.tracking.weightLog && u.tracking.weightLog.length)
                ? u.tracking.weightLog.slice().sort(function (a, b) { return String(b.date).localeCompare(String(a.date)); }).slice(0, 20).map(function (entry) {
                    return '<div class="kv"><span>' + trDate(entry.date) + '</span><b>' + esc(String(entry.kg)) + ' ' + tr('label.kg') + '</b></div>';
                  }).join('')
                : '<p class="detail-copy">' + tr('clientRecord.noWeight') + '</p>') + '</div>' +
'</div>');
      } else if (tab === 'food') {
        var cal2 = calChrome(1);
        var foodTotals = u.foodJournal.reduce(function (sum, entry) {
          sum.kcal += Number(entry.kcal) || 0;
          sum.p += Number(entry.p) || 0;
          sum.c += Number(entry.c) || 0;
          sum.f += Number(entry.f) || 0;
          return sum;
        }, { kcal: 0, p: 0, c: 0, f: 0 });
        body = '<div class="ev-toolbar"><strong>' + cal2.label + '</strong><span class="u-flex-1"></span>' +
          '<button class="btn primary sm" data-act="food-entry-add" data-member="' + i + '">' + tr('clientRecord.addFoodEntry') + '</button></div>' +
          '<div class="card u-mb-1rem"><div class="ev-eyebrow">' + tr('clientRecord.loggedTotals') + '</div>' +
          '<div style="display:flex;flex-wrap:wrap;gap:1.6rem;margin-top:.5rem">' +
          '<span><strong>' + foodTotals.kcal.toLocaleString('en-US') + '</strong>' + tr('label.kcal') + '</span>' +
          '<span>' + tr('label.protein') + '<strong>' + foodTotals.p + 'g</strong></span>' +
          '<span>' + tr('label.carbs') + '<strong>' + foodTotals.c + 'g</strong></span>' +
          '<span>' + tr('label.fat') + '<strong>' + foodTotals.f + 'g</strong></span></div></div>' +
          (u.foodJournal.length
            ? '<div class="card">' + u.foodJournal.map(function (entry, entryIdx) {
                return '<div class="kv"><span><strong>' + esc(entry.n) + '</strong><br /><small class="u-c-ink-3">' +
                  esc(entry.meal) + ' · ' + trDate(entry.date) + ' · ' + entry.kcal + tr('macro.kcalP') + entry.p + tr('macro.gC') + entry.c + tr('macro.gF') + entry.f + 'g' +
                  (entry.note ? ' · ' + esc(entry.note) : '') + '</small></span><span>' +
                  '<button class="btn ghost sm" data-act="food-entry-edit" data-member="' + i + '" data-i="' + entryIdx + '">' + tr('label.edit') + '</button>' +
                  '<button class="btn ghost sm" data-act="food-entry-delete" data-member="' + i + '" data-i="' + entryIdx + '">' + tr('label.delete') + '</button></span></div>';
              }).join('') + '</div>'
            : '<div class="card ev-empty"><div class="art">🍽️</div><h3>' + tr('clientRecord.noFood') + '</h3>' +
              '<p class="u-mt-_4rem">' + tr('clientRecord.noFoodHint') + '</p></div>');
      } else if (tab === 'macros') {
        var targets = u.macroTargets;
        body = '<div class="grid c4">' +
          statCard(tr('clientRecord.caloriesTarget'), targets.kcal.toLocaleString('en-US') + ' kcal', tr('clientRecord.perDay')) +
          statCard(tr('label.protein'), targets.p + 'g', tr('clientRecord.perDay')) +
          statCard(tr('label.carbs'), targets.c + 'g', tr('clientRecord.perDay')) +
          statCard(tr('label.fat'), targets.f + 'g', tr('clientRecord.perDay')) +
          '</div>' +
          '<div class="card u-mt-1rem"><h3 class="u-mb-_5rem">' + tr('clientRecord.macroTargets') + '</h3>' +
          barRow(tr('label.protein'), targets.p, Math.max(targets.p, targets.c, targets.f, 1), 'blue') +
          barRow(tr('label.carbs'), targets.c, Math.max(targets.p, targets.c, targets.f, 1), 'grey') +
          barRow(tr('label.fat'), targets.f, Math.max(targets.p, targets.c, targets.f, 1), 'grey') +
          '<p style="color:var(--ink-2);font-size:.88rem;margin-top:.7rem">' + tr('clientUi.macroTargetsFor', { name: u.n }) + '</p>' +
          '<div class="entity-actions"><button class="btn primary sm" data-act="macro-targets-edit" data-member="' + i + '">' + tr('clientRecord.editTargets') + '</button>' +
          '<button class="btn sm" data-admin="mealplans">' + tr('clientRecord.openMealTemplates') + '</button></div></div>';
      } else if (tab === 'mealplan') {
        var cal3 = calChrome(1);
        var mealView = S.clientMealView || 'flexible';
        var allOptions = ['Breakfast', 'Lunch', 'Dinner', 'Snack'].reduce(function (rows, slot) {
          return rows.concat(u.mealOptions[slot] || []);
        }, []);
        var averageTotals = allOptions.reduce(function (sum, option) {
          sum.kcal += Number(option.kcal) || 0;
          sum.p += Number(option.p) || 0;
          sum.c += Number(option.c) || 0;
          sum.f += Number(option.f) || 0;
          return sum;
        }, { kcal: 0, p: 0, c: 0, f: 0 });
        body = '<div class="tabs u-mb-_8rem">' +
          '<button class="' + (mealView === 'flexible' ? 'on' : '') + '" data-client-meal-view="flexible">' + tr('clientRecord.flexibleMealPlan') + '</button>' +
          '<button class="' + (mealView === 'books' ? 'on' : '') + '" data-client-meal-view="books">' + tr('nav.recipeBooks') + '</button>' +
          '<button class="' + (mealView === 'preferences' ? 'on' : '') + '" data-client-meal-view="preferences">' + tr('clientRecord.dietaryPreferences') + '</button>' +
          '<span class="u-flex-1"></span><button class="ev-icon-btn" title="' + tr('label.settings') + '" aria-label="' + tr('label.settings') + '" data-admin="mealplans">' + ic('gear') + '</button></div>' +
          (mealView === 'books'
            ? '<div class="grid c3">' + RECIPE_BOOKS.map(function (book, bookIdx) {
                return '<div class="card"><h3>' + esc(book.n) + '</h3><p class="detail-copy">' + esc(book.desc) + '</p>' +
                  '<p class="u-mt-_6rem"><span class="badge blue">' + countLabel(book.recipes, 'recipe') + '</span></p>' +
                  '<div class="entity-actions"><button class="btn sm" data-act="book-open" data-i="' + bookIdx + '">' + tr('label.open') + '</button>' +
                  '<button class="btn sm" data-act="book-edit" data-i="' + bookIdx + '">' + tr('label.edit') + '</button></div></div>';
              }).join('') + '</div>'
            : mealView === 'preferences'
              ? '<div class="card"><h3 class="u-mb-_6rem">' + tr('clientRecord.dietaryPreferences') + '</h3>' +
                '<div class="kv"><span>' + tr('clientRecord.dietTags') + '</span><b>' + esc((u.dietTags || []).join(', ') || tr('clientRecord.noPreference')) + '</b></div>' +
                '<div class="kv"><span>' + tr('clientRecord.medicalNote') + '</span><b>' + esc(u.medical || 'None') + '</b></div>' +
                '<button class="btn sm u-mt-_7rem" data-act="client-note-edit" data-member="' + i + '">' + tr('clientRecord.editNotes') + '</button></div>'
              : '<div class="ev-toolbar"><strong>' + cal3.label + '</strong><span class="u-flex-1"></span>' +
                '<button class="btn sm" data-act="copy-week" data-i="' + i + '">' + tr('clientRecord.copyWeek') + '</button>' +
                '<button class="btn sm" data-act="paste-week" data-i="' + i + '">' + tr('label.repeat') + '</button>' +
                '<button class="btn sm" data-act="gen-meals" data-i="' + i + '">' + tr('clientRecord.generateMeals') + '</button></div>' +
                '<div class="card u-mb-1rem"><div class="ev-eyebrow">' + tr('clientRecord.totalsForOptions') + '</div>' +
                '<p style="color:var(--ink-3);font-size:.82rem;margin:.25rem 0 .1rem">' + tr('clientUi.mealTotalsHint') + '</p>' +
                '<div style="display:flex;flex-wrap:wrap;gap:1.6rem;margin-top:.5rem">' +
                '<span><strong>' + averageTotals.kcal.toLocaleString('en-US') + '</strong>' + tr('label.kcal') + '</span>' +
                '<span>' + tr('label.protein') + '<strong>' + averageTotals.p + 'g</strong></span>' +
                '<span>' + tr('label.carbs') + '<strong>' + averageTotals.c + 'g</strong></span>' +
                '<span>' + tr('label.fat') + '<strong>' + averageTotals.f + 'g</strong></span></div></div>' +
                [['Breakfast', tr('label.breakfast')], ['Lunch', tr('label.lunch')], ['Dinner', tr('label.dinner')], ['Snack', tr('label.snack')]].map(function (slotPair) {
                  var slot = slotPair[0];
                  var options = u.mealOptions[slot] || [];
                  return '<div class="card u-mb-1rem"><div class="u-d-flex_ai-center_gap-_6rem"><h3 class="u-flex-1">' + tr('clientUi.slotOptions', { slot: slotPair[1] }) + '</h3>' +
                    '<button class="btn sm" data-act="meal-option-add" data-member="' + i + '" data-slot="' + slot + '">' + tr('clientUi.addRecipes') + '</button></div>' +
                    (options.length ? options.map(function (option, optionIdx) {
                      return '<div class="kv"><span><strong>' + esc(option.n) + '</strong><br /><small class="u-c-ink-3">' +
                        option.kcal + tr('macro.kcalP') + option.p + tr('macro.gC') + option.c + tr('macro.gF') + option.f + 'g' +
                        (option.note ? ' · ' + esc(option.note) : '') + '</small></span><span>' +
                        '<button class="btn ghost sm" data-act="meal-option-edit" data-member="' + i + '" data-slot="' + slot + '" data-i="' + optionIdx + '">' + tr('label.edit') + '</button>' +
                        '<button class="btn ghost sm" data-act="meal-option-delete" data-member="' + i + '" data-slot="' + slot + '" data-i="' + optionIdx + '">' + tr('label.delete') + '</button></span></div>';
                    }).join('') : '<p style="color:var(--ink-3);font-size:.87rem;margin-top:.5rem">' + tr('clientUi.noSlotOptions', { slot: slotPair[1] }) + '</p>') + '</div>';
                }).join(''));
      } else if (tab === 'payments') {
        // The record may arrive without its ledger; the tab asks the payments
        // endpoint once, then draws what it got.
        if (!u.paymentsLoaded) {
          u.paymentsLoaded = true;
          if (typeof reloadClientPayments === 'function') reloadClientPayments(u);
        }
        body = paymentsPanel(u, i);
      } else if (tab === 'documents') {
        var docs = u.documents || [];
        body = '<div class="card u-mb-1rem"><h3 class="u-mb-_6rem">' + tr('clientRecord.formSubmissions') + '</h3>' + formsCell(u, i) +
          (u.forms.initialAnswers
            ? '<div class="u-mt-_9rem"><div class="ev-eyebrow u-mb-_4rem">' + tr('clientRecord.initialDetailedAnswers') + '</div>' +
              Object.keys(u.forms.initialAnswers).map(function (q) {
                var answer = u.forms.initialAnswers[q];
                return '<div class="kv"><span>' + esc(q) + '</span><span><b>' + formAnswerHtml(answer) + '</b> ' +
                  (answer && typeof answer === 'object' ? '' :
                    '<button class="btn ghost sm" data-act="initial-answer-edit" data-member="' + i + '" data-key="' + esc(q) + '">' + tr('label.edit') + '</button>') + '</span></div>';
              }).join('') + '</div>'
            : '<p style="color:var(--ink-3);font-size:.88rem;margin-top:.7rem">' + tr('clientRecord.formNotFilled') + '</p>') +
          ((u.forms.checkins || []).length ? '<div class="u-mt-_8rem">' + u.forms.checkins.map(function (entry, entryIdx) {
            return '<div class="kv"><span>' + tr('clientUi.checkinDot', { date: trDate(entry.date) }) + '</span><span>' +
              '<button class="btn ghost sm" data-act="checkin-entry-edit" data-member="' + i + '" data-i="' + entryIdx + '">' + tr('label.edit') + '</button>' +
              '<button class="btn ghost sm" data-act="checkin-entry-delete" data-member="' + i + '" data-i="' + entryIdx + '">' + tr('label.delete') + '</button></span></div>';
          }).join('') + '</div>' : '') + '</div>' +
          '<div class="card"><div class="u-d-flex_gap-_6rem_ai-center_fw-wrap"><h3 class="u-flex-1">' + tr('label.documents') + '</h3>' +
          '<span class="badge ' + ((u.clientSettings && u.clientSettings.documents) ? 'green' : 'grey') + '">' +
            ((u.clientSettings && u.clientSettings.documents) ? tr('clientRecord.clientSeesTicked') : tr('clientRecord.clientCannotSee')) + '</span>' +
          '<button class="btn primary sm" data-act="add-document" data-i="' + i + '">' + tr('clientUi.addDocument') + '</button></div>' +
          '<p style="color:var(--ink-2);font-size:.88rem;margin:.5rem 0 .8rem">' + tr('clientUi.documentsExplainer') + '</p>' +
          (docs.length ? docs.map(function (doc, docIdx) {
            return '<div class="kv"><span><strong>' + esc(doc.title) + '</strong><br /><small class="u-c-ink-3">' + esc(doc.type) + ' · ' + trDate(doc.date) +
              (doc.fileName ? ' · ' + esc(doc.fileName) : '') + (doc.note ? ' · ' + esc(doc.note) : '') +
              (doc.visibleToClient ? tr('clientRecord.shownToClient') : tr('clientRecord.youOnly')) + '</small></span>' +
              '<span><button class="btn sm" data-act="edit-document" data-i="' + i + '" data-doc="' + docIdx + '">' + tr('label.edit') + '</button> ' +
              '<button class="btn sm" data-act="delete-document" data-i="' + i + '" data-doc="' + docIdx + '">' + tr('label.delete') + '</button></span></div>';
          }).join('') : '<p class="u-c-ink-3_fs-_9rem">' + tr('clientRecord.noDocuments') + '</p>') + '</div>' +
          clientFilesCard(u, i, 'medicalResults', tr('clientRecord.medicalResults'),
            tr('clientUi.medicalResultsHint'),
            u.clientSettings && u.clientSettings.medicalDocs) +
          clientFilesCard(u, i, 'screenshots', tr('clientUi.screenshots'),
            tr('clientRecord.screenshotsHint'),
            u.clientSettings && u.clientSettings.extraPrivate);
      } else {
        body = clientSettingsHtml(u, i);
      }
      return head + body;
    }
    function pagePotential() {
      var now = new Date();
      function inThisMonth(dateStr) {
        if (!dateStr) return false;
        var d = new Date(dateStr + 'T00:00:00');
        return d.getFullYear() === now.getFullYear() && d.getMonth() === now.getMonth();
      }
      var offersMonth = POTENTIAL.filter(function (p) { return inThisMonth(p.offerDate) || inThisMonth(p.lastOfferDate); }).length;
      var joinedMonth = (S.joinedThisMonth || []).filter(inThisMonth).length +
        POTENTIAL.filter(function (p) { return inThisMonth(p.joinedDate); }).length;
      var sources = ['All'].concat(POT_SOURCES);
      return '<div class="page-head"><div><h1>' + tr('nav.potentialClients') + '</h1><p class="sub">' + tr('potential.subtitle') + '</p></div>' +
        '<div class="spacer"></div>' +
        (S.lastJoined ? '<button class="btn" data-act="pot-undo-join">' + tr('potentialUi.undoJoin', { name: S.lastJoined.member.n }) + '</button>' : '') +
        '<button class="btn" data-act="pot-export">' + tr('potential.exportCsv') + '</button>' +
        '<button class="btn primary" data-act="pot-add">' + tr('potential.add') + '</button></div>' +
        '<div class="grid c3 u-mb-1rem">' +
          statCard(tr('nav.potentialClients'), String(POTENTIAL.length), tr('potential.onBoardNow')) +
          statCard(tr('potential.offersSentMonth'), String(offersMonth), tr('potential.offerMessagesSent')) +
          statCard(tr('potential.joinedThisMonth'), String(joinedMonth), tr('potential.becameClients')) +
        '</div>' +
        '<div class="card u-mb-1rem"><div class="filter-row">' +
          '<div class="searchbox"><span class="mag">' + I.search + '</span><input class="input" id="pot-q" type="text" placeholder="' + tr('potential.searchPlaceholder') + '" value="' + esc(S.potQ || '') + '" /></div>' +
        '</div><div class="chip-row u-mt-_9rem">' +
          sources.map(function (s) {
            var c = s === 'All' ? POTENTIAL.length : POTENTIAL.filter(function (p) { return potSourceKey(p.source) === s; }).length;
            return '<button class="chip' + ((S.potSource || 'All') === s ? ' on' : '') + '" data-potsource="' + s + '">' + (s === 'All' ? tr('clients.filterAll') : potSourceLabel(s)) + ' (' + c + ')</button>';
          }).join('') +
        '</div></div>' +
        '<div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(270px,1fr));gap:1rem;align-items:start">' +
          POT_STATUSES.filter(function (status) { return !S.potStatus || S.potStatus === 'All' || S.potStatus === status; }).map(function (status) {
            var total = POTENTIAL.filter(function (p) { return p.status === status; }).length;
            var cards = POTENTIAL.map(function (p, i) { return { p: p, i: i }; })
              .filter(function (r) { return r.p.status === status && potMatches(r.p); });
            return '<div><div class="section-label" style="margin-top:0">' + status.toUpperCase() + ' (' + total + (cards.length !== total ? tr('potential.showing') + cards.length : '') + ')</div>' +
              (cards.length ? cards.map(function (r) { return potCard(r.p, r.i); }).join('')
                : '<p style="color:var(--ink-3);font-size:.88rem;padding:.4rem 0">' + tr('potential.noOne') + '</p>') + '</div>';
          }).join('') +
        '</div>';
    }
    function pageAccounts() {
      var accounts = window.ACCOUNTS || [];
      var clients = window.ACCOUNT_CLIENTS || [];
      var coaches = window.COACH_LIST || [];
      var last = window.ACCOUNT_CREATED || null;
      var roleLabel = { admin: tr('settings.roleOwner'), coach: tr('label.coach'), member: tr('label.client') };
      function statusOf(a) {
        if (!a.active) return '<span class="badge grey">' + tr('accounts.turnedOff') + '</span>';
        if (a.must_change) return '<span class="badge amber">' + tr('accounts.inviteNotUsed') + '</span>';
        return '<span class="badge green">' + tr('label.active') + '</span>';
      }
      return '<div class="page-head"><div><h1>' + tr('nav.accountsAccess') + '</h1>' +
        '<p class="sub">' + tr('accounts.intro') + '</p></div></div>' +
        backupCard() +
        (window.ACCOUNT_RESET ? '<div class="card" style="margin-bottom:1rem;border:1px solid var(--amber, #b45309);overflow-wrap:anywhere;word-break:break-word">' +
          '<h3 style="margin-bottom:.2rem">' + tr('accountsUi.resetFor', { name: window.ACCOUNT_RESET.name || window.ACCOUNT_RESET.email }) + '</h3>' +
          '<p style="color:var(--ink-3);font-size:.85rem;margin-bottom:.5rem;overflow:hidden;text-overflow:ellipsis;white-space:nowrap">' + esc(window.ACCOUNT_RESET.email) + '</p>' +
          '<p style="color:var(--ink-2);font-size:.9rem;margin-bottom:.7rem">' + tr('accountsUi.resetExplainer') + '</p>' +
          '<div class="u-d-flex_gap-_6rem_ai-center_fw-wrap">' +
            '<code style="font-size:1.15rem;font-weight:700;background:var(--surface-2);border-radius:8px;padding:.5rem .8rem">' + esc(window.ACCOUNT_RESET.code) + '</code>' +
            '<button class="btn primary sm" data-act="copy-code" data-v="' + esc(window.ACCOUNT_RESET.code) + '">' + tr('accounts.copyCode') + '</button>' +
            '<button class="btn sm" data-reset-dismiss>' + tr('label.done') + '</button>' +
          '</div></div>' : '') +
        (last ? '<div class="card" style="margin-bottom:1rem;border:1px solid var(--blue)">' +
          '<h3 class="u-mb-_3rem">' + tr('accountsUi.inviteCreated', { email: last.email }) + '</h3>' +
          '<p style="color:var(--ink-2);font-size:.9rem;margin-bottom:.7rem">' + tr('accounts.codeExplainer') + '</p>' +
          '<div class="u-d-flex_gap-_6rem_ai-center_fw-wrap">' +
            '<code style="font-size:1.15rem;font-weight:700;background:var(--surface-2);border-radius:8px;padding:.5rem .8rem">' + esc(last.inviteCode) + '</code>' +
            '<button class="btn primary sm" data-act="copy-code" data-v="' + esc(last.inviteCode) + '">' + tr('accounts.copyCode') + '</button>' +
            inviteShareHtml((function () {
              // The code from the server is authoritative; the client record, when
              // the page has it, supplies the name and the phone for WhatsApp.
              var match = (USERS || []).filter(function (u) { return u.e && last.email && u.e.toLowerCase() === String(last.email).toLowerCase(); })[0];
              var shareMember = match ? { n: match.n, e: match.e, ph: match.ph, code: last.inviteCode } : { n: (last.name || String(last.email || '').split('@')[0]), e: last.email, ph: last.phone || '', code: last.inviteCode };
              return shareMember;
            })()) +
            '<button class="btn sm" data-act="dismiss-invite">' + tr('label.done') + '</button>' +
          '</div>' +
          '<p style="color:var(--ink-2);font-size:.88rem;margin-top:.8rem">' + tr('accountsUi.tellThem', { host: location.host }) + '</p>' +
        '</div>' : '') +
        '<div class="grid c2">' +
        '<div class="card"><h3>' + tr('accounts.addCoachLogin') + '</h3>' +
          '<p class="u-c-ink-2_fs-_9rem_m-_4rem-0-_9rem">' + tr('accounts.coachExplainer') + '</p>' +
          '<div class="u-d-grid_gap-_7rem">' +
            '<div><label class="field" for="acc-coach-name">' + tr('clientSettings.coachName') + '</label><input class="input" id="acc-coach-name" placeholder="' + tr('clientSettings.coachName') + '" /></div>' +
            '<div><label class="field" for="acc-coach-email">' + tr('settings.coachEmail') + '</label><input class="input" id="acc-coach-email" type="email" placeholder="coach@example.com" /></div>' +
            '<button class="btn primary" data-act="acc-add-coach">' + tr('settings.createCoachLogin') + '</button>' +
          '</div></div>' +
        '<div class="card"><h3>' + tr('accounts.giveClientAccess') + '</h3>' +
          '<p class="u-c-ink-2_fs-_9rem_m-_4rem-0-_9rem">' + tr('accounts.clientAccessExplainer') + '</p>' +
          '<div class="u-d-grid_gap-_7rem">' +
            '<div><label class="field" for="acc-client">' + tr('label.client') + '</label>' +
            '<select class="input" id="acc-client">' +
              (clients.length ? clients.map(function (c) {
                return '<option value="' + esc(c.id) + '">' + esc(c.n) + '-' + esc(c.code) + (c.e ? '-' + esc(c.e) : '') + '</option>';
              }).join('') : '<option value="">' + tr('accounts.noClientsYet') + '</option>') +
            '</select></div>' +
            '<div><label class="field" for="acc-client-email">' + tr('accounts.clientEmail') + '</label><input class="input" id="acc-client-email" type="email" placeholder="client@example.com" /></div>' +
            '<button class="btn primary" data-act="acc-add-client">' + tr('accounts.createClientLogin') + '</button>' +
          '</div></div>' +
        (S.accountRole === 'admin' ? '<div class="card"><h3>' + tr('accounts.addAnotherOwner') + '</h3>' +
          '<p class="u-c-ink-2_fs-_9rem_m-_4rem-0-_9rem">' + tr('accounts.ownerExplainer') + '</p>' +
          '<div class="u-d-grid_gap-_7rem">' +
            '<div><label class="field" for="acc-owner-name">' + tr('accounts.ownerName') + '</label><input class="input" id="acc-owner-name" placeholder="' + tr('accounts.ownerName') + '" /></div>' +
            '<div><label class="field" for="acc-owner-email">' + tr('accounts.ownerEmail') + '</label><input class="input" id="acc-owner-email" type="email" placeholder="owner@example.com" /></div>' +
            '<button class="btn primary" data-act="acc-add-owner">' + tr('accounts.createOwnerLogin') + '</button>' +
          '</div></div>' : '') +
        '</div>' +
        '<div class="card u-mt-1rem"><h3>' + tr('accounts.clientsAndCoach') + '</h3>' +
          '<p style="color:var(--ink-2);font-size:.9rem;margin:.4rem 0 .8rem">' + tr('accounts.clientsAndCoachExplainer') + '</p>' +
          '<div style="overflow-x:auto"><table class="tbl"><thead><tr><th>' + tr('label.client') + '</th><th>' + tr('label.code') + '</th><th>' + tr('label.coach') + '</th><th class="col-actions"></th></tr></thead><tbody>' +
          (clients.length ? clients.map(function (c) {
            return '<tr><td>' + esc(c.n) + '</td><td>' + esc(c.code) + '</td>' +
              '<td><select class="input" id="acc-coach-for-' + esc(c.id) + '" aria-label="' + tr('label.coachForClient', { name: c.n }) + '" style="min-width:180px">' +
                '<option value=""' + (c.coachId ? '' : ' selected') + '>' + tr('accounts.noCoachYet') + '</option>' +
                coaches.map(function (k) {
                  return '<option value="' + esc(k.id) + '"' + (c.coachId === k.id ? ' selected' : '') + '>' + esc(k.n) + '</option>';
                }).join('') +
              '</select></td>' +
              '<td class="col-actions"><button class="btn sm" data-act="acc-assign-coach" data-id="' + esc(c.id) + '">' + tr('accounts.saveCoach') + '</button></td></tr>';
          }).join('') : '<tr><td colspan="4" class="u-c-ink-3">' + tr('accounts.noClients') + '</td></tr>') +
          '</tbody></table></div></div>' +
        '<div class="card u-mt-1rem"><h3>' + tr('accounts.allAccounts') + '</h3>' +
          '<p style="color:var(--ink-2);font-size:.9rem;margin:.4rem 0 .8rem">' + tr('accounts.allAccountsExplainer') + '</p>' +
          '<div style="overflow-x:auto"><table class="tbl"><thead><tr><th>' + tr('label.email') + '</th><th>' + tr('label.role') + '</th><th>' + tr('clients.colName') + '</th><th>' + tr('clients.colStatus') + '</th><th>' + tr('accounts.createdBy') + '</th><th class="col-actions"></th></tr></thead><tbody>' +
          (accounts.length ? accounts.map(function (a) {
            return '<tr><td>' + esc(a.email) + '</td><td>' + esc(roleLabel[a.role] || a.role) + '</td>' +
              '<td>' + esc(a.coach_name || a.member_name || a.display_name || '') + '</td>' +
              '<td>' + statusOf(a) + '</td>' +
              '<td style="font-size:.85rem;color:var(--ink-2)">' + (a.created_by ? esc(a.created_by) + ' · ' + esc(String(a.created_at_by || '').slice(0, 10)) : '-') + '</td>' +
              '<td class="col-actions">' + (a.role === 'admin' ? '' :
                '<button class="btn sm" data-act="acc-toggle" data-id="' + esc(a.id) + '" data-active="' + (a.active ? '1' : '0') + '">' +
                (a.active ? tr('accounts.turnOff') : tr('accounts.turnOn')) + '</button> ' +
                '<button class="btn sm" data-reset-account="' + esc(a.id) + '" data-reset-email="' + esc(a.email) + '" data-reset-name="' + esc(a.coach_name || a.member_name || a.display_name || a.email) + '">' + tr('accounts.resetPassword') + '</button>') + '</td></tr>';
          }).join('') : '<tr><td colspan="5" class="u-c-ink-3">' + tr('settings.noAccounts') + '</td></tr>') +
          '</tbody></table></div></div>';
    }
    function pageFollowUp() {
      var data = window.FOLLOW_UP || { rows: [], today: 0, waiting: 0, adjustments: 0 };
      var rows = data.rows || [];
      var todays = rows.filter(function (r) { return r.isToday; });
      var earlier = rows.filter(function (r) { return !r.isToday; });
      function badge(row) {
        var cls = row.status === 'ok' ? 'green' : row.status === 'adjust' ? 'amber' : row.status === 'looked' ? 'blue' : 'grey';
        // The server names the state in English; the page says it in the reader's language.
        var STATUS = { received: 'followup.received', looked: 'followup.lookedAtIt', ok: 'followup.fineAsItIs', adjust: 'followup.needsAdjustment' };
        var ADJUST = { diet: 'followup.adjustDiet', exercises: 'followup.adjustExercises', other: 'followup.somethingElse' };
        var label = STATUS[row.status] ? tr(STATUS[row.status]) : row.statusLabel;
        var adj = row.adjustment ? (ADJUST[row.adjustment] ? tr(ADJUST[row.adjustment]) : row.adjustment) : '';
        return '<span class="badge ' + cls + '">' + esc(label) + (adj ? ' · ' + esc(adj) : '') + '</span>';
      }
      function card(row) {
        var answers = Object.keys(row.answers || {}).slice(0, 4).map(function (k) {
          return '<div class="kv"><span>' + esc(k) + '</span><b>' + esc(String(row.answers[k])) + '</b></div>';
        }).join('');
        return '<div class="card u-mb-_8rem">' +
          '<div style="display:flex;justify-content:space-between;gap:.5rem;align-items:baseline;flex-wrap:wrap">' +
            '<strong>' + esc(row.memberName) + ' <span style="color:var(--ink-3);font-weight:500">' + esc(row.memberCode) + '</span></strong>' +
            badge(row) + '</div>' +
          '<div style="font-size:.85rem;color:var(--ink-3);margin:.2rem 0 .5rem">' + esc(row.date) + (row.isToday ? tr('followup.today') : '') + '</div>' +
          (answers ? '<div class="u-mb-_6rem">' + answers + '</div>' : '') +
          (row.note ? '<p style="font-size:.86rem;color:var(--ink-2);margin-bottom:.5rem">' + tr('followupUi.hisNote', { text: row.note }) + '</p>' : '') +
          '<div style="display:flex;gap:.4rem;flex-wrap:wrap">' +
            '<button class="btn sm" data-checkin-review="' + esc(row.id) + '" data-status="looked" data-version="' + row.version + '">' + tr('followup.lookedAtIt') + '</button>' +
            '<button class="btn sm" data-checkin-review="' + esc(row.id) + '" data-status="ok" data-version="' + row.version + '">' + tr('followup.fineAsItIs') + '</button>' +
            '<button class="btn sm" data-checkin-review="' + esc(row.id) + '" data-status="adjust" data-adjust="diet" data-version="' + row.version + '">' + tr('followup.adjustDiet') + '</button>' +
            '<button class="btn sm" data-checkin-review="' + esc(row.id) + '" data-status="adjust" data-adjust="exercises" data-version="' + row.version + '">' + tr('followup.adjustExercises') + '</button>' +
            '<button class="btn sm" data-checkin-review="' + esc(row.id) + '" data-status="adjust" data-adjust="other" data-version="' + row.version + '">' + tr('followup.somethingElse') + '</button>' +
          '</div></div>';
      }
      return '<div style="padding-bottom:6rem"><div class="page-head"><div><h1>' + tr('nav.checkinFollowUp') + '</h1>' +
        '<p class="sub">' + tr('followup.subtitle') + '</p></div></div>' +
        '<div style="display:flex;gap:.5rem;margin-bottom:1rem">' +
          '<div class="card" style="flex:1;padding:.7rem .6rem"><div class="ev-eyebrow">' + tr('clients.today') + '</div><div style="font-size:1.4rem;font-weight:800">' + Number(data.today || 0) + '</div></div>' +
          '<div class="card" style="flex:1;padding:.7rem .6rem"><div class="ev-eyebrow">' + tr('label.waiting') + '</div><div style="font-size:1.4rem;font-weight:800">' + Number(data.waiting || 0) + '</div></div>' +
          '<div class="card" style="flex:1;padding:.7rem .6rem"><div class="ev-eyebrow">' + tr('label.adjust') + '</div><div style="font-size:1.4rem;font-weight:800">' + Number(data.adjustments || 0) + '</div></div>' +
        '</div>' +
        (todays.length ? '<h3 style="margin:.6rem 0 .5rem">' + tr('clients.today') + '</h3>' + todays.map(card).join('') : '') +
        (earlier.length ? '<h3 style="margin:.9rem 0 .5rem">' + tr('label.earlier') + '</h3>' + earlier.map(card).join('') : '') +
        (!rows.length ? '<div class="card"><p class="u-c-ink-2">' + tr('followup.empty') + '</p></div>' : '') +
        '</div>';
    }

// (a fresh hash so a poisoned cache entry for this file is retired)
