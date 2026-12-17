// The library: the coach's own material, programs, workouts, sections,
// exercises, forms, tasks, meal plans, recipes, ingredients, recipe books,
// metric groups, knowledge, courses and documents. This file holds the pages
// and the tables they draw; the editors they open are still in index.html and
// move here next. The code is unchanged, only the file moved.

    // Fixed vocabulary the database stores in English, difficulty levels and
    // recipe categories, is shown in the reader's language. A client's own
    // words are not in this table and pass through untouched.
    var LIB_VOCAB = {
      'Beginner': 'label.beginner', 'Intermediate': 'label.intermediate', 'Advanced': 'label.advanced',
      'All levels': 'programForm.allLevels',
      'Breakfast': 'label.breakfast', 'Lunch': 'label.lunch', 'Dinner': 'label.dinner',
      'Snack': 'label.snack', 'Snacks': 'label.snacks',
      'Strength': 'label.strength', 'Nutrition': 'label.nutrition', 'Full Body': 'label.fullBody',
      'Chest': 'label.chest', 'Shoulders': 'label.shoulders', 'Abdomen': 'label.abdomen',
      'Neck': 'label.neck', 'Hip': 'label.hip', 'Forearm': 'label.forearm', 'Waist': 'label.waist'
    };
    function vocab(v) {
      if (v == null) return v;
      var key = LIB_VOCAB[v];
      if (key) return tr(key);
      // A stored value can carry its level with it: 'B · Intermediate'.
      var text = String(v);
      if (text.indexOf(' · ') < 0) return v;
      return text.split(' · ').map(function (part) {
        var partKey = LIB_VOCAB[part];
        return partKey ? tr(partKey) : part;
      }).join(' · ');
    }
    // A program's focus is stored in English and shown in the reader's language.
    // The menu used to hand the translated word to the option's value, so a program
    // created in Arabic kept an Arabic string and read Arabic inside the English app.
    var MODALITY_KEYS = {
      'Strength/Hypertrophy': 'label.strengthHypertrophy', 'Cardiovascular Training': 'program.cardioTraining',
      'HIIT': 'label.hiit', 'Speed/Power': 'label.speedPower', 'Recovery Training': 'program.recoveryTraining',
      'Mind-Body': 'label.mindBody', 'Combination': 'label.combination'
    };
    var MODALITIES = Object.keys(MODALITY_KEYS);
    function modalityLabel(value) { return MODALITY_KEYS[value] ? tr(MODALITY_KEYS[value]) : value; }

    // The stored question type stays English; the menu shows it in the reader's language.
    function formTypeLabel(type) {
      var map = {
        'Welcome screen': 'form.welcomeScreen', 'Short text': 'form.shortText', 'Long text': 'form.longText',
        'Choice': 'form.singleChoice', 'Multiple choice': 'form.multipleChoice', 'Yes / No': 'form.yesNo',
        'Signature': 'label.signature', 'Image and text': 'form.imageAndText', 'Number': 'form.number',
        'Date': 'form.date', 'Rating': 'form.rating', 'Photo upload': 'form.photoUpload'
      };
      return map[type] ? tr(map[type]) : type;
    }

    // Stored values keep their English spelling in the database; the screen shows
    // the Arabic label for the ones the app itself seeds. A value the app has never
    // seen (a coach's own form name, a new level) is shown exactly as stored.
    var DIFF_LEVEL_KEYS = {
      'A · Beginner': 'diffLevel.beginner', 'B · Intermediate': 'diffLevel.intermediate',
      'C · Advanced': 'diffLevel.advanced', 'D · Expert': 'diffLevel.expert'
    };
    // A difficulty level has a stored value (the English name an exercise carries)
    // and a label per language. The value never moves; the label is what changes
    // when the level is renamed, so the exercises keep pointing at the same level.
    function difficultyValue(row) {
      if (!row) return '';
      if (row.data && row.data.value) return String(row.data.value);
      return String(row.labelEn || row.n || '');
    }
    function difficultyRowFor(level) {
      var rows = (typeof DIFFICULTY_ROWS !== 'undefined' && DIFFICULTY_ROWS) || [];
      var wanted = String(level == null ? '' : level);
      var found = null;
      rows.forEach(function (row) {
        if (found) return;
        if (difficultyValue(row) === wanted || String(row.n) === wanted) found = row;
      });
      return found;
    }
    function diffLevelLabel(level) {
      var row = difficultyRowFor(level);
      if (row) {
        var sent = window.lang() === 'en' ? (row.labelEn || row.nLabel) : (row.nLabel || row.labelAr || row.labelEn);
        if (sent) return String(sent);
      }
      if (DIFF_LEVEL_KEYS[level]) return tr(DIFF_LEVEL_KEYS[level]);
      var key = LIB_VOCAB[level];
      return key ? tr(key) : level;
    }
    var FORM_NAME_KEYS = {
      'Initial / Detailed Form': 'formName.initialDetailed',
      'Weekly Check-in': 'formName.weekly',
      'Welcome Form': 'formName.welcome'
    };
    function formNameLabel(name) { return FORM_NAME_KEYS[name] ? tr(FORM_NAME_KEYS[name]) : name; }
    var FORUM_MEMBER_KEYS = { 'All clients': 'forumMembers.all', 'Choose clients…': 'forumMembers.choose', 'Nobody yet': 'forumMembers.nobody' };
    function forumMemberLabel(value) { return FORUM_MEMBER_KEYS[value] ? tr(FORUM_MEMBER_KEYS[value]) : value; }
    var VIDEO_SRC_KEYS = { 'Filmed by ZF Coaching': 'videoSrc.filmed', 'YouTube': 'videoSrc.youtube', 'Vimeo': 'videoSrc.vimeo', 'Other': 'videoSrc.other' };
    function videoSrcLabel(value) { return VIDEO_SRC_KEYS[value] ? tr(VIDEO_SRC_KEYS[value]) : value; }
    // A diet tag is stored in English and read in Arabic; a tag the app has never
    // seen (one the coach typed) is shown exactly as typed.
    var DIET_TAG_KEYS = {
      'Balanced': 'label.balanced', 'High Protein': 'label.highProtein', 'Low Fat': 'label.lowFat',
      'Low Carb': 'label.lowCarb', 'High Calorie': 'dietTag.highCalorie',
      'Medium Calorie': 'dietTag.mediumCalorie', 'Low Calorie': 'dietTag.lowCalorie'
    };
    function dietTagLabel(value) { return DIET_TAG_KEYS[value] ? tr(DIET_TAG_KEYS[value]) : value; }
    function sourceLabel(value) {
      if (value === 'Database') return tr('library.sourceDatabase');
      if (!value || value === 'Yours') return tr('label.yours');
      return value;
    }
    // A goal, a countdown reminder and an assigned task each keep their state in
    // English; the menu shows it in the reader's language.
    var STATE_KEYS = {
      'In progress': 'common.inProgress', 'Achieved': 'label.achieved', 'Paused': 'label.paused',
      'Pending': 'dashboard.barPending', 'Done': 'label.done', 'Missed': 'label.missed',
      '1 day before': 'label.1DayBefore', '3 days before': 'label.3DaysBefore',
      '1 week before': 'label.1WeekBefore', 'Never': 'label.never'
    };
    function stateLabel(value) { return STATE_KEYS[value] ? tr(STATE_KEYS[value]) : value; }
    // A recipe category is stored in English and read in Arabic; a category the
    // coach typed is shown exactly as typed.
    var RECIPE_CAT_KEYS = {
      'Breakfast': 'label.breakfast', 'Lunch': 'label.lunch', 'Dinner': 'label.dinner',
      'Snack': 'label.snack', 'Snacks': 'label.snacks', 'Others': 'label.others',
      'Seafood': 'label.seafood', 'Beef': 'label.beef', 'Chicken': 'label.chicken',
      'Vegetarian': 'label.vegetarian'
    };
    function recipeCatLabel(value) { return RECIPE_CAT_KEYS[value] ? tr(RECIPE_CAT_KEYS[value]) : value; }
    function pageKnowledge() {
      var list = KB_ARTICLES || [];
      return '<div class="page-head" style="margin-bottom:.7rem"><div><h1>' + tr('knowledge.title') + '</h1>' +
        '<p class="sub">' + tr('knowledge.subtitle') + '</p></div>' +
        '<div class="spacer"></div><button class="btn" data-admin="help">' + tr('knowledge.helpVideos') + '</button>' +
        '<button class="btn primary" data-act="kb-add">' + ic('plus') + ' ' + tr('label.addQuestion') + '</button></div>' +
        (list.length ? '<div style="display:grid;gap:.7rem">' + list.map(function (article, articleIdx) {
          return '<div class="card"><div style="display:flex;gap:.6rem;align-items:flex-start;flex-wrap:wrap">' +
            '<h3 style="flex:1;min-width:200px;margin:0">' + esc(article.q) + '</h3>' +
            '<button class="btn sm" data-act="kb-edit" data-i="' + articleIdx + '">' + tr('label.edit') + '</button>' +
            '<button class="btn sm danger" data-act="kb-delete" data-i="' + articleIdx + '">' + tr('label.delete') + '</button></div>' +
            '<p style="color:var(--ink-2);font-size:.9rem;line-height:1.6;margin-top:.5rem;white-space:pre-wrap">' + esc(article.a || tr('knowledge.noAnswer')) + '</p>' +
            ((article.tags || []).length ? '<div style="margin-top:.5rem">' + article.tags.map(function (tag) {
              return '<span class="badge blue" style="margin-right:.3rem">' + esc(tag) + '</span>';
            }).join('') + '</div>' : '') + '</div>';
        }).join('') + '</div>'
          : '<div class="card ev-empty"><div class="art">❓</div><h3>' + tr('knowledge.nothingWritten') + '</h3>' +
            '<p style="color:var(--ink-2);font-size:.9rem">' + tr('knowledge.addFirst') + '</p></div>');
    }
    function pagePrograms() {
      var banner = S.hideProgBanner ? '' :
        '<div class="ev-banner"><div style="flex:1;min-width:240px"><h2>' + tr('programs.templates') + '</h2>' +
        '<p>' + tr('programs.templatesIntro') + '</p></div>' +
        '<button class="btn black" data-act="prog-templates">' + tr('programs.explore') + '</button>' +
        '<button class="btn ghost sm" data-act="hide-banner" style="color:#fff">' + tr('programs.hideBanner') + '</button></div>';
      return '<div class="page-head" style="margin-bottom:.7rem"><div><h1>' + tr('programs.library') + '</h1></div></div>' +
        banner +
        '<div class="ev-toolbar"><div class="searchbox"><span class="mag">' + I.search + '</span>' +
          '<input class="input" id="prog-q" type="text" placeholder="' + tr('programs.search') + '" value="' + esc(S.progQ || '') + '" /></div>' +
          '<button class="btn" data-pop-btn="libfilter">' + ic('funnel') + ' ' + tr('label.filter') + '</button>' +
          '<button class="btn" data-pop-btn="libtags">' + ic('tag') + ' ' + tr('label.tags') + '</button>' +
          '<span style="flex:1"></span>' +
          '<button class="btn primary" data-act="create-program">' + ic('plus') + ' ' + tr('label.addNewProgram') + '</button></div>' +
        '<div class="table-wrap"><table class="users lib"><thead><tr>' +
          '<th><input type="checkbox" data-check-all="prog-tbody" aria-label="' + tr('programs.selectAll') + '" /></th><th>' + tr('label.programs') + PROGRAMS.length + ') ∨</th><th>' + tr('label.weeks') + '</th><th>' + tr('label.tags') + '</th><th>' + tr('exerciseList.mostRecent') + '</th><th class="col-actions"></th>' +
        '</tr></thead><tbody id="prog-tbody">' + progRowsHtml() + '</tbody></table></div>' +
        '<div id="prog-count">' + paginationHtml(progFiltered().length, PROGRAMS.length) + '</div>';
    }

    // The day number is the day's place in the week, not a number stored in its
    // name. Reordering used to leave tr('programs.day2') first and tr('programs.day1') second.
    // How many clients are actually on a program, counted from their records.
    // The stored number is a leftover from the sample data and read 0 while a
    // client was assigned to the same program.
    // A rest written "60 sec" in the data reads as a number and a word in the
    // page's own language, inside an isolate so the two numbers beside it cannot
    // swap places on an Arabic line.
    function restText(raw) {
      var text = String(raw == null ? '' : raw).trim();
      var match = text.match(/^(\d+(?:\.\d+)?)\s*(?:sec|secs|seconds|s)$/i);
      if (match) return tr('label.restSeconds', { n: match[1] });
      return text;
    }
    function pageProgram() {
      var p = PROGRAMS[S.programIdx];
      if (!p) return pagePrograms();
      var weekBtns = '';
      for (var w = 1; w <= Math.min(p.weeks, 12); w++) weekBtns += '<button class="' + (S.progWeek === w ? 'on' : '') + '" data-act="prog-week" data-v="' + w + '">' + esc(tr('label.weekTab', { n: w })) + '</button>';
      var days = (p.days || []).length ? p.days.map(function (d, dayIdx) {
        return '<div class="card" draggable="true" data-prog-day="' + dayIdx + '"><div style="display:flex;gap:.4rem;align-items:center;margin-bottom:.5rem;flex-wrap:wrap">' +
          '<h3 style="flex:1;min-width:160px">⠿ ' + esc(programDayLabel(d.n, dayIdx)) + '</h3>' +
          '<button class="btn ghost sm" data-act="prog-day-move" data-i="' + dayIdx + '" data-v="-1"' + (dayIdx === 0 ? ' disabled style="opacity:.4;cursor:not-allowed"' : '') + ' aria-label="' + tr('program.moveDayEarlier') + '">↑</button>' +
          '<button class="btn ghost sm" data-act="prog-day-move" data-i="' + dayIdx + '" data-v="1"' + (dayIdx === p.days.length - 1 ? ' disabled style="opacity:.4;cursor:not-allowed"' : '') + ' aria-label="' + tr('program.moveDayLater') + '">↓</button>' +
          '<button class="btn ghost sm" data-act="prog-day-edit" data-i="' + dayIdx + '">' + tr('program.editDay') + '</button>' +
          '<button class="btn ghost sm" data-act="prog-day-delete" data-i="' + dayIdx + '">' + tr('program.deleteDay') + '</button></div>' +
          d.ex.map(function (e, exerciseIdx) {
            var swapOptions = exerciseSwapOptions(e[0], e[3]);
            return '<div class="prog-row"><div class="prog-row-name">' + esc(dayLabelPart(d, exerciseIdx, 0)) +
              (e[3] ? '<br /><small>' + tr('label.inPlaceOf') + ' ' + esc(dayLabelPart(d, exerciseIdx, 3)) + '</small>' : '') + '</div>' +
              '<div class="prog-row-meta"><b>' + esc(e[1]) + '</b>' + ' ' + tr('label.restDot') + ' ' + '\u2066' + esc(restText(e[2])) + '\u2069' + '</div>' +
              '<div class="prog-row-actions">' +
              (swapOptions.length ? '<button class="btn ghost sm" data-act="prog-exercise-swap" data-i="' + dayIdx + '" data-ex="' + exerciseIdx + '">' + tr('label.swap') + '</button>' : '') +
              '<button class="btn ghost sm" data-act="prog-exercise-edit" data-i="' + dayIdx + '" data-ex="' + exerciseIdx + '">' + tr('label.edit') + '</button>' +
              '<button class="btn ghost sm" data-act="prog-exercise-delete" data-i="' + dayIdx + '" data-ex="' + exerciseIdx + '">' + tr('label.delete') + '</button></div></div>';
          }).join('') +
          '<button class="btn sm" style="margin-top:.7rem" data-act="prog-exercise-add" data-i="' + dayIdx + '">+ ' + tr('programExercise.addAction') + '</button></div>';
      }).join('') : '<div class="card"><p style="color:var(--ink-2)">' + tr('program.noDays') + '</p></div>';
      return '<button class="btn ghost sm" data-admin="programs" style="margin-bottom:1rem;padding-left:0">' + tr('program.backToPrograms') + '</button>' +
      '<div class="card" style="margin-bottom:1rem"><div style="display:flex;gap:.6rem;flex-wrap:wrap;align-items:center"><h1 style="font-size:1.4rem;flex:1;min-width:200px">' + esc(p.n) + '</h1>' +
        '<span class="badge grey">' + esc(sentLabel(p, 'level') || vocab(p.level)) + '</span><span class="badge grey">' + countLabel(p.weeks, 'week') + '</span><span class="badge grey">' + countLabel(p.dpw, 'day') + ' / ' + tr('plural.week.one') + '</span><span class="badge green">' + programMemberLabel(p.n) + '</span>' +
        (p.focus ? '<span class="badge blue">' + esc(modalityLabel(p.focus)) + '</span>' : '') +
        (p.coverName ? '<span class="badge grey">' + tr('label.cover') + ' ' + esc(p.coverName) + '</span>' : '') + '</div>' +
        '<p style="color:var(--ink-2);font-size:.92rem;margin-top:.55rem">' + esc(p.desc) + '</p>' +
        '<div style="display:flex;gap:.6rem;flex-wrap:wrap;margin-top:1rem"><button class="btn primary sm" data-admin="users">' + tr('program.assignToMember') + '</button>' +
        '<button class="btn sm" data-act="program-edit" data-i="' + S.programIdx + '">' + tr('program.editProgram') + '</button>' +
        '<button class="btn sm" data-act="prog-day-add">' + tr('label.addDay') + '</button>' +
        '<button class="btn sm" data-admin="exercises">' + tr('program.openLibrary') + '</button>' +
        '<button class="btn sm danger" data-act="program-delete" data-i="' + S.programIdx + '">' + tr('program.deleteProgram') + '</button></div></div>' +
      '<div style="display:flex;flex-wrap:wrap;gap:.7rem;align-items:center;margin-bottom:1rem"><span class="seg" role="group" aria-label="' + tr('program.week') + '">' + weekBtns + '</span>' +
      '<span style="color:var(--ink-3);font-size:.85rem">' + '\u2066' + esc(tr('label.weekOf', { n: S.progWeek, total: p.weeks })) + '\u2069' + tr('label.theSameSplitRunsEveryWeekLoadsProgressWeekByWeek') + '</span></div>' +
      '<div class="card" style="margin-bottom:1rem"><h3 style="margin-bottom:.35rem">' + tr('label.exercises') + ' ' + (zfCoarsePointer() ? tr('program.tapHint') : tr('label.dragOneOntoADay')) + '</h3>' +
        '<p style="color:var(--ink-2);font-size:.86rem;margin-bottom:.5rem">' + (zfCoarsePointer()
          ? tr('label.tapAnExerciseToSelectItThenTapTheDayItGoesOnItJoinsThatDayWithADefaultOf310And60sRestEditTheSetsAfter')
          : tr('label.dropItOnADayCardBelowAndItJoinsThatDayWithADefaultOf310And60sRestEditTheSetsAfter')) + '</p>' +
        '<div style="display:flex;flex-wrap:wrap;gap:.4rem;max-height:170px;overflow-y:auto">' +
        (EXERCISES_LIB.length ? EXERCISES_LIB.slice(0, 60).map(function (exercise, exerciseIdx) {
          return '<span draggable="true" data-prog-exercise="' + exerciseIdx + '" style="cursor:' + (zfCoarsePointer() ? 'pointer' : 'grab') + ';border:1px solid var(--line);border-radius:999px;padding:.2rem .65rem;font-size:.83rem;background:var(--surface-2)">' + esc(exercise.n) + '</span>';
        }).join('') : '<span style="color:var(--ink-3);font-size:.86rem">' + tr('program.noExercisesInLibrary') + '</span>') +
        '</div></div>' +
      '<div class="grid c2">' + days + '</div>';
    }
    function pageExercises() {
      return '<div class="page-head" style="margin-bottom:.7rem"><div><h1>' + tr('exercises.library') + '</h1></div></div>' +
        '<div class="ev-toolbar"><div class="searchbox"><span class="mag">' + I.search + '</span>' +
        '<input class="input" id="ex-q" type="text" placeholder="' + tr('exercises.search') + '" value="' + esc(S.exQ) + '" /></div>' +
        '<button class="btn" data-pop-btn="exfilter">' + ic('funnel') + ' ' + tr('label.filter') + '</button>' +
        '<button class="btn" data-pop-btn="extags">' + ic('tag') + ' ' + tr('label.tags') + '</button>' +
        '<button class="btn" data-admin="difficulty">' + ic('chart') + ' ' + tr('label.difficultyLevels') + '</button>' +
        '<button class="btn" data-act="manage-tags">' + ic('tag') + ' ' + tr('lists.manageTags') + '</button>' +
        '<span style="flex:1"></span>' +
        '<button class="btn primary" data-act="create-exercise">' + ic('plus') + ' ' + tr('exercise.addNew') + '</button></div>' +
        '<div class="chip-row" style="margin-bottom:.8rem">' +
        ['All'].concat(DIFFICULTY_LEVELS).map(function (level) {
          var count = level === 'All' ? EXERCISES_LIB.length : EXERCISES_LIB.filter(function (e) { return e.difficulty === level; }).length;
          var chipLabel = level === 'All' ? tr('label.all') : diffLevelLabel(level);
          return '<button class="chip' + ((S.exLevel || 'All') === level ? ' on' : '') + '" data-exlevel="' + esc(level) + '">' + esc(chipLabel) + ' (' + count + ')</button>';
        }).join('') +
        '<button class="chip' + (S.exGroupLevel ? ' on' : '') + '" data-act="ex-group-level">' + tr('exLib.groupByDifficulty') + '</button>' +
        (S.exTag && S.exTag !== 'All' ? '<button class="chip on" data-act="ex-clear-tag">' + tr('metricGroups.tag') + ' ' + esc(S.exTag) + ' ×</button>' : '') +
        '</div>' +
        '<div class="table-wrap"><table class="users lib"><thead><tr>' +
          '<th><input type="checkbox" data-check-all="ex-tbody" aria-label="' + tr('exercises.selectAll') + '" /></th><th>' + tr('label.exercisesOpen') + EXERCISES_LIB.length + ') ∨</th><th>' + tr('label.tags') + '</th><th>' + tr('diff.title') + ' ∨' + '</th><th>' + tr('exercises.muscleGroupFilter') + '</th><th>' + tr('exercises.categoryFilter') + '</th><th>' + tr('exerciseList.mostRecent') + '</th><th>' + tr('label.custom') + '</th><th class="col-actions"></th>' +
        '</tr></thead><tbody id="ex-tbody">' + exRowsHtml() + '</tbody></table></div>' +
        '<div id="ex-count">' + paginationHtml(exFiltered().length, EXERCISES_LIB.length) + '</div>' +
        '<p style="color:var(--ink-3);font-size:.83rem">' + tr('label.videosMarkedWithAGreenCheckAreYourOwnFilmedSessionsTheRestAreYoutubeTutorials') + '</p>';
    }
    // The equipment a movement needs, said in the reader's language. The stored
    // word stays as it was: filters and saves still use it.
    var EQUIPMENT_KEYS = {
      'barbell': 'equip.barbell', 'cable machine': 'equip.cableMachine', 'dumbbells': 'equip.dumbbells',
      'machine': 'equip.machine', 'treadmill': 'equip.treadmill', 'bodyweight': 'equip.bodyweight',
      'kettlebell': 'equip.kettlebell', 'bands': 'equip.bands', 'bench': 'equip.bench', 'none': 'equip.none'
    };
    function equipmentLabel(value) {
      var key = EQUIPMENT_KEYS[String(value || '').trim().toLowerCase()];
      var word = key ? tr(key) : String(value || '');
      return word === key ? String(value || '') : word;
    }
    function dayLabelPart(day, idx, part) {
      var labels = day && day.labels;
      var entry = labels && labels[idx];
      if (entry != null) {
        if (typeof entry === 'object') {
          var value = entry[part];
          if (value != null && value !== '') return String(value);
        } else if (part === 0) {
          return String(entry);
        }
      }
      var row = day && day.ex ? day.ex[idx] : null;
      if (row == null) return '';
      if (typeof row === 'object') return String(row[part] == null ? '' : row[part]);
      return part === 0 ? String(row) : '';
    }
    function rowLabel(row, field) {
      if (!row) return '';
      var sent = row[field + 'Label'];
      if (sent) return String(sent);
      var value = row[field];
      if (field === 'muscle') return muscleLabel(value);
      if (field === 'exCat') return exerciseCategoryLabel(value || 'Strength');
      if (field === 'cat') return recipeCatLabel(value);
      return value == null ? '' : String(value);
    }
    function pageMealPlans() {
      return '<div class="page-head" style="margin-bottom:.7rem"><div><h1>' + tr('nav.mealPlanTemplates') + '</h1></div></div>' +
        '<div class="ev-toolbar"><div class="searchbox"><span class="mag">' + I.search + '</span>' +
          '<input class="input" id="plan-q" type="text" placeholder="' + tr('mealPlans.search') + '" value="' + esc(S.planQ || '') + '" /></div>' +
          '<button class="btn" data-pop-btn="libfilter">' + ic('funnel') + ' ' + tr('label.filter') + '</button>' +
          '<span style="flex:1"></span>' +
          '<button class="btn primary" data-act="create-plan">' + ic('plus') + ' ' + tr('label.createMealPlan') + '</button></div>' +
        '<div class="chip-row" style="margin-bottom:.8rem">' +
        [tr('label.all')].concat(DIET_TAGS).map(function (tag) {
          return '<button class="chip' + ((S.planTag || 'All') === tag ? ' on' : '') + '" data-plantag="' + esc(tag) + '">' + (tag === 'All' ? tr('label.all') : esc(dietTagLabel(tag))) + '</button>';
        }).join('') + '</div>' +
        (MEALPLANS.length
          ? '<div class="table-wrap"><table class="users lib"><thead><tr>' +
            '<th><input type="checkbox" data-check-all="plan-tbody" aria-label="' + tr('mealPlans.selectAll') + '" /></th><th>' + tr('label.mealPlan') + MEALPLANS.length + ') ∨</th><th>' + tr('label.calories') + '</th><th>' + tr('label.protein') + '</th><th>' + tr('label.carbs') + '</th><th>' + tr('label.fat') + '</th><th>' + tr('label.members') + '</th><th class="col-actions"></th>' +
            '</tr></thead><tbody id="plan-tbody">' + planRowsHtml() + '</tbody></table></div>' +
            '<div id="plan-count">' + paginationHtml(planFiltered().length, MEALPLANS.length) + '</div>'
          : '<div class="card ev-empty"><div class="art">🥗</div><h3>' + tr('mealPlans.noneYet') + '</h3><p style="margin-top:.4rem">' + tr('mealPlans.createFirst') + '</p></div>');
    }
    function pageMealPlan() {
      var p = MEALPLANS[S.planIdx];
      if (!p) return pageMealPlans();
      var meals = p.meals.length ? p.meals.map(function (m, mealIdx) {
        return '<div class="kv"><span><strong>' + esc(m[0]) + '</strong>, ' + esc(m[1]) + '<br /><small style="color:var(--ink-3)">' +
          tr('label.protein') + ' ' + m[3] + tr('label.gram') + ' · ' + tr('label.carbs') + ' ' + m[4] + tr('label.gram') + ' · ' + tr('label.fat') + ' ' + m[5] + tr('label.gram') + '</small></span>' +
          '<span><b>' + m[2] + ' ' + tr('label.kcal') + '</b> ' +
          '<button class="btn ghost sm" data-act="plan-meal-edit" data-i="' + mealIdx + '">' + tr('label.edit') + '</button>' +
          '<button class="btn ghost sm" data-act="plan-meal-delete" data-i="' + mealIdx + '">' + tr('label.delete') + '</button></span></div>';
      }).join('') : '<p style="color:var(--ink-2)">' + tr('mealPlan.noMeals') + '</p>';
      return '<button class="btn ghost sm" data-admin="mealplans" style="margin-bottom:1rem;padding-left:0">' + tr('mealPlan.backToPlans') + '</button>' +
      '<div class="card" style="margin-bottom:1rem"><div style="display:flex;gap:.6rem;flex-wrap:wrap;align-items:center"><h1 style="font-size:1.4rem;flex:1;min-width:200px">' + esc(p.n) + '</h1>' +
        '<span class="badge green">' + p.kcal + ' ' + tr('label.kcalPerDay') + '</span><span class="badge blue">' + countLabel(p.members, 'member') + '</span>' +
        '<span class="badge grey">' + countLabel(p.weeks || 1, 'week') + '</span>' +
        (p.tags || []).map(function (tag) { return '<span class="badge grey">' + esc(tag) + '</span>'; }).join('') + '</div>' +
        '<p style="color:var(--ink-2);font-size:.92rem;margin-top:.55rem">' + esc(p.desc) + '</p>' +
        '<p style="color:var(--ink-3);font-size:.84rem;margin-top:.35rem">' + tr('label.owner') + ' ' + esc(p.owner || COACH.name) + ' · ' + esc(p.share || tr('share.privateToOwner')) +
        (p.coverName ? ' ' + tr('mealPlan.cover') + ' ' + esc(p.coverName) : '') + '</p>' +
        '<div class="grid c3" style="gap:.4rem;margin-top:1rem;max-width:520px">' +
          '<div class="macro"><div class="v">' + p.p + 'g</div><div class="l">' + tr('label.protein') + '</div></div>' +
          '<div class="macro"><div class="v">' + p.c + 'g</div><div class="l">' + tr('label.carbs') + '</div></div>' +
          '<div class="macro"><div class="v">' + p.f + 'g</div><div class="l">' + tr('label.fat') + '</div></div></div>' +
        '<div style="display:flex;gap:.6rem;flex-wrap:wrap;margin-top:1rem"><button class="btn primary sm" data-admin="users">' + tr('program.assignToMember') + '</button>' +
        '<button class="btn sm" data-act="plan-edit" data-i="' + S.planIdx + '">' + tr('mealPlan.editPlan') + '</button>' +
        '<button class="btn sm" data-admin="recipes">' + tr('mealPlan.openRecipes') + '</button>' +
        '<button class="btn sm danger" data-act="plan-delete" data-i="' + S.planIdx + '">' + tr('mealPlan.deletePlan') + '</button></div></div>' +
      '<div class="card"><div style="display:flex;gap:.6rem;align-items:center;flex-wrap:wrap"><h3 style="flex:1">' + tr('mealPlan.dayOnPlan') + '</h3>' +
        '<button class="btn sm" data-act="plan-meal-add">' + tr('label.addMeal') + '</button></div>' + meals + '</div>';
    }
    function pageRecipesAdmin() {
      var cats = ['All'];
      RECIPES.forEach(function (recipe) { if (recipe.cat && cats.indexOf(recipe.cat) < 0) cats.push(recipe.cat); });
      var list = nutFiltered();
      var cards = list.length ? list.map(function (row) {
        var r = row.recipe;
        return '<div class="card recipe-card"><div class="recipe-thumb" style="background:' + r.col + ';color:' + inkOn(r.col) + '">' + esc(recipeCatLabel(r.cat)) + '</div>' +
          '<div class="body"><div class="entity-card-head"><h3><button class="u-name-link" data-act="recipe-open" data-i="' + row.recipeIdx + '">' + esc(r.n) + '</button></h3>' +
          '<button class="ev-icon-btn" data-rowmenu="recipe" data-i="' + row.recipeIdx + '" title="' + tr('label.moreOptions') + '" aria-label="' + esc(tr('label.moreOptionsFor', { name: r.n })) + '">' + ic('dots') + '</button></div>' +
          '<div class="recipe-meta"><span class="badge ' + (r.source === 'Database' ? 'grey' : 'purple') + '">' + (r.source === 'Database' ? tr('library.sourceDatabase') : tr('label.yours')) + '</span>' +
          (sentLabels(r, 'dietTags') || (r.dietTags || []).map(dietTagLabel)).map(function (tag) { return '<span class="badge blue">' + esc(tag) + '</span>'; }).join('') +
          '<span class="badge green">' + r.kcal + ' ' + tr('label.kcal') + '</span>' +
          '<span class="badge grey">P ' + r.p + 'g</span><span class="badge grey">C ' + r.c + 'g</span><span class="badge grey">F ' + r.f + 'g</span>' +
          '<span class="badge blue">' + countLabel(r.min, 'minute') + '</span></div>' +
          '<div class="entity-actions"><button class="btn sm" data-act="recipe-open" data-i="' + row.recipeIdx + '">' + tr('label.open') + '</button>' +
          '<button class="btn sm primary" data-act="recipe-edit" data-i="' + row.recipeIdx + '">' + tr('label.edit') + '</button>' +
          '<button class="btn sm" data-act="recipe-delete" data-i="' + row.recipeIdx + '">' + tr('label.delete') + '</button></div></div></div>';
      }).join('') : '<p style="color:var(--ink-3)">' + tr('recipesAdmin.noMatch') + '</p>';
      return '<div class="page-head" style="margin-bottom:.7rem"><div><h1>' + tr('nav.recipes') + '</h1>' +
        '<p class="sub">' + tr('recipesAdmin.subtitle') + '</p></div></div>' +
        '<div class="ev-toolbar"><div class="searchbox"><span class="mag">' + I.search + '</span>' +
        '<input class="input" id="nut-q" type="text" placeholder="' + tr('recipesAdmin.search') + '" value="' + esc(S.nutQ) + '" /></div>' +
        '<button class="btn" data-pop-btn="recipefilter">' + ic('funnel') + ' ' + tr('label.filter') + '</button>' +
        '<button class="btn" data-pop-btn="libtags">' + ic('tag') + ' ' + tr('label.tags') + '</button>' +
        '<button class="btn" data-act="manage-recipe-categories">' + tr('lists.manageRecipeCategories') + '</button>' +
        '<button class="btn" data-act="manage-diet-tags">' + tr('lists.manageDietTags') + '</button>' +
        '<span style="flex:1"></span>' +
        '<button class="btn primary" data-act="create-recipe">' + ic('plus') + ' ' + tr('label.createNewRecipe') + '</button></div>' +
        '<div class="chip-row" style="margin-bottom:.6rem">' +
        cats.map(function (c) { return '<button class="chip' + (S.nutCat === c ? ' on' : '') + '" data-nutcat="' + esc(c) + '">' + esc(c === 'All' ? tr('label.all') : recipeCatLabel(c)) + '</button>'; }).join('') +
        '</div><div class="chip-row" style="margin-bottom:1rem">' +
        [tr('label.all')].concat(DIET_TAGS).map(function (tag) {
          return '<button class="chip' + ((S.recipeDiet || 'All') === tag ? ' on' : '') + '" data-recipediet="' + esc(tag) + '">' + (tag === 'All' ? tr('label.all') : esc(dietTagLabel(tag))) + '</button>';
        }).join('') + '</div>' +
        '<div class="recipe-grid" id="nut-grid">' + cards + '</div>' +
        paginationHtml(list.length, RECIPES.length);
    }

    /* Expired clients return here with their data and member code kept. */
    // Built when it is read, not when the script loads, so a language switch
    // in place gives the words of the language now chosen.
    Object.defineProperty(window, 'POT_STATUSES', { configurable: true, get: function () { return ([tr('recipesAdmin.noOffer'), tr('recipesAdmin.offerSent'), tr('label.interested'), tr('notInterested.label'), tr('recipesAdmin.expiredClient')]); } });
    // The stored word, not the reader's word: a record keeps one value in both
    // languages, and only the label over it changes. Records written before this
    // map hold the Arabic word, so the label reads either.
    var POT_SOURCES = ['Friends', 'Social', 'Snapchat', 'Instagram', 'TikTok', 'Former client', 'Other'];
    var POT_SOURCE_KEYS = {
      Friends: 'label.friends', Social: 'label.social',
      'Former client': 'recipesAdmin.formerClient', Other: 'label.others'
    };
    var POT_SOURCE_ALIASES = {
      'الأصدقاء': 'Friends', 'التواصل': 'Social',
      'عميل سابق': 'Former client', 'أخرى': 'Other'
    };
    function potSourceKey(value) {
      var v = String(value == null ? '' : value);
      return POT_SOURCE_ALIASES[v] || v;
    }
    function potSourceLabel(value) {
      var key = POT_SOURCE_KEYS[potSourceKey(value)];
      return key ? tr(key) : potSourceKey(value);
    }
    function pageWorkouts() {
      var q = (S.woQ || '').toLowerCase();
      var rows = WORKOUTS.map(function (w, i) { return { w: w, i: i }; })
        .filter(function (r) {
          return (!q || r.w.n.toLowerCase().indexOf(q) > -1) &&
            (isAllTag(S.woTag) || r.w.tags.indexOf(S.woTag) > -1);
        });
      var body = rows.length ? rows.map(function (r) {
        var w = r.w;
        return '<tr><td data-l="' + tr('pages.table.select') + '"><input type="checkbox" aria-label="Select ' + esc(w.n) + '" /></td>' +
          '<td data-l="' + tr('nav.workouts') + '"><button class="u-name-link" data-act="workout-open" data-i="' + r.i + '">' + esc(w.n) + '</button><div style="margin-top:.25rem">' +
          w.tags.map(function (t) { return '<span class="badge blue" style="margin-right:.3rem">' + esc(t) + '</span>'; }).join('') + '</div></td>' +
          '<td data-l="' + tr('label.tags') + '"><span class="ev-taglink">' + esc((sentLabels(w, 'tags') || w.tags || []).join(window.lang() === 'ar' ? '، ' : ', ')) + '</span></td>' +
          '<td data-l="' + tr('nav.exercises') + '">' + countLabel(w.exerciseNames.length || w.ex || 0, 'exercise') + '</td>' +
          '<td data-l="' + tr('exerciseList.mostRecent') + '"><span style="color:var(--ev-blue);font-weight:650">' + esc(w.recent) + '</span></td>' +
          rowMenuBtn('workout', r.i) + '</tr>';
      }).join('') : '<tr><td colspan="6" style="text-align:center;color:var(--ink-3);padding:1.4rem">' + tr('workouts.noMatch') + '</td></tr>';
      return '<div class="page-head" style="margin-bottom:.7rem"><div><h1>' + tr('workouts.library') + '</h1></div></div>' +
        libToolbar('wo-q', tr('workouts.search'), S.woQ, tr('label.addNewWorkout'), 'create-workout') +
        (S.woTag && S.woTag !== 'All' ? '<div class="chip-row" style="margin-bottom:.8rem"><button class="chip on" data-act="wo-clear-tag">' + tr('metricGroups.tag') + ' ' + esc(S.woTag) + ' ×</button></div>' : '') +
        libTable([tr('count.workouts') + WORKOUTS.length + ') ∨', tr('label.tags'), tr('nav.exercises'), tr('exerciseList.mostRecent')], body, 'wo-tbody') +
        paginationHtml(rows.length, WORKOUTS.length);
    }
    function pageSections() {
      var q = (S.secQ || '').toLowerCase();
      var rows = SECTIONS.map(function (s, i) { return { s: s, i: i }; })
        .filter(function (r) { return !q || r.s.n.toLowerCase().indexOf(q) > -1; });
      var body = rows.length ? rows.map(function (r) {
        return '<tr><td data-l="' + tr('pages.table.select') + '"><input type="checkbox" aria-label="Select ' + esc(r.s.n) + '" /></td>' +
          '<td data-l="' + tr('nav.sections') + '"><button class="u-name-link" data-act="section-open" data-i="' + r.i + '">' + esc(r.s.n) + '</button><div class="u-mail">' + esc(r.s.sub) + '</div></td>' +
          '<td data-l="' + tr('sections.format') + '"><span class="badge blue">' + esc(sentLabel(r.s, 'format') || sectionFormatLabel(r.s.format)) + '</span></td>' +
          '<td data-l="' + tr('exerciseList.mostRecent') + '">' + esc(r.s.recent) + '</td>' + rowMenuBtn('section', r.i) + '</tr>';
      }).join('') : '<tr><td colspan="5" style="text-align:center;color:var(--ink-3);padding:1.4rem">' + tr('sections.noMatch') + '</td></tr>';
      return '<div class="page-head" style="margin-bottom:.7rem"><div><h1>' + tr('sections.library') + '</h1></div></div>' +
        libToolbar('sec-q', tr('sections.search'), S.secQ, tr('label.addNewSection'), 'create-section', { noTags: true }) +
        libTable([tr('sections.count', { count: SECTIONS.length }), tr('sections.format'), tr('exerciseList.mostRecent')], body, 'sec-tbody') +
        paginationHtml(rows.length, SECTIONS.length);
    }
    function pageTasks() {
      var q = (S.taskQ || '').toLowerCase();
      var typeIcon = { Form: 'quiz', Habit: 'checkcircle', Photo: 'camera', Measurements: 'chart', General: 'book' };
      // A task's kind is stored as the English word the app has always used; the
      // list says it in the reader's language, and the server's own label wins.
      var TASK_TYPE_KEYS = { habit: 'taskType.habit', form: 'taskType.form', photo: 'taskType.photo', metrics: 'taskType.metrics', general: 'taskType.general' };
      function taskTypeLabel(task) {
        if (task && task.typeLabel) return String(task.typeLabel);
        var fromList = typeof listValueLabel === 'function' ? listValueLabel('task-type', task && task.type) : '';
        if (fromList) return fromList;
        var key = TASK_TYPE_KEYS[String((task && task.type) || '').trim().toLowerCase()];
        var word = key ? tr(key) : String((task && task.type) || '');
        return word === key ? String((task && task.type) || '') : word;
      }
      var rows = TASKS_LIB.map(function (t, i) { return { t: t, i: i }; })
        .filter(function (r) { return !q || r.t.n.toLowerCase().indexOf(q) > -1; });
      var body = rows.length ? rows.map(function (r) {
        return '<tr><td data-l="' + tr('pages.table.select') + '"><input type="checkbox" aria-label="Select ' + esc(r.t.n) + '" /></td>' +
          '<td data-l="' + tr('clientUi.tabTasks') + '"><span style="display:flex;gap:.55rem;align-items:center"><span style="color:var(--ink-3)">' + ic(typeIcon[r.t.type] || 'clipcheck') + '</span><button class="u-name-link" data-act="task-open" data-i="' + r.i + '">' + esc(r.t.n) + '</button></span></td>' +
          '<td data-l="' + tr('label.type') + '">' + esc(taskTypeLabel(r.t)) + '</td>' +
          '<td data-l="' + tr('label.tags') + '"><span class="ev-taglink">' + esc(((r.t.tagsLabels && r.t.tagsLabels.length ? r.t.tagsLabels : r.t.tags) || []).join(window.lang() === 'ar' ? '، ' : ', ')) + '</span></td>' +
          '<td data-l="' + tr('exerciseList.mostRecent') + '">' + esc(r.t.recent) + '</td>' +
          '<td data-l="' + tr('label.assign') + '"><button class="btn sm" data-act="task-assign" data-i="' + r.i + '">' + tr('label.assign') + '</button></td>' +
          rowMenuBtn('task', r.i) + '</tr>';
      }).join('') : '<tr><td colspan="6" style="text-align:center;color:var(--ink-3);padding:1.4rem">' + tr('tasks.noMatch') + '</td></tr>';
      return '<div class="page-head" style="margin-bottom:.7rem"><div><h1>' + tr('tasks.library') + '</h1></div></div>' +
        libToolbar('task-q', tr('tasks.search'), S.taskQ, tr('label.addNewTask'), 'create-task') +
        libTable([tr('tasks.count', { count: TASKS_LIB.length }), tr('label.type'), tr('label.tags'), tr('exerciseList.mostRecent'), tr('label.assign')], body, 'task-tbody') +
        paginationHtml(rows.length, TASKS_LIB.length);
    }
    function pageForms() {
      var tab = S.formsTab || 'yours';
      var members = USERS.filter(function (u) { return !u.archived; });
      function responsesOf(f) {
        if (f.key === 'welcome') return members.filter(function (u) { return u.forms.welcome === tr('common.statusDone'); }).length;
        if (f.key === 'initial') return members.filter(function (u) { return u.forms.initial === tr('common.statusDone'); }).length;
        if (f.key === 'weekly') return members.filter(function (u) { return u.forms.checkin; }).length;
        return f.resp || 0;
      }
      var list = FORMS_LIB.filter(function (f) {
        if (tab === 'archived') return f.archived;
        if (f.archived) return false;
        return tab === 'all' || !!f.key || f.yours;
      });
      var body = list.length ? list.map(function (f) {
        var idx = FORMS_LIB.indexOf(f);
        return '<tr><td data-l="' + tr('label.select') + '"><input type="checkbox" aria-label="' + tr('label.selectNamed', { name: formNameLabel(f.n) }) + '" /></td>' +
          '<td data-l="' + tr('label.forms') + '"><button class="u-name-link" data-act="form-open" data-i="' + idx + '">' +
          '<span style="display:inline-block;width:8px;height:8px;border-radius:50%;margin-right:.45rem;background:' + (f.archived ? 'var(--line-2)' : 'var(--ink-3)') + '"></span>' + esc(formNameLabel(f.n)) + '</button>' +
          (f.note ? '<div class="u-mail">' + esc(f.note) + '</div>' : '') + '</td>' +
          '<td data-l="' + tr('label.questions') + '">' + (f.questions ? f.questions.length : f.q) + '</td>' +
          '<td data-l="' + tr('label.responses') + '">' + responsesOf(f) + '</td>' +
          '<td data-l="' + tr('formsAdmin.lastUpdated') + '">' + esc(f.upd) + '</td>' + rowMenuBtn('form', idx) + '</tr>';
      }).join('') : '<tr><td colspan="6" style="text-align:center;color:var(--ink-3);padding:1.6rem">' + tr('formsAdmin.noneYet') + '</td></tr>';
      return '<div class="page-head" style="margin-bottom:.7rem"><div><h1>' + tr('label.formsAndQuestionnaires') + '</h1></div>' +
        '<div class="spacer"></div><button class="btn primary" data-act="create-form">' + ic('plus') + ' ' + tr('formName.create') + '</button></div>' +
        '<div class="card" style="margin-bottom:1rem"><h3 style="margin-bottom:.4rem">' + tr('formsAdmin.formLinks') + '</h3>' +
        '<p style="color:var(--ink-2);font-size:.88rem;margin-bottom:.7rem">' + tr('formsAdmin.linksExplainer') + '</p>' +
        '<div class="grid c2" style="gap:1rem">' +
        '<div><label class="field" for="form-link-welcome" style="text-transform:none">' + tr('formsAdmin.welcomeLink') + '</label>' +
        '<input class="input" id="form-link-welcome" value="' + esc((SETTINGS || {}).welcome_form_url || '') + '" placeholder="https://..." /></div>' +
        '<div><label class="field" for="form-link-extra">' + tr('formsAdmin.secondLink') + '</label>' +
        '<input class="input" id="form-link-extra" value="' + esc((SETTINGS || {}).extra_form_url || '') + '" placeholder="' + tr('formsAdmin.pasteAnother') + '" /></div></div>' +
        '<button class="btn primary" style="margin-top:.8rem" data-act="save-form-links">' + tr('formsAdmin.saveLinks') + '</button></div>' +
        '<div class="ev-banner"><div style="flex:1;min-width:240px"><h2>' + tr('label.formsAndQuestionnaires') + '</h2>' +
        '<p>' + tr('label.welcomeGoesOutAsALinkInitialDetailedAndTheWeeklyCheckInAreFilledInsideTheSiteOneQuestionCardAtATime') + '</p></div></div>' +
        '<div class="tabs" style="margin-bottom:.9rem">' +
          [['yours', tr('formsAdmin.yourForms')], ['all', tr('formsAdmin.allForms')], ['archived', tr('nav.archived')]].map(function (tabDef) {
            return '<button class="' + (tab === tabDef[0] ? 'on' : '') + '" data-forms-tab="' + tabDef[0] + '">' + tabDef[1] + '</button>';
          }).join('') + '</div>' +
        libTable([tr('formsAdmin.count', { count: list.length }), tr('label.questions'), tr('label.responses'), tr('formsAdmin.lastUpdated')], body, 'forms-tbody') +
        paginationHtml(list.length, list.length);
    }
    // The tag filters compare against a word, and that word is translated: in
    // Arabic "All" is not "All", so a row filter that tested only the English
    // word emptied the whole list. One test answers for every language.
    function isAllTag(value) {
      return !value || value === 'All' || value === tr('label.all') || value === tr('clients.filterAll');
    }
    function pageIngredients() {
      var q = (S.ingQ || '').toLowerCase();
      var rows = INGREDIENTS.map(function (g, i) { return { g: g, i: i }; })
        .filter(function (r) {
          return (!q || r.g.n.toLowerCase().indexOf(q) > -1) &&
            (isAllTag(S.ingTag) || (r.g.tags || []).indexOf(S.ingTag) > -1);
        });
      if (S.ingSort === 'calories') rows.sort(function (a, b) { return a.g.kcal - b.g.kcal; });
      else if (S.ingSort === 'name') rows.sort(function (a, b) { return a.g.n.localeCompare(b.g.n); });
      var body = rows.length ? rows.map(function (r) {
        return '<tr><td data-l="' + tr('label.select') + '"><input type="checkbox" aria-label="Select ' + esc(r.g.n) + '" /></td>' +
          '<td data-l="' + tr('label.ingredient') + '"><button class="u-name-link" data-act="ingredient-edit" data-i="' + r.i + '">' + esc(r.g.n) + '</button> <span class="badge ' + (r.g.source === 'Database' ? 'grey' : 'purple') + '">' + (r.g.source === 'Database' ? tr('library.sourceDatabase') : tr('label.yours')) + '</span>' +
          (r.g.tags || []).map(function (tag) { return ' <span class="badge blue">' + esc(tag) + '</span>'; }).join('') + '</td>' +
          '<td data-l="' + tr('label.calories') + '">' + r.g.kcal + ' ' + tr('label.kcal') + '</td>' +
          '<td data-l="' + tr('label.protein') + '">' + r.g.p + 'g</td><td data-l="' + tr('label.carbs') + '">' + r.g.c + 'g</td><td data-l="' + tr('label.fat') + '">' + r.g.f + 'g</td>' +
          rowMenuBtn('ingredient', r.i) + '</tr>';
      }).join('') : '<tr><td colspan="7" style="text-align:center;color:var(--ink-3);padding:1.4rem">' + tr('ingredients.noMatch') + '</td></tr>';
      return '<div class="page-head" style="margin-bottom:.7rem"><div><h1>' + tr('nav.ingredients') + '</h1>' +
        '<p class="sub">' + tr('ingredients.subtitle') + '</p></div></div>' +
        libToolbar('ing-q', tr('ingredients.search'), S.ingQ, tr('label.addNewIngredient'), 'create-ingredient', { noFilter: true }) +
        '<div style="display:flex;gap:.5rem;margin-bottom:.7rem;flex-wrap:wrap">' +
          '<button class="btn sm" data-act="manage-calorie-tags">' + tr('lists.manageCalorieTags') + '</button>' +
          '<button class="btn sm" data-act="manage-tags">' + tr('lists.manageTags') + '</button></div>' +
        '<div class="chip-row" style="margin-bottom:.8rem">' +
          [['', tr('label.defaultOrder')], ['calories', tr('label.sortByCalories')], ['name', tr('label.sortByName')]].map(function (s) {
            return '<button class="chip' + ((S.ingSort || '') === s[0] ? ' on' : '') + '" data-ingsort="' + s[0] + '">' + s[1] + '</button>';
          }).join('') +
          (S.ingTag && S.ingTag !== 'All' ? '<button class="chip on" data-act="ing-clear-tag">' + tr('metricGroups.tag') + ' ' + esc(S.ingTag) + ' ×</button>' : '') +
        '</div>' +
        '<div class="chip-row" style="margin-bottom:.8rem">' +
          '<span style="font-size:.8rem;color:var(--ink-3);align-self:center;margin-right:.3rem">' + tr('ingredients.classifyBy') + '</span>' +
          ingredientTagPool().map(function (tag) {
            return '<button class="chip' + (S.ingTag === tag ? ' on' : '') + '" data-ingtagfilter="' + esc(tag) + '">' + esc(dietTagLabel(tag)) + '</button>';
          }).join('') +
        '</div>' +
        libTable([tr('ingredients.count', { count: INGREDIENTS.length }), tr('label.calories'), tr('label.protein'), tr('label.carbs'), tr('label.fat')], body, 'ing-tbody') +
        paginationHtml(rows.length, INGREDIENTS.length);
    }
    function pageRecipeBooks() {
      var q = (S.rbQ || '').toLowerCase();
      var list = RECIPE_BOOKS.map(function (book, bookIdx) { return { book: book, bookIdx: bookIdx }; })
        .filter(function (row) { return !q || row.book.n.toLowerCase().indexOf(q) > -1; });
      return '<div class="page-head" style="margin-bottom:.7rem"><div><h1>' + tr('nav.recipeBooks') + '</h1></div></div>' +
        libToolbar('rb-q', tr('recipeBooks.search'), S.rbQ, tr('label.createRecipeBook'), 'create-recipebook', { noFilter: true, noTags: true }) +
        (list.length
          ? '<div class="grid c3">' + list.map(function (row) {
              var b = row.book;
              return '<div class="card"><div style="font-size:1.8rem">📖</div>' +
                '<div class="entity-card-head"><h3 style="margin:.4rem 0 .3rem"><button class="u-name-link" data-act="book-open" data-i="' + row.bookIdx + '">' + esc(b.n) + '</button></h3>' +
                '<button class="ev-icon-btn" data-rowmenu="recipebook" data-i="' + row.bookIdx + '" title="' + tr('label.moreOptions') + '" aria-label="' + tr('label.moreOptions') + '">' + ic('dots') + '</button></div>' +
                '<p style="color:var(--ink-2);font-size:.88rem">' + esc(b.desc) + '</p>' +
                '<p style="margin-top:.6rem"><span class="badge blue">' + b.recipes + ' ' + tr('label.recipes') + '</span> <span class="badge grey">' + esc(serverLabel(b.label || b.typeLabel || b.type, function (v) { return v || tr('recipeBook.interactive'); })) + '</span></p>' +
                '<div class="entity-actions"><button class="btn sm" data-act="book-open" data-i="' + row.bookIdx + '">' + tr('label.open') + '</button>' +
                '<button class="btn sm primary" data-act="book-edit" data-i="' + row.bookIdx + '">' + tr('label.edit') + '</button>' +
                '<button class="btn sm" data-act="book-pdf" data-i="' + row.bookIdx + '">' + tr('recipeBooks.exportPdf') + '</button>' +
                '<button class="btn sm" data-act="book-delete" data-i="' + row.bookIdx + '">' + tr('label.delete') + '</button></div></div>';
            }).join('') + '</div>'
          : '<div class="card ev-empty"><div class="art">📖</div><h3>' + tr('recipeBooks.noneYet') + '</h3><p style="margin-top:.4rem">' + tr('recipeBooks.intro') + '</p></div>') +
        paginationHtml(list.length, RECIPE_BOOKS.length);
    }
    function pageCourses() {
      var q = (S.courseQ || '').toLowerCase();
      var list = COURSES.map(function (c, i) { return { c: c, i: i }; })
        .filter(function (r) { return !q || r.c.n.toLowerCase().indexOf(q) > -1; });
      return '<div class="page-head"><div><h1>' + tr('label.courses') + '</h1>' +
        '<p class="sub">' + tr('coursesAdmin.subtitle') + '</p></div>' +
        '<div class="spacer"></div><button class="btn primary" data-act="course-add">' + ic('plus') + ' ' + tr('course.add') + '</button></div>' +
        '<div class="ev-toolbar"><div class="searchbox"><span class="mag">' + I.search + '</span>' +
        '<input class="input" id="course-q" type="text" placeholder="' + tr('coursesAdmin.search') + '" value="' + esc(S.courseQ || '') + '" /></div></div>' +
        (list.length ? '<div class="grid c3">' + list.map(function (r) {
          var c = r.c;
          return '<div class="card"><div style="display:flex;gap:.6rem;align-items:flex-start"><h3 style="flex:1"><button class="u-name-link" data-act="course-edit" data-i="' + r.i + '">' + esc(c.n) + '</button></h3>' +
            '<span class="badge ' + (c.visible ? 'green' : 'grey') + '">' + (c.visible ? tr('label.visible') : tr('label.hidden')) + '</span></div>' +
            '<p style="color:var(--ink-2);font-size:.9rem;margin:.45rem 0;line-height:1.55">' + esc(c.desc) + '</p>' +
            '<div class="kv"><span>' + tr('label.lessons') + '</span><b>' + c.lessons.length + '</b></div>' +
            c.lessons.map(function (lesson, idx) {
              return '<div class="kv"><span>' + (idx + 1) + '. ' + esc(lesson) + '</span></div>';
            }).join('') +
            '<div style="display:flex;gap:.45rem;flex-wrap:wrap;margin-top:.8rem">' +
            '<button class="btn sm" data-act="course-edit" data-i="' + r.i + '">' + tr('label.edit') + '</button>' +
            '<button class="btn sm" data-act="course-visibility" data-i="' + r.i + '">' + (c.visible ? tr('coursesAdmin.hide') : tr('coursesAdmin.show')) + '</button>' +
            '<button class="btn sm" data-act="course-delete" data-i="' + r.i + '">' + tr('label.delete') + '</button></div></div>';
        }).join('') + '</div>'
        : '<div class="card ev-empty"><h3>' + tr('coursesAdmin.noneYet') + '</h3><p style="margin-top:.4rem">' + tr('coursesAdmin.addFirst') + '</p></div>');
    }
    function pageDocuments() {
      var q = (S.docQ || '').toLowerCase();
      var rows = [];
      USERS.forEach(function (u, memberIdx) {
        (u.documents || []).forEach(function (doc, docIdx) {
          if (!q || doc.title.toLowerCase().indexOf(q) > -1 || u.n.toLowerCase().indexOf(q) > -1 || (u.code || '').toLowerCase().indexOf(q) > -1) {
            rows.push({ u: u, memberIdx: memberIdx, doc: doc, docIdx: docIdx });
          }
        });
      });
      var body = rows.length ? rows.map(function (r) {
        return '<tr><td data-l="' + tr('pages.table.select') + '"><input type="checkbox" aria-label="' + tr('documentsAdmin.select') + '" /></td>' +
          '<td data-l="' + tr('label.document') + '"><button class="u-name-link" data-act="edit-document" data-i="' + r.memberIdx + '" data-doc="' + r.docIdx + '">' + esc(r.doc.title) + '</button>' +
          ' <span class="badge ' + (r.doc.visibleToClient ? 'green' : 'grey') + '">' + (r.doc.visibleToClient ? tr('documentsAdmin.clientCanSee') : tr('documentsAdmin.ownerOnly')) + '</span>' +
          (r.doc.note ? '<div class="u-mail">' + esc(r.doc.note) + '</div>' : '') +
          (r.doc.fileName ? '<div class="u-mail">' + tr('label.file') + ' ' + esc(r.doc.fileName) + '</div>' : '') + '</td>' +
          '<td data-l="' + tr('label.client') + '"><button class="u-name-link" data-client="' + r.memberIdx + '">' + esc(r.u.n) + '</button><div class="u-mail">' + esc(r.u.code || '') + '</div></td>' +
          '<td data-l="' + tr('label.type') + '">' + esc(r.doc.type) + '</td>' +
          '<td data-l="' + tr('label.date') + '">' + fmtDate(r.doc.date) + '</td>' +
          '<td class="col-actions" data-l="' + tr('label.actions') + '"><span style="display:flex;gap:.35rem;justify-content:flex-end">' +
          '<button class="btn ghost sm" data-act="edit-document" data-i="' + r.memberIdx + '" data-doc="' + r.docIdx + '">' + tr('label.edit') + '</button>' +
          '<button class="btn ghost sm" data-act="delete-document" data-i="' + r.memberIdx + '" data-doc="' + r.docIdx + '">' + tr('label.delete') + '</button></span></td></tr>';
      }).join('') : '<tr><td colspan="6" style="text-align:center;color:var(--ink-3);padding:1.4rem">' + tr('documentsAdmin.noneYet') + '</td></tr>';
      return '<div class="page-head"><div><h1>' + tr('documentsAdmin.title') + '</h1>' +
        '<p class="sub">' + tr('label.clientFilesKeptInsideTheSystemADocumentReachesTheClientOnlyWhenItIsMarkedVisibleToHimAndHisDocumentsSwitchIsOnEverythingElseStaysWithYouAndYourTeam') + '</p></div>' +
        '<div class="spacer"></div><button class="btn primary" data-act="add-document">' + ic('plus') + ' ' + tr('document.add') + '</button></div>' +
        '<div class="ev-toolbar"><div class="searchbox"><span class="mag">' + I.search + '</span>' +
        '<input class="input" id="doc-q" type="text" placeholder="' + tr('documentsAdmin.search') + '" value="' + esc(S.docQ || '') + '" /></div></div>' +
        libTable([tr('documentsAdmin.count', { count: rows.length }), tr('label.client'), tr('label.type'), tr('label.date')], body, 'doc-tbody') +
        paginationHtml(rows.length, rows.length);
    }
    function pageMetricGroups() {
      var q = (S.mgQ || '').toLowerCase();
      var list = METRIC_GROUPS.map(function (group, groupIdx) { return { group: group, groupIdx: groupIdx }; })
        .filter(function (row) {
          return (!q || row.group.n.toLowerCase().indexOf(q) > -1) &&
            (isAllTag(S.mgTag) || (row.group.tags || []).indexOf(S.mgTag) > -1);
        });
      var mgTagPool = [];
      METRIC_GROUPS.forEach(function (group) {
        (group.tags || []).forEach(function (tag) { if (mgTagPool.indexOf(tag) < 0) mgTagPool.push(tag); });
      });
      return '<div class="page-head" style="margin-bottom:.7rem"><div><h1>' + tr('metricGroups.library') + '</h1></div>' +
        '<div class="spacer"></div><button class="btn" data-act="manage-metrics">' + tr('clientRecord.manageMetrics') + '</button></div>' +
        libToolbar('mg-q', tr('metricGroups.search'), S.mgQ, tr('label.addNewMetricGroup'), 'create-metricgroup', { noFilter: true, noTags: true }) +
        (mgTagPool.length ? '<div class="chip-row" style="margin-bottom:.8rem">' +
          '<span style="font-size:.8rem;color:var(--ink-3);align-self:center;margin-right:.3rem">' + tr('metricGroups.tag') + '</span>' +
          '<button class="chip' + (!S.mgTag || S.mgTag === 'All' ? ' on' : '') + '" data-mgtag="All">' + tr('label.all') + '</button>' +
          mgTagPool.map(function (tag) {
            return '<button class="chip' + (S.mgTag === tag ? ' on' : '') + '" data-mgtag="' + esc(tag) + '">' + esc(tag) + '</button>';
          }).join('') + '</div>' : '') +
        (list.length
          ? '<div class="grid c3">' + list.map(function (row) {
              var g = row.group;
              return '<div class="card"><div class="entity-card-head"><h3 style="margin-bottom:.6rem"><button class="u-name-link" data-act="metricgroup-open" data-i="' + row.groupIdx + '">' + esc(g.n) + '</button></h3>' +
                '<button class="ev-icon-btn" data-rowmenu="metricgroup" data-i="' + row.groupIdx + '" title="' + tr('label.moreOptions') + '" aria-label="' + tr('label.moreOptions') + '">' + ic('dots') + '</button></div>' +
                ((g.tags || []).length ? '<div style="margin-bottom:.5rem">' + g.tags.map(function (tag) {
                  return '<span class="badge blue" style="margin-right:.3rem">' + esc(tag) + '</span>';
                }).join('') + '</div>' : '') +
                (g.metrics.length ? g.metrics.map(function (m) { return '<div class="kv"><span>' + esc(m) + '</span></div>'; }).join('')
                  : '<p style="color:var(--ink-3);font-size:.86rem">' + tr('metricGroups.noMetrics') + '</p>') +
                '<div class="entity-actions"><button class="btn sm" data-act="metricgroup-open" data-i="' + row.groupIdx + '">' + tr('label.open') + '</button>' +
                '<button class="btn sm primary" data-act="metricgroup-edit" data-i="' + row.groupIdx + '">' + tr('label.edit') + '</button>' +
                '<button class="btn sm" data-act="metricgroup-delete" data-i="' + row.groupIdx + '">' + tr('label.delete') + '</button></div></div>';
            }).join('') + '</div>'
          : '<div class="card ev-empty"><div class="art">📏</div><h3>' + tr('metricGroups.noneYet') + '</h3></div>') +
        paginationHtml(list.length, METRIC_GROUPS.length);
    }
    function exModal(i) {
      var e = EXERCISES_LIB[i]; if (!e) return;
      function metaRow(label, value) {
        return '<div class="ex-meta-row"><span>' + label + '</span><b>' + value + '</b></div>';
      }
      openModal(modalHead(esc(e.n)) +
      '<div class="ex-chips"><span>' + esc(rowLabel(e, 'muscle')) + '</span>' +
      (e.equip ? '<span>' + esc(equipmentLabel(e.equip)) + '</span>' : '') +
      '<span>' + esc(diffLevelLabel(e.difficulty)) + '</span></div>' +
      '<div class="ex-video"><div><button class="play" id="ex-play" aria-label="' + esc(tr('exerciseModal.playVideoFor', { name: e.n })) + '">' + I.play + '</button>' +
      '<div class="ex-video-name">' + esc(e.n) + '</div><div class="ex-video-src">' + esc(e.src || (e.video ? tr('exerciseModal.videoLink') : tr('exerciseModal.noVideo'))) + '</div></div></div>' +
      '<div class="ex-meta">' +
      metaRow(tr('exercise.difficultyLevel'), esc(diffLevelLabel(e.difficulty))) +
      metaRow(tr('exerciseModal.muscleGroup'), esc(rowLabel(e, 'muscle'))) +
      metaRow(tr('label.category'), esc(rowLabel(e, 'exCat'))) +
      metaRow(tr('label.equipment'), esc(e.equip ? equipmentLabel(e.equip) : '-')) +
      metaRow(tr('label.tags'), esc((e.tags || []).map(function (tag, tagIdx) { return (e.tagLabels && e.tagLabels[tagIdx]) || muscleLabel(tag); }).join(tr('library.listSeparator')) || '-')) +
      (e.video ? '<div class="ex-meta-row"><span>' + tr('label.video') + '</span><a href="' + esc(e.video) + '" target="_blank" rel="noopener">' + tr('exerciseModal.openVideoLink') + '</a></div>' : '') +
      '</div>' +
      ((e.images || []).length ? '<div class="ex-images">' + e.images.map(function (src) {
        return '<img src="' + esc(src) + '" alt="" />';
      }).join('') + '</div>' : '') +
      '<h3 class="ex-section-title">' + tr('exerciseModal.howTo') + '</h3>' +
      '<ol class="ex-steps">' +
      e.steps.map(function (s) { return '<li>' + esc(s) + '</li>'; }).join('') + '</ol>' +
      ((e.alternates || []).length ? '<h3 class="ex-section-title">' + tr('exercise.alternates') + '</h3>' +
        '<div class="ex-alternates">' + e.alternates.map(function (name) {
          return '<span>' + esc(name) + '</span>';
        }).join('') + '</div>' : '') +
      '<div class="ex-foot"><button class="btn" id="ex-edit">' + tr('exerciseModal.edit') + '</button>' +
      '<button class="btn primary" data-close>' + tr('label.done') + '</button></div>');
      var pb = document.getElementById('ex-play');
      if (pb) pb.addEventListener('click', function () {
        if (e.video) window.open(e.video, '_blank');
        else toast(tr('exerciseModal.noVideoHint'));
      });
      document.getElementById('ex-edit').addEventListener('click', function () { createExerciseModal(i); });
    }
    function createProgramModal() {
      openModal(modalHead(tr('program.create')) +
      '<form id="cp-form" style="display:grid;gap:.85rem">' +
        '<div><label class="field">' + tr('toast2.programName') + '</label><input class="input" id="cp-name" required placeholder="' + tr('programForm.nameHint') + '" /></div>' +
        '<div class="grid c3" style="gap:.85rem"><div><label class="field">' + tr('label.level') + '</label><select class="input" id="cp-level"><option>' + tr('label.beginner') + '</option><option>' + tr('label.intermediate') + '</option><option>' + tr('label.advanced') + '</option><option>' + tr('programForm.allLevels') + '</option></select></div>' +
        '<div><label class="field">' + tr('label.weeks') + '</label><input class="input" id="cp-weeks" type="number" min="1" max="52" value="8" /></div>' +
        '<div><label class="field">' + tr('programForm.daysPerWeek') + '</label><input class="input" id="cp-dpw" type="number" min="1" max="7" value="4" /></div></div>' +
        '<div><label class="field">' + tr('label.description') + '</label><textarea class="input" id="cp-desc" rows="3" placeholder="' + tr('programForm.whatFor') + '"></textarea></div>' +
        '<button class="btn primary" type="submit">' + tr('programForm.create') + '</button>' +
        '<p style="font-size:.82rem;color:var(--ink-3)">' + tr('programForm.emptyHint') + '</p></form>');
      document.getElementById('cp-form').addEventListener('submit', function (e) {
        e.preventDefault();
        PROGRAMS.unshift({ n: document.getElementById('cp-name').value.trim(), level: document.getElementById('cp-level').value, weeks: parseInt(document.getElementById('cp-weeks').value, 10) || 8, dpw: parseInt(document.getElementById('cp-dpw').value, 10) || 4, members: 0, desc: document.getElementById('cp-desc').value.trim() || tr('program.newProgram'), days: [] });
        persistLocalChange();
        closeModal(); S.adminPage = 'programs'; renderAdmin(); toast(tr('programForm.created'));
      });
    }
    function createPlanModal() {
      openModal(modalHead(tr('mealPlan.createTemplate')) +
      '<form id="cpl-form" style="display:grid;gap:.85rem">' +
        '<div><label class="field">' + tr('mealPlan.planName') + '</label><input class="input" id="cpl-name" required placeholder="' + tr('mealPlan.planNameHint') + '" /></div>' +
        '<div class="grid c4" style="gap:.85rem"><div><label class="field">' + tr('label.calories') + '</label><input class="input" id="cpl-kcal" type="number" min="0" value="2400" /></div>' +
        '<div><label class="field">' + tr('mealPlan.proteinG') + '</label><input class="input" id="cpl-p" type="number" min="0" value="170" /></div>' +
        '<div><label class="field">' + tr('mealPlan.carbsG') + '</label><input class="input" id="cpl-c" type="number" min="0" value="260" /></div>' +
        '<div><label class="field">' + tr('mealPlan.fatG') + '</label><input class="input" id="cpl-f" type="number" min="0" value="75" /></div></div>' +
        '<div><label class="field">' + tr('label.description') + '</label><textarea class="input" id="cpl-desc" rows="3" placeholder="' + tr('mealPlan.forWhom') + '"></textarea></div>' +
        '<button class="btn primary" type="submit">' + tr('mealPlan.createAction') + '</button>' +
        '<p style="font-size:.82rem;color:var(--ink-3)">' + tr('mealPlan.emptyHint') + '</p></form>');
      document.getElementById('cpl-form').addEventListener('submit', function (e) {
        e.preventDefault();
        MEALPLANS.unshift({ n: document.getElementById('cpl-name').value.trim(), kcal: parseInt(document.getElementById('cpl-kcal').value, 10) || 0, p: parseInt(document.getElementById('cpl-p').value, 10) || 0, c: parseInt(document.getElementById('cpl-c').value, 10) || 0, f: parseInt(document.getElementById('cpl-f').value, 10) || 0, members: 0, desc: document.getElementById('cpl-desc').value.trim() || tr('mealPlan.newPlan'), meals: [] });
        persistLocalChange();
        closeModal(); S.adminPage = 'mealplans'; renderAdmin(); toast(tr('mealPlan.created'));
      });
    }

    // The card he described: the three forms, the weekly one always showing the
    // newest, and the previous check-ins kept for comparison.
    function libToolbar(searchId, placeholder, q, addLabel, addAct, opts) {
      opts = opts || {};
      return '<div class="ev-toolbar"><div class="searchbox"><span class="mag">' + I.search + '</span>' +
        '<input class="input" id="' + searchId + '" type="text" placeholder="' + placeholder + '" value="' + esc(q || '') + '" /></div>' +
        (opts.noFilter ? '' : '<button class="btn" data-pop-btn="libfilter">' + ic('funnel') + ' ' + tr('label.filter') + '</button>') +
        (opts.noTags ? '' : '<button class="btn" data-pop-btn="libtags">' + ic('tag') + ' ' + tr('label.tags') + '</button>') +
        (opts.extra || '') +
        '<span style="flex:1"></span>' +
        '<button class="btn primary" data-act="' + addAct + '">' + ic('plus') + ' ' + addLabel + '</button></div>';
    }
    // A section's format is stored as the word the coach picked ("Regular") and
    // shown in the reader's language.
    var SECTION_FORMAT_KEYS = { 'regular': 'label.regular', 'circuit': 'sectionFormat.circuit', 'interval': 'sectionFormat.interval' };
    function sectionFormatLabel(value) {
      // The formats are a list the owner can edit, so the server's word comes
      // first and the page's own dictionary is only the fallback.
      var fromList = typeof listValueLabel === 'function' ? listValueLabel('section-format', value) : '';
      if (fromList) return fromList;
      var key = SECTION_FORMAT_KEYS[String(value || '').trim().toLowerCase()];
      var word = key ? tr(key) : String(value || '');
      return word === key ? String(value || '') : word;
    }
    function libTable(heads, rowsHtml, checkAllId) {
      return '<div class="table-wrap"><table class="users lib"><thead><tr>' +
        '<th><input type="checkbox" data-check-all="' + checkAllId + '" aria-label="' + tr('libTable.selectAll') + '" /></th>' +
        heads.map(function (h) { return '<th>' + h + '</th>'; }).join('') +
        '<th class="col-actions"></th></tr></thead><tbody id="' + checkAllId + '">' + rowsHtml + '</tbody></table></div>';
    }
    function rowMenuBtn(kind, i) {
      return '<td class="col-actions" data-l="' + tr('label.actions') + '"><button class="ev-icon-btn" data-rowmenu="' + kind + '" data-i="' + i + '" title="' + tr('clientRecord.moreOptions') + '" aria-label="' + tr('clientRecord.moreOptions') + '">' + ic('dots') + '</button></td>';
    }
    function genericAddModal(title, fields, onSave) {
      openModal(modalHead(title) + '<form id="ga-form" style="display:grid;gap:.85rem">' +
        fields.map(function (f) {
          return '<div><label class="field">' + f[1] + '</label><input class="input" id="ga-' + f[0] + '"' +
            (f[3] ? ' required' : '') + ' placeholder="' + (f[2] || '') + '" /></div>';
        }).join('') +
        '<div style="display:flex;justify-content:flex-end"><button class="btn primary" type="submit" style="min-width:130px">' + tr('label.save') + '</button></div></form>');
      document.getElementById('ga-form').addEventListener('submit', function (e) {
        e.preventDefault();
        var vals = {};
        fields.forEach(function (f) { vals[f[0]] = document.getElementById('ga-' + f[0]).value.trim(); });
        onSave(vals);
        closeModal(); renderAdmin();
      });
    }
    function cloneRecord(record) {
      return JSON.parse(JSON.stringify(record));
    }
    function splitListInput(value) {
      return String(value || '').split(/[\n,]/).map(function (entry) { return entry.trim(); }).filter(Boolean);
    }
    function optionListHtml(options, currentValue) {
      var values = (options || []).slice();
      if (currentValue && values.indexOf(currentValue) < 0) values.unshift(currentValue);
      return values.map(function (option) {
        return '<option value="' + esc(option) + '"' + (option === currentValue ? ' selected' : '') + '>' + esc(option) + '</option>';
      }).join('');
    }
    // The delete dialog names what is being deleted. Callers pass an English
    // label; the reader sees their own language.
    var DELETE_NOUNS = {
      'recipe': 'label.recipe', 'ingredient': 'nav.ingredients', 'recipe book': 'nav.recipeBooks',
      'task': 'label.task', 'form': 'label.form', 'document': 'label.document',
      'workout': 'label.workout', 'section': 'label.section', 'program': 'label.program',
      'client': 'delete.noun.client', 'potential client': 'delete.noun.potential-client',
      'archived client permanently': 'delete.noun.archived-client',
      'client metric': 'delete.noun.client-metric', 'client task': 'delete.noun.client-task',
      'group': 'delete.noun.group', 'booking': 'delete.noun.booking', 'meal': 'delete.noun.meal',
      'meal option': 'delete.noun.meal-option', 'metric': 'delete.noun.metric',
      'program exercise': 'delete.noun.program-exercise', 'progress photo': 'delete.noun.progress-photo',
      'training day': 'delete.noun.training-day', 'weekly check-in': 'delete.noun.weekly-check-in',
      'workout day': 'delete.noun.workout-day', 'food journal entry': 'delete.noun.food-journal-entry',
      'forum post': 'delete.noun.forum-post', 'session type': 'delete.noun.session-type',
      'package': 'delete.noun.package', 'course': 'delete.noun.course', 'exercise': 'delete.noun.exercise',
      'session': 'delete.noun.session', 'goal': 'delete.noun.goal', 'countdown': 'delete.noun.countdown',
      'medical result': 'delete.noun.medical-result', 'screenshot': 'delete.noun.screenshot',
      'template': 'delete.noun.template', 'question': 'delete.noun.question'
    };
    // A delete title is read by a person: it says the noun in their language, and
    // falls back to the same family of keys for a label nobody listed yet.
    function deleteNoun(entityLabel) {
      var label = String(entityLabel || '');
      var key = DELETE_NOUNS[label] || ('delete.noun.' + label.trim().toLowerCase().replace(/\s+/g, '-'));
      var word = tr(key);
      return word === key ? label : word;
    }
    function confirmDelete(entityLabel, recordName, onConfirm, warning) {
      openModal(modalHead(tr('label.delete') + ' ' + deleteNoun(entityLabel) + '?') +
        '<p class="detail-copy">' + tr('label.delete') + ' ' + '<strong>' + esc(recordName) + '</strong>?' +
        (warning ? ' ' + esc(warning) : ' ' + tr('label.thisCannotBeUndone')) + '</p>' +
        '<div class="dlg-foot"><span class="spacer"></span>' +
        '<button class="btn" type="button" id="confirm-delete-cancel">' + tr('label.cancel') + '</button>' +
        '<button class="btn danger" type="button" id="confirm-delete-yes">' + tr('label.delete') + '</button></div>');
      document.getElementById('confirm-delete-cancel').addEventListener('click', closeModal);
      document.getElementById('confirm-delete-yes').addEventListener('click', function () {
        closeModal();
        onConfirm();
      });
    }
    function editorFieldHtml(field, value) {
      var fieldKey = field.key || field.name;
      var fieldId = 'entity-field-' + fieldKey;
      var required = field.required ? ' required' : '';
      var control = '';
      if (field.type === 'textarea') {
        control = '<textarea class="input" id="' + fieldId + '" rows="' + (field.rows || 3) + '" placeholder="' + esc(field.placeholder || '') + '"' + required + '>' + esc(value == null ? '' : value) + '</textarea>';
      } else if (field.type === 'select') {
        control = '<select class="input" id="' + fieldId + '"' + required + '>' +
          (field.allowEmpty ? '<option value="">' + esc(field.emptyLabel || tr('label.select')) + '</option>' : '') +
          optionListHtml(field.options, value || '') + '</select>';
      } else if (field.type === 'checkbox') {
        return '<label style="display:flex;gap:.5rem;align-items:center;font-size:.9rem;cursor:pointer">' +
          '<input type="checkbox" id="' + fieldId + '"' + (value ? ' checked' : '') + ' /> ' + esc(field.label) + '</label>';
      } else if (field.type === 'checks') {
        var selectedValues = value || [];
        control = '<div class="editor-checks">' + (field.options || []).map(function (option) {
          return '<label style="display:flex;gap:.5rem;align-items:center;font-size:.9rem;cursor:pointer">' +
            '<input type="checkbox" data-entity-check="' + esc(fieldKey) + '" value="' + esc(option) + '"' +
            (selectedValues.indexOf(option) > -1 ? ' checked' : '') + ' /> ' + esc(option) + '</label>';
        }).join('') + '</div>';
      } else {
        control = '<input class="input" id="' + fieldId + '" type="' + (field.type || 'text') + '" value="' + esc(value == null ? '' : value) + '"' +
          ' placeholder="' + esc(field.placeholder || '') + '"' +
          (field.min != null ? ' min="' + field.min + '"' : '') +
          (field.max != null ? ' max="' + field.max + '"' : '') +
          (field.step != null ? ' step="' + field.step + '"' : '') + required + ' />';
      }
      return '<div><label class="field" for="' + fieldId + '">' + esc(field.label) + (field.required ? ' *' : '') + '</label>' + control +
        (field.help ? '<p style="font-size:.82rem;color:var(--ink-3);margin-top:.3rem">' + esc(field.help) + '</p>' : '') + '</div>';
    }
    function openEntityEditor(editor) {
      var values = editor.values || {};
      editor.fields.forEach(function (field) {
        var fieldKey = field.key || field.name;
        if (values[fieldKey] === undefined && field.value !== undefined) values[fieldKey] = field.value;
      });
      openModal(modalHead(editor.title) +
        (editor.description ? '<p class="detail-copy" style="margin-bottom:1rem">' + esc(editor.description) + '</p>' : '') +
        '<form id="entity-editor-form"><div class="scroll-body editor-grid">' +
        editor.fields.map(function (field) { return editorFieldHtml(field, values[field.key || field.name]); }).join('') +
        '</div><div class="dlg-foot"><span class="spacer"></span>' +
        '<button class="btn" type="button" data-close>' + tr('label.cancel') + '</button>' +
        '<button class="btn primary" type="submit">' + esc(editor.saveLabel || tr('common.saveChanges')) + '</button></div></form>', editor.wide);
      bindActions();
      document.getElementById('entity-editor-form').addEventListener('submit', function (event) {
        event.preventDefault();
        var savedValues = {};
        var invalidField = null;
        editor.fields.forEach(function (field) {
          var fieldKey = field.key || field.name;
          var control = document.getElementById('entity-field-' + fieldKey);
          if (field.type === 'checkbox') savedValues[fieldKey] = control.checked;
          else if (field.type === 'checks') {
            savedValues[fieldKey] = Array.prototype.map.call(
              document.querySelectorAll('[data-entity-check="' + fieldKey + '"]:checked'),
              function (checkbox) { return checkbox.value; }
            );
          } else if (field.type === 'number') {
            savedValues[fieldKey] = control.value === '' ? '' : Number(control.value);
            if (field.required && (control.value === '' || isNaN(savedValues[fieldKey]))) invalidField = field;
          } else {
            savedValues[fieldKey] = control.value.trim();
            if (field.required && !savedValues[fieldKey]) invalidField = field;
          }
        });
        if (invalidField) {
          toast(tr('entityEditor.required', { field: invalidField.label }));
          document.getElementById('entity-field-' + (invalidField.key || invalidField.name)).focus();
          return;
        }
        editor.onSave(savedValues);
        // Every editor in the app saves through here, and a screen that changed a
        // list the server owns used to say "saved" and send nothing. One flush
        // covers all of them; a screen that already flushed is not sent twice,
        // because a flush only carries what differs from the last snapshot.
        persistLocalChange();
      });
    }
    function openEntityDetail(detail) {
      openModal(modalHead(detail.title) +
        (detail.description ? '<p class="detail-copy" style="margin-bottom:.8rem">' + esc(detail.description) + '</p>' : '') +
        (detail.rows || []).map(function (row) {
          return '<div class="kv"><span>' + esc(row[0]) + '</span><b>' + esc(row[1] == null || row[1] === '' ? '-' : row[1]) + '</b></div>';
        }).join('') +
        (detail.bodyHtml || detail.body || '') +
        '<div class="entity-actions">' + (detail.actions || []).map(function (action, actionIdx) {
          return '<button class="btn sm' + (action.primary ? ' primary' : action.danger ? ' danger' : '') + '" type="button" data-detail-action="' + actionIdx + '">' + esc(action.label) + '</button>';
        }).join('') + '<span class="spacer" style="flex:1"></span><button class="btn sm" type="button" data-close>' + tr('label.close') + '</button></div>', detail.wide);
      bindActions();
      document.querySelectorAll('[data-detail-action]').forEach(function (button) {
        button.addEventListener('click', function () {
          var action = detail.actions[parseInt(button.getAttribute('data-detail-action'), 10)];
          if (action && action.onClick) action.onClick();
        });
      });
    }
    function deleteRecordAt(records, recordIdx, entityLabel, afterDelete, warning) {
      var record = records[recordIdx];
      if (!record) return;
      confirmDelete(entityLabel, record.n || record.name || record.t || entityLabel, function () {
        var currentIdx = records.indexOf(record);
        if (currentIdx > -1) records.splice(currentIdx, 1);
        persistLocalChange();
        if (afterDelete) afterDelete(record);
        renderAdmin();
        toast(deleteNoun(entityLabel) + ' ' + tr('label.deleted') + ' ' + (record.n || record.name || record.t || '') + '.');
      }, warning);
    }
    function duplicateRecordAt(records, recordIdx, entityLabel) {
      var sourceRecord = records[recordIdx];
      if (!sourceRecord) return;
      var copiedRecord = cloneRecord(sourceRecord);
      // The clone carried the source's id, so the copy synced as an update to the
      // original instead of a new record: duplicating anything quietly overwrote
      // the thing it was copied from.
      delete copiedRecord.id;
      copiedRecord.n = (copiedRecord.n || entityLabel) + ' ' + tr('label.copy');
      if (copiedRecord.recent) copiedRecord.recent = tr('label.today');
      if (copiedRecord.key) copiedRecord.key = '';
      records.splice(recordIdx + 1, 0, copiedRecord);
      persistLocalChange();
      renderAdmin();
      toast(entityLabel + ' ' + tr('label.duplicated') + ' ' + copiedRecord.n + '.');
    }
    function workoutDetailModal(workoutIdx) {
      var workout = WORKOUTS[workoutIdx]; if (!workout) return;
      openEntityDetail({
        title: workout.n,
        rows: [
          [tr('nav.exercises'), workout.exerciseNames.length || workout.ex || 0],
          [tr('label.tags'), (workout.tags || []).join(', ')],
          [tr('taskDetail.mostRecent'), workout.recent || '-']
        ],
        bodyHtml: workout.exerciseNames.length
          ? '<h3 style="margin:1rem 0 .4rem;font-size:.98rem">' + tr('nav.exercises') + '</h3>' + workout.exerciseNames.map(function (exerciseName) {
              if (exerciseName.indexOf('[Section] ') === 0) {
                return '<div class="ev-eyebrow" style="margin:.7rem 0 .25rem">' + esc(exerciseName.slice(10)) + '</div>';
              }
              return '<div class="kv"><span>' + esc(exerciseName) + '</span></div>';
            }).join('')
          : '<p class="detail-copy" style="margin-top:.8rem">' + tr('workoutDetail.noExercises') + '</p>',
        actions: [
          { label: tr('member.editWorkout'), primary: true, onClick: function () { newWorkoutModal(workoutIdx); } },
          { label: tr('label.duplicate'), onClick: function () { closeModal(); duplicateRecordAt(WORKOUTS, workoutIdx, tr('label.workout')); } },
          { label: tr('label.delete'), danger: true, onClick: function () { deleteRecordAt(WORKOUTS, workoutIdx, 'workout'); } }
        ]
      });
    }
    function sectionDetailModal(sectionIdx) {
      var section = SECTIONS[sectionIdx]; if (!section) return;
      openEntityDetail({
        title: section.n,
        rows: [[tr('label.format'), sentLabel(section, 'format') || sectionFormatLabel(section.format)], [tr('taskDetail.mostRecent'), section.recent || '-']],
        bodyHtml: '<h3 style="margin:1rem 0 .4rem;font-size:.98rem">' + tr('nav.exercises') + '</h3>' +
          (section.exercises.length ? section.exercises.map(function (exerciseName, exerciseIdx) {
            return '<div class="kv"><span>' + esc(labelAt(section.exercises, section.exercisesLabels, exerciseIdx)) + '</span></div>';
          }).join('') : '<p class="detail-copy">' + tr('sectionDetail.noExercises') + '</p>'),
        actions: [
          { label: tr('sectionDetail.edit'), primary: true, onClick: function () { newSectionModal(section.format, sectionIdx); } },
          { label: tr('label.duplicate'), onClick: function () { closeModal(); duplicateRecordAt(SECTIONS, sectionIdx, tr('label.section')); } },
          { label: tr('label.delete'), danger: true, onClick: function () { deleteRecordAt(SECTIONS, sectionIdx, 'section'); } }
        ]
      });
    }
    function taskDetailModal(taskIdx) {
      var task = TASKS_LIB[taskIdx]; if (!task) return;
      openEntityDetail({
        title: task.n,
        rows: [
          [tr('label.type'), task.type],
          [tr('label.tags'), (task.tags || []).join(', ')],
          [tr('label.attachment'), task.attachment],
          [tr('label.form'), task.formNameLabel || task.label || task.formName],
          [tr('label.metrics'), (task.metrics || []).join(', ')],
          [tr('label.reminder'), task.reminder ? tr('label.on') : tr('label.off')],
          [tr('label.comments'), task.comments ? tr('label.enabled') : tr('label.disabled')],
          [tr('taskDetail.missedReminder'), task.missedReminder ? tr('label.on') : tr('label.off')],
          [tr('taskDetail.mostRecent'), task.recent || '-']
        ],
        description: task.note || '',
        actions: [
          { label: tr('taskAdvanced.edit'), primary: true, onClick: function () { customTaskModal(task.kind || 'general', task.n, taskIdx); } },
          { label: tr('label.duplicate'), onClick: function () { closeModal(); duplicateRecordAt(TASKS_LIB, taskIdx, tr('label.task')); } },
          { label: tr('label.delete'), danger: true, onClick: function () { deleteRecordAt(TASKS_LIB, taskIdx, 'task'); } }
        ]
      });
    }
    function recipeDetailModal(recipeIdx) {
      var recipe = RECIPES[recipeIdx]; if (!recipe) return;
      openEntityDetail({
        title: recipe.n,
        rows: [
          [tr('label.source'), recipe.source === 'Database' ? tr('library.sourceDatabase') : (!recipe.source || recipe.source === 'Yours' ? tr('label.yours') : recipe.source)],
          [tr('label.category'), recipeCatLabel(recipe.cat)],
          [tr('clientRecord.dietTags'), (sentLabels(recipe, 'dietTags') || (recipe.dietTags || []).map(dietTagLabel)).join('، ')],
          [tr('label.calories'), recipe.kcal + ' ' + tr('label.kcal')],
          [tr('label.protein'), recipe.p + 'g'],
          [tr('label.carbs'), recipe.c + 'g'],
          [tr('label.fat'), recipe.f + 'g'],
          [tr('label.time'), countLabel(recipe.min, 'minute')]
        ],
        bodyHtml: '<h3 style="margin:1rem 0 .4rem;font-size:.98rem">' + tr('nav.ingredients') + '</h3>' +
          ((recipe.ingredients || []).length ? recipe.ingredients.map(function (ingredientLine) {
            return '<div class="kv"><span>' + esc(ingredientLine) + '</span></div>';
          }).join('') : '<p class="detail-copy">' + tr('label.noIngredientLinesSavedEditTheRecipeToAddIngredientsNutritionCanStayManualUntilThen') + '</p>') +
          '<h3 style="margin:1rem 0 .4rem;font-size:.98rem">' + tr('label.instructions') + '</h3>' +
          '<p class="detail-copy">' + esc(recipe.instructions || tr('recipeDetail.noInstructions')) + '</p>',
        actions: [
          { label: tr('recipeDetail.edit'), primary: true, onClick: function () { createRecipeModal(recipeIdx); } },
          { label: tr('recipeDetail.downloadPdf'), onClick: function () { if (recipe.id) downloadPdf('/api/recipes/' + recipe.id + '/pdf', recipe.n); else toast(tr('recipeDetail.saveFirst')); } },
          { label: tr('label.duplicate'), onClick: function () { closeModal(); duplicateRecordAt(RECIPES, recipeIdx, tr('label.recipe')); } },
          { label: tr('label.delete'), danger: true, onClick: function () { deleteRecordAt(RECIPES, recipeIdx, 'recipe'); } }
        ],
        wide: true
      });
    }
    function recipeBookEditor(bookIdx) {
      var existingBook = bookIdx == null ? null : RECIPE_BOOKS[bookIdx];
      openEntityEditor({
        title: existingBook ? tr('recipeBookEditor.edit') : tr('recipeBookEditor.create'),
        saveLabel: existingBook ? tr('common.saveChanges') : tr('recipeBookEditor.createAction'),
        wide: true,
        values: existingBook ? {
          name: existingBook.n, description: existingBook.desc || '', type: existingBook.type || tr('recipeBook.interactive'),
          recipeCount: existingBook.recipes || 0, fileName: existingBook.fileName || '', recipeNames: existingBook.recipeNames || []
        } : { type: tr('recipeBook.interactive'), recipeCount: 0, recipeNames: [] },
        fields: [
          { key: 'name', label: tr('recipeBookEditor.name'), required: true },
          { key: 'description', label: tr('label.description'), type: 'textarea', rows: 3 },
          { key: 'type', label: tr('label.type'), type: 'select', options: [tr('recipeBook.interactive'), tr('recipeBook.pdf')] },
          { key: 'recipeCount', label: tr('recipeBookEditor.recipeCount'), type: 'number', min: 0, required: true },
          { key: 'fileName', label: tr('recipeBookEditor.pdfName'), placeholder: tr('recipeBookEditor.pdfOnly') },
          { key: 'recipeNames', label: tr('recipeBookEditor.recipesInBook'), type: 'checks', options: RECIPES.map(function (recipe) { return recipe.n; }) }
        ],
        onSave: function (values) {
          var savedBook = existingBook || {};
          savedBook.n = values.name;
          savedBook.desc = values.description;
          savedBook.type = values.type;
          savedBook.recipes = Math.max(values.recipeCount || 0, values.recipeNames.length);
          savedBook.fileName = values.fileName;
          savedBook.recipeNames = values.recipeNames;
          if (!existingBook) RECIPE_BOOKS.unshift(savedBook);
          closeModal();
          S.adminPage = 'recipebooks';
          renderAdmin();
          toast(existingBook ? tr('recipeBookEditor.updated', { name: savedBook.n }) + '.' : tr('label.recipeBookCreated') + ' ' + savedBook.n + '.');
        }
      });
    }
    function recipeBookDetailModal(bookIdx) {
      var recipeBook = RECIPE_BOOKS[bookIdx]; if (!recipeBook) return;
      openEntityDetail({
        title: recipeBook.n,
        description: recipeBook.desc || '',
        rows: [
          [tr('label.type'), serverLabel(recipeBook.label || recipeBook.typeLabel || recipeBook.type, function (v) { return v || tr('recipeBook.interactive'); })],
          [tr('nav.recipes'), recipeBook.recipes || 0],
          [tr('recipeBookDetail.pdfFile'), recipeBook.fileName]
        ],
        bodyHtml: '<h3 style="margin:1rem 0 .4rem;font-size:.98rem">' + tr('recipeBookDetail.selectedRecipes') + '</h3>' +
          ((recipeBook.recipeNames || []).length ? recipeBook.recipeNames.map(function (recipeName, recipeIdx) {
            return '<div class="kv"><span>' + esc(labelAt(recipeBook.recipeNames, recipeBook.recipeNamesLabels, recipeIdx)) + '</span></div>';
          }).join('') : '<p class="detail-copy">' + tr('recipeBookDetail.noneSelected') + '</p>'),
        actions: [
          { label: tr('recipeBookDetail.edit'), primary: true, onClick: function () { recipeBookEditor(bookIdx); } },
          { label: tr('recipeBooks.exportPdf'), onClick: function () { exportRecipeBook(bookIdx); } },
          { label: tr('label.duplicate'), onClick: function () { closeModal(); duplicateRecordAt(RECIPE_BOOKS, bookIdx, tr('recipeBookDetail.recipeBook')); } },
          { label: tr('label.delete'), danger: true, onClick: function () { deleteRecordAt(RECIPE_BOOKS, bookIdx, tr('label.recipeBook')); } }
        ],
        wide: true
      });
    }
    // The file comes from the server as a real PDF, so nothing depends on a
    // browser print dialog and the layout is the same every time.
    function downloadPdf(path, fallbackName) {
      return fetch(API.base + path, { credentials: 'same-origin' })
        .then(function (res) {
          if (!res.ok) throw new Error(tr('export.failed', { reason: res.status }));
          var disposition = res.headers.get('content-disposition') || '';
          var match = disposition.match(/filename="([^"]+)"/);
          return res.blob().then(function (blob) {
            var url = URL.createObjectURL(blob);
            var link = document.createElement('a');
            link.href = url;
            link.download = match ? match[1] : (fallbackName || 'export') + '.pdf';
            document.body.appendChild(link);
            link.click();
            link.remove();
            setTimeout(function () { URL.revokeObjectURL(url); }, 2000);
            toast(tr('export.pdfDownloaded'));
          });
        })
        .catch(function (err) { apiErrorToast(err); });
    }
    function exportRecipeBook(bookIdx) {
      var recipeBook = RECIPE_BOOKS[bookIdx]; if (!recipeBook) return;
      if (!recipeBook.id) { toast(tr('recipeBook.exportHint')); return; }
      downloadPdf('/api/recipe-books/' + recipeBook.id + '/pdf', recipeBook.n);
    }
    function metricGroupDetailModal(groupIdx) {
      var metricGroup = METRIC_GROUPS[groupIdx]; if (!metricGroup) return;
      openEntityDetail({
        title: metricGroup.n,
        rows: [[tr('label.metrics'), metricGroup.metrics.length]],
        bodyHtml: metricGroup.metrics.map(function (metricName) {
          return '<div class="kv"><span>' + esc(metricName) + '</span></div>';
        }).join(''),
        actions: [
          { label: tr('metricGroupDetail.editGroup'), primary: true, onClick: function () { createMetricGroupModal(groupIdx); } },
          { label: tr('label.duplicate'), onClick: function () { closeModal(); duplicateRecordAt(METRIC_GROUPS, groupIdx, tr('metricGroupDetail.metricGroup')); } },
          { label: tr('label.delete'), danger: true, onClick: function () { deleteRecordAt(METRIC_GROUPS, groupIdx, tr('label.metricGroup')); } }
        ]
      });
    }
    function difficultyLevelEditor(levelIdx) {
      var currentLevel = DIFFICULTY_LEVELS[levelIdx]; if (!currentLevel) return;
      openEntityEditor({
        title: tr('difficulty.edit'),
        description: tr('difficulty.hint'),
        values: { name: currentLevel },
        fields: [{ key: 'name', label: tr('difficulty.levelName'), required: true }],
        onSave: function (values) {
          var newLabel = String(values.name || '').trim();
          var row = difficultyRowFor(currentLevel) || DIFFICULTY_ROWS[levelIdx];
          if (!row || !newLabel) { closeModal(); return; }
          var storedValue = difficultyValue(row) || currentLevel;
          var taken = DIFFICULTY_ROWS.some(function (other) {
            if (other === row) return false;
            var label = window.lang() === 'en' ? (other.labelEn || other.n) : (other.nLabel || other.labelAr || other.labelEn);
            return String(label || '').trim() === newLabel;
          });
          if (taken) { toast(tr('difficulty.exists')); return; }
          if (window.lang() === 'en') {
            // English is the value the exercises carry, so an English rename moves
            // them with it: the stored value stays English and the data agrees.
            row.labelEn = newLabel;
            if (newLabel !== storedValue) {
              EXERCISES_LIB.forEach(function (exercise) {
                if (exercise.difficulty === storedValue) {
                  exercise.difficulty = newLabel;
                  exercise.level = newLabel.split('\u00b7 ')[1] || newLabel;
                }
              });
              DIFFICULTY_LEVELS[levelIdx] = newLabel;
              if (S.exLevel === storedValue) S.exLevel = newLabel;
              if (row.data && row.data.value) row.data.value = newLabel;
            }
          } else {
            // Arabic is only a label: the value the exercises carry does not move,
            // and it is written down once so a later rename cannot move it either.
            row.labelAr = newLabel;
            if (!row.data) row.data = {};
            if (!row.data.value) row.data.value = storedValue;
          }
          row.n = newLabel;
          flushChanges();
          closeModal();
          renderAdmin();
          toast(tr('difficulty.updated', { name: newLabel }) + '.');
        }
      });
    }
    // The lists the manager knows, and the built-in values each starts from. What
    // is stored wins; the defaults are only what a fresh account is offered.
    var LIST_MANAGER_KINDS = {
      muscle: { kind: 'muscle', labelKey: 'taxonomy.muscleGroups', defaults: function () { return DEFAULT_MUSCLE_GROUPS; } },
      category: { kind: 'exercise-category', labelKey: 'taxonomy.categories', defaults: function () { return DEFAULT_EXERCISE_CATEGORIES; } },
      tag: { kind: 'library-tag', labelKey: 'label.tags', defaults: function () { return DEFAULT_LIBRARY_TAGS; } },
      diet: { kind: 'diet-tag', labelKey: 'clientRecord.dietTags', defaults: function () { return DEFAULT_DIET_TAGS; } },
      calorie: { kind: 'calorie-tag', labelKey: 'taxonomy.calorieTags', defaults: function () { return DEFAULT_CALORIE_TAGS; } },
      recipeCategory: { kind: 'recipe-category', labelKey: 'taxonomy.recipeCategories', defaults: function () { return DEFAULT_RECIPE_CATEGORIES; } }
    };
    function listOptionRows(kind) {
      return (LIST_OPTIONS[kind] || []).slice().sort(function (a, b) { return (a.position || 0) - (b.position || 0); });
    }
    // How many records already carry this value. A value in use is not deleted
    // from under them: the screen says how many and offers to switch it off.
    function taxonomyUsage(kind, name) {
      var count = 0;
      function tagged(record, field) { return (record[field] || []).indexOf(name) > -1; }
      if (kind === 'muscle') EXERCISES_LIB.forEach(function (e) { if (e.muscle === name) count += 1; });
      else if (kind === 'category') EXERCISES_LIB.forEach(function (e) { if (e.exCat === name) count += 1; });
      else if (kind === 'recipeCategory') RECIPES.forEach(function (r) { if (r.cat === name) count += 1; });
      else if (kind === 'diet') {
        RECIPES.forEach(function (r) { if (tagged(r, 'dietTags')) count += 1; });
        MEALPLANS.forEach(function (p) { if (tagged(p, 'tags')) count += 1; });
        INGREDIENTS.forEach(function (g) { if (tagged(g, 'tags')) count += 1; });
      } else if (kind === 'calorie') {
        INGREDIENTS.forEach(function (g) { if (tagged(g, 'tags')) count += 1; });
      } else {
        EXERCISES_LIB.forEach(function (e) { if (tagged(e, 'tags')) count += 1; });
        WORKOUTS.forEach(function (w) { if (tagged(w, 'tags')) count += 1; });
        TASKS_LIB.forEach(function (t) { if (tagged(t, 'tags')) count += 1; });
        INGREDIENTS.forEach(function (g) { if (tagged(g, 'tags')) count += 1; });
      }
      return count;
    }
    // A list that has never been edited has no rows yet. The first edit writes the
    // built-in values first, so renaming "Chest" renames a row instead of leaving
    // behind a list with one entry in it.
    function seedListKind(kind, defaults) {
      if (listOptionRows(kind).length) return Promise.resolve();
      var chain = Promise.resolve();
      (defaults || []).forEach(function (name, index) {
        chain = chain.then(function () {
          return API.post('/api/r/list-options', { kind: kind, n: name, position: index }).catch(function () { return null; });
        });
      });
      return chain.then(function () { return loadListOptions(true); });
    }
    function saveListOption(id, body) {
      return API.patch('/api/r/list-options/' + id, body).then(function (saved) {
        return loadListOptions(true).then(function () { return saved; });
      });
    }
    function renameTaxonomyValue(kind, oldName, newName) {
      function renameInTags(records, fieldName) {
        records.forEach(function (record) {
          record[fieldName] = (record[fieldName] || []).map(function (value) { return value === oldName ? newName : value; });
        });
      }
      if (kind === 'muscle') {
        EXERCISES_LIB.forEach(function (exercise) { if (exercise.muscle === oldName) exercise.muscle = newName; });
        renameInTags(EXERCISES_LIB, 'tags');
      } else if (kind === 'category') {
        EXERCISES_LIB.forEach(function (exercise) { if (exercise.exCat === oldName) exercise.exCat = newName; });
      } else if (kind === 'diet') {
        renameInTags(RECIPES, 'dietTags');
        renameInTags(MEALPLANS, 'tags');
        renameInTags(INGREDIENTS, 'tags');
        if (S.recipeDiet === oldName) S.recipeDiet = newName;
        if (S.planTag === oldName) S.planTag = newName;
      } else {
        renameInTags(EXERCISES_LIB, 'tags');
        renameInTags(WORKOUTS, 'tags');
        renameInTags(TASKS_LIB, 'tags');
        renameInTags(INGREDIENTS, 'tags');
        if (S.exTag === oldName) S.exTag = newName;
        if (S.woTag === oldName) S.woTag = newName;
        if (S.ingTag === oldName) S.ingTag = newName;
      }
    }
    function removeTaxonomyValue(kind, removedName) {
      function removeFromTags(records, fieldName) {
        records.forEach(function (record) {
          record[fieldName] = (record[fieldName] || []).filter(function (value) { return value !== removedName; });
        });
      }
      if (kind === 'muscle') {
        EXERCISES_LIB.forEach(function (exercise) { if (exercise.muscle === removedName) exercise.muscle = MUSCLE_GROUPS[0] || 'Full Body'; });
        removeFromTags(EXERCISES_LIB, 'tags');
      } else if (kind === 'category') {
        EXERCISES_LIB.forEach(function (exercise) { if (exercise.exCat === removedName) exercise.exCat = EXERCISE_CATEGORIES[0] || 'Strength'; });
      } else if (kind === 'diet') {
        removeFromTags(RECIPES, 'dietTags');
        removeFromTags(MEALPLANS, 'tags');
        removeFromTags(INGREDIENTS, 'tags');
        if (S.recipeDiet === removedName) S.recipeDiet = tr('label.all');
        if (S.planTag === removedName) S.planTag = tr('label.all');
      } else {
        removeFromTags(EXERCISES_LIB, 'tags');
        removeFromTags(WORKOUTS, 'tags');
        removeFromTags(TASKS_LIB, 'tags');
        removeFromTags(INGREDIENTS, 'tags');
        if (S.exTag === removedName) S.exTag = tr('label.all');
        if (S.woTag === removedName) S.woTag = tr('label.all');
        if (S.ingTag === removedName) S.ingTag = tr('label.all');
      }
    }
    function taxonomyManagerModal(kind) {
      var def = LIST_MANAGER_KINDS[kind] || LIST_MANAGER_KINDS.tag;
      var label = tr(def.labelKey);
      seedListKind(def.kind, def.defaults()).then(function () {
        var rows = listOptionRows(def.kind);
        openModal(modalHead(tr('label.manage') + ' ' + label) +
          '<p class="detail-copy" style="margin-bottom:.6rem">' + tr('lists.hint') + '</p>' +
          '<div class="scroll-body" style="display:grid;gap:.4rem">' +
          (rows.length ? rows.map(function (row, rowIdx) {
            var used = taxonomyUsage(kind, row.n);
            return '<div class="kv"><span>' +
              (row.active === false
                ? '<s style="color:var(--ink-3)">' + esc(row.n) + '</s>'
                : '<strong>' + esc(row.n) + '</strong>') +
              (used ? ' <span style="color:var(--ink-3);font-size:.8rem">' + tr('lists.inUse', { count: used }) + '</span>' : '') +
              '</span><span>' +
              '<button class="btn ghost sm" data-list-up="' + rowIdx + '"' + (rowIdx === 0 ? ' disabled' : '') + ' aria-label="' + tr('lists.moveUp') + '">↑</button>' +
              '<button class="btn ghost sm" data-list-down="' + rowIdx + '"' + (rowIdx === rows.length - 1 ? ' disabled' : '') + ' aria-label="' + tr('lists.moveDown') + '">↓</button>' +
              '<button class="btn ghost sm" data-list-toggle="' + rowIdx + '">' + (row.active === false ? tr('lists.turnOn') : tr('lists.turnOff')) + '</button>' +
              '<button class="btn ghost sm" data-list-rename="' + rowIdx + '">' + tr('label.rename') + '</button>' +
              '<button class="btn ghost sm" data-list-delete="' + rowIdx + '">' + tr('label.delete') + '</button></span></div>';
          }).join('') : '<p class="detail-copy">' + tr('taxonomy.nothingYet') + '</p>') +
          '</div><div class="dlg-foot"><button class="btn" id="taxonomy-add">' + tr('label.addPlus') + '</button><span class="spacer"></span>' +
          '<button class="btn primary" data-close>' + tr('label.done') + '</button></div>', true);
        bindActions();
        function redraw() { taxonomyManagerModal(kind); renderAdmin(); }
        // Two rows swap their place. Nothing else moves, so the next edit does not
        // have to know where the list started.
        function moveListRow(rowIdx, delta) {
          var target = rowIdx + delta;
          if (target < 0 || target >= rows.length) return;
          Promise.all([
            saveListOption(rows[rowIdx].id, { position: target }),
            saveListOption(rows[target].id, { position: rowIdx })
          ]).then(redraw, apiErrorToast);
        }
        document.getElementById('taxonomy-add').addEventListener('click', function () {
          openEntityEditor({
            title: tr('library.addNamed', { name: label }),
            saveLabel: tr('label.add'),
            values: {},
            fields: [{ key: 'name', label: tr('clients.colName'), required: true }],
            onSave: function (savedValues) {
              var name = String(savedValues.name || '').trim();
              if (!name) return;
              if (rows.some(function (row) { return row.n.toLowerCase() === name.toLowerCase(); })) { toast(tr('taxonomy.exists')); return; }
              API.post('/api/r/list-options', { kind: def.kind, n: name, position: rows.length })
                .then(function () { return loadListOptions(true); })
                .then(function () { toast(tr('lists.added', { name: name })); redraw(); }, apiErrorToast);
            }
          });
        });
        document.querySelectorAll('[data-list-up]').forEach(function (button) {
          button.addEventListener('click', function () { moveListRow(parseInt(button.getAttribute('data-list-up'), 10), -1); });
        });
        document.querySelectorAll('[data-list-down]').forEach(function (button) {
          button.addEventListener('click', function () { moveListRow(parseInt(button.getAttribute('data-list-down'), 10), 1); });
        });
        document.querySelectorAll('[data-list-toggle]').forEach(function (button) {
          button.addEventListener('click', function () {
            var row = rows[parseInt(button.getAttribute('data-list-toggle'), 10)];
            if (!row) return;
            var turningOn = row.active === false;
            saveListOption(row.id, { active: turningOn }).then(function () {
              toast(turningOn ? tr('lists.turnedOn', { name: row.n }) : tr('lists.turnedOff', { name: row.n }));
              redraw();
            }, apiErrorToast);
          });
        });
        document.querySelectorAll('[data-list-rename]').forEach(function (button) {
          button.addEventListener('click', function () {
            var row = rows[parseInt(button.getAttribute('data-list-rename'), 10)];
            if (!row) return;
            openEntityEditor({
              title: tr('label.rename') + ' ' + row.n,
              values: { name: row.n },
              fields: [{ key: 'name', label: tr('clients.colName'), required: true }],
              onSave: function (savedValues) {
                var name = String(savedValues.name || '').trim();
                if (!name || name === row.n) return;
                if (rows.some(function (other) { return other.id !== row.id && other.n.toLowerCase() === name.toLowerCase(); })) { toast(tr('taxonomy.exists')); return; }
                saveListOption(row.id, { n: name }).then(function () {
                  // The records that already carry the old word move with it, or
                  // they would point at a value that is no longer offered.
                  renameTaxonomyValue(kind, row.n, name);
                  flushChanges();
                  toast(tr('taxonomy.renamedTo', { name: name }));
                  redraw();
                }, apiErrorToast);
              }
            });
          });
        });
        document.querySelectorAll('[data-list-delete]').forEach(function (button) {
          button.addEventListener('click', function () {
            var row = rows[parseInt(button.getAttribute('data-list-delete'), 10)];
            if (!row) return;
            var used = taxonomyUsage(kind, row.n);
            if (used) {
              // Deleting it would leave those records pointing at nothing, so the
              // screen offers the thing that does not lose them.
              toast(tr('lists.stillUsed', { name: row.n, count: used }));
              return;
            }
            confirmDelete(label.replace(/s$/, '').toLowerCase(), row.n, function () {
              removeTaxonomyValue(kind, row.n);
              API.del('/api/r/list-options/' + row.id).then(function () {
                return loadListOptions(true);
              }).then(function () { toast(tr('library.deletedNamed', { name: row.n })); redraw(); }, apiErrorToast);
            }, tr('taxonomy.recordsWarning'));
          });
        });
      });
    }
    function formMetadataEditor(formIdx) {
      var form = FORMS_LIB[formIdx]; if (!form) return;
      openEntityEditor({
        title: tr('formMeta.edit'),
        description: form.external
          ? tr('formMeta.hint')
          : tr('formMeta.questionsInBuilder'),
        values: { name: form.n, note: form.note || '', archived: !!form.archived, yours: !!form.yours },
        fields: [
          { key: 'name', label: tr('formMeta.formName'), required: true },
          { key: 'note', label: tr('formMeta.note'), type: 'textarea', rows: 2 },
          { key: 'yours', label: tr('formMeta.showUnderYourForms'), type: 'checkbox' },
          { key: 'archived', label: tr('nav.archived'), type: 'checkbox' }
        ],
        onSave: function (values) {
          form.n = values.name;
          form.note = values.note;
          form.yours = values.yours;
          form.archived = values.archived;
          form.upd = tr('label.today');
          closeModal();
          S.adminPage = 'forms';
          renderAdmin();
          persistLocalChange();
          toast(tr('formMeta.updated', { name: form.n }) + '.');
        }
      });
    }
    function programDayEditor(programIdx, dayIdx) {
      var program = PROGRAMS[programIdx]; if (!program) return;
      var existingDay = dayIdx == null ? null : program.days[dayIdx];
      openEntityEditor({
        title: existingDay ? tr('programDay.edit') : tr('programDay.add'),
        saveLabel: existingDay ? tr('common.saveChanges') : tr('programDay.addAction'),
        values: existingDay ? { name: existingDay.n } : { name: tr('label.day') + ' ' + (program.days.length + 1) + ': ' },
        fields: [{ key: 'name', label: tr('programDay.name'), required: true }],
        onSave: function (values) {
          if (existingDay) existingDay.n = values.name;
          else program.days.push({ n: values.name, ex: [] });
          program.dpw = Math.max(1, Math.min(7, program.days.length || program.dpw || 1));
          closeModal();
          renderAdmin();
          toast(existingDay ? tr('programDay.updated') : tr('programDay.added'));
        }
      });
    }
    function exerciseLibByName(name) {
      return EXERCISES_LIB.filter(function (exercise) { return exercise.n === name; })[0] || null;
    }
    // What an exercise in a workout can be swapped for: its own alternates, plus
    // the exercise it replaced, so a swap can always be undone.
    function exerciseSwapOptions(currentName, replacedName) {
      var options = [];
      var library = exerciseLibByName(currentName);
      ((library && library.alternates) || []).forEach(function (name) {
        if (name && name !== currentName && options.indexOf(name) < 0) options.push(name);
      });
      if (replacedName && replacedName !== currentName && options.indexOf(replacedName) < 0) options.push(replacedName);
      return options;
    }
    function programExerciseSwap(dayIdx, exerciseIdx) {
      var program = PROGRAMS[S.programIdx];
      var trainingDay = program && program.days[dayIdx];
      var current = trainingDay && trainingDay.ex[exerciseIdx];
      if (!current) return;
      var replaced = current[3] || null;
      var options = exerciseSwapOptions(current[0], replaced);
      if (!options.length) { toast(tr('programExerciseSwap.noAlternates')); return; }
      openModal(modalHead(tr('label.swap') + ' ' + current[0]) +
        '<p style="color:var(--ink-2);font-size:.9rem">' + tr('programExerciseSwap.hint') + '</p>' +
        '<div style="display:grid;gap:.5rem;margin-top:.6rem">' +
        options.map(function (name) {
          return '<button type="button" class="btn sm" data-swap-to="' + esc(name) + '" style="justify-content:space-between">' +
            '<span>' + esc(name) + (name === replaced ? ' (the original)' : '') + '</span><span>Swap</span></button>';
        }).join('') + '</div>');
      Array.prototype.slice.call(document.querySelectorAll('[data-swap-to]')).forEach(function (btn) {
        btn.addEventListener('click', function () {
          var chosen = btn.getAttribute('data-swap-to');
          // The fourth item remembers what this slot started as, so the swap can
          // be undone and the card can say what it replaced.
          trainingDay.ex[exerciseIdx] = [chosen, current[1], current[2], chosen === replaced ? null : (replaced || current[0])].filter(function (value, position) {
            return position < 3 || value;
          });
          closeModal();
          renderAdmin();
          saveProgramDays();
          toast(chosen === replaced ? current[0] + ' ' + tr('label.swappedBackTo') + ' ' + chosen + '.' : current[0] + ' ' + tr('label.swappedFor') + ' ' + chosen + '.');
        });
      });
    }
    function programExerciseEditor(programIdx, dayIdx, exerciseIdx) {
      var program = PROGRAMS[programIdx];
      var trainingDay = program && program.days[dayIdx];
      if (!trainingDay) return;
      var existingExercise = exerciseIdx == null ? null : trainingDay.ex[exerciseIdx];
      openEntityEditor({
        title: existingExercise ? tr('programExercise.edit') : tr('programExercise.add'),
        saveLabel: existingExercise ? tr('common.saveChanges') : tr('programExercise.addAction'),
        values: existingExercise
          ? { name: existingExercise[0], prescription: existingExercise[1], rest: existingExercise[2] }
          : { name: EXERCISES_LIB[0] ? EXERCISES_LIB[0].n : '', prescription: '3 × 10', rest: tr('label.90s') },
        fields: [
          { key: 'name', label: tr('label.exercise'), type: 'select', options: EXERCISES_LIB.map(function (exercise) { return exercise.n; }), required: true },
          { key: 'prescription', label: tr('programExercise.setsReps'), required: true },
          { key: 'rest', label: tr('label.rest'), required: true }
        ],
        onSave: function (values) {
          var savedExercise = [values.name, values.prescription, values.rest];
          if (existingExercise) trainingDay.ex[exerciseIdx] = savedExercise;
          else trainingDay.ex.push(savedExercise);
          closeModal();
          renderAdmin();
          toast(existingExercise ? tr('programExercise.updated') : tr('programExercise.added'));
        }
      });
    }
    function mealPlanMealEditor(planIdx, mealIdx) {
      var mealPlan = MEALPLANS[planIdx]; if (!mealPlan) return;
      var existingMeal = mealIdx == null ? null : mealPlan.meals[mealIdx];
      openEntityEditor({
        title: existingMeal ? tr('mealPlanMeal.edit') : tr('mealPlanMeal.add'),
        saveLabel: existingMeal ? tr('common.saveChanges') : tr('mealPlanMeal.addAction'),
        values: existingMeal ? {
          slot: existingMeal[0], name: existingMeal[1], kcal: existingMeal[2],
          protein: existingMeal[3], carbs: existingMeal[4], fat: existingMeal[5]
        } : { slot: tr('label.breakfast'), name: RECIPES[0] ? RECIPES[0].n : '', kcal: 0, protein: 0, carbs: 0, fat: 0 },
        fields: [
          { key: 'slot', label: tr('label.meal'), type: 'select', options: [tr('label.breakfast'), tr('label.lunch'), tr('label.dinner'), tr('label.snack')], required: true },
          { key: 'name', label: tr('mealPlanMeal.recipeName'), type: 'select', options: RECIPES.map(function (recipe) { return recipe.n; }), required: true },
          { key: 'kcal', label: tr('label.calories'), type: 'number', min: 0, required: true },
          { key: 'protein', label: tr('mealPlan.proteinG'), type: 'number', min: 0, required: true },
          { key: 'carbs', label: tr('mealPlan.carbsG'), type: 'number', min: 0, required: true },
          { key: 'fat', label: tr('mealPlan.fatG'), type: 'number', min: 0, required: true }
        ],
        onSave: function (values) {
          var savedMeal = [values.slot, values.name, values.kcal, values.protein, values.carbs, values.fat];
          if (existingMeal) mealPlan.meals[mealIdx] = savedMeal;
          else mealPlan.meals.push(savedMeal);
          closeModal();
          renderAdmin();
          toast(existingMeal ? tr('mealPlanMeal.updated') : tr('mealPlanMeal.added'));
        }
      });
    }
    function createWorkoutModal() {
      openModal(dlgHead(tr('workout.create'), tr('workoutStart.pick')) +
        '<div class="choice-grid c2">' +
        '<button class="choice-card" id="cw-template"><span class="ic" style="background:var(--ev-blue)">' + ic('book') + '</span><b>' + tr('workoutStart.fromTemplate') + '</b><span>' + tr('workoutStart.fromTemplateHint') + '</span></button>' +
        '<button class="choice-card" id="cw-new"><span class="ic" style="background:var(--ink-2)">' + ic('plus') + '</span><b>' + tr('clients.newWorkout') + '</b><span>' + tr('workoutStart.own') + '</span></button>' +
        '</div>');
      document.getElementById('cw-template').addEventListener('click', chooseWorkoutTemplateModal);
      document.getElementById('cw-new').addEventListener('click', function () { newWorkoutModal(); });
    }
    function chooseWorkoutTemplateModal() {
      var sel = -1;
      openModal(dlgHead(tr('chooseWorkout.title'), '', true) +
        '<div class="searchbox" style="flex:none;margin-bottom:1rem"><span class="mag">' + I.search + '</span><input class="input" id="cwt-q" placeholder="' + tr('chooseWorkout.search') + '" /></div>' +
        '<label class="field">' + tr('label.mostPopular') + WORKOUT_TEMPLATES.length + ')</label>' +
        '<div id="cwt-list" style="display:grid;gap:.6rem;max-height:46dvh;overflow-y:auto"></div>' +
        '<div class="dlg-foot"><span class="spacer"></span><button class="btn primary" id="cwt-select" disabled>' + tr('label.select') + '</button></div>', true);
      onBack(createWorkoutModal);
      function draw() {
        var q = document.getElementById('cwt-q').value.toLowerCase();
        document.getElementById('cwt-list').innerHTML = WORKOUT_TEMPLATES.map(function (t, idx) {
          if (q && t.n.toLowerCase().indexOf(q) < 0) return '';
          return '<button class="tpl-row' + (sel === idx ? ' on' : '') + '" data-tpl="' + idx + '"><b>' + esc(t.n) + '</b>' +
            '<span class="meta">' + countLabel(t.ex, 'exercise') + ' • ' + countLabel(t.sec, 'section') + '</span></button>';
        }).join('') || '<p style="color:var(--ink-2)">' + tr('chooseWorkout.noMatch') + '</p>';
        document.querySelectorAll('[data-tpl]').forEach(function (b) {
          b.addEventListener('click', function () {
            sel = parseInt(b.getAttribute('data-tpl'), 10);
            document.getElementById('cwt-select').disabled = false;
            draw();
          });
        });
      }
      document.getElementById('cwt-q').addEventListener('input', draw);
      draw();
      document.getElementById('cwt-select').addEventListener('click', function () {
        var t = WORKOUT_TEMPLATES[sel];
        WORKOUTS.unshift({ n: t.n, tags: [], ex: t.ex, recent: 'Today' });
        persistLocalChange();
        closeModal(); S.adminPage = 'workouts'; renderAdmin(); toast(tr('chooseWorkout.createdFromTemplate', { name: t.n }) + '.');
      });
    }
    function newWorkoutModal(editIdx) {
      var existing = editIdx == null ? null : WORKOUTS[editIdx];
      openModal(dlgHead(existing ? tr('workout.edit') : tr('clients.newWorkout'), '', !existing) +
        '<form id="nw-form" style="display:grid;gap:.9rem">' +
        '<div><label class="field">' + tr('workout.nameLabel') + '</label><input class="input" id="nw-name" placeholder="' + tr('workout.namePlaceholder') + '" value="' + (existing ? esc(existing.n) : '') + '" /></div>' +
        '<div><label class="field">' + tr('workout.preparedSections') + '</label>' +
          '<div id="nw-section-pool" style="display:flex;flex-wrap:wrap;gap:.4rem">' +
          (SECTIONS.length ? SECTIONS.map(function (section, sectionIdx) {
            var count = (section.exercises || section.ex || []).length;
            return '<span draggable="true" data-nw-section="' + sectionIdx + '" title="Drag into the exercises box" ' +
              'style="cursor:grab;border:1px solid var(--line);border-radius:999px;padding:.25rem .7rem;font-size:.84rem;background:var(--surface-2)">⠿ ' +
              esc(section.n) + ' <span style="color:var(--ink-3)">' + count + '</span></span>';
          }).join('') : '<span style="color:var(--ink-3);font-size:.85rem">' + tr('workout.noSections') + '</span>') +
          '</div></div>' +
        '<div><label class="field">' + tr('nav.exercises') + '</label><div id="nw-dropzone" style="border:1px dashed var(--line);border-radius:10px;padding:.35rem">' +
          '<textarea class="input" id="nw-exercises" rows="6" placeholder="' + tr('workout.oneExercisePerLine') + '">' +
          (existing ? esc((existing.exerciseNames || []).join('\n')) : '') + '</textarea></div>' +
          '<p style="font-size:.8rem;color:var(--ink-3);margin-top:.3rem">' + tr('workout.droppedSectionHint') + '</p></div>' +
        '<div><label class="field">' + tr('label.tags') + '</label><input class="input" id="nw-tags" placeholder="' + tr('workout.addTags') + '" value="' +
          (existing ? esc((existing.tags || []).join(', ')) : '') + '" /></div>' +
        '<div class="dlg-foot"><span class="spacer"></span><button class="btn" type="button" data-close>' + tr('label.cancel') + '</button>' +
        '<button class="btn primary" type="submit" id="nw-create" disabled>' + (existing ? tr('common.saveChanges') : tr('workout.create')) + '</button></div></form>');
      if (!existing) onBack(createWorkoutModal);
      gateBtn('nw-name', 'nw-create');
      // Dragging a prepared section into the box writes its heading and exercises.
      document.querySelectorAll('[data-nw-section]').forEach(function (chip) {
        chip.addEventListener('dragstart', function (ev) {
          ev.dataTransfer.setData('text/plain', 'zf-section:' + chip.getAttribute('data-nw-section'));
          ev.dataTransfer.effectAllowed = 'copy';
        });
      });
      var dropzone = document.getElementById('nw-dropzone');
      var exerciseBox = document.getElementById('nw-exercises');
      if (dropzone && exerciseBox) {
        dropzone.addEventListener('dragover', function (ev) { ev.preventDefault(); dropzone.style.borderColor = 'var(--ev-blue)'; });
        dropzone.addEventListener('dragleave', function () { dropzone.style.borderColor = 'var(--line)'; });
        dropzone.addEventListener('drop', function (ev) {
          ev.preventDefault();
          dropzone.style.borderColor = 'var(--line)';
          var payload = (ev.dataTransfer.getData('text/plain') || '');
          if (payload.indexOf('zf-section:') !== 0) return;
          var section = SECTIONS[parseInt(payload.slice('zf-section:'.length), 10)];
          if (!section) return;
          var names = (section.exercises || section.ex || []);
          var lines = exerciseBox.value.split('\n').map(function (line) { return line.trim(); }).filter(Boolean);
          if (lines.indexOf('[Section] ' + section.n) > -1) { toast(tr('workout.sectionAlreadyIn')); return; }
          lines.push('[Section] ' + section.n);
          names.forEach(function (name) { lines.push(name); });
          exerciseBox.value = lines.join('\n');
          toast(tr('workout.sectionAdded', { name: section.n }) + ' (' + countLabel(names.length, 'exercise') + ')');
        });
      }
      document.getElementById('nw-form').addEventListener('submit', function (e) {
        e.preventDefault();
        var exerciseNames = splitListInput(document.getElementById('nw-exercises').value);
        var tags = splitListInput(document.getElementById('nw-tags').value);
        tags.forEach(function (tag) { if (LIBRARY_TAGS.indexOf(tag) < 0) LIBRARY_TAGS.push(tag); });
        var record = {
          n: document.getElementById('nw-name').value.trim(),
          exerciseNames: exerciseNames, ex: exerciseNames.length, tags: tags, recent: 'Today'
        };
        if (existing) Object.assign(existing, record);
        else WORKOUTS.unshift(record);
        closeModal(); S.adminPage = 'workouts'; renderAdmin();
        toast(existing ? tr('workout.updated', { name: record.n }) + '.' : tr('label.workoutCreatedAddSectionsAndExercisesToBuildIt'));
      });
    }

    // Built when it is read, not when the script loads, so a language switch
    // in place gives the words of the language now chosen.
    Object.defineProperty(window, 'SECTION_FORMATS', { configurable: true, get: function () { return ([
      { n: tr('label.regular'), d: tr('workout.modeStrength'), col: 'var(--ev-blue)' },
      { n: tr('label.interval'), d: tr('workout.modeTimer'), col: 'var(--ink)' },
      { n: tr('label.amrap'), d: tr('workout.modeRounds'), col: 'var(--ink-3)' },
      { n: tr('label.timed'), d: tr('workout.modeDuration'), col: 'var(--ink-2)' },
      { n: tr('label.freestyle'), d: tr('workout.modeFollowAlong'), col: 'var(--ink-2)' }
    ]); } });
    function createSectionModal() {
      openModal(dlgHead(tr('section.create'), tr('section.chooseFormat')) +
        '<div class="choice-grid c3">' + SECTION_FORMATS.slice(0, 3).map(sectionCard).join('') + '</div>' +
        '<div class="choice-grid c2" style="margin-top:.85rem;max-width:66%;margin-left:auto;margin-right:auto">' + SECTION_FORMATS.slice(3).map(sectionCard).join('') + '</div>', true);
      function sectionCard(f) {
        return '<button class="choice-card" data-format="' + f.n + '"><span class="ic" style="background:' + f.col + '">' + ic('layers') + '</span><b>' + f.n + '</b><span>' + f.d + '</span></button>';
      }
      document.querySelectorAll('[data-format]').forEach(function (b) {
        b.addEventListener('click', function () { newSectionModal(b.getAttribute('data-format')); });
      });
    }
    function newSectionModal(format, editIdx) {
      var existing = editIdx == null ? null : SECTIONS[editIdx];
      format = format || (existing ? existing.format : tr('label.regular'));
      openModal(dlgHead(existing ? tr('section.edit') : tr('label.new') + ' ' + format + ' ' + tr('label.section'), '', !existing) +
        '<form id="ns-form" style="display:grid;gap:.9rem">' +
        '<div><label class="field">' + tr('section.nameLabel') + '</label><input class="input" id="ns-name" placeholder="' + tr('section.namePlaceholder') + '" value="' + (existing ? esc(existing.n) : '') + '" /></div>' +
        '<div><label class="field">' + tr('label.format') + '</label><select class="input" id="ns-format">' +
          optionListHtml(SECTION_FORMATS.map(function (sectionFormat) { return sectionFormat.n; }), format) + '</select></div>' +
        '<div><label class="field">' + tr('nav.exercises') + '</label><textarea class="input" id="ns-sub" rows="4" placeholder="' + tr('workoutDay.onePerLine') + '">' +
          (existing ? esc((existing.exercises || []).join('\n')) : '') + '</textarea></div>' +
        '<div class="dlg-foot"><span class="spacer"></span><button class="btn" type="button" data-close>' + tr('label.cancel') + '</button>' +
        '<button class="btn primary" type="submit" id="ns-create" disabled>' + (existing ? tr('common.saveChanges') : tr('section.create')) + '</button></div></form>');
      if (!existing) onBack(createSectionModal);
      gateBtn('ns-name', 'ns-create');
      document.getElementById('ns-form').addEventListener('submit', function (e) {
        e.preventDefault();
        var exercises = splitListInput(document.getElementById('ns-sub').value);
        var record = {
          n: document.getElementById('ns-name').value.trim(),
          format: document.getElementById('ns-format').value,
          exercises: exercises, sub: exercises.join(', '), recent: 'Today'
        };
        if (existing) Object.assign(existing, record);
        else SECTIONS.unshift(record);
        closeModal(); S.adminPage = 'sections'; renderAdmin();
        toast(existing ? tr('section.updated', { name: record.n }) + '.' : record.format + ' ' + tr('label.sectionCreated'));
      });
    }
    function createProgramModal2(editIdx) {
      var existing = editIdx == null ? null : PROGRAMS[editIdx];
      var coverName = existing ? existing.coverName || '' : '';

      openModal(dlgHead(existing ? tr('program.edit') : tr('program.createNew')) +
        '<form id="cnp-form"><div class="scroll-body" style="display:grid;gap:.95rem">' +
        '<div><label class="field">' + tr('program.nameLabel') + '</label><input class="input" id="cnp-name" placeholder="' + tr('program.namePlaceholder') + '" value="' + (existing ? esc(existing.n) : '') + '" /></div>' +
        '<div><label class="field">' + tr('label.description') + '</label><textarea class="input" id="cnp-desc" rows="3" placeholder="' + tr('program.descriptionPlaceholder') + '">' + (existing ? esc(existing.desc) : '') + '</textarea></div>' +
        '<div class="grid c2" style="gap:.85rem"><div><label class="field">' + tr('label.week') + '</label><input class="input" id="cnp-weeks" type="number" min="1" max="52" value="' + (existing ? existing.weeks : 1) + '" /></div>' +
        '<div><label class="field">' + tr('program.daysPerWeek') + '</label><input class="input" id="cnp-dpw" type="number" min="1" max="7" value="' + (existing ? existing.dpw : 4) + '" /></div></div>' +
        '<div><label class="field">' + tr('program.focus') + '</label><select class="input" id="cnp-mod"><option value="">' + tr('program.selectFocus') + '</option>' +
          optionListLabelledHtml(MODALITIES, existing ? existing.focus || '' : '', modalityLabel) + '</select></div>' +
        '<div><label class="field">' + tr('program.experienceLevel') + '</label><select class="input" id="cnp-level"><option value="">' + tr('program.selectLevel') + '</option>' +
          optionListLabelledHtml(['Beginner', 'Intermediate', 'Advanced', 'All levels'], existing ? existing.level : '', vocab) + '</select></div>' +
        '<div><label class="field">' + tr('program.coverImage') + '</label>' + uploadBoxHtml(coverName || tr('program.chooseFiles')) + '</div>' +
        '</div><div class="dlg-foot">' + (existing ? '' : '<button type="button" class="dlg-back" id="cnp-template">' + tr('program.useTemplate') + '</button>') + '<span class="spacer"></span>' +
        '<button class="btn" type="button" data-close>' + tr('label.cancel') + '</button>' +
        '<button class="btn primary" type="submit" id="cnp-create" disabled>' + (existing ? tr('common.saveChanges') : tr('program.create')) + '</button></div></form>');
      wireUpload(function (fileName) { coverName = fileName; });
      gateBtn('cnp-name', 'cnp-create');
      var templateButton = document.getElementById('cnp-template');
      if (templateButton) templateButton.addEventListener('click', function () { toast(tr('program.templatesHint')); });
      document.getElementById('cnp-form').addEventListener('submit', function (e) {
        e.preventDefault();
        var record = {
          n: document.getElementById('cnp-name').value.trim(),
          level: document.getElementById('cnp-level').value || 'All levels',
          weeks: parseInt(document.getElementById('cnp-weeks').value, 10) || 1,
          dpw: parseInt(document.getElementById('cnp-dpw').value, 10) || 4,
          focus: document.getElementById('cnp-mod').value,
          coverName: coverName,
          desc: document.getElementById('cnp-desc').value.trim() || tr('program.newProgram'),
          recent: 'Today'
        };
        if (existing) {
          var oldName = existing.n;
          Object.assign(existing, record);
          if (oldName !== record.n) USERS.forEach(function (member) {
            if (member.lw && member.lw.plan === oldName) member.lw.plan = record.n;
          });
        } else PROGRAMS.unshift(Object.assign({ members: 0, days: [] }, record));
        closeModal();
        if (existing) renderAdmin(); else { S.adminPage = 'programs'; renderAdmin(); }
        toast(existing ? tr('program.updated', { name: record.n }) + '.' : 'Program created.');
      });
    }

    // Built when it is read, not when the script loads, so a language switch
    // in place gives the words of the language now chosen.
    Object.defineProperty(window, 'TASK_TYPES', { configurable: true, get: function () { return ({
      general: { label: tr('label.general'), col: 'var(--ink-2)', icon: 'book', d: tr('metric.resourceShareHint'), templates: [tr('metric.resourceShare'), tr('metric.coachingCall'), tr('metric.weeklyCheckin'), tr('metric.mindsetChallenge')] },
      photo: { label: tr('metric.progressPhoto'), col: 'var(--ev-blue)', icon: 'camera', d: tr('metric.progressPhotoHint'), templates: [tr('label.startingPhotos'), tr('label.regularProgressCheck'), tr('label.endOfProgramPhotos')] },
      metrics: { label: tr('clientRecord.bodyMetrics'), col: 'var(--ink)', icon: 'chart', d: tr('metric.bodyComposition'), templates: [tr('label.startingMeasurements'), tr('label.weeklyWeighIn'), tr('label.dailyWeightTracking'), tr('label.measurementCheckIn')] },
      form: { label: tr('label.form'), col: 'var(--ink-2)', icon: 'clipcheck', d: tr('metric.clientInfo'), templates: [tr('metric.goalSetting'), tr('metric.checkIn'), tr('label.nutrition')] }
    }); } });
    var METRIC_CATALOG = [
      [tr('metric.bodyFatPercent'), tr('label.percent'), '%', true], [tr('label.weight'), tr('label.mass'), 'kg', true], [tr('label.chest'), tr('label.length'), 'cm', true],
      [tr('label.shoulders'), tr('label.length'), 'cm', true], [tr('label.waist'), tr('label.length'), 'cm', true], [tr('metric.thighLeft'), tr('label.length'), 'cm', true],
      [tr('metric.thighRight'), tr('label.length'), 'cm', true], [tr('label.hip'), tr('label.length'), 'cm', true], [tr('metric.calfLeft'), tr('label.length'), 'cm', true],
      [tr('metric.calfRight'), tr('label.length'), 'cm', true], [tr('metric.bicepLeft'), tr('label.length'), 'cm', true], [tr('metric.bicepRight'), tr('label.length'), 'cm', true],
      [tr('label.sleep'), tr('label.time'), 'min', true], [tr('label.water'), tr('label.volume'), 'ml', true], [tr('label.neck'), tr('label.length'), 'cm', true],
      [tr('label.abdomen'), tr('label.length'), 'cm', true], [tr('label.forearm'), tr('label.length'), 'cm', true], [tr('metric.fastingGlucose'), tr('label.rate'), 'mg/dL', true]
    ];
    // The kinds of task are a list the owner can edit, and each one still needs an
    // editor behind it: a photo task collects photos, a form task picks a form.
    // A kind the page has no editor for is edited as a plain task.
    var TASK_KIND_FOR_TYPE = { photo: 'photo', measurements: 'metrics', metrics: 'metrics', form: 'form' };

    function taskTypeOptions() {
      var rows = (typeof ZF_LISTS !== 'undefined' && ZF_LISTS.kinds && ZF_LISTS.kinds['task-type']) || [];
      if (!rows.length) {
        return Object.keys(TASK_TYPES).map(function (k) {
          var t = TASK_TYPES[k];
          return { value: k, label: t.label, col: t.col, icon: t.icon, description: t.d };
        });
      }
      var palette = ['var(--ink-2)', 'var(--ev-blue)', 'var(--ink)', 'var(--water)', 'var(--amber)'];
      return rows.filter(function (row) { return row.active !== false; }).map(function (row, idx) {
        var value = String(row.value || row.n || '');
        var kind = TASK_KIND_FOR_TYPE[value.trim().toLowerCase()] || 'general';
        var template = TASK_TYPES[kind];
        return {
          value: value,
          kind: kind,
          label: listOptionLabel(row),
          col: template ? template.col : palette[idx % palette.length],
          icon: template ? template.icon : 'book',
          description: template ? template.d : ''
        };
      });
    }

    function createTaskModal() {
      openModal(dlgHead(tr('taskForm.create')) + '<div class="choice-grid c2">' +
        taskTypeOptions().map(function (option) {
          return '<button class="choice-card" data-task-type="' + esc(option.kind) + '" data-task-type-value="' + esc(option.value) + '"><span class="ic" style="background:' + option.col + '">' + ic(option.icon) + '</span><b>' + esc(option.label) + '</b><span>' + esc(option.description) + '</span></button>';
        }).join('') + '</div>');
      document.querySelectorAll('[data-task-type]').forEach(function (b) {
        b.addEventListener('click', function () {
          taskTemplateModal(b.getAttribute('data-task-type'), b.getAttribute('data-task-type-value'));
        });
      });
    }
    function taskTemplateModal(kind, typeValue) {
      var t = TASK_TYPES[kind];
      var titles = { general: tr('taskTemplate.general'), photo: tr('taskTemplate.progressPhoto'), metrics: tr('taskTemplate.bodyMetric'), form: tr('taskTemplate.form') };
      var customLabels = { general: tr('label.createCustomTask'), photo: tr('label.createCustomProgressPhoto'), metrics: tr('label.createCustomBodyMetric'), form: tr('label.createCustomForm') };
      openModal(dlgHead(titles[kind], '', true) +
        '<button class="btn primary" id="tt-custom" style="margin-bottom:1.1rem">' + customLabels[kind] + '</button>' +
        '<label class="field">' + tr('label.templates') + '</label><div style="display:grid;gap:.6rem">' +
        t.templates.map(function (name) {
          return '<button class="tpl-row" data-task-tpl="' + esc(name) + '"><span class="ic" style="width:30px;height:30px;border-radius:8px;display:grid;place-items:center;color:#fff;background:' + t.col + '">' + ic(t.icon) + '</span><b>' + esc(name) + '</b></button>';
        }).join('') + '</div>', true);
      onBack(createTaskModal);
      document.getElementById('tt-custom').addEventListener('click', function () { customTaskModal(kind, '', null, null, typeValue); });
      document.querySelectorAll('[data-task-tpl]').forEach(function (b) {
        b.addEventListener('click', function () { customTaskModal(kind, b.getAttribute('data-task-tpl'), null, null, typeValue); });
      });
    }
    function customTaskModal(kind, prefillName, editIdx, draft, typeValue) {
      var existing = editIdx == null ? null : TASKS_LIB[editIdx];
      kind = kind || (existing ? existing.kind : 'general');
      var taskType = TASK_TYPES[kind];
      var state = draft || {
        name: existing ? existing.n : (prefillName || ''),
        attachment: existing ? existing.attachment || '' : '',
        metrics: existing ? (existing.metrics || []).slice() : [],
        formName: existing ? existing.formName || '' : '',
        note: existing ? existing.note || '' : '',
        noteOpen: !!(existing && existing.note),
        tags: existing ? (existing.tags || []).join(', ') : '',
        reminder: existing ? !!existing.reminder : (!!prefillName && kind === 'photo'),
        comments: existing ? !!existing.comments : kind === 'general',
        missedReminder: existing ? existing.missedReminder !== false : true
      };
      var nameField = '<div><label class="field">' + tr('taskAdvanced.name') + ' ' + '<span class="char-count" id="ct-count">' + state.name.length + '/90</span></label>' +
        '<input class="input" id="ct-name" maxlength="90" value="' + esc(state.name) + '" /></div>';
      var middle = '';
      if (kind === 'general') {
        middle = '<div><label class="field">' + tr('label.attachment') + '</label><div class="attach-grid">' +
          [tr('label.media'), tr('label.document'), tr('label.link')].map(function (attachment) {
            return '<button type="button" class="attach-card' + (state.attachment === attachment ? ' on' : '') + '" data-attach="' + attachment + '">' +
              ic(attachment === 'Media' ? 'camera' : attachment === 'Document' ? 'book' : 'swap') + attachment + '</button>';
          }).join('') + '</div></div>';
      } else if (kind === 'metrics') {
        middle = '<div><label class="field">' + tr('label.metrics') + '</label><button type="button" class="dashed-add" id="ct-pick-metrics">' + tr('taskAdvanced.addMetrics') + '</button>' +
          '<div id="ct-metrics-list" style="margin-top:.5rem;font-size:.88rem;color:var(--ink-2)">' +
          (state.metrics.length ? tr('label.selected') + ' ' + esc(state.metrics.join(', ')) : '') + '</div></div>';
      } else if (kind === 'form') {
        middle = '<div style="background:var(--surface-2);border-radius:12px;padding:1rem"><label class="field">' + tr('label.formsAndQuestionnaires') + '</label>' +
          '<button type="button" class="dashed-add" id="ct-pick-form">' + tr('label.addAForm') + '</button>' +
          '<div id="ct-form-name" style="margin-top:.5rem;font-size:.88rem;color:var(--ink-2)">' +
          (state.formName ? tr('label.form') + ' ' + esc(state.formName) : '') + '</div></div>';
      }
      openModal(dlgHead(existing ? tr('taskAdvanced.edit') : tr('taskAdvanced.newTask', { type: taskType.label }), '', !existing) +
        '<form id="ct-form"><div class="scroll-body" style="display:grid;gap:.95rem">' +
        '<div style="display:flex;align-items:center;gap:.6rem"><span class="ic" style="width:34px;height:34px;border-radius:9px;display:grid;place-items:center;color:#fff;background:' + taskType.col + '">' + ic(taskType.icon) + '</span><b>' + taskType.label + '</b></div>' +
        nameField + middle +
        '<div><label class="field">' + tr('label.tags') + '</label><input class="input" id="ct-tags" placeholder="' + tr('workout.addTags') + '" value="' + esc(state.tags) + '" /></div>' +
        '<div id="ct-note-wrap">' + (state.noteOpen
          ? '<label class="field">' + tr('label.note') + '</label><textarea class="input" id="ct-note" rows="3" placeholder="' + tr('taskAdvanced.addNote') + '">' + esc(state.note) + '</textarea>' +
            '<button type="button" class="dlg-back" id="ct-remove-note">' + tr('taskAdvanced.removeNote') + '</button>'
          : '<button type="button" class="dlg-back" id="ct-add-note">' + tr('label.addNote') + '</button>') + '</div>' +
        '<div class="set-row"><div class="grow"><b>' + tr('task.setReminder') + '</b></div><span data-task-switch="reminder">' + switchHtml(state.reminder) + '</span></div>' +
        '<div><label class="field">' + tr('taskAdvanced.advanced') + '</label>' +
        '<div class="set-row"><div class="grow"><b>' + tr('taskAdvanced.comments') + '</b></div><span data-task-switch="comments">' + switchHtml(state.comments) + '</span></div>' +
        '<div class="set-row"><div class="grow"><b>' + tr('taskAdvanced.reminderIfMissed') + '</b></div><span data-task-switch="missedReminder">' + switchHtml(state.missedReminder) + '</span></div></div>' +
        '</div><div class="dlg-foot"><span class="spacer"></span><button class="btn" type="submit" data-save="stay">' + tr('label.save') + '</button>' +
        '<button class="btn primary" type="submit" data-save="close">' + tr('label.saveAndClose') + '</button></div></form>', true);
      if (!existing) onBack(function () { taskTemplateModal(kind); });
      wireSwitches();
      function captureDraft() {
        var nameInput = document.getElementById('ct-name');
        var noteInput = document.getElementById('ct-note');
        state.name = nameInput ? nameInput.value : state.name;
        state.tags = document.getElementById('ct-tags').value;
        if (noteInput) state.note = noteInput.value;
        document.querySelectorAll('[data-task-switch]').forEach(function (wrap) {
          var toggle = wrap.querySelector('.switch');
          state[wrap.getAttribute('data-task-switch')] = !!(toggle && toggle.classList.contains('on'));
        });
        return state;
      }
      var nameInput = document.getElementById('ct-name');
      nameInput.addEventListener('input', function () {
        document.getElementById('ct-count').textContent = nameInput.value.length + '/90';
      });
      document.querySelectorAll('[data-attach]').forEach(function (button) {
        button.addEventListener('click', function () {
          document.querySelectorAll('[data-attach]').forEach(function (other) { other.classList.remove('on'); });
          button.classList.add('on');
          state.attachment = button.getAttribute('data-attach');
        });
      });
      var addNoteButton = document.getElementById('ct-add-note');
      if (addNoteButton) addNoteButton.addEventListener('click', function () {
        captureDraft();
        state.noteOpen = true;
        customTaskModal(kind, prefillName, editIdx, state);
      });
      var removeNoteButton = document.getElementById('ct-remove-note');
      if (removeNoteButton) removeNoteButton.addEventListener('click', function () {
        captureDraft();
        state.note = '';
        state.noteOpen = false;
        customTaskModal(kind, prefillName, editIdx, state);
      });
      var pickMetricsButton = document.getElementById('ct-pick-metrics');
      if (pickMetricsButton) pickMetricsButton.addEventListener('click', function () {
        captureDraft();
        chooseMetricsModal(state.metrics, function (selectedMetrics) {
          state.metrics = selectedMetrics;
          customTaskModal(kind, prefillName, editIdx, state);
        });
      });
      var pickFormButton = document.getElementById('ct-pick-form');
      if (pickFormButton) pickFormButton.addEventListener('click', function () {
        captureDraft();
        chooseFormModal(function (formName) {
          state.formName = formName;
          customTaskModal(kind, prefillName, editIdx, state);
        });
      });
      document.getElementById('ct-form').addEventListener('submit', function (e) {
        e.preventDefault();
        captureDraft();
        var tags = splitListInput(state.tags);
        tags.forEach(function (tag) { if (LIBRARY_TAGS.indexOf(tag) < 0) LIBRARY_TAGS.push(tag); });
        var record = {
          n: state.name.trim() || prefillName || taskType.label + ' task',
          // The stored value is what the list calls it; the label is only how the
          // reader sees it, and the server sends that label back beside the row.
          type: typeValue || (existing && existing.type) || taskType.label, kind: kind, tags: tags, recent: 'Today',
          attachment: state.attachment, metrics: state.metrics.slice(), formName: state.formName,
          note: state.noteOpen ? state.note.trim() : '',
          reminder: state.reminder, comments: state.comments, missedReminder: state.missedReminder
        };
        if (existing) Object.assign(existing, record);
        else TASKS_LIB.unshift(record);
        closeModal(); S.adminPage = 'tasks'; renderAdmin();
        toast(existing ? tr('taskAdvanced.updated', { name: record.n }) + '.' : tr('label.taskCreated') + ' ' + record.n + '.');
      });
    }
    function seedQuestions(texts) {
      return texts.map(function (text) { return { type: tr('form.longText'), text: text, options: [], required: false }; });
    }
    // Built when it is read, not when the script loads, so a language switch
    // in place gives the words of the language now chosen.
    Object.defineProperty(window, 'FORM_TEMPLATES', { configurable: true, get: function () { return ([
      { n: tr('seedForm.welcomeForm'), badge: '', questions: seedQuestions([tr('label.whatIsYourName'), tr('label.whatIsYourMainGoal'), tr('label.howDidYouHearAboutZfCoaching')]) },
      { n: tr('seedForm.medicalHistory'), badge: tr('label.signature'), questions: seedQuestions([tr('seedForm.parqHeart'), tr('seedForm.parqChestPain'), tr('seedForm.parqBoneJoint'), tr('seedForm.parqMedication')]).concat([{ type: tr('label.signature'), text: tr('seedForm.parqConfirm'), options: [], required: true }]) },
      { n: tr('seedForm.nutritionIntake'), badge: '', questions: seedQuestions([tr('label.howManyMealsDoYouEatPerDay'), tr('label.doYouHaveAnyFoodAllergies'), tr('label.whichFoodsDoYouDislike'), tr('label.howMuchWaterDoYouDrinkDaily')]) },
      { n: tr('seedForm.nutritionCheckin'), badge: '', questions: seedQuestions([tr('label.howWellDidYouFollowTheMealPlanThisWeek'), tr('label.whichMealWasHardestToFollow'), tr('label.anyCravingsOrDigestionIssues')]) }
    ]); } });
    FORM_TEMPLATES.forEach(function (tpl) { tpl.q = tpl.questions.length; });
    var FORMS_LIB = [
      { n: tr('seedForm.welcomeForm'), key: 'welcome', yours: true, resp: 5, upd: tr('label.2dAgo'), archived: false, external: true, note: tr('seedForm.microsoftForms'), questions: FORM_TEMPLATES[0].questions },
      { n: tr('member.initialForm'), key: 'initial', yours: true, resp: 5, upd: tr('label.1dAgo'), archived: false, note: tr('seedForm.filledOnFirstOpen'), questions: INITIAL_FORM_QUESTIONS },
      { n: tr('member.weeklyCheckin'), key: 'weekly', yours: true, resp: 23, upd: tr('label.today'), archived: false, note: tr('label.filledWeeklyNewestSubmissionAndMonthlyComparisonShowOnClients'), questions: WEEKLY_FORM_QUESTIONS },
      { n: tr('seedForm.nutritionCheckin'), yours: true, resp: 8, upd: tr('label.3dAgo'), archived: false, questions: FORM_TEMPLATES[3].questions },
      { n: tr('seedForm.medicalHistory'), yours: true, resp: 4, upd: tr('label.2wAgo'), archived: false, questions: FORM_TEMPLATES[1].questions },
      { n: tr('metric.goalSetting'), yours: true, resp: 6, upd: tr('label.1wAgo'), archived: false, questions: seedQuestions([tr('seedForm.goal12Weeks'), tr('seedForm.whatStoppedYou'), tr('seedForm.howKnowSucceeded')]) },
      { n: tr('seedForm.endOfProgram'), yours: true, resp: 2, upd: tr('label.3wAgo'), archived: true, questions: seedQuestions([tr('seedForm.experience'), tr('seedForm.whatToImprove')]) }
    ];
    FORMS_LIB.forEach(function (f) { f.q = f.questions.length; });
    function chooseFormModal(onPick) {
      var sel = '';
      openModal(dlgHead(tr('chooseForm.title')) +
        '<div class="searchbox" style="flex:none;margin-bottom:.9rem"><span class="mag">' + I.search + '</span><input class="input" id="cf-q" placeholder="' + tr('chooseForm.search') + '" /></div>' +
         '<div class="tabs" style="margin-bottom:.9rem"><button class="on">' + tr('label.yourForms') + FORMS_LIB.filter(function (f) { return !f.archived; }).length + ')</button><button>' + tr('label.allForms') + FORMS_LIB.filter(function (f) { return !f.archived; }).length + ')</button></div>' +
        '<div id="cf-list" style="display:grid;gap:.6rem;max-height:42dvh;overflow-y:auto"></div>' +
        '<div class="dlg-foot"><button type="button" class="dlg-back" id="cf-create">' + tr('chooseForm.createNew') + '</button><span class="spacer"></span>' +
        '<button class="btn" data-close>' + tr('label.cancel') + '</button><button class="btn primary" id="cf-add" disabled>' + tr('label.add') + '</button></div>', true);
      function draw() {
        var q = document.getElementById('cf-q').value.toLowerCase();
        document.getElementById('cf-list').innerHTML = FORMS_LIB.filter(function (f) {
          return !f.archived && (!q || f.n.toLowerCase().indexOf(q) > -1);
        }).map(function (f) {
          var tpl = FORM_TEMPLATES.filter(function (t) { return t.n === f.n; })[0];
          return '<button class="tpl-row' + (sel === f.n ? ' on' : '') + '" data-form="' + esc(f.n) + '">' +
            '<span style="width:18px;height:18px;border-radius:50%;border:2px solid ' + (sel === f.n ? 'var(--ev-blue)' : 'var(--line-2)') + ';display:inline-grid;place-items:center;flex:none">' +
            (sel === f.n ? '<span style="width:9px;height:9px;border-radius:50%;background:var(--ev-blue)"></span>' : '') + '</span>' +
            '<b>' + esc(formNameLabel(f.n)) + '</b>' + (tpl && tpl.badge ? ' <span class="badge-mini">' + tpl.badge + '</span>' : '') +
            '<span class="meta">' + countLabel(f.q, 'question') + '</span></button>';
        }).join('') || '<p style="color:var(--ink-2)">' + tr('chooseForm.noMatch') + '</p>';
        document.querySelectorAll('[data-form]').forEach(function (b) {
          b.addEventListener('click', function () {
            sel = b.getAttribute('data-form');
            document.getElementById('cf-add').disabled = false;
            draw();
          });
        });
      }
      document.getElementById('cf-q').addEventListener('input', draw);
      draw();
      document.getElementById('cf-create').addEventListener('click', function () { createFormModal(); });
      document.getElementById('cf-add').addEventListener('click', function () { if (sel) onPick(sel); });
    }
    function createFormModal() {
      var sel = -1;
      openModal(dlgHead(tr('formModal.addNew')) +
        '<button class="tpl-row" id="af-scratch" style="margin-bottom:1.1rem"><span class="ic" style="width:34px;height:34px;border-radius:9px;display:grid;place-items:center;color:var(--surface);background:var(--ink-2)">' + ic('plus') + '</span>' +
        '<span><b>' + tr('formModal.fromScratch') + '</b><br /><span style="color:var(--ink-2);font-size:.85rem">' + tr('formModal.buildOwn') + '</span></span></button>' +
        '<label class="field">' + tr('formModal.templates') + '</label><div class="form-tpl-strip" id="af-strip">' +
        FORM_TEMPLATES.map(function (t, idx) {
          return '<div class="form-tpl" data-tpl-card="' + idx + '"><b>' + esc(t.n) + '</b>' +
            '<span style="color:var(--ink-2);font-size:.85rem">' + countLabel(t.q, 'question') + '</span>' +
            (t.badge ? '<span class="badge-mini" style="justify-self:start">' + t.badge + '</span>' : '') +
            '<span style="display:flex;gap:.5rem;align-items:center;margin-top:.4rem">' +
            '<button type="button" class="btn sm" data-preview="' + idx + '" title="' + tr('formModal.preview') + '">' + ic('eye') + ' ' + tr('label.preview') + '</button>' +
            '<button type="button" class="btn sm" data-pick="' + idx + '">' + tr('label.select') + '</button></span></div>';
        }).join('') + '</div>' +
        '<div class="dlg-foot"><span class="spacer"></span><button class="btn" data-close>' + tr('label.cancel') + '</button>' +
        '<button class="btn primary" id="af-add" disabled>' + tr('label.add') + '</button></div>', true);
      document.getElementById('af-scratch').addEventListener('click', function () { newFormNameModal(''); });
      document.querySelectorAll('[data-pick]').forEach(function (b) {
        b.addEventListener('click', function () {
          sel = parseInt(b.getAttribute('data-pick'), 10);
          document.querySelectorAll('[data-tpl-card]').forEach(function (c) {
            c.classList.toggle('on', parseInt(c.getAttribute('data-tpl-card'), 10) === sel);
          });
          document.getElementById('af-add').disabled = false;
        });
      });
      document.querySelectorAll('[data-preview]').forEach(function (b) {
        b.addEventListener('click', function () { previewFormModal(FORM_TEMPLATES[parseInt(b.getAttribute('data-preview'), 10)]); });
      });
      document.getElementById('af-add').addEventListener('click', function () {
        var tpl = FORM_TEMPLATES[sel];
        var copy = {
          n: tpl.n, resp: 0, upd: 'Today', archived: false, yours: true,
          questions: tpl.questions.map(function (q) { return { type: q.type, text: q.text, options: (q.options || []).slice(), required: !!q.required, image: q.image || '' }; })
        };
        copy.q = copy.questions.length;
        FORMS_LIB.unshift(copy);
        formBuilderModal(FORMS_LIB.indexOf(copy));
      });
    }
    function newFormNameModal(prefill) {
      openModal(dlgHead(tr('formName.create'), '', true) +
        '<form id="nf-form" style="display:grid;gap:.9rem">' +
        '<div><label class="field">' + tr('formBuilder.formName') + '</label><input class="input" id="nf-name" placeholder="' + tr('formName.namePlaceholder') + '" value="' + esc(prefill) + '" /></div>' +
        '<div class="dlg-foot"><span class="spacer"></span><button class="btn" type="button" data-close>' + tr('label.cancel') + '</button>' +
        '<button class="btn primary" type="submit" id="nf-create" disabled>' + tr('formName.createForm') + '</button></div></form>');
      onBack(createFormModal);
      gateBtn('nf-name', 'nf-create');
      document.getElementById('nf-form').addEventListener('submit', function (e) {
        e.preventDefault();
        var created = { n: document.getElementById('nf-name').value.trim(), q: 0, resp: 0, upd: 'Today', archived: false, yours: true, questions: [] };
        FORMS_LIB.unshift(created);
        formBuilderModal(0);
      });
    }
    function questionCardHtml(question, idx) {
      var input = '';
      if (question.type === 'Welcome screen') input = '<p style="color:var(--ink-2);font-size:.92rem">' + tr('questionCard.openingScreen') + '</p>';
      else if (question.type === 'Choice' || question.type === 'Multiple choice') {
        input = (question.options || []).map(function (option) {
          return '<label class="ev-check-row"><input type="' + (question.type === 'Choice' ? 'radio' : 'checkbox') + '" disabled /> ' + esc(option) + '</label>';
        }).join('');
      } else if (question.type === 'Yes / No') input = '<label class="ev-check-row"><input type="radio" disabled />' + ' ' + tr('label.yes') + '</label><label class="ev-check-row"><input type="radio" disabled />' + ' ' + tr('label.no') + '</label>';
      else if (question.type === 'Signature') input = '<div class="signature-pad" style="display:grid;place-items:center;color:var(--ink-3);font-size:.88rem">' + tr('questionCard.clientSigns') + '</div>';
      else if (question.type === 'Image and text') input = questionImageHtml(question) + '<textarea class="input" rows="3" disabled placeholder="' + tr('questionCard.clientAnswer') + '"></textarea>';
      else if (question.type === 'Long text') input = '<textarea class="input" rows="3" disabled placeholder="' + tr('questionCard.clientAnswer') + '"></textarea>';
      else if (question.type === 'Photo upload') input = '<input class="input" type="file" disabled />';
      else if (question.type === 'Rating') input = '<input class="input" type="number" min="1" max="10" disabled placeholder="1 - 10" />';
      else input = '<input class="input" type="' + (question.type === 'Number' ? 'number' : question.type === 'Date' ? 'date' : 'text') + '" disabled placeholder="' + tr('questionCard.clientAnswer') + '" />';
      return '<div class="form-card"><div class="form-card-head"><span class="badge blue">' + (idx + 1) + '</span>' +
        '<strong>' + esc(question.text) + (question.required ? ' *' : '') + '</strong>' +
        '<span class="badge grey">' + esc(question.type) + '</span></div>' + input + '</div>';
    }
    function previewFormModal(form) {
      var questions = form.questions || [];
      openModal(dlgHead(form.n, countLabel(questions.length, 'question') + ' ' + tr('label.shownToTheClientAsCards'), true) +
        '<div class="scroll-body" style="display:grid;gap:.8rem">' +
        (form.external ? '<div class="form-card"><strong>' + tr('previewForm.external') + '</strong><p style="color:var(--ink-2);font-size:.9rem;margin-top:.35rem">' + (welcomeFormUrl() ? tr('previewForm.opensFrom') + ' ' + esc(welcomeFormUrl()) : tr('previewForm.noLink')) + '</p></div>' : '') +
        (questions.length ? questions.map(questionCardHtml).join('') : '<p style="color:var(--ink-2)">' + tr('formBuilder.noQuestions') + '</p>') +
        '</div><div class="dlg-foot"><span class="spacer"></span><button class="btn" data-close>' + tr('label.close') + '</button></div>', true);
      onBack(createFormModal);
    }
    function formBuilderModal(formIdx) {
      var form = FORMS_LIB[formIdx]; if (!form) return;
      if (!form.questions) form.questions = [];
      var previewing = false;
      function draw() {
        openModal(dlgHead(tr('formBuilder.editTitle') + ' ' + esc(form.n), countLabel(form.questions.length, 'question') + ' ' + tr('label.asCards'), true) +
        '<div class="scroll-body" style="display:grid;gap:.8rem" id="fb-body"></div>' +
        '<div class="dlg-foot"><button type="button" class="btn" id="fb-preview">' + (previewing ? tr('formBuilder.backToEditing') : tr('formBuilder.preview')) + '</button>' +
        '<span class="spacer"></span><button class="btn" data-close>' + tr('label.cancel') + '</button>' +
        '<button class="btn primary" id="fb-save">' + tr('formBuilder.save') + '</button></div>', true);
        var body = document.getElementById('fb-body');
        if (previewing) {
          body.innerHTML = form.questions.length ? form.questions.map(questionCardHtml).join('')
            : '<p style="color:var(--ink-2)">' + tr('formBuilder.noQuestions') + '</p>';
        } else {
          body.innerHTML =
            '<div class="form-card"><div class="grid c2" style="gap:.85rem">' +
            '<div><label class="field">' + tr('formBuilder.formName') + '</label><input class="input" id="fb-form-name" value="' + esc(form.n) + '" /></div>' +
            '<div><label class="field">' + tr('label.note') + '</label><input class="input" id="fb-form-note" value="' + esc(form.note || '') + '" placeholder="' + tr('formBuilder.whereUsed') + '" /></div></div>' +
            '<label style="display:flex;gap:.45rem;align-items:center;font-size:.86rem;margin-top:.65rem;cursor:pointer">' +
            '<input type="checkbox" id="fb-form-yours"' + (form.yours || form.key ? ' checked' : '') + ' /> ' + tr('formBuilder.showInYourForms') + '</label></div>' +
            (form.external ? '<div class="form-card"><strong>' + tr('settings.welcomeFormLink') + '</strong><p style="color:var(--ink-2);font-size:.9rem;margin:.35rem 0">' + tr('formBuilder.linkHint') + '</p><input class="input" value="' + esc(welcomeFormUrl()) + '" readonly placeholder="' + tr('formBuilder.noLink') + '" /></div>' : '') +
            form.questions.map(function (question, idx) {
              return '<div class="form-card"><div class="form-card-head"><span class="badge blue">' + (idx + 1) + '</span>' +
                '<select class="input" data-fb-type="' + idx + '" style="max-width:190px">' +
                FORM_QUESTION_TYPES.map(function (type) { return '<option' + (question.type === type ? ' selected' : '') + '>' + formTypeLabel(type) + '</option>'; }).join('') +
                '</select><span style="flex:1"></span>' +
                '<button type="button" class="btn ghost sm" data-fb-up="' + idx + '" aria-label="' + tr('formBuilder.moveUp') + '">↑</button>' +
                '<button type="button" class="btn ghost sm" data-fb-down="' + idx + '" aria-label="' + tr('formBuilder.moveDown') + '">↓</button>' +
                '<button type="button" class="btn ghost sm" data-fb-delete="' + idx + '" aria-label="' + tr('formBuilder.deleteQuestion') + '">×</button></div>' +
                '<input class="input" data-fb-text="' + idx + '" value="' + esc(question.text) + '" placeholder="' + tr('formBuilder.questionText') + '" style="margin-top:.55rem" />' +
                ((question.type === 'Choice' || question.type === tr('form.multipleChoice'))
                  ? '<input class="input" data-fb-options="' + idx + '" value="' + esc((question.options || []).join(', ')) + '" placeholder="' + tr('formBuilder.optionsHint') + '" style="margin-top:.5rem" />' : '') +
                (question.type === 'Signature'
                  ? '<p style="color:var(--ink-2);font-size:.86rem;margin-top:.5rem">' + tr('formBuilder.signatureHint') + '</p>' : '') +
                (question.type === tr('form.imageAndText')
                  ? '<div style="display:grid;gap:.5rem;margin-top:.55rem">' + questionImageHtml(question) +
                    '<input class="input" data-fb-image-url="' + idx + '" value="' + esc(question.image && question.image.indexOf('data:') !== 0 ? question.image : '') + '" placeholder="' + tr('formBuilder.imageLink') + '" />' +
                    '<label style="display:flex;gap:.5rem;align-items:center;font-size:.86rem">' + tr('formBuilder.orUpload') + ' <input type="file" accept="image/*" data-fb-image-file="' + idx + '" /></label>' +
                    (question.image ? '<button type="button" class="btn ghost sm" data-fb-image-remove="' + idx + '" style="justify-self:start">' + tr('formBuilder.removeImage') + '</button>' : '') + '</div>' : '') +
                '<label style="display:flex;gap:.45rem;align-items:center;font-size:.86rem;margin-top:.55rem;cursor:pointer">' +
                '<input type="checkbox" data-fb-required="' + idx + '"' + (question.required ? ' checked' : '') + ' /> ' + tr('label.required') + '</label></div>';
            }).join('') +
            '<div style="display:flex;gap:.5rem;flex-wrap:wrap"><select class="input" id="fb-new-type" style="max-width:220px">' +
            FORM_QUESTION_TYPES.map(function (type) { return '<option>' + formTypeLabel(type) + '</option>'; }).join('') +
            '</select><button type="button" class="btn" id="fb-add">' + tr('label.addQuestionPlus') + '</button></div>';
          body.querySelectorAll('[data-fb-type]').forEach(function (sel) {
            sel.addEventListener('change', function () {
              collect();
              form.questions[parseInt(sel.getAttribute('data-fb-type'), 10)].type = sel.value;
              draw();
            });
          });
          body.querySelectorAll('[data-fb-up]').forEach(function (b) {
            b.addEventListener('click', function () {
              collect();
              var idx = parseInt(b.getAttribute('data-fb-up'), 10);
              if (idx > 0) { var tmp = form.questions[idx - 1]; form.questions[idx - 1] = form.questions[idx]; form.questions[idx] = tmp; }
              draw();
            });
          });
          body.querySelectorAll('[data-fb-down]').forEach(function (b) {
            b.addEventListener('click', function () {
              collect();
              var idx = parseInt(b.getAttribute('data-fb-down'), 10);
              if (idx < form.questions.length - 1) { var tmp = form.questions[idx + 1]; form.questions[idx + 1] = form.questions[idx]; form.questions[idx] = tmp; }
              draw();
            });
          });
          body.querySelectorAll('[data-fb-delete]').forEach(function (b) {
            b.addEventListener('click', function () {
              collect();
              form.questions.splice(parseInt(b.getAttribute('data-fb-delete'), 10), 1);
              draw();
            });
          });
          body.querySelectorAll('[data-fb-image-file]').forEach(function (fileInput) {
            fileInput.addEventListener('change', function () {
              var file = fileInput.files && fileInput.files[0];
              if (!file) return;
              collect();
              var questionIdx = parseInt(fileInput.getAttribute('data-fb-image-file'), 10);
              var reader = new FileReader();
              reader.onload = function () { form.questions[questionIdx].image = String(reader.result); draw(); };
              reader.onerror = function () { toast(tr('formBuilder.imageUnreadable')); };
              reader.readAsDataURL(file);
            });
          });
          body.querySelectorAll('[data-fb-image-remove]').forEach(function (b) {
            b.addEventListener('click', function () {
              collect();
              form.questions[parseInt(b.getAttribute('data-fb-image-remove'), 10)].image = '';
              draw();
            });
          });
          var addBtn = document.getElementById('fb-add');
          if (addBtn) addBtn.addEventListener('click', function () {
            collect();
            form.questions.push({ type: document.getElementById('fb-new-type').value, text: '', options: ['Option 1', 'Option 2'], required: false, image: '' });
            draw();
          });
        }
        document.getElementById('fb-preview').addEventListener('click', function () {
          if (!previewing) collect();
          previewing = !previewing;
          draw();
        });
        document.getElementById('fb-save').addEventListener('click', function () {
          if (!previewing) collect();
          form.q = form.questions.length;
          form.upd = 'Today';
          closeModal(); S.adminPage = 'forms'; renderAdmin();
          persistLocalChange();
          toast(tr('formBuilder.saved', { name: form.n }) + ' (' + countLabel(form.q, 'question') + ')');
        });
        bindActions();
      }
      function collect() {
        var formNameInput = document.getElementById('fb-form-name');
        if (formNameInput && formNameInput.value.trim()) form.n = formNameInput.value.trim();
        var formNoteInput = document.getElementById('fb-form-note');
        if (formNoteInput) form.note = formNoteInput.value.trim();
        var formYoursInput = document.getElementById('fb-form-yours');
        if (formYoursInput) form.yours = formYoursInput.checked;
        document.querySelectorAll('[data-fb-text]').forEach(function (input) {
          form.questions[parseInt(input.getAttribute('data-fb-text'), 10)].text = input.value;
        });
        document.querySelectorAll('[data-fb-options]').forEach(function (input) {
          form.questions[parseInt(input.getAttribute('data-fb-options'), 10)].options =
            input.value.split(',').map(function (s) { return s.trim(); }).filter(Boolean);
        });
        document.querySelectorAll('[data-fb-image-url]').forEach(function (input) {
          var question = form.questions[parseInt(input.getAttribute('data-fb-image-url'), 10)];
          if (input.value.trim()) question.image = input.value.trim();
          else if (question.image && question.image.indexOf('data:') !== 0) question.image = '';
        });
        document.querySelectorAll('[data-fb-required]').forEach(function (box) {
          form.questions[parseInt(box.getAttribute('data-fb-required'), 10)].required = box.checked;
        });
      }
      draw();
    }
    function createMealPlanModal(editIdx) {
      var existing = editIdx == null ? null : MEALPLANS[editIdx];
      var coverName = existing ? existing.coverName || '' : '';
      openModal(dlgHead(existing ? tr('mealPlan.edit') : tr('mealPlan.create')) +
        '<form id="cmp-form"><div class="grid c2" style="gap:1.4rem;align-items:start">' +
        '<div><label class="field">' + tr('mealPlan.coverImage') + '</label>' + uploadBoxHtml(coverName || tr('mealPlan.uploadImage')) + '</div>' +
        '<div style="display:grid;gap:.9rem">' +
        '<div><label class="field">' + tr('mealPlan.name') + ' ' + '<span class="char-count" id="cmp-count">' + (existing ? existing.n.length : 0) + '/90</span></label>' +
        '<input class="input" id="cmp-name" maxlength="90" placeholder="' + tr('mealPlan.namePlaceholder') + '" value="' + (existing ? esc(existing.n) : '') + '" /></div>' +
        '<div><label class="field">' + tr('label.description') + '</label><textarea class="input" id="cmp-desc" rows="3" placeholder="' + tr('mealPlan.forWhom') + '">' + (existing ? esc(existing.desc) : '') + '</textarea></div>' +
        '<div class="grid c2" style="gap:.85rem"><div><label class="field">' + tr('mealPlan.weeks') + '</label><input class="input" id="cmp-weeks" type="number" min="1" max="52" value="' + (existing ? existing.weeks || 1 : 1) + '" /></div>' +
        '<div><label class="field">' + tr('mealPlan.caloriesPerDay') + '</label><input class="input" id="cmp-kcal" type="number" min="0" value="' + (existing ? existing.kcal : 2200) + '" /></div></div>' +
        '<div class="grid c3" style="gap:.85rem">' +
        '<div><label class="field">' + tr('recipe.proteinG') + '</label><input class="input" id="cmp-p" type="number" min="0" value="' + (existing ? existing.p : 160) + '" /></div>' +
        '<div><label class="field">' + tr('recipe.carbsG') + '</label><input class="input" id="cmp-c" type="number" min="0" value="' + (existing ? existing.c : 240) + '" /></div>' +
        '<div><label class="field">' + tr('recipe.fatG') + '</label><input class="input" id="cmp-f" type="number" min="0" value="' + (existing ? existing.f : 70) + '" /></div></div>' +
        '<div><label class="field">' + tr('mealPlan.dietTags') + '</label><div class="chip-row">' +
        DIET_TAGS.map(function (tag) {
          var checked = existing && (existing.tags || []).indexOf(tag) > -1;
          return '<label class="chip" style="cursor:pointer"><input type="checkbox" data-cmp-tag="' + esc(tag) + '"' + (checked ? ' checked' : '') + ' style="margin-right:.35rem" />' + esc(dietTagLabel(tag)) + '</label>';
        }).join('') + '</div></div>' +
        ownerShareHtml(existing ? existing.owner : '', existing ? existing.share : '') + '</div></div>' +
        '<div class="dlg-foot"><span class="spacer"></span><button class="btn" type="button" data-close>' + tr('label.cancel') + '</button>' +
        '<button class="btn primary" type="submit" id="cmp-create" disabled>' + (existing ? tr('common.saveChanges') : tr('label.create')) + '</button></div></form>', true);
      wireUpload(function (fileName) { coverName = fileName; });
      gateBtn('cmp-name', 'cmp-create');
      document.getElementById('cmp-name').addEventListener('input', function () {
        document.getElementById('cmp-count').textContent = this.value.length + '/90';
      });
      document.getElementById('cmp-form').addEventListener('submit', function (e) {
        e.preventDefault();
        var ownerValue = document.getElementById('owner-share-owner').value.replace(' (You)', '');
        var record = {
          n: document.getElementById('cmp-name').value.trim(),
          desc: document.getElementById('cmp-desc').value.trim() || tr('mealPlan.newPlan'),
          weeks: parseInt(document.getElementById('cmp-weeks').value, 10) || 1,
          kcal: parseInt(document.getElementById('cmp-kcal').value, 10) || 0,
          p: parseInt(document.getElementById('cmp-p').value, 10) || 0,
          c: parseInt(document.getElementById('cmp-c').value, 10) || 0,
          f: parseInt(document.getElementById('cmp-f').value, 10) || 0,
          tags: Array.prototype.map.call(document.querySelectorAll('[data-cmp-tag]:checked'), function (box) { return box.getAttribute('data-cmp-tag'); }),
          owner: ownerValue,
          share: document.getElementById('owner-share-share').value,
          coverName: coverName
        };
        if (existing) {
          var oldName = existing.n;
          Object.assign(existing, record);
          if (oldName !== record.n) USERS.forEach(function (member) {
            if (member.ld && member.ld.plan === oldName) member.ld.plan = record.n;
          });
        } else MEALPLANS.unshift(Object.assign({ members: 0, meals: [] }, record));
        closeModal();
        if (!existing) S.adminPage = 'mealplans';
        renderAdmin();
        toast(existing ? tr('mealPlan.updated', { name: record.n }) + '.' : tr('label.mealPlanDraftCreated'));
      });
    }
    function createRecipeModal(editIdx) {
      var existing = editIdx == null ? null : RECIPES[editIdx];
      var picked = [];
      var unmatchedIngredients = [];
      if (existing) {
        (existing.ingredients || []).forEach(function (ingredientLine) {
          var match = String(ingredientLine).match(/^(.*?)\s+(\d+(?:\.\d+)?)g$/i);
          var ingredientName = match ? match[1].trim() : String(ingredientLine).trim();
          var ingredient = INGREDIENTS.filter(function (candidate) {
            return candidate.n.toLowerCase() === ingredientName.toLowerCase();
          })[0];
          if (ingredient) picked.push({ ing: ingredient, grams: match ? parseFloat(match[2]) : 100 });
          else unmatchedIngredients.push(String(ingredientLine));
        });
      }
      var manualNutrition = existing && !picked.length;
      function totals() {
        if (manualNutrition) {
          var kcalInput = document.getElementById('cr-manual-kcal');
          if (!kcalInput) return { kcal: existing.kcal, p: existing.p, c: existing.c, f: existing.f };
          return {
            kcal: parseFloat(kcalInput.value) || 0,
            p: parseFloat(document.getElementById('cr-manual-p').value) || 0,
            c: parseFloat(document.getElementById('cr-manual-c').value) || 0,
            f: parseFloat(document.getElementById('cr-manual-f').value) || 0
          };
        }
        return picked.reduce(function (sum, row) {
          var factor = row.grams / 100;
          sum.kcal += row.ing.kcal * factor; sum.p += row.ing.p * factor;
          sum.c += row.ing.c * factor; sum.f += row.ing.f * factor;
          return sum;
        }, { kcal: 0, p: 0, c: 0, f: 0 });
      }
      var categoryOptions = RECIPE_CATEGORIES.slice();
      RECIPES.forEach(function (recipe) {
        if (recipe.cat && categoryOptions.indexOf(recipe.cat) < 0) categoryOptions.push(recipe.cat);
      });
      openModal(dlgHead(existing ? tr('recipe.edit') : tr('recipe.create')) +
        '<form id="cr-form" style="display:grid;gap:.9rem">' +
        '<div><label class="field">' + tr('recipe.nameLabel') + '</label><input class="input" id="cr-name" placeholder="' + tr('recipe.namePlaceholder') + '" value="' + (existing ? esc(existing.n) : '') + '" /></div>' +
        '<div class="grid c2" style="gap:.85rem"><div><label class="field">' + tr('label.category') + '</label><select class="input" id="cr-cat">' +
          optionListLabelledHtml(categoryOptions, existing ? existing.cat : 'Breakfast', recipeCatLabel) + '</select></div>' +
        '<div><label class="field">' + tr('recipe.timeMinutes') + '</label><input class="input" id="cr-min" type="number" min="1" value="' + (existing ? existing.min : 15) + '" /></div></div>' +
        '<div><label class="field">' + tr('label.source') + '</label><select class="input" id="cr-source">' +
          optionListLabelledHtml(['Yours', 'Database'], existing ? existing.source || 'Yours' : 'Yours', sourceLabel) + '</select></div>' +
        '<div><label class="field">' + tr('recipe.dietType') + '</label><div class="chip-row">' +
        DIET_TAGS.map(function (tag) {
          var checked = existing && (existing.dietTags || []).indexOf(tag) > -1;
          return '<label class="chip" style="cursor:pointer"><input type="checkbox" data-cr-tag="' + esc(tag) + '"' + (checked ? ' checked' : '') + ' style="margin-right:.35rem" />' + esc(dietTagLabel(tag)) + '</label>';
        }).join('') + '</div></div>' +
        '<div><label class="field">' + tr('nav.ingredients') + '</label><div id="cr-rows" style="display:grid;gap:.45rem"></div>' +
        (unmatchedIngredients.length ? '<div style="margin-top:.6rem"><label class="field">' + tr('recipe.otherLines') + '</label>' +
          '<textarea class="input" id="cr-unmatched" rows="3">' + esc(unmatchedIngredients.join('\n')) + '</textarea></div>' : '') +
        '<div style="display:flex;gap:.5rem;margin-top:.55rem;flex-wrap:wrap">' +
        '<select class="input" id="cr-ing-pick" style="flex:1;min-width:200px">' +
        '<optgroup label="' + tr('recipe.yourIngredients') + '">' + INGREDIENTS.map(function (g, i) { return g.source === 'Database' ? '' : '<option value="' + i + '">' + esc(g.n) + '</option>'; }).join('') + '</optgroup>' +
        '<optgroup label="' + tr('recipe.databaseIngredients') + '">' + INGREDIENTS.map(function (g, i) { return g.source === 'Database' ? '<option value="' + i + '">' + esc(g.n) + '</option>' : ''; }).join('') + '</optgroup>' +
        '</select><input class="input" id="cr-grams" type="number" min="1" value="100" style="width:110px" aria-label="' + tr('label.grams') + '" />' +
        '<button type="button" class="btn sm" id="cr-add-ing">' + tr('recipe.addIngredient') + '</button></div></div>' +
        '<div id="cr-manual-wrap"></div>' +
        '<div id="cr-totals" class="kv"><span>' + tr('recipe.nutritionTotals') + '</span><b>0 ' + tr('label.kcal') + '</b></div>' +
        '<div><label class="field">' + tr('label.instructions') + '</label><textarea class="input" id="cr-instructions" rows="3" placeholder="' + tr('recipe.howMade') + '">' + (existing ? esc(existing.instructions || '') : '') + '</textarea></div>' +
        '<div class="dlg-foot"><span class="spacer"></span><button class="btn" type="button" data-close>' + tr('label.cancel') + '</button>' +
        '<button class="btn primary" type="submit" id="cr-create" disabled>' + (existing ? tr('common.saveChanges') : tr('label.create')) + '</button></div></form>', true);
      gateBtn('cr-name', 'cr-create');
      function drawManualNutrition() {
        var wrap = document.getElementById('cr-manual-wrap');
        if (!manualNutrition) { wrap.innerHTML = ''; return; }
        var current = totals();
        wrap.innerHTML = '<label class="field">' + tr('recipe.nutritionManual') + '</label>' +
          '<div class="grid c4" style="gap:.7rem">' +
          '<div><label class="field">' + tr('label.calories') + '</label><input class="input" id="cr-manual-kcal" type="number" min="0" value="' + Math.round(current.kcal) + '" /></div>' +
          '<div><label class="field">' + tr('recipe.proteinG') + '</label><input class="input" id="cr-manual-p" type="number" min="0" value="' + Math.round(current.p) + '" /></div>' +
          '<div><label class="field">' + tr('recipe.carbsG') + '</label><input class="input" id="cr-manual-c" type="number" min="0" value="' + Math.round(current.c) + '" /></div>' +
          '<div><label class="field">' + tr('recipe.fatG') + '</label><input class="input" id="cr-manual-f" type="number" min="0" value="' + Math.round(current.f) + '" /></div></div>';
        wrap.querySelectorAll('input').forEach(function (input) { input.addEventListener('input', drawTotals); });
      }
      function drawTotals() {
        var sum = totals();
        document.getElementById('cr-totals').innerHTML = '<span>' + tr('recipe.nutritionTotals') + (manualNutrition ? ' ' + tr('label.manual') : ' ' + tr('label.auto')) + '</span><b>' + Math.round(sum.kcal) +
          ' ' + tr('label.kcal') + ' · ' + tr('label.protein') + ' ' + Math.round(sum.p) + tr('label.gram') +
          ' · ' + tr('label.carbs') + ' ' + Math.round(sum.c) + tr('label.gram') +
          ' · ' + tr('label.fat') + ' ' + Math.round(sum.f) + tr('label.gram') + '</b>';
      }
      function drawRows() {
        document.getElementById('cr-rows').innerHTML = picked.length ? picked.map(function (row, idx) {
          return '<div class="kv"><span>' + esc(row.ing.n) + '</span><span>' +
            '<input class="input" type="number" min="1" value="' + row.grams + '" data-cr-grams="' + idx + '" style="width:86px;display:inline-block" aria-label="Grams for ' + esc(row.ing.n) + '" /> g ' +
            '<b>' + Math.round(row.ing.kcal * row.grams / 100) + ' kcal</b> ' +
            '<button type="button" class="btn ghost sm" data-cr-remove="' + idx + '" aria-label="' + tr('recipe.removeIngredient') + '">×</button></span></div>';
        }).join('') : '<p style="color:var(--ink-3);font-size:.86rem">' + tr('recipe.noMatchedIngredients') + '</p>';
        drawManualNutrition();
        drawTotals();
        document.querySelectorAll('[data-cr-remove]').forEach(function (button) {
          button.addEventListener('click', function () {
            picked.splice(parseInt(button.getAttribute('data-cr-remove'), 10), 1);
            if (existing && !picked.length) manualNutrition = true;
            drawRows();
          });
        });
        document.querySelectorAll('[data-cr-grams]').forEach(function (input) {
          input.addEventListener('input', function () {
            var row = picked[parseInt(input.getAttribute('data-cr-grams'), 10)];
            row.grams = Math.max(1, parseFloat(input.value) || 1);
            drawTotals();
          });
        });
      }
      drawRows();
      document.getElementById('cr-add-ing').addEventListener('click', function () {
        var ingredient = INGREDIENTS[parseInt(document.getElementById('cr-ing-pick').value, 10)];
        var grams = Math.max(1, parseFloat(document.getElementById('cr-grams').value) || 100);
        if (ingredient) {
          picked.push({ ing: ingredient, grams: grams });
          manualNutrition = false;
          drawRows();
        }
      });
      document.getElementById('cr-form').addEventListener('submit', function (e) {
        e.preventDefault();
        var sum = totals();
        var unmatchedInput = document.getElementById('cr-unmatched');
        var ingredientLines = picked.map(function (row) { return row.ing.n + ' ' + row.grams + 'g'; })
          .concat(unmatchedInput ? splitListInput(unmatchedInput.value) : []);
        var record = {
          n: document.getElementById('cr-name').value.trim(),
          cat: document.getElementById('cr-cat').value,
          kcal: Math.round(sum.kcal), p: Math.round(sum.p), c: Math.round(sum.c), f: Math.round(sum.f),
          min: parseInt(document.getElementById('cr-min').value, 10) || 15,
          source: document.getElementById('cr-source').value,
          dietTags: Array.prototype.map.call(document.querySelectorAll('[data-cr-tag]:checked'), function (box) { return box.getAttribute('data-cr-tag'); }),
          ingredients: ingredientLines,
          instructions: document.getElementById('cr-instructions').value.trim()
        };
        if (existing) {
          var oldName = existing.n;
          Object.assign(existing, record);
          if (oldName !== record.n) {
            RECIPE_BOOKS.forEach(function (book) {
              book.recipeNames = (book.recipeNames || []).map(function (name) { return name === oldName ? record.n : name; });
            });
            MEALPLANS.forEach(function (plan) {
              (plan.meals || []).forEach(function (meal) { if (meal[1] === oldName) meal[1] = record.n; });
            });
          }
        } else RECIPES.unshift(Object.assign({ col: '#64748b' }, record));
        closeModal(); S.adminPage = 'recipes'; renderAdmin();
        toast(existing ? tr('recipe.updated', { name: record.n }) + '.' : tr('label.recipeCreated'));
      });
    }

    // Built when it is read, not when the script loads, so a language switch
    // in place gives the words of the language now chosen.
    Object.defineProperty(window, 'OTHER_NUTRIENTS', { configurable: true, get: function () { return ([
      [tr('label.fiber'), 'g'], [tr('label.sugar'), 'g'], [tr('label.cholesterol'), 'mg'], [tr('label.satFat'), 'g'], [tr('label.calcium'), 'mg'],
      [tr('label.iron'), 'mg'], [tr('label.sodium'), 'mg'], [tr('label.magnesium'), 'mg']
    ]); } });
    // Built when it is read, not when the script loads, so a language switch
    // in place gives the words of the language now chosen.
    Object.defineProperty(window, 'MORE_NUTRIENTS', { configurable: true, get: function () { return ([
      [tr('label.potassium'), 'mg'], [tr('label.selenium'), 'mcg'], [tr('nutrient.transFat'), 'g'], [tr('label.vitaminA'), 'mcg'],
      [tr('nutrient.vitaminB1'), 'mg'], [tr('nutrient.vitaminB2'), 'mg'], [tr('nutrient.vitaminB3'), 'mg'], [tr('nutrient.vitaminB5'), 'mg'],
      [tr('nutrient.vitaminB6'), 'mg'], [tr('nutrient.vitaminB7'), 'mcg'], [tr('nutrient.vitaminB9'), 'mcg'], [tr('nutrient.vitaminB12'), 'mcg'],
      [tr('nutrient.vitaminC'), 'mg'], [tr('nutrient.vitaminD'), 'mcg'], [tr('nutrient.vitaminE'), 'mg'], [tr('nutrient.vitaminK'), 'mcg'], [tr('label.zinc'), 'mg']
    ]); } });
    function createIngredientModal(editIdx) {
      var existing = editIdx == null ? null : INGREDIENTS[editIdx];
      openModal(
        '<form id="ci-form"><div class="scroll-body" style="display:grid;gap:.9rem">' +
        '<input class="input" id="ci-name" placeholder="' + tr('ingredient.addName') + '" style="font-size:1.05rem;font-weight:650" value="' + (existing ? esc(existing.n) : '') + '" />' +
        '<div><label class="field">' + tr('label.category') + '</label><input class="input" id="ci-cat" placeholder="' + tr('ingredient.namePlaceholder') + '" value="' + (existing ? esc(existing.category || '') : '') + '" /></div>' +
        '<div><label class="field">' + tr('ingredient.defaultUnit') + '</label><input class="input" id="ci-unit" placeholder="' + tr('ingredient.unitPlaceholder') + '" value="' + (existing ? esc(existing.unit || '') : '') + '" /></div>' +
        '<div><label class="field">' + tr('label.tags') + '</label>' +
        '<div id="ci-tag-pool" style="display:flex;flex-wrap:wrap;gap:.4rem;margin-bottom:.45rem">' +
        ingredientTagPool().map(function (tag) {
          var on = existing && (existing.tags || []).indexOf(tag) > -1;
          return '<button type="button" class="chip' + (on ? ' on' : '') + '" data-ingtag="' + esc(tag) + '">' + esc(dietTagLabel(tag)) + '</button>';
        }).join('') + '</div>' +
        '<input class="input" id="ci-tags" placeholder="' + tr('ingredient.ownUnit') + '" value="' + (existing ? esc((existing.tags || []).join(', ')) : '') + '" />' +
        '<p style="font-size:.8rem;color:var(--ink-3);margin-top:.3rem">' + tr('ingredient.chipHint') + '</p></div>' +
        '<div id="ci-nutri"><button type="button" class="btn" id="ci-view-nutri" style="color:var(--ev-blue);border-color:var(--ev-blue)">' + tr('ingredient.viewNutrition') + '</button></div>' +
        '</div><div class="dlg-foot"><button type="button" class="dlg-back" id="ci-multiple">' + tr('label.addMultiple') + '</button><span class="spacer"></span>' +
        '<button class="btn" type="button" data-close>' + tr('label.cancel') + '</button>' +
        '<button class="btn primary" type="submit" id="ci-add" disabled>' + (existing ? tr('common.saveChanges') : tr('label.add')) + '</button></div></form>', true);
      gateBtn('ci-name', 'ci-add');
      // A chip adds or removes its tag in the field, so the two stay in step.
      document.querySelectorAll('[data-ingtag]').forEach(function (chip) {
        chip.addEventListener('click', function () {
          var input = document.getElementById('ci-tags');
          var tag = chip.getAttribute('data-ingtag');
          var tags = splitListInput(input.value);
          var at = tags.indexOf(tag);
          if (at > -1) { tags.splice(at, 1); chip.classList.remove('on'); }
          else { tags.push(tag); chip.classList.add('on'); }
          input.value = tags.join(', ');
        });
      });
      document.getElementById('ci-multiple').addEventListener('click', createIngredientsMultipleModal);
      document.getElementById('ci-view-nutri').addEventListener('click', function () {
        document.getElementById('ci-nutri').innerHTML =
          '<h3 style="font-size:1rem;margin-bottom:.6rem">' + tr('ingredient.nutritionInfo') + '</h3>' +
          '<div class="tabs" style="margin-bottom:.9rem"><button type="button" class="on" data-ntab="macro">' + tr('label.macronutrients') + '</button>' +
          '<button type="button" data-ntab="other">' + tr('ingredient.otherNutrients') + '</button></div>' +
          '<div id="ci-macro"><div><label class="field">' + tr('ingredient.amountPer') + '</label><input class="input" id="ci-amount" value="' + esc(existing ? existing.amount || '100 g' : '100 g') + '" style="margin-bottom:.8rem" /></div>' +
          '<div class="nutri-grid">' +
          [[tr('label.protein'), 'g', 'ci-p', existing ? existing.p : ''], [tr('label.carbs'), 'g', 'ci-c', existing ? existing.c : ''], [tr('label.fat'), 'g', 'ci-f', existing ? existing.f : ''], [tr('label.calories'), 'cal', 'ci-kcal', existing ? existing.kcal : '']].map(function (f) {
            return '<div><label class="field">' + f[0] + ' (' + f[1] + ')</label><input class="input" id="' + f[2] + '" type="number" min="0" step="any" value="' + f[3] + '" /></div>';
          }).join('') + '</div></div>' +
          '<div id="ci-other" style="display:none"><div class="nutri-grid">' +
          OTHER_NUTRIENTS.map(function (f) {
            var nutrientValue = existing && existing.nutrients ? existing.nutrients[f[0]] : '';
            return '<div><label class="field">' + f[0] + ' (' + f[1] + ')</label><input class="input" type="number" min="0" step="any" data-nutrient="' + esc(f[0]) + '" value="' + (nutrientValue == null ? '' : nutrientValue) + '" /></div>';
          }).join('') + '</div>' +
          '<button type="button" class="dlg-back" id="ci-more" style="margin-top:.7rem">' + tr('ingredient.moreNutrients') + '</button>' +
          '<div id="ci-more-list" style="display:none;margin-top:.7rem"><div class="nutri-grid">' +
          MORE_NUTRIENTS.map(function (f) {
            var nutrientValue = existing && existing.nutrients ? existing.nutrients[f[0]] : '';
            return '<div><label class="field">' + f[0] + ' (' + f[1] + ')</label><input class="input" type="number" min="0" step="any" data-nutrient="' + esc(f[0]) + '" value="' + (nutrientValue == null ? '' : nutrientValue) + '" /></div>';
          }).join('') + '</div></div></div>';
        document.querySelectorAll('[data-ntab]').forEach(function (b) {
          b.addEventListener('click', function () {
            document.querySelectorAll('[data-ntab]').forEach(function (x) { x.classList.remove('on'); });
            b.classList.add('on');
            var macro = b.getAttribute('data-ntab') === 'macro';
            document.getElementById('ci-macro').style.display = macro ? '' : 'none';
            document.getElementById('ci-other').style.display = macro ? 'none' : '';
          });
        });
        document.getElementById('ci-more').addEventListener('click', function () {
          document.getElementById('ci-more-list').style.display = '';
          this.style.display = 'none';
        });
      });
      document.getElementById('ci-form').addEventListener('submit', function (e) {
        e.preventDefault();
        function num(id) { var el = document.getElementById(id); return el ? parseFloat(el.value) || 0 : 0; }
        var tags = document.getElementById('ci-tags').value.split(',').map(function (tag) { return tag.trim(); }).filter(Boolean);
        tags.forEach(function (tag) { if (LIBRARY_TAGS.indexOf(tag) < 0) LIBRARY_TAGS.push(tag); });
        var nutrients = existing && existing.nutrients ? Object.assign({}, existing.nutrients) : {};
        document.querySelectorAll('[data-nutrient]').forEach(function (input) {
          if (input.value === '') delete nutrients[input.getAttribute('data-nutrient')];
          else nutrients[input.getAttribute('data-nutrient')] = parseFloat(input.value) || 0;
        });
        var record = {
          n: document.getElementById('ci-name').value.trim(),
          category: document.getElementById('ci-cat').value.trim(),
          unit: document.getElementById('ci-unit').value.trim(),
          amount: document.getElementById('ci-amount') ? document.getElementById('ci-amount').value.trim() : (existing ? existing.amount || tr('label.100G') : tr('label.100G')),
          kcal: existing && !document.getElementById('ci-kcal') ? existing.kcal : Math.round(num('ci-kcal')),
          p: existing && !document.getElementById('ci-p') ? existing.p : num('ci-p'),
          c: existing && !document.getElementById('ci-c') ? existing.c : num('ci-c'),
          f: existing && !document.getElementById('ci-f') ? existing.f : num('ci-f'),
          nutrients: nutrients,
          tags: tags, source: existing ? (existing.source || 'Yours') : 'Yours'
        };
        if (existing) Object.keys(record).forEach(function (key) { existing[key] = record[key]; });
        else INGREDIENTS.unshift(record);
        closeModal(); S.adminPage = 'ingredients'; renderAdmin();
        toast(existing ? tr('ingredient.updated', { name: record.n }) + '.' : tr('label.ingredientAdded'));
      });
    }
    function createIngredientsMultipleModal() {
      var ingredientRows = [{ name: '', category: '', unit: '' }, { name: '', category: '', unit: '' }];
      openModal('<p style="color:var(--ink-3);font-size:.78rem;font-weight:750;letter-spacing:.06em;margin-bottom:.2rem">' + tr('ingredientMulti.add') + '</p>' +
        dlgHead(tr('ingredientMulti.title')) +
        '<button class="btn sm" id="cim-csv" style="margin-bottom:1rem">' + ic('download') + ' ' + tr('label.addIngredientsByCsvFile') + '</button>' +
        '<form id="cim-form"><div class="scroll-body"><div id="cim-rows" style="display:grid;gap:.7rem"></div>' +
        '<button type="button" id="cim-add-row" aria-label="' + tr('ingredientMulti.addAnother') + '" style="width:36px;height:36px;border-radius:50%;border:0;background:var(--ev-blue);color:var(--on-accent);font-size:1.2rem;margin-top:.9rem;cursor:pointer">+</button></div>' +
        '<div class="dlg-foot"><span class="spacer"></span><button class="btn" type="button" data-close>' + tr('label.cancel') + '</button>' +
        '<button class="btn primary" type="submit">' + tr('label.add') + '</button></div></form>', true);
      function captureRows() {
        document.querySelectorAll('[data-cim-row]').forEach(function (rowEl) {
          var rowIdx = parseInt(rowEl.getAttribute('data-cim-row'), 10);
          ingredientRows[rowIdx] = {
            name: rowEl.querySelector('[data-cim-name]').value,
            category: rowEl.querySelector('[data-cim-category]').value,
            unit: rowEl.querySelector('[data-cim-unit]').value
          };
        });
      }
      function draw() {
        document.getElementById('cim-rows').innerHTML = ingredientRows.map(function (row, rowIdx) {
          return '<div class="grid c3" style="gap:.6rem" data-cim-row="' + rowIdx + '">' +
            '<input class="input" data-cim-name placeholder="' + tr('ingredientMulti.name') + '" value="' + esc(row.name) + '" />' +
            '<input class="input" data-cim-category placeholder="' + tr('label.category') + '" value="' + esc(row.category) + '" />' +
            '<input class="input" data-cim-unit placeholder="' + tr('ingredientMulti.defaultUnit') + '" value="' + esc(row.unit) + '" /></div>';
        }).join('');
      }
      draw();
      document.getElementById('cim-add-row').addEventListener('click', function () {
        captureRows();
        ingredientRows.push({ name: '', category: '', unit: '' });
        draw();
      });
      document.getElementById('cim-csv').addEventListener('click', function () {
        var fileInput = document.createElement('input');
        fileInput.type = 'file';
        fileInput.accept = '.csv,text/csv';
        fileInput.addEventListener('change', function () {
          if (!fileInput.files || !fileInput.files[0]) return;
          fileInput.files[0].text().then(function (csvText) {
            captureRows();
            csvText.split(/\r?\n/).forEach(function (line) {
              var columns = line.split(',').map(function (value) { return value.trim(); });
              if (columns[0] && columns[0].toLowerCase() !== 'name') {
                ingredientRows.push({ name: columns[0], category: columns[1] || '', unit: columns[2] || '' });
              }
            });
            ingredientRows = ingredientRows.filter(function (row) { return row.name.trim(); });
            if (!ingredientRows.length) ingredientRows = [{ name: '', category: '', unit: '' }];
            draw();
          });
        });
        fileInput.click();
      });
      document.getElementById('cim-form').addEventListener('submit', function (e) {
        e.preventDefault();
        captureRows();
        var added = 0;
        ingredientRows.forEach(function (row) {
          if (!row.name.trim()) return;
          INGREDIENTS.unshift({
            n: row.name.trim(), category: row.category.trim(), unit: row.unit.trim(), amount: tr('label.100G'),
            kcal: 0, p: 0, c: 0, f: 0, nutrients: {}, tags: [], source: 'Yours'
          });
          added++;
        });
        closeModal(); S.adminPage = 'ingredients'; renderAdmin();
        toast(added ? tr('ingredientMulti.added', { count: countLabel(added, 'ingredient') }) : 'No ingredient names entered.');
      });
    }
    function createRecipeBookModal() {
      openModal(dlgHead(tr('recipeBook.create')) + '<div class="choice-grid c2">' +
        '<button class="choice-card" id="rb-interactive"><span class="ic" style="background:var(--ev-blue)">' + ic('book') + '</span><b>' + tr('recipeBook.interactive') + '</b><span>' + tr('recipeBook.interactiveHint') + '</span></button>' +
        '<button class="choice-card" id="rb-pdf"><span class="ic" style="background:var(--ink-2)">' + ic('download') + '</span><b>' + tr('recipeBook.pdf') + '</b><span>' + tr('recipeBook.pdfHint') + '</span></button>' +
        '</div>');
      document.getElementById('rb-interactive').addEventListener('click', function () { recipeBookEditor(null); });
      document.getElementById('rb-pdf').addEventListener('click', function () {
        var fileInput = document.createElement('input');
        fileInput.type = 'file'; fileInput.accept = 'application/pdf';
        fileInput.addEventListener('change', function () {
          if (fileInput.files && fileInput.files[0]) {
            RECIPE_BOOKS.unshift({
              n: fileInput.files[0].name.replace(/\.pdf$/i, ''),
              recipes: 0, recipeNames: [], desc: tr('recipeBook.pdfLabel'), type: tr('recipeBook.pdf'), pdfName: fileInput.files[0].name
            });
            persistLocalChange();
            closeModal(); S.adminPage = 'recipebooks'; renderAdmin(); toast(tr('recipeBook.pdfAdded'));
          }
        });
        fileInput.click();
      });
    }
    function createMetricGroupModal(editIdx, draft) {
      var existing = editIdx == null ? null : METRIC_GROUPS[editIdx];
      var state = draft || {
        name: existing ? existing.n : '',
        metrics: existing ? (existing.metrics || []).slice() : [],
        tags: existing ? (existing.tags || []).slice() : []
      };
      state.tags = state.tags || [];
      openModal(dlgHead(existing ? tr('metricGroup.edit') : tr('metricGroup.add')) +
        '<form id="mg-form" style="display:grid;gap:.95rem">' +
        '<div><label class="field">' + tr('toast2.groupName') + '</label><input class="input" id="mg-name" placeholder="' + tr('metricGroup.namePlaceholder') + '" value="' + esc(state.name) + '" /></div>' +
        '<button type="button" class="dashed-add" id="mg-pick">' + tr('label.addMetricsToGroup') + '</button>' +
        '<div id="mg-list" style="font-size:.88rem;color:var(--ink-2)">' + (state.metrics.length ? tr('label.metrics') + ' ' + esc(state.metrics.join(', ')) : '') + '</div>' +
        '<div><label class="field">' + tr('label.tags') + '</label><input class="input" id="mg-tags" placeholder="' + tr('metricGroup.nameHint') + '" value="' + esc((state.tags || []).join(', ')) + '" /></div>' +
        '<div class="dlg-foot"><span class="spacer"></span><button class="btn" type="button" data-close>' + tr('label.cancel') + '</button>' +
        '<button class="btn primary" type="submit" id="mg-create" disabled>' + (existing ? tr('common.saveChanges') : tr('label.create')) + '</button></div></form>');
      function sync() {
        document.getElementById('mg-create').disabled = !document.getElementById('mg-name').value.trim() || !state.metrics.length;
      }
      document.getElementById('mg-name').addEventListener('input', sync);
      sync();
      document.getElementById('mg-pick').addEventListener('click', function () {
        state.name = document.getElementById('mg-name').value;
        chooseMetricsModal(state.metrics, function (selectedMetrics) {
          state.metrics = selectedMetrics;
          createMetricGroupModal(editIdx, state);
        });
      });
      document.getElementById('mg-form').addEventListener('submit', function (e) {
        e.preventDefault();
        var record = {
          n: document.getElementById('mg-name').value.trim(),
          metrics: state.metrics.slice(),
          tags: splitListInput(document.getElementById('mg-tags').value)
        };
        if (existing) Object.assign(existing, record);
        else METRIC_GROUPS.unshift(record);
        closeModal(); S.adminPage = 'metricgroups'; renderAdmin();
        // A metric group lived in this array until something else happened to
        // flush the tracker, which is why the screen said it saved and a reload
        // showed it gone.
        flushChanges();
        toast(existing ? tr('metricGroup.updated', { name: record.n }) + '.' : tr('label.metricGroupCreated'));
      });
    }
    function manageMetricsModal() {
      openModal(dlgHead(tr('clientRecord.manageMetrics'), tr('manageMetrics.setup')) +
        '<div class="searchbox" style="flex:none;margin-bottom:.9rem"><span class="mag">' + I.search + '</span><input class="input" id="mm-q" placeholder="' + tr('manageMetrics.search') + '" /></div>' +
        '<div class="scroll-body"><div id="mm-list" style="display:grid;gap:.35rem"></div></div>' +
        '<div class="dlg-foot"><button type="button" class="dlg-back" id="mm-add">' + tr('manageMetrics.addNew') + '</button><span class="spacer"></span>' +
        '<button class="btn" data-close>' + tr('label.cancel') + '</button><button class="btn primary" id="mm-save">' + tr('label.save') + '</button></div>', true);
      function draw() {
        var query = document.getElementById('mm-q').value.toLowerCase();
        document.getElementById('mm-list').innerHTML = METRIC_CATALOG.map(function (metric, metricIdx) {
          return { metric: metric, metricIdx: metricIdx };
        }).filter(function (row) {
          return !query || row.metric[0].toLowerCase().indexOf(query) > -1;
        }).map(function (row) {
          var metric = row.metric;
          return '<div class="set-row" style="border-bottom:1px solid var(--line)"><span style="color:var(--ink-3);cursor:grab">⠿</span>' +
            '<div class="grow"><b>' + esc(metric[0]) + '</b><span>' + esc(metric[1]) + ' · ' + esc(metric[2]) + '</span></div>' +
            '<button type="button" class="btn ghost sm" data-metric-edit="' + row.metricIdx + '">' + tr('label.edit') + '</button>' +
            '<button type="button" class="btn ghost sm" data-metric-delete="' + row.metricIdx + '">' + tr('label.delete') + '</button>' +
            '<span data-metric-toggle="' + row.metricIdx + '">' + switchHtml(metric[3] !== false) + '</span></div>';
        }).join('');
        wireSwitches();
        document.querySelectorAll('[data-metric-toggle] .switch').forEach(function (toggle) {
          toggle.addEventListener('click', function () {
            var metricIdx = parseInt(toggle.parentElement.getAttribute('data-metric-toggle'), 10);
            METRIC_CATALOG[metricIdx][3] = toggle.classList.contains('on');
          });
        });
        document.querySelectorAll('[data-metric-edit]').forEach(function (button) {
          button.addEventListener('click', function () {
            addNewMetricModal(parseInt(button.getAttribute('data-metric-edit'), 10));
          });
        });
        document.querySelectorAll('[data-metric-delete]').forEach(function (button) {
          button.addEventListener('click', function () {
            var metricIdx = parseInt(button.getAttribute('data-metric-delete'), 10);
            var metricName = METRIC_CATALOG[metricIdx][0];
            confirmDelete('metric', metricName, function () {
              METRIC_CATALOG.splice(metricIdx, 1);
              METRIC_GROUPS.forEach(function (group) {
                group.metrics = group.metrics.filter(function (name) { return name !== metricName; });
              });
              USERS.forEach(function (member) {
                member.metrics = (member.metrics || []).filter(function (metric) { return metric.n !== metricName; });
              });
              manageMetricsModal();
              persistLocalChange();
              toast(tr('manageMetrics.deleted', { name: metricName }) + '.');
            });
          });
        });
      }
      document.getElementById('mm-q').addEventListener('input', draw);
      draw();
      document.getElementById('mm-add').addEventListener('click', function () { addNewMetricModal(); });
      document.getElementById('mm-save').addEventListener('click', function () {
        persistLocalChange();
        closeModal(); renderAdmin(); toast(tr('manageMetrics.saved'));
      });
    }
    function addNewMetricModal(editIdx) {
      var existing = editIdx == null ? null : METRIC_CATALOG[editIdx];
      var types = [tr('label.mass'), tr('label.length'), tr('label.distance'), tr('label.time'), tr('label.rate'), tr('label.percent'), tr('label.volume'), tr('metricForm.noUnit')];
      openModal(dlgHead(existing ? tr('metricForm.edit') : tr('metricForm.add')) +
        '<form id="anm-form" style="display:grid;gap:.9rem">' +
        '<div><label class="field">' + tr('metricForm.name') + '</label><input class="input" id="anm-name" placeholder="' + tr('metricForm.namePlaceholder') + '" value="' + (existing ? esc(existing[0]) : '') + '" /></div>' +
        '<div><label class="field">' + tr('label.type') + '</label><select class="input" id="anm-type"><option value="">' + tr('metricForm.chooseType') + '</option>' +
          optionListHtml(types, existing ? existing[1] : '') + '</select></div>' +
        '<div><label class="field">' + tr('label.unit') + '</label><input class="input" id="anm-unit" value="' + (existing ? esc(existing[2]) : '-') + '" /></div>' +
        '<div class="set-row"><div class="grow"><b>' + tr('label.enabled') + '</b></div><span id="anm-enabled-wrap">' + switchHtml(existing ? existing[3] !== false : true) + '</span></div>' +
        '<div class="dlg-foot"><span class="spacer"></span><button class="btn" type="button" data-close>' + tr('label.cancel') + '</button>' +
        '<button class="btn primary" type="submit" id="anm-create" disabled>' + (existing ? tr('common.saveChanges') : tr('label.create')) + '</button></div></form>');
      wireSwitches();
      function sync() {
        document.getElementById('anm-create').disabled = !document.getElementById('anm-name').value.trim() || !document.getElementById('anm-type').value;
      }
      document.getElementById('anm-name').addEventListener('input', sync);
      document.getElementById('anm-type').addEventListener('change', sync);
      sync();
      document.getElementById('anm-form').addEventListener('submit', function (e) {
        e.preventDefault();
        var metricName = document.getElementById('anm-name').value.trim();
        var enabled = document.querySelector('#anm-enabled-wrap .switch').classList.contains('on');
        var record = [metricName, document.getElementById('anm-type').value, document.getElementById('anm-unit').value.trim() || '-', enabled];
        if (existing) {
          var oldName = existing[0];
          METRIC_CATALOG[editIdx] = record;
          if (oldName !== metricName) {
            METRIC_GROUPS.forEach(function (group) {
              group.metrics = group.metrics.map(function (name) { return name === oldName ? metricName : name; });
            });
            USERS.forEach(function (member) {
              (member.metrics || []).forEach(function (metric) { if (metric.n === oldName) metric.n = metricName; });
            });
            TASKS_LIB.forEach(function (task) {
              task.metrics = (task.metrics || []).map(function (name) { return name === oldName ? metricName : name; });
            });
          }
        } else METRIC_CATALOG.unshift(record);
        closeModal(); renderAdmin();
        toast(existing ? tr('metricForm.updated', { name: metricName }) + '.' : tr('label.metricCreated') + ' ' + metricName + '.');
      });
    }
    function createFaqModal(editIdx) {
      var existing = editIdx == null ? null : HELP_VIDEOS[editIdx];
      openModal(dlgHead(existing ? tr('faq.edit') : tr('faq.add')) +
        '<form id="faq-form" style="display:grid;gap:.9rem">' +
        '<div><label class="field">' + tr('label.question') + '</label><input class="input" id="faq-q" placeholder="' + tr('faq.questionHint') + '" value="' + (existing ? esc(existing.t) : '') + '" /></div>' +
        '<div><label class="field">' + tr('label.answer') + '</label><textarea class="input" id="faq-a" rows="4" placeholder="' + tr('faq.answerHint') + '">' + (existing ? esc(existing.x) : '') + '</textarea></div>' +
        '<div><label class="field">' + tr('faq.videoOptional') + '</label><input class="input" id="faq-video" placeholder="' + tr('faq.pasteVideo') + '" value="' + (existing ? esc(existing.video || '') : '') + '" /></div>' +
        '<div><label class="field">' + tr('faq.imageOptional') + '</label><input class="input" id="faq-img" placeholder="' + tr('faq.pasteImage') + '" value="' + (existing ? esc(existing.img || '') : '') + '" /></div>' +
        '<div class="dlg-foot"><span class="spacer"></span><button class="btn" type="button" data-close>' + tr('label.cancel') + '</button>' +
        '<button class="btn primary" type="submit" id="faq-save" disabled>' + (existing ? tr('common.saveChanges') : tr('label.save')) + '</button></div></form>');
      function sync() {
        document.getElementById('faq-save').disabled = !document.getElementById('faq-q').value.trim() || !document.getElementById('faq-a').value.trim();
      }
      document.getElementById('faq-q').addEventListener('input', sync);
      document.getElementById('faq-a').addEventListener('input', sync);
      sync();
      document.getElementById('faq-form').addEventListener('submit', function (e) {
        e.preventDefault();
        var record = {
          t: document.getElementById('faq-q').value.trim(),
          x: document.getElementById('faq-a').value.trim(),
          img: document.getElementById('faq-img').value.trim(),
          video: document.getElementById('faq-video').value.trim()
        };
        if (existing) Object.assign(existing, record);
        else {
          HELP_VIDEOS.push(record);
          S.helpIdx = HELP_VIDEOS.length - 1;
        }
        closeModal(); S.adminPage = 'help'; renderAdmin();
        toast(existing ? tr('faq.updated') : tr('faq.added'));
      });
    }
    function goalsModal(tab, memberIdx, editIdx) {
      tab = tab || 'goal';
      var member = USERS[memberIdx == null ? S.clientIdx : memberIdx];
      if (!member) return;
      normalizeMember(member);
      var existingGoal = tab === 'goal' && editIdx != null ? member.goals[editIdx] : null;
      var existingCountdown = tab === 'countdown' && editIdx != null ? member.countdowns[editIdx] : null;
      openModal(dlgHead(tr('label.goals')) + '<div class="goal-panes">' +
        '<div class="goal-side"><button data-goal-tab="goal" class="' + (tab === 'goal' ? 'on' : '') + '">' + tr('clientUi.goalLabel') + '</button>' +
        '<button data-goal-tab="countdown" class="' + (tab === 'countdown' ? 'on' : '') + '">' + tr('label.countdownTab') + '</button></div>' +
        '<div id="goal-body"></div></div>', true);
      function draw() {
        document.querySelectorAll('[data-goal-tab]').forEach(function (button) {
          button.classList.toggle('on', button.getAttribute('data-goal-tab') === tab);
        });
        var body = document.getElementById('goal-body');
        if (tab === 'goal') {
          var goal = tab === 'goal' ? existingGoal : null;
          body.innerHTML = '<h3 style="font-size:1.05rem;margin-bottom:.8rem">' + (goal ? tr('goal.edit') : tr('goal.create')) + '</h3>' +
            '<div style="display:grid;gap:.9rem">' +
            '<div><label class="field">' + tr('potential.goal') + '</label><input class="input" id="goal-text" placeholder="' + tr('goal.set') + '" value="' + (goal ? esc(goal.n) : '') + '" /></div>' +
            '<div><label class="field">' + tr('goal.targetDate') + '</label><input class="input" id="goal-date" type="date" value="' + (goal ? esc(goal.date || '') : '') + '" /></div>' +
            '<div><label class="field">' + tr('label.status') + '</label><select class="input" id="goal-status">' +
              optionListLabelledHtml(['In progress', 'Achieved', 'Paused'], goal ? goal.status : 'In progress', stateLabel) + '</select></div>' +
            '<div><label class="field">' + tr('label.note') + '</label><textarea class="input" id="goal-note" rows="3" placeholder="' + tr('goal.howTrack') + '">' + (goal ? esc(goal.note || '') : '') + '</textarea></div>' +
            '<div class="dlg-foot"><span class="spacer"></span><button class="btn primary" id="goal-create" disabled>' + (goal ? tr('common.saveChanges') : tr('goal.createGoal')) + '</button></div></div>';
          gateBtn('goal-text', 'goal-create');
          document.getElementById('goal-create').addEventListener('click', function () {
            var record = {
              n: document.getElementById('goal-text').value.trim(),
              date: document.getElementById('goal-date').value,
              status: document.getElementById('goal-status').value,
              note: document.getElementById('goal-note').value.trim()
            };
            if (goal) Object.assign(goal, record);
            else member.goals.unshift(record);
            closeModal(); renderAdmin();
            toast(goal ? tr('goal.updatedFor', { name: member.n }) + '.' : tr('label.goalCreatedFor') + ' ' + member.n + '.');
          });
        } else {
          var countdown = existingCountdown;
          body.innerHTML = '<h3 style="font-size:1.05rem;margin-bottom:.8rem">' + (countdown ? tr('countdown.edit') : tr('countdown.add')) + '</h3>' +
            '<div style="display:grid;gap:.9rem">' +
            '<div><label class="field">' + tr('label.name') + ' ' + '<span class="char-count" id="cd-count">' + (countdown ? countdown.n.length : 0) + '/70</span></label>' +
            '<div style="display:flex;gap:.5rem"><input class="input" id="cd-name" maxlength="70" placeholder="' + tr('countdown.name') + '" value="' + (countdown ? esc(countdown.n) : '') + '" /></div></div>' +
            '<div><label class="field">' + tr('countdown.countdownTo') + '</label><input class="input" id="cd-date" type="date" value="' + (countdown ? esc(countdown.date || '') : '') + '" /></div>' +
            '<div class="set-row"><div class="grow"><b>' + tr('label.allDay') + '</b></div><span id="cd-allday-wrap">' + switchHtml(countdown ? countdown.allDay !== false : true) + '</span></div>' +
            '<div><label class="field">' + tr('countdown.remindMe') + '</label><select class="input" id="cd-remind">' +
              optionListLabelledHtml(['1 day before', '3 days before', '1 week before', 'Never'], countdown ? countdown.remind : '1 day before', stateLabel) + '</select></div>' +
            '<div class="dlg-foot"><span class="spacer"></span><button class="btn primary" id="cd-create" disabled>' + (countdown ? tr('common.saveChanges') : tr('countdown.create')) + '</button></div></div>';
          wireSwitches(body);
          function sync() {
            document.getElementById('cd-count').textContent = document.getElementById('cd-name').value.length + '/70';
            document.getElementById('cd-create').disabled = !document.getElementById('cd-name').value.trim() || !document.getElementById('cd-date').value;
          }
          document.getElementById('cd-name').addEventListener('input', sync);
          document.getElementById('cd-date').addEventListener('change', sync);
          sync();
          document.getElementById('cd-emoji') && document.getElementById('cd-emoji').addEventListener('click', function () { this.textContent = this.textContent === '🎯' ? '🏆' : '🎯'; });
          document.getElementById('cd-create').addEventListener('click', function () {
            var record = {
              n: document.getElementById('cd-name').value.trim(),
              emoji: countdown ? countdown.emoji || '🎯' : '🎯',
              date: document.getElementById('cd-date').value,
              allDay: document.querySelector('#cd-allday-wrap .switch').classList.contains('on'),
              remind: document.getElementById('cd-remind').value
            };
            if (countdown) Object.assign(countdown, record);
            else member.countdowns.unshift(record);
            closeModal(); renderAdmin();
            toast(countdown ? tr('countdown.updatedFor', { name: member.n }) + '.' : tr('label.countdownCreatedFor') + ' ' + member.n + '.');
          });
        }
      }
      document.querySelectorAll('[data-goal-tab]').forEach(function (button) {
        button.addEventListener('click', function () {
          tab = button.getAttribute('data-goal-tab');
          if (tab === 'goal') existingCountdown = null;
          else existingGoal = null;
          draw();
        });
      });
      draw();
    }
    function addYourTaskModal(memberIdx, taskIdx) {
      var member = USERS[memberIdx == null ? S.clientIdx : memberIdx];
      if (!member) return;
      normalizeMember(member);
      var existing = taskIdx == null ? null : member.assignedTasks[taskIdx];
      var coachNames = COACH_BIOS.map(function (coach) { return coach.n; });
      openModal(dlgHead(existing ? tr('task.edit') : tr('task.addNew'), '', true) +
        '<form id="yt-form" style="display:grid;gap:.9rem">' +
        '<div><label class="field">' + tr('task.namePlaceholder') + '</label><input class="input" id="yt-name" placeholder="' + tr('task.namePlaceholder') + '" value="' + (existing ? esc(existing.n) : '') + '" /></div>' +
        '<div><label class="field">' + tr('task.detail') + '</label><textarea class="input" id="yt-detail-text" rows="3" placeholder="' + tr('task.detailPlaceholder') + '">' + (existing ? esc(existing.detail || '') : '') + '</textarea></div>' +
        '<div class="grid c2" style="gap:.85rem"><div><label class="field">' + tr('task.dueDate') + '</label><input class="input" id="yt-date" type="date" value="' + esc(existing ? existing.date : todayStr()) + '" /></div>' +
        '<div><label class="field">' + tr('label.status') + '</label><select class="input" id="yt-status">' + optionListLabelledHtml(['Pending', 'Done', 'Missed'], existing ? existing.status : 'Pending', stateLabel) + '</select></div></div>' +
        '<div class="set-row"><div class="grow"><b>' + tr('task.setReminder') + '</b></div><span id="yt-reminder-wrap">' + switchHtml(existing ? !!existing.reminder : false) + '</span></div>' +
        '<div><label class="field">' + tr('task.colorTag') + '</label><div style="display:flex;gap:.45rem">' +
          ['#0b5cff', '#64748b', '#94a3b8', '#334155', '#cbd5e1'].map(function (color) {
            var selected = existing ? existing.color === color : color === '#0b5cff';
            return '<button type="button" data-yt-color="' + color + '" aria-label="Color tag" style="width:26px;height:26px;border-radius:50%;border:2px solid ' + (selected ? '#111827' : 'transparent') + ';background:' + color + ';cursor:pointer"></button>';
          }).join('') + '</div></div>' +
        '<div><label class="field">' + tr('task.assignTo') + '</label><select class="input" id="yt-coach">' + optionListHtml(coachNames, existing ? existing.coach : member.coach || coachNames[0]) + '</select></div>' +
        '<div class="dlg-foot"><span class="spacer"></span><button class="btn" type="button" data-close>' + tr('label.cancel') + '</button>' +
        '<button class="btn primary" type="submit" id="yt-add" disabled>' + (existing ? tr('common.saveChanges') : tr('clientRecord.addNew')) + '</button></div></form>');
      onBack(function () { closeModal(); });
      wireSwitches();
      gateBtn('yt-name', 'yt-add');
      var selectedColor = existing ? existing.color || '#0b5cff' : '#0b5cff';
      document.querySelectorAll('[data-yt-color]').forEach(function (button) {
        button.addEventListener('click', function () {
          document.querySelectorAll('[data-yt-color]').forEach(function (other) { other.style.borderColor = 'transparent'; });
          button.style.borderColor = '#111827';
          selectedColor = button.getAttribute('data-yt-color');
        });
      });
      document.getElementById('yt-form').addEventListener('submit', function (e) {
        e.preventDefault();
        var record = {
          n: document.getElementById('yt-name').value.trim(),
          detail: document.getElementById('yt-detail-text').value.trim(),
          date: document.getElementById('yt-date').value,
          status: document.getElementById('yt-status').value,
          reminder: document.querySelector('#yt-reminder-wrap .switch').classList.contains('on'),
          color: selectedColor,
          coach: document.getElementById('yt-coach').value
        };
        if (existing) Object.assign(existing, record);
        else member.assignedTasks.unshift(record);
        closeModal(); renderAdmin();
        toast(existing ? tr('task.updatedFor', { name: member.n }) + '.' : tr('label.taskAddedFor') + ' ' + member.n + ': ' + record.n + '.');
      });
    }
