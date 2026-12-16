// Importing clients from a file.
    function runImport() {
      var txt = (document.getElementById('imp-text') || {}).value || '';
      var lines = txt.split(/\n/).map(function (l) { return l.trim(); }).filter(Boolean);
      var added = 0;
      lines.forEach(function (l) {
        var p = l.split(',').map(function (x) { return x.trim(); });
        if (p.length >= 3 && p[0].toLowerCase() !== 'name') {
          var importedRow = normalizeMember({ n: p[0], e: p[1], ph: p[2], sub: 'Premium · Monthly', coach: '', color: 'blue', code: nextMemberCode(), cat: 'Online', groups: [], medical: '', paid: 'Not yet', joinedDate: todayStr(), lastLoginDate: todayStr(), forms: { welcome: 'Not sent', initial: 'Pending', checkin: null, checkins: [] }, lw: null, ld: null, archived: false }); renewSubscription(importedRow); USERS.unshift(importedRow);
          added++;
        }
      });
      closeModal(); S.adminPage = 'users'; renderAdmin();
      pushUnsyncedClientsToServer();
      toast(added ? tr('import.importedClients', { count: countLabel(added, 'client') }) : tr('import.addOneFirst'));
    }





    function visibleCardBlocks() {
      return CARD_LAYOUT.filter(function (item) { return !item.hidden; });
    }
    function saveCardLayout(next, message) {
      CARD_LAYOUT = next;
      renderAdmin();
      API.put('/api/card-layout', {
        blocks: next.map(function (item) { return { block: item.block, hidden: !!item.hidden }; })
      }).then(function (data) {
        CARD_LAYOUT = data.blocks;
        renderAdmin();
        if (message) toast(message);
      }, function (err) {
        toast(tr('toast.cardLayoutNotSaved', { reason: (err && err.message ? err.message : tr('toast.unknownError')) }));
      });
    }
    function moveCardBlock(block, direction) {
      var shown = visibleCardBlocks();
      var at = shown.map(function (item) { return item.block; }).indexOf(block);
      if (at < 0) return;
      var target = at + direction;
      if (target < 0 || target >= shown.length) return;
      var order = CARD_LAYOUT.slice();
      var from = order.indexOf(shown[at]);
      var to = order.indexOf(shown[target]);
      var moved = order.splice(from, 1)[0];
      order.splice(to, 0, moved);
      order.forEach(function (item, idx) { item.position = idx; });
      saveCardLayout(order, tr('clientUi.blockMoved', { block: CARD_BLOCK_LABELS[block], direction: direction < 0 ? tr('clientUi.up') : tr('clientUi.down') }));
    }
    function setCardBlockHidden(block, hidden) {
      var order = CARD_LAYOUT.map(function (item) {
        return { block: item.block, position: item.position, hidden: item.block === block ? hidden : !!item.hidden };
      });
      saveCardLayout(order, hidden ? tr('clientUi.blockOff', { block: CARD_BLOCK_LABELS[block] }) : tr('clientUi.blockBack', { block: CARD_BLOCK_LABELS[block] }));
    }
    function cardBlockPicker() {
      var hidden = CARD_LAYOUT.filter(function (item) { return item.hidden; });
      if (!hidden.length) { toast(tr('cardLayout.allOnCard')); return; }
      openModal(modalHead(tr('cardLayout.addBack')) +
        '<p style="color:var(--ink-2);font-size:.9rem">These are off the card right now. Add one back and it returns to the place it had on the card; then you can move it with the arrows.</p>' +
        '<div style="display:grid;gap:.5rem;margin-top:.6rem">' +
        hidden.map(function (item) {
          return '<button type="button" class="btn sm" data-card-add="' + item.block + '" style="justify-content:space-between">' +
            '<span>' + esc(CARD_BLOCK_LABELS[item.block] || item.block) + '</span><span>+ Add</span></button>';
        }).join('') + '</div>');
      Array.prototype.slice.call(document.querySelectorAll('[data-card-add]')).forEach(function (btn) {
        btn.addEventListener('click', function () {
          closeModal();
          setCardBlockHidden(btn.getAttribute('data-card-add'), false);
        });
      });
    }
    // Puts the card's blocks in the coach's order and takes off the hidden ones.
    // Runs after the screen is drawn, so it never touches the block markup itself.
    function applyCardLayout() {
      var grid = document.getElementById('client-card-grid');
      if (!grid || !CARD_LAYOUT.length) return;
      var byBlock = {};
      Array.prototype.slice.call(grid.querySelectorAll('[data-block]')).forEach(function (el) {
        byBlock[el.getAttribute('data-block')] = el;
      });
      CARD_LAYOUT.forEach(function (item) {
        var el = byBlock[item.block];
        if (!el) return;
        if (item.hidden) { if (el.parentNode) el.parentNode.removeChild(el); return; }
        grid.appendChild(el);
      });
      Array.prototype.slice.call(grid.querySelectorAll('[data-block]')).forEach(function (el) {
        var key = el.getAttribute('data-block');
        var bar = document.createElement('div');
        bar.style.cssText = 'display:flex;justify-content:flex-end;gap:.2rem;margin:-.25rem 0 .3rem';
        bar.innerHTML = '<button class="btn ghost sm" data-act="card-block-up" data-block="' + key + '" title="' + tr('exercise.moveUp') + '" aria-label="Move this block up">↑</button>' +
          '<button class="btn ghost sm" data-act="card-block-down" data-block="' + key + '" title="Move down" aria-label="Move this block down">↓</button>' +
          '<button class="btn ghost sm" data-act="card-block-remove" data-block="' + key + '" title="Take off the card" aria-label="Take this block off the card">×</button>';
        el.insertBefore(bar, el.firstChild);
      });
    }
    function clientFilesCard(u, memberIdx, key, title, note, switchedOn) {
      var items = u[key] || [];
      return '<div class="card" style="margin-top:1rem"><div style="display:flex;gap:.6rem;align-items:center;flex-wrap:wrap">' +
        '<h3 style="flex:1">' + title + '</h3>' +
        '<span class="badge ' + (switchedOn ? 'green' : 'grey') + '">' + (switchedOn ? tr('clientFiles.clientSeesThese') : tr('clientFiles.clientCannotSee')) + '</span>' +
        '<button class="btn primary sm" data-act="client-file-add" data-i="' + memberIdx + '" data-key="' + key + '">' + tr('label.addPlus') + '</button></div>' +
        '<p style="color:var(--ink-2);font-size:.88rem;margin:.5rem 0 .8rem">' + note + '</p>' +
        (items.length ? items.map(function (item, itemIdx) {
          return '<div class="kv"><span><strong>' + esc(item.title || item.n || '') + '</strong><br /><small style="color:var(--ink-3)">' +
            trDate(item.date) + (item.fileName ? ' · ' + esc(item.fileName) : '') + (item.note ? ' · ' + esc(item.note) : '') +
            (item.visibleToClient ? tr('clientUi.shownToClient') : tr('clientUi.youOnly')) + '</small></span>' +
            '<span><button class="btn ghost sm" data-act="client-file-edit" data-i="' + memberIdx + '" data-key="' + key + '" data-file="' + itemIdx + '">' + tr('label.edit') + '</button>' +
            '<button class="btn ghost sm" data-act="client-file-delete" data-i="' + memberIdx + '" data-key="' + key + '" data-file="' + itemIdx + '">' + tr('label.delete') + '</button></span></div>';
        }).join('') : '<p style="color:var(--ink-3);font-size:.9rem">' + tr('clientFiles.nothingFiled') + '</p>') + '</div>';
    }
    function clientFileModal(key, memberIdx, itemIdx) {
      var member = USERS[memberIdx];
      if (!member) return;
      var list = member[key] || (member[key] = []);
      var existing = itemIdx == null ? null : list[itemIdx];
      var label = key === 'medicalResults' ? 'medical result' : 'screenshot';
      openModal(modalHead((existing ? 'Edit ' : 'Add ') + label) +
        '<form id="cf-form" style="display:grid;gap:.85rem">' +
        '<div><label class="field">' + tr('clientUi.titleField') + '</label><input class="input" id="cf-title" required value="' + (existing ? esc(existing.title || existing.n || '') : '') + '" placeholder="' + tr('clientFile.placeholder') + '" /></div>' +
        '<div><label class="field">' + tr('label.date') + '</label><input class="input" id="cf-date" type="date" value="' + esc(existing ? existing.date : todayStr()) + '" /></div>' +
        '<div><label class="field">' + tr('document.fileName') + '</label><input class="input" id="cf-file" value="' + (existing ? esc(existing.fileName || '') : '') + '" placeholder="' + tr('document.storedName') + '" /></div>' +
        '<div><label class="field">' + tr('clientUi.noteField') + '</label><textarea class="input" id="cf-note" rows="3">' + (existing ? esc(existing.note || '') : '') + '</textarea></div>' +
        '<label style="display:flex;gap:.5rem;align-items:center;font-size:.9rem"><input type="checkbox" id="cf-visible"' + (!existing || existing.visibleToClient ? ' checked' : '') + ' />' + tr('clientFile.showWhenOn') + '</label>' +
        '<button class="btn primary" type="submit">' + (existing ? tr('common.saveChanges') : tr('label.save') + ' ' + label) + '</button></form>');
      document.getElementById('cf-form').addEventListener('submit', function (e) {
        e.preventDefault();
        var record = {
          title: document.getElementById('cf-title').value.trim(),
          n: document.getElementById('cf-title').value.trim(),
          date: document.getElementById('cf-date').value || todayStr(),
          fileName: document.getElementById('cf-file').value.trim(),
          note: document.getElementById('cf-note').value.trim(),
          visibleToClient: !!document.getElementById('cf-visible').checked,
        };
        if (existing) Object.assign(existing, record);
        else list.unshift(record);
        closeModal(); renderAdmin();
        toast(existing ? tr('toast.updatedFor', { name: member.n }) : tr('toast.savedFor', { name: member.n }));
      });
    }
    function clientFormsCard(u, i) {
      var f = u.forms || {};
      var checkins = (f.checkins || []).slice().sort(function (a, b) { return a.date < b.date ? 1 : -1; });
      var newest = checkins[0] || null;
      function rowHtml(logo, title, status, statusCls, dateStr, extra) {
        return '<div style="display:flex;gap:.5rem;align-items:flex-start;padding:.5rem 0;border-top:1px solid var(--line)">' +
          '<div style="padding-top:.15rem">' + formLogo(logo) + '</div>' +
          '<div style="flex:1;min-width:0"><div><strong style="font-size:.9rem">' + esc(title) + '</strong> ' +
          '<span class="badge ' + statusCls + '">' + esc(status) + '</span></div>' +
          '<div style="font-size:.8rem;color:var(--ink-3)">' + (dateStr || tr('usersUi.dateNotRecorded')) + '</div>' +
          (extra || '') + '</div></div>';
      }
      var welcomeDate = f.welcomeDate || f.welcomeSentAt || null;
      var initialDate = f.initialDate || null;
      return '<div class="card"><h3 style="margin-bottom:.4rem">' + tr('label.forms') + '</h3>' +
        '<p style="color:var(--ink-2);font-size:.86rem;margin-bottom:.2rem">' + tr('clientForms.explainer') + '</p>' +
        rowHtml('ms', tr('clientForms.welcomeForm'), formState(f.welcome, 'notSent'), f.welcome === 'Done' ? 'green' : f.welcome === 'Sent' ? 'amber' : 'grey',
          welcomeDate ? tr('usersUi.madeOn', { date: trDate(welcomeDate), ago: agoLabel(daysSince(welcomeDate)) }) : null,
          '<div style="display:flex;gap:.35rem;margin-top:.35rem;flex-wrap:wrap">' +
          welcomeLinkHtml(tr('clientForms.openLink'), 'btn ghost sm') +
          '<button class="btn ghost sm" data-act="welcome-send" data-i="' + i + '">' + tr('clientForms.sendOnWhatsApp') + '</button></div>') +
        rowHtml('zf', tr('clientForms.initialForm'), formState(f.initial, 'pending'), f.initial === 'Done' ? 'green' : 'amber',
          initialDate ? tr('usersUi.madeOn', { date: trDate(initialDate), ago: agoLabel(daysSince(initialDate)) }) : null,
          '<div style="margin-top:.35rem">' + (f.initialAnswers
            ? '<button class="btn ghost sm" data-act="initial-answers" data-i="' + i + '">' + tr('clientForms.readAnswers') + '</button>'
            : '<span style="font-size:.8rem;color:var(--ink-3)">' + tr('clientForms.notAnswered') + '</span>') + '</div>') +
        rowHtml('zf', tr('clientForms.weeklyCheckin'), newest ? tr('clientUi.filled') : tr('clientUi.notFilledYet'), newest ? 'green' : 'grey',
          newest ? tr('clientUi.newest', { date: trDate(newest.date), ago: agoLabel(daysSince(newest.date)) }) + (checkins.length > 1 ? tr('clientUi.inTotal', { count: checkins.length }) : '') : null,
          '<div style="display:flex;gap:.35rem;margin-top:.35rem;flex-wrap:wrap">' +
          '<button class="btn ghost sm" data-act="checkin-send" data-i="' + i + '">' + tr('clientForms.sendThisWeek') + '</button></div>') +
        (checkins.length ? '<div style="margin-top:.7rem"><div class="ev-eyebrow" style="margin-bottom:.35rem">' + (checkins.length > 1 ? tr('clientForms.everyCheckin') : tr('clientForms.whatHeAnswered')) + '</div>' + checkinComparisonHtml(u) + '</div>' : '') +
        '</div>';
    }
    function tagPickerHtml(selected) {
      return exerciseTags().map(function (tag) {
        var on = (selected || []).indexOf(tag) > -1;
        return '<label style="display:inline-flex;align-items:center;gap:.35rem;font-size:.86rem;white-space:nowrap">' +
          '<input type="checkbox" data-extag="' + esc(tag) + '"' + (on ? ' checked' : '') + ' /> ' + esc(dietTagLabel(tag)) + '</label>';
      }).join('');
    }
    function selectedExerciseTags() {
      return Array.prototype.slice.call(document.querySelectorAll('[data-extag]'))
        .filter(function (box) { return box.checked; })
        .map(function (box) { return box.getAttribute('data-extag'); });
    }
    function createExerciseModal(editIdx, preset) {
      var existing = editIdx == null ? null : EXERCISES_LIB[editIdx];
      var colors = { Chest: '#0b5cff', Back: '#475569', Legs: '#64748b', Shoulders: '#94a3b8', Arms: '#718096', Core: '#64748b', Cardio: '#64748b' };
      var alternates = existing ? (existing.alternates || []).slice() : [];
      var imageNames = existing ? (existing.images || []).slice() : [];
      function alternateRows() {
        if (!alternates.length) return '<p style="color:var(--ink-3);font-size:.86rem">' + tr('exForm.noAlternates') + '</p>';
        return alternates.map(function (name, idx) {
          return '<div class="kv" draggable="true" data-alt-row="' + idx + '" style="cursor:grab"><span>⠿ ' + esc(name) + '</span><span>' +
            '<button type="button" class="btn ghost sm" data-alt-up="' + idx + '" aria-label="' + tr('formBuilder.moveUp') + '">↑</button>' +
            '<button type="button" class="btn ghost sm" data-alt-down="' + idx + '" aria-label="' + tr('formBuilder.moveDown') + '">↓</button>' +
            '<button type="button" class="btn ghost sm" data-alt-remove="' + idx + '" aria-label="' + tr('label.remove') + '">×</button></span></div>';
        }).join('');
      }
      openModal(modalHead(existing ? tr('exForm.editTitle') : tr('exForm.addTitle')) +
      '<form id="ce-form"><div class="grid c2" style="gap:1.4rem;align-items:start">' +
      '<div style="display:grid;gap:.85rem">' +
        '<div><label class="field">' + tr('exForm.name') + '</label><input class="input" id="ce-name" required placeholder="' + tr('exForm.name') + '" value="' + (existing ? esc(existing.n) : '') + '" /></div>' +
        '<div><label class="field">' + tr('diff.title') + '</label><select class="input" id="ce-difficulty">' +
          DIFFICULTY_LEVELS.map(function (level) {
            var on = existing ? existing.difficulty === level : (preset && preset.difficulty === level);
            return '<option value="' + esc(level) + '"' + (on ? ' selected' : '') + '>' + esc(diffLevelLabel(level)) + '</option>';
          }).join('') + '</select></div>' +
        '<div><label class="field">' + tr('exerciseModal.muscleGroup') + '</label><div style="display:flex;gap:.5rem"><select class="input" id="ce-muscle" style="flex:1">' +
          optionListLabelledHtml(MUSCLE_GROUPS, existing ? existing.muscle : '', muscleLabel) + '</select>' +
          '<button type="button" class="btn sm" id="ce-add-muscle">+ ' + tr('exForm.addMuscle') + '</button></div></div>' +
        '<div><label class="field">' + tr('label.category') + '</label><div style="display:flex;gap:.5rem"><select class="input" id="ce-cat" style="flex:1">' +
          optionListLabelledHtml(EXERCISE_CATEGORIES, existing ? existing.exCat : '', exerciseCategoryLabel) + '</select>' +
          '<button type="button" class="btn sm" id="ce-add-category">+ ' + tr('exForm.addCategory') + '</button></div></div>' +
        '<div><label class="field">' + tr('label.equipment') + '</label><input class="input" id="ce-equip" placeholder="' + tr('exForm.equipHint') + '" value="' + (existing ? esc(existing.equip || '') : '') + '" /></div>' +
        '<div><label class="field">' + tr('label.tags') + '<span style="font-weight:500;text-transform:none;letter-spacing:0">' + tr('exForm.pickTwo') + '</span></label>' +
          '<div id="ce-tag-set" style="display:flex;flex-wrap:wrap;gap:.4rem .9rem;margin:.35rem 0">' + tagPickerHtml(existing ? (existing.tags || []) : []) + '</div>' +
          '<div style="display:flex;gap:.5rem"><input class="input" id="ce-tag-new" placeholder="' + tr('exForm.newTagHint') + '" style="flex:1" />' +
          '<button type="button" class="btn sm" id="ce-tag-add">+ ' + tr('exForm.addTag') + '</button></div>' +
          '<p style="font-size:.8rem;color:var(--ink-3);margin-top:.3rem">' + tr('exForm.tagNote') + '</p></div>' +
        '<div><label class="field">' + tr('exForm.instructions') + '<span style="font-weight:500;text-transform:none;letter-spacing:0">' + tr('exForm.instructionsHint') + '</span></label><textarea class="input" id="ce-steps" rows="3" placeholder="' + tr('exForm.instructionsPlaceholder') + '">' + (existing ? esc(existing.steps.join('\n')) : '') + '</textarea></div>' +
        '<div><label class="field">' + tr('exForm.alternates') + '</label><div id="ce-alternates">' + alternateRows() + '</div>' +
        '<div style="display:flex;gap:.5rem;margin-top:.5rem"><select class="input" id="ce-alt-pick" style="flex:1">' +
          EXERCISES_LIB.filter(function (e) { return !existing || e.n !== existing.n; }).map(function (e) { return '<option>' + esc(e.n) + '</option>'; }).join('') +
          '</select><button type="button" class="btn sm" id="ce-alt-add">' + tr('exForm.addAlternate') + '</button></div>' +
        '<p style="font-size:.8rem;color:var(--ink-3);margin-top:.35rem">' + tr('exForm.alternatesHint') + '</p></div>' +
      '</div>' +
      '<div style="display:grid;gap:.85rem"><h3 style="font-size:1rem">' + tr('exForm.media') + '</h3>' +
        '<div><label class="field">' + tr('exForm.video') + '</label><input class="input" id="ce-video" placeholder="' + tr('exForm.videoHint') + '" value="' + (existing ? esc(existing.video || '') : '') + '" /></div>' +
        '<div><label class="field">' + tr('exForm.photos') + '</label>' +
        '<input class="input" id="ce-images" type="file" accept="image/*" multiple />' +
        '<div id="ce-image-list" style="font-size:.84rem;color:var(--ink-2);margin-top:.4rem">' +
          (imageNames.length ? countLabel(imageNames.length, 'image') + ' ' + tr('exForm.imagesAttached') : 'Drag and drop up to 4 images here, or choose files. Accepted: jpg, jpeg, png') + '</div></div>' +
        '<div><label class="field">' + tr('exForm.videoSource') + '</label><select class="input" id="ce-src"><option value="">' + tr('exForm.chooseSource') + '</option>' +
        ['Filmed by ZF Coaching', 'YouTube', 'Vimeo', 'Other'].map(function (source) { return '<option value="' + esc(source) + '">' + esc(videoSrcLabel(source)) + '</option>'; }).join('') + '</select></div>' +
        '<p style="font-size:.82rem;color:var(--ink-3)">' + tr('exForm.mediaNote') + '</p>' +
      '</div></div>' +
      '<div style="display:flex;justify-content:flex-end;gap:.6rem;margin-top:1.3rem">' +
      '<button class="btn" type="submit" data-save="stay">' + tr('label.save') + '</button>' +
      '<button class="btn primary" type="submit" data-save="close">' + tr('exForm.saveClose') + '</button></div></form>', true);
      bindActions();
      if (existing) document.getElementById('ce-src').value = existing.src || '';
      // Two tags at a time, and a new tag joins the shared list the moment it is written.
      document.querySelectorAll('[data-extag]').forEach(function (box) {
        box.addEventListener('change', function () {
          if (selectedExerciseTags().length > 2) {
            box.checked = false;
            toast('' + tr('exForm.twoTags') + '');
          }
        });
      });
      var addTagBtn = document.getElementById('ce-tag-add');
      if (addTagBtn) addTagBtn.addEventListener('click', function () {
        var input = document.getElementById('ce-tag-new');
        var name = input.value.trim();
        if (!name) { toast('' + tr('exForm.writeTagFirst') + ''); return; }
        var list = exerciseTags().slice();
        var picked = selectedExerciseTags();
        if (list.indexOf(name) < 0) list.push(name);
        if (picked.indexOf(name) < 0 && picked.length < 2) picked.push(name);
        persistExerciseTags(list).then(function () {
          document.getElementById('ce-tag-set').innerHTML = tagPickerHtml(picked);
          input.value = '';
          document.querySelectorAll('[data-extag]').forEach(function (box) {
            box.addEventListener('change', function () {
              if (selectedExerciseTags().length > 2) { box.checked = false; toast('' + tr('exForm.twoTags') + ''); }
            });
          });
          toast('' + tr('exForm.tagAddedPrefix') + '' + name);
        }).catch(apiErrorToast);
      });
      function drawAlternates() {
        document.getElementById('ce-alternates').innerHTML = alternateRows();
        document.querySelectorAll('[data-alt-up]').forEach(function (b) {
          b.addEventListener('click', function () {
            var idx = parseInt(b.getAttribute('data-alt-up'), 10);
            if (idx > 0) { var tmp = alternates[idx - 1]; alternates[idx - 1] = alternates[idx]; alternates[idx] = tmp; drawAlternates(); }
          });
        });
        document.querySelectorAll('[data-alt-down]').forEach(function (b) {
          b.addEventListener('click', function () {
            var idx = parseInt(b.getAttribute('data-alt-down'), 10);
            if (idx < alternates.length - 1) { var tmp = alternates[idx + 1]; alternates[idx + 1] = alternates[idx]; alternates[idx] = tmp; drawAlternates(); }
          });
        });
        document.querySelectorAll('[data-alt-remove]').forEach(function (b) {
          b.addEventListener('click', function () { alternates.splice(parseInt(b.getAttribute('data-alt-remove'), 10), 1); drawAlternates(); });
        });
        document.querySelectorAll('[data-alt-row]').forEach(function (row) {
          row.addEventListener('dragstart', function (e) { e.dataTransfer.setData('text/plain', row.getAttribute('data-alt-row')); });
          row.addEventListener('dragover', function (e) { e.preventDefault(); });
          row.addEventListener('drop', function (e) {
            e.preventDefault();
            var raw = e.dataTransfer.getData('text/plain');
            if (!/^\d+$/.test(raw)) return;
            var from = parseInt(raw, 10);
            var to = parseInt(row.getAttribute('data-alt-row'), 10);
            var moved = alternates.splice(from, 1)[0];
            alternates.splice(to, 0, moved);
            drawAlternates();
          });
        });
      }
      drawAlternates();
      document.getElementById('ce-alt-add').addEventListener('click', function () {
        var name = document.getElementById('ce-alt-pick').value;
        if (name && alternates.indexOf(name) < 0) { alternates.push(name); drawAlternates(); }
      });
      document.getElementById('ce-add-muscle').addEventListener('click', function () {
        var name = prompt('' + tr('exForm.newMusclePrompt') + '');
        if (!name || !name.trim()) return;
        name = name.trim();
        if (MUSCLE_GROUPS.indexOf(name) < 0) MUSCLE_GROUPS.push(name);
        var select = document.getElementById('ce-muscle');
        select.innerHTML = MUSCLE_GROUPS.map(function (m) { return '<option value="' + esc(m) + '"' + (m === name ? ' selected' : '') + '>' + esc(muscleLabel(m)) + '</option>'; }).join('');
        toast('' + tr('exForm.muscleAddedPrefix') + '' + name + '.');
      });
      document.getElementById('ce-add-category').addEventListener('click', function () {
        var name = prompt('' + tr('exForm.newCategoryPrompt') + '');
        if (!name || !name.trim()) return;
        name = name.trim();
        if (EXERCISE_CATEGORIES.indexOf(name) < 0) EXERCISE_CATEGORIES.push(name);
        var select = document.getElementById('ce-cat');
        select.innerHTML = EXERCISE_CATEGORIES.map(function (c) { return '<option value="' + esc(c) + '"' + (c === name ? ' selected' : '') + '>' + esc(exerciseCategoryLabel(c)) + '</option>'; }).join('');
        toast('' + tr('exForm.categoryAddedPrefix') + '' + name + '.');
      });
      document.getElementById('ce-images').addEventListener('change', function () {
        var files = Array.prototype.slice.call(this.files).slice(0, 4);
        imageNames = [];
        files.forEach(function (file) {
          var reader = new FileReader();
          reader.onload = function () {
            imageNames.push(String(reader.result));
            document.getElementById('ce-image-list').textContent = countLabel(imageNames.length, 'image') + ' ' + tr('exForm.imagesAttachedMax');
          };
          reader.readAsDataURL(file);
        });
      });
      document.getElementById('ce-form').addEventListener('submit', function (e) {
        e.preventDefault();
        var muscle = document.getElementById('ce-muscle').value;
        var steps = document.getElementById('ce-steps').value.split(/\n/).map(function (s) { return s.trim(); }).filter(Boolean);
        var tags = selectedExerciseTags().slice(0, 2);
        var record = {
          n: document.getElementById('ce-name').value.trim(), muscle: muscle,
          equip: document.getElementById('ce-equip').value.trim(),
          exCat: document.getElementById('ce-cat').value,
          difficulty: document.getElementById('ce-difficulty').value,
          level: document.getElementById('ce-difficulty').value.split('· ')[1] || 'Beginner',
          tags: tags, alternates: alternates.slice(), images: imageNames.slice(0, 4),
          video: document.getElementById('ce-video').value.trim(),
          custom: true, recent: 'Today',
          src: document.getElementById('ce-src').value,
          col: colors[muscle] || '#0b5cff',
          steps: steps.length ? steps : ['Follow the video and keep the movement controlled.']
        };
        if (existing) Object.keys(record).forEach(function (key) { existing[key] = record[key]; });
        else EXERCISES_LIB.unshift(record);
        closeModal(); S.adminPage = 'exercises'; renderAdmin();
        toast(existing ? tr('exForm.updated', { name: record.n, level: record.difficulty }) : tr('exForm.added', { level: record.difficulty }));
        persistLocalChange();
      });
    }

    function bindPage() {
      document.querySelectorAll('[data-chip]').forEach(function (c) {
        c.addEventListener('click', function () {
          var row = c.closest('.chip-row');
          if (row) row.querySelectorAll('.chip').forEach(function (x) { x.classList.remove('on'); });
          c.classList.add('on');
        });
      });
      document.querySelectorAll('.seg button').forEach(function (b) {
        b.addEventListener('click', function () {
          var seg = b.closest('.seg'); if (!seg) return;
          seg.querySelectorAll('button').forEach(function (x) { x.classList.remove('on'); });
          b.classList.add('on');
        });
      });
      var uq = document.getElementById('user-q');
      if (uq) uq.addEventListener('input', function () {
        S.userQ = uq.value;
        var tbody = document.getElementById('users-tbody');
        if (tbody) { tbody.innerHTML = memberRowsHtml(); bindActions(); }
      });
      document.querySelectorAll('[data-ufilter]').forEach(function (b) {
        b.addEventListener('click', function () { S.userFilter = b.getAttribute('data-ufilter'); renderAdmin(); });
      });
      document.querySelectorAll('[data-colkey]').forEach(function (box) {
        box.addEventListener('change', function () { S.colVis[box.getAttribute('data-colkey')] = box.checked; renderAdmin(); });
      });
      var potq = document.getElementById('pot-q');
      if (potq) potq.addEventListener('input', function () {
        S.potQ = potq.value;
        var pos = potq.selectionStart;
        renderAdmin();
        var again = document.getElementById('pot-q');
        if (again) { again.focus(); again.setSelectionRange(pos, pos); }
      });
      document.querySelectorAll('[data-potsource]').forEach(function (b) {
        b.addEventListener('click', function () { S.potSource = b.getAttribute('data-potsource'); renderAdmin(); });
      });
      document.querySelectorAll('[data-potstatus]').forEach(function (b) {
        b.addEventListener('click', function () {
          var p = POTENTIAL[parseInt(b.getAttribute('data-potstatus'), 10)];
          var status = b.getAttribute('data-v');
          if (!p || p.status === status) return;
          p.status = status;
          if (status === 'Not interested' && !p.why) {
            renderAdmin();
            var why = prompt(tr('notInterested.why', { name: p.n }));
            if (why && why.trim()) { p.why = why.trim(); renderAdmin(); }
          } else {
            renderAdmin(); toast(p.n + ' moved to ' + status + '.');
          }
        });
      });
      document.querySelectorAll('[data-sort]').forEach(function (b) {
        b.addEventListener('click', function () {
          var key = b.getAttribute('data-sort');
          if (S.sortKey === key) S.sortDir = -(S.sortDir || 1);
          else { S.sortKey = key; S.sortDir = 1; }
          renderAdmin();
        });
      });
      document.querySelectorAll('[data-col-resize]').forEach(function (handle) {
        handle.addEventListener('pointerdown', function (e) {
          e.preventDefault();
          var key = handle.getAttribute('data-col-resize');
          var header = handle.closest('th');
          var startX = e.clientX;
          var startWidth = header.offsetWidth;
          function onMove(moveEvent) {
            var width = Math.max(56, Math.round(startWidth + moveEvent.clientX - startX));
            header.style.width = width + 'px';
            header.style.minWidth = width + 'px';
            S.colWidths = S.colWidths || {};
            S.colWidths[key] = width;
          }
          function onUp() {
            document.removeEventListener('pointermove', onMove);
            document.removeEventListener('pointerup', onUp);
            saveColPrefs();
          }
          document.addEventListener('pointermove', onMove);
          document.addEventListener('pointerup', onUp);
        });
      });
      document.querySelectorAll('[data-exlevel]').forEach(function (b) {
        b.addEventListener('click', function () { S.exLevel = b.getAttribute('data-exlevel'); renderAdmin(); });
      });
      document.querySelectorAll('[data-recipediet]').forEach(function (b) {
        b.addEventListener('click', function () { S.recipeDiet = b.getAttribute('data-recipediet'); renderAdmin(); });
      });
      document.querySelectorAll('[data-plantag]').forEach(function (b) {
        b.addEventListener('click', function () { S.planTag = b.getAttribute('data-plantag'); renderAdmin(); });
      });
      document.querySelectorAll('[data-client-timezone]').forEach(function (sel) {
        sel.addEventListener('change', function () {
          var member = USERS[parseInt(sel.getAttribute('data-client-timezone'), 10)];
          if (member) saveClientSetting(member, 'timezone', sel.value, tr('toast.timezoneSavedFor', { name: member.n }));
        });
      });
      document.querySelectorAll('[data-help]').forEach(function (b) {
        b.addEventListener('click', function () { S.helpIdx = parseInt(b.getAttribute('data-help'), 10); renderAdmin(); });
      });
      document.querySelectorAll('[data-ctab]').forEach(function (b) {
        b.addEventListener('click', function () {
          S.clientTab = b.getAttribute('data-ctab');
          renderAdmin();
          window.scrollTo(0, 0);
          // The tasks tab reads the task rows from the server, because that is the
          // only place that knows what really happened to each reminder.
          if (S.clientTab === 'tasks') {
            var member = USERS[S.clientIdx];
            if (member && member.id) {
              API.get('/api/clients/' + member.id + '/tasks').then(function (data) {
                member.assignedTasks = (data.rows || []).map(function (task) { return normaliseAssignedTask(task, member); });
                trackMember(member, 'client');
                if (S.clientTab === 'tasks') renderAdmin();
              }).catch(function () { /* the rows already on screen stay */ });
            }
          }
        });
      });
      var exq = document.getElementById('ex-q');
      if (exq) exq.addEventListener('input', function () {
        S.exQ = exq.value;
        var tbody = document.getElementById('ex-tbody');
        if (tbody) { tbody.innerHTML = exRowsHtml(); bindActions(); }
        var c = document.getElementById('ex-count');
        if (c) c.innerHTML = paginationHtml(exFiltered().length, EXERCISES_LIB.length);
      });
      document.querySelectorAll('[data-exmuscle]').forEach(function (b) {
        b.addEventListener('click', function () { S.exMuscle = b.getAttribute('data-exmuscle'); renderAdmin(); });
      });
      var nq = document.getElementById('nut-q');
      if (nq) nq.addEventListener('input', function () {
        S.nutQ = nq.value;
        var pos = nq.selectionStart;
        renderAdmin();
        var again = document.getElementById('nut-q');
        if (again) { again.focus(); again.setSelectionRange(pos, pos); }
      });
      var hq = document.getElementById('help-q');
      if (hq) hq.addEventListener('input', function () {
        S.helpQ = hq.value;
        var pos = hq.selectionStart;
        renderAdmin();
        var again = document.getElementById('help-q');
        if (again) { again.focus(); again.setSelectionRange(pos, pos); }
      });
      document.querySelectorAll('[data-nutcat]').forEach(function (b) {
        b.addEventListener('click', function () { S.nutCat = b.getAttribute('data-nutcat'); renderAdmin(); });
      });
      var pq = document.getElementById('prog-q');
      if (pq) pq.addEventListener('input', function () {
        S.progQ = pq.value;
        var tbody = document.getElementById('prog-tbody');
        if (tbody) { tbody.innerHTML = progRowsHtml(); bindActions(); }
        var c = document.getElementById('prog-count');
        if (c) c.innerHTML = paginationHtml(progFiltered().length, PROGRAMS.length);
      });
      var plq = document.getElementById('plan-q');
      if (plq) plq.addEventListener('input', function () {
        S.planQ = plq.value;
        var tbody = document.getElementById('plan-tbody');
        if (tbody) { tbody.innerHTML = planRowsHtml(); bindActions(); }
        var c = document.getElementById('plan-count');
        if (c) c.innerHTML = paginationHtml(planFiltered().length, MEALPLANS.length);
      });
      function refreshIssues() {
        var list = document.getElementById('issue-list');
        if (list) { list.innerHTML = issueListHtml(); bindActions(); }
      }
      var iq = document.getElementById('issue-q');
      if (iq) iq.addEventListener('input', function () { S.issueQ = iq.value; refreshIssues(); });
      [['issue-status', 'issueStatus'], ['issue-pri', 'issuePri'], ['issue-type', 'issueType'], ['issue-to', 'issueTo']].forEach(function (pair) {
        var sel = document.getElementById(pair[0]);
        if (sel) sel.addEventListener('change', function () { S[pair[1]] = sel.value; refreshIssues(); });
      });
      document.querySelectorAll('[data-check-all]').forEach(function (box) {
        box.addEventListener('change', function () {
          var tbody = document.getElementById(box.getAttribute('data-check-all'));
          if (tbody) tbody.querySelectorAll('input[type="checkbox"]').forEach(function (c) { c.checked = box.checked; });
        });
      });
      bindActions();
      bindPageExtra();
    }
    // A row's menu opens where there is room for it: under its button when the
    // page has the height, above it when it does not, and always inside the
    // window, so the last item is never the one that falls off the screen.
    function placeRowMenu(menu, btn) {
      var anchor = btn.getBoundingClientRect();
      var gap = 6;
      var pad = 8;
      menu.style.position = 'fixed';
      menu.style.margin = '0';
      menu.style.right = 'auto';
      menu.style.left = 'auto';
      menu.style.insetInlineStart = 'auto';
      menu.style.insetInlineEnd = 'auto';
      var w = menu.offsetWidth;
      var h = menu.offsetHeight;
      var roomBelow = window.innerHeight - anchor.bottom - gap - pad;
      var roomAbove = anchor.top - gap - pad;
      var top = (h > roomBelow && roomAbove > roomBelow) ? anchor.top - gap - h : anchor.bottom + gap;
      top = Math.max(pad, Math.min(top, window.innerHeight - pad - h));
      var rtl = window.getComputedStyle(document.documentElement).direction === 'rtl';
      var left = rtl ? anchor.right - w : anchor.left;
      left = Math.max(pad, Math.min(left, window.innerWidth - pad - w));
      menu.style.top = Math.round(top) + 'px';
      menu.style.left = Math.round(left) + 'px';
    }

    function bindActions() {
      document.querySelectorAll('[data-act]').forEach(function (b) {
        if (b.dataset.bound) return; b.dataset.bound = '1';
        b.addEventListener('click', function () {
          var act = b.getAttribute('data-act');
          if (act === 'toggle-chips') { S.showChips = !(S.showChips || S.showFilters); S.showFilters = S.showChips; renderAdmin(); return; }
          if (act === 'row-menu') {
            var menu = b.parentElement.querySelector('.row-menu');
            var open = menu && !menu.hidden;
            document.querySelectorAll('.row-menu').forEach(function (m) { m.hidden = true; });
            document.querySelectorAll('[data-act="row-menu"]').forEach(function (btn) { btn.setAttribute('aria-expanded', 'false'); });
            if (menu && !open) {
              menu.hidden = false;
              b.setAttribute('aria-expanded', 'true');
              placeRowMenu(menu, b);
            }
            return;
          }
          if (act === 'create-user') createUserModal();
          else if (act === 'view-client') {
            // Find the client by id, not by list position: the card replaces the
            // USERS array with the one client it loaded, so an index taken from
            // the list can point at nothing and open the wrong card.
            var wantedId = b.getAttribute('data-id');
            var wantedIdx = parseInt(b.getAttribute('data-i'), 10);
            var picked = (wantedId && USERS.filter(function (u) { return u.id === wantedId; })[0]) || USERS[wantedIdx];
            if (!picked) {
              toast(tr('toast.that_list_was_out_of'));
              refreshAdmin('users');
              return;
            }
            S.clientIdx = USERS.indexOf(picked);
            S.clientId = picked.id;
            S.clientTab = 'overview';
            goAdmin('client');
          }
          else if (act === 'import') importModal();
          else if (act === 'assign') assignModal(parseInt(b.getAttribute('data-i'), 10));
          else if (act === 'create-issue') createIssueModal();
          else if (act === 'stats') toast(tr('usersUi.statistics', {
            clients: countLabel(USERS.filter(function (u) { return !u.archived; }).length, 'client'),
            active: countLabel(USERS.filter(function (u) { return !u.archived && daysLeft(u) > 0; }).length, 'subscription'),
            ending: countLabel(USERS.filter(function (u) { return !u.archived && daysLeft(u) > 0 && daysLeft(u) <= 7; }).length, 'subscription')
          }));
          else if (act === 'edit-member') editMemberModal(parseInt(b.getAttribute('data-i'), 10));
          else if (act === 'delete-member') {
            var archivedMember = USERS[parseInt(b.getAttribute('data-i'), 10)];
            if (archivedMember) confirmDelete('client', archivedMember.n + ' (' + archivedMember.code + ')', function () {
              archivedMember.archived = true;
          persistMemberFlag(archivedMember, { archived: true });
              renderAdmin();
              toast(tr('toast.clientArchived', { name: archivedMember.n, code: archivedMember.code }));
            }, tr('delete.clientMovesToArchive'));
          }
          else if (act === 'restore-member') { var ru = USERS[parseInt(b.getAttribute('data-i'), 10)]; if (ru) { ru.archived = false; persistMemberFlag(ru, { archived: false }); renderAdmin(); toast(tr('toast.clientRestored', { name: ru.n })); } }
          else if (act === 'delete-member-permanently') {
            var permanentDeleteIdx = parseInt(b.getAttribute('data-i'), 10);
            var permanentDeleteMember = USERS[permanentDeleteIdx];
            if (permanentDeleteMember && permanentDeleteMember.archived) {
              confirmDelete('archived client permanently', permanentDeleteMember.n + ' (' + permanentDeleteMember.code + ')', function () {
                var currentIdx = USERS.indexOf(permanentDeleteMember);
                if (currentIdx < 0 || !permanentDeleteMember.archived) return;
                burnMemberCode(permanentDeleteMember.code);
                USERS.splice(currentIdx, 1);
                for (var docIdx = CLIENT_DOCUMENTS.length - 1; docIdx >= 0; docIdx--) {
                  if (CLIENT_DOCUMENTS[docIdx].code === permanentDeleteMember.code) CLIENT_DOCUMENTS.splice(docIdx, 1);
                }
                for (var bookingIdx = BOOKING_ACTIVITIES.length - 1; bookingIdx >= 0; bookingIdx--) {
                  if (BOOKING_ACTIVITIES[bookingIdx].client === permanentDeleteMember.n) BOOKING_ACTIVITIES.splice(bookingIdx, 1);
                }
                for (var potentialIdx = POTENTIAL.length - 1; potentialIdx >= 0; potentialIdx--) {
                  if (POTENTIAL[potentialIdx].memberRecord === permanentDeleteMember || POTENTIAL[potentialIdx].code === permanentDeleteMember.code) POTENTIAL.splice(potentialIdx, 1);
                }
                if (S.lastJoined && S.lastJoined.member === permanentDeleteMember) S.lastJoined = null;
                if (S.clientIdx === currentIdx) S.clientIdx = 0;
                else if (S.clientIdx > currentIdx) S.clientIdx -= 1;
                renderAdmin();
                toast(permanentDeleteMember.n + ' (' + permanentDeleteMember.code + ') deleted permanently. The code will never be reused.');
              }, 'All of this client\'s data will be permanently removed and cannot be restored. Member code ' + permanentDeleteMember.code + ' will never be reused.');
            }
          }
          else if (act === 'move-potential') {
            var mi = parseInt(b.getAttribute('data-i'), 10), mu = USERS[mi];
            if (mu) {
              persistMemberFlag(mu, { archived: true });
              POTENTIAL.unshift({
                n: mu.n, ph: mu.ph, social: '', source: 'Former client', status: 'Expired client',
                goal: (mu.groups || [])[0] || '', pkg: mu.sub, why: 'Subscription ended ' + fmtDate(mu.subEnd),
                hold: '', lastContact: todayStr(), nextFollow: '',
                note: 'Moved back from clients. All data kept under code ' + mu.code + '.',
                offerDate: null, lastOfferDate: null, joinedDate: null, joinedCode: '', code: mu.code,
                memberRecord: mu
              });
              USERS.splice(mi, 1);
              S.adminPage = 'potential'; renderAdmin();
              toast(mu.n + ' moved to Potential clients under Expired client, email, medical, forms, plans and code ' + mu.code + ' all kept.');
            }
          }
          else if (act === 'pot-add') addPotentialModal();
          else if (act === 'pot-export') {
            var exportList = POTENTIAL.filter(function (p) {
              return potMatches(p) && (!S.potStatus || S.potStatus === 'All' || p.status === S.potStatus);
            });
            var head = ['Name', 'Phone', 'Social', 'Source', 'Status', 'Goal', 'Interested package', 'Why not interested', 'Holding back', 'Last contact', 'Next follow-up', 'Offer sent', 'Member code', 'Note'];
            var lines = [head.join(',')].concat(exportList.map(function (p) {
              return [p.n, p.ph, p.social, p.source, p.status, p.goal, p.pkg, p.why, p.hold, p.lastContact, p.nextFollow, p.offerDate || '', p.code || '', p.note]
                .map(function (x) { return '"' + String(x == null ? '' : x).replace(/"/g, '""') + '"'; }).join(',');
            }));
            var blob = new Blob([lines.join('\n')], { type: 'text/csv' });
            var a = document.createElement('a');
            a.href = URL.createObjectURL(blob); a.download = 'potential-clients.csv'; a.click();
            URL.revokeObjectURL(a.href);
            toast(tr('toast.exportedPotential', { count: exportList.length }));
          }
          else if (act === 'pot-offer') {
            var op = POTENTIAL[parseInt(b.getAttribute('data-i'), 10)];
            if (op) { sendPotentialOffer(op); renderAdmin(); }
          }
          else if (act === 'pot-undo-join') {
            var undo = S.lastJoined;
            if (undo) {
              var memberIdx = USERS.indexOf(undo.member);
              if (memberIdx > -1) USERS.splice(memberIdx, 1);
              persistMemberFlag(undo.member, { archived: true });
              persistLocalChange();
              if (!undo.potential.memberRecord) { burnMemberCode(undo.member.code); undo.potential.code = ''; }
              POTENTIAL.splice(Math.min(undo.index, POTENTIAL.length), 0, undo.potential);
              S.joinedThisMonth = (S.joinedThisMonth || []).slice(0, -1);
              S.lastJoined = null;
              renderAdmin();
              toast(tr('toast.joinUndone', { name: undo.member.n, code: undo.member.code }));
            }
          }
          else if (act === 'pot-write-offer') writeOfferModal(parseInt(b.getAttribute('data-i'), 10));
          else if (act === 'pot-edit') potentialModal(parseInt(b.getAttribute('data-i'), 10));
          else if (act === 'pot-delete') {
            var di = parseInt(b.getAttribute('data-i'), 10), dp = POTENTIAL[di];
            if (dp) confirmDelete('potential client', dp.n, function () {
              var currentPotentialIdx = POTENTIAL.indexOf(dp);
              if (currentPotentialIdx > -1) POTENTIAL.splice(currentPotentialIdx, 1);
              renderAdmin();
              toast(dp.n + ' deleted from Potential clients.');
            });
          }
          else if (act === 'pot-followed') {
            var fp = POTENTIAL[parseInt(b.getAttribute('data-i'), 10)];
            if (fp) {
              fp.lastContact = todayStr();
              fp.nextFollow = shiftDateStr(todayStr(), 3);
              renderAdmin(); toast(tr('toast.followedUp', { name: fp.n }));
            }
          }
          else if (act === 'pot-joined') {
            var ji = parseInt(b.getAttribute('data-i'), 10), jp = POTENTIAL[ji];
            if (jp) {
              var packageNames = PACKAGES.map(function (pkg) { return pkg.n; });
              var chosenPackage = packageNames.indexOf(jp.pkg) > -1 ? jp.pkg
                : /6 months/i.test(jp.pkg || '') ? 'Premium · 6 Months'
                : /3 months/i.test(jp.pkg || '') ? 'Premium · 3 Months'
                : 'Premium · Monthly';
              var goalGroup = GROUPS.filter(function (g) { return g.toLowerCase() === String(jp.goal || '').toLowerCase(); })[0];
              var joinedMember;
              if (jp.memberRecord) {
                joinedMember = jp.memberRecord;
                joinedMember.sub = chosenPackage;
                joinedMember.archived = false;
                renewSubscription(joinedMember);
              } else {
                joinedMember = normalizeMember({
                  n: jp.n, e: jp.email || '', ph: jp.ph, sub: chosenPackage, coach: '', color: '',
                  code: jp.code || nextMemberCode(), cat: 'Online',
                  groups: goalGroup ? [goalGroup] : [], medical: '', paid: 'Not yet',
                  joinedDate: todayStr(), lastLoginDate: todayStr(),
                  forms: { welcome: 'Not sent', initial: 'Pending', checkin: null, checkins: [] },
                  lw: null, ld: null, archived: false
                });
                renewSubscription(joinedMember);
              }
              USERS.unshift(joinedMember);
              POTENTIAL.splice(ji, 1);
              // The board said the card became a client, and the client only
              // existed on the page: a join has to reach the database too.
              if (jp.memberRecord) persistMemberFlag(joinedMember, { archived: false, sub: joinedMember.sub, subEnd: joinedMember.subEnd });
              else pushUnsyncedClientsToServer();
              persistLocalChange();
              S.joinedThisMonth = (S.joinedThisMonth || []).concat([todayStr()]);
              S.lastJoined = { member: joinedMember, potential: jp, index: ji };
              renderAdmin();
              toast(jp.n + ' joined as a client with code ' + joinedMember.code + '. Card removed from the board. Undo from Potential clients if this was a mistake.');
            }
          }
          else if (act === 'select10') toast(tr('toast.first_10_clients_selected_for'));
          else if (act === 'resolve') { var i = parseInt(b.getAttribute('data-i'), 10); ISSUES[i].status = ISSUES[i].status === 'RESOLVED' ? 'OPEN' : 'RESOLVED'; renderAdmin(); }
          else if (act === 'play') { var helpVideo = HELP_VIDEOS[S.helpIdx || 0]; if (helpVideo && helpVideo.video) window.open(helpVideo.video, '_blank', 'noopener'); else toast(tr('toast.add_a_video_link_from')); }
          else if (act === 'help-prev') { if (S.helpIdx > 0) { S.helpIdx--; renderAdmin(); } }
          else if (act === 'help-next') { if (S.helpIdx < HELP_VIDEOS.length - 1) { S.helpIdx++; renderAdmin(); } }
          else if (act === 'acc-add-coach') {
            var coachName = document.getElementById('acc-coach-name').value.trim();
            var coachEmail = document.getElementById('acc-coach-email').value.trim();
            if (!coachName || !coachEmail) { toast(tr('toast.enter_the_coach_name_and')); return; }
            API.post('/api/accounts', { email: coachEmail, role: 'coach', name: coachName }).then(function (created) {
              window.ACCOUNT_CREATED = created;
              refreshAdmin('accounts');
            }).catch(apiErrorToast);
          }
          else if (act === 'acc-add-owner') {
            var ownerName = document.getElementById('acc-owner-name').value.trim();
            var ownerEmail = document.getElementById('acc-owner-email').value.trim();
            if (!ownerName || !ownerEmail) { toast(tr('toast.enter_the_owner_name_and')); return; }
            API.post('/api/accounts', { email: ownerEmail, role: 'admin', name: ownerName }).then(function (created) {
              window.ACCOUNT_CREATED = created;
              refreshAdmin('accounts');
            }).catch(apiErrorToast);
          }
          else if (act === 'acc-add-client') {
            var pickedClient = document.getElementById('acc-client').value;
            var clientEmail = document.getElementById('acc-client-email').value.trim();
            if (!pickedClient || !clientEmail) { toast(tr('toast.pick_a_client_and_enter')); return; }
            API.post('/api/accounts', { email: clientEmail, role: 'member', memberId: pickedClient }).then(function (created) {
              window.ACCOUNT_CREATED = created;
              refreshAdmin('accounts');
            }).catch(apiErrorToast);
          }
          else if (act === 'acc-assign-coach') {
            var assignId = b.getAttribute('data-id');
            var picker = document.getElementById('acc-coach-for-' + assignId);
            var coachValue = picker ? picker.value : '';
            API.patch('/api/clients/' + assignId, { coachId: coachValue || null }).then(function () {
              toast(coachValue ? tr('toast.handedToCoach') : tr('toast.backToNoCoach'));
              refreshAdmin('accounts');
            }).catch(apiErrorToast);
          }
          else if (act === 'acc-toggle') {
            var accountId = b.getAttribute('data-id');
            var makeActive = b.getAttribute('data-active') !== '1';
            API.patch('/api/accounts/' + accountId, { active: makeActive }).then(function () {
              toast(makeActive ? tr('toast.accountOn') : tr('toast.accountOff'));
              refreshAdmin('accounts');
            }).catch(apiErrorToast);
          }
          else if (act === 'copy-code') {
            var codeText = b.getAttribute('data-v');
            if (navigator.clipboard && navigator.clipboard.writeText) {
              navigator.clipboard.writeText(codeText).then(function () { toast(tr('toast.codeCopied', { code: codeText })); }, function () { toast(tr('toast.code', { code: codeText })); });
            } else { toast(tr('toast.code', { code: codeText })); }
          }
          else if (act === 'dismiss-invite') { window.ACCOUNT_CREATED = null; refreshAdmin('accounts'); }
          else if (act === 'save-client-defaults') {
            var box = {};
            Array.prototype.forEach.call(document.querySelectorAll('[data-default]'), function (el) {
              box[el.getAttribute('data-default')] = el.checked;
            });
            API.put('/api/settings', { client_defaults: JSON.stringify(box) }).then(function () {
              toast(tr('toast.client_defaults_saved'));
              refreshAdmin('settings');
            }).catch(apiErrorToast);
          }
          else if (act === 'save-units') {
            var unitsBox = {
              weightUnit: document.getElementById('set-weight-unit').value,
              heightUnit: document.getElementById('set-height-unit').value,
              timezone: document.getElementById('set-timezone').value.trim()
            };
            API.put('/api/settings', { units: JSON.stringify(unitsBox) }).then(function (saved) {
              applySettings(saved.settings);
              toast(tr('toast.units_saved'));
              refreshAdmin('settings');
            }).catch(apiErrorToast);
          }
          else if (act === 'save-notify') {
            var notifyBox = {};
            Array.prototype.forEach.call(document.querySelectorAll('[data-notify]'), function (el) {
              notifyBox[el.getAttribute('data-notify')] = el.checked;
            });
            API.put('/api/settings', { notify: JSON.stringify(notifyBox) }).then(function (saved) {
              applySettings(saved.settings);
              toast(tr('toast.notifications_saved'));
              refreshAdmin('settings');
            }).catch(apiErrorToast);
          }
          else if (act === 'save-template') {
            var tplId = b.getAttribute('data-id');
            var tplBox = {};
            Array.prototype.forEach.call(document.querySelectorAll('[data-tpl="' + tplId + '"]'), function (el) {
              tplBox[el.getAttribute('data-tplkey')] = el.checked;
            });
            API.patch('/api/r/client-templates/' + tplId, { settings: JSON.stringify(tplBox) }).then(function () {
              toast(tr('toast.template_saved'));
              refreshAdmin('settings');
            }).catch(apiErrorToast);
          }
          else if (act === 'rename-template') {
            var renameId = b.getAttribute('data-id');
            var renameTpl = (window.CLIENT_TEMPLATES || []).filter(function (t) { return t.id === renameId; })[0];
            if (!renameTpl) return;
            openEntityEditor({
              title: tr('settings.renameTemplate'),
              values: { name: renameTpl.n, pkg: renameTpl.pkg || '' },
              fields: [
                { key: 'name', label: tr('settings.newTemplateName'), required: true },
                { key: 'pkg', label: tr('settings.packageApplies') }
              ],
              onSave: function (values) {
                var name = String(values.name || '').trim();
                if (!name) return;
                API.patch('/api/r/client-templates/' + renameId, { n: name, pkg: String(values.pkg || '').trim() }).then(function () {
                  toast(tr('toast.template_saved'));
                  refreshAdmin('settings');
                }).catch(apiErrorToast);
              }
            });
          }
          else if (act === 'delete-template') {
            var deleteId = b.getAttribute('data-id');
            var deleteTpl = (window.CLIENT_TEMPLATES || []).filter(function (t) { return t.id === deleteId; })[0];
            if (!deleteTpl) return;
            confirmDelete(tr('settings.template'), deleteTpl.n, function () {
              API.del('/api/r/client-templates/' + deleteId).then(function () {
                toast(tr('toast.template_deleted'));
                refreshAdmin('settings');
              }).catch(apiErrorToast);
            }, tr('settings.templateDeleteHint'));
          }
          else if (act === 'add-template') {
            var tplName = document.getElementById('set-tpl-name').value.trim();
            var tplPkg = document.getElementById('set-tpl-package').value.trim();
            if (!tplName) { toast(tr('toast.give_the_template_a_name')); return; }
            API.post('/api/r/client-templates', { n: tplName, pkg: tplPkg }).then(function () {
              toast(tr('toast.template_added'));
              refreshAdmin('settings');
            }).catch(apiErrorToast);
          }
          else if (act === 'save-wa') {
            var display = document.getElementById('set-wa').value.trim();
            var digits = document.getElementById('set-wa-num').value.trim() || display.replace(/[^0-9]/g, '');
            if (!digits) { toast(tr('toast.enter_the_whatsapp_number_first')); return; }
            API.put('/api/settings', { whatsapp_display: display || digits, whatsapp_number: digits.replace(/[^0-9]/g, '') }).then(function (saved) {
              applySettings(saved.settings);
              toast(tr('toast.whatsapp_number_updated_across_the'));
              refreshAdmin('settings');
            }).catch(apiErrorToast);
          }
          else if (act === 'save-brand') {
            API.put('/api/settings', {
              brand_name: document.getElementById('set-brand').value.trim(),
              primary_color: document.getElementById('set-color').value.trim(),
              invite_link: document.getElementById('set-invite').value.trim()
            }).then(function (saved) {
              applySettings(saved.settings);
              toast(tr('toast.branding_saved'));
              refreshAdmin('settings');
            }).catch(apiErrorToast);
          }
          else if (act === 'save-contact') {
            API.put('/api/settings', {
              admin_email: document.getElementById('set-admin-email').value.trim(),
              support_email: document.getElementById('set-support').value.trim(),
              welcome_form_url: document.getElementById('set-welcome').value.trim()
            }).then(function (saved) {
              applySettings(saved.settings);
              toast(tr('toast.contact_details_saved'));
              refreshAdmin('settings');
            }).catch(apiErrorToast);
          }
          else if (act === 'add-coach') {
            var coachName = document.getElementById('set-coach-name').value.trim();
            var coachEmail = document.getElementById('set-coach-email').value.trim();
            if (!coachName || !coachEmail) { toast(tr('toast.enter_the_coach_name_and')); return; }
            API.post('/api/accounts', { email: coachEmail, role: 'coach', name: coachName }).then(function (created) {
              toast(tr('toast.coachLoginCreated', { code: created.inviteCode }));
              refreshAdmin('settings');
            }).catch(apiErrorToast);
          }
          else if (act === 'imp-example') { var t = document.getElementById('imp-text'); if (t) t.value = 'Example Name, name@example.com, +20 100 000 0000, Diet only · 1 month\nSecond Example, second@example.com, +20 100 000 0001, Diet + Training · 3 months'; }
          else if (act === 'imp-run') runImport();
          else if (act === 'view-program') { S.programIdx = parseInt(b.getAttribute('data-i'), 10); S.programId = (PROGRAMS[S.programIdx] || {}).id; S.progWeek = 1; goAdmin('program'); }
          else if (act === 'prog-week') { S.progWeek = parseInt(b.getAttribute('data-v'), 10) || 1; renderAdmin(); }
          else if (act === 'view-plan') { S.planIdx = parseInt(b.getAttribute('data-i'), 10); S.planId = (MEALPLANS[S.planIdx] || {}).id; goAdmin('mealplan'); }
          else if (act === 'view-ex') exModal(parseInt(b.getAttribute('data-i'), 10));
          else if (act === 'create-program') createProgramModal2();
          else if (act === 'create-plan') createMealPlanModal();
          else if (act === 'create-exercise') createExerciseModal();
          else if (act === 'difficulty-add') createExerciseModal(null, { difficulty: b.getAttribute('data-v') });
          else if (act === 'hide-banner') { S.hideProgBanner = true; renderAdmin(); }
          else if (act === 'prog-templates') toast(tr('toast.program_templates_duplicate_any_program'));
          else extraAct(act, b);
        });
      });
    }




    function onboardingEditor(cardIdx) {
      var existingCard = cardIdx == null ? null : ONBOARDING_CARDS[cardIdx];
      openEntityEditor({
        title: existingCard ? tr('onboarding.edit') : tr('onboarding.add'),
        saveLabel: existingCard ? tr('common.saveChanges') : tr('onboarding.addAction'),
        values: existingCard ? {
          name: existingCard.n, description: existingCard.d, meta: existingCard.meta,
          target: existingCard.target || '', on: !!existingCard.on
        } : { on: true },
        fields: [
          { key: 'name', label: tr('onboarding.stepName'), required: true },
          { key: 'description', label: tr('label.description'), type: 'textarea', rows: 3 },
          { key: 'meta', label: tr('onboarding.badge'), required: true },
          { key: 'target', label: tr('onboarding.sends') },
          { key: 'on', label: tr('onboarding.turnedOn'), type: 'checkbox' }
        ],
        onSave: function (values) {
          var savedCard = existingCard || {};
          savedCard.n = values.name;
          savedCard.d = values.description;
          savedCard.meta = values.meta;
          savedCard.target = values.target;
          savedCard.on = values.on;
          if (!existingCard) ONBOARDING_CARDS.push(savedCard);
          closeModal();
          renderAdmin();
          toast(existingCard ? tr('onboarding.updated') : tr('onboarding.added'));
        }
      });
    }
    function coachBioEditor(coachIdx) {
      var existingCoach = coachIdx == null ? null : COACH_BIOS[coachIdx];
      openEntityEditor({
        title: existingCoach ? tr('coachBio.edit') : tr('coachBio.add'),
        saveLabel: existingCoach ? tr('common.saveChanges') : tr('coachBio.addCoach'),
        values: existingCoach ? { name: existingCoach.n, role: existingCoach.role, description: existingCoach.desc } : {},
        fields: [
          { key: 'name', label: tr('coachBio.name'), required: true },
          { key: 'role', label: tr('label.role'), required: true },
          { key: 'description', label: tr('coachBio.bio'), type: 'textarea', rows: 4 }
        ],
        onSave: function (values) {
          var oldName = existingCoach ? existingCoach.n : '';
          var savedCoach = existingCoach || {};
          savedCoach.n = values.name;
          savedCoach.role = values.role;
          savedCoach.desc = values.description;
          if (!existingCoach) COACH_BIOS.push(savedCoach);
          if (oldName && oldName !== values.name) {
            USERS.forEach(function (member) { if (member.coach === oldName) member.coach = values.name; });
            BOOKING_ACTIVITIES.forEach(function (booking) { if (booking.trainer === oldName) booking.trainer = values.name; });
          }
          closeModal();
          renderAdmin();
          toast(existingCoach ? tr('coachBio.updated') : tr('coachBio.added'));
        }
      });
    }
    function forumPostEditor(forumIdx, postIdx) {
      var forum = FORUMS[forumIdx];
      var post = forum && forum.posts[postIdx];
      if (!post) return;
      openEntityEditor({
        title: tr('forum.postEditor'),
        values: { author: post.who, when: post.when, text: post.text, attachment: post.attachment || '' },
        fields: [
          { key: 'author', label: 'Author', required: true },
          { key: 'when', label: 'When', required: true },
          { key: 'text', label: 'Post', type: 'textarea', rows: 5, required: true },
          { key: 'attachment', label: 'Photo / video / poll note' }
        ],
        onSave: function (values) {
          post.who = values.author;
          post.when = values.when;
          post.text = values.text;
          post.attachment = values.attachment;
          closeModal();
          renderAdmin();
          toast(tr('toast.forum_post_updated'));
        }
      });
    }
    function bookingDetailModal(bookingIdx) {
      var booking = BOOKING_ACTIVITIES[bookingIdx]; if (!booking) return;
      openEntityDetail({
        title: booking.session,
        rows: [
          ['Client', booking.client],
          ['Trainer', booking.trainer],
          ['Format', booking.format],
          ['Date', fmtDate(booking.date)],
          ['Time', booking.time],
          ['Status', booking.status],
          ['Repeat', booking.repeat],
          [tr('booking.noteToClient'), booking.clientNote],
          ['Internal note', booking.internalNote]
        ],
        actions: [
          { label: tr('booking.edit'), primary: true, onClick: function () { bookSessionModal(booking.format, bookingIdx); } },
          { label: tr('booking.cancel'), onClick: function () { booking.status = 'Canceled'; closeModal(); renderAdmin(); toast(tr('toast.booking_canceled')); } },
          { label: 'Delete', danger: true, onClick: function () { deleteRecordAt(BOOKING_ACTIVITIES, bookingIdx, 'booking'); } }
        ]
      });
    }


    function clientNoteEditor(memberIdx) {
      var member = USERS[memberIdx];
      if (!member) return;
      normalizeMember(member);
      openEntityEditor({
        title: tr('clientUi.editNotesTitle') + member.n,
        saveLabel: tr('clientNote.save'),
        values: { note: member.note || '', medical: member.medical || '' },
        fields: [
          { key: 'note', label: tr('clientNote.general'), type: 'textarea', rows: 4, placeholder: tr('clientNote.teamRemember') },
          { key: 'medical', label: tr('clientRow.medicalCondition'), type: 'textarea', rows: 3, placeholder: tr('clientNote.medical') }
        ],
        onSave: function (values) {
          member.note = values.note;
          member.medical = values.medical;
          renderAdmin();
          toast(tr('clientUi.notesUpdatedFor') + member.n + '.');
        }
      });
    }
    function clientMetricEditor(memberIdx, metricIdx) {
      var member = USERS[memberIdx];
      if (!member) return;
      normalizeMember(member);
      var existing = metricIdx == null ? null : member.metrics[metricIdx];
      var metricNames = METRIC_CATALOG.filter(function (metric) { return metric[3] !== false; })
        .map(function (metric) { return metric[0]; });
      openEntityEditor({
        title: (existing ? 'Edit Metric: ' : 'Update Results: ') + member.n,
        saveLabel: existing ? 'Save changes' : 'Save result',
        values: {
          name: existing ? existing.n : 'Weight',
          value: existing ? existing.v : '',
          updated: existing ? existing.date || todayStr() : todayStr()
        },
        fields: [
          { key: 'name', label: tr('clientUi.metricField'), type: 'select', options: metricNames, required: true },
          { key: 'value', label: tr('label.value'), required: true, placeholder: tr('metric.resultPlaceholder') },
          { key: 'updated', label: tr('label.date'), type: 'date', required: true }
        ],
        onSave: function (values) {
          var record = { n: values.name, v: values.value, date: values.updated, upd: fmtDate(values.updated) };
          var sameMetric = member.metrics.filter(function (metric) {
            return metric !== existing && metric.n.toLowerCase() === values.name.toLowerCase();
          })[0];
          if (existing) Object.assign(existing, record);
          else if (sameMetric) Object.assign(sameMetric, record);
          else member.metrics.unshift(record);
          renderAdmin();
          toast(tr('clientUi.metricUpdatedFor') + member.n + ': ' + values.name + ' = ' + values.value + '.');
        }
      });
    }
    function clientWorkoutDayEditor(memberIdx, dayIdx) {
      var member = USERS[memberIdx];
      if (!member) return;
      normalizeMember(member);
      var existing = dayIdx == null ? null : member.workoutCalendar[dayIdx];
      openEntityEditor({
        title: (existing ? 'Edit Workout Day: ' : 'Add Workout Day: ') + member.n,
        saveLabel: existing ? 'Save changes' : 'Add workout',
        values: {
          name: existing ? existing.n : '',
          plan: existing ? existing.plan : (member.lw ? member.lw.plan : ''),
          date: existing ? existing.date : todayStr(),
          status: existing ? existing.status : 'Planned',
          exercises: existing ? existing.exercises : '',
          note: existing ? existing.note : ''
        },
        fields: [
          { key: 'name', label: tr('workoutDay.day'), required: true, placeholder: tr('workoutDay.nameHint') },
          { key: 'plan', label: tr('workoutDay.programPlan'), placeholder: tr('toast2.programName') },
          { key: 'date', label: tr('label.date'), type: 'date', required: true },
          { key: 'status', label: tr('label.status'), type: 'select', options: ['Planned', 'Done', 'Missed', 'Rest'] },
          { key: 'exercises', label: tr('nav.exercises'), type: 'textarea', rows: 4, placeholder: tr('workoutDay.onePerLine') },
          { key: 'note', label: tr('clientUi.noteField'), type: 'textarea', rows: 2 }
        ],
        onSave: function (values) {
          var record = {
            n: values.name, plan: values.plan, date: values.date, status: values.status,
            exercises: values.exercises, note: values.note
          };
          if (existing) Object.assign(existing, record);
          else member.workoutCalendar.unshift(record);
          member.lw = { date: values.date, coach: member.coach || COACH.name, plan: values.plan || values.name };
          renderAdmin();
          toast(tr('clientUi.workoutDaySavedFor') + member.n + '.');
        }
      });
    }
    function workoutHistoryModal(memberIdx) {
      var member = USERS[memberIdx];
      if (!member) return;
      normalizeMember(member);
      var history = member.workoutHistory.concat(member.workoutCalendar.filter(function (day) {
        return day.status === 'Done';
      }));
      openEntityDetail({
        title: tr('clientUi.workoutHistoryTitle') + member.n,
        rows: history.map(function (entry) {
          return [fmtDate(entry.date), entry.n + (entry.plan ? ' · ' + entry.plan : '') + (entry.note ? ' · ' + entry.note : '')];
        }),
        bodyHtml: history.length ? '' : '<p class="detail-copy">' + tr('workoutHistory.none') + '</p>',
        actions: [{ label: tr('workoutHistory.addDay'), primary: true, onClick: function () { clientWorkoutDayEditor(memberIdx, null); } }]
      });
    }
    function clientMealOptionEditor(memberIdx, slot, optionIdx) {
      var member = USERS[memberIdx];
      if (!member) return;
      normalizeMember(member);
      slot = slot || 'Breakfast';
      var options = member.mealOptions[slot] || (member.mealOptions[slot] = []);
      var existing = optionIdx == null ? null : options[optionIdx];
      openEntityEditor({
        title: (existing ? 'Edit ' : 'Add ') + slot + ' Option: ' + member.n,
        saveLabel: existing ? 'Save changes' : 'Add option',
        values: {
          name: existing ? existing.n : '',
          kcal: existing ? existing.kcal : 0,
          protein: existing ? existing.p : 0,
          carbs: existing ? existing.c : 0,
          fat: existing ? existing.f : 0,
          note: existing ? existing.note : ''
        },
        fields: [
          { key: 'name', label: tr('mealOption.mealRecipe'), type: 'select', options: RECIPES.map(function (recipe) { return recipe.n; }), required: true },
          { key: 'kcal', label: tr('label.calories'), type: 'number', min: 0 },
          { key: 'protein', label: tr('mealPlan.proteinG'), type: 'number', min: 0 },
          { key: 'carbs', label: tr('mealPlan.carbsG'), type: 'number', min: 0 },
          { key: 'fat', label: tr('mealPlan.fatG'), type: 'number', min: 0 },
          { key: 'note', label: tr('clientUi.noteField'), type: 'textarea', rows: 2 }
        ],
        onSave: function (values) {
          var recipe = RECIPES.filter(function (candidate) { return candidate.n === values.name; })[0];
          var record = {
            n: values.name,
            kcal: Number(values.kcal) || (recipe ? recipe.kcal : 0),
            p: Number(values.protein) || (recipe ? recipe.p : 0),
            c: Number(values.carbs) || (recipe ? recipe.c : 0),
            f: Number(values.fat) || (recipe ? recipe.f : 0),
            note: values.note
          };
          if (existing) Object.assign(existing, record);
          else options.unshift(record);
          renderAdmin();
          toast(slot + ' option saved for ' + member.n + '.');
        }
      });
    }
    function macroTargetsEditor(memberIdx) {
      var member = USERS[memberIdx];
      if (!member) return;
      normalizeMember(member);
      openEntityEditor({
        title: tr('clientUi.editMacroTargetsTitle') + member.n,
        saveLabel: tr('macroTargets.save'),
        values: {
          kcal: member.macroTargets.kcal, protein: member.macroTargets.p,
          carbs: member.macroTargets.c, fat: member.macroTargets.f
        },
        fields: [
          { key: 'kcal', label: tr('macroTargets.caloriesPerDay'), type: 'number', min: 0, required: true },
          { key: 'protein', label: tr('mealPlan.proteinG'), type: 'number', min: 0, required: true },
          { key: 'carbs', label: tr('mealPlan.carbsG'), type: 'number', min: 0, required: true },
          { key: 'fat', label: tr('mealPlan.fatG'), type: 'number', min: 0, required: true }
        ],
        onSave: function (values) {
          member.macroTargets = {
            kcal: Number(values.kcal) || 0, p: Number(values.protein) || 0,
            c: Number(values.carbs) || 0, f: Number(values.fat) || 0
          };
          renderAdmin();
          toast(tr('clientUi.macroTargetsUpdatedFor') + member.n + '.');
        }
      });
    }
    function foodJournalEditor(memberIdx, entryIdx) {
      var member = USERS[memberIdx];
      if (!member) return;
      normalizeMember(member);
      var existing = entryIdx == null ? null : member.foodJournal[entryIdx];
      openEntityEditor({
        title: (existing ? 'Edit Food Entry: ' : 'Add Food Entry: ') + member.n,
        saveLabel: existing ? 'Save changes' : 'Add entry',
        values: {
          name: existing ? existing.n : '',
          meal: existing ? existing.meal : 'Breakfast',
          date: existing ? existing.date : todayStr(),
          kcal: existing ? existing.kcal : 0,
          protein: existing ? existing.p : 0,
          carbs: existing ? existing.c : 0,
          fat: existing ? existing.f : 0,
          note: existing ? existing.note : ''
        },
        fields: [
          { key: 'name', label: tr('foodJournal.foodRecipe'), required: true, placeholder: tr('foodJournal.whatEaten') },
          { key: 'meal', label: tr('label.meal'), type: 'select', options: ['Breakfast', 'Lunch', 'Dinner', 'Snack'] },
          { key: 'date', label: tr('label.date'), type: 'date', required: true },
          { key: 'kcal', label: tr('label.calories'), type: 'number', min: 0 },
          { key: 'protein', label: tr('mealPlan.proteinG'), type: 'number', min: 0 },
          { key: 'carbs', label: tr('mealPlan.carbsG'), type: 'number', min: 0 },
          { key: 'fat', label: tr('mealPlan.fatG'), type: 'number', min: 0 },
          { key: 'note', label: tr('clientUi.noteField'), type: 'textarea', rows: 2 }
        ],
        onSave: function (values) {
          var record = {
            n: values.name, meal: values.meal, date: values.date,
            kcal: Number(values.kcal) || 0, p: Number(values.protein) || 0,
            c: Number(values.carbs) || 0, f: Number(values.fat) || 0, note: values.note
          };
          if (existing) Object.assign(existing, record);
          else member.foodJournal.unshift(record);
          renderAdmin();
          toast(tr('clientUi.foodJournalUpdatedFor') + member.n + '.');
        }
      });
    }
    function progressPhotoEditor(memberIdx, photoIdx) {
      var member = USERS[memberIdx];
      if (!member) return;
      normalizeMember(member);
      var existing = photoIdx == null ? null : member.progressPhotos[photoIdx];
      openEntityEditor({
        title: (existing ? tr('clientUi.editPhotoTitle') : tr('clientUi.addPhotoTitle')) + ' ' + member.n,
        saveLabel: existing ? tr('common.saveChanges') : tr('clientUi.addPhotoAction'),
        values: {
          name: existing ? existing.n : '',
          date: existing ? existing.date : todayStr(),
          view: existing ? existing.view : 'Front',
          image: existing ? existing.image : '',
          note: existing ? existing.note : ''
        },
        fields: [
          { key: 'name', label: tr('progressPhoto.name'), required: true, placeholder: tr('progressPhoto.nameHint') },
          { key: 'date', label: tr('label.date'), type: 'date', required: true },
          { key: 'view', label: tr('label.view'), type: 'select', options: ['Front', 'Side', 'Back', 'Other'] },
          { key: 'image', label: tr('progressPhoto.imageLink'), placeholder: tr('progressPhoto.pasteLink') },
          { key: 'note', label: tr('clientUi.noteField'), type: 'textarea', rows: 2 }
        ],
        onSave: function (values) {
          var record = {
            n: values.name, date: values.date, view: values.view,
            image: values.image, note: values.note
          };
          if (existing) Object.assign(existing, record);
          else member.progressPhotos.unshift(record);
          renderAdmin();
          toast(tr('clientUi.progressPhotoSavedFor') + member.n + '.');
        }
      });
    }
    function progressPhotosModal(memberIdx) {
      var member = USERS[memberIdx];
      if (!member) return;
      normalizeMember(member);
      openEntityDetail({
        title: tr('clientUi.progressPhotosTitle') + ' ' + member.n,
        description: 'Front, side and back photos, newest first.',
        rows: member.progressPhotos.map(function (photo) {
          return [photo.n, fmtDate(photo.date) + ' · ' + photo.view + (photo.note ? ' · ' + photo.note : '')];
        }),
        bodyHtml: member.progressPhotos.length
          ? '<div class="progress-photo-grid">' + member.progressPhotos.filter(function (photo) { return photo.image; }).map(function (photo) {
              return '<img src="' + esc(photo.image) + '" alt="' + esc(photo.n) + '" />';
            }).join('') + '</div>'
          : '<p class="detail-copy">' + tr('memberPhysique.noPhotos') + '</p>',
        actions: [
          { label: tr('clientUi.addPhotoAction'), primary: true, onClick: function () { progressPhotoEditor(memberIdx, null); } },
          { label: tr('progressPhotos.requestWhatsApp'), onClick: function () {
            window.open(waLink(member.ph) + '?text=' + encodeURIComponent('Hello ' + member.n + ', please send your progress photos for this week.'), '_blank');
          } }
        ]
      });
    }
    function initialAnswerEditor(memberIdx, questionKey) {
      var member = USERS[memberIdx];
      if (!member || !member.forms.initialAnswers) return;
      var currentAnswer = member.forms.initialAnswers[questionKey];
      if (currentAnswer && typeof currentAnswer === 'object') {
        toast(tr('toast.signature_and_image_answers_are'));
        return;
      }
      openEntityEditor({
        title: 'Edit Initial Answer: ' + member.n,
        saveLabel: 'Save answer',
        values: { answer: currentAnswer || '' },
        fields: [{ key: 'answer', label: questionKey, type: 'textarea', rows: 4 }],
        onSave: function (values) {
          member.forms.initialAnswers[questionKey] = values.answer;
          renderAdmin();
          toast(tr('toast.initialUpdated', { name: member.n }));
        }
      });
    }
    function checkinEntryEditor(memberIdx, entryIdx) {
      var member = USERS[memberIdx];
      if (!member || !member.forms.checkins || !member.forms.checkins[entryIdx]) return;
      var entry = member.forms.checkins[entryIdx];
      var answerKeys = Object.keys(entry.answers || {}).filter(function (key) {
        return !entry.answers[key] || typeof entry.answers[key] !== 'object';
      });
      openEntityEditor({
        title: 'Edit Weekly Check-in: ' + member.n,
        saveLabel: 'Save check-in',
        values: Object.assign({ date: entry.date }, answerKeys.reduce(function (values, key, idx) {
          values['answer' + idx] = entry.answers[key] || '';
          return values;
        }, {})),
        fields: [{ key: 'date', label: 'Check-in date', type: 'date', required: true }].concat(
          answerKeys.map(function (key, idx) {
            return { key: 'answer' + idx, label: key, type: 'textarea', rows: 2 };
          })
        ),
        onSave: function (values) {
          entry.date = values.date;
          answerKeys.forEach(function (key, idx) { entry.answers[key] = values['answer' + idx]; });
          member.forms.checkins.sort(function (a, b) { return a.date < b.date ? -1 : 1; });
          member.forms.checkin = member.forms.checkins.length
            ? member.forms.checkins[member.forms.checkins.length - 1].date : null;
          renderAdmin();
          toast(tr('toast.checkinUpdated', { name: member.n }));
        }
      });
    }


    
