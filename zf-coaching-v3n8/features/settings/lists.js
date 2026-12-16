// The fixed lists: the vocabulary the app stores in English and reads in the
// reader's language - muscles, tags, difficulty levels, lead sources, payment
// methods and the rest. They were written into the code, so the owner could not
// add a muscle or retire a tag without a deploy. The server keeps them as rows
// now and hands back every list in one answer, with both labels and the order.

var ZF_LISTS = { loaded: false, loading: false, kinds: {}, usage: {}, count: 0, error: '' };

// Every list the server has, named the way the screen names it.
var LIST_KIND_KEYS = {
  'muscle': 'lists.kind.muscle',
  'exercise-category': 'lists.kind.exerciseCategory',
  'library-tag': 'lists.kind.libraryTag',
  'difficulty': 'lists.kind.difficulty',
  'body-measurement': 'lists.kind.bodyMeasurement',
  'lead-source': 'lists.kind.leadSource',
  'lead-status': 'lists.kind.leadStatus',
  'document-type': 'lists.kind.documentType',
  'payment-method': 'lists.kind.paymentMethod',
  'currency': 'lists.kind.currency',
  'task-type': 'lists.kind.taskType',
  'section-format': 'lists.kind.sectionFormat',
  'ticket-priority': 'lists.kind.ticketPriority',
  'ticket-type': 'lists.kind.ticketType',
  'recipe-category': 'lists.kind.recipeCategory',
  'diet-tag': 'lists.kind.dietTag',
  'calorie-tag': 'lists.kind.calorieTag'
};

function listKindLabel(kind) {
  var key = LIST_KIND_KEYS[kind];
  if (!key) return kind;
  var word = tr(key);
  return word === key ? kind : word;
}

// A list value is shown in the reader's language: the server sends both labels
// beside the stored value, so nothing is translated here.
function listOptionLabel(option) {
  if (!option) return '';
  var chosen = window.lang() === 'en' ? (option.labelEn || option.labelAr) : (option.labelAr || option.labelEn);
  return chosen || option.value || option.n || '';
}

function listKindRows(kind) {
  var rows = (ZF_LISTS.kinds || {})[kind] || [];
  return rows.slice().sort(function (a, b) {
    var pa = a.position == null ? 0 : Number(a.position);
    var pb = b.position == null ? 0 : Number(b.position);
    if (pa !== pb) return pa - pb;
    return String(listOptionLabel(a)).localeCompare(String(listOptionLabel(b)));
  });
}

function zfListsLoad(force, lean) {
  // lean: the lists only, without how many records use each value. Opening the
  // console needs the words; only the lists screen needs the usage, and counting
  // it is twenty-two reads. The lists screen asks again without lean and gets it.
  var needUsage = !lean && !ZF_LISTS.usageLoaded;
  if (ZF_LISTS.loading) return Promise.resolve();
  if (ZF_LISTS.loaded && !force && !needUsage) return Promise.resolve();
  ZF_LISTS.loading = true;
  // The lists and how many records use each value arrive together: a value that
  // is in use says so before the coach presses delete, instead of the server
  // refusing afterwards.
  return Promise.all([
    API.get('/api/lists'),
    lean ? Promise.resolve(null) : API.get('/api/lists/usage').catch(function () { return null; })
  ]).then(function (answers) {
    var data = answers[0];
    ZF_LISTS.kinds = (data && data.kinds) || {};
    if (!lean) {
      ZF_LISTS.usage = (answers[1] && answers[1].usage) || {};
      ZF_LISTS.usageLoaded = !!answers[1];
    }
    ZF_LISTS.count = (data && data.count) || 0;
    ZF_LISTS.loaded = true;
    ZF_LISTS.loading = false;
    ZF_LISTS.error = '';
    renderAdmin();
  }, function (err) {
    ZF_LISTS.loading = false;
    ZF_LISTS.error = err && err.message ? err.message : tr('errors.network');
    renderAdmin();
  });
}

function zfListsRefresh() {
  ZF_LISTS.loaded = false;
  ZF_LISTS.usage = {};
  ZF_LISTS.usageLoaded = false;
  return zfListsLoad(true);
}

function zfListsPatch(option, patch) {
  return API.patch('/api/r/list-options/' + encodeURIComponent(option.id), patch).then(function () {
    return zfListsRefresh();
  }).catch(function (err) {
    apiErrorToast(err);
    return zfListsRefresh();
  });
}

