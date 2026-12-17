/* ================= ZF data layer: API, session, per-screen loading, saving =================
   The app renders from in-memory globals. This layer fills those globals from the
   database for the screen being opened, and writes back whatever changed. */
// The API client lives in app/api.js, loaded before this script.
;
API.init();

var ACCOUNT = null;
var SETTINGS = {};
var DASH = null;
var COUNTS = null;
var MEMBER = null;          // the signed-in member's full record (member app)
var CLIENT = null;          // the client open in the admin profile screen
var LOADING = false;
var SCREEN_SIG = {};

function apiErrorToast(err) {
  // Browse mode: a refused action is the product talking, not an error. It opens
  // the panel that says what to do about it.
  if (err && (err.code === 'browse_read_only' || err.status === 403 && /brows/i.test(String(err.message || '')))) {
    showBrowseLocked();
    return;
  }
  var message = err && err.message ? err.message : tr('installPrompt.somethingWrong');
  if (err && (err.status === 401)) { message = tr('errors.session_expired'); }
  toast(message);
}

// The panel a locked action opens while browsing a sample.
function showBrowseLocked() {
  var lang = landingLang();
  var root = document.getElementById('modal-root') || document.getElementById('toast-root');
  if (!root) return;
  var panel = document.createElement('div');
  panel.id = 'browse-locked';
  panel.setAttribute('role', 'dialog');
  panel.setAttribute('aria-modal', 'true');
  panel.setAttribute('dir', lang === 'ar' ? 'rtl' : 'ltr');
  panel.style.cssText = 'position:fixed;inset:0;z-index:10000;background:rgba(15,23,42,.45);display:flex;align-items:center;justify-content:center;padding:1.1rem';
  panel.innerHTML = '<div style="background:var(--surface);border:1px solid var(--line);border-radius:var(--radius-lg);max-width:420px;width:100%;padding:1.2rem">' +
    '<h3 style="margin:0 0 .5rem;font-size:1.1rem">' + esc(t('browse.locked.title')) + '</h3>' +
    '<p style="margin:0 0 1rem;color:var(--ink-2);font-size:.94rem">' + esc(t('browse.locked.body')) + '</p>' +
    '<div style="display:flex;gap:.6rem;flex-wrap:wrap;justify-content:flex-end">' +
      '<button data-browse-locked-cta="1" class="btn primary" style="flex:1 1 0;min-width:0">' + esc(t('browse.locked.cta')) + '</button>' +
      '<button data-browse-locked-close="1" class="btn" style="flex:1 1 0;min-width:0">' + esc(t('browse.exit')) + '</button>' +
    '</div></div>';
  document.body.appendChild(panel);
  var close = panel.querySelector('[data-browse-locked-close]');
  if (close) close.focus();
}

    // What each per-client switch is called in a sentence, and whether it shows
    // something to the client or turns a behaviour on and off.
    var CLIENT_SWITCH_LABELS = {
      allFeatures: ['All features', 'setting'],
      dietFeatures: ['All diet features', 'setting'],
      trainingFeatures: ['All training features', 'setting'],
      macros: ['Macros', 'visible'],
      mealPlan: ['Meal plan', 'visible'],
      foodJournal: ['Food journal', 'visible'],
      workoutComments: ['Workout comments', 'setting'],
      restDayMessage: ['Rest day message', 'setting'],
      logActivities: ['Activity logging', 'setting'],
      activityComments: ['Activity comments', 'setting'],
      workoutSettings: ['Client workout settings', 'setting'],
      customWorkout: ['Workout customisation', 'setting'],
      moveSessions: ['Moving his own sessions', 'setting'],
      community: ['Community access', 'setting'],
      selfBooking: ['Self-booking', 'setting'],
      courses: ['Courses', 'visible'],
      documents: ['Documents', 'visible'],
      medicalDocs: ['Medical results', 'visible'],
      extraPrivate: ['Screenshots', 'visible'],
      workoutReminders: ['Workout reminders', 'setting'],
      autoRestTimer: ['Auto-start rest timer', 'setting'],
      allowExerciseSwaps: ['Exercise swaps', 'setting'],
      showAlternates: ['Alternate exercises', 'setting'],
      teamCanView: ['Team access to this client', 'setting'],
      teamCanEdit: ['Team editing of plans', 'setting'],
      showHighlight: ['The highlight in his app', 'visible']
    };
    function clientSwitchSentence(key, isOn, name) {
      var entry = CLIENT_SWITCH_LABELS[key];
      var label = entry ? entry[0] : key.replace(/([A-Z])/g, ' $1').replace(/^./, function (c) { return c.toUpperCase(); }).trim();
      // "Exercise swaps are", "Community access is": follow the label, not a fixed verb.
      var plural = /s$/.test(label) && !/ss$/.test(label);
      var verb = entry && entry[1] === 'visible'
        ? (isOn ? (plural ? ' are now visible to ' : ' is now visible to ') : (plural ? ' are now hidden from ' : ' is now hidden from '))
        : (isOn ? (plural ? ' are now on for ' : ' is now on for ') : (plural ? ' are now off for ' : ' is now off for '));
      return label + verb + name + '.';
    }
