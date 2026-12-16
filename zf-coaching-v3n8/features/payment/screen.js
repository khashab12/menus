// Payments: the packages the owner sells, the money that came in, the balance,
// the payment setup and the coach bios that sit beside them on the same screen.
// The code is unchanged; only the file it lives in moved.

    var PACKAGE_DURATION_KEYS = { '1 month': 'package.month1', '3 months': 'package.month3', '6 months': 'package.month6', '12 months': 'package.month12' };

    function packageDurationLabel(value) { return PACKAGE_DURATION_KEYS[value] ? tr(PACKAGE_DURATION_KEYS[value]) : value; }

    function durationLabel(value) {
      var match = /^(\d+) min$/.exec(String(value));
      return match ? countLabel(match[1], 'minute') : value;
    }

    function pagePackages() {
      var members = USERS.filter(function (u) { return !u.archived; });
      return '<div class="page-head" style="margin-bottom:.7rem"><div><h1>' + tr('pages.packages.title') + '</h1></div>' +
        '<div class="spacer"></div><button class="btn primary" data-act="create-package">' + ic('plus') + ' ' + tr('pages.packages.createFirst') + '</button></div>' +
        '<div class="grid c3">' + (PACKAGES.length ? PACKAGES.map(function (p, i) {
          var count = members.filter(function (u) { return u.sub === p.n; }).length;
          return '<div class="card"><div style="display:flex;gap:.6rem;align-items:flex-start"><h3 style="flex:1"><button class="u-name-link" data-act="package-edit" data-i="' + i + '">' + esc(p.n) + '</button></h3>' +
            '<button class="ev-icon-btn" data-rowmenu="package" data-i="' + i + '" title="' + tr('label.moreOptions') + '" aria-label="' + tr('label.moreOptions') + '">' + ic('dots') + '</button></div>' +
            (p.desc ? '<p style="color:var(--ink-2);font-size:.9rem;margin:.45rem 0">' + esc(p.desc) + '</p>' : '') +
            '<div class="kv"><span>' + tr('pages.packages.duration') + '</span><b>' + esc(packageDurationLabel(p.dur)) + '</b></div>' +
            (p.price ? '<div class="kv"><span>' + tr('pages.packages.price') + '</span><b>' + esc(p.price) + '</b></div>' : '') +
            '<div class="kv"><span>' + tr('pages.packages.clients') + '</span><b>' + count + '</b></div>' +
            listRowControls('package', i, PACKAGES, p) +
            '<div class="entity-actions"><button class="btn sm primary" data-act="package-edit" data-i="' + i + '">' + tr('label.edit') + '</button>' +
            '<button class="btn sm" data-act="package-delete" data-i="' + i + '">' + tr('label.delete') + '</button></div></div>';
        }).join('') : '<div class="card" style="grid-column:1/-1;text-align:center;color:var(--ink-3);padding:2rem 1rem">' + tr('pages.packages.empty') + '</div>') + '</div>';
    }

    function pagePaymentActivity() {
      var statusOf = function (u) {
        if (daysLeft(u) <= 0) return 'Cancellation';
        return u.paid === 'Paid' ? 'Successful' : u.paid === 'Pending' ? 'Claimed' : 'Denied';
      };
      var active = S.paFilters || ['Successful', 'Denied', 'Claimed', 'Cancellation'];
      var q = (S.paQ || '').toLowerCase();
      var members = USERS.filter(function (u) { return !u.archived; })
        .filter(function (u) { return active.indexOf(statusOf(u)) > -1 && (!q || u.n.toLowerCase().indexOf(q) > -1 || (u.code || '').toLowerCase().indexOf(q) > -1); });
      var body = members.length ? members.map(function (u) {
        var i = USERS.indexOf(u);
        return '<tr><td data-l="' + tr('pages.table.select') + '"><input type="checkbox" aria-label="' + tr('pages.aria.selectPayment') + '" /></td>' +
          '<td data-l="' + tr('label.client') + '"><span class="u-name">' + esc(u.n) + '</span><div class="u-mail">' + esc(u.code || '') + '</div></td>' +
          '<td data-l="' + tr('pages.table.package') + '">' + esc(dataLabel(u.sub)) + '</td>' +
          '<td data-l="' + tr('label.ends') + '">' + fmtDate(u.subEnd) + '</td>' +
          '<td data-l="' + tr('label.status') + '">' + paidBadge(u) + '</td>' + rowMenuBtn('payment', i) + '</tr>';
      }).join('') : '<tr><td colspan="6" style="text-align:center;color:var(--ink-3);padding:1.4rem">' + tr('pages.paymentActivity.noMatch') + '</td></tr>';
      return '<div class="page-head" style="margin-bottom:.7rem"><div><h1>' + tr('pages.paymentActivity.title') + '</h1></div></div>' +
        '<div class="ev-toolbar"><div class="searchbox" style="flex:0 1 280px"><span class="mag">' + I.search + '</span><input class="input" id="pa-q" placeholder="' + tr('pages.paymentActivity.searchPlaceholder') + '" value="' + esc(S.paQ || '') + '" /></div>' +
        ['Successful', 'Denied', 'Claimed', 'Cancellation'].map(function (f) {
          return '<label style="display:flex;gap:.35rem;align-items:center;font-size:.87rem;cursor:pointer"><input type="checkbox" data-pa-filter="' + f + '"' + (active.indexOf(f) > -1 ? ' checked' : '') + ' style="accent-color:var(--ev-blue)" /> ' + tr('pages.paymentActivity.' + f.toLowerCase()) + '</label>';
        }).join('') + '</div><h3 style="margin:.4rem 0 .6rem">' + tr('pages.paymentActivity.today') + '</h3>' +
        libTable([tr('pages.table.client'), tr('pages.table.package'), tr('pages.table.ends'), tr('pages.table.status')], body, 'pa-tbody') +
        paginationHtml(members.length, USERS.filter(function (u) { return !u.archived; }).length);
    }

    function pageBalance() {
      var members = USERS.filter(function (u) { return !u.archived; });
      var paidCount = members.filter(function (u) { return u.paid === 'Paid'; }).length;
      return '<div class="page-head" style="margin-bottom:.7rem"><div><h1>' + tr('pages.balance.title') + '</h1></div></div>' +
        '<div class="grid c3">' +
          statCard(tr('pages.balance.paid'), String(paidCount), tr('pages.balance.paidHint')) +
          statCard(tr('pages.balance.pending'), String(members.filter(function (u) { return u.paid === 'Pending'; }).length), tr('pages.balance.pendingHint'), 'amber') +
          statCard(tr('pages.balance.notYet'), String(members.filter(function (u) { return u.paid === 'Not yet'; }).length), tr('pages.balance.notYetHint'), 'red') +
        '</div>' +
        '<div class="card" style="margin-top:1rem"><p style="color:var(--ink-2);font-size:.9rem">' + tr('pages.balance.note') + '</p>' +
        '<button class="btn sm" style="margin-top:.7rem" data-admin="setup-payment">' + tr('pages.balance.openSetup') + '</button></div>';
    }

    function pageSetupPayment() {
      return '<div class="page-head" style="margin-bottom:.7rem"><div><h1>' + tr('pages.setupPayment.title') + '</h1>' +
        '<p class="sub">' + tr('pages.setupPayment.sub') + '</p></div></div>' +
        '<div class="card" style="max-width:640px;display:grid;gap:.95rem">' +
        '<div><label class="field">' + tr('settings.businessName') + '</label><input class="input" id="payment-business" value="' + esc(PAYMENT_SETUP.businessName) + '" /></div>' +
        '<div><label class="field">' + tr('pages.setupPayment.payoutMethod') + '</label><select class="input" id="payment-method">' +
          optionListLabelledHtml(['Bank account', 'InstaPay', 'Vodafone Cash'], PAYMENT_SETUP.method, paymentMethodLabel) + '</select></div>' +
        '<div><label class="field">' + tr('pages.setupPayment.accountNumber') + '</label><input class="input" id="payment-account" placeholder="' + tr('pages.setupPayment.accountPlaceholder') + '" value="' + esc(PAYMENT_SETUP.account) + '" /></div>' +
        '<p style="font-size:.85rem;color:var(--ink-3)">' + tr('pages.setupPayment.note') + '</p>' +
        '<div><button class="btn primary" data-act="save-payment-setup">' + tr('pages.common.save') + '</button></div></div>';
    }

    function pageCoachBios() {
      return '<div class="page-head" style="margin-bottom:.7rem"><div><h1>' + tr('nav.coachBios') + '</h1></div>' +
        '<div class="spacer"></div><button class="btn primary" data-act="coach-add">' + tr('coachBiosUi.add') + '</button></div>' +
        (COACH_BIOS.length ? '<div class="grid c3">' + COACH_BIOS.map(function (coach, coachIdx) {
          return '<div class="card" style="text-align:center"><div class="avatar" style="width:64px;height:64px;font-size:1.2rem;margin:0 auto .7rem">' +
            initials(coach.n.replace('Coach ', '')) + '</div>' +
            '<h3><button class="u-name-link" data-act="coach-edit" data-i="' + coachIdx + '">' + esc(coach.n) + '</button></h3>' +
            '<p style="color:var(--ink-3);font-size:.85rem;margin:.25rem 0 .6rem">' + esc(coach.role) + '</p>' +
            '<p style="color:var(--ink-2);font-size:.9rem">' + esc(coach.desc) + '</p>' +
            '<div class="entity-actions" style="justify-content:center"><button class="btn sm primary" data-act="coach-edit" data-i="' + coachIdx + '">' + tr('label.edit') + '</button>' +
            '<button class="btn sm" data-act="coach-delete" data-i="' + coachIdx + '">' + tr('label.delete') + '</button></div></div>';
        }).join('') + '</div>' : '<div class="card ev-empty"><h3>' + tr('coachBios.noneYet') + '</h3><p style="margin-top:.4rem">' + tr('coachBios.addFirst') + '</p></div>');
    }

    function createPackageModal(editIdx) {
      var existing = editIdx == null ? null : PACKAGES[editIdx];
      openModal(dlgHead(existing ? tr('package.edit') : tr('package.create')) +
        '<p style="color:var(--ink-2);font-size:.9rem;margin-bottom:1rem">' + tr('package.intro') + '</p>' +
        '<form id="pkg-form" style="display:grid;gap:.9rem">' +
        '<div><label class="field">' + tr('package.name') + '</label><input class="input" id="pkg-name" placeholder="' + tr('package.nameHint') + '" value="' + (existing ? esc(existing.n) : '') + '" /></div>' +
        '<div><label class="field">' + tr('label.description') + '</label><textarea class="input" id="pkg-desc" rows="3" placeholder="' + tr('package.included') + '">' + (existing ? esc(existing.desc || '') : '') + '</textarea></div>' +
        '<div class="grid c2" style="gap:.85rem">' +
        '<div><label class="field">' + tr('pages.packages.duration') + '</label><select class="input" id="pkg-dur">' +
          optionListLabelledHtml(['1 month', '3 months', '6 months', '12 months'], existing ? existing.dur : '1 month', packageDurationLabel) + '</select></div>' +
        '<div><label class="field">' + tr('package.price') + '</label><input class="input" id="pkg-price" placeholder="' + tr('package.priceHint') + '" value="' + (existing ? esc(existing.price || '') : '') + '" /></div></div>' +
        '<div class="dlg-foot"><span class="spacer"></span><button class="btn" type="button" data-close>' + tr('label.cancel') + '</button>' +
        '<button class="btn primary" type="submit" id="pkg-create" disabled>' + (existing ? tr('common.saveChanges') : tr('label.create')) + '</button></div></form>');
      gateBtn('pkg-name', 'pkg-create');
      document.getElementById('pkg-form').addEventListener('submit', function (e) {
        e.preventDefault();
        var record = {
          n: document.getElementById('pkg-name').value.trim(),
          desc: document.getElementById('pkg-desc').value.trim(),
          dur: document.getElementById('pkg-dur').value,
          price: document.getElementById('pkg-price').value.trim()
        };
        if (existing) {
          var oldName = existing.n;
          Object.assign(existing, record);
          if (oldName !== record.n) {
            USERS.forEach(function (member) { if (member.sub === oldName) member.sub = record.n; });
            POTENTIAL.forEach(function (potential) { if (potential.pkg === oldName) potential.pkg = record.n; });
          }
        } else PACKAGES.unshift(Object.assign({ clients: 0 }, record));
        closeModal(); S.adminPage = 'packages'; renderAdmin();
        toast(existing ? tr('package.updated', { name: record.n }) : tr('package.created'));
        persistLocalChange();
      });
    }
