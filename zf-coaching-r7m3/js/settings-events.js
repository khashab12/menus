    var SETTINGS_CLICKS = {
      nav: function (button) { S.settingsSection = button.dataset.sec; S.settingsTab = button.dataset.tab; renderAdmin(); window.scrollTo(0, 0); },
      'save-profile': function () {
        var account = SettingsStore.section('account');
        var gender = document.querySelector('input[name="pf-gender"]:checked');
        var full = (fieldValue('pf-first') + ' ' + fieldValue('pf-last')).trim();
        if (full) account.ownerName = full;
        account.birthdate = fieldValue('pf-birth'); account.gender = gender ? gender.value : account.gender; account.ownerPhone = fieldValue('pf-phone');
        account.dateFormat = fieldValue('pf-datefmt');
        if (!account.autoTimezone) account.timezone = fieldValue('pf-tz');
        saved(SettingsStore.save(), 'profile.saved'); renderAdmin();
      },
      'photo-remove': function () { saved(SettingsStore.setField('account', 'photo', ''), 'profile.photoRemoved'); renderAdmin(); },
      'email-change': function () { openEmailModal(); },
      'password-change': function () { openPasswordModal(); },
      'save-wa': function () {
        var number = fieldValue('wa-num'); if (!number) return;
        var stored = SettingsStore.setField('account', 'waDisplay', number);
        S.waDisplay = number; S.waNumber = number.replace(/[^0-9]/g, '');
        saved(stored, 'account.waSaved'); renderAdmin();
      },
      'save-brand': function () {
        var account = SettingsStore.section('account');
        account.businessName = fieldValue('br-name'); account.supportEmail = fieldValue('br-email');
        if (/^#[0-9a-f]{6}$/i.test(fieldValue('br-color'))) account.primaryColor = fieldValue('br-color');
        saved(SettingsStore.save(), 'account.brandSaved'); applyBranding(); renderAdmin();
      },
      'tpl-open': function (button) { S.tplId = button.dataset.id; renderAdmin(); },
      deftab: function (button) { S.defTab = button.dataset.tab; renderAdmin(); },
      'mp-books': function (button) { openBooksModal(button.dataset.type); },
      'tpl-new': function () {
        var template = SettingsStore.createTemplate(T('defaults.newName'), '');
        S.tplId = template.id; saved(true, 'defaults.created'); renderAdmin();
      },
      'tpl-dup': function () {
        var sourceTemplate = SettingsStore.template(S.tplId);
        var copy = sourceTemplate && SettingsStore.createTemplate(T('defaults.copyOf', { name: sourceTemplate.name }), sourceTemplate.clientType, sourceTemplate.id);
        if (!sourceTemplate) AppErrors.report('templateMissing', S.tplId);
        if (!copy) { saved(false); renderAdmin(); return; }
        S.tplId = copy.id; saved(true, 'defaults.created'); renderAdmin();
      },
      'tpl-del': function () {
        confirmModal(T('defaults.confirmDelete'), function () {
          var deleted = SettingsStore.deleteTemplate(S.tplId);
          toast(deleted ? T('defaults.deleted') : failureMessage('defaults.cantDelete')); S.tplId = null; renderAdmin();
        });
      },
      'tpl-default': function () { saved(SettingsStore.setDefaultTemplate(S.tplId)); renderAdmin(); },
      'tpl-apply': function () {
        var email = fieldValue('tpl-client');
        var who = applyTargets().filter(function (client) { return client.e === email; })[0];
        var applied = SettingsStore.applyTemplateToClient(email, S.tplId);
        saved(applied, 'defaults.applied', applied ? { template: SettingsStore.template(S.tplId).name, name: who ? who.n : email } : null);
        renderAdmin();
      },
      hl: function (button) {
        if (!SettingsStore.toggleHighlight(S.tplId, button.dataset.id)) toast(failureMessage('defaults.highlightsFull', { max: SettingsStore.MAX_HIGHLIGHTS }));
        renderAdmin();
      },
      'cat-add': function (button) {
        var name = fieldValue(button.dataset.input); if (!name) return;
        saved(!!SettingsStore.addCatalogItem(button.dataset.list, name)); renderAdmin();
      },
      'cat-remove': function (button) { saved(SettingsStore.removeCatalogItem(button.dataset.list, button.dataset.id)); renderAdmin(); },
      'unit-add': function () {
        var name = fieldValue('unit-name'), unitPair = [fieldValue('unit-metric'), fieldValue('unit-imperial')];
        if (!name || !unitPair[0] || !unitPair[1] || unitPair[0] === unitPair[1]) return;
        saved(!!SettingsStore.addCatalogItem('units', name, { options: unitPair })); renderAdmin();
      },
      'share-msg': function () { saved(SettingsStore.setField('sharing', 'message', fieldValue('share-msg')), 'share.messageSaved'); },
      'term-reset': function (button) { saved(SettingsStore.setTerm(button.dataset.key, ''), 'terminology.saved'); renderAdmin(); },
      'term-reset-all': function () { saved(SettingsStore.resetTerms(), 'terminology.resetDone'); renderAdmin(); },
      'ws-save': function () {
        var workspace = SettingsStore.section('workspace');
        workspace.name = fieldValue('ws-name'); workspace.timezone = fieldValue('ws-tz'); workspace.dateFormat = fieldValue('ws-date'); workspace.weekStart = fieldValue('ws-week');
        saved(SettingsStore.save(), 'workspace.saved');
      },
      'team-add': function () { SettingsStore.section('workspace').team.push({ name: '', role: '' }); SettingsStore.save(); renderAdmin(); },
      'team-remove': function (button) { SettingsStore.section('workspace').team.splice(parseInt(button.dataset.i, 10), 1); saved(SettingsStore.save()); renderAdmin(); },
      'reset-all': function () {
        confirmModal(T('workspace.resetConfirm'), function () {
          saved(SettingsStore.resetAll(), 'workspace.resetDone');
          S.tplId = null; S.waDisplay = SettingsStore.section('account').waDisplay; S.waNumber = S.waDisplay.replace(/[^0-9]/g, '');
          applyBranding(); renderAdmin();
        });
      }
    };

    function bindSettings() {
      var root = document.querySelector('.settings-layout');
      if (!root) return;
      var startupFailure = AppErrors.take();
      if (startupFailure) toast(T('error.' + startupFailure.code));
      // On narrow screens these bars scroll sideways, so bring the active entry into view.
      [['.settings-nav', '.side-link.active'], ['.def-tabs', 'button.on']].forEach(function (pair) {
        var bar = root.querySelector(pair[0]), act = bar && bar.querySelector(pair[1]);
        if (act && bar.scrollWidth > bar.clientWidth) bar.scrollLeft = act.offsetLeft - bar.offsetLeft - 12;
      });
      root.addEventListener('click', function (event) {
        var button = event.target.closest('[data-sa]');
        if (button && !button.disabled && SETTINGS_CLICKS[button.dataset.sa]) SETTINGS_CLICKS[button.dataset.sa](button);
      });
      root.addEventListener('change', function (event) {
        var control = event.target, controlData = control.dataset;
        if (controlData.sw === 'notif') saved(SettingsStore.setField('notifications', controlData.key, control.checked));
        else if (controlData.sw === 'share') saved(SettingsStore.setField('sharing', controlData.key, control.checked));
        else if (controlData.sw === 'tpl') { saved(SettingsStore.updateTemplate(S.tplId, function (template) { template.toggles[controlData.key] = control.checked; })); renderAdmin(); }
        else if (controlData.sw === 'acct') {
          var enabled = control.checked;
          SettingsStore.setField('account', 'autoTimezone', enabled);
          saved(enabled ? SettingsStore.setField('account', 'timezone', deviceTimezone()) : SettingsStore.save());
          renderAdmin();
        }
        else if (control.id === 'pf-photo-input') readPhoto(control.files && control.files[0], function (url) { saved(SettingsStore.setField('account', 'photo', url), 'profile.photoSaved'); renderAdmin(); });
        else if (control.name === 'pf-gender') { var pills = control.closest('.radio-row').querySelectorAll('.radio-pill'); [].forEach.call(pills, function (pill) { pill.classList.toggle('on', pill.contains(control)); }); }
        else if (controlData.sw === 'tplw') saved(SettingsStore.updateTemplate(S.tplId, function (template) { template.workout[controlData.key] = control.checked; }));
        else if (controlData.wrange) { saved(SettingsStore.updateTemplate(S.tplId, function (template) { template.workout.range = controlData.wrange; })); renderAdmin(); }
        else if (controlData.sw === 'tplmp') saved(SettingsStore.updateTemplate(S.tplId, function (template) { template.mealPlan[controlData.key] = control.checked; }));
        else if (controlData.mptype) { saved(SettingsStore.updateTemplate(S.tplId, function (template) { template.mealPlan.type = controlData.mptype; })); renderAdmin(); }
        else if (controlData.mpdisplay) { saved(SettingsStore.updateTemplate(S.tplId, function (template) { template.mealPlan.display = controlData.mpdisplay; })); renderAdmin(); }
        else if (controlData.unit) { saved(SettingsStore.updateTemplate(S.tplId, function (template) { template.units[controlData.unit] = control.value; })); renderAdmin(); }
        else if (controlData.tplfield) { var fieldValue = control.value.trim(); if (fieldValue || controlData.tplfield !== 'name') { saved(SettingsStore.updateTemplate(S.tplId, function (template) { template[controlData.tplfield] = fieldValue; })); renderAdmin(); } }
        else if (controlData.term) {
          var key = controlData.term, v2 = control.value.trim();
          saved(SettingsStore.setTerm(key, v2 === Terminology.defaultOf(key) ? '' : v2), 'terminology.saved');
          renderAdmin();
        }
        else if (controlData.team) { SettingsStore.section('workspace').team[parseInt(controlData.i, 10)][controlData.team] = control.value.trim(); saved(SettingsStore.save()); }
        else if (control.id === 'br-color-pick') { var colorField = document.getElementById('br-color'); if (colorField) colorField.value = control.value; }
      });
      var tq = document.getElementById('term-q');
      if (tq) tq.addEventListener('input', function () {
        S.termQ = tq.value;
        document.getElementById('term-list').innerHTML = termListHtml();
      });
      root.addEventListener('keydown', function (event) {
        if (event.key === 'Enter' && event.target.closest('.add-row')) {
          var btn = event.target.closest('.add-row').querySelector('[data-sa]');
          if (btn && event.target.tagName === 'INPUT') { event.preventDefault(); btn.click(); }
        }
      });
    }
