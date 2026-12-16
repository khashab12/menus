// The client dialogs: a new client, an import, a plan assignment, an edit, a lead
// and an issue. The code is unchanged; the file moved.

    function potentialModal(editIdx) {
      var existing = editIdx == null ? null : POTENTIAL[editIdx];
      var val = function (key) { return existing ? esc(existing[key] || '') : ''; };
      openModal(modalHead(existing ? tr('potential.editTitle') + esc(existing.n) : tr('potential.add')) +
      '<form id="pot-form" style="display:grid;gap:.85rem">' +
        '<div><label class="field">' + tr('potential.nameLabel') + '</label><input class="input" id="pot-name" required placeholder="' + tr('potential.namePlaceholder') + '" value="' + val('n') + '" /></div>' +
        '<div class="grid c2" style="gap:.85rem"><div><label class="field">' + tr('potential.whatsappNumber') + '</label><input class="input" id="pot-phone" type="tel" placeholder="+20 1xx xxx xxxx" value="' + val('ph') + '" /></div>' +
        '<div><label class="field">' + tr('potential.socials') + '</label><input class="input" id="pot-social" placeholder="@username" value="' + val('social') + '" /></div></div>' +
        '<div class="grid c2" style="gap:.85rem"><div><label class="field">' + tr('potential.cameFrom') + '</label><select class="input" id="pot-source">' +
          POT_SOURCES.map(function (s) { return '<option value="' + s + '"' + (existing && potSourceKey(existing.source) === s ? ' selected' : '') + '>' + potSourceLabel(s) + '</option>'; }).join('') + '</select></div>' +
        '<div><label class="field">' + tr('label.status') + '</label><select class="input" id="pot-status">' +
          POT_STATUSES.map(function (s) { return '<option' + (existing && existing.status === s ? ' selected' : '') + '>' + s + '</option>'; }).join('') + '</select></div></div>' +
        '<div class="grid c2" style="gap:.85rem"><div><label class="field">' + tr('clientUi.goalLabel') + '</label><input class="input" id="pot-goal" placeholder="' + tr('potential.cameFromPlaceholder') + '" value="' + val('goal') + '" /></div>' +
        '<div><label class="field">' + tr('potential.packageApprox') + '</label><input class="input" id="pot-pkg" placeholder="' + tr('potential.packagePlaceholder') + '" value="' + val('pkg') + '" /></div></div>' +
        '<div class="grid c2" style="gap:.85rem"><div><label class="field">' + tr('potential.whyNotInterested') + '</label><input class="input" id="pot-why" placeholder="' + tr('potential.whyNotPlaceholder') + '" value="' + val('why') + '" /></div>' +
        '<div><label class="field">' + tr('potential.holdingBack') + '</label><input class="input" id="pot-hold" placeholder="' + tr('potential.holdingBackPlaceholder') + '" value="' + val('hold') + '" /></div></div>' +
        '<div class="grid c2" style="gap:.85rem"><div><label class="field">' + tr('potential.lastContactDate') + '</label><input class="input" id="pot-last" type="date" value="' + val('lastContact') + '" /></div>' +
        '<div><label class="field">' + tr('potential.nextFollowUp') + '</label><input class="input" id="pot-next" type="date" value="' + val('nextFollow') + '" /></div></div>' +
        '<div><label class="field">' + tr('potential.hisProblem') + '</label><textarea class="input" id="pot-problem" rows="2" placeholder="' + tr('potential.hisProblemHint') + '">' + val('problem') + '</textarea></div>' +
        '<div><label class="field">' + tr('potential.whatWasDone') + '</label><textarea class="input" id="pot-handled" rows="2" placeholder="' + tr('potential.whatWasDoneHint') + '">' + val('handled') + '</textarea></div>' +
        '<div><label class="field">' + tr('potential.quickNote') + '</label><input class="input" id="pot-note" placeholder="' + tr('potential.quickNoteHint') + '" value="' + val('note') + '" /></div>' +
        '<button class="btn primary" type="submit">' + (existing ? tr('label.saveChanges') : tr('potential.add')) + '</button></form>');
      document.getElementById('pot-form').addEventListener('submit', function (e) {
        e.preventDefault();
        function v(id) { return document.getElementById(id).value.trim(); }
        var record = {
          n: v('pot-name'), ph: v('pot-phone'), social: v('pot-social'), source: v('pot-source'),
          status: v('pot-status'), goal: v('pot-goal'), pkg: v('pot-pkg'), why: v('pot-why'), hold: v('pot-hold'),
          problem: v('pot-problem'), handled: v('pot-handled'),
          lastContact: v('pot-last') || todayStr(), nextFollow: v('pot-next'), note: v('pot-note')
        };
        if (existing) {
          Object.keys(record).forEach(function (key) { existing[key] = record[key]; });
          toast(tr('toast.potentialUpdated', { name: existing.n }));
        } else {
          record.offerDate = null; record.lastOfferDate = null; record.joinedDate = null; record.joinedCode = ''; record.code = '';
          POTENTIAL.unshift(record);
          toast(tr('toast.potential_client_added_to_the'));
        persistLocalChange();
        }
        closeModal(); S.adminPage = 'potential'; renderAdmin();
      });
    }

    function editMemberModal(i) {
      var u = USERS[i]; if (!u) return;
      openModal(modalHead(tr('rowMenu.editClient') + ': ' + esc(u.n)) +
      '<form id="em-form" style="display:grid;gap:.85rem">' +
        '<p style="font-size:.88rem;color:var(--ink-2)">' + tr('editClient.clientCode') + '<span class="badge blue">' + esc(u.code || '') + '</span>' + tr('editClient.codeFixed') + '</p>' +
        '<div><label class="field">' + tr('editClient.fullName') + '</label><input class="input" id="em-name" required value="' + esc(u.n) + '" /></div>' +
        '<div class="grid c2" style="gap:.85rem"><div><label class="field">' + tr('label.email') + '</label><input class="input" id="em-email" type="email" required value="' + esc(u.e) + '" /></div>' +
        '<div><label class="field">' + tr('newClient.phoneWhatsApp') + '</label><input class="input" id="em-phone" type="tel" required value="' + esc(u.ph) + '" /></div></div>' +
        '<div><label class="field">' + tr('newClient.medicalCondition') + '</label><input class="input" id="em-medical" placeholder="' + tr('newClient.leaveEmpty') + '" value="' + esc(u.medical || '') + '" /></div>' +
        '<div><label class="field">' + tr('editClient.listsGroups') + '</label><div style="display:flex;flex-wrap:wrap;gap:.9rem">' +
          GROUPS.map(function (g) {
            return '<label style="display:flex;gap:.4rem;align-items:center;font-size:.88rem;cursor:pointer">' +
              '<input type="checkbox" data-emgroup="' + esc(g) + '"' + ((u.groups || []).indexOf(g) > -1 ? ' checked' : '') + ' /> ' + esc(g) + '</label>';
          }).join('') + '</div></div>' +
        '<div class="grid c2" style="gap:.85rem"><div><label class="field">' + tr('label.subscription') + '</label>' + '<select class="input" id="em-sub" data-sub-select data-sub-current="' + esc(u.sub || '') + '">' + zfSubscriptionOptionsHtml(u.sub || '') + '</select>' + '</div>' +
        '<div><label class="field">' + tr('label.payment') + '</label><select class="input" id="em-paid">' + [['Paid', 'common.paid'], ['Pending', 'common.pending'], ['Not yet', 'common.notYet']].map(function (p) { return '<option value="' + p[0] + '">' + tr(p[1]) + '</option>'; }).join('') + '</select></div></div>' +
        '<div class="grid c2" style="gap:.85rem"><div><label class="field">' + tr('editClient.subscriptionEnds') + '</label><input class="input" id="em-subend" type="date" value="' + esc(u.subEnd || '') + '" /></div>' +
        '<div><label class="field">' + tr('editClient.profilePhoto') + '</label>' +
        '<div class="file-pick"><label class="btn sm" for="em-photo">' + tr('editClient.choosePhoto') + '</label>' +
        '<span class="file-pick-name" id="em-photo-name">' + tr('editClient.noFileChosen') + '</span>' +
        '<input id="em-photo" type="file" accept="image/*" hidden /></div>' +
        '<p class="file-pick-help" id="em-photo-note">' +
          (u.photo ? 'A photo is saved for this client. Choosing another one replaces it.' : 'No photo yet. JPG or PNG, up to 10 MB.') + '</p></div></div>' +
        '<div class="grid c2" style="gap:.85rem"><div><label class="field">' + tr('editClient.welcomeForm') + '</label><select class="input" id="em-welcome"><option>' + tr('common.notSent') + '</option><option>' + tr('common.statusSent') + '</option><option>' + tr('common.statusDone') + '</option></select></div>' +
        '<div><label class="field">' + tr('editClient.initialDetailedForm') + '</label><select class="input" id="em-initial"><option>' + tr('common.pending') + '</option><option>' + tr('common.statusDone') + '</option></select></div></div>' +
        '<label style="display:flex;gap:.5rem;align-items:center;font-size:.9rem;cursor:pointer"><input type="checkbox" id="em-renew" />' + tr('editClient.renewFromToday') + '</label>' +
        '<button class="btn primary" type="submit">' + tr('common.saveChanges') + '</button></form>');
      document.getElementById('em-sub').value = u.sub;
      document.getElementById('em-paid').value = u.paid || 'Paid';
      document.getElementById('em-welcome').value = u.forms.welcome || 'Not sent';
      document.getElementById('em-initial').value = u.forms.initial || 'Pending';
      var photoInput = document.getElementById('em-photo');
      photoInput.addEventListener('change', function () {
        var file = photoInput.files[0]; if (!file) return;
        var note = document.getElementById('em-photo-note');
        var picked = document.getElementById('em-photo-name');
        if (picked) picked.textContent = file.name;
        if (note) note.textContent = 'Uploading ' + file.name + '…';
        zfUploadFile(file, function (saved) {
          u.photo = saved.key;
          if (note) note.textContent = 'Photo saved: ' + saved.name + ' (' + Math.round(saved.size / 1024) + ' KB). It saves with the client.';
          toast(tr('toast.photoUploaded', { name: u.n }));
        });
      });
      document.getElementById('em-form').addEventListener('submit', function (e) {
        e.preventDefault();
        u.n = document.getElementById('em-name').value.trim();
        u.e = document.getElementById('em-email').value.trim();
        u.ph = document.getElementById('em-phone').value.trim();
        u.medical = document.getElementById('em-medical').value.trim();
        u.groups = Array.prototype.map.call(document.querySelectorAll('[data-emgroup]:checked'), function (c) { return c.getAttribute('data-emgroup'); });
        u.sub = document.getElementById('em-sub').value;
        u.paid = document.getElementById('em-paid').value;
        u.subEnd = document.getElementById('em-subend').value || u.subEnd;
        u.forms.welcome = document.getElementById('em-welcome').value;
        u.forms.initial = document.getElementById('em-initial').value;
        if (document.getElementById('em-renew').checked) renewSubscription(u);
        closeModal(); renderAdmin();
        // The record changed in the page; without this the toast said "updated"
        // and nothing was sent until something else happened to flush.
        flushChanges();
        toast(tr('toast.clientUpdated', { name: u.n, code: u.code }));
      });
    }

    // The coaches a client can be assigned to come from the coaches table, not
    // from a list typed into this page: renaming a coach must reach every form.
    function coachOptionList(selected, includeUnassigned) {
      var names = (typeof COACH_BIOS !== 'undefined' && COACH_BIOS ? COACH_BIOS : [])
        .map(function (coach) { return coach.n; })
        .filter(Boolean);
      if (selected && names.indexOf(selected) < 0) names = [selected].concat(names);
      var html = includeUnassigned ? '<option value="">' + tr('clientUi.unassigned') + '</option>' : '';
      return html + names.map(function (name) {
        return '<option' + (name === selected ? ' selected' : '') + '>' + esc(name) + '</option>';
      }).join('');
    }

    function createUserModal() {
      openModal(
      '<div style="display:flex;align-items:center;gap:.6rem;margin-bottom:1.1rem"><h2 style="font-size:1.25rem;flex:1">' + tr('newClient.title') + '</h2>' +
      '<button class="btn sm" data-act="import">' + tr('newClient.addMultiple') + '</button></div>' +
      '<form id="cu-form" style="display:grid;gap:.95rem">' +
        '<div class="ev-radio-pills" id="cu-cat">' +
          ['Online', 'In-Person', 'Hybrid'].map(function (c, idx) {
            return '<button type="button" data-cat="' + c + '" class="' + (idx === 0 ? 'on' : '') + '">' + esc(catLabel(c)) + '</button>';
          }).join('') + '</div>' +
        '<div class="grid c2" style="gap:.85rem"><div><label class="field">' + tr('newClient.firstName') + '</label><input class="input" id="cu-first" required placeholder="' + tr('newClient.firstNamePlaceholder') + '" /></div>' +
        '<div><label class="field">' + tr('newClient.lastName') + '</label><input class="input" id="cu-last" placeholder="' + tr('newClient.lastNamePlaceholder') + '" /></div></div>' +
        '<div><label class="field">' + tr('label.email') + '</label><input class="input" id="cu-email" type="email" required placeholder="' + tr('newClient.emailPlaceholder') + '" /></div>' +
        '<div><label class="field">' + tr('newClient.assignTo') + '</label><select class="input" id="cu-coach"><option value="">' + esc(COACH.name) + '</option>' + coachOptionList('', false) + '</select></div>' +
        '<label style="display:flex;gap:.6rem;align-items:flex-start;cursor:pointer"><input type="checkbox" id="cu-invite" checked style="width:18px;height:18px;accent-color:var(--ev-blue);margin-top:.1rem" />' +
        '<span><strong style="font-size:.92rem">' + tr('newClient.sendInvite') + '</strong><br />' +
        '<em style="color:var(--ink-2);font-size:.85rem">' + tr('newClient.sendInviteHint') + '</em></span></label>' +
        '<div class="ev-sub-sep" style="margin:.2rem 0"></div>' +
        '<div class="grid c2" style="gap:.85rem"><div><label class="field">' + tr('newClient.phoneWhatsApp') + '</label><input class="input" id="cu-phone" type="tel" required placeholder="' + tr('newClient.phonePlaceholder') + '" /></div>' +
        '<div><label class="field">' + tr('label.subscription') + '</label>' + '<select class="input" id="cu-sub" data-sub-select data-sub-current="">' + zfSubscriptionOptionsHtml('') + '</select>' + '</div></div>' +
        '<div class="grid c2" style="gap:.85rem"><div><label class="field">' + tr('newClient.workoutPlan') + '</label><select class="input" id="cu-wo">' +
          (PROGRAMS || []).map(function (program) { return '<option>' + esc(program.n) + '</option>'; }).join('') +
          '<option>' + tr('newClient.notAssigned') + '</option></select></div>' +
        '<div><label class="field">' + tr('newClient.dietPlan') + '</label><select class="input" id="cu-diet">' +
          (MEALPLANS || []).map(function (plan) { return '<option>' + esc(plan.n) + '</option>'; }).join('') +
          '<option>' + tr('newClient.notAssigned') + '</option></select></div></div>' +
        '<div><label class="field">' + tr('label.groups') + '</label><div style="display:flex;flex-wrap:wrap;gap:.9rem">' +
          GROUPS.map(function (g) {
            return '<label style="display:flex;gap:.4rem;align-items:center;font-size:.88rem;cursor:pointer">' +
              '<input type="checkbox" data-cugroup="' + esc(g) + '" /> ' + esc(g) + '</label>';
          }).join('') + '</div></div>' +
        '<div><label class="field">' + tr('newClient.medicalCondition') + '</label><input class="input" id="cu-medical" placeholder="' + tr('newClient.leaveEmpty') + '" /></div>' +
        '<p style="font-size:.82rem;color:var(--ink-3)">' + tr('clientUi.codePrefix') + ' <strong id="cu-next-code">' + nextMemberCode() + '</strong>' + tr('clientUi.codeSuffix') + '</p>' +
        '<div style="display:flex;justify-content:flex-end"><button class="btn primary" type="submit" style="min-width:130px">' + tr('newClient.invite') + '</button></div>' +
      '</form>');
      var cat = 'Online';
      document.querySelectorAll('#cu-cat button').forEach(function (b) {
        b.addEventListener('click', function () {
          cat = b.getAttribute('data-cat');
          document.querySelectorAll('#cu-cat button').forEach(function (x) { x.classList.remove('on'); });
          b.classList.add('on');
        });
      });
      bindActions();
      // the code shown here is the one the database will hand out, not a guess
      // from this browser's own counter
      API.get('/api/clients/next-code').then(function (data) {
        var slot = document.getElementById('cu-next-code');
        if (slot && data && data.code) slot.textContent = data.code;
      }).catch(function () { /* the form still works; the server assigns the code */ });
      document.getElementById('cu-form').addEventListener('submit', function (e) {
        e.preventDefault();
        var woSet = document.getElementById('cu-wo').value !== 'Not assigned yet';
        var dietSet = document.getElementById('cu-diet').value !== 'Not assigned yet';
        var coach = document.getElementById('cu-coach').value;
        var code = nextMemberCode();
        var name = (document.getElementById('cu-first').value.trim() + ' ' + document.getElementById('cu-last').value.trim()).trim();
        var newMember = normalizeMember({
          n: name,
          e: document.getElementById('cu-email').value.trim(),
          ph: document.getElementById('cu-phone').value.trim(),
          sub: document.getElementById('cu-sub').value,
          coach: coach, color: '', code: code, cat: cat,
          groups: Array.prototype.map.call(document.querySelectorAll('[data-cugroup]:checked'), function (c) { return c.getAttribute('data-cugroup'); }),
          medical: document.getElementById('cu-medical').value.trim(),
          paid: 'Not yet', joinedDate: todayStr(), lastLoginDate: todayStr(),
          forms: { welcome: 'Not sent', initial: 'Pending', checkin: null, checkins: [] },
          lw: woSet ? { date: todayStr(), coach: coach || '', plan: document.getElementById('cu-wo').value } : null,
          ld: dietSet ? { date: todayStr(), coach: coach || '', plan: document.getElementById('cu-diet').value } : null,
          archived: false
        });
        renewSubscription(newMember);
        // This used to add the client to the list in the browser only, so the
        // client vanished on the next load and never existed in the database.
        API.post('/api/clients', {
          n: newMember.n, e: newMember.e, ph: newMember.ph, sub: newMember.sub,
          subEnd: newMember.subEnd, cat: newMember.cat, coach: newMember.coach,
          groups: newMember.groups, medical: newMember.medical,
          lw: newMember.lw, ld: newMember.ld
        }).then(function (saved) {
          closeModal();
          S.adminPage = 'users';
          S.userFilter = 'all';
          toast(tr('toast.clientAdded', { code: (saved && saved.code) || code }));
          refreshAdmin('users');
        }).catch(function (err) {
          toast(err && err.message ? tr('newClient.notSavedWith', { reason: err.message }) : tr('newClient.notSavedShort'));
        });
      });
    }

    function importModal() {
      function rowHtml() {
        return '<tr><td><input class="input imp-first" placeholder="' + tr('import.firstName') + '" /></td>' +
          '<td><input class="input imp-last" placeholder="' + tr('import.lastName') + '" /></td>' +
          '<td><input class="input imp-email" type="email" placeholder="client@email.com" /></td>' +
          '<td><select class="input imp-cat"><option>' + tr('import.online') + '</option><option>' + tr('import.inPerson') + '</option><option>' + tr('import.hybrid') + '</option></select></td>' +
          '<td><select class="input imp-coach"><option>' + esc(COACH.name) + '</option>' + coachOptionList('', false) + '</select></td>' +
          '<td style="text-align:center"><input type="checkbox" class="imp-invite" style="width:17px;height:17px;accent-color:var(--ev-blue)" /></td></tr>';
      }
      openModal(
      '<div class="ev-eyebrow">' + tr('import.eyebrow') + '</div>' +
      '<h2 style="font-size:1.25rem;margin:.25rem 0 .8rem">' + tr('import.title') + '</h2>' +
      '<p style="margin-bottom:.9rem"><a href="#" id="imp-csv-link" style="font-weight:650">' + tr('import.csvLink') + '</a> ' + ic('download') + '</p>' +
      '<div id="imp-csv-box" style="display:none;margin-bottom:1rem">' +
        '<label class="field">' + tr('import.pasteLabel') + '</label>' +
        '<textarea class="input" id="imp-text" rows="4" placeholder="' + tr('import.pastePlaceholder') + '"></textarea>' +
        '<div style="display:flex;gap:.6rem;margin-top:.6rem"><button class="btn sm" data-act="imp-example">' + tr('import.exampleRows') + '</button>' +
        '<input class="input" id="imp-file" type="file" accept=".csv,text/csv" style="flex:1" /></div></div>' +
      '<div class="table-wrap"><table class="users" style="min-width:640px"><thead><tr>' +
      '<th>' + tr('import.colFirst') + '</th><th>' + tr('import.colLast') + '</th><th>' + tr('import.colEmail') + '</th><th>' + tr('import.colCategory') + '</th><th>' + tr('import.colAssign') + '</th><th>' + tr('import.colInvite') + '</th>' +
      '</tr></thead><tbody id="imp-rows">' + rowHtml() +
      '<tr><td colspan="6"><button class="btn ghost sm" id="imp-add-row" style="color:var(--purple);font-weight:800">⊕ ' + tr('import.addAnother') + '</button></td></tr>' +
      '</tbody></table></div>' +
      '<p style="font-size:.82rem;color:var(--ink-3);margin-top:.8rem">' + tr('import.codeNote') + '</p>' +
      '<div style="display:flex;justify-content:flex-end;margin-top:1rem"><button class="btn primary" id="imp-submit" style="min-width:150px">' + tr('import.submit') + '</button></div>', true);
      bindActions();
      document.getElementById('imp-csv-link').addEventListener('click', function (e) {
        e.preventDefault();
        var box = document.getElementById('imp-csv-box');
        box.style.display = box.style.display === 'none' ? '' : 'none';
      });
      document.getElementById('imp-add-row').addEventListener('click', function () {
        var tr = document.createElement('tr');
        tr.innerHTML = rowHtml().replace(/^<tr>|<\/tr>$/g, '');
        var tbody = document.getElementById('imp-rows');
        tbody.insertBefore(tr, tbody.lastElementChild);
      });
      var file = document.getElementById('imp-file');
      if (file) file.addEventListener('change', function () {
        var f = file.files[0]; if (!f) return;
        var rd = new FileReader();
        rd.onload = function () { document.getElementById('imp-text').value = String(rd.result); };
        rd.readAsText(f);
      });
      document.getElementById('imp-submit').addEventListener('click', function () {
        var added = 0;
        document.querySelectorAll('#imp-rows tr').forEach(function (tr) {
          var first = tr.querySelector('.imp-first');
          if (!first || !first.value.trim()) return;
          var name = (first.value.trim() + ' ' + tr.querySelector('.imp-last').value.trim()).trim();
          var imported = normalizeMember({ n: name, e: tr.querySelector('.imp-email').value.trim(), ph: '', sub: 'Premium · Monthly', coach: '', color: 'blue', code: nextMemberCode(), cat: tr.querySelector('.imp-cat').value, groups: [], medical: '', paid: 'Not yet', joinedDate: todayStr(), lastLoginDate: todayStr(), forms: { welcome: 'Not sent', initial: 'Pending', checkin: null, checkins: [] }, lw: null, ld: null, archived: false }); renewSubscription(imported); USERS.unshift(imported);
          added++;
        });
        var txt = (document.getElementById('imp-text') || {}).value || '';
        if (txt.trim()) {
          txt.split(/\n/).forEach(function (l) {
            var p = l.split(',').map(function (x) { return x.trim(); });
            if (p.length >= 3 && p[0].toLowerCase() !== 'name') {
              var importedCsv = normalizeMember({ n: p[0], e: p[1], ph: p[2], sub: 'Premium · Monthly', coach: '', color: 'blue', code: nextMemberCode(), cat: 'Online', groups: [], medical: '', paid: 'Not yet', joinedDate: todayStr(), lastLoginDate: todayStr(), forms: { welcome: 'Not sent', initial: 'Pending', checkin: null, checkins: [] }, lw: null, ld: null, archived: false }); renewSubscription(importedCsv); USERS.unshift(importedCsv);
              added++;
            }
          });
        }
        closeModal(); S.adminPage = 'users'; S.userFilter = 'all'; renderAdmin();
        pushUnsyncedClientsToServer();
        toast(added ? tr('import.addedClients', { count: countLabel(added, 'client') }) : tr('import.addOneFirst'));
      });
    }

    function assignModal(i, retried) {
      var u = USERS[i]; if (!u) return;
      if ((!PROGRAMS || !PROGRAMS.length || !MEALPLANS || !MEALPLANS.length) && !retried) {
        // the card can paint before its libraries land; read them before opening
        // a picker that would otherwise offer nothing real
        Promise.all([API.cachedGet('/api/r/programs?all=1'), API.cachedGet('/api/r/meal-plans?all=1')]).then(function (results) {
          PROGRAMS = results[0].rows || [];
          MEALPLANS = results[1].rows || [];
          if (PROGRAMS.length || MEALPLANS.length) assignModal(i, true);
        }).catch(apiErrorToast);
        return;
      }
      var workoutPlans = (typeof PROGRAMS !== 'undefined' && PROGRAMS ? PROGRAMS.map(function (program) { return program.n; }) : []);
      if (u.lw && u.lw.plan && workoutPlans.indexOf(u.lw.plan) < 0) workoutPlans = [u.lw.plan].concat(workoutPlans);
      var dietPlans = (typeof MEALPLANS !== 'undefined' && MEALPLANS ? MEALPLANS.map(function (plan) { return plan.n; }) : []);
      if (u.ld && u.ld.plan && dietPlans.indexOf(u.ld.plan) < 0) dietPlans = [u.ld.plan].concat(dietPlans);
      function planOptions(plans, current) {
        return '<option>' + tr('newClient.notAssigned') + '</option>' + plans.map(function (plan) {
          return '<option' + (current === plan ? ' selected' : '') + '>' + plan + '</option>';
        }).join('');
      }
      openModal(modalHead(tr('rowMenu.planCreation') + (lang() === 'en' ? ', ' : '\u060c ') + esc(u.n)) +
      '<form id="as-form" style="display:grid;gap:.85rem">' +
        '<p style="font-size:.88rem;color:var(--ink-2)">' + tr('clientUi.plansPreselected') + '</p>' +
        '<div><label class="field">' + tr('assign.madeBy') + '</label><select class="input" id="as-coach">' + coachOptionList('', true) + '</select></div>' +
        '<div class="grid c2" style="gap:.85rem"><div><label class="field">' + tr('newClient.workoutPlan') + '</label><select class="input" id="as-wo">' + planOptions(workoutPlans, u.lw && u.lw.plan) + '</select>' +
        '<div class="u-mail" style="margin-top:.3rem">' + (u.lw ? tr('clientRecord.madeOnBy', { date: fmtDate(u.lw.date), coach: u.lw.coach }) : tr('clientRecord.notMadeYet')) + '</div></div>' +
        '<div><label class="field">' + tr('newClient.dietPlan') + '</label><select class="input" id="as-diet">' + planOptions(dietPlans, u.ld && u.ld.plan) + '</select>' +
        '<div class="u-mail" style="margin-top:.3rem">' + (u.ld ? tr('clientRecord.madeOnBy', { date: fmtDate(u.ld.date), coach: u.ld.coach }) : tr('clientRecord.notMadeYet')) + '</div></div></div>' +
        '<div><label class="field">' + tr('label.subscription') + '</label>' + '<select class="input" id="as-sub" data-sub-select data-sub-current="' + esc(u.sub || '') + '">' + zfSubscriptionOptionsHtml(u.sub || '') + '</select>' + '</div>' +
        '<button class="btn primary" type="submit">' + tr('assign.save') + '</button></form>');
      document.getElementById('as-coach').value = u.coach || '';
      document.getElementById('as-sub').value = u.sub;
      document.getElementById('as-form').addEventListener('submit', function (e) {
        e.preventDefault();
        var coach = document.getElementById('as-coach').value;
        u.coach = coach;
        u.sub = document.getElementById('as-sub').value;
        var workoutChoice = document.getElementById('as-wo').value;
        var dietChoice = document.getElementById('as-diet').value;
        // The status the client's record carries, not just the local plan object:
        // the card said "assigned" while the record still read Pending.
        u.wo = workoutChoice === 'Not assigned yet' ? 'Pending' : 'Active';
        // The assignment is its own record on the server, and it is what moves the
        // status to Active in the same call. Without it the plan lived only in this
        // tab and the client's record kept reading Pending.
        var assignProgram = (PROGRAMS || []).filter(function (program) { return program.n === workoutChoice; })[0];
        if (workoutChoice !== 'Not assigned yet' && assignProgram && assignProgram.id) {
          API.post('/api/clients/' + encodeURIComponent(u.id) + '/programs', { programId: assignProgram.id })
            .then(function (data) {
              if (data && data.program) u.program = data.program;
              u.wo = 'Active';
              renderAdmin();
              flushChanges();
            }, apiErrorToast);
        }
        if (workoutChoice === 'Not assigned yet') u.lw = null;
        else if (!u.lw || u.lw.plan !== workoutChoice) {
          u.lw = { date: todayStr(), coach: coach || '', plan: workoutChoice };
          // A program the client cannot open is not an assignment: put its first
          // day into his session so the workout he sees has the real exercises.
          normalizeMember(u);
          var clientId = u.id;
          var fillSessionFrom = function (days) {
            var firstDay = days && days[0];
            if (!firstDay || !firstDay.ex || !firstDay.ex.length) return;
            // the render after saving can hand back fresh copies, so find the
            // client again by id instead of writing to a stale object
            var target = (USERS || []).filter(function (row) { return row.id === clientId; })[0] || u;
            normalizeMember(target);
            target.tracking.workoutSession = firstDay.ex.map(function (row) {
              var prescription = String(row[1] || '');
              var setsReps = prescription.split('×');
              return {
                name: row[0],
                sets: Number(String(setsReps[0] || '3').replace(/[^0-9]/g, '')) || 3,
                reps: Number(String(setsReps[1] || '10').replace(/[^0-9]/g, '')) || 10,
                load: '',
                done: false
              };
            });
          };
          var chosenProgram = PROGRAMS.filter(function (program) { return program.n === workoutChoice; })[0];
          if (chosenProgram && (chosenProgram.days || []).length) fillSessionFrom(chosenProgram.days);
          else if (chosenProgram && chosenProgram.id) {
            // the list endpoint leaves the days out, so read the program itself
            API.get('/api/r/programs/' + chosenProgram.id).then(function (full) {
              fillSessionFrom((full && full.days) || []);
              renderAdmin();
              flushChanges();
            }).catch(function () { /* the assignment still stands, just with no session yet */ });
          }
        }
        u.diet = dietChoice === 'Not assigned yet' ? 'Pending' : 'Active';
        if (dietChoice === 'Not assigned yet') u.ld = null;
        else if (!u.ld || u.ld.plan !== dietChoice) u.ld = { date: todayStr(), coach: coach || '', plan: dietChoice };
        closeModal(); renderAdmin(); flushChanges(); toast(tr('clientUi.planSavedFor') + u.n + '.');
      });
    }

    function createIssueModal(editIdx) {
      var existing = editIdx == null ? null : ISSUES[editIdx];
      var priorities = ['High', 'Medium', 'Low'];
      var types = ['App bug', 'Diet plan', 'Workout plan', 'Payments'];
      var assignees = ['Support team', 'Nutrition team', 'Billing'].concat(COACH_BIOS.map(function (coach) { return coach.n; }));
      openModal(modalHead(existing ? tr('issues.edit') : tr('issues.create')) +
      '<form id="ci-form" style="display:grid;gap:.85rem">' +
        '<div><label class="field">' + tr('label.title') + '</label><input class="input" id="ci-t" required placeholder="' + tr('issues.titlePlaceholder') + '" value="' + (existing ? esc(existing.t) : '') + '" /></div>' +
        '<div><label class="field">' + tr('label.description') + '</label><textarea class="input" id="ci-d" rows="3" placeholder="' + tr('issues.describePlaceholder') + '">' + (existing ? esc(existing.d) : '') + '</textarea></div>' +
        '<div class="grid c2" style="gap:.85rem"><div><label class="field">' + tr('issues.priority') + '</label><select class="input" id="ci-p">' + issueOptionListHtml(priorities, existing ? existing.pri : 'High') + '</select></div>' +
        '<div><label class="field">' + tr('issues.issueType') + '</label><select class="input" id="ci-ty">' + issueOptionListHtml(types, existing ? existing.type : 'App bug') + '</select></div></div>' +
        '<div class="grid c2" style="gap:.85rem"><div><label class="field">' + tr('issues.assignedTo') + '</label><select class="input" id="ci-to">' + issueOptionListHtml(assignees, existing ? existing.to : 'Support team') + '</select></div>' +
        '<div><label class="field">' + tr('issues.status') + '</label><select class="input" id="ci-status">' + issueOptionListHtml(['OPEN', 'IN PROGRESS', 'RESOLVED'], existing ? existing.status : 'OPEN') + '</select></div></div>' +
        '<div><label class="field">' + tr('issues.phone') + '</label><input class="input" id="ci-phone" placeholder="' + tr('issues.clientPhone') + '" value="' + esc(existing ? existing.ph || '' : S.waDisplay || '') + '" /></div>' +
        '<button class="btn primary" type="submit">' + (existing ? tr('common.saveChanges') : '+ ' + tr('issues.create')) + '</button></form>');
      document.getElementById('ci-form').addEventListener('submit', function (e) {
        e.preventDefault();
        var record = {
          t: document.getElementById('ci-t').value.trim(),
          d: document.getElementById('ci-d').value.trim() || '-',
          status: document.getElementById('ci-status').value,
          pri: document.getElementById('ci-p').value,
          type: document.getElementById('ci-ty').value,
          to: document.getElementById('ci-to').value,
          ph: document.getElementById('ci-phone').value.trim()
        };
        if (existing) Object.assign(existing, record);
        else ISSUES.unshift(Object.assign({ id: 'TKT-' + (1043 + Math.floor(Math.random() * 40)) }, record));
        persistLocalChange();
        closeModal(); renderAdmin(); toast(existing ? tr('issues.updated') : tr('issues.created'));
      });
    }
