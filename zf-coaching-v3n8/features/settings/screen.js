// The settings screen: the owner's units, notifications, client defaults,
// templates, backup card and install gate, with the switch builders they use.
// Inline in index.html until the screen split; the code is unchanged, only the
// file moved.

    // The word the owner is renaming stays the stored English word; the label above
    // the box is the Arabic name of that word.
    // The stored word stays English; the label beside it is the reader's language.
    // One map, so the card and anything else that names a term cannot drift apart.
    function terminologyLabel(word) { return termLabel(word); }

    function defaultSwitch(key, label) {
      var d = {};
      try { d = JSON.parse((SETTINGS || {}).client_defaults || '{}'); } catch (e) { d = {}; }
      var on = d[key] === undefined ? true : !!d[key];
      return '<label style="display:flex;align-items:center;gap:.5rem;font-size:.9rem">' +
        '<input type="checkbox" data-default="' + key + '"' + (on ? ' checked' : '') + ' /> ' + esc(label) + '</label>';
    }
    function settingsJson(key) {
      try { return JSON.parse((SETTINGS || {})[key] || '{}'); } catch (e) { return {}; }
    }
    // Built when it is read, not when the script loads, so a language switch
    // in place gives the words of the language now chosen.
    Object.defineProperty(window, 'TEMPLATE_FEATURES', { configurable: true, get: function () { return ([
      ['macros', tr('settings.featureMacros')], ['mealPlan', tr('clientSettings.mealPlan')], ['foodJournal', tr('clientSettings.foodJournal')],
      ['workoutComments', tr('featureToggle.workoutComments')], ['restDayMessage', tr('settings.restDayMessage')],
      ['logActivities', tr('clientSettings.logActivities')], ['activityComments', tr('settings.activityComments')],
      ['workoutSettings', tr('clientSettings.clientWorkoutSettings')], ['customWorkout', tr('settings.canCustomiseWorkouts')],
      ['courses', tr('settings.featureCourses')], ['documents', tr('settings.featureDocuments')], ['community', tr('settings.featureCommunity')]
    ]); } });
    function templateSwitch(t, key, label) {
      var st = {};
      try { st = JSON.parse(t.settings || '{}'); } catch (e) { st = {}; }
      var on = st[key] === undefined ? true : !!st[key];
      return '<label style="display:inline-flex;align-items:center;gap:.35rem;font-size:.85rem;white-space:nowrap">' +
        '<input type="checkbox" data-tpl="' + esc(t.id) + '" data-tplkey="' + key + '"' + (on ? ' checked' : '') + ' /> ' + esc(label) + '</label>';
    }
    function notifySwitch(key, label) {
      var d = settingsJson('notify');
      var on = d[key] === undefined ? true : !!d[key];
      return '<div class="kv"><span>' + esc(label) + '</span>' +
        '<input type="checkbox" data-notify="' + key + '" aria-label="' + esc(label) + '"' + (on ? ' checked' : '') + ' /></div>';
    }
    // The word a client renames stays English in storage; only its label is
    // translated, so a rename never has to know which language the coach reads.
    var TERM_KEYS = {
      Client: 'terminology.client', Coach: 'terminology.coach', Diet: 'terminology.diet',
      Workout: 'terminology.workout', Program: 'terminology.program', Exercise: 'terminology.exercise',
      Session: 'terminology.session', Recipe: 'terminology.recipe'
    };
    function termLabel(word) { return TERM_KEYS[word] ? tr(TERM_KEYS[word]) : word; }
    function pageSettings() {
      var s = SETTINGS || {};
      var accounts = window.ACCOUNTS || [];
      return '<div class="page-head"><div><h1>' + tr('settings.title') + '</h1><p class="sub">' + tr('settings.ownerIntro') + '</p></div></div>' +
      '<div class="grid c2">' +
      '<div class="card"><h3>' + tr('settings.units') + '</h3>' +
        '<p style="color:var(--ink-2);font-size:.9rem;margin:.5rem 0 1rem">' + tr('settings.unitsHint') + '</p>' +
        '<div style="display:grid;gap:.8rem">' +
        '<div><label class="field" for="set-weight-unit">' + tr('settings.weight') + '</label><select class="input" id="set-weight-unit">' +
          '<option value="kg"' + (settingsJson('units').weightUnit === 'lb' ? '' : ' selected') + '>' + tr('settings.kilograms') + '</option>' +
          '<option value="lb"' + (settingsJson('units').weightUnit === 'lb' ? ' selected' : '') + '>' + tr('settings.pounds') + '</option></select></div>' +
        '<div><label class="field" for="set-height-unit">' + tr('settings.height') + '</label><select class="input" id="set-height-unit">' +
          '<option value="cm"' + (settingsJson('units').heightUnit === 'in' ? '' : ' selected') + '>' + tr('settings.centimetres') + '</option>' +
          '<option value="in"' + (settingsJson('units').heightUnit === 'in' ? ' selected' : '') + '>' + tr('settings.inches') + '</option></select></div>' +
        '<div><label class="field" for="set-timezone">' + tr('settings.timeZone') + '</label><input class="input" id="set-timezone" value="' + esc(workspaceTimeZone()) + '" /></div></div>' +
        '<button class="btn primary" style="margin-top:1rem" data-act="save-units">' + tr('settings.saveUnits') + '</button></div>' +
      '<div class="card"><h3>' + tr('settings.clientDefaults') + '</h3>' +
        '<p style="color:var(--ink-2);font-size:.9rem;margin:.5rem 0 1rem">' + tr('settings.clientDefaultsHint') + '</p>' +
        '<div style="display:grid;gap:.45rem">' +
          defaultSwitch('allFeatures', tr('clientSettings.allFeatures')) +
          defaultSwitch('dietFeatures', tr('settings.dietWholeGroup')) +
          defaultSwitch('macros', tr('settings.featureMacros')) +
          defaultSwitch('mealPlan', tr('clientSettings.mealPlan')) +
          defaultSwitch('foodJournal', tr('clientSettings.foodJournal')) +
          defaultSwitch('trainingFeatures', tr('settings.trainingWholeGroup')) +
          defaultSwitch('workoutComments', tr('settings.canCommentWorkouts')) +
          defaultSwitch('restDayMessage', tr('settings.restDayMessage')) +
          defaultSwitch('logActivities', tr('clientSettings.logActivities')) +
          defaultSwitch('activityComments', tr('settings.activityComments')) +
          defaultSwitch('workoutSettings', tr('clientSettings.clientWorkoutSettings')) +
          defaultSwitch('customWorkout', tr('settings.canCustomiseWorkouts')) +
        '</div>' +
        '<button class="btn primary" style="margin-top:1rem" data-act="save-client-defaults">' + tr('settings.saveClientDefaults') + '</button></div>' +
      '<div class="card"><h3>' + tr('settings.socialSharing') + '</h3>' +
        '<p style="color:var(--ink-2);font-size:.9rem;margin:.5rem 0 1rem">' + tr('settings.socialHint') + '</p>' +
        '<div style="margin-bottom:.8rem"><label class="field" for="set-ig">' + tr('settings.instagramUsername') + '</label>' +
        '<input class="input" id="set-ig" maxlength="30" value="' + esc(s.social_instagram || '') + '" placeholder="zfcoaching" />' +
        '<span class="meta" style="display:block;margin-top:.3rem">' + tr('settings.instagramHint') + '</span></div>' +
        '<label style="display:flex;gap:.45rem;align-items:center;font-size:.9rem;cursor:pointer;margin-bottom:.6rem">' +
        '<input type="checkbox" id="set-social-more"' + (Object.keys(settingsJson('social_platforms') || {}).length ? ' checked' : '') + ' /> ' + tr('settings.addOtherPlatforms') + '</label>' +
        '<div id="set-social-extra" style="display:' + (Object.keys(settingsJson('social_platforms') || {}).length ? 'grid' : 'none') + ';gap:.7rem">' +
          [['tiktok', 'TikTok'], ['youtube', 'YouTube'], ['facebook', 'Facebook']].map(function (p) {
            return '<div><label class="field" for="set-' + p[0] + '">' + p[1] + ' ' + tr('settings.profileLink') + '</label>' +
              '<input class="input" id="set-' + p[0] + '" value="' + esc((settingsJson('social_platforms') || {})[p[0]] || '') + '" placeholder="' + tr('settings.usernamePlaceholder') + '" /></div>';
          }).join('') + '</div>' +
        '<button class="btn primary" style="margin-top:1rem" data-act="save-social">' + tr('settings.saveSocial') + '</button></div>' +
      '<div class="card" style="grid-column:1/-1"><h3>' + tr('settings.workspace') + '</h3>' +
        '<p style="color:var(--ink-2);font-size:.9rem;margin:.5rem 0 1rem">' + tr('settings.workspaceHint') + '</p>' +
        '<div class="grid c2" style="gap:.7rem 1rem">' +
        '<div><label class="field" for="ws-logo">' + tr('settings.logoUrl') + '</label><input class="input" id="ws-logo" value="' + esc(s.workspace_logo || '') + '" placeholder="https://.../logo.png" /></div>' +
        '<div><label class="field" for="ws-website">' + tr('settings.website') + '</label><input class="input" id="ws-website" value="' + esc(s.workspace_website || '') + '" placeholder="https://zfcoaching.com" /></div>' +
        '<div><label class="field" for="ws-address">' + tr('settings.businessAddress') + '</label><input class="input" id="ws-address" value="' + esc(s.workspace_address || '') + '" placeholder="' + tr('settings.addressPlaceholder') + '" /></div>' +
        '<div><label class="field" for="ws-currency">' + tr('settings.currency') + '</label><select class="input" id="ws-currency">' +
          ['EGP', 'USD', 'EUR', 'SAR', 'AED'].map(function (c) { return '<option value="' + c + '"' + ((s.workspace_currency || 'EGP') === c ? ' selected' : '') + '>' + c + '</option>'; }).join('') + '</select></div>' +
        '<div><label class="field" for="ws-week">' + tr('settings.weekStartsOn') + '</label><select class="input" id="ws-week">' +
          [tr('settings.sunday'), tr('settings.monday')].map(function (d) { return '<option value="' + d + '"' + ((s.workspace_week_start || 'Sunday') === d ? ' selected' : '') + '>' + d + '</option>'; }).join('') + '</select></div>' +
        '</div>' +
        '<div style="margin-top:.9rem;border-top:1px solid var(--line);padding-top:.8rem;display:grid;gap:.35rem;font-size:.88rem;color:var(--ink-2)">' +
          '<div><b>' + tr('settings.businessNameColon') + '</b> ' + esc(s.brand_name || tr('settings.notSet')) + ' <span class="meta">' + tr('settings.brandingCard') + '</span></div>' +
          '<div><b>' + tr('settings.supportEmailColon') + '</b> ' + esc(s.support_email || tr('settings.notSet')) + ' <span class="meta">' + tr('settings.contactCard') + '</span></div>' +
          '<div><b>' + tr('settings.whatsappColon') + '</b> ' + esc(s.whatsapp_display || tr('settings.notSet')) + ' <span class="meta">' + tr('settings.whatsappCard') + '</span></div>' +
          '<div><b>' + tr('settings.timeZoneColon') + '</b> ' + esc(workspaceTimeZone()) + ' <span class="meta">' + tr('settings.unitsCard') + '</span></div>' +
        '</div>' +
        '<button class="btn primary" style="margin-top:1rem" data-act="save-workspace">' + tr('settings.saveWorkspace') + '</button></div>' +
      '<div class="card" style="grid-column:1/-1"><h3>' + tr('settings.userTerminology') + '</h3>' +
        '<p style="color:var(--ink-2);font-size:.9rem;margin:.5rem 0 1rem">' + tr('settings.terminologyHint') + '</p>' +
        '<div class="grid c2" style="gap:.7rem 1rem">' +
          TERMINOLOGY_DEFAULTS.map(function (word) {
            return '<div><label class="field">' + esc(terminologyLabel(word)) + '</label>' +
              '<input class="input" data-term="' + esc(word) + '" maxlength="30" value="' + esc(settingsJson('terminology')[word] || '') + '" placeholder="' + esc(terminologyLabel(word)) + '" /></div>';
          }).join('') +
        '</div>' +
        '<h4 style="margin:1.2rem 0 .5rem">' + tr('settings.yourOwnWords') + '</h4>' +
        '<div id="term-custom-rows">' +
          ((settingsJson('terminology').__custom || []).length ? (settingsJson('terminology').__custom || []) : [['', '']]).map(function (pair) {
            return '<div class="term-custom" style="display:flex;gap:.5rem;margin-bottom:.5rem">' +
              '<input class="input" data-custom-from maxlength="40" value="' + esc(pair[0] || '') + '" placeholder="' + tr('settings.wordAsIs') + '" style="flex:1" />' +
              '<input class="input" data-custom-to maxlength="30" value="' + esc(pair[1] || '') + '" placeholder="' + tr('settings.wordInstead') + '" style="flex:1" /></div>';
          }).join('') +
        '</div>' +
        '<div style="display:flex;gap:.6rem;margin-top:.6rem;flex-wrap:wrap">' +
        '<button class="btn" data-act="term-add-row">' + tr('settings.addAnotherWord') + '</button>' +
        '<button class="btn primary" data-act="save-terminology">' + tr('settings.saveTerminology') + '</button>' +
        '<button class="btn ghost" data-act="term-reset">' + tr('settings.resetWords') + '</button></div></div>' +
      '<div class="card"><h3 style="display:flex;align-items:center;gap:.5rem"><span style="color:var(--wa-dark)">' + I.wa + '</span> ' + tr('potential.whatsappNumber') + '</h3>' +
        '<p style="color:var(--ink-2);font-size:.9rem;margin:.5rem 0 1rem">' + tr('settings.whatsappExplain', { number: '<strong>' + tr('settings.yourNumberWord') + '</strong>' }) + '</p>' +
        '<div style="margin-bottom:.8rem"><label class="field" for="set-wa">' + tr('potential.whatsappNumber') + '</label>' +
        '<input class="input" id="set-wa" type="tel" value="' + esc(s.whatsapp_display || '') + '" placeholder="+20 100 000 0000" /></div>' +
        '<div style="margin-bottom:.8rem"><label class="field" for="set-wa-num">' + tr('settings.numberForLinks') + '</label>' +
        '<input class="input" id="set-wa-num" type="tel" value="' + esc(s.whatsapp_number || '') + '" placeholder="201000000000" /></div>' +
        '<button class="btn primary" data-act="save-wa">' + tr('settings.saveWhatsapp') + '</button></div>' +
      '<div class="card"><h3>' + tr('settings.branding') + '</h3>' +
        '<p style="color:var(--ink-2);font-size:.9rem;margin:.5rem 0 1rem">' + tr('settings.brandingHint') + '</p>' +
        '<div style="display:grid;gap:.8rem"><div><label class="field" for="set-brand">' + tr('settings.businessName') + '</label><input class="input" id="set-brand" value="' + esc(s.brand_name || '') + '" /></div>' +
        '<div><label class="field" for="set-color">' + tr('settings.primaryColor') + '</label><input class="input" id="set-color" value="' + esc(s.primary_color || '#1da463') + '" /></div>' +
        '<div><label class="field" for="set-invite">' + tr('settings.inviteLink') + '</label><input class="input" id="set-invite" value="' + esc(s.invite_link || '') + '" /></div></div>' +
        '<button class="btn" style="margin-top:1rem" data-act="save-brand">' + tr('settings.saveBranding') + '</button></div>' +
      '<div class="card"><h3>' + tr('settings.contactForms') + '</h3>' +
        '<p style="color:var(--ink-2);font-size:.9rem;margin:.5rem 0 1rem">' + tr('settings.contactHint') + '</p>' +
        '<div style="display:grid;gap:.8rem"><div><label class="field" for="set-admin-email">' + tr('settings.ownerEmail') + '</label><input class="input" id="set-admin-email" type="email" value="' + esc(s.admin_email || '') + '" /></div>' +
        '<div><label class="field" for="set-support">' + tr('settings.supportEmail') + '</label><input class="input" id="set-support" type="email" value="' + esc(s.support_email || '') + '" /></div>' +
        '<div><label class="field" for="set-welcome">' + tr('settings.welcomeFormLink') + '</label><input class="input" id="set-welcome" value="' + esc(s.welcome_form_url || '') + '" placeholder="https://forms..." /></div></div>' +
        '<button class="btn" style="margin-top:1rem" data-act="save-contact">' + tr('settings.saveContact') + '</button></div>' +
      '<div class="card"><h3>' + tr('settings.clientTemplates') + '</h3>' +
        '<p style="color:var(--ink-2);font-size:.9rem;margin:.5rem 0 .8rem">' + tr('settings.clientTemplatesHint') + '</p>' +
        ((window.CLIENT_TEMPLATES || []).length ? (window.CLIENT_TEMPLATES || []).map(function (t) {
          return '<div style="border-top:1px solid var(--line);padding:.8rem 0">' +
            '<div style="display:flex;align-items:center;gap:.6rem;flex-wrap:wrap">' +
            '<b>' + esc(t.n) + '</b><span class="badge grey">' + esc(t.pkg ? packageLabel(t.pkg) : tr('settings.anyPackage')) + '</span></div>' +
            '<div style="margin-top:.5rem;display:flex;flex-wrap:wrap;gap:.35rem 1.1rem">' + TEMPLATE_FEATURES.map(function (f) { return templateSwitch(t, f[0], f[1]); }).join('') + '</div>' +
            '<button class="btn sm" style="margin-top:.5rem" data-act="save-template" data-id="' + esc(t.id) + '">' + tr('settings.saveTemplate') + '</button>' +
            '<button class="btn sm" style="margin-top:.5rem;margin-inline-start:.4rem" data-act="rename-template" data-id="' + esc(t.id) + '">' + tr('label.rename') + '</button>' +
            '<button class="btn sm danger" style="margin-top:.5rem;margin-inline-start:.4rem" data-act="delete-template" data-id="' + esc(t.id) + '">' + tr('label.delete') + '</button></div>';
        }).join('') : '<p style="color:var(--ink-3);font-size:.88rem">' + tr('settings.noTemplates') + '</p>') +
        '<div style="border-top:1px solid var(--line);padding-top:.8rem;display:grid;gap:.6rem">' +
        '<div><label class="field" for="set-tpl-name">' + tr('settings.newTemplateName') + '</label><input class="input" id="set-tpl-name" placeholder="' + tr('settings.newTemplatePlaceholder') + '" /></div>' +
        '<div><label class="field" for="set-tpl-package">' + tr('settings.packageApplies') + '</label><input class="input" id="set-tpl-package" placeholder="' + tr('settings.packagePlaceholder') + '" /></div>' +
        '<button class="btn" data-act="add-template">' + tr('settings.addTemplate') + '</button></div></div>' +
      '<div class="card"><h3>' + tr('settings.teamAccess') + '</h3>' +
        '<p style="color:var(--ink-2);font-size:.9rem;margin:.5rem 0 .6rem">' + tr('settings.teamAccessHint') + '</p>' +
        '<div style="display:grid;gap:.35rem;margin-bottom:.8rem">' +
        (accounts.length ? accounts.map(function (a) {
          return '<div class="kv"><span>' + esc(a.email) + '</span><b>' + esc(a.role === 'admin' ? tr('settings.roleOwner') : a.role === 'coach' ? tr('settings.roleCoach') : tr('settings.roleClient')) + '</b></div>';
        }).join('') : '<p style="color:var(--ink-3);font-size:.88rem">' + tr('settings.noAccounts') + '</p>') +
        '</div>' +
        '<div style="display:grid;gap:.6rem"><div><label class="field" for="set-coach-name">' + tr('settings.addCoachLogin') + '</label><input class="input" id="set-coach-name" placeholder="' + tr('clientSettings.coachName') + '" /></div>' +
        '<div><label class="field" for="set-coach-email">' + tr('settings.coachEmail') + '</label><input class="input" id="set-coach-email" type="email" placeholder="coach@example.com" /></div>' +
        '<button class="btn" data-act="add-coach">' + tr('settings.createCoachLogin') + '</button></div></div>' +
      '<div class="card"><h3>' + tr('settings.coachesTeam') + '</h3>' +
        '<p style="color:var(--ink-2);font-size:.9rem;margin:.5rem 0 .6rem">' + tr('settings.coachesHint') + '</p>' +
        (COACH_BIOS.length ? COACH_BIOS.map(function (coach) {
          // The role is stored as the words the coach was given ('Diet + Training');
          // the badge says them in the reader's language and leaves the value alone.
          return followRow(coach.n, packageLabel(coach.role || ''), 'Completed');
        }).join('') : '<p style="color:var(--ink-3);font-size:.88rem">' + tr('settings.noCoaches') + '</p>') +
        '<button class="btn sm" style="margin-top:.7rem" data-admin="accounts">' + tr('settings.manageAccounts') + '</button>' +
      '</div>' +
      '<div class="card"><h3>' + tr('settings.notifications') + '</h3>' +
        '<p style="color:var(--ink-2);font-size:.9rem;margin:.5rem 0 .6rem">' + tr('settings.notificationsHint') + '</p>' +
        notifySwitch('subscriptionEnding', tr('settings.notifSubEnding')) +
        notifySwitch('newIssue', tr('settings.notifNewIssue')) +
        notifySwitch('inactiveMember', tr('settings.notifInactive')) +
        notifySwitch('noCheckin', tr('settings.notifNoCheckin')) +
        notifySwitch('formSubmitted', tr('settings.notifFormAnswer')) +
        '<button class="btn" style="margin-top:.8rem" data-act="save-notify">' + tr('settings.saveNotifications') + '</button>' +
      '</div>' +
      (typeof lifeSettingsCard === 'function' ? lifeSettingsCard(s) : '') +
      '</div>' +
      '</div>' +
      '<div class="card" style="margin-top:1rem" data-install-gate><h3 data-install-heading>' + tr('settings.installApp') + '</h3>' +
      '<p style="color:var(--ink-2);font-size:.9rem;margin:.5rem 0 1rem" data-install-note>' + tr('settings.installAppHint') + '</p>' +
      '<button class="btn primary" type="button" data-install><span data-install-label>' + tr('auth.installApp') + '</span></button></div>' +
      '<div class="card" style="margin-top:1rem"><h3>' + tr('settings.yourData') + '</h3>' +
      '<p style="color:var(--ink-2);font-size:.9rem;margin:.5rem 0 1rem">' + tr('settings.yourDataHint') + '</p>' +
      '<div style="display:flex;flex-wrap:wrap;gap:.6rem"><button class="btn primary" data-act="create-user">' + tr('clients.addClient') + '</button>' +
      '<button class="btn" data-act="import">' + tr('settings.importUsers') + '</button>' +
      '<button class="btn" data-admin="users">' + tr('settings.openClients') + '</button></div></div>';
    }
    // The owner's own view of the backups: the last copy, and a loud line if the
    // last run failed or nothing has run for two days.
    function backupCard() {
      var status = window.BACKUP_STATUS;
      if (!status) return '';
      var runs = status.runs || [];
      var last = runs[0] || null;
      var lastOk = runs.filter(function (r) { return r.ok; })[0] || null;
      var stale = lastOk ? (Date.now() - new Date(lastOk.taken_at).getTime()) > 48 * 3600 * 1000 : true;
      var failed = last && !last.ok;
      var tone = failed || stale ? 'border:1px solid var(--red);background:var(--red-soft)' : 'border:1px solid var(--line)';
      var line;
      if (failed) line = tr('backup.lastFailed', { error: esc(last.error || tr('settings.backupNoReason')) }) + tr('settings.backupFailedTail');
      else if (!lastOk) line = tr('backup.noneYet');
      else if (stale) line = tr('backup.stale');
      else line = tr('backup.running');
      return '<div class="card" style="margin-bottom:1rem;' + tone + '">' +
        '<div style="display:flex;justify-content:space-between;gap:.6rem;align-items:baseline;flex-wrap:wrap">' +
          '<strong>' + tr('backup.database') + '</strong>' +
          '<button class="btn sm" data-backup-now>' + tr('backup.backUpNow') + '</button></div>' +
        '<p style="font-size:.9rem;color:var(--ink-2);margin-top:.4rem">' + line + '</p>' +
        (lastOk ? '<p style="font-size:.85rem;color:var(--ink-3)">' + tr('settings.backupLastGoodCopy') + fmtDate(lastOk.taken_at) + ' · ' +
          countLabel(Number(lastOk.rows || 0), 'row') + ' ·' + ' ' + Math.round(Number(lastOk.bytes || 0) / 1024) + ' ' + tr('backup.kbDot') + ' ' +
          (Number(lastOk.parts) > 1 ? tr('settings.backupParts', { count: Number(lastOk.parts) }) : tr('settings.backupOneFile')) + ' ' + tr('backup.keptFor') + ' ' + tr('settings.backupDays', { count: Number(status.keepDays || 7) }) + '</p>' : '') +
        '</div>';
    }
