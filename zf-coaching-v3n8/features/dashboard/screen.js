// The dashboard: the numbers the coach opens the app for, the cards that
// carry them, and the two blocks that say who needs him today. Inline in
// index.html until Batch 0; the code is unchanged, only the file moved.

    function statCard(lbl, num, delta, color, primary, hint) {
      return '<div class="card stat-card' + (primary ? ' primary' : '') + '"' + (hint ? ' title="' + esc(hint) + '"' : '') + '><div class="lbl">' + lbl + '</div>' +
        '<div class="num">' + num + '</div>' +
        '<div class="delta"' + (color ? ' style="color:var(--' + color + ')"' : '') + '>' + delta + '</div></div>';
    }
    // The period the numbers cover, written out. A screen that says "this week"
    // and leaves the reader to work out which week is a screen that hides its own
    // meaning.
    function weekStartLabel() {
      var now = new Date();
      var start = new Date(now.getTime() - 6 * 86400000);
      return trDate(start, { year: false });
    }
    function weekPeriodLabel() {
      var now = new Date();
      var fmt = function (d) { return trDate(d, { year: false }); };
      return tr('dashboard.period', { from: weekStartLabel(), to: fmt(now), year: now.getFullYear() });
    }
    function daysLeft(u) { return subscriptionDaysLeft(u); }
    function daysBadge(u) {
      var d = daysLeft(u);
      if (d === null || d === undefined) return '<span class="badge grey">' + tr('dashboard.noEndDate') + '</span>';
      var cls = d <= 7 ? 'red' : d <= 30 ? 'amber' : 'green';
      return '<span class="badge ' + cls + '">' + (d > 0 ? tr('dashboard.daysLeft', { count: countLabel(d, 'day') }) : tr('dashboard.expired')) + '</span>';
    }
    function expRow(r) {
      var u = r.u, digits = u.ph.replace(/[^0-9]/g, '');
      return '<div class="member-row"><button class="exp-main" data-act="view-client" data-i="' + r.i + '" data-id="' + esc(u.id || '') + '"><span class="avatar ' + u.color + '">' + initials(u.n) + '</span>' +
        '<span class="u-minw-0"><span class="nm">' + esc(u.n) + '</span><span class="em">' + esc(dataLabel(u.sub)) + '</span></span></button>' +
        '<span style="margin-left:auto;display:flex;gap:.5rem;align-items:center;flex-wrap:wrap;justify-content:flex-end">' + daysBadge(u) + paidBadge(u) +
        '<a class="wa-ic" href="' + waLink(digits) + '" target="_blank" rel="noopener" title="' + tr('dashboard.chatOnWhatsApp') + '" aria-label="' + tr('dashboard.chatOnWhatsApp') + '">' + I.wa + '</a></span></div>';
    }
    /* Dashboard: headline summary numbers first, everything summarised in
       one place as numbers and graphs (client's spec video). */
    function barRow(label, value, max, color, filterKey) {
      var pct = max > 0 ? Math.max(4, Math.round(value / max * 100)) : 0;
      var fills = { blue: 'var(--blue)', grey: 'var(--line-2)', red: 'var(--blue)', amber: 'var(--line-2)', green: 'var(--ink-3)' };
      var inner = '<span style="flex:0 0 150px;font-size:.86rem;color:var(--ink-2)">' + esc(label) + '</span>' +
        '<span style="flex:1;height:12px;border-radius:6px;background:var(--surface-2);overflow:hidden"><span style="display:block;height:100%;width:' + pct + '%;border-radius:6px;background:' + (fills[color] || fills.blue) + '"></span></span>' +
        '<strong style="flex:0 0 34px;text-align:right;font-size:.9rem">' + value + '</strong>';
      // A band on the dashboard is a way in to the people in it, not a picture.
      if (filterKey) {
        return '<button data-act="open-group" data-filter="' + esc(filterKey) + '" style="display:flex;align-items:center;gap:.7rem;margin:.45rem 0;width:100%;background:none;border:0;padding:0;cursor:pointer;text-align:left">' + inner + '</button>';
      }
      return '<div style="display:flex;align-items:center;gap:.7rem;margin:.45rem 0">' + inner + '</div>';
    }
    // The home-screen shortcuts he asked for: each one opens the clients who
    // have not done that thing, instead of a number he has to chase.
    function shortcutRow(d) {
      var c = (d && d.counts) || {};
      var cards = [
        [tr('dashboard.noCheckin'), c.noCheckinWeek || 0, 'no-checkin'],
        [tr('dashboard.nothingProgrammed'), c.noPlan || 0, 'need-programming'],
        [tr('dashboard.noFormsFilled'), c.noForms || 0, 'no-forms'],
        [tr('dashboard.notLoggedThisWeek'), c.notLoggedWeek || 0, 'offline'],
        [tr('dashboard.finishedClients'), c.finished || 0, 'finished']
      ];
      return '<div class="grid c3 u-mt-1rem">' + cards.map(function (card) {
        return '<button class="card" data-act="dash-shortcut" data-filter="' + card[2] + '" style="text-align:left;cursor:pointer;border:1px solid var(--line)">' +
          '<div style="font-size:.85rem;color:var(--ink-2)">' + esc(card[0]) + '</div>' +
          '<div style="font-size:1.5rem;font-weight:700;margin-top:.2rem">' + card[1] + '</div>' +
          '<div style="font-size:.8rem;color:var(--ev-blue);margin-top:.25rem">' + tr('dashboard.openList') + '</div></button>';
      }).join('') + '</div>';
    }
    // A dashboard block earns its place by leading somewhere: the count, one line
    // saying what to do about it, and the clients themselves, each one a way in.
    function attentionBlock(title, hint, rows, total, tone, detailOf, filterKey) {
      var list = rows || [];
      // The number is a door: it opens the full list of the people behind it, not
      // just the five names that fit on the card.
      // The number is the hero: no pill, no colour, no icon. It sits where the eye
      // lands and it is the thing you press.
      // The number is the hero: no pill, no colour, no icon, and no chevron after
      // it. A small &rsaquo; rode along with the count and read as a stray mark
      // in front of it in Arabic, so the number now stands alone.
      var badge = filterKey
        ? '<button data-act="open-group" data-filter="' + esc(filterKey) + '" style="border:0;background:none;padding:0;cursor:pointer;font:inherit;font-size:1.5rem;font-weight:800;font-variant-numeric:tabular-nums;color:var(--ink)" title="' + tr('dashboard.openAll', { count: total }) + '">' + total + '</button>'
        : '<span style="font-size:1.5rem;font-weight:800;font-variant-numeric:tabular-nums">' + total + '</span>';
      return '<div class="card"><div style="display:flex;gap:.6rem;align-items:baseline;flex-wrap:wrap">' +
        '<h3 class="u-flex-1_m-0" title="' + esc(hint) + '">' + esc(title) + '</h3>' + badge + '</div>' +
        '<div style="height:.6rem"></div>' +
        (list.length ? list.map(function (row) {
          var detail = detailOf ? detailOf(row) : (row.subEnd ? tr('dashboard.endsOn', { date: trDate(row.subEnd) }) : dataLabel(row.paid));
          return '<button class="kv" data-act="open-client" data-id="' + esc(row.id) + '" style="width:100%;text-align:left;background:none;border:0;border-top:1px solid var(--line);padding:.45rem 0;cursor:pointer">' +
            '<span><strong class="u-fs-_9rem">' + esc(row.n) + '</strong>' +
            (row.code ? ' <span class="badge grey">' + esc(row.code) + '</span>' : '') + '</span>' +
            '<span class="u-fs-_82rem_c-ink-3">' + esc(detail) + '</span></button>';
        }).join('') : '<p class="u-c-ink-3_fs-_88rem">' + tr('dashboard.nobodyNow') + '</p>') +
        (total > list.length ? '<div style="font-size:.8rem;color:var(--ink-3);margin-top:.4rem">' + esc(tr('dashboard.andMore', { count: countLabel(total - list.length, 'client') })) + '</div>' : '') +
        '</div>';
    }

    // The three trends at the top of the dashboard: money in by month (owner
    // only), new clients by month, and how many clients checked in each week.
    function trendsBlock(d) {
      var t = d.trends;
      if (!t || !t.months) return '';
      var labels = t.months.map(zfShortMonth);
      function delta(arr) {
        var a = arr[arr.length - 2] || 0, b = arr[arr.length - 1] || 0;
        if (!a && !b) return '';
        if (!a) return '<span class="zf-trend-delta up">' + tr('dashboard.trendNew') + '</span>';
        var pct = Math.round((b - a) / a * 100);
        if (!pct) return '';
        return '<span class="zf-trend-delta ' + (pct > 0 ? 'up' : pct < 0 ? 'down' : '') + '"><bdi dir="ltr">' + (pct > 0 ? '+' : '') + pct + '%</bdi></span>';
      }
      function trendCard(title, big, unit, deltaHtml, chart) {
        return '<section class="card zf-trend"><div class="zf-trend-head"><h3>' + esc(title) + '</h3>' + deltaHtml + '</div>' +
          '<div><b class="zf-trend-head-num" style="font-size:1.45rem;font-weight:800;letter-spacing:-.02em">' + big + '</b> <small style="color:var(--ink-3);font-weight:600">' + esc(unit) + '</small></div>' + chart + '</section>';
      }
      var weeks = t.checkinWeeks || [];
      var rate = weeks.map(function (n) { return t.clients ? Math.round(n / t.clients * 100) : 0; });
      var weekLabels = weeks.map(function (n, i) { return i === weeks.length - 1 ? tr('dashboard.trendThisWeek') : '-' + (weeks.length - 1 - i); });
      return '<div class="zf-trends">' +
        (t.revenue ? trendCard(tr('dashboard.trendRevenue'), zfNum(t.revenue[t.revenue.length - 1]), tr('life.currency') + ' · ' + tr('dashboard.trendThisMonth'), delta(t.revenue), zfBars(t.revenue, labels, { label: tr('dashboard.trendRevenue') })) : '') +
        trendCard(tr('dashboard.trendNewClients'), String(t.newClients[t.newClients.length - 1] || 0), tr('dashboard.trendThisMonth'), delta(t.newClients), zfBars(t.newClients, labels, { color: '#3a8fd4', label: tr('dashboard.trendNewClients') })) +
        trendCard(tr('dashboard.trendCheckins'), (rate[rate.length - 1] || 0) + '%', tr('dashboard.trendCheckinsUnit'), delta(rate), zfLine(rate, weekLabels, { max: 100, unit: '%', color: '#1f8a4c', label: tr('dashboard.trendCheckins') })) +
      '</div>';
    }
    function pageDashboard() {
      var d = DASH || { counts: {}, groups: [], leads: [], endingSoon: [] };
      var c = d.counts || {};
      var buckets = [
        [tr('dashboard.endingThisWeek'), c.endingWeek || 0, 'red', 'ending-week'],
        [tr('dashboard.endingNextWeek'), c.endingNextWeek || 0, 'amber', 'ending-next-week'],
        [tr('dashboard.ending15to30'), c.ending15to30 || 0, 'blue', 'ending-15-30'],
        [tr('dashboard.endingLater'), c.endingLater || 0, 'green', 'ending-30-plus']
      ];
      var endMax = Math.max.apply(null, buckets.map(function (b) { return b[1]; }).concat([1]));
      var groupRows = (d.groups || []).map(function (g) { return [g.name, g.n]; });
      var groupMax = Math.max.apply(null, groupRows.map(function (b) { return b[1]; }).concat([1]));
      var leadRows = (d.leads || []).map(function (l) { return [l.status, l.n]; });
      var potMax = Math.max.apply(null, leadRows.map(function (b) { return b[1]; }).concat([1]));
      var paid = c.paid || 0, pendingPay = c.pendingPayment || 0, notYetPay = c.notYetPayment || 0;
      var payMax = Math.max(paid, pendingPay, notYetPay, 1);
      var endingSoon = (d.endingSoon || []).map(function (m) {
        return { n: m.n, sub: m.sub, subEnd: m.subEnd, paid: m.paid, id: m.id };
      });
      return '<div class="page-head"><div><h1>' + tr('dashboard.title') + '</h1><p class="sub">' + esc(weekPeriodLabel()) + ' · ' + esc(tr('dashboard.summaryLine', { clients: countLabel(c.all || 0, 'client'), subscribed: countLabel(c.active || 0, 'subscription') })) + '</p></div>' +
        '<div class="spacer"></div><button class="btn" data-admin="openapp">' + ic('app') + ' ' + tr('dashboard.openApp') + '</button>' +
        '<button class="btn primary" data-act="create-user">' + ic('users') + ' ' + tr('dashboard.addClient') + '</button></div>' +
        (typeof lifeStrip === 'function' ? lifeStrip() : '') +
        '<div class="grid c4">' +
          statCard(tr('dashboard.clientsOnPlatform'), String(c.all || 0), '', null, true, tr('dashboard.clientsOnPlatformHint')) +
          statCard(tr('dashboard.joinedThisWeek'), String(c.newThisWeek || 0), tr('dashboard.newSince', { date: weekStartLabel() })) +
          statCard(tr('dashboard.subscribed'), String(c.active || 0), '', null, false, tr('dashboard.subscribedHint')) +
          statCard(tr('dashboard.endingThisWeek'), String(c.endingWeek || 0), '', null, false, tr('dashboard.endingThisWeekHint')) +
        '</div>' +
        trendsBlock(d) +
        '<div class="ev-eyebrow" style="margin:1.1rem 0 .5rem">' + tr('dashboard.needsYou') + '</div>' +
        '<div class="grid c3">' +
          attentionBlock(tr('dashboard.renewalsThisWeek'), tr('dashboard.renewalsHint'), (d.attention || {}).renewals, c.endingWeek || 0, 'red', function (row) { return tr('dashboard.endsOn', { date: trDate(row.subEnd) }); }, 'ending-week') +
          attentionBlock(tr('dashboard.noCheckin'), tr('dashboard.noCheckinHint'), (d.attention || {}).noCheckin, c.noCheckinWeek || 0, 'amber', function (row) { return dataLabel(row.sub); }, 'no-checkin') +
          attentionBlock(tr('dashboard.nothingProgrammed'), tr('dashboard.nothingProgrammedHint'), (d.attention || {}).noPlan, c.noPlan || 0, 'blue', function (row) { return dataLabel(row.sub); }, 'need-programming') +
          attentionBlock(tr('dashboard.notPaid'), tr('dashboard.notPaidHint'), (d.attention || {}).unpaid, (c.pendingPayment || 0) + (c.notYetPayment || 0), 'amber', function (row) { return dataLabel(row.paid) + (row.subEnd ? ' · ' + tr('dashboard.endsOn', { date: trDate(row.subEnd) }) : ''); }, 'unpaid') +
          attentionBlock(tr('dashboard.goneQuiet'), tr('dashboard.goneQuietHint'), (d.attention || {}).quiet, c.notLoggedWeek || 0, 'grey', function (row) { return row.lastLogin ? tr('dashboard.lastSeen', { date: trDate(String(row.lastLogin).slice(0, 10)) }) : tr('dashboard.noLoginRecorded'); }, 'offline') +
          attentionBlock(tr('dashboard.finishedClients'), tr('dashboard.finishedClientsHint'), [], c.finished || 0, 'grey', null, 'finished') +
        '</div>' +
        '<div class="grid c2 u-mt-1rem">' +
          '<div class="card"><h3 class="u-mb-_6rem" title="' + esc(tr('dashboard.subscriptionsEndingHint')) + '">' + tr('dashboard.subscriptionsEnding') + '</h3>' +
            buckets.map(function (b) { return barRow(b[0], b[1], endMax, b[2], b[3]); }).join('') +
            '<div class="u-mt-_7rem">' + (endingSoon.length ? endingSoon.map(function (m) {
              return '<button class="kv" data-act="open-client" data-id="' + esc(m.id) + '" style="width:100%;text-align:left;background:none;border:0;border-top:1px solid var(--line);padding:.45rem 0;cursor:pointer">' +
                '<span><strong class="u-fs-_9rem">' + esc(m.n) + '</strong><br /><small class="u-c-ink-3">' + esc(m.sub || '') + '</small></span>' +
                '<span class="u-fs-_82rem_c-ink-3">' + trDate(m.subEnd) + ' · ' + esc(m.paid || '') + '</span></button>';
            }).join('') : '<p class="u-c-ink-3_fs-_88rem">' + tr('dashboard.noSubsEnding') + '</p>') + '</div></div>' +
          '<div class="card"><h3 class="u-mb-_6rem" title="' + esc(tr('dashboard.clientsByGroupHint')) + '">' + tr('dashboard.clientsByGroup') + '</h3>' +
            (groupRows.length ? groupRows.map(function (b) { return barRow(b[0], b[1], groupMax, 'blue'); }).join('') : '<p class="u-c-ink-3_fs-_88rem">' + tr('dashboard.noGroups') + '</p>') +
            '<h3 style="margin:1.1rem 0 .6rem">' + tr('dashboard.payments') + '</h3>' +
            zfDonut([
              { value: paid, label: tr('dashboard.barPaid'), color: '#1f8a4c' },
              { value: pendingPay, label: tr('dashboard.barPending'), color: '#e0a13a' },
              { value: notYetPay, label: tr('dashboard.notYet'), color: '#c2491b' }
            ], { sub: tr('dashboard.clientsWord'), label: tr('dashboard.payments') }) +
          '</div>' +
        '</div>' +
        '<div class="grid c2 u-mt-1rem">' +
          '<div class="card"><h3 class="u-mb-_6rem" title="' + esc(tr('dashboard.potentialHint')) + '">' + tr('dashboard.potentialClients') + '</h3>' +
            (leadRows.length ? leadRows.map(function (b) { return barRow(b[0], b[1], potMax, 'blue'); }).join('') : '<p class="u-c-ink-3_fs-_88rem">' + tr('dashboard.noPotential') + '</p>') +
            '<button class="btn sm u-mt-_7rem" data-admin="potential">' + tr('dashboard.openPotential') + '</button></div>' +
          '<div class="card"><h3 class="u-mb-_6rem" title="' + esc(tr('dashboard.activityHint')) + '">' + tr('dashboard.activityThisWeek') + '</h3>' +
            '<div class="kv"><span>' + tr('dashboard.quizCompleted') + '</span><b>' + countLabel(c.quizWeek || 0, 'client') + '</b></div>' +
            '<div class="kv"><span>' + tr('dashboard.newWorkoutPlan') + '</span><b>' + (c.workoutWeek || 0) + ' ' + tr('dashboardUi.thisWeek') + '</b></div>' +
            '<div class="kv"><span>' + tr('dashboard.newDietPlan') + '</span><b>' + (c.dietWeek || 0) + ' ' + tr('dashboardUi.thisWeek') + '</b></div>' +
            '<div class="kv"><span>' + tr('dashboard.weeklyCheckin') + '</span><b>' + (c.checkinWeek || 0) + ' ' + tr('dashboardUi.thisWeek') + '</b></div>' +
            '<div class="kv"><span>' + tr('dashboard.expiredSubscriptions') + '</span><b>' + (c.expired || 0) + '</b></div>' +
            '<div class="kv"><span>' + tr('dashboard.openIssues') + '</span><b>' + (d.issuesOpen || 0) + '</b></div>' +
            '<button class="btn sm u-mt-_7rem" data-admin="daily">' + tr('dashboard.openDailySummary') + '</button></div>' +
        '</div>';
    }
