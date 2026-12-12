    function setSwitch(kind, key, checked, options) {
      options = options || {};
      return '<label class="switch' + (options.disabled ? ' is-disabled' : '') + '">' +
        '<input type="checkbox" role="switch" data-sw="' + kind + '" data-key="' + esc(key) + '"' + (checked ? ' checked' : '') + (options.disabled ? ' disabled' : '') +
        ' aria-label="' + esc(options.label || key) + '" /><span class="slider" aria-hidden="true"></span></label>';
    }

    function setRow(label, control, options) {
      options = options || {};
      return '<div class="set-row' + (options.child ? ' child' : '') + (options.muted ? ' muted' : '') + '">' +
        '<span class="set-label">' + label + (options.badge || '') + '</span>' +
        '<span class="set-ctrl">' + (options.remove || '') + control + '</span></div>';
    }

    function removeBtn(listName, id) {
      return '<button class="btn ghost sm" data-sa="cat-remove" data-list="' + esc(listName) + '" data-id="' + esc(id) + '" aria-label="' + TH('common.remove') + '">✕</button>';
    }

    function addItemForm(listName, placeholderKey) {
      var id = 'add-' + listName.replace(/[^a-z0-9]/gi, '-');
      return '<div class="add-row"><input class="input" id="' + id + '" type="text" placeholder="' + TH(placeholderKey) + '" aria-label="' + TH(placeholderKey) + '" />' +
        '<button class="btn sm" data-sa="cat-add" data-list="' + esc(listName) + '" data-input="' + id + '">' + ic('plus') + ' ' + TH('common.add') + '</button></div>';
    }

    function settingsCard(title, help, body, extra) {
      return '<div class="card"' + (extra || '') + '><h3>' + title + '</h3>' +
        (help ? '<p class="set-help">' + help + '</p>' : '') + body + '</div>';
    }

    function settingsNav() {
      return '<nav class="card settings-nav" aria-label="' + TH('settings.title') + '">' + SETTINGS_NAV.map(function (sec) {
        return '<div class="side-group"><h4>' + TH(sec.k).toUpperCase() + '</h4>' + sec.tabs.map(function (tab) {
          var active = S.settingsSection === sec.id && S.settingsTab === tab.id;
          return '<button class="side-link' + (active ? ' active' : '') + '" data-sa="nav" data-sec="' + sec.id + '" data-tab="' + tab.id + '"' +
            (active ? ' aria-current="page"' : '') + '><span>' + TH(tab.k) + '</span></button>';
        }).join('') + '</div>';
      }).join('') + '</nav>';
    }

    function pageSettings() {
      var renderers = {
        'account/details': settingsAccountDetails, 'account/notification': settingsNotifications,
        'account/defaults': settingsDefaults, 'account/sharing': settingsSharing,
        'account/terminology': settingsTerminology, 'workspace/general': settingsWorkspace,
        'workspace/integration': settingsIntegration
      };
      var renderPage = renderers[S.settingsSection + '/' + S.settingsTab] || settingsAccountDetails;
      return '<div class="page-head"><div><h1>' + TH('settings.title') + '</h1><p class="sub">' + TH('settings.sub') + '</p></div></div>' +
        '<div class="settings-layout">' + settingsNav() + '<div class="settings-body">' + renderPage() + '</div></div>';
    }

    function settingsAccountDetails() {
      var account = SettingsStore.section('account');
      function field(id, key, value, type) {
        return '<div><label class="field" for="' + id + '">' + TH(key) + '</label><input class="input" id="' + id + '" type="' + (type || 'text') + '" value="' + esc(value) + '" /></div>';
      }
      return profileCard(account) + '<div class="grid c2" style="margin-top:1rem">' +
        settingsCard('<span style="color:var(--wa-dark)">' + I.wa + '</span> ' + TH('account.waCard'), TH('account.waHelp'),
          '<div class="set-fields">' + field('wa-num', 'account.waField', account.waDisplay, 'tel') + '</div>' +
          '<button class="btn primary" data-sa="save-wa">' + TH('account.waSave') + '</button>') +
        settingsCard(TH('account.brandCard'), TH('account.brandHelp'),
          '<div class="set-fields">' + field('br-name', 'account.businessName', account.businessName) + field('br-email', 'account.supportEmail', account.supportEmail, 'email') +
          '<div><label class="field" for="br-color">' + TH('account.primaryColor') + '</label><span class="color-row"><input id="br-color-pick" type="color" value="' + esc(account.primaryColor) + '" aria-label="' + TH('account.primaryColor') + '" />' +
          '<input class="input" id="br-color" type="text" value="' + esc(account.primaryColor) + '" /></span></div></div>' +
          '<button class="btn primary" data-sa="save-brand">' + TH('account.brandSave') + '</button>') +
      '</div>';
    }

    var PROFILE_TIMEZONES = ['Africa/Cairo', 'Asia/Riyadh', 'Asia/Dubai', 'Asia/Kuwait', 'Asia/Qatar', 'Europe/London', 'Europe/Berlin', 'America/New_York', 'America/Los_Angeles', 'UTC'];

    var PROFILE_DATE_FORMATS = ['DD/MM/YYYY', 'MM/DD/YYYY', 'YYYY-MM-DD'];

    // Cap after resizing so one photo cannot use up the ~5 MB localStorage quota.
    var PROFILE_PHOTO_MAX = 400000;

    function deviceTimezone() {
      return Intl.DateTimeFormat().resolvedOptions().timeZone || 'UTC';
    }

    // ownerName is stored whole; the form splits it at the first space.
    function splitName(full) {
      var name = String(full || '').trim(), i = name.indexOf(' ');
      return i < 0 ? [name, ''] : [name.slice(0, i), name.slice(i + 1).trim()];
    }

    function profileCard(account) {
      var names = splitName(account.ownerName);
      var timezone = account.autoTimezone ? deviceTimezone() : account.timezone;
      var zones = PROFILE_TIMEZONES.indexOf(timezone) < 0 ? [timezone].concat(PROFILE_TIMEZONES) : PROFILE_TIMEZONES;
      function input(id, key, value, type) {
        return '<div><label class="field" for="' + id + '">' + TH(key) + '</label><input class="input" id="' + id + '" type="' + (type || 'text') + '" value="' + esc(value) + '" /></div>';
      }
      function select(id, key, value, options, disabled) {
        return '<div><label class="field" for="' + id + '">' + TH(key) + '</label><select class="input" id="' + id + '"' + (disabled ? ' disabled' : '') + '>' +
          options.map(function (option) { return '<option' + (option === value ? ' selected' : '') + '>' + esc(option) + '</option>'; }).join('') + '</select></div>';
      }
      var genders = ['male', 'female'].map(function (gender) {
        var selected = account.gender === gender;
        return '<label class="radio-pill' + (selected ? ' on' : '') + '"><input type="radio" name="pf-gender" value="' + gender + '"' + (selected ? ' checked' : '') + ' /> ' + TH('profile.gender.' + gender) + '</label>';
      }).join('');
      var avatar = account.photo
        ? '<img class="pf-photo" src="' + esc(account.photo) + '" alt="' + TH('profile.photo') + '" />'
        : '<span class="pf-photo pf-initials" aria-hidden="true">' + esc(initials(account.ownerName || '?')) + '</span>';
      return settingsCard(TH('profile.card'), TH('profile.help'),
        '<div class="pf-photo-row">' + avatar + '<div><div class="btn-row">' +
          '<label class="btn sm pf-file">' + TH('profile.photoChoose') +
          '<input type="file" id="pf-photo-input" accept="image/png,image/jpeg,image/webp,image/gif" class="sr-only" /></label>' +
          (account.photo ? '<button class="btn ghost sm" data-sa="photo-remove">' + TH('profile.photoRemove') + '</button>' : '') +
          '</div><p class="tpl-meta" style="margin-top:.35rem">' + TH('profile.photoHelp') + '</p></div></div>' +
        '<div class="set-fields c2">' +
          input('pf-first', 'profile.firstName', names[0]) + input('pf-last', 'profile.lastName', names[1]) +
          input('pf-birth', 'profile.birthdate', account.birthdate, 'date') +
          '<div><span class="field">' + TH('profile.gender') + '</span><span class="radio-row" role="radiogroup" aria-label="' + TH('profile.gender') + '">' + genders + '</span></div>' +
          input('pf-phone', 'profile.phone', account.ownerPhone, 'tel') +
          '<div><span class="field">' + TH('profile.email') + '</span><span class="pf-inline"><strong>' + esc(account.ownerEmail) + '</strong>' +
            '<button class="btn sm" data-sa="email-change">' + TH('profile.changeEmail') + '</button></span></div>' +
          '<div><span class="field">' + TH('profile.password') + '</span><span class="pf-inline"><strong aria-hidden="true">••••••••</strong>' +
            '<button class="btn sm" data-sa="password-change">' + TH('profile.changePassword') + '</button></span></div>' +
          select('pf-datefmt', 'profile.dateFormat', account.dateFormat, PROFILE_DATE_FORMATS) +
          select('pf-tz', 'profile.timezone', timezone, zones, account.autoTimezone) +
          '<div>' + setRow(TH('profile.autoTimezone') + (account.autoTimezone ? '<br><span class="tpl-meta">' + TH('profile.autoTimezoneHelp', { tz: deviceTimezone() }) + '</span>' : ''),
            setSwitch('acct', 'autoTimezone', !!account.autoTimezone, { label: T('profile.autoTimezone') })) + '</div>' +
        '</div>' +
        '<button class="btn primary" data-sa="save-profile">' + TH('profile.save') + '</button>');
    }

    function readPhoto(file, done) {
      if (!file || !/^image\/(png|jpeg|webp|gif)$/.test(file.type)) { toast(T('profile.photoBad')); return; }
      var reader = new FileReader();
      reader.onload = function () {
        var img = new Image();
        img.onload = function () {
          var scale = Math.min(1, 256 / Math.max(img.width, img.height));
          var canvas = document.createElement('canvas');
          canvas.width = Math.max(1, Math.round(img.width * scale)); canvas.height = Math.max(1, Math.round(img.height * scale));
          var ctx = canvas.getContext('2d');
          ctx.fillStyle = '#fff'; ctx.fillRect(0, 0, canvas.width, canvas.height);
          ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
          var url = canvas.toDataURL('image/jpeg', 0.85);
          if (url.length > PROFILE_PHOTO_MAX) { toast(T('profile.photoTooBig')); return; }
          done(url);
        };
        img.onerror = function () { toast(T('profile.photoBad')); };
        img.src = reader.result;
      };
      reader.readAsDataURL(file);
    }

    // crypto.subtle exists only on secure origins (https or localhost).
    function sha256(text) {
      return crypto.subtle.digest('SHA-256', new TextEncoder().encode(text)).then(function (buf) {
        return [].map.call(new Uint8Array(buf), function (byte) { return ('0' + byte.toString(16)).slice(-2); }).join('');
      });
    }

    function openEmailModal() {
      var account = SettingsStore.section('account');
      formModal('email.title', [
        { note: T('email.current', { email: account.ownerEmail }) },
        { id: 'em-new', key: 'email.new', type: 'email', ac: 'email' },
        { id: 'em-confirm', key: 'email.confirm', type: 'email', ac: 'email' }
      ], function (fail) {
        var e1 = fieldValue('em-new').toLowerCase(), e2 = fieldValue('em-confirm').toLowerCase();
        if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(e1)) return fail('email.invalid');
        if (e1 !== e2) return fail('email.mismatch');
        if (e1 === String(account.ownerEmail).toLowerCase()) return fail('email.same');
        var stored = SettingsStore.setField('account', 'ownerEmail', e1);
        closeModal(); saved(stored, 'email.saved', { email: e1 }); renderAdmin();
      });
    }

    function openPasswordModal() {
      formModal('password.title', [
        { note: T('password.rules') },
        { id: 'pw-current', key: 'password.current', type: 'password', ac: 'current-password' },
        { id: 'pw-new', key: 'password.new', type: 'password', ac: 'new-password' },
        { id: 'pw-confirm', key: 'password.confirm', type: 'password', ac: 'new-password' }
      ], function (fail) {
        var currentPassword = document.getElementById('pw-current').value, newPassword = document.getElementById('pw-new').value, confirmPassword = document.getElementById('pw-confirm').value;
        if (!currentPassword || !newPassword || !confirmPassword) return fail('password.required');
        if (newPassword.length < 8) return fail('password.short');
        if (!/[A-Za-z]/.test(newPassword) || !/[0-9]/.test(newPassword)) return fail('password.weak');
        if (newPassword !== confirmPassword) return fail('password.mismatch');
        if (newPassword === currentPassword) return fail('password.same');
        if (!window.crypto || !crypto.subtle) return fail('password.unavailable');
        var stored = SettingsStore.section('account').passwordHash;
        // Before the first change no hash exists, so the current password cannot be checked yet.
        Promise.all([sha256(currentPassword), sha256(newPassword)]).then(function (hashes) {
          if (stored && hashes[0] !== stored) return fail('password.wrong');
          var hashSaved = SettingsStore.setField('account', 'passwordHash', hashes[1]);
          closeModal(); saved(hashSaved, 'password.saved');
        });
      });
    }

    function settingsNotifications() {
      var notifications = SettingsStore.section('notifications');
      var rows = SettingsStore.catalog().notifications.map(function (notification) {
        return setRow(TH(notification.termKey), setSwitch('notif', notification.id, notifications[notification.id] !== false, { label: T(notification.termKey) }),
          { remove: notification.custom ? removeBtn('notifications', notification.id) : '', badge: notification.custom ? customBadge() : '' });
      }).join('');
      return settingsCard(TH('settings.notification'), TH('notif.help'), rows + addItemForm('notifications', 'notif.addLabel'));
    }

    function customBadge() { return ' <span class="badge grey">' + TH('common.customTag') + '</span>'; }

    function settingsSharing() {
      var sharing = SettingsStore.section('sharing');
      var rows = SettingsStore.catalog().sharing.map(function (shareOption) {
        return setRow(TH(shareOption.termKey), setSwitch('share', shareOption.id, sharing[shareOption.id] !== false, { label: T(shareOption.termKey) }),
          { remove: shareOption.custom ? removeBtn('sharing', shareOption.id) : '', badge: shareOption.custom ? customBadge() : '' });
      }).join('');
      return settingsCard(TH('settings.sharing'), TH('share.help'), rows + addItemForm('sharing', 'share.addLabel')) +
        '<div class="card" style="margin-top:1rem"><label class="field" for="share-msg">' + TH('share.message') + '</label>' +
        '<textarea class="input" id="share-msg" rows="3" placeholder="' + TH('share.messagePh', { business: SettingsStore.section('account').businessName }) + '">' + esc(sharing.message) + '</textarea>' +
        '<button class="btn primary" style="margin-top:.8rem" data-sa="share-msg">' + TH('common.save') + '</button></div>';
    }

    function termRow(key) {
      var over = Terminology.isOverridden(key);
      var def = Terminology.defaultOf(key);
      var id = 'term-' + key.replace(/[^a-z0-9]/gi, '-');
      return '<div class="term-row"><label class="term-key" for="' + id + '">' + esc(key) + '</label>' +
        '<input class="input" id="' + id + '" data-term="' + esc(key) + '" value="' + esc(Terminology.raw(key)) + '" />' +
        '<span class="term-hint">' + (over && def != null ? TH('terminology.default', { value: def }) +
          ' <button class="btn ghost sm" data-sa="term-reset" data-key="' + esc(key) + '">' + TH('common.reset') + '</button>' : '') + '</span></div>';
    }

    function termListHtml() {
      var query = (S.termQ || '').toLowerCase();
      var groups = {}, order = [];
      Terminology.keys().forEach(function (termKey) {
        if (Terminology.CORE_TERMS.indexOf(termKey) > -1) return;
        if (query && termKey.toLowerCase().indexOf(query) < 0 && Terminology.raw(termKey).toLowerCase().indexOf(query) < 0) return;
        var termGroup = Terminology.groupOf(termKey);
        if (!groups[termGroup]) { groups[termGroup] = []; order.push(termGroup); }
        groups[termGroup].push(termKey);
      });
      if (!order.length) return '<p class="set-help">—</p>';
      return order.map(function (termGroup) {
        return '<div class="section-label">' + TH('termgroup.' + termGroup).toUpperCase() + '</div>' + groups[termGroup].map(termRow).join('');
      }).join('');
    }

    function settingsTerminology() {
      return settingsCard(TH('termgroup.term'), TH('terminology.help'), Terminology.CORE_TERMS.map(termRow).join('')) +
        '<div class="card" style="margin-top:1rem"><div class="tpl-head"><h3>' + TH('terminology.showAll') + '</h3><span class="spacer"></span>' +
        '<button class="btn sm" data-sa="term-reset-all">' + TH('terminology.resetAll') + '</button></div>' +
        '<div class="searchbox" style="margin:.6rem 0"><span class="mag">' + I.search + '</span><input class="input" id="term-q" type="search" placeholder="' + TH('terminology.search') + '" value="' + esc(S.termQ) + '" /></div>' +
        '<div id="term-list">' + termListHtml() + '</div></div>';
    }

    function settingsWorkspace() {
      var workspace = SettingsStore.section('workspace');
      function select(id, key, value, options) {
        return '<div><label class="field" for="' + id + '">' + TH(key) + '</label><select class="input" id="' + id + '">' +
          options.map(function (option) { return '<option' + (option === value ? ' selected' : '') + '>' + esc(option) + '</option>'; }).join('') + '</select></div>';
      }
      var team = workspace.team.map(function (teamMember, i) {
        return '<div class="add-row"><input class="input" data-team="name" data-i="' + i + '" value="' + esc(teamMember.name) + '" aria-label="' + TH('workspace.memberName') + '" />' +
          '<input class="input" data-team="role" data-i="' + i + '" value="' + esc(teamMember.role) + '" aria-label="' + TH('workspace.memberRole') + '" />' +
          '<button class="btn ghost sm" data-sa="team-remove" data-i="' + i + '" aria-label="' + TH('common.remove') + '">✕</button></div>';
      }).join('');
      return '<div class="grid c2">' +
        settingsCard(TH('settings.workspaceGeneral'), TH('workspace.help'),
          '<div class="set-fields"><div><label class="field" for="ws-name">' + TH('workspace.name') + '</label><input class="input" id="ws-name" value="' + esc(workspace.name) + '" /></div>' +
          select('ws-tz', 'workspace.timezone', workspace.timezone, ['Africa/Cairo', 'Asia/Riyadh', 'Asia/Dubai', 'Europe/London', 'America/New_York', 'UTC']) +
          select('ws-date', 'workspace.dateFormat', workspace.dateFormat, ['DD/MM/YYYY', 'MM/DD/YYYY', 'YYYY-MM-DD']) +
          select('ws-week', 'workspace.weekStart', workspace.weekStart, ['Saturday', 'Sunday', 'Monday']) + '</div>' +
          '<button class="btn primary" data-sa="ws-save">' + TH('common.save') + '</button>') +
        settingsCard(TH('workspace.team'), TH('workspace.teamHelp'), team +
          '<button class="btn sm" style="margin-top:.6rem" data-sa="team-add">' + ic('plus') + ' ' + TH('workspace.addMember') + '</button>') +
        settingsCard(TH('workspace.install'), TH('workspace.installHelp'), '<button class="btn primary" type="button" data-install>' + TH('workspace.installBtn') + '</button>') +
        settingsCard(TH('workspace.data'), TH('workspace.dataHelp'),
          '<div class="btn-row"><button class="btn primary" data-act="create-user">Create New User</button>' +
          '<button class="btn" data-act="import">Import users (CSV)</button>' +
          '<button class="btn" data-admin="users">' + TH('nav.users') + '</button>' +
          '<button class="btn danger" data-sa="reset-all">' + TH('workspace.resetAll') + '</button></div>') +
      '</div>';
    }

    function settingsIntegration() {
      var account = SettingsStore.section('account');
      var apps = [
        { k: 'integration.whatsapp', d: T('integration.whatsappDesc', { number: account.waDisplay }), on: !!account.waDisplay },
        { k: 'integration.calendar', d: T('integration.calendarDesc') },
        { k: 'integration.zapier', d: T('integration.zapierDesc') },
        { k: 'integration.payments', d: T('integration.paymentsDesc') }
      ];
      return settingsCard(TH('settings.integration'), TH('integration.help'), apps.map(function (app) {
        return setRow('<strong>' + TH(app.k) + '</strong><br><span class="tpl-meta">' + esc(app.d) + '</span>',
          app.on ? '<span class="badge green">' + TH('integration.connected') + '</span>' : '<span class="badge grey">' + TH('integration.soon') + '</span>');
      }).join(''));
    }
