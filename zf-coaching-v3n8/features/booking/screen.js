// Booking: the calendar, the session types, the availability and the activity log,
// plus the two dialogs that create a booking and a session type.
// The code is unchanged; only the file it lives in moved.

    function pageBookingCalendar() {
      var now = new Date();
      var view = S.bookingView || 'Week';
      var trainerFilter = S.bookingTrainer || 'Trainer: You';
      var clientFilter = S.bookingClient || 'Client: All';
      // The heading is the month the grid shows, in the page's own words.
      var month = (window.trDate ? trDate(now, { year: true }).replace(/^\d+\s*/, '') : now.toLocaleDateString('en-GB', { month: 'long', year: 'numeric' }));
      var visibleBookings = BOOKING_ACTIVITIES.map(function (booking, bookingIdx) {
        return { booking: booking, bookingIdx: bookingIdx };
      }).filter(function (row) {
        var trainerOk = trainerFilter === 'Trainer: You' || row.booking.trainer === trainerFilter.replace('Trainer: ', '');
        var clientOk = clientFilter === 'Client: All' || row.booking.client === clientFilter.replace('Client: ', '');
        return trainerOk && clientOk;
      });
      function eventButtons(dateKey, hour) {
        var bookingButtons = visibleBookings.filter(function (row) {
          return row.booking.date === dateKey && parseInt((row.booking.time || '0').slice(0, 2), 10) === hour;
        }).map(function (row) {
          return '<button class="ev-task-card" data-act="booking-open" data-i="' + row.bookingIdx + '" style="display:block;width:100%;text-align:left;border:0;cursor:pointer">' +
            esc(row.booking.time) + ' · ' + esc(row.booking.client) + '-' + esc(row.booking.session) +
            (row.booking.status !== 'Booked' ? ' (' + esc(row.booking.status) + ')' : '') + '</button>';
        }).join('');
        var blockedButtons = BLOCKED_TIMES.map(function (blockedTime, blockedIdx) {
          return { blockedTime: blockedTime, blockedIdx: blockedIdx };
        }).filter(function (row) {
          return row.blockedTime.date === dateKey && parseInt((row.blockedTime.from || '0').slice(0, 2), 10) === hour;
        }).map(function (row) {
          return '<button class="ev-task-card" data-act="blocked-edit" data-i="' + row.blockedIdx + '" style="display:block;width:100%;text-align:left;border:0;cursor:pointer;background:var(--surface-2);color:var(--ink-2)">' +
            tr('pages.booking.blocked') + esc(row.blockedTime.reason || tr('pages.availability.unavailable')) + '</button>';
        }).join('');
        return bookingButtons + blockedButtons;
      }
      function dateKeyOf(date) {
        return date.getFullYear() + '-' + String(date.getMonth() + 1).padStart(2, '0') + '-' + String(date.getDate()).padStart(2, '0');
      }
      var pool = '<div class="card" style="margin-bottom:1rem"><h3 style="margin-bottom:.35rem">' + tr('pages.booking.dragHint') + '</h3>' +
        '<p style="color:var(--ink-2);font-size:.86rem;margin-bottom:.5rem">' + tr('pages.booking.dropHint') + '</p>' +
        '<div style="display:flex;flex-wrap:wrap;gap:.4rem">' +
        (SESSION_TYPES.length ? SESSION_TYPES.map(function (sessionType, sessionIdx) {
          if (sessionType.active === false) return '';
          return '<span draggable="true" data-bk-session="' + sessionIdx + '" style="cursor:grab;border:1px solid var(--line);border-radius:999px;padding:.2rem .65rem;font-size:.83rem;background:var(--surface-2)">' +
            esc(sessionTypeLabel(sessionType.n, sessionType.dur)) + '</span>';
        }).join('') : '<span style="color:var(--ink-3);font-size:.86rem">' + tr('pages.booking.noSessionTypes') + '</span>') +
        '</div></div>';
      var calendarHtml = '';
      if (view === 'Month') {
        var firstOfMonth = new Date(now.getFullYear(), now.getMonth(), 1);
        var gridStart = new Date(firstOfMonth);
        gridStart.setDate(firstOfMonth.getDate() - firstOfMonth.getDay());
        var monthCells = '';
        for (var cellIdx = 0; cellIdx < 42; cellIdx++) {
          var cellDate = new Date(gridStart);
          cellDate.setDate(gridStart.getDate() + cellIdx);
          var cellKey = dateKeyOf(cellDate);
          var dayEvents = visibleBookings.filter(function (row) { return row.booking.date === cellKey; }).map(function (row) {
            return '<button class="ev-task-card" data-act="booking-open" data-i="' + row.bookingIdx + '" style="display:block;width:100%;text-align:left;border:0;cursor:pointer;margin-top:.25rem">' +
              esc(row.booking.time) + ' ' + esc(row.booking.client) + '</button>';
          }).join('');
          monthCells += '<div class="ev-cal-cell" data-bk-day="' + cellKey + '" style="min-height:92px' + (cellDate.getMonth() !== now.getMonth() ? ';opacity:.45' : '') + '">' +
            '<span class="dnum">' + cellDate.getDate() + '</span>' + dayEvents + '</div>';
        }
        calendarHtml = '<div class="ev-cal"><div class="ev-cal-head">' +
          [tr('pages.booking.sun'), tr('pages.booking.mon'), tr('pages.booking.tue'), tr('pages.booking.wed'), tr('pages.booking.thu'), tr('pages.booking.fri'), tr('pages.booking.sat')].map(function (dayName) { return '<div>' + dayName + '</div>'; }).join('') +
          '</div><div class="ev-cal-row" style="grid-auto-rows:minmax(92px,auto)">' + monthCells + '</div></div>';
      } else {
        var visibleDates = [];
        if (view === 'Day') visibleDates = [new Date(now)];
        else {
          var weekStart = new Date(now);
          weekStart.setDate(now.getDate() - now.getDay());
          for (var dayOffset = 0; dayOffset < 7; dayOffset++) {
            var weekDate = new Date(weekStart);
            weekDate.setDate(weekStart.getDate() + dayOffset);
            visibleDates.push(weekDate);
          }
        }
        var dayNames = [tr('pages.booking.sun'), tr('pages.booking.mon'), tr('pages.booking.tue'), tr('pages.booking.wed'), tr('pages.booking.thu'), tr('pages.booking.fri'), tr('pages.booking.sat')];
        var columns = '64px repeat(' + visibleDates.length + ',1fr)';
        // The first header cell is the narrow gutter, so it stays empty: the
        // timezone sits in the toolbar above, where it has room to be read.
        calendarHtml = '<div class="ev-cal"><div class="ev-cal-head" style="grid-template-columns:' + columns + '"><div></div>' +
          visibleDates.map(function (date) {
            var isToday = date.toDateString() === now.toDateString();
            return '<div' + (isToday ? ' style="color:var(--ev-blue)"' : '') + '>' + dayNames[date.getDay()] + ' ' + date.getDate() + '</div>';
          }).join('') + '</div>' +
          '<div class="ev-cal-row" style="grid-template-columns:' + columns + '">' +
          '<div class="ev-cal-cell" style="min-height:34px;color:var(--ink-3)">' + tr('pages.booking.allDay') + '</div>' +
          visibleDates.map(function () { return '<div class="ev-cal-cell" style="min-height:34px"></div>'; }).join('') + '</div>';
        // 06:00 to 23:00: the booking form allows any time, and a session the grid
        // does not draw is a session the coach cannot see.
        for (var hour = 6; hour <= 23; hour++) {
          calendarHtml += '<div class="ev-cal-row" style="grid-template-columns:' + columns + '">' +
            '<div class="ev-cal-cell" style="min-height:44px;color:var(--ink-3)">' + String(hour).padStart(2, '0') + ':00</div>' +
            visibleDates.map(function (date) {
              var isToday = date.toDateString() === now.toDateString();
              return '<div class="ev-cal-cell" data-bk-day="' + dateKeyOf(date) + '" data-bk-hour="' + hour + '" style="min-height:44px;position:relative' + (isToday ? ';background:var(--surface-2)' : '') + '">' +
                (isToday && hour === now.getHours() ? '<div style="position:absolute;left:0;right:0;top:50%;height:2px;background:var(--ev-blue)"></div>' : '') +
                eventButtons(dateKeyOf(date), hour) + '</div>';
            }).join('') + '</div>';
        }
        calendarHtml += '</div>';
      }
      return '<div class="page-head" style="margin-bottom:.7rem"><div><h1>' + month + '</h1></div>' +
        '<div class="spacer"></div>' +
        '<button class="btn sm" data-act="cal-today">' + tr('pages.booking.today') + '</button>' +
        '<select class="input" style="width:auto" aria-label="' + tr('pages.booking.view') + '" id="booking-view">' + optionListLabelledHtml(['Week', 'Day', 'Month'], view, bookingViewLabel) + '</select>' +
        '<select class="input" style="width:auto" aria-label="' + tr('pages.booking.trainer') + '" id="booking-trainer">' +
          optionListLabelledHtml(['Trainer: You'].concat(COACH_BIOS.map(function (coach) { return 'Trainer: ' + coach.n; })), trainerFilter, bookingFilterLabel) + '</select>' +
        '<select class="input" style="width:auto" aria-label="' + tr('pages.table.client') + '" id="booking-client">' +
          optionListLabelledHtml(['Client: All'].concat(USERS.filter(function (u) { return !u.archived; }).map(function (u) { return 'Client: ' + u.n; })), clientFilter, bookingFilterLabel) + '</select>' +
        '<button class="ev-icon-btn" data-admin="availability" title="' + tr('bookingCalendar.settings') + '" aria-label="' + tr('bookingCalendar.settings') + '">' + ic('gear') + '</button>' +
        '<button class="btn" data-act="connect-calendar">' + tr('pages.booking.connectCalendar') + '</button>' +
        '<span class="ev-split"><button class="btn primary" data-act="add-booking">' + ic('plus') + ' ' + tr('pages.booking.add') + '</button>' +
        '<button class="btn primary ev-split-chev" data-pop-btn="bookingadd" aria-label="' + tr('bookingCalendar.moreBookingOptions') + '">▾</button></span></div>' + pool + calendarHtml;
    }

    function pageSessionTypes() {
      return '<div class="page-head" style="margin-bottom:.7rem"><div><h1>' + tr('pages.sessionTypes.title') + '</h1></div>' +
        '<div class="spacer"></div><button class="btn primary" data-act="create-session-type">' + ic('plus') + ' ' + tr('pages.sessionTypes.addNew') + '</button></div>' +
        '<div class="grid c3">' + SESSION_TYPES.map(function (s, i) {
          return '<div class="card"><div style="display:flex;gap:.6rem;align-items:flex-start"><h3 style="flex:1"><button class="u-name-link" data-act="sessiontype-edit" data-i="' + i + '">' + esc(s.n) + '</button></h3>' +
            '<button class="ev-icon-btn" data-rowmenu="sessiontype" data-i="' + i + '" title="' + tr('label.moreActions') + '" aria-label="' + tr('label.moreActions') + '">' + ic('dots') + '</button></div>' +
            (s.desc ? '<p style="color:var(--ink-2);font-size:.9rem;margin:.45rem 0">' + esc(s.desc) + '</p>' : '') +
            '<div class="kv"><span>' + tr('pages.packages.duration') + '</span><b>' + esc(durationLabel(s.dur)) + '</b></div>' +
            '<div class="kv"><span>' + tr('pages.sessionTypes.location') + '</span><b>' + esc(sessionLocationLabel(s.loc)) + '</b></div>' +
            (s.price ? '<div class="kv"><span>' + tr('pages.packages.price') + '</span><b>' + esc(s.price) + '</b></div>' : '') +
            listRowControls('sessiontype', i, SESSION_TYPES, s) +
            '<div class="entity-actions"><button class="btn sm primary" data-act="sessiontype-edit" data-i="' + i + '">' + tr('label.edit') + '</button>' +
            '<button class="btn sm" data-act="sessiontype-delete" data-i="' + i + '">' + tr('label.delete') + '</button></div></div>';
        }).join('') + '</div>';
    }

    function pageAvailability() {
      return '<div class="page-head" style="margin-bottom:.7rem"><div><h1>' + tr('pages.availability.title') + '</h1>' +
        '<p class="sub">' + tr('pages.availability.sub') + '</p></div>' +
        '<div class="spacer"></div><button class="btn" data-act="add-schedule">' + tr('pages.availability.addSchedule') + '</button>' +
        '<button class="btn" data-act="add-blocked">' + tr('pages.availability.addBlocked') + '</button>' +
        '<button class="btn primary" data-act="save-availability">' + tr('pages.common.save') + '</button></div>' +
        '<div class="card" style="max-width:760px">' +
        '<div style="margin-bottom:1rem"><label class="field">' + tr('pages.availability.timezone') + '</label>' +
        '<select class="input" style="max-width:320px" aria-label="' + tr('pages.availability.timezone') + '" id="booking-timezone">' +
          optionListHtml(['Africa/Cairo (UTC+2)', 'Asia/Riyadh (UTC+3)', 'Asia/Dubai (UTC+4)'], S.bookingTimezone || 'Africa/Cairo (UTC+2)') + '</select></div>' +
        AVAILABILITY.map(function (a, i) {
          return '<div class="kv" style="align-items:center"><span style="display:flex;align-items:center;gap:.8rem;min-width:130px">' +
            '<button class="ev-toggle' + (a.on ? ' on' : '') + '" data-avail-toggle="' + i + '" aria-label="' + esc(tr('pages.availability.toggleDay', { name: weekdayLabel(a.d) })) + '"></button><strong>' + esc(weekdayLabel(a.d)) + '</strong></span>' +
            (a.on
              ? '<span style="display:flex;gap:.5rem;align-items:center"><input class="input" type="time" value="' + a.from + '" style="width:auto" data-avail-from="' + i + '" />, <input class="input" type="time" value="' + a.to + '" style="width:auto" data-avail-to="' + i + '" /></span>'
              : '<span style="color:var(--ink-3)">' + tr('pages.availability.unavailable') + '</span>') + '</div>';
        }).join('') + '</div>' +
        '<div class="grid c2" style="margin-top:1rem;align-items:start">' +
        '<div class="card"><h3 style="margin-bottom:.6rem">' + tr('pages.availability.schedules') + '</h3>' +
          (BOOKING_SCHEDULES.length ? BOOKING_SCHEDULES.map(function (schedule, scheduleIdx) {
            var openDays = (schedule.days || []).filter(function (day) { return day.on; }).map(function (day) { return weekdayLabel(day.d); }).join('، ');
            return '<div class="kv"><span><strong>' + esc(scheduleNameLabel(schedule.n)) + '</strong><br /><small style="color:var(--ink-3)">' +
              esc(schedule.timezone) + (openDays ? ' · ' + esc(openDays) : '') + '</small></span><span>' +
              '<button class="btn ghost sm" data-act="schedule-apply" data-i="' + scheduleIdx + '">' + tr('pages.availability.apply') + '</button>' +
              '<button class="btn ghost sm" data-act="schedule-edit" data-i="' + scheduleIdx + '">' + tr('pages.common.edit') + '</button>' +
              '<button class="btn ghost sm" data-act="schedule-delete" data-i="' + scheduleIdx + '">' + tr('pages.common.delete') + '</button></span></div>';
          }).join('') : '<p class="detail-copy">' + tr('pages.availability.noSchedules') + '</p>') + '</div>' +
        '<div class="card"><h3 style="margin-bottom:.6rem">' + tr('pages.availability.blockedTimes') + '</h3>' +
          (BLOCKED_TIMES.length ? BLOCKED_TIMES.map(function (blockedTime, blockedIdx) {
            return '<div class="kv"><span><strong>' + esc(blockedReasonLabel(blockedTime.reason)) + '</strong><br /><small style="color:var(--ink-3)">' +
              fmtDate(blockedTime.date) + ' · ' + esc(blockedTime.from) + '-' + esc(blockedTime.to) +
              (blockedTime.repeatWeekly ? ' ' + tr('pages.availability.repeatsWeekly') : '') + '</small></span><span>' +
              '<button class="btn ghost sm" data-act="blocked-edit" data-i="' + blockedIdx + '">' + tr('pages.common.edit') + '</button>' +
              '<button class="btn ghost sm" data-act="blocked-delete" data-i="' + blockedIdx + '">' + tr('pages.common.delete') + '</button></span></div>';
          }).join('') : '<p class="detail-copy">' + tr('pages.availability.noBlocked') + '</p>') + '</div></div>';
    }

    function pageBookingActivities() {
      var body = BOOKING_ACTIVITIES.map(function (b, i) {
        var cls = b.status === 'Booked' ? 'blue' : b.status === 'Completed' ? 'green' : 'red';
        return '<tr><td data-l="' + tr('pages.table.select') + '"><input type="checkbox" aria-label="' + tr('pages.aria.selectBooking') + '" /></td>' +
          '<td data-l="' + tr('label.client') + '"><button class="u-name-link" data-act="booking-open" data-i="' + i + '">' + esc(b.client) + '</button></td>' +
          '<td data-l="' + tr('pages.table.session') + '"><button class="u-name-link" data-act="booking-open" data-i="' + i + '">' + esc(b.session) + '</button>' +
          '<div class="u-mail">' + esc(b.trainer || '') + ' · ' + esc(b.format || '1:1') + '</div></td>' +
          '<td data-l="' + tr('pages.table.dateTime') + '">' + esc(b.when) + '</td>' +
          '<td data-l="' + tr('label.status') + '"><span class="badge ' + cls + '">' + esc(sessionStatusLabel(b.status)) + '</span></td>' +
          rowMenuBtn('booking', i) + '</tr>';
      }).join('');
      return '<div class="page-head" style="margin-bottom:.7rem"><div><h1>' + tr('pages.bookingActivities.title') + '</h1></div></div>' +
        libTable([tr('pages.table.client'), tr('pages.table.session'), tr('pages.table.dateTime'), tr('pages.table.status')], body, 'ba-tbody') +
        paginationHtml(BOOKING_ACTIVITIES.length, BOOKING_ACTIVITIES.length);
    }

    function bookSessionModal(format, editIdx, draft) {
      var existing = editIdx == null ? null : BOOKING_ACTIVITIES[editIdx];
      format = format || (existing ? existing.format : '1:1');
      var members = USERS.filter(function (member) { return !member.archived; });
      var tomorrow = new Date();
      tomorrow.setDate(tomorrow.getDate() + 1);
      var state = draft || {
        format: format,
        client: existing ? existing.client : (members[0] ? members[0].n : ''),
        trainer: existing ? existing.trainer : COACH.name,
        session: existing ? existing.session : '',
        customName: '',
        customDuration: '60 min',
        customLocation: 'In-person',
        customDescription: '',
        date: existing ? existing.date : tomorrow.toISOString().slice(0, 10),
        time: existing ? existing.time : '18:00',
        status: existing ? existing.status : 'Booked',
        repeat: existing ? existing.repeat || '' : '',
        clientNote: existing ? existing.clientNote || '' : '',
        internalNote: existing ? existing.internalNote || '' : '',
        noteKind: existing && existing.clientNote ? 'client' : existing && existing.internalNote ? 'internal' : ''
      };
      var dirty = false;
      var trainerNames = [COACH.name].concat(COACH_BIOS.map(function (coach) { return coach.n; }));
      var clientNames = members.map(function (member) { return member.n; });
      if (state.client && clientNames.indexOf(state.client) < 0) clientNames.unshift(state.client);
      // A session type turned off is not bookable: it must not be offered here.
      var sessionOptions = SESSION_TYPES.filter(function (sessionType) { return sessionType.active !== false; }).map(function (sessionType) { return sessionType.n; });
      if (state.session && sessionOptions.indexOf(state.session) < 0) sessionOptions.unshift(state.session);
      openModal(dlgHead(existing ? tr('session.edit') : tr('session.book')) +
        '<form id="bs-form"><div class="scroll-body" style="display:grid;gap:.9rem">' +
        '<div><label class="field">' + tr('label.format') + '</label><select class="input" id="bs-format">' + optionListLabelledHtml(['1:1', 'Group'], state.format, sessionFormatLabel) + '</select></div>' +
        '<div class="grid c2" style="gap:.85rem"><div><label class="field">' + tr('label.client') + '</label><select class="input" id="bs-client">' +
          optionListHtml(clientNames, state.client) + '</select></div>' +
        '<div><label class="field">' + tr('bookingCalendar.trainer') + '</label><select class="input" id="bs-trainer">' + optionListHtml(trainerNames, state.trainer) + '</select></div></div>' +
        '<div><label class="field">' + tr('session.details') + '</label><select class="input" id="bs-type"><option value="">' + tr('session.pickType') + '</option>' +
          optionListHtml(sessionOptions, state.session) +
          '<option value="__custom"' + (state.session === '__custom' ? ' selected' : '') + '>' + tr('session.customOneOff') + '</option></select>' +
        '<div id="bs-custom"></div>' +
        '<button type="button" class="dlg-back" id="bs-new-type">' + tr('session.newType') + '</button></div>' +
        '<div class="grid c2" style="gap:.85rem"><div><label class="field">' + tr('session.startDate') + '</label><input class="input" id="bs-date" type="date" value="' + esc(state.date) + '" /></div>' +
        '<div><label class="field">' + tr('session.startTime') + '</label><input class="input" id="bs-time" type="time" value="' + esc(state.time) + '" /></div></div>' +
        '<div><label class="field">' + tr('label.status') + '</label><select class="input" id="bs-status">' +
          optionListLabelledHtml(['Booked', 'Completed', 'Canceled', 'No-show'], state.status, sessionStatusLabel) + '</select></div>' +
        '<div style="display:grid;gap:.35rem"><button type="button" class="dlg-back" id="bs-repeat">' + tr('repeatSession.button') + (state.repeat ? ' · ' + esc(repeatSummaryLabel(state.repeat)) : '') + '</button>' +
        '<button type="button" class="dlg-back" data-bs-note="client">' + tr('session.addNoteToClient') + '</button>' +
        '<button type="button" class="dlg-back" data-bs-note="internal">' + tr('session.addInternalNote') + '</button>' +
        '<div id="bs-notes"></div></div>' +
        '</div><div class="dlg-foot"><span class="spacer"></span><button class="btn" type="button" id="bs-cancel">' + tr('label.cancel') + '</button>' +
        '<button class="btn primary" type="submit">' + (existing ? tr('common.saveChanges') : tr('session.book')) + '</button></div></form>', true);
      function captureDraft() {
        state.format = document.getElementById('bs-format').value;
        state.client = document.getElementById('bs-client').value;
        state.trainer = document.getElementById('bs-trainer').value;
        state.session = document.getElementById('bs-type').value;
        state.date = document.getElementById('bs-date').value;
        state.time = document.getElementById('bs-time').value;
        state.status = document.getElementById('bs-status').value;
        var customName = document.getElementById('bs-custom-name');
        if (customName) {
          state.customName = customName.value;
          state.customDuration = document.getElementById('bs-custom-duration').value;
          state.customDescription = document.getElementById('bs-custom-desc').value;
          var selectedLocation = document.querySelector('#bs-loc button.on');
          state.customLocation = selectedLocation ? selectedLocation.getAttribute('data-loc') || 'In-person' : 'In-person';
        }
        var noteInput = document.getElementById('bs-note-text');
        if (noteInput && state.noteKind === 'client') state.clientNote = noteInput.value;
        if (noteInput && state.noteKind === 'internal') state.internalNote = noteInput.value;
        return state;
      }
      function drawCustom() {
        document.getElementById('bs-custom').innerHTML = document.getElementById('bs-type').value === '__custom' ?
          '<div style="display:grid;gap:.8rem;margin-top:.8rem">' +
          '<div><label class="field">' + tr('label.name') + '</label><input class="input" id="bs-custom-name" placeholder="' + tr('session.typePlaceholder') + '" value="' + esc(state.customName) + '" /></div>' +
          '<div><label class="field">' + tr('pages.packages.duration') + '</label><select class="input" id="bs-custom-duration">' + optionListLabelledHtml(['30 min', '60 min', '90 min'], state.customDuration, durationLabel) + '</select></div>' +
          '<div><label class="field">' + tr('pages.sessionTypes.location') + '</label><div class="ev-radio-pills" id="bs-loc">' +
          ['In-person', 'Phone', 'Video'].map(function (location) {
            return '<button type="button" data-loc="' + location + '" class="' + (location === state.customLocation ? 'on' : '') + '">' + esc(sessionLocationLabel(location)) + '</button>';
          }).join('') + '</div></div>' +
          '<div><label class="field">' + tr('label.description') + '</label><textarea class="input" id="bs-custom-desc" rows="2">' + esc(state.customDescription) + '</textarea></div></div>' : '';
        document.querySelectorAll('#bs-loc button').forEach(function (button) {
          button.addEventListener('click', function () {
            document.querySelectorAll('#bs-loc button').forEach(function (other) { other.classList.remove('on'); });
            button.classList.add('on');
            dirty = true;
          });
        });
      }
      function drawNote() {
        document.getElementById('bs-notes').innerHTML = state.noteKind ?
          '<label class="field">' + (state.noteKind === 'client' ? tr('session.noteToClient') : tr('session.internalNote')) + '</label>' +
          '<textarea class="input" id="bs-note-text" rows="2">' + esc(state.noteKind === 'client' ? state.clientNote : state.internalNote) + '</textarea>' : '';
      }
      drawCustom();
      drawNote();
      document.querySelectorAll('#bs-form input, #bs-form select, #bs-form textarea').forEach(function (input) {
        input.addEventListener('input', function () { dirty = true; });
        input.addEventListener('change', function () { dirty = true; });
      });
      document.getElementById('bs-type').addEventListener('change', drawCustom);
      document.getElementById('bs-new-type').addEventListener('click', function () {
        captureDraft();
        createSessionTypeModal(null, function () { bookSessionModal(state.format, editIdx, state); });
      });
      document.getElementById('bs-repeat').addEventListener('click', function () {
        captureDraft();
        repeatSessionModal(state.repeat, function (repeatLabel) {
          state.repeat = repeatLabel;
          bookSessionModal(state.format, editIdx, state);
        }, function () { bookSessionModal(state.format, editIdx, state); });
      });
      document.querySelectorAll('[data-bs-note]').forEach(function (button) {
        button.addEventListener('click', function () {
          captureDraft();
          state.noteKind = button.getAttribute('data-bs-note');
          dirty = true;
          drawNote();
        });
      });
      document.getElementById('bs-cancel').addEventListener('click', function () {
        if (!dirty) { closeModal(); return; }
        captureDraft();
        openModal(dlgHead(tr('session.discardChangesQ')) +
          '<p style="color:var(--ink-2)">' + tr('session.unsavedChanges') + '</p>' +
          '<div class="dlg-foot"><span class="spacer"></span><button class="btn" id="disc-keep">' + tr('label.cancel') + '</button>' +
          '<button class="btn danger" id="disc-yes">' + tr('session.discardChanges') + '</button></div>');
        document.getElementById('disc-keep').addEventListener('click', function () { bookSessionModal(state.format, editIdx, state); });
        document.getElementById('disc-yes').addEventListener('click', closeModal);
      });
      document.getElementById('bs-form').addEventListener('submit', function (e) {
        e.preventDefault();
        captureDraft();
        var sessionName = state.session === '__custom'
          ? (state.customName.trim() || tr('session.customSession'))
          : (state.session || tr('session.defaultSessionName'));
        var record = {
          client: state.client, session: sessionName, format: state.format, trainer: state.trainer,
          date: state.date, time: state.time,
          when: fmtDate(state.date) + ' · ' + state.time,
          status: state.status, repeat: state.repeat,
          clientNote: state.clientNote.trim(), internalNote: state.internalNote.trim()
        };
        if (existing) Object.assign(existing, record);
        else BOOKING_ACTIVITIES.unshift(record);
        closeModal(); S.adminPage = 'booking-activities'; renderAdmin();
        toast(existing ? tr('session.bookingUpdatedFor', { name: record.client }) : tr('session.bookedFor', { name: record.client }));
        persistLocalChange();
      });
    }

    function createSessionTypeModal(editIdx, onDone) {
      var existing = editIdx == null ? null : SESSION_TYPES[editIdx];
      var location = existing ? existing.loc : 'In-person';
      openModal(dlgHead(existing ? tr('sessionType.edit') : tr('sessionType.create')) +
        '<form id="cst-form"><div class="scroll-body" style="display:grid;gap:.9rem">' +
        '<div><label class="field">' + tr('label.name') + '</label><input class="input" id="cst-name" placeholder="' + tr('sessionType.nameHint') + '" value="' + (existing ? esc(existing.n) : '') + '" /></div>' +
        '<div><label class="field">' + tr('pages.packages.duration') + '</label><select class="input" id="cst-dur">' + optionListLabelledHtml(['30 min', '45 min', '60 min', '90 min'], existing ? existing.dur : '60 min', durationLabel) + '</select></div>' +
        '<div><label class="field">' + tr('pages.sessionTypes.location') + '</label><div class="ev-radio-pills" id="cst-loc">' +
          ['In-person', 'Phone', 'Video'].map(function (locationOption) {
            return '<button type="button" data-loc="' + locationOption + '" class="' + (locationOption === location ? 'on' : '') + '">' + esc(sessionLocationLabel(locationOption)) + '</button>';
          }).join('') + '</div></div>' +
        '<div><label class="field">' + tr('sessionType.price') + '</label><input class="input" id="cst-price" placeholder="' + tr('sessionType.priceHint') + '" value="' + (existing ? esc(existing.price || '') : '') + '" /></div>' +
        '<div><label class="field">' + tr('label.description') + '</label><textarea class="input" id="cst-desc" rows="3" placeholder="' + tr('sessionType.whatHappens') + '">' + (existing ? esc(existing.desc || '') : '') + '</textarea></div>' +
        '</div><div class="dlg-foot"><span class="spacer"></span><button class="btn" type="button" data-close>' + tr('label.cancel') + '</button>' +
        '<button class="btn primary" type="submit" id="cst-create" disabled>' + (existing ? tr('common.saveChanges') : tr('label.create')) + '</button></div></form>');
      gateBtn('cst-name', 'cst-create');
      document.querySelectorAll('#cst-loc button').forEach(function (button) {
        button.addEventListener('click', function () {
          document.querySelectorAll('#cst-loc button').forEach(function (other) { other.classList.remove('on'); });
          button.classList.add('on');
          location = button.getAttribute('data-loc') || 'In-person';
        });
      });
      document.getElementById('cst-form').addEventListener('submit', function (e) {
        e.preventDefault();
        var record = {
          n: document.getElementById('cst-name').value.trim(),
          dur: document.getElementById('cst-dur').value,
          loc: location,
          price: document.getElementById('cst-price').value.trim(),
          desc: document.getElementById('cst-desc').value.trim()
        };
        if (existing) {
          var oldName = existing.n;
          Object.assign(existing, record);
          if (oldName !== record.n) BOOKING_ACTIVITIES.forEach(function (booking) {
            if (booking.session === oldName) booking.session = record.n;
          });
        } else SESSION_TYPES.unshift(record);
        closeModal();
        if (onDone) onDone(record);
        else { S.adminPage = 'session-types'; renderAdmin(); }
        toast(existing ? tr('sessionType.updated', { name: record.n }) : tr('sessionType.created'));
        persistLocalChange();
      });
    }