// A value in use is not deleted: the server refuses and says how many records
// still carry it, so the offer is to switch it off, which keeps those records
// reading the same word.
function zfListsDelete(option, kind) {
  confirmDelete(tr('lists.value'), listOptionLabel(option), function () {
    API.del('/api/r/list-options/' + encodeURIComponent(option.id)).then(function () {
      toast(tr('lists.deleted', { name: listOptionLabel(option) }));
      return zfListsRefresh();
    }).catch(function (err) {
      var code = err && err.code;
      if (code === 'in_use') {
        var count = 0;
        var found = /(\d+)\s+record/i.exec((err && err.message) || '');
        if (found) count = Number(found[1]) || 0;
        openModal(modalHead(tr('lists.inUseTitle')) +
          '<p style="color:var(--ink-2);line-height:1.6">' + esc(tr('lists.stillUsed', { name: listOptionLabel(option), count: count })) + '</p>' +
          '<div class="dlg-foot"><span class="spacer"></span>' +
          '<button class="btn" type="button" data-close>' + tr('label.cancel') + '</button>' +
          '<button class="btn primary" type="button" id="list-inuse-off">' + tr('lists.switchOffInstead') + '</button></div>');
        bindActions();
        var off = document.getElementById('list-inuse-off');
        if (off) off.addEventListener('click', function () {
          closeModal();
          zfListsPatch(option, { active: false }).then(function () {
            toast(tr('lists.turnedOff', { name: listOptionLabel(option) }));
          });
        });
        return;
      }
      if (code === 'already_exists') { toast(tr('lists.exists')); return; }
      apiErrorToast(err);
    });
  }, tr('lists.deleteWarning'));
}

function zfListsAdd(kind) {
  var rows = listKindRows(kind);
  var nextPosition = rows.reduce(function (max, row) {
    var value = row.position == null ? 0 : Number(row.position);
    return value > max ? value : max;
  }, -1) + 1;
  openEntityEditor({
    title: tr('lists.addTitle', { list: listKindLabel(kind) }),
    saveLabel: tr('lists.addSave'),
    description: tr('lists.addHint'),
    fields: [
      { key: 'labelAr', label: tr('lists.labelAr'), required: true },
      { key: 'labelEn', label: tr('lists.labelEn') },
      { key: 'position', label: tr('lists.position'), type: 'number', value: nextPosition }
    ],
    values: { position: nextPosition },
    onSave: function (values) {
      var labelAr = String(values.labelAr || '').trim();
      var labelEn = String(values.labelEn || '').trim();
      if (!labelAr) { toast(tr('lists.labelArRequired')); return; }
      var position = values.position === '' || values.position == null ? nextPosition : Number(values.position);
      API.post('/api/r/list-options', {
        kind: kind,
        n: labelEn || labelAr,
        labelAr: labelAr,
        labelEn: labelEn || labelAr,
        position: position,
        active: true
      }).then(function () {
        closeModal();
        toast(tr('lists.added', { name: labelAr }));
        return zfListsRefresh();
      }).catch(function (err) {
        if (err && err.code === 'already_exists') { toast(tr('lists.exists')); return; }
        apiErrorToast(err);
      });
    }
  });
}

// Two rows trade places: the order is the list's own column, so a move is two
// writes and the screen reads the order back from the server.
function zfListsMove(kind, option, delta) {
  var rows = listKindRows(kind);
  var at = -1;
  rows.forEach(function (row, idx) { if (row.id === option.id) at = idx; });
  var other = rows[at + delta];
  if (at < 0 || !other) return;
  var mine = option.position == null ? at : Number(option.position);
  var theirs = other.position == null ? at + delta : Number(other.position);
  if (mine === theirs) { theirs = mine + delta; }
  API.patch('/api/r/list-options/' + encodeURIComponent(option.id), { position: theirs }).then(function () {
    return API.patch('/api/r/list-options/' + encodeURIComponent(other.id), { position: mine });
  }).then(zfListsRefresh).catch(function (err) {
    apiErrorToast(err);
    return zfListsRefresh();
  });
}

// What a stored value is called in the reader's language, from the list the
// server owns. An empty answer means the page's own dictionary knows this one.
function listValueLabel(kind, value) {
  if (value == null || value === '') return '';
  var rows = (ZF_LISTS.kinds || {})[kind] || [];
  var wanted = String(value).trim().toLowerCase();
  var found = null;
  rows.forEach(function (row) {
    var rowValue = String(row.value == null ? row.n : row.value).trim().toLowerCase();
    if (rowValue === wanted) found = row;
  });
  return found ? listOptionLabel(found) : '';
}

function listUsedCount(kind, option) {
  var byValue = (ZF_LISTS.usage || {})[kind] || {};
  var key = option && (option.value || option.n);
  var count = key == null ? 0 : Number(byValue[key]);
  return isFinite(count) ? count : 0;
}

// How many records still carry a value, said the way Arabic counts: one, two,
// then the number with its noun.
function listUsedText(count) {
  if (count === 1) return tr('lists.usedInOne');
  if (count === 2) return tr('lists.usedInTwo');
  return tr('lists.usedIn', { count: count });
}