// Copy Week / Repeat share this one clipboard, so a copy on one client can be
// pasted onto another. It lives as long as the console page does.
var CLIENT_BOOKINGS = [];
var MEAL_CLIPBOARD = null;
var TERMINOLOGY_DEFAULTS = ['Client', 'Coach', 'Diet', 'Workout', 'Program', 'Exercise', 'Session', 'Recipe'];
// The one place the time zone is decided, so the Units card and the Workspace
// summary can never disagree about it.
function workspaceTimeZone() {
  var units = settingsJson('units') || {};
  return units.timezone || (SETTINGS && SETTINGS.timezone) || 'Africa/Cairo (UTC+2)';
}
// Every word the coach renamed, with the plural following the singular.
function terminologyMap() {
  var raw = settingsJson('terminology') || {};
  var map = {};
  Object.keys(raw).forEach(function (word) {
    if (word === '__custom') return;
    var value = (raw[word] || '').trim();
    if (value && value.toLowerCase() !== word.toLowerCase()) map[word] = value;
  });
  (raw.__custom || []).forEach(function (pair) {
    if (pair && pair[0] && pair[1] && pair[0].trim() && pair[1].trim()) map[pair[0].trim()] = pair[1].trim();
  });
  return map;
}
// Swap the words in what is already on screen, text only: inputs, code and
// editable fields are left alone so nothing he typed gets rewritten.
function applyTerminology() {
  var map = terminologyMap();
  var words = Object.keys(map);
  if (!words.length) return;
  var escaped = words.sort(function (a, b) { return b.length - a.length; }).map(function (w) {
    return w.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  });
  var pattern = new RegExp('\\b(' + escaped.join('|') + ')(s?)\\b', 'gi');
  var walker = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT, {
    acceptNode: function (node) {
      var parent = node.parentElement;
      if (!parent) return NodeFilter.FILTER_REJECT;
      var tag = parent.tagName;
      if (tag === 'SCRIPT' || tag === 'STYLE' || tag === 'INPUT' || tag === 'TEXTAREA' || parent.isContentEditable) return NodeFilter.FILTER_REJECT;
      return NodeFilter.FILTER_ACCEPT;
    }
  });
  var nodes = [], node;
  while ((node = walker.nextNode())) nodes.push(node);
  // every word this map introduces, so only those can be collapsed
  var produced = {};
  Object.keys(map).forEach(function (key) {
    map[key].split(/\s+/).forEach(function (part) { if (part) produced[part.toLowerCase()] = true; });
  });
  nodes.forEach(function (textNode) {
    var before = textNode.nodeValue;
    var after = before.replace(pattern, function (match, word, plural) {
      // keep the case the sentence had: "clients" stays lowercase, "CLIENT" stays caps
      var replacement = null;
      Object.keys(map).forEach(function (key) { if (key.toLowerCase() === word.toLowerCase()) replacement = map[key]; });
      if (replacement === null) return match;
      // a plural only where the replacement does not already end in s
      var out = replacement + (plural && !/s$/i.test(replacement) ? 's' : '');
      if (match === match.toUpperCase() && match.length > 1) return out.toUpperCase();
      if (match[0] === match[0].toLowerCase()) return out.charAt(0).toLowerCase() + out.slice(1);
      return out;
    });
    // a replacement can double a word the sentence already had ("Weekly Weekly
    // review"); collapse that, and only for words this map produced, so nothing
    // the coach wrote himself is touched.
    after = after.replace(/\b([\w'-]+)(\s+)\1\b/gi, function (match, word) {
      return produced[word.toLowerCase()] ? word : match;
    });
    if (after !== before) textNode.nodeValue = after;
  });
  // A word the swap produced can double one that ends the previous piece of
  // text ("Weekly" + "Check-in" in its own element). Collapse it across that
  // boundary, but only for words this map introduced.
  nodes.forEach(function (textNode, index) {
    var next = nodes[index + 1];
    if (!next) return;
    var tail = (textNode.nodeValue.match(/([\w'-]+)\s*$/) || [])[1];
    var headMatch = next.nodeValue.match(/^\s*([\w'-]+)/);
    if (!tail || !headMatch) return;
    if (headMatch[1].toLowerCase() !== tail.toLowerCase()) return;
    if (!produced[tail.toLowerCase()]) return;
    next.nodeValue = next.nodeValue.replace(/^\s*[\w'-]+/, '');
  });
}

// The page speaks Arabic, so the document itself has to say so: dir drives the
// sidebar side, the toolbars and the text alignment. One function owns it, so a
// language change never leaves the words and the layout pointing different ways.
function applyLanguageDirection() {
  // One owner of the language (i18n/t.js). ZF_LANG stays as the older name other
  // code may still read, but it is no longer the source of truth.
  var lang = (typeof window.lang === 'function') ? window.lang() : (window.ZF_LANG || 'ar');
  var dir = lang === 'ar' ? 'rtl' : 'ltr';
  document.documentElement.lang = lang;
  document.documentElement.dir = dir;
  var app = document.getElementById('app');
  if (app) app.setAttribute('dir', dir);
}

applyLanguageDirection();
function applySettings(settings) {
  SETTINGS = settings || {};
  if (typeof readPaymentSetup === 'function') readPaymentSetup();
  if (SETTINGS.whatsapp_number) S.waNumber = SETTINGS.whatsapp_number;
  if (SETTINGS.whatsapp_display) S.waDisplay = SETTINGS.whatsapp_display;
  if (SETTINGS.brand_name) S.brandName = SETTINGS.brand_name;
  COACH.name = SETTINGS.brand_name || 'ZF Coaching';
  COACH.email = SETTINGS.admin_email || '';
}

/* ---------------------------------------------------------------- saving */
var TRACK = {};

function rowSignature(row) {
  var copy = {};
  for (var key in row) {
    if (key === 'id' || key === 'left' || key === 'when') continue;
    copy[key] = row[key];
  }
  return JSON.stringify(copy);
}

function indexRows(rows) {
  var index = {};
  (rows || []).forEach(function (row) { if (row && row.id) index[row.id] = rowSignature(row); });
  return index;
}

function trackClients(rows) {
  var snapshot = {};
  (rows || []).forEach(function (row) { if (row && row.id) snapshot[row.id] = baseMemberBody(row); });
  TRACK['@clients'] = { type: 'clients', rows: rows, snapshot: snapshot };
}

function trackCollection(name, rows) {
  TRACK[name] = { type: 'collection', name: name, rows: rows, snapshot: indexRows(rows) };
}

var MEMBER_NESTED = [
  { key: 'goals', api: 'goals' },
  { key: 'metrics', api: 'metrics' },
  { key: 'assignedTasks', api: 'tasks' },
  { key: 'progressPhotos', api: 'photos' },
  { key: 'foodJournal', api: 'foodLog' },
  { key: 'workoutCalendar', api: 'workoutCalendar' },
  { key: 'workoutHistory', api: 'workoutHistory' },
  { key: 'documents', api: 'documents' },
  { key: 'medicalResults', api: 'medical-results' },
  { key: 'screenshots', api: 'screenshots' },
  { key: 'messages', api: 'messages' },
  { key: 'weightLog', api: 'weight', path: ['tracking', 'weightLog'] },
  { key: 'waterLog', api: 'water', path: ['tracking', 'waterLog'] },
  { key: 'sleepLog', api: 'sleep', path: ['tracking', 'sleepLog'] },
  { key: 'activityLog', api: 'activity', path: ['tracking', 'activityLog'] },
  { key: 'measurements', api: 'measurements', path: ['tracking', 'measurements'] },
  { key: 'testResults', api: 'testResults', path: ['tracking', 'testResults'] },
  { key: 'foodAlternatives', api: 'alternatives', path: ['tracking', 'foodAlternatives'] },
  // A weekly check-in is a record, not a line on the page: without this the
  // client's answers were never sent anywhere and were gone on the next load.
  { key: 'checkins', api: 'checkins', path: ['forms', 'checkins'] }
];

function nestedList(member, def) {
  var source = member;
  var path = def.path || [def.key];
  for (var i = 0; i < path.length; i++) {
    if (!source) return [];
    source = source[path[i]];
  }
  return Array.isArray(source) ? source : [];
}

function mealOptionList(member) {
  var out = [];
  var slots = member.mealOptions || {};
  Object.keys(slots).forEach(function (slot) {
    (slots[slot] || []).forEach(function (option) {
      var copy = {};
      for (var key in option) copy[key] = option[key];
      copy.slot = slot;
      out.push(copy);
    });
  });
  return out;
}

function memberBaseSignature(member) {
  return JSON.stringify(baseMemberBody(member));
}

function snapshotMember(member) {
  var snapshot = { base: baseMemberBody(member), nested: {}, mealOptions: indexRows(mealOptionList(member)) };
  MEMBER_NESTED.forEach(function (def) { snapshot.nested[def.api] = indexRows(nestedList(member, def)); });
  return snapshot;
}


// Fill every structure the app expects with empty values, so the app's own
// normalizer does not invent sample data for a real client.
function prepareMember(member) {
  if (!member) return member;
  member.forms = member.forms || { welcome: 'Not sent', initial: 'Pending', checkin: null, checkins: [], initialAnswers: null };
  member.forms.checkins = member.forms.checkins || [];
  member.documents = member.documents || [];
  member.goals = member.goals || [];
  member.countdowns = member.countdowns || [];
  member.metrics = member.metrics || [];
  member.assignedTasks = member.assignedTasks || [];
  member.foodJournal = member.foodJournal || [];
  member.progressPhotos = member.progressPhotos || [];
  member.workoutCalendar = member.workoutCalendar || [];
  member.workoutHistory = member.workoutHistory || [];
  member.mealOptions = member.mealOptions || { Breakfast: [], Lunch: [], Dinner: [], Snack: [] };
  member.messages = member.messages || [];
  member.groups = member.groups || [];
  ensureTracking(member);
  if (member.macroTargets && typeof member.macroTargets === 'object' && !Object.keys(member.macroTargets).length) {
    member.macroTargets = { kcal: 0, p: 0, c: 0, f: 0 };
  }
  return member;
}

function trackMember(member, scope) {
  prepareMember(member);
  TRACK['@member'] = { type: 'member', member: member, scope: scope || 'client', snapshot: snapshotMember(member) };
}

function baseMemberBody(member) {
  var body = {};
  ['n', 'e', 'ph', 'sub', 'subEnd', 'paid', 'cat', 'coach', 'coachId', 'medical', 'note', 'photo', 'call', 'quiz',
    'wo', 'diet', 'color', 'archived', 'joinedDate', 'groups', 'clientSettings', 'macroTargets', 'tracking',
    'copiedMealWeek', 'lw', 'ld', 'quizDate', 'forms'].forEach(function (key) {
    if (member[key] !== undefined) body[key] = member[key];
  });
  if (body.forms) { body.forms = { welcome: body.forms.welcome, initial: body.forms.initial, initialAnswers: body.forms.initialAnswers, welcomeDoneAt: body.forms.welcomeDoneAt, welcomeSentAt: body.forms.welcomeSentAt }; }
  if (body.tracking) {
    body.tracking = {};
    var skip = { weightLog: 1, waterLog: 1, sleepLog: 1, activityLog: 1, measurements: 1, testResults: 1, foodAlternatives: 1 };
    for (var key in member.tracking) { if (!skip[key]) body.tracking[key] = member.tracking[key]; }
  }
  return body;
}

var flushRunning = false;
var flushAgain = false;

// A sample visitor reads and never writes. Every write from a browse session is
// refused by the server, and the browser prints a refused request in the console
// even when the app handles the answer, so the request is not sent at all.
function inBrowseMode() {
  try { return localStorage.getItem(BROWSE_KEY) === '1'; } catch (err) { return false; }
}

// A screen that changed a list the server owns says so here. Without it the row
// was on the screen, the toast said saved, and nothing had been sent.
function persistLocalChange() {
  try { flushChanges(); } catch (err) { /* the next edit tries again */ }
}

// Archiving is one field, and the row it was tapped on is not always the record
// the screen has open, so it goes to the server on its own instead of riding a
// flush that may not be tracking this client.
// One shape for creating a client, so the three ways a client arrives (the form,
// the importer, a lead joining the board) all reach the database the same way.
function clientCreateBody(member) {
  return {
    n: member.n, e: member.e, ph: member.ph, sub: member.sub,
    subEnd: member.subEnd, cat: member.cat, coach: member.coach,
    groups: member.groups, medical: member.medical, lw: member.lw, ld: member.ld
  };
}

// A client that exists only on the page is gone on the next load. Anything the
// screens add without an id goes to the server here, and gets the id back.
function pushUnsyncedClientsToServer() {
  if (inBrowseMode()) return Promise.resolve();
  var waiting = USERS.filter(function (member) { return member && !member.id && member.n; });
  return Promise.all(waiting.map(function (member) {
    return API.post('/api/clients', clientCreateBody(member)).then(function (saved) {
      if (saved && saved.id) member.id = saved.id;
      if (saved && saved.code) member.code = saved.code;
    }).catch(apiErrorToast);
  }));
}

function persistMemberFlag(member, patch) {
  if (!member || !member.id || inBrowseMode()) return Promise.resolve();
  return API.patch('/api/clients/' + member.id, patch).catch(apiErrorToast);
}

function flushChanges() {
  if (inBrowseMode()) return Promise.resolve();
  if (flushRunning) { flushAgain = true; return Promise.resolve(); }
  var work = [];
  Object.keys(TRACK).forEach(function (name) {
    var track = TRACK[name];
    if (track.type === 'collection') work.push(syncCollection(track));
    else if (track.type === 'member') work.push(syncMember(track));
    else if (track.type === 'clients') work.push(syncClients(track));
  });
  if (!work.length) return Promise.resolve();
  flushRunning = true;
  return Promise.all(work.map(function (promise) { return promise.catch(function (err) { apiErrorToast(err); }); }))
    .then(function () {
      flushRunning = false;
      if (flushAgain) { flushAgain = false; return flushChanges(); }
    });
}

function syncCollection(track) {
  var rows = track.rows || [];
  var seen = {};
  var chain = Promise.resolve();
  rows.forEach(function (row) {
    if (!row) return;
    var signature = rowSignature(row);
    if (!row.id) {
      chain = chain.then(function () {
        return API.post('/api/r/' + track.name, row).then(function (saved) {
          row.id = saved.id;
          track.snapshot[saved.id] = rowSignature(saved);
        });
      });
    } else {
      seen[row.id] = true;
      if (track.snapshot[row.id] !== signature) {
        chain = chain.then(function () {
          return API.patch('/api/r/' + track.name + '/' + row.id, row).then(function (saved) {
            track.snapshot[row.id] = rowSignature(saved);
          });
        });
      }
    }
  });
  Object.keys(track.snapshot).forEach(function (id) {
    if (seen[id] || rows.some(function (row) { return row && row.id === id; })) return;
    chain = chain.then(function () { return API.del('/api/r/' + track.name + '/' + id); }).then(function () { delete track.snapshot[id]; });
  });
  return chain;
}

// Only the fields whose value actually changed go over the wire. A save that
// carried the whole record was how one coach's edit erased another's.
var MERGED_KEYS = { clientSettings: 1, macroTargets: 1, forms: 1 };

function memberFieldDelta(member, prev) {
  var body = baseMemberBody(member);
  if (!prev || typeof prev === 'string') return body;
  var delta = {};
  Object.keys(body).forEach(function (key) {
    var now = JSON.stringify(body[key]);
    if (now === JSON.stringify(prev[key])) return;
    if (MERGED_KEYS[key] && body[key] && typeof body[key] === 'object' && prev[key] && typeof prev[key] === 'object') {
      var part = {};
      var any = false;
      Object.keys(body[key]).forEach(function (sub) {
        if (JSON.stringify(body[key][sub]) !== JSON.stringify(prev[key][sub])) { part[sub] = body[key][sub]; any = true; }
      });
      if (any) delta[key] = part;
      return;
    }
    delta[key] = body[key];
  });
  return delta;
}

var MEMBER_CONFLICTS = {};
// The coach reads these under stress, so they are named the way his screen names
// them, never by the column or key they are stored under.
function renderConflictBanner() {
  var host = document.getElementById('conflict-root');
  if (!host) { host = document.createElement('div'); host.id = 'conflict-root'; document.body.appendChild(host); }
  var ids = Object.keys(MEMBER_CONFLICTS);
  if (!ids.length) { host.innerHTML = ''; return; }
  var id = ids[0];
  var entry = MEMBER_CONFLICTS[id];
  host.innerHTML = '<div class="conflict-banner" role="alert">' +
    '<div class="cb-title">' + esc(tr('conflict.title', { name: entry.name })) + '</div>' +
    '<div class="cb-body">' + esc(tr('conflict.body')) + '</div>' +
    '<div class="cb-actions"><button class="btn btn-primary" data-conflict-save="' + esc(id) + '">' + tr('conflict.saveMine') + '</button>' +
    '<button class="btn" data-conflict-theirs="' + esc(id) + '">' + tr('conflict.useTheirs') + '</button></div></div>';
  placeConflictBanner();
}

// The banner takes its own strip at the top and the page starts below it, so it
// never sits over the app bar or over whatever the coach was reading.
function placeConflictBanner() {
  var banner = document.querySelector('.conflict-banner');
  if (!banner) {
    document.body.style.paddingTop = '';
    return;
  }
  banner.style.top = 'calc(8px + env(safe-area-inset-top, 0px))';
  banner.style.maxHeight = '45dvh';
  banner.style.overflowY = 'auto';
  var height = banner.offsetHeight;
  document.body.style.paddingTop = (height + 24) + 'px';
}

window.addEventListener('resize', function () { placeConflictBanner(); });

// Which fields the other person actually changed, comparing the version the
// coach read with the version the server holds now.
function changedSince(prev, freshBody) {
  var out = {};
  var keys = {};
  Object.keys(freshBody || {}).forEach(function (k) { keys[k] = 1; });
  Object.keys(prev || {}).forEach(function (k) { keys[k] = 1; });
  Object.keys(keys).forEach(function (key) {
    if (JSON.stringify((prev || {})[key]) === JSON.stringify((freshBody || {})[key])) return;
    if (MERGED_KEYS[key] && prev && prev[key] && typeof prev[key] === 'object' && freshBody[key] && typeof freshBody[key] === 'object') {
      Object.keys(freshBody[key]).forEach(function (sub) {
        if (JSON.stringify(prev[key][sub]) !== JSON.stringify(freshBody[key][sub])) out[key + '.' + sub] = 1;
      });
      Object.keys(prev[key]).forEach(function (sub) {
        if (!(sub in freshBody[key])) out[key + '.' + sub] = 1;
      });
      return;
    }
    out[key] = 1;
  });
  return out;
}

function sentFieldPaths(sent) {
  var out = {};
  Object.keys(sent).forEach(function (key) {
    if (key === 'version') return;
    if (MERGED_KEYS[key] && sent[key] && typeof sent[key] === 'object') {
      Object.keys(sent[key]).forEach(function (sub) { out[key + '.' + sub] = 1; });
      return;
    }
    out[key] = 1;
  });
  return out;
}

// Returns 'retry' when the other person's save touched nothing this coach is
// writing, so the two edits can both land without either one being overwritten.
function noteMemberConflict(member, sent, prev, err, force) {
  var payload = (err && err.payload) || {};
  var fresh = payload.member || null;
  if (fresh && fresh.version != null) member.version = fresh.version;
  var freshBody = fresh ? baseMemberBody(fresh) : {};
  var theirs = changedSince(prev, freshBody);
  var mine = sentFieldPaths(sent);
  var overlap = Object.keys(mine).filter(function (key) { return theirs[key]; });
  // Retrying only makes sense when the other save touched something else. If the
  // retries run out, the coach is told anyway: a refusal that says nothing is
  // the same silence that lost his work in the first place.
  if (!overlap.length && fresh && !force) return 'retry';
  var fields = Object.keys(mine).map(function (path) { return path.split('.')[0]; });
  var unique = [];
  fields.forEach(function (key) { if (unique.indexOf(key) < 0) unique.push(key); });
  MEMBER_CONFLICTS[member.id] = { name: member.n || 'this client', fields: unique, fresh: freshBody, at: Date.now() };
  renderConflictBanner();
  return 'conflict';
}

function resolveConflict(id, mode) {
  var entry = MEMBER_CONFLICTS[id];
  if (!entry) return;
  var member = null;
  var track = TRACK['@clients'];
  if (track && track.rows) track.rows.forEach(function (row) { if (row && row.id === id) member = row; });
  delete MEMBER_CONFLICTS[id];
  if (member) {
    if (mode === 'theirs' && entry.fresh) {
      Object.keys(entry.fresh).forEach(function (key) { member[key] = entry.fresh[key]; });
      if (track) track.snapshot[id] = entry.fresh;
    } else if (track) {
      // Keep his values; the version is already the fresh one, so the retry is a
      // real save. If someone saves again first, he is told again.
      track.snapshot[id] = null;
    }
  }
  renderConflictBanner();
  if (typeof refreshScreen === 'function') refreshScreen();
  if (mode !== 'theirs') flushChanges();
}

// The invite path, one step at a time: the code is checked first, and the
// password fields do not exist until it is known to work. Every message sits
// under the field it is about, and the same words read in Arabic and English.
document.addEventListener('click', function (event) {
  var check = event.target.closest ? event.target.closest('#invite-check') : null;
  var create = event.target.closest ? event.target.closest('#invite-create') : null;
  var change = event.target.closest ? event.target.closest('#invite-change-email') : null;
  if (!check && !create && !change) return;
  event.preventDefault();
  function note(id, text) {
    var el = document.getElementById(id);
    if (!el) return;
    el.textContent = text || '';
    el.style.display = text ? 'block' : 'none';
  }
  function step(n) {
    var one = document.getElementById('invite-step1');
    var two = document.getElementById('invite-step2');
    if (one) one.style.display = n === 1 ? 'block' : 'none';
    if (two) two.style.display = n === 2 ? 'block' : 'none';
  }
  var emailBox = document.getElementById('login-email');
  var codeBox = document.getElementById('login-code');
  var address = emailBox ? String(emailBox.value || '').trim().toLowerCase() : '';
  var code = codeBox ? String(codeBox.value || '').trim() : '';
  if (change) {
    step(1);
    note('invite-code-error', '');
    note('invite-pass-error', '');
    return;
  }
  note('invite-email-error', '');
  note('invite-code-error', '');
  note('invite-pass-error', '');
  if (!address) { note('invite-email-error', tr('invite.errEmail')); return; }
  if (!code) { note('invite-code-error', tr('invite.errCode')); return; }
  if (check) {
    check.disabled = true;
    API.post('/api/auth/check-invite', { email: address, code: code }).then(function () {
      check.disabled = false;
      step(2);
      var pass = document.getElementById('login-pass');
      if (pass) pass.focus();
    }, function (err) {
      check.disabled = false;
      var text = String((err && err.message) || '');
      if (/expired/i.test(text)) { note('invite-code-error', tr('invite.errExpired')); return; }
      if (/no account/i.test(text)) { note('invite-email-error', tr('invite.errNotFound')); return; }
      if (err && err.status === 401) { note('invite-code-error', tr('invite.errCodeWrong')); return; }
      note('invite-code-error', tr('invite.errCheck'));
    });
    return;
  }
  var passBox = document.getElementById('login-pass');
  var passBox2 = document.getElementById('login-pass2');
  var password = passBox ? String(passBox.value || '') : '';
  var repeat = passBox2 ? String(passBox2.value || '') : '';
  if (password.length < 8) { note('invite-pass-error', tr('invite.errShort')); return; }
  if (password !== repeat) { note('invite-pass-error', tr('invite.errMismatch')); return; }
  create.disabled = true;
  API.post('/api/auth/activate', { email: address, code: code, password: password }).then(function (payload) {
    create.disabled = false;
    return startSession(payload);
  }, function (err) {
    create.disabled = false;
    note('invite-pass-error', (err && err.message) || tr('invite.errCheck'));
  });
});

// Password reset without email: the coach issues a one-time code, the client
// redeems it here.
document.addEventListener('click', function (event) {
  var forgot = event.target.closest ? event.target.closest('#login-forgot') : null;
  if (forgot) {
    event.preventDefault();
    var panel = document.getElementById('login-reset');
    if (panel) panel.style.display = panel.style.display === 'none' ? 'block' : 'none';
    return;
  }
  // Step one: ask for a code. The answer is the same for every address, and the
  // second step appears only after this one has been sent.
  var resetSend = event.target.closest ? event.target.closest('#reset-send') : null;
  var resetResend = event.target.closest ? event.target.closest('#reset-resend') : null;
  var resetChange = event.target.closest ? event.target.closest('#reset-change-email') : null;
  function resetError(id, text) {
    var el = document.getElementById(id);
    if (!el) return;
    el.textContent = text || '';
    el.style.display = text ? 'block' : 'none';
  }
  function resetShowStep(step) {
    var one = document.getElementById('reset-step1');
    var two = document.getElementById('reset-step2');
    if (one) one.style.display = step === 1 ? 'block' : 'none';
    if (two) two.style.display = step === 2 ? 'block' : 'none';
  }
  function resetCountdown(seconds) {
    var line = document.getElementById('reset-wait');
    var again = document.getElementById('reset-resend');
    var left = seconds;
    if (again) again.disabled = true;
    if (line) { line.style.display = 'block'; line.textContent = tr('reset.wait', { seconds: left }); }
    var tick = setInterval(function () {
      left -= 1;
      if (left <= 0) {
        clearInterval(tick);
        if (again) again.disabled = false;
        if (line) { line.style.display = 'none'; line.textContent = ''; }
        return;
      }
      if (line) line.textContent = tr('reset.wait', { seconds: left });
    }, 1000);
  }
  function resetAskCode(button) {
    var emailBox = document.getElementById('reset-email') || document.getElementById('login-email');
    var address2 = emailBox ? String(emailBox.value || '').trim().toLowerCase() : '';
    resetError('reset-email-error', '');
    if (!address2) { resetError('reset-email-error', tr('reset.errEmail')); return; }
    if (button) button.disabled = true;
    API.post('/api/auth/request-reset', { email: address2 }).then(function () {
      if (button) button.disabled = false;
      resetShowStep(2);
      resetCountdown(60);
      var code = document.getElementById('reset-code');
      if (code) code.focus();
    }, function (err) {
      if (button) button.disabled = false;
      if (err && err.code === 'mail_not_configured') {
        resetError('reset-email-error', tr('reset.errMailOff'));
        return;
      }
      resetError('reset-email-error', tr('reset.errSend'));
    });
  }
  if (resetSend || resetResend) { event.preventDefault(); resetAskCode(resetSend || resetResend); return; }
  if (resetChange) {
    event.preventDefault();
    resetShowStep(1);
    resetError('reset-code-error', '');
    resetError('reset-pass-error', '');
    return;
  }
  var resetSubmit = event.target.closest ? event.target.closest('#reset-submit') : null;
  if (resetSubmit) {
    event.preventDefault();
    var addressBox = document.getElementById('reset-email') || document.getElementById('login-email');
    var codeBox = document.getElementById('reset-code');
    var newBox = document.getElementById('reset-new');
    var newBox2 = document.getElementById('reset-new2');
    var address = addressBox ? String(addressBox.value || '').trim() : '';
    var code = codeBox ? String(codeBox.value || '').trim() : '';
    var next = newBox ? String(newBox.value || '') : '';
    var again = newBox2 ? String(newBox2.value || '') : '';
    resetError('reset-code-error', '');
    resetError('reset-pass-error', '');
    if (!code) { resetError('reset-code-error', tr('reset.errCodeEmpty')); return; }
    if (next.length < 8) { resetError('reset-pass-error', tr('reset.errPasswordShort')); return; }
    if (next !== again) { resetError('reset-pass-error', tr('reset.errMismatch')); return; }
    resetSubmit.disabled = true;
    API.post('/api/auth/reset', { email: address, code: code, password: next }).then(function () {
      resetSubmit.disabled = false;
      toast(tr('reset.done'));
      var pass = document.getElementById('login-pass');
      if (pass) { pass.value = next; pass.focus(); }
      var box = document.getElementById('login-reset');
      if (box) box.style.display = 'none';
      resetShowStep(1);
    }, function (err) {
      resetSubmit.disabled = false;
      if (err && (err.code === 'bad_code' || err.code === 'code_invalid' || err.status === 401)) {
        resetError('reset-code-error', tr('reset.errCodeWrong'));
        return;
      }
      if (err && (err.code === 'code_expired' || /expired/i.test(String(err.message || '')))) {
        resetError('reset-code-error', tr('reset.errCodeExpired'));
        return;
      }
      resetError('reset-code-error', tr('reset.errGeneric'));
    });
  }
  var openTools = event.target.closest ? event.target.closest('[data-act="open-tools"]') : null;
  if (openTools) {
    event.preventDefault();
    S.toolClientId = openTools.getAttribute('data-id');
    goAdmin('tools');
    return;
  }
  var lockedClose = event.target.closest ? event.target.closest('[data-browse-locked-close]') : null;
  if (lockedClose) {
    event.preventDefault();
    var panel = document.getElementById('browse-locked');
    if (panel) panel.remove();
    return;
  }
  var lockedCta = event.target.closest ? event.target.closest('[data-browse-locked-cta]') : null;
  if (lockedCta) {
    event.preventDefault();
    var panel2 = document.getElementById('browse-locked');
    if (panel2) panel2.remove();
    API.save('');
    try { localStorage.removeItem(BROWSE_KEY); } catch (err) { /* nothing stored */ }
    renderLogin();
    return;
  }
  var landingAct = event.target.closest ? event.target.closest('[data-landing-act]') : null;
  if (landingAct) {
    event.preventDefault();
    var act = landingAct.getAttribute('data-landing-act');
    if (act === 'browse') { enterBrowse(); return; }
    // "Start now" opens the create-account form. LOGIN_MODE lives for the whole
    // page, so it is set here rather than assumed from whatever ran before.
    LOGIN_MODE = 'signup';
    renderLogin();
    return;
  }
  var landingLangBtn = event.target.closest ? event.target.closest('[data-landing-lang]') : null;
  if (landingLangBtn) {
    event.preventDefault();
    setLandingLang(landingLangBtn.getAttribute('data-landing-lang'));
    return;
  }
  var browseExit = event.target.closest ? event.target.closest('[data-browse-exit]') : null;
  if (browseExit) {
    event.preventDefault();
    API.save('');
    try { localStorage.removeItem(BROWSE_KEY); } catch (err) { /* nothing stored */ }
    window.location.reload();
    return;
  }
  var openGroup = event.target.closest ? event.target.closest('[data-act="open-group"]') : null;
  if (openGroup) {
    event.preventDefault();
    S.userFilter = openGroup.getAttribute('data-filter');
    window.goAdmin('users');
    return;
  }
  var review = event.target.closest ? event.target.closest('[data-checkin-review]') : null;
  if (review) {
    event.preventDefault();
    var checkinId = review.getAttribute('data-checkin-review');
    review.disabled = true;
    API.patch('/api/checkins/' + encodeURIComponent(checkinId) + '/review', {
      status: review.getAttribute('data-status'),
      adjustment: review.getAttribute('data-adjust') || '',
      version: Number(review.getAttribute('data-version')),
    }).then(function () {
      return API.get('/api/checkins/follow-up').then(function (data) { window.FOLLOW_UP = data; });
    }).then(function () {
      toast(tr('toast.saved'));
      if (typeof renderAdmin === 'function') renderAdmin();
    }, function (err) {
      review.disabled = false;
      apiErrorToast(err);
    });
    return;
  }
  var toolRun = event.target.closest ? event.target.closest('[data-tool-run]') : null;
  if (toolRun) {
    event.preventDefault();
    var tool = toolRun.getAttribute('data-tool-run');
    var box = document.getElementById('tool-out-' + tool);
    var value = function (id) { var el = document.getElementById(id); return el ? el.value : ''; };
    var input = {};
    if (tool === 'bmr-katch') { input = { weight: value('tk-weight'), weightUnit: 'kg', bodyFatPct: value('tk-fat') }; }
    if (tool === 'bmr-mifflin') { input = { weight: value('tm-weight'), weightUnit: 'kg', height: value('tm-height'), heightUnit: 'cm', age: value('tm-age'), sex: value('tm-sex') }; }
    if (tool === 'macros') { input = { kcal: value('tc-kcal'), proteinPct: value('tc-p'), carbPct: value('tc-c'), fatPct: value('tc-f') }; }
    if (tool === 'water') { input = { weight: value('tw-weight'), weightUnit: 'kg', trainingHours: value('tw-hours'), sex: value('tw-sex') }; }
    toolRun.disabled = true;
    API.post('/api/tools/calculate', { tool: tool, input: input }).then(function (result) {
      toolRun.disabled = false;
      if (box) box.innerHTML = toolResultHtml(result);
    }, function (err) { toolRun.disabled = false; apiErrorToast(err); });
    return;
  }
  var toolLoad = event.target.closest ? event.target.closest('[data-act="tool-load-client"]') : null;
  if (toolLoad) {
    event.preventDefault();
    var picker = document.getElementById('tool-client');
    S.toolClientId = picker ? picker.value : '';
    // The four tools are worked out from the client's own record, and the list
    // rows do not carry that record. Load it, or the fields stay empty and the
    // coach fills them by hand.
    if (!S.toolClientId) {
      window.TOOL_CLIENT = null;
      if (typeof renderAdmin === 'function') renderAdmin();
      // A press with no client chosen said nothing, and read as a broken button.
      if (typeof toast === 'function') toast(tr('tools.pickClientFirst'));
      return;
    }
    toolLoad.disabled = true;
    API.get('/api/clients/' + encodeURIComponent(S.toolClientId)).then(function (full) {
      window.TOOL_CLIENT = full && full.id ? full : null;
      toolLoad.disabled = false;
      if (typeof renderAdmin === 'function') renderAdmin();
    }, function (err) {
      toolLoad.disabled = false;
      apiErrorToast(err);
    });
    return;
  }
  var exportNow = event.target.closest ? event.target.closest('[data-export-now]') : null;
  if (exportNow) {
    event.preventDefault();
    var exportMember = (USERS || []).filter(function (u) { return u && u.id === exportNow.getAttribute('data-export-now'); })[0];
    if (exportMember) exportClientRecord(exportMember);
    return;
  }
  var purgeConfirm = event.target.closest ? event.target.closest('[data-purge-client]') : null;
  if (purgeConfirm && !purgeConfirm.disabled) {
    event.preventDefault();
    var purgeId = purgeConfirm.getAttribute('data-purge-client');
    var purgeCode = purgeConfirm.getAttribute('data-purge-code');
    purgeConfirm.disabled = true;
    purgeConfirm.textContent = 'Deleting…';
    API.del('/api/clients/' + encodeURIComponent(purgeId) + '?purge=1', { confirmCode: purgeCode }).then(function () {
      closeModal();
      toast(tr('toast.the_client_and_everything_listed'));
      goAdmin('users');
      if (typeof refreshAdmin === 'function') refreshAdmin('users');
    }, function (err) {
      purgeConfirm.disabled = false;
      purgeConfirm.textContent = 'Delete permanently';
      apiErrorToast(err);
    });
    return;
  }
  var backupNow = event.target.closest ? event.target.closest('[data-backup-now]') : null;
  if (backupNow) {
    event.preventDefault();
    backupNow.disabled = true;
    API.post('/api/backup', {}).then(function (data) {
      toast(tr('toast.backupTaken', { count: Number((data.backup && data.backup.counts) ? Object.keys(data.backup.counts).length : 0) }));
      return API.get('/api/backup').then(function (fresh) { window.BACKUP_STATUS = fresh; });
    }).then(function () {
      backupNow.disabled = false;
      if (typeof renderAdmin === 'function') renderAdmin();
    }, function (err) {
      backupNow.disabled = false;
      apiErrorToast(err);
      if (typeof renderAdmin === 'function') renderAdmin();
    });
    return;
  }
  var resetBtn = event.target.closest ? event.target.closest('[data-reset-account]') : null;
  if (resetBtn) {
    event.preventDefault();
    var accountId = resetBtn.getAttribute('data-reset-account');
    resetBtn.disabled = true;
    API.post('/api/accounts/' + encodeURIComponent(accountId) + '/reset-code', {}).then(function (data) {
      window.ACCOUNT_RESET = { code: data.code, email: data.email, expiresAt: data.expiresAt,
        name: resetBtn.getAttribute('data-reset-name') || data.email };
      resetBtn.disabled = false;
      if (typeof renderAdmin === 'function') renderAdmin();
    }, function (err) {
      resetBtn.disabled = false;
      apiErrorToast(err);
    });
    return;
  }
  var resetDismiss = event.target.closest ? event.target.closest('[data-reset-dismiss]') : null;
  if (resetDismiss) {
    event.preventDefault();
    window.ACCOUNT_RESET = null;
    if (typeof renderAdmin === 'function') renderAdmin();
    return;
  }

  var send = event.target.closest ? event.target.closest('[data-issue-send]') : null;
  if (send) {
    event.preventDefault();
    var titleBox = document.getElementById('issue-title');
    var detailBox = document.getElementById('issue-detail');
    var title = titleBox ? String(titleBox.value || '').trim() : '';
    var detail = detailBox ? String(detailBox.value || '').trim() : '';
    if (!title) { toast(tr('toast.say_what_went_wrong_first')); return; }
    send.disabled = true;
    API.post('/api/issues/mine', { title: title, description: detail }).then(function (saved) {
      window.MY_ISSUES = [saved].concat(window.MY_ISSUES || []);
      toast(tr('toast.sent_your_coach_can_see'));
      if (typeof renderMemberNow === 'function') renderMemberNow();
    }, function (err) {
      send.disabled = false;
      apiErrorToast(err);
    });
    return;
  }
  var move = event.target.closest ? event.target.closest('[data-issue-status]') : null;
  if (move) {
    event.preventDefault();
    var issueId = move.getAttribute('data-issue-id');
    var nextStatus = move.getAttribute('data-issue-status');
    var version = Number(move.getAttribute('data-issue-version'));
    move.disabled = true;
    API.patch('/api/issues/' + encodeURIComponent(issueId), { status: nextStatus, version: version }).then(function (saved) {
      var list = window.CLIENT_ISSUES || [];
      for (var i = 0; i < list.length; i += 1) { if (list[i].id === saved.id) list[i] = saved; }
      window.CLIENT_ISSUES = list;
      toast(tr('toast.marked', { status: (saved.statusLabel || saved.status).toLowerCase() }));
      if (typeof renderAdmin === 'function') renderAdmin();
    }, function (err) {
      move.disabled = false;
      apiErrorToast(err);
      if (typeof renderAdmin === 'function') renderAdmin();
    });
    return;
  }
  var save = event.target.closest ? event.target.closest('[data-conflict-save]') : null;
  if (save) { event.preventDefault(); resolveConflict(save.getAttribute('data-conflict-save'), 'mine'); return; }
  var theirs = event.target.closest ? event.target.closest('[data-conflict-theirs]') : null;
  if (theirs) { event.preventDefault(); resolveConflict(theirs.getAttribute('data-conflict-theirs'), 'theirs'); }
});

function patchClientVersioned(scope, member, prev, attempt) {
  attempt = attempt || 0;
  // A row from the list is not the whole record: its version is the list's, and
  // saving against it would come back as "someone else changed this". The record
  // arrives a moment after the screen opens; until then there is nothing of his
  // own to save, because the fields it would send are the ones still loading.
  if (member && member.id && !member.recordLoaded) return Promise.resolve(null);
  var body = memberFieldDelta(member, prev);
  if (!Object.keys(body).length) return Promise.resolve(null);
  var sent = JSON.parse(JSON.stringify(body));
  sent.version = member.version == null ? 1 : member.version;
  return API.patch(scope, sent).then(function (saved) {
    if (saved && saved.version != null) member.version = saved.version;
    return saved;
  }, function (err) {
    if (!err || err.status !== 409) throw err;
    var outcome = noteMemberConflict(member, body, prev, err);
    if (outcome === 'retry' && attempt < 5) return patchClientVersioned(scope, member, prev, attempt + 1);
    if (outcome === 'retry') noteMemberConflict(member, body, prev, err, true);
    return null;
  });
}

var CLIENT_RETRIES = {};

function syncClients(track) {
  var chain = Promise.resolve();
  var again = false;
  (track.rows || []).forEach(function (member) {
    if (!member || !member.id) return;
    if (MEMBER_CONFLICTS[member.id]) return;      // waiting on the coach's answer
    var prev = track.snapshot[member.id];
    var body = memberFieldDelta(member, prev);
    if (!Object.keys(body).length) return;
    chain = chain.then(function () {
      var sent = JSON.parse(JSON.stringify(body));
      sent.version = member.version == null ? 1 : member.version;
      return API.patch('/api/clients/' + member.id, sent).then(function (saved) {
        if (saved && saved.version != null) member.version = saved.version;
        track.snapshot[member.id] = baseMemberBody(saved && saved.id ? saved : member);
        CLIENT_RETRIES[member.id] = 0;
      }, function (err) {
        if (!err || err.status !== 409) throw err;
        var outcome = noteMemberConflict(member, body, prev, err);
        if (outcome === 'retry') {
          var tries = (CLIENT_RETRIES[member.id] || 0) + 1;
          CLIENT_RETRIES[member.id] = tries;
          if (tries <= 5) { again = true; return; }
          noteMemberConflict(member, body, prev, err, true);
        }
        CLIENT_RETRIES[member.id] = 0;
      });
    });
  });
  return chain.then(function () { if (again) return syncClients(track); });
}

function syncMember(track) {
  var member = track.member;
  var scope = track.scope === 'me' ? '/api/me' : '/api/clients/' + member.id;
  var prev = track.snapshot.base;
  var chain = Promise.resolve();
  if (!MEMBER_CONFLICTS[member.id] && JSON.stringify(baseMemberBody(member)) !== JSON.stringify(prev)) {
    chain = chain.then(function () {
      return patchClientVersioned(scope, member, prev).then(function (saved) {
        track.snapshot.base = baseMemberBody(saved && saved.id ? saved : member);
      });
    });
  }
  MEMBER_NESTED.forEach(function (def) {
    var items = nestedList(member, def);
    var snapshot = track.snapshot.nested[def.api] || (track.snapshot.nested[def.api] = {});
    var seen = {};
    items.forEach(function (item) {
      if (!item) return;
      var signature = rowSignature(item);
      if (!item.id) {
        chain = chain.then(function () {
          return API.post(scope + '/' + def.api, item).then(function (saved) {
            item.id = saved.id;
            snapshot[saved.id] = rowSignature(saved);
          });
        });
      } else {
        seen[item.id] = true;
        if (snapshot[item.id] !== signature) {
          chain = chain.then(function () {
            return API.patch(scope + '/' + def.api + '/' + item.id, item).then(function (saved) {
              snapshot[item.id] = rowSignature(saved);
            });
          });
        }
      }
    });
    Object.keys(snapshot).forEach(function (id) {
      if (seen[id] || items.some(function (item) { return item && item.id === id; })) return;
      chain = chain.then(function () { return API.del(scope + '/' + def.api + '/' + id); }).then(function () { delete snapshot[id]; });
    });
  });

  // meal options live in one object keyed by slot
  var options = mealOptionList(member);
  var optionSnapshot = track.snapshot.mealOptions || (track.snapshot.mealOptions = {});
  var optionSeen = {};
  options.forEach(function (option) {
    var signature = rowSignature(option);
    if (!option.id) {
      chain = chain.then(function () {
        return API.post(scope + '/mealOptions', option).then(function (saved) {
          option.id = saved.id;
          optionSnapshot[saved.id] = rowSignature(saved);
        });
      });
    } else {
      optionSeen[option.id] = true;
      if (optionSnapshot[option.id] !== signature) {
        chain = chain.then(function () {
          return API.patch(scope + '/mealOptions/' + option.id, option).then(function (saved) {
            optionSnapshot[saved.id] = rowSignature(saved);
          });
        });
      }
    }
  });
  Object.keys(optionSnapshot).forEach(function (id) {
    if (optionSeen[id]) return;
    chain = chain.then(function () { return API.del(scope + '/mealOptions/' + id); }).then(function () { delete optionSnapshot[id]; });
  });
  return chain;
}

/* ---------------------------------------------------------------- screen loading */
function clientQuery() {
  var params = [];
  params.push('filter=' + encodeURIComponent(S.userFilter || 'all'));
  if (S.userQ) params.push('q=' + encodeURIComponent(S.userQ));
  if (S.catFilter && S.catFilter !== 'All') params.push('cat=' + encodeURIComponent(S.catFilter));
  if (S.statusFilter && S.statusFilter !== 'All') params.push('paid=' + encodeURIComponent(S.statusFilter));
  if (S.groupFilter && S.groupFilter !== 'All') params.push('group=' + encodeURIComponent(S.groupFilter));
  var sortMap = { name: 'name', code: 'code', subEnd: 'sub_end', joinedDate: 'joined_at', lastLoginDate: 'last_login_at', paid: 'paid', sub: 'subscription' };
  params.push('sort=' + (sortMap[S.sortKey] || 'name'));
  params.push('dir=' + (S.sortDir === -1 ? 'DESC' : 'ASC'));
  params.push('limit=100');
  return '/api/clients?' + params.join('&');
}

var ADMIN_LOADERS = {
  dashboard: function () {
    // The fixed lists are read once when the console opens: a task's kind and a
    // section's format are words the owner can edit, and every screen that shows
    // them needs the list before it can name them.
    if (typeof zfListsLoad === 'function') zfListsLoad(false, true);
    // What needs the owner today (requests, renewals, paused accounts) rides
    // beside the dashboard: it is a second answer, so a failure leaves the
    // dashboard itself standing.
    return Promise.all([
      API.get('/api/dashboard'),
      API.get('/api/lifecycle/summary').catch(function () { return null; })
    ]).then(function (results) { DASH = results[0]; LIFE_SUMMARY = results[1]; });
  },
  requests: function () {
    return API.get('/api/requests?status=' + (S.reqTab === 'closed' ? 'closed' : 'open')).then(function (data) {
      REQUESTS = data;
      if (LIFE_SUMMARY && data && data.open === 0) LIFE_SUMMARY.requests = [];
    });
  },
  followup: function () {
    return API.get('/api/checkins/follow-up').then(function (data) {
      window.FOLLOW_UP = data;
    }, function () { window.FOLLOW_UP = { rows: [], total: 0, today: 0, waiting: 0, adjustmentsAllowed: ['diet', 'exercises', 'other'] }; });
  },
  tools: function () {
    // The tools screen picks a client from the same list the rest of the app
    // uses, so opening it first has to load that list itself.
    return Promise.all([
      API.get(clientQuery()),
      API.cachedGet('/api/clients/group-counts').catch(function () { return { groups: [] }; })
    ]).then(function (results) {
      USERS = results[0].rows; USERS_TOTAL = results[0].total; trackClients(USERS);
      window.GROUP_COUNTS = results[1] && results[1].groups ? results[1] : window.GROUP_COUNTS;
    });
  },
  users: function () {
    // Adding a client assigns a real program or nothing, so the picker needs
    // the real libraries rather than a hardcoded list of plan names.
    return Promise.all([
      API.get(clientQuery()),
      loadClientGroups(),
      API.cachedGet('/api/r/programs?all=1'),
      API.cachedGet('/api/r/meal-plans?all=1'),
      API.cachedGet('/api/r/coaches?all=1'),
      API.cachedGet('/api/clients/group-counts'),
      API.get('/api/clients/stats').catch(function () { return null; }),
      // The groups the filter and the client forms offer are the ones the server
      // has, not a list written into this file.
      API.get('/api/client-groups').catch(function () { return null; })
    ]).then(function (results) {
      USERS = results[0].rows; USERS_TOTAL = results[0].total; trackClients(USERS);
      if (results[7] && results[7].rows) GROUPS = results[7].rows.map(function (group) { return group.name; });
      // Counted over every client, not over the page in front of the coach.
      window.CLIENT_STATS = results[6] || null;
      PROGRAMS = results[2].rows || [];
      MEALPLANS = results[3].rows || [];
      COACH_BIOS = results[4].rows || [];
      // Counted by the server over every client, not by the page of 100 in front
      // of him, so a group's number is never a lie about clients further down.
      window.GROUP_COUNTS = results[5] || { groups: [], active: 0 };
    });
  },
  client: function () {
    // No client chosen, nothing to ask for: the screen draws its own empty state
    // instead of requesting a record called "null", which the server answers with
    // a 404 and the console with a red line.
    if (!S.clientId) return Promise.resolve();
    var tab = S.clientTab || 'overview';
    // The client profile assigns real programs, so it needs the real program list.
    return Promise.all([
      // The card can show any of its sections without another round trip, so it
      // asks for the whole record rather than just the open tab.
      API.get('/api/clients/' + S.clientId + '?tab=' + encodeURIComponent(tab) + '&include=all'),
      API.cachedGet('/api/r/programs?all=1'),
      API.cachedGet('/api/r/meal-plans?all=1'),
      API.get('/api/card-layout'),
      API.get('/api/r/bookings?all=1')
    ]).then(function (results) {
      var member = results[0];
      PROGRAMS = results[1].rows;
      MEALPLANS = results[2].rows;
      CARD_LAYOUT = results[3].blocks || [];
      CLIENT_BOOKINGS = (results[4] && results[4].rows) || [];
      // This is the whole record (every log included): the card must not fetch a
      // thinner copy and merge it over this one.
      member.recordLoaded = true;
      CLIENT = member;
      // The card shows this one client, but it must not overwrite the client
      // list: the list is what every other screen navigates with, and replacing
      // it with one entry left rows pointing at nothing. Keep the list, make
      // sure this client is in it, and point clientIdx at him.
      var inList = (USERS || []).filter(function (u) { return u && u.id === member.id; })[0];
      if (!inList) {
        USERS = (USERS || []).concat([member]);
        inList = member;
      } else {
        // the freshest copy of this client is the one the card just loaded
        var at = USERS.indexOf(inList);
        USERS[at] = member;
        inList = member;
      }
      S.clientIdx = USERS.indexOf(inList);
      trackMember(member, 'client');
      // The tasks are their own endpoint now, so the card asks for them every
      // time it loads. Loading them once, when the tab was pressed, meant the
      // next redraw replaced the client with the record the server had just
      // sent, and that record carries no tasks: the tab went back to "none".
      return API.get('/api/clients/' + member.id + '/tasks').then(function (data) {
        member.assignedTasks = (data.rows || []).map(function (task) { return normaliseAssignedTask(task, member); });
        // Taken as the new baseline: these rows came from the server, so a
        // redraw must not write them back to it.
        trackMember(member, 'client');
      }).catch(function () { /* the card still draws without them */ });
    });
  },
  potential: function () {
    return API.get('/api/r/leads?all=1').then(function (data) { POTENTIAL = data.rows; trackCollection('leads', POTENTIAL); });
  },
  issues: function () {
    return API.get('/api/r/issues?all=1').then(function (data) { ISSUES = data.rows; trackCollection('issues', ISSUES); });
  },
  chat: function () {
    return API.cachedGet('/api/clients?limit=100&all=1').then(function (data) { USERS = data.rows; });
  },
  help: function () { return API.get('/api/r/help-videos?all=1').then(function (data) { HELP_VIDEOS = data.rows; }); },
  knowledge: function () {
    return API.get('/api/r/knowledge-base?all=1').then(function (data) {
      KB_ARTICLES = data.rows;
      trackCollection('knowledge-base', KB_ARTICLES);
    });
  },
  programs: function () {
    // The members badge counts assignments, so the client list has to be here.
    return Promise.all([API.cachedGet('/api/r/programs?all=1'), API.cachedGet('/api/clients?limit=100&all=1')]).then(function (results) {
      PROGRAMS = results[0].rows;
      USERS = results[1].rows;
      trackCollection('programs', PROGRAMS);
    });
  },
  program: function () {
    // The program screen offers the exercise library to drag from, so it loads it too.
    // With no program chosen there is nothing to ask for: the screen draws its own
    // empty state instead of requesting a record called "undefined".
    if (!S.programId) return Promise.resolve();
    return Promise.all([API.get('/api/r/programs/' + S.programId), API.cachedGet('/api/r/exercises?all=1'), API.cachedGet('/api/clients?limit=100&all=1')]).then(function (results) {
      PROGRAMS = [results[0]];
      S.programIdx = 0;
      trackCollection('programs', PROGRAMS);
      EXERCISES_LIB = results[1].rows;
      trackCollection('exercises', EXERCISES_LIB);
      USERS = results[2].rows;
    });
  },
  exercises: function () {
    return Promise.all([API.cachedGet('/api/r/exercises?all=1'), API.cachedGet('/api/settings')]).then(function (results) {
      EXERCISES_LIB = results[0].rows;
      trackCollection('exercises', EXERCISES_LIB);
      applySettings(results[1].settings);
    });
  },
  mealplans: function () { return API.cachedGet('/api/r/meal-plans?all=1').then(function (data) { MEALPLANS = data.rows; trackCollection('meal-plans', MEALPLANS); }); },
  mealplan: function () {
    // Same rule as the program screen: no plan chosen, no request.
    if (!S.planId) return Promise.resolve();
    return API.get('/api/r/meal-plans/' + S.planId).then(function (plan) { MEALPLANS = [plan]; S.planIdx = 0; trackCollection('meal-plans', MEALPLANS); });
  },
  recipes: function () {
    // The recipe editor builds its ingredient picker from INGREDIENTS, so this
    // screen loads them itself instead of counting on the Ingredients screen
    // having been opened first: going straight to Recipes left the picker empty
    // and saved recipes with no ingredients and no macros.
    return Promise.all([API.get('/api/r/recipes?all=1'), API.get('/api/r/ingredients?all=1')]).then(function (results) {
      RECIPES = results[0].rows; trackCollection('recipes', RECIPES);
      INGREDIENTS = results[1].rows; trackCollection('ingredients', INGREDIENTS);
    });
  },
  ingredients: function () { return API.get('/api/r/ingredients?all=1').then(function (data) { INGREDIENTS = data.rows; trackCollection('ingredients', INGREDIENTS); }); },
  recipebooks: function () { return API.get('/api/r/recipe-books?all=1').then(function (data) { RECIPE_BOOKS = data.rows; trackCollection('recipe-books', RECIPE_BOOKS); }); },
  workouts: function () {
    // The workout editor offers prepared sections to drag in, so it needs them too.
    return Promise.all([API.get('/api/r/workouts?all=1'), API.get('/api/r/sections?all=1')]).then(function (results) {
      WORKOUTS = results[0].rows;
      SECTIONS = results[1].rows;
      trackCollection('workouts', WORKOUTS);
      trackCollection('sections', SECTIONS);
    });
  },
  sections: function () { return API.get('/api/r/sections?all=1').then(function (data) { SECTIONS = data.rows; trackCollection('sections', SECTIONS); }); },
  tasks: function () {
    // Assigning a task needs the client list beside the task library.
    return Promise.all([API.get('/api/r/task-library?all=1'), API.cachedGet('/api/clients?limit=100&all=1')]).then(function (results) {
      TASKS_LIB = results[0].rows;
      trackCollection('task-library', TASKS_LIB);
      USERS = results[1].rows;
    });
  },
  forms: function () { return API.get('/api/r/forms?all=1').then(function (data) { FORMS_LIB = data.rows; trackCollection('forms', FORMS_LIB); }); },
  metricgroups: function () { return API.get('/api/r/metric-groups?all=1').then(function (data) { METRIC_GROUPS = data.rows; trackCollection('metric-groups', METRIC_GROUPS); }); },
  difficulty: function () {
    return Promise.all([API.get('/api/r/difficulty-levels?all=1'), API.cachedGet('/api/r/exercises?all=1')]).then(function (results) {
      DIFFICULTY_ROWS = results[0].rows;
      // The level a coach sees is a label; the level an exercise carries is the
      // stored value. They are not the same string in Arabic, so the screen keeps
      // the stored one and reads the label beside it.
      DIFFICULTY_LEVELS = DIFFICULTY_ROWS.map(difficultyValue);
      EXERCISES_LIB = results[1].rows;
      trackCollection('difficulty-levels', DIFFICULTY_ROWS);
      trackCollection('exercises', EXERCISES_LIB);
    });
  },
  courses: function () { return API.get('/api/r/courses?all=1').then(function (data) { COURSES = data.rows; trackCollection('courses', COURSES); }); },
  documents: function () {
    // The add-document dialog picks its client from USERS, so this screen loads
    // the client list itself: without it the picker had no options and no
    // document could be created at all.
    return Promise.all([API.get('/api/r/documents?all=1'), API.get(clientQuery())]).then(function (results) {
      CLIENT_DOCUMENTS = results[0].rows; trackCollection('documents', CLIENT_DOCUMENTS);
      USERS = results[1].rows; USERS_TOTAL = results[1].total; trackClients(USERS);
    });
  },
  'session-types': function () { return API.get('/api/r/session-types?all=1').then(function (data) { SESSION_TYPES = data.rows; trackCollection('session-types', SESSION_TYPES); }); },
  'booking-calendar': function () {
    return Promise.all([API.get('/api/r/bookings?all=1'), API.get('/api/r/session-types?all=1'), API.get('/api/r/availability?all=1')]).then(function (results) {
      BOOKING_ACTIVITIES = results[0].rows;
      SESSION_TYPES = results[1].rows;
      AVAILABILITY = results[2].rows;
      trackCollection('bookings', BOOKING_ACTIVITIES);
    });
  },
  availability: function () {
    return Promise.all([API.get('/api/r/availability?all=1'), API.get('/api/r/booking-schedules?all=1')]).then(function (results) {
      AVAILABILITY = results[0].rows;
      BOOKING_SCHEDULES = results[1].rows;
      trackCollection('availability', AVAILABILITY);
    });
  },
  'booking-activities': function () { return API.get('/api/r/bookings?all=1').then(function (data) { BOOKING_ACTIVITIES = data.rows; trackCollection('bookings', BOOKING_ACTIVITIES); }); },
  onboarding: function () { return API.get('/api/r/onboarding?all=1').then(function (data) { ONBOARDING_CARDS = data.rows; trackCollection('onboarding', ONBOARDING_CARDS); }); },
  forums: function () { return API.get('/api/r/forums?all=1').then(function (data) { FORUMS = data.rows; trackCollection('forums', FORUMS); }); },
  packages: function () { return API.get('/api/r/packages?all=1').then(function (data) { PACKAGES = data.rows; trackCollection('packages', PACKAGES); }); },
  'coach-bios': function () { return API.cachedGet('/api/r/coaches?all=1').then(function (data) { COACH_BIOS = data.rows; trackCollection('coaches', COACH_BIOS); }); },
  quickstart: function () { return API.get('/api/r/quick-start?all=1').then(function (data) { QUICK_START = data.rows; }); },
  'product-updates': function () { return API.get('/api/r/product-updates?all=1').then(function (data) { PRODUCT_UPDATES = data.rows; }); },
  accounts: function () {
    return Promise.all([API.get('/api/accounts'), API.get('/api/clients?limit=200&all=1'), API.cachedGet('/api/r/coaches?all=1'),
      API.get('/api/backup').catch(function () { return null; })]).then(function (results) {
      window.ACCOUNTS = results[0].rows;
      window.ACCOUNT_CLIENTS = results[1].rows;
      window.COACH_LIST = results[2].rows;
      window.BACKUP_STATUS = results[3];
    });
  },
  'list-options': function () {
    return zfListsLoad(true);
  },
  settings: function () {
    return Promise.all([API.cachedGet('/api/settings'), API.cachedGet('/api/r/coaches?all=1'), API.get('/api/r/client-templates?all=1')]).then(function (results) {
      applySettings(results[0].settings);
      COACH_BIOS = results[1].rows;
      window.CLIENT_TEMPLATES = results[2].rows;
    });
  },
  'booking-calendar': function () {
    return Promise.all([
      API.get('/api/r/bookings?all=1'),
      API.get('/api/r/session-types?all=1'),
      API.cachedGet('/api/clients?limit=100&all=1'),
      API.cachedGet('/api/r/coaches?all=1')
    ]).then(function (results) {
      BOOKING_ACTIVITIES = results[0].rows;
      trackCollection('bookings', BOOKING_ACTIVITIES);
      SESSION_TYPES = results[1].rows;
      trackCollection('session-types', SESSION_TYPES);
      USERS = results[2].rows;
      COACH_BIOS = results[3].rows;
    });
  },
  availability: function () {
    return Promise.all([API.get('/api/r/availability?all=1'), API.cachedGet('/api/settings')]).then(function (results) {
      var rows = (results[0].rows || []).slice();
      var days = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'];
      // One entry per weekday, in the week's order, whether or not the database
      // has a row for it yet.
      AVAILABILITY = days.map(function (day) {
        var row = rows.filter(function (r) { return (r.d || r.weekday) === day; })[0];
        return row
          ? { id: row.id, d: day, on: !!row.on, from: row.from || '09:00', to: row.to || '17:00' }
          : { d: day, on: false, from: '09:00', to: '17:00' };
      });
      trackCollection('availability', AVAILABILITY);
      applySettings(results[1].settings);
    });
  },
  'payment-activity': function () { return API.get('/api/r/bookings?all=1').then(function (data) { BOOKING_ACTIVITIES = data.rows; }); },
  balance: function () { return API.cachedGet('/api/settings').then(function (data) { applySettings(data.settings); }); },
  'setup-payment': function () { return API.cachedGet('/api/settings').then(function (data) { applySettings(data.settings); }); },
  sequences: function () { return API.get('/api/r/onboarding?all=1').then(function (data) { ONBOARDING_CARDS = data.rows; }); },
  ondemand: function () { return API.get('/api/r/session-types?all=1').then(function (data) { SESSION_TYPES = data.rows; }); },
  autoflow: function () { return Promise.resolve(); },
  marketplace: function () { return Promise.resolve(); },
  openapp: function () { return Promise.resolve(); }
};

function screenSignature(page) {
  if (page === 'users') return JSON.stringify([S.userFilter, S.userQ, S.catFilter, S.statusFilter, S.groupFilter, S.sortKey, S.sortDir]);
  if (page === 'client') return JSON.stringify([S.clientId, S.clientTab]);
  if (page === 'program') return String(S.programId);
  if (page === 'mealplan') return String(S.planId);
  // Requests change while the owner looks away: every visit asks again.
  if (page === 'requests') return 'requests:' + (S.reqTab || 'open') + ':' + Date.now();
  return page;
}

var SCREEN_LOADING = {};
function loadAdminScreen(page) {
  // The load in flight is kept, so a render that lands before it finishes (the
  // lists answering before the dashboard does, when the console opens) can wait
  // for it instead of starting a second one. An explicit refresh still loads.
  var loader = ADMIN_LOADERS[page];
  var work = loader ? Promise.resolve(loader()) : Promise.resolve();
  var loading = work.then(function () {
    // The screen now holds what it was loaded for. Without this mark the first
    // render after opening the console thought the screen was out of date and
    // loaded the dashboard a second time.
    SCREEN_SIG[page] = screenSignature(page);
    return API.cachedGet('/api/counts').then(function (counts) { COUNTS = counts; }).catch(function () { /* counts are cosmetic */ });
  });
  SCREEN_LOADING[page] = loading;
  var settled = function () { delete SCREEN_LOADING[page]; };
  loading.then(settled, settled);
  return loading;
}

// A rendered client row carries the position and the id of the record it stands
// for. If those two ever disagree the list is lying about who is behind a row,
// so say so and reload rather than let a coach open the wrong client.
var CLIENT_ROW_RELOAD_PENDING = false;
// How many clients one request to the list asks for. The check below has to
// measure the answer against what was asked, not against the whole book.
function clientPageSize() {
  var match = /[?&]limit=(\d+)/.exec(clientQuery());
  return match ? Number(match[1]) : 25;
}
function assertClientRowsMatchRecords() {
  if (typeof document === 'undefined') return;
  if (S.adminPage !== 'users') return;
  var rows = Array.prototype.slice.call(document.querySelectorAll('[data-act="view-client"][data-id]'));
  if (!rows.length) return;
  var problems = [];
  rows.forEach(function (row) {
    var idx = parseInt(row.getAttribute('data-i'), 10);
    var id = row.getAttribute('data-id');
    var record = USERS[idx];
    if (!record || record.id !== id) problems.push(idx + ':' + (record ? record.id : 'missing') + '!=' + id);
  });
  // The same client twice in one list, or a list shorter than the server says it
  // is, means something replaced the list instead of updating it.
  var seen = {};
  USERS.forEach(function (u) {
    if (!u || !u.id) return;
    if (seen[u.id]) problems.push('duplicate ' + u.id);
    seen[u.id] = true;
  });
  var unfiltered = !S.userQ && (!S.catFilter || S.catFilter === 'All') && (!S.statusFilter || S.statusFilter === 'All') && (!S.groupFilter || S.groupFilter === 'All');
  // The screen asks the server for one page of clients, so a full page next to a
  // bigger book is the list doing its job, not a list out of step. Only a short
  // page is worth a reload: that is a request that came back with fewer rows than
  // it asked for.
  var pageSize = clientPageSize();
  var expected = Math.min(USERS_TOTAL, pageSize);
  if (unfiltered && typeof USERS_TOTAL === 'number' && USERS_TOTAL > 0 && USERS.length < expected) {
    problems.push('list holds ' + USERS.length + ' of ' + expected + ' clients');
  }
  if (!problems.length) return;
  if (CLIENT_ROW_RELOAD_PENDING) return;
  CLIENT_ROW_RELOAD_PENDING = true;
  toast(tr('usersUi.outOfStep'));
  refreshAdmin('users').then(function () { CLIENT_ROW_RELOAD_PENDING = false; }, function () { CLIENT_ROW_RELOAD_PENDING = false; });
}

function refreshAdmin(page) {
  var target = page || S.adminPage;
  return loadAdminScreen(target).then(function () {
    SCREEN_SIG[target] = screenSignature(target);
    renderAdminNow();
  }).catch(function (err) {
    apiErrorToast(err);
    renderAdminNow();
    var content = document.querySelector('.content');
    if (content && /^\s*Loading…\s*$/.test(content.innerText || '')) {
      content.innerHTML = '<div class="card" style="max-width:520px;margin:2rem auto"><h3>' + tr('account.screenCouldNotLoad') + '</h3>' +
        '<p style="color:var(--ink-2);margin:.6rem 0 1rem">' + esc((err && err.message) || 'The server did not answer for it.') + '</p>' +
        '<button class="btn" type="button" data-admin="dashboard">' + tr('usersUi.backToDashboard') + '</button></div>';
    }
  });
}

/* ---------------------------------------------------------------- member app */
// Each member screen fetches only the library data it shows, once per visit.
var MEMBER_PAGE_RESOURCES = {
  workout: ['exercises', 'programs'],
  videos: ['exercises'],
  builder: ['exercises'],
  programs: ['programs'],
  mealplans: ['meal-plans'],
  recipes: ['recipes'],
  'add-diet': ['recipes'],
  alternatives: ['recipes', 'ingredients'],
  forms: ['forms'],
  quizzes: ['forms'],
  courses: ['courses']
};
var RESOURCE_GLOBALS = {
  exercises: 'EXERCISES_LIB', programs: 'PROGRAMS', 'meal-plans': 'MEALPLANS', recipes: 'RECIPES',
  ingredients: 'INGREDIENTS', forms: 'FORMS_LIB', courses: 'COURSES'
};
var MEMBER_LOADED = {};
// Client profile tabs: switching a tab loads that tab's data, then renders it.
document.addEventListener('click', function (ev) {
  var el = ev.target && ev.target.closest ? ev.target.closest('[data-ctab]') : null;
  if (!el) return;
  var tab = el.getAttribute('data-ctab');
  if (!tab) return;
  ev.preventDefault();
  window.S.clientTab = tab;
  if (typeof goAdmin === 'function') goAdmin('client');
});

function loadMemberScreen(page) {
  if (page === 'home') {
    // /api/me/rest-day answers for a member's own session. A coach looking at a
    // client is not that session, so asking only earns a 403 in the console.
    if (window.S && S.role && S.role !== 'member') {
      window.MY_REST_DAY = { show: false, message: '' };
      return Promise.resolve();
    }
    // The home screen is drawn more than once per visit, and each draw asked for
    // the rest day again. One answer a minute is enough for a message that
    // changes when a coach edits it.
    if (window.MY_REST_DAY_AT && (Date.now() - window.MY_REST_DAY_AT) < 60000) return Promise.resolve();
    return API.get('/api/me/rest-day').then(function (data) {
      window.MY_REST_DAY_AT = Date.now();
      window.MY_REST_DAY = data;
    }, function () { window.MY_REST_DAY_AT = Date.now(); window.MY_REST_DAY = { show: false, message: '' }; });
  }
  if (page === 'documents') {
    return Promise.all([
      API.get('/api/me/documents').then(function (d) { return d.rows || []; }, function () { return []; }),
      API.get('/api/me/medical-results').then(function (d) { return d.rows || []; }, function () { return []; }),
      API.get('/api/me/screenshots').then(function (d) { return d.rows || []; }, function () { return []; })
    ]).then(function (all) {
      window.MY_DOCUMENTS = all[0];
      window.MY_MEDICAL = all[1];
      window.MY_SCREENSHOTS = all[2];
    });
  }
  if (page === 'issues') {
    return API.get('/api/issues/mine').then(function (data) {
      window.MY_ISSUES = data.rows || [];
    }, function () { window.MY_ISSUES = []; });
  }
  if (page === 'sessions') {
    return API.get('/api/sessions/mine').then(function (data) {
      window.MY_SESSIONS = { rows: data.rows || [], canMove: !!data.canMove };
    }, function () { window.MY_SESSIONS = { rows: [], canMove: false }; });
  }
  var names = MEMBER_PAGE_RESOURCES[page];
  if (!names || MEMBER_LOADED[page]) return Promise.resolve();
  // A screen can ask for its lists twice before the first answer lands (a render
  // and a re-render a moment apart): the second ask waits on the first instead
  // of sending the same requests again. Nothing is kept once they answer.
  if (MEMBER_PAGE_PENDING[page]) return MEMBER_PAGE_PENDING[page];
  var pending = Promise.all(names.map(function (name) {
    if (!MEMBER_RESOURCE_PENDING[name]) {
      MEMBER_RESOURCE_PENDING[name] = API.get('/api/r/' + name + '?all=1').then(function (data) {
        window[RESOURCE_GLOBALS[name]] = data.rows || [];
      });
      var clear = function () { delete MEMBER_RESOURCE_PENDING[name]; };
      MEMBER_RESOURCE_PENDING[name].then(clear, clear);
    }
    return MEMBER_RESOURCE_PENDING[name];
  })).then(function () { MEMBER_LOADED[page] = true; }, function () { /* page shows empty rather than blocking */ });
  MEMBER_PAGE_PENDING[page] = pending;
  var done = function () { delete MEMBER_PAGE_PENDING[page]; };
  pending.then(done, done);
  return pending;
}
var MEMBER_PAGE_PENDING = {};
var MEMBER_RESOURCE_PENDING = {};

function loadMemberApp() {
  return API.get('/api/me').then(function (data) {
    MEMBER = data.member;
    S.memberEmail = MEMBER.e;
    S.memberPage = S.memberPage || 'home';
    trackMember(MEMBER, 'me');
  });
}

/* ---------------------------------------------------------------- auth */
// A session read that did not come back as a session is not a session. The API
// can answer 200 with something else entirely: a 429 page from an exhausted
// daily quota, an error page from the platform, a proxy that handed back HTML.
// Reading `account` off one of those threw, and the throw took the whole page
// down with it. This is the one place that decides what counts as a session.
function sessionShape(body) {
  if (!body || typeof body !== 'object') return null;
  var account = body.account;
  if (!account || typeof account !== 'object') return null;
  if (typeof account.role !== 'string' || !account.role) return null;
  return body;
}
function startSession(payload) {
  API.save(payload.token);
  try {
    var who = (payload && payload.account && payload.account.email) || '';
    if (who) localStorage.setItem('zf.last.email', who);
  } catch (err) { /* storage blocked: the field stays empty next time */ }
  ACCOUNT = payload.account;
  return API.get('/api/auth/session').then(function (body) {
    var session = sessionShape(body);
    if (!session) { renderSessionUnreadable(); return; }
    ACCOUNT = session.account;
    applySettings(session.settings || {});
    if (session.account.role === 'member') {
      // Not active yet (waiting for the owner, turned down, or paused): the
      // request screen, not the app. The server refuses the app's own calls
      // until then anyway; this only shows him where he stands.
      window.MY_LIFECYCLE = session.lifecycle || null;
      if (session.lifecycle && session.lifecycle.status !== 'active' && typeof renderLifecycle === 'function') {
        S.role = 'member';
        S.accountRole = 'member';
        renderLifecycle(session.lifecycle);
        return;
      }
      MEMBER = session.member;
      // The session answer carries his whole record, so the first tab he opens
      // does not need to read it again (it used to, straight after this).
      if (typeof MEMBER_FETCHED_AT !== 'undefined') MEMBER_FETCHED_AT = Date.now();
      S.role = 'member';
      S.accountRole = 'member';
      S.memberEmail = MEMBER.e;
      S.memberPage = 'home';
      trackMember(MEMBER, 'me');
      renderMember();
      return;
    }
    S.role = 'admin';
    // The console is the same shell for the owner and a coach; what differs is
    // which screens the server will serve. Keep the account's real role so the UI
    // can tell the truth about it instead of calling every non-member an owner.
    S.accountRole = session.account.role;
    S.adminPage = 'dashboard';
    browseBanner();
    return loadAdminScreen(S.adminPage || 'dashboard').then(function () {
      try { renderAdminNow(); } catch (err) { console.error('render failed', err && err.stack || err); throw err; }
    });
  });
}

function logout() {
  flushChanges().then(function () {
    API.post('/api/auth/logout').catch(function () { /* session already gone */ }).then(function () {
      API.save('');
      MEMBER_LOADED = {};
      ACCOUNT = null;
      MEMBER = null;
      CLIENT = null;
      TRACK = {};
      S.role = null;
      renderLogin();
    });
  });
}


// Nothing demo-like may show before the database answers: empty the sample
// arrays the page ships with, so every screen shows only real data.
function clearDemoData() {
  try {
    USERS = [];
    POTENTIAL = [];
    ISSUES = [];
    PROGRAMS = [];
    MEALPLANS = [];
    EXERCISES_LIB = [];
    RECIPES = [];
    INGREDIENTS = [];
    RECIPE_BOOKS = [];
    METRIC_GROUPS = [];
    WORKOUTS = [];
    SECTIONS = [];
    TASKS_LIB = [];
    FORMS_LIB = [];
    COURSES = [];
    CLIENT_DOCUMENTS = [];
    BOOKING_ACTIVITIES = [];
    SESSION_TYPES = [];
    ONBOARDING_CARDS = [];
    FORUMS = [];
    PACKAGES = [];
    COACH_BIOS = [];
    NOTIFICATIONS = [];
    HELP_VIDEOS = [];
    PRODUCT_UPDATES = [];
    QUICK_START = [];
    CLIENT_METRICS = [];
  } catch (err) { /* a missing global is fine */ }
}

var LANDING_COPY = {"hero.eyebrow": {"ar": "تدريب حقيقي، لا برنامج من الإنترنت", "en": "Real coaching. Not a PDF off the internet."}, "hero.h1": {"ar": "لا تتمرن بلا خطة", "en": "Stop training without a plan."}, "hero.sub": {"ar": "برنامج تدريب مبني على جسمك، وغذاء تستطيع الالتزام به، ومدرب يسأل عنك كل أسبوع. كل ذلك في تطبيق واحد.", "en": "A program built around your body, food you'll actually eat, and a coach who checks in every week. All in one app."}, "hero.cta.primary": {"ar": "ابدأ الآن", "en": "Start now"}, "hero.cta.secondary": {"ar": "تصفّح أولاً", "en": "Look around first"}, "hero.note": {"ar": "يمكنك فتح التطبيق وتصفحه قبل أن تدفع أي شيء.", "en": "You can open the app and look around before you pay anything."}, "what.title": {"ar": "ماذا يشمل", "en": "What we actually do"}, "what.1.title": {"ar": "برنامج تدريب مبني عليك", "en": "A program built for you"}, "what.1.body": {"ar": "ليس برنامجاً جاهزاً من الإنترنت. يُبنى على وزنك ومستواك وحالتك، وعلى ما هو متاح لك: صالة أو منزل.", "en": "Not a template pulled off a forum. It's built on your weight, your level and your situation, and on what you actually have access to, gym or home."}, "what.2.title": {"ar": "غذاء تستطيع الالتزام به", "en": "Food you can live on"}, "what.2.body": {"ar": "سعرات وماكروز محسوبة بدقة، ووجبات من طعامك اليومي. لا دجاج وأرز طوال الأسبوع.", "en": "Calories and macros worked out properly, with meals from the food you already eat. Not chicken and rice seven days a week."}, "what.3.title": {"ar": "متابعة كل أسبوع", "en": "Someone checks in every week"}, "what.3.body": {"ar": "تسجيل أسبوعي: وزنك، تدريبك، نومك، جوعك. يقرأه المدرب ويرد عليك ويعدّل الخطة بناءً عليه.", "en": "A weekly check-in covering your weight, training, sleep and hunger. Your coach reads it, answers you, and changes the plan because of it."}, "gets.title": {"ar": "ماذا سيتغير", "en": "What changes for you"}, "gets.1.title": {"ar": "تعرف ما ستفعله اليوم", "en": "You know what you're doing today"}, "gets.1.body": {"ar": "تدريبك وطعامك أمامك. لا مجال لـ«سأذهب وأرى».", "en": "Your session and your meals are in front of you. No more walking into the gym and improvising."}, "gets.2.title": {"ar": "أرقامك تتحرك أمامك", "en": "Your numbers move in front of you"}, "gets.2.body": {"ar": "وزنك وقياساتك وصورك قبل وبعد في مكان واحد، فتعرف إن كنت تتقدم أم تدور في مكانك.", "en": "Weight, measurements and before-and-after photos in one place, so you can tell whether you're moving or just going round in circles."}, "gets.3.title": {"ar": "الخطة تُعدَّل ولا تُترك", "en": "The plan gets fixed, not abandoned"}, "gets.3.body": {"ar": "إذا لم ينجح شيء، يتغيّر. لن تكمل شهرين على خطة لا تعمل لأنها «الخطة».", "en": "If something isn't working, it changes. You won't spend two months on something that isn't working because \"that's the plan\"."}, "gets.4.title": {"ar": "لن تكون وحدك", "en": "You're not doing this alone"}, "gets.4.body": {"ar": "هناك من يعرف أين وصلت، ويتابعك، ويسأل عنك إن غبت. هذا هو الفرق الحقيقي.", "en": "Someone knows where you are, follows your progress, and asks when you disappear. That's the actual difference."}, "how.title": {"ar": "كيف تبدأ", "en": "How you start"}, "how.1.title": {"ar": "أرسل بياناتك", "en": "Send your details"}, "how.1.body": {"ar": "وزنك، طولك، عمرك، هدفك، ومستواك. خمس دقائق.", "en": "Weight, height, age, goal and level. Five minutes."}, "how.2.title": {"ar": "اختر باقتك واشترك", "en": "Pick your plan and subscribe"}, "how.2.body": {"ar": "بمجرد الاشتراك، يُفتح لك التطبيق كاملاً.", "en": "The moment you subscribe, the whole app opens up."}, "how.3.title": {"ar": "استلم خطتك وابدأ", "en": "Get your plan and start"}, "how.3.body": {"ar": "يصلك أول تدريب وأول خطة غذاء، وتبدأ في اليوم نفسه.", "en": "Your first session and your first meal plan arrive, and you start the same day."}, "faq.title": {"ar": "أسئلة متكررة", "en": "Questions people ask"}, "faq.1.q": {"ar": "هل أحتاج إلى صالة رياضية؟", "en": "Do I need a gym?"}, "faq.1.a": {"ar": "لا. يُبنى البرنامج على ما هو متاح لك. إن كنت تتدرب في المنزل، تحصل على برنامج منزلي بأدوات بسيطة أو بلا أدوات.", "en": "No. The program is built on what you have. If you train at home, you get a home program with minimal or no equipment."}, "faq.2.q": {"ar": "ماذا لو لم أعرف ماذا آكل؟", "en": "What if I don't know what to eat?"}, "faq.2.a": {"ar": "لن تحتاج أن تعرف. تُبنى الخطة من طعامك اليومي، وتُعدّل حسب ما تحبه وما لا تستطيعه.", "en": "You won't need to. The plan is built from everyday food and adjusted to what you like and what you can't handle."}, "faq.3.q": {"ar": "كيف تتم المتابعة؟", "en": "How does the follow-up work?"}, "faq.3.a": {"ar": "تسجيل أسبوعي داخل التطبيق. تكتب وزنك وتدريبك ونومك، ويرد المدرب عليك ويعدّل خطتك.", "en": "A weekly check-in inside the app. You log your weight, training and sleep, and your coach replies and adjusts your plan."}, "faq.4.q": {"ar": "هل أستطيع التجربة قبل الدفع؟", "en": "Can I try before I pay?"}, "faq.4.a": {"ar": "نعم. اضغط «تصفّح أولاً» ويُفتح لك التطبيق لتراه من الداخل. وعندما تقرر الاشتراك، تدخل بياناتك وتدفع.", "en": "Yes. Tap \"Look around first\" and the app opens for you to browse. When you decide to subscribe, that's when you enter your details and pay."}, "close.h2": {"ar": "خطتك في انتظار أن تُبنى", "en": "Your plan is waiting to be built"}, "close.body": {"ar": "لا تحتاج أن تكون متحمساً. تحتاج أن تبدأ.", "en": "You don't need to feel motivated. You need to start."}, "close.cta": {"ar": "ابدأ الآن", "en": "Start now"}, "browse.banner": {"ar": "أنت تتصفح نسخة تجريبية. لا يُحفظ أي شيء.", "en": "You're browsing a sample. Nothing here is saved."}, "browse.locked.title": {"ar": "هذا يحتاج إلى اشتراك", "en": "This needs a subscription"}, "browse.locked.body": {"ar": "يُفتح التطبيق كاملاً بمجرد الاشتراك. أرسل بياناتك واختر باقتك، واستلم خطتك في اليوم نفسه.", "en": "The whole app opens once you subscribe. Send your details, pick your plan, and start the same day."}, "browse.locked.cta": {"ar": "اشترك وافتح التطبيق", "en": "Subscribe and open the app"}, "browse.exit": {"ar": "خروج من النسخة التجريبية", "en": "Exit the sample"}, "footer.privacy": {"ar": "سياسة الخصوصية", "en": "Privacy Policy"}, "footer.terms": {"ar": "الشروط والأحكام", "en": "Terms & Conditions"}, "footer.medical": {"ar": "إخلاء المسؤولية الطبي", "en": "Medical Disclaimer"}, "footer.rights": {"ar": "© {year} ZF Coaching. جميع الحقوق محفوظة.", "en": "© {year} ZF Coaching. All rights reserved."}};

/* ---------------------------------------------------------------- landing page
   What a visitor sees before signing in. Every line comes from the owner's copy
   file, keyed, in English and Arabic, and neither language is a translation of
   the other. English is the default; the toggle flips the page's lang and dir and
   remembers the choice. */
var LANDING_LANG_KEY = 'zf.landing.lang';
// One language for the whole site: the landing page and the app read the same
// setting (i18n/t.js owns it), so choosing English on the way in carries through
// sign-in, and the switch inside the app changes this page too.
function landingLang() {
  return (typeof window.lang === 'function' ? window.lang() : 'ar') === 'en' ? 'en' : 'ar';
}
function setLandingLang(lang) {
  if (typeof window.setLang === 'function') { window.setLang(lang); return; }
  try { localStorage.setItem(LANDING_LANG_KEY, lang); } catch (err) { /* choice lasts the visit */ }
  document.documentElement.lang = lang;
  document.documentElement.dir = lang === 'ar' ? 'rtl' : 'ltr';
  renderLanding();
}
// The switch can be pressed on the landing page or inside the app. Whichever is on
// screen is painted again in the new language, in place.
window.onLangChange = function () {
  if (typeof zfRenderInstall === 'function') zfRenderInstall();
  // The lists under /api/r/ are answered in the language that was chosen when they
  // were fetched, and the app keeps those answers for a minute. A switch has to
  // drop them and ask again, or the screen on display keeps the old language until
  // a reload: an Arabic exercises table stayed Arabic in an English page.
  if (typeof API !== 'undefined' && API.clearCache) API.clearCache();
  var page;
  if (typeof SCREEN_SIG === 'object' && SCREEN_SIG) {
    for (page in SCREEN_SIG) SCREEN_SIG[page] = null;
  }
  if (typeof MEMBER_LOADED === 'object' && MEMBER_LOADED) {
    for (page in MEMBER_LOADED) delete MEMBER_LOADED[page];
  }
  // The switch repaints in place. It used to reload the whole page, because a
  // few menus and tab lists were built once when the scripts loaded and kept the
  // old language; those are now built when they are read (see the getters in
  // app/columns.js and the screens), so a repaint gives every word in the new
  // language without fetching and running the app again.
  var app = document.getElementById('app');
  if (app) app.setAttribute('dir', lang() === 'ar' ? 'rtl' : 'ltr');
  if (typeof SHELL_SIG !== 'undefined') SHELL_SIG = null;
  if (typeof closeModal === 'function') closeModal();
  if (typeof window.zfLifecycleRepaint === 'function' && window.zfLifecycleRepaint()) return;
  if (document.querySelector('.shell.ev-admin') && typeof goAdmin === 'function') { goAdmin(S.adminPage || 'dashboard'); return; }
  if (typeof S !== 'undefined' && S.role === 'member' && typeof renderMember === 'function') { renderMember(); return; }
  if (document.querySelector('.landing') && typeof renderLanding === 'function') { renderLanding(); return; }
  // Any other screen (sign-in, a failure card): the old reload is still the
  // safe answer there.
  location.reload();
};
function t(key) {
  var entry = LANDING_COPY[key];
  if (!entry) return '';
  return entry[landingLang()] || entry.en || '';
}
// A member record can be missing things: no weight yet, no water goal, no
// measurements. A screen must say so in words, never print NaN, undefined or null
// at the person reading it.
function safeNum(value) {
  var n = Number(value);
  return isFinite(n) ? n : null;
}
function litres(ml, digits) {
  var n = safeNum(ml);
  return n === null ? null : (n / 1000).toFixed(digits);
}
// The landing page's headline: the same family as the app, set larger and
// heavier. The hierarchy comes from size and weight, not from a second typeface.
function landingHeadline(text, size) {
  return '<div style="font-family:\'IBM Plex Sans Arabic\',\'IBM Plex Sans\',system-ui,sans-serif;font-size:' + size + ';line-height:1.2;font-weight:700;margin:0 0 .7rem">' + esc(text) + '</div>';
}
function renderLanding() {
  var lang = landingLang();
  document.documentElement.lang = lang;
  document.documentElement.dir = lang === 'ar' ? 'rtl' : 'ltr';
  var app = document.getElementById('app');
  if (!app) return;
  // The shell pins dir="ltr" in the markup, which would keep every row in
  // left-to-right order even on an Arabic page. The container follows the page.
  app.setAttribute('dir', lang === 'ar' ? 'rtl' : 'ltr');
  app.setAttribute('lang', lang);
  var faqKeys = [1, 2, 3, 4];
  var html = '' +
    '<div class="landing" style="max-width:980px;margin:0 auto;padding:1.2rem 1.1rem 3rem">' +
      '<div style="display:flex;justify-content:space-between;align-items:center;gap:.8rem;margin-bottom:1.6rem">' +
        '<strong style="font-size:1.05rem">ZF Coaching</strong>' +
        (window.zfTheme ? window.zfTheme.button('btn sm zf-top-icon') : '') +
        '<button class="btn sm" data-landing-lang="' + (lang === 'ar' ? 'en' : 'ar') + '" style="min-height:2.75rem;min-width:2.75rem">' + (lang === 'ar' ? 'English' : 'عربي') + '</button>' +
      '</div>' +
      '<p style="font-size:.82rem;letter-spacing:.08em;text-transform:uppercase;color:var(--ink-3);margin-bottom:.4rem">' + esc(t('hero.eyebrow')) + '</p>' +
      landingHeadline(t('hero.h1'), '2.2rem') +
      '<p style="font-size:1.02rem;color:var(--ink-2);margin:0 0 1.1rem">' + esc(t('hero.sub')) + '</p>' +
      '<div style="display:flex;gap:.6rem;flex-wrap:wrap;margin-bottom:.5rem">' +
        '<button class="btn primary" data-landing-act="start">' + esc(t('hero.cta.primary')) + '</button>' +
        '<button class="btn" data-landing-act="browse">' + esc(t('hero.cta.secondary')) + '</button>' +
      '</div>' +
      '<p style="font-size:.86rem;color:var(--ink-3);margin-bottom:2rem">' + esc(t('hero.note')) + '</p>' +

      '<h2 class="u-fs-1_25rem_m-0-0-_8rem">' + esc(t('what.title')) + '</h2>' +
      '<div style="display:grid;gap:.8rem;margin-bottom:2rem">' +
        [1, 2, 3].map(function (n) {
          return '<div class="card" style="padding:1rem"><h3 style="margin:0 0 .3rem;font-size:1rem">' + esc(t('what.' + n + '.title')) + '</h3>' +
            '<p style="margin:0;color:var(--ink-2);font-size:.92rem">' + esc(t('what.' + n + '.body')) + '</p></div>';
        }).join('') +
      '</div>' +

      '<h2 class="u-fs-1_25rem_m-0-0-_8rem">' + esc(t('gets.title')) + '</h2>' +
      '<div style="display:grid;gap:.8rem;margin-bottom:2rem">' +
        [1, 2, 3, 4].map(function (n) {
          return '<div><h3 style="margin:0 0 .2rem;font-size:1rem">' + esc(t('gets.' + n + '.title')) + '</h3>' +
            '<p style="margin:0;color:var(--ink-2);font-size:.92rem">' + esc(t('gets.' + n + '.body')) + '</p></div>';
        }).join('') +
      '</div>' +

      '<h2 class="u-fs-1_25rem_m-0-0-_8rem">' + esc(t('how.title')) + '</h2>' +
      '<ol style="margin:0 0 2rem;padding-inline-start:1.2rem;color:var(--ink-2)">' +
        [1, 2, 3].map(function (n) {
          return '<li class="u-mb-_6rem"><strong style="color:var(--ink)">' + esc(t('how.' + n + '.title')) + '</strong><br />' + esc(t('how.' + n + '.body')) + '</li>';
        }).join('') +
      '</ol>' +

      '<h2 class="u-fs-1_25rem_m-0-0-_8rem">' + esc(t('faq.title')) + '</h2>' +
      '<div style="margin-bottom:2rem">' +
        faqKeys.map(function (n) {
          return '<details style="border-top:1px solid var(--line);padding:.7rem 0">' +
            '<summary style="cursor:pointer;font-weight:600">' + esc(t('faq.' + n + '.q')) + '</summary>' +
            '<p style="margin:.5rem 0 0;color:var(--ink-2);font-size:.92rem">' + esc(t('faq.' + n + '.a')) + '</p></details>';
        }).join('') +
      '</div>' +

      '<div class="card" style="padding:1.1rem;text-align:center">' +
        '<h2 style="font-size:1.2rem;margin:0 0 .4rem">' + esc(t('close.h2')) + '</h2>' +
        '<p style="color:var(--ink-2);margin:0 0 .8rem">' + esc(t('close.body')) + '</p>' +
        '<button class="btn primary" data-landing-act="start">' + esc(t('close.cta')) + '</button>' +
      '</div>' +
      '<footer class="app-legal-footer" style="margin-top:2.2rem">' +
        '<a href="legal/privacy.html">' + esc(t('footer.privacy')) + '</a>' +
        '<a href="legal/terms.html">' + esc(t('footer.terms')) + '</a>' +
        '<a href="legal/medical-disclaimer.html">' + esc(t('footer.medical')) + '</a>' +
        '<span class="legal-rights">' + esc(t('footer.rights').replace('{year}', String(new Date().getFullYear()))) + '</span>' +
      '</footer>' +
    '</div>';
  app.innerHTML = html;
}

// Browse mode: a sample session the server refuses every write from.
var BROWSE_KEY = 'zf.browse';
function enterBrowse() {
  return API.post('/api/public/browse', {}).then(function (res) {
    API.save(res.token);
    try { localStorage.setItem(BROWSE_KEY, '1'); } catch (err) { /* banner then only for this visit */ }
    window.location.reload();
  }, function (err) {
    apiErrorToast(err);
  });
}
function browseBanner() {
  var on = false;
  try { on = localStorage.getItem(BROWSE_KEY) === '1'; } catch (err) { on = false; }
  if (!on) return;
  var lang = landingLang();
  var existing = document.getElementById('browse-banner');
  if (existing) return;
  var bar = document.createElement('div');
  bar.id = 'browse-banner';
  bar.style.cssText = 'position:fixed;top:0;left:0;right:0;z-index:9999;background:#1f2937;color:#fff;font:600 12.5px/1.3 system-ui,sans-serif;padding:.45rem .8rem;display:flex;gap:.6rem;align-items:center;justify-content:center;flex-wrap:wrap';
  bar.innerHTML = '<span>' + esc(t('browse.banner')) + '</span>' +
    '<button data-browse-exit="1" style="background:transparent;border:1px solid rgba(255,255,255,.5);color:#fff;border-radius:6px;padding:.2rem .7rem;min-height:2.75rem;cursor:pointer;font:inherit">' + esc(t('browse.exit')) + '</button>';
  document.body.appendChild(bar);
  document.body.style.paddingTop = '2.2rem';
}

function boot() {
  clearDemoData();
  if (!window.__zfPointerDrag) { window.__zfPointerDrag = true; zfInstallPointerDrag(); }
  if (!window.__zfTapToAdd) { window.__zfTapToAdd = true; zfInstallTapToAdd(); }
  if (!window.__zfHydrateFiles) {
    window.__zfHydrateFiles = true;
    var zfHydrateQueued = false;
    new MutationObserver(function () {
      if (zfHydrateQueued) return;
      zfHydrateQueued = true;
      requestAnimationFrame(function () { zfHydrateQueued = false; zfHydrateFiles(); });
    }).observe(document.body, { childList: true, subtree: true });
    zfHydrateFiles();
  }
  // No session means the landing page: the pitch, then either sign-up or browse
  // mode. There is no build that skips this.
  // No stored token decides this any more: the cookie either opens the session
  // or it does not, and the server is the one who says so.
  API.get('/api/auth/session').then(function (body) {
    var session = sessionShape(body);
    if (!session) { renderSessionUnreadable(); return; }
    ACCOUNT = session.account;
    applySettings(session.settings || {});
    if (session.account.role === 'member') {
      // Not active yet (waiting for the owner, turned down, or paused): the
      // request screen, not the app. The server refuses the app's own calls
      // until then anyway; this only shows him where he stands.
      window.MY_LIFECYCLE = session.lifecycle || null;
      if (session.lifecycle && session.lifecycle.status !== 'active' && typeof renderLifecycle === 'function') {
        S.role = 'member';
        S.accountRole = 'member';
        renderLifecycle(session.lifecycle);
        return;
      }
      MEMBER = session.member;
      // The session answer carries his whole record, so the first tab he opens
      // does not need to read it again (it used to, straight after this).
      if (typeof MEMBER_FETCHED_AT !== 'undefined') MEMBER_FETCHED_AT = Date.now();
      S.role = 'member';
      S.accountRole = 'member';
      S.memberEmail = MEMBER.e;
      S.memberPage = 'home';
      trackMember(MEMBER, 'me');
      browseBanner();
      renderMember();
      return;
    }
    S.role = 'admin';
    // The console is the same shell for the owner and a coach; what differs is
    // which screens the server will serve. Keep the account's real role so the UI
    // can tell the truth about it instead of calling every non-member an owner.
    S.accountRole = session.account.role;
    S.adminPage = 'dashboard';
    // The lists the screens read come from the server before the first screen is
    // built, so a value the admin added is on the first paint and not the second.
    return loadListOptions().then(function () {
      return loadAdminScreen('dashboard');
    }).then(function () { renderAdminNow(); });
  }).catch(function (err) {
    console.error('boot failed', err && err.stack || err);
    // Only a session the server actually refused is gone. Anything else (a
    // deploy in flight, one 500 on the dashboard, a dropped connection) used to
    // wipe a valid thirty-day token and throw the owner back to the door, which
    // is why every update looked like it had signed him out and cost him a
    // password reset he did not need. Keep the token and offer the retry.
    if (err && (err.status === 401 || err.code === 'unauthorized')) {
      API.save('');
      renderLanding();
      return;
    }
    renderBootFailure(err);
  });
}

// The session is still good; the screen just could not be built this second.
function renderBootFailure(err) {
  var app = document.getElementById('app');
  if (!app) return;
  var message = (err && err.message) || tr('account.appCouldNotLoad');
  app.innerHTML = '<div style="max-width:34rem;margin:12vh auto;text-align:center;padding:0 1.2rem">' +
    '<h2 style="margin:0 0 .6rem">' + esc(message) + '</h2>' +
    '<p style="color:var(--ink-2);margin:0 0 1.1rem">' + tr('boot.sessionKept') + '</p>' +
    '<button class="btn primary" id="boot-retry">' + tr('boot.tryAgain') + '</button></div>';
  var button = document.getElementById('boot-retry');
  if (button) button.addEventListener('click', function () { window.location.reload(); });
}

// The server answered, but not with a session. That is a bad read, not a
// sign-out: the cookie may still be good, and the last thing to do is throw the
// person out. Say what happened, keep the retry, and leave a way in by hand.
function renderSessionUnreadable() {
  var app = document.getElementById('app');
  if (!app) return;
  app.innerHTML = '<div style="max-width:34rem;margin:12vh auto;text-align:center;padding:0 1.2rem">' +
    '<h2 style="margin:0 0 .6rem">' + esc(tr('boot.sessionUnreadable')) + '</h2>' +
    '<p style="color:var(--ink-2);margin:0 0 1.1rem">' + esc(tr('boot.sessionUnreadableHint')) + '</p>' +
    '<button class="btn primary" id="boot-retry">' + esc(tr('boot.tryAgain')) + '</button> ' +
    '<button class="btn" id="boot-signin">' + esc(tr('boot.signInAgain')) + '</button></div>';
  var retry = document.getElementById('boot-retry');
  if (retry) retry.addEventListener('click', function () { window.location.reload(); });
  var signIn = document.getElementById('boot-signin');
  if (signIn) signIn.addEventListener('click', function () { API.save(''); renderLanding(); });
}

/* ---------------------------------------------------------------- search debounce */
var searchTimer = null;
document.addEventListener('input', function (event) {
  var id = event.target && event.target.id;
  if (id !== 'user-q' && id !== 'inbox-q') return;
  clearTimeout(searchTimer);
  searchTimer = setTimeout(function () {
    if (S.role !== 'admin') return;
    refreshAdmin(S.adminPage).then(function () {
      var input = document.getElementById(id);
      if (input) { input.focus(); input.setSelectionRange(input.value.length, input.value.length); }
    });
  }, 300);
}, true);

window.ZF = {
  api: API,
  flush: flushChanges,
  refresh: refreshAdmin,
  get member() { return MEMBER; },
  get client() { return CLIENT; },
  get settings() { return SETTINGS; },
  get dashboard() { return DASH; },
  get counts() { return COUNTS; },
  logout: logout
};

    boot();
    
