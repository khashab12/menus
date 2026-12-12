// All Settings data lives in one versioned localStorage key; pages read and write it only through this module.
var SettingsStore = (function () {
  'use strict';

  var STORAGE_KEY = 'zf.settings.v1';
  var SCHEMA_VERSION = 1;
  // Everfit lets a coach pin up to 4 metrics on the client overview.
  var MAX_HIGHLIGHTS = 4;
  // Off gates every feature but leaves group and row toggles untouched, so turning it on restores them.
  var ALL_FEATURES = 'group.all';

  // A group with `tab` renders on that Default-settings tab; `requires` gates it on another group's master.
  function defaultCatalog() {
    return {
      // options[0] is the metric unit, options[1] the US Imperial one.
      units: [
        { id: 'weight', termKey: 'unit.weight', options: ['kg', 'lb'] },
        { id: 'distance', termKey: 'unit.distance', options: ['km', 'mi'] },
        { id: 'length', termKey: 'unit.length', options: ['cm', 'in'] }
      ],
      // Order follows the reference video. Macros has no pages: switched off it only hides the macro targets.
      featureGroups: [
        { id: 'training', termKey: 'group.training', master: true,
          pages: ['workout', 'programs', 'builder', 'videos'], items: [
          { id: 'workoutComments', termKey: 'feat.workoutComments' },
          { id: 'restDayMessage', termKey: 'feat.restDayMessage' },
          { id: 'logActivities', termKey: 'feat.logActivities', pages: ['activity'] },
          { id: 'activityComments', termKey: 'feat.activityComments', parent: 'logActivities' }
        ]},
        { id: 'grpTasks', termKey: 'group.more', headless: true, master: false, items: [
          { id: 'tasks', termKey: 'feat.tasks', pages: ['quizzes'] }
        ]},
        { id: 'diet', termKey: 'group.diet', master: true, pages: ['diet'], items: [
          { id: 'foodJournal', termKey: 'feat.foodJournal', pages: ['add-diet', 'scanner', 'alternatives'] },
          { id: 'macros', termKey: 'feat.macros' },
          { id: 'mealPlan', termKey: 'feat.mealPlan', pages: ['mealplans', 'recipes'], settings: 'mealPlan' }
        ]},
        { id: 'grpMessages', termKey: 'group.more', headless: true, master: false, items: [
          { id: 'messages', termKey: 'feat.messages', pages: ['messages'] },
          { id: 'voiceMessages', termKey: 'feat.voiceMessages', parent: 'messages' },
          { id: 'progressPhotos', termKey: 'feat.progressPhotos', pages: ['physique'] }
        ]},
        { id: 'others', termKey: 'group.others', master: false, items: [
          { id: 'bodyMetrics', termKey: 'feat.bodyMetrics', pages: ['weight', 'progress'] },
          { id: 'courses', termKey: 'feat.courses' },
          { id: 'documents', termKey: 'feat.documents', trainerOnly: true }
        ]},
        { id: 'workoutCustomization', termKey: 'group.workoutCustomization', master: false, tab: 'customization', requires: 'training', items: [
          { id: 'createWorkouts', termKey: 'feat.createWorkouts', pages: ['builder'] },
          { id: 'addReplaceExercises', termKey: 'feat.addReplaceExercises' }
        ]}

      ],
      metrics: [
        { id: 'mealsLogged', termKey: 'metric.mealsLogged', kind: 'activity' },
        { id: 'workoutsThisMonth', termKey: 'metric.workoutsThisMonth', kind: 'activity' },
        { id: 'streaks', termKey: 'metric.streaks', kind: 'activity' },
        { id: 'habitsLogged', termKey: 'metric.habitsLogged', kind: 'activity' },
        { id: 'weight', termKey: 'metric.weight' },
        { id: 'bodyFat', termKey: 'metric.bodyFat' },
        { id: 'steps', termKey: 'metric.steps' },
        { id: 'sleep', termKey: 'metric.sleep' },
        { id: 'water', termKey: 'metric.water' },
        { id: 'waist', termKey: 'metric.waist' },
        { id: 'restingHr', termKey: 'metric.restingHr' },
        { id: 'calories', termKey: 'metric.calories' }
      ],
      mealPlanTypes: ['structured', 'flexible', 'recipesOnly'],
      mealPlanDisplays: ['mealPlan', 'mealGuidance'],
      trainingLevels: ['A', 'B', 'C', 'D'],
      workoutRanges: ['previousWeeks', 'currentWeek', 'nextWeek', 'plus2', 'plus3', 'plus4'],
      notifications: [
        { id: 'subEnding', termKey: 'notif.subEnding' },
        { id: 'newIssue', termKey: 'notif.newIssue' },
        { id: 'inactive', termKey: 'notif.inactive' },
        { id: 'newMessage', termKey: 'notif.newMessage' },
        { id: 'workoutDone', termKey: 'notif.workoutDone' },
        { id: 'workoutComment', termKey: 'notif.workoutComment' },
        { id: 'dailyEmail', termKey: 'notif.dailyEmail' }
      ],
      sharing: [
        { id: 'shareWorkout', termKey: 'share.workout' },
        { id: 'shareProgressPhotos', termKey: 'share.progressPhotos' },
        { id: 'shareMilestones', termKey: 'share.milestones' },
        { id: 'showBranding', termKey: 'share.branding' }
      ]
    };
  }

  function defaultMealPlan() {
    return { type: 'structured', books: { structured: [], flexible: [], recipesOnly: [] }, allowReplace: true, display: 'mealPlan', autoRegenerate: false };
  }

  function blankTemplate(catalog, id, name, clientType) {
    var tpl = {
      id: id, name: name, clientType: clientType, units: {}, toggles: {},
      workout: { range: 'nextWeek', allowRearrange: true },
      mealPlan: defaultMealPlan(),
      highlights: ['weight', 'steps', 'sleep', 'water'], updatedAt: Date.now()
    };
    catalog.units.forEach(function (unit) { tpl.units[unit.id] = unit.options[0]; });
    tpl.toggles[ALL_FEATURES] = true;
    catalog.featureGroups.forEach(function (featureGroup) {
      if (featureGroup.master) tpl.toggles['group.' + featureGroup.id] = true;
      featureGroup.items.forEach(function (feature) { tpl.toggles[feature.id] = true; });
    });
    return tpl;
  }

  function defaultState() {
    var catalog = defaultCatalog();
    var general = blankTemplate(catalog, 'tpl-general', 'General coaching', 'Full coaching (training + diet)');
    general.highlights = ['workoutsThisMonth', 'mealsLogged', 'streaks', 'weight'];
    var fatLoss = blankTemplate(catalog, 'tpl-fatloss', 'Fat loss', 'Diet-focused clients');
    fatLoss.highlights = ['weight', 'bodyFat', 'waist', 'calories'];
    var training = blankTemplate(catalog, 'tpl-training', 'Training only', 'Workout plan, no diet');
    training.toggles['group.diet'] = false;
    return {
      version: SCHEMA_VERSION,
      account: {
        ownerName: 'Admin', ownerEmail: 'admin@zfcoaching.com', ownerPhone: '',
        photo: '', birthdate: '', gender: '', passwordHash: '',
        timezone: 'Africa/Cairo', autoTimezone: false, dateFormat: 'DD/MM/YYYY',
        waDisplay: '+20 100 000 0000',
        businessName: 'ZF Coaching', supportEmail: 'support@zfcoaching.com', primaryColor: '#3e6bff'
      },
      notifications: { subEnding: true, newIssue: true, inactive: true, newMessage: true, workoutDone: true, workoutComment: true, dailyEmail: false },
      sharing: { shareWorkout: true, shareProgressPhotos: false, shareMilestones: true, showBranding: true, message: '' },
      workspace: {
        name: 'ZF Coaching', timezone: 'Africa/Cairo', dateFormat: 'DD/MM/YYYY', weekStart: 'Saturday',
        team: [
          { name: 'Coach Karim', role: 'Head coach — training programs' },
          { name: 'Coach Nour', role: 'Nutrition — meal plans and diet updates' },
          { name: 'Coach Salma', role: 'Follow-ups and check-ins' }
        ]
      },
      catalog: catalog,
      templates: [general, fatLoss, training],
      defaultTemplateId: 'tpl-general',
      assignments: {},
      clients: {},
      terminology: {}
    };
  }

  var state = null;

  // Fills fields added in later releases into old saves; arrays are user-edited lists and kept as saved.
  function withDefaults(saved, defaults) {
    Object.keys(defaults).forEach(function (field) {
      if (!(field in saved)) saved[field] = defaults[field];
      else if (isPlainObject(defaults[field]) && isPlainObject(saved[field])) withDefaults(saved[field], defaults[field]);
    });
    return saved;
  }
  function isPlainObject(candidate) { return candidate && typeof candidate === 'object' && !Array.isArray(candidate); }

  // Built-in entries always come from code so re-orders and renames reach old saves; custom items are carried over.
  function normalizeCatalog(saved) {
    var fresh = defaultCatalog();
    if (!saved) return fresh;
    ['units', 'metrics', 'notifications', 'sharing'].forEach(function (listName) {
      (saved[listName] || []).forEach(function (catalogItem) { if (catalogItem.custom) fresh[listName].push(catalogItem); });
    });
    // Units are metric / US Imperial pairs: keep two options of an older custom unit, drop one with fewer.
    fresh.units = fresh.units.filter(function (unit) { return !unit.custom || (unit.options || []).length >= 2; });
    fresh.units.forEach(function (unit) { if (unit.custom) unit.options = unit.options.slice(0, 2); });
    (saved.featureGroups || []).forEach(function (featureGroup) {
      featureGroup.items.forEach(function (feature) {
        if (!feature.custom) return;
        var target = fresh.featureGroups.filter(function (f) { return f.id === featureGroup.id; })[0] ||
          fresh.featureGroups.filter(function (f) { return f.id === 'others'; })[0];
        target.items.push(feature);
      });
    });
    return fresh;
  }

  function normalizeTemplate(tpl, cat) {
    var toggles = tpl.toggles = tpl.toggles || {};
    // Earlier builds had these two rows in the Training group.
    if ('customizeWorkout' in toggles) {
      if (!('createWorkouts' in toggles)) toggles.createWorkouts = toggles.customizeWorkout;
      if (!('addReplaceExercises' in toggles)) toggles.addReplaceExercises = toggles.customizeWorkout;
    }
    if (!tpl.workout) tpl.workout = { range: 'nextWeek', allowRearrange: toggles.clientWorkoutSettings !== false };
    if (cat.workoutRanges.indexOf(tpl.workout.range) < 0) tpl.workout.range = 'nextWeek';
    var mealPlan = tpl.mealPlan = tpl.mealPlan || defaultMealPlan(), mealPlanDefaults = defaultMealPlan();
    Object.keys(mealPlanDefaults).forEach(function (field) { if (!(field in mealPlan)) mealPlan[field] = mealPlanDefaults[field]; });
    cat.mealPlanTypes.forEach(function (mealPlanType) { if (!Array.isArray(mealPlan.books[mealPlanType])) mealPlan.books[mealPlanType] = []; });
    if (cat.mealPlanTypes.indexOf(mealPlan.type) < 0) mealPlan.type = 'structured';
    if (cat.mealPlanDisplays.indexOf(mealPlan.display) < 0) mealPlan.display = 'mealPlan';
    delete toggles.customizeWorkout; delete toggles.clientWorkoutSettings;

    tpl.units = tpl.units || {};
    // An earlier build had a unit-system switch; its choice fills any missing unit, then the field is dropped.
    var fallback = tpl.unitSystem === 'imperial' ? 1 : 0;
    cat.units.forEach(function (unit) { if (unit.options.indexOf(tpl.units[unit.id]) < 0) tpl.units[unit.id] = unit.options[Math.min(fallback, unit.options.length - 1)]; });
    delete tpl.unitSystem;
    if (!(ALL_FEATURES in toggles)) toggles[ALL_FEATURES] = true;  // Saves from before the switch existed load with it on.
    cat.featureGroups.forEach(function (featureGroup) {
      if (featureGroup.master && !(('group.' + featureGroup.id) in toggles)) toggles['group.' + featureGroup.id] = true;
      featureGroup.items.forEach(function (feature) { if (!(feature.id in toggles)) toggles[feature.id] = true; });
    });
    var metricIds = cat.metrics.map(function (metric) { return metric.id; });
    tpl.highlights = (tpl.highlights || []).filter(function (metricId) { return metricIds.indexOf(metricId) > -1; }).slice(0, MAX_HIGHLIGHTS);
    return tpl;
  }

  function normalize(savedState) {
    // The old green default would clash with the dark theme; a colour the coach picked stays.
    if (savedState.account && savedState.account.primaryColor === '#1da463') savedState.account.primaryColor = '#3e6bff';
    savedState.catalog = normalizeCatalog(savedState.catalog);
    savedState.templates.forEach(function (template) { normalizeTemplate(template, savedState.catalog); });
    return savedState;
  }

  function readSaved() {
    var raw;
    try { raw = window.localStorage.getItem(STORAGE_KEY); }
    catch (error) { throw AppErrors.report('storageRead', error); }
    if (!raw) return null;
    try { return JSON.parse(raw); }
    catch (error) { throw AppErrors.report('storageCorrupt', error); }
  }

  function load() {
    var defaults = defaultState();
    try {
      var saved = readSaved();
      state = saved && saved.version === SCHEMA_VERSION ? normalize(withDefaults(saved, defaults)) : defaults;
    } catch (error) {
      if (!error.code) AppErrors.report('storageCorrupt', error);
      // The failure is reported above and shown on the Settings page; the app keeps running on defaults.
      state = defaults;
    }
    return state;
  }

  function save() {
    try { window.localStorage.setItem(STORAGE_KEY, JSON.stringify(state)); return true; }
    catch (error) { AppErrors.report('storageWrite', error); return false; }
  }

  function missingTemplate(id) {
    AppErrors.report('templateMissing', id);
    return false;
  }

  function uid(prefix) { return prefix + '-' + Date.now().toString(36) + Math.random().toString(36).slice(2, 6); }
  function clone(source) { return JSON.parse(JSON.stringify(source)); }

  function section(name) { return state[name]; }

  function setField(sectionName, key, value) {
    state[sectionName][key] = value;
    return save();
  }

  function catalog() { return state.catalog; }

  function featureGroup(groupId) {
    return state.catalog.featureGroups.filter(function (featureGroup) { return featureGroup.id === groupId; })[0] || null;
  }
  function featureDef(featureId) {
    var hit = null;
    state.catalog.featureGroups.forEach(function (featureGroup) {
      featureGroup.items.forEach(function (feature) { if (feature.id === featureId) hit = feature; });
    });
    return hit;
  }

  // listName is a catalog list name or 'feature:<groupId>'.
  function addCatalogItem(listName, label, extra) {
    var id = uid('c');
    var catalogItem = { id: id, termKey: 'custom.' + id, custom: true };
    if (extra) Object.keys(extra).forEach(function (field) { catalogItem[field] = extra[field]; });
    if (listName.indexOf('feature:') === 0) {
      var targetGroup = featureGroup(listName.slice(8));
      if (!targetGroup) return null;
      targetGroup.items.push(catalogItem);
      state.templates.forEach(function (template) { template.toggles[id] = true; });
    } else {
      state.catalog[listName].push(catalogItem);
      if (listName === 'units') state.templates.forEach(function (template) { template.units[id] = catalogItem.options[0]; });
      if (listName === 'notifications') state.notifications[id] = true;
      if (listName === 'sharing') state.sharing[id] = true;
    }
    state.terminology[catalogItem.termKey] = label;
    save();
    return catalogItem;
  }

  function removeCatalogItem(listName, itemId) {
    var catalogList = listName.indexOf('feature:') === 0 ? (featureGroup(listName.slice(8)) || { items: [] }).items : state.catalog[listName];
    var idx = -1;
    catalogList.forEach(function (catalogItem, i) { if (catalogItem.id === itemId && catalogItem.custom) idx = i; });
    if (idx < 0) return false;
    delete state.terminology[catalogList[idx].termKey];
    catalogList.splice(idx, 1);
    state.templates.forEach(function (template) {
      delete template.toggles[itemId]; delete template.units[itemId];
      template.highlights = template.highlights.filter(function (metricId) { return metricId !== itemId; });
    });
    return save();
  }

  function templates() { return state.templates; }
  function template(id) { return state.templates.filter(function (template) { return template.id === id; })[0] || null; }
  function defaultTemplate() { return template(state.defaultTemplateId) || state.templates[0]; }

  function createTemplate(name, clientType, fromId) {
    var sourceTemplate = fromId ? template(fromId) : null;
    if (fromId && !sourceTemplate) return missingTemplate(fromId) || null;
    var tpl = sourceTemplate ? clone(sourceTemplate) : blankTemplate(state.catalog, '', '', '');
    tpl.id = uid('tpl');
    tpl.name = name;
    tpl.clientType = clientType || '';
    tpl.updatedAt = Date.now();
    state.templates.push(tpl);
    save();
    return tpl;
  }

  function updateTemplate(id, mutate) {
    var tpl = template(id);
    if (!tpl) return missingTemplate(id);
    mutate(tpl);
    tpl.updatedAt = Date.now();
    return save();
  }

  function deleteTemplate(id) {
    if (!template(id)) return missingTemplate(id);
    if (state.templates.length <= 1) return false;
    state.templates = state.templates.filter(function (template) { return template.id !== id; });
    if (state.defaultTemplateId === id) state.defaultTemplateId = state.templates[0].id;
    Object.keys(state.assignments).forEach(function (email) {
      if (state.assignments[email] === id) delete state.assignments[email];
    });
    return save();
  }

  function setDefaultTemplate(id) {
    if (!template(id)) return missingTemplate(id);
    state.defaultTemplateId = id;
    return save();
  }

  function toggleHighlight(tplId, metricId) {
    var pinned = true;
    var updated = updateTemplate(tplId, function (template) {
      var i = template.highlights.indexOf(metricId);
      if (i > -1) template.highlights.splice(i, 1);
      else if (template.highlights.length < MAX_HIGHLIGHTS) template.highlights.push(metricId);
      else pinned = false;
    });
    return updated && pinned;
  }

  function applyTemplateToClient(email, tplId) {
    if (!template(tplId)) return missingTemplate(tplId);
    if (!email) return false;
    state.assignments[String(email).toLowerCase()] = tplId;
    return save();
  }
  function clientLevel(email) {
    var client = state.clients[String(email || '').toLowerCase()];
    return client && state.catalog.trainingLevels.indexOf(client.level) > -1 ? client.level : '';
  }
  function setClientLevel(email, level) {
    var key = String(email || '').toLowerCase();
    if (!key || (level && state.catalog.trainingLevels.indexOf(level) < 0)) return false;
    state.clients[key] = state.clients[key] || {};
    state.clients[key].level = level || '';
    return save();
  }

  function assignedTemplateId(email) { return state.assignments[String(email || '').toLowerCase()] || null; }

  function templateForClient(email) {
    return template(assignedTemplateId(email)) || defaultTemplate();
  }

  // Single enforcement point: trainer-only features (Documents) are always off for members.
  function effectiveFeatures(tpl, role) {
    var allOn = tpl.toggles[ALL_FEATURES] !== false;
    var effective = {};
    effective[ALL_FEATURES] = allOn;
    state.catalog.featureGroups.forEach(function (featureGroup) {
      var groupOn = allOn && (!featureGroup.master || tpl.toggles['group.' + featureGroup.id] !== false);
      if (featureGroup.requires && tpl.toggles['group.' + featureGroup.requires] === false) groupOn = false;
      effective['group.' + featureGroup.id] = groupOn;
      featureGroup.items.forEach(function (feature) {
        var enabled = groupOn && tpl.toggles[feature.id] !== false;
        if (enabled && feature.parent) enabled = tpl.toggles[feature.parent] !== false;
        if (feature.trainerOnly && role !== 'admin') enabled = false;
        effective[feature.id] = enabled;
      });
    });
    return effective;
  }

  function hiddenMemberPages(tpl) {
    var eff = effectiveFeatures(tpl, 'member');
    var hidden = {};
    state.catalog.featureGroups.forEach(function (featureGroup) {
      if (!eff['group.' + featureGroup.id]) (featureGroup.pages || []).forEach(function (pageId) { hidden[pageId] = true; });
      featureGroup.items.forEach(function (feature) { if (!eff[feature.id]) (feature.pages || []).forEach(function (pageId) { hidden[pageId] = true; }); });
    });
    return hidden;
  }

  function termOverrides() { return state.terminology; }
  function setTerm(key, value) {
    var label = String(value == null ? '' : value).trim();
    if (label) state.terminology[key] = label; else delete state.terminology[key];
    return save();
  }
  function resetTerms() {
    Object.keys(state.terminology).forEach(function (termKey) { if (termKey.indexOf('custom.') !== 0) delete state.terminology[termKey]; });
    return save();
  }

  function resetAll() {
    state = defaultState();
    return save();
  }

  load();

  return {
    MAX_HIGHLIGHTS: MAX_HIGHLIGHTS, ALL_FEATURES: ALL_FEATURES,
    load: load, save: save, resetAll: resetAll,
    section: section, setField: setField,
    catalog: catalog, featureGroup: featureGroup, featureDef: featureDef,
    addCatalogItem: addCatalogItem, removeCatalogItem: removeCatalogItem,
    templates: templates, template: template, defaultTemplate: defaultTemplate,
    createTemplate: createTemplate, updateTemplate: updateTemplate, deleteTemplate: deleteTemplate,
    setDefaultTemplate: setDefaultTemplate, toggleHighlight: toggleHighlight,
    applyTemplateToClient: applyTemplateToClient, assignedTemplateId: assignedTemplateId,
    clientLevel: clientLevel, setClientLevel: setClientLevel,
    templateForClient: templateForClient, effectiveFeatures: effectiveFeatures, hiddenMemberPages: hiddenMemberPages,
    termOverrides: termOverrides, setTerm: setTerm, resetTerms: resetTerms
  };
})();