function zfListsSection(kind) {
  var rows = listKindRows(kind);
  var activeCount = rows.filter(function (row) { return row.active !== false; }).length;
  return '<div class="list-card" style="border:1px solid var(--line);border-radius:12px;padding:.9rem;margin-bottom:.9rem">' +
    '<div style="display:flex;align-items:center;gap:.6rem;margin-bottom:.6rem">' +
      '<strong style="font-size:.98rem">' + esc(listKindLabel(kind)) + '</strong>' +
      '<span style="color:var(--ink-3);font-size:.8rem">' + esc(tr('lists.activeCount', { count: countLabel(activeCount, 'value') })) + '</span>' +
      '<span class="spacer" style="flex:1"></span>' +
      '<button class="btn sm" data-list-add="' + esc(kind) + '">' + tr('lists.add') + '</button>' +
    '</div>' +
    (rows.length ? rows.map(function (row, idx) {
      var off = row.active === false;
      var used = listUsedCount(kind, row);
      return '<div style="display:flex;align-items:center;gap:.5rem;padding:.4rem 0;border-top:1px solid var(--line)">' +
        '<span style="min-width:0;flex:1;' + (off ? 'opacity:.55' : '') + '">' + esc(listOptionLabel(row)) +
          ' <span style="color:var(--ink-3);font-size:.76rem">· ' + esc(row.value || row.n || '') + '</span>' +
          (used ? ' <span class="badge grey" style="font-size:.68rem" title="' + esc(listUsedText(used)) + '">' + esc(listUsedText(used)) + '</span>' : '') +
          (off ? ' <span class="badge grey" style="font-size:.68rem">' + esc(tr('lists.off')) + '</span>' : '') + '</span>' +
        '<button class="ev-icon-btn" data-list-move="' + esc(kind) + '" data-list-id="' + esc(row.id) + '" data-list-delta="-1"' + (idx === 0 ? ' disabled' : '') + ' title="' + tr('lists.moveUp') + '" aria-label="' + tr('lists.moveUp') + '">▲</button>' +
        '<button class="ev-icon-btn" data-list-move="' + esc(kind) + '" data-list-id="' + esc(row.id) + '" data-list-delta="1"' + (idx === rows.length - 1 ? ' disabled' : '') + ' title="' + tr('lists.moveDown') + '" aria-label="' + tr('lists.moveDown') + '">▼</button>' +
        '<button class="btn ghost sm" data-list-toggle="' + esc(kind) + '" data-list-id="' + esc(row.id) + '">' + (off ? tr('lists.turnOn') : tr('lists.turnOff')) + '</button>' +
        '<button class="btn ghost sm" data-list-delete="' + esc(kind) + '" data-list-id="' + esc(row.id) + '">' + tr('label.delete') + '</button>' +
      '</div>';
    }).join('') : '<p style="color:var(--ink-3);font-size:.88rem;padding:.4rem 0">' + tr('lists.empty') + '</p>') +
  '</div>';
}

function pageListOptions() {
  zfListsLoad();
  var kinds = Object.keys(ZF_LISTS.kinds || {});
  var body;
  if (ZF_LISTS.error) {
    body = '<p style="color:var(--ink-2)">' + esc(ZF_LISTS.error) + '</p>' +
      '<button class="btn" data-list-reload>' + tr('lists.reload') + '</button>';
  } else if (!ZF_LISTS.loaded) {
    body = '<p style="color:var(--ink-3)">' + tr('lists.loading') + '</p>';
  } else if (!kinds.length) {
    body = '<p style="color:var(--ink-3)">' + tr('lists.none') + '</p>';
  } else {
    body = kinds.map(zfListsSection).join('');
  }
  return '<div class="page-head" style="margin-bottom:.7rem"><div><h1>' + tr('lists.title') + '</h1>' +
      '<p style="color:var(--ink-2);font-size:.9rem;max-width:640px;line-height:1.6">' + tr('lists.intro') + '</p></div></div>' +
    body;
}

// The buttons live in HTML the screen redraws, so one listener on the document
// serves them all; the guard keeps a second binding off the page.
function zfListsFindOption(kind, id) {
  var rows = (ZF_LISTS.kinds || {})[kind] || [];
  var found = null;
  rows.forEach(function (row) { if (row.id === id) found = row; });
  return found;
}

function bindListActions() {
  if (window.ZF_LISTS_BOUND) return;
  window.ZF_LISTS_BOUND = true;
  document.addEventListener('click', function (event) {
    var target = event.target.closest ? event.target.closest('[data-list-add],[data-list-toggle],[data-list-delete],[data-list-move],[data-list-reload]') : null;
    if (!target) return;
    if (target.hasAttribute('data-list-reload')) { zfListsRefresh(); return; }
    var kind = target.getAttribute('data-list-add') || target.getAttribute('data-list-toggle') ||
      target.getAttribute('data-list-delete') || target.getAttribute('data-list-move');
    if (!kind) return;
    if (target.hasAttribute('data-list-add')) { zfListsAdd(kind); return; }
    var option = zfListsFindOption(kind, target.getAttribute('data-list-id'));
    if (!option) return;
    if (target.hasAttribute('data-list-toggle')) {
      var next = option.active === false;
      zfListsPatch(option, { active: next }).then(function () {
        toast(next ? tr('lists.turnedOn', { name: listOptionLabel(option) }) : tr('lists.turnedOff', { name: listOptionLabel(option) }));
      });
      return;
    }
    if (target.hasAttribute('data-list-delete')) { zfListsDelete(option, kind); return; }
    zfListsMove(kind, option, Number(target.getAttribute('data-list-delta')) || 0);
  });
}

bindListActions();
