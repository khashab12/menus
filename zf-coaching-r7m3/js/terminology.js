// {client} / {Client} / {CLIENT} insert term.client lower-cased, capitalised or upper-cased.
var Terminology = (function () {
  'use strict';

  var CORE_TERMS = ['term.client', 'term.clients', 'term.coach', 'term.coaches', 'term.workout', 'term.workouts',
    'term.program', 'term.programs', 'term.mealplan', 'term.mealplans', 'term.task', 'term.tasks', 'term.template', 'term.templates'];

  var DEFAULT_TERMS = {
    'term.client': 'Client', 'term.clients': 'Clients',
    'term.coach': 'Coach', 'term.coaches': 'Coaches',
    'term.workout': 'Workout', 'term.workouts': 'Workouts',
    'term.program': 'Program', 'term.programs': 'Programs',
    'term.mealplan': 'Meal plan', 'term.mealplans': 'Meal plans',
    'term.task': 'Task', 'term.tasks': 'Tasks',
    'term.template': 'Template', 'term.templates': 'Templates',

    'termgroup.term': 'Core terms', 'termgroup.nav': 'Admin navigation', 'termgroup.settings': 'Settings pages',
    'termgroup.account': 'Account details', 'termgroup.profile': 'Profile', 'termgroup.email': 'Change email', 'termgroup.password': 'Change password', 'termgroup.notif': 'Notifications', 'termgroup.defaults': 'Default settings',
    'termgroup.group': 'Feature groups', 'termgroup.feat': 'Features', 'termgroup.unit': 'Units', 'termgroup.units': 'Unit options', 'termgroup.metric': 'Metrics',
    'termgroup.share': 'Social sharing', 'termgroup.workspace': 'WorkSpace', 'termgroup.integration': 'Integration', 'termgroup.workout': '{Workout} settings', 'termgroup.customization': '{Workout} customization', 'termgroup.mealplan': '{Mealplan} settings', 'termgroup.highlights': 'Highlights', 'termgroup.features': 'All features switch', 'termgroup.error': 'Error messages', 'termgroup.client': '{Client} profile', 'termgroup.level': 'Training levels', 'termgroup.member': 'Member app',
    'termgroup.custom': 'Custom items', 'termgroup.terminology': 'User terminology page', 'termgroup.common': 'Buttons and messages', 'termgroup.termgroup': 'Terminology groups',

    'nav.overview': 'OVERVIEW', 'nav.members': 'MEMBERS', 'nav.training': 'TRAINING', 'nav.nutrition': 'NUTRITION',
    'nav.engagement': 'ENGAGEMENT', 'nav.support': 'SUPPORT & FOLLOW-UP', 'nav.system': 'SYSTEM',
    'nav.dashboard': 'Dashboard', 'nav.daily': 'Daily summary', 'nav.users': 'User Management', 'nav.openapp': 'Open the app',
    'nav.programs': '{Workout} {Programs}', 'nav.exercises': 'Exercise Library', 'nav.mealplans': '{Mealplans}', 'nav.recipes': 'Recipes',
    'nav.chat': 'Chat inbox', 'nav.followups': 'My follow-ups', 'nav.issues': 'Issue Management', 'nav.help': 'Help & explanation',
    'nav.settings': 'Settings',

    'settings.title': 'Settings',
    'settings.sub': 'Owner settings for your website. Only the admin (owner) can change these. Everything here is saved in this browser.',
    'settings.yourAccount': 'Your Account', 'settings.workspace': 'WorkSpace',
    'settings.accountDetails': 'Account Details', 'settings.notification': 'Notification', 'settings.defaults': 'Default settings',
    'settings.sharing': 'Social Sharing', 'settings.terminology': 'User Terminology', 'settings.workspaceGeneral': 'Workspace', 'settings.integration': 'Integration',

    'common.save': 'Save', 'common.saved': 'Saved.', 'common.add': 'Add', 'common.remove': 'Remove', 'common.reset': 'Reset',
    'common.on': 'On', 'common.off': 'Off', 'common.cancel': 'Cancel', 'common.create': 'Create', 'common.default': 'Default',
    'error.storageRead': 'This browser is blocking saved data (private browsing or site data turned off), so settings are on their defaults. Allow site data for this page, then reload.',
    'error.storageWrite': 'Could not save: this browser\'s storage is full or blocked. Remove the profile photo or allow site data, then try again. Changes last until you refresh.',
    'error.storageCorrupt': 'Your saved settings could not be read, so defaults are shown. Saving any change replaces the unreadable copy.',
    'error.templateMissing': 'That {template} no longer exists. Pick one from the list and try again.',
    'common.saveFailed': 'Could not save — this browser blocked storage. Changes last until you refresh.',
    'common.customTag': 'Custom',

    'profile.card': 'Profile', 'profile.help': 'Your own details as the account owner.',
    'profile.photo': 'Profile photo', 'profile.photoChoose': 'Choose photo', 'profile.photoRemove': 'Remove photo',
    'profile.photoHelp': 'JPG or PNG. It is resized and kept in this browser.', 'profile.photoSaved': 'Profile photo updated.',
    'profile.photoRemoved': 'Profile photo removed.', 'profile.photoBad': 'Choose an image file (JPG, PNG, WebP or GIF).',
    'profile.photoTooBig': 'That image is too large to keep here. Try a smaller one.',
    'profile.firstName': 'First name', 'profile.lastName': 'Last name', 'profile.birthdate': 'Birthdate',
    'profile.gender': 'Gender', 'profile.gender.male': 'Male', 'profile.gender.female': 'Female', 'profile.phone': 'Phone',
    'profile.email': 'Email', 'profile.changeEmail': 'Change Email', 'profile.changePassword': 'Change Password',
    'profile.password': 'Password',
    'profile.timezone': 'Timezone', 'profile.autoTimezone': 'Auto adjust timezone based on location',
    'profile.autoTimezoneHelp': 'Uses this device\'s timezone: {tz}.', 'profile.dateFormat': 'Date format',
    'profile.save': 'Save profile', 'profile.saved': 'Profile saved.',
    'email.title': 'Change Email', 'email.current': 'Current email: {email}', 'email.new': 'New email', 'email.confirm': 'Confirm new email',
    'email.invalid': 'Enter a valid email address.', 'email.mismatch': 'The two emails do not match.', 'email.same': 'That is already your email.',
    'email.saved': 'Email changed to {email}.',
    'password.title': 'Change Password', 'password.current': 'Current password', 'password.new': 'New password', 'password.confirm': 'Confirm new password',
    'password.rules': 'At least 8 characters, with a letter and a number.',
    'password.required': 'Fill in all three fields.', 'password.short': 'The new password must be at least 8 characters.',
    'password.weak': 'Use at least one letter and one number.', 'password.mismatch': 'The new passwords do not match.',
    'password.same': 'The new password must be different from the current one.', 'password.wrong': 'The current password is not correct.',
    'password.unavailable': 'Passwords can only be changed on a secure (https) page.', 'password.saved': 'Password changed.',
    'account.waCard': 'WhatsApp number',
    'account.waHelp': 'Every WhatsApp button across the site (member app, chat inbox, {client} contacts) opens a chat on this number.',
    'account.waField': 'Current WhatsApp number', 'account.waSave': 'Save WhatsApp number', 'account.waSaved': 'WhatsApp number updated across the whole site.',
    'account.brandCard': 'Branding', 'account.brandHelp': 'Your name and colors as {clients} see them in the app.',
    'account.businessName': 'Business name', 'account.supportEmail': 'Support email', 'account.primaryColor': 'Primary color',
    'account.brandSave': 'Save branding', 'account.brandSaved': 'Branding saved.',

    'notif.help': 'What the console flags for you automatically. Switches save as you flip them.',
    'notif.subEnding': 'Subscription ending within 7 days', 'notif.newIssue': 'New issue created',
    'notif.inactive': '{Client} inactive for 7 days', 'notif.newMessage': 'New message from a {client}',
    'notif.workoutDone': '{Client} completed a {workout}', 'notif.workoutComment': '{Client} left a {workout} comment',
    'notif.dailyEmail': 'Daily summary by email', 'notif.addLabel': 'New notification name',

    'defaults.help': 'Build one {template} per {client} type, then apply it to a {client}. {Clients} follow their {template}: edit it and every {client} on it updates. {Clients} with no {template} get the default.',
    'defaults.listTitle': '{Templates}', 'defaults.new': 'New {template}', 'defaults.duplicate': 'Duplicate', 'defaults.delete': 'Delete',
    'defaults.makeDefault': 'Make default', 'defaults.isDefault': 'Default for new {clients}',
    'defaults.name': '{Template} name', 'defaults.clientType': '{Client} type', 'defaults.clientsOn': '{count} {clients} on this {template}',
    'defaults.units': 'Units', 'defaults.unitsHelp': 'Units the {client} sees in {workouts}, metrics and the app.',
    'defaults.features': 'Features', 'defaults.featuresHelp': 'Turn each feature on or off. A disabled feature disappears from the {client}\'s app, except Macros. A group switch turns its whole group off; items keep their own setting for when you turn it back on.',
    'defaults.others': 'Others', 'defaults.highlights': 'Highlights',
    'defaults.highlightsHelp': 'Pin up to {max} metrics on the {client} home screen.', 'defaults.highlightsFull': 'You can pin up to {max} metrics. Unpin one first.',
    'defaults.apply': 'Apply to a {client}', 'defaults.applyHelp': 'Pick a {client} and apply this {template}.',
    'defaults.applyBtn': 'Apply {template}', 'defaults.applied': '{template} applied to {name}.',
    'defaults.created': '{Template} created.', 'defaults.deleted': '{Template} deleted.', 'defaults.cantDelete': 'Keep at least one {template}.',
    'defaults.confirmDelete': 'Delete this {template}? {Clients} on it move to the default.',
    'defaults.addUnit': 'Add unit', 'defaults.unitName': 'Unit name', 'defaults.unitMetric': 'Metric unit', 'defaults.unitImperial': 'US Imperial unit',
    'defaults.addItem': 'Add item', 'defaults.itemName': 'New item name', 'defaults.addMetric': 'Add metric', 'defaults.metricName': 'New metric name',
    'defaults.trainerOnly': 'Only you can view it', 'defaults.groupAll': 'Turn on or off for all',
    'defaults.newName': 'New {template}', 'defaults.copyOf': '{name} (copy)',
    'defaults.tab.units': 'Units', 'defaults.tab.features': 'Features', 'defaults.tab.workout': '{Workout} Settings',
    'defaults.tab.customization': '{Workout} Customization', 'defaults.tab.highlights': 'Highlights',
    'mealplan.typeTitle': '{Mealplan} type',
    'mealplan.type.structured': 'Structured {Mealplan}', 'mealplan.type.structured.desc': 'Assign recipes to {clients} by specific days.',
    'mealplan.type.flexible': 'Flexible {Mealplan}', 'mealplan.type.flexible.desc': 'Gives a list of recommended recipes.',
    'mealplan.type.recipesOnly': 'Recipes Only', 'mealplan.type.recipesOnly.desc': 'Provides only an on-demand Recipe Book or PDF.',
    'mealplan.addBooks': 'Add Recipe Books', 'mealplan.noBooks': 'No recipe books yet', 'mealplan.booksHelp': 'Pick the recipe books for this {mealplan} type.',
    'mealplan.recipeCount': '{count} recipes', 'mealplan.booksSaved': 'Recipe books saved.',
    'mealplan.allowReplace': 'Allow {client} to replace recipes',
    'mealplan.displayTitle': 'Display preference', 'mealplan.display.mealPlan': '{Mealplan}', 'mealplan.display.mealGuidance': 'Meal Guidance',
    'mealplan.autoRegenerate': 'Auto-regenerate {Mealplan}', 'mealplan.autoRegenerateHelp': 'Rebuild the {mealplan} from the latest Nutrition Check-In.',
    'workout.rangeTitle': 'Date range visible to {clients}', 'workout.rangeHelp': '{Clients} see their {workouts} only inside this range.',
    'workout.range.previousWeeks': 'Previous Weeks', 'workout.range.currentWeek': 'Current Week', 'workout.range.nextWeek': 'Next Week',
    'workout.range.plus2': '+2 Weeks', 'workout.range.plus3': '+3 Weeks', 'workout.range.plus4': '+4 Weeks',
    'workout.rearrange': 'Allow {clients} to rearrange {workouts}', 'workout.rearrangeHelp': 'Flexibility to move {workouts} to other days within the visible range.',
    'customization.help': 'What {clients} may change in their own {workouts}.',
    'customization.createHelp': 'From the list of exercises you specify.',
    'customization.needsTraining': 'Turn on Training in the Features tab to use these.',

    'features.all': 'All features',
    'features.allHelp': 'Turn every feature off or on in one click. Turning it back on brings back your earlier choices.',
    'features.allOff': 'All features are off: {clients} on this {template} see none of them. Turn the switch back on to restore your earlier choices.',
    'group.more': 'More', 'group.diet': 'Diet', 'group.training': 'Training', 'group.others': 'Others',
    'feat.macros': 'Macros', 'feat.mealPlan': '{Mealplan}', 'feat.foodJournal': 'Food Journal',
    'feat.workoutComments': 'Allow {client} to leave {workout} comments', 'feat.restDayMessage': 'Show rest day message',
    'feat.logActivities': 'Log Activities', 'feat.activityComments': 'Allow {client} to leave activity comments',
    'group.workoutCustomization': '{Workout} Customization',
    'feat.createWorkouts': 'Allow {clients} to create {workouts}', 'feat.addReplaceExercises': 'Allow {clients} to add or replace exercises',
    'feat.bodyMetrics': 'Body Metrics', 'feat.tasks': '{Tasks}', 'feat.messages': 'Messages', 'feat.voiceMessages': 'Allow {client} to send voice messages', 'feat.progressPhotos': 'Progress photos',
    'feat.courses': 'Courses', 'feat.documents': 'Documents',

    'feat.macros.desc': 'Daily calorie and macro targets set by your {coach}.',
    'feat.mealPlan.desc': 'Your personal {mealplan} plus the recipes behind it.',
    'feat.foodJournal.desc': 'Log what you eat, scan food and find healthier swaps.',
    'feat.workoutComments.desc': 'Leave a comment on any {workout} for your {coach}.',
    'feat.restDayMessage.desc': 'A message from your {coach} on rest days.',
    'feat.logActivities.desc': 'Log steps, runs and other activities.',
    'feat.activityComments.desc': 'Comment on the activities you log.',
    'feat.createWorkouts.desc': 'Build your own {workouts} from the exercises your {coach} allows.',
    'feat.addReplaceExercises.desc': 'Add exercises to a {workout} or swap one for another.',
    'feat.bodyMetrics.desc': 'Weight, measurements and body composition over time.',
    'feat.tasks.desc': 'Check-ins and quizzes from your {coach}.',
    'feat.messages.desc': 'Chat with your {coach} in the app.',
    'feat.progressPhotos.desc': 'Private progress photos to compare over time.',
    'feat.voiceMessages.desc': 'Send voice notes to your {coach}.',
    'feat.courses.desc': 'Courses and lessons from your {coach}.',
    'feat.custom.desc': 'Included in your plan.',

    'unit.weight.metric': 'Metric kg', 'unit.weight.imperial': 'US Imperial lb',
    'unit.distance.metric': 'Metric km', 'unit.distance.imperial': 'US Imperial mi',
    'unit.length.metric': 'Metric cm', 'unit.length.imperial': 'US Imperial in',
    'units.option.metric': 'Metric {unit}', 'units.option.imperial': 'US Imperial {unit}',
    'unit.weight': 'Weight', 'unit.length': 'Length', 'unit.distance': 'Distance',
    'metric.mealsLogged': 'Meals logged', 'metric.workoutsThisMonth': '{Workouts} logged this month',
    'metric.streaks': 'Streaks', 'metric.habitsLogged': 'Habits logged',
    'highlights.activity': 'Activity metrics', 'highlights.other': 'Other metrics',
    'highlights.preview': 'Phone preview', 'highlights.previewHello': 'Good morning, {name}', 'highlights.previewToday': 'Today',
    'highlights.emptySlot': 'Pin a metric',
    'metric.weight': 'Weight', 'metric.bodyFat': 'Body fat', 'metric.steps': 'Steps', 'metric.sleep': 'Sleep',
    'metric.water': 'Water', 'metric.waist': 'Waist', 'metric.restingHr': 'Resting heart rate', 'metric.calories': 'Calories',

    'share.help': 'What {clients} can share to social media from the app.',
    'share.workout': 'Share {workout} summaries', 'share.progressPhotos': 'Share progress photos',
    'share.milestones': 'Share milestones and streaks', 'share.branding': 'Show your branding on shared images',
    'share.message': 'Default share caption', 'share.messagePh': 'Training with {business} 💪',
    'share.messageSaved': 'Share caption saved.', 'share.addLabel': 'New sharing option',

    'terminology.help': 'Rename any label in the app. Core terms are used inside other labels, so renaming "{Client}" updates every label that says {client}. Leave a field empty to go back to the default.',
    'terminology.search': 'Search labels', 'terminology.resetAll': 'Reset all labels', 'terminology.resetDone': 'All labels are back to their defaults.',
    'terminology.default': 'Default: {value}', 'terminology.saved': 'Label updated everywhere.', 'terminology.showAll': 'All labels',

    'workspace.help': 'Workspace basics. More workspace tools come later.',
    'workspace.name': 'Workspace name', 'workspace.timezone': 'Timezone', 'workspace.dateFormat': 'Date format', 'workspace.weekStart': 'Week starts on',
    'workspace.team': '{Coaches} & team', 'workspace.teamHelp': 'The {coaches} {clients} get assigned to for follow-ups.',
    'workspace.memberName': 'Name', 'workspace.memberRole': 'Role', 'workspace.addMember': 'Add team member',
    'workspace.install': 'Install app',
    'workspace.installHelp': 'ZF Coaching can be added to the phone home screen. Opened from that icon it runs standalone, without the browser bar.',
    'workspace.installBtn': 'Add ZF Coaching to Home Screen',
    'workspace.data': 'Your data',
    'workspace.dataHelp': 'Enter your own {clients}: create them one by one or import them in bulk, then assign {workout} plans, {mealplans} and subscriptions.',
    'workspace.resetAll': 'Reset all settings', 'workspace.resetConfirm': 'Reset every setting, {template} and label to the defaults?', 'workspace.resetDone': 'All settings reset.',
    'workspace.saved': 'WorkSpace saved.',

    'integration.help': 'Apps connected to your workspace. Connecting new apps is not available yet.',
    'integration.whatsapp': 'WhatsApp', 'integration.whatsappDesc': 'Chat buttons open {number}. Change it in Account Details.',
    'integration.calendar': 'Google Calendar', 'integration.calendarDesc': 'Sync check-ins and calls to your calendar.',
    'integration.zapier': 'Zapier', 'integration.zapierDesc': 'Send new {clients} and check-ins to other apps.',
    'integration.payments': 'Online payments', 'integration.paymentsDesc': 'Take subscription payments from {clients}.',
    'integration.connected': 'Connected', 'integration.soon': 'Not available yet',

    'client.level': 'Training level', 'client.levelNone': 'Not set', 'client.levelSaved': 'Training level saved.',
    'level.A': 'A - Beginner', 'level.B': 'B - Intermediate', 'level.C': 'C - Advanced', 'level.D': 'D - Expert',

    'member.featuresTitle': 'Features', 'member.featuresSub': 'Everything included in your plan.',
    'member.featuresEmpty': 'Your {coach} has not turned on any features yet.',
    'member.pageOff': 'This page is not part of your plan. Ask your {coach} if you need it.',
    'member.highlights': 'Your highlights'
  };

  var warned = {};

  function raw(key) {
    var overrides = SettingsStore.termOverrides();
    if (Object.prototype.hasOwnProperty.call(overrides, key)) return overrides[key];
    if (Object.prototype.hasOwnProperty.call(DEFAULT_TERMS, key)) return DEFAULT_TERMS[key];
    if (!warned[key]) { warned[key] = true; AppErrors.report('termMissing', key, false); }
    return key;
  }

  function fill(label, vars, depth) {
    return String(label).replace(/\{([A-Za-z]+)\}/g, function (placeholder, name) {
      if (vars && Object.prototype.hasOwnProperty.call(vars, name)) return String(vars[name]);
      var termKey = 'term.' + name.toLowerCase();
      if (!Object.prototype.hasOwnProperty.call(DEFAULT_TERMS, termKey) || depth > 2) return placeholder;
      var termValue = fill(raw(termKey), vars, depth + 1);
      if (name === name.toUpperCase() && name.length > 1) return termValue.toUpperCase();
      if (name.charAt(0) === name.charAt(0).toUpperCase()) return termValue.charAt(0).toUpperCase() + termValue.slice(1);
      return termValue.charAt(0).toLowerCase() + termValue.slice(1);
    });
  }

  function T(key, vars) { return fill(raw(key), vars, 0); }
  function TH(key, vars) {
    return T(key, vars).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
  }

  function keys() {
    var all = Object.keys(DEFAULT_TERMS);
    Object.keys(SettingsStore.termOverrides()).forEach(function (termKey) { if (all.indexOf(termKey) < 0) all.push(termKey); });
    return all;
  }
  function defaultOf(key) { return DEFAULT_TERMS[key]; }
  function isOverridden(key) { return Object.prototype.hasOwnProperty.call(SettingsStore.termOverrides(), key); }
  function groupOf(key) { return key.split('.')[0]; }

  return { T: T, TH: TH, raw: raw, keys: keys, defaultOf: defaultOf, isOverridden: isOverridden, groupOf: groupOf, CORE_TERMS: CORE_TERMS };
})();

var T = Terminology.T;
var TH = Terminology.TH;
