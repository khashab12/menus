// The daily screen.
    function pageDaily() {
      var members = USERS.filter(function (u) { return !u.archived; });
      var endingWeek = members.filter(function (u) { return daysLeft(u) > 0 && daysLeft(u) <= 7; });
      var expired = members.filter(function (u) { return daysLeft(u) <= 0; });
      var openIssues = ISSUES.filter(function (i) { return i.status !== 'RESOLVED'; });
      var pendingForms = members.filter(function (u) { return u.forms.initial !== 'Done' || !u.forms.checkin || daysSince(u.forms.checkin) > 7; });
      var renewals = members.filter(function (u) { return daysLeft(u) > 0; })
        .sort(function (a, b) { return daysLeft(a) - daysLeft(b); }).slice(0, 3).map(function (u) {
          return followRow(u.n, tr('dailyUi.subEnds', { date: trDate(u.subEnd), days: tr('dashboard.daysLeft', { count: countLabel(daysLeft(u), 'day') }), plan: u.sub }), u.paid);
        }).join('');
      var activity = members.filter(function (u) { return u.forms.checkin && daysSince(u.forms.checkin) <= 7; }).slice(0, 3).map(function (u) {
        return followRow(u.n, tr('dailyUi.checkinFilled', { date: trDate(u.forms.checkin), plan: u.sub }), tr('label.done'));
      }).join('') || '<p style="color:var(--ink-3);font-size:.9rem">' + tr('daily.noCheckins') + '</p>';
      return '<div class="page-head"><div><h1>' + tr('nav.dailySummary') + '</h1><p class="sub">' + tr('daily.intro') + '</p></div></div>' +
      '<div class="grid c4">' +
        statCard(tr('dashboard.endingThisWeek'), String(endingWeek.length), tr('daily.subsWithin7'), 'amber') +
        statCard(tr('common.expired'), String(expired.length), tr('daily.subsFinished'), 'red') +
        statCard(tr('dashboard.openIssues'), String(openIssues.length), tr('daily.ticketsOpen')) +
        statCard(tr('daily.formsPending'), String(pendingForms.length), tr('daily.formsPendingHint')) +
      '</div>' +
      '<div class="card" style="margin-top:1rem"><h3 style="margin-bottom:.5rem">' + tr('daily.activitySummary') + '</h3>' +
        '<div class="kv"><span>' + tr('dashboard.quizCompleted') + '</span><b>' + countLabel(members.filter(function (u) { return u.quizDate && daysSince(u.quizDate) <= 7; }).length, 'client') + '</b></div>' +
        '<div class="kv"><span>' + tr('dashboard.newWorkoutPlan') + '</span><b>' + members.filter(function (u) { return u.lw && daysSince(u.lw.date) <= 7; }).length + '</b></div>' +
        '<div class="kv"><span>' + tr('dashboard.newDietPlan') + '</span><b>' + members.filter(function (u) { return u.ld && daysSince(u.ld.date) <= 7; }).length + '</b></div>' +
        '<div class="kv"><span>' + tr('dashboard.weeklyCheckin') + '</span><b>' + members.filter(function (u) { return u.forms.checkin && daysSince(u.forms.checkin) <= 7; }).length + '</b></div>' +
        '<div class="kv"><span>' + tr('daily.loggedInThisWeek') + '</span><b>' + countLabel(members.filter(isConnectedMember).length, 'client') + '</b></div></div>' +
      '<div class="card" style="margin-top:1rem"><h3 style="margin-bottom:.6rem">' + tr('daily.last7Days') + '</h3>' +
        '<div class="table-wrap"><table class="users" style="min-width:0"><thead><tr><th>' + tr('label.day') + '</th><th>' + tr('daily.newSignups') + '</th><th>' + tr('daily.signedIn') + '</th><th>' + tr('daily.checkinsFilled') + '</th><th>' + tr('daily.quizCompleted') + '</th></tr></thead><tbody>' +
        [6, 5, 4, 3, 2, 1, 0].map(function (daysAgo) {
          var day = new Date(); day.setDate(day.getDate() - daysAgo);
          var key = day.toISOString().slice(0, 10);
          function countOn(pick) { return members.filter(function (u) { return pick(u) === key; }).length; }
          return '<tr><td data-l="' + tr('label.day') + '"><strong>' + trDate(key) + '</strong></td>' +
            '<td data-l="' + tr('daily.newSignups') + '">' + countOn(function (u) { return u.joinedDate; }) + '</td>' +
            '<td data-l="' + tr('daily.signedIn') + '">' + countOn(function (u) { return u.lastLoginDate; }) + '</td>' +
            '<td data-l="' + tr('daily.checkinsFilled') + '">' + members.filter(function (u) { return (u.forms.checkins || []).some(function (entry) { return entry.date === key; }); }).length + '</td>' +
            '<td data-l="' + tr('daily.quizCompleted') + '">' + countOn(function (u) { return u.quizDate; }) + '</td></tr>';
        }).join('') + '</tbody></table></div></div>' +
      '<div class="grid c2" style="margin-top:1rem">' +
        '<div class="card"><h3 style="margin-bottom:.6rem">' + tr('daily.soonestRenewals') + '</h3>' + renewals +
          '<button class="btn sm" style="margin-top:.7rem" data-admin="users">' + tr('settings.openClients') + '</button></div>' +
        '<div class="card"><h3 style="margin-bottom:.6rem">' + tr('daily.latestActivity') + '</h3>' + activity +
          '<button class="btn sm" style="margin-top:.7rem" data-admin="potential">' + tr('dashboard.openPotential') + '</button></div>' +
      '</div>';
    }
    function followRow(name, desc, badge) {
      return '<div class="follow-row"><div class="avatar">' + initials(name) + '</div><div style="flex:1;min-width:180px"><div style="font-weight:700;font-size:.92rem">' + esc(name) + '</div><div style="color:var(--ink-2);font-size:.86rem">' + esc(desc) + '</div></div>' + statusBadge(badge) + '</div>';
    }

    
