// The task dialogs.
    function taskAssignModal(taskIdx) {
      var task = TASKS_LIB[taskIdx];
      if (!task) return;
      var members = (USERS || []).filter(function (member) { return !member.archived; });
      openModal(dlgHead('Assign task', esc(task.n)) +
        '<form id="ta-form" style="display:grid;gap:.9rem">' +
        '<div><label class="field">CLIENTS</label>' +
        (members.length ? '<div style="display:grid;gap:.3rem;max-height:240px;overflow-y:auto">' + members.map(function (member, memberIdx) {
          return '<label style="display:flex;gap:.5rem;align-items:center;font-size:.9rem"><input type="checkbox" data-ta-member="' + memberIdx + '" /> ' +
            esc(member.n) + ' <span style="color:var(--ink-3)">' + esc(member.code || '') + '</span></label>';
        }).join('') + '</div>' : '<p style="color:var(--ink-3);font-size:.88rem">' + tr('accounts.noClients') + '</p>') + '</div>' +
        '<div><label class="field">DUE DATE</label><input class="input" id="ta-due" type="date" /></div>' +
        '<div><label class="field">NOTE TO THE CLIENT</label><textarea class="input" id="ta-detail" rows="3" placeholder="Optional">' + esc(task.note || '') + '</textarea></div>' +
        '<div class="dlg-foot"><span class="spacer"></span><button class="btn" type="button" data-close>' + tr('label.cancel') + '</button>' +
        '<button class="btn primary" type="submit">' + tr('rowMenu.assign') + '</button></div></form>');
      document.getElementById('ta-form').addEventListener('submit', function (e) {
        e.preventDefault();
        var ids = Array.prototype.slice.call(document.querySelectorAll('[data-ta-member]'))
          .filter(function (box) { return box.checked; })
          .map(function (box) { return USERS[parseInt(box.getAttribute('data-ta-member'), 10)].id; });
        if (!ids.length) { toast(tr('toast.pick_at_least_one_client')); return; }
        API.post('/api/task-library/' + task.id + '/assign', {
          memberIds: ids,
          dueDate: document.getElementById('ta-due').value || null,
          detail: document.getElementById('ta-detail').value.trim()
        }).then(function (result) {
          closeModal();
          toast(tr('taskAssign.assignedToCount', { count: countLabel(result.assigned, 'client') }));
        }).catch(apiErrorToast);
      });
    }
    function kbEditor(editIdx) {
      var existing = editIdx == null ? null : KB_ARTICLES[editIdx];
      openModal(dlgHead(existing ? tr('faq.editQuestion') : tr('faq.addQuestion')) +
        '<form id="kb-form" style="display:grid;gap:.9rem">' +
        '<div><label class="field">' + tr('label.question') + '</label><input class="input" id="kb-q" placeholder="' + tr('faq.questionPlaceholder') + '" value="' + (existing ? esc(existing.q) : '') + '" /></div>' +
        '<div><label class="field">' + tr('faq.yourAnswer') + '</label><textarea class="input" id="kb-a" rows="7" placeholder="' + tr('faq.answerPlaceholder') + '">' + (existing ? esc(existing.a || '') : '') + '</textarea></div>' +
        '<div><label class="field">' + tr('label.tags') + '</label><input class="input" id="kb-tags" placeholder="' + tr('faq.separateCommas') + '" value="' + (existing ? esc((existing.tags || []).join(', ')) : '') + '" /></div>' +
        '<div class="dlg-foot"><span class="spacer"></span><button class="btn" type="button" data-close>' + tr('label.cancel') + '</button>' +
        '<button class="btn primary" type="submit">' + (existing ? tr('label.save') : tr('label.add')) + '</button></div></form>');
      document.getElementById('kb-form').addEventListener('submit', function (e) {
        e.preventDefault();
        var record = {
          q: document.getElementById('kb-q').value.trim(),
          a: document.getElementById('kb-a').value.trim(),
          tags: splitListInput(document.getElementById('kb-tags').value),
          position: existing ? existing.position : KB_ARTICLES.length
        };
        if (!record.q) { toast(tr('faq.writeQuestionFirst')); return; }
        if (existing) Object.assign(existing, record);
        else KB_ARTICLES.unshift(record);
        closeModal(); S.adminPage = 'knowledge'; renderAdmin();
        // The list is a server collection: without this the question was on the
        // screen, gone after a reload, and nothing had been sent anywhere.
        flushChanges().then(function () {
          toast(existing ? tr('faq.answerSaved') : tr('faq.questionAdded'));
        }, apiErrorToast);
      });
    }
    // The help videos ship with English titles and answers, and the list is a
    // set the app owns rather than something a coach writes. Each stored title
    // maps to its Arabic label here, so the record never changes.
    var HELP_LABELS = {
      'Add Client': ['helpVid.addClient', 'helpVid.addClientAnswer'],
      'Clients': ['helpVid.clients', 'helpVid.clientsAnswer'],
      'Plan Creation & Edit': ['helpVid.planCreation', 'helpVid.planCreationAnswer'],
      'Diet Plan Details': ['helpVid.dietPlan', 'helpVid.dietPlanAnswer'],
      'Workout Plan Details': ['helpVid.workoutPlan', 'helpVid.workoutPlanAnswer'],
      'Programs': ['helpVid.programs', 'helpVid.programsAnswer'],
      'Exercises': ['helpVid.exercises', 'helpVid.exercisesAnswer'],
      'Meal Plan Templates & Recipes': ['helpVid.mealPlanTemplates', 'helpVid.mealPlanTemplatesAnswer'],
      'Unit Management': ['helpVid.unitManagement', 'helpVid.unitManagementAnswer'],
      'Issue Management': ['helpVid.issueManagement', 'helpVid.issueManagementAnswer'],
      'Branding Explanation': ['helpVid.branding', 'helpVid.brandingAnswer']
    };
    function helpTitle(video) { var hit = HELP_LABELS[video.t]; return hit ? tr(hit[0]) : video.t; }
    function helpAnswer(video) { var hit = HELP_LABELS[video.t]; return hit ? tr(hit[1]) : video.x; }

    function pageHelp() {
      var q = (S.helpQ || '').toLowerCase();
      if (!HELP_VIDEOS.length) {
        return '<div class="page-head"><div><h1>' + tr('help.title') + '</h1><p class="sub">' + tr('help.subtitle') + '</p></div>' +
          '<div class="spacer"></div><button class="btn primary" data-act="create-article">' + ic('plus') + ' ' + tr('faq.add') + '</button></div>' +
          '<div class="card ev-empty"><h3>' + tr('help.noneYet') + '</h3><p style="margin-top:.4rem">' + tr('help.addFirst') + '</p></div>';
      }
      S.helpIdx = Math.min(S.helpIdx || 0, HELP_VIDEOS.length - 1);
      var v = HELP_VIDEOS[S.helpIdx];
      var list = HELP_VIDEOS.map(function (x, i) { return { x: x, i: i }; })
        .filter(function (r) { return !q || r.x.t.toLowerCase().indexOf(q) > -1; })
        .map(function (r) {
          return '<button class="help-item' + (S.helpIdx === r.i ? ' active' : '') + '" data-help="' + r.i + '"><span class="no">' + (r.i + 1) + '</span><span>' + esc(helpTitle(r.x)) + '</span></button>';
        }).join('');
      return '<div class="page-head" style="margin-bottom:.7rem"><div><h1>' + tr('help.title') + '</h1>' +
        '<p class="sub">' + tr('help.subtitle2') + '</p></div>' +
        '<div class="spacer"></div><button class="btn primary" data-act="create-article">' + ic('plus') + ' ' + tr('faq.add') + '</button></div>' +
        '<div class="ev-toolbar"><div class="searchbox"><span class="mag">' + I.search + '</span>' +
        '<input class="input" id="help-q" type="text" placeholder="' + tr('help.search') + '" value="' + esc(S.helpQ || '') + '" /></div></div>' +
        '<div class="help-layout"><div class="card" style="padding:.7rem">' +
        '<div class="ev-eyebrow" style="padding:.4rem .6rem">' + tr('help.gettingStarted') + '</div>' + (list || '<p style="padding:.6rem;color:var(--ink-3)">' + tr('help.noMatch') + '</p>') + '</div>' +
        '<div class="card"><div class="video-frame"><div><button class="play" data-act="play" aria-label="' + tr('help.playVideo') + '">' + I.play + '</button>' +
        '<div style="font-weight:700;font-size:1.05rem">' + (S.helpIdx + 1) + '- ' + esc(helpTitle(v)) + '</div>' +
        '<div style="font-size:.85rem;opacity:.75">' + tr('help.tutorialVideo') + '</div></div></div>' +
        '<div style="display:flex;gap:.6rem;margin-top:1rem"><button class="btn" data-act="help-prev" ' + (S.helpIdx === 0 ? 'disabled style="opacity:.45"' : '') + '>' + tr('label.previous') + '</button>' +
        '<button class="btn primary" data-act="help-next" ' + (S.helpIdx === HELP_VIDEOS.length - 1 ? 'disabled style="opacity:.45"' : '') + '>' + tr('label.next') + '</button></div>' +
        '<h3 style="margin-top:1.3rem">' + tr('label.answer') + '</h3><p style="color:var(--ink-2);margin-top:.4rem">' + esc(helpAnswer(v)) + '</p>' +
        (v.img ? '<img src="' + esc(v.img) + '" alt="" style="max-width:100%;border-radius:12px;margin-top:1rem" />' : '') +
        '<div class="entity-actions"><button class="btn sm primary" data-act="faq-edit">' + tr('help.editThisFaq') + '</button>' +
        '<button class="btn sm" data-act="faq-delete">' + tr('label.delete') + '</button></div></div></div>';
    }

    function pageOpenApp() {
      var tiles = MEMBER_PAGES.map(function (p) {
        return '<button class="app-tile" data-member="' + p.id + '"><span class="icon-tile">' + ic('app') + '</span><span>' + tr(p.t) + '</span><small>' + esc(tr(p.d)) + '</small></button>';
      }).join('');
      var extra = [
        { id: 'recipes', t: tr('nav.recipes'), d: tr('openApp.recipesDb') },
        { id: 'videos', t: tr('memberNav.exerciseVideos'), d: tr('openApp.filmedSessions') },
        { id: 'programs', t: tr('memberNav.workoutPrograms'), d: tr('openApp.trainingPrograms') },
        { id: 'builder', t: tr('memberNav.workoutBuilder'), d: tr('openApp.customSession') },
        { id: 'mealplans', t: tr('memberNav.mealPlans'), d: tr('openApp.mealPlans') },
        { id: 'progress', t: tr('label.progress'), d: tr('openApp.weightTracking') },
        { id: 'messages', t: tr('label.messages'), d: tr('openApp.chatCoach') },
        { id: 'subscription', t: tr('memberNav.subscriptionPayments'), d: tr('openApp.planRenewalInvoices') },
        { id: 'quizzes', t: tr('openappUi.quizzes'), d: tr('openApp.checkinQuizzes') }
      ].map(function (p) {
        return '<button class="app-tile" data-member="' + p.id + '"><span class="icon-tile blue">' + ic('spark') + '</span><span>' + p.t + '</span><small>' + esc(p.d) + '</small></button>';
      }).join('');
      return '<div class="page-head"><div><h1>' + tr('nav.openApp') + '</h1><p class="sub">' + tr('openApp.openAsClient') + '</p></div></div>' +
      '<div class="app-grid">' + tiles + '</div>' +
      '<div class="section-label">' + tr('openApp.moreFrom') + '</div><div class="app-grid">' + extra + '</div>';
    }

    function progFiltered() {
      var q = (S.progQ || '').toLowerCase();
      return PROGRAMS.map(function (p, i) { return { p: p, i: i }; })
        .filter(function (r) { return !q || r.p.n.toLowerCase().indexOf(q) > -1 || r.p.level.toLowerCase().indexOf(q) > -1; });
    }
    function progCountText() { return countLine(progFiltered().length, PROGRAMS.length, 'programs'); }
    function progRowsHtml() {
      var rows = progFiltered();
      if (!rows.length) return '<tr><td colspan="6" style="text-align:center;color:var(--ink-3);padding:1.4rem">' + tr('programs.noMatch') + '</td></tr>';
      return rows.map(function (r) {
        var p = r.p;
        return '<tr><td data-l="' + tr('label.select') + '"><input type="checkbox" aria-label="' + tr('programs.select') + ' ' + esc(p.n) + '" /></td>' +
          '<td data-l="' + tr('nav.programs') + '"><button class="u-name-link" data-act="view-program" data-i="' + r.i + '">' + esc(p.n) + '</button>' +
          '<div class="u-mail">' + countLabel(p.dpw, 'day') + ' / ' + tr('plural.week.one') + ' · ' + programMemberLabel(p.n) + '</div></td>' +
          '<td data-l="' + tr('label.weeks') + '">' + p.weeks + '</td>' +
          '<td data-l="' + tr('label.tags') + '"><span class="ev-taglink">' + esc(sentLabel(p, 'level') || vocab(p.level)) + '</span></td>' +
          '<td data-l="' + tr('exerciseList.mostRecent') + '">' + (p.recent || '1w') + '</td>' +
          '<td class="col-actions" data-l="' + tr('label.actions') + '"><button class="ev-icon-btn" data-rowmenu="program" data-i="' + r.i + '" title="' + tr('label.moreOptions') + '" aria-label="' + tr('label.moreOptions') + '">' + ic('dots') + '</button></td></tr>';
      }).join('');
    }
    function programMemberCount(programName) {
      if (!programName) return 0;
      return (USERS || []).filter(function (u) { return !u.archived && u.lw && u.lw.plan === programName; }).length;
    }

    function programMemberLabel(programName) {
      var count = programMemberCount(programName);
      return countLabel(count, 'member');
    }

    function programDayLabel(name, index) {
      var base = String(name || '').replace(/^\s*Day\s+\d+\s*[, , -]\s*/i, '').trim();
      return tr('programs.dayN', { n: index + 1 }) + (base ? ': ' + base : '');
    }


    function bindProgramPool() {
      document.querySelectorAll('[data-prog-exercise]').forEach(function (chip) {
        // Bound on the chip itself: the document-level router runs first and can
        // swallow a click before a listener registered later ever sees it.
        if (!chip.dataset.zfPickBound) {
          chip.dataset.zfPickBound = '1';
          chip.addEventListener('click', function () { if (zfCoarsePointer()) zfPickExercise(chip); });
        }
        chip.addEventListener('dragstart', function (ev) {
          ev.dataTransfer.setData('text/plain', 'zf-exercise:' + chip.getAttribute('data-prog-exercise'));
          ev.dataTransfer.effectAllowed = 'copy';
        });
      });
    }
    function exFiltered() {
      var q = S.exQ.toLowerCase();
      var list = EXERCISES_LIB.map(function (e, i) { return { e: e, i: i }; }).filter(function (r) {
        return (S.exMuscle === 'All' || r.e.muscle === S.exMuscle) &&
          (!S.exLevel || S.exLevel === 'All' || r.e.difficulty === S.exLevel) &&
          (!S.exTag || S.exTag === 'All' || (r.e.tags || []).indexOf(S.exTag) > -1) &&
          (!q || r.e.n.toLowerCase().indexOf(q) > -1);
      });
      if (S.exGroupLevel) {
        list.sort(function (a, b) {
          return DIFFICULTY_LEVELS.indexOf(a.e.difficulty) - DIFFICULTY_LEVELS.indexOf(b.e.difficulty) || a.e.n.localeCompare(b.e.n);
        });
      }
      return list;
    }
    function exCountText() {
      return countLine(exFiltered().length, EXERCISES_LIB.length, 'exercises');
    }
    // The server sends the words beside the stored values: muscleLabel,
    // difficultyLabel, tagsLabels and the rest. The page reads those first and
    // falls back to its own dictionary only when a record arrives without them.
    function sentLabel(row, field) {
      return row && row[field + 'Label'] ? String(row[field + 'Label']) : '';
    }
    function sentLabels(row, field) {
      var list = row && row[field + 'Labels'];
      return list && list.length ? list : null;
    }

    // The packages are rows on the server, named in the reader's language and
    // priced there, so the subscription select is filled from /api/subscriptions
    // instead of five options written into this page. A select keeps the value it
    // already has until the list arrives, then takes the real one.
    var ZF_SUBSCRIPTIONS = { rows: null, lang: '', loading: false };

    function zfSubscriptionOptionsHtml(current) {
      var rows = ZF_SUBSCRIPTIONS.rows || [];
      var chosen = current == null ? '' : String(current);
      var known = rows.some(function (row) { return String(row.value) === chosen; });
      var html = chosen && !known ? '<option value="' + esc(chosen) + '" selected>' + esc(chosen) + '</option>' : '';
      if (!rows.length) return html || '<option value="">' + esc(tr('lists.loading')) + '</option>';
      return html + rows.map(function (row) {
        return '<option value="' + esc(row.value) + '"' + (String(row.value) === chosen ? ' selected' : '') + '>' +
          esc(row.label || row.value) + '</option>';
      }).join('');
    }

    function zfSubscriptionsFill() {
      document.querySelectorAll('select[data-sub-select]').forEach(function (select) {
        var current = select.getAttribute('data-sub-current');
        if (current == null || current === '') current = select.value;
        select.innerHTML = zfSubscriptionOptionsHtml(current);
      });
    }

    function zfSubscriptionsLoad() {
      var chosen = window.lang() === 'en' ? 'en' : 'ar';
      if (ZF_SUBSCRIPTIONS.rows && ZF_SUBSCRIPTIONS.lang === chosen) { zfSubscriptionsFill(); return Promise.resolve(ZF_SUBSCRIPTIONS.rows); }
      if (ZF_SUBSCRIPTIONS.loading) return Promise.resolve(ZF_SUBSCRIPTIONS.rows || []);
      ZF_SUBSCRIPTIONS.loading = true;
      return API.get('/api/subscriptions?lang=' + chosen).then(function (data) {
        ZF_SUBSCRIPTIONS.rows = (data && data.rows) || [];
        ZF_SUBSCRIPTIONS.lang = chosen;
        ZF_SUBSCRIPTIONS.loading = false;
        zfSubscriptionsFill();
        return ZF_SUBSCRIPTIONS.rows;
      }).catch(function () {
        ZF_SUBSCRIPTIONS.loading = false;
        return [];
      });
    }

    function exRowsHtml() {
      var list = exFiltered();
      if (!list.length) return '<tr><td colspan="8" style="text-align:center;color:var(--ink-3);padding:1.4rem">' + tr('exercises.noMatch') + '</td></tr>';
      var lastLevel = '';
      return list.map(function (r) {
        var e = r.e;
        var groupHead = '';
        if (S.exGroupLevel && e.difficulty !== lastLevel) {
          lastLevel = e.difficulty;
          groupHead = '<tr class="group-head"><td colspan="8">' + esc(sentLabel(e, 'difficulty') || diffLevelLabel(e.difficulty)) + ': ' +
            countLabel(list.filter(function (x) { return x.e.difficulty === e.difficulty; }).length, 'exercise') + '</td></tr>';
        }
        return groupHead + '<tr><td data-l="' + tr('label.select') + '"><input type="checkbox" aria-label="' + tr('programs.select') + ' ' + esc(e.n) + '" /></td>' +
          '<td data-l="' + tr('label.exercises') + '"><span style="display:flex;gap:.65rem;align-items:center">' +
          '<span class="ev-thumb" style="background:' + e.col + '">' + ic('play') + '</span>' +
          '<button class="u-name-link" data-act="view-ex" data-i="' + r.i + '">' + esc(e.n) + '</button></span></td>' +
          '<td data-l="' + tr('label.tags') + '">' + (sentLabels(e, 'tags') || (e.tags || []).map(muscleLabel)).map(function (tag) { return '<span class="ev-taglink" style="margin-right:.3rem">' + esc(tag) + '</span>'; }).join('') + '</td>' +
          '<td data-l="' + tr('diff.title') + '"><span class="badge blue">' + esc(sentLabel(e, 'difficulty') || diffLevelLabel(e.difficulty)) + '</span></td>' +
          '<td data-l="' + tr('exerciseModal.muscleGroup') + '">' + esc(sentLabel(e, 'muscle') || muscleLabel(e.muscle)) + '</td>' +
          '<td data-l="' + tr('label.category') + '">' + esc(sentLabel(e, 'exCat') || exerciseCategoryLabel(e.exCat || 'Strength')) + '</td>' +
          '<td data-l="' + tr('exerciseList.mostRecent') + '"><span style="color:var(--ev-blue);font-weight:650">' + esc(e.recent || '1w') + '</span></td>' +
          '<td data-l="' + tr('label.custom') + '">' + (e.custom ? '<span style="color:var(--ink-3)" title="' + tr('exerciseList.custom') + '">' + ic('checkcircle') + '</span>' : '') + '</td>' +
          '<td class="col-actions" data-l="' + tr('label.actions') + '"><button class="ev-icon-btn" data-rowmenu="exercise" data-i="' + r.i + '" title="' + tr('label.moreActions') + '" aria-label="' + tr('label.moreActions') + '">' + ic('dots') + '</button></td></tr>';
      }).join('');
    }
    function planFiltered() {
      var q = (S.planQ || '').toLowerCase();
      return MEALPLANS.map(function (p, i) { return { p: p, i: i }; })
        .filter(function (r) {
          return (!q || r.p.n.toLowerCase().indexOf(q) > -1) &&
            (!S.planTag || S.planTag === 'All' || (r.p.tags || []).indexOf(S.planTag) > -1);
        });
    }
    function planCountText() { return countLine(planFiltered().length, MEALPLANS.length, 'meal plans'); }
    // The four meal plans the app ships with carry English names and descriptions
    // in the database; the screen shows them in Arabic and leaves a plan the coach
    // writes himself exactly as he wrote it.
    var PLAN_LABELS = {
      'Balanced — 2,200 kcal': ['memberPlan.balancedName', 'memberPlan.balancedDesc'],
      'Fat Loss — 1,800 kcal': ['memberPlan.fatLossName', 'memberPlan.fatLossDesc'],
      'Muscle Gain — 2,800 kcal': ['memberPlan.muscleGainName', 'memberPlan.muscleGainDesc'],
      'Low Carb — 1,900 kcal': ['memberPlan.lowCarbName', 'memberPlan.lowCarbDesc']
    };
    function planLabel(plan) { var hit = PLAN_LABELS[plan.n]; return hit ? tr(hit[0]) : plan.n; }
    function planDescLabel(plan) { var hit = PLAN_LABELS[plan.n]; return hit ? tr(hit[1]) : plan.desc; }

    function planRowsHtml() {
      var rows = planFiltered();
      if (!rows.length) return '<tr><td colspan="8" style="text-align:center;color:var(--ink-3);padding:1.4rem">' + tr('mealPlan.noMatch') + '</td></tr>';
      return rows.map(function (r) {
        var p = r.p;
        return '<tr><td data-l="' + tr('label.select') + '"><input type="checkbox" aria-label="' + tr('programs.select') + ' ' + esc(p.n) + '" /></td>' +
          '<td data-l="' + tr('plans.mealPlan') + '"><button class="u-name-link" data-act="view-plan" data-i="' + r.i + '">' + esc(planLabel(p)) + '</button><div class="u-mail">' + esc(planDescLabel(p)) + '</div></td>' +
          '<td data-l="' + tr('label.calories') + '"><span class="badge green">' + p.kcal + ' ' + tr('label.kcal') + '</span></td>' +
          '<td data-l="' + tr('label.protein') + '">' + p.p + ' ' + tr('label.gram') + '</td>' +
          '<td data-l="' + tr('label.carbs') + '">' + p.c + ' ' + tr('label.gram') + '</td>' +
          '<td data-l="' + tr('label.fat') + '">' + p.f + ' ' + tr('label.gram') + '</td>' +
          '<td data-l="' + tr('label.members') + '"><span class="badge blue">' + programMemberLabel(p.n) + '</span></td>' +
          '<td class="col-actions" data-l="' + tr('label.actions') + '"><span style="display:flex;gap:.35rem;justify-content:flex-end"><button class="btn primary sm" data-act="view-plan" data-i="' + r.i + '">' + tr('label.open') + '</button>' +
          '<button class="ev-icon-btn" data-rowmenu="mealplan" data-i="' + r.i + '" title="' + tr('label.moreOptions') + '" aria-label="' + tr('label.moreOptions') + '">' + ic('dots') + '</button></span></td></tr>';
      }).join('');
    }


    function nutFiltered() {
      var q = S.nutQ.toLowerCase();
      return RECIPES.map(function (recipe, recipeIdx) { return { recipe: recipe, recipeIdx: recipeIdx }; })
        .filter(function (row) {
          var recipe = row.recipe;
          return (S.nutCat === 'All' || recipe.cat === S.nutCat) &&
            (!S.recipeDiet || S.recipeDiet === 'All' || (recipe.dietTags || []).indexOf(S.recipeDiet) > -1) &&
            (!q || recipe.n.toLowerCase().indexOf(q) > -1);
        });
    }
    function nutCountText() { return countLine(nutFiltered().length, RECIPES.length, 'recipes'); }
    function nutRowsHtml() {
      var list = nutFiltered();
      if (!list.length) return '<tr><td colspan="8" style="text-align:center;color:var(--ink-3);padding:1.4rem">' + tr('memberRecipes.noMatch') + '</td></tr>';
      return list.map(function (row) {
        var r = row.recipe;
        return '<tr><td data-l="' + tr('label.select') + '"><input type="checkbox" aria-label="' + tr('programs.select') + ' ' + esc(r.n) + '" /></td>' +
          '<td data-l="' + tr('label.recipe') + '"><button class="u-name-link" data-act="recipe-open" data-i="' + row.recipeIdx + '">' + esc(r.n) + '</button></td>' +
          '<td data-l="' + tr('label.category') + '"><span class="badge grey">' + esc(r.cat) + '</span></td>' +
          '<td data-l="' + tr('label.calories') + '"><span class="badge green">' + r.kcal + ' kcal</span></td>' +
          '<td data-l="' + tr('label.protein') + '">' + r.p + 'g</td>' +
          '<td data-l="' + tr('label.carbs') + '">' + r.c + 'g</td>' +
          '<td data-l="' + tr('label.fat') + '">' + r.f + 'g</td>' +
          '<td data-l="' + tr('label.time') + '"><span class="badge blue">' + r.min + ' min</span></td>' + rowMenuBtn('recipe', row.recipeIdx) + '</tr>';
      }).join('');
    }
    function potMatches(p) {
      var q = (S.potQ || '').toLowerCase();
      var searchOk = !q || p.n.toLowerCase().indexOf(q) > -1 || phoneMatches(p.ph, q) ||
        (p.social || '').toLowerCase().indexOf(q) > -1 || (p.code || '').toLowerCase().indexOf(q) > -1 ||
        (p.goal || '').toLowerCase().indexOf(q) > -1 || (p.status || '').toLowerCase().indexOf(q) > -1;
      var sourceOk = !S.potSource || S.potSource === 'All' || potSourceKey(p.source) === S.potSource;
      return searchOk && sourceOk;
    }
    function potCard(p, i) {
      var digits = p.ph.replace(/[^0-9]/g, '');
      var noContact = p.lastContact ? daysSince(p.lastContact) : null;
      return '<div class="card" style="padding:1rem;margin-bottom:.8rem">' +
        '<div style="display:flex;gap:.5rem;align-items:flex-start;flex-wrap:wrap"><strong style="flex:1;min-width:120px">' + esc(p.n) + '</strong>' +
        '<span class="badge blue">' + esc(p.source) + '</span>' +
        (p.code ? '<span class="badge grey" title="' + tr('potential.memberCode') + '">' + esc(p.code) + '</span>' : '') + '</div>' +
        '<div style="font-size:.85rem;color:var(--ink-2);line-height:1.55;margin-top:.45rem">' +
          (p.goal ? '<div>' + tr('potential.goal') + '<strong style="color:var(--ink)">' + esc(p.goal) + '</strong></div>' : '') +
          (p.problem ? '<div>His problem: ' + esc(p.problem) + '</div>' : '') +
          (p.handled ? '<div>What was done: ' + esc(p.handled) + '</div>' : '') +
          (p.pkg ? '<div>' + tr('potential.interestedIn', { value: esc(packageLabel(p.pkg)) }) + '</div>' : '') +
          (p.offerDate ? '<div>' + tr('potential.offerSent', { date: fmtDate(p.offerDate), ago: agoLabel(daysSince(p.offerDate)) }) +
            (p.lastOfferDate && p.lastOfferDate !== p.offerDate ? tr('potential.resent', { date: fmtDate(p.lastOfferDate) }) : '') + '</div>'
            : (p.handled ? '' : '<div>' + tr('potential.nothingDone') + (noContact != null ? tr('potential.waiting', { count: countLabel(noContact, 'day') }) : '') + '</div>')) +
          (p.hold ? '<div>' + tr('potential.holdingBack', { value: esc(p.hold) }) + '</div>' : '') +
          (p.why ? '<div>' + tr('potential.whyNot', { value: esc(p.why) }) + '</div>' : '') +
          (p.social ? '<div>' + tr('potential.social', { value: esc(p.social) }) + '</div>' : '') +
          '<div>' + esc(p.ph) + '</div>' +
          (p.lastContact ? '<div>' + tr('potential.lastContact', { date: fmtDate(p.lastContact) }) + (noContact > 0 ? tr('potential.noContactFor', { count: countLabel(noContact, 'day') }) : '') + '</div>' : '') +
          (p.nextFollow ? '<div>' + tr('potential.nextFollowUp', { date: fmtDate(p.nextFollow) }) + '</div>' : '') +
          (p.note ? '<div style="color:var(--ink-3)">“' + esc(p.note) + '”</div>' : '') +
        '</div>' +
        '<div class="chip-row" style="margin-top:.7rem" role="group" aria-label="' + tr('potential.moveToStatus', { name: esc(p.n) }) + '">' +
          POT_STATUSES.map(function (status) {
            return '<button class="chip' + (p.status === status ? ' on' : '') + '" data-potstatus="' + i + '" data-v="' + esc(status) + '">' + esc(status) + '</button>';
          }).join('') +
        '</div>' +
        '<div style="display:flex;gap:.4rem;flex-wrap:wrap;margin-top:.7rem">' +
          '<a class="btn sm wa" href="' + waLink(digits) + '" target="_blank" rel="noopener">' + I.wa + ' WhatsApp</a>' +
          '<button class="btn sm" data-act="pot-write-offer" data-i="' + i + '">' + tr('potential.writeOffer') + '</button>' +
          '<button class="btn sm" data-act="pot-offer" data-i="' + i + '">' + tr('potential.sendOffer') + '</button>' +
          '<button class="btn sm" data-act="pot-followed" data-i="' + i + '">' + tr('potential.followedUp') + '</button>' +
          '<button class="btn sm" data-act="pot-edit" data-i="' + i + '">' + tr('label.edit') + '</button>' +
          '<button class="btn sm" data-act="pot-delete" data-i="' + i + '">' + tr('label.delete') + '</button>' +
          '<button class="btn sm primary" data-act="pot-joined" data-i="' + i + '">' + tr('potential.joined') + '</button>' +
        '</div></div>';
    }
    function addPotentialModal() { potentialModal(null); }
    function writeOfferModal(i) {
      var p = POTENTIAL[i]; if (!p) return;
      var fallback = 'Hello ' + p.n + ', this is ZF Coaching. ' + (p.pkg ? 'About the ' + p.pkg + ' you asked about, ' : '') +
        'we would love to help you reach your goal' + (p.goal ? ' (' + p.goal + ')' : '') + '. Shall I send you the full offer details?';
      openModal(modalHead(tr('offerModal.write') + esc(p.n)) +
        '<form id="offer-form" style="display:grid;gap:.85rem">' +
        '<div><label class="field">' + tr('offerModal.message') + '</label><textarea class="input" id="offer-text" rows="5">' + esc(p.offerMessage || fallback) + '</textarea></div>' +
        '<p style="font-size:.85rem;color:var(--ink-3)">' + tr('offerModal.hint') + '</p>' +
        '<div style="display:flex;gap:.6rem;flex-wrap:wrap"><button class="btn" type="submit">' + tr('offerModal.save') + '</button>' +
        '<button class="btn primary" type="button" id="offer-send">' + tr('offerModal.saveAndSend') + '</button></div></form>');
      function saveOffer() { p.offerMessage = document.getElementById('offer-text').value.trim(); return p.offerMessage; }
      document.getElementById('offer-form').addEventListener('submit', function (e) {
        e.preventDefault(); saveOffer(); closeModal(); renderAdmin(); toast(tr('toast.offerSaved', { name: p.n }));
      });
      document.getElementById('offer-send').addEventListener('click', function () {
        var message = saveOffer();
        sendPotentialOffer(p, message);
        closeModal(); renderAdmin();
      });
    }
    function sendPotentialOffer(p, message) {
      if (!p.offerDate) p.offerDate = todayStr();
      p.lastOfferDate = todayStr();
      p.lastContact = todayStr();
      if (p.status === 'No offer yet' || p.status === 'Expired client') p.status = 'Offer sent';
      var text = message || p.offerMessage || ('Hello ' + p.n + ', this is ZF Coaching. ' + (p.pkg ? 'About the ' + p.pkg + ' you asked about, ' : '') +
        'we would love to help you reach your goal' + (p.goal ? ' (' + p.goal + ')' : '') + '. Shall I send you the full offer details?');
      window.open(waLink(p.ph) + '?text=' + encodeURIComponent(text), '_blank');
      toast(tr('toast.offerSent', { name: p.n }));
    }


    
