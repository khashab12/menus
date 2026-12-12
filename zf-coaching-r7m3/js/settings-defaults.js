    // The demo member account is not in USERS but can still be given a template.
    function applyTargets() {
      var targets = USERS.map(function (user) { return { n: user.n, e: user.e }; });
      targets.unshift({ n: 'Member (demo account)', e: MEMBER_EMAIL });
      return targets;
    }

    function clientsOnTemplate(tplId) {
      var isDefault = SettingsStore.defaultTemplate().id === tplId;
      return applyTargets().filter(function (client) {
        var assignedId = SettingsStore.assignedTemplateId(client.e);
        return assignedId ? assignedId === tplId : isDefault;
      }).length;
    }

    function settingsDefaults() {
      var templates = SettingsStore.templates();
      if (!SettingsStore.template(S.tplId)) S.tplId = SettingsStore.defaultTemplate().id;
      var tpl = SettingsStore.template(S.tplId);
      var defId = SettingsStore.defaultTemplate().id;

      var picker = '<div class="card"><div class="tpl-head"><h3>' + TH('defaults.listTitle') + '</h3><span class="spacer"></span>' +
        '<button class="btn primary sm" data-sa="tpl-new">' + ic('plus') + ' ' + TH('defaults.new') + '</button></div>' +
        '<p class="set-help">' + TH('defaults.help') + '</p>' +
        '<div class="tpl-list" role="tablist">' + templates.map(function (template) {
          return '<button role="tab" aria-selected="' + (template.id === tpl.id) + '" class="tpl-item' + (template.id === tpl.id ? ' on' : '') + '" data-sa="tpl-open" data-id="' + esc(template.id) + '">' +
            '<span class="tpl-name">' + esc(template.name) + (template.id === defId ? ' <span class="badge green">' + TH('common.default') + '</span>' : '') + '</span>' +
            '<span class="tpl-meta">' + esc(template.clientType || '—') + ' · ' + TH('defaults.clientsOn', { count: clientsOnTemplate(template.id) }) + '</span></button>';
        }).join('') + '</div></div>';

      var head = '<div class="card"><div class="set-fields c2">' +
          '<div><label class="field" for="tpl-name">' + TH('defaults.name') + '</label><input class="input" id="tpl-name" data-tplfield="name" value="' + esc(tpl.name) + '" /></div>' +
          '<div><label class="field" for="tpl-type">' + TH('defaults.clientType') + '</label><input class="input" id="tpl-type" data-tplfield="clientType" value="' + esc(tpl.clientType) + '" /></div></div>' +
        '<div class="btn-row">' +
          (tpl.id === defId ? '<span class="badge green">' + I.check + ' ' + TH('defaults.isDefault') + '</span>' : '<button class="btn sm" data-sa="tpl-default">' + TH('defaults.makeDefault') + '</button>') +
          '<button class="btn sm" data-sa="tpl-dup">' + TH('defaults.duplicate') + '</button>' +
          '<button class="btn sm danger" data-sa="tpl-del"' + (templates.length <= 1 ? ' disabled' : '') + '>' + TH('defaults.delete') + '</button></div></div>';

      var tabs = DEFAULT_TABS.map(function (tab) {
        var active = S.defTab === tab.id;
        return '<button role="tab" aria-selected="' + active + '" class="' + (active ? 'on' : '') + '" data-sa="deftab" data-tab="' + tab.id + '">' + TH('defaults.tab.' + tab.id) + '</button>';
      }).join('');
      var current = DEFAULT_TABS.filter(function (tab) { return tab.id === S.defTab; })[0] || DEFAULT_TABS[0];

      return picker + head +
        '<div class="tabs def-tabs" role="tablist" aria-label="' + TH('settings.defaults') + '">' + tabs + '</div>' +
        '<div role="tabpanel">' + current.render(tpl) + '</div>' +
        '<div class="section-label">' + TH('defaults.apply').toUpperCase() + '</div>' + tplApply(tpl);
    }

    // Order matches the Everfit reference video.
    var DEFAULT_TABS = [
      { id: 'units', render: function (template) { return tplUnits(template); } },
      { id: 'features', render: function (template) { return tplFeatures(template); } },
      { id: 'workout', render: function (template) { return tplWorkoutSettings(template); } },
      { id: 'customization', render: function (template) { return tplCustomization(template); } },
      { id: 'highlights', render: function (template) { return tplHighlights(template); } }
    ];

    function tplWorkoutSettings(tpl) {
      var ranges = SettingsStore.catalog().workoutRanges.map(function (range) {
        var selected = tpl.workout.range === range;
        return '<label class="radio-pill' + (selected ? ' on' : '') + '"><input type="radio" name="wrange" data-wrange="' + range + '"' + (selected ? ' checked' : '') + ' /> ' + TH('workout.range.' + range) + '</label>';
      }).join('');
      return settingsCard(TH('workout.rangeTitle'), TH('workout.rangeHelp'), '<div class="radio-row" role="radiogroup" aria-label="' + TH('workout.rangeTitle') + '">' + ranges + '</div>') +
        '<div class="card" style="margin-top:1rem">' + setRow(TH('workout.rearrange') + '<br><span class="tpl-meta">' + TH('workout.rearrangeHelp') + '</span>',
          setSwitch('tplw', 'allowRearrange', tpl.workout.allowRearrange !== false, { label: T('workout.rearrange') })) + '</div>';
    }

    function tplCustomization(tpl) {
      var eff = SettingsStore.effectiveFeatures(tpl, 'admin');
      var note = !eff[SettingsStore.ALL_FEATURES] ? 'features.allOff' : !eff['group.training'] ? 'customization.needsTraining' : '';
      return (note ? '<p class="set-help">' + TH(note) + '</p>' : '') +
        '<p class="set-help">' + TH('customization.help') + '</p>' + featureGroupCard(tpl, 'workoutCustomization');
    }

    function tplUnits(tpl) {
      var rows = SettingsStore.catalog().units.map(function (unit) {
        var pair = ['metric', 'imperial'].map(function (sys, i) {
          var unitChoice = unit.options[i], selected = tpl.units[unit.id] === unitChoice;
          var label = unit.custom ? TH('units.option.' + sys, { unit: unitChoice }) : TH(unit.termKey + '.' + sys);
          return '<label class="radio-pill' + (selected ? ' on' : '') + '"><input type="radio" name="unit-' + esc(unit.id) + '" data-unit="' + esc(unit.id) + '" value="' + esc(unitChoice) + '"' + (selected ? ' checked' : '') + ' /> ' + label + '</label>';
        }).join('');
        return setRow(TH(unit.termKey), '<span class="radio-row" role="radiogroup" aria-label="' + TH(unit.termKey) + '">' + pair + '</span>',
          { remove: unit.custom ? removeBtn('units', unit.id) : '', badge: unit.custom ? customBadge() : '' });
      }).join('');
      return settingsCard(TH('defaults.units'), TH('defaults.unitsHelp'), '<div class="unit-rows">' + rows + '</div>' +
        '<div class="add-row"><input class="input" id="unit-name" placeholder="' + TH('defaults.unitName') + '" aria-label="' + TH('defaults.unitName') + '" />' +
        '<input class="input" id="unit-metric" placeholder="' + TH('defaults.unitMetric') + '" aria-label="' + TH('defaults.unitMetric') + '" />' +
        '<input class="input" id="unit-imperial" placeholder="' + TH('defaults.unitImperial') + '" aria-label="' + TH('defaults.unitImperial') + '" />' +
        '<button class="btn sm" data-sa="unit-add">' + ic('plus') + ' ' + TH('defaults.addUnit') + '</button></div>');
    }

    function featureGroupCard(tpl, groupId) {
      var featureGroup = SettingsStore.featureGroup(groupId);
      var eff = SettingsStore.effectiveFeatures(tpl, 'admin');
      var masterOn = eff['group.' + featureGroup.id];  // False also when a required group or the all-features switch is off.
      var allOn = eff[SettingsStore.ALL_FEATURES];
      var rows = featureGroup.items.map(function (feature) {
        var parentOn = !feature.parent || tpl.toggles[feature.parent] !== false;
        var disabled = !masterOn || !parentOn;
        // With all features off rows show unchecked, but the saved value is kept for when it is turned back on.
        var checked = allOn && tpl.toggles[feature.id] !== false;
        return setRow(TH(feature.termKey), setSwitch('tpl', feature.id, checked, { disabled: disabled, label: T(feature.termKey) }), {
          child: !!feature.parent, muted: disabled,
          badge: (feature.trainerOnly ? ' <span class="badge amber">' + TH('defaults.trainerOnly') + '</span>' : '') + (feature.custom ? customBadge() : ''),
          remove: feature.custom ? removeBtn('feature:' + featureGroup.id, feature.id) : ''
        }) + (feature.settings === 'mealPlan' && eff[feature.id] ? mealPlanSettings(tpl) : '');
      }).join('');
      if (featureGroup.headless) return '<div class="card feat-card">' + rows + '</div>';
      var head = '<div class="tpl-head"><h3>' + TH(featureGroup.termKey) + '</h3><span class="spacer"></span>' +
        (featureGroup.master ? '<span class="set-help" style="margin:0">' + TH('defaults.groupAll') + '</span>' + setSwitch('tpl', 'group.' + featureGroup.id, masterOn, { disabled: !allOn, label: T(featureGroup.termKey) }) : '') + '</div>';
      return '<div class="card feat-card">' + head + rows + addItemForm('feature:' + featureGroup.id, 'defaults.itemName') + '</div>';
    }

    function tplFeatures(tpl) {
      var allOn = SettingsStore.effectiveFeatures(tpl, 'admin')[SettingsStore.ALL_FEATURES];
      var master = '<div class="card feat-all"><div class="set-row"><span class="set-label"><strong>' + TH('features.all') + '</strong><br>' +
        '<span class="tpl-meta">' + TH(allOn ? 'features.allHelp' : 'features.allOff') + '</span></span>' +
        '<span class="set-ctrl">' + setSwitch('tpl', SettingsStore.ALL_FEATURES, allOn, { label: T('features.all') }) + '</span></div></div>';
      return '<p class="set-help">' + TH('defaults.featuresHelp') + '</p>' + master + SettingsStore.catalog().featureGroups
        .filter(function (featureGroup) { return !featureGroup.tab; })
        .map(function (featureGroup) { return featureGroupCard(tpl, featureGroup.id); }).join('');
    }

    // The app has no separate recipe books, so each recipe category counts as one.
    function recipeBooks() {
      var books = {};
      RECIPES.forEach(function (recipe) { books[recipe.cat] = (books[recipe.cat] || 0) + 1; });
      return Object.keys(books).map(function (bookName) { return { name: bookName, count: books[bookName] }; });
    }

    function mealPlanSettings(tpl) {
      var mealPlan = tpl.mealPlan, cat = SettingsStore.catalog();
      var types = cat.mealPlanTypes.map(function (mealPlanType) {
        var selected = mealPlan.type === mealPlanType;
        var books = mealPlan.books[mealPlanType].length ? mealPlan.books[mealPlanType].map(function (bookName) { return '<span class="badge grey">' + esc(bookName) + '</span>'; }).join(' ') : '<span class="tpl-meta">' + TH('mealplan.noBooks') + '</span>';
        return '<div class="mp-type' + (selected ? ' on' : '') + '"><label class="mp-pick"><input type="radio" name="mptype" data-mptype="' + mealPlanType + '"' + (selected ? ' checked' : '') + ' />' +
          '<span><strong>' + TH('mealplan.type.' + mealPlanType) + '</strong><span class="tpl-meta">' + TH('mealplan.type.' + mealPlanType + '.desc') + '</span></span></label>' +
          '<div class="mp-books">' + books + '</div>' +
          '<button class="btn sm" data-sa="mp-books" data-type="' + mealPlanType + '">' + ic('plus') + ' ' + TH('mealplan.addBooks') + '</button></div>';
      }).join('');
      var displays = cat.mealPlanDisplays.map(function (display) {
        var selected = mealPlan.display === display;
        return '<label class="radio-pill' + (selected ? ' on' : '') + '"><input type="radio" name="mpdisplay" data-mpdisplay="' + display + '"' + (selected ? ' checked' : '') + ' /> ' + TH('mealplan.display.' + display) + '</label>';
      }).join('');
      return '<div class="mp-settings">' +
        '<div class="set-label-sm">' + TH('mealplan.typeTitle') + '</div><div class="mp-types" role="radiogroup" aria-label="' + TH('mealplan.typeTitle') + '">' + types + '</div>' +
        setRow(TH('mealplan.allowReplace'), setSwitch('tplmp', 'allowReplace', mealPlan.allowReplace !== false, { label: T('mealplan.allowReplace') })) +
        setRow(TH('mealplan.displayTitle'), '<span class="radio-row" role="radiogroup" aria-label="' + TH('mealplan.displayTitle') + '">' + displays + '</span>') +
        setRow(TH('mealplan.autoRegenerate') + '<br><span class="tpl-meta">' + TH('mealplan.autoRegenerateHelp') + '</span>',
          setSwitch('tplmp', 'autoRegenerate', !!mealPlan.autoRegenerate, { label: T('mealplan.autoRegenerate') })) +
      '</div>';
    }

    function openBooksModal(type) {
      var chosen = SettingsStore.template(S.tplId).mealPlan.books[type];
      openModal(modalHead(TH('mealplan.addBooks') + ' — ' + TH('mealplan.type.' + type)) +
        '<p class="set-help">' + TH('mealplan.booksHelp') + '</p>' +
        recipeBooks().map(function (book) {
          return '<label class="set-row" style="cursor:pointer"><span class="set-label">' + esc(book.name) + ' <span class="tpl-meta">· ' + TH('mealplan.recipeCount', { count: book.count }) + '</span></span>' +
            '<input type="checkbox" class="mp-book" value="' + esc(book.name) + '"' + (chosen.indexOf(book.name) > -1 ? ' checked' : '') + ' /></label>';
        }).join('') +
        '<div class="btn-row" style="margin-top:1rem"><button class="btn" data-close>' + TH('common.cancel') + '</button><button class="btn primary" id="mp-books-save">' + TH('common.save') + '</button></div>');
      document.getElementById('mp-books-save').addEventListener('click', function () {
        var picked = [].slice.call(document.querySelectorAll('.mp-book:checked')).map(function (checkbox) { return checkbox.value; });
        var stored = SettingsStore.updateTemplate(S.tplId, function (template) { template.mealPlan.books[type] = picked; });
        closeModal(); saved(stored, 'mealplan.booksSaved'); renderAdmin();
      });
    }

    function metricSample(id, tpl) {
      var imp = function (unitId) { return tpl.units[unitId] && /^(lb|in|mi)$/.test(tpl.units[unitId]); };
      var samples = {
        mealsLogged: '18', workoutsThisMonth: '12', streaks: '9 days', habitsLogged: '24',
        weight: imp('weight') ? '172.8 lb' : '78.4 kg', bodyFat: '18%', steps: '8,240', sleep: '7h 20m',
        water: '2.1 L', waist: imp('length') ? '33.1 in' : '84 cm', restingHr: '62 bpm', calories: '1,980 kcal'
      };
      return samples[id] || '—';
    }

    function tplHighlights(tpl) {
      var max = SettingsStore.MAX_HIGHLIGHTS;
      var metrics = SettingsStore.catalog().metrics;
      function chips(kind) {
        return metrics.filter(function (metric) { return (metric.kind === 'activity') === (kind === 'activity'); }).map(function (metric) {
          var pinned = tpl.highlights.indexOf(metric.id) > -1;
          return '<span class="chip-wrap"><button class="chip' + (pinned ? ' on' : '') + '" aria-pressed="' + pinned + '" data-sa="hl" data-id="' + esc(metric.id) + '">' + (pinned ? I.check + ' ' : '') + TH(metric.termKey) + '</button>' +
            (metric.custom ? removeBtn('metrics', metric.id) : '') + '</span>';
        }).join('');
      }
      var slots = [];
      for (var i = 0; i < max; i++) {
        var id = tpl.highlights[i];
        var metric = id && metrics.filter(function (candidate) { return candidate.id === id; })[0];
        slots.push(metric ? '<div class="ph-tile"><span class="ph-v">' + esc(metricSample(metric.id, tpl)) + '</span><span class="ph-l">' + TH(metric.termKey) + '</span></div>'
                     : '<div class="ph-tile empty"><span class="ph-l">' + TH('highlights.emptySlot') + '</span></div>');
      }
      var phone = '<div class="phone-frame" aria-label="' + TH('highlights.preview') + '"><div class="phone-notch"></div>' +
        '<div class="ph-top">' + TH('highlights.previewToday') + '</div><div class="ph-hello">' + TH('highlights.previewHello', { name: 'Sara' }) + '</div>' +
        '<div class="ph-grid">' + slots.join('') + '</div><div class="ph-bar"></div><div class="ph-bar short"></div></div>';
      var picker = settingsCard(TH('defaults.highlights') + ' <span class="badge grey">' + tpl.highlights.length + ' / ' + max + '</span>',
        TH('defaults.highlightsHelp', { max: max }),
        '<div class="set-label-sm">' + TH('highlights.activity') + '</div><div class="chip-row">' + chips('activity') + '</div>' +
        '<div class="set-label-sm" style="margin-top:1rem">' + TH('highlights.other') + '</div><div class="chip-row">' + chips('other') + '</div>' +
        addItemForm('metrics', 'defaults.metricName'));
      return '<div class="hl-layout">' + picker + '<div class="card hl-preview"><h3 style="margin-bottom:.8rem">' + TH('highlights.preview') + '</h3>' + phone + '</div></div>';
    }

    function tplApply(tpl) {
      var options = applyTargets().map(function (client) {
        var clientTemplate = SettingsStore.templateForClient(client.e);
        return '<option value="' + esc(client.e) + '">' + esc(client.n) + ' — ' + esc(clientTemplate.name) + '</option>';
      }).join('');
      return settingsCard(TH('defaults.apply'), TH('defaults.applyHelp'),
        '<div class="add-row"><select class="input" id="tpl-client" aria-label="' + TH('term.client') + '">' + options + '</select>' +
        '<button class="btn primary sm" data-sa="tpl-apply">' + TH('defaults.applyBtn') + '</button></div>');
    }
